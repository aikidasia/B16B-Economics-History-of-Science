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
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.65,
        muteStorageKey: "market_matrix_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_treaty_table.mp3",
        click: "assets/audio/sfx_click.wav",
        slider: "assets/audio/sfx_slider.wav",
        popup: "assets/audio/sfx_popup.wav",
        nash: "assets/audio/sfx_nash.wav",
        pass: "assets/audio/sfx_pass.wav",
        fail: "assets/audio/sfx_fail.wav",
        unlock: "assets/audio/sfx_unlock.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
      }
    }
    play(sfx) {
      this.audio.unlock();
      this.audio.playSfx(sfx, {
        volume: sfx === "slider" ? 0.35 : 0.72,
        jitter: sfx === "click" || sfx === "slider" ? 0.04 : 0
      });
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var sound = new SoundController();

  // src/canvas/boardRenderer.ts
  var BoardRenderer = class {
    bgCanvas;
    bgCtx;
    pieCanvas;
    pieCtx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    nodes = [];
    particles = [];
    targetSlices = [];
    displayShares = [];
    highlightedSlice = -1;
    freezePulse = 0;
    constructor(bgCanvas, pieCanvas) {
      this.bgCanvas = bgCanvas;
      this.pieCanvas = pieCanvas;
      const bgCtx = bgCanvas.getContext("2d");
      const pieCtx = pieCanvas.getContext("2d");
      if (!bgCtx || !pieCtx) {
        throw new Error("Could not initialize 2D canvas contexts");
      }
      this.bgCtx = bgCtx;
      this.pieCtx = pieCtx;
      this.resize();
      this.initNodes();
    }
    initNodes() {
      const palette = ["#38bdf8", "#22c55e", "#f59e0b", "#64748b"];
      this.nodes = [];
      for (let i = 0; i < 24; i++) {
        this.nodes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 14,
          r: 2 + Math.random() * 2.2,
          color: palette[i % palette.length]
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(window.innerWidth, 320);
      this.height = Math.max(window.innerHeight, 320);
      this.bgCanvas.width = Math.floor(this.width * this.dpr);
      this.bgCanvas.height = Math.floor(this.height * this.dpr);
      this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const pieSize = 138;
      this.pieCanvas.width = Math.floor(pieSize * this.dpr);
      this.pieCanvas.height = Math.floor(pieSize * this.dpr);
      this.pieCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    setSlices(slices) {
      this.targetSlices = slices;
      if (this.displayShares.length !== slices.length) {
        this.displayShares = slices.map((s) => s.share);
        this.highlightedSlice = -1;
      }
    }
    setHighlightedSlice(index) {
      this.highlightedSlice = index;
    }
    setFreezeActive(active) {
      this.freezePulse = active ? 1 : 0;
    }
    spawnBurst(color, count = 28) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.42;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.3;
        const speed = 75 + Math.random() * 190;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.9 + Math.random() * 0.5,
          maxLife: 1.4,
          size: 3 + Math.random() * 3.5,
          color
        });
      }
    }
    update(dt) {
      this.time += dt;
      for (const n of this.nodes) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < -20) n.x = this.width + 20;
        if (n.x > this.width + 20) n.x = -20;
        if (n.y < -20) n.y = this.height + 20;
        if (n.y > this.height + 20) n.y = -20;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
      const lerp = Math.min(1, dt * 8.5);
      for (let i = 0; i < this.targetSlices.length; i++) {
        const cur = this.displayShares[i] ?? this.targetSlices[i].share;
        this.displayShares[i] = cur + (this.targetSlices[i].share - cur) * lerp;
      }
    }
    render() {
      this.renderBackground();
      this.renderPie();
    }
    renderBackground() {
      const ctx = this.bgCtx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      if (this.freezePulse > 0) {
        grad.addColorStop(0, "rgba(239, 68, 68, 0.14)");
        grad.addColorStop(1, "rgba(15, 23, 42, 0)");
      } else {
        grad.addColorStop(0, "rgba(56, 189, 248, 0.08)");
        grad.addColorStop(0.55, "rgba(30, 41, 59, 0.04)");
        grad.addColorStop(1, "rgba(15, 23, 42, 0)");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      const gridStep = 48;
      ctx.strokeStyle = "rgba(51, 65, 85, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += gridStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y <= h; y += gridStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      ctx.lineWidth = 1;
      for (let i = 0; i < this.nodes.length; i++) {
        const a = this.nodes[i];
        for (let j = i + 1; j < this.nodes.length; j++) {
          const b = this.nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 24e3) {
            const alpha = (1 - d2 / 24e3) * 0.16;
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (const n of this.nodes) {
        ctx.fillStyle = n.color;
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const p of this.particles) {
        const a = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }
    renderPie() {
      const ctx = this.pieCtx;
      const size = 138;
      const cx = size / 2;
      const cy = size / 2;
      const outerR = 58;
      const innerR = 30;
      ctx.clearRect(0, 0, size, size);
      const total = this.displayShares.reduce((acc, v) => acc + Math.max(0, v), 0) || 100;
      let startAngle = -Math.PI / 2;
      for (let i = 0; i < this.targetSlices.length; i++) {
        const share = Math.max(0, this.displayShares[i] ?? 0);
        const sweep = share / total * Math.PI * 2;
        const mid = startAngle + sweep / 2;
        const isHi = i === this.highlightedSlice;
        const offset = isHi ? 5 : 0;
        const ox = Math.cos(mid) * offset;
        const oy = Math.sin(mid) * offset;
        ctx.beginPath();
        ctx.moveTo(cx + ox, cy + oy);
        ctx.arc(cx + ox, cy + oy, isHi ? outerR + 3 : outerR, startAngle, startAngle + sweep);
        ctx.closePath();
        ctx.fillStyle = this.targetSlices[i].color;
        ctx.fill();
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.stroke();
        startAngle += sweep;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      let topShare = 0;
      for (let i = 0; i < this.targetSlices.length; i++) {
        const s = this.targetSlices[i];
        const val = this.displayShares[i] ?? 0;
        const singleShare = s.aggregateCount && s.aggregateCount > 1 ? val / s.aggregateCount : val;
        if (singleShare > topShare) topShare = singleShare;
      }
      const topShareRounded = Math.round(topShare);
      ctx.fillStyle = "#f8fafc";
      ctx.font = '700 15px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${topShareRounded}%`, cx, cy - 5);
      ctx.fillStyle = "#94a3b8";
      ctx.font = '700 9px "Chakra Petch", sans-serif';
      ctx.fillText("TOP SHARE", cx, cy + 10);
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/sectors.ts
  var SECTORS = {
    1: {
      id: 1,
      shortName: "1. Farmers",
      title: "Farmers' Market",
      subtitle: "Perfect Competition \u2014 Many small growers, price-taking, high consumer surplus.",
      conceptId: "perfect_competition",
      firmAName: "Valley Farm",
      firmBName: "19 Rival Farms",
      rowHeaders: ["Match $4 Price", "Raise to $6"],
      rowSubs: ["Near $3.50 marginal cost", "High markup attempt"],
      colHeaders: ["Market at $4", "Market at $3.80"],
      colSubs: ["Normal harvest", "Bumper harvest"],
      cells: [
        {
          id: "0-0",
          row: 0,
          col: 0,
          payoffA: 40,
          payoffB: 40,
          labelA: "+$40",
          labelB: "+$40",
          note: "Steady sales, fair prices",
          isNash: true,
          surplusDelta: 14,
          rdDelta: 8,
          advisorHint: "Competitive Equilibrium! Matching the $4 market price keeps customers happy and lets Valley Farm earn a steady margin above its $3.50 marginal cost."
        },
        {
          id: "0-1",
          row: 0,
          col: 1,
          payoffA: 25,
          payoffB: 35,
          labelA: "+$25",
          labelB: "+$35",
          note: "Slightly undercut by harvest",
          isNash: false,
          surplusDelta: 10,
          rdDelta: 4,
          advisorHint: "When other farms have a bumper harvest at $3.80, Valley Farm sells fewer baskets at $4.00\u2014buyers always notice lower prices."
        },
        {
          id: "1-0",
          row: 1,
          col: 0,
          payoffA: 0,
          payoffB: 55,
          labelA: "$0",
          labelB: "+$55",
          note: "Shoppers walk to rivals!",
          isNash: false,
          surplusDelta: 0,
          rdDelta: -4,
          advisorHint: "Price-taker lesson: Raising apples to $6 when 19 neighboring stalls sell them for $4 drops Valley Farm sales to $0!"
        },
        {
          id: "1-1",
          row: 1,
          col: 1,
          payoffA: 0,
          payoffB: 60,
          labelA: "$0",
          labelB: "+$60",
          note: "Zero buyers at $6",
          isNash: false,
          surplusDelta: 0,
          rdDelta: -6,
          advisorHint: "Even worse! Nobody pays $6 during a $3.80 bumper harvest. No single farmer can raise prices in perfect competition."
        }
      ],
      targetSurplus: 80,
      targetRd: 55,
      baseSurplus: 68,
      baseRd: 48,
      baseSlices: [
        { name: "Valley Farm", share: 15, color: "#38bdf8" },
        { name: "Oak Orchard", share: 18, color: "#22c55e" },
        { name: "River Growers", share: 17, color: "#f59e0b" },
        { name: "Sunny Acres", share: 16, color: "#a855f7" },
        { name: "16 Other Stalls", share: 34, color: "#64748b", aggregateCount: 16 }
      ],
      rewardFunds: 250,
      rewardScore: 300
    },
    2: {
      id: 2,
      shortName: "2. Twin Soda",
      title: "Twin Soda Co.",
      subtitle: "Duopoly & Cartel Prisoner's Dilemma \u2014 Fill the matrix & expose the Nash Equilibrium.",
      conceptId: "prisoners_dilemma",
      firmAName: "FizzCo",
      firmBName: "PopStar",
      rowHeaders: ["Cooperate ($3)", "Undercut ($2)"],
      rowSubs: ["Cartel high price", "Cheat & slash price"],
      colHeaders: ["Cooperate ($3)", "Undercut ($2)"],
      colSubs: ["Cartel high price", "Cheat & slash price"],
      cells: [
        {
          id: "0-0",
          row: 0,
          col: 0,
          payoffA: 80,
          payoffB: 80,
          labelA: "$80M",
          labelB: "$80M",
          note: "Cartel markup hurts shoppers",
          isNash: false,
          surplusDelta: -22,
          rdDelta: -8,
          advisorHint: "Cartel Trap! Both earn $80M, but shoppers overpay ($3/can) AND each firm is tempted to cheat for $110M."
        },
        {
          id: "0-1",
          row: 0,
          col: 1,
          payoffA: 20,
          payoffB: 110,
          labelA: "$20M",
          labelB: "$110M",
          note: "PopStar cheats & steals buyers",
          isNash: false,
          surplusDelta: 6,
          rdDelta: 4,
          advisorHint: "PopStar cheated! By dropping to $2 while FizzCo stayed at $3, PopStar grabbed 80% of soda buyers."
        },
        {
          id: "1-0",
          row: 1,
          col: 0,
          payoffA: 110,
          payoffB: 20,
          labelA: "$110M",
          labelB: "$20M",
          note: "FizzCo cheats & steals buyers",
          isNash: false,
          isMystery: true,
          surplusDelta: 6,
          rdDelta: 4,
          advisorHint: "FizzCo undercut PopStar! Because $110M beats $80M, FizzCo always has an incentive to break the cartel."
        },
        {
          id: "1-1",
          row: 1,
          col: 1,
          payoffA: 45,
          payoffB: 45,
          labelA: "$45M",
          labelB: "$45M",
          note: "Price war \u2014 Nash Equilibrium!",
          isNash: true,
          surplusDelta: 22,
          rdDelta: 14,
          advisorHint: "Nash Equilibrium found! Neither soda brand can earn more by raising its price alone, so $2 competition sticks and shoppers win."
        }
      ],
      mysteryPrompt: "Fill the missing cell: If FizzCo cheats by undercutting to $2 while PopStar keeps its Cartel price at $3, what are their profits?",
      mysteryOptions: [
        {
          label: "FizzCo $110M / PopStar $20M",
          payoffA: 110,
          payoffB: 20,
          correct: true,
          feedback: "Spot on! FizzCo steals most shoppers and surges to $110M, leaving PopStar with just $20M. Now click the Nash Equilibrium cell!"
        },
        {
          label: "FizzCo $80M / PopStar $80M",
          payoffA: 80,
          payoffB: 80,
          correct: false,
          feedback: "Not quite \u2014 when one rival undercuts to $2, shoppers rush to the cheaper brand instead of splitting evenly."
        },
        {
          label: "FizzCo $20M / PopStar $110M",
          payoffA: 20,
          payoffB: 110,
          correct: false,
          feedback: "Flipped! Here FizzCo (Cyan) is the one offering the lower $2 price, so FizzCo wins the bigger profit."
        }
      ],
      targetSurplus: 75,
      targetRd: 60,
      baseSurplus: 48,
      baseRd: 44,
      baseSlices: [
        { name: "FizzCo", share: 48, color: "#38bdf8" },
        { name: "PopStar", share: 47, color: "#f59e0b" },
        { name: "Craft Sodas", share: 5, color: "#22c55e" }
      ],
      rewardFunds: 300,
      rewardScore: 400
    },
    3: {
      id: 3,
      shortName: "3. Metro Water",
      title: "Metro Water Pipes",
      subtitle: "Natural Monopoly & Public Oversight \u2014 Balance fair water rates with pipe R&D.",
      conceptId: "natural_monopoly",
      firmAName: "Metro Water Co.",
      firmBName: "Rival Pipe Co.",
      rowHeaders: ["Build Network", "Stay Out"],
      rowSubs: ["Huge $500M pipe cost", "No duplicate pipes"],
      colHeaders: ["Build Network", "Stay Out"],
      colSubs: ["Huge $500M pipe cost", "Leave to 1 utility"],
      cells: [
        {
          id: "0-0",
          row: 0,
          col: 0,
          payoffA: -90,
          payoffB: -90,
          labelA: "-$90M",
          labelB: "-$90M",
          note: "Duplicate pipes lose money",
          isNash: false,
          surplusDelta: -10,
          rdDelta: -15,
          advisorHint: "Digging two sets of water pipes under every street costs too much\u2014both companies lose $90M!"
        },
        {
          id: "0-1",
          row: 0,
          col: 1,
          payoffA: 120,
          payoffB: 0,
          labelA: "+$120M",
          labelB: "$0",
          note: "Single natural monopoly",
          isNash: true,
          surplusDelta: 8,
          rdDelta: 8,
          advisorHint: "Natural Monopoly Equilibrium! One pipe network is efficient, so now use the Public Price-Cap Slider below to protect families AND fund pipe maintenance."
        },
        {
          id: "1-0",
          row: 1,
          col: 0,
          payoffA: 0,
          payoffB: 120,
          labelA: "$0",
          labelB: "+$120M",
          note: "Rival serves city alone",
          isNash: true,
          surplusDelta: 8,
          rdDelta: 8,
          advisorHint: "Natural Monopoly Equilibrium! Only one utility can profitably run the city water pipes. Set a fair Price Cap below!"
        },
        {
          id: "1-1",
          row: 1,
          col: 1,
          payoffA: 0,
          payoffB: 0,
          labelA: "$0",
          labelB: "$0",
          note: "City has no running water",
          isNash: false,
          surplusDelta: -40,
          rdDelta: -20,
          advisorHint: "Nobody builds pipes\u2014the city has no running water! Public oversight is needed to make a single utility serve everyone fairly."
        }
      ],
      targetSurplus: 75,
      targetRd: 70,
      baseSurplus: 35,
      baseRd: 78,
      baseSlices: [
        { name: "Metro Water (Regulated)", share: 92, color: "#38bdf8" },
        { name: "Local Well Co-ops", share: 8, color: "#22c55e" }
      ],
      rewardFunds: 350,
      rewardScore: 450
    },
    4: {
      id: 4,
      shortName: "4. Tech Mergers",
      title: "Tech & Merger Review",
      subtitle: "Antitrust Guardrails \u2014 Inspect proposed mergers and block abusive monopolies.",
      conceptId: "antitrust_review",
      firmAName: "Dominant Platform",
      firmBName: "Startup Challenger",
      rowHeaders: ["Fair Compete", "Predatory Cut"],
      rowSubs: ["Innovate on quality", "Sell below cost to crush"],
      colHeaders: ["Enter Market", "Stay Out"],
      colSubs: ["Launch new app", "Avoid price war"],
      cells: [
        {
          id: "0-0",
          row: 0,
          col: 0,
          payoffA: 65,
          payoffB: 45,
          labelA: "$65M",
          labelB: "$45M",
          note: "Healthy rivalry & R&D",
          isNash: true,
          surplusDelta: 12,
          rdDelta: 12,
          advisorHint: "With antitrust guardrails banning below-cost predatory pricing, fair competition becomes the Nash Equilibrium\u2014boosting both shoppers and startups!"
        },
        {
          id: "0-1",
          row: 0,
          col: 1,
          payoffA: 95,
          payoffB: 0,
          labelA: "$95M",
          labelB: "$0",
          note: "No challenger enters",
          isNash: false,
          surplusDelta: -10,
          rdDelta: -8,
          advisorHint: "Without a challenger, the big platform keeps $95M and slows down R&D."
        },
        {
          id: "1-0",
          row: 1,
          col: 0,
          payoffA: -30,
          payoffB: -40,
          labelA: "-$30M",
          labelB: "-$40M",
          note: "Illegal predatory price war",
          isNash: false,
          surplusDelta: -15,
          rdDelta: -18,
          advisorHint: "Predatory pricing loses money short-term just to drive a startup bankrupt\u2014antitrust law forbids this tactic."
        },
        {
          id: "1-1",
          row: 1,
          col: 1,
          payoffA: 100,
          payoffB: 0,
          labelA: "$100M",
          labelB: "$0",
          note: "Threat scares startup away",
          isNash: false,
          surplusDelta: -18,
          rdDelta: -14,
          advisorHint: "When monopolies intimidate rivals out of entering, consumers lose choices and innovation stalls."
        }
      ],
      targetSurplus: 80,
      targetRd: 75,
      baseSurplus: 44,
      baseRd: 46,
      baseSlices: [
        { name: "MegaStream", share: 48, color: "#38bdf8" },
        { name: "CloudPlay", share: 34, color: "#f59e0b" },
        { name: "IndieStream", share: 10, color: "#22c55e" },
        { name: "Others", share: 8, color: "#64748b" }
      ],
      rewardFunds: 500,
      rewardScore: 600
    }
  };
  var MERGER_CASES = [
    {
      id: "megastream_cloudplay",
      title: "Case 1 of 2: MegaStream + CloudPlay Merger",
      firms: "MegaStream (48%) wants to buy rival CloudPlay (34%)",
      summary: "Combined market share would jump to 82%. Internal memos show plans to raise subscription fees by 35% and pause new feature R&D.",
      beforeSlices: [
        { name: "MegaStream", share: 48, color: "#38bdf8" },
        { name: "CloudPlay", share: 34, color: "#f59e0b" },
        { name: "IndieStream", share: 10, color: "#22c55e" },
        { name: "Others", share: 8, color: "#64748b" }
      ],
      afterSlices: [
        { name: "MegaCloud (Merged)", share: 82, color: "#ef4444" },
        { name: "IndieStream", share: 10, color: "#22c55e" },
        { name: "Others", share: 8, color: "#64748b" }
      ],
      checklist: [
        {
          id: "c1_share",
          label: "Check Market Share Concentration",
          finding: "RED FLAG: Combined share hits 82% \u2014 near-monopoly control!",
          isRisk: true
        },
        {
          id: "c1_surplus",
          label: "Check Consumer Surplus Impact",
          finding: "RED FLAG: Prices projected to jump +35% for families.",
          isRisk: true
        },
        {
          id: "c1_rd",
          label: "Check R&D Innovation Incentives",
          finding: "RED FLAG: Rival pressure disappears; R&D budget cut by 40%.",
          isRisk: true
        }
      ],
      correctDecision: "block",
      passFeedback: "Antitrust Win! Blocking the MegaStream + CloudPlay merger kept rivalry alive, protected family budgets, and forced both platforms to keep innovating.",
      failFeedback: "Antitrust Failure! Approving an 82% monopoly caused prices to spike and R&D to stall. -$300M Policy Funds & 5s Market Freeze!",
      surplusGain: 22,
      rdGain: 16
    },
    {
      id: "greengrid_solarcraft",
      title: "Case 2 of 2: GreenGrid + SolarCraft Alliance",
      firms: "GreenGrid (15%) wants to partner with SolarCraft (13%)",
      summary: "Combined share is only 28%, facing four larger rivals. Sharing battery labs cuts clean-energy panel costs by 20% for homeowners.",
      beforeSlices: [
        { name: "GreenGrid", share: 15, color: "#38bdf8" },
        { name: "SolarCraft", share: 13, color: "#22c55e" },
        { name: "VoltCorp", share: 30, color: "#f59e0b" },
        { name: "HelioMax", share: 24, color: "#a855f7" },
        { name: "Other Solar", share: 18, color: "#64748b" }
      ],
      afterSlices: [
        { name: "GreenSolar Alliance", share: 28, color: "#22c55e" },
        { name: "VoltCorp", share: 30, color: "#f59e0b" },
        { name: "HelioMax", share: 24, color: "#a855f7" },
        { name: "Other Solar", share: 18, color: "#64748b" }
      ],
      checklist: [
        {
          id: "c2_share",
          label: "Check Market Share Concentration",
          finding: "SAFE: Combined share is 28%, keeping a healthy 4-firm race.",
          isRisk: false
        },
        {
          id: "c2_surplus",
          label: "Check Consumer Surplus Impact",
          finding: "POSITIVE: Shared supply chain lowers home solar prices by 20%.",
          isRisk: false
        },
        {
          id: "c2_rd",
          label: "Check R&D Innovation Incentives",
          finding: "POSITIVE: Joint battery lab accelerates next-gen storage R&D.",
          isRisk: false
        }
      ],
      correctDecision: "approve",
      passFeedback: "Smart Antitrust Judgment! Approving a pro-consumer, low-concentration merger boosts clean-energy R&D and gives larger rivals healthy competition.",
      failFeedback: "Antitrust Overreach! Blocking a 28% pro-consumer clean-tech merger hurt R&D and kept prices higher. -$300M Policy Funds & 5s Market Freeze!",
      surplusGain: 16,
      rdGain: 16
    }
  ];

  // src/data/concepts.ts
  var TUTORIAL_STEPS = [
    {
      kicker: "Step 1 of 3 \u2022 Your Mission",
      title: "Welcome to the Policy Table!",
      body: "You are a Competition-Policy Strategist. Each industry sector has two meters on the right: Consumer Surplus (fair prices for shoppers) and R&D Innovation (money firms invest in better products). Reach both goals to unlock the next sector!",
      tip: "Watch the white target markers on the Green and Amber bars\u2014crossing both clears the sector."
    },
    {
      kicker: "Step 2 of 3 \u2022 Game Theory Basics",
      title: "How to Read a 2\xD72 Payoff Matrix",
      body: "A payoff matrix shows what happens when two rivals make choices at the same time. Inside each cell, the Cyan number is Firm A\u2019s profit and the Amber number is Firm B\u2019s profit.",
      tip: "Click any cell in the 2\xD72 grid to inspect its outcome and see how the Market-Share Pie reacts."
    },
    {
      kicker: "Step 3 of 3 \u2022 Policy Tools & Guardrails",
      title: "Equilibrium & Antitrust Power",
      body: "As you unlock new sectors, you will gain real-world policy tools\u2014from Price-Cap Sliders to Antitrust Merger Checklists. Be careful: approving an abusive monopoly costs Policy Funds and triggers a temporary Market Freeze!",
      tip: 'New economics terms will pop up automatically with plain-English explanations. You can review them anytime under "? Concepts".'
    }
  ];
  var CONCEPTS = {
    perfect_competition: {
      id: "perfect_competition",
      kicker: "Sector 1 Concept",
      title: "Perfect Competition & Consumer Surplus",
      plainDefinition: "When many small sellers offer the exact same product, no single seller can jack up the price without losing all their buyers. Prices stay close to the cost of making the item, which creates high Consumer Surplus\u2014the extra value shoppers keep when they pay less than they were willing to pay.",
      realWorldExample: "At a Saturday farmers\u2019 market with 20 apple stands, if one stall charges $6 while everyone else charges $4, shoppers happily walk two steps to the next stand."
    },
    marginal_cost: {
      id: "marginal_cost",
      kicker: "Pricing Concept",
      title: "Marginal Cost & Price-Takers",
      plainDefinition: 'Marginal Cost is the cost to grow or make one extra unit (like one more basket of apples). In a competitive market, sellers are "price-takers"\u2014they accept the going market price near marginal cost rather than setting their own high markup.',
      realWorldExample: "If growing one more basket of apples costs $3.50 and the market price is $4.00, the farmer makes $0.50 per basket. Raising the price to $5.50 brings zero sales!"
    },
    prisoners_dilemma: {
      id: "prisoners_dilemma",
      kicker: "Sector 2 Concept",
      title: "Cartels & The Prisoner\u2019s Dilemma",
      plainDefinition: 'A Cartel happens when rival companies secretly agree to keep prices high. Even though both firms would earn more by cooperating, each firm is strongly tempted to "cheat" by cutting its price slightly to steal the whole market. Because both think the same way, cartels naturally break down into price wars!',
      realWorldExample: "Two rival soda brands agree to sell cans for $3.00. If one cheats and drops to $2.00, it steals almost every customer\u2014so both end up cutting prices to $2.00."
    },
    nash_equilibrium: {
      id: "nash_equilibrium",
      kicker: "Game Theory Milestone",
      title: "Nash Equilibrium",
      plainDefinition: "A Nash Equilibrium is a cell in the payoff matrix where neither player can earn a higher profit by changing their own choice alone. Once firms land there, nobody wants to move unilaterally\u2014even if a different cell would have paid both of them more!",
      realWorldExample: "In Twin Soda Co., (Undercut, Undercut) is the Nash Equilibrium: if your rival undercuts, raising your own price back to High would lose you customers and drop your profit."
    },
    natural_monopoly: {
      id: "natural_monopoly",
      kicker: "Sector 3 Concept",
      title: "Natural Monopoly & Fair Public Oversight",
      plainDefinition: "Some industries\u2014like city water pipes or power grids\u2014have huge upfront building costs. Digging two separate water pipe networks under every street would waste billions! Instead, one utility serves the city, and public regulators set a fair Price Cap so families are protected while the utility still has funds to repair pipes.",
      realWorldExample: "Your local city water board sets monthly rates so water stays affordable for households while funding leak detection and clean-water filtration upgrades."
    },
    antitrust_review: {
      id: "antitrust_review",
      kicker: "Sector 4 Concept",
      title: "Antitrust Merger Review",
      plainDefinition: "Antitrust laws stop companies from merging into an unchecked monopoly that crushes competition, raises prices, or stalls innovation. Regulators inspect market-share concentration, shopper impact, and R&D plans before approving or blocking a merger.",
      realWorldExample: "If two giant streaming platforms holding 82% of the market try to merge, antitrust agencies can block the deal\u2014while approving a smaller clean-energy partnership that lowers costs."
    }
  };

  // src/simulation.ts
  var SAVE_KEY = "market_matrix_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentSector: 1,
    unlockedSectors: [1],
    clearedSectors: [],
    funds: 1e3,
    score: 0,
    seenConcepts: [],
    tutorialDone: false
  };
  var MarketSimulation = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    hasSavedProgress = false;
    currentSector = 1;
    unlockedSectors = [1];
    clearedSectors = [];
    funds = 1e3;
    score = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    tutorialDone = false;
    tutorialStep = null;
    activeConceptId = null;
    glossaryOpen = false;
    sectorClearedModal = null;
    marketFreezeRemaining = 0;
    advisor = {
      tone: "info",
      title: "Policy Desk Briefing",
      text: "Click any cell in the 2\xD72 payoff matrix to analyze how firms react."
    };
    runtime;
    stopAutoSave = null;
    constructor() {
      super();
      this.runtime = this.createInitialRuntime();
    }
    createInitialRuntime() {
      return {
        1: {
          mysterySolved: true,
          nashFound: false,
          selectedCellId: null,
          farmerTestPrice: 4,
          cartelTested: false,
          fairRulingIssued: false,
          waterPriceCap: 7.5,
          pipeUpgradeGrant: false,
          mergerIndex: 0,
          checkedIds: [],
          resolvedMergers: []
        },
        2: {
          mysterySolved: false,
          nashFound: false,
          selectedCellId: null,
          farmerTestPrice: 4,
          cartelTested: false,
          fairRulingIssued: false,
          waterPriceCap: 7.5,
          pipeUpgradeGrant: false,
          mergerIndex: 0,
          checkedIds: [],
          resolvedMergers: []
        },
        3: {
          mysterySolved: true,
          nashFound: false,
          selectedCellId: null,
          farmerTestPrice: 4,
          cartelTested: false,
          fairRulingIssued: false,
          waterPriceCap: 7.5,
          pipeUpgradeGrant: false,
          mergerIndex: 0,
          checkedIds: [],
          resolvedMergers: []
        },
        4: {
          mysterySolved: true,
          nashFound: false,
          selectedCellId: null,
          farmerTestPrice: 4,
          cartelTested: false,
          fairRulingIssued: false,
          waterPriceCap: 7.5,
          pipeUpgradeGrant: false,
          mergerIndex: 0,
          checkedIds: [],
          resolvedMergers: []
        }
      };
    }
    async hydrateSave() {
      const raw = await loadState(SAVE_KEY, null);
      if (raw && typeof raw === "object" && Array.isArray(raw.unlockedSectors)) {
        this.hasSavedProgress = raw.clearedSectors.length > 0 || raw.score > 0;
        const validSector = (n) => n === 1 || n === 2 || n === 3 || n === 4;
        this.currentSector = validSector(raw.currentSector) ? raw.currentSector : 1;
        this.unlockedSectors = raw.unlockedSectors.filter(validSector);
        if (this.unlockedSectors.length === 0) this.unlockedSectors = [1];
        this.clearedSectors = Array.isArray(raw.clearedSectors) ? raw.clearedSectors.filter(validSector) : [];
        this.funds = Number.isFinite(raw.funds) ? Math.max(0, raw.funds) : DEFAULT_SAVE.funds;
        this.score = Number.isFinite(raw.score) ? Math.max(0, raw.score) : DEFAULT_SAVE.score;
        this.seenConcepts = new Set(Array.isArray(raw.seenConcepts) ? raw.seenConcepts : []);
        this.tutorialDone = Boolean(raw.tutorialDone);
      }
      this.stopAutoSave = registerAutoSave(() => this.buildSave(), {
        key: SAVE_KEY,
        intervalMs: 12e3
      });
      this.emit("change");
    }
    buildSave() {
      return {
        schemaVersion: 1,
        currentSector: this.currentSector,
        unlockedSectors: [...this.unlockedSectors],
        clearedSectors: [...this.clearedSectors],
        funds: this.funds,
        score: this.score,
        seenConcepts: Array.from(this.seenConcepts),
        tutorialDone: this.tutorialDone
      };
    }
    persist() {
      void saveState(SAVE_KEY, this.buildSave());
    }
    startNewGame(continueSaved = false) {
      sound.unlockAndStartBgm();
      sound.play("click");
      if (!continueSaved) {
        this.currentSector = 1;
        this.unlockedSectors = [1];
        this.clearedSectors = [];
        this.funds = 1e3;
        this.score = 0;
        this.seenConcepts.clear();
        this.tutorialDone = false;
        this.runtime = this.createInitialRuntime();
        void deleteState(SAVE_KEY);
      }
      this.screen = "playing";
      this.marketFreezeRemaining = 0;
      this.glossaryOpen = false;
      this.sectorClearedModal = null;
      this.activeConceptId = null;
      if (!this.tutorialDone) {
        this.tutorialStep = 0;
      } else {
        this.tutorialStep = null;
        this.triggerConceptIfUnseen(SECTORS[this.currentSector].conceptId);
      }
      this.setDefaultAdvisor();
      this.emit("change");
    }
    nextTutorialStep() {
      sound.play("click");
      if (this.tutorialStep === null) return;
      if (this.tutorialStep + 1 < TUTORIAL_STEPS.length) {
        this.tutorialStep += 1;
      } else {
        this.finishTutorial();
        return;
      }
      this.emit("change");
    }
    finishTutorial() {
      sound.play("pass");
      this.tutorialStep = null;
      this.tutorialDone = true;
      this.persist();
      this.triggerConceptIfUnseen(SECTORS[this.currentSector].conceptId);
      this.emit("change");
    }
    triggerConceptIfUnseen(conceptId) {
      if (!CONCEPTS[conceptId] || this.seenConcepts.has(conceptId)) return;
      this.seenConcepts.add(conceptId);
      this.activeConceptId = conceptId;
      sound.play("popup");
      this.persist();
      this.emit("change");
    }
    dismissModal() {
      if (this.tutorialStep !== null) {
        this.finishTutorial();
        return;
      }
      if (this.activeConceptId !== null) {
        sound.play("click");
        this.activeConceptId = null;
        this.emit("change");
        return;
      }
      if (this.glossaryOpen) {
        sound.play("click");
        this.glossaryOpen = false;
        this.emit("change");
        return;
      }
      if (this.sectorClearedModal !== null) {
        sound.play("click");
        const cleared = this.sectorClearedModal;
        this.sectorClearedModal = null;
        if (cleared < 4) {
          this.selectSector(cleared + 1);
        } else {
          this.screen = "victory";
          this.emit("change");
        }
      }
    }
    toggleGlossary() {
      sound.play("click");
      this.glossaryOpen = !this.glossaryOpen;
      this.emit("change");
    }
    selectSector(id) {
      if (!this.unlockedSectors.includes(id)) return;
      sound.play("click");
      this.currentSector = id;
      this.sectorClearedModal = null;
      this.setDefaultAdvisor();
      this.triggerConceptIfUnseen(SECTORS[id].conceptId);
      this.persist();
      this.emit("change");
    }
    setDefaultAdvisor() {
      const sec = SECTORS[this.currentSector];
      this.advisor = {
        tone: "info",
        title: `${sec.title} Briefing`,
        text: `Reach Consumer Surplus \u2265 ${sec.targetSurplus}% and R&D \u2265 ${sec.targetRd}% to clear this sector.`
      };
    }
    isFrozen() {
      return this.marketFreezeRemaining > 0;
    }
    step(dt) {
      if (this.paused || this.screen !== "playing") return;
      if (this.marketFreezeRemaining > 0) {
        this.marketFreezeRemaining = Math.max(0, this.marketFreezeRemaining - dt);
        if (this.marketFreezeRemaining === 0) {
          this.advisor = {
            tone: "info",
            title: "Market Freeze Lifted",
            text: "Trading has resumed. Review the Antitrust Checklist carefully before ruling!"
          };
        }
        this.emit("tick");
      }
    }
    // ---------- Matrix & Policy Actions ----------
    selectMatrixCell(cellId) {
      if (this.isFrozen() || this.screen !== "playing") return;
      const sec = SECTORS[this.currentSector];
      const rt = this.runtime[this.currentSector];
      const cell = sec.cells.find((c) => c.id === cellId);
      if (!cell) return;
      if (cell.isMystery && !rt.mysterySolved) {
        sound.play("click");
        this.advisor = {
          tone: "warn",
          title: "Fill Missing Cell First",
          text: "Use the buttons below the matrix to calculate the missing payoff before locking in this cell."
        };
        this.emit("change");
        return;
      }
      rt.selectedCellId = cellId;
      if (cell.isNash) {
        if (!rt.nashFound) {
          rt.nashFound = true;
          this.score += 120;
          sound.play("nash");
          this.emit("burst", "#22c55e");
          if (this.currentSector === 2) {
            this.triggerConceptIfUnseen("nash_equilibrium");
          }
        } else {
          sound.play("click");
        }
        this.advisor = {
          tone: "good",
          title: "Nash Equilibrium Confirmed!",
          text: cell.advisorHint
        };
      } else {
        sound.play("click");
        this.advisor = {
          tone: cell.payoffA <= 0 ? "warn" : "info",
          title: "Outcome Inspected",
          text: cell.advisorHint
        };
      }
      this.checkSectorCleared();
      this.emit("change");
    }
    answerMystery(optionIndex) {
      if (this.isFrozen() || this.screen !== "playing") return;
      const sec = SECTORS[this.currentSector];
      const rt = this.runtime[this.currentSector];
      const opt = sec.mysteryOptions?.[optionIndex];
      if (!opt || rt.mysterySolved) return;
      if (opt.correct) {
        rt.mysterySolved = true;
        this.score += 100;
        sound.play("pass");
        this.emit("burst", "#38bdf8");
        this.advisor = {
          tone: "good",
          title: "Payoff Matrix Completed!",
          text: opt.feedback
        };
      } else {
        sound.play("fail");
        this.advisor = {
          tone: "warn",
          title: "Check the Incentive Again",
          text: opt.feedback
        };
      }
      this.emit("change");
    }
    // Sector 1: Farmer price test slider
    setFarmerTestPrice(price) {
      if (this.isFrozen() || this.currentSector !== 1) return;
      const rt = this.runtime[1];
      rt.farmerTestPrice = Math.round(price * 10) / 10;
      sound.play("slider");
      if (rt.farmerTestPrice > 4.2) {
        this.triggerConceptIfUnseen("marginal_cost");
        this.advisor = {
          tone: "warn",
          title: `Price Hike Test ($${rt.farmerTestPrice.toFixed(2)})`,
          text: "Shoppers immediately walk to rival stalls selling apples at $4.00! Watch Valley Farm\u2019s market share shrink in the pie chart."
        };
      } else {
        this.advisor = {
          tone: "good",
          title: `Competitive Price ($${rt.farmerTestPrice.toFixed(2)})`,
          text: "Pricing near the $3.50 marginal cost keeps Valley Farm bustling and Consumer Surplus high!"
        };
      }
      this.checkSectorCleared();
      this.emit("change");
    }
    // Sector 2: Cartel simulator & Fair-Competition ruling
    testCartelDeal() {
      if (this.isFrozen() || this.currentSector !== 2) return;
      const rt = this.runtime[2];
      rt.cartelTested = true;
      rt.selectedCellId = "0-0";
      sound.play("fail");
      this.advisor = {
        tone: "warn",
        title: "Cartel Instability!",
        text: "Both brands tried fixing prices at $3, crushing Consumer Surplus\u2014and each rival is immediately tempted to undercut for $110M!"
      };
      this.emit("change");
    }
    issueFairCompetitionRuling() {
      if (this.isFrozen() || this.currentSector !== 2) return;
      const rt = this.runtime[2];
      if (!rt.nashFound) {
        sound.play("fail");
        this.advisor = {
          tone: "warn",
          title: "Locate Nash Equilibrium First",
          text: "Complete the missing payoff and click the Nash Equilibrium cell (Undercut, Undercut) before issuing your competition ruling."
        };
        this.emit("change");
        return;
      }
      rt.fairRulingIssued = true;
      this.score += 120;
      sound.play("pass");
      this.emit("burst", "#22c55e");
      this.advisor = {
        tone: "good",
        title: "Anti-Cartel Ruling Enforced!",
        text: "Secret price-fixing is banned. FizzCo and PopStar compete on price and new flavors, lifting both Consumer Surplus and R&D!"
      };
      this.checkSectorCleared();
      this.emit("change");
    }
    // Sector 3: Public Utility Price Cap & Pipe Upgrade Grant
    setWaterPriceCap(cap) {
      if (this.isFrozen() || this.currentSector !== 3) return;
      const rt = this.runtime[3];
      rt.waterPriceCap = Math.round(cap * 2) / 2;
      sound.play("slider");
      if (rt.waterPriceCap < 3.5) {
        this.advisor = {
          tone: "warn",
          title: `Price Cap Too Low ($${rt.waterPriceCap.toFixed(2)})`,
          text: "Families love cheap water, but Metro Water cannot afford to repair aging pipes\u2014R&D & maintenance drop!"
        };
      } else if (rt.waterPriceCap > 5.5) {
        this.advisor = {
          tone: "warn",
          title: `Price Cap Too High ($${rt.waterPriceCap.toFixed(2)})`,
          text: "Monopoly markup! Metro Water earns big profits, but household water bills hurt Consumer Surplus."
        };
      } else {
        this.advisor = {
          tone: "good",
          title: `Fair Public Rate ($${rt.waterPriceCap.toFixed(2)})`,
          text: "Balanced regulation! Water bills stay affordable while Metro Water funds clean-pipe maintenance."
        };
      }
      this.checkSectorCleared();
      this.emit("change");
    }
    togglePipeUpgradeGrant() {
      if (this.isFrozen() || this.currentSector !== 3) return;
      const rt = this.runtime[3];
      rt.pipeUpgradeGrant = !rt.pipeUpgradeGrant;
      sound.play("click");
      this.advisor = {
        tone: rt.pipeUpgradeGrant ? "good" : "info",
        title: rt.pipeUpgradeGrant ? "Smart-Sensor Pipe Grant Active" : "Pipe Grant Paused",
        text: rt.pipeUpgradeGrant ? "Targeting a small innovation bonus rewards Metro Water for cutting leaks (+14% R&D)." : "Relying solely on rate revenue for pipe upgrades."
      };
      this.checkSectorCleared();
      this.emit("change");
    }
    // Sector 4: Antitrust Merger Review
    toggleChecklistItem(checkId) {
      if (this.isFrozen() || this.currentSector !== 4) return;
      const rt = this.runtime[4];
      const idx = rt.checkedIds.indexOf(checkId);
      if (idx >= 0) {
        rt.checkedIds.splice(idx, 1);
      } else {
        rt.checkedIds.push(checkId);
      }
      sound.play("click");
      this.emit("change");
    }
    submitMergerDecision(decision) {
      if (this.isFrozen() || this.currentSector !== 4) return;
      const rt = this.runtime[4];
      const mCase = MERGER_CASES[rt.mergerIndex];
      if (!mCase || rt.resolvedMergers.includes(mCase.id)) return;
      const allChecked = mCase.checklist.every((c) => rt.checkedIds.includes(c.id));
      if (!allChecked) {
        sound.play("fail");
        this.advisor = {
          tone: "warn",
          title: "Complete the Antitrust Checklist",
          text: "Inspect all 3 Antitrust Checklist factors (Market Share, Consumer Surplus, R&D) before issuing a binding ruling."
        };
        this.emit("change");
        return;
      }
      if (decision === mCase.correctDecision) {
        rt.resolvedMergers.push(mCase.id);
        this.score += 200;
        sound.play("pass");
        this.emit("burst", "#22c55e");
        this.advisor = {
          tone: "good",
          title: "Antitrust Ruling Upheld!",
          text: mCase.passFeedback
        };
        if (rt.mergerIndex + 1 < MERGER_CASES.length) {
          rt.mergerIndex += 1;
          rt.checkedIds = [];
        }
        this.checkSectorCleared();
      } else {
        this.funds = Math.max(0, this.funds - 300);
        this.marketFreezeRemaining = 5;
        sound.play("fail");
        this.advisor = {
          tone: "bad",
          title: "Antitrust Review Failed! (-$300M)",
          text: mCase.failFeedback
        };
        if (this.funds <= 0) {
          this.screen = "gameover";
        }
        this.persist();
      }
      this.emit("change");
    }
    // ---------- Computed Metrics ----------
    getMetrics() {
      const sec = SECTORS[this.currentSector];
      const rt = this.runtime[this.currentSector];
      let surplus = sec.baseSurplus;
      let rd = sec.baseRd;
      let slices = sec.baseSlices.map((s) => ({ ...s }));
      const selectedCell = sec.cells.find((c) => c.id === rt.selectedCellId);
      if (selectedCell) {
        surplus += selectedCell.surplusDelta;
        rd += selectedCell.rdDelta;
      }
      if (this.currentSector === 1) {
        if (rt.farmerTestPrice <= 4.1) {
          surplus += 4;
          rd += 4;
        } else {
          const over = rt.farmerTestPrice - 4;
          const valleyShare = Math.max(1, Math.round(15 - over * 7));
          const diff = 15 - valleyShare;
          slices[0].share = valleyShare;
          slices[4].share += diff;
          surplus -= Math.round(over * 4);
        }
      } else if (this.currentSector === 2) {
        if (rt.selectedCellId === "0-1") {
          slices = [
            { name: "FizzCo", share: 15, color: "#38bdf8" },
            { name: "PopStar", share: 80, color: "#f59e0b" },
            { name: "Craft Sodas", share: 5, color: "#22c55e" }
          ];
        } else if (rt.selectedCellId === "1-0") {
          slices = [
            { name: "FizzCo", share: 80, color: "#38bdf8" },
            { name: "PopStar", share: 15, color: "#f59e0b" },
            { name: "Craft Sodas", share: 5, color: "#22c55e" }
          ];
        }
        if (rt.fairRulingIssued) {
          surplus += 14;
          rd += 10;
          slices = [
            { name: "FizzCo", share: 42, color: "#38bdf8" },
            { name: "PopStar", share: 42, color: "#f59e0b" },
            { name: "Craft Sodas", share: 16, color: "#22c55e" }
          ];
        }
      } else if (this.currentSector === 3) {
        surplus = Math.round(105 - (rt.waterPriceCap - 2) * 11) + (rt.nashFound ? 6 : 0);
        rd = Math.round(32 + (rt.waterPriceCap - 2) * 12) + (rt.pipeUpgradeGrant ? 14 : 0);
      } else if (this.currentSector === 4) {
        const mCase = MERGER_CASES[rt.mergerIndex];
        if (mCase) {
          const previewMerged = rt.checkedIds.length > 0 && !rt.resolvedMergers.includes(mCase.id);
          slices = (previewMerged ? mCase.afterSlices : mCase.beforeSlices).map((s) => ({ ...s }));
        }
        for (const solvedId of rt.resolvedMergers) {
          const mc = MERGER_CASES.find((c) => c.id === solvedId);
          if (mc) {
            surplus += mc.surplusGain;
            rd += mc.rdGain;
          }
        }
      }
      surplus = Math.max(0, Math.min(100, surplus));
      rd = Math.max(0, Math.min(100, rd));
      const hhi = Math.round(
        slices.reduce((sum, s) => {
          const count = s.aggregateCount && s.aggregateCount > 1 ? s.aggregateCount : 1;
          const perFirm = s.share / count;
          return sum + count * perFirm * perFirm;
        }, 0)
      );
      return { surplus, rd, slices, hhi };
    }
    checkSectorCleared() {
      const id = this.currentSector;
      if (this.clearedSectors.includes(id)) return;
      const sec = SECTORS[id];
      const rt = this.runtime[id];
      const { surplus, rd } = this.getMetrics();
      const meetsGoals = surplus >= sec.targetSurplus && rd >= sec.targetRd && rt.nashFound;
      const extraMet = id === 4 ? rt.resolvedMergers.length === MERGER_CASES.length : true;
      if (meetsGoals && extraMet) {
        this.clearedSectors.push(id);
        this.funds += sec.rewardFunds;
        this.score += sec.rewardScore;
        if (id < 4) {
          const nextId = id + 1;
          if (!this.unlockedSectors.includes(nextId)) {
            this.unlockedSectors.push(nextId);
          }
        }
        this.sectorClearedModal = id;
        sound.play("unlock");
        this.emit("burst", "#22c55e");
        this.emit("burst", "#38bdf8");
        this.persist();
      }
    }
    getSnapshot() {
      const sec = SECTORS[this.currentSector];
      const { surplus, rd } = this.getMetrics();
      return {
        screen: this.screen,
        score: this.score,
        funds: this.funds,
        currentSector: this.currentSector,
        unlockedSectors: [...this.unlockedSectors],
        clearedSectors: [...this.clearedSectors],
        surplus,
        rd,
        targetSurplus: sec.targetSurplus,
        targetRd: sec.targetRd,
        marketFreezeRemaining: Math.round(this.marketFreezeRemaining * 10) / 10,
        tutorialStep: this.tutorialStep,
        activeConceptId: this.activeConceptId,
        player: {
          sector: this.currentSector,
          funds: this.funds,
          clearedCount: this.clearedSectors.length
        }
      };
    }
    dispose() {
      if (this.stopAutoSave) {
        this.stopAutoSave();
        this.stopAutoSave = null;
      }
    }
  };

  // src/ui/renderUI.ts
  var UIController = class {
    sim;
    renderer;
    appEl = document.getElementById("app");
    sectorNavEl = document.getElementById("sector-nav");
    fundsValEl = document.getElementById("funds-val");
    hudFundsEl = document.getElementById("hud-funds");
    scoreValEl = document.getElementById("score-val");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    btnRestart = document.getElementById("btn-restart");
    freezeBannerEl = document.getElementById("freeze-banner");
    freezeTimerEl = document.getElementById("freeze-timer");
    strategyPanelEl = document.getElementById("strategy-panel");
    pieLegendEl = document.getElementById("pie-legend");
    hhiBadgeEl = document.getElementById("hhi-badge");
    sectorStatusTagEl = document.getElementById("sector-status-tag");
    surplusValEl = document.getElementById("surplus-val");
    surplusTargetEl = document.getElementById("surplus-target");
    surplusFillEl = document.getElementById("surplus-fill");
    surplusMarkerEl = document.getElementById("surplus-marker");
    rdValEl = document.getElementById("rd-val");
    rdTargetEl = document.getElementById("rd-target");
    rdFillEl = document.getElementById("rd-fill");
    rdMarkerEl = document.getElementById("rd-marker");
    advisorCardEl = document.getElementById("advisor-card");
    advisorTitleEl = document.getElementById("advisor-title");
    advisorTextEl = document.getElementById("advisor-text");
    titleOverlayEl = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    btnContinue = document.getElementById("btn-continue");
    modalOverlayEl = document.getElementById("modal-overlay");
    modalCardEl = document.getElementById("modal-card");
    constructor(sim, renderer) {
      this.sim = sim;
      this.renderer = renderer;
      this.bindStaticControls();
      this.sim.on("change", () => this.renderAll());
      this.sim.on("tick", () => this.renderFreezeBanner());
      this.sim.on("burst", (color) => this.renderer.spawnBurst(color, 30));
      this.renderAll();
    }
    bindStaticControls() {
      this.btnStart.addEventListener("click", () => this.sim.startNewGame(false));
      this.btnContinue.addEventListener("click", () => this.sim.startNewGame(true));
      this.btnGlossary.addEventListener("click", () => this.sim.toggleGlossary());
      this.btnMute.addEventListener("click", () => {
        const muted = sound.toggleMute();
        this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      });
      this.btnRestart.addEventListener("click", () => {
        this.sim.startNewGame(false);
      });
    }
    renderFreezeBanner() {
      const frozen = this.sim.isFrozen();
      this.freezeBannerEl.classList.toggle("visible", frozen);
      this.renderer.setFreezeActive(frozen);
      if (frozen) {
        this.freezeTimerEl.textContent = `${this.sim.marketFreezeRemaining.toFixed(1)}s`;
      }
    }
    renderAll() {
      this.btnMute.textContent = sound.isMuted() ? "Sound: Off" : "Sound: On";
      const isTitle = this.sim.screen === "title";
      this.titleOverlayEl.classList.toggle("visible", isTitle);
      this.btnContinue.style.display = this.sim.hasSavedProgress ? "inline-flex" : "none";
      this.fundsValEl.textContent = `$${this.sim.funds.toLocaleString()}M`;
      this.hudFundsEl.classList.toggle("low", this.sim.funds <= 300);
      this.scoreValEl.textContent = this.sim.score.toLocaleString();
      this.renderSectorNav();
      this.renderFreezeBanner();
      this.renderStrategyPanel();
      this.renderTelemetry();
      const modalVisible = this.renderModal();
      this.appEl.classList.toggle("hidden-behind-modal", isTitle || modalVisible);
    }
    renderSectorNav() {
      const ids = [1, 2, 3, 4];
      this.sectorNavEl.innerHTML = "";
      for (const id of ids) {
        const sec = SECTORS[id];
        const unlocked = this.sim.unlockedSectors.includes(id);
        const cleared = this.sim.clearedSectors.includes(id);
        const active = this.sim.currentSector === id;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `sector-pill${active ? " active" : ""}${cleared ? " cleared" : ""}`;
        btn.disabled = !unlocked;
        const prefix = cleared ? "\u2713 " : unlocked ? "" : "\u{1F512} ";
        btn.textContent = `${prefix}${sec.shortName}`;
        btn.addEventListener("click", () => this.sim.selectSector(id));
        this.sectorNavEl.appendChild(btn);
      }
    }
    renderStrategyPanel() {
      const id = this.sim.currentSector;
      const sec = SECTORS[id];
      const rt = this.sim.runtime[id];
      const frozen = this.sim.isFrozen();
      this.strategyPanelEl.innerHTML = "";
      if (this.sim.tutorialStep !== null && this.sim.screen === "playing") {
        const step = TUTORIAL_STEPS[this.sim.tutorialStep];
        const isLast = this.sim.tutorialStep === TUTORIAL_STEPS.length - 1;
        const dots = TUTORIAL_STEPS.map(
          (_, i) => `<span class="step-dot${i === this.sim.tutorialStep ? " active" : ""}"></span>`
        ).join("");
        const dock = document.createElement("div");
        dock.className = "tutorial-dock";
        dock.innerHTML = `
        <div class="tutorial-dock-head">
          <span class="tutorial-dock-title">${step.kicker}: ${step.title}</span>
          <div class="step-dots">${dots}</div>
        </div>
        <div class="tutorial-dock-body">${step.body}</div>
        <div class="tutorial-dock-foot">
          <span style="font-size:12px; color:#fde68a;">Tip: ${step.tip}</span>
          <div class="btn-row">
            <button class="btn" id="m-skip-tut" type="button" style="min-height:34px; padding:4px 10px; font-size:12px;">Skip</button>
            <button class="btn btn-primary" id="m-next-tut" type="button" style="min-height:34px; padding:4px 12px; font-size:12px;">${isLast ? "Got It" : "Next"}</button>
          </div>
        </div>
      `;
        this.strategyPanelEl.appendChild(dock);
        dock.querySelector("#m-skip-tut")?.addEventListener("click", () => this.sim.finishTutorial());
        dock.querySelector("#m-next-tut")?.addEventListener("click", () => this.sim.nextTutorialStep());
      }
      const header = document.createElement("div");
      header.className = "sector-header";
      header.innerHTML = `
      <div>
        <div class="sector-tag">Sector ${sec.id} of 4</div>
        <h2 class="sector-title">${sec.title}</h2>
        <div class="sector-sub">${sec.subtitle}</div>
      </div>
      <div class="goal-pill">
        <span class="g-surplus">Surplus \u2265 ${sec.targetSurplus}%</span>
        <span>&bull;</span>
        <span class="g-rd">R&amp;D \u2265 ${sec.targetRd}%</span>
      </div>
    `;
      this.strategyPanelEl.appendChild(header);
      const matrixWrap = document.createElement("div");
      matrixWrap.className = "matrix-wrap";
      const matLabel = document.createElement("div");
      matLabel.className = "section-label";
      matLabel.innerHTML = `
      <span>2\xD72 Payoff Matrix: ${sec.firmAName} vs. ${sec.firmBName}</span>
      <span style="color:${rt.nashFound ? "var(--green)" : "var(--amber)"}">${rt.nashFound ? "\u2713 Nash Found" : "Select Nash Cell"}</span>
    `;
      matrixWrap.appendChild(matLabel);
      const grid = document.createElement("div");
      grid.className = "matrix-grid";
      const corner = document.createElement("div");
      corner.className = "matrix-corner";
      corner.innerHTML = `<span class="a-lbl">${sec.firmAName} \u2193</span><span class="b-lbl">${sec.firmBName} \u2192</span>`;
      grid.appendChild(corner);
      for (let c = 0; c < 2; c++) {
        const ch = document.createElement("div");
        ch.className = "matrix-hdr col";
        ch.innerHTML = `${sec.colHeaders[c]}<small>${sec.colSubs[c]}</small>`;
        grid.appendChild(ch);
      }
      for (let r = 0; r < 2; r++) {
        const rh = document.createElement("div");
        rh.className = "matrix-hdr row";
        rh.innerHTML = `${sec.rowHeaders[r]}<small>${sec.rowSubs[r]}</small>`;
        grid.appendChild(rh);
        for (let c = 0; c < 2; c++) {
          const cell = sec.cells.find((x) => x.row === r && x.col === c);
          const isMysteryHidden = Boolean(cell.isMystery && !rt.mysterySolved);
          const isSelected = rt.selectedCellId === cell.id;
          const isNashFound = cell.isNash && rt.nashFound;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.disabled = frozen;
          btn.className = `matrix-cell${isSelected ? " selected" : ""}${isNashFound ? " nash-found" : ""}${isMysteryHidden ? " mystery" : ""}`;
          if (isMysteryHidden) {
            btn.innerHTML = `
            <div class="payoff-pair"><span class="payoff-a">?</span><span class="payoff-sep">/</span><span class="payoff-b">?</span></div>
            <div class="cell-note">Fill missing payoff below</div>
          `;
          } else {
            btn.innerHTML = `
            ${isNashFound ? '<span class="nash-badge">NASH</span>' : ""}
            <div class="payoff-pair">
              <span class="payoff-a">${cell.labelA}</span>
              <span class="payoff-sep">/</span>
              <span class="payoff-b">${cell.labelB}</span>
            </div>
            <div class="cell-note">${cell.note}</div>
          `;
          }
          btn.addEventListener("click", () => this.sim.selectMatrixCell(cell.id));
          grid.appendChild(btn);
        }
      }
      matrixWrap.appendChild(grid);
      this.strategyPanelEl.appendChild(matrixWrap);
      if (sec.mysteryOptions && !rt.mysterySolved) {
        const pBox = document.createElement("div");
        pBox.className = "puzzle-box";
        pBox.innerHTML = `
        <div class="section-label"><span style="color:var(--amber)">Interactive Matrix Puzzle</span><span>Step 1</span></div>
        <div class="puzzle-prompt">${sec.mysteryPrompt}</div>
      `;
        const row = document.createElement("div");
        row.className = "btn-row";
        sec.mysteryOptions.forEach((opt, idx) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "btn";
          b.disabled = frozen;
          b.textContent = opt.label;
          b.addEventListener("click", () => this.sim.answerMystery(idx));
          row.appendChild(b);
        });
        pBox.appendChild(row);
        this.strategyPanelEl.appendChild(pBox);
      }
      this.appendSectorPolicyTools(id, frozen);
    }
    appendSectorPolicyTools(id, frozen) {
      const rt = this.sim.runtime[id];
      const box = document.createElement("div");
      box.className = "policy-box";
      if (id === 1) {
        box.innerHTML = `
        <div class="section-label"><span>Policy Lab \u2022 Price-Taker Experiment</span><span>Marginal Cost: $3.50</span></div>
        <div class="slider-row">
          <div class="slider-head">
            <span>Test Valley Farm's Apple Price</span>
            <span class="slider-val">$${rt.farmerTestPrice.toFixed(2)} / basket</span>
          </div>
        </div>
      `;
        const slider = document.createElement("input");
        slider.type = "range";
        slider.min = "3.6";
        slider.max = "6.0";
        slider.step = "0.2";
        slider.value = String(rt.farmerTestPrice);
        slider.disabled = frozen;
        slider.addEventListener("input", () => this.sim.setFarmerTestPrice(parseFloat(slider.value)));
        box.querySelector(".slider-row").appendChild(slider);
        const note = document.createElement("div");
        note.className = "cell-note";
        note.textContent = "Try sliding above $4.00 to see shoppers flee to neighboring farms\u2014then click the Competitive Equilibrium cell in the matrix to clear Sector 1!";
        box.appendChild(note);
      } else if (id === 2) {
        box.innerHTML = `
        <div class="section-label"><span>Policy Tool \u2022 Cartel &amp; Price-War Desk</span><span>Duopoly Oversight</span></div>
        <div class="puzzle-prompt">Test a secret Cartel agreement to see why it collapses, then enforce a Fair-Competition Ruling after locating the Nash Equilibrium.</div>
      `;
        const row = document.createElement("div");
        row.className = "btn-row";
        const bCartel = document.createElement("button");
        bCartel.type = "button";
        bCartel.className = "btn btn-amber";
        bCartel.disabled = frozen;
        bCartel.textContent = "Test $3 Cartel Deal";
        bCartel.addEventListener("click", () => this.sim.testCartelDeal());
        const bRuling = document.createElement("button");
        bRuling.type = "button";
        bRuling.className = "btn btn-success";
        bRuling.disabled = frozen || rt.fairRulingIssued;
        bRuling.textContent = rt.fairRulingIssued ? "\u2713 Fair-Competition Ruling Active" : "Enforce Anti-Cartel Ruling";
        bRuling.addEventListener("click", () => this.sim.issueFairCompetitionRuling());
        row.append(bCartel, bRuling);
        box.appendChild(row);
      } else if (id === 3) {
        box.innerHTML = `
        <div class="section-label"><span>Public Utility Tool \u2022 Price-Cap Slider</span><span>Natural Monopoly Oversight</span></div>
        <div class="slider-row">
          <div class="slider-head">
            <span>Regulated Water Rate Cap</span>
            <span class="slider-val">$${rt.waterPriceCap.toFixed(2)} / 1,000 gal</span>
          </div>
        </div>
      `;
        const slider = document.createElement("input");
        slider.type = "range";
        slider.min = "2.0";
        slider.max = "9.0";
        slider.step = "0.5";
        slider.value = String(rt.waterPriceCap);
        slider.disabled = frozen;
        slider.addEventListener("input", () => this.sim.setWaterPriceCap(parseFloat(slider.value)));
        box.querySelector(".slider-row").appendChild(slider);
        const row = document.createElement("div");
        row.className = "btn-row";
        const grantBtn = document.createElement("button");
        grantBtn.type = "button";
        grantBtn.className = rt.pipeUpgradeGrant ? "btn btn-success" : "btn btn-primary";
        grantBtn.disabled = frozen;
        grantBtn.textContent = rt.pipeUpgradeGrant ? "\u2713 Smart-Pipe R&D Grant Active (+14% R&D)" : "Enable Smart-Pipe R&D Grant";
        grantBtn.addEventListener("click", () => this.sim.togglePipeUpgradeGrant());
        row.appendChild(grantBtn);
        box.appendChild(row);
      } else if (id === 4) {
        const mCase = MERGER_CASES[rt.mergerIndex];
        const allResolved = rt.resolvedMergers.length === MERGER_CASES.length;
        if (allResolved) {
          box.innerHTML = `
          <div class="section-label"><span style="color:var(--green)">All Merger Reviews Complete!</span><span>2 / 2 Resolved</span></div>
          <div class="puzzle-prompt">Great work! Make sure you have also clicked the Fair Competition Nash Equilibrium cell in the matrix above to finalize Sector 4.</div>
        `;
        } else if (mCase) {
          box.innerHTML = `
          <div class="section-label"><span>Antitrust Merger Review Checklist</span><span>${rt.resolvedMergers.length} / ${MERGER_CASES.length} Cases Cleared</span></div>
          <div style="font-weight:700; color:var(--cyan); font-size:15px;">${mCase.title}</div>
          <div class="puzzle-prompt">${mCase.firms}. ${mCase.summary}</div>
        `;
          const list = document.createElement("div");
          list.className = "checklist";
          for (const item of mCase.checklist) {
            const checked = rt.checkedIds.includes(item.id);
            const el = document.createElement("div");
            el.className = `check-item${checked ? " checked" : ""}`;
            el.innerHTML = `
            <span class="check-box">${checked ? "\u2713" : ""}</span>
            <div>
              <div style="font-weight:700;">${item.label}</div>
              ${checked ? `<div style="font-size:12px; color:${item.isRisk ? "#fca5a5" : "#86efac"};">${item.finding}</div>` : `<div style="font-size:12px; color:var(--text-muted);">Tap to run economic audit</div>`}
            </div>
          `;
            el.addEventListener("click", () => this.sim.toggleChecklistItem(item.id));
            list.appendChild(el);
          }
          box.appendChild(list);
          const row = document.createElement("div");
          row.className = "btn-row";
          const bBlock = document.createElement("button");
          bBlock.type = "button";
          bBlock.className = "btn btn-danger";
          bBlock.disabled = frozen;
          bBlock.textContent = "Block Merger";
          bBlock.addEventListener("click", () => this.sim.submitMergerDecision("block"));
          const bApprove = document.createElement("button");
          bApprove.type = "button";
          bApprove.className = "btn btn-success";
          bApprove.disabled = frozen;
          bApprove.textContent = "Approve Merger";
          bApprove.addEventListener("click", () => this.sim.submitMergerDecision("approve"));
          row.append(bBlock, bApprove);
          box.appendChild(row);
        }
      }
      this.strategyPanelEl.appendChild(box);
    }
    renderTelemetry() {
      const sec = SECTORS[this.sim.currentSector];
      const { surplus, rd, slices, hhi } = this.sim.getMetrics();
      this.renderer.setSlices(slices);
      if (hhi >= 4500) {
        this.hhiBadgeEl.className = "hhi-tag high";
        this.hhiBadgeEl.textContent = `High Concentration (HHI ${hhi})`;
      } else if (hhi >= 2200) {
        this.hhiBadgeEl.className = "hhi-tag mid";
        this.hhiBadgeEl.textContent = `Concentrated (HHI ${hhi})`;
      } else {
        this.hhiBadgeEl.className = "hhi-tag low";
        this.hhiBadgeEl.textContent = `Competitive (HHI ${hhi})`;
      }
      this.pieLegendEl.innerHTML = "";
      slices.forEach((s, idx) => {
        const row = document.createElement("div");
        row.className = "legend-row";
        row.innerHTML = `
        <span class="legend-left">
          <span class="legend-dot" style="background:${s.color}"></span>
          <span class="legend-name">${s.name}</span>
        </span>
        <span class="legend-pct">${s.share}%</span>
      `;
        row.addEventListener("mouseenter", () => this.renderer.setHighlightedSlice(idx));
        row.addEventListener("mouseleave", () => this.renderer.setHighlightedSlice(-1));
        row.addEventListener("click", () => this.renderer.setHighlightedSlice(idx));
        this.pieLegendEl.appendChild(row);
      });
      this.surplusValEl.textContent = `${surplus}%`;
      this.surplusTargetEl.textContent = `Goal: ${sec.targetSurplus}%`;
      this.surplusFillEl.style.width = `${surplus}%`;
      this.surplusMarkerEl.style.left = `${sec.targetSurplus}%`;
      this.rdValEl.textContent = `${rd}%`;
      this.rdTargetEl.textContent = `Goal: ${sec.targetRd}%`;
      this.rdFillEl.style.width = `${rd}%`;
      this.rdMarkerEl.style.left = `${sec.targetRd}%`;
      const cleared = this.sim.clearedSectors.includes(this.sim.currentSector);
      this.sectorStatusTagEl.textContent = cleared ? "\u2713 Sector Cleared" : "In Progress";
      this.sectorStatusTagEl.style.color = cleared ? "var(--green)" : "var(--cyan)";
      this.advisorCardEl.className = `advisor-card ${this.sim.advisor.tone === "info" ? "" : this.sim.advisor.tone}`;
      this.advisorTitleEl.textContent = this.sim.advisor.title;
      this.advisorTextEl.textContent = this.sim.advisor.text;
    }
    renderModal() {
      if (this.sim.screen === "victory") {
        this.showModal(`
        <div class="modal-kicker" style="color:var(--green)">Campaign Complete &bull; Chief Economist</div>
        <h2 class="modal-title">All 4 Industry Sectors Balanced!</h2>
        <p class="modal-body">
          You mastered Perfect Competition, Cartel Prisoner\u2019s Dilemmas, Natural Monopoly oversight, and Antitrust Merger Reviews\u2014keeping Consumer Surplus high while preserving R&amp;D innovation!
        </p>
        <div class="example-box" style="border-left-color:var(--green); color:#bbf7d0;">
          <strong style="color:var(--green)">Final Policy Scorecard</strong>
          Final Score: ${this.sim.score.toLocaleString()} &bull; Policy Funds: $${this.sim.funds.toLocaleString()}M &bull; Concepts Mastered: ${this.sim.seenConcepts.size} / ${Object.keys(CONCEPTS).length}
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" id="m-replay" type="button">Play Again</button>
        </div>
      `);
        document.getElementById("m-replay")?.addEventListener("click", () => this.sim.startNewGame(false));
        return true;
      }
      if (this.sim.screen === "gameover") {
        this.showModal(`
        <div class="modal-kicker" style="color:var(--red)">Policy Funds Depleted</div>
        <h2 class="modal-title">Market Confidence Lost</h2>
        <p class="modal-body">
          Repeated failed antitrust rulings drained your Policy Funds to $0M. Review the Antitrust Checklist factors\u2014Market Share, Consumer Surplus, and R&amp;D Incentives\u2014and try again!
        </p>
        <div class="modal-footer">
          <button class="btn btn-primary" id="m-restart" type="button">Restart Campaign</button>
        </div>
      `);
        document.getElementById("m-restart")?.addEventListener("click", () => this.sim.startNewGame(false));
        return true;
      }
      if (this.sim.sectorClearedModal !== null) {
        const id = this.sim.sectorClearedModal;
        const sec = SECTORS[id];
        const hasNext = id < 4;
        this.showModal(`
        <div class="modal-kicker" style="color:var(--green)">Sector ${id} Cleared!</div>
        <h2 class="modal-title">${sec.title} Balanced</h2>
        <p class="modal-body">
          You reached both the Consumer Surplus (${sec.targetSurplus}%+) and R&amp;D Innovation (${sec.targetRd}%+) targets and earned <strong>+$${sec.rewardFunds}M Policy Funds</strong> and <strong>+${sec.rewardScore} Score</strong>.
        </p>
        <div class="example-box" style="border-left-color:var(--cyan); color:#bae6fd;">
          <strong style="color:var(--cyan)">${hasNext ? "Next Sector Unlocked" : "Final Milestone Reached"}</strong>
          ${hasNext ? `Sector ${id + 1}: ${SECTORS[id + 1].title} is now open on the treaty table.` : "All 4 sectors are complete\u2014view your Chief Economist scorecard!"}
        </div>
        <div class="modal-footer">
          <button class="btn btn-success" id="m-next-sector" type="button">${hasNext ? `Enter Sector ${id + 1}` : "View Final Results"}</button>
        </div>
      `);
        document.getElementById("m-next-sector")?.addEventListener("click", () => this.sim.dismissModal());
        return true;
      }
      if (this.sim.activeConceptId !== null && this.sim.screen === "playing") {
        const c = CONCEPTS[this.sim.activeConceptId];
        if (c) {
          this.showModal(`
          <div class="modal-kicker">${c.kicker} &bull; Concept Briefing</div>
          <h2 class="modal-title">${c.title}</h2>
          <p class="modal-body">${c.plainDefinition}</p>
          <div class="example-box">
            <strong>Real-World Example</strong>
            ${c.realWorldExample}
          </div>
          <div class="modal-footer">
            <span style="font-size:12px; color:var(--text-muted);">Saved to your ? Concepts glossary</span>
            <button class="btn btn-primary" id="m-got-it" type="button">Got It!</button>
          </div>
        `);
          document.getElementById("m-got-it")?.addEventListener("click", () => this.sim.dismissModal());
          return true;
        }
      }
      if (this.sim.glossaryOpen) {
        const itemsHtml = Object.values(CONCEPTS).map(
          (c) => `
          <div class="glossary-item">
            <h4>${c.title}</h4>
            <p>${c.plainDefinition}</p>
          </div>
        `
        ).join("");
        this.showModal(`
        <div class="modal-kicker">K\u201312 Plain-English Reference</div>
        <h2 class="modal-title">Economics Concept Glossary</h2>
        <div class="glossary-list">${itemsHtml}</div>
        <div class="modal-footer">
          <button class="btn btn-primary" id="m-close-gloss" type="button">Close</button>
        </div>
      `);
        document.getElementById("m-close-gloss")?.addEventListener("click", () => this.sim.toggleGlossary());
        return true;
      }
      this.modalOverlayEl.classList.remove("visible");
      return false;
    }
    showModal(html) {
      this.modalCardEl.innerHTML = html;
      this.modalOverlayEl.classList.add("visible");
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const bgCanvas = document.getElementById("bg-canvas");
    const pieCanvas = document.getElementById("pie-canvas");
    const renderer = new BoardRenderer(bgCanvas, pieCanvas);
    const sim = new MarketSimulation();
    const ui = new UIController(sim, renderer);
    void sound.preload();
    await sim.hydrateSave();
    ui.renderAll();
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    const cellOrder = ["0-0", "0-1", "1-0", "1-1"];
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        sim.dismissModal();
        return;
      }
      if (sim.screen !== "playing" || sim.activeConceptId || sim.glossaryOpen || sim.sectorClearedModal !== null) {
        return;
      }
      if (e.key === "1" || e.key === "2" || e.key === "3" || e.key === "4") {
        sim.selectSector(Number(e.key));
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        const rt = sim.runtime[sim.currentSector];
        const idx = Math.max(0, cellOrder.indexOf(rt.selectedCellId ?? "0-0"));
        sim.selectMatrixCell(cellOrder[(idx + 1) % cellOrder.length]);
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        const rt = sim.runtime[sim.currentSector];
        const idx = Math.max(0, cellOrder.indexOf(rt.selectedCellId ?? "0-0"));
        sim.selectMatrixCell(cellOrder[(idx + cellOrder.length - 1) % cellOrder.length]);
      } else if (e.key === " " || e.key === "Enter") {
        const rt = sim.runtime[sim.currentSector];
        if (!rt.selectedCellId) {
          sim.selectMatrixCell("0-1");
        }
      }
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
          renderer.update(dt);
        }
        renderer.render();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startNewGame() {
        sim.startNewGame(false);
      },
      selectSector(id) {
        sim.selectSector(id);
      },
      dismissModal() {
        sim.dismissModal();
      }
    };
    let lastTime = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(1e-3, (now - lastTime) / 1e3));
      lastTime = now;
      sim.step(dt);
      renderer.update(dt);
      renderer.render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NhbnZhcy9ib2FyZFJlbmRlcmVyLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvc2VjdG9ycy50cyIsICIuLi9zcmMvZGF0YS9jb25jZXB0cy50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkvcmVuZGVyVUkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhOYW1lID0gJ2NsaWNrJyB8ICdzbGlkZXInIHwgJ3BvcHVwJyB8ICduYXNoJyB8ICdwYXNzJyB8ICdmYWlsJyB8ICd1bmxvY2snO1xuXG5jbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ21hcmtldF9tYXRyaXhfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NVxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fdHJlYXR5X3RhYmxlLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIHNsaWRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfc2xpZGVyLndhdicsXG4gICAgICBwb3B1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcG9wdXAud2F2JyxcbiAgICAgIG5hc2g6ICdhc3NldHMvYXVkaW8vc2Z4X25hc2gud2F2JyxcbiAgICAgIHBhc3M6ICdhc3NldHMvYXVkaW8vc2Z4X3Bhc3Mud2F2JyxcbiAgICAgIGZhaWw6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhaWwud2F2JyxcbiAgICAgIHVubG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfdW5sb2NrLndhdidcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KHNmeDogU2Z4TmFtZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KHNmeCwge1xuICAgICAgdm9sdW1lOiBzZnggPT09ICdzbGlkZXInID8gMC4zNSA6IDAuNzIsXG4gICAgICBqaXR0ZXI6IHNmeCA9PT0gJ2NsaWNrJyB8fCBzZnggPT09ICdzbGlkZXInID8gMC4wNCA6IDBcbiAgICB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4iLCAiaW1wb3J0IHsgTWFya2V0U2xpY2UgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBCZ05vZGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIEJvYXJkUmVuZGVyZXIge1xuICBwcml2YXRlIGJnQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ0N0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHBpZUNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcGllQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG5cbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBub2RlczogQmdOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIHRhcmdldFNsaWNlczogTWFya2V0U2xpY2VbXSA9IFtdO1xuICBwcml2YXRlIGRpc3BsYXlTaGFyZXM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgaGlnaGxpZ2h0ZWRTbGljZSA9IC0xO1xuICBwcml2YXRlIGZyZWV6ZVB1bHNlID0gMDtcblxuICBjb25zdHJ1Y3RvcihiZ0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIHBpZUNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmJnQ2FudmFzID0gYmdDYW52YXM7XG4gICAgdGhpcy5waWVDYW52YXMgPSBwaWVDYW52YXM7XG4gICAgY29uc3QgYmdDdHggPSBiZ0NhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGNvbnN0IHBpZUN0eCA9IHBpZUNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghYmdDdHggfHwgIXBpZUN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dHMnKTtcbiAgICB9XG4gICAgdGhpcy5iZ0N0eCA9IGJnQ3R4O1xuICAgIHRoaXMucGllQ3R4ID0gcGllQ3R4O1xuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICB0aGlzLmluaXROb2RlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0Tm9kZXMoKTogdm9pZCB7XG4gICAgY29uc3QgcGFsZXR0ZSA9IFsnIzM4YmRmOCcsICcjMjJjNTVlJywgJyNmNTllMGInLCAnIzY0NzQ4YiddO1xuICAgIHRoaXMubm9kZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMubm9kZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICByOiAyICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgICAgY29sb3I6IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KHdpbmRvdy5pbm5lcldpZHRoLCAzMjApO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgod2luZG93LmlubmVySGVpZ2h0LCAzMjApO1xuXG4gICAgdGhpcy5iZ0NhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmJnQ2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5iZ0N0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcblxuICAgIGNvbnN0IHBpZVNpemUgPSAxMzg7XG4gICAgdGhpcy5waWVDYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHBpZVNpemUgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5waWVDYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihwaWVTaXplICogdGhpcy5kcHIpO1xuICAgIHRoaXMucGllQ3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgc2V0U2xpY2VzKHNsaWNlczogTWFya2V0U2xpY2VbXSk6IHZvaWQge1xuICAgIHRoaXMudGFyZ2V0U2xpY2VzID0gc2xpY2VzO1xuICAgIGlmICh0aGlzLmRpc3BsYXlTaGFyZXMubGVuZ3RoICE9PSBzbGljZXMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmRpc3BsYXlTaGFyZXMgPSBzbGljZXMubWFwKChzKSA9PiBzLnNoYXJlKTtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0ZWRTbGljZSA9IC0xO1xuICAgIH1cbiAgfVxuXG4gIHNldEhpZ2hsaWdodGVkU2xpY2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaGlnaGxpZ2h0ZWRTbGljZSA9IGluZGV4O1xuICB9XG5cbiAgc2V0RnJlZXplQWN0aXZlKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZnJlZXplUHVsc2UgPSBhY3RpdmUgPyAxIDogMDtcbiAgfVxuXG4gIHNwYXduQnVyc3QoY29sb3I6IHN0cmluZywgY291bnQgPSAyOCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuaGVpZ2h0ICogMC40MjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMztcbiAgICAgIGNvbnN0IHNwZWVkID0gNzUgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGxpZmU6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICAgIG1heExpZmU6IDEuNCxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgIGNvbG9yXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcblxuICAgIC8vIFVwZGF0ZSBhbWJpZW50IGRpcGxvbWF0aWMgYm9hcmQgbm9kZXNcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgbi54ICs9IG4udnggKiBkdDtcbiAgICAgIG4ueSArPSBuLnZ5ICogZHQ7XG4gICAgICBpZiAobi54IDwgLTIwKSBuLnggPSB0aGlzLndpZHRoICsgMjA7XG4gICAgICBpZiAobi54ID4gdGhpcy53aWR0aCArIDIwKSBuLnggPSAtMjA7XG4gICAgICBpZiAobi55IDwgLTIwKSBuLnkgPSB0aGlzLmhlaWdodCArIDIwO1xuICAgICAgaWYgKG4ueSA+IHRoaXMuaGVpZ2h0ICsgMjApIG4ueSA9IC0yMDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYnVyc3QgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnggKj0gMC45NjtcbiAgICAgIHAudnkgKj0gMC45NjtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU21vb3RobHkgaW50ZXJwb2xhdGUgcGllIHNsaWNlc1xuICAgIGNvbnN0IGxlcnAgPSBNYXRoLm1pbigxLCBkdCAqIDguNSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnRhcmdldFNsaWNlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgY3VyID0gdGhpcy5kaXNwbGF5U2hhcmVzW2ldID8/IHRoaXMudGFyZ2V0U2xpY2VzW2ldLnNoYXJlO1xuICAgICAgdGhpcy5kaXNwbGF5U2hhcmVzW2ldID0gY3VyICsgKHRoaXMudGFyZ2V0U2xpY2VzW2ldLnNoYXJlIC0gY3VyKSAqIGxlcnA7XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyQmFja2dyb3VuZCgpO1xuICAgIHRoaXMucmVuZGVyUGllKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJhY2tncm91bmQoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5iZ0N0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICAvLyBEZWVwIHNsYXRlIGJhc2VcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwZjE3MmEnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSByYWRpYWwgdGFibGUgc3BvdGxpZ2h0XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC40NSwgNDAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgaWYgKHRoaXMuZnJlZXplUHVsc2UgPiAwKSB7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMzksIDY4LCA2OCwgMC4xNCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE1LCAyMywgNDIsIDApJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wOCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDMwLCA0MSwgNTksIDAuMDQpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNSwgMjMsIDQyLCAwKScpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBDcmlzcCBkaXBsb21hdGljIGNvbW1hbmQgZ3JpZFxuICAgIGNvbnN0IGdyaWRTdGVwID0gNDg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTEsIDY1LCA4NSwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IGdyaWRTdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKHggKyAwLjUsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4ICsgMC41LCBoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gaDsgeSArPSBncmlkU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSArIDAuNSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSBjb25uZWN0aW5nIHRyYWRlIGxpbmVzIGJldHdlZW4gbmVhcmJ5IG5vZGVzXG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm5vZGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5ub2Rlc1tpXTtcbiAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IHRoaXMubm9kZXMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMubm9kZXNbal07XG4gICAgICAgIGNvbnN0IGR4ID0gYS54IC0gYi54O1xuICAgICAgICBjb25zdCBkeSA9IGEueSAtIGIueTtcbiAgICAgICAgY29uc3QgZDIgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgICAgaWYgKGQyIDwgMjQwMDApIHtcbiAgICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gZDIgLyAyNDAwMCkgKiAwLjE2O1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDU2LCAxODksIDI0OCwgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHgubW92ZVRvKGEueCwgYS55KTtcbiAgICAgICAgICBjdHgubGluZVRvKGIueCwgYi55KTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFY29ub21pYyB0ZWxlbWV0cnkgbm9kZXNcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IG4uY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG4ueCwgbi55LCBuLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwLmxpZmUgLyBwLm1heExpZmUpKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5maWxsUmVjdChwLnggLSBwLnNpemUgKiAwLjUsIHAueSAtIHAuc2l6ZSAqIDAuNSwgcC5zaXplLCBwLnNpemUpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaWUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5waWVDdHg7XG4gICAgY29uc3Qgc2l6ZSA9IDEzODtcbiAgICBjb25zdCBjeCA9IHNpemUgLyAyO1xuICAgIGNvbnN0IGN5ID0gc2l6ZSAvIDI7XG4gICAgY29uc3Qgb3V0ZXJSID0gNTg7XG4gICAgY29uc3QgaW5uZXJSID0gMzA7XG5cbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHNpemUsIHNpemUpO1xuXG4gICAgY29uc3QgdG90YWwgPSB0aGlzLmRpc3BsYXlTaGFyZXMucmVkdWNlKChhY2MsIHYpID0+IGFjYyArIE1hdGgubWF4KDAsIHYpLCAwKSB8fCAxMDA7XG4gICAgbGV0IHN0YXJ0QW5nbGUgPSAtTWF0aC5QSSAvIDI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMudGFyZ2V0U2xpY2VzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzaGFyZSA9IE1hdGgubWF4KDAsIHRoaXMuZGlzcGxheVNoYXJlc1tpXSA/PyAwKTtcbiAgICAgIGNvbnN0IHN3ZWVwID0gKHNoYXJlIC8gdG90YWwpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBtaWQgPSBzdGFydEFuZ2xlICsgc3dlZXAgLyAyO1xuICAgICAgY29uc3QgaXNIaSA9IGkgPT09IHRoaXMuaGlnaGxpZ2h0ZWRTbGljZTtcbiAgICAgIGNvbnN0IG9mZnNldCA9IGlzSGkgPyA1IDogMDtcbiAgICAgIGNvbnN0IG94ID0gTWF0aC5jb3MobWlkKSAqIG9mZnNldDtcbiAgICAgIGNvbnN0IG95ID0gTWF0aC5zaW4obWlkKSAqIG9mZnNldDtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCArIG94LCBjeSArIG95KTtcbiAgICAgIGN0eC5hcmMoY3ggKyBveCwgY3kgKyBveSwgaXNIaSA/IG91dGVyUiArIDMgOiBvdXRlclIsIHN0YXJ0QW5nbGUsIHN0YXJ0QW5nbGUgKyBzd2VlcCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdGhpcy50YXJnZXRTbGljZXNbaV0uY29sb3I7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzBmMTcyYSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgc3RhcnRBbmdsZSArPSBzd2VlcDtcbiAgICB9XG5cbiAgICAvLyBJbm5lciBkYXJrLXNsYXRlIGRvbnV0IHJlYWRvdXRcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIGlubmVyUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBmMTcyYSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzMzNDE1NSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBsZXQgdG9wU2hhcmUgPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy50YXJnZXRTbGljZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnRhcmdldFNsaWNlc1tpXTtcbiAgICAgIGNvbnN0IHZhbCA9IHRoaXMuZGlzcGxheVNoYXJlc1tpXSA/PyAwO1xuICAgICAgY29uc3Qgc2luZ2xlU2hhcmUgPSBzLmFnZ3JlZ2F0ZUNvdW50ICYmIHMuYWdncmVnYXRlQ291bnQgPiAxID8gdmFsIC8gcy5hZ2dyZWdhdGVDb3VudCA6IHZhbDtcbiAgICAgIGlmIChzaW5nbGVTaGFyZSA+IHRvcFNoYXJlKSB0b3BTaGFyZSA9IHNpbmdsZVNoYXJlO1xuICAgIH1cbiAgICBjb25zdCB0b3BTaGFyZVJvdW5kZWQgPSBNYXRoLnJvdW5kKHRvcFNoYXJlKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxNXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGAke3RvcFNoYXJlUm91bmRlZH0lYCwgY3gsIGN5IC0gNSk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgIGN0eC5mb250ID0gJzcwMCA5cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxUZXh0KCdUT1AgU0hBUkUnLCBjeCwgY3kgKyAxMCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBNZXJnZXJDYXNlLCBTZWN0b3JDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTRUNUT1JTOiBSZWNvcmQ8MSB8IDIgfCAzIHwgNCwgU2VjdG9yQ29uZmlnPiA9IHtcbiAgMToge1xuICAgIGlkOiAxLFxuICAgIHNob3J0TmFtZTogJzEuIEZhcm1lcnMnLFxuICAgIHRpdGxlOiBcIkZhcm1lcnMnIE1hcmtldFwiLFxuICAgIHN1YnRpdGxlOiAnUGVyZmVjdCBDb21wZXRpdGlvbiBcdTIwMTQgTWFueSBzbWFsbCBncm93ZXJzLCBwcmljZS10YWtpbmcsIGhpZ2ggY29uc3VtZXIgc3VycGx1cy4nLFxuICAgIGNvbmNlcHRJZDogJ3BlcmZlY3RfY29tcGV0aXRpb24nLFxuICAgIGZpcm1BTmFtZTogJ1ZhbGxleSBGYXJtJyxcbiAgICBmaXJtQk5hbWU6ICcxOSBSaXZhbCBGYXJtcycsXG4gICAgcm93SGVhZGVyczogWydNYXRjaCAkNCBQcmljZScsICdSYWlzZSB0byAkNiddLFxuICAgIHJvd1N1YnM6IFsnTmVhciAkMy41MCBtYXJnaW5hbCBjb3N0JywgJ0hpZ2ggbWFya3VwIGF0dGVtcHQnXSxcbiAgICBjb2xIZWFkZXJzOiBbJ01hcmtldCBhdCAkNCcsICdNYXJrZXQgYXQgJDMuODAnXSxcbiAgICBjb2xTdWJzOiBbJ05vcm1hbCBoYXJ2ZXN0JywgJ0J1bXBlciBoYXJ2ZXN0J10sXG4gICAgY2VsbHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICcwLTAnLFxuICAgICAgICByb3c6IDAsXG4gICAgICAgIGNvbDogMCxcbiAgICAgICAgcGF5b2ZmQTogNDAsXG4gICAgICAgIHBheW9mZkI6IDQwLFxuICAgICAgICBsYWJlbEE6ICcrJDQwJyxcbiAgICAgICAgbGFiZWxCOiAnKyQ0MCcsXG4gICAgICAgIG5vdGU6ICdTdGVhZHkgc2FsZXMsIGZhaXIgcHJpY2VzJyxcbiAgICAgICAgaXNOYXNoOiB0cnVlLFxuICAgICAgICBzdXJwbHVzRGVsdGE6IDE0LFxuICAgICAgICByZERlbHRhOiA4LFxuICAgICAgICBhZHZpc29ySGludDpcbiAgICAgICAgICAnQ29tcGV0aXRpdmUgRXF1aWxpYnJpdW0hIE1hdGNoaW5nIHRoZSAkNCBtYXJrZXQgcHJpY2Uga2VlcHMgY3VzdG9tZXJzIGhhcHB5IGFuZCBsZXRzIFZhbGxleSBGYXJtIGVhcm4gYSBzdGVhZHkgbWFyZ2luIGFib3ZlIGl0cyAkMy41MCBtYXJnaW5hbCBjb3N0LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnMC0xJyxcbiAgICAgICAgcm93OiAwLFxuICAgICAgICBjb2w6IDEsXG4gICAgICAgIHBheW9mZkE6IDI1LFxuICAgICAgICBwYXlvZmZCOiAzNSxcbiAgICAgICAgbGFiZWxBOiAnKyQyNScsXG4gICAgICAgIGxhYmVsQjogJyskMzUnLFxuICAgICAgICBub3RlOiAnU2xpZ2h0bHkgdW5kZXJjdXQgYnkgaGFydmVzdCcsXG4gICAgICAgIGlzTmFzaDogZmFsc2UsXG4gICAgICAgIHN1cnBsdXNEZWx0YTogMTAsXG4gICAgICAgIHJkRGVsdGE6IDQsXG4gICAgICAgIGFkdmlzb3JIaW50OlxuICAgICAgICAgICdXaGVuIG90aGVyIGZhcm1zIGhhdmUgYSBidW1wZXIgaGFydmVzdCBhdCAkMy44MCwgVmFsbGV5IEZhcm0gc2VsbHMgZmV3ZXIgYmFza2V0cyBhdCAkNC4wMFx1MjAxNGJ1eWVycyBhbHdheXMgbm90aWNlIGxvd2VyIHByaWNlcy4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJzEtMCcsXG4gICAgICAgIHJvdzogMSxcbiAgICAgICAgY29sOiAwLFxuICAgICAgICBwYXlvZmZBOiAwLFxuICAgICAgICBwYXlvZmZCOiA1NSxcbiAgICAgICAgbGFiZWxBOiAnJDAnLFxuICAgICAgICBsYWJlbEI6ICcrJDU1JyxcbiAgICAgICAgbm90ZTogJ1Nob3BwZXJzIHdhbGsgdG8gcml2YWxzIScsXG4gICAgICAgIGlzTmFzaDogZmFsc2UsXG4gICAgICAgIHN1cnBsdXNEZWx0YTogMCxcbiAgICAgICAgcmREZWx0YTogLTQsXG4gICAgICAgIGFkdmlzb3JIaW50OlxuICAgICAgICAgICdQcmljZS10YWtlciBsZXNzb246IFJhaXNpbmcgYXBwbGVzIHRvICQ2IHdoZW4gMTkgbmVpZ2hib3Jpbmcgc3RhbGxzIHNlbGwgdGhlbSBmb3IgJDQgZHJvcHMgVmFsbGV5IEZhcm0gc2FsZXMgdG8gJDAhJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICcxLTEnLFxuICAgICAgICByb3c6IDEsXG4gICAgICAgIGNvbDogMSxcbiAgICAgICAgcGF5b2ZmQTogMCxcbiAgICAgICAgcGF5b2ZmQjogNjAsXG4gICAgICAgIGxhYmVsQTogJyQwJyxcbiAgICAgICAgbGFiZWxCOiAnKyQ2MCcsXG4gICAgICAgIG5vdGU6ICdaZXJvIGJ1eWVycyBhdCAkNicsXG4gICAgICAgIGlzTmFzaDogZmFsc2UsXG4gICAgICAgIHN1cnBsdXNEZWx0YTogMCxcbiAgICAgICAgcmREZWx0YTogLTYsXG4gICAgICAgIGFkdmlzb3JIaW50OlxuICAgICAgICAgICdFdmVuIHdvcnNlISBOb2JvZHkgcGF5cyAkNiBkdXJpbmcgYSAkMy44MCBidW1wZXIgaGFydmVzdC4gTm8gc2luZ2xlIGZhcm1lciBjYW4gcmFpc2UgcHJpY2VzIGluIHBlcmZlY3QgY29tcGV0aXRpb24uJ1xuICAgICAgfVxuICAgIF0sXG4gICAgdGFyZ2V0U3VycGx1czogODAsXG4gICAgdGFyZ2V0UmQ6IDU1LFxuICAgIGJhc2VTdXJwbHVzOiA2OCxcbiAgICBiYXNlUmQ6IDQ4LFxuICAgIGJhc2VTbGljZXM6IFtcbiAgICAgIHsgbmFtZTogJ1ZhbGxleSBGYXJtJywgc2hhcmU6IDE1LCBjb2xvcjogJyMzOGJkZjgnIH0sXG4gICAgICB7IG5hbWU6ICdPYWsgT3JjaGFyZCcsIHNoYXJlOiAxOCwgY29sb3I6ICcjMjJjNTVlJyB9LFxuICAgICAgeyBuYW1lOiAnUml2ZXIgR3Jvd2VycycsIHNoYXJlOiAxNywgY29sb3I6ICcjZjU5ZTBiJyB9LFxuICAgICAgeyBuYW1lOiAnU3VubnkgQWNyZXMnLCBzaGFyZTogMTYsIGNvbG9yOiAnI2E4NTVmNycgfSxcbiAgICAgIHsgbmFtZTogJzE2IE90aGVyIFN0YWxscycsIHNoYXJlOiAzNCwgY29sb3I6ICcjNjQ3NDhiJywgYWdncmVnYXRlQ291bnQ6IDE2IH1cbiAgICBdLFxuICAgIHJld2FyZEZ1bmRzOiAyNTAsXG4gICAgcmV3YXJkU2NvcmU6IDMwMFxuICB9LFxuXG4gIDI6IHtcbiAgICBpZDogMixcbiAgICBzaG9ydE5hbWU6ICcyLiBUd2luIFNvZGEnLFxuICAgIHRpdGxlOiAnVHdpbiBTb2RhIENvLicsXG4gICAgc3VidGl0bGU6IFwiRHVvcG9seSAmIENhcnRlbCBQcmlzb25lcidzIERpbGVtbWEgXHUyMDE0IEZpbGwgdGhlIG1hdHJpeCAmIGV4cG9zZSB0aGUgTmFzaCBFcXVpbGlicml1bS5cIixcbiAgICBjb25jZXB0SWQ6ICdwcmlzb25lcnNfZGlsZW1tYScsXG4gICAgZmlybUFOYW1lOiAnRml6ekNvJyxcbiAgICBmaXJtQk5hbWU6ICdQb3BTdGFyJyxcbiAgICByb3dIZWFkZXJzOiBbJ0Nvb3BlcmF0ZSAoJDMpJywgJ1VuZGVyY3V0ICgkMiknXSxcbiAgICByb3dTdWJzOiBbJ0NhcnRlbCBoaWdoIHByaWNlJywgJ0NoZWF0ICYgc2xhc2ggcHJpY2UnXSxcbiAgICBjb2xIZWFkZXJzOiBbJ0Nvb3BlcmF0ZSAoJDMpJywgJ1VuZGVyY3V0ICgkMiknXSxcbiAgICBjb2xTdWJzOiBbJ0NhcnRlbCBoaWdoIHByaWNlJywgJ0NoZWF0ICYgc2xhc2ggcHJpY2UnXSxcbiAgICBjZWxsczogW1xuICAgICAge1xuICAgICAgICBpZDogJzAtMCcsXG4gICAgICAgIHJvdzogMCxcbiAgICAgICAgY29sOiAwLFxuICAgICAgICBwYXlvZmZBOiA4MCxcbiAgICAgICAgcGF5b2ZmQjogODAsXG4gICAgICAgIGxhYmVsQTogJyQ4ME0nLFxuICAgICAgICBsYWJlbEI6ICckODBNJyxcbiAgICAgICAgbm90ZTogJ0NhcnRlbCBtYXJrdXAgaHVydHMgc2hvcHBlcnMnLFxuICAgICAgICBpc05hc2g6IGZhbHNlLFxuICAgICAgICBzdXJwbHVzRGVsdGE6IC0yMixcbiAgICAgICAgcmREZWx0YTogLTgsXG4gICAgICAgIGFkdmlzb3JIaW50OlxuICAgICAgICAgICdDYXJ0ZWwgVHJhcCEgQm90aCBlYXJuICQ4ME0sIGJ1dCBzaG9wcGVycyBvdmVycGF5ICgkMy9jYW4pIEFORCBlYWNoIGZpcm0gaXMgdGVtcHRlZCB0byBjaGVhdCBmb3IgJDExME0uJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICcwLTEnLFxuICAgICAgICByb3c6IDAsXG4gICAgICAgIGNvbDogMSxcbiAgICAgICAgcGF5b2ZmQTogMjAsXG4gICAgICAgIHBheW9mZkI6IDExMCxcbiAgICAgICAgbGFiZWxBOiAnJDIwTScsXG4gICAgICAgIGxhYmVsQjogJyQxMTBNJyxcbiAgICAgICAgbm90ZTogJ1BvcFN0YXIgY2hlYXRzICYgc3RlYWxzIGJ1eWVycycsXG4gICAgICAgIGlzTmFzaDogZmFsc2UsXG4gICAgICAgIHN1cnBsdXNEZWx0YTogNixcbiAgICAgICAgcmREZWx0YTogNCxcbiAgICAgICAgYWR2aXNvckhpbnQ6XG4gICAgICAgICAgJ1BvcFN0YXIgY2hlYXRlZCEgQnkgZHJvcHBpbmcgdG8gJDIgd2hpbGUgRml6ekNvIHN0YXllZCBhdCAkMywgUG9wU3RhciBncmFiYmVkIDgwJSBvZiBzb2RhIGJ1eWVycy4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJzEtMCcsXG4gICAgICAgIHJvdzogMSxcbiAgICAgICAgY29sOiAwLFxuICAgICAgICBwYXlvZmZBOiAxMTAsXG4gICAgICAgIHBheW9mZkI6IDIwLFxuICAgICAgICBsYWJlbEE6ICckMTEwTScsXG4gICAgICAgIGxhYmVsQjogJyQyME0nLFxuICAgICAgICBub3RlOiAnRml6ekNvIGNoZWF0cyAmIHN0ZWFscyBidXllcnMnLFxuICAgICAgICBpc05hc2g6IGZhbHNlLFxuICAgICAgICBpc015c3Rlcnk6IHRydWUsXG4gICAgICAgIHN1cnBsdXNEZWx0YTogNixcbiAgICAgICAgcmREZWx0YTogNCxcbiAgICAgICAgYWR2aXNvckhpbnQ6XG4gICAgICAgICAgJ0ZpenpDbyB1bmRlcmN1dCBQb3BTdGFyISBCZWNhdXNlICQxMTBNIGJlYXRzICQ4ME0sIEZpenpDbyBhbHdheXMgaGFzIGFuIGluY2VudGl2ZSB0byBicmVhayB0aGUgY2FydGVsLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnMS0xJyxcbiAgICAgICAgcm93OiAxLFxuICAgICAgICBjb2w6IDEsXG4gICAgICAgIHBheW9mZkE6IDQ1LFxuICAgICAgICBwYXlvZmZCOiA0NSxcbiAgICAgICAgbGFiZWxBOiAnJDQ1TScsXG4gICAgICAgIGxhYmVsQjogJyQ0NU0nLFxuICAgICAgICBub3RlOiAnUHJpY2Ugd2FyIFx1MjAxNCBOYXNoIEVxdWlsaWJyaXVtIScsXG4gICAgICAgIGlzTmFzaDogdHJ1ZSxcbiAgICAgICAgc3VycGx1c0RlbHRhOiAyMixcbiAgICAgICAgcmREZWx0YTogMTQsXG4gICAgICAgIGFkdmlzb3JIaW50OlxuICAgICAgICAgICdOYXNoIEVxdWlsaWJyaXVtIGZvdW5kISBOZWl0aGVyIHNvZGEgYnJhbmQgY2FuIGVhcm4gbW9yZSBieSByYWlzaW5nIGl0cyBwcmljZSBhbG9uZSwgc28gJDIgY29tcGV0aXRpb24gc3RpY2tzIGFuZCBzaG9wcGVycyB3aW4uJ1xuICAgICAgfVxuICAgIF0sXG4gICAgbXlzdGVyeVByb21wdDpcbiAgICAgICdGaWxsIHRoZSBtaXNzaW5nIGNlbGw6IElmIEZpenpDbyBjaGVhdHMgYnkgdW5kZXJjdXR0aW5nIHRvICQyIHdoaWxlIFBvcFN0YXIga2VlcHMgaXRzIENhcnRlbCBwcmljZSBhdCAkMywgd2hhdCBhcmUgdGhlaXIgcHJvZml0cz8nLFxuICAgIG15c3RlcnlPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnRml6ekNvICQxMTBNIC8gUG9wU3RhciAkMjBNJyxcbiAgICAgICAgcGF5b2ZmQTogMTEwLFxuICAgICAgICBwYXlvZmZCOiAyMCxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1Nwb3Qgb24hIEZpenpDbyBzdGVhbHMgbW9zdCBzaG9wcGVycyBhbmQgc3VyZ2VzIHRvICQxMTBNLCBsZWF2aW5nIFBvcFN0YXIgd2l0aCBqdXN0ICQyME0uIE5vdyBjbGljayB0aGUgTmFzaCBFcXVpbGlicml1bSBjZWxsISdcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnRml6ekNvICQ4ME0gLyBQb3BTdGFyICQ4ME0nLFxuICAgICAgICBwYXlvZmZBOiA4MCxcbiAgICAgICAgcGF5b2ZmQjogODAsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnTm90IHF1aXRlIFx1MjAxNCB3aGVuIG9uZSByaXZhbCB1bmRlcmN1dHMgdG8gJDIsIHNob3BwZXJzIHJ1c2ggdG8gdGhlIGNoZWFwZXIgYnJhbmQgaW5zdGVhZCBvZiBzcGxpdHRpbmcgZXZlbmx5LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnRml6ekNvICQyME0gLyBQb3BTdGFyICQxMTBNJyxcbiAgICAgICAgcGF5b2ZmQTogMjAsXG4gICAgICAgIHBheW9mZkI6IDExMCxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdGbGlwcGVkISBIZXJlIEZpenpDbyAoQ3lhbikgaXMgdGhlIG9uZSBvZmZlcmluZyB0aGUgbG93ZXIgJDIgcHJpY2UsIHNvIEZpenpDbyB3aW5zIHRoZSBiaWdnZXIgcHJvZml0LidcbiAgICAgIH1cbiAgICBdLFxuICAgIHRhcmdldFN1cnBsdXM6IDc1LFxuICAgIHRhcmdldFJkOiA2MCxcbiAgICBiYXNlU3VycGx1czogNDgsXG4gICAgYmFzZVJkOiA0NCxcbiAgICBiYXNlU2xpY2VzOiBbXG4gICAgICB7IG5hbWU6ICdGaXp6Q28nLCBzaGFyZTogNDgsIGNvbG9yOiAnIzM4YmRmOCcgfSxcbiAgICAgIHsgbmFtZTogJ1BvcFN0YXInLCBzaGFyZTogNDcsIGNvbG9yOiAnI2Y1OWUwYicgfSxcbiAgICAgIHsgbmFtZTogJ0NyYWZ0IFNvZGFzJywgc2hhcmU6IDUsIGNvbG9yOiAnIzIyYzU1ZScgfVxuICAgIF0sXG4gICAgcmV3YXJkRnVuZHM6IDMwMCxcbiAgICByZXdhcmRTY29yZTogNDAwXG4gIH0sXG5cbiAgMzoge1xuICAgIGlkOiAzLFxuICAgIHNob3J0TmFtZTogJzMuIE1ldHJvIFdhdGVyJyxcbiAgICB0aXRsZTogJ01ldHJvIFdhdGVyIFBpcGVzJyxcbiAgICBzdWJ0aXRsZTogJ05hdHVyYWwgTW9ub3BvbHkgJiBQdWJsaWMgT3ZlcnNpZ2h0IFx1MjAxNCBCYWxhbmNlIGZhaXIgd2F0ZXIgcmF0ZXMgd2l0aCBwaXBlIFImRC4nLFxuICAgIGNvbmNlcHRJZDogJ25hdHVyYWxfbW9ub3BvbHknLFxuICAgIGZpcm1BTmFtZTogJ01ldHJvIFdhdGVyIENvLicsXG4gICAgZmlybUJOYW1lOiAnUml2YWwgUGlwZSBDby4nLFxuICAgIHJvd0hlYWRlcnM6IFsnQnVpbGQgTmV0d29yaycsICdTdGF5IE91dCddLFxuICAgIHJvd1N1YnM6IFsnSHVnZSAkNTAwTSBwaXBlIGNvc3QnLCAnTm8gZHVwbGljYXRlIHBpcGVzJ10sXG4gICAgY29sSGVhZGVyczogWydCdWlsZCBOZXR3b3JrJywgJ1N0YXkgT3V0J10sXG4gICAgY29sU3ViczogWydIdWdlICQ1MDBNIHBpcGUgY29zdCcsICdMZWF2ZSB0byAxIHV0aWxpdHknXSxcbiAgICBjZWxsczogW1xuICAgICAge1xuICAgICAgICBpZDogJzAtMCcsXG4gICAgICAgIHJvdzogMCxcbiAgICAgICAgY29sOiAwLFxuICAgICAgICBwYXlvZmZBOiAtOTAsXG4gICAgICAgIHBheW9mZkI6IC05MCxcbiAgICAgICAgbGFiZWxBOiAnLSQ5ME0nLFxuICAgICAgICBsYWJlbEI6ICctJDkwTScsXG4gICAgICAgIG5vdGU6ICdEdXBsaWNhdGUgcGlwZXMgbG9zZSBtb25leScsXG4gICAgICAgIGlzTmFzaDogZmFsc2UsXG4gICAgICAgIHN1cnBsdXNEZWx0YTogLTEwLFxuICAgICAgICByZERlbHRhOiAtMTUsXG4gICAgICAgIGFkdmlzb3JIaW50OlxuICAgICAgICAgICdEaWdnaW5nIHR3byBzZXRzIG9mIHdhdGVyIHBpcGVzIHVuZGVyIGV2ZXJ5IHN0cmVldCBjb3N0cyB0b28gbXVjaFx1MjAxNGJvdGggY29tcGFuaWVzIGxvc2UgJDkwTSEnXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJzAtMScsXG4gICAgICAgIHJvdzogMCxcbiAgICAgICAgY29sOiAxLFxuICAgICAgICBwYXlvZmZBOiAxMjAsXG4gICAgICAgIHBheW9mZkI6IDAsXG4gICAgICAgIGxhYmVsQTogJyskMTIwTScsXG4gICAgICAgIGxhYmVsQjogJyQwJyxcbiAgICAgICAgbm90ZTogJ1NpbmdsZSBuYXR1cmFsIG1vbm9wb2x5JyxcbiAgICAgICAgaXNOYXNoOiB0cnVlLFxuICAgICAgICBzdXJwbHVzRGVsdGE6IDgsXG4gICAgICAgIHJkRGVsdGE6IDgsXG4gICAgICAgIGFkdmlzb3JIaW50OlxuICAgICAgICAgICdOYXR1cmFsIE1vbm9wb2x5IEVxdWlsaWJyaXVtISBPbmUgcGlwZSBuZXR3b3JrIGlzIGVmZmljaWVudCwgc28gbm93IHVzZSB0aGUgUHVibGljIFByaWNlLUNhcCBTbGlkZXIgYmVsb3cgdG8gcHJvdGVjdCBmYW1pbGllcyBBTkQgZnVuZCBwaXBlIG1haW50ZW5hbmNlLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnMS0wJyxcbiAgICAgICAgcm93OiAxLFxuICAgICAgICBjb2w6IDAsXG4gICAgICAgIHBheW9mZkE6IDAsXG4gICAgICAgIHBheW9mZkI6IDEyMCxcbiAgICAgICAgbGFiZWxBOiAnJDAnLFxuICAgICAgICBsYWJlbEI6ICcrJDEyME0nLFxuICAgICAgICBub3RlOiAnUml2YWwgc2VydmVzIGNpdHkgYWxvbmUnLFxuICAgICAgICBpc05hc2g6IHRydWUsXG4gICAgICAgIHN1cnBsdXNEZWx0YTogOCxcbiAgICAgICAgcmREZWx0YTogOCxcbiAgICAgICAgYWR2aXNvckhpbnQ6XG4gICAgICAgICAgJ05hdHVyYWwgTW9ub3BvbHkgRXF1aWxpYnJpdW0hIE9ubHkgb25lIHV0aWxpdHkgY2FuIHByb2ZpdGFibHkgcnVuIHRoZSBjaXR5IHdhdGVyIHBpcGVzLiBTZXQgYSBmYWlyIFByaWNlIENhcCBiZWxvdyEnXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJzEtMScsXG4gICAgICAgIHJvdzogMSxcbiAgICAgICAgY29sOiAxLFxuICAgICAgICBwYXlvZmZBOiAwLFxuICAgICAgICBwYXlvZmZCOiAwLFxuICAgICAgICBsYWJlbEE6ICckMCcsXG4gICAgICAgIGxhYmVsQjogJyQwJyxcbiAgICAgICAgbm90ZTogJ0NpdHkgaGFzIG5vIHJ1bm5pbmcgd2F0ZXInLFxuICAgICAgICBpc05hc2g6IGZhbHNlLFxuICAgICAgICBzdXJwbHVzRGVsdGE6IC00MCxcbiAgICAgICAgcmREZWx0YTogLTIwLFxuICAgICAgICBhZHZpc29ySGludDpcbiAgICAgICAgICAnTm9ib2R5IGJ1aWxkcyBwaXBlc1x1MjAxNHRoZSBjaXR5IGhhcyBubyBydW5uaW5nIHdhdGVyISBQdWJsaWMgb3ZlcnNpZ2h0IGlzIG5lZWRlZCB0byBtYWtlIGEgc2luZ2xlIHV0aWxpdHkgc2VydmUgZXZlcnlvbmUgZmFpcmx5LidcbiAgICAgIH1cbiAgICBdLFxuICAgIHRhcmdldFN1cnBsdXM6IDc1LFxuICAgIHRhcmdldFJkOiA3MCxcbiAgICBiYXNlU3VycGx1czogMzUsXG4gICAgYmFzZVJkOiA3OCxcbiAgICBiYXNlU2xpY2VzOiBbXG4gICAgICB7IG5hbWU6ICdNZXRybyBXYXRlciAoUmVndWxhdGVkKScsIHNoYXJlOiA5MiwgY29sb3I6ICcjMzhiZGY4JyB9LFxuICAgICAgeyBuYW1lOiAnTG9jYWwgV2VsbCBDby1vcHMnLCBzaGFyZTogOCwgY29sb3I6ICcjMjJjNTVlJyB9XG4gICAgXSxcbiAgICByZXdhcmRGdW5kczogMzUwLFxuICAgIHJld2FyZFNjb3JlOiA0NTBcbiAgfSxcblxuICA0OiB7XG4gICAgaWQ6IDQsXG4gICAgc2hvcnROYW1lOiAnNC4gVGVjaCBNZXJnZXJzJyxcbiAgICB0aXRsZTogJ1RlY2ggJiBNZXJnZXIgUmV2aWV3JyxcbiAgICBzdWJ0aXRsZTogJ0FudGl0cnVzdCBHdWFyZHJhaWxzIFx1MjAxNCBJbnNwZWN0IHByb3Bvc2VkIG1lcmdlcnMgYW5kIGJsb2NrIGFidXNpdmUgbW9ub3BvbGllcy4nLFxuICAgIGNvbmNlcHRJZDogJ2FudGl0cnVzdF9yZXZpZXcnLFxuICAgIGZpcm1BTmFtZTogJ0RvbWluYW50IFBsYXRmb3JtJyxcbiAgICBmaXJtQk5hbWU6ICdTdGFydHVwIENoYWxsZW5nZXInLFxuICAgIHJvd0hlYWRlcnM6IFsnRmFpciBDb21wZXRlJywgJ1ByZWRhdG9yeSBDdXQnXSxcbiAgICByb3dTdWJzOiBbJ0lubm92YXRlIG9uIHF1YWxpdHknLCAnU2VsbCBiZWxvdyBjb3N0IHRvIGNydXNoJ10sXG4gICAgY29sSGVhZGVyczogWydFbnRlciBNYXJrZXQnLCAnU3RheSBPdXQnXSxcbiAgICBjb2xTdWJzOiBbJ0xhdW5jaCBuZXcgYXBwJywgJ0F2b2lkIHByaWNlIHdhciddLFxuICAgIGNlbGxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnMC0wJyxcbiAgICAgICAgcm93OiAwLFxuICAgICAgICBjb2w6IDAsXG4gICAgICAgIHBheW9mZkE6IDY1LFxuICAgICAgICBwYXlvZmZCOiA0NSxcbiAgICAgICAgbGFiZWxBOiAnJDY1TScsXG4gICAgICAgIGxhYmVsQjogJyQ0NU0nLFxuICAgICAgICBub3RlOiAnSGVhbHRoeSByaXZhbHJ5ICYgUiZEJyxcbiAgICAgICAgaXNOYXNoOiB0cnVlLFxuICAgICAgICBzdXJwbHVzRGVsdGE6IDEyLFxuICAgICAgICByZERlbHRhOiAxMixcbiAgICAgICAgYWR2aXNvckhpbnQ6XG4gICAgICAgICAgJ1dpdGggYW50aXRydXN0IGd1YXJkcmFpbHMgYmFubmluZyBiZWxvdy1jb3N0IHByZWRhdG9yeSBwcmljaW5nLCBmYWlyIGNvbXBldGl0aW9uIGJlY29tZXMgdGhlIE5hc2ggRXF1aWxpYnJpdW1cdTIwMTRib29zdGluZyBib3RoIHNob3BwZXJzIGFuZCBzdGFydHVwcyEnXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJzAtMScsXG4gICAgICAgIHJvdzogMCxcbiAgICAgICAgY29sOiAxLFxuICAgICAgICBwYXlvZmZBOiA5NSxcbiAgICAgICAgcGF5b2ZmQjogMCxcbiAgICAgICAgbGFiZWxBOiAnJDk1TScsXG4gICAgICAgIGxhYmVsQjogJyQwJyxcbiAgICAgICAgbm90ZTogJ05vIGNoYWxsZW5nZXIgZW50ZXJzJyxcbiAgICAgICAgaXNOYXNoOiBmYWxzZSxcbiAgICAgICAgc3VycGx1c0RlbHRhOiAtMTAsXG4gICAgICAgIHJkRGVsdGE6IC04LFxuICAgICAgICBhZHZpc29ySGludDpcbiAgICAgICAgICAnV2l0aG91dCBhIGNoYWxsZW5nZXIsIHRoZSBiaWcgcGxhdGZvcm0ga2VlcHMgJDk1TSBhbmQgc2xvd3MgZG93biBSJkQuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICcxLTAnLFxuICAgICAgICByb3c6IDEsXG4gICAgICAgIGNvbDogMCxcbiAgICAgICAgcGF5b2ZmQTogLTMwLFxuICAgICAgICBwYXlvZmZCOiAtNDAsXG4gICAgICAgIGxhYmVsQTogJy0kMzBNJyxcbiAgICAgICAgbGFiZWxCOiAnLSQ0ME0nLFxuICAgICAgICBub3RlOiAnSWxsZWdhbCBwcmVkYXRvcnkgcHJpY2Ugd2FyJyxcbiAgICAgICAgaXNOYXNoOiBmYWxzZSxcbiAgICAgICAgc3VycGx1c0RlbHRhOiAtMTUsXG4gICAgICAgIHJkRGVsdGE6IC0xOCxcbiAgICAgICAgYWR2aXNvckhpbnQ6XG4gICAgICAgICAgJ1ByZWRhdG9yeSBwcmljaW5nIGxvc2VzIG1vbmV5IHNob3J0LXRlcm0ganVzdCB0byBkcml2ZSBhIHN0YXJ0dXAgYmFua3J1cHRcdTIwMTRhbnRpdHJ1c3QgbGF3IGZvcmJpZHMgdGhpcyB0YWN0aWMuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICcxLTEnLFxuICAgICAgICByb3c6IDEsXG4gICAgICAgIGNvbDogMSxcbiAgICAgICAgcGF5b2ZmQTogMTAwLFxuICAgICAgICBwYXlvZmZCOiAwLFxuICAgICAgICBsYWJlbEE6ICckMTAwTScsXG4gICAgICAgIGxhYmVsQjogJyQwJyxcbiAgICAgICAgbm90ZTogJ1RocmVhdCBzY2FyZXMgc3RhcnR1cCBhd2F5JyxcbiAgICAgICAgaXNOYXNoOiBmYWxzZSxcbiAgICAgICAgc3VycGx1c0RlbHRhOiAtMTgsXG4gICAgICAgIHJkRGVsdGE6IC0xNCxcbiAgICAgICAgYWR2aXNvckhpbnQ6XG4gICAgICAgICAgJ1doZW4gbW9ub3BvbGllcyBpbnRpbWlkYXRlIHJpdmFscyBvdXQgb2YgZW50ZXJpbmcsIGNvbnN1bWVycyBsb3NlIGNob2ljZXMgYW5kIGlubm92YXRpb24gc3RhbGxzLidcbiAgICAgIH1cbiAgICBdLFxuICAgIHRhcmdldFN1cnBsdXM6IDgwLFxuICAgIHRhcmdldFJkOiA3NSxcbiAgICBiYXNlU3VycGx1czogNDQsXG4gICAgYmFzZVJkOiA0NixcbiAgICBiYXNlU2xpY2VzOiBbXG4gICAgICB7IG5hbWU6ICdNZWdhU3RyZWFtJywgc2hhcmU6IDQ4LCBjb2xvcjogJyMzOGJkZjgnIH0sXG4gICAgICB7IG5hbWU6ICdDbG91ZFBsYXknLCBzaGFyZTogMzQsIGNvbG9yOiAnI2Y1OWUwYicgfSxcbiAgICAgIHsgbmFtZTogJ0luZGllU3RyZWFtJywgc2hhcmU6IDEwLCBjb2xvcjogJyMyMmM1NWUnIH0sXG4gICAgICB7IG5hbWU6ICdPdGhlcnMnLCBzaGFyZTogOCwgY29sb3I6ICcjNjQ3NDhiJyB9XG4gICAgXSxcbiAgICByZXdhcmRGdW5kczogNTAwLFxuICAgIHJld2FyZFNjb3JlOiA2MDBcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IE1FUkdFUl9DQVNFUzogTWVyZ2VyQ2FzZVtdID0gW1xuICB7XG4gICAgaWQ6ICdtZWdhc3RyZWFtX2Nsb3VkcGxheScsXG4gICAgdGl0bGU6ICdDYXNlIDEgb2YgMjogTWVnYVN0cmVhbSArIENsb3VkUGxheSBNZXJnZXInLFxuICAgIGZpcm1zOiAnTWVnYVN0cmVhbSAoNDglKSB3YW50cyB0byBidXkgcml2YWwgQ2xvdWRQbGF5ICgzNCUpJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0NvbWJpbmVkIG1hcmtldCBzaGFyZSB3b3VsZCBqdW1wIHRvIDgyJS4gSW50ZXJuYWwgbWVtb3Mgc2hvdyBwbGFucyB0byByYWlzZSBzdWJzY3JpcHRpb24gZmVlcyBieSAzNSUgYW5kIHBhdXNlIG5ldyBmZWF0dXJlIFImRC4nLFxuICAgIGJlZm9yZVNsaWNlczogW1xuICAgICAgeyBuYW1lOiAnTWVnYVN0cmVhbScsIHNoYXJlOiA0OCwgY29sb3I6ICcjMzhiZGY4JyB9LFxuICAgICAgeyBuYW1lOiAnQ2xvdWRQbGF5Jywgc2hhcmU6IDM0LCBjb2xvcjogJyNmNTllMGInIH0sXG4gICAgICB7IG5hbWU6ICdJbmRpZVN0cmVhbScsIHNoYXJlOiAxMCwgY29sb3I6ICcjMjJjNTVlJyB9LFxuICAgICAgeyBuYW1lOiAnT3RoZXJzJywgc2hhcmU6IDgsIGNvbG9yOiAnIzY0NzQ4YicgfVxuICAgIF0sXG4gICAgYWZ0ZXJTbGljZXM6IFtcbiAgICAgIHsgbmFtZTogJ01lZ2FDbG91ZCAoTWVyZ2VkKScsIHNoYXJlOiA4MiwgY29sb3I6ICcjZWY0NDQ0JyB9LFxuICAgICAgeyBuYW1lOiAnSW5kaWVTdHJlYW0nLCBzaGFyZTogMTAsIGNvbG9yOiAnIzIyYzU1ZScgfSxcbiAgICAgIHsgbmFtZTogJ090aGVycycsIHNoYXJlOiA4LCBjb2xvcjogJyM2NDc0OGInIH1cbiAgICBdLFxuICAgIGNoZWNrbGlzdDogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MxX3NoYXJlJyxcbiAgICAgICAgbGFiZWw6ICdDaGVjayBNYXJrZXQgU2hhcmUgQ29uY2VudHJhdGlvbicsXG4gICAgICAgIGZpbmRpbmc6ICdSRUQgRkxBRzogQ29tYmluZWQgc2hhcmUgaGl0cyA4MiUgXHUyMDE0IG5lYXItbW9ub3BvbHkgY29udHJvbCEnLFxuICAgICAgICBpc1Jpc2s6IHRydWVcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzFfc3VycGx1cycsXG4gICAgICAgIGxhYmVsOiAnQ2hlY2sgQ29uc3VtZXIgU3VycGx1cyBJbXBhY3QnLFxuICAgICAgICBmaW5kaW5nOiAnUkVEIEZMQUc6IFByaWNlcyBwcm9qZWN0ZWQgdG8ganVtcCArMzUlIGZvciBmYW1pbGllcy4nLFxuICAgICAgICBpc1Jpc2s6IHRydWVcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzFfcmQnLFxuICAgICAgICBsYWJlbDogJ0NoZWNrIFImRCBJbm5vdmF0aW9uIEluY2VudGl2ZXMnLFxuICAgICAgICBmaW5kaW5nOiAnUkVEIEZMQUc6IFJpdmFsIHByZXNzdXJlIGRpc2FwcGVhcnM7IFImRCBidWRnZXQgY3V0IGJ5IDQwJS4nLFxuICAgICAgICBpc1Jpc2s6IHRydWVcbiAgICAgIH1cbiAgICBdLFxuICAgIGNvcnJlY3REZWNpc2lvbjogJ2Jsb2NrJyxcbiAgICBwYXNzRmVlZGJhY2s6XG4gICAgICAnQW50aXRydXN0IFdpbiEgQmxvY2tpbmcgdGhlIE1lZ2FTdHJlYW0gKyBDbG91ZFBsYXkgbWVyZ2VyIGtlcHQgcml2YWxyeSBhbGl2ZSwgcHJvdGVjdGVkIGZhbWlseSBidWRnZXRzLCBhbmQgZm9yY2VkIGJvdGggcGxhdGZvcm1zIHRvIGtlZXAgaW5ub3ZhdGluZy4nLFxuICAgIGZhaWxGZWVkYmFjazpcbiAgICAgICdBbnRpdHJ1c3QgRmFpbHVyZSEgQXBwcm92aW5nIGFuIDgyJSBtb25vcG9seSBjYXVzZWQgcHJpY2VzIHRvIHNwaWtlIGFuZCBSJkQgdG8gc3RhbGwuIC0kMzAwTSBQb2xpY3kgRnVuZHMgJiA1cyBNYXJrZXQgRnJlZXplIScsXG4gICAgc3VycGx1c0dhaW46IDIyLFxuICAgIHJkR2FpbjogMTZcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3JlZW5ncmlkX3NvbGFyY3JhZnQnLFxuICAgIHRpdGxlOiAnQ2FzZSAyIG9mIDI6IEdyZWVuR3JpZCArIFNvbGFyQ3JhZnQgQWxsaWFuY2UnLFxuICAgIGZpcm1zOiAnR3JlZW5HcmlkICgxNSUpIHdhbnRzIHRvIHBhcnRuZXIgd2l0aCBTb2xhckNyYWZ0ICgxMyUpJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0NvbWJpbmVkIHNoYXJlIGlzIG9ubHkgMjglLCBmYWNpbmcgZm91ciBsYXJnZXIgcml2YWxzLiBTaGFyaW5nIGJhdHRlcnkgbGFicyBjdXRzIGNsZWFuLWVuZXJneSBwYW5lbCBjb3N0cyBieSAyMCUgZm9yIGhvbWVvd25lcnMuJyxcbiAgICBiZWZvcmVTbGljZXM6IFtcbiAgICAgIHsgbmFtZTogJ0dyZWVuR3JpZCcsIHNoYXJlOiAxNSwgY29sb3I6ICcjMzhiZGY4JyB9LFxuICAgICAgeyBuYW1lOiAnU29sYXJDcmFmdCcsIHNoYXJlOiAxMywgY29sb3I6ICcjMjJjNTVlJyB9LFxuICAgICAgeyBuYW1lOiAnVm9sdENvcnAnLCBzaGFyZTogMzAsIGNvbG9yOiAnI2Y1OWUwYicgfSxcbiAgICAgIHsgbmFtZTogJ0hlbGlvTWF4Jywgc2hhcmU6IDI0LCBjb2xvcjogJyNhODU1ZjcnIH0sXG4gICAgICB7IG5hbWU6ICdPdGhlciBTb2xhcicsIHNoYXJlOiAxOCwgY29sb3I6ICcjNjQ3NDhiJyB9XG4gICAgXSxcbiAgICBhZnRlclNsaWNlczogW1xuICAgICAgeyBuYW1lOiAnR3JlZW5Tb2xhciBBbGxpYW5jZScsIHNoYXJlOiAyOCwgY29sb3I6ICcjMjJjNTVlJyB9LFxuICAgICAgeyBuYW1lOiAnVm9sdENvcnAnLCBzaGFyZTogMzAsIGNvbG9yOiAnI2Y1OWUwYicgfSxcbiAgICAgIHsgbmFtZTogJ0hlbGlvTWF4Jywgc2hhcmU6IDI0LCBjb2xvcjogJyNhODU1ZjcnIH0sXG4gICAgICB7IG5hbWU6ICdPdGhlciBTb2xhcicsIHNoYXJlOiAxOCwgY29sb3I6ICcjNjQ3NDhiJyB9XG4gICAgXSxcbiAgICBjaGVja2xpc3Q6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMl9zaGFyZScsXG4gICAgICAgIGxhYmVsOiAnQ2hlY2sgTWFya2V0IFNoYXJlIENvbmNlbnRyYXRpb24nLFxuICAgICAgICBmaW5kaW5nOiAnU0FGRTogQ29tYmluZWQgc2hhcmUgaXMgMjglLCBrZWVwaW5nIGEgaGVhbHRoeSA0LWZpcm0gcmFjZS4nLFxuICAgICAgICBpc1Jpc2s6IGZhbHNlXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyX3N1cnBsdXMnLFxuICAgICAgICBsYWJlbDogJ0NoZWNrIENvbnN1bWVyIFN1cnBsdXMgSW1wYWN0JyxcbiAgICAgICAgZmluZGluZzogJ1BPU0lUSVZFOiBTaGFyZWQgc3VwcGx5IGNoYWluIGxvd2VycyBob21lIHNvbGFyIHByaWNlcyBieSAyMCUuJyxcbiAgICAgICAgaXNSaXNrOiBmYWxzZVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMl9yZCcsXG4gICAgICAgIGxhYmVsOiAnQ2hlY2sgUiZEIElubm92YXRpb24gSW5jZW50aXZlcycsXG4gICAgICAgIGZpbmRpbmc6ICdQT1NJVElWRTogSm9pbnQgYmF0dGVyeSBsYWIgYWNjZWxlcmF0ZXMgbmV4dC1nZW4gc3RvcmFnZSBSJkQuJyxcbiAgICAgICAgaXNSaXNrOiBmYWxzZVxuICAgICAgfVxuICAgIF0sXG4gICAgY29ycmVjdERlY2lzaW9uOiAnYXBwcm92ZScsXG4gICAgcGFzc0ZlZWRiYWNrOlxuICAgICAgJ1NtYXJ0IEFudGl0cnVzdCBKdWRnbWVudCEgQXBwcm92aW5nIGEgcHJvLWNvbnN1bWVyLCBsb3ctY29uY2VudHJhdGlvbiBtZXJnZXIgYm9vc3RzIGNsZWFuLWVuZXJneSBSJkQgYW5kIGdpdmVzIGxhcmdlciByaXZhbHMgaGVhbHRoeSBjb21wZXRpdGlvbi4nLFxuICAgIGZhaWxGZWVkYmFjazpcbiAgICAgICdBbnRpdHJ1c3QgT3ZlcnJlYWNoISBCbG9ja2luZyBhIDI4JSBwcm8tY29uc3VtZXIgY2xlYW4tdGVjaCBtZXJnZXIgaHVydCBSJkQgYW5kIGtlcHQgcHJpY2VzIGhpZ2hlci4gLSQzMDBNIFBvbGljeSBGdW5kcyAmIDVzIE1hcmtldCBGcmVlemUhJyxcbiAgICBzdXJwbHVzR2FpbjogMTYsXG4gICAgcmRHYWluOiAxNlxuICB9XG5dO1xuIiwgImltcG9ydCB7IENvbmNlcHRFbnRyeSwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAga2lja2VyOiAnU3RlcCAxIG9mIDMgXHUyMDIyIFlvdXIgTWlzc2lvbicsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIHRoZSBQb2xpY3kgVGFibGUhJyxcbiAgICBib2R5OiAnWW91IGFyZSBhIENvbXBldGl0aW9uLVBvbGljeSBTdHJhdGVnaXN0LiBFYWNoIGluZHVzdHJ5IHNlY3RvciBoYXMgdHdvIG1ldGVycyBvbiB0aGUgcmlnaHQ6IENvbnN1bWVyIFN1cnBsdXMgKGZhaXIgcHJpY2VzIGZvciBzaG9wcGVycykgYW5kIFImRCBJbm5vdmF0aW9uIChtb25leSBmaXJtcyBpbnZlc3QgaW4gYmV0dGVyIHByb2R1Y3RzKS4gUmVhY2ggYm90aCBnb2FscyB0byB1bmxvY2sgdGhlIG5leHQgc2VjdG9yIScsXG4gICAgdGlwOiAnV2F0Y2ggdGhlIHdoaXRlIHRhcmdldCBtYXJrZXJzIG9uIHRoZSBHcmVlbiBhbmQgQW1iZXIgYmFyc1x1MjAxNGNyb3NzaW5nIGJvdGggY2xlYXJzIHRoZSBzZWN0b3IuJ1xuICB9LFxuICB7XG4gICAga2lja2VyOiAnU3RlcCAyIG9mIDMgXHUyMDIyIEdhbWUgVGhlb3J5IEJhc2ljcycsXG4gICAgdGl0bGU6ICdIb3cgdG8gUmVhZCBhIDJcdTAwRDcyIFBheW9mZiBNYXRyaXgnLFxuICAgIGJvZHk6ICdBIHBheW9mZiBtYXRyaXggc2hvd3Mgd2hhdCBoYXBwZW5zIHdoZW4gdHdvIHJpdmFscyBtYWtlIGNob2ljZXMgYXQgdGhlIHNhbWUgdGltZS4gSW5zaWRlIGVhY2ggY2VsbCwgdGhlIEN5YW4gbnVtYmVyIGlzIEZpcm0gQVx1MjAxOXMgcHJvZml0IGFuZCB0aGUgQW1iZXIgbnVtYmVyIGlzIEZpcm0gQlx1MjAxOXMgcHJvZml0LicsXG4gICAgdGlwOiAnQ2xpY2sgYW55IGNlbGwgaW4gdGhlIDJcdTAwRDcyIGdyaWQgdG8gaW5zcGVjdCBpdHMgb3V0Y29tZSBhbmQgc2VlIGhvdyB0aGUgTWFya2V0LVNoYXJlIFBpZSByZWFjdHMuJ1xuICB9LFxuICB7XG4gICAga2lja2VyOiAnU3RlcCAzIG9mIDMgXHUyMDIyIFBvbGljeSBUb29scyAmIEd1YXJkcmFpbHMnLFxuICAgIHRpdGxlOiAnRXF1aWxpYnJpdW0gJiBBbnRpdHJ1c3QgUG93ZXInLFxuICAgIGJvZHk6ICdBcyB5b3UgdW5sb2NrIG5ldyBzZWN0b3JzLCB5b3Ugd2lsbCBnYWluIHJlYWwtd29ybGQgcG9saWN5IHRvb2xzXHUyMDE0ZnJvbSBQcmljZS1DYXAgU2xpZGVycyB0byBBbnRpdHJ1c3QgTWVyZ2VyIENoZWNrbGlzdHMuIEJlIGNhcmVmdWw6IGFwcHJvdmluZyBhbiBhYnVzaXZlIG1vbm9wb2x5IGNvc3RzIFBvbGljeSBGdW5kcyBhbmQgdHJpZ2dlcnMgYSB0ZW1wb3JhcnkgTWFya2V0IEZyZWV6ZSEnLFxuICAgIHRpcDogJ05ldyBlY29ub21pY3MgdGVybXMgd2lsbCBwb3AgdXAgYXV0b21hdGljYWxseSB3aXRoIHBsYWluLUVuZ2xpc2ggZXhwbGFuYXRpb25zLiBZb3UgY2FuIHJldmlldyB0aGVtIGFueXRpbWUgdW5kZXIgXCI/IENvbmNlcHRzXCIuJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRFbnRyeT4gPSB7XG4gIHBlcmZlY3RfY29tcGV0aXRpb246IHtcbiAgICBpZDogJ3BlcmZlY3RfY29tcGV0aXRpb24nLFxuICAgIGtpY2tlcjogJ1NlY3RvciAxIENvbmNlcHQnLFxuICAgIHRpdGxlOiAnUGVyZmVjdCBDb21wZXRpdGlvbiAmIENvbnN1bWVyIFN1cnBsdXMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIG1hbnkgc21hbGwgc2VsbGVycyBvZmZlciB0aGUgZXhhY3Qgc2FtZSBwcm9kdWN0LCBubyBzaW5nbGUgc2VsbGVyIGNhbiBqYWNrIHVwIHRoZSBwcmljZSB3aXRob3V0IGxvc2luZyBhbGwgdGhlaXIgYnV5ZXJzLiBQcmljZXMgc3RheSBjbG9zZSB0byB0aGUgY29zdCBvZiBtYWtpbmcgdGhlIGl0ZW0sIHdoaWNoIGNyZWF0ZXMgaGlnaCBDb25zdW1lciBTdXJwbHVzXHUyMDE0dGhlIGV4dHJhIHZhbHVlIHNob3BwZXJzIGtlZXAgd2hlbiB0aGV5IHBheSBsZXNzIHRoYW4gdGhleSB3ZXJlIHdpbGxpbmcgdG8gcGF5LicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdBdCBhIFNhdHVyZGF5IGZhcm1lcnNcdTIwMTkgbWFya2V0IHdpdGggMjAgYXBwbGUgc3RhbmRzLCBpZiBvbmUgc3RhbGwgY2hhcmdlcyAkNiB3aGlsZSBldmVyeW9uZSBlbHNlIGNoYXJnZXMgJDQsIHNob3BwZXJzIGhhcHBpbHkgd2FsayB0d28gc3RlcHMgdG8gdGhlIG5leHQgc3RhbmQuJ1xuICB9LFxuICBtYXJnaW5hbF9jb3N0OiB7XG4gICAgaWQ6ICdtYXJnaW5hbF9jb3N0JyxcbiAgICBraWNrZXI6ICdQcmljaW5nIENvbmNlcHQnLFxuICAgIHRpdGxlOiAnTWFyZ2luYWwgQ29zdCAmIFByaWNlLVRha2VycycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ01hcmdpbmFsIENvc3QgaXMgdGhlIGNvc3QgdG8gZ3JvdyBvciBtYWtlIG9uZSBleHRyYSB1bml0IChsaWtlIG9uZSBtb3JlIGJhc2tldCBvZiBhcHBsZXMpLiBJbiBhIGNvbXBldGl0aXZlIG1hcmtldCwgc2VsbGVycyBhcmUgXCJwcmljZS10YWtlcnNcIlx1MjAxNHRoZXkgYWNjZXB0IHRoZSBnb2luZyBtYXJrZXQgcHJpY2UgbmVhciBtYXJnaW5hbCBjb3N0IHJhdGhlciB0aGFuIHNldHRpbmcgdGhlaXIgb3duIGhpZ2ggbWFya3VwLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdJZiBncm93aW5nIG9uZSBtb3JlIGJhc2tldCBvZiBhcHBsZXMgY29zdHMgJDMuNTAgYW5kIHRoZSBtYXJrZXQgcHJpY2UgaXMgJDQuMDAsIHRoZSBmYXJtZXIgbWFrZXMgJDAuNTAgcGVyIGJhc2tldC4gUmFpc2luZyB0aGUgcHJpY2UgdG8gJDUuNTAgYnJpbmdzIHplcm8gc2FsZXMhJ1xuICB9LFxuICBwcmlzb25lcnNfZGlsZW1tYToge1xuICAgIGlkOiAncHJpc29uZXJzX2RpbGVtbWEnLFxuICAgIGtpY2tlcjogJ1NlY3RvciAyIENvbmNlcHQnLFxuICAgIHRpdGxlOiAnQ2FydGVscyAmIFRoZSBQcmlzb25lclx1MjAxOXMgRGlsZW1tYScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgQ2FydGVsIGhhcHBlbnMgd2hlbiByaXZhbCBjb21wYW5pZXMgc2VjcmV0bHkgYWdyZWUgdG8ga2VlcCBwcmljZXMgaGlnaC4gRXZlbiB0aG91Z2ggYm90aCBmaXJtcyB3b3VsZCBlYXJuIG1vcmUgYnkgY29vcGVyYXRpbmcsIGVhY2ggZmlybSBpcyBzdHJvbmdseSB0ZW1wdGVkIHRvIFwiY2hlYXRcIiBieSBjdXR0aW5nIGl0cyBwcmljZSBzbGlnaHRseSB0byBzdGVhbCB0aGUgd2hvbGUgbWFya2V0LiBCZWNhdXNlIGJvdGggdGhpbmsgdGhlIHNhbWUgd2F5LCBjYXJ0ZWxzIG5hdHVyYWxseSBicmVhayBkb3duIGludG8gcHJpY2Ugd2FycyEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnVHdvIHJpdmFsIHNvZGEgYnJhbmRzIGFncmVlIHRvIHNlbGwgY2FucyBmb3IgJDMuMDAuIElmIG9uZSBjaGVhdHMgYW5kIGRyb3BzIHRvICQyLjAwLCBpdCBzdGVhbHMgYWxtb3N0IGV2ZXJ5IGN1c3RvbWVyXHUyMDE0c28gYm90aCBlbmQgdXAgY3V0dGluZyBwcmljZXMgdG8gJDIuMDAuJ1xuICB9LFxuICBuYXNoX2VxdWlsaWJyaXVtOiB7XG4gICAgaWQ6ICduYXNoX2VxdWlsaWJyaXVtJyxcbiAgICBraWNrZXI6ICdHYW1lIFRoZW9yeSBNaWxlc3RvbmUnLFxuICAgIHRpdGxlOiAnTmFzaCBFcXVpbGlicml1bScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgTmFzaCBFcXVpbGlicml1bSBpcyBhIGNlbGwgaW4gdGhlIHBheW9mZiBtYXRyaXggd2hlcmUgbmVpdGhlciBwbGF5ZXIgY2FuIGVhcm4gYSBoaWdoZXIgcHJvZml0IGJ5IGNoYW5naW5nIHRoZWlyIG93biBjaG9pY2UgYWxvbmUuIE9uY2UgZmlybXMgbGFuZCB0aGVyZSwgbm9ib2R5IHdhbnRzIHRvIG1vdmUgdW5pbGF0ZXJhbGx5XHUyMDE0ZXZlbiBpZiBhIGRpZmZlcmVudCBjZWxsIHdvdWxkIGhhdmUgcGFpZCBib3RoIG9mIHRoZW0gbW9yZSEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnSW4gVHdpbiBTb2RhIENvLiwgKFVuZGVyY3V0LCBVbmRlcmN1dCkgaXMgdGhlIE5hc2ggRXF1aWxpYnJpdW06IGlmIHlvdXIgcml2YWwgdW5kZXJjdXRzLCByYWlzaW5nIHlvdXIgb3duIHByaWNlIGJhY2sgdG8gSGlnaCB3b3VsZCBsb3NlIHlvdSBjdXN0b21lcnMgYW5kIGRyb3AgeW91ciBwcm9maXQuJ1xuICB9LFxuICBuYXR1cmFsX21vbm9wb2x5OiB7XG4gICAgaWQ6ICduYXR1cmFsX21vbm9wb2x5JyxcbiAgICBraWNrZXI6ICdTZWN0b3IgMyBDb25jZXB0JyxcbiAgICB0aXRsZTogJ05hdHVyYWwgTW9ub3BvbHkgJiBGYWlyIFB1YmxpYyBPdmVyc2lnaHQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdTb21lIGluZHVzdHJpZXNcdTIwMTRsaWtlIGNpdHkgd2F0ZXIgcGlwZXMgb3IgcG93ZXIgZ3JpZHNcdTIwMTRoYXZlIGh1Z2UgdXBmcm9udCBidWlsZGluZyBjb3N0cy4gRGlnZ2luZyB0d28gc2VwYXJhdGUgd2F0ZXIgcGlwZSBuZXR3b3JrcyB1bmRlciBldmVyeSBzdHJlZXQgd291bGQgd2FzdGUgYmlsbGlvbnMhIEluc3RlYWQsIG9uZSB1dGlsaXR5IHNlcnZlcyB0aGUgY2l0eSwgYW5kIHB1YmxpYyByZWd1bGF0b3JzIHNldCBhIGZhaXIgUHJpY2UgQ2FwIHNvIGZhbWlsaWVzIGFyZSBwcm90ZWN0ZWQgd2hpbGUgdGhlIHV0aWxpdHkgc3RpbGwgaGFzIGZ1bmRzIHRvIHJlcGFpciBwaXBlcy4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnWW91ciBsb2NhbCBjaXR5IHdhdGVyIGJvYXJkIHNldHMgbW9udGhseSByYXRlcyBzbyB3YXRlciBzdGF5cyBhZmZvcmRhYmxlIGZvciBob3VzZWhvbGRzIHdoaWxlIGZ1bmRpbmcgbGVhayBkZXRlY3Rpb24gYW5kIGNsZWFuLXdhdGVyIGZpbHRyYXRpb24gdXBncmFkZXMuJ1xuICB9LFxuICBhbnRpdHJ1c3RfcmV2aWV3OiB7XG4gICAgaWQ6ICdhbnRpdHJ1c3RfcmV2aWV3JyxcbiAgICBraWNrZXI6ICdTZWN0b3IgNCBDb25jZXB0JyxcbiAgICB0aXRsZTogJ0FudGl0cnVzdCBNZXJnZXIgUmV2aWV3JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQW50aXRydXN0IGxhd3Mgc3RvcCBjb21wYW5pZXMgZnJvbSBtZXJnaW5nIGludG8gYW4gdW5jaGVja2VkIG1vbm9wb2x5IHRoYXQgY3J1c2hlcyBjb21wZXRpdGlvbiwgcmFpc2VzIHByaWNlcywgb3Igc3RhbGxzIGlubm92YXRpb24uIFJlZ3VsYXRvcnMgaW5zcGVjdCBtYXJrZXQtc2hhcmUgY29uY2VudHJhdGlvbiwgc2hvcHBlciBpbXBhY3QsIGFuZCBSJkQgcGxhbnMgYmVmb3JlIGFwcHJvdmluZyBvciBibG9ja2luZyBhIG1lcmdlci4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnSWYgdHdvIGdpYW50IHN0cmVhbWluZyBwbGF0Zm9ybXMgaG9sZGluZyA4MiUgb2YgdGhlIG1hcmtldCB0cnkgdG8gbWVyZ2UsIGFudGl0cnVzdCBhZ2VuY2llcyBjYW4gYmxvY2sgdGhlIGRlYWxcdTIwMTR3aGlsZSBhcHByb3ZpbmcgYSBzbWFsbGVyIGNsZWFuLWVuZXJneSBwYXJ0bmVyc2hpcCB0aGF0IGxvd2VycyBjb3N0cy4nXG4gIH1cbn07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCBkZWxldGVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE1hcmtldFNsaWNlLFxuICBQZXJzaXN0ZWRTYXZlLFxuICBTZWN0b3JJZCxcbiAgU2VjdG9yUnVudGltZVN0YXRlXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgU0VDVE9SUywgTUVSR0VSX0NBU0VTIH0gZnJvbSAnLi9kYXRhL3NlY3RvcnMnO1xuaW1wb3J0IHsgQ09OQ0VQVFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9kYXRhL2NvbmNlcHRzJztcbmltcG9ydCB7IHNvdW5kIH0gZnJvbSAnLi9hdWRpbyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ21hcmtldF9tYXRyaXhfc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogUGVyc2lzdGVkU2F2ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY3VycmVudFNlY3RvcjogMSxcbiAgdW5sb2NrZWRTZWN0b3JzOiBbMV0sXG4gIGNsZWFyZWRTZWN0b3JzOiBbXSxcbiAgZnVuZHM6IDEwMDAsXG4gIHNjb3JlOiAwLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICB0dXRvcmlhbERvbmU6IGZhbHNlXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIEFkdmlzb3JTdGF0ZSB7XG4gIHRvbmU6ICdpbmZvJyB8ICdnb29kJyB8ICd3YXJuJyB8ICdiYWQnO1xuICB0aXRsZTogc3RyaW5nO1xuICB0ZXh0OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBNYXJrZXRTaW11bGF0aW9uIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIGhhc1NhdmVkUHJvZ3Jlc3MgPSBmYWxzZTtcblxuICBwdWJsaWMgY3VycmVudFNlY3RvcjogU2VjdG9ySWQgPSAxO1xuICBwdWJsaWMgdW5sb2NrZWRTZWN0b3JzOiBTZWN0b3JJZFtdID0gWzFdO1xuICBwdWJsaWMgY2xlYXJlZFNlY3RvcnM6IFNlY3RvcklkW10gPSBbXTtcbiAgcHVibGljIGZ1bmRzID0gMTAwMDtcbiAgcHVibGljIHNjb3JlID0gMDtcblxuICBwdWJsaWMgc2VlbkNvbmNlcHRzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcbiAgcHVibGljIHR1dG9yaWFsRG9uZSA9IGZhbHNlO1xuICBwdWJsaWMgdHV0b3JpYWxTdGVwOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGFjdGl2ZUNvbmNlcHRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBnbG9zc2FyeU9wZW4gPSBmYWxzZTtcbiAgcHVibGljIHNlY3RvckNsZWFyZWRNb2RhbDogU2VjdG9ySWQgfCBudWxsID0gbnVsbDtcblxuICBwdWJsaWMgbWFya2V0RnJlZXplUmVtYWluaW5nID0gMDtcbiAgcHVibGljIGFkdmlzb3I6IEFkdmlzb3JTdGF0ZSA9IHtcbiAgICB0b25lOiAnaW5mbycsXG4gICAgdGl0bGU6ICdQb2xpY3kgRGVzayBCcmllZmluZycsXG4gICAgdGV4dDogJ0NsaWNrIGFueSBjZWxsIGluIHRoZSAyXHUwMEQ3MiBwYXlvZmYgbWF0cml4IHRvIGFuYWx5emUgaG93IGZpcm1zIHJlYWN0LidcbiAgfTtcblxuICBwdWJsaWMgcnVudGltZTogUmVjb3JkPFNlY3RvcklkLCBTZWN0b3JSdW50aW1lU3RhdGU+O1xuICBwcml2YXRlIHN0b3BBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnJ1bnRpbWUgPSB0aGlzLmNyZWF0ZUluaXRpYWxSdW50aW1lKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxSdW50aW1lKCk6IFJlY29yZDxTZWN0b3JJZCwgU2VjdG9yUnVudGltZVN0YXRlPiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIDE6IHtcbiAgICAgICAgbXlzdGVyeVNvbHZlZDogdHJ1ZSxcbiAgICAgICAgbmFzaEZvdW5kOiBmYWxzZSxcbiAgICAgICAgc2VsZWN0ZWRDZWxsSWQ6IG51bGwsXG4gICAgICAgIGZhcm1lclRlc3RQcmljZTogNC4wLFxuICAgICAgICBjYXJ0ZWxUZXN0ZWQ6IGZhbHNlLFxuICAgICAgICBmYWlyUnVsaW5nSXNzdWVkOiBmYWxzZSxcbiAgICAgICAgd2F0ZXJQcmljZUNhcDogNy41LFxuICAgICAgICBwaXBlVXBncmFkZUdyYW50OiBmYWxzZSxcbiAgICAgICAgbWVyZ2VySW5kZXg6IDAsXG4gICAgICAgIGNoZWNrZWRJZHM6IFtdLFxuICAgICAgICByZXNvbHZlZE1lcmdlcnM6IFtdXG4gICAgICB9LFxuICAgICAgMjoge1xuICAgICAgICBteXN0ZXJ5U29sdmVkOiBmYWxzZSxcbiAgICAgICAgbmFzaEZvdW5kOiBmYWxzZSxcbiAgICAgICAgc2VsZWN0ZWRDZWxsSWQ6IG51bGwsXG4gICAgICAgIGZhcm1lclRlc3RQcmljZTogNC4wLFxuICAgICAgICBjYXJ0ZWxUZXN0ZWQ6IGZhbHNlLFxuICAgICAgICBmYWlyUnVsaW5nSXNzdWVkOiBmYWxzZSxcbiAgICAgICAgd2F0ZXJQcmljZUNhcDogNy41LFxuICAgICAgICBwaXBlVXBncmFkZUdyYW50OiBmYWxzZSxcbiAgICAgICAgbWVyZ2VySW5kZXg6IDAsXG4gICAgICAgIGNoZWNrZWRJZHM6IFtdLFxuICAgICAgICByZXNvbHZlZE1lcmdlcnM6IFtdXG4gICAgICB9LFxuICAgICAgMzoge1xuICAgICAgICBteXN0ZXJ5U29sdmVkOiB0cnVlLFxuICAgICAgICBuYXNoRm91bmQ6IGZhbHNlLFxuICAgICAgICBzZWxlY3RlZENlbGxJZDogbnVsbCxcbiAgICAgICAgZmFybWVyVGVzdFByaWNlOiA0LjAsXG4gICAgICAgIGNhcnRlbFRlc3RlZDogZmFsc2UsXG4gICAgICAgIGZhaXJSdWxpbmdJc3N1ZWQ6IGZhbHNlLFxuICAgICAgICB3YXRlclByaWNlQ2FwOiA3LjUsXG4gICAgICAgIHBpcGVVcGdyYWRlR3JhbnQ6IGZhbHNlLFxuICAgICAgICBtZXJnZXJJbmRleDogMCxcbiAgICAgICAgY2hlY2tlZElkczogW10sXG4gICAgICAgIHJlc29sdmVkTWVyZ2VyczogW11cbiAgICAgIH0sXG4gICAgICA0OiB7XG4gICAgICAgIG15c3RlcnlTb2x2ZWQ6IHRydWUsXG4gICAgICAgIG5hc2hGb3VuZDogZmFsc2UsXG4gICAgICAgIHNlbGVjdGVkQ2VsbElkOiBudWxsLFxuICAgICAgICBmYXJtZXJUZXN0UHJpY2U6IDQuMCxcbiAgICAgICAgY2FydGVsVGVzdGVkOiBmYWxzZSxcbiAgICAgICAgZmFpclJ1bGluZ0lzc3VlZDogZmFsc2UsXG4gICAgICAgIHdhdGVyUHJpY2VDYXA6IDcuNSxcbiAgICAgICAgcGlwZVVwZ3JhZGVHcmFudDogZmFsc2UsXG4gICAgICAgIG1lcmdlckluZGV4OiAwLFxuICAgICAgICBjaGVja2VkSWRzOiBbXSxcbiAgICAgICAgcmVzb2x2ZWRNZXJnZXJzOiBbXVxuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGVyc2lzdGVkU2F2ZSB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnICYmIEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkU2VjdG9ycykpIHtcbiAgICAgIHRoaXMuaGFzU2F2ZWRQcm9ncmVzcyA9IHJhdy5jbGVhcmVkU2VjdG9ycy5sZW5ndGggPiAwIHx8IHJhdy5zY29yZSA+IDA7XG4gICAgICBjb25zdCB2YWxpZFNlY3RvciA9IChuOiBudW1iZXIpOiBuIGlzIFNlY3RvcklkID0+IG4gPT09IDEgfHwgbiA9PT0gMiB8fCBuID09PSAzIHx8IG4gPT09IDQ7XG4gICAgICB0aGlzLmN1cnJlbnRTZWN0b3IgPSB2YWxpZFNlY3RvcihyYXcuY3VycmVudFNlY3RvcikgPyByYXcuY3VycmVudFNlY3RvciA6IDE7XG4gICAgICB0aGlzLnVubG9ja2VkU2VjdG9ycyA9IHJhdy51bmxvY2tlZFNlY3RvcnMuZmlsdGVyKHZhbGlkU2VjdG9yKTtcbiAgICAgIGlmICh0aGlzLnVubG9ja2VkU2VjdG9ycy5sZW5ndGggPT09IDApIHRoaXMudW5sb2NrZWRTZWN0b3JzID0gWzFdO1xuICAgICAgdGhpcy5jbGVhcmVkU2VjdG9ycyA9IEFycmF5LmlzQXJyYXkocmF3LmNsZWFyZWRTZWN0b3JzKVxuICAgICAgICA/IHJhdy5jbGVhcmVkU2VjdG9ycy5maWx0ZXIodmFsaWRTZWN0b3IpXG4gICAgICAgIDogW107XG4gICAgICB0aGlzLmZ1bmRzID0gTnVtYmVyLmlzRmluaXRlKHJhdy5mdW5kcykgPyBNYXRoLm1heCgwLCByYXcuZnVuZHMpIDogREVGQVVMVF9TQVZFLmZ1bmRzO1xuICAgICAgdGhpcy5zY29yZSA9IE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gTWF0aC5tYXgoMCwgcmF3LnNjb3JlKSA6IERFRkFVTFRfU0FWRS5zY29yZTtcbiAgICAgIHRoaXMuc2VlbkNvbmNlcHRzID0gbmV3IFNldChBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpID8gcmF3LnNlZW5Db25jZXB0cyA6IFtdKTtcbiAgICAgIHRoaXMudHV0b3JpYWxEb25lID0gQm9vbGVhbihyYXcudHV0b3JpYWxEb25lKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0b3BBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5idWlsZFNhdmUoKSwge1xuICAgICAga2V5OiBTQVZFX0tFWSxcbiAgICAgIGludGVydmFsTXM6IDEyMDAwXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlKCk6IFBlcnNpc3RlZFNhdmUge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgY3VycmVudFNlY3RvcjogdGhpcy5jdXJyZW50U2VjdG9yLFxuICAgICAgdW5sb2NrZWRTZWN0b3JzOiBbLi4udGhpcy51bmxvY2tlZFNlY3RvcnNdLFxuICAgICAgY2xlYXJlZFNlY3RvcnM6IFsuLi50aGlzLmNsZWFyZWRTZWN0b3JzXSxcbiAgICAgIGZ1bmRzOiB0aGlzLmZ1bmRzLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmZyb20odGhpcy5zZWVuQ29uY2VwdHMpLFxuICAgICAgdHV0b3JpYWxEb25lOiB0aGlzLnR1dG9yaWFsRG9uZVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3QoKTogdm9pZCB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuYnVpbGRTYXZlKCkpO1xuICB9XG5cbiAgc3RhcnROZXdHYW1lKGNvbnRpbnVlU2F2ZWQgPSBmYWxzZSk6IHZvaWQge1xuICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc291bmQucGxheSgnY2xpY2snKTtcblxuICAgIGlmICghY29udGludWVTYXZlZCkge1xuICAgICAgdGhpcy5jdXJyZW50U2VjdG9yID0gMTtcbiAgICAgIHRoaXMudW5sb2NrZWRTZWN0b3JzID0gWzFdO1xuICAgICAgdGhpcy5jbGVhcmVkU2VjdG9ycyA9IFtdO1xuICAgICAgdGhpcy5mdW5kcyA9IDEwMDA7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgICB0aGlzLnR1dG9yaWFsRG9uZSA9IGZhbHNlO1xuICAgICAgdGhpcy5ydW50aW1lID0gdGhpcy5jcmVhdGVJbml0aWFsUnVudGltZSgpO1xuICAgICAgdm9pZCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG4gICAgfVxuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5tYXJrZXRGcmVlemVSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5zZWN0b3JDbGVhcmVkTW9kYWwgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbnVsbDtcblxuICAgIGlmICghdGhpcy50dXRvcmlhbERvbmUpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBudWxsO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmVW5zZWVuKFNFQ1RPUlNbdGhpcy5jdXJyZW50U2VjdG9yXS5jb25jZXB0SWQpO1xuICAgIH1cblxuICAgIHRoaXMuc2V0RGVmYXVsdEFkdmlzb3IoKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgbmV4dFR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCArIDEgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwICs9IDE7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIGZpbmlzaFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHNvdW5kLnBsYXkoJ3Bhc3MnKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IG51bGw7XG4gICAgdGhpcy50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIHRoaXMucGVyc2lzdCgpO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZlVuc2VlbihTRUNUT1JTW3RoaXMuY3VycmVudFNlY3Rvcl0uY29uY2VwdElkKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgdHJpZ2dlckNvbmNlcHRJZlVuc2Vlbihjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghQ09OQ0VQVFNbY29uY2VwdElkXSB8fCB0aGlzLnNlZW5Db25jZXB0cy5oYXMoY29uY2VwdElkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChjb25jZXB0SWQpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gY29uY2VwdElkO1xuICAgIHNvdW5kLnBsYXkoJ3BvcHVwJyk7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIGRpc21pc3NNb2RhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgIT09IG51bGwpIHtcbiAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdElkICE9PSBudWxsKSB7XG4gICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0SWQgPSBudWxsO1xuICAgICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuZ2xvc3NhcnlPcGVuKSB7XG4gICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNlY3RvckNsZWFyZWRNb2RhbCAhPT0gbnVsbCkge1xuICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIGNvbnN0IGNsZWFyZWQgPSB0aGlzLnNlY3RvckNsZWFyZWRNb2RhbDtcbiAgICAgIHRoaXMuc2VjdG9yQ2xlYXJlZE1vZGFsID0gbnVsbDtcbiAgICAgIGlmIChjbGVhcmVkIDwgNCkge1xuICAgICAgICB0aGlzLnNlbGVjdFNlY3RvcigoY2xlYXJlZCArIDEpIGFzIFNlY3RvcklkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5nbG9zc2FyeU9wZW4gPSAhdGhpcy5nbG9zc2FyeU9wZW47XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHNlbGVjdFNlY3RvcihpZDogU2VjdG9ySWQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWRTZWN0b3JzLmluY2x1ZGVzKGlkKSkgcmV0dXJuO1xuICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5jdXJyZW50U2VjdG9yID0gaWQ7XG4gICAgdGhpcy5zZWN0b3JDbGVhcmVkTW9kYWwgPSBudWxsO1xuICAgIHRoaXMuc2V0RGVmYXVsdEFkdmlzb3IoKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZVbnNlZW4oU0VDVE9SU1tpZF0uY29uY2VwdElkKTtcbiAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXREZWZhdWx0QWR2aXNvcigpOiB2b2lkIHtcbiAgICBjb25zdCBzZWMgPSBTRUNUT1JTW3RoaXMuY3VycmVudFNlY3Rvcl07XG4gICAgdGhpcy5hZHZpc29yID0ge1xuICAgICAgdG9uZTogJ2luZm8nLFxuICAgICAgdGl0bGU6IGAke3NlYy50aXRsZX0gQnJpZWZpbmdgLFxuICAgICAgdGV4dDogYFJlYWNoIENvbnN1bWVyIFN1cnBsdXMgXHUyMjY1ICR7c2VjLnRhcmdldFN1cnBsdXN9JSBhbmQgUiZEIFx1MjI2NSAke3NlYy50YXJnZXRSZH0lIHRvIGNsZWFyIHRoaXMgc2VjdG9yLmBcbiAgICB9O1xuICB9XG5cbiAgaXNGcm96ZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFya2V0RnJlZXplUmVtYWluaW5nID4gMDtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMubWFya2V0RnJlZXplUmVtYWluaW5nID4gMCkge1xuICAgICAgdGhpcy5tYXJrZXRGcmVlemVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLm1hcmtldEZyZWV6ZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgIGlmICh0aGlzLm1hcmtldEZyZWV6ZVJlbWFpbmluZyA9PT0gMCkge1xuICAgICAgICB0aGlzLmFkdmlzb3IgPSB7XG4gICAgICAgICAgdG9uZTogJ2luZm8nLFxuICAgICAgICAgIHRpdGxlOiAnTWFya2V0IEZyZWV6ZSBMaWZ0ZWQnLFxuICAgICAgICAgIHRleHQ6ICdUcmFkaW5nIGhhcyByZXN1bWVkLiBSZXZpZXcgdGhlIEFudGl0cnVzdCBDaGVja2xpc3QgY2FyZWZ1bGx5IGJlZm9yZSBydWxpbmchJ1xuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KCd0aWNrJyk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBNYXRyaXggJiBQb2xpY3kgQWN0aW9ucyAtLS0tLS0tLS0tXG5cbiAgc2VsZWN0TWF0cml4Q2VsbChjZWxsSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzRnJvemVuKCkgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHNlYyA9IFNFQ1RPUlNbdGhpcy5jdXJyZW50U2VjdG9yXTtcbiAgICBjb25zdCBydCA9IHRoaXMucnVudGltZVt0aGlzLmN1cnJlbnRTZWN0b3JdO1xuICAgIGNvbnN0IGNlbGwgPSBzZWMuY2VsbHMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2VsbElkKTtcbiAgICBpZiAoIWNlbGwpIHJldHVybjtcblxuICAgIGlmIChjZWxsLmlzTXlzdGVyeSAmJiAhcnQubXlzdGVyeVNvbHZlZCkge1xuICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuYWR2aXNvciA9IHtcbiAgICAgICAgdG9uZTogJ3dhcm4nLFxuICAgICAgICB0aXRsZTogJ0ZpbGwgTWlzc2luZyBDZWxsIEZpcnN0JyxcbiAgICAgICAgdGV4dDogJ1VzZSB0aGUgYnV0dG9ucyBiZWxvdyB0aGUgbWF0cml4IHRvIGNhbGN1bGF0ZSB0aGUgbWlzc2luZyBwYXlvZmYgYmVmb3JlIGxvY2tpbmcgaW4gdGhpcyBjZWxsLidcbiAgICAgIH07XG4gICAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHJ0LnNlbGVjdGVkQ2VsbElkID0gY2VsbElkO1xuXG4gICAgaWYgKGNlbGwuaXNOYXNoKSB7XG4gICAgICBpZiAoIXJ0Lm5hc2hGb3VuZCkge1xuICAgICAgICBydC5uYXNoRm91bmQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEyMDtcbiAgICAgICAgc291bmQucGxheSgnbmFzaCcpO1xuICAgICAgICB0aGlzLmVtaXQoJ2J1cnN0JywgJyMyMmM1NWUnKTtcbiAgICAgICAgaWYgKHRoaXMuY3VycmVudFNlY3RvciA9PT0gMikge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZlVuc2VlbignbmFzaF9lcXVpbGlicml1bScpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgfVxuICAgICAgdGhpcy5hZHZpc29yID0ge1xuICAgICAgICB0b25lOiAnZ29vZCcsXG4gICAgICAgIHRpdGxlOiAnTmFzaCBFcXVpbGlicml1bSBDb25maXJtZWQhJyxcbiAgICAgICAgdGV4dDogY2VsbC5hZHZpc29ySGludFxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuYWR2aXNvciA9IHtcbiAgICAgICAgdG9uZTogY2VsbC5wYXlvZmZBIDw9IDAgPyAnd2FybicgOiAnaW5mbycsXG4gICAgICAgIHRpdGxlOiAnT3V0Y29tZSBJbnNwZWN0ZWQnLFxuICAgICAgICB0ZXh0OiBjZWxsLmFkdmlzb3JIaW50XG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tTZWN0b3JDbGVhcmVkKCk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIGFuc3dlck15c3Rlcnkob3B0aW9uSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzRnJvemVuKCkgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHNlYyA9IFNFQ1RPUlNbdGhpcy5jdXJyZW50U2VjdG9yXTtcbiAgICBjb25zdCBydCA9IHRoaXMucnVudGltZVt0aGlzLmN1cnJlbnRTZWN0b3JdO1xuICAgIGNvbnN0IG9wdCA9IHNlYy5teXN0ZXJ5T3B0aW9ucz8uW29wdGlvbkluZGV4XTtcbiAgICBpZiAoIW9wdCB8fCBydC5teXN0ZXJ5U29sdmVkKSByZXR1cm47XG5cbiAgICBpZiAob3B0LmNvcnJlY3QpIHtcbiAgICAgIHJ0Lm15c3RlcnlTb2x2ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICBzb3VuZC5wbGF5KCdwYXNzJyk7XG4gICAgICB0aGlzLmVtaXQoJ2J1cnN0JywgJyMzOGJkZjgnKTtcbiAgICAgIHRoaXMuYWR2aXNvciA9IHtcbiAgICAgICAgdG9uZTogJ2dvb2QnLFxuICAgICAgICB0aXRsZTogJ1BheW9mZiBNYXRyaXggQ29tcGxldGVkIScsXG4gICAgICAgIHRleHQ6IG9wdC5mZWVkYmFja1xuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQucGxheSgnZmFpbCcpO1xuICAgICAgdGhpcy5hZHZpc29yID0ge1xuICAgICAgICB0b25lOiAnd2FybicsXG4gICAgICAgIHRpdGxlOiAnQ2hlY2sgdGhlIEluY2VudGl2ZSBBZ2FpbicsXG4gICAgICAgIHRleHQ6IG9wdC5mZWVkYmFja1xuICAgICAgfTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIC8vIFNlY3RvciAxOiBGYXJtZXIgcHJpY2UgdGVzdCBzbGlkZXJcbiAgc2V0RmFybWVyVGVzdFByaWNlKHByaWNlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0Zyb3plbigpIHx8IHRoaXMuY3VycmVudFNlY3RvciAhPT0gMSkgcmV0dXJuO1xuICAgIGNvbnN0IHJ0ID0gdGhpcy5ydW50aW1lWzFdO1xuICAgIHJ0LmZhcm1lclRlc3RQcmljZSA9IE1hdGgucm91bmQocHJpY2UgKiAxMCkgLyAxMDtcbiAgICBzb3VuZC5wbGF5KCdzbGlkZXInKTtcblxuICAgIGlmIChydC5mYXJtZXJUZXN0UHJpY2UgPiA0LjIpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZlVuc2VlbignbWFyZ2luYWxfY29zdCcpO1xuICAgICAgdGhpcy5hZHZpc29yID0ge1xuICAgICAgICB0b25lOiAnd2FybicsXG4gICAgICAgIHRpdGxlOiBgUHJpY2UgSGlrZSBUZXN0ICgkJHtydC5mYXJtZXJUZXN0UHJpY2UudG9GaXhlZCgyKX0pYCxcbiAgICAgICAgdGV4dDogJ1Nob3BwZXJzIGltbWVkaWF0ZWx5IHdhbGsgdG8gcml2YWwgc3RhbGxzIHNlbGxpbmcgYXBwbGVzIGF0ICQ0LjAwISBXYXRjaCBWYWxsZXkgRmFybVx1MjAxOXMgbWFya2V0IHNoYXJlIHNocmluayBpbiB0aGUgcGllIGNoYXJ0LidcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWR2aXNvciA9IHtcbiAgICAgICAgdG9uZTogJ2dvb2QnLFxuICAgICAgICB0aXRsZTogYENvbXBldGl0aXZlIFByaWNlICgkJHtydC5mYXJtZXJUZXN0UHJpY2UudG9GaXhlZCgyKX0pYCxcbiAgICAgICAgdGV4dDogJ1ByaWNpbmcgbmVhciB0aGUgJDMuNTAgbWFyZ2luYWwgY29zdCBrZWVwcyBWYWxsZXkgRmFybSBidXN0bGluZyBhbmQgQ29uc3VtZXIgU3VycGx1cyBoaWdoISdcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja1NlY3RvckNsZWFyZWQoKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgLy8gU2VjdG9yIDI6IENhcnRlbCBzaW11bGF0b3IgJiBGYWlyLUNvbXBldGl0aW9uIHJ1bGluZ1xuICB0ZXN0Q2FydGVsRGVhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0Zyb3plbigpIHx8IHRoaXMuY3VycmVudFNlY3RvciAhPT0gMikgcmV0dXJuO1xuICAgIGNvbnN0IHJ0ID0gdGhpcy5ydW50aW1lWzJdO1xuICAgIHJ0LmNhcnRlbFRlc3RlZCA9IHRydWU7XG4gICAgcnQuc2VsZWN0ZWRDZWxsSWQgPSAnMC0wJztcbiAgICBzb3VuZC5wbGF5KCdmYWlsJyk7XG4gICAgdGhpcy5hZHZpc29yID0ge1xuICAgICAgdG9uZTogJ3dhcm4nLFxuICAgICAgdGl0bGU6ICdDYXJ0ZWwgSW5zdGFiaWxpdHkhJyxcbiAgICAgIHRleHQ6ICdCb3RoIGJyYW5kcyB0cmllZCBmaXhpbmcgcHJpY2VzIGF0ICQzLCBjcnVzaGluZyBDb25zdW1lciBTdXJwbHVzXHUyMDE0YW5kIGVhY2ggcml2YWwgaXMgaW1tZWRpYXRlbHkgdGVtcHRlZCB0byB1bmRlcmN1dCBmb3IgJDExME0hJ1xuICAgIH07XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIGlzc3VlRmFpckNvbXBldGl0aW9uUnVsaW5nKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzRnJvemVuKCkgfHwgdGhpcy5jdXJyZW50U2VjdG9yICE9PSAyKSByZXR1cm47XG4gICAgY29uc3QgcnQgPSB0aGlzLnJ1bnRpbWVbMl07XG4gICAgaWYgKCFydC5uYXNoRm91bmQpIHtcbiAgICAgIHNvdW5kLnBsYXkoJ2ZhaWwnKTtcbiAgICAgIHRoaXMuYWR2aXNvciA9IHtcbiAgICAgICAgdG9uZTogJ3dhcm4nLFxuICAgICAgICB0aXRsZTogJ0xvY2F0ZSBOYXNoIEVxdWlsaWJyaXVtIEZpcnN0JyxcbiAgICAgICAgdGV4dDogJ0NvbXBsZXRlIHRoZSBtaXNzaW5nIHBheW9mZiBhbmQgY2xpY2sgdGhlIE5hc2ggRXF1aWxpYnJpdW0gY2VsbCAoVW5kZXJjdXQsIFVuZGVyY3V0KSBiZWZvcmUgaXNzdWluZyB5b3VyIGNvbXBldGl0aW9uIHJ1bGluZy4nXG4gICAgICB9O1xuICAgICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgcnQuZmFpclJ1bGluZ0lzc3VlZCA9IHRydWU7XG4gICAgdGhpcy5zY29yZSArPSAxMjA7XG4gICAgc291bmQucGxheSgncGFzcycpO1xuICAgIHRoaXMuZW1pdCgnYnVyc3QnLCAnIzIyYzU1ZScpO1xuICAgIHRoaXMuYWR2aXNvciA9IHtcbiAgICAgIHRvbmU6ICdnb29kJyxcbiAgICAgIHRpdGxlOiAnQW50aS1DYXJ0ZWwgUnVsaW5nIEVuZm9yY2VkIScsXG4gICAgICB0ZXh0OiAnU2VjcmV0IHByaWNlLWZpeGluZyBpcyBiYW5uZWQuIEZpenpDbyBhbmQgUG9wU3RhciBjb21wZXRlIG9uIHByaWNlIGFuZCBuZXcgZmxhdm9ycywgbGlmdGluZyBib3RoIENvbnN1bWVyIFN1cnBsdXMgYW5kIFImRCEnXG4gICAgfTtcbiAgICB0aGlzLmNoZWNrU2VjdG9yQ2xlYXJlZCgpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICAvLyBTZWN0b3IgMzogUHVibGljIFV0aWxpdHkgUHJpY2UgQ2FwICYgUGlwZSBVcGdyYWRlIEdyYW50XG4gIHNldFdhdGVyUHJpY2VDYXAoY2FwOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0Zyb3plbigpIHx8IHRoaXMuY3VycmVudFNlY3RvciAhPT0gMykgcmV0dXJuO1xuICAgIGNvbnN0IHJ0ID0gdGhpcy5ydW50aW1lWzNdO1xuICAgIHJ0LndhdGVyUHJpY2VDYXAgPSBNYXRoLnJvdW5kKGNhcCAqIDIpIC8gMjtcbiAgICBzb3VuZC5wbGF5KCdzbGlkZXInKTtcblxuICAgIGlmIChydC53YXRlclByaWNlQ2FwIDwgMy41KSB7XG4gICAgICB0aGlzLmFkdmlzb3IgPSB7XG4gICAgICAgIHRvbmU6ICd3YXJuJyxcbiAgICAgICAgdGl0bGU6IGBQcmljZSBDYXAgVG9vIExvdyAoJCR7cnQud2F0ZXJQcmljZUNhcC50b0ZpeGVkKDIpfSlgLFxuICAgICAgICB0ZXh0OiAnRmFtaWxpZXMgbG92ZSBjaGVhcCB3YXRlciwgYnV0IE1ldHJvIFdhdGVyIGNhbm5vdCBhZmZvcmQgdG8gcmVwYWlyIGFnaW5nIHBpcGVzXHUyMDE0UiZEICYgbWFpbnRlbmFuY2UgZHJvcCEnXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAocnQud2F0ZXJQcmljZUNhcCA+IDUuNSkge1xuICAgICAgdGhpcy5hZHZpc29yID0ge1xuICAgICAgICB0b25lOiAnd2FybicsXG4gICAgICAgIHRpdGxlOiBgUHJpY2UgQ2FwIFRvbyBIaWdoICgkJHtydC53YXRlclByaWNlQ2FwLnRvRml4ZWQoMil9KWAsXG4gICAgICAgIHRleHQ6ICdNb25vcG9seSBtYXJrdXAhIE1ldHJvIFdhdGVyIGVhcm5zIGJpZyBwcm9maXRzLCBidXQgaG91c2Vob2xkIHdhdGVyIGJpbGxzIGh1cnQgQ29uc3VtZXIgU3VycGx1cy4nXG4gICAgICB9O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFkdmlzb3IgPSB7XG4gICAgICAgIHRvbmU6ICdnb29kJyxcbiAgICAgICAgdGl0bGU6IGBGYWlyIFB1YmxpYyBSYXRlICgkJHtydC53YXRlclByaWNlQ2FwLnRvRml4ZWQoMil9KWAsXG4gICAgICAgIHRleHQ6ICdCYWxhbmNlZCByZWd1bGF0aW9uISBXYXRlciBiaWxscyBzdGF5IGFmZm9yZGFibGUgd2hpbGUgTWV0cm8gV2F0ZXIgZnVuZHMgY2xlYW4tcGlwZSBtYWludGVuYW5jZS4nXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tTZWN0b3JDbGVhcmVkKCk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHRvZ2dsZVBpcGVVcGdyYWRlR3JhbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNGcm96ZW4oKSB8fCB0aGlzLmN1cnJlbnRTZWN0b3IgIT09IDMpIHJldHVybjtcbiAgICBjb25zdCBydCA9IHRoaXMucnVudGltZVszXTtcbiAgICBydC5waXBlVXBncmFkZUdyYW50ID0gIXJ0LnBpcGVVcGdyYWRlR3JhbnQ7XG4gICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLmFkdmlzb3IgPSB7XG4gICAgICB0b25lOiBydC5waXBlVXBncmFkZUdyYW50ID8gJ2dvb2QnIDogJ2luZm8nLFxuICAgICAgdGl0bGU6IHJ0LnBpcGVVcGdyYWRlR3JhbnQgPyAnU21hcnQtU2Vuc29yIFBpcGUgR3JhbnQgQWN0aXZlJyA6ICdQaXBlIEdyYW50IFBhdXNlZCcsXG4gICAgICB0ZXh0OiBydC5waXBlVXBncmFkZUdyYW50XG4gICAgICAgID8gJ1RhcmdldGluZyBhIHNtYWxsIGlubm92YXRpb24gYm9udXMgcmV3YXJkcyBNZXRybyBXYXRlciBmb3IgY3V0dGluZyBsZWFrcyAoKzE0JSBSJkQpLidcbiAgICAgICAgOiAnUmVseWluZyBzb2xlbHkgb24gcmF0ZSByZXZlbnVlIGZvciBwaXBlIHVwZ3JhZGVzLidcbiAgICB9O1xuICAgIHRoaXMuY2hlY2tTZWN0b3JDbGVhcmVkKCk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIC8vIFNlY3RvciA0OiBBbnRpdHJ1c3QgTWVyZ2VyIFJldmlld1xuICB0b2dnbGVDaGVja2xpc3RJdGVtKGNoZWNrSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzRnJvemVuKCkgfHwgdGhpcy5jdXJyZW50U2VjdG9yICE9PSA0KSByZXR1cm47XG4gICAgY29uc3QgcnQgPSB0aGlzLnJ1bnRpbWVbNF07XG4gICAgY29uc3QgaWR4ID0gcnQuY2hlY2tlZElkcy5pbmRleE9mKGNoZWNrSWQpO1xuICAgIGlmIChpZHggPj0gMCkge1xuICAgICAgcnQuY2hlY2tlZElkcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcnQuY2hlY2tlZElkcy5wdXNoKGNoZWNrSWQpO1xuICAgIH1cbiAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBzdWJtaXRNZXJnZXJEZWNpc2lvbihkZWNpc2lvbjogJ2Jsb2NrJyB8ICdhcHByb3ZlJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzRnJvemVuKCkgfHwgdGhpcy5jdXJyZW50U2VjdG9yICE9PSA0KSByZXR1cm47XG4gICAgY29uc3QgcnQgPSB0aGlzLnJ1bnRpbWVbNF07XG4gICAgY29uc3QgbUNhc2UgPSBNRVJHRVJfQ0FTRVNbcnQubWVyZ2VySW5kZXhdO1xuICAgIGlmICghbUNhc2UgfHwgcnQucmVzb2x2ZWRNZXJnZXJzLmluY2x1ZGVzKG1DYXNlLmlkKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgYWxsQ2hlY2tlZCA9IG1DYXNlLmNoZWNrbGlzdC5ldmVyeSgoYykgPT4gcnQuY2hlY2tlZElkcy5pbmNsdWRlcyhjLmlkKSk7XG4gICAgaWYgKCFhbGxDaGVja2VkKSB7XG4gICAgICBzb3VuZC5wbGF5KCdmYWlsJyk7XG4gICAgICB0aGlzLmFkdmlzb3IgPSB7XG4gICAgICAgIHRvbmU6ICd3YXJuJyxcbiAgICAgICAgdGl0bGU6ICdDb21wbGV0ZSB0aGUgQW50aXRydXN0IENoZWNrbGlzdCcsXG4gICAgICAgIHRleHQ6ICdJbnNwZWN0IGFsbCAzIEFudGl0cnVzdCBDaGVja2xpc3QgZmFjdG9ycyAoTWFya2V0IFNoYXJlLCBDb25zdW1lciBTdXJwbHVzLCBSJkQpIGJlZm9yZSBpc3N1aW5nIGEgYmluZGluZyBydWxpbmcuJ1xuICAgICAgfTtcbiAgICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGRlY2lzaW9uID09PSBtQ2FzZS5jb3JyZWN0RGVjaXNpb24pIHtcbiAgICAgIHJ0LnJlc29sdmVkTWVyZ2Vycy5wdXNoKG1DYXNlLmlkKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjAwO1xuICAgICAgc291bmQucGxheSgncGFzcycpO1xuICAgICAgdGhpcy5lbWl0KCdidXJzdCcsICcjMjJjNTVlJyk7XG4gICAgICB0aGlzLmFkdmlzb3IgPSB7XG4gICAgICAgIHRvbmU6ICdnb29kJyxcbiAgICAgICAgdGl0bGU6ICdBbnRpdHJ1c3QgUnVsaW5nIFVwaGVsZCEnLFxuICAgICAgICB0ZXh0OiBtQ2FzZS5wYXNzRmVlZGJhY2tcbiAgICAgIH07XG4gICAgICBpZiAocnQubWVyZ2VySW5kZXggKyAxIDwgTUVSR0VSX0NBU0VTLmxlbmd0aCkge1xuICAgICAgICBydC5tZXJnZXJJbmRleCArPSAxO1xuICAgICAgICBydC5jaGVja2VkSWRzID0gW107XG4gICAgICB9XG4gICAgICB0aGlzLmNoZWNrU2VjdG9yQ2xlYXJlZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQZW5hbHR5OiBsb3NlIGFjY3VtdWxhdGVkIGZ1bmRzICsgdGVtcG9yYXJ5IG1hcmtldCBmcmVlemUgY29vbGRvd25cbiAgICAgIHRoaXMuZnVuZHMgPSBNYXRoLm1heCgwLCB0aGlzLmZ1bmRzIC0gMzAwKTtcbiAgICAgIHRoaXMubWFya2V0RnJlZXplUmVtYWluaW5nID0gNS4wO1xuICAgICAgc291bmQucGxheSgnZmFpbCcpO1xuICAgICAgdGhpcy5hZHZpc29yID0ge1xuICAgICAgICB0b25lOiAnYmFkJyxcbiAgICAgICAgdGl0bGU6ICdBbnRpdHJ1c3QgUmV2aWV3IEZhaWxlZCEgKC0kMzAwTSknLFxuICAgICAgICB0ZXh0OiBtQ2FzZS5mYWlsRmVlZGJhY2tcbiAgICAgIH07XG5cbiAgICAgIGlmICh0aGlzLmZ1bmRzIDw9IDApIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgfVxuICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gQ29tcHV0ZWQgTWV0cmljcyAtLS0tLS0tLS0tXG5cbiAgZ2V0TWV0cmljcygpOiB7IHN1cnBsdXM6IG51bWJlcjsgcmQ6IG51bWJlcjsgc2xpY2VzOiBNYXJrZXRTbGljZVtdOyBoaGk6IG51bWJlciB9IHtcbiAgICBjb25zdCBzZWMgPSBTRUNUT1JTW3RoaXMuY3VycmVudFNlY3Rvcl07XG4gICAgY29uc3QgcnQgPSB0aGlzLnJ1bnRpbWVbdGhpcy5jdXJyZW50U2VjdG9yXTtcbiAgICBsZXQgc3VycGx1cyA9IHNlYy5iYXNlU3VycGx1cztcbiAgICBsZXQgcmQgPSBzZWMuYmFzZVJkO1xuICAgIGxldCBzbGljZXM6IE1hcmtldFNsaWNlW10gPSBzZWMuYmFzZVNsaWNlcy5tYXAoKHMpID0+ICh7IC4uLnMgfSkpO1xuXG4gICAgY29uc3Qgc2VsZWN0ZWRDZWxsID0gc2VjLmNlbGxzLmZpbmQoKGMpID0+IGMuaWQgPT09IHJ0LnNlbGVjdGVkQ2VsbElkKTtcbiAgICBpZiAoc2VsZWN0ZWRDZWxsKSB7XG4gICAgICBzdXJwbHVzICs9IHNlbGVjdGVkQ2VsbC5zdXJwbHVzRGVsdGE7XG4gICAgICByZCArPSBzZWxlY3RlZENlbGwucmREZWx0YTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jdXJyZW50U2VjdG9yID09PSAxKSB7XG4gICAgICBpZiAocnQuZmFybWVyVGVzdFByaWNlIDw9IDQuMSkge1xuICAgICAgICBzdXJwbHVzICs9IDQ7XG4gICAgICAgIHJkICs9IDQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBvdmVyID0gcnQuZmFybWVyVGVzdFByaWNlIC0gNC4wO1xuICAgICAgICBjb25zdCB2YWxsZXlTaGFyZSA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoMTUgLSBvdmVyICogNykpO1xuICAgICAgICBjb25zdCBkaWZmID0gMTUgLSB2YWxsZXlTaGFyZTtcbiAgICAgICAgc2xpY2VzWzBdLnNoYXJlID0gdmFsbGV5U2hhcmU7XG4gICAgICAgIHNsaWNlc1s0XS5zaGFyZSArPSBkaWZmO1xuICAgICAgICBzdXJwbHVzIC09IE1hdGgucm91bmQob3ZlciAqIDQpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5jdXJyZW50U2VjdG9yID09PSAyKSB7XG4gICAgICBpZiAocnQuc2VsZWN0ZWRDZWxsSWQgPT09ICcwLTEnKSB7XG4gICAgICAgIHNsaWNlcyA9IFtcbiAgICAgICAgICB7IG5hbWU6ICdGaXp6Q28nLCBzaGFyZTogMTUsIGNvbG9yOiAnIzM4YmRmOCcgfSxcbiAgICAgICAgICB7IG5hbWU6ICdQb3BTdGFyJywgc2hhcmU6IDgwLCBjb2xvcjogJyNmNTllMGInIH0sXG4gICAgICAgICAgeyBuYW1lOiAnQ3JhZnQgU29kYXMnLCBzaGFyZTogNSwgY29sb3I6ICcjMjJjNTVlJyB9XG4gICAgICAgIF07XG4gICAgICB9IGVsc2UgaWYgKHJ0LnNlbGVjdGVkQ2VsbElkID09PSAnMS0wJykge1xuICAgICAgICBzbGljZXMgPSBbXG4gICAgICAgICAgeyBuYW1lOiAnRml6ekNvJywgc2hhcmU6IDgwLCBjb2xvcjogJyMzOGJkZjgnIH0sXG4gICAgICAgICAgeyBuYW1lOiAnUG9wU3RhcicsIHNoYXJlOiAxNSwgY29sb3I6ICcjZjU5ZTBiJyB9LFxuICAgICAgICAgIHsgbmFtZTogJ0NyYWZ0IFNvZGFzJywgc2hhcmU6IDUsIGNvbG9yOiAnIzIyYzU1ZScgfVxuICAgICAgICBdO1xuICAgICAgfVxuICAgICAgaWYgKHJ0LmZhaXJSdWxpbmdJc3N1ZWQpIHtcbiAgICAgICAgc3VycGx1cyArPSAxNDtcbiAgICAgICAgcmQgKz0gMTA7XG4gICAgICAgIHNsaWNlcyA9IFtcbiAgICAgICAgICB7IG5hbWU6ICdGaXp6Q28nLCBzaGFyZTogNDIsIGNvbG9yOiAnIzM4YmRmOCcgfSxcbiAgICAgICAgICB7IG5hbWU6ICdQb3BTdGFyJywgc2hhcmU6IDQyLCBjb2xvcjogJyNmNTllMGInIH0sXG4gICAgICAgICAgeyBuYW1lOiAnQ3JhZnQgU29kYXMnLCBzaGFyZTogMTYsIGNvbG9yOiAnIzIyYzU1ZScgfVxuICAgICAgICBdO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5jdXJyZW50U2VjdG9yID09PSAzKSB7XG4gICAgICAvLyBXYXRlciBwcmljZSBjYXAgZnJvbSAkMi4wIHRvICQ5LjA7IHN3ZWV0IHNwb3QgJDQuMC0kNS4wXG4gICAgICBzdXJwbHVzID0gTWF0aC5yb3VuZCgxMDUgLSAocnQud2F0ZXJQcmljZUNhcCAtIDIuMCkgKiAxMSkgKyAocnQubmFzaEZvdW5kID8gNiA6IDApO1xuICAgICAgcmQgPSBNYXRoLnJvdW5kKDMyICsgKHJ0LndhdGVyUHJpY2VDYXAgLSAyLjApICogMTIpICsgKHJ0LnBpcGVVcGdyYWRlR3JhbnQgPyAxNCA6IDApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jdXJyZW50U2VjdG9yID09PSA0KSB7XG4gICAgICBjb25zdCBtQ2FzZSA9IE1FUkdFUl9DQVNFU1tydC5tZXJnZXJJbmRleF07XG4gICAgICBpZiAobUNhc2UpIHtcbiAgICAgICAgY29uc3QgcHJldmlld01lcmdlZCA9IHJ0LmNoZWNrZWRJZHMubGVuZ3RoID4gMCAmJiAhcnQucmVzb2x2ZWRNZXJnZXJzLmluY2x1ZGVzKG1DYXNlLmlkKTtcbiAgICAgICAgc2xpY2VzID0gKHByZXZpZXdNZXJnZWQgPyBtQ2FzZS5hZnRlclNsaWNlcyA6IG1DYXNlLmJlZm9yZVNsaWNlcykubWFwKChzKSA9PiAoeyAuLi5zIH0pKTtcbiAgICAgIH1cbiAgICAgIGZvciAoY29uc3Qgc29sdmVkSWQgb2YgcnQucmVzb2x2ZWRNZXJnZXJzKSB7XG4gICAgICAgIGNvbnN0IG1jID0gTUVSR0VSX0NBU0VTLmZpbmQoKGMpID0+IGMuaWQgPT09IHNvbHZlZElkKTtcbiAgICAgICAgaWYgKG1jKSB7XG4gICAgICAgICAgc3VycGx1cyArPSBtYy5zdXJwbHVzR2FpbjtcbiAgICAgICAgICByZCArPSBtYy5yZEdhaW47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBzdXJwbHVzID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBzdXJwbHVzKSk7XG4gICAgcmQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHJkKSk7XG5cbiAgICAvLyBIZXJmaW5kYWhsLUhpcnNjaG1hbiBJbmRleCAoMCAtIDEwLDAwMCksIGRpdmlkaW5nIGdyb3VwZWQgc21hbGwtZmlybSBzbGljZXMgYWNyb3NzIHRoZWlyIGNvdW50XG4gICAgY29uc3QgaGhpID0gTWF0aC5yb3VuZChcbiAgICAgIHNsaWNlcy5yZWR1Y2UoKHN1bSwgcykgPT4ge1xuICAgICAgICBjb25zdCBjb3VudCA9IHMuYWdncmVnYXRlQ291bnQgJiYgcy5hZ2dyZWdhdGVDb3VudCA+IDEgPyBzLmFnZ3JlZ2F0ZUNvdW50IDogMTtcbiAgICAgICAgY29uc3QgcGVyRmlybSA9IHMuc2hhcmUgLyBjb3VudDtcbiAgICAgICAgcmV0dXJuIHN1bSArIGNvdW50ICogcGVyRmlybSAqIHBlckZpcm07XG4gICAgICB9LCAwKVxuICAgICk7XG4gICAgcmV0dXJuIHsgc3VycGx1cywgcmQsIHNsaWNlcywgaGhpIH07XG4gIH1cblxuICBwcml2YXRlIGNoZWNrU2VjdG9yQ2xlYXJlZCgpOiB2b2lkIHtcbiAgICBjb25zdCBpZCA9IHRoaXMuY3VycmVudFNlY3RvcjtcbiAgICBpZiAodGhpcy5jbGVhcmVkU2VjdG9ycy5pbmNsdWRlcyhpZCkpIHJldHVybjtcblxuICAgIGNvbnN0IHNlYyA9IFNFQ1RPUlNbaWRdO1xuICAgIGNvbnN0IHJ0ID0gdGhpcy5ydW50aW1lW2lkXTtcbiAgICBjb25zdCB7IHN1cnBsdXMsIHJkIH0gPSB0aGlzLmdldE1ldHJpY3MoKTtcblxuICAgIGNvbnN0IG1lZXRzR29hbHMgPSBzdXJwbHVzID49IHNlYy50YXJnZXRTdXJwbHVzICYmIHJkID49IHNlYy50YXJnZXRSZCAmJiBydC5uYXNoRm91bmQ7XG4gICAgY29uc3QgZXh0cmFNZXQgPVxuICAgICAgaWQgPT09IDQgPyBydC5yZXNvbHZlZE1lcmdlcnMubGVuZ3RoID09PSBNRVJHRVJfQ0FTRVMubGVuZ3RoIDogdHJ1ZTtcblxuICAgIGlmIChtZWV0c0dvYWxzICYmIGV4dHJhTWV0KSB7XG4gICAgICB0aGlzLmNsZWFyZWRTZWN0b3JzLnB1c2goaWQpO1xuICAgICAgdGhpcy5mdW5kcyArPSBzZWMucmV3YXJkRnVuZHM7XG4gICAgICB0aGlzLnNjb3JlICs9IHNlYy5yZXdhcmRTY29yZTtcblxuICAgICAgaWYgKGlkIDwgNCkge1xuICAgICAgICBjb25zdCBuZXh0SWQgPSAoaWQgKyAxKSBhcyBTZWN0b3JJZDtcbiAgICAgICAgaWYgKCF0aGlzLnVubG9ja2VkU2VjdG9ycy5pbmNsdWRlcyhuZXh0SWQpKSB7XG4gICAgICAgICAgdGhpcy51bmxvY2tlZFNlY3RvcnMucHVzaChuZXh0SWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc2VjdG9yQ2xlYXJlZE1vZGFsID0gaWQ7XG4gICAgICBzb3VuZC5wbGF5KCd1bmxvY2snKTtcbiAgICAgIHRoaXMuZW1pdCgnYnVyc3QnLCAnIzIyYzU1ZScpO1xuICAgICAgdGhpcy5lbWl0KCdidXJzdCcsICcjMzhiZGY4Jyk7XG4gICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICB9XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2VjID0gU0VDVE9SU1t0aGlzLmN1cnJlbnRTZWN0b3JdO1xuICAgIGNvbnN0IHsgc3VycGx1cywgcmQgfSA9IHRoaXMuZ2V0TWV0cmljcygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBmdW5kczogdGhpcy5mdW5kcyxcbiAgICAgIGN1cnJlbnRTZWN0b3I6IHRoaXMuY3VycmVudFNlY3RvcixcbiAgICAgIHVubG9ja2VkU2VjdG9yczogWy4uLnRoaXMudW5sb2NrZWRTZWN0b3JzXSxcbiAgICAgIGNsZWFyZWRTZWN0b3JzOiBbLi4udGhpcy5jbGVhcmVkU2VjdG9yc10sXG4gICAgICBzdXJwbHVzLFxuICAgICAgcmQsXG4gICAgICB0YXJnZXRTdXJwbHVzOiBzZWMudGFyZ2V0U3VycGx1cyxcbiAgICAgIHRhcmdldFJkOiBzZWMudGFyZ2V0UmQsXG4gICAgICBtYXJrZXRGcmVlemVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy5tYXJrZXRGcmVlemVSZW1haW5pbmcgKiAxMCkgLyAxMCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBhY3RpdmVDb25jZXB0SWQ6IHRoaXMuYWN0aXZlQ29uY2VwdElkLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHNlY3RvcjogdGhpcy5jdXJyZW50U2VjdG9yLFxuICAgICAgICBmdW5kczogdGhpcy5mdW5kcyxcbiAgICAgICAgY2xlYXJlZENvdW50OiB0aGlzLmNsZWFyZWRTZWN0b3JzLmxlbmd0aFxuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0b3BBdXRvU2F2ZSkge1xuICAgICAgdGhpcy5zdG9wQXV0b1NhdmUoKTtcbiAgICAgIHRoaXMuc3RvcEF1dG9TYXZlID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBNYXJrZXRTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBCb2FyZFJlbmRlcmVyIH0gZnJvbSAnLi4vY2FudmFzL2JvYXJkUmVuZGVyZXInO1xuaW1wb3J0IHsgU0VDVE9SUywgTUVSR0VSX0NBU0VTIH0gZnJvbSAnLi4vZGF0YS9zZWN0b3JzJztcbmltcG9ydCB7IENPTkNFUFRTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvY29uY2VwdHMnO1xuaW1wb3J0IHsgU2VjdG9ySWQgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2ltOiBNYXJrZXRTaW11bGF0aW9uO1xuICBwcml2YXRlIHJlbmRlcmVyOiBCb2FyZFJlbmRlcmVyO1xuXG4gIHByaXZhdGUgYXBwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXBwJykhO1xuICBwcml2YXRlIHNlY3Rvck5hdkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlY3Rvci1uYXYnKSE7XG4gIHByaXZhdGUgZnVuZHNWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmdW5kcy12YWwnKSE7XG4gIHByaXZhdGUgaHVkRnVuZHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZnVuZHMnKSE7XG4gIHByaXZhdGUgc2NvcmVWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS12YWwnKSE7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGZyZWV6ZUJhbm5lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZyZWV6ZS1iYW5uZXInKSE7XG4gIHByaXZhdGUgZnJlZXplVGltZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcmVlemUtdGltZXInKSE7XG5cbiAgcHJpdmF0ZSBzdHJhdGVneVBhbmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RyYXRlZ3ktcGFuZWwnKSE7XG4gIHByaXZhdGUgcGllTGVnZW5kRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGllLWxlZ2VuZCcpITtcbiAgcHJpdmF0ZSBoaGlCYWRnZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hoaS1iYWRnZScpITtcbiAgcHJpdmF0ZSBzZWN0b3JTdGF0dXNUYWdFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWN0b3Itc3RhdHVzLXRhZycpITtcblxuICBwcml2YXRlIHN1cnBsdXNWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdXJwbHVzLXZhbCcpITtcbiAgcHJpdmF0ZSBzdXJwbHVzVGFyZ2V0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VycGx1cy10YXJnZXQnKSE7XG4gIHByaXZhdGUgc3VycGx1c0ZpbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdXJwbHVzLWZpbGwnKSE7XG4gIHByaXZhdGUgc3VycGx1c01hcmtlckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1cnBsdXMtbWFya2VyJykhO1xuXG4gIHByaXZhdGUgcmRWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZC12YWwnKSE7XG4gIHByaXZhdGUgcmRUYXJnZXRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZC10YXJnZXQnKSE7XG4gIHByaXZhdGUgcmRGaWxsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmQtZmlsbCcpITtcbiAgcHJpdmF0ZSByZE1hcmtlckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JkLW1hcmtlcicpITtcblxuICBwcml2YXRlIGFkdmlzb3JDYXJkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWR2aXNvci1jYXJkJykhO1xuICBwcml2YXRlIGFkdmlzb3JUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Fkdmlzb3ItdGl0bGUnKSE7XG4gIHByaXZhdGUgYWR2aXNvclRleHRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhZHZpc29yLXRleHQnKSE7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxPdmVybGF5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBtb2RhbENhcmRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jYXJkJykhO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogTWFya2V0U2ltdWxhdGlvbiwgcmVuZGVyZXI6IEJvYXJkUmVuZGVyZXIpIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLnJlbmRlcmVyID0gcmVuZGVyZXI7XG5cbiAgICB0aGlzLmJpbmRTdGF0aWNDb250cm9scygpO1xuXG4gICAgdGhpcy5zaW0ub24oJ2NoYW5nZScsICgpID0+IHRoaXMucmVuZGVyQWxsKCkpO1xuICAgIHRoaXMuc2ltLm9uKCd0aWNrJywgKCkgPT4gdGhpcy5yZW5kZXJGcmVlemVCYW5uZXIoKSk7XG4gICAgdGhpcy5zaW0ub24oJ2J1cnN0JywgKGNvbG9yOiBzdHJpbmcpID0+IHRoaXMucmVuZGVyZXIuc3Bhd25CdXJzdChjb2xvciwgMzApKTtcblxuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNDb250cm9scygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uc3RhcnROZXdHYW1lKGZhbHNlKSk7XG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnN0YXJ0TmV3R2FtZSh0cnVlKSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0udG9nZ2xlR2xvc3NhcnkoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBzb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZShmYWxzZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyZWV6ZUJhbm5lcigpOiB2b2lkIHtcbiAgICBjb25zdCBmcm96ZW4gPSB0aGlzLnNpbS5pc0Zyb3plbigpO1xuICAgIHRoaXMuZnJlZXplQmFubmVyRWwuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIGZyb3plbik7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRGcmVlemVBY3RpdmUoZnJvemVuKTtcbiAgICBpZiAoZnJvemVuKSB7XG4gICAgICB0aGlzLmZyZWV6ZVRpbWVyRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5tYXJrZXRGcmVlemVSZW1haW5pbmcudG9GaXhlZCgxKX1zYDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyQWxsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHNvdW5kLmlzTXV0ZWQoKSA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuXG4gICAgLy8gVGl0bGUgb3ZlcmxheSB2aXNpYmlsaXR5XG4gICAgY29uc3QgaXNUaXRsZSA9IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheUVsLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBpc1RpdGxlKTtcbiAgICB0aGlzLmJ0bkNvbnRpbnVlLnN0eWxlLmRpc3BsYXkgPSB0aGlzLnNpbS5oYXNTYXZlZFByb2dyZXNzID8gJ2lubGluZS1mbGV4JyA6ICdub25lJztcblxuICAgIC8vIEhVRCBTdGF0c1xuICAgIHRoaXMuZnVuZHNWYWxFbC50ZXh0Q29udGVudCA9IGAkJHt0aGlzLnNpbS5mdW5kcy50b0xvY2FsZVN0cmluZygpfU1gO1xuICAgIHRoaXMuaHVkRnVuZHNFbC5jbGFzc0xpc3QudG9nZ2xlKCdsb3cnLCB0aGlzLnNpbS5mdW5kcyA8PSAzMDApO1xuICAgIHRoaXMuc2NvcmVWYWxFbC50ZXh0Q29udGVudCA9IHRoaXMuc2ltLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG5cbiAgICB0aGlzLnJlbmRlclNlY3Rvck5hdigpO1xuICAgIHRoaXMucmVuZGVyRnJlZXplQmFubmVyKCk7XG4gICAgdGhpcy5yZW5kZXJTdHJhdGVneVBhbmVsKCk7XG4gICAgdGhpcy5yZW5kZXJUZWxlbWV0cnkoKTtcbiAgICBjb25zdCBtb2RhbFZpc2libGUgPSB0aGlzLnJlbmRlck1vZGFsKCk7XG4gICAgdGhpcy5hcHBFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4tYmVoaW5kLW1vZGFsJywgaXNUaXRsZSB8fCBtb2RhbFZpc2libGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTZWN0b3JOYXYoKTogdm9pZCB7XG4gICAgY29uc3QgaWRzOiBTZWN0b3JJZFtdID0gWzEsIDIsIDMsIDRdO1xuICAgIHRoaXMuc2VjdG9yTmF2RWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIGlkcykge1xuICAgICAgY29uc3Qgc2VjID0gU0VDVE9SU1tpZF07XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2ltLnVubG9ja2VkU2VjdG9ycy5pbmNsdWRlcyhpZCk7XG4gICAgICBjb25zdCBjbGVhcmVkID0gdGhpcy5zaW0uY2xlYXJlZFNlY3RvcnMuaW5jbHVkZXMoaWQpO1xuICAgICAgY29uc3QgYWN0aXZlID0gdGhpcy5zaW0uY3VycmVudFNlY3RvciA9PT0gaWQ7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgc2VjdG9yLXBpbGwke2FjdGl2ZSA/ICcgYWN0aXZlJyA6ICcnfSR7Y2xlYXJlZCA/ICcgY2xlYXJlZCcgOiAnJ31gO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgY29uc3QgcHJlZml4ID0gY2xlYXJlZCA/ICdcdTI3MTMgJyA6IHVubG9ja2VkID8gJycgOiAnXHVEODNEXHVERDEyICc7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBgJHtwcmVmaXh9JHtzZWMuc2hvcnROYW1lfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZWxlY3RTZWN0b3IoaWQpKTtcbiAgICAgIHRoaXMuc2VjdG9yTmF2RWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0cmF0ZWd5UGFuZWwoKTogdm9pZCB7XG4gICAgY29uc3QgaWQgPSB0aGlzLnNpbS5jdXJyZW50U2VjdG9yO1xuICAgIGNvbnN0IHNlYyA9IFNFQ1RPUlNbaWRdO1xuICAgIGNvbnN0IHJ0ID0gdGhpcy5zaW0ucnVudGltZVtpZF07XG4gICAgY29uc3QgZnJvemVuID0gdGhpcy5zaW0uaXNGcm96ZW4oKTtcblxuICAgIHRoaXMuc3RyYXRlZ3lQYW5lbEVsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgLy8gSW5saW5lIEludGVyYWN0aXZlIFR1dG9yaWFsIFdpemFyZCAobm9uLWJsb2NraW5nLCBzaXRzIGNsZWFubHkgYWJvdmUgdGhlIGxpdmUgbWF0cml4ISlcbiAgICBpZiAodGhpcy5zaW0udHV0b3JpYWxTdGVwICE9PSBudWxsICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy5zaW0udHV0b3JpYWxTdGVwXTtcbiAgICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMTtcbiAgICAgIGNvbnN0IGRvdHMgPSBUVVRPUklBTF9TVEVQUy5tYXAoXG4gICAgICAgIChfLCBpKSA9PiBgPHNwYW4gY2xhc3M9XCJzdGVwLWRvdCR7aSA9PT0gdGhpcy5zaW0udHV0b3JpYWxTdGVwID8gJyBhY3RpdmUnIDogJyd9XCI+PC9zcGFuPmBcbiAgICAgICkuam9pbignJyk7XG4gICAgICBjb25zdCBkb2NrID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkb2NrLmNsYXNzTmFtZSA9ICd0dXRvcmlhbC1kb2NrJztcbiAgICAgIGRvY2suaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtZG9jay1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0dXRvcmlhbC1kb2NrLXRpdGxlXCI+JHtzdGVwLmtpY2tlcn06ICR7c3RlcC50aXRsZX08L3NwYW4+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0ZXAtZG90c1wiPiR7ZG90c308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1kb2NrLWJvZHlcIj4ke3N0ZXAuYm9keX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInR1dG9yaWFsLWRvY2stZm9vdFwiPlxuICAgICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEycHg7IGNvbG9yOiNmZGU2OGE7XCI+VGlwOiAke3N0ZXAudGlwfTwvc3Bhbj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnRuLXJvd1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0blwiIGlkPVwibS1za2lwLXR1dFwiIHR5cGU9XCJidXR0b25cIiBzdHlsZT1cIm1pbi1oZWlnaHQ6MzRweDsgcGFkZGluZzo0cHggMTBweDsgZm9udC1zaXplOjEycHg7XCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIGlkPVwibS1uZXh0LXR1dFwiIHR5cGU9XCJidXR0b25cIiBzdHlsZT1cIm1pbi1oZWlnaHQ6MzRweDsgcGFkZGluZzo0cHggMTJweDsgZm9udC1zaXplOjEycHg7XCI+JHtpc0xhc3QgPyAnR290IEl0JyA6ICdOZXh0J308L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5zdHJhdGVneVBhbmVsRWwuYXBwZW5kQ2hpbGQoZG9jayk7XG4gICAgICBkb2NrLnF1ZXJ5U2VsZWN0b3IoJyNtLXNraXAtdHV0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uZmluaXNoVHV0b3JpYWwoKSk7XG4gICAgICBkb2NrLnF1ZXJ5U2VsZWN0b3IoJyNtLW5leHQtdHV0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0ubmV4dFR1dG9yaWFsU3RlcCgpKTtcbiAgICB9XG5cbiAgICAvLyBIZWFkZXJcbiAgICBjb25zdCBoZWFkZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBoZWFkZXIuY2xhc3NOYW1lID0gJ3NlY3Rvci1oZWFkZXInO1xuICAgIGhlYWRlci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdG9yLXRhZ1wiPlNlY3RvciAke3NlYy5pZH0gb2YgNDwvZGl2PlxuICAgICAgICA8aDIgY2xhc3M9XCJzZWN0b3ItdGl0bGVcIj4ke3NlYy50aXRsZX08L2gyPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdG9yLXN1YlwiPiR7c2VjLnN1YnRpdGxlfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ29hbC1waWxsXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZy1zdXJwbHVzXCI+U3VycGx1cyBcdTIyNjUgJHtzZWMudGFyZ2V0U3VycGx1c30lPC9zcGFuPlxuICAgICAgICA8c3Bhbj4mYnVsbDs8L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZy1yZFwiPlImYW1wO0QgXHUyMjY1ICR7c2VjLnRhcmdldFJkfSU8L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMuc3RyYXRlZ3lQYW5lbEVsLmFwcGVuZENoaWxkKGhlYWRlcik7XG5cbiAgICAvLyAyeDIgUGF5b2ZmIE1hdHJpeFxuICAgIGNvbnN0IG1hdHJpeFdyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBtYXRyaXhXcmFwLmNsYXNzTmFtZSA9ICdtYXRyaXgtd3JhcCc7XG5cbiAgICBjb25zdCBtYXRMYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIG1hdExhYmVsLmNsYXNzTmFtZSA9ICdzZWN0aW9uLWxhYmVsJztcbiAgICBtYXRMYWJlbC5pbm5lckhUTUwgPSBgXG4gICAgICA8c3Bhbj4yXHUwMEQ3MiBQYXlvZmYgTWF0cml4OiAke3NlYy5maXJtQU5hbWV9IHZzLiAke3NlYy5maXJtQk5hbWV9PC9zcGFuPlxuICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjoke3J0Lm5hc2hGb3VuZCA/ICd2YXIoLS1ncmVlbiknIDogJ3ZhcigtLWFtYmVyKSd9XCI+JHtydC5uYXNoRm91bmQgPyAnXHUyNzEzIE5hc2ggRm91bmQnIDogJ1NlbGVjdCBOYXNoIENlbGwnfTwvc3Bhbj5cbiAgICBgO1xuICAgIG1hdHJpeFdyYXAuYXBwZW5kQ2hpbGQobWF0TGFiZWwpO1xuXG4gICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGdyaWQuY2xhc3NOYW1lID0gJ21hdHJpeC1ncmlkJztcblxuICAgIC8vIENvcm5lclxuICAgIGNvbnN0IGNvcm5lciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGNvcm5lci5jbGFzc05hbWUgPSAnbWF0cml4LWNvcm5lcic7XG4gICAgY29ybmVyLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImEtbGJsXCI+JHtzZWMuZmlybUFOYW1lfSBcdTIxOTM8L3NwYW4+PHNwYW4gY2xhc3M9XCJiLWxibFwiPiR7c2VjLmZpcm1CTmFtZX0gXHUyMTkyPC9zcGFuPmA7XG4gICAgZ3JpZC5hcHBlbmRDaGlsZChjb3JuZXIpO1xuXG4gICAgLy8gQ29sdW1uIGhlYWRlcnNcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IDI7IGMrKykge1xuICAgICAgY29uc3QgY2ggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNoLmNsYXNzTmFtZSA9ICdtYXRyaXgtaGRyIGNvbCc7XG4gICAgICBjaC5pbm5lckhUTUwgPSBgJHtzZWMuY29sSGVhZGVyc1tjXX08c21hbGw+JHtzZWMuY29sU3Vic1tjXX08L3NtYWxsPmA7XG4gICAgICBncmlkLmFwcGVuZENoaWxkKGNoKTtcbiAgICB9XG5cbiAgICAvLyBSb3dzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCAyOyByKyspIHtcbiAgICAgIGNvbnN0IHJoID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByaC5jbGFzc05hbWUgPSAnbWF0cml4LWhkciByb3cnO1xuICAgICAgcmguaW5uZXJIVE1MID0gYCR7c2VjLnJvd0hlYWRlcnNbcl19PHNtYWxsPiR7c2VjLnJvd1N1YnNbcl19PC9zbWFsbD5gO1xuICAgICAgZ3JpZC5hcHBlbmRDaGlsZChyaCk7XG5cbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgMjsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSBzZWMuY2VsbHMuZmluZCgoeCkgPT4geC5yb3cgPT09IHIgJiYgeC5jb2wgPT09IGMpITtcbiAgICAgICAgY29uc3QgaXNNeXN0ZXJ5SGlkZGVuID0gQm9vbGVhbihjZWxsLmlzTXlzdGVyeSAmJiAhcnQubXlzdGVyeVNvbHZlZCk7XG4gICAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBydC5zZWxlY3RlZENlbGxJZCA9PT0gY2VsbC5pZDtcbiAgICAgICAgY29uc3QgaXNOYXNoRm91bmQgPSBjZWxsLmlzTmFzaCAmJiBydC5uYXNoRm91bmQ7XG5cbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IGZyb3plbjtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9IGBtYXRyaXgtY2VsbCR7aXNTZWxlY3RlZCA/ICcgc2VsZWN0ZWQnIDogJyd9JHtpc05hc2hGb3VuZCA/ICcgbmFzaC1mb3VuZCcgOiAnJ30ke2lzTXlzdGVyeUhpZGRlbiA/ICcgbXlzdGVyeScgOiAnJ31gO1xuXG4gICAgICAgIGlmIChpc015c3RlcnlIaWRkZW4pIHtcbiAgICAgICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBheW9mZi1wYWlyXCI+PHNwYW4gY2xhc3M9XCJwYXlvZmYtYVwiPj88L3NwYW4+PHNwYW4gY2xhc3M9XCJwYXlvZmYtc2VwXCI+Lzwvc3Bhbj48c3BhbiBjbGFzcz1cInBheW9mZi1iXCI+Pzwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjZWxsLW5vdGVcIj5GaWxsIG1pc3NpbmcgcGF5b2ZmIGJlbG93PC9kaXY+XG4gICAgICAgICAgYDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICAgICAgJHtpc05hc2hGb3VuZCA/ICc8c3BhbiBjbGFzcz1cIm5hc2gtYmFkZ2VcIj5OQVNIPC9zcGFuPicgOiAnJ31cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYXlvZmYtcGFpclwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBheW9mZi1hXCI+JHtjZWxsLmxhYmVsQX08L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGF5b2ZmLXNlcFwiPi88L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGF5b2ZmLWJcIj4ke2NlbGwubGFiZWxCfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNlbGwtbm90ZVwiPiR7Y2VsbC5ub3RlfTwvZGl2PlxuICAgICAgICAgIGA7XG4gICAgICAgIH1cblxuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZWxlY3RNYXRyaXhDZWxsKGNlbGwuaWQpKTtcbiAgICAgICAgZ3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfVxuICAgIH1cblxuICAgIG1hdHJpeFdyYXAuYXBwZW5kQ2hpbGQoZ3JpZCk7XG4gICAgdGhpcy5zdHJhdGVneVBhbmVsRWwuYXBwZW5kQ2hpbGQobWF0cml4V3JhcCk7XG5cbiAgICAvLyBNeXN0ZXJ5IFB1enpsZSBCb3ggKFNlY3RvciAyKVxuICAgIGlmIChzZWMubXlzdGVyeU9wdGlvbnMgJiYgIXJ0Lm15c3RlcnlTb2x2ZWQpIHtcbiAgICAgIGNvbnN0IHBCb3ggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHBCb3guY2xhc3NOYW1lID0gJ3B1enpsZS1ib3gnO1xuICAgICAgcEJveC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0aW9uLWxhYmVsXCI+PHNwYW4gc3R5bGU9XCJjb2xvcjp2YXIoLS1hbWJlcilcIj5JbnRlcmFjdGl2ZSBNYXRyaXggUHV6emxlPC9zcGFuPjxzcGFuPlN0ZXAgMTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInB1enpsZS1wcm9tcHRcIj4ke3NlYy5teXN0ZXJ5UHJvbXB0fTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdidG4tcm93JztcbiAgICAgIHNlYy5teXN0ZXJ5T3B0aW9ucy5mb3JFYWNoKChvcHQsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGIudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBiLmNsYXNzTmFtZSA9ICdidG4nO1xuICAgICAgICBiLmRpc2FibGVkID0gZnJvemVuO1xuICAgICAgICBiLnRleHRDb250ZW50ID0gb3B0LmxhYmVsO1xuICAgICAgICBiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uYW5zd2VyTXlzdGVyeShpZHgpKTtcbiAgICAgICAgcm93LmFwcGVuZENoaWxkKGIpO1xuICAgICAgfSk7XG4gICAgICBwQm94LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgICB0aGlzLnN0cmF0ZWd5UGFuZWxFbC5hcHBlbmRDaGlsZChwQm94KTtcbiAgICB9XG5cbiAgICAvLyBTZWN0b3Itc3BlY2lmaWMgUmVhbC1Xb3JsZCBQb2xpY3kgVG9vbHNcbiAgICB0aGlzLmFwcGVuZFNlY3RvclBvbGljeVRvb2xzKGlkLCBmcm96ZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBlbmRTZWN0b3JQb2xpY3lUb29scyhpZDogU2VjdG9ySWQsIGZyb3plbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHJ0ID0gdGhpcy5zaW0ucnVudGltZVtpZF07XG4gICAgY29uc3QgYm94ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgYm94LmNsYXNzTmFtZSA9ICdwb2xpY3ktYm94JztcblxuICAgIGlmIChpZCA9PT0gMSkge1xuICAgICAgYm94LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24tbGFiZWxcIj48c3Bhbj5Qb2xpY3kgTGFiIFx1MjAyMiBQcmljZS1UYWtlciBFeHBlcmltZW50PC9zcGFuPjxzcGFuPk1hcmdpbmFsIENvc3Q6ICQzLjUwPC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXJvd1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItaGVhZFwiPlxuICAgICAgICAgICAgPHNwYW4+VGVzdCBWYWxsZXkgRmFybSdzIEFwcGxlIFByaWNlPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItdmFsXCI+JCR7cnQuZmFybWVyVGVzdFByaWNlLnRvRml4ZWQoMil9IC8gYmFza2V0PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBzbGlkZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdpbnB1dCcpO1xuICAgICAgc2xpZGVyLnR5cGUgPSAncmFuZ2UnO1xuICAgICAgc2xpZGVyLm1pbiA9ICczLjYnO1xuICAgICAgc2xpZGVyLm1heCA9ICc2LjAnO1xuICAgICAgc2xpZGVyLnN0ZXAgPSAnMC4yJztcbiAgICAgIHNsaWRlci52YWx1ZSA9IFN0cmluZyhydC5mYXJtZXJUZXN0UHJpY2UpO1xuICAgICAgc2xpZGVyLmRpc2FibGVkID0gZnJvemVuO1xuICAgICAgc2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4gdGhpcy5zaW0uc2V0RmFybWVyVGVzdFByaWNlKHBhcnNlRmxvYXQoc2xpZGVyLnZhbHVlKSkpO1xuICAgICAgYm94LnF1ZXJ5U2VsZWN0b3IoJy5zbGlkZXItcm93JykhLmFwcGVuZENoaWxkKHNsaWRlcik7XG5cbiAgICAgIGNvbnN0IG5vdGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG5vdGUuY2xhc3NOYW1lID0gJ2NlbGwtbm90ZSc7XG4gICAgICBub3RlLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RyeSBzbGlkaW5nIGFib3ZlICQ0LjAwIHRvIHNlZSBzaG9wcGVycyBmbGVlIHRvIG5laWdoYm9yaW5nIGZhcm1zXHUyMDE0dGhlbiBjbGljayB0aGUgQ29tcGV0aXRpdmUgRXF1aWxpYnJpdW0gY2VsbCBpbiB0aGUgbWF0cml4IHRvIGNsZWFyIFNlY3RvciAxISc7XG4gICAgICBib3guYXBwZW5kQ2hpbGQobm90ZSk7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gMikge1xuICAgICAgYm94LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24tbGFiZWxcIj48c3Bhbj5Qb2xpY3kgVG9vbCBcdTIwMjIgQ2FydGVsICZhbXA7IFByaWNlLVdhciBEZXNrPC9zcGFuPjxzcGFuPkR1b3BvbHkgT3ZlcnNpZ2h0PC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicHV6emxlLXByb21wdFwiPlRlc3QgYSBzZWNyZXQgQ2FydGVsIGFncmVlbWVudCB0byBzZWUgd2h5IGl0IGNvbGxhcHNlcywgdGhlbiBlbmZvcmNlIGEgRmFpci1Db21wZXRpdGlvbiBSdWxpbmcgYWZ0ZXIgbG9jYXRpbmcgdGhlIE5hc2ggRXF1aWxpYnJpdW0uPC9kaXY+XG4gICAgICBgO1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ2J0bi1yb3cnO1xuXG4gICAgICBjb25zdCBiQ2FydGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBiQ2FydGVsLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJDYXJ0ZWwuY2xhc3NOYW1lID0gJ2J0biBidG4tYW1iZXInO1xuICAgICAgYkNhcnRlbC5kaXNhYmxlZCA9IGZyb3plbjtcbiAgICAgIGJDYXJ0ZWwudGV4dENvbnRlbnQgPSAnVGVzdCAkMyBDYXJ0ZWwgRGVhbCc7XG4gICAgICBiQ2FydGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0udGVzdENhcnRlbERlYWwoKSk7XG5cbiAgICAgIGNvbnN0IGJSdWxpbmcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJSdWxpbmcudHlwZSA9ICdidXR0b24nO1xuICAgICAgYlJ1bGluZy5jbGFzc05hbWUgPSAnYnRuIGJ0bi1zdWNjZXNzJztcbiAgICAgIGJSdWxpbmcuZGlzYWJsZWQgPSBmcm96ZW4gfHwgcnQuZmFpclJ1bGluZ0lzc3VlZDtcbiAgICAgIGJSdWxpbmcudGV4dENvbnRlbnQgPSBydC5mYWlyUnVsaW5nSXNzdWVkID8gJ1x1MjcxMyBGYWlyLUNvbXBldGl0aW9uIFJ1bGluZyBBY3RpdmUnIDogJ0VuZm9yY2UgQW50aS1DYXJ0ZWwgUnVsaW5nJztcbiAgICAgIGJSdWxpbmcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5pc3N1ZUZhaXJDb21wZXRpdGlvblJ1bGluZygpKTtcblxuICAgICAgcm93LmFwcGVuZChiQ2FydGVsLCBiUnVsaW5nKTtcbiAgICAgIGJveC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09IDMpIHtcbiAgICAgIGJveC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0aW9uLWxhYmVsXCI+PHNwYW4+UHVibGljIFV0aWxpdHkgVG9vbCBcdTIwMjIgUHJpY2UtQ2FwIFNsaWRlcjwvc3Bhbj48c3Bhbj5OYXR1cmFsIE1vbm9wb2x5IE92ZXJzaWdodDwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1yb3dcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuPlJlZ3VsYXRlZCBXYXRlciBSYXRlIENhcDwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbFwiPiQke3J0LndhdGVyUHJpY2VDYXAudG9GaXhlZCgyKX0gLyAxLDAwMCBnYWw8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNvbnN0IHNsaWRlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2lucHV0Jyk7XG4gICAgICBzbGlkZXIudHlwZSA9ICdyYW5nZSc7XG4gICAgICBzbGlkZXIubWluID0gJzIuMCc7XG4gICAgICBzbGlkZXIubWF4ID0gJzkuMCc7XG4gICAgICBzbGlkZXIuc3RlcCA9ICcwLjUnO1xuICAgICAgc2xpZGVyLnZhbHVlID0gU3RyaW5nKHJ0LndhdGVyUHJpY2VDYXApO1xuICAgICAgc2xpZGVyLmRpc2FibGVkID0gZnJvemVuO1xuICAgICAgc2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4gdGhpcy5zaW0uc2V0V2F0ZXJQcmljZUNhcChwYXJzZUZsb2F0KHNsaWRlci52YWx1ZSkpKTtcbiAgICAgIGJveC5xdWVyeVNlbGVjdG9yKCcuc2xpZGVyLXJvdycpIS5hcHBlbmRDaGlsZChzbGlkZXIpO1xuXG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnYnRuLXJvdyc7XG4gICAgICBjb25zdCBncmFudEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgZ3JhbnRCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgZ3JhbnRCdG4uY2xhc3NOYW1lID0gcnQucGlwZVVwZ3JhZGVHcmFudCA/ICdidG4gYnRuLXN1Y2Nlc3MnIDogJ2J0biBidG4tcHJpbWFyeSc7XG4gICAgICBncmFudEJ0bi5kaXNhYmxlZCA9IGZyb3plbjtcbiAgICAgIGdyYW50QnRuLnRleHRDb250ZW50ID0gcnQucGlwZVVwZ3JhZGVHcmFudCA/ICdcdTI3MTMgU21hcnQtUGlwZSBSJkQgR3JhbnQgQWN0aXZlICgrMTQlIFImRCknIDogJ0VuYWJsZSBTbWFydC1QaXBlIFImRCBHcmFudCc7XG4gICAgICBncmFudEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnRvZ2dsZVBpcGVVcGdyYWRlR3JhbnQoKSk7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQoZ3JhbnRCdG4pO1xuICAgICAgYm94LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gNCkge1xuICAgICAgY29uc3QgbUNhc2UgPSBNRVJHRVJfQ0FTRVNbcnQubWVyZ2VySW5kZXhdO1xuICAgICAgY29uc3QgYWxsUmVzb2x2ZWQgPSBydC5yZXNvbHZlZE1lcmdlcnMubGVuZ3RoID09PSBNRVJHRVJfQ0FTRVMubGVuZ3RoO1xuXG4gICAgICBpZiAoYWxsUmVzb2x2ZWQpIHtcbiAgICAgICAgYm94LmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdGlvbi1sYWJlbFwiPjxzcGFuIHN0eWxlPVwiY29sb3I6dmFyKC0tZ3JlZW4pXCI+QWxsIE1lcmdlciBSZXZpZXdzIENvbXBsZXRlITwvc3Bhbj48c3Bhbj4yIC8gMiBSZXNvbHZlZDwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicHV6emxlLXByb21wdFwiPkdyZWF0IHdvcmshIE1ha2Ugc3VyZSB5b3UgaGF2ZSBhbHNvIGNsaWNrZWQgdGhlIEZhaXIgQ29tcGV0aXRpb24gTmFzaCBFcXVpbGlicml1bSBjZWxsIGluIHRoZSBtYXRyaXggYWJvdmUgdG8gZmluYWxpemUgU2VjdG9yIDQuPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9IGVsc2UgaWYgKG1DYXNlKSB7XG4gICAgICAgIGJveC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24tbGFiZWxcIj48c3Bhbj5BbnRpdHJ1c3QgTWVyZ2VyIFJldmlldyBDaGVja2xpc3Q8L3NwYW4+PHNwYW4+JHtydC5yZXNvbHZlZE1lcmdlcnMubGVuZ3RofSAvICR7TUVSR0VSX0NBU0VTLmxlbmd0aH0gQ2FzZXMgQ2xlYXJlZDwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC13ZWlnaHQ6NzAwOyBjb2xvcjp2YXIoLS1jeWFuKTsgZm9udC1zaXplOjE1cHg7XCI+JHttQ2FzZS50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicHV6emxlLXByb21wdFwiPiR7bUNhc2UuZmlybXN9LiAke21DYXNlLnN1bW1hcnl9PC9kaXY+XG4gICAgICAgIGA7XG5cbiAgICAgICAgY29uc3QgbGlzdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBsaXN0LmNsYXNzTmFtZSA9ICdjaGVja2xpc3QnO1xuICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgbUNhc2UuY2hlY2tsaXN0KSB7XG4gICAgICAgICAgY29uc3QgY2hlY2tlZCA9IHJ0LmNoZWNrZWRJZHMuaW5jbHVkZXMoaXRlbS5pZCk7XG4gICAgICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgICBlbC5jbGFzc05hbWUgPSBgY2hlY2staXRlbSR7Y2hlY2tlZCA/ICcgY2hlY2tlZCcgOiAnJ31gO1xuICAgICAgICAgIGVsLmlubmVySFRNTCA9IGBcbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2hlY2stYm94XCI+JHtjaGVja2VkID8gJ1x1MjcxMycgOiAnJ308L3NwYW4+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC13ZWlnaHQ6NzAwO1wiPiR7aXRlbS5sYWJlbH08L2Rpdj5cbiAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICBjaGVja2VkXG4gICAgICAgICAgICAgICAgICA/IGA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7IGNvbG9yOiR7aXRlbS5pc1Jpc2sgPyAnI2ZjYTVhNScgOiAnIzg2ZWZhYyd9O1wiPiR7aXRlbS5maW5kaW5nfTwvZGl2PmBcbiAgICAgICAgICAgICAgICAgIDogYDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTJweDsgY29sb3I6dmFyKC0tdGV4dC1tdXRlZCk7XCI+VGFwIHRvIHJ1biBlY29ub21pYyBhdWRpdDwvZGl2PmBcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYDtcbiAgICAgICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnRvZ2dsZUNoZWNrbGlzdEl0ZW0oaXRlbS5pZCkpO1xuICAgICAgICAgIGxpc3QuYXBwZW5kQ2hpbGQoZWwpO1xuICAgICAgICB9XG4gICAgICAgIGJveC5hcHBlbmRDaGlsZChsaXN0KTtcblxuICAgICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgcm93LmNsYXNzTmFtZSA9ICdidG4tcm93JztcblxuICAgICAgICBjb25zdCBiQmxvY2sgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYkJsb2NrLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYkJsb2NrLmNsYXNzTmFtZSA9ICdidG4gYnRuLWRhbmdlcic7XG4gICAgICAgIGJCbG9jay5kaXNhYmxlZCA9IGZyb3plbjtcbiAgICAgICAgYkJsb2NrLnRleHRDb250ZW50ID0gJ0Jsb2NrIE1lcmdlcic7XG4gICAgICAgIGJCbG9jay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnN1Ym1pdE1lcmdlckRlY2lzaW9uKCdibG9jaycpKTtcblxuICAgICAgICBjb25zdCBiQXBwcm92ZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBiQXBwcm92ZS50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJBcHByb3ZlLmNsYXNzTmFtZSA9ICdidG4gYnRuLXN1Y2Nlc3MnO1xuICAgICAgICBiQXBwcm92ZS5kaXNhYmxlZCA9IGZyb3plbjtcbiAgICAgICAgYkFwcHJvdmUudGV4dENvbnRlbnQgPSAnQXBwcm92ZSBNZXJnZXInO1xuICAgICAgICBiQXBwcm92ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnN1Ym1pdE1lcmdlckRlY2lzaW9uKCdhcHByb3ZlJykpO1xuXG4gICAgICAgIHJvdy5hcHBlbmQoYkJsb2NrLCBiQXBwcm92ZSk7XG4gICAgICAgIGJveC5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3RyYXRlZ3lQYW5lbEVsLmFwcGVuZENoaWxkKGJveCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRlbGVtZXRyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWMgPSBTRUNUT1JTW3RoaXMuc2ltLmN1cnJlbnRTZWN0b3JdO1xuICAgIGNvbnN0IHsgc3VycGx1cywgcmQsIHNsaWNlcywgaGhpIH0gPSB0aGlzLnNpbS5nZXRNZXRyaWNzKCk7XG5cbiAgICB0aGlzLnJlbmRlcmVyLnNldFNsaWNlcyhzbGljZXMpO1xuXG4gICAgLy8gSEhJIE1hcmtldCBDb25jZW50cmF0aW9uIGJhZGdlXG4gICAgaWYgKGhoaSA+PSA0NTAwKSB7XG4gICAgICB0aGlzLmhoaUJhZGdlRWwuY2xhc3NOYW1lID0gJ2hoaS10YWcgaGlnaCc7XG4gICAgICB0aGlzLmhoaUJhZGdlRWwudGV4dENvbnRlbnQgPSBgSGlnaCBDb25jZW50cmF0aW9uIChISEkgJHtoaGl9KWA7XG4gICAgfSBlbHNlIGlmIChoaGkgPj0gMjIwMCkge1xuICAgICAgdGhpcy5oaGlCYWRnZUVsLmNsYXNzTmFtZSA9ICdoaGktdGFnIG1pZCc7XG4gICAgICB0aGlzLmhoaUJhZGdlRWwudGV4dENvbnRlbnQgPSBgQ29uY2VudHJhdGVkIChISEkgJHtoaGl9KWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGhpQmFkZ2VFbC5jbGFzc05hbWUgPSAnaGhpLXRhZyBsb3cnO1xuICAgICAgdGhpcy5oaGlCYWRnZUVsLnRleHRDb250ZW50ID0gYENvbXBldGl0aXZlIChISEkgJHtoaGl9KWA7XG4gICAgfVxuXG4gICAgLy8gUGllIGxlZ2VuZFxuICAgIHRoaXMucGllTGVnZW5kRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgc2xpY2VzLmZvckVhY2goKHMsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ2xlZ2VuZC1yb3cnO1xuICAgICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJsZWdlbmQtbGVmdFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibGVnZW5kLWRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke3MuY29sb3J9XCI+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibGVnZW5kLW5hbWVcIj4ke3MubmFtZX08L3NwYW4+XG4gICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJsZWdlbmQtcGN0XCI+JHtzLnNoYXJlfSU8L3NwYW4+XG4gICAgICBgO1xuICAgICAgcm93LmFkZEV2ZW50TGlzdGVuZXIoJ21vdXNlZW50ZXInLCAoKSA9PiB0aGlzLnJlbmRlcmVyLnNldEhpZ2hsaWdodGVkU2xpY2UoaWR4KSk7XG4gICAgICByb3cuYWRkRXZlbnRMaXN0ZW5lcignbW91c2VsZWF2ZScsICgpID0+IHRoaXMucmVuZGVyZXIuc2V0SGlnaGxpZ2h0ZWRTbGljZSgtMSkpO1xuICAgICAgcm93LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5yZW5kZXJlci5zZXRIaWdobGlnaHRlZFNsaWNlKGlkeCkpO1xuICAgICAgdGhpcy5waWVMZWdlbmRFbC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH0pO1xuXG4gICAgLy8gTWV0ZXJzXG4gICAgdGhpcy5zdXJwbHVzVmFsRWwudGV4dENvbnRlbnQgPSBgJHtzdXJwbHVzfSVgO1xuICAgIHRoaXMuc3VycGx1c1RhcmdldEVsLnRleHRDb250ZW50ID0gYEdvYWw6ICR7c2VjLnRhcmdldFN1cnBsdXN9JWA7XG4gICAgdGhpcy5zdXJwbHVzRmlsbEVsLnN0eWxlLndpZHRoID0gYCR7c3VycGx1c30lYDtcbiAgICB0aGlzLnN1cnBsdXNNYXJrZXJFbC5zdHlsZS5sZWZ0ID0gYCR7c2VjLnRhcmdldFN1cnBsdXN9JWA7XG5cbiAgICB0aGlzLnJkVmFsRWwudGV4dENvbnRlbnQgPSBgJHtyZH0lYDtcbiAgICB0aGlzLnJkVGFyZ2V0RWwudGV4dENvbnRlbnQgPSBgR29hbDogJHtzZWMudGFyZ2V0UmR9JWA7XG4gICAgdGhpcy5yZEZpbGxFbC5zdHlsZS53aWR0aCA9IGAke3JkfSVgO1xuICAgIHRoaXMucmRNYXJrZXJFbC5zdHlsZS5sZWZ0ID0gYCR7c2VjLnRhcmdldFJkfSVgO1xuXG4gICAgY29uc3QgY2xlYXJlZCA9IHRoaXMuc2ltLmNsZWFyZWRTZWN0b3JzLmluY2x1ZGVzKHRoaXMuc2ltLmN1cnJlbnRTZWN0b3IpO1xuICAgIHRoaXMuc2VjdG9yU3RhdHVzVGFnRWwudGV4dENvbnRlbnQgPSBjbGVhcmVkID8gJ1x1MjcxMyBTZWN0b3IgQ2xlYXJlZCcgOiAnSW4gUHJvZ3Jlc3MnO1xuICAgIHRoaXMuc2VjdG9yU3RhdHVzVGFnRWwuc3R5bGUuY29sb3IgPSBjbGVhcmVkID8gJ3ZhcigtLWdyZWVuKScgOiAndmFyKC0tY3lhbiknO1xuXG4gICAgLy8gQWR2aXNvclxuICAgIHRoaXMuYWR2aXNvckNhcmRFbC5jbGFzc05hbWUgPSBgYWR2aXNvci1jYXJkICR7dGhpcy5zaW0uYWR2aXNvci50b25lID09PSAnaW5mbycgPyAnJyA6IHRoaXMuc2ltLmFkdmlzb3IudG9uZX1gO1xuICAgIHRoaXMuYWR2aXNvclRpdGxlRWwudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5hZHZpc29yLnRpdGxlO1xuICAgIHRoaXMuYWR2aXNvclRleHRFbC50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmFkdmlzb3IudGV4dDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9kYWwoKTogYm9vbGVhbiB7XG4gICAgLy8gUHJpb3JpdHk6IFZpY3RvcnkgLyBHYW1lT3ZlciA+IFNlY3RvciBDbGVhcmVkID4gQ29uY2VwdCBQb3AtdXAgPiBHbG9zc2FyeVxuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5zaG93TW9kYWwoYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCIgc3R5bGU9XCJjb2xvcjp2YXIoLS1ncmVlbilcIj5DYW1wYWlnbiBDb21wbGV0ZSAmYnVsbDsgQ2hpZWYgRWNvbm9taXN0PC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+QWxsIDQgSW5kdXN0cnkgU2VjdG9ycyBCYWxhbmNlZCE8L2gyPlxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgICBZb3UgbWFzdGVyZWQgUGVyZmVjdCBDb21wZXRpdGlvbiwgQ2FydGVsIFByaXNvbmVyXHUyMDE5cyBEaWxlbW1hcywgTmF0dXJhbCBNb25vcG9seSBvdmVyc2lnaHQsIGFuZCBBbnRpdHJ1c3QgTWVyZ2VyIFJldmlld3NcdTIwMTRrZWVwaW5nIENvbnN1bWVyIFN1cnBsdXMgaGlnaCB3aGlsZSBwcmVzZXJ2aW5nIFImYW1wO0QgaW5ub3ZhdGlvbiFcbiAgICAgICAgPC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXhhbXBsZS1ib3hcIiBzdHlsZT1cImJvcmRlci1sZWZ0LWNvbG9yOnZhcigtLWdyZWVuKTsgY29sb3I6I2JiZjdkMDtcIj5cbiAgICAgICAgICA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tZ3JlZW4pXCI+RmluYWwgUG9saWN5IFNjb3JlY2FyZDwvc3Ryb25nPlxuICAgICAgICAgIEZpbmFsIFNjb3JlOiAke3RoaXMuc2ltLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9ICZidWxsOyBQb2xpY3kgRnVuZHM6ICQke3RoaXMuc2ltLmZ1bmRzLnRvTG9jYWxlU3RyaW5nKCl9TSAmYnVsbDsgQ29uY2VwdHMgTWFzdGVyZWQ6ICR7dGhpcy5zaW0uc2VlbkNvbmNlcHRzLnNpemV9IC8gJHtPYmplY3Qua2V5cyhDT05DRVBUUykubGVuZ3RofVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBpZD1cIm0tcmVwbGF5XCIgdHlwZT1cImJ1dHRvblwiPlBsYXkgQWdhaW48L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtLXJlcGxheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnN0YXJ0TmV3R2FtZShmYWxzZSkpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5zaG93TW9kYWwoYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCIgc3R5bGU9XCJjb2xvcjp2YXIoLS1yZWQpXCI+UG9saWN5IEZ1bmRzIERlcGxldGVkPC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+TWFya2V0IENvbmZpZGVuY2UgTG9zdDwvaDI+XG4gICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICAgIFJlcGVhdGVkIGZhaWxlZCBhbnRpdHJ1c3QgcnVsaW5ncyBkcmFpbmVkIHlvdXIgUG9saWN5IEZ1bmRzIHRvICQwTS4gUmV2aWV3IHRoZSBBbnRpdHJ1c3QgQ2hlY2tsaXN0IGZhY3RvcnNcdTIwMTRNYXJrZXQgU2hhcmUsIENvbnN1bWVyIFN1cnBsdXMsIGFuZCBSJmFtcDtEIEluY2VudGl2ZXNcdTIwMTRhbmQgdHJ5IGFnYWluIVxuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgaWQ9XCJtLXJlc3RhcnRcIiB0eXBlPVwiYnV0dG9uXCI+UmVzdGFydCBDYW1wYWlnbjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGApO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ20tcmVzdGFydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnN0YXJ0TmV3R2FtZShmYWxzZSkpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltLnNlY3RvckNsZWFyZWRNb2RhbCAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgaWQgPSB0aGlzLnNpbS5zZWN0b3JDbGVhcmVkTW9kYWw7XG4gICAgICBjb25zdCBzZWMgPSBTRUNUT1JTW2lkXTtcbiAgICAgIGNvbnN0IGhhc05leHQgPSBpZCA8IDQ7XG4gICAgICB0aGlzLnNob3dNb2RhbChgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIiBzdHlsZT1cImNvbG9yOnZhcigtLWdyZWVuKVwiPlNlY3RvciAke2lkfSBDbGVhcmVkITwvZGl2PlxuICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7c2VjLnRpdGxlfSBCYWxhbmNlZDwvaDI+XG4gICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICAgIFlvdSByZWFjaGVkIGJvdGggdGhlIENvbnN1bWVyIFN1cnBsdXMgKCR7c2VjLnRhcmdldFN1cnBsdXN9JSspIGFuZCBSJmFtcDtEIElubm92YXRpb24gKCR7c2VjLnRhcmdldFJkfSUrKSB0YXJnZXRzIGFuZCBlYXJuZWQgPHN0cm9uZz4rJCR7c2VjLnJld2FyZEZ1bmRzfU0gUG9saWN5IEZ1bmRzPC9zdHJvbmc+IGFuZCA8c3Ryb25nPiske3NlYy5yZXdhcmRTY29yZX0gU2NvcmU8L3N0cm9uZz4uXG4gICAgICAgIDwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImV4YW1wbGUtYm94XCIgc3R5bGU9XCJib3JkZXItbGVmdC1jb2xvcjp2YXIoLS1jeWFuKTsgY29sb3I6I2JhZTZmZDtcIj5cbiAgICAgICAgICA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tY3lhbilcIj4ke2hhc05leHQgPyAnTmV4dCBTZWN0b3IgVW5sb2NrZWQnIDogJ0ZpbmFsIE1pbGVzdG9uZSBSZWFjaGVkJ308L3N0cm9uZz5cbiAgICAgICAgICAke2hhc05leHQgPyBgU2VjdG9yICR7aWQgKyAxfTogJHtTRUNUT1JTWyhpZCArIDEpIGFzIFNlY3RvcklkXS50aXRsZX0gaXMgbm93IG9wZW4gb24gdGhlIHRyZWF0eSB0YWJsZS5gIDogJ0FsbCA0IHNlY3RvcnMgYXJlIGNvbXBsZXRlXHUyMDE0dmlldyB5b3VyIENoaWVmIEVjb25vbWlzdCBzY29yZWNhcmQhJ31cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zdWNjZXNzXCIgaWQ9XCJtLW5leHQtc2VjdG9yXCIgdHlwZT1cImJ1dHRvblwiPiR7aGFzTmV4dCA/IGBFbnRlciBTZWN0b3IgJHtpZCArIDF9YCA6ICdWaWV3IEZpbmFsIFJlc3VsdHMnfTwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGApO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ20tbmV4dC1zZWN0b3InKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5kaXNtaXNzTW9kYWwoKSk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaW0uYWN0aXZlQ29uY2VwdElkICE9PSBudWxsICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBjID0gQ09OQ0VQVFNbdGhpcy5zaW0uYWN0aXZlQ29uY2VwdElkXTtcbiAgICAgIGlmIChjKSB7XG4gICAgICAgIHRoaXMuc2hvd01vZGFsKGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+JHtjLmtpY2tlcn0gJmJ1bGw7IENvbmNlcHQgQnJpZWZpbmc8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7Yy50aXRsZX08L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7Yy5wbGFpbkRlZmluaXRpb259PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJleGFtcGxlLWJveFwiPlxuICAgICAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIEV4YW1wbGU8L3N0cm9uZz5cbiAgICAgICAgICAgICR7Yy5yZWFsV29ybGRFeGFtcGxlfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEycHg7IGNvbG9yOnZhcigtLXRleHQtbXV0ZWQpO1wiPlNhdmVkIHRvIHlvdXIgPyBDb25jZXB0cyBnbG9zc2FyeTwvc3Bhbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBpZD1cIm0tZ290LWl0XCIgdHlwZT1cImJ1dHRvblwiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtLWdvdC1pdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLmRpc21pc3NNb2RhbCgpKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltLmdsb3NzYXJ5T3Blbikge1xuICAgICAgY29uc3QgaXRlbXNIdG1sID0gT2JqZWN0LnZhbHVlcyhDT05DRVBUUylcbiAgICAgICAgLm1hcChcbiAgICAgICAgICAoYykgPT4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgICA8aDQ+JHtjLnRpdGxlfTwvaDQ+XG4gICAgICAgICAgICA8cD4ke2MucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYFxuICAgICAgICApXG4gICAgICAgIC5qb2luKCcnKTtcbiAgICAgIHRoaXMuc2hvd01vZGFsKGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPktcdTIwMTMxMiBQbGFpbi1FbmdsaXNoIFJlZmVyZW5jZTwvZGl2PlxuICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkVjb25vbWljcyBDb25jZXB0IEdsb3NzYXJ5PC9oMj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWxpc3RcIj4ke2l0ZW1zSHRtbH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBpZD1cIm0tY2xvc2UtZ2xvc3NcIiB0eXBlPVwiYnV0dG9uXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtLWNsb3NlLWdsb3NzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0udG9nZ2xlR2xvc3NhcnkoKSk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsT3ZlcmxheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIHNob3dNb2RhbChodG1sOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ2FyZEVsLmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXlFbC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQm9hcmRSZW5kZXJlciB9IGZyb20gJy4vY2FudmFzL2JvYXJkUmVuZGVyZXInO1xuaW1wb3J0IHsgTWFya2V0U2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpL3JlbmRlclVJJztcbmltcG9ydCB7IFNlY3RvcklkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGJ1bmRsZWQgQ2hha3JhIFBldGNoIGZvbnQgYmVmb3JlIGRyYXdpbmcgY2FudmFzIHR5cG9ncmFwaHlcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBiZ0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgY29uc3QgcGllQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcblxuICBjb25zdCByZW5kZXJlciA9IG5ldyBCb2FyZFJlbmRlcmVyKGJnQ2FudmFzLCBwaWVDYW52YXMpO1xuICBjb25zdCBzaW0gPSBuZXcgTWFya2V0U2ltdWxhdGlvbigpO1xuICBjb25zdCB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoc2ltLCByZW5kZXJlcik7XG5cbiAgLy8gUHJlbG9hZCBhdWRpbyB0cmFja3MgYXN5bmNocm9ub3VzbHkgKHBsYXliYWNrIHdhaXRzIGZvciBmaXJzdCBnZXN0dXJlKVxuICB2b2lkIHNvdW5kLnByZWxvYWQoKTtcbiAgYXdhaXQgc2ltLmh5ZHJhdGVTYXZlKCk7XG4gIHVpLnJlbmRlckFsbCgpO1xuXG4gIC8vIFJlc3BvbnNpdmUgcmVzaXplXG4gIGNvbnN0IG9uUmVzaXplID0gKCkgPT4gcmVuZGVyZXIucmVzaXplKCk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIChFc2NhcGUgZGlzbWlzc2VzIG1vZGFscywgMS00IHN3aXRjaCB1bmxvY2tlZCBzZWN0b3JzLCBBcnJvdy9XQVNEL1NwYWNlIGluc3BlY3QgbWF0cml4IGNlbGxzKVxuICBjb25zdCBjZWxsT3JkZXIgPSBbJzAtMCcsICcwLTEnLCAnMS0wJywgJzEtMSddO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgc2ltLmRpc21pc3NNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNpbS5hY3RpdmVDb25jZXB0SWQgfHwgc2ltLmdsb3NzYXJ5T3BlbiB8fCBzaW0uc2VjdG9yQ2xlYXJlZE1vZGFsICE9PSBudWxsKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChlLmtleSA9PT0gJzEnIHx8IGUua2V5ID09PSAnMicgfHwgZS5rZXkgPT09ICczJyB8fCBlLmtleSA9PT0gJzQnKSB7XG4gICAgICBzaW0uc2VsZWN0U2VjdG9yKE51bWJlcihlLmtleSkgYXMgU2VjdG9ySWQpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgIGNvbnN0IHJ0ID0gc2ltLnJ1bnRpbWVbc2ltLmN1cnJlbnRTZWN0b3JdO1xuICAgICAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgY2VsbE9yZGVyLmluZGV4T2YocnQuc2VsZWN0ZWRDZWxsSWQgPz8gJzAtMCcpKTtcbiAgICAgIHNpbS5zZWxlY3RNYXRyaXhDZWxsKGNlbGxPcmRlclsoaWR4ICsgMSkgJSBjZWxsT3JkZXIubGVuZ3RoXSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnKSB7XG4gICAgICBjb25zdCBydCA9IHNpbS5ydW50aW1lW3NpbS5jdXJyZW50U2VjdG9yXTtcbiAgICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIGNlbGxPcmRlci5pbmRleE9mKHJ0LnNlbGVjdGVkQ2VsbElkID8/ICcwLTAnKSk7XG4gICAgICBzaW0uc2VsZWN0TWF0cml4Q2VsbChjZWxsT3JkZXJbKGlkeCArIGNlbGxPcmRlci5sZW5ndGggLSAxKSAlIGNlbGxPcmRlci5sZW5ndGhdKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgIGNvbnN0IHJ0ID0gc2ltLnJ1bnRpbWVbc2ltLmN1cnJlbnRTZWN0b3JdO1xuICAgICAgaWYgKCFydC5zZWxlY3RlZENlbGxJZCkge1xuICAgICAgICBzaW0uc2VsZWN0TWF0cml4Q2VsbCgnMC0xJyk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGluc3BlY3Rpb24gYW5kIHBsYXl0ZXN0aW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgICByZW5kZXJlci51cGRhdGUoZHQpO1xuICAgICAgfVxuICAgICAgcmVuZGVyZXIucmVuZGVyKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnROZXdHYW1lKCkge1xuICAgICAgc2ltLnN0YXJ0TmV3R2FtZShmYWxzZSk7XG4gICAgfSxcbiAgICBzZWxlY3RTZWN0b3IoaWQ6IFNlY3RvcklkKSB7XG4gICAgICBzaW0uc2VsZWN0U2VjdG9yKGlkKTtcbiAgICB9LFxuICAgIGRpc21pc3NNb2RhbCgpIHtcbiAgICAgIHNpbS5kaXNtaXNzTW9kYWwoKTtcbiAgICB9XG4gIH07XG5cbiAgLy8gTWFpbiBhbmltYXRpb24gbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgZnJhbWUgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAobm93IC0gbGFzdFRpbWUpIC8gMTAwMCkpO1xuICAgIGxhc3RUaW1lID0gbm93O1xuXG4gICAgc2ltLnN0ZXAoZHQpO1xuICAgIHJlbmRlcmVyLnVwZGF0ZShkdCk7XG4gICAgcmVuZGVyZXIucmVuZGVyKCk7XG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xuICB9O1xuICByZXF1ZXN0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
