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

  // ../tmp/pf-build-phaser-shim-UtF7v3/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-UtF7v3/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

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
  var TRACKS = {
    bgm: "assets/audio/celestial_harpsichord.mp3",
    cannon: "assets/audio/cannon_blast.wav",
    whoosh: "assets/audio/whoosh.wav",
    orbit: "assets/audio/orbit_chime.wav",
    prism: "assets/audio/prism_shimmer.wav",
    impact: "assets/audio/impact_thud.wav",
    click: "assets/audio/ui_click.wav",
    journal: "assets/audio/journal_unlock.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "ugf_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      try {
        await this.mgr.unlock();
        if (!this.loaded) {
          this.loaded = true;
          await this.mgr.load(TRACKS);
        }
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      } catch {
      }
    }
    play(key, rate = 1) {
      if (!this.loaded) return;
      try {
        this.mgr.playSfx(key, { rate, jitter: 0.03 });
      } catch {
      }
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/scenes/ObservatoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/physics.ts
  var EARTH_RADIUS_PX = 114;
  var MOUNTAIN_HEIGHT_PX = 28;
  var LAUNCH_RADIUS_PX = EARTH_RADIUS_PX + MOUNTAIN_HEIGHT_PX;
  var CIRCULAR_SPEED_SIM = 100;
  var CIRCULAR_SPEED_KMS = 7.91;
  var SIM_PER_KMS = CIRCULAR_SPEED_SIM / CIRCULAR_SPEED_KMS;
  var KMS_PER_SIM = CIRCULAR_SPEED_KMS / CIRCULAR_SPEED_SIM;
  var MU_SIM = CIRCULAR_SPEED_SIM * CIRCULAR_SPEED_SIM * LAUNCH_RADIUS_PX;
  var ESCAPE_SPEED_KMS = CIRCULAR_SPEED_KMS * Math.SQRT2;
  var KM_PER_PX = 24;
  var WIND_INNER_R = EARTH_RADIUS_PX + 4;
  var WIND_OUTER_R = EARTH_RADIUS_PX + 26;
  var WIND_SHEAR_ZONES = [
    { startAngle: -0.75, endAngle: 0.55, strength: 1, direction: -1 },
    { startAngle: 1.35, endAngle: 2.65, strength: 0.9, direction: 1 }
  ];
  function isPointInWindShear(dx, dy) {
    const r = Math.hypot(dx, dy);
    if (r < WIND_INNER_R || r > WIND_OUTER_R) return null;
    const angle = Math.atan2(dy, dx);
    for (const zone of WIND_SHEAR_ZONES) {
      if (angle >= zone.startAngle && angle <= zone.endAngle) {
        return zone;
      }
    }
    return null;
  }
  function createProjectile(id, speedKms, angleDeg) {
    const speedSim = speedKms * SIM_PER_KMS;
    const rad = -angleDeg * Math.PI / 180;
    const vx = Math.cos(rad) * speedSim;
    const vy = Math.sin(rad) * speedSim;
    const x = 0;
    const y = -LAUNCH_RADIUS_PX;
    return {
      id,
      x,
      y,
      vx,
      vy,
      launchSpeedKms: speedKms,
      launchAngleDeg: angleDeg,
      trail: [{ x, y, speedKms, inWind: false }],
      sweptAngleRad: 0,
      lastAngleRad: Math.atan2(y, x),
      orbitsCompleted: 0,
      maxRadius: LAUNCH_RADIUS_PX,
      minRadius: LAUNCH_RADIUS_PX,
      active: true,
      crashed: false,
      escaped: false,
      classification: "suborbital",
      classifiedLocked: false,
      inWindShear: false,
      windWarningTimer: 0,
      age: 0
    };
  }
  function computeAccel(x, y, vx, vy, windEnabled) {
    const r2 = x * x + y * y;
    const r = Math.sqrt(r2);
    const invR3 = 1 / Math.max(r2 * r, 1);
    let ax = -MU_SIM * x * invR3;
    let ay = -MU_SIM * y * invR3;
    let inWind = false;
    if (windEnabled) {
      const zone = isPointInWindShear(x, y);
      if (zone) {
        inWind = true;
        const altitudeFactor = 1 - (r - WIND_INNER_R) / (WIND_OUTER_R - WIND_INNER_R);
        const dragCoeff = 0.24 * zone.strength * Math.max(0.15, altitudeFactor);
        ax += -vx * dragCoeff;
        ay += -vy * dragCoeff;
        const tx = -y / r * zone.direction;
        const ty = x / r * zone.direction;
        ax += tx * 14 * zone.strength;
        ay += ty * 14 * zone.strength;
      }
    }
    return { ax, ay, inWind };
  }
  function stepProjectile(p, dt, windEnabled) {
    if (!p.active) {
      return { crashedNow: false, enteredWindNow: false };
    }
    const substeps = 4;
    const h = dt / substeps;
    let enteredWindNow = false;
    let crashedNow = false;
    let newlyClassified;
    for (let i = 0; i < substeps; i++) {
      const a0 = computeAccel(p.x, p.y, p.vx, p.vy, windEnabled);
      if (a0.inWind && !p.inWindShear) {
        enteredWindNow = true;
      }
      p.inWindShear = a0.inWind;
      const nx = p.x + p.vx * h + 0.5 * a0.ax * h * h;
      const ny = p.y + p.vy * h + 0.5 * a0.ay * h * h;
      const vxMid = p.vx + a0.ax * h;
      const vyMid = p.vy + a0.ay * h;
      const a1 = computeAccel(nx, ny, vxMid, vyMid, windEnabled);
      p.x = nx;
      p.y = ny;
      p.vx = p.vx + 0.5 * (a0.ax + a1.ax) * h;
      p.vy = p.vy + 0.5 * (a0.ay + a1.ay) * h;
      p.age += h;
      const r = Math.hypot(p.x, p.y);
      if (r > p.maxRadius) p.maxRadius = r;
      if (r < p.minRadius) p.minRadius = r;
      const curAngle = Math.atan2(p.y, p.x);
      let dAngle = curAngle - p.lastAngleRad;
      if (dAngle > Math.PI) dAngle -= Math.PI * 2;
      if (dAngle < -Math.PI) dAngle += Math.PI * 2;
      p.sweptAngleRad += dAngle;
      p.lastAngleRad = curAngle;
      const completed = Math.floor(Math.abs(p.sweptAngleRad) / (Math.PI * 2));
      if (completed > p.orbitsCompleted) {
        p.orbitsCompleted = completed;
      }
      if (r <= EARTH_RADIUS_PX) {
        p.active = false;
        p.crashed = true;
        crashedNow = true;
        p.x = p.x / r * EARTH_RADIUS_PX;
        p.y = p.y / r * EARTH_RADIUS_PX;
        if (!p.classifiedLocked) {
          p.classification = "suborbital";
          p.classifiedLocked = true;
          newlyClassified = "suborbital";
        }
        break;
      }
      const v2 = p.vx * p.vx + p.vy * p.vy;
      const energy = 0.5 * v2 - MU_SIM / r;
      const hAng = p.x * p.vy - p.y * p.vx;
      const eccSq = Math.max(0, 1 + 2 * energy * hAng * hAng / (MU_SIM * MU_SIM));
      const ecc = Math.sqrt(eccSq);
      if (energy >= -120 && r > 395 && p.x * p.vx + p.y * p.vy > 0) {
        if (!p.classifiedLocked) {
          p.classification = "escape";
          p.classifiedLocked = true;
          p.escaped = true;
          newlyClassified = "escape";
        }
        if (r > 900) {
          p.active = false;
          break;
        }
      } else if (!p.classifiedLocked && Math.abs(p.sweptAngleRad) >= Math.PI * 1.92) {
        const shapeRatio = (p.maxRadius - p.minRadius) / Math.max(1, p.maxRadius + p.minRadius);
        const effectiveEcc = Math.max(ecc, shapeRatio);
        if (effectiveEcc < 0.14) {
          p.classification = "circular";
        } else {
          p.classification = "elliptical";
        }
        p.classifiedLocked = true;
        newlyClassified = p.classification;
      } else if (!p.classifiedLocked) {
        if (energy >= 0) {
          p.classification = "escape";
        } else if (ecc < 0.14) {
          p.classification = "circular";
        } else if (p.maxRadius > LAUNCH_RADIUS_PX * 1.28) {
          p.classification = "elliptical";
        } else {
          p.classification = "suborbital";
        }
      }
    }
    const last = p.trail[p.trail.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= 4.5) {
      p.trail.push({
        x: p.x,
        y: p.y,
        speedKms: Math.hypot(p.vx, p.vy) * KMS_PER_SIM,
        inWind: p.inWindShear
      });
      if (p.trail.length > 420) {
        p.trail.shift();
      }
    }
    return { newlyClassified, crashedNow, enteredWindNow };
  }
  function predictShortArc(speedKms, angleDeg, windEnabled, steps = 28) {
    const ghost = createProjectile(-1, speedKms, angleDeg);
    const pts = [{ x: ghost.x, y: ghost.y }];
    for (let i = 0; i < steps; i++) {
      stepProjectile(ghost, 0.065, windEnabled);
      pts.push({ x: ghost.x, y: ghost.y });
      if (!ghost.active) break;
    }
    return pts;
  }
  function computeGravityG(rPx) {
    const ratio = EARTH_RADIUS_PX / Math.max(rPx, EARTH_RADIUS_PX);
    return ratio * ratio;
  }
  function computeAltitudeKm(rPx) {
    return Math.max(0, Math.round((rPx - EARTH_RADIUS_PX) * KM_PER_PX));
  }
  var TARGET_PRISM1_DEG = 22;
  var TARGET_PRISM2_DEG = -22;
  function evaluatePrismOptics(p1Deg, p2Deg) {
    const err1 = Math.abs(p1Deg - TARGET_PRISM1_DEG);
    const err2 = Math.abs(p2Deg - TARGET_PRISM2_DEG);
    const splitQuality = Math.max(0, Math.min(1, 1 - Math.max(0, err1 - 3) / 28));
    const align2 = Math.max(0, Math.min(1, 1 - Math.max(0, err2 - 3) / 28));
    const recombineQuality = splitQuality * align2;
    const solved = splitQuality >= 0.88 && recombineQuality >= 0.85;
    return {
      prism1AngleDeg: p1Deg,
      prism2AngleDeg: p2Deg,
      splitQuality,
      recombineQuality,
      solved
    };
  }

  // src/scenes/ObservatoryScene.ts
  var SPECTRUM_COLORS = [
    16730955,
    // Red
    16749622,
    // Orange
    16769357,
    // Yellow
    4906624,
    // Green
    3718648,
    // Cyan
    6333946,
    // Blue
    12616956
    // Violet
  ];
  var ObservatoryScene = class extends import_phaser.default.Scene {
    eventsBus;
    // Background & Celestial objects
    bgSprite;
    earthContainer;
    earthSprite;
    cannonSprite;
    moonSprite;
    orbitGfx;
    windGfx;
    fxGfx;
    // Prism Lab objects
    prismContainer;
    prismGfx;
    prism1Sprite;
    prism2Sprite;
    draggingPrism = null;
    dragStartY = 0;
    dragStartAngle = 0;
    // Simulation state
    mode = "cannon";
    velocityKms = 4.5;
    angleDeg = 0;
    windEnabled = true;
    prism1AngleDeg = 0;
    prism2AngleDeg = 0;
    prismSolved = false;
    simPaused = false;
    playing = false;
    projectiles = [];
    nextProjectileId = 1;
    moonAngle = -0.55;
    moonOrbitRadius = 272;
    elapsedTime = 0;
    cannonRecoil = 0;
    windWisps = [];
    particles = [];
    shownWindTip = false;
    telemetryTimer = 0;
    gamepadCooldown = 0;
    // Layout center & scale
    centerX = 640;
    centerY = 340;
    worldScale = 1;
    // Bound resize handler for clean teardown
    onResizeBound;
    constructor() {
      super({ key: "ObservatoryScene" });
    }
    init(data) {
      if (data?.eventsBus) {
        this.eventsBus = data.eventsBus;
      } else if (!this.eventsBus) {
        this.eventsBus = new eventemitter3_default();
      }
      this.projectiles = [];
      this.particles = [];
      this.cannonRecoil = 0;
      this.draggingPrism = null;
      this.telemetryTimer = 0;
      this.velocityKms = 4.5;
      this.angleDeg = 0;
      this.prism1AngleDeg = 0;
      this.prism2AngleDeg = 0;
    }
    preload() {
      this.load.image("celestial_bg", "assets/backgrounds/celestial_chart.png");
      this.load.image("earth_globe", "assets/sprites/earth_globe.png");
      this.load.image("brass_cannon", "assets/sprites/brass_cannon.png");
      this.load.image("moon_globe", "assets/sprites/moon_globe.png");
      this.load.image("glass_prism", "assets/sprites/glass_prism.png");
    }
    create() {
      this.bgSprite = this.add.image(0, 0, "celestial_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.earthContainer = this.add.container(0, 0).setDepth(5);
      this.orbitGfx = this.add.graphics();
      this.windGfx = this.add.graphics();
      this.fxGfx = this.add.graphics();
      const earthScale = EARTH_RADIUS_PX / 217;
      this.earthSprite = this.add.image(0, 0, "earth_globe").setOrigin(0.5, 294 / 512).setScale(earthScale);
      this.cannonSprite = this.add.image(-2, -LAUNCH_RADIUS_PX - 2, "brass_cannon").setOrigin(0.45, 0.76).setScale(0.24);
      this.moonSprite = this.add.image(this.moonOrbitRadius, 0, "moon_globe").setOrigin(0.5, 0.5).setScale(0.21);
      this.earthContainer.add([
        this.orbitGfx,
        this.windGfx,
        this.earthSprite,
        this.cannonSprite,
        this.moonSprite,
        this.fxGfx
      ]);
      this.prismContainer = this.add.container(0, 0).setDepth(6).setVisible(false);
      this.prismGfx = this.add.graphics();
      this.prism1Sprite = this.add.image(-140, 0, "glass_prism").setOrigin(0.5, 0.55).setScale(0.48).setInteractive({ useHandCursor: true });
      this.prism2Sprite = this.add.image(135, 16, "glass_prism").setOrigin(0.5, 0.55).setScale(0.48).setAngle(180).setInteractive({ useHandCursor: true });
      this.prismContainer.add([this.prismGfx, this.prism1Sprite, this.prism2Sprite]);
      this.prism1Sprite.on("pointerdown", (pointer) => {
        this.draggingPrism = 1;
        this.dragStartY = pointer.y;
        this.dragStartAngle = this.prism1AngleDeg;
      });
      this.prism2Sprite.on("pointerdown", (pointer) => {
        this.draggingPrism = 2;
        this.dragStartY = pointer.y;
        this.dragStartAngle = this.prism2AngleDeg;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.draggingPrism || !pointer.isDown) return;
        const deltaDeg = Math.round((this.dragStartY - pointer.y) * 0.4);
        const nextAngle = import_phaser.default.Math.Clamp(this.dragStartAngle + deltaDeg, -45, 45);
        if (this.draggingPrism === 1) {
          this.setPrismAngles(nextAngle, this.prism2AngleDeg, true);
        } else {
          this.setPrismAngles(this.prism1AngleDeg, nextAngle, true);
        }
      });
      this.input.on("pointerup", () => {
        this.draggingPrism = null;
      });
      this.initWindWisps();
      this.applyLayout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.eventsBus.emit("scene:ready");
    }
    initWindWisps() {
      this.windWisps = [];
      for (let z = 0; z < WIND_SHEAR_ZONES.length; z++) {
        const zone = WIND_SHEAR_ZONES[z];
        const span = zone.endAngle - zone.startAngle;
        for (let i = 0; i < 24; i++) {
          this.windWisps.push({
            zoneIdx: z,
            angle: zone.startAngle + Math.random() * span,
            radius: WIND_INNER_R + 3 + Math.random() * (WIND_OUTER_R - WIND_INNER_R - 6),
            speed: (0.28 + Math.random() * 0.34) * zone.direction,
            length: 0.12 + Math.random() * 0.16,
            alpha: 0.25 + Math.random() * 0.45,
            phase: Math.random() * Math.PI * 2
          });
        }
      }
    }
    applyLayout(width, height) {
      if (!this.bgSprite || !this.earthContainer) return;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgSprite.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const isNarrow = width < 720;
      const isShort = height < 440;
      const topReserve = isShort ? 52 : 76;
      const bottomReserve = isShort ? 105 : isNarrow ? 168 : 146;
      const availH = Math.max(180, height - topReserve - bottomReserve);
      const availW = Math.max(240, width - 24);
      this.centerX = width * 0.5;
      this.centerY = topReserve + availH * 0.5;
      const desiredDiameter = 660;
      this.worldScale = import_phaser.default.Math.Clamp(
        Math.min(availW / desiredDiameter, availH / desiredDiameter),
        0.42,
        1.25
      );
      this.earthContainer.setPosition(this.centerX, this.centerY).setScale(this.worldScale);
      const prismScale = import_phaser.default.Math.Clamp(
        Math.min(availW / 660, availH / 340),
        0.48,
        1.3
      );
      this.prismContainer.setPosition(this.centerX, this.centerY).setScale(prismScale);
    }
    setLabMode(mode) {
      this.mode = mode;
      this.earthContainer.setVisible(mode === "cannon");
      this.prismContainer.setVisible(mode === "prism");
      this.eventsBus.emit("mode:changed", mode);
      if (mode === "prism") {
        this.emitPrismState();
      }
    }
    setVelocityKms(kms) {
      this.velocityKms = Math.round(import_phaser.default.Math.Clamp(kms, 2, 14) * 10) / 10;
    }
    setAngleDeg(deg) {
      this.angleDeg = Math.round(import_phaser.default.Math.Clamp(deg, -5, 20));
    }
    setWindEnabled(enabled) {
      this.windEnabled = enabled;
    }
    setPrismAngles(p1, p2, emitUiSync = false) {
      this.prism1AngleDeg = Math.round(import_phaser.default.Math.Clamp(p1, -45, 45));
      this.prism2AngleDeg = Math.round(import_phaser.default.Math.Clamp(p2, -45, 45));
      this.prism1Sprite.setAngle(this.prism1AngleDeg);
      this.prism2Sprite.setAngle(180 + this.prism2AngleDeg);
      this.emitPrismState(emitUiSync);
    }
    emitPrismState(syncSliders = false) {
      const snap = evaluatePrismOptics(this.prism1AngleDeg, this.prism2AngleDeg);
      const newlySolved = snap.solved && !this.prismSolved;
      if (snap.solved) {
        this.prismSolved = true;
      }
      this.eventsBus.emit("prism:update", { snap, syncSliders, newlySolved });
    }
    fireCannon() {
      if (this.mode !== "cannon") {
        this.setLabMode("cannon");
      }
      if (this.projectiles.length >= 4) {
        this.projectiles.shift();
      }
      const proj = createProjectile(this.nextProjectileId++, this.velocityKms, this.angleDeg);
      this.projectiles.push(proj);
      this.cannonRecoil = 1;
      const muzzleX = 18;
      const muzzleY = -LAUNCH_RADIUS_PX - 4;
      for (let i = 0; i < 14; i++) {
        const spread = (Math.random() - 0.5) * 0.9 - this.angleDeg * Math.PI / 180;
        const spd = 25 + Math.random() * 85;
        this.particles.push({
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(spread) * spd,
          vy: Math.sin(spread) * spd,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.35,
          size: 2.5 + Math.random() * 4.5,
          color: i < 5 ? 16769154 : 16050369
        });
      }
      this.eventsBus.emit("cannon:fired", {
        velocityKms: this.velocityKms,
        angleDeg: this.angleDeg
      });
    }
    clearProjectiles() {
      this.projectiles = [];
      this.emitTelemetry();
    }
    getLatestOrbitalState() {
      if (this.projectiles.length === 0) return "ready";
      return this.projectiles[this.projectiles.length - 1].classification;
    }
    getActiveProjectilePosition() {
      const latest = this.projectiles[this.projectiles.length - 1];
      if (!latest) return { x: 0, y: -LAUNCH_RADIUS_PX };
      return { x: Math.round(latest.x), y: Math.round(latest.y) };
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    /**
     * Deterministic simulation step (called both by Phaser update and window.game.sim).
     */
    stepSimulation(dt) {
      this.elapsedTime += dt;
      if (this.playing && !this.simPaused) {
        this.pollGamepad(dt);
      }
      this.moonAngle += dt * 0.16;
      const mx = Math.cos(this.moonAngle) * this.moonOrbitRadius;
      const my = Math.sin(this.moonAngle) * this.moonOrbitRadius;
      this.moonSprite.setPosition(mx, my);
      this.cannonRecoil = Math.max(0, this.cannonRecoil - dt * 4.5);
      this.cannonSprite.setPosition(-2 - this.cannonRecoil * 7, -LAUNCH_RADIUS_PX - 2);
      this.cannonSprite.setAngle(-this.angleDeg);
      for (const w of this.windWisps) {
        const zone = WIND_SHEAR_ZONES[w.zoneIdx];
        w.angle += w.speed * dt;
        if (zone.direction > 0 && w.angle > zone.endAngle) {
          w.angle = zone.startAngle;
        } else if (zone.direction < 0 && w.angle < zone.startAngle) {
          w.angle = zone.endAngle;
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          this.particles.splice(i, 1);
        } else {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vx *= 0.96;
          pt.vy *= 0.96;
        }
      }
      if (!this.simPaused) {
        for (const proj of this.projectiles) {
          if (!proj.active) continue;
          const res = stepProjectile(proj, dt, this.windEnabled);
          if (res.enteredWindNow) {
            this.eventsBus.emit("projectile:wind", { showTip: !this.shownWindTip });
            this.shownWindTip = true;
          }
          if (proj.inWindShear && Math.random() < 0.45) {
            this.particles.push({
              x: proj.x,
              y: proj.y,
              vx: -proj.vx * 0.15 + (Math.random() - 0.5) * 20,
              vy: -proj.vy * 0.15 + (Math.random() - 0.5) * 20,
              life: 0,
              maxLife: 0.35,
              size: 2.2,
              color: 6220500
            });
          }
          if (res.crashedNow) {
            for (let k = 0; k < 12; k++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 20 + Math.random() * 55;
              this.particles.push({
                x: proj.x,
                y: proj.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 0,
                maxLife: 0.42,
                size: 2.5 + Math.random() * 2.5,
                color: 16498468
              });
            }
            this.eventsBus.emit("projectile:impact");
          }
          if (res.newlyClassified) {
            this.eventsBus.emit("orbital:classified", {
              classification: res.newlyClassified,
              projectile: proj
            });
          }
        }
      }
      if (this.mode === "cannon") {
        this.drawOrbitalScene(mx, my);
      } else {
        this.drawPrismScene();
      }
      this.telemetryTimer += dt;
      if (this.telemetryTimer >= 0.08) {
        this.telemetryTimer = 0;
        this.emitTelemetry();
      }
    }
    pollGamepad(dt) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const axX = Math.abs(pad.axes[0] || 0) > 0.25 ? pad.axes[0] : 0;
      const axY = Math.abs(pad.axes[1] || 0) > 0.25 ? pad.axes[1] : 0;
      if (this.mode === "cannon") {
        if (axY !== 0) {
          this.setVelocityKms(this.velocityKms - axY * dt * 3.5);
          this.eventsBus.emit("controls:sync");
        }
        if (axX !== 0) {
          this.setAngleDeg(this.angleDeg + axX * dt * 15);
          this.eventsBus.emit("controls:sync");
        }
        if (pad.buttons[0]?.pressed && this.gamepadCooldown <= 0) {
          this.gamepadCooldown = 0.4;
          this.fireCannon();
        }
      } else {
        if (axX !== 0 || axY !== 0) {
          this.setPrismAngles(
            this.prism1AngleDeg + axX * dt * 35,
            this.prism2AngleDeg - axY * dt * 35,
            true
          );
        }
      }
    }
    emitTelemetry() {
      const latest = this.projectiles[this.projectiles.length - 1];
      let snap;
      if (!latest) {
        snap = {
          speedKms: 0,
          altitudeKm: computeAltitudeKm(LAUNCH_RADIUS_PX),
          gravityG: computeGravityG(LAUNCH_RADIUS_PX),
          orbitsCompleted: 0,
          state: "ready",
          inWindShear: false,
          activeProjectiles: 0
        };
      } else {
        const r = Math.hypot(latest.x, latest.y);
        const speed = latest.active ? Math.hypot(latest.vx, latest.vy) * KMS_PER_SIM : 0;
        snap = {
          speedKms: speed,
          altitudeKm: computeAltitudeKm(r),
          gravityG: computeGravityG(r),
          orbitsCompleted: latest.orbitsCompleted,
          state: latest.classification,
          inWindShear: latest.inWindShear,
          activeProjectiles: this.projectiles.filter((p) => p.active).length
        };
      }
      this.eventsBus.emit("telemetry:update", snap);
    }
    drawOrbitalScene(mx, my) {
      const g = this.orbitGfx;
      const wg = this.windGfx;
      const fx = this.fxGfx;
      g.clear();
      wg.clear();
      fx.clear();
      g.lineStyle(1.4, 6220500, 0.16);
      g.strokeCircle(0, 0, EARTH_RADIUS_PX + 28);
      g.lineStyle(1.4, 15120476, 0.24);
      const moonSegs = 72;
      for (let i = 0; i < moonSegs; i += 2) {
        const a0 = i / moonSegs * Math.PI * 2;
        const a1 = (i + 1) / moonSegs * Math.PI * 2;
        g.beginPath();
        g.arc(0, 0, this.moonOrbitRadius, a0, a1);
        g.strokePath();
      }
      g.lineStyle(1.5, 15120476, 0.22);
      g.lineBetween(0, 0, mx, my);
      if (this.windEnabled) {
        for (const zone of WIND_SHEAR_ZONES) {
          wg.lineStyle(WIND_OUTER_R - WIND_INNER_R, 6220500, 0.085);
          wg.beginPath();
          wg.arc(0, 0, (WIND_INNER_R + WIND_OUTER_R) * 0.5, zone.startAngle, zone.endAngle);
          wg.strokePath();
          wg.lineStyle(1, 6220500, 0.25);
          wg.beginPath();
          wg.arc(0, 0, WIND_OUTER_R, zone.startAngle, zone.endAngle);
          wg.strokePath();
        }
        for (const w of this.windWisps) {
          const wobble = Math.sin(this.elapsedTime * 3.5 + w.phase) * 2.2;
          const r = w.radius + wobble;
          const aStart = w.angle;
          const aEnd = w.angle + w.length * (w.speed > 0 ? 1 : -1);
          wg.lineStyle(1.8, 11006928, w.alpha);
          wg.beginPath();
          wg.arc(0, 0, r, Math.min(aStart, aEnd), Math.max(aStart, aEnd));
          wg.strokePath();
          wg.fillStyle(16050369, w.alpha * 0.9);
          wg.fillCircle(Math.cos(aEnd) * r, Math.sin(aEnd) * r, 1.5);
        }
      }
      const arcPts = predictShortArc(this.velocityKms, this.angleDeg, this.windEnabled, 24);
      for (let i = 1; i < arcPts.length; i++) {
        const alpha = (1 - i / arcPts.length) * 0.65;
        fx.fillStyle(16769162, alpha);
        fx.fillCircle(arcPts[i].x, arcPts[i].y, 2.2);
      }
      for (const p of this.projectiles) {
        const color = this.colorForState(p.classification);
        const pts = p.trail;
        if (pts.length > 1) {
          fx.lineStyle(5, color, p.active ? 0.24 : 0.12);
          fx.beginPath();
          fx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) {
            fx.lineTo(pts[i].x, pts[i].y);
          }
          fx.strokePath();
          fx.lineStyle(2.2, color, p.active ? 0.92 : 0.48);
          fx.beginPath();
          fx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) {
            fx.lineTo(pts[i].x, pts[i].y);
          }
          fx.strokePath();
        }
        if (p.active) {
          fx.lineStyle(1.3, 6220500, 0.34);
          fx.lineBetween(p.x, p.y, 0, 0);
          fx.fillStyle(color, 0.3);
          fx.fillCircle(p.x, p.y, 11);
          fx.fillStyle(16769162, 1);
          fx.fillCircle(p.x, p.y, 5.5);
          fx.lineStyle(1.5, 725803, 0.9);
          fx.strokeCircle(p.x, p.y, 5.5);
        } else if (p.crashed) {
          fx.fillStyle(16498468, 0.85);
          fx.fillCircle(p.x, p.y, 4);
        }
      }
      for (const pt of this.particles) {
        const a = 1 - pt.life / pt.maxLife;
        fx.fillStyle(pt.color, a);
        fx.fillCircle(pt.x, pt.y, pt.size * a);
      }
    }
    drawPrismScene() {
      const g = this.prismGfx;
      g.clear();
      const snap = evaluatePrismOptics(this.prism1AngleDeg, this.prism2AngleDeg);
      const p1x = -140;
      const p1y = 0;
      const p2x = 135;
      const p2y = 16;
      g.lineStyle(1.5, 15120476, 0.35);
      g.strokeRoundedRect(-295, -135, 590, 270, 14);
      g.fillStyle(1977940, 0.95);
      g.fillRoundedRect(-290, -45, 22, 90, 4);
      g.lineStyle(2, 15120476, 0.85);
      g.strokeRoundedRect(-290, -45, 22, 90, 4);
      g.fillStyle(16775126, 0.95);
      g.fillRect(-272, -6, 8, 12);
      g.lineStyle(12, 16775388, 0.22);
      g.lineBetween(-268, 0, p1x - 16, p1y);
      g.lineStyle(5, 16777215, 0.95);
      g.lineBetween(-268, 0, p1x - 16, p1y);
      const baseTilt = (this.prism1AngleDeg - 22) * Math.PI / 180;
      const spreadFactor = 0.022 + snap.splitQuality * 0.036;
      const rayHitsPrism2 = snap.splitQuality > 0.35;
      const p2ImpactY = [];
      for (let i = 0; i < SPECTRUM_COLORS.length; i++) {
        const norm = (i - 3) / 3;
        const angle = 0.055 + baseTilt * 0.72 + norm * spreadFactor * 2.15;
        const dist = rayHitsPrism2 ? p2x - p1x - 16 : 340;
        const endX = p1x + 12 + Math.cos(angle) * dist;
        const endY = p1y + Math.sin(angle) * dist;
        p2ImpactY.push(endY);
        const col = SPECTRUM_COLORS[i];
        const beamAlpha = 0.35 + snap.splitQuality * 0.65;
        g.lineStyle(7, col, beamAlpha * 0.28);
        g.lineBetween(p1x + 10, p1y, endX, endY);
        g.lineStyle(2.6, col, beamAlpha);
        g.lineBetween(p1x + 10, p1y, endX, endY);
      }
      const targetX = 274;
      const targetY = 16;
      g.fillStyle(1451335, 0.92);
      g.fillRoundedRect(targetX - 8, -50, 18, 132, 6);
      g.lineStyle(2, snap.solved ? 6220500 : 15120476, 0.9);
      g.strokeRoundedRect(targetX - 8, -50, 18, 132, 6);
      if (rayHitsPrism2) {
        const p2Err = (this.prism2AngleDeg + 22) * Math.PI / 180;
        if (snap.recombineQuality > 0.72) {
          const outY = targetY + Math.sin(p2Err) * 90;
          g.lineStyle(18, 16777215, 0.22 * snap.recombineQuality);
          g.lineBetween(p2x + 14, p2y, targetX - 6, outY);
          g.lineStyle(6.5, 16776688, 0.96);
          g.lineBetween(p2x + 14, p2y, targetX - 6, outY);
          if (snap.solved) {
            const pulse = 14 + Math.sin(this.elapsedTime * 5) * 3;
            g.fillStyle(16777215, 0.35);
            g.fillCircle(targetX - 6, outY, pulse);
            g.fillStyle(6220500, 0.85);
            g.fillCircle(targetX - 6, outY, 5.5);
          }
        } else {
          for (let i = 0; i < SPECTRUM_COLORS.length; i++) {
            const norm = (i - 3) / 3;
            const outAngle = p2Err * 0.95 + norm * (1 - snap.recombineQuality) * 0.35;
            const sy = import_phaser.default.Math.Clamp(p2ImpactY[i], p2y - 38, p2y + 38);
            const ex = targetX - 6;
            const ey = sy + Math.sin(outAngle) * (ex - p2x);
            g.lineStyle(2.2, SPECTRUM_COLORS[i], 0.78);
            g.lineBetween(p2x + 12, sy, ex, ey);
          }
        }
      }
    }
    colorForState(state) {
      switch (state) {
        case "circular":
          return 6220500;
        case "elliptical":
          return 12616956;
        case "escape":
          return 8843180;
        default:
          return 16498468;
      }
    }
  };

  // src/storage.ts
  var SAVE_KEY = "ugf_progress_v1";
  var VALID_DISCOVERIES = /* @__PURE__ */ new Set([
    "suborbital",
    "circular",
    "elliptical",
    "escape",
    "prism"
  ]);
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    discoveries: [],
    tutorialSkipped: false,
    shotsFired: 0,
    windEnabled: true
  };
  async function loadProgress() {
    try {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_SAVE, discoveries: [] };
      }
      const discoveries = Array.isArray(raw.discoveries) ? raw.discoveries.filter((d) => VALID_DISCOVERIES.has(d)) : [];
      return {
        schemaVersion: 1,
        score: Number.isFinite(raw.score) ? Math.max(0, Number(raw.score)) : 0,
        discoveries: Array.from(new Set(discoveries)),
        tutorialSkipped: Boolean(raw.tutorialSkipped),
        shotsFired: Number.isFinite(raw.shotsFired) ? Math.max(0, Number(raw.shotsFired)) : 0,
        windEnabled: typeof raw.windEnabled === "boolean" ? raw.windEnabled : true
      };
    } catch {
      return { ...DEFAULT_SAVE, discoveries: [] };
    }
  }
  async function persistProgress(data) {
    try {
      await saveState(SAVE_KEY, data);
    } catch {
    }
  }
  function bindAutoSave(getSnapshot) {
    try {
      return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
        intervalMs: 12e3
      });
    } catch {
      return () => {
      };
    }
  }

  // src/content.ts
  var TUTORIAL_STEPS = [
    {
      id: 1,
      labMode: "cannon",
      highlightElementId: "btn-fire",
      textDesktop: "Step 1: Press Space or click Fire Cannon at 4.5 km/s to watch gravity pull the cannonball back to Earth.",
      textTouch: "Step 1: Tap Fire Cannon at 4.5 km/s to watch gravity pull the cannonball back to Earth.",
      goalDiscovery: "suborbital"
    },
    {
      id: 2,
      labMode: "cannon",
      highlightElementId: "wrap-velocity",
      textDesktop: "Step 2: Raise Launch Velocity near 7.9 km/s (Up/Down or slider) and fire to reach a Circular Orbit!",
      textTouch: "Step 2: Slide Launch Velocity near 7.9 km/s and tap Fire Cannon to reach a Circular Orbit!",
      goalDiscovery: "circular"
    },
    {
      id: 3,
      labMode: "cannon",
      highlightElementId: "wrap-velocity",
      textDesktop: "Step 3: Increase velocity to ~9.5 km/s and fire to stretch the path into an Elliptical Orbit.",
      textTouch: "Step 3: Slide velocity to ~9.5 km/s and tap Fire Cannon to stretch an Elliptical Orbit.",
      goalDiscovery: "elliptical"
    },
    {
      id: 4,
      labMode: "cannon",
      highlightElementId: "wrap-velocity",
      textDesktop: "Step 4: Push velocity past 11.2 km/s and fire to reach Escape Velocity and leave Earth behind!",
      textTouch: "Step 4: Slide velocity past 11.2 km/s and tap Fire Cannon to reach Escape Velocity!",
      goalDiscovery: "escape"
    },
    {
      id: 5,
      labMode: "prism",
      highlightElementId: "tab-prism",
      textDesktop: "Step 5: Open Prism Lab and rotate both prisms to split white sunlight into a rainbow, then recombine it!",
      textTouch: "Step 5: Tap Prism Lab and rotate both prisms to split white sunlight and recombine the rainbow!",
      goalDiscovery: "prism"
    }
  ];
  var DISCOVERY_DIALOGUES = {
    suborbital: {
      tag: "Experiment 1 \u2014 Falling Short",
      title: "The Falling Apple & The Cannonball",
      text: "Your cannonball curved forward and fell back to Earth\u2014just like an apple dropping from a tree! Notice how the upper-atmosphere wind shear gently brushed against it on the way down.",
      termLabel: "Sub-Orbital Trajectory",
      termDefinition: "A curved path where an object moves forward too slowly to stay in space, so gravity pulls it back to Earth\u2019s surface.",
      unlockedJournalId: "suborbital"
    },
    circular: {
      tag: "Milestone Unlocked \u2014 Circular Orbit!",
      title: "Falling Around the Earth!",
      text: "Magnificent! At about 7.9 km/s, the cannonball falls toward Earth at the exact same rate that Earth\u2019s round surface curves away beneath it. It is endlessly falling\u2014and endlessly missing!",
      termLabel: "Orbital Velocity (~7.9 km/s near Earth)",
      termDefinition: "The sideways speed needed for gravity\u2019s pull to bend a straight path into a smooth, repeating circle around a planet.",
      unlockedJournalId: "circular"
    },
    elliptical: {
      tag: "Milestone Unlocked \u2014 Elliptical Orbit!",
      title: "Stretched Circles of the Heavens",
      text: "By launching faster than circular speed, your cannonball climbs high into space where gravity weakens (1/r\xB2), slows down at its farthest point, then swings back fast near Earth!",
      termLabel: "Elliptical Orbit",
      termDefinition: "An oval-shaped orbit where an object speeds up when close to the planet and slows down when far away.",
      unlockedJournalId: "elliptical"
    },
    escape: {
      tag: "Milestone Unlocked \u2014 Escape Velocity!",
      title: "Breaking Free of Gravity\u2019s Well",
      text: "Past 11.2 km/s, Earth\u2019s gravity weakens faster than it can pull the cannonball back. Real deep-space probes like Voyager use this exact threshold to journey to other planets!",
      termLabel: "Escape Velocity (~11.2 km/s from Earth)",
      termDefinition: "The minimum launch speed needed to coast away from a planet\u2019s gravitational pull forever without falling back.",
      unlockedJournalId: "escape"
    },
    prism: {
      tag: "Optics Discovery \u2014 Twin Prisms Mastered!",
      title: "White Light Holds Every Color",
      text: "You split pure sunlight into a glowing rainbow with Prism 1, then recombined those colors back into white light with Prism 2! That proves glass does not dye light\u2014white sunlight already contains the whole spectrum.",
      termLabel: "Refraction & Dispersion",
      termDefinition: "Light bends (refracts) when entering glass. Each color bends at a slightly different angle, spreading white light into a rainbow (dispersion).",
      unlockedJournalId: "prism"
    }
  };
  var WIND_SHEAR_DIALOGUE = {
    tag: "Atmospheric Notice",
    title: "Wind Shear & Atmospheric Drag",
    text: "Watch the swirling dust wisps around Earth\u2019s rim! Those glowing bands mark upper-atmosphere wind shear. When a low projectile grazes them, air resistance steals speed and pulls its orbit lower\u2014just like real satellites need to orbit above Earth\u2019s air.",
    termLabel: "Atmospheric Drag",
    termDefinition: "Friction caused by air molecules pushing against a moving object, slowing it down and lowering its orbit."
  };
  var JOURNAL_ENTRIES = [
    {
      id: "suborbital",
      number: 1,
      title: "One Law for Earth and Sky",
      date: "Principia, Book III (1687)",
      unlockHint: "Fire the mountaintop cannon at a low speed (< 7 km/s) to observe a sub-orbital arc.",
      body: "Before Isaac Newton, scholars believed Earthly objects fell downward while heavenly bodies like the Moon moved in separate, magical circles. Newton imagined a cannon atop a mountain higher than the atmosphere: fire softly, and the ball drops like an apple; fire faster, and the arc stretches farther around the curved Earth.",
      mathNote: "Universal Gravity: F = G \xD7 (m\u2081 \xD7 m\u2082) / r\xB2 \u2014 Every mass attracts every other mass, weakening with the square of distance r."
    },
    {
      id: "circular",
      number: 2,
      title: "Newton\u2019s Real Moon Calculation",
      date: "Woolsthorpe Notebook (1666\u20131687)",
      unlockHint: "Achieve a stable Circular Orbit (~7.9 km/s) all the way around Earth.",
      body: "To prove the same gravity holds the Moon, Newton compared a falling apple to the Moon\u2019s orbit. The Moon sits 60 Earth-radii away. By the inverse-square law, Earth\u2019s pull there should be 60\xB2 = 3,600 times weaker. Sure enough, while an apple falls 4.9 meters in 1 second, the Moon curves toward Earth by 4.9 m \xF7 3,600 = 1.36 millimeters per second\u2014a perfect match!",
      mathNote: "Near-Earth Circular Speed: v = \u221A(GM / r) \u2248 7.91 km/s (over 17,600 mph!)."
    },
    {
      id: "elliptical",
      number: 3,
      title: "Why Planets Travel in Ellipses",
      date: "Principia, Book I (1687)",
      unlockHint: "Launch between ~8.8 and 10.6 km/s to complete a stretched Elliptical Orbit.",
      body: "Johannes Kepler had discovered that planets trace ovals (ellipses) around the Sun, moving faster when close and slower when far. Newton used his new calculus and inverse-square gravity law to mathematically prove that ANY inverse-square force naturally produces elliptical orbits!",
      mathNote: "At high altitude (apogee), r is larger so gravity is weaker and speed drops; at low altitude (perigee), speed peaks again."
    },
    {
      id: "escape",
      number: 4,
      title: "Escaping Earth\u2019s Gravity Well",
      date: "Celestial Mechanics & Modern Spaceflight",
      unlockHint: "Fire at 11.2 km/s or faster so the projectile breaks free into deep space.",
      body: "Because gravity fades as 1/r\xB2, there is a finite speed where a projectile\u2019s forward energy equals the total pull of Earth all the way to infinity. Today, mission engineers use this exact equation to send rovers to Mars and telescopes past the Moon.",
      mathNote: "Escape Velocity: v_escape = \u221A(2GM / r) = \u221A2 \xD7 v_circular \u2248 11.19 km/s."
    },
    {
      id: "prism",
      number: 5,
      title: "The Crucial Prism Experiment",
      date: "Opticks (1672 / 1704)",
      unlockHint: "Visit the Prism Lab and align both glass prisms to split and recombine white sunlight.",
      body: "Before publishing Principia, Newton darkened his room, let a thin beam of sunlight through a shutter, and passed it through two glass prisms. The first split white light into a rainbow; the second recombined the rainbow back into pure white light\u2014proving colors belong to light itself, not the glass.",
      mathNote: "Shorter wavelengths (violet ~400 nm) bend more sharply in glass than longer wavelengths (red ~700 nm)."
    }
  ];
  var GLOSSARY_TERMS = [
    {
      term: "Universal Gravity (F = Gm\u2081m\u2082/r\xB2)",
      plainMeaning: "An invisible pulling force between any two objects with mass. Bigger mass means stronger pull; greater distance means rapidly weaker pull.",
      example: "Doubling your distance from Earth\u2019s center cuts gravity\u2019s pull to one-fourth (1/2\xB2 = 1/4)."
    },
    {
      term: "Orbital Velocity",
      plainMeaning: "The sideways speed needed to continuously fall around a planet without hitting it.",
      example: "The International Space Station races sideways at ~7.7 km/s so it stays in orbit."
    },
    {
      term: "Elliptical Orbit",
      plainMeaning: "A stretched oval path around a planet or star.",
      example: "Comets and many weather satellites follow elliptical orbits, swinging close and then far away."
    },
    {
      term: "Escape Velocity",
      plainMeaning: "The launch speed required to break completely free of a planet\u2019s gravity without needing extra rocket fuel.",
      example: "From Earth\u2019s surface, escape velocity is about 11.2 km/s (about 25,000 mph)."
    },
    {
      term: "Wind Shear & Atmospheric Drag",
      plainMeaning: "Bands of moving air in the upper atmosphere that push on fast-moving objects and slow them down through friction.",
      example: "Rockets climb above the thickest air first so drag does not slow them out of orbit."
    },
    {
      term: "Refraction & Dispersion",
      plainMeaning: "The bending of light as it passes from air into glass. Because each color bends slightly differently, white sunlight fans out into a rainbow.",
      example: "Raindrops act like tiny prisms in the sky to create natural rainbows."
    }
  ];

  // src/ui.ts
  var HudController = class {
    eventsBus;
    isTouchDevice;
    journalTab = "entries";
    unlockedDiscoveries = /* @__PURE__ */ new Set();
    tutorialSkipped = false;
    activeDialogue = null;
    dialogueQueue = [];
    currentHighlightEl = null;
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    bottomDock = document.getElementById("bottom-dock");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepTag = document.getElementById("tut-step-tag");
    tutText = document.getElementById("tut-text");
    panelCannon = document.getElementById("panel-cannon");
    panelPrism = document.getElementById("panel-prism");
    tabCannon = document.getElementById("tab-cannon");
    tabPrism = document.getElementById("tab-prism");
    hudScore = document.getElementById("hud-score");
    btnJournal = document.getElementById("btn-journal");
    btnMute = document.getElementById("btn-mute");
    btnWind = document.getElementById("btn-wind");
    sliderVelocity = document.getElementById("slider-velocity");
    valVelocity = document.getElementById("val-velocity");
    sliderAngle = document.getElementById("slider-angle");
    valAngle = document.getElementById("val-angle");
    teleSpeed = document.getElementById("tele-speed");
    teleAlt = document.getElementById("tele-alt");
    teleGrav = document.getElementById("tele-grav");
    teleOrbits = document.getElementById("tele-orbits");
    teleState = document.getElementById("tele-state");
    sliderPrism1 = document.getElementById("slider-prism1");
    valPrism1 = document.getElementById("val-prism1");
    sliderPrism2 = document.getElementById("slider-prism2");
    valPrism2 = document.getElementById("val-prism2");
    meterSplit = document.getElementById("meter-split");
    meterRecombine = document.getElementById("meter-recombine");
    prismStatus = document.getElementById("prism-status");
    dialogueModal = document.getElementById("dialogue-modal");
    dlgTag = document.getElementById("dlg-tag");
    dlgTitle = document.getElementById("dlg-title");
    dlgText = document.getElementById("dlg-text");
    dlgTerm = document.getElementById("dlg-term");
    btnDlgJournal = document.getElementById("btn-dlg-journal");
    btnDlgOk = document.getElementById("btn-dlg-ok");
    journalModal = document.getElementById("journal-modal");
    journalContent = document.getElementById("journal-content");
    jtabEntries = document.getElementById("jtab-entries");
    jtabGlossary = document.getElementById("jtab-glossary");
    constructor(eventsBus) {
      this.eventsBus = eventsBus;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.bindDomEvents();
    }
    bindDomEvents() {
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => {
        this.eventsBus.emit("ui:start");
      });
      this.tabCannon.addEventListener("click", () => {
        this.eventsBus.emit("ui:mode", "cannon");
      });
      this.tabPrism.addEventListener("click", () => {
        this.eventsBus.emit("ui:mode", "prism");
      });
      this.btnJournal.addEventListener("click", () => this.openJournal("entries"));
      this.btnMute.addEventListener("click", () => this.eventsBus.emit("ui:mute"));
      document.getElementById("btn-skip-tut").addEventListener("click", () => {
        this.tutorialSkipped = true;
        this.updateTutorialUI();
        this.eventsBus.emit("ui:tutorial-skipped");
      });
      this.sliderVelocity.addEventListener("input", () => {
        const v = parseFloat(this.sliderVelocity.value);
        this.valVelocity.textContent = `${v.toFixed(1)} km/s`;
        this.eventsBus.emit("ui:velocity", v);
      });
      document.getElementById("btn-vel-down").addEventListener("click", () => {
        const next = Math.max(2, Math.round((parseFloat(this.sliderVelocity.value) - 0.3) * 10) / 10);
        this.setVelocityDisplay(next);
        this.eventsBus.emit("ui:velocity", next);
      });
      document.getElementById("btn-vel-up").addEventListener("click", () => {
        const next = Math.min(14, Math.round((parseFloat(this.sliderVelocity.value) + 0.3) * 10) / 10);
        this.setVelocityDisplay(next);
        this.eventsBus.emit("ui:velocity", next);
      });
      this.sliderAngle.addEventListener("input", () => {
        const a = parseInt(this.sliderAngle.value, 10);
        this.valAngle.textContent = `${a}\xB0`;
        this.eventsBus.emit("ui:angle", a);
      });
      document.getElementById("btn-ang-down").addEventListener("click", () => {
        const next = Math.max(-5, parseInt(this.sliderAngle.value, 10) - 2);
        this.setAngleDisplay(next);
        this.eventsBus.emit("ui:angle", next);
      });
      document.getElementById("btn-ang-up").addEventListener("click", () => {
        const next = Math.min(20, parseInt(this.sliderAngle.value, 10) + 2);
        this.setAngleDisplay(next);
        this.eventsBus.emit("ui:angle", next);
      });
      document.getElementById("btn-fire").addEventListener("click", () => {
        this.eventsBus.emit("ui:fire");
      });
      this.btnWind.addEventListener("click", () => {
        this.eventsBus.emit("ui:toggle-wind");
      });
      document.getElementById("btn-clear").addEventListener("click", () => {
        this.eventsBus.emit("ui:clear");
      });
      const emitPrisms = () => {
        const p1 = parseInt(this.sliderPrism1.value, 10);
        const p2 = parseInt(this.sliderPrism2.value, 10);
        this.valPrism1.textContent = `${p1}\xB0`;
        this.valPrism2.textContent = `${p2}\xB0`;
        this.eventsBus.emit("ui:prisms", { p1, p2 });
      };
      this.sliderPrism1.addEventListener("input", emitPrisms);
      this.sliderPrism2.addEventListener("input", emitPrisms);
      document.getElementById("btn-p1-down").addEventListener("click", () => {
        this.sliderPrism1.value = String(Math.max(-45, parseInt(this.sliderPrism1.value, 10) - 4));
        emitPrisms();
      });
      document.getElementById("btn-p1-up").addEventListener("click", () => {
        this.sliderPrism1.value = String(Math.min(45, parseInt(this.sliderPrism1.value, 10) + 4));
        emitPrisms();
      });
      document.getElementById("btn-p2-down").addEventListener("click", () => {
        this.sliderPrism2.value = String(Math.max(-45, parseInt(this.sliderPrism2.value, 10) - 4));
        emitPrisms();
      });
      document.getElementById("btn-p2-up").addEventListener("click", () => {
        this.sliderPrism2.value = String(Math.min(45, parseInt(this.sliderPrism2.value, 10) + 4));
        emitPrisms();
      });
      document.getElementById("btn-prism-reset").addEventListener("click", () => {
        this.sliderPrism1.value = "0";
        this.sliderPrism2.value = "0";
        emitPrisms();
      });
      this.btnDlgOk.addEventListener("click", () => this.dismissDialogue());
      this.btnDlgJournal.addEventListener("click", () => {
        this.dismissDialogue();
        this.openJournal("entries");
      });
      document.getElementById("btn-journal-close").addEventListener("click", () => {
        this.closeJournal();
      });
      this.jtabEntries.addEventListener("click", () => {
        this.journalTab = "entries";
        this.renderJournalContent();
      });
      this.jtabGlossary.addEventListener("click", () => {
        this.journalTab = "glossary";
        this.renderJournalContent();
      });
    }
    showGameplayHud() {
      this.titleOverlay.classList.add("hidden");
      this.topBar.classList.remove("hidden");
      this.bottomDock.classList.remove("hidden");
      this.updateTutorialUI();
    }
    setMode(mode) {
      const isCannon = mode === "cannon";
      this.panelCannon.classList.toggle("hidden", !isCannon);
      this.panelPrism.classList.toggle("hidden", isCannon);
      this.tabCannon.classList.toggle("btn-active", isCannon);
      this.tabPrism.classList.toggle("btn-active", !isCannon);
      this.updateTutorialUI(mode);
    }
    setVelocityDisplay(kms) {
      this.sliderVelocity.value = kms.toFixed(1);
      this.valVelocity.textContent = `${kms.toFixed(1)} km/s`;
    }
    setAngleDisplay(deg) {
      this.sliderAngle.value = String(Math.round(deg));
      this.valAngle.textContent = `${Math.round(deg)}\xB0`;
    }
    setWindDisplay(enabled) {
      this.btnWind.textContent = enabled ? "Wind: On" : "Wind: Off";
      this.btnWind.classList.toggle("btn-active", enabled);
    }
    setMuteDisplay(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    setScoreAndDiscoveries(score, discoveries, skipped) {
      this.hudScore.textContent = String(score);
      this.unlockedDiscoveries = new Set(discoveries);
      this.tutorialSkipped = skipped;
      this.btnJournal.textContent = `Journal (${this.unlockedDiscoveries.size}/5)`;
      this.updateTutorialUI();
    }
    updateTelemetry(snap) {
      this.teleSpeed.textContent = `${snap.speedKms.toFixed(1)} km/s`;
      this.teleAlt.textContent = `${snap.altitudeKm.toLocaleString()} km`;
      this.teleGrav.textContent = `${snap.gravityG.toFixed(2)} g`;
      this.teleOrbits.textContent = String(snap.orbitsCompleted);
      const badge = this.teleState;
      badge.className = "state-badge";
      if (snap.inWindShear && snap.activeProjectiles > 0) {
        badge.textContent = "Wind Shear Drag!";
        badge.classList.add("state-suborbital");
        return;
      }
      const labelMap = {
        ready: { label: "Ready to Fire", cls: "" },
        suborbital: { label: "Sub-Orbital (Falling)", cls: "state-suborbital" },
        circular: { label: "Circular Orbit!", cls: "state-circular" },
        elliptical: { label: "Elliptical Orbit!", cls: "state-elliptical" },
        escape: { label: "Escape Velocity!", cls: "state-escape" }
      };
      const info = labelMap[snap.state];
      badge.textContent = info.label;
      if (info.cls) badge.classList.add(info.cls);
    }
    updatePrismDisplay(snap, syncSliders) {
      if (syncSliders) {
        this.sliderPrism1.value = String(snap.prism1AngleDeg);
        this.sliderPrism2.value = String(snap.prism2AngleDeg);
        this.valPrism1.textContent = `${snap.prism1AngleDeg}\xB0`;
        this.valPrism2.textContent = `${snap.prism2AngleDeg}\xB0`;
      }
      this.meterSplit.style.width = `${Math.round(snap.splitQuality * 100)}%`;
      this.meterRecombine.style.width = `${Math.round(snap.recombineQuality * 100)}%`;
      this.prismStatus.className = "state-badge";
      if (snap.solved) {
        this.prismStatus.textContent = "White Light Recombined!";
        this.prismStatus.classList.add("state-circular");
      } else if (snap.splitQuality >= 0.85) {
        this.prismStatus.textContent = "Rainbow Split \u2014 Align Prism 2";
        this.prismStatus.classList.add("state-elliptical");
      } else {
        this.prismStatus.textContent = "Rotate Prism 1 (~22\xB0)";
      }
    }
    updateTutorialUI(currentMode) {
      if (this.currentHighlightEl) {
        this.currentHighlightEl.classList.remove("tutorial-highlight");
        this.currentHighlightEl = null;
      }
      if (this.tutorialSkipped || !this.titleOverlay.classList.contains("hidden")) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const nextStep = TUTORIAL_STEPS.find((s) => !this.unlockedDiscoveries.has(s.goalDiscovery));
      if (!nextStep) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      this.tutStepTag.textContent = `Step ${nextStep.id}/5`;
      this.tutText.textContent = this.isTouchDevice ? nextStep.textTouch : nextStep.textDesktop;
      let highlightId = nextStep.highlightElementId;
      if (nextStep.id === 5 && currentMode === "prism") {
        highlightId = "wrap-prism1";
      }
      const el = document.getElementById(highlightId);
      if (el) {
        el.classList.add("tutorial-highlight");
        this.currentHighlightEl = el;
      }
    }
    showDiscoveryDialogue(id) {
      const payload = DISCOVERY_DIALOGUES[id];
      if (payload) {
        this.queueDialogue(payload);
      }
    }
    showWindShearDialogue() {
      this.queueDialogue(WIND_SHEAR_DIALOGUE);
    }
    queueDialogue(payload) {
      if (this.activeDialogue) {
        this.dialogueQueue.push(payload);
        return;
      }
      this.activeDialogue = payload;
      this.dlgTag.textContent = payload.tag;
      this.dlgTitle.textContent = payload.title;
      this.dlgText.textContent = payload.text;
      this.dlgTerm.innerHTML = `<strong>${payload.termLabel}:</strong> ${payload.termDefinition}`;
      this.btnDlgJournal.classList.toggle("hidden", !payload.unlockedJournalId);
      this.dialogueModal.classList.remove("hidden");
      this.eventsBus.emit("ui:modal-open", true);
    }
    dismissDialogue() {
      if (!this.activeDialogue) return;
      this.activeDialogue = null;
      this.dialogueModal.classList.add("hidden");
      this.eventsBus.emit("ui:click");
      const next = this.dialogueQueue.shift();
      if (next) {
        this.queueDialogue(next);
      } else {
        this.eventsBus.emit("ui:modal-open", false);
      }
    }
    isModalOpen() {
      return !this.dialogueModal.classList.contains("hidden") || !this.journalModal.classList.contains("hidden");
    }
    openJournal(tab = "entries") {
      this.journalTab = tab;
      this.renderJournalContent();
      this.journalModal.classList.remove("hidden");
      this.eventsBus.emit("ui:click");
      this.eventsBus.emit("ui:modal-open", true);
    }
    closeJournal() {
      this.journalModal.classList.add("hidden");
      this.eventsBus.emit("ui:click");
      this.eventsBus.emit("ui:modal-open", Boolean(this.activeDialogue));
    }
    renderJournalContent() {
      this.jtabEntries.classList.toggle("btn-active", this.journalTab === "entries");
      this.jtabGlossary.classList.toggle("btn-active", this.journalTab === "glossary");
      this.journalContent.innerHTML = "";
      if (this.journalTab === "entries") {
        for (const entry of JOURNAL_ENTRIES) {
          const unlocked = this.unlockedDiscoveries.has(entry.id);
          const card = document.createElement("div");
          card.className = `entry-card${unlocked ? "" : " locked"}`;
          if (unlocked) {
            card.innerHTML = `
            <div class="entry-header">
              <h3 class="entry-title">Entry #${entry.number}: ${entry.title}</h3>
              <span class="entry-date">${entry.date}</span>
            </div>
            <p class="entry-body">${entry.body}</p>
            <div class="entry-math">${entry.mathNote}</div>
          `;
          } else {
            card.innerHTML = `
            <div class="entry-header">
              <h3 class="entry-title">Entry #${entry.number}: Locked Discovery</h3>
              <span class="entry-date">Unexplored</span>
            </div>
            <p class="entry-body"><em>How to unlock:</em> ${entry.unlockHint}</p>
          `;
          }
          this.journalContent.appendChild(card);
        }
      } else {
        for (const item of GLOSSARY_TERMS) {
          const card = document.createElement("div");
          card.className = "entry-card";
          card.innerHTML = `
          <div class="entry-header">
            <h3 class="entry-title">${item.term}</h3>
          </div>
          <p class="entry-body">${item.plainMeaning}</p>
          <div class="entry-math"><strong>Real-World Example:</strong> ${item.example}</div>
        `;
          this.journalContent.appendChild(card);
        }
      }
    }
  };

  // src/main.ts
  var SCORE_REWARDS = {
    suborbital: 100,
    circular: 300,
    elliptical: 250,
    escape: 300,
    prism: 350
  };
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
    }
    const eventsBus = new eventemitter3_default();
    const audio = new GameAudio();
    const hud = new HudController(eventsBus);
    let saveData = await loadProgress();
    let screen = "title";
    let sceneRef = null;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#080f24",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [ObservatoryScene]
    });
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
    game.events.once("ready", () => {
      const s = game.scene.getScene("ObservatoryScene");
      if (s) {
        s.eventsBus = eventsBus;
        sceneRef = s;
      }
    });
    game.scene.start("ObservatoryScene", { eventsBus });
    const syncWindowState = () => {
      if (!window.game) return;
      window.game.state.screen = screen;
      window.game.state.mode = sceneRef?.mode ?? "cannon";
      window.game.state.score = saveData.score;
      window.game.state.discoveries = [...saveData.discoveries];
      window.game.state.velocityKms = sceneRef?.velocityKms ?? 4.5;
      window.game.state.angleDeg = sceneRef?.angleDeg ?? 0;
      window.game.state.windEnabled = saveData.windEnabled;
      window.game.state.orbitalState = sceneRef?.getLatestOrbitalState() ?? "ready";
      window.game.state.prismSolved = sceneRef?.prismSolved ?? false;
      window.game.state.player = sceneRef?.getActiveProjectilePosition() ?? { x: 0, y: -142 };
    };
    const unlockDiscovery = (id) => {
      const isNew = !saveData.discoveries.includes(id);
      if (isNew) {
        saveData.discoveries.push(id);
        saveData.score += SCORE_REWARDS[id];
        audio.play(id === "prism" ? "prism" : "journal");
        hud.setScoreAndDiscoveries(saveData.score, saveData.discoveries, saveData.tutorialSkipped);
        hud.showDiscoveryDialogue(id);
        void persistProgress(saveData);
      } else if (id === "circular" || id === "elliptical" || id === "escape") {
        saveData.score += 50;
        audio.play("orbit");
        hud.setScoreAndDiscoveries(saveData.score, saveData.discoveries, saveData.tutorialSkipped);
      }
      syncWindowState();
    };
    const startExperiment = () => {
      if (screen === "playing") return;
      screen = "playing";
      void audio.unlockAndStart();
      audio.play("click");
      if (sceneRef) {
        sceneRef.playing = true;
        sceneRef.setWindEnabled(saveData.windEnabled);
      }
      hud.showGameplayHud();
      hud.setScoreAndDiscoveries(saveData.score, saveData.discoveries, saveData.tutorialSkipped);
      hud.setWindDisplay(saveData.windEnabled);
      hud.setMuteDisplay(audio.isMuted());
      syncWindowState();
    };
    eventsBus.on("scene:ready", () => {
      sceneRef = game.scene.getScene("ObservatoryScene");
      sceneRef.setWindEnabled(saveData.windEnabled);
      hud.setWindDisplay(saveData.windEnabled);
      hud.setMuteDisplay(audio.isMuted());
      hud.setScoreAndDiscoveries(saveData.score, saveData.discoveries, saveData.tutorialSkipped);
      syncWindowState();
    });
    eventsBus.on("ui:start", startExperiment);
    eventsBus.on("ui:mode", (mode) => {
      void audio.unlockAndStart();
      audio.play("click");
      sceneRef?.setLabMode(mode);
      hud.setMode(mode);
      syncWindowState();
    });
    eventsBus.on("ui:velocity", (kms) => {
      sceneRef?.setVelocityKms(kms);
      syncWindowState();
    });
    eventsBus.on("ui:angle", (deg) => {
      sceneRef?.setAngleDeg(deg);
      syncWindowState();
    });
    eventsBus.on("ui:fire", () => {
      void audio.unlockAndStart();
      saveData.shotsFired += 1;
      sceneRef?.fireCannon();
      syncWindowState();
    });
    eventsBus.on("ui:toggle-wind", () => {
      void audio.unlockAndStart();
      audio.play("click");
      saveData.windEnabled = !saveData.windEnabled;
      sceneRef?.setWindEnabled(saveData.windEnabled);
      hud.setWindDisplay(saveData.windEnabled);
      void persistProgress(saveData);
      syncWindowState();
    });
    eventsBus.on("ui:clear", () => {
      audio.play("click");
      sceneRef?.clearProjectiles();
      syncWindowState();
    });
    eventsBus.on("ui:prisms", ({ p1, p2 }) => {
      void audio.unlockAndStart();
      sceneRef?.setPrismAngles(p1, p2, false);
      syncWindowState();
    });
    eventsBus.on("ui:mute", () => {
      void audio.unlockAndStart();
      const muted = audio.toggleMute();
      hud.setMuteDisplay(muted);
    });
    eventsBus.on("ui:click", () => {
      audio.play("click");
    });
    eventsBus.on("ui:tutorial-skipped", () => {
      saveData.tutorialSkipped = true;
      void persistProgress(saveData);
    });
    eventsBus.on("cannon:fired", () => {
      audio.play("cannon");
    });
    eventsBus.on("projectile:impact", () => {
      audio.play("impact");
    });
    eventsBus.on("projectile:wind", ({ showTip }) => {
      audio.play("whoosh");
      if (showTip && !saveData.discoveries.includes("circular")) {
        hud.showWindShearDialogue();
      }
    });
    eventsBus.on("orbital:classified", ({ classification }) => {
      if (classification === "suborbital" || classification === "circular" || classification === "elliptical" || classification === "escape") {
        if (classification !== "suborbital") {
          audio.play("orbit");
        }
        unlockDiscovery(classification);
      }
    });
    eventsBus.on("telemetry:update", (snap) => {
      hud.updateTelemetry(snap);
      syncWindowState();
    });
    eventsBus.on("prism:update", ({ snap, syncSliders, newlySolved }) => {
      hud.updatePrismDisplay(snap, syncSliders);
      if (newlySolved) {
        audio.play("prism");
        unlockDiscovery("prism");
      }
      syncWindowState();
    });
    eventsBus.on("controls:sync", () => {
      if (!sceneRef) return;
      hud.setVelocityDisplay(sceneRef.velocityKms);
      hud.setAngleDisplay(sceneRef.angleDeg);
    });
    window.addEventListener("keydown", (e) => {
      if (screen === "title") {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          startExperiment();
        }
        return;
      }
      if (hud.isModalOpen()) {
        if (e.code === "Escape" || e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          hud.dismissDialogue();
          hud.closeJournal();
        }
        return;
      }
      if (!sceneRef) return;
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        if (sceneRef.mode === "cannon") {
          sceneRef.fireCannon();
        }
      } else if (e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (sceneRef.mode === "cannon") {
          sceneRef.setVelocityKms(sceneRef.velocityKms + 0.2);
          hud.setVelocityDisplay(sceneRef.velocityKms);
        } else {
          sceneRef.setPrismAngles(sceneRef.prism1AngleDeg + 2, sceneRef.prism2AngleDeg, true);
        }
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        if (sceneRef.mode === "cannon") {
          sceneRef.setVelocityKms(sceneRef.velocityKms - 0.2);
          hud.setVelocityDisplay(sceneRef.velocityKms);
        } else {
          sceneRef.setPrismAngles(sceneRef.prism1AngleDeg - 2, sceneRef.prism2AngleDeg, true);
        }
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        if (sceneRef.mode === "cannon") {
          sceneRef.setAngleDeg(sceneRef.angleDeg + 1);
          hud.setAngleDisplay(sceneRef.angleDeg);
        } else {
          sceneRef.setPrismAngles(sceneRef.prism1AngleDeg, sceneRef.prism2AngleDeg + 2, true);
        }
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        if (sceneRef.mode === "cannon") {
          sceneRef.setAngleDeg(sceneRef.angleDeg - 1);
          hud.setAngleDisplay(sceneRef.angleDeg);
        } else {
          sceneRef.setPrismAngles(sceneRef.prism1AngleDeg, sceneRef.prism2AngleDeg - 2, true);
        }
      } else if (e.code === "Tab") {
        e.preventDefault();
        const next = sceneRef.mode === "cannon" ? "prism" : "cannon";
        sceneRef.setLabMode(next);
        hud.setMode(next);
      } else if (e.code === "KeyJ") {
        hud.openJournal("entries");
      } else if (e.code === "KeyM") {
        const muted = audio.toggleMute();
        hud.setMuteDisplay(muted);
      } else if (e.code === "KeyR") {
        sceneRef.clearProjectiles();
      }
      syncWindowState();
    });
    bindAutoSave(() => ({ ...DEFAULT_SAVE, ...saveData }));
    window.game = {
      state: {
        screen,
        mode: "cannon",
        score: saveData.score,
        lives: 3,
        discoveries: [...saveData.discoveries],
        velocityKms: 4.5,
        angleDeg: 0,
        windEnabled: saveData.windEnabled,
        orbitalState: "ready",
        prismSolved: false,
        player: { x: 0, y: -142 }
      },
      sim(seconds) {
        if (!sceneRef) return;
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sceneRef.stepSimulation(dt);
        }
        syncWindowState();
      },
      pause() {
        if (sceneRef) sceneRef.simPaused = true;
      },
      resume() {
        if (sceneRef) sceneRef.simPaused = false;
      },
      startGame() {
        startExperiment();
      },
      fireCannon() {
        sceneRef?.fireCannon();
        syncWindowState();
      },
      setVelocity(kms) {
        sceneRef?.setVelocityKms(kms);
        hud.setVelocityDisplay(kms);
        syncWindowState();
      },
      setMode(mode) {
        sceneRef?.setLabMode(mode);
        hud.setMode(mode);
        syncWindowState();
      },
      setPrismAngles(p1, p2) {
        sceneRef?.setPrismAngles(p1, p2, true);
        syncWindowState();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVV0Rjd2My9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIiwgIi4uL3NyYy9jb250ZW50LnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgT2JzZXJ2YXRvcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL09ic2VydmF0b3J5U2NlbmUnO1xuaW1wb3J0IHsgYmluZEF1dG9TYXZlLCBERUZBVUxUX1NBVkUsIGxvYWRQcm9ncmVzcywgcGVyc2lzdFByb2dyZXNzIH0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpJztcbmltcG9ydCB0eXBlIHsgRGlzY292ZXJ5SWQsIEdhbWVTY3JlZW4sIExhYk1vZGUsIE9yYml0YWxTdGF0ZSwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0NPUkVfUkVXQVJEUzogUmVjb3JkPERpc2NvdmVyeUlkLCBudW1iZXI+ID0ge1xuICBzdWJvcmJpdGFsOiAxMDAsXG4gIGNpcmN1bGFyOiAzMDAsXG4gIGVsbGlwdGljYWw6IDI1MCxcbiAgZXNjYXBlOiAzMDAsXG4gIHByaXNtOiAzNTAsXG59O1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgU3BlY3RyYWwgZm9udCBzbyB0eXBvZ3JhcGh5IHJlbmRlcnMgY2xlYW5seVxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNDAwKSksXG4gICAgXSk7XG4gIH1cblxuICBjb25zdCBldmVudHNCdXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihldmVudHNCdXMpO1xuICBsZXQgc2F2ZURhdGE6IFNhdmVEYXRhID0gYXdhaXQgbG9hZFByb2dyZXNzKCk7XG5cbiAgbGV0IHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIGxldCBzY2VuZVJlZjogT2JzZXJ2YXRvcnlTY2VuZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDgwZjI0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW09ic2VydmF0b3J5U2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIHNhZmVseVxuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIFBhc3MgZXZlbnQgYnVzIGludG8gdGhlIHNjZW5lIG9uIGJvb3RcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgcyA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ09ic2VydmF0b3J5U2NlbmUnKSBhcyBPYnNlcnZhdG9yeVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmIChzKSB7XG4gICAgICBzLmV2ZW50c0J1cyA9IGV2ZW50c0J1cztcbiAgICAgIHNjZW5lUmVmID0gcztcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFN0YXJ0IHRoZSBzY2VuZSB3aXRoIG91ciBldmVudCBidXMgZXhwbGljaXRseVxuICBnYW1lLnNjZW5lLnN0YXJ0KCdPYnNlcnZhdG9yeVNjZW5lJywgeyBldmVudHNCdXMgfSk7XG5cbiAgY29uc3Qgc3luY1dpbmRvd1N0YXRlID0gKCkgPT4ge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSBzY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUubW9kZSA9IHNjZW5lUmVmPy5tb2RlID8/ICdjYW5ub24nO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gc2F2ZURhdGEuc2NvcmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuZGlzY292ZXJpZXMgPSBbLi4uc2F2ZURhdGEuZGlzY292ZXJpZXNdO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnZlbG9jaXR5S21zID0gc2NlbmVSZWY/LnZlbG9jaXR5S21zID8/IDQuNTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5hbmdsZURlZyA9IHNjZW5lUmVmPy5hbmdsZURlZyA/PyAwO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLndpbmRFbmFibGVkID0gc2F2ZURhdGEud2luZEVuYWJsZWQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUub3JiaXRhbFN0YXRlID0gc2NlbmVSZWY/LmdldExhdGVzdE9yYml0YWxTdGF0ZSgpID8/ICdyZWFkeSc7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucHJpc21Tb2x2ZWQgPSBzY2VuZVJlZj8ucHJpc21Tb2x2ZWQgPz8gZmFsc2U7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0gc2NlbmVSZWY/LmdldEFjdGl2ZVByb2plY3RpbGVQb3NpdGlvbigpID8/IHsgeDogMCwgeTogLTE0MiB9O1xuICB9O1xuXG4gIGNvbnN0IHVubG9ja0Rpc2NvdmVyeSA9IChpZDogRGlzY292ZXJ5SWQpID0+IHtcbiAgICBjb25zdCBpc05ldyA9ICFzYXZlRGF0YS5kaXNjb3Zlcmllcy5pbmNsdWRlcyhpZCk7XG4gICAgaWYgKGlzTmV3KSB7XG4gICAgICBzYXZlRGF0YS5kaXNjb3Zlcmllcy5wdXNoKGlkKTtcbiAgICAgIHNhdmVEYXRhLnNjb3JlICs9IFNDT1JFX1JFV0FSRFNbaWRdO1xuICAgICAgYXVkaW8ucGxheShpZCA9PT0gJ3ByaXNtJyA/ICdwcmlzbScgOiAnam91cm5hbCcpO1xuICAgICAgaHVkLnNldFNjb3JlQW5kRGlzY292ZXJpZXMoc2F2ZURhdGEuc2NvcmUsIHNhdmVEYXRhLmRpc2NvdmVyaWVzLCBzYXZlRGF0YS50dXRvcmlhbFNraXBwZWQpO1xuICAgICAgaHVkLnNob3dEaXNjb3ZlcnlEaWFsb2d1ZShpZCk7XG4gICAgICB2b2lkIHBlcnNpc3RQcm9ncmVzcyhzYXZlRGF0YSk7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gJ2NpcmN1bGFyJyB8fCBpZCA9PT0gJ2VsbGlwdGljYWwnIHx8IGlkID09PSAnZXNjYXBlJykge1xuICAgICAgc2F2ZURhdGEuc2NvcmUgKz0gNTA7XG4gICAgICBhdWRpby5wbGF5KCdvcmJpdCcpO1xuICAgICAgaHVkLnNldFNjb3JlQW5kRGlzY292ZXJpZXMoc2F2ZURhdGEuc2NvcmUsIHNhdmVEYXRhLmRpc2NvdmVyaWVzLCBzYXZlRGF0YS50dXRvcmlhbFNraXBwZWQpO1xuICAgIH1cbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfTtcblxuICBjb25zdCBzdGFydEV4cGVyaW1lbnQgPSAoKSA9PiB7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHZvaWQgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgIGlmIChzY2VuZVJlZikge1xuICAgICAgc2NlbmVSZWYucGxheWluZyA9IHRydWU7XG4gICAgICBzY2VuZVJlZi5zZXRXaW5kRW5hYmxlZChzYXZlRGF0YS53aW5kRW5hYmxlZCk7XG4gICAgfVxuICAgIGh1ZC5zaG93R2FtZXBsYXlIdWQoKTtcbiAgICBodWQuc2V0U2NvcmVBbmREaXNjb3ZlcmllcyhzYXZlRGF0YS5zY29yZSwgc2F2ZURhdGEuZGlzY292ZXJpZXMsIHNhdmVEYXRhLnR1dG9yaWFsU2tpcHBlZCk7XG4gICAgaHVkLnNldFdpbmREaXNwbGF5KHNhdmVEYXRhLndpbmRFbmFibGVkKTtcbiAgICBodWQuc2V0TXV0ZURpc3BsYXkoYXVkaW8uaXNNdXRlZCgpKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfTtcblxuICBldmVudHNCdXMub24oJ3NjZW5lOnJlYWR5JywgKCkgPT4ge1xuICAgIHNjZW5lUmVmID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnT2JzZXJ2YXRvcnlTY2VuZScpIGFzIE9ic2VydmF0b3J5U2NlbmU7XG4gICAgc2NlbmVSZWYuc2V0V2luZEVuYWJsZWQoc2F2ZURhdGEud2luZEVuYWJsZWQpO1xuICAgIGh1ZC5zZXRXaW5kRGlzcGxheShzYXZlRGF0YS53aW5kRW5hYmxlZCk7XG4gICAgaHVkLnNldE11dGVEaXNwbGF5KGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgaHVkLnNldFNjb3JlQW5kRGlzY292ZXJpZXMoc2F2ZURhdGEuc2NvcmUsIHNhdmVEYXRhLmRpc2NvdmVyaWVzLCBzYXZlRGF0YS50dXRvcmlhbFNraXBwZWQpO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9KTtcblxuICAvLyBVSSAtPiBTY2VuZSBiaW5kaW5nc1xuICBldmVudHNCdXMub24oJ3VpOnN0YXJ0Jywgc3RhcnRFeHBlcmltZW50KTtcblxuICBldmVudHNCdXMub24oJ3VpOm1vZGUnLCAobW9kZTogTGFiTW9kZSkgPT4ge1xuICAgIHZvaWQgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHNjZW5lUmVmPy5zZXRMYWJNb2RlKG1vZGUpO1xuICAgIGh1ZC5zZXRNb2RlKG1vZGUpO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ3VpOnZlbG9jaXR5JywgKGttczogbnVtYmVyKSA9PiB7XG4gICAgc2NlbmVSZWY/LnNldFZlbG9jaXR5S21zKGttcyk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH0pO1xuXG4gIGV2ZW50c0J1cy5vbigndWk6YW5nbGUnLCAoZGVnOiBudW1iZXIpID0+IHtcbiAgICBzY2VuZVJlZj8uc2V0QW5nbGVEZWcoZGVnKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfSk7XG5cbiAgZXZlbnRzQnVzLm9uKCd1aTpmaXJlJywgKCkgPT4ge1xuICAgIHZvaWQgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICBzYXZlRGF0YS5zaG90c0ZpcmVkICs9IDE7XG4gICAgc2NlbmVSZWY/LmZpcmVDYW5ub24oKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfSk7XG5cbiAgZXZlbnRzQnVzLm9uKCd1aTp0b2dnbGUtd2luZCcsICgpID0+IHtcbiAgICB2b2lkIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICBzYXZlRGF0YS53aW5kRW5hYmxlZCA9ICFzYXZlRGF0YS53aW5kRW5hYmxlZDtcbiAgICBzY2VuZVJlZj8uc2V0V2luZEVuYWJsZWQoc2F2ZURhdGEud2luZEVuYWJsZWQpO1xuICAgIGh1ZC5zZXRXaW5kRGlzcGxheShzYXZlRGF0YS53aW5kRW5hYmxlZCk7XG4gICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3Moc2F2ZURhdGEpO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ3VpOmNsZWFyJywgKCkgPT4ge1xuICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgc2NlbmVSZWY/LmNsZWFyUHJvamVjdGlsZXMoKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfSk7XG5cbiAgZXZlbnRzQnVzLm9uKCd1aTpwcmlzbXMnLCAoeyBwMSwgcDIgfTogeyBwMTogbnVtYmVyOyBwMjogbnVtYmVyIH0pID0+IHtcbiAgICB2b2lkIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgc2NlbmVSZWY/LnNldFByaXNtQW5nbGVzKHAxLCBwMiwgZmFsc2UpO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ3VpOm11dGUnLCAoKSA9PiB7XG4gICAgdm9pZCBhdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGh1ZC5zZXRNdXRlRGlzcGxheShtdXRlZCk7XG4gIH0pO1xuXG4gIGV2ZW50c0J1cy5vbigndWk6Y2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgfSk7XG5cbiAgZXZlbnRzQnVzLm9uKCd1aTp0dXRvcmlhbC1za2lwcGVkJywgKCkgPT4ge1xuICAgIHNhdmVEYXRhLnR1dG9yaWFsU2tpcHBlZCA9IHRydWU7XG4gICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3Moc2F2ZURhdGEpO1xuICB9KTtcblxuICAvLyBTY2VuZSAtPiBVSSAmIEF1ZGlvIGJpbmRpbmdzXG4gIGV2ZW50c0J1cy5vbignY2Fubm9uOmZpcmVkJywgKCkgPT4ge1xuICAgIGF1ZGlvLnBsYXkoJ2Nhbm5vbicpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ3Byb2plY3RpbGU6aW1wYWN0JywgKCkgPT4ge1xuICAgIGF1ZGlvLnBsYXkoJ2ltcGFjdCcpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ3Byb2plY3RpbGU6d2luZCcsICh7IHNob3dUaXAgfTogeyBzaG93VGlwOiBib29sZWFuIH0pID0+IHtcbiAgICBhdWRpby5wbGF5KCd3aG9vc2gnKTtcbiAgICBpZiAoc2hvd1RpcCAmJiAhc2F2ZURhdGEuZGlzY292ZXJpZXMuaW5jbHVkZXMoJ2NpcmN1bGFyJykpIHtcbiAgICAgIGh1ZC5zaG93V2luZFNoZWFyRGlhbG9ndWUoKTtcbiAgICB9XG4gIH0pO1xuXG4gIGV2ZW50c0J1cy5vbignb3JiaXRhbDpjbGFzc2lmaWVkJywgKHsgY2xhc3NpZmljYXRpb24gfTogeyBjbGFzc2lmaWNhdGlvbjogT3JiaXRhbFN0YXRlIH0pID0+IHtcbiAgICBpZiAoXG4gICAgICBjbGFzc2lmaWNhdGlvbiA9PT0gJ3N1Ym9yYml0YWwnIHx8XG4gICAgICBjbGFzc2lmaWNhdGlvbiA9PT0gJ2NpcmN1bGFyJyB8fFxuICAgICAgY2xhc3NpZmljYXRpb24gPT09ICdlbGxpcHRpY2FsJyB8fFxuICAgICAgY2xhc3NpZmljYXRpb24gPT09ICdlc2NhcGUnXG4gICAgKSB7XG4gICAgICBpZiAoY2xhc3NpZmljYXRpb24gIT09ICdzdWJvcmJpdGFsJykge1xuICAgICAgICBhdWRpby5wbGF5KCdvcmJpdCcpO1xuICAgICAgfVxuICAgICAgdW5sb2NrRGlzY292ZXJ5KGNsYXNzaWZpY2F0aW9uKTtcbiAgICB9XG4gIH0pO1xuXG4gIGV2ZW50c0J1cy5vbigndGVsZW1ldHJ5OnVwZGF0ZScsIChzbmFwKSA9PiB7XG4gICAgaHVkLnVwZGF0ZVRlbGVtZXRyeShzbmFwKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfSk7XG5cbiAgZXZlbnRzQnVzLm9uKCdwcmlzbTp1cGRhdGUnLCAoeyBzbmFwLCBzeW5jU2xpZGVycywgbmV3bHlTb2x2ZWQgfSkgPT4ge1xuICAgIGh1ZC51cGRhdGVQcmlzbURpc3BsYXkoc25hcCwgc3luY1NsaWRlcnMpO1xuICAgIGlmIChuZXdseVNvbHZlZCkge1xuICAgICAgYXVkaW8ucGxheSgncHJpc20nKTtcbiAgICAgIHVubG9ja0Rpc2NvdmVyeSgncHJpc20nKTtcbiAgICB9XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH0pO1xuXG4gIGV2ZW50c0J1cy5vbignY29udHJvbHM6c3luYycsICgpID0+IHtcbiAgICBpZiAoIXNjZW5lUmVmKSByZXR1cm47XG4gICAgaHVkLnNldFZlbG9jaXR5RGlzcGxheShzY2VuZVJlZi52ZWxvY2l0eUttcyk7XG4gICAgaHVkLnNldEFuZ2xlRGlzcGxheShzY2VuZVJlZi5hbmdsZURlZyk7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZGVza3RvcCBhY2Nlc3NpYmlsaXR5XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICBpZiAoc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHN0YXJ0RXhwZXJpbWVudCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChodWQuaXNNb2RhbE9wZW4oKSkge1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ0VzY2FwZScgfHwgZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGh1ZC5kaXNtaXNzRGlhbG9ndWUoKTtcbiAgICAgICAgaHVkLmNsb3NlSm91cm5hbCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghc2NlbmVSZWYpIHJldHVybjtcblxuICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBpZiAoc2NlbmVSZWYubW9kZSA9PT0gJ2Nhbm5vbicpIHtcbiAgICAgICAgc2NlbmVSZWYuZmlyZUNhbm5vbigpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dVcCcgfHwgZS5jb2RlID09PSAnS2V5VycpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzY2VuZVJlZi5tb2RlID09PSAnY2Fubm9uJykge1xuICAgICAgICBzY2VuZVJlZi5zZXRWZWxvY2l0eUttcyhzY2VuZVJlZi52ZWxvY2l0eUttcyArIDAuMik7XG4gICAgICAgIGh1ZC5zZXRWZWxvY2l0eURpc3BsYXkoc2NlbmVSZWYudmVsb2NpdHlLbXMpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2NlbmVSZWYuc2V0UHJpc21BbmdsZXMoc2NlbmVSZWYucHJpc20xQW5nbGVEZWcgKyAyLCBzY2VuZVJlZi5wcmlzbTJBbmdsZURlZywgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0Rvd24nIHx8IGUuY29kZSA9PT0gJ0tleVMnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBpZiAoc2NlbmVSZWYubW9kZSA9PT0gJ2Nhbm5vbicpIHtcbiAgICAgICAgc2NlbmVSZWYuc2V0VmVsb2NpdHlLbXMoc2NlbmVSZWYudmVsb2NpdHlLbXMgLSAwLjIpO1xuICAgICAgICBodWQuc2V0VmVsb2NpdHlEaXNwbGF5KHNjZW5lUmVmLnZlbG9jaXR5S21zKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNjZW5lUmVmLnNldFByaXNtQW5nbGVzKHNjZW5lUmVmLnByaXNtMUFuZ2xlRGVnIC0gMiwgc2NlbmVSZWYucHJpc20yQW5nbGVEZWcsIHRydWUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dSaWdodCcgfHwgZS5jb2RlID09PSAnS2V5RCcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzY2VuZVJlZi5tb2RlID09PSAnY2Fubm9uJykge1xuICAgICAgICBzY2VuZVJlZi5zZXRBbmdsZURlZyhzY2VuZVJlZi5hbmdsZURlZyArIDEpO1xuICAgICAgICBodWQuc2V0QW5nbGVEaXNwbGF5KHNjZW5lUmVmLmFuZ2xlRGVnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNjZW5lUmVmLnNldFByaXNtQW5nbGVzKHNjZW5lUmVmLnByaXNtMUFuZ2xlRGVnLCBzY2VuZVJlZi5wcmlzbTJBbmdsZURlZyArIDIsIHRydWUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dMZWZ0JyB8fCBlLmNvZGUgPT09ICdLZXlBJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHNjZW5lUmVmLm1vZGUgPT09ICdjYW5ub24nKSB7XG4gICAgICAgIHNjZW5lUmVmLnNldEFuZ2xlRGVnKHNjZW5lUmVmLmFuZ2xlRGVnIC0gMSk7XG4gICAgICAgIGh1ZC5zZXRBbmdsZURpc3BsYXkoc2NlbmVSZWYuYW5nbGVEZWcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2NlbmVSZWYuc2V0UHJpc21BbmdsZXMoc2NlbmVSZWYucHJpc20xQW5nbGVEZWcsIHNjZW5lUmVmLnByaXNtMkFuZ2xlRGVnIC0gMiwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdUYWInKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBjb25zdCBuZXh0OiBMYWJNb2RlID0gc2NlbmVSZWYubW9kZSA9PT0gJ2Nhbm5vbicgPyAncHJpc20nIDogJ2Nhbm5vbic7XG4gICAgICBzY2VuZVJlZi5zZXRMYWJNb2RlKG5leHQpO1xuICAgICAgaHVkLnNldE1vZGUobmV4dCk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlKJykge1xuICAgICAgaHVkLm9wZW5Kb3VybmFsKCdlbnRyaWVzJyk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBodWQuc2V0TXV0ZURpc3BsYXkobXV0ZWQpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UicpIHtcbiAgICAgIHNjZW5lUmVmLmNsZWFyUHJvamVjdGlsZXMoKTtcbiAgICB9XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH0pO1xuXG4gIC8vIFBlcmlvZGljICYgdGFiLWNsb3NlIGF1dG8tc2F2ZVxuICBiaW5kQXV0b1NhdmUoKCkgPT4gKHsgLi4uREVGQVVMVF9TQVZFLCAuLi5zYXZlRGF0YSB9KSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdCAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbixcbiAgICAgIG1vZGU6ICdjYW5ub24nLFxuICAgICAgc2NvcmU6IHNhdmVEYXRhLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBkaXNjb3ZlcmllczogWy4uLnNhdmVEYXRhLmRpc2NvdmVyaWVzXSxcbiAgICAgIHZlbG9jaXR5S21zOiA0LjUsXG4gICAgICBhbmdsZURlZzogMCxcbiAgICAgIHdpbmRFbmFibGVkOiBzYXZlRGF0YS53aW5kRW5hYmxlZCxcbiAgICAgIG9yYml0YWxTdGF0ZTogJ3JlYWR5JyxcbiAgICAgIHByaXNtU29sdmVkOiBmYWxzZSxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAtMTQyIH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBpZiAoIXNjZW5lUmVmKSByZXR1cm47XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZVJlZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgaWYgKHNjZW5lUmVmKSBzY2VuZVJlZi5zaW1QYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgaWYgKHNjZW5lUmVmKSBzY2VuZVJlZi5zaW1QYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHN0YXJ0RXhwZXJpbWVudCgpO1xuICAgIH0sXG4gICAgZmlyZUNhbm5vbigpIHtcbiAgICAgIHNjZW5lUmVmPy5maXJlQ2Fubm9uKCk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIHNldFZlbG9jaXR5KGttczogbnVtYmVyKSB7XG4gICAgICBzY2VuZVJlZj8uc2V0VmVsb2NpdHlLbXMoa21zKTtcbiAgICAgIGh1ZC5zZXRWZWxvY2l0eURpc3BsYXkoa21zKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2V0TW9kZShtb2RlOiBMYWJNb2RlKSB7XG4gICAgICBzY2VuZVJlZj8uc2V0TGFiTW9kZShtb2RlKTtcbiAgICAgIGh1ZC5zZXRNb2RlKG1vZGUpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgICBzZXRQcmlzbUFuZ2xlcyhwMTogbnVtYmVyLCBwMjogbnVtYmVyKSB7XG4gICAgICBzY2VuZVJlZj8uc2V0UHJpc21BbmdsZXMocDEsIHAyLCB0cnVlKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vY2VsZXN0aWFsX2hhcnBzaWNob3JkLm1wMycsXG4gIGNhbm5vbjogJ2Fzc2V0cy9hdWRpby9jYW5ub25fYmxhc3Qud2F2JyxcbiAgd2hvb3NoOiAnYXNzZXRzL2F1ZGlvL3dob29zaC53YXYnLFxuICBvcmJpdDogJ2Fzc2V0cy9hdWRpby9vcmJpdF9jaGltZS53YXYnLFxuICBwcmlzbTogJ2Fzc2V0cy9hdWRpby9wcmlzbV9zaGltbWVyLndhdicsXG4gIGltcGFjdDogJ2Fzc2V0cy9hdWRpby9pbXBhY3RfdGh1ZC53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICBqb3VybmFsOiAnYXNzZXRzL2F1ZGlvL2pvdXJuYWxfdW5sb2NrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3VnZl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1nci51bmxvY2soKTtcbiAgICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gYXV0b3BsYXkgLyBkZWNvZGUgZmFpbHVyZXMgaW4gaGVhZGxlc3MgYnJvd3NlcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IGtleW9mIHR5cGVvZiBUUkFDS1MsIHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCB7IHJhdGUsIGppdHRlcjogMC4wMyB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgbm8tb3BcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIGNvbXB1dGVBbHRpdHVkZUttLFxuICBjb21wdXRlR3Jhdml0eUcsXG4gIGNyZWF0ZVByb2plY3RpbGUsXG4gIEVBUlRIX1JBRElVU19QWCxcbiAgZXZhbHVhdGVQcmlzbU9wdGljcyxcbiAgS01TX1BFUl9TSU0sXG4gIExBVU5DSF9SQURJVVNfUFgsXG4gIHByZWRpY3RTaG9ydEFyYyxcbiAgc3RlcFByb2plY3RpbGUsXG4gIFdJTkRfSU5ORVJfUixcbiAgV0lORF9PVVRFUl9SLFxuICBXSU5EX1NIRUFSX1pPTkVTLFxufSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB0eXBlIHtcbiAgTGFiTW9kZSxcbiAgT3JiaXRhbFN0YXRlLFxuICBQcmlzbVNuYXBzaG90LFxuICBQcm9qZWN0aWxlRGF0YSxcbiAgVGVsZW1ldHJ5U25hcHNob3QsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFdpbmRXaXNwIHtcbiAgem9uZUlkeDogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgbGVuZ3RoOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCdXJzdFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmNvbnN0IFNQRUNUUlVNX0NPTE9SUyA9IFtcbiAgMHhmZjRiNGIsIC8vIFJlZFxuICAweGZmOTQzNiwgLy8gT3JhbmdlXG4gIDB4ZmZlMTRkLCAvLyBZZWxsb3dcbiAgMHg0YWRlODAsIC8vIEdyZWVuXG4gIDB4MzhiZGY4LCAvLyBDeWFuXG4gIDB4NjBhNWZhLCAvLyBCbHVlXG4gIDB4YzA4NGZjLCAvLyBWaW9sZXRcbl07XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGV2ZW50c0J1cyE6IEV2ZW50RW1pdHRlcjtcblxuICAvLyBCYWNrZ3JvdW5kICYgQ2VsZXN0aWFsIG9iamVjdHNcbiAgcHJpdmF0ZSBiZ1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBlYXJ0aENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZWFydGhTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2Fubm9uU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG1vb25TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgb3JiaXRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2luZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBQcmlzbSBMYWIgb2JqZWN0c1xuICBwcml2YXRlIHByaXNtQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwcmlzbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcmlzbTFTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJpc20yU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRyYWdnaW5nUHJpc206IDEgfCAyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0QW5nbGUgPSAwO1xuXG4gIC8vIFNpbXVsYXRpb24gc3RhdGVcbiAgcHVibGljIG1vZGU6IExhYk1vZGUgPSAnY2Fubm9uJztcbiAgcHVibGljIHZlbG9jaXR5S21zID0gNC41O1xuICBwdWJsaWMgYW5nbGVEZWcgPSAwO1xuICBwdWJsaWMgd2luZEVuYWJsZWQgPSB0cnVlO1xuICBwdWJsaWMgcHJpc20xQW5nbGVEZWcgPSAwO1xuICBwdWJsaWMgcHJpc20yQW5nbGVEZWcgPSAwO1xuICBwdWJsaWMgcHJpc21Tb2x2ZWQgPSBmYWxzZTtcbiAgcHVibGljIHNpbVBhdXNlZCA9IGZhbHNlO1xuICBwdWJsaWMgcGxheWluZyA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcHJvamVjdGlsZXM6IFByb2plY3RpbGVEYXRhW10gPSBbXTtcbiAgcHJpdmF0ZSBuZXh0UHJvamVjdGlsZUlkID0gMTtcbiAgcHJpdmF0ZSBtb29uQW5nbGUgPSAtMC41NTtcbiAgcHJpdmF0ZSBtb29uT3JiaXRSYWRpdXMgPSAyNzI7XG4gIHByaXZhdGUgZWxhcHNlZFRpbWUgPSAwO1xuICBwcml2YXRlIGNhbm5vblJlY29pbCA9IDA7XG4gIHByaXZhdGUgd2luZFdpc3BzOiBXaW5kV2lzcFtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBCdXJzdFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaG93bldpbmRUaXAgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlUaW1lciA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcblxuICAvLyBMYXlvdXQgY2VudGVyICYgc2NhbGVcbiAgcHJpdmF0ZSBjZW50ZXJYID0gNjQwO1xuICBwcml2YXRlIGNlbnRlclkgPSAzNDA7XG4gIHByaXZhdGUgd29ybGRTY2FsZSA9IDE7XG5cbiAgLy8gQm91bmQgcmVzaXplIGhhbmRsZXIgZm9yIGNsZWFuIHRlYXJkb3duXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ09ic2VydmF0b3J5U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YTogeyBldmVudHNCdXM/OiBFdmVudEVtaXR0ZXIgfSk6IHZvaWQge1xuICAgIGlmIChkYXRhPy5ldmVudHNCdXMpIHtcbiAgICAgIHRoaXMuZXZlbnRzQnVzID0gZGF0YS5ldmVudHNCdXM7XG4gICAgfSBlbHNlIGlmICghdGhpcy5ldmVudHNCdXMpIHtcbiAgICAgIHRoaXMuZXZlbnRzQnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICAgIH1cbiAgICB0aGlzLnByb2plY3RpbGVzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmNhbm5vblJlY29pbCA9IDA7XG4gICAgdGhpcy5kcmFnZ2luZ1ByaXNtID0gbnVsbDtcbiAgICB0aGlzLnRlbGVtZXRyeVRpbWVyID0gMDtcbiAgICB0aGlzLnZlbG9jaXR5S21zID0gNC41O1xuICAgIHRoaXMuYW5nbGVEZWcgPSAwO1xuICAgIHRoaXMucHJpc20xQW5nbGVEZWcgPSAwO1xuICAgIHRoaXMucHJpc20yQW5nbGVEZWcgPSAwO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjZWxlc3RpYWxfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2NlbGVzdGlhbF9jaGFydC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VhcnRoX2dsb2JlJywgJ2Fzc2V0cy9zcHJpdGVzL2VhcnRoX2dsb2JlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnJhc3NfY2Fubm9uJywgJ2Fzc2V0cy9zcHJpdGVzL2JyYXNzX2Nhbm5vbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vb25fZ2xvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvbW9vbl9nbG9iZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dsYXNzX3ByaXNtJywgJ2Fzc2V0cy9zcHJpdGVzL2dsYXNzX3ByaXNtLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyAxLiBCYWNrZ3JvdW5kIHN0YXIgY2hhcnRcbiAgICB0aGlzLmJnU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NlbGVzdGlhbF9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBPcmJpdGFsIC8gQ2Fubm9uIFdvcmxkIENvbnRhaW5lclxuICAgIHRoaXMuZWFydGhDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNSk7XG5cbiAgICB0aGlzLm9yYml0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLndpbmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gRWFydGggZ2xvYmU6IGJvZHkgc3BoZXJlIGNlbnRlciBpbiA1MTJ4NTEyIHRleHR1cmUgaXMgKDI1NiwgMjk0KSwgcmFkaXVzIH4yMTdweFxuICAgIGNvbnN0IGVhcnRoU2NhbGUgPSBFQVJUSF9SQURJVVNfUFggLyAyMTc7XG4gICAgdGhpcy5lYXJ0aFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2VhcnRoX2dsb2JlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAyOTQgLyA1MTIpXG4gICAgICAuc2V0U2NhbGUoZWFydGhTY2FsZSk7XG5cbiAgICAvLyBNb3VudGFpbnRvcCBicmFzcyBjYW5ub24gcGVyY2hlZCBvbiBub3J0aC1wb2xlIHBlYWtcbiAgICB0aGlzLmNhbm5vblNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoLTIsIC1MQVVOQ0hfUkFESVVTX1BYIC0gMiwgJ2JyYXNzX2Nhbm5vbicpXG4gICAgICAuc2V0T3JpZ2luKDAuNDUsIDAuNzYpXG4gICAgICAuc2V0U2NhbGUoMC4yNCk7XG5cbiAgICAvLyBPcmJpdGluZyBNb29uXG4gICAgdGhpcy5tb29uU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLm1vb25PcmJpdFJhZGl1cywgMCwgJ21vb25fZ2xvYmUnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRTY2FsZSgwLjIxKTtcblxuICAgIHRoaXMuZWFydGhDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMub3JiaXRHZngsXG4gICAgICB0aGlzLndpbmRHZngsXG4gICAgICB0aGlzLmVhcnRoU3ByaXRlLFxuICAgICAgdGhpcy5jYW5ub25TcHJpdGUsXG4gICAgICB0aGlzLm1vb25TcHJpdGUsXG4gICAgICB0aGlzLmZ4R2Z4LFxuICAgIF0pO1xuXG4gICAgLy8gMy4gVHdpbi1QcmlzbSBPcHRpY2FsIEJlbmNoIENvbnRhaW5lclxuICAgIHRoaXMucHJpc21Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5wcmlzbUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnByaXNtMVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoLTE0MCwgMCwgJ2dsYXNzX3ByaXNtJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjU1KVxuICAgICAgLnNldFNjYWxlKDAuNDgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5wcmlzbTJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDEzNSwgMTYsICdnbGFzc19wcmlzbScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41NSlcbiAgICAgIC5zZXRTY2FsZSgwLjQ4KVxuICAgICAgLnNldEFuZ2xlKDE4MClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLnByaXNtQ29udGFpbmVyLmFkZChbdGhpcy5wcmlzbUdmeCwgdGhpcy5wcmlzbTFTcHJpdGUsIHRoaXMucHJpc20yU3ByaXRlXSk7XG5cbiAgICAvLyBEaXJlY3QgdG91Y2gvbW91c2UgZHJhZyBvbiBwcmlzbXNcbiAgICB0aGlzLnByaXNtMVNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdQcmlzbSA9IDE7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmRyYWdTdGFydEFuZ2xlID0gdGhpcy5wcmlzbTFBbmdsZURlZztcbiAgICB9KTtcbiAgICB0aGlzLnByaXNtMlNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdQcmlzbSA9IDI7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmRyYWdTdGFydEFuZ2xlID0gdGhpcy5wcmlzbTJBbmdsZURlZztcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nUHJpc20gfHwgIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICBjb25zdCBkZWx0YURlZyA9IE1hdGgucm91bmQoKHRoaXMuZHJhZ1N0YXJ0WSAtIHBvaW50ZXIueSkgKiAwLjQpO1xuICAgICAgY29uc3QgbmV4dEFuZ2xlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5kcmFnU3RhcnRBbmdsZSArIGRlbHRhRGVnLCAtNDUsIDQ1KTtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nUHJpc20gPT09IDEpIHtcbiAgICAgICAgdGhpcy5zZXRQcmlzbUFuZ2xlcyhuZXh0QW5nbGUsIHRoaXMucHJpc20yQW5nbGVEZWcsIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRQcmlzbUFuZ2xlcyh0aGlzLnByaXNtMUFuZ2xlRGVnLCBuZXh0QW5nbGUsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdQcmlzbSA9IG51bGw7XG4gICAgfSk7XG5cbiAgICAvLyBTZWVkIGFuaW1hdGVkIHdpbmQgc2hlYXIgd2lzcHNcbiAgICB0aGlzLmluaXRXaW5kV2lzcHMoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5hcHBseUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIE5vdGlmeSBtYWluL1VJIHRoYXQgUGhhc2VyIHNjZW5lIGlzIHJlYWR5XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc2NlbmU6cmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFdpbmRXaXNwcygpOiB2b2lkIHtcbiAgICB0aGlzLndpbmRXaXNwcyA9IFtdO1xuICAgIGZvciAobGV0IHogPSAwOyB6IDwgV0lORF9TSEVBUl9aT05FUy5sZW5ndGg7IHorKykge1xuICAgICAgY29uc3Qgem9uZSA9IFdJTkRfU0hFQVJfWk9ORVNbel07XG4gICAgICBjb25zdCBzcGFuID0gem9uZS5lbmRBbmdsZSAtIHpvbmUuc3RhcnRBbmdsZTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgICB0aGlzLndpbmRXaXNwcy5wdXNoKHtcbiAgICAgICAgICB6b25lSWR4OiB6LFxuICAgICAgICAgIGFuZ2xlOiB6b25lLnN0YXJ0QW5nbGUgKyBNYXRoLnJhbmRvbSgpICogc3BhbixcbiAgICAgICAgICByYWRpdXM6IFdJTkRfSU5ORVJfUiArIDMgKyBNYXRoLnJhbmRvbSgpICogKFdJTkRfT1VURVJfUiAtIFdJTkRfSU5ORVJfUiAtIDYpLFxuICAgICAgICAgIHNwZWVkOiAoMC4yOCArIE1hdGgucmFuZG9tKCkgKiAwLjM0KSAqIHpvbmUuZGlyZWN0aW9uLFxuICAgICAgICAgIGxlbmd0aDogMC4xMiArIE1hdGgucmFuZG9tKCkgKiAwLjE2LFxuICAgICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ1Nwcml0ZSB8fCAhdGhpcy5lYXJ0aENvbnRhaW5lcikgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuYmdTcHJpdGUuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBSZXNlcnZlIHRvcCBiYXIgKH42OHB4KSBhbmQgYm90dG9tIGRvY2sgKH4xMzVweCBvbiBkZXNrdG9wLCB+MTU1cHggb24gbmFycm93IHBob25lcylcbiAgICBjb25zdCBpc05hcnJvdyA9IHdpZHRoIDwgNzIwO1xuICAgIGNvbnN0IGlzU2hvcnQgPSBoZWlnaHQgPCA0NDA7XG4gICAgY29uc3QgdG9wUmVzZXJ2ZSA9IGlzU2hvcnQgPyA1MiA6IDc2O1xuICAgIGNvbnN0IGJvdHRvbVJlc2VydmUgPSBpc1Nob3J0ID8gMTA1IDogaXNOYXJyb3cgPyAxNjggOiAxNDY7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoZWlnaHQgLSB0b3BSZXNlcnZlIC0gYm90dG9tUmVzZXJ2ZSk7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjQwLCB3aWR0aCAtIDI0KTtcblxuICAgIHRoaXMuY2VudGVyWCA9IHdpZHRoICogMC41O1xuICAgIHRoaXMuY2VudGVyWSA9IHRvcFJlc2VydmUgKyBhdmFpbEggKiAwLjU7XG5cbiAgICAvLyBGaXQgYSB+NjgwcHggb3JiaXRhbCBkaWFtZXRlciBjb21mb3J0YWJseSBpbnNpZGUgdGhlIGF2YWlsYWJsZSBhcmVhXG4gICAgY29uc3QgZGVzaXJlZERpYW1ldGVyID0gNjYwO1xuICAgIHRoaXMud29ybGRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgTWF0aC5taW4oYXZhaWxXIC8gZGVzaXJlZERpYW1ldGVyLCBhdmFpbEggLyBkZXNpcmVkRGlhbWV0ZXIpLFxuICAgICAgMC40MixcbiAgICAgIDEuMjVcbiAgICApO1xuXG4gICAgdGhpcy5lYXJ0aENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSkuc2V0U2NhbGUodGhpcy53b3JsZFNjYWxlKTtcblxuICAgIC8vIFByaXNtIGJlbmNoIHNwYW5zIH42MjBweCB3aWRlIHggMzIwcHggdGFsbFxuICAgIGNvbnN0IHByaXNtU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIE1hdGgubWluKGF2YWlsVyAvIDY2MCwgYXZhaWxIIC8gMzQwKSxcbiAgICAgIDAuNDgsXG4gICAgICAxLjNcbiAgICApO1xuICAgIHRoaXMucHJpc21Db250YWluZXIuc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkpLnNldFNjYWxlKHByaXNtU2NhbGUpO1xuICB9XG5cbiAgcHVibGljIHNldExhYk1vZGUobW9kZTogTGFiTW9kZSk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5lYXJ0aENvbnRhaW5lci5zZXRWaXNpYmxlKG1vZGUgPT09ICdjYW5ub24nKTtcbiAgICB0aGlzLnByaXNtQ29udGFpbmVyLnNldFZpc2libGUobW9kZSA9PT0gJ3ByaXNtJyk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnbW9kZTpjaGFuZ2VkJywgbW9kZSk7XG4gICAgaWYgKG1vZGUgPT09ICdwcmlzbScpIHtcbiAgICAgIHRoaXMuZW1pdFByaXNtU3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0VmVsb2NpdHlLbXMoa21zOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZlbG9jaXR5S21zID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5DbGFtcChrbXMsIDIuMCwgMTQuMCkgKiAxMCkgLyAxMDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBbmdsZURlZyhkZWc6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYW5nbGVEZWcgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKGRlZywgLTUsIDIwKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0V2luZEVuYWJsZWQoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMud2luZEVuYWJsZWQgPSBlbmFibGVkO1xuICB9XG5cbiAgcHVibGljIHNldFByaXNtQW5nbGVzKHAxOiBudW1iZXIsIHAyOiBudW1iZXIsIGVtaXRVaVN5bmMgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMucHJpc20xQW5nbGVEZWcgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKHAxLCAtNDUsIDQ1KSk7XG4gICAgdGhpcy5wcmlzbTJBbmdsZURlZyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAocDIsIC00NSwgNDUpKTtcbiAgICB0aGlzLnByaXNtMVNwcml0ZS5zZXRBbmdsZSh0aGlzLnByaXNtMUFuZ2xlRGVnKTtcbiAgICB0aGlzLnByaXNtMlNwcml0ZS5zZXRBbmdsZSgxODAgKyB0aGlzLnByaXNtMkFuZ2xlRGVnKTtcbiAgICB0aGlzLmVtaXRQcmlzbVN0YXRlKGVtaXRVaVN5bmMpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0UHJpc21TdGF0ZShzeW5jU2xpZGVycyA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcDogUHJpc21TbmFwc2hvdCA9IGV2YWx1YXRlUHJpc21PcHRpY3ModGhpcy5wcmlzbTFBbmdsZURlZywgdGhpcy5wcmlzbTJBbmdsZURlZyk7XG4gICAgY29uc3QgbmV3bHlTb2x2ZWQgPSBzbmFwLnNvbHZlZCAmJiAhdGhpcy5wcmlzbVNvbHZlZDtcbiAgICBpZiAoc25hcC5zb2x2ZWQpIHtcbiAgICAgIHRoaXMucHJpc21Tb2x2ZWQgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdwcmlzbTp1cGRhdGUnLCB7IHNuYXAsIHN5bmNTbGlkZXJzLCBuZXdseVNvbHZlZCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmaXJlQ2Fubm9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGUgIT09ICdjYW5ub24nKSB7XG4gICAgICB0aGlzLnNldExhYk1vZGUoJ2Nhbm5vbicpO1xuICAgIH1cbiAgICAvLyBLZWVwIGF0IG1vc3QgNCB0cmFpbHMvcHJvamVjdGlsZXMgc28gdGhlIHNreSBzdGF5cyBjcmlzcCBhbmQgbGVnaWJsZVxuICAgIGlmICh0aGlzLnByb2plY3RpbGVzLmxlbmd0aCA+PSA0KSB7XG4gICAgICB0aGlzLnByb2plY3RpbGVzLnNoaWZ0KCk7XG4gICAgfVxuICAgIGNvbnN0IHByb2ogPSBjcmVhdGVQcm9qZWN0aWxlKHRoaXMubmV4dFByb2plY3RpbGVJZCsrLCB0aGlzLnZlbG9jaXR5S21zLCB0aGlzLmFuZ2xlRGVnKTtcbiAgICB0aGlzLnByb2plY3RpbGVzLnB1c2gocHJvaik7XG4gICAgdGhpcy5jYW5ub25SZWNvaWwgPSAxLjA7XG5cbiAgICAvLyBTcGF3biB3YXJtIGJyYXNzL3BhcmNobWVudCBtdXp6bGUgZmxhc2ggJiBzbW9rZSBwdWZmc1xuICAgIGNvbnN0IG11enpsZVggPSAxODtcbiAgICBjb25zdCBtdXp6bGVZID0gLUxBVU5DSF9SQURJVVNfUFggLSA0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgY29uc3Qgc3ByZWFkID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC45IC0gKHRoaXMuYW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IHNwZCA9IDI1ICsgTWF0aC5yYW5kb20oKSAqIDg1O1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IG11enpsZVgsXG4gICAgICAgIHk6IG11enpsZVksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhzcHJlYWQpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oc3ByZWFkKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICBjb2xvcjogaSA8IDUgPyAweGZmZTA4MiA6IDB4ZjRlOGMxLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnY2Fubm9uOmZpcmVkJywge1xuICAgICAgdmVsb2NpdHlLbXM6IHRoaXMudmVsb2NpdHlLbXMsXG4gICAgICBhbmdsZURlZzogdGhpcy5hbmdsZURlZyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhclByb2plY3RpbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucHJvamVjdGlsZXMgPSBbXTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRMYXRlc3RPcmJpdGFsU3RhdGUoKTogT3JiaXRhbFN0YXRlIHtcbiAgICBpZiAodGhpcy5wcm9qZWN0aWxlcy5sZW5ndGggPT09IDApIHJldHVybiAncmVhZHknO1xuICAgIHJldHVybiB0aGlzLnByb2plY3RpbGVzW3RoaXMucHJvamVjdGlsZXMubGVuZ3RoIC0gMV0uY2xhc3NpZmljYXRpb247XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlUHJvamVjdGlsZVBvc2l0aW9uKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgbGF0ZXN0ID0gdGhpcy5wcm9qZWN0aWxlc1t0aGlzLnByb2plY3RpbGVzLmxlbmd0aCAtIDFdO1xuICAgIGlmICghbGF0ZXN0KSByZXR1cm4geyB4OiAwLCB5OiAtTEFVTkNIX1JBRElVU19QWCB9O1xuICAgIHJldHVybiB7IHg6IE1hdGgucm91bmQobGF0ZXN0LngpLCB5OiBNYXRoLnJvdW5kKGxhdGVzdC55KSB9O1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBEZXRlcm1pbmlzdGljIHNpbXVsYXRpb24gc3RlcCAoY2FsbGVkIGJvdGggYnkgUGhhc2VyIHVwZGF0ZSBhbmQgd2luZG93LmdhbWUuc2ltKS5cbiAgICovXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgcG9sbGluZyAod2hlbiBwbGF5aW5nKVxuICAgIGlmICh0aGlzLnBsYXlpbmcgJiYgIXRoaXMuc2ltUGF1c2VkKSB7XG4gICAgICB0aGlzLnBvbGxHYW1lcGFkKGR0KTtcbiAgICB9XG5cbiAgICAvLyBNb29uIHNtb290aGx5IG9yYml0cyBFYXJ0aCBldmVuIG9uIHRpdGxlIHNjcmVlbiBmb3IgYSBsaXZpbmcgd29ybGQhXG4gICAgdGhpcy5tb29uQW5nbGUgKz0gZHQgKiAwLjE2O1xuICAgIGNvbnN0IG14ID0gTWF0aC5jb3ModGhpcy5tb29uQW5nbGUpICogdGhpcy5tb29uT3JiaXRSYWRpdXM7XG4gICAgY29uc3QgbXkgPSBNYXRoLnNpbih0aGlzLm1vb25BbmdsZSkgKiB0aGlzLm1vb25PcmJpdFJhZGl1cztcbiAgICB0aGlzLm1vb25TcHJpdGUuc2V0UG9zaXRpb24obXgsIG15KTtcblxuICAgIC8vIFVwZGF0ZSBjYW5ub24gYW5nbGUgJiByZWNvaWxcbiAgICB0aGlzLmNhbm5vblJlY29pbCA9IE1hdGgubWF4KDAsIHRoaXMuY2Fubm9uUmVjb2lsIC0gZHQgKiA0LjUpO1xuICAgIHRoaXMuY2Fubm9uU3ByaXRlLnNldFBvc2l0aW9uKC0yIC0gdGhpcy5jYW5ub25SZWNvaWwgKiA3LCAtTEFVTkNIX1JBRElVU19QWCAtIDIpO1xuICAgIHRoaXMuY2Fubm9uU3ByaXRlLnNldEFuZ2xlKC10aGlzLmFuZ2xlRGVnKTtcblxuICAgIC8vIEFkdmFuY2Ugd2luZCBzaGVhciB3aXNwc1xuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndpbmRXaXNwcykge1xuICAgICAgY29uc3Qgem9uZSA9IFdJTkRfU0hFQVJfWk9ORVNbdy56b25lSWR4XTtcbiAgICAgIHcuYW5nbGUgKz0gdy5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHpvbmUuZGlyZWN0aW9uID4gMCAmJiB3LmFuZ2xlID4gem9uZS5lbmRBbmdsZSkge1xuICAgICAgICB3LmFuZ2xlID0gem9uZS5zdGFydEFuZ2xlO1xuICAgICAgfSBlbHNlIGlmICh6b25lLmRpcmVjdGlvbiA8IDAgJiYgdy5hbmdsZSA8IHpvbmUuc3RhcnRBbmdsZSkge1xuICAgICAgICB3LmFuZ2xlID0gem9uZS5lbmRBbmdsZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIGJ1cnN0IHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHB0LmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocHQubGlmZSA+PSBwdC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHB0LnggKz0gcHQudnggKiBkdDtcbiAgICAgICAgcHQueSArPSBwdC52eSAqIGR0O1xuICAgICAgICBwdC52eCAqPSAwLjk2O1xuICAgICAgICBwdC52eSAqPSAwLjk2O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN0ZXAgYWN0aXZlIHByb2plY3RpbGVzXG4gICAgaWYgKCF0aGlzLnNpbVBhdXNlZCkge1xuICAgICAgZm9yIChjb25zdCBwcm9qIG9mIHRoaXMucHJvamVjdGlsZXMpIHtcbiAgICAgICAgaWYgKCFwcm9qLmFjdGl2ZSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHJlcyA9IHN0ZXBQcm9qZWN0aWxlKHByb2osIGR0LCB0aGlzLndpbmRFbmFibGVkKTtcblxuICAgICAgICBpZiAocmVzLmVudGVyZWRXaW5kTm93KSB7XG4gICAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgncHJvamVjdGlsZTp3aW5kJywgeyBzaG93VGlwOiAhdGhpcy5zaG93bldpbmRUaXAgfSk7XG4gICAgICAgICAgdGhpcy5zaG93bldpbmRUaXAgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIGlmIChwcm9qLmluV2luZFNoZWFyICYmIE1hdGgucmFuZG9tKCkgPCAwLjQ1KSB7XG4gICAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICB4OiBwcm9qLngsXG4gICAgICAgICAgICB5OiBwcm9qLnksXG4gICAgICAgICAgICB2eDogLXByb2oudnggKiAwLjE1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAsXG4gICAgICAgICAgICB2eTogLXByb2oudnkgKiAwLjE1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAsXG4gICAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgICAgbWF4TGlmZTogMC4zNSxcbiAgICAgICAgICAgIHNpemU6IDIuMixcbiAgICAgICAgICAgIGNvbG9yOiAweDVlZWFkNCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAocmVzLmNyYXNoZWROb3cpIHtcbiAgICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IDEyOyBrKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgICAgIGNvbnN0IHNwZCA9IDIwICsgTWF0aC5yYW5kb20oKSAqIDU1O1xuICAgICAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICAgIHg6IHByb2oueCxcbiAgICAgICAgICAgICAgeTogcHJvai55LFxuICAgICAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICAgIG1heExpZmU6IDAuNDIsXG4gICAgICAgICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgICAgICAgIGNvbG9yOiAweGZiYmYyNCxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdwcm9qZWN0aWxlOmltcGFjdCcpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChyZXMubmV3bHlDbGFzc2lmaWVkKSB7XG4gICAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnb3JiaXRhbDpjbGFzc2lmaWVkJywge1xuICAgICAgICAgICAgY2xhc3NpZmljYXRpb246IHJlcy5uZXdseUNsYXNzaWZpZWQsXG4gICAgICAgICAgICBwcm9qZWN0aWxlOiBwcm9qLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHZlY3RvciBsYXllcnNcbiAgICBpZiAodGhpcy5tb2RlID09PSAnY2Fubm9uJykge1xuICAgICAgdGhpcy5kcmF3T3JiaXRhbFNjZW5lKG14LCBteSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd1ByaXNtU2NlbmUoKTtcbiAgICB9XG5cbiAgICAvLyBFbWl0IEhVRCB0ZWxlbWV0cnkgYXQgfjEyIEh6XG4gICAgdGhpcy50ZWxlbWV0cnlUaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy50ZWxlbWV0cnlUaW1lciA+PSAwLjA4KSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeVRpbWVyID0gMDtcbiAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYXhYID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gfHwgMCkgPiAwLjI1ID8gcGFkLmF4ZXNbMF0gOiAwO1xuICAgIGNvbnN0IGF4WSA9IE1hdGguYWJzKHBhZC5heGVzWzFdIHx8IDApID4gMC4yNSA/IHBhZC5heGVzWzFdIDogMDtcblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICdjYW5ub24nKSB7XG4gICAgICBpZiAoYXhZICE9PSAwKSB7XG4gICAgICAgIHRoaXMuc2V0VmVsb2NpdHlLbXModGhpcy52ZWxvY2l0eUttcyAtIGF4WSAqIGR0ICogMy41KTtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnY29udHJvbHM6c3luYycpO1xuICAgICAgfVxuICAgICAgaWYgKGF4WCAhPT0gMCkge1xuICAgICAgICB0aGlzLnNldEFuZ2xlRGVnKHRoaXMuYW5nbGVEZWcgKyBheFggKiBkdCAqIDE1KTtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnY29udHJvbHM6c3luYycpO1xuICAgICAgfVxuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkICYmIHRoaXMuZ2FtZXBhZENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjQ7XG4gICAgICAgIHRoaXMuZmlyZUNhbm5vbigpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYXhYICE9PSAwIHx8IGF4WSAhPT0gMCkge1xuICAgICAgICB0aGlzLnNldFByaXNtQW5nbGVzKFxuICAgICAgICAgIHRoaXMucHJpc20xQW5nbGVEZWcgKyBheFggKiBkdCAqIDM1LFxuICAgICAgICAgIHRoaXMucHJpc20yQW5nbGVEZWcgLSBheFkgKiBkdCAqIDM1LFxuICAgICAgICAgIHRydWVcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRUZWxlbWV0cnkoKTogdm9pZCB7XG4gICAgY29uc3QgbGF0ZXN0ID0gdGhpcy5wcm9qZWN0aWxlc1t0aGlzLnByb2plY3RpbGVzLmxlbmd0aCAtIDFdO1xuICAgIGxldCBzbmFwOiBUZWxlbWV0cnlTbmFwc2hvdDtcbiAgICBpZiAoIWxhdGVzdCkge1xuICAgICAgc25hcCA9IHtcbiAgICAgICAgc3BlZWRLbXM6IDAsXG4gICAgICAgIGFsdGl0dWRlS206IGNvbXB1dGVBbHRpdHVkZUttKExBVU5DSF9SQURJVVNfUFgpLFxuICAgICAgICBncmF2aXR5RzogY29tcHV0ZUdyYXZpdHlHKExBVU5DSF9SQURJVVNfUFgpLFxuICAgICAgICBvcmJpdHNDb21wbGV0ZWQ6IDAsXG4gICAgICAgIHN0YXRlOiAncmVhZHknLFxuICAgICAgICBpbldpbmRTaGVhcjogZmFsc2UsXG4gICAgICAgIGFjdGl2ZVByb2plY3RpbGVzOiAwLFxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgciA9IE1hdGguaHlwb3QobGF0ZXN0LngsIGxhdGVzdC55KTtcbiAgICAgIGNvbnN0IHNwZWVkID0gbGF0ZXN0LmFjdGl2ZSA/IE1hdGguaHlwb3QobGF0ZXN0LnZ4LCBsYXRlc3QudnkpICogS01TX1BFUl9TSU0gOiAwO1xuICAgICAgc25hcCA9IHtcbiAgICAgICAgc3BlZWRLbXM6IHNwZWVkLFxuICAgICAgICBhbHRpdHVkZUttOiBjb21wdXRlQWx0aXR1ZGVLbShyKSxcbiAgICAgICAgZ3Jhdml0eUc6IGNvbXB1dGVHcmF2aXR5RyhyKSxcbiAgICAgICAgb3JiaXRzQ29tcGxldGVkOiBsYXRlc3Qub3JiaXRzQ29tcGxldGVkLFxuICAgICAgICBzdGF0ZTogbGF0ZXN0LmNsYXNzaWZpY2F0aW9uLFxuICAgICAgICBpbldpbmRTaGVhcjogbGF0ZXN0LmluV2luZFNoZWFyLFxuICAgICAgICBhY3RpdmVQcm9qZWN0aWxlczogdGhpcy5wcm9qZWN0aWxlcy5maWx0ZXIoKHApID0+IHAuYWN0aXZlKS5sZW5ndGgsXG4gICAgICB9O1xuICAgIH1cbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0ZWxlbWV0cnk6dXBkYXRlJywgc25hcCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdGFsU2NlbmUobXg6IG51bWJlciwgbXk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLm9yYml0R2Z4O1xuICAgIGNvbnN0IHdnID0gdGhpcy53aW5kR2Z4O1xuICAgIGNvbnN0IGZ4ID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgd2cuY2xlYXIoKTtcbiAgICBmeC5jbGVhcigpO1xuXG4gICAgLy8gMS4gU3VidGxlIGJyYXNzIGNlbGVzdGlhbCByaW5ncyAoRWFydGggYXRtb3NwaGVyZSBoYWxvICsgTW9vbiBvcmJpdCByaW5nKVxuICAgIGcubGluZVN0eWxlKDEuNCwgMHg1ZWVhZDQsIDAuMTYpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIEVBUlRIX1JBRElVU19QWCArIDI4KTtcblxuICAgIC8vIE1vb24gb3JiaXQgZGFzaGVkIHJpbmdcbiAgICBnLmxpbmVTdHlsZSgxLjQsIDB4ZTZiODVjLCAwLjI0KTtcbiAgICBjb25zdCBtb29uU2VncyA9IDcyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbW9vblNlZ3M7IGkgKz0gMikge1xuICAgICAgY29uc3QgYTAgPSAoaSAvIG1vb25TZWdzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgYTEgPSAoKGkgKyAxKSAvIG1vb25TZWdzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKDAsIDAsIHRoaXMubW9vbk9yYml0UmFkaXVzLCBhMCwgYTEpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGdyYXZpdHkgdGV0aGVyIGJldHdlZW4gRWFydGggYW5kIE1vb24gKHVuaWZ5aW5nIHRlcnJlc3RyaWFsICYgY2VsZXN0aWFsIGdyYXZpdHkhKVxuICAgIGcubGluZVN0eWxlKDEuNSwgMHhlNmI4NWMsIDAuMjIpO1xuICAgIGcubGluZUJldHdlZW4oMCwgMCwgbXgsIG15KTtcblxuICAgIC8vIDIuIFdpbmQgU2hlYXIgQXRtb3NwaGVyaWMgRHJhZyBab25lcyAoc3dpcmxpbmcgcGFydGljbGUgd2lzcHMgJiBkdXN0IHRyYWlscylcbiAgICBpZiAodGhpcy53aW5kRW5hYmxlZCkge1xuICAgICAgZm9yIChjb25zdCB6b25lIG9mIFdJTkRfU0hFQVJfWk9ORVMpIHtcbiAgICAgICAgLy8gU29mdCB0cmFuc2x1Y2VudCB3aW5kIHNoZWFyIGJhbmRcbiAgICAgICAgd2cubGluZVN0eWxlKFdJTkRfT1VURVJfUiAtIFdJTkRfSU5ORVJfUiwgMHg1ZWVhZDQsIDAuMDg1KTtcbiAgICAgICAgd2cuYmVnaW5QYXRoKCk7XG4gICAgICAgIHdnLmFyYygwLCAwLCAoV0lORF9JTk5FUl9SICsgV0lORF9PVVRFUl9SKSAqIDAuNSwgem9uZS5zdGFydEFuZ2xlLCB6b25lLmVuZEFuZ2xlKTtcbiAgICAgICAgd2cuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIENyaXNwIGVuZ3JhdmVkIG91dGVyL2lubmVyIGJvdW5kYXJ5IGxpbmVzXG4gICAgICAgIHdnLmxpbmVTdHlsZSgxLCAweDVlZWFkNCwgMC4yNSk7XG4gICAgICAgIHdnLmJlZ2luUGF0aCgpO1xuICAgICAgICB3Zy5hcmMoMCwgMCwgV0lORF9PVVRFUl9SLCB6b25lLnN0YXJ0QW5nbGUsIHpvbmUuZW5kQW5nbGUpO1xuICAgICAgICB3Zy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN3aXJsaW5nIHdpbmQgd2lzcHMgJiBkcmlmdGluZyBkdXN0IHRyYWlsc1xuICAgICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2luZFdpc3BzKSB7XG4gICAgICAgIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAzLjUgKyB3LnBoYXNlKSAqIDIuMjtcbiAgICAgICAgY29uc3QgciA9IHcucmFkaXVzICsgd29iYmxlO1xuICAgICAgICBjb25zdCBhU3RhcnQgPSB3LmFuZ2xlO1xuICAgICAgICBjb25zdCBhRW5kID0gdy5hbmdsZSArIHcubGVuZ3RoICogKHcuc3BlZWQgPiAwID8gMSA6IC0xKTtcbiAgICAgICAgd2cubGluZVN0eWxlKDEuOCwgMHhhN2YzZDAsIHcuYWxwaGEpO1xuICAgICAgICB3Zy5iZWdpblBhdGgoKTtcbiAgICAgICAgd2cuYXJjKDAsIDAsIHIsIE1hdGgubWluKGFTdGFydCwgYUVuZCksIE1hdGgubWF4KGFTdGFydCwgYUVuZCkpO1xuICAgICAgICB3Zy5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gVGlueSBkdXN0IG1vdGUgYXQgbGVhZGluZyBlZGdlIG9mIHdpc3BcbiAgICAgICAgd2cuZmlsbFN0eWxlKDB4ZjRlOGMxLCB3LmFscGhhICogMC45KTtcbiAgICAgICAgd2cuZmlsbENpcmNsZShNYXRoLmNvcyhhRW5kKSAqIHIsIE1hdGguc2luKGFFbmQpICogciwgMS41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBTaG9ydCBwcmVkaWN0ZWQgYWltIGFyYyBmcm9tIGNhbm5vbiBtdXp6bGVcbiAgICBjb25zdCBhcmNQdHMgPSBwcmVkaWN0U2hvcnRBcmModGhpcy52ZWxvY2l0eUttcywgdGhpcy5hbmdsZURlZywgdGhpcy53aW5kRW5hYmxlZCwgMjQpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgYXJjUHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gaSAvIGFyY1B0cy5sZW5ndGgpICogMC42NTtcbiAgICAgIGZ4LmZpbGxTdHlsZSgweGZmZTA4YSwgYWxwaGEpO1xuICAgICAgZnguZmlsbENpcmNsZShhcmNQdHNbaV0ueCwgYXJjUHRzW2ldLnksIDIuMik7XG4gICAgfVxuXG4gICAgLy8gNC4gUHJvamVjdGlsZSBsdW1pbm91cyBvcmJpdGFsIHRyYWlscyAmIGNhbm5vbmJhbGxzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHJvamVjdGlsZXMpIHtcbiAgICAgIGNvbnN0IGNvbG9yID0gdGhpcy5jb2xvckZvclN0YXRlKHAuY2xhc3NpZmljYXRpb24pO1xuICAgICAgY29uc3QgcHRzID0gcC50cmFpbDtcbiAgICAgIGlmIChwdHMubGVuZ3RoID4gMSkge1xuICAgICAgICAvLyBPdXRlciBsdW1pbm91cyBnbG93IHN0cm9rZVxuICAgICAgICBmeC5saW5lU3R5bGUoNSwgY29sb3IsIHAuYWN0aXZlID8gMC4yNCA6IDAuMTIpO1xuICAgICAgICBmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgZngubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgZngubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICAgIH1cbiAgICAgICAgZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIENyaXNwIHZlY3RvciBjb3JlIHRyYWlsXG4gICAgICAgIGZ4LmxpbmVTdHlsZSgyLjIsIGNvbG9yLCBwLmFjdGl2ZSA/IDAuOTIgOiAwLjQ4KTtcbiAgICAgICAgZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZ4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGZ4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgICB9XG4gICAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHAuYWN0aXZlKSB7XG4gICAgICAgIC8vIEdyYXZpdHkgcHVsbCB2ZWN0b3IgbGluZSBmcm9tIGFjdGl2ZSBjYW5ub25iYWxsIHRvd2FyZCBFYXJ0aCBjZW50ZXJcbiAgICAgICAgZngubGluZVN0eWxlKDEuMywgMHg1ZWVhZDQsIDAuMzQpO1xuICAgICAgICBmeC5saW5lQmV0d2VlbihwLngsIHAueSwgMCwgMCk7XG5cbiAgICAgICAgLy8gR2xvd2luZyBicmFzcyBjYW5ub25iYWxsXG4gICAgICAgIGZ4LmZpbGxTdHlsZShjb2xvciwgMC4zKTtcbiAgICAgICAgZnguZmlsbENpcmNsZShwLngsIHAueSwgMTEpO1xuICAgICAgICBmeC5maWxsU3R5bGUoMHhmZmUwOGEsIDEpO1xuICAgICAgICBmeC5maWxsQ2lyY2xlKHAueCwgcC55LCA1LjUpO1xuICAgICAgICBmeC5saW5lU3R5bGUoMS41LCAweDBiMTMyYiwgMC45KTtcbiAgICAgICAgZnguc3Ryb2tlQ2lyY2xlKHAueCwgcC55LCA1LjUpO1xuICAgICAgfSBlbHNlIGlmIChwLmNyYXNoZWQpIHtcbiAgICAgICAgLy8gSW1wYWN0IG1hcmsgb24gRWFydGgncyBzdXJmYWNlXG4gICAgICAgIGZ4LmZpbGxTdHlsZSgweGZiYmYyNCwgMC44NSk7XG4gICAgICAgIGZ4LmZpbGxDaXJjbGUocC54LCBwLnksIDQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIEJ1cnN0IHBhcnRpY2xlcyAobXV6emxlIGZsYXNoLCB3aW5kIHNwYXJrcywgaW1wYWN0IGR1c3QpXG4gICAgZm9yIChjb25zdCBwdCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYSA9IDEgLSBwdC5saWZlIC8gcHQubWF4TGlmZTtcbiAgICAgIGZ4LmZpbGxTdHlsZShwdC5jb2xvciwgYSk7XG4gICAgICBmeC5maWxsQ2lyY2xlKHB0LngsIHB0LnksIHB0LnNpemUgKiBhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQcmlzbVNjZW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnByaXNtR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHNuYXAgPSBldmFsdWF0ZVByaXNtT3B0aWNzKHRoaXMucHJpc20xQW5nbGVEZWcsIHRoaXMucHJpc20yQW5nbGVEZWcpO1xuICAgIGNvbnN0IHAxeCA9IC0xNDA7XG4gICAgY29uc3QgcDF5ID0gMDtcbiAgICBjb25zdCBwMnggPSAxMzU7XG4gICAgY29uc3QgcDJ5ID0gMTY7XG5cbiAgICAvLyBTdWJ0bGUgYnJhc3Mgb3B0aWNhbCBiZW5jaCBwbGF0ZSB1bmRlcm5lYXRoXG4gICAgZy5saW5lU3R5bGUoMS41LCAweGU2Yjg1YywgMC4zNSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMjk1LCAtMTM1LCA1OTAsIDI3MCwgMTQpO1xuXG4gICAgLy8gTGVmdCBzdW5saWdodCBhcGVydHVyZSAod2luZG93IHNodXR0ZXIgc2xpdClcbiAgICBnLmZpbGxTdHlsZSgweDFlMmU1NCwgMC45NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLTI5MCwgLTQ1LCAyMiwgOTAsIDQpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4ZTZiODVjLCAwLjg1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0yOTAsIC00NSwgMjIsIDkwLCA0KTtcbiAgICAvLyBXYXJtIHN1bmxpdCBzbGl0IGdsb3dcbiAgICBnLmZpbGxTdHlsZSgweGZmZjdkNiwgMC45NSk7XG4gICAgZy5maWxsUmVjdCgtMjcyLCAtNiwgOCwgMTIpO1xuXG4gICAgLy8gSW5jb21pbmcgcHVyZSB3aGl0ZSBzdW5saWdodCBiZWFtIGZyb20gc2h1dHRlciB0byBQcmlzbSAxXG4gICAgZy5saW5lU3R5bGUoMTIsIDB4ZmZmOGRjLCAwLjIyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKC0yNjgsIDAsIHAxeCAtIDE2LCBwMXkpO1xuICAgIGcubGluZVN0eWxlKDUsIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKC0yNjgsIDAsIHAxeCAtIDE2LCBwMXkpO1xuXG4gICAgLy8gUmVmcmFjdGVkIHJheXMgZXhpdGluZyBQcmlzbSAxXG4gICAgY29uc3QgYmFzZVRpbHQgPSAoKHRoaXMucHJpc20xQW5nbGVEZWcgLSAyMikgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCBzcHJlYWRGYWN0b3IgPSAwLjAyMiArIHNuYXAuc3BsaXRRdWFsaXR5ICogMC4wMzY7XG4gICAgY29uc3QgcmF5SGl0c1ByaXNtMiA9IHNuYXAuc3BsaXRRdWFsaXR5ID4gMC4zNTtcblxuICAgIGNvbnN0IHAySW1wYWN0WTogbnVtYmVyW10gPSBbXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgU1BFQ1RSVU1fQ09MT1JTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBub3JtID0gKGkgLSAzKSAvIDM7IC8vIC0xIChyZWQpIHRvICsxICh2aW9sZXQpXG4gICAgICBjb25zdCBhbmdsZSA9IDAuMDU1ICsgYmFzZVRpbHQgKiAwLjcyICsgbm9ybSAqIHNwcmVhZEZhY3RvciAqIDIuMTU7XG4gICAgICBjb25zdCBkaXN0ID0gcmF5SGl0c1ByaXNtMiA/IChwMnggLSBwMXggLSAxNikgOiAzNDA7XG4gICAgICBjb25zdCBlbmRYID0gcDF4ICsgMTIgKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0O1xuICAgICAgY29uc3QgZW5kWSA9IHAxeSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3Q7XG4gICAgICBwMkltcGFjdFkucHVzaChlbmRZKTtcblxuICAgICAgY29uc3QgY29sID0gU1BFQ1RSVU1fQ09MT1JTW2ldO1xuICAgICAgY29uc3QgYmVhbUFscGhhID0gMC4zNSArIHNuYXAuc3BsaXRRdWFsaXR5ICogMC42NTtcbiAgICAgIGcubGluZVN0eWxlKDcsIGNvbCwgYmVhbUFscGhhICogMC4yOCk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHAxeCArIDEwLCBwMXksIGVuZFgsIGVuZFkpO1xuICAgICAgZy5saW5lU3R5bGUoMi42LCBjb2wsIGJlYW1BbHBoYSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHAxeCArIDEwLCBwMXksIGVuZFgsIGVuZFkpO1xuICAgIH1cblxuICAgIC8vIFJpZ2h0IGNyeXN0YWwgdGFyZ2V0IHNjcmVlblxuICAgIGNvbnN0IHRhcmdldFggPSAyNzQ7XG4gICAgY29uc3QgdGFyZ2V0WSA9IDE2O1xuICAgIGcuZmlsbFN0eWxlKDB4MTYyNTQ3LCAwLjkyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0YXJnZXRYIC0gOCwgLTUwLCAxOCwgMTMyLCA2KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBzbmFwLnNvbHZlZCA/IDB4NWVlYWQ0IDogMHhlNmI4NWMsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh0YXJnZXRYIC0gOCwgLTUwLCAxOCwgMTMyLCA2KTtcblxuICAgIC8vIEV4aXRpbmcgYmVhbXMgZnJvbSBQcmlzbSAyIHRvd2FyZCB0YXJnZXQgc2NyZWVuXG4gICAgaWYgKHJheUhpdHNQcmlzbTIpIHtcbiAgICAgIGNvbnN0IHAyRXJyID0gKCh0aGlzLnByaXNtMkFuZ2xlRGVnICsgMjIpICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBpZiAoc25hcC5yZWNvbWJpbmVRdWFsaXR5ID4gMC43Mikge1xuICAgICAgICAvLyBSZWNvbWJpbmVkIGRhenpsaW5nIHdoaXRlIHN1bmxpZ2h0IGJlYW0hXG4gICAgICAgIGNvbnN0IG91dFkgPSB0YXJnZXRZICsgTWF0aC5zaW4ocDJFcnIpICogOTA7XG4gICAgICAgIGcubGluZVN0eWxlKDE4LCAweGZmZmZmZiwgMC4yMiAqIHNuYXAucmVjb21iaW5lUXVhbGl0eSk7XG4gICAgICAgIGcubGluZUJldHdlZW4ocDJ4ICsgMTQsIHAyeSwgdGFyZ2V0WCAtIDYsIG91dFkpO1xuICAgICAgICBnLmxpbmVTdHlsZSg2LjUsIDB4ZmZmZGYwLCAwLjk2KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihwMnggKyAxNCwgcDJ5LCB0YXJnZXRYIC0gNiwgb3V0WSk7XG5cbiAgICAgICAgLy8gUmFkaWFudCBzdGFyIGdsb3cgb24gdGFyZ2V0IHNjcmVlbiB3aGVuIHNvbHZlZCFcbiAgICAgICAgaWYgKHNuYXAuc29sdmVkKSB7XG4gICAgICAgICAgY29uc3QgcHVsc2UgPSAxNCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiA1KSAqIDM7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMzUpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZSh0YXJnZXRYIC0gNiwgb3V0WSwgcHVsc2UpO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4NWVlYWQ0LCAwLjg1KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUodGFyZ2V0WCAtIDYsIG91dFksIDUuNSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFBhcnRpYWxseSBtaXNhbGlnbmVkOiBjb2xvcmVkIHJheXMgc2NhdHRlciBvdXQgb2YgUHJpc20gMlxuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IFNQRUNUUlVNX0NPTE9SUy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGNvbnN0IG5vcm0gPSAoaSAtIDMpIC8gMztcbiAgICAgICAgICBjb25zdCBvdXRBbmdsZSA9IHAyRXJyICogMC45NSArIG5vcm0gKiAoMSAtIHNuYXAucmVjb21iaW5lUXVhbGl0eSkgKiAwLjM1O1xuICAgICAgICAgIGNvbnN0IHN5ID0gUGhhc2VyLk1hdGguQ2xhbXAocDJJbXBhY3RZW2ldLCBwMnkgLSAzOCwgcDJ5ICsgMzgpO1xuICAgICAgICAgIGNvbnN0IGV4ID0gdGFyZ2V0WCAtIDY7XG4gICAgICAgICAgY29uc3QgZXkgPSBzeSArIE1hdGguc2luKG91dEFuZ2xlKSAqIChleCAtIHAyeCk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMi4yLCBTUEVDVFJVTV9DT0xPUlNbaV0sIDAuNzgpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4ocDJ4ICsgMTIsIHN5LCBleCwgZXkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb2xvckZvclN0YXRlKHN0YXRlOiBPcmJpdGFsU3RhdGUpOiBudW1iZXIge1xuICAgIHN3aXRjaCAoc3RhdGUpIHtcbiAgICAgIGNhc2UgJ2NpcmN1bGFyJzpcbiAgICAgICAgcmV0dXJuIDB4NWVlYWQ0O1xuICAgICAgY2FzZSAnZWxsaXB0aWNhbCc6XG4gICAgICAgIHJldHVybiAweGMwODRmYztcbiAgICAgIGNhc2UgJ2VzY2FwZSc6XG4gICAgICAgIHJldHVybiAweDg2ZWZhYztcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHJldHVybiAweGZiYmYyNDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IE9yYml0YWxTdGF0ZSwgUHJpc21TbmFwc2hvdCwgUHJvamVjdGlsZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuLyoqXG4gKiBQaHlzaWNhbCBzY2FsaW5nIGNvbnN0YW50cyBsaW5raW5nIHJlYWwgRWFydGggdmFsdWVzIChrbSwga20vcylcbiAqIHRvIGNyaXNwIDJEIG9yYml0YWwgd29ybGQgY29vcmRpbmF0ZXMgKHBpeGVscywgc2Vjb25kcykuXG4gKi9cbmV4cG9ydCBjb25zdCBFQVJUSF9SQURJVVNfUFggPSAxMTQ7XG5leHBvcnQgY29uc3QgTU9VTlRBSU5fSEVJR0hUX1BYID0gMjg7XG5leHBvcnQgY29uc3QgTEFVTkNIX1JBRElVU19QWCA9IEVBUlRIX1JBRElVU19QWCArIE1PVU5UQUlOX0hFSUdIVF9QWDsgLy8gMTQyIHB4XG5cbi8vIENpcmN1bGFyIHZlbG9jaXR5IGF0IGxhdW5jaCByYWRpdXMgaXMgdHVuZWQgdG8gMTAwIHB4L3MgLT4gcGVyaW9kIH44LjkycyAoY3Jpc3AgJiB3YXRjaGFibGUhKVxuZXhwb3J0IGNvbnN0IENJUkNVTEFSX1NQRUVEX1NJTSA9IDEwMDtcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9TUEVFRF9LTVMgPSA3LjkxO1xuZXhwb3J0IGNvbnN0IFNJTV9QRVJfS01TID0gQ0lSQ1VMQVJfU1BFRURfU0lNIC8gQ0lSQ1VMQVJfU1BFRURfS01TO1xuZXhwb3J0IGNvbnN0IEtNU19QRVJfU0lNID0gQ0lSQ1VMQVJfU1BFRURfS01TIC8gQ0lSQ1VMQVJfU1BFRURfU0lNO1xuXG4vLyBTdGFuZGFyZCBncmF2aXRhdGlvbmFsIHBhcmFtZXRlciBtdSA9IEcgKiBNX2VhcnRoIGluIHNpbXVsYXRpb24gdW5pdHMgKHB4XjMgLyBzXjIpXG5leHBvcnQgY29uc3QgTVVfU0lNID0gQ0lSQ1VMQVJfU1BFRURfU0lNICogQ0lSQ1VMQVJfU1BFRURfU0lNICogTEFVTkNIX1JBRElVU19QWDsgLy8gMSw0MjAsMDAwXG5leHBvcnQgY29uc3QgRVNDQVBFX1NQRUVEX0tNUyA9IENJUkNVTEFSX1NQRUVEX0tNUyAqIE1hdGguU1FSVDI7IC8vIH4xMS4xOSBrbS9zXG5cbi8vIFJlYWwgRWFydGggcmFkaXVzIGluIGttIGZvciBhbHRpdHVkZSBkaXNwbGF5XG5leHBvcnQgY29uc3QgRUFSVEhfUkFESVVTX0tNID0gNjM3MTtcbi8vIFZpc3VhbCBhbHRpdHVkZSBzY2FsZSBzbyBtb3VudGFpbiBsYXVuY2ggbG9va3MgbGlrZSBoaWdoLWFsdGl0dWRlIHRob3VnaHQgZXhwZXJpbWVudCAofjIwMCBrbSlcbmV4cG9ydCBjb25zdCBLTV9QRVJfUFggPSAyNDtcblxuLy8gVXBwZXItYXRtb3NwaGVyZSB3aW5kIHNoZWFyIGJhbmQgKGJldHdlZW4gc3VyZmFjZSBhbmQganVzdCBiZWxvdyBjbGVhbiBjaXJjdWxhciBvcmJpdCBhbHRpdHVkZSlcbmV4cG9ydCBjb25zdCBXSU5EX0lOTkVSX1IgPSBFQVJUSF9SQURJVVNfUFggKyA0O1xuZXhwb3J0IGNvbnN0IFdJTkRfT1VURVJfUiA9IEVBUlRIX1JBRElVU19QWCArIDI2O1xuXG5leHBvcnQgaW50ZXJmYWNlIFdpbmRTaGVhclpvbmUge1xuICBzdGFydEFuZ2xlOiBudW1iZXI7IC8vIHJhZGlhbnMsIDAgPSByaWdodCwgLVBJLzIgPSB0b3BcbiAgZW5kQW5nbGU6IG51bWJlcjtcbiAgc3RyZW5ndGg6IG51bWJlcjsgICAvLyB0YW5nZW50aWFsIHdpbmQgcHVzaCArIGRyYWcgaW50ZW5zaXR5XG4gIGRpcmVjdGlvbjogMSB8IC0xOyAgLy8gMSA9IGNsb2Nrd2lzZSwgLTEgPSBjb3VudGVyLWNsb2Nrd2lzZVxufVxuXG5leHBvcnQgY29uc3QgV0lORF9TSEVBUl9aT05FUzogV2luZFNoZWFyWm9uZVtdID0gW1xuICB7IHN0YXJ0QW5nbGU6IC0wLjc1LCBlbmRBbmdsZTogMC41NSwgc3RyZW5ndGg6IDEuMCwgZGlyZWN0aW9uOiAtMSB9LFxuICB7IHN0YXJ0QW5nbGU6IDEuMzUsIGVuZEFuZ2xlOiAyLjY1LCBzdHJlbmd0aDogMC45LCBkaXJlY3Rpb246IDEgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1BvaW50SW5XaW5kU2hlYXIoZHg6IG51bWJlciwgZHk6IG51bWJlcik6IFdpbmRTaGVhclpvbmUgfCBudWxsIHtcbiAgY29uc3QgciA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgaWYgKHIgPCBXSU5EX0lOTkVSX1IgfHwgciA+IFdJTkRfT1VURVJfUikgcmV0dXJuIG51bGw7XG4gIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICBmb3IgKGNvbnN0IHpvbmUgb2YgV0lORF9TSEVBUl9aT05FUykge1xuICAgIGlmIChhbmdsZSA+PSB6b25lLnN0YXJ0QW5nbGUgJiYgYW5nbGUgPD0gem9uZS5lbmRBbmdsZSkge1xuICAgICAgcmV0dXJuIHpvbmU7XG4gICAgfVxuICB9XG4gIHJldHVybiBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlUHJvamVjdGlsZShcbiAgaWQ6IG51bWJlcixcbiAgc3BlZWRLbXM6IG51bWJlcixcbiAgYW5nbGVEZWc6IG51bWJlclxuKTogUHJvamVjdGlsZURhdGEge1xuICAvLyBDb29yZGluYXRlcyBhcmUgcmVsYXRpdmUgdG8gRWFydGggY2VudGVyICgwLCAwKS5cbiAgLy8gTW91bnRhaW4gcGVhayBzaXRzIGF0IHRvcCAoMCwgLUxBVU5DSF9SQURJVVNfUFgpLlxuICBjb25zdCBzcGVlZFNpbSA9IHNwZWVkS21zICogU0lNX1BFUl9LTVM7XG4gIGNvbnN0IHJhZCA9ICgtYW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDsgLy8gcG9zaXRpdmUgYW5nbGUgdGlsdHMgYmFycmVsIHVwd2FyZCAobmVnYXRpdmUgeSlcbiAgY29uc3QgdnggPSBNYXRoLmNvcyhyYWQpICogc3BlZWRTaW07XG4gIGNvbnN0IHZ5ID0gTWF0aC5zaW4ocmFkKSAqIHNwZWVkU2ltO1xuICBjb25zdCB4ID0gMDtcbiAgY29uc3QgeSA9IC1MQVVOQ0hfUkFESVVTX1BYO1xuXG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAgeCxcbiAgICB5LFxuICAgIHZ4LFxuICAgIHZ5LFxuICAgIGxhdW5jaFNwZWVkS21zOiBzcGVlZEttcyxcbiAgICBsYXVuY2hBbmdsZURlZzogYW5nbGVEZWcsXG4gICAgdHJhaWw6IFt7IHgsIHksIHNwZWVkS21zLCBpbldpbmQ6IGZhbHNlIH1dLFxuICAgIHN3ZXB0QW5nbGVSYWQ6IDAsXG4gICAgbGFzdEFuZ2xlUmFkOiBNYXRoLmF0YW4yKHksIHgpLFxuICAgIG9yYml0c0NvbXBsZXRlZDogMCxcbiAgICBtYXhSYWRpdXM6IExBVU5DSF9SQURJVVNfUFgsXG4gICAgbWluUmFkaXVzOiBMQVVOQ0hfUkFESVVTX1BYLFxuICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICBjcmFzaGVkOiBmYWxzZSxcbiAgICBlc2NhcGVkOiBmYWxzZSxcbiAgICBjbGFzc2lmaWNhdGlvbjogJ3N1Ym9yYml0YWwnLFxuICAgIGNsYXNzaWZpZWRMb2NrZWQ6IGZhbHNlLFxuICAgIGluV2luZFNoZWFyOiBmYWxzZSxcbiAgICB3aW5kV2FybmluZ1RpbWVyOiAwLFxuICAgIGFnZTogMCxcbiAgfTtcbn1cblxuZnVuY3Rpb24gY29tcHV0ZUFjY2VsKFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgdng6IG51bWJlcixcbiAgdnk6IG51bWJlcixcbiAgd2luZEVuYWJsZWQ6IGJvb2xlYW5cbik6IHsgYXg6IG51bWJlcjsgYXk6IG51bWJlcjsgaW5XaW5kOiBib29sZWFuIH0ge1xuICBjb25zdCByMiA9IHggKiB4ICsgeSAqIHk7XG4gIGNvbnN0IHIgPSBNYXRoLnNxcnQocjIpO1xuICBjb25zdCBpbnZSMyA9IDEgLyBNYXRoLm1heChyMiAqIHIsIDEpO1xuICBsZXQgYXggPSAtTVVfU0lNICogeCAqIGludlIzO1xuICBsZXQgYXkgPSAtTVVfU0lNICogeSAqIGludlIzO1xuXG4gIGxldCBpbldpbmQgPSBmYWxzZTtcbiAgaWYgKHdpbmRFbmFibGVkKSB7XG4gICAgY29uc3Qgem9uZSA9IGlzUG9pbnRJbldpbmRTaGVhcih4LCB5KTtcbiAgICBpZiAoem9uZSkge1xuICAgICAgaW5XaW5kID0gdHJ1ZTtcbiAgICAgIC8vIEdlbnRsZSBhdG1vc3BoZXJpYyBkcmFnIHByb3BvcnRpb25hbCB0byB2ZWxvY2l0eSArIHN1YnRsZSB0YW5nZW50aWFsIHdpbmQgc2hlYXJcbiAgICAgIGNvbnN0IGFsdGl0dWRlRmFjdG9yID0gMSAtIChyIC0gV0lORF9JTk5FUl9SKSAvIChXSU5EX09VVEVSX1IgLSBXSU5EX0lOTkVSX1IpO1xuICAgICAgY29uc3QgZHJhZ0NvZWZmID0gMC4yNCAqIHpvbmUuc3RyZW5ndGggKiBNYXRoLm1heCgwLjE1LCBhbHRpdHVkZUZhY3Rvcik7XG4gICAgICBheCArPSAtdnggKiBkcmFnQ29lZmY7XG4gICAgICBheSArPSAtdnkgKiBkcmFnQ29lZmY7XG5cbiAgICAgIC8vIFRhbmdlbnRpYWwgc3dpcmwgcHVzaFxuICAgICAgY29uc3QgdHggPSAoLXkgLyByKSAqIHpvbmUuZGlyZWN0aW9uO1xuICAgICAgY29uc3QgdHkgPSAoeCAvIHIpICogem9uZS5kaXJlY3Rpb247XG4gICAgICBheCArPSB0eCAqIDE0ICogem9uZS5zdHJlbmd0aDtcbiAgICAgIGF5ICs9IHR5ICogMTQgKiB6b25lLnN0cmVuZ3RoO1xuICAgIH1cbiAgfVxuICByZXR1cm4geyBheCwgYXksIGluV2luZCB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFN0ZXBSZXN1bHQge1xuICBuZXdseUNsYXNzaWZpZWQ/OiBPcmJpdGFsU3RhdGU7XG4gIGNyYXNoZWROb3c6IGJvb2xlYW47XG4gIGVudGVyZWRXaW5kTm93OiBib29sZWFuO1xufVxuXG4vKipcbiAqIEFkdmFuY2VzIGEgcHJvamVjdGlsZSB1c2luZyBzeW1wbGVjdGljIFZlbG9jaXR5IFZlcmxldCBzdWJzdGVwc1xuICogc28gY2lyY3VsYXIgJiBlbGxpcHRpY2FsIG9yYml0cyBzdGF5IG51bWVyaWNhbGx5IHJvY2stc29saWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzdGVwUHJvamVjdGlsZShcbiAgcDogUHJvamVjdGlsZURhdGEsXG4gIGR0OiBudW1iZXIsXG4gIHdpbmRFbmFibGVkOiBib29sZWFuXG4pOiBTdGVwUmVzdWx0IHtcbiAgaWYgKCFwLmFjdGl2ZSkge1xuICAgIHJldHVybiB7IGNyYXNoZWROb3c6IGZhbHNlLCBlbnRlcmVkV2luZE5vdzogZmFsc2UgfTtcbiAgfVxuXG4gIGNvbnN0IHN1YnN0ZXBzID0gNDtcbiAgY29uc3QgaCA9IGR0IC8gc3Vic3RlcHM7XG4gIGxldCBlbnRlcmVkV2luZE5vdyA9IGZhbHNlO1xuICBsZXQgY3Jhc2hlZE5vdyA9IGZhbHNlO1xuICBsZXQgbmV3bHlDbGFzc2lmaWVkOiBPcmJpdGFsU3RhdGUgfCB1bmRlZmluZWQ7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdWJzdGVwczsgaSsrKSB7XG4gICAgY29uc3QgYTAgPSBjb21wdXRlQWNjZWwocC54LCBwLnksIHAudngsIHAudnksIHdpbmRFbmFibGVkKTtcbiAgICBpZiAoYTAuaW5XaW5kICYmICFwLmluV2luZFNoZWFyKSB7XG4gICAgICBlbnRlcmVkV2luZE5vdyA9IHRydWU7XG4gICAgfVxuICAgIHAuaW5XaW5kU2hlYXIgPSBhMC5pbldpbmQ7XG5cbiAgICAvLyBWZWxvY2l0eSBWZXJsZXRcbiAgICBjb25zdCBueCA9IHAueCArIHAudnggKiBoICsgMC41ICogYTAuYXggKiBoICogaDtcbiAgICBjb25zdCBueSA9IHAueSArIHAudnkgKiBoICsgMC41ICogYTAuYXkgKiBoICogaDtcbiAgICBjb25zdCB2eE1pZCA9IHAudnggKyBhMC5heCAqIGg7XG4gICAgY29uc3QgdnlNaWQgPSBwLnZ5ICsgYTAuYXkgKiBoO1xuICAgIGNvbnN0IGExID0gY29tcHV0ZUFjY2VsKG54LCBueSwgdnhNaWQsIHZ5TWlkLCB3aW5kRW5hYmxlZCk7XG5cbiAgICBwLnggPSBueDtcbiAgICBwLnkgPSBueTtcbiAgICBwLnZ4ID0gcC52eCArIDAuNSAqIChhMC5heCArIGExLmF4KSAqIGg7XG4gICAgcC52eSA9IHAudnkgKyAwLjUgKiAoYTAuYXkgKyBhMS5heSkgKiBoO1xuICAgIHAuYWdlICs9IGg7XG5cbiAgICBjb25zdCByID0gTWF0aC5oeXBvdChwLngsIHAueSk7XG4gICAgaWYgKHIgPiBwLm1heFJhZGl1cykgcC5tYXhSYWRpdXMgPSByO1xuICAgIGlmIChyIDwgcC5taW5SYWRpdXMpIHAubWluUmFkaXVzID0gcjtcblxuICAgIC8vIFRyYWNrIHN3ZXB0IGFuZ2xlIGFyb3VuZCBFYXJ0aFxuICAgIGNvbnN0IGN1ckFuZ2xlID0gTWF0aC5hdGFuMihwLnksIHAueCk7XG4gICAgbGV0IGRBbmdsZSA9IGN1ckFuZ2xlIC0gcC5sYXN0QW5nbGVSYWQ7XG4gICAgaWYgKGRBbmdsZSA+IE1hdGguUEkpIGRBbmdsZSAtPSBNYXRoLlBJICogMjtcbiAgICBpZiAoZEFuZ2xlIDwgLU1hdGguUEkpIGRBbmdsZSArPSBNYXRoLlBJICogMjtcbiAgICBwLnN3ZXB0QW5nbGVSYWQgKz0gZEFuZ2xlO1xuICAgIHAubGFzdEFuZ2xlUmFkID0gY3VyQW5nbGU7XG5cbiAgICBjb25zdCBjb21wbGV0ZWQgPSBNYXRoLmZsb29yKE1hdGguYWJzKHAuc3dlcHRBbmdsZVJhZCkgLyAoTWF0aC5QSSAqIDIpKTtcbiAgICBpZiAoY29tcGxldGVkID4gcC5vcmJpdHNDb21wbGV0ZWQpIHtcbiAgICAgIHAub3JiaXRzQ29tcGxldGVkID0gY29tcGxldGVkO1xuICAgIH1cblxuICAgIC8vIFN1cmZhY2UgY29sbGlzaW9uIGNoZWNrXG4gICAgaWYgKHIgPD0gRUFSVEhfUkFESVVTX1BYKSB7XG4gICAgICBwLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgcC5jcmFzaGVkID0gdHJ1ZTtcbiAgICAgIGNyYXNoZWROb3cgPSB0cnVlO1xuICAgICAgLy8gU25hcCB0byBzdXJmYWNlXG4gICAgICBwLnggPSAocC54IC8gcikgKiBFQVJUSF9SQURJVVNfUFg7XG4gICAgICBwLnkgPSAocC55IC8gcikgKiBFQVJUSF9SQURJVVNfUFg7XG4gICAgICBpZiAoIXAuY2xhc3NpZmllZExvY2tlZCkge1xuICAgICAgICBwLmNsYXNzaWZpY2F0aW9uID0gJ3N1Ym9yYml0YWwnO1xuICAgICAgICBwLmNsYXNzaWZpZWRMb2NrZWQgPSB0cnVlO1xuICAgICAgICBuZXdseUNsYXNzaWZpZWQgPSAnc3Vib3JiaXRhbCc7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICAvLyBTcGVjaWZpYyBvcmJpdGFsIGVuZXJneSAmIGVjY2VudHJpY2l0eVxuICAgIGNvbnN0IHYyID0gcC52eCAqIHAudnggKyBwLnZ5ICogcC52eTtcbiAgICBjb25zdCBlbmVyZ3kgPSAwLjUgKiB2MiAtIE1VX1NJTSAvIHI7XG4gICAgY29uc3QgaEFuZyA9IHAueCAqIHAudnkgLSBwLnkgKiBwLnZ4O1xuICAgIGNvbnN0IGVjY1NxID0gTWF0aC5tYXgoMCwgMSArICgyICogZW5lcmd5ICogaEFuZyAqIGhBbmcpIC8gKE1VX1NJTSAqIE1VX1NJTSkpO1xuICAgIGNvbnN0IGVjYyA9IE1hdGguc3FydChlY2NTcSk7XG5cbiAgICAvLyBDaGVjayBFc2NhcGUgVmVsb2NpdHlcbiAgICBpZiAoZW5lcmd5ID49IC0xMjAgJiYgciA+IDM5NSAmJiAocC54ICogcC52eCArIHAueSAqIHAudnkpID4gMCkge1xuICAgICAgaWYgKCFwLmNsYXNzaWZpZWRMb2NrZWQpIHtcbiAgICAgICAgcC5jbGFzc2lmaWNhdGlvbiA9ICdlc2NhcGUnO1xuICAgICAgICBwLmNsYXNzaWZpZWRMb2NrZWQgPSB0cnVlO1xuICAgICAgICBwLmVzY2FwZWQgPSB0cnVlO1xuICAgICAgICBuZXdseUNsYXNzaWZpZWQgPSAnZXNjYXBlJztcbiAgICAgIH1cbiAgICAgIGlmIChyID4gOTAwKSB7XG4gICAgICAgIHAuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoIXAuY2xhc3NpZmllZExvY2tlZCAmJiBNYXRoLmFicyhwLnN3ZXB0QW5nbGVSYWQpID49IE1hdGguUEkgKiAxLjkyKSB7XG4gICAgICAvLyBDb21wbGV0ZWQgbmVhcmx5IGEgZnVsbCByZXZvbHV0aW9uIHdpdGhvdXQgY3Jhc2hpbmchXG4gICAgICBjb25zdCBzaGFwZVJhdGlvID0gKHAubWF4UmFkaXVzIC0gcC5taW5SYWRpdXMpIC8gTWF0aC5tYXgoMSwgcC5tYXhSYWRpdXMgKyBwLm1pblJhZGl1cyk7XG4gICAgICBjb25zdCBlZmZlY3RpdmVFY2MgPSBNYXRoLm1heChlY2MsIHNoYXBlUmF0aW8pO1xuICAgICAgaWYgKGVmZmVjdGl2ZUVjYyA8IDAuMTQpIHtcbiAgICAgICAgcC5jbGFzc2lmaWNhdGlvbiA9ICdjaXJjdWxhcic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLmNsYXNzaWZpY2F0aW9uID0gJ2VsbGlwdGljYWwnO1xuICAgICAgfVxuICAgICAgcC5jbGFzc2lmaWVkTG9ja2VkID0gdHJ1ZTtcbiAgICAgIG5ld2x5Q2xhc3NpZmllZCA9IHAuY2xhc3NpZmljYXRpb247XG4gICAgfSBlbHNlIGlmICghcC5jbGFzc2lmaWVkTG9ja2VkKSB7XG4gICAgICAvLyBMaXZlIHByZXZpZXcgY2xhc3NpZmljYXRpb24gd2hpbGUgaW4gZmxpZ2h0XG4gICAgICBpZiAoZW5lcmd5ID49IDApIHtcbiAgICAgICAgcC5jbGFzc2lmaWNhdGlvbiA9ICdlc2NhcGUnO1xuICAgICAgfSBlbHNlIGlmIChlY2MgPCAwLjE0KSB7XG4gICAgICAgIHAuY2xhc3NpZmljYXRpb24gPSAnY2lyY3VsYXInO1xuICAgICAgfSBlbHNlIGlmIChwLm1heFJhZGl1cyA+IExBVU5DSF9SQURJVVNfUFggKiAxLjI4KSB7XG4gICAgICAgIHAuY2xhc3NpZmljYXRpb24gPSAnZWxsaXB0aWNhbCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLmNsYXNzaWZpY2F0aW9uID0gJ3N1Ym9yYml0YWwnO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIFJlY29yZCB0cmFpbCBwb2ludFxuICBjb25zdCBsYXN0ID0gcC50cmFpbFtwLnRyYWlsLmxlbmd0aCAtIDFdO1xuICBpZiAoIWxhc3QgfHwgTWF0aC5oeXBvdChwLnggLSBsYXN0LngsIHAueSAtIGxhc3QueSkgPj0gNC41KSB7XG4gICAgcC50cmFpbC5wdXNoKHtcbiAgICAgIHg6IHAueCxcbiAgICAgIHk6IHAueSxcbiAgICAgIHNwZWVkS21zOiBNYXRoLmh5cG90KHAudngsIHAudnkpICogS01TX1BFUl9TSU0sXG4gICAgICBpbldpbmQ6IHAuaW5XaW5kU2hlYXIsXG4gICAgfSk7XG4gICAgaWYgKHAudHJhaWwubGVuZ3RoID4gNDIwKSB7XG4gICAgICBwLnRyYWlsLnNoaWZ0KCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHsgbmV3bHlDbGFzc2lmaWVkLCBjcmFzaGVkTm93LCBlbnRlcmVkV2luZE5vdyB9O1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIHNob3J0IHByZWRpY3RlZCBhaW0gZ3VpZGUgYXJjIGZyb20gdGhlIGNhbm5vbiBtdXp6bGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwcmVkaWN0U2hvcnRBcmMoXG4gIHNwZWVkS21zOiBudW1iZXIsXG4gIGFuZ2xlRGVnOiBudW1iZXIsXG4gIHdpbmRFbmFibGVkOiBib29sZWFuLFxuICBzdGVwcyA9IDI4XG4pOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+IHtcbiAgY29uc3QgZ2hvc3QgPSBjcmVhdGVQcm9qZWN0aWxlKC0xLCBzcGVlZEttcywgYW5nbGVEZWcpO1xuICBjb25zdCBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbeyB4OiBnaG9zdC54LCB5OiBnaG9zdC55IH1dO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICBzdGVwUHJvamVjdGlsZShnaG9zdCwgMC4wNjUsIHdpbmRFbmFibGVkKTtcbiAgICBwdHMucHVzaCh7IHg6IGdob3N0LngsIHk6IGdob3N0LnkgfSk7XG4gICAgaWYgKCFnaG9zdC5hY3RpdmUpIGJyZWFrO1xuICB9XG4gIHJldHVybiBwdHM7XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgcmVsYXRpdmUgc3VyZmFjZSBncmF2aXR5IGcgKDEuMDBnIGF0IEVhcnRoIHN1cmZhY2UsIGZhbGxpbmcgb2ZmIGFzIDEvcl4yKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVHcmF2aXR5RyhyUHg6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHJhdGlvID0gRUFSVEhfUkFESVVTX1BYIC8gTWF0aC5tYXgoclB4LCBFQVJUSF9SQURJVVNfUFgpO1xuICByZXR1cm4gcmF0aW8gKiByYXRpbztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVBbHRpdHVkZUttKHJQeDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgucm91bmQoKHJQeCAtIEVBUlRIX1JBRElVU19QWCkgKiBLTV9QRVJfUFgpKTtcbn1cblxuLyoqXG4gKiBUd2luLVByaXNtIE9wdGljcyBTaW11bGF0aW9uIE1hdGg6XG4gKiBPcHRpbWFsIFByaXNtIDEgYW5nbGUgKH4yMiBkZWcpIGNsZWFubHkgc3BsaXRzIGluY29taW5nIHdoaXRlIGJlYW0gaW50byA3IHNwZWN0cmFsIHJheXMuXG4gKiBPcHRpbWFsIFByaXNtIDIgYW5nbGUgKH4tMjIgZGVnLCBpbnZlcnRlZCkgcmVjb21iaW5lcyB0aGUgcmFpbmJvdyBiYWNrIGludG8gcHVyZSB3aGl0ZSBsaWdodCFcbiAqL1xuZXhwb3J0IGNvbnN0IFRBUkdFVF9QUklTTTFfREVHID0gMjI7XG5leHBvcnQgY29uc3QgVEFSR0VUX1BSSVNNMl9ERUcgPSAtMjI7XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVByaXNtT3B0aWNzKHAxRGVnOiBudW1iZXIsIHAyRGVnOiBudW1iZXIpOiBQcmlzbVNuYXBzaG90IHtcbiAgY29uc3QgZXJyMSA9IE1hdGguYWJzKHAxRGVnIC0gVEFSR0VUX1BSSVNNMV9ERUcpO1xuICBjb25zdCBlcnIyID0gTWF0aC5hYnMocDJEZWcgLSBUQVJHRVRfUFJJU00yX0RFRyk7XG5cbiAgLy8gU3BsaXQgcXVhbGl0eSByZWFjaGVzIDEuMCB3aXRoaW4gNCBkZWcgb2YgdGFyZ2V0XG4gIGNvbnN0IHNwbGl0UXVhbGl0eSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIDEgLSBNYXRoLm1heCgwLCBlcnIxIC0gMykgLyAyOCkpO1xuICAvLyBSZWNvbWJpbmF0aW9uIHJlcXVpcmVzIGdvb2Qgc3BsaXQgQU5EIFByaXNtIDIgYWxpZ25lZCBuZWFyIC0yMiBkZWdcbiAgY29uc3QgYWxpZ24yID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIE1hdGgubWF4KDAsIGVycjIgLSAzKSAvIDI4KSk7XG4gIGNvbnN0IHJlY29tYmluZVF1YWxpdHkgPSBzcGxpdFF1YWxpdHkgKiBhbGlnbjI7XG4gIGNvbnN0IHNvbHZlZCA9IHNwbGl0UXVhbGl0eSA+PSAwLjg4ICYmIHJlY29tYmluZVF1YWxpdHkgPj0gMC44NTtcblxuICByZXR1cm4ge1xuICAgIHByaXNtMUFuZ2xlRGVnOiBwMURlZyxcbiAgICBwcmlzbTJBbmdsZURlZzogcDJEZWcsXG4gICAgc3BsaXRRdWFsaXR5LFxuICAgIHJlY29tYmluZVF1YWxpdHksXG4gICAgc29sdmVkLFxuICB9O1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IERpc2NvdmVyeUlkLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICd1Z2ZfcHJvZ3Jlc3NfdjEnO1xuY29uc3QgVkFMSURfRElTQ09WRVJJRVMgPSBuZXcgU2V0PERpc2NvdmVyeUlkPihbXG4gICdzdWJvcmJpdGFsJyxcbiAgJ2NpcmN1bGFyJyxcbiAgJ2VsbGlwdGljYWwnLFxuICAnZXNjYXBlJyxcbiAgJ3ByaXNtJyxcbl0pO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgc2NvcmU6IDAsXG4gIGRpc2NvdmVyaWVzOiBbXSxcbiAgdHV0b3JpYWxTa2lwcGVkOiBmYWxzZSxcbiAgc2hvdHNGaXJlZDogMCxcbiAgd2luZEVuYWJsZWQ6IHRydWUsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGRpc2NvdmVyaWVzOiBbXSB9O1xuICAgIH1cbiAgICBjb25zdCBkaXNjb3ZlcmllcyA9IEFycmF5LmlzQXJyYXkocmF3LmRpc2NvdmVyaWVzKVxuICAgICAgPyByYXcuZGlzY292ZXJpZXMuZmlsdGVyKChkKTogZCBpcyBEaXNjb3ZlcnlJZCA9PiBWQUxJRF9ESVNDT1ZFUklFUy5oYXMoZCBhcyBEaXNjb3ZlcnlJZCkpXG4gICAgICA6IFtdO1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5zY29yZSkpIDogMCxcbiAgICAgIGRpc2NvdmVyaWVzOiBBcnJheS5mcm9tKG5ldyBTZXQoZGlzY292ZXJpZXMpKSxcbiAgICAgIHR1dG9yaWFsU2tpcHBlZDogQm9vbGVhbihyYXcudHV0b3JpYWxTa2lwcGVkKSxcbiAgICAgIHNob3RzRmlyZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcuc2hvdHNGaXJlZCkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LnNob3RzRmlyZWQpKSA6IDAsXG4gICAgICB3aW5kRW5hYmxlZDogdHlwZW9mIHJhdy53aW5kRW5hYmxlZCA9PT0gJ2Jvb2xlYW4nID8gcmF3LndpbmRFbmFibGVkIDogdHJ1ZSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGRpc2NvdmVyaWVzOiBbXSB9O1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0UHJvZ3Jlc3MoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBOb24tZmF0YWwgaW4gc2FuZGJveGVkIHByZXZpZXdzXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgdHJ5IHtcbiAgICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXRTbmFwc2hvdCgpIH0pLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICB9KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuICgpID0+IHt9O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBEaWFsb2d1ZVBheWxvYWQsIERpc2NvdmVyeUlkLCBHbG9zc2FyeVRlcm0sIEpvdXJuYWxFbnRyeSwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBsYWJNb2RlOiAnY2Fubm9uJyxcbiAgICBoaWdobGlnaHRFbGVtZW50SWQ6ICdidG4tZmlyZScsXG4gICAgdGV4dERlc2t0b3A6ICdTdGVwIDE6IFByZXNzIFNwYWNlIG9yIGNsaWNrIEZpcmUgQ2Fubm9uIGF0IDQuNSBrbS9zIHRvIHdhdGNoIGdyYXZpdHkgcHVsbCB0aGUgY2Fubm9uYmFsbCBiYWNrIHRvIEVhcnRoLicsXG4gICAgdGV4dFRvdWNoOiAnU3RlcCAxOiBUYXAgRmlyZSBDYW5ub24gYXQgNC41IGttL3MgdG8gd2F0Y2ggZ3Jhdml0eSBwdWxsIHRoZSBjYW5ub25iYWxsIGJhY2sgdG8gRWFydGguJyxcbiAgICBnb2FsRGlzY292ZXJ5OiAnc3Vib3JiaXRhbCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBsYWJNb2RlOiAnY2Fubm9uJyxcbiAgICBoaWdobGlnaHRFbGVtZW50SWQ6ICd3cmFwLXZlbG9jaXR5JyxcbiAgICB0ZXh0RGVza3RvcDogJ1N0ZXAgMjogUmFpc2UgTGF1bmNoIFZlbG9jaXR5IG5lYXIgNy45IGttL3MgKFVwL0Rvd24gb3Igc2xpZGVyKSBhbmQgZmlyZSB0byByZWFjaCBhIENpcmN1bGFyIE9yYml0IScsXG4gICAgdGV4dFRvdWNoOiAnU3RlcCAyOiBTbGlkZSBMYXVuY2ggVmVsb2NpdHkgbmVhciA3Ljkga20vcyBhbmQgdGFwIEZpcmUgQ2Fubm9uIHRvIHJlYWNoIGEgQ2lyY3VsYXIgT3JiaXQhJyxcbiAgICBnb2FsRGlzY292ZXJ5OiAnY2lyY3VsYXInLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbGFiTW9kZTogJ2Nhbm5vbicsXG4gICAgaGlnaGxpZ2h0RWxlbWVudElkOiAnd3JhcC12ZWxvY2l0eScsXG4gICAgdGV4dERlc2t0b3A6ICdTdGVwIDM6IEluY3JlYXNlIHZlbG9jaXR5IHRvIH45LjUga20vcyBhbmQgZmlyZSB0byBzdHJldGNoIHRoZSBwYXRoIGludG8gYW4gRWxsaXB0aWNhbCBPcmJpdC4nLFxuICAgIHRleHRUb3VjaDogJ1N0ZXAgMzogU2xpZGUgdmVsb2NpdHkgdG8gfjkuNSBrbS9zIGFuZCB0YXAgRmlyZSBDYW5ub24gdG8gc3RyZXRjaCBhbiBFbGxpcHRpY2FsIE9yYml0LicsXG4gICAgZ29hbERpc2NvdmVyeTogJ2VsbGlwdGljYWwnLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbGFiTW9kZTogJ2Nhbm5vbicsXG4gICAgaGlnaGxpZ2h0RWxlbWVudElkOiAnd3JhcC12ZWxvY2l0eScsXG4gICAgdGV4dERlc2t0b3A6ICdTdGVwIDQ6IFB1c2ggdmVsb2NpdHkgcGFzdCAxMS4yIGttL3MgYW5kIGZpcmUgdG8gcmVhY2ggRXNjYXBlIFZlbG9jaXR5IGFuZCBsZWF2ZSBFYXJ0aCBiZWhpbmQhJyxcbiAgICB0ZXh0VG91Y2g6ICdTdGVwIDQ6IFNsaWRlIHZlbG9jaXR5IHBhc3QgMTEuMiBrbS9zIGFuZCB0YXAgRmlyZSBDYW5ub24gdG8gcmVhY2ggRXNjYXBlIFZlbG9jaXR5IScsXG4gICAgZ29hbERpc2NvdmVyeTogJ2VzY2FwZScsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBsYWJNb2RlOiAncHJpc20nLFxuICAgIGhpZ2hsaWdodEVsZW1lbnRJZDogJ3RhYi1wcmlzbScsXG4gICAgdGV4dERlc2t0b3A6ICdTdGVwIDU6IE9wZW4gUHJpc20gTGFiIGFuZCByb3RhdGUgYm90aCBwcmlzbXMgdG8gc3BsaXQgd2hpdGUgc3VubGlnaHQgaW50byBhIHJhaW5ib3csIHRoZW4gcmVjb21iaW5lIGl0IScsXG4gICAgdGV4dFRvdWNoOiAnU3RlcCA1OiBUYXAgUHJpc20gTGFiIGFuZCByb3RhdGUgYm90aCBwcmlzbXMgdG8gc3BsaXQgd2hpdGUgc3VubGlnaHQgYW5kIHJlY29tYmluZSB0aGUgcmFpbmJvdyEnLFxuICAgIGdvYWxEaXNjb3Zlcnk6ICdwcmlzbScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRElTQ09WRVJZX0RJQUxPR1VFUzogUmVjb3JkPERpc2NvdmVyeUlkLCBEaWFsb2d1ZVBheWxvYWQ+ID0ge1xuICBzdWJvcmJpdGFsOiB7XG4gICAgdGFnOiAnRXhwZXJpbWVudCAxIFx1MjAxNCBGYWxsaW5nIFNob3J0JyxcbiAgICB0aXRsZTogJ1RoZSBGYWxsaW5nIEFwcGxlICYgVGhlIENhbm5vbmJhbGwnLFxuICAgIHRleHQ6ICdZb3VyIGNhbm5vbmJhbGwgY3VydmVkIGZvcndhcmQgYW5kIGZlbGwgYmFjayB0byBFYXJ0aFx1MjAxNGp1c3QgbGlrZSBhbiBhcHBsZSBkcm9wcGluZyBmcm9tIGEgdHJlZSEgTm90aWNlIGhvdyB0aGUgdXBwZXItYXRtb3NwaGVyZSB3aW5kIHNoZWFyIGdlbnRseSBicnVzaGVkIGFnYWluc3QgaXQgb24gdGhlIHdheSBkb3duLicsXG4gICAgdGVybUxhYmVsOiAnU3ViLU9yYml0YWwgVHJhamVjdG9yeScsXG4gICAgdGVybURlZmluaXRpb246ICdBIGN1cnZlZCBwYXRoIHdoZXJlIGFuIG9iamVjdCBtb3ZlcyBmb3J3YXJkIHRvbyBzbG93bHkgdG8gc3RheSBpbiBzcGFjZSwgc28gZ3Jhdml0eSBwdWxscyBpdCBiYWNrIHRvIEVhcnRoXHUyMDE5cyBzdXJmYWNlLicsXG4gICAgdW5sb2NrZWRKb3VybmFsSWQ6ICdzdWJvcmJpdGFsJyxcbiAgfSxcbiAgY2lyY3VsYXI6IHtcbiAgICB0YWc6ICdNaWxlc3RvbmUgVW5sb2NrZWQgXHUyMDE0IENpcmN1bGFyIE9yYml0IScsXG4gICAgdGl0bGU6ICdGYWxsaW5nIEFyb3VuZCB0aGUgRWFydGghJyxcbiAgICB0ZXh0OiAnTWFnbmlmaWNlbnQhIEF0IGFib3V0IDcuOSBrbS9zLCB0aGUgY2Fubm9uYmFsbCBmYWxscyB0b3dhcmQgRWFydGggYXQgdGhlIGV4YWN0IHNhbWUgcmF0ZSB0aGF0IEVhcnRoXHUyMDE5cyByb3VuZCBzdXJmYWNlIGN1cnZlcyBhd2F5IGJlbmVhdGggaXQuIEl0IGlzIGVuZGxlc3NseSBmYWxsaW5nXHUyMDE0YW5kIGVuZGxlc3NseSBtaXNzaW5nIScsXG4gICAgdGVybUxhYmVsOiAnT3JiaXRhbCBWZWxvY2l0eSAofjcuOSBrbS9zIG5lYXIgRWFydGgpJyxcbiAgICB0ZXJtRGVmaW5pdGlvbjogJ1RoZSBzaWRld2F5cyBzcGVlZCBuZWVkZWQgZm9yIGdyYXZpdHlcdTIwMTlzIHB1bGwgdG8gYmVuZCBhIHN0cmFpZ2h0IHBhdGggaW50byBhIHNtb290aCwgcmVwZWF0aW5nIGNpcmNsZSBhcm91bmQgYSBwbGFuZXQuJyxcbiAgICB1bmxvY2tlZEpvdXJuYWxJZDogJ2NpcmN1bGFyJyxcbiAgfSxcbiAgZWxsaXB0aWNhbDoge1xuICAgIHRhZzogJ01pbGVzdG9uZSBVbmxvY2tlZCBcdTIwMTQgRWxsaXB0aWNhbCBPcmJpdCEnLFxuICAgIHRpdGxlOiAnU3RyZXRjaGVkIENpcmNsZXMgb2YgdGhlIEhlYXZlbnMnLFxuICAgIHRleHQ6ICdCeSBsYXVuY2hpbmcgZmFzdGVyIHRoYW4gY2lyY3VsYXIgc3BlZWQsIHlvdXIgY2Fubm9uYmFsbCBjbGltYnMgaGlnaCBpbnRvIHNwYWNlIHdoZXJlIGdyYXZpdHkgd2Vha2VucyAoMS9yXHUwMEIyKSwgc2xvd3MgZG93biBhdCBpdHMgZmFydGhlc3QgcG9pbnQsIHRoZW4gc3dpbmdzIGJhY2sgZmFzdCBuZWFyIEVhcnRoIScsXG4gICAgdGVybUxhYmVsOiAnRWxsaXB0aWNhbCBPcmJpdCcsXG4gICAgdGVybURlZmluaXRpb246ICdBbiBvdmFsLXNoYXBlZCBvcmJpdCB3aGVyZSBhbiBvYmplY3Qgc3BlZWRzIHVwIHdoZW4gY2xvc2UgdG8gdGhlIHBsYW5ldCBhbmQgc2xvd3MgZG93biB3aGVuIGZhciBhd2F5LicsXG4gICAgdW5sb2NrZWRKb3VybmFsSWQ6ICdlbGxpcHRpY2FsJyxcbiAgfSxcbiAgZXNjYXBlOiB7XG4gICAgdGFnOiAnTWlsZXN0b25lIFVubG9ja2VkIFx1MjAxNCBFc2NhcGUgVmVsb2NpdHkhJyxcbiAgICB0aXRsZTogJ0JyZWFraW5nIEZyZWUgb2YgR3Jhdml0eVx1MjAxOXMgV2VsbCcsXG4gICAgdGV4dDogJ1Bhc3QgMTEuMiBrbS9zLCBFYXJ0aFx1MjAxOXMgZ3Jhdml0eSB3ZWFrZW5zIGZhc3RlciB0aGFuIGl0IGNhbiBwdWxsIHRoZSBjYW5ub25iYWxsIGJhY2suIFJlYWwgZGVlcC1zcGFjZSBwcm9iZXMgbGlrZSBWb3lhZ2VyIHVzZSB0aGlzIGV4YWN0IHRocmVzaG9sZCB0byBqb3VybmV5IHRvIG90aGVyIHBsYW5ldHMhJyxcbiAgICB0ZXJtTGFiZWw6ICdFc2NhcGUgVmVsb2NpdHkgKH4xMS4yIGttL3MgZnJvbSBFYXJ0aCknLFxuICAgIHRlcm1EZWZpbml0aW9uOiAnVGhlIG1pbmltdW0gbGF1bmNoIHNwZWVkIG5lZWRlZCB0byBjb2FzdCBhd2F5IGZyb20gYSBwbGFuZXRcdTIwMTlzIGdyYXZpdGF0aW9uYWwgcHVsbCBmb3JldmVyIHdpdGhvdXQgZmFsbGluZyBiYWNrLicsXG4gICAgdW5sb2NrZWRKb3VybmFsSWQ6ICdlc2NhcGUnLFxuICB9LFxuICBwcmlzbToge1xuICAgIHRhZzogJ09wdGljcyBEaXNjb3ZlcnkgXHUyMDE0IFR3aW4gUHJpc21zIE1hc3RlcmVkIScsXG4gICAgdGl0bGU6ICdXaGl0ZSBMaWdodCBIb2xkcyBFdmVyeSBDb2xvcicsXG4gICAgdGV4dDogJ1lvdSBzcGxpdCBwdXJlIHN1bmxpZ2h0IGludG8gYSBnbG93aW5nIHJhaW5ib3cgd2l0aCBQcmlzbSAxLCB0aGVuIHJlY29tYmluZWQgdGhvc2UgY29sb3JzIGJhY2sgaW50byB3aGl0ZSBsaWdodCB3aXRoIFByaXNtIDIhIFRoYXQgcHJvdmVzIGdsYXNzIGRvZXMgbm90IGR5ZSBsaWdodFx1MjAxNHdoaXRlIHN1bmxpZ2h0IGFscmVhZHkgY29udGFpbnMgdGhlIHdob2xlIHNwZWN0cnVtLicsXG4gICAgdGVybUxhYmVsOiAnUmVmcmFjdGlvbiAmIERpc3BlcnNpb24nLFxuICAgIHRlcm1EZWZpbml0aW9uOiAnTGlnaHQgYmVuZHMgKHJlZnJhY3RzKSB3aGVuIGVudGVyaW5nIGdsYXNzLiBFYWNoIGNvbG9yIGJlbmRzIGF0IGEgc2xpZ2h0bHkgZGlmZmVyZW50IGFuZ2xlLCBzcHJlYWRpbmcgd2hpdGUgbGlnaHQgaW50byBhIHJhaW5ib3cgKGRpc3BlcnNpb24pLicsXG4gICAgdW5sb2NrZWRKb3VybmFsSWQ6ICdwcmlzbScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgV0lORF9TSEVBUl9ESUFMT0dVRTogRGlhbG9ndWVQYXlsb2FkID0ge1xuICB0YWc6ICdBdG1vc3BoZXJpYyBOb3RpY2UnLFxuICB0aXRsZTogJ1dpbmQgU2hlYXIgJiBBdG1vc3BoZXJpYyBEcmFnJyxcbiAgdGV4dDogJ1dhdGNoIHRoZSBzd2lybGluZyBkdXN0IHdpc3BzIGFyb3VuZCBFYXJ0aFx1MjAxOXMgcmltISBUaG9zZSBnbG93aW5nIGJhbmRzIG1hcmsgdXBwZXItYXRtb3NwaGVyZSB3aW5kIHNoZWFyLiBXaGVuIGEgbG93IHByb2plY3RpbGUgZ3JhemVzIHRoZW0sIGFpciByZXNpc3RhbmNlIHN0ZWFscyBzcGVlZCBhbmQgcHVsbHMgaXRzIG9yYml0IGxvd2VyXHUyMDE0anVzdCBsaWtlIHJlYWwgc2F0ZWxsaXRlcyBuZWVkIHRvIG9yYml0IGFib3ZlIEVhcnRoXHUyMDE5cyBhaXIuJyxcbiAgdGVybUxhYmVsOiAnQXRtb3NwaGVyaWMgRHJhZycsXG4gIHRlcm1EZWZpbml0aW9uOiAnRnJpY3Rpb24gY2F1c2VkIGJ5IGFpciBtb2xlY3VsZXMgcHVzaGluZyBhZ2FpbnN0IGEgbW92aW5nIG9iamVjdCwgc2xvd2luZyBpdCBkb3duIGFuZCBsb3dlcmluZyBpdHMgb3JiaXQuJyxcbn07XG5cbmV4cG9ydCBjb25zdCBKT1VSTkFMX0VOVFJJRVM6IEpvdXJuYWxFbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdzdWJvcmJpdGFsJyxcbiAgICBudW1iZXI6IDEsXG4gICAgdGl0bGU6ICdPbmUgTGF3IGZvciBFYXJ0aCBhbmQgU2t5JyxcbiAgICBkYXRlOiAnUHJpbmNpcGlhLCBCb29rIElJSSAoMTY4NyknLFxuICAgIHVubG9ja0hpbnQ6ICdGaXJlIHRoZSBtb3VudGFpbnRvcCBjYW5ub24gYXQgYSBsb3cgc3BlZWQgKDwgNyBrbS9zKSB0byBvYnNlcnZlIGEgc3ViLW9yYml0YWwgYXJjLicsXG4gICAgYm9keTogJ0JlZm9yZSBJc2FhYyBOZXd0b24sIHNjaG9sYXJzIGJlbGlldmVkIEVhcnRobHkgb2JqZWN0cyBmZWxsIGRvd253YXJkIHdoaWxlIGhlYXZlbmx5IGJvZGllcyBsaWtlIHRoZSBNb29uIG1vdmVkIGluIHNlcGFyYXRlLCBtYWdpY2FsIGNpcmNsZXMuIE5ld3RvbiBpbWFnaW5lZCBhIGNhbm5vbiBhdG9wIGEgbW91bnRhaW4gaGlnaGVyIHRoYW4gdGhlIGF0bW9zcGhlcmU6IGZpcmUgc29mdGx5LCBhbmQgdGhlIGJhbGwgZHJvcHMgbGlrZSBhbiBhcHBsZTsgZmlyZSBmYXN0ZXIsIGFuZCB0aGUgYXJjIHN0cmV0Y2hlcyBmYXJ0aGVyIGFyb3VuZCB0aGUgY3VydmVkIEVhcnRoLicsXG4gICAgbWF0aE5vdGU6ICdVbml2ZXJzYWwgR3Jhdml0eTogRiA9IEcgXHUwMEQ3IChtXHUyMDgxIFx1MDBENyBtXHUyMDgyKSAvIHJcdTAwQjIgXHUyMDE0IEV2ZXJ5IG1hc3MgYXR0cmFjdHMgZXZlcnkgb3RoZXIgbWFzcywgd2Vha2VuaW5nIHdpdGggdGhlIHNxdWFyZSBvZiBkaXN0YW5jZSByLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NpcmN1bGFyJyxcbiAgICBudW1iZXI6IDIsXG4gICAgdGl0bGU6ICdOZXd0b25cdTIwMTlzIFJlYWwgTW9vbiBDYWxjdWxhdGlvbicsXG4gICAgZGF0ZTogJ1dvb2xzdGhvcnBlIE5vdGVib29rICgxNjY2XHUyMDEzMTY4NyknLFxuICAgIHVubG9ja0hpbnQ6ICdBY2hpZXZlIGEgc3RhYmxlIENpcmN1bGFyIE9yYml0ICh+Ny45IGttL3MpIGFsbCB0aGUgd2F5IGFyb3VuZCBFYXJ0aC4nLFxuICAgIGJvZHk6ICdUbyBwcm92ZSB0aGUgc2FtZSBncmF2aXR5IGhvbGRzIHRoZSBNb29uLCBOZXd0b24gY29tcGFyZWQgYSBmYWxsaW5nIGFwcGxlIHRvIHRoZSBNb29uXHUyMDE5cyBvcmJpdC4gVGhlIE1vb24gc2l0cyA2MCBFYXJ0aC1yYWRpaSBhd2F5LiBCeSB0aGUgaW52ZXJzZS1zcXVhcmUgbGF3LCBFYXJ0aFx1MjAxOXMgcHVsbCB0aGVyZSBzaG91bGQgYmUgNjBcdTAwQjIgPSAzLDYwMCB0aW1lcyB3ZWFrZXIuIFN1cmUgZW5vdWdoLCB3aGlsZSBhbiBhcHBsZSBmYWxscyA0LjkgbWV0ZXJzIGluIDEgc2Vjb25kLCB0aGUgTW9vbiBjdXJ2ZXMgdG93YXJkIEVhcnRoIGJ5IDQuOSBtIFx1MDBGNyAzLDYwMCA9IDEuMzYgbWlsbGltZXRlcnMgcGVyIHNlY29uZFx1MjAxNGEgcGVyZmVjdCBtYXRjaCEnLFxuICAgIG1hdGhOb3RlOiAnTmVhci1FYXJ0aCBDaXJjdWxhciBTcGVlZDogdiA9IFx1MjIxQShHTSAvIHIpIFx1MjI0OCA3LjkxIGttL3MgKG92ZXIgMTcsNjAwIG1waCEpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VsbGlwdGljYWwnLFxuICAgIG51bWJlcjogMyxcbiAgICB0aXRsZTogJ1doeSBQbGFuZXRzIFRyYXZlbCBpbiBFbGxpcHNlcycsXG4gICAgZGF0ZTogJ1ByaW5jaXBpYSwgQm9vayBJICgxNjg3KScsXG4gICAgdW5sb2NrSGludDogJ0xhdW5jaCBiZXR3ZWVuIH44LjggYW5kIDEwLjYga20vcyB0byBjb21wbGV0ZSBhIHN0cmV0Y2hlZCBFbGxpcHRpY2FsIE9yYml0LicsXG4gICAgYm9keTogJ0pvaGFubmVzIEtlcGxlciBoYWQgZGlzY292ZXJlZCB0aGF0IHBsYW5ldHMgdHJhY2Ugb3ZhbHMgKGVsbGlwc2VzKSBhcm91bmQgdGhlIFN1biwgbW92aW5nIGZhc3RlciB3aGVuIGNsb3NlIGFuZCBzbG93ZXIgd2hlbiBmYXIuIE5ld3RvbiB1c2VkIGhpcyBuZXcgY2FsY3VsdXMgYW5kIGludmVyc2Utc3F1YXJlIGdyYXZpdHkgbGF3IHRvIG1hdGhlbWF0aWNhbGx5IHByb3ZlIHRoYXQgQU5ZIGludmVyc2Utc3F1YXJlIGZvcmNlIG5hdHVyYWxseSBwcm9kdWNlcyBlbGxpcHRpY2FsIG9yYml0cyEnLFxuICAgIG1hdGhOb3RlOiAnQXQgaGlnaCBhbHRpdHVkZSAoYXBvZ2VlKSwgciBpcyBsYXJnZXIgc28gZ3Jhdml0eSBpcyB3ZWFrZXIgYW5kIHNwZWVkIGRyb3BzOyBhdCBsb3cgYWx0aXR1ZGUgKHBlcmlnZWUpLCBzcGVlZCBwZWFrcyBhZ2Fpbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlc2NhcGUnLFxuICAgIG51bWJlcjogNCxcbiAgICB0aXRsZTogJ0VzY2FwaW5nIEVhcnRoXHUyMDE5cyBHcmF2aXR5IFdlbGwnLFxuICAgIGRhdGU6ICdDZWxlc3RpYWwgTWVjaGFuaWNzICYgTW9kZXJuIFNwYWNlZmxpZ2h0JyxcbiAgICB1bmxvY2tIaW50OiAnRmlyZSBhdCAxMS4yIGttL3Mgb3IgZmFzdGVyIHNvIHRoZSBwcm9qZWN0aWxlIGJyZWFrcyBmcmVlIGludG8gZGVlcCBzcGFjZS4nLFxuICAgIGJvZHk6ICdCZWNhdXNlIGdyYXZpdHkgZmFkZXMgYXMgMS9yXHUwMEIyLCB0aGVyZSBpcyBhIGZpbml0ZSBzcGVlZCB3aGVyZSBhIHByb2plY3RpbGVcdTIwMTlzIGZvcndhcmQgZW5lcmd5IGVxdWFscyB0aGUgdG90YWwgcHVsbCBvZiBFYXJ0aCBhbGwgdGhlIHdheSB0byBpbmZpbml0eS4gVG9kYXksIG1pc3Npb24gZW5naW5lZXJzIHVzZSB0aGlzIGV4YWN0IGVxdWF0aW9uIHRvIHNlbmQgcm92ZXJzIHRvIE1hcnMgYW5kIHRlbGVzY29wZXMgcGFzdCB0aGUgTW9vbi4nLFxuICAgIG1hdGhOb3RlOiAnRXNjYXBlIFZlbG9jaXR5OiB2X2VzY2FwZSA9IFx1MjIxQSgyR00gLyByKSA9IFx1MjIxQTIgXHUwMEQ3IHZfY2lyY3VsYXIgXHUyMjQ4IDExLjE5IGttL3MuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHJpc20nLFxuICAgIG51bWJlcjogNSxcbiAgICB0aXRsZTogJ1RoZSBDcnVjaWFsIFByaXNtIEV4cGVyaW1lbnQnLFxuICAgIGRhdGU6ICdPcHRpY2tzICgxNjcyIC8gMTcwNCknLFxuICAgIHVubG9ja0hpbnQ6ICdWaXNpdCB0aGUgUHJpc20gTGFiIGFuZCBhbGlnbiBib3RoIGdsYXNzIHByaXNtcyB0byBzcGxpdCBhbmQgcmVjb21iaW5lIHdoaXRlIHN1bmxpZ2h0LicsXG4gICAgYm9keTogJ0JlZm9yZSBwdWJsaXNoaW5nIFByaW5jaXBpYSwgTmV3dG9uIGRhcmtlbmVkIGhpcyByb29tLCBsZXQgYSB0aGluIGJlYW0gb2Ygc3VubGlnaHQgdGhyb3VnaCBhIHNodXR0ZXIsIGFuZCBwYXNzZWQgaXQgdGhyb3VnaCB0d28gZ2xhc3MgcHJpc21zLiBUaGUgZmlyc3Qgc3BsaXQgd2hpdGUgbGlnaHQgaW50byBhIHJhaW5ib3c7IHRoZSBzZWNvbmQgcmVjb21iaW5lZCB0aGUgcmFpbmJvdyBiYWNrIGludG8gcHVyZSB3aGl0ZSBsaWdodFx1MjAxNHByb3ZpbmcgY29sb3JzIGJlbG9uZyB0byBsaWdodCBpdHNlbGYsIG5vdCB0aGUgZ2xhc3MuJyxcbiAgICBtYXRoTm90ZTogJ1Nob3J0ZXIgd2F2ZWxlbmd0aHMgKHZpb2xldCB+NDAwIG5tKSBiZW5kIG1vcmUgc2hhcnBseSBpbiBnbGFzcyB0aGFuIGxvbmdlciB3YXZlbGVuZ3RocyAocmVkIH43MDAgbm0pLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEdsb3NzYXJ5VGVybVtdID0gW1xuICB7XG4gICAgdGVybTogJ1VuaXZlcnNhbCBHcmF2aXR5IChGID0gR21cdTIwODFtXHUyMDgyL3JcdTAwQjIpJyxcbiAgICBwbGFpbk1lYW5pbmc6ICdBbiBpbnZpc2libGUgcHVsbGluZyBmb3JjZSBiZXR3ZWVuIGFueSB0d28gb2JqZWN0cyB3aXRoIG1hc3MuIEJpZ2dlciBtYXNzIG1lYW5zIHN0cm9uZ2VyIHB1bGw7IGdyZWF0ZXIgZGlzdGFuY2UgbWVhbnMgcmFwaWRseSB3ZWFrZXIgcHVsbC4nLFxuICAgIGV4YW1wbGU6ICdEb3VibGluZyB5b3VyIGRpc3RhbmNlIGZyb20gRWFydGhcdTIwMTlzIGNlbnRlciBjdXRzIGdyYXZpdHlcdTIwMTlzIHB1bGwgdG8gb25lLWZvdXJ0aCAoMS8yXHUwMEIyID0gMS80KS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ09yYml0YWwgVmVsb2NpdHknLFxuICAgIHBsYWluTWVhbmluZzogJ1RoZSBzaWRld2F5cyBzcGVlZCBuZWVkZWQgdG8gY29udGludW91c2x5IGZhbGwgYXJvdW5kIGEgcGxhbmV0IHdpdGhvdXQgaGl0dGluZyBpdC4nLFxuICAgIGV4YW1wbGU6ICdUaGUgSW50ZXJuYXRpb25hbCBTcGFjZSBTdGF0aW9uIHJhY2VzIHNpZGV3YXlzIGF0IH43Ljcga20vcyBzbyBpdCBzdGF5cyBpbiBvcmJpdC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VsbGlwdGljYWwgT3JiaXQnLFxuICAgIHBsYWluTWVhbmluZzogJ0Egc3RyZXRjaGVkIG92YWwgcGF0aCBhcm91bmQgYSBwbGFuZXQgb3Igc3Rhci4nLFxuICAgIGV4YW1wbGU6ICdDb21ldHMgYW5kIG1hbnkgd2VhdGhlciBzYXRlbGxpdGVzIGZvbGxvdyBlbGxpcHRpY2FsIG9yYml0cywgc3dpbmdpbmcgY2xvc2UgYW5kIHRoZW4gZmFyIGF3YXkuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdFc2NhcGUgVmVsb2NpdHknLFxuICAgIHBsYWluTWVhbmluZzogJ1RoZSBsYXVuY2ggc3BlZWQgcmVxdWlyZWQgdG8gYnJlYWsgY29tcGxldGVseSBmcmVlIG9mIGEgcGxhbmV0XHUyMDE5cyBncmF2aXR5IHdpdGhvdXQgbmVlZGluZyBleHRyYSByb2NrZXQgZnVlbC4nLFxuICAgIGV4YW1wbGU6ICdGcm9tIEVhcnRoXHUyMDE5cyBzdXJmYWNlLCBlc2NhcGUgdmVsb2NpdHkgaXMgYWJvdXQgMTEuMiBrbS9zIChhYm91dCAyNSwwMDAgbXBoKS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1dpbmQgU2hlYXIgJiBBdG1vc3BoZXJpYyBEcmFnJyxcbiAgICBwbGFpbk1lYW5pbmc6ICdCYW5kcyBvZiBtb3ZpbmcgYWlyIGluIHRoZSB1cHBlciBhdG1vc3BoZXJlIHRoYXQgcHVzaCBvbiBmYXN0LW1vdmluZyBvYmplY3RzIGFuZCBzbG93IHRoZW0gZG93biB0aHJvdWdoIGZyaWN0aW9uLicsXG4gICAgZXhhbXBsZTogJ1JvY2tldHMgY2xpbWIgYWJvdmUgdGhlIHRoaWNrZXN0IGFpciBmaXJzdCBzbyBkcmFnIGRvZXMgbm90IHNsb3cgdGhlbSBvdXQgb2Ygb3JiaXQuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdSZWZyYWN0aW9uICYgRGlzcGVyc2lvbicsXG4gICAgcGxhaW5NZWFuaW5nOiAnVGhlIGJlbmRpbmcgb2YgbGlnaHQgYXMgaXQgcGFzc2VzIGZyb20gYWlyIGludG8gZ2xhc3MuIEJlY2F1c2UgZWFjaCBjb2xvciBiZW5kcyBzbGlnaHRseSBkaWZmZXJlbnRseSwgd2hpdGUgc3VubGlnaHQgZmFucyBvdXQgaW50byBhIHJhaW5ib3cuJyxcbiAgICBleGFtcGxlOiAnUmFpbmRyb3BzIGFjdCBsaWtlIHRpbnkgcHJpc21zIGluIHRoZSBza3kgdG8gY3JlYXRlIG5hdHVyYWwgcmFpbmJvd3MuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIERJU0NPVkVSWV9ESUFMT0dVRVMsXG4gIEdMT1NTQVJZX1RFUk1TLFxuICBKT1VSTkFMX0VOVFJJRVMsXG4gIFRVVE9SSUFMX1NURVBTLFxuICBXSU5EX1NIRUFSX0RJQUxPR1VFLFxufSBmcm9tICcuL2NvbnRlbnQnO1xuaW1wb3J0IHR5cGUge1xuICBEaWFsb2d1ZVBheWxvYWQsXG4gIERpc2NvdmVyeUlkLFxuICBMYWJNb2RlLFxuICBPcmJpdGFsU3RhdGUsXG4gIFByaXNtU25hcHNob3QsXG4gIFRlbGVtZXRyeVNuYXBzaG90LFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGV2ZW50c0J1czogRXZlbnRFbWl0dGVyO1xuICBwcml2YXRlIGlzVG91Y2hEZXZpY2U6IGJvb2xlYW47XG4gIHByaXZhdGUgam91cm5hbFRhYjogJ2VudHJpZXMnIHwgJ2dsb3NzYXJ5JyA9ICdlbnRyaWVzJztcbiAgcHJpdmF0ZSB1bmxvY2tlZERpc2NvdmVyaWVzID0gbmV3IFNldDxEaXNjb3ZlcnlJZD4oKTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFNraXBwZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhY3RpdmVEaWFsb2d1ZTogRGlhbG9ndWVQYXlsb2FkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGlhbG9ndWVRdWV1ZTogRGlhbG9ndWVQYXlsb2FkW10gPSBbXTtcbiAgcHJpdmF0ZSBjdXJyZW50SGlnaGxpZ2h0RWw6IEhUTUxFbGVtZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdG9wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1iYXInKSE7XG4gIHByaXZhdGUgYm90dG9tRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tZG9jaycpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0U3RlcFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC10YWcnKSE7XG4gIHByaXZhdGUgdHV0VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGV4dCcpITtcblxuICBwcml2YXRlIHBhbmVsQ2Fubm9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLWNhbm5vbicpITtcbiAgcHJpdmF0ZSBwYW5lbFByaXNtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLXByaXNtJykhO1xuICBwcml2YXRlIHRhYkNhbm5vbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItY2Fubm9uJykhO1xuICBwcml2YXRlIHRhYlByaXNtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1wcmlzbScpITtcblxuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBidG5Kb3VybmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1qb3VybmFsJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgYnRuV2luZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4td2luZCcpITtcblxuICBwcml2YXRlIHNsaWRlclZlbG9jaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci12ZWxvY2l0eScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsVmVsb2NpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXZlbG9jaXR5JykhO1xuICBwcml2YXRlIHNsaWRlckFuZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hbmdsZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsQW5nbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWFuZ2xlJykhO1xuXG4gIHByaXZhdGUgdGVsZVNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtc3BlZWQnKSE7XG4gIHByaXZhdGUgdGVsZUFsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLWFsdCcpITtcbiAgcHJpdmF0ZSB0ZWxlR3JhdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLWdyYXYnKSE7XG4gIHByaXZhdGUgdGVsZU9yYml0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLW9yYml0cycpITtcbiAgcHJpdmF0ZSB0ZWxlU3RhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS1zdGF0ZScpITtcblxuICBwcml2YXRlIHNsaWRlclByaXNtMSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItcHJpc20xJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxQcmlzbTEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXByaXNtMScpITtcbiAgcHJpdmF0ZSBzbGlkZXJQcmlzbTIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXByaXNtMicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsUHJpc20yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1wcmlzbTInKSE7XG4gIHByaXZhdGUgbWV0ZXJTcGxpdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1zcGxpdCcpITtcbiAgcHJpdmF0ZSBtZXRlclJlY29tYmluZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1yZWNvbWJpbmUnKSE7XG4gIHByaXZhdGUgcHJpc21TdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJpc20tc3RhdHVzJykhO1xuXG4gIHByaXZhdGUgZGlhbG9ndWVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFsb2d1ZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBkbGdUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGxnLXRhZycpITtcbiAgcHJpdmF0ZSBkbGdUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkbGctdGl0bGUnKSE7XG4gIHByaXZhdGUgZGxnVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkbGctdGV4dCcpITtcbiAgcHJpdmF0ZSBkbGdUZXJtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RsZy10ZXJtJykhO1xuICBwcml2YXRlIGJ0bkRsZ0pvdXJuYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRsZy1qb3VybmFsJykhO1xuICBwcml2YXRlIGJ0bkRsZ09rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kbGctb2snKSE7XG5cbiAgcHJpdmF0ZSBqb3VybmFsTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBqb3VybmFsQ29udGVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqb3VybmFsLWNvbnRlbnQnKSE7XG4gIHByaXZhdGUganRhYkVudHJpZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnanRhYi1lbnRyaWVzJykhO1xuICBwcml2YXRlIGp0YWJHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqdGFiLWdsb3NzYXJ5JykhO1xuXG4gIGNvbnN0cnVjdG9yKGV2ZW50c0J1czogRXZlbnRFbWl0dGVyKSB7XG4gICAgdGhpcy5ldmVudHNCdXMgPSBldmVudHNCdXM7XG4gICAgdGhpcy5pc1RvdWNoRGV2aWNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyk7XG5cbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbUV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSE7XG4gICAgc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTpzdGFydCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50YWJDYW5ub24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTptb2RlJywgJ2Nhbm5vbicpO1xuICAgIH0pO1xuICAgIHRoaXMudGFiUHJpc20uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTptb2RlJywgJ3ByaXNtJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkpvdXJuYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5Kb3VybmFsKCdlbnRyaWVzJykpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3VpOm11dGUnKSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdHV0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy50dXRvcmlhbFNraXBwZWQgPSB0cnVlO1xuICAgICAgdGhpcy51cGRhdGVUdXRvcmlhbFVJKCk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTp0dXRvcmlhbC1za2lwcGVkJyk7XG4gICAgfSk7XG5cbiAgICAvLyBWZWxvY2l0eSBjb250cm9sc1xuICAgIHRoaXMuc2xpZGVyVmVsb2NpdHkuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2ID0gcGFyc2VGbG9hdCh0aGlzLnNsaWRlclZlbG9jaXR5LnZhbHVlKTtcbiAgICAgIHRoaXMudmFsVmVsb2NpdHkudGV4dENvbnRlbnQgPSBgJHt2LnRvRml4ZWQoMSl9IGttL3NgO1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndWk6dmVsb2NpdHknLCB2KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZlbC1kb3duJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDIuMCwgTWF0aC5yb3VuZCgocGFyc2VGbG9hdCh0aGlzLnNsaWRlclZlbG9jaXR5LnZhbHVlKSAtIDAuMykgKiAxMCkgLyAxMCk7XG4gICAgICB0aGlzLnNldFZlbG9jaXR5RGlzcGxheShuZXh0KTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3VpOnZlbG9jaXR5JywgbmV4dCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12ZWwtdXAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gTWF0aC5taW4oMTQuMCwgTWF0aC5yb3VuZCgocGFyc2VGbG9hdCh0aGlzLnNsaWRlclZlbG9jaXR5LnZhbHVlKSArIDAuMykgKiAxMCkgLyAxMCk7XG4gICAgICB0aGlzLnNldFZlbG9jaXR5RGlzcGxheShuZXh0KTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3VpOnZlbG9jaXR5JywgbmV4dCk7XG4gICAgfSk7XG5cbiAgICAvLyBBbmdsZSBjb250cm9sc1xuICAgIHRoaXMuc2xpZGVyQW5nbGUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCBhID0gcGFyc2VJbnQodGhpcy5zbGlkZXJBbmdsZS52YWx1ZSwgMTApO1xuICAgICAgdGhpcy52YWxBbmdsZS50ZXh0Q29udGVudCA9IGAke2F9XHUwMEIwYDtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3VpOmFuZ2xlJywgYSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hbmctZG93bicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1heCgtNSwgcGFyc2VJbnQodGhpcy5zbGlkZXJBbmdsZS52YWx1ZSwgMTApIC0gMik7XG4gICAgICB0aGlzLnNldEFuZ2xlRGlzcGxheShuZXh0KTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3VpOmFuZ2xlJywgbmV4dCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hbmctdXAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gTWF0aC5taW4oMjAsIHBhcnNlSW50KHRoaXMuc2xpZGVyQW5nbGUudmFsdWUsIDEwKSArIDIpO1xuICAgICAgdGhpcy5zZXRBbmdsZURpc3BsYXkobmV4dCk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTphbmdsZScsIG5leHQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maXJlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndWk6ZmlyZScpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuV2luZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3VpOnRvZ2dsZS13aW5kJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhcicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3VpOmNsZWFyJyk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmlzbSBjb250cm9sc1xuICAgIGNvbnN0IGVtaXRQcmlzbXMgPSAoKSA9PiB7XG4gICAgICBjb25zdCBwMSA9IHBhcnNlSW50KHRoaXMuc2xpZGVyUHJpc20xLnZhbHVlLCAxMCk7XG4gICAgICBjb25zdCBwMiA9IHBhcnNlSW50KHRoaXMuc2xpZGVyUHJpc20yLnZhbHVlLCAxMCk7XG4gICAgICB0aGlzLnZhbFByaXNtMS50ZXh0Q29udGVudCA9IGAke3AxfVx1MDBCMGA7XG4gICAgICB0aGlzLnZhbFByaXNtMi50ZXh0Q29udGVudCA9IGAke3AyfVx1MDBCMGA7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTpwcmlzbXMnLCB7IHAxLCBwMiB9KTtcbiAgICB9O1xuICAgIHRoaXMuc2xpZGVyUHJpc20xLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgZW1pdFByaXNtcyk7XG4gICAgdGhpcy5zbGlkZXJQcmlzbTIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBlbWl0UHJpc21zKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcDEtZG93bicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2xpZGVyUHJpc20xLnZhbHVlID0gU3RyaW5nKE1hdGgubWF4KC00NSwgcGFyc2VJbnQodGhpcy5zbGlkZXJQcmlzbTEudmFsdWUsIDEwKSAtIDQpKTtcbiAgICAgIGVtaXRQcmlzbXMoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXAxLXVwJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zbGlkZXJQcmlzbTEudmFsdWUgPSBTdHJpbmcoTWF0aC5taW4oNDUsIHBhcnNlSW50KHRoaXMuc2xpZGVyUHJpc20xLnZhbHVlLCAxMCkgKyA0KSk7XG4gICAgICBlbWl0UHJpc21zKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wMi1kb3duJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zbGlkZXJQcmlzbTIudmFsdWUgPSBTdHJpbmcoTWF0aC5tYXgoLTQ1LCBwYXJzZUludCh0aGlzLnNsaWRlclByaXNtMi52YWx1ZSwgMTApIC0gNCkpO1xuICAgICAgZW1pdFByaXNtcygpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcDItdXAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNsaWRlclByaXNtMi52YWx1ZSA9IFN0cmluZyhNYXRoLm1pbig0NSwgcGFyc2VJbnQodGhpcy5zbGlkZXJQcmlzbTIudmFsdWUsIDEwKSArIDQpKTtcbiAgICAgIGVtaXRQcmlzbXMoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXByaXNtLXJlc2V0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zbGlkZXJQcmlzbTEudmFsdWUgPSAnMCc7XG4gICAgICB0aGlzLnNsaWRlclByaXNtMi52YWx1ZSA9ICcwJztcbiAgICAgIGVtaXRQcmlzbXMoKTtcbiAgICB9KTtcblxuICAgIC8vIERpYWxvZ3VlIGJ1dHRvbnNcbiAgICB0aGlzLmJ0bkRsZ09rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5kaXNtaXNzRGlhbG9ndWUoKSk7XG4gICAgdGhpcy5idG5EbGdKb3VybmFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5kaXNtaXNzRGlhbG9ndWUoKTtcbiAgICAgIHRoaXMub3BlbkpvdXJuYWwoJ2VudHJpZXMnKTtcbiAgICB9KTtcblxuICAgIC8vIEpvdXJuYWwgbW9kYWwgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tam91cm5hbC1jbG9zZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VKb3VybmFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5qdGFiRW50cmllcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuam91cm5hbFRhYiA9ICdlbnRyaWVzJztcbiAgICAgIHRoaXMucmVuZGVySm91cm5hbENvbnRlbnQoKTtcbiAgICB9KTtcbiAgICB0aGlzLmp0YWJHbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuam91cm5hbFRhYiA9ICdnbG9zc2FyeSc7XG4gICAgICB0aGlzLnJlbmRlckpvdXJuYWxDb250ZW50KCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5SHVkKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYm90dG9tRG9jay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RlKG1vZGU6IExhYk1vZGUpOiB2b2lkIHtcbiAgICBjb25zdCBpc0Nhbm5vbiA9IG1vZGUgPT09ICdjYW5ub24nO1xuICAgIHRoaXMucGFuZWxDYW5ub24uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzQ2Fubm9uKTtcbiAgICB0aGlzLnBhbmVsUHJpc20uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNDYW5ub24pO1xuICAgIHRoaXMudGFiQ2Fubm9uLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1hY3RpdmUnLCBpc0Nhbm5vbik7XG4gICAgdGhpcy50YWJQcmlzbS5jbGFzc0xpc3QudG9nZ2xlKCdidG4tYWN0aXZlJywgIWlzQ2Fubm9uKTtcbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsVUkobW9kZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0VmVsb2NpdHlEaXNwbGF5KGttczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zbGlkZXJWZWxvY2l0eS52YWx1ZSA9IGttcy50b0ZpeGVkKDEpO1xuICAgIHRoaXMudmFsVmVsb2NpdHkudGV4dENvbnRlbnQgPSBgJHtrbXMudG9GaXhlZCgxKX0ga20vc2A7XG4gIH1cblxuICBwdWJsaWMgc2V0QW5nbGVEaXNwbGF5KGRlZzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zbGlkZXJBbmdsZS52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKGRlZykpO1xuICAgIHRoaXMudmFsQW5nbGUudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKGRlZyl9XHUwMEIwYDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRXaW5kRGlzcGxheShlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5XaW5kLnRleHRDb250ZW50ID0gZW5hYmxlZCA/ICdXaW5kOiBPbicgOiAnV2luZDogT2ZmJztcbiAgICB0aGlzLmJ0bldpbmQuY2xhc3NMaXN0LnRvZ2dsZSgnYnRuLWFjdGl2ZScsIGVuYWJsZWQpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVEaXNwbGF5KG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY29yZUFuZERpc2NvdmVyaWVzKHNjb3JlOiBudW1iZXIsIGRpc2NvdmVyaWVzOiBEaXNjb3ZlcnlJZFtdLCBza2lwcGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gICAgdGhpcy51bmxvY2tlZERpc2NvdmVyaWVzID0gbmV3IFNldChkaXNjb3Zlcmllcyk7XG4gICAgdGhpcy50dXRvcmlhbFNraXBwZWQgPSBza2lwcGVkO1xuICAgIHRoaXMuYnRuSm91cm5hbC50ZXh0Q29udGVudCA9IGBKb3VybmFsICgke3RoaXMudW5sb2NrZWREaXNjb3Zlcmllcy5zaXplfS81KWA7XG4gICAgdGhpcy51cGRhdGVUdXRvcmlhbFVJKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVGVsZW1ldHJ5KHNuYXA6IFRlbGVtZXRyeVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy50ZWxlU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNwZWVkS21zLnRvRml4ZWQoMSl9IGttL3NgO1xuICAgIHRoaXMudGVsZUFsdC50ZXh0Q29udGVudCA9IGAke3NuYXAuYWx0aXR1ZGVLbS50b0xvY2FsZVN0cmluZygpfSBrbWA7XG4gICAgdGhpcy50ZWxlR3Jhdi50ZXh0Q29udGVudCA9IGAke3NuYXAuZ3Jhdml0eUcudG9GaXhlZCgyKX0gZ2A7XG4gICAgdGhpcy50ZWxlT3JiaXRzLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAub3JiaXRzQ29tcGxldGVkKTtcblxuICAgIGNvbnN0IGJhZGdlID0gdGhpcy50ZWxlU3RhdGU7XG4gICAgYmFkZ2UuY2xhc3NOYW1lID0gJ3N0YXRlLWJhZGdlJztcbiAgICBpZiAoc25hcC5pbldpbmRTaGVhciAmJiBzbmFwLmFjdGl2ZVByb2plY3RpbGVzID4gMCkge1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnV2luZCBTaGVhciBEcmFnISc7XG4gICAgICBiYWRnZS5jbGFzc0xpc3QuYWRkKCdzdGF0ZS1zdWJvcmJpdGFsJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGxhYmVsTWFwOiBSZWNvcmQ8T3JiaXRhbFN0YXRlLCB7IGxhYmVsOiBzdHJpbmc7IGNsczogc3RyaW5nIH0+ID0ge1xuICAgICAgcmVhZHk6IHsgbGFiZWw6ICdSZWFkeSB0byBGaXJlJywgY2xzOiAnJyB9LFxuICAgICAgc3Vib3JiaXRhbDogeyBsYWJlbDogJ1N1Yi1PcmJpdGFsIChGYWxsaW5nKScsIGNsczogJ3N0YXRlLXN1Ym9yYml0YWwnIH0sXG4gICAgICBjaXJjdWxhcjogeyBsYWJlbDogJ0NpcmN1bGFyIE9yYml0IScsIGNsczogJ3N0YXRlLWNpcmN1bGFyJyB9LFxuICAgICAgZWxsaXB0aWNhbDogeyBsYWJlbDogJ0VsbGlwdGljYWwgT3JiaXQhJywgY2xzOiAnc3RhdGUtZWxsaXB0aWNhbCcgfSxcbiAgICAgIGVzY2FwZTogeyBsYWJlbDogJ0VzY2FwZSBWZWxvY2l0eSEnLCBjbHM6ICdzdGF0ZS1lc2NhcGUnIH0sXG4gICAgfTtcbiAgICBjb25zdCBpbmZvID0gbGFiZWxNYXBbc25hcC5zdGF0ZV07XG4gICAgYmFkZ2UudGV4dENvbnRlbnQgPSBpbmZvLmxhYmVsO1xuICAgIGlmIChpbmZvLmNscykgYmFkZ2UuY2xhc3NMaXN0LmFkZChpbmZvLmNscyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlUHJpc21EaXNwbGF5KHNuYXA6IFByaXNtU25hcHNob3QsIHN5bmNTbGlkZXJzOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHN5bmNTbGlkZXJzKSB7XG4gICAgICB0aGlzLnNsaWRlclByaXNtMS52YWx1ZSA9IFN0cmluZyhzbmFwLnByaXNtMUFuZ2xlRGVnKTtcbiAgICAgIHRoaXMuc2xpZGVyUHJpc20yLnZhbHVlID0gU3RyaW5nKHNuYXAucHJpc20yQW5nbGVEZWcpO1xuICAgICAgdGhpcy52YWxQcmlzbTEudGV4dENvbnRlbnQgPSBgJHtzbmFwLnByaXNtMUFuZ2xlRGVnfVx1MDBCMGA7XG4gICAgICB0aGlzLnZhbFByaXNtMi50ZXh0Q29udGVudCA9IGAke3NuYXAucHJpc20yQW5nbGVEZWd9XHUwMEIwYDtcbiAgICB9XG4gICAgdGhpcy5tZXRlclNwbGl0LnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChzbmFwLnNwbGl0UXVhbGl0eSAqIDEwMCl9JWA7XG4gICAgdGhpcy5tZXRlclJlY29tYmluZS5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQoc25hcC5yZWNvbWJpbmVRdWFsaXR5ICogMTAwKX0lYDtcblxuICAgIHRoaXMucHJpc21TdGF0dXMuY2xhc3NOYW1lID0gJ3N0YXRlLWJhZGdlJztcbiAgICBpZiAoc25hcC5zb2x2ZWQpIHtcbiAgICAgIHRoaXMucHJpc21TdGF0dXMudGV4dENvbnRlbnQgPSAnV2hpdGUgTGlnaHQgUmVjb21iaW5lZCEnO1xuICAgICAgdGhpcy5wcmlzbVN0YXR1cy5jbGFzc0xpc3QuYWRkKCdzdGF0ZS1jaXJjdWxhcicpO1xuICAgIH0gZWxzZSBpZiAoc25hcC5zcGxpdFF1YWxpdHkgPj0gMC44NSkge1xuICAgICAgdGhpcy5wcmlzbVN0YXR1cy50ZXh0Q29udGVudCA9ICdSYWluYm93IFNwbGl0IFx1MjAxNCBBbGlnbiBQcmlzbSAyJztcbiAgICAgIHRoaXMucHJpc21TdGF0dXMuY2xhc3NMaXN0LmFkZCgnc3RhdGUtZWxsaXB0aWNhbCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnByaXNtU3RhdHVzLnRleHRDb250ZW50ID0gJ1JvdGF0ZSBQcmlzbSAxICh+MjJcdTAwQjApJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVHV0b3JpYWxVSShjdXJyZW50TW9kZT86IExhYk1vZGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jdXJyZW50SGlnaGxpZ2h0RWwpIHtcbiAgICAgIHRoaXMuY3VycmVudEhpZ2hsaWdodEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLWhpZ2hsaWdodCcpO1xuICAgICAgdGhpcy5jdXJyZW50SGlnaGxpZ2h0RWwgPSBudWxsO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU2tpcHBlZCB8fCAhdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBuZXh0U3RlcCA9IFRVVE9SSUFMX1NURVBTLmZpbmQoKHMpID0+ICF0aGlzLnVubG9ja2VkRGlzY292ZXJpZXMuaGFzKHMuZ29hbERpc2NvdmVyeSkpO1xuICAgIGlmICghbmV4dFN0ZXApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnR1dFN0ZXBUYWcudGV4dENvbnRlbnQgPSBgU3RlcCAke25leHRTdGVwLmlkfS81YDtcbiAgICB0aGlzLnR1dFRleHQudGV4dENvbnRlbnQgPSB0aGlzLmlzVG91Y2hEZXZpY2UgPyBuZXh0U3RlcC50ZXh0VG91Y2ggOiBuZXh0U3RlcC50ZXh0RGVza3RvcDtcblxuICAgIGxldCBoaWdobGlnaHRJZCA9IG5leHRTdGVwLmhpZ2hsaWdodEVsZW1lbnRJZDtcbiAgICBpZiAobmV4dFN0ZXAuaWQgPT09IDUgJiYgY3VycmVudE1vZGUgPT09ICdwcmlzbScpIHtcbiAgICAgIGhpZ2hsaWdodElkID0gJ3dyYXAtcHJpc20xJztcbiAgICB9XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChoaWdobGlnaHRJZCk7XG4gICAgaWYgKGVsKSB7XG4gICAgICBlbC5jbGFzc0xpc3QuYWRkKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgICAgIHRoaXMuY3VycmVudEhpZ2hsaWdodEVsID0gZWw7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dEaXNjb3ZlcnlEaWFsb2d1ZShpZDogRGlzY292ZXJ5SWQpOiB2b2lkIHtcbiAgICBjb25zdCBwYXlsb2FkID0gRElTQ09WRVJZX0RJQUxPR1VFU1tpZF07XG4gICAgaWYgKHBheWxvYWQpIHtcbiAgICAgIHRoaXMucXVldWVEaWFsb2d1ZShwYXlsb2FkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1dpbmRTaGVhckRpYWxvZ3VlKCk6IHZvaWQge1xuICAgIHRoaXMucXVldWVEaWFsb2d1ZShXSU5EX1NIRUFSX0RJQUxPR1VFKTtcbiAgfVxuXG4gIHB1YmxpYyBxdWV1ZURpYWxvZ3VlKHBheWxvYWQ6IERpYWxvZ3VlUGF5bG9hZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZURpYWxvZ3VlKSB7XG4gICAgICB0aGlzLmRpYWxvZ3VlUXVldWUucHVzaChwYXlsb2FkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5hY3RpdmVEaWFsb2d1ZSA9IHBheWxvYWQ7XG4gICAgdGhpcy5kbGdUYWcudGV4dENvbnRlbnQgPSBwYXlsb2FkLnRhZztcbiAgICB0aGlzLmRsZ1RpdGxlLnRleHRDb250ZW50ID0gcGF5bG9hZC50aXRsZTtcbiAgICB0aGlzLmRsZ1RleHQudGV4dENvbnRlbnQgPSBwYXlsb2FkLnRleHQ7XG4gICAgdGhpcy5kbGdUZXJtLmlubmVySFRNTCA9IGA8c3Ryb25nPiR7cGF5bG9hZC50ZXJtTGFiZWx9Ojwvc3Ryb25nPiAke3BheWxvYWQudGVybURlZmluaXRpb259YDtcbiAgICB0aGlzLmJ0bkRsZ0pvdXJuYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXBheWxvYWQudW5sb2NrZWRKb3VybmFsSWQpO1xuICAgIHRoaXMuZGlhbG9ndWVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTptb2RhbC1vcGVuJywgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc0RpYWxvZ3VlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVEaWFsb2d1ZSkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlRGlhbG9ndWUgPSBudWxsO1xuICAgIHRoaXMuZGlhbG9ndWVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTpjbGljaycpO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmRpYWxvZ3VlUXVldWUuc2hpZnQoKTtcbiAgICBpZiAobmV4dCkge1xuICAgICAgdGhpcy5xdWV1ZURpYWxvZ3VlKG5leHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTptb2RhbC1vcGVuJywgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMuZGlhbG9ndWVNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5qb3VybmFsTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkpvdXJuYWwodGFiOiAnZW50cmllcycgfCAnZ2xvc3NhcnknID0gJ2VudHJpZXMnKTogdm9pZCB7XG4gICAgdGhpcy5qb3VybmFsVGFiID0gdGFiO1xuICAgIHRoaXMucmVuZGVySm91cm5hbENvbnRlbnQoKTtcbiAgICB0aGlzLmpvdXJuYWxNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTpjbGljaycpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3VpOm1vZGFsLW9wZW4nLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUpvdXJuYWwoKTogdm9pZCB7XG4gICAgdGhpcy5qb3VybmFsTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndWk6Y2xpY2snKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd1aTptb2RhbC1vcGVuJywgQm9vbGVhbih0aGlzLmFjdGl2ZURpYWxvZ3VlKSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckpvdXJuYWxDb250ZW50KCk6IHZvaWQge1xuICAgIHRoaXMuanRhYkVudHJpZXMuY2xhc3NMaXN0LnRvZ2dsZSgnYnRuLWFjdGl2ZScsIHRoaXMuam91cm5hbFRhYiA9PT0gJ2VudHJpZXMnKTtcbiAgICB0aGlzLmp0YWJHbG9zc2FyeS5jbGFzc0xpc3QudG9nZ2xlKCdidG4tYWN0aXZlJywgdGhpcy5qb3VybmFsVGFiID09PSAnZ2xvc3NhcnknKTtcbiAgICB0aGlzLmpvdXJuYWxDb250ZW50LmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKHRoaXMuam91cm5hbFRhYiA9PT0gJ2VudHJpZXMnKSB7XG4gICAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIEpPVVJOQUxfRU5UUklFUykge1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMudW5sb2NrZWREaXNjb3Zlcmllcy5oYXMoZW50cnkuaWQpO1xuICAgICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGNhcmQuY2xhc3NOYW1lID0gYGVudHJ5LWNhcmQke3VubG9ja2VkID8gJycgOiAnIGxvY2tlZCd9YDtcbiAgICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZW50cnktaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxoMyBjbGFzcz1cImVudHJ5LXRpdGxlXCI+RW50cnkgIyR7ZW50cnkubnVtYmVyfTogJHtlbnRyeS50aXRsZX08L2gzPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImVudHJ5LWRhdGVcIj4ke2VudHJ5LmRhdGV9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImVudHJ5LWJvZHlcIj4ke2VudHJ5LmJvZHl9PC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImVudHJ5LW1hdGhcIj4ke2VudHJ5Lm1hdGhOb3RlfTwvZGl2PlxuICAgICAgICAgIGA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZW50cnktaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxoMyBjbGFzcz1cImVudHJ5LXRpdGxlXCI+RW50cnkgIyR7ZW50cnkubnVtYmVyfTogTG9ja2VkIERpc2NvdmVyeTwvaDM+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZW50cnktZGF0ZVwiPlVuZXhwbG9yZWQ8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwiZW50cnktYm9keVwiPjxlbT5Ib3cgdG8gdW5sb2NrOjwvZW0+ICR7ZW50cnkudW5sb2NrSGludH08L3A+XG4gICAgICAgICAgYDtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmpvdXJuYWxDb250ZW50LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgR0xPU1NBUllfVEVSTVMpIHtcbiAgICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBjYXJkLmNsYXNzTmFtZSA9ICdlbnRyeS1jYXJkJztcbiAgICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImVudHJ5LWhlYWRlclwiPlxuICAgICAgICAgICAgPGgzIGNsYXNzPVwiZW50cnktdGl0bGVcIj4ke2l0ZW0udGVybX08L2gzPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwiZW50cnktYm9keVwiPiR7aXRlbS5wbGFpbk1lYW5pbmd9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJlbnRyeS1tYXRoXCI+PHN0cm9uZz5SZWFsLVdvcmxkIEV4YW1wbGU6PC9zdHJvbmc+ICR7aXRlbS5leGFtcGxlfTwvZGl2PlxuICAgICAgICBgO1xuICAgICAgICB0aGlzLmpvdXJuYWxDb250ZW50LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgICAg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R0QsaUJBQWEsT0FBTyxFQUFFLEdBQUcsY0FBYyxHQUFHLFNBQVMsRUFBRTtBQUdyRCxXQUFPLE9BQU87QUFBQSxNQUNaLE9BQU87QUFBQSxRQUNMO0FBQUEsUUFDQSxNQUFNO0FBQUEsUUFDTixPQUFPLFNBQVM7QUFBQSxRQUNoQixPQUFPO0FBQUEsUUFDUCxhQUFhLENBQUMsR0FBRyxTQUFTLFdBQVc7QUFBQSxRQUNyQyxhQUFhO0FBQUEsUUFDYixVQUFVO0FBQUEsUUFDVixhQUFhLFNBQVM7QUFBQSxRQUN0QixjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsUUFDYixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsS0FBSztBQUFBLE1BQzFCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLFlBQUksQ0FBQyxTQUFVO0FBQ2YsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsbUJBQVMsZUFBZSxFQUFFO0FBQUEsUUFDNUI7QUFDQSx3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBVSxVQUFTLFlBQVk7QUFBQSxNQUNyQztBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBVSxVQUFTLFlBQVk7QUFBQSxNQUNyQztBQUFBLE1BQ0EsWUFBWTtBQUNWLHdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxhQUFhO0FBQ1gsa0JBQVUsV0FBVztBQUNyQix3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsWUFBWSxLQUFhO0FBQ3ZCLGtCQUFVLGVBQWUsR0FBRztBQUM1QixZQUFJLG1CQUFtQixHQUFHO0FBQzFCLHdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxRQUFRLE1BQWU7QUFDckIsa0JBQVUsV0FBVyxJQUFJO0FBQ3pCLFlBQUksUUFBUSxJQUFJO0FBQ2hCLHdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxlQUFlLElBQVksSUFBWTtBQUNyQyxrQkFBVSxlQUFlLElBQUksSUFBSSxJQUFJO0FBQ3JDLHdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
