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

  // ../tmp/pf-build-phaser-shim-w79jv0/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-w79jv0/phaser-global-shim.cjs"(exports, module) {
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
  var SalonAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "salon_of_reason_muted",
        defaultSfxMinGapMs: 50
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/salon_bgm.mp3",
        pickup: "assets/audio/sfx_pickup.wav",
        seal: "assets/audio/sfx_seal.wav",
        wrong: "assets/audio/sfx_wrong.wav",
        port: "assets/audio/sfx_port.wav",
        censor: "assets/audio/sfx_censor.wav",
        fanfare: "assets/audio/sfx_fanfare.wav",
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
    playSfx(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.7,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/scenes/SalonScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/enlightenmentData.ts
  var ENLIGHTENMENT_PAIRS = {
    locke: {
      id: "locke",
      thinkerName: "John Locke",
      thinkerDates: "1632\u20131704 \xB7 England",
      thinkerShort: "John Locke",
      portraitFrame: 0,
      thinkerBio: "Argued that every person is born with natural rights to life, liberty, and property\u2014and governments only rule with the consent of the people.",
      reformTitle: "Natural Rights & Social Contract",
      reformShort: "Natural Rights &\nSocial Contract",
      reformSummary: 'Governments are an agreement ("social contract") with citizens. If a ruler violates people\u2019s basic rights, citizens have the right to change the government.',
      modernConnection: "Today: Directly inspired the U.S. Declaration of Independence, modern human rights charters, and democratic elections.",
      mismatchHint: "Hint: John Locke focused on people\u2019s natural rights and the agreement between citizens and government.",
      sealFact: 'Locke\u2019s Two Treatises of Government shifted power from "divine right of kings" to the consent of the governed.'
    },
    montesquieu: {
      id: "montesquieu",
      thinkerName: "Baron de Montesquieu",
      thinkerDates: "1689\u20131755 \xB7 France",
      thinkerShort: "Montesquieu",
      portraitFrame: 1,
      thinkerBio: "French judge and writer who warned that putting all power in one ruler\u2019s hands leads to tyranny. Power must check power.",
      reformTitle: "Separation of Powers & Checks and Balances",
      reformShort: "Separation of\nPowers",
      reformSummary: "Divides government into three independent branches\u2014lawmakers (legislative), leaders (executive), and courts (judicial)\u2014so no single branch dominates.",
      modernConnection: "Today: Forms the backbone of constitutional republics with separate legislatures, presidents/prime ministers, and independent courts.",
      mismatchHint: "Hint: Montesquieu studied how to prevent tyranny by splitting government into separate branches.",
      sealFact: "In The Spirit of the Laws (1748), Montesquieu mapped out the three-branch system used in constitutions worldwide."
    },
    voltaire: {
      id: "voltaire",
      thinkerName: "Voltaire",
      thinkerDates: "1694\u20131778 \xB7 France",
      thinkerShort: "Voltaire",
      portraitFrame: 2,
      thinkerBio: "Sharp-witted French author who used satire and letters to challenge censorship, intolerance, and unfair arrests\u2014even after being jailed in the Bastille.",
      reformTitle: "Religious Toleration & Free Speech",
      reformShort: "Free Speech &\nToleration",
      reformSummary: "Protects people\u2019s freedom to speak, publish, and practice (or question) religion peacefully without being punished by the state.",
      modernConnection: "Today: Reflected in constitutional guarantees of freedom of speech, press freedom, and religious liberty.",
      mismatchHint: "Hint: Voltaire battled censorship and defended everyone\u2019s right to speak and worship freely.",
      sealFact: "Voltaire\u2019s Treatise on Tolerance rallied European public opinion against religious persecution and book banning."
    },
    wollstonecraft: {
      id: "wollstonecraft",
      thinkerName: "Mary Wollstonecraft",
      thinkerDates: "1759\u20131797 \xB7 England",
      thinkerShort: "Wollstonecraft",
      portraitFrame: 4,
      thinkerBio: "Pioneering English writer who argued that women are just as capable of reason as men and deserve the exact same educational opportunities.",
      reformTitle: "Equal Education for Women",
      reformShort: "Equal Education\nfor Women",
      reformSummary: "Opens schools, sciences, and civic life to girls and women so all citizens can think independently and participate fully in society.",
      modernConnection: "Today: Laid the groundwork for public co-education, women\u2019s suffrage, and equal rights movements globally.",
      mismatchHint: "Hint: Mary Wollstonecraft championed equal schooling and rational independence for women.",
      sealFact: "Her 1792 book A Vindication of the Rights of Woman argued that a just society requires educated women as equal citizens."
    },
    smith: {
      id: "smith",
      thinkerName: "Adam Smith",
      thinkerDates: "1723\u20131790 \xB7 Scotland",
      thinkerShort: "Adam Smith",
      portraitFrame: 5,
      thinkerBio: "Scottish thinker who studied how workshops, trade, and open markets create wealth more effectively than strict royal monopolies.",
      reformTitle: "Free Market & Division of Labor",
      reformShort: "Free Market &\nDivision of Labor",
      reformSummary: 'Replaces royal trade monopolies with open competition and specialized tasks ("division of labor") so goods are made faster and more affordably.',
      modernConnection: "Today: Shaped modern economics, entrepreneurship, and debates over how markets and public rules work together.",
      mismatchHint: "Hint: Adam Smith wrote The Wealth of Nations about specialization in workshops and open trade.",
      sealFact: "Smith\u2019s famous pin-factory example showed how dividing work into specialized steps multiplies productivity."
    },
    diderot: {
      id: "diderot",
      thinkerName: "Denis Diderot",
      thinkerDates: "1713\u20131784 \xB7 France",
      thinkerShort: "Denis Diderot",
      portraitFrame: 6,
      thinkerBio: "Chief editor of the 28-volume Encyclop\xE9die, who risked royal arrest to publish practical guides to crafts, science, and philosophy for everyone.",
      reformTitle: "Open-Access Encyclop\xE9die of Crafts & Sciences",
      reformShort: "Open-Access\nEncyclop\xE9die",
      reformSummary: "Collects and illustrates human knowledge\u2014from printing presses to medicine\u2014so everyday craftspeople and students can learn openly.",
      modernConnection: "Today: The ancestor of public libraries, open-access science journals, and collaborative online encyclopedias.",
      mismatchHint: "Hint: Denis Diderot spent 20 years editing a massive illustrated encyclopedia of crafts and sciences.",
      sealFact: "Diderot\u2019s Encyclop\xE9die included detailed copperplate engravings of everyday trades\u2014treating skilled workers as vital thinkers."
    }
  };
  var ACT_CONFIGS = [
    {
      actNumber: 1,
      year: "1751",
      venueName: "Parisian Salon",
      pairIds: ["locke", "montesquieu", "voltaire", "diderot"],
      censorCount: 1,
      censorSpeed: 96,
      suspicionPerSec: 0.7,
      startingPort: 2,
      introTitle: "Act I: The Parisian Salon",
      introBody: "Welcome to an 18th-century Parisian salon! Hosts gathered writers, scientists, and citizens around one table to debate bold new ideas.",
      introCallout: "<strong>Goal:</strong> Connect all 4 Enlightenment thinkers to their Civic Reforms before Censor Suspicion reaches 100%. Follow the blue guide banner at the top!"
    },
    {
      actNumber: 2,
      year: "1776",
      venueName: "London Coffeehouse",
      pairIds: ["locke", "montesquieu", "voltaire", "wollstonecraft", "smith"],
      censorCount: 2,
      censorSpeed: 118,
      suspicionPerSec: 0.9,
      startingPort: 2,
      introTitle: "Act II: London Coffeehouse",
      introBody: 'Debates now spill into bustling London coffeehouses\u2014"penny universities" where anyone could buy a cup of coffee, read pamphlets, and argue politics and economics.',
      introCallout: "<strong>New Thinkers & Patrols:</strong> Mary Wollstonecraft and Adam Smith join the table, and <em>two Royal Censors</em> now patrol! Build 2-match streaks to earn bonus Glasses of Port."
    },
    {
      actNumber: 3,
      year: "1789",
      venueName: "Grand Encyclop\xE9die Assembly",
      pairIds: ["locke", "montesquieu", "voltaire", "wollstonecraft", "smith", "diderot"],
      censorCount: 2,
      censorSpeed: 138,
      suspicionPerSec: 1.05,
      startingPort: 3,
      introTitle: "Act III: Grand Encyclop\xE9die Assembly",
      introBody: "All six Enlightenment thinkers\u2019 manuscripts are on the treaty table at once! Royal Censors are closing in to lock down the printing presses.",
      introCallout: "<strong>Final Assembly:</strong> Seal all 6 Civic Reforms to publish the full Enlightenment network and secure the Age of Reason!"
    }
  ];

  // src/scenes/SalonScene.ts
  var SalonScene = class extends import_phaser.default.Scene {
    hud;
    audio;
    onSaveHighScore;
    screen = "title";
    modalPaused = false;
    ready = false;
    pendingStart = false;
    actIndex = 0;
    score = 0;
    highScore = 0;
    totalSealedAllActs = 0;
    streak = 0;
    suspicion = 0;
    portCount = 2;
    portArmed = false;
    portRegenTimer = 0;
    elapsedSimSec = 0;
    // Tutorial & educational pop-up tracking
    tutorialStep = 0;
    // 1..4 active, 99 done
    seenFirstSealPopup = false;
    seenCensorPopup = false;
    // Scene display objects
    bgImage;
    tableBounds = { x: 0, y: 0, w: 800, h: 500 };
    linkGraphics;
    tetherGraphics;
    dustMotes = [];
    cards = [];
    censors = [];
    ports = [];
    // Selection / Drag state
    selectedCard = null;
    draggingCard = null;
    dragStartX = 0;
    dragStartY = 0;
    isDraggingMoved = false;
    hoveredCard = null;
    gamepadPrevA = false;
    constructor() {
      super({ key: "SalonScene" });
    }
    configure(deps) {
      this.hud = deps.hud;
      this.audio = deps.audio;
      this.highScore = deps.highScore;
      this.onSaveHighScore = deps.onSaveHighScore;
    }
    preload() {
      this.load.image("salon_bg", "assets/backgrounds/salon_table.png");
      this.load.image("royal_censor", "assets/sprites/royal_censor.png");
      this.load.image("port_glass", "assets/sprites/port_glass.png");
      this.load.image("wax_seal", "assets/sprites/wax_seal.png");
      this.load.image("confiscate_ribbon", "assets/sprites/confiscate_ribbon.png");
      this.load.spritesheet("portraits", "assets/sprites/portraits_sheet_4x2.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.screen = "title";
      this.modalPaused = false;
      this.actIndex = 0;
      this.score = 0;
      this.totalSealedAllActs = 0;
      this.streak = 0;
      this.suspicion = 0;
      this.portCount = 2;
      this.portArmed = false;
      this.portRegenTimer = 0;
      this.elapsedSimSec = 0;
      this.tutorialStep = 0;
      this.seenFirstSealPopup = false;
      this.seenCensorPopup = false;
      this.cards = [];
      this.censors = [];
      this.ports = [];
      this.dustMotes = [];
      this.selectedCard = null;
      this.draggingCard = null;
      this.hoveredCard = null;
      this.bgImage = this.add.image(0, 0, "salon_bg").setOrigin(0.5, 0.5).setDepth(0);
      for (let i = 0; i < 22; i++) {
        const dot = this.add.circle(
          import_phaser.default.Math.Between(0, Math.max(100, this.scale.width)),
          import_phaser.default.Math.Between(0, Math.max(100, this.scale.height)),
          import_phaser.default.Math.FloatBetween(1.4, 3),
          16642768,
          0.28
        ).setDepth(2);
        this.dustMotes.push({
          dot,
          vx: import_phaser.default.Math.FloatBetween(5, 14),
          vy: import_phaser.default.Math.FloatBetween(3, 9),
          baseAlpha: import_phaser.default.Math.FloatBetween(0.14, 0.36),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.linkGraphics = this.add.graphics().setDepth(4);
      this.tetherGraphics = this.add.graphics().setDepth(28);
      this.setupAct(0, true);
      this.layoutScene(this.scale.width, this.scale.height);
      this.input.on("pointermove", this.handlePointerMove, this);
      this.input.on("pointerup", this.handlePointerUp, this);
      this.input.on("pointerdown", this.handleTablePointerDown, this);
      this.input.keyboard?.on("keydown-P", () => this.togglePortMode());
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "playing" && !this.modalPaused) {
          this.togglePortMode();
        }
      });
      this.input.keyboard?.on("keydown-M", () => this.toggleMute());
      this.input.keyboard?.on("keydown-ESC", () => {
        if (this.hud.closeTransientModals()) return;
        this.portArmed = false;
        this.selectedCard = null;
        this.redrawAllCards();
        this.emitHud();
      });
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.hud.setTitleHighScore(this.highScore);
      this.ready = true;
      if (this.pendingStart) {
        this.pendingStart = false;
        this.startNewCampaign();
      } else {
        this.emitHud();
      }
    }
    startNewCampaign() {
      if (!this.ready) {
        this.pendingStart = true;
        return;
      }
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("click");
      this.actIndex = 0;
      this.score = 0;
      this.totalSealedAllActs = 0;
      this.streak = 0;
      this.tutorialStep = 1;
      this.seenFirstSealPopup = false;
      this.seenCensorPopup = false;
      this.screen = "playing";
      this.modalPaused = false;
      this.setupAct(0, false);
      this.hud.setTooltip({
        title: "Welcome to the Parisian Salon!",
        tag: "Step 1 \xB7 Inspect a Card",
        body: "Hover or tap any Philosopher card on the left (or top) and any Civic Reform card on the right (or bottom) to read its plain-language meaning.",
        modern: "Tip: Drag a Philosopher onto their matching Civic Reform\u2014or tap one, then tap the other!"
      });
      this.emitHud();
      this.layoutScene(this.scale.width, this.scale.height);
    }
    setModalPaused(paused) {
      this.modalPaused = paused;
      if (this.screen === "playing" && paused) {
        this.screen = "paused";
      } else if (this.screen === "paused" && !paused) {
        this.screen = "playing";
      }
      this.emitHud();
    }
    togglePortMode() {
      if (this.screen !== "playing" || this.modalPaused) return;
      if (this.portCount <= 0) {
        this.audio.playSfx("wrong", { volume: 0.45 });
        this.hud.showToast("No Glasses of Port left! Seal 2 pairs in a row to earn another.", "warn");
        return;
      }
      this.portArmed = !this.portArmed;
      this.selectedCard = null;
      this.audio.playSfx("click", { volume: 0.55 });
      if (this.portArmed) {
        this.hud.showToast("Tap anywhere on the salon table to serve a Glass of Port!", "neutral", 2400);
      }
      this.redrawAllCards();
      this.emitHud();
    }
    toggleMute() {
      this.audio.toggleMute();
      this.emitHud();
    }
    skipTutorial() {
      this.tutorialStep = 99;
      this.audio.playSfx("click");
      this.emitHud();
    }
    pairById(thinkerId) {
      const pCard = this.cards.find((c) => c.side === "philosopher" && c.id === thinkerId && !c.sealed);
      const rCard = this.cards.find((c) => c.side === "reform" && c.id === thinkerId && !c.sealed);
      if (!pCard || !rCard) return false;
      this.attemptPair(pCard, rCard);
      return true;
    }
    getDebugState() {
      const cfg = ACT_CONFIGS[this.actIndex] ?? ACT_CONFIGS[0];
      const sealed = this.cards.filter((c) => c.side === "philosopher" && c.sealed).length;
      const firstCensor = this.censors[0];
      return {
        screen: this.screen === "victory" ? "gameover" : this.screen === "paused" ? "playing" : this.screen,
        score: this.score,
        lives: Math.max(0, Math.ceil((100 - this.suspicion) / 25)),
        act: cfg.actNumber,
        sealed,
        totalPairs: cfg.pairIds.length,
        suspicion: Math.round(this.suspicion * 10) / 10,
        portCount: this.portCount,
        portArmed: this.portArmed,
        tutorialStep: this.tutorialStep,
        player: {
          x: Math.round(firstCensor?.x ?? this.scale.width / 2),
          y: Math.round(firstCensor?.y ?? this.scale.height / 2)
        }
      };
    }
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.stepSimulation(dt);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.updateDustMotes(dt);
      this.pollGamepad();
      if (this.screen === "playing" && !this.modalPaused) {
        this.stepSimulation(dt);
      }
    }
    pollGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const aPressed = Boolean(pad.buttons?.[0]?.pressed);
      if (aPressed && !this.gamepadPrevA) {
        if (this.screen === "title") {
          this.startNewCampaign();
        } else if (this.screen === "playing" && !this.modalPaused) {
          this.togglePortMode();
        }
      }
      this.gamepadPrevA = aPressed;
    }
    stepSimulation(dt) {
      if (this.screen !== "playing" || this.modalPaused) return;
      this.elapsedSimSec += dt;
      const cfg = ACT_CONFIGS[this.actIndex];
      const tutorialFactor = this.tutorialStep > 0 && this.tutorialStep <= 2 ? 0.2 : 1;
      this.suspicion = Math.min(100, this.suspicion + cfg.suspicionPerSec * tutorialFactor * dt);
      if (this.portCount < 3) {
        this.portRegenTimer += dt;
        if (this.portRegenTimer >= 18) {
          this.portRegenTimer = 0;
          this.portCount += 1;
          this.hud.showToast("The salon butler poured a fresh Glass of Port!", "neutral", 2e3);
        }
      } else {
        this.portRegenTimer = 0;
      }
      for (let i = this.ports.length - 1; i >= 0; i--) {
        const p = this.ports[i];
        p.life -= dt;
        const pulse = 1 + Math.sin(this.elapsedSimSec * 6) * 0.14;
        p.ring.setScale(pulse);
        p.ring.setAlpha(Math.max(0.15, p.life / p.maxLife * 0.55));
        if (p.life <= 0) {
          for (const c of this.censors) {
            if (c.targetPort === p) {
              c.targetPort = null;
              c.state = "patrol";
              c.bubble.setVisible(false);
            }
          }
          p.sprite.destroy();
          p.ring.destroy();
          this.ports.splice(i, 1);
        }
      }
      let lockChanged = false;
      for (const card of this.cards) {
        if (card.lockedUntil > 0) {
          const rem = card.lockedUntil - this.elapsedSimSec;
          if (rem <= 0) {
            card.lockedUntil = 0;
            card.lockImg?.setVisible(false);
            card.lockText?.setVisible(false);
            lockChanged = true;
          } else if (card.lockText) {
            card.lockText.setText(`${Math.ceil(rem)}s`);
          }
        }
      }
      if (lockChanged) {
        this.redrawAllCards();
      }
      this.updateCensors(dt);
      if (this.suspicion >= 100) {
        this.triggerGameOver();
        return;
      }
      this.emitHud();
    }
    updateCensors(dt) {
      const scaleFactor = Math.max(0.65, Math.min(1.15, Math.min(this.scale.width / 1100, this.scale.height / 650)));
      const canConfiscate = this.tutorialStep === 99 || this.tutorialStep >= 3;
      for (const censor of this.censors) {
        if (censor.confiscateCooldown > 0) {
          censor.confiscateCooldown = Math.max(0, censor.confiscateCooldown - dt);
        }
        if (censor.state === "patrol" && this.ports.length > 0) {
          let bestPort = null;
          let bestDist = Infinity;
          for (const port of this.ports) {
            const d = import_phaser.default.Math.Distance.Between(censor.x, censor.y, port.x, port.y);
            if (d < bestDist) {
              bestDist = d;
              bestPort = port;
            }
          }
          if (bestPort && bestDist < Math.max(this.tableBounds.w, this.tableBounds.h) * 0.65) {
            censor.state = "lured";
            censor.targetPort = bestPort;
            censor.bubble.setText("Oh! Port!");
            censor.bubble.setVisible(true);
          }
        }
        if (censor.state === "sipping") {
          censor.sipTimer -= dt;
          censor.sprite.setRotation(censor.sprite.rotation + Math.sin(this.elapsedSimSec * 5) * 0.015);
          censor.bubble.setPosition(censor.x, censor.y - 40 * scaleFactor);
          if (censor.sipTimer <= 0 || !censor.targetPort) {
            censor.state = "patrol";
            censor.targetPort = null;
            censor.bubble.setVisible(false);
          }
          continue;
        }
        let targetX = censor.x;
        let targetY = censor.y;
        let moveSpeed = censor.speed * scaleFactor;
        if (censor.state === "lured" && censor.targetPort) {
          targetX = censor.targetPort.x;
          targetY = censor.targetPort.y;
          moveSpeed *= 1.35;
        } else {
          const wp = censor.waypoints[censor.wpIndex];
          targetX = this.tableBounds.x + wp.nx * this.tableBounds.w;
          targetY = this.tableBounds.y + wp.ny * this.tableBounds.h;
        }
        const dx = targetX - censor.x;
        const dy = targetY - censor.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          if (censor.state === "lured" && censor.targetPort) {
            censor.state = "sipping";
            censor.sipTimer = 5.5;
            censor.bubble.setText("\u266A Splendid! \u266A");
          } else {
            censor.wpIndex = (censor.wpIndex + 1) % censor.waypoints.length;
          }
        } else {
          const step = Math.min(dist, moveSpeed * dt);
          censor.x += dx / dist * step;
          censor.y += dy / dist * step;
          censor.stridePhase += dt * 7.5;
          const targetAngle = Math.atan2(dy, dx);
          const bob = Math.sin(censor.stridePhase) * 0.08;
          censor.sprite.setRotation(targetAngle + bob);
        }
        censor.sprite.setPosition(censor.x, censor.y);
        censor.bubble.setPosition(censor.x, censor.y - 40 * scaleFactor);
        if (canConfiscate && censor.state === "patrol" && censor.confiscateCooldown <= 0) {
          for (const card of this.cards) {
            if (card.sealed || card.lockedUntil > 0) continue;
            const cx = card.container.x;
            const cy = card.container.y;
            const halfW = card.width * 0.45 + 18 * scaleFactor;
            const halfH = card.height * 0.45 + 18 * scaleFactor;
            if (Math.abs(censor.x - cx) < halfW && Math.abs(censor.y - cy) < halfH) {
              this.confiscateCard(censor, card);
              break;
            }
          }
        }
      }
    }
    confiscateCard(censor, card) {
      card.lockedUntil = this.elapsedSimSec + 5.5;
      censor.confiscateCooldown = 4.2;
      this.suspicion = Math.min(100, this.suspicion + 8);
      this.streak = 0;
      if (this.draggingCard === card) {
        this.draggingCard = null;
        this.isDraggingMoved = false;
        this.tetherGraphics.clear();
        card.container.setPosition(card.homeX, card.homeY);
        card.container.setDepth(10);
      }
      if (this.selectedCard === card) {
        this.selectedCard = null;
      }
      card.lockImg?.setVisible(true);
      card.lockText?.setVisible(true).setText("6s");
      this.redrawCard(card);
      this.audio.playSfx("censor", { volume: 0.72 });
      this.cameras.main.shake(160, 4e-3);
      this.hud.showToast(
        `Royal Censor confiscated "${ENLIGHTENMENT_PAIRS[card.id].thinkerShort}" for 6s! Serve Port to lure them away.`,
        "warn",
        3e3
      );
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(25);
      }
    }
    setupAct(index, isTitlePreview) {
      this.clearActEntities();
      this.actIndex = index;
      const cfg = ACT_CONFIGS[index];
      this.suspicion = 0;
      this.portCount = cfg.startingPort;
      this.portArmed = false;
      this.portRegenTimer = 0;
      this.selectedCard = null;
      this.draggingCard = null;
      this.isDraggingMoved = false;
      this.tetherGraphics.clear();
      this.linkGraphics.clear();
      const philosopherOrder = [...cfg.pairIds];
      const reformOrder = this.shuffleIds([...cfg.pairIds]);
      philosopherOrder.forEach((id, slotIndex) => {
        this.cards.push(this.createCardEntity(id, "philosopher", slotIndex));
      });
      reformOrder.forEach((id, slotIndex) => {
        this.cards.push(this.createCardEntity(id, "reform", slotIndex));
      });
      const patrolPaths = [
        [
          { nx: 0.48, ny: 0.16 },
          { nx: 0.25, ny: 0.34 },
          { nx: 0.5, ny: 0.52 },
          { nx: 0.74, ny: 0.7 },
          { nx: 0.5, ny: 0.85 },
          { nx: 0.26, ny: 0.7 }
        ],
        [
          { nx: 0.52, ny: 0.84 },
          { nx: 0.76, ny: 0.36 },
          { nx: 0.5, ny: 0.22 },
          { nx: 0.24, ny: 0.52 },
          { nx: 0.54, ny: 0.66 }
        ]
      ];
      for (let i = 0; i < cfg.censorCount; i++) {
        const wps = patrolPaths[i % patrolPaths.length];
        const sprite = this.add.image(0, 0, "royal_censor").setOrigin(0.5, 0.5).setDepth(22);
        const bubble = this.add.text(0, 0, "Oh! Port!", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#2a1d12",
          backgroundColor: "#f6edd6",
          padding: { x: 6, y: 3 }
        }).setOrigin(0.5, 1).setDepth(25).setVisible(false);
        this.censors.push({
          sprite,
          bubble,
          waypoints: wps,
          wpIndex: 1,
          x: 0,
          y: 0,
          speed: cfg.censorSpeed,
          state: "patrol",
          targetPort: null,
          sipTimer: 0,
          confiscateCooldown: isTitlePreview ? 99 : 2.5,
          stridePhase: i * 2
        });
      }
      this.layoutScene(this.scale.width, this.scale.height);
      for (const c of this.censors) {
        c.x = this.tableBounds.x + c.waypoints[0].nx * this.tableBounds.w;
        c.y = this.tableBounds.y + c.waypoints[0].ny * this.tableBounds.h;
        c.sprite.setPosition(c.x, c.y);
      }
    }
    shuffleIds(ids) {
      const arr = [...ids];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      if (arr.every((id, idx) => id === ids[idx]) && arr.length > 1) {
        arr.push(arr.shift());
      }
      return arr;
    }
    clearActEntities() {
      for (const c of this.cards) {
        c.container.destroy();
      }
      for (const cen of this.censors) {
        cen.sprite.destroy();
        cen.bubble.destroy();
      }
      for (const p of this.ports) {
        p.sprite.destroy();
        p.ring.destroy();
      }
      this.cards = [];
      this.censors = [];
      this.ports = [];
    }
    createCardEntity(id, side, slotIndex) {
      const pair = ENLIGHTENMENT_PAIRS[id];
      const container = this.add.container(0, 0).setDepth(10);
      const bgRect = this.add.graphics();
      container.add(bgRect);
      let portrait;
      if (side === "philosopher") {
        portrait = this.add.image(0, 0, "portraits", pair.portraitFrame).setOrigin(0.5, 0.5);
        container.add(portrait);
      }
      const labelText = this.add.text(0, 0, side === "philosopher" ? pair.thinkerShort : pair.reformShort, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#2a1d12",
        align: side === "philosopher" ? "left" : "center",
        wordWrap: { width: 150 }
      }).setOrigin(side === "philosopher" ? 0 : 0.5, 0.5);
      container.add(labelText);
      const subText = this.add.text(0, 0, side === "philosopher" ? "PHILOSOPHER" : "CIVIC REFORM", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: side === "philosopher" ? "#8f2424" : "#1f3b5c"
      }).setOrigin(side === "philosopher" ? 0 : 0.5, 0.5);
      container.add(subText);
      const sealImg = this.add.image(0, 0, "wax_seal").setOrigin(0.5, 0.5).setVisible(false);
      container.add(sealImg);
      const lockImg = this.add.image(0, 0, "confiscate_ribbon").setOrigin(0.5, 0.5).setVisible(false);
      container.add(lockImg);
      const lockText = this.add.text(0, 0, "6s", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#faf3e1",
        backgroundColor: "#7a1919",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 0.5).setVisible(false);
      container.add(lockText);
      const entity = {
        id,
        side,
        slotIndex,
        homeX: 0,
        homeY: 0,
        width: 220,
        height: 80,
        sealed: false,
        lockedUntil: 0,
        container,
        bgRect,
        labelText,
        subText,
        portrait,
        sealImg,
        lockImg,
        lockText
      };
      container.setInteractive(
        new import_phaser.default.Geom.Rectangle(-110, -40, 220, 80),
        import_phaser.default.Geom.Rectangle.Contains
      );
      container.on("pointerover", () => {
        if (this.screen !== "playing" || this.modalPaused) return;
        this.hoveredCard = entity;
        this.showCardTooltip(entity);
        this.redrawCard(entity);
      });
      container.on("pointerout", () => {
        if (this.hoveredCard === entity) {
          this.hoveredCard = null;
          this.redrawCard(entity);
        }
      });
      container.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.modalPaused) return;
        this.audio.unlockAndStartBgm();
        if (this.portArmed) {
          this.placePortAt(pointer.x, pointer.y);
          return;
        }
        this.showCardTooltip(entity);
        if (entity.sealed) {
          this.hud.showToast(`${pair.thinkerName} \u2194 ${pair.reformTitle} is already wax-sealed!`, "good", 2e3);
          return;
        }
        if (entity.lockedUntil > 0) {
          this.audio.playSfx("wrong", { volume: 0.4 });
          this.hud.showToast("Confiscated by a Royal Censor! Wait a moment or distract them with Port.", "warn", 2200);
          return;
        }
        if (this.tutorialStep === 1) {
          this.tutorialStep = 2;
          this.emitHud();
        }
        if (this.selectedCard && this.selectedCard !== entity && this.selectedCard.side !== entity.side) {
          const first = this.selectedCard;
          this.selectedCard = null;
          this.redrawCard(first);
          this.attemptPair(first, entity);
          return;
        }
        this.draggingCard = entity;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.isDraggingMoved = false;
        entity.container.setDepth(30);
        this.audio.playSfx("pickup", { volume: 0.65 });
      });
      return entity;
    }
    handleTablePointerDown(pointer, currentlyOver) {
      if (this.screen !== "playing" || this.modalPaused) return;
      this.audio.unlockAndStartBgm();
      if (this.portArmed && currentlyOver.length === 0) {
        this.placePortAt(pointer.x, pointer.y);
      }
    }
    handlePointerMove(pointer) {
      if (!this.draggingCard || this.screen !== "playing" || this.modalPaused) return;
      const dist = import_phaser.default.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
      if (dist > 10) {
        this.isDraggingMoved = true;
      }
      if (this.isDraggingMoved) {
        this.draggingCard.container.setPosition(pointer.x, pointer.y);
        this.tetherGraphics.clear();
        this.tetherGraphics.lineStyle(3, 15056487, 0.85);
        this.tetherGraphics.beginPath();
        this.tetherGraphics.moveTo(this.draggingCard.homeX, this.draggingCard.homeY);
        this.tetherGraphics.lineTo(pointer.x, pointer.y);
        this.tetherGraphics.strokePath();
      }
    }
    handlePointerUp(pointer) {
      if (!this.draggingCard) return;
      const card = this.draggingCard;
      this.draggingCard = null;
      this.tetherGraphics.clear();
      if (this.isDraggingMoved) {
        const target = this.findDropTarget(card, pointer.x, pointer.y);
        card.container.setPosition(card.homeX, card.homeY);
        card.container.setDepth(10);
        this.isDraggingMoved = false;
        if (target) {
          this.selectedCard = null;
          this.attemptPair(card, target);
        } else {
          this.redrawAllCards();
        }
      } else {
        card.container.setPosition(card.homeX, card.homeY);
        card.container.setDepth(10);
        if (this.selectedCard === card) {
          this.selectedCard = null;
        } else {
          this.selectedCard = card;
        }
        this.redrawAllCards();
      }
    }
    findDropTarget(dragged, px, py) {
      let best = null;
      let bestDist = Infinity;
      for (const other of this.cards) {
        if (other === dragged || other.side === dragged.side || other.sealed || other.lockedUntil > 0) continue;
        const dx = Math.abs(px - other.homeX);
        const dy = Math.abs(py - other.homeY);
        if (dx <= other.width * 0.65 && dy <= other.height * 0.72) {
          const d = Math.hypot(dx, dy);
          if (d < bestDist) {
            bestDist = d;
            best = other;
          }
        }
      }
      return best;
    }
    attemptPair(a, b) {
      const pCard = a.side === "philosopher" ? a : b;
      const rCard = a.side === "reform" ? a : b;
      const pData = ENLIGHTENMENT_PAIRS[pCard.id];
      if (pCard.id === rCard.id) {
        pCard.sealed = true;
        rCard.sealed = true;
        pCard.lockedUntil = 0;
        rCard.lockedUntil = 0;
        pCard.lockImg?.setVisible(false);
        rCard.lockImg?.setVisible(false);
        pCard.lockText?.setVisible(false);
        rCard.lockText?.setVisible(false);
        this.streak += 1;
        const streakBonus = Math.min(100, (this.streak - 1) * 35);
        this.score += 150 + streakBonus;
        this.totalSealedAllActs += 1;
        this.suspicion = Math.max(0, this.suspicion - 6);
        if (this.score > this.highScore) {
          this.highScore = this.score;
          this.onSaveHighScore(this.highScore);
        }
        let bonusMsg = "";
        if (this.streak % 2 === 0 && this.portCount < 3) {
          this.portCount += 1;
          bonusMsg = " (+1 Glass of Port!)";
        }
        this.audio.playSfx("seal", { volume: 0.8 });
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(15);
        }
        for (const c of [pCard, rCard]) {
          c.sealImg?.setVisible(true).setScale(c.sealImg.scaleX * 1.65);
          this.tweens.add({
            targets: c.sealImg,
            scaleX: c.sealImg ? c.sealImg.scaleX / 1.65 : 0.2,
            scaleY: c.sealImg ? c.sealImg.scaleY / 1.65 : 0.2,
            duration: 240,
            ease: "Back.easeOut"
          });
        }
        this.redrawAllCards();
        this.redrawLinks();
        this.hud.showToast(
          `Wax-Sealed! ${pData.thinkerName} \u2194 ${pData.reformTitle}${bonusMsg}`,
          "good",
          2600
        );
        if (!this.seenFirstSealPopup) {
          this.seenFirstSealPopup = true;
          this.seenCensorPopup = true;
          if (this.tutorialStep > 0 && this.tutorialStep < 3) {
            this.tutorialStep = 3;
          }
          this.hud.showExplainModal({
            kicker: "Treaty Wax-Sealed \xB7 New Mechanic",
            title: "Royal Censors Are Watching!",
            body: `${pData.sealFact} Sealed pairs are permanently protected from censorship!`,
            callout: "<strong>Beware Royal Censors:</strong> In the 1700s, royal inspectors banned books and locked printing presses. If a patrolling censor touches an <em>unsealed</em> card, they confiscate it for 6 seconds! Click <strong>Serve Port</strong> (or press <strong>P</strong>) and tap the table to lure censors away.",
            buttonLabel: "Back to the Table"
          });
        }
        this.checkActComplete();
      } else {
        this.streak = 0;
        this.suspicion = Math.min(100, this.suspicion + 5);
        this.audio.playSfx("wrong", { volume: 0.65 });
        for (const c of [pCard, rCard]) {
          this.tweens.add({
            targets: c.container,
            x: c.homeX + 8,
            duration: 55,
            yoyo: true,
            repeat: 2,
            onComplete: () => c.container.setPosition(c.homeX, c.homeY)
          });
        }
        this.hud.showToast(pData.mismatchHint, "warn", 3500);
        this.showCardTooltip(pCard);
      }
      this.emitHud();
    }
    placePortAt(x, y) {
      if (this.portCount <= 0) return;
      this.portCount -= 1;
      this.portArmed = false;
      this.audio.playSfx("port", { volume: 0.78 });
      const px = import_phaser.default.Math.Clamp(x, this.tableBounds.x + 24, this.tableBounds.x + this.tableBounds.w - 24);
      const py = import_phaser.default.Math.Clamp(y, this.tableBounds.y + 24, this.tableBounds.y + this.tableBounds.h - 24);
      const nx = (px - this.tableBounds.x) / Math.max(1, this.tableBounds.w);
      const ny = (py - this.tableBounds.y) / Math.max(1, this.tableBounds.h);
      const scaleFactor = Math.max(0.65, Math.min(1.1, Math.min(this.scale.width / 1100, this.scale.height / 650)));
      const ring = this.add.circle(px, py, 34 * scaleFactor, 13146940, 0.22).setStrokeStyle(2, 15056487, 0.85).setDepth(18);
      const sprite = this.add.image(px, py, "port_glass").setScale(0.24 * scaleFactor).setDepth(19);
      const port = {
        sprite,
        ring,
        x: px,
        y: py,
        nx,
        ny,
        life: 7.5,
        maxLife: 7.5
      };
      this.ports.push(port);
      let nearest = null;
      let nearestDist = Infinity;
      for (const c of this.censors) {
        if (c.state === "patrol") {
          const d = import_phaser.default.Math.Distance.Between(c.x, c.y, px, py);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = c;
          }
        }
      }
      if (nearest) {
        nearest.state = "lured";
        nearest.targetPort = port;
        nearest.bubble.setText("Oh! Port!");
        nearest.bubble.setVisible(true);
      }
      if (this.tutorialStep === 3) {
        this.tutorialStep = 4;
      }
      this.hud.showToast("Glass of Port served! Nearby Royal Censors are distracted.", "good", 2200);
      this.emitHud();
    }
    checkActComplete() {
      const allSealed = this.cards.every((c) => c.sealed);
      if (!allSealed) return;
      this.audio.playSfx("fanfare", { volume: 0.8 });
      const timeBonus = Math.round((100 - this.suspicion) * 4);
      this.score += timeBonus;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.onSaveHighScore(this.highScore);
      }
      if (this.actIndex + 1 < ACT_CONFIGS.length) {
        const nextAct = ACT_CONFIGS[this.actIndex + 1];
        this.tutorialStep = 99;
        this.hud.showExplainModal({
          kicker: `Act ${this.actIndex + 1} Complete \xB7 +${timeBonus} Discretion Bonus`,
          title: nextAct.introTitle,
          body: nextAct.introBody,
          callout: nextAct.introCallout,
          buttonLabel: `Enter ${nextAct.venueName}`,
          onConfirm: () => {
            this.setupAct(this.actIndex + 1, false);
            this.emitHud();
          }
        });
      } else {
        this.screen = "victory";
        this.emitHud();
        this.hud.showEndModal(true, this.score, this.highScore, this.totalSealedAllActs, ACT_CONFIGS.length);
      }
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.audio.playSfx("censor", { volume: 0.85 });
      this.emitHud();
      this.hud.showEndModal(false, this.score, this.highScore, this.totalSealedAllActs, this.actIndex);
    }
    showCardTooltip(card) {
      const pair = ENLIGHTENMENT_PAIRS[card.id];
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.emitHud();
      }
      if (card.side === "philosopher") {
        this.hud.setTooltip({
          title: `${pair.thinkerName} (${pair.thinkerDates})`,
          tag: "Enlightenment Philosopher",
          body: pair.thinkerBio,
          modern: card.sealed ? pair.modernConnection : "Match this thinker to the Civic Reform their idea inspired!"
        });
      } else {
        this.hud.setTooltip({
          title: pair.reformTitle,
          tag: "Civic Reform",
          body: pair.reformSummary,
          modern: pair.modernConnection
        });
      }
    }
    handleResize(gameSize) {
      this.layoutScene(gameSize.width, gameSize.height);
    }
    layoutScene(width, height) {
      if (!this.bgImage) return;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);
      const isPortrait = height > width * 1.05;
      const isShortLandscape = !isPortrait && height < 460;
      let topSafe = isPortrait ? 185 : isShortLandscape ? 64 : 84;
      let bottomSafe = isPortrait ? 148 : isShortLandscape ? 82 : 104;
      if (typeof document !== "undefined") {
        const hudEl = document.getElementById("hud-bar");
        const tutEl = document.getElementById("tutorial-banner");
        const tipEl = document.getElementById("tooltip-bar");
        if (hudEl && !hudEl.classList.contains("hidden")) {
          topSafe = Math.max(topSafe, Math.ceil(hudEl.getBoundingClientRect().bottom) + 10);
        }
        if (tutEl && !tutEl.classList.contains("hidden") && isPortrait) {
          topSafe = Math.max(topSafe, Math.ceil(tutEl.getBoundingClientRect().bottom) + 10);
        }
        if (tipEl && !tipEl.classList.contains("hidden")) {
          const tipTop = tipEl.getBoundingClientRect().top;
          if (tipTop > 0 && tipTop < height) {
            bottomSafe = Math.max(bottomSafe, Math.ceil(height - tipTop) + 10);
          }
        }
      }
      const sideSafe = isPortrait ? 12 : Math.max(20, width * 0.045);
      this.tableBounds = {
        x: sideSafe,
        y: topSafe,
        w: Math.max(240, width - sideSafe * 2),
        h: Math.max(200, height - topSafe - bottomSafe)
      };
      const pCards = this.cards.filter((c) => c.side === "philosopher");
      const rCards = this.cards.filter((c) => c.side === "reform");
      const count = pCards.length;
      if (!isPortrait) {
        const cardW = Math.min(265, Math.max(158, this.tableBounds.w * 0.28));
        const gapY = isShortLandscape ? 6 : 10;
        const cardH = Math.min(82, Math.max(44, (this.tableBounds.h - gapY * (count - 1)) / count));
        const totalH = count * cardH + (count - 1) * gapY;
        const startY = this.tableBounds.y + (this.tableBounds.h - totalH) / 2 + cardH / 2;
        const leftX = this.tableBounds.x + cardW / 2 + 6;
        const rightX = this.tableBounds.x + this.tableBounds.w - cardW / 2 - 6;
        pCards.forEach((c, idx) => {
          this.applyCardLayout(c, leftX, startY + idx * (cardH + gapY), cardW, cardH);
        });
        rCards.forEach((c, idx) => {
          this.applyCardLayout(c, rightX, startY + idx * (cardH + gapY), cardW, cardH);
        });
      } else {
        const cols = 2;
        const rows = Math.ceil(count / cols);
        const gapX = 10;
        const gapY = 8;
        const patrolGap = Math.max(66, this.tableBounds.h * 0.16);
        const bandH = (this.tableBounds.h - patrolGap) / 2;
        const cardW = (this.tableBounds.w - gapX * (cols - 1)) / cols;
        const cardH = Math.min(76, Math.max(48, (bandH - gapY * (rows - 1)) / rows));
        const topStartY = this.tableBounds.y + cardH / 2;
        const botStartY = this.tableBounds.y + bandH + patrolGap + cardH / 2;
        pCards.forEach((c, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const cx = this.tableBounds.x + cardW / 2 + col * (cardW + gapX);
          const cy = topStartY + row * (cardH + gapY);
          this.applyCardLayout(c, cx, cy, cardW, cardH);
        });
        rCards.forEach((c, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const cx = this.tableBounds.x + cardW / 2 + col * (cardW + gapX);
          const cy = botStartY + row * (cardH + gapY);
          this.applyCardLayout(c, cx, cy, cardW, cardH);
        });
      }
      const spriteScale = Math.max(0.2, Math.min(0.32, Math.min(width / 1280, height / 720) * 0.3));
      for (const c of this.censors) {
        c.sprite.setScale(spriteScale);
        c.x = import_phaser.default.Math.Clamp(c.x, this.tableBounds.x + 20, this.tableBounds.x + this.tableBounds.w - 20);
        c.y = import_phaser.default.Math.Clamp(c.y, this.tableBounds.y + 20, this.tableBounds.y + this.tableBounds.h - 20);
        c.sprite.setPosition(c.x, c.y);
      }
      for (const p of this.ports) {
        p.x = this.tableBounds.x + p.nx * this.tableBounds.w;
        p.y = this.tableBounds.y + p.ny * this.tableBounds.h;
        p.sprite.setPosition(p.x, p.y).setScale(spriteScale * 0.82);
        p.ring.setPosition(p.x, p.y);
      }
      this.redrawLinks();
    }
    applyCardLayout(c, x, y, w, h) {
      c.homeX = x;
      c.homeY = y;
      c.width = w;
      c.height = h;
      if (this.draggingCard !== c) {
        c.container.setPosition(x, y);
      }
      const hitArea = c.container.input?.hitArea;
      if (hitArea) {
        hitArea.setTo(-w / 2, -h / 2, w, h);
      }
      const titleFontSize = Math.max(12, Math.min(16, Math.round(h * 0.22)));
      const subFontSize = Math.max(9, Math.min(11, Math.round(h * 0.14)));
      if (c.side === "philosopher" && c.portrait) {
        const pSize = Math.min(h - 10, 62);
        c.portrait.setDisplaySize(pSize, pSize);
        c.portrait.setPosition(-w / 2 + pSize / 2 + 8, 0);
        const textLeft = -w / 2 + pSize + 16;
        const textWrap = Math.max(70, w - pSize - 26);
        c.subText.setFontSize(`${subFontSize}px`).setPosition(textLeft, -h * 0.24);
        c.labelText.setFontSize(`${titleFontSize}px`).setWordWrapWidth(textWrap).setPosition(textLeft, h * 0.08);
      } else {
        c.subText.setFontSize(`${subFontSize}px`).setPosition(0, -h * 0.29);
        c.labelText.setFontSize(`${titleFontSize}px`).setWordWrapWidth(Math.max(90, w - 22)).setPosition(0, h * 0.09);
      }
      const sealDim = Math.min(h * 0.72, 46);
      c.sealImg?.setDisplaySize(sealDim, sealDim).setPosition(w / 2 - sealDim * 0.42, -h / 2 + sealDim * 0.42);
      const lockDim = Math.min(h * 0.85, 56);
      c.lockImg?.setDisplaySize(lockDim, lockDim).setPosition(0, 0);
      c.lockText?.setPosition(0, 0);
      this.redrawCard(c);
    }
    redrawAllCards() {
      for (const c of this.cards) {
        this.redrawCard(c);
      }
    }
    redrawCard(c) {
      const g = c.bgRect;
      g.clear();
      const hw = c.width / 2;
      const hh = c.height / 2;
      const isSelected = this.selectedCard === c;
      const isHovered = this.hoveredCard === c;
      const isLocked = c.lockedUntil > 0;
      g.fillStyle(1773320, 0.38);
      g.fillRoundedRect(-hw + 3, -hh + 4, c.width, c.height, 8);
      const fillCol = c.sealed ? 15918010 : isLocked ? 14074536 : isSelected ? 16775135 : 16182742;
      g.fillStyle(fillCol, 1);
      g.fillRoundedRect(-hw, -hh, c.width, c.height, 8);
      const borderCol = c.sealed ? 13146940 : isLocked ? 9380900 : isSelected ? 15056487 : isHovered ? 12092971 : 8084539;
      const borderW = isSelected || c.sealed ? 3 : 2;
      g.lineStyle(borderW, borderCol, 1);
      g.strokeRoundedRect(-hw, -hh, c.width, c.height, 8);
      g.lineStyle(1, c.side === "philosopher" ? 9380900 : 2046812, 0.28);
      g.strokeRoundedRect(-hw + 4, -hh + 4, c.width - 8, c.height - 8, 5);
    }
    redrawLinks() {
      this.linkGraphics.clear();
      const pCards = this.cards.filter((c) => c.side === "philosopher" && c.sealed);
      for (const p of pCards) {
        const r = this.cards.find((c) => c.side === "reform" && c.id === p.id);
        if (!r) continue;
        this.linkGraphics.lineStyle(6, 2759954, 0.35);
        this.linkGraphics.beginPath();
        this.linkGraphics.moveTo(p.homeX, p.homeY);
        this.linkGraphics.lineTo(r.homeX, r.homeY);
        this.linkGraphics.strokePath();
        this.linkGraphics.lineStyle(3, 15056487, 0.9);
        this.linkGraphics.beginPath();
        this.linkGraphics.moveTo(p.homeX, p.homeY);
        this.linkGraphics.lineTo(r.homeX, r.homeY);
        this.linkGraphics.strokePath();
      }
    }
    updateDustMotes(dt) {
      const w = Math.max(100, this.scale.width);
      const h = Math.max(100, this.scale.height);
      for (const m of this.dustMotes) {
        m.phase += dt * 1.4;
        m.dot.x += m.vx * dt;
        m.dot.y += m.vy * dt;
        if (m.dot.x > w + 10) m.dot.x = -10;
        if (m.dot.y > h + 10) m.dot.y = -10;
        m.dot.setAlpha(m.baseAlpha * (0.65 + 0.35 * Math.sin(m.phase)));
      }
    }
    emitHud() {
      const cfg = ACT_CONFIGS[this.actIndex] ?? ACT_CONFIGS[0];
      const sealedCount = this.cards.filter((c) => c.side === "philosopher" && c.sealed).length;
      const snap = {
        screen: this.screen,
        actNumber: cfg.actNumber,
        year: cfg.year,
        venueName: cfg.venueName,
        sealedCount,
        totalPairs: cfg.pairIds.length,
        score: this.score,
        highScore: this.highScore,
        suspicion: this.suspicion,
        portCount: this.portCount,
        portArmed: this.portArmed,
        muted: this.audio.isMuted(),
        streak: this.streak,
        tutorialStep: this.tutorialStep
      };
      this.hud.syncHud(snap);
    }
  };

  // src/ui/HudOverlay.ts
  var HudOverlay = class {
    callbacks;
    toastTimer = null;
    activeExplainConfirm = null;
    glossaryOpenedFromTitle = false;
    // Cached DOM nodes
    hudBar = document.getElementById("hud-bar");
    hudActLabel = document.getElementById("hud-act-label");
    hudVenueName = document.getElementById("hud-venue-name");
    hudPairs = document.getElementById("hud-pairs");
    hudScore = document.getElementById("hud-score");
    hudSuspicionPct = document.getElementById("hud-suspicion-pct");
    hudSuspicionFill = document.getElementById("hud-suspicion-fill");
    hudPortCount = document.getElementById("hud-port-count");
    btnPort = document.getElementById("btn-port");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepTag = document.getElementById("tutorial-step-tag");
    tutorialText = document.getElementById("tutorial-text");
    btnSkipTut = document.getElementById("btn-skip-tut");
    tooltipBar = document.getElementById("tooltip-bar");
    tooltipTitle = document.getElementById("tooltip-title");
    tooltipTag = document.getElementById("tooltip-tag");
    tooltipBody = document.getElementById("tooltip-body");
    tooltipModern = document.getElementById("tooltip-modern");
    feedbackToast = document.getElementById("feedback-toast");
    modalTitle = document.getElementById("modal-title");
    titleBestScore = document.getElementById("title-best-score");
    btnStartGame = document.getElementById("btn-start-game");
    btnTitleGlossary = document.getElementById("btn-title-glossary");
    modalExplain = document.getElementById("modal-explain");
    explainKicker = document.getElementById("explain-kicker");
    explainTitle = document.getElementById("explain-title");
    explainBody = document.getElementById("explain-body");
    explainCallout = document.getElementById("explain-callout");
    btnExplainContinue = document.getElementById("btn-explain-continue");
    modalGlossary = document.getElementById("modal-glossary");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    modalEnd = document.getElementById("modal-end");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endSummary = document.getElementById("end-summary");
    endTakeaway = document.getElementById("end-takeaway");
    btnRestart = document.getElementById("btn-restart");
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.populateGlossary();
      this.bindEvents();
    }
    populateGlossary() {
      const ids = [
        "locke",
        "montesquieu",
        "voltaire",
        "wollstonecraft",
        "smith",
        "diderot"
      ];
      this.glossaryList.innerHTML = ids.map((id) => {
        const p = ENLIGHTENMENT_PAIRS[id];
        return `<div class="glossary-item">
          <b>${p.thinkerName}</b> (${p.thinkerDates})<br/>
          ${p.thinkerBio}<br/>
          <em>Reform:</em> ${p.reformTitle} \u2014 ${p.modernConnection}
        </div>`;
      }).join("");
    }
    bindEvents() {
      this.btnStartGame.addEventListener("click", () => {
        this.modalTitle.classList.add("hidden");
        this.callbacks.onStartGame();
      });
      this.btnTitleGlossary.addEventListener("click", () => {
        this.glossaryOpenedFromTitle = true;
        this.modalTitle.classList.add("hidden");
        this.modalGlossary.classList.remove("hidden");
      });
      this.btnGlossary.addEventListener("click", () => {
        this.glossaryOpenedFromTitle = false;
        this.modalGlossary.classList.remove("hidden");
        this.callbacks.onModalPauseChange(true);
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.modalGlossary.classList.add("hidden");
        if (this.glossaryOpenedFromTitle) {
          this.modalTitle.classList.remove("hidden");
        } else {
          this.callbacks.onModalPauseChange(false);
        }
      });
      this.btnPort.addEventListener("click", () => {
        this.callbacks.onTogglePort();
      });
      this.btnMute.addEventListener("click", () => {
        this.callbacks.onToggleMute();
      });
      this.btnSkipTut.addEventListener("click", () => {
        this.callbacks.onSkipTutorial();
      });
      this.btnExplainContinue.addEventListener("click", () => {
        this.modalExplain.classList.add("hidden");
        this.callbacks.onModalPauseChange(false);
        const cb = this.activeExplainConfirm;
        this.activeExplainConfirm = null;
        if (cb) cb();
      });
      this.btnRestart.addEventListener("click", () => {
        this.modalEnd.classList.add("hidden");
        this.callbacks.onRestartGame();
      });
    }
    setTitleHighScore(highScore) {
      if (highScore > 0) {
        this.titleBestScore.textContent = `Highest Salon Prestige: ${highScore}`;
      } else {
        this.titleBestScore.textContent = "";
      }
    }
    syncHud(snap) {
      const showHud = snap.screen === "playing" && !this.isModalOpen();
      this.hudBar.classList.toggle("hidden", !showHud);
      this.tooltipBar.classList.toggle("hidden", !showHud);
      if (snap.screen === "title") {
        this.modalTitle.classList.remove("hidden");
        this.modalEnd.classList.add("hidden");
        this.modalExplain.classList.add("hidden");
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.modalTitle.classList.add("hidden");
      const roman = snap.actNumber === 1 ? "I" : snap.actNumber === 2 ? "II" : "III";
      this.hudActLabel.textContent = `Act ${roman} \xB7 ${snap.year}`;
      this.hudVenueName.textContent = snap.venueName;
      this.hudPairs.textContent = `${snap.sealedCount} / ${snap.totalPairs}`;
      this.hudScore.textContent = String(snap.score);
      const pct = Math.min(100, Math.max(0, Math.round(snap.suspicion)));
      this.hudSuspicionPct.textContent = `${pct}%`;
      this.hudSuspicionFill.style.width = `${pct}%`;
      this.hudPortCount.textContent = `\xD7${snap.portCount}`;
      this.btnPort.disabled = snap.portCount <= 0;
      this.btnPort.classList.toggle("port-active", snap.portArmed);
      this.btnMute.textContent = snap.muted ? "\u2715" : "\u266A";
      this.updateTutorialBanner(snap.tutorialStep, showHud);
    }
    updateTutorialBanner(step, visible) {
      if (!visible || step >= 99 || step <= 0) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      if (step === 1) {
        this.tutorialStepTag.textContent = "Salon Guide \xB7 Step 1 of 4";
        this.tutorialText.textContent = isTouch ? "Tap any Philosopher or Civic Reform card to read its plain-language definition below." : "Hover or click any Philosopher or Civic Reform card to read its plain-language definition below.";
      } else if (step === 2) {
        this.tutorialStepTag.textContent = "Salon Guide \xB7 Step 2 of 4";
        this.tutorialText.textContent = isTouch ? "Drag a Philosopher card onto its matching Civic Reform card (or tap one, then tap the other) to seal your first treaty!" : "Drag a Philosopher card onto its matching Civic Reform card (or click one, then click the other) to seal it with wax!";
      } else if (step === 3) {
        this.tutorialStepTag.textContent = "Salon Guide \xB7 Step 3 of 4";
        this.tutorialText.textContent = 'A Royal Censor is patrolling! Tap "Serve Port" above, then tap the center table to lure the censor away.';
      } else {
        this.tutorialStepTag.textContent = "Salon Guide \xB7 Step 4 of 4";
        this.tutorialText.textContent = "Splendid! Seal all remaining Enlightenment pairs before Censor Suspicion reaches 100%.";
      }
    }
    setTooltip(info) {
      this.tooltipTitle.textContent = info.title;
      this.tooltipTag.textContent = info.tag;
      this.tooltipBody.textContent = info.body;
      this.tooltipModern.textContent = info.modern;
    }
    showToast(message, tone = "neutral", durationMs = 2800) {
      this.feedbackToast.textContent = message;
      this.feedbackToast.classList.remove("hidden", "toast-good", "toast-warn");
      if (tone === "good") this.feedbackToast.classList.add("toast-good");
      if (tone === "warn") this.feedbackToast.classList.add("toast-warn");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.feedbackToast.classList.add("hidden");
        this.toastTimer = null;
      }, durationMs);
    }
    showExplainModal(payload) {
      this.feedbackToast.classList.add("hidden");
      this.explainKicker.textContent = payload.kicker;
      this.explainTitle.textContent = payload.title;
      this.explainBody.textContent = payload.body;
      this.explainCallout.innerHTML = payload.callout;
      this.btnExplainContinue.textContent = payload.buttonLabel ?? "Continue";
      this.activeExplainConfirm = payload.onConfirm ?? null;
      this.modalExplain.classList.remove("hidden");
      this.callbacks.onModalPauseChange(true);
    }
    showEndModal(victory, score, highScore, totalSealed, actsCleared) {
      this.feedbackToast.classList.add("hidden");
      this.modalExplain.classList.add("hidden");
      this.modalGlossary.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      if (victory) {
        this.endKicker.textContent = "Grand Encyclop\xE9die Published \xB7 Victory";
        this.endTitle.textContent = "Age of Reason Achieved!";
        this.endSummary.textContent = `You sealed ${totalSealed} Enlightenment treaties across all 3 venues with a Prestige Score of ${score} (Best: ${highScore}).`;
        this.endTakeaway.innerHTML = "<strong>Historical Takeaway:</strong> From Parisian salons to London coffeehouses, open debate connected ideas like <em>natural rights</em>, <em>separation of powers</em>, <em>free speech</em>, <em>equal education for women</em>, <em>open markets</em>, and the <em>Encyclop\xE9die</em> directly to modern democratic institutions.";
        this.btnRestart.textContent = "Play Again";
      } else {
        this.endKicker.textContent = "Royal Censors Shut Down the Debate";
        this.endTitle.textContent = "The Salon Was Closed!";
        this.endSummary.textContent = `Censor Suspicion reached 100% after ${totalSealed} sealed treaties across ${actsCleared} completed act(s). Final Score: ${score} (Best: ${highScore}).`;
        this.endTakeaway.innerHTML = "<strong>Salon Strategy Tip:</strong> Hover or tap cards to check plain-language clues, seal pairs quickly so censors cannot lock them, and serve a <em>Glass of Port</em> whenever a Royal Censor approaches an unsealed card!";
        this.btnRestart.textContent = "Try Again";
      }
      this.modalEnd.classList.remove("hidden");
    }
    closeTransientModals() {
      if (!this.modalGlossary.classList.contains("hidden")) {
        this.btnGlossaryClose.click();
        return true;
      }
      return false;
    }
    isModalOpen() {
      return !this.modalTitle.classList.contains("hidden") || !this.modalExplain.classList.contains("hidden") || !this.modalGlossary.classList.contains("hidden") || !this.modalEnd.classList.contains("hidden");
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new SalonAudio();
    void audio.preload();
    const savedHighScore = await loadState("salon_high_score", 0);
    let highScore = Number.isFinite(savedHighScore) ? savedHighScore : 0;
    const scene = new SalonScene();
    const hud = new HudOverlay({
      onStartGame: () => scene.startNewCampaign(),
      onRestartGame: () => scene.startNewCampaign(),
      onTogglePort: () => scene.togglePortMode(),
      onToggleMute: () => scene.toggleMute(),
      onSkipTutorial: () => scene.skipTutorial(),
      onModalPauseChange: (paused) => scene.setModalPaused(paused)
    });
    scene.configure({
      hud,
      audio,
      highScore,
      onSaveHighScore: (nextScore) => {
        highScore = nextScore;
        void saveState("salon_high_score", nextScore);
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2b1a10",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return scene.getDebugState();
      },
      sim(seconds) {
        scene.sim(seconds);
      },
      pause() {
        scene.setModalPaused(true);
      },
      resume() {
        scene.setModalPaused(false);
      },
      startGame() {
        scene.startNewCampaign();
      },
      armPort() {
        scene.togglePortMode();
      },
      pairById(thinkerId) {
        return scene.pairById(thinkerId);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXc3OWp2MC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9TYWxvblNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2VubGlnaHRlbm1lbnREYXRhLnRzIiwgIi4uL3NyYy91aS9IdWRPdmVybGF5LnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYWxvbkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBTYWxvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU2Fsb25TY2VuZSc7XG5pbXBvcnQgeyBUaGlua2VySWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZE92ZXJsYXkgfSBmcm9tICcuL3VpL0h1ZE92ZXJsYXknO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgb2ZmbGluZSBTcGVjdHJhbCBmb250cyBhcmUgcmVhZHkgYmVmb3JlIFBoYXNlciByZW5kZXJzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIENvbnRpbnVlIGV2ZW4gaWYgZm9udCBwcm9taXNlIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBTYWxvbkF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNhdmVkSGlnaFNjb3JlID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oJ3NhbG9uX2hpZ2hfc2NvcmUnLCAwKTtcbiAgbGV0IGhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShzYXZlZEhpZ2hTY29yZSkgPyBzYXZlZEhpZ2hTY29yZSA6IDA7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgU2Fsb25TY2VuZSgpO1xuICBjb25zdCBodWQgPSBuZXcgSHVkT3ZlcmxheSh7XG4gICAgb25TdGFydEdhbWU6ICgpID0+IHNjZW5lLnN0YXJ0TmV3Q2FtcGFpZ24oKSxcbiAgICBvblJlc3RhcnRHYW1lOiAoKSA9PiBzY2VuZS5zdGFydE5ld0NhbXBhaWduKCksXG4gICAgb25Ub2dnbGVQb3J0OiAoKSA9PiBzY2VuZS50b2dnbGVQb3J0TW9kZSgpLFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gc2NlbmUudG9nZ2xlTXV0ZSgpLFxuICAgIG9uU2tpcFR1dG9yaWFsOiAoKSA9PiBzY2VuZS5za2lwVHV0b3JpYWwoKSxcbiAgICBvbk1vZGFsUGF1c2VDaGFuZ2U6IChwYXVzZWQpID0+IHNjZW5lLnNldE1vZGFsUGF1c2VkKHBhdXNlZClcbiAgfSk7XG5cbiAgc2NlbmUuY29uZmlndXJlKHtcbiAgICBodWQsXG4gICAgYXVkaW8sXG4gICAgaGlnaFNjb3JlLFxuICAgIG9uU2F2ZUhpZ2hTY29yZTogKG5leHRTY29yZTogbnVtYmVyKSA9PiB7XG4gICAgICBoaWdoU2NvcmUgPSBuZXh0U2NvcmU7XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnc2Fsb25faGlnaF9zY29yZScsIG5leHRTY29yZSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyYjFhMTAnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUlxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUidcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdXG4gIH0pO1xuXG4gIC8vIEd1YXJkIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldERlYnVnU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0TW9kYWxQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5zZXRNb2RhbFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzY2VuZS5zdGFydE5ld0NhbXBhaWduKCk7XG4gICAgfSxcbiAgICBhcm1Qb3J0KCkge1xuICAgICAgc2NlbmUudG9nZ2xlUG9ydE1vZGUoKTtcbiAgICB9LFxuICAgIHBhaXJCeUlkKHRoaW5rZXJJZDogVGhpbmtlcklkKSB7XG4gICAgICByZXR1cm4gc2NlbmUucGFpckJ5SWQodGhpbmtlcklkKTtcbiAgICB9XG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncGlja3VwJ1xuICB8ICdzZWFsJ1xuICB8ICd3cm9uZydcbiAgfCAncG9ydCdcbiAgfCAnY2Vuc29yJ1xuICB8ICdmYW5mYXJlJ1xuICB8ICdjbGljayc7XG5cbmV4cG9ydCBjbGFzcyBTYWxvbkF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc2Fsb25fb2ZfcmVhc29uX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTBcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vc2Fsb25fYmdtLm1wMycsXG4gICAgICBwaWNrdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BpY2t1cC53YXYnLFxuICAgICAgc2VhbDogJ2Fzc2V0cy9hdWRpby9zZnhfc2VhbC53YXYnLFxuICAgICAgd3Jvbmc6ICdhc3NldHMvYXVkaW8vc2Z4X3dyb25nLndhdicsXG4gICAgICBwb3J0OiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3J0LndhdicsXG4gICAgICBjZW5zb3I6ICdhc3NldHMvYXVkaW8vc2Z4X2NlbnNvci53YXYnLFxuICAgICAgZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfZmFuZmFyZS53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdidcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43LFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wNFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTYWxvbkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQUNUX0NPTkZJR1MsIEVOTElHSFRFTk1FTlRfUEFJUlMgfSBmcm9tICcuLi9kYXRhL2VubGlnaHRlbm1lbnREYXRhJztcbmltcG9ydCB7IEFjdENvbmZpZywgR2FtZVNjcmVlbiwgSHVkU25hcHNob3QsIFRoaW5rZXJJZCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEh1ZE92ZXJsYXkgfSBmcm9tICcuLi91aS9IdWRPdmVybGF5JztcblxudHlwZSBDYXJkU2lkZSA9ICdwaGlsb3NvcGhlcicgfCAncmVmb3JtJztcblxuaW50ZXJmYWNlIENhcmRFbnRpdHkge1xuICBpZDogVGhpbmtlcklkO1xuICBzaWRlOiBDYXJkU2lkZTtcbiAgc2xvdEluZGV4OiBudW1iZXI7XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBzZWFsZWQ6IGJvb2xlYW47XG4gIGxvY2tlZFVudGlsOiBudW1iZXI7IC8vIGVsYXBzZWRTaW1TZWNcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZ1JlY3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHBvcnRyYWl0PzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzZWFsSW1nPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsb2NrSW1nPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsb2NrVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgQ2Vuc29yRW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJ1YmJsZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHdheXBvaW50czogQXJyYXk8eyBueDogbnVtYmVyOyBueTogbnVtYmVyIH0+O1xuICB3cEluZGV4OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBzdGF0ZTogJ3BhdHJvbCcgfCAnbHVyZWQnIHwgJ3NpcHBpbmcnO1xuICB0YXJnZXRQb3J0OiBQb3J0RW50aXR5IHwgbnVsbDtcbiAgc2lwVGltZXI6IG51bWJlcjtcbiAgY29uZmlzY2F0ZUNvb2xkb3duOiBudW1iZXI7XG4gIHN0cmlkZVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQb3J0RW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBueDogbnVtYmVyO1xuICBueTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgZG90OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFNhbG9uU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGh1ZCE6IEh1ZE92ZXJsYXk7XG4gIHByaXZhdGUgYXVkaW8hOiBTYWxvbkF1ZGlvO1xuICBwcml2YXRlIG9uU2F2ZUhpZ2hTY29yZSE6IChzY29yZTogbnVtYmVyKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBtb2RhbFBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgcGVuZGluZ1N0YXJ0ID0gZmFsc2U7XG4gIHByaXZhdGUgYWN0SW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIHRvdGFsU2VhbGVkQWxsQWN0cyA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBzdXNwaWNpb24gPSAwO1xuICBwcml2YXRlIHBvcnRDb3VudCA9IDI7XG4gIHByaXZhdGUgcG9ydEFybWVkID0gZmFsc2U7XG4gIHByaXZhdGUgcG9ydFJlZ2VuVGltZXIgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRTaW1TZWMgPSAwO1xuXG4gIC8vIFR1dG9yaWFsICYgZWR1Y2F0aW9uYWwgcG9wLXVwIHRyYWNraW5nXG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDsgLy8gMS4uNCBhY3RpdmUsIDk5IGRvbmVcbiAgcHJpdmF0ZSBzZWVuRmlyc3RTZWFsUG9wdXAgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzZWVuQ2Vuc29yUG9wdXAgPSBmYWxzZTtcblxuICAvLyBTY2VuZSBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRhYmxlQm91bmRzID0geyB4OiAwLCB5OiAwLCB3OiA4MDAsIGg6IDUwMCB9O1xuICBwcml2YXRlIGxpbmtHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0ZXRoZXJHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkdXN0TW90ZXM6IER1c3RNb3RlW10gPSBbXTtcblxuICBwcml2YXRlIGNhcmRzOiBDYXJkRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBjZW5zb3JzOiBDZW5zb3JFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHBvcnRzOiBQb3J0RW50aXR5W10gPSBbXTtcblxuICAvLyBTZWxlY3Rpb24gLyBEcmFnIHN0YXRlXG4gIHByaXZhdGUgc2VsZWN0ZWRDYXJkOiBDYXJkRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dpbmdDYXJkOiBDYXJkRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ01vdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgaG92ZXJlZENhcmQ6IENhcmRFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldkEgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1NhbG9uU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZShkZXBzOiB7XG4gICAgaHVkOiBIdWRPdmVybGF5O1xuICAgIGF1ZGlvOiBTYWxvbkF1ZGlvO1xuICAgIGhpZ2hTY29yZTogbnVtYmVyO1xuICAgIG9uU2F2ZUhpZ2hTY29yZTogKHNjb3JlOiBudW1iZXIpID0+IHZvaWQ7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmh1ZCA9IGRlcHMuaHVkO1xuICAgIHRoaXMuYXVkaW8gPSBkZXBzLmF1ZGlvO1xuICAgIHRoaXMuaGlnaFNjb3JlID0gZGVwcy5oaWdoU2NvcmU7XG4gICAgdGhpcy5vblNhdmVIaWdoU2NvcmUgPSBkZXBzLm9uU2F2ZUhpZ2hTY29yZTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2Fsb25fYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NhbG9uX3RhYmxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm95YWxfY2Vuc29yJywgJ2Fzc2V0cy9zcHJpdGVzL3JveWFsX2NlbnNvci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BvcnRfZ2xhc3MnLCAnYXNzZXRzL3Nwcml0ZXMvcG9ydF9nbGFzcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dheF9zZWFsJywgJ2Fzc2V0cy9zcHJpdGVzL3dheF9zZWFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29uZmlzY2F0ZV9yaWJib24nLCAnYXNzZXRzL3Nwcml0ZXMvY29uZmlzY2F0ZV9yaWJib24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwb3J0cmFpdHMnLCAnYXNzZXRzL3Nwcml0ZXMvcG9ydHJhaXRzX3NoZWV0XzR4Mi5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seVxuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5hY3RJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50b3RhbFNlYWxlZEFsbEFjdHMgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnN1c3BpY2lvbiA9IDA7XG4gICAgdGhpcy5wb3J0Q291bnQgPSAyO1xuICAgIHRoaXMucG9ydEFybWVkID0gZmFsc2U7XG4gICAgdGhpcy5wb3J0UmVnZW5UaW1lciA9IDA7XG4gICAgdGhpcy5lbGFwc2VkU2ltU2VjID0gMDtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5zZWVuRmlyc3RTZWFsUG9wdXAgPSBmYWxzZTtcbiAgICB0aGlzLnNlZW5DZW5zb3JQb3B1cCA9IGZhbHNlO1xuICAgIHRoaXMuY2FyZHMgPSBbXTtcbiAgICB0aGlzLmNlbnNvcnMgPSBbXTtcbiAgICB0aGlzLnBvcnRzID0gW107XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnZ2luZ0NhcmQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENhcmQgPSBudWxsO1xuXG4gICAgLy8gQmFja2dyb3VuZCBzdW5saXQgbWFob2dhbnkgc2Fsb24gdGFibGVcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2Fsb25fYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIHN1bmxpdCBkdXN0IG1vdGVzIGZsb2F0aW5nIGFjcm9zcyB0aGUgc2Fsb24gdGFibGVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIyOyBpKyspIHtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCBNYXRoLm1heCgxMDAsIHRoaXMuc2NhbGUud2lkdGgpKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIE1hdGgubWF4KDEwMCwgdGhpcy5zY2FsZS5oZWlnaHQpKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS40LCAzLjApLFxuICAgICAgICAgIDB4ZmRmMmQwLFxuICAgICAgICAgIDAuMjhcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMik7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgZG90LFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDUsIDE0KSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLCA5KSxcbiAgICAgICAgYmFzZUFscGhhOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4xNCwgMC4zNiksXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmxpbmtHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy50ZXRoZXJHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjgpO1xuXG4gICAgLy8gQnVpbGQgYW4gaW5pdGlhbCBkZWNvcmF0aXZlIHRhYmxlIGxheW91dCB2aXNpYmxlIGJlaGluZCB0aGUgdGl0bGUgbW9kYWxcbiAgICB0aGlzLnNldHVwQWN0KDAsIHRydWUpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gSW5wdXQgYmluZGluZ3NcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIHRoaXMuaGFuZGxlUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIHRoaXMuaGFuZGxlVGFibGVQb2ludGVyRG93biwgdGhpcyk7XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1QJywgKCkgPT4gdGhpcy50b2dnbGVQb3J0TW9kZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm1vZGFsUGF1c2VkKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlUG9ydE1vZGUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1NJywgKCkgPT4gdGhpcy50b2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVTQycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmh1ZC5jbG9zZVRyYW5zaWVudE1vZGFscygpKSByZXR1cm47XG4gICAgICB0aGlzLnBvcnRBcm1lZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zZWxlY3RlZENhcmQgPSBudWxsO1xuICAgICAgdGhpcy5yZWRyYXdBbGxDYXJkcygpO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWQuc2V0VGl0bGVIaWdoU2NvcmUodGhpcy5oaWdoU2NvcmUpO1xuICAgIHRoaXMucmVhZHkgPSB0cnVlO1xuICAgIGlmICh0aGlzLnBlbmRpbmdTdGFydCkge1xuICAgICAgdGhpcy5wZW5kaW5nU3RhcnQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RhcnROZXdDYW1wYWlnbigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdDYW1wYWlnbigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucmVhZHkpIHtcbiAgICAgIHRoaXMucGVuZGluZ1N0YXJ0ID0gdHJ1ZTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLmFjdEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnRvdGFsU2VhbGVkQWxsQWN0cyA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICB0aGlzLnNlZW5GaXJzdFNlYWxQb3B1cCA9IGZhbHNlO1xuICAgIHRoaXMuc2VlbkNlbnNvclBvcHVwID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2V0dXBBY3QoMCwgZmFsc2UpO1xuICAgIHRoaXMuaHVkLnNldFRvb2x0aXAoe1xuICAgICAgdGl0bGU6ICdXZWxjb21lIHRvIHRoZSBQYXJpc2lhbiBTYWxvbiEnLFxuICAgICAgdGFnOiAnU3RlcCAxIFx1MDBCNyBJbnNwZWN0IGEgQ2FyZCcsXG4gICAgICBib2R5OiAnSG92ZXIgb3IgdGFwIGFueSBQaGlsb3NvcGhlciBjYXJkIG9uIHRoZSBsZWZ0IChvciB0b3ApIGFuZCBhbnkgQ2l2aWMgUmVmb3JtIGNhcmQgb24gdGhlIHJpZ2h0IChvciBib3R0b20pIHRvIHJlYWQgaXRzIHBsYWluLWxhbmd1YWdlIG1lYW5pbmcuJyxcbiAgICAgIG1vZGVybjogJ1RpcDogRHJhZyBhIFBoaWxvc29waGVyIG9udG8gdGhlaXIgbWF0Y2hpbmcgQ2l2aWMgUmVmb3JtXHUyMDE0b3IgdGFwIG9uZSwgdGhlbiB0YXAgdGhlIG90aGVyISdcbiAgICB9KTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RhbFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gcGF1c2VkO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHBhdXNlZCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGF1c2VkJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGF1c2VkJyAmJiAhcGF1c2VkKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB9XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUG9ydE1vZGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbFBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBvcnRDb3VudCA8PSAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dyb25nJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ05vIEdsYXNzZXMgb2YgUG9ydCBsZWZ0ISBTZWFsIDIgcGFpcnMgaW4gYSByb3cgdG8gZWFybiBhbm90aGVyLicsICd3YXJuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMucG9ydEFybWVkID0gIXRoaXMucG9ydEFybWVkO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkID0gbnVsbDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgaWYgKHRoaXMucG9ydEFybWVkKSB7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ1RhcCBhbnl3aGVyZSBvbiB0aGUgc2Fsb24gdGFibGUgdG8gc2VydmUgYSBHbGFzcyBvZiBQb3J0IScsICduZXV0cmFsJywgMjQwMCk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3QWxsQ2FyZHMoKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHVibGljIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDk5O1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBwYWlyQnlJZCh0aGlua2VySWQ6IFRoaW5rZXJJZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHBDYXJkID0gdGhpcy5jYXJkcy5maW5kKChjKSA9PiBjLnNpZGUgPT09ICdwaGlsb3NvcGhlcicgJiYgYy5pZCA9PT0gdGhpbmtlcklkICYmICFjLnNlYWxlZCk7XG4gICAgY29uc3QgckNhcmQgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuc2lkZSA9PT0gJ3JlZm9ybScgJiYgYy5pZCA9PT0gdGhpbmtlcklkICYmICFjLnNlYWxlZCk7XG4gICAgaWYgKCFwQ2FyZCB8fCAhckNhcmQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmF0dGVtcHRQYWlyKHBDYXJkLCByQ2FyZCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0RGVidWdTdGF0ZSgpIHtcbiAgICBjb25zdCBjZmcgPSBBQ1RfQ09ORklHU1t0aGlzLmFjdEluZGV4XSA/PyBBQ1RfQ09ORklHU1swXTtcbiAgICBjb25zdCBzZWFsZWQgPSB0aGlzLmNhcmRzLmZpbHRlcigoYykgPT4gYy5zaWRlID09PSAncGhpbG9zb3BoZXInICYmIGMuc2VhbGVkKS5sZW5ndGg7XG4gICAgY29uc3QgZmlyc3RDZW5zb3IgPSB0aGlzLmNlbnNvcnNbMF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JyA/ICdnYW1lb3ZlcicgOiB0aGlzLnNjcmVlbiA9PT0gJ3BhdXNlZCcgPyAncGxheWluZycgOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbCgoMTAwIC0gdGhpcy5zdXNwaWNpb24pIC8gMjUpKSxcbiAgICAgIGFjdDogY2ZnLmFjdE51bWJlcixcbiAgICAgIHNlYWxlZCxcbiAgICAgIHRvdGFsUGFpcnM6IGNmZy5wYWlySWRzLmxlbmd0aCxcbiAgICAgIHN1c3BpY2lvbjogTWF0aC5yb3VuZCh0aGlzLnN1c3BpY2lvbiAqIDEwKSAvIDEwLFxuICAgICAgcG9ydENvdW50OiB0aGlzLnBvcnRDb3VudCxcbiAgICAgIHBvcnRBcm1lZDogdGhpcy5wb3J0QXJtZWQsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQoZmlyc3RDZW5zb3I/LnggPz8gdGhpcy5zY2FsZS53aWR0aCAvIDIpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKGZpcnN0Q2Vuc29yPy55ID8/IHRoaXMuc2NhbGUuaGVpZ2h0IC8gMilcbiAgICAgIH1cbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy51cGRhdGVEdXN0TW90ZXMoZHQpO1xuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5tb2RhbFBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcbiAgICBjb25zdCBhUHJlc3NlZCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnM/LlswXT8ucHJlc3NlZCk7XG4gICAgaWYgKGFQcmVzc2VkICYmICF0aGlzLmdhbWVwYWRQcmV2QSkge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdDYW1wYWlnbigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm1vZGFsUGF1c2VkKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlUG9ydE1vZGUoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5nYW1lcGFkUHJldkEgPSBhUHJlc3NlZDtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxQYXVzZWQpIHJldHVybjtcblxuICAgIHRoaXMuZWxhcHNlZFNpbVNlYyArPSBkdDtcbiAgICBjb25zdCBjZmcgPSBBQ1RfQ09ORklHU1t0aGlzLmFjdEluZGV4XTtcblxuICAgIC8vIFBhc3NpdmUgc3VzcGljaW9uIHJpc2UgKGdlbnRsZXIgZHVyaW5nIGVhcmx5IHR1dG9yaWFsIHN0ZXBzIDEtMilcbiAgICBjb25zdCB0dXRvcmlhbEZhY3RvciA9IHRoaXMudHV0b3JpYWxTdGVwID4gMCAmJiB0aGlzLnR1dG9yaWFsU3RlcCA8PSAyID8gMC4yIDogMS4wO1xuICAgIHRoaXMuc3VzcGljaW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnN1c3BpY2lvbiArIGNmZy5zdXNwaWNpb25QZXJTZWMgKiB0dXRvcmlhbEZhY3RvciAqIGR0KTtcblxuICAgIC8vIFBhc3NpdmUgUG9ydCByZWdlbmVyYXRpb24gKGV2ZXJ5IDE4cyB1cCB0byAzKVxuICAgIGlmICh0aGlzLnBvcnRDb3VudCA8IDMpIHtcbiAgICAgIHRoaXMucG9ydFJlZ2VuVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5wb3J0UmVnZW5UaW1lciA+PSAxOCkge1xuICAgICAgICB0aGlzLnBvcnRSZWdlblRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5wb3J0Q291bnQgKz0gMTtcbiAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdUaGUgc2Fsb24gYnV0bGVyIHBvdXJlZCBhIGZyZXNoIEdsYXNzIG9mIFBvcnQhJywgJ25ldXRyYWwnLCAyMDAwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wb3J0UmVnZW5UaW1lciA9IDA7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFjdGl2ZSBQb3J0IGdsYXNzZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wb3J0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucG9ydHNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTaW1TZWMgKiA2KSAqIDAuMTQ7XG4gICAgICBwLnJpbmcuc2V0U2NhbGUocHVsc2UpO1xuICAgICAgcC5yaW5nLnNldEFscGhhKE1hdGgubWF4KDAuMTUsIChwLmxpZmUgLyBwLm1heExpZmUpICogMC41NSkpO1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNlbnNvcnMpIHtcbiAgICAgICAgICBpZiAoYy50YXJnZXRQb3J0ID09PSBwKSB7XG4gICAgICAgICAgICBjLnRhcmdldFBvcnQgPSBudWxsO1xuICAgICAgICAgICAgYy5zdGF0ZSA9ICdwYXRyb2wnO1xuICAgICAgICAgICAgYy5idWJibGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgcC5yaW5nLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wb3J0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGxvY2tlZCBjYXJkIHRpbWVyc1xuICAgIGxldCBsb2NrQ2hhbmdlZCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgY2FyZCBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICBpZiAoY2FyZC5sb2NrZWRVbnRpbCA+IDApIHtcbiAgICAgICAgY29uc3QgcmVtID0gY2FyZC5sb2NrZWRVbnRpbCAtIHRoaXMuZWxhcHNlZFNpbVNlYztcbiAgICAgICAgaWYgKHJlbSA8PSAwKSB7XG4gICAgICAgICAgY2FyZC5sb2NrZWRVbnRpbCA9IDA7XG4gICAgICAgICAgY2FyZC5sb2NrSW1nPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICBjYXJkLmxvY2tUZXh0Py5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICBsb2NrQ2hhbmdlZCA9IHRydWU7XG4gICAgICAgIH0gZWxzZSBpZiAoY2FyZC5sb2NrVGV4dCkge1xuICAgICAgICAgIGNhcmQubG9ja1RleHQuc2V0VGV4dChgJHtNYXRoLmNlaWwocmVtKX1zYCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGxvY2tDaGFuZ2VkKSB7XG4gICAgICB0aGlzLnJlZHJhd0FsbENhcmRzKCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFJveWFsIENlbnNvcnNcbiAgICB0aGlzLnVwZGF0ZUNlbnNvcnMoZHQpO1xuXG4gICAgLy8gQ2hlY2sgbG9zcyBjb25kaXRpb25cbiAgICBpZiAodGhpcy5zdXNwaWNpb24gPj0gMTAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDZW5zb3JzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZUZhY3RvciA9IE1hdGgubWF4KDAuNjUsIE1hdGgubWluKDEuMTUsIE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggLyAxMTAwLCB0aGlzLnNjYWxlLmhlaWdodCAvIDY1MCkpKTtcbiAgICBjb25zdCBjYW5Db25maXNjYXRlID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IDk5IHx8IHRoaXMudHV0b3JpYWxTdGVwID49IDM7XG5cbiAgICBmb3IgKGNvbnN0IGNlbnNvciBvZiB0aGlzLmNlbnNvcnMpIHtcbiAgICAgIGlmIChjZW5zb3IuY29uZmlzY2F0ZUNvb2xkb3duID4gMCkge1xuICAgICAgICBjZW5zb3IuY29uZmlzY2F0ZUNvb2xkb3duID0gTWF0aC5tYXgoMCwgY2Vuc29yLmNvbmZpc2NhdGVDb29sZG93biAtIGR0KTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW4gYWN0aXZlIHBvcnQgZ2xhc3MgaXMgbmVhcmJ5IHRvIGx1cmUgdGhpcyBjZW5zb3JcbiAgICAgIGlmIChjZW5zb3Iuc3RhdGUgPT09ICdwYXRyb2wnICYmIHRoaXMucG9ydHMubGVuZ3RoID4gMCkge1xuICAgICAgICBsZXQgYmVzdFBvcnQ6IFBvcnRFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgICAgICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgICAgIGZvciAoY29uc3QgcG9ydCBvZiB0aGlzLnBvcnRzKSB7XG4gICAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oY2Vuc29yLngsIGNlbnNvci55LCBwb3J0LngsIHBvcnQueSk7XG4gICAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgICAgYmVzdFBvcnQgPSBwb3J0O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoYmVzdFBvcnQgJiYgYmVzdERpc3QgPCBNYXRoLm1heCh0aGlzLnRhYmxlQm91bmRzLncsIHRoaXMudGFibGVCb3VuZHMuaCkgKiAwLjY1KSB7XG4gICAgICAgICAgY2Vuc29yLnN0YXRlID0gJ2x1cmVkJztcbiAgICAgICAgICBjZW5zb3IudGFyZ2V0UG9ydCA9IGJlc3RQb3J0O1xuICAgICAgICAgIGNlbnNvci5idWJibGUuc2V0VGV4dCgnT2ghIFBvcnQhJyk7XG4gICAgICAgICAgY2Vuc29yLmJ1YmJsZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjZW5zb3Iuc3RhdGUgPT09ICdzaXBwaW5nJykge1xuICAgICAgICBjZW5zb3Iuc2lwVGltZXIgLT0gZHQ7XG4gICAgICAgIGNlbnNvci5zcHJpdGUuc2V0Um90YXRpb24oY2Vuc29yLnNwcml0ZS5yb3RhdGlvbiArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNpbVNlYyAqIDUpICogMC4wMTUpO1xuICAgICAgICBjZW5zb3IuYnViYmxlLnNldFBvc2l0aW9uKGNlbnNvci54LCBjZW5zb3IueSAtIDQwICogc2NhbGVGYWN0b3IpO1xuICAgICAgICBpZiAoY2Vuc29yLnNpcFRpbWVyIDw9IDAgfHwgIWNlbnNvci50YXJnZXRQb3J0KSB7XG4gICAgICAgICAgY2Vuc29yLnN0YXRlID0gJ3BhdHJvbCc7XG4gICAgICAgICAgY2Vuc29yLnRhcmdldFBvcnQgPSBudWxsO1xuICAgICAgICAgIGNlbnNvci5idWJibGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGxldCB0YXJnZXRYID0gY2Vuc29yLng7XG4gICAgICBsZXQgdGFyZ2V0WSA9IGNlbnNvci55O1xuICAgICAgbGV0IG1vdmVTcGVlZCA9IGNlbnNvci5zcGVlZCAqIHNjYWxlRmFjdG9yO1xuXG4gICAgICBpZiAoY2Vuc29yLnN0YXRlID09PSAnbHVyZWQnICYmIGNlbnNvci50YXJnZXRQb3J0KSB7XG4gICAgICAgIHRhcmdldFggPSBjZW5zb3IudGFyZ2V0UG9ydC54O1xuICAgICAgICB0YXJnZXRZID0gY2Vuc29yLnRhcmdldFBvcnQueTtcbiAgICAgICAgbW92ZVNwZWVkICo9IDEuMzU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCB3cCA9IGNlbnNvci53YXlwb2ludHNbY2Vuc29yLndwSW5kZXhdO1xuICAgICAgICB0YXJnZXRYID0gdGhpcy50YWJsZUJvdW5kcy54ICsgd3AubnggKiB0aGlzLnRhYmxlQm91bmRzLnc7XG4gICAgICAgIHRhcmdldFkgPSB0aGlzLnRhYmxlQm91bmRzLnkgKyB3cC5ueSAqIHRoaXMudGFibGVCb3VuZHMuaDtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZHggPSB0YXJnZXRYIC0gY2Vuc29yLng7XG4gICAgICBjb25zdCBkeSA9IHRhcmdldFkgLSBjZW5zb3IueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICAgIGlmIChkaXN0IDwgMTApIHtcbiAgICAgICAgaWYgKGNlbnNvci5zdGF0ZSA9PT0gJ2x1cmVkJyAmJiBjZW5zb3IudGFyZ2V0UG9ydCkge1xuICAgICAgICAgIGNlbnNvci5zdGF0ZSA9ICdzaXBwaW5nJztcbiAgICAgICAgICBjZW5zb3Iuc2lwVGltZXIgPSA1LjU7XG4gICAgICAgICAgY2Vuc29yLmJ1YmJsZS5zZXRUZXh0KCdcdTI2NkEgU3BsZW5kaWQhIFx1MjY2QScpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNlbnNvci53cEluZGV4ID0gKGNlbnNvci53cEluZGV4ICsgMSkgJSBjZW5zb3Iud2F5cG9pbnRzLmxlbmd0aDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc3RlcCA9IE1hdGgubWluKGRpc3QsIG1vdmVTcGVlZCAqIGR0KTtcbiAgICAgICAgY2Vuc29yLnggKz0gKGR4IC8gZGlzdCkgKiBzdGVwO1xuICAgICAgICBjZW5zb3IueSArPSAoZHkgLyBkaXN0KSAqIHN0ZXA7XG4gICAgICAgIGNlbnNvci5zdHJpZGVQaGFzZSArPSBkdCAqIDcuNTtcbiAgICAgICAgY29uc3QgdGFyZ2V0QW5nbGUgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKGNlbnNvci5zdHJpZGVQaGFzZSkgKiAwLjA4O1xuICAgICAgICBjZW5zb3Iuc3ByaXRlLnNldFJvdGF0aW9uKHRhcmdldEFuZ2xlICsgYm9iKTtcbiAgICAgIH1cblxuICAgICAgY2Vuc29yLnNwcml0ZS5zZXRQb3NpdGlvbihjZW5zb3IueCwgY2Vuc29yLnkpO1xuICAgICAgY2Vuc29yLmJ1YmJsZS5zZXRQb3NpdGlvbihjZW5zb3IueCwgY2Vuc29yLnkgLSA0MCAqIHNjYWxlRmFjdG9yKTtcblxuICAgICAgLy8gQ2hlY2sgY29sbGlzaW9uIHdpdGggdW5zZWFsZWQsIHVubG9ja2VkIGNhcmRzXG4gICAgICBpZiAoY2FuQ29uZmlzY2F0ZSAmJiBjZW5zb3Iuc3RhdGUgPT09ICdwYXRyb2wnICYmIGNlbnNvci5jb25maXNjYXRlQ29vbGRvd24gPD0gMCkge1xuICAgICAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5jYXJkcykge1xuICAgICAgICAgIGlmIChjYXJkLnNlYWxlZCB8fCBjYXJkLmxvY2tlZFVudGlsID4gMCkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgY3ggPSBjYXJkLmNvbnRhaW5lci54O1xuICAgICAgICAgIGNvbnN0IGN5ID0gY2FyZC5jb250YWluZXIueTtcbiAgICAgICAgICBjb25zdCBoYWxmVyA9IGNhcmQud2lkdGggKiAwLjQ1ICsgMTggKiBzY2FsZUZhY3RvcjtcbiAgICAgICAgICBjb25zdCBoYWxmSCA9IGNhcmQuaGVpZ2h0ICogMC40NSArIDE4ICogc2NhbGVGYWN0b3I7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKGNlbnNvci54IC0gY3gpIDwgaGFsZlcgJiYgTWF0aC5hYnMoY2Vuc29yLnkgLSBjeSkgPCBoYWxmSCkge1xuICAgICAgICAgICAgdGhpcy5jb25maXNjYXRlQ2FyZChjZW5zb3IsIGNhcmQpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb25maXNjYXRlQ2FyZChjZW5zb3I6IENlbnNvckVudGl0eSwgY2FyZDogQ2FyZEVudGl0eSk6IHZvaWQge1xuICAgIGNhcmQubG9ja2VkVW50aWwgPSB0aGlzLmVsYXBzZWRTaW1TZWMgKyA1LjU7XG4gICAgY2Vuc29yLmNvbmZpc2NhdGVDb29sZG93biA9IDQuMjtcbiAgICB0aGlzLnN1c3BpY2lvbiA9IE1hdGgubWluKDEwMCwgdGhpcy5zdXNwaWNpb24gKyA4KTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG5cbiAgICBpZiAodGhpcy5kcmFnZ2luZ0NhcmQgPT09IGNhcmQpIHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdDYXJkID0gbnVsbDtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ01vdmVkID0gZmFsc2U7XG4gICAgICB0aGlzLnRldGhlckdyYXBoaWNzLmNsZWFyKCk7XG4gICAgICBjYXJkLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjYXJkLmhvbWVYLCBjYXJkLmhvbWVZKTtcbiAgICAgIGNhcmQuY29udGFpbmVyLnNldERlcHRoKDEwKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDYXJkID09PSBjYXJkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2FyZCA9IG51bGw7XG4gICAgfVxuXG4gICAgY2FyZC5sb2NrSW1nPy5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGNhcmQubG9ja1RleHQ/LnNldFZpc2libGUodHJ1ZSkuc2V0VGV4dCgnNnMnKTtcbiAgICB0aGlzLnJlZHJhd0NhcmQoY2FyZCk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NlbnNvcicsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE2MCwgMC4wMDQpO1xuICAgIHRoaXMuaHVkLnNob3dUb2FzdChcbiAgICAgIGBSb3lhbCBDZW5zb3IgY29uZmlzY2F0ZWQgXCIke0VOTElHSFRFTk1FTlRfUEFJUlNbY2FyZC5pZF0udGhpbmtlclNob3J0fVwiIGZvciA2cyEgU2VydmUgUG9ydCB0byBsdXJlIHRoZW0gYXdheS5gLFxuICAgICAgJ3dhcm4nLFxuICAgICAgMzAwMFxuICAgICk7XG5cbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKDI1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHVwQWN0KGluZGV4OiBudW1iZXIsIGlzVGl0bGVQcmV2aWV3OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckFjdEVudGl0aWVzKCk7XG4gICAgdGhpcy5hY3RJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IGNmZzogQWN0Q29uZmlnID0gQUNUX0NPTkZJR1NbaW5kZXhdO1xuXG4gICAgdGhpcy5zdXNwaWNpb24gPSAwO1xuICAgIHRoaXMucG9ydENvdW50ID0gY2ZnLnN0YXJ0aW5nUG9ydDtcbiAgICB0aGlzLnBvcnRBcm1lZCA9IGZhbHNlO1xuICAgIHRoaXMucG9ydFJlZ2VuVGltZXIgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nQ2FyZCA9IG51bGw7XG4gICAgdGhpcy5pc0RyYWdnaW5nTW92ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnRldGhlckdyYXBoaWNzLmNsZWFyKCk7XG4gICAgdGhpcy5saW5rR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIERldGVybWluaXN0aWMgc2h1ZmZsZWQgb3JkZXIgZm9yIHJpZ2h0L2JvdHRvbSBSZWZvcm0gY2FyZHMgc28gcGFpcnMgYXJlbid0IHN0cmFpZ2h0IGFjcm9zc1xuICAgIGNvbnN0IHBoaWxvc29waGVyT3JkZXIgPSBbLi4uY2ZnLnBhaXJJZHNdO1xuICAgIGNvbnN0IHJlZm9ybU9yZGVyID0gdGhpcy5zaHVmZmxlSWRzKFsuLi5jZmcucGFpcklkc10pO1xuXG4gICAgcGhpbG9zb3BoZXJPcmRlci5mb3JFYWNoKChpZCwgc2xvdEluZGV4KSA9PiB7XG4gICAgICB0aGlzLmNhcmRzLnB1c2godGhpcy5jcmVhdGVDYXJkRW50aXR5KGlkLCAncGhpbG9zb3BoZXInLCBzbG90SW5kZXgpKTtcbiAgICB9KTtcbiAgICByZWZvcm1PcmRlci5mb3JFYWNoKChpZCwgc2xvdEluZGV4KSA9PiB7XG4gICAgICB0aGlzLmNhcmRzLnB1c2godGhpcy5jcmVhdGVDYXJkRW50aXR5KGlkLCAncmVmb3JtJywgc2xvdEluZGV4KSk7XG4gICAgfSk7XG5cbiAgICAvLyBTcGF3biBSb3lhbCBDZW5zb3JzXG4gICAgY29uc3QgcGF0cm9sUGF0aHM6IEFycmF5PEFycmF5PHsgbng6IG51bWJlcjsgbnk6IG51bWJlciB9Pj4gPSBbXG4gICAgICBbXG4gICAgICAgIHsgbng6IDAuNDgsIG55OiAwLjE2IH0sXG4gICAgICAgIHsgbng6IDAuMjUsIG55OiAwLjM0IH0sXG4gICAgICAgIHsgbng6IDAuNTAsIG55OiAwLjUyIH0sXG4gICAgICAgIHsgbng6IDAuNzQsIG55OiAwLjcwIH0sXG4gICAgICAgIHsgbng6IDAuNTAsIG55OiAwLjg1IH0sXG4gICAgICAgIHsgbng6IDAuMjYsIG55OiAwLjcwIH1cbiAgICAgIF0sXG4gICAgICBbXG4gICAgICAgIHsgbng6IDAuNTIsIG55OiAwLjg0IH0sXG4gICAgICAgIHsgbng6IDAuNzYsIG55OiAwLjM2IH0sXG4gICAgICAgIHsgbng6IDAuNTAsIG55OiAwLjIyIH0sXG4gICAgICAgIHsgbng6IDAuMjQsIG55OiAwLjUyIH0sXG4gICAgICAgIHsgbng6IDAuNTQsIG55OiAwLjY2IH1cbiAgICAgIF1cbiAgICBdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjZmcuY2Vuc29yQ291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgd3BzID0gcGF0cm9sUGF0aHNbaSAlIHBhdHJvbFBhdGhzLmxlbmd0aF07XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ3JveWFsX2NlbnNvcicpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgyMik7XG4gICAgICBjb25zdCBidWJibGUgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnT2ghIFBvcnQhJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMmExZDEyJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZjZlZGQ2JyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfVxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgLnNldERlcHRoKDI1KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIHRoaXMuY2Vuc29ycy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBidWJibGUsXG4gICAgICAgIHdheXBvaW50czogd3BzLFxuICAgICAgICB3cEluZGV4OiAxLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICBzcGVlZDogY2ZnLmNlbnNvclNwZWVkLFxuICAgICAgICBzdGF0ZTogJ3BhdHJvbCcsXG4gICAgICAgIHRhcmdldFBvcnQ6IG51bGwsXG4gICAgICAgIHNpcFRpbWVyOiAwLFxuICAgICAgICBjb25maXNjYXRlQ29vbGRvd246IGlzVGl0bGVQcmV2aWV3ID8gOTkgOiAyLjUsXG4gICAgICAgIHN0cmlkZVBoYXNlOiBpICogMlxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgLy8gSW5pdGlhbGl6ZSBjZW5zb3IgcG9zaXRpb25zIG9udG8gdGhlaXIgc3RhcnRpbmcgd2F5cG9pbnRzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2Vuc29ycykge1xuICAgICAgYy54ID0gdGhpcy50YWJsZUJvdW5kcy54ICsgYy53YXlwb2ludHNbMF0ubnggKiB0aGlzLnRhYmxlQm91bmRzLnc7XG4gICAgICBjLnkgPSB0aGlzLnRhYmxlQm91bmRzLnkgKyBjLndheXBvaW50c1swXS5ueSAqIHRoaXMudGFibGVCb3VuZHMuaDtcbiAgICAgIGMuc3ByaXRlLnNldFBvc2l0aW9uKGMueCwgYy55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNodWZmbGVJZHMoaWRzOiBUaGlua2VySWRbXSk6IFRoaW5rZXJJZFtdIHtcbiAgICAvLyBSb3RhdGUgKyBGaXNoZXItWWF0ZXMgc28gbm8gY2FyZCBzdGF5cyBhdCBpdHMgZXhhY3Qgb3JpZ2luYWwgaW5kZXhcbiAgICBjb25zdCBhcnIgPSBbLi4uaWRzXTtcbiAgICBmb3IgKGxldCBpID0gYXJyLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICAgIFthcnJbaV0sIGFycltqXV0gPSBbYXJyW2pdLCBhcnJbaV1dO1xuICAgIH1cbiAgICBpZiAoYXJyLmV2ZXJ5KChpZCwgaWR4KSA9PiBpZCA9PT0gaWRzW2lkeF0pICYmIGFyci5sZW5ndGggPiAxKSB7XG4gICAgICBhcnIucHVzaChhcnIuc2hpZnQoKSEpO1xuICAgIH1cbiAgICByZXR1cm4gYXJyO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFjdEVudGl0aWVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICBjLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgY2VuIG9mIHRoaXMuY2Vuc29ycykge1xuICAgICAgY2VuLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBjZW4uYnViYmxlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9ydHMpIHtcbiAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIHAucmluZy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY2FyZHMgPSBbXTtcbiAgICB0aGlzLmNlbnNvcnMgPSBbXTtcbiAgICB0aGlzLnBvcnRzID0gW107XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNhcmRFbnRpdHkoaWQ6IFRoaW5rZXJJZCwgc2lkZTogQ2FyZFNpZGUsIHNsb3RJbmRleDogbnVtYmVyKTogQ2FyZEVudGl0eSB7XG4gICAgY29uc3QgcGFpciA9IEVOTElHSFRFTk1FTlRfUEFJUlNbaWRdO1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgY29uc3QgYmdSZWN0ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb250YWluZXIuYWRkKGJnUmVjdCk7XG5cbiAgICBsZXQgcG9ydHJhaXQ6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAoc2lkZSA9PT0gJ3BoaWxvc29waGVyJykge1xuICAgICAgcG9ydHJhaXQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncG9ydHJhaXRzJywgcGFpci5wb3J0cmFpdEZyYW1lKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgY29udGFpbmVyLmFkZChwb3J0cmFpdCk7XG4gICAgfVxuXG4gICAgY29uc3QgbGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHNpZGUgPT09ICdwaGlsb3NvcGhlcicgPyBwYWlyLnRoaW5rZXJTaG9ydCA6IHBhaXIucmVmb3JtU2hvcnQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyYTFkMTInLFxuICAgICAgICBhbGlnbjogc2lkZSA9PT0gJ3BoaWxvc29waGVyJyA/ICdsZWZ0JyA6ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogMTUwIH1cbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKHNpZGUgPT09ICdwaGlsb3NvcGhlcicgPyAwIDogMC41LCAwLjUpO1xuICAgIGNvbnRhaW5lci5hZGQobGFiZWxUZXh0KTtcblxuICAgIGNvbnN0IHN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgc2lkZSA9PT0gJ3BoaWxvc29waGVyJyA/ICdQSElMT1NPUEhFUicgOiAnQ0lWSUMgUkVGT1JNJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBzaWRlID09PSAncGhpbG9zb3BoZXInID8gJyM4ZjI0MjQnIDogJyMxZjNiNWMnXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbihzaWRlID09PSAncGhpbG9zb3BoZXInID8gMCA6IDAuNSwgMC41KTtcbiAgICBjb250YWluZXIuYWRkKHN1YlRleHQpO1xuXG4gICAgY29uc3Qgc2VhbEltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd3YXhfc2VhbCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29udGFpbmVyLmFkZChzZWFsSW1nKTtcblxuICAgIGNvbnN0IGxvY2tJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY29uZmlzY2F0ZV9yaWJib24nKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnRhaW5lci5hZGQobG9ja0ltZyk7XG5cbiAgICBjb25zdCBsb2NrVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnNnMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmFmM2UxJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzdhMTkxOScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9XG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb250YWluZXIuYWRkKGxvY2tUZXh0KTtcblxuICAgIGNvbnN0IGVudGl0eTogQ2FyZEVudGl0eSA9IHtcbiAgICAgIGlkLFxuICAgICAgc2lkZSxcbiAgICAgIHNsb3RJbmRleCxcbiAgICAgIGhvbWVYOiAwLFxuICAgICAgaG9tZVk6IDAsXG4gICAgICB3aWR0aDogMjIwLFxuICAgICAgaGVpZ2h0OiA4MCxcbiAgICAgIHNlYWxlZDogZmFsc2UsXG4gICAgICBsb2NrZWRVbnRpbDogMCxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGJnUmVjdCxcbiAgICAgIGxhYmVsVGV4dCxcbiAgICAgIHN1YlRleHQsXG4gICAgICBwb3J0cmFpdCxcbiAgICAgIHNlYWxJbWcsXG4gICAgICBsb2NrSW1nLFxuICAgICAgbG9ja1RleHRcbiAgICB9O1xuXG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMTEwLCAtNDAsIDIyMCwgODApLFxuICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zXG4gICAgKTtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsUGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLmhvdmVyZWRDYXJkID0gZW50aXR5O1xuICAgICAgdGhpcy5zaG93Q2FyZFRvb2x0aXAoZW50aXR5KTtcbiAgICAgIHRoaXMucmVkcmF3Q2FyZChlbnRpdHkpO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaG92ZXJlZENhcmQgPT09IGVudGl0eSkge1xuICAgICAgICB0aGlzLmhvdmVyZWRDYXJkID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZWRyYXdDYXJkKGVudGl0eSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsUGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAgIC8vIElmIFBvcnQgTW9kZSBpcyBhcm1lZCwgcGxhY2UgUG9ydCByaWdodCBoZXJlIGluc3RlYWQgb2YgcGlja2luZyB1cCBhIGNhcmRcbiAgICAgIGlmICh0aGlzLnBvcnRBcm1lZCkge1xuICAgICAgICB0aGlzLnBsYWNlUG9ydEF0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNob3dDYXJkVG9vbHRpcChlbnRpdHkpO1xuXG4gICAgICBpZiAoZW50aXR5LnNlYWxlZCkge1xuICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYCR7cGFpci50aGlua2VyTmFtZX0gXHUyMTk0ICR7cGFpci5yZWZvcm1UaXRsZX0gaXMgYWxyZWFkeSB3YXgtc2VhbGVkIWAsICdnb29kJywgMjAwMCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlbnRpdHkubG9ja2VkVW50aWwgPiAwKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd3JvbmcnLCB7IHZvbHVtZTogMC40IH0pO1xuICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ0NvbmZpc2NhdGVkIGJ5IGEgUm95YWwgQ2Vuc29yISBXYWl0IGEgbW9tZW50IG9yIGRpc3RyYWN0IHRoZW0gd2l0aCBQb3J0LicsICd3YXJuJywgMjIwMCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQWR2YW5jZSB0dXRvcmlhbCBzdGVwIDEgLT4gMiB3aGVuIGluc3BlY3RpbmcvdG91Y2hpbmcgYSBjYXJkXG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xpY2stdG8tcGFpciBpZiBvcHBvc2l0ZSBzaWRlIGlzIGFscmVhZHkgc2VsZWN0ZWRcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2FyZCAmJiB0aGlzLnNlbGVjdGVkQ2FyZCAhPT0gZW50aXR5ICYmIHRoaXMuc2VsZWN0ZWRDYXJkLnNpZGUgIT09IGVudGl0eS5zaWRlKSB7XG4gICAgICAgIGNvbnN0IGZpcnN0ID0gdGhpcy5zZWxlY3RlZENhcmQ7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZWRyYXdDYXJkKGZpcnN0KTtcbiAgICAgICAgdGhpcy5hdHRlbXB0UGFpcihmaXJzdCwgZW50aXR5KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBTdGFydCBwb3RlbnRpYWwgZHJhZ1xuICAgICAgdGhpcy5kcmFnZ2luZ0NhcmQgPSBlbnRpdHk7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdNb3ZlZCA9IGZhbHNlO1xuICAgICAgZW50aXR5LmNvbnRhaW5lci5zZXREZXB0aCgzMCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BpY2t1cCcsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgIH0pO1xuXG4gICAgcmV0dXJuIGVudGl0eTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVGFibGVQb2ludGVyRG93bihwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgY3VycmVudGx5T3ZlcjogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxQYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMucG9ydEFybWVkICYmIGN1cnJlbnRseU92ZXIubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnBsYWNlUG9ydEF0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJNb3ZlKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nQ2FyZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxQYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLmRyYWdTdGFydFgsIHRoaXMuZHJhZ1N0YXJ0WSwgcG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIGlmIChkaXN0ID4gMTApIHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ01vdmVkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHRoaXMuaXNEcmFnZ2luZ01vdmVkKSB7XG4gICAgICB0aGlzLmRyYWdnaW5nQ2FyZC5jb250YWluZXIuc2V0UG9zaXRpb24ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy50ZXRoZXJHcmFwaGljcy5jbGVhcigpO1xuICAgICAgdGhpcy50ZXRoZXJHcmFwaGljcy5saW5lU3R5bGUoMywgMHhlNWJlNjcsIDAuODUpO1xuICAgICAgdGhpcy50ZXRoZXJHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMudGV0aGVyR3JhcGhpY3MubW92ZVRvKHRoaXMuZHJhZ2dpbmdDYXJkLmhvbWVYLCB0aGlzLmRyYWdnaW5nQ2FyZC5ob21lWSk7XG4gICAgICB0aGlzLnRldGhlckdyYXBoaWNzLmxpbmVUbyhwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnRldGhlckdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ0NhcmQpIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5kcmFnZ2luZ0NhcmQ7XG4gICAgdGhpcy5kcmFnZ2luZ0NhcmQgPSBudWxsO1xuICAgIHRoaXMudGV0aGVyR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdNb3ZlZCkge1xuICAgICAgLy8gQ2hlY2sgaWYgZHJvcHBlZCBvbnRvIGEgY29tcGxlbWVudGFyeSBjYXJkXG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmZpbmREcm9wVGFyZ2V0KGNhcmQsIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGNhcmQuY29udGFpbmVyLnNldFBvc2l0aW9uKGNhcmQuaG9tZVgsIGNhcmQuaG9tZVkpO1xuICAgICAgY2FyZC5jb250YWluZXIuc2V0RGVwdGgoMTApO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nTW92ZWQgPSBmYWxzZTtcblxuICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyZCA9IG51bGw7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFBhaXIoY2FyZCwgdGFyZ2V0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVkcmF3QWxsQ2FyZHMoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVHJlYXQgYXMgdGFwL2NsaWNrIHNlbGVjdGlvblxuICAgICAgY2FyZC5jb250YWluZXIuc2V0UG9zaXRpb24oY2FyZC5ob21lWCwgY2FyZC5ob21lWSk7XG4gICAgICBjYXJkLmNvbnRhaW5lci5zZXREZXB0aCgxMCk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZENhcmQgPT09IGNhcmQpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENhcmQgPSBudWxsO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENhcmQgPSBjYXJkO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWRyYXdBbGxDYXJkcygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZERyb3BUYXJnZXQoZHJhZ2dlZDogQ2FyZEVudGl0eSwgcHg6IG51bWJlciwgcHk6IG51bWJlcik6IENhcmRFbnRpdHkgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogQ2FyZEVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5jYXJkcykge1xuICAgICAgaWYgKG90aGVyID09PSBkcmFnZ2VkIHx8IG90aGVyLnNpZGUgPT09IGRyYWdnZWQuc2lkZSB8fCBvdGhlci5zZWFsZWQgfHwgb3RoZXIubG9ja2VkVW50aWwgPiAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gTWF0aC5hYnMocHggLSBvdGhlci5ob21lWCk7XG4gICAgICBjb25zdCBkeSA9IE1hdGguYWJzKHB5IC0gb3RoZXIuaG9tZVkpO1xuICAgICAgaWYgKGR4IDw9IG90aGVyLndpZHRoICogMC42NSAmJiBkeSA8PSBvdGhlci5oZWlnaHQgKiAwLjcyKSB7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgYmVzdCA9IG90aGVyO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0UGFpcihhOiBDYXJkRW50aXR5LCBiOiBDYXJkRW50aXR5KTogdm9pZCB7XG4gICAgY29uc3QgcENhcmQgPSBhLnNpZGUgPT09ICdwaGlsb3NvcGhlcicgPyBhIDogYjtcbiAgICBjb25zdCByQ2FyZCA9IGEuc2lkZSA9PT0gJ3JlZm9ybScgPyBhIDogYjtcbiAgICBjb25zdCBwRGF0YSA9IEVOTElHSFRFTk1FTlRfUEFJUlNbcENhcmQuaWRdO1xuXG4gICAgaWYgKHBDYXJkLmlkID09PSByQ2FyZC5pZCkge1xuICAgICAgLy8gQ29ycmVjdCBtYXRjaCFcbiAgICAgIHBDYXJkLnNlYWxlZCA9IHRydWU7XG4gICAgICByQ2FyZC5zZWFsZWQgPSB0cnVlO1xuICAgICAgcENhcmQubG9ja2VkVW50aWwgPSAwO1xuICAgICAgckNhcmQubG9ja2VkVW50aWwgPSAwO1xuICAgICAgcENhcmQubG9ja0ltZz8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByQ2FyZC5sb2NrSW1nPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHBDYXJkLmxvY2tUZXh0Py5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJDYXJkLmxvY2tUZXh0Py5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIGNvbnN0IHN0cmVha0JvbnVzID0gTWF0aC5taW4oMTAwLCAodGhpcy5zdHJlYWsgLSAxKSAqIDM1KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwICsgc3RyZWFrQm9udXM7XG4gICAgICB0aGlzLnRvdGFsU2VhbGVkQWxsQWN0cyArPSAxO1xuICAgICAgdGhpcy5zdXNwaWNpb24gPSBNYXRoLm1heCgwLCB0aGlzLnN1c3BpY2lvbiAtIDYpO1xuXG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgICAgdGhpcy5vblNhdmVIaWdoU2NvcmUodGhpcy5oaWdoU2NvcmUpO1xuICAgICAgfVxuXG4gICAgICAvLyBCb251cyBQb3J0IGV2ZXJ5IDIgY29uc2VjdXRpdmUgbWF0Y2hlc1xuICAgICAgbGV0IGJvbnVzTXNnID0gJyc7XG4gICAgICBpZiAodGhpcy5zdHJlYWsgJSAyID09PSAwICYmIHRoaXMucG9ydENvdW50IDwgMykge1xuICAgICAgICB0aGlzLnBvcnRDb3VudCArPSAxO1xuICAgICAgICBib251c01zZyA9ICcgKCsxIEdsYXNzIG9mIFBvcnQhKSc7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2VhbCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTUpO1xuICAgICAgfVxuXG4gICAgICAvLyBXYXgtc2VhbCBzdGFtcCBhbmltYXRpb25cbiAgICAgIGZvciAoY29uc3QgYyBvZiBbcENhcmQsIHJDYXJkXSkge1xuICAgICAgICBjLnNlYWxJbWc/LnNldFZpc2libGUodHJ1ZSkuc2V0U2NhbGUoYy5zZWFsSW1nLnNjYWxlWCAqIDEuNjUpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGMuc2VhbEltZyxcbiAgICAgICAgICBzY2FsZVg6IGMuc2VhbEltZyA/IGMuc2VhbEltZy5zY2FsZVggLyAxLjY1IDogMC4yLFxuICAgICAgICAgIHNjYWxlWTogYy5zZWFsSW1nID8gYy5zZWFsSW1nLnNjYWxlWSAvIDEuNjUgOiAwLjIsXG4gICAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0J1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5yZWRyYXdBbGxDYXJkcygpO1xuICAgICAgdGhpcy5yZWRyYXdMaW5rcygpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICBgV2F4LVNlYWxlZCEgJHtwRGF0YS50aGlua2VyTmFtZX0gXHUyMTk0ICR7cERhdGEucmVmb3JtVGl0bGV9JHtib251c01zZ31gLFxuICAgICAgICAnZ29vZCcsXG4gICAgICAgIDI2MDBcbiAgICAgICk7XG5cbiAgICAgIC8vIFNob3cgZmlyc3Qtc2VhbCBlZHVjYXRpb25hbCBleHBsYW5hdGlvbiArIGludHJvZHVjZSBSb3lhbCBDZW5zb3JzXG4gICAgICBpZiAoIXRoaXMuc2VlbkZpcnN0U2VhbFBvcHVwKSB7XG4gICAgICAgIHRoaXMuc2VlbkZpcnN0U2VhbFBvcHVwID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zZWVuQ2Vuc29yUG9wdXAgPSB0cnVlO1xuICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPiAwICYmIHRoaXMudHV0b3JpYWxTdGVwIDwgMykge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmh1ZC5zaG93RXhwbGFpbk1vZGFsKHtcbiAgICAgICAgICBraWNrZXI6ICdUcmVhdHkgV2F4LVNlYWxlZCBcdTAwQjcgTmV3IE1lY2hhbmljJyxcbiAgICAgICAgICB0aXRsZTogJ1JveWFsIENlbnNvcnMgQXJlIFdhdGNoaW5nIScsXG4gICAgICAgICAgYm9keTogYCR7cERhdGEuc2VhbEZhY3R9IFNlYWxlZCBwYWlycyBhcmUgcGVybWFuZW50bHkgcHJvdGVjdGVkIGZyb20gY2Vuc29yc2hpcCFgLFxuICAgICAgICAgIGNhbGxvdXQ6XG4gICAgICAgICAgICAnPHN0cm9uZz5CZXdhcmUgUm95YWwgQ2Vuc29yczo8L3N0cm9uZz4gSW4gdGhlIDE3MDBzLCByb3lhbCBpbnNwZWN0b3JzIGJhbm5lZCBib29rcyBhbmQgbG9ja2VkIHByaW50aW5nIHByZXNzZXMuIElmIGEgcGF0cm9sbGluZyBjZW5zb3IgdG91Y2hlcyBhbiA8ZW0+dW5zZWFsZWQ8L2VtPiBjYXJkLCB0aGV5IGNvbmZpc2NhdGUgaXQgZm9yIDYgc2Vjb25kcyEgQ2xpY2sgPHN0cm9uZz5TZXJ2ZSBQb3J0PC9zdHJvbmc+IChvciBwcmVzcyA8c3Ryb25nPlA8L3N0cm9uZz4pIGFuZCB0YXAgdGhlIHRhYmxlIHRvIGx1cmUgY2Vuc29ycyBhd2F5LicsXG4gICAgICAgICAgYnV0dG9uTGFiZWw6ICdCYWNrIHRvIHRoZSBUYWJsZSdcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuY2hlY2tBY3RDb21wbGV0ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBJbmNvcnJlY3QgbWF0Y2ggXHUyMDE0IGdlbnRsZSBib3VuY2UgYmFjayArIGVuY291cmFnaW5nIGhpc3RvcmljYWwgaGludFxuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5zdXNwaWNpb24gPSBNYXRoLm1pbigxMDAsIHRoaXMuc3VzcGljaW9uICsgNSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dyb25nJywgeyB2b2x1bWU6IDAuNjUgfSk7XG5cbiAgICAgIGZvciAoY29uc3QgYyBvZiBbcENhcmQsIHJDYXJkXSkge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGMuY29udGFpbmVyLFxuICAgICAgICAgIHg6IGMuaG9tZVggKyA4LFxuICAgICAgICAgIGR1cmF0aW9uOiA1NSxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgIHJlcGVhdDogMixcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBjLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjLmhvbWVYLCBjLmhvbWVZKVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KHBEYXRhLm1pc21hdGNoSGludCwgJ3dhcm4nLCAzNTAwKTtcbiAgICAgIHRoaXMuc2hvd0NhcmRUb29sdGlwKHBDYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VQb3J0QXQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wb3J0Q291bnQgPD0gMCkgcmV0dXJuO1xuICAgIHRoaXMucG9ydENvdW50IC09IDE7XG4gICAgdGhpcy5wb3J0QXJtZWQgPSBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BvcnQnLCB7IHZvbHVtZTogMC43OCB9KTtcblxuICAgIC8vIENsYW1wIG9udG8gdGFibGUgYXJlYVxuICAgIGNvbnN0IHB4ID0gUGhhc2VyLk1hdGguQ2xhbXAoeCwgdGhpcy50YWJsZUJvdW5kcy54ICsgMjQsIHRoaXMudGFibGVCb3VuZHMueCArIHRoaXMudGFibGVCb3VuZHMudyAtIDI0KTtcbiAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkNsYW1wKHksIHRoaXMudGFibGVCb3VuZHMueSArIDI0LCB0aGlzLnRhYmxlQm91bmRzLnkgKyB0aGlzLnRhYmxlQm91bmRzLmggLSAyNCk7XG4gICAgY29uc3QgbnggPSAocHggLSB0aGlzLnRhYmxlQm91bmRzLngpIC8gTWF0aC5tYXgoMSwgdGhpcy50YWJsZUJvdW5kcy53KTtcbiAgICBjb25zdCBueSA9IChweSAtIHRoaXMudGFibGVCb3VuZHMueSkgLyBNYXRoLm1heCgxLCB0aGlzLnRhYmxlQm91bmRzLmgpO1xuXG4gICAgY29uc3Qgc2NhbGVGYWN0b3IgPSBNYXRoLm1heCgwLjY1LCBNYXRoLm1pbigxLjEsIE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggLyAxMTAwLCB0aGlzLnNjYWxlLmhlaWdodCAvIDY1MCkpKTtcbiAgICBjb25zdCByaW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUocHgsIHB5LCAzNCAqIHNjYWxlRmFjdG9yLCAweGM4OWIzYywgMC4yMilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGU1YmU2NywgMC44NSlcbiAgICAgIC5zZXREZXB0aCgxOCk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShweCwgcHksICdwb3J0X2dsYXNzJylcbiAgICAgIC5zZXRTY2FsZSgwLjI0ICogc2NhbGVGYWN0b3IpXG4gICAgICAuc2V0RGVwdGgoMTkpO1xuXG4gICAgY29uc3QgcG9ydDogUG9ydEVudGl0eSA9IHtcbiAgICAgIHNwcml0ZSxcbiAgICAgIHJpbmcsXG4gICAgICB4OiBweCxcbiAgICAgIHk6IHB5LFxuICAgICAgbngsXG4gICAgICBueSxcbiAgICAgIGxpZmU6IDcuNSxcbiAgICAgIG1heExpZmU6IDcuNVxuICAgIH07XG4gICAgdGhpcy5wb3J0cy5wdXNoKHBvcnQpO1xuXG4gICAgLy8gSW1tZWRpYXRlbHkgbHVyZSB0aGUgbmVhcmVzdCBwYXRyb2xsaW5nIGNlbnNvclxuICAgIGxldCBuZWFyZXN0OiBDZW5zb3JFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgbmVhcmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jZW5zb3JzKSB7XG4gICAgICBpZiAoYy5zdGF0ZSA9PT0gJ3BhdHJvbCcpIHtcbiAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oYy54LCBjLnksIHB4LCBweSk7XG4gICAgICAgIGlmIChkIDwgbmVhcmVzdERpc3QpIHtcbiAgICAgICAgICBuZWFyZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgbmVhcmVzdCA9IGM7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKG5lYXJlc3QpIHtcbiAgICAgIG5lYXJlc3Quc3RhdGUgPSAnbHVyZWQnO1xuICAgICAgbmVhcmVzdC50YXJnZXRQb3J0ID0gcG9ydDtcbiAgICAgIG5lYXJlc3QuYnViYmxlLnNldFRleHQoJ09oISBQb3J0IScpO1xuICAgICAgbmVhcmVzdC5idWJibGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ0dsYXNzIG9mIFBvcnQgc2VydmVkISBOZWFyYnkgUm95YWwgQ2Vuc29ycyBhcmUgZGlzdHJhY3RlZC4nLCAnZ29vZCcsIDIyMDApO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0FjdENvbXBsZXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGFsbFNlYWxlZCA9IHRoaXMuY2FyZHMuZXZlcnkoKGMpID0+IGMuc2VhbGVkKTtcbiAgICBpZiAoIWFsbFNlYWxlZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYW5mYXJlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKCgxMDAgLSB0aGlzLnN1c3BpY2lvbikgKiA0KTtcbiAgICB0aGlzLnNjb3JlICs9IHRpbWVCb251cztcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB0aGlzLm9uU2F2ZUhpZ2hTY29yZSh0aGlzLmhpZ2hTY29yZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0SW5kZXggKyAxIDwgQUNUX0NPTkZJR1MubGVuZ3RoKSB7XG4gICAgICBjb25zdCBuZXh0QWN0ID0gQUNUX0NPTkZJR1NbdGhpcy5hY3RJbmRleCArIDFdO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSA5OTtcbiAgICAgIHRoaXMuaHVkLnNob3dFeHBsYWluTW9kYWwoe1xuICAgICAgICBraWNrZXI6IGBBY3QgJHt0aGlzLmFjdEluZGV4ICsgMX0gQ29tcGxldGUgXHUwMEI3ICske3RpbWVCb251c30gRGlzY3JldGlvbiBCb251c2AsXG4gICAgICAgIHRpdGxlOiBuZXh0QWN0LmludHJvVGl0bGUsXG4gICAgICAgIGJvZHk6IG5leHRBY3QuaW50cm9Cb2R5LFxuICAgICAgICBjYWxsb3V0OiBuZXh0QWN0LmludHJvQ2FsbG91dCxcbiAgICAgICAgYnV0dG9uTGFiZWw6IGBFbnRlciAke25leHRBY3QudmVudWVOYW1lfWAsXG4gICAgICAgIG9uQ29uZmlybTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc2V0dXBBY3QodGhpcy5hY3RJbmRleCArIDEsIGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgICB0aGlzLmh1ZC5zaG93RW5kTW9kYWwodHJ1ZSwgdGhpcy5zY29yZSwgdGhpcy5oaWdoU2NvcmUsIHRoaXMudG90YWxTZWFsZWRBbGxBY3RzLCBBQ1RfQ09ORklHUy5sZW5ndGgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NlbnNvcicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIHRoaXMuaHVkLnNob3dFbmRNb2RhbChmYWxzZSwgdGhpcy5zY29yZSwgdGhpcy5oaWdoU2NvcmUsIHRoaXMudG90YWxTZWFsZWRBbGxBY3RzLCB0aGlzLmFjdEluZGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NhcmRUb29sdGlwKGNhcmQ6IENhcmRFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gRU5MSUdIVEVOTUVOVF9QQUlSU1tjYXJkLmlkXTtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH1cbiAgICBpZiAoY2FyZC5zaWRlID09PSAncGhpbG9zb3BoZXInKSB7XG4gICAgICB0aGlzLmh1ZC5zZXRUb29sdGlwKHtcbiAgICAgICAgdGl0bGU6IGAke3BhaXIudGhpbmtlck5hbWV9ICgke3BhaXIudGhpbmtlckRhdGVzfSlgLFxuICAgICAgICB0YWc6ICdFbmxpZ2h0ZW5tZW50IFBoaWxvc29waGVyJyxcbiAgICAgICAgYm9keTogcGFpci50aGlua2VyQmlvLFxuICAgICAgICBtb2Rlcm46IGNhcmQuc2VhbGVkID8gcGFpci5tb2Rlcm5Db25uZWN0aW9uIDogJ01hdGNoIHRoaXMgdGhpbmtlciB0byB0aGUgQ2l2aWMgUmVmb3JtIHRoZWlyIGlkZWEgaW5zcGlyZWQhJ1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkLnNldFRvb2x0aXAoe1xuICAgICAgICB0aXRsZTogcGFpci5yZWZvcm1UaXRsZSxcbiAgICAgICAgdGFnOiAnQ2l2aWMgUmVmb3JtJyxcbiAgICAgICAgYm9keTogcGFpci5yZWZvcm1TdW1tYXJ5LFxuICAgICAgICBtb2Rlcm46IHBhaXIubW9kZXJuQ29ubmVjdGlvblxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHByb3BvcnRpb25hbGx5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gMjA0OCwgaGVpZ2h0IC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaGVpZ2h0ID4gd2lkdGggKiAxLjA1O1xuICAgIGNvbnN0IGlzU2hvcnRMYW5kc2NhcGUgPSAhaXNQb3J0cmFpdCAmJiBoZWlnaHQgPCA0NjA7XG5cbiAgICBsZXQgdG9wU2FmZSA9IGlzUG9ydHJhaXQgPyAxODUgOiBpc1Nob3J0TGFuZHNjYXBlID8gNjQgOiA4NDtcbiAgICBsZXQgYm90dG9tU2FmZSA9IGlzUG9ydHJhaXQgPyAxNDggOiBpc1Nob3J0TGFuZHNjYXBlID8gODIgOiAxMDQ7XG5cbiAgICBpZiAodHlwZW9mIGRvY3VtZW50ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgY29uc3QgaHVkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpO1xuICAgICAgY29uc3QgdHV0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJyk7XG4gICAgICBjb25zdCB0aXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sdGlwLWJhcicpO1xuICAgICAgaWYgKGh1ZEVsICYmICFodWRFbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgIHRvcFNhZmUgPSBNYXRoLm1heCh0b3BTYWZlLCBNYXRoLmNlaWwoaHVkRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCkuYm90dG9tKSArIDEwKTtcbiAgICAgIH1cbiAgICAgIGlmICh0dXRFbCAmJiAhdHV0RWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSAmJiBpc1BvcnRyYWl0KSB7XG4gICAgICAgIHRvcFNhZmUgPSBNYXRoLm1heCh0b3BTYWZlLCBNYXRoLmNlaWwodHV0RWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCkuYm90dG9tKSArIDEwKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aXBFbCAmJiAhdGlwRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBjb25zdCB0aXBUb3AgPSB0aXBFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS50b3A7XG4gICAgICAgIGlmICh0aXBUb3AgPiAwICYmIHRpcFRvcCA8IGhlaWdodCkge1xuICAgICAgICAgIGJvdHRvbVNhZmUgPSBNYXRoLm1heChib3R0b21TYWZlLCBNYXRoLmNlaWwoaGVpZ2h0IC0gdGlwVG9wKSArIDEwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHNpZGVTYWZlID0gaXNQb3J0cmFpdCA/IDEyIDogTWF0aC5tYXgoMjAsIHdpZHRoICogMC4wNDUpO1xuXG4gICAgdGhpcy50YWJsZUJvdW5kcyA9IHtcbiAgICAgIHg6IHNpZGVTYWZlLFxuICAgICAgeTogdG9wU2FmZSxcbiAgICAgIHc6IE1hdGgubWF4KDI0MCwgd2lkdGggLSBzaWRlU2FmZSAqIDIpLFxuICAgICAgaDogTWF0aC5tYXgoMjAwLCBoZWlnaHQgLSB0b3BTYWZlIC0gYm90dG9tU2FmZSlcbiAgICB9O1xuXG4gICAgY29uc3QgcENhcmRzID0gdGhpcy5jYXJkcy5maWx0ZXIoKGMpID0+IGMuc2lkZSA9PT0gJ3BoaWxvc29waGVyJyk7XG4gICAgY29uc3QgckNhcmRzID0gdGhpcy5jYXJkcy5maWx0ZXIoKGMpID0+IGMuc2lkZSA9PT0gJ3JlZm9ybScpO1xuICAgIGNvbnN0IGNvdW50ID0gcENhcmRzLmxlbmd0aDtcblxuICAgIGlmICghaXNQb3J0cmFpdCkge1xuICAgICAgLy8gTGFuZHNjYXBlOiBMZWZ0IGNvbHVtbiA9IFBoaWxvc29waGVycywgUmlnaHQgY29sdW1uID0gQ2l2aWMgUmVmb3JtcywgQ2VudGVyID0gQ2Vuc29yIHBhdHJvbCAmIHRyZWF0eSBsaW5rc1xuICAgICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbigyNjUsIE1hdGgubWF4KDE1OCwgdGhpcy50YWJsZUJvdW5kcy53ICogMC4yOCkpO1xuICAgICAgY29uc3QgZ2FwWSA9IGlzU2hvcnRMYW5kc2NhcGUgPyA2IDogMTA7XG4gICAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKDgyLCBNYXRoLm1heCg0NCwgKHRoaXMudGFibGVCb3VuZHMuaCAtIGdhcFkgKiAoY291bnQgLSAxKSkgLyBjb3VudCkpO1xuICAgICAgY29uc3QgdG90YWxIID0gY291bnQgKiBjYXJkSCArIChjb3VudCAtIDEpICogZ2FwWTtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMudGFibGVCb3VuZHMueSArICh0aGlzLnRhYmxlQm91bmRzLmggLSB0b3RhbEgpIC8gMiArIGNhcmRIIC8gMjtcblxuICAgICAgY29uc3QgbGVmdFggPSB0aGlzLnRhYmxlQm91bmRzLnggKyBjYXJkVyAvIDIgKyA2O1xuICAgICAgY29uc3QgcmlnaHRYID0gdGhpcy50YWJsZUJvdW5kcy54ICsgdGhpcy50YWJsZUJvdW5kcy53IC0gY2FyZFcgLyAyIC0gNjtcblxuICAgICAgcENhcmRzLmZvckVhY2goKGMsIGlkeCkgPT4ge1xuICAgICAgICB0aGlzLmFwcGx5Q2FyZExheW91dChjLCBsZWZ0WCwgc3RhcnRZICsgaWR4ICogKGNhcmRIICsgZ2FwWSksIGNhcmRXLCBjYXJkSCk7XG4gICAgICB9KTtcbiAgICAgIHJDYXJkcy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgICAgdGhpcy5hcHBseUNhcmRMYXlvdXQoYywgcmlnaHRYLCBzdGFydFkgKyBpZHggKiAoY2FyZEggKyBnYXBZKSwgY2FyZFcsIGNhcmRIKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQb3J0cmFpdDogVG9wIDItY29sIGdyaWQgPSBQaGlsb3NvcGhlcnMsIE1pZGRsZSBwYXRyb2wgbGFuZSwgQm90dG9tIDItY29sIGdyaWQgPSBDaXZpYyBSZWZvcm1zXG4gICAgICBjb25zdCBjb2xzID0gMjtcbiAgICAgIGNvbnN0IHJvd3MgPSBNYXRoLmNlaWwoY291bnQgLyBjb2xzKTtcbiAgICAgIGNvbnN0IGdhcFggPSAxMDtcbiAgICAgIGNvbnN0IGdhcFkgPSA4O1xuICAgICAgY29uc3QgcGF0cm9sR2FwID0gTWF0aC5tYXgoNjYsIHRoaXMudGFibGVCb3VuZHMuaCAqIDAuMTYpO1xuICAgICAgY29uc3QgYmFuZEggPSAodGhpcy50YWJsZUJvdW5kcy5oIC0gcGF0cm9sR2FwKSAvIDI7XG4gICAgICBjb25zdCBjYXJkVyA9ICh0aGlzLnRhYmxlQm91bmRzLncgLSBnYXBYICogKGNvbHMgLSAxKSkgLyBjb2xzO1xuICAgICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbig3NiwgTWF0aC5tYXgoNDgsIChiYW5kSCAtIGdhcFkgKiAocm93cyAtIDEpKSAvIHJvd3MpKTtcblxuICAgICAgY29uc3QgdG9wU3RhcnRZID0gdGhpcy50YWJsZUJvdW5kcy55ICsgY2FyZEggLyAyO1xuICAgICAgY29uc3QgYm90U3RhcnRZID0gdGhpcy50YWJsZUJvdW5kcy55ICsgYmFuZEggKyBwYXRyb2xHYXAgKyBjYXJkSCAvIDI7XG5cbiAgICAgIHBDYXJkcy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgY29sID0gaWR4ICUgY29scztcbiAgICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyBjb2xzKTtcbiAgICAgICAgY29uc3QgY3ggPSB0aGlzLnRhYmxlQm91bmRzLnggKyBjYXJkVyAvIDIgKyBjb2wgKiAoY2FyZFcgKyBnYXBYKTtcbiAgICAgICAgY29uc3QgY3kgPSB0b3BTdGFydFkgKyByb3cgKiAoY2FyZEggKyBnYXBZKTtcbiAgICAgICAgdGhpcy5hcHBseUNhcmRMYXlvdXQoYywgY3gsIGN5LCBjYXJkVywgY2FyZEgpO1xuICAgICAgfSk7XG5cbiAgICAgIHJDYXJkcy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgY29sID0gaWR4ICUgY29scztcbiAgICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyBjb2xzKTtcbiAgICAgICAgY29uc3QgY3ggPSB0aGlzLnRhYmxlQm91bmRzLnggKyBjYXJkVyAvIDIgKyBjb2wgKiAoY2FyZFcgKyBnYXBYKTtcbiAgICAgICAgY29uc3QgY3kgPSBib3RTdGFydFkgKyByb3cgKiAoY2FyZEggKyBnYXBZKTtcbiAgICAgICAgdGhpcy5hcHBseUNhcmRMYXlvdXQoYywgY3gsIGN5LCBjYXJkVywgY2FyZEgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU2NhbGUgY2Vuc29ycyAmIHJlcG9zaXRpb24gcG9ydHMgcHJvcG9ydGlvbmFsbHlcbiAgICBjb25zdCBzcHJpdGVTY2FsZSA9IE1hdGgubWF4KDAuMiwgTWF0aC5taW4oMC4zMiwgTWF0aC5taW4od2lkdGggLyAxMjgwLCBoZWlnaHQgLyA3MjApICogMC4zKSk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2Vuc29ycykge1xuICAgICAgYy5zcHJpdGUuc2V0U2NhbGUoc3ByaXRlU2NhbGUpO1xuICAgICAgYy54ID0gUGhhc2VyLk1hdGguQ2xhbXAoYy54LCB0aGlzLnRhYmxlQm91bmRzLnggKyAyMCwgdGhpcy50YWJsZUJvdW5kcy54ICsgdGhpcy50YWJsZUJvdW5kcy53IC0gMjApO1xuICAgICAgYy55ID0gUGhhc2VyLk1hdGguQ2xhbXAoYy55LCB0aGlzLnRhYmxlQm91bmRzLnkgKyAyMCwgdGhpcy50YWJsZUJvdW5kcy55ICsgdGhpcy50YWJsZUJvdW5kcy5oIC0gMjApO1xuICAgICAgYy5zcHJpdGUuc2V0UG9zaXRpb24oYy54LCBjLnkpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBvcnRzKSB7XG4gICAgICBwLnggPSB0aGlzLnRhYmxlQm91bmRzLnggKyBwLm54ICogdGhpcy50YWJsZUJvdW5kcy53O1xuICAgICAgcC55ID0gdGhpcy50YWJsZUJvdW5kcy55ICsgcC5ueSAqIHRoaXMudGFibGVCb3VuZHMuaDtcbiAgICAgIHAuc3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KS5zZXRTY2FsZShzcHJpdGVTY2FsZSAqIDAuODIpO1xuICAgICAgcC5yaW5nLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZHJhd0xpbmtzKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Q2FyZExheW91dChjOiBDYXJkRW50aXR5LCB4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjLmhvbWVYID0geDtcbiAgICBjLmhvbWVZID0geTtcbiAgICBjLndpZHRoID0gdztcbiAgICBjLmhlaWdodCA9IGg7XG4gICAgaWYgKHRoaXMuZHJhZ2dpbmdDYXJkICE9PSBjKSB7XG4gICAgICBjLmNvbnRhaW5lci5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICB9XG5cbiAgICBjb25zdCBoaXRBcmVhID0gYy5jb250YWluZXIuaW5wdXQ/LmhpdEFyZWEgYXMgUGhhc2VyLkdlb20uUmVjdGFuZ2xlIHwgdW5kZWZpbmVkO1xuICAgIGlmIChoaXRBcmVhKSB7XG4gICAgICBoaXRBcmVhLnNldFRvKC13IC8gMiwgLWggLyAyLCB3LCBoKTtcbiAgICB9XG5cbiAgICBjb25zdCB0aXRsZUZvbnRTaXplID0gTWF0aC5tYXgoMTIsIE1hdGgubWluKDE2LCBNYXRoLnJvdW5kKGggKiAwLjIyKSkpO1xuICAgIGNvbnN0IHN1YkZvbnRTaXplID0gTWF0aC5tYXgoOSwgTWF0aC5taW4oMTEsIE1hdGgucm91bmQoaCAqIDAuMTQpKSk7XG5cbiAgICBpZiAoYy5zaWRlID09PSAncGhpbG9zb3BoZXInICYmIGMucG9ydHJhaXQpIHtcbiAgICAgIGNvbnN0IHBTaXplID0gTWF0aC5taW4oaCAtIDEwLCA2Mik7XG4gICAgICBjLnBvcnRyYWl0LnNldERpc3BsYXlTaXplKHBTaXplLCBwU2l6ZSk7XG4gICAgICBjLnBvcnRyYWl0LnNldFBvc2l0aW9uKC13IC8gMiArIHBTaXplIC8gMiArIDgsIDApO1xuXG4gICAgICBjb25zdCB0ZXh0TGVmdCA9IC13IC8gMiArIHBTaXplICsgMTY7XG4gICAgICBjb25zdCB0ZXh0V3JhcCA9IE1hdGgubWF4KDcwLCB3IC0gcFNpemUgLSAyNik7XG4gICAgICBjLnN1YlRleHQuc2V0Rm9udFNpemUoYCR7c3ViRm9udFNpemV9cHhgKS5zZXRQb3NpdGlvbih0ZXh0TGVmdCwgLWggKiAwLjI0KTtcbiAgICAgIGMubGFiZWxUZXh0XG4gICAgICAgIC5zZXRGb250U2l6ZShgJHt0aXRsZUZvbnRTaXplfXB4YClcbiAgICAgICAgLnNldFdvcmRXcmFwV2lkdGgodGV4dFdyYXApXG4gICAgICAgIC5zZXRQb3NpdGlvbih0ZXh0TGVmdCwgaCAqIDAuMDgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjLnN1YlRleHQuc2V0Rm9udFNpemUoYCR7c3ViRm9udFNpemV9cHhgKS5zZXRQb3NpdGlvbigwLCAtaCAqIDAuMjkpO1xuICAgICAgYy5sYWJlbFRleHRcbiAgICAgICAgLnNldEZvbnRTaXplKGAke3RpdGxlRm9udFNpemV9cHhgKVxuICAgICAgICAuc2V0V29yZFdyYXBXaWR0aChNYXRoLm1heCg5MCwgdyAtIDIyKSlcbiAgICAgICAgLnNldFBvc2l0aW9uKDAsIGggKiAwLjA5KTtcbiAgICB9XG5cbiAgICBjb25zdCBzZWFsRGltID0gTWF0aC5taW4oaCAqIDAuNzIsIDQ2KTtcbiAgICBjLnNlYWxJbWc/LnNldERpc3BsYXlTaXplKHNlYWxEaW0sIHNlYWxEaW0pLnNldFBvc2l0aW9uKHcgLyAyIC0gc2VhbERpbSAqIDAuNDIsIC1oIC8gMiArIHNlYWxEaW0gKiAwLjQyKTtcblxuICAgIGNvbnN0IGxvY2tEaW0gPSBNYXRoLm1pbihoICogMC44NSwgNTYpO1xuICAgIGMubG9ja0ltZz8uc2V0RGlzcGxheVNpemUobG9ja0RpbSwgbG9ja0RpbSkuc2V0UG9zaXRpb24oMCwgMCk7XG4gICAgYy5sb2NrVGV4dD8uc2V0UG9zaXRpb24oMCwgMCk7XG5cbiAgICB0aGlzLnJlZHJhd0NhcmQoYyk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0FsbENhcmRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICB0aGlzLnJlZHJhd0NhcmQoYyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdDYXJkKGM6IENhcmRFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gYy5iZ1JlY3Q7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IGh3ID0gYy53aWR0aCAvIDI7XG4gICAgY29uc3QgaGggPSBjLmhlaWdodCAvIDI7XG5cbiAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZENhcmQgPT09IGM7XG4gICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkQ2FyZCA9PT0gYztcbiAgICBjb25zdCBpc0xvY2tlZCA9IGMubG9ja2VkVW50aWwgPiAwO1xuXG4gICAgLy8gRHJvcCBzaGFkb3dcbiAgICBnLmZpbGxTdHlsZSgweDFiMGYwOCwgMC4zOCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLWh3ICsgMywgLWhoICsgNCwgYy53aWR0aCwgYy5oZWlnaHQsIDgpO1xuXG4gICAgLy8gUGFyY2htZW50IGJvZHlcbiAgICBjb25zdCBmaWxsQ29sID0gYy5zZWFsZWRcbiAgICAgID8gMHhmMmUzYmFcbiAgICAgIDogaXNMb2NrZWRcbiAgICAgID8gMHhkNmMyYThcbiAgICAgIDogaXNTZWxlY3RlZFxuICAgICAgPyAweGZmZjdkZlxuICAgICAgOiAweGY2ZWRkNjtcbiAgICBnLmZpbGxTdHlsZShmaWxsQ29sLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtaHcsIC1oaCwgYy53aWR0aCwgYy5oZWlnaHQsIDgpO1xuXG4gICAgLy8gT3V0ZXIgZW5ncmF2ZWQgYm9yZGVyXG4gICAgY29uc3QgYm9yZGVyQ29sID0gYy5zZWFsZWRcbiAgICAgID8gMHhjODliM2NcbiAgICAgIDogaXNMb2NrZWRcbiAgICAgID8gMHg4ZjI0MjRcbiAgICAgIDogaXNTZWxlY3RlZFxuICAgICAgPyAweGU1YmU2N1xuICAgICAgOiBpc0hvdmVyZWRcbiAgICAgID8gMHhiODg2MmJcbiAgICAgIDogMHg3YjVjM2I7XG4gICAgY29uc3QgYm9yZGVyVyA9IGlzU2VsZWN0ZWQgfHwgYy5zZWFsZWQgPyAzIDogMjtcbiAgICBnLmxpbmVTdHlsZShib3JkZXJXLCBib3JkZXJDb2wsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLWh3LCAtaGgsIGMud2lkdGgsIGMuaGVpZ2h0LCA4KTtcblxuICAgIC8vIElubmVyIGZpbGlncmVlIGxpbmVcbiAgICBnLmxpbmVTdHlsZSgxLCBjLnNpZGUgPT09ICdwaGlsb3NvcGhlcicgPyAweDhmMjQyNCA6IDB4MWYzYjVjLCAwLjI4KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1odyArIDQsIC1oaCArIDQsIGMud2lkdGggLSA4LCBjLmhlaWdodCAtIDgsIDUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdMaW5rcygpOiB2b2lkIHtcbiAgICB0aGlzLmxpbmtHcmFwaGljcy5jbGVhcigpO1xuICAgIGNvbnN0IHBDYXJkcyA9IHRoaXMuY2FyZHMuZmlsdGVyKChjKSA9PiBjLnNpZGUgPT09ICdwaGlsb3NvcGhlcicgJiYgYy5zZWFsZWQpO1xuICAgIGZvciAoY29uc3QgcCBvZiBwQ2FyZHMpIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuc2lkZSA9PT0gJ3JlZm9ybScgJiYgYy5pZCA9PT0gcC5pZCk7XG4gICAgICBpZiAoIXIpIGNvbnRpbnVlO1xuICAgICAgLy8gU29mdCBkYXJrIGluayBiYWNraW5nICsgYnVybmlzaGVkIGdvbGQgdHJlYXR5IHJpYmJvblxuICAgICAgdGhpcy5saW5rR3JhcGhpY3MubGluZVN0eWxlKDYsIDB4MmExZDEyLCAwLjM1KTtcbiAgICAgIHRoaXMubGlua0dyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5saW5rR3JhcGhpY3MubW92ZVRvKHAuaG9tZVgsIHAuaG9tZVkpO1xuICAgICAgdGhpcy5saW5rR3JhcGhpY3MubGluZVRvKHIuaG9tZVgsIHIuaG9tZVkpO1xuICAgICAgdGhpcy5saW5rR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuXG4gICAgICB0aGlzLmxpbmtHcmFwaGljcy5saW5lU3R5bGUoMywgMHhlNWJlNjcsIDAuOSk7XG4gICAgICB0aGlzLmxpbmtHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMubGlua0dyYXBoaWNzLm1vdmVUbyhwLmhvbWVYLCBwLmhvbWVZKTtcbiAgICAgIHRoaXMubGlua0dyYXBoaWNzLmxpbmVUbyhyLmhvbWVYLCByLmhvbWVZKTtcbiAgICAgIHRoaXMubGlua0dyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUR1c3RNb3RlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDEwMCwgdGhpcy5zY2FsZS53aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDEwMCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS5waGFzZSArPSBkdCAqIDEuNDtcbiAgICAgIG0uZG90LnggKz0gbS52eCAqIGR0O1xuICAgICAgbS5kb3QueSArPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS5kb3QueCA+IHcgKyAxMCkgbS5kb3QueCA9IC0xMDtcbiAgICAgIGlmIChtLmRvdC55ID4gaCArIDEwKSBtLmRvdC55ID0gLTEwO1xuICAgICAgbS5kb3Quc2V0QWxwaGEobS5iYXNlQWxwaGEgKiAoMC42NSArIDAuMzUgKiBNYXRoLnNpbihtLnBoYXNlKSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW1pdEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSBBQ1RfQ09ORklHU1t0aGlzLmFjdEluZGV4XSA/PyBBQ1RfQ09ORklHU1swXTtcbiAgICBjb25zdCBzZWFsZWRDb3VudCA9IHRoaXMuY2FyZHMuZmlsdGVyKChjKSA9PiBjLnNpZGUgPT09ICdwaGlsb3NvcGhlcicgJiYgYy5zZWFsZWQpLmxlbmd0aDtcbiAgICBjb25zdCBzbmFwOiBIdWRTbmFwc2hvdCA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBhY3ROdW1iZXI6IGNmZy5hY3ROdW1iZXIsXG4gICAgICB5ZWFyOiBjZmcueWVhcixcbiAgICAgIHZlbnVlTmFtZTogY2ZnLnZlbnVlTmFtZSxcbiAgICAgIHNlYWxlZENvdW50LFxuICAgICAgdG90YWxQYWlyczogY2ZnLnBhaXJJZHMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgc3VzcGljaW9uOiB0aGlzLnN1c3BpY2lvbixcbiAgICAgIHBvcnRDb3VudDogdGhpcy5wb3J0Q291bnQsXG4gICAgICBwb3J0QXJtZWQ6IHRoaXMucG9ydEFybWVkLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXBcbiAgICB9O1xuICAgIHRoaXMuaHVkLnN5bmNIdWQoc25hcCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBBY3RDb25maWcsIEVubGlnaHRlbm1lbnRQYWlyLCBUaGlua2VySWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBFTkxJR0hURU5NRU5UX1BBSVJTOiBSZWNvcmQ8VGhpbmtlcklkLCBFbmxpZ2h0ZW5tZW50UGFpcj4gPSB7XG4gIGxvY2tlOiB7XG4gICAgaWQ6ICdsb2NrZScsXG4gICAgdGhpbmtlck5hbWU6ICdKb2huIExvY2tlJyxcbiAgICB0aGlua2VyRGF0ZXM6ICcxNjMyXHUyMDEzMTcwNCBcdTAwQjcgRW5nbGFuZCcsXG4gICAgdGhpbmtlclNob3J0OiAnSm9obiBMb2NrZScsXG4gICAgcG9ydHJhaXRGcmFtZTogMCxcbiAgICB0aGlua2VyQmlvOlxuICAgICAgJ0FyZ3VlZCB0aGF0IGV2ZXJ5IHBlcnNvbiBpcyBib3JuIHdpdGggbmF0dXJhbCByaWdodHMgdG8gbGlmZSwgbGliZXJ0eSwgYW5kIHByb3BlcnR5XHUyMDE0YW5kIGdvdmVybm1lbnRzIG9ubHkgcnVsZSB3aXRoIHRoZSBjb25zZW50IG9mIHRoZSBwZW9wbGUuJyxcbiAgICByZWZvcm1UaXRsZTogJ05hdHVyYWwgUmlnaHRzICYgU29jaWFsIENvbnRyYWN0JyxcbiAgICByZWZvcm1TaG9ydDogJ05hdHVyYWwgUmlnaHRzICZcXG5Tb2NpYWwgQ29udHJhY3QnLFxuICAgIHJlZm9ybVN1bW1hcnk6XG4gICAgICAnR292ZXJubWVudHMgYXJlIGFuIGFncmVlbWVudCAoXCJzb2NpYWwgY29udHJhY3RcIikgd2l0aCBjaXRpemVucy4gSWYgYSBydWxlciB2aW9sYXRlcyBwZW9wbGVcdTIwMTlzIGJhc2ljIHJpZ2h0cywgY2l0aXplbnMgaGF2ZSB0aGUgcmlnaHQgdG8gY2hhbmdlIHRoZSBnb3Zlcm5tZW50LicsXG4gICAgbW9kZXJuQ29ubmVjdGlvbjpcbiAgICAgICdUb2RheTogRGlyZWN0bHkgaW5zcGlyZWQgdGhlIFUuUy4gRGVjbGFyYXRpb24gb2YgSW5kZXBlbmRlbmNlLCBtb2Rlcm4gaHVtYW4gcmlnaHRzIGNoYXJ0ZXJzLCBhbmQgZGVtb2NyYXRpYyBlbGVjdGlvbnMuJyxcbiAgICBtaXNtYXRjaEhpbnQ6XG4gICAgICAnSGludDogSm9obiBMb2NrZSBmb2N1c2VkIG9uIHBlb3BsZVx1MjAxOXMgbmF0dXJhbCByaWdodHMgYW5kIHRoZSBhZ3JlZW1lbnQgYmV0d2VlbiBjaXRpemVucyBhbmQgZ292ZXJubWVudC4nLFxuICAgIHNlYWxGYWN0OlxuICAgICAgJ0xvY2tlXHUyMDE5cyBUd28gVHJlYXRpc2VzIG9mIEdvdmVybm1lbnQgc2hpZnRlZCBwb3dlciBmcm9tIFwiZGl2aW5lIHJpZ2h0IG9mIGtpbmdzXCIgdG8gdGhlIGNvbnNlbnQgb2YgdGhlIGdvdmVybmVkLidcbiAgfSxcbiAgbW9udGVzcXVpZXU6IHtcbiAgICBpZDogJ21vbnRlc3F1aWV1JyxcbiAgICB0aGlua2VyTmFtZTogJ0Jhcm9uIGRlIE1vbnRlc3F1aWV1JyxcbiAgICB0aGlua2VyRGF0ZXM6ICcxNjg5XHUyMDEzMTc1NSBcdTAwQjcgRnJhbmNlJyxcbiAgICB0aGlua2VyU2hvcnQ6ICdNb250ZXNxdWlldScsXG4gICAgcG9ydHJhaXRGcmFtZTogMSxcbiAgICB0aGlua2VyQmlvOlxuICAgICAgJ0ZyZW5jaCBqdWRnZSBhbmQgd3JpdGVyIHdobyB3YXJuZWQgdGhhdCBwdXR0aW5nIGFsbCBwb3dlciBpbiBvbmUgcnVsZXJcdTIwMTlzIGhhbmRzIGxlYWRzIHRvIHR5cmFubnkuIFBvd2VyIG11c3QgY2hlY2sgcG93ZXIuJyxcbiAgICByZWZvcm1UaXRsZTogJ1NlcGFyYXRpb24gb2YgUG93ZXJzICYgQ2hlY2tzIGFuZCBCYWxhbmNlcycsXG4gICAgcmVmb3JtU2hvcnQ6ICdTZXBhcmF0aW9uIG9mXFxuUG93ZXJzJyxcbiAgICByZWZvcm1TdW1tYXJ5OlxuICAgICAgJ0RpdmlkZXMgZ292ZXJubWVudCBpbnRvIHRocmVlIGluZGVwZW5kZW50IGJyYW5jaGVzXHUyMDE0bGF3bWFrZXJzIChsZWdpc2xhdGl2ZSksIGxlYWRlcnMgKGV4ZWN1dGl2ZSksIGFuZCBjb3VydHMgKGp1ZGljaWFsKVx1MjAxNHNvIG5vIHNpbmdsZSBicmFuY2ggZG9taW5hdGVzLicsXG4gICAgbW9kZXJuQ29ubmVjdGlvbjpcbiAgICAgICdUb2RheTogRm9ybXMgdGhlIGJhY2tib25lIG9mIGNvbnN0aXR1dGlvbmFsIHJlcHVibGljcyB3aXRoIHNlcGFyYXRlIGxlZ2lzbGF0dXJlcywgcHJlc2lkZW50cy9wcmltZSBtaW5pc3RlcnMsIGFuZCBpbmRlcGVuZGVudCBjb3VydHMuJyxcbiAgICBtaXNtYXRjaEhpbnQ6XG4gICAgICAnSGludDogTW9udGVzcXVpZXUgc3R1ZGllZCBob3cgdG8gcHJldmVudCB0eXJhbm55IGJ5IHNwbGl0dGluZyBnb3Zlcm5tZW50IGludG8gc2VwYXJhdGUgYnJhbmNoZXMuJyxcbiAgICBzZWFsRmFjdDpcbiAgICAgICdJbiBUaGUgU3Bpcml0IG9mIHRoZSBMYXdzICgxNzQ4KSwgTW9udGVzcXVpZXUgbWFwcGVkIG91dCB0aGUgdGhyZWUtYnJhbmNoIHN5c3RlbSB1c2VkIGluIGNvbnN0aXR1dGlvbnMgd29ybGR3aWRlLidcbiAgfSxcbiAgdm9sdGFpcmU6IHtcbiAgICBpZDogJ3ZvbHRhaXJlJyxcbiAgICB0aGlua2VyTmFtZTogJ1ZvbHRhaXJlJyxcbiAgICB0aGlua2VyRGF0ZXM6ICcxNjk0XHUyMDEzMTc3OCBcdTAwQjcgRnJhbmNlJyxcbiAgICB0aGlua2VyU2hvcnQ6ICdWb2x0YWlyZScsXG4gICAgcG9ydHJhaXRGcmFtZTogMixcbiAgICB0aGlua2VyQmlvOlxuICAgICAgJ1NoYXJwLXdpdHRlZCBGcmVuY2ggYXV0aG9yIHdobyB1c2VkIHNhdGlyZSBhbmQgbGV0dGVycyB0byBjaGFsbGVuZ2UgY2Vuc29yc2hpcCwgaW50b2xlcmFuY2UsIGFuZCB1bmZhaXIgYXJyZXN0c1x1MjAxNGV2ZW4gYWZ0ZXIgYmVpbmcgamFpbGVkIGluIHRoZSBCYXN0aWxsZS4nLFxuICAgIHJlZm9ybVRpdGxlOiAnUmVsaWdpb3VzIFRvbGVyYXRpb24gJiBGcmVlIFNwZWVjaCcsXG4gICAgcmVmb3JtU2hvcnQ6ICdGcmVlIFNwZWVjaCAmXFxuVG9sZXJhdGlvbicsXG4gICAgcmVmb3JtU3VtbWFyeTpcbiAgICAgICdQcm90ZWN0cyBwZW9wbGVcdTIwMTlzIGZyZWVkb20gdG8gc3BlYWssIHB1Ymxpc2gsIGFuZCBwcmFjdGljZSAob3IgcXVlc3Rpb24pIHJlbGlnaW9uIHBlYWNlZnVsbHkgd2l0aG91dCBiZWluZyBwdW5pc2hlZCBieSB0aGUgc3RhdGUuJyxcbiAgICBtb2Rlcm5Db25uZWN0aW9uOlxuICAgICAgJ1RvZGF5OiBSZWZsZWN0ZWQgaW4gY29uc3RpdHV0aW9uYWwgZ3VhcmFudGVlcyBvZiBmcmVlZG9tIG9mIHNwZWVjaCwgcHJlc3MgZnJlZWRvbSwgYW5kIHJlbGlnaW91cyBsaWJlcnR5LicsXG4gICAgbWlzbWF0Y2hIaW50OlxuICAgICAgJ0hpbnQ6IFZvbHRhaXJlIGJhdHRsZWQgY2Vuc29yc2hpcCBhbmQgZGVmZW5kZWQgZXZlcnlvbmVcdTIwMTlzIHJpZ2h0IHRvIHNwZWFrIGFuZCB3b3JzaGlwIGZyZWVseS4nLFxuICAgIHNlYWxGYWN0OlxuICAgICAgJ1ZvbHRhaXJlXHUyMDE5cyBUcmVhdGlzZSBvbiBUb2xlcmFuY2UgcmFsbGllZCBFdXJvcGVhbiBwdWJsaWMgb3BpbmlvbiBhZ2FpbnN0IHJlbGlnaW91cyBwZXJzZWN1dGlvbiBhbmQgYm9vayBiYW5uaW5nLidcbiAgfSxcbiAgd29sbHN0b25lY3JhZnQ6IHtcbiAgICBpZDogJ3dvbGxzdG9uZWNyYWZ0JyxcbiAgICB0aGlua2VyTmFtZTogJ01hcnkgV29sbHN0b25lY3JhZnQnLFxuICAgIHRoaW5rZXJEYXRlczogJzE3NTlcdTIwMTMxNzk3IFx1MDBCNyBFbmdsYW5kJyxcbiAgICB0aGlua2VyU2hvcnQ6ICdXb2xsc3RvbmVjcmFmdCcsXG4gICAgcG9ydHJhaXRGcmFtZTogNCxcbiAgICB0aGlua2VyQmlvOlxuICAgICAgJ1Bpb25lZXJpbmcgRW5nbGlzaCB3cml0ZXIgd2hvIGFyZ3VlZCB0aGF0IHdvbWVuIGFyZSBqdXN0IGFzIGNhcGFibGUgb2YgcmVhc29uIGFzIG1lbiBhbmQgZGVzZXJ2ZSB0aGUgZXhhY3Qgc2FtZSBlZHVjYXRpb25hbCBvcHBvcnR1bml0aWVzLicsXG4gICAgcmVmb3JtVGl0bGU6ICdFcXVhbCBFZHVjYXRpb24gZm9yIFdvbWVuJyxcbiAgICByZWZvcm1TaG9ydDogJ0VxdWFsIEVkdWNhdGlvblxcbmZvciBXb21lbicsXG4gICAgcmVmb3JtU3VtbWFyeTpcbiAgICAgICdPcGVucyBzY2hvb2xzLCBzY2llbmNlcywgYW5kIGNpdmljIGxpZmUgdG8gZ2lybHMgYW5kIHdvbWVuIHNvIGFsbCBjaXRpemVucyBjYW4gdGhpbmsgaW5kZXBlbmRlbnRseSBhbmQgcGFydGljaXBhdGUgZnVsbHkgaW4gc29jaWV0eS4nLFxuICAgIG1vZGVybkNvbm5lY3Rpb246XG4gICAgICAnVG9kYXk6IExhaWQgdGhlIGdyb3VuZHdvcmsgZm9yIHB1YmxpYyBjby1lZHVjYXRpb24sIHdvbWVuXHUyMDE5cyBzdWZmcmFnZSwgYW5kIGVxdWFsIHJpZ2h0cyBtb3ZlbWVudHMgZ2xvYmFsbHkuJyxcbiAgICBtaXNtYXRjaEhpbnQ6XG4gICAgICAnSGludDogTWFyeSBXb2xsc3RvbmVjcmFmdCBjaGFtcGlvbmVkIGVxdWFsIHNjaG9vbGluZyBhbmQgcmF0aW9uYWwgaW5kZXBlbmRlbmNlIGZvciB3b21lbi4nLFxuICAgIHNlYWxGYWN0OlxuICAgICAgJ0hlciAxNzkyIGJvb2sgQSBWaW5kaWNhdGlvbiBvZiB0aGUgUmlnaHRzIG9mIFdvbWFuIGFyZ3VlZCB0aGF0IGEganVzdCBzb2NpZXR5IHJlcXVpcmVzIGVkdWNhdGVkIHdvbWVuIGFzIGVxdWFsIGNpdGl6ZW5zLidcbiAgfSxcbiAgc21pdGg6IHtcbiAgICBpZDogJ3NtaXRoJyxcbiAgICB0aGlua2VyTmFtZTogJ0FkYW0gU21pdGgnLFxuICAgIHRoaW5rZXJEYXRlczogJzE3MjNcdTIwMTMxNzkwIFx1MDBCNyBTY290bGFuZCcsXG4gICAgdGhpbmtlclNob3J0OiAnQWRhbSBTbWl0aCcsXG4gICAgcG9ydHJhaXRGcmFtZTogNSxcbiAgICB0aGlua2VyQmlvOlxuICAgICAgJ1Njb3R0aXNoIHRoaW5rZXIgd2hvIHN0dWRpZWQgaG93IHdvcmtzaG9wcywgdHJhZGUsIGFuZCBvcGVuIG1hcmtldHMgY3JlYXRlIHdlYWx0aCBtb3JlIGVmZmVjdGl2ZWx5IHRoYW4gc3RyaWN0IHJveWFsIG1vbm9wb2xpZXMuJyxcbiAgICByZWZvcm1UaXRsZTogJ0ZyZWUgTWFya2V0ICYgRGl2aXNpb24gb2YgTGFib3InLFxuICAgIHJlZm9ybVNob3J0OiAnRnJlZSBNYXJrZXQgJlxcbkRpdmlzaW9uIG9mIExhYm9yJyxcbiAgICByZWZvcm1TdW1tYXJ5OlxuICAgICAgJ1JlcGxhY2VzIHJveWFsIHRyYWRlIG1vbm9wb2xpZXMgd2l0aCBvcGVuIGNvbXBldGl0aW9uIGFuZCBzcGVjaWFsaXplZCB0YXNrcyAoXCJkaXZpc2lvbiBvZiBsYWJvclwiKSBzbyBnb29kcyBhcmUgbWFkZSBmYXN0ZXIgYW5kIG1vcmUgYWZmb3JkYWJseS4nLFxuICAgIG1vZGVybkNvbm5lY3Rpb246XG4gICAgICAnVG9kYXk6IFNoYXBlZCBtb2Rlcm4gZWNvbm9taWNzLCBlbnRyZXByZW5ldXJzaGlwLCBhbmQgZGViYXRlcyBvdmVyIGhvdyBtYXJrZXRzIGFuZCBwdWJsaWMgcnVsZXMgd29yayB0b2dldGhlci4nLFxuICAgIG1pc21hdGNoSGludDpcbiAgICAgICdIaW50OiBBZGFtIFNtaXRoIHdyb3RlIFRoZSBXZWFsdGggb2YgTmF0aW9ucyBhYm91dCBzcGVjaWFsaXphdGlvbiBpbiB3b3Jrc2hvcHMgYW5kIG9wZW4gdHJhZGUuJyxcbiAgICBzZWFsRmFjdDpcbiAgICAgICdTbWl0aFx1MjAxOXMgZmFtb3VzIHBpbi1mYWN0b3J5IGV4YW1wbGUgc2hvd2VkIGhvdyBkaXZpZGluZyB3b3JrIGludG8gc3BlY2lhbGl6ZWQgc3RlcHMgbXVsdGlwbGllcyBwcm9kdWN0aXZpdHkuJ1xuICB9LFxuICBkaWRlcm90OiB7XG4gICAgaWQ6ICdkaWRlcm90JyxcbiAgICB0aGlua2VyTmFtZTogJ0RlbmlzIERpZGVyb3QnLFxuICAgIHRoaW5rZXJEYXRlczogJzE3MTNcdTIwMTMxNzg0IFx1MDBCNyBGcmFuY2UnLFxuICAgIHRoaW5rZXJTaG9ydDogJ0RlbmlzIERpZGVyb3QnLFxuICAgIHBvcnRyYWl0RnJhbWU6IDYsXG4gICAgdGhpbmtlckJpbzpcbiAgICAgICdDaGllZiBlZGl0b3Igb2YgdGhlIDI4LXZvbHVtZSBFbmN5Y2xvcFx1MDBFOWRpZSwgd2hvIHJpc2tlZCByb3lhbCBhcnJlc3QgdG8gcHVibGlzaCBwcmFjdGljYWwgZ3VpZGVzIHRvIGNyYWZ0cywgc2NpZW5jZSwgYW5kIHBoaWxvc29waHkgZm9yIGV2ZXJ5b25lLicsXG4gICAgcmVmb3JtVGl0bGU6ICdPcGVuLUFjY2VzcyBFbmN5Y2xvcFx1MDBFOWRpZSBvZiBDcmFmdHMgJiBTY2llbmNlcycsXG4gICAgcmVmb3JtU2hvcnQ6ICdPcGVuLUFjY2Vzc1xcbkVuY3ljbG9wXHUwMEU5ZGllJyxcbiAgICByZWZvcm1TdW1tYXJ5OlxuICAgICAgJ0NvbGxlY3RzIGFuZCBpbGx1c3RyYXRlcyBodW1hbiBrbm93bGVkZ2VcdTIwMTRmcm9tIHByaW50aW5nIHByZXNzZXMgdG8gbWVkaWNpbmVcdTIwMTRzbyBldmVyeWRheSBjcmFmdHNwZW9wbGUgYW5kIHN0dWRlbnRzIGNhbiBsZWFybiBvcGVubHkuJyxcbiAgICBtb2Rlcm5Db25uZWN0aW9uOlxuICAgICAgJ1RvZGF5OiBUaGUgYW5jZXN0b3Igb2YgcHVibGljIGxpYnJhcmllcywgb3Blbi1hY2Nlc3Mgc2NpZW5jZSBqb3VybmFscywgYW5kIGNvbGxhYm9yYXRpdmUgb25saW5lIGVuY3ljbG9wZWRpYXMuJyxcbiAgICBtaXNtYXRjaEhpbnQ6XG4gICAgICAnSGludDogRGVuaXMgRGlkZXJvdCBzcGVudCAyMCB5ZWFycyBlZGl0aW5nIGEgbWFzc2l2ZSBpbGx1c3RyYXRlZCBlbmN5Y2xvcGVkaWEgb2YgY3JhZnRzIGFuZCBzY2llbmNlcy4nLFxuICAgIHNlYWxGYWN0OlxuICAgICAgJ0RpZGVyb3RcdTIwMTlzIEVuY3ljbG9wXHUwMEU5ZGllIGluY2x1ZGVkIGRldGFpbGVkIGNvcHBlcnBsYXRlIGVuZ3JhdmluZ3Mgb2YgZXZlcnlkYXkgdHJhZGVzXHUyMDE0dHJlYXRpbmcgc2tpbGxlZCB3b3JrZXJzIGFzIHZpdGFsIHRoaW5rZXJzLidcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IEFDVF9DT05GSUdTOiBBY3RDb25maWdbXSA9IFtcbiAge1xuICAgIGFjdE51bWJlcjogMSxcbiAgICB5ZWFyOiAnMTc1MScsXG4gICAgdmVudWVOYW1lOiAnUGFyaXNpYW4gU2Fsb24nLFxuICAgIHBhaXJJZHM6IFsnbG9ja2UnLCAnbW9udGVzcXVpZXUnLCAndm9sdGFpcmUnLCAnZGlkZXJvdCddLFxuICAgIGNlbnNvckNvdW50OiAxLFxuICAgIGNlbnNvclNwZWVkOiA5NixcbiAgICBzdXNwaWNpb25QZXJTZWM6IDAuNyxcbiAgICBzdGFydGluZ1BvcnQ6IDIsXG4gICAgaW50cm9UaXRsZTogJ0FjdCBJOiBUaGUgUGFyaXNpYW4gU2Fsb24nLFxuICAgIGludHJvQm9keTpcbiAgICAgICdXZWxjb21lIHRvIGFuIDE4dGgtY2VudHVyeSBQYXJpc2lhbiBzYWxvbiEgSG9zdHMgZ2F0aGVyZWQgd3JpdGVycywgc2NpZW50aXN0cywgYW5kIGNpdGl6ZW5zIGFyb3VuZCBvbmUgdGFibGUgdG8gZGViYXRlIGJvbGQgbmV3IGlkZWFzLicsXG4gICAgaW50cm9DYWxsb3V0OlxuICAgICAgJzxzdHJvbmc+R29hbDo8L3N0cm9uZz4gQ29ubmVjdCBhbGwgNCBFbmxpZ2h0ZW5tZW50IHRoaW5rZXJzIHRvIHRoZWlyIENpdmljIFJlZm9ybXMgYmVmb3JlIENlbnNvciBTdXNwaWNpb24gcmVhY2hlcyAxMDAlLiBGb2xsb3cgdGhlIGJsdWUgZ3VpZGUgYmFubmVyIGF0IHRoZSB0b3AhJ1xuICB9LFxuICB7XG4gICAgYWN0TnVtYmVyOiAyLFxuICAgIHllYXI6ICcxNzc2JyxcbiAgICB2ZW51ZU5hbWU6ICdMb25kb24gQ29mZmVlaG91c2UnLFxuICAgIHBhaXJJZHM6IFsnbG9ja2UnLCAnbW9udGVzcXVpZXUnLCAndm9sdGFpcmUnLCAnd29sbHN0b25lY3JhZnQnLCAnc21pdGgnXSxcbiAgICBjZW5zb3JDb3VudDogMixcbiAgICBjZW5zb3JTcGVlZDogMTE4LFxuICAgIHN1c3BpY2lvblBlclNlYzogMC45LFxuICAgIHN0YXJ0aW5nUG9ydDogMixcbiAgICBpbnRyb1RpdGxlOiAnQWN0IElJOiBMb25kb24gQ29mZmVlaG91c2UnLFxuICAgIGludHJvQm9keTpcbiAgICAgICdEZWJhdGVzIG5vdyBzcGlsbCBpbnRvIGJ1c3RsaW5nIExvbmRvbiBjb2ZmZWVob3VzZXNcdTIwMTRcInBlbm55IHVuaXZlcnNpdGllc1wiIHdoZXJlIGFueW9uZSBjb3VsZCBidXkgYSBjdXAgb2YgY29mZmVlLCByZWFkIHBhbXBobGV0cywgYW5kIGFyZ3VlIHBvbGl0aWNzIGFuZCBlY29ub21pY3MuJyxcbiAgICBpbnRyb0NhbGxvdXQ6XG4gICAgICAnPHN0cm9uZz5OZXcgVGhpbmtlcnMgJiBQYXRyb2xzOjwvc3Ryb25nPiBNYXJ5IFdvbGxzdG9uZWNyYWZ0IGFuZCBBZGFtIFNtaXRoIGpvaW4gdGhlIHRhYmxlLCBhbmQgPGVtPnR3byBSb3lhbCBDZW5zb3JzPC9lbT4gbm93IHBhdHJvbCEgQnVpbGQgMi1tYXRjaCBzdHJlYWtzIHRvIGVhcm4gYm9udXMgR2xhc3NlcyBvZiBQb3J0LidcbiAgfSxcbiAge1xuICAgIGFjdE51bWJlcjogMyxcbiAgICB5ZWFyOiAnMTc4OScsXG4gICAgdmVudWVOYW1lOiAnR3JhbmQgRW5jeWNsb3BcdTAwRTlkaWUgQXNzZW1ibHknLFxuICAgIHBhaXJJZHM6IFsnbG9ja2UnLCAnbW9udGVzcXVpZXUnLCAndm9sdGFpcmUnLCAnd29sbHN0b25lY3JhZnQnLCAnc21pdGgnLCAnZGlkZXJvdCddLFxuICAgIGNlbnNvckNvdW50OiAyLFxuICAgIGNlbnNvclNwZWVkOiAxMzgsXG4gICAgc3VzcGljaW9uUGVyU2VjOiAxLjA1LFxuICAgIHN0YXJ0aW5nUG9ydDogMyxcbiAgICBpbnRyb1RpdGxlOiAnQWN0IElJSTogR3JhbmQgRW5jeWNsb3BcdTAwRTlkaWUgQXNzZW1ibHknLFxuICAgIGludHJvQm9keTpcbiAgICAgICdBbGwgc2l4IEVubGlnaHRlbm1lbnQgdGhpbmtlcnNcdTIwMTkgbWFudXNjcmlwdHMgYXJlIG9uIHRoZSB0cmVhdHkgdGFibGUgYXQgb25jZSEgUm95YWwgQ2Vuc29ycyBhcmUgY2xvc2luZyBpbiB0byBsb2NrIGRvd24gdGhlIHByaW50aW5nIHByZXNzZXMuJyxcbiAgICBpbnRyb0NhbGxvdXQ6XG4gICAgICAnPHN0cm9uZz5GaW5hbCBBc3NlbWJseTo8L3N0cm9uZz4gU2VhbCBhbGwgNiBDaXZpYyBSZWZvcm1zIHRvIHB1Ymxpc2ggdGhlIGZ1bGwgRW5saWdodGVubWVudCBuZXR3b3JrIGFuZCBzZWN1cmUgdGhlIEFnZSBvZiBSZWFzb24hJ1xuICB9XG5dO1xuIiwgImltcG9ydCB7IEVOTElHSFRFTk1FTlRfUEFJUlMgfSBmcm9tICcuLi9kYXRhL2VubGlnaHRlbm1lbnREYXRhJztcbmltcG9ydCB7IEV4cGxhaW5Nb2RhbFBheWxvYWQsIEh1ZFNuYXBzaG90LCBUaGlua2VySWQsIFRvb2x0aXBJbmZvIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVBvcnQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHZvaWQ7XG4gIG9uTW9kYWxQYXVzZUNoYW5nZTogKHBhdXNlZDogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZE92ZXJsYXkge1xuICBwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFjdGl2ZUV4cGxhaW5Db25maXJtOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBnbG9zc2FyeU9wZW5lZEZyb21UaXRsZSA9IGZhbHNlO1xuXG4gIC8vIENhY2hlZCBET00gbm9kZXNcbiAgcHJpdmF0ZSBodWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpITtcbiAgcHJpdmF0ZSBodWRBY3RMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYWN0LWxhYmVsJykhO1xuICBwcml2YXRlIGh1ZFZlbnVlTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdmVudWUtbmFtZScpITtcbiAgcHJpdmF0ZSBodWRQYWlycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGFpcnMnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZFN1c3BpY2lvblBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3VzcGljaW9uLXBjdCcpITtcbiAgcHJpdmF0ZSBodWRTdXNwaWNpb25GaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdXNwaWNpb24tZmlsbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGh1ZFBvcnRDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcG9ydC1jb3VudCcpITtcbiAgcHJpdmF0ZSBidG5Qb3J0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wb3J0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1zdGVwLXRhZycpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGV4dCcpITtcbiAgcHJpdmF0ZSBidG5Ta2lwVHV0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1za2lwLXR1dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9vbHRpcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sdGlwLWJhcicpITtcbiAgcHJpdmF0ZSB0b29sdGlwVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbHRpcC10aXRsZScpITtcbiAgcHJpdmF0ZSB0b29sdGlwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2x0aXAtdGFnJykhO1xuICBwcml2YXRlIHRvb2x0aXBCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2x0aXAtYm9keScpITtcbiAgcHJpdmF0ZSB0b29sdGlwTW9kZXJuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2x0aXAtbW9kZXJuJykhO1xuXG4gIHByaXZhdGUgZmVlZGJhY2tUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10b2FzdCcpITtcblxuICBwcml2YXRlIG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgdGl0bGVCZXN0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdC1zY29yZScpITtcbiAgcHJpdmF0ZSBidG5TdGFydEdhbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UaXRsZUdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxFeHBsYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWV4cGxhaW4nKSE7XG4gIHByaXZhdGUgZXhwbGFpbktpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleHBsYWluLWtpY2tlcicpITtcbiAgcHJpdmF0ZSBleHBsYWluVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhwbGFpbi10aXRsZScpITtcbiAgcHJpdmF0ZSBleHBsYWluQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleHBsYWluLWJvZHknKSE7XG4gIHByaXZhdGUgZXhwbGFpbkNhbGxvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhwbGFpbi1jYWxsb3V0JykhO1xuICBwcml2YXRlIGJ0bkV4cGxhaW5Db250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXhwbGFpbi1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1nbG9zc2FyeScpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxFbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZW5kJykhO1xuICBwcml2YXRlIGVuZEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQta2lja2VyJykhO1xuICBwcml2YXRlIGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbmRTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdW1tYXJ5JykhO1xuICBwcml2YXRlIGVuZFRha2Vhd2F5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10YWtlYXdheScpITtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBpZHM6IFRoaW5rZXJJZFtdID0gW1xuICAgICAgJ2xvY2tlJyxcbiAgICAgICdtb250ZXNxdWlldScsXG4gICAgICAndm9sdGFpcmUnLFxuICAgICAgJ3dvbGxzdG9uZWNyYWZ0JyxcbiAgICAgICdzbWl0aCcsXG4gICAgICAnZGlkZXJvdCdcbiAgICBdO1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9IGlkc1xuICAgICAgLm1hcCgoaWQpID0+IHtcbiAgICAgICAgY29uc3QgcCA9IEVOTElHSFRFTk1FTlRfUEFJUlNbaWRdO1xuICAgICAgICByZXR1cm4gYDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgPGI+JHtwLnRoaW5rZXJOYW1lfTwvYj4gKCR7cC50aGlua2VyRGF0ZXN9KTxici8+XG4gICAgICAgICAgJHtwLnRoaW5rZXJCaW99PGJyLz5cbiAgICAgICAgICA8ZW0+UmVmb3JtOjwvZW0+ICR7cC5yZWZvcm1UaXRsZX0gXHUyMDE0ICR7cC5tb2Rlcm5Db25uZWN0aW9ufVxuICAgICAgICA8L2Rpdj5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0R2FtZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubW9kYWxUaXRsZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRpdGxlR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdsb3NzYXJ5T3BlbmVkRnJvbVRpdGxlID0gdHJ1ZTtcbiAgICAgIHRoaXMubW9kYWxUaXRsZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxHbG9zc2FyeS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdsb3NzYXJ5T3BlbmVkRnJvbVRpdGxlID0gZmFsc2U7XG4gICAgICB0aGlzLm1vZGFsR2xvc3NhcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk1vZGFsUGF1c2VDaGFuZ2UodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsR2xvc3NhcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBpZiAodGhpcy5nbG9zc2FyeU9wZW5lZEZyb21UaXRsZSkge1xuICAgICAgICB0aGlzLm1vZGFsVGl0bGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbk1vZGFsUGF1c2VDaGFuZ2UoZmFsc2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Qb3J0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVQb3J0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2tpcFR1dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkV4cGxhaW5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubW9kYWxFeHBsYWluLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Nb2RhbFBhdXNlQ2hhbmdlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGNiID0gdGhpcy5hY3RpdmVFeHBsYWluQ29uZmlybTtcbiAgICAgIHRoaXMuYWN0aXZlRXhwbGFpbkNvbmZpcm0gPSBudWxsO1xuICAgICAgaWYgKGNiKSBjYigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5tb2RhbEVuZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaXRsZUhpZ2hTY29yZShoaWdoU2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChoaWdoU2NvcmUgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFNjb3JlLnRleHRDb250ZW50ID0gYEhpZ2hlc3QgU2Fsb24gUHJlc3RpZ2U6ICR7aGlnaFNjb3JlfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0U2NvcmUudGV4dENvbnRlbnQgPSAnJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luY0h1ZChzbmFwOiBIdWRTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHNob3dIdWQgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzTW9kYWxPcGVuKCk7XG4gICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dIdWQpO1xuICAgIHRoaXMudG9vbHRpcEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0h1ZCk7XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMubW9kYWxUaXRsZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxFbmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm1vZGFsRXhwbGFpbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbFRpdGxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgY29uc3Qgcm9tYW4gPSBzbmFwLmFjdE51bWJlciA9PT0gMSA/ICdJJyA6IHNuYXAuYWN0TnVtYmVyID09PSAyID8gJ0lJJyA6ICdJSUknO1xuICAgIHRoaXMuaHVkQWN0TGFiZWwudGV4dENvbnRlbnQgPSBgQWN0ICR7cm9tYW59IFx1MDBCNyAke3NuYXAueWVhcn1gO1xuICAgIHRoaXMuaHVkVmVudWVOYW1lLnRleHRDb250ZW50ID0gc25hcC52ZW51ZU5hbWU7XG4gICAgdGhpcy5odWRQYWlycy50ZXh0Q29udGVudCA9IGAke3NuYXAuc2VhbGVkQ291bnR9IC8gJHtzbmFwLnRvdGFsUGFpcnN9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuXG4gICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHNuYXAuc3VzcGljaW9uKSkpO1xuICAgIHRoaXMuaHVkU3VzcGljaW9uUGN0LnRleHRDb250ZW50ID0gYCR7cGN0fSVgO1xuICAgIHRoaXMuaHVkU3VzcGljaW9uRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcblxuICAgIHRoaXMuaHVkUG9ydENvdW50LnRleHRDb250ZW50ID0gYFx1MDBENyR7c25hcC5wb3J0Q291bnR9YDtcbiAgICB0aGlzLmJ0blBvcnQuZGlzYWJsZWQgPSBzbmFwLnBvcnRDb3VudCA8PSAwO1xuICAgIHRoaXMuYnRuUG9ydC5jbGFzc0xpc3QudG9nZ2xlKCdwb3J0LWFjdGl2ZScsIHNuYXAucG9ydEFybWVkKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBzbmFwLm11dGVkID8gJ1x1MjcxNScgOiAnXHUyNjZBJztcblxuICAgIHRoaXMudXBkYXRlVHV0b3JpYWxCYW5uZXIoc25hcC50dXRvcmlhbFN0ZXAsIHNob3dIdWQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdXRvcmlhbEJhbm5lcihzdGVwOiBudW1iZXIsIHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXZpc2libGUgfHwgc3RlcCA+PSA5OSB8fCBzdGVwIDw9IDApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKHN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwVGFnLnRleHRDb250ZW50ID0gJ1NhbG9uIEd1aWRlIFx1MDBCNyBTdGVwIDEgb2YgNCc7XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9IGlzVG91Y2hcbiAgICAgICAgPyAnVGFwIGFueSBQaGlsb3NvcGhlciBvciBDaXZpYyBSZWZvcm0gY2FyZCB0byByZWFkIGl0cyBwbGFpbi1sYW5ndWFnZSBkZWZpbml0aW9uIGJlbG93LidcbiAgICAgICAgOiAnSG92ZXIgb3IgY2xpY2sgYW55IFBoaWxvc29waGVyIG9yIENpdmljIFJlZm9ybSBjYXJkIHRvIHJlYWQgaXRzIHBsYWluLWxhbmd1YWdlIGRlZmluaXRpb24gYmVsb3cuJztcbiAgICB9IGVsc2UgaWYgKHN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwVGFnLnRleHRDb250ZW50ID0gJ1NhbG9uIEd1aWRlIFx1MDBCNyBTdGVwIDIgb2YgNCc7XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9IGlzVG91Y2hcbiAgICAgICAgPyAnRHJhZyBhIFBoaWxvc29waGVyIGNhcmQgb250byBpdHMgbWF0Y2hpbmcgQ2l2aWMgUmVmb3JtIGNhcmQgKG9yIHRhcCBvbmUsIHRoZW4gdGFwIHRoZSBvdGhlcikgdG8gc2VhbCB5b3VyIGZpcnN0IHRyZWF0eSEnXG4gICAgICAgIDogJ0RyYWcgYSBQaGlsb3NvcGhlciBjYXJkIG9udG8gaXRzIG1hdGNoaW5nIENpdmljIFJlZm9ybSBjYXJkIChvciBjbGljayBvbmUsIHRoZW4gY2xpY2sgdGhlIG90aGVyKSB0byBzZWFsIGl0IHdpdGggd2F4ISc7XG4gICAgfSBlbHNlIGlmIChzdGVwID09PSAzKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcFRhZy50ZXh0Q29udGVudCA9ICdTYWxvbiBHdWlkZSBcdTAwQjcgU3RlcCAzIG9mIDQnO1xuICAgICAgdGhpcy50dXRvcmlhbFRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAnQSBSb3lhbCBDZW5zb3IgaXMgcGF0cm9sbGluZyEgVGFwIFwiU2VydmUgUG9ydFwiIGFib3ZlLCB0aGVuIHRhcCB0aGUgY2VudGVyIHRhYmxlIHRvIGx1cmUgdGhlIGNlbnNvciBhd2F5Lic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwVGFnLnRleHRDb250ZW50ID0gJ1NhbG9uIEd1aWRlIFx1MDBCNyBTdGVwIDQgb2YgNCc7XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICdTcGxlbmRpZCEgU2VhbCBhbGwgcmVtYWluaW5nIEVubGlnaHRlbm1lbnQgcGFpcnMgYmVmb3JlIENlbnNvciBTdXNwaWNpb24gcmVhY2hlcyAxMDAlLic7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFRvb2x0aXAoaW5mbzogVG9vbHRpcEluZm8pOiB2b2lkIHtcbiAgICB0aGlzLnRvb2x0aXBUaXRsZS50ZXh0Q29udGVudCA9IGluZm8udGl0bGU7XG4gICAgdGhpcy50b29sdGlwVGFnLnRleHRDb250ZW50ID0gaW5mby50YWc7XG4gICAgdGhpcy50b29sdGlwQm9keS50ZXh0Q29udGVudCA9IGluZm8uYm9keTtcbiAgICB0aGlzLnRvb2x0aXBNb2Rlcm4udGV4dENvbnRlbnQgPSBpbmZvLm1vZGVybjtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnZ29vZCcgfCAnd2FybicgPSAnbmV1dHJhbCcsIGR1cmF0aW9uTXMgPSAyODAwKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0LnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3RvYXN0LWdvb2QnLCAndG9hc3Qtd2FybicpO1xuICAgIGlmICh0b25lID09PSAnZ29vZCcpIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QuYWRkKCd0b2FzdC1nb29kJyk7XG4gICAgaWYgKHRvbmUgPT09ICd3YXJuJykgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTGlzdC5hZGQoJ3RvYXN0LXdhcm4nKTtcblxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RXhwbGFpbk1vZGFsKHBheWxvYWQ6IEV4cGxhaW5Nb2RhbFBheWxvYWQpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5leHBsYWluS2lja2VyLnRleHRDb250ZW50ID0gcGF5bG9hZC5raWNrZXI7XG4gICAgdGhpcy5leHBsYWluVGl0bGUudGV4dENvbnRlbnQgPSBwYXlsb2FkLnRpdGxlO1xuICAgIHRoaXMuZXhwbGFpbkJvZHkudGV4dENvbnRlbnQgPSBwYXlsb2FkLmJvZHk7XG4gICAgdGhpcy5leHBsYWluQ2FsbG91dC5pbm5lckhUTUwgPSBwYXlsb2FkLmNhbGxvdXQ7XG4gICAgdGhpcy5idG5FeHBsYWluQ29udGludWUudGV4dENvbnRlbnQgPSBwYXlsb2FkLmJ1dHRvbkxhYmVsID8/ICdDb250aW51ZSc7XG4gICAgdGhpcy5hY3RpdmVFeHBsYWluQ29uZmlybSA9IHBheWxvYWQub25Db25maXJtID8/IG51bGw7XG4gICAgdGhpcy5tb2RhbEV4cGxhaW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Nb2RhbFBhdXNlQ2hhbmdlKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHNob3dFbmRNb2RhbCh2aWN0b3J5OiBib29sZWFuLCBzY29yZTogbnVtYmVyLCBoaWdoU2NvcmU6IG51bWJlciwgdG90YWxTZWFsZWQ6IG51bWJlciwgYWN0c0NsZWFyZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsRXhwbGFpbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsR2xvc3NhcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGlmICh2aWN0b3J5KSB7XG4gICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9ICdHcmFuZCBFbmN5Y2xvcFx1MDBFOWRpZSBQdWJsaXNoZWQgXHUwMEI3IFZpY3RvcnknO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdBZ2Ugb2YgUmVhc29uIEFjaGlldmVkISc7XG4gICAgICB0aGlzLmVuZFN1bW1hcnkudGV4dENvbnRlbnQgPSBgWW91IHNlYWxlZCAke3RvdGFsU2VhbGVkfSBFbmxpZ2h0ZW5tZW50IHRyZWF0aWVzIGFjcm9zcyBhbGwgMyB2ZW51ZXMgd2l0aCBhIFByZXN0aWdlIFNjb3JlIG9mICR7c2NvcmV9IChCZXN0OiAke2hpZ2hTY29yZX0pLmA7XG4gICAgICB0aGlzLmVuZFRha2Vhd2F5LmlubmVySFRNTCA9XG4gICAgICAgICc8c3Ryb25nPkhpc3RvcmljYWwgVGFrZWF3YXk6PC9zdHJvbmc+IEZyb20gUGFyaXNpYW4gc2Fsb25zIHRvIExvbmRvbiBjb2ZmZWVob3VzZXMsIG9wZW4gZGViYXRlIGNvbm5lY3RlZCBpZGVhcyBsaWtlIDxlbT5uYXR1cmFsIHJpZ2h0czwvZW0+LCA8ZW0+c2VwYXJhdGlvbiBvZiBwb3dlcnM8L2VtPiwgPGVtPmZyZWUgc3BlZWNoPC9lbT4sIDxlbT5lcXVhbCBlZHVjYXRpb24gZm9yIHdvbWVuPC9lbT4sIDxlbT5vcGVuIG1hcmtldHM8L2VtPiwgYW5kIHRoZSA8ZW0+RW5jeWNsb3BcdTAwRTlkaWU8L2VtPiBkaXJlY3RseSB0byBtb2Rlcm4gZGVtb2NyYXRpYyBpbnN0aXR1dGlvbnMuJztcbiAgICAgIHRoaXMuYnRuUmVzdGFydC50ZXh0Q29udGVudCA9ICdQbGF5IEFnYWluJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSAnUm95YWwgQ2Vuc29ycyBTaHV0IERvd24gdGhlIERlYmF0ZSc7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ1RoZSBTYWxvbiBXYXMgQ2xvc2VkISc7XG4gICAgICB0aGlzLmVuZFN1bW1hcnkudGV4dENvbnRlbnQgPSBgQ2Vuc29yIFN1c3BpY2lvbiByZWFjaGVkIDEwMCUgYWZ0ZXIgJHt0b3RhbFNlYWxlZH0gc2VhbGVkIHRyZWF0aWVzIGFjcm9zcyAke2FjdHNDbGVhcmVkfSBjb21wbGV0ZWQgYWN0KHMpLiBGaW5hbCBTY29yZTogJHtzY29yZX0gKEJlc3Q6ICR7aGlnaFNjb3JlfSkuYDtcbiAgICAgIHRoaXMuZW5kVGFrZWF3YXkuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzdHJvbmc+U2Fsb24gU3RyYXRlZ3kgVGlwOjwvc3Ryb25nPiBIb3ZlciBvciB0YXAgY2FyZHMgdG8gY2hlY2sgcGxhaW4tbGFuZ3VhZ2UgY2x1ZXMsIHNlYWwgcGFpcnMgcXVpY2tseSBzbyBjZW5zb3JzIGNhbm5vdCBsb2NrIHRoZW0sIGFuZCBzZXJ2ZSBhIDxlbT5HbGFzcyBvZiBQb3J0PC9lbT4gd2hlbmV2ZXIgYSBSb3lhbCBDZW5zb3IgYXBwcm9hY2hlcyBhbiB1bnNlYWxlZCBjYXJkISc7XG4gICAgICB0aGlzLmJ0blJlc3RhcnQudGV4dENvbnRlbnQgPSAnVHJ5IEFnYWluJztcbiAgICB9XG4gICAgdGhpcy5tb2RhbEVuZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZVRyYW5zaWVudE1vZGFscygpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMubW9kYWxHbG9zc2FyeS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UuY2xpY2soKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIChcbiAgICAgICF0aGlzLm1vZGFsVGl0bGUuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMubW9kYWxFeHBsYWluLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLm1vZGFsR2xvc3NhcnkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMubW9kYWxFbmQuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxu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QUFTLGNBQWMsSUFBSSxpQkFBaUI7QUFFbkUsVUFBTSxRQUFRLElBQUksV0FBVztBQUM3QixVQUFNLE1BQU0sSUFBSSxXQUFXO0FBQUEsTUFDekIsYUFBYSxNQUFNLE1BQU0saUJBQWlCO0FBQUEsTUFDMUMsZUFBZSxNQUFNLE1BQU0saUJBQWlCO0FBQUEsTUFDNUMsY0FBYyxNQUFNLE1BQU0sZUFBZTtBQUFBLE1BQ3pDLGNBQWMsTUFBTSxNQUFNLFdBQVc7QUFBQSxNQUNyQyxnQkFBZ0IsTUFBTSxNQUFNLGFBQWE7QUFBQSxNQUN6QyxvQkFBb0IsQ0FBQyxXQUFXLE1BQU0sZUFBZSxNQUFNO0FBQUEsSUFDN0QsQ0FBQztBQUVELFVBQU0sVUFBVTtBQUFBLE1BQ2Q7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsaUJBQWlCLENBQUMsY0FBc0I7QUFDdEMsb0JBQVk7QUFDWixhQUFLLFVBQVUsb0JBQW9CLFNBQVM7QUFBQSxNQUM5QztBQUFBLElBQ0YsQ0FBQztBQUVELFVBQU0sT0FBTyxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPO0FBQUEsTUFDZCxRQUFRLE9BQU87QUFBQSxNQUNmLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsS0FBSztBQUFBLElBQ2YsQ0FBQztBQUdELFNBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUN2RCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0sY0FBYztBQUFBLE1BQzdCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sSUFBSSxPQUFPO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLGVBQWUsSUFBSTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxlQUFlLEtBQUs7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0saUJBQWlCO0FBQUEsTUFDekI7QUFBQSxNQUNBLFVBQVU7QUFDUixjQUFNLGVBQWU7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsU0FBUyxXQUFzQjtBQUM3QixlQUFPLE1BQU0sU0FBUyxTQUFTO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
