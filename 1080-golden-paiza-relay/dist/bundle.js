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

  // ../tmp/pf-build-phaser-shim-aIBV2R/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-aIBV2R/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/worldData.ts
  var WORLD_WIDTH = 1600;
  var WORLD_HEIGHT = 800;
  var STATION_COST = 40;
  var WARM_UPGRADE_COST = 60;
  var GOLD_PAIZA_BONUS_COST = 20;
  var OPTIMAL_SPACING_KM = 48;
  var TIRED_SPACING_KM = 86;
  var TARGET_DELIVERIES = 12;
  var MAX_MISSED_DELIVERIES = 5;
  var REGION_LABELS = {
    west: "Western Steppe (Budapest \u2013 Sarai \u2013 Tabriz)",
    central: "Central Silk Road (Samarkand \u2013 Karakorum)",
    east: "Eastern Imperial Corridor (Karakorum \u2013 Khanbaliq \u2013 Korea)"
  };
  var CITIES = [
    {
      id: "budapest",
      name: "Budapest",
      subtitle: "Hungary",
      x: 150,
      y: 350,
      region: "west",
      blurb: "Western European gateway linking Central Europe to the Eurasian steppe."
    },
    {
      id: "sarai",
      name: "Sarai",
      subtitle: "Volga Steppe",
      x: 410,
      y: 390,
      region: "west",
      blurb: "Bustling Golden Horde capital on the lower Volga River."
    },
    {
      id: "tabriz",
      name: "Tabriz",
      subtitle: "Ilkhanate Hub",
      x: 385,
      y: 565,
      region: "west",
      blurb: "Crossroads of Persian scholars, glassmakers, and Mediterranean trade."
    },
    {
      id: "samarkand",
      name: "Samarkand",
      subtitle: "Silk Road Jewel",
      x: 660,
      y: 520,
      region: "central",
      blurb: "Legendary oasis city famous for paper, astronomy, and vibrant bazaars."
    },
    {
      id: "karakorum",
      name: "Karakorum",
      subtitle: "Imperial Capital",
      x: 1030,
      y: 370,
      region: "central",
      blurb: "Heart of the Mongol Empire and central hub of the Yam relay network."
    },
    {
      id: "khanbaliq",
      name: "Khanbaliq",
      subtitle: "Eastern Capital",
      x: 1275,
      y: 470,
      region: "east",
      blurb: "Grand capital of the Yuan court, terminus of the Silk Road and Grand Canal."
    },
    {
      id: "gaegyeong",
      name: "Gaegyeong",
      subtitle: "Korea Corridor",
      x: 1435,
      y: 495,
      region: "east",
      blurb: "Easternmost maritime and scholarly link connecting Korea to Eurasia."
    }
  ];
  var CORRIDORS = [
    {
      id: "karakorum_samarkand",
      from: "karakorum",
      to: "samarkand",
      ctrl: { x: 855, y: 405 },
      lengthKm: 160,
      region: "central",
      name: "Imperial Steppe Highway"
    },
    {
      id: "karakorum_khanbaliq",
      from: "karakorum",
      to: "khanbaliq",
      ctrl: { x: 1170, y: 390 },
      lengthKm: 160,
      region: "east",
      name: "Gobi Express Corridor"
    },
    {
      id: "khanbaliq_gaegyeong",
      from: "khanbaliq",
      to: "gaegyeong",
      ctrl: { x: 1360, y: 455 },
      lengthKm: 120,
      region: "east",
      name: "Korea Coastal Relay"
    },
    {
      id: "samarkand_tabriz",
      from: "samarkand",
      to: "tabriz",
      ctrl: { x: 525, y: 585 },
      lengthKm: 120,
      region: "west",
      name: "Persian Silk Lane"
    },
    {
      id: "samarkand_sarai",
      from: "samarkand",
      to: "sarai",
      ctrl: { x: 550, y: 425 },
      lengthKm: 160,
      region: "central",
      name: "Aral Steppe Trail"
    },
    {
      id: "tabriz_sarai",
      from: "tabriz",
      to: "sarai",
      ctrl: { x: 355, y: 475 },
      lengthKm: 120,
      region: "west",
      name: "Caspian Pass"
    },
    {
      id: "sarai_budapest",
      from: "sarai",
      to: "budapest",
      ctrl: { x: 280, y: 340 },
      lengthKm: 160,
      region: "west",
      name: "Western Plains Highway"
    },
    {
      id: "karakorum_sarai",
      from: "karakorum",
      to: "sarai",
      ctrl: { x: 720, y: 265 },
      lengthKm: 200,
      region: "central",
      name: "Great Northern Express"
    }
  ];
  var MOUNT_BREEDS = [
    {
      id: "steppe_charger",
      name: "Steppe Charger",
      unlockDeliveries: 3,
      bonusLabel: "+15% Relay Speed",
      description: "Sure-footed Mongolian steppe horses trained for explosive sprints between Yam stations.",
      speedBonus: 0.15,
      blizzardResist: 0,
      optimalKmBonus: 0
    },
    {
      id: "tundra_pony",
      name: "Tundra Endurance Pony",
      unlockDeliveries: 6,
      bonusLabel: "+35% Frost Resist & 55 km Range",
      description: "Thick-coated northern ponies that keep their footing in freezing snowstorms and run longer legs.",
      speedBonus: 0.08,
      blizzardResist: 0.35,
      optimalKmBonus: 7
    },
    {
      id: "fergana_swiftfoot",
      name: "Fergana Swiftfoot",
      unlockDeliveries: 10,
      bonusLabel: "+25% Peak Gallop",
      description: 'Prized Central Asian "heavenly horses" that turn continental journeys into record-breaking sprints.',
      speedBonus: 0.25,
      blizzardResist: 0.15,
      optimalKmBonus: 4
    }
  ];
  var DISPATCH_TEMPLATES = [
    {
      title: "Imperial Edict",
      cargo: "Sealed tax & census decree from the Great Khan",
      rewardSilver: 55,
      rewardPrestige: 120,
      urgencyFactor: 0.92
    },
    {
      title: "Diplomatic Envoy",
      cargo: "Religious tolerance charter & peace emissary",
      rewardSilver: 65,
      rewardPrestige: 150,
      urgencyFactor: 0.95
    },
    {
      title: "Silk & Porcelain Caravan",
      cargo: "Fine eastern silk bolts & celadon ceramics",
      rewardSilver: 75,
      rewardPrestige: 130,
      urgencyFactor: 1.08
    },
    {
      title: "Astronomers & Scholars",
      cargo: "Star charts, algebra treatises & medical texts",
      rewardSilver: 60,
      rewardPrestige: 160,
      urgencyFactor: 1.02
    },
    {
      title: "Artisan Craft Exchange",
      cargo: "Persian glassware, paper moulds & gilded textiles",
      rewardSilver: 70,
      rewardPrestige: 140,
      urgencyFactor: 1.05
    },
    {
      title: "Urgent Border Dispatch",
      cargo: "Weather warning & caravan escort orders",
      rewardSilver: 80,
      rewardPrestige: 175,
      urgencyFactor: 0.88
    }
  ];
  var EDU_POPUPS = {
    gold_paiza: {
      id: "gold_paiza",
      kicker: "NEW DIPLOMATIC PERMIT",
      title: "Gold Paiza Imperial Passports",
      body: "Your relay network has earned the Great Khan\u2019s trust! You can now issue gleaming Gold Paiza tablets for urgent dispatches. Couriers carrying a Gold Paiza get first pick of the fastest horses at every Yam station (+45% speed) and earn +50% Prestige.",
      vocabTerm: "Paiza (Gerege)",
      vocabDef: "A stamped metal passport tablet (silver or gold) worn on a belt or neck cord. It guaranteed safe passage, food, lodging, and fresh horses across the entire Mongol Empire."
    },
    blizzard: {
      id: "blizzard",
      kicker: "WEATHER HAZARD",
      title: "Steppe Blizzard & Warm Yam Upgrades",
      body: "A sudden winter cold snap is sweeping across the steppe! Unheated stations freeze over and slow couriers by more than half. Tap any Yam station on the map to build a Warm Hearth & Felt Yurt upgrade (60 Silver) so riders stay at full speed through blizzards.",
      vocabTerm: "Yam Station Resilience",
      vocabDef: "Real Yam outposts stocked dried fodder, felt yurts (gers), and glowing stove hearths so messengers could swap horses even in sub-zero steppe winters."
    },
    mount_steppe_charger: {
      id: "mount_steppe_charger",
      kicker: "RARE MOUNT BREED UNLOCKED",
      title: "Steppe Charger Bred for the Yam!",
      body: "Completing 3 trans-Eurasian relays has attracted master horse breeders! Your stations now field agile Steppe Chargers, permanently boosting all courier speeds by +15%.",
      vocabTerm: "Relay Spacing (~40 km)",
      vocabDef: "By spacing stations roughly 40 km (25 miles) apart, a courier could gallop at full speed and switch to a fresh horse before the first tired \u2014 shrinking year-long journeys into weeks."
    },
    mount_tundra_pony: {
      id: "mount_tundra_pony",
      kicker: "RARE MOUNT BREED UNLOCKED",
      title: "Tundra Endurance Pony Unlocked!",
      body: "Your 6th completed relay unlocks hardy Tundra Endurance Ponies! They permanently boost blizzard resistance by +35% and extend optimal station spacing to 55 km.",
      vocabTerm: "Pax Mongolica",
      vocabDef: 'Literally "Mongol Peace" \u2014 a century (1200s\u20131300s) when unified laws, religious tolerance, and safe trade corridors connected Europe, Persia, Central Asia, China, and Korea.'
    },
    mount_fergana_swiftfoot: {
      id: "mount_fergana_swiftfoot",
      kicker: "RARE MOUNT BREED UNLOCKED",
      title: "Fergana Swiftfoot Unlocked!",
      body: "With 10 completed relays, your network now fields legendary Fergana Swiftfoot mounts from Central Asia \u2014 permanently adding +25% peak gallop speed across all corridors!",
      vocabTerm: "Network Logistics",
      vocabDef: "Just like modern parcel hubs and data routers, the Yam network succeeded because of standardized spacing, clear permits, and reliable restocking along every corridor."
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: 'Pax Mongolica ("Mongol Peace")',
      definition: "A historic era in the 13th and 14th centuries when Mongol rule unified Eurasia from Korea to Hungary, creating safe trade corridors and cross-cultural exchange."
    },
    {
      term: "Yam (\xD6rt\xF6\xF6)",
      definition: "A high-speed horse-relay postal system with supply stations spaced about every 40 km (~25 miles) so messengers could swap to fresh horses without stopping."
    },
    {
      term: "Paiza (Silver & Gold Passport)",
      definition: "An inscribed metal tablet acting as an official VIP passport. Silver paiza granted standard safe passage; Gold paiza gave imperial top priority."
    },
    {
      term: "Optimal 40 km Spacing",
      definition: "If Yam stations are spaced ~40 km apart, horses gallop at peak speed without exhausting. Wider gaps tire mounts and slow deliveries from weeks back to months."
    },
    {
      term: "Warm Hearth Stations",
      definition: "Upgraded Yam outposts with insulated felt yurts, winter fodder, and stoves that keep relays flying even during fierce steppe blizzards."
    },
    {
      term: "Network Coverage (%)",
      definition: "A real-world logistics metric measuring how much of your Eurasian trade network is covered by well-spaced Yam relay stations."
    }
  ];

  // src/scenes/MapScene.ts
  var MapScene = class extends import_phaser.default.Scene {
    sim;
    onStationSelected;
    placeMode = true;
    mapImage;
    corridorGfx;
    guideGfx;
    previewGfx;
    snowGfx;
    previewGhost;
    previewLabel;
    currentProjection = null;
    stationVisuals = /* @__PURE__ */ new Map();
    riderVisuals = /* @__PURE__ */ new Map();
    cityPulseRings = /* @__PURE__ */ new Map();
    snowflakes = [];
    pulseTime = 0;
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartScrollX = 0;
    camStartScrollY = 0;
    dragMoved = false;
    boundResize;
    boundSimHandlers = [];
    constructor() {
      super({ key: "MapScene" });
    }
    bindSimulation(sim, onStationSelected) {
      this.sim = sim;
      this.onStationSelected = onStationSelected;
    }
    preload() {
      this.load.image("eurasia_map", "assets/backgrounds/eurasia_steppe_map.png");
      this.load.image("yam_station", "assets/sprites/yam_station.png");
      this.load.image("yam_rider", "assets/sprites/yam_rider.png");
      this.load.image("paiza_silver", "assets/sprites/paiza_silver.png");
      this.load.image("paiza_gold", "assets/sprites/paiza_gold.png");
    }
    create() {
      this.stationVisuals.clear();
      this.riderVisuals.clear();
      this.cityPulseRings.clear();
      this.snowflakes = [];
      this.pulseTime = 0;
      this.isDragging = false;
      this.dragMoved = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.camStartScrollX = 0;
      this.camStartScrollY = 0;
      this.mapImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "eurasia_map");
      this.mapImage.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);
      this.mapImage.setDepth(0);
      this.corridorGfx = this.add.graphics().setDepth(10);
      this.guideGfx = this.add.graphics().setDepth(12);
      this.previewGfx = this.add.graphics().setDepth(35);
      this.createCityMarkers();
      this.previewGhost = this.add.image(0, 0, "yam_station").setDisplaySize(44, 44).setAlpha(0.75).setDepth(36).setVisible(false);
      this.previewLabel = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#fff9eb",
        backgroundColor: "#231c15",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 1).setDepth(38).setVisible(false);
      this.snowGfx = this.add.graphics().setDepth(45);
      for (let i = 0; i < 95; i++) {
        this.snowflakes.push({
          x: Math.random() * WORLD_WIDTH,
          y: Math.random() * WORLD_HEIGHT,
          vx: -70 - Math.random() * 85,
          vy: 45 + Math.random() * 65,
          r: 1.5 + Math.random() * 2.8,
          alpha: 0.45 + Math.random() * 0.45
        });
      }
      this.cameras.main.setBackgroundColor("#24333b");
      this.cameras.main.setBounds(-140, -140, WORLD_WIDTH + 280, WORLD_HEIGHT + 280);
      this.applyCameraLayout(this.scale.width, this.scale.height);
      this.boundResize = (gameSize) => {
        if (!this.cameras?.main) return;
        this.applyCameraLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      this.setupInput();
      this.bindEvents();
      this.syncAllStations();
      this.events.once("shutdown", () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
        for (const off of this.boundSimHandlers) off();
        this.boundSimHandlers = [];
      });
    }
    applyCameraLayout(viewW, viewH) {
      const cam = this.cameras.main;
      cam.setViewport(0, 0, viewW, viewH);
      const isPortrait = viewH > viewW;
      if (isPortrait) {
        const zoom = Math.max(0.62, Math.min(0.95, viewH / (WORLD_HEIGHT * 1.15)));
        cam.setZoom(zoom);
        cam.centerOn(WORLD_WIDTH * 0.54, WORLD_HEIGHT * 0.54);
      } else {
        const coverZoom = Math.max(viewW / WORLD_WIDTH, viewH / WORLD_HEIGHT);
        cam.setZoom(Math.max(0.55, Math.min(1.4, coverZoom)));
        cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
      }
    }
    createCityMarkers() {
      for (const city of CITIES) {
        const pulse = this.add.circle(city.x, city.y, 18, 16043363, 0.25).setDepth(14).setVisible(false);
        this.cityPulseRings.set(city.id, pulse);
        this.add.circle(city.x, city.y, 12, 2300949, 0.92).setDepth(15);
        this.add.circle(city.x, city.y, 8.5, 16043363, 1).setDepth(16);
        this.add.circle(city.x, city.y, 4, 10365483, 1).setDepth(17);
        const labelY = city.y + 16;
        const plate = this.add.text(city.x, labelY, city.name, {
          fontFamily: "SpectralBold, Georgia, serif",
          fontSize: "15px",
          color: "#fff8e8",
          backgroundColor: "rgba(28, 21, 15, 0.86)",
          padding: { x: 7, y: 2 }
        }).setOrigin(0.5, 0).setDepth(18);
        plate.setShadow(0, 1, "#000000", 2);
        this.add.text(city.x, labelY + 21, city.subtitle, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "10px",
          color: "#e5d4b1",
          backgroundColor: "rgba(28, 21, 15, 0.72)",
          padding: { x: 5, y: 1 }
        }).setOrigin(0.5, 0).setDepth(18);
      }
    }
    setupInput() {
      this.input.on("pointermove", (pointer) => {
        if (this.isDragging && pointer.isDown) {
          const dx = pointer.x - this.dragStartX;
          const dy = pointer.y - this.dragStartY;
          if (Math.hypot(dx, dy) > 8) {
            this.dragMoved = true;
            const cam = this.cameras.main;
            cam.scrollX = this.camStartScrollX - dx / cam.zoom;
            cam.scrollY = this.camStartScrollY - dy / cam.zoom;
          }
          return;
        }
        if (this.sim.screen !== "playing" || this.sim.activePopup) {
          this.hidePreview();
          return;
        }
        if (this.placeMode) {
          const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          const proj = this.sim.projectPointToCorridor(worldPt.x, worldPt.y, 46);
          this.updatePlacementPreview(proj);
        } else {
          this.hidePreview();
        }
      });
      this.input.on("pointerdown", (pointer) => {
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartScrollX = this.cameras.main.scrollX;
        this.camStartScrollY = this.cameras.main.scrollY;
      });
      this.input.on("pointerup", (pointer) => {
        const wasDrag = this.dragMoved;
        this.isDragging = false;
        this.dragMoved = false;
        if (wasDrag) return;
        if (this.sim.screen !== "playing" || this.sim.activePopup) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        for (const st of this.sim.stations) {
          if (Math.hypot(worldPt.x - st.x, worldPt.y - st.y) <= 28) {
            this.onStationSelected?.(st);
            return;
          }
        }
        if (this.placeMode) {
          const proj = this.sim.projectPointToCorridor(worldPt.x, worldPt.y, 50);
          if (proj && !proj.tooClose) {
            if (this.sim.silver < STATION_COST) {
              this.spawnFloatingText(proj.x, proj.y - 20, `Need ${STATION_COST} Silver`, "#ff9494");
            } else {
              this.sim.placeStation(proj.corridor.id, proj.t);
              this.hidePreview();
              this.onStationSelected?.(null);
            }
          } else {
            this.onStationSelected?.(null);
          }
        } else {
          this.onStationSelected?.(null);
        }
      });
      this.input.on("wheel", (_pointer, _gos, _dx, dy) => {
        const cam = this.cameras.main;
        const nextZoom = import_phaser.default.Math.Clamp(cam.zoom - dy * 8e-4, 0.45, 1.55);
        cam.setZoom(nextZoom);
      });
    }
    bindEvents() {
      const onBuilt = (st) => this.addStationVisual(st);
      const onUpgraded = (st) => this.updateStationVisual(st);
      const onState = () => this.syncAllStations();
      const onFloat = (x, y, text, color) => this.spawnFloatingText(x, y, text, color);
      const onSwap = (_rider, x, y) => this.spawnHoofBurst(x, y);
      this.sim.on("stationBuilt", onBuilt);
      this.sim.on("stationUpgraded", onUpgraded);
      this.sim.on("stateChanged", onState);
      this.sim.on("floatingText", onFloat);
      this.sim.on("horseSwapped", onSwap);
      this.boundSimHandlers.push(
        () => this.sim.off("stationBuilt", onBuilt),
        () => this.sim.off("stationUpgraded", onUpgraded),
        () => this.sim.off("stateChanged", onState),
        () => this.sim.off("floatingText", onFloat),
        () => this.sim.off("horseSwapped", onSwap)
      );
    }
    syncAllStations() {
      const activeIds = new Set(this.sim.stations.map((s) => s.id));
      for (const [id, vis] of this.stationVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.container.destroy();
          this.stationVisuals.delete(id);
        }
      }
      for (const st of this.sim.stations) {
        if (!this.stationVisuals.has(st.id)) {
          this.addStationVisual(st);
        } else {
          this.updateStationVisual(st);
        }
      }
    }
    addStationVisual(st) {
      const container = this.add.container(st.x, st.y).setDepth(22);
      const glow = this.add.circle(0, 2, 24, 16756275, 0.32).setVisible(st.warm);
      const frostRing = this.add.circle(0, 2, 25, 10083583, 0.42).setVisible(false);
      const sprite = this.add.image(0, -2, "yam_station").setDisplaySize(42, 42);
      const badge = this.add.text(14, -18, st.warm ? "\u{1F525}" : "", {
        fontSize: "14px"
      }).setOrigin(0.5);
      container.add([glow, frostRing, sprite, badge]);
      this.stationVisuals.set(st.id, { container, sprite, glow, frostRing, badge });
      container.setScale(0.2);
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 240,
        ease: "Back.easeOut"
      });
    }
    updateStationVisual(st) {
      const vis = this.stationVisuals.get(st.id);
      if (!vis) return;
      const corridor = this.sim.corridorMap.get(st.corridorId);
      const inBlizzard = this.sim.blizzard.active && corridor?.region === this.sim.blizzard.region;
      vis.glow.setVisible(st.warm);
      vis.frostRing.setVisible(inBlizzard && !st.warm);
      if (st.warm) {
        vis.badge.setText("\u{1F525}");
        vis.sprite.clearTint();
      } else if (inBlizzard) {
        vis.badge.setText("\u2744");
        vis.sprite.setTint(11921151);
      } else {
        vis.badge.setText("");
        vis.sprite.clearTint();
      }
    }
    updatePlacementPreview(proj) {
      this.currentProjection = proj;
      this.previewGfx.clear();
      if (!proj) {
        this.hidePreview();
        return;
      }
      this.previewGhost.setPosition(proj.x, proj.y - 2).setVisible(true);
      const affordable = this.sim.silver >= STATION_COST;
      const ringColor = !affordable || proj.tooClose ? 14238531 : proj.isOptimal ? 6472818 : 15775038;
      this.previewGfx.lineStyle(3, ringColor, 0.9);
      this.previewGfx.strokeCircle(proj.x, proj.y, 23);
      const status = !affordable ? `Need ${STATION_COST} Silver` : proj.tooClose ? "Too Close to Station" : proj.isOptimal ? `${proj.leftGapKm} km | ${proj.rightGapKm} km \u2713 Optimal` : `${proj.leftGapKm} km | ${proj.rightGapKm} km (Aim ~40 km)`;
      this.previewLabel.setPosition(proj.x, proj.y - 30).setText(status).setColor(proj.isOptimal && affordable ? "#9be0a5" : !affordable || proj.tooClose ? "#ff9494" : "#f4cd63").setVisible(true);
    }
    hidePreview() {
      this.currentProjection = null;
      this.previewGfx.clear();
      this.previewGhost.setVisible(false);
      this.previewLabel.setVisible(false);
    }
    spawnHoofBurst(x, y) {
      const ring = this.add.circle(x, y, 8, 16043363, 0.55).setDepth(26);
      this.tweens.add({
        targets: ring,
        scaleX: 2.8,
        scaleY: 2.8,
        alpha: 0,
        duration: 380,
        ease: "Quad.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    spawnFloatingText(x, y, text, color) {
      const txt = this.add.text(x, y, text, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#1b140d",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(50);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: 0,
        duration: 1350,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    drawCorridors() {
      this.corridorGfx.clear();
      this.guideGfx.clear();
      for (const corridor of CORRIDORS) {
        const legs = this.sim.getCorridorLegs(corridor, false);
        const isBlizzardCorridor = this.sim.blizzard.active && this.sim.blizzard.region === corridor.region;
        for (const leg of legs) {
          const steps = 18;
          const color = isBlizzardCorridor && !leg.warmProtected ? 8377599 : leg.isOptimalSpacing ? 15251774 : 9399107;
          this.corridorGfx.lineStyle(8, 2365968, 0.52);
          this.strokeBezierSegment(this.corridorGfx, corridor, leg.startT, leg.endT, steps);
          this.corridorGfx.lineStyle(leg.isOptimalSpacing ? 4.2 : 3.2, color, leg.isOptimalSpacing ? 0.96 : 0.82);
          this.strokeBezierSegment(this.corridorGfx, corridor, leg.startT, leg.endT, steps);
        }
        if (this.placeMode && this.sim.screen === "playing") {
          const idealCount = Math.round(corridor.lengthKm / 40);
          for (let k = 1; k < idealCount; k++) {
            const t = k / idealCount;
            const pt = this.sim.evalCorridor(corridor, t);
            const alreadyNear = this.sim.getStationsOnCorridor(corridor.id).some(
              (s) => Math.abs(s.t - t) * corridor.lengthKm < 18
            );
            if (!alreadyNear) {
              this.guideGfx.fillStyle(16773569, 0.55);
              this.guideGfx.fillCircle(pt.x, pt.y, 4);
              this.guideGfx.lineStyle(1.5, 2825744, 0.65);
              this.guideGfx.strokeCircle(pt.x, pt.y, 4);
            }
          }
        }
      }
      if (this.sim.tutorialStep === 1 && this.sim.screen === "playing") {
        const tutCorridor = this.sim.corridorMap.get("karakorum_samarkand");
        const pt = this.sim.evalCorridor(tutCorridor, 0.5);
        const pulseR = 16 + Math.sin(this.pulseTime * 5) * 6;
        this.guideGfx.lineStyle(3, 16768880, 0.95);
        this.guideGfx.strokeCircle(pt.x, pt.y, pulseR);
        this.guideGfx.fillStyle(16768880, 0.25);
        this.guideGfx.fillCircle(pt.x, pt.y, 12);
      }
    }
    strokeBezierSegment(gfx, corridor, t0, t1, steps) {
      gfx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = t0 + (t1 - t0) * i / steps;
        const p = this.sim.evalCorridor(corridor, t);
        if (i === 0) gfx.moveTo(p.x, p.y);
        else gfx.lineTo(p.x, p.y);
      }
      gfx.strokePath();
    }
    syncRiders() {
      const activeIds = new Set(this.sim.riders.map((r) => r.id));
      for (const [id, vis] of this.riderVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.container.destroy();
          this.riderVisuals.delete(id);
        }
      }
      for (const rider of this.sim.riders) {
        let vis = this.riderVisuals.get(rider.id);
        if (!vis) {
          const container = this.add.container(rider.x, rider.y).setDepth(30);
          const aura = this.add.circle(
            0,
            0,
            20,
            rider.paiza === "gold" ? 16108900 : 14477040,
            rider.paiza === "gold" ? 0.42 : 0.24
          );
          const sprite = this.add.image(0, -4, "yam_rider").setDisplaySize(54, 34);
          const statusTag = this.add.text(0, -26, "", {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "11px",
            color: "#ffffff",
            backgroundColor: "rgba(24, 18, 12, 0.78)",
            padding: { x: 4, y: 1 }
          }).setOrigin(0.5);
          container.add([aura, sprite, statusTag]);
          vis = { container, sprite, aura, statusTag };
          this.riderVisuals.set(rider.id, vis);
        }
        const bob = Math.sin(this.pulseTime * 16 + rider.x * 0.05) * 2.2;
        vis.container.setPosition(rider.x, rider.y + bob);
        vis.sprite.setFlipX(rider.facingLeft);
        if (rider.inBlizzard) {
          vis.statusTag.setText("\u2744 Blizzard").setColor("#bceaff").setVisible(true);
        } else if (rider.exhausted) {
          vis.statusTag.setText("Slow: >48km").setColor("#ffb770").setVisible(true);
        } else if (rider.paiza === "gold") {
          vis.statusTag.setText("\u2605 Gold Express").setColor("#ffe388").setVisible(true);
        } else {
          vis.statusTag.setVisible(false);
        }
      }
    }
    updateCityHighlights() {
      const highlighted = /* @__PURE__ */ new Set();
      for (const d of this.sim.dispatches) {
        highlighted.add(d.from);
        highlighted.add(d.to);
      }
      const pulseScale = 1 + Math.sin(this.pulseTime * 4) * 0.25;
      for (const [cityId, ring] of this.cityPulseRings.entries()) {
        const show = highlighted.has(cityId) && this.sim.screen === "playing";
        ring.setVisible(show);
        if (show) ring.setScale(pulseScale);
      }
    }
    updateBlizzardSnow(dt) {
      this.snowGfx.clear();
      if (!this.sim.blizzard.active || this.sim.blizzard.intensity <= 0.02) return;
      const bounds = this.getRegionBounds(this.sim.blizzard.region);
      const alpha = this.sim.blizzard.intensity;
      this.snowGfx.fillStyle(11986170, 0.16 * alpha);
      this.snowGfx.fillRoundedRect(bounds.x, bounds.y, bounds.w, bounds.h, 48);
      this.snowGfx.lineStyle(3, 14218239, 0.35 * alpha);
      this.snowGfx.strokeRoundedRect(bounds.x, bounds.y, bounds.w, bounds.h, 48);
      for (const flake of this.snowflakes) {
        flake.x += flake.vx * dt;
        flake.y += flake.vy * dt;
        if (flake.x < bounds.x) flake.x = bounds.x + bounds.w;
        if (flake.x > bounds.x + bounds.w) flake.x = bounds.x;
        if (flake.y > bounds.y + bounds.h) flake.y = bounds.y;
        if (flake.y < bounds.y) flake.y = bounds.y + bounds.h;
        this.snowGfx.fillStyle(15793151, flake.alpha * alpha);
        this.snowGfx.fillCircle(flake.x, flake.y, flake.r);
      }
    }
    getRegionBounds(region) {
      if (region === "west") return { x: 80, y: 230, w: 480, h: 420 };
      if (region === "central") return { x: 480, y: 200, w: 620, h: 420 };
      return { x: 960, y: 250, w: 560, h: 360 };
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.pulseTime += dt;
      if (this.sim) {
        this.sim.step(dt);
        this.drawCorridors();
        this.syncRiders();
        this.updateCityHighlights();
        this.updateBlizzardSnow(dt);
        for (const st of this.sim.stations) {
          this.updateStationVisual(st);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/simulation.ts
  var WEEKS_PER_REAL_SECOND = 0.28;
  var BASE_SPEED_KM_PER_WEEK = 68;
  var GameSimulation = class extends eventemitter3_default {
    screen = "title";
    silver = 180;
    prestige = 0;
    goldSeals = 1;
    maxGoldSeals = 2;
    goldSealRechargeSec = 0;
    goldUnlocked = false;
    deliveriesCompleted = 0;
    missedDeliveries = 0;
    totalDeliveryWeeks = 0;
    totalTradeVolume = 0;
    stations = [];
    dispatches = [];
    riders = [];
    tutorialStep = 0;
    // 0=not started, 1=place station, 2=issue paiza, 3=watch delivery, 4=done
    activePopup = null;
    seenPopups = /* @__PURE__ */ new Set();
    unlockedMountIds = /* @__PURE__ */ new Set();
    paused = false;
    manualPaused = false;
    speedMultiplier = 1;
    endlessMode = false;
    elapsedSec = 0;
    dispatchCooldownSec = 0;
    blizzardCooldownSec = 26;
    nextId = 1;
    rngState = 1279;
    blizzard = {
      active: false,
      region: "central",
      regionLabel: REGION_LABELS.central,
      remainingSec: 0,
      durationSec: 24,
      intensity: 0
    };
    cityMap = /* @__PURE__ */ new Map();
    corridorMap = /* @__PURE__ */ new Map();
    constructor() {
      super();
      for (const c of CITIES) this.cityMap.set(c.id, c);
      for (const r of CORRIDORS) this.corridorMap.set(r.id, r);
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    getOptimalSpacingKm() {
      let bonus = 0;
      for (const breed of MOUNT_BREEDS) {
        if (this.unlockedMountIds.has(breed.id)) bonus += breed.optimalKmBonus;
      }
      return OPTIMAL_SPACING_KM + bonus;
    }
    getMountSpeedBonus() {
      let bonus = 0;
      for (const breed of MOUNT_BREEDS) {
        if (this.unlockedMountIds.has(breed.id)) bonus += breed.speedBonus;
      }
      return bonus;
    }
    getMountBlizzardResist() {
      let resist = 0;
      for (const breed of MOUNT_BREEDS) {
        if (this.unlockedMountIds.has(breed.id)) resist += breed.blizzardResist;
      }
      return Math.min(0.85, resist);
    }
    startNewGame() {
      this.screen = "playing";
      this.silver = 180;
      this.prestige = 0;
      this.goldSeals = 1;
      this.maxGoldSeals = 2;
      this.goldSealRechargeSec = 0;
      this.goldUnlocked = false;
      this.deliveriesCompleted = 0;
      this.missedDeliveries = 0;
      this.totalDeliveryWeeks = 0;
      this.totalTradeVolume = 0;
      this.stations = [];
      this.dispatches = [];
      this.riders = [];
      this.tutorialStep = 1;
      this.activePopup = null;
      this.seenPopups.clear();
      this.unlockedMountIds.clear();
      this.paused = false;
      this.manualPaused = false;
      this.speedMultiplier = 1;
      this.endlessMode = false;
      this.elapsedSec = 0;
      this.dispatchCooldownSec = 4;
      this.blizzardCooldownSec = 26;
      this.rngState = 1279;
      this.blizzard = {
        active: false,
        region: "central",
        regionLabel: REGION_LABELS.central,
        remainingSec: 0,
        durationSec: 24,
        intensity: 0
      };
      this.addStationInternal("karakorum_samarkand", 0.25, false);
      this.addStationInternal("karakorum_samarkand", 0.75, false);
      this.addStationInternal("karakorum_khanbaliq", 0.33, false);
      this.addStationInternal("karakorum_khanbaliq", 0.67, false);
      this.dispatches.push({
        id: `disp_${this.nextId++}`,
        title: "Imperial Edict",
        cargo: "Urgent decree from Karakorum to Samarkand",
        from: "karakorum",
        to: "samarkand",
        deadlineWeeks: 6.5,
        remainingWeeks: 6.5,
        historicalWeeks: 18,
        rewardSilver: 65,
        rewardPrestige: 140,
        isTutorial: true
      });
      this.emit("stateChanged");
    }
    continueEndless() {
      if (this.screen === "victory") {
        this.endlessMode = true;
        this.screen = "playing";
        this.emit("stateChanged");
      }
    }
    skipTutorial() {
      if (this.tutorialStep > 0 && this.tutorialStep < 4) {
        this.tutorialStep = 4;
        this.spawnDispatchIfNeeded(true);
        this.emit("stateChanged");
      }
    }
    dismissPopup() {
      if (this.activePopup) {
        this.activePopup = null;
        this.emit("stateChanged");
      }
    }
    setPaused(p) {
      this.manualPaused = p;
      this.paused = p;
      this.emit("stateChanged");
    }
    toggleSpeed() {
      this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
      this.emit("stateChanged");
    }
    isEffectivelyPaused() {
      return this.screen !== "playing" || this.manualPaused || this.activePopup !== null;
    }
    evalCorridor(corridor, t) {
      const a = this.cityMap.get(corridor.from);
      const b = this.cityMap.get(corridor.to);
      const inv = 1 - t;
      return {
        x: inv * inv * a.x + 2 * inv * t * corridor.ctrl.x + t * t * b.x,
        y: inv * inv * a.y + 2 * inv * t * corridor.ctrl.y + t * t * b.y
      };
    }
    getStationsOnCorridor(corridorId) {
      return this.stations.filter((s) => s.corridorId === corridorId).sort((a, b) => a.t - b.t);
    }
    projectPointToCorridor(worldX, worldY, maxDistPx = 42) {
      let best = null;
      const optKm = this.getOptimalSpacingKm();
      for (const corridor of CORRIDORS) {
        const samples = 36;
        for (let i = 2; i <= samples - 2; i++) {
          const t = i / samples;
          const p = this.evalCorridor(corridor, t);
          const dx = p.x - worldX;
          const dy = p.y - worldY;
          const distPx = Math.hypot(dx, dy);
          if (distPx <= maxDistPx && (!best || distPx < best.distPx)) {
            const existing = this.getStationsOnCorridor(corridor.id);
            let leftT = 0;
            let rightT = 1;
            for (const st of existing) {
              if (st.t <= t && st.t > leftT) leftT = st.t;
              if (st.t >= t && st.t < rightT) rightT = st.t;
            }
            const leftGapKm = Math.round((t - leftT) * corridor.lengthKm);
            const rightGapKm = Math.round((rightT - t) * corridor.lengthKm);
            const tooClose = leftGapKm < 16 || rightGapKm < 16;
            const isOptimal = !tooClose && leftGapKm <= optKm && rightGapKm <= optKm;
            best = {
              corridor,
              t,
              x: p.x,
              y: p.y,
              distPx,
              leftGapKm,
              rightGapKm,
              tooClose,
              isOptimal
            };
          }
        }
      }
      return best;
    }
    addStationInternal(corridorId, t, warm) {
      const corridor = this.corridorMap.get(corridorId);
      const pos = this.evalCorridor(corridor, t);
      const station = {
        id: `yam_${this.nextId++}`,
        corridorId,
        t,
        x: pos.x,
        y: pos.y,
        warm,
        builtAtSec: this.elapsedSec
      };
      this.stations.push(station);
      return station;
    }
    placeStation(corridorId, t) {
      if (this.screen !== "playing") return false;
      if (this.silver < STATION_COST) return false;
      const corridor = this.corridorMap.get(corridorId);
      if (!corridor) return false;
      const clampedT = Math.max(0.08, Math.min(0.92, t));
      const existing = this.getStationsOnCorridor(corridorId);
      for (const st of existing) {
        if (Math.abs(st.t - clampedT) * corridor.lengthKm < 15) {
          return false;
        }
      }
      this.silver -= STATION_COST;
      const station = this.addStationInternal(corridorId, clampedT, false);
      this.emit("stationBuilt", station);
      this.emit("floatingText", station.x, station.y - 24, "Yam Station Built!", "#f4cd63");
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      this.emit("stateChanged");
      return true;
    }
    upgradeStation(stationId) {
      if (this.screen !== "playing") return false;
      const st = this.stations.find((s) => s.id === stationId);
      if (!st || st.warm) return false;
      if (this.silver < WARM_UPGRADE_COST) return false;
      this.silver -= WARM_UPGRADE_COST;
      st.warm = true;
      this.prestige += 35;
      this.emit("stationUpgraded", st);
      this.emit("floatingText", st.x, st.y - 26, "Warm Hearth Upgraded!", "#ffbe55");
      this.emit("stateChanged");
      return true;
    }
    getCorridorLegs(corridor, reversed) {
      const stations = this.getStationsOnCorridor(corridor.id);
      const points = [
        { t: 0, warm: true },
        // Cities always have warm stables
        ...stations.map((s) => ({ t: s.t, warm: s.warm })),
        { t: 1, warm: true }
      ];
      if (reversed) points.reverse();
      const optKm = this.getOptimalSpacingKm();
      const legs = [];
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i];
        const b = points[i + 1];
        const lengthKm = Math.abs(b.t - a.t) * corridor.lengthKm;
        const isOptimalSpacing = lengthKm <= optKm;
        const warmProtected = a.warm && b.warm || lengthKm <= optKm && (a.warm || b.warm);
        legs.push({
          corridorId: corridor.id,
          reversed,
          startT: a.t,
          endT: b.t,
          lengthKm,
          isOptimalSpacing,
          warmProtected,
          region: corridor.region
        });
      }
      return legs;
    }
    estimateCorridorWeeks(corridor) {
      const legs = this.getCorridorLegs(corridor, false);
      let weeks = 0;
      for (const leg of legs) {
        const mult = this.getLegSpeedFactor(leg, false);
        weeks += leg.lengthKm / (BASE_SPEED_KM_PER_WEEK * mult);
      }
      return weeks;
    }
    getLegSpeedFactor(leg, inActiveBlizzard) {
      let factor = 1 + this.getMountSpeedBonus();
      if (leg.lengthKm > TIRED_SPACING_KM) {
        factor *= 0.38;
      } else if (!leg.isOptimalSpacing) {
        factor *= 0.65;
      }
      if (inActiveBlizzard && !leg.warmProtected) {
        const penalty = 0.55 * (1 - this.getMountBlizzardResist());
        factor *= 1 - penalty;
      }
      return Math.max(0.22, factor);
    }
    findBestRoute(from, to) {
      const dist = /* @__PURE__ */ new Map();
      const prev = /* @__PURE__ */ new Map();
      const visited = /* @__PURE__ */ new Set();
      for (const c of CITIES) dist.set(c.id, Infinity);
      dist.set(from, 0);
      while (visited.size < CITIES.length) {
        let current = null;
        let bestD = Infinity;
        for (const [cid, d] of dist.entries()) {
          if (!visited.has(cid) && d < bestD) {
            bestD = d;
            current = cid;
          }
        }
        if (!current || current === to) break;
        visited.add(current);
        for (const corridor of CORRIDORS) {
          let neighbor = null;
          let reversed = false;
          if (corridor.from === current) {
            neighbor = corridor.to;
            reversed = false;
          } else if (corridor.to === current) {
            neighbor = corridor.from;
            reversed = true;
          }
          if (!neighbor || visited.has(neighbor)) continue;
          const w = this.estimateCorridorWeeks(corridor);
          const alt = bestD + w;
          if (alt < (dist.get(neighbor) ?? Infinity)) {
            dist.set(neighbor, alt);
            prev.set(neighbor, { city: current, corridor, reversed });
          }
        }
      }
      const chain = [];
      let cur = to;
      while (cur !== from) {
        const step = prev.get(cur);
        if (!step) break;
        chain.unshift({ corridor: step.corridor, reversed: step.reversed });
        cur = step.city;
      }
      const allLegs = [];
      for (const item of chain) {
        allLegs.push(...this.getCorridorLegs(item.corridor, item.reversed));
      }
      return allLegs;
    }
    issueDispatch(dispatchId, paiza) {
      if (this.screen !== "playing") return false;
      const idx = this.dispatches.findIndex((d) => d.id === dispatchId);
      if (idx === -1) return false;
      if (paiza === "gold") {
        if (!this.goldUnlocked) return false;
        if (this.goldSeals <= 0 && this.silver < GOLD_PAIZA_BONUS_COST) return false;
        if (this.goldSeals > 0) {
          this.goldSeals -= 1;
        } else {
          this.silver -= GOLD_PAIZA_BONUS_COST;
        }
      }
      const dispatch = this.dispatches.splice(idx, 1)[0];
      const legs = this.findBestRoute(dispatch.from, dispatch.to);
      if (legs.length === 0) return false;
      const startCity = this.cityMap.get(dispatch.from);
      const rider = {
        id: `rider_${this.nextId++}`,
        dispatchId: dispatch.id,
        title: dispatch.title,
        from: dispatch.from,
        to: dispatch.to,
        paiza,
        legs,
        currentLegIndex: 0,
        legProgress: 0,
        x: startCity.x,
        y: startCity.y,
        facingLeft: false,
        elapsedWeeks: 0,
        deadlineWeeks: dispatch.remainingWeeks,
        historicalWeeks: dispatch.historicalWeeks,
        rewardSilver: paiza === "gold" ? Math.round(dispatch.rewardSilver * 1.25) : dispatch.rewardSilver,
        rewardPrestige: paiza === "gold" ? Math.round(dispatch.rewardPrestige * 1.5) : dispatch.rewardPrestige,
        speedMultiplier: paiza === "gold" ? 1.45 : 1,
        inBlizzard: false,
        exhausted: false
      };
      this.riders.push(rider);
      this.emit("riderDispatched", rider);
      this.emit(
        "floatingText",
        startCity.x,
        startCity.y - 28,
        paiza === "gold" ? "Gold Paiza Priority!" : "Silver Paiza Issued",
        paiza === "gold" ? "#f4cd63" : "#e4edf5"
      );
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      this.emit("stateChanged");
      return true;
    }
    getNetworkCoveragePct() {
      let totalKm = 0;
      let optimalKm = 0;
      for (const corridor of CORRIDORS) {
        totalKm += corridor.lengthKm;
        const legs = this.getCorridorLegs(corridor, false);
        for (const leg of legs) {
          if (leg.isOptimalSpacing) {
            optimalKm += leg.lengthKm;
          }
        }
      }
      return totalKm > 0 ? Math.round(optimalKm / totalKm * 100) : 0;
    }
    triggerBlizzard(forcedRegion) {
      const regions = ["central", "east", "west"];
      const region = forcedRegion ?? regions[Math.floor(this.rand() * regions.length)];
      this.blizzard = {
        active: true,
        region,
        regionLabel: REGION_LABELS[region],
        remainingSec: 22,
        durationSec: 22,
        intensity: 0.1
      };
      this.emit("blizzardStarted", this.blizzard);
      if (!this.seenPopups.has("blizzard")) {
        this.triggerEduPopup("blizzard");
      }
      this.emit("stateChanged");
    }
    triggerEduPopup(id) {
      const data = EDU_POPUPS[id];
      if (!data || this.seenPopups.has(id)) return;
      this.seenPopups.add(id);
      this.activePopup = data;
      this.emit("popupTriggered", data);
      this.emit("stateChanged");
    }
    spawnDispatchIfNeeded(force = false) {
      if (this.tutorialStep > 0 && this.tutorialStep < 4) return;
      const maxConcurrent = this.deliveriesCompleted >= 5 ? 3 : 2;
      if (!force && this.dispatches.length >= maxConcurrent) return;
      const activePool = this.deliveriesCompleted < 2 ? ["karakorum", "samarkand", "khanbaliq"] : this.deliveriesCompleted < 5 ? ["karakorum", "samarkand", "khanbaliq", "sarai", "tabriz"] : ["budapest", "sarai", "tabriz", "samarkand", "karakorum", "khanbaliq", "gaegyeong"];
      let from = activePool[Math.floor(this.rand() * activePool.length)];
      let to = activePool[Math.floor(this.rand() * activePool.length)];
      let guard = 0;
      while (to === from && guard < 12) {
        to = activePool[Math.floor(this.rand() * activePool.length)];
        guard++;
      }
      if (to === from) to = "samarkand";
      const template = DISPATCH_TEMPLATES[Math.floor(this.rand() * DISPATCH_TEMPLATES.length)];
      const legs = this.findBestRoute(from, to);
      const totalKm = legs.reduce((acc, l) => acc + l.lengthKm, 0);
      const idealWeeks = totalKm / BASE_SPEED_KM_PER_WEEK;
      const deadlineWeeks = Math.max(4.5, Math.round(idealWeeks * 2.15 * template.urgencyFactor * 10) / 10);
      const historicalWeeks = Math.round(idealWeeks * 5.2 + 6);
      this.dispatches.push({
        id: `disp_${this.nextId++}`,
        title: template.title,
        cargo: template.cargo,
        from,
        to,
        deadlineWeeks,
        remainingWeeks: deadlineWeeks,
        historicalWeeks,
        rewardSilver: template.rewardSilver + Math.round(totalKm * 0.08),
        rewardPrestige: template.rewardPrestige + Math.round(totalKm * 0.15)
      });
      this.emit("stateChanged");
    }
    step(rawDt) {
      if (this.isEffectivelyPaused()) return;
      const dt = Math.min(rawDt, 0.1) * this.speedMultiplier;
      this.elapsedSec += dt;
      const deltaWeeks = dt * WEEKS_PER_REAL_SECOND;
      if (this.goldUnlocked && this.goldSeals < this.maxGoldSeals) {
        const rechargeTime = this.unlockedMountIds.has("fergana_swiftfoot") ? 16 : 22;
        this.goldSealRechargeSec += dt;
        if (this.goldSealRechargeSec >= rechargeTime) {
          this.goldSealRechargeSec = 0;
          this.goldSeals += 1;
          this.emit("stateChanged");
        }
      }
      if (this.blizzard.active) {
        this.blizzard.remainingSec -= dt;
        if (this.blizzard.remainingSec > 2.5) {
          this.blizzard.intensity = Math.min(1, this.blizzard.intensity + dt * 0.9);
        } else {
          this.blizzard.intensity = Math.max(0, this.blizzard.remainingSec / 2.5);
        }
        if (this.blizzard.remainingSec <= 0) {
          this.blizzard.active = false;
          this.blizzard.intensity = 0;
          this.blizzardCooldownSec = 28 + this.rand() * 14;
          this.emit("blizzardEnded");
          this.emit("stateChanged");
        }
      } else if (this.deliveriesCompleted >= 3) {
        this.blizzardCooldownSec -= dt;
        if (this.blizzardCooldownSec <= 0) {
          this.triggerBlizzard();
        }
      }
      if (this.tutorialStep >= 4) {
        this.dispatchCooldownSec -= dt;
        if (this.dispatchCooldownSec <= 0) {
          this.spawnDispatchIfNeeded();
          this.dispatchCooldownSec = this.dispatches.length === 0 ? 2.5 : 8.5;
        }
      }
      if (this.tutorialStep >= 4) {
        for (let i = this.dispatches.length - 1; i >= 0; i--) {
          const d = this.dispatches[i];
          d.remainingWeeks -= deltaWeeks * 0.52;
          if (d.remainingWeeks <= 0) {
            this.dispatches.splice(i, 1);
            this.missedDeliveries += 1;
            this.emit("deliveryMissed", d);
            const origin = this.cityMap.get(d.from);
            this.emit("floatingText", origin.x, origin.y - 22, "Dispatch Expired!", "#ff7676");
            if (this.missedDeliveries >= MAX_MISSED_DELIVERIES && !this.endlessMode) {
              this.screen = "gameover";
            }
            this.emit("stateChanged");
          }
        }
      }
      for (let i = this.riders.length - 1; i >= 0; i--) {
        const rider = this.riders[i];
        rider.elapsedWeeks += deltaWeeks;
        const leg = rider.legs[rider.currentLegIndex];
        if (!leg) {
          this.completeRiderDelivery(i);
          continue;
        }
        const inBlizzard = this.blizzard.active && this.blizzard.region === leg.region && !leg.warmProtected;
        rider.inBlizzard = inBlizzard;
        rider.exhausted = !leg.isOptimalSpacing;
        const legFactor = this.getLegSpeedFactor(leg, inBlizzard) * rider.speedMultiplier;
        const kmAdvanced = BASE_SPEED_KM_PER_WEEK * legFactor * deltaWeeks;
        const progressDelta = kmAdvanced / Math.max(10, leg.lengthKm);
        rider.legProgress += progressDelta;
        const corridor = this.corridorMap.get(leg.corridorId);
        const prevX = rider.x;
        if (rider.legProgress >= 1) {
          rider.currentLegIndex += 1;
          rider.legProgress = 0;
          if (rider.currentLegIndex >= rider.legs.length) {
            const dest = this.cityMap.get(rider.to);
            rider.x = dest.x;
            rider.y = dest.y;
            this.completeRiderDelivery(i);
            continue;
          } else {
            const swapPos = this.evalCorridor(corridor, leg.endT);
            rider.x = swapPos.x;
            rider.y = swapPos.y;
            this.emit("horseSwapped", rider, swapPos.x, swapPos.y);
            if (leg.isOptimalSpacing) {
              this.emit("floatingText", swapPos.x, swapPos.y - 24, "Fresh Mount!", "#9be0a5");
            }
          }
        } else {
          const curT = leg.startT + (leg.endT - leg.startT) * rider.legProgress;
          const pos = this.evalCorridor(corridor, curT);
          rider.x = pos.x;
          rider.y = pos.y;
        }
        if (Math.abs(rider.x - prevX) > 0.15) {
          rider.facingLeft = rider.x < prevX;
        }
      }
    }
    completeRiderDelivery(riderIndex) {
      const rider = this.riders.splice(riderIndex, 1)[0];
      const dest = this.cityMap.get(rider.to);
      const onTime = rider.elapsedWeeks <= rider.deadlineWeeks;
      const speedBonusSilver = onTime ? 15 : 0;
      const totalSilver = rider.rewardSilver + speedBonusSilver;
      const totalPrestige = onTime ? rider.rewardPrestige : Math.round(rider.rewardPrestige * 0.65);
      this.silver += totalSilver;
      this.prestige += totalPrestige;
      this.deliveriesCompleted += 1;
      this.totalDeliveryWeeks += rider.elapsedWeeks;
      this.totalTradeVolume += Math.round(totalSilver * 12);
      this.emit("deliveryCompleted", rider, totalSilver, totalPrestige);
      this.emit(
        "floatingText",
        dest.x,
        dest.y - 30,
        `+${totalSilver} Silver (${rider.elapsedWeeks.toFixed(1)} wks!)`,
        "#f4cd63"
      );
      if (this.tutorialStep === 3) {
        this.tutorialStep = 4;
        this.spawnDispatchIfNeeded(true);
        this.dispatchCooldownSec = 4;
      }
      if (this.deliveriesCompleted >= 2 && !this.goldUnlocked) {
        this.goldUnlocked = true;
        this.goldSeals = this.maxGoldSeals;
        this.triggerEduPopup("gold_paiza");
      }
      for (const breed of MOUNT_BREEDS) {
        if (this.deliveriesCompleted >= breed.unlockDeliveries && !this.unlockedMountIds.has(breed.id)) {
          this.unlockedMountIds.add(breed.id);
          this.emit("mountUnlocked", breed);
          this.triggerEduPopup(`mount_${breed.id}`);
        }
      }
      if (this.deliveriesCompleted === 3 && !this.seenPopups.has("blizzard")) {
        this.blizzardCooldownSec = 6;
      }
      if (this.deliveriesCompleted >= TARGET_DELIVERIES && !this.endlessMode && this.screen === "playing") {
        this.screen = "victory";
      }
      this.emit("stateChanged");
    }
    getSnapshot() {
      const avgDeliveryWeeks = this.deliveriesCompleted > 0 ? Math.round(this.totalDeliveryWeeks / this.deliveriesCompleted * 10) / 10 : null;
      const leadRider = this.riders[0];
      return {
        screen: this.screen,
        score: this.prestige,
        lives: Math.max(0, MAX_MISSED_DELIVERIES - this.missedDeliveries),
        silver: this.silver,
        prestige: this.prestige,
        goldSeals: this.goldSeals,
        maxGoldSeals: this.maxGoldSeals,
        goldUnlocked: this.goldUnlocked,
        deliveriesCompleted: this.deliveriesCompleted,
        targetDeliveries: TARGET_DELIVERIES,
        missedDeliveries: this.missedDeliveries,
        maxMissedDeliveries: MAX_MISSED_DELIVERIES,
        avgDeliveryWeeks,
        networkCoveragePct: this.getNetworkCoveragePct(),
        totalTradeVolume: this.totalTradeVolume,
        stationCount: this.stations.length,
        warmStationCount: this.stations.filter((s) => s.warm).length,
        activeRiderCount: this.riders.length,
        pendingDispatchCount: this.dispatches.length,
        tutorialStep: this.tutorialStep,
        blizzardActive: this.blizzard.active,
        blizzardRegion: this.blizzard.active ? this.blizzard.region : null,
        unlockedMounts: Array.from(this.unlockedMountIds),
        paused: this.isEffectivelyPaused(),
        speedMultiplier: this.speedMultiplier,
        endlessMode: this.endlessMode,
        player: leadRider ? { x: Math.round(leadRider.x), y: Math.round(leadRider.y) } : { x: 1030, y: 370 }
      };
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    audio;
    getScene;
    records;
    selectedStation = null;
    lastDispatchRender = 0;
    // Cached DOM references
    topHud = document.getElementById("top-hud");
    middleRow = document.getElementById("middle-row");
    titleScreen = document.getElementById("title-screen");
    frostOverlay = document.getElementById("frost-overlay");
    blizzardBanner = document.getElementById("blizzard-banner");
    blizzardText = document.getElementById("blizzard-text");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepLabel = document.getElementById("tut-step-label");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    hudSilver = document.getElementById("hud-silver");
    hudGoldSeals = document.getElementById("hud-gold-seals");
    hudAvgWeeks = document.getElementById("hud-avg-weeks");
    hudCoverage = document.getElementById("hud-coverage");
    hudDeliveries = document.getElementById("hud-deliveries");
    hudMissed = document.getElementById("hud-missed");
    activeRidersCount = document.getElementById("active-riders-count");
    dispatchCardsEl = document.getElementById("dispatch-cards");
    mountStripEl = document.getElementById("mount-strip");
    btnStart = document.getElementById("btn-start-game");
    btnSkipTut = document.getElementById("btn-skip-tut");
    btnPlaceMode = document.getElementById("btn-place-mode");
    btnSpeed = document.getElementById("btn-speed");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    stationPopover = document.getElementById("station-popover");
    popoverTitle = document.getElementById("popover-station-name");
    popoverDesc = document.getElementById("popover-station-desc");
    btnUpgradeWarm = document.getElementById("btn-upgrade-warm");
    btnClosePopover = document.getElementById("btn-close-popover");
    eduModal = document.getElementById("edu-modal");
    eduKicker = document.getElementById("edu-kicker");
    eduTitle = document.getElementById("edu-title");
    eduBody = document.getElementById("edu-body");
    eduVocab = document.getElementById("edu-vocab");
    btnEduClose = document.getElementById("btn-edu-close");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryStats = document.getElementById("glossary-stats");
    glossaryList = document.getElementById("glossary-list");
    btnCloseGlossary = document.getElementById("btn-close-glossary");
    btnGlossaryDone = document.getElementById("btn-glossary-done");
    endModal = document.getElementById("end-modal");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endSummary = document.getElementById("end-summary");
    endStats = document.getElementById("end-stats");
    btnEndContinue = document.getElementById("btn-end-continue");
    btnEndRestart = document.getElementById("btn-end-restart");
    constructor(sim, audio, getScene, records) {
      this.sim = sim;
      this.audio = audio;
      this.getScene = getScene;
      this.records = records;
      this.populateGlossaryList();
      this.bindDomEvents();
      this.bindSimEvents();
      this.render();
      window.setInterval(() => {
        if (this.sim.screen === "playing") {
          const now = performance.now();
          if (now - this.lastDispatchRender >= 250) {
            this.renderDispatches();
            this.updateFrostOverlay();
            this.lastDispatchRender = now;
          }
        }
      }, 250);
    }
    populateGlossaryList() {
      this.glossaryList.innerHTML = GLOSSARY_ENTRIES.map(
        (entry) => `
        <div class="glossary-item">
          <div class="glossary-term">${entry.term}</div>
          <div>${entry.definition}</div>
        </div>
      `
      ).join("");
    }
    bindDomEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("paiza_gold", { volume: 0.7 });
        this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 900 });
        this.sim.startNewGame();
        this.render();
      });
      this.btnSkipTut.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.sim.skipTutorial();
      });
      this.btnPlaceMode.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        const scene = this.getScene();
        if (scene) {
          scene.placeMode = !scene.placeMode;
          this.btnPlaceMode.classList.toggle("active", scene.placeMode);
        }
      });
      this.btnSpeed.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.sim.toggleSpeed();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.sim.setPaused(true);
        this.renderGlossaryStats();
        this.glossaryModal.classList.remove("hidden");
      });
      const closeGlossary = () => {
        this.audio.playSfx("ui_click");
        this.glossaryModal.classList.add("hidden");
        this.sim.setPaused(false);
      };
      this.btnCloseGlossary.addEventListener("click", closeGlossary);
      this.btnGlossaryDone.addEventListener("click", closeGlossary);
      this.btnClosePopover.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.selectStation(null);
      });
      this.btnUpgradeWarm.addEventListener("click", () => {
        if (!this.selectedStation) return;
        if (this.sim.upgradeStation(this.selectedStation.id)) {
          this.selectStation(this.selectedStation);
        }
      });
      this.btnEduClose.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.sim.dismissPopup();
      });
      this.btnEndContinue.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.sim.continueEndless();
      });
      this.btnEndRestart.addEventListener("click", () => {
        this.audio.playSfx("paiza_silver");
        this.selectedStation = null;
        this.stationPopover.classList.add("hidden");
        this.sim.startNewGame();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (!this.eduModal.classList.contains("hidden")) {
            this.sim.dismissPopup();
          } else if (!this.glossaryModal.classList.contains("hidden")) {
            this.glossaryModal.classList.add("hidden");
            this.sim.setPaused(false);
          } else {
            this.selectStation(null);
          }
        } else if (e.key === " " && this.sim.screen === "title") {
          e.preventDefault();
          this.btnStart.click();
        }
      });
    }
    bindSimEvents() {
      this.sim.on("stateChanged", () => this.render());
      this.sim.on("stationBuilt", () => this.audio.playSfx("build_station", { volume: 0.75 }));
      this.sim.on("stationUpgraded", () => this.audio.playSfx("upgrade_warm", { volume: 0.8 }));
      this.sim.on("riderDispatched", (rider) => {
        this.audio.playSfx(rider.paiza === "gold" ? "paiza_gold" : "paiza_silver", { volume: 0.75 });
      });
      this.sim.on("horseSwapped", () => {
        this.audio.playSfx("hoof", { volume: 0.45, jitter: 0.08, minGapMs: 320 });
      });
      this.sim.on("deliveryCompleted", () => {
        this.audio.playSfx("deliver", { volume: 0.72 });
      });
      this.sim.on("blizzardStarted", () => {
        this.audio.playSfx("blizzard", { volume: 0.65 });
      });
      this.sim.on("popupTriggered", (popup) => this.showEduPopup(popup));
    }
    selectStation(station) {
      this.selectedStation = station;
      if (!station) {
        this.stationPopover.classList.add("hidden");
        return;
      }
      const corridor = this.sim.corridorMap.get(station.corridorId);
      const inBlizzard = this.sim.blizzard.active && corridor?.region === this.sim.blizzard.region;
      this.popoverTitle.textContent = station.warm ? `Warm Yam Station \u2014 ${corridor?.name ?? "Steppe"}` : `Yam Relay Station \u2014 ${corridor?.name ?? "Steppe"}`;
      if (station.warm) {
        this.popoverDesc.textContent = "Equipped with insulated felt yurts, glowing stove hearths, and winter fodder. Riders swap horses at 100% speed even during blizzards!";
        this.btnUpgradeWarm.textContent = "Warm Hearth Active \u2713";
        this.btnUpgradeWarm.disabled = true;
      } else {
        this.popoverDesc.textContent = inBlizzard ? "\u2744 FROZEN IN BLIZZARD! Riders passing through here are slowed. Build a Warm Hearth & Felt Yurt to melt the frost and restore full speed." : "Fresh relay horses wait here every ~40 km. Upgrade with Warm Hearths & Felt Yurts to protect couriers from sudden steppe blizzards.";
        this.btnUpgradeWarm.textContent = `Upgrade: Warm Hearth & Felt Yurt (${WARM_UPGRADE_COST} Silver)`;
        this.btnUpgradeWarm.disabled = this.sim.silver < WARM_UPGRADE_COST;
      }
      this.stationPopover.classList.remove("hidden");
    }
    showEduPopup(popup) {
      this.eduKicker.textContent = popup.kicker;
      this.eduTitle.textContent = popup.title;
      this.eduBody.textContent = popup.body;
      this.eduVocab.innerHTML = `<strong>Key Term \u2014 ${popup.vocabTerm}:</strong> ${popup.vocabDef}`;
      this.eduModal.classList.remove("hidden");
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Muted" : "Sound On";
    }
    updateFrostOverlay() {
      const active = this.sim.blizzard.active && this.sim.screen === "playing";
      this.frostOverlay.classList.toggle("active", active);
      this.blizzardBanner.classList.toggle("hidden", !active);
      if (active) {
        this.blizzardText.textContent = `Blizzard in ${this.sim.blizzard.regionLabel} (${Math.ceil(
          this.sim.blizzard.remainingSec
        )}s) \u2014 Tap stations for Warm Hearths!`;
      }
    }
    render() {
      const snap = this.sim.getSnapshot();
      const playing = snap.screen === "playing";
      this.titleScreen.classList.toggle("hidden", snap.screen !== "title");
      this.topHud.classList.toggle("hidden", !playing);
      this.middleRow.classList.toggle("hidden", !playing);
      this.eduModal.classList.toggle("hidden", this.sim.activePopup === null);
      this.hudSilver.textContent = `${snap.silver}`;
      this.hudGoldSeals.textContent = snap.goldUnlocked ? `${snap.goldSeals}/${snap.maxGoldSeals}` : "Locked";
      this.hudAvgWeeks.textContent = snap.avgDeliveryWeeks !== null ? `${snap.avgDeliveryWeeks.toFixed(1)} wks` : "-- wks";
      this.hudCoverage.textContent = `${snap.networkCoveragePct}%`;
      this.hudDeliveries.textContent = snap.endlessMode ? `${snap.deliveriesCompleted} \u2605` : `${snap.deliveriesCompleted} / ${snap.targetDeliveries}`;
      this.hudMissed.textContent = `${snap.missedDeliveries} / ${snap.maxMissedDeliveries}`;
      this.activeRidersCount.textContent = `${snap.activeRiderCount} ${snap.activeRiderCount === 1 ? "rider" : "riders"} active`;
      this.btnSpeed.textContent = `${snap.speedMultiplier}\xD7`;
      this.btnSpeed.classList.toggle("active", snap.speedMultiplier > 1);
      this.updateMuteLabel();
      const placeLabel = document.getElementById("place-btn-label");
      if (placeLabel) {
        placeLabel.textContent = `Place Yam (${STATION_COST} Silver)`;
      }
      const showTut = playing && snap.tutorialStep >= 1 && snap.tutorialStep <= 3;
      this.tutorialBanner.classList.toggle("hidden", !showTut);
      if (showTut) {
        this.tutStepLabel.textContent = `TUTORIAL STEP ${snap.tutorialStep} OF 3`;
        if (snap.tutorialStep === 1) {
          this.tutTitle.textContent = "Build a Yam Relay Station (~40 km Spacing)";
          this.tutBody.textContent = "Click or tap the pulsing gold circle between Karakorum and Samarkand so riders have fresh horses every ~40 km.";
        } else if (snap.tutorialStep === 2) {
          this.tutTitle.textContent = "Issue a Silver Paiza Passport";
          this.tutBody.textContent = 'Click "Silver Paiza" on the Imperial Dispatch Board to authorize safe passage and launch your first courier!';
        } else {
          this.tutTitle.textContent = "Watch the Relay Fly!";
          this.tutBody.textContent = "Your courier swaps to fresh horses at each Yam station, shrinking an 18-week caravan trip into just a few weeks.";
        }
      }
      this.updateFrostOverlay();
      this.renderMounts();
      this.renderDispatches();
      if (this.selectedStation) {
        const stillExists = this.sim.stations.find((s) => s.id === this.selectedStation.id);
        if (stillExists) {
          this.selectStation(stillExists);
        } else {
          this.selectStation(null);
        }
      }
      const isEnd = snap.screen === "victory" || snap.screen === "gameover";
      this.endModal.classList.toggle("hidden", !isEnd);
      if (isEnd) {
        const won = snap.screen === "victory";
        this.endKicker.textContent = won ? "PAX MONGOLICA MASTERED" : "TENURE CONCLUDED";
        this.endTitle.textContent = won ? "Grand Superintendent of the Yam!" : "Relay Network Strained";
        this.endSummary.textContent = won ? "Your 40 km Yam relay network connected Korea to Hungary in record weeks, uniting Eurasian trade, diplomacy, and craft exchange!" : "Too many urgent dispatches missed their deadlines. Space Yam stations closer to 40 km and upgrade Warm Hearths before blizzards strike!";
        this.btnEndContinue.classList.toggle("hidden", !won);
        this.endStats.innerHTML = `
        <div class="stat-tile"><div class="st-label">Avg Delivery</div><div class="st-val">${snap.avgDeliveryWeeks !== null ? `${snap.avgDeliveryWeeks.toFixed(1)} wks` : "--"}</div></div>
        <div class="stat-tile"><div class="st-label">Network Coverage</div><div class="st-val">${snap.networkCoveragePct}%</div></div>
        <div class="stat-tile"><div class="st-label">Relays Completed</div><div class="st-val">${snap.deliveriesCompleted}</div></div>
        <div class="stat-tile"><div class="st-label">Prestige Score</div><div class="st-val">${snap.prestige}</div></div>
      `;
      }
    }
    renderMounts() {
      this.mountStripEl.innerHTML = MOUNT_BREEDS.map((breed) => {
        const unlocked = this.sim.unlockedMountIds.has(breed.id);
        return `<div class="mount-chip ${unlocked ? "" : "locked"}" title="${breed.description}">
        <span>${unlocked ? "\u{1F40E}" : "\u{1F512}"}</span>
        <span>${breed.name}${unlocked ? ` (${breed.bonusLabel})` : ` (${breed.unlockDeliveries} relays)`}</span>
      </div>`;
      }).join("");
    }
    renderDispatches() {
      if (this.sim.dispatches.length === 0) {
        this.dispatchCardsEl.innerHTML = `
        <div class="dispatch-card" style="opacity:0.86;">
          <div class="dispatch-route">Awaiting Next Dispatch...</div>
          <div class="dispatch-type">Use this moment to space Yam stations every ~40 km or add Warm Hearths.</div>
        </div>
      `;
        return;
      }
      const goldUnlocked = this.sim.goldUnlocked;
      const canGold = goldUnlocked && (this.sim.goldSeals > 0 || this.sim.silver >= 20);
      this.dispatchCardsEl.innerHTML = this.sim.dispatches.map((d) => {
        const fromCity = this.sim.cityMap.get(d.from)?.name ?? d.from;
        const toCity = this.sim.cityMap.get(d.to)?.name ?? d.to;
        const pct = Math.max(0, Math.min(100, d.remainingWeeks / d.deadlineWeeks * 100));
        const barClass = pct < 30 ? "crit" : pct < 55 ? "warn" : "";
        const goldLabel = !goldUnlocked ? "Gold (2 Relays)" : this.sim.goldSeals > 0 ? "Gold Paiza" : "Gold (20)";
        return `
          <div class="dispatch-card ${pct < 30 ? "urgent" : ""}">
            <div class="dispatch-top">
              <div>
                <div class="dispatch-route">${fromCity} \u2192 ${toCity}</div>
                <div class="dispatch-type">${d.title} \u2022 ${d.cargo}</div>
              </div>
            </div>
            <div class="dispatch-meta">
              <span>Due: <strong>${d.remainingWeeks.toFixed(1)} wks</strong> (Old: ${d.historicalWeeks} wks)</span>
              <span><strong>+${d.rewardSilver}</strong> Silver</span>
            </div>
            <div class="deadline-bar">
              <div class="deadline-fill ${barClass}" style="width:${pct}%"></div>
            </div>
            <div class="paiza-actions">
              <button class="paiza-btn silver" data-dispatch="${d.id}" data-tier="silver">
                <img src="assets/sprites/paiza_silver.png" alt="Silver Paiza" />
                <span>Silver Paiza</span>
              </button>
              <button class="paiza-btn gold" data-dispatch="${d.id}" data-tier="gold" ${canGold ? "" : "disabled"}>
                <img src="assets/sprites/paiza_gold.png" alt="Gold Paiza" />
                <span>${goldLabel}</span>
              </button>
            </div>
          </div>
        `;
      }).join("");
      this.dispatchCardsEl.querySelectorAll(".paiza-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const dispId = btn.dataset.dispatch;
          const tier = btn.dataset.tier;
          if (dispId && tier) {
            this.sim.issueDispatch(dispId, tier);
          }
        });
      });
    }
    renderGlossaryStats() {
      const snap = this.sim.getSnapshot();
      const bestWks = this.records.bestAvgWeeks !== null ? `${this.records.bestAvgWeeks.toFixed(1)} wks` : "--";
      this.glossaryStats.innerHTML = `
      <div class="stat-tile"><div class="st-label">Network Coverage</div><div class="st-val">${snap.networkCoveragePct}%</div></div>
      <div class="stat-tile"><div class="st-label">Trade Volume</div><div class="st-val">${snap.totalTradeVolume.toLocaleString()}</div></div>
      <div class="stat-tile"><div class="st-label">Best Avg Speed</div><div class="st-val">${bestWks}</div></div>
      <div class="stat-tile"><div class="st-label">High Prestige</div><div class="st-val">${Math.max(
        this.records.highScore,
        snap.prestige
      )}</div></div>
    `;
    }
  };

  // src/main.ts
  var RECORDS_KEY = "pax_mongolica_records";
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestAvgWeeks: null,
    totalDeliveries: 0
  };
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const rawRecords = await loadState(RECORDS_KEY, DEFAULT_RECORDS);
    const records = {
      highScore: Number.isFinite(rawRecords?.highScore) ? rawRecords.highScore : 0,
      bestAvgWeeks: typeof rawRecords?.bestAvgWeeks === "number" && Number.isFinite(rawRecords.bestAvgWeeks) ? rawRecords.bestAvgWeeks : null,
      totalDeliveries: Number.isFinite(rawRecords?.totalDeliveries) ? rawRecords.totalDeliveries : 0
    };
    const audio = createAudio({
      bgmVolume: 0.35,
      sfxVolume: 0.85,
      muteStorageKey: "golden_paiza_muted"
    });
    void audio.load({
      bgm: "assets/audio/steppe_bgm.mp3",
      ui_click: "assets/audio/ui_click.wav",
      build_station: "assets/audio/build_station.wav",
      upgrade_warm: "assets/audio/upgrade_warm.wav",
      paiza_silver: "assets/audio/paiza_silver.wav",
      paiza_gold: "assets/audio/paiza_gold.wav",
      hoof: "assets/audio/hoof.wav",
      deliver: "assets/audio/deliver.wav",
      blizzard: "assets/audio/blizzard.wav"
    });
    const sim = new GameSimulation();
    const mapScene = new MapScene();
    let hud;
    mapScene.bindSimulation(sim, (station) => {
      hud.selectStation(station);
    });
    hud = new HudController(sim, audio, () => mapScene, records);
    const syncRecords = () => {
      const snap = sim.getSnapshot();
      records.highScore = Math.max(records.highScore, snap.prestige);
      if (snap.avgDeliveryWeeks !== null) {
        records.bestAvgWeeks = records.bestAvgWeeks === null ? snap.avgDeliveryWeeks : Math.min(records.bestAvgWeeks, snap.avgDeliveryWeeks);
      }
      return { ...records };
    };
    sim.on("deliveryCompleted", () => {
      records.totalDeliveries += 1;
      void saveState(RECORDS_KEY, syncRecords());
    });
    registerAutoSave(() => ({ [RECORDS_KEY]: syncRecords() }), { intervalMs: 12e3 });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#24333b",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [mapScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const stepDt = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 1e-4) {
          const chunk = Math.min(stepDt, remaining);
          sim.step(chunk);
          remaining -= chunk;
        }
        hud.render();
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      startGame() {
        sim.startNewGame();
        hud.render();
      },
      placeStation(corridorId, t) {
        const ok = sim.placeStation(corridorId, t);
        hud.render();
        return ok;
      },
      upgradeStation(stationId) {
        const ok = sim.upgradeStation(stationId);
        hud.render();
        return ok;
      },
      issueDispatch(dispatchId, paiza) {
        const ok = sim.issueDispatch(dispatchId, paiza);
        hud.render();
        return ok;
      },
      dismissPopup() {
        sim.dismissPopup();
        hud.render();
      },
      skipTutorial() {
        sim.skipTutorial();
        hud.render();
      },
      triggerBlizzard(region) {
        sim.triggerBlizzard(region);
        hud.render();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWFJQlYyUi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9NYXBTY2VuZS50cyIsICIuLi9zcmMvZGF0YS93b3JsZERhdGEudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTWFwU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NYXBTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgTGlmZXRpbWVSZWNvcmRzLCBQYWl6YVRpZXIsIFJlZ2lvbklkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuY29uc3QgUkVDT1JEU19LRVkgPSAncGF4X21vbmdvbGljYV9yZWNvcmRzJztcbmNvbnN0IERFRkFVTFRfUkVDT1JEUzogTGlmZXRpbWVSZWNvcmRzID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RBdmdXZWVrczogbnVsbCxcbiAgdG90YWxEZWxpdmVyaWVzOiAwLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgdHlwb2dyYXBoeSBiZWZvcmUgZHJhd2luZyBQaGFzZXIgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgLy8gTG9hZCBwZXJzaXN0ZW50IGxpZmV0aW1lIHJlY29yZHMgdmlhIFBpbGxvd2ZvcnQgc3RvcmFnZVxuICBjb25zdCByYXdSZWNvcmRzID0gYXdhaXQgbG9hZFN0YXRlPExpZmV0aW1lUmVjb3Jkcz4oUkVDT1JEU19LRVksIERFRkFVTFRfUkVDT1JEUyk7XG4gIGNvbnN0IHJlY29yZHM6IExpZmV0aW1lUmVjb3JkcyA9IHtcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXdSZWNvcmRzPy5oaWdoU2NvcmUpID8gcmF3UmVjb3Jkcy5oaWdoU2NvcmUgOiAwLFxuICAgIGJlc3RBdmdXZWVrczpcbiAgICAgIHR5cGVvZiByYXdSZWNvcmRzPy5iZXN0QXZnV2Vla3MgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyYXdSZWNvcmRzLmJlc3RBdmdXZWVrcylcbiAgICAgICAgPyByYXdSZWNvcmRzLmJlc3RBdmdXZWVrc1xuICAgICAgICA6IG51bGwsXG4gICAgdG90YWxEZWxpdmVyaWVzOiBOdW1iZXIuaXNGaW5pdGUocmF3UmVjb3Jkcz8udG90YWxEZWxpdmVyaWVzKSA/IHJhd1JlY29yZHMudG90YWxEZWxpdmVyaWVzIDogMCxcbiAgfTtcblxuICAvLyBQcmUtbG9hZCBXZWJLaXQgYXVkaW8gKEJHTSArIDggbGF5ZXJlZCBTRlgpXG4gIGNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4zNSxcbiAgICBzZnhWb2x1bWU6IDAuODUsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdnb2xkZW5fcGFpemFfbXV0ZWQnLFxuICB9KTtcbiAgdm9pZCBhdWRpby5sb2FkKHtcbiAgICBiZ206ICdhc3NldHMvYXVkaW8vc3RlcHBlX2JnbS5tcDMnLFxuICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgYnVpbGRfc3RhdGlvbjogJ2Fzc2V0cy9hdWRpby9idWlsZF9zdGF0aW9uLndhdicsXG4gICAgdXBncmFkZV93YXJtOiAnYXNzZXRzL2F1ZGlvL3VwZ3JhZGVfd2FybS53YXYnLFxuICAgIHBhaXphX3NpbHZlcjogJ2Fzc2V0cy9hdWRpby9wYWl6YV9zaWx2ZXIud2F2JyxcbiAgICBwYWl6YV9nb2xkOiAnYXNzZXRzL2F1ZGlvL3BhaXphX2dvbGQud2F2JyxcbiAgICBob29mOiAnYXNzZXRzL2F1ZGlvL2hvb2Yud2F2JyxcbiAgICBkZWxpdmVyOiAnYXNzZXRzL2F1ZGlvL2RlbGl2ZXIud2F2JyxcbiAgICBibGl6emFyZDogJ2Fzc2V0cy9hdWRpby9ibGl6emFyZC53YXYnLFxuICB9KTtcblxuICBjb25zdCBzaW0gPSBuZXcgR2FtZVNpbXVsYXRpb24oKTtcbiAgY29uc3QgbWFwU2NlbmUgPSBuZXcgTWFwU2NlbmUoKTtcbiAgbGV0IGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG5cbiAgbWFwU2NlbmUuYmluZFNpbXVsYXRpb24oc2ltLCAoc3RhdGlvbikgPT4ge1xuICAgIGh1ZC5zZWxlY3RTdGF0aW9uKHN0YXRpb24pO1xuICB9KTtcblxuICBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIGF1ZGlvLCAoKSA9PiBtYXBTY2VuZSwgcmVjb3Jkcyk7XG5cbiAgLy8gUGVyc2lzdCBsaWZldGltZSBtaWxlc3RvbmVzIG9uIGRlbGl2ZXJ5IGNvbXBsZXRpb24gJiBhdXRvLXNhdmVcbiAgY29uc3Qgc3luY1JlY29yZHMgPSAoKTogTGlmZXRpbWVSZWNvcmRzID0+IHtcbiAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgcmVjb3Jkcy5oaWdoU2NvcmUgPSBNYXRoLm1heChyZWNvcmRzLmhpZ2hTY29yZSwgc25hcC5wcmVzdGlnZSk7XG4gICAgaWYgKHNuYXAuYXZnRGVsaXZlcnlXZWVrcyAhPT0gbnVsbCkge1xuICAgICAgcmVjb3Jkcy5iZXN0QXZnV2Vla3MgPVxuICAgICAgICByZWNvcmRzLmJlc3RBdmdXZWVrcyA9PT0gbnVsbFxuICAgICAgICAgID8gc25hcC5hdmdEZWxpdmVyeVdlZWtzXG4gICAgICAgICAgOiBNYXRoLm1pbihyZWNvcmRzLmJlc3RBdmdXZWVrcywgc25hcC5hdmdEZWxpdmVyeVdlZWtzKTtcbiAgICB9XG4gICAgcmV0dXJuIHsgLi4ucmVjb3JkcyB9O1xuICB9O1xuXG4gIHNpbS5vbignZGVsaXZlcnlDb21wbGV0ZWQnLCAoKSA9PiB7XG4gICAgcmVjb3Jkcy50b3RhbERlbGl2ZXJpZXMgKz0gMTtcbiAgICB2b2lkIHNhdmVTdGF0ZShSRUNPUkRTX0tFWSwgc3luY1JlY29yZHMoKSk7XG4gIH0pO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1JFQ09SRFNfS0VZXTogc3luY1JlY29yZHMoKSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcblxuICAvLyBMYXVuY2ggUGhhc2VyIDQgd2l0aCB0cmlsaW5lYXIgbWlwbWFwcyAmIHJlc3BvbnNpdmUgUkVTSVpFIHNjYWxpbmdcbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyNDMzM2InLFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgc2NlbmU6IFttYXBTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBEdCA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgICAgY29uc3QgY2h1bmsgPSBNYXRoLm1pbihzdGVwRHQsIHJlbWFpbmluZyk7XG4gICAgICAgIHNpbS5zdGVwKGNodW5rKTtcbiAgICAgICAgcmVtYWluaW5nIC09IGNodW5rO1xuICAgICAgfVxuICAgICAgaHVkLnJlbmRlcigpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzaW0uc3RhcnROZXdHYW1lKCk7XG4gICAgICBodWQucmVuZGVyKCk7XG4gICAgfSxcbiAgICBwbGFjZVN0YXRpb24oY29ycmlkb3JJZDogc3RyaW5nLCB0OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLnBsYWNlU3RhdGlvbihjb3JyaWRvcklkLCB0KTtcbiAgICAgIGh1ZC5yZW5kZXIoKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICAgIHVwZ3JhZGVTdGF0aW9uKHN0YXRpb25JZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgICBjb25zdCBvayA9IHNpbS51cGdyYWRlU3RhdGlvbihzdGF0aW9uSWQpO1xuICAgICAgaHVkLnJlbmRlcigpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgaXNzdWVEaXNwYXRjaChkaXNwYXRjaElkOiBzdHJpbmcsIHBhaXphOiBQYWl6YVRpZXIpOiBib29sZWFuIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLmlzc3VlRGlzcGF0Y2goZGlzcGF0Y2hJZCwgcGFpemEpO1xuICAgICAgaHVkLnJlbmRlcigpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgZGlzbWlzc1BvcHVwKCkge1xuICAgICAgc2ltLmRpc21pc3NQb3B1cCgpO1xuICAgICAgaHVkLnJlbmRlcigpO1xuICAgIH0sXG4gICAgc2tpcFR1dG9yaWFsKCkge1xuICAgICAgc2ltLnNraXBUdXRvcmlhbCgpO1xuICAgICAgaHVkLnJlbmRlcigpO1xuICAgIH0sXG4gICAgdHJpZ2dlckJsaXp6YXJkKHJlZ2lvbj86IFJlZ2lvbklkKSB7XG4gICAgICBzaW0udHJpZ2dlckJsaXp6YXJkKHJlZ2lvbik7XG4gICAgICBodWQucmVuZGVyKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIENJVElFUyxcbiAgQ09SUklET1JTLFxuICBTVEFUSU9OX0NPU1QsXG4gIFdPUkxEX0hFSUdIVCxcbiAgV09STERfV0lEVEgsXG59IGZyb20gJy4uL2RhdGEvd29ybGREYXRhJztcbmltcG9ydCB7IENvcnJpZG9yUHJvamVjdGlvbiwgR2FtZVNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW0vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBBY3RpdmVSaWRlciwgUmVnaW9uSWQsIFlhbVN0YXRpb24gfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTdGF0aW9uVmlzdWFsIHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZ2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgZnJvc3RSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBiYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBSaWRlclZpc3VhbCB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGF1cmE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHN0YXR1c1RhZzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBTbm93Rmxha2Uge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTWFwU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IEdhbWVTaW11bGF0aW9uO1xuICBwcml2YXRlIG9uU3RhdGlvblNlbGVjdGVkPzogKHN0YXRpb246IFlhbVN0YXRpb24gfCBudWxsKSA9PiB2b2lkO1xuICBwdWJsaWMgcGxhY2VNb2RlID0gdHJ1ZTtcblxuICBwcml2YXRlIG1hcEltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNvcnJpZG9yR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGd1aWRlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByZXZpZXdHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc25vd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHByZXZpZXdHaG9zdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcmV2aWV3TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjdXJyZW50UHJvamVjdGlvbjogQ29ycmlkb3JQcm9qZWN0aW9uIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBzdGF0aW9uVmlzdWFscyA9IG5ldyBNYXA8c3RyaW5nLCBTdGF0aW9uVmlzdWFsPigpO1xuICBwcml2YXRlIHJpZGVyVmlzdWFscyA9IG5ldyBNYXA8c3RyaW5nLCBSaWRlclZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBjaXR5UHVsc2VSaW5ncyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuQXJjPigpO1xuICBwcml2YXRlIHNub3dmbGFrZXM6IFNub3dGbGFrZVtdID0gW107XG5cbiAgcHJpdmF0ZSBwdWxzZVRpbWUgPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFNjcm9sbFggPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0U2Nyb2xsWSA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZT86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZFNpbUhhbmRsZXJzOiBBcnJheTwoKSA9PiB2b2lkPiA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFwU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRTaW11bGF0aW9uKFxuICAgIHNpbTogR2FtZVNpbXVsYXRpb24sXG4gICAgb25TdGF0aW9uU2VsZWN0ZWQ6IChzdGF0aW9uOiBZYW1TdGF0aW9uIHwgbnVsbCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLm9uU3RhdGlvblNlbGVjdGVkID0gb25TdGF0aW9uU2VsZWN0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2V1cmFzaWFfbWFwJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ldXJhc2lhX3N0ZXBwZV9tYXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd5YW1fc3RhdGlvbicsICdhc3NldHMvc3ByaXRlcy95YW1fc3RhdGlvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3lhbV9yaWRlcicsICdhc3NldHMvc3ByaXRlcy95YW1fcmlkZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYWl6YV9zaWx2ZXInLCAnYXNzZXRzL3Nwcml0ZXMvcGFpemFfc2lsdmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGFpemFfZ29sZCcsICdhc3NldHMvc3ByaXRlcy9wYWl6YV9nb2xkLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRpb25WaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5yaWRlclZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmNpdHlQdWxzZVJpbmdzLmNsZWFyKCk7XG4gICAgdGhpcy5zbm93Zmxha2VzID0gW107XG4gICAgdGhpcy5wdWxzZVRpbWUgPSAwO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gMDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSAwO1xuICAgIHRoaXMuY2FtU3RhcnRTY3JvbGxYID0gMDtcbiAgICB0aGlzLmNhbVN0YXJ0U2Nyb2xsWSA9IDA7XG5cbiAgICAvLyAxLiBTd2VlcGluZyBFdXJhc2lhIFN0ZXBwZS1Ib3Jpem9uIE1hcFxuICAgIHRoaXMubWFwSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZShXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAvIDIsICdldXJhc2lhX21hcCcpO1xuICAgIHRoaXMubWFwSW1hZ2Uuc2V0RGlzcGxheVNpemUoV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG4gICAgdGhpcy5tYXBJbWFnZS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFZlY3RvciBDb3JyaWRvcnMgJiBTcGFjaW5nIEd1aWRlc1xuICAgIHRoaXMuY29ycmlkb3JHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmd1aWRlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5wcmV2aWV3R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzNSk7XG5cbiAgICAvLyAzLiBDaXR5IE1hcmtlcnMgJiBOYW1lcGxhdGVzXG4gICAgdGhpcy5jcmVhdGVDaXR5TWFya2VycygpO1xuXG4gICAgLy8gNC4gUGxhY2VtZW50IEdob3N0ICYgRGlzdGFuY2UgUmVhZG91dFxuICAgIHRoaXMucHJldmlld0dob3N0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3lhbV9zdGF0aW9uJylcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSg0NCwgNDQpXG4gICAgICAuc2V0QWxwaGEoMC43NSlcbiAgICAgIC5zZXREZXB0aCgzNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMucHJldmlld0xhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNmZmY5ZWInLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzIzMWMxNScsXG4gICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMzgpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyA1LiBCbGl6emFyZCBTbm93IExheWVyXG4gICAgdGhpcy5zbm93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0NSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5NTsgaSsrKSB7XG4gICAgICB0aGlzLnNub3dmbGFrZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiBXT1JMRF9XSURUSCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIFdPUkxEX0hFSUdIVCxcbiAgICAgICAgdng6IC03MCAtIE1hdGgucmFuZG9tKCkgKiA4NSxcbiAgICAgICAgdnk6IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDY1LFxuICAgICAgICByOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi44LFxuICAgICAgICBhbHBoYTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNi4gQ2FtZXJhIEZyYW1pbmcgJiBSZXNwb25zaXZlIFJlc2l6ZVxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzI0MzMzYicpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJvdW5kcygtMTQwLCAtMTQwLCBXT1JMRF9XSURUSCArIDI4MCwgV09STERfSEVJR0hUICsgMjgwKTtcbiAgICB0aGlzLmFwcGx5Q2FtZXJhTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMuYm91bmRSZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5jYW1lcmFzPy5tYWluKSByZXR1cm47XG4gICAgICB0aGlzLmFwcGx5Q2FtZXJhTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG5cbiAgICAvLyA3LiBQb2ludGVyIElucHV0IChQbGFjZW1lbnQsIFN0YXRpb24gU2VsZWN0aW9uLCBQYW4gJiBab29tKVxuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuXG4gICAgLy8gOC4gQmluZCBTaW11bGF0aW9uIEV2ZW50c1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuXG4gICAgLy8gSW5pdGlhbCBzeW5jXG4gICAgdGhpcy5zeW5jQWxsU3RhdGlvbnMoKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemUpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBvZmYgb2YgdGhpcy5ib3VuZFNpbUhhbmRsZXJzKSBvZmYoKTtcbiAgICAgIHRoaXMuYm91bmRTaW1IYW5kbGVycyA9IFtdO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUNhbWVyYUxheW91dCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY2FtLnNldFZpZXdwb3J0KDAsIDAsIHZpZXdXLCB2aWV3SCk7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHZpZXdIID4gdmlld1c7XG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIFBvcnRyYWl0IHBob25lczogY29tZm9ydGFibGUgcmVhZGFibGUgem9vbSBjZW50ZXJlZCBvbiB0aGUgaGVhcnQgb2YgRXVyYXNpYTsgZHJhZyB0byBwYW5cbiAgICAgIGNvbnN0IHpvb20gPSBNYXRoLm1heCgwLjYyLCBNYXRoLm1pbigwLjk1LCB2aWV3SCAvIChXT1JMRF9IRUlHSFQgKiAxLjE1KSkpO1xuICAgICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgICBjYW0uY2VudGVyT24oV09STERfV0lEVEggKiAwLjU0LCBXT1JMRF9IRUlHSFQgKiAwLjU0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTGFuZHNjYXBlIC8gZGVza3RvcDogY292ZXIgdmlld3BvcnQgZWRnZS10by1lZGdlIHNvIG5vIGRhcmsgbWFyZ2lucyBhcHBlYXJcbiAgICAgIGNvbnN0IGNvdmVyWm9vbSA9IE1hdGgubWF4KHZpZXdXIC8gV09STERfV0lEVEgsIHZpZXdIIC8gV09STERfSEVJR0hUKTtcbiAgICAgIGNhbS5zZXRab29tKE1hdGgubWF4KDAuNTUsIE1hdGgubWluKDEuNCwgY292ZXJab29tKSkpO1xuICAgICAgY2FtLmNlbnRlck9uKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDaXR5TWFya2VycygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNpdHkgb2YgQ0lUSUVTKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IHRoaXMuYWRkLmNpcmNsZShjaXR5LngsIGNpdHkueSwgMTgsIDB4ZjRjZDYzLCAwLjI1KVxuICAgICAgICAuc2V0RGVwdGgoMTQpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuY2l0eVB1bHNlUmluZ3Muc2V0KGNpdHkuaWQsIHB1bHNlKTtcblxuICAgICAgLy8gT3V0ZXIgYnJhc3MgcmluZyArIGl2b3J5IGh1YiBkb3RcbiAgICAgIHRoaXMuYWRkLmNpcmNsZShjaXR5LngsIGNpdHkueSwgMTIsIDB4MjMxYzE1LCAwLjkyKS5zZXREZXB0aCgxNSk7XG4gICAgICB0aGlzLmFkZC5jaXJjbGUoY2l0eS54LCBjaXR5LnksIDguNSwgMHhmNGNkNjMsIDEpLnNldERlcHRoKDE2KTtcbiAgICAgIHRoaXMuYWRkLmNpcmNsZShjaXR5LngsIGNpdHkueSwgNCwgMHg5ZTJhMmIsIDEpLnNldERlcHRoKDE3KTtcblxuICAgICAgLy8gQ3Jpc3AgY2l0eSBuYW1lcGxhdGVcbiAgICAgIGNvbnN0IGxhYmVsWSA9IGNpdHkueSArIDE2O1xuICAgICAgY29uc3QgcGxhdGUgPSB0aGlzLmFkZC50ZXh0KGNpdHkueCwgbGFiZWxZLCBjaXR5Lm5hbWUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsQm9sZCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY4ZTgnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI4LCAyMSwgMTUsIDAuODYpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA3LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgICAgLnNldERlcHRoKDE4KTtcbiAgICAgIHBsYXRlLnNldFNoYWRvdygwLCAxLCAnIzAwMDAwMCcsIDIpO1xuXG4gICAgICB0aGlzLmFkZC50ZXh0KGNpdHkueCwgbGFiZWxZICsgMjEsIGNpdHkuc3VidGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZTVkNGIxJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyOCwgMjEsIDE1LCAwLjcyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMSB9LFxuICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCgxOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nICYmIHBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5kcmFnU3RhcnRYO1xuICAgICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICAgICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgICAgICAgY2FtLnNjcm9sbFggPSB0aGlzLmNhbVN0YXJ0U2Nyb2xsWCAtIGR4IC8gY2FtLnpvb207XG4gICAgICAgICAgY2FtLnNjcm9sbFkgPSB0aGlzLmNhbVN0YXJ0U2Nyb2xsWSAtIGR5IC8gY2FtLnpvb207XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0uYWN0aXZlUG9wdXApIHtcbiAgICAgICAgdGhpcy5oaWRlUHJldmlldygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnBsYWNlTW9kZSkge1xuICAgICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgIGNvbnN0IHByb2ogPSB0aGlzLnNpbS5wcm9qZWN0UG9pbnRUb0NvcnJpZG9yKHdvcmxkUHQueCwgd29ybGRQdC55LCA0Nik7XG4gICAgICAgIHRoaXMudXBkYXRlUGxhY2VtZW50UHJldmlldyhwcm9qKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaGlkZVByZXZpZXcoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgIHRoaXMuY2FtU3RhcnRTY3JvbGxYID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWDtcbiAgICAgIHRoaXMuY2FtU3RhcnRTY3JvbGxZID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgY29uc3Qgd2FzRHJhZyA9IHRoaXMuZHJhZ01vdmVkO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgaWYgKHdhc0RyYWcpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5hY3RpdmVQb3B1cCkgcmV0dXJuO1xuXG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG5cbiAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHBsYXllciB0YXBwZWQvY2xpY2tlZCBhbiBleGlzdGluZyBZYW0gc3RhdGlvblxuICAgICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnNpbS5zdGF0aW9ucykge1xuICAgICAgICBpZiAoTWF0aC5oeXBvdCh3b3JsZFB0LnggLSBzdC54LCB3b3JsZFB0LnkgLSBzdC55KSA8PSAyOCkge1xuICAgICAgICAgIHRoaXMub25TdGF0aW9uU2VsZWN0ZWQ/LihzdCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSB0cnkgcGxhY2luZyBhIFlhbSBzdGF0aW9uIGFsb25nIGEgY29ycmlkb3JcbiAgICAgIGlmICh0aGlzLnBsYWNlTW9kZSkge1xuICAgICAgICBjb25zdCBwcm9qID0gdGhpcy5zaW0ucHJvamVjdFBvaW50VG9Db3JyaWRvcih3b3JsZFB0LngsIHdvcmxkUHQueSwgNTApO1xuICAgICAgICBpZiAocHJvaiAmJiAhcHJvai50b29DbG9zZSkge1xuICAgICAgICAgIGlmICh0aGlzLnNpbS5zaWx2ZXIgPCBTVEFUSU9OX0NPU1QpIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocHJvai54LCBwcm9qLnkgLSAyMCwgYE5lZWQgJHtTVEFUSU9OX0NPU1R9IFNpbHZlcmAsICcjZmY5NDk0Jyk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuc2ltLnBsYWNlU3RhdGlvbihwcm9qLmNvcnJpZG9yLmlkLCBwcm9qLnQpO1xuICAgICAgICAgICAgdGhpcy5oaWRlUHJldmlldygpO1xuICAgICAgICAgICAgdGhpcy5vblN0YXRpb25TZWxlY3RlZD8uKG51bGwpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLm9uU3RhdGlvblNlbGVjdGVkPy4obnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMub25TdGF0aW9uU2VsZWN0ZWQ/LihudWxsKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNtb290aCBtb3VzZS13aGVlbCB6b29tXG4gICAgdGhpcy5pbnB1dC5vbignd2hlZWwnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfZ29zOiB1bmtub3duLCBfZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgICBjb25zdCBuZXh0Wm9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKGNhbS56b29tIC0gZHkgKiAwLjAwMDgsIDAuNDUsIDEuNTUpO1xuICAgICAgY2FtLnNldFpvb20obmV4dFpvb20pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG9uQnVpbHQgPSAoc3Q6IFlhbVN0YXRpb24pID0+IHRoaXMuYWRkU3RhdGlvblZpc3VhbChzdCk7XG4gICAgY29uc3Qgb25VcGdyYWRlZCA9IChzdDogWWFtU3RhdGlvbikgPT4gdGhpcy51cGRhdGVTdGF0aW9uVmlzdWFsKHN0KTtcbiAgICBjb25zdCBvblN0YXRlID0gKCkgPT4gdGhpcy5zeW5jQWxsU3RhdGlvbnMoKTtcbiAgICBjb25zdCBvbkZsb2F0ID0gKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpID0+XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHgsIHksIHRleHQsIGNvbG9yKTtcbiAgICBjb25zdCBvblN3YXAgPSAoX3JpZGVyOiBBY3RpdmVSaWRlciwgeDogbnVtYmVyLCB5OiBudW1iZXIpID0+IHRoaXMuc3Bhd25Ib29mQnVyc3QoeCwgeSk7XG5cbiAgICB0aGlzLnNpbS5vbignc3RhdGlvbkJ1aWx0Jywgb25CdWlsdCk7XG4gICAgdGhpcy5zaW0ub24oJ3N0YXRpb25VcGdyYWRlZCcsIG9uVXBncmFkZWQpO1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCBvblN0YXRlKTtcbiAgICB0aGlzLnNpbS5vbignZmxvYXRpbmdUZXh0Jywgb25GbG9hdCk7XG4gICAgdGhpcy5zaW0ub24oJ2hvcnNlU3dhcHBlZCcsIG9uU3dhcCk7XG5cbiAgICB0aGlzLmJvdW5kU2ltSGFuZGxlcnMucHVzaChcbiAgICAgICgpID0+IHRoaXMuc2ltLm9mZignc3RhdGlvbkJ1aWx0Jywgb25CdWlsdCksXG4gICAgICAoKSA9PiB0aGlzLnNpbS5vZmYoJ3N0YXRpb25VcGdyYWRlZCcsIG9uVXBncmFkZWQpLFxuICAgICAgKCkgPT4gdGhpcy5zaW0ub2ZmKCdzdGF0ZUNoYW5nZWQnLCBvblN0YXRlKSxcbiAgICAgICgpID0+IHRoaXMuc2ltLm9mZignZmxvYXRpbmdUZXh0Jywgb25GbG9hdCksXG4gICAgICAoKSA9PiB0aGlzLnNpbS5vZmYoJ2hvcnNlU3dhcHBlZCcsIG9uU3dhcClcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQWxsU3RhdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlSWRzID0gbmV3IFNldCh0aGlzLnNpbS5zdGF0aW9ucy5tYXAoKHMpID0+IHMuaWQpKTtcbiAgICBmb3IgKGNvbnN0IFtpZCwgdmlzXSBvZiB0aGlzLnN0YXRpb25WaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICB2aXMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zdGF0aW9uVmlzdWFscy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc2ltLnN0YXRpb25zKSB7XG4gICAgICBpZiAoIXRoaXMuc3RhdGlvblZpc3VhbHMuaGFzKHN0LmlkKSkge1xuICAgICAgICB0aGlzLmFkZFN0YXRpb25WaXN1YWwoc3QpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy51cGRhdGVTdGF0aW9uVmlzdWFsKHN0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZFN0YXRpb25WaXN1YWwoc3Q6IFlhbVN0YXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoc3QueCwgc3QueSkuc2V0RGVwdGgoMjIpO1xuXG4gICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAyLCAyNCwgMHhmZmFlMzMsIDAuMzIpLnNldFZpc2libGUoc3Qud2FybSk7XG4gICAgY29uc3QgZnJvc3RSaW5nID0gdGhpcy5hZGQuY2lyY2xlKDAsIDIsIDI1LCAweDk5ZGNmZiwgMC40Mikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTIsICd5YW1fc3RhdGlvbicpLnNldERpc3BsYXlTaXplKDQyLCA0Mik7XG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZC50ZXh0KDE0LCAtMTgsIHN0Lndhcm0gPyAnXHVEODNEXHVERDI1JyA6ICcnLCB7XG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbZ2xvdywgZnJvc3RSaW5nLCBzcHJpdGUsIGJhZGdlXSk7XG4gICAgdGhpcy5zdGF0aW9uVmlzdWFscy5zZXQoc3QuaWQsIHsgY29udGFpbmVyLCBzcHJpdGUsIGdsb3csIGZyb3N0UmluZywgYmFkZ2UgfSk7XG5cbiAgICAvLyBQb3AtaW4gYW5pbWF0aW9uXG4gICAgY29udGFpbmVyLnNldFNjYWxlKDAuMik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgIHNjYWxlWDogMSxcbiAgICAgIHNjYWxlWTogMSxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RhdGlvblZpc3VhbChzdDogWWFtU3RhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IHZpcyA9IHRoaXMuc3RhdGlvblZpc3VhbHMuZ2V0KHN0LmlkKTtcbiAgICBpZiAoIXZpcykgcmV0dXJuO1xuICAgIGNvbnN0IGNvcnJpZG9yID0gdGhpcy5zaW0uY29ycmlkb3JNYXAuZ2V0KHN0LmNvcnJpZG9ySWQpO1xuICAgIGNvbnN0IGluQmxpenphcmQgPVxuICAgICAgdGhpcy5zaW0uYmxpenphcmQuYWN0aXZlICYmIGNvcnJpZG9yPy5yZWdpb24gPT09IHRoaXMuc2ltLmJsaXp6YXJkLnJlZ2lvbjtcblxuICAgIHZpcy5nbG93LnNldFZpc2libGUoc3Qud2FybSk7XG4gICAgdmlzLmZyb3N0UmluZy5zZXRWaXNpYmxlKGluQmxpenphcmQgJiYgIXN0Lndhcm0pO1xuXG4gICAgaWYgKHN0Lndhcm0pIHtcbiAgICAgIHZpcy5iYWRnZS5zZXRUZXh0KCdcdUQ4M0RcdUREMjUnKTtcbiAgICAgIHZpcy5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgfSBlbHNlIGlmIChpbkJsaXp6YXJkKSB7XG4gICAgICB2aXMuYmFkZ2Uuc2V0VGV4dCgnXHUyNzQ0Jyk7XG4gICAgICB2aXMuc3ByaXRlLnNldFRpbnQoMHhiNWU2ZmYpO1xuICAgIH0gZWxzZSB7XG4gICAgICB2aXMuYmFkZ2Uuc2V0VGV4dCgnJyk7XG4gICAgICB2aXMuc3ByaXRlLmNsZWFyVGludCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGxhY2VtZW50UHJldmlldyhwcm9qOiBDb3JyaWRvclByb2plY3Rpb24gfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50UHJvamVjdGlvbiA9IHByb2o7XG4gICAgdGhpcy5wcmV2aWV3R2Z4LmNsZWFyKCk7XG4gICAgaWYgKCFwcm9qKSB7XG4gICAgICB0aGlzLmhpZGVQcmV2aWV3KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2aWV3R2hvc3Quc2V0UG9zaXRpb24ocHJvai54LCBwcm9qLnkgLSAyKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGNvbnN0IGFmZm9yZGFibGUgPSB0aGlzLnNpbS5zaWx2ZXIgPj0gU1RBVElPTl9DT1NUO1xuICAgIGNvbnN0IHJpbmdDb2xvciA9ICFhZmZvcmRhYmxlIHx8IHByb2oudG9vQ2xvc2VcbiAgICAgID8gMHhkOTQzNDNcbiAgICAgIDogcHJvai5pc09wdGltYWxcbiAgICAgID8gMHg2MmM0NzJcbiAgICAgIDogMHhmMGI1M2U7XG5cbiAgICB0aGlzLnByZXZpZXdHZngubGluZVN0eWxlKDMsIHJpbmdDb2xvciwgMC45KTtcbiAgICB0aGlzLnByZXZpZXdHZnguc3Ryb2tlQ2lyY2xlKHByb2oueCwgcHJvai55LCAyMyk7XG5cbiAgICBjb25zdCBzdGF0dXMgPSAhYWZmb3JkYWJsZVxuICAgICAgPyBgTmVlZCAke1NUQVRJT05fQ09TVH0gU2lsdmVyYFxuICAgICAgOiBwcm9qLnRvb0Nsb3NlXG4gICAgICA/ICdUb28gQ2xvc2UgdG8gU3RhdGlvbidcbiAgICAgIDogcHJvai5pc09wdGltYWxcbiAgICAgID8gYCR7cHJvai5sZWZ0R2FwS219IGttIHwgJHtwcm9qLnJpZ2h0R2FwS219IGttIFx1MjcxMyBPcHRpbWFsYFxuICAgICAgOiBgJHtwcm9qLmxlZnRHYXBLbX0ga20gfCAke3Byb2oucmlnaHRHYXBLbX0ga20gKEFpbSB+NDAga20pYDtcblxuICAgIHRoaXMucHJldmlld0xhYmVsXG4gICAgICAuc2V0UG9zaXRpb24ocHJvai54LCBwcm9qLnkgLSAzMClcbiAgICAgIC5zZXRUZXh0KHN0YXR1cylcbiAgICAgIC5zZXRDb2xvcihwcm9qLmlzT3B0aW1hbCAmJiBhZmZvcmRhYmxlID8gJyM5YmUwYTUnIDogIWFmZm9yZGFibGUgfHwgcHJvai50b29DbG9zZSA/ICcjZmY5NDk0JyA6ICcjZjRjZDYzJylcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlUHJldmlldygpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRQcm9qZWN0aW9uID0gbnVsbDtcbiAgICB0aGlzLnByZXZpZXdHZnguY2xlYXIoKTtcbiAgICB0aGlzLnByZXZpZXdHaG9zdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnByZXZpZXdMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Ib29mQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIDgsIDB4ZjRjZDYzLCAwLjU1KS5zZXREZXB0aCgyNik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICBzY2FsZVg6IDIuOCxcbiAgICAgIHNjYWxlWTogMi44LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yLFxuICAgICAgc3Ryb2tlOiAnIzFiMTQwZCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDUwKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiB5IC0gMzQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMzUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvcnJpZG9ycygpOiB2b2lkIHtcbiAgICB0aGlzLmNvcnJpZG9yR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5ndWlkZUdmeC5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBjb3JyaWRvciBvZiBDT1JSSURPUlMpIHtcbiAgICAgIGNvbnN0IGxlZ3MgPSB0aGlzLnNpbS5nZXRDb3JyaWRvckxlZ3MoY29ycmlkb3IsIGZhbHNlKTtcbiAgICAgIGNvbnN0IGlzQmxpenphcmRDb3JyaWRvciA9XG4gICAgICAgIHRoaXMuc2ltLmJsaXp6YXJkLmFjdGl2ZSAmJiB0aGlzLnNpbS5ibGl6emFyZC5yZWdpb24gPT09IGNvcnJpZG9yLnJlZ2lvbjtcblxuICAgICAgZm9yIChjb25zdCBsZWcgb2YgbGVncykge1xuICAgICAgICBjb25zdCBzdGVwcyA9IDE4O1xuICAgICAgICBjb25zdCBjb2xvciA9IGlzQmxpenphcmRDb3JyaWRvciAmJiAhbGVnLndhcm1Qcm90ZWN0ZWRcbiAgICAgICAgICA/IDB4N2ZkNGZmXG4gICAgICAgICAgOiBsZWcuaXNPcHRpbWFsU3BhY2luZ1xuICAgICAgICAgID8gMHhlOGI5M2VcbiAgICAgICAgICA6IDB4OGY2YjQzO1xuXG4gICAgICAgIC8vIFNvZnQgZGFyayBjYXNpbmcgZm9yIGNyaXNwIGxlZ2liaWxpdHkgb3ZlciB0aGUgbWFwXG4gICAgICAgIHRoaXMuY29ycmlkb3JHZngubGluZVN0eWxlKDgsIDB4MjQxYTEwLCAwLjUyKTtcbiAgICAgICAgdGhpcy5zdHJva2VCZXppZXJTZWdtZW50KHRoaXMuY29ycmlkb3JHZngsIGNvcnJpZG9yLCBsZWcuc3RhcnRULCBsZWcuZW5kVCwgc3RlcHMpO1xuXG4gICAgICAgIC8vIElubmVyIGNvbG9yZWQgcmVsYXkgbGluZVxuICAgICAgICB0aGlzLmNvcnJpZG9yR2Z4LmxpbmVTdHlsZShsZWcuaXNPcHRpbWFsU3BhY2luZyA/IDQuMiA6IDMuMiwgY29sb3IsIGxlZy5pc09wdGltYWxTcGFjaW5nID8gMC45NiA6IDAuODIpO1xuICAgICAgICB0aGlzLnN0cm9rZUJlemllclNlZ21lbnQodGhpcy5jb3JyaWRvckdmeCwgY29ycmlkb3IsIGxlZy5zdGFydFQsIGxlZy5lbmRULCBzdGVwcyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3cgc3VidGxlIH40MCBrbSBzcGFjaW5nIHRpY2tzIHdoZW4gaW4gUGxhY2UgTW9kZVxuICAgICAgaWYgKHRoaXMucGxhY2VNb2RlICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IGlkZWFsQ291bnQgPSBNYXRoLnJvdW5kKGNvcnJpZG9yLmxlbmd0aEttIC8gNDApO1xuICAgICAgICBmb3IgKGxldCBrID0gMTsgayA8IGlkZWFsQ291bnQ7IGsrKykge1xuICAgICAgICAgIGNvbnN0IHQgPSBrIC8gaWRlYWxDb3VudDtcbiAgICAgICAgICBjb25zdCBwdCA9IHRoaXMuc2ltLmV2YWxDb3JyaWRvcihjb3JyaWRvciwgdCk7XG4gICAgICAgICAgY29uc3QgYWxyZWFkeU5lYXIgPSB0aGlzLnNpbS5nZXRTdGF0aW9uc09uQ29ycmlkb3IoY29ycmlkb3IuaWQpLnNvbWUoXG4gICAgICAgICAgICAocykgPT4gTWF0aC5hYnMocy50IC0gdCkgKiBjb3JyaWRvci5sZW5ndGhLbSA8IDE4XG4gICAgICAgICAgKTtcbiAgICAgICAgICBpZiAoIWFscmVhZHlOZWFyKSB7XG4gICAgICAgICAgICB0aGlzLmd1aWRlR2Z4LmZpbGxTdHlsZSgweGZmZjFjMSwgMC41NSk7XG4gICAgICAgICAgICB0aGlzLmd1aWRlR2Z4LmZpbGxDaXJjbGUocHQueCwgcHQueSwgNCk7XG4gICAgICAgICAgICB0aGlzLmd1aWRlR2Z4LmxpbmVTdHlsZSgxLjUsIDB4MmIxZTEwLCAwLjY1KTtcbiAgICAgICAgICAgIHRoaXMuZ3VpZGVHZnguc3Ryb2tlQ2lyY2xlKHB0LngsIHB0LnksIDQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFR1dG9yaWFsIFN0ZXAgMSBwdWxzaW5nIHRhcmdldCBpbmRpY2F0b3Igb24gS2FyYWtvcnVtIDwtPiBTYW1hcmthbmQgbWlkcG9pbnRcbiAgICBpZiAodGhpcy5zaW0udHV0b3JpYWxTdGVwID09PSAxICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCB0dXRDb3JyaWRvciA9IHRoaXMuc2ltLmNvcnJpZG9yTWFwLmdldCgna2FyYWtvcnVtX3NhbWFya2FuZCcpITtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5zaW0uZXZhbENvcnJpZG9yKHR1dENvcnJpZG9yLCAwLjUpO1xuICAgICAgY29uc3QgcHVsc2VSID0gMTYgKyBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDUpICogNjtcbiAgICAgIHRoaXMuZ3VpZGVHZngubGluZVN0eWxlKDMsIDB4ZmZkZjcwLCAwLjk1KTtcbiAgICAgIHRoaXMuZ3VpZGVHZnguc3Ryb2tlQ2lyY2xlKHB0LngsIHB0LnksIHB1bHNlUik7XG4gICAgICB0aGlzLmd1aWRlR2Z4LmZpbGxTdHlsZSgweGZmZGY3MCwgMC4yNSk7XG4gICAgICB0aGlzLmd1aWRlR2Z4LmZpbGxDaXJjbGUocHQueCwgcHQueSwgMTIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlQmV6aWVyU2VnbWVudChcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBjb3JyaWRvcjogKHR5cGVvZiBDT1JSSURPUlMpW251bWJlcl0sXG4gICAgdDA6IG51bWJlcixcbiAgICB0MTogbnVtYmVyLFxuICAgIHN0ZXBzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSB0MCArICgodDEgLSB0MCkgKiBpKSAvIHN0ZXBzO1xuICAgICAgY29uc3QgcCA9IHRoaXMuc2ltLmV2YWxDb3JyaWRvcihjb3JyaWRvciwgdCk7XG4gICAgICBpZiAoaSA9PT0gMCkgZ2Z4Lm1vdmVUbyhwLngsIHAueSk7XG4gICAgICBlbHNlIGdmeC5saW5lVG8ocC54LCBwLnkpO1xuICAgIH1cbiAgICBnZnguc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUmlkZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQodGhpcy5zaW0ucmlkZXJzLm1hcCgocikgPT4gci5pZCkpO1xuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMucmlkZXJWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICB2aXMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5yaWRlclZpc3VhbHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHJpZGVyIG9mIHRoaXMuc2ltLnJpZGVycykge1xuICAgICAgbGV0IHZpcyA9IHRoaXMucmlkZXJWaXN1YWxzLmdldChyaWRlci5pZCk7XG4gICAgICBpZiAoIXZpcykge1xuICAgICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIocmlkZXIueCwgcmlkZXIueSkuc2V0RGVwdGgoMzApO1xuICAgICAgICBjb25zdCBhdXJhID0gdGhpcy5hZGQuY2lyY2xlKFxuICAgICAgICAgIDAsXG4gICAgICAgICAgMCxcbiAgICAgICAgICAyMCxcbiAgICAgICAgICByaWRlci5wYWl6YSA9PT0gJ2dvbGQnID8gMHhmNWNkNjQgOiAweGRjZTZmMCxcbiAgICAgICAgICByaWRlci5wYWl6YSA9PT0gJ2dvbGQnID8gMC40MiA6IDAuMjRcbiAgICAgICAgKTtcbiAgICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTQsICd5YW1fcmlkZXInKS5zZXREaXNwbGF5U2l6ZSg1NCwgMzQpO1xuICAgICAgICBjb25zdCBzdGF0dXNUYWcgPSB0aGlzLmFkZC50ZXh0KDAsIC0yNiwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI0LCAxOCwgMTIsIDAuNzgpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDEgfSxcbiAgICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgICAgY29udGFpbmVyLmFkZChbYXVyYSwgc3ByaXRlLCBzdGF0dXNUYWddKTtcbiAgICAgICAgdmlzID0geyBjb250YWluZXIsIHNwcml0ZSwgYXVyYSwgc3RhdHVzVGFnIH07XG4gICAgICAgIHRoaXMucmlkZXJWaXN1YWxzLnNldChyaWRlci5pZCwgdmlzKTtcbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIGdhbGxvcCBib2JcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogMTYgKyByaWRlci54ICogMC4wNSkgKiAyLjI7XG4gICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHJpZGVyLngsIHJpZGVyLnkgKyBib2IpO1xuICAgICAgdmlzLnNwcml0ZS5zZXRGbGlwWChyaWRlci5mYWNpbmdMZWZ0KTtcblxuICAgICAgaWYgKHJpZGVyLmluQmxpenphcmQpIHtcbiAgICAgICAgdmlzLnN0YXR1c1RhZy5zZXRUZXh0KCdcdTI3NDQgQmxpenphcmQnKS5zZXRDb2xvcignI2JjZWFmZicpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKHJpZGVyLmV4aGF1c3RlZCkge1xuICAgICAgICB2aXMuc3RhdHVzVGFnLnNldFRleHQoJ1Nsb3c6ID40OGttJykuc2V0Q29sb3IoJyNmZmI3NzAnKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChyaWRlci5wYWl6YSA9PT0gJ2dvbGQnKSB7XG4gICAgICAgIHZpcy5zdGF0dXNUYWcuc2V0VGV4dCgnXHUyNjA1IEdvbGQgRXhwcmVzcycpLnNldENvbG9yKCcjZmZlMzg4Jykuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5zdGF0dXNUYWcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDaXR5SGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBjb25zdCBoaWdobGlnaHRlZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLnNpbS5kaXNwYXRjaGVzKSB7XG4gICAgICBoaWdobGlnaHRlZC5hZGQoZC5mcm9tKTtcbiAgICAgIGhpZ2hsaWdodGVkLmFkZChkLnRvKTtcbiAgICB9XG4gICAgY29uc3QgcHVsc2VTY2FsZSA9IDEgKyBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDQpICogMC4yNTtcbiAgICBmb3IgKGNvbnN0IFtjaXR5SWQsIHJpbmddIG9mIHRoaXMuY2l0eVB1bHNlUmluZ3MuZW50cmllcygpKSB7XG4gICAgICBjb25zdCBzaG93ID0gaGlnaGxpZ2h0ZWQuaGFzKGNpdHlJZCkgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICByaW5nLnNldFZpc2libGUoc2hvdyk7XG4gICAgICBpZiAoc2hvdykgcmluZy5zZXRTY2FsZShwdWxzZVNjYWxlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJsaXp6YXJkU25vdyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zbm93R2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnNpbS5ibGl6emFyZC5hY3RpdmUgfHwgdGhpcy5zaW0uYmxpenphcmQuaW50ZW5zaXR5IDw9IDAuMDIpIHJldHVybjtcblxuICAgIGNvbnN0IGJvdW5kcyA9IHRoaXMuZ2V0UmVnaW9uQm91bmRzKHRoaXMuc2ltLmJsaXp6YXJkLnJlZ2lvbik7XG4gICAgY29uc3QgYWxwaGEgPSB0aGlzLnNpbS5ibGl6emFyZC5pbnRlbnNpdHk7XG5cbiAgICAvLyBTb2Z0IGljeSBmcm9zdCB3YXNoIG92ZXIgYWZmZWN0ZWQgcmVnaW9uXG4gICAgdGhpcy5zbm93R2Z4LmZpbGxTdHlsZSgweGI2ZTRmYSwgMC4xNiAqIGFscGhhKTtcbiAgICB0aGlzLnNub3dHZnguZmlsbFJvdW5kZWRSZWN0KGJvdW5kcy54LCBib3VuZHMueSwgYm91bmRzLncsIGJvdW5kcy5oLCA0OCk7XG4gICAgdGhpcy5zbm93R2Z4LmxpbmVTdHlsZSgzLCAweGQ4ZjNmZiwgMC4zNSAqIGFscGhhKTtcbiAgICB0aGlzLnNub3dHZnguc3Ryb2tlUm91bmRlZFJlY3QoYm91bmRzLngsIGJvdW5kcy55LCBib3VuZHMudywgYm91bmRzLmgsIDQ4KTtcblxuICAgIC8vIFN3aXJsaW5nIHNub3cgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBmbGFrZSBvZiB0aGlzLnNub3dmbGFrZXMpIHtcbiAgICAgIGZsYWtlLnggKz0gZmxha2UudnggKiBkdDtcbiAgICAgIGZsYWtlLnkgKz0gZmxha2UudnkgKiBkdDtcbiAgICAgIGlmIChmbGFrZS54IDwgYm91bmRzLngpIGZsYWtlLnggPSBib3VuZHMueCArIGJvdW5kcy53O1xuICAgICAgaWYgKGZsYWtlLnggPiBib3VuZHMueCArIGJvdW5kcy53KSBmbGFrZS54ID0gYm91bmRzLng7XG4gICAgICBpZiAoZmxha2UueSA+IGJvdW5kcy55ICsgYm91bmRzLmgpIGZsYWtlLnkgPSBib3VuZHMueTtcbiAgICAgIGlmIChmbGFrZS55IDwgYm91bmRzLnkpIGZsYWtlLnkgPSBib3VuZHMueSArIGJvdW5kcy5oO1xuXG4gICAgICB0aGlzLnNub3dHZnguZmlsbFN0eWxlKDB4ZjBmYmZmLCBmbGFrZS5hbHBoYSAqIGFscGhhKTtcbiAgICAgIHRoaXMuc25vd0dmeC5maWxsQ2lyY2xlKGZsYWtlLngsIGZsYWtlLnksIGZsYWtlLnIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0UmVnaW9uQm91bmRzKHJlZ2lvbjogUmVnaW9uSWQpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9IHtcbiAgICBpZiAocmVnaW9uID09PSAnd2VzdCcpIHJldHVybiB7IHg6IDgwLCB5OiAyMzAsIHc6IDQ4MCwgaDogNDIwIH07XG4gICAgaWYgKHJlZ2lvbiA9PT0gJ2NlbnRyYWwnKSByZXR1cm4geyB4OiA0ODAsIHk6IDIwMCwgdzogNjIwLCBoOiA0MjAgfTtcbiAgICByZXR1cm4geyB4OiA5NjAsIHk6IDI1MCwgdzogNTYwLCBoOiAzNjAgfTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICAgIHRoaXMuZHJhd0NvcnJpZG9ycygpO1xuICAgICAgdGhpcy5zeW5jUmlkZXJzKCk7XG4gICAgICB0aGlzLnVwZGF0ZUNpdHlIaWdobGlnaHRzKCk7XG4gICAgICB0aGlzLnVwZGF0ZUJsaXp6YXJkU25vdyhkdCk7XG5cbiAgICAgIC8vIFVwZGF0ZSBzdGF0aW9uIGZyb3N0L3dhcm0gdGludCBkdXJpbmcgYWN0aXZlIGJsaXp6YXJkc1xuICAgICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnNpbS5zdGF0aW9ucykge1xuICAgICAgICB0aGlzLnVwZGF0ZVN0YXRpb25WaXN1YWwoc3QpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENpdHksIENvcnJpZG9yLCBFZHVQb3B1cERhdGEsIEdsb3NzYXJ5RW50cnksIE1vdW50QnJlZWQsIFJlZ2lvbklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV09STERfV0lEVEggPSAxNjAwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDgwMDtcblxuZXhwb3J0IGNvbnN0IFNUQVRJT05fQ09TVCA9IDQwO1xuZXhwb3J0IGNvbnN0IFdBUk1fVVBHUkFERV9DT1NUID0gNjA7XG5leHBvcnQgY29uc3QgR09MRF9QQUlaQV9CT05VU19DT1NUID0gMjA7XG5leHBvcnQgY29uc3QgT1BUSU1BTF9TUEFDSU5HX0tNID0gNDg7IC8vIH40MCBrbSBpZGVhbCB3aXRoIGdlbmVyb3VzIHBsYXllciB0b2xlcmFuY2VcbmV4cG9ydCBjb25zdCBUSVJFRF9TUEFDSU5HX0tNID0gODY7XG5leHBvcnQgY29uc3QgVEFSR0VUX0RFTElWRVJJRVMgPSAxMjtcbmV4cG9ydCBjb25zdCBNQVhfTUlTU0VEX0RFTElWRVJJRVMgPSA1O1xuXG5leHBvcnQgY29uc3QgUkVHSU9OX0xBQkVMUzogUmVjb3JkPFJlZ2lvbklkLCBzdHJpbmc+ID0ge1xuICB3ZXN0OiAnV2VzdGVybiBTdGVwcGUgKEJ1ZGFwZXN0IFx1MjAxMyBTYXJhaSBcdTIwMTMgVGFicml6KScsXG4gIGNlbnRyYWw6ICdDZW50cmFsIFNpbGsgUm9hZCAoU2FtYXJrYW5kIFx1MjAxMyBLYXJha29ydW0pJyxcbiAgZWFzdDogJ0Vhc3Rlcm4gSW1wZXJpYWwgQ29ycmlkb3IgKEthcmFrb3J1bSBcdTIwMTMgS2hhbmJhbGlxIFx1MjAxMyBLb3JlYSknLFxufTtcblxuZXhwb3J0IGNvbnN0IENJVElFUzogQ2l0eVtdID0gW1xuICB7XG4gICAgaWQ6ICdidWRhcGVzdCcsXG4gICAgbmFtZTogJ0J1ZGFwZXN0JyxcbiAgICBzdWJ0aXRsZTogJ0h1bmdhcnknLFxuICAgIHg6IDE1MCxcbiAgICB5OiAzNTAsXG4gICAgcmVnaW9uOiAnd2VzdCcsXG4gICAgYmx1cmI6ICdXZXN0ZXJuIEV1cm9wZWFuIGdhdGV3YXkgbGlua2luZyBDZW50cmFsIEV1cm9wZSB0byB0aGUgRXVyYXNpYW4gc3RlcHBlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhcmFpJyxcbiAgICBuYW1lOiAnU2FyYWknLFxuICAgIHN1YnRpdGxlOiAnVm9sZ2EgU3RlcHBlJyxcbiAgICB4OiA0MTAsXG4gICAgeTogMzkwLFxuICAgIHJlZ2lvbjogJ3dlc3QnLFxuICAgIGJsdXJiOiAnQnVzdGxpbmcgR29sZGVuIEhvcmRlIGNhcGl0YWwgb24gdGhlIGxvd2VyIFZvbGdhIFJpdmVyLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RhYnJpeicsXG4gICAgbmFtZTogJ1RhYnJpeicsXG4gICAgc3VidGl0bGU6ICdJbGtoYW5hdGUgSHViJyxcbiAgICB4OiAzODUsXG4gICAgeTogNTY1LFxuICAgIHJlZ2lvbjogJ3dlc3QnLFxuICAgIGJsdXJiOiAnQ3Jvc3Nyb2FkcyBvZiBQZXJzaWFuIHNjaG9sYXJzLCBnbGFzc21ha2VycywgYW5kIE1lZGl0ZXJyYW5lYW4gdHJhZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2FtYXJrYW5kJyxcbiAgICBuYW1lOiAnU2FtYXJrYW5kJyxcbiAgICBzdWJ0aXRsZTogJ1NpbGsgUm9hZCBKZXdlbCcsXG4gICAgeDogNjYwLFxuICAgIHk6IDUyMCxcbiAgICByZWdpb246ICdjZW50cmFsJyxcbiAgICBibHVyYjogJ0xlZ2VuZGFyeSBvYXNpcyBjaXR5IGZhbW91cyBmb3IgcGFwZXIsIGFzdHJvbm9teSwgYW5kIHZpYnJhbnQgYmF6YWFycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrYXJha29ydW0nLFxuICAgIG5hbWU6ICdLYXJha29ydW0nLFxuICAgIHN1YnRpdGxlOiAnSW1wZXJpYWwgQ2FwaXRhbCcsXG4gICAgeDogMTAzMCxcbiAgICB5OiAzNzAsXG4gICAgcmVnaW9uOiAnY2VudHJhbCcsXG4gICAgYmx1cmI6ICdIZWFydCBvZiB0aGUgTW9uZ29sIEVtcGlyZSBhbmQgY2VudHJhbCBodWIgb2YgdGhlIFlhbSByZWxheSBuZXR3b3JrLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2toYW5iYWxpcScsXG4gICAgbmFtZTogJ0toYW5iYWxpcScsXG4gICAgc3VidGl0bGU6ICdFYXN0ZXJuIENhcGl0YWwnLFxuICAgIHg6IDEyNzUsXG4gICAgeTogNDcwLFxuICAgIHJlZ2lvbjogJ2Vhc3QnLFxuICAgIGJsdXJiOiAnR3JhbmQgY2FwaXRhbCBvZiB0aGUgWXVhbiBjb3VydCwgdGVybWludXMgb2YgdGhlIFNpbGsgUm9hZCBhbmQgR3JhbmQgQ2FuYWwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ2FlZ3llb25nJyxcbiAgICBuYW1lOiAnR2FlZ3llb25nJyxcbiAgICBzdWJ0aXRsZTogJ0tvcmVhIENvcnJpZG9yJyxcbiAgICB4OiAxNDM1LFxuICAgIHk6IDQ5NSxcbiAgICByZWdpb246ICdlYXN0JyxcbiAgICBibHVyYjogJ0Vhc3Rlcm5tb3N0IG1hcml0aW1lIGFuZCBzY2hvbGFybHkgbGluayBjb25uZWN0aW5nIEtvcmVhIHRvIEV1cmFzaWEuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT1JSSURPUlM6IENvcnJpZG9yW10gPSBbXG4gIHtcbiAgICBpZDogJ2thcmFrb3J1bV9zYW1hcmthbmQnLFxuICAgIGZyb206ICdrYXJha29ydW0nLFxuICAgIHRvOiAnc2FtYXJrYW5kJyxcbiAgICBjdHJsOiB7IHg6IDg1NSwgeTogNDA1IH0sXG4gICAgbGVuZ3RoS206IDE2MCxcbiAgICByZWdpb246ICdjZW50cmFsJyxcbiAgICBuYW1lOiAnSW1wZXJpYWwgU3RlcHBlIEhpZ2h3YXknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrYXJha29ydW1fa2hhbmJhbGlxJyxcbiAgICBmcm9tOiAna2FyYWtvcnVtJyxcbiAgICB0bzogJ2toYW5iYWxpcScsXG4gICAgY3RybDogeyB4OiAxMTcwLCB5OiAzOTAgfSxcbiAgICBsZW5ndGhLbTogMTYwLFxuICAgIHJlZ2lvbjogJ2Vhc3QnLFxuICAgIG5hbWU6ICdHb2JpIEV4cHJlc3MgQ29ycmlkb3InLFxuICB9LFxuICB7XG4gICAgaWQ6ICdraGFuYmFsaXFfZ2FlZ3llb25nJyxcbiAgICBmcm9tOiAna2hhbmJhbGlxJyxcbiAgICB0bzogJ2dhZWd5ZW9uZycsXG4gICAgY3RybDogeyB4OiAxMzYwLCB5OiA0NTUgfSxcbiAgICBsZW5ndGhLbTogMTIwLFxuICAgIHJlZ2lvbjogJ2Vhc3QnLFxuICAgIG5hbWU6ICdLb3JlYSBDb2FzdGFsIFJlbGF5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2FtYXJrYW5kX3RhYnJpeicsXG4gICAgZnJvbTogJ3NhbWFya2FuZCcsXG4gICAgdG86ICd0YWJyaXonLFxuICAgIGN0cmw6IHsgeDogNTI1LCB5OiA1ODUgfSxcbiAgICBsZW5ndGhLbTogMTIwLFxuICAgIHJlZ2lvbjogJ3dlc3QnLFxuICAgIG5hbWU6ICdQZXJzaWFuIFNpbGsgTGFuZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhbWFya2FuZF9zYXJhaScsXG4gICAgZnJvbTogJ3NhbWFya2FuZCcsXG4gICAgdG86ICdzYXJhaScsXG4gICAgY3RybDogeyB4OiA1NTAsIHk6IDQyNSB9LFxuICAgIGxlbmd0aEttOiAxNjAsXG4gICAgcmVnaW9uOiAnY2VudHJhbCcsXG4gICAgbmFtZTogJ0FyYWwgU3RlcHBlIFRyYWlsJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndGFicml6X3NhcmFpJyxcbiAgICBmcm9tOiAndGFicml6JyxcbiAgICB0bzogJ3NhcmFpJyxcbiAgICBjdHJsOiB7IHg6IDM1NSwgeTogNDc1IH0sXG4gICAgbGVuZ3RoS206IDEyMCxcbiAgICByZWdpb246ICd3ZXN0JyxcbiAgICBuYW1lOiAnQ2FzcGlhbiBQYXNzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2FyYWlfYnVkYXBlc3QnLFxuICAgIGZyb206ICdzYXJhaScsXG4gICAgdG86ICdidWRhcGVzdCcsXG4gICAgY3RybDogeyB4OiAyODAsIHk6IDM0MCB9LFxuICAgIGxlbmd0aEttOiAxNjAsXG4gICAgcmVnaW9uOiAnd2VzdCcsXG4gICAgbmFtZTogJ1dlc3Rlcm4gUGxhaW5zIEhpZ2h3YXknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrYXJha29ydW1fc2FyYWknLFxuICAgIGZyb206ICdrYXJha29ydW0nLFxuICAgIHRvOiAnc2FyYWknLFxuICAgIGN0cmw6IHsgeDogNzIwLCB5OiAyNjUgfSxcbiAgICBsZW5ndGhLbTogMjAwLFxuICAgIHJlZ2lvbjogJ2NlbnRyYWwnLFxuICAgIG5hbWU6ICdHcmVhdCBOb3J0aGVybiBFeHByZXNzJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBNT1VOVF9CUkVFRFM6IE1vdW50QnJlZWRbXSA9IFtcbiAge1xuICAgIGlkOiAnc3RlcHBlX2NoYXJnZXInLFxuICAgIG5hbWU6ICdTdGVwcGUgQ2hhcmdlcicsXG4gICAgdW5sb2NrRGVsaXZlcmllczogMyxcbiAgICBib251c0xhYmVsOiAnKzE1JSBSZWxheSBTcGVlZCcsXG4gICAgZGVzY3JpcHRpb246ICdTdXJlLWZvb3RlZCBNb25nb2xpYW4gc3RlcHBlIGhvcnNlcyB0cmFpbmVkIGZvciBleHBsb3NpdmUgc3ByaW50cyBiZXR3ZWVuIFlhbSBzdGF0aW9ucy4nLFxuICAgIHNwZWVkQm9udXM6IDAuMTUsXG4gICAgYmxpenphcmRSZXNpc3Q6IDAsXG4gICAgb3B0aW1hbEttQm9udXM6IDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1bmRyYV9wb255JyxcbiAgICBuYW1lOiAnVHVuZHJhIEVuZHVyYW5jZSBQb255JyxcbiAgICB1bmxvY2tEZWxpdmVyaWVzOiA2LFxuICAgIGJvbnVzTGFiZWw6ICcrMzUlIEZyb3N0IFJlc2lzdCAmIDU1IGttIFJhbmdlJyxcbiAgICBkZXNjcmlwdGlvbjogJ1RoaWNrLWNvYXRlZCBub3J0aGVybiBwb25pZXMgdGhhdCBrZWVwIHRoZWlyIGZvb3RpbmcgaW4gZnJlZXppbmcgc25vd3N0b3JtcyBhbmQgcnVuIGxvbmdlciBsZWdzLicsXG4gICAgc3BlZWRCb251czogMC4wOCxcbiAgICBibGl6emFyZFJlc2lzdDogMC4zNSxcbiAgICBvcHRpbWFsS21Cb251czogNyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmVyZ2FuYV9zd2lmdGZvb3QnLFxuICAgIG5hbWU6ICdGZXJnYW5hIFN3aWZ0Zm9vdCcsXG4gICAgdW5sb2NrRGVsaXZlcmllczogMTAsXG4gICAgYm9udXNMYWJlbDogJysyNSUgUGVhayBHYWxsb3AnLFxuICAgIGRlc2NyaXB0aW9uOiAnUHJpemVkIENlbnRyYWwgQXNpYW4gXCJoZWF2ZW5seSBob3JzZXNcIiB0aGF0IHR1cm4gY29udGluZW50YWwgam91cm5leXMgaW50byByZWNvcmQtYnJlYWtpbmcgc3ByaW50cy4nLFxuICAgIHNwZWVkQm9udXM6IDAuMjUsXG4gICAgYmxpenphcmRSZXNpc3Q6IDAuMTUsXG4gICAgb3B0aW1hbEttQm9udXM6IDQsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIERpc3BhdGNoVGVtcGxhdGUge1xuICB0aXRsZTogc3RyaW5nO1xuICBjYXJnbzogc3RyaW5nO1xuICByZXdhcmRTaWx2ZXI6IG51bWJlcjtcbiAgcmV3YXJkUHJlc3RpZ2U6IG51bWJlcjtcbiAgdXJnZW5jeUZhY3RvcjogbnVtYmVyOyAvLyAwLjg1Li4xLjJcbn1cblxuZXhwb3J0IGNvbnN0IERJU1BBVENIX1RFTVBMQVRFUzogRGlzcGF0Y2hUZW1wbGF0ZVtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdJbXBlcmlhbCBFZGljdCcsXG4gICAgY2FyZ286ICdTZWFsZWQgdGF4ICYgY2Vuc3VzIGRlY3JlZSBmcm9tIHRoZSBHcmVhdCBLaGFuJyxcbiAgICByZXdhcmRTaWx2ZXI6IDU1LFxuICAgIHJld2FyZFByZXN0aWdlOiAxMjAsXG4gICAgdXJnZW5jeUZhY3RvcjogMC45MixcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnRGlwbG9tYXRpYyBFbnZveScsXG4gICAgY2FyZ286ICdSZWxpZ2lvdXMgdG9sZXJhbmNlIGNoYXJ0ZXIgJiBwZWFjZSBlbWlzc2FyeScsXG4gICAgcmV3YXJkU2lsdmVyOiA2NSxcbiAgICByZXdhcmRQcmVzdGlnZTogMTUwLFxuICAgIHVyZ2VuY3lGYWN0b3I6IDAuOTUsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1NpbGsgJiBQb3JjZWxhaW4gQ2FyYXZhbicsXG4gICAgY2FyZ286ICdGaW5lIGVhc3Rlcm4gc2lsayBib2x0cyAmIGNlbGFkb24gY2VyYW1pY3MnLFxuICAgIHJld2FyZFNpbHZlcjogNzUsXG4gICAgcmV3YXJkUHJlc3RpZ2U6IDEzMCxcbiAgICB1cmdlbmN5RmFjdG9yOiAxLjA4LFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdBc3Ryb25vbWVycyAmIFNjaG9sYXJzJyxcbiAgICBjYXJnbzogJ1N0YXIgY2hhcnRzLCBhbGdlYnJhIHRyZWF0aXNlcyAmIG1lZGljYWwgdGV4dHMnLFxuICAgIHJld2FyZFNpbHZlcjogNjAsXG4gICAgcmV3YXJkUHJlc3RpZ2U6IDE2MCxcbiAgICB1cmdlbmN5RmFjdG9yOiAxLjAyLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdBcnRpc2FuIENyYWZ0IEV4Y2hhbmdlJyxcbiAgICBjYXJnbzogJ1BlcnNpYW4gZ2xhc3N3YXJlLCBwYXBlciBtb3VsZHMgJiBnaWxkZWQgdGV4dGlsZXMnLFxuICAgIHJld2FyZFNpbHZlcjogNzAsXG4gICAgcmV3YXJkUHJlc3RpZ2U6IDE0MCxcbiAgICB1cmdlbmN5RmFjdG9yOiAxLjA1LFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdVcmdlbnQgQm9yZGVyIERpc3BhdGNoJyxcbiAgICBjYXJnbzogJ1dlYXRoZXIgd2FybmluZyAmIGNhcmF2YW4gZXNjb3J0IG9yZGVycycsXG4gICAgcmV3YXJkU2lsdmVyOiA4MCxcbiAgICByZXdhcmRQcmVzdGlnZTogMTc1LFxuICAgIHVyZ2VuY3lGYWN0b3I6IDAuODgsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRURVX1BPUFVQUzogUmVjb3JkPHN0cmluZywgRWR1UG9wdXBEYXRhPiA9IHtcbiAgZ29sZF9wYWl6YToge1xuICAgIGlkOiAnZ29sZF9wYWl6YScsXG4gICAga2lja2VyOiAnTkVXIERJUExPTUFUSUMgUEVSTUlUJyxcbiAgICB0aXRsZTogJ0dvbGQgUGFpemEgSW1wZXJpYWwgUGFzc3BvcnRzJyxcbiAgICBib2R5OiAnWW91ciByZWxheSBuZXR3b3JrIGhhcyBlYXJuZWQgdGhlIEdyZWF0IEtoYW5cdTIwMTlzIHRydXN0ISBZb3UgY2FuIG5vdyBpc3N1ZSBnbGVhbWluZyBHb2xkIFBhaXphIHRhYmxldHMgZm9yIHVyZ2VudCBkaXNwYXRjaGVzLiBDb3VyaWVycyBjYXJyeWluZyBhIEdvbGQgUGFpemEgZ2V0IGZpcnN0IHBpY2sgb2YgdGhlIGZhc3Rlc3QgaG9yc2VzIGF0IGV2ZXJ5IFlhbSBzdGF0aW9uICgrNDUlIHNwZWVkKSBhbmQgZWFybiArNTAlIFByZXN0aWdlLicsXG4gICAgdm9jYWJUZXJtOiAnUGFpemEgKEdlcmVnZSknLFxuICAgIHZvY2FiRGVmOiAnQSBzdGFtcGVkIG1ldGFsIHBhc3Nwb3J0IHRhYmxldCAoc2lsdmVyIG9yIGdvbGQpIHdvcm4gb24gYSBiZWx0IG9yIG5lY2sgY29yZC4gSXQgZ3VhcmFudGVlZCBzYWZlIHBhc3NhZ2UsIGZvb2QsIGxvZGdpbmcsIGFuZCBmcmVzaCBob3JzZXMgYWNyb3NzIHRoZSBlbnRpcmUgTW9uZ29sIEVtcGlyZS4nLFxuICB9LFxuICBibGl6emFyZDoge1xuICAgIGlkOiAnYmxpenphcmQnLFxuICAgIGtpY2tlcjogJ1dFQVRIRVIgSEFaQVJEJyxcbiAgICB0aXRsZTogJ1N0ZXBwZSBCbGl6emFyZCAmIFdhcm0gWWFtIFVwZ3JhZGVzJyxcbiAgICBib2R5OiAnQSBzdWRkZW4gd2ludGVyIGNvbGQgc25hcCBpcyBzd2VlcGluZyBhY3Jvc3MgdGhlIHN0ZXBwZSEgVW5oZWF0ZWQgc3RhdGlvbnMgZnJlZXplIG92ZXIgYW5kIHNsb3cgY291cmllcnMgYnkgbW9yZSB0aGFuIGhhbGYuIFRhcCBhbnkgWWFtIHN0YXRpb24gb24gdGhlIG1hcCB0byBidWlsZCBhIFdhcm0gSGVhcnRoICYgRmVsdCBZdXJ0IHVwZ3JhZGUgKDYwIFNpbHZlcikgc28gcmlkZXJzIHN0YXkgYXQgZnVsbCBzcGVlZCB0aHJvdWdoIGJsaXp6YXJkcy4nLFxuICAgIHZvY2FiVGVybTogJ1lhbSBTdGF0aW9uIFJlc2lsaWVuY2UnLFxuICAgIHZvY2FiRGVmOiAnUmVhbCBZYW0gb3V0cG9zdHMgc3RvY2tlZCBkcmllZCBmb2RkZXIsIGZlbHQgeXVydHMgKGdlcnMpLCBhbmQgZ2xvd2luZyBzdG92ZSBoZWFydGhzIHNvIG1lc3NlbmdlcnMgY291bGQgc3dhcCBob3JzZXMgZXZlbiBpbiBzdWItemVybyBzdGVwcGUgd2ludGVycy4nLFxuICB9LFxuICBtb3VudF9zdGVwcGVfY2hhcmdlcjoge1xuICAgIGlkOiAnbW91bnRfc3RlcHBlX2NoYXJnZXInLFxuICAgIGtpY2tlcjogJ1JBUkUgTU9VTlQgQlJFRUQgVU5MT0NLRUQnLFxuICAgIHRpdGxlOiAnU3RlcHBlIENoYXJnZXIgQnJlZCBmb3IgdGhlIFlhbSEnLFxuICAgIGJvZHk6ICdDb21wbGV0aW5nIDMgdHJhbnMtRXVyYXNpYW4gcmVsYXlzIGhhcyBhdHRyYWN0ZWQgbWFzdGVyIGhvcnNlIGJyZWVkZXJzISBZb3VyIHN0YXRpb25zIG5vdyBmaWVsZCBhZ2lsZSBTdGVwcGUgQ2hhcmdlcnMsIHBlcm1hbmVudGx5IGJvb3N0aW5nIGFsbCBjb3VyaWVyIHNwZWVkcyBieSArMTUlLicsXG4gICAgdm9jYWJUZXJtOiAnUmVsYXkgU3BhY2luZyAofjQwIGttKScsXG4gICAgdm9jYWJEZWY6ICdCeSBzcGFjaW5nIHN0YXRpb25zIHJvdWdobHkgNDAga20gKDI1IG1pbGVzKSBhcGFydCwgYSBjb3VyaWVyIGNvdWxkIGdhbGxvcCBhdCBmdWxsIHNwZWVkIGFuZCBzd2l0Y2ggdG8gYSBmcmVzaCBob3JzZSBiZWZvcmUgdGhlIGZpcnN0IHRpcmVkIFx1MjAxNCBzaHJpbmtpbmcgeWVhci1sb25nIGpvdXJuZXlzIGludG8gd2Vla3MuJyxcbiAgfSxcbiAgbW91bnRfdHVuZHJhX3Bvbnk6IHtcbiAgICBpZDogJ21vdW50X3R1bmRyYV9wb255JyxcbiAgICBraWNrZXI6ICdSQVJFIE1PVU5UIEJSRUVEIFVOTE9DS0VEJyxcbiAgICB0aXRsZTogJ1R1bmRyYSBFbmR1cmFuY2UgUG9ueSBVbmxvY2tlZCEnLFxuICAgIGJvZHk6ICdZb3VyIDZ0aCBjb21wbGV0ZWQgcmVsYXkgdW5sb2NrcyBoYXJkeSBUdW5kcmEgRW5kdXJhbmNlIFBvbmllcyEgVGhleSBwZXJtYW5lbnRseSBib29zdCBibGl6emFyZCByZXNpc3RhbmNlIGJ5ICszNSUgYW5kIGV4dGVuZCBvcHRpbWFsIHN0YXRpb24gc3BhY2luZyB0byA1NSBrbS4nLFxuICAgIHZvY2FiVGVybTogJ1BheCBNb25nb2xpY2EnLFxuICAgIHZvY2FiRGVmOiAnTGl0ZXJhbGx5IFwiTW9uZ29sIFBlYWNlXCIgXHUyMDE0IGEgY2VudHVyeSAoMTIwMHNcdTIwMTMxMzAwcykgd2hlbiB1bmlmaWVkIGxhd3MsIHJlbGlnaW91cyB0b2xlcmFuY2UsIGFuZCBzYWZlIHRyYWRlIGNvcnJpZG9ycyBjb25uZWN0ZWQgRXVyb3BlLCBQZXJzaWEsIENlbnRyYWwgQXNpYSwgQ2hpbmEsIGFuZCBLb3JlYS4nLFxuICB9LFxuICBtb3VudF9mZXJnYW5hX3N3aWZ0Zm9vdDoge1xuICAgIGlkOiAnbW91bnRfZmVyZ2FuYV9zd2lmdGZvb3QnLFxuICAgIGtpY2tlcjogJ1JBUkUgTU9VTlQgQlJFRUQgVU5MT0NLRUQnLFxuICAgIHRpdGxlOiAnRmVyZ2FuYSBTd2lmdGZvb3QgVW5sb2NrZWQhJyxcbiAgICBib2R5OiAnV2l0aCAxMCBjb21wbGV0ZWQgcmVsYXlzLCB5b3VyIG5ldHdvcmsgbm93IGZpZWxkcyBsZWdlbmRhcnkgRmVyZ2FuYSBTd2lmdGZvb3QgbW91bnRzIGZyb20gQ2VudHJhbCBBc2lhIFx1MjAxNCBwZXJtYW5lbnRseSBhZGRpbmcgKzI1JSBwZWFrIGdhbGxvcCBzcGVlZCBhY3Jvc3MgYWxsIGNvcnJpZG9ycyEnLFxuICAgIHZvY2FiVGVybTogJ05ldHdvcmsgTG9naXN0aWNzJyxcbiAgICB2b2NhYkRlZjogJ0p1c3QgbGlrZSBtb2Rlcm4gcGFyY2VsIGh1YnMgYW5kIGRhdGEgcm91dGVycywgdGhlIFlhbSBuZXR3b3JrIHN1Y2NlZWRlZCBiZWNhdXNlIG9mIHN0YW5kYXJkaXplZCBzcGFjaW5nLCBjbGVhciBwZXJtaXRzLCBhbmQgcmVsaWFibGUgcmVzdG9ja2luZyBhbG9uZyBldmVyeSBjb3JyaWRvci4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIHRlcm06ICdQYXggTW9uZ29saWNhIChcIk1vbmdvbCBQZWFjZVwiKScsXG4gICAgZGVmaW5pdGlvbjogJ0EgaGlzdG9yaWMgZXJhIGluIHRoZSAxM3RoIGFuZCAxNHRoIGNlbnR1cmllcyB3aGVuIE1vbmdvbCBydWxlIHVuaWZpZWQgRXVyYXNpYSBmcm9tIEtvcmVhIHRvIEh1bmdhcnksIGNyZWF0aW5nIHNhZmUgdHJhZGUgY29ycmlkb3JzIGFuZCBjcm9zcy1jdWx0dXJhbCBleGNoYW5nZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1lhbSAoXHUwMEQ2cnRcdTAwRjZcdTAwRjYpJyxcbiAgICBkZWZpbml0aW9uOiAnQSBoaWdoLXNwZWVkIGhvcnNlLXJlbGF5IHBvc3RhbCBzeXN0ZW0gd2l0aCBzdXBwbHkgc3RhdGlvbnMgc3BhY2VkIGFib3V0IGV2ZXJ5IDQwIGttICh+MjUgbWlsZXMpIHNvIG1lc3NlbmdlcnMgY291bGQgc3dhcCB0byBmcmVzaCBob3JzZXMgd2l0aG91dCBzdG9wcGluZy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1BhaXphIChTaWx2ZXIgJiBHb2xkIFBhc3Nwb3J0KScsXG4gICAgZGVmaW5pdGlvbjogJ0FuIGluc2NyaWJlZCBtZXRhbCB0YWJsZXQgYWN0aW5nIGFzIGFuIG9mZmljaWFsIFZJUCBwYXNzcG9ydC4gU2lsdmVyIHBhaXphIGdyYW50ZWQgc3RhbmRhcmQgc2FmZSBwYXNzYWdlOyBHb2xkIHBhaXphIGdhdmUgaW1wZXJpYWwgdG9wIHByaW9yaXR5LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnT3B0aW1hbCA0MCBrbSBTcGFjaW5nJyxcbiAgICBkZWZpbml0aW9uOiAnSWYgWWFtIHN0YXRpb25zIGFyZSBzcGFjZWQgfjQwIGttIGFwYXJ0LCBob3JzZXMgZ2FsbG9wIGF0IHBlYWsgc3BlZWQgd2l0aG91dCBleGhhdXN0aW5nLiBXaWRlciBnYXBzIHRpcmUgbW91bnRzIGFuZCBzbG93IGRlbGl2ZXJpZXMgZnJvbSB3ZWVrcyBiYWNrIHRvIG1vbnRocy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1dhcm0gSGVhcnRoIFN0YXRpb25zJyxcbiAgICBkZWZpbml0aW9uOiAnVXBncmFkZWQgWWFtIG91dHBvc3RzIHdpdGggaW5zdWxhdGVkIGZlbHQgeXVydHMsIHdpbnRlciBmb2RkZXIsIGFuZCBzdG92ZXMgdGhhdCBrZWVwIHJlbGF5cyBmbHlpbmcgZXZlbiBkdXJpbmcgZmllcmNlIHN0ZXBwZSBibGl6emFyZHMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdOZXR3b3JrIENvdmVyYWdlICglKScsXG4gICAgZGVmaW5pdGlvbjogJ0EgcmVhbC13b3JsZCBsb2dpc3RpY3MgbWV0cmljIG1lYXN1cmluZyBob3cgbXVjaCBvZiB5b3VyIEV1cmFzaWFuIHRyYWRlIG5ldHdvcmsgaXMgY292ZXJlZCBieSB3ZWxsLXNwYWNlZCBZYW0gcmVsYXkgc3RhdGlvbnMuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIENJVElFUyxcbiAgQ09SUklET1JTLFxuICBESVNQQVRDSF9URU1QTEFURVMsXG4gIEVEVV9QT1BVUFMsXG4gIEdPTERfUEFJWkFfQk9OVVNfQ09TVCxcbiAgTUFYX01JU1NFRF9ERUxJVkVSSUVTLFxuICBNT1VOVF9CUkVFRFMsXG4gIE9QVElNQUxfU1BBQ0lOR19LTSxcbiAgUkVHSU9OX0xBQkVMUyxcbiAgU1RBVElPTl9DT1NULFxuICBUQVJHRVRfREVMSVZFUklFUyxcbiAgVElSRURfU1BBQ0lOR19LTSxcbiAgV0FSTV9VUEdSQURFX0NPU1QsXG59IGZyb20gJy4uL2RhdGEvd29ybGREYXRhJztcbmltcG9ydCB7XG4gIEFjdGl2ZVJpZGVyLFxuICBCbGl6emFyZFN0YXRlLFxuICBDaXR5LFxuICBDaXR5SWQsXG4gIENvcnJpZG9yLFxuICBEaXNwYXRjaFJlcXVlc3QsXG4gIEVkdVBvcHVwRGF0YSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE1vdW50QnJlZWQsXG4gIFBhaXphVGllcixcbiAgUmVnaW9uSWQsXG4gIFJvdXRlTGVnLFxuICBTY3JlZW5TdGF0ZSxcbiAgVmVjMixcbiAgWWFtU3RhdGlvbixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvcnJpZG9yUHJvamVjdGlvbiB7XG4gIGNvcnJpZG9yOiBDb3JyaWRvcjtcbiAgdDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgZGlzdFB4OiBudW1iZXI7XG4gIGxlZnRHYXBLbTogbnVtYmVyO1xuICByaWdodEdhcEttOiBudW1iZXI7XG4gIHRvb0Nsb3NlOiBib29sZWFuO1xuICBpc09wdGltYWw6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltdWxhdGlvbkV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbiAgc3RhdGlvbkJ1aWx0OiAoc3RhdGlvbjogWWFtU3RhdGlvbikgPT4gdm9pZDtcbiAgc3RhdGlvblVwZ3JhZGVkOiAoc3RhdGlvbjogWWFtU3RhdGlvbikgPT4gdm9pZDtcbiAgcmlkZXJEaXNwYXRjaGVkOiAocmlkZXI6IEFjdGl2ZVJpZGVyKSA9PiB2b2lkO1xuICBob3JzZVN3YXBwZWQ6IChyaWRlcjogQWN0aXZlUmlkZXIsIHg6IG51bWJlciwgeTogbnVtYmVyKSA9PiB2b2lkO1xuICBkZWxpdmVyeUNvbXBsZXRlZDogKHJpZGVyOiBBY3RpdmVSaWRlciwgc2lsdmVyRWFybmVkOiBudW1iZXIsIHByZXN0aWdlRWFybmVkOiBudW1iZXIpID0+IHZvaWQ7XG4gIGRlbGl2ZXJ5TWlzc2VkOiAoZGlzcGF0Y2g6IERpc3BhdGNoUmVxdWVzdCkgPT4gdm9pZDtcbiAgcG9wdXBUcmlnZ2VyZWQ6IChwb3B1cDogRWR1UG9wdXBEYXRhKSA9PiB2b2lkO1xuICBibGl6emFyZFN0YXJ0ZWQ6IChibGl6emFyZDogQmxpenphcmRTdGF0ZSkgPT4gdm9pZDtcbiAgYmxpenphcmRFbmRlZDogKCkgPT4gdm9pZDtcbiAgbW91bnRVbmxvY2tlZDogKGJyZWVkOiBNb3VudEJyZWVkKSA9PiB2b2lkO1xuICBmbG9hdGluZ1RleHQ6ICh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5jb25zdCBXRUVLU19QRVJfUkVBTF9TRUNPTkQgPSAwLjI4OyAvLyAxIHdlZWsgXHUyMjQ4IDMuNTcgcmVhbCBzZWNvbmRzXG5jb25zdCBCQVNFX1NQRUVEX0tNX1BFUl9XRUVLID0gNjg7IC8vIFdlbGwtc3BhY2VkIGNvcnJpZG9yICgxNjAga20pIHRha2VzIH4yLjM1IHdlZWtzXG5cbmV4cG9ydCBjbGFzcyBHYW1lU2ltdWxhdGlvbiBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW11bGF0aW9uRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHVibGljIHNpbHZlciA9IDE4MDtcbiAgcHVibGljIHByZXN0aWdlID0gMDtcbiAgcHVibGljIGdvbGRTZWFscyA9IDE7XG4gIHB1YmxpYyBtYXhHb2xkU2VhbHMgPSAyO1xuICBwdWJsaWMgZ29sZFNlYWxSZWNoYXJnZVNlYyA9IDA7XG4gIHB1YmxpYyBnb2xkVW5sb2NrZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgZGVsaXZlcmllc0NvbXBsZXRlZCA9IDA7XG4gIHB1YmxpYyBtaXNzZWREZWxpdmVyaWVzID0gMDtcbiAgcHVibGljIHRvdGFsRGVsaXZlcnlXZWVrcyA9IDA7XG4gIHB1YmxpYyB0b3RhbFRyYWRlVm9sdW1lID0gMDtcblxuICBwdWJsaWMgc3RhdGlvbnM6IFlhbVN0YXRpb25bXSA9IFtdO1xuICBwdWJsaWMgZGlzcGF0Y2hlczogRGlzcGF0Y2hSZXF1ZXN0W10gPSBbXTtcbiAgcHVibGljIHJpZGVyczogQWN0aXZlUmlkZXJbXSA9IFtdO1xuXG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwPW5vdCBzdGFydGVkLCAxPXBsYWNlIHN0YXRpb24sIDI9aXNzdWUgcGFpemEsIDM9d2F0Y2ggZGVsaXZlcnksIDQ9ZG9uZVxuICBwdWJsaWMgYWN0aXZlUG9wdXA6IEVkdVBvcHVwRGF0YSB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgc2VlblBvcHVwcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwdWJsaWMgdW5sb2NrZWRNb3VudElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIG1hbnVhbFBhdXNlZCA9IGZhbHNlO1xuICBwdWJsaWMgc3BlZWRNdWx0aXBsaWVyID0gMTtcbiAgcHVibGljIGVuZGxlc3NNb2RlID0gZmFsc2U7XG5cbiAgcHVibGljIGVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIGRpc3BhdGNoQ29vbGRvd25TZWMgPSAwO1xuICBwcml2YXRlIGJsaXp6YXJkQ29vbGRvd25TZWMgPSAyNjtcbiAgcHJpdmF0ZSBuZXh0SWQgPSAxO1xuICBwcml2YXRlIHJuZ1N0YXRlID0gMTI3OTtcblxuICBwdWJsaWMgYmxpenphcmQ6IEJsaXp6YXJkU3RhdGUgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICByZWdpb246ICdjZW50cmFsJyxcbiAgICByZWdpb25MYWJlbDogUkVHSU9OX0xBQkVMUy5jZW50cmFsLFxuICAgIHJlbWFpbmluZ1NlYzogMCxcbiAgICBkdXJhdGlvblNlYzogMjQsXG4gICAgaW50ZW5zaXR5OiAwLFxuICB9O1xuXG4gIHB1YmxpYyByZWFkb25seSBjaXR5TWFwID0gbmV3IE1hcDxDaXR5SWQsIENpdHk+KCk7XG4gIHB1YmxpYyByZWFkb25seSBjb3JyaWRvck1hcCA9IG5ldyBNYXA8c3RyaW5nLCBDb3JyaWRvcj4oKTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIGZvciAoY29uc3QgYyBvZiBDSVRJRVMpIHRoaXMuY2l0eU1hcC5zZXQoYy5pZCwgYyk7XG4gICAgZm9yIChjb25zdCByIG9mIENPUlJJRE9SUykgdGhpcy5jb3JyaWRvck1hcC5zZXQoci5pZCwgcik7XG4gIH1cblxuICBwcml2YXRlIHJhbmQoKTogbnVtYmVyIHtcbiAgICB0aGlzLnJuZ1N0YXRlID0gKHRoaXMucm5nU3RhdGUgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHRoaXMucm5nU3RhdGUgLyA0Mjk0OTY3Mjk2O1xuICB9XG5cbiAgcHVibGljIGdldE9wdGltYWxTcGFjaW5nS20oKTogbnVtYmVyIHtcbiAgICBsZXQgYm9udXMgPSAwO1xuICAgIGZvciAoY29uc3QgYnJlZWQgb2YgTU9VTlRfQlJFRURTKSB7XG4gICAgICBpZiAodGhpcy51bmxvY2tlZE1vdW50SWRzLmhhcyhicmVlZC5pZCkpIGJvbnVzICs9IGJyZWVkLm9wdGltYWxLbUJvbnVzO1xuICAgIH1cbiAgICByZXR1cm4gT1BUSU1BTF9TUEFDSU5HX0tNICsgYm9udXM7XG4gIH1cblxuICBwdWJsaWMgZ2V0TW91bnRTcGVlZEJvbnVzKCk6IG51bWJlciB7XG4gICAgbGV0IGJvbnVzID0gMDtcbiAgICBmb3IgKGNvbnN0IGJyZWVkIG9mIE1PVU5UX0JSRUVEUykge1xuICAgICAgaWYgKHRoaXMudW5sb2NrZWRNb3VudElkcy5oYXMoYnJlZWQuaWQpKSBib251cyArPSBicmVlZC5zcGVlZEJvbnVzO1xuICAgIH1cbiAgICByZXR1cm4gYm9udXM7XG4gIH1cblxuICBwdWJsaWMgZ2V0TW91bnRCbGl6emFyZFJlc2lzdCgpOiBudW1iZXIge1xuICAgIGxldCByZXNpc3QgPSAwO1xuICAgIGZvciAoY29uc3QgYnJlZWQgb2YgTU9VTlRfQlJFRURTKSB7XG4gICAgICBpZiAodGhpcy51bmxvY2tlZE1vdW50SWRzLmhhcyhicmVlZC5pZCkpIHJlc2lzdCArPSBicmVlZC5ibGl6emFyZFJlc2lzdDtcbiAgICB9XG4gICAgcmV0dXJuIE1hdGgubWluKDAuODUsIHJlc2lzdCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2lsdmVyID0gMTgwO1xuICAgIHRoaXMucHJlc3RpZ2UgPSAwO1xuICAgIHRoaXMuZ29sZFNlYWxzID0gMTtcbiAgICB0aGlzLm1heEdvbGRTZWFscyA9IDI7XG4gICAgdGhpcy5nb2xkU2VhbFJlY2hhcmdlU2VjID0gMDtcbiAgICB0aGlzLmdvbGRVbmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMuZGVsaXZlcmllc0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5taXNzZWREZWxpdmVyaWVzID0gMDtcbiAgICB0aGlzLnRvdGFsRGVsaXZlcnlXZWVrcyA9IDA7XG4gICAgdGhpcy50b3RhbFRyYWRlVm9sdW1lID0gMDtcbiAgICB0aGlzLnN0YXRpb25zID0gW107XG4gICAgdGhpcy5kaXNwYXRjaGVzID0gW107XG4gICAgdGhpcy5yaWRlcnMgPSBbXTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgdGhpcy5zZWVuUG9wdXBzLmNsZWFyKCk7XG4gICAgdGhpcy51bmxvY2tlZE1vdW50SWRzLmNsZWFyKCk7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1hbnVhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3BlZWRNdWx0aXBsaWVyID0gMTtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLmRpc3BhdGNoQ29vbGRvd25TZWMgPSA0O1xuICAgIHRoaXMuYmxpenphcmRDb29sZG93blNlYyA9IDI2O1xuICAgIHRoaXMucm5nU3RhdGUgPSAxMjc5O1xuXG4gICAgdGhpcy5ibGl6emFyZCA9IHtcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICByZWdpb246ICdjZW50cmFsJyxcbiAgICAgIHJlZ2lvbkxhYmVsOiBSRUdJT05fTEFCRUxTLmNlbnRyYWwsXG4gICAgICByZW1haW5pbmdTZWM6IDAsXG4gICAgICBkdXJhdGlvblNlYzogMjQsXG4gICAgICBpbnRlbnNpdHk6IDAsXG4gICAgfTtcblxuICAgIC8vIFNlZWQgdHdvIHN0YXJ0ZXIgWWFtIHN0YXRpb25zIHNvIHRoZSBuZXR3b3JrIGZlZWxzIGFsaXZlIGltbWVkaWF0ZWx5LFxuICAgIC8vIGxlYXZpbmcgYSBjbGVhciB+ODAga20gZ2FwIG9uIEthcmFrb3J1bSA8LT4gU2FtYXJrYW5kIGZvciBUdXRvcmlhbCBTdGVwIDEhXG4gICAgdGhpcy5hZGRTdGF0aW9uSW50ZXJuYWwoJ2thcmFrb3J1bV9zYW1hcmthbmQnLCAwLjI1LCBmYWxzZSk7XG4gICAgdGhpcy5hZGRTdGF0aW9uSW50ZXJuYWwoJ2thcmFrb3J1bV9zYW1hcmthbmQnLCAwLjc1LCBmYWxzZSk7XG4gICAgdGhpcy5hZGRTdGF0aW9uSW50ZXJuYWwoJ2thcmFrb3J1bV9raGFuYmFsaXEnLCAwLjMzLCBmYWxzZSk7XG4gICAgdGhpcy5hZGRTdGF0aW9uSW50ZXJuYWwoJ2thcmFrb3J1bV9raGFuYmFsaXEnLCAwLjY3LCBmYWxzZSk7XG5cbiAgICAvLyBGaXJzdCB0dXRvcmlhbCBkaXNwYXRjaFxuICAgIHRoaXMuZGlzcGF0Y2hlcy5wdXNoKHtcbiAgICAgIGlkOiBgZGlzcF8ke3RoaXMubmV4dElkKyt9YCxcbiAgICAgIHRpdGxlOiAnSW1wZXJpYWwgRWRpY3QnLFxuICAgICAgY2FyZ286ICdVcmdlbnQgZGVjcmVlIGZyb20gS2FyYWtvcnVtIHRvIFNhbWFya2FuZCcsXG4gICAgICBmcm9tOiAna2FyYWtvcnVtJyxcbiAgICAgIHRvOiAnc2FtYXJrYW5kJyxcbiAgICAgIGRlYWRsaW5lV2Vla3M6IDYuNSxcbiAgICAgIHJlbWFpbmluZ1dlZWtzOiA2LjUsXG4gICAgICBoaXN0b3JpY2FsV2Vla3M6IDE4LFxuICAgICAgcmV3YXJkU2lsdmVyOiA2NSxcbiAgICAgIHJld2FyZFByZXN0aWdlOiAxNDAsXG4gICAgICBpc1R1dG9yaWFsOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBjb250aW51ZUVuZGxlc3MoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuZW5kbGVzc01vZGUgPSB0cnVlO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID4gMCAmJiB0aGlzLnR1dG9yaWFsU3RlcCA8IDQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICAgIHRoaXMuc3Bhd25EaXNwYXRjaElmTmVlZGVkKHRydWUpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc1BvcHVwKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZVBvcHVwKSB7XG4gICAgICB0aGlzLmFjdGl2ZVBvcHVwID0gbnVsbDtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tYW51YWxQYXVzZWQgPSBwO1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVNwZWVkKCk6IHZvaWQge1xuICAgIHRoaXMuc3BlZWRNdWx0aXBsaWVyID0gdGhpcy5zcGVlZE11bHRpcGxpZXIgPT09IDEgPyAyIDogMTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIGlzRWZmZWN0aXZlbHlQYXVzZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5tYW51YWxQYXVzZWQgfHwgdGhpcy5hY3RpdmVQb3B1cCAhPT0gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBldmFsQ29ycmlkb3IoY29ycmlkb3I6IENvcnJpZG9yLCB0OiBudW1iZXIpOiBWZWMyIHtcbiAgICBjb25zdCBhID0gdGhpcy5jaXR5TWFwLmdldChjb3JyaWRvci5mcm9tKSE7XG4gICAgY29uc3QgYiA9IHRoaXMuY2l0eU1hcC5nZXQoY29ycmlkb3IudG8pITtcbiAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogaW52ICogaW52ICogYS54ICsgMiAqIGludiAqIHQgKiBjb3JyaWRvci5jdHJsLnggKyB0ICogdCAqIGIueCxcbiAgICAgIHk6IGludiAqIGludiAqIGEueSArIDIgKiBpbnYgKiB0ICogY29ycmlkb3IuY3RybC55ICsgdCAqIHQgKiBiLnksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0aW9uc09uQ29ycmlkb3IoY29ycmlkb3JJZDogc3RyaW5nKTogWWFtU3RhdGlvbltdIHtcbiAgICByZXR1cm4gdGhpcy5zdGF0aW9uc1xuICAgICAgLmZpbHRlcigocykgPT4gcy5jb3JyaWRvcklkID09PSBjb3JyaWRvcklkKVxuICAgICAgLnNvcnQoKGEsIGIpID0+IGEudCAtIGIudCk7XG4gIH1cblxuICBwdWJsaWMgcHJvamVjdFBvaW50VG9Db3JyaWRvcih3b3JsZFg6IG51bWJlciwgd29ybGRZOiBudW1iZXIsIG1heERpc3RQeCA9IDQyKTogQ29ycmlkb3JQcm9qZWN0aW9uIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IENvcnJpZG9yUHJvamVjdGlvbiB8IG51bGwgPSBudWxsO1xuICAgIGNvbnN0IG9wdEttID0gdGhpcy5nZXRPcHRpbWFsU3BhY2luZ0ttKCk7XG5cbiAgICBmb3IgKGNvbnN0IGNvcnJpZG9yIG9mIENPUlJJRE9SUykge1xuICAgICAgY29uc3Qgc2FtcGxlcyA9IDM2O1xuICAgICAgZm9yIChsZXQgaSA9IDI7IGkgPD0gc2FtcGxlcyAtIDI7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gaSAvIHNhbXBsZXM7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLmV2YWxDb3JyaWRvcihjb3JyaWRvciwgdCk7XG4gICAgICAgIGNvbnN0IGR4ID0gcC54IC0gd29ybGRYO1xuICAgICAgICBjb25zdCBkeSA9IHAueSAtIHdvcmxkWTtcbiAgICAgICAgY29uc3QgZGlzdFB4ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBpZiAoZGlzdFB4IDw9IG1heERpc3RQeCAmJiAoIWJlc3QgfHwgZGlzdFB4IDwgYmVzdC5kaXN0UHgpKSB7XG4gICAgICAgICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmdldFN0YXRpb25zT25Db3JyaWRvcihjb3JyaWRvci5pZCk7XG4gICAgICAgICAgbGV0IGxlZnRUID0gMDtcbiAgICAgICAgICBsZXQgcmlnaHRUID0gMTtcbiAgICAgICAgICBmb3IgKGNvbnN0IHN0IG9mIGV4aXN0aW5nKSB7XG4gICAgICAgICAgICBpZiAoc3QudCA8PSB0ICYmIHN0LnQgPiBsZWZ0VCkgbGVmdFQgPSBzdC50O1xuICAgICAgICAgICAgaWYgKHN0LnQgPj0gdCAmJiBzdC50IDwgcmlnaHRUKSByaWdodFQgPSBzdC50O1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCBsZWZ0R2FwS20gPSBNYXRoLnJvdW5kKCh0IC0gbGVmdFQpICogY29ycmlkb3IubGVuZ3RoS20pO1xuICAgICAgICAgIGNvbnN0IHJpZ2h0R2FwS20gPSBNYXRoLnJvdW5kKChyaWdodFQgLSB0KSAqIGNvcnJpZG9yLmxlbmd0aEttKTtcbiAgICAgICAgICBjb25zdCB0b29DbG9zZSA9IGxlZnRHYXBLbSA8IDE2IHx8IHJpZ2h0R2FwS20gPCAxNjtcbiAgICAgICAgICBjb25zdCBpc09wdGltYWwgPSAhdG9vQ2xvc2UgJiYgbGVmdEdhcEttIDw9IG9wdEttICYmIHJpZ2h0R2FwS20gPD0gb3B0S207XG4gICAgICAgICAgYmVzdCA9IHtcbiAgICAgICAgICAgIGNvcnJpZG9yLFxuICAgICAgICAgICAgdCxcbiAgICAgICAgICAgIHg6IHAueCxcbiAgICAgICAgICAgIHk6IHAueSxcbiAgICAgICAgICAgIGRpc3RQeCxcbiAgICAgICAgICAgIGxlZnRHYXBLbSxcbiAgICAgICAgICAgIHJpZ2h0R2FwS20sXG4gICAgICAgICAgICB0b29DbG9zZSxcbiAgICAgICAgICAgIGlzT3B0aW1hbCxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRTdGF0aW9uSW50ZXJuYWwoY29ycmlkb3JJZDogc3RyaW5nLCB0OiBudW1iZXIsIHdhcm06IGJvb2xlYW4pOiBZYW1TdGF0aW9uIHtcbiAgICBjb25zdCBjb3JyaWRvciA9IHRoaXMuY29ycmlkb3JNYXAuZ2V0KGNvcnJpZG9ySWQpITtcbiAgICBjb25zdCBwb3MgPSB0aGlzLmV2YWxDb3JyaWRvcihjb3JyaWRvciwgdCk7XG4gICAgY29uc3Qgc3RhdGlvbjogWWFtU3RhdGlvbiA9IHtcbiAgICAgIGlkOiBgeWFtXyR7dGhpcy5uZXh0SWQrK31gLFxuICAgICAgY29ycmlkb3JJZCxcbiAgICAgIHQsXG4gICAgICB4OiBwb3MueCxcbiAgICAgIHk6IHBvcy55LFxuICAgICAgd2FybSxcbiAgICAgIGJ1aWx0QXRTZWM6IHRoaXMuZWxhcHNlZFNlYyxcbiAgICB9O1xuICAgIHRoaXMuc3RhdGlvbnMucHVzaChzdGF0aW9uKTtcbiAgICByZXR1cm4gc3RhdGlvbjtcbiAgfVxuXG4gIHB1YmxpYyBwbGFjZVN0YXRpb24oY29ycmlkb3JJZDogc3RyaW5nLCB0OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnNpbHZlciA8IFNUQVRJT05fQ09TVCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvcnJpZG9yID0gdGhpcy5jb3JyaWRvck1hcC5nZXQoY29ycmlkb3JJZCk7XG4gICAgaWYgKCFjb3JyaWRvcikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNsYW1wZWRUID0gTWF0aC5tYXgoMC4wOCwgTWF0aC5taW4oMC45MiwgdCkpO1xuXG4gICAgLy8gUHJldmVudCBvdmVybGFwcGluZyBleGlzdGluZyBzdGF0aW9uc1xuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5nZXRTdGF0aW9uc09uQ29ycmlkb3IoY29ycmlkb3JJZCk7XG4gICAgZm9yIChjb25zdCBzdCBvZiBleGlzdGluZykge1xuICAgICAgaWYgKE1hdGguYWJzKHN0LnQgLSBjbGFtcGVkVCkgKiBjb3JyaWRvci5sZW5ndGhLbSA8IDE1KSB7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNpbHZlciAtPSBTVEFUSU9OX0NPU1Q7XG4gICAgY29uc3Qgc3RhdGlvbiA9IHRoaXMuYWRkU3RhdGlvbkludGVybmFsKGNvcnJpZG9ySWQsIGNsYW1wZWRULCBmYWxzZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0aW9uQnVpbHQnLCBzdGF0aW9uKTtcbiAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nVGV4dCcsIHN0YXRpb24ueCwgc3RhdGlvbi55IC0gMjQsICdZYW0gU3RhdGlvbiBCdWlsdCEnLCAnI2Y0Y2Q2MycpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB1cGdyYWRlU3RhdGlvbihzdGF0aW9uSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnN0YXRpb25zLmZpbmQoKHMpID0+IHMuaWQgPT09IHN0YXRpb25JZCk7XG4gICAgaWYgKCFzdCB8fCBzdC53YXJtKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc2lsdmVyIDwgV0FSTV9VUEdSQURFX0NPU1QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc2lsdmVyIC09IFdBUk1fVVBHUkFERV9DT1NUO1xuICAgIHN0Lndhcm0gPSB0cnVlO1xuICAgIHRoaXMucHJlc3RpZ2UgKz0gMzU7XG4gICAgdGhpcy5lbWl0KCdzdGF0aW9uVXBncmFkZWQnLCBzdCk7XG4gICAgdGhpcy5lbWl0KCdmbG9hdGluZ1RleHQnLCBzdC54LCBzdC55IC0gMjYsICdXYXJtIEhlYXJ0aCBVcGdyYWRlZCEnLCAnI2ZmYmU1NScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q29ycmlkb3JMZWdzKGNvcnJpZG9yOiBDb3JyaWRvciwgcmV2ZXJzZWQ6IGJvb2xlYW4pOiBSb3V0ZUxlZ1tdIHtcbiAgICBjb25zdCBzdGF0aW9ucyA9IHRoaXMuZ2V0U3RhdGlvbnNPbkNvcnJpZG9yKGNvcnJpZG9yLmlkKTtcbiAgICBjb25zdCBwb2ludHM6IHsgdDogbnVtYmVyOyB3YXJtOiBib29sZWFuIH1bXSA9IFtcbiAgICAgIHsgdDogMCwgd2FybTogdHJ1ZSB9LCAvLyBDaXRpZXMgYWx3YXlzIGhhdmUgd2FybSBzdGFibGVzXG4gICAgICAuLi5zdGF0aW9ucy5tYXAoKHMpID0+ICh7IHQ6IHMudCwgd2FybTogcy53YXJtIH0pKSxcbiAgICAgIHsgdDogMSwgd2FybTogdHJ1ZSB9LFxuICAgIF07XG4gICAgaWYgKHJldmVyc2VkKSBwb2ludHMucmV2ZXJzZSgpO1xuXG4gICAgY29uc3Qgb3B0S20gPSB0aGlzLmdldE9wdGltYWxTcGFjaW5nS20oKTtcbiAgICBjb25zdCBsZWdzOiBSb3V0ZUxlZ1tdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwb2ludHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gcG9pbnRzW2ldO1xuICAgICAgY29uc3QgYiA9IHBvaW50c1tpICsgMV07XG4gICAgICBjb25zdCBsZW5ndGhLbSA9IE1hdGguYWJzKGIudCAtIGEudCkgKiBjb3JyaWRvci5sZW5ndGhLbTtcbiAgICAgIGNvbnN0IGlzT3B0aW1hbFNwYWNpbmcgPSBsZW5ndGhLbSA8PSBvcHRLbTtcbiAgICAgIC8vIFByb3RlY3RlZCBmcm9tIGJsaXp6YXJkIGlmIGVpdGhlciBlbmRwb2ludCBzdGF0aW9uIGlzIHdhcm0tdXBncmFkZWQgKG9yIGEgY2l0eSB3aGVuIDw9IDY1IGttKVxuICAgICAgY29uc3Qgd2FybVByb3RlY3RlZCA9IChhLndhcm0gJiYgYi53YXJtKSB8fCAobGVuZ3RoS20gPD0gb3B0S20gJiYgKGEud2FybSB8fCBiLndhcm0pKTtcbiAgICAgIGxlZ3MucHVzaCh7XG4gICAgICAgIGNvcnJpZG9ySWQ6IGNvcnJpZG9yLmlkLFxuICAgICAgICByZXZlcnNlZCxcbiAgICAgICAgc3RhcnRUOiBhLnQsXG4gICAgICAgIGVuZFQ6IGIudCxcbiAgICAgICAgbGVuZ3RoS20sXG4gICAgICAgIGlzT3B0aW1hbFNwYWNpbmcsXG4gICAgICAgIHdhcm1Qcm90ZWN0ZWQsXG4gICAgICAgIHJlZ2lvbjogY29ycmlkb3IucmVnaW9uLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHJldHVybiBsZWdzO1xuICB9XG5cbiAgcHVibGljIGVzdGltYXRlQ29ycmlkb3JXZWVrcyhjb3JyaWRvcjogQ29ycmlkb3IpOiBudW1iZXIge1xuICAgIGNvbnN0IGxlZ3MgPSB0aGlzLmdldENvcnJpZG9yTGVncyhjb3JyaWRvciwgZmFsc2UpO1xuICAgIGxldCB3ZWVrcyA9IDA7XG4gICAgZm9yIChjb25zdCBsZWcgb2YgbGVncykge1xuICAgICAgY29uc3QgbXVsdCA9IHRoaXMuZ2V0TGVnU3BlZWRGYWN0b3IobGVnLCBmYWxzZSk7XG4gICAgICB3ZWVrcyArPSBsZWcubGVuZ3RoS20gLyAoQkFTRV9TUEVFRF9LTV9QRVJfV0VFSyAqIG11bHQpO1xuICAgIH1cbiAgICByZXR1cm4gd2Vla3M7XG4gIH1cblxuICBwcml2YXRlIGdldExlZ1NwZWVkRmFjdG9yKGxlZzogUm91dGVMZWcsIGluQWN0aXZlQmxpenphcmQ6IGJvb2xlYW4pOiBudW1iZXIge1xuICAgIGxldCBmYWN0b3IgPSAxLjAgKyB0aGlzLmdldE1vdW50U3BlZWRCb251cygpO1xuICAgIGlmIChsZWcubGVuZ3RoS20gPiBUSVJFRF9TUEFDSU5HX0tNKSB7XG4gICAgICBmYWN0b3IgKj0gMC4zODtcbiAgICB9IGVsc2UgaWYgKCFsZWcuaXNPcHRpbWFsU3BhY2luZykge1xuICAgICAgZmFjdG9yICo9IDAuNjU7XG4gICAgfVxuICAgIGlmIChpbkFjdGl2ZUJsaXp6YXJkICYmICFsZWcud2FybVByb3RlY3RlZCkge1xuICAgICAgY29uc3QgcGVuYWx0eSA9IDAuNTUgKiAoMSAtIHRoaXMuZ2V0TW91bnRCbGl6emFyZFJlc2lzdCgpKTtcbiAgICAgIGZhY3RvciAqPSAxIC0gcGVuYWx0eTtcbiAgICB9XG4gICAgcmV0dXJuIE1hdGgubWF4KDAuMjIsIGZhY3Rvcik7XG4gIH1cblxuICBwdWJsaWMgZmluZEJlc3RSb3V0ZShmcm9tOiBDaXR5SWQsIHRvOiBDaXR5SWQpOiBSb3V0ZUxlZ1tdIHtcbiAgICAvLyBEaWprc3RyYSBvdmVyIGNpdGllcyB3ZWlnaHRlZCBieSBlc3RpbWF0ZWQgdHJhdmVsIHdlZWtzXG4gICAgY29uc3QgZGlzdCA9IG5ldyBNYXA8Q2l0eUlkLCBudW1iZXI+KCk7XG4gICAgY29uc3QgcHJldiA9IG5ldyBNYXA8Q2l0eUlkLCB7IGNpdHk6IENpdHlJZDsgY29ycmlkb3I6IENvcnJpZG9yOyByZXZlcnNlZDogYm9vbGVhbiB9PigpO1xuICAgIGNvbnN0IHZpc2l0ZWQgPSBuZXcgU2V0PENpdHlJZD4oKTtcblxuICAgIGZvciAoY29uc3QgYyBvZiBDSVRJRVMpIGRpc3Quc2V0KGMuaWQsIEluZmluaXR5KTtcbiAgICBkaXN0LnNldChmcm9tLCAwKTtcblxuICAgIHdoaWxlICh2aXNpdGVkLnNpemUgPCBDSVRJRVMubGVuZ3RoKSB7XG4gICAgICBsZXQgY3VycmVudDogQ2l0eUlkIHwgbnVsbCA9IG51bGw7XG4gICAgICBsZXQgYmVzdEQgPSBJbmZpbml0eTtcbiAgICAgIGZvciAoY29uc3QgW2NpZCwgZF0gb2YgZGlzdC5lbnRyaWVzKCkpIHtcbiAgICAgICAgaWYgKCF2aXNpdGVkLmhhcyhjaWQpICYmIGQgPCBiZXN0RCkge1xuICAgICAgICAgIGJlc3REID0gZDtcbiAgICAgICAgICBjdXJyZW50ID0gY2lkO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIWN1cnJlbnQgfHwgY3VycmVudCA9PT0gdG8pIGJyZWFrO1xuICAgICAgdmlzaXRlZC5hZGQoY3VycmVudCk7XG5cbiAgICAgIGZvciAoY29uc3QgY29ycmlkb3Igb2YgQ09SUklET1JTKSB7XG4gICAgICAgIGxldCBuZWlnaGJvcjogQ2l0eUlkIHwgbnVsbCA9IG51bGw7XG4gICAgICAgIGxldCByZXZlcnNlZCA9IGZhbHNlO1xuICAgICAgICBpZiAoY29ycmlkb3IuZnJvbSA9PT0gY3VycmVudCkge1xuICAgICAgICAgIG5laWdoYm9yID0gY29ycmlkb3IudG87XG4gICAgICAgICAgcmV2ZXJzZWQgPSBmYWxzZTtcbiAgICAgICAgfSBlbHNlIGlmIChjb3JyaWRvci50byA9PT0gY3VycmVudCkge1xuICAgICAgICAgIG5laWdoYm9yID0gY29ycmlkb3IuZnJvbTtcbiAgICAgICAgICByZXZlcnNlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKCFuZWlnaGJvciB8fCB2aXNpdGVkLmhhcyhuZWlnaGJvcikpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCB3ID0gdGhpcy5lc3RpbWF0ZUNvcnJpZG9yV2Vla3MoY29ycmlkb3IpO1xuICAgICAgICBjb25zdCBhbHQgPSBiZXN0RCArIHc7XG4gICAgICAgIGlmIChhbHQgPCAoZGlzdC5nZXQobmVpZ2hib3IpID8/IEluZmluaXR5KSkge1xuICAgICAgICAgIGRpc3Quc2V0KG5laWdoYm9yLCBhbHQpO1xuICAgICAgICAgIHByZXYuc2V0KG5laWdoYm9yLCB7IGNpdHk6IGN1cnJlbnQsIGNvcnJpZG9yLCByZXZlcnNlZCB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGNoYWluOiB7IGNvcnJpZG9yOiBDb3JyaWRvcjsgcmV2ZXJzZWQ6IGJvb2xlYW4gfVtdID0gW107XG4gICAgbGV0IGN1cjogQ2l0eUlkID0gdG87XG4gICAgd2hpbGUgKGN1ciAhPT0gZnJvbSkge1xuICAgICAgY29uc3Qgc3RlcCA9IHByZXYuZ2V0KGN1cik7XG4gICAgICBpZiAoIXN0ZXApIGJyZWFrO1xuICAgICAgY2hhaW4udW5zaGlmdCh7IGNvcnJpZG9yOiBzdGVwLmNvcnJpZG9yLCByZXZlcnNlZDogc3RlcC5yZXZlcnNlZCB9KTtcbiAgICAgIGN1ciA9IHN0ZXAuY2l0eTtcbiAgICB9XG5cbiAgICBjb25zdCBhbGxMZWdzOiBSb3V0ZUxlZ1tdID0gW107XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIGNoYWluKSB7XG4gICAgICBhbGxMZWdzLnB1c2goLi4udGhpcy5nZXRDb3JyaWRvckxlZ3MoaXRlbS5jb3JyaWRvciwgaXRlbS5yZXZlcnNlZCkpO1xuICAgIH1cbiAgICByZXR1cm4gYWxsTGVncztcbiAgfVxuXG4gIHB1YmxpYyBpc3N1ZURpc3BhdGNoKGRpc3BhdGNoSWQ6IHN0cmluZywgcGFpemE6IFBhaXphVGllcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5kaXNwYXRjaGVzLmZpbmRJbmRleCgoZCkgPT4gZC5pZCA9PT0gZGlzcGF0Y2hJZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcblxuICAgIGlmIChwYWl6YSA9PT0gJ2dvbGQnKSB7XG4gICAgICBpZiAoIXRoaXMuZ29sZFVubG9ja2VkKSByZXR1cm4gZmFsc2U7XG4gICAgICBpZiAodGhpcy5nb2xkU2VhbHMgPD0gMCAmJiB0aGlzLnNpbHZlciA8IEdPTERfUEFJWkFfQk9OVVNfQ09TVCkgcmV0dXJuIGZhbHNlO1xuICAgICAgaWYgKHRoaXMuZ29sZFNlYWxzID4gMCkge1xuICAgICAgICB0aGlzLmdvbGRTZWFscyAtPSAxO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zaWx2ZXIgLT0gR09MRF9QQUlaQV9CT05VU19DT1NUO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGRpc3BhdGNoID0gdGhpcy5kaXNwYXRjaGVzLnNwbGljZShpZHgsIDEpWzBdO1xuICAgIGNvbnN0IGxlZ3MgPSB0aGlzLmZpbmRCZXN0Um91dGUoZGlzcGF0Y2guZnJvbSwgZGlzcGF0Y2gudG8pO1xuICAgIGlmIChsZWdzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3Qgc3RhcnRDaXR5ID0gdGhpcy5jaXR5TWFwLmdldChkaXNwYXRjaC5mcm9tKSE7XG4gICAgY29uc3QgcmlkZXI6IEFjdGl2ZVJpZGVyID0ge1xuICAgICAgaWQ6IGByaWRlcl8ke3RoaXMubmV4dElkKyt9YCxcbiAgICAgIGRpc3BhdGNoSWQ6IGRpc3BhdGNoLmlkLFxuICAgICAgdGl0bGU6IGRpc3BhdGNoLnRpdGxlLFxuICAgICAgZnJvbTogZGlzcGF0Y2guZnJvbSxcbiAgICAgIHRvOiBkaXNwYXRjaC50byxcbiAgICAgIHBhaXphLFxuICAgICAgbGVncyxcbiAgICAgIGN1cnJlbnRMZWdJbmRleDogMCxcbiAgICAgIGxlZ1Byb2dyZXNzOiAwLFxuICAgICAgeDogc3RhcnRDaXR5LngsXG4gICAgICB5OiBzdGFydENpdHkueSxcbiAgICAgIGZhY2luZ0xlZnQ6IGZhbHNlLFxuICAgICAgZWxhcHNlZFdlZWtzOiAwLFxuICAgICAgZGVhZGxpbmVXZWVrczogZGlzcGF0Y2gucmVtYWluaW5nV2Vla3MsXG4gICAgICBoaXN0b3JpY2FsV2Vla3M6IGRpc3BhdGNoLmhpc3RvcmljYWxXZWVrcyxcbiAgICAgIHJld2FyZFNpbHZlcjogcGFpemEgPT09ICdnb2xkJyA/IE1hdGgucm91bmQoZGlzcGF0Y2gucmV3YXJkU2lsdmVyICogMS4yNSkgOiBkaXNwYXRjaC5yZXdhcmRTaWx2ZXIsXG4gICAgICByZXdhcmRQcmVzdGlnZTogcGFpemEgPT09ICdnb2xkJyA/IE1hdGgucm91bmQoZGlzcGF0Y2gucmV3YXJkUHJlc3RpZ2UgKiAxLjUpIDogZGlzcGF0Y2gucmV3YXJkUHJlc3RpZ2UsXG4gICAgICBzcGVlZE11bHRpcGxpZXI6IHBhaXphID09PSAnZ29sZCcgPyAxLjQ1IDogMS4wLFxuICAgICAgaW5CbGl6emFyZDogZmFsc2UsXG4gICAgICBleGhhdXN0ZWQ6IGZhbHNlLFxuICAgIH07XG5cbiAgICB0aGlzLnJpZGVycy5wdXNoKHJpZGVyKTtcbiAgICB0aGlzLmVtaXQoJ3JpZGVyRGlzcGF0Y2hlZCcsIHJpZGVyKTtcbiAgICB0aGlzLmVtaXQoXG4gICAgICAnZmxvYXRpbmdUZXh0JyxcbiAgICAgIHN0YXJ0Q2l0eS54LFxuICAgICAgc3RhcnRDaXR5LnkgLSAyOCxcbiAgICAgIHBhaXphID09PSAnZ29sZCcgPyAnR29sZCBQYWl6YSBQcmlvcml0eSEnIDogJ1NpbHZlciBQYWl6YSBJc3N1ZWQnLFxuICAgICAgcGFpemEgPT09ICdnb2xkJyA/ICcjZjRjZDYzJyA6ICcjZTRlZGY1J1xuICAgICk7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGdldE5ldHdvcmtDb3ZlcmFnZVBjdCgpOiBudW1iZXIge1xuICAgIGxldCB0b3RhbEttID0gMDtcbiAgICBsZXQgb3B0aW1hbEttID0gMDtcbiAgICBmb3IgKGNvbnN0IGNvcnJpZG9yIG9mIENPUlJJRE9SUykge1xuICAgICAgdG90YWxLbSArPSBjb3JyaWRvci5sZW5ndGhLbTtcbiAgICAgIGNvbnN0IGxlZ3MgPSB0aGlzLmdldENvcnJpZG9yTGVncyhjb3JyaWRvciwgZmFsc2UpO1xuICAgICAgZm9yIChjb25zdCBsZWcgb2YgbGVncykge1xuICAgICAgICBpZiAobGVnLmlzT3B0aW1hbFNwYWNpbmcpIHtcbiAgICAgICAgICBvcHRpbWFsS20gKz0gbGVnLmxlbmd0aEttO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0b3RhbEttID4gMCA/IE1hdGgucm91bmQoKG9wdGltYWxLbSAvIHRvdGFsS20pICogMTAwKSA6IDA7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckJsaXp6YXJkKGZvcmNlZFJlZ2lvbj86IFJlZ2lvbklkKTogdm9pZCB7XG4gICAgY29uc3QgcmVnaW9uczogUmVnaW9uSWRbXSA9IFsnY2VudHJhbCcsICdlYXN0JywgJ3dlc3QnXTtcbiAgICBjb25zdCByZWdpb24gPSBmb3JjZWRSZWdpb24gPz8gcmVnaW9uc1tNYXRoLmZsb29yKHRoaXMucmFuZCgpICogcmVnaW9ucy5sZW5ndGgpXTtcbiAgICB0aGlzLmJsaXp6YXJkID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgcmVnaW9uLFxuICAgICAgcmVnaW9uTGFiZWw6IFJFR0lPTl9MQUJFTFNbcmVnaW9uXSxcbiAgICAgIHJlbWFpbmluZ1NlYzogMjIsXG4gICAgICBkdXJhdGlvblNlYzogMjIsXG4gICAgICBpbnRlbnNpdHk6IDAuMSxcbiAgICB9O1xuICAgIHRoaXMuZW1pdCgnYmxpenphcmRTdGFydGVkJywgdGhpcy5ibGl6emFyZCk7XG4gICAgaWYgKCF0aGlzLnNlZW5Qb3B1cHMuaGFzKCdibGl6emFyZCcpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJFZHVQb3B1cCgnYmxpenphcmQnKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckVkdVBvcHVwKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBkYXRhID0gRURVX1BPUFVQU1tpZF07XG4gICAgaWYgKCFkYXRhIHx8IHRoaXMuc2VlblBvcHVwcy5oYXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuUG9wdXBzLmFkZChpZCk7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IGRhdGE7XG4gICAgdGhpcy5lbWl0KCdwb3B1cFRyaWdnZXJlZCcsIGRhdGEpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRGlzcGF0Y2hJZk5lZWRlZChmb3JjZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID4gMCAmJiB0aGlzLnR1dG9yaWFsU3RlcCA8IDQpIHJldHVybjtcbiAgICBjb25zdCBtYXhDb25jdXJyZW50ID0gdGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkID49IDUgPyAzIDogMjtcbiAgICBpZiAoIWZvcmNlICYmIHRoaXMuZGlzcGF0Y2hlcy5sZW5ndGggPj0gbWF4Q29uY3VycmVudCkgcmV0dXJuO1xuXG4gICAgLy8gVW5sb2NrIHdpZGVyIEV1cmFzaWEgcHJvZ3Jlc3NpdmVseSBhcyBwbGF5ZXIgY29tcGxldGVzIGRlbGl2ZXJpZXNcbiAgICBjb25zdCBhY3RpdmVQb29sOiBDaXR5SWRbXSA9XG4gICAgICB0aGlzLmRlbGl2ZXJpZXNDb21wbGV0ZWQgPCAyXG4gICAgICAgID8gWydrYXJha29ydW0nLCAnc2FtYXJrYW5kJywgJ2toYW5iYWxpcSddXG4gICAgICAgIDogdGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkIDwgNVxuICAgICAgICA/IFsna2FyYWtvcnVtJywgJ3NhbWFya2FuZCcsICdraGFuYmFsaXEnLCAnc2FyYWknLCAndGFicml6J11cbiAgICAgICAgOiBbJ2J1ZGFwZXN0JywgJ3NhcmFpJywgJ3RhYnJpeicsICdzYW1hcmthbmQnLCAna2FyYWtvcnVtJywgJ2toYW5iYWxpcScsICdnYWVneWVvbmcnXTtcblxuICAgIGxldCBmcm9tID0gYWN0aXZlUG9vbFtNYXRoLmZsb29yKHRoaXMucmFuZCgpICogYWN0aXZlUG9vbC5sZW5ndGgpXTtcbiAgICBsZXQgdG8gPSBhY3RpdmVQb29sW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBhY3RpdmVQb29sLmxlbmd0aCldO1xuICAgIGxldCBndWFyZCA9IDA7XG4gICAgd2hpbGUgKHRvID09PSBmcm9tICYmIGd1YXJkIDwgMTIpIHtcbiAgICAgIHRvID0gYWN0aXZlUG9vbFtNYXRoLmZsb29yKHRoaXMucmFuZCgpICogYWN0aXZlUG9vbC5sZW5ndGgpXTtcbiAgICAgIGd1YXJkKys7XG4gICAgfVxuICAgIGlmICh0byA9PT0gZnJvbSkgdG8gPSAnc2FtYXJrYW5kJztcblxuICAgIGNvbnN0IHRlbXBsYXRlID0gRElTUEFUQ0hfVEVNUExBVEVTW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBESVNQQVRDSF9URU1QTEFURVMubGVuZ3RoKV07XG4gICAgY29uc3QgbGVncyA9IHRoaXMuZmluZEJlc3RSb3V0ZShmcm9tLCB0byk7XG4gICAgY29uc3QgdG90YWxLbSA9IGxlZ3MucmVkdWNlKChhY2MsIGwpID0+IGFjYyArIGwubGVuZ3RoS20sIDApO1xuICAgIGNvbnN0IGlkZWFsV2Vla3MgPSB0b3RhbEttIC8gQkFTRV9TUEVFRF9LTV9QRVJfV0VFSztcbiAgICBjb25zdCBkZWFkbGluZVdlZWtzID0gTWF0aC5tYXgoNC41LCBNYXRoLnJvdW5kKChpZGVhbFdlZWtzICogMi4xNSAqIHRlbXBsYXRlLnVyZ2VuY3lGYWN0b3IpICogMTApIC8gMTApO1xuICAgIGNvbnN0IGhpc3RvcmljYWxXZWVrcyA9IE1hdGgucm91bmQoaWRlYWxXZWVrcyAqIDUuMiArIDYpO1xuXG4gICAgdGhpcy5kaXNwYXRjaGVzLnB1c2goe1xuICAgICAgaWQ6IGBkaXNwXyR7dGhpcy5uZXh0SWQrK31gLFxuICAgICAgdGl0bGU6IHRlbXBsYXRlLnRpdGxlLFxuICAgICAgY2FyZ286IHRlbXBsYXRlLmNhcmdvLFxuICAgICAgZnJvbSxcbiAgICAgIHRvLFxuICAgICAgZGVhZGxpbmVXZWVrcyxcbiAgICAgIHJlbWFpbmluZ1dlZWtzOiBkZWFkbGluZVdlZWtzLFxuICAgICAgaGlzdG9yaWNhbFdlZWtzLFxuICAgICAgcmV3YXJkU2lsdmVyOiB0ZW1wbGF0ZS5yZXdhcmRTaWx2ZXIgKyBNYXRoLnJvdW5kKHRvdGFsS20gKiAwLjA4KSxcbiAgICAgIHJld2FyZFByZXN0aWdlOiB0ZW1wbGF0ZS5yZXdhcmRQcmVzdGlnZSArIE1hdGgucm91bmQodG90YWxLbSAqIDAuMTUpLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChyYXdEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNFZmZlY3RpdmVseVBhdXNlZCgpKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihyYXdEdCwgMC4xKSAqIHRoaXMuc3BlZWRNdWx0aXBsaWVyO1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcbiAgICBjb25zdCBkZWx0YVdlZWtzID0gZHQgKiBXRUVLU19QRVJfUkVBTF9TRUNPTkQ7XG5cbiAgICAvLyBHb2xkIHNlYWwgcmVjaGFyZ2VcbiAgICBpZiAodGhpcy5nb2xkVW5sb2NrZWQgJiYgdGhpcy5nb2xkU2VhbHMgPCB0aGlzLm1heEdvbGRTZWFscykge1xuICAgICAgY29uc3QgcmVjaGFyZ2VUaW1lID0gdGhpcy51bmxvY2tlZE1vdW50SWRzLmhhcygnZmVyZ2FuYV9zd2lmdGZvb3QnKSA/IDE2IDogMjI7XG4gICAgICB0aGlzLmdvbGRTZWFsUmVjaGFyZ2VTZWMgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5nb2xkU2VhbFJlY2hhcmdlU2VjID49IHJlY2hhcmdlVGltZSkge1xuICAgICAgICB0aGlzLmdvbGRTZWFsUmVjaGFyZ2VTZWMgPSAwO1xuICAgICAgICB0aGlzLmdvbGRTZWFscyArPSAxO1xuICAgICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJsaXp6YXJkIGxpZmVjeWNsZVxuICAgIGlmICh0aGlzLmJsaXp6YXJkLmFjdGl2ZSkge1xuICAgICAgdGhpcy5ibGl6emFyZC5yZW1haW5pbmdTZWMgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5ibGl6emFyZC5yZW1haW5pbmdTZWMgPiAyLjUpIHtcbiAgICAgICAgdGhpcy5ibGl6emFyZC5pbnRlbnNpdHkgPSBNYXRoLm1pbigxLCB0aGlzLmJsaXp6YXJkLmludGVuc2l0eSArIGR0ICogMC45KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYmxpenphcmQuaW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5ibGl6emFyZC5yZW1haW5pbmdTZWMgLyAyLjUpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmxpenphcmQucmVtYWluaW5nU2VjIDw9IDApIHtcbiAgICAgICAgdGhpcy5ibGl6emFyZC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5ibGl6emFyZC5pbnRlbnNpdHkgPSAwO1xuICAgICAgICB0aGlzLmJsaXp6YXJkQ29vbGRvd25TZWMgPSAyOCArIHRoaXMucmFuZCgpICogMTQ7XG4gICAgICAgIHRoaXMuZW1pdCgnYmxpenphcmRFbmRlZCcpO1xuICAgICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkID49IDMpIHtcbiAgICAgIHRoaXMuYmxpenphcmRDb29sZG93blNlYyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmJsaXp6YXJkQ29vbGRvd25TZWMgPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJCbGl6emFyZCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwYXduIG5ldyBkaXNwYXRjaGVzXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID49IDQpIHtcbiAgICAgIHRoaXMuZGlzcGF0Y2hDb29sZG93blNlYyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmRpc3BhdGNoQ29vbGRvd25TZWMgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXduRGlzcGF0Y2hJZk5lZWRlZCgpO1xuICAgICAgICB0aGlzLmRpc3BhdGNoQ29vbGRvd25TZWMgPSB0aGlzLmRpc3BhdGNoZXMubGVuZ3RoID09PSAwID8gMi41IDogOC41O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRpY2sgcGVuZGluZyBkaXNwYXRjaCBkZWFkbGluZXMgKGRvbid0IGV4cGlyZSBkdXJpbmcgdHV0b3JpYWwpXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID49IDQpIHtcbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLmRpc3BhdGNoZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgZCA9IHRoaXMuZGlzcGF0Y2hlc1tpXTtcbiAgICAgICAgZC5yZW1haW5pbmdXZWVrcyAtPSBkZWx0YVdlZWtzICogMC41MjtcbiAgICAgICAgaWYgKGQucmVtYWluaW5nV2Vla3MgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZGlzcGF0Y2hlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgdGhpcy5taXNzZWREZWxpdmVyaWVzICs9IDE7XG4gICAgICAgICAgdGhpcy5lbWl0KCdkZWxpdmVyeU1pc3NlZCcsIGQpO1xuICAgICAgICAgIGNvbnN0IG9yaWdpbiA9IHRoaXMuY2l0eU1hcC5nZXQoZC5mcm9tKSE7XG4gICAgICAgICAgdGhpcy5lbWl0KCdmbG9hdGluZ1RleHQnLCBvcmlnaW4ueCwgb3JpZ2luLnkgLSAyMiwgJ0Rpc3BhdGNoIEV4cGlyZWQhJywgJyNmZjc2NzYnKTtcbiAgICAgICAgICBpZiAodGhpcy5taXNzZWREZWxpdmVyaWVzID49IE1BWF9NSVNTRURfREVMSVZFUklFUyAmJiAhdGhpcy5lbmRsZXNzTW9kZSkge1xuICAgICAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBhY3RpdmUgcmlkZXJzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlkZXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByaWRlciA9IHRoaXMucmlkZXJzW2ldO1xuICAgICAgcmlkZXIuZWxhcHNlZFdlZWtzICs9IGRlbHRhV2Vla3M7XG4gICAgICBjb25zdCBsZWcgPSByaWRlci5sZWdzW3JpZGVyLmN1cnJlbnRMZWdJbmRleF07XG4gICAgICBpZiAoIWxlZykge1xuICAgICAgICB0aGlzLmNvbXBsZXRlUmlkZXJEZWxpdmVyeShpKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGluQmxpenphcmQgPSB0aGlzLmJsaXp6YXJkLmFjdGl2ZSAmJiB0aGlzLmJsaXp6YXJkLnJlZ2lvbiA9PT0gbGVnLnJlZ2lvbiAmJiAhbGVnLndhcm1Qcm90ZWN0ZWQ7XG4gICAgICByaWRlci5pbkJsaXp6YXJkID0gaW5CbGl6emFyZDtcbiAgICAgIHJpZGVyLmV4aGF1c3RlZCA9ICFsZWcuaXNPcHRpbWFsU3BhY2luZztcblxuICAgICAgY29uc3QgbGVnRmFjdG9yID0gdGhpcy5nZXRMZWdTcGVlZEZhY3RvcihsZWcsIGluQmxpenphcmQpICogcmlkZXIuc3BlZWRNdWx0aXBsaWVyO1xuICAgICAgY29uc3Qga21BZHZhbmNlZCA9IEJBU0VfU1BFRURfS01fUEVSX1dFRUsgKiBsZWdGYWN0b3IgKiBkZWx0YVdlZWtzO1xuICAgICAgY29uc3QgcHJvZ3Jlc3NEZWx0YSA9IGttQWR2YW5jZWQgLyBNYXRoLm1heCgxMCwgbGVnLmxlbmd0aEttKTtcbiAgICAgIHJpZGVyLmxlZ1Byb2dyZXNzICs9IHByb2dyZXNzRGVsdGE7XG5cbiAgICAgIGNvbnN0IGNvcnJpZG9yID0gdGhpcy5jb3JyaWRvck1hcC5nZXQobGVnLmNvcnJpZG9ySWQpITtcbiAgICAgIGNvbnN0IHByZXZYID0gcmlkZXIueDtcblxuICAgICAgaWYgKHJpZGVyLmxlZ1Byb2dyZXNzID49IDEpIHtcbiAgICAgICAgcmlkZXIuY3VycmVudExlZ0luZGV4ICs9IDE7XG4gICAgICAgIHJpZGVyLmxlZ1Byb2dyZXNzID0gMDtcblxuICAgICAgICBpZiAocmlkZXIuY3VycmVudExlZ0luZGV4ID49IHJpZGVyLmxlZ3MubGVuZ3RoKSB7XG4gICAgICAgICAgY29uc3QgZGVzdCA9IHRoaXMuY2l0eU1hcC5nZXQocmlkZXIudG8pITtcbiAgICAgICAgICByaWRlci54ID0gZGVzdC54O1xuICAgICAgICAgIHJpZGVyLnkgPSBkZXN0Lnk7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZVJpZGVyRGVsaXZlcnkoaSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gU3dhcHBlZCB0byBhIGZyZXNoIGhvcnNlIGF0IGEgWWFtIHN0YXRpb24gb3IgaW50ZXJtZWRpYXRlIGNpdHkhXG4gICAgICAgICAgY29uc3Qgc3dhcFBvcyA9IHRoaXMuZXZhbENvcnJpZG9yKGNvcnJpZG9yLCBsZWcuZW5kVCk7XG4gICAgICAgICAgcmlkZXIueCA9IHN3YXBQb3MueDtcbiAgICAgICAgICByaWRlci55ID0gc3dhcFBvcy55O1xuICAgICAgICAgIHRoaXMuZW1pdCgnaG9yc2VTd2FwcGVkJywgcmlkZXIsIHN3YXBQb3MueCwgc3dhcFBvcy55KTtcbiAgICAgICAgICBpZiAobGVnLmlzT3B0aW1hbFNwYWNpbmcpIHtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0Jywgc3dhcFBvcy54LCBzd2FwUG9zLnkgLSAyNCwgJ0ZyZXNoIE1vdW50IScsICcjOWJlMGE1Jyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjdXJUID0gbGVnLnN0YXJ0VCArIChsZWcuZW5kVCAtIGxlZy5zdGFydFQpICogcmlkZXIubGVnUHJvZ3Jlc3M7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZXZhbENvcnJpZG9yKGNvcnJpZG9yLCBjdXJUKTtcbiAgICAgICAgcmlkZXIueCA9IHBvcy54O1xuICAgICAgICByaWRlci55ID0gcG9zLnk7XG4gICAgICB9XG5cbiAgICAgIGlmIChNYXRoLmFicyhyaWRlci54IC0gcHJldlgpID4gMC4xNSkge1xuICAgICAgICByaWRlci5mYWNpbmdMZWZ0ID0gcmlkZXIueCA8IHByZXZYO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVSaWRlckRlbGl2ZXJ5KHJpZGVySW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJpZGVyID0gdGhpcy5yaWRlcnMuc3BsaWNlKHJpZGVySW5kZXgsIDEpWzBdO1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmNpdHlNYXAuZ2V0KHJpZGVyLnRvKSE7XG4gICAgY29uc3Qgb25UaW1lID0gcmlkZXIuZWxhcHNlZFdlZWtzIDw9IHJpZGVyLmRlYWRsaW5lV2Vla3M7XG4gICAgY29uc3Qgc3BlZWRCb251c1NpbHZlciA9IG9uVGltZSA/IDE1IDogMDtcbiAgICBjb25zdCB0b3RhbFNpbHZlciA9IHJpZGVyLnJld2FyZFNpbHZlciArIHNwZWVkQm9udXNTaWx2ZXI7XG4gICAgY29uc3QgdG90YWxQcmVzdGlnZSA9IG9uVGltZSA/IHJpZGVyLnJld2FyZFByZXN0aWdlIDogTWF0aC5yb3VuZChyaWRlci5yZXdhcmRQcmVzdGlnZSAqIDAuNjUpO1xuXG4gICAgdGhpcy5zaWx2ZXIgKz0gdG90YWxTaWx2ZXI7XG4gICAgdGhpcy5wcmVzdGlnZSArPSB0b3RhbFByZXN0aWdlO1xuICAgIHRoaXMuZGVsaXZlcmllc0NvbXBsZXRlZCArPSAxO1xuICAgIHRoaXMudG90YWxEZWxpdmVyeVdlZWtzICs9IHJpZGVyLmVsYXBzZWRXZWVrcztcbiAgICB0aGlzLnRvdGFsVHJhZGVWb2x1bWUgKz0gTWF0aC5yb3VuZCh0b3RhbFNpbHZlciAqIDEyKTtcblxuICAgIHRoaXMuZW1pdCgnZGVsaXZlcnlDb21wbGV0ZWQnLCByaWRlciwgdG90YWxTaWx2ZXIsIHRvdGFsUHJlc3RpZ2UpO1xuICAgIHRoaXMuZW1pdChcbiAgICAgICdmbG9hdGluZ1RleHQnLFxuICAgICAgZGVzdC54LFxuICAgICAgZGVzdC55IC0gMzAsXG4gICAgICBgKyR7dG90YWxTaWx2ZXJ9IFNpbHZlciAoJHtyaWRlci5lbGFwc2VkV2Vla3MudG9GaXhlZCgxKX0gd2tzISlgLFxuICAgICAgJyNmNGNkNjMnXG4gICAgKTtcblxuICAgIC8vIFR1dG9yaWFsIGNvbXBsZXRpb25cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICAgIHRoaXMuc3Bhd25EaXNwYXRjaElmTmVlZGVkKHRydWUpO1xuICAgICAgdGhpcy5kaXNwYXRjaENvb2xkb3duU2VjID0gNDtcbiAgICB9XG5cbiAgICAvLyBVbmxvY2sgR29sZCBQYWl6YSBhZnRlciAybmQgZGVsaXZlcnlcbiAgICBpZiAodGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkID49IDIgJiYgIXRoaXMuZ29sZFVubG9ja2VkKSB7XG4gICAgICB0aGlzLmdvbGRVbmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLmdvbGRTZWFscyA9IHRoaXMubWF4R29sZFNlYWxzO1xuICAgICAgdGhpcy50cmlnZ2VyRWR1UG9wdXAoJ2dvbGRfcGFpemEnKTtcbiAgICB9XG5cbiAgICAvLyBVbmxvY2sgUmFyZSBNb3VudCBCcmVlZHMgb24gbWlsZXN0b25lc1xuICAgIGZvciAoY29uc3QgYnJlZWQgb2YgTU9VTlRfQlJFRURTKSB7XG4gICAgICBpZiAodGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkID49IGJyZWVkLnVubG9ja0RlbGl2ZXJpZXMgJiYgIXRoaXMudW5sb2NrZWRNb3VudElkcy5oYXMoYnJlZWQuaWQpKSB7XG4gICAgICAgIHRoaXMudW5sb2NrZWRNb3VudElkcy5hZGQoYnJlZWQuaWQpO1xuICAgICAgICB0aGlzLmVtaXQoJ21vdW50VW5sb2NrZWQnLCBicmVlZCk7XG4gICAgICAgIHRoaXMudHJpZ2dlckVkdVBvcHVwKGBtb3VudF8ke2JyZWVkLmlkfWApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgZmlyc3QgYmxpenphcmQgc2hvcnRseSBhZnRlciAzcmQgZGVsaXZlcnlcbiAgICBpZiAodGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkID09PSAzICYmICF0aGlzLnNlZW5Qb3B1cHMuaGFzKCdibGl6emFyZCcpKSB7XG4gICAgICB0aGlzLmJsaXp6YXJkQ29vbGRvd25TZWMgPSA2O1xuICAgIH1cblxuICAgIC8vIFZpY3RvcnkgY2hlY2tcbiAgICBpZiAodGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkID49IFRBUkdFVF9ERUxJVkVSSUVTICYmICF0aGlzLmVuZGxlc3NNb2RlICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGF2Z0RlbGl2ZXJ5V2Vla3MgPVxuICAgICAgdGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkID4gMFxuICAgICAgICA/IE1hdGgucm91bmQoKHRoaXMudG90YWxEZWxpdmVyeVdlZWtzIC8gdGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkKSAqIDEwKSAvIDEwXG4gICAgICAgIDogbnVsbDtcbiAgICBjb25zdCBsZWFkUmlkZXIgPSB0aGlzLnJpZGVyc1swXTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnByZXN0aWdlLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1BWF9NSVNTRURfREVMSVZFUklFUyAtIHRoaXMubWlzc2VkRGVsaXZlcmllcyksXG4gICAgICBzaWx2ZXI6IHRoaXMuc2lsdmVyLFxuICAgICAgcHJlc3RpZ2U6IHRoaXMucHJlc3RpZ2UsXG4gICAgICBnb2xkU2VhbHM6IHRoaXMuZ29sZFNlYWxzLFxuICAgICAgbWF4R29sZFNlYWxzOiB0aGlzLm1heEdvbGRTZWFscyxcbiAgICAgIGdvbGRVbmxvY2tlZDogdGhpcy5nb2xkVW5sb2NrZWQsXG4gICAgICBkZWxpdmVyaWVzQ29tcGxldGVkOiB0aGlzLmRlbGl2ZXJpZXNDb21wbGV0ZWQsXG4gICAgICB0YXJnZXREZWxpdmVyaWVzOiBUQVJHRVRfREVMSVZFUklFUyxcbiAgICAgIG1pc3NlZERlbGl2ZXJpZXM6IHRoaXMubWlzc2VkRGVsaXZlcmllcyxcbiAgICAgIG1heE1pc3NlZERlbGl2ZXJpZXM6IE1BWF9NSVNTRURfREVMSVZFUklFUyxcbiAgICAgIGF2Z0RlbGl2ZXJ5V2Vla3MsXG4gICAgICBuZXR3b3JrQ292ZXJhZ2VQY3Q6IHRoaXMuZ2V0TmV0d29ya0NvdmVyYWdlUGN0KCksXG4gICAgICB0b3RhbFRyYWRlVm9sdW1lOiB0aGlzLnRvdGFsVHJhZGVWb2x1bWUsXG4gICAgICBzdGF0aW9uQ291bnQ6IHRoaXMuc3RhdGlvbnMubGVuZ3RoLFxuICAgICAgd2FybVN0YXRpb25Db3VudDogdGhpcy5zdGF0aW9ucy5maWx0ZXIoKHMpID0+IHMud2FybSkubGVuZ3RoLFxuICAgICAgYWN0aXZlUmlkZXJDb3VudDogdGhpcy5yaWRlcnMubGVuZ3RoLFxuICAgICAgcGVuZGluZ0Rpc3BhdGNoQ291bnQ6IHRoaXMuZGlzcGF0Y2hlcy5sZW5ndGgsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgYmxpenphcmRBY3RpdmU6IHRoaXMuYmxpenphcmQuYWN0aXZlLFxuICAgICAgYmxpenphcmRSZWdpb246IHRoaXMuYmxpenphcmQuYWN0aXZlID8gdGhpcy5ibGl6emFyZC5yZWdpb24gOiBudWxsLFxuICAgICAgdW5sb2NrZWRNb3VudHM6IEFycmF5LmZyb20odGhpcy51bmxvY2tlZE1vdW50SWRzKSxcbiAgICAgIHBhdXNlZDogdGhpcy5pc0VmZmVjdGl2ZWx5UGF1c2VkKCksXG4gICAgICBzcGVlZE11bHRpcGxpZXI6IHRoaXMuc3BlZWRNdWx0aXBsaWVyLFxuICAgICAgZW5kbGVzc01vZGU6IHRoaXMuZW5kbGVzc01vZGUsXG4gICAgICBwbGF5ZXI6IGxlYWRSaWRlciA/IHsgeDogTWF0aC5yb3VuZChsZWFkUmlkZXIueCksIHk6IE1hdGgucm91bmQobGVhZFJpZGVyLnkpIH0gOiB7IHg6IDEwMzAsIHk6IDM3MCB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHtcbiAgR0xPU1NBUllfRU5UUklFUyxcbiAgTU9VTlRfQlJFRURTLFxuICBTVEFUSU9OX0NPU1QsXG4gIFdBUk1fVVBHUkFERV9DT1NULFxufSBmcm9tICcuLi9kYXRhL3dvcmxkRGF0YSc7XG5pbXBvcnQgeyBNYXBTY2VuZSB9IGZyb20gJy4uL3NjZW5lcy9NYXBTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbS9zaW11bGF0aW9uJztcbmltcG9ydCB7IEVkdVBvcHVwRGF0YSwgTGlmZXRpbWVSZWNvcmRzLCBZYW1TdGF0aW9uIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2ltOiBHYW1lU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGdldFNjZW5lOiAoKSA9PiBNYXBTY2VuZSB8IG51bGw7XG4gIHByaXZhdGUgcmVjb3JkczogTGlmZXRpbWVSZWNvcmRzO1xuICBwcml2YXRlIHNlbGVjdGVkU3RhdGlvbjogWWFtU3RhdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3REaXNwYXRjaFJlbmRlciA9IDA7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgbWlkZGxlUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pZGRsZS1yb3cnKSE7XG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykhO1xuICBwcml2YXRlIGZyb3N0T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcm9zdC1vdmVybGF5JykhO1xuICBwcml2YXRlIGJsaXp6YXJkQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JsaXp6YXJkLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBibGl6emFyZFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmxpenphcmQtdGV4dCcpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0U3RlcExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWxhYmVsJykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuXG4gIHByaXZhdGUgaHVkU2lsdmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaWx2ZXInKSE7XG4gIHByaXZhdGUgaHVkR29sZFNlYWxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nb2xkLXNlYWxzJykhO1xuICBwcml2YXRlIGh1ZEF2Z1dlZWtzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hdmctd2Vla3MnKSE7XG4gIHByaXZhdGUgaHVkQ292ZXJhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNvdmVyYWdlJykhO1xuICBwcml2YXRlIGh1ZERlbGl2ZXJpZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRlbGl2ZXJpZXMnKSE7XG4gIHByaXZhdGUgaHVkTWlzc2VkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzZWQnKSE7XG4gIHByaXZhdGUgYWN0aXZlUmlkZXJzQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0aXZlLXJpZGVycy1jb3VudCcpITtcbiAgcHJpdmF0ZSBkaXNwYXRjaENhcmRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzcGF0Y2gtY2FyZHMnKSE7XG4gIHByaXZhdGUgbW91bnRTdHJpcEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vdW50LXN0cmlwJykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ta2lwVHV0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1za2lwLXR1dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBsYWNlTW9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxhY2UtbW9kZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN0YXRpb25Qb3BvdmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXRpb24tcG9wb3ZlcicpITtcbiAgcHJpdmF0ZSBwb3BvdmVyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9wb3Zlci1zdGF0aW9uLW5hbWUnKSE7XG4gIHByaXZhdGUgcG9wb3ZlckRlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9wb3Zlci1zdGF0aW9uLWRlc2MnKSE7XG4gIHByaXZhdGUgYnRuVXBncmFkZVdhcm0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVwZ3JhZGUtd2FybScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlUG9wb3ZlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtcG9wb3ZlcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZWR1TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LW1vZGFsJykhO1xuICBwcml2YXRlIGVkdUtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUta2lja2VyJykhO1xuICBwcml2YXRlIGVkdVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS10aXRsZScpITtcbiAgcHJpdmF0ZSBlZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICBwcml2YXRlIGVkdVZvY2FiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS12b2NhYicpITtcbiAgcHJpdmF0ZSBidG5FZHVDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZWR1LWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5U3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3Nhcnktc3RhdHMnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuQ2xvc2VHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeURvbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWRvbmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBlbmRLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWtpY2tlcicpITtcbiAgcHJpdmF0ZSBlbmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSE7XG4gIHByaXZhdGUgZW5kU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3VtbWFyeScpITtcbiAgcHJpdmF0ZSBlbmRTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3RhdHMnKSE7XG4gIHByaXZhdGUgYnRuRW5kQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZC1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkVuZFJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZC1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgc2ltOiBHYW1lU2ltdWxhdGlvbixcbiAgICBhdWRpbzogQXVkaW9NYW5hZ2VyLFxuICAgIGdldFNjZW5lOiAoKSA9PiBNYXBTY2VuZSB8IG51bGwsXG4gICAgcmVjb3JkczogTGlmZXRpbWVSZWNvcmRzXG4gICkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmdldFNjZW5lID0gZ2V0U2NlbmU7XG4gICAgdGhpcy5yZWNvcmRzID0gcmVjb3JkcztcblxuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeUxpc3QoKTtcbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgICB0aGlzLmJpbmRTaW1FdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuXG4gICAgLy8gU21vb3RoIHBlcmlvZGljIHJlZnJlc2ggZm9yIGNvdW50ZG93biBiYXJzICYgZnJvc3Qgb3ZlcmxheVxuICAgIHdpbmRvdy5zZXRJbnRlcnZhbCgoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICAgIGlmIChub3cgLSB0aGlzLmxhc3REaXNwYXRjaFJlbmRlciA+PSAyNTApIHtcbiAgICAgICAgICB0aGlzLnJlbmRlckRpc3BhdGNoZXMoKTtcbiAgICAgICAgICB0aGlzLnVwZGF0ZUZyb3N0T3ZlcmxheSgpO1xuICAgICAgICAgIHRoaXMubGFzdERpc3BhdGNoUmVuZGVyID0gbm93O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSwgMjUwKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeUxpc3QoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gR0xPU1NBUllfRU5UUklFUy5tYXAoXG4gICAgICAoZW50cnkpID0+IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7ZW50cnkudGVybX08L2Rpdj5cbiAgICAgICAgICA8ZGl2PiR7ZW50cnkuZGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgKS5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFpemFfZ29sZCcsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2tpcFR1dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QbGFjZU1vZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICBjb25zdCBzY2VuZSA9IHRoaXMuZ2V0U2NlbmUoKTtcbiAgICAgIGlmIChzY2VuZSkge1xuICAgICAgICBzY2VuZS5wbGFjZU1vZGUgPSAhc2NlbmUucGxhY2VNb2RlO1xuICAgICAgICB0aGlzLmJ0blBsYWNlTW9kZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzY2VuZS5wbGFjZU1vZGUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnRvZ2dsZVNwZWVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIHRoaXMucmVuZGVyR2xvc3NhcnlTdGF0cygpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgY2xvc2VHbG9zc2FyeSA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfTtcbiAgICB0aGlzLmJ0bkNsb3NlR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZUdsb3NzYXJ5KTtcbiAgICB0aGlzLmJ0bkdsb3NzYXJ5RG9uZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNsb3NlR2xvc3NhcnkpO1xuXG4gICAgdGhpcy5idG5DbG9zZVBvcG92ZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNlbGVjdFN0YXRpb24obnVsbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blVwZ3JhZGVXYXJtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNlbGVjdGVkU3RhdGlvbikgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2ltLnVwZ3JhZGVTdGF0aW9uKHRoaXMuc2VsZWN0ZWRTdGF0aW9uLmlkKSkge1xuICAgICAgICB0aGlzLnNlbGVjdFN0YXRpb24odGhpcy5zZWxlY3RlZFN0YXRpb24pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FZHVDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLmRpc21pc3NQb3B1cCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FbmRDb250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLmNvbnRpbnVlRW5kbGVzcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FbmRSZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYWl6YV9zaWx2ZXInKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTdGF0aW9uID0gbnVsbDtcbiAgICAgIHRoaXMuc3RhdGlvblBvcG92ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld0dhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgaWYgKCF0aGlzLmVkdU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICB0aGlzLnNpbS5kaXNtaXNzUG9wdXAoKTtcbiAgICAgICAgfSBlbHNlIGlmICghdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdFN0YXRpb24obnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJyAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmJ0blN0YXJ0LmNsaWNrKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHRoaXMucmVuZGVyKCkpO1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0aW9uQnVpbHQnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ2J1aWxkX3N0YXRpb24nLCB7IHZvbHVtZTogMC43NSB9KSk7XG4gICAgdGhpcy5zaW0ub24oJ3N0YXRpb25VcGdyYWRlZCcsICgpID0+IHRoaXMuYXVkaW8ucGxheVNmeCgndXBncmFkZV93YXJtJywgeyB2b2x1bWU6IDAuOCB9KSk7XG4gICAgdGhpcy5zaW0ub24oJ3JpZGVyRGlzcGF0Y2hlZCcsIChyaWRlcikgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KHJpZGVyLnBhaXphID09PSAnZ29sZCcgPyAncGFpemFfZ29sZCcgOiAncGFpemFfc2lsdmVyJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5zaW0ub24oJ2hvcnNlU3dhcHBlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaG9vZicsIHsgdm9sdW1lOiAwLjQ1LCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiAzMjAgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5zaW0ub24oJ2RlbGl2ZXJ5Q29tcGxldGVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkZWxpdmVyJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5zaW0ub24oJ2JsaXp6YXJkU3RhcnRlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYmxpenphcmQnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbigncG9wdXBUcmlnZ2VyZWQnLCAocG9wdXApID0+IHRoaXMuc2hvd0VkdVBvcHVwKHBvcHVwKSk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0U3RhdGlvbihzdGF0aW9uOiBZYW1TdGF0aW9uIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRTdGF0aW9uID0gc3RhdGlvbjtcbiAgICBpZiAoIXN0YXRpb24pIHtcbiAgICAgIHRoaXMuc3RhdGlvblBvcG92ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgY29ycmlkb3IgPSB0aGlzLnNpbS5jb3JyaWRvck1hcC5nZXQoc3RhdGlvbi5jb3JyaWRvcklkKTtcbiAgICBjb25zdCBpbkJsaXp6YXJkID1cbiAgICAgIHRoaXMuc2ltLmJsaXp6YXJkLmFjdGl2ZSAmJiBjb3JyaWRvcj8ucmVnaW9uID09PSB0aGlzLnNpbS5ibGl6emFyZC5yZWdpb247XG5cbiAgICB0aGlzLnBvcG92ZXJUaXRsZS50ZXh0Q29udGVudCA9IHN0YXRpb24ud2FybVxuICAgICAgPyBgV2FybSBZYW0gU3RhdGlvbiBcdTIwMTQgJHtjb3JyaWRvcj8ubmFtZSA/PyAnU3RlcHBlJ31gXG4gICAgICA6IGBZYW0gUmVsYXkgU3RhdGlvbiBcdTIwMTQgJHtjb3JyaWRvcj8ubmFtZSA/PyAnU3RlcHBlJ31gO1xuXG4gICAgaWYgKHN0YXRpb24ud2FybSkge1xuICAgICAgdGhpcy5wb3BvdmVyRGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdFcXVpcHBlZCB3aXRoIGluc3VsYXRlZCBmZWx0IHl1cnRzLCBnbG93aW5nIHN0b3ZlIGhlYXJ0aHMsIGFuZCB3aW50ZXIgZm9kZGVyLiBSaWRlcnMgc3dhcCBob3JzZXMgYXQgMTAwJSBzcGVlZCBldmVuIGR1cmluZyBibGl6emFyZHMhJztcbiAgICAgIHRoaXMuYnRuVXBncmFkZVdhcm0udGV4dENvbnRlbnQgPSAnV2FybSBIZWFydGggQWN0aXZlIFx1MjcxMyc7XG4gICAgICB0aGlzLmJ0blVwZ3JhZGVXYXJtLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wb3BvdmVyRGVzYy50ZXh0Q29udGVudCA9IGluQmxpenphcmRcbiAgICAgICAgPyAnXHUyNzQ0IEZST1pFTiBJTiBCTElaWkFSRCEgUmlkZXJzIHBhc3NpbmcgdGhyb3VnaCBoZXJlIGFyZSBzbG93ZWQuIEJ1aWxkIGEgV2FybSBIZWFydGggJiBGZWx0IFl1cnQgdG8gbWVsdCB0aGUgZnJvc3QgYW5kIHJlc3RvcmUgZnVsbCBzcGVlZC4nXG4gICAgICAgIDogJ0ZyZXNoIHJlbGF5IGhvcnNlcyB3YWl0IGhlcmUgZXZlcnkgfjQwIGttLiBVcGdyYWRlIHdpdGggV2FybSBIZWFydGhzICYgRmVsdCBZdXJ0cyB0byBwcm90ZWN0IGNvdXJpZXJzIGZyb20gc3VkZGVuIHN0ZXBwZSBibGl6emFyZHMuJztcbiAgICAgIHRoaXMuYnRuVXBncmFkZVdhcm0udGV4dENvbnRlbnQgPSBgVXBncmFkZTogV2FybSBIZWFydGggJiBGZWx0IFl1cnQgKCR7V0FSTV9VUEdSQURFX0NPU1R9IFNpbHZlcilgO1xuICAgICAgdGhpcy5idG5VcGdyYWRlV2FybS5kaXNhYmxlZCA9IHRoaXMuc2ltLnNpbHZlciA8IFdBUk1fVVBHUkFERV9DT1NUO1xuICAgIH1cblxuICAgIHRoaXMuc3RhdGlvblBvcG92ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dFZHVQb3B1cChwb3B1cDogRWR1UG9wdXBEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5lZHVLaWNrZXIudGV4dENvbnRlbnQgPSBwb3B1cC5raWNrZXI7XG4gICAgdGhpcy5lZHVUaXRsZS50ZXh0Q29udGVudCA9IHBvcHVwLnRpdGxlO1xuICAgIHRoaXMuZWR1Qm9keS50ZXh0Q29udGVudCA9IHBvcHVwLmJvZHk7XG4gICAgdGhpcy5lZHVWb2NhYi5pbm5lckhUTUwgPSBgPHN0cm9uZz5LZXkgVGVybSBcdTIwMTQgJHtwb3B1cC52b2NhYlRlcm19Ojwvc3Ryb25nPiAke3BvcHVwLnZvY2FiRGVmfWA7XG4gICAgdGhpcy5lZHVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTb3VuZCBPbic7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZyb3N0T3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnNpbS5ibGl6emFyZC5hY3RpdmUgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5mcm9zdE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYWN0aXZlKTtcbiAgICB0aGlzLmJsaXp6YXJkQmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFhY3RpdmUpO1xuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIHRoaXMuYmxpenphcmRUZXh0LnRleHRDb250ZW50ID0gYEJsaXp6YXJkIGluICR7dGhpcy5zaW0uYmxpenphcmQucmVnaW9uTGFiZWx9ICgke01hdGguY2VpbChcbiAgICAgICAgdGhpcy5zaW0uYmxpenphcmQucmVtYWluaW5nU2VjXG4gICAgICApfXMpIFx1MjAxNCBUYXAgc3RhdGlvbnMgZm9yIFdhcm0gSGVhcnRocyFgO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgcGxheWluZyA9IHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG5cbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhcGxheWluZyk7XG4gICAgdGhpcy5taWRkbGVSb3cuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXBsYXlpbmcpO1xuICAgIHRoaXMuZWR1TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zaW0uYWN0aXZlUG9wdXAgPT09IG51bGwpO1xuXG4gICAgLy8gSFVEIGNvdW50ZXJzXG4gICAgdGhpcy5odWRTaWx2ZXIudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNpbHZlcn1gO1xuICAgIHRoaXMuaHVkR29sZFNlYWxzLnRleHRDb250ZW50ID0gc25hcC5nb2xkVW5sb2NrZWRcbiAgICAgID8gYCR7c25hcC5nb2xkU2VhbHN9LyR7c25hcC5tYXhHb2xkU2VhbHN9YFxuICAgICAgOiAnTG9ja2VkJztcbiAgICB0aGlzLmh1ZEF2Z1dlZWtzLnRleHRDb250ZW50ID1cbiAgICAgIHNuYXAuYXZnRGVsaXZlcnlXZWVrcyAhPT0gbnVsbCA/IGAke3NuYXAuYXZnRGVsaXZlcnlXZWVrcy50b0ZpeGVkKDEpfSB3a3NgIDogJy0tIHdrcyc7XG4gICAgdGhpcy5odWRDb3ZlcmFnZS50ZXh0Q29udGVudCA9IGAke3NuYXAubmV0d29ya0NvdmVyYWdlUGN0fSVgO1xuICAgIHRoaXMuaHVkRGVsaXZlcmllcy50ZXh0Q29udGVudCA9IHNuYXAuZW5kbGVzc01vZGVcbiAgICAgID8gYCR7c25hcC5kZWxpdmVyaWVzQ29tcGxldGVkfSBcdTI2MDVgXG4gICAgICA6IGAke3NuYXAuZGVsaXZlcmllc0NvbXBsZXRlZH0gLyAke3NuYXAudGFyZ2V0RGVsaXZlcmllc31gO1xuICAgIHRoaXMuaHVkTWlzc2VkLnRleHRDb250ZW50ID0gYCR7c25hcC5taXNzZWREZWxpdmVyaWVzfSAvICR7c25hcC5tYXhNaXNzZWREZWxpdmVyaWVzfWA7XG4gICAgdGhpcy5hY3RpdmVSaWRlcnNDb3VudC50ZXh0Q29udGVudCA9IGAke3NuYXAuYWN0aXZlUmlkZXJDb3VudH0gJHtcbiAgICAgIHNuYXAuYWN0aXZlUmlkZXJDb3VudCA9PT0gMSA/ICdyaWRlcicgOiAncmlkZXJzJ1xuICAgIH0gYWN0aXZlYDtcblxuICAgIHRoaXMuYnRuU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNwZWVkTXVsdGlwbGllcn1cdTAwRDdgO1xuICAgIHRoaXMuYnRuU3BlZWQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zcGVlZE11bHRpcGxpZXIgPiAxKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuXG4gICAgY29uc3QgcGxhY2VMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFjZS1idG4tbGFiZWwnKTtcbiAgICBpZiAocGxhY2VMYWJlbCkge1xuICAgICAgcGxhY2VMYWJlbC50ZXh0Q29udGVudCA9IGBQbGFjZSBZYW0gKCR7U1RBVElPTl9DT1NUfSBTaWx2ZXIpYDtcbiAgICB9XG5cbiAgICAvLyBUdXRvcmlhbCBCYW5uZXJcbiAgICBjb25zdCBzaG93VHV0ID0gcGxheWluZyAmJiBzbmFwLnR1dG9yaWFsU3RlcCA+PSAxICYmIHNuYXAudHV0b3JpYWxTdGVwIDw9IDM7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd1R1dCk7XG4gICAgaWYgKHNob3dUdXQpIHtcbiAgICAgIHRoaXMudHV0U3RlcExhYmVsLnRleHRDb250ZW50ID0gYFRVVE9SSUFMIFNURVAgJHtzbmFwLnR1dG9yaWFsU3RlcH0gT0YgM2A7XG4gICAgICBpZiAoc25hcC50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9ICdCdWlsZCBhIFlhbSBSZWxheSBTdGF0aW9uICh+NDAga20gU3BhY2luZyknO1xuICAgICAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdDbGljayBvciB0YXAgdGhlIHB1bHNpbmcgZ29sZCBjaXJjbGUgYmV0d2VlbiBLYXJha29ydW0gYW5kIFNhbWFya2FuZCBzbyByaWRlcnMgaGF2ZSBmcmVzaCBob3JzZXMgZXZlcnkgfjQwIGttLic7XG4gICAgICB9IGVsc2UgaWYgKHNuYXAudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSAnSXNzdWUgYSBTaWx2ZXIgUGFpemEgUGFzc3BvcnQnO1xuICAgICAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdDbGljayBcIlNpbHZlciBQYWl6YVwiIG9uIHRoZSBJbXBlcmlhbCBEaXNwYXRjaCBCb2FyZCB0byBhdXRob3JpemUgc2FmZSBwYXNzYWdlIGFuZCBsYXVuY2ggeW91ciBmaXJzdCBjb3VyaWVyISc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnR1dFRpdGxlLnRleHRDb250ZW50ID0gJ1dhdGNoIHRoZSBSZWxheSBGbHkhJztcbiAgICAgICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID1cbiAgICAgICAgICAnWW91ciBjb3VyaWVyIHN3YXBzIHRvIGZyZXNoIGhvcnNlcyBhdCBlYWNoIFlhbSBzdGF0aW9uLCBzaHJpbmtpbmcgYW4gMTgtd2VlayBjYXJhdmFuIHRyaXAgaW50byBqdXN0IGEgZmV3IHdlZWtzLic7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVGcm9zdE92ZXJsYXkoKTtcbiAgICB0aGlzLnJlbmRlck1vdW50cygpO1xuICAgIHRoaXMucmVuZGVyRGlzcGF0Y2hlcygpO1xuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRTdGF0aW9uKSB7XG4gICAgICBjb25zdCBzdGlsbEV4aXN0cyA9IHRoaXMuc2ltLnN0YXRpb25zLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuc2VsZWN0ZWRTdGF0aW9uIS5pZCk7XG4gICAgICBpZiAoc3RpbGxFeGlzdHMpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RTdGF0aW9uKHN0aWxsRXhpc3RzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2VsZWN0U3RhdGlvbihudWxsKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBWaWN0b3J5IC8gR2FtZSBPdmVyIE1vZGFsXG4gICAgY29uc3QgaXNFbmQgPSBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzRW5kKTtcbiAgICBpZiAoaXNFbmQpIHtcbiAgICAgIGNvbnN0IHdvbiA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeSc7XG4gICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9IHdvbiA/ICdQQVggTU9OR09MSUNBIE1BU1RFUkVEJyA6ICdURU5VUkUgQ09OQ0xVREVEJztcbiAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSB3b24gPyAnR3JhbmQgU3VwZXJpbnRlbmRlbnQgb2YgdGhlIFlhbSEnIDogJ1JlbGF5IE5ldHdvcmsgU3RyYWluZWQnO1xuICAgICAgdGhpcy5lbmRTdW1tYXJ5LnRleHRDb250ZW50ID0gd29uXG4gICAgICAgID8gJ1lvdXIgNDAga20gWWFtIHJlbGF5IG5ldHdvcmsgY29ubmVjdGVkIEtvcmVhIHRvIEh1bmdhcnkgaW4gcmVjb3JkIHdlZWtzLCB1bml0aW5nIEV1cmFzaWFuIHRyYWRlLCBkaXBsb21hY3ksIGFuZCBjcmFmdCBleGNoYW5nZSEnXG4gICAgICAgIDogJ1RvbyBtYW55IHVyZ2VudCBkaXNwYXRjaGVzIG1pc3NlZCB0aGVpciBkZWFkbGluZXMuIFNwYWNlIFlhbSBzdGF0aW9ucyBjbG9zZXIgdG8gNDAga20gYW5kIHVwZ3JhZGUgV2FybSBIZWFydGhzIGJlZm9yZSBibGl6emFyZHMgc3RyaWtlISc7XG4gICAgICB0aGlzLmJ0bkVuZENvbnRpbnVlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF3b24pO1xuICAgICAgdGhpcy5lbmRTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3QtbGFiZWxcIj5BdmcgRGVsaXZlcnk8L2Rpdj48ZGl2IGNsYXNzPVwic3QtdmFsXCI+JHtcbiAgICAgICAgICBzbmFwLmF2Z0RlbGl2ZXJ5V2Vla3MgIT09IG51bGwgPyBgJHtzbmFwLmF2Z0RlbGl2ZXJ5V2Vla3MudG9GaXhlZCgxKX0gd2tzYCA6ICctLSdcbiAgICAgICAgfTwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC10aWxlXCI+PGRpdiBjbGFzcz1cInN0LWxhYmVsXCI+TmV0d29yayBDb3ZlcmFnZTwvZGl2PjxkaXYgY2xhc3M9XCJzdC12YWxcIj4ke3NuYXAubmV0d29ya0NvdmVyYWdlUGN0fSU8L2Rpdj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdC1sYWJlbFwiPlJlbGF5cyBDb21wbGV0ZWQ8L2Rpdj48ZGl2IGNsYXNzPVwic3QtdmFsXCI+JHtzbmFwLmRlbGl2ZXJpZXNDb21wbGV0ZWR9PC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3QtbGFiZWxcIj5QcmVzdGlnZSBTY29yZTwvZGl2PjxkaXYgY2xhc3M9XCJzdC12YWxcIj4ke3NuYXAucHJlc3RpZ2V9PC9kaXY+PC9kaXY+XG4gICAgICBgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW91bnRzKCk6IHZvaWQge1xuICAgIHRoaXMubW91bnRTdHJpcEVsLmlubmVySFRNTCA9IE1PVU5UX0JSRUVEUy5tYXAoKGJyZWVkKSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2ltLnVubG9ja2VkTW91bnRJZHMuaGFzKGJyZWVkLmlkKTtcbiAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cIm1vdW50LWNoaXAgJHt1bmxvY2tlZCA/ICcnIDogJ2xvY2tlZCd9XCIgdGl0bGU9XCIke2JyZWVkLmRlc2NyaXB0aW9ufVwiPlxuICAgICAgICA8c3Bhbj4ke3VubG9ja2VkID8gJ1x1RDgzRFx1REMwRScgOiAnXHVEODNEXHVERDEyJ308L3NwYW4+XG4gICAgICAgIDxzcGFuPiR7YnJlZWQubmFtZX0ke3VubG9ja2VkID8gYCAoJHticmVlZC5ib251c0xhYmVsfSlgIDogYCAoJHticmVlZC51bmxvY2tEZWxpdmVyaWVzfSByZWxheXMpYH08L3NwYW4+XG4gICAgICA8L2Rpdj5gO1xuICAgIH0pLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEaXNwYXRjaGVzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5kaXNwYXRjaGVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5kaXNwYXRjaENhcmRzRWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzcGF0Y2gtY2FyZFwiIHN0eWxlPVwib3BhY2l0eTowLjg2O1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaXNwYXRjaC1yb3V0ZVwiPkF3YWl0aW5nIE5leHQgRGlzcGF0Y2guLi48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzcGF0Y2gtdHlwZVwiPlVzZSB0aGlzIG1vbWVudCB0byBzcGFjZSBZYW0gc3RhdGlvbnMgZXZlcnkgfjQwIGttIG9yIGFkZCBXYXJtIEhlYXJ0aHMuPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBnb2xkVW5sb2NrZWQgPSB0aGlzLnNpbS5nb2xkVW5sb2NrZWQ7XG4gICAgY29uc3QgY2FuR29sZCA9XG4gICAgICBnb2xkVW5sb2NrZWQgJiYgKHRoaXMuc2ltLmdvbGRTZWFscyA+IDAgfHwgdGhpcy5zaW0uc2lsdmVyID49IDIwKTtcblxuICAgIHRoaXMuZGlzcGF0Y2hDYXJkc0VsLmlubmVySFRNTCA9IHRoaXMuc2ltLmRpc3BhdGNoZXNcbiAgICAgIC5tYXAoKGQpID0+IHtcbiAgICAgICAgY29uc3QgZnJvbUNpdHkgPSB0aGlzLnNpbS5jaXR5TWFwLmdldChkLmZyb20pPy5uYW1lID8/IGQuZnJvbTtcbiAgICAgICAgY29uc3QgdG9DaXR5ID0gdGhpcy5zaW0uY2l0eU1hcC5nZXQoZC50byk/Lm5hbWUgPz8gZC50bztcbiAgICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoZC5yZW1haW5pbmdXZWVrcyAvIGQuZGVhZGxpbmVXZWVrcykgKiAxMDApKTtcbiAgICAgICAgY29uc3QgYmFyQ2xhc3MgPSBwY3QgPCAzMCA/ICdjcml0JyA6IHBjdCA8IDU1ID8gJ3dhcm4nIDogJyc7XG4gICAgICAgIGNvbnN0IGdvbGRMYWJlbCA9ICFnb2xkVW5sb2NrZWRcbiAgICAgICAgICA/ICdHb2xkICgyIFJlbGF5cyknXG4gICAgICAgICAgOiB0aGlzLnNpbS5nb2xkU2VhbHMgPiAwXG4gICAgICAgICAgPyAnR29sZCBQYWl6YSdcbiAgICAgICAgICA6ICdHb2xkICgyMCknO1xuXG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpc3BhdGNoLWNhcmQgJHtwY3QgPCAzMCA/ICd1cmdlbnQnIDogJyd9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzcGF0Y2gtdG9wXCI+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpc3BhdGNoLXJvdXRlXCI+JHtmcm9tQ2l0eX0gXHUyMTkyICR7dG9DaXR5fTwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaXNwYXRjaC10eXBlXCI+JHtkLnRpdGxlfSBcdTIwMjIgJHtkLmNhcmdvfTwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpc3BhdGNoLW1ldGFcIj5cbiAgICAgICAgICAgICAgPHNwYW4+RHVlOiA8c3Ryb25nPiR7ZC5yZW1haW5pbmdXZWVrcy50b0ZpeGVkKDEpfSB3a3M8L3N0cm9uZz4gKE9sZDogJHtkLmhpc3RvcmljYWxXZWVrc30gd2tzKTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4+PHN0cm9uZz4rJHtkLnJld2FyZFNpbHZlcn08L3N0cm9uZz4gU2lsdmVyPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVhZGxpbmUtYmFyXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkZWFkbGluZS1maWxsICR7YmFyQ2xhc3N9XCIgc3R5bGU9XCJ3aWR0aDoke3BjdH0lXCI+PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYWl6YS1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwYWl6YS1idG4gc2lsdmVyXCIgZGF0YS1kaXNwYXRjaD1cIiR7ZC5pZH1cIiBkYXRhLXRpZXI9XCJzaWx2ZXJcIj5cbiAgICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3BhaXphX3NpbHZlci5wbmdcIiBhbHQ9XCJTaWx2ZXIgUGFpemFcIiAvPlxuICAgICAgICAgICAgICAgIDxzcGFuPlNpbHZlciBQYWl6YTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwYWl6YS1idG4gZ29sZFwiIGRhdGEtZGlzcGF0Y2g9XCIke2QuaWR9XCIgZGF0YS10aWVyPVwiZ29sZFwiICR7XG4gICAgICAgICAgICAgICAgY2FuR29sZCA/ICcnIDogJ2Rpc2FibGVkJ1xuICAgICAgICAgICAgICB9PlxuICAgICAgICAgICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvcGFpemFfZ29sZC5wbmdcIiBhbHQ9XCJHb2xkIFBhaXphXCIgLz5cbiAgICAgICAgICAgICAgICA8c3Bhbj4ke2dvbGRMYWJlbH08L3NwYW4+XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5kaXNwYXRjaENhcmRzRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5wYWl6YS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgZGlzcElkID0gYnRuLmRhdGFzZXQuZGlzcGF0Y2g7XG4gICAgICAgIGNvbnN0IHRpZXIgPSBidG4uZGF0YXNldC50aWVyIGFzICdzaWx2ZXInIHwgJ2dvbGQnIHwgdW5kZWZpbmVkO1xuICAgICAgICBpZiAoZGlzcElkICYmIHRpZXIpIHtcbiAgICAgICAgICB0aGlzLnNpbS5pc3N1ZURpc3BhdGNoKGRpc3BJZCwgdGllcik7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHbG9zc2FyeVN0YXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IGJlc3RXa3MgPVxuICAgICAgdGhpcy5yZWNvcmRzLmJlc3RBdmdXZWVrcyAhPT0gbnVsbFxuICAgICAgICA/IGAke3RoaXMucmVjb3Jkcy5iZXN0QXZnV2Vla3MudG9GaXhlZCgxKX0gd2tzYFxuICAgICAgICA6ICctLSc7XG4gICAgdGhpcy5nbG9zc2FyeVN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3QtbGFiZWxcIj5OZXR3b3JrIENvdmVyYWdlPC9kaXY+PGRpdiBjbGFzcz1cInN0LXZhbFwiPiR7c25hcC5uZXR3b3JrQ292ZXJhZ2VQY3R9JTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdC1sYWJlbFwiPlRyYWRlIFZvbHVtZTwvZGl2PjxkaXYgY2xhc3M9XCJzdC12YWxcIj4ke3NuYXAudG90YWxUcmFkZVZvbHVtZS50b0xvY2FsZVN0cmluZygpfTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdC1sYWJlbFwiPkJlc3QgQXZnIFNwZWVkPC9kaXY+PGRpdiBjbGFzcz1cInN0LXZhbFwiPiR7YmVzdFdrc308L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3QtbGFiZWxcIj5IaWdoIFByZXN0aWdlPC9kaXY+PGRpdiBjbGFzcz1cInN0LXZhbFwiPiR7TWF0aC5tYXgoXG4gICAgICAgIHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsXG4gICAgICAgIHNuYXAucHJlc3RpZ2VcbiAgICAgICl9PC9kaXY+PC9kaXY+XG4gICAgYDtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUcsU0FBUSxRQUFRLEdBQUcsSUFBSSxVQUFVLFFBQVE7QUFBQSxpQkFDM0QsQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFFLEdBQUksU0FBUSxRQUFRLEdBQUcsRUFBRSxLQUFLLFFBQVE7QUFBQSxZQUNoRSxTQUFRLFFBQVEsR0FBRyxJQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsR0FBRyxRQUFRO0FBRTNELGVBQU87QUFBQSxNQUNUO0FBU0EsZUFBUyxXQUFXLFNBQVMsS0FBSztBQUNoQyxZQUFJLEVBQUUsUUFBUSxpQkFBaUIsRUFBRyxTQUFRLFVBQVUsSUFBSSxPQUFPO0FBQUEsWUFDMUQsUUFBTyxRQUFRLFFBQVEsR0FBRztBQUFBLE1BQ2pDO0FBU0EsZUFBU0EsZ0JBQWU7QUFDdEIsYUFBSyxVQUFVLElBQUksT0FBTztBQUMxQixhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQVNBLE1BQUFBLGNBQWEsVUFBVSxhQUFhLFNBQVMsYUFBYTtBQUN4RCxZQUFJLFFBQVEsQ0FBQyxHQUNULFFBQ0E7QUFFSixZQUFJLEtBQUssaUJBQWlCLEVBQUcsUUFBTztBQUVwQyxhQUFLLFFBQVMsU0FBUyxLQUFLLFNBQVU7QUFDcEMsY0FBSSxJQUFJLEtBQUssUUFBUSxJQUFJLEVBQUcsT0FBTSxLQUFLLFNBQVMsS0FBSyxNQUFNLENBQUMsSUFBSSxJQUFJO0FBQUEsUUFDdEU7QUFFQSxZQUFJLE9BQU8sdUJBQXVCO0FBQ2hDLGlCQUFPLE1BQU0sT0FBTyxPQUFPLHNCQUFzQixNQUFNLENBQUM7QUFBQSxRQUMxRDtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLFlBQVksU0FBUyxVQUFVLE9BQU87QUFDM0QsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRLE9BQ2hDLFdBQVcsS0FBSyxRQUFRLEdBQUc7QUFFL0IsWUFBSSxDQUFDLFNBQVUsUUFBTyxDQUFDO0FBQ3ZCLFlBQUksU0FBUyxHQUFJLFFBQU8sQ0FBQyxTQUFTLEVBQUU7QUFFcEMsaUJBQVMsSUFBSSxHQUFHLElBQUksU0FBUyxRQUFRLEtBQUssSUFBSSxNQUFNLENBQUMsR0FBRyxJQUFJLEdBQUcsS0FBSztBQUNsRSxhQUFHLENBQUMsSUFBSSxTQUFTLENBQUMsRUFBRTtBQUFBLFFBQ3RCO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFTQSxNQUFBQSxjQUFhLFVBQVUsZ0JBQWdCLFNBQVMsY0FBYyxPQUFPO0FBQ25FLFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUSxPQUNoQyxZQUFZLEtBQUssUUFBUSxHQUFHO0FBRWhDLFlBQUksQ0FBQyxVQUFXLFFBQU87QUFDdkIsWUFBSSxVQUFVLEdBQUksUUFBTztBQUN6QixlQUFPLFVBQVU7QUFBQSxNQUNuQjtBQVNBLE1BQUFBLGNBQWEsVUFBVSxPQUFPLFNBQVMsS0FBSyxPQUFPLElBQUksSUFBSSxJQUFJLElBQUksSUFBSTtBQUNyRSxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLEtBQUssUUFBUSxHQUFHLEVBQUcsUUFBTztBQUUvQixZQUFJLFlBQVksS0FBSyxRQUFRLEdBQUcsR0FDNUIsTUFBTSxVQUFVLFFBQ2hCLE1BQ0E7QUFFSixZQUFJLFVBQVUsSUFBSTtBQUNoQixjQUFJLFVBQVUsS0FBTSxNQUFLLGVBQWUsT0FBTyxVQUFVLElBQUksUUFBVyxJQUFJO0FBRTVFLGtCQUFRLEtBQUs7QUFBQSxZQUNYLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLE9BQU8sR0FBRztBQUFBLFlBQ3JELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsRUFBRSxHQUFHO0FBQUEsWUFDekQsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQzdELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQ2pFLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDckUsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFVBQzNFO0FBRUEsZUFBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLE1BQU0sTUFBSyxDQUFDLEdBQUcsSUFBSSxLQUFLLEtBQUs7QUFDbEQsaUJBQUssSUFBSSxDQUFDLElBQUksVUFBVSxDQUFDO0FBQUEsVUFDM0I7QUFFQSxvQkFBVSxHQUFHLE1BQU0sVUFBVSxTQUFTLElBQUk7QUFBQSxRQUM1QyxPQUFPO0FBQ0wsY0FBSSxTQUFTLFVBQVUsUUFDbkI7QUFFSixlQUFLLElBQUksR0FBRyxJQUFJLFFBQVEsS0FBSztBQUMzQixnQkFBSSxVQUFVLENBQUMsRUFBRSxLQUFNLE1BQUssZUFBZSxPQUFPLFVBQVUsQ0FBQyxFQUFFLElBQUksUUFBVyxJQUFJO0FBRWxGLG9CQUFRLEtBQUs7QUFBQSxjQUNYLEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLE9BQU87QUFBRztBQUFBLGNBQ3BELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUFHO0FBQUEsY0FDeEQsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxJQUFJLEVBQUU7QUFBRztBQUFBLGNBQzVELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSSxJQUFJLEVBQUU7QUFBRztBQUFBLGNBQ2hFO0FBQ0Usb0JBQUksQ0FBQyxLQUFNLE1BQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxNQUFNLE1BQUssQ0FBQyxHQUFHLElBQUksS0FBSyxLQUFLO0FBQzdELHVCQUFLLElBQUksQ0FBQyxJQUFJLFVBQVUsQ0FBQztBQUFBLGdCQUMzQjtBQUVBLDBCQUFVLENBQUMsRUFBRSxHQUFHLE1BQU0sVUFBVSxDQUFDLEVBQUUsU0FBUyxJQUFJO0FBQUEsWUFDcEQ7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBV0EsTUFBQUEsY0FBYSxVQUFVLEtBQUssU0FBUyxHQUFHLE9BQU8sSUFBSSxTQUFTO0FBQzFELGVBQU8sWUFBWSxNQUFNLE9BQU8sSUFBSSxTQUFTLEtBQUs7QUFBQSxNQUNwRDtBQVdBLE1BQUFBLGNBQWEsVUFBVSxPQUFPLFNBQVMsS0FBSyxPQUFPLElBQUksU0FBUztBQUM5RCxlQUFPLFlBQVksTUFBTSxPQUFPLElBQUksU0FBUyxJQUFJO0FBQUEsTUFDbkQ7QUFZQSxNQUFBQSxjQUFhLFVBQVUsaUJBQWlCLFNBQVMsZUFBZSxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3hGLFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsS0FBSyxRQUFRLEdBQUcsRUFBRyxRQUFPO0FBQy9CLFlBQUksQ0FBQyxJQUFJO0FBQ1AscUJBQVcsTUFBTSxHQUFHO0FBQ3BCLGlCQUFPO0FBQUEsUUFDVDtBQUVBLFlBQUksWUFBWSxLQUFLLFFBQVEsR0FBRztBQUVoQyxZQUFJLFVBQVUsSUFBSTtBQUNoQixjQUNFLFVBQVUsT0FBTyxPQUNoQixDQUFDLFFBQVEsVUFBVSxVQUNuQixDQUFDLFdBQVcsVUFBVSxZQUFZLFVBQ25DO0FBQ0EsdUJBQVcsTUFBTSxHQUFHO0FBQUEsVUFDdEI7QUFBQSxRQUNGLE9BQU87QUFDTCxtQkFBUyxJQUFJLEdBQUcsU0FBUyxDQUFDLEdBQUcsU0FBUyxVQUFVLFFBQVEsSUFBSSxRQUFRLEtBQUs7QUFDdkUsZ0JBQ0UsVUFBVSxDQUFDLEVBQUUsT0FBTyxNQUNuQixRQUFRLENBQUMsVUFBVSxDQUFDLEVBQUUsUUFDdEIsV0FBVyxVQUFVLENBQUMsRUFBRSxZQUFZLFNBQ3JDO0FBQ0EscUJBQU8sS0FBSyxVQUFVLENBQUMsQ0FBQztBQUFBLFlBQzFCO0FBQUEsVUFDRjtBQUtBLGNBQUksT0FBTyxPQUFRLE1BQUssUUFBUSxHQUFHLElBQUksT0FBTyxXQUFXLElBQUksT0FBTyxDQUFDLElBQUk7QUFBQSxjQUNwRSxZQUFXLE1BQU0sR0FBRztBQUFBLFFBQzNCO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFTQSxNQUFBQSxjQUFhLFVBQVUscUJBQXFCLFNBQVMsbUJBQW1CLE9BQU87QUFDN0UsWUFBSTtBQUVKLFlBQUksT0FBTztBQUNULGdCQUFNLFNBQVMsU0FBUyxRQUFRO0FBQ2hDLGNBQUksS0FBSyxRQUFRLEdBQUcsRUFBRyxZQUFXLE1BQU0sR0FBRztBQUFBLFFBQzdDLE9BQU87QUFDTCxlQUFLLFVBQVUsSUFBSSxPQUFPO0FBQzFCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFLQSxNQUFBQSxjQUFhLFVBQVUsTUFBTUEsY0FBYSxVQUFVO0FBQ3BELE1BQUFBLGNBQWEsVUFBVSxjQUFjQSxjQUFhLFVBQVU7QUFLNUQsTUFBQUEsY0FBYSxXQUFXO0FBS3hCLE1BQUFBLGNBQWEsZUFBZUE7QUFLNUIsVUFBSSxnQkFBZ0IsT0FBTyxRQUFRO0FBQ2pDLGVBQU8sVUFBVUE7QUFBQSxNQUNuQjtBQUFBO0FBQUE7OztBQy9VQSxNQUFBQyxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdBQVcsY0FBYyxRQUFRLEdBQUc7QUFDaEQsVUFBSSxRQUFRLFFBQVEsUUFBUSxPQUFXLFFBQU87QUFDOUMsYUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGtCQUFrQixLQUFhLE9BQXNCO0FBQzVELFFBQUk7QUFDRixVQUFJLFVBQVUsUUFBVztBQUN2QixtQkFBVyxjQUFjLFdBQVcsR0FBRztBQUN2QztBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsVUFBSSxlQUFlLFFBQVc7QUFDNUIsbUJBQVcsY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLGNBQTZCO0FBQzNFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGNBQU0sUUFBUSxNQUFNO0FBQUEsVUFBZ0I7QUFBQSxVQUFTLE1BQzNDLFFBQVEsSUFBTyxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUNBLGVBQU8sVUFBVSxRQUFRLFVBQVUsU0FBWSxlQUFlO0FBQUEsTUFDaEUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxpQkFBaUIsS0FBSyxZQUFZO0FBQUEsRUFDM0M7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLE9BQXNCO0FBQ3BFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGVBQU8sTUFBTSxnQkFBZ0IsU0FBUyxNQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3JFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLHNCQUFrQixLQUFLLEtBQUs7QUFDNUIsV0FBTztBQUFBLEVBQ1Q7QUFvQkEsV0FBUyw2QkFDUCxNQUNBLFNBQ007QUFDTixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZix3QkFBa0IsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNyQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUErQixHQUFHO0FBQ3BFLFlBQUksTUFBTSxPQUFXLG1CQUFrQixHQUFHLENBQUM7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsc0JBQ2IsTUFDQSxTQUNlO0FBQ2YsUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxVQUFVLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDbkMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsWUFBTSxRQUFRO0FBQUEsUUFDWixPQUFPLFFBQVEsSUFBK0IsRUFDM0MsT0FBTyxDQUFDLENBQUMsRUFBRSxDQUFDLE1BQU0sTUFBTSxNQUFTLEVBQ2pDLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxNQUFNLFVBQVUsR0FBRyxDQUFDLENBQUM7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBT08sV0FBUyxpQkFDZCxVQUNBLFVBQTJCLENBQUMsR0FDaEI7QUFDWixVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxjQUFjLENBQUMsaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ3pELGFBQU8sUUFBUSxXQUFXLE9BQU8sV0FBVztBQUMxQyxjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsWUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsZ0JBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUN6QyxpQkFBTztBQUFBLFFBQ1Q7QUFJQSxxQ0FBNkIsTUFBTSxPQUFPO0FBQzFDLGVBQU87QUFBQSxNQUNULEdBQUcsT0FBTztBQUFBLElBQ1o7QUFFQSxRQUFJLFdBQVc7QUFDZixVQUFNLE1BQU0sT0FBTyxXQUFtQjtBQUNwQyxVQUFJLFNBQVU7QUFDZCxVQUFJO0FBQ0YsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLGNBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUFBLE1BQzNDLFNBQVMsT0FBTztBQUNkLGdCQUFRLE1BQU0sd0JBQXdCLEtBQUs7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxlQUFlLEVBQUMsUUFBUSxNQUFNLE9BQU07QUFDMUMsVUFBTSxNQUFPLFdBQXFDO0FBQ2xELFVBQU0sTUFBTyxXQUFpQztBQUM5QyxTQUFLO0FBQUEsTUFDSDtBQUFBLE1BQ0EsTUFBTTtBQUNKLFlBQUksS0FBSyxvQkFBb0IsU0FBVSxNQUFLLElBQUksa0JBQWtCO0FBQUEsTUFDcEU7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUNBLFNBQUssaUJBQWlCLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFlBQVk7QUFFMUUsVUFBTSxjQUFjLFFBQVEsY0FBYztBQUMxQyxRQUFJLFFBQStDO0FBQ25ELFFBQUksT0FBTyxTQUFTLFdBQVcsS0FBSyxjQUFjLEdBQUc7QUFDbkQsWUFBTSxZQUFZLEtBQUssSUFBSSxLQUFNLFdBQVc7QUFDNUMsY0FBUSxZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxTQUFTO0FBQUEsSUFDM0Q7QUFFQSxXQUFPLE1BQU07QUFDWCxpQkFBVztBQUNYLFlBQU0sTUFBTTtBQUNaLFVBQUksVUFBVSxLQUFNLGVBQWMsS0FBSztBQUFBLElBQ3pDO0FBQUEsRUFDRjs7O0FDdk1BLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQzViQSxzQkFBbUI7OztBQ0VaLE1BQU0sY0FBYztBQUNwQixNQUFNLGVBQWU7QUFFckIsTUFBTSxlQUFlO0FBQ3JCLE1BQU0sb0JBQW9CO0FBQzFCLE1BQU0sd0JBQXdCO0FBQzlCLE1BQU0scUJBQXFCO0FBQzNCLE1BQU0sbUJBQW1CO0FBQ3pCLE1BQU0sb0JBQW9CO0FBQzFCLE1BQU0sd0JBQXdCO0FBRTlCLE1BQU0sZ0JBQTBDO0FBQUEsSUFDckQsTUFBTTtBQUFBLElBQ04sU0FBUztBQUFBLElBQ1QsTUFBTTtBQUFBLEVBQ1I7QUFFTyxNQUFNLFNBQWlCO0FBQUEsSUFDNUI7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxJQUNUO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLElBQ1Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsSUFDVDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxJQUNUO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLElBQ1Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsSUFDVDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVPLE1BQU0sWUFBd0I7QUFBQSxJQUNuQztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sSUFBSTtBQUFBLE1BQ0osTUFBTSxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUN2QixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLE1BQU0sRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsTUFDeEIsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixNQUFNLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLE1BQ3hCLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sSUFBSTtBQUFBLE1BQ0osTUFBTSxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUN2QixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLE1BQU0sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDdkIsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixNQUFNLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ3ZCLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sSUFBSTtBQUFBLE1BQ0osTUFBTSxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUN2QixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLE1BQU0sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDdkIsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLElBQ1I7QUFBQSxFQUNGO0FBRU8sTUFBTSxlQUE2QjtBQUFBLElBQ3hDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixrQkFBa0I7QUFBQSxNQUNsQixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixZQUFZO0FBQUEsTUFDWixnQkFBZ0I7QUFBQSxNQUNoQixnQkFBZ0I7QUFBQSxJQUNsQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFlBQVk7QUFBQSxNQUNaLGdCQUFnQjtBQUFBLE1BQ2hCLGdCQUFnQjtBQUFBLElBQ2xCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sa0JBQWtCO0FBQUEsTUFDbEIsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsWUFBWTtBQUFBLE1BQ1osZ0JBQWdCO0FBQUEsTUFDaEIsZ0JBQWdCO0FBQUEsSUFDbEI7QUFBQSxFQUNGO0FBVU8sTUFBTSxxQkFBeUM7QUFBQSxJQUNwRDtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLElBQ2pCO0FBQUEsRUFDRjtBQUVPLE1BQU0sYUFBMkM7QUFBQSxJQUN0RCxZQUFZO0FBQUEsTUFDVixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EsVUFBVTtBQUFBLE1BQ1IsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBLHNCQUFzQjtBQUFBLE1BQ3BCLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQSxtQkFBbUI7QUFBQSxNQUNqQixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EseUJBQXlCO0FBQUEsTUFDdkIsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1o7QUFBQSxFQUNGO0FBRU8sTUFBTSxtQkFBb0M7QUFBQSxJQUMvQztBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxJQUNkO0FBQUEsRUFDRjs7O0FEdlJPLE1BQU0sV0FBTixjQUF1QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUNqQztBQUFBLElBQ0E7QUFBQSxJQUNELFlBQVk7QUFBQSxJQUVYO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQSxvQkFBK0M7QUFBQSxJQUUvQyxpQkFBaUIsb0JBQUksSUFBMkI7QUFBQSxJQUNoRCxlQUFlLG9CQUFJLElBQXlCO0FBQUEsSUFDNUMsaUJBQWlCLG9CQUFJLElBQW9DO0FBQUEsSUFDekQsYUFBMEIsQ0FBQztBQUFBLElBRTNCLFlBQVk7QUFBQSxJQUNaLGFBQWE7QUFBQSxJQUNiLGFBQWE7QUFBQSxJQUNiLGFBQWE7QUFBQSxJQUNiLGtCQUFrQjtBQUFBLElBQ2xCLGtCQUFrQjtBQUFBLElBQ2xCLFlBQVk7QUFBQSxJQUVaO0FBQUEsSUFDQSxtQkFBc0MsQ0FBQztBQUFBLElBRS9DLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxXQUFXLENBQUM7QUFBQSxJQUMzQjtBQUFBLElBRU8sZUFDTCxLQUNBLG1CQUNNO0FBQ04sV0FBSyxNQUFNO0FBQ1gsV0FBSyxvQkFBb0I7QUFBQSxJQUMzQjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxLQUFLLE1BQU0sZUFBZSwyQ0FBMkM7QUFDMUUsV0FBSyxLQUFLLE1BQU0sZUFBZSxnQ0FBZ0M7QUFDL0QsV0FBSyxLQUFLLE1BQU0sYUFBYSw4QkFBOEI7QUFDM0QsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLGlDQUFpQztBQUNqRSxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUFBLElBQy9EO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFdBQUssZUFBZSxNQUFNO0FBQzFCLFdBQUssYUFBYSxNQUFNO0FBQ3hCLFdBQUssZUFBZSxNQUFNO0FBQzFCLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssWUFBWTtBQUNqQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssYUFBYTtBQUNsQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxrQkFBa0I7QUFHdkIsV0FBSyxXQUFXLEtBQUssSUFBSSxNQUFNLGNBQWMsR0FBRyxlQUFlLEdBQUcsYUFBYTtBQUMvRSxXQUFLLFNBQVMsZUFBZSxhQUFhLFlBQVk7QUFDdEQsV0FBSyxTQUFTLFNBQVMsQ0FBQztBQUd4QixXQUFLLGNBQWMsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDbEQsV0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQy9DLFdBQUssYUFBYSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUdqRCxXQUFLLGtCQUFrQjtBQUd2QixXQUFLLGVBQWUsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsRUFDbkQsZUFBZSxJQUFJLEVBQUUsRUFDckIsU0FBUyxJQUFJLEVBQ2IsU0FBUyxFQUFFLEVBQ1gsV0FBVyxLQUFLO0FBRW5CLFdBQUssZUFBZSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsSUFBSTtBQUFBLFFBQzFDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNFLFVBQVUsS0FBSyxDQUFDLEVBQ2hCLFNBQVMsRUFBRSxFQUNYLFdBQVcsS0FBSztBQUduQixXQUFLLFVBQVUsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDOUMsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsYUFBSyxXQUFXLEtBQUs7QUFBQSxVQUNuQixHQUFHLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDbkIsR0FBRyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ25CLElBQUksTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzFCLElBQUksS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ3pCLEdBQUcsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ3pCLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2hDLENBQUM7QUFBQSxNQUNIO0FBR0EsV0FBSyxRQUFRLEtBQUssbUJBQW1CLFNBQVM7QUFDOUMsV0FBSyxRQUFRLEtBQUssVUFBVSxNQUFNLE1BQU0sY0FBYyxLQUFLLGVBQWUsR0FBRztBQUM3RSxXQUFLLGtCQUFrQixLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUUxRCxXQUFLLGNBQWMsQ0FBQyxhQUFrQztBQUNwRCxZQUFJLENBQUMsS0FBSyxTQUFTLEtBQU07QUFDekIsYUFBSyxrQkFBa0IsU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUFBLE1BQ3hEO0FBQ0EsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLFdBQVc7QUFHeEMsV0FBSyxXQUFXO0FBR2hCLFdBQUssV0FBVztBQUdoQixXQUFLLGdCQUFnQjtBQUVyQixXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsWUFBSSxLQUFLLGFBQWE7QUFDcEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLFdBQVc7QUFBQSxRQUMzQztBQUNBLG1CQUFXLE9BQU8sS0FBSyxpQkFBa0IsS0FBSTtBQUM3QyxhQUFLLG1CQUFtQixDQUFDO0FBQUEsTUFDM0IsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGtCQUFrQixPQUFlLE9BQXFCO0FBQzVELFlBQU0sTUFBTSxLQUFLLFFBQVE7QUFDekIsVUFBSSxZQUFZLEdBQUcsR0FBRyxPQUFPLEtBQUs7QUFDbEMsWUFBTSxhQUFhLFFBQVE7QUFDM0IsVUFBSSxZQUFZO0FBRWQsY0FBTSxPQUFPLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxNQUFNLFNBQVMsZUFBZSxLQUFLLENBQUM7QUFDekUsWUFBSSxRQUFRLElBQUk7QUFDaEIsWUFBSSxTQUFTLGNBQWMsTUFBTSxlQUFlLElBQUk7QUFBQSxNQUN0RCxPQUFPO0FBRUwsY0FBTSxZQUFZLEtBQUssSUFBSSxRQUFRLGFBQWEsUUFBUSxZQUFZO0FBQ3BFLFlBQUksUUFBUSxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksS0FBSyxTQUFTLENBQUMsQ0FBQztBQUNwRCxZQUFJLFNBQVMsY0FBYyxHQUFHLGVBQWUsQ0FBQztBQUFBLE1BQ2hEO0FBQUEsSUFDRjtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLGlCQUFXLFFBQVEsUUFBUTtBQUN6QixjQUFNLFFBQVEsS0FBSyxJQUFJLE9BQU8sS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLFVBQVUsSUFBSSxFQUM3RCxTQUFTLEVBQUUsRUFDWCxXQUFXLEtBQUs7QUFDbkIsYUFBSyxlQUFlLElBQUksS0FBSyxJQUFJLEtBQUs7QUFHdEMsYUFBSyxJQUFJLE9BQU8sS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLFNBQVUsSUFBSSxFQUFFLFNBQVMsRUFBRTtBQUMvRCxhQUFLLElBQUksT0FBTyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBQzdELGFBQUssSUFBSSxPQUFPLEtBQUssR0FBRyxLQUFLLEdBQUcsR0FBRyxVQUFVLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFHM0QsY0FBTSxTQUFTLEtBQUssSUFBSTtBQUN4QixjQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssS0FBSyxHQUFHLFFBQVEsS0FBSyxNQUFNO0FBQUEsVUFDckQsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFVBQ1AsaUJBQWlCO0FBQUEsVUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxRQUN4QixDQUFDLEVBQ0UsVUFBVSxLQUFLLENBQUMsRUFDaEIsU0FBUyxFQUFFO0FBQ2QsY0FBTSxVQUFVLEdBQUcsR0FBRyxXQUFXLENBQUM7QUFFbEMsYUFBSyxJQUFJLEtBQUssS0FBSyxHQUFHLFNBQVMsSUFBSSxLQUFLLFVBQVU7QUFBQSxVQUNoRCxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsVUFDUCxpQkFBaUI7QUFBQSxVQUNqQixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQ3hCLENBQUMsRUFDRSxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLEVBQUU7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxZQUFJLEtBQUssY0FBYyxRQUFRLFFBQVE7QUFDckMsZ0JBQU0sS0FBSyxRQUFRLElBQUksS0FBSztBQUM1QixnQkFBTSxLQUFLLFFBQVEsSUFBSSxLQUFLO0FBQzVCLGNBQUksS0FBSyxNQUFNLElBQUksRUFBRSxJQUFJLEdBQUc7QUFDMUIsaUJBQUssWUFBWTtBQUNqQixrQkFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixnQkFBSSxVQUFVLEtBQUssa0JBQWtCLEtBQUssSUFBSTtBQUM5QyxnQkFBSSxVQUFVLEtBQUssa0JBQWtCLEtBQUssSUFBSTtBQUFBLFVBQ2hEO0FBQ0E7QUFBQSxRQUNGO0FBRUEsWUFBSSxLQUFLLElBQUksV0FBVyxhQUFhLEtBQUssSUFBSSxhQUFhO0FBQ3pELGVBQUssWUFBWTtBQUNqQjtBQUFBLFFBQ0Y7QUFFQSxZQUFJLEtBQUssV0FBVztBQUNsQixnQkFBTSxVQUFVLEtBQUssUUFBUSxLQUFLLGNBQWMsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUNwRSxnQkFBTSxPQUFPLEtBQUssSUFBSSx1QkFBdUIsUUFBUSxHQUFHLFFBQVEsR0FBRyxFQUFFO0FBQ3JFLGVBQUssdUJBQXVCLElBQUk7QUFBQSxRQUNsQyxPQUFPO0FBQ0wsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsYUFBSyxhQUFhO0FBQ2xCLGFBQUssWUFBWTtBQUNqQixhQUFLLGFBQWEsUUFBUTtBQUMxQixhQUFLLGFBQWEsUUFBUTtBQUMxQixhQUFLLGtCQUFrQixLQUFLLFFBQVEsS0FBSztBQUN6QyxhQUFLLGtCQUFrQixLQUFLLFFBQVEsS0FBSztBQUFBLE1BQzNDLENBQUM7QUFFRCxXQUFLLE1BQU0sR0FBRyxhQUFhLENBQUMsWUFBa0M7QUFDNUQsY0FBTSxVQUFVLEtBQUs7QUFDckIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssWUFBWTtBQUNqQixZQUFJLFFBQVM7QUFDYixZQUFJLEtBQUssSUFBSSxXQUFXLGFBQWEsS0FBSyxJQUFJLFlBQWE7QUFFM0QsY0FBTSxVQUFVLEtBQUssUUFBUSxLQUFLLGNBQWMsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUdwRSxtQkFBVyxNQUFNLEtBQUssSUFBSSxVQUFVO0FBQ2xDLGNBQUksS0FBSyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsUUFBUSxJQUFJLEdBQUcsQ0FBQyxLQUFLLElBQUk7QUFDeEQsaUJBQUssb0JBQW9CLEVBQUU7QUFDM0I7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUdBLFlBQUksS0FBSyxXQUFXO0FBQ2xCLGdCQUFNLE9BQU8sS0FBSyxJQUFJLHVCQUF1QixRQUFRLEdBQUcsUUFBUSxHQUFHLEVBQUU7QUFDckUsY0FBSSxRQUFRLENBQUMsS0FBSyxVQUFVO0FBQzFCLGdCQUFJLEtBQUssSUFBSSxTQUFTLGNBQWM7QUFDbEMsbUJBQUssa0JBQWtCLEtBQUssR0FBRyxLQUFLLElBQUksSUFBSSxRQUFRLFlBQVksV0FBVyxTQUFTO0FBQUEsWUFDdEYsT0FBTztBQUNMLG1CQUFLLElBQUksYUFBYSxLQUFLLFNBQVMsSUFBSSxLQUFLLENBQUM7QUFDOUMsbUJBQUssWUFBWTtBQUNqQixtQkFBSyxvQkFBb0IsSUFBSTtBQUFBLFlBQy9CO0FBQUEsVUFDRixPQUFPO0FBQ0wsaUJBQUssb0JBQW9CLElBQUk7QUFBQSxVQUMvQjtBQUFBLFFBQ0YsT0FBTztBQUNMLGVBQUssb0JBQW9CLElBQUk7QUFBQSxRQUMvQjtBQUFBLE1BQ0YsQ0FBQztBQUdELFdBQUssTUFBTSxHQUFHLFNBQVMsQ0FBQyxVQUFnQyxNQUFlLEtBQWEsT0FBZTtBQUNqRyxjQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLGNBQU0sV0FBVyxjQUFBQSxRQUFPLEtBQUssTUFBTSxJQUFJLE9BQU8sS0FBSyxNQUFRLE1BQU0sSUFBSTtBQUNyRSxZQUFJLFFBQVEsUUFBUTtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixZQUFNLFVBQVUsQ0FBQyxPQUFtQixLQUFLLGlCQUFpQixFQUFFO0FBQzVELFlBQU0sYUFBYSxDQUFDLE9BQW1CLEtBQUssb0JBQW9CLEVBQUU7QUFDbEUsWUFBTSxVQUFVLE1BQU0sS0FBSyxnQkFBZ0I7QUFDM0MsWUFBTSxVQUFVLENBQUMsR0FBVyxHQUFXLE1BQWMsVUFDbkQsS0FBSyxrQkFBa0IsR0FBRyxHQUFHLE1BQU0sS0FBSztBQUMxQyxZQUFNLFNBQVMsQ0FBQyxRQUFxQixHQUFXLE1BQWMsS0FBSyxlQUFlLEdBQUcsQ0FBQztBQUV0RixXQUFLLElBQUksR0FBRyxnQkFBZ0IsT0FBTztBQUNuQyxXQUFLLElBQUksR0FBRyxtQkFBbUIsVUFBVTtBQUN6QyxXQUFLLElBQUksR0FBRyxnQkFBZ0IsT0FBTztBQUNuQyxXQUFLLElBQUksR0FBRyxnQkFBZ0IsT0FBTztBQUNuQyxXQUFLLElBQUksR0FBRyxnQkFBZ0IsTUFBTTtBQUVsQyxXQUFLLGlCQUFpQjtBQUFBLFFBQ3BCLE1BQU0sS0FBSyxJQUFJLElBQUksZ0JBQWdCLE9BQU87QUFBQSxRQUMxQyxNQUFNLEtBQUssSUFBSSxJQUFJLG1CQUFtQixVQUFVO0FBQUEsUUFDaEQsTUFBTSxLQUFLLElBQUksSUFBSSxnQkFBZ0IsT0FBTztBQUFBLFFBQzFDLE1BQU0sS0FBSyxJQUFJLElBQUksZ0JBQWdCLE9BQU87QUFBQSxRQUMxQyxNQUFNLEtBQUssSUFBSSxJQUFJLGdCQUFnQixNQUFNO0FBQUEsTUFDM0M7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsWUFBTSxZQUFZLElBQUksSUFBSSxLQUFLLElBQUksU0FBUyxJQUFJLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQztBQUM1RCxpQkFBVyxDQUFDLElBQUksR0FBRyxLQUFLLEtBQUssZUFBZSxRQUFRLEdBQUc7QUFDckQsWUFBSSxDQUFDLFVBQVUsSUFBSSxFQUFFLEdBQUc7QUFDdEIsY0FBSSxVQUFVLFFBQVE7QUFDdEIsZUFBSyxlQUFlLE9BQU8sRUFBRTtBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUNBLGlCQUFXLE1BQU0sS0FBSyxJQUFJLFVBQVU7QUFDbEMsWUFBSSxDQUFDLEtBQUssZUFBZSxJQUFJLEdBQUcsRUFBRSxHQUFHO0FBQ25DLGVBQUssaUJBQWlCLEVBQUU7QUFBQSxRQUMxQixPQUFPO0FBQ0wsZUFBSyxvQkFBb0IsRUFBRTtBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUFpQixJQUFzQjtBQUM3QyxZQUFNLFlBQVksS0FBSyxJQUFJLFVBQVUsR0FBRyxHQUFHLEdBQUcsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUU1RCxZQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLElBQUksVUFBVSxJQUFJLEVBQUUsV0FBVyxHQUFHLElBQUk7QUFDekUsWUFBTSxZQUFZLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxJQUFJLFVBQVUsSUFBSSxFQUFFLFdBQVcsS0FBSztBQUM1RSxZQUFNLFNBQVMsS0FBSyxJQUFJLE1BQU0sR0FBRyxJQUFJLGFBQWEsRUFBRSxlQUFlLElBQUksRUFBRTtBQUN6RSxZQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLEdBQUcsT0FBTyxjQUFPLElBQUk7QUFBQSxRQUN4RCxVQUFVO0FBQUEsTUFDWixDQUFDLEVBQUUsVUFBVSxHQUFHO0FBRWhCLGdCQUFVLElBQUksQ0FBQyxNQUFNLFdBQVcsUUFBUSxLQUFLLENBQUM7QUFDOUMsV0FBSyxlQUFlLElBQUksR0FBRyxJQUFJLEVBQUUsV0FBVyxRQUFRLE1BQU0sV0FBVyxNQUFNLENBQUM7QUFHNUUsZ0JBQVUsU0FBUyxHQUFHO0FBQ3RCLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUixVQUFVO0FBQUEsUUFDVixNQUFNO0FBQUEsTUFDUixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsb0JBQW9CLElBQXNCO0FBQ2hELFlBQU0sTUFBTSxLQUFLLGVBQWUsSUFBSSxHQUFHLEVBQUU7QUFDekMsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLFdBQVcsS0FBSyxJQUFJLFlBQVksSUFBSSxHQUFHLFVBQVU7QUFDdkQsWUFBTSxhQUNKLEtBQUssSUFBSSxTQUFTLFVBQVUsVUFBVSxXQUFXLEtBQUssSUFBSSxTQUFTO0FBRXJFLFVBQUksS0FBSyxXQUFXLEdBQUcsSUFBSTtBQUMzQixVQUFJLFVBQVUsV0FBVyxjQUFjLENBQUMsR0FBRyxJQUFJO0FBRS9DLFVBQUksR0FBRyxNQUFNO0FBQ1gsWUFBSSxNQUFNLFFBQVEsV0FBSTtBQUN0QixZQUFJLE9BQU8sVUFBVTtBQUFBLE1BQ3ZCLFdBQVcsWUFBWTtBQUNyQixZQUFJLE1BQU0sUUFBUSxRQUFHO0FBQ3JCLFlBQUksT0FBTyxRQUFRLFFBQVE7QUFBQSxNQUM3QixPQUFPO0FBQ0wsWUFBSSxNQUFNLFFBQVEsRUFBRTtBQUNwQixZQUFJLE9BQU8sVUFBVTtBQUFBLE1BQ3ZCO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQXVCLE1BQXVDO0FBQ3BFLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssV0FBVyxNQUFNO0FBQ3RCLFVBQUksQ0FBQyxNQUFNO0FBQ1QsYUFBSyxZQUFZO0FBQ2pCO0FBQUEsTUFDRjtBQUVBLFdBQUssYUFBYSxZQUFZLEtBQUssR0FBRyxLQUFLLElBQUksQ0FBQyxFQUFFLFdBQVcsSUFBSTtBQUNqRSxZQUFNLGFBQWEsS0FBSyxJQUFJLFVBQVU7QUFDdEMsWUFBTSxZQUFZLENBQUMsY0FBYyxLQUFLLFdBQ2xDLFdBQ0EsS0FBSyxZQUNMLFVBQ0E7QUFFSixXQUFLLFdBQVcsVUFBVSxHQUFHLFdBQVcsR0FBRztBQUMzQyxXQUFLLFdBQVcsYUFBYSxLQUFLLEdBQUcsS0FBSyxHQUFHLEVBQUU7QUFFL0MsWUFBTSxTQUFTLENBQUMsYUFDWixRQUFRLFlBQVksWUFDcEIsS0FBSyxXQUNMLHlCQUNBLEtBQUssWUFDTCxHQUFHLEtBQUssU0FBUyxTQUFTLEtBQUssVUFBVSx1QkFDekMsR0FBRyxLQUFLLFNBQVMsU0FBUyxLQUFLLFVBQVU7QUFFN0MsV0FBSyxhQUNGLFlBQVksS0FBSyxHQUFHLEtBQUssSUFBSSxFQUFFLEVBQy9CLFFBQVEsTUFBTSxFQUNkLFNBQVMsS0FBSyxhQUFhLGFBQWEsWUFBWSxDQUFDLGNBQWMsS0FBSyxXQUFXLFlBQVksU0FBUyxFQUN4RyxXQUFXLElBQUk7QUFBQSxJQUNwQjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxXQUFXLE1BQU07QUFDdEIsV0FBSyxhQUFhLFdBQVcsS0FBSztBQUNsQyxXQUFLLGFBQWEsV0FBVyxLQUFLO0FBQUEsSUFDcEM7QUFBQSxJQUVRLGVBQWUsR0FBVyxHQUFpQjtBQUNqRCxZQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLEdBQUcsVUFBVSxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBQ2pFLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUixPQUFPO0FBQUEsUUFDUCxVQUFVO0FBQUEsUUFDVixNQUFNO0FBQUEsUUFDTixZQUFZLE1BQU0sS0FBSyxRQUFRO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGtCQUFrQixHQUFXLEdBQVcsTUFBYyxPQUFxQjtBQUNqRixZQUFNLE1BQU0sS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLE1BQU07QUFBQSxRQUNwQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWDtBQUFBLFFBQ0EsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNFLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUVkLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxHQUFHLElBQUk7QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFlBQVksTUFBTSxJQUFJLFFBQVE7QUFBQSxNQUNoQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFdBQUssWUFBWSxNQUFNO0FBQ3ZCLFdBQUssU0FBUyxNQUFNO0FBRXBCLGlCQUFXLFlBQVksV0FBVztBQUNoQyxjQUFNLE9BQU8sS0FBSyxJQUFJLGdCQUFnQixVQUFVLEtBQUs7QUFDckQsY0FBTSxxQkFDSixLQUFLLElBQUksU0FBUyxVQUFVLEtBQUssSUFBSSxTQUFTLFdBQVcsU0FBUztBQUVwRSxtQkFBVyxPQUFPLE1BQU07QUFDdEIsZ0JBQU0sUUFBUTtBQUNkLGdCQUFNLFFBQVEsc0JBQXNCLENBQUMsSUFBSSxnQkFDckMsVUFDQSxJQUFJLG1CQUNKLFdBQ0E7QUFHSixlQUFLLFlBQVksVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUM1QyxlQUFLLG9CQUFvQixLQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVEsSUFBSSxNQUFNLEtBQUs7QUFHaEYsZUFBSyxZQUFZLFVBQVUsSUFBSSxtQkFBbUIsTUFBTSxLQUFLLE9BQU8sSUFBSSxtQkFBbUIsT0FBTyxJQUFJO0FBQ3RHLGVBQUssb0JBQW9CLEtBQUssYUFBYSxVQUFVLElBQUksUUFBUSxJQUFJLE1BQU0sS0FBSztBQUFBLFFBQ2xGO0FBR0EsWUFBSSxLQUFLLGFBQWEsS0FBSyxJQUFJLFdBQVcsV0FBVztBQUNuRCxnQkFBTSxhQUFhLEtBQUssTUFBTSxTQUFTLFdBQVcsRUFBRTtBQUNwRCxtQkFBUyxJQUFJLEdBQUcsSUFBSSxZQUFZLEtBQUs7QUFDbkMsa0JBQU0sSUFBSSxJQUFJO0FBQ2Qsa0JBQU0sS0FBSyxLQUFLLElBQUksYUFBYSxVQUFVLENBQUM7QUFDNUMsa0JBQU0sY0FBYyxLQUFLLElBQUksc0JBQXNCLFNBQVMsRUFBRSxFQUFFO0FBQUEsY0FDOUQsQ0FBQyxNQUFNLEtBQUssSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJLFNBQVMsV0FBVztBQUFBLFlBQ2pEO0FBQ0EsZ0JBQUksQ0FBQyxhQUFhO0FBQ2hCLG1CQUFLLFNBQVMsVUFBVSxVQUFVLElBQUk7QUFDdEMsbUJBQUssU0FBUyxXQUFXLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUN0QyxtQkFBSyxTQUFTLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDM0MsbUJBQUssU0FBUyxhQUFhLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLFlBQzFDO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLElBQUksaUJBQWlCLEtBQUssS0FBSyxJQUFJLFdBQVcsV0FBVztBQUNoRSxjQUFNLGNBQWMsS0FBSyxJQUFJLFlBQVksSUFBSSxxQkFBcUI7QUFDbEUsY0FBTSxLQUFLLEtBQUssSUFBSSxhQUFhLGFBQWEsR0FBRztBQUNqRCxjQUFNLFNBQVMsS0FBSyxLQUFLLElBQUksS0FBSyxZQUFZLENBQUMsSUFBSTtBQUNuRCxhQUFLLFNBQVMsVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUN6QyxhQUFLLFNBQVMsYUFBYSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU07QUFDN0MsYUFBSyxTQUFTLFVBQVUsVUFBVSxJQUFJO0FBQ3RDLGFBQUssU0FBUyxXQUFXLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3pDO0FBQUEsSUFDRjtBQUFBLElBRVEsb0JBQ04sS0FDQSxVQUNBLElBQ0EsSUFDQSxPQUNNO0FBQ04sVUFBSSxVQUFVO0FBQ2QsZUFBUyxJQUFJLEdBQUcsS0FBSyxPQUFPLEtBQUs7QUFDL0IsY0FBTSxJQUFJLE1BQU8sS0FBSyxNQUFNLElBQUs7QUFDakMsY0FBTSxJQUFJLEtBQUssSUFBSSxhQUFhLFVBQVUsQ0FBQztBQUMzQyxZQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLFlBQzNCLEtBQUksT0FBTyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQUEsTUFDMUI7QUFDQSxVQUFJLFdBQVc7QUFBQSxJQUNqQjtBQUFBLElBRVEsYUFBbUI7QUFDekIsWUFBTSxZQUFZLElBQUksSUFBSSxLQUFLLElBQUksT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQztBQUMxRCxpQkFBVyxDQUFDLElBQUksR0FBRyxLQUFLLEtBQUssYUFBYSxRQUFRLEdBQUc7QUFDbkQsWUFBSSxDQUFDLFVBQVUsSUFBSSxFQUFFLEdBQUc7QUFDdEIsY0FBSSxVQUFVLFFBQVE7QUFDdEIsZUFBSyxhQUFhLE9BQU8sRUFBRTtBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUVBLGlCQUFXLFNBQVMsS0FBSyxJQUFJLFFBQVE7QUFDbkMsWUFBSSxNQUFNLEtBQUssYUFBYSxJQUFJLE1BQU0sRUFBRTtBQUN4QyxZQUFJLENBQUMsS0FBSztBQUNSLGdCQUFNLFlBQVksS0FBSyxJQUFJLFVBQVUsTUFBTSxHQUFHLE1BQU0sQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUNsRSxnQkFBTSxPQUFPLEtBQUssSUFBSTtBQUFBLFlBQ3BCO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBLE1BQU0sVUFBVSxTQUFTLFdBQVc7QUFBQSxZQUNwQyxNQUFNLFVBQVUsU0FBUyxPQUFPO0FBQUEsVUFDbEM7QUFDQSxnQkFBTSxTQUFTLEtBQUssSUFBSSxNQUFNLEdBQUcsSUFBSSxXQUFXLEVBQUUsZUFBZSxJQUFJLEVBQUU7QUFDdkUsZ0JBQU0sWUFBWSxLQUFLLElBQUksS0FBSyxHQUFHLEtBQUssSUFBSTtBQUFBLFlBQzFDLFlBQVk7QUFBQSxZQUNaLFVBQVU7QUFBQSxZQUNWLE9BQU87QUFBQSxZQUNQLGlCQUFpQjtBQUFBLFlBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsVUFDeEIsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUVoQixvQkFBVSxJQUFJLENBQUMsTUFBTSxRQUFRLFNBQVMsQ0FBQztBQUN2QyxnQkFBTSxFQUFFLFdBQVcsUUFBUSxNQUFNLFVBQVU7QUFDM0MsZUFBSyxhQUFhLElBQUksTUFBTSxJQUFJLEdBQUc7QUFBQSxRQUNyQztBQUdBLGNBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxZQUFZLEtBQUssTUFBTSxJQUFJLElBQUksSUFBSTtBQUM3RCxZQUFJLFVBQVUsWUFBWSxNQUFNLEdBQUcsTUFBTSxJQUFJLEdBQUc7QUFDaEQsWUFBSSxPQUFPLFNBQVMsTUFBTSxVQUFVO0FBRXBDLFlBQUksTUFBTSxZQUFZO0FBQ3BCLGNBQUksVUFBVSxRQUFRLGlCQUFZLEVBQUUsU0FBUyxTQUFTLEVBQUUsV0FBVyxJQUFJO0FBQUEsUUFDekUsV0FBVyxNQUFNLFdBQVc7QUFDMUIsY0FBSSxVQUFVLFFBQVEsYUFBYSxFQUFFLFNBQVMsU0FBUyxFQUFFLFdBQVcsSUFBSTtBQUFBLFFBQzFFLFdBQVcsTUFBTSxVQUFVLFFBQVE7QUFDakMsY0FBSSxVQUFVLFFBQVEscUJBQWdCLEVBQUUsU0FBUyxTQUFTLEVBQUUsV0FBVyxJQUFJO0FBQUEsUUFDN0UsT0FBTztBQUNMLGNBQUksVUFBVSxXQUFXLEtBQUs7QUFBQSxRQUNoQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxjQUFjLG9CQUFJLElBQVk7QUFDcEMsaUJBQVcsS0FBSyxLQUFLLElBQUksWUFBWTtBQUNuQyxvQkFBWSxJQUFJLEVBQUUsSUFBSTtBQUN0QixvQkFBWSxJQUFJLEVBQUUsRUFBRTtBQUFBLE1BQ3RCO0FBQ0EsWUFBTSxhQUFhLElBQUksS0FBSyxJQUFJLEtBQUssWUFBWSxDQUFDLElBQUk7QUFDdEQsaUJBQVcsQ0FBQyxRQUFRLElBQUksS0FBSyxLQUFLLGVBQWUsUUFBUSxHQUFHO0FBQzFELGNBQU0sT0FBTyxZQUFZLElBQUksTUFBTSxLQUFLLEtBQUssSUFBSSxXQUFXO0FBQzVELGFBQUssV0FBVyxJQUFJO0FBQ3BCLFlBQUksS0FBTSxNQUFLLFNBQVMsVUFBVTtBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQW1CLElBQWtCO0FBQzNDLFdBQUssUUFBUSxNQUFNO0FBQ25CLFVBQUksQ0FBQyxLQUFLLElBQUksU0FBUyxVQUFVLEtBQUssSUFBSSxTQUFTLGFBQWEsS0FBTTtBQUV0RSxZQUFNLFNBQVMsS0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFNBQVMsTUFBTTtBQUM1RCxZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFHaEMsV0FBSyxRQUFRLFVBQVUsVUFBVSxPQUFPLEtBQUs7QUFDN0MsV0FBSyxRQUFRLGdCQUFnQixPQUFPLEdBQUcsT0FBTyxHQUFHLE9BQU8sR0FBRyxPQUFPLEdBQUcsRUFBRTtBQUN2RSxXQUFLLFFBQVEsVUFBVSxHQUFHLFVBQVUsT0FBTyxLQUFLO0FBQ2hELFdBQUssUUFBUSxrQkFBa0IsT0FBTyxHQUFHLE9BQU8sR0FBRyxPQUFPLEdBQUcsT0FBTyxHQUFHLEVBQUU7QUFHekUsaUJBQVcsU0FBUyxLQUFLLFlBQVk7QUFDbkMsY0FBTSxLQUFLLE1BQU0sS0FBSztBQUN0QixjQUFNLEtBQUssTUFBTSxLQUFLO0FBQ3RCLFlBQUksTUFBTSxJQUFJLE9BQU8sRUFBRyxPQUFNLElBQUksT0FBTyxJQUFJLE9BQU87QUFDcEQsWUFBSSxNQUFNLElBQUksT0FBTyxJQUFJLE9BQU8sRUFBRyxPQUFNLElBQUksT0FBTztBQUNwRCxZQUFJLE1BQU0sSUFBSSxPQUFPLElBQUksT0FBTyxFQUFHLE9BQU0sSUFBSSxPQUFPO0FBQ3BELFlBQUksTUFBTSxJQUFJLE9BQU8sRUFBRyxPQUFNLElBQUksT0FBTyxJQUFJLE9BQU87QUFFcEQsYUFBSyxRQUFRLFVBQVUsVUFBVSxNQUFNLFFBQVEsS0FBSztBQUNwRCxhQUFLLFFBQVEsV0FBVyxNQUFNLEdBQUcsTUFBTSxHQUFHLE1BQU0sQ0FBQztBQUFBLE1BQ25EO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLFFBQWtFO0FBQ3hGLFVBQUksV0FBVyxPQUFRLFFBQU8sRUFBRSxHQUFHLElBQUksR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFDOUQsVUFBSSxXQUFXLFVBQVcsUUFBTyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUNsRSxhQUFPLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsSUFDMUM7QUFBQSxJQUVPLE9BQU8sT0FBZSxPQUFxQjtBQUNoRCxZQUFNLEtBQUssS0FBSyxJQUFJLFFBQVEsS0FBTSxHQUFHO0FBQ3JDLFdBQUssYUFBYTtBQUVsQixVQUFJLEtBQUssS0FBSztBQUNaLGFBQUssSUFBSSxLQUFLLEVBQUU7QUFDaEIsYUFBSyxjQUFjO0FBQ25CLGFBQUssV0FBVztBQUNoQixhQUFLLHFCQUFxQjtBQUMxQixhQUFLLG1CQUFtQixFQUFFO0FBRzFCLG1CQUFXLE1BQU0sS0FBSyxJQUFJLFVBQVU7QUFDbEMsZUFBSyxvQkFBb0IsRUFBRTtBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUVscEJBLHFCQUF5QjtBQUd6QixNQUFPLHdCQUFRLGFBQUFDOzs7QUMwRGYsTUFBTSx3QkFBd0I7QUFDOUIsTUFBTSx5QkFBeUI7QUFFeEIsTUFBTSxpQkFBTixjQUE2QixzQkFBK0I7QUFBQSxJQUMxRCxTQUFzQjtBQUFBLElBQ3RCLFNBQVM7QUFBQSxJQUNULFdBQVc7QUFBQSxJQUNYLFlBQVk7QUFBQSxJQUNaLGVBQWU7QUFBQSxJQUNmLHNCQUFzQjtBQUFBLElBQ3RCLGVBQWU7QUFBQSxJQUVmLHNCQUFzQjtBQUFBLElBQ3RCLG1CQUFtQjtBQUFBLElBQ25CLHFCQUFxQjtBQUFBLElBQ3JCLG1CQUFtQjtBQUFBLElBRW5CLFdBQXlCLENBQUM7QUFBQSxJQUMxQixhQUFnQyxDQUFDO0FBQUEsSUFDakMsU0FBd0IsQ0FBQztBQUFBLElBRXpCLGVBQWU7QUFBQTtBQUFBLElBQ2YsY0FBbUM7QUFBQSxJQUNuQyxhQUFhLG9CQUFJLElBQVk7QUFBQSxJQUM3QixtQkFBbUIsb0JBQUksSUFBWTtBQUFBLElBRW5DLFNBQVM7QUFBQSxJQUNULGVBQWU7QUFBQSxJQUNmLGtCQUFrQjtBQUFBLElBQ2xCLGNBQWM7QUFBQSxJQUVkLGFBQWE7QUFBQSxJQUNaLHNCQUFzQjtBQUFBLElBQ3RCLHNCQUFzQjtBQUFBLElBQ3RCLFNBQVM7QUFBQSxJQUNULFdBQVc7QUFBQSxJQUVaLFdBQTBCO0FBQUEsTUFDL0IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsYUFBYSxjQUFjO0FBQUEsTUFDM0IsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUVnQixVQUFVLG9CQUFJLElBQWtCO0FBQUEsSUFDaEMsY0FBYyxvQkFBSSxJQUFzQjtBQUFBLElBRXhELGNBQWM7QUFDWixZQUFNO0FBQ04saUJBQVcsS0FBSyxPQUFRLE1BQUssUUFBUSxJQUFJLEVBQUUsSUFBSSxDQUFDO0FBQ2hELGlCQUFXLEtBQUssVUFBVyxNQUFLLFlBQVksSUFBSSxFQUFFLElBQUksQ0FBQztBQUFBLElBQ3pEO0FBQUEsSUFFUSxPQUFlO0FBQ3JCLFdBQUssV0FBWSxLQUFLLFdBQVcsVUFBVSxlQUFnQjtBQUMzRCxhQUFPLEtBQUssV0FBVztBQUFBLElBQ3pCO0FBQUEsSUFFTyxzQkFBOEI7QUFDbkMsVUFBSSxRQUFRO0FBQ1osaUJBQVcsU0FBUyxjQUFjO0FBQ2hDLFlBQUksS0FBSyxpQkFBaUIsSUFBSSxNQUFNLEVBQUUsRUFBRyxVQUFTLE1BQU07QUFBQSxNQUMxRDtBQUNBLGFBQU8scUJBQXFCO0FBQUEsSUFDOUI7QUFBQSxJQUVPLHFCQUE2QjtBQUNsQyxVQUFJLFFBQVE7QUFDWixpQkFBVyxTQUFTLGNBQWM7QUFDaEMsWUFBSSxLQUFLLGlCQUFpQixJQUFJLE1BQU0sRUFBRSxFQUFHLFVBQVMsTUFBTTtBQUFBLE1BQzFEO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLHlCQUFpQztBQUN0QyxVQUFJLFNBQVM7QUFDYixpQkFBVyxTQUFTLGNBQWM7QUFDaEMsWUFBSSxLQUFLLGlCQUFpQixJQUFJLE1BQU0sRUFBRSxFQUFHLFdBQVUsTUFBTTtBQUFBLE1BQzNEO0FBQ0EsYUFBTyxLQUFLLElBQUksTUFBTSxNQUFNO0FBQUEsSUFDOUI7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFdBQUssU0FBUztBQUNkLFdBQUssU0FBUztBQUNkLFdBQUssV0FBVztBQUNoQixXQUFLLFlBQVk7QUFDakIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssZUFBZTtBQUNwQixXQUFLLHNCQUFzQjtBQUMzQixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLFdBQVcsQ0FBQztBQUNqQixXQUFLLGFBQWEsQ0FBQztBQUNuQixXQUFLLFNBQVMsQ0FBQztBQUNmLFdBQUssZUFBZTtBQUNwQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxXQUFXLE1BQU07QUFDdEIsV0FBSyxpQkFBaUIsTUFBTTtBQUM1QixXQUFLLFNBQVM7QUFDZCxXQUFLLGVBQWU7QUFDcEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxjQUFjO0FBQ25CLFdBQUssYUFBYTtBQUNsQixXQUFLLHNCQUFzQjtBQUMzQixXQUFLLHNCQUFzQjtBQUMzQixXQUFLLFdBQVc7QUFFaEIsV0FBSyxXQUFXO0FBQUEsUUFDZCxRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUixhQUFhLGNBQWM7QUFBQSxRQUMzQixjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsUUFDYixXQUFXO0FBQUEsTUFDYjtBQUlBLFdBQUssbUJBQW1CLHVCQUF1QixNQUFNLEtBQUs7QUFDMUQsV0FBSyxtQkFBbUIsdUJBQXVCLE1BQU0sS0FBSztBQUMxRCxXQUFLLG1CQUFtQix1QkFBdUIsTUFBTSxLQUFLO0FBQzFELFdBQUssbUJBQW1CLHVCQUF1QixNQUFNLEtBQUs7QUFHMUQsV0FBSyxXQUFXLEtBQUs7QUFBQSxRQUNuQixJQUFJLFFBQVEsS0FBSyxRQUFRO0FBQUEsUUFDekIsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsTUFBTTtBQUFBLFFBQ04sSUFBSTtBQUFBLFFBQ0osZUFBZTtBQUFBLFFBQ2YsZ0JBQWdCO0FBQUEsUUFDaEIsaUJBQWlCO0FBQUEsUUFDakIsY0FBYztBQUFBLFFBQ2QsZ0JBQWdCO0FBQUEsUUFDaEIsWUFBWTtBQUFBLE1BQ2QsQ0FBQztBQUVELFdBQUssS0FBSyxjQUFjO0FBQUEsSUFDMUI7QUFBQSxJQUVPLGtCQUF3QjtBQUM3QixVQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGFBQUssY0FBYztBQUNuQixhQUFLLFNBQVM7QUFDZCxhQUFLLEtBQUssY0FBYztBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUFBLElBRU8sZUFBcUI7QUFDMUIsVUFBSSxLQUFLLGVBQWUsS0FBSyxLQUFLLGVBQWUsR0FBRztBQUNsRCxhQUFLLGVBQWU7QUFDcEIsYUFBSyxzQkFBc0IsSUFBSTtBQUMvQixhQUFLLEtBQUssY0FBYztBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUFBLElBRU8sZUFBcUI7QUFDMUIsVUFBSSxLQUFLLGFBQWE7QUFDcEIsYUFBSyxjQUFjO0FBQ25CLGFBQUssS0FBSyxjQUFjO0FBQUEsTUFDMUI7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFVLEdBQWtCO0FBQ2pDLFdBQUssZUFBZTtBQUNwQixXQUFLLFNBQVM7QUFDZCxXQUFLLEtBQUssY0FBYztBQUFBLElBQzFCO0FBQUEsSUFFTyxjQUFvQjtBQUN6QixXQUFLLGtCQUFrQixLQUFLLG9CQUFvQixJQUFJLElBQUk7QUFDeEQsV0FBSyxLQUFLLGNBQWM7QUFBQSxJQUMxQjtBQUFBLElBRU8sc0JBQStCO0FBQ3BDLGFBQU8sS0FBSyxXQUFXLGFBQWEsS0FBSyxnQkFBZ0IsS0FBSyxnQkFBZ0I7QUFBQSxJQUNoRjtBQUFBLElBRU8sYUFBYSxVQUFvQixHQUFpQjtBQUN2RCxZQUFNLElBQUksS0FBSyxRQUFRLElBQUksU0FBUyxJQUFJO0FBQ3hDLFlBQU0sSUFBSSxLQUFLLFFBQVEsSUFBSSxTQUFTLEVBQUU7QUFDdEMsWUFBTSxNQUFNLElBQUk7QUFDaEIsYUFBTztBQUFBLFFBQ0wsR0FBRyxNQUFNLE1BQU0sRUFBRSxJQUFJLElBQUksTUFBTSxJQUFJLFNBQVMsS0FBSyxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsUUFDL0QsR0FBRyxNQUFNLE1BQU0sRUFBRSxJQUFJLElBQUksTUFBTSxJQUFJLFNBQVMsS0FBSyxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsTUFDakU7QUFBQSxJQUNGO0FBQUEsSUFFTyxzQkFBc0IsWUFBa0M7QUFDN0QsYUFBTyxLQUFLLFNBQ1QsT0FBTyxDQUFDLE1BQU0sRUFBRSxlQUFlLFVBQVUsRUFDekMsS0FBSyxDQUFDLEdBQUcsTUFBTSxFQUFFLElBQUksRUFBRSxDQUFDO0FBQUEsSUFDN0I7QUFBQSxJQUVPLHVCQUF1QixRQUFnQixRQUFnQixZQUFZLElBQStCO0FBQ3ZHLFVBQUksT0FBa0M7QUFDdEMsWUFBTSxRQUFRLEtBQUssb0JBQW9CO0FBRXZDLGlCQUFXLFlBQVksV0FBVztBQUNoQyxjQUFNLFVBQVU7QUFDaEIsaUJBQVMsSUFBSSxHQUFHLEtBQUssVUFBVSxHQUFHLEtBQUs7QUFDckMsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsZ0JBQU0sSUFBSSxLQUFLLGFBQWEsVUFBVSxDQUFDO0FBQ3ZDLGdCQUFNLEtBQUssRUFBRSxJQUFJO0FBQ2pCLGdCQUFNLEtBQUssRUFBRSxJQUFJO0FBQ2pCLGdCQUFNLFNBQVMsS0FBSyxNQUFNLElBQUksRUFBRTtBQUNoQyxjQUFJLFVBQVUsY0FBYyxDQUFDLFFBQVEsU0FBUyxLQUFLLFNBQVM7QUFDMUQsa0JBQU0sV0FBVyxLQUFLLHNCQUFzQixTQUFTLEVBQUU7QUFDdkQsZ0JBQUksUUFBUTtBQUNaLGdCQUFJLFNBQVM7QUFDYix1QkFBVyxNQUFNLFVBQVU7QUFDekIsa0JBQUksR0FBRyxLQUFLLEtBQUssR0FBRyxJQUFJLE1BQU8sU0FBUSxHQUFHO0FBQzFDLGtCQUFJLEdBQUcsS0FBSyxLQUFLLEdBQUcsSUFBSSxPQUFRLFVBQVMsR0FBRztBQUFBLFlBQzlDO0FBQ0Esa0JBQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxTQUFTLFNBQVMsUUFBUTtBQUM1RCxrQkFBTSxhQUFhLEtBQUssT0FBTyxTQUFTLEtBQUssU0FBUyxRQUFRO0FBQzlELGtCQUFNLFdBQVcsWUFBWSxNQUFNLGFBQWE7QUFDaEQsa0JBQU0sWUFBWSxDQUFDLFlBQVksYUFBYSxTQUFTLGNBQWM7QUFDbkUsbUJBQU87QUFBQSxjQUNMO0FBQUEsY0FDQTtBQUFBLGNBQ0EsR0FBRyxFQUFFO0FBQUEsY0FDTCxHQUFHLEVBQUU7QUFBQSxjQUNMO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsbUJBQW1CLFlBQW9CLEdBQVcsTUFBMkI7QUFDbkYsWUFBTSxXQUFXLEtBQUssWUFBWSxJQUFJLFVBQVU7QUFDaEQsWUFBTSxNQUFNLEtBQUssYUFBYSxVQUFVLENBQUM7QUFDekMsWUFBTSxVQUFzQjtBQUFBLFFBQzFCLElBQUksT0FBTyxLQUFLLFFBQVE7QUFBQSxRQUN4QjtBQUFBLFFBQ0E7QUFBQSxRQUNBLEdBQUcsSUFBSTtBQUFBLFFBQ1AsR0FBRyxJQUFJO0FBQUEsUUFDUDtBQUFBLFFBQ0EsWUFBWSxLQUFLO0FBQUEsTUFDbkI7QUFDQSxXQUFLLFNBQVMsS0FBSyxPQUFPO0FBQzFCLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxhQUFhLFlBQW9CLEdBQW9CO0FBQzFELFVBQUksS0FBSyxXQUFXLFVBQVcsUUFBTztBQUN0QyxVQUFJLEtBQUssU0FBUyxhQUFjLFFBQU87QUFDdkMsWUFBTSxXQUFXLEtBQUssWUFBWSxJQUFJLFVBQVU7QUFDaEQsVUFBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixZQUFNLFdBQVcsS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU0sQ0FBQyxDQUFDO0FBR2pELFlBQU0sV0FBVyxLQUFLLHNCQUFzQixVQUFVO0FBQ3RELGlCQUFXLE1BQU0sVUFBVTtBQUN6QixZQUFJLEtBQUssSUFBSSxHQUFHLElBQUksUUFBUSxJQUFJLFNBQVMsV0FBVyxJQUFJO0FBQ3RELGlCQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFFQSxXQUFLLFVBQVU7QUFDZixZQUFNLFVBQVUsS0FBSyxtQkFBbUIsWUFBWSxVQUFVLEtBQUs7QUFDbkUsV0FBSyxLQUFLLGdCQUFnQixPQUFPO0FBQ2pDLFdBQUssS0FBSyxnQkFBZ0IsUUFBUSxHQUFHLFFBQVEsSUFBSSxJQUFJLHNCQUFzQixTQUFTO0FBRXBGLFVBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQUVBLFdBQUssS0FBSyxjQUFjO0FBQ3hCLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxlQUFlLFdBQTRCO0FBQ2hELFVBQUksS0FBSyxXQUFXLFVBQVcsUUFBTztBQUN0QyxZQUFNLEtBQUssS0FBSyxTQUFTLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxTQUFTO0FBQ3ZELFVBQUksQ0FBQyxNQUFNLEdBQUcsS0FBTSxRQUFPO0FBQzNCLFVBQUksS0FBSyxTQUFTLGtCQUFtQixRQUFPO0FBRTVDLFdBQUssVUFBVTtBQUNmLFNBQUcsT0FBTztBQUNWLFdBQUssWUFBWTtBQUNqQixXQUFLLEtBQUssbUJBQW1CLEVBQUU7QUFDL0IsV0FBSyxLQUFLLGdCQUFnQixHQUFHLEdBQUcsR0FBRyxJQUFJLElBQUkseUJBQXlCLFNBQVM7QUFDN0UsV0FBSyxLQUFLLGNBQWM7QUFDeEIsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLGdCQUFnQixVQUFvQixVQUErQjtBQUN4RSxZQUFNLFdBQVcsS0FBSyxzQkFBc0IsU0FBUyxFQUFFO0FBQ3ZELFlBQU0sU0FBeUM7QUFBQSxRQUM3QyxFQUFFLEdBQUcsR0FBRyxNQUFNLEtBQUs7QUFBQTtBQUFBLFFBQ25CLEdBQUcsU0FBUyxJQUFJLENBQUMsT0FBTyxFQUFFLEdBQUcsRUFBRSxHQUFHLE1BQU0sRUFBRSxLQUFLLEVBQUU7QUFBQSxRQUNqRCxFQUFFLEdBQUcsR0FBRyxNQUFNLEtBQUs7QUFBQSxNQUNyQjtBQUNBLFVBQUksU0FBVSxRQUFPLFFBQVE7QUFFN0IsWUFBTSxRQUFRLEtBQUssb0JBQW9CO0FBQ3ZDLFlBQU0sT0FBbUIsQ0FBQztBQUMxQixlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sU0FBUyxHQUFHLEtBQUs7QUFDMUMsY0FBTSxJQUFJLE9BQU8sQ0FBQztBQUNsQixjQUFNLElBQUksT0FBTyxJQUFJLENBQUM7QUFDdEIsY0FBTSxXQUFXLEtBQUssSUFBSSxFQUFFLElBQUksRUFBRSxDQUFDLElBQUksU0FBUztBQUNoRCxjQUFNLG1CQUFtQixZQUFZO0FBRXJDLGNBQU0sZ0JBQWlCLEVBQUUsUUFBUSxFQUFFLFFBQVUsWUFBWSxVQUFVLEVBQUUsUUFBUSxFQUFFO0FBQy9FLGFBQUssS0FBSztBQUFBLFVBQ1IsWUFBWSxTQUFTO0FBQUEsVUFDckI7QUFBQSxVQUNBLFFBQVEsRUFBRTtBQUFBLFVBQ1YsTUFBTSxFQUFFO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQSxRQUFRLFNBQVM7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxzQkFBc0IsVUFBNEI7QUFDdkQsWUFBTSxPQUFPLEtBQUssZ0JBQWdCLFVBQVUsS0FBSztBQUNqRCxVQUFJLFFBQVE7QUFDWixpQkFBVyxPQUFPLE1BQU07QUFDdEIsY0FBTSxPQUFPLEtBQUssa0JBQWtCLEtBQUssS0FBSztBQUM5QyxpQkFBUyxJQUFJLFlBQVkseUJBQXlCO0FBQUEsTUFDcEQ7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsa0JBQWtCLEtBQWUsa0JBQW1DO0FBQzFFLFVBQUksU0FBUyxJQUFNLEtBQUssbUJBQW1CO0FBQzNDLFVBQUksSUFBSSxXQUFXLGtCQUFrQjtBQUNuQyxrQkFBVTtBQUFBLE1BQ1osV0FBVyxDQUFDLElBQUksa0JBQWtCO0FBQ2hDLGtCQUFVO0FBQUEsTUFDWjtBQUNBLFVBQUksb0JBQW9CLENBQUMsSUFBSSxlQUFlO0FBQzFDLGNBQU0sVUFBVSxRQUFRLElBQUksS0FBSyx1QkFBdUI7QUFDeEQsa0JBQVUsSUFBSTtBQUFBLE1BQ2hCO0FBQ0EsYUFBTyxLQUFLLElBQUksTUFBTSxNQUFNO0FBQUEsSUFDOUI7QUFBQSxJQUVPLGNBQWMsTUFBYyxJQUF3QjtBQUV6RCxZQUFNLE9BQU8sb0JBQUksSUFBb0I7QUFDckMsWUFBTSxPQUFPLG9CQUFJLElBQXFFO0FBQ3RGLFlBQU0sVUFBVSxvQkFBSSxJQUFZO0FBRWhDLGlCQUFXLEtBQUssT0FBUSxNQUFLLElBQUksRUFBRSxJQUFJLFFBQVE7QUFDL0MsV0FBSyxJQUFJLE1BQU0sQ0FBQztBQUVoQixhQUFPLFFBQVEsT0FBTyxPQUFPLFFBQVE7QUFDbkMsWUFBSSxVQUF5QjtBQUM3QixZQUFJLFFBQVE7QUFDWixtQkFBVyxDQUFDLEtBQUssQ0FBQyxLQUFLLEtBQUssUUFBUSxHQUFHO0FBQ3JDLGNBQUksQ0FBQyxRQUFRLElBQUksR0FBRyxLQUFLLElBQUksT0FBTztBQUNsQyxvQkFBUTtBQUNSLHNCQUFVO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFDQSxZQUFJLENBQUMsV0FBVyxZQUFZLEdBQUk7QUFDaEMsZ0JBQVEsSUFBSSxPQUFPO0FBRW5CLG1CQUFXLFlBQVksV0FBVztBQUNoQyxjQUFJLFdBQTBCO0FBQzlCLGNBQUksV0FBVztBQUNmLGNBQUksU0FBUyxTQUFTLFNBQVM7QUFDN0IsdUJBQVcsU0FBUztBQUNwQix1QkFBVztBQUFBLFVBQ2IsV0FBVyxTQUFTLE9BQU8sU0FBUztBQUNsQyx1QkFBVyxTQUFTO0FBQ3BCLHVCQUFXO0FBQUEsVUFDYjtBQUNBLGNBQUksQ0FBQyxZQUFZLFFBQVEsSUFBSSxRQUFRLEVBQUc7QUFDeEMsZ0JBQU0sSUFBSSxLQUFLLHNCQUFzQixRQUFRO0FBQzdDLGdCQUFNLE1BQU0sUUFBUTtBQUNwQixjQUFJLE9BQU8sS0FBSyxJQUFJLFFBQVEsS0FBSyxXQUFXO0FBQzFDLGlCQUFLLElBQUksVUFBVSxHQUFHO0FBQ3RCLGlCQUFLLElBQUksVUFBVSxFQUFFLE1BQU0sU0FBUyxVQUFVLFNBQVMsQ0FBQztBQUFBLFVBQzFEO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFFBQXFELENBQUM7QUFDNUQsVUFBSSxNQUFjO0FBQ2xCLGFBQU8sUUFBUSxNQUFNO0FBQ25CLGNBQU0sT0FBTyxLQUFLLElBQUksR0FBRztBQUN6QixZQUFJLENBQUMsS0FBTTtBQUNYLGNBQU0sUUFBUSxFQUFFLFVBQVUsS0FBSyxVQUFVLFVBQVUsS0FBSyxTQUFTLENBQUM7QUFDbEUsY0FBTSxLQUFLO0FBQUEsTUFDYjtBQUVBLFlBQU0sVUFBc0IsQ0FBQztBQUM3QixpQkFBVyxRQUFRLE9BQU87QUFDeEIsZ0JBQVEsS0FBSyxHQUFHLEtBQUssZ0JBQWdCLEtBQUssVUFBVSxLQUFLLFFBQVEsQ0FBQztBQUFBLE1BQ3BFO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLGNBQWMsWUFBb0IsT0FBMkI7QUFDbEUsVUFBSSxLQUFLLFdBQVcsVUFBVyxRQUFPO0FBQ3RDLFlBQU0sTUFBTSxLQUFLLFdBQVcsVUFBVSxDQUFDLE1BQU0sRUFBRSxPQUFPLFVBQVU7QUFDaEUsVUFBSSxRQUFRLEdBQUksUUFBTztBQUV2QixVQUFJLFVBQVUsUUFBUTtBQUNwQixZQUFJLENBQUMsS0FBSyxhQUFjLFFBQU87QUFDL0IsWUFBSSxLQUFLLGFBQWEsS0FBSyxLQUFLLFNBQVMsc0JBQXVCLFFBQU87QUFDdkUsWUFBSSxLQUFLLFlBQVksR0FBRztBQUN0QixlQUFLLGFBQWE7QUFBQSxRQUNwQixPQUFPO0FBQ0wsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBRUEsWUFBTSxXQUFXLEtBQUssV0FBVyxPQUFPLEtBQUssQ0FBQyxFQUFFLENBQUM7QUFDakQsWUFBTSxPQUFPLEtBQUssY0FBYyxTQUFTLE1BQU0sU0FBUyxFQUFFO0FBQzFELFVBQUksS0FBSyxXQUFXLEVBQUcsUUFBTztBQUU5QixZQUFNLFlBQVksS0FBSyxRQUFRLElBQUksU0FBUyxJQUFJO0FBQ2hELFlBQU0sUUFBcUI7QUFBQSxRQUN6QixJQUFJLFNBQVMsS0FBSyxRQUFRO0FBQUEsUUFDMUIsWUFBWSxTQUFTO0FBQUEsUUFDckIsT0FBTyxTQUFTO0FBQUEsUUFDaEIsTUFBTSxTQUFTO0FBQUEsUUFDZixJQUFJLFNBQVM7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFFBQ0EsaUJBQWlCO0FBQUEsUUFDakIsYUFBYTtBQUFBLFFBQ2IsR0FBRyxVQUFVO0FBQUEsUUFDYixHQUFHLFVBQVU7QUFBQSxRQUNiLFlBQVk7QUFBQSxRQUNaLGNBQWM7QUFBQSxRQUNkLGVBQWUsU0FBUztBQUFBLFFBQ3hCLGlCQUFpQixTQUFTO0FBQUEsUUFDMUIsY0FBYyxVQUFVLFNBQVMsS0FBSyxNQUFNLFNBQVMsZUFBZSxJQUFJLElBQUksU0FBUztBQUFBLFFBQ3JGLGdCQUFnQixVQUFVLFNBQVMsS0FBSyxNQUFNLFNBQVMsaUJBQWlCLEdBQUcsSUFBSSxTQUFTO0FBQUEsUUFDeEYsaUJBQWlCLFVBQVUsU0FBUyxPQUFPO0FBQUEsUUFDM0MsWUFBWTtBQUFBLFFBQ1osV0FBVztBQUFBLE1BQ2I7QUFFQSxXQUFLLE9BQU8sS0FBSyxLQUFLO0FBQ3RCLFdBQUssS0FBSyxtQkFBbUIsS0FBSztBQUNsQyxXQUFLO0FBQUEsUUFDSDtBQUFBLFFBQ0EsVUFBVTtBQUFBLFFBQ1YsVUFBVSxJQUFJO0FBQUEsUUFDZCxVQUFVLFNBQVMseUJBQXlCO0FBQUEsUUFDNUMsVUFBVSxTQUFTLFlBQVk7QUFBQSxNQUNqQztBQUVBLFVBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQUVBLFdBQUssS0FBSyxjQUFjO0FBQ3hCLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyx3QkFBZ0M7QUFDckMsVUFBSSxVQUFVO0FBQ2QsVUFBSSxZQUFZO0FBQ2hCLGlCQUFXLFlBQVksV0FBVztBQUNoQyxtQkFBVyxTQUFTO0FBQ3BCLGNBQU0sT0FBTyxLQUFLLGdCQUFnQixVQUFVLEtBQUs7QUFDakQsbUJBQVcsT0FBTyxNQUFNO0FBQ3RCLGNBQUksSUFBSSxrQkFBa0I7QUFDeEIseUJBQWEsSUFBSTtBQUFBLFVBQ25CO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxhQUFPLFVBQVUsSUFBSSxLQUFLLE1BQU8sWUFBWSxVQUFXLEdBQUcsSUFBSTtBQUFBLElBQ2pFO0FBQUEsSUFFTyxnQkFBZ0IsY0FBK0I7QUFDcEQsWUFBTSxVQUFzQixDQUFDLFdBQVcsUUFBUSxNQUFNO0FBQ3RELFlBQU0sU0FBUyxnQkFBZ0IsUUFBUSxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUksUUFBUSxNQUFNLENBQUM7QUFDL0UsV0FBSyxXQUFXO0FBQUEsUUFDZCxRQUFRO0FBQUEsUUFDUjtBQUFBLFFBQ0EsYUFBYSxjQUFjLE1BQU07QUFBQSxRQUNqQyxjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsUUFDYixXQUFXO0FBQUEsTUFDYjtBQUNBLFdBQUssS0FBSyxtQkFBbUIsS0FBSyxRQUFRO0FBQzFDLFVBQUksQ0FBQyxLQUFLLFdBQVcsSUFBSSxVQUFVLEdBQUc7QUFDcEMsYUFBSyxnQkFBZ0IsVUFBVTtBQUFBLE1BQ2pDO0FBQ0EsV0FBSyxLQUFLLGNBQWM7QUFBQSxJQUMxQjtBQUFBLElBRVEsZ0JBQWdCLElBQWtCO0FBQ3hDLFlBQU0sT0FBTyxXQUFXLEVBQUU7QUFDMUIsVUFBSSxDQUFDLFFBQVEsS0FBSyxXQUFXLElBQUksRUFBRSxFQUFHO0FBQ3RDLFdBQUssV0FBVyxJQUFJLEVBQUU7QUFDdEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssS0FBSyxrQkFBa0IsSUFBSTtBQUNoQyxXQUFLLEtBQUssY0FBYztBQUFBLElBQzFCO0FBQUEsSUFFUSxzQkFBc0IsUUFBUSxPQUFhO0FBQ2pELFVBQUksS0FBSyxlQUFlLEtBQUssS0FBSyxlQUFlLEVBQUc7QUFDcEQsWUFBTSxnQkFBZ0IsS0FBSyx1QkFBdUIsSUFBSSxJQUFJO0FBQzFELFVBQUksQ0FBQyxTQUFTLEtBQUssV0FBVyxVQUFVLGNBQWU7QUFHdkQsWUFBTSxhQUNKLEtBQUssc0JBQXNCLElBQ3ZCLENBQUMsYUFBYSxhQUFhLFdBQVcsSUFDdEMsS0FBSyxzQkFBc0IsSUFDM0IsQ0FBQyxhQUFhLGFBQWEsYUFBYSxTQUFTLFFBQVEsSUFDekQsQ0FBQyxZQUFZLFNBQVMsVUFBVSxhQUFhLGFBQWEsYUFBYSxXQUFXO0FBRXhGLFVBQUksT0FBTyxXQUFXLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSSxXQUFXLE1BQU0sQ0FBQztBQUNqRSxVQUFJLEtBQUssV0FBVyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUksV0FBVyxNQUFNLENBQUM7QUFDL0QsVUFBSSxRQUFRO0FBQ1osYUFBTyxPQUFPLFFBQVEsUUFBUSxJQUFJO0FBQ2hDLGFBQUssV0FBVyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUksV0FBVyxNQUFNLENBQUM7QUFDM0Q7QUFBQSxNQUNGO0FBQ0EsVUFBSSxPQUFPLEtBQU0sTUFBSztBQUV0QixZQUFNLFdBQVcsbUJBQW1CLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSSxtQkFBbUIsTUFBTSxDQUFDO0FBQ3ZGLFlBQU0sT0FBTyxLQUFLLGNBQWMsTUFBTSxFQUFFO0FBQ3hDLFlBQU0sVUFBVSxLQUFLLE9BQU8sQ0FBQyxLQUFLLE1BQU0sTUFBTSxFQUFFLFVBQVUsQ0FBQztBQUMzRCxZQUFNLGFBQWEsVUFBVTtBQUM3QixZQUFNLGdCQUFnQixLQUFLLElBQUksS0FBSyxLQUFLLE1BQU8sYUFBYSxPQUFPLFNBQVMsZ0JBQWlCLEVBQUUsSUFBSSxFQUFFO0FBQ3RHLFlBQU0sa0JBQWtCLEtBQUssTUFBTSxhQUFhLE1BQU0sQ0FBQztBQUV2RCxXQUFLLFdBQVcsS0FBSztBQUFBLFFBQ25CLElBQUksUUFBUSxLQUFLLFFBQVE7QUFBQSxRQUN6QixPQUFPLFNBQVM7QUFBQSxRQUNoQixPQUFPLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxnQkFBZ0I7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsY0FBYyxTQUFTLGVBQWUsS0FBSyxNQUFNLFVBQVUsSUFBSTtBQUFBLFFBQy9ELGdCQUFnQixTQUFTLGlCQUFpQixLQUFLLE1BQU0sVUFBVSxJQUFJO0FBQUEsTUFDckUsQ0FBQztBQUNELFdBQUssS0FBSyxjQUFjO0FBQUEsSUFDMUI7QUFBQSxJQUVPLEtBQUssT0FBcUI7QUFDL0IsVUFBSSxLQUFLLG9CQUFvQixFQUFHO0FBQ2hDLFlBQU0sS0FBSyxLQUFLLElBQUksT0FBTyxHQUFHLElBQUksS0FBSztBQUN2QyxXQUFLLGNBQWM7QUFDbkIsWUFBTSxhQUFhLEtBQUs7QUFHeEIsVUFBSSxLQUFLLGdCQUFnQixLQUFLLFlBQVksS0FBSyxjQUFjO0FBQzNELGNBQU0sZUFBZSxLQUFLLGlCQUFpQixJQUFJLG1CQUFtQixJQUFJLEtBQUs7QUFDM0UsYUFBSyx1QkFBdUI7QUFDNUIsWUFBSSxLQUFLLHVCQUF1QixjQUFjO0FBQzVDLGVBQUssc0JBQXNCO0FBQzNCLGVBQUssYUFBYTtBQUNsQixlQUFLLEtBQUssY0FBYztBQUFBLFFBQzFCO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxTQUFTLFFBQVE7QUFDeEIsYUFBSyxTQUFTLGdCQUFnQjtBQUM5QixZQUFJLEtBQUssU0FBUyxlQUFlLEtBQUs7QUFDcEMsZUFBSyxTQUFTLFlBQVksS0FBSyxJQUFJLEdBQUcsS0FBSyxTQUFTLFlBQVksS0FBSyxHQUFHO0FBQUEsUUFDMUUsT0FBTztBQUNMLGVBQUssU0FBUyxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssU0FBUyxlQUFlLEdBQUc7QUFBQSxRQUN4RTtBQUNBLFlBQUksS0FBSyxTQUFTLGdCQUFnQixHQUFHO0FBQ25DLGVBQUssU0FBUyxTQUFTO0FBQ3ZCLGVBQUssU0FBUyxZQUFZO0FBQzFCLGVBQUssc0JBQXNCLEtBQUssS0FBSyxLQUFLLElBQUk7QUFDOUMsZUFBSyxLQUFLLGVBQWU7QUFDekIsZUFBSyxLQUFLLGNBQWM7QUFBQSxRQUMxQjtBQUFBLE1BQ0YsV0FBVyxLQUFLLHVCQUF1QixHQUFHO0FBQ3hDLGFBQUssdUJBQXVCO0FBQzVCLFlBQUksS0FBSyx1QkFBdUIsR0FBRztBQUNqQyxlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxnQkFBZ0IsR0FBRztBQUMxQixhQUFLLHVCQUF1QjtBQUM1QixZQUFJLEtBQUssdUJBQXVCLEdBQUc7QUFDakMsZUFBSyxzQkFBc0I7QUFDM0IsZUFBSyxzQkFBc0IsS0FBSyxXQUFXLFdBQVcsSUFBSSxNQUFNO0FBQUEsUUFDbEU7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLGlCQUFTLElBQUksS0FBSyxXQUFXLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNwRCxnQkFBTSxJQUFJLEtBQUssV0FBVyxDQUFDO0FBQzNCLFlBQUUsa0JBQWtCLGFBQWE7QUFDakMsY0FBSSxFQUFFLGtCQUFrQixHQUFHO0FBQ3pCLGlCQUFLLFdBQVcsT0FBTyxHQUFHLENBQUM7QUFDM0IsaUJBQUssb0JBQW9CO0FBQ3pCLGlCQUFLLEtBQUssa0JBQWtCLENBQUM7QUFDN0Isa0JBQU0sU0FBUyxLQUFLLFFBQVEsSUFBSSxFQUFFLElBQUk7QUFDdEMsaUJBQUssS0FBSyxnQkFBZ0IsT0FBTyxHQUFHLE9BQU8sSUFBSSxJQUFJLHFCQUFxQixTQUFTO0FBQ2pGLGdCQUFJLEtBQUssb0JBQW9CLHlCQUF5QixDQUFDLEtBQUssYUFBYTtBQUN2RSxtQkFBSyxTQUFTO0FBQUEsWUFDaEI7QUFDQSxpQkFBSyxLQUFLLGNBQWM7QUFBQSxVQUMxQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEtBQUssT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDaEQsY0FBTSxRQUFRLEtBQUssT0FBTyxDQUFDO0FBQzNCLGNBQU0sZ0JBQWdCO0FBQ3RCLGNBQU0sTUFBTSxNQUFNLEtBQUssTUFBTSxlQUFlO0FBQzVDLFlBQUksQ0FBQyxLQUFLO0FBQ1IsZUFBSyxzQkFBc0IsQ0FBQztBQUM1QjtBQUFBLFFBQ0Y7QUFFQSxjQUFNLGFBQWEsS0FBSyxTQUFTLFVBQVUsS0FBSyxTQUFTLFdBQVcsSUFBSSxVQUFVLENBQUMsSUFBSTtBQUN2RixjQUFNLGFBQWE7QUFDbkIsY0FBTSxZQUFZLENBQUMsSUFBSTtBQUV2QixjQUFNLFlBQVksS0FBSyxrQkFBa0IsS0FBSyxVQUFVLElBQUksTUFBTTtBQUNsRSxjQUFNLGFBQWEseUJBQXlCLFlBQVk7QUFDeEQsY0FBTSxnQkFBZ0IsYUFBYSxLQUFLLElBQUksSUFBSSxJQUFJLFFBQVE7QUFDNUQsY0FBTSxlQUFlO0FBRXJCLGNBQU0sV0FBVyxLQUFLLFlBQVksSUFBSSxJQUFJLFVBQVU7QUFDcEQsY0FBTSxRQUFRLE1BQU07QUFFcEIsWUFBSSxNQUFNLGVBQWUsR0FBRztBQUMxQixnQkFBTSxtQkFBbUI7QUFDekIsZ0JBQU0sY0FBYztBQUVwQixjQUFJLE1BQU0sbUJBQW1CLE1BQU0sS0FBSyxRQUFRO0FBQzlDLGtCQUFNLE9BQU8sS0FBSyxRQUFRLElBQUksTUFBTSxFQUFFO0FBQ3RDLGtCQUFNLElBQUksS0FBSztBQUNmLGtCQUFNLElBQUksS0FBSztBQUNmLGlCQUFLLHNCQUFzQixDQUFDO0FBQzVCO0FBQUEsVUFDRixPQUFPO0FBRUwsa0JBQU0sVUFBVSxLQUFLLGFBQWEsVUFBVSxJQUFJLElBQUk7QUFDcEQsa0JBQU0sSUFBSSxRQUFRO0FBQ2xCLGtCQUFNLElBQUksUUFBUTtBQUNsQixpQkFBSyxLQUFLLGdCQUFnQixPQUFPLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFDckQsZ0JBQUksSUFBSSxrQkFBa0I7QUFDeEIsbUJBQUssS0FBSyxnQkFBZ0IsUUFBUSxHQUFHLFFBQVEsSUFBSSxJQUFJLGdCQUFnQixTQUFTO0FBQUEsWUFDaEY7QUFBQSxVQUNGO0FBQUEsUUFDRixPQUFPO0FBQ0wsZ0JBQU0sT0FBTyxJQUFJLFVBQVUsSUFBSSxPQUFPLElBQUksVUFBVSxNQUFNO0FBQzFELGdCQUFNLE1BQU0sS0FBSyxhQUFhLFVBQVUsSUFBSTtBQUM1QyxnQkFBTSxJQUFJLElBQUk7QUFDZCxnQkFBTSxJQUFJLElBQUk7QUFBQSxRQUNoQjtBQUVBLFlBQUksS0FBSyxJQUFJLE1BQU0sSUFBSSxLQUFLLElBQUksTUFBTTtBQUNwQyxnQkFBTSxhQUFhLE1BQU0sSUFBSTtBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHNCQUFzQixZQUEwQjtBQUN0RCxZQUFNLFFBQVEsS0FBSyxPQUFPLE9BQU8sWUFBWSxDQUFDLEVBQUUsQ0FBQztBQUNqRCxZQUFNLE9BQU8sS0FBSyxRQUFRLElBQUksTUFBTSxFQUFFO0FBQ3RDLFlBQU0sU0FBUyxNQUFNLGdCQUFnQixNQUFNO0FBQzNDLFlBQU0sbUJBQW1CLFNBQVMsS0FBSztBQUN2QyxZQUFNLGNBQWMsTUFBTSxlQUFlO0FBQ3pDLFlBQU0sZ0JBQWdCLFNBQVMsTUFBTSxpQkFBaUIsS0FBSyxNQUFNLE1BQU0saUJBQWlCLElBQUk7QUFFNUYsV0FBSyxVQUFVO0FBQ2YsV0FBSyxZQUFZO0FBQ2pCLFdBQUssdUJBQXVCO0FBQzVCLFdBQUssc0JBQXNCLE1BQU07QUFDakMsV0FBSyxvQkFBb0IsS0FBSyxNQUFNLGNBQWMsRUFBRTtBQUVwRCxXQUFLLEtBQUsscUJBQXFCLE9BQU8sYUFBYSxhQUFhO0FBQ2hFLFdBQUs7QUFBQSxRQUNIO0FBQUEsUUFDQSxLQUFLO0FBQUEsUUFDTCxLQUFLLElBQUk7QUFBQSxRQUNULElBQUksV0FBVyxZQUFZLE1BQU0sYUFBYSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQ3hEO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixhQUFLLGVBQWU7QUFDcEIsYUFBSyxzQkFBc0IsSUFBSTtBQUMvQixhQUFLLHNCQUFzQjtBQUFBLE1BQzdCO0FBR0EsVUFBSSxLQUFLLHVCQUF1QixLQUFLLENBQUMsS0FBSyxjQUFjO0FBQ3ZELGFBQUssZUFBZTtBQUNwQixhQUFLLFlBQVksS0FBSztBQUN0QixhQUFLLGdCQUFnQixZQUFZO0FBQUEsTUFDbkM7QUFHQSxpQkFBVyxTQUFTLGNBQWM7QUFDaEMsWUFBSSxLQUFLLHVCQUF1QixNQUFNLG9CQUFvQixDQUFDLEtBQUssaUJBQWlCLElBQUksTUFBTSxFQUFFLEdBQUc7QUFDOUYsZUFBSyxpQkFBaUIsSUFBSSxNQUFNLEVBQUU7QUFDbEMsZUFBSyxLQUFLLGlCQUFpQixLQUFLO0FBQ2hDLGVBQUssZ0JBQWdCLFNBQVMsTUFBTSxFQUFFLEVBQUU7QUFBQSxRQUMxQztBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssd0JBQXdCLEtBQUssQ0FBQyxLQUFLLFdBQVcsSUFBSSxVQUFVLEdBQUc7QUFDdEUsYUFBSyxzQkFBc0I7QUFBQSxNQUM3QjtBQUdBLFVBQUksS0FBSyx1QkFBdUIscUJBQXFCLENBQUMsS0FBSyxlQUFlLEtBQUssV0FBVyxXQUFXO0FBQ25HLGFBQUssU0FBUztBQUFBLE1BQ2hCO0FBRUEsV0FBSyxLQUFLLGNBQWM7QUFBQSxJQUMxQjtBQUFBLElBRU8sY0FBaUM7QUFDdEMsWUFBTSxtQkFDSixLQUFLLHNCQUFzQixJQUN2QixLQUFLLE1BQU8sS0FBSyxxQkFBcUIsS0FBSyxzQkFBdUIsRUFBRSxJQUFJLEtBQ3hFO0FBQ04sWUFBTSxZQUFZLEtBQUssT0FBTyxDQUFDO0FBQy9CLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUssSUFBSSxHQUFHLHdCQUF3QixLQUFLLGdCQUFnQjtBQUFBLFFBQ2hFLFFBQVEsS0FBSztBQUFBLFFBQ2IsVUFBVSxLQUFLO0FBQUEsUUFDZixXQUFXLEtBQUs7QUFBQSxRQUNoQixjQUFjLEtBQUs7QUFBQSxRQUNuQixjQUFjLEtBQUs7QUFBQSxRQUNuQixxQkFBcUIsS0FBSztBQUFBLFFBQzFCLGtCQUFrQjtBQUFBLFFBQ2xCLGtCQUFrQixLQUFLO0FBQUEsUUFDdkIscUJBQXFCO0FBQUEsUUFDckI7QUFBQSxRQUNBLG9CQUFvQixLQUFLLHNCQUFzQjtBQUFBLFFBQy9DLGtCQUFrQixLQUFLO0FBQUEsUUFDdkIsY0FBYyxLQUFLLFNBQVM7QUFBQSxRQUM1QixrQkFBa0IsS0FBSyxTQUFTLE9BQU8sQ0FBQyxNQUFNLEVBQUUsSUFBSSxFQUFFO0FBQUEsUUFDdEQsa0JBQWtCLEtBQUssT0FBTztBQUFBLFFBQzlCLHNCQUFzQixLQUFLLFdBQVc7QUFBQSxRQUN0QyxjQUFjLEtBQUs7QUFBQSxRQUNuQixnQkFBZ0IsS0FBSyxTQUFTO0FBQUEsUUFDOUIsZ0JBQWdCLEtBQUssU0FBUyxTQUFTLEtBQUssU0FBUyxTQUFTO0FBQUEsUUFDOUQsZ0JBQWdCLE1BQU0sS0FBSyxLQUFLLGdCQUFnQjtBQUFBLFFBQ2hELFFBQVEsS0FBSyxvQkFBb0I7QUFBQSxRQUNqQyxpQkFBaUIsS0FBSztBQUFBLFFBQ3RCLGFBQWEsS0FBSztBQUFBLFFBQ2xCLFFBQVEsWUFBWSxFQUFFLEdBQUcsS0FBSyxNQUFNLFVBQVUsQ0FBQyxHQUFHLEdBQUcsS0FBSyxNQUFNLFVBQVUsQ0FBQyxFQUFFLElBQUksRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsTUFDckc7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDM3pCTyxNQUFNLGdCQUFOLE1BQW9CO0FBQUEsSUFDakI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGtCQUFxQztBQUFBLElBQ3JDLHFCQUFxQjtBQUFBO0FBQUEsSUFHckIsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzFDLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELGlCQUFpQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDMUQsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELGlCQUFpQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDMUQsZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDdkQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUU1QyxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDdkQsY0FBYyxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3JELGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxvQkFBb0IsU0FBUyxlQUFlLHFCQUFxQjtBQUFBLElBQ2pFLGtCQUFrQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDMUQsZUFBZSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBRXBELFdBQVcsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ25ELGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNuRCxlQUFlLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN2RCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUU1QyxpQkFBaUIsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQzFELGVBQWUsU0FBUyxlQUFlLHNCQUFzQjtBQUFBLElBQzdELGNBQWMsU0FBUyxlQUFlLHNCQUFzQjtBQUFBLElBQzVELGlCQUFpQixTQUFTLGVBQWUsa0JBQWtCO0FBQUEsSUFDM0Qsa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUU3RCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLGNBQWMsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUVyRCxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELGdCQUFnQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDeEQsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELG1CQUFtQixTQUFTLGVBQWUsb0JBQW9CO0FBQUEsSUFDL0Qsa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUU3RCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLGlCQUFpQixTQUFTLGVBQWUsa0JBQWtCO0FBQUEsSUFDM0QsZ0JBQWdCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUVqRSxZQUNFLEtBQ0EsT0FDQSxVQUNBLFNBQ0E7QUFDQSxXQUFLLE1BQU07QUFDWCxXQUFLLFFBQVE7QUFDYixXQUFLLFdBQVc7QUFDaEIsV0FBSyxVQUFVO0FBRWYsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxjQUFjO0FBQ25CLFdBQUssY0FBYztBQUNuQixXQUFLLE9BQU87QUFHWixhQUFPLFlBQVksTUFBTTtBQUN2QixZQUFJLEtBQUssSUFBSSxXQUFXLFdBQVc7QUFDakMsZ0JBQU0sTUFBTSxZQUFZLElBQUk7QUFDNUIsY0FBSSxNQUFNLEtBQUssc0JBQXNCLEtBQUs7QUFDeEMsaUJBQUssaUJBQWlCO0FBQ3RCLGlCQUFLLG1CQUFtQjtBQUN4QixpQkFBSyxxQkFBcUI7QUFBQSxVQUM1QjtBQUFBLFFBQ0Y7QUFBQSxNQUNGLEdBQUcsR0FBRztBQUFBLElBQ1I7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxXQUFLLGFBQWEsWUFBWSxpQkFBaUI7QUFBQSxRQUM3QyxDQUFDLFVBQVU7QUFBQTtBQUFBLHVDQUVzQixNQUFNLElBQUk7QUFBQSxpQkFDaEMsTUFBTSxVQUFVO0FBQUE7QUFBQTtBQUFBLE1BRzdCLEVBQUUsS0FBSyxFQUFFO0FBQUEsSUFDWDtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVDLGFBQUssTUFBTSxPQUFPO0FBQ2xCLGFBQUssTUFBTSxRQUFRLGNBQWMsRUFBRSxRQUFRLElBQUksQ0FBQztBQUNoRCxhQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUNuRSxhQUFLLElBQUksYUFBYTtBQUN0QixhQUFLLE9BQU87QUFBQSxNQUNkLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLE1BQU0sUUFBUSxVQUFVO0FBQzdCLGFBQUssSUFBSSxhQUFhO0FBQUEsTUFDeEIsQ0FBQztBQUVELFdBQUssYUFBYSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2hELGFBQUssTUFBTSxRQUFRLFVBQVU7QUFDN0IsY0FBTSxRQUFRLEtBQUssU0FBUztBQUM1QixZQUFJLE9BQU87QUFDVCxnQkFBTSxZQUFZLENBQUMsTUFBTTtBQUN6QixlQUFLLGFBQWEsVUFBVSxPQUFPLFVBQVUsTUFBTSxTQUFTO0FBQUEsUUFDOUQ7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxhQUFLLE1BQU0sUUFBUSxVQUFVO0FBQzdCLGFBQUssSUFBSSxZQUFZO0FBQUEsTUFDdkIsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssTUFBTSxPQUFPO0FBQ2xCLGFBQUssTUFBTSxXQUFXO0FBQ3RCLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsQ0FBQztBQUVELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLGFBQUssTUFBTSxRQUFRLFVBQVU7QUFDN0IsYUFBSyxJQUFJLFVBQVUsSUFBSTtBQUN2QixhQUFLLG9CQUFvQjtBQUN6QixhQUFLLGNBQWMsVUFBVSxPQUFPLFFBQVE7QUFBQSxNQUM5QyxDQUFDO0FBRUQsWUFBTSxnQkFBZ0IsTUFBTTtBQUMxQixhQUFLLE1BQU0sUUFBUSxVQUFVO0FBQzdCLGFBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxhQUFLLElBQUksVUFBVSxLQUFLO0FBQUEsTUFDMUI7QUFDQSxXQUFLLGlCQUFpQixpQkFBaUIsU0FBUyxhQUFhO0FBQzdELFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLGFBQWE7QUFFNUQsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRCxhQUFLLE1BQU0sUUFBUSxVQUFVO0FBQzdCLGFBQUssY0FBYyxJQUFJO0FBQUEsTUFDekIsQ0FBQztBQUVELFdBQUssZUFBZSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xELFlBQUksQ0FBQyxLQUFLLGdCQUFpQjtBQUMzQixZQUFJLEtBQUssSUFBSSxlQUFlLEtBQUssZ0JBQWdCLEVBQUUsR0FBRztBQUNwRCxlQUFLLGNBQWMsS0FBSyxlQUFlO0FBQUEsUUFDekM7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxhQUFLLE1BQU0sUUFBUSxVQUFVO0FBQzdCLGFBQUssSUFBSSxhQUFhO0FBQUEsTUFDeEIsQ0FBQztBQUVELFdBQUssZUFBZSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xELGFBQUssTUFBTSxRQUFRLFVBQVU7QUFDN0IsYUFBSyxJQUFJLGdCQUFnQjtBQUFBLE1BQzNCLENBQUM7QUFFRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxhQUFLLE1BQU0sUUFBUSxjQUFjO0FBQ2pDLGFBQUssa0JBQWtCO0FBQ3ZCLGFBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUMxQyxhQUFLLElBQUksYUFBYTtBQUFBLE1BQ3hCLENBQUM7QUFHRCxhQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxZQUFJLEVBQUUsUUFBUSxVQUFVO0FBQ3RCLGNBQUksQ0FBQyxLQUFLLFNBQVMsVUFBVSxTQUFTLFFBQVEsR0FBRztBQUMvQyxpQkFBSyxJQUFJLGFBQWE7QUFBQSxVQUN4QixXQUFXLENBQUMsS0FBSyxjQUFjLFVBQVUsU0FBUyxRQUFRLEdBQUc7QUFDM0QsaUJBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxpQkFBSyxJQUFJLFVBQVUsS0FBSztBQUFBLFVBQzFCLE9BQU87QUFDTCxpQkFBSyxjQUFjLElBQUk7QUFBQSxVQUN6QjtBQUFBLFFBQ0YsV0FBVyxFQUFFLFFBQVEsT0FBTyxLQUFLLElBQUksV0FBVyxTQUFTO0FBQ3ZELFlBQUUsZUFBZTtBQUNqQixlQUFLLFNBQVMsTUFBTTtBQUFBLFFBQ3RCO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFdBQUssSUFBSSxHQUFHLGdCQUFnQixNQUFNLEtBQUssT0FBTyxDQUFDO0FBQy9DLFdBQUssSUFBSSxHQUFHLGdCQUFnQixNQUFNLEtBQUssTUFBTSxRQUFRLGlCQUFpQixFQUFFLFFBQVEsS0FBSyxDQUFDLENBQUM7QUFDdkYsV0FBSyxJQUFJLEdBQUcsbUJBQW1CLE1BQU0sS0FBSyxNQUFNLFFBQVEsZ0JBQWdCLEVBQUUsUUFBUSxJQUFJLENBQUMsQ0FBQztBQUN4RixXQUFLLElBQUksR0FBRyxtQkFBbUIsQ0FBQyxVQUFVO0FBQ3hDLGFBQUssTUFBTSxRQUFRLE1BQU0sVUFBVSxTQUFTLGVBQWUsZ0JBQWdCLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFBQSxNQUM3RixDQUFDO0FBQ0QsV0FBSyxJQUFJLEdBQUcsZ0JBQWdCLE1BQU07QUFDaEMsYUFBSyxNQUFNLFFBQVEsUUFBUSxFQUFFLFFBQVEsTUFBTSxRQUFRLE1BQU0sVUFBVSxJQUFJLENBQUM7QUFBQSxNQUMxRSxDQUFDO0FBQ0QsV0FBSyxJQUFJLEdBQUcscUJBQXFCLE1BQU07QUFDckMsYUFBSyxNQUFNLFFBQVEsV0FBVyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQUEsTUFDaEQsQ0FBQztBQUNELFdBQUssSUFBSSxHQUFHLG1CQUFtQixNQUFNO0FBQ25DLGFBQUssTUFBTSxRQUFRLFlBQVksRUFBRSxRQUFRLEtBQUssQ0FBQztBQUFBLE1BQ2pELENBQUM7QUFDRCxXQUFLLElBQUksR0FBRyxrQkFBa0IsQ0FBQyxVQUFVLEtBQUssYUFBYSxLQUFLLENBQUM7QUFBQSxJQUNuRTtBQUFBLElBRU8sY0FBYyxTQUFrQztBQUNyRCxXQUFLLGtCQUFrQjtBQUN2QixVQUFJLENBQUMsU0FBUztBQUNaLGFBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUMxQztBQUFBLE1BQ0Y7QUFFQSxZQUFNLFdBQVcsS0FBSyxJQUFJLFlBQVksSUFBSSxRQUFRLFVBQVU7QUFDNUQsWUFBTSxhQUNKLEtBQUssSUFBSSxTQUFTLFVBQVUsVUFBVSxXQUFXLEtBQUssSUFBSSxTQUFTO0FBRXJFLFdBQUssYUFBYSxjQUFjLFFBQVEsT0FDcEMsMkJBQXNCLFVBQVUsUUFBUSxRQUFRLEtBQ2hELDRCQUF1QixVQUFVLFFBQVEsUUFBUTtBQUVyRCxVQUFJLFFBQVEsTUFBTTtBQUNoQixhQUFLLFlBQVksY0FDZjtBQUNGLGFBQUssZUFBZSxjQUFjO0FBQ2xDLGFBQUssZUFBZSxXQUFXO0FBQUEsTUFDakMsT0FBTztBQUNMLGFBQUssWUFBWSxjQUFjLGFBQzNCLGlKQUNBO0FBQ0osYUFBSyxlQUFlLGNBQWMscUNBQXFDLGlCQUFpQjtBQUN4RixhQUFLLGVBQWUsV0FBVyxLQUFLLElBQUksU0FBUztBQUFBLE1BQ25EO0FBRUEsV0FBSyxlQUFlLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDL0M7QUFBQSxJQUVRLGFBQWEsT0FBMkI7QUFDOUMsV0FBSyxVQUFVLGNBQWMsTUFBTTtBQUNuQyxXQUFLLFNBQVMsY0FBYyxNQUFNO0FBQ2xDLFdBQUssUUFBUSxjQUFjLE1BQU07QUFDakMsV0FBSyxTQUFTLFlBQVksMkJBQXNCLE1BQU0sU0FBUyxjQUFjLE1BQU0sUUFBUTtBQUMzRixXQUFLLFNBQVMsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUN6QztBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFdBQUssUUFBUSxjQUFjLEtBQUssTUFBTSxRQUFRLElBQUksVUFBVTtBQUFBLElBQzlEO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTLFVBQVUsS0FBSyxJQUFJLFdBQVc7QUFDL0QsV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLE1BQU07QUFDbkQsV0FBSyxlQUFlLFVBQVUsT0FBTyxVQUFVLENBQUMsTUFBTTtBQUN0RCxVQUFJLFFBQVE7QUFDVixhQUFLLGFBQWEsY0FBYyxlQUFlLEtBQUssSUFBSSxTQUFTLFdBQVcsS0FBSyxLQUFLO0FBQUEsVUFDcEYsS0FBSyxJQUFJLFNBQVM7QUFBQSxRQUNwQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLFNBQWU7QUFDcEIsWUFBTSxPQUFPLEtBQUssSUFBSSxZQUFZO0FBQ2xDLFlBQU0sVUFBVSxLQUFLLFdBQVc7QUFFaEMsV0FBSyxZQUFZLFVBQVUsT0FBTyxVQUFVLEtBQUssV0FBVyxPQUFPO0FBQ25FLFdBQUssT0FBTyxVQUFVLE9BQU8sVUFBVSxDQUFDLE9BQU87QUFDL0MsV0FBSyxVQUFVLFVBQVUsT0FBTyxVQUFVLENBQUMsT0FBTztBQUNsRCxXQUFLLFNBQVMsVUFBVSxPQUFPLFVBQVUsS0FBSyxJQUFJLGdCQUFnQixJQUFJO0FBR3RFLFdBQUssVUFBVSxjQUFjLEdBQUcsS0FBSyxNQUFNO0FBQzNDLFdBQUssYUFBYSxjQUFjLEtBQUssZUFDakMsR0FBRyxLQUFLLFNBQVMsSUFBSSxLQUFLLFlBQVksS0FDdEM7QUFDSixXQUFLLFlBQVksY0FDZixLQUFLLHFCQUFxQixPQUFPLEdBQUcsS0FBSyxpQkFBaUIsUUFBUSxDQUFDLENBQUMsU0FBUztBQUMvRSxXQUFLLFlBQVksY0FBYyxHQUFHLEtBQUssa0JBQWtCO0FBQ3pELFdBQUssY0FBYyxjQUFjLEtBQUssY0FDbEMsR0FBRyxLQUFLLG1CQUFtQixZQUMzQixHQUFHLEtBQUssbUJBQW1CLE1BQU0sS0FBSyxnQkFBZ0I7QUFDMUQsV0FBSyxVQUFVLGNBQWMsR0FBRyxLQUFLLGdCQUFnQixNQUFNLEtBQUssbUJBQW1CO0FBQ25GLFdBQUssa0JBQWtCLGNBQWMsR0FBRyxLQUFLLGdCQUFnQixJQUMzRCxLQUFLLHFCQUFxQixJQUFJLFVBQVUsUUFDMUM7QUFFQSxXQUFLLFNBQVMsY0FBYyxHQUFHLEtBQUssZUFBZTtBQUNuRCxXQUFLLFNBQVMsVUFBVSxPQUFPLFVBQVUsS0FBSyxrQkFBa0IsQ0FBQztBQUNqRSxXQUFLLGdCQUFnQjtBQUVyQixZQUFNLGFBQWEsU0FBUyxlQUFlLGlCQUFpQjtBQUM1RCxVQUFJLFlBQVk7QUFDZCxtQkFBVyxjQUFjLGNBQWMsWUFBWTtBQUFBLE1BQ3JEO0FBR0EsWUFBTSxVQUFVLFdBQVcsS0FBSyxnQkFBZ0IsS0FBSyxLQUFLLGdCQUFnQjtBQUMxRSxXQUFLLGVBQWUsVUFBVSxPQUFPLFVBQVUsQ0FBQyxPQUFPO0FBQ3ZELFVBQUksU0FBUztBQUNYLGFBQUssYUFBYSxjQUFjLGlCQUFpQixLQUFLLFlBQVk7QUFDbEUsWUFBSSxLQUFLLGlCQUFpQixHQUFHO0FBQzNCLGVBQUssU0FBUyxjQUFjO0FBQzVCLGVBQUssUUFBUSxjQUNYO0FBQUEsUUFDSixXQUFXLEtBQUssaUJBQWlCLEdBQUc7QUFDbEMsZUFBSyxTQUFTLGNBQWM7QUFDNUIsZUFBSyxRQUFRLGNBQ1g7QUFBQSxRQUNKLE9BQU87QUFDTCxlQUFLLFNBQVMsY0FBYztBQUM1QixlQUFLLFFBQVEsY0FDWDtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBRUEsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssaUJBQWlCO0FBRXRCLFVBQUksS0FBSyxpQkFBaUI7QUFDeEIsY0FBTSxjQUFjLEtBQUssSUFBSSxTQUFTLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLGdCQUFpQixFQUFFO0FBQ25GLFlBQUksYUFBYTtBQUNmLGVBQUssY0FBYyxXQUFXO0FBQUEsUUFDaEMsT0FBTztBQUNMLGVBQUssY0FBYyxJQUFJO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBR0EsWUFBTSxRQUFRLEtBQUssV0FBVyxhQUFhLEtBQUssV0FBVztBQUMzRCxXQUFLLFNBQVMsVUFBVSxPQUFPLFVBQVUsQ0FBQyxLQUFLO0FBQy9DLFVBQUksT0FBTztBQUNULGNBQU0sTUFBTSxLQUFLLFdBQVc7QUFDNUIsYUFBSyxVQUFVLGNBQWMsTUFBTSwyQkFBMkI7QUFDOUQsYUFBSyxTQUFTLGNBQWMsTUFBTSxxQ0FBcUM7QUFDdkUsYUFBSyxXQUFXLGNBQWMsTUFDMUIsb0lBQ0E7QUFDSixhQUFLLGVBQWUsVUFBVSxPQUFPLFVBQVUsQ0FBQyxHQUFHO0FBQ25ELGFBQUssU0FBUyxZQUFZO0FBQUEsNkZBRXRCLEtBQUsscUJBQXFCLE9BQU8sR0FBRyxLQUFLLGlCQUFpQixRQUFRLENBQUMsQ0FBQyxTQUFTLElBQy9FO0FBQUEsaUdBQ3lGLEtBQUssa0JBQWtCO0FBQUEsaUdBQ3ZCLEtBQUssbUJBQW1CO0FBQUEsK0ZBQzFCLEtBQUssUUFBUTtBQUFBO0FBQUEsTUFFeEc7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixXQUFLLGFBQWEsWUFBWSxhQUFhLElBQUksQ0FBQyxVQUFVO0FBQ3hELGNBQU0sV0FBVyxLQUFLLElBQUksaUJBQWlCLElBQUksTUFBTSxFQUFFO0FBQ3ZELGVBQU8sMEJBQTBCLFdBQVcsS0FBSyxRQUFRLFlBQVksTUFBTSxXQUFXO0FBQUEsZ0JBQzVFLFdBQVcsY0FBTyxXQUFJO0FBQUEsZ0JBQ3RCLE1BQU0sSUFBSSxHQUFHLFdBQVcsS0FBSyxNQUFNLFVBQVUsTUFBTSxLQUFLLE1BQU0sZ0JBQWdCLFVBQVU7QUFBQTtBQUFBLE1BRXBHLENBQUMsRUFBRSxLQUFLLEVBQUU7QUFBQSxJQUNaO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsVUFBSSxLQUFLLElBQUksV0FBVyxXQUFXLEdBQUc7QUFDcEMsYUFBSyxnQkFBZ0IsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFNakM7QUFBQSxNQUNGO0FBRUEsWUFBTSxlQUFlLEtBQUssSUFBSTtBQUM5QixZQUFNLFVBQ0osaUJBQWlCLEtBQUssSUFBSSxZQUFZLEtBQUssS0FBSyxJQUFJLFVBQVU7QUFFaEUsV0FBSyxnQkFBZ0IsWUFBWSxLQUFLLElBQUksV0FDdkMsSUFBSSxDQUFDLE1BQU07QUFDVixjQUFNLFdBQVcsS0FBSyxJQUFJLFFBQVEsSUFBSSxFQUFFLElBQUksR0FBRyxRQUFRLEVBQUU7QUFDekQsY0FBTSxTQUFTLEtBQUssSUFBSSxRQUFRLElBQUksRUFBRSxFQUFFLEdBQUcsUUFBUSxFQUFFO0FBQ3JELGNBQU0sTUFBTSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBTSxFQUFFLGlCQUFpQixFQUFFLGdCQUFpQixHQUFHLENBQUM7QUFDakYsY0FBTSxXQUFXLE1BQU0sS0FBSyxTQUFTLE1BQU0sS0FBSyxTQUFTO0FBQ3pELGNBQU0sWUFBWSxDQUFDLGVBQ2Ysb0JBQ0EsS0FBSyxJQUFJLFlBQVksSUFDckIsZUFDQTtBQUVKLGVBQU87QUFBQSxzQ0FDdUIsTUFBTSxLQUFLLFdBQVcsRUFBRTtBQUFBO0FBQUE7QUFBQSw4Q0FHaEIsUUFBUSxXQUFNLE1BQU07QUFBQSw2Q0FDckIsRUFBRSxLQUFLLFdBQU0sRUFBRSxLQUFLO0FBQUE7QUFBQTtBQUFBO0FBQUEsbUNBSTlCLEVBQUUsZUFBZSxRQUFRLENBQUMsQ0FBQyx1QkFBdUIsRUFBRSxlQUFlO0FBQUEsK0JBQ3ZFLEVBQUUsWUFBWTtBQUFBO0FBQUE7QUFBQSwwQ0FHSCxRQUFRLGtCQUFrQixHQUFHO0FBQUE7QUFBQTtBQUFBLGdFQUdQLEVBQUUsRUFBRTtBQUFBO0FBQUE7QUFBQTtBQUFBLDhEQUlOLEVBQUUsRUFBRSxzQkFDbEQsVUFBVSxLQUFLLFVBQ2pCO0FBQUE7QUFBQSx3QkFFVSxTQUFTO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxNQUszQixDQUFDLEVBQ0EsS0FBSyxFQUFFO0FBRVYsV0FBSyxnQkFBZ0IsaUJBQW9DLFlBQVksRUFBRSxRQUFRLENBQUMsUUFBUTtBQUN0RixZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZ0JBQU0sU0FBUyxJQUFJLFFBQVE7QUFDM0IsZ0JBQU0sT0FBTyxJQUFJLFFBQVE7QUFDekIsY0FBSSxVQUFVLE1BQU07QUFDbEIsaUJBQUssSUFBSSxjQUFjLFFBQVEsSUFBSTtBQUFBLFVBQ3JDO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFlBQU0sT0FBTyxLQUFLLElBQUksWUFBWTtBQUNsQyxZQUFNLFVBQ0osS0FBSyxRQUFRLGlCQUFpQixPQUMxQixHQUFHLEtBQUssUUFBUSxhQUFhLFFBQVEsQ0FBQyxDQUFDLFNBQ3ZDO0FBQ04sV0FBSyxjQUFjLFlBQVk7QUFBQSwrRkFDNEQsS0FBSyxrQkFBa0I7QUFBQSwyRkFDM0IsS0FBSyxpQkFBaUIsZUFBZSxDQUFDO0FBQUEsNkZBQ3BDLE9BQU87QUFBQSw0RkFDUixLQUFLO0FBQUEsUUFDekYsS0FBSyxRQUFRO0FBQUEsUUFDYixLQUFLO0FBQUEsTUFDUCxDQUFDO0FBQUE7QUFBQSxJQUVMO0FBQUEsRUFDRjs7O0FQN2NBLE1BQU0sY0FBYztBQUNwQixNQUFNLGtCQUFtQztBQUFBLElBQ3ZDLFdBQVc7QUFBQSxJQUNYLGNBQWM7QUFBQSxJQUNkLGlCQUFpQjtBQUFBLEVBQ25CO0FBRUEsaUJBQWUsT0FBc0I7QUFFbkMsUUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixZQUFNLFFBQVEsS0FBSztBQUFBLFFBQ2pCLFNBQVMsTUFBTTtBQUFBLFFBQ2YsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsR0FBRyxDQUFDO0FBQUEsTUFDbkQsQ0FBQztBQUFBLElBQ0g7QUFHQSxVQUFNLGFBQWEsTUFBTSxVQUEyQixhQUFhLGVBQWU7QUFDaEYsVUFBTSxVQUEyQjtBQUFBLE1BQy9CLFdBQVcsT0FBTyxTQUFTLFlBQVksU0FBUyxJQUFJLFdBQVcsWUFBWTtBQUFBLE1BQzNFLGNBQ0UsT0FBTyxZQUFZLGlCQUFpQixZQUFZLE9BQU8sU0FBUyxXQUFXLFlBQVksSUFDbkYsV0FBVyxlQUNYO0FBQUEsTUFDTixpQkFBaUIsT0FBTyxTQUFTLFlBQVksZUFBZSxJQUFJLFdBQVcsa0JBQWtCO0FBQUEsSUFDL0Y7QUFHQSxVQUFNLFFBQVEsWUFBWTtBQUFBLE1BQ3hCLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLGdCQUFnQjtBQUFBLElBQ2xCLENBQUM7QUFDRCxTQUFLLE1BQU0sS0FBSztBQUFBLE1BQ2QsS0FBSztBQUFBLE1BQ0wsVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsVUFBVTtBQUFBLElBQ1osQ0FBQztBQUVELFVBQU0sTUFBTSxJQUFJLGVBQWU7QUFDL0IsVUFBTSxXQUFXLElBQUksU0FBUztBQUM5QixRQUFJO0FBRUosYUFBUyxlQUFlLEtBQUssQ0FBQyxZQUFZO0FBQ3hDLFVBQUksY0FBYyxPQUFPO0FBQUEsSUFDM0IsQ0FBQztBQUVELFVBQU0sSUFBSSxjQUFjLEtBQUssT0FBTyxNQUFNLFVBQVUsT0FBTztBQUczRCxVQUFNLGNBQWMsTUFBdUI7QUFDekMsWUFBTSxPQUFPLElBQUksWUFBWTtBQUM3QixjQUFRLFlBQVksS0FBSyxJQUFJLFFBQVEsV0FBVyxLQUFLLFFBQVE7QUFDN0QsVUFBSSxLQUFLLHFCQUFxQixNQUFNO0FBQ2xDLGdCQUFRLGVBQ04sUUFBUSxpQkFBaUIsT0FDckIsS0FBSyxtQkFDTCxLQUFLLElBQUksUUFBUSxjQUFjLEtBQUssZ0JBQWdCO0FBQUEsTUFDNUQ7QUFDQSxhQUFPLEVBQUUsR0FBRyxRQUFRO0FBQUEsSUFDdEI7QUFFQSxRQUFJLEdBQUcscUJBQXFCLE1BQU07QUFDaEMsY0FBUSxtQkFBbUI7QUFDM0IsV0FBSyxVQUFVLGFBQWEsWUFBWSxDQUFDO0FBQUEsSUFDM0MsQ0FBQztBQUVELHFCQUFpQixPQUFPLEVBQUUsQ0FBQyxXQUFXLEdBQUcsWUFBWSxFQUFFLElBQUksRUFBRSxZQUFZLEtBQU0sQ0FBQztBQUdoRixVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLE9BQU8sQ0FBQyxRQUFRO0FBQUEsSUFDbEI7QUFFQSxVQUFNLGFBQWEsSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUd6QyxlQUFXLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDOUQsU0FBRyxlQUFlO0FBQUEsSUFDcEIsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxJQUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFNBQVMsSUFBSTtBQUNuQixZQUFJLFlBQVksS0FBSyxJQUFJLEdBQUcsT0FBTztBQUNuQyxlQUFPLFlBQVksTUFBUTtBQUN6QixnQkFBTSxRQUFRLEtBQUssSUFBSSxRQUFRLFNBQVM7QUFDeEMsY0FBSSxLQUFLLEtBQUs7QUFDZCx1QkFBYTtBQUFBLFFBQ2Y7QUFDQSxZQUFJLE9BQU87QUFBQSxNQUNiO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxVQUFVLElBQUk7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksVUFBVSxLQUFLO0FBQUEsTUFDckI7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLGFBQWE7QUFDakIsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUFBLE1BQ0EsYUFBYSxZQUFvQixHQUFvQjtBQUNuRCxjQUFNLEtBQUssSUFBSSxhQUFhLFlBQVksQ0FBQztBQUN6QyxZQUFJLE9BQU87QUFDWCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsZUFBZSxXQUE0QjtBQUN6QyxjQUFNLEtBQUssSUFBSSxlQUFlLFNBQVM7QUFDdkMsWUFBSSxPQUFPO0FBQ1gsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLGNBQWMsWUFBb0IsT0FBMkI7QUFDM0QsY0FBTSxLQUFLLElBQUksY0FBYyxZQUFZLEtBQUs7QUFDOUMsWUFBSSxPQUFPO0FBQ1gsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLGVBQWU7QUFDYixZQUFJLGFBQWE7QUFDakIsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUFBLE1BQ0EsZUFBZTtBQUNiLFlBQUksYUFBYTtBQUNqQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQUEsTUFDQSxnQkFBZ0IsUUFBbUI7QUFDakMsWUFBSSxnQkFBZ0IsTUFBTTtBQUMxQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
