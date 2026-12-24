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

  // ../tmp/pf-build-phaser-shim-MkDMhm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-MkDMhm/phaser-global-shim.cjs"(exports, module) {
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
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "caravans_timbuktu_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/desert_theme.mp3",
          click: "assets/audio/sfx_click.wav",
          coin: "assets/audio/sfx_coin.wav",
          caravan: "assets/audio/sfx_caravan.wav",
          water: "assets/audio/sfx_water.wav",
          sandstorm: "assets/audio/sfx_sandstorm.wav",
          scroll: "assets/audio/sfx_scroll.wav",
          alert: "assets/audio/sfx_alert.wav",
          victory: "assets/audio/sfx_victory.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key) {
      this.audio.playSfx(key, { jitter: 0.05 });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var MAP_NODES = {
    taghaza: {
      id: "taghaza",
      name: "Taghaza Salt Mines",
      shortName: "Taghaza",
      role: "Loads 20 Salt Blocks",
      spriteKey: "node_salt_mine",
      nx: 0.16,
      ny: 0.29,
      baseScale: 0.44,
      neighbors: ["oasis_west"]
    },
    oasis_west: {
      id: "oasis_west",
      name: "Araouane Oasis",
      shortName: "Araouane Oasis",
      role: "Refills Water to 100%",
      spriteKey: "node_oasis",
      nx: 0.26,
      ny: 0.5,
      baseScale: 0.42,
      neighbors: ["taghaza", "timbuktu", "bure"]
    },
    bure: {
      id: "bure",
      name: "Bure Goldfields",
      shortName: "Bure Gold",
      role: "Trades Salt for 4x Gold",
      spriteKey: "node_goldfields",
      nx: 0.17,
      ny: 0.77,
      baseScale: 0.45,
      neighbors: ["oasis_west", "timbuktu"]
    },
    timbuktu: {
      id: "timbuktu",
      name: "Timbuktu & Sankore",
      shortName: "Timbuktu",
      role: "Libraries, Stars & Hub",
      spriteKey: "node_timbuktu",
      nx: 0.45,
      ny: 0.68,
      baseScale: 0.42,
      neighbors: ["oasis_west", "bure", "oasis_east"]
    },
    oasis_east: {
      id: "oasis_east",
      name: "Tamanrasset Oasis",
      shortName: "Tamanrasset",
      role: "Pilgrimage Water Stop",
      spriteKey: "node_oasis",
      nx: 0.66,
      ny: 0.48,
      baseScale: 0.42,
      neighbors: ["timbuktu", "cairo"]
    },
    cairo: {
      id: "cairo",
      name: "Cairo Market",
      shortName: "Cairo",
      role: "Disburse Gold & Prestige",
      spriteKey: "node_cairo",
      nx: 0.85,
      ny: 0.34,
      baseScale: 0.42,
      neighbors: ["oasis_east"]
    }
  };
  var ROUTE_EDGES = [
    { id: "taghaza-oasis_west", from: "taghaza", to: "oasis_west", distance: 5.5, waterCost: 22 },
    { id: "oasis_west-bure", from: "oasis_west", to: "bure", distance: 6, waterCost: 24 },
    { id: "oasis_west-timbuktu", from: "oasis_west", to: "timbuktu", distance: 5.2, waterCost: 18 },
    { id: "bure-timbuktu", from: "bure", to: "timbuktu", distance: 5.8, waterCost: 16 },
    { id: "timbuktu-oasis_east", from: "timbuktu", to: "oasis_east", distance: 7, waterCost: 28 },
    { id: "oasis_east-cairo", from: "oasis_east", to: "cairo", distance: 6.5, waterCost: 26 }
  ];
  function findEdge(a, b) {
    return ROUTE_EDGES.find(
      (e) => e.from === a && e.to === b || e.from === b && e.to === a
    );
  }
  var STAR_CHART_TIERS = [
    {
      level: 1,
      name: "Saharan Compass Scrolls",
      cost: 70,
      speedBonus: 0.25,
      scholarshipReward: 14,
      description: "Caravans travel 25% faster along all desert routes.",
      historicalNote: "Timbuktu scholars copied navigational treatises that helped guides track desert landmarks across shifting dunes."
    },
    {
      level: 2,
      name: "Sankore Astrolabe Tables",
      cost: 120,
      speedBonus: 0.5,
      scholarshipReward: 18,
      description: "Caravans travel 50% faster and lose less speed in sandstorms.",
      historicalNote: "Astronomers in Mali used brass astrolabes and star tables to measure latitude and navigate safely by night."
    },
    {
      level: 3,
      name: "Grand Celestial Star Charts",
      cost: 180,
      speedBonus: 0.8,
      scholarshipReward: 24,
      description: "Caravans travel 80% faster across the entire Sahara network.",
      historicalNote: "Hundreds of thousands of manuscripts in Timbuktu covered astronomy, mathematics, law, and medicine."
    }
  ];
  var LIBRARY_GRANT_BASE_COST = 65;
  var LIBRARY_GRANT_STEP_COST = 25;
  var LIBRARY_SCHOLARSHIP_REWARD = 14;
  var NEW_CARAVAN_COST = 95;
  var MAX_CARAVANS = 4;
  var TUTORIAL_STEPS = [
    {
      title: "Step 1 of 4 \u2014 Salt for Gold",
      text: "Welcome, Royal Treasurer! Caravan #1 is loaded with Salt at Araouane Oasis. Tap Bure Goldfields (bottom-left) to trade Salt for Gold!"
    },
    {
      title: "Step 2 of 4 \u2014 Build Timbuktu Scholarship",
      text: "Great trade! Now open the Sankore button (top-right) or tap Timbuktu to fund a Manuscript Library or sponsor Astronomy Star Charts."
    },
    {
      title: "Step 3 of 4 \u2014 Route Gold to Cairo",
      text: "Send a Gold caravan east through Tamanrasset Oasis to Cairo, then open the Cairo button to pace your gold spending carefully."
    },
    {
      title: "Step 4 of 4 \u2014 Reach 100 Scholarship",
      text: "Keep Cairo Inflation below 100%, shield caravans during sandstorms with Water, and reach 100 Scholarship Points before 1330 to win!"
    }
  ];
  var EDU_TOPICS = {
    supply_demand: {
      id: "supply_demand",
      badge: "Economics Concept",
      title: "Supply & Demand: Why Salt Was Worth Its Weight in Gold",
      body: "In the northern Sahara (Taghaza), rock salt was abundant. In West Africa\u2019s southern goldfields (Bure), gold was plentiful\u2014but people urgently needed salt to preserve food and stay healthy in the heat. Moving salt south and gold north created enormous value for both regions!",
      term: "Supply & Demand",
      definition: "When something is scarce (low supply) and many people need it (high demand), its trade value rises. Traders earn profit by moving goods from places with high supply to places with high demand."
    },
    sandstorm_logistics: {
      id: "sandstorm_logistics",
      badge: "Trade Logistics",
      title: "Desert Sandstorms & Water Logistics",
      body: "A sudden Saharan sandstorm has swept onto a caravan trail! Strong winds slow camels down and drain water fast. Spend 15 Reserve Water using the Shield button to keep caravans moving safely through the storm without losing cargo.",
      term: "Logistics",
      definition: "Planning how people, supplies, and goods move from one place to another\u2014including preparing backup reserves (like oasis water) for unexpected emergencies."
    },
    sankore_astronomy: {
      id: "sankore_astronomy",
      badge: "World History \u2022 Timbuktu",
      title: "Sankore Libraries & Star Navigation",
      body: "Gold taxes from trans-Saharan trade funded Timbuktu\u2019s famous Sankore University and hundreds of private manuscript libraries. Scholars wrote astronomy guides and star charts that helped caravan leaders navigate the open desert by night when temperatures were cooler.",
      term: "Infrastructure Investment",
      definition: "Spending money today on knowledge, tools, or roads (like Star Charts) so your entire trade network works faster and more reliably in the future."
    },
    cairo_inflation: {
      id: "cairo_inflation",
      badge: "Economics Alert \u2022 1324 Pilgrimage",
      title: "Careful! Cairo\u2019s Prices Are Rising",
      body: "During Mali\u2019s famous 1324 pilgrimage, so much gold was spent and gifted in Cairo all at once that gold lost value and everyday prices jumped for a decade! Wait for Cairo\u2019s Inflation Meter to cool down before disbursing your next gold shipment.",
      term: "Inflation",
      definition: "When too much money floods a market faster than goods are made, each coin buys less and prices for food and supplies go up. Pacing spending keeps an economy healthy!"
    }
  };

  // src/MapScene.ts
  var MapScene = class extends import_phaser.default.Scene {
    sim;
    onNodeOpenModal;
    bgImage;
    routeGraphics;
    stormGraphics;
    nodeVisuals = /* @__PURE__ */ new Map();
    caravanVisuals = /* @__PURE__ */ new Map();
    mapRect = { x: 0, y: 0, w: 1280, h: 720 };
    elapsed = 0;
    boundToast;
    boundResize;
    constructor(sim, onNodeOpenModal) {
      super({ key: "MapScene" });
      this.sim = sim;
      this.onNodeOpenModal = onNodeOpenModal;
    }
    init(data) {
      if (data?.sim) this.sim = data.sim;
      if (data?.onNodeOpenModal) this.onNodeOpenModal = data.onNodeOpenModal;
      this.nodeVisuals.clear();
      this.caravanVisuals.clear();
    }
    preload() {
      this.load.image("sahara_map", "assets/backgrounds/sahara_map.png");
      this.load.image("node_salt_mine", "assets/sprites/node_salt_mine.png");
      this.load.image("node_oasis", "assets/sprites/node_oasis.png");
      this.load.image("node_timbuktu", "assets/sprites/node_timbuktu.png");
      this.load.image("node_goldfields", "assets/sprites/node_goldfields.png");
      this.load.image("node_cairo", "assets/sprites/node_cairo.png");
      this.load.image("caravan_camel", "assets/sprites/caravan_camel.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "sahara_map").setOrigin(0.5, 0.5).setDepth(0);
      this.routeGraphics = this.add.graphics().setDepth(2);
      this.stormGraphics = this.add.graphics().setDepth(18);
      Object.keys(MAP_NODES).forEach((nodeId) => {
        const def = MAP_NODES[nodeId];
        const ring = this.add.circle(0, 0, 44, 16106308, 0.16).setStrokeStyle(3, 1723268, 0.8).setDepth(4);
        const sprite = this.add.image(0, 0, def.spriteKey).setOrigin(0.5, 0.72).setDepth(6).setInteractive({ useHandCursor: true });
        const labelBg = this.add.rectangle(0, 0, 128, 34, 16511969, 0.94).setStrokeStyle(2, 14261030, 0.95).setDepth(12);
        const labelText = this.add.text(0, 0, def.shortName, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#102e54"
        }).setOrigin(0.5, 0.5).setDepth(13);
        const roleText = this.add.text(0, 0, def.role, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "11px",
          color: "#5e4733"
        }).setOrigin(0.5, 0.5).setDepth(13);
        sprite.on("pointerdown", () => {
          this.handleNodeClick(nodeId);
        });
        this.nodeVisuals.set(nodeId, {
          id: nodeId,
          sprite,
          ring,
          labelBg,
          labelText,
          roleText
        });
      });
      this.boundToast = (toast) => this.spawnToast(toast);
      this.sim.on("toast", this.boundToast);
      this.layout(this.scale.width, this.scale.height);
      this.boundResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      this.events.once("shutdown", () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
        if (this.boundToast) {
          this.sim.off("toast", this.boundToast);
        }
      });
    }
    handleNodeClick(nodeId) {
      if (this.sim.screen !== "playing") return;
      const selected = this.sim.caravans.find((c) => c.id === this.sim.selectedCaravanId);
      if (selected && selected.currentNode === nodeId && !selected.targetNode) {
        if (nodeId === "timbuktu" || nodeId === "cairo") {
          this.onNodeOpenModal?.(nodeId);
          return;
        }
      }
      if (selected && selected.currentNode !== nodeId) {
        const routed = this.sim.routeCaravan(selected.id, nodeId);
        if (routed) return;
      }
      if (nodeId === "timbuktu" || nodeId === "cairo") {
        this.onNodeOpenModal?.(nodeId);
      }
    }
    normToWorld(nx, ny) {
      return {
        x: this.mapRect.x + nx * this.mapRect.w,
        y: this.mapRect.y + ny * this.mapRect.h
      };
    }
    layout(width, height) {
      const tex = this.textures.get("sahara_map").getSourceImage();
      const imgW = tex.width || 2048;
      const imgH = tex.height || 1024;
      const coverScale = Math.max(width / imgW, height / imgH);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);
      const isPortrait = height > width;
      const topPad = isPortrait ? Math.max(108, height * 0.14) : Math.max(82, height * 0.12);
      const botPad = isPortrait ? Math.max(115, height * 0.15) : Math.max(84, height * 0.13);
      const sidePad = isPortrait ? Math.max(22, width * 0.04) : Math.max(40, width * 0.05);
      this.mapRect = {
        x: sidePad,
        y: topPad,
        w: Math.max(280, width - sidePad * 2),
        h: Math.max(220, height - topPad - botPad)
      };
      const refUnit = Math.min(this.mapRect.w / 1100, this.mapRect.h / 560);
      const iconScaleFactor = import_phaser.default.Math.Clamp(refUnit, 0.45, 1.08);
      this.nodeVisuals.forEach((nv, nodeId) => {
        const def = MAP_NODES[nodeId];
        const pos = this.normToWorld(def.nx, def.ny);
        nv.sprite.setPosition(pos.x, pos.y + 8 * iconScaleFactor);
        nv.sprite.setScale(def.baseScale * iconScaleFactor);
        nv.ring.setPosition(pos.x, pos.y + 4 * iconScaleFactor);
        nv.ring.setScale(iconScaleFactor);
        const labelY = pos.y + 44 * iconScaleFactor;
        const showRole = !isPortrait && width >= 680;
        nv.labelText.setFontSize(isPortrait ? "12px" : "14px");
        nv.roleText.setVisible(showRole);
        const boxW = Math.max(
          nv.labelText.width + 18,
          showRole ? nv.roleText.width + 16 : 0
        );
        const boxH = showRole ? 34 : 22;
        nv.labelBg.setPosition(pos.x, labelY).setSize(boxW, boxH);
        nv.labelText.setPosition(pos.x, showRole ? labelY - 7 : labelY);
        nv.roleText.setPosition(pos.x, labelY + 8);
      });
    }
    ensureCaravanVisuals() {
      const activeIds = new Set(this.sim.caravans.map((c) => c.id));
      for (const [id, vis] of this.caravanVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.container.destroy();
          this.caravanVisuals.delete(id);
        }
      }
      for (const c of this.sim.caravans) {
        if (this.caravanVisuals.has(c.id)) continue;
        const container = this.add.container(0, 0).setDepth(15);
        const selectionHalo = this.add.circle(0, 4, 28, 3044287, 0.22).setStrokeStyle(3, 16106308, 0.95);
        const sprite = this.add.image(0, 0, "caravan_camel").setOrigin(0.5, 0.72).setScale(0.28).setInteractive({ useHandCursor: true });
        sprite.on("pointerdown", () => {
          this.sim.selectCaravan(c.id);
        });
        const cargoBadge = this.add.rectangle(0, -34, 62, 18, 1060436, 0.92).setStrokeStyle(1.5, 16106308, 0.9);
        const cargoText = this.add.text(0, -34, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "10px",
          color: "#fff8e6"
        }).setOrigin(0.5, 0.5);
        const waterBg = this.add.rectangle(0, 20, 44, 6, 2891282, 0.75).setOrigin(0.5, 0.5);
        const waterFill = this.add.rectangle(-21, 20, 42, 4, 3519973, 1).setOrigin(0, 0.5);
        container.add([selectionHalo, sprite, cargoBadge, cargoText, waterBg, waterFill]);
        this.caravanVisuals.set(c.id, {
          id: c.id,
          container,
          sprite,
          selectionHalo,
          cargoBadge,
          cargoText,
          waterBg,
          waterFill
        });
      }
    }
    spawnToast(toast) {
      const pos = this.normToWorld(toast.nx, toast.ny);
      const txt = this.add.text(pos.x, pos.y, toast.text, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: toast.color,
        backgroundColor: "#fbf3e1",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(25);
      this.tweens.add({
        targets: txt,
        y: pos.y - 36,
        alpha: 0,
        duration: 1650,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.elapsed += dt;
      this.sim.step(dt);
      this.ensureCaravanVisuals();
      this.drawRoutes();
      this.drawSandstorms();
      const selected = this.sim.caravans.find((c) => c.id === this.sim.selectedCaravanId);
      const pulse = 0.72 + Math.sin(this.elapsed * 4.5) * 0.25;
      this.nodeVisuals.forEach((nv, nodeId) => {
        const isDirectNeighbor = selected && !selected.targetNode && MAP_NODES[selected.currentNode].neighbors.includes(nodeId);
        const isTutorialTarget = this.sim.tutorialStep === 0 && nodeId === "bure" || this.sim.tutorialStep === 1 && nodeId === "timbuktu" || this.sim.tutorialStep === 2 && nodeId === "cairo";
        if (isTutorialTarget) {
          nv.ring.setFillStyle(16106308, 0.32 * pulse);
          nv.ring.setStrokeStyle(4, 16106308, 1);
        } else if (isDirectNeighbor) {
          nv.ring.setFillStyle(3044287, 0.2 * pulse);
          nv.ring.setStrokeStyle(3, 3044287, 0.9);
        } else {
          nv.ring.setFillStyle(16106308, 0.08);
          nv.ring.setStrokeStyle(2, 12148532, 0.45);
        }
      });
      const refUnit = import_phaser.default.Math.Clamp(
        Math.min(this.mapRect.w / 1100, this.mapRect.h / 560),
        0.52,
        1.05
      );
      for (const c of this.sim.caravans) {
        const vis = this.caravanVisuals.get(c.id);
        if (!vis) continue;
        const pos = this.normToWorld(c.nx, c.ny);
        const isMoving = c.targetNode !== null;
        const bob = isMoving ? Math.sin(this.elapsed * 9 + c.id) * 2.5 : Math.sin(this.elapsed * 2 + c.id) * 0.8;
        const parkOffsetX = isMoving ? 0 : ((c.id - 1) % 2 === 0 ? -24 : 24) * refUnit;
        const parkOffsetY = isMoving ? 0 : -18 * refUnit;
        vis.container.setPosition(pos.x + parkOffsetX, pos.y + parkOffsetY + bob);
        vis.container.setScale(refUnit);
        vis.sprite.setFlipX(c.facingLeft);
        const isSelected = c.id === this.sim.selectedCaravanId;
        vis.selectionHalo.setVisible(isSelected);
        if (isSelected) {
          vis.selectionHalo.setScale(0.95 + Math.sin(this.elapsed * 5) * 0.08);
        }
        if (c.cargoType === "salt") {
          vis.cargoText.setText(`SALT ${c.cargoAmount}`);
          vis.cargoBadge.setFillStyle(5982778, 0.94);
        } else if (c.cargoType === "gold") {
          vis.cargoText.setText(`GOLD ${c.cargoAmount}`);
          vis.cargoBadge.setFillStyle(10249480, 0.94);
        } else {
          vis.cargoText.setText(`#${c.id} IDLE`);
          vis.cargoBadge.setFillStyle(1060436, 0.88);
        }
        vis.cargoBadge.setSize(Math.max(54, vis.cargoText.width + 12), 18);
        const ratio = import_phaser.default.Math.Clamp(c.water / c.maxWater, 0, 1);
        vis.waterFill.width = Math.max(1, 42 * ratio);
        vis.waterFill.setFillStyle(ratio > 0.35 ? 3519973 : 14239803, 1);
      }
    }
    drawRoutes() {
      this.routeGraphics.clear();
      const selected = this.sim.caravans.find((c) => c.id === this.sim.selectedCaravanId);
      for (const edge of ROUTE_EDGES) {
        const a = this.normToWorld(MAP_NODES[edge.from].nx, MAP_NODES[edge.from].ny);
        const b = this.normToWorld(MAP_NODES[edge.to].nx, MAP_NODES[edge.to].ny);
        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5 - this.mapRect.h * 0.025;
        const isStorm = this.sim.sandstorms.some((s) => s.edgeId === edge.id && !s.shielded);
        const isHighlighted = selected && !selected.targetNode && (edge.from === selected.currentNode || edge.to === selected.currentNode);
        const color = isStorm ? 13126684 : isHighlighted ? 1723268 : 8211492;
        const alpha = isStorm ? 0.9 : isHighlighted ? 0.88 : 0.55;
        const width = isStorm ? 5 : isHighlighted ? 4.5 : 3;
        this.routeGraphics.lineStyle(width, color, alpha);
        const steps = 18;
        for (let i = 0; i < steps; i += 2) {
          const t0 = i / steps;
          const t1 = Math.min(1, (i + 1.15) / steps);
          const p0 = this.quadPoint(a.x, a.y, midX, midY, b.x, b.y, t0);
          const p1 = this.quadPoint(a.x, a.y, midX, midY, b.x, b.y, t1);
          this.routeGraphics.beginPath();
          this.routeGraphics.moveTo(p0.x, p0.y);
          this.routeGraphics.lineTo(p1.x, p1.y);
          this.routeGraphics.strokePath();
        }
      }
    }
    drawSandstorms() {
      this.stormGraphics.clear();
      for (const storm of this.sim.sandstorms) {
        const a = this.normToWorld(MAP_NODES[storm.from].nx, MAP_NODES[storm.from].ny);
        const b = this.normToWorld(MAP_NODES[storm.to].nx, MAP_NODES[storm.to].ny);
        const cx = (a.x + b.x) * 0.5;
        const cy = (a.y + b.y) * 0.5 - this.mapRect.h * 0.02;
        const radius = Math.min(this.mapRect.w, this.mapRect.h) * 0.085;
        const baseColor = storm.shielded ? 3519973 : 14254635;
        const ringColor = storm.shielded ? 10281727 : 16769187;
        this.stormGraphics.fillStyle(baseColor, storm.shielded ? 0.22 : 0.34);
        this.stormGraphics.fillCircle(cx, cy, radius);
        this.stormGraphics.lineStyle(3, ringColor, 0.85);
        for (let k = 0; k < 3; k++) {
          const startAngle = this.elapsed * (3.2 + k * 0.6) + k * 2.1;
          this.stormGraphics.beginPath();
          this.stormGraphics.arc(cx, cy, radius * (0.45 + k * 0.24), startAngle, startAngle + 1.9);
          this.stormGraphics.strokePath();
        }
      }
    }
    quadPoint(x0, y0, cx, cy, x1, y1, t) {
      const inv = 1 - t;
      return {
        x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
        y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1
      };
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var GameSimulation = class extends eventemitter3_default {
    screen = "title";
    gold = 120;
    waterReserves = 80;
    cairoGoldVault = 40;
    cairoInflation = 10;
    // 0..100
    score = 0;
    goalScore = 100;
    year = 1324;
    maxYear = 1330;
    starChartLevel = 0;
    librariesFunded = 0;
    selectedCaravanId = 1;
    paused = false;
    modalPaused = false;
    tutorialStep = 0;
    // 0..3, -1 when completed/skipped
    totalIncome = 0;
    totalExpenses = 0;
    ledger = [];
    caravans = [];
    sandstorms = [];
    seenEduTopics = /* @__PURE__ */ new Set();
    nextCaravanId = 1;
    nextStormId = 1;
    nextToastId = 1;
    stormCooldown = 14;
    oasisRegenTimer = 0;
    endReason = "";
    constructor() {
      super();
      this.resetWorld();
    }
    getEndReason() {
      return this.endReason;
    }
    getCaravanSpeedMultiplier() {
      if (this.starChartLevel <= 0) return 1;
      const tier = STAR_CHART_TIERS[Math.min(this.starChartLevel, STAR_CHART_TIERS.length) - 1];
      return 1 + (tier ? tier.speedBonus : 0);
    }
    getNextLibraryCost() {
      return LIBRARY_GRANT_BASE_COST + this.librariesFunded * LIBRARY_GRANT_STEP_COST;
    }
    getCairoPriceIndex() {
      return Number((1 + Math.pow(this.cairoInflation / 55, 1.5)).toFixed(2));
    }
    resetWorld() {
      this.gold = 120;
      this.waterReserves = 80;
      this.cairoGoldVault = 40;
      this.cairoInflation = 10;
      this.score = 0;
      this.year = 1324;
      this.starChartLevel = 0;
      this.librariesFunded = 0;
      this.paused = false;
      this.modalPaused = false;
      this.tutorialStep = 0;
      this.totalIncome = 120;
      this.totalExpenses = 0;
      this.endReason = "";
      this.seenEduTopics.clear();
      this.sandstorms = [];
      this.stormCooldown = 16;
      this.oasisRegenTimer = 0;
      this.nextCaravanId = 1;
      this.ledger = [
        {
          year: "1324",
          label: "Royal Treasury Opening",
          category: "income",
          goldDelta: 120,
          note: "Initial Malian gold reserves & Cairo pilgrimage fund (40g)"
        }
      ];
      this.caravans = [
        this.createCaravan("oasis_west", "salt", 20, false),
        this.createCaravan("timbuktu", "gold", 30, false)
      ];
      this.selectedCaravanId = this.caravans[0].id;
      this.emit("stateChanged");
    }
    startGame() {
      this.resetWorld();
      this.screen = "playing";
      this.emit("sfx", "caravan");
      this.emit("stateChanged");
    }
    createCaravan(startNode, cargoType, cargoAmount, autoLoop) {
      const id = this.nextCaravanId++;
      const node = MAP_NODES[startNode];
      return {
        id,
        name: `Caravan #${id}`,
        currentNode: startNode,
        targetNode: null,
        progress: 0,
        cargoType,
        cargoAmount,
        water: 100,
        maxWater: 100,
        autoLoop,
        shieldedTimer: 0,
        facingLeft: false,
        nx: node.nx,
        ny: node.ny
      };
    }
    selectCaravan(id) {
      if (this.caravans.some((c) => c.id === id)) {
        this.selectedCaravanId = id;
        this.emit("sfx", "click");
        this.emit("stateChanged");
      }
    }
    toggleAutoLoop(caravanId = this.selectedCaravanId) {
      const c = this.caravans.find((item) => item.id === caravanId);
      if (!c) return;
      c.autoLoop = !c.autoLoop;
      this.emit("sfx", "click");
      if (c.autoLoop && !c.targetNode) {
        this.assignAutoNextStep(c);
      }
      this.emit("stateChanged");
    }
    buyWaterReserves() {
      if (this.screen !== "playing" || this.gold < 15) return false;
      this.gold -= 15;
      this.totalExpenses += 15;
      this.waterReserves = Math.min(200, this.waterReserves + 25);
      this.recordLedger("Oasis Water Supply", "expense", -15, "+25 Reserve Water");
      this.emit("sfx", "water");
      this.emitToast(0.26, 0.42, "+25 Water", "#1d8bb8");
      this.emit("stateChanged");
      return true;
    }
    routeCaravan(caravanId, target) {
      if (this.screen !== "playing") return false;
      const c = this.caravans.find((item) => item.id === caravanId);
      if (!c) return false;
      if (c.targetNode !== null) {
        if (target === c.currentNode) {
          const oldTarget = c.targetNode;
          c.currentNode = oldTarget;
          c.targetNode = target;
          c.progress = 1 - c.progress;
          this.emit("sfx", "caravan");
          this.emit("stateChanged");
          return true;
        }
        return false;
      }
      const fromNode = MAP_NODES[c.currentNode];
      if (!fromNode.neighbors.includes(target)) {
        const nextHop = this.findNextHop(c.currentNode, target);
        if (!nextHop) return false;
        target = nextHop;
      }
      const targetNode = MAP_NODES[target];
      c.targetNode = target;
      c.progress = 0;
      c.facingLeft = targetNode.nx < fromNode.nx;
      this.emit("sfx", "caravan");
      this.emit("stateChanged");
      return true;
    }
    findNextHop(start, goal) {
      if (start === goal) return null;
      const queue = [{ node: start, firstHop: null }];
      const visited = /* @__PURE__ */ new Set([start]);
      while (queue.length > 0) {
        const cur = queue.shift();
        for (const nb of MAP_NODES[cur.node].neighbors) {
          if (visited.has(nb)) continue;
          const firstHop = cur.firstHop ?? nb;
          if (nb === goal) return firstHop;
          visited.add(nb);
          queue.push({ node: nb, firstHop });
        }
      }
      return null;
    }
    shieldSandstorm() {
      if (this.screen !== "playing") return false;
      const unshielded = this.sandstorms.find((s) => !s.shielded);
      if (!unshielded) return false;
      if (this.waterReserves < 15) {
        this.emit("sfx", "alert");
        this.emitToast(0.5, 0.35, "Need 15 Water!", "#b83227");
        return false;
      }
      this.waterReserves -= 15;
      unshielded.shielded = true;
      for (const c of this.caravans) {
        c.shieldedTimer = Math.max(c.shieldedTimer, unshielded.timeRemaining + 2);
        c.water = Math.min(c.maxWater, c.water + 25);
      }
      this.recordLedger("Sandstorm Water Shield", "expense", 0, "-15 Water protected caravans");
      this.emit("sfx", "water");
      const a = MAP_NODES[unshielded.from];
      const b = MAP_NODES[unshielded.to];
      this.emitToast((a.nx + b.nx) / 2, (a.ny + b.ny) / 2 - 0.04, "Water Shield Active!", "#1d8bb8");
      this.emit("stateChanged");
      return true;
    }
    fundLibrary() {
      if (this.screen !== "playing") return false;
      const cost = this.getNextLibraryCost();
      if (this.gold < cost) return false;
      this.gold -= cost;
      this.totalExpenses += cost;
      this.librariesFunded += 1;
      this.score = Math.min(this.goalScore, this.score + LIBRARY_SCHOLARSHIP_REWARD);
      this.recordLedger(
        `Sankore Library Grant #${this.librariesFunded}`,
        "scholarship",
        -cost,
        `+${LIBRARY_SCHOLARSHIP_REWARD} Scholarship`
      );
      this.emit("sfx", "scroll");
      const tb = MAP_NODES.timbuktu;
      this.emitToast(tb.nx, tb.ny - 0.07, `+${LIBRARY_SCHOLARSHIP_REWARD} Scholarship!`, "#1a4b84");
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      this.triggerEduOnce("sankore_astronomy");
      this.checkEndConditions();
      this.emit("stateChanged");
      return true;
    }
    upgradeStarChart() {
      if (this.screen !== "playing") return false;
      if (this.starChartLevel >= STAR_CHART_TIERS.length) return false;
      const tier = STAR_CHART_TIERS[this.starChartLevel];
      if (this.gold < tier.cost) return false;
      this.gold -= tier.cost;
      this.totalExpenses += tier.cost;
      this.starChartLevel += 1;
      this.score = Math.min(this.goalScore, this.score + tier.scholarshipReward);
      this.recordLedger(
        tier.name,
        "scholarship",
        -tier.cost,
        `+${Math.round(tier.speedBonus * 100)}% Speed, +${tier.scholarshipReward} Scholarship`
      );
      this.emit("sfx", "scroll");
      const tb = MAP_NODES.timbuktu;
      this.emitToast(tb.nx, tb.ny - 0.09, `${tier.name}!`, "#d99b26");
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      this.triggerEduOnce("sankore_astronomy");
      this.checkEndConditions();
      this.emit("stateChanged");
      return true;
    }
    recruitCaravan() {
      if (this.screen !== "playing") return false;
      if (this.caravans.length >= MAX_CARAVANS || this.gold < NEW_CARAVAN_COST) return false;
      this.gold -= NEW_CARAVAN_COST;
      this.totalExpenses += NEW_CARAVAN_COST;
      const c = this.createCaravan("timbuktu", "none", 0, false);
      this.caravans.push(c);
      this.selectedCaravanId = c.id;
      this.recordLedger(`Recruited ${c.name}`, "expense", -NEW_CARAVAN_COST, "Expanded desert fleet");
      this.emit("sfx", "caravan");
      const tb = MAP_NODES.timbuktu;
      this.emitToast(tb.nx, tb.ny - 0.06, `${c.name} Ready!`, "#2b7a4b");
      this.emit("stateChanged");
      return true;
    }
    disburseCairo(amount) {
      if (this.screen !== "playing") return false;
      if (amount <= 0 || this.cairoGoldVault < amount) return false;
      this.cairoGoldVault -= amount;
      const inflationSpike = amount * 0.48 + (amount >= 60 ? 12 : 0);
      const prevInflation = this.cairoInflation;
      this.cairoInflation = Math.min(100, this.cairoInflation + inflationSpike);
      const stabilityFactor = prevInflation < 35 ? 1 : prevInflation < 60 ? 0.65 : prevInflation < 80 ? 0.35 : 0.15;
      const scholarshipGain = Math.max(2, Math.round(amount * 0.34 * stabilityFactor));
      this.score = Math.min(this.goalScore, this.score + scholarshipGain);
      this.recordLedger(
        `Cairo Disbursement (${amount}g)`,
        "cairo",
        0,
        `+${scholarshipGain} Prestige \u2022 Inflation ${Math.round(this.cairoInflation)}%`
      );
      const cairoNode = MAP_NODES.cairo;
      if (this.cairoInflation >= 40) {
        this.emit("sfx", "alert");
        this.emitToast(
          cairoNode.nx,
          cairoNode.ny - 0.08,
          `+${scholarshipGain} Prestige (Inflation!)`,
          "#b83227"
        );
        this.triggerEduOnce("cairo_inflation");
      } else {
        this.emit("sfx", "coin");
        this.emitToast(
          cairoNode.nx,
          cairoNode.ny - 0.08,
          `+${scholarshipGain} Prestige (Stable!)`,
          "#2b7a4b"
        );
      }
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      this.checkEndConditions();
      this.emit("stateChanged");
      return true;
    }
    advanceTutorial() {
      if (this.tutorialStep < 0) return;
      if (this.tutorialStep >= 3) {
        this.tutorialStep = -1;
      } else {
        this.tutorialStep += 1;
      }
      this.emit("sfx", "click");
      this.emit("stateChanged");
    }
    skipTutorial() {
      this.tutorialStep = -1;
      this.emit("sfx", "click");
      this.emit("stateChanged");
    }
    setPaused(flag) {
      this.paused = flag;
      this.emit("stateChanged");
    }
    setModalPaused(flag) {
      this.modalPaused = flag;
      this.emit("stateChanged");
    }
    step(dt) {
      if (this.screen !== "playing" || this.paused || this.modalPaused) return;
      const clamped = Math.min(Math.max(dt, 0), 0.25);
      if (clamped <= 0) return;
      this.year += clamped / 42;
      const coolRate = this.cairoInflation > 55 ? 2.6 : 3.2;
      this.cairoInflation = Math.max(5, this.cairoInflation - coolRate * clamped);
      this.oasisRegenTimer += clamped;
      if (this.oasisRegenTimer >= 4) {
        this.oasisRegenTimer -= 4;
        if (this.waterReserves < 120) {
          this.waterReserves = Math.min(120, this.waterReserves + 3);
        }
      }
      this.updateSandstorms(clamped);
      const speedMult = this.getCaravanSpeedMultiplier();
      for (const c of this.caravans) {
        if (c.shieldedTimer > 0) {
          c.shieldedTimer = Math.max(0, c.shieldedTimer - clamped);
        }
        if (!c.targetNode) {
          const node = MAP_NODES[c.currentNode];
          c.nx = node.nx;
          c.ny = node.ny;
          if (c.autoLoop) {
            this.assignAutoNextStep(c);
          }
          continue;
        }
        const edge = findEdge(c.currentNode, c.targetNode);
        if (!edge) {
          c.targetNode = null;
          continue;
        }
        const storm = this.sandstorms.find((s) => s.edgeId === edge.id);
        let effectiveSpeed = speedMult;
        let waterDrainRate = edge.waterCost / edge.distance;
        if (storm && !storm.shielded && c.shieldedTimer <= 0) {
          const astrolabeBonus = this.starChartLevel >= 2 ? 0.18 : 0;
          effectiveSpeed *= 0.34 + astrolabeBonus;
          waterDrainRate *= 1.85;
        }
        if (c.water <= 0) {
          effectiveSpeed *= 0.45;
        }
        c.water = Math.max(0, c.water - waterDrainRate * clamped);
        c.progress += clamped * effectiveSpeed / edge.distance;
        const fromNode = MAP_NODES[c.currentNode];
        const toNode = MAP_NODES[c.targetNode];
        const t = Math.min(1, c.progress);
        const midX = (fromNode.nx + toNode.nx) * 0.5;
        const midY = (fromNode.ny + toNode.ny) * 0.5 - 0.025;
        const inv = 1 - t;
        c.nx = inv * inv * fromNode.nx + 2 * inv * t * midX + t * t * toNode.nx;
        c.ny = inv * inv * fromNode.ny + 2 * inv * t * midY + t * t * toNode.ny;
        if (c.progress >= 1) {
          this.handleArrival(c, c.targetNode);
        }
      }
      this.checkEndConditions();
      this.emit("stateChanged");
    }
    updateSandstorms(dt) {
      for (let i = this.sandstorms.length - 1; i >= 0; i--) {
        this.sandstorms[i].timeRemaining -= dt;
        if (this.sandstorms[i].timeRemaining <= 0) {
          this.sandstorms.splice(i, 1);
        }
      }
      this.stormCooldown -= dt;
      if (this.stormCooldown <= 0 && this.sandstorms.length === 0) {
        const candidates = ROUTE_EDGES.filter((e) => e.id !== "bure-timbuktu");
        const activeCaravanEdge = this.caravans.filter((c) => c.targetNode !== null).map((c) => findEdge(c.currentNode, c.targetNode)).find((e) => e !== void 0);
        const chosen = activeCaravanEdge ?? candidates[Math.floor((this.year * 100 + this.gold) % candidates.length)];
        const duration = 13;
        this.sandstorms.push({
          id: this.nextStormId++,
          edgeId: chosen.id,
          from: chosen.from,
          to: chosen.to,
          timeRemaining: duration,
          duration,
          shielded: false
        });
        this.stormCooldown = 26;
        this.emit("sfx", "sandstorm");
        this.triggerEduOnce("sandstorm_logistics");
      }
    }
    handleArrival(c, arrived) {
      c.currentNode = arrived;
      c.targetNode = null;
      c.progress = 0;
      const node = MAP_NODES[arrived];
      c.nx = node.nx;
      c.ny = node.ny;
      if (arrived === "oasis_west" || arrived === "oasis_east" || arrived === "timbuktu") {
        if (c.water < 100) {
          c.water = 100;
          this.emit("sfx", "water");
          this.emitToast(node.nx, node.ny - 0.06, "Water Refilled!", "#1d8bb8");
        }
      }
      if (arrived === "taghaza") {
        if (c.cargoType === "none" || c.cargoType === "salt") {
          c.cargoType = "salt";
          c.cargoAmount = 20;
          this.emit("sfx", "caravan");
          this.emitToast(node.nx, node.ny - 0.06, "Loaded 20 Salt", "#6b5b47");
        }
      } else if (arrived === "bure") {
        if (c.cargoType === "salt" && c.cargoAmount > 0) {
          const goldEarned = c.cargoAmount * 4;
          c.cargoType = "gold";
          c.cargoAmount = goldEarned;
          this.gold += Math.round(goldEarned * 0.5);
          this.totalIncome += Math.round(goldEarned * 0.5);
          c.cargoAmount = Math.round(goldEarned * 0.5);
          this.recordLedger(
            `${c.name} Bure Salt Trade`,
            "income",
            Math.round(goldEarned * 0.5),
            `Traded 20 Salt -> ${goldEarned}g total (${c.cargoAmount}g loaded)`
          );
          this.emit("sfx", "coin");
          this.emitToast(node.nx, node.ny - 0.06, `+${goldEarned}g Salt Trade!`, "#9c6508");
          if (this.tutorialStep === 0) {
            this.tutorialStep = 1;
          }
          this.triggerEduOnce("supply_demand");
        } else if (c.cargoType === "none") {
          c.cargoType = "gold";
          c.cargoAmount = 35;
          this.emit("sfx", "coin");
          this.emitToast(node.nx, node.ny - 0.06, "Loaded 35 Gold", "#9c6508");
        }
      } else if (arrived === "timbuktu") {
        if (c.cargoType === "gold" && c.cargoAmount > 0) {
          const deposited = c.cargoAmount;
          this.gold += deposited;
          this.totalIncome += deposited;
          this.recordLedger(`${c.name} Gold Delivery`, "income", deposited, "Deposited in Timbuktu Treasury");
          this.emit("sfx", "coin");
          this.emitToast(node.nx, node.ny - 0.06, `+${deposited}g to Treasury`, "#9c6508");
          c.cargoType = "none";
          c.cargoAmount = 0;
        } else if (c.cargoType === "salt" && c.cargoAmount > 0) {
          const earned = c.cargoAmount * 2;
          this.gold += earned;
          this.totalIncome += earned;
          c.cargoType = "none";
          c.cargoAmount = 0;
          this.recordLedger(`${c.name} Timbuktu Salt Sale`, "income", earned, "Local salt trade (Bure pays 2x more!)");
          this.emit("sfx", "coin");
          this.emitToast(node.nx, node.ny - 0.06, `+${earned}g Salt Sale`, "#9c6508");
        }
      } else if (arrived === "cairo") {
        let delivered = 0;
        if (c.cargoType === "gold" && c.cargoAmount > 0) {
          delivered = c.cargoAmount;
        } else if (c.cargoType === "salt" && c.cargoAmount > 0) {
          delivered = c.cargoAmount * 2;
        } else if (this.gold >= 30) {
          this.gold -= 30;
          delivered = 30;
        }
        if (delivered > 0) {
          this.cairoGoldVault += delivered;
          c.cargoType = "none";
          c.cargoAmount = 0;
          this.emit("sfx", "coin");
          this.emitToast(node.nx, node.ny - 0.07, `+${delivered}g to Cairo Vault`, "#1a4b84");
        }
      }
      if (c.autoLoop) {
        this.assignAutoNextStep(c);
      }
    }
    assignAutoNextStep(c) {
      switch (c.currentNode) {
        case "taghaza":
          this.routeCaravan(c.id, "oasis_west");
          break;
        case "oasis_west":
          if (c.cargoType === "salt") {
            this.routeCaravan(c.id, "bure");
          } else {
            this.routeCaravan(c.id, "taghaza");
          }
          break;
        case "bure":
          this.routeCaravan(c.id, "timbuktu");
          break;
        case "timbuktu":
          this.routeCaravan(c.id, "oasis_west");
          break;
        case "oasis_east":
          this.routeCaravan(c.id, "timbuktu");
          break;
        case "cairo":
          this.routeCaravan(c.id, "oasis_east");
          break;
      }
    }
    triggerEduOnce(topicId) {
      if (this.seenEduTopics.has(topicId)) return;
      const topic = EDU_TOPICS[topicId];
      if (!topic) return;
      this.seenEduTopics.add(topicId);
      this.emit("eduPopup", topic);
    }
    recordLedger(label, category, goldDelta, note) {
      this.ledger.unshift({
        year: Math.floor(this.year).toString(),
        label,
        category,
        goldDelta,
        note
      });
      if (this.ledger.length > 24) {
        this.ledger.pop();
      }
    }
    emitToast(nx, ny, text, color) {
      this.emit("toast", {
        id: this.nextToastId++,
        nx,
        ny,
        text,
        color
      });
    }
    checkEndConditions() {
      if (this.screen !== "playing") return;
      if (this.score >= this.goalScore) {
        this.screen = "victory";
        this.endReason = "Timbuktu\u2019s Sankore libraries flourish and Cairo\u2019s market stayed prosperous through wise pacing!";
        this.emit("sfx", "victory");
        return;
      }
      if (this.cairoInflation >= 100) {
        this.screen = "gameover";
        this.endReason = "Cairo\u2019s Inflation Meter hit 100%! Too much gold flooded the market at once, destabilizing local prices.";
        this.emit("sfx", "alert");
        return;
      }
      if (this.year >= this.maxYear) {
        this.screen = "gameover";
        this.endReason = `The year 1330 arrived with ${this.score} / ${this.goalScore} Scholarship Points. Expand caravans and sponsor Star Charts earlier to reach 100!`;
        this.emit("sfx", "alert");
      }
    }
    getSnapshot() {
      const selected = this.caravans.find((c) => c.id === this.selectedCaravanId) ?? this.caravans[0];
      return {
        screen: this.screen,
        score: this.score,
        goalScore: this.goalScore,
        gold: this.gold,
        waterReserves: this.waterReserves,
        cairoGoldVault: this.cairoGoldVault,
        cairoInflation: Math.round(this.cairoInflation),
        cairoPriceIndex: this.getCairoPriceIndex(),
        year: Number(this.year.toFixed(1)),
        maxYear: this.maxYear,
        starChartLevel: this.starChartLevel,
        librariesFunded: this.librariesFunded,
        caravanSpeedMultiplier: Number(this.getCaravanSpeedMultiplier().toFixed(2)),
        selectedCaravanId: this.selectedCaravanId,
        paused: this.paused || this.modalPaused,
        tutorialStep: this.tutorialStep,
        activeStormCount: this.sandstorms.length,
        totalIncome: this.totalIncome,
        totalExpenses: this.totalExpenses,
        caravans: this.caravans.map((c) => ({
          id: c.id,
          name: c.name,
          currentNode: c.currentNode,
          targetNode: c.targetNode,
          cargoType: c.cargoType,
          cargoAmount: c.cargoAmount,
          water: Math.round(c.water),
          autoLoop: c.autoLoop
        })),
        lives: Math.max(0, Math.round(100 - this.cairoInflation)),
        player: {
          x: selected ? Number(selected.nx.toFixed(3)) : 0.5,
          y: selected ? Number(selected.ny.toFixed(3)) : 0.5
        }
      };
    }
  };

  // src/ui.ts
  var UIController = class {
    sim;
    audio;
    activeModal = "none";
    activeEduTopic = null;
    lastEndScreen = "";
    // DOM refs
    titleScreen = document.getElementById("title-screen");
    topHud = document.getElementById("top-hud");
    bottomDock = document.getElementById("bottom-dock");
    hudGold = document.getElementById("hud-gold");
    hudWater = document.getElementById("hud-water");
    hudScore = document.getElementById("hud-score");
    hudYear = document.getElementById("hud-year");
    hudInflationVal = document.getElementById("hud-inflation-val");
    hudInflationBar = document.getElementById("hud-inflation-bar");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialText = document.getElementById("tutorial-text");
    stormBanner = document.getElementById("storm-banner");
    stormBannerDesc = document.getElementById("storm-banner-desc");
    caravanBar = document.getElementById("caravan-bar");
    btnAutoLoop = document.getElementById("btn-auto-loop");
    btnPause = document.getElementById("btn-pause");
    btnMute = document.getElementById("btn-mute");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalContent = document.getElementById("modal-content");
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.bindEvents();
      this.render();
    }
    bindEvents() {
      document.getElementById("btn-start-game").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.startGame();
        this.closeModal();
        this.render();
      });
      document.getElementById("btn-timbuktu").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.openModal("timbuktu");
      });
      document.getElementById("btn-cairo").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.openModal("cairo");
      });
      document.getElementById("btn-ledger").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.openModal("ledger");
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.setPaused(!this.sim.paused);
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "Audio";
        this.btnMute.classList.toggle("active", muted);
      });
      document.getElementById("btn-tutorial-next").addEventListener("click", () => {
        this.sim.advanceTutorial();
      });
      document.getElementById("btn-tutorial-skip").addEventListener("click", () => {
        this.sim.skipTutorial();
      });
      document.getElementById("btn-storm-shield").addEventListener("click", () => {
        this.sim.shieldSandstorm();
      });
      this.btnAutoLoop.addEventListener("click", () => {
        this.sim.toggleAutoLoop();
      });
      document.getElementById("btn-buy-water").addEventListener("click", () => {
        this.sim.buyWaterReserves();
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop && this.activeModal !== "end") {
          this.closeModal();
        }
      });
      this.sim.on("stateChanged", () => this.render());
      this.sim.on("eduPopup", (topic) => {
        this.activeEduTopic = topic;
        this.openModal("edu");
      });
    }
    openNodeModal(nodeId) {
      if (nodeId === "timbuktu") {
        this.openModal("timbuktu");
      } else if (nodeId === "cairo") {
        this.openModal("cairo");
      }
    }
    openModal(modal) {
      this.activeModal = modal;
      this.sim.setModalPaused(modal !== "none");
      this.modalBackdrop.classList.toggle("hidden", modal === "none");
      this.renderModalContent();
    }
    closeModal() {
      this.activeModal = "none";
      this.sim.setModalPaused(false);
      this.modalBackdrop.classList.add("hidden");
    }
    render() {
      const snap = this.sim.getSnapshot();
      const isTitle = snap.screen === "title";
      this.titleScreen.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.bottomDock.classList.toggle("hidden", isTitle);
      if (isTitle) return;
      this.hudGold.textContent = `${snap.gold}g`;
      this.hudWater.textContent = `${snap.waterReserves}`;
      this.hudScore.textContent = `${snap.score} / ${snap.goalScore}`;
      this.hudYear.textContent = `${Math.floor(snap.year)}`;
      this.hudInflationVal.textContent = `${snap.cairoInflation}%`;
      this.hudInflationBar.style.width = `${Math.min(100, snap.cairoInflation)}%`;
      if (snap.cairoInflation < 35) {
        this.hudInflationBar.style.background = "#2b7a4b";
      } else if (snap.cairoInflation < 65) {
        this.hudInflationBar.style.background = "#d48216";
      } else {
        this.hudInflationBar.style.background = "#b83227";
      }
      this.btnPause.textContent = this.sim.paused ? "Resume" : "Pause";
      this.btnPause.classList.toggle("active", this.sim.paused);
      if (snap.tutorialStep >= 0 && snap.tutorialStep < TUTORIAL_STEPS.length && snap.screen === "playing") {
        const step = TUTORIAL_STEPS[snap.tutorialStep];
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialText.innerHTML = `<strong>${step.title}:</strong> ${step.text}`;
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      const unshieldedStorm = this.sim.sandstorms.find((s) => !s.shielded);
      if (unshieldedStorm && snap.screen === "playing") {
        const fromName = MAP_NODES[unshieldedStorm.from].shortName;
        const toName = MAP_NODES[unshieldedStorm.to].shortName;
        this.stormBanner.classList.remove("hidden");
        this.stormBannerDesc.textContent = `Swirling between ${fromName} & ${toName} (${Math.ceil(unshieldedStorm.timeRemaining)}s).`;
      } else {
        this.stormBanner.classList.add("hidden");
      }
      this.caravanBar.innerHTML = "";
      for (const c of snap.caravans) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `caravan-chip${c.id === snap.selectedCaravanId ? " selected" : ""}`;
        const cargoLabel = c.cargoType === "salt" ? `Salt ${c.cargoAmount}` : c.cargoType === "gold" ? `Gold ${c.cargoAmount}` : "Empty";
        const locLabel = c.targetNode ? `-> ${MAP_NODES[c.targetNode].shortName}` : `@ ${MAP_NODES[c.currentNode].shortName}`;
        chip.innerHTML = `<span class="caravan-chip-title">${c.name} (${cargoLabel})</span><span class="caravan-chip-meta">${locLabel} \u2022 H2O ${c.water}%</span>`;
        chip.addEventListener("click", () => this.sim.selectCaravan(c.id));
        this.caravanBar.appendChild(chip);
      }
      const sel = snap.caravans.find((c) => c.id === snap.selectedCaravanId);
      this.btnAutoLoop.textContent = `Auto-Trade: ${sel?.autoLoop ? "On" : "Off"}`;
      if ((snap.screen === "victory" || snap.screen === "gameover") && this.lastEndScreen !== snap.screen) {
        this.lastEndScreen = snap.screen;
        this.openModal("end");
      } else if (snap.screen === "playing") {
        this.lastEndScreen = "";
        if (this.activeModal !== "none" && this.activeModal !== "edu") {
          this.renderModalContent();
        }
      }
    }
    renderModalContent() {
      if (this.activeModal === "timbuktu") {
        this.renderTimbuktuModal();
      } else if (this.activeModal === "cairo") {
        this.renderCairoModal();
      } else if (this.activeModal === "ledger") {
        this.renderLedgerModal();
      } else if (this.activeModal === "edu" && this.activeEduTopic) {
        this.renderEduModal(this.activeEduTopic);
      } else if (this.activeModal === "end") {
        this.renderEndModal();
      }
    }
    renderTimbuktuModal() {
      const libCost = this.sim.getNextLibraryCost();
      const nextStar = STAR_CHART_TIERS[this.sim.starChartLevel];
      const canRecruit = this.sim.caravans.length < MAX_CARAVANS;
      this.modalContent.innerHTML = `
      <div class="modal-header">
        <h2>Timbuktu &amp; Sankore Libraries</h2>
        <button class="modal-close" id="modal-x" type="button" aria-label="Close">\xD7</button>
      </div>
      <p class="edu-body" style="margin-bottom:12px;">
        Invest Malian gold in Timbuktu\u2019s famous manuscript libraries and astronomy star charts. Current Caravan Navigation Speed: <strong>${Math.round(this.sim.getCaravanSpeedMultiplier() * 100)}%</strong>.
      </p>
      <div class="upgrade-grid">
        <div class="upgrade-card">
          <div>
            <h3>Fund Sankore Manuscript Library</h3>
            <p>Sponsor scholars copying history, law, and math scrolls. Grants <strong>+${LIBRARY_SCHOLARSHIP_REWARD} Scholarship</strong>. (Funded: ${this.sim.librariesFunded})</p>
          </div>
          <button class="btn btn-primary" id="act-fund-lib" type="button" ${this.sim.gold < libCost ? "disabled" : ""}>
            Fund Library (${libCost}g)
          </button>
        </div>
        <div class="upgrade-card">
          <div>
            <h3>${nextStar ? nextStar.name : "All Star Charts Mastered!"}</h3>
            <p>${nextStar ? `${nextStar.description} Grants <strong>+${nextStar.scholarshipReward} Scholarship</strong>.` : "Your astronomers have mapped the entire Sahara sky (+80% Caravan Speed)!"}</p>
          </div>
          ${nextStar ? `<button class="btn btn-gold" id="act-star-chart" type="button" ${this.sim.gold < nextStar.cost ? "disabled" : ""}>Sponsor Charts (${nextStar.cost}g)</button>` : `<button class="btn btn-ghost" type="button" disabled>Max Level</button>`}
        </div>
        <div class="upgrade-card">
          <div>
            <h3>Recruit Camel Caravan (${this.sim.caravans.length}/${MAX_CARAVANS})</h3>
            <p>Add another merchant caravan at Timbuktu to haul Salt from Taghaza or Gold to Cairo in parallel.</p>
          </div>
          <button class="btn btn-adobe" id="act-recruit" type="button" ${!canRecruit || this.sim.gold < NEW_CARAVAN_COST ? "disabled" : ""}>
            ${canRecruit ? `Recruit Caravan (${NEW_CARAVAN_COST}g)` : "Fleet Full"}
          </button>
        </div>
      </div>
    `;
      this.modalContent.querySelector("#modal-x")?.addEventListener("click", () => this.closeModal());
      this.modalContent.querySelector("#act-fund-lib")?.addEventListener("click", () => this.sim.fundLibrary());
      this.modalContent.querySelector("#act-star-chart")?.addEventListener("click", () => this.sim.upgradeStarChart());
      this.modalContent.querySelector("#act-recruit")?.addEventListener("click", () => this.sim.recruitCaravan());
    }
    renderCairoModal() {
      const inf = Math.round(this.sim.cairoInflation);
      const priceIndex = this.sim.getCairoPriceIndex().toFixed(2);
      const statusLabel = inf < 35 ? "Stable Market (100% Prestige)" : inf < 65 ? "Heating Up (65% Prestige)" : "Inflation Danger! Wait to Cool";
      const statusColor = inf < 35 ? "#2b7a4b" : inf < 65 ? "#d48216" : "#b83227";
      this.modalContent.innerHTML = `
      <div class="modal-header">
        <h2>Cairo Market &amp; 1324 Pilgrimage</h2>
        <button class="modal-close" id="modal-x" type="button" aria-label="Close">\xD7</button>
      </div>
      <div class="ledger-summary">
        <div class="ledger-box">
          <div class="stat-label">Cairo Gold Vault</div>
          <div class="stat-val gold-text">${this.sim.cairoGoldVault}g</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Inflation Rate</div>
          <div class="stat-val" style="color:${statusColor}">${inf}%</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Market Price Index</div>
          <div class="stat-val">${priceIndex}x</div>
        </div>
      </div>
      <div class="edu-vocab" style="border-left-color:${statusColor};">
        <strong>Market Status: ${statusLabel}</strong><br />
        Send caravans with Gold east to Cairo to fill the Cairo Vault, then pace your disbursements below. Inflation cools down naturally over time!
      </div>
      <div class="cairo-actions">
        <button class="btn btn-primary" id="act-disb-20" type="button" ${this.sim.cairoGoldVault < 20 ? "disabled" : ""}>
          Modest Gift (20g)<br/><small>+10% Inflation</small>
        </button>
        <button class="btn btn-gold" id="act-disb-40" type="button" ${this.sim.cairoGoldVault < 40 ? "disabled" : ""}>
          Steady Grant (40g)<br/><small>+19% Inflation</small>
        </button>
        <button class="btn btn-adobe" id="act-disb-70" type="button" ${this.sim.cairoGoldVault < 70 ? "disabled" : ""}>
          Lavish Feast (70g)<br/><small>+46% Inflation!</small>
        </button>
      </div>
    `;
      this.modalContent.querySelector("#modal-x")?.addEventListener("click", () => this.closeModal());
      this.modalContent.querySelector("#act-disb-20")?.addEventListener("click", () => this.sim.disburseCairo(20));
      this.modalContent.querySelector("#act-disb-40")?.addEventListener("click", () => this.sim.disburseCairo(40));
      this.modalContent.querySelector("#act-disb-70")?.addEventListener("click", () => this.sim.disburseCairo(70));
    }
    renderLedgerModal() {
      const net = this.sim.totalIncome - this.sim.totalExpenses;
      const rows = this.sim.ledger.slice(0, 10).map(
        (entry) => `
      <tr>
        <td>${entry.year}</td>
        <td><strong>${entry.label}</strong></td>
        <td class="${entry.goldDelta > 0 ? "pos" : entry.goldDelta < 0 ? "neg" : ""}">
          ${entry.goldDelta > 0 ? `+${entry.goldDelta}g` : entry.goldDelta < 0 ? `${entry.goldDelta}g` : "\u2014"}
        </td>
        <td>${entry.note}</td>
      </tr>`
      ).join("");
      this.modalContent.innerHTML = `
      <div class="modal-header">
        <h2>Royal Treasury Ledger</h2>
        <button class="modal-close" id="modal-x" type="button" aria-label="Close">\xD7</button>
      </div>
      <div class="ledger-summary">
        <div class="ledger-box">
          <div class="stat-label">Total Income</div>
          <div class="stat-val pos">+${this.sim.totalIncome}g</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Total Expenses</div>
          <div class="stat-val neg">-${this.sim.totalExpenses}g</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Net Balance</div>
          <div class="stat-val">${net >= 0 ? "+" : ""}${net}g</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Cairo Price Index</div>
          <div class="stat-val">${this.sim.getCairoPriceIndex().toFixed(2)}x</div>
        </div>
      </div>
      <table class="ledger-table">
        <thead>
          <tr><th>Year</th><th>Entry</th><th>Gold</th><th>Notes</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
      this.modalContent.querySelector("#modal-x")?.addEventListener("click", () => this.closeModal());
    }
    renderEduModal(topic) {
      this.modalContent.innerHTML = `
      <div class="edu-badge">${topic.badge}</div>
      <div class="modal-header" style="margin-top:0;">
        <h2>${topic.title}</h2>
        <button class="modal-close" id="modal-x" type="button" aria-label="Close">\xD7</button>
      </div>
      <p class="edu-body">${topic.body}</p>
      <div class="edu-vocab">
        <strong>Key Term \u2014 ${topic.term}:</strong> ${topic.definition}
      </div>
      <div style="text-align:right;">
        <button class="btn btn-primary" id="act-edu-ok" type="button">Continue Journey</button>
      </div>
    `;
      this.modalContent.querySelector("#modal-x")?.addEventListener("click", () => this.closeModal());
      this.modalContent.querySelector("#act-edu-ok")?.addEventListener("click", () => this.closeModal());
    }
    renderEndModal() {
      const isWin = this.sim.screen === "victory";
      this.modalContent.innerHTML = `
      <div class="edu-badge" style="background:${isWin ? "#2b7a4b" : "#b83227"};">
        ${isWin ? "Golden Age Achieved" : "Treasury Report"}
      </div>
      <div class="modal-header">
        <h2>${isWin ? "Timbuktu & Cairo Prosper!" : "Journey Concluded"}</h2>
      </div>
      <p class="edu-body">${this.sim.getEndReason()}</p>
      <div class="ledger-summary">
        <div class="ledger-box">
          <div class="stat-label">Scholarship</div>
          <div class="stat-val scholar-text">${this.sim.score} / ${this.sim.goalScore}</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Libraries</div>
          <div class="stat-val">${this.sim.librariesFunded}</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Star Charts</div>
          <div class="stat-val">Tier ${this.sim.starChartLevel}</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Cairo Inflation</div>
          <div class="stat-val">${Math.round(this.sim.cairoInflation)}%</div>
        </div>
      </div>
      <div style="text-align:center; margin-top:14px;">
        <button class="btn btn-primary btn-start" id="act-play-again" type="button">Play Again</button>
      </div>
    `;
      this.modalContent.querySelector("#act-play-again")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.startGame();
        this.closeModal();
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
    const sim = new GameSimulation();
    const audio = new GameAudio();
    void audio.preload();
    sim.on("sfx", (key) => audio.play(key));
    const ui = new UIController(sim, audio);
    const mapScene = new MapScene(sim, (nodeId) => ui.openNodeModal(nodeId));
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#c89d60",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [mapScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          sim.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.setPaused(false);
        });
      }
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing") return;
      if (e.key >= "1" && e.key <= "4") {
        sim.selectCaravan(Number(e.key));
      } else if (e.key === " ") {
        if (sim.sandstorms.some((s) => !s.shielded)) {
          e.preventDefault();
          sim.shieldSandstorm();
        }
      } else if (e.key.toLowerCase() === "l") {
        ui.openModal("ledger");
      } else if (e.key.toLowerCase() === "p") {
        sim.setPaused(!sim.paused);
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
      } else if (e.key === "Escape") {
        ui.closeModal();
      }
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      startGame() {
        sim.startGame();
        ui.closeModal();
      },
      routeCaravan(caravanId, target) {
        return sim.routeCaravan(caravanId, target);
      },
      shieldSandstorm() {
        return sim.shieldSandstorm();
      },
      fundLibrary() {
        return sim.fundLibrary();
      },
      upgradeStarChart() {
        return sim.upgradeStarChart();
      },
      disburseCairo(amount) {
        return sim.disburseCairo(amount);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU1rRE1obS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9NYXBTY2VuZS50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBNYXBTY2VuZSB9IGZyb20gJy4vTWFwU2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgdHlwZSB7IE5vZGVJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgZm9udCBsb2FkIGlzc3VlcyBpbiBvZmZsaW5lL2hlYWRsZXNzIG1vZGVzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IEdhbWVTaW11bGF0aW9uKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBzaW0ub24oJ3NmeCcsIChrZXkpID0+IGF1ZGlvLnBsYXkoa2V5KSk7XG5cbiAgY29uc3QgdWkgPSBuZXcgVUlDb250cm9sbGVyKHNpbSwgYXVkaW8pO1xuXG4gIGNvbnN0IG1hcFNjZW5lID0gbmV3IE1hcFNjZW5lKHNpbSwgKG5vZGVJZDogTm9kZUlkKSA9PiB1aS5vcGVuTm9kZU1vZGFsKG5vZGVJZCkpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2M4OWQ2MCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW21hcFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gQXR0YWNoIFdlYkdMIGNvbnRleHQgbG9zcyBoYW5kbGVycyBvbmNlIFBoYXNlciBib290c1xuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnNCcpIHtcbiAgICAgIHNpbS5zZWxlY3RDYXJhdmFuKE51bWJlcihlLmtleSkpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgaWYgKHNpbS5zYW5kc3Rvcm1zLnNvbWUoKHMpID0+ICFzLnNoaWVsZGVkKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNpbS5zaGllbGRTYW5kc3Rvcm0oKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdsJykge1xuICAgICAgdWkub3Blbk1vZGFsKCdsZWRnZXInKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdwJykge1xuICAgICAgc2ltLnNldFBhdXNlZCghc2ltLnBhdXNlZCk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgdWkuY2xvc2VNb2RhbCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgaGFuZGxlIGZvciBhdXRvbWF0ZWQgdmVyaWZpY2F0aW9uICYgZGVidWdnaW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjEpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2ltLnN0YXJ0R2FtZSgpO1xuICAgICAgdWkuY2xvc2VNb2RhbCgpO1xuICAgIH0sXG4gICAgcm91dGVDYXJhdmFuKGNhcmF2YW5JZDogbnVtYmVyLCB0YXJnZXQ6IE5vZGVJZCkge1xuICAgICAgcmV0dXJuIHNpbS5yb3V0ZUNhcmF2YW4oY2FyYXZhbklkLCB0YXJnZXQpO1xuICAgIH0sXG4gICAgc2hpZWxkU2FuZHN0b3JtKCkge1xuICAgICAgcmV0dXJuIHNpbS5zaGllbGRTYW5kc3Rvcm0oKTtcbiAgICB9LFxuICAgIGZ1bmRMaWJyYXJ5KCkge1xuICAgICAgcmV0dXJuIHNpbS5mdW5kTGlicmFyeSgpO1xuICAgIH0sXG4gICAgdXBncmFkZVN0YXJDaGFydCgpIHtcbiAgICAgIHJldHVybiBzaW0udXBncmFkZVN0YXJDaGFydCgpO1xuICAgIH0sXG4gICAgZGlzYnVyc2VDYWlybyhhbW91bnQ6IG51bWJlcikge1xuICAgICAgcmV0dXJuIHNpbS5kaXNidXJzZUNhaXJvKGFtb3VudCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjYXJhdmFuc190aW1idWt0dV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9kZXNlcnRfdGhlbWUubXAzJyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgIGNvaW46ICdhc3NldHMvYXVkaW8vc2Z4X2NvaW4ud2F2JyxcbiAgICAgICAgY2FyYXZhbjogJ2Fzc2V0cy9hdWRpby9zZnhfY2FyYXZhbi53YXYnLFxuICAgICAgICB3YXRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfd2F0ZXIud2F2JyxcbiAgICAgICAgc2FuZHN0b3JtOiAnYXNzZXRzL2F1ZGlvL3NmeF9zYW5kc3Rvcm0ud2F2JyxcbiAgICAgICAgc2Nyb2xsOiAnYXNzZXRzL2F1ZGlvL3NmeF9zY3JvbGwud2F2JyxcbiAgICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsXG4gICAgICAgIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2JyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGhlYWRsZXNzIGVudmlyb25tZW50cyB3aXRob3V0IGF1ZGlvIGNvZGVjIHN1cHBvcnRcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6ICdjbGljaycgfCAnY29pbicgfCAnY2FyYXZhbicgfCAnd2F0ZXInIHwgJ3NhbmRzdG9ybScgfCAnc2Nyb2xsJyB8ICdhbGVydCcgfCAndmljdG9yeScpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTUFQX05PREVTLCBST1VURV9FREdFUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgRmxvYXRpbmdUb2FzdCwgTm9kZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBOb2RlVmlzdWFsIHtcbiAgaWQ6IE5vZGVJZDtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGxhYmVsQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHJvbGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIENhcmF2YW5WaXN1YWwge1xuICBpZDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzZWxlY3Rpb25IYWxvOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBjYXJnb0JhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBjYXJnb1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB3YXRlckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICB3YXRlckZpbGw6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG59XG5cbmV4cG9ydCBjbGFzcyBNYXBTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogR2FtZVNpbXVsYXRpb247XG4gIHByaXZhdGUgb25Ob2RlT3Blbk1vZGFsPzogKG5vZGVJZDogTm9kZUlkKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByb3V0ZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0b3JtR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbm9kZVZpc3VhbHMgPSBuZXcgTWFwPE5vZGVJZCwgTm9kZVZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBjYXJhdmFuVmlzdWFscyA9IG5ldyBNYXA8bnVtYmVyLCBDYXJhdmFuVmlzdWFsPigpO1xuXG4gIHByaXZhdGUgbWFwUmVjdCA9IHsgeDogMCwgeTogMCwgdzogMTI4MCwgaDogNzIwIH07XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgcHJpdmF0ZSBib3VuZFRvYXN0PzogKHRvYXN0OiBGbG9hdGluZ1RvYXN0KSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kUmVzaXplPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogR2FtZVNpbXVsYXRpb24sIG9uTm9kZU9wZW5Nb2RhbD86IChub2RlSWQ6IE5vZGVJZCkgPT4gdm9pZCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFwU2NlbmUnIH0pO1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMub25Ob2RlT3Blbk1vZGFsID0gb25Ob2RlT3Blbk1vZGFsO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyBzaW0/OiBHYW1lU2ltdWxhdGlvbjsgb25Ob2RlT3Blbk1vZGFsPzogKG5vZGVJZDogTm9kZUlkKSA9PiB2b2lkIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uc2ltKSB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIGlmIChkYXRhPy5vbk5vZGVPcGVuTW9kYWwpIHRoaXMub25Ob2RlT3Blbk1vZGFsID0gZGF0YS5vbk5vZGVPcGVuTW9kYWw7XG4gICAgdGhpcy5ub2RlVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuY2FyYXZhblZpc3VhbHMuY2xlYXIoKTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzYWhhcmFfbWFwJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zYWhhcmFfbWFwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbm9kZV9zYWx0X21pbmUnLCAnYXNzZXRzL3Nwcml0ZXMvbm9kZV9zYWx0X21pbmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdub2RlX29hc2lzJywgJ2Fzc2V0cy9zcHJpdGVzL25vZGVfb2FzaXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdub2RlX3RpbWJ1a3R1JywgJ2Fzc2V0cy9zcHJpdGVzL25vZGVfdGltYnVrdHUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdub2RlX2dvbGRmaWVsZHMnLCAnYXNzZXRzL3Nwcml0ZXMvbm9kZV9nb2xkZmllbGRzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbm9kZV9jYWlybycsICdhc3NldHMvc3ByaXRlcy9ub2RlX2NhaXJvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FyYXZhbl9jYW1lbCcsICdhc3NldHMvc3ByaXRlcy9jYXJhdmFuX2NhbWVsLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIDEuIEJhY2tncm91bmQgU2FoYXJhIE1hcFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzYWhhcmFfbWFwJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFRyYWlscyBhbmQgU2FuZHN0b3JtIGdyYXBoaWNzIGxheWVyc1xuICAgIHRoaXMucm91dGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5zdG9ybUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxOCk7XG5cbiAgICAvLyAzLiBDcmVhdGUgbGFuZG1hcmsgbm9kZXNcbiAgICAoT2JqZWN0LmtleXMoTUFQX05PREVTKSBhcyBOb2RlSWRbXSkuZm9yRWFjaCgobm9kZUlkKSA9PiB7XG4gICAgICBjb25zdCBkZWYgPSBNQVBfTk9ERVNbbm9kZUlkXTtcblxuICAgICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoMCwgMCwgNDQsIDB4ZjVjMzQ0LCAwLjE2KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHgxYTRiODQsIDAuOClcbiAgICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgZGVmLnNwcml0ZUtleSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNzIpXG4gICAgICAgIC5zZXREZXB0aCg2KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMjgsIDM0LCAweGZiZjNlMSwgMC45NClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZDk5YjI2LCAwLjk1KVxuICAgICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBkZWYuc2hvcnROYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMxMDJlNTQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTMpO1xuXG4gICAgICBjb25zdCByb2xlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGRlZi5yb2xlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyM1ZTQ3MzMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTMpO1xuXG4gICAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmhhbmRsZU5vZGVDbGljayhub2RlSWQpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMubm9kZVZpc3VhbHMuc2V0KG5vZGVJZCwge1xuICAgICAgICBpZDogbm9kZUlkLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHJpbmcsXG4gICAgICAgIGxhYmVsQmcsXG4gICAgICAgIGxhYmVsVGV4dCxcbiAgICAgICAgcm9sZVRleHQsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIDQuIExpc3RlbiBmb3IgZmxvYXRpbmcgdG9hc3RzXG4gICAgdGhpcy5ib3VuZFRvYXN0ID0gKHRvYXN0OiBGbG9hdGluZ1RvYXN0KSA9PiB0aGlzLnNwYXduVG9hc3QodG9hc3QpO1xuICAgIHRoaXMuc2ltLm9uKCd0b2FzdCcsIHRoaXMuYm91bmRUb2FzdCk7XG5cbiAgICAvLyA1LiBJbml0aWFsIHJlc3BvbnNpdmUgbGF5b3V0ICsgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuYm91bmRSZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kUmVzaXplKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJvdW5kVG9hc3QpIHtcbiAgICAgICAgdGhpcy5zaW0ub2ZmKCd0b2FzdCcsIHRoaXMuYm91bmRUb2FzdCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU5vZGVDbGljayhub2RlSWQ6IE5vZGVJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLnNpbS5jYXJhdmFucy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLnNpbS5zZWxlY3RlZENhcmF2YW5JZCk7XG4gICAgLy8gSWYgY2xpY2tpbmcgVGltYnVrdHUgb3IgQ2Fpcm8gd2hlbiBzZWxlY3RlZCBjYXJhdmFuIGlzIGFscmVhZHkgdGhlcmUgKG9yIGlkbGUgZWxzZXdoZXJlIGFuZCBkb3VibGUtdGFwcGVkKSwgb3BlbiBjaXR5IG1vZGFsXG4gICAgaWYgKHNlbGVjdGVkICYmIHNlbGVjdGVkLmN1cnJlbnROb2RlID09PSBub2RlSWQgJiYgIXNlbGVjdGVkLnRhcmdldE5vZGUpIHtcbiAgICAgIGlmIChub2RlSWQgPT09ICd0aW1idWt0dScgfHwgbm9kZUlkID09PSAnY2Fpcm8nKSB7XG4gICAgICAgIHRoaXMub25Ob2RlT3Blbk1vZGFsPy4obm9kZUlkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzZWxlY3RlZCAmJiBzZWxlY3RlZC5jdXJyZW50Tm9kZSAhPT0gbm9kZUlkKSB7XG4gICAgICBjb25zdCByb3V0ZWQgPSB0aGlzLnNpbS5yb3V0ZUNhcmF2YW4oc2VsZWN0ZWQuaWQsIG5vZGVJZCk7XG4gICAgICBpZiAocm91dGVkKSByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRmFsbGJhY2s6IG9wZW4gbW9kYWwgZm9yIFRpbWJ1a3R1IG9yIENhaXJvXG4gICAgaWYgKG5vZGVJZCA9PT0gJ3RpbWJ1a3R1JyB8fCBub2RlSWQgPT09ICdjYWlybycpIHtcbiAgICAgIHRoaXMub25Ob2RlT3Blbk1vZGFsPy4obm9kZUlkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG5vcm1Ub1dvcmxkKG54OiBudW1iZXIsIG55OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLm1hcFJlY3QueCArIG54ICogdGhpcy5tYXBSZWN0LncsXG4gICAgICB5OiB0aGlzLm1hcFJlY3QueSArIG55ICogdGhpcy5tYXBSZWN0LmgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ292ZXItZmlsbCBiYWNrZ3JvdW5kIFNhaGFyYSBtYXAgY2xlYW5seSB3aXRoIHplcm8gYmxhY2sgYmFyc1xuICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdzYWhhcmFfbWFwJykuZ2V0U291cmNlSW1hZ2UoKTtcbiAgICBjb25zdCBpbWdXID0gdGV4LndpZHRoIHx8IDIwNDg7XG4gICAgY29uc3QgaW1nSCA9IHRleC5oZWlnaHQgfHwgMTAyNDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgod2lkdGggLyBpbWdXLCBoZWlnaHQgLyBpbWdIKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoY292ZXJTY2FsZSk7XG5cbiAgICAvLyBTYWZlIGludGVyYWN0aXZlIHBsYXlmaWVsZCBtYXJnaW5zIHNvIGxhbmRtYXJrcyBzdGF5IGNsZWFyIG9mIHRvcCBIVUQgJiBib3R0b20gZG9ja1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoZWlnaHQgPiB3aWR0aDtcbiAgICBjb25zdCB0b3BQYWQgPSBpc1BvcnRyYWl0ID8gTWF0aC5tYXgoMTA4LCBoZWlnaHQgKiAwLjE0KSA6IE1hdGgubWF4KDgyLCBoZWlnaHQgKiAwLjEyKTtcbiAgICBjb25zdCBib3RQYWQgPSBpc1BvcnRyYWl0ID8gTWF0aC5tYXgoMTE1LCBoZWlnaHQgKiAwLjE1KSA6IE1hdGgubWF4KDg0LCBoZWlnaHQgKiAwLjEzKTtcbiAgICBjb25zdCBzaWRlUGFkID0gaXNQb3J0cmFpdCA/IE1hdGgubWF4KDIyLCB3aWR0aCAqIDAuMDQpIDogTWF0aC5tYXgoNDAsIHdpZHRoICogMC4wNSk7XG5cbiAgICB0aGlzLm1hcFJlY3QgPSB7XG4gICAgICB4OiBzaWRlUGFkLFxuICAgICAgeTogdG9wUGFkLFxuICAgICAgdzogTWF0aC5tYXgoMjgwLCB3aWR0aCAtIHNpZGVQYWQgKiAyKSxcbiAgICAgIGg6IE1hdGgubWF4KDIyMCwgaGVpZ2h0IC0gdG9wUGFkIC0gYm90UGFkKSxcbiAgICB9O1xuXG4gICAgY29uc3QgcmVmVW5pdCA9IE1hdGgubWluKHRoaXMubWFwUmVjdC53IC8gMTEwMCwgdGhpcy5tYXBSZWN0LmggLyA1NjApO1xuICAgIGNvbnN0IGljb25TY2FsZUZhY3RvciA9IFBoYXNlci5NYXRoLkNsYW1wKHJlZlVuaXQsIDAuNDUsIDEuMDgpO1xuXG4gICAgdGhpcy5ub2RlVmlzdWFscy5mb3JFYWNoKChudiwgbm9kZUlkKSA9PiB7XG4gICAgICBjb25zdCBkZWYgPSBNQVBfTk9ERVNbbm9kZUlkXTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubm9ybVRvV29ybGQoZGVmLm54LCBkZWYubnkpO1xuICAgICAgbnYuc3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIDggKiBpY29uU2NhbGVGYWN0b3IpO1xuICAgICAgbnYuc3ByaXRlLnNldFNjYWxlKGRlZi5iYXNlU2NhbGUgKiBpY29uU2NhbGVGYWN0b3IpO1xuXG4gICAgICBudi5yaW5nLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIDQgKiBpY29uU2NhbGVGYWN0b3IpO1xuICAgICAgbnYucmluZy5zZXRTY2FsZShpY29uU2NhbGVGYWN0b3IpO1xuXG4gICAgICBjb25zdCBsYWJlbFkgPSBwb3MueSArIDQ0ICogaWNvblNjYWxlRmFjdG9yO1xuICAgICAgY29uc3Qgc2hvd1JvbGUgPSAhaXNQb3J0cmFpdCAmJiB3aWR0aCA+PSA2ODA7XG4gICAgICBudi5sYWJlbFRleHQuc2V0Rm9udFNpemUoaXNQb3J0cmFpdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgICBudi5yb2xlVGV4dC5zZXRWaXNpYmxlKHNob3dSb2xlKTtcblxuICAgICAgY29uc3QgYm94VyA9IE1hdGgubWF4KFxuICAgICAgICBudi5sYWJlbFRleHQud2lkdGggKyAxOCxcbiAgICAgICAgc2hvd1JvbGUgPyBudi5yb2xlVGV4dC53aWR0aCArIDE2IDogMFxuICAgICAgKTtcbiAgICAgIGNvbnN0IGJveEggPSBzaG93Um9sZSA/IDM0IDogMjI7XG5cbiAgICAgIG52LmxhYmVsQmcuc2V0UG9zaXRpb24ocG9zLngsIGxhYmVsWSkuc2V0U2l6ZShib3hXLCBib3hIKTtcbiAgICAgIG52LmxhYmVsVGV4dC5zZXRQb3NpdGlvbihwb3MueCwgc2hvd1JvbGUgPyBsYWJlbFkgLSA3IDogbGFiZWxZKTtcbiAgICAgIG52LnJvbGVUZXh0LnNldFBvc2l0aW9uKHBvcy54LCBsYWJlbFkgKyA4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlQ2FyYXZhblZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlSWRzID0gbmV3IFNldCh0aGlzLnNpbS5jYXJhdmFucy5tYXAoKGMpID0+IGMuaWQpKTtcblxuICAgIC8vIFJlbW92ZSBzdGFsZSB2aXN1YWxzIChlLmcuLCBhZnRlciByZXN0YXJ0KVxuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMuY2FyYXZhblZpc3VhbHMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNhcmF2YW5WaXN1YWxzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIG1pc3NpbmcgdmlzdWFsc1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnNpbS5jYXJhdmFucykge1xuICAgICAgaWYgKHRoaXMuY2FyYXZhblZpc3VhbHMuaGFzKGMuaWQpKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE1KTtcblxuICAgICAgY29uc3Qgc2VsZWN0aW9uSGFsbyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoMCwgNCwgMjgsIDB4MmU3M2JmLCAwLjIyKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmNWMzNDQsIDAuOTUpO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ2NhcmF2YW5fY2FtZWwnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC43MilcbiAgICAgICAgLnNldFNjYWxlKDAuMjgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdENhcmF2YW4oYy5pZCk7XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgY2FyZ29CYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgLTM0LCA2MiwgMTgsIDB4MTAyZTU0LCAwLjkyKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGY1YzM0NCwgMC45KTtcblxuICAgICAgY29uc3QgY2FyZ29UZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTM0LCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY4ZTYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3Qgd2F0ZXJCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgMjAsIDQ0LCA2LCAweDJjMWUxMiwgMC43NSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHdhdGVyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoLTIxLCAyMCwgNDIsIDQsIDB4MzViNWU1LCAxKVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW3NlbGVjdGlvbkhhbG8sIHNwcml0ZSwgY2FyZ29CYWRnZSwgY2FyZ29UZXh0LCB3YXRlckJnLCB3YXRlckZpbGxdKTtcblxuICAgICAgdGhpcy5jYXJhdmFuVmlzdWFscy5zZXQoYy5pZCwge1xuICAgICAgICBpZDogYy5pZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHNlbGVjdGlvbkhhbG8sXG4gICAgICAgIGNhcmdvQmFkZ2UsXG4gICAgICAgIGNhcmdvVGV4dCxcbiAgICAgICAgd2F0ZXJCZyxcbiAgICAgICAgd2F0ZXJGaWxsLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blRvYXN0KHRvYXN0OiBGbG9hdGluZ1RvYXN0KTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5ub3JtVG9Xb3JsZCh0b2FzdC5ueCwgdG9hc3QubnkpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwb3MueCwgcG9zLnksIHRvYXN0LnRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogdG9hc3QuY29sb3IsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmYmYzZTEnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiBwb3MueSAtIDM2LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTY1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIFN0ZXAgc2ltdWxhdGlvblxuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgLy8gU3luYyBjYXJhdmFuIHZpc3VhbHNcbiAgICB0aGlzLmVuc3VyZUNhcmF2YW5WaXN1YWxzKCk7XG5cbiAgICAvLyBEcmF3IHJvdXRlcyAmIGFjdGl2ZSBoaWdobGlnaHRzXG4gICAgdGhpcy5kcmF3Um91dGVzKCk7XG5cbiAgICAvLyBEcmF3IHNhbmRzdG9ybXNcbiAgICB0aGlzLmRyYXdTYW5kc3Rvcm1zKCk7XG5cbiAgICAvLyBVcGRhdGUgbm9kZSByaW5ncyAoaGlnaGxpZ2h0IHZhbGlkIHRhcmdldHMgZm9yIHNlbGVjdGVkIGNhcmF2YW4pXG4gICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLnNpbS5jYXJhdmFucy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLnNpbS5zZWxlY3RlZENhcmF2YW5JZCk7XG4gICAgY29uc3QgcHVsc2UgPSAwLjcyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC41KSAqIDAuMjU7XG5cbiAgICB0aGlzLm5vZGVWaXN1YWxzLmZvckVhY2goKG52LCBub2RlSWQpID0+IHtcbiAgICAgIGNvbnN0IGlzRGlyZWN0TmVpZ2hib3IgPVxuICAgICAgICBzZWxlY3RlZCAmJiAhc2VsZWN0ZWQudGFyZ2V0Tm9kZSAmJiBNQVBfTk9ERVNbc2VsZWN0ZWQuY3VycmVudE5vZGVdLm5laWdoYm9ycy5pbmNsdWRlcyhub2RlSWQpO1xuICAgICAgY29uc3QgaXNUdXRvcmlhbFRhcmdldCA9XG4gICAgICAgICh0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPT09IDAgJiYgbm9kZUlkID09PSAnYnVyZScpIHx8XG4gICAgICAgICh0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPT09IDEgJiYgbm9kZUlkID09PSAndGltYnVrdHUnKSB8fFxuICAgICAgICAodGhpcy5zaW0udHV0b3JpYWxTdGVwID09PSAyICYmIG5vZGVJZCA9PT0gJ2NhaXJvJyk7XG5cbiAgICAgIGlmIChpc1R1dG9yaWFsVGFyZ2V0KSB7XG4gICAgICAgIG52LnJpbmcuc2V0RmlsbFN0eWxlKDB4ZjVjMzQ0LCAwLjMyICogcHVsc2UpO1xuICAgICAgICBudi5yaW5nLnNldFN0cm9rZVN0eWxlKDQsIDB4ZjVjMzQ0LCAxKTtcbiAgICAgIH0gZWxzZSBpZiAoaXNEaXJlY3ROZWlnaGJvcikge1xuICAgICAgICBudi5yaW5nLnNldEZpbGxTdHlsZSgweDJlNzNiZiwgMC4yICogcHVsc2UpO1xuICAgICAgICBudi5yaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4MmU3M2JmLCAwLjkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbnYucmluZy5zZXRGaWxsU3R5bGUoMHhmNWMzNDQsIDAuMDgpO1xuICAgICAgICBudi5yaW5nLnNldFN0cm9rZVN0eWxlKDIsIDB4Yjk1ZjM0LCAwLjQ1KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSBjYXJhdmFuIHBvc2l0aW9ucywgZ2FpdCBib2IsIGNhcmdvIGJhZGdlcywgYW5kIHdhdGVyIGJhcnNcbiAgICBjb25zdCByZWZVbml0ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLm1pbih0aGlzLm1hcFJlY3QudyAvIDExMDAsIHRoaXMubWFwUmVjdC5oIC8gNTYwKSxcbiAgICAgIDAuNTIsXG4gICAgICAxLjA1XG4gICAgKTtcblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnNpbS5jYXJhdmFucykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5jYXJhdmFuVmlzdWFscy5nZXQoYy5pZCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubm9ybVRvV29ybGQoYy5ueCwgYy5ueSk7XG4gICAgICBjb25zdCBpc01vdmluZyA9IGMudGFyZ2V0Tm9kZSAhPT0gbnVsbDtcbiAgICAgIGNvbnN0IGJvYiA9IGlzTW92aW5nID8gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOSArIGMuaWQpICogMi41IDogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMiArIGMuaWQpICogMC44O1xuXG4gICAgICAvLyBTbGlnaHQgb2Zmc2V0IHdoZW4gcGFya2VkIGF0IGEgbm9kZSBzbyBtdWx0aXBsZSBjYXJhdmFucyBzdGF5IGNsaWNrYWJsZVxuICAgICAgY29uc3QgcGFya09mZnNldFggPSBpc01vdmluZyA/IDAgOiAoKGMuaWQgLSAxKSAlIDIgPT09IDAgPyAtMjQgOiAyNCkgKiByZWZVbml0O1xuICAgICAgY29uc3QgcGFya09mZnNldFkgPSBpc01vdmluZyA/IDAgOiAtMTggKiByZWZVbml0O1xuXG4gICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvcy54ICsgcGFya09mZnNldFgsIHBvcy55ICsgcGFya09mZnNldFkgKyBib2IpO1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRTY2FsZShyZWZVbml0KTtcbiAgICAgIHZpcy5zcHJpdGUuc2V0RmxpcFgoYy5mYWNpbmdMZWZ0KTtcblxuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IGMuaWQgPT09IHRoaXMuc2ltLnNlbGVjdGVkQ2FyYXZhbklkO1xuICAgICAgdmlzLnNlbGVjdGlvbkhhbG8uc2V0VmlzaWJsZShpc1NlbGVjdGVkKTtcbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIHZpcy5zZWxlY3Rpb25IYWxvLnNldFNjYWxlKDAuOTUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1KSAqIDAuMDgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDYXJnbyBiYWRnZVxuICAgICAgaWYgKGMuY2FyZ29UeXBlID09PSAnc2FsdCcpIHtcbiAgICAgICAgdmlzLmNhcmdvVGV4dC5zZXRUZXh0KGBTQUxUICR7Yy5jYXJnb0Ftb3VudH1gKTtcbiAgICAgICAgdmlzLmNhcmdvQmFkZ2Uuc2V0RmlsbFN0eWxlKDB4NWI0YTNhLCAwLjk0KTtcbiAgICAgIH0gZWxzZSBpZiAoYy5jYXJnb1R5cGUgPT09ICdnb2xkJykge1xuICAgICAgICB2aXMuY2FyZ29UZXh0LnNldFRleHQoYEdPTEQgJHtjLmNhcmdvQW1vdW50fWApO1xuICAgICAgICB2aXMuY2FyZ29CYWRnZS5zZXRGaWxsU3R5bGUoMHg5YzY1MDgsIDAuOTQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdmlzLmNhcmdvVGV4dC5zZXRUZXh0KGAjJHtjLmlkfSBJRExFYCk7XG4gICAgICAgIHZpcy5jYXJnb0JhZGdlLnNldEZpbGxTdHlsZSgweDEwMmU1NCwgMC44OCk7XG4gICAgICB9XG4gICAgICB2aXMuY2FyZ29CYWRnZS5zZXRTaXplKE1hdGgubWF4KDU0LCB2aXMuY2FyZ29UZXh0LndpZHRoICsgMTIpLCAxOCk7XG5cbiAgICAgIC8vIFdhdGVyIGJhclxuICAgICAgY29uc3QgcmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcChjLndhdGVyIC8gYy5tYXhXYXRlciwgMCwgMSk7XG4gICAgICB2aXMud2F0ZXJGaWxsLndpZHRoID0gTWF0aC5tYXgoMSwgNDIgKiByYXRpbyk7XG4gICAgICB2aXMud2F0ZXJGaWxsLnNldEZpbGxTdHlsZShyYXRpbyA+IDAuMzUgPyAweDM1YjVlNSA6IDB4ZDk0ODNiLCAxKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSb3V0ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLnNpbS5jYXJhdmFucy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLnNpbS5zZWxlY3RlZENhcmF2YW5JZCk7XG5cbiAgICBmb3IgKGNvbnN0IGVkZ2Ugb2YgUk9VVEVfRURHRVMpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLm5vcm1Ub1dvcmxkKE1BUF9OT0RFU1tlZGdlLmZyb21dLm54LCBNQVBfTk9ERVNbZWRnZS5mcm9tXS5ueSk7XG4gICAgICBjb25zdCBiID0gdGhpcy5ub3JtVG9Xb3JsZChNQVBfTk9ERVNbZWRnZS50b10ubngsIE1BUF9OT0RFU1tlZGdlLnRvXS5ueSk7XG4gICAgICBjb25zdCBtaWRYID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgICBjb25zdCBtaWRZID0gKGEueSArIGIueSkgKiAwLjUgLSB0aGlzLm1hcFJlY3QuaCAqIDAuMDI1O1xuXG4gICAgICBjb25zdCBpc1N0b3JtID0gdGhpcy5zaW0uc2FuZHN0b3Jtcy5zb21lKChzKSA9PiBzLmVkZ2VJZCA9PT0gZWRnZS5pZCAmJiAhcy5zaGllbGRlZCk7XG4gICAgICBjb25zdCBpc0hpZ2hsaWdodGVkID1cbiAgICAgICAgc2VsZWN0ZWQgJiZcbiAgICAgICAgIXNlbGVjdGVkLnRhcmdldE5vZGUgJiZcbiAgICAgICAgKGVkZ2UuZnJvbSA9PT0gc2VsZWN0ZWQuY3VycmVudE5vZGUgfHwgZWRnZS50byA9PT0gc2VsZWN0ZWQuY3VycmVudE5vZGUpO1xuXG4gICAgICBjb25zdCBjb2xvciA9IGlzU3Rvcm0gPyAweGM4NGMxYyA6IGlzSGlnaGxpZ2h0ZWQgPyAweDFhNGI4NCA6IDB4N2Q0YzI0O1xuICAgICAgY29uc3QgYWxwaGEgPSBpc1N0b3JtID8gMC45IDogaXNIaWdobGlnaHRlZCA/IDAuODggOiAwLjU1O1xuICAgICAgY29uc3Qgd2lkdGggPSBpc1N0b3JtID8gNSA6IGlzSGlnaGxpZ2h0ZWQgPyA0LjUgOiAzO1xuXG4gICAgICB0aGlzLnJvdXRlR3JhcGhpY3MubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgYWxwaGEpO1xuXG4gICAgICAvLyBEcmF3IGRhc2hlZCBxdWFkcmF0aWMgY3VydmVcbiAgICAgIGNvbnN0IHN0ZXBzID0gMTg7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpICs9IDIpIHtcbiAgICAgICAgY29uc3QgdDAgPSBpIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IHQxID0gTWF0aC5taW4oMSwgKGkgKyAxLjE1KSAvIHN0ZXBzKTtcbiAgICAgICAgY29uc3QgcDAgPSB0aGlzLnF1YWRQb2ludChhLngsIGEueSwgbWlkWCwgbWlkWSwgYi54LCBiLnksIHQwKTtcbiAgICAgICAgY29uc3QgcDEgPSB0aGlzLnF1YWRQb2ludChhLngsIGEueSwgbWlkWCwgbWlkWSwgYi54LCBiLnksIHQxKTtcbiAgICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLnJvdXRlR3JhcGhpY3MubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgICAgICB0aGlzLnJvdXRlR3JhcGhpY3MubGluZVRvKHAxLngsIHAxLnkpO1xuICAgICAgICB0aGlzLnJvdXRlR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NhbmRzdG9ybXMoKTogdm9pZCB7XG4gICAgdGhpcy5zdG9ybUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBzdG9ybSBvZiB0aGlzLnNpbS5zYW5kc3Rvcm1zKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5ub3JtVG9Xb3JsZChNQVBfTk9ERVNbc3Rvcm0uZnJvbV0ubngsIE1BUF9OT0RFU1tzdG9ybS5mcm9tXS5ueSk7XG4gICAgICBjb25zdCBiID0gdGhpcy5ub3JtVG9Xb3JsZChNQVBfTk9ERVNbc3Rvcm0udG9dLm54LCBNQVBfTk9ERVNbc3Rvcm0udG9dLm55KTtcbiAgICAgIGNvbnN0IGN4ID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgICBjb25zdCBjeSA9IChhLnkgKyBiLnkpICogMC41IC0gdGhpcy5tYXBSZWN0LmggKiAwLjAyO1xuXG4gICAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1pbih0aGlzLm1hcFJlY3QudywgdGhpcy5tYXBSZWN0LmgpICogMC4wODU7XG4gICAgICBjb25zdCBiYXNlQ29sb3IgPSBzdG9ybS5zaGllbGRlZCA/IDB4MzViNWU1IDogMHhkOTgyMmI7XG4gICAgICBjb25zdCByaW5nQ29sb3IgPSBzdG9ybS5zaGllbGRlZCA/IDB4OWNlMmZmIDogMHhmZmUwYTM7XG5cbiAgICAgIHRoaXMuc3Rvcm1HcmFwaGljcy5maWxsU3R5bGUoYmFzZUNvbG9yLCBzdG9ybS5zaGllbGRlZCA/IDAuMjIgOiAwLjM0KTtcbiAgICAgIHRoaXMuc3Rvcm1HcmFwaGljcy5maWxsQ2lyY2xlKGN4LCBjeSwgcmFkaXVzKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgc3dpcmxpbmcgYXJjc1xuICAgICAgdGhpcy5zdG9ybUdyYXBoaWNzLmxpbmVTdHlsZSgzLCByaW5nQ29sb3IsIDAuODUpO1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCAzOyBrKyspIHtcbiAgICAgICAgY29uc3Qgc3RhcnRBbmdsZSA9IHRoaXMuZWxhcHNlZCAqICgzLjIgKyBrICogMC42KSArIGsgKiAyLjE7XG4gICAgICAgIHRoaXMuc3Rvcm1HcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5zdG9ybUdyYXBoaWNzLmFyYyhjeCwgY3ksIHJhZGl1cyAqICgwLjQ1ICsgayAqIDAuMjQpLCBzdGFydEFuZ2xlLCBzdGFydEFuZ2xlICsgMS45KTtcbiAgICAgICAgdGhpcy5zdG9ybUdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHF1YWRQb2ludChcbiAgICB4MDogbnVtYmVyLFxuICAgIHkwOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB0OiBudW1iZXJcbiAgKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogaW52ICogaW52ICogeDAgKyAyICogaW52ICogdCAqIGN4ICsgdCAqIHQgKiB4MSxcbiAgICAgIHk6IGludiAqIGludiAqIHkwICsgMiAqIGludiAqIHQgKiBjeSArIHQgKiB0ICogeTEsXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRWR1VG9waWMsIE1hcE5vZGUsIE5vZGVJZCwgUm91dGVFZGdlLCBTdGFyQ2hhcnRUaWVyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVBfTk9ERVM6IFJlY29yZDxOb2RlSWQsIE1hcE5vZGU+ID0ge1xuICB0YWdoYXphOiB7XG4gICAgaWQ6ICd0YWdoYXphJyxcbiAgICBuYW1lOiAnVGFnaGF6YSBTYWx0IE1pbmVzJyxcbiAgICBzaG9ydE5hbWU6ICdUYWdoYXphJyxcbiAgICByb2xlOiAnTG9hZHMgMjAgU2FsdCBCbG9ja3MnLFxuICAgIHNwcml0ZUtleTogJ25vZGVfc2FsdF9taW5lJyxcbiAgICBueDogMC4xNixcbiAgICBueTogMC4yOSxcbiAgICBiYXNlU2NhbGU6IDAuNDQsXG4gICAgbmVpZ2hib3JzOiBbJ29hc2lzX3dlc3QnXSxcbiAgfSxcbiAgb2FzaXNfd2VzdDoge1xuICAgIGlkOiAnb2FzaXNfd2VzdCcsXG4gICAgbmFtZTogJ0FyYW91YW5lIE9hc2lzJyxcbiAgICBzaG9ydE5hbWU6ICdBcmFvdWFuZSBPYXNpcycsXG4gICAgcm9sZTogJ1JlZmlsbHMgV2F0ZXIgdG8gMTAwJScsXG4gICAgc3ByaXRlS2V5OiAnbm9kZV9vYXNpcycsXG4gICAgbng6IDAuMjYsXG4gICAgbnk6IDAuNTAsXG4gICAgYmFzZVNjYWxlOiAwLjQyLFxuICAgIG5laWdoYm9yczogWyd0YWdoYXphJywgJ3RpbWJ1a3R1JywgJ2J1cmUnXSxcbiAgfSxcbiAgYnVyZToge1xuICAgIGlkOiAnYnVyZScsXG4gICAgbmFtZTogJ0J1cmUgR29sZGZpZWxkcycsXG4gICAgc2hvcnROYW1lOiAnQnVyZSBHb2xkJyxcbiAgICByb2xlOiAnVHJhZGVzIFNhbHQgZm9yIDR4IEdvbGQnLFxuICAgIHNwcml0ZUtleTogJ25vZGVfZ29sZGZpZWxkcycsXG4gICAgbng6IDAuMTcsXG4gICAgbnk6IDAuNzcsXG4gICAgYmFzZVNjYWxlOiAwLjQ1LFxuICAgIG5laWdoYm9yczogWydvYXNpc193ZXN0JywgJ3RpbWJ1a3R1J10sXG4gIH0sXG4gIHRpbWJ1a3R1OiB7XG4gICAgaWQ6ICd0aW1idWt0dScsXG4gICAgbmFtZTogJ1RpbWJ1a3R1ICYgU2Fua29yZScsXG4gICAgc2hvcnROYW1lOiAnVGltYnVrdHUnLFxuICAgIHJvbGU6ICdMaWJyYXJpZXMsIFN0YXJzICYgSHViJyxcbiAgICBzcHJpdGVLZXk6ICdub2RlX3RpbWJ1a3R1JyxcbiAgICBueDogMC40NSxcbiAgICBueTogMC42OCxcbiAgICBiYXNlU2NhbGU6IDAuNDIsXG4gICAgbmVpZ2hib3JzOiBbJ29hc2lzX3dlc3QnLCAnYnVyZScsICdvYXNpc19lYXN0J10sXG4gIH0sXG4gIG9hc2lzX2Vhc3Q6IHtcbiAgICBpZDogJ29hc2lzX2Vhc3QnLFxuICAgIG5hbWU6ICdUYW1hbnJhc3NldCBPYXNpcycsXG4gICAgc2hvcnROYW1lOiAnVGFtYW5yYXNzZXQnLFxuICAgIHJvbGU6ICdQaWxncmltYWdlIFdhdGVyIFN0b3AnLFxuICAgIHNwcml0ZUtleTogJ25vZGVfb2FzaXMnLFxuICAgIG54OiAwLjY2LFxuICAgIG55OiAwLjQ4LFxuICAgIGJhc2VTY2FsZTogMC40MixcbiAgICBuZWlnaGJvcnM6IFsndGltYnVrdHUnLCAnY2Fpcm8nXSxcbiAgfSxcbiAgY2Fpcm86IHtcbiAgICBpZDogJ2NhaXJvJyxcbiAgICBuYW1lOiAnQ2Fpcm8gTWFya2V0JyxcbiAgICBzaG9ydE5hbWU6ICdDYWlybycsXG4gICAgcm9sZTogJ0Rpc2J1cnNlIEdvbGQgJiBQcmVzdGlnZScsXG4gICAgc3ByaXRlS2V5OiAnbm9kZV9jYWlybycsXG4gICAgbng6IDAuODUsXG4gICAgbnk6IDAuMzQsXG4gICAgYmFzZVNjYWxlOiAwLjQyLFxuICAgIG5laWdoYm9yczogWydvYXNpc19lYXN0J10sXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUk9VVEVfRURHRVM6IFJvdXRlRWRnZVtdID0gW1xuICB7IGlkOiAndGFnaGF6YS1vYXNpc193ZXN0JywgZnJvbTogJ3RhZ2hhemEnLCB0bzogJ29hc2lzX3dlc3QnLCBkaXN0YW5jZTogNS41LCB3YXRlckNvc3Q6IDIyIH0sXG4gIHsgaWQ6ICdvYXNpc193ZXN0LWJ1cmUnLCBmcm9tOiAnb2FzaXNfd2VzdCcsIHRvOiAnYnVyZScsIGRpc3RhbmNlOiA2LjAsIHdhdGVyQ29zdDogMjQgfSxcbiAgeyBpZDogJ29hc2lzX3dlc3QtdGltYnVrdHUnLCBmcm9tOiAnb2FzaXNfd2VzdCcsIHRvOiAndGltYnVrdHUnLCBkaXN0YW5jZTogNS4yLCB3YXRlckNvc3Q6IDE4IH0sXG4gIHsgaWQ6ICdidXJlLXRpbWJ1a3R1JywgZnJvbTogJ2J1cmUnLCB0bzogJ3RpbWJ1a3R1JywgZGlzdGFuY2U6IDUuOCwgd2F0ZXJDb3N0OiAxNiB9LFxuICB7IGlkOiAndGltYnVrdHUtb2FzaXNfZWFzdCcsIGZyb206ICd0aW1idWt0dScsIHRvOiAnb2FzaXNfZWFzdCcsIGRpc3RhbmNlOiA3LjAsIHdhdGVyQ29zdDogMjggfSxcbiAgeyBpZDogJ29hc2lzX2Vhc3QtY2Fpcm8nLCBmcm9tOiAnb2FzaXNfZWFzdCcsIHRvOiAnY2Fpcm8nLCBkaXN0YW5jZTogNi41LCB3YXRlckNvc3Q6IDI2IH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZmluZEVkZ2UoYTogTm9kZUlkLCBiOiBOb2RlSWQpOiBSb3V0ZUVkZ2UgfCB1bmRlZmluZWQge1xuICByZXR1cm4gUk9VVEVfRURHRVMuZmluZChcbiAgICAoZSkgPT4gKGUuZnJvbSA9PT0gYSAmJiBlLnRvID09PSBiKSB8fCAoZS5mcm9tID09PSBiICYmIGUudG8gPT09IGEpXG4gICk7XG59XG5cbmV4cG9ydCBjb25zdCBTVEFSX0NIQVJUX1RJRVJTOiBTdGFyQ2hhcnRUaWVyW10gPSBbXG4gIHtcbiAgICBsZXZlbDogMSxcbiAgICBuYW1lOiAnU2FoYXJhbiBDb21wYXNzIFNjcm9sbHMnLFxuICAgIGNvc3Q6IDcwLFxuICAgIHNwZWVkQm9udXM6IDAuMjUsXG4gICAgc2Nob2xhcnNoaXBSZXdhcmQ6IDE0LFxuICAgIGRlc2NyaXB0aW9uOiAnQ2FyYXZhbnMgdHJhdmVsIDI1JSBmYXN0ZXIgYWxvbmcgYWxsIGRlc2VydCByb3V0ZXMuJyxcbiAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICdUaW1idWt0dSBzY2hvbGFycyBjb3BpZWQgbmF2aWdhdGlvbmFsIHRyZWF0aXNlcyB0aGF0IGhlbHBlZCBndWlkZXMgdHJhY2sgZGVzZXJ0IGxhbmRtYXJrcyBhY3Jvc3Mgc2hpZnRpbmcgZHVuZXMuJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiAyLFxuICAgIG5hbWU6ICdTYW5rb3JlIEFzdHJvbGFiZSBUYWJsZXMnLFxuICAgIGNvc3Q6IDEyMCxcbiAgICBzcGVlZEJvbnVzOiAwLjUsXG4gICAgc2Nob2xhcnNoaXBSZXdhcmQ6IDE4LFxuICAgIGRlc2NyaXB0aW9uOiAnQ2FyYXZhbnMgdHJhdmVsIDUwJSBmYXN0ZXIgYW5kIGxvc2UgbGVzcyBzcGVlZCBpbiBzYW5kc3Rvcm1zLicsXG4gICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAnQXN0cm9ub21lcnMgaW4gTWFsaSB1c2VkIGJyYXNzIGFzdHJvbGFiZXMgYW5kIHN0YXIgdGFibGVzIHRvIG1lYXN1cmUgbGF0aXR1ZGUgYW5kIG5hdmlnYXRlIHNhZmVseSBieSBuaWdodC4nLFxuICB9LFxuICB7XG4gICAgbGV2ZWw6IDMsXG4gICAgbmFtZTogJ0dyYW5kIENlbGVzdGlhbCBTdGFyIENoYXJ0cycsXG4gICAgY29zdDogMTgwLFxuICAgIHNwZWVkQm9udXM6IDAuOCxcbiAgICBzY2hvbGFyc2hpcFJld2FyZDogMjQsXG4gICAgZGVzY3JpcHRpb246ICdDYXJhdmFucyB0cmF2ZWwgODAlIGZhc3RlciBhY3Jvc3MgdGhlIGVudGlyZSBTYWhhcmEgbmV0d29yay4nLFxuICAgIGhpc3RvcmljYWxOb3RlOlxuICAgICAgJ0h1bmRyZWRzIG9mIHRob3VzYW5kcyBvZiBtYW51c2NyaXB0cyBpbiBUaW1idWt0dSBjb3ZlcmVkIGFzdHJvbm9teSwgbWF0aGVtYXRpY3MsIGxhdywgYW5kIG1lZGljaW5lLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTElCUkFSWV9HUkFOVF9CQVNFX0NPU1QgPSA2NTtcbmV4cG9ydCBjb25zdCBMSUJSQVJZX0dSQU5UX1NURVBfQ09TVCA9IDI1O1xuZXhwb3J0IGNvbnN0IExJQlJBUllfU0NIT0xBUlNISVBfUkVXQVJEID0gMTQ7XG5leHBvcnQgY29uc3QgTkVXX0NBUkFWQU5fQ09TVCA9IDk1O1xuZXhwb3J0IGNvbnN0IE1BWF9DQVJBVkFOUyA9IDQ7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUyA9IFtcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDQgXHUyMDE0IFNhbHQgZm9yIEdvbGQnLFxuICAgIHRleHQ6ICdXZWxjb21lLCBSb3lhbCBUcmVhc3VyZXIhIENhcmF2YW4gIzEgaXMgbG9hZGVkIHdpdGggU2FsdCBhdCBBcmFvdWFuZSBPYXNpcy4gVGFwIEJ1cmUgR29sZGZpZWxkcyAoYm90dG9tLWxlZnQpIHRvIHRyYWRlIFNhbHQgZm9yIEdvbGQhJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAyIG9mIDQgXHUyMDE0IEJ1aWxkIFRpbWJ1a3R1IFNjaG9sYXJzaGlwJyxcbiAgICB0ZXh0OiAnR3JlYXQgdHJhZGUhIE5vdyBvcGVuIHRoZSBTYW5rb3JlIGJ1dHRvbiAodG9wLXJpZ2h0KSBvciB0YXAgVGltYnVrdHUgdG8gZnVuZCBhIE1hbnVzY3JpcHQgTGlicmFyeSBvciBzcG9uc29yIEFzdHJvbm9teSBTdGFyIENoYXJ0cy4nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdTdGVwIDMgb2YgNCBcdTIwMTQgUm91dGUgR29sZCB0byBDYWlybycsXG4gICAgdGV4dDogJ1NlbmQgYSBHb2xkIGNhcmF2YW4gZWFzdCB0aHJvdWdoIFRhbWFucmFzc2V0IE9hc2lzIHRvIENhaXJvLCB0aGVuIG9wZW4gdGhlIENhaXJvIGJ1dHRvbiB0byBwYWNlIHlvdXIgZ29sZCBzcGVuZGluZyBjYXJlZnVsbHkuJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RlcCA0IG9mIDQgXHUyMDE0IFJlYWNoIDEwMCBTY2hvbGFyc2hpcCcsXG4gICAgdGV4dDogJ0tlZXAgQ2Fpcm8gSW5mbGF0aW9uIGJlbG93IDEwMCUsIHNoaWVsZCBjYXJhdmFucyBkdXJpbmcgc2FuZHN0b3JtcyB3aXRoIFdhdGVyLCBhbmQgcmVhY2ggMTAwIFNjaG9sYXJzaGlwIFBvaW50cyBiZWZvcmUgMTMzMCB0byB3aW4hJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFRFVfVE9QSUNTOiBSZWNvcmQ8c3RyaW5nLCBFZHVUb3BpYz4gPSB7XG4gIHN1cHBseV9kZW1hbmQ6IHtcbiAgICBpZDogJ3N1cHBseV9kZW1hbmQnLFxuICAgIGJhZGdlOiAnRWNvbm9taWNzIENvbmNlcHQnLFxuICAgIHRpdGxlOiAnU3VwcGx5ICYgRGVtYW5kOiBXaHkgU2FsdCBXYXMgV29ydGggSXRzIFdlaWdodCBpbiBHb2xkJyxcbiAgICBib2R5OiAnSW4gdGhlIG5vcnRoZXJuIFNhaGFyYSAoVGFnaGF6YSksIHJvY2sgc2FsdCB3YXMgYWJ1bmRhbnQuIEluIFdlc3QgQWZyaWNhXHUyMDE5cyBzb3V0aGVybiBnb2xkZmllbGRzIChCdXJlKSwgZ29sZCB3YXMgcGxlbnRpZnVsXHUyMDE0YnV0IHBlb3BsZSB1cmdlbnRseSBuZWVkZWQgc2FsdCB0byBwcmVzZXJ2ZSBmb29kIGFuZCBzdGF5IGhlYWx0aHkgaW4gdGhlIGhlYXQuIE1vdmluZyBzYWx0IHNvdXRoIGFuZCBnb2xkIG5vcnRoIGNyZWF0ZWQgZW5vcm1vdXMgdmFsdWUgZm9yIGJvdGggcmVnaW9ucyEnLFxuICAgIHRlcm06ICdTdXBwbHkgJiBEZW1hbmQnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnV2hlbiBzb21ldGhpbmcgaXMgc2NhcmNlIChsb3cgc3VwcGx5KSBhbmQgbWFueSBwZW9wbGUgbmVlZCBpdCAoaGlnaCBkZW1hbmQpLCBpdHMgdHJhZGUgdmFsdWUgcmlzZXMuIFRyYWRlcnMgZWFybiBwcm9maXQgYnkgbW92aW5nIGdvb2RzIGZyb20gcGxhY2VzIHdpdGggaGlnaCBzdXBwbHkgdG8gcGxhY2VzIHdpdGggaGlnaCBkZW1hbmQuJyxcbiAgfSxcbiAgc2FuZHN0b3JtX2xvZ2lzdGljczoge1xuICAgIGlkOiAnc2FuZHN0b3JtX2xvZ2lzdGljcycsXG4gICAgYmFkZ2U6ICdUcmFkZSBMb2dpc3RpY3MnLFxuICAgIHRpdGxlOiAnRGVzZXJ0IFNhbmRzdG9ybXMgJiBXYXRlciBMb2dpc3RpY3MnLFxuICAgIGJvZHk6ICdBIHN1ZGRlbiBTYWhhcmFuIHNhbmRzdG9ybSBoYXMgc3dlcHQgb250byBhIGNhcmF2YW4gdHJhaWwhIFN0cm9uZyB3aW5kcyBzbG93IGNhbWVscyBkb3duIGFuZCBkcmFpbiB3YXRlciBmYXN0LiBTcGVuZCAxNSBSZXNlcnZlIFdhdGVyIHVzaW5nIHRoZSBTaGllbGQgYnV0dG9uIHRvIGtlZXAgY2FyYXZhbnMgbW92aW5nIHNhZmVseSB0aHJvdWdoIHRoZSBzdG9ybSB3aXRob3V0IGxvc2luZyBjYXJnby4nLFxuICAgIHRlcm06ICdMb2dpc3RpY3MnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnUGxhbm5pbmcgaG93IHBlb3BsZSwgc3VwcGxpZXMsIGFuZCBnb29kcyBtb3ZlIGZyb20gb25lIHBsYWNlIHRvIGFub3RoZXJcdTIwMTRpbmNsdWRpbmcgcHJlcGFyaW5nIGJhY2t1cCByZXNlcnZlcyAobGlrZSBvYXNpcyB3YXRlcikgZm9yIHVuZXhwZWN0ZWQgZW1lcmdlbmNpZXMuJyxcbiAgfSxcbiAgc2Fua29yZV9hc3Ryb25vbXk6IHtcbiAgICBpZDogJ3NhbmtvcmVfYXN0cm9ub215JyxcbiAgICBiYWRnZTogJ1dvcmxkIEhpc3RvcnkgXHUyMDIyIFRpbWJ1a3R1JyxcbiAgICB0aXRsZTogJ1NhbmtvcmUgTGlicmFyaWVzICYgU3RhciBOYXZpZ2F0aW9uJyxcbiAgICBib2R5OiAnR29sZCB0YXhlcyBmcm9tIHRyYW5zLVNhaGFyYW4gdHJhZGUgZnVuZGVkIFRpbWJ1a3R1XHUyMDE5cyBmYW1vdXMgU2Fua29yZSBVbml2ZXJzaXR5IGFuZCBodW5kcmVkcyBvZiBwcml2YXRlIG1hbnVzY3JpcHQgbGlicmFyaWVzLiBTY2hvbGFycyB3cm90ZSBhc3Ryb25vbXkgZ3VpZGVzIGFuZCBzdGFyIGNoYXJ0cyB0aGF0IGhlbHBlZCBjYXJhdmFuIGxlYWRlcnMgbmF2aWdhdGUgdGhlIG9wZW4gZGVzZXJ0IGJ5IG5pZ2h0IHdoZW4gdGVtcGVyYXR1cmVzIHdlcmUgY29vbGVyLicsXG4gICAgdGVybTogJ0luZnJhc3RydWN0dXJlIEludmVzdG1lbnQnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU3BlbmRpbmcgbW9uZXkgdG9kYXkgb24ga25vd2xlZGdlLCB0b29scywgb3Igcm9hZHMgKGxpa2UgU3RhciBDaGFydHMpIHNvIHlvdXIgZW50aXJlIHRyYWRlIG5ldHdvcmsgd29ya3MgZmFzdGVyIGFuZCBtb3JlIHJlbGlhYmx5IGluIHRoZSBmdXR1cmUuJyxcbiAgfSxcbiAgY2Fpcm9faW5mbGF0aW9uOiB7XG4gICAgaWQ6ICdjYWlyb19pbmZsYXRpb24nLFxuICAgIGJhZGdlOiAnRWNvbm9taWNzIEFsZXJ0IFx1MjAyMiAxMzI0IFBpbGdyaW1hZ2UnLFxuICAgIHRpdGxlOiAnQ2FyZWZ1bCEgQ2Fpcm9cdTIwMTlzIFByaWNlcyBBcmUgUmlzaW5nJyxcbiAgICBib2R5OiAnRHVyaW5nIE1hbGlcdTIwMTlzIGZhbW91cyAxMzI0IHBpbGdyaW1hZ2UsIHNvIG11Y2ggZ29sZCB3YXMgc3BlbnQgYW5kIGdpZnRlZCBpbiBDYWlybyBhbGwgYXQgb25jZSB0aGF0IGdvbGQgbG9zdCB2YWx1ZSBhbmQgZXZlcnlkYXkgcHJpY2VzIGp1bXBlZCBmb3IgYSBkZWNhZGUhIFdhaXQgZm9yIENhaXJvXHUyMDE5cyBJbmZsYXRpb24gTWV0ZXIgdG8gY29vbCBkb3duIGJlZm9yZSBkaXNidXJzaW5nIHlvdXIgbmV4dCBnb2xkIHNoaXBtZW50LicsXG4gICAgdGVybTogJ0luZmxhdGlvbicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIHRvbyBtdWNoIG1vbmV5IGZsb29kcyBhIG1hcmtldCBmYXN0ZXIgdGhhbiBnb29kcyBhcmUgbWFkZSwgZWFjaCBjb2luIGJ1eXMgbGVzcyBhbmQgcHJpY2VzIGZvciBmb29kIGFuZCBzdXBwbGllcyBnbyB1cC4gUGFjaW5nIHNwZW5kaW5nIGtlZXBzIGFuIGVjb25vbXkgaGVhbHRoeSEnLFxuICB9LFxufTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgRURVX1RPUElDUyxcbiAgZmluZEVkZ2UsXG4gIExJQlJBUllfR1JBTlRfQkFTRV9DT1NULFxuICBMSUJSQVJZX0dSQU5UX1NURVBfQ09TVCxcbiAgTElCUkFSWV9TQ0hPTEFSU0hJUF9SRVdBUkQsXG4gIE1BUF9OT0RFUyxcbiAgTUFYX0NBUkFWQU5TLFxuICBORVdfQ0FSQVZBTl9DT1NULFxuICBST1VURV9FREdFUyxcbiAgU1RBUl9DSEFSVF9USUVSUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgQ2FyYXZhbixcbiAgRWR1VG9waWMsXG4gIEZsb2F0aW5nVG9hc3QsXG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTbmFwc2hvdCxcbiAgTGVkZ2VyRW50cnksXG4gIE5vZGVJZCxcbiAgU2FuZHN0b3JtLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6ICgpID0+IHZvaWQ7XG4gIHRvYXN0OiAodG9hc3Q6IEZsb2F0aW5nVG9hc3QpID0+IHZvaWQ7XG4gIGVkdVBvcHVwOiAodG9waWM6IEVkdVRvcGljKSA9PiB2b2lkO1xuICBzZng6IChcbiAgICBrZXk6ICdjbGljaycgfCAnY29pbicgfCAnY2FyYXZhbicgfCAnd2F0ZXInIHwgJ3NhbmRzdG9ybScgfCAnc2Nyb2xsJyB8ICdhbGVydCcgfCAndmljdG9yeSdcbiAgKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIGdvbGQgPSAxMjA7XG4gIHdhdGVyUmVzZXJ2ZXMgPSA4MDtcbiAgY2Fpcm9Hb2xkVmF1bHQgPSA0MDtcbiAgY2Fpcm9JbmZsYXRpb24gPSAxMDsgLy8gMC4uMTAwXG4gIHNjb3JlID0gMDtcbiAgcmVhZG9ubHkgZ29hbFNjb3JlID0gMTAwO1xuICB5ZWFyID0gMTMyNC4wO1xuICByZWFkb25seSBtYXhZZWFyID0gMTMzMC4wO1xuXG4gIHN0YXJDaGFydExldmVsID0gMDtcbiAgbGlicmFyaWVzRnVuZGVkID0gMDtcbiAgc2VsZWN0ZWRDYXJhdmFuSWQgPSAxO1xuICBwYXVzZWQgPSBmYWxzZTtcbiAgbW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgdHV0b3JpYWxTdGVwID0gMDsgLy8gMC4uMywgLTEgd2hlbiBjb21wbGV0ZWQvc2tpcHBlZFxuXG4gIHRvdGFsSW5jb21lID0gMDtcbiAgdG90YWxFeHBlbnNlcyA9IDA7XG4gIGxlZGdlcjogTGVkZ2VyRW50cnlbXSA9IFtdO1xuICBjYXJhdmFuczogQ2FyYXZhbltdID0gW107XG4gIHNhbmRzdG9ybXM6IFNhbmRzdG9ybVtdID0gW107XG5cbiAgcHJpdmF0ZSBzZWVuRWR1VG9waWNzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgbmV4dENhcmF2YW5JZCA9IDE7XG4gIHByaXZhdGUgbmV4dFN0b3JtSWQgPSAxO1xuICBwcml2YXRlIG5leHRUb2FzdElkID0gMTtcbiAgcHJpdmF0ZSBzdG9ybUNvb2xkb3duID0gMTQ7XG4gIHByaXZhdGUgb2FzaXNSZWdlblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBlbmRSZWFzb24gPSAnJztcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMucmVzZXRXb3JsZCgpO1xuICB9XG5cbiAgZ2V0RW5kUmVhc29uKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRoaXMuZW5kUmVhc29uO1xuICB9XG5cbiAgZ2V0Q2FyYXZhblNwZWVkTXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLnN0YXJDaGFydExldmVsIDw9IDApIHJldHVybiAxLjA7XG4gICAgY29uc3QgdGllciA9IFNUQVJfQ0hBUlRfVElFUlNbTWF0aC5taW4odGhpcy5zdGFyQ2hhcnRMZXZlbCwgU1RBUl9DSEFSVF9USUVSUy5sZW5ndGgpIC0gMV07XG4gICAgcmV0dXJuIDEuMCArICh0aWVyID8gdGllci5zcGVlZEJvbnVzIDogMCk7XG4gIH1cblxuICBnZXROZXh0TGlicmFyeUNvc3QoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTElCUkFSWV9HUkFOVF9CQVNFX0NPU1QgKyB0aGlzLmxpYnJhcmllc0Z1bmRlZCAqIExJQlJBUllfR1JBTlRfU1RFUF9DT1NUO1xuICB9XG5cbiAgZ2V0Q2Fpcm9QcmljZUluZGV4KCk6IG51bWJlciB7XG4gICAgLy8gMS4wMHggYXQgMC0xNSUgaW5mbGF0aW9uLCByaXNpbmcgc2hhcnBseSBhYm92ZSA0MCVcbiAgICByZXR1cm4gTnVtYmVyKCgxICsgTWF0aC5wb3codGhpcy5jYWlyb0luZmxhdGlvbiAvIDU1LCAxLjUpKS50b0ZpeGVkKDIpKTtcbiAgfVxuXG4gIHJlc2V0V29ybGQoKTogdm9pZCB7XG4gICAgdGhpcy5nb2xkID0gMTIwO1xuICAgIHRoaXMud2F0ZXJSZXNlcnZlcyA9IDgwO1xuICAgIHRoaXMuY2Fpcm9Hb2xkVmF1bHQgPSA0MDtcbiAgICB0aGlzLmNhaXJvSW5mbGF0aW9uID0gMTA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy55ZWFyID0gMTMyNC4wO1xuICAgIHRoaXMuc3RhckNoYXJ0TGV2ZWwgPSAwO1xuICAgIHRoaXMubGlicmFyaWVzRnVuZGVkID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy50b3RhbEluY29tZSA9IDEyMDtcbiAgICB0aGlzLnRvdGFsRXhwZW5zZXMgPSAwO1xuICAgIHRoaXMuZW5kUmVhc29uID0gJyc7XG4gICAgdGhpcy5zZWVuRWR1VG9waWNzLmNsZWFyKCk7XG4gICAgdGhpcy5zYW5kc3Rvcm1zID0gW107XG4gICAgdGhpcy5zdG9ybUNvb2xkb3duID0gMTY7XG4gICAgdGhpcy5vYXNpc1JlZ2VuVGltZXIgPSAwO1xuICAgIHRoaXMubmV4dENhcmF2YW5JZCA9IDE7XG4gICAgdGhpcy5sZWRnZXIgPSBbXG4gICAgICB7XG4gICAgICAgIHllYXI6ICcxMzI0JyxcbiAgICAgICAgbGFiZWw6ICdSb3lhbCBUcmVhc3VyeSBPcGVuaW5nJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdpbmNvbWUnLFxuICAgICAgICBnb2xkRGVsdGE6IDEyMCxcbiAgICAgICAgbm90ZTogJ0luaXRpYWwgTWFsaWFuIGdvbGQgcmVzZXJ2ZXMgJiBDYWlybyBwaWxncmltYWdlIGZ1bmQgKDQwZyknLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgdGhpcy5jYXJhdmFucyA9IFtcbiAgICAgIHRoaXMuY3JlYXRlQ2FyYXZhbignb2FzaXNfd2VzdCcsICdzYWx0JywgMjAsIGZhbHNlKSxcbiAgICAgIHRoaXMuY3JlYXRlQ2FyYXZhbigndGltYnVrdHUnLCAnZ29sZCcsIDMwLCBmYWxzZSksXG4gICAgXTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyYXZhbklkID0gdGhpcy5jYXJhdmFuc1swXS5pZDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXRXb3JsZCgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NhcmF2YW4nKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDYXJhdmFuKFxuICAgIHN0YXJ0Tm9kZTogTm9kZUlkLFxuICAgIGNhcmdvVHlwZTogJ25vbmUnIHwgJ3NhbHQnIHwgJ2dvbGQnLFxuICAgIGNhcmdvQW1vdW50OiBudW1iZXIsXG4gICAgYXV0b0xvb3A6IGJvb2xlYW5cbiAgKTogQ2FyYXZhbiB7XG4gICAgY29uc3QgaWQgPSB0aGlzLm5leHRDYXJhdmFuSWQrKztcbiAgICBjb25zdCBub2RlID0gTUFQX05PREVTW3N0YXJ0Tm9kZV07XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkLFxuICAgICAgbmFtZTogYENhcmF2YW4gIyR7aWR9YCxcbiAgICAgIGN1cnJlbnROb2RlOiBzdGFydE5vZGUsXG4gICAgICB0YXJnZXROb2RlOiBudWxsLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBjYXJnb1R5cGUsXG4gICAgICBjYXJnb0Ftb3VudCxcbiAgICAgIHdhdGVyOiAxMDAsXG4gICAgICBtYXhXYXRlcjogMTAwLFxuICAgICAgYXV0b0xvb3AsXG4gICAgICBzaGllbGRlZFRpbWVyOiAwLFxuICAgICAgZmFjaW5nTGVmdDogZmFsc2UsXG4gICAgICBueDogbm9kZS5ueCxcbiAgICAgIG55OiBub2RlLm55LFxuICAgIH07XG4gIH1cblxuICBzZWxlY3RDYXJhdmFuKGlkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jYXJhdmFucy5zb21lKChjKSA9PiBjLmlkID09PSBpZCkpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJhdmFuSWQgPSBpZDtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZUF1dG9Mb29wKGNhcmF2YW5JZCA9IHRoaXMuc2VsZWN0ZWRDYXJhdmFuSWQpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5jYXJhdmFucy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSBjYXJhdmFuSWQpO1xuICAgIGlmICghYykgcmV0dXJuO1xuICAgIGMuYXV0b0xvb3AgPSAhYy5hdXRvTG9vcDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgIGlmIChjLmF1dG9Mb29wICYmICFjLnRhcmdldE5vZGUpIHtcbiAgICAgIHRoaXMuYXNzaWduQXV0b05leHRTdGVwKGMpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgYnV5V2F0ZXJSZXNlcnZlcygpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmdvbGQgPCAxNSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuZ29sZCAtPSAxNTtcbiAgICB0aGlzLnRvdGFsRXhwZW5zZXMgKz0gMTU7XG4gICAgdGhpcy53YXRlclJlc2VydmVzID0gTWF0aC5taW4oMjAwLCB0aGlzLndhdGVyUmVzZXJ2ZXMgKyAyNSk7XG4gICAgdGhpcy5yZWNvcmRMZWRnZXIoJ09hc2lzIFdhdGVyIFN1cHBseScsICdleHBlbnNlJywgLTE1LCAnKzI1IFJlc2VydmUgV2F0ZXInKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICd3YXRlcicpO1xuICAgIHRoaXMuZW1pdFRvYXN0KDAuMjYsIDAuNDIsICcrMjUgV2F0ZXInLCAnIzFkOGJiOCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICByb3V0ZUNhcmF2YW4oY2FyYXZhbklkOiBudW1iZXIsIHRhcmdldDogTm9kZUlkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjID0gdGhpcy5jYXJhdmFucy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSBjYXJhdmFuSWQpO1xuICAgIGlmICghYykgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChjLnRhcmdldE5vZGUgIT09IG51bGwpIHtcbiAgICAgIC8vIEFsbG93IHJldmVyc2luZyBiYWNrIHRvIGN1cnJlbnROb2RlIGlmIGNsaWNrZWRcbiAgICAgIGlmICh0YXJnZXQgPT09IGMuY3VycmVudE5vZGUpIHtcbiAgICAgICAgY29uc3Qgb2xkVGFyZ2V0ID0gYy50YXJnZXROb2RlO1xuICAgICAgICBjLmN1cnJlbnROb2RlID0gb2xkVGFyZ2V0O1xuICAgICAgICBjLnRhcmdldE5vZGUgPSB0YXJnZXQ7XG4gICAgICAgIGMucHJvZ3Jlc3MgPSAxIC0gYy5wcm9ncmVzcztcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2FyYXZhbicpO1xuICAgICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBmcm9tTm9kZSA9IE1BUF9OT0RFU1tjLmN1cnJlbnROb2RlXTtcbiAgICBpZiAoIWZyb21Ob2RlLm5laWdoYm9ycy5pbmNsdWRlcyh0YXJnZXQpKSB7XG4gICAgICAvLyBJZiBub3QgZGlyZWN0IG5laWdoYm9yLCBmaW5kIGZpcnN0IGhvcCB2aWEgQkZTIVxuICAgICAgY29uc3QgbmV4dEhvcCA9IHRoaXMuZmluZE5leHRIb3AoYy5jdXJyZW50Tm9kZSwgdGFyZ2V0KTtcbiAgICAgIGlmICghbmV4dEhvcCkgcmV0dXJuIGZhbHNlO1xuICAgICAgdGFyZ2V0ID0gbmV4dEhvcDtcbiAgICB9XG5cbiAgICBjb25zdCB0YXJnZXROb2RlID0gTUFQX05PREVTW3RhcmdldF07XG4gICAgYy50YXJnZXROb2RlID0gdGFyZ2V0O1xuICAgIGMucHJvZ3Jlc3MgPSAwO1xuICAgIGMuZmFjaW5nTGVmdCA9IHRhcmdldE5vZGUubnggPCBmcm9tTm9kZS5ueDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjYXJhdmFuJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5leHRIb3Aoc3RhcnQ6IE5vZGVJZCwgZ29hbDogTm9kZUlkKTogTm9kZUlkIHwgbnVsbCB7XG4gICAgaWYgKHN0YXJ0ID09PSBnb2FsKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBxdWV1ZTogQXJyYXk8eyBub2RlOiBOb2RlSWQ7IGZpcnN0SG9wOiBOb2RlSWQgfCBudWxsIH0+ID0gW3sgbm9kZTogc3RhcnQsIGZpcnN0SG9wOiBudWxsIH1dO1xuICAgIGNvbnN0IHZpc2l0ZWQgPSBuZXcgU2V0PE5vZGVJZD4oW3N0YXJ0XSk7XG4gICAgd2hpbGUgKHF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGN1ciA9IHF1ZXVlLnNoaWZ0KCkhO1xuICAgICAgZm9yIChjb25zdCBuYiBvZiBNQVBfTk9ERVNbY3VyLm5vZGVdLm5laWdoYm9ycykge1xuICAgICAgICBpZiAodmlzaXRlZC5oYXMobmIpKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZmlyc3RIb3AgPSBjdXIuZmlyc3RIb3AgPz8gbmI7XG4gICAgICAgIGlmIChuYiA9PT0gZ29hbCkgcmV0dXJuIGZpcnN0SG9wO1xuICAgICAgICB2aXNpdGVkLmFkZChuYik7XG4gICAgICAgIHF1ZXVlLnB1c2goeyBub2RlOiBuYiwgZmlyc3RIb3AgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgc2hpZWxkU2FuZHN0b3JtKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgdW5zaGllbGRlZCA9IHRoaXMuc2FuZHN0b3Jtcy5maW5kKChzKSA9PiAhcy5zaGllbGRlZCk7XG4gICAgaWYgKCF1bnNoaWVsZGVkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMud2F0ZXJSZXNlcnZlcyA8IDE1KSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgICAgdGhpcy5lbWl0VG9hc3QoMC41LCAwLjM1LCAnTmVlZCAxNSBXYXRlciEnLCAnI2I4MzIyNycpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLndhdGVyUmVzZXJ2ZXMgLT0gMTU7XG4gICAgdW5zaGllbGRlZC5zaGllbGRlZCA9IHRydWU7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyYXZhbnMpIHtcbiAgICAgIGMuc2hpZWxkZWRUaW1lciA9IE1hdGgubWF4KGMuc2hpZWxkZWRUaW1lciwgdW5zaGllbGRlZC50aW1lUmVtYWluaW5nICsgMik7XG4gICAgICBjLndhdGVyID0gTWF0aC5taW4oYy5tYXhXYXRlciwgYy53YXRlciArIDI1KTtcbiAgICB9XG4gICAgdGhpcy5yZWNvcmRMZWRnZXIoJ1NhbmRzdG9ybSBXYXRlciBTaGllbGQnLCAnZXhwZW5zZScsIDAsICctMTUgV2F0ZXIgcHJvdGVjdGVkIGNhcmF2YW5zJyk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnd2F0ZXInKTtcbiAgICBjb25zdCBhID0gTUFQX05PREVTW3Vuc2hpZWxkZWQuZnJvbV07XG4gICAgY29uc3QgYiA9IE1BUF9OT0RFU1t1bnNoaWVsZGVkLnRvXTtcbiAgICB0aGlzLmVtaXRUb2FzdCgoYS5ueCArIGIubngpIC8gMiwgKGEubnkgKyBiLm55KSAvIDIgLSAwLjA0LCAnV2F0ZXIgU2hpZWxkIEFjdGl2ZSEnLCAnIzFkOGJiOCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBmdW5kTGlicmFyeSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSB0aGlzLmdldE5leHRMaWJyYXJ5Q29zdCgpO1xuICAgIGlmICh0aGlzLmdvbGQgPCBjb3N0KSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5nb2xkIC09IGNvc3Q7XG4gICAgdGhpcy50b3RhbEV4cGVuc2VzICs9IGNvc3Q7XG4gICAgdGhpcy5saWJyYXJpZXNGdW5kZWQgKz0gMTtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5taW4odGhpcy5nb2FsU2NvcmUsIHRoaXMuc2NvcmUgKyBMSUJSQVJZX1NDSE9MQVJTSElQX1JFV0FSRCk7XG4gICAgdGhpcy5yZWNvcmRMZWRnZXIoXG4gICAgICBgU2Fua29yZSBMaWJyYXJ5IEdyYW50ICMke3RoaXMubGlicmFyaWVzRnVuZGVkfWAsXG4gICAgICAnc2Nob2xhcnNoaXAnLFxuICAgICAgLWNvc3QsXG4gICAgICBgKyR7TElCUkFSWV9TQ0hPTEFSU0hJUF9SRVdBUkR9IFNjaG9sYXJzaGlwYFxuICAgICk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2Nyb2xsJyk7XG4gICAgY29uc3QgdGIgPSBNQVBfTk9ERVMudGltYnVrdHU7XG4gICAgdGhpcy5lbWl0VG9hc3QodGIubngsIHRiLm55IC0gMC4wNywgYCske0xJQlJBUllfU0NIT0xBUlNISVBfUkVXQVJEfSBTY2hvbGFyc2hpcCFgLCAnIzFhNGI4NCcpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfVxuICAgIHRoaXMudHJpZ2dlckVkdU9uY2UoJ3NhbmtvcmVfYXN0cm9ub215Jyk7XG4gICAgdGhpcy5jaGVja0VuZENvbmRpdGlvbnMoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgdXBncmFkZVN0YXJDaGFydCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnN0YXJDaGFydExldmVsID49IFNUQVJfQ0hBUlRfVElFUlMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgdGllciA9IFNUQVJfQ0hBUlRfVElFUlNbdGhpcy5zdGFyQ2hhcnRMZXZlbF07XG4gICAgaWYgKHRoaXMuZ29sZCA8IHRpZXIuY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5nb2xkIC09IHRpZXIuY29zdDtcbiAgICB0aGlzLnRvdGFsRXhwZW5zZXMgKz0gdGllci5jb3N0O1xuICAgIHRoaXMuc3RhckNoYXJ0TGV2ZWwgKz0gMTtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5taW4odGhpcy5nb2FsU2NvcmUsIHRoaXMuc2NvcmUgKyB0aWVyLnNjaG9sYXJzaGlwUmV3YXJkKTtcbiAgICB0aGlzLnJlY29yZExlZGdlcihcbiAgICAgIHRpZXIubmFtZSxcbiAgICAgICdzY2hvbGFyc2hpcCcsXG4gICAgICAtdGllci5jb3N0LFxuICAgICAgYCske01hdGgucm91bmQodGllci5zcGVlZEJvbnVzICogMTAwKX0lIFNwZWVkLCArJHt0aWVyLnNjaG9sYXJzaGlwUmV3YXJkfSBTY2hvbGFyc2hpcGBcbiAgICApO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3Njcm9sbCcpO1xuICAgIGNvbnN0IHRiID0gTUFQX05PREVTLnRpbWJ1a3R1O1xuICAgIHRoaXMuZW1pdFRvYXN0KHRiLm54LCB0Yi5ueSAtIDAuMDksIGAke3RpZXIubmFtZX0hYCwgJyNkOTliMjYnKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIH1cbiAgICB0aGlzLnRyaWdnZXJFZHVPbmNlKCdzYW5rb3JlX2FzdHJvbm9teScpO1xuICAgIHRoaXMuY2hlY2tFbmRDb25kaXRpb25zKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHJlY3J1aXRDYXJhdmFuKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuY2FyYXZhbnMubGVuZ3RoID49IE1BWF9DQVJBVkFOUyB8fCB0aGlzLmdvbGQgPCBORVdfQ0FSQVZBTl9DT1NUKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5nb2xkIC09IE5FV19DQVJBVkFOX0NPU1Q7XG4gICAgdGhpcy50b3RhbEV4cGVuc2VzICs9IE5FV19DQVJBVkFOX0NPU1Q7XG4gICAgY29uc3QgYyA9IHRoaXMuY3JlYXRlQ2FyYXZhbigndGltYnVrdHUnLCAnbm9uZScsIDAsIGZhbHNlKTtcbiAgICB0aGlzLmNhcmF2YW5zLnB1c2goYyk7XG4gICAgdGhpcy5zZWxlY3RlZENhcmF2YW5JZCA9IGMuaWQ7XG4gICAgdGhpcy5yZWNvcmRMZWRnZXIoYFJlY3J1aXRlZCAke2MubmFtZX1gLCAnZXhwZW5zZScsIC1ORVdfQ0FSQVZBTl9DT1NULCAnRXhwYW5kZWQgZGVzZXJ0IGZsZWV0Jyk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2FyYXZhbicpO1xuICAgIGNvbnN0IHRiID0gTUFQX05PREVTLnRpbWJ1a3R1O1xuICAgIHRoaXMuZW1pdFRvYXN0KHRiLm54LCB0Yi5ueSAtIDAuMDYsIGAke2MubmFtZX0gUmVhZHkhYCwgJyMyYjdhNGInKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgZGlzYnVyc2VDYWlybyhhbW91bnQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGFtb3VudCA8PSAwIHx8IHRoaXMuY2Fpcm9Hb2xkVmF1bHQgPCBhbW91bnQpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuY2Fpcm9Hb2xkVmF1bHQgLT0gYW1vdW50O1xuXG4gICAgLy8gUGFjaW5nIG1hdGg6IGRpc2J1cnNpbmcgd2hpbGUgaW5mbGF0aW9uIGlzIGxvdyB5aWVsZHMgaGlnaCBwcmVzdGlnZTsgZHVtcGluZyBmYXN0IHNwaWtlcyBpbmZsYXRpb24hXG4gICAgY29uc3QgaW5mbGF0aW9uU3Bpa2UgPSBhbW91bnQgKiAwLjQ4ICsgKGFtb3VudCA+PSA2MCA/IDEyIDogMCk7XG4gICAgY29uc3QgcHJldkluZmxhdGlvbiA9IHRoaXMuY2Fpcm9JbmZsYXRpb247XG4gICAgdGhpcy5jYWlyb0luZmxhdGlvbiA9IE1hdGgubWluKDEwMCwgdGhpcy5jYWlyb0luZmxhdGlvbiArIGluZmxhdGlvblNwaWtlKTtcblxuICAgIC8vIEVmZmljaWVuY3kgZHJvcHMgd2hlbiBDYWlybyBtYXJrZXQgaXMgYWxyZWFkeSBvdmVyaGVhdGVkXG4gICAgY29uc3Qgc3RhYmlsaXR5RmFjdG9yID1cbiAgICAgIHByZXZJbmZsYXRpb24gPCAzNSA/IDEuMCA6IHByZXZJbmZsYXRpb24gPCA2MCA/IDAuNjUgOiBwcmV2SW5mbGF0aW9uIDwgODAgPyAwLjM1IDogMC4xNTtcbiAgICBjb25zdCBzY2hvbGFyc2hpcEdhaW4gPSBNYXRoLm1heCgyLCBNYXRoLnJvdW5kKGFtb3VudCAqIDAuMzQgKiBzdGFiaWxpdHlGYWN0b3IpKTtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5taW4odGhpcy5nb2FsU2NvcmUsIHRoaXMuc2NvcmUgKyBzY2hvbGFyc2hpcEdhaW4pO1xuXG4gICAgdGhpcy5yZWNvcmRMZWRnZXIoXG4gICAgICBgQ2Fpcm8gRGlzYnVyc2VtZW50ICgke2Ftb3VudH1nKWAsXG4gICAgICAnY2Fpcm8nLFxuICAgICAgMCxcbiAgICAgIGArJHtzY2hvbGFyc2hpcEdhaW59IFByZXN0aWdlIFx1MjAyMiBJbmZsYXRpb24gJHtNYXRoLnJvdW5kKHRoaXMuY2Fpcm9JbmZsYXRpb24pfSVgXG4gICAgKTtcblxuICAgIGNvbnN0IGNhaXJvTm9kZSA9IE1BUF9OT0RFUy5jYWlybztcbiAgICBpZiAodGhpcy5jYWlyb0luZmxhdGlvbiA+PSA0MCkge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICAgIHRoaXMuZW1pdFRvYXN0KFxuICAgICAgICBjYWlyb05vZGUubngsXG4gICAgICAgIGNhaXJvTm9kZS5ueSAtIDAuMDgsXG4gICAgICAgIGArJHtzY2hvbGFyc2hpcEdhaW59IFByZXN0aWdlIChJbmZsYXRpb24hKWAsXG4gICAgICAgICcjYjgzMjI3J1xuICAgICAgKTtcbiAgICAgIHRoaXMudHJpZ2dlckVkdU9uY2UoJ2NhaXJvX2luZmxhdGlvbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjb2luJyk7XG4gICAgICB0aGlzLmVtaXRUb2FzdChcbiAgICAgICAgY2Fpcm9Ob2RlLm54LFxuICAgICAgICBjYWlyb05vZGUubnkgLSAwLjA4LFxuICAgICAgICBgKyR7c2Nob2xhcnNoaXBHYWlufSBQcmVzdGlnZSAoU3RhYmxlISlgLFxuICAgICAgICAnIzJiN2E0YidcbiAgICAgICk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgfVxuICAgIHRoaXMuY2hlY2tFbmRDb25kaXRpb25zKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCAwKSByZXR1cm47XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID49IDMpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwICs9IDE7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHNldFBhdXNlZChmbGFnOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmbGFnO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBzZXRNb2RhbFBhdXNlZChmbGFnOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IGZsYWc7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMubW9kYWxQYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjI1KTtcbiAgICBpZiAoY2xhbXBlZCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyAxLiBBZHZhbmNlIGhpc3RvcmljYWwgY2FsZW5kYXIgKH4xIHllYXIgcGVyIDQyIHNlY29uZHMgLT4gfjQuMiBtaW4gZnVsbCBydW4pXG4gICAgdGhpcy55ZWFyICs9IGNsYW1wZWQgLyA0MjtcblxuICAgIC8vIDIuIE5hdHVyYWwgQ2Fpcm8gaW5mbGF0aW9uIGNvb2xpbmcgKHJld2FyZHMgcGFjaW5nISlcbiAgICBjb25zdCBjb29sUmF0ZSA9IHRoaXMuY2Fpcm9JbmZsYXRpb24gPiA1NSA/IDIuNiA6IDMuMjtcbiAgICB0aGlzLmNhaXJvSW5mbGF0aW9uID0gTWF0aC5tYXgoNSwgdGhpcy5jYWlyb0luZmxhdGlvbiAtIGNvb2xSYXRlICogY2xhbXBlZCk7XG5cbiAgICAvLyAzLiBOYXR1cmFsIE9hc2lzIHdhdGVyIHJlY2hhcmdlXG4gICAgdGhpcy5vYXNpc1JlZ2VuVGltZXIgKz0gY2xhbXBlZDtcbiAgICBpZiAodGhpcy5vYXNpc1JlZ2VuVGltZXIgPj0gNC4wKSB7XG4gICAgICB0aGlzLm9hc2lzUmVnZW5UaW1lciAtPSA0LjA7XG4gICAgICBpZiAodGhpcy53YXRlclJlc2VydmVzIDwgMTIwKSB7XG4gICAgICAgIHRoaXMud2F0ZXJSZXNlcnZlcyA9IE1hdGgubWluKDEyMCwgdGhpcy53YXRlclJlc2VydmVzICsgMyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gU2FuZHN0b3JtIGxpZmVjeWNsZVxuICAgIHRoaXMudXBkYXRlU2FuZHN0b3JtcyhjbGFtcGVkKTtcblxuICAgIC8vIDUuIFVwZGF0ZSBjYXJhdmFuc1xuICAgIGNvbnN0IHNwZWVkTXVsdCA9IHRoaXMuZ2V0Q2FyYXZhblNwZWVkTXVsdGlwbGllcigpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmF2YW5zKSB7XG4gICAgICBpZiAoYy5zaGllbGRlZFRpbWVyID4gMCkge1xuICAgICAgICBjLnNoaWVsZGVkVGltZXIgPSBNYXRoLm1heCgwLCBjLnNoaWVsZGVkVGltZXIgLSBjbGFtcGVkKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFjLnRhcmdldE5vZGUpIHtcbiAgICAgICAgY29uc3Qgbm9kZSA9IE1BUF9OT0RFU1tjLmN1cnJlbnROb2RlXTtcbiAgICAgICAgYy5ueCA9IG5vZGUubng7XG4gICAgICAgIGMubnkgPSBub2RlLm55O1xuICAgICAgICBpZiAoYy5hdXRvTG9vcCkge1xuICAgICAgICAgIHRoaXMuYXNzaWduQXV0b05leHRTdGVwKGMpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBlZGdlID0gZmluZEVkZ2UoYy5jdXJyZW50Tm9kZSwgYy50YXJnZXROb2RlKTtcbiAgICAgIGlmICghZWRnZSkge1xuICAgICAgICBjLnRhcmdldE5vZGUgPSBudWxsO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc3Rvcm0gPSB0aGlzLnNhbmRzdG9ybXMuZmluZCgocykgPT4gcy5lZGdlSWQgPT09IGVkZ2UuaWQpO1xuICAgICAgbGV0IGVmZmVjdGl2ZVNwZWVkID0gc3BlZWRNdWx0O1xuICAgICAgbGV0IHdhdGVyRHJhaW5SYXRlID0gZWRnZS53YXRlckNvc3QgLyBlZGdlLmRpc3RhbmNlO1xuXG4gICAgICBpZiAoc3Rvcm0gJiYgIXN0b3JtLnNoaWVsZGVkICYmIGMuc2hpZWxkZWRUaW1lciA8PSAwKSB7XG4gICAgICAgIC8vIFNhbmRzdG9ybSBzbG93cyBjYXJhdmFucyAmIGRyYWlucyBleHRyYSB3YXRlciB1bmxlc3Mgc2hpZWxkZWQhXG4gICAgICAgIGNvbnN0IGFzdHJvbGFiZUJvbnVzID0gdGhpcy5zdGFyQ2hhcnRMZXZlbCA+PSAyID8gMC4xOCA6IDA7XG4gICAgICAgIGVmZmVjdGl2ZVNwZWVkICo9IDAuMzQgKyBhc3Ryb2xhYmVCb251cztcbiAgICAgICAgd2F0ZXJEcmFpblJhdGUgKj0gMS44NTtcbiAgICAgIH1cblxuICAgICAgLy8gTG93IHdhdGVyIHNsb3dzIHRoZSBjYXJhdmFuIGRvd25cbiAgICAgIGlmIChjLndhdGVyIDw9IDApIHtcbiAgICAgICAgZWZmZWN0aXZlU3BlZWQgKj0gMC40NTtcbiAgICAgIH1cblxuICAgICAgYy53YXRlciA9IE1hdGgubWF4KDAsIGMud2F0ZXIgLSB3YXRlckRyYWluUmF0ZSAqIGNsYW1wZWQpO1xuICAgICAgYy5wcm9ncmVzcyArPSAoY2xhbXBlZCAqIGVmZmVjdGl2ZVNwZWVkKSAvIGVkZ2UuZGlzdGFuY2U7XG5cbiAgICAgIGNvbnN0IGZyb21Ob2RlID0gTUFQX05PREVTW2MuY3VycmVudE5vZGVdO1xuICAgICAgY29uc3QgdG9Ob2RlID0gTUFQX05PREVTW2MudGFyZ2V0Tm9kZV07XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgYy5wcm9ncmVzcyk7XG4gICAgICAvLyBTbGlnaHQgZ2VudGxlIGN1cnZlIGFyYyBzbyByb3V0ZXMgZmVlbCBvcmdhbmljXG4gICAgICBjb25zdCBtaWRYID0gKGZyb21Ob2RlLm54ICsgdG9Ob2RlLm54KSAqIDAuNTtcbiAgICAgIGNvbnN0IG1pZFkgPSAoZnJvbU5vZGUubnkgKyB0b05vZGUubnkpICogMC41IC0gMC4wMjU7XG4gICAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICAgIGMubnggPSBpbnYgKiBpbnYgKiBmcm9tTm9kZS5ueCArIDIgKiBpbnYgKiB0ICogbWlkWCArIHQgKiB0ICogdG9Ob2RlLm54O1xuICAgICAgYy5ueSA9IGludiAqIGludiAqIGZyb21Ob2RlLm55ICsgMiAqIGludiAqIHQgKiBtaWRZICsgdCAqIHQgKiB0b05vZGUubnk7XG5cbiAgICAgIGlmIChjLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVBcnJpdmFsKGMsIGMudGFyZ2V0Tm9kZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja0VuZENvbmRpdGlvbnMoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTYW5kc3Rvcm1zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zYW5kc3Rvcm1zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnNhbmRzdG9ybXNbaV0udGltZVJlbWFpbmluZyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnNhbmRzdG9ybXNbaV0udGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2FuZHN0b3Jtcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zdG9ybUNvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLnN0b3JtQ29vbGRvd24gPD0gMCAmJiB0aGlzLnNhbmRzdG9ybXMubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBQaWNrIGFuIGFjdGl2ZSBkZXNlcnQgZWRnZVxuICAgICAgY29uc3QgY2FuZGlkYXRlcyA9IFJPVVRFX0VER0VTLmZpbHRlcigoZSkgPT4gZS5pZCAhPT0gJ2J1cmUtdGltYnVrdHUnKTtcbiAgICAgIGNvbnN0IGFjdGl2ZUNhcmF2YW5FZGdlID0gdGhpcy5jYXJhdmFuc1xuICAgICAgICAuZmlsdGVyKChjKSA9PiBjLnRhcmdldE5vZGUgIT09IG51bGwpXG4gICAgICAgIC5tYXAoKGMpID0+IGZpbmRFZGdlKGMuY3VycmVudE5vZGUsIGMudGFyZ2V0Tm9kZSEpKVxuICAgICAgICAuZmluZCgoZSkgPT4gZSAhPT0gdW5kZWZpbmVkKTtcbiAgICAgIGNvbnN0IGNob3NlbiA9XG4gICAgICAgIGFjdGl2ZUNhcmF2YW5FZGdlID8/XG4gICAgICAgIGNhbmRpZGF0ZXNbTWF0aC5mbG9vcigodGhpcy55ZWFyICogMTAwICsgdGhpcy5nb2xkKSAlIGNhbmRpZGF0ZXMubGVuZ3RoKV07XG5cbiAgICAgIGNvbnN0IGR1cmF0aW9uID0gMTM7XG4gICAgICB0aGlzLnNhbmRzdG9ybXMucHVzaCh7XG4gICAgICAgIGlkOiB0aGlzLm5leHRTdG9ybUlkKyssXG4gICAgICAgIGVkZ2VJZDogY2hvc2VuLmlkLFxuICAgICAgICBmcm9tOiBjaG9zZW4uZnJvbSxcbiAgICAgICAgdG86IGNob3Nlbi50byxcbiAgICAgICAgdGltZVJlbWFpbmluZzogZHVyYXRpb24sXG4gICAgICAgIGR1cmF0aW9uLFxuICAgICAgICBzaGllbGRlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3Rvcm1Db29sZG93biA9IDI2O1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnc2FuZHN0b3JtJyk7XG4gICAgICB0aGlzLnRyaWdnZXJFZHVPbmNlKCdzYW5kc3Rvcm1fbG9naXN0aWNzJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVBcnJpdmFsKGM6IENhcmF2YW4sIGFycml2ZWQ6IE5vZGVJZCk6IHZvaWQge1xuICAgIGMuY3VycmVudE5vZGUgPSBhcnJpdmVkO1xuICAgIGMudGFyZ2V0Tm9kZSA9IG51bGw7XG4gICAgYy5wcm9ncmVzcyA9IDA7XG4gICAgY29uc3Qgbm9kZSA9IE1BUF9OT0RFU1thcnJpdmVkXTtcbiAgICBjLm54ID0gbm9kZS5ueDtcbiAgICBjLm55ID0gbm9kZS5ueTtcblxuICAgIC8vIEF1dG8tcmVmaWxsIHdhdGVyIGF0IE9hc2VzIGFuZCBUaW1idWt0dVxuICAgIGlmIChhcnJpdmVkID09PSAnb2FzaXNfd2VzdCcgfHwgYXJyaXZlZCA9PT0gJ29hc2lzX2Vhc3QnIHx8IGFycml2ZWQgPT09ICd0aW1idWt0dScpIHtcbiAgICAgIGlmIChjLndhdGVyIDwgMTAwKSB7XG4gICAgICAgIGMud2F0ZXIgPSAxMDA7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3dhdGVyJyk7XG4gICAgICAgIHRoaXMuZW1pdFRvYXN0KG5vZGUubngsIG5vZGUubnkgLSAwLjA2LCAnV2F0ZXIgUmVmaWxsZWQhJywgJyMxZDhiYjgnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYXJyaXZlZCA9PT0gJ3RhZ2hhemEnKSB7XG4gICAgICAvLyBMb2FkIFNhbHQgQmxvY2tzIVxuICAgICAgaWYgKGMuY2FyZ29UeXBlID09PSAnbm9uZScgfHwgYy5jYXJnb1R5cGUgPT09ICdzYWx0Jykge1xuICAgICAgICBjLmNhcmdvVHlwZSA9ICdzYWx0JztcbiAgICAgICAgYy5jYXJnb0Ftb3VudCA9IDIwO1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjYXJhdmFuJyk7XG4gICAgICAgIHRoaXMuZW1pdFRvYXN0KG5vZGUubngsIG5vZGUubnkgLSAwLjA2LCAnTG9hZGVkIDIwIFNhbHQnLCAnIzZiNWI0NycpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJyaXZlZCA9PT0gJ2J1cmUnKSB7XG4gICAgICAvLyBUcmFkZSBTYWx0IGZvciBHb2xkIGF0IGhpZ2hlc3QgNHggcmF0ZSFcbiAgICAgIGlmIChjLmNhcmdvVHlwZSA9PT0gJ3NhbHQnICYmIGMuY2FyZ29BbW91bnQgPiAwKSB7XG4gICAgICAgIGNvbnN0IGdvbGRFYXJuZWQgPSBjLmNhcmdvQW1vdW50ICogNDtcbiAgICAgICAgYy5jYXJnb1R5cGUgPSAnZ29sZCc7XG4gICAgICAgIGMuY2FyZ29BbW91bnQgPSBnb2xkRWFybmVkO1xuICAgICAgICB0aGlzLmdvbGQgKz0gTWF0aC5yb3VuZChnb2xkRWFybmVkICogMC41KTtcbiAgICAgICAgdGhpcy50b3RhbEluY29tZSArPSBNYXRoLnJvdW5kKGdvbGRFYXJuZWQgKiAwLjUpO1xuICAgICAgICAvLyBDYXJhdmFuIGNhcnJpZXMgdGhlIHJlbWFpbmluZyBoYWxmIG9yIGZ1bGwgZ29sZCBiYWNrIHRvIFRpbWJ1a3R1L0NhaXJvXG4gICAgICAgIGMuY2FyZ29BbW91bnQgPSBNYXRoLnJvdW5kKGdvbGRFYXJuZWQgKiAwLjUpO1xuICAgICAgICB0aGlzLnJlY29yZExlZGdlcihcbiAgICAgICAgICBgJHtjLm5hbWV9IEJ1cmUgU2FsdCBUcmFkZWAsXG4gICAgICAgICAgJ2luY29tZScsXG4gICAgICAgICAgTWF0aC5yb3VuZChnb2xkRWFybmVkICogMC41KSxcbiAgICAgICAgICBgVHJhZGVkIDIwIFNhbHQgLT4gJHtnb2xkRWFybmVkfWcgdG90YWwgKCR7Yy5jYXJnb0Ftb3VudH1nIGxvYWRlZClgXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NvaW4nKTtcbiAgICAgICAgdGhpcy5lbWl0VG9hc3Qobm9kZS5ueCwgbm9kZS5ueSAtIDAuMDYsIGArJHtnb2xkRWFybmVkfWcgU2FsdCBUcmFkZSFgLCAnIzljNjUwOCcpO1xuXG4gICAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnRyaWdnZXJFZHVPbmNlKCdzdXBwbHlfZGVtYW5kJyk7XG4gICAgICB9IGVsc2UgaWYgKGMuY2FyZ29UeXBlID09PSAnbm9uZScpIHtcbiAgICAgICAgLy8gTWluZSBhIHNtYWxsZXIgZGlyZWN0IGdvbGQgc2hpcG1lbnRcbiAgICAgICAgYy5jYXJnb1R5cGUgPSAnZ29sZCc7XG4gICAgICAgIGMuY2FyZ29BbW91bnQgPSAzNTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY29pbicpO1xuICAgICAgICB0aGlzLmVtaXRUb2FzdChub2RlLm54LCBub2RlLm55IC0gMC4wNiwgJ0xvYWRlZCAzNSBHb2xkJywgJyM5YzY1MDgnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFycml2ZWQgPT09ICd0aW1idWt0dScpIHtcbiAgICAgIGlmIChjLmNhcmdvVHlwZSA9PT0gJ2dvbGQnICYmIGMuY2FyZ29BbW91bnQgPiAwKSB7XG4gICAgICAgIGNvbnN0IGRlcG9zaXRlZCA9IGMuY2FyZ29BbW91bnQ7XG4gICAgICAgIHRoaXMuZ29sZCArPSBkZXBvc2l0ZWQ7XG4gICAgICAgIHRoaXMudG90YWxJbmNvbWUgKz0gZGVwb3NpdGVkO1xuICAgICAgICB0aGlzLnJlY29yZExlZGdlcihgJHtjLm5hbWV9IEdvbGQgRGVsaXZlcnlgLCAnaW5jb21lJywgZGVwb3NpdGVkLCAnRGVwb3NpdGVkIGluIFRpbWJ1a3R1IFRyZWFzdXJ5Jyk7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NvaW4nKTtcbiAgICAgICAgdGhpcy5lbWl0VG9hc3Qobm9kZS5ueCwgbm9kZS5ueSAtIDAuMDYsIGArJHtkZXBvc2l0ZWR9ZyB0byBUcmVhc3VyeWAsICcjOWM2NTA4Jyk7XG4gICAgICAgIC8vIEtlZXAgMzBnIGF2YWlsYWJsZSBmb3IgcGlsZ3JpbWFnZSBvciBjbGVhciBjYXJnb1xuICAgICAgICBjLmNhcmdvVHlwZSA9ICdub25lJztcbiAgICAgICAgYy5jYXJnb0Ftb3VudCA9IDA7XG4gICAgICB9IGVsc2UgaWYgKGMuY2FyZ29UeXBlID09PSAnc2FsdCcgJiYgYy5jYXJnb0Ftb3VudCA+IDApIHtcbiAgICAgICAgY29uc3QgZWFybmVkID0gYy5jYXJnb0Ftb3VudCAqIDI7XG4gICAgICAgIHRoaXMuZ29sZCArPSBlYXJuZWQ7XG4gICAgICAgIHRoaXMudG90YWxJbmNvbWUgKz0gZWFybmVkO1xuICAgICAgICBjLmNhcmdvVHlwZSA9ICdub25lJztcbiAgICAgICAgYy5jYXJnb0Ftb3VudCA9IDA7XG4gICAgICAgIHRoaXMucmVjb3JkTGVkZ2VyKGAke2MubmFtZX0gVGltYnVrdHUgU2FsdCBTYWxlYCwgJ2luY29tZScsIGVhcm5lZCwgJ0xvY2FsIHNhbHQgdHJhZGUgKEJ1cmUgcGF5cyAyeCBtb3JlISknKTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY29pbicpO1xuICAgICAgICB0aGlzLmVtaXRUb2FzdChub2RlLm54LCBub2RlLm55IC0gMC4wNiwgYCske2Vhcm5lZH1nIFNhbHQgU2FsZWAsICcjOWM2NTA4Jyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhcnJpdmVkID09PSAnY2Fpcm8nKSB7XG4gICAgICAvLyBEZWxpdmVyIGdvbGQgaW50byBDYWlybyBQaWxncmltYWdlIFZhdWx0IChvciB0cmFkZSBzYWx0IGZvciBwaWxncmltYWdlIGdvbGQpXG4gICAgICBsZXQgZGVsaXZlcmVkID0gMDtcbiAgICAgIGlmIChjLmNhcmdvVHlwZSA9PT0gJ2dvbGQnICYmIGMuY2FyZ29BbW91bnQgPiAwKSB7XG4gICAgICAgIGRlbGl2ZXJlZCA9IGMuY2FyZ29BbW91bnQ7XG4gICAgICB9IGVsc2UgaWYgKGMuY2FyZ29UeXBlID09PSAnc2FsdCcgJiYgYy5jYXJnb0Ftb3VudCA+IDApIHtcbiAgICAgICAgZGVsaXZlcmVkID0gYy5jYXJnb0Ftb3VudCAqIDI7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZ29sZCA+PSAzMCkge1xuICAgICAgICAvLyBQdWxsIDMwZyBmcm9tIFJveWFsIFRyZWFzdXJ5IHRvIENhaXJvIFZhdWx0XG4gICAgICAgIHRoaXMuZ29sZCAtPSAzMDtcbiAgICAgICAgZGVsaXZlcmVkID0gMzA7XG4gICAgICB9XG4gICAgICBpZiAoZGVsaXZlcmVkID4gMCkge1xuICAgICAgICB0aGlzLmNhaXJvR29sZFZhdWx0ICs9IGRlbGl2ZXJlZDtcbiAgICAgICAgYy5jYXJnb1R5cGUgPSAnbm9uZSc7XG4gICAgICAgIGMuY2FyZ29BbW91bnQgPSAwO1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjb2luJyk7XG4gICAgICAgIHRoaXMuZW1pdFRvYXN0KG5vZGUubngsIG5vZGUubnkgLSAwLjA3LCBgKyR7ZGVsaXZlcmVkfWcgdG8gQ2Fpcm8gVmF1bHRgLCAnIzFhNGI4NCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChjLmF1dG9Mb29wKSB7XG4gICAgICB0aGlzLmFzc2lnbkF1dG9OZXh0U3RlcChjKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzc2lnbkF1dG9OZXh0U3RlcChjOiBDYXJhdmFuKTogdm9pZCB7XG4gICAgLy8gQ2xhc3NpYyBwcm9maXRhYmxlIFNhbHQgLT4gQnVyZSAtPiBUaW1idWt0dSAtPiBPYXNpcyAtPiBUYWdoYXphIGxvb3BcbiAgICBzd2l0Y2ggKGMuY3VycmVudE5vZGUpIHtcbiAgICAgIGNhc2UgJ3RhZ2hhemEnOlxuICAgICAgICB0aGlzLnJvdXRlQ2FyYXZhbihjLmlkLCAnb2FzaXNfd2VzdCcpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ29hc2lzX3dlc3QnOlxuICAgICAgICBpZiAoYy5jYXJnb1R5cGUgPT09ICdzYWx0Jykge1xuICAgICAgICAgIHRoaXMucm91dGVDYXJhdmFuKGMuaWQsICdidXJlJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5yb3V0ZUNhcmF2YW4oYy5pZCwgJ3RhZ2hhemEnKTtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2J1cmUnOlxuICAgICAgICB0aGlzLnJvdXRlQ2FyYXZhbihjLmlkLCAndGltYnVrdHUnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd0aW1idWt0dSc6XG4gICAgICAgIHRoaXMucm91dGVDYXJhdmFuKGMuaWQsICdvYXNpc193ZXN0Jyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnb2FzaXNfZWFzdCc6XG4gICAgICAgIHRoaXMucm91dGVDYXJhdmFuKGMuaWQsICd0aW1idWt0dScpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2NhaXJvJzpcbiAgICAgICAgdGhpcy5yb3V0ZUNhcmF2YW4oYy5pZCwgJ29hc2lzX2Vhc3QnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRWR1T25jZSh0b3BpY0lkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuRWR1VG9waWNzLmhhcyh0b3BpY0lkKSkgcmV0dXJuO1xuICAgIGNvbnN0IHRvcGljID0gRURVX1RPUElDU1t0b3BpY0lkXTtcbiAgICBpZiAoIXRvcGljKSByZXR1cm47XG4gICAgdGhpcy5zZWVuRWR1VG9waWNzLmFkZCh0b3BpY0lkKTtcbiAgICB0aGlzLmVtaXQoJ2VkdVBvcHVwJywgdG9waWMpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRMZWRnZXIoXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBjYXRlZ29yeTogTGVkZ2VyRW50cnlbJ2NhdGVnb3J5J10sXG4gICAgZ29sZERlbHRhOiBudW1iZXIsXG4gICAgbm90ZTogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIHRoaXMubGVkZ2VyLnVuc2hpZnQoe1xuICAgICAgeWVhcjogTWF0aC5mbG9vcih0aGlzLnllYXIpLnRvU3RyaW5nKCksXG4gICAgICBsYWJlbCxcbiAgICAgIGNhdGVnb3J5LFxuICAgICAgZ29sZERlbHRhLFxuICAgICAgbm90ZSxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5sZWRnZXIubGVuZ3RoID4gMjQpIHtcbiAgICAgIHRoaXMubGVkZ2VyLnBvcCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW1pdFRvYXN0KG54OiBudW1iZXIsIG55OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICBpZDogdGhpcy5uZXh0VG9hc3RJZCsrLFxuICAgICAgbngsXG4gICAgICBueSxcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tFbmRDb25kaXRpb25zKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zY29yZSA+PSB0aGlzLmdvYWxTY29yZSkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmVuZFJlYXNvbiA9XG4gICAgICAgICdUaW1idWt0dVx1MjAxOXMgU2Fua29yZSBsaWJyYXJpZXMgZmxvdXJpc2ggYW5kIENhaXJvXHUyMDE5cyBtYXJrZXQgc3RheWVkIHByb3NwZXJvdXMgdGhyb3VnaCB3aXNlIHBhY2luZyEnO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndmljdG9yeScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmNhaXJvSW5mbGF0aW9uID49IDEwMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5lbmRSZWFzb24gPVxuICAgICAgICAnQ2Fpcm9cdTIwMTlzIEluZmxhdGlvbiBNZXRlciBoaXQgMTAwJSEgVG9vIG11Y2ggZ29sZCBmbG9vZGVkIHRoZSBtYXJrZXQgYXQgb25jZSwgZGVzdGFiaWxpemluZyBsb2NhbCBwcmljZXMuJztcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsZXJ0Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMueWVhciA+PSB0aGlzLm1heFllYXIpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZW5kUmVhc29uID0gYFRoZSB5ZWFyIDEzMzAgYXJyaXZlZCB3aXRoICR7dGhpcy5zY29yZX0gLyAke3RoaXMuZ29hbFNjb3JlfSBTY2hvbGFyc2hpcCBQb2ludHMuIEV4cGFuZCBjYXJhdmFucyBhbmQgc3BvbnNvciBTdGFyIENoYXJ0cyBlYXJsaWVyIHRvIHJlYWNoIDEwMCFgO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICB9XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5jYXJhdmFucy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLnNlbGVjdGVkQ2FyYXZhbklkKSA/PyB0aGlzLmNhcmF2YW5zWzBdO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBnb2FsU2NvcmU6IHRoaXMuZ29hbFNjb3JlLFxuICAgICAgZ29sZDogdGhpcy5nb2xkLFxuICAgICAgd2F0ZXJSZXNlcnZlczogdGhpcy53YXRlclJlc2VydmVzLFxuICAgICAgY2Fpcm9Hb2xkVmF1bHQ6IHRoaXMuY2Fpcm9Hb2xkVmF1bHQsXG4gICAgICBjYWlyb0luZmxhdGlvbjogTWF0aC5yb3VuZCh0aGlzLmNhaXJvSW5mbGF0aW9uKSxcbiAgICAgIGNhaXJvUHJpY2VJbmRleDogdGhpcy5nZXRDYWlyb1ByaWNlSW5kZXgoKSxcbiAgICAgIHllYXI6IE51bWJlcih0aGlzLnllYXIudG9GaXhlZCgxKSksXG4gICAgICBtYXhZZWFyOiB0aGlzLm1heFllYXIsXG4gICAgICBzdGFyQ2hhcnRMZXZlbDogdGhpcy5zdGFyQ2hhcnRMZXZlbCxcbiAgICAgIGxpYnJhcmllc0Z1bmRlZDogdGhpcy5saWJyYXJpZXNGdW5kZWQsXG4gICAgICBjYXJhdmFuU3BlZWRNdWx0aXBsaWVyOiBOdW1iZXIodGhpcy5nZXRDYXJhdmFuU3BlZWRNdWx0aXBsaWVyKCkudG9GaXhlZCgyKSksXG4gICAgICBzZWxlY3RlZENhcmF2YW5JZDogdGhpcy5zZWxlY3RlZENhcmF2YW5JZCxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQgfHwgdGhpcy5tb2RhbFBhdXNlZCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBhY3RpdmVTdG9ybUNvdW50OiB0aGlzLnNhbmRzdG9ybXMubGVuZ3RoLFxuICAgICAgdG90YWxJbmNvbWU6IHRoaXMudG90YWxJbmNvbWUsXG4gICAgICB0b3RhbEV4cGVuc2VzOiB0aGlzLnRvdGFsRXhwZW5zZXMsXG4gICAgICBjYXJhdmFuczogdGhpcy5jYXJhdmFucy5tYXAoKGMpID0+ICh7XG4gICAgICAgIGlkOiBjLmlkLFxuICAgICAgICBuYW1lOiBjLm5hbWUsXG4gICAgICAgIGN1cnJlbnROb2RlOiBjLmN1cnJlbnROb2RlLFxuICAgICAgICB0YXJnZXROb2RlOiBjLnRhcmdldE5vZGUsXG4gICAgICAgIGNhcmdvVHlwZTogYy5jYXJnb1R5cGUsXG4gICAgICAgIGNhcmdvQW1vdW50OiBjLmNhcmdvQW1vdW50LFxuICAgICAgICB3YXRlcjogTWF0aC5yb3VuZChjLndhdGVyKSxcbiAgICAgICAgYXV0b0xvb3A6IGMuYXV0b0xvb3AsXG4gICAgICB9KSksXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgxMDAgLSB0aGlzLmNhaXJvSW5mbGF0aW9uKSksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogc2VsZWN0ZWQgPyBOdW1iZXIoc2VsZWN0ZWQubngudG9GaXhlZCgzKSkgOiAwLjUsXG4gICAgICAgIHk6IHNlbGVjdGVkID8gTnVtYmVyKHNlbGVjdGVkLm55LnRvRml4ZWQoMykpIDogMC41LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgTElCUkFSWV9TQ0hPTEFSU0hJUF9SRVdBUkQsXG4gIE1BUF9OT0RFUyxcbiAgTUFYX0NBUkFWQU5TLFxuICBORVdfQ0FSQVZBTl9DT1NULFxuICBTVEFSX0NIQVJUX1RJRVJTLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgRWR1VG9waWMsIE5vZGVJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG50eXBlIEFjdGl2ZU1vZGFsID0gJ25vbmUnIHwgJ3RpbWJ1a3R1JyB8ICdjYWlybycgfCAnbGVkZ2VyJyB8ICdlZHUnIHwgJ2VuZCc7XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogR2FtZVNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IEdhbWVBdWRpbztcbiAgcHJpdmF0ZSBhY3RpdmVNb2RhbDogQWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gIHByaXZhdGUgYWN0aXZlRWR1VG9waWM6IEVkdVRvcGljIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdEVuZFNjcmVlbjogc3RyaW5nID0gJyc7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgYm90dG9tRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tZG9jaycpITtcbiAgcHJpdmF0ZSBodWRHb2xkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nb2xkJykhO1xuICBwcml2YXRlIGh1ZFdhdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13YXRlcicpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkWWVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQteWVhcicpITtcbiAgcHJpdmF0ZSBodWRJbmZsYXRpb25WYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWluZmxhdGlvbi12YWwnKSE7XG4gIHByaXZhdGUgaHVkSW5mbGF0aW9uQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1pbmZsYXRpb24tYmFyJykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXh0JykhO1xuICBwcml2YXRlIHN0b3JtQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0b3JtLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBzdG9ybUJhbm5lckRlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Rvcm0tYmFubmVyLWRlc2MnKSE7XG4gIHByaXZhdGUgY2FyYXZhbkJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJhdmFuLWJhcicpITtcbiAgcHJpdmF0ZSBidG5BdXRvTG9vcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXV0by1sb29wJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpITtcbiAgcHJpdmF0ZSBtb2RhbENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29udGVudCcpITtcblxuICBjb25zdHJ1Y3RvcihzaW06IEdhbWVTaW11bGF0aW9uLCBhdWRpbzogR2FtZUF1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uc3RhcnRHYW1lKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpbWJ1a3R1JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuTW9kYWwoJ3RpbWJ1a3R1Jyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhaXJvJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuTW9kYWwoJ2NhaXJvJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxlZGdlcicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3Blbk1vZGFsKCdsZWRnZXInKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zZXRQYXVzZWQoIXRoaXMuc2ltLnBhdXNlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ0F1ZGlvJztcbiAgICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBtdXRlZCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dG9yaWFsLW5leHQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtc2tpcCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdG9ybS1zaGllbGQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5zaGllbGRTYW5kc3Rvcm0oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQXV0b0xvb3AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS50b2dnbGVBdXRvTG9vcCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1idXktd2F0ZXInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5idXlXYXRlclJlc2VydmVzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsQmFja2Ryb3AgJiYgdGhpcy5hY3RpdmVNb2RhbCAhPT0gJ2VuZCcpIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignc3RhdGVDaGFuZ2VkJywgKCkgPT4gdGhpcy5yZW5kZXIoKSk7XG4gICAgdGhpcy5zaW0ub24oJ2VkdVBvcHVwJywgKHRvcGljKSA9PiB7XG4gICAgICB0aGlzLmFjdGl2ZUVkdVRvcGljID0gdG9waWM7XG4gICAgICB0aGlzLm9wZW5Nb2RhbCgnZWR1Jyk7XG4gICAgfSk7XG4gIH1cblxuICBvcGVuTm9kZU1vZGFsKG5vZGVJZDogTm9kZUlkKTogdm9pZCB7XG4gICAgaWYgKG5vZGVJZCA9PT0gJ3RpbWJ1a3R1Jykge1xuICAgICAgdGhpcy5vcGVuTW9kYWwoJ3RpbWJ1a3R1Jyk7XG4gICAgfSBlbHNlIGlmIChub2RlSWQgPT09ICdjYWlybycpIHtcbiAgICAgIHRoaXMub3Blbk1vZGFsKCdjYWlybycpO1xuICAgIH1cbiAgfVxuXG4gIG9wZW5Nb2RhbChtb2RhbDogQWN0aXZlTW9kYWwpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gbW9kYWw7XG4gICAgdGhpcy5zaW0uc2V0TW9kYWxQYXVzZWQobW9kYWwgIT09ICdub25lJyk7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG1vZGFsID09PSAnbm9uZScpO1xuICAgIHRoaXMucmVuZGVyTW9kYWxDb250ZW50KCk7XG4gIH1cblxuICBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gICAgdGhpcy5zaW0uc2V0TW9kYWxQYXVzZWQoZmFsc2UpO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcblxuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLmJvdHRvbURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG5cbiAgICBpZiAoaXNUaXRsZSkgcmV0dXJuO1xuXG4gICAgLy8gVG9wIHN0YXRzXG4gICAgdGhpcy5odWRHb2xkLnRleHRDb250ZW50ID0gYCR7c25hcC5nb2xkfWdgO1xuICAgIHRoaXMuaHVkV2F0ZXIudGV4dENvbnRlbnQgPSBgJHtzbmFwLndhdGVyUmVzZXJ2ZXN9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7c25hcC5zY29yZX0gLyAke3NuYXAuZ29hbFNjb3JlfWA7XG4gICAgdGhpcy5odWRZZWFyLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzbmFwLnllYXIpfWA7XG5cbiAgICAvLyBJbmZsYXRpb24gbWV0ZXJcbiAgICB0aGlzLmh1ZEluZmxhdGlvblZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAuY2Fpcm9JbmZsYXRpb259JWA7XG4gICAgdGhpcy5odWRJbmZsYXRpb25CYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIHNuYXAuY2Fpcm9JbmZsYXRpb24pfSVgO1xuICAgIGlmIChzbmFwLmNhaXJvSW5mbGF0aW9uIDwgMzUpIHtcbiAgICAgIHRoaXMuaHVkSW5mbGF0aW9uQmFyLnN0eWxlLmJhY2tncm91bmQgPSAnIzJiN2E0Yic7XG4gICAgfSBlbHNlIGlmIChzbmFwLmNhaXJvSW5mbGF0aW9uIDwgNjUpIHtcbiAgICAgIHRoaXMuaHVkSW5mbGF0aW9uQmFyLnN0eWxlLmJhY2tncm91bmQgPSAnI2Q0ODIxNic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkSW5mbGF0aW9uQmFyLnN0eWxlLmJhY2tncm91bmQgPSAnI2I4MzIyNyc7XG4gICAgfVxuXG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHRoaXMuc2ltLnBhdXNlZCA/ICdSZXN1bWUnIDogJ1BhdXNlJztcbiAgICB0aGlzLmJ0blBhdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLnBhdXNlZCk7XG5cbiAgICAvLyBUdXRvcmlhbCBCYW5uZXJcbiAgICBpZiAoc25hcC50dXRvcmlhbFN0ZXAgPj0gMCAmJiBzbmFwLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAmJiBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc25hcC50dXRvcmlhbFN0ZXBdO1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9IGA8c3Ryb25nPiR7c3RlcC50aXRsZX06PC9zdHJvbmc+ICR7c3RlcC50ZXh0fWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gU2FuZHN0b3JtIEJhbm5lclxuICAgIGNvbnN0IHVuc2hpZWxkZWRTdG9ybSA9IHRoaXMuc2ltLnNhbmRzdG9ybXMuZmluZCgocykgPT4gIXMuc2hpZWxkZWQpO1xuICAgIGlmICh1bnNoaWVsZGVkU3Rvcm0gJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgZnJvbU5hbWUgPSBNQVBfTk9ERVNbdW5zaGllbGRlZFN0b3JtLmZyb21dLnNob3J0TmFtZTtcbiAgICAgIGNvbnN0IHRvTmFtZSA9IE1BUF9OT0RFU1t1bnNoaWVsZGVkU3Rvcm0udG9dLnNob3J0TmFtZTtcbiAgICAgIHRoaXMuc3Rvcm1CYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0b3JtQmFubmVyRGVzYy50ZXh0Q29udGVudCA9IGBTd2lybGluZyBiZXR3ZWVuICR7ZnJvbU5hbWV9ICYgJHt0b05hbWV9ICgke01hdGguY2VpbCh1bnNoaWVsZGVkU3Rvcm0udGltZVJlbWFpbmluZyl9cykuYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdG9ybUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBDYXJhdmFuIGNoaXBzXG4gICAgdGhpcy5jYXJhdmFuQmFyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgYyBvZiBzbmFwLmNhcmF2YW5zKSB7XG4gICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjaGlwLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNoaXAuY2xhc3NOYW1lID0gYGNhcmF2YW4tY2hpcCR7Yy5pZCA9PT0gc25hcC5zZWxlY3RlZENhcmF2YW5JZCA/ICcgc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIGNvbnN0IGNhcmdvTGFiZWwgPVxuICAgICAgICBjLmNhcmdvVHlwZSA9PT0gJ3NhbHQnXG4gICAgICAgICAgPyBgU2FsdCAke2MuY2FyZ29BbW91bnR9YFxuICAgICAgICAgIDogYy5jYXJnb1R5cGUgPT09ICdnb2xkJ1xuICAgICAgICAgICAgPyBgR29sZCAke2MuY2FyZ29BbW91bnR9YFxuICAgICAgICAgICAgOiAnRW1wdHknO1xuICAgICAgY29uc3QgbG9jTGFiZWwgPSBjLnRhcmdldE5vZGVcbiAgICAgICAgPyBgLT4gJHtNQVBfTk9ERVNbYy50YXJnZXROb2RlXS5zaG9ydE5hbWV9YFxuICAgICAgICA6IGBAICR7TUFQX05PREVTW2MuY3VycmVudE5vZGVdLnNob3J0TmFtZX1gO1xuICAgICAgY2hpcC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJjYXJhdmFuLWNoaXAtdGl0bGVcIj4ke2MubmFtZX0gKCR7Y2FyZ29MYWJlbH0pPC9zcGFuPjxzcGFuIGNsYXNzPVwiY2FyYXZhbi1jaGlwLW1ldGFcIj4ke2xvY0xhYmVsfSBcdTIwMjIgSDJPICR7Yy53YXRlcn0lPC9zcGFuPmA7XG4gICAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uc2VsZWN0Q2FyYXZhbihjLmlkKSk7XG4gICAgICB0aGlzLmNhcmF2YW5CYXIuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2VsID0gc25hcC5jYXJhdmFucy5maW5kKChjKSA9PiBjLmlkID09PSBzbmFwLnNlbGVjdGVkQ2FyYXZhbklkKTtcbiAgICB0aGlzLmJ0bkF1dG9Mb29wLnRleHRDb250ZW50ID0gYEF1dG8tVHJhZGU6ICR7c2VsPy5hdXRvTG9vcCA/ICdPbicgOiAnT2ZmJ31gO1xuXG4gICAgLy8gVmljdG9yeSAvIEdhbWUgT3ZlciBtb2RhbCB0cmlnZ2VyXG4gICAgaWYgKChzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSAmJiB0aGlzLmxhc3RFbmRTY3JlZW4gIT09IHNuYXAuc2NyZWVuKSB7XG4gICAgICB0aGlzLmxhc3RFbmRTY3JlZW4gPSBzbmFwLnNjcmVlbjtcbiAgICAgIHRoaXMub3Blbk1vZGFsKCdlbmQnKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMubGFzdEVuZFNjcmVlbiA9ICcnO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlTW9kYWwgIT09ICdub25lJyAmJiB0aGlzLmFjdGl2ZU1vZGFsICE9PSAnZWR1Jykge1xuICAgICAgICB0aGlzLnJlbmRlck1vZGFsQ29udGVudCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9kYWxDb250ZW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsID09PSAndGltYnVrdHUnKSB7XG4gICAgICB0aGlzLnJlbmRlclRpbWJ1a3R1TW9kYWwoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlTW9kYWwgPT09ICdjYWlybycpIHtcbiAgICAgIHRoaXMucmVuZGVyQ2Fpcm9Nb2RhbCgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVNb2RhbCA9PT0gJ2xlZGdlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyTGVkZ2VyTW9kYWwoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlTW9kYWwgPT09ICdlZHUnICYmIHRoaXMuYWN0aXZlRWR1VG9waWMpIHtcbiAgICAgIHRoaXMucmVuZGVyRWR1TW9kYWwodGhpcy5hY3RpdmVFZHVUb3BpYyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZU1vZGFsID09PSAnZW5kJykge1xuICAgICAgdGhpcy5yZW5kZXJFbmRNb2RhbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGltYnVrdHVNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBsaWJDb3N0ID0gdGhpcy5zaW0uZ2V0TmV4dExpYnJhcnlDb3N0KCk7XG4gICAgY29uc3QgbmV4dFN0YXIgPSBTVEFSX0NIQVJUX1RJRVJTW3RoaXMuc2ltLnN0YXJDaGFydExldmVsXTtcbiAgICBjb25zdCBjYW5SZWNydWl0ID0gdGhpcy5zaW0uY2FyYXZhbnMubGVuZ3RoIDwgTUFYX0NBUkFWQU5TO1xuXG4gICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8aDI+VGltYnVrdHUgJmFtcDsgU2Fua29yZSBMaWJyYXJpZXM8L2gyPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwibW9kYWwtY2xvc2VcIiBpZD1cIm1vZGFsLXhcIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIkNsb3NlXCI+XHUwMEQ3PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwiZWR1LWJvZHlcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MTJweDtcIj5cbiAgICAgICAgSW52ZXN0IE1hbGlhbiBnb2xkIGluIFRpbWJ1a3R1XHUyMDE5cyBmYW1vdXMgbWFudXNjcmlwdCBsaWJyYXJpZXMgYW5kIGFzdHJvbm9teSBzdGFyIGNoYXJ0cy4gQ3VycmVudCBDYXJhdmFuIE5hdmlnYXRpb24gU3BlZWQ6IDxzdHJvbmc+JHtNYXRoLnJvdW5kKHRoaXMuc2ltLmdldENhcmF2YW5TcGVlZE11bHRpcGxpZXIoKSAqIDEwMCl9JTwvc3Ryb25nPi5cbiAgICAgIDwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtY2FyZFwiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8aDM+RnVuZCBTYW5rb3JlIE1hbnVzY3JpcHQgTGlicmFyeTwvaDM+XG4gICAgICAgICAgICA8cD5TcG9uc29yIHNjaG9sYXJzIGNvcHlpbmcgaGlzdG9yeSwgbGF3LCBhbmQgbWF0aCBzY3JvbGxzLiBHcmFudHMgPHN0cm9uZz4rJHtMSUJSQVJZX1NDSE9MQVJTSElQX1JFV0FSRH0gU2Nob2xhcnNoaXA8L3N0cm9uZz4uIChGdW5kZWQ6ICR7dGhpcy5zaW0ubGlicmFyaWVzRnVuZGVkfSk8L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIGlkPVwiYWN0LWZ1bmQtbGliXCIgdHlwZT1cImJ1dHRvblwiICR7dGhpcy5zaW0uZ29sZCA8IGxpYkNvc3QgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgICAgRnVuZCBMaWJyYXJ5ICgke2xpYkNvc3R9ZylcbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGgzPiR7bmV4dFN0YXIgPyBuZXh0U3Rhci5uYW1lIDogJ0FsbCBTdGFyIENoYXJ0cyBNYXN0ZXJlZCEnfTwvaDM+XG4gICAgICAgICAgICA8cD4ke25leHRTdGFyID8gYCR7bmV4dFN0YXIuZGVzY3JpcHRpb259IEdyYW50cyA8c3Ryb25nPiske25leHRTdGFyLnNjaG9sYXJzaGlwUmV3YXJkfSBTY2hvbGFyc2hpcDwvc3Ryb25nPi5gIDogJ1lvdXIgYXN0cm9ub21lcnMgaGF2ZSBtYXBwZWQgdGhlIGVudGlyZSBTYWhhcmEgc2t5ICgrODAlIENhcmF2YW4gU3BlZWQpISd9PC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBuZXh0U3RhclxuICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1nb2xkXCIgaWQ9XCJhY3Qtc3Rhci1jaGFydFwiIHR5cGU9XCJidXR0b25cIiAke3RoaXMuc2ltLmdvbGQgPCBuZXh0U3Rhci5jb3N0ID8gJ2Rpc2FibGVkJyA6ICcnfT5TcG9uc29yIENoYXJ0cyAoJHtuZXh0U3Rhci5jb3N0fWcpPC9idXR0b24+YFxuICAgICAgICAgICAgICA6IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1naG9zdFwiIHR5cGU9XCJidXR0b25cIiBkaXNhYmxlZD5NYXggTGV2ZWw8L2J1dHRvbj5gXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtY2FyZFwiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8aDM+UmVjcnVpdCBDYW1lbCBDYXJhdmFuICgke3RoaXMuc2ltLmNhcmF2YW5zLmxlbmd0aH0vJHtNQVhfQ0FSQVZBTlN9KTwvaDM+XG4gICAgICAgICAgICA8cD5BZGQgYW5vdGhlciBtZXJjaGFudCBjYXJhdmFuIGF0IFRpbWJ1a3R1IHRvIGhhdWwgU2FsdCBmcm9tIFRhZ2hhemEgb3IgR29sZCB0byBDYWlybyBpbiBwYXJhbGxlbC48L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tYWRvYmVcIiBpZD1cImFjdC1yZWNydWl0XCIgdHlwZT1cImJ1dHRvblwiICR7IWNhblJlY3J1aXQgfHwgdGhpcy5zaW0uZ29sZCA8IE5FV19DQVJBVkFOX0NPU1QgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgICAgJHtjYW5SZWNydWl0ID8gYFJlY3J1aXQgQ2FyYXZhbiAoJHtORVdfQ0FSQVZBTl9DT1NUfWcpYCA6ICdGbGVldCBGdWxsJ31cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI21vZGFsLXgnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI2FjdC1mdW5kLWxpYicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLmZ1bmRMaWJyYXJ5KCkpO1xuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNhY3Qtc3Rhci1jaGFydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnVwZ3JhZGVTdGFyQ2hhcnQoKSk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI2FjdC1yZWNydWl0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0ucmVjcnVpdENhcmF2YW4oKSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNhaXJvTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgaW5mID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5jYWlyb0luZmxhdGlvbik7XG4gICAgY29uc3QgcHJpY2VJbmRleCA9IHRoaXMuc2ltLmdldENhaXJvUHJpY2VJbmRleCgpLnRvRml4ZWQoMik7XG4gICAgY29uc3Qgc3RhdHVzTGFiZWwgPVxuICAgICAgaW5mIDwgMzUgPyAnU3RhYmxlIE1hcmtldCAoMTAwJSBQcmVzdGlnZSknIDogaW5mIDwgNjUgPyAnSGVhdGluZyBVcCAoNjUlIFByZXN0aWdlKScgOiAnSW5mbGF0aW9uIERhbmdlciEgV2FpdCB0byBDb29sJztcbiAgICBjb25zdCBzdGF0dXNDb2xvciA9IGluZiA8IDM1ID8gJyMyYjdhNGInIDogaW5mIDwgNjUgPyAnI2Q0ODIxNicgOiAnI2I4MzIyNyc7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxoMj5DYWlybyBNYXJrZXQgJmFtcDsgMTMyNCBQaWxncmltYWdlPC9oMj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1vZGFsLWNsb3NlXCIgaWQ9XCJtb2RhbC14XCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJDbG9zZVwiPlx1MDBENzwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibGVkZ2VyLXN1bW1hcnlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPkNhaXJvIEdvbGQgVmF1bHQ8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWwgZ29sZC10ZXh0XCI+JHt0aGlzLnNpbS5jYWlyb0dvbGRWYXVsdH1nPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGVkZ2VyLWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWxhYmVsXCI+SW5mbGF0aW9uIFJhdGU8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWxcIiBzdHlsZT1cImNvbG9yOiR7c3RhdHVzQ29sb3J9XCI+JHtpbmZ9JTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPk1hcmtldCBQcmljZSBJbmRleDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXZhbFwiPiR7cHJpY2VJbmRleH14PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZWR1LXZvY2FiXCIgc3R5bGU9XCJib3JkZXItbGVmdC1jb2xvcjoke3N0YXR1c0NvbG9yfTtcIj5cbiAgICAgICAgPHN0cm9uZz5NYXJrZXQgU3RhdHVzOiAke3N0YXR1c0xhYmVsfTwvc3Ryb25nPjxiciAvPlxuICAgICAgICBTZW5kIGNhcmF2YW5zIHdpdGggR29sZCBlYXN0IHRvIENhaXJvIHRvIGZpbGwgdGhlIENhaXJvIFZhdWx0LCB0aGVuIHBhY2UgeW91ciBkaXNidXJzZW1lbnRzIGJlbG93LiBJbmZsYXRpb24gY29vbHMgZG93biBuYXR1cmFsbHkgb3ZlciB0aW1lIVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2Fpcm8tYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgaWQ9XCJhY3QtZGlzYi0yMFwiIHR5cGU9XCJidXR0b25cIiAke3RoaXMuc2ltLmNhaXJvR29sZFZhdWx0IDwgMjAgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgIE1vZGVzdCBHaWZ0ICgyMGcpPGJyLz48c21hbGw+KzEwJSBJbmZsYXRpb248L3NtYWxsPlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tZ29sZFwiIGlkPVwiYWN0LWRpc2ItNDBcIiB0eXBlPVwiYnV0dG9uXCIgJHt0aGlzLnNpbS5jYWlyb0dvbGRWYXVsdCA8IDQwID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICBTdGVhZHkgR3JhbnQgKDQwZyk8YnIvPjxzbWFsbD4rMTklIEluZmxhdGlvbjwvc21hbGw+XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1hZG9iZVwiIGlkPVwiYWN0LWRpc2ItNzBcIiB0eXBlPVwiYnV0dG9uXCIgJHt0aGlzLnNpbS5jYWlyb0dvbGRWYXVsdCA8IDcwID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICBMYXZpc2ggRmVhc3QgKDcwZyk8YnIvPjxzbWFsbD4rNDYlIEluZmxhdGlvbiE8L3NtYWxsPlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yKCcjbW9kYWwteCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yKCcjYWN0LWRpc2ItMjAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5kaXNidXJzZUNhaXJvKDIwKSk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI2FjdC1kaXNiLTQwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uZGlzYnVyc2VDYWlybyg0MCkpO1xuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNhY3QtZGlzYi03MCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLmRpc2J1cnNlQ2Fpcm8oNzApKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTGVkZ2VyTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgbmV0ID0gdGhpcy5zaW0udG90YWxJbmNvbWUgLSB0aGlzLnNpbS50b3RhbEV4cGVuc2VzO1xuICAgIGNvbnN0IHJvd3MgPSB0aGlzLnNpbS5sZWRnZXJcbiAgICAgIC5zbGljZSgwLCAxMClcbiAgICAgIC5tYXAoXG4gICAgICAgIChlbnRyeSkgPT4gYFxuICAgICAgPHRyPlxuICAgICAgICA8dGQ+JHtlbnRyeS55ZWFyfTwvdGQ+XG4gICAgICAgIDx0ZD48c3Ryb25nPiR7ZW50cnkubGFiZWx9PC9zdHJvbmc+PC90ZD5cbiAgICAgICAgPHRkIGNsYXNzPVwiJHtlbnRyeS5nb2xkRGVsdGEgPiAwID8gJ3BvcycgOiBlbnRyeS5nb2xkRGVsdGEgPCAwID8gJ25lZycgOiAnJ31cIj5cbiAgICAgICAgICAke2VudHJ5LmdvbGREZWx0YSA+IDAgPyBgKyR7ZW50cnkuZ29sZERlbHRhfWdgIDogZW50cnkuZ29sZERlbHRhIDwgMCA/IGAke2VudHJ5LmdvbGREZWx0YX1nYCA6ICdcdTIwMTQnfVxuICAgICAgICA8L3RkPlxuICAgICAgICA8dGQ+JHtlbnRyeS5ub3RlfTwvdGQ+XG4gICAgICA8L3RyPmBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGgyPlJveWFsIFRyZWFzdXJ5IExlZGdlcjwvaDI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJtb2RhbC1jbG9zZVwiIGlkPVwibW9kYWwteFwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiQ2xvc2VcIj5cdTAwRDc8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1zdW1tYXJ5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5Ub3RhbCBJbmNvbWU8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWwgcG9zXCI+KyR7dGhpcy5zaW0udG90YWxJbmNvbWV9ZzwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPlRvdGFsIEV4cGVuc2VzPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdmFsIG5lZ1wiPi0ke3RoaXMuc2ltLnRvdGFsRXhwZW5zZXN9ZzwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPk5ldCBCYWxhbmNlPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdmFsXCI+JHtuZXQgPj0gMCA/ICcrJyA6ICcnfSR7bmV0fWc8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5DYWlybyBQcmljZSBJbmRleDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXZhbFwiPiR7dGhpcy5zaW0uZ2V0Q2Fpcm9QcmljZUluZGV4KCkudG9GaXhlZCgyKX14PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8dGFibGUgY2xhc3M9XCJsZWRnZXItdGFibGVcIj5cbiAgICAgICAgPHRoZWFkPlxuICAgICAgICAgIDx0cj48dGg+WWVhcjwvdGg+PHRoPkVudHJ5PC90aD48dGg+R29sZDwvdGg+PHRoPk5vdGVzPC90aD48L3RyPlxuICAgICAgICA8L3RoZWFkPlxuICAgICAgICA8dGJvZHk+JHtyb3dzfTwvdGJvZHk+XG4gICAgICA8L3RhYmxlPlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yKCcjbW9kYWwteCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRWR1TW9kYWwodG9waWM6IEVkdVRvcGljKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImVkdS1iYWRnZVwiPiR7dG9waWMuYmFkZ2V9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjA7XCI+XG4gICAgICAgIDxoMj4ke3RvcGljLnRpdGxlfTwvaDI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJtb2RhbC1jbG9zZVwiIGlkPVwibW9kYWwteFwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiQ2xvc2VcIj5cdTAwRDc8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgY2xhc3M9XCJlZHUtYm9keVwiPiR7dG9waWMuYm9keX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwiZWR1LXZvY2FiXCI+XG4gICAgICAgIDxzdHJvbmc+S2V5IFRlcm0gXHUyMDE0ICR7dG9waWMudGVybX06PC9zdHJvbmc+ICR7dG9waWMuZGVmaW5pdGlvbn1cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cInRleHQtYWxpZ246cmlnaHQ7XCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBpZD1cImFjdC1lZHUtb2tcIiB0eXBlPVwiYnV0dG9uXCI+Q29udGludWUgSm91cm5leTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC14Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkpO1xuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNhY3QtZWR1LW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbmRNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1dpbiA9IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3ZpY3RvcnknO1xuICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJlZHUtYmFkZ2VcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtpc1dpbiA/ICcjMmI3YTRiJyA6ICcjYjgzMjI3J307XCI+XG4gICAgICAgICR7aXNXaW4gPyAnR29sZGVuIEFnZSBBY2hpZXZlZCcgOiAnVHJlYXN1cnkgUmVwb3J0J31cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8aDI+JHtpc1dpbiA/ICdUaW1idWt0dSAmIENhaXJvIFByb3NwZXIhJyA6ICdKb3VybmV5IENvbmNsdWRlZCd9PC9oMj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgY2xhc3M9XCJlZHUtYm9keVwiPiR7dGhpcy5zaW0uZ2V0RW5kUmVhc29uKCl9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1zdW1tYXJ5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5TY2hvbGFyc2hpcDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXZhbCBzY2hvbGFyLXRleHRcIj4ke3RoaXMuc2ltLnNjb3JlfSAvICR7dGhpcy5zaW0uZ29hbFNjb3JlfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPkxpYnJhcmllczwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXZhbFwiPiR7dGhpcy5zaW0ubGlicmFyaWVzRnVuZGVkfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPlN0YXIgQ2hhcnRzPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdmFsXCI+VGllciAke3RoaXMuc2ltLnN0YXJDaGFydExldmVsfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPkNhaXJvIEluZmxhdGlvbjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXZhbFwiPiR7TWF0aC5yb3VuZCh0aGlzLnNpbS5jYWlyb0luZmxhdGlvbil9JTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cInRleHQtYWxpZ246Y2VudGVyOyBtYXJnaW4tdG9wOjE0cHg7XCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLXN0YXJ0XCIgaWQ9XCJhY3QtcGxheS1hZ2FpblwiIHR5cGU9XCJidXR0b25cIj5QbGF5IEFnYWluPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI2FjdC1wbGF5LWFnYWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uc3RhcnRHYW1lKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFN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QUFJLFVBQVUsSUFBSTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxVQUFVLEtBQUs7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksVUFBVTtBQUNkLFdBQUcsV0FBVztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxhQUFhLFdBQW1CLFFBQWdCO0FBQzlDLGVBQU8sSUFBSSxhQUFhLFdBQVcsTUFBTTtBQUFBLE1BQzNDO0FBQUEsTUFDQSxrQkFBa0I7QUFDaEIsZUFBTyxJQUFJLGdCQUFnQjtBQUFBLE1BQzdCO0FBQUEsTUFDQSxjQUFjO0FBQ1osZUFBTyxJQUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsbUJBQW1CO0FBQ2pCLGVBQU8sSUFBSSxpQkFBaUI7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsY0FBYyxRQUFnQjtBQUM1QixlQUFPLElBQUksY0FBYyxNQUFNO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
