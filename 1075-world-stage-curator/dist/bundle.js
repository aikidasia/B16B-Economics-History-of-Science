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

  // ../tmp/pf-build-phaser-shim-J5FQwP/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-J5FQwP/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/soundController.ts
  var TRACKS = {
    bgm: "assets/audio/festival_bgm.mp3",
    gong: "assets/audio/sfx_gong.wav",
    rare: "assets/audio/sfx_rare_chime.wav",
    click: "assets/audio/sfx_woodblock.wav",
    mistake: "assets/audio/sfx_mistake.wav",
    vip: "assets/audio/sfx_vip.wav",
    curtain: "assets/audio/sfx_curtain.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmRequested = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.8,
        muteStorageKey: "world_stage_curator_muted",
        defaultSfxMinGapMs: 55
      });
    }
    unlockAndLoad() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(TRACKS).then(() => {
          this.loaded = true;
          if (this.bgmRequested) {
            this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 450 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && this.bgmRequested) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 300 });
      }
    }
    startBgm() {
      this.bgmRequested = true;
      this.unlockAndLoad();
      if (this.loaded) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 450 });
      }
    }
    stopBgm() {
      this.bgmRequested = false;
      this.audio.stopBgm();
    }
    playGong() {
      this.audio.playSfx("gong", { volume: 0.8, jitter: 0.06 });
    }
    playRareChime() {
      this.audio.playSfx("rare", { volume: 0.9 });
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.65, jitter: 0.08 });
    }
    playMistake() {
      this.audio.playSfx("mistake", { volume: 0.72 });
    }
    playVipFanfare() {
      this.audio.playSfx("vip", { volume: 0.85 });
    }
    playCurtain() {
      this.audio.playSfx("curtain", { volume: 0.78 });
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmRequested && this.loaded) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 250 });
      }
      return muted;
    }
    dispose() {
      this.audio.dispose();
    }
  };
  var soundController = new SoundController();

  // src/scenes/StageScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/theaterData.ts
  var TRADITIONS = {
    wayang: {
      id: "wayang",
      name: "Wayang Kulit",
      shortName: "Wayang Kulit",
      region: "Southeast Asia",
      colorHex: "#E59A3A",
      colorInt: 15047226,
      hotkey: 1,
      boothKey: "booth_wayang",
      icon: "\u{1F3EE}",
      summary: "Traditional Indonesian and Southeast Asian shadow-puppet theater where intricately carved leather puppets dance behind a glowing oil-lamp screen to live gamelan music.",
      realWorldRole: "Master Dalang (storyteller-puppeteer), leather carvers, and Gamelan percussion ensemble coordinating light, shadow, and music all night."
    },
    noh: {
      id: "noh",
      name: "Noh & Kabuki",
      shortName: "Noh & Kabuki",
      region: "Japan",
      colorHex: "#D9534F",
      colorInt: 14242639,
      hotkey: 2,
      boothKey: "booth_noh",
      icon: "\u{1F3AD}",
      summary: "Classical Japanese theater blending poetic, slow-motion masked drama (Noh) with bold, kinetic stagecraft, dramatic frozen poses, and audience-crossing runways (Kabuki).",
      realWorldRole: "Hinoki-wood stage carpenters, traditional Noh mask sculptors, and choreographers timing every gliding step and dramatic strike."
    },
    natya: {
      id: "natya",
      name: "Natyashastra",
      shortName: "Natyashastra",
      region: "South Asia (Sanskrit)",
      colorHex: "#2CA58D",
      colorInt: 2925965,
      hotkey: 3,
      boothKey: "booth_natya",
      icon: "\u{1FAB7}",
      summary: "Ancient Sanskrit classical performance handbook uniting dance, music, facial expressions (rasas), and symbolic hand gestures (mudras) to awaken shared emotions.",
      realWorldRole: "Classical dance-drama directors, expressive acting coaches, and sacred stage designers who preserve centuries-old movement vocabularies."
    },
    commedia: {
      id: "commedia",
      name: "Commedia dell'arte",
      shortName: "Commedia",
      region: "Italy",
      colorHex: "#48A868",
      colorInt: 4761704,
      hotkey: 4,
      boothKey: "booth_commedia",
      icon: "\u{1F0CF}",
      summary: "Lively Italian Renaissance improvisational comedy performed by traveling troupes wearing expressive leather half-masks, improvising witty jokes and physical gags.",
      realWorldRole: "Ensemble improv directors, leather mask makers, and prop masters crafting safe comedic slapsticks and backstage scenario cue boards."
    }
  };
  var TRADITION_ORDER = ["wayang", "noh", "natya", "commedia"];
  var PROP_ELEMENTS = [
    // Wayang Kulit (props_wayang_4x1)
    {
      id: "blencong",
      name: "Oil-Lamp Screen (Blencong)",
      shortCue: "Blencong Lamp",
      tradition: "wayang",
      sheetKey: "props_wayang",
      frameIndex: 0,
      rareCapable: true,
      plainDefinition: "A hanging brass oil lamp (blencong) casts flickering shadows of leather puppets onto a stretched white cloth screen.",
      realWorldWorkflow: "Festival lighting designers carefully balance warm flicker lamps so puppet shadows stay sharp without overheating the screen.",
      wrongMatchHint: "The Blencong oil-lamp screen casts flickering shadow puppets \u2014 it belongs to Wayang Kulit!"
    },
    {
      id: "shadow_puppet",
      name: "Leather Shadow Puppet",
      shortCue: "Shadow Puppet",
      tradition: "wayang",
      sheetKey: "props_wayang",
      frameIndex: 1,
      rareCapable: false,
      plainDefinition: "Hand-carved from buffalo hide with tiny lacy cutouts so lantern light shines through the puppet\u2019s silhouette.",
      realWorldWorkflow: "Museum curators store leather puppets flat in climate-controlled trays so the carved hide never warps.",
      wrongMatchHint: "Carved leather shadow puppets are the stars of Southeast Asian Wayang Kulit!"
    },
    {
      id: "dalang_rod",
      name: "Dalang's Control Rod",
      shortCue: "Dalang Rod",
      tradition: "wayang",
      sheetKey: "props_wayang",
      frameIndex: 2,
      rareCapable: false,
      plainDefinition: "A smooth curved horn rod used by the Dalang (master puppeteer) to move a shadow puppet\u2019s arms and bring characters to life.",
      realWorldWorkflow: "Puppetry technicians inspect and tie horn joints before every show so the puppeteer has effortless wrist control.",
      wrongMatchHint: "The Dalang uses curved control rods to animate puppets in Wayang Kulit!"
    },
    {
      id: "gamelan_gong",
      name: "Gamelan Bronze Gong",
      shortCue: "Gamelan Gong",
      tradition: "wayang",
      sheetKey: "props_wayang",
      frameIndex: 3,
      rareCapable: true,
      plainDefinition: "A deep resonant bronze gong played in a Javanese gamelan orchestra to signal scene changes and dramatic entrances.",
      realWorldWorkflow: "Sound engineers and ensemble leaders place bronze gongs behind the Dalang so musical cues stay tightly synced to the story.",
      wrongMatchHint: "Resonant Gamelan bronze gongs accompany Southeast Asian Wayang Kulit!"
    },
    // Noh & Kabuki (props_noh_4x1)
    {
      id: "hanamichi",
      name: "Wooden Hanamichi Runway",
      shortCue: "Hanamichi",
      tradition: "noh",
      sheetKey: "props_noh",
      frameIndex: 0,
      rareCapable: true,
      plainDefinition: 'A raised wooden walkway ("flower path") stretching right through the audience so Kabuki actors make dramatic close-up entrances.',
      realWorldWorkflow: "Stage carpenters build and polish the hanamichi planks to support energetic footwork right beside the audience seats.",
      wrongMatchHint: "The wooden Hanamichi runway is a signature walkway of Japanese Noh & Kabuki!"
    },
    {
      id: "noh_mask",
      name: "Carved Noh Mask",
      shortCue: "Noh Mask",
      tradition: "noh",
      sheetKey: "props_noh",
      frameIndex: 1,
      rareCapable: true,
      plainDefinition: "A hand-carved cypress wood mask whose expression seems to shift from joy to sorrow simply when the actor tilts their head.",
      realWorldWorkflow: "Backstage dressers handle Noh masks only by their silk cords to protect the delicate natural pigments.",
      wrongMatchHint: "Serene carved wooden masks that shift mood with head tilt belong to Japanese Noh & Kabuki!"
    },
    {
      id: "suriashi",
      name: "Slow Suriashi Glide",
      shortCue: "Suriashi Step",
      tradition: "noh",
      sheetKey: "props_noh",
      frameIndex: 2,
      rareCapable: false,
      plainDefinition: "A smooth sliding walk in white tabi socks where the actor\u2019s heels stay low to the cypress floor, creating a floating, dreamlike motion.",
      realWorldWorkflow: "Stagehands sweep and buff the hinoki wood floor before curtain so actors can glide silently in cotton tabi.",
      wrongMatchHint: "Gliding in white tabi socks (suriashi) is a signature movement of Japanese Noh & Kabuki!"
    },
    {
      id: "mie_pose",
      name: "Kabuki Mie Pose Fan",
      shortCue: "Mie Pose Fan",
      tradition: "noh",
      sheetKey: "props_noh",
      frameIndex: 3,
      rareCapable: false,
      plainDefinition: 'A bold folding fan used during a "mie"\u2014a dramatic frozen pose at the peak of a Kabuki scene to spotlight intense emotion.',
      realWorldWorkflow: "Percussionists strike wooden clappers (hyoshigi) right on the actor\u2019s mie freeze to heighten audience applause.",
      wrongMatchHint: "Bold folding fans and frozen Mie poses belong to Japanese Noh & Kabuki!"
    },
    // Natyashastra (props_natya_4x1)
    {
      id: "rasa_face",
      name: "Rasa Facial Expression",
      shortCue: "Rasa Expression",
      tradition: "natya",
      sheetKey: "props_natya",
      frameIndex: 0,
      rareCapable: true,
      plainDefinition: 'Rasa means "flavor" or emotional essence\u2014like joy, wonder, or courage\u2014shared clearly through the performer\u2019s eyes and eyebrows.',
      realWorldWorkflow: "Acting teachers use the nine classical rasas to help students communicate clear feelings even to the back row.",
      wrongMatchHint: 'Rasa ("emotional flavor") expressions come from Sanskrit Natyashastra!'
    },
    {
      id: "mudra_hand",
      name: "Hand Mudra Gesture",
      shortCue: "Mudra Gesture",
      tradition: "natya",
      sheetKey: "props_natya",
      frameIndex: 1,
      rareCapable: false,
      plainDefinition: "A symbolic hand position (mudra) that acts like visual poetry, representing a blooming lotus, a bird, a river, or a feeling.",
      realWorldWorkflow: "Choreographers rehearse mudra sequences with lighting cues so every finger shape reads crisply from across the hall.",
      wrongMatchHint: "Symbolic hand gestures called Mudras belong to Sanskrit Natyashastra!"
    },
    {
      id: "abhinaya_scroll",
      name: "Abhinaya Story Scroll",
      shortCue: "Abhinaya Scroll",
      tradition: "natya",
      sheetKey: "props_natya",
      frameIndex: 2,
      rareCapable: false,
      plainDefinition: 'Abhinaya is the art of "leading the audience toward" a story by combining movement, voice, costume, and genuine emotion.',
      realWorldWorkflow: "Archivists and directors study illustrated treatises to keep classical storytelling gestures accurate across generations.",
      wrongMatchHint: "Abhinaya storytelling diagrams come from the Sanskrit Natyashastra tradition!"
    },
    {
      id: "stage_mandala",
      name: "Sacred Stage Mandala",
      shortCue: "Stage Mandala",
      tradition: "natya",
      sheetKey: "props_natya",
      frameIndex: 3,
      rareCapable: true,
      plainDefinition: "A geometric design laid out before performance to honor the theater space and organize where musicians and dancers stand.",
      realWorldWorkflow: "Stage managers use floor geometry and markings to keep ensemble spacing balanced during complex dance-dramas.",
      wrongMatchHint: "Sacred geometric stage mandalas are part of Sanskrit Natyashastra!"
    },
    // Commedia dell'arte (props_commedia_4x1)
    {
      id: "lazzi_hat",
      name: "Lazzi Comedy Bit",
      shortCue: "Lazzi Bit",
      tradition: "commedia",
      sheetKey: "props_commedia",
      frameIndex: 0,
      rareCapable: true,
      plainDefinition: "A rehearsed physical comedy gag\u2014like tripping over a hat or juggling snacks\u2014dropped into an improvised scene for big laughs.",
      realWorldWorkflow: 'Improv comedy coaches still teach physical "bits" so actors can keep a scene lively if someone forgets a line.',
      wrongMatchHint: "Playful Lazzi comedy bits are a hallmark of Italian Commedia dell'arte!"
    },
    {
      id: "half_mask",
      name: "Leather Half-Mask",
      shortCue: "Half-Mask",
      tradition: "commedia",
      sheetKey: "props_commedia",
      frameIndex: 1,
      rareCapable: false,
      plainDefinition: "A sculpted leather mask covering only the upper face so the comedian\u2019s mouth stays free to speak fast, witty improvised dialogue.",
      realWorldWorkflow: "Artisans mold wet leather over wooden forms so each stock character (like Harlequin) has an unmistakable silhouette.",
      wrongMatchHint: "Expressive leather half-masks for fast comedic speech belong to Commedia dell'arte!"
    },
    {
      id: "canovaccio",
      name: "Canovaccio Scenario",
      shortCue: "Canovaccio",
      tradition: "commedia",
      sheetKey: "props_commedia",
      frameIndex: 2,
      rareCapable: false,
      plainDefinition: "A brief outline pinned backstage listing entrances, exits, and plot twists\u2014actors invent all the actual spoken lines on the spot!",
      realWorldWorkflow: "Stage managers still post scene-by-scene cue sheets backstage so every actor knows when to enter without a full script.",
      wrongMatchHint: "Pinned backstage improv outlines (Canovaccio) belong to Italian Commedia dell'arte!"
    },
    {
      id: "battocchio",
      name: "Slapstick Battocchio",
      shortCue: "Slapstick Prop",
      tradition: "commedia",
      sheetKey: "props_commedia",
      frameIndex: 3,
      rareCapable: true,
      plainDefinition: 'Two hinged wooden paddles that clap together with a loud "SLAP!" without hurting anyone\u2014this prop gave "slapstick comedy" its name!',
      realWorldWorkflow: "Prop masters design safe noisemaker props so stage fights sound dramatic while keeping performers completely safe.",
      wrongMatchHint: `The wooden Battocchio ("slapstick") comedy clapper comes from Commedia dell'arte!`
    }
  ];
  var ACTS = [
    {
      actNumber: 1,
      roman: "Act I",
      title: "Opening Lanterns",
      subtitle: "Southeast Asian Wayang Kulit & Japanese Noh/Kabuki",
      traditions: ["wayang", "noh"],
      targetMatches: 6,
      durationSeconds: 70,
      conveyorSpeed: 64,
      spawnIntervalSec: 3.1,
      maxOnBelt: 4,
      vipIntervalSec: 999,
      vipDurationSec: 0,
      rareChance: 0,
      realWorldFocus: "Stagehand Prop Check-In: Real festival crews sort incoming crates by cultural troupe before tech rehearsal begins."
    },
    {
      actNumber: 2,
      roman: "Act II",
      title: "Masks & Improv",
      subtitle: "Introducing Commedia dell'arte & VIP Scholar Visits",
      traditions: ["wayang", "noh", "commedia"],
      targetMatches: 9,
      durationSeconds: 80,
      conveyorSpeed: 76,
      spawnIntervalSec: 2.7,
      maxOnBelt: 4,
      vipIntervalSec: 14,
      vipDurationSec: 16,
      rareChance: 0.35,
      realWorldFocus: "Curator Program Review: Visiting theater historians inspect rare classical artifacts and award festival honors for authentic staging."
    },
    {
      actNumber: 3,
      roman: "Act III",
      title: "The Sacred Stage",
      subtitle: "All Four Global Traditions \u2014 Introducing Natyashastra",
      traditions: ["wayang", "noh", "natya", "commedia"],
      targetMatches: 12,
      durationSeconds: 90,
      conveyorSpeed: 84,
      spawnIntervalSec: 2.45,
      maxOnBelt: 5,
      vipIntervalSec: 15,
      vipDurationSec: 16,
      rareChance: 0.36,
      realWorldFocus: "Cross-Cultural Stage Management: International festivals coordinate props, floor geometry, and sound cues across four living traditions at once."
    },
    {
      actNumber: 4,
      roman: "Act IV",
      title: "Grand World Encore",
      subtitle: "Full Festival Finale \u2014 Master Curator Challenge",
      traditions: ["wayang", "noh", "natya", "commedia"],
      targetMatches: 15,
      durationSeconds: 95,
      conveyorSpeed: 96,
      spawnIntervalSec: 2.15,
      maxOnBelt: 5,
      vipIntervalSec: 13,
      vipDurationSec: 18,
      rareChance: 0.42,
      realWorldFocus: "Master Festival Archivist: Keeping every tradition\u2019s signature craft authentic under live opening-night pressure."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      eyebrow: "Welcome, Festival Curator!",
      title: "Theater Around the World",
      body: "Great theater didn\u2019t begin or end in one place! As our World Stage Curator, you\u2019ll match signature staging props moving along the backstage conveyor to their living cultural booths before the curtain closes.",
      vocabTerm: "Stagecraft",
      vocabDef: "All the creative tools that bring a performance to life\u2014lighting, masks, runways, music, movement, and props.",
      icon: "\u{1F3EE}",
      imageSrc: "assets/sprites/vip_scholar.png"
    },
    {
      eyebrow: "How to Sort Props",
      title: "Drag, Tap, or Press Keys 1\u20134",
      body: "Grab any prop card off the moving conveyor and drop it onto its matching tradition booth\u2014or simply tap a prop, then tap its booth! On a keyboard, keys 1\u20134 send the front or selected prop straight to a booth.",
      vocabTerm: "Audience Approval & Curtain Timer",
      vocabDef: "Every right match earns applause and points. Mistakes lower Audience Approval, so read the friendly hint if you slip\u2014and reach the Act\u2019s match goal before the Curtain Timer runs out!",
      icon: "\u{1F3AD}"
    },
    {
      eyebrow: "Act I Spotlight",
      title: "Wayang Kulit & Noh / Kabuki",
      body: "In Act I, you\u2019ll sort between two rich Asian traditions: Southeast Asian Wayang Kulit (oil-lamp shadow screens, carved leather puppets, gamelan gongs) and Japanese Noh & Kabuki (wooden hanamichi runways, carved masks, gliding tabi steps). Let\u2019s try your first match!",
      vocabTerm: "Wayang Kulit & Hanamichi",
      vocabDef: 'Wayang Kulit means "leather shadow puppetry." A Hanamichi ("flower path") is a wooden runway connecting the stage right through the audience.',
      icon: "\u2728"
    }
  ];
  var CONCEPT_POPUPS = {
    new_tradition_commedia: {
      id: "new_tradition_commedia",
      eyebrow: "New Tradition Unlocked \u2014 Act II",
      title: "Italian Commedia dell'arte",
      body: "Welcome a third booth to the festival! Commedia dell'arte was lively Renaissance street comedy where masked actors improvised hilarious scenes using pinned backstage outlines instead of full scripts.",
      vocabTerm: "Lazzi & Canovaccio",
      vocabDef: "Lazzi are rehearsed physical comedy bits (like tumbling or slapstick gags), and a Canovaccio is the short plot outline pinned backstage.",
      icon: "\u{1F0CF}",
      imageSrc: "assets/sprites/booth_commedia.png",
      ctaLabel: "Open Act II!"
    },
    vip_scholar_first: {
      id: "vip_scholar_first",
      eyebrow: "Special Guest Arriving!",
      title: "VIP Scholar & Rare Classical Props",
      body: "A visiting Theater Scholar has arrived in the festival box! While they are watching, keep an eye out for Rare Classical Elements marked with a golden crown and sparkle halo. Matching them awards huge bonus points and restores Audience Approval!",
      vocabTerm: "Rare Classical Element",
      vocabDef: "An iconic historical centerpiece\u2014like a Blencong oil-lamp screen, Carved Noh Mask, or Slapstick Battocchio\u2014treasured by theater historians.",
      icon: "\u{1F451}",
      imageSrc: "assets/sprites/vip_scholar.png",
      ctaLabel: "Impress the Scholar!"
    },
    new_tradition_natya: {
      id: "new_tradition_natya",
      eyebrow: "New Tradition Unlocked \u2014 Act III",
      title: "Sanskrit Natyashastra",
      body: "All four global stages are now open! The Natyashastra is an ancient South Asian encyclopedia of theater teaching how expressive faces, hand gestures, and sacred stage geometry unite dance and drama.",
      vocabTerm: "Rasa & Mudra",
      vocabDef: 'Rasa is the emotional "flavor" (like joy, wonder, or courage) a performer shares; Mudras are symbolic hand gestures that tell stories without words.',
      icon: "\u{1FAB7}",
      imageSrc: "assets/sprites/booth_natya.png",
      ctaLabel: "Open Act III!"
    },
    act_iv_encore: {
      id: "act_iv_encore",
      eyebrow: "Festival Finale \u2014 Act IV",
      title: "Grand World Encore",
      body: "It\u2019s opening night of the International Festival! All four traditions are performing at full tempo with frequent VIP Scholar visits. Use everything you\u2019ve learned\u2014and check the Glossary anytime if you want a refresher.",
      vocabTerm: "Real-World Stage Management",
      vocabDef: "Professional festival curators keep backstage workflows calm and organized so diverse artists from around the world shine together.",
      icon: "\u{1F31F}",
      imageSrc: "assets/sprites/vip_scholar.png",
      ctaLabel: "Begin the Encore!"
    }
  };
  function getPropById(id) {
    return PROP_ELEMENTS.find((p) => p.id === id);
  }
  function getPropsForTraditions(traditions) {
    return PROP_ELEMENTS.filter((p) => traditions.includes(p.tradition));
  }

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var gameEvents = new eventemitter3_default();

  // src/storage.ts
  var SAVE_KEY = "world_stage_curator_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    unlockedAct: 1,
    tutorialCompleted: false,
    seenPopups: [],
    discoveredProps: ["blencong", "shadow_puppet", "hanamichi", "noh_mask"]
  };
  var currentSave = structuredClone(DEFAULT_SAVE);
  async function hydrateSaveData() {
    try {
      const raw = await loadState(SAVE_KEY, null);
      if (raw && typeof raw === "object") {
        currentSave = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
          unlockedAct: Number.isFinite(raw.unlockedAct) && Number(raw.unlockedAct) >= 1 && Number(raw.unlockedAct) <= 4 ? Math.floor(Number(raw.unlockedAct)) : 1,
          tutorialCompleted: Boolean(raw.tutorialCompleted),
          seenPopups: Array.isArray(raw.seenPopups) ? [...raw.seenPopups] : [],
          discoveredProps: Array.isArray(raw.discoveredProps) ? [.../* @__PURE__ */ new Set([...DEFAULT_SAVE.discoveredProps, ...raw.discoveredProps])] : [...DEFAULT_SAVE.discoveredProps]
        };
      }
    } catch {
      currentSave = structuredClone(DEFAULT_SAVE);
    }
    return currentSave;
  }
  function getSaveData() {
    return currentSave;
  }
  function markTutorialCompleted() {
    if (!currentSave.tutorialCompleted) {
      currentSave.tutorialCompleted = true;
      void persistSaveData();
    }
  }
  function markPopupSeen(id) {
    if (!currentSave.seenPopups.includes(id)) {
      currentSave.seenPopups.push(id);
      void persistSaveData();
    }
  }
  function hasSeenPopup(id) {
    return currentSave.seenPopups.includes(id);
  }
  function recordDiscoveredProp(propId) {
    if (!currentSave.discoveredProps.includes(propId)) {
      currentSave.discoveredProps.push(propId);
      void persistSaveData();
    }
  }
  function recordProgress(score, unlockedAct) {
    let dirty = false;
    if (score > currentSave.highScore) {
      currentSave.highScore = score;
      dirty = true;
    }
    if (unlockedAct > currentSave.unlockedAct && unlockedAct <= 4) {
      currentSave.unlockedAct = unlockedAct;
      dirty = true;
    }
    if (dirty) {
      void persistSaveData();
    }
  }
  async function persistSaveData() {
    try {
      await saveState(SAVE_KEY, currentSave);
    } catch {
    }
  }
  function initAutoSave() {
    return registerAutoSave(() => currentSave, { intervalMs: 12e3, key: SAVE_KEY });
  }

  // src/scenes/StageScene.ts
  var StageScene = class extends import_phaser.default.Scene {
    bgImage;
    lanternGlowGfx;
    conveyorGfx;
    guideGfx;
    guideText;
    booths = [];
    props = [];
    selectedPropUid = null;
    hoveredBoothId = null;
    nextPropUid = 1;
    vipContainer;
    vipSpotlight;
    vipSprite;
    vipBubble;
    screen = "title";
    pauseReasons = /* @__PURE__ */ new Set();
    currentAct = ACTS[0];
    score = 0;
    matches = 0;
    mistakes = 0;
    streak = 0;
    rareMatches = 0;
    approval = 100;
    timeRemaining = 70;
    spawnTimer = 0;
    beltOffset = 0;
    ambientPhase = 0;
    vipActive = false;
    vipTimer = 0;
    vipCooldown = 14;
    vipShownThisAct = false;
    guidedPracticeActive = false;
    guidedPropUid = null;
    beltY = 560;
    beltLeft = 80;
    beltRight = 1200;
    beltHeight = 126;
    propCardW = 118;
    propCardH = 114;
    isTouchDevice = false;
    hudEmitAccum = 0;
    resizeHandler;
    keyHandlers = [];
    constructor() {
      super({ key: "StageScene" });
    }
    preload() {
      this.load.image("theater_stage", "assets/backgrounds/theater_stage.png");
      this.load.image("booth_wayang", "assets/sprites/booth_wayang.png");
      this.load.image("booth_noh", "assets/sprites/booth_noh.png");
      this.load.image("booth_natya", "assets/sprites/booth_natya.png");
      this.load.image("booth_commedia", "assets/sprites/booth_commedia.png");
      this.load.image("vip_scholar", "assets/sprites/vip_scholar.png");
      this.load.spritesheet("props_wayang", "assets/sprites/props_wayang_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("props_noh", "assets/sprites/props_noh_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("props_natya", "assets/sprites/props_natya_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("props_commedia", "assets/sprites/props_commedia_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.booths = [];
      this.props = [];
      this.selectedPropUid = null;
      this.hoveredBoothId = null;
      this.pauseReasons.clear();
      this.screen = "title";
      this.guidedPracticeActive = false;
      this.guidedPropUid = null;
      this.isTouchDevice = Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
      this.createSparkleTexture();
      this.bgImage = this.add.image(0, 0, "theater_stage").setOrigin(0.5, 0.5).setDepth(0);
      this.lanternGlowGfx = this.add.graphics().setDepth(2);
      this.conveyorGfx = this.add.graphics().setDepth(10);
      this.buildVipScholar();
      this.guideGfx = this.add.graphics().setDepth(65).setVisible(false);
      this.guideText = this.add.text(0, 0, "", {
        fontFamily: "VarelaBody, sans-serif",
        fontSize: "15px",
        color: "#fff7df",
        backgroundColor: "#3d0c14",
        padding: { left: 12, right: 12, top: 6, bottom: 6 },
        align: "center"
      }).setOrigin(0.5).setDepth(66).setVisible(false);
      this.buildBoothsForAct(ACTS[0]);
      this.setupDragHandlers();
      this.setupKeyboardHandlers();
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        if (!this.scene.isActive()) return;
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        for (const kh of this.keyHandlers) {
          this.input.keyboard?.off(kh.event, kh.fn);
        }
        this.keyHandlers = [];
      });
      this.emitHud();
      gameEvents.emit("scene:ready");
    }
    createSparkleTexture() {
      if (this.textures.exists("sparkle_gold")) return;
      const canvasTex = this.textures.createCanvas("sparkle_gold", 32, 32);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      ctx.clearRect(0, 0, 32, 32);
      const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      grad.addColorStop(0, "rgba(255, 252, 224, 1)");
      grad.addColorStop(0.35, "rgba(248, 206, 98, 0.95)");
      grad.addColorStop(1, "rgba(248, 206, 98, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(16, 16, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fffbe8";
      ctx.beginPath();
      ctx.moveTo(16, 3);
      ctx.lineTo(19, 13);
      ctx.lineTo(29, 16);
      ctx.lineTo(19, 19);
      ctx.lineTo(16, 29);
      ctx.lineTo(13, 19);
      ctx.lineTo(3, 16);
      ctx.lineTo(13, 13);
      ctx.closePath();
      ctx.fill();
      canvasTex.refresh();
    }
    buildVipScholar() {
      this.vipContainer = this.add.container(0, 0).setDepth(28).setVisible(false);
      this.vipSpotlight = this.add.graphics();
      this.vipSprite = this.add.image(0, 0, "vip_scholar").setOrigin(0.5, 0.72);
      this.vipBubble = this.add.container(0, -110);
      const bBg = this.add.graphics();
      bBg.fillStyle(16577759, 0.96);
      bBg.lineStyle(2, 13144632, 1);
      bBg.fillRoundedRect(-78, -28, 156, 48, 12);
      bBg.strokeRoundedRect(-78, -28, 156, 48, 12);
      const bTxt = this.add.text(0, -4, "\u{1F451} Rare Props\nGive 2\xD7 Bonus!", {
        fontFamily: "VarelaBody, sans-serif",
        fontSize: "12px",
        color: "#3d0c14",
        align: "center"
      }).setOrigin(0.5);
      this.vipBubble.add([bBg, bTxt]);
      this.vipContainer.add([this.vipSpotlight, this.vipSprite, this.vipBubble]);
    }
    buildBoothsForAct(act) {
      for (const b of this.booths) {
        b.container.destroy(true);
      }
      this.booths = [];
      for (const tradId of act.traditions) {
        const def = TRADITIONS[tradId];
        const container = this.add.container(0, 0).setDepth(18);
        const glowBg = this.add.graphics();
        const archSprite = this.add.image(0, -16, def.boothKey).setOrigin(0.5, 0.5);
        const plaqueBg = this.add.graphics();
        const titleText = this.add.text(0, 56, def.shortName, {
          fontFamily: "SpectralDisplay, Georgia, serif",
          fontSize: "17px",
          color: "#fff6df",
          align: "center",
          stroke: "#220a10",
          strokeThickness: 3
        }).setOrigin(0.5);
        const subText = this.add.text(0, 75, def.region, {
          fontFamily: "VarelaBody, sans-serif",
          fontSize: "11.5px",
          color: "#f2d9a4",
          align: "center"
        }).setOrigin(0.5);
        const hotkeyText = this.add.text(0, -82, `[${def.hotkey}]`, {
          fontFamily: "VarelaBody, sans-serif",
          fontSize: "12px",
          color: "#2a1409",
          backgroundColor: "#f5c969",
          padding: { left: 6, right: 6, top: 2, bottom: 2 }
        }).setOrigin(0.5).setVisible(!this.isTouchDevice);
        const hitZone = this.add.rectangle(0, 0, 160, 175, 16777215, 1e-3).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          if (this.screen !== "playing" || this.pauseReasons.size > 0) return;
          this.onBoothClicked(tradId);
        });
        hitZone.on("pointerover", () => {
          if (this.screen !== "playing") return;
          this.hoveredBoothId = tradId;
          this.redrawBoothGlows();
        });
        hitZone.on("pointerout", () => {
          if (this.hoveredBoothId === tradId) {
            this.hoveredBoothId = null;
            this.redrawBoothGlows();
          }
        });
        container.add([glowBg, archSprite, plaqueBg, titleText, subText, hotkeyText, hitZone]);
        this.booths.push({
          traditionId: tradId,
          container,
          glowBg,
          archSprite,
          plaqueBg,
          titleText,
          subText,
          hotkeyText,
          hitZone,
          baseX: 0,
          baseY: 0,
          width: 160,
          height: 175
        });
      }
    }
    layoutScene(w, h) {
      const isPortrait = h > w * 1.05;
      const bgTex = this.textures.get("theater_stage").getSourceImage();
      if (bgTex && bgTex.width > 0) {
        const scaleX = w / bgTex.width;
        const scaleY = h / bgTex.height;
        const coverScale = Math.max(scaleX, scaleY);
        this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(coverScale);
      } else {
        this.bgImage.setPosition(w * 0.5, h * 0.5).setDisplaySize(w, h);
      }
      this.beltHeight = isPortrait ? Math.min(118, h * 0.145) : Math.min(126, Math.max(94, h * 0.2));
      this.beltY = isPortrait ? h * 0.81 : h * 0.79;
      this.beltLeft = Math.max(16, w * 0.04);
      this.beltRight = w - this.beltLeft;
      this.propCardH = Math.min(106, this.beltHeight - 12);
      this.propCardW = Math.min(122, Math.max(96, this.propCardH * 1.08));
      const count = this.booths.length;
      const hideHotkeys = this.isTouchDevice || w < 640;
      if (count > 0) {
        if (isPortrait && count >= 3) {
          const cols = 2;
          const rows = Math.ceil(count / 2);
          const gridTop = h * 0.3;
          const gridBottom = h * 0.61;
          const cellW = Math.min(176, (w - 32) / 2);
          const cellH = Math.min(168, (gridBottom - gridTop) / Math.max(1, rows - 0.15));
          this.booths.forEach((b, idx) => {
            const row = Math.floor(idx / cols);
            const col = idx % cols;
            const itemsInRow = row === rows - 1 && count % 2 === 1 ? 1 : 2;
            const x = itemsInRow === 1 ? w * 0.5 : col === 0 ? w * 0.5 - cellW * 0.53 : w * 0.5 + cellW * 0.53;
            const y = rows === 1 ? (gridTop + gridBottom) * 0.5 : gridTop + row * (cellH * 1.12);
            this.applyBoothSize(b, x, y, cellW, cellH * 0.9, hideHotkeys);
          });
        } else {
          const sidePad = count >= 4 ? Math.max(36, w * 0.085) : Math.max(28, w * 0.07);
          const rightReserve = !isPortrait && count >= 3 ? Math.min(72, w * 0.055) : 0;
          const availW = w - sidePad * 2 - rightReserve;
          const slotW = availW / count;
          const boothW = Math.min(196, Math.max(122, slotW * 0.88));
          const boothH = Math.min(198, Math.max(134, h * 0.34));
          const boothY = isPortrait ? h * 0.44 : h * 0.45;
          this.booths.forEach((b, idx) => {
            const x = sidePad + slotW * (idx + 0.5);
            this.applyBoothSize(b, x, boothY, boothW, boothH, hideHotkeys);
          });
        }
      }
      for (const p of this.props) {
        if (!p.isDragging && !p.isFlying) {
          p.container.y = this.beltY;
        }
      }
      const vipScale = isPortrait ? Math.min(0.42, w / 900) : Math.min(0.56, h / 1180);
      this.vipSprite.setScale(vipScale);
      const vipX = isPortrait ? w - 58 : w - Math.max(66, w * 0.058);
      const vipY = isPortrait ? h * 0.21 : h * 0.56;
      this.vipContainer.setPosition(vipX, vipY);
      this.vipBubble.setPosition(isPortrait ? -38 : -28, -110 * vipScale - 20);
      this.vipSpotlight.clear();
      this.vipSpotlight.fillStyle(16107881, 0.08);
      this.vipSpotlight.fillEllipse(0, -10, 175 * vipScale + 44, 195 * vipScale + 48);
      this.vipSpotlight.fillStyle(16107881, 0.12);
      this.vipSpotlight.fillEllipse(0, -10, 125 * vipScale + 28, 145 * vipScale + 32);
      this.redrawBoothGlows();
      this.drawConveyor();
      this.drawLanternGlows();
    }
    applyBoothSize(b, x, y, bw, bh, hideHotkeys) {
      b.baseX = x;
      b.baseY = y;
      b.width = bw;
      b.height = bh;
      b.container.setPosition(x, y);
      const archSize = Math.min(bw * 0.8, bh * 0.7);
      b.archSprite.setDisplaySize(archSize, archSize);
      b.archSprite.setPosition(0, -bh * 0.1);
      const plaqueW = bw * 0.94;
      const plaqueH = 44;
      const plaqueY = bh * 0.32;
      const def = TRADITIONS[b.traditionId];
      b.plaqueBg.clear();
      b.plaqueBg.fillStyle(2428956, 0.92);
      b.plaqueBg.lineStyle(2, def.colorInt, 0.95);
      b.plaqueBg.fillRoundedRect(-plaqueW * 0.5, plaqueY - plaqueH * 0.5, plaqueW, plaqueH, 10);
      b.plaqueBg.strokeRoundedRect(-plaqueW * 0.5, plaqueY - plaqueH * 0.5, plaqueW, plaqueH, 10);
      b.titleText.setFontSize(bw < 145 ? "14px" : "16.5px");
      b.titleText.setPosition(0, plaqueY - 7);
      b.subText.setFontSize(bw < 145 ? "10.5px" : "11.5px");
      b.subText.setPosition(0, plaqueY + 11);
      b.hotkeyText.setPosition(0, -bh * 0.44);
      b.hotkeyText.setVisible(!hideHotkeys);
      b.hitZone.setSize(bw, bh);
      b.hitZone.setPosition(0, 0);
    }
    redrawBoothGlows() {
      const hasSelected = this.selectedPropUid !== null;
      for (const b of this.booths) {
        const def = TRADITIONS[b.traditionId];
        const isHovered = this.hoveredBoothId === b.traditionId;
        b.glowBg.clear();
        if (isHovered) {
          b.glowBg.fillStyle(16107881, 0.28);
          b.glowBg.lineStyle(3, 16107881, 0.95);
          b.glowBg.fillRoundedRect(-b.width * 0.52, -b.height * 0.52, b.width * 1.04, b.height * 1.04, 16);
          b.glowBg.strokeRoundedRect(-b.width * 0.52, -b.height * 0.52, b.width * 1.04, b.height * 1.04, 16);
        } else if (hasSelected) {
          b.glowBg.fillStyle(def.colorInt, 0.14);
          b.glowBg.lineStyle(2, def.colorInt, 0.65);
          b.glowBg.fillRoundedRect(-b.width * 0.5, -b.height * 0.5, b.width, b.height, 14);
          b.glowBg.strokeRoundedRect(-b.width * 0.5, -b.height * 0.5, b.width, b.height, 14);
        }
      }
    }
    drawLanternGlows() {
      const w = this.scale.width;
      const h = this.scale.height;
      const pulse = 0.032 + 0.018 * Math.sin(this.ambientPhase * 2.2);
      this.lanternGlowGfx.clear();
      const spots = [0.22, 0.38, 0.62, 0.78];
      const baseR = Math.min(w, h) * 0.08;
      for (let i = 0; i < spots.length; i++) {
        const lx = w * spots[i];
        const ly = h * 0.18;
        const p = pulse + 8e-3 * Math.sin(this.ambientPhase * 1.8 + i);
        this.lanternGlowGfx.fillStyle(16760405, p * 0.5);
        this.lanternGlowGfx.fillCircle(lx, ly, baseR * 1.5);
        this.lanternGlowGfx.fillStyle(16760405, p * 0.8);
        this.lanternGlowGfx.fillCircle(lx, ly, baseR * 0.95);
        this.lanternGlowGfx.fillStyle(16769177, p);
        this.lanternGlowGfx.fillCircle(lx, ly, baseR * 0.45);
      }
    }
    drawConveyor() {
      const g = this.conveyorGfx;
      g.clear();
      const left = this.beltLeft;
      const width = this.beltRight - this.beltLeft;
      const top = this.beltY - this.beltHeight * 0.5;
      const h = this.beltHeight;
      g.fillStyle(656392, 0.52);
      g.fillRoundedRect(left + 4, top + 8, width, h, 16);
      g.fillStyle(2822940, 0.94);
      g.lineStyle(3, 13144632, 0.9);
      g.fillRoundedRect(left, top, width, h, 16);
      g.strokeRoundedRect(left, top, width, h, 16);
      g.fillStyle(1575956, 0.92);
      g.fillRoundedRect(left + 8, top + 10, width - 16, h - 20, 10);
      const step = 44;
      const offset = this.beltOffset % step;
      g.lineStyle(2, 13144632, 0.34);
      for (let x = left + 18 + offset; x < this.beltRight - 18; x += step) {
        g.beginPath();
        g.moveTo(x - 6, this.beltY - 14);
        g.lineTo(x + 6, this.beltY);
        g.lineTo(x - 6, this.beltY + 14);
        g.strokePath();
      }
      g.fillStyle(7017763, 1);
      g.lineStyle(2, 16107881, 0.85);
      g.fillRoundedRect(left - 4, top + 4, 16, h - 8, 6);
      g.strokeRoundedRect(left - 4, top + 4, 16, h - 8, 6);
      g.fillRoundedRect(this.beltRight - 12, top + 4, 16, h - 8, 6);
      g.strokeRoundedRect(this.beltRight - 12, top + 4, 16, h - 8, 6);
    }
    setupDragHandlers() {
      this.input.on(
        "dragstart",
        (_pointer, gameObject) => {
          if (this.screen !== "playing" || this.pauseReasons.size > 0) return;
          const prop = this.findPropByContainer(gameObject);
          if (!prop || prop.isFlying) return;
          prop.isDragging = true;
          this.selectProp(prop.uid);
          prop.container.setDepth(55);
          this.tweens.add({
            targets: prop.container,
            scale: 1.12,
            duration: 90,
            ease: "Quad.easeOut"
          });
          soundController.playClick();
        }
      );
      this.input.on(
        "drag",
        (_pointer, gameObject, dragX, dragY) => {
          const prop = this.findPropByContainer(gameObject);
          if (!prop || !prop.isDragging) return;
          prop.container.setPosition(dragX, dragY);
          const over = this.getBoothAtPoint(dragX, dragY);
          const nextHover = over ? over.traditionId : null;
          if (nextHover !== this.hoveredBoothId) {
            this.hoveredBoothId = nextHover;
            this.redrawBoothGlows();
          }
        }
      );
      this.input.on(
        "dragend",
        (_pointer, gameObject) => {
          const prop = this.findPropByContainer(gameObject);
          if (!prop || !prop.isDragging) return;
          prop.isDragging = false;
          this.hoveredBoothId = null;
          this.redrawBoothGlows();
          const targetBooth = this.getBoothAtPoint(prop.container.x, prop.container.y);
          if (targetBooth) {
            this.submitPropToBooth(prop, targetBooth);
          } else {
            prop.container.setDepth(32);
            this.tweens.add({
              targets: prop.container,
              x: prop.beltX,
              y: this.beltY,
              scale: 1,
              duration: 180,
              ease: "Back.easeOut"
            });
          }
        }
      );
    }
    setupKeyboardHandlers() {
      const kb = this.input.keyboard;
      if (!kb) return;
      const bind = (event, fn) => {
        kb.on(event, fn);
        this.keyHandlers.push({ event, fn });
      };
      const sendToTradition = (trad) => {
        if (this.screen !== "playing" || this.pauseReasons.size > 0) return;
        const booth = this.booths.find((b) => b.traditionId === trad);
        if (!booth) return;
        const prop = this.getSelectedOrFrontProp();
        if (prop) {
          this.submitPropToBooth(prop, booth);
        }
      };
      bind("keydown-ONE", () => sendToTradition("wayang"));
      bind("keydown-TWO", () => sendToTradition("noh"));
      bind("keydown-THREE", () => sendToTradition("natya"));
      bind("keydown-FOUR", () => sendToTradition("commedia"));
    }
    findPropByContainer(obj) {
      return this.props.find((p) => p.container === obj);
    }
    getBoothAtPoint(x, y) {
      for (const b of this.booths) {
        const pad = 16;
        if (x >= b.baseX - b.width * 0.5 - pad && x <= b.baseX + b.width * 0.5 + pad && y >= b.baseY - b.height * 0.5 - pad && y <= b.baseY + b.height * 0.5 + pad) {
          return b;
        }
      }
      return void 0;
    }
    getSelectedOrFrontProp() {
      if (this.selectedPropUid !== null) {
        const sel = this.props.find((p) => p.uid === this.selectedPropUid && !p.isFlying);
        if (sel) return sel;
      }
      let front;
      for (const p of this.props) {
        if (p.isFlying) continue;
        if (!front || p.beltX > front.beltX) {
          front = p;
        }
      }
      return front;
    }
    selectProp(uid) {
      this.selectedPropUid = uid;
      for (const p of this.props) {
        p.selectRing.setVisible(p.uid === uid);
      }
      this.redrawBoothGlows();
    }
    onBoothClicked(tradId) {
      const booth = this.booths.find((b) => b.traditionId === tradId);
      if (!booth) return;
      if (this.selectedPropUid === null) {
        const front = this.getSelectedOrFrontProp();
        if (front) {
          this.submitPropToBooth(front, booth);
        }
        return;
      }
      const prop = this.props.find((p) => p.uid === this.selectedPropUid && !p.isFlying);
      if (prop) {
        this.submitPropToBooth(prop, booth);
      }
    }
    // Public API called by UIOverlay & main.ts
    startAct(actNumber) {
      const idx = Math.max(0, Math.min(ACTS.length - 1, actNumber - 1));
      this.currentAct = ACTS[idx];
      this.screen = "playing";
      this.pauseReasons.clear();
      for (const p of this.props) {
        p.container.destroy(true);
      }
      this.props = [];
      this.selectedPropUid = null;
      this.hoveredBoothId = null;
      if (actNumber === 1) {
        this.score = 0;
      }
      this.matches = 0;
      this.mistakes = 0;
      this.streak = 0;
      this.rareMatches = 0;
      this.approval = 100;
      this.timeRemaining = this.currentAct.durationSeconds;
      this.spawnTimer = 0.4;
      this.vipActive = false;
      this.vipTimer = 0;
      this.vipCooldown = this.currentAct.vipIntervalSec;
      this.vipShownThisAct = false;
      this.vipContainer.setVisible(false);
      this.guidedPracticeActive = false;
      this.guidedPropUid = null;
      this.guideGfx.setVisible(false);
      this.guideText.setVisible(false);
      this.buildBoothsForAct(this.currentAct);
      this.layoutScene(this.scale.width, this.scale.height);
      soundController.startBgm();
      soundController.playCurtain();
      const save = getSaveData();
      if (actNumber === 1 && !save.tutorialCompleted) {
        gameEvents.emit("tutorial:start");
      } else if (actNumber === 2 && !hasSeenPopup("new_tradition_commedia")) {
        markPopupSeen("new_tradition_commedia");
        gameEvents.emit("popup:show", CONCEPT_POPUPS.new_tradition_commedia);
      } else if (actNumber === 3 && !hasSeenPopup("new_tradition_natya")) {
        markPopupSeen("new_tradition_natya");
        gameEvents.emit("popup:show", CONCEPT_POPUPS.new_tradition_natya);
      } else if (actNumber === 4 && !hasSeenPopup("act_iv_encore")) {
        markPopupSeen("act_iv_encore");
        gameEvents.emit("popup:show", CONCEPT_POPUPS.act_iv_encore);
      }
      this.spawnProp(actNumber === 1 ? getPropById("blencong") : void 0, false);
      this.emitHud();
    }
    startGuidedPractice() {
      if (this.screen !== "playing" || this.currentAct.actNumber !== 1) return;
      let firstProp = this.props[0];
      if (!firstProp) {
        firstProp = this.spawnProp(getPropById("blencong"), false) ?? this.props[0];
      }
      if (!firstProp) return;
      firstProp.beltX = this.scale.width * 0.48;
      firstProp.container.setPosition(firstProp.beltX, this.beltY);
      this.selectProp(firstProp.uid);
      this.guidedPracticeActive = true;
      this.guidedPropUid = firstProp.uid;
      this.drawGuidedArrow();
    }
    drawGuidedArrow() {
      this.guideGfx.clear();
      if (!this.guidedPracticeActive) {
        this.guideGfx.setVisible(false);
        this.guideText.setVisible(false);
        return;
      }
      const prop = this.props.find((p) => p.uid === this.guidedPropUid);
      if (!prop) {
        this.guidedPracticeActive = false;
        this.guideGfx.setVisible(false);
        this.guideText.setVisible(false);
        return;
      }
      const booth = this.booths.find((b) => b.traditionId === prop.def.tradition);
      if (!booth) return;
      this.guideGfx.setVisible(true);
      this.guideText.setVisible(true);
      const sx = prop.container.x;
      const sy = prop.container.y - this.propCardH * 0.55;
      const ex = booth.baseX;
      const ey = booth.baseY + booth.height * 0.48;
      this.guideGfx.lineStyle(4, 16107881, 0.95);
      this.guideGfx.beginPath();
      this.guideGfx.moveTo(sx, sy);
      this.guideGfx.lineTo(ex, ey);
      this.guideGfx.strokePath();
      const angle = Math.atan2(ey - sy, ex - sx);
      const headLen = 14;
      this.guideGfx.fillStyle(16107881, 1);
      this.guideGfx.fillTriangle(
        ex,
        ey,
        ex - headLen * Math.cos(angle - 0.5),
        ey - headLen * Math.sin(angle - 0.5),
        ex - headLen * Math.cos(angle + 0.5),
        ey - headLen * Math.sin(angle + 0.5)
      );
      const tradName = TRADITIONS[prop.def.tradition].shortName;
      this.guideText.setText(`Try it! Drag or tap "${prop.def.shortCue}" into ${tradName}`);
      this.guideText.setPosition(this.scale.width * 0.5, Math.min(this.beltY - this.beltHeight * 0.72, (sy + ey) * 0.5));
    }
    pauseForModal(reason) {
      this.pauseReasons.add(reason);
      if (this.screen === "playing") {
        this.screen = "paused";
        this.emitHud();
      }
    }
    resumeFromModal(reason) {
      this.pauseReasons.delete(reason);
      if (this.pauseReasons.size === 0 && this.screen === "paused") {
        this.screen = "playing";
        this.emitHud();
      }
    }
    returnToTitle() {
      this.pauseReasons.clear();
      this.screen = "title";
      for (const p of this.props) {
        p.container.destroy(true);
      }
      this.props = [];
      this.selectedPropUid = null;
      this.vipActive = false;
      this.vipContainer.setVisible(false);
      this.guidedPracticeActive = false;
      this.guideGfx.setVisible(false);
      this.guideText.setVisible(false);
      this.emitHud();
    }
    spawnProp(forcedDef, forceRare) {
      const pool = getPropsForTraditions(this.currentAct.traditions);
      if (pool.length === 0) return null;
      const spawnX = this.beltLeft + this.propCardW * 0.56;
      for (const existing of this.props) {
        if (!existing.isDragging && !existing.isFlying && existing.beltX < spawnX + this.propCardW + 18) {
          return null;
        }
      }
      const def = forcedDef ?? pool[Math.floor(Math.random() * pool.length)];
      const wantRare = forceRare !== void 0 ? forceRare : def.rareCapable && this.currentAct.rareChance > 0 && Math.random() < (this.vipActive ? Math.min(0.65, this.currentAct.rareChance + 0.25) : this.currentAct.rareChance);
      const uid = this.nextPropUid++;
      const container = this.add.container(spawnX, this.beltY).setDepth(32);
      const w = this.propCardW;
      const h = this.propCardH;
      const rareAura = this.add.graphics();
      if (wantRare) {
        rareAura.fillStyle(16107881, 0.28);
        rareAura.fillRoundedRect(-w * 0.56, -h * 0.56, w * 1.12, h * 1.12, 16);
      }
      const cardBg = this.add.graphics();
      cardBg.fillStyle(wantRare ? 16774612 : 16445655, 0.98);
      cardBg.lineStyle(wantRare ? 3 : 2, wantRare ? 16103470 : 10251053, 1);
      cardBg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 12);
      cardBg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 12);
      const selectRing = this.add.graphics();
      selectRing.lineStyle(3.5, 16107881, 1);
      selectRing.strokeRoundedRect(-w * 0.53, -h * 0.53, w * 1.06, h * 1.06, 14);
      selectRing.setVisible(false);
      const iconSprite = this.add.image(0, -10, def.sheetKey, def.frameIndex);
      const targetIconSize = Math.min(64, h * 0.58);
      if (def.sheetKey === "props_commedia") {
        iconSprite.setOrigin(0.5, 0.5);
        iconSprite.setScale(targetIconSize / 210);
      } else {
        iconSprite.setOrigin(0.5, 0.72);
        iconSprite.setScale(targetIconSize / 235);
      }
      const labelText = this.add.text(0, h * 0.34, def.shortCue, {
        fontFamily: "VarelaBody, sans-serif",
        fontSize: w < 108 ? "11px" : "12.5px",
        color: "#2a1810",
        align: "center",
        wordWrap: { width: w - 10 }
      }).setOrigin(0.5);
      container.add([rareAura, cardBg, selectRing, iconSprite, labelText]);
      let rareBadge;
      if (wantRare) {
        rareBadge = this.add.text(w * 0.42, -h * 0.44, "\u{1F451}", {
          fontSize: "18px"
        }).setOrigin(0.5);
        container.add(rareBadge);
      }
      container.setSize(w, h);
      container.setInteractive({ useHandCursor: true, draggable: true });
      this.input.setDraggable(container);
      container.on("pointerdown", () => {
        if (this.screen !== "playing" || this.pauseReasons.size > 0) return;
        this.selectProp(uid);
        soundController.playClick();
      });
      const prop = {
        uid,
        def,
        isRare: wantRare,
        container,
        cardBg,
        selectRing,
        rareAura,
        iconSprite,
        labelText,
        rareBadge,
        beltX: spawnX,
        isDragging: false,
        isFlying: false,
        loopedOnce: false
      };
      this.props.push(prop);
      recordDiscoveredProp(def.id);
      container.setScale(0.75);
      this.tweens.add({
        targets: container,
        scale: 1,
        duration: 180,
        ease: "Back.easeOut"
      });
      return prop;
    }
    submitPropToBooth(prop, booth) {
      if (prop.isFlying) return;
      prop.isFlying = true;
      prop.container.disableInteractive();
      if (this.selectedPropUid === prop.uid) {
        this.selectProp(null);
      }
      if (this.guidedPracticeActive && prop.uid === this.guidedPropUid) {
        this.guidedPracticeActive = false;
        this.guidedPropUid = null;
        this.guideGfx.setVisible(false);
        this.guideText.setVisible(false);
      }
      const isCorrect = prop.def.tradition === booth.traditionId;
      this.tweens.add({
        targets: prop.container,
        x: booth.baseX,
        y: booth.baseY - 12,
        scale: 0.45,
        alpha: 0.25,
        duration: 210,
        ease: "Quad.easeIn",
        onComplete: () => {
          this.removeProp(prop);
          if (isCorrect) {
            this.handleCorrectMatch(prop, booth);
          } else {
            this.handleWrongMatch(prop, booth);
          }
        }
      });
    }
    removeProp(prop) {
      const idx = this.props.indexOf(prop);
      if (idx !== -1) this.props.splice(idx, 1);
      prop.container.destroy(true);
    }
    handleCorrectMatch(prop, booth) {
      this.matches += 1;
      this.streak += 1;
      const isVipRareBonus = prop.isRare && this.vipActive;
      const isRare = prop.isRare;
      const basePts = 100;
      const streakBonus = Math.min(80, (this.streak - 1) * 15);
      const totalPts = isVipRareBonus ? (basePts + streakBonus) * 2 + 100 : isRare ? basePts + streakBonus + 75 : basePts + streakBonus;
      this.score += totalPts;
      if (isRare) {
        this.rareMatches += 1;
      }
      if (isVipRareBonus) {
        this.approval = Math.min(100, this.approval + 12);
        soundController.playRareChime();
        this.spawnGoldenSparkles(booth.baseX, booth.baseY, 32);
        this.spawnFloatingText(booth.baseX, booth.baseY - 38, `+${totalPts} \u{1F451} VIP RARE!`, "#ffe585", 22);
        gameEvents.emit("hint:show", {
          text: `\u{1F451} VIP Scholar Applauds! ${prop.def.name}: ${prop.def.plainDefinition}`,
          kind: "ok"
        });
      } else if (isRare) {
        this.approval = Math.min(100, this.approval + 6);
        soundController.playRareChime();
        this.spawnGoldenSparkles(booth.baseX, booth.baseY, 22);
        this.spawnFloatingText(booth.baseX, booth.baseY - 36, `+${totalPts} \u2728 RARE!`, "#ffe07d", 20);
      } else {
        this.approval = Math.min(100, this.approval + 3);
        soundController.playGong();
        this.spawnGoldenSparkles(booth.baseX, booth.baseY, 14);
        this.spawnFloatingText(booth.baseX, booth.baseY - 32, `+${totalPts}`, "#fff3cf", 18);
      }
      this.tweens.add({
        targets: booth.container,
        scaleX: 1.08,
        scaleY: 1.08,
        duration: 110,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      if (navigator.vibrate) {
        navigator.vibrate(14);
      }
      gameEvents.emit("tradition:matched", booth.traditionId);
      this.emitHud();
      if (this.matches >= this.currentAct.targetMatches) {
        this.completeAct();
      }
    }
    handleWrongMatch(prop, booth) {
      this.mistakes += 1;
      this.streak = 0;
      this.approval = Math.max(0, this.approval - 12);
      soundController.playMistake();
      this.spawnFloatingText(booth.baseX, booth.baseY - 30, "-12% Approval", "#ff8e8e", 17);
      this.tweens.add({
        targets: booth.container,
        x: booth.baseX + 7,
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          booth.container.x = booth.baseX;
        }
      });
      gameEvents.emit("hint:show", {
        text: `\u{1F4A1} ${prop.def.wrongMatchHint}`,
        kind: "err"
      });
      this.emitHud();
      if (this.approval <= 0) {
        this.triggerGameOver("approval");
      }
    }
    spawnGoldenSparkles(x, y, count) {
      const emitter = this.add.particles(x, y, "sparkle_gold", {
        speed: { min: 65, max: 210 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 450, max: 850 },
        gravityY: 120,
        blendMode: "ADD",
        emitting: false
      });
      emitter.setDepth(60);
      emitter.explode(count);
      this.time.delayedCall(950, () => emitter.destroy());
    }
    spawnFloatingText(x, y, msg, color, size) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: "SpectralDisplay, Georgia, serif",
        fontSize: `${size}px`,
        color,
        stroke: "#24090e",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(62);
      this.tweens.add({
        targets: txt,
        y: y - 56,
        alpha: 0,
        duration: 900,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    startVipVisit() {
      this.vipActive = true;
      this.vipTimer = this.currentAct.vipDurationSec;
      this.vipShownThisAct = true;
      this.vipContainer.setVisible(true);
      this.vipContainer.setAlpha(0);
      this.tweens.add({
        targets: this.vipContainer,
        alpha: 1,
        duration: 380,
        ease: "Quad.easeOut"
      });
      soundController.playVipFanfare();
      const rarePool = getPropsForTraditions(this.currentAct.traditions).filter((p) => p.rareCapable);
      if (rarePool.length > 0) {
        const pick = rarePool[Math.floor(Math.random() * rarePool.length)];
        this.spawnProp(pick, true);
      }
      if (!hasSeenPopup("vip_scholar_first")) {
        markPopupSeen("vip_scholar_first");
        gameEvents.emit("popup:show", CONCEPT_POPUPS.vip_scholar_first);
      } else {
        gameEvents.emit("hint:show", {
          text: "\u{1F451} VIP Scholar has arrived! Match golden Rare Classical props for 2\xD7 bonus!",
          kind: "info"
        });
      }
      this.emitHud();
    }
    endVipVisit() {
      this.vipActive = false;
      this.vipCooldown = this.currentAct.vipIntervalSec;
      this.tweens.add({
        targets: this.vipContainer,
        alpha: 0,
        duration: 320,
        onComplete: () => {
          if (!this.vipActive) this.vipContainer.setVisible(false);
        }
      });
      this.emitHud();
    }
    completeAct() {
      const isFinal = this.currentAct.actNumber >= ACTS.length;
      this.screen = isFinal ? "victory" : "act_complete";
      soundController.playCurtain();
      this.spawnGoldenSparkles(this.scale.width * 0.5, this.scale.height * 0.42, 42);
      const nextUnlocked = Math.min(ACTS.length, this.currentAct.actNumber + 1);
      recordProgress(this.score, nextUnlocked);
      this.emitHud();
      gameEvents.emit("act:complete", {
        actNumber: this.currentAct.actNumber,
        isFinalAct: isFinal,
        score: this.score,
        matches: this.matches,
        mistakes: this.mistakes,
        rareMatches: this.rareMatches,
        approval: this.approval,
        realWorldFocus: this.currentAct.realWorldFocus
      });
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      soundController.playMistake();
      recordProgress(this.score, this.currentAct.actNumber);
      this.emitHud();
      gameEvents.emit("game:over", {
        reason,
        actNumber: this.currentAct.actNumber,
        score: this.score,
        matches: this.matches,
        targetMatches: this.currentAct.targetMatches,
        mistakes: this.mistakes
      });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.simStep(dt);
    }
    simStep(dt) {
      this.ambientPhase += dt;
      this.drawLanternGlows();
      if (this.screen !== "playing" || this.pauseReasons.size > 0) {
        return;
      }
      if (this.guidedPracticeActive) {
        this.drawGuidedArrow();
        return;
      }
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.triggerGameOver("time");
        return;
      }
      const speed = this.currentAct.conveyorSpeed;
      this.beltOffset += speed * dt;
      this.drawConveyor();
      const exitX = this.beltRight - this.propCardW * 0.45;
      for (let i = this.props.length - 1; i >= 0; i--) {
        const p = this.props[i];
        if (p.isDragging || p.isFlying) continue;
        p.beltX += speed * dt;
        p.container.x = p.beltX;
        p.container.y = this.beltY + Math.sin(this.ambientPhase * 4 + p.uid) * 2;
        if (p.beltX > exitX) {
          if (this.currentAct.actNumber === 1 && !p.loopedOnce) {
            p.loopedOnce = true;
            p.beltX = this.beltLeft + this.propCardW * 0.55;
            p.container.x = p.beltX;
          } else {
            if (this.selectedPropUid === p.uid) {
              this.selectProp(null);
            }
            this.removeProp(p);
            this.approval = Math.max(0, this.approval - 8);
            this.streak = 0;
            soundController.playMistake();
            gameEvents.emit("hint:show", {
              text: `\u23F1 "${p.def.shortCue}" missed its stage cue! (-8% Approval)`,
              kind: "err"
            });
            if (this.approval <= 0) {
              this.triggerGameOver("approval");
              return;
            }
          }
        }
      }
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.props.length < this.currentAct.maxOnBelt) {
        const spawned = this.spawnProp();
        if (spawned) {
          this.spawnTimer = this.currentAct.spawnIntervalSec;
        } else {
          this.spawnTimer = 0.5;
        }
      }
      if (this.currentAct.vipDurationSec > 0) {
        if (this.vipActive) {
          this.vipTimer -= dt;
          if (this.vipTimer <= 0) {
            this.endVipVisit();
          }
        } else {
          this.vipCooldown -= dt;
          if (this.vipCooldown <= 0 || !this.vipShownThisAct && this.matches >= 3) {
            this.startVipVisit();
          }
        }
      }
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.15) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        actNumber: this.currentAct.actNumber,
        actRoman: this.currentAct.roman,
        actTitle: this.currentAct.title,
        score: this.score,
        highScore: Math.max(this.score, getSaveData().highScore),
        matches: this.matches,
        targetMatches: this.currentAct.targetMatches,
        mistakes: this.mistakes,
        streak: this.streak,
        rareMatches: this.rareMatches,
        approval: this.approval,
        timeRemaining: this.timeRemaining,
        durationSeconds: this.currentAct.durationSeconds,
        vipActive: this.vipActive,
        vipTimeRemaining: this.vipTimer,
        activeTraditions: [...this.currentAct.traditions],
        propsOnBelt: this.props.length
      };
    }
    emitHud() {
      gameEvents.emit("hud:update", this.getSnapshot());
    }
  };

  // src/ui/UIOverlay.ts
  var UIOverlay = class {
    actions;
    hudBar;
    titleScreen;
    btnStart;
    btnContinue;
    btnTitleGlossary;
    titleControlsNote;
    hudActLabel;
    hudGoalValue;
    hudTimerValue;
    hudTimerFill;
    hudApprovalValue;
    hudApprovalFill;
    hudScoreValue;
    btnGlossary;
    btnMute;
    muteIcon;
    btnPause;
    pauseIcon;
    vipBanner;
    vipBannerText;
    hintBanner;
    hintTimer = null;
    modalBackdrop;
    modalCard;
    glossaryTab = "wayang";
    activeModalReason = null;
    lastScreen = "title";
    sceneReady = false;
    pendingStartAct = null;
    constructor(actions) {
      this.actions = actions;
      this.hudBar = document.getElementById("hud-bar");
      this.titleScreen = document.getElementById("title-screen");
      this.btnStart = document.getElementById("btn-start-game");
      this.btnContinue = document.getElementById("btn-continue-game");
      this.btnTitleGlossary = document.getElementById("btn-title-glossary");
      this.titleControlsNote = document.getElementById("title-controls-note");
      this.hudActLabel = document.getElementById("hud-act-label");
      this.hudGoalValue = document.getElementById("hud-goal-value");
      this.hudTimerValue = document.getElementById("hud-timer-value");
      this.hudTimerFill = document.getElementById("hud-timer-fill");
      this.hudApprovalValue = document.getElementById("hud-approval-value");
      this.hudApprovalFill = document.getElementById("hud-approval-fill");
      this.hudScoreValue = document.getElementById("hud-score-value");
      this.btnGlossary = document.getElementById("btn-glossary");
      this.btnMute = document.getElementById("btn-mute");
      this.muteIcon = document.getElementById("mute-icon");
      this.btnPause = document.getElementById("btn-pause");
      this.pauseIcon = document.getElementById("pause-icon");
      this.vipBanner = document.getElementById("vip-banner");
      this.vipBannerText = document.getElementById("vip-banner-text");
      this.hintBanner = document.getElementById("hint-banner");
      this.modalBackdrop = document.getElementById("modal-backdrop");
      this.modalCard = document.getElementById("modal-card");
      this.updatePointerCopy();
      this.refreshTitleButtons();
      this.syncMuteIcon();
      this.bindDomEvents();
      this.bindGameEvents();
    }
    updatePointerCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isTouch) {
        this.titleControlsNote.textContent = "Drag props into booths, or tap a prop and tap its matching booth";
      } else {
        this.titleControlsNote.textContent = "Drag props into booths, click prop + booth, or press keys 1\u20134";
      }
    }
    refreshTitleButtons() {
      const save = getSaveData();
      if (save.unlockedAct > 1) {
        this.btnContinue.classList.remove("hidden");
        const act = ACTS[save.unlockedAct - 1] ?? ACTS[0];
        this.btnContinue.textContent = `Continue ${act.roman}`;
      } else {
        this.btnContinue.classList.add("hidden");
      }
    }
    bindDomEvents() {
      const triggerStart = (actNum) => {
        soundController.unlockAndLoad();
        soundController.playClick();
        this.titleScreen.classList.add("hidden");
        if (this.sceneReady) {
          this.actions.startAct(actNum);
        } else {
          this.pendingStartAct = actNum;
        }
      };
      this.btnStart.addEventListener("click", () => triggerStart(1));
      this.btnContinue.addEventListener("click", () => {
        const save = getSaveData();
        triggerStart(save.unlockedAct);
      });
      this.btnTitleGlossary.addEventListener("click", () => {
        soundController.unlockAndLoad();
        soundController.playClick();
        this.openGlossary();
      });
      this.btnGlossary.addEventListener("click", () => {
        soundController.playClick();
        this.openGlossary();
      });
      this.btnMute.addEventListener("click", () => {
        soundController.toggleMute();
        this.syncMuteIcon();
      });
      this.btnPause.addEventListener("click", () => {
        soundController.playClick();
        if (this.activeModalReason === "pause") {
          this.closeModal();
        } else if (!this.activeModalReason) {
          this.openPauseModal();
        }
      });
    }
    bindGameEvents() {
      gameEvents.on("scene:ready", () => {
        this.sceneReady = true;
        if (this.pendingStartAct !== null) {
          const act = this.pendingStartAct;
          this.pendingStartAct = null;
          this.actions.startAct(act);
        }
      });
      gameEvents.on("hud:update", (snap) => this.renderHud(snap));
      gameEvents.on("hint:show", ({ text, kind }) => this.showHint(text, kind));
      gameEvents.on("popup:show", (data) => this.showConceptPopup(data));
      gameEvents.on("tutorial:start", () => this.showTutorialStep(0));
      gameEvents.on("act:complete", (payload) => this.showActCompleteModal(payload));
      gameEvents.on("game:over", (payload) => this.showGameOverModal(payload));
    }
    syncMuteIcon() {
      this.muteIcon.textContent = soundController.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    renderHud(snap) {
      this.lastScreen = snap.screen;
      if (snap.screen === "title") {
        this.hudBar.classList.add("hidden");
        this.vipBanner.classList.add("hidden");
        this.hintBanner.classList.add("hidden");
        this.titleScreen.classList.remove("hidden");
        this.refreshTitleButtons();
        return;
      }
      this.titleScreen.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.hudActLabel.textContent = `${snap.actRoman}`;
      this.hudGoalValue.textContent = `${snap.matches} / ${snap.targetMatches}`;
      const secs = Math.max(0, Math.ceil(snap.timeRemaining));
      this.hudTimerValue.textContent = `${secs}s`;
      const timePct = Math.max(0, Math.min(100, snap.timeRemaining / Math.max(1, snap.durationSeconds) * 100));
      this.hudTimerFill.style.width = `${timePct}%`;
      this.hudTimerFill.style.background = timePct > 35 ? "#f5c969" : timePct > 18 ? "#e69d35" : "#d94c52";
      const app = Math.max(0, Math.round(snap.approval));
      this.hudApprovalValue.textContent = `${app}%`;
      this.hudApprovalFill.style.width = `${app}%`;
      this.hudApprovalFill.style.background = app >= 60 ? "#38a86b" : app >= 30 ? "#e69d35" : "#d94c52";
      this.hudScoreValue.textContent = snap.streak >= 3 ? `${snap.score} (\u{1F525}${snap.streak})` : `${snap.score}`;
      if (snap.vipActive) {
        this.vipBanner.classList.remove("hidden");
        this.vipBannerText.textContent = `VIP Scholar Watching (${Math.ceil(snap.vipTimeRemaining)}s) \u2014 Match Rare Golden Props for Bonus!`;
      } else {
        this.vipBanner.classList.add("hidden");
      }
      this.pauseIcon.textContent = snap.screen === "paused" ? "\u25B6" : "\u23F8";
    }
    showHint(text, kind) {
      this.hintBanner.textContent = text;
      this.hintBanner.classList.remove("hidden", "hint-ok", "hint-err");
      if (kind === "ok") this.hintBanner.classList.add("hint-ok");
      if (kind === "err") this.hintBanner.classList.add("hint-err");
      if (this.hintTimer !== null) {
        window.clearTimeout(this.hintTimer);
      }
      this.hintTimer = window.setTimeout(() => {
        this.hintBanner.classList.add("hidden");
        this.hintTimer = null;
      }, kind === "err" ? 4600 : 2800);
    }
    openModal(reason, html, wide = false) {
      this.activeModalReason = reason;
      if (this.lastScreen === "playing") {
        this.actions.pauseForModal(reason);
      }
      this.modalCard.className = wide ? "parchment-modal glossary-modal" : "parchment-modal";
      this.modalCard.innerHTML = html;
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      const prev = this.activeModalReason;
      this.activeModalReason = null;
      this.modalBackdrop.classList.add("hidden");
      this.modalCard.innerHTML = "";
      if (prev) {
        this.actions.resumeFromModal(prev);
      }
    }
    showTutorialStep(stepIndex) {
      const step = TUTORIAL_STEPS[stepIndex];
      if (!step) {
        markTutorialCompleted();
        this.closeModal();
        this.actions.startGuidedPractice();
        return;
      }
      const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
      const badgeHtml = step.imageSrc ? `<img src="${step.imageSrc}" alt="" />` : `<span>${step.icon}</span>`;
      this.openModal(
        "tutorial",
        `
      <div class="modal-header">
        <div class="modal-badge">${badgeHtml}</div>
        <div>
          <div class="modal-eyebrow">${step.eyebrow}</div>
          <h2 class="modal-title">${step.title}</h2>
        </div>
      </div>
      <div class="modal-body">${step.body}</div>
      <div class="vocab-box">
        <strong>Key Term \u2014 ${step.vocabTerm}:</strong> ${step.vocabDef}
      </div>
      <div class="modal-footer">
        <span class="step-dots">Step ${stepIndex + 1} of ${TUTORIAL_STEPS.length}</span>
        <button class="secondary-cta" id="tut-skip" type="button">Skip Guide</button>
        <button class="primary-cta" id="tut-next" type="button">${isLast ? "Try First Match!" : "Next \u2192"}</button>
      </div>
      `
      );
      document.getElementById("tut-skip")?.addEventListener("click", () => {
        soundController.playClick();
        markTutorialCompleted();
        this.closeModal();
      });
      document.getElementById("tut-next")?.addEventListener("click", () => {
        soundController.playClick();
        if (isLast) {
          markTutorialCompleted();
          this.closeModal();
          this.actions.startGuidedPractice();
        } else {
          this.showTutorialStep(stepIndex + 1);
        }
      });
    }
    showConceptPopup(data) {
      const badgeHtml = data.imageSrc ? `<img src="${data.imageSrc}" alt="" />` : `<span>${data.icon ?? "\u{1F3AD}"}</span>`;
      const vocabHtml = data.vocabTerm && data.vocabDef ? `<div class="vocab-box"><strong>Vocabulary \u2014 ${data.vocabTerm}:</strong> ${data.vocabDef}</div>` : "";
      this.openModal(
        `popup:${data.id}`,
        `
      <div class="modal-header">
        <div class="modal-badge">${badgeHtml}</div>
        <div>
          <div class="modal-eyebrow">${data.eyebrow}</div>
          <h2 class="modal-title">${data.title}</h2>
        </div>
      </div>
      <div class="modal-body">${data.body}</div>
      ${vocabHtml}
      <div class="modal-footer">
        <button class="primary-cta" id="popup-ok" type="button">${data.ctaLabel ?? "Got It! Continue"}</button>
      </div>
      `
      );
      document.getElementById("popup-ok")?.addEventListener("click", () => {
        soundController.playClick();
        this.closeModal();
        data.onClose?.();
      });
    }
    openGlossary(initialTab) {
      if (initialTab) this.glossaryTab = initialTab;
      this.renderGlossaryModal();
    }
    renderGlossaryModal() {
      const trad = TRADITIONS[this.glossaryTab];
      const items = PROP_ELEMENTS.filter((p) => p.tradition === this.glossaryTab);
      const tabsHtml = TRADITION_ORDER.map((id) => {
        const t = TRADITIONS[id];
        const active = id === this.glossaryTab ? "active" : "";
        return `<button class="glossary-tab ${active}" data-tab="${id}" type="button">${t.icon} ${t.shortName}</button>`;
      }).join("");
      const cardsHtml = items.map(
        (item) => `
      <div class="glossary-item">
        <h4>${item.name}${item.rareCapable ? " \u{1F451}" : ""}</h4>
        <div>${item.plainDefinition}</div>
        <div class="glossary-workflow"><strong>Real-World Stagecraft:</strong> ${item.realWorldWorkflow}</div>
      </div>
      `
      ).join("");
      this.openModal(
        "glossary",
        `
      <div class="modal-header">
        <div class="modal-badge">\u{1F4D6}</div>
        <div>
          <div class="modal-eyebrow">Curator's Program &amp; Field Guide</div>
          <h2 class="modal-title">${trad.name} (${trad.region})</h2>
        </div>
      </div>
      <div class="glossary-tabs">${tabsHtml}</div>
      <div class="vocab-box" style="margin-bottom:10px;">
        <strong>Tradition Overview:</strong> ${trad.summary}<br/>
        <strong>Festival Crew Role:</strong> ${trad.realWorldRole}
      </div>
      <div class="glossary-list">${cardsHtml}</div>
      <div class="modal-footer">
        <button class="primary-cta" id="glossary-close" type="button">Back to Stage</button>
      </div>
      `,
        true
      );
      this.modalCard.querySelectorAll(".glossary-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          soundController.playClick();
          const tab = btn.dataset.tab;
          if (tab) {
            this.glossaryTab = tab;
            this.renderGlossaryModal();
          }
        });
      });
      document.getElementById("glossary-close")?.addEventListener("click", () => {
        soundController.playClick();
        this.closeModal();
      });
    }
    openPauseModal() {
      this.openModal(
        "pause",
        `
      <div class="modal-header">
        <div class="modal-badge">\u23F8</div>
        <div>
          <div class="modal-eyebrow">Intermission</div>
          <h2 class="modal-title">Stage Paused</h2>
        </div>
      </div>
      <div class="modal-body">
        Take a breather backstage! You can review the Curator\u2019s Program &amp; Glossary anytime without losing Curtain Time.
      </div>
      <div class="modal-footer">
        <button class="secondary-cta" id="pause-title" type="button">Title Screen</button>
        <button class="secondary-cta" id="pause-glossary" type="button">\u{1F4D6} Glossary</button>
        <button class="primary-cta" id="pause-resume" type="button">Resume Show</button>
      </div>
      `
      );
      document.getElementById("pause-resume")?.addEventListener("click", () => {
        soundController.playClick();
        this.closeModal();
      });
      document.getElementById("pause-glossary")?.addEventListener("click", () => {
        soundController.playClick();
        this.openGlossary();
      });
      document.getElementById("pause-title")?.addEventListener("click", () => {
        soundController.playClick();
        this.closeModal();
        this.actions.returnToTitle();
      });
    }
    showActCompleteModal(payload) {
      const act = ACTS[payload.actNumber - 1] ?? ACTS[0];
      const totalAttempts = Math.max(1, payload.matches + payload.mistakes);
      const accuracy = Math.round(payload.matches / totalAttempts * 100);
      const rank = accuracy >= 92 ? "Master Curator" : accuracy >= 78 ? "Lead Stage Manager" : "Festival Apprentice";
      const nextActNum = payload.actNumber + 1;
      const primaryText = payload.isFinalAct ? "Play Encore Again" : `Start Act ${ACTS[nextActNum - 1]?.roman ?? nextActNum}`;
      this.openModal(
        "summary",
        `
      <div class="modal-header">
        <div class="modal-badge">${payload.isFinalAct ? "\u{1F3C6}" : "\u{1F31F}"}</div>
        <div>
          <div class="modal-eyebrow">${payload.isFinalAct ? "Standing Ovation!" : `${act.roman} Complete`}</div>
          <h2 class="modal-title">${payload.isFinalAct ? "World Festival Triumph!" : act.title}</h2>
        </div>
      </div>
      <div class="modal-body">
        Bravo! You earned the curator rank of <strong>${rank}</strong> with ${Math.round(payload.approval)}% Audience Approval.
      </div>
      <div class="summary-stats">
        <div class="stat-card"><span class="stat-num">${payload.score}</span><span class="stat-lbl">Score</span></div>
        <div class="stat-card"><span class="stat-num">${accuracy}%</span><span class="stat-lbl">Accuracy</span></div>
        <div class="stat-card"><span class="stat-num">${payload.rareMatches}</span><span class="stat-lbl">Rare VIP Gems</span></div>
      </div>
      <div class="vocab-box">
        <strong>Real-World Stagecraft Connection:</strong> ${payload.realWorldFocus}
      </div>
      <div class="modal-footer">
        <button class="secondary-cta" id="sum-glossary" type="button">\u{1F4D6} Glossary</button>
        <button class="primary-cta" id="sum-next" type="button">${primaryText}</button>
      </div>
      `
      );
      document.getElementById("sum-glossary")?.addEventListener("click", () => {
        soundController.playClick();
        this.openGlossary();
      });
      document.getElementById("sum-next")?.addEventListener("click", () => {
        soundController.playClick();
        this.activeModalReason = null;
        this.modalBackdrop.classList.add("hidden");
        this.actions.startAct(payload.isFinalAct ? 1 : nextActNum);
      });
    }
    showGameOverModal(payload) {
      const act = ACTS[payload.actNumber - 1] ?? ACTS[0];
      const headline = payload.reason === "approval" ? "The Audience Grew Restless!" : "The Curtain Fell!";
      const desc = payload.reason === "approval" ? "Audience Approval reached 0%. Check the Curator\u2019s Program & Glossary to brush up on each tradition\u2019s signature props, then try this act again!" : `Time ran out with ${payload.matches} of ${payload.targetMatches} props staged. You\u2019re so close\u2014give ${act.roman} another run!`;
      this.openModal(
        "gameover",
        `
      <div class="modal-header">
        <div class="modal-badge">\u{1F3AD}</div>
        <div>
          <div class="modal-eyebrow">Curtain Call \u2014 ${act.roman}</div>
          <h2 class="modal-title">${headline}</h2>
        </div>
      </div>
      <div class="modal-body">${desc}</div>
      <div class="summary-stats">
        <div class="stat-card"><span class="stat-num">${payload.score}</span><span class="stat-lbl">Score</span></div>
        <div class="stat-card"><span class="stat-num">${payload.matches}/${payload.targetMatches}</span><span class="stat-lbl">Matched</span></div>
        <div class="stat-card"><span class="stat-num">${payload.mistakes}</span><span class="stat-lbl">Mistakes</span></div>
      </div>
      <div class="modal-footer">
        <button class="secondary-cta" id="go-glossary" type="button">\u{1F4D6} Review Glossary</button>
        <button class="primary-cta" id="go-retry" type="button">Retry ${act.roman}</button>
      </div>
      `
      );
      document.getElementById("go-glossary")?.addEventListener("click", () => {
        soundController.playClick();
        this.openGlossary();
      });
      document.getElementById("go-retry")?.addEventListener("click", () => {
        soundController.playClick();
        this.activeModalReason = null;
        this.modalBackdrop.classList.add("hidden");
        this.actions.startAct(payload.actNumber);
      });
    }
  };

  // src/main.ts
  async function waitForFonts() {
    if (!document.fonts?.ready) return;
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 1500))
    ]);
  }
  async function bootstrap() {
    await Promise.all([waitForFonts(), hydrateSaveData()]);
    initAutoSave();
    let stageScene = null;
    const ui = new UIOverlay({
      startAct: (actNum) => {
        stageScene?.startAct(actNum);
      },
      pauseForModal: (reason) => {
        stageScene?.pauseForModal(reason);
      },
      resumeFromModal: (reason) => {
        stageScene?.resumeFromModal(reason);
      },
      toggleUserPause: () => {
      },
      returnToTitle: () => {
        stageScene?.returnToTitle();
      },
      startGuidedPractice: () => {
        stageScene?.startGuidedPractice();
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      backgroundColor: "#140b12",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [StageScene],
      callbacks: {
        postBoot: (game) => {
          stageScene = game.scene.getScene("StageScene");
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      }
    };
    const phaserGame = new import_phaser2.default.Game(config);
    const unlockOnce = () => {
      soundController.unlockAndLoad();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    const handle = {
      get state() {
        const snap = stageScene?.getSnapshot();
        const rawScreen = snap?.screen ?? "title";
        const normalizedScreen = rawScreen === "title" ? "title" : rawScreen === "gameover" ? "gameover" : "playing";
        return {
          screen: normalizedScreen,
          detailedScreen: rawScreen,
          score: snap?.score ?? 0,
          lives: Math.max(0, Math.ceil((snap?.approval ?? 100) / 20)),
          actNumber: snap?.actNumber ?? 1,
          approval: snap?.approval ?? 100,
          matches: snap?.matches ?? 0,
          targetMatches: snap?.targetMatches ?? 6,
          timeRemaining: snap?.timeRemaining ?? 70,
          vipActive: snap?.vipActive ?? false,
          propsOnBelt: snap?.propsOnBelt ?? 0,
          player: { x: 0, y: 0 }
        };
      },
      sim(seconds) {
        if (!stageScene) return;
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stageScene.simStep(dt);
        }
      },
      pause() {
        stageScene?.pauseForModal("external");
      },
      resume() {
        stageScene?.resumeFromModal("external");
      },
      startAct(actNumber = 1) {
        stageScene?.startAct(actNumber);
      },
      openGlossary() {
        ui.openGlossary();
      }
    };
    window.game = handle;
    void phaserGame;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUo1RlF3UC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NvdW5kQ29udHJvbGxlci50cyIsICIuLi9zcmMvc2NlbmVzL1N0YWdlU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvdGhlYXRlckRhdGEudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZXZlbnRzLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIiwgIi4uL3NyYy91aS9VSU92ZXJsYXkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IHNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8vc291bmRDb250cm9sbGVyJztcbmltcG9ydCB7IFN0YWdlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TdGFnZVNjZW5lJztcbmltcG9ydCB7IGh5ZHJhdGVTYXZlRGF0YSwgaW5pdEF1dG9TYXZlIH0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVUlPdmVybGF5IH0gZnJvbSAnLi91aS9VSU92ZXJsYXknO1xuXG5hc3luYyBmdW5jdGlvbiB3YWl0Rm9yRm9udHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmICghZG9jdW1lbnQuZm9udHM/LnJlYWR5KSByZXR1cm47XG4gIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHdpbmRvdy5zZXRUaW1lb3V0KHJlc29sdmUsIDE1MDApKSxcbiAgXSk7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgUHJvbWlzZS5hbGwoW3dhaXRGb3JGb250cygpLCBoeWRyYXRlU2F2ZURhdGEoKV0pO1xuICBpbml0QXV0b1NhdmUoKTtcblxuICBsZXQgc3RhZ2VTY2VuZTogU3RhZ2VTY2VuZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IHVpID0gbmV3IFVJT3ZlcmxheSh7XG4gICAgc3RhcnRBY3Q6IChhY3ROdW06IG51bWJlcikgPT4ge1xuICAgICAgc3RhZ2VTY2VuZT8uc3RhcnRBY3QoYWN0TnVtKTtcbiAgICB9LFxuICAgIHBhdXNlRm9yTW9kYWw6IChyZWFzb246IHN0cmluZykgPT4ge1xuICAgICAgc3RhZ2VTY2VuZT8ucGF1c2VGb3JNb2RhbChyZWFzb24pO1xuICAgIH0sXG4gICAgcmVzdW1lRnJvbU1vZGFsOiAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICAgIHN0YWdlU2NlbmU/LnJlc3VtZUZyb21Nb2RhbChyZWFzb24pO1xuICAgIH0sXG4gICAgdG9nZ2xlVXNlclBhdXNlOiAoKSA9PiB7XG4gICAgICAvLyBIYW5kbGVkIHZpYSBVSU92ZXJsYXkgbW9kYWwgdG9nZ2xlXG4gICAgfSxcbiAgICByZXR1cm5Ub1RpdGxlOiAoKSA9PiB7XG4gICAgICBzdGFnZVNjZW5lPy5yZXR1cm5Ub1RpdGxlKCk7XG4gICAgfSxcbiAgICBzdGFydEd1aWRlZFByYWN0aWNlOiAoKSA9PiB7XG4gICAgICBzdGFnZVNjZW5lPy5zdGFydEd1aWRlZFByYWN0aWNlKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ3BoYXNlci1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxNDBiMTInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbU3RhZ2VTY2VuZV0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGdhbWUpID0+IHtcbiAgICAgICAgc3RhZ2VTY2VuZSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1N0YWdlU2NlbmUnKSBhcyBTdGFnZVNjZW5lO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICB9O1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBVbmxvY2sgV2ViQXVkaW8gb24gdmVyeSBmaXJzdCBwb2ludGVyL2tleWJvYXJkIGludGVyYWN0aW9uXG4gIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgc291bmRDb250cm9sbGVyLnVubG9ja0FuZExvYWQoKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UpO1xuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIGRlYnVnL3BsYXl0ZXN0IGhhbmRsZSBvbiB3aW5kb3cuZ2FtZVxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc25hcCA9IHN0YWdlU2NlbmU/LmdldFNuYXBzaG90KCk7XG4gICAgICBjb25zdCByYXdTY3JlZW4gPSBzbmFwPy5zY3JlZW4gPz8gJ3RpdGxlJztcbiAgICAgIGNvbnN0IG5vcm1hbGl6ZWRTY3JlZW4gPVxuICAgICAgICByYXdTY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICAgICA/ICd0aXRsZSdcbiAgICAgICAgICA6IHJhd1NjcmVlbiA9PT0gJ2dhbWVvdmVyJ1xuICAgICAgICAgICAgPyAnZ2FtZW92ZXInXG4gICAgICAgICAgICA6ICdwbGF5aW5nJztcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogbm9ybWFsaXplZFNjcmVlbixcbiAgICAgICAgZGV0YWlsZWRTY3JlZW46IHJhd1NjcmVlbixcbiAgICAgICAgc2NvcmU6IHNuYXA/LnNjb3JlID8/IDAsXG4gICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwoKHNuYXA/LmFwcHJvdmFsID8/IDEwMCkgLyAyMCkpLFxuICAgICAgICBhY3ROdW1iZXI6IHNuYXA/LmFjdE51bWJlciA/PyAxLFxuICAgICAgICBhcHByb3ZhbDogc25hcD8uYXBwcm92YWwgPz8gMTAwLFxuICAgICAgICBtYXRjaGVzOiBzbmFwPy5tYXRjaGVzID8/IDAsXG4gICAgICAgIHRhcmdldE1hdGNoZXM6IHNuYXA/LnRhcmdldE1hdGNoZXMgPz8gNixcbiAgICAgICAgdGltZVJlbWFpbmluZzogc25hcD8udGltZVJlbWFpbmluZyA/PyA3MCxcbiAgICAgICAgdmlwQWN0aXZlOiBzbmFwPy52aXBBY3RpdmUgPz8gZmFsc2UsXG4gICAgICAgIHByb3BzT25CZWx0OiBzbmFwPy5wcm9wc09uQmVsdCA/PyAwLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGlmICghc3RhZ2VTY2VuZSkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHN0YWdlU2NlbmUuc2ltU3RlcChkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHN0YWdlU2NlbmU/LnBhdXNlRm9yTW9kYWwoJ2V4dGVybmFsJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzdGFnZVNjZW5lPy5yZXN1bWVGcm9tTW9kYWwoJ2V4dGVybmFsJyk7XG4gICAgfSxcbiAgICBzdGFydEFjdChhY3ROdW1iZXIgPSAxKSB7XG4gICAgICBzdGFnZVNjZW5lPy5zdGFydEFjdChhY3ROdW1iZXIpO1xuICAgIH0sXG4gICAgb3Blbkdsb3NzYXJ5KCkge1xuICAgICAgdWkub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcblxuICAvLyBBdm9pZCB1bnVzZWQgcmVmZXJlbmNlIHdhcm5pbmdcbiAgdm9pZCBwaGFzZXJHYW1lO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vZmVzdGl2YWxfYmdtLm1wMycsXG4gIGdvbmc6ICdhc3NldHMvYXVkaW8vc2Z4X2dvbmcud2F2JyxcbiAgcmFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfcmFyZV9jaGltZS53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfd29vZGJsb2NrLndhdicsXG4gIG1pc3Rha2U6ICdhc3NldHMvYXVkaW8vc2Z4X21pc3Rha2Uud2F2JyxcbiAgdmlwOiAnYXNzZXRzL2F1ZGlvL3NmeF92aXAud2F2JyxcbiAgY3VydGFpbjogJ2Fzc2V0cy9hdWRpby9zZnhfY3VydGFpbi53YXYnLFxufTtcblxuY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtUmVxdWVzdGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC44LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd3b3JsZF9zdGFnZV9jdXJhdG9yX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kTG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMuYXVkaW9cbiAgICAgICAgLmxvYWQoVFJBQ0tTKVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICAgIGlmICh0aGlzLmJnbVJlcXVlc3RlZCkge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA0NTAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIC8vIEF1ZGlvIGxvYWQgZXJyb3JzIG11c3QgbmV2ZXIgYnJlYWsgZ2FtZXBsYXlcbiAgICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmxvYWRlZCAmJiB0aGlzLmJnbVJlcXVlc3RlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiAzMDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYmdtUmVxdWVzdGVkID0gdHJ1ZTtcbiAgICB0aGlzLnVubG9ja0FuZExvYWQoKTtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDUwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdG9wQmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYmdtUmVxdWVzdGVkID0gZmFsc2U7XG4gICAgdGhpcy5hdWRpby5zdG9wQmdtKCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUdvbmcoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdnb25nJywgeyB2b2x1bWU6IDAuOCwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSYXJlQ2hpbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyYXJlJywgeyB2b2x1bWU6IDAuOSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheU1pc3Rha2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtaXN0YWtlJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVZpcEZhbmZhcmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd2aXAnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q3VydGFpbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2N1cnRhaW4nLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMuYmdtUmVxdWVzdGVkICYmIHRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDI1MCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kQ29udHJvbGxlciA9IG5ldyBTb3VuZENvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpby9zb3VuZENvbnRyb2xsZXInO1xuaW1wb3J0IHtcbiAgQUNUUyxcbiAgQ09OQ0VQVF9QT1BVUFMsXG4gIGdldFByb3BCeUlkLFxuICBnZXRQcm9wc0ZvclRyYWRpdGlvbnMsXG4gIFRSQURJVElPTlMsXG59IGZyb20gJy4uL2RhdGEvdGhlYXRlckRhdGEnO1xuaW1wb3J0IHsgZ2FtZUV2ZW50cyB9IGZyb20gJy4uL2V2ZW50cyc7XG5pbXBvcnQge1xuICBnZXRTYXZlRGF0YSxcbiAgaGFzU2VlblBvcHVwLFxuICBtYXJrUG9wdXBTZWVuLFxuICByZWNvcmREaXNjb3ZlcmVkUHJvcCxcbiAgcmVjb3JkUHJvZ3Jlc3MsXG59IGZyb20gJy4uL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBBY3RDb25maWcsIEh1ZFNuYXBzaG90LCBQcm9wRWxlbWVudERlZiwgVHJhZGl0aW9uSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBCb290aE5vZGUge1xuICB0cmFkaXRpb25JZDogVHJhZGl0aW9uSWQ7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgZ2xvd0JnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGFyY2hTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcGxhcXVlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgdGl0bGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhvdGtleVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBiYXNlWDogbnVtYmVyO1xuICBiYXNlWTogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIENvbnZleW9yUHJvcCB7XG4gIHVpZDogbnVtYmVyO1xuICBkZWY6IFByb3BFbGVtZW50RGVmO1xuICBpc1JhcmU6IGJvb2xlYW47XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgY2FyZEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHNlbGVjdFJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcmFyZUF1cmE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgaWNvblNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICByYXJlQmFkZ2U/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYmVsdFg6IG51bWJlcjtcbiAgaXNEcmFnZ2luZzogYm9vbGVhbjtcbiAgaXNGbHlpbmc6IGJvb2xlYW47XG4gIGxvb3BlZE9uY2U6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBTdGFnZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxhbnRlcm5HbG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvbnZleW9yR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGd1aWRlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGd1aWRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgYm9vdGhzOiBCb290aE5vZGVbXSA9IFtdO1xuICBwcml2YXRlIHByb3BzOiBDb252ZXlvclByb3BbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkUHJvcFVpZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJlZEJvb3RoSWQ6IFRyYWRpdGlvbklkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbmV4dFByb3BVaWQgPSAxO1xuXG4gIHByaXZhdGUgdmlwQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB2aXBTcG90bGlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdmlwU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZpcEJ1YmJsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEh1ZFNuYXBzaG90WydzY3JlZW4nXSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VSZWFzb25zID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgY3VycmVudEFjdDogQWN0Q29uZmlnID0gQUNUU1swXTtcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBtYXRjaGVzID0gMDtcbiAgcHJpdmF0ZSBtaXN0YWtlcyA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSByYXJlTWF0Y2hlcyA9IDA7XG4gIHByaXZhdGUgYXBwcm92YWwgPSAxMDA7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IDcwO1xuXG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgYmVsdE9mZnNldCA9IDA7XG4gIHByaXZhdGUgYW1iaWVudFBoYXNlID0gMDtcblxuICBwcml2YXRlIHZpcEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHZpcFRpbWVyID0gMDtcbiAgcHJpdmF0ZSB2aXBDb29sZG93biA9IDE0O1xuICBwcml2YXRlIHZpcFNob3duVGhpc0FjdCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgZ3VpZGVkUHJhY3RpY2VBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBndWlkZWRQcm9wVWlkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGJlbHRZID0gNTYwO1xuICBwcml2YXRlIGJlbHRMZWZ0ID0gODA7XG4gIHByaXZhdGUgYmVsdFJpZ2h0ID0gMTIwMDtcbiAgcHJpdmF0ZSBiZWx0SGVpZ2h0ID0gMTI2O1xuICBwcml2YXRlIHByb3BDYXJkVyA9IDExODtcbiAgcHJpdmF0ZSBwcm9wQ2FyZEggPSAxMTQ7XG5cbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gZmFsc2U7XG4gIHByaXZhdGUgaHVkRW1pdEFjY3VtID0gMDtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUga2V5SGFuZGxlcnM6IEFycmF5PHsgZXZlbnQ6IHN0cmluZzsgZm46ICgpID0+IHZvaWQgfT4gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1N0YWdlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aGVhdGVyX3N0YWdlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90aGVhdGVyX3N0YWdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm9vdGhfd2F5YW5nJywgJ2Fzc2V0cy9zcHJpdGVzL2Jvb3RoX3dheWFuZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jvb3RoX25vaCcsICdhc3NldHMvc3ByaXRlcy9ib290aF9ub2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdib290aF9uYXR5YScsICdhc3NldHMvc3ByaXRlcy9ib290aF9uYXR5YS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jvb3RoX2NvbW1lZGlhJywgJ2Fzc2V0cy9zcHJpdGVzL2Jvb3RoX2NvbW1lZGlhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmlwX3NjaG9sYXInLCAnYXNzZXRzL3Nwcml0ZXMvdmlwX3NjaG9sYXIucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3Byb3BzX3dheWFuZycsICdhc3NldHMvc3ByaXRlcy9wcm9wc193YXlhbmdfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwcm9wc19ub2gnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvcHNfbm9oXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgncHJvcHNfbmF0eWEnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvcHNfbmF0eWFfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwcm9wc19jb21tZWRpYScsICdhc3NldHMvc3ByaXRlcy9wcm9wc19jb21tZWRpYV80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBzdGF0ZSBzYWZlbHkgZm9yIFBoYXNlciBzY2VuZSByZXVzZVxuICAgIHRoaXMuYm9vdGhzID0gW107XG4gICAgdGhpcy5wcm9wcyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRQcm9wVWlkID0gbnVsbDtcbiAgICB0aGlzLmhvdmVyZWRCb290aElkID0gbnVsbDtcbiAgICB0aGlzLnBhdXNlUmVhc29ucy5jbGVhcigpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmd1aWRlZFByYWN0aWNlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5ndWlkZWRQcm9wVWlkID0gbnVsbDtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPSBCb29sZWFuKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXMpO1xuXG4gICAgdGhpcy5jcmVhdGVTcGFya2xlVGV4dHVyZSgpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBzdGFnZVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0aGVhdGVyX3N0YWdlJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmxhbnRlcm5HbG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyBWSVAgU2Nob2xhciB3aW5nIGFjdG9yXG4gICAgdGhpcy5idWlsZFZpcFNjaG9sYXIoKTtcblxuICAgIC8vIFR1dG9yaWFsIGd1aWRlZCBhcnJvdyAmIHByb21wdFxuICAgIHRoaXMuZ3VpZGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDY1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmd1aWRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhQm9keSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjdkZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMzZDBjMTQnLFxuICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDEyLCByaWdodDogMTIsIHRvcDogNiwgYm90dG9tOiA2IH0sXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg2NilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEJ1aWxkIGluaXRpYWwgcHJldmlldyBib290aHMgYmVoaW5kIHRpdGxlIHNjcmVlblxuICAgIHRoaXMuYnVpbGRCb290aHNGb3JBY3QoQUNUU1swXSk7XG5cbiAgICAvLyBHbG9iYWwgZHJhZyBoYW5kbGVyc1xuICAgIHRoaXMuc2V0dXBEcmFnSGFuZGxlcnMoKTtcbiAgICB0aGlzLnNldHVwS2V5Ym9hcmRIYW5kbGVycygpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBraCBvZiB0aGlzLmtleUhhbmRsZXJzKSB7XG4gICAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZihraC5ldmVudCwga2guZm4pO1xuICAgICAgfVxuICAgICAgdGhpcy5rZXlIYW5kbGVycyA9IFtdO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgZ2FtZUV2ZW50cy5lbWl0KCdzY2VuZTpyZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTcGFya2xlVGV4dHVyZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NwYXJrbGVfZ29sZCcpKSByZXR1cm47XG4gICAgY29uc3QgY2FudmFzVGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3NwYXJrbGVfZ29sZCcsIDMyLCAzMik7XG4gICAgaWYgKCFjYW52YXNUZXgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSBjYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgMzIsIDMyKTtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDE2LCAxNiwgMSwgMTYsIDE2LCAxNSk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTIsIDIyNCwgMSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjM1LCAncmdiYSgyNDgsIDIwNiwgOTgsIDAuOTUpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ4LCAyMDYsIDk4LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDE2LCAxNiwgMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIC8vIENyaXNwIDQtcG9pbnQgc3RhciBjb3JlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmYmU4JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygxNiwgMyk7XG4gICAgY3R4LmxpbmVUbygxOSwgMTMpO1xuICAgIGN0eC5saW5lVG8oMjksIDE2KTtcbiAgICBjdHgubGluZVRvKDE5LCAxOSk7XG4gICAgY3R4LmxpbmVUbygxNiwgMjkpO1xuICAgIGN0eC5saW5lVG8oMTMsIDE5KTtcbiAgICBjdHgubGluZVRvKDMsIDE2KTtcbiAgICBjdHgubGluZVRvKDEzLCAxMyk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY2FudmFzVGV4LnJlZnJlc2goKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRWaXBTY2hvbGFyKCk6IHZvaWQge1xuICAgIHRoaXMudmlwQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI4KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnZpcFNwb3RsaWdodCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy52aXBTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndmlwX3NjaG9sYXInKS5zZXRPcmlnaW4oMC41LCAwLjcyKTtcblxuICAgIHRoaXMudmlwQnViYmxlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIC0xMTApO1xuICAgIGNvbnN0IGJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYkJnLmZpbGxTdHlsZSgweGZjZjRkZiwgMC45Nik7XG4gICAgYkJnLmxpbmVTdHlsZSgyLCAweGM4OTIzOCwgMSk7XG4gICAgYkJnLmZpbGxSb3VuZGVkUmVjdCgtNzgsIC0yOCwgMTU2LCA0OCwgMTIpO1xuICAgIGJCZy5zdHJva2VSb3VuZGVkUmVjdCgtNzgsIC0yOCwgMTU2LCA0OCwgMTIpO1xuICAgIGNvbnN0IGJUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTQsICdcdUQ4M0RcdURDNTEgUmFyZSBQcm9wc1xcbkdpdmUgMlx1MDBENyBCb251cyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFCb2R5LCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjM2QwYzE0JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnZpcEJ1YmJsZS5hZGQoW2JCZywgYlR4dF0pO1xuXG4gICAgdGhpcy52aXBDb250YWluZXIuYWRkKFt0aGlzLnZpcFNwb3RsaWdodCwgdGhpcy52aXBTcHJpdGUsIHRoaXMudmlwQnViYmxlXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQm9vdGhzRm9yQWN0KGFjdDogQWN0Q29uZmlnKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9vdGhzKSB7XG4gICAgICBiLmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgIH1cbiAgICB0aGlzLmJvb3RocyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCB0cmFkSWQgb2YgYWN0LnRyYWRpdGlvbnMpIHtcbiAgICAgIGNvbnN0IGRlZiA9IFRSQURJVElPTlNbdHJhZElkXTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxOCk7XG4gICAgICBjb25zdCBnbG93QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgYXJjaFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC0xNiwgZGVmLmJvb3RoS2V5KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgY29uc3QgcGxhcXVlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgICBjb25zdCB0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCA1NiwgZGVmLnNob3J0TmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbERpc3BsYXksIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjZkZicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHN0cm9rZTogJyMyMjBhMTAnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgNzUsIGRlZi5yZWdpb24sIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhQm9keSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMS41cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2YyZDlhNCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGhvdGtleVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtODIsIGBbJHtkZWYuaG90a2V5fV1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYUJvZHksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjMmExNDA5JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZjVjOTY5JyxcbiAgICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDYsIHJpZ2h0OiA2LCB0b3A6IDIsIGJvdHRvbTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldFZpc2libGUoIXRoaXMuaXNUb3VjaERldmljZSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDE2MCwgMTc1LCAweGZmZmZmZiwgMC4wMDEpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlUmVhc29ucy5zaXplID4gMCkgcmV0dXJuO1xuICAgICAgICB0aGlzLm9uQm9vdGhDbGlja2VkKHRyYWRJZCk7XG4gICAgICB9KTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuaG92ZXJlZEJvb3RoSWQgPSB0cmFkSWQ7XG4gICAgICAgIHRoaXMucmVkcmF3Qm9vdGhHbG93cygpO1xuICAgICAgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmhvdmVyZWRCb290aElkID09PSB0cmFkSWQpIHtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRCb290aElkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLnJlZHJhd0Jvb3RoR2xvd3MoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW2dsb3dCZywgYXJjaFNwcml0ZSwgcGxhcXVlQmcsIHRpdGxlVGV4dCwgc3ViVGV4dCwgaG90a2V5VGV4dCwgaGl0Wm9uZV0pO1xuXG4gICAgICB0aGlzLmJvb3Rocy5wdXNoKHtcbiAgICAgICAgdHJhZGl0aW9uSWQ6IHRyYWRJZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBnbG93QmcsXG4gICAgICAgIGFyY2hTcHJpdGUsXG4gICAgICAgIHBsYXF1ZUJnLFxuICAgICAgICB0aXRsZVRleHQsXG4gICAgICAgIHN1YlRleHQsXG4gICAgICAgIGhvdGtleVRleHQsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICAgIGJhc2VYOiAwLFxuICAgICAgICBiYXNlWTogMCxcbiAgICAgICAgd2lkdGg6IDE2MCxcbiAgICAgICAgaGVpZ2h0OiAxNzUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnVGV4ID0gdGhpcy50ZXh0dXJlcy5nZXQoJ3RoZWF0ZXJfc3RhZ2UnKS5nZXRTb3VyY2VJbWFnZSgpIGFzIEhUTUxJbWFnZUVsZW1lbnQ7XG4gICAgaWYgKGJnVGV4ICYmIGJnVGV4LndpZHRoID4gMCkge1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIGJnVGV4LndpZHRoO1xuICAgICAgY29uc3Qgc2NhbGVZID0gaCAvIGJnVGV4LmhlaWdodDtcbiAgICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoY292ZXJTY2FsZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXREaXNwbGF5U2l6ZSh3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBDb252ZXlvciBnZW9tZXRyeVxuICAgIHRoaXMuYmVsdEhlaWdodCA9IGlzUG9ydHJhaXQgPyBNYXRoLm1pbigxMTgsIGggKiAwLjE0NSkgOiBNYXRoLm1pbigxMjYsIE1hdGgubWF4KDk0LCBoICogMC4yKSk7XG4gICAgdGhpcy5iZWx0WSA9IGlzUG9ydHJhaXQgPyBoICogMC44MSA6IGggKiAwLjc5O1xuICAgIHRoaXMuYmVsdExlZnQgPSBNYXRoLm1heCgxNiwgdyAqIDAuMDQpO1xuICAgIHRoaXMuYmVsdFJpZ2h0ID0gdyAtIHRoaXMuYmVsdExlZnQ7XG5cbiAgICB0aGlzLnByb3BDYXJkSCA9IE1hdGgubWluKDEwNiwgdGhpcy5iZWx0SGVpZ2h0IC0gMTIpO1xuICAgIHRoaXMucHJvcENhcmRXID0gTWF0aC5taW4oMTIyLCBNYXRoLm1heCg5NiwgdGhpcy5wcm9wQ2FyZEggKiAxLjA4KSk7XG5cbiAgICAvLyBMYXlvdXQgYm9vdGhzXG4gICAgY29uc3QgY291bnQgPSB0aGlzLmJvb3Rocy5sZW5ndGg7XG4gICAgY29uc3QgaGlkZUhvdGtleXMgPSB0aGlzLmlzVG91Y2hEZXZpY2UgfHwgdyA8IDY0MDtcbiAgICBpZiAoY291bnQgPiAwKSB7XG4gICAgICBpZiAoaXNQb3J0cmFpdCAmJiBjb3VudCA+PSAzKSB7XG4gICAgICAgIC8vIDJ4MiBncmlkIGluIHBvcnRyYWl0IGZvciBnZW5lcm91cyB0aHVtYi1zaXplZCB0YXJnZXRzIHdpdGggY2xlYW4gdmVydGljYWwgYnJlYXRoaW5nIHJvb21cbiAgICAgICAgY29uc3QgY29scyA9IDI7XG4gICAgICAgIGNvbnN0IHJvd3MgPSBNYXRoLmNlaWwoY291bnQgLyAyKTtcbiAgICAgICAgY29uc3QgZ3JpZFRvcCA9IGggKiAwLjMwO1xuICAgICAgICBjb25zdCBncmlkQm90dG9tID0gaCAqIDAuNjE7XG4gICAgICAgIGNvbnN0IGNlbGxXID0gTWF0aC5taW4oMTc2LCAodyAtIDMyKSAvIDIpO1xuICAgICAgICBjb25zdCBjZWxsSCA9IE1hdGgubWluKDE2OCwgKGdyaWRCb3R0b20gLSBncmlkVG9wKSAvIE1hdGgubWF4KDEsIHJvd3MgLSAwLjE1KSk7XG5cbiAgICAgICAgdGhpcy5ib290aHMuZm9yRWFjaCgoYiwgaWR4KSA9PiB7XG4gICAgICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyBjb2xzKTtcbiAgICAgICAgICBjb25zdCBjb2wgPSBpZHggJSBjb2xzO1xuICAgICAgICAgIGNvbnN0IGl0ZW1zSW5Sb3cgPSByb3cgPT09IHJvd3MgLSAxICYmIGNvdW50ICUgMiA9PT0gMSA/IDEgOiAyO1xuICAgICAgICAgIGNvbnN0IHggPVxuICAgICAgICAgICAgaXRlbXNJblJvdyA9PT0gMVxuICAgICAgICAgICAgICA/IHcgKiAwLjVcbiAgICAgICAgICAgICAgOiBjb2wgPT09IDBcbiAgICAgICAgICAgICAgICA/IHcgKiAwLjUgLSBjZWxsVyAqIDAuNTNcbiAgICAgICAgICAgICAgICA6IHcgKiAwLjUgKyBjZWxsVyAqIDAuNTM7XG4gICAgICAgICAgY29uc3QgeSA9IHJvd3MgPT09IDEgPyAoZ3JpZFRvcCArIGdyaWRCb3R0b20pICogMC41IDogZ3JpZFRvcCArIHJvdyAqIChjZWxsSCAqIDEuMTIpO1xuICAgICAgICAgIHRoaXMuYXBwbHlCb290aFNpemUoYiwgeCwgeSwgY2VsbFcsIGNlbGxIICogMC45LCBoaWRlSG90a2V5cyk7XG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU2luZ2xlIGNsZWFuIGhvcml6b250YWwgcm93IGFjcm9zcyBzdGFnZSwgbGVhdmluZyByb29tIG9uIHRoZSByaWdodCB3aW5nIGZvciBWSVAgU2Nob2xhclxuICAgICAgICBjb25zdCBzaWRlUGFkID0gY291bnQgPj0gNCA/IE1hdGgubWF4KDM2LCB3ICogMC4wODUpIDogTWF0aC5tYXgoMjgsIHcgKiAwLjA3KTtcbiAgICAgICAgY29uc3QgcmlnaHRSZXNlcnZlID0gIWlzUG9ydHJhaXQgJiYgY291bnQgPj0gMyA/IE1hdGgubWluKDcyLCB3ICogMC4wNTUpIDogMDtcbiAgICAgICAgY29uc3QgYXZhaWxXID0gdyAtIHNpZGVQYWQgKiAyIC0gcmlnaHRSZXNlcnZlO1xuICAgICAgICBjb25zdCBzbG90VyA9IGF2YWlsVyAvIGNvdW50O1xuICAgICAgICBjb25zdCBib290aFcgPSBNYXRoLm1pbigxOTYsIE1hdGgubWF4KDEyMiwgc2xvdFcgKiAwLjg4KSk7XG4gICAgICAgIGNvbnN0IGJvb3RoSCA9IE1hdGgubWluKDE5OCwgTWF0aC5tYXgoMTM0LCBoICogMC4zNCkpO1xuICAgICAgICBjb25zdCBib290aFkgPSBpc1BvcnRyYWl0ID8gaCAqIDAuNDQgOiBoICogMC40NTtcblxuICAgICAgICB0aGlzLmJvb3Rocy5mb3JFYWNoKChiLCBpZHgpID0+IHtcbiAgICAgICAgICBjb25zdCB4ID0gc2lkZVBhZCArIHNsb3RXICogKGlkeCArIDAuNSk7XG4gICAgICAgICAgdGhpcy5hcHBseUJvb3RoU2l6ZShiLCB4LCBib290aFksIGJvb3RoVywgYm9vdGhILCBoaWRlSG90a2V5cyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlcG9zaXRpb24gYWN0aXZlIGNvbnZleW9yIHByb3BzIHZlcnRpY2FsbHlcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm9wcykge1xuICAgICAgaWYgKCFwLmlzRHJhZ2dpbmcgJiYgIXAuaXNGbHlpbmcpIHtcbiAgICAgICAgcC5jb250YWluZXIueSA9IHRoaXMuYmVsdFk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gVklQIHNjaG9sYXIgaW4gdGhlIHJpZ2h0IHByb3NjZW5pdW0gd2luZyBjbGVhciBvZiBib290aHNcbiAgICBjb25zdCB2aXBTY2FsZSA9IGlzUG9ydHJhaXQgPyBNYXRoLm1pbigwLjQyLCB3IC8gOTAwKSA6IE1hdGgubWluKDAuNTYsIGggLyAxMTgwKTtcbiAgICB0aGlzLnZpcFNwcml0ZS5zZXRTY2FsZSh2aXBTY2FsZSk7XG4gICAgY29uc3QgdmlwWCA9IGlzUG9ydHJhaXQgPyB3IC0gNTggOiB3IC0gTWF0aC5tYXgoNjYsIHcgKiAwLjA1OCk7XG4gICAgY29uc3QgdmlwWSA9IGlzUG9ydHJhaXQgPyBoICogMC4yMSA6IGggKiAwLjU2O1xuICAgIHRoaXMudmlwQ29udGFpbmVyLnNldFBvc2l0aW9uKHZpcFgsIHZpcFkpO1xuICAgIHRoaXMudmlwQnViYmxlLnNldFBvc2l0aW9uKGlzUG9ydHJhaXQgPyAtMzggOiAtMjgsIC0xMTAgKiB2aXBTY2FsZSAtIDIwKTtcblxuICAgIHRoaXMudmlwU3BvdGxpZ2h0LmNsZWFyKCk7XG4gICAgdGhpcy52aXBTcG90bGlnaHQuZmlsbFN0eWxlKDB4ZjVjOTY5LCAwLjA4KTtcbiAgICB0aGlzLnZpcFNwb3RsaWdodC5maWxsRWxsaXBzZSgwLCAtMTAsIDE3NSAqIHZpcFNjYWxlICsgNDQsIDE5NSAqIHZpcFNjYWxlICsgNDgpO1xuICAgIHRoaXMudmlwU3BvdGxpZ2h0LmZpbGxTdHlsZSgweGY1Yzk2OSwgMC4xMik7XG4gICAgdGhpcy52aXBTcG90bGlnaHQuZmlsbEVsbGlwc2UoMCwgLTEwLCAxMjUgKiB2aXBTY2FsZSArIDI4LCAxNDUgKiB2aXBTY2FsZSArIDMyKTtcblxuICAgIHRoaXMucmVkcmF3Qm9vdGhHbG93cygpO1xuICAgIHRoaXMuZHJhd0NvbnZleW9yKCk7XG4gICAgdGhpcy5kcmF3TGFudGVybkdsb3dzKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Qm9vdGhTaXplKFxuICAgIGI6IEJvb3RoTm9kZSxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGJ3OiBudW1iZXIsXG4gICAgYmg6IG51bWJlcixcbiAgICBoaWRlSG90a2V5czogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgYi5iYXNlWCA9IHg7XG4gICAgYi5iYXNlWSA9IHk7XG4gICAgYi53aWR0aCA9IGJ3O1xuICAgIGIuaGVpZ2h0ID0gYmg7XG4gICAgYi5jb250YWluZXIuc2V0UG9zaXRpb24oeCwgeSk7XG5cbiAgICBjb25zdCBhcmNoU2l6ZSA9IE1hdGgubWluKGJ3ICogMC44LCBiaCAqIDAuNyk7XG4gICAgYi5hcmNoU3ByaXRlLnNldERpc3BsYXlTaXplKGFyY2hTaXplLCBhcmNoU2l6ZSk7XG4gICAgYi5hcmNoU3ByaXRlLnNldFBvc2l0aW9uKDAsIC1iaCAqIDAuMSk7XG5cbiAgICBjb25zdCBwbGFxdWVXID0gYncgKiAwLjk0O1xuICAgIGNvbnN0IHBsYXF1ZUggPSA0NDtcbiAgICBjb25zdCBwbGFxdWVZID0gYmggKiAwLjMyO1xuICAgIGNvbnN0IGRlZiA9IFRSQURJVElPTlNbYi50cmFkaXRpb25JZF07XG5cbiAgICBiLnBsYXF1ZUJnLmNsZWFyKCk7XG4gICAgYi5wbGFxdWVCZy5maWxsU3R5bGUoMHgyNTEwMWMsIDAuOTIpO1xuICAgIGIucGxhcXVlQmcubGluZVN0eWxlKDIsIGRlZi5jb2xvckludCwgMC45NSk7XG4gICAgYi5wbGFxdWVCZy5maWxsUm91bmRlZFJlY3QoLXBsYXF1ZVcgKiAwLjUsIHBsYXF1ZVkgLSBwbGFxdWVIICogMC41LCBwbGFxdWVXLCBwbGFxdWVILCAxMCk7XG4gICAgYi5wbGFxdWVCZy5zdHJva2VSb3VuZGVkUmVjdCgtcGxhcXVlVyAqIDAuNSwgcGxhcXVlWSAtIHBsYXF1ZUggKiAwLjUsIHBsYXF1ZVcsIHBsYXF1ZUgsIDEwKTtcblxuICAgIGIudGl0bGVUZXh0LnNldEZvbnRTaXplKGJ3IDwgMTQ1ID8gJzE0cHgnIDogJzE2LjVweCcpO1xuICAgIGIudGl0bGVUZXh0LnNldFBvc2l0aW9uKDAsIHBsYXF1ZVkgLSA3KTtcbiAgICBiLnN1YlRleHQuc2V0Rm9udFNpemUoYncgPCAxNDUgPyAnMTAuNXB4JyA6ICcxMS41cHgnKTtcbiAgICBiLnN1YlRleHQuc2V0UG9zaXRpb24oMCwgcGxhcXVlWSArIDExKTtcblxuICAgIGIuaG90a2V5VGV4dC5zZXRQb3NpdGlvbigwLCAtYmggKiAwLjQ0KTtcbiAgICBiLmhvdGtleVRleHQuc2V0VmlzaWJsZSghaGlkZUhvdGtleXMpO1xuXG4gICAgYi5oaXRab25lLnNldFNpemUoYncsIGJoKTtcbiAgICBiLmhpdFpvbmUuc2V0UG9zaXRpb24oMCwgMCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0Jvb3RoR2xvd3MoKTogdm9pZCB7XG4gICAgY29uc3QgaGFzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkUHJvcFVpZCAhPT0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib290aHMpIHtcbiAgICAgIGNvbnN0IGRlZiA9IFRSQURJVElPTlNbYi50cmFkaXRpb25JZF07XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmhvdmVyZWRCb290aElkID09PSBiLnRyYWRpdGlvbklkO1xuICAgICAgYi5nbG93QmcuY2xlYXIoKTtcbiAgICAgIGlmIChpc0hvdmVyZWQpIHtcbiAgICAgICAgYi5nbG93QmcuZmlsbFN0eWxlKDB4ZjVjOTY5LCAwLjI4KTtcbiAgICAgICAgYi5nbG93QmcubGluZVN0eWxlKDMsIDB4ZjVjOTY5LCAwLjk1KTtcbiAgICAgICAgYi5nbG93QmcuZmlsbFJvdW5kZWRSZWN0KC1iLndpZHRoICogMC41MiwgLWIuaGVpZ2h0ICogMC41MiwgYi53aWR0aCAqIDEuMDQsIGIuaGVpZ2h0ICogMS4wNCwgMTYpO1xuICAgICAgICBiLmdsb3dCZy5zdHJva2VSb3VuZGVkUmVjdCgtYi53aWR0aCAqIDAuNTIsIC1iLmhlaWdodCAqIDAuNTIsIGIud2lkdGggKiAxLjA0LCBiLmhlaWdodCAqIDEuMDQsIDE2KTtcbiAgICAgIH0gZWxzZSBpZiAoaGFzU2VsZWN0ZWQpIHtcbiAgICAgICAgYi5nbG93QmcuZmlsbFN0eWxlKGRlZi5jb2xvckludCwgMC4xNCk7XG4gICAgICAgIGIuZ2xvd0JnLmxpbmVTdHlsZSgyLCBkZWYuY29sb3JJbnQsIDAuNjUpO1xuICAgICAgICBiLmdsb3dCZy5maWxsUm91bmRlZFJlY3QoLWIud2lkdGggKiAwLjUsIC1iLmhlaWdodCAqIDAuNSwgYi53aWR0aCwgYi5oZWlnaHQsIDE0KTtcbiAgICAgICAgYi5nbG93Qmcuc3Ryb2tlUm91bmRlZFJlY3QoLWIud2lkdGggKiAwLjUsIC1iLmhlaWdodCAqIDAuNSwgYi53aWR0aCwgYi5oZWlnaHQsIDE0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdMYW50ZXJuR2xvd3MoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHB1bHNlID0gMC4wMzIgKyAwLjAxOCAqIE1hdGguc2luKHRoaXMuYW1iaWVudFBoYXNlICogMi4yKTtcbiAgICB0aGlzLmxhbnRlcm5HbG93R2Z4LmNsZWFyKCk7XG4gICAgY29uc3Qgc3BvdHMgPSBbMC4yMiwgMC4zOCwgMC42MiwgMC43OF07XG4gICAgY29uc3QgYmFzZVIgPSBNYXRoLm1pbih3LCBoKSAqIDAuMDg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzcG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbHggPSB3ICogc3BvdHNbaV07XG4gICAgICBjb25zdCBseSA9IGggKiAwLjE4O1xuICAgICAgY29uc3QgcCA9IHB1bHNlICsgMC4wMDggKiBNYXRoLnNpbih0aGlzLmFtYmllbnRQaGFzZSAqIDEuOCArIGkpO1xuICAgICAgdGhpcy5sYW50ZXJuR2xvd0dmeC5maWxsU3R5bGUoMHhmZmJlNTUsIHAgKiAwLjUpO1xuICAgICAgdGhpcy5sYW50ZXJuR2xvd0dmeC5maWxsQ2lyY2xlKGx4LCBseSwgYmFzZVIgKiAxLjUpO1xuICAgICAgdGhpcy5sYW50ZXJuR2xvd0dmeC5maWxsU3R5bGUoMHhmZmJlNTUsIHAgKiAwLjgpO1xuICAgICAgdGhpcy5sYW50ZXJuR2xvd0dmeC5maWxsQ2lyY2xlKGx4LCBseSwgYmFzZVIgKiAwLjk1KTtcbiAgICAgIHRoaXMubGFudGVybkdsb3dHZnguZmlsbFN0eWxlKDB4ZmZlMDk5LCBwKTtcbiAgICAgIHRoaXMubGFudGVybkdsb3dHZnguZmlsbENpcmNsZShseCwgbHksIGJhc2VSICogMC40NSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29udmV5b3IoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY29udmV5b3JHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmJlbHRMZWZ0O1xuICAgIGNvbnN0IHdpZHRoID0gdGhpcy5iZWx0UmlnaHQgLSB0aGlzLmJlbHRMZWZ0O1xuICAgIGNvbnN0IHRvcCA9IHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgaCA9IHRoaXMuYmVsdEhlaWdodDtcblxuICAgIC8vIERyb3Agc2hhZG93IHVuZGVyIHN0YWdlaGFuZCB0cmFja1xuICAgIGcuZmlsbFN0eWxlKDB4MGEwNDA4LCAwLjUyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0ICsgNCwgdG9wICsgOCwgd2lkdGgsIGgsIDE2KTtcblxuICAgIC8vIENhcnZlZCBtYWhvZ2FueSB0cmFjayBob3VzaW5nXG4gICAgZy5maWxsU3R5bGUoMHgyYjEzMWMsIDAuOTQpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4Yzg5MjM4LCAwLjkpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgd2lkdGgsIGgsIDE2KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgd2lkdGgsIGgsIDE2KTtcblxuICAgIC8vIElubmVyIGRhcmsgY29udmV5b3IgYmVsdCBzdXJmYWNlXG4gICAgZy5maWxsU3R5bGUoMHgxODBjMTQsIDAuOTIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnQgKyA4LCB0b3AgKyAxMCwgd2lkdGggLSAxNiwgaCAtIDIwLCAxMCk7XG5cbiAgICAvLyBBbmltYXRlZCBicmFzcyBjaGV2cm9uL3JvbGxlciB0aWNrcyBzaG93aW5nIGxlZnQtdG8tcmlnaHQgZmxvd1xuICAgIGNvbnN0IHN0ZXAgPSA0NDtcbiAgICBjb25zdCBvZmZzZXQgPSB0aGlzLmJlbHRPZmZzZXQgJSBzdGVwO1xuICAgIGcubGluZVN0eWxlKDIsIDB4Yzg5MjM4LCAwLjM0KTtcbiAgICBmb3IgKGxldCB4ID0gbGVmdCArIDE4ICsgb2Zmc2V0OyB4IDwgdGhpcy5iZWx0UmlnaHQgLSAxODsgeCArPSBzdGVwKSB7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeCAtIDYsIHRoaXMuYmVsdFkgLSAxNCk7XG4gICAgICBnLmxpbmVUbyh4ICsgNiwgdGhpcy5iZWx0WSk7XG4gICAgICBnLmxpbmVUbyh4IC0gNiwgdGhpcy5iZWx0WSArIDE0KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFN0YWdld2luZyBlbnRyeSAmIGV4aXQgYnJhc3MgY2Fwc1xuICAgIGcuZmlsbFN0eWxlKDB4NmIxNTIzLCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGY1Yzk2OSwgMC44NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobGVmdCAtIDQsIHRvcCArIDQsIDE2LCBoIC0gOCwgNik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0IC0gNCwgdG9wICsgNCwgMTYsIGggLSA4LCA2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLmJlbHRSaWdodCAtIDEyLCB0b3AgKyA0LCAxNiwgaCAtIDgsIDYpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5iZWx0UmlnaHQgLSAxMiwgdG9wICsgNCwgMTYsIGggLSA4LCA2KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBEcmFnSGFuZGxlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICdkcmFnc3RhcnQnLFxuICAgICAgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZ2FtZU9iamVjdDogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZVJlYXNvbnMuc2l6ZSA+IDApIHJldHVybjtcbiAgICAgICAgY29uc3QgcHJvcCA9IHRoaXMuZmluZFByb3BCeUNvbnRhaW5lcihnYW1lT2JqZWN0KTtcbiAgICAgICAgaWYgKCFwcm9wIHx8IHByb3AuaXNGbHlpbmcpIHJldHVybjtcbiAgICAgICAgcHJvcC5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zZWxlY3RQcm9wKHByb3AudWlkKTtcbiAgICAgICAgcHJvcC5jb250YWluZXIuc2V0RGVwdGgoNTUpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHByb3AuY29udGFpbmVyLFxuICAgICAgICAgIHNjYWxlOiAxLjEyLFxuICAgICAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICAgIHNvdW5kQ29udHJvbGxlci5wbGF5Q2xpY2soKTtcbiAgICAgIH0sXG4gICAgKTtcblxuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnZHJhZycsXG4gICAgICAoXG4gICAgICAgIF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcixcbiAgICAgICAgZ2FtZU9iamVjdDogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QsXG4gICAgICAgIGRyYWdYOiBudW1iZXIsXG4gICAgICAgIGRyYWdZOiBudW1iZXIsXG4gICAgICApID0+IHtcbiAgICAgICAgY29uc3QgcHJvcCA9IHRoaXMuZmluZFByb3BCeUNvbnRhaW5lcihnYW1lT2JqZWN0KTtcbiAgICAgICAgaWYgKCFwcm9wIHx8ICFwcm9wLmlzRHJhZ2dpbmcpIHJldHVybjtcbiAgICAgICAgcHJvcC5jb250YWluZXIuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICAgICAgY29uc3Qgb3ZlciA9IHRoaXMuZ2V0Qm9vdGhBdFBvaW50KGRyYWdYLCBkcmFnWSk7XG4gICAgICAgIGNvbnN0IG5leHRIb3ZlciA9IG92ZXIgPyBvdmVyLnRyYWRpdGlvbklkIDogbnVsbDtcbiAgICAgICAgaWYgKG5leHRIb3ZlciAhPT0gdGhpcy5ob3ZlcmVkQm9vdGhJZCkge1xuICAgICAgICAgIHRoaXMuaG92ZXJlZEJvb3RoSWQgPSBuZXh0SG92ZXI7XG4gICAgICAgICAgdGhpcy5yZWRyYXdCb290aEdsb3dzKCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgKTtcblxuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnZHJhZ2VuZCcsXG4gICAgICAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBnYW1lT2JqZWN0OiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCkgPT4ge1xuICAgICAgICBjb25zdCBwcm9wID0gdGhpcy5maW5kUHJvcEJ5Q29udGFpbmVyKGdhbWVPYmplY3QpO1xuICAgICAgICBpZiAoIXByb3AgfHwgIXByb3AuaXNEcmFnZ2luZykgcmV0dXJuO1xuICAgICAgICBwcm9wLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5ob3ZlcmVkQm9vdGhJZCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVkcmF3Qm9vdGhHbG93cygpO1xuXG4gICAgICAgIGNvbnN0IHRhcmdldEJvb3RoID0gdGhpcy5nZXRCb290aEF0UG9pbnQocHJvcC5jb250YWluZXIueCwgcHJvcC5jb250YWluZXIueSk7XG4gICAgICAgIGlmICh0YXJnZXRCb290aCkge1xuICAgICAgICAgIHRoaXMuc3VibWl0UHJvcFRvQm9vdGgocHJvcCwgdGFyZ2V0Qm9vdGgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFNwcmluZyBiYWNrIHRvIGNvbnZleW9yIHNtb290aGx5XG4gICAgICAgICAgcHJvcC5jb250YWluZXIuc2V0RGVwdGgoMzIpO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBwcm9wLmNvbnRhaW5lcixcbiAgICAgICAgICAgIHg6IHByb3AuYmVsdFgsXG4gICAgICAgICAgICB5OiB0aGlzLmJlbHRZLFxuICAgICAgICAgICAgc2NhbGU6IDEsXG4gICAgICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBLZXlib2FyZEhhbmRsZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBjb25zdCBiaW5kID0gKGV2ZW50OiBzdHJpbmcsIGZuOiAoKSA9PiB2b2lkKSA9PiB7XG4gICAgICBrYi5vbihldmVudCwgZm4pO1xuICAgICAgdGhpcy5rZXlIYW5kbGVycy5wdXNoKHsgZXZlbnQsIGZuIH0pO1xuICAgIH07XG5cbiAgICBjb25zdCBzZW5kVG9UcmFkaXRpb24gPSAodHJhZDogVHJhZGl0aW9uSWQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VSZWFzb25zLnNpemUgPiAwKSByZXR1cm47XG4gICAgICBjb25zdCBib290aCA9IHRoaXMuYm9vdGhzLmZpbmQoKGIpID0+IGIudHJhZGl0aW9uSWQgPT09IHRyYWQpO1xuICAgICAgaWYgKCFib290aCkgcmV0dXJuO1xuICAgICAgY29uc3QgcHJvcCA9IHRoaXMuZ2V0U2VsZWN0ZWRPckZyb250UHJvcCgpO1xuICAgICAgaWYgKHByb3ApIHtcbiAgICAgICAgdGhpcy5zdWJtaXRQcm9wVG9Cb290aChwcm9wLCBib290aCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGJpbmQoJ2tleWRvd24tT05FJywgKCkgPT4gc2VuZFRvVHJhZGl0aW9uKCd3YXlhbmcnKSk7XG4gICAgYmluZCgna2V5ZG93bi1UV08nLCAoKSA9PiBzZW5kVG9UcmFkaXRpb24oJ25vaCcpKTtcbiAgICBiaW5kKCdrZXlkb3duLVRIUkVFJywgKCkgPT4gc2VuZFRvVHJhZGl0aW9uKCduYXR5YScpKTtcbiAgICBiaW5kKCdrZXlkb3duLUZPVVInLCAoKSA9PiBzZW5kVG9UcmFkaXRpb24oJ2NvbW1lZGlhJykpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kUHJvcEJ5Q29udGFpbmVyKG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpOiBDb252ZXlvclByb3AgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLnByb3BzLmZpbmQoKHApID0+IHAuY29udGFpbmVyID09PSBvYmopO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRCb290aEF0UG9pbnQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBCb290aE5vZGUgfCB1bmRlZmluZWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJvb3Rocykge1xuICAgICAgY29uc3QgcGFkID0gMTY7XG4gICAgICBpZiAoXG4gICAgICAgIHggPj0gYi5iYXNlWCAtIGIud2lkdGggKiAwLjUgLSBwYWQgJiZcbiAgICAgICAgeCA8PSBiLmJhc2VYICsgYi53aWR0aCAqIDAuNSArIHBhZCAmJlxuICAgICAgICB5ID49IGIuYmFzZVkgLSBiLmhlaWdodCAqIDAuNSAtIHBhZCAmJlxuICAgICAgICB5IDw9IGIuYmFzZVkgKyBiLmhlaWdodCAqIDAuNSArIHBhZFxuICAgICAgKSB7XG4gICAgICAgIHJldHVybiBiO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdW5kZWZpbmVkO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZWxlY3RlZE9yRnJvbnRQcm9wKCk6IENvbnZleW9yUHJvcCB8IHVuZGVmaW5lZCB7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRQcm9wVWlkICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBzZWwgPSB0aGlzLnByb3BzLmZpbmQoKHApID0+IHAudWlkID09PSB0aGlzLnNlbGVjdGVkUHJvcFVpZCAmJiAhcC5pc0ZseWluZyk7XG4gICAgICBpZiAoc2VsKSByZXR1cm4gc2VsO1xuICAgIH1cbiAgICAvLyBGcm9udG1vc3QgcHJvcCAoaGlnaGVzdCBiZWx0WClcbiAgICBsZXQgZnJvbnQ6IENvbnZleW9yUHJvcCB8IHVuZGVmaW5lZDtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm9wcykge1xuICAgICAgaWYgKHAuaXNGbHlpbmcpIGNvbnRpbnVlO1xuICAgICAgaWYgKCFmcm9udCB8fCBwLmJlbHRYID4gZnJvbnQuYmVsdFgpIHtcbiAgICAgICAgZnJvbnQgPSBwO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZnJvbnQ7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdFByb3AodWlkOiBudW1iZXIgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFByb3BVaWQgPSB1aWQ7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHJvcHMpIHtcbiAgICAgIHAuc2VsZWN0UmluZy5zZXRWaXNpYmxlKHAudWlkID09PSB1aWQpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0Jvb3RoR2xvd3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25Cb290aENsaWNrZWQodHJhZElkOiBUcmFkaXRpb25JZCk6IHZvaWQge1xuICAgIGNvbnN0IGJvb3RoID0gdGhpcy5ib290aHMuZmluZCgoYikgPT4gYi50cmFkaXRpb25JZCA9PT0gdHJhZElkKTtcbiAgICBpZiAoIWJvb3RoKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRQcm9wVWlkID09PSBudWxsKSB7XG4gICAgICAvLyBBdXRvLXNlbGVjdCBmcm9udG1vc3QgcHJvcCBpZiBwbGF5ZXIgY2xpY2tzIGEgYm9vdGggZGlyZWN0bHkgZm9yIHNuYXBweSBhY2Nlc3NpYmlsaXR5XG4gICAgICBjb25zdCBmcm9udCA9IHRoaXMuZ2V0U2VsZWN0ZWRPckZyb250UHJvcCgpO1xuICAgICAgaWYgKGZyb250KSB7XG4gICAgICAgIHRoaXMuc3VibWl0UHJvcFRvQm9vdGgoZnJvbnQsIGJvb3RoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcHJvcCA9IHRoaXMucHJvcHMuZmluZCgocCkgPT4gcC51aWQgPT09IHRoaXMuc2VsZWN0ZWRQcm9wVWlkICYmICFwLmlzRmx5aW5nKTtcbiAgICBpZiAocHJvcCkge1xuICAgICAgdGhpcy5zdWJtaXRQcm9wVG9Cb290aChwcm9wLCBib290aCk7XG4gICAgfVxuICB9XG5cbiAgLy8gUHVibGljIEFQSSBjYWxsZWQgYnkgVUlPdmVybGF5ICYgbWFpbi50c1xuICBwdWJsaWMgc3RhcnRBY3QoYWN0TnVtYmVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihBQ1RTLmxlbmd0aCAtIDEsIGFjdE51bWJlciAtIDEpKTtcbiAgICB0aGlzLmN1cnJlbnRBY3QgPSBBQ1RTW2lkeF07XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZVJlYXNvbnMuY2xlYXIoKTtcblxuICAgIC8vIENsZWFyIG9sZCBwcm9wc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3BzKSB7XG4gICAgICBwLmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgIH1cbiAgICB0aGlzLnByb3BzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFByb3BVaWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZEJvb3RoSWQgPSBudWxsO1xuXG4gICAgaWYgKGFjdE51bWJlciA9PT0gMSkge1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgfVxuICAgIHRoaXMubWF0Y2hlcyA9IDA7XG4gICAgdGhpcy5taXN0YWtlcyA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMucmFyZU1hdGNoZXMgPSAwO1xuICAgIHRoaXMuYXBwcm92YWwgPSAxMDA7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gdGhpcy5jdXJyZW50QWN0LmR1cmF0aW9uU2Vjb25kcztcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjQ7XG5cbiAgICB0aGlzLnZpcEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudmlwVGltZXIgPSAwO1xuICAgIHRoaXMudmlwQ29vbGRvd24gPSB0aGlzLmN1cnJlbnRBY3QudmlwSW50ZXJ2YWxTZWM7XG4gICAgdGhpcy52aXBTaG93blRoaXNBY3QgPSBmYWxzZTtcbiAgICB0aGlzLnZpcENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuZ3VpZGVkUHJhY3RpY2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmd1aWRlZFByb3BVaWQgPSBudWxsO1xuICAgIHRoaXMuZ3VpZGVHZnguc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5ndWlkZVRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmJ1aWxkQm9vdGhzRm9yQWN0KHRoaXMuY3VycmVudEFjdCk7XG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICBzb3VuZENvbnRyb2xsZXIuc3RhcnRCZ20oKTtcbiAgICBzb3VuZENvbnRyb2xsZXIucGxheUN1cnRhaW4oKTtcblxuICAgIC8vIFRyaWdnZXIgZWR1Y2F0aW9uYWwgb25ib2FyZGluZyBvciBuZXctdHJhZGl0aW9uIHBvcC11cFxuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlRGF0YSgpO1xuICAgIGlmIChhY3ROdW1iZXIgPT09IDEgJiYgIXNhdmUudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgndHV0b3JpYWw6c3RhcnQnKTtcbiAgICB9IGVsc2UgaWYgKGFjdE51bWJlciA9PT0gMiAmJiAhaGFzU2VlblBvcHVwKCduZXdfdHJhZGl0aW9uX2NvbW1lZGlhJykpIHtcbiAgICAgIG1hcmtQb3B1cFNlZW4oJ25ld190cmFkaXRpb25fY29tbWVkaWEnKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgncG9wdXA6c2hvdycsIENPTkNFUFRfUE9QVVBTLm5ld190cmFkaXRpb25fY29tbWVkaWEpO1xuICAgIH0gZWxzZSBpZiAoYWN0TnVtYmVyID09PSAzICYmICFoYXNTZWVuUG9wdXAoJ25ld190cmFkaXRpb25fbmF0eWEnKSkge1xuICAgICAgbWFya1BvcHVwU2VlbignbmV3X3RyYWRpdGlvbl9uYXR5YScpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdwb3B1cDpzaG93JywgQ09OQ0VQVF9QT1BVUFMubmV3X3RyYWRpdGlvbl9uYXR5YSk7XG4gICAgfSBlbHNlIGlmIChhY3ROdW1iZXIgPT09IDQgJiYgIWhhc1NlZW5Qb3B1cCgnYWN0X2l2X2VuY29yZScpKSB7XG4gICAgICBtYXJrUG9wdXBTZWVuKCdhY3RfaXZfZW5jb3JlJyk7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3BvcHVwOnNob3cnLCBDT05DRVBUX1BPUFVQUy5hY3RfaXZfZW5jb3JlKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBhbiBpbW1lZGlhdGUgc3RhcnRlciBwcm9wIHNvIHRoZSBzdGFnZSBmZWVscyBhbGl2ZSByaWdodCBhd2F5XG4gICAgdGhpcy5zcGF3blByb3AoYWN0TnVtYmVyID09PSAxID8gZ2V0UHJvcEJ5SWQoJ2JsZW5jb25nJykgOiB1bmRlZmluZWQsIGZhbHNlKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEd1aWRlZFByYWN0aWNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuY3VycmVudEFjdC5hY3ROdW1iZXIgIT09IDEpIHJldHVybjtcbiAgICBsZXQgZmlyc3RQcm9wID0gdGhpcy5wcm9wc1swXTtcbiAgICBpZiAoIWZpcnN0UHJvcCkge1xuICAgICAgZmlyc3RQcm9wID0gdGhpcy5zcGF3blByb3AoZ2V0UHJvcEJ5SWQoJ2JsZW5jb25nJyksIGZhbHNlKSA/PyB0aGlzLnByb3BzWzBdO1xuICAgIH1cbiAgICBpZiAoIWZpcnN0UHJvcCkgcmV0dXJuO1xuICAgIGZpcnN0UHJvcC5iZWx0WCA9IHRoaXMuc2NhbGUud2lkdGggKiAwLjQ4O1xuICAgIGZpcnN0UHJvcC5jb250YWluZXIuc2V0UG9zaXRpb24oZmlyc3RQcm9wLmJlbHRYLCB0aGlzLmJlbHRZKTtcbiAgICB0aGlzLnNlbGVjdFByb3AoZmlyc3RQcm9wLnVpZCk7XG4gICAgdGhpcy5ndWlkZWRQcmFjdGljZUFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5ndWlkZWRQcm9wVWlkID0gZmlyc3RQcm9wLnVpZDtcbiAgICB0aGlzLmRyYXdHdWlkZWRBcnJvdygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3VpZGVkQXJyb3coKTogdm9pZCB7XG4gICAgdGhpcy5ndWlkZUdmeC5jbGVhcigpO1xuICAgIGlmICghdGhpcy5ndWlkZWRQcmFjdGljZUFjdGl2ZSkge1xuICAgICAgdGhpcy5ndWlkZUdmeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuZ3VpZGVUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwcm9wID0gdGhpcy5wcm9wcy5maW5kKChwKSA9PiBwLnVpZCA9PT0gdGhpcy5ndWlkZWRQcm9wVWlkKTtcbiAgICBpZiAoIXByb3ApIHtcbiAgICAgIHRoaXMuZ3VpZGVkUHJhY3RpY2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuZ3VpZGVHZnguc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmd1aWRlVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgYm9vdGggPSB0aGlzLmJvb3Rocy5maW5kKChiKSA9PiBiLnRyYWRpdGlvbklkID09PSBwcm9wLmRlZi50cmFkaXRpb24pO1xuICAgIGlmICghYm9vdGgpIHJldHVybjtcblxuICAgIHRoaXMuZ3VpZGVHZnguc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmd1aWRlVGV4dC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgY29uc3Qgc3ggPSBwcm9wLmNvbnRhaW5lci54O1xuICAgIGNvbnN0IHN5ID0gcHJvcC5jb250YWluZXIueSAtIHRoaXMucHJvcENhcmRIICogMC41NTtcbiAgICBjb25zdCBleCA9IGJvb3RoLmJhc2VYO1xuICAgIGNvbnN0IGV5ID0gYm9vdGguYmFzZVkgKyBib290aC5oZWlnaHQgKiAwLjQ4O1xuXG4gICAgdGhpcy5ndWlkZUdmeC5saW5lU3R5bGUoNCwgMHhmNWM5NjksIDAuOTUpO1xuICAgIHRoaXMuZ3VpZGVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5ndWlkZUdmeC5tb3ZlVG8oc3gsIHN5KTtcbiAgICB0aGlzLmd1aWRlR2Z4LmxpbmVUbyhleCwgZXkpO1xuICAgIHRoaXMuZ3VpZGVHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQXJyb3doZWFkXG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKGV5IC0gc3ksIGV4IC0gc3gpO1xuICAgIGNvbnN0IGhlYWRMZW4gPSAxNDtcbiAgICB0aGlzLmd1aWRlR2Z4LmZpbGxTdHlsZSgweGY1Yzk2OSwgMSk7XG4gICAgdGhpcy5ndWlkZUdmeC5maWxsVHJpYW5nbGUoXG4gICAgICBleCxcbiAgICAgIGV5LFxuICAgICAgZXggLSBoZWFkTGVuICogTWF0aC5jb3MoYW5nbGUgLSAwLjUpLFxuICAgICAgZXkgLSBoZWFkTGVuICogTWF0aC5zaW4oYW5nbGUgLSAwLjUpLFxuICAgICAgZXggLSBoZWFkTGVuICogTWF0aC5jb3MoYW5nbGUgKyAwLjUpLFxuICAgICAgZXkgLSBoZWFkTGVuICogTWF0aC5zaW4oYW5nbGUgKyAwLjUpLFxuICAgICk7XG5cbiAgICBjb25zdCB0cmFkTmFtZSA9IFRSQURJVElPTlNbcHJvcC5kZWYudHJhZGl0aW9uXS5zaG9ydE5hbWU7XG4gICAgdGhpcy5ndWlkZVRleHQuc2V0VGV4dChgVHJ5IGl0ISBEcmFnIG9yIHRhcCBcIiR7cHJvcC5kZWYuc2hvcnRDdWV9XCIgaW50byAke3RyYWROYW1lfWApO1xuICAgIHRoaXMuZ3VpZGVUZXh0LnNldFBvc2l0aW9uKHRoaXMuc2NhbGUud2lkdGggKiAwLjUsIE1hdGgubWluKHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIZWlnaHQgKiAwLjcyLCAoc3kgKyBleSkgKiAwLjUpKTtcbiAgfVxuXG4gIHB1YmxpYyBwYXVzZUZvck1vZGFsKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZVJlYXNvbnMuYWRkKHJlYXNvbik7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BhdXNlZCc7XG4gICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lRnJvbU1vZGFsKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZVJlYXNvbnMuZGVsZXRlKHJlYXNvbik7XG4gICAgaWYgKHRoaXMucGF1c2VSZWFzb25zLnNpemUgPT09IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwYXVzZWQnKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXR1cm5Ub1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VSZWFzb25zLmNsZWFyKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3BzKSB7XG4gICAgICBwLmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgIH1cbiAgICB0aGlzLnByb3BzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFByb3BVaWQgPSBudWxsO1xuICAgIHRoaXMudmlwQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy52aXBDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5ndWlkZWRQcmFjdGljZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZ3VpZGVHZnguc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5ndWlkZVRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUHJvcChmb3JjZWREZWY/OiBQcm9wRWxlbWVudERlZiwgZm9yY2VSYXJlPzogYm9vbGVhbik6IENvbnZleW9yUHJvcCB8IG51bGwge1xuICAgIGNvbnN0IHBvb2wgPSBnZXRQcm9wc0ZvclRyYWRpdGlvbnModGhpcy5jdXJyZW50QWN0LnRyYWRpdGlvbnMpO1xuICAgIGlmIChwb29sLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG5cbiAgICAvLyBFbnN1cmUgbWluaW11bSBzcGFjaW5nIGZyb20gbGVmdCBlbnRyeSBzbyBjYXJkcyBkb24ndCBvdmVybGFwXG4gICAgY29uc3Qgc3Bhd25YID0gdGhpcy5iZWx0TGVmdCArIHRoaXMucHJvcENhcmRXICogMC41NjtcbiAgICBmb3IgKGNvbnN0IGV4aXN0aW5nIG9mIHRoaXMucHJvcHMpIHtcbiAgICAgIGlmICghZXhpc3RpbmcuaXNEcmFnZ2luZyAmJiAhZXhpc3RpbmcuaXNGbHlpbmcgJiYgZXhpc3RpbmcuYmVsdFggPCBzcGF3blggKyB0aGlzLnByb3BDYXJkVyArIDE4KSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGRlZiA9IGZvcmNlZERlZiA/PyBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG4gICAgY29uc3Qgd2FudFJhcmUgPVxuICAgICAgZm9yY2VSYXJlICE9PSB1bmRlZmluZWRcbiAgICAgICAgPyBmb3JjZVJhcmVcbiAgICAgICAgOiBkZWYucmFyZUNhcGFibGUgJiZcbiAgICAgICAgICB0aGlzLmN1cnJlbnRBY3QucmFyZUNoYW5jZSA+IDAgJiZcbiAgICAgICAgICBNYXRoLnJhbmRvbSgpIDwgKHRoaXMudmlwQWN0aXZlID8gTWF0aC5taW4oMC42NSwgdGhpcy5jdXJyZW50QWN0LnJhcmVDaGFuY2UgKyAwLjI1KSA6IHRoaXMuY3VycmVudEFjdC5yYXJlQ2hhbmNlKTtcblxuICAgIGNvbnN0IHVpZCA9IHRoaXMubmV4dFByb3BVaWQrKztcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoc3Bhd25YLCB0aGlzLmJlbHRZKS5zZXREZXB0aCgzMik7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5wcm9wQ2FyZFc7XG4gICAgY29uc3QgaCA9IHRoaXMucHJvcENhcmRIO1xuXG4gICAgLy8gUmFyZSBnb2xkZW4gaGFsb1xuICAgIGNvbnN0IHJhcmVBdXJhID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBpZiAod2FudFJhcmUpIHtcbiAgICAgIHJhcmVBdXJhLmZpbGxTdHlsZSgweGY1Yzk2OSwgMC4yOCk7XG4gICAgICByYXJlQXVyYS5maWxsUm91bmRlZFJlY3QoLXcgKiAwLjU2LCAtaCAqIDAuNTYsIHcgKiAxLjEyLCBoICogMS4xMiwgMTYpO1xuICAgIH1cblxuICAgIC8vIE9ybmF0ZSBwYXJjaG1lbnQgc3RhZ2VoYW5kIGNyYXRlIGNhcmRcbiAgICBjb25zdCBjYXJkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmRCZy5maWxsU3R5bGUod2FudFJhcmUgPyAweGZmZjVkNCA6IDB4ZmFmMGQ3LCAwLjk4KTtcbiAgICBjYXJkQmcubGluZVN0eWxlKHdhbnRSYXJlID8gMyA6IDIsIHdhbnRSYXJlID8gMHhmNWI4MmUgOiAweDljNmIyZCwgMSk7XG4gICAgY2FyZEJnLmZpbGxSb3VuZGVkUmVjdCgtdyAqIDAuNSwgLWggKiAwLjUsIHcsIGgsIDEyKTtcbiAgICBjYXJkQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgKiAwLjUsIC1oICogMC41LCB3LCBoLCAxMik7XG5cbiAgICAvLyBTZWxlY3Rpb24gcmluZ1xuICAgIGNvbnN0IHNlbGVjdFJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHNlbGVjdFJpbmcubGluZVN0eWxlKDMuNSwgMHhmNWM5NjksIDEpO1xuICAgIHNlbGVjdFJpbmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgKiAwLjUzLCAtaCAqIDAuNTMsIHcgKiAxLjA2LCBoICogMS4wNiwgMTQpO1xuICAgIHNlbGVjdFJpbmcuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBOb3JtYWxpemVkIHJhc3RlciBwcm9wIHNwcml0ZVxuICAgIGNvbnN0IGljb25TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAtMTAsIGRlZi5zaGVldEtleSwgZGVmLmZyYW1lSW5kZXgpO1xuICAgIGNvbnN0IHRhcmdldEljb25TaXplID0gTWF0aC5taW4oNjQsIGggKiAwLjU4KTtcbiAgICBpZiAoZGVmLnNoZWV0S2V5ID09PSAncHJvcHNfY29tbWVkaWEnKSB7XG4gICAgICBpY29uU3ByaXRlLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBpY29uU3ByaXRlLnNldFNjYWxlKHRhcmdldEljb25TaXplIC8gMjEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gNTEyeDUxMiBib3R0b20tYW5jaG9yZWQgY2VsbCB3aGVyZSBvcGFxdWUgc3ViamVjdCBpcyB+MjMwcHggdGFsbFxuICAgICAgaWNvblNwcml0ZS5zZXRPcmlnaW4oMC41LCAwLjcyKTtcbiAgICAgIGljb25TcHJpdGUuc2V0U2NhbGUodGFyZ2V0SWNvblNpemUgLyAyMzUpO1xuICAgIH1cblxuICAgIC8vIFJlYWRhYmxlIHByb3AgbGFiZWxcbiAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgaCAqIDAuMzQsIGRlZi5zaG9ydEN1ZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhQm9keSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiB3IDwgMTA4ID8gJzExcHgnIDogJzEyLjVweCcsXG4gICAgICAgIGNvbG9yOiAnIzJhMTgxMCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHcgLSAxMCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3JhcmVBdXJhLCBjYXJkQmcsIHNlbGVjdFJpbmcsIGljb25TcHJpdGUsIGxhYmVsVGV4dF0pO1xuXG4gICAgbGV0IHJhcmVCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCB1bmRlZmluZWQ7XG4gICAgaWYgKHdhbnRSYXJlKSB7XG4gICAgICByYXJlQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh3ICogMC40MiwgLWggKiAwLjQ0LCAnXHVEODNEXHVEQzUxJywge1xuICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnRhaW5lci5hZGQocmFyZUJhZGdlKTtcbiAgICB9XG5cbiAgICBjb250YWluZXIuc2V0U2l6ZSh3LCBoKTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG4gICAgdGhpcy5pbnB1dC5zZXREcmFnZ2FibGUoY29udGFpbmVyKTtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlUmVhc29ucy5zaXplID4gMCkgcmV0dXJuO1xuICAgICAgdGhpcy5zZWxlY3RQcm9wKHVpZCk7XG4gICAgICBzb3VuZENvbnRyb2xsZXIucGxheUNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBwcm9wOiBDb252ZXlvclByb3AgPSB7XG4gICAgICB1aWQsXG4gICAgICBkZWYsXG4gICAgICBpc1JhcmU6IHdhbnRSYXJlLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgY2FyZEJnLFxuICAgICAgc2VsZWN0UmluZyxcbiAgICAgIHJhcmVBdXJhLFxuICAgICAgaWNvblNwcml0ZSxcbiAgICAgIGxhYmVsVGV4dCxcbiAgICAgIHJhcmVCYWRnZSxcbiAgICAgIGJlbHRYOiBzcGF3blgsXG4gICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgIGlzRmx5aW5nOiBmYWxzZSxcbiAgICAgIGxvb3BlZE9uY2U6IGZhbHNlLFxuICAgIH07XG5cbiAgICB0aGlzLnByb3BzLnB1c2gocHJvcCk7XG4gICAgcmVjb3JkRGlzY292ZXJlZFByb3AoZGVmLmlkKTtcblxuICAgIC8vIEdlbnRsZSBwb3AtaW5cbiAgICBjb250YWluZXIuc2V0U2NhbGUoMC43NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgcmV0dXJuIHByb3A7XG4gIH1cblxuICBwcml2YXRlIHN1Ym1pdFByb3BUb0Jvb3RoKHByb3A6IENvbnZleW9yUHJvcCwgYm9vdGg6IEJvb3RoTm9kZSk6IHZvaWQge1xuICAgIGlmIChwcm9wLmlzRmx5aW5nKSByZXR1cm47XG4gICAgcHJvcC5pc0ZseWluZyA9IHRydWU7XG4gICAgcHJvcC5jb250YWluZXIuZGlzYWJsZUludGVyYWN0aXZlKCk7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRQcm9wVWlkID09PSBwcm9wLnVpZCkge1xuICAgICAgdGhpcy5zZWxlY3RQcm9wKG51bGwpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmd1aWRlZFByYWN0aWNlQWN0aXZlICYmIHByb3AudWlkID09PSB0aGlzLmd1aWRlZFByb3BVaWQpIHtcbiAgICAgIHRoaXMuZ3VpZGVkUHJhY3RpY2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuZ3VpZGVkUHJvcFVpZCA9IG51bGw7XG4gICAgICB0aGlzLmd1aWRlR2Z4LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5ndWlkZVRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNDb3JyZWN0ID0gcHJvcC5kZWYudHJhZGl0aW9uID09PSBib290aC50cmFkaXRpb25JZDtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBwcm9wLmNvbnRhaW5lcixcbiAgICAgIHg6IGJvb3RoLmJhc2VYLFxuICAgICAgeTogYm9vdGguYmFzZVkgLSAxMixcbiAgICAgIHNjYWxlOiAwLjQ1LFxuICAgICAgYWxwaGE6IDAuMjUsXG4gICAgICBkdXJhdGlvbjogMjEwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZUluJyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5yZW1vdmVQcm9wKHByb3ApO1xuICAgICAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVDb3JyZWN0TWF0Y2gocHJvcCwgYm9vdGgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuaGFuZGxlV3JvbmdNYXRjaChwcm9wLCBib290aCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZVByb3AocHJvcDogQ29udmV5b3JQcm9wKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5wcm9wcy5pbmRleE9mKHByb3ApO1xuICAgIGlmIChpZHggIT09IC0xKSB0aGlzLnByb3BzLnNwbGljZShpZHgsIDEpO1xuICAgIHByb3AuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNvcnJlY3RNYXRjaChwcm9wOiBDb252ZXlvclByb3AsIGJvb3RoOiBCb290aE5vZGUpOiB2b2lkIHtcbiAgICB0aGlzLm1hdGNoZXMgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuXG4gICAgY29uc3QgaXNWaXBSYXJlQm9udXMgPSBwcm9wLmlzUmFyZSAmJiB0aGlzLnZpcEFjdGl2ZTtcbiAgICBjb25zdCBpc1JhcmUgPSBwcm9wLmlzUmFyZTtcbiAgICBjb25zdCBiYXNlUHRzID0gMTAwO1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gTWF0aC5taW4oODAsICh0aGlzLnN0cmVhayAtIDEpICogMTUpO1xuICAgIGNvbnN0IHRvdGFsUHRzID0gaXNWaXBSYXJlQm9udXNcbiAgICAgID8gKGJhc2VQdHMgKyBzdHJlYWtCb251cykgKiAyICsgMTAwXG4gICAgICA6IGlzUmFyZVxuICAgICAgICA/IGJhc2VQdHMgKyBzdHJlYWtCb251cyArIDc1XG4gICAgICAgIDogYmFzZVB0cyArIHN0cmVha0JvbnVzO1xuXG4gICAgdGhpcy5zY29yZSArPSB0b3RhbFB0cztcbiAgICBpZiAoaXNSYXJlKSB7XG4gICAgICB0aGlzLnJhcmVNYXRjaGVzICs9IDE7XG4gICAgfVxuXG4gICAgaWYgKGlzVmlwUmFyZUJvbnVzKSB7XG4gICAgICB0aGlzLmFwcHJvdmFsID0gTWF0aC5taW4oMTAwLCB0aGlzLmFwcHJvdmFsICsgMTIpO1xuICAgICAgc291bmRDb250cm9sbGVyLnBsYXlSYXJlQ2hpbWUoKTtcbiAgICAgIHRoaXMuc3Bhd25Hb2xkZW5TcGFya2xlcyhib290aC5iYXNlWCwgYm9vdGguYmFzZVksIDMyKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoYm9vdGguYmFzZVgsIGJvb3RoLmJhc2VZIC0gMzgsIGArJHt0b3RhbFB0c30gXHVEODNEXHVEQzUxIFZJUCBSQVJFIWAsICcjZmZlNTg1JywgMjIpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdoaW50OnNob3cnLCB7XG4gICAgICAgIHRleHQ6IGBcdUQ4M0RcdURDNTEgVklQIFNjaG9sYXIgQXBwbGF1ZHMhICR7cHJvcC5kZWYubmFtZX06ICR7cHJvcC5kZWYucGxhaW5EZWZpbml0aW9ufWAsXG4gICAgICAgIGtpbmQ6ICdvaycsXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKGlzUmFyZSkge1xuICAgICAgdGhpcy5hcHByb3ZhbCA9IE1hdGgubWluKDEwMCwgdGhpcy5hcHByb3ZhbCArIDYpO1xuICAgICAgc291bmRDb250cm9sbGVyLnBsYXlSYXJlQ2hpbWUoKTtcbiAgICAgIHRoaXMuc3Bhd25Hb2xkZW5TcGFya2xlcyhib290aC5iYXNlWCwgYm9vdGguYmFzZVksIDIyKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoYm9vdGguYmFzZVgsIGJvb3RoLmJhc2VZIC0gMzYsIGArJHt0b3RhbFB0c30gXHUyNzI4IFJBUkUhYCwgJyNmZmUwN2QnLCAyMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXBwcm92YWwgPSBNYXRoLm1pbigxMDAsIHRoaXMuYXBwcm92YWwgKyAzKTtcbiAgICAgIHNvdW5kQ29udHJvbGxlci5wbGF5R29uZygpO1xuICAgICAgdGhpcy5zcGF3bkdvbGRlblNwYXJrbGVzKGJvb3RoLmJhc2VYLCBib290aC5iYXNlWSwgMTQpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChib290aC5iYXNlWCwgYm9vdGguYmFzZVkgLSAzMiwgYCske3RvdGFsUHRzfWAsICcjZmZmM2NmJywgMTgpO1xuICAgIH1cblxuICAgIC8vIEhhcHB5IGJvb3RoIGJvdW5jZVxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBib290aC5jb250YWluZXIsXG4gICAgICBzY2FsZVg6IDEuMDgsXG4gICAgICBzY2FsZVk6IDEuMDgsXG4gICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZSgxNCk7XG4gICAgfVxuXG4gICAgZ2FtZUV2ZW50cy5lbWl0KCd0cmFkaXRpb246bWF0Y2hlZCcsIGJvb3RoLnRyYWRpdGlvbklkKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcblxuICAgIC8vIENoZWNrIEFjdCBjb21wbGV0aW9uXG4gICAgaWYgKHRoaXMubWF0Y2hlcyA+PSB0aGlzLmN1cnJlbnRBY3QudGFyZ2V0TWF0Y2hlcykge1xuICAgICAgdGhpcy5jb21wbGV0ZUFjdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlV3JvbmdNYXRjaChwcm9wOiBDb252ZXlvclByb3AsIGJvb3RoOiBCb290aE5vZGUpOiB2b2lkIHtcbiAgICB0aGlzLm1pc3Rha2VzICs9IDE7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYXBwcm92YWwgPSBNYXRoLm1heCgwLCB0aGlzLmFwcHJvdmFsIC0gMTIpO1xuXG4gICAgc291bmRDb250cm9sbGVyLnBsYXlNaXN0YWtlKCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChib290aC5iYXNlWCwgYm9vdGguYmFzZVkgLSAzMCwgJy0xMiUgQXBwcm92YWwnLCAnI2ZmOGU4ZScsIDE3KTtcblxuICAgIC8vIEdlbnRsZSBzaGFrZSBvbiBib290aFxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBib290aC5jb250YWluZXIsXG4gICAgICB4OiBib290aC5iYXNlWCArIDcsXG4gICAgICBkdXJhdGlvbjogNTUsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAzLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBib290aC5jb250YWluZXIueCA9IGJvb3RoLmJhc2VYO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIGdhbWVFdmVudHMuZW1pdCgnaGludDpzaG93Jywge1xuICAgICAgdGV4dDogYFx1RDgzRFx1RENBMSAke3Byb3AuZGVmLndyb25nTWF0Y2hIaW50fWAsXG4gICAgICBraW5kOiAnZXJyJyxcbiAgICB9KTtcblxuICAgIHRoaXMuZW1pdEh1ZCgpO1xuXG4gICAgaWYgKHRoaXMuYXBwcm92YWwgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ2FwcHJvdmFsJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkdvbGRlblNwYXJrbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcyh4LCB5LCAnc3BhcmtsZV9nb2xkJywge1xuICAgICAgc3BlZWQ6IHsgbWluOiA2NSwgbWF4OiAyMTAgfSxcbiAgICAgIGFuZ2xlOiB7IG1pbjogMCwgbWF4OiAzNjAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjksIGVuZDogMCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IHsgbWluOiA0NTAsIG1heDogODUwIH0sXG4gICAgICBncmF2aXR5WTogMTIwLFxuICAgICAgYmxlbmRNb2RlOiAnQUREJyxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICBlbWl0dGVyLnNldERlcHRoKDYwKTtcbiAgICBlbWl0dGVyLmV4cGxvZGUoY291bnQpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg5NTAsICgpID0+IGVtaXR0ZXIuZGVzdHJveSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1zZzogc3RyaW5nLCBjb2xvcjogc3RyaW5nLCBzaXplOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbERpc3BsYXksIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke3NpemV9cHhgLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzI0MDkwZScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg2Mik7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDU2LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTAwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRWaXBWaXNpdCgpOiB2b2lkIHtcbiAgICB0aGlzLnZpcEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy52aXBUaW1lciA9IHRoaXMuY3VycmVudEFjdC52aXBEdXJhdGlvblNlYztcbiAgICB0aGlzLnZpcFNob3duVGhpc0FjdCA9IHRydWU7XG4gICAgdGhpcy52aXBDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnZpcENvbnRhaW5lci5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnZpcENvbnRhaW5lcixcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDM4MCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgc291bmRDb250cm9sbGVyLnBsYXlWaXBGYW5mYXJlKCk7XG5cbiAgICAvLyBFbnN1cmUgYXQgbGVhc3Qgb25lIHJhcmUgcHJvcCBzcGF3bnMgcHJvbXB0bHkgZm9yIHRoZSBWSVAgU2Nob2xhclxuICAgIGNvbnN0IHJhcmVQb29sID0gZ2V0UHJvcHNGb3JUcmFkaXRpb25zKHRoaXMuY3VycmVudEFjdC50cmFkaXRpb25zKS5maWx0ZXIoKHApID0+IHAucmFyZUNhcGFibGUpO1xuICAgIGlmIChyYXJlUG9vbC5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBwaWNrID0gcmFyZVBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcmFyZVBvb2wubGVuZ3RoKV07XG4gICAgICB0aGlzLnNwYXduUHJvcChwaWNrLCB0cnVlKTtcbiAgICB9XG5cbiAgICBpZiAoIWhhc1NlZW5Qb3B1cCgndmlwX3NjaG9sYXJfZmlyc3QnKSkge1xuICAgICAgbWFya1BvcHVwU2VlbigndmlwX3NjaG9sYXJfZmlyc3QnKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgncG9wdXA6c2hvdycsIENPTkNFUFRfUE9QVVBTLnZpcF9zY2hvbGFyX2ZpcnN0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdoaW50OnNob3cnLCB7XG4gICAgICAgIHRleHQ6ICdcdUQ4M0RcdURDNTEgVklQIFNjaG9sYXIgaGFzIGFycml2ZWQhIE1hdGNoIGdvbGRlbiBSYXJlIENsYXNzaWNhbCBwcm9wcyBmb3IgMlx1MDBENyBib251cyEnLFxuICAgICAgICBraW5kOiAnaW5mbycsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5kVmlwVmlzaXQoKTogdm9pZCB7XG4gICAgdGhpcy52aXBBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnZpcENvb2xkb3duID0gdGhpcy5jdXJyZW50QWN0LnZpcEludGVydmFsU2VjO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnZpcENvbnRhaW5lcixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLnZpcEFjdGl2ZSkgdGhpcy52aXBDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUFjdCgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0ZpbmFsID0gdGhpcy5jdXJyZW50QWN0LmFjdE51bWJlciA+PSBBQ1RTLmxlbmd0aDtcbiAgICB0aGlzLnNjcmVlbiA9IGlzRmluYWwgPyAndmljdG9yeScgOiAnYWN0X2NvbXBsZXRlJztcbiAgICBzb3VuZENvbnRyb2xsZXIucGxheUN1cnRhaW4oKTtcbiAgICB0aGlzLnNwYXduR29sZGVuU3BhcmtsZXModGhpcy5zY2FsZS53aWR0aCAqIDAuNSwgdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjQyLCA0Mik7XG5cbiAgICBjb25zdCBuZXh0VW5sb2NrZWQgPSBNYXRoLm1pbihBQ1RTLmxlbmd0aCwgdGhpcy5jdXJyZW50QWN0LmFjdE51bWJlciArIDEpO1xuICAgIHJlY29yZFByb2dyZXNzKHRoaXMuc2NvcmUsIG5leHRVbmxvY2tlZCk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG5cbiAgICBnYW1lRXZlbnRzLmVtaXQoJ2FjdDpjb21wbGV0ZScsIHtcbiAgICAgIGFjdE51bWJlcjogdGhpcy5jdXJyZW50QWN0LmFjdE51bWJlcixcbiAgICAgIGlzRmluYWxBY3Q6IGlzRmluYWwsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIG1hdGNoZXM6IHRoaXMubWF0Y2hlcyxcbiAgICAgIG1pc3Rha2VzOiB0aGlzLm1pc3Rha2VzLFxuICAgICAgcmFyZU1hdGNoZXM6IHRoaXMucmFyZU1hdGNoZXMsXG4gICAgICBhcHByb3ZhbDogdGhpcy5hcHByb3ZhbCxcbiAgICAgIHJlYWxXb3JsZEZvY3VzOiB0aGlzLmN1cnJlbnRBY3QucmVhbFdvcmxkRm9jdXMsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246ICdhcHByb3ZhbCcgfCAndGltZScpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgc291bmRDb250cm9sbGVyLnBsYXlNaXN0YWtlKCk7XG4gICAgcmVjb3JkUHJvZ3Jlc3ModGhpcy5zY29yZSwgdGhpcy5jdXJyZW50QWN0LmFjdE51bWJlcik7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG5cbiAgICBnYW1lRXZlbnRzLmVtaXQoJ2dhbWU6b3ZlcicsIHtcbiAgICAgIHJlYXNvbixcbiAgICAgIGFjdE51bWJlcjogdGhpcy5jdXJyZW50QWN0LmFjdE51bWJlcixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbWF0Y2hlczogdGhpcy5tYXRjaGVzLFxuICAgICAgdGFyZ2V0TWF0Y2hlczogdGhpcy5jdXJyZW50QWN0LnRhcmdldE1hdGNoZXMsXG4gICAgICBtaXN0YWtlczogdGhpcy5taXN0YWtlcyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnNpbVN0ZXAoZHQpO1xuICB9XG5cbiAgcHVibGljIHNpbVN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYW1iaWVudFBoYXNlICs9IGR0O1xuICAgIHRoaXMuZHJhd0xhbnRlcm5HbG93cygpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZVJlYXNvbnMuc2l6ZSA+IDApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQYXVzZSBjb252ZXlvciAmIHRpbWVyIGR1cmluZyBBY3QgSSBoYW5kcy1vbiBndWlkZWQgZmlyc3QgbWF0Y2hcbiAgICBpZiAodGhpcy5ndWlkZWRQcmFjdGljZUFjdGl2ZSkge1xuICAgICAgdGhpcy5kcmF3R3VpZGVkQXJyb3coKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDdXJ0YWluIFRpbWVyXG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lUmVtYWluaW5nIC0gZHQpO1xuICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ3RpbWUnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDb252ZXlvciBhbmltYXRpb24gJiBwcm9wIG1vdmVtZW50XG4gICAgY29uc3Qgc3BlZWQgPSB0aGlzLmN1cnJlbnRBY3QuY29udmV5b3JTcGVlZDtcbiAgICB0aGlzLmJlbHRPZmZzZXQgKz0gc3BlZWQgKiBkdDtcbiAgICB0aGlzLmRyYXdDb252ZXlvcigpO1xuXG4gICAgY29uc3QgZXhpdFggPSB0aGlzLmJlbHRSaWdodCAtIHRoaXMucHJvcENhcmRXICogMC40NTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wcm9wcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucHJvcHNbaV07XG4gICAgICBpZiAocC5pc0RyYWdnaW5nIHx8IHAuaXNGbHlpbmcpIGNvbnRpbnVlO1xuICAgICAgcC5iZWx0WCArPSBzcGVlZCAqIGR0O1xuICAgICAgcC5jb250YWluZXIueCA9IHAuYmVsdFg7XG4gICAgICBwLmNvbnRhaW5lci55ID0gdGhpcy5iZWx0WSArIE1hdGguc2luKHRoaXMuYW1iaWVudFBoYXNlICogNCArIHAudWlkKSAqIDI7XG5cbiAgICAgIGlmIChwLmJlbHRYID4gZXhpdFgpIHtcbiAgICAgICAgaWYgKHRoaXMuY3VycmVudEFjdC5hY3ROdW1iZXIgPT09IDEgJiYgIXAubG9vcGVkT25jZSkge1xuICAgICAgICAgIC8vIEZyaWVuZGx5IGJhY2tzdGFnZSBsb29wIG9uY2UgaW4gQWN0IElcbiAgICAgICAgICBwLmxvb3BlZE9uY2UgPSB0cnVlO1xuICAgICAgICAgIHAuYmVsdFggPSB0aGlzLmJlbHRMZWZ0ICsgdGhpcy5wcm9wQ2FyZFcgKiAwLjU1O1xuICAgICAgICAgIHAuY29udGFpbmVyLnggPSBwLmJlbHRYO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmICh0aGlzLnNlbGVjdGVkUHJvcFVpZCA9PT0gcC51aWQpIHtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0UHJvcChudWxsKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5yZW1vdmVQcm9wKHApO1xuICAgICAgICAgIHRoaXMuYXBwcm92YWwgPSBNYXRoLm1heCgwLCB0aGlzLmFwcHJvdmFsIC0gOCk7XG4gICAgICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgICAgIHNvdW5kQ29udHJvbGxlci5wbGF5TWlzdGFrZSgpO1xuICAgICAgICAgIGdhbWVFdmVudHMuZW1pdCgnaGludDpzaG93Jywge1xuICAgICAgICAgICAgdGV4dDogYFx1MjNGMSBcIiR7cC5kZWYuc2hvcnRDdWV9XCIgbWlzc2VkIGl0cyBzdGFnZSBjdWUhICgtOCUgQXBwcm92YWwpYCxcbiAgICAgICAgICAgIGtpbmQ6ICdlcnInLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIGlmICh0aGlzLmFwcHJvdmFsIDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdhcHByb3ZhbCcpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwYXduIG5ldyBwcm9wc1xuICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5zcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5wcm9wcy5sZW5ndGggPCB0aGlzLmN1cnJlbnRBY3QubWF4T25CZWx0KSB7XG4gICAgICBjb25zdCBzcGF3bmVkID0gdGhpcy5zcGF3blByb3AoKTtcbiAgICAgIGlmIChzcGF3bmVkKSB7XG4gICAgICAgIHRoaXMuc3Bhd25UaW1lciA9IHRoaXMuY3VycmVudEFjdC5zcGF3bkludGVydmFsU2VjO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zcGF3blRpbWVyID0gMC41O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFZJUCBTY2hvbGFyIHNjaGVkdWxpbmcgKEFjdHMgSUkrKVxuICAgIGlmICh0aGlzLmN1cnJlbnRBY3QudmlwRHVyYXRpb25TZWMgPiAwKSB7XG4gICAgICBpZiAodGhpcy52aXBBY3RpdmUpIHtcbiAgICAgICAgdGhpcy52aXBUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMudmlwVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZW5kVmlwVmlzaXQoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy52aXBDb29sZG93biAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMudmlwQ29vbGRvd24gPD0gMCB8fCAoIXRoaXMudmlwU2hvd25UaGlzQWN0ICYmIHRoaXMubWF0Y2hlcyA+PSAzKSkge1xuICAgICAgICAgIHRoaXMuc3RhcnRWaXBWaXNpdCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5odWRFbWl0QWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMuaHVkRW1pdEFjY3VtID49IDAuMTUpIHtcbiAgICAgIHRoaXMuaHVkRW1pdEFjY3VtID0gMDtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBIdWRTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBhY3ROdW1iZXI6IHRoaXMuY3VycmVudEFjdC5hY3ROdW1iZXIsXG4gICAgICBhY3RSb21hbjogdGhpcy5jdXJyZW50QWN0LnJvbWFuLFxuICAgICAgYWN0VGl0bGU6IHRoaXMuY3VycmVudEFjdC50aXRsZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNjb3JlLCBnZXRTYXZlRGF0YSgpLmhpZ2hTY29yZSksXG4gICAgICBtYXRjaGVzOiB0aGlzLm1hdGNoZXMsXG4gICAgICB0YXJnZXRNYXRjaGVzOiB0aGlzLmN1cnJlbnRBY3QudGFyZ2V0TWF0Y2hlcyxcbiAgICAgIG1pc3Rha2VzOiB0aGlzLm1pc3Rha2VzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIHJhcmVNYXRjaGVzOiB0aGlzLnJhcmVNYXRjaGVzLFxuICAgICAgYXBwcm92YWw6IHRoaXMuYXBwcm92YWwsXG4gICAgICB0aW1lUmVtYWluaW5nOiB0aGlzLnRpbWVSZW1haW5pbmcsXG4gICAgICBkdXJhdGlvblNlY29uZHM6IHRoaXMuY3VycmVudEFjdC5kdXJhdGlvblNlY29uZHMsXG4gICAgICB2aXBBY3RpdmU6IHRoaXMudmlwQWN0aXZlLFxuICAgICAgdmlwVGltZVJlbWFpbmluZzogdGhpcy52aXBUaW1lcixcbiAgICAgIGFjdGl2ZVRyYWRpdGlvbnM6IFsuLi50aGlzLmN1cnJlbnRBY3QudHJhZGl0aW9uc10sXG4gICAgICBwcm9wc09uQmVsdDogdGhpcy5wcm9wcy5sZW5ndGgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdEh1ZCgpOiB2b2lkIHtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ2h1ZDp1cGRhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBY3RDb25maWcsIFBvcHVwRGlhbG9ndWVEYXRhLCBQcm9wRWxlbWVudERlZiwgVHJhZGl0aW9uRGVmLCBUcmFkaXRpb25JZCwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFJBRElUSU9OUzogUmVjb3JkPFRyYWRpdGlvbklkLCBUcmFkaXRpb25EZWY+ID0ge1xuICB3YXlhbmc6IHtcbiAgICBpZDogJ3dheWFuZycsXG4gICAgbmFtZTogJ1dheWFuZyBLdWxpdCcsXG4gICAgc2hvcnROYW1lOiAnV2F5YW5nIEt1bGl0JyxcbiAgICByZWdpb246ICdTb3V0aGVhc3QgQXNpYScsXG4gICAgY29sb3JIZXg6ICcjRTU5QTNBJyxcbiAgICBjb2xvckludDogMHhlNTlhM2EsXG4gICAgaG90a2V5OiAxLFxuICAgIGJvb3RoS2V5OiAnYm9vdGhfd2F5YW5nJyxcbiAgICBpY29uOiAnXHVEODNDXHVERkVFJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1RyYWRpdGlvbmFsIEluZG9uZXNpYW4gYW5kIFNvdXRoZWFzdCBBc2lhbiBzaGFkb3ctcHVwcGV0IHRoZWF0ZXIgd2hlcmUgaW50cmljYXRlbHkgY2FydmVkIGxlYXRoZXIgcHVwcGV0cyBkYW5jZSBiZWhpbmQgYSBnbG93aW5nIG9pbC1sYW1wIHNjcmVlbiB0byBsaXZlIGdhbWVsYW4gbXVzaWMuJyxcbiAgICByZWFsV29ybGRSb2xlOlxuICAgICAgJ01hc3RlciBEYWxhbmcgKHN0b3J5dGVsbGVyLXB1cHBldGVlciksIGxlYXRoZXIgY2FydmVycywgYW5kIEdhbWVsYW4gcGVyY3Vzc2lvbiBlbnNlbWJsZSBjb29yZGluYXRpbmcgbGlnaHQsIHNoYWRvdywgYW5kIG11c2ljIGFsbCBuaWdodC4nLFxuICB9LFxuICBub2g6IHtcbiAgICBpZDogJ25vaCcsXG4gICAgbmFtZTogJ05vaCAmIEthYnVraScsXG4gICAgc2hvcnROYW1lOiAnTm9oICYgS2FidWtpJyxcbiAgICByZWdpb246ICdKYXBhbicsXG4gICAgY29sb3JIZXg6ICcjRDk1MzRGJyxcbiAgICBjb2xvckludDogMHhkOTUzNGYsXG4gICAgaG90a2V5OiAyLFxuICAgIGJvb3RoS2V5OiAnYm9vdGhfbm9oJyxcbiAgICBpY29uOiAnXHVEODNDXHVERkFEJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0NsYXNzaWNhbCBKYXBhbmVzZSB0aGVhdGVyIGJsZW5kaW5nIHBvZXRpYywgc2xvdy1tb3Rpb24gbWFza2VkIGRyYW1hIChOb2gpIHdpdGggYm9sZCwga2luZXRpYyBzdGFnZWNyYWZ0LCBkcmFtYXRpYyBmcm96ZW4gcG9zZXMsIGFuZCBhdWRpZW5jZS1jcm9zc2luZyBydW53YXlzIChLYWJ1a2kpLicsXG4gICAgcmVhbFdvcmxkUm9sZTpcbiAgICAgICdIaW5va2ktd29vZCBzdGFnZSBjYXJwZW50ZXJzLCB0cmFkaXRpb25hbCBOb2ggbWFzayBzY3VscHRvcnMsIGFuZCBjaG9yZW9ncmFwaGVycyB0aW1pbmcgZXZlcnkgZ2xpZGluZyBzdGVwIGFuZCBkcmFtYXRpYyBzdHJpa2UuJyxcbiAgfSxcbiAgbmF0eWE6IHtcbiAgICBpZDogJ25hdHlhJyxcbiAgICBuYW1lOiAnTmF0eWFzaGFzdHJhJyxcbiAgICBzaG9ydE5hbWU6ICdOYXR5YXNoYXN0cmEnLFxuICAgIHJlZ2lvbjogJ1NvdXRoIEFzaWEgKFNhbnNrcml0KScsXG4gICAgY29sb3JIZXg6ICcjMkNBNThEJyxcbiAgICBjb2xvckludDogMHgyY2E1OGQsXG4gICAgaG90a2V5OiAzLFxuICAgIGJvb3RoS2V5OiAnYm9vdGhfbmF0eWEnLFxuICAgIGljb246ICdcdUQ4M0VcdURFQjcnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQW5jaWVudCBTYW5za3JpdCBjbGFzc2ljYWwgcGVyZm9ybWFuY2UgaGFuZGJvb2sgdW5pdGluZyBkYW5jZSwgbXVzaWMsIGZhY2lhbCBleHByZXNzaW9ucyAocmFzYXMpLCBhbmQgc3ltYm9saWMgaGFuZCBnZXN0dXJlcyAobXVkcmFzKSB0byBhd2FrZW4gc2hhcmVkIGVtb3Rpb25zLicsXG4gICAgcmVhbFdvcmxkUm9sZTpcbiAgICAgICdDbGFzc2ljYWwgZGFuY2UtZHJhbWEgZGlyZWN0b3JzLCBleHByZXNzaXZlIGFjdGluZyBjb2FjaGVzLCBhbmQgc2FjcmVkIHN0YWdlIGRlc2lnbmVycyB3aG8gcHJlc2VydmUgY2VudHVyaWVzLW9sZCBtb3ZlbWVudCB2b2NhYnVsYXJpZXMuJyxcbiAgfSxcbiAgY29tbWVkaWE6IHtcbiAgICBpZDogJ2NvbW1lZGlhJyxcbiAgICBuYW1lOiBcIkNvbW1lZGlhIGRlbGwnYXJ0ZVwiLFxuICAgIHNob3J0TmFtZTogJ0NvbW1lZGlhJyxcbiAgICByZWdpb246ICdJdGFseScsXG4gICAgY29sb3JIZXg6ICcjNDhBODY4JyxcbiAgICBjb2xvckludDogMHg0OGE4NjgsXG4gICAgaG90a2V5OiA0LFxuICAgIGJvb3RoS2V5OiAnYm9vdGhfY29tbWVkaWEnLFxuICAgIGljb246ICdcdUQ4M0NcdURDQ0YnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnTGl2ZWx5IEl0YWxpYW4gUmVuYWlzc2FuY2UgaW1wcm92aXNhdGlvbmFsIGNvbWVkeSBwZXJmb3JtZWQgYnkgdHJhdmVsaW5nIHRyb3VwZXMgd2VhcmluZyBleHByZXNzaXZlIGxlYXRoZXIgaGFsZi1tYXNrcywgaW1wcm92aXNpbmcgd2l0dHkgam9rZXMgYW5kIHBoeXNpY2FsIGdhZ3MuJyxcbiAgICByZWFsV29ybGRSb2xlOlxuICAgICAgJ0Vuc2VtYmxlIGltcHJvdiBkaXJlY3RvcnMsIGxlYXRoZXIgbWFzayBtYWtlcnMsIGFuZCBwcm9wIG1hc3RlcnMgY3JhZnRpbmcgc2FmZSBjb21lZGljIHNsYXBzdGlja3MgYW5kIGJhY2tzdGFnZSBzY2VuYXJpbyBjdWUgYm9hcmRzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFJBRElUSU9OX09SREVSOiBUcmFkaXRpb25JZFtdID0gWyd3YXlhbmcnLCAnbm9oJywgJ25hdHlhJywgJ2NvbW1lZGlhJ107XG5cbmV4cG9ydCBjb25zdCBQUk9QX0VMRU1FTlRTOiBQcm9wRWxlbWVudERlZltdID0gW1xuICAvLyBXYXlhbmcgS3VsaXQgKHByb3BzX3dheWFuZ180eDEpXG4gIHtcbiAgICBpZDogJ2JsZW5jb25nJyxcbiAgICBuYW1lOiAnT2lsLUxhbXAgU2NyZWVuIChCbGVuY29uZyknLFxuICAgIHNob3J0Q3VlOiAnQmxlbmNvbmcgTGFtcCcsXG4gICAgdHJhZGl0aW9uOiAnd2F5YW5nJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX3dheWFuZycsXG4gICAgZnJhbWVJbmRleDogMCxcbiAgICByYXJlQ2FwYWJsZTogdHJ1ZSxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBoYW5naW5nIGJyYXNzIG9pbCBsYW1wIChibGVuY29uZykgY2FzdHMgZmxpY2tlcmluZyBzaGFkb3dzIG9mIGxlYXRoZXIgcHVwcGV0cyBvbnRvIGEgc3RyZXRjaGVkIHdoaXRlIGNsb3RoIHNjcmVlbi4nLFxuICAgIHJlYWxXb3JsZFdvcmtmbG93OlxuICAgICAgJ0Zlc3RpdmFsIGxpZ2h0aW5nIGRlc2lnbmVycyBjYXJlZnVsbHkgYmFsYW5jZSB3YXJtIGZsaWNrZXIgbGFtcHMgc28gcHVwcGV0IHNoYWRvd3Mgc3RheSBzaGFycCB3aXRob3V0IG92ZXJoZWF0aW5nIHRoZSBzY3JlZW4uJyxcbiAgICB3cm9uZ01hdGNoSGludDpcbiAgICAgICdUaGUgQmxlbmNvbmcgb2lsLWxhbXAgc2NyZWVuIGNhc3RzIGZsaWNrZXJpbmcgc2hhZG93IHB1cHBldHMgXHUyMDE0IGl0IGJlbG9uZ3MgdG8gV2F5YW5nIEt1bGl0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NoYWRvd19wdXBwZXQnLFxuICAgIG5hbWU6ICdMZWF0aGVyIFNoYWRvdyBQdXBwZXQnLFxuICAgIHNob3J0Q3VlOiAnU2hhZG93IFB1cHBldCcsXG4gICAgdHJhZGl0aW9uOiAnd2F5YW5nJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX3dheWFuZycsXG4gICAgZnJhbWVJbmRleDogMSxcbiAgICByYXJlQ2FwYWJsZTogZmFsc2UsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0hhbmQtY2FydmVkIGZyb20gYnVmZmFsbyBoaWRlIHdpdGggdGlueSBsYWN5IGN1dG91dHMgc28gbGFudGVybiBsaWdodCBzaGluZXMgdGhyb3VnaCB0aGUgcHVwcGV0XHUyMDE5cyBzaWxob3VldHRlLicsXG4gICAgcmVhbFdvcmxkV29ya2Zsb3c6XG4gICAgICAnTXVzZXVtIGN1cmF0b3JzIHN0b3JlIGxlYXRoZXIgcHVwcGV0cyBmbGF0IGluIGNsaW1hdGUtY29udHJvbGxlZCB0cmF5cyBzbyB0aGUgY2FydmVkIGhpZGUgbmV2ZXIgd2FycHMuJyxcbiAgICB3cm9uZ01hdGNoSGludDpcbiAgICAgICdDYXJ2ZWQgbGVhdGhlciBzaGFkb3cgcHVwcGV0cyBhcmUgdGhlIHN0YXJzIG9mIFNvdXRoZWFzdCBBc2lhbiBXYXlhbmcgS3VsaXQhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGFsYW5nX3JvZCcsXG4gICAgbmFtZTogXCJEYWxhbmcncyBDb250cm9sIFJvZFwiLFxuICAgIHNob3J0Q3VlOiAnRGFsYW5nIFJvZCcsXG4gICAgdHJhZGl0aW9uOiAnd2F5YW5nJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX3dheWFuZycsXG4gICAgZnJhbWVJbmRleDogMixcbiAgICByYXJlQ2FwYWJsZTogZmFsc2UsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0Egc21vb3RoIGN1cnZlZCBob3JuIHJvZCB1c2VkIGJ5IHRoZSBEYWxhbmcgKG1hc3RlciBwdXBwZXRlZXIpIHRvIG1vdmUgYSBzaGFkb3cgcHVwcGV0XHUyMDE5cyBhcm1zIGFuZCBicmluZyBjaGFyYWN0ZXJzIHRvIGxpZmUuJyxcbiAgICByZWFsV29ybGRXb3JrZmxvdzpcbiAgICAgICdQdXBwZXRyeSB0ZWNobmljaWFucyBpbnNwZWN0IGFuZCB0aWUgaG9ybiBqb2ludHMgYmVmb3JlIGV2ZXJ5IHNob3cgc28gdGhlIHB1cHBldGVlciBoYXMgZWZmb3J0bGVzcyB3cmlzdCBjb250cm9sLicsXG4gICAgd3JvbmdNYXRjaEhpbnQ6XG4gICAgICAnVGhlIERhbGFuZyB1c2VzIGN1cnZlZCBjb250cm9sIHJvZHMgdG8gYW5pbWF0ZSBwdXBwZXRzIGluIFdheWFuZyBLdWxpdCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnYW1lbGFuX2dvbmcnLFxuICAgIG5hbWU6ICdHYW1lbGFuIEJyb256ZSBHb25nJyxcbiAgICBzaG9ydEN1ZTogJ0dhbWVsYW4gR29uZycsXG4gICAgdHJhZGl0aW9uOiAnd2F5YW5nJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX3dheWFuZycsXG4gICAgZnJhbWVJbmRleDogMyxcbiAgICByYXJlQ2FwYWJsZTogdHJ1ZSxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBkZWVwIHJlc29uYW50IGJyb256ZSBnb25nIHBsYXllZCBpbiBhIEphdmFuZXNlIGdhbWVsYW4gb3JjaGVzdHJhIHRvIHNpZ25hbCBzY2VuZSBjaGFuZ2VzIGFuZCBkcmFtYXRpYyBlbnRyYW5jZXMuJyxcbiAgICByZWFsV29ybGRXb3JrZmxvdzpcbiAgICAgICdTb3VuZCBlbmdpbmVlcnMgYW5kIGVuc2VtYmxlIGxlYWRlcnMgcGxhY2UgYnJvbnplIGdvbmdzIGJlaGluZCB0aGUgRGFsYW5nIHNvIG11c2ljYWwgY3VlcyBzdGF5IHRpZ2h0bHkgc3luY2VkIHRvIHRoZSBzdG9yeS4nLFxuICAgIHdyb25nTWF0Y2hIaW50OlxuICAgICAgJ1Jlc29uYW50IEdhbWVsYW4gYnJvbnplIGdvbmdzIGFjY29tcGFueSBTb3V0aGVhc3QgQXNpYW4gV2F5YW5nIEt1bGl0IScsXG4gIH0sXG5cbiAgLy8gTm9oICYgS2FidWtpIChwcm9wc19ub2hfNHgxKVxuICB7XG4gICAgaWQ6ICdoYW5hbWljaGknLFxuICAgIG5hbWU6ICdXb29kZW4gSGFuYW1pY2hpIFJ1bndheScsXG4gICAgc2hvcnRDdWU6ICdIYW5hbWljaGknLFxuICAgIHRyYWRpdGlvbjogJ25vaCcsXG4gICAgc2hlZXRLZXk6ICdwcm9wc19ub2gnLFxuICAgIGZyYW1lSW5kZXg6IDAsXG4gICAgcmFyZUNhcGFibGU6IHRydWUsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgcmFpc2VkIHdvb2RlbiB3YWxrd2F5IChcImZsb3dlciBwYXRoXCIpIHN0cmV0Y2hpbmcgcmlnaHQgdGhyb3VnaCB0aGUgYXVkaWVuY2Ugc28gS2FidWtpIGFjdG9ycyBtYWtlIGRyYW1hdGljIGNsb3NlLXVwIGVudHJhbmNlcy4nLFxuICAgIHJlYWxXb3JsZFdvcmtmbG93OlxuICAgICAgJ1N0YWdlIGNhcnBlbnRlcnMgYnVpbGQgYW5kIHBvbGlzaCB0aGUgaGFuYW1pY2hpIHBsYW5rcyB0byBzdXBwb3J0IGVuZXJnZXRpYyBmb290d29yayByaWdodCBiZXNpZGUgdGhlIGF1ZGllbmNlIHNlYXRzLicsXG4gICAgd3JvbmdNYXRjaEhpbnQ6XG4gICAgICAnVGhlIHdvb2RlbiBIYW5hbWljaGkgcnVud2F5IGlzIGEgc2lnbmF0dXJlIHdhbGt3YXkgb2YgSmFwYW5lc2UgTm9oICYgS2FidWtpIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25vaF9tYXNrJyxcbiAgICBuYW1lOiAnQ2FydmVkIE5vaCBNYXNrJyxcbiAgICBzaG9ydEN1ZTogJ05vaCBNYXNrJyxcbiAgICB0cmFkaXRpb246ICdub2gnLFxuICAgIHNoZWV0S2V5OiAncHJvcHNfbm9oJyxcbiAgICBmcmFtZUluZGV4OiAxLFxuICAgIHJhcmVDYXBhYmxlOiB0cnVlLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGhhbmQtY2FydmVkIGN5cHJlc3Mgd29vZCBtYXNrIHdob3NlIGV4cHJlc3Npb24gc2VlbXMgdG8gc2hpZnQgZnJvbSBqb3kgdG8gc29ycm93IHNpbXBseSB3aGVuIHRoZSBhY3RvciB0aWx0cyB0aGVpciBoZWFkLicsXG4gICAgcmVhbFdvcmxkV29ya2Zsb3c6XG4gICAgICAnQmFja3N0YWdlIGRyZXNzZXJzIGhhbmRsZSBOb2ggbWFza3Mgb25seSBieSB0aGVpciBzaWxrIGNvcmRzIHRvIHByb3RlY3QgdGhlIGRlbGljYXRlIG5hdHVyYWwgcGlnbWVudHMuJyxcbiAgICB3cm9uZ01hdGNoSGludDpcbiAgICAgICdTZXJlbmUgY2FydmVkIHdvb2RlbiBtYXNrcyB0aGF0IHNoaWZ0IG1vb2Qgd2l0aCBoZWFkIHRpbHQgYmVsb25nIHRvIEphcGFuZXNlIE5vaCAmIEthYnVraSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXJpYXNoaScsXG4gICAgbmFtZTogJ1Nsb3cgU3VyaWFzaGkgR2xpZGUnLFxuICAgIHNob3J0Q3VlOiAnU3VyaWFzaGkgU3RlcCcsXG4gICAgdHJhZGl0aW9uOiAnbm9oJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX25vaCcsXG4gICAgZnJhbWVJbmRleDogMixcbiAgICByYXJlQ2FwYWJsZTogZmFsc2UsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0Egc21vb3RoIHNsaWRpbmcgd2FsayBpbiB3aGl0ZSB0YWJpIHNvY2tzIHdoZXJlIHRoZSBhY3Rvclx1MjAxOXMgaGVlbHMgc3RheSBsb3cgdG8gdGhlIGN5cHJlc3MgZmxvb3IsIGNyZWF0aW5nIGEgZmxvYXRpbmcsIGRyZWFtbGlrZSBtb3Rpb24uJyxcbiAgICByZWFsV29ybGRXb3JrZmxvdzpcbiAgICAgICdTdGFnZWhhbmRzIHN3ZWVwIGFuZCBidWZmIHRoZSBoaW5va2kgd29vZCBmbG9vciBiZWZvcmUgY3VydGFpbiBzbyBhY3RvcnMgY2FuIGdsaWRlIHNpbGVudGx5IGluIGNvdHRvbiB0YWJpLicsXG4gICAgd3JvbmdNYXRjaEhpbnQ6XG4gICAgICAnR2xpZGluZyBpbiB3aGl0ZSB0YWJpIHNvY2tzIChzdXJpYXNoaSkgaXMgYSBzaWduYXR1cmUgbW92ZW1lbnQgb2YgSmFwYW5lc2UgTm9oICYgS2FidWtpIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21pZV9wb3NlJyxcbiAgICBuYW1lOiAnS2FidWtpIE1pZSBQb3NlIEZhbicsXG4gICAgc2hvcnRDdWU6ICdNaWUgUG9zZSBGYW4nLFxuICAgIHRyYWRpdGlvbjogJ25vaCcsXG4gICAgc2hlZXRLZXk6ICdwcm9wc19ub2gnLFxuICAgIGZyYW1lSW5kZXg6IDMsXG4gICAgcmFyZUNhcGFibGU6IGZhbHNlLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGJvbGQgZm9sZGluZyBmYW4gdXNlZCBkdXJpbmcgYSBcIm1pZVwiXHUyMDE0YSBkcmFtYXRpYyBmcm96ZW4gcG9zZSBhdCB0aGUgcGVhayBvZiBhIEthYnVraSBzY2VuZSB0byBzcG90bGlnaHQgaW50ZW5zZSBlbW90aW9uLicsXG4gICAgcmVhbFdvcmxkV29ya2Zsb3c6XG4gICAgICAnUGVyY3Vzc2lvbmlzdHMgc3RyaWtlIHdvb2RlbiBjbGFwcGVycyAoaHlvc2hpZ2kpIHJpZ2h0IG9uIHRoZSBhY3Rvclx1MjAxOXMgbWllIGZyZWV6ZSB0byBoZWlnaHRlbiBhdWRpZW5jZSBhcHBsYXVzZS4nLFxuICAgIHdyb25nTWF0Y2hIaW50OlxuICAgICAgJ0JvbGQgZm9sZGluZyBmYW5zIGFuZCBmcm96ZW4gTWllIHBvc2VzIGJlbG9uZyB0byBKYXBhbmVzZSBOb2ggJiBLYWJ1a2khJyxcbiAgfSxcblxuICAvLyBOYXR5YXNoYXN0cmEgKHByb3BzX25hdHlhXzR4MSlcbiAge1xuICAgIGlkOiAncmFzYV9mYWNlJyxcbiAgICBuYW1lOiAnUmFzYSBGYWNpYWwgRXhwcmVzc2lvbicsXG4gICAgc2hvcnRDdWU6ICdSYXNhIEV4cHJlc3Npb24nLFxuICAgIHRyYWRpdGlvbjogJ25hdHlhJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX25hdHlhJyxcbiAgICBmcmFtZUluZGV4OiAwLFxuICAgIHJhcmVDYXBhYmxlOiB0cnVlLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdSYXNhIG1lYW5zIFwiZmxhdm9yXCIgb3IgZW1vdGlvbmFsIGVzc2VuY2VcdTIwMTRsaWtlIGpveSwgd29uZGVyLCBvciBjb3VyYWdlXHUyMDE0c2hhcmVkIGNsZWFybHkgdGhyb3VnaCB0aGUgcGVyZm9ybWVyXHUyMDE5cyBleWVzIGFuZCBleWVicm93cy4nLFxuICAgIHJlYWxXb3JsZFdvcmtmbG93OlxuICAgICAgJ0FjdGluZyB0ZWFjaGVycyB1c2UgdGhlIG5pbmUgY2xhc3NpY2FsIHJhc2FzIHRvIGhlbHAgc3R1ZGVudHMgY29tbXVuaWNhdGUgY2xlYXIgZmVlbGluZ3MgZXZlbiB0byB0aGUgYmFjayByb3cuJyxcbiAgICB3cm9uZ01hdGNoSGludDpcbiAgICAgICdSYXNhIChcImVtb3Rpb25hbCBmbGF2b3JcIikgZXhwcmVzc2lvbnMgY29tZSBmcm9tIFNhbnNrcml0IE5hdHlhc2hhc3RyYSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtdWRyYV9oYW5kJyxcbiAgICBuYW1lOiAnSGFuZCBNdWRyYSBHZXN0dXJlJyxcbiAgICBzaG9ydEN1ZTogJ011ZHJhIEdlc3R1cmUnLFxuICAgIHRyYWRpdGlvbjogJ25hdHlhJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX25hdHlhJyxcbiAgICBmcmFtZUluZGV4OiAxLFxuICAgIHJhcmVDYXBhYmxlOiBmYWxzZSxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBzeW1ib2xpYyBoYW5kIHBvc2l0aW9uIChtdWRyYSkgdGhhdCBhY3RzIGxpa2UgdmlzdWFsIHBvZXRyeSwgcmVwcmVzZW50aW5nIGEgYmxvb21pbmcgbG90dXMsIGEgYmlyZCwgYSByaXZlciwgb3IgYSBmZWVsaW5nLicsXG4gICAgcmVhbFdvcmxkV29ya2Zsb3c6XG4gICAgICAnQ2hvcmVvZ3JhcGhlcnMgcmVoZWFyc2UgbXVkcmEgc2VxdWVuY2VzIHdpdGggbGlnaHRpbmcgY3VlcyBzbyBldmVyeSBmaW5nZXIgc2hhcGUgcmVhZHMgY3Jpc3BseSBmcm9tIGFjcm9zcyB0aGUgaGFsbC4nLFxuICAgIHdyb25nTWF0Y2hIaW50OlxuICAgICAgJ1N5bWJvbGljIGhhbmQgZ2VzdHVyZXMgY2FsbGVkIE11ZHJhcyBiZWxvbmcgdG8gU2Fuc2tyaXQgTmF0eWFzaGFzdHJhIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FiaGluYXlhX3Njcm9sbCcsXG4gICAgbmFtZTogJ0FiaGluYXlhIFN0b3J5IFNjcm9sbCcsXG4gICAgc2hvcnRDdWU6ICdBYmhpbmF5YSBTY3JvbGwnLFxuICAgIHRyYWRpdGlvbjogJ25hdHlhJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX25hdHlhJyxcbiAgICBmcmFtZUluZGV4OiAyLFxuICAgIHJhcmVDYXBhYmxlOiBmYWxzZSxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQWJoaW5heWEgaXMgdGhlIGFydCBvZiBcImxlYWRpbmcgdGhlIGF1ZGllbmNlIHRvd2FyZFwiIGEgc3RvcnkgYnkgY29tYmluaW5nIG1vdmVtZW50LCB2b2ljZSwgY29zdHVtZSwgYW5kIGdlbnVpbmUgZW1vdGlvbi4nLFxuICAgIHJlYWxXb3JsZFdvcmtmbG93OlxuICAgICAgJ0FyY2hpdmlzdHMgYW5kIGRpcmVjdG9ycyBzdHVkeSBpbGx1c3RyYXRlZCB0cmVhdGlzZXMgdG8ga2VlcCBjbGFzc2ljYWwgc3Rvcnl0ZWxsaW5nIGdlc3R1cmVzIGFjY3VyYXRlIGFjcm9zcyBnZW5lcmF0aW9ucy4nLFxuICAgIHdyb25nTWF0Y2hIaW50OlxuICAgICAgJ0FiaGluYXlhIHN0b3J5dGVsbGluZyBkaWFncmFtcyBjb21lIGZyb20gdGhlIFNhbnNrcml0IE5hdHlhc2hhc3RyYSB0cmFkaXRpb24hJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3RhZ2VfbWFuZGFsYScsXG4gICAgbmFtZTogJ1NhY3JlZCBTdGFnZSBNYW5kYWxhJyxcbiAgICBzaG9ydEN1ZTogJ1N0YWdlIE1hbmRhbGEnLFxuICAgIHRyYWRpdGlvbjogJ25hdHlhJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX25hdHlhJyxcbiAgICBmcmFtZUluZGV4OiAzLFxuICAgIHJhcmVDYXBhYmxlOiB0cnVlLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGdlb21ldHJpYyBkZXNpZ24gbGFpZCBvdXQgYmVmb3JlIHBlcmZvcm1hbmNlIHRvIGhvbm9yIHRoZSB0aGVhdGVyIHNwYWNlIGFuZCBvcmdhbml6ZSB3aGVyZSBtdXNpY2lhbnMgYW5kIGRhbmNlcnMgc3RhbmQuJyxcbiAgICByZWFsV29ybGRXb3JrZmxvdzpcbiAgICAgICdTdGFnZSBtYW5hZ2VycyB1c2UgZmxvb3IgZ2VvbWV0cnkgYW5kIG1hcmtpbmdzIHRvIGtlZXAgZW5zZW1ibGUgc3BhY2luZyBiYWxhbmNlZCBkdXJpbmcgY29tcGxleCBkYW5jZS1kcmFtYXMuJyxcbiAgICB3cm9uZ01hdGNoSGludDpcbiAgICAgICdTYWNyZWQgZ2VvbWV0cmljIHN0YWdlIG1hbmRhbGFzIGFyZSBwYXJ0IG9mIFNhbnNrcml0IE5hdHlhc2hhc3RyYSEnLFxuICB9LFxuXG4gIC8vIENvbW1lZGlhIGRlbGwnYXJ0ZSAocHJvcHNfY29tbWVkaWFfNHgxKVxuICB7XG4gICAgaWQ6ICdsYXp6aV9oYXQnLFxuICAgIG5hbWU6ICdMYXp6aSBDb21lZHkgQml0JyxcbiAgICBzaG9ydEN1ZTogJ0xhenppIEJpdCcsXG4gICAgdHJhZGl0aW9uOiAnY29tbWVkaWEnLFxuICAgIHNoZWV0S2V5OiAncHJvcHNfY29tbWVkaWEnLFxuICAgIGZyYW1lSW5kZXg6IDAsXG4gICAgcmFyZUNhcGFibGU6IHRydWUsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgcmVoZWFyc2VkIHBoeXNpY2FsIGNvbWVkeSBnYWdcdTIwMTRsaWtlIHRyaXBwaW5nIG92ZXIgYSBoYXQgb3IganVnZ2xpbmcgc25hY2tzXHUyMDE0ZHJvcHBlZCBpbnRvIGFuIGltcHJvdmlzZWQgc2NlbmUgZm9yIGJpZyBsYXVnaHMuJyxcbiAgICByZWFsV29ybGRXb3JrZmxvdzpcbiAgICAgICdJbXByb3YgY29tZWR5IGNvYWNoZXMgc3RpbGwgdGVhY2ggcGh5c2ljYWwgXCJiaXRzXCIgc28gYWN0b3JzIGNhbiBrZWVwIGEgc2NlbmUgbGl2ZWx5IGlmIHNvbWVvbmUgZm9yZ2V0cyBhIGxpbmUuJyxcbiAgICB3cm9uZ01hdGNoSGludDpcbiAgICAgICdQbGF5ZnVsIExhenppIGNvbWVkeSBiaXRzIGFyZSBhIGhhbGxtYXJrIG9mIEl0YWxpYW4gQ29tbWVkaWEgZGVsbFxcJ2FydGUhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGFsZl9tYXNrJyxcbiAgICBuYW1lOiAnTGVhdGhlciBIYWxmLU1hc2snLFxuICAgIHNob3J0Q3VlOiAnSGFsZi1NYXNrJyxcbiAgICB0cmFkaXRpb246ICdjb21tZWRpYScsXG4gICAgc2hlZXRLZXk6ICdwcm9wc19jb21tZWRpYScsXG4gICAgZnJhbWVJbmRleDogMSxcbiAgICByYXJlQ2FwYWJsZTogZmFsc2UsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0Egc2N1bHB0ZWQgbGVhdGhlciBtYXNrIGNvdmVyaW5nIG9ubHkgdGhlIHVwcGVyIGZhY2Ugc28gdGhlIGNvbWVkaWFuXHUyMDE5cyBtb3V0aCBzdGF5cyBmcmVlIHRvIHNwZWFrIGZhc3QsIHdpdHR5IGltcHJvdmlzZWQgZGlhbG9ndWUuJyxcbiAgICByZWFsV29ybGRXb3JrZmxvdzpcbiAgICAgICdBcnRpc2FucyBtb2xkIHdldCBsZWF0aGVyIG92ZXIgd29vZGVuIGZvcm1zIHNvIGVhY2ggc3RvY2sgY2hhcmFjdGVyIChsaWtlIEhhcmxlcXVpbikgaGFzIGFuIHVubWlzdGFrYWJsZSBzaWxob3VldHRlLicsXG4gICAgd3JvbmdNYXRjaEhpbnQ6XG4gICAgICAnRXhwcmVzc2l2ZSBsZWF0aGVyIGhhbGYtbWFza3MgZm9yIGZhc3QgY29tZWRpYyBzcGVlY2ggYmVsb25nIHRvIENvbW1lZGlhIGRlbGxcXCdhcnRlIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhbm92YWNjaW8nLFxuICAgIG5hbWU6ICdDYW5vdmFjY2lvIFNjZW5hcmlvJyxcbiAgICBzaG9ydEN1ZTogJ0Nhbm92YWNjaW8nLFxuICAgIHRyYWRpdGlvbjogJ2NvbW1lZGlhJyxcbiAgICBzaGVldEtleTogJ3Byb3BzX2NvbW1lZGlhJyxcbiAgICBmcmFtZUluZGV4OiAyLFxuICAgIHJhcmVDYXBhYmxlOiBmYWxzZSxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBicmllZiBvdXRsaW5lIHBpbm5lZCBiYWNrc3RhZ2UgbGlzdGluZyBlbnRyYW5jZXMsIGV4aXRzLCBhbmQgcGxvdCB0d2lzdHNcdTIwMTRhY3RvcnMgaW52ZW50IGFsbCB0aGUgYWN0dWFsIHNwb2tlbiBsaW5lcyBvbiB0aGUgc3BvdCEnLFxuICAgIHJlYWxXb3JsZFdvcmtmbG93OlxuICAgICAgJ1N0YWdlIG1hbmFnZXJzIHN0aWxsIHBvc3Qgc2NlbmUtYnktc2NlbmUgY3VlIHNoZWV0cyBiYWNrc3RhZ2Ugc28gZXZlcnkgYWN0b3Iga25vd3Mgd2hlbiB0byBlbnRlciB3aXRob3V0IGEgZnVsbCBzY3JpcHQuJyxcbiAgICB3cm9uZ01hdGNoSGludDpcbiAgICAgICdQaW5uZWQgYmFja3N0YWdlIGltcHJvdiBvdXRsaW5lcyAoQ2Fub3ZhY2NpbykgYmVsb25nIHRvIEl0YWxpYW4gQ29tbWVkaWEgZGVsbFxcJ2FydGUhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmF0dG9jY2hpbycsXG4gICAgbmFtZTogJ1NsYXBzdGljayBCYXR0b2NjaGlvJyxcbiAgICBzaG9ydEN1ZTogJ1NsYXBzdGljayBQcm9wJyxcbiAgICB0cmFkaXRpb246ICdjb21tZWRpYScsXG4gICAgc2hlZXRLZXk6ICdwcm9wc19jb21tZWRpYScsXG4gICAgZnJhbWVJbmRleDogMyxcbiAgICByYXJlQ2FwYWJsZTogdHJ1ZSxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnVHdvIGhpbmdlZCB3b29kZW4gcGFkZGxlcyB0aGF0IGNsYXAgdG9nZXRoZXIgd2l0aCBhIGxvdWQgXCJTTEFQIVwiIHdpdGhvdXQgaHVydGluZyBhbnlvbmVcdTIwMTR0aGlzIHByb3AgZ2F2ZSBcInNsYXBzdGljayBjb21lZHlcIiBpdHMgbmFtZSEnLFxuICAgIHJlYWxXb3JsZFdvcmtmbG93OlxuICAgICAgJ1Byb3AgbWFzdGVycyBkZXNpZ24gc2FmZSBub2lzZW1ha2VyIHByb3BzIHNvIHN0YWdlIGZpZ2h0cyBzb3VuZCBkcmFtYXRpYyB3aGlsZSBrZWVwaW5nIHBlcmZvcm1lcnMgY29tcGxldGVseSBzYWZlLicsXG4gICAgd3JvbmdNYXRjaEhpbnQ6XG4gICAgICAnVGhlIHdvb2RlbiBCYXR0b2NjaGlvIChcInNsYXBzdGlja1wiKSBjb21lZHkgY2xhcHBlciBjb21lcyBmcm9tIENvbW1lZGlhIGRlbGxcXCdhcnRlIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQUNUUzogQWN0Q29uZmlnW10gPSBbXG4gIHtcbiAgICBhY3ROdW1iZXI6IDEsXG4gICAgcm9tYW46ICdBY3QgSScsXG4gICAgdGl0bGU6ICdPcGVuaW5nIExhbnRlcm5zJyxcbiAgICBzdWJ0aXRsZTogJ1NvdXRoZWFzdCBBc2lhbiBXYXlhbmcgS3VsaXQgJiBKYXBhbmVzZSBOb2gvS2FidWtpJyxcbiAgICB0cmFkaXRpb25zOiBbJ3dheWFuZycsICdub2gnXSxcbiAgICB0YXJnZXRNYXRjaGVzOiA2LFxuICAgIGR1cmF0aW9uU2Vjb25kczogNzAsXG4gICAgY29udmV5b3JTcGVlZDogNjQsXG4gICAgc3Bhd25JbnRlcnZhbFNlYzogMy4xLFxuICAgIG1heE9uQmVsdDogNCxcbiAgICB2aXBJbnRlcnZhbFNlYzogOTk5LFxuICAgIHZpcER1cmF0aW9uU2VjOiAwLFxuICAgIHJhcmVDaGFuY2U6IDAsXG4gICAgcmVhbFdvcmxkRm9jdXM6XG4gICAgICAnU3RhZ2VoYW5kIFByb3AgQ2hlY2stSW46IFJlYWwgZmVzdGl2YWwgY3Jld3Mgc29ydCBpbmNvbWluZyBjcmF0ZXMgYnkgY3VsdHVyYWwgdHJvdXBlIGJlZm9yZSB0ZWNoIHJlaGVhcnNhbCBiZWdpbnMuJyxcbiAgfSxcbiAge1xuICAgIGFjdE51bWJlcjogMixcbiAgICByb21hbjogJ0FjdCBJSScsXG4gICAgdGl0bGU6ICdNYXNrcyAmIEltcHJvdicsXG4gICAgc3VidGl0bGU6IFwiSW50cm9kdWNpbmcgQ29tbWVkaWEgZGVsbCdhcnRlICYgVklQIFNjaG9sYXIgVmlzaXRzXCIsXG4gICAgdHJhZGl0aW9uczogWyd3YXlhbmcnLCAnbm9oJywgJ2NvbW1lZGlhJ10sXG4gICAgdGFyZ2V0TWF0Y2hlczogOSxcbiAgICBkdXJhdGlvblNlY29uZHM6IDgwLFxuICAgIGNvbnZleW9yU3BlZWQ6IDc2LFxuICAgIHNwYXduSW50ZXJ2YWxTZWM6IDIuNyxcbiAgICBtYXhPbkJlbHQ6IDQsXG4gICAgdmlwSW50ZXJ2YWxTZWM6IDE0LFxuICAgIHZpcER1cmF0aW9uU2VjOiAxNixcbiAgICByYXJlQ2hhbmNlOiAwLjM1LFxuICAgIHJlYWxXb3JsZEZvY3VzOlxuICAgICAgJ0N1cmF0b3IgUHJvZ3JhbSBSZXZpZXc6IFZpc2l0aW5nIHRoZWF0ZXIgaGlzdG9yaWFucyBpbnNwZWN0IHJhcmUgY2xhc3NpY2FsIGFydGlmYWN0cyBhbmQgYXdhcmQgZmVzdGl2YWwgaG9ub3JzIGZvciBhdXRoZW50aWMgc3RhZ2luZy4nLFxuICB9LFxuICB7XG4gICAgYWN0TnVtYmVyOiAzLFxuICAgIHJvbWFuOiAnQWN0IElJSScsXG4gICAgdGl0bGU6ICdUaGUgU2FjcmVkIFN0YWdlJyxcbiAgICBzdWJ0aXRsZTogJ0FsbCBGb3VyIEdsb2JhbCBUcmFkaXRpb25zIFx1MjAxNCBJbnRyb2R1Y2luZyBOYXR5YXNoYXN0cmEnLFxuICAgIHRyYWRpdGlvbnM6IFsnd2F5YW5nJywgJ25vaCcsICduYXR5YScsICdjb21tZWRpYSddLFxuICAgIHRhcmdldE1hdGNoZXM6IDEyLFxuICAgIGR1cmF0aW9uU2Vjb25kczogOTAsXG4gICAgY29udmV5b3JTcGVlZDogODQsXG4gICAgc3Bhd25JbnRlcnZhbFNlYzogMi40NSxcbiAgICBtYXhPbkJlbHQ6IDUsXG4gICAgdmlwSW50ZXJ2YWxTZWM6IDE1LFxuICAgIHZpcER1cmF0aW9uU2VjOiAxNixcbiAgICByYXJlQ2hhbmNlOiAwLjM2LFxuICAgIHJlYWxXb3JsZEZvY3VzOlxuICAgICAgJ0Nyb3NzLUN1bHR1cmFsIFN0YWdlIE1hbmFnZW1lbnQ6IEludGVybmF0aW9uYWwgZmVzdGl2YWxzIGNvb3JkaW5hdGUgcHJvcHMsIGZsb29yIGdlb21ldHJ5LCBhbmQgc291bmQgY3VlcyBhY3Jvc3MgZm91ciBsaXZpbmcgdHJhZGl0aW9ucyBhdCBvbmNlLicsXG4gIH0sXG4gIHtcbiAgICBhY3ROdW1iZXI6IDQsXG4gICAgcm9tYW46ICdBY3QgSVYnLFxuICAgIHRpdGxlOiAnR3JhbmQgV29ybGQgRW5jb3JlJyxcbiAgICBzdWJ0aXRsZTogJ0Z1bGwgRmVzdGl2YWwgRmluYWxlIFx1MjAxNCBNYXN0ZXIgQ3VyYXRvciBDaGFsbGVuZ2UnLFxuICAgIHRyYWRpdGlvbnM6IFsnd2F5YW5nJywgJ25vaCcsICduYXR5YScsICdjb21tZWRpYSddLFxuICAgIHRhcmdldE1hdGNoZXM6IDE1LFxuICAgIGR1cmF0aW9uU2Vjb25kczogOTUsXG4gICAgY29udmV5b3JTcGVlZDogOTYsXG4gICAgc3Bhd25JbnRlcnZhbFNlYzogMi4xNSxcbiAgICBtYXhPbkJlbHQ6IDUsXG4gICAgdmlwSW50ZXJ2YWxTZWM6IDEzLFxuICAgIHZpcER1cmF0aW9uU2VjOiAxOCxcbiAgICByYXJlQ2hhbmNlOiAwLjQyLFxuICAgIHJlYWxXb3JsZEZvY3VzOlxuICAgICAgJ01hc3RlciBGZXN0aXZhbCBBcmNoaXZpc3Q6IEtlZXBpbmcgZXZlcnkgdHJhZGl0aW9uXHUyMDE5cyBzaWduYXR1cmUgY3JhZnQgYXV0aGVudGljIHVuZGVyIGxpdmUgb3BlbmluZy1uaWdodCBwcmVzc3VyZS4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGV5ZWJyb3c6ICdXZWxjb21lLCBGZXN0aXZhbCBDdXJhdG9yIScsXG4gICAgdGl0bGU6ICdUaGVhdGVyIEFyb3VuZCB0aGUgV29ybGQnLFxuICAgIGJvZHk6ICdHcmVhdCB0aGVhdGVyIGRpZG5cdTIwMTl0IGJlZ2luIG9yIGVuZCBpbiBvbmUgcGxhY2UhIEFzIG91ciBXb3JsZCBTdGFnZSBDdXJhdG9yLCB5b3VcdTIwMTlsbCBtYXRjaCBzaWduYXR1cmUgc3RhZ2luZyBwcm9wcyBtb3ZpbmcgYWxvbmcgdGhlIGJhY2tzdGFnZSBjb252ZXlvciB0byB0aGVpciBsaXZpbmcgY3VsdHVyYWwgYm9vdGhzIGJlZm9yZSB0aGUgY3VydGFpbiBjbG9zZXMuJyxcbiAgICB2b2NhYlRlcm06ICdTdGFnZWNyYWZ0JyxcbiAgICB2b2NhYkRlZjpcbiAgICAgICdBbGwgdGhlIGNyZWF0aXZlIHRvb2xzIHRoYXQgYnJpbmcgYSBwZXJmb3JtYW5jZSB0byBsaWZlXHUyMDE0bGlnaHRpbmcsIG1hc2tzLCBydW53YXlzLCBtdXNpYywgbW92ZW1lbnQsIGFuZCBwcm9wcy4nLFxuICAgIGljb246ICdcdUQ4M0NcdURGRUUnLFxuICAgIGltYWdlU3JjOiAnYXNzZXRzL3Nwcml0ZXMvdmlwX3NjaG9sYXIucG5nJyxcbiAgfSxcbiAge1xuICAgIGV5ZWJyb3c6ICdIb3cgdG8gU29ydCBQcm9wcycsXG4gICAgdGl0bGU6ICdEcmFnLCBUYXAsIG9yIFByZXNzIEtleXMgMVx1MjAxMzQnLFxuICAgIGJvZHk6ICdHcmFiIGFueSBwcm9wIGNhcmQgb2ZmIHRoZSBtb3ZpbmcgY29udmV5b3IgYW5kIGRyb3AgaXQgb250byBpdHMgbWF0Y2hpbmcgdHJhZGl0aW9uIGJvb3RoXHUyMDE0b3Igc2ltcGx5IHRhcCBhIHByb3AsIHRoZW4gdGFwIGl0cyBib290aCEgT24gYSBrZXlib2FyZCwga2V5cyAxXHUyMDEzNCBzZW5kIHRoZSBmcm9udCBvciBzZWxlY3RlZCBwcm9wIHN0cmFpZ2h0IHRvIGEgYm9vdGguJyxcbiAgICB2b2NhYlRlcm06ICdBdWRpZW5jZSBBcHByb3ZhbCAmIEN1cnRhaW4gVGltZXInLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ0V2ZXJ5IHJpZ2h0IG1hdGNoIGVhcm5zIGFwcGxhdXNlIGFuZCBwb2ludHMuIE1pc3Rha2VzIGxvd2VyIEF1ZGllbmNlIEFwcHJvdmFsLCBzbyByZWFkIHRoZSBmcmllbmRseSBoaW50IGlmIHlvdSBzbGlwXHUyMDE0YW5kIHJlYWNoIHRoZSBBY3RcdTIwMTlzIG1hdGNoIGdvYWwgYmVmb3JlIHRoZSBDdXJ0YWluIFRpbWVyIHJ1bnMgb3V0IScsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REZBRCcsXG4gIH0sXG4gIHtcbiAgICBleWVicm93OiAnQWN0IEkgU3BvdGxpZ2h0JyxcbiAgICB0aXRsZTogJ1dheWFuZyBLdWxpdCAmIE5vaCAvIEthYnVraScsXG4gICAgYm9keTogJ0luIEFjdCBJLCB5b3VcdTIwMTlsbCBzb3J0IGJldHdlZW4gdHdvIHJpY2ggQXNpYW4gdHJhZGl0aW9uczogU291dGhlYXN0IEFzaWFuIFdheWFuZyBLdWxpdCAob2lsLWxhbXAgc2hhZG93IHNjcmVlbnMsIGNhcnZlZCBsZWF0aGVyIHB1cHBldHMsIGdhbWVsYW4gZ29uZ3MpIGFuZCBKYXBhbmVzZSBOb2ggJiBLYWJ1a2kgKHdvb2RlbiBoYW5hbWljaGkgcnVud2F5cywgY2FydmVkIG1hc2tzLCBnbGlkaW5nIHRhYmkgc3RlcHMpLiBMZXRcdTIwMTlzIHRyeSB5b3VyIGZpcnN0IG1hdGNoIScsXG4gICAgdm9jYWJUZXJtOiAnV2F5YW5nIEt1bGl0ICYgSGFuYW1pY2hpJyxcbiAgICB2b2NhYkRlZjpcbiAgICAgICdXYXlhbmcgS3VsaXQgbWVhbnMgXCJsZWF0aGVyIHNoYWRvdyBwdXBwZXRyeS5cIiBBIEhhbmFtaWNoaSAoXCJmbG93ZXIgcGF0aFwiKSBpcyBhIHdvb2RlbiBydW53YXkgY29ubmVjdGluZyB0aGUgc3RhZ2UgcmlnaHQgdGhyb3VnaCB0aGUgYXVkaWVuY2UuJyxcbiAgICBpY29uOiAnXHUyNzI4JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgUG9wdXBEaWFsb2d1ZURhdGE+ID0ge1xuICBuZXdfdHJhZGl0aW9uX2NvbW1lZGlhOiB7XG4gICAgaWQ6ICduZXdfdHJhZGl0aW9uX2NvbW1lZGlhJyxcbiAgICBleWVicm93OiAnTmV3IFRyYWRpdGlvbiBVbmxvY2tlZCBcdTIwMTQgQWN0IElJJyxcbiAgICB0aXRsZTogXCJJdGFsaWFuIENvbW1lZGlhIGRlbGwnYXJ0ZVwiLFxuICAgIGJvZHk6IFwiV2VsY29tZSBhIHRoaXJkIGJvb3RoIHRvIHRoZSBmZXN0aXZhbCEgQ29tbWVkaWEgZGVsbCdhcnRlIHdhcyBsaXZlbHkgUmVuYWlzc2FuY2Ugc3RyZWV0IGNvbWVkeSB3aGVyZSBtYXNrZWQgYWN0b3JzIGltcHJvdmlzZWQgaGlsYXJpb3VzIHNjZW5lcyB1c2luZyBwaW5uZWQgYmFja3N0YWdlIG91dGxpbmVzIGluc3RlYWQgb2YgZnVsbCBzY3JpcHRzLlwiLFxuICAgIHZvY2FiVGVybTogJ0xhenppICYgQ2Fub3ZhY2NpbycsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnTGF6emkgYXJlIHJlaGVhcnNlZCBwaHlzaWNhbCBjb21lZHkgYml0cyAobGlrZSB0dW1ibGluZyBvciBzbGFwc3RpY2sgZ2FncyksIGFuZCBhIENhbm92YWNjaW8gaXMgdGhlIHNob3J0IHBsb3Qgb3V0bGluZSBwaW5uZWQgYmFja3N0YWdlLicsXG4gICAgaWNvbjogJ1x1RDgzQ1x1RENDRicsXG4gICAgaW1hZ2VTcmM6ICdhc3NldHMvc3ByaXRlcy9ib290aF9jb21tZWRpYS5wbmcnLFxuICAgIGN0YUxhYmVsOiAnT3BlbiBBY3QgSUkhJyxcbiAgfSxcbiAgdmlwX3NjaG9sYXJfZmlyc3Q6IHtcbiAgICBpZDogJ3ZpcF9zY2hvbGFyX2ZpcnN0JyxcbiAgICBleWVicm93OiAnU3BlY2lhbCBHdWVzdCBBcnJpdmluZyEnLFxuICAgIHRpdGxlOiAnVklQIFNjaG9sYXIgJiBSYXJlIENsYXNzaWNhbCBQcm9wcycsXG4gICAgYm9keTogJ0EgdmlzaXRpbmcgVGhlYXRlciBTY2hvbGFyIGhhcyBhcnJpdmVkIGluIHRoZSBmZXN0aXZhbCBib3ghIFdoaWxlIHRoZXkgYXJlIHdhdGNoaW5nLCBrZWVwIGFuIGV5ZSBvdXQgZm9yIFJhcmUgQ2xhc3NpY2FsIEVsZW1lbnRzIG1hcmtlZCB3aXRoIGEgZ29sZGVuIGNyb3duIGFuZCBzcGFya2xlIGhhbG8uIE1hdGNoaW5nIHRoZW0gYXdhcmRzIGh1Z2UgYm9udXMgcG9pbnRzIGFuZCByZXN0b3JlcyBBdWRpZW5jZSBBcHByb3ZhbCEnLFxuICAgIHZvY2FiVGVybTogJ1JhcmUgQ2xhc3NpY2FsIEVsZW1lbnQnLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ0FuIGljb25pYyBoaXN0b3JpY2FsIGNlbnRlcnBpZWNlXHUyMDE0bGlrZSBhIEJsZW5jb25nIG9pbC1sYW1wIHNjcmVlbiwgQ2FydmVkIE5vaCBNYXNrLCBvciBTbGFwc3RpY2sgQmF0dG9jY2hpb1x1MjAxNHRyZWFzdXJlZCBieSB0aGVhdGVyIGhpc3RvcmlhbnMuJyxcbiAgICBpY29uOiAnXHVEODNEXHVEQzUxJyxcbiAgICBpbWFnZVNyYzogJ2Fzc2V0cy9zcHJpdGVzL3ZpcF9zY2hvbGFyLnBuZycsXG4gICAgY3RhTGFiZWw6ICdJbXByZXNzIHRoZSBTY2hvbGFyIScsXG4gIH0sXG4gIG5ld190cmFkaXRpb25fbmF0eWE6IHtcbiAgICBpZDogJ25ld190cmFkaXRpb25fbmF0eWEnLFxuICAgIGV5ZWJyb3c6ICdOZXcgVHJhZGl0aW9uIFVubG9ja2VkIFx1MjAxNCBBY3QgSUlJJyxcbiAgICB0aXRsZTogJ1NhbnNrcml0IE5hdHlhc2hhc3RyYScsXG4gICAgYm9keTogJ0FsbCBmb3VyIGdsb2JhbCBzdGFnZXMgYXJlIG5vdyBvcGVuISBUaGUgTmF0eWFzaGFzdHJhIGlzIGFuIGFuY2llbnQgU291dGggQXNpYW4gZW5jeWNsb3BlZGlhIG9mIHRoZWF0ZXIgdGVhY2hpbmcgaG93IGV4cHJlc3NpdmUgZmFjZXMsIGhhbmQgZ2VzdHVyZXMsIGFuZCBzYWNyZWQgc3RhZ2UgZ2VvbWV0cnkgdW5pdGUgZGFuY2UgYW5kIGRyYW1hLicsXG4gICAgdm9jYWJUZXJtOiAnUmFzYSAmIE11ZHJhJyxcbiAgICB2b2NhYkRlZjpcbiAgICAgICdSYXNhIGlzIHRoZSBlbW90aW9uYWwgXCJmbGF2b3JcIiAobGlrZSBqb3ksIHdvbmRlciwgb3IgY291cmFnZSkgYSBwZXJmb3JtZXIgc2hhcmVzOyBNdWRyYXMgYXJlIHN5bWJvbGljIGhhbmQgZ2VzdHVyZXMgdGhhdCB0ZWxsIHN0b3JpZXMgd2l0aG91dCB3b3Jkcy4nLFxuICAgIGljb246ICdcdUQ4M0VcdURFQjcnLFxuICAgIGltYWdlU3JjOiAnYXNzZXRzL3Nwcml0ZXMvYm9vdGhfbmF0eWEucG5nJyxcbiAgICBjdGFMYWJlbDogJ09wZW4gQWN0IElJSSEnLFxuICB9LFxuICBhY3RfaXZfZW5jb3JlOiB7XG4gICAgaWQ6ICdhY3RfaXZfZW5jb3JlJyxcbiAgICBleWVicm93OiAnRmVzdGl2YWwgRmluYWxlIFx1MjAxNCBBY3QgSVYnLFxuICAgIHRpdGxlOiAnR3JhbmQgV29ybGQgRW5jb3JlJyxcbiAgICBib2R5OiAnSXRcdTIwMTlzIG9wZW5pbmcgbmlnaHQgb2YgdGhlIEludGVybmF0aW9uYWwgRmVzdGl2YWwhIEFsbCBmb3VyIHRyYWRpdGlvbnMgYXJlIHBlcmZvcm1pbmcgYXQgZnVsbCB0ZW1wbyB3aXRoIGZyZXF1ZW50IFZJUCBTY2hvbGFyIHZpc2l0cy4gVXNlIGV2ZXJ5dGhpbmcgeW91XHUyMDE5dmUgbGVhcm5lZFx1MjAxNGFuZCBjaGVjayB0aGUgR2xvc3NhcnkgYW55dGltZSBpZiB5b3Ugd2FudCBhIHJlZnJlc2hlci4nLFxuICAgIHZvY2FiVGVybTogJ1JlYWwtV29ybGQgU3RhZ2UgTWFuYWdlbWVudCcsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnUHJvZmVzc2lvbmFsIGZlc3RpdmFsIGN1cmF0b3JzIGtlZXAgYmFja3N0YWdlIHdvcmtmbG93cyBjYWxtIGFuZCBvcmdhbml6ZWQgc28gZGl2ZXJzZSBhcnRpc3RzIGZyb20gYXJvdW5kIHRoZSB3b3JsZCBzaGluZSB0b2dldGhlci4nLFxuICAgIGljb246ICdcdUQ4M0NcdURGMUYnLFxuICAgIGltYWdlU3JjOiAnYXNzZXRzL3Nwcml0ZXMvdmlwX3NjaG9sYXIucG5nJyxcbiAgICBjdGFMYWJlbDogJ0JlZ2luIHRoZSBFbmNvcmUhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQcm9wQnlJZChpZDogc3RyaW5nKTogUHJvcEVsZW1lbnREZWYgfCB1bmRlZmluZWQge1xuICByZXR1cm4gUFJPUF9FTEVNRU5UUy5maW5kKChwKSA9PiBwLmlkID09PSBpZCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQcm9wc0ZvclRyYWRpdGlvbnModHJhZGl0aW9uczogVHJhZGl0aW9uSWRbXSk6IFByb3BFbGVtZW50RGVmW10ge1xuICByZXR1cm4gUFJPUF9FTEVNRU5UUy5maWx0ZXIoKHApID0+IHRyYWRpdGlvbnMuaW5jbHVkZXMocC50cmFkaXRpb24pKTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUgeyBIdWRTbmFwc2hvdCwgUG9wdXBEaWFsb2d1ZURhdGEsIFByb3BFbGVtZW50RGVmLCBUcmFkaXRpb25JZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVFdmVudHMge1xuICAnaHVkOnVwZGF0ZSc6IChzbmFwc2hvdDogSHVkU25hcHNob3QpID0+IHZvaWQ7XG4gICdoaW50OnNob3cnOiAocGF5bG9hZDogeyB0ZXh0OiBzdHJpbmc7IGtpbmQ6ICdvaycgfCAnZXJyJyB8ICdpbmZvJyB9KSA9PiB2b2lkO1xuICAncG9wdXA6c2hvdyc6IChkYXRhOiBQb3B1cERpYWxvZ3VlRGF0YSkgPT4gdm9pZDtcbiAgJ3R1dG9yaWFsOnN0YXJ0JzogKCkgPT4gdm9pZDtcbiAgJ2FjdDpjb21wbGV0ZSc6IChwYXlsb2FkOiB7XG4gICAgYWN0TnVtYmVyOiBudW1iZXI7XG4gICAgaXNGaW5hbEFjdDogYm9vbGVhbjtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIG1hdGNoZXM6IG51bWJlcjtcbiAgICBtaXN0YWtlczogbnVtYmVyO1xuICAgIHJhcmVNYXRjaGVzOiBudW1iZXI7XG4gICAgYXBwcm92YWw6IG51bWJlcjtcbiAgICByZWFsV29ybGRGb2N1czogc3RyaW5nO1xuICB9KSA9PiB2b2lkO1xuICAnZ2FtZTpvdmVyJzogKHBheWxvYWQ6IHtcbiAgICByZWFzb246ICdhcHByb3ZhbCcgfCAndGltZSc7XG4gICAgYWN0TnVtYmVyOiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBtYXRjaGVzOiBudW1iZXI7XG4gICAgdGFyZ2V0TWF0Y2hlczogbnVtYmVyO1xuICAgIG1pc3Rha2VzOiBudW1iZXI7XG4gIH0pID0+IHZvaWQ7XG4gICdwcm9wOmRpc2NvdmVyZWQnOiAocHJvcDogUHJvcEVsZW1lbnREZWYpID0+IHZvaWQ7XG4gICd0cmFkaXRpb246bWF0Y2hlZCc6ICh0cmFkaXRpb246IFRyYWRpdGlvbklkKSA9PiB2b2lkO1xuICAnc2NlbmU6cmVhZHknOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY29uc3QgZ2FtZUV2ZW50cyA9IG5ldyBFdmVudEVtaXR0ZXI8R2FtZUV2ZW50cz4oKTtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICd3b3JsZF9zdGFnZV9jdXJhdG9yX3NhdmVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICB1bmxvY2tlZEFjdDogMSxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxuICBzZWVuUG9wdXBzOiBbXSxcbiAgZGlzY292ZXJlZFByb3BzOiBbJ2JsZW5jb25nJywgJ3NoYWRvd19wdXBwZXQnLCAnaGFuYW1pY2hpJywgJ25vaF9tYXNrJ10sXG59O1xuXG5sZXQgY3VycmVudFNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICBjdXJyZW50U2F2ZSA9IHtcbiAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgIC4uLnJhdyxcbiAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogMCxcbiAgICAgICAgdW5sb2NrZWRBY3Q6XG4gICAgICAgICAgTnVtYmVyLmlzRmluaXRlKHJhdy51bmxvY2tlZEFjdCkgJiYgTnVtYmVyKHJhdy51bmxvY2tlZEFjdCkgPj0gMSAmJiBOdW1iZXIocmF3LnVubG9ja2VkQWN0KSA8PSA0XG4gICAgICAgICAgICA/IE1hdGguZmxvb3IoTnVtYmVyKHJhdy51bmxvY2tlZEFjdCkpXG4gICAgICAgICAgICA6IDEsXG4gICAgICAgIHR1dG9yaWFsQ29tcGxldGVkOiBCb29sZWFuKHJhdy50dXRvcmlhbENvbXBsZXRlZCksXG4gICAgICAgIHNlZW5Qb3B1cHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Qb3B1cHMpID8gWy4uLnJhdy5zZWVuUG9wdXBzXSA6IFtdLFxuICAgICAgICBkaXNjb3ZlcmVkUHJvcHM6IEFycmF5LmlzQXJyYXkocmF3LmRpc2NvdmVyZWRQcm9wcylcbiAgICAgICAgICA/IFsuLi5uZXcgU2V0KFsuLi5ERUZBVUxUX1NBVkUuZGlzY292ZXJlZFByb3BzLCAuLi5yYXcuZGlzY292ZXJlZFByb3BzXSldXG4gICAgICAgICAgOiBbLi4uREVGQVVMVF9TQVZFLmRpc2NvdmVyZWRQcm9wc10sXG4gICAgICB9O1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgY3VycmVudFNhdmUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICByZXR1cm4gY3VycmVudFNhdmU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTYXZlRGF0YSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjdXJyZW50U2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1hcmtUdXRvcmlhbENvbXBsZXRlZCgpOiB2b2lkIHtcbiAgaWYgKCFjdXJyZW50U2F2ZS50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgIGN1cnJlbnRTYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSgpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXJrUG9wdXBTZWVuKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgaWYgKCFjdXJyZW50U2F2ZS5zZWVuUG9wdXBzLmluY2x1ZGVzKGlkKSkge1xuICAgIGN1cnJlbnRTYXZlLnNlZW5Qb3B1cHMucHVzaChpZCk7XG4gICAgdm9pZCBwZXJzaXN0U2F2ZURhdGEoKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFzU2VlblBvcHVwKGlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnJlbnRTYXZlLnNlZW5Qb3B1cHMuaW5jbHVkZXMoaWQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVjb3JkRGlzY292ZXJlZFByb3AocHJvcElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgaWYgKCFjdXJyZW50U2F2ZS5kaXNjb3ZlcmVkUHJvcHMuaW5jbHVkZXMocHJvcElkKSkge1xuICAgIGN1cnJlbnRTYXZlLmRpc2NvdmVyZWRQcm9wcy5wdXNoKHByb3BJZCk7XG4gICAgdm9pZCBwZXJzaXN0U2F2ZURhdGEoKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVjb3JkUHJvZ3Jlc3Moc2NvcmU6IG51bWJlciwgdW5sb2NrZWRBY3Q6IG51bWJlcik6IHZvaWQge1xuICBsZXQgZGlydHkgPSBmYWxzZTtcbiAgaWYgKHNjb3JlID4gY3VycmVudFNhdmUuaGlnaFNjb3JlKSB7XG4gICAgY3VycmVudFNhdmUuaGlnaFNjb3JlID0gc2NvcmU7XG4gICAgZGlydHkgPSB0cnVlO1xuICB9XG4gIGlmICh1bmxvY2tlZEFjdCA+IGN1cnJlbnRTYXZlLnVubG9ja2VkQWN0ICYmIHVubG9ja2VkQWN0IDw9IDQpIHtcbiAgICBjdXJyZW50U2F2ZS51bmxvY2tlZEFjdCA9IHVubG9ja2VkQWN0O1xuICAgIGRpcnR5ID0gdHJ1ZTtcbiAgfVxuICBpZiAoZGlydHkpIHtcbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSgpO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBjdXJyZW50U2F2ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEdyYWNlZnVsIG5vLW9wIGlmIHN0b3JhZ2UgdW5hdmFpbGFibGVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaW5pdEF1dG9TYXZlKCk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBjdXJyZW50U2F2ZSwgeyBpbnRlcnZhbE1zOiAxMjAwMCwga2V5OiBTQVZFX0tFWSB9KTtcbn1cbiIsICJpbXBvcnQgeyBzb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpby9zb3VuZENvbnRyb2xsZXInO1xuaW1wb3J0IHtcbiAgQUNUUyxcbiAgUFJPUF9FTEVNRU5UUyxcbiAgVFJBRElUSU9OX09SREVSLFxuICBUUkFESVRJT05TLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vZGF0YS90aGVhdGVyRGF0YSc7XG5pbXBvcnQgeyBnYW1lRXZlbnRzIH0gZnJvbSAnLi4vZXZlbnRzJztcbmltcG9ydCB7IGdldFNhdmVEYXRhLCBtYXJrVHV0b3JpYWxDb21wbGV0ZWQgfSBmcm9tICcuLi9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHsgSHVkU25hcHNob3QsIFBvcHVwRGlhbG9ndWVEYXRhLCBUcmFkaXRpb25JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUFjdGlvbnMge1xuICBzdGFydEFjdDogKGFjdE51bWJlcjogbnVtYmVyKSA9PiB2b2lkO1xuICBwYXVzZUZvck1vZGFsOiAocmVhc29uOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHJlc3VtZUZyb21Nb2RhbDogKHJlYXNvbjogc3RyaW5nKSA9PiB2b2lkO1xuICB0b2dnbGVVc2VyUGF1c2U6ICgpID0+IHZvaWQ7XG4gIHJldHVyblRvVGl0bGU6ICgpID0+IHZvaWQ7XG4gIHN0YXJ0R3VpZGVkUHJhY3RpY2U6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBVSU92ZXJsYXkge1xuICBwcml2YXRlIGFjdGlvbnM6IFVJQWN0aW9ucztcbiAgcHJpdmF0ZSBodWRCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlU2NyZWVuOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29udGludWU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpdGxlR2xvc3Nhcnk6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQ29udHJvbHNOb3RlOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZEFjdExhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRHb2FsVmFsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRpbWVyVmFsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRpbWVyRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQXBwcm92YWxWYWx1ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQXBwcm92YWxGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZVZhbHVlOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bkdsb3NzYXJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlSWNvbjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGF1c2U6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBhdXNlSWNvbjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2aXBCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpcEJhbm5lclRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhpbnRCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhpbnRUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBtb2RhbEJhY2tkcm9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENhcmQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZ2xvc3NhcnlUYWI6IFRyYWRpdGlvbklkID0gJ3dheWFuZyc7XG4gIHByaXZhdGUgYWN0aXZlTW9kYWxSZWFzb246IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RTY3JlZW46IEh1ZFNuYXBzaG90WydzY3JlZW4nXSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2NlbmVSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHBlbmRpbmdTdGFydEFjdDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoYWN0aW9uczogVUlBY3Rpb25zKSB7XG4gICAgdGhpcy5hY3Rpb25zID0gYWN0aW9ucztcblxuICAgIHRoaXMuaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSE7XG4gICAgdGhpcy50aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlLWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blRpdGxlR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy50aXRsZUNvbnRyb2xzTm90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9scy1ub3RlJykhO1xuXG4gICAgdGhpcy5odWRBY3RMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYWN0LWxhYmVsJykhO1xuICAgIHRoaXMuaHVkR29hbFZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nb2FsLXZhbHVlJykhO1xuICAgIHRoaXMuaHVkVGltZXJWYWx1ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXItdmFsdWUnKSE7XG4gICAgdGhpcy5odWRUaW1lckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyLWZpbGwnKSE7XG4gICAgdGhpcy5odWRBcHByb3ZhbFZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hcHByb3ZhbC12YWx1ZScpITtcbiAgICB0aGlzLmh1ZEFwcHJvdmFsRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYXBwcm92YWwtZmlsbCcpITtcbiAgICB0aGlzLmh1ZFNjb3JlVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlLXZhbHVlJykhO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVJY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtaWNvbicpITtcbiAgICB0aGlzLmJ0blBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucGF1c2VJY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhdXNlLWljb24nKSE7XG5cbiAgICB0aGlzLnZpcEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aXAtYmFubmVyJykhO1xuICAgIHRoaXMudmlwQmFubmVyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aXAtYmFubmVyLXRleHQnKSE7XG4gICAgdGhpcy5oaW50QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnQtYmFubmVyJykhO1xuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhY2tkcm9wJykhO1xuICAgIHRoaXMubW9kYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSE7XG5cbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXJDb3B5KCk7XG4gICAgdGhpcy5yZWZyZXNoVGl0bGVCdXR0b25zKCk7XG4gICAgdGhpcy5zeW5jTXV0ZUljb24oKTtcbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgICB0aGlzLmJpbmRHYW1lRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgIGlmIChpc1RvdWNoKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNOb3RlLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0RyYWcgcHJvcHMgaW50byBib290aHMsIG9yIHRhcCBhIHByb3AgYW5kIHRhcCBpdHMgbWF0Y2hpbmcgYm9vdGgnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNOb3RlLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0RyYWcgcHJvcHMgaW50byBib290aHMsIGNsaWNrIHByb3AgKyBib290aCwgb3IgcHJlc3Mga2V5cyAxXHUyMDEzNCc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlZnJlc2hUaXRsZUJ1dHRvbnMoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmVEYXRhKCk7XG4gICAgaWYgKHNhdmUudW5sb2NrZWRBY3QgPiAxKSB7XG4gICAgICB0aGlzLmJ0bkNvbnRpbnVlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgYWN0ID0gQUNUU1tzYXZlLnVubG9ja2VkQWN0IC0gMV0gPz8gQUNUU1swXTtcbiAgICAgIHRoaXMuYnRuQ29udGludWUudGV4dENvbnRlbnQgPSBgQ29udGludWUgJHthY3Qucm9tYW59YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5Db250aW51ZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmREb21FdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgdHJpZ2dlclN0YXJ0ID0gKGFjdE51bTogbnVtYmVyKSA9PiB7XG4gICAgICBzb3VuZENvbnRyb2xsZXIudW5sb2NrQW5kTG9hZCgpO1xuICAgICAgc291bmRDb250cm9sbGVyLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICh0aGlzLnNjZW5lUmVhZHkpIHtcbiAgICAgICAgdGhpcy5hY3Rpb25zLnN0YXJ0QWN0KGFjdE51bSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnBlbmRpbmdTdGFydEFjdCA9IGFjdE51bTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRyaWdnZXJTdGFydCgxKSk7XG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlRGF0YSgpO1xuICAgICAgdHJpZ2dlclN0YXJ0KHNhdmUudW5sb2NrZWRBY3QpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UaXRsZUdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRDb250cm9sbGVyLnVubG9ja0FuZExvYWQoKTtcbiAgICAgIHNvdW5kQ29udHJvbGxlci5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRDb250cm9sbGVyLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kQ29udHJvbGxlci50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlSWNvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kQ29udHJvbGxlci5wbGF5Q2xpY2soKTtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsUmVhc29uID09PSAncGF1c2UnKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfSBlbHNlIGlmICghdGhpcy5hY3RpdmVNb2RhbFJlYXNvbikge1xuICAgICAgICB0aGlzLm9wZW5QYXVzZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRHYW1lRXZlbnRzKCk6IHZvaWQge1xuICAgIGdhbWVFdmVudHMub24oJ3NjZW5lOnJlYWR5JywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLnBlbmRpbmdTdGFydEFjdCAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBhY3QgPSB0aGlzLnBlbmRpbmdTdGFydEFjdDtcbiAgICAgICAgdGhpcy5wZW5kaW5nU3RhcnRBY3QgPSBudWxsO1xuICAgICAgICB0aGlzLmFjdGlvbnMuc3RhcnRBY3QoYWN0KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGdhbWVFdmVudHMub24oJ2h1ZDp1cGRhdGUnLCAoc25hcCkgPT4gdGhpcy5yZW5kZXJIdWQoc25hcCkpO1xuICAgIGdhbWVFdmVudHMub24oJ2hpbnQ6c2hvdycsICh7IHRleHQsIGtpbmQgfSkgPT4gdGhpcy5zaG93SGludCh0ZXh0LCBraW5kKSk7XG4gICAgZ2FtZUV2ZW50cy5vbigncG9wdXA6c2hvdycsIChkYXRhKSA9PiB0aGlzLnNob3dDb25jZXB0UG9wdXAoZGF0YSkpO1xuICAgIGdhbWVFdmVudHMub24oJ3R1dG9yaWFsOnN0YXJ0JywgKCkgPT4gdGhpcy5zaG93VHV0b3JpYWxTdGVwKDApKTtcbiAgICBnYW1lRXZlbnRzLm9uKCdhY3Q6Y29tcGxldGUnLCAocGF5bG9hZCkgPT4gdGhpcy5zaG93QWN0Q29tcGxldGVNb2RhbChwYXlsb2FkKSk7XG4gICAgZ2FtZUV2ZW50cy5vbignZ2FtZTpvdmVyJywgKHBheWxvYWQpID0+IHRoaXMuc2hvd0dhbWVPdmVyTW9kYWwocGF5bG9hZCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTXV0ZUljb24oKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlSWNvbi50ZXh0Q29udGVudCA9IHNvdW5kQ29udHJvbGxlci5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIdWQoc25hcDogSHVkU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTY3JlZW4gPSBzbmFwLnNjcmVlbjtcblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnZpcEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaGludEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlZnJlc2hUaXRsZUJ1dHRvbnMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5odWRBY3RMYWJlbC50ZXh0Q29udGVudCA9IGAke3NuYXAuYWN0Um9tYW59YDtcbiAgICB0aGlzLmh1ZEdvYWxWYWx1ZS50ZXh0Q29udGVudCA9IGAke3NuYXAubWF0Y2hlc30gLyAke3NuYXAudGFyZ2V0TWF0Y2hlc31gO1xuXG4gICAgY29uc3Qgc2VjcyA9IE1hdGgubWF4KDAsIE1hdGguY2VpbChzbmFwLnRpbWVSZW1haW5pbmcpKTtcbiAgICB0aGlzLmh1ZFRpbWVyVmFsdWUudGV4dENvbnRlbnQgPSBgJHtzZWNzfXNgO1xuICAgIGNvbnN0IHRpbWVQY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChzbmFwLnRpbWVSZW1haW5pbmcgLyBNYXRoLm1heCgxLCBzbmFwLmR1cmF0aW9uU2Vjb25kcykpICogMTAwKSk7XG4gICAgdGhpcy5odWRUaW1lckZpbGwuc3R5bGUud2lkdGggPSBgJHt0aW1lUGN0fSVgO1xuICAgIHRoaXMuaHVkVGltZXJGaWxsLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgdGltZVBjdCA+IDM1ID8gJyNmNWM5NjknIDogdGltZVBjdCA+IDE4ID8gJyNlNjlkMzUnIDogJyNkOTRjNTInO1xuXG4gICAgY29uc3QgYXBwID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChzbmFwLmFwcHJvdmFsKSk7XG4gICAgdGhpcy5odWRBcHByb3ZhbFZhbHVlLnRleHRDb250ZW50ID0gYCR7YXBwfSVgO1xuICAgIHRoaXMuaHVkQXBwcm92YWxGaWxsLnN0eWxlLndpZHRoID0gYCR7YXBwfSVgO1xuICAgIHRoaXMuaHVkQXBwcm92YWxGaWxsLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgYXBwID49IDYwID8gJyMzOGE4NmInIDogYXBwID49IDMwID8gJyNlNjlkMzUnIDogJyNkOTRjNTInO1xuXG4gICAgdGhpcy5odWRTY29yZVZhbHVlLnRleHRDb250ZW50ID1cbiAgICAgIHNuYXAuc3RyZWFrID49IDMgPyBgJHtzbmFwLnNjb3JlfSAoXHVEODNEXHVERDI1JHtzbmFwLnN0cmVha30pYCA6IGAke3NuYXAuc2NvcmV9YDtcblxuICAgIGlmIChzbmFwLnZpcEFjdGl2ZSkge1xuICAgICAgdGhpcy52aXBCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnZpcEJhbm5lclRleHQudGV4dENvbnRlbnQgPSBgVklQIFNjaG9sYXIgV2F0Y2hpbmcgKCR7TWF0aC5jZWlsKHNuYXAudmlwVGltZVJlbWFpbmluZyl9cykgXHUyMDE0IE1hdGNoIFJhcmUgR29sZGVuIFByb3BzIGZvciBCb251cyFgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZpcEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnBhdXNlSWNvbi50ZXh0Q29udGVudCA9IHNuYXAuc2NyZWVuID09PSAncGF1c2VkJyA/ICdcdTI1QjYnIDogJ1x1MjNGOCc7XG4gIH1cblxuICBwdWJsaWMgc2hvd0hpbnQodGV4dDogc3RyaW5nLCBraW5kOiAnb2snIHwgJ2VycicgfCAnaW5mbycpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuaGludEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nLCAnaGludC1vaycsICdoaW50LWVycicpO1xuICAgIGlmIChraW5kID09PSAnb2snKSB0aGlzLmhpbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGludC1vaycpO1xuICAgIGlmIChraW5kID09PSAnZXJyJykgdGhpcy5oaW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpbnQtZXJyJyk7XG5cbiAgICBpZiAodGhpcy5oaW50VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5oaW50VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLmhpbnRUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuaGludEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaGludFRpbWVyID0gbnVsbDtcbiAgICB9LCBraW5kID09PSAnZXJyJyA/IDQ2MDAgOiAyODAwKTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbk1vZGFsKHJlYXNvbjogc3RyaW5nLCBodG1sOiBzdHJpbmcsIHdpZGUgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWxSZWFzb24gPSByZWFzb247XG4gICAgaWYgKHRoaXMubGFzdFNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmFjdGlvbnMucGF1c2VGb3JNb2RhbChyZWFzb24pO1xuICAgIH1cbiAgICB0aGlzLm1vZGFsQ2FyZC5jbGFzc05hbWUgPSB3aWRlID8gJ3BhcmNobWVudC1tb2RhbCBnbG9zc2FyeS1tb2RhbCcgOiAncGFyY2htZW50LW1vZGFsJztcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBodG1sO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmFjdGl2ZU1vZGFsUmVhc29uO1xuICAgIHRoaXMuYWN0aXZlTW9kYWxSZWFzb24gPSBudWxsO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAocHJldikge1xuICAgICAgdGhpcy5hY3Rpb25zLnJlc3VtZUZyb21Nb2RhbChwcmV2KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1R1dG9yaWFsU3RlcChzdGVwSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGVwSW5kZXhdO1xuICAgIGlmICghc3RlcCkge1xuICAgICAgbWFya1R1dG9yaWFsQ29tcGxldGVkKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5zdGFydEd1aWRlZFByYWN0aWNlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgaXNMYXN0ID0gc3RlcEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxO1xuICAgIGNvbnN0IGJhZGdlSHRtbCA9IHN0ZXAuaW1hZ2VTcmNcbiAgICAgID8gYDxpbWcgc3JjPVwiJHtzdGVwLmltYWdlU3JjfVwiIGFsdD1cIlwiIC8+YFxuICAgICAgOiBgPHNwYW4+JHtzdGVwLmljb259PC9zcGFuPmA7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgICd0dXRvcmlhbCcsXG4gICAgICBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPiR7YmFkZ2VIdG1sfTwvZGl2PlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+JHtzdGVwLmV5ZWJyb3d9PC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3N0ZXAudGl0bGV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtzdGVwLmJvZHl9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidm9jYWItYm94XCI+XG4gICAgICAgIDxzdHJvbmc+S2V5IFRlcm0gXHUyMDE0ICR7c3RlcC52b2NhYlRlcm19Ojwvc3Ryb25nPiAke3N0ZXAudm9jYWJEZWZ9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGVwLWRvdHNcIj5TdGVwICR7c3RlcEluZGV4ICsgMX0gb2YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9PC9zcGFuPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWN0YVwiIGlkPVwidHV0LXNraXBcIiB0eXBlPVwiYnV0dG9uXCI+U2tpcCBHdWlkZTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cInR1dC1uZXh0XCIgdHlwZT1cImJ1dHRvblwiPiR7aXNMYXN0ID8gJ1RyeSBGaXJzdCBNYXRjaCEnIDogJ05leHQgXHUyMTkyJ308L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgYCxcbiAgICApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1za2lwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRDb250cm9sbGVyLnBsYXlDbGljaygpO1xuICAgICAgbWFya1R1dG9yaWFsQ29tcGxldGVkKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZENvbnRyb2xsZXIucGxheUNsaWNrKCk7XG4gICAgICBpZiAoaXNMYXN0KSB7XG4gICAgICAgIG1hcmtUdXRvcmlhbENvbXBsZXRlZCgpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgdGhpcy5hY3Rpb25zLnN0YXJ0R3VpZGVkUHJhY3RpY2UoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2hvd1R1dG9yaWFsU3RlcChzdGVwSW5kZXggKyAxKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdFBvcHVwKGRhdGE6IFBvcHVwRGlhbG9ndWVEYXRhKTogdm9pZCB7XG4gICAgY29uc3QgYmFkZ2VIdG1sID0gZGF0YS5pbWFnZVNyY1xuICAgICAgPyBgPGltZyBzcmM9XCIke2RhdGEuaW1hZ2VTcmN9XCIgYWx0PVwiXCIgLz5gXG4gICAgICA6IGA8c3Bhbj4ke2RhdGEuaWNvbiA/PyAnXHVEODNDXHVERkFEJ308L3NwYW4+YDtcblxuICAgIGNvbnN0IHZvY2FiSHRtbCA9XG4gICAgICBkYXRhLnZvY2FiVGVybSAmJiBkYXRhLnZvY2FiRGVmXG4gICAgICAgID8gYDxkaXYgY2xhc3M9XCJ2b2NhYi1ib3hcIj48c3Ryb25nPlZvY2FidWxhcnkgXHUyMDE0ICR7ZGF0YS52b2NhYlRlcm19Ojwvc3Ryb25nPiAke2RhdGEudm9jYWJEZWZ9PC9kaXY+YFxuICAgICAgICA6ICcnO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoXG4gICAgICBgcG9wdXA6JHtkYXRhLmlkfWAsXG4gICAgICBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPiR7YmFkZ2VIdG1sfTwvZGl2PlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+JHtkYXRhLmV5ZWJyb3d9PC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2RhdGEudGl0bGV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtkYXRhLmJvZHl9PC9kaXY+XG4gICAgICAke3ZvY2FiSHRtbH1cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJwb3B1cC1va1wiIHR5cGU9XCJidXR0b25cIj4ke2RhdGEuY3RhTGFiZWwgPz8gJ0dvdCBJdCEgQ29udGludWUnfTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9wdXAtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZENvbnRyb2xsZXIucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIGRhdGEub25DbG9zZT8uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3Blbkdsb3NzYXJ5KGluaXRpYWxUYWI/OiBUcmFkaXRpb25JZCk6IHZvaWQge1xuICAgIGlmIChpbml0aWFsVGFiKSB0aGlzLmdsb3NzYXJ5VGFiID0gaW5pdGlhbFRhYjtcbiAgICB0aGlzLnJlbmRlckdsb3NzYXJ5TW9kYWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2xvc3NhcnlNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCB0cmFkID0gVFJBRElUSU9OU1t0aGlzLmdsb3NzYXJ5VGFiXTtcbiAgICBjb25zdCBpdGVtcyA9IFBST1BfRUxFTUVOVFMuZmlsdGVyKChwKSA9PiBwLnRyYWRpdGlvbiA9PT0gdGhpcy5nbG9zc2FyeVRhYik7XG5cbiAgICBjb25zdCB0YWJzSHRtbCA9IFRSQURJVElPTl9PUkRFUi5tYXAoKGlkKSA9PiB7XG4gICAgICBjb25zdCB0ID0gVFJBRElUSU9OU1tpZF07XG4gICAgICBjb25zdCBhY3RpdmUgPSBpZCA9PT0gdGhpcy5nbG9zc2FyeVRhYiA/ICdhY3RpdmUnIDogJyc7XG4gICAgICByZXR1cm4gYDxidXR0b24gY2xhc3M9XCJnbG9zc2FyeS10YWIgJHthY3RpdmV9XCIgZGF0YS10YWI9XCIke2lkfVwiIHR5cGU9XCJidXR0b25cIj4ke3QuaWNvbn0gJHt0LnNob3J0TmFtZX08L2J1dHRvbj5gO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3QgY2FyZHNIdG1sID0gaXRlbXNcbiAgICAgIC5tYXAoXG4gICAgICAgIChpdGVtKSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICA8aDQ+JHtpdGVtLm5hbWV9JHtpdGVtLnJhcmVDYXBhYmxlID8gJyBcdUQ4M0RcdURDNTEnIDogJyd9PC9oND5cbiAgICAgICAgPGRpdj4ke2l0ZW0ucGxhaW5EZWZpbml0aW9ufTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3Nhcnktd29ya2Zsb3dcIj48c3Ryb25nPlJlYWwtV29ybGQgU3RhZ2VjcmFmdDo8L3N0cm9uZz4gJHtpdGVtLnJlYWxXb3JsZFdvcmtmbG93fTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoXG4gICAgICAnZ2xvc3NhcnknLFxuICAgICAgYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj5cdUQ4M0RcdURDRDY8L2Rpdj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZXllYnJvd1wiPkN1cmF0b3IncyBQcm9ncmFtICZhbXA7IEZpZWxkIEd1aWRlPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3RyYWQubmFtZX0gKCR7dHJhZC5yZWdpb259KTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGFic1wiPiR7dGFic0h0bWx9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidm9jYWItYm94XCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjEwcHg7XCI+XG4gICAgICAgIDxzdHJvbmc+VHJhZGl0aW9uIE92ZXJ2aWV3Ojwvc3Ryb25nPiAke3RyYWQuc3VtbWFyeX08YnIvPlxuICAgICAgICA8c3Ryb25nPkZlc3RpdmFsIENyZXcgUm9sZTo8L3N0cm9uZz4gJHt0cmFkLnJlYWxXb3JsZFJvbGV9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1saXN0XCI+JHtjYXJkc0h0bWx9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiZ2xvc3NhcnktY2xvc2VcIiB0eXBlPVwiYnV0dG9uXCI+QmFjayB0byBTdGFnZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICAgdHJ1ZSxcbiAgICApO1xuXG4gICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5nbG9zc2FyeS10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgc291bmRDb250cm9sbGVyLnBsYXlDbGljaygpO1xuICAgICAgICBjb25zdCB0YWIgPSBidG4uZGF0YXNldC50YWIgYXMgVHJhZGl0aW9uSWQ7XG4gICAgICAgIGlmICh0YWIpIHtcbiAgICAgICAgICB0aGlzLmdsb3NzYXJ5VGFiID0gdGFiO1xuICAgICAgICAgIHRoaXMucmVuZGVyR2xvc3NhcnlNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kQ29udHJvbGxlci5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuUGF1c2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgICdwYXVzZScsXG4gICAgICBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPlx1MjNGODwvZGl2PlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+SW50ZXJtaXNzaW9uPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5TdGFnZSBQYXVzZWQ8L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgVGFrZSBhIGJyZWF0aGVyIGJhY2tzdGFnZSEgWW91IGNhbiByZXZpZXcgdGhlIEN1cmF0b3JcdTIwMTlzIFByb2dyYW0gJmFtcDsgR2xvc3NhcnkgYW55dGltZSB3aXRob3V0IGxvc2luZyBDdXJ0YWluIFRpbWUuXG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNlY29uZGFyeS1jdGFcIiBpZD1cInBhdXNlLXRpdGxlXCIgdHlwZT1cImJ1dHRvblwiPlRpdGxlIFNjcmVlbjwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWN0YVwiIGlkPVwicGF1c2UtZ2xvc3NhcnlcIiB0eXBlPVwiYnV0dG9uXCI+XHVEODNEXHVEQ0Q2IEdsb3NzYXJ5PC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwicGF1c2UtcmVzdW1lXCIgdHlwZT1cImJ1dHRvblwiPlJlc3VtZSBTaG93PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIGAsXG4gICAgKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXVzZS1yZXN1bWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZENvbnRyb2xsZXIucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGF1c2UtZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZENvbnRyb2xsZXIucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXVzZS10aXRsZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kQ29udHJvbGxlci5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5hY3Rpb25zLnJldHVyblRvVGl0bGUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0FjdENvbXBsZXRlTW9kYWwocGF5bG9hZDoge1xuICAgIGFjdE51bWJlcjogbnVtYmVyO1xuICAgIGlzRmluYWxBY3Q6IGJvb2xlYW47XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBtYXRjaGVzOiBudW1iZXI7XG4gICAgbWlzdGFrZXM6IG51bWJlcjtcbiAgICByYXJlTWF0Y2hlczogbnVtYmVyO1xuICAgIGFwcHJvdmFsOiBudW1iZXI7XG4gICAgcmVhbFdvcmxkRm9jdXM6IHN0cmluZztcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IGFjdCA9IEFDVFNbcGF5bG9hZC5hY3ROdW1iZXIgLSAxXSA/PyBBQ1RTWzBdO1xuICAgIGNvbnN0IHRvdGFsQXR0ZW1wdHMgPSBNYXRoLm1heCgxLCBwYXlsb2FkLm1hdGNoZXMgKyBwYXlsb2FkLm1pc3Rha2VzKTtcbiAgICBjb25zdCBhY2N1cmFjeSA9IE1hdGgucm91bmQoKHBheWxvYWQubWF0Y2hlcyAvIHRvdGFsQXR0ZW1wdHMpICogMTAwKTtcbiAgICBjb25zdCByYW5rID1cbiAgICAgIGFjY3VyYWN5ID49IDkyID8gJ01hc3RlciBDdXJhdG9yJyA6IGFjY3VyYWN5ID49IDc4ID8gJ0xlYWQgU3RhZ2UgTWFuYWdlcicgOiAnRmVzdGl2YWwgQXBwcmVudGljZSc7XG5cbiAgICBjb25zdCBuZXh0QWN0TnVtID0gcGF5bG9hZC5hY3ROdW1iZXIgKyAxO1xuICAgIGNvbnN0IHByaW1hcnlUZXh0ID0gcGF5bG9hZC5pc0ZpbmFsQWN0ID8gJ1BsYXkgRW5jb3JlIEFnYWluJyA6IGBTdGFydCBBY3QgJHtBQ1RTW25leHRBY3ROdW0gLSAxXT8ucm9tYW4gPz8gbmV4dEFjdE51bX1gO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoXG4gICAgICAnc3VtbWFyeScsXG4gICAgICBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPiR7cGF5bG9hZC5pc0ZpbmFsQWN0ID8gJ1x1RDgzQ1x1REZDNicgOiAnXHVEODNDXHVERjFGJ308L2Rpdj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZXllYnJvd1wiPiR7cGF5bG9hZC5pc0ZpbmFsQWN0ID8gJ1N0YW5kaW5nIE92YXRpb24hJyA6IGAke2FjdC5yb21hbn0gQ29tcGxldGVgfTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtwYXlsb2FkLmlzRmluYWxBY3QgPyAnV29ybGQgRmVzdGl2YWwgVHJpdW1waCEnIDogYWN0LnRpdGxlfTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICBCcmF2byEgWW91IGVhcm5lZCB0aGUgY3VyYXRvciByYW5rIG9mIDxzdHJvbmc+JHtyYW5rfTwvc3Ryb25nPiB3aXRoICR7TWF0aC5yb3VuZChwYXlsb2FkLmFwcHJvdmFsKX0lIEF1ZGllbmNlIEFwcHJvdmFsLlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0c1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jYXJkXCI+PHNwYW4gY2xhc3M9XCJzdGF0LW51bVwiPiR7cGF5bG9hZC5zY29yZX08L3NwYW4+PHNwYW4gY2xhc3M9XCJzdGF0LWxibFwiPlNjb3JlPC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jYXJkXCI+PHNwYW4gY2xhc3M9XCJzdGF0LW51bVwiPiR7YWNjdXJhY3l9JTwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtbGJsXCI+QWNjdXJhY3k8L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmRcIj48c3BhbiBjbGFzcz1cInN0YXQtbnVtXCI+JHtwYXlsb2FkLnJhcmVNYXRjaGVzfTwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtbGJsXCI+UmFyZSBWSVAgR2Vtczwvc3Bhbj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWJveFwiPlxuICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgU3RhZ2VjcmFmdCBDb25uZWN0aW9uOjwvc3Ryb25nPiAke3BheWxvYWQucmVhbFdvcmxkRm9jdXN9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNlY29uZGFyeS1jdGFcIiBpZD1cInN1bS1nbG9zc2FyeVwiIHR5cGU9XCJidXR0b25cIj5cdUQ4M0RcdURDRDYgR2xvc3Nhcnk8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJzdW0tbmV4dFwiIHR5cGU9XCJidXR0b25cIj4ke3ByaW1hcnlUZXh0fTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRDb250cm9sbGVyLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZENvbnRyb2xsZXIucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGl2ZU1vZGFsUmVhc29uID0gbnVsbDtcbiAgICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5zdGFydEFjdChwYXlsb2FkLmlzRmluYWxBY3QgPyAxIDogbmV4dEFjdE51bSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dHYW1lT3Zlck1vZGFsKHBheWxvYWQ6IHtcbiAgICByZWFzb246ICdhcHByb3ZhbCcgfCAndGltZSc7XG4gICAgYWN0TnVtYmVyOiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBtYXRjaGVzOiBudW1iZXI7XG4gICAgdGFyZ2V0TWF0Y2hlczogbnVtYmVyO1xuICAgIG1pc3Rha2VzOiBudW1iZXI7XG4gIH0pOiB2b2lkIHtcbiAgICBjb25zdCBhY3QgPSBBQ1RTW3BheWxvYWQuYWN0TnVtYmVyIC0gMV0gPz8gQUNUU1swXTtcbiAgICBjb25zdCBoZWFkbGluZSA9XG4gICAgICBwYXlsb2FkLnJlYXNvbiA9PT0gJ2FwcHJvdmFsJyA/ICdUaGUgQXVkaWVuY2UgR3JldyBSZXN0bGVzcyEnIDogJ1RoZSBDdXJ0YWluIEZlbGwhJztcbiAgICBjb25zdCBkZXNjID1cbiAgICAgIHBheWxvYWQucmVhc29uID09PSAnYXBwcm92YWwnXG4gICAgICAgID8gJ0F1ZGllbmNlIEFwcHJvdmFsIHJlYWNoZWQgMCUuIENoZWNrIHRoZSBDdXJhdG9yXHUyMDE5cyBQcm9ncmFtICYgR2xvc3NhcnkgdG8gYnJ1c2ggdXAgb24gZWFjaCB0cmFkaXRpb25cdTIwMTlzIHNpZ25hdHVyZSBwcm9wcywgdGhlbiB0cnkgdGhpcyBhY3QgYWdhaW4hJ1xuICAgICAgICA6IGBUaW1lIHJhbiBvdXQgd2l0aCAke3BheWxvYWQubWF0Y2hlc30gb2YgJHtwYXlsb2FkLnRhcmdldE1hdGNoZXN9IHByb3BzIHN0YWdlZC4gWW91XHUyMDE5cmUgc28gY2xvc2VcdTIwMTRnaXZlICR7YWN0LnJvbWFufSBhbm90aGVyIHJ1biFgO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoXG4gICAgICAnZ2FtZW92ZXInLFxuICAgICAgYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj5cdUQ4M0NcdURGQUQ8L2Rpdj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZXllYnJvd1wiPkN1cnRhaW4gQ2FsbCBcdTIwMTQgJHthY3Qucm9tYW59PC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2hlYWRsaW5lfTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPiR7ZGVzY308L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRzXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmRcIj48c3BhbiBjbGFzcz1cInN0YXQtbnVtXCI+JHtwYXlsb2FkLnNjb3JlfTwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtbGJsXCI+U2NvcmU8L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmRcIj48c3BhbiBjbGFzcz1cInN0YXQtbnVtXCI+JHtwYXlsb2FkLm1hdGNoZXN9LyR7cGF5bG9hZC50YXJnZXRNYXRjaGVzfTwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtbGJsXCI+TWF0Y2hlZDwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPjxzcGFuIGNsYXNzPVwic3RhdC1udW1cIj4ke3BheWxvYWQubWlzdGFrZXN9PC9zcGFuPjxzcGFuIGNsYXNzPVwic3RhdC1sYmxcIj5NaXN0YWtlczwvc3Bhbj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWN0YVwiIGlkPVwiZ28tZ2xvc3NhcnlcIiB0eXBlPVwiYnV0dG9uXCI+XHVEODNEXHVEQ0Q2IFJldmlldyBHbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImdvLXJldHJ5XCIgdHlwZT1cImJ1dHRvblwiPlJldHJ5ICR7YWN0LnJvbWFufTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZENvbnRyb2xsZXIucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1yZXRyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kQ29udHJvbGxlci5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuYWN0aXZlTW9kYWxSZWFzb24gPSBudWxsO1xuICAgICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hY3Rpb25zLnN0YXJ0QWN0KHBheWxvYWQuYWN0TnVtYmVyKTtcbiAgICB9KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztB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UixnQkFBZ0I7QUFBQSxVQUNoQixPQUFPLE1BQU0sU0FBUztBQUFBLFVBQ3RCLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLE1BQU0sWUFBWSxPQUFPLEVBQUUsQ0FBQztBQUFBLFVBQzFELFdBQVcsTUFBTSxhQUFhO0FBQUEsVUFDOUIsVUFBVSxNQUFNLFlBQVk7QUFBQSxVQUM1QixTQUFTLE1BQU0sV0FBVztBQUFBLFVBQzFCLGVBQWUsTUFBTSxpQkFBaUI7QUFBQSxVQUN0QyxlQUFlLE1BQU0saUJBQWlCO0FBQUEsVUFDdEMsV0FBVyxNQUFNLGFBQWE7QUFBQSxVQUM5QixhQUFhLE1BQU0sZUFBZTtBQUFBLFVBQ2xDLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsUUFDdkI7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLFlBQUksQ0FBQyxXQUFZO0FBQ2pCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxJQUFJLENBQUM7QUFDbkQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHFCQUFXLFFBQVEsRUFBRTtBQUFBLFFBQ3ZCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG9CQUFZLGNBQWMsVUFBVTtBQUFBLE1BQ3RDO0FBQUEsTUFDQSxTQUFTO0FBQ1Asb0JBQVksZ0JBQWdCLFVBQVU7QUFBQSxNQUN4QztBQUFBLE1BQ0EsU0FBUyxZQUFZLEdBQUc7QUFDdEIsb0JBQVksU0FBUyxTQUFTO0FBQUEsTUFDaEM7QUFBQSxNQUNBLGVBQWU7QUFDYixXQUFHLGFBQWE7QUFBQSxNQUNsQjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFHZCxTQUFLO0FBQUEsRUFDUDtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
