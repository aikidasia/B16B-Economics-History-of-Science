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

  // ../tmp/pf-build-phaser-shim-dx9q5o/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-dx9q5o/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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
  var TRACKS = {
    bgm_theme: "assets/audio/victorian_theme.mp3",
    pin_thud: "assets/audio/pin_thud.wav",
    water_collect: "assets/audio/water_collect.wav",
    pump_remove: "assets/audio/pump_remove.wav",
    glass_clink: "assets/audio/glass_clink.wav",
    boil_bubble: "assets/audio/boil_bubble.wav",
    focus_click: "assets/audio/focus_click.wav",
    discovery_chime: "assets/audio/discovery_chime.wav",
    page_turn: "assets/audio/page_turn.wav",
    error_buzz: "assets/audio/error_buzz.wav"
  };
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muteStorageKey: "germ_theory_detective_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      try {
        await this.manager.load(TRACKS);
        this.loaded = true;
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm_theme", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data.ts
  var GLOSSARY = [
    {
      term: "Miasma",
      plain: 'An old 1800s belief that diseases came from "bad night air" or foul-smelling fog rather than living germs.',
      example: "In 1854, many doctors thought smelly London alleys caused cholera, until mapping proved the water pump was to blame."
    },
    {
      term: "Germ Theory",
      plain: "The scientific discovery that tiny, invisible living organisms (microbes) cause many infectious diseases.",
      example: "Washing hands, boiling drinking water, and sterilizing medical tools all come from Germ Theory."
    },
    {
      term: "Pathogen",
      plain: "A microscopic germ\u2014such as a bacterium or virus\u2014that can enter a living body and make it sick.",
      example: "The cholera pathogen spreads when contaminated drinking water is swallowed."
    },
    {
      term: "Epidemiology",
      plain: "Medical detective work! Tracking where and when people get sick on maps to discover the true source of an outbreak.",
      example: "Plotting every cholera case on a Soho street map revealed a tight cluster around Broad Street."
    },
    {
      term: "Sterile",
      plain: "Completely free of living germs or microbes, usually achieved by boiling or high heat.",
      example: "Boiling nutrient broth inside a glass flask kills any microbes already inside it."
    },
    {
      term: "Nutrient Broth",
      plain: "A warm, food-rich liquid soup used in science labs so tiny microbes have food to grow and multiply.",
      example: "Clear amber nutrient broth turns cloudy and murky when millions of bacteria grow inside it."
    },
    {
      term: "Culture",
      plain: "Growing a group of microbes on purpose in a clean lab flask or dish so scientists can study them closely.",
      example: "Doctors culture a drop of suspect water to gather enough bacteria to inspect under a microscope."
    },
    {
      term: "Postulates",
      plain: "A strict 4-step scientific checklist used to prove that one specific microbe truly causes one specific disease.",
      example: "Koch\u2019s postulates require finding the germ in sick patients, culturing it pure, and identifying it clearly."
    },
    {
      term: "Vibrio cholerae",
      plain: "The curved, comma-shaped bacterium with a tiny whip-like tail that causes cholera.",
      example: "Under a focused microscope, Vibrio cholerae looks like tiny swimming commas."
    }
  ];
  function createInitialCases() {
    return [
      {
        id: "case_1",
        number: 1,
        title: "Tailor\u2019s Shop (40 Broad St.)",
        address: "Broad St. & Cambridge St.",
        clue: "Four members of the tailor\u2019s household fell ill overnight. They drew all their drinking water just steps from their front door.",
        nx: 0.49,
        ny: 0.45,
        cases: 4,
        pinned: false
      },
      {
        id: "case_2",
        number: 2,
        title: "Baker\u2019s Family (Broad & Lexington)",
        address: "Broad St. & Lexington St.",
        clue: "Three illnesses reported above the bakery. The apprentice fetched cool morning water from the Broad Street pump.",
        nx: 0.56,
        ny: 0.5,
        cases: 3,
        pinned: false
      },
      {
        id: "case_3",
        number: 3,
        title: "Print Shop (Poland & Broad St.)",
        address: "Poland St. & Broad St.",
        clue: "Two young printers drank cold water from Broad Street during their lunch break and fell sick by evening.",
        nx: 0.43,
        ny: 0.41,
        cases: 2,
        pinned: false
      },
      {
        id: "case_4",
        number: 4,
        title: "Seamstress Flat (Marshall St.)",
        address: "Marshall St. & Broad St.",
        clue: "Three neighbors sharing one kettle all used water from the Broad Street pump\u2014never from Carnaby Street.",
        nx: 0.42,
        ny: 0.55,
        cases: 3,
        pinned: false
      },
      {
        id: "case_5",
        number: 5,
        title: "Coachmaker\u2019s Yard (Berwick St.)",
        address: "Berwick St. & Broad St.",
        clue: "Five cases in one courtyard! Workers walked two minutes to Broad Street because they liked its crisp taste.",
        nx: 0.61,
        ny: 0.44,
        cases: 5,
        pinned: false
      },
      {
        id: "case_6",
        number: 6,
        title: "Broad Street Brewery (Control Clue!)",
        address: "East Broad St. \u2014 0 Cases!",
        clue: "70 workers breathed the exact same Soho air\u2014yet ZERO got cholera! Why? They drank boiled ale and used their own deep well, never the street pump.",
        nx: 0.68,
        ny: 0.52,
        cases: 0,
        isControl: true,
        pinned: false
      }
    ];
  }
  function createInitialPumps() {
    return [
      {
        id: "pump_broad",
        name: "Broad Street Pump",
        nx: 0.515,
        ny: 0.495,
        contaminated: true,
        sampled: false,
        handleRemoved: false
      },
      {
        id: "pump_carnaby",
        name: "Carnaby Street Pump",
        nx: 0.25,
        ny: 0.54,
        contaminated: false,
        sampled: false,
        handleRemoved: false
      },
      {
        id: "pump_oxford",
        name: "Oxford Market Pump",
        nx: 0.48,
        ny: 0.2,
        contaminated: false,
        sampled: false,
        handleRemoved: false
      },
      {
        id: "pump_warwick",
        name: "Warwick Street Pump",
        nx: 0.3,
        ny: 0.78,
        contaminated: false,
        sampled: false,
        handleRemoved: false
      }
    ];
  }
  var MICROBE_OPTIONS = [
    {
      id: "coccus",
      name: "Staphylococcus",
      shapeLabel: "Round Spheres",
      description: "Clustered circular dots like tiny grapes.",
      isCholera: false
    },
    {
      id: "bacillus",
      name: "Bacillus",
      shapeLabel: "Straight Rods",
      description: "Boxy, straight rectangular bars linked in chains.",
      isCholera: false
    },
    {
      id: "vibrio",
      name: "Vibrio cholerae",
      shapeLabel: "Curved Commas",
      description: "Comma-shaped curved rods with a whip-like tail.",
      isCholera: true
    },
    {
      id: "spirillum",
      name: "Spirillum",
      shapeLabel: "Tight Corkscrews",
      description: "Long, rigid wavy spirals twisted like a screw.",
      isCholera: false
    }
  ];
  var KOCH_POSTULATES = [
    "1. Found in sick patients",
    "2. Grown in pure culture",
    "3. Matches disease symptoms",
    "4. Identified under lens"
  ];

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    audio;
    // Game progression state
    phase = "title";
    score = 0;
    cases = [];
    pumps = [];
    mapSubStep = "pinning";
    flaskSubStep = "ready";
    microscopeSubStep = "culture";
    focusValue = 22;
    inFocus = false;
    postulatesCompleted = 1;
    // Step 1 (found in sick patients) is proven by Phase 1!
    wrongMicrobeIds = /* @__PURE__ */ new Set();
    sceneReady = false;
    animTime = 0;
    // Map layout rect
    stageRect = new import_phaser.default.Geom.Rectangle(0, 0, 800, 500);
    mapRect = new import_phaser.default.Geom.Rectangle(0, 0, 640, 420);
    // Phaser display groups & objects
    bgMap;
    bgLab;
    mapLayer;
    labLayer;
    microscopeLayer;
    // Map objects
    mapGraphics;
    mapOverlayGraphics;
    streetLabels = [];
    pumpSprites = /* @__PURE__ */ new Map();
    pumpLabels = /* @__PURE__ */ new Map();
    pumpHitZones = /* @__PURE__ */ new Map();
    caseHitZones = /* @__PURE__ */ new Map();
    outbreakPulseRadius = 0;
    outbreakAlpha = 0;
    // Lab objects
    labGraphics;
    flaskStraight;
    flaskSwan;
    flaskStraightLabel;
    flaskSwanLabel;
    flaskStraightStatus;
    flaskSwanStatus;
    boilingTimer = 0;
    waitingTimer = 0;
    dustMotes = [];
    bubbles = [];
    // Microscope objects
    microGraphics;
    microscopeSprite;
    lensLabel;
    microbes = [];
    lastFocusClickBucket = -1;
    // Resize listener ref for clean teardown
    boundResize;
    constructor() {
      super({ key: "GameScene" });
    }
    attachAudio(audio) {
      this.audio = audio;
    }
    preload() {
      this.load.image("soho_map_bg", "assets/backgrounds/soho_map_bg.png");
      this.load.image("lab_bench_bg", "assets/backgrounds/lab_bench_bg.png");
      this.load.image("water_pump", "assets/sprites/water_pump.png");
      this.load.image("water_pump_nohandle", "assets/sprites/water_pump_nohandle.png");
      this.load.image("flask_straight", "assets/sprites/flask_straight.png");
      this.load.image("flask_straight_cloudy", "assets/sprites/flask_straight_cloudy.png");
      this.load.image("flask_swan", "assets/sprites/flask_swan.png");
      this.load.image("flask_swan_cloudy", "assets/sprites/flask_swan_cloudy.png");
      this.load.image("microscope", "assets/sprites/microscope.png");
    }
    create() {
      this.resetRunData();
      this.buildBackgrounds();
      this.buildMapLayer();
      this.buildLabLayer();
      this.buildMicroscopeLayer();
      this.initMicrobes();
      this.boundResize = (size) => {
        this.layout(size.width, size.height);
      };
      this.scale.on("resize", this.boundResize);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
      });
      this.layout(this.scale.width, this.scale.height);
      this.applyPhaseVisibility();
      this.sceneReady = true;
      this.eventsBus.emit("ready");
      this.emitState();
    }
    resetRunData() {
      this.phase = "title";
      this.score = 0;
      this.cases = createInitialCases();
      this.pumps = createInitialPumps();
      this.mapSubStep = "pinning";
      this.flaskSubStep = "ready";
      this.microscopeSubStep = "culture";
      this.focusValue = 22;
      this.inFocus = false;
      this.postulatesCompleted = 1;
      this.wrongMicrobeIds.clear();
      this.boilingTimer = 0;
      this.waitingTimer = 0;
      this.outbreakAlpha = 0;
      this.outbreakPulseRadius = 0;
      this.dustMotes = [];
      this.bubbles = [];
    }
    buildBackgrounds() {
      this.bgMap = this.add.image(0, 0, "soho_map_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.bgLab = this.add.image(0, 0, "lab_bench_bg").setOrigin(0.5, 0.5).setDepth(0);
    }
    buildMapLayer() {
      this.mapLayer = this.add.container(0, 0).setDepth(2);
      this.mapGraphics = this.add.graphics();
      this.mapOverlayGraphics = this.add.graphics();
      this.mapLayer.add([this.mapGraphics, this.mapOverlayGraphics]);
      this.streetLabels = [];
      const streets = [
        { text: "OXFORD STREET", nx: 0.31, ny: 0.14, rot: 0 },
        { text: "BROAD STREET", nx: 0.34, ny: 0.5, rot: -0.05 },
        { text: "REGENT STREET", nx: 0.13, ny: 0.52, rot: -Math.PI / 2 },
        { text: "CARNABY ST.", nx: 0.27, ny: 0.43, rot: -Math.PI / 2 },
        { text: "MARSHALL ST.", nx: 0.39, ny: 0.64, rot: -Math.PI / 2 },
        { text: "POLAND ST.", nx: 0.41, ny: 0.3, rot: -Math.PI / 2 },
        { text: "LEXINGTON ST.", nx: 0.57, ny: 0.64, rot: -Math.PI / 2 },
        { text: "BERWICK ST.", nx: 0.65, ny: 0.32, rot: -Math.PI / 2 },
        { text: "BREWER STREET", nx: 0.48, ny: 0.83, rot: 0 },
        { text: "WARDOUR ST.", nx: 0.82, ny: 0.5, rot: -Math.PI / 2 }
      ];
      for (const s of streets) {
        const label = this.add.text(0, 0, s.text, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#4c3824",
          backgroundColor: "rgba(246, 236, 214, 0.72)",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5, 0.5).setRotation(s.rot);
        label.setData("nx", s.nx);
        label.setData("ny", s.ny);
        this.mapLayer.add(label);
        this.streetLabels.push(label);
      }
      this.pumpSprites.clear();
      this.pumpLabels.clear();
      this.pumpHitZones.clear();
      for (const pump of this.pumps) {
        const sprite = this.add.image(0, 0, "water_pump").setOrigin(0.5, 1);
        const label = this.add.text(0, 0, pump.name, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#2a1f16",
          backgroundColor: "#f6ebd2",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0);
        const zone = this.add.zone(0, 0, 76, 76).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
        zone.on("pointerdown", () => this.handlePumpTap(pump.id));
        this.mapLayer.add([sprite, label, zone]);
        this.pumpSprites.set(pump.id, sprite);
        this.pumpLabels.set(pump.id, label);
        this.pumpHitZones.set(pump.id, zone);
      }
      this.caseHitZones.clear();
      for (const c of this.cases) {
        const zone = this.add.zone(0, 0, 72, 72).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
        zone.on("pointerdown", () => this.handleCaseTap(c.id));
        this.mapLayer.add(zone);
        this.caseHitZones.set(c.id, zone);
      }
    }
    buildLabLayer() {
      this.labLayer = this.add.container(0, 0).setDepth(3);
      this.labGraphics = this.add.graphics();
      this.flaskStraight = this.add.image(0, 0, "flask_straight").setOrigin(0.5, 1);
      this.flaskSwan = this.add.image(0, 0, "flask_swan").setOrigin(0.5, 1);
      const titleStyle = {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#2a1f16",
        backgroundColor: "#f7ecd4",
        padding: { x: 8, y: 3 }
      };
      const statusStyle = {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fff8ea",
        backgroundColor: "#5a4634",
        padding: { x: 8, y: 3 }
      };
      this.flaskStraightLabel = this.add.text(0, 0, "Flask A: Open Straight-Neck", titleStyle).setOrigin(0.5, 0.5);
      this.flaskSwanLabel = this.add.text(0, 0, "Flask B: Curved Swan-Neck", titleStyle).setOrigin(0.5, 0.5);
      this.flaskStraightStatus = this.add.text(0, 0, "Status: Unboiled Broth", statusStyle).setOrigin(0.5, 0.5);
      this.flaskSwanStatus = this.add.text(0, 0, "Status: Unboiled Broth", statusStyle).setOrigin(0.5, 0.5);
      this.labLayer.add([
        this.labGraphics,
        this.flaskStraight,
        this.flaskSwan,
        this.flaskStraightLabel,
        this.flaskSwanLabel,
        this.flaskStraightStatus,
        this.flaskSwanStatus
      ]);
    }
    buildMicroscopeLayer() {
      this.microscopeLayer = this.add.container(0, 0).setDepth(4);
      this.microGraphics = this.add.graphics();
      this.microscopeSprite = this.add.image(0, 0, "microscope").setOrigin(0.5, 1);
      this.lensLabel = this.add.text(0, 0, "Eyepiece View (400\xD7 Magnification)", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#2a1f16",
        backgroundColor: "#f7ecd4",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 0.5);
      this.microscopeLayer.add([this.microscopeSprite, this.microGraphics, this.lensLabel]);
    }
    initMicrobes() {
      this.microbes = [];
      for (let i = 0; i < 15; i++) {
        const r = Math.sqrt((i + 0.5) / 15) * 0.72;
        const theta = i * 2.39996;
        this.microbes.push({
          x: Math.cos(theta) * r,
          y: Math.sin(theta) * r,
          angle: i * 1.15 % (Math.PI * 2),
          speed: 0.09 + i % 4 * 0.025,
          turnSpeed: (i % 2 === 0 ? 1 : -1) * (0.35 + i % 3 * 0.15),
          phase: i * 0.9,
          scale: 0.85 + i % 3 * 0.16
        });
      }
    }
    // =========================================================================
    // Layout & Responsive Sizing
    // =========================================================================
    layout(width, height) {
      for (const bg of [this.bgMap, this.bgLab]) {
        if (!bg) continue;
        const scale = Math.max(width / bg.width, height / bg.height);
        bg.setPosition(width / 2, height / 2).setScale(scale);
      }
      const isShort = height < 460;
      const isNarrow = width < 640;
      const topMargin = isShort ? 58 : 78;
      const bottomMargin = this.phase === "title" ? 24 : this.phase === "microscope" ? isShort ? 145 : isNarrow ? 248 : 218 : isShort ? 112 : 152;
      const sideMargin = isNarrow ? 12 : 26;
      this.stageRect.setTo(
        sideMargin,
        topMargin,
        Math.max(200, width - sideMargin * 2),
        Math.max(160, height - topMargin - bottomMargin)
      );
      const maxMapW = Math.min(this.stageRect.width, 920);
      const maxMapH = Math.min(this.stageRect.height, 560);
      const mapW = Math.min(maxMapW, maxMapH * 1.65);
      const mapH = Math.min(maxMapH, mapW / 1.15);
      this.mapRect.setTo(
        this.stageRect.centerX - mapW / 2,
        this.stageRect.centerY - mapH / 2,
        mapW,
        mapH
      );
      this.layoutMapEntities();
      this.layoutLabEntities();
      this.layoutMicroscopeEntities();
    }
    mapToWorld(nx, ny) {
      return {
        x: this.mapRect.x + nx * this.mapRect.width,
        y: this.mapRect.y + ny * this.mapRect.height
      };
    }
    layoutMapEntities() {
      const fontSize = this.mapRect.width < 460 ? "10px" : "12px";
      for (const label of this.streetLabels) {
        const pos = this.mapToWorld(label.getData("nx"), label.getData("ny"));
        label.setPosition(pos.x, pos.y).setFontSize(fontSize);
      }
      const basePumpH = Math.max(42, Math.min(68, this.mapRect.height * 0.145));
      for (const pump of this.pumps) {
        const pos = this.mapToWorld(pump.nx, pump.ny);
        const sprite = this.pumpSprites.get(pump.id);
        const label = this.pumpLabels.get(pump.id);
        const zone = this.pumpHitZones.get(pump.id);
        if (sprite) {
          sprite.setPosition(pos.x, pos.y + 8);
          if (pump.handleRemoved) {
            sprite.setTexture("water_pump_nohandle");
            sprite.setScale(basePumpH / 246 * (246 / 267));
          } else {
            sprite.setTexture("water_pump");
            sprite.setScale(basePumpH / 246);
          }
        }
        if (label) {
          label.setPosition(pos.x, pos.y + 11).setFontSize(this.mapRect.width < 460 ? "10px" : "12px");
        }
        if (zone) {
          zone.setPosition(pos.x, pos.y - basePumpH * 0.35);
        }
      }
      for (const c of this.cases) {
        const pos = this.mapToWorld(c.nx, c.ny);
        const zone = this.caseHitZones.get(c.id);
        if (zone) {
          zone.setPosition(pos.x, pos.y);
        }
      }
      this.drawStaticSohoMap();
    }
    drawStaticSohoMap() {
      const g = this.mapGraphics;
      g.clear();
      const { x, y, width: w, height: h } = this.mapRect;
      g.fillStyle(16116693, 0.86);
      g.fillRoundedRect(x - 10, y - 10, w + 20, h + 20, 10);
      g.lineStyle(3, 9134624, 0.95);
      g.strokeRoundedRect(x - 10, y - 10, w + 20, h + 20, 10);
      g.lineStyle(1, 6046248, 0.45);
      g.strokeRoundedRect(x - 4, y - 4, w + 8, h + 8, 6);
      const blocks = [
        [0.16, 0.2, 0.08, 0.16],
        [0.29, 0.2, 0.09, 0.16],
        [0.44, 0.2, 0.12, 0.16],
        [0.6, 0.2, 0.14, 0.16],
        [0.16, 0.4, 0.08, 0.18],
        [0.29, 0.4, 0.08, 0.18],
        [0.43, 0.54, 0.11, 0.18],
        [0.6, 0.55, 0.15, 0.17],
        [0.18, 0.64, 0.16, 0.13],
        [0.43, 0.74, 0.28, 0.06]
      ];
      g.fillStyle(14469540, 0.65);
      g.lineStyle(1, 9269840, 0.55);
      for (const [bx, by, bw, bh] of blocks) {
        g.fillRect(x + bx * w, y + by * h, bw * w, bh * h);
        g.strokeRect(x + bx * w, y + by * h, bw * w, bh * h);
      }
      g.fillStyle(13031636, 0.75);
      g.lineStyle(1.5, 2977658, 0.8);
      g.fillRect(x + 0.64 * w, y + 0.47 * h, 0.1 * w, 0.1 * h);
      g.strokeRect(x + 0.64 * w, y + 0.47 * h, 0.1 * w, 0.1 * h);
      const drawStreet = (x1, y1, x2, y2, thickness) => {
        g.lineStyle(thickness + 2, 6046764, 0.6);
        g.lineBetween(x + x1 * w, y + y1 * h, x + x2 * w, y + y2 * h);
        g.lineStyle(thickness, 16512228, 0.95);
        g.lineBetween(x + x1 * w, y + y1 * h, x + x2 * w, y + y2 * h);
      };
      drawStreet(0.06, 0.15, 0.94, 0.14, 10);
      drawStreet(0.14, 0.37, 0.84, 0.36, 6);
      drawStreet(0.24, 0.51, 0.8, 0.46, 9);
      drawStreet(0.16, 0.68, 0.82, 0.66, 6);
      drawStreet(0.14, 0.83, 0.86, 0.82, 8);
      drawStreet(0.13, 0.14, 0.15, 0.88, 10);
      drawStreet(0.27, 0.16, 0.27, 0.82, 6);
      drawStreet(0.39, 0.36, 0.39, 0.82, 6);
      drawStreet(0.41, 0.15, 0.41, 0.5, 6);
      drawStreet(0.57, 0.48, 0.57, 0.82, 6);
      drawStreet(0.65, 0.15, 0.65, 0.67, 7);
      drawStreet(0.82, 0.14, 0.82, 0.86, 8);
    }
    layoutLabEntities() {
      const { centerX, centerY, width: w, height: h } = this.stageRect;
      const benchY = centerY + h * 0.36;
      const spread = Math.min(w * 0.26, 210);
      const leftX = centerX - spread;
      const rightX = centerX + spread;
      const flaskDisplayH = Math.max(105, Math.min(185, h * 0.52));
      const straightScale = flaskDisplayH / 248;
      this.flaskStraight.setPosition(leftX, benchY - 24).setScale(straightScale);
      if (this.flaskSubStep === "waited" || this.flaskSubStep === "snapped") {
        this.flaskStraight.setTexture("flask_straight_cloudy");
      } else {
        this.flaskStraight.setTexture("flask_straight");
      }
      const swanBaseScale = flaskDisplayH / 235;
      this.flaskSwan.setPosition(rightX, benchY - 24);
      if (this.flaskSubStep === "snapped") {
        this.flaskSwan.setTexture("flask_swan_cloudy").setScale(swanBaseScale * (198 / 271));
      } else {
        this.flaskSwan.setTexture("flask_swan").setScale(swanBaseScale);
      }
      const labelTopY = benchY - flaskDisplayH - 46;
      const fontSize = w < 500 ? "12px" : "15px";
      this.flaskStraightLabel.setPosition(leftX, Math.max(this.stageRect.top + 16, labelTopY)).setFontSize(fontSize);
      this.flaskSwanLabel.setPosition(rightX, Math.max(this.stageRect.top + 16, labelTopY)).setFontSize(fontSize);
      this.flaskStraightStatus.setPosition(leftX, benchY + 14).setFontSize(w < 500 ? "11px" : "13px");
      this.flaskSwanStatus.setPosition(rightX, benchY + 14).setFontSize(w < 500 ? "11px" : "13px");
      this.updateLabStatusBadges();
    }
    updateLabStatusBadges() {
      if (this.flaskSubStep === "ready") {
        this.flaskStraightStatus.setText("Unboiled Broth").setBackgroundColor("#5a4634");
        this.flaskSwanStatus.setText("Unboiled Broth").setBackgroundColor("#5a4634");
      } else if (this.flaskSubStep === "boiled") {
        this.flaskStraightStatus.setText("Sterile (Boiled!)").setBackgroundColor("#2d6f7a");
        this.flaskSwanStatus.setText("Sterile (Boiled!)").setBackgroundColor("#2d6f7a");
      } else if (this.flaskSubStep === "waited") {
        this.flaskStraightStatus.setText("Cloudy! Microbes Grew").setBackgroundColor("#a62b2b");
        this.flaskSwanStatus.setText("Still Clear & Sterile!").setBackgroundColor("#3d6b47");
      } else if (this.flaskSubStep === "snapped") {
        this.flaskStraightStatus.setText("Cloudy! Microbes Grew").setBackgroundColor("#a62b2b");
        this.flaskSwanStatus.setText("Now Cloudy! Proof Complete").setBackgroundColor("#a62b2b");
      }
    }
    getLensMetrics() {
      const { centerX, centerY, width: w, height: h } = this.stageRect;
      const isNarrow = w < 520;
      const r = Math.max(66, Math.min(132, Math.min(w * (isNarrow ? 0.34 : 0.22), h * 0.42)));
      const cx = isNarrow ? centerX : centerX + w * 0.14;
      const cy = centerY + 6;
      return { cx, cy, r };
    }
    layoutMicroscopeEntities() {
      const { centerX, centerY, width: w, height: h } = this.stageRect;
      const isNarrow = w < 520;
      const { cx, cy, r } = this.getLensMetrics();
      if (isNarrow) {
        this.microscopeSprite.setVisible(false);
      } else {
        this.microscopeSprite.setVisible(this.phase === "microscope");
        const microH = Math.max(130, Math.min(245, h * 0.8));
        const benchTopY = Math.min(this.scale.height * 0.72, centerY + h * 0.54);
        this.microscopeSprite.setPosition(centerX - w * 0.24, benchTopY).setScale(microH / 246);
      }
      this.lensLabel.setPosition(cx, cy - r - 18).setFontSize(w < 500 ? "12px" : "14px");
    }
    // =========================================================================
    // Update Loop & Visual Animations
    // =========================================================================
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.animTime += dt;
      if (this.phase === "title") {
        const baseScale = Math.max(this.scale.width / this.bgMap.width, this.scale.height / this.bgMap.height);
        this.bgMap.setScale(baseScale * (1.03 + Math.sin(this.animTime * 0.35) * 0.012));
      }
      if (this.phase === "map") {
        this.renderMapOverlay(dt);
      } else if (this.phase === "flask") {
        this.renderLabEffects(dt);
      } else if (this.phase === "microscope") {
        this.renderMicroscopeView(dt);
      }
    }
    renderMapOverlay(dt) {
      const g = this.mapOverlayGraphics;
      g.clear();
      const broadPump = this.pumps.find((p) => p.id === "pump_broad");
      const broadPos = broadPump ? this.mapToWorld(broadPump.nx, broadPump.ny) : { x: 0, y: 0 };
      const targetAlpha = this.mapSubStep === "sampling" || this.mapSubStep === "handle" ? 0.26 : this.mapSubStep === "complete" ? 0 : 0;
      this.outbreakAlpha = import_phaser.default.Math.Linear(this.outbreakAlpha, targetAlpha, Math.min(1, dt * 4));
      const maxR = Math.min(this.mapRect.width, this.mapRect.height) * 0.28;
      const targetR = this.mapSubStep === "complete" ? 6 : maxR;
      this.outbreakPulseRadius = import_phaser.default.Math.Linear(this.outbreakPulseRadius, targetR, Math.min(1, dt * 3.5));
      if (this.outbreakAlpha > 0.01) {
        const pulse = 1 + Math.sin(this.animTime * 3) * 0.04;
        g.fillStyle(12068904, this.outbreakAlpha);
        g.fillCircle(broadPos.x, broadPos.y, this.outbreakPulseRadius * pulse);
        g.lineStyle(2.5, 10890027, Math.min(0.85, this.outbreakAlpha * 2.5));
        g.strokeCircle(broadPos.x, broadPos.y, this.outbreakPulseRadius * pulse);
      }
      const activeCase = this.getActiveCase();
      for (const c of this.cases) {
        const pos = this.mapToWorld(c.nx, c.ny);
        if (c.pinned) {
          if (c.isControl) {
            g.fillStyle(2977658, 0.95);
            g.fillCircle(pos.x, pos.y, 12);
            g.lineStyle(2, 16314073, 1);
            g.strokeCircle(pos.x, pos.y, 12);
            g.lineStyle(2, 16777215, 1);
            g.strokeCircle(pos.x, pos.y, 5);
          } else {
            const count = c.cases;
            for (let i = 0; i < count; i++) {
              const angle = i / count * Math.PI * 2 + 0.4;
              const dist = count > 1 ? 8 : 0;
              const dx = Math.cos(angle) * dist;
              const dy = Math.sin(angle) * dist;
              g.fillStyle(2760470, 0.35);
              g.fillCircle(pos.x + dx + 1, pos.y + dy + 2, 6);
              g.fillStyle(11871268, 1);
              g.fillCircle(pos.x + dx, pos.y + dy, 6);
              g.lineStyle(1.5, 16774624, 0.9);
              g.strokeCircle(pos.x + dx, pos.y + dy, 6);
            }
          }
        } else if (this.mapSubStep === "pinning" && activeCase && activeCase.id === c.id) {
          const pulse = 14 + Math.sin(this.animTime * 5.2) * 5;
          g.fillStyle(c.isControl ? 2977658 : 11871268, 0.22);
          g.fillCircle(pos.x, pos.y, pulse + 6);
          g.lineStyle(3, c.isControl ? 2977658 : 11871268, 0.95);
          g.strokeCircle(pos.x, pos.y, pulse);
          g.fillStyle(16314073, 1);
          g.fillCircle(pos.x, pos.y, 6);
          g.lineStyle(2, 2760470, 1);
          g.strokeCircle(pos.x, pos.y, 6);
        }
      }
      for (const pump of this.pumps) {
        const pos = this.mapToWorld(pump.nx, pump.ny);
        if (this.mapSubStep === "sampling" && !pump.sampled) {
          const pulse = 22 + Math.sin(this.animTime * 4.5) * 4;
          g.lineStyle(3, pump.contaminated ? 11871268 : 2977658, 0.85);
          g.strokeCircle(pos.x, pos.y - 20, pulse);
        } else if (pump.sampled && !pump.handleRemoved) {
          g.fillStyle(pump.contaminated ? 10890027 : 4025159, 0.95);
          g.fillCircle(pos.x + 22, pos.y - 38, 10);
          g.lineStyle(2, 16777215, 1);
          g.strokeCircle(pos.x + 22, pos.y - 38, 10);
        }
        if (this.mapSubStep === "handle" && pump.contaminated && !pump.handleRemoved) {
          const pulse = 28 + Math.sin(this.animTime * 6) * 6;
          g.lineStyle(4, 14042437, 0.95);
          g.strokeCircle(pos.x, pos.y - 20, pulse);
        }
      }
    }
    renderLabEffects(dt) {
      const g = this.labGraphics;
      g.clear();
      const leftX = this.flaskStraight.x;
      const rightX = this.flaskSwan.x;
      const benchY = this.flaskStraight.y + 24;
      for (const bx of [leftX, rightX]) {
        g.fillStyle(4863008, 0.9);
        g.fillRoundedRect(bx - 34, benchY - 22, 68, 10, 4);
        g.lineStyle(2, 11895592, 1);
        g.strokeRoundedRect(bx - 34, benchY - 22, 68, 10, 4);
        g.lineStyle(4, 3811868, 1);
        g.lineBetween(bx - 24, benchY - 12, bx - 30, benchY + 2);
        g.lineBetween(bx + 24, benchY - 12, bx + 30, benchY + 2);
        g.fillStyle(11895592, 0.95);
        g.fillRoundedRect(bx - 16, benchY - 10, 32, 12, 4);
      }
      if (this.boilingTimer > 0) {
        this.boilingTimer = Math.max(0, this.boilingTimer - dt);
        for (const bx of [leftX, rightX]) {
          const flicker = Math.sin(this.animTime * 28 + bx) * 3;
          g.fillStyle(16747556, 0.9);
          g.fillEllipse(bx, benchY - 16, 16, 18 + flicker);
          g.fillStyle(16769149, 0.95);
          g.fillEllipse(bx, benchY - 15, 8, 11 + flicker * 0.5);
        }
        if (Math.random() < 0.45) {
          for (const flask of ["straight", "swan"]) {
            const fx = flask === "straight" ? leftX : rightX;
            this.bubbles.push({
              x: fx + (Math.random() - 0.5) * 44,
              y: benchY - 40,
              vy: 38 + Math.random() * 28,
              r: 2.5 + Math.random() * 3,
              life: 0,
              maxLife: 0.7 + Math.random() * 0.4,
              flask
            });
          }
        }
      }
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.life += dt;
        b.y -= b.vy * dt;
        if (b.life >= b.maxLife) {
          this.bubbles.splice(i, 1);
          continue;
        }
        const alpha = 1 - b.life / b.maxLife;
        g.lineStyle(1.5, 16775394, alpha * 0.85);
        g.strokeCircle(b.x, b.y, b.r);
      }
      if (this.flaskSubStep === "waited" || this.flaskSubStep === "snapped") {
        if (this.waitingTimer > 0) {
          this.waitingTimer = Math.max(0, this.waitingTimer - dt);
        }
        for (const m of this.dustMotes) {
          if (!m.trapped) {
            m.x += m.vx * dt;
            m.y += m.vy * dt;
            if (m.target === "straight" && m.y > this.flaskStraight.y - 34) {
              m.y = this.flaskStraight.y - 165 - Math.random() * 45;
              m.x = leftX + (Math.random() - 0.5) * 24;
            }
            if (m.target === "swan") {
              if (this.flaskSubStep === "waited") {
                const trapX = rightX + this.flaskSwan.displayWidth * 0.25;
                const trapY = this.flaskSwan.y - this.flaskSwan.displayHeight * 0.52;
                const dx = trapX - m.x;
                const dy = trapY - m.y;
                if (Math.hypot(dx, dy) < 12) {
                  m.trapped = true;
                } else {
                  m.x += dx * dt * 1.4;
                  m.y += dy * dt * 1.4;
                }
              } else if (m.y > this.flaskSwan.y - 34) {
                m.y = this.flaskSwan.y - 155 - Math.random() * 40;
                m.x = rightX + (Math.random() - 0.5) * 24;
              }
            }
            if (m.target === "ambient" && m.y > benchY) {
              m.y = this.stageRect.top + 10;
              m.x = this.stageRect.left + Math.random() * this.stageRect.width;
            }
          }
          g.fillStyle(m.trapped ? 4025159 : 11895592, m.alpha);
          g.fillCircle(m.x, m.y, m.radius);
        }
        if (this.flaskSubStep === "waited") {
          const trapX = rightX + this.flaskSwan.displayWidth * 0.25;
          const trapY = this.flaskSwan.y - this.flaskSwan.displayHeight * 0.52;
          g.lineStyle(2, 4025159, 0.9);
          g.strokeCircle(trapX, trapY, 15 + Math.sin(this.animTime * 4) * 2);
        }
      }
    }
    renderMicroscopeView(dt) {
      const g = this.microGraphics;
      g.clear();
      const { cx, cy, r } = this.getLensMetrics();
      g.fillStyle(2760470, 0.45);
      g.fillCircle(cx + 4, cy + 6, r + 14);
      g.fillStyle(8016916, 1);
      g.fillCircle(cx, cy, r + 12);
      g.fillStyle(12882484, 1);
      g.fillCircle(cx, cy, r + 8);
      g.fillStyle(4862738, 1);
      g.fillCircle(cx, cy, r + 3);
      const cultured = this.microscopeSubStep !== "culture";
      g.fillStyle(cultured ? 16314584 : 14936548, 1);
      g.fillCircle(cx, cy, r);
      g.lineStyle(1, 9074004, 0.28);
      g.lineBetween(cx - r * 0.85, cy, cx + r * 0.85, cy);
      g.lineBetween(cx, cy - r * 0.85, cx, cy + r * 0.85);
      g.strokeCircle(cx, cy, r * 0.55);
      if (!cultured) {
        g.fillStyle(5155e3, 0.22);
        g.fillCircle(cx, cy, r * 0.42);
        g.lineStyle(2, 2977658, 0.5);
        g.strokeCircle(cx, cy, r * 0.42);
        return;
      }
      const distFromSweet = Math.abs(this.focusValue - 76);
      const sharpness = import_phaser.default.Math.Clamp(1 - Math.max(0, distFromSweet - 6) / 36, 0.08, 1);
      for (const m of this.microbes) {
        m.angle += m.turnSpeed * dt;
        m.x += Math.cos(m.angle) * m.speed * dt;
        m.y += Math.sin(m.angle) * m.speed * dt;
        const d = Math.hypot(m.x, m.y);
        if (d > 0.78) {
          m.angle = Math.atan2(-m.y, -m.x) + (Math.random() - 0.5) * 0.5;
          m.x *= 0.78 / d;
          m.y *= 0.78 / d;
        }
        const mx = cx + m.x * (r - 16);
        const my = cy + m.y * (r - 16);
        const sz = r / 110 * 14 * m.scale;
        if (sharpness < 0.72) {
          const blurExpand = (1 - sharpness) * 11;
          g.fillStyle(3829354, 0.16 * (0.4 + sharpness * 0.6));
          g.fillCircle(mx, my, sz * 0.75 + blurExpand);
          g.fillStyle(2971990, 0.28 * sharpness);
          g.fillEllipse(mx, my, sz * 1.1 + blurExpand * 0.5, sz * 0.65 + blurExpand * 0.4);
        } else {
          const cos = Math.cos(m.angle);
          const sin = Math.sin(m.angle);
          const rot = (lx, ly) => ({
            x: mx + lx * cos - ly * sin,
            y: my + lx * sin + ly * cos
          });
          const p0 = rot(-sz * 0.55, sz * 0.25);
          const p1 = rot(0, -sz * 0.22);
          const p2 = rot(sz * 0.55, sz * 0.12);
          g.lineStyle(Math.max(3.5, sz * 0.36), 1923942, 0.92);
          g.beginPath();
          g.moveTo(p0.x, p0.y);
          g.lineTo(p1.x, p1.y);
          g.lineTo(p2.x, p2.y);
          g.strokePath();
          g.fillStyle(1923942, 0.95);
          g.fillCircle(p2.x, p2.y, Math.max(2, sz * 0.22));
          g.fillCircle(p0.x, p0.y, Math.max(1.6, sz * 0.17));
          const wag = Math.sin(this.animTime * 11 + m.phase) * sz * 0.32;
          const t1 = rot(-sz * 0.95, sz * 0.35 + wag * 0.5);
          const t2 = rot(-sz * 1.38, sz * 0.15 - wag);
          g.lineStyle(1.4, 3901073, 0.85);
          g.beginPath();
          g.moveTo(p0.x, p0.y);
          g.lineTo(t1.x, t1.y);
          g.lineTo(t2.x, t2.y);
          g.strokePath();
        }
      }
      g.lineStyle(3, 16777215, 0.35);
      g.beginPath();
      g.arc(cx, cy, r - 6, -Math.PI * 0.82, -Math.PI * 0.45);
      g.strokePath();
    }
    // =========================================================================
    // Public Game Actions (called by UI or map clicks)
    // =========================================================================
    startGame() {
      this.audio?.unlockAndStartBgm();
      this.audio?.play("page_turn");
      this.resetRunData();
      this.phase = "map";
      this.applyPhaseVisibility();
      this.layout(this.scale.width, this.scale.height);
      this.emitState();
      this.emitMentor({
        id: "intro_miasma",
        title: "1854 Soho: The Cholera Mystery",
        bodyHtml: 'Welcome, Detective! Cholera has struck Soho in London. Most officials blame <span class="vocab-term" data-term="Miasma">Miasma</span> ("bad night air"), but I suspect tiny invisible germs in the drinking water\u2014a radical idea called <span class="vocab-term" data-term="Germ Theory">Germ Theory</span>.',
        tipHtml: "<strong>Step 1 \u2014 Map the Outbreak:</strong> Read each patient card below, then tap the pulsing brass target on the street map to pin the case.",
        buttonLabel: "Start Mapping Cases"
      });
    }
    jumpToPhase(targetPhase) {
      this.phase = targetPhase;
      if (targetPhase === "map") {
        this.mapSubStep = "pinning";
      } else if (targetPhase === "flask") {
        this.flaskSubStep = "ready";
      } else if (targetPhase === "microscope") {
        this.microscopeSubStep = "culture";
        this.focusValue = 22;
        this.inFocus = false;
        this.postulatesCompleted = 1;
      }
      this.applyPhaseVisibility();
      this.layout(this.scale.width, this.scale.height);
      this.emitState();
    }
    applyPhaseVisibility() {
      const isMap = this.phase === "title" || this.phase === "map";
      const isFlask = this.phase === "flask";
      const isMicro = this.phase === "microscope" || this.phase === "victory";
      this.bgMap.setVisible(isMap);
      this.bgLab.setVisible(isFlask || isMicro);
      this.mapLayer.setVisible(this.phase === "map");
      this.labLayer.setVisible(isFlask);
      this.microscopeLayer.setVisible(isMicro);
    }
    getActiveCase() {
      return this.cases.find((c) => !c.pinned);
    }
    pinActiveCase() {
      const active = this.getActiveCase();
      if (active) {
        this.handleCaseTap(active.id);
      }
    }
    handleCaseTap(caseId) {
      if (this.phase !== "map" || this.mapSubStep !== "pinning") return;
      const active = this.getActiveCase();
      if (!active || active.id !== caseId) return;
      active.pinned = true;
      this.score += 100;
      this.audio?.play("pin_thud");
      navigator.vibrate?.(15);
      const pinnedCount = this.cases.filter((c) => c.pinned).length;
      if (active.isControl) {
        this.emitToast("Control Clue pinned! 0 cases at the Brewery\u2014same air, different water!");
      } else {
        this.emitToast(`Pinned Case #${active.number}: ${active.cases} cases near Broad Street!`);
      }
      if (pinnedCount === this.cases.length) {
        this.mapSubStep = "sampling";
        this.audio?.play("discovery_chime");
        this.emitMentor({
          id: "map_cluster_found",
          title: "Look at That Cluster!",
          bodyHtml: 'Brilliant <span class="vocab-term" data-term="Epidemiology">Epidemiology</span>! Almost every cholera case clusters tightly around the <strong>Broad Street Pump</strong>, while Brewery workers breathing the exact same air stayed healthy.',
          tipHtml: "<strong>Step 2 \u2014 Collect Water Samples:</strong> Tap the <strong>Broad Street Pump</strong> and at least one other pump (such as Carnaby Street) to collect water samples for the lab.",
          buttonLabel: "Collect Water Samples"
        });
      }
      this.emitState();
    }
    samplePumpById(pumpId) {
      this.handlePumpTap(pumpId);
    }
    handlePumpTap(pumpId) {
      if (this.phase !== "map") return;
      const pump = this.pumps.find((p) => p.id === pumpId);
      if (!pump) return;
      if (this.mapSubStep === "sampling") {
        if (pump.sampled) return;
        pump.sampled = true;
        this.score += 120;
        this.audio?.play("water_collect");
        navigator.vibrate?.(15);
        if (pump.contaminated) {
          this.emitToast("Broad Street sample collected! Tiny cloudy specks visible inside.");
        } else {
          this.emitToast(`${pump.name} sample collected\u2014water looks crystal clear!`);
        }
        const broadSampled = this.pumps.find((p) => p.id === "pump_broad")?.sampled;
        const cleanSampled = this.pumps.some((p) => !p.contaminated && p.sampled);
        if (broadSampled && cleanSampled) {
          this.mapSubStep = "handle";
          this.audio?.play("discovery_chime");
          this.emitMentor({
            id: "map_remove_handle",
            title: "Convince the City Officials!",
            bodyHtml: "Your map and water samples prove the Broad Street Pump is the outbreak\u2019s center. Present your evidence to the parish board so they remove the iron pump handle immediately!",
            tipHtml: "<strong>Step 3 \u2014 Stop the Outbreak:</strong> Tap the glowing <strong>Broad Street Pump</strong> (or press the button below) to remove its handle.",
            buttonLabel: "Remove Pump Handle"
          });
        }
        this.emitState();
      } else if (this.mapSubStep === "handle" && pump.contaminated && !pump.handleRemoved) {
        this.removeBroadStreetHandle();
      }
    }
    removeBroadStreetHandle() {
      if (this.phase !== "map" || this.mapSubStep !== "handle") return;
      const broad = this.pumps.find((p) => p.id === "pump_broad");
      if (!broad || broad.handleRemoved) return;
      broad.handleRemoved = true;
      this.mapSubStep = "complete";
      this.score += 250;
      this.audio?.play("pump_remove");
      this.time.delayedCall(260, () => this.audio?.play("discovery_chime"));
      navigator.vibrate?.(25);
      this.layoutMapEntities();
      this.emitToast("Broad Street pump handle removed! New cholera cases drop sharply!");
      this.emitState();
      this.emitMentor({
        id: "phase1_complete",
        title: "Outbreak Stopped\u2014Now Prove Why!",
        bodyHtml: 'Victory in Soho! Removing the handle cut off the contaminated water. Yet critics still argue germs appear out of thin air by "spontaneous generation." Let\u2019s head to the laboratory to run the famous <strong>Swan-Neck Flask</strong> experiment!',
        tipHtml: "<strong>Phase 2 Goal:</strong> Use heat and curved glass flasks to prove that living microbes travel on dust\u2014not from empty air.",
        buttonLabel: "Enter Sterility Lab",
        onDismiss: () => this.enterPhase2()
      });
    }
    // =========================================================================
    // Phase 2: Pasteur's Swan-Neck Flask Lab
    // =========================================================================
    enterPhase2() {
      this.phase = "flask";
      this.flaskSubStep = "ready";
      this.applyPhaseVisibility();
      this.layout(this.scale.width, this.scale.height);
      this.emitState();
      this.emitMentor({
        id: "flask_intro",
        title: "Pasteur\u2019s Swan-Neck Flask Lab",
        bodyHtml: 'Both flasks hold warm <span class="vocab-term" data-term="Nutrient Broth">Nutrient Broth</span>. Flask A has a straight open neck. Flask B has a long S-curved "swan neck" that lets air in, but traps heavy dust particles in its lower bend.',
        tipHtml: "<strong>Step 1:</strong> Tap <strong>Boil &amp; Sterilize Broth</strong> to kill any microbes already inside both flasks.",
        buttonLabel: "Begin Lab Test"
      });
    }
    boilFlasks() {
      if (this.phase !== "flask" || this.flaskSubStep !== "ready") return;
      this.flaskSubStep = "boiled";
      this.boilingTimer = 2.6;
      this.score += 150;
      this.audio?.play("boil_bubble");
      this.updateLabStatusBadges();
      this.emitToast("Both flasks boiled! All existing microbes are killed\u2014broth is now sterile.");
      this.emitState();
    }
    waitFortyEightHours() {
      if (this.phase !== "flask" || this.flaskSubStep !== "boiled") return;
      this.flaskSubStep = "waited";
      this.waitingTimer = 2.2;
      this.score += 180;
      this.audio?.play("glass_clink");
      this.spawnDustMotes();
      this.layoutLabEntities();
      this.emitToast("48 hours later: Straight-neck turned cloudy, while Swan-neck stayed crystal clear!");
      this.emitState();
      this.emitMentor({
        id: "flask_waited_explain",
        title: "Why Did Flask B Stay Sterile?",
        bodyHtml: 'Air entered <em>both</em> flasks! In Flask A, airborne dust carrying microbes dropped straight into the broth. In Flask B, the S-curve trapped the dust in the lower U-bend, keeping the broth <span class="vocab-term" data-term="Sterile">Sterile</span>.',
        tipHtml: "<strong>Final Proof:</strong> Snap the swan-neck open so airborne microbes can reach Flask B\u2019s sterile broth and see what happens!",
        buttonLabel: "Ready to Snap Neck"
      });
    }
    snapSwanNeck() {
      if (this.phase !== "flask" || this.flaskSubStep !== "waited") return;
      this.flaskSubStep = "snapped";
      this.score += 220;
      this.audio?.play("glass_clink");
      this.time.delayedCall(250, () => this.audio?.play("discovery_chime"));
      for (const m of this.dustMotes) {
        if (m.target === "swan") {
          m.trapped = false;
          m.x = this.flaskSwan.x + (Math.random() - 0.5) * 20;
          m.y = this.flaskSwan.y - 160;
        }
      }
      this.layoutLabEntities();
      this.emitToast("Swan-neck snapped! Microbes rushed in and clouded the broth\u2014Germ Theory confirmed!");
      this.emitState();
      this.emitMentor({
        id: "phase2_complete",
        title: "Spontaneous Generation Disproved!",
        bodyHtml: 'Case proved! The broth only turned cloudy once dust-borne microbes could reach it. Now for our final step: using <strong>Koch\u2019s <span class="vocab-term" data-term="Postulates">Postulates</span></strong> and a brass microscope to identify the exact cholera <span class="vocab-term" data-term="Pathogen">Pathogen</span>!',
        tipHtml: "<strong>Phase 3 Goal:</strong> Grow a pure culture from the Broad Street water, focus the microscope, and match the microbe\u2019s shape.",
        buttonLabel: "Open Microscope Station",
        onDismiss: () => this.enterPhase3()
      });
    }
    spawnDustMotes() {
      this.dustMotes = [];
      const leftX = this.flaskStraight.x;
      const rightX = this.flaskSwan.x;
      for (let i = 0; i < 28; i++) {
        const target = i < 10 ? "straight" : i < 20 ? "swan" : "ambient";
        const startX = target === "straight" ? leftX + (Math.random() - 0.5) * 26 : target === "swan" ? rightX + 35 + (Math.random() - 0.5) * 28 : this.stageRect.left + Math.random() * this.stageRect.width;
        this.dustMotes.push({
          x: startX,
          y: this.stageRect.top + Math.random() * 140,
          vx: (Math.random() - 0.5) * 8,
          vy: 24 + Math.random() * 20,
          target,
          trapped: false,
          alpha: 0.55 + Math.random() * 0.4,
          radius: 2 + Math.random() * 2.2
        });
      }
    }
    // =========================================================================
    // Phase 3: Koch's Postulates & Microscope Puzzle
    // =========================================================================
    enterPhase3() {
      this.phase = "microscope";
      this.microscopeSubStep = "culture";
      this.focusValue = 22;
      this.inFocus = false;
      this.postulatesCompleted = 1;
      this.wrongMicrobeIds.clear();
      this.applyPhaseVisibility();
      this.layout(this.scale.width, this.scale.height);
      this.emitState();
      this.emitMentor({
        id: "microscope_intro",
        title: "Koch\u2019s Postulates & Microscope Lab",
        bodyHtml: 'To prove one exact germ causes cholera, scientists follow four <span class="vocab-term" data-term="Postulates">Postulates</span>. First, let\u2019s grow a pure <span class="vocab-term" data-term="Culture">Culture</span> from the Broad Street water sample in sterile broth.',
        tipHtml: "<strong>Step 1:</strong> Tap <strong>Culture Water Sample</strong> below, then turn the Brass Focus Wheel until the swimming microbes snap into sharp focus!",
        buttonLabel: "Prepare Microscope Slide"
      });
    }
    cultureSample() {
      if (this.phase !== "microscope" || this.microscopeSubStep !== "culture") return;
      this.microscopeSubStep = "focus";
      this.postulatesCompleted = 2;
      this.score += 150;
      this.audio?.play("boil_bubble");
      this.emitToast("Pure microbe culture grown! Now adjust the Brass Focus Wheel.");
      this.emitState();
    }
    setMicroscopeFocus(value) {
      if (this.phase !== "microscope" || this.microscopeSubStep === "culture") return;
      this.focusValue = import_phaser.default.Math.Clamp(Math.round(value), 0, 100);
      const bucket = Math.floor(this.focusValue / 6);
      if (bucket !== this.lastFocusClickBucket) {
        this.lastFocusClickBucket = bucket;
        this.audio?.play("focus_click", { volume: 0.45 });
      }
      const nowInFocus = this.focusValue >= 67 && this.focusValue <= 85;
      if (nowInFocus && !this.inFocus) {
        this.inFocus = true;
        if (this.microscopeSubStep === "focus") {
          this.microscopeSubStep = "match";
          this.postulatesCompleted = 3;
          this.score += 150;
          this.audio?.play("discovery_chime");
          this.emitToast("Sharp focus! Look closely at the curved comma-shaped microbes with tails.");
        }
        this.emitState();
      } else if (!nowInFocus && this.inFocus) {
        this.inFocus = false;
        this.emitState();
      }
    }
    selectMicrobe(optionId) {
      if (this.phase !== "microscope") return;
      if (this.microscopeSubStep === "culture") {
        this.emitToast("First culture the water sample before identifying the microbe!");
        return;
      }
      if (!this.inFocus && this.microscopeSubStep === "focus") {
        this.emitToast("Turn the Brass Focus Wheel until the microbes are sharp and clear!");
        return;
      }
      const opt = MICROBE_OPTIONS.find((m) => m.id === optionId);
      if (!opt) return;
      if (opt.isCholera) {
        this.microscopeSubStep = "complete";
        this.postulatesCompleted = 4;
        this.score += 300;
        this.phase = "victory";
        this.audio?.play("discovery_chime");
        navigator.vibrate?.(30);
        this.emitToast("Match confirmed! Vibrio cholerae identified\u2014Koch\u2019s Postulates complete!");
        this.emitState();
      } else {
        this.wrongMicrobeIds.add(optionId);
        this.score = Math.max(0, this.score - 25);
        this.audio?.play("error_buzz");
        this.emitToast(`Not ${opt.name} (${opt.shapeLabel}). Look at the curved comma shape with a tail!`);
        this.emitState();
      }
    }
    // =========================================================================
    // Event & Snapshot Helpers
    // =========================================================================
    getSnapshot() {
      const pinnedCount = this.cases.filter((c) => c.pinned).length;
      const sampledPumps = this.pumps.filter((p) => p.sampled).length;
      const broad = this.pumps.find((p) => p.id === "pump_broad");
      const screen = this.phase === "title" ? "title" : this.phase === "victory" ? "gameover" : "playing";
      return {
        screen,
        phase: this.phase,
        score: this.score,
        lives: 3,
        mapSubStep: this.mapSubStep,
        pinnedCount,
        totalCases: this.cases.length,
        sampledPumps,
        handleRemoved: Boolean(broad?.handleRemoved),
        flaskSubStep: this.flaskSubStep,
        microscopeSubStep: this.microscopeSubStep,
        focusValue: this.focusValue,
        inFocus: this.inFocus,
        postulatesCompleted: this.postulatesCompleted,
        player: { x: Math.round(this.mapRect.centerX), y: Math.round(this.mapRect.centerY) }
      };
    }
    getCases() {
      return this.cases;
    }
    getPumps() {
      return this.pumps;
    }
    getWrongMicrobeIds() {
      return this.wrongMicrobeIds;
    }
    isReady() {
      return this.sceneReady;
    }
    emitState() {
      this.eventsBus.emit("state", this.getSnapshot());
    }
    emitMentor(msg) {
      this.eventsBus.emit("mentor", msg);
    }
    emitToast(text) {
      this.eventsBus.emit("toast", text);
    }
  };

  // src/ui.ts
  function getSpecimenSvg(id) {
    if (id === "coccus") {
      return `<svg viewBox="0 0 80 50" aria-hidden="true">
      <circle cx="28" cy="24" r="6" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <circle cx="40" cy="18" r="6" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <circle cx="42" cy="31" r="6" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <circle cx="52" cy="24" r="6" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <circle cx="31" cy="35" r="5.5" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
    </svg>`;
    }
    if (id === "bacillus") {
      return `<svg viewBox="0 0 80 50" aria-hidden="true">
      <rect x="10" y="19" width="18" height="10" rx="3" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <rect x="31" y="19" width="18" height="10" rx="3" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <rect x="52" y="19" width="18" height="10" rx="3" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
    </svg>`;
    }
    if (id === "vibrio") {
      return `<svg viewBox="0 0 80 50" aria-hidden="true">
      <path d="M 38 30 Q 48 15 62 21" fill="none" stroke="#1d5b66" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M 35 31 Q 24 38 14 27 Q 10 23 6 26" fill="none" stroke="#3b8691" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
    }
    return `<svg viewBox="0 0 80 50" aria-hidden="true">
    <path d="M 8 26 Q 16 10 24 26 T 40 26 T 56 26 T 72 26" fill="none" stroke="#2d6f7a" stroke-width="4.5" stroke-linecap="round"/>
  </svg>`;
  }
  var UIController = class {
    scene;
    audio;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    topHud = document.getElementById("top-hud");
    hudScore = document.getElementById("hud-score");
    phasePills = document.getElementById("phase-pills");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    bottomDrawer = document.getElementById("bottom-drawer");
    drawerContent = document.getElementById("drawer-content");
    mentorModal = document.getElementById("mentor-modal");
    mentorTitle = document.getElementById("mentor-title");
    mentorBody = document.getElementById("mentor-body");
    mentorTip = document.getElementById("mentor-tip");
    btnMentorNext = document.getElementById("btn-mentor-next");
    currentMentorDismiss;
    vocabPopover = document.getElementById("vocab-popover");
    vocabTitle = document.getElementById("vocab-title");
    vocabList = document.getElementById("vocab-list");
    btnVocabClose = document.getElementById("btn-vocab-close");
    victoryModal = document.getElementById("victory-modal");
    victoryScore = document.getElementById("victory-score");
    btnVictoryGlossary = document.getElementById("btn-victory-glossary");
    btnPlayAgain = document.getElementById("btn-play-again");
    toastBanner = document.getElementById("toast-banner");
    toastTimeout = null;
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (!this.scene.isReady()) return;
        this.scene.startGame();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.play("page_turn");
        this.openGlossary();
      });
      this.btnVictoryGlossary.addEventListener("click", () => {
        this.audio.play("page_turn");
        this.openGlossary();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      });
      this.btnMentorNext.addEventListener("click", () => {
        this.audio.play("page_turn");
        this.mentorModal.classList.add("hidden");
        const cb = this.currentMentorDismiss;
        this.currentMentorDismiss = void 0;
        if (cb) cb();
      });
      this.btnVocabClose.addEventListener("click", () => {
        this.audio.play("page_turn");
        this.vocabPopover.classList.add("hidden");
      });
      this.vocabPopover.addEventListener("click", (e) => {
        if (e.target === this.vocabPopover) {
          this.vocabPopover.classList.add("hidden");
        }
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.victoryModal.classList.add("hidden");
        this.scene.startGame();
      });
      document.addEventListener("click", (e) => {
        const target = e.target;
        const vocabEl = target?.closest?.(".vocab-term");
        if (vocabEl) {
          const term = vocabEl.getAttribute("data-term");
          if (term) {
            this.audio.play("page_turn");
            this.openGlossary(term);
          }
        }
      });
      this.scene.eventsBus.on("ready", () => {
        this.btnStart.disabled = false;
        this.btnStart.textContent = "Begin Investigation";
        this.btnMute.textContent = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
      });
      this.scene.eventsBus.on("state", (snap) => {
        this.renderState(snap);
      });
      this.scene.eventsBus.on("mentor", (msg) => {
        this.showMentor(msg);
      });
      this.scene.eventsBus.on("toast", (text) => {
        this.showToast(text);
      });
    }
    showMentor(msg) {
      this.mentorTitle.textContent = msg.title;
      this.mentorBody.innerHTML = msg.bodyHtml;
      this.mentorTip.innerHTML = msg.tipHtml;
      this.btnMentorNext.textContent = msg.buttonLabel;
      this.currentMentorDismiss = msg.onDismiss;
      this.mentorModal.classList.remove("hidden");
    }
    showToast(text) {
      this.toastBanner.textContent = text;
      this.toastBanner.classList.add("visible");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
      }, 3400);
    }
    openGlossary(highlightTerm) {
      if (highlightTerm) {
        const found = GLOSSARY.find((g) => g.term.toLowerCase() === highlightTerm.toLowerCase());
        if (found) {
          this.vocabTitle.textContent = `Term: ${found.term}`;
          this.vocabList.innerHTML = `
          <div class="vocab-entry">
            <div class="vocab-entry-word">${found.term}</div>
            <div class="vocab-entry-def">${found.plain}</div>
            <div class="vocab-entry-def" style="margin-top:8px; color: var(--ink-muted);"><strong>1854 Example:</strong> ${found.example}</div>
          </div>
          <div style="margin-top:12px;">
            <button id="btn-show-all-vocab" class="btn btn-sm btn-teal" type="button">View Full Glossary (${GLOSSARY.length} Terms)</button>
          </div>
        `;
          const btnAll = document.getElementById("btn-show-all-vocab");
          btnAll?.addEventListener("click", () => this.openGlossary());
          this.vocabPopover.classList.remove("hidden");
          return;
        }
      }
      this.vocabTitle.textContent = "Victorian Science Glossary";
      this.vocabList.innerHTML = GLOSSARY.map(
        (g) => `
      <div class="vocab-entry">
        <div class="vocab-entry-word">${g.term}</div>
        <div class="vocab-entry-def">${g.plain}</div>
      </div>`
      ).join("");
      this.vocabPopover.classList.remove("hidden");
    }
    renderState(snap) {
      this.hudScore.textContent = String(snap.score);
      const isTitle = snap.phase === "title";
      const isVictory = snap.phase === "victory";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.bottomDrawer.classList.toggle("hidden", isTitle || isVictory);
      this.victoryModal.classList.toggle("hidden", !isVictory);
      if (isVictory) {
        this.victoryScore.textContent = String(snap.score);
        this.mentorModal.classList.add("hidden");
      }
      const order = ["map", "flask", "microscope"];
      const currentIdx = isVictory ? 3 : order.indexOf(snap.phase);
      this.phasePills.querySelectorAll(".phase-pill").forEach((el) => {
        const p = el.getAttribute("data-phase") || "";
        const idx = order.indexOf(p);
        el.classList.toggle("active", idx === currentIdx);
        el.classList.toggle("done", idx < currentIdx);
      });
      if (snap.phase === "map") {
        this.renderMapDrawer(snap);
      } else if (snap.phase === "flask") {
        this.renderFlaskDrawer(snap);
      } else if (snap.phase === "microscope") {
        this.renderMicroscopeDrawer(snap);
      }
    }
    renderMapDrawer(snap) {
      if (snap.mapSubStep === "pinning") {
        const active = this.scene.getActiveCase();
        if (!active) return;
        const isCoarse = window.matchMedia("(pointer: coarse)").matches;
        const actionVerb = isCoarse ? "Tap" : "Click";
        this.drawerContent.innerHTML = `
        <div class="drawer-row">
          <div style="flex:1; min-width:220px;">
            <div class="drawer-title">Case #${active.number} of ${snap.totalCases}: ${active.title}</div>
            <p class="drawer-text">${active.clue}</p>
            <div class="drawer-meta">Location: ${active.address} \u2022 ${actionVerb} the pulsing target on the map to pin!</div>
          </div>
          <div class="drawer-buttons">
            <button id="btn-pin-assist" class="btn btn-primary" type="button">Pin Case #${active.number}</button>
          </div>
        </div>
      `;
        document.getElementById("btn-pin-assist")?.addEventListener("click", () => this.scene.pinActiveCase());
      } else if (snap.mapSubStep === "sampling") {
        const pumps = this.scene.getPumps();
        const broadDone = Boolean(pumps.find((p) => p.id === "pump_broad")?.sampled);
        const cleanDone = pumps.some((p) => !p.contaminated && p.sampled);
        this.drawerContent.innerHTML = `
        <div class="drawer-row">
          <div style="flex:1; min-width:220px;">
            <div class="drawer-title">Step 2: Collect Water Samples (${snap.sampledPumps}/2 Needed)</div>
            <p class="drawer-text">Tap the <strong>Broad Street Pump</strong> and one clean pump (like Carnaby Street) on the map to compare their water for <span class="vocab-term" data-term="Pathogen">Pathogens</span>.</p>
            <div class="drawer-meta">Broad St. Pump: ${broadDone ? "Sampled \u2713" : "Needed"} \u2022 Comparison Pump: ${cleanDone ? "Sampled \u2713" : "Needed"}</div>
          </div>
          <div class="drawer-buttons">
            ${!broadDone ? '<button id="btn-sample-broad" class="btn btn-primary btn-sm" type="button">Sample Broad St.</button>' : ""}
            ${!cleanDone ? '<button id="btn-sample-clean" class="btn btn-teal btn-sm" type="button">Sample Carnaby St.</button>' : ""}
          </div>
        </div>
      `;
        document.getElementById("btn-sample-broad")?.addEventListener("click", () => this.scene.samplePumpById("pump_broad"));
        document.getElementById("btn-sample-clean")?.addEventListener("click", () => this.scene.samplePumpById("pump_carnaby"));
      } else if (snap.mapSubStep === "handle") {
        this.drawerContent.innerHTML = `
        <div class="drawer-row">
          <div style="flex:1; min-width:220px;">
            <div class="drawer-title">Step 3: Stop the Soho Outbreak!</div>
            <p class="drawer-text">Your <span class="vocab-term" data-term="Epidemiology">Epidemiology</span> map &amp; water samples convinced the officials! Remove the Broad Street pump handle to halt the outbreak.</p>
          </div>
          <div class="drawer-buttons">
            <button id="btn-remove-handle" class="btn btn-primary" type="button">Remove Pump Handle</button>
          </div>
        </div>
      `;
        document.getElementById("btn-remove-handle")?.addEventListener("click", () => this.scene.removeBroadStreetHandle());
      } else {
        this.drawerContent.innerHTML = `
        <div class="drawer-row">
          <div class="drawer-title" style="color: var(--sage); margin:0;">Broad Street Pump Disabled! Advancing to Sterility Lab\u2026</div>
        </div>
      `;
      }
    }
    renderFlaskDrawer(snap) {
      const step = snap.flaskSubStep;
      let desc = "";
      if (step === "ready") {
        desc = 'First, boil both flasks of <span class="vocab-term" data-term="Nutrient Broth">Nutrient Broth</span> to make them completely <span class="vocab-term" data-term="Sterile">Sterile</span>.';
      } else if (step === "boiled") {
        desc = "Both flasks are now sterile! Let 48 hours pass to observe what happens as airborne dust drifts around the lab.";
      } else if (step === "waited") {
        desc = "The S-curve trapped dust in Flask B! Now snap the swan-neck open to prove airborne microbes cloud the sterile broth.";
      } else {
        desc = "Experiment complete! Germs travel on airborne dust\u2014disproving Spontaneous Generation.";
      }
      this.drawerContent.innerHTML = `
      <div class="drawer-row">
        <div style="flex:1; min-width:220px;">
          <div class="drawer-title">Pasteur\u2019s Swan-Neck Sterility Experiment</div>
          <p class="drawer-text">${desc}</p>
        </div>
        <div class="drawer-buttons">
          <button id="btn-boil" class="btn ${step === "ready" ? "btn-primary" : ""}" type="button" ${step !== "ready" ? "disabled" : ""}>1. Boil Broth</button>
          <button id="btn-wait" class="btn ${step === "boiled" ? "btn-primary" : ""}" type="button" ${step !== "boiled" ? "disabled" : ""}>2. Wait 48 Hours</button>
          <button id="btn-snap" class="btn ${step === "waited" ? "btn-primary" : ""}" type="button" ${step !== "waited" ? "disabled" : ""}>3. Snap Swan-Neck</button>
        </div>
      </div>
    `;
      document.getElementById("btn-boil")?.addEventListener("click", () => this.scene.boilFlasks());
      document.getElementById("btn-wait")?.addEventListener("click", () => this.scene.waitFortyEightHours());
      document.getElementById("btn-snap")?.addEventListener("click", () => this.scene.snapSwanNeck());
    }
    renderMicroscopeDrawer(snap) {
      const postulatesHtml = KOCH_POSTULATES.map((label, idx) => {
        const done = idx < snap.postulatesCompleted;
        return `<span class="postulate-chip ${done ? "checked" : ""}">${done ? "\u2713 " : ""}${label}</span>`;
      }).join("");
      if (snap.microscopeSubStep === "culture") {
        this.drawerContent.innerHTML = `
        <div class="postulates-bar">${postulatesHtml}</div>
        <div class="drawer-row">
          <div style="flex:1; min-width:220px;">
            <div class="drawer-title">Koch\u2019s Postulates: Grow a Pure Culture</div>
            <p class="drawer-text">Inoculate sterile <span class="vocab-term" data-term="Nutrient Broth">Nutrient Broth</span> with a drop of Broad Street water to grow a <span class="vocab-term" data-term="Culture">Culture</span> for the microscope.</p>
          </div>
          <div class="drawer-buttons">
            <button id="btn-culture" class="btn btn-primary" type="button">Culture Water Sample</button>
          </div>
        </div>
      `;
        document.getElementById("btn-culture")?.addEventListener("click", () => this.scene.cultureSample());
        return;
      }
      const wrongSet = this.scene.getWrongMicrobeIds();
      const cardsHtml = MICROBE_OPTIONS.map((opt) => {
        const isWrong = wrongSet.has(opt.id);
        return `
        <button class="specimen-card ${isWrong ? "wrong" : ""}" data-microbe="${opt.id}" type="button">
          ${getSpecimenSvg(opt.id)}
          <span class="specimen-name">${opt.name}</span>
          <span class="specimen-desc">${opt.shapeLabel}</span>
        </button>
      `;
      }).join("");
      this.drawerContent.innerHTML = `
      <div class="microscope-controls">
        <div class="postulates-bar">${postulatesHtml}</div>
        <div class="focus-row">
          <label for="focus-slider" style="font-weight:700; font-size:14px; white-space:nowrap;">
            Brass Focus Wheel: <span id="focus-status" style="color:${snap.inFocus ? "var(--sage)" : "var(--crimson)"};">${snap.inFocus ? "SHARP FOCUS \u2713" : `${snap.focusValue}% (Blurry)`}</span>
          </label>
          <input id="focus-slider" class="focus-slider" type="range" min="0" max="100" value="${snap.focusValue}" />
        </div>
        <div class="specimen-grid" id="specimen-grid">${cardsHtml}</div>
      </div>
    `;
      const slider = document.getElementById("focus-slider");
      const statusEl = document.getElementById("focus-status");
      slider?.addEventListener("input", () => {
        const val = Number(slider.value);
        this.scene.setMicroscopeFocus(val);
        const sharp = val >= 67 && val <= 85;
        if (statusEl) {
          statusEl.textContent = sharp ? "SHARP FOCUS \u2713" : `${val}% (Blurry)`;
          statusEl.style.color = sharp ? "var(--sage)" : "var(--crimson)";
        }
      });
      this.drawerContent.querySelectorAll(".specimen-card").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-microbe");
          if (id) this.scene.selectMicrobe(id);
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
    const audio = new GameAudio();
    void audio.preload();
    const gameScene = new GameScene();
    gameScene.attachAudio(audio);
    new UIController(gameScene, audio);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#231912",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [gameScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = phaserGame.canvas;
      canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    });
    window.game = {
      get state() {
        return gameScene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          gameScene.stepSimulation(dt);
        }
      },
      pause() {
        phaserGame.scene.pause("GameScene");
      },
      resume() {
        phaserGame.scene.resume("GameScene");
      },
      startGame() {
        gameScene.startGame();
      },
      jumpToPhase(phase) {
        gameScene.jumpToPhase(phase);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWR4OXE1by9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IEdhbWVQaGFzZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBvZmZsaW5lIFZpY3RvcmlhbiBAZm9udC1mYWNlIGJlZm9yZSByZW5kZXJpbmcgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnRzIEFQSSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IGdhbWVTY2VuZSA9IG5ldyBHYW1lU2NlbmUoKTtcbiAgZ2FtZVNjZW5lLmF0dGFjaEF1ZGlvKGF1ZGlvKTtcblxuICBuZXcgVUlDb250cm9sbGVyKGdhbWVTY2VuZSwgYXVkaW8pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzIzMTkxMicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtnYW1lU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3MgZ3VhcmRcbiAgcGhhc2VyR2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lLmNhbnZhcztcbiAgICBjYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9zdGF0ZSBoYW5kbGUgZm9yIGF1dG9tYXRlZCBwbGF5dGVzdHNcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGdhbWVTY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZ2FtZVNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5wYXVzZSgnR2FtZVNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnJlc3VtZSgnR2FtZVNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBnYW1lU2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBqdW1wVG9QaGFzZShwaGFzZTogR2FtZVBoYXNlKSB7XG4gICAgICBnYW1lU2NlbmUuanVtcFRvUGhhc2UocGhhc2UpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncGluX3RodWQnXG4gIHwgJ3dhdGVyX2NvbGxlY3QnXG4gIHwgJ3B1bXBfcmVtb3ZlJ1xuICB8ICdnbGFzc19jbGluaydcbiAgfCAnYm9pbF9idWJibGUnXG4gIHwgJ2ZvY3VzX2NsaWNrJ1xuICB8ICdkaXNjb3ZlcnlfY2hpbWUnXG4gIHwgJ3BhZ2VfdHVybidcbiAgfCAnZXJyb3JfYnV6eic7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtX3RoZW1lOiAnYXNzZXRzL2F1ZGlvL3ZpY3Rvcmlhbl90aGVtZS5tcDMnLFxuICBwaW5fdGh1ZDogJ2Fzc2V0cy9hdWRpby9waW5fdGh1ZC53YXYnLFxuICB3YXRlcl9jb2xsZWN0OiAnYXNzZXRzL2F1ZGlvL3dhdGVyX2NvbGxlY3Qud2F2JyxcbiAgcHVtcF9yZW1vdmU6ICdhc3NldHMvYXVkaW8vcHVtcF9yZW1vdmUud2F2JyxcbiAgZ2xhc3NfY2xpbms6ICdhc3NldHMvYXVkaW8vZ2xhc3NfY2xpbmsud2F2JyxcbiAgYm9pbF9idWJibGU6ICdhc3NldHMvYXVkaW8vYm9pbF9idWJibGUud2F2JyxcbiAgZm9jdXNfY2xpY2s6ICdhc3NldHMvYXVkaW8vZm9jdXNfY2xpY2sud2F2JyxcbiAgZGlzY292ZXJ5X2NoaW1lOiAnYXNzZXRzL2F1ZGlvL2Rpc2NvdmVyeV9jaGltZS53YXYnLFxuICBwYWdlX3R1cm46ICdhc3NldHMvYXVkaW8vcGFnZV90dXJuLndhdicsXG4gIGVycm9yX2J1eno6ICdhc3NldHMvYXVkaW8vZXJyb3JfYnV6ei53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2dlcm1fdGhlb3J5X2RldGVjdGl2ZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoVFJBQ0tTKTtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpbiBoZWFkbGVzcyBvciBhdWRpby1yZXN0cmljdGVkIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ21fdGhlbWUnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIENhc2VSZXBvcnQsXG4gIEZsYXNrU3ViU3RlcCxcbiAgR2FtZVBoYXNlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTWFwU3ViU3RlcCxcbiAgTWVudG9yTWVzc2FnZSxcbiAgTWljcm9zY29wZVN1YlN0ZXAsXG4gIFdhdGVyUHVtcERhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGNyZWF0ZUluaXRpYWxDYXNlcywgY3JlYXRlSW5pdGlhbFB1bXBzLCBNSUNST0JFX09QVElPTlMgfSBmcm9tICcuLi9kYXRhJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHRhcmdldDogJ3N0cmFpZ2h0JyB8ICdzd2FuJyB8ICdhbWJpZW50JztcbiAgdHJhcHBlZDogYm9vbGVhbjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTd2ltTWljcm9iZSB7XG4gIHg6IG51bWJlcjsgLy8gLTEuLjEgbm9ybWFsaXplZCBpbnNpZGUgbGVucyBjaXJjbGVcbiAgeTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICB0dXJuU3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJ1YmJsZVBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGZsYXNrOiAnc3RyYWlnaHQnIHwgJ3N3YW4nO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGV2ZW50c0J1cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcbiAgcHJpdmF0ZSBhdWRpbyE6IEdhbWVBdWRpbztcblxuICAvLyBHYW1lIHByb2dyZXNzaW9uIHN0YXRlXG4gIHByaXZhdGUgcGhhc2U6IEdhbWVQaGFzZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGNhc2VzOiBDYXNlUmVwb3J0W10gPSBbXTtcbiAgcHJpdmF0ZSBwdW1wczogV2F0ZXJQdW1wRGF0YVtdID0gW107XG4gIHByaXZhdGUgbWFwU3ViU3RlcDogTWFwU3ViU3RlcCA9ICdwaW5uaW5nJztcbiAgcHJpdmF0ZSBmbGFza1N1YlN0ZXA6IEZsYXNrU3ViU3RlcCA9ICdyZWFkeSc7XG4gIHByaXZhdGUgbWljcm9zY29wZVN1YlN0ZXA6IE1pY3Jvc2NvcGVTdWJTdGVwID0gJ2N1bHR1cmUnO1xuICBwcml2YXRlIGZvY3VzVmFsdWUgPSAyMjtcbiAgcHJpdmF0ZSBpbkZvY3VzID0gZmFsc2U7XG4gIHByaXZhdGUgcG9zdHVsYXRlc0NvbXBsZXRlZCA9IDE7IC8vIFN0ZXAgMSAoZm91bmQgaW4gc2ljayBwYXRpZW50cykgaXMgcHJvdmVuIGJ5IFBoYXNlIDEhXG4gIHByaXZhdGUgd3JvbmdNaWNyb2JlSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2NlbmVSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcblxuICAvLyBNYXAgbGF5b3V0IHJlY3RcbiAgcHJpdmF0ZSBzdGFnZVJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKDAsIDAsIDgwMCwgNTAwKTtcbiAgcHJpdmF0ZSBtYXBSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgwLCAwLCA2NDAsIDQyMCk7XG5cbiAgLy8gUGhhc2VyIGRpc3BsYXkgZ3JvdXBzICYgb2JqZWN0c1xuICBwcml2YXRlIGJnTWFwITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnTGFiITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG1hcExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsYWJMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbWljcm9zY29wZUxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBNYXAgb2JqZWN0c1xuICBwcml2YXRlIG1hcEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1hcE92ZXJsYXlHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdHJlZXRMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBwdW1wU3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgcHVtcExhYmVscyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4oKTtcbiAgcHJpdmF0ZSBwdW1wSGl0Wm9uZXMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU+KCk7XG4gIHByaXZhdGUgY2FzZUhpdFpvbmVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5ab25lPigpO1xuICBwcml2YXRlIG91dGJyZWFrUHVsc2VSYWRpdXMgPSAwO1xuICBwcml2YXRlIG91dGJyZWFrQWxwaGEgPSAwO1xuXG4gIC8vIExhYiBvYmplY3RzXG4gIHByaXZhdGUgbGFiR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmxhc2tTdHJhaWdodCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmbGFza1N3YW4hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZmxhc2tTdHJhaWdodExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmxhc2tTd2FuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmbGFza1N0cmFpZ2h0U3RhdHVzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmxhc2tTd2FuU3RhdHVzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYm9pbGluZ1RpbWVyID0gMDtcbiAgcHJpdmF0ZSB3YWl0aW5nVGltZXIgPSAwO1xuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIGJ1YmJsZXM6IEJ1YmJsZVBhcnRpY2xlW10gPSBbXTtcblxuICAvLyBNaWNyb3Njb3BlIG9iamVjdHNcbiAgcHJpdmF0ZSBtaWNyb0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1pY3Jvc2NvcGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVuc0xhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbWljcm9iZXM6IFN3aW1NaWNyb2JlW10gPSBbXTtcbiAgcHJpdmF0ZSBsYXN0Rm9jdXNDbGlja0J1Y2tldCA9IC0xO1xuXG4gIC8vIFJlc2l6ZSBsaXN0ZW5lciByZWYgZm9yIGNsZWFuIHRlYXJkb3duXG4gIHByaXZhdGUgYm91bmRSZXNpemU/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGF0dGFjaEF1ZGlvKGF1ZGlvOiBHYW1lQXVkaW8pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc29ob19tYXBfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NvaG9fbWFwX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2JlbmNoX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfYmVuY2hfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXRlcl9wdW1wJywgJ2Fzc2V0cy9zcHJpdGVzL3dhdGVyX3B1bXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXRlcl9wdW1wX25vaGFuZGxlJywgJ2Fzc2V0cy9zcHJpdGVzL3dhdGVyX3B1bXBfbm9oYW5kbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmbGFza19zdHJhaWdodCcsICdhc3NldHMvc3ByaXRlcy9mbGFza19zdHJhaWdodC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZsYXNrX3N0cmFpZ2h0X2Nsb3VkeScsICdhc3NldHMvc3ByaXRlcy9mbGFza19zdHJhaWdodF9jbG91ZHkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmbGFza19zd2FuJywgJ2Fzc2V0cy9zcHJpdGVzL2ZsYXNrX3N3YW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmbGFza19zd2FuX2Nsb3VkeScsICdhc3NldHMvc3ByaXRlcy9mbGFza19zd2FuX2Nsb3VkeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21pY3Jvc2NvcGUnLCAnYXNzZXRzL3Nwcml0ZXMvbWljcm9zY29wZS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0UnVuRGF0YSgpO1xuICAgIHRoaXMuYnVpbGRCYWNrZ3JvdW5kcygpO1xuICAgIHRoaXMuYnVpbGRNYXBMYXllcigpO1xuICAgIHRoaXMuYnVpbGRMYWJMYXllcigpO1xuICAgIHRoaXMuYnVpbGRNaWNyb3Njb3BlTGF5ZXIoKTtcbiAgICB0aGlzLmluaXRNaWNyb2JlcygpO1xuXG4gICAgdGhpcy5ib3VuZFJlc2l6ZSA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChzaXplLndpZHRoLCBzaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZFJlc2l6ZSkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5hcHBseVBoYXNlVmlzaWJpbGl0eSgpO1xuXG4gICAgdGhpcy5zY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdyZWFkeScpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0UnVuRGF0YSgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3RpdGxlJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmNhc2VzID0gY3JlYXRlSW5pdGlhbENhc2VzKCk7XG4gICAgdGhpcy5wdW1wcyA9IGNyZWF0ZUluaXRpYWxQdW1wcygpO1xuICAgIHRoaXMubWFwU3ViU3RlcCA9ICdwaW5uaW5nJztcbiAgICB0aGlzLmZsYXNrU3ViU3RlcCA9ICdyZWFkeSc7XG4gICAgdGhpcy5taWNyb3Njb3BlU3ViU3RlcCA9ICdjdWx0dXJlJztcbiAgICB0aGlzLmZvY3VzVmFsdWUgPSAyMjtcbiAgICB0aGlzLmluRm9jdXMgPSBmYWxzZTtcbiAgICB0aGlzLnBvc3R1bGF0ZXNDb21wbGV0ZWQgPSAxO1xuICAgIHRoaXMud3JvbmdNaWNyb2JlSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5ib2lsaW5nVGltZXIgPSAwO1xuICAgIHRoaXMud2FpdGluZ1RpbWVyID0gMDtcbiAgICB0aGlzLm91dGJyZWFrQWxwaGEgPSAwO1xuICAgIHRoaXMub3V0YnJlYWtQdWxzZVJhZGl1cyA9IDA7XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICB0aGlzLmJ1YmJsZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCYWNrZ3JvdW5kcygpOiB2b2lkIHtcbiAgICB0aGlzLmJnTWFwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NvaG9fbWFwX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmJnTGFiID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xhYl9iZW5jaF9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTWFwTGF5ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5tYXBMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLm1hcEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm1hcE92ZXJsYXlHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tYXBMYXllci5hZGQoW3RoaXMubWFwR3JhcGhpY3MsIHRoaXMubWFwT3ZlcmxheUdyYXBoaWNzXSk7XG5cbiAgICAvLyBTdHJlZXQgbGFiZWxzXG4gICAgdGhpcy5zdHJlZXRMYWJlbHMgPSBbXTtcbiAgICBjb25zdCBzdHJlZXRzOiBBcnJheTx7IHRleHQ6IHN0cmluZzsgbng6IG51bWJlcjsgbnk6IG51bWJlcjsgcm90OiBudW1iZXIgfT4gPSBbXG4gICAgICB7IHRleHQ6ICdPWEZPUkQgU1RSRUVUJywgbng6IDAuMzEsIG55OiAwLjE0LCByb3Q6IDAgfSxcbiAgICAgIHsgdGV4dDogJ0JST0FEIFNUUkVFVCcsIG54OiAwLjM0LCBueTogMC41MCwgcm90OiAtMC4wNSB9LFxuICAgICAgeyB0ZXh0OiAnUkVHRU5UIFNUUkVFVCcsIG54OiAwLjEzLCBueTogMC41Miwgcm90OiAtTWF0aC5QSSAvIDIgfSxcbiAgICAgIHsgdGV4dDogJ0NBUk5BQlkgU1QuJywgbng6IDAuMjcsIG55OiAwLjQzLCByb3Q6IC1NYXRoLlBJIC8gMiB9LFxuICAgICAgeyB0ZXh0OiAnTUFSU0hBTEwgU1QuJywgbng6IDAuMzksIG55OiAwLjY0LCByb3Q6IC1NYXRoLlBJIC8gMiB9LFxuICAgICAgeyB0ZXh0OiAnUE9MQU5EIFNULicsIG54OiAwLjQxLCBueTogMC4zMCwgcm90OiAtTWF0aC5QSSAvIDIgfSxcbiAgICAgIHsgdGV4dDogJ0xFWElOR1RPTiBTVC4nLCBueDogMC41Nywgbnk6IDAuNjQsIHJvdDogLU1hdGguUEkgLyAyIH0sXG4gICAgICB7IHRleHQ6ICdCRVJXSUNLIFNULicsIG54OiAwLjY1LCBueTogMC4zMiwgcm90OiAtTWF0aC5QSSAvIDIgfSxcbiAgICAgIHsgdGV4dDogJ0JSRVdFUiBTVFJFRVQnLCBueDogMC40OCwgbnk6IDAuODMsIHJvdDogMCB9LFxuICAgICAgeyB0ZXh0OiAnV0FSRE9VUiBTVC4nLCBueDogMC44Miwgbnk6IDAuNTAsIHJvdDogLU1hdGguUEkgLyAyIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IHMgb2Ygc3RyZWV0cykge1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBzLnRleHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzRjMzgyNCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNDYsIDIzNiwgMjE0LCAwLjcyKScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAxIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRSb3RhdGlvbihzLnJvdCk7XG4gICAgICBsYWJlbC5zZXREYXRhKCdueCcsIHMubngpO1xuICAgICAgbGFiZWwuc2V0RGF0YSgnbnknLCBzLm55KTtcbiAgICAgIHRoaXMubWFwTGF5ZXIuYWRkKGxhYmVsKTtcbiAgICAgIHRoaXMuc3RyZWV0TGFiZWxzLnB1c2gobGFiZWwpO1xuICAgIH1cblxuICAgIC8vIFdhdGVyIHB1bXBzXG4gICAgdGhpcy5wdW1wU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMucHVtcExhYmVscy5jbGVhcigpO1xuICAgIHRoaXMucHVtcEhpdFpvbmVzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBwdW1wIG9mIHRoaXMucHVtcHMpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd3YXRlcl9wdW1wJykuc2V0T3JpZ2luKDAuNSwgMS4wKTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgcHVtcC5uYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMyYTFmMTYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmNmViZDInLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgMCwgNzYsIDc2KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmhhbmRsZVB1bXBUYXAocHVtcC5pZCkpO1xuICAgICAgdGhpcy5tYXBMYXllci5hZGQoW3Nwcml0ZSwgbGFiZWwsIHpvbmVdKTtcbiAgICAgIHRoaXMucHVtcFNwcml0ZXMuc2V0KHB1bXAuaWQsIHNwcml0ZSk7XG4gICAgICB0aGlzLnB1bXBMYWJlbHMuc2V0KHB1bXAuaWQsIGxhYmVsKTtcbiAgICAgIHRoaXMucHVtcEhpdFpvbmVzLnNldChwdW1wLmlkLCB6b25lKTtcbiAgICB9XG5cbiAgICAvLyBDYXNlIHBpbiBoaXQgem9uZXNcbiAgICB0aGlzLmNhc2VIaXRab25lcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhc2VzKSB7XG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgMCwgNzIsIDcyKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmhhbmRsZUNhc2VUYXAoYy5pZCkpO1xuICAgICAgdGhpcy5tYXBMYXllci5hZGQoem9uZSk7XG4gICAgICB0aGlzLmNhc2VIaXRab25lcy5zZXQoYy5pZCwgem9uZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZExhYkxheWVyKCk6IHZvaWQge1xuICAgIHRoaXMubGFiTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5sYWJHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmZsYXNrU3RyYWlnaHQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZmxhc2tfc3RyYWlnaHQnKS5zZXRPcmlnaW4oMC41LCAxLjApO1xuICAgIHRoaXMuZmxhc2tTd2FuID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2ZsYXNrX3N3YW4nKS5zZXRPcmlnaW4oMC41LCAxLjApO1xuXG4gICAgY29uc3QgdGl0bGVTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMyYTFmMTYnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2Y3ZWNkNCcsXG4gICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDMgfSxcbiAgICB9O1xuICAgIGNvbnN0IHN0YXR1c1N0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZjhlYScsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjNWE0NjM0JyxcbiAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgIH07XG5cbiAgICB0aGlzLmZsYXNrU3RyYWlnaHRMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0ZsYXNrIEE6IE9wZW4gU3RyYWlnaHQtTmVjaycsIHRpdGxlU3R5bGUpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5mbGFza1N3YW5MYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0ZsYXNrIEI6IEN1cnZlZCBTd2FuLU5lY2snLCB0aXRsZVN0eWxlKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuZmxhc2tTdHJhaWdodFN0YXR1cyA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1N0YXR1czogVW5ib2lsZWQgQnJvdGgnLCBzdGF0dXNTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmZsYXNrU3dhblN0YXR1cyA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1N0YXR1czogVW5ib2lsZWQgQnJvdGgnLCBzdGF0dXNTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMubGFiTGF5ZXIuYWRkKFtcbiAgICAgIHRoaXMubGFiR3JhcGhpY3MsXG4gICAgICB0aGlzLmZsYXNrU3RyYWlnaHQsXG4gICAgICB0aGlzLmZsYXNrU3dhbixcbiAgICAgIHRoaXMuZmxhc2tTdHJhaWdodExhYmVsLFxuICAgICAgdGhpcy5mbGFza1N3YW5MYWJlbCxcbiAgICAgIHRoaXMuZmxhc2tTdHJhaWdodFN0YXR1cyxcbiAgICAgIHRoaXMuZmxhc2tTd2FuU3RhdHVzLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZE1pY3Jvc2NvcGVMYXllcigpOiB2b2lkIHtcbiAgICB0aGlzLm1pY3Jvc2NvcGVMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLm1pY3JvR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubWljcm9zY29wZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtaWNyb3Njb3BlJykuc2V0T3JpZ2luKDAuNSwgMS4wKTtcbiAgICB0aGlzLmxlbnNMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRXllcGllY2UgVmlldyAoNDAwXHUwMEQ3IE1hZ25pZmljYXRpb24pJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJhMWYxNicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmN2VjZDQnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLm1pY3Jvc2NvcGVMYXllci5hZGQoW3RoaXMubWljcm9zY29wZVNwcml0ZSwgdGhpcy5taWNyb0dyYXBoaWNzLCB0aGlzLmxlbnNMYWJlbF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0TWljcm9iZXMoKTogdm9pZCB7XG4gICAgdGhpcy5taWNyb2JlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTU7IGkrKykge1xuICAgICAgY29uc3QgciA9IE1hdGguc3FydCgoaSArIDAuNSkgLyAxNSkgKiAwLjcyO1xuICAgICAgY29uc3QgdGhldGEgPSBpICogMi4zOTk5NjtcbiAgICAgIHRoaXMubWljcm9iZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGguY29zKHRoZXRhKSAqIHIsXG4gICAgICAgIHk6IE1hdGguc2luKHRoZXRhKSAqIHIsXG4gICAgICAgIGFuZ2xlOiAoaSAqIDEuMTUpICUgKE1hdGguUEkgKiAyKSxcbiAgICAgICAgc3BlZWQ6IDAuMDkgKyAoaSAlIDQpICogMC4wMjUsXG4gICAgICAgIHR1cm5TcGVlZDogKChpICUgMiA9PT0gMCA/IDEgOiAtMSkgKiAoMC4zNSArIChpICUgMykgKiAwLjE1KSksXG4gICAgICAgIHBoYXNlOiBpICogMC45LFxuICAgICAgICBzY2FsZTogMC44NSArIChpICUgMykgKiAwLjE2LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBMYXlvdXQgJiBSZXNwb25zaXZlIFNpemluZ1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgbGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZHNcbiAgICBmb3IgKGNvbnN0IGJnIG9mIFt0aGlzLmJnTWFwLCB0aGlzLmJnTGFiXSkge1xuICAgICAgaWYgKCFiZykgY29udGludWU7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gYmcud2lkdGgsIGhlaWdodCAvIGJnLmhlaWdodCk7XG4gICAgICBiZy5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGhlaWdodCAvIDIpLnNldFNjYWxlKHNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBSZXNlcnZlIHNhZmUgdG9wICYgYm90dG9tIHNwYWNlIGZvciBIVUQgYW5kIGRyYXdlcnNcbiAgICBjb25zdCBpc1Nob3J0ID0gaGVpZ2h0IDwgNDYwO1xuICAgIGNvbnN0IGlzTmFycm93ID0gd2lkdGggPCA2NDA7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gaXNTaG9ydCA/IDU4IDogNzg7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICd0aXRsZSdcbiAgICAgICAgPyAyNFxuICAgICAgICA6IHRoaXMucGhhc2UgPT09ICdtaWNyb3Njb3BlJ1xuICAgICAgICA/IGlzU2hvcnRcbiAgICAgICAgICA/IDE0NVxuICAgICAgICAgIDogaXNOYXJyb3dcbiAgICAgICAgICA/IDI0OFxuICAgICAgICAgIDogMjE4XG4gICAgICAgIDogaXNTaG9ydFxuICAgICAgICA/IDExMlxuICAgICAgICA6IDE1MjtcbiAgICBjb25zdCBzaWRlTWFyZ2luID0gaXNOYXJyb3cgPyAxMiA6IDI2O1xuXG4gICAgdGhpcy5zdGFnZVJlY3Quc2V0VG8oXG4gICAgICBzaWRlTWFyZ2luLFxuICAgICAgdG9wTWFyZ2luLFxuICAgICAgTWF0aC5tYXgoMjAwLCB3aWR0aCAtIHNpZGVNYXJnaW4gKiAyKSxcbiAgICAgIE1hdGgubWF4KDE2MCwgaGVpZ2h0IC0gdG9wTWFyZ2luIC0gYm90dG9tTWFyZ2luKVxuICAgICk7XG5cbiAgICAvLyBNYXAgcmVjdGFuZ2xlIG1haW50YWlucyByZWFkYWJsZSBhc3BlY3QgcmF0aW8gaW5zaWRlIHN0YWdlUmVjdFxuICAgIGNvbnN0IG1heE1hcFcgPSBNYXRoLm1pbih0aGlzLnN0YWdlUmVjdC53aWR0aCwgOTIwKTtcbiAgICBjb25zdCBtYXhNYXBIID0gTWF0aC5taW4odGhpcy5zdGFnZVJlY3QuaGVpZ2h0LCA1NjApO1xuICAgIGNvbnN0IG1hcFcgPSBNYXRoLm1pbihtYXhNYXBXLCBtYXhNYXBIICogMS42NSk7XG4gICAgY29uc3QgbWFwSCA9IE1hdGgubWluKG1heE1hcEgsIG1hcFcgLyAxLjE1KTtcbiAgICB0aGlzLm1hcFJlY3Quc2V0VG8oXG4gICAgICB0aGlzLnN0YWdlUmVjdC5jZW50ZXJYIC0gbWFwVyAvIDIsXG4gICAgICB0aGlzLnN0YWdlUmVjdC5jZW50ZXJZIC0gbWFwSCAvIDIsXG4gICAgICBtYXBXLFxuICAgICAgbWFwSFxuICAgICk7XG5cbiAgICB0aGlzLmxheW91dE1hcEVudGl0aWVzKCk7XG4gICAgdGhpcy5sYXlvdXRMYWJFbnRpdGllcygpO1xuICAgIHRoaXMubGF5b3V0TWljcm9zY29wZUVudGl0aWVzKCk7XG4gIH1cblxuICBwcml2YXRlIG1hcFRvV29ybGQobng6IG51bWJlciwgbnk6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMubWFwUmVjdC54ICsgbnggKiB0aGlzLm1hcFJlY3Qud2lkdGgsXG4gICAgICB5OiB0aGlzLm1hcFJlY3QueSArIG55ICogdGhpcy5tYXBSZWN0LmhlaWdodCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRNYXBFbnRpdGllcygpOiB2b2lkIHtcbiAgICBjb25zdCBmb250U2l6ZSA9IHRoaXMubWFwUmVjdC53aWR0aCA8IDQ2MCA/ICcxMHB4JyA6ICcxMnB4JztcbiAgICBmb3IgKGNvbnN0IGxhYmVsIG9mIHRoaXMuc3RyZWV0TGFiZWxzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm1hcFRvV29ybGQobGFiZWwuZ2V0RGF0YSgnbngnKSwgbGFiZWwuZ2V0RGF0YSgnbnknKSk7XG4gICAgICBsYWJlbC5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpLnNldEZvbnRTaXplKGZvbnRTaXplKTtcbiAgICB9XG5cbiAgICBjb25zdCBiYXNlUHVtcEggPSBNYXRoLm1heCg0MiwgTWF0aC5taW4oNjgsIHRoaXMubWFwUmVjdC5oZWlnaHQgKiAwLjE0NSkpO1xuICAgIGZvciAoY29uc3QgcHVtcCBvZiB0aGlzLnB1bXBzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm1hcFRvV29ybGQocHVtcC5ueCwgcHVtcC5ueSk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLnB1bXBTcHJpdGVzLmdldChwdW1wLmlkKTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5wdW1wTGFiZWxzLmdldChwdW1wLmlkKTtcbiAgICAgIGNvbnN0IHpvbmUgPSB0aGlzLnB1bXBIaXRab25lcy5nZXQocHVtcC5pZCk7XG4gICAgICBpZiAoc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkgKyA4KTtcbiAgICAgICAgaWYgKHB1bXAuaGFuZGxlUmVtb3ZlZCkge1xuICAgICAgICAgIHNwcml0ZS5zZXRUZXh0dXJlKCd3YXRlcl9wdW1wX25vaGFuZGxlJyk7XG4gICAgICAgICAgLy8gTWF0Y2ggb3BhcXVlIGJvZHkgaGVpZ2h0ICgyNDYgdnMgMjY3KVxuICAgICAgICAgIHNwcml0ZS5zZXRTY2FsZSgoYmFzZVB1bXBIIC8gMjQ2KSAqICgyNDYgLyAyNjcpKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzcHJpdGUuc2V0VGV4dHVyZSgnd2F0ZXJfcHVtcCcpO1xuICAgICAgICAgIHNwcml0ZS5zZXRTY2FsZShiYXNlUHVtcEggLyAyNDYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAobGFiZWwpIHtcbiAgICAgICAgbGFiZWwuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55ICsgMTEpLnNldEZvbnRTaXplKHRoaXMubWFwUmVjdC53aWR0aCA8IDQ2MCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgICB9XG4gICAgICBpZiAoem9uZSkge1xuICAgICAgICB6b25lLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSAtIGJhc2VQdW1wSCAqIDAuMzUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhc2VzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm1hcFRvV29ybGQoYy5ueCwgYy5ueSk7XG4gICAgICBjb25zdCB6b25lID0gdGhpcy5jYXNlSGl0Wm9uZXMuZ2V0KGMuaWQpO1xuICAgICAgaWYgKHpvbmUpIHtcbiAgICAgICAgem9uZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZHJhd1N0YXRpY1NvaG9NYXAoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXRpY1NvaG9NYXAoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMubWFwR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHsgeCwgeSwgd2lkdGg6IHcsIGhlaWdodDogaCB9ID0gdGhpcy5tYXBSZWN0O1xuXG4gICAgLy8gUGFyY2htZW50IG1hcCBmcmFtZSBwbGF0ZVxuICAgIGcuZmlsbFN0eWxlKDB4ZjVlYmQ1LCAwLjg2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4IC0gMTAsIHkgLSAxMCwgdyArIDIwLCBoICsgMjAsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDhiNjIyMCwgMC45NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gMTAsIHkgLSAxMCwgdyArIDIwLCBoICsgMjAsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgxLCAweDVjNDIyOCwgMC40NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gNCwgeSAtIDQsIHcgKyA4LCBoICsgOCwgNik7XG5cbiAgICAvLyBTdWJ0bGUgY2l0eSBibG9jayBoYXRjaGluZyByZWN0YW5nbGVzXG4gICAgY29uc3QgYmxvY2tzID0gW1xuICAgICAgWzAuMTYsIDAuMjAsIDAuMDgsIDAuMTZdLFxuICAgICAgWzAuMjksIDAuMjAsIDAuMDksIDAuMTZdLFxuICAgICAgWzAuNDQsIDAuMjAsIDAuMTIsIDAuMTZdLFxuICAgICAgWzAuNjAsIDAuMjAsIDAuMTQsIDAuMTZdLFxuICAgICAgWzAuMTYsIDAuNDAsIDAuMDgsIDAuMThdLFxuICAgICAgWzAuMjksIDAuNDAsIDAuMDgsIDAuMThdLFxuICAgICAgWzAuNDMsIDAuNTQsIDAuMTEsIDAuMThdLFxuICAgICAgWzAuNjAsIDAuNTUsIDAuMTUsIDAuMTddLFxuICAgICAgWzAuMTgsIDAuNjQsIDAuMTYsIDAuMTNdLFxuICAgICAgWzAuNDMsIDAuNzQsIDAuMjgsIDAuMDZdLFxuICAgIF07XG4gICAgZy5maWxsU3R5bGUoMHhkY2M5YTQsIDAuNjUpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4OGQ3MjUwLCAwLjU1KTtcbiAgICBmb3IgKGNvbnN0IFtieCwgYnksIGJ3LCBiaF0gb2YgYmxvY2tzKSB7XG4gICAgICBnLmZpbGxSZWN0KHggKyBieCAqIHcsIHkgKyBieSAqIGgsIGJ3ICogdywgYmggKiBoKTtcbiAgICAgIGcuc3Ryb2tlUmVjdCh4ICsgYnggKiB3LCB5ICsgYnkgKiBoLCBidyAqIHcsIGJoICogaCk7XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IEJyb2FkIFN0cmVldCBCcmV3ZXJ5IGJsb2NrIChDb250cm9sIGNsdWUhKVxuICAgIGcuZmlsbFN0eWxlKDB4YzZkOGQ0LCAwLjc1KTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MmQ2ZjdhLCAwLjgpO1xuICAgIGcuZmlsbFJlY3QoeCArIDAuNjQgKiB3LCB5ICsgMC40NyAqIGgsIDAuMTAgKiB3LCAwLjEwICogaCk7XG4gICAgZy5zdHJva2VSZWN0KHggKyAwLjY0ICogdywgeSArIDAuNDcgKiBoLCAwLjEwICogdywgMC4xMCAqIGgpO1xuXG4gICAgLy8gQ3Jpc3AgVmljdG9yaWFuIGluayBzdHJlZXQgbGluZXNcbiAgICBjb25zdCBkcmF3U3RyZWV0ID0gKHgxOiBudW1iZXIsIHkxOiBudW1iZXIsIHgyOiBudW1iZXIsIHkyOiBudW1iZXIsIHRoaWNrbmVzczogbnVtYmVyKSA9PiB7XG4gICAgICBnLmxpbmVTdHlsZSh0aGlja25lc3MgKyAyLCAweDVjNDQyYywgMC42KTtcbiAgICAgIGcubGluZUJldHdlZW4oeCArIHgxICogdywgeSArIHkxICogaCwgeCArIHgyICogdywgeSArIHkyICogaCk7XG4gICAgICBnLmxpbmVTdHlsZSh0aGlja25lc3MsIDB4ZmJmNGU0LCAwLjk1KTtcbiAgICAgIGcubGluZUJldHdlZW4oeCArIHgxICogdywgeSArIHkxICogaCwgeCArIHgyICogdywgeSArIHkyICogaCk7XG4gICAgfTtcblxuICAgIC8vIEhvcml6b250YWwgLyBzbGlnaHRseSBhbmdsZWQgU29obyBzdHJlZXRzXG4gICAgZHJhd1N0cmVldCgwLjA2LCAwLjE1LCAwLjk0LCAwLjE0LCAxMCk7IC8vIE94Zm9yZCBTdFxuICAgIGRyYXdTdHJlZXQoMC4xNCwgMC4zNywgMC44NCwgMC4zNiwgNik7ICAvLyBOb2VsIC8gR3JlYXQgTWFybGJvcm91Z2hcbiAgICBkcmF3U3RyZWV0KDAuMjQsIDAuNTEsIDAuODAsIDAuNDYsIDkpOyAgLy8gQnJvYWQgU3QgKGhlcm8gc3RyZWV0ISlcbiAgICBkcmF3U3RyZWV0KDAuMTYsIDAuNjgsIDAuODIsIDAuNjYsIDYpOyAgLy8gU2lsdmVyIC8gQmVhayBTdFxuICAgIGRyYXdTdHJlZXQoMC4xNCwgMC44MywgMC44NiwgMC44MiwgOCk7ICAvLyBCcmV3ZXIgU3RcblxuICAgIC8vIFZlcnRpY2FsIHN0cmVldHNcbiAgICBkcmF3U3RyZWV0KDAuMTMsIDAuMTQsIDAuMTUsIDAuODgsIDEwKTsgLy8gUmVnZW50IFN0XG4gICAgZHJhd1N0cmVldCgwLjI3LCAwLjE2LCAwLjI3LCAwLjgyLCA2KTsgIC8vIENhcm5hYnkgU3RcbiAgICBkcmF3U3RyZWV0KDAuMzksIDAuMzYsIDAuMzksIDAuODIsIDYpOyAgLy8gTWFyc2hhbGwgU3RcbiAgICBkcmF3U3RyZWV0KDAuNDEsIDAuMTUsIDAuNDEsIDAuNTAsIDYpOyAgLy8gUG9sYW5kIFN0XG4gICAgZHJhd1N0cmVldCgwLjU3LCAwLjQ4LCAwLjU3LCAwLjgyLCA2KTsgIC8vIExleGluZ3RvbiBTdFxuICAgIGRyYXdTdHJlZXQoMC42NSwgMC4xNSwgMC42NSwgMC42NywgNyk7ICAvLyBCZXJ3aWNrIFN0XG4gICAgZHJhd1N0cmVldCgwLjgyLCAwLjE0LCAwLjgyLCAwLjg2LCA4KTsgIC8vIFdhcmRvdXIgU3RcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0TGFiRW50aXRpZXMoKTogdm9pZCB7XG4gICAgY29uc3QgeyBjZW50ZXJYLCBjZW50ZXJZLCB3aWR0aDogdywgaGVpZ2h0OiBoIH0gPSB0aGlzLnN0YWdlUmVjdDtcbiAgICBjb25zdCBiZW5jaFkgPSBjZW50ZXJZICsgaCAqIDAuMzY7XG4gICAgY29uc3Qgc3ByZWFkID0gTWF0aC5taW4odyAqIDAuMjYsIDIxMCk7XG4gICAgY29uc3QgbGVmdFggPSBjZW50ZXJYIC0gc3ByZWFkO1xuICAgIGNvbnN0IHJpZ2h0WCA9IGNlbnRlclggKyBzcHJlYWQ7XG4gICAgY29uc3QgZmxhc2tEaXNwbGF5SCA9IE1hdGgubWF4KDEwNSwgTWF0aC5taW4oMTg1LCBoICogMC41MikpO1xuXG4gICAgLy8gU3RyYWlnaHQgZmxhc2sgKGJvZHkgaGVpZ2h0IDI0OClcbiAgICBjb25zdCBzdHJhaWdodFNjYWxlID0gZmxhc2tEaXNwbGF5SCAvIDI0ODtcbiAgICB0aGlzLmZsYXNrU3RyYWlnaHQuc2V0UG9zaXRpb24obGVmdFgsIGJlbmNoWSAtIDI0KS5zZXRTY2FsZShzdHJhaWdodFNjYWxlKTtcbiAgICBpZiAodGhpcy5mbGFza1N1YlN0ZXAgPT09ICd3YWl0ZWQnIHx8IHRoaXMuZmxhc2tTdWJTdGVwID09PSAnc25hcHBlZCcpIHtcbiAgICAgIHRoaXMuZmxhc2tTdHJhaWdodC5zZXRUZXh0dXJlKCdmbGFza19zdHJhaWdodF9jbG91ZHknKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mbGFza1N0cmFpZ2h0LnNldFRleHR1cmUoJ2ZsYXNrX3N0cmFpZ2h0Jyk7XG4gICAgfVxuXG4gICAgLy8gU3dhbiBmbGFzayAoYm9keSBoZWlnaHQgMTk4LCBjbG91ZHkgYnJva2VuIHZhcmlhbnQgYm9keSBoZWlnaHQgMjcxKVxuICAgIGNvbnN0IHN3YW5CYXNlU2NhbGUgPSBmbGFza0Rpc3BsYXlIIC8gMjM1O1xuICAgIHRoaXMuZmxhc2tTd2FuLnNldFBvc2l0aW9uKHJpZ2h0WCwgYmVuY2hZIC0gMjQpO1xuICAgIGlmICh0aGlzLmZsYXNrU3ViU3RlcCA9PT0gJ3NuYXBwZWQnKSB7XG4gICAgICB0aGlzLmZsYXNrU3dhbi5zZXRUZXh0dXJlKCdmbGFza19zd2FuX2Nsb3VkeScpLnNldFNjYWxlKHN3YW5CYXNlU2NhbGUgKiAoMTk4IC8gMjcxKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmxhc2tTd2FuLnNldFRleHR1cmUoJ2ZsYXNrX3N3YW4nKS5zZXRTY2FsZShzd2FuQmFzZVNjYWxlKTtcbiAgICB9XG5cbiAgICBjb25zdCBsYWJlbFRvcFkgPSBiZW5jaFkgLSBmbGFza0Rpc3BsYXlIIC0gNDY7XG4gICAgY29uc3QgZm9udFNpemUgPSB3IDwgNTAwID8gJzEycHgnIDogJzE1cHgnO1xuICAgIHRoaXMuZmxhc2tTdHJhaWdodExhYmVsLnNldFBvc2l0aW9uKGxlZnRYLCBNYXRoLm1heCh0aGlzLnN0YWdlUmVjdC50b3AgKyAxNiwgbGFiZWxUb3BZKSkuc2V0Rm9udFNpemUoZm9udFNpemUpO1xuICAgIHRoaXMuZmxhc2tTd2FuTGFiZWwuc2V0UG9zaXRpb24ocmlnaHRYLCBNYXRoLm1heCh0aGlzLnN0YWdlUmVjdC50b3AgKyAxNiwgbGFiZWxUb3BZKSkuc2V0Rm9udFNpemUoZm9udFNpemUpO1xuXG4gICAgdGhpcy5mbGFza1N0cmFpZ2h0U3RhdHVzLnNldFBvc2l0aW9uKGxlZnRYLCBiZW5jaFkgKyAxNCkuc2V0Rm9udFNpemUodyA8IDUwMCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG4gICAgdGhpcy5mbGFza1N3YW5TdGF0dXMuc2V0UG9zaXRpb24ocmlnaHRYLCBiZW5jaFkgKyAxNCkuc2V0Rm9udFNpemUodyA8IDUwMCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG4gICAgdGhpcy51cGRhdGVMYWJTdGF0dXNCYWRnZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGFiU3RhdHVzQmFkZ2VzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZsYXNrU3ViU3RlcCA9PT0gJ3JlYWR5Jykge1xuICAgICAgdGhpcy5mbGFza1N0cmFpZ2h0U3RhdHVzLnNldFRleHQoJ1VuYm9pbGVkIEJyb3RoJykuc2V0QmFja2dyb3VuZENvbG9yKCcjNWE0NjM0Jyk7XG4gICAgICB0aGlzLmZsYXNrU3dhblN0YXR1cy5zZXRUZXh0KCdVbmJvaWxlZCBCcm90aCcpLnNldEJhY2tncm91bmRDb2xvcignIzVhNDYzNCcpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5mbGFza1N1YlN0ZXAgPT09ICdib2lsZWQnKSB7XG4gICAgICB0aGlzLmZsYXNrU3RyYWlnaHRTdGF0dXMuc2V0VGV4dCgnU3RlcmlsZSAoQm9pbGVkISknKS5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMyZDZmN2EnKTtcbiAgICAgIHRoaXMuZmxhc2tTd2FuU3RhdHVzLnNldFRleHQoJ1N0ZXJpbGUgKEJvaWxlZCEpJykuc2V0QmFja2dyb3VuZENvbG9yKCcjMmQ2ZjdhJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmZsYXNrU3ViU3RlcCA9PT0gJ3dhaXRlZCcpIHtcbiAgICAgIHRoaXMuZmxhc2tTdHJhaWdodFN0YXR1cy5zZXRUZXh0KCdDbG91ZHkhIE1pY3JvYmVzIEdyZXcnKS5zZXRCYWNrZ3JvdW5kQ29sb3IoJyNhNjJiMmInKTtcbiAgICAgIHRoaXMuZmxhc2tTd2FuU3RhdHVzLnNldFRleHQoJ1N0aWxsIENsZWFyICYgU3RlcmlsZSEnKS5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMzZDZiNDcnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZmxhc2tTdWJTdGVwID09PSAnc25hcHBlZCcpIHtcbiAgICAgIHRoaXMuZmxhc2tTdHJhaWdodFN0YXR1cy5zZXRUZXh0KCdDbG91ZHkhIE1pY3JvYmVzIEdyZXcnKS5zZXRCYWNrZ3JvdW5kQ29sb3IoJyNhNjJiMmInKTtcbiAgICAgIHRoaXMuZmxhc2tTd2FuU3RhdHVzLnNldFRleHQoJ05vdyBDbG91ZHkhIFByb29mIENvbXBsZXRlJykuc2V0QmFja2dyb3VuZENvbG9yKCcjYTYyYjJiJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRMZW5zTWV0cmljcygpOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IHI6IG51bWJlciB9IHtcbiAgICBjb25zdCB7IGNlbnRlclgsIGNlbnRlclksIHdpZHRoOiB3LCBoZWlnaHQ6IGggfSA9IHRoaXMuc3RhZ2VSZWN0O1xuICAgIGNvbnN0IGlzTmFycm93ID0gdyA8IDUyMDtcbiAgICBjb25zdCByID0gTWF0aC5tYXgoNjYsIE1hdGgubWluKDEzMiwgTWF0aC5taW4odyAqIChpc05hcnJvdyA/IDAuMzQgOiAwLjIyKSwgaCAqIDAuNDIpKSk7XG4gICAgY29uc3QgY3ggPSBpc05hcnJvdyA/IGNlbnRlclggOiBjZW50ZXJYICsgdyAqIDAuMTQ7XG4gICAgY29uc3QgY3kgPSBjZW50ZXJZICsgNjtcbiAgICByZXR1cm4geyBjeCwgY3ksIHIgfTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0TWljcm9zY29wZUVudGl0aWVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgY2VudGVyWCwgY2VudGVyWSwgd2lkdGg6IHcsIGhlaWdodDogaCB9ID0gdGhpcy5zdGFnZVJlY3Q7XG4gICAgY29uc3QgaXNOYXJyb3cgPSB3IDwgNTIwO1xuICAgIGNvbnN0IHsgY3gsIGN5LCByIH0gPSB0aGlzLmdldExlbnNNZXRyaWNzKCk7XG5cbiAgICBpZiAoaXNOYXJyb3cpIHtcbiAgICAgIHRoaXMubWljcm9zY29wZVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5taWNyb3Njb3BlU3ByaXRlLnNldFZpc2libGUodGhpcy5waGFzZSA9PT0gJ21pY3Jvc2NvcGUnKTtcbiAgICAgIGNvbnN0IG1pY3JvSCA9IE1hdGgubWF4KDEzMCwgTWF0aC5taW4oMjQ1LCBoICogMC44MCkpO1xuICAgICAgY29uc3QgYmVuY2hUb3BZID0gTWF0aC5taW4odGhpcy5zY2FsZS5oZWlnaHQgKiAwLjcyLCBjZW50ZXJZICsgaCAqIDAuNTQpO1xuICAgICAgdGhpcy5taWNyb3Njb3BlU3ByaXRlXG4gICAgICAgIC5zZXRQb3NpdGlvbihjZW50ZXJYIC0gdyAqIDAuMjQsIGJlbmNoVG9wWSlcbiAgICAgICAgLnNldFNjYWxlKG1pY3JvSCAvIDI0Nik7XG4gICAgfVxuXG4gICAgdGhpcy5sZW5zTGFiZWwuc2V0UG9zaXRpb24oY3gsIGN5IC0gciAtIDE4KS5zZXRGb250U2l6ZSh3IDwgNTAwID8gJzEycHgnIDogJzE0cHgnKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVXBkYXRlIExvb3AgJiBWaXN1YWwgQW5pbWF0aW9uc1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBTdWJ0bGUgYnJlYXRoaW5nIG1vdGlvbiBvbiB0aGUgbGl2ZSBWaWN0b3JpYW4gbWFwIGJlaGluZCB0aGUgdGl0bGUgY2FyZFxuICAgICAgY29uc3QgYmFzZVNjYWxlID0gTWF0aC5tYXgodGhpcy5zY2FsZS53aWR0aCAvIHRoaXMuYmdNYXAud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0IC8gdGhpcy5iZ01hcC5oZWlnaHQpO1xuICAgICAgdGhpcy5iZ01hcC5zZXRTY2FsZShiYXNlU2NhbGUgKiAoMS4wMyArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAwLjM1KSAqIDAuMDEyKSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdtYXAnKSB7XG4gICAgICB0aGlzLnJlbmRlck1hcE92ZXJsYXkoZHQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2ZsYXNrJykge1xuICAgICAgdGhpcy5yZW5kZXJMYWJFZmZlY3RzKGR0KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdtaWNyb3Njb3BlJykge1xuICAgICAgdGhpcy5yZW5kZXJNaWNyb3Njb3BlVmlldyhkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNYXBPdmVybGF5KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5tYXBPdmVybGF5R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgYnJvYWRQdW1wID0gdGhpcy5wdW1wcy5maW5kKChwKSA9PiBwLmlkID09PSAncHVtcF9icm9hZCcpO1xuICAgIGNvbnN0IGJyb2FkUG9zID0gYnJvYWRQdW1wID8gdGhpcy5tYXBUb1dvcmxkKGJyb2FkUHVtcC5ueCwgYnJvYWRQdW1wLm55KSA6IHsgeDogMCwgeTogMCB9O1xuXG4gICAgLy8gT3V0YnJlYWsgY2x1c3RlciByaW5nIG9uY2UgYWxsIGNhc2VzIHBpbm5lZCAoc2hyaW5rcyBhd2F5IHdoZW4gaGFuZGxlIGlzIHJlbW92ZWQhKVxuICAgIGNvbnN0IHRhcmdldEFscGhhID1cbiAgICAgIHRoaXMubWFwU3ViU3RlcCA9PT0gJ3NhbXBsaW5nJyB8fCB0aGlzLm1hcFN1YlN0ZXAgPT09ICdoYW5kbGUnXG4gICAgICAgID8gMC4yNlxuICAgICAgICA6IHRoaXMubWFwU3ViU3RlcCA9PT0gJ2NvbXBsZXRlJ1xuICAgICAgICA/IDBcbiAgICAgICAgOiAwO1xuICAgIHRoaXMub3V0YnJlYWtBbHBoYSA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLm91dGJyZWFrQWxwaGEsIHRhcmdldEFscGhhLCBNYXRoLm1pbigxLCBkdCAqIDQpKTtcbiAgICBjb25zdCBtYXhSID0gTWF0aC5taW4odGhpcy5tYXBSZWN0LndpZHRoLCB0aGlzLm1hcFJlY3QuaGVpZ2h0KSAqIDAuMjg7XG4gICAgY29uc3QgdGFyZ2V0UiA9IHRoaXMubWFwU3ViU3RlcCA9PT0gJ2NvbXBsZXRlJyA/IDYgOiBtYXhSO1xuICAgIHRoaXMub3V0YnJlYWtQdWxzZVJhZGl1cyA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLm91dGJyZWFrUHVsc2VSYWRpdXMsIHRhcmdldFIsIE1hdGgubWluKDEsIGR0ICogMy41KSk7XG5cbiAgICBpZiAodGhpcy5vdXRicmVha0FscGhhID4gMC4wMSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDMpICogMC4wNDtcbiAgICAgIGcuZmlsbFN0eWxlKDB4YjgyODI4LCB0aGlzLm91dGJyZWFrQWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGJyb2FkUG9zLngsIGJyb2FkUG9zLnksIHRoaXMub3V0YnJlYWtQdWxzZVJhZGl1cyAqIHB1bHNlKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhhNjJiMmIsIE1hdGgubWluKDAuODUsIHRoaXMub3V0YnJlYWtBbHBoYSAqIDIuNSkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoYnJvYWRQb3MueCwgYnJvYWRQb3MueSwgdGhpcy5vdXRicmVha1B1bHNlUmFkaXVzICogcHVsc2UpO1xuICAgIH1cblxuICAgIC8vIERyYXcgcGlubmVkIGNhc2UgbWFya2Vyc1xuICAgIGNvbnN0IGFjdGl2ZUNhc2UgPSB0aGlzLmdldEFjdGl2ZUNhc2UoKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jYXNlcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5tYXBUb1dvcmxkKGMubngsIGMubnkpO1xuICAgICAgaWYgKGMucGlubmVkKSB7XG4gICAgICAgIGlmIChjLmlzQ29udHJvbCkge1xuICAgICAgICAgIC8vIFRlYWwgc2hpZWxkIHBpbiBmb3IgQnJld2VyeSAwLWNhc2UgY29udHJvbCBjbHVlXG4gICAgICAgICAgZy5maWxsU3R5bGUoMHgyZDZmN2EsIDAuOTUpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDEyKTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGY4ZWVkOSwgMSk7XG4gICAgICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCAxMik7XG4gICAgICAgICAgLy8gTWluaSB3aGl0ZSAnMCcgcmluZyBpbnNpZGVcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMSk7XG4gICAgICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCA1KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBDbHVzdGVyIG9mIGNyaW1zb24gb3V0YnJlYWsgZG90cyBwcm9wb3J0aW9uYWwgdG8gY2FzZXNcbiAgICAgICAgICBjb25zdCBjb3VudCA9IGMuY2FzZXM7XG4gICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBhbmdsZSA9IChpIC8gY291bnQpICogTWF0aC5QSSAqIDIgKyAwLjQ7XG4gICAgICAgICAgICBjb25zdCBkaXN0ID0gY291bnQgPiAxID8gOCA6IDA7XG4gICAgICAgICAgICBjb25zdCBkeCA9IE1hdGguY29zKGFuZ2xlKSAqIGRpc3Q7XG4gICAgICAgICAgICBjb25zdCBkeSA9IE1hdGguc2luKGFuZ2xlKSAqIGRpc3Q7XG4gICAgICAgICAgICBnLmZpbGxTdHlsZSgweDJhMWYxNiwgMC4zNSk7XG4gICAgICAgICAgICBnLmZpbGxDaXJjbGUocG9zLnggKyBkeCArIDEsIHBvcy55ICsgZHkgKyAyLCA2KTtcbiAgICAgICAgICAgIGcuZmlsbFN0eWxlKDB4YjUyNDI0LCAxKTtcbiAgICAgICAgICAgIGcuZmlsbENpcmNsZShwb3MueCArIGR4LCBwb3MueSArIGR5LCA2KTtcbiAgICAgICAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZmY1ZTAsIDAuOSk7XG4gICAgICAgICAgICBnLnN0cm9rZUNpcmNsZShwb3MueCArIGR4LCBwb3MueSArIGR5LCA2KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5tYXBTdWJTdGVwID09PSAncGlubmluZycgJiYgYWN0aXZlQ2FzZSAmJiBhY3RpdmVDYXNlLmlkID09PSBjLmlkKSB7XG4gICAgICAgIC8vIFB1bHNpbmcgYnJhc3MtYW5kLWNyaW1zb24gdGFyZ2V0IHJpbmcgZm9yIGN1cnJlbnQgY2FzZSBjYXJkXG4gICAgICAgIGNvbnN0IHB1bHNlID0gMTQgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNS4yKSAqIDU7XG4gICAgICAgIGcuZmlsbFN0eWxlKGMuaXNDb250cm9sID8gMHgyZDZmN2EgOiAweGI1MjQyNCwgMC4yMik7XG4gICAgICAgIGcuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIHB1bHNlICsgNik7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIGMuaXNDb250cm9sID8gMHgyZDZmN2EgOiAweGI1MjQyNCwgMC45NSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcHVsc2UpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGY4ZWVkOSwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDYpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDJhMWYxNiwgMSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IHB1bXBzIGR1cmluZyBzYW1wbGluZyBvciBoYW5kbGUgcmVtb3ZhbFxuICAgIGZvciAoY29uc3QgcHVtcCBvZiB0aGlzLnB1bXBzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm1hcFRvV29ybGQocHVtcC5ueCwgcHVtcC5ueSk7XG4gICAgICBpZiAodGhpcy5tYXBTdWJTdGVwID09PSAnc2FtcGxpbmcnICYmICFwdW1wLnNhbXBsZWQpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAyMiArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0LjUpICogNDtcbiAgICAgICAgZy5saW5lU3R5bGUoMywgcHVtcC5jb250YW1pbmF0ZWQgPyAweGI1MjQyNCA6IDB4MmQ2ZjdhLCAwLjg1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55IC0gMjAsIHB1bHNlKTtcbiAgICAgIH0gZWxzZSBpZiAocHVtcC5zYW1wbGVkICYmICFwdW1wLmhhbmRsZVJlbW92ZWQpIHtcbiAgICAgICAgZy5maWxsU3R5bGUocHVtcC5jb250YW1pbmF0ZWQgPyAweGE2MmIyYiA6IDB4M2Q2YjQ3LCAwLjk1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHBvcy54ICsgMjIsIHBvcy55IC0gMzgsIDEwKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDEpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShwb3MueCArIDIyLCBwb3MueSAtIDM4LCAxMCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLm1hcFN1YlN0ZXAgPT09ICdoYW5kbGUnICYmIHB1bXAuY29udGFtaW5hdGVkICYmICFwdW1wLmhhbmRsZVJlbW92ZWQpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAyOCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA2KSAqIDY7XG4gICAgICAgIGcubGluZVN0eWxlKDQsIDB4ZDY0NTQ1LCAwLjk1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55IC0gMjAsIHB1bHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxhYkVmZmVjdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmxhYkdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGxlZnRYID0gdGhpcy5mbGFza1N0cmFpZ2h0Lng7XG4gICAgY29uc3QgcmlnaHRYID0gdGhpcy5mbGFza1N3YW4ueDtcbiAgICBjb25zdCBiZW5jaFkgPSB0aGlzLmZsYXNrU3RyYWlnaHQueSArIDI0O1xuXG4gICAgLy8gQnJhc3Mgc3Bpcml0IGJ1cm5lciBzdGFuZHMgdW5kZXIgYm90aCBmbGFza3NcbiAgICBmb3IgKGNvbnN0IGJ4IG9mIFtsZWZ0WCwgcmlnaHRYXSkge1xuICAgICAgZy5maWxsU3R5bGUoMHg0YTM0MjAsIDAuOSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChieCAtIDM0LCBiZW5jaFkgLSAyMiwgNjgsIDEwLCA0KTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4YjU4MzI4LCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYnggLSAzNCwgYmVuY2hZIC0gMjIsIDY4LCAxMCwgNCk7XG4gICAgICAvLyBTdGFuZCBsZWdzXG4gICAgICBnLmxpbmVTdHlsZSg0LCAweDNhMmExYywgMSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGJ4IC0gMjQsIGJlbmNoWSAtIDEyLCBieCAtIDMwLCBiZW5jaFkgKyAyKTtcbiAgICAgIGcubGluZUJldHdlZW4oYnggKyAyNCwgYmVuY2hZIC0gMTIsIGJ4ICsgMzAsIGJlbmNoWSArIDIpO1xuICAgICAgLy8gU3Bpcml0IGxhbXAgYmFzZVxuICAgICAgZy5maWxsU3R5bGUoMHhiNTgzMjgsIDAuOTUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYnggLSAxNiwgYmVuY2hZIC0gMTAsIDMyLCAxMiwgNCk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIGJ1cm5lciBmbGFtZXMgKyBib2lsaW5nIGJ1YmJsZXNcbiAgICBpZiAodGhpcy5ib2lsaW5nVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmJvaWxpbmdUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYm9pbGluZ1RpbWVyIC0gZHQpO1xuICAgICAgZm9yIChjb25zdCBieCBvZiBbbGVmdFgsIHJpZ2h0WF0pIHtcbiAgICAgICAgY29uc3QgZmxpY2tlciA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyOCArIGJ4KSAqIDM7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmY4YzI0LCAwLjkpO1xuICAgICAgICBnLmZpbGxFbGxpcHNlKGJ4LCBiZW5jaFkgLSAxNiwgMTYsIDE4ICsgZmxpY2tlcik7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlMDdkLCAwLjk1KTtcbiAgICAgICAgZy5maWxsRWxsaXBzZShieCwgYmVuY2hZIC0gMTUsIDgsIDExICsgZmxpY2tlciAqIDAuNSk7XG4gICAgICB9XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNDUpIHtcbiAgICAgICAgZm9yIChjb25zdCBmbGFzayBvZiBbJ3N0cmFpZ2h0JywgJ3N3YW4nXSBhcyBjb25zdCkge1xuICAgICAgICAgIGNvbnN0IGZ4ID0gZmxhc2sgPT09ICdzdHJhaWdodCcgPyBsZWZ0WCA6IHJpZ2h0WDtcbiAgICAgICAgICB0aGlzLmJ1YmJsZXMucHVzaCh7XG4gICAgICAgICAgICB4OiBmeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ0LFxuICAgICAgICAgICAgeTogYmVuY2hZIC0gNDAsXG4gICAgICAgICAgICB2eTogMzggKyBNYXRoLnJhbmRvbSgpICogMjgsXG4gICAgICAgICAgICByOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjcgKyBNYXRoLnJhbmRvbSgpICogMC40LFxuICAgICAgICAgICAgZmxhc2ssXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgJiBkcmF3IGJvaWxpbmcgYnViYmxlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1YmJsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJ1YmJsZXNbaV07XG4gICAgICBiLmxpZmUgKz0gZHQ7XG4gICAgICBiLnkgLT0gYi52eSAqIGR0O1xuICAgICAgaWYgKGIubGlmZSA+PSBiLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5idWJibGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBiLmxpZmUgLyBiLm1heExpZmU7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmZmOGUyLCBhbHBoYSAqIDAuODUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoYi54LCBiLnksIGIucik7XG4gICAgfVxuXG4gICAgLy8gQWlyYm9ybmUgZHVzdCBtb3RlcyAoZHVyaW5nIHdhaXQgLyBzbmFwcGVkIHN0YXRlcylcbiAgICBpZiAodGhpcy5mbGFza1N1YlN0ZXAgPT09ICd3YWl0ZWQnIHx8IHRoaXMuZmxhc2tTdWJTdGVwID09PSAnc25hcHBlZCcpIHtcbiAgICAgIGlmICh0aGlzLndhaXRpbmdUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy53YWl0aW5nVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLndhaXRpbmdUaW1lciAtIGR0KTtcbiAgICAgIH1cbiAgICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgICBpZiAoIW0udHJhcHBlZCkge1xuICAgICAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICAgICAgbS55ICs9IG0udnkgKiBkdDtcblxuICAgICAgICAgIC8vIFRhcmdldCBzdHJhaWdodCBmbGFzayBvcGVuaW5nIC0+IGZhbGxzIGludG8gYnJvdGhcbiAgICAgICAgICBpZiAobS50YXJnZXQgPT09ICdzdHJhaWdodCcgJiYgbS55ID4gdGhpcy5mbGFza1N0cmFpZ2h0LnkgLSAzNCkge1xuICAgICAgICAgICAgbS55ID0gdGhpcy5mbGFza1N0cmFpZ2h0LnkgLSAxNjUgLSBNYXRoLnJhbmRvbSgpICogNDU7XG4gICAgICAgICAgICBtLnggPSBsZWZ0WCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0O1xuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBUYXJnZXQgc3dhbiBmbGFzayAtPiBnZXRzIGNhdWdodCBpbiB0aGUgVS10cmFwIHVubGVzcyBzbmFwcGVkIVxuICAgICAgICAgIGlmIChtLnRhcmdldCA9PT0gJ3N3YW4nKSB7XG4gICAgICAgICAgICBpZiAodGhpcy5mbGFza1N1YlN0ZXAgPT09ICd3YWl0ZWQnKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHRyYXBYID0gcmlnaHRYICsgdGhpcy5mbGFza1N3YW4uZGlzcGxheVdpZHRoICogMC4yNTtcbiAgICAgICAgICAgICAgY29uc3QgdHJhcFkgPSB0aGlzLmZsYXNrU3dhbi55IC0gdGhpcy5mbGFza1N3YW4uZGlzcGxheUhlaWdodCAqIDAuNTI7XG4gICAgICAgICAgICAgIGNvbnN0IGR4ID0gdHJhcFggLSBtLng7XG4gICAgICAgICAgICAgIGNvbnN0IGR5ID0gdHJhcFkgLSBtLnk7XG4gICAgICAgICAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPCAxMikge1xuICAgICAgICAgICAgICAgIG0udHJhcHBlZCA9IHRydWU7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgbS54ICs9IGR4ICogZHQgKiAxLjQ7XG4gICAgICAgICAgICAgICAgbS55ICs9IGR5ICogZHQgKiAxLjQ7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAobS55ID4gdGhpcy5mbGFza1N3YW4ueSAtIDM0KSB7XG4gICAgICAgICAgICAgIG0ueSA9IHRoaXMuZmxhc2tTd2FuLnkgLSAxNTUgLSBNYXRoLnJhbmRvbSgpICogNDA7XG4gICAgICAgICAgICAgIG0ueCA9IHJpZ2h0WCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAobS50YXJnZXQgPT09ICdhbWJpZW50JyAmJiBtLnkgPiBiZW5jaFkpIHtcbiAgICAgICAgICAgIG0ueSA9IHRoaXMuc3RhZ2VSZWN0LnRvcCArIDEwO1xuICAgICAgICAgICAgbS54ID0gdGhpcy5zdGFnZVJlY3QubGVmdCArIE1hdGgucmFuZG9tKCkgKiB0aGlzLnN0YWdlUmVjdC53aWR0aDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgZy5maWxsU3R5bGUobS50cmFwcGVkID8gMHgzZDZiNDcgOiAweGI1ODMyOCwgbS5hbHBoYSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShtLngsIG0ueSwgbS5yYWRpdXMpO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IGNhbGxvdXQgYmFkZ2UgcG9pbnRpbmcgdG8gVS10cmFwIHdoZW4gc3dhbi1uZWNrIGlzIGludGFjdFxuICAgICAgaWYgKHRoaXMuZmxhc2tTdWJTdGVwID09PSAnd2FpdGVkJykge1xuICAgICAgICBjb25zdCB0cmFwWCA9IHJpZ2h0WCArIHRoaXMuZmxhc2tTd2FuLmRpc3BsYXlXaWR0aCAqIDAuMjU7XG4gICAgICAgIGNvbnN0IHRyYXBZID0gdGhpcy5mbGFza1N3YW4ueSAtIHRoaXMuZmxhc2tTd2FuLmRpc3BsYXlIZWlnaHQgKiAwLjUyO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDNkNmI0NywgMC45KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUodHJhcFgsIHRyYXBZLCAxNSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0KSAqIDIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWljcm9zY29wZVZpZXcoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLm1pY3JvR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHsgY3gsIGN5LCByIH0gPSB0aGlzLmdldExlbnNNZXRyaWNzKCk7XG5cbiAgICAvLyBPdXRlciBicmFzcyBleWVwaWVjZSBiZXplbFxuICAgIGcuZmlsbFN0eWxlKDB4MmExZjE2LCAwLjQ1KTtcbiAgICBnLmZpbGxDaXJjbGUoY3ggKyA0LCBjeSArIDYsIHIgKyAxNCk7XG4gICAgZy5maWxsU3R5bGUoMHg3YTU0MTQsIDEpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIHIgKyAxMik7XG4gICAgZy5maWxsU3R5bGUoMHhjNDkyMzQsIDEpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIHIgKyA4KTtcbiAgICBnLmZpbGxTdHlsZSgweDRhMzMxMiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgciArIDMpO1xuXG4gICAgLy8gQmFja2xpdCBnbGFzcyBzbGlkZSBmaWVsZCBvZiB2aWV3XG4gICAgY29uc3QgY3VsdHVyZWQgPSB0aGlzLm1pY3Jvc2NvcGVTdWJTdGVwICE9PSAnY3VsdHVyZSc7XG4gICAgZy5maWxsU3R5bGUoY3VsdHVyZWQgPyAweGY4ZjBkOCA6IDB4ZTNlOWU0LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCByKTtcblxuICAgIC8vIFN1YnRsZSByZXRpY2xlIGNyb3NzaGFpclxuICAgIGcubGluZVN0eWxlKDEsIDB4OGE3NTU0LCAwLjI4KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gciAqIDAuODUsIGN5LCBjeCArIHIgKiAwLjg1LCBjeSk7XG4gICAgZy5saW5lQmV0d2VlbihjeCwgY3kgLSByICogMC44NSwgY3gsIGN5ICsgciAqIDAuODUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuNTUpO1xuXG4gICAgaWYgKCFjdWx0dXJlZCkge1xuICAgICAgLy8gVW5jdWx0dXJlZCBjbGVhciBkcm9wbGV0IHNoaW1tZXJcbiAgICAgIGcuZmlsbFN0eWxlKDB4NGVhOGI4LCAwLjIyKTtcbiAgICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIHIgKiAwLjQyKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4MmQ2ZjdhLCAwLjUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCByICogMC40Mik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2FsY3VsYXRlIGZvY3VzIHNoYXJwbmVzcyAoMCA9IGJsdXJyeSwgMSA9IGNyeXN0YWwgc2hhcnAgYXQgNzYgKy0gOSlcbiAgICBjb25zdCBkaXN0RnJvbVN3ZWV0ID0gTWF0aC5hYnModGhpcy5mb2N1c1ZhbHVlIC0gNzYpO1xuICAgIGNvbnN0IHNoYXJwbmVzcyA9IFBoYXNlci5NYXRoLkNsYW1wKDEgLSBNYXRoLm1heCgwLCBkaXN0RnJvbVN3ZWV0IC0gNikgLyAzNiwgMC4wOCwgMSk7XG5cbiAgICAvLyBVcGRhdGUgJiBkcmF3IHN3aW1taW5nIGNvbW1hLXNoYXBlZCBWaWJyaW8gY2hvbGVyYWUgbWljcm9iZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5taWNyb2Jlcykge1xuICAgICAgbS5hbmdsZSArPSBtLnR1cm5TcGVlZCAqIGR0O1xuICAgICAgbS54ICs9IE1hdGguY29zKG0uYW5nbGUpICogbS5zcGVlZCAqIGR0O1xuICAgICAgbS55ICs9IE1hdGguc2luKG0uYW5nbGUpICogbS5zcGVlZCAqIGR0O1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QobS54LCBtLnkpO1xuICAgICAgaWYgKGQgPiAwLjc4KSB7XG4gICAgICAgIG0uYW5nbGUgPSBNYXRoLmF0YW4yKC1tLnksIC1tLngpICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC41O1xuICAgICAgICBtLnggKj0gMC43OCAvIGQ7XG4gICAgICAgIG0ueSAqPSAwLjc4IC8gZDtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbXggPSBjeCArIG0ueCAqIChyIC0gMTYpO1xuICAgICAgY29uc3QgbXkgPSBjeSArIG0ueSAqIChyIC0gMTYpO1xuICAgICAgY29uc3Qgc3ogPSAociAvIDExMCkgKiAxNCAqIG0uc2NhbGU7XG5cbiAgICAgIGlmIChzaGFycG5lc3MgPCAwLjcyKSB7XG4gICAgICAgIC8vIFNvZnQgb3V0LW9mLWZvY3VzIGhhbG8gYmxvdGNoZXNcbiAgICAgICAgY29uc3QgYmx1ckV4cGFuZCA9ICgxIC0gc2hhcnBuZXNzKSAqIDExO1xuICAgICAgICBnLmZpbGxTdHlsZSgweDNhNmU2YSwgMC4xNiAqICgwLjQgKyBzaGFycG5lc3MgKiAwLjYpKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKG14LCBteSwgc3ogKiAwLjc1ICsgYmx1ckV4cGFuZCk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MmQ1OTU2LCAwLjI4ICogc2hhcnBuZXNzKTtcbiAgICAgICAgZy5maWxsRWxsaXBzZShteCwgbXksIHN6ICogMS4xICsgYmx1ckV4cGFuZCAqIDAuNSwgc3ogKiAwLjY1ICsgYmx1ckV4cGFuZCAqIDAuNCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDcmlzcCBjb21tYS1zaGFwZWQgVmlicmlvIGNob2xlcmFlIHdpdGggdW5kdWxhdGluZyBmbGFnZWxsdW0gdGFpbCFcbiAgICAgICAgY29uc3QgY29zID0gTWF0aC5jb3MobS5hbmdsZSk7XG4gICAgICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKG0uYW5nbGUpO1xuICAgICAgICBjb25zdCByb3QgPSAobHg6IG51bWJlciwgbHk6IG51bWJlcikgPT4gKHtcbiAgICAgICAgICB4OiBteCArIGx4ICogY29zIC0gbHkgKiBzaW4sXG4gICAgICAgICAgeTogbXkgKyBseCAqIHNpbiArIGx5ICogY29zLFxuICAgICAgICB9KTtcblxuICAgICAgICAvLyBDdXJ2ZWQgY29tbWEgYm9keSAoMy1wb2ludCBhcmMgYXBwcm94aW1hdGlvbilcbiAgICAgICAgY29uc3QgcDAgPSByb3QoLXN6ICogMC41NSwgc3ogKiAwLjI1KTtcbiAgICAgICAgY29uc3QgcDEgPSByb3QoMCwgLXN6ICogMC4yMik7XG4gICAgICAgIGNvbnN0IHAyID0gcm90KHN6ICogMC41NSwgc3ogKiAwLjEyKTtcblxuICAgICAgICBnLmxpbmVTdHlsZShNYXRoLm1heCgzLjUsIHN6ICogMC4zNiksIDB4MWQ1YjY2LCAwLjkyKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgICAgIGcubGluZVRvKHAxLngsIHAxLnkpO1xuICAgICAgICBnLmxpbmVUbyhwMi54LCBwMi55KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gUm91bmRlZCBoZWFkIGNhcFxuICAgICAgICBnLmZpbGxTdHlsZSgweDFkNWI2NiwgMC45NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShwMi54LCBwMi55LCBNYXRoLm1heCgyLCBzeiAqIDAuMjIpKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHAwLngsIHAwLnksIE1hdGgubWF4KDEuNiwgc3ogKiAwLjE3KSk7XG5cbiAgICAgICAgLy8gV2hpcC1saWtlIGZsYWdlbGx1bSB0YWlsXG4gICAgICAgIGNvbnN0IHdhZyA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxMSArIG0ucGhhc2UpICogc3ogKiAwLjMyO1xuICAgICAgICBjb25zdCB0MSA9IHJvdCgtc3ogKiAwLjk1LCBzeiAqIDAuMzUgKyB3YWcgKiAwLjUpO1xuICAgICAgICBjb25zdCB0MiA9IHJvdCgtc3ogKiAxLjM4LCBzeiAqIDAuMTUgLSB3YWcpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjQsIDB4M2I4NjkxLCAwLjg1KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgICAgIGcubGluZVRvKHQxLngsIHQxLnkpO1xuICAgICAgICBnLmxpbmVUbyh0Mi54LCB0Mi55KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGdsYXNzIHNwZWN1bGFyIGhpZ2hsaWdodCBhcmNcbiAgICBnLmxpbmVTdHlsZSgzLCAweGZmZmZmZiwgMC4zNSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyhjeCwgY3ksIHIgLSA2LCAtTWF0aC5QSSAqIDAuODIsIC1NYXRoLlBJICogMC40NSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFB1YmxpYyBHYW1lIEFjdGlvbnMgKGNhbGxlZCBieSBVSSBvciBtYXAgY2xpY2tzKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdwYWdlX3R1cm4nKTtcbiAgICB0aGlzLnJlc2V0UnVuRGF0YSgpO1xuICAgIHRoaXMucGhhc2UgPSAnbWFwJztcbiAgICB0aGlzLmFwcGx5UGhhc2VWaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG5cbiAgICAvLyBPbmJvYXJkaW5nIG1lbnRvciB3aXphcmRcbiAgICB0aGlzLmVtaXRNZW50b3Ioe1xuICAgICAgaWQ6ICdpbnRyb19taWFzbWEnLFxuICAgICAgdGl0bGU6ICcxODU0IFNvaG86IFRoZSBDaG9sZXJhIE15c3RlcnknLFxuICAgICAgYm9keUh0bWw6XG4gICAgICAgICdXZWxjb21lLCBEZXRlY3RpdmUhIENob2xlcmEgaGFzIHN0cnVjayBTb2hvIGluIExvbmRvbi4gTW9zdCBvZmZpY2lhbHMgYmxhbWUgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiTWlhc21hXCI+TWlhc21hPC9zcGFuPiAoXCJiYWQgbmlnaHQgYWlyXCIpLCBidXQgSSBzdXNwZWN0IHRpbnkgaW52aXNpYmxlIGdlcm1zIGluIHRoZSBkcmlua2luZyB3YXRlclx1MjAxNGEgcmFkaWNhbCBpZGVhIGNhbGxlZCA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJHZXJtIFRoZW9yeVwiPkdlcm0gVGhlb3J5PC9zcGFuPi4nLFxuICAgICAgdGlwSHRtbDpcbiAgICAgICAgJzxzdHJvbmc+U3RlcCAxIFx1MjAxNCBNYXAgdGhlIE91dGJyZWFrOjwvc3Ryb25nPiBSZWFkIGVhY2ggcGF0aWVudCBjYXJkIGJlbG93LCB0aGVuIHRhcCB0aGUgcHVsc2luZyBicmFzcyB0YXJnZXQgb24gdGhlIHN0cmVldCBtYXAgdG8gcGluIHRoZSBjYXNlLicsXG4gICAgICBidXR0b25MYWJlbDogJ1N0YXJ0IE1hcHBpbmcgQ2FzZXMnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGp1bXBUb1BoYXNlKHRhcmdldFBoYXNlOiBHYW1lUGhhc2UpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gdGFyZ2V0UGhhc2U7XG4gICAgaWYgKHRhcmdldFBoYXNlID09PSAnbWFwJykge1xuICAgICAgdGhpcy5tYXBTdWJTdGVwID0gJ3Bpbm5pbmcnO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0UGhhc2UgPT09ICdmbGFzaycpIHtcbiAgICAgIHRoaXMuZmxhc2tTdWJTdGVwID0gJ3JlYWR5JztcbiAgICB9IGVsc2UgaWYgKHRhcmdldFBoYXNlID09PSAnbWljcm9zY29wZScpIHtcbiAgICAgIHRoaXMubWljcm9zY29wZVN1YlN0ZXAgPSAnY3VsdHVyZSc7XG4gICAgICB0aGlzLmZvY3VzVmFsdWUgPSAyMjtcbiAgICAgIHRoaXMuaW5Gb2N1cyA9IGZhbHNlO1xuICAgICAgdGhpcy5wb3N0dWxhdGVzQ29tcGxldGVkID0gMTtcbiAgICB9XG4gICAgdGhpcy5hcHBseVBoYXNlVmlzaWJpbGl0eSgpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVBoYXNlVmlzaWJpbGl0eSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc01hcCA9IHRoaXMucGhhc2UgPT09ICd0aXRsZScgfHwgdGhpcy5waGFzZSA9PT0gJ21hcCc7XG4gICAgY29uc3QgaXNGbGFzayA9IHRoaXMucGhhc2UgPT09ICdmbGFzayc7XG4gICAgY29uc3QgaXNNaWNybyA9IHRoaXMucGhhc2UgPT09ICdtaWNyb3Njb3BlJyB8fCB0aGlzLnBoYXNlID09PSAndmljdG9yeSc7XG5cbiAgICB0aGlzLmJnTWFwLnNldFZpc2libGUoaXNNYXApO1xuICAgIHRoaXMuYmdMYWIuc2V0VmlzaWJsZShpc0ZsYXNrIHx8IGlzTWljcm8pO1xuICAgIHRoaXMubWFwTGF5ZXIuc2V0VmlzaWJsZSh0aGlzLnBoYXNlID09PSAnbWFwJyk7XG4gICAgdGhpcy5sYWJMYXllci5zZXRWaXNpYmxlKGlzRmxhc2spO1xuICAgIHRoaXMubWljcm9zY29wZUxheWVyLnNldFZpc2libGUoaXNNaWNybyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlQ2FzZSgpOiBDYXNlUmVwb3J0IHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5jYXNlcy5maW5kKChjKSA9PiAhYy5waW5uZWQpO1xuICB9XG5cbiAgcHVibGljIHBpbkFjdGl2ZUNhc2UoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVDYXNlKCk7XG4gICAgaWYgKGFjdGl2ZSkge1xuICAgICAgdGhpcy5oYW5kbGVDYXNlVGFwKGFjdGl2ZS5pZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDYXNlVGFwKGNhc2VJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdtYXAnIHx8IHRoaXMubWFwU3ViU3RlcCAhPT0gJ3Bpbm5pbmcnKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVDYXNlKCk7XG4gICAgaWYgKCFhY3RpdmUgfHwgYWN0aXZlLmlkICE9PSBjYXNlSWQpIHJldHVybjtcblxuICAgIGFjdGl2ZS5waW5uZWQgPSB0cnVlO1xuICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3Bpbl90aHVkJyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG5cbiAgICBjb25zdCBwaW5uZWRDb3VudCA9IHRoaXMuY2FzZXMuZmlsdGVyKChjKSA9PiBjLnBpbm5lZCkubGVuZ3RoO1xuICAgIGlmIChhY3RpdmUuaXNDb250cm9sKSB7XG4gICAgICB0aGlzLmVtaXRUb2FzdCgnQ29udHJvbCBDbHVlIHBpbm5lZCEgMCBjYXNlcyBhdCB0aGUgQnJld2VyeVx1MjAxNHNhbWUgYWlyLCBkaWZmZXJlbnQgd2F0ZXIhJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdFRvYXN0KGBQaW5uZWQgQ2FzZSAjJHthY3RpdmUubnVtYmVyfTogJHthY3RpdmUuY2FzZXN9IGNhc2VzIG5lYXIgQnJvYWQgU3RyZWV0IWApO1xuICAgIH1cblxuICAgIGlmIChwaW5uZWRDb3VudCA9PT0gdGhpcy5jYXNlcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMubWFwU3ViU3RlcCA9ICdzYW1wbGluZyc7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdkaXNjb3ZlcnlfY2hpbWUnKTtcbiAgICAgIHRoaXMuZW1pdE1lbnRvcih7XG4gICAgICAgIGlkOiAnbWFwX2NsdXN0ZXJfZm91bmQnLFxuICAgICAgICB0aXRsZTogJ0xvb2sgYXQgVGhhdCBDbHVzdGVyIScsXG4gICAgICAgIGJvZHlIdG1sOlxuICAgICAgICAgICdCcmlsbGlhbnQgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiRXBpZGVtaW9sb2d5XCI+RXBpZGVtaW9sb2d5PC9zcGFuPiEgQWxtb3N0IGV2ZXJ5IGNob2xlcmEgY2FzZSBjbHVzdGVycyB0aWdodGx5IGFyb3VuZCB0aGUgPHN0cm9uZz5Ccm9hZCBTdHJlZXQgUHVtcDwvc3Ryb25nPiwgd2hpbGUgQnJld2VyeSB3b3JrZXJzIGJyZWF0aGluZyB0aGUgZXhhY3Qgc2FtZSBhaXIgc3RheWVkIGhlYWx0aHkuJyxcbiAgICAgICAgdGlwSHRtbDpcbiAgICAgICAgICAnPHN0cm9uZz5TdGVwIDIgXHUyMDE0IENvbGxlY3QgV2F0ZXIgU2FtcGxlczo8L3N0cm9uZz4gVGFwIHRoZSA8c3Ryb25nPkJyb2FkIFN0cmVldCBQdW1wPC9zdHJvbmc+IGFuZCBhdCBsZWFzdCBvbmUgb3RoZXIgcHVtcCAoc3VjaCBhcyBDYXJuYWJ5IFN0cmVldCkgdG8gY29sbGVjdCB3YXRlciBzYW1wbGVzIGZvciB0aGUgbGFiLicsXG4gICAgICAgIGJ1dHRvbkxhYmVsOiAnQ29sbGVjdCBXYXRlciBTYW1wbGVzJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2FtcGxlUHVtcEJ5SWQocHVtcElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmhhbmRsZVB1bXBUYXAocHVtcElkKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUHVtcFRhcChwdW1wSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbWFwJykgcmV0dXJuO1xuICAgIGNvbnN0IHB1bXAgPSB0aGlzLnB1bXBzLmZpbmQoKHApID0+IHAuaWQgPT09IHB1bXBJZCk7XG4gICAgaWYgKCFwdW1wKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5tYXBTdWJTdGVwID09PSAnc2FtcGxpbmcnKSB7XG4gICAgICBpZiAocHVtcC5zYW1wbGVkKSByZXR1cm47XG4gICAgICBwdW1wLnNhbXBsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zY29yZSArPSAxMjA7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCd3YXRlcl9jb2xsZWN0Jyk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcblxuICAgICAgaWYgKHB1bXAuY29udGFtaW5hdGVkKSB7XG4gICAgICAgIHRoaXMuZW1pdFRvYXN0KCdCcm9hZCBTdHJlZXQgc2FtcGxlIGNvbGxlY3RlZCEgVGlueSBjbG91ZHkgc3BlY2tzIHZpc2libGUgaW5zaWRlLicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbWl0VG9hc3QoYCR7cHVtcC5uYW1lfSBzYW1wbGUgY29sbGVjdGVkXHUyMDE0d2F0ZXIgbG9va3MgY3J5c3RhbCBjbGVhciFgKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYnJvYWRTYW1wbGVkID0gdGhpcy5wdW1wcy5maW5kKChwKSA9PiBwLmlkID09PSAncHVtcF9icm9hZCcpPy5zYW1wbGVkO1xuICAgICAgY29uc3QgY2xlYW5TYW1wbGVkID0gdGhpcy5wdW1wcy5zb21lKChwKSA9PiAhcC5jb250YW1pbmF0ZWQgJiYgcC5zYW1wbGVkKTtcbiAgICAgIGlmIChicm9hZFNhbXBsZWQgJiYgY2xlYW5TYW1wbGVkKSB7XG4gICAgICAgIHRoaXMubWFwU3ViU3RlcCA9ICdoYW5kbGUnO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdkaXNjb3ZlcnlfY2hpbWUnKTtcbiAgICAgICAgdGhpcy5lbWl0TWVudG9yKHtcbiAgICAgICAgICBpZDogJ21hcF9yZW1vdmVfaGFuZGxlJyxcbiAgICAgICAgICB0aXRsZTogJ0NvbnZpbmNlIHRoZSBDaXR5IE9mZmljaWFscyEnLFxuICAgICAgICAgIGJvZHlIdG1sOlxuICAgICAgICAgICAgJ1lvdXIgbWFwIGFuZCB3YXRlciBzYW1wbGVzIHByb3ZlIHRoZSBCcm9hZCBTdHJlZXQgUHVtcCBpcyB0aGUgb3V0YnJlYWtcdTIwMTlzIGNlbnRlci4gUHJlc2VudCB5b3VyIGV2aWRlbmNlIHRvIHRoZSBwYXJpc2ggYm9hcmQgc28gdGhleSByZW1vdmUgdGhlIGlyb24gcHVtcCBoYW5kbGUgaW1tZWRpYXRlbHkhJyxcbiAgICAgICAgICB0aXBIdG1sOlxuICAgICAgICAgICAgJzxzdHJvbmc+U3RlcCAzIFx1MjAxNCBTdG9wIHRoZSBPdXRicmVhazo8L3N0cm9uZz4gVGFwIHRoZSBnbG93aW5nIDxzdHJvbmc+QnJvYWQgU3RyZWV0IFB1bXA8L3N0cm9uZz4gKG9yIHByZXNzIHRoZSBidXR0b24gYmVsb3cpIHRvIHJlbW92ZSBpdHMgaGFuZGxlLicsXG4gICAgICAgICAgYnV0dG9uTGFiZWw6ICdSZW1vdmUgUHVtcCBIYW5kbGUnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1hcFN1YlN0ZXAgPT09ICdoYW5kbGUnICYmIHB1bXAuY29udGFtaW5hdGVkICYmICFwdW1wLmhhbmRsZVJlbW92ZWQpIHtcbiAgICAgIHRoaXMucmVtb3ZlQnJvYWRTdHJlZXRIYW5kbGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVtb3ZlQnJvYWRTdHJlZXRIYW5kbGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdtYXAnIHx8IHRoaXMubWFwU3ViU3RlcCAhPT0gJ2hhbmRsZScpIHJldHVybjtcbiAgICBjb25zdCBicm9hZCA9IHRoaXMucHVtcHMuZmluZCgocCkgPT4gcC5pZCA9PT0gJ3B1bXBfYnJvYWQnKTtcbiAgICBpZiAoIWJyb2FkIHx8IGJyb2FkLmhhbmRsZVJlbW92ZWQpIHJldHVybjtcblxuICAgIGJyb2FkLmhhbmRsZVJlbW92ZWQgPSB0cnVlO1xuICAgIHRoaXMubWFwU3ViU3RlcCA9ICdjb21wbGV0ZSc7XG4gICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgncHVtcF9yZW1vdmUnKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjYwLCAoKSA9PiB0aGlzLmF1ZGlvPy5wbGF5KCdkaXNjb3ZlcnlfY2hpbWUnKSk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyNSk7XG4gICAgdGhpcy5sYXlvdXRNYXBFbnRpdGllcygpO1xuICAgIHRoaXMuZW1pdFRvYXN0KCdCcm9hZCBTdHJlZXQgcHVtcCBoYW5kbGUgcmVtb3ZlZCEgTmV3IGNob2xlcmEgY2FzZXMgZHJvcCBzaGFycGx5IScpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG5cbiAgICB0aGlzLmVtaXRNZW50b3Ioe1xuICAgICAgaWQ6ICdwaGFzZTFfY29tcGxldGUnLFxuICAgICAgdGl0bGU6ICdPdXRicmVhayBTdG9wcGVkXHUyMDE0Tm93IFByb3ZlIFdoeSEnLFxuICAgICAgYm9keUh0bWw6XG4gICAgICAgICdWaWN0b3J5IGluIFNvaG8hIFJlbW92aW5nIHRoZSBoYW5kbGUgY3V0IG9mZiB0aGUgY29udGFtaW5hdGVkIHdhdGVyLiBZZXQgY3JpdGljcyBzdGlsbCBhcmd1ZSBnZXJtcyBhcHBlYXIgb3V0IG9mIHRoaW4gYWlyIGJ5IFwic3BvbnRhbmVvdXMgZ2VuZXJhdGlvbi5cIiBMZXRcdTIwMTlzIGhlYWQgdG8gdGhlIGxhYm9yYXRvcnkgdG8gcnVuIHRoZSBmYW1vdXMgPHN0cm9uZz5Td2FuLU5lY2sgRmxhc2s8L3N0cm9uZz4gZXhwZXJpbWVudCEnLFxuICAgICAgdGlwSHRtbDpcbiAgICAgICAgJzxzdHJvbmc+UGhhc2UgMiBHb2FsOjwvc3Ryb25nPiBVc2UgaGVhdCBhbmQgY3VydmVkIGdsYXNzIGZsYXNrcyB0byBwcm92ZSB0aGF0IGxpdmluZyBtaWNyb2JlcyB0cmF2ZWwgb24gZHVzdFx1MjAxNG5vdCBmcm9tIGVtcHR5IGFpci4nLFxuICAgICAgYnV0dG9uTGFiZWw6ICdFbnRlciBTdGVyaWxpdHkgTGFiJyxcbiAgICAgIG9uRGlzbWlzczogKCkgPT4gdGhpcy5lbnRlclBoYXNlMigpLFxuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBQaGFzZSAyOiBQYXN0ZXVyJ3MgU3dhbi1OZWNrIEZsYXNrIExhYlxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgZW50ZXJQaGFzZTIoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdmbGFzayc7XG4gICAgdGhpcy5mbGFza1N1YlN0ZXAgPSAncmVhZHknO1xuICAgIHRoaXMuYXBwbHlQaGFzZVZpc2liaWxpdHkoKTtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcblxuICAgIHRoaXMuZW1pdE1lbnRvcih7XG4gICAgICBpZDogJ2ZsYXNrX2ludHJvJyxcbiAgICAgIHRpdGxlOiAnUGFzdGV1clx1MjAxOXMgU3dhbi1OZWNrIEZsYXNrIExhYicsXG4gICAgICBib2R5SHRtbDpcbiAgICAgICAgJ0JvdGggZmxhc2tzIGhvbGQgd2FybSA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJOdXRyaWVudCBCcm90aFwiPk51dHJpZW50IEJyb3RoPC9zcGFuPi4gRmxhc2sgQSBoYXMgYSBzdHJhaWdodCBvcGVuIG5lY2suIEZsYXNrIEIgaGFzIGEgbG9uZyBTLWN1cnZlZCBcInN3YW4gbmVja1wiIHRoYXQgbGV0cyBhaXIgaW4sIGJ1dCB0cmFwcyBoZWF2eSBkdXN0IHBhcnRpY2xlcyBpbiBpdHMgbG93ZXIgYmVuZC4nLFxuICAgICAgdGlwSHRtbDpcbiAgICAgICAgJzxzdHJvbmc+U3RlcCAxOjwvc3Ryb25nPiBUYXAgPHN0cm9uZz5Cb2lsICZhbXA7IFN0ZXJpbGl6ZSBCcm90aDwvc3Ryb25nPiB0byBraWxsIGFueSBtaWNyb2JlcyBhbHJlYWR5IGluc2lkZSBib3RoIGZsYXNrcy4nLFxuICAgICAgYnV0dG9uTGFiZWw6ICdCZWdpbiBMYWIgVGVzdCcsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYm9pbEZsYXNrcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2ZsYXNrJyB8fCB0aGlzLmZsYXNrU3ViU3RlcCAhPT0gJ3JlYWR5JykgcmV0dXJuO1xuICAgIHRoaXMuZmxhc2tTdWJTdGVwID0gJ2JvaWxlZCc7XG4gICAgdGhpcy5ib2lsaW5nVGltZXIgPSAyLjY7XG4gICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnYm9pbF9idWJibGUnKTtcbiAgICB0aGlzLnVwZGF0ZUxhYlN0YXR1c0JhZGdlcygpO1xuICAgIHRoaXMuZW1pdFRvYXN0KCdCb3RoIGZsYXNrcyBib2lsZWQhIEFsbCBleGlzdGluZyBtaWNyb2JlcyBhcmUga2lsbGVkXHUyMDE0YnJvdGggaXMgbm93IHN0ZXJpbGUuJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB3YWl0Rm9ydHlFaWdodEhvdXJzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnZmxhc2snIHx8IHRoaXMuZmxhc2tTdWJTdGVwICE9PSAnYm9pbGVkJykgcmV0dXJuO1xuICAgIHRoaXMuZmxhc2tTdWJTdGVwID0gJ3dhaXRlZCc7XG4gICAgdGhpcy53YWl0aW5nVGltZXIgPSAyLjI7XG4gICAgdGhpcy5zY29yZSArPSAxODA7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnZ2xhc3NfY2xpbmsnKTtcbiAgICB0aGlzLnNwYXduRHVzdE1vdGVzKCk7XG4gICAgdGhpcy5sYXlvdXRMYWJFbnRpdGllcygpO1xuICAgIHRoaXMuZW1pdFRvYXN0KCc0OCBob3VycyBsYXRlcjogU3RyYWlnaHQtbmVjayB0dXJuZWQgY2xvdWR5LCB3aGlsZSBTd2FuLW5lY2sgc3RheWVkIGNyeXN0YWwgY2xlYXIhJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcblxuICAgIHRoaXMuZW1pdE1lbnRvcih7XG4gICAgICBpZDogJ2ZsYXNrX3dhaXRlZF9leHBsYWluJyxcbiAgICAgIHRpdGxlOiAnV2h5IERpZCBGbGFzayBCIFN0YXkgU3RlcmlsZT8nLFxuICAgICAgYm9keUh0bWw6XG4gICAgICAgICdBaXIgZW50ZXJlZCA8ZW0+Ym90aDwvZW0+IGZsYXNrcyEgSW4gRmxhc2sgQSwgYWlyYm9ybmUgZHVzdCBjYXJyeWluZyBtaWNyb2JlcyBkcm9wcGVkIHN0cmFpZ2h0IGludG8gdGhlIGJyb3RoLiBJbiBGbGFzayBCLCB0aGUgUy1jdXJ2ZSB0cmFwcGVkIHRoZSBkdXN0IGluIHRoZSBsb3dlciBVLWJlbmQsIGtlZXBpbmcgdGhlIGJyb3RoIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIlN0ZXJpbGVcIj5TdGVyaWxlPC9zcGFuPi4nLFxuICAgICAgdGlwSHRtbDpcbiAgICAgICAgJzxzdHJvbmc+RmluYWwgUHJvb2Y6PC9zdHJvbmc+IFNuYXAgdGhlIHN3YW4tbmVjayBvcGVuIHNvIGFpcmJvcm5lIG1pY3JvYmVzIGNhbiByZWFjaCBGbGFzayBCXHUyMDE5cyBzdGVyaWxlIGJyb3RoIGFuZCBzZWUgd2hhdCBoYXBwZW5zIScsXG4gICAgICBidXR0b25MYWJlbDogJ1JlYWR5IHRvIFNuYXAgTmVjaycsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc25hcFN3YW5OZWNrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnZmxhc2snIHx8IHRoaXMuZmxhc2tTdWJTdGVwICE9PSAnd2FpdGVkJykgcmV0dXJuO1xuICAgIHRoaXMuZmxhc2tTdWJTdGVwID0gJ3NuYXBwZWQnO1xuICAgIHRoaXMuc2NvcmUgKz0gMjIwO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2dsYXNzX2NsaW5rJyk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI1MCwgKCkgPT4gdGhpcy5hdWRpbz8ucGxheSgnZGlzY292ZXJ5X2NoaW1lJykpO1xuICAgIC8vIFJlbGVhc2UgdHJhcHBlZCBkdXN0IG1vdGVzIGludG8gdGhlIGJyb3RoXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBpZiAobS50YXJnZXQgPT09ICdzd2FuJykge1xuICAgICAgICBtLnRyYXBwZWQgPSBmYWxzZTtcbiAgICAgICAgbS54ID0gdGhpcy5mbGFza1N3YW4ueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwO1xuICAgICAgICBtLnkgPSB0aGlzLmZsYXNrU3dhbi55IC0gMTYwO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmxheW91dExhYkVudGl0aWVzKCk7XG4gICAgdGhpcy5lbWl0VG9hc3QoJ1N3YW4tbmVjayBzbmFwcGVkISBNaWNyb2JlcyBydXNoZWQgaW4gYW5kIGNsb3VkZWQgdGhlIGJyb3RoXHUyMDE0R2VybSBUaGVvcnkgY29uZmlybWVkIScpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG5cbiAgICB0aGlzLmVtaXRNZW50b3Ioe1xuICAgICAgaWQ6ICdwaGFzZTJfY29tcGxldGUnLFxuICAgICAgdGl0bGU6ICdTcG9udGFuZW91cyBHZW5lcmF0aW9uIERpc3Byb3ZlZCEnLFxuICAgICAgYm9keUh0bWw6XG4gICAgICAgICdDYXNlIHByb3ZlZCEgVGhlIGJyb3RoIG9ubHkgdHVybmVkIGNsb3VkeSBvbmNlIGR1c3QtYm9ybmUgbWljcm9iZXMgY291bGQgcmVhY2ggaXQuIE5vdyBmb3Igb3VyIGZpbmFsIHN0ZXA6IHVzaW5nIDxzdHJvbmc+S29jaFx1MjAxOXMgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiUG9zdHVsYXRlc1wiPlBvc3R1bGF0ZXM8L3NwYW4+PC9zdHJvbmc+IGFuZCBhIGJyYXNzIG1pY3Jvc2NvcGUgdG8gaWRlbnRpZnkgdGhlIGV4YWN0IGNob2xlcmEgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiUGF0aG9nZW5cIj5QYXRob2dlbjwvc3Bhbj4hJyxcbiAgICAgIHRpcEh0bWw6XG4gICAgICAgICc8c3Ryb25nPlBoYXNlIDMgR29hbDo8L3N0cm9uZz4gR3JvdyBhIHB1cmUgY3VsdHVyZSBmcm9tIHRoZSBCcm9hZCBTdHJlZXQgd2F0ZXIsIGZvY3VzIHRoZSBtaWNyb3Njb3BlLCBhbmQgbWF0Y2ggdGhlIG1pY3JvYmVcdTIwMTlzIHNoYXBlLicsXG4gICAgICBidXR0b25MYWJlbDogJ09wZW4gTWljcm9zY29wZSBTdGF0aW9uJyxcbiAgICAgIG9uRGlzbWlzczogKCkgPT4gdGhpcy5lbnRlclBoYXNlMygpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkR1c3RNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLmR1c3RNb3RlcyA9IFtdO1xuICAgIGNvbnN0IGxlZnRYID0gdGhpcy5mbGFza1N0cmFpZ2h0Lng7XG4gICAgY29uc3QgcmlnaHRYID0gdGhpcy5mbGFza1N3YW4ueDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIGNvbnN0IHRhcmdldDogRHVzdE1vdGVbJ3RhcmdldCddID0gaSA8IDEwID8gJ3N0cmFpZ2h0JyA6IGkgPCAyMCA/ICdzd2FuJyA6ICdhbWJpZW50JztcbiAgICAgIGNvbnN0IHN0YXJ0WCA9XG4gICAgICAgIHRhcmdldCA9PT0gJ3N0cmFpZ2h0J1xuICAgICAgICAgID8gbGVmdFggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNlxuICAgICAgICAgIDogdGFyZ2V0ID09PSAnc3dhbidcbiAgICAgICAgICA/IHJpZ2h0WCArIDM1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjhcbiAgICAgICAgICA6IHRoaXMuc3RhZ2VSZWN0LmxlZnQgKyBNYXRoLnJhbmRvbSgpICogdGhpcy5zdGFnZVJlY3Qud2lkdGg7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogc3RhcnRYLFxuICAgICAgICB5OiB0aGlzLnN0YWdlUmVjdC50b3AgKyBNYXRoLnJhbmRvbSgpICogMTQwLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgICAgdnk6IDI0ICsgTWF0aC5yYW5kb20oKSAqIDIwLFxuICAgICAgICB0YXJnZXQsXG4gICAgICAgIHRyYXBwZWQ6IGZhbHNlLFxuICAgICAgICBhbHBoYTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICAgIHJhZGl1czogMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFBoYXNlIDM6IEtvY2gncyBQb3N0dWxhdGVzICYgTWljcm9zY29wZSBQdXp6bGVcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIGVudGVyUGhhc2UzKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnbWljcm9zY29wZSc7XG4gICAgdGhpcy5taWNyb3Njb3BlU3ViU3RlcCA9ICdjdWx0dXJlJztcbiAgICB0aGlzLmZvY3VzVmFsdWUgPSAyMjtcbiAgICB0aGlzLmluRm9jdXMgPSBmYWxzZTtcbiAgICB0aGlzLnBvc3R1bGF0ZXNDb21wbGV0ZWQgPSAxO1xuICAgIHRoaXMud3JvbmdNaWNyb2JlSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5hcHBseVBoYXNlVmlzaWJpbGl0eSgpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuXG4gICAgdGhpcy5lbWl0TWVudG9yKHtcbiAgICAgIGlkOiAnbWljcm9zY29wZV9pbnRybycsXG4gICAgICB0aXRsZTogJ0tvY2hcdTIwMTlzIFBvc3R1bGF0ZXMgJiBNaWNyb3Njb3BlIExhYicsXG4gICAgICBib2R5SHRtbDpcbiAgICAgICAgJ1RvIHByb3ZlIG9uZSBleGFjdCBnZXJtIGNhdXNlcyBjaG9sZXJhLCBzY2llbnRpc3RzIGZvbGxvdyBmb3VyIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIlBvc3R1bGF0ZXNcIj5Qb3N0dWxhdGVzPC9zcGFuPi4gRmlyc3QsIGxldFx1MjAxOXMgZ3JvdyBhIHB1cmUgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiQ3VsdHVyZVwiPkN1bHR1cmU8L3NwYW4+IGZyb20gdGhlIEJyb2FkIFN0cmVldCB3YXRlciBzYW1wbGUgaW4gc3RlcmlsZSBicm90aC4nLFxuICAgICAgdGlwSHRtbDpcbiAgICAgICAgJzxzdHJvbmc+U3RlcCAxOjwvc3Ryb25nPiBUYXAgPHN0cm9uZz5DdWx0dXJlIFdhdGVyIFNhbXBsZTwvc3Ryb25nPiBiZWxvdywgdGhlbiB0dXJuIHRoZSBCcmFzcyBGb2N1cyBXaGVlbCB1bnRpbCB0aGUgc3dpbW1pbmcgbWljcm9iZXMgc25hcCBpbnRvIHNoYXJwIGZvY3VzIScsXG4gICAgICBidXR0b25MYWJlbDogJ1ByZXBhcmUgTWljcm9zY29wZSBTbGlkZScsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3VsdHVyZVNhbXBsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ21pY3Jvc2NvcGUnIHx8IHRoaXMubWljcm9zY29wZVN1YlN0ZXAgIT09ICdjdWx0dXJlJykgcmV0dXJuO1xuICAgIHRoaXMubWljcm9zY29wZVN1YlN0ZXAgPSAnZm9jdXMnO1xuICAgIHRoaXMucG9zdHVsYXRlc0NvbXBsZXRlZCA9IDI7XG4gICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnYm9pbF9idWJibGUnKTtcbiAgICB0aGlzLmVtaXRUb2FzdCgnUHVyZSBtaWNyb2JlIGN1bHR1cmUgZ3Jvd24hIE5vdyBhZGp1c3QgdGhlIEJyYXNzIEZvY3VzIFdoZWVsLicpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0TWljcm9zY29wZUZvY3VzKHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ21pY3Jvc2NvcGUnIHx8IHRoaXMubWljcm9zY29wZVN1YlN0ZXAgPT09ICdjdWx0dXJlJykgcmV0dXJuO1xuICAgIHRoaXMuZm9jdXNWYWx1ZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQodmFsdWUpLCAwLCAxMDApO1xuICAgIGNvbnN0IGJ1Y2tldCA9IE1hdGguZmxvb3IodGhpcy5mb2N1c1ZhbHVlIC8gNik7XG4gICAgaWYgKGJ1Y2tldCAhPT0gdGhpcy5sYXN0Rm9jdXNDbGlja0J1Y2tldCkge1xuICAgICAgdGhpcy5sYXN0Rm9jdXNDbGlja0J1Y2tldCA9IGJ1Y2tldDtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2ZvY3VzX2NsaWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgfVxuXG4gICAgY29uc3Qgbm93SW5Gb2N1cyA9IHRoaXMuZm9jdXNWYWx1ZSA+PSA2NyAmJiB0aGlzLmZvY3VzVmFsdWUgPD0gODU7XG4gICAgaWYgKG5vd0luRm9jdXMgJiYgIXRoaXMuaW5Gb2N1cykge1xuICAgICAgdGhpcy5pbkZvY3VzID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLm1pY3Jvc2NvcGVTdWJTdGVwID09PSAnZm9jdXMnKSB7XG4gICAgICAgIHRoaXMubWljcm9zY29wZVN1YlN0ZXAgPSAnbWF0Y2gnO1xuICAgICAgICB0aGlzLnBvc3R1bGF0ZXNDb21wbGV0ZWQgPSAzO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZGlzY292ZXJ5X2NoaW1lJyk7XG4gICAgICAgIHRoaXMuZW1pdFRvYXN0KCdTaGFycCBmb2N1cyEgTG9vayBjbG9zZWx5IGF0IHRoZSBjdXJ2ZWQgY29tbWEtc2hhcGVkIG1pY3JvYmVzIHdpdGggdGFpbHMuJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH0gZWxzZSBpZiAoIW5vd0luRm9jdXMgJiYgdGhpcy5pbkZvY3VzKSB7XG4gICAgICB0aGlzLmluRm9jdXMgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdE1pY3JvYmUob3B0aW9uSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbWljcm9zY29wZScpIHJldHVybjtcbiAgICBpZiAodGhpcy5taWNyb3Njb3BlU3ViU3RlcCA9PT0gJ2N1bHR1cmUnKSB7XG4gICAgICB0aGlzLmVtaXRUb2FzdCgnRmlyc3QgY3VsdHVyZSB0aGUgd2F0ZXIgc2FtcGxlIGJlZm9yZSBpZGVudGlmeWluZyB0aGUgbWljcm9iZSEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmluRm9jdXMgJiYgdGhpcy5taWNyb3Njb3BlU3ViU3RlcCA9PT0gJ2ZvY3VzJykge1xuICAgICAgdGhpcy5lbWl0VG9hc3QoJ1R1cm4gdGhlIEJyYXNzIEZvY3VzIFdoZWVsIHVudGlsIHRoZSBtaWNyb2JlcyBhcmUgc2hhcnAgYW5kIGNsZWFyIScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG9wdCA9IE1JQ1JPQkVfT1BUSU9OUy5maW5kKChtKSA9PiBtLmlkID09PSBvcHRpb25JZCk7XG4gICAgaWYgKCFvcHQpIHJldHVybjtcblxuICAgIGlmIChvcHQuaXNDaG9sZXJhKSB7XG4gICAgICB0aGlzLm1pY3Jvc2NvcGVTdWJTdGVwID0gJ2NvbXBsZXRlJztcbiAgICAgIHRoaXMucG9zdHVsYXRlc0NvbXBsZXRlZCA9IDQ7XG4gICAgICB0aGlzLnNjb3JlICs9IDMwMDtcbiAgICAgIHRoaXMucGhhc2UgPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdkaXNjb3ZlcnlfY2hpbWUnKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzApO1xuICAgICAgdGhpcy5lbWl0VG9hc3QoJ01hdGNoIGNvbmZpcm1lZCEgVmlicmlvIGNob2xlcmFlIGlkZW50aWZpZWRcdTIwMTRLb2NoXHUyMDE5cyBQb3N0dWxhdGVzIGNvbXBsZXRlIScpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53cm9uZ01pY3JvYmVJZHMuYWRkKG9wdGlvbklkKTtcbiAgICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlIC0gMjUpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZXJyb3JfYnV6eicpO1xuICAgICAgdGhpcy5lbWl0VG9hc3QoYE5vdCAke29wdC5uYW1lfSAoJHtvcHQuc2hhcGVMYWJlbH0pLiBMb29rIGF0IHRoZSBjdXJ2ZWQgY29tbWEgc2hhcGUgd2l0aCBhIHRhaWwhYCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gRXZlbnQgJiBTbmFwc2hvdCBIZWxwZXJzXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBwaW5uZWRDb3VudCA9IHRoaXMuY2FzZXMuZmlsdGVyKChjKSA9PiBjLnBpbm5lZCkubGVuZ3RoO1xuICAgIGNvbnN0IHNhbXBsZWRQdW1wcyA9IHRoaXMucHVtcHMuZmlsdGVyKChwKSA9PiBwLnNhbXBsZWQpLmxlbmd0aDtcbiAgICBjb25zdCBicm9hZCA9IHRoaXMucHVtcHMuZmluZCgocCkgPT4gcC5pZCA9PT0gJ3B1bXBfYnJvYWQnKTtcbiAgICBjb25zdCBzY3JlZW46IEdhbWVTdGF0ZVNuYXBzaG90WydzY3JlZW4nXSA9XG4gICAgICB0aGlzLnBoYXNlID09PSAndGl0bGUnID8gJ3RpdGxlJyA6IHRoaXMucGhhc2UgPT09ICd2aWN0b3J5JyA/ICdnYW1lb3ZlcicgOiAncGxheWluZyc7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbWFwU3ViU3RlcDogdGhpcy5tYXBTdWJTdGVwLFxuICAgICAgcGlubmVkQ291bnQsXG4gICAgICB0b3RhbENhc2VzOiB0aGlzLmNhc2VzLmxlbmd0aCxcbiAgICAgIHNhbXBsZWRQdW1wcyxcbiAgICAgIGhhbmRsZVJlbW92ZWQ6IEJvb2xlYW4oYnJvYWQ/LmhhbmRsZVJlbW92ZWQpLFxuICAgICAgZmxhc2tTdWJTdGVwOiB0aGlzLmZsYXNrU3ViU3RlcCxcbiAgICAgIG1pY3Jvc2NvcGVTdWJTdGVwOiB0aGlzLm1pY3Jvc2NvcGVTdWJTdGVwLFxuICAgICAgZm9jdXNWYWx1ZTogdGhpcy5mb2N1c1ZhbHVlLFxuICAgICAgaW5Gb2N1czogdGhpcy5pbkZvY3VzLFxuICAgICAgcG9zdHVsYXRlc0NvbXBsZXRlZDogdGhpcy5wb3N0dWxhdGVzQ29tcGxldGVkLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5tYXBSZWN0LmNlbnRlclgpLCB5OiBNYXRoLnJvdW5kKHRoaXMubWFwUmVjdC5jZW50ZXJZKSB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0Q2FzZXMoKTogQ2FzZVJlcG9ydFtdIHtcbiAgICByZXR1cm4gdGhpcy5jYXNlcztcbiAgfVxuXG4gIHB1YmxpYyBnZXRQdW1wcygpOiBXYXRlclB1bXBEYXRhW10ge1xuICAgIHJldHVybiB0aGlzLnB1bXBzO1xuICB9XG5cbiAgcHVibGljIGdldFdyb25nTWljcm9iZUlkcygpOiBTZXQ8c3RyaW5nPiB7XG4gICAgcmV0dXJuIHRoaXMud3JvbmdNaWNyb2JlSWRzO1xuICB9XG5cbiAgcHVibGljIGlzUmVhZHkoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc2NlbmVSZWFkeTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdE1lbnRvcihtc2c6IE1lbnRvck1lc3NhZ2UpOiB2b2lkIHtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdtZW50b3InLCBtc2cpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0VG9hc3QodGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCB0ZXh0KTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IENhc2VSZXBvcnQsIEdsb3NzYXJ5RW50cnksIE1pY3JvYmVPcHRpb24sIFdhdGVyUHVtcERhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnTWlhc21hJyxcbiAgICBwbGFpbjogJ0FuIG9sZCAxODAwcyBiZWxpZWYgdGhhdCBkaXNlYXNlcyBjYW1lIGZyb20gXCJiYWQgbmlnaHQgYWlyXCIgb3IgZm91bC1zbWVsbGluZyBmb2cgcmF0aGVyIHRoYW4gbGl2aW5nIGdlcm1zLicsXG4gICAgZXhhbXBsZTogJ0luIDE4NTQsIG1hbnkgZG9jdG9ycyB0aG91Z2h0IHNtZWxseSBMb25kb24gYWxsZXlzIGNhdXNlZCBjaG9sZXJhLCB1bnRpbCBtYXBwaW5nIHByb3ZlZCB0aGUgd2F0ZXIgcHVtcCB3YXMgdG8gYmxhbWUuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdHZXJtIFRoZW9yeScsXG4gICAgcGxhaW46ICdUaGUgc2NpZW50aWZpYyBkaXNjb3ZlcnkgdGhhdCB0aW55LCBpbnZpc2libGUgbGl2aW5nIG9yZ2FuaXNtcyAobWljcm9iZXMpIGNhdXNlIG1hbnkgaW5mZWN0aW91cyBkaXNlYXNlcy4nLFxuICAgIGV4YW1wbGU6ICdXYXNoaW5nIGhhbmRzLCBib2lsaW5nIGRyaW5raW5nIHdhdGVyLCBhbmQgc3RlcmlsaXppbmcgbWVkaWNhbCB0b29scyBhbGwgY29tZSBmcm9tIEdlcm0gVGhlb3J5LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGF0aG9nZW4nLFxuICAgIHBsYWluOiAnQSBtaWNyb3Njb3BpYyBnZXJtXHUyMDE0c3VjaCBhcyBhIGJhY3Rlcml1bSBvciB2aXJ1c1x1MjAxNHRoYXQgY2FuIGVudGVyIGEgbGl2aW5nIGJvZHkgYW5kIG1ha2UgaXQgc2ljay4nLFxuICAgIGV4YW1wbGU6ICdUaGUgY2hvbGVyYSBwYXRob2dlbiBzcHJlYWRzIHdoZW4gY29udGFtaW5hdGVkIGRyaW5raW5nIHdhdGVyIGlzIHN3YWxsb3dlZC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VwaWRlbWlvbG9neScsXG4gICAgcGxhaW46ICdNZWRpY2FsIGRldGVjdGl2ZSB3b3JrISBUcmFja2luZyB3aGVyZSBhbmQgd2hlbiBwZW9wbGUgZ2V0IHNpY2sgb24gbWFwcyB0byBkaXNjb3ZlciB0aGUgdHJ1ZSBzb3VyY2Ugb2YgYW4gb3V0YnJlYWsuJyxcbiAgICBleGFtcGxlOiAnUGxvdHRpbmcgZXZlcnkgY2hvbGVyYSBjYXNlIG9uIGEgU29obyBzdHJlZXQgbWFwIHJldmVhbGVkIGEgdGlnaHQgY2x1c3RlciBhcm91bmQgQnJvYWQgU3RyZWV0LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3RlcmlsZScsXG4gICAgcGxhaW46ICdDb21wbGV0ZWx5IGZyZWUgb2YgbGl2aW5nIGdlcm1zIG9yIG1pY3JvYmVzLCB1c3VhbGx5IGFjaGlldmVkIGJ5IGJvaWxpbmcgb3IgaGlnaCBoZWF0LicsXG4gICAgZXhhbXBsZTogJ0JvaWxpbmcgbnV0cmllbnQgYnJvdGggaW5zaWRlIGEgZ2xhc3MgZmxhc2sga2lsbHMgYW55IG1pY3JvYmVzIGFscmVhZHkgaW5zaWRlIGl0LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTnV0cmllbnQgQnJvdGgnLFxuICAgIHBsYWluOiAnQSB3YXJtLCBmb29kLXJpY2ggbGlxdWlkIHNvdXAgdXNlZCBpbiBzY2llbmNlIGxhYnMgc28gdGlueSBtaWNyb2JlcyBoYXZlIGZvb2QgdG8gZ3JvdyBhbmQgbXVsdGlwbHkuJyxcbiAgICBleGFtcGxlOiAnQ2xlYXIgYW1iZXIgbnV0cmllbnQgYnJvdGggdHVybnMgY2xvdWR5IGFuZCBtdXJreSB3aGVuIG1pbGxpb25zIG9mIGJhY3RlcmlhIGdyb3cgaW5zaWRlIGl0LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ3VsdHVyZScsXG4gICAgcGxhaW46ICdHcm93aW5nIGEgZ3JvdXAgb2YgbWljcm9iZXMgb24gcHVycG9zZSBpbiBhIGNsZWFuIGxhYiBmbGFzayBvciBkaXNoIHNvIHNjaWVudGlzdHMgY2FuIHN0dWR5IHRoZW0gY2xvc2VseS4nLFxuICAgIGV4YW1wbGU6ICdEb2N0b3JzIGN1bHR1cmUgYSBkcm9wIG9mIHN1c3BlY3Qgd2F0ZXIgdG8gZ2F0aGVyIGVub3VnaCBiYWN0ZXJpYSB0byBpbnNwZWN0IHVuZGVyIGEgbWljcm9zY29wZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1Bvc3R1bGF0ZXMnLFxuICAgIHBsYWluOiAnQSBzdHJpY3QgNC1zdGVwIHNjaWVudGlmaWMgY2hlY2tsaXN0IHVzZWQgdG8gcHJvdmUgdGhhdCBvbmUgc3BlY2lmaWMgbWljcm9iZSB0cnVseSBjYXVzZXMgb25lIHNwZWNpZmljIGRpc2Vhc2UuJyxcbiAgICBleGFtcGxlOiAnS29jaFx1MjAxOXMgcG9zdHVsYXRlcyByZXF1aXJlIGZpbmRpbmcgdGhlIGdlcm0gaW4gc2ljayBwYXRpZW50cywgY3VsdHVyaW5nIGl0IHB1cmUsIGFuZCBpZGVudGlmeWluZyBpdCBjbGVhcmx5LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVmlicmlvIGNob2xlcmFlJyxcbiAgICBwbGFpbjogJ1RoZSBjdXJ2ZWQsIGNvbW1hLXNoYXBlZCBiYWN0ZXJpdW0gd2l0aCBhIHRpbnkgd2hpcC1saWtlIHRhaWwgdGhhdCBjYXVzZXMgY2hvbGVyYS4nLFxuICAgIGV4YW1wbGU6ICdVbmRlciBhIGZvY3VzZWQgbWljcm9zY29wZSwgVmlicmlvIGNob2xlcmFlIGxvb2tzIGxpa2UgdGlueSBzd2ltbWluZyBjb21tYXMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsQ2FzZXMoKTogQ2FzZVJlcG9ydFtdIHtcbiAgcmV0dXJuIFtcbiAgICB7XG4gICAgICBpZDogJ2Nhc2VfMScsXG4gICAgICBudW1iZXI6IDEsXG4gICAgICB0aXRsZTogJ1RhaWxvclx1MjAxOXMgU2hvcCAoNDAgQnJvYWQgU3QuKScsXG4gICAgICBhZGRyZXNzOiAnQnJvYWQgU3QuICYgQ2FtYnJpZGdlIFN0LicsXG4gICAgICBjbHVlOiAnRm91ciBtZW1iZXJzIG9mIHRoZSB0YWlsb3JcdTIwMTlzIGhvdXNlaG9sZCBmZWxsIGlsbCBvdmVybmlnaHQuIFRoZXkgZHJldyBhbGwgdGhlaXIgZHJpbmtpbmcgd2F0ZXIganVzdCBzdGVwcyBmcm9tIHRoZWlyIGZyb250IGRvb3IuJyxcbiAgICAgIG54OiAwLjQ5LFxuICAgICAgbnk6IDAuNDUsXG4gICAgICBjYXNlczogNCxcbiAgICAgIHBpbm5lZDogZmFsc2UsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2Nhc2VfMicsXG4gICAgICBudW1iZXI6IDIsXG4gICAgICB0aXRsZTogJ0Jha2VyXHUyMDE5cyBGYW1pbHkgKEJyb2FkICYgTGV4aW5ndG9uKScsXG4gICAgICBhZGRyZXNzOiAnQnJvYWQgU3QuICYgTGV4aW5ndG9uIFN0LicsXG4gICAgICBjbHVlOiAnVGhyZWUgaWxsbmVzc2VzIHJlcG9ydGVkIGFib3ZlIHRoZSBiYWtlcnkuIFRoZSBhcHByZW50aWNlIGZldGNoZWQgY29vbCBtb3JuaW5nIHdhdGVyIGZyb20gdGhlIEJyb2FkIFN0cmVldCBwdW1wLicsXG4gICAgICBueDogMC41NixcbiAgICAgIG55OiAwLjUwLFxuICAgICAgY2FzZXM6IDMsXG4gICAgICBwaW5uZWQ6IGZhbHNlLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdjYXNlXzMnLFxuICAgICAgbnVtYmVyOiAzLFxuICAgICAgdGl0bGU6ICdQcmludCBTaG9wIChQb2xhbmQgJiBCcm9hZCBTdC4pJyxcbiAgICAgIGFkZHJlc3M6ICdQb2xhbmQgU3QuICYgQnJvYWQgU3QuJyxcbiAgICAgIGNsdWU6ICdUd28geW91bmcgcHJpbnRlcnMgZHJhbmsgY29sZCB3YXRlciBmcm9tIEJyb2FkIFN0cmVldCBkdXJpbmcgdGhlaXIgbHVuY2ggYnJlYWsgYW5kIGZlbGwgc2ljayBieSBldmVuaW5nLicsXG4gICAgICBueDogMC40MyxcbiAgICAgIG55OiAwLjQxLFxuICAgICAgY2FzZXM6IDIsXG4gICAgICBwaW5uZWQ6IGZhbHNlLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdjYXNlXzQnLFxuICAgICAgbnVtYmVyOiA0LFxuICAgICAgdGl0bGU6ICdTZWFtc3RyZXNzIEZsYXQgKE1hcnNoYWxsIFN0LiknLFxuICAgICAgYWRkcmVzczogJ01hcnNoYWxsIFN0LiAmIEJyb2FkIFN0LicsXG4gICAgICBjbHVlOiAnVGhyZWUgbmVpZ2hib3JzIHNoYXJpbmcgb25lIGtldHRsZSBhbGwgdXNlZCB3YXRlciBmcm9tIHRoZSBCcm9hZCBTdHJlZXQgcHVtcFx1MjAxNG5ldmVyIGZyb20gQ2FybmFieSBTdHJlZXQuJyxcbiAgICAgIG54OiAwLjQyLFxuICAgICAgbnk6IDAuNTUsXG4gICAgICBjYXNlczogMyxcbiAgICAgIHBpbm5lZDogZmFsc2UsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2Nhc2VfNScsXG4gICAgICBudW1iZXI6IDUsXG4gICAgICB0aXRsZTogJ0NvYWNobWFrZXJcdTIwMTlzIFlhcmQgKEJlcndpY2sgU3QuKScsXG4gICAgICBhZGRyZXNzOiAnQmVyd2ljayBTdC4gJiBCcm9hZCBTdC4nLFxuICAgICAgY2x1ZTogJ0ZpdmUgY2FzZXMgaW4gb25lIGNvdXJ0eWFyZCEgV29ya2VycyB3YWxrZWQgdHdvIG1pbnV0ZXMgdG8gQnJvYWQgU3RyZWV0IGJlY2F1c2UgdGhleSBsaWtlZCBpdHMgY3Jpc3AgdGFzdGUuJyxcbiAgICAgIG54OiAwLjYxLFxuICAgICAgbnk6IDAuNDQsXG4gICAgICBjYXNlczogNSxcbiAgICAgIHBpbm5lZDogZmFsc2UsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2Nhc2VfNicsXG4gICAgICBudW1iZXI6IDYsXG4gICAgICB0aXRsZTogJ0Jyb2FkIFN0cmVldCBCcmV3ZXJ5IChDb250cm9sIENsdWUhKScsXG4gICAgICBhZGRyZXNzOiAnRWFzdCBCcm9hZCBTdC4gXHUyMDE0IDAgQ2FzZXMhJyxcbiAgICAgIGNsdWU6ICc3MCB3b3JrZXJzIGJyZWF0aGVkIHRoZSBleGFjdCBzYW1lIFNvaG8gYWlyXHUyMDE0eWV0IFpFUk8gZ290IGNob2xlcmEhIFdoeT8gVGhleSBkcmFuayBib2lsZWQgYWxlIGFuZCB1c2VkIHRoZWlyIG93biBkZWVwIHdlbGwsIG5ldmVyIHRoZSBzdHJlZXQgcHVtcC4nLFxuICAgICAgbng6IDAuNjgsXG4gICAgICBueTogMC41MixcbiAgICAgIGNhc2VzOiAwLFxuICAgICAgaXNDb250cm9sOiB0cnVlLFxuICAgICAgcGlubmVkOiBmYWxzZSxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFB1bXBzKCk6IFdhdGVyUHVtcERhdGFbXSB7XG4gIHJldHVybiBbXG4gICAge1xuICAgICAgaWQ6ICdwdW1wX2Jyb2FkJyxcbiAgICAgIG5hbWU6ICdCcm9hZCBTdHJlZXQgUHVtcCcsXG4gICAgICBueDogMC41MTUsXG4gICAgICBueTogMC40OTUsXG4gICAgICBjb250YW1pbmF0ZWQ6IHRydWUsXG4gICAgICBzYW1wbGVkOiBmYWxzZSxcbiAgICAgIGhhbmRsZVJlbW92ZWQ6IGZhbHNlLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdwdW1wX2Nhcm5hYnknLFxuICAgICAgbmFtZTogJ0Nhcm5hYnkgU3RyZWV0IFB1bXAnLFxuICAgICAgbng6IDAuMjUsXG4gICAgICBueTogMC41NCxcbiAgICAgIGNvbnRhbWluYXRlZDogZmFsc2UsXG4gICAgICBzYW1wbGVkOiBmYWxzZSxcbiAgICAgIGhhbmRsZVJlbW92ZWQ6IGZhbHNlLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdwdW1wX294Zm9yZCcsXG4gICAgICBuYW1lOiAnT3hmb3JkIE1hcmtldCBQdW1wJyxcbiAgICAgIG54OiAwLjQ4LFxuICAgICAgbnk6IDAuMjAsXG4gICAgICBjb250YW1pbmF0ZWQ6IGZhbHNlLFxuICAgICAgc2FtcGxlZDogZmFsc2UsXG4gICAgICBoYW5kbGVSZW1vdmVkOiBmYWxzZSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncHVtcF93YXJ3aWNrJyxcbiAgICAgIG5hbWU6ICdXYXJ3aWNrIFN0cmVldCBQdW1wJyxcbiAgICAgIG54OiAwLjMwLFxuICAgICAgbnk6IDAuNzgsXG4gICAgICBjb250YW1pbmF0ZWQ6IGZhbHNlLFxuICAgICAgc2FtcGxlZDogZmFsc2UsXG4gICAgICBoYW5kbGVSZW1vdmVkOiBmYWxzZSxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgY29uc3QgTUlDUk9CRV9PUFRJT05TOiBNaWNyb2JlT3B0aW9uW10gPSBbXG4gIHtcbiAgICBpZDogJ2NvY2N1cycsXG4gICAgbmFtZTogJ1N0YXBoeWxvY29jY3VzJyxcbiAgICBzaGFwZUxhYmVsOiAnUm91bmQgU3BoZXJlcycsXG4gICAgZGVzY3JpcHRpb246ICdDbHVzdGVyZWQgY2lyY3VsYXIgZG90cyBsaWtlIHRpbnkgZ3JhcGVzLicsXG4gICAgaXNDaG9sZXJhOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmFjaWxsdXMnLFxuICAgIG5hbWU6ICdCYWNpbGx1cycsXG4gICAgc2hhcGVMYWJlbDogJ1N0cmFpZ2h0IFJvZHMnLFxuICAgIGRlc2NyaXB0aW9uOiAnQm94eSwgc3RyYWlnaHQgcmVjdGFuZ3VsYXIgYmFycyBsaW5rZWQgaW4gY2hhaW5zLicsXG4gICAgaXNDaG9sZXJhOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAndmlicmlvJyxcbiAgICBuYW1lOiAnVmlicmlvIGNob2xlcmFlJyxcbiAgICBzaGFwZUxhYmVsOiAnQ3VydmVkIENvbW1hcycsXG4gICAgZGVzY3JpcHRpb246ICdDb21tYS1zaGFwZWQgY3VydmVkIHJvZHMgd2l0aCBhIHdoaXAtbGlrZSB0YWlsLicsXG4gICAgaXNDaG9sZXJhOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcGlyaWxsdW0nLFxuICAgIG5hbWU6ICdTcGlyaWxsdW0nLFxuICAgIHNoYXBlTGFiZWw6ICdUaWdodCBDb3Jrc2NyZXdzJyxcbiAgICBkZXNjcmlwdGlvbjogJ0xvbmcsIHJpZ2lkIHdhdnkgc3BpcmFscyB0d2lzdGVkIGxpa2UgYSBzY3Jldy4nLFxuICAgIGlzQ2hvbGVyYTogZmFsc2UsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgS09DSF9QT1NUVUxBVEVTID0gW1xuICAnMS4gRm91bmQgaW4gc2ljayBwYXRpZW50cycsXG4gICcyLiBHcm93biBpbiBwdXJlIGN1bHR1cmUnLFxuICAnMy4gTWF0Y2hlcyBkaXNlYXNlIHN5bXB0b21zJyxcbiAgJzQuIElkZW50aWZpZWQgdW5kZXIgbGVucycsXG5dO1xuIiwgImltcG9ydCB7IEdMT1NTQVJZLCBLT0NIX1BPU1RVTEFURVMsIE1JQ1JPQkVfT1BUSU9OUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU3RhdGVTbmFwc2hvdCwgTWVudG9yTWVzc2FnZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBnZXRTcGVjaW1lblN2ZyhpZDogc3RyaW5nKTogc3RyaW5nIHtcbiAgaWYgKGlkID09PSAnY29jY3VzJykge1xuICAgIHJldHVybiBgPHN2ZyB2aWV3Qm94PVwiMCAwIDgwIDUwXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XG4gICAgICA8Y2lyY2xlIGN4PVwiMjhcIiBjeT1cIjI0XCIgcj1cIjZcIiBmaWxsPVwiIzJkNmY3YVwiIHN0cm9rZT1cIiMxYjQ0NGJcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICA8Y2lyY2xlIGN4PVwiNDBcIiBjeT1cIjE4XCIgcj1cIjZcIiBmaWxsPVwiIzJkNmY3YVwiIHN0cm9rZT1cIiMxYjQ0NGJcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICA8Y2lyY2xlIGN4PVwiNDJcIiBjeT1cIjMxXCIgcj1cIjZcIiBmaWxsPVwiIzJkNmY3YVwiIHN0cm9rZT1cIiMxYjQ0NGJcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICA8Y2lyY2xlIGN4PVwiNTJcIiBjeT1cIjI0XCIgcj1cIjZcIiBmaWxsPVwiIzJkNmY3YVwiIHN0cm9rZT1cIiMxYjQ0NGJcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICA8Y2lyY2xlIGN4PVwiMzFcIiBjeT1cIjM1XCIgcj1cIjUuNVwiIGZpbGw9XCIjMmQ2ZjdhXCIgc3Ryb2tlPVwiIzFiNDQ0YlwiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICA8L3N2Zz5gO1xuICB9XG4gIGlmIChpZCA9PT0gJ2JhY2lsbHVzJykge1xuICAgIHJldHVybiBgPHN2ZyB2aWV3Qm94PVwiMCAwIDgwIDUwXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XG4gICAgICA8cmVjdCB4PVwiMTBcIiB5PVwiMTlcIiB3aWR0aD1cIjE4XCIgaGVpZ2h0PVwiMTBcIiByeD1cIjNcIiBmaWxsPVwiIzJkNmY3YVwiIHN0cm9rZT1cIiMxYjQ0NGJcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICA8cmVjdCB4PVwiMzFcIiB5PVwiMTlcIiB3aWR0aD1cIjE4XCIgaGVpZ2h0PVwiMTBcIiByeD1cIjNcIiBmaWxsPVwiIzJkNmY3YVwiIHN0cm9rZT1cIiMxYjQ0NGJcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICA8cmVjdCB4PVwiNTJcIiB5PVwiMTlcIiB3aWR0aD1cIjE4XCIgaGVpZ2h0PVwiMTBcIiByeD1cIjNcIiBmaWxsPVwiIzJkNmY3YVwiIHN0cm9rZT1cIiMxYjQ0NGJcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgPC9zdmc+YDtcbiAgfVxuICBpZiAoaWQgPT09ICd2aWJyaW8nKSB7XG4gICAgcmV0dXJuIGA8c3ZnIHZpZXdCb3g9XCIwIDAgODAgNTBcIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cbiAgICAgIDxwYXRoIGQ9XCJNIDM4IDMwIFEgNDggMTUgNjIgMjFcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMxZDViNjZcIiBzdHJva2Utd2lkdGg9XCI3LjVcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgPHBhdGggZD1cIk0gMzUgMzEgUSAyNCAzOCAxNCAyNyBRIDEwIDIzIDYgMjZcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMzYjg2OTFcIiBzdHJva2Utd2lkdGg9XCIyXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICA8L3N2Zz5gO1xuICB9XG4gIC8vIHNwaXJpbGx1bVxuICByZXR1cm4gYDxzdmcgdmlld0JveD1cIjAgMCA4MCA1MFwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPlxuICAgIDxwYXRoIGQ9XCJNIDggMjYgUSAxNiAxMCAyNCAyNiBUIDQwIDI2IFQgNTYgMjYgVCA3MiAyNlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzJkNmY3YVwiIHN0cm9rZS13aWR0aD1cIjQuNVwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIi8+XG4gIDwvc3ZnPmA7XG59XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHNjZW5lOiBHYW1lU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IEdhbWVBdWRpbztcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBwaGFzZVBpbGxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLXBpbGxzJykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBib3R0b21EcmF3ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWRyYXdlcicpITtcbiAgcHJpdmF0ZSBkcmF3ZXJDb250ZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYXdlci1jb250ZW50JykhO1xuXG4gIHByaXZhdGUgbWVudG9yTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWVudG9yLW1vZGFsJykhO1xuICBwcml2YXRlIG1lbnRvclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21lbnRvci10aXRsZScpITtcbiAgcHJpdmF0ZSBtZW50b3JCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21lbnRvci1ib2R5JykhO1xuICBwcml2YXRlIG1lbnRvclRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZW50b3ItdGlwJykhO1xuICBwcml2YXRlIGJ0bk1lbnRvck5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1lbnRvci1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY3VycmVudE1lbnRvckRpc21pc3M/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgdm9jYWJQb3BvdmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZvY2FiLXBvcG92ZXInKSE7XG4gIHByaXZhdGUgdm9jYWJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2NhYi10aXRsZScpITtcbiAgcHJpdmF0ZSB2b2NhYkxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm9jYWItbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5Wb2NhYkNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12b2NhYi1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgdmljdG9yeVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc2NvcmUnKSE7XG4gIHByaXZhdGUgYnRuVmljdG9yeUdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGxheUFnYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogR2FtZVNjZW5lLCBhdWRpbzogR2FtZUF1ZGlvKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzUmVhZHkoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhZ2VfdHVybicpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVmljdG9yeUdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdwYWdlX3R1cm4nKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTWVudG9yTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFnZV90dXJuJyk7XG4gICAgICB0aGlzLm1lbnRvck1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgY2IgPSB0aGlzLmN1cnJlbnRNZW50b3JEaXNtaXNzO1xuICAgICAgdGhpcy5jdXJyZW50TWVudG9yRGlzbWlzcyA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjYikgY2IoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVm9jYWJDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFnZV90dXJuJyk7XG4gICAgICB0aGlzLnZvY2FiUG9wb3Zlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMudm9jYWJQb3BvdmVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy52b2NhYlBvcG92ZXIpIHtcbiAgICAgICAgdGhpcy52b2NhYlBvcG92ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYXlBZ2Fpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIERlbGVnYXRlIGNsaWNrcyBvbiBhbnkgLnZvY2FiLXRlcm0gc3BhbiBhbnl3aGVyZSBpbiB0aGUgVUlcbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBjb25zdCB2b2NhYkVsID0gdGFyZ2V0Py5jbG9zZXN0Py4oJy52b2NhYi10ZXJtJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHZvY2FiRWwpIHtcbiAgICAgICAgY29uc3QgdGVybSA9IHZvY2FiRWwuZ2V0QXR0cmlidXRlKCdkYXRhLXRlcm0nKTtcbiAgICAgICAgaWYgKHRlcm0pIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhZ2VfdHVybicpO1xuICAgICAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KHRlcm0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTdWJzY3JpYmUgdG8gR2FtZVNjZW5lIGV2ZW50c1xuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdyZWFkeScsICgpID0+IHtcbiAgICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnQmVnaW4gSW52ZXN0aWdhdGlvbic7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ3N0YXRlJywgKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLnJlbmRlclN0YXRlKHNuYXApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ21lbnRvcicsIChtc2c6IE1lbnRvck1lc3NhZ2UpID0+IHtcbiAgICAgIHRoaXMuc2hvd01lbnRvcihtc2cpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ3RvYXN0JywgKHRleHQ6IHN0cmluZykgPT4ge1xuICAgICAgdGhpcy5zaG93VG9hc3QodGV4dCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dNZW50b3IobXNnOiBNZW50b3JNZXNzYWdlKTogdm9pZCB7XG4gICAgdGhpcy5tZW50b3JUaXRsZS50ZXh0Q29udGVudCA9IG1zZy50aXRsZTtcbiAgICB0aGlzLm1lbnRvckJvZHkuaW5uZXJIVE1MID0gbXNnLmJvZHlIdG1sO1xuICAgIHRoaXMubWVudG9yVGlwLmlubmVySFRNTCA9IG1zZy50aXBIdG1sO1xuICAgIHRoaXMuYnRuTWVudG9yTmV4dC50ZXh0Q29udGVudCA9IG1zZy5idXR0b25MYWJlbDtcbiAgICB0aGlzLmN1cnJlbnRNZW50b3JEaXNtaXNzID0gbXNnLm9uRGlzbWlzcztcbiAgICB0aGlzLm1lbnRvck1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QodGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCAzNDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5KGhpZ2hsaWdodFRlcm0/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoaGlnaGxpZ2h0VGVybSkge1xuICAgICAgY29uc3QgZm91bmQgPSBHTE9TU0FSWS5maW5kKChnKSA9PiBnLnRlcm0udG9Mb3dlckNhc2UoKSA9PT0gaGlnaGxpZ2h0VGVybS50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChmb3VuZCkge1xuICAgICAgICB0aGlzLnZvY2FiVGl0bGUudGV4dENvbnRlbnQgPSBgVGVybTogJHtmb3VuZC50ZXJtfWA7XG4gICAgICAgIHRoaXMudm9jYWJMaXN0LmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidm9jYWItZW50cnlcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2b2NhYi1lbnRyeS13b3JkXCI+JHtmb3VuZC50ZXJtfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWVudHJ5LWRlZlwiPiR7Zm91bmQucGxhaW59PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidm9jYWItZW50cnktZGVmXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjhweDsgY29sb3I6IHZhcigtLWluay1tdXRlZCk7XCI+PHN0cm9uZz4xODU0IEV4YW1wbGU6PC9zdHJvbmc+ICR7Zm91bmQuZXhhbXBsZX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwibWFyZ2luLXRvcDoxMnB4O1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1zaG93LWFsbC12b2NhYlwiIGNsYXNzPVwiYnRuIGJ0bi1zbSBidG4tdGVhbFwiIHR5cGU9XCJidXR0b25cIj5WaWV3IEZ1bGwgR2xvc3NhcnkgKCR7R0xPU1NBUlkubGVuZ3RofSBUZXJtcyk8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgICAgY29uc3QgYnRuQWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zaG93LWFsbC12b2NhYicpO1xuICAgICAgICBidG5BbGw/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuR2xvc3NhcnkoKSk7XG4gICAgICAgIHRoaXMudm9jYWJQb3BvdmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy52b2NhYlRpdGxlLnRleHRDb250ZW50ID0gJ1ZpY3RvcmlhbiBTY2llbmNlIEdsb3NzYXJ5JztcbiAgICB0aGlzLnZvY2FiTGlzdC5pbm5lckhUTUwgPSBHTE9TU0FSWS5tYXAoXG4gICAgICAoZykgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWVudHJ5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2b2NhYi1lbnRyeS13b3JkXCI+JHtnLnRlcm19PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2b2NhYi1lbnRyeS1kZWZcIj4ke2cucGxhaW59PC9kaXY+XG4gICAgICA8L2Rpdj5gXG4gICAgKS5qb2luKCcnKTtcbiAgICB0aGlzLnZvY2FiUG9wb3Zlci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3RhdGUoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuXG4gICAgY29uc3QgaXNUaXRsZSA9IHNuYXAucGhhc2UgPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNWaWN0b3J5ID0gc25hcC5waGFzZSA9PT0gJ3ZpY3RvcnknO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuYm90dG9tRHJhd2VyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUgfHwgaXNWaWN0b3J5KTtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNWaWN0b3J5KTtcblxuICAgIGlmIChpc1ZpY3RvcnkpIHtcbiAgICAgIHRoaXMudmljdG9yeVNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuICAgICAgdGhpcy5tZW50b3JNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGhhc2UgYnJlYWRjcnVtYiBwaWxsc1xuICAgIGNvbnN0IG9yZGVyID0gWydtYXAnLCAnZmxhc2snLCAnbWljcm9zY29wZSddO1xuICAgIGNvbnN0IGN1cnJlbnRJZHggPSBpc1ZpY3RvcnkgPyAzIDogb3JkZXIuaW5kZXhPZihzbmFwLnBoYXNlKTtcbiAgICB0aGlzLnBoYXNlUGlsbHMucXVlcnlTZWxlY3RvckFsbCgnLnBoYXNlLXBpbGwnKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgY29uc3QgcCA9IGVsLmdldEF0dHJpYnV0ZSgnZGF0YS1waGFzZScpIHx8ICcnO1xuICAgICAgY29uc3QgaWR4ID0gb3JkZXIuaW5kZXhPZihwKTtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlkeCA9PT0gY3VycmVudElkeCk7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgaWR4IDwgY3VycmVudElkeCk7XG4gICAgfSk7XG5cbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ21hcCcpIHtcbiAgICAgIHRoaXMucmVuZGVyTWFwRHJhd2VyKHNuYXApO1xuICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ2ZsYXNrJykge1xuICAgICAgdGhpcy5yZW5kZXJGbGFza0RyYXdlcihzbmFwKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdtaWNyb3Njb3BlJykge1xuICAgICAgdGhpcy5yZW5kZXJNaWNyb3Njb3BlRHJhd2VyKHNuYXApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWFwRHJhd2VyKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKHNuYXAubWFwU3ViU3RlcCA9PT0gJ3Bpbm5pbmcnKSB7XG4gICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnNjZW5lLmdldEFjdGl2ZUNhc2UoKTtcbiAgICAgIGlmICghYWN0aXZlKSByZXR1cm47XG4gICAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgICBjb25zdCBhY3Rpb25WZXJiID0gaXNDb2Fyc2UgPyAnVGFwJyA6ICdDbGljayc7XG4gICAgICB0aGlzLmRyYXdlckNvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZHJhd2VyLXJvd1wiPlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmbGV4OjE7IG1pbi13aWR0aDoyMjBweDtcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItdGl0bGVcIj5DYXNlICMke2FjdGl2ZS5udW1iZXJ9IG9mICR7c25hcC50b3RhbENhc2VzfTogJHthY3RpdmUudGl0bGV9PC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImRyYXdlci10ZXh0XCI+JHthY3RpdmUuY2x1ZX08L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZHJhd2VyLW1ldGFcIj5Mb2NhdGlvbjogJHthY3RpdmUuYWRkcmVzc30gXHUyMDIyICR7YWN0aW9uVmVyYn0gdGhlIHB1bHNpbmcgdGFyZ2V0IG9uIHRoZSBtYXAgdG8gcGluITwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItYnV0dG9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1waW4tYXNzaXN0XCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+UGluIENhc2UgIyR7YWN0aXZlLm51bWJlcn08L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1waW4tYXNzaXN0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5waW5BY3RpdmVDYXNlKCkpO1xuICAgIH0gZWxzZSBpZiAoc25hcC5tYXBTdWJTdGVwID09PSAnc2FtcGxpbmcnKSB7XG4gICAgICBjb25zdCBwdW1wcyA9IHRoaXMuc2NlbmUuZ2V0UHVtcHMoKTtcbiAgICAgIGNvbnN0IGJyb2FkRG9uZSA9IEJvb2xlYW4ocHVtcHMuZmluZCgocCkgPT4gcC5pZCA9PT0gJ3B1bXBfYnJvYWQnKT8uc2FtcGxlZCk7XG4gICAgICBjb25zdCBjbGVhbkRvbmUgPSBwdW1wcy5zb21lKChwKSA9PiAhcC5jb250YW1pbmF0ZWQgJiYgcC5zYW1wbGVkKTtcbiAgICAgIHRoaXMuZHJhd2VyQ29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItcm93XCI+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImZsZXg6MTsgbWluLXdpZHRoOjIyMHB4O1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRyYXdlci10aXRsZVwiPlN0ZXAgMjogQ29sbGVjdCBXYXRlciBTYW1wbGVzICgke3NuYXAuc2FtcGxlZFB1bXBzfS8yIE5lZWRlZCk8L2Rpdj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwiZHJhd2VyLXRleHRcIj5UYXAgdGhlIDxzdHJvbmc+QnJvYWQgU3RyZWV0IFB1bXA8L3N0cm9uZz4gYW5kIG9uZSBjbGVhbiBwdW1wIChsaWtlIENhcm5hYnkgU3RyZWV0KSBvbiB0aGUgbWFwIHRvIGNvbXBhcmUgdGhlaXIgd2F0ZXIgZm9yIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIlBhdGhvZ2VuXCI+UGF0aG9nZW5zPC9zcGFuPi48L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZHJhd2VyLW1ldGFcIj5Ccm9hZCBTdC4gUHVtcDogJHticm9hZERvbmUgPyAnU2FtcGxlZCBcdTI3MTMnIDogJ05lZWRlZCd9IFx1MjAyMiBDb21wYXJpc29uIFB1bXA6ICR7Y2xlYW5Eb25lID8gJ1NhbXBsZWQgXHUyNzEzJyA6ICdOZWVkZWQnfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItYnV0dG9uc1wiPlxuICAgICAgICAgICAgJHshYnJvYWREb25lID8gJzxidXR0b24gaWQ9XCJidG4tc2FtcGxlLWJyb2FkXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLXNtXCIgdHlwZT1cImJ1dHRvblwiPlNhbXBsZSBCcm9hZCBTdC48L2J1dHRvbj4nIDogJyd9XG4gICAgICAgICAgICAkeyFjbGVhbkRvbmUgPyAnPGJ1dHRvbiBpZD1cImJ0bi1zYW1wbGUtY2xlYW5cIiBjbGFzcz1cImJ0biBidG4tdGVhbCBidG4tc21cIiB0eXBlPVwiYnV0dG9uXCI+U2FtcGxlIENhcm5hYnkgU3QuPC9idXR0b24+JyA6ICcnfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNhbXBsZS1icm9hZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUuc2FtcGxlUHVtcEJ5SWQoJ3B1bXBfYnJvYWQnKSk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNhbXBsZS1jbGVhbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUuc2FtcGxlUHVtcEJ5SWQoJ3B1bXBfY2FybmFieScpKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAubWFwU3ViU3RlcCA9PT0gJ2hhbmRsZScpIHtcbiAgICAgIHRoaXMuZHJhd2VyQ29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItcm93XCI+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImZsZXg6MTsgbWluLXdpZHRoOjIyMHB4O1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRyYXdlci10aXRsZVwiPlN0ZXAgMzogU3RvcCB0aGUgU29obyBPdXRicmVhayE8L2Rpdj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwiZHJhd2VyLXRleHRcIj5Zb3VyIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIkVwaWRlbWlvbG9neVwiPkVwaWRlbWlvbG9neTwvc3Bhbj4gbWFwICZhbXA7IHdhdGVyIHNhbXBsZXMgY29udmluY2VkIHRoZSBvZmZpY2lhbHMhIFJlbW92ZSB0aGUgQnJvYWQgU3RyZWV0IHB1bXAgaGFuZGxlIHRvIGhhbHQgdGhlIG91dGJyZWFrLjwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZHJhd2VyLWJ1dHRvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmVtb3ZlLWhhbmRsZVwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPlJlbW92ZSBQdW1wIEhhbmRsZTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlbW92ZS1oYW5kbGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLnJlbW92ZUJyb2FkU3RyZWV0SGFuZGxlKCkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRyYXdlckNvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZHJhd2VyLXJvd1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItdGl0bGVcIiBzdHlsZT1cImNvbG9yOiB2YXIoLS1zYWdlKTsgbWFyZ2luOjA7XCI+QnJvYWQgU3RyZWV0IFB1bXAgRGlzYWJsZWQhIEFkdmFuY2luZyB0byBTdGVyaWxpdHkgTGFiXHUyMDI2PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZsYXNrRHJhd2VyKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IHNuYXAuZmxhc2tTdWJTdGVwO1xuICAgIGxldCBkZXNjID0gJyc7XG4gICAgaWYgKHN0ZXAgPT09ICdyZWFkeScpIHtcbiAgICAgIGRlc2MgPSAnRmlyc3QsIGJvaWwgYm90aCBmbGFza3Mgb2YgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiTnV0cmllbnQgQnJvdGhcIj5OdXRyaWVudCBCcm90aDwvc3Bhbj4gdG8gbWFrZSB0aGVtIGNvbXBsZXRlbHkgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiU3RlcmlsZVwiPlN0ZXJpbGU8L3NwYW4+Lic7XG4gICAgfSBlbHNlIGlmIChzdGVwID09PSAnYm9pbGVkJykge1xuICAgICAgZGVzYyA9ICdCb3RoIGZsYXNrcyBhcmUgbm93IHN0ZXJpbGUhIExldCA0OCBob3VycyBwYXNzIHRvIG9ic2VydmUgd2hhdCBoYXBwZW5zIGFzIGFpcmJvcm5lIGR1c3QgZHJpZnRzIGFyb3VuZCB0aGUgbGFiLic7XG4gICAgfSBlbHNlIGlmIChzdGVwID09PSAnd2FpdGVkJykge1xuICAgICAgZGVzYyA9ICdUaGUgUy1jdXJ2ZSB0cmFwcGVkIGR1c3QgaW4gRmxhc2sgQiEgTm93IHNuYXAgdGhlIHN3YW4tbmVjayBvcGVuIHRvIHByb3ZlIGFpcmJvcm5lIG1pY3JvYmVzIGNsb3VkIHRoZSBzdGVyaWxlIGJyb3RoLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRlc2MgPSAnRXhwZXJpbWVudCBjb21wbGV0ZSEgR2VybXMgdHJhdmVsIG9uIGFpcmJvcm5lIGR1c3RcdTIwMTRkaXNwcm92aW5nIFNwb250YW5lb3VzIEdlbmVyYXRpb24uJztcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdlckNvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImRyYXdlci1yb3dcIj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImZsZXg6MTsgbWluLXdpZHRoOjIyMHB4O1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItdGl0bGVcIj5QYXN0ZXVyXHUyMDE5cyBTd2FuLU5lY2sgU3RlcmlsaXR5IEV4cGVyaW1lbnQ8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImRyYXdlci10ZXh0XCI+JHtkZXNjfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItYnV0dG9uc1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tYm9pbFwiIGNsYXNzPVwiYnRuICR7c3RlcCA9PT0gJ3JlYWR5JyA/ICdidG4tcHJpbWFyeScgOiAnJ31cIiB0eXBlPVwiYnV0dG9uXCIgJHtzdGVwICE9PSAncmVhZHknID8gJ2Rpc2FibGVkJyA6ICcnfT4xLiBCb2lsIEJyb3RoPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi13YWl0XCIgY2xhc3M9XCJidG4gJHtzdGVwID09PSAnYm9pbGVkJyA/ICdidG4tcHJpbWFyeScgOiAnJ31cIiB0eXBlPVwiYnV0dG9uXCIgJHtzdGVwICE9PSAnYm9pbGVkJyA/ICdkaXNhYmxlZCcgOiAnJ30+Mi4gV2FpdCA0OCBIb3VyczwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tc25hcFwiIGNsYXNzPVwiYnRuICR7c3RlcCA9PT0gJ3dhaXRlZCcgPyAnYnRuLXByaW1hcnknIDogJyd9XCIgdHlwZT1cImJ1dHRvblwiICR7c3RlcCAhPT0gJ3dhaXRlZCcgPyAnZGlzYWJsZWQnIDogJyd9PjMuIFNuYXAgU3dhbi1OZWNrPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYm9pbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUuYm9pbEZsYXNrcygpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXdhaXQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLndhaXRGb3J0eUVpZ2h0SG91cnMoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zbmFwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5zbmFwU3dhbk5lY2soKSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1pY3Jvc2NvcGVEcmF3ZXIoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBwb3N0dWxhdGVzSHRtbCA9IEtPQ0hfUE9TVFVMQVRFUy5tYXAoKGxhYmVsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGRvbmUgPSBpZHggPCBzbmFwLnBvc3R1bGF0ZXNDb21wbGV0ZWQ7XG4gICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwicG9zdHVsYXRlLWNoaXAgJHtkb25lID8gJ2NoZWNrZWQnIDogJyd9XCI+JHtkb25lID8gJ1x1MjcxMyAnIDogJyd9JHtsYWJlbH08L3NwYW4+YDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIGlmIChzbmFwLm1pY3Jvc2NvcGVTdWJTdGVwID09PSAnY3VsdHVyZScpIHtcbiAgICAgIHRoaXMuZHJhd2VyQ29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJwb3N0dWxhdGVzLWJhclwiPiR7cG9zdHVsYXRlc0h0bWx9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItcm93XCI+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImZsZXg6MTsgbWluLXdpZHRoOjIyMHB4O1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRyYXdlci10aXRsZVwiPktvY2hcdTIwMTlzIFBvc3R1bGF0ZXM6IEdyb3cgYSBQdXJlIEN1bHR1cmU8L2Rpdj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwiZHJhd2VyLXRleHRcIj5Jbm9jdWxhdGUgc3RlcmlsZSA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJOdXRyaWVudCBCcm90aFwiPk51dHJpZW50IEJyb3RoPC9zcGFuPiB3aXRoIGEgZHJvcCBvZiBCcm9hZCBTdHJlZXQgd2F0ZXIgdG8gZ3JvdyBhIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIkN1bHR1cmVcIj5DdWx0dXJlPC9zcGFuPiBmb3IgdGhlIG1pY3Jvc2NvcGUuPC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItYnV0dG9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jdWx0dXJlXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+Q3VsdHVyZSBXYXRlciBTYW1wbGU8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jdWx0dXJlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5jdWx0dXJlU2FtcGxlKCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHdyb25nU2V0ID0gdGhpcy5zY2VuZS5nZXRXcm9uZ01pY3JvYmVJZHMoKTtcbiAgICBjb25zdCBjYXJkc0h0bWwgPSBNSUNST0JFX09QVElPTlMubWFwKChvcHQpID0+IHtcbiAgICAgIGNvbnN0IGlzV3JvbmcgPSB3cm9uZ1NldC5oYXMob3B0LmlkKTtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJzcGVjaW1lbi1jYXJkICR7aXNXcm9uZyA/ICd3cm9uZycgOiAnJ31cIiBkYXRhLW1pY3JvYmU9XCIke29wdC5pZH1cIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgJHtnZXRTcGVjaW1lblN2ZyhvcHQuaWQpfVxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3BlY2ltZW4tbmFtZVwiPiR7b3B0Lm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3BlY2ltZW4tZGVzY1wiPiR7b3B0LnNoYXBlTGFiZWx9PC9zcGFuPlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLmRyYXdlckNvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1pY3Jvc2NvcGUtY29udHJvbHNcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBvc3R1bGF0ZXMtYmFyXCI+JHtwb3N0dWxhdGVzSHRtbH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZvY3VzLXJvd1wiPlxuICAgICAgICAgIDxsYWJlbCBmb3I9XCJmb2N1cy1zbGlkZXJcIiBzdHlsZT1cImZvbnQtd2VpZ2h0OjcwMDsgZm9udC1zaXplOjE0cHg7IHdoaXRlLXNwYWNlOm5vd3JhcDtcIj5cbiAgICAgICAgICAgIEJyYXNzIEZvY3VzIFdoZWVsOiA8c3BhbiBpZD1cImZvY3VzLXN0YXR1c1wiIHN0eWxlPVwiY29sb3I6JHtzbmFwLmluRm9jdXMgPyAndmFyKC0tc2FnZSknIDogJ3ZhcigtLWNyaW1zb24pJ307XCI+JHtzbmFwLmluRm9jdXMgPyAnU0hBUlAgRk9DVVMgXHUyNzEzJyA6IGAke3NuYXAuZm9jdXNWYWx1ZX0lIChCbHVycnkpYH08L3NwYW4+XG4gICAgICAgICAgPC9sYWJlbD5cbiAgICAgICAgICA8aW5wdXQgaWQ9XCJmb2N1cy1zbGlkZXJcIiBjbGFzcz1cImZvY3VzLXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIxMDBcIiB2YWx1ZT1cIiR7c25hcC5mb2N1c1ZhbHVlfVwiIC8+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY2ltZW4tZ3JpZFwiIGlkPVwic3BlY2ltZW4tZ3JpZFwiPiR7Y2FyZHNIdG1sfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGNvbnN0IHNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2N1cy1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICBjb25zdCBzdGF0dXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2N1cy1zdGF0dXMnKTtcbiAgICBzbGlkZXI/LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gTnVtYmVyKHNsaWRlci52YWx1ZSk7XG4gICAgICB0aGlzLnNjZW5lLnNldE1pY3Jvc2NvcGVGb2N1cyh2YWwpO1xuICAgICAgY29uc3Qgc2hhcnAgPSB2YWwgPj0gNjcgJiYgdmFsIDw9IDg1O1xuICAgICAgaWYgKHN0YXR1c0VsKSB7XG4gICAgICAgIHN0YXR1c0VsLnRleHRDb250ZW50ID0gc2hhcnAgPyAnU0hBUlAgRk9DVVMgXHUyNzEzJyA6IGAke3ZhbH0lIChCbHVycnkpYDtcbiAgICAgICAgc3RhdHVzRWwuc3R5bGUuY29sb3IgPSBzaGFycCA/ICd2YXIoLS1zYWdlKScgOiAndmFyKC0tY3JpbXNvbiknO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5kcmF3ZXJDb250ZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5zcGVjaW1lbi1jYXJkJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkID0gYnRuLmdldEF0dHJpYnV0ZSgnZGF0YS1taWNyb2JlJyk7XG4gICAgICAgIGlmIChpZCkgdGhpcy5zY2VuZS5zZWxlY3RNaWNyb2JlKGlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3Mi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QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsU0FBUztBQUFBLElBQ25CO0FBRUEsVUFBTSxhQUFhLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHekMsZUFBVyxPQUFPLEtBQUssZUFBQUEsUUFBTyxLQUFLLE9BQU8sT0FBTyxNQUFNO0FBQ3JELFlBQU0sU0FBUyxXQUFXO0FBQzFCLGNBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDbEQsVUFBRSxlQUFlO0FBQUEsTUFDbkIsQ0FBQztBQUFBLElBQ0gsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxVQUFVLFlBQVk7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixvQkFBVSxlQUFlLEVBQUU7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixtQkFBVyxNQUFNLE1BQU0sV0FBVztBQUFBLE1BQ3BDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsbUJBQVcsTUFBTSxPQUFPLFdBQVc7QUFBQSxNQUNyQztBQUFBLE1BQ0EsWUFBWTtBQUNWLGtCQUFVLFVBQVU7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsWUFBWSxPQUFrQjtBQUM1QixrQkFBVSxZQUFZLEtBQUs7QUFBQSxNQUM3QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
