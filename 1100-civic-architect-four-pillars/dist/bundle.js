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

  // ../tmp/pf-build-phaser-shim-ecHRCc/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ecHRCc/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/MetropolisScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/civicData.ts
  var PILLARS = [
    {
      id: "macro",
      title: "Macroeconomics & Public Goods",
      shortTitle: "Macro",
      icon: "\u{1F3DB}",
      color: "#f5a623",
      landmarkKey: "landmark_macro",
      conceptId: "balanced_budget",
      summary: "Balance city budgets, fund public transit & parks, and teach financial literacy."
    },
    {
      id: "dialogue",
      title: "Civic Dialogue & Media Literacy",
      shortTitle: "Dialogue",
      icon: "\u{1F4AC}",
      color: "#f06565",
      landmarkKey: "landmark_dialogue",
      conceptId: "media_literacy",
      summary: "Build public trust through fact-checking workshops, town halls, and clear communication."
    },
    {
      id: "research",
      title: "Open Research & Innovation",
      shortTitle: "Research",
      icon: "\u{1F52C}",
      color: "#2dd4bf",
      landmarkKey: "landmark_research",
      conceptId: "open_access",
      summary: "Invest in open libraries, STEM & humanities grants, and clean renewable energy."
    },
    {
      id: "democracy",
      title: "Inclusive Democracy",
      shortTitle: "Democracy",
      icon: "\u2696",
      color: "#34d399",
      landmarkKey: "landmark_democracy",
      conceptId: "participatory_budgeting",
      summary: "Empower residents with participatory budgeting, accessible voting, and neighborhood councils."
    }
  ];
  var POLICIES = [
    // Pillar 1: Macroeconomics & Public Goods
    {
      id: "transit_parks",
      pillar: "macro",
      name: "Green Transit & Public Parks",
      shortLabel: "Transit & Parks",
      annualCost: 6,
      conceptId: "public_goods",
      effects: { prosperity: 2.2, equity: 1 }
    },
    {
      id: "fin_literacy",
      pillar: "macro",
      name: "K-12 Financial Literacy Curricula",
      shortLabel: "Financial Literacy",
      annualCost: 4,
      conceptId: "fiscal_multiplier",
      effects: { prosperity: 1.8, trust: 0.9 }
    },
    // Pillar 2: Civic Dialogue & Media Literacy
    {
      id: "media_workshops",
      pillar: "dialogue",
      name: "Media Literacy & Fact-Check Labs",
      shortLabel: "Media Literacy Labs",
      annualCost: 4,
      conceptId: "media_literacy",
      effects: { trust: 2.4, innovation: 0.6 }
    },
    {
      id: "town_halls",
      pillar: "dialogue",
      name: "Monthly Open Town Halls",
      shortLabel: "Open Town Halls",
      annualCost: 3,
      conceptId: "civic_trust",
      effects: { trust: 1.9, equity: 1.1 }
    },
    // Pillar 3: Open Research & Innovation
    {
      id: "open_libraries",
      pillar: "research",
      name: "Open Research Libraries Network",
      shortLabel: "Open Libraries",
      annualCost: 5,
      conceptId: "open_access",
      effects: { innovation: 2.4, equity: 0.9 }
    },
    {
      id: "green_grants",
      pillar: "research",
      name: "Clean Tech & Humanities Grants",
      shortLabel: "STEM + Arts Grants",
      annualCost: 6,
      conceptId: "green_transition",
      effects: { innovation: 2.3, prosperity: 1.2 }
    },
    // Pillar 4: Inclusive Democratic Institutions
    {
      id: "part_budget",
      pillar: "democracy",
      name: "Participatory Budgeting Councils",
      shortLabel: "Participatory Budget",
      annualCost: 4,
      conceptId: "participatory_budgeting",
      effects: { equity: 2.3, trust: 1.2 }
    },
    {
      id: "accessible_voting",
      pillar: "democracy",
      name: "Accessible Voting & Civic Rights",
      shortLabel: "Accessible Voting",
      annualCost: 3,
      conceptId: "equity",
      effects: { equity: 2.1, trust: 0.8 }
    }
  ];
  var ACTIONS = [
    {
      id: "targeted_relief",
      pillar: "macro",
      name: "Targeted Relief & Jobs Boost",
      cost: 14,
      cooldownYears: 3,
      conceptId: "counter_cyclical",
      description: "Support families and local small businesses during tight years.",
      effects: { prosperity: 6, equity: 3 }
    },
    {
      id: "public_workshop",
      pillar: "dialogue",
      name: "Citywide Civic Workshop",
      cost: 10,
      cooldownYears: 3,
      conceptId: "media_literacy",
      description: "Host interactive neighborhood dialogues that calm rumors and build trust.",
      effects: { trust: 7, equity: 2 }
    },
    {
      id: "innovation_expo",
      pillar: "research",
      name: "Youth Open-Knowledge Expo",
      cost: 12,
      cooldownYears: 3,
      conceptId: "open_access",
      description: "Showcase student science, history, and clean-energy prototypes.",
      effects: { innovation: 7, prosperity: 2 }
    },
    {
      id: "community_assembly",
      pillar: "democracy",
      name: "Neighborhood Assembly Vote",
      cost: 10,
      cooldownYears: 3,
      conceptId: "participatory_budgeting",
      description: "Let residents vote directly on local park, library, and crosswalk upgrades.",
      effects: { equity: 7, trust: 3 }
    }
  ];
  var CONCEPTS = {
    balanced_budget: {
      id: "balanced_budget",
      term: "Balanced Budget & Treasury",
      category: "Macroeconomics",
      plainEnglish: "A balanced budget means a city collects enough tax revenue from a healthy economy to pay for its schools, parks, and services without piling up unmanageable debt.",
      realWorld: "Just like a family budget compares income and monthly bills, cities plan annual budgets so they can save during good years and help residents during tough ones.",
      inGame: "Keep your Treasury above $0M! Higher Prosperity and Innovation grow annual tax revenue so you can fund more programs."
    },
    public_goods: {
      id: "public_goods",
      term: "Public Goods",
      category: "Macroeconomics",
      plainEnglish: "Public goods are shared resources\u2014like parks, sidewalks, clean air, and public transit\u2014that everyone in a community can use and benefit from together.",
      realWorld: "When a city builds reliable light rail and shady parks, commuting gets cheaper, local shops get more visitors, and neighborhoods stay healthier.",
      inGame: "Funding Green Transit & Public Parks lifts both Prosperity and Equity every year while illuminating the Transit Hub."
    },
    fiscal_multiplier: {
      id: "fiscal_multiplier",
      term: "Fiscal Multiplier & Financial Literacy",
      category: "Macroeconomics",
      plainEnglish: "Smart public investments create a ripple effect: money spent on schools, transit, or small businesses gets spent again at local stores, growing the whole city economy.",
      realWorld: "Teaching K-12 financial literacy helps families budget, avoid scams, and save for the future, making the whole community more resilient.",
      inGame: "K-12 Financial Literacy Curricula steadies Prosperity and cushions your city during economic downturns."
    },
    counter_cyclical: {
      id: "counter_cyclical",
      term: "Counter-Cyclical Relief",
      category: "Macroeconomics",
      plainEnglish: "Saving a rainy-day reserve during boom years so the city can step in with targeted relief when a market slump hits.",
      realWorld: "During recessions, targeted job training and small-business grants help communities bounce back faster than cutting essential services.",
      inGame: "Use Targeted Relief & Jobs Boost to lift Prosperity and Equity right when a downturn strikes."
    },
    media_literacy: {
      id: "media_literacy",
      term: "Media Literacy",
      category: "Civic Dialogue",
      plainEnglish: "The skill of checking sources, spotting misleading headlines, and separating verified facts from rumors before sharing information.",
      realWorld: "Schools, libraries, and community workshops teach students and adults how to verify news so neighbors can solve problems based on shared facts.",
      inGame: "Media Literacy Labs protect Public Trust and reduce the impact of Misinformation Waves."
    },
    civic_trust: {
      id: "civic_trust",
      term: "High-Trust Civic Dialogue",
      category: "Civic Dialogue",
      plainEnglish: "When neighbors and city leaders listen respectfully and explain decisions openly, people trust each other enough to tackle big challenges together.",
      realWorld: "Open town halls let residents ask questions directly and see how their feedback shapes real neighborhood improvements.",
      inGame: "Keep Public Trust healthy! If Trust falls to 0, residents lose confidence and your civic term ends early."
    },
    open_access: {
      id: "open_access",
      term: "Open Research & Free Knowledge",
      category: "Open Research",
      plainEnglish: "Making books, scientific data, and historical archives freely available at public libraries so any student, teacher, or inventor can learn and build new ideas.",
      realWorld: "Open research libraries let students from every zip code access the same discoveries as top universities.",
      inGame: "Open Research Libraries boost Innovation and Equity, lighting up the Grand Library & Observatory."
    },
    green_transition: {
      id: "green_transition",
      term: "Clean Energy Transition",
      category: "Open Research",
      plainEnglish: "Upgrading city power, transit, and buildings from polluting fuels to renewable solar, wind, and energy-efficient design.",
      realWorld: "Clean energy creates skilled local jobs, lowers utility bills over time, and keeps city air clean for families.",
      inGame: "Clean Tech & Humanities Grants boost both Innovation and long-term Prosperity."
    },
    participatory_budgeting: {
      id: "participatory_budgeting",
      term: "Participatory Budgeting",
      category: "Inclusive Democracy",
      plainEnglish: "A democratic process where everyday residents\u2014including youth\u2014propose and vote directly on how to spend a slice of the city budget.",
      realWorld: "Hundreds of real cities use participatory budgeting to fund neighborhood playgrounds, crosswalk safety, and library maker-spaces.",
      inGame: "Participatory Budgeting Councils strongly boost both Equity and Public Trust."
    },
    equity: {
      id: "equity",
      term: "Equity & Inclusive Institutions",
      category: "Inclusive Democracy",
      plainEnglish: "Designing city services, voting access, and public spaces so every resident\u2014regardless of age, background, or neighborhood\u2014has a fair voice and opportunity.",
      realWorld: "Accessible ramps, multilingual ballots, and neighborhood councils ensure decisions reflect the whole city, not just a few voices.",
      inGame: "High Equity unlocks Four-Pillar Synergy bonuses and illuminates the Democratic Assembly Hall."
    },
    prosperity: {
      id: "prosperity",
      term: "Shared Prosperity",
      category: "Macroeconomics",
      plainEnglish: "A strong local economy where businesses thrive, jobs are plentiful, and families can afford housing, food, and education.",
      realWorld: "Prosperity is measured not just by total dollars, but by how reliably a city supports everyday well-being.",
      inGame: "Higher Prosperity increases your annual tax revenue so you can invest across all four pillars."
    },
    civic_synergy: {
      id: "civic_synergy",
      term: "Four-Pillar Civic Synergy",
      category: "Systems Thinking",
      plainEnglish: "Cities work best as connected systems: a strong economy funds libraries, libraries fuel innovation, media literacy builds trust, and inclusive democracy keeps growth fair.",
      realWorld: "History shows that thriving cities balance economic health, open inquiry, truthful dialogue, and fair representation together.",
      inGame: "Keep all four pillar scores close and above 65 to unlock Harmonious and Golden Age bonus growth!"
    }
  };
  var CIVIC_EVENTS = [
    {
      id: "market_slump",
      year: 4,
      title: "Regional Economic Downturn",
      category: "Macroeconomics Event",
      description: "A regional market slump has slowed local shops and reduced city tax revenue. Families are worried about household budgets and job security.",
      conceptId: "counter_cyclical",
      choices: [
        {
          id: "relief_and_literacy",
          title: "Targeted Relief + Financial Literacy",
          description: "Use treasury reserves for small-business grants and launch family budgeting workshops in schools.",
          effectsSummary: "Treasury -$16M | Prosperity +7 | Trust +4 | Equity +4",
          conceptId: "fiscal_multiplier",
          effects: { treasury: -16, prosperity: 7, trust: 4, equity: 4 }
        },
        {
          id: "targeted_cuts",
          title: "Targeted Administrative Cuts",
          description: "Trim non-essential overhead while protecting core schools and parks to keep the budget steady.",
          effectsSummary: "Treasury +$12M | Prosperity -3 | Trust -2",
          conceptId: "balanced_budget",
          effects: { treasury: 12, prosperity: -3, trust: -2 }
        },
        {
          id: "public_forum_budget",
          title: "Co-Design Recovery at Public Workshops",
          description: "Invite residents and local merchants to prioritize emergency spending together.",
          effectsSummary: "Treasury -$8M | Prosperity +3 | Trust +6 | Equity +3",
          conceptId: "participatory_budgeting",
          effects: { treasury: -8, prosperity: 3, trust: 6, equity: 3 }
        }
      ]
    },
    {
      id: "misinfo_wave",
      year: 8,
      title: "Viral Misinformation Wave",
      category: "Civic Dialogue Event",
      description: "Confusing rumors about the city transit budget are spreading fast online, sparking heated arguments at neighborhood meetings.",
      conceptId: "media_literacy",
      choices: [
        {
          id: "fact_workshops",
          title: "Launch Community Fact-Check Workshops",
          description: "Partner with librarians and local teachers to host friendly media-literacy sessions and publish an open budget explorer.",
          effectsSummary: "Treasury -$10M | Trust +9 | Innovation +3",
          conceptId: "media_literacy",
          effects: { treasury: -10, trust: 9, innovation: 3 }
        },
        {
          id: "open_townhall",
          title: "Host Live Q&A Town Hall",
          description: "Answer every resident question transparently on local community radio and town hall streams.",
          effectsSummary: "Treasury -$4M | Trust +6 | Equity +3",
          conceptId: "civic_trust",
          effects: { treasury: -4, trust: 6, equity: 3 }
        },
        {
          id: "ignore_rumors",
          title: "Wait It Out & Save Funds",
          description: "Avoid spending extra funds and hope the online rumors fade on their own.",
          effectsSummary: "Treasury +$4M | Trust -7 | Equity -3",
          effects: { treasury: 4, trust: -7, equity: -3 }
        }
      ]
    },
    {
      id: "clean_energy_shift",
      year: 12,
      title: "Clean Energy Transition Opportunity",
      category: "Open Research Event",
      description: "Engineers from the Open Research Library designed a solar microgrid and wind-power plan that can cut energy bills and clean the city air.",
      conceptId: "green_transition",
      choices: [
        {
          id: "full_green_grid",
          title: "Build Community Solar & Wind Grid",
          description: "Invest upfront in solar rooftops and clean-tech apprenticeships for high schoolers.",
          effectsSummary: "Treasury -$18M | Innovation +9 | Prosperity +5 | Equity +3",
          conceptId: "green_transition",
          effects: { treasury: -18, innovation: 9, prosperity: 5, equity: 3 }
        },
        {
          id: "phased_pilot",
          title: "Start with Schools & Libraries Pilot",
          description: "Test solar canopies on public libraries first to prove savings before expanding.",
          effectsSummary: "Treasury -$8M | Innovation +5 | Prosperity +2",
          effects: { treasury: -8, innovation: 5, prosperity: 2 }
        },
        {
          id: "private_bid",
          title: "License Design for Revenue",
          description: "Share the blueprint with regional utilities for a licensing fee to bolster the treasury.",
          effectsSummary: "Treasury +$16M | Innovation +3 | Equity -2",
          effects: { treasury: 16, innovation: 3, equity: -2 }
        }
      ]
    },
    {
      id: "housing_transit_crunch",
      year: 16,
      title: "Growing City Transit & Housing Crunch",
      category: "Metropolis Growth Event",
      description: "Knowledge City is attracting new families! Longer commutes and rising rents mean neighborhoods need smarter transit and walkable housing.",
      conceptId: "public_goods",
      choices: [
        {
          id: "transit_oriented",
          title: "Expand Light Rail & Mixed-Income Housing",
          description: "Build walkable apartments near monorail stations with community green spaces.",
          effectsSummary: "Treasury -$16M | Prosperity +6 | Equity +7 | Trust +3",
          conceptId: "public_goods",
          effects: { treasury: -16, prosperity: 6, equity: 7, trust: 3 }
        },
        {
          id: "bus_lanes",
          title: "Rapid Electric Bus Corridors",
          description: "A nimble, budget-friendly upgrade that speeds up commutes across all districts.",
          effectsSummary: "Treasury -$7M | Prosperity +3 | Equity +4",
          effects: { treasury: -7, prosperity: 3, equity: 4 }
        },
        {
          id: "developer_fees",
          title: "Collect Commercial Impact Fees",
          description: "Raise city funds from new commercial towers, though commutes stay crowded for now.",
          effectsSummary: "Treasury +$15M | Prosperity +2 | Equity -4 | Trust -2",
          effects: { treasury: 15, prosperity: 2, equity: -4, trust: -2 }
        }
      ]
    },
    {
      id: "youth_civic_surge",
      year: 20,
      title: "Youth Civic Engagement Surge",
      category: "Inclusive Democracy Event",
      description: "Middle and high school students across Knowledge City have organized a Youth Civic Council proposing weekend maker-spaces and urban gardens.",
      conceptId: "participatory_budgeting",
      choices: [
        {
          id: "youth_seat",
          title: "Fund Youth Participatory Budget",
          description: "Give student delegates a dedicated civic grant to build neighborhood gardens and coding clubs.",
          effectsSummary: "Treasury -$10M | Equity +8 | Trust +6 | Innovation +4",
          conceptId: "participatory_budgeting",
          effects: { treasury: -10, equity: 8, trust: 6, innovation: 4 }
        },
        {
          id: "advisory_board",
          title: "Create Civic Mentorship Program",
          description: "Pair students with city planners and librarians for free hands-on workshops.",
          effectsSummary: "Treasury -$3M | Equity +4 | Trust +4 | Innovation +2",
          effects: { treasury: -3, equity: 4, trust: 4, innovation: 2 }
        },
        {
          id: "symbolic_day",
          title: "Host One-Day Student Recognition",
          description: "Celebrate student leaders at City Hall without changing the annual budget.",
          effectsSummary: "Trust +1 | Equity -2",
          effects: { trust: 1, equity: -2 }
        }
      ]
    },
    {
      id: "supply_squeeze",
      year: 24,
      title: "Global Supply Chain & Tech Shift",
      category: "Macroeconomics & Research Event",
      description: "Automated tools and shifting trade routes are changing local jobs. Workers are asking how to prepare for the next decade.",
      conceptId: "open_access",
      choices: [
        {
          id: "lifelong_learning",
          title: "Open-Access Retraining & Trade Grants",
          description: "Use public libraries and community colleges to offer free skills certificates and financial coaching.",
          effectsSummary: "Treasury -$14M | Prosperity +6 | Innovation +6 | Equity +5",
          conceptId: "open_access",
          effects: { treasury: -14, prosperity: 6, innovation: 6, equity: 5 }
        },
        {
          id: "innovation_hub",
          title: "Co-Op Small Business Incubator",
          description: "Help local makers and neighborhood cooperatives share equipment and stay competitive.",
          effectsSummary: "Treasury -$9M | Prosperity +5 | Innovation +4",
          effects: { treasury: -9, prosperity: 5, innovation: 4 }
        },
        {
          id: "emergency_reserve",
          title: "Build Rainy-Day Reserve",
          description: "Hold back spending to guarantee a surplus heading into the final years.",
          effectsSummary: "Treasury +$14M | Prosperity -2 | Innovation -2",
          effects: { treasury: 14, prosperity: -2, innovation: -2 }
        }
      ]
    },
    {
      id: "capstone_summit",
      year: 28,
      title: "World Knowledge Cities Summit",
      category: "Celebratory Capstone Event",
      description: "Delegations from around the globe want to visit Knowledge City to learn how your four civic pillars work together!",
      conceptId: "civic_synergy",
      choices: [
        {
          id: "open_festival",
          title: "Host Open Civic Festival & Playbook",
          description: "Publish Knowledge City\u2019s open-source civic guide and celebrate with every neighborhood.",
          effectsSummary: "Treasury -$12M | All Four Pillars +5!",
          conceptId: "civic_synergy",
          effects: { treasury: -12, prosperity: 5, trust: 5, innovation: 5, equity: 5 }
        },
        {
          id: "scholar_exchange",
          title: "Global Student & Librarian Exchange",
          description: "Focus the summit on open research and K-12 civic education partnerships.",
          effectsSummary: "Treasury -$6M | Innovation +6 | Trust +4 | Equity +3",
          effects: { treasury: -6, innovation: 6, trust: 4, equity: 3 }
        },
        {
          id: "trade_showcase",
          title: "Green Economy Trade Showcase",
          description: "Highlight Knowledge City\u2019s clean-tech companies to bring in strong revenue.",
          effectsSummary: "Treasury +$18M | Prosperity +5 | Innovation +3",
          effects: { treasury: 18, prosperity: 5, innovation: 3 }
        }
      ]
    }
  ];
  var MILESTONES = [
    {
      id: "year_5_jubilee",
      year: 5,
      title: "Year 5 Civic Jubilee",
      message: "Knowledge City celebrates 5 years of thoughtful planning!",
      minAvgScore: 52
    },
    {
      id: "year_10_transit",
      year: 10,
      title: "Decade of Connected Transit",
      message: "A decade of growth! Electric transit and public spaces are thriving.",
      minAvgScore: 58
    },
    {
      id: "year_15_knowledge",
      year: 15,
      title: "Midterm Open Knowledge Award",
      message: "Halfway to Year 30! Knowledge City is recognized as a model learning metropolis.",
      minAvgScore: 64
    },
    {
      id: "year_20_trust",
      year: 20,
      title: "20-Year High-Trust Metropolis",
      message: "Two decades of civic dialogue and inclusive leadership shine across the skyline!",
      minAvgScore: 70
    },
    {
      id: "year_25_renewable",
      year: 25,
      title: "Silver Jubilee Renewable City",
      message: "Year 25! Only five years left to cement your legendary civic legacy.",
      minAvgScore: 74
    }
  ];
  var TUTORIAL_STEPS = [
    {
      title: "Welcome, Chief Civic Architect!",
      text: "Your goal is to guide Knowledge City across 30 thriving years. Watch the top bar: keep Prosperity, Trust, Innovation, and Equity growing while keeping your City Treasury healthy!"
    },
    {
      title: "Pillar 1: Macroeconomics & Public Goods",
      text: "Use the golden panel to fund Green Transit, Parks, and K-12 Financial Literacy. Strong Prosperity grows your annual tax revenue so you can fund the whole city.",
      highlightPillar: "macro"
    },
    {
      title: "Pillar 2: Civic Dialogue & Media Literacy",
      text: "Use the coral panel to run Fact-Check Labs and Open Town Halls. High Public Trust helps neighborhoods stay united when rumors or crises appear.",
      highlightPillar: "dialogue"
    },
    {
      title: "Pillar 3: Open Research & Innovation",
      text: "Use the teal panel to support Open Research Libraries and Clean Tech Grants. Innovation powers new solutions and lights up the Observatory skyline!",
      highlightPillar: "research"
    },
    {
      title: "Pillar 4: Democracy & Your First Policy!",
      text: 'Use the emerald panel to empower Participatory Budgeting and Accessible Voting. Try clicking any Policy Toggle or Action Button now\u2014or click "Start Governing" to begin!',
      highlightPillar: "democracy"
    }
  ];

  // src/scenes/MetropolisScene.ts
  var MetropolisScene = class extends import_phaser.default.Scene {
    sim;
    onLandmarkClick;
    skyBg;
    distantSkyline;
    waterShimmerGfx;
    transitGfx;
    fxGfx;
    landmarks = [];
    monorailX = 0;
    elapsed = 0;
    fireworks = [];
    motes = [];
    resizeHandler;
    constructor() {
      super({ key: "MetropolisScene" });
    }
    init(data) {
      this.sim = data.sim;
      this.onLandmarkClick = data.onLandmarkClick;
      this.landmarks = [];
      this.fireworks = [];
      this.motes = [];
      this.elapsed = 0;
    }
    preload() {
      this.load.image("metropolis_sky", "assets/backgrounds/metropolis_sky.png");
      this.load.image("distant_skyline", "assets/backgrounds/distant_skyline.png");
      this.load.image("landmark_macro", "assets/sprites/landmark_macro.png");
      this.load.image("landmark_dialogue", "assets/sprites/landmark_dialogue.png");
      this.load.image("landmark_research", "assets/sprites/landmark_research.png");
      this.load.image("landmark_democracy", "assets/sprites/landmark_democracy.png");
    }
    create() {
      this.skyBg = this.add.image(0, 0, "metropolis_sky").setOrigin(0.5, 0.5).setDepth(0);
      this.distantSkyline = this.add.tileSprite(0, 0, this.scale.width, 512, "distant_skyline").setOrigin(0.5, 1).setDepth(2).setAlpha(0.92);
      this.waterShimmerGfx = this.add.graphics().setDepth(3);
      const pillarColors = {
        macro: 16098851,
        dialogue: 15754597,
        research: 3003583,
        democracy: 3462041
      };
      for (let i = 0; i < PILLARS.length; i++) {
        const p = PILLARS[i];
        const halo = this.add.circle(0, 0, 90, pillarColors[p.id], 0.22).setDepth(4).setBlendMode(import_phaser.default.BlendModes.ADD);
        const sprite = this.add.image(0, 0, p.landmarkKey).setOrigin(0.5, 1).setDepth(5 + i).setInteractive({ useHandCursor: true });
        sprite.on("pointerdown", () => {
          this.spawnCelebrationBurst(sprite.x, sprite.y - sprite.displayHeight * 0.55, pillarColors[p.id], 14);
          this.onLandmarkClick?.(p.id);
        });
        this.landmarks.push({
          pillar: p.id,
          sprite,
          halo,
          baseY: 0,
          targetScale: 0.45,
          pulsePhase: i * 1.4
        });
      }
      this.transitGfx = this.add.graphics().setDepth(12);
      this.fxGfx = this.add.graphics().setDepth(15);
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      const onPolicy = (_id, enabled, pillar) => {
        if (!enabled) return;
        const lm = this.landmarks.find((l) => l.pillar === pillar);
        if (lm) {
          this.spawnCelebrationBurst(lm.sprite.x, lm.sprite.y - lm.sprite.displayHeight * 0.6, pillarColors[pillar], 22);
        }
      };
      const onAction = (_id, pillar) => {
        const lm = this.landmarks.find((l) => l.pillar === pillar);
        if (lm) {
          this.spawnCelebrationBurst(lm.sprite.x, lm.sprite.y - lm.sprite.displayHeight * 0.65, pillarColors[pillar], 30);
        }
      };
      const onMilestone = () => {
        this.triggerGrandFireworks();
      };
      const onGameEnded = () => {
        if (this.sim.state.endReason === "completed") {
          this.triggerGrandFireworks();
        }
      };
      this.sim.on("policyToggled", onPolicy);
      this.sim.on("actionTriggered", onAction);
      this.sim.on("milestoneAchieved", onMilestone);
      this.sim.on("gameEnded", onGameEnded);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.sim.off("policyToggled", onPolicy);
        this.sim.off("actionTriggered", onAction);
        this.sim.off("milestoneAchieved", onMilestone);
        this.sim.off("gameEnded", onGameEnded);
      });
    }
    triggerGrandFireworks() {
      const w = this.scale.width;
      const h = this.scale.height;
      const colors = [16765286, 3003583, 15754597, 3462041, 16777215];
      for (let i = 0; i < 5; i++) {
        const fx = w * (0.16 + i * 0.17);
        const fy = h * (0.16 + i % 2 * 0.1);
        this.spawnCelebrationBurst(fx, fy, colors[i % colors.length], 26);
      }
    }
    spawnCelebrationBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const speed = 55 + Math.random() * 115;
        this.fireworks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.55,
          color,
          size: 2.5 + Math.random() * 3
        });
      }
    }
    layoutScene(width, height) {
      if (!this.skyBg || !this.distantSkyline) return;
      const skyScale = Math.max(width / 2048, height / 1024);
      this.skyBg.setPosition(width / 2, height / 2).setScale(skyScale);
      const isNarrow = width < 680 || height < 500;
      const groundY = isNarrow ? height * 0.54 : height * 0.57;
      const skylineScale = Math.max(0.28, Math.min(0.65, width / 2200));
      this.distantSkyline.setPosition(width / 2, groundY + 14).setSize(width / skylineScale, 1024).setScale(skylineScale);
      const marginX = Math.max(48, width * 0.11);
      const spanX = Math.max(120, width - marginX * 2);
      const maxLandmarkW = spanX / 4 * 1.08;
      const maxLandmarkH = height * (isNarrow ? 0.24 : 0.3);
      const baseScale = Math.max(0.18, Math.min(maxLandmarkW / 512, maxLandmarkH / 512));
      for (let i = 0; i < this.landmarks.length; i++) {
        const lm = this.landmarks[i];
        const lx = marginX + spanX / 3 * i;
        lm.baseY = groundY;
        lm.targetScale = baseScale;
        lm.sprite.setPosition(lx, groundY).setScale(baseScale);
        lm.halo.setPosition(lx, groundY - 512 * baseScale * 0.45);
        lm.halo.setRadius(Math.max(36, 512 * baseScale * 0.46));
      }
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.1, deltaMs / 1e3);
      this.elapsed += dt;
      if (this.sim) {
        this.sim.step(dt);
      }
      if (this.distantSkyline) {
        this.distantSkyline.tilePositionX += dt * 4.5;
      }
      const w = this.scale.width;
      const h = this.scale.height;
      const avgScore = this.sim ? this.sim.getAveragePillarScore() : 55;
      for (const lm of this.landmarks) {
        const score = this.sim ? this.sim.getPillarScore(lm.pillar) : 55;
        const norm = import_phaser.default.Math.Clamp((score - 20) / 80, 0.15, 1);
        const pulse = 1 + Math.sin(this.elapsed * 2.2 + lm.pulsePhase) * 0.04 * norm;
        const prosperityScale = lm.targetScale * (0.86 + norm * 0.22);
        lm.sprite.setScale(prosperityScale);
        const bright = Math.floor(155 + norm * 100);
        const tint = import_phaser.default.Display.Color.GetColor(bright, bright, bright);
        lm.sprite.setTint(tint);
        lm.halo.setAlpha(0.08 + norm * 0.32);
        lm.halo.setScale(pulse);
        if (score >= 60 && Math.random() < dt * 2.2) {
          const col = lm.halo.fillColor;
          this.motes.push({
            x: lm.sprite.x + (Math.random() - 0.5) * 90 * prosperityScale * 2,
            y: lm.baseY - 20 - Math.random() * 60,
            vy: -(18 + Math.random() * 24),
            alpha: 0.85,
            color: col,
            size: 2 + Math.random() * 2.5
          });
        }
      }
      this.waterShimmerGfx.clear();
      const groundY = this.landmarks[0]?.baseY ?? h * 0.57;
      this.waterShimmerGfx.fillStyle(726568, 0.45);
      this.waterShimmerGfx.fillRect(0, groundY - 4, w, h - groundY + 4);
      this.waterShimmerGfx.fillStyle(3003583, 0.18 + avgScore / 100 * 0.22);
      this.waterShimmerGfx.fillRect(0, groundY - 3, w, 4);
      this.transitGfx.clear();
      const railY = groundY - 12;
      this.transitGfx.lineStyle(2, 9750015, 0.35);
      this.transitGfx.beginPath();
      this.transitGfx.moveTo(0, railY);
      this.transitGfx.lineTo(w, railY);
      this.transitGfx.strokePath();
      const transitSpeed = this.sim?.state.activePolicies.transit_parks ? 115 : 58;
      this.monorailX = (this.monorailX + dt * transitSpeed) % (w + 180);
      const trainX = this.monorailX - 90;
      this.transitGfx.fillStyle(16317180, 0.95);
      this.transitGfx.fillRoundedRect(trainX, railY - 8, 66, 9, 4);
      this.transitGfx.fillStyle(3003583, 0.95);
      this.transitGfx.fillRect(trainX + 6, railY - 6, 54, 3);
      this.transitGfx.fillStyle(16765286, 0.85);
      this.transitGfx.fillCircle(trainX + 66, railY - 4, 3);
      this.fxGfx.clear();
      for (let i = this.motes.length - 1; i >= 0; i--) {
        const mt = this.motes[i];
        mt.y += mt.vy * dt;
        mt.alpha -= dt * 0.42;
        if (mt.alpha <= 0) {
          this.motes.splice(i, 1);
          continue;
        }
        this.fxGfx.fillStyle(mt.color, mt.alpha);
        this.fxGfx.fillCircle(mt.x, mt.y, mt.size);
      }
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const fw = this.fireworks[i];
        fw.life += dt;
        if (fw.life >= fw.maxLife) {
          this.fireworks.splice(i, 1);
          continue;
        }
        fw.vy += 120 * dt;
        fw.x += fw.vx * dt;
        fw.y += fw.vy * dt;
        const a = 1 - fw.life / fw.maxLife;
        this.fxGfx.fillStyle(fw.color, a);
        this.fxGfx.fillCircle(fw.x, fw.y, fw.size * a + 1);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/CivicSimulation.ts
  var SECONDS_PER_YEAR_1X = 6.5;
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function round1(v) {
    return Math.round(v * 10) / 10;
  }
  function createInitialState(highScore = 0) {
    const state = {
      screen: "title",
      year: 1,
      maxYears: 30,
      yearProgress: 0,
      speed: 1,
      metrics: {
        prosperity: 56,
        trust: 56,
        innovation: 52,
        equity: 54,
        treasury: 120
      },
      deltas: {
        prosperity: 0,
        trust: 0,
        innovation: 0,
        equity: 0,
        treasury: 0
      },
      budgets: {
        macro: 55,
        dialogue: 50,
        research: 50,
        democracy: 50
      },
      activePolicies: {
        transit_parks: true,
        fin_literacy: false,
        media_workshops: false,
        town_halls: true,
        open_libraries: false,
        green_grants: false,
        part_budget: false,
        accessible_voting: false
      },
      actionCooldowns: {},
      unlockedConcepts: ["balanced_budget", "civic_synergy"],
      triggeredEvents: [],
      activeEventId: null,
      achievedMilestones: [],
      synergyLevel: "Balanced",
      tutorialStep: 0,
      endReason: null,
      score: 0,
      highScore
    };
    return state;
  }
  var CivicSimulation = class extends eventemitter3_default {
    state;
    consecutiveInsolventYears = 0;
    constructor(highScore = 0) {
      super();
      this.state = createInitialState(highScore);
      this.recomputeProjectedDeltas();
    }
    hydrate(saved, highScore) {
      const base = createInitialState(highScore);
      if (!saved || typeof saved !== "object") {
        this.state = base;
        this.recomputeProjectedDeltas();
        return;
      }
      const m = saved.metrics && typeof saved.metrics === "object" ? saved.metrics : base.metrics;
      const b = saved.budgets && typeof saved.budgets === "object" ? saved.budgets : base.budgets;
      this.state = {
        ...base,
        ...saved,
        screen: "title",
        year: Number.isFinite(saved.year) ? clamp(Math.floor(saved.year), 1, 30) : 1,
        yearProgress: Number.isFinite(saved.yearProgress) ? clamp(saved.yearProgress, 0, 1) : 0,
        speed: saved.speed === 0 || saved.speed === 1 || saved.speed === 2 ? saved.speed : 1,
        metrics: {
          prosperity: Number.isFinite(m.prosperity) ? clamp(m.prosperity, 0, 100) : base.metrics.prosperity,
          trust: Number.isFinite(m.trust) ? clamp(m.trust, 0, 100) : base.metrics.trust,
          innovation: Number.isFinite(m.innovation) ? clamp(m.innovation, 0, 100) : base.metrics.innovation,
          equity: Number.isFinite(m.equity) ? clamp(m.equity, 0, 100) : base.metrics.equity,
          treasury: Number.isFinite(m.treasury) ? clamp(m.treasury, -200, 999) : base.metrics.treasury
        },
        budgets: {
          macro: Number.isFinite(b.macro) ? clamp(b.macro, 0, 100) : base.budgets.macro,
          dialogue: Number.isFinite(b.dialogue) ? clamp(b.dialogue, 0, 100) : base.budgets.dialogue,
          research: Number.isFinite(b.research) ? clamp(b.research, 0, 100) : base.budgets.research,
          democracy: Number.isFinite(b.democracy) ? clamp(b.democracy, 0, 100) : base.budgets.democracy
        },
        activePolicies: saved.activePolicies && typeof saved.activePolicies === "object" ? { ...base.activePolicies, ...saved.activePolicies } : { ...base.activePolicies },
        actionCooldowns: saved.actionCooldowns && typeof saved.actionCooldowns === "object" ? { ...saved.actionCooldowns } : {},
        unlockedConcepts: Array.isArray(saved.unlockedConcepts) ? saved.unlockedConcepts : [...base.unlockedConcepts],
        triggeredEvents: Array.isArray(saved.triggeredEvents) ? saved.triggeredEvents : [],
        activeEventId: typeof saved.activeEventId === "string" ? saved.activeEventId : null,
        achievedMilestones: Array.isArray(saved.achievedMilestones) ? saved.achievedMilestones : [],
        tutorialStep: Number.isFinite(saved.tutorialStep) ? saved.tutorialStep : -1,
        endReason: null,
        highScore: Math.max(highScore, Number.isFinite(saved.highScore) ? saved.highScore : 0)
      };
      this.recomputeProjectedDeltas();
      this.updateScore();
      this.emit("stateChanged", this.state);
    }
    startNewTerm(skipTutorial = false) {
      const hs = this.state.highScore;
      this.state = createInitialState(hs);
      this.consecutiveInsolventYears = 0;
      this.state.screen = "playing";
      this.state.tutorialStep = skipTutorial ? -1 : 0;
      this.state.speed = skipTutorial ? 1 : 0;
      this.recomputeProjectedDeltas();
      this.updateScore();
      this.emit("stateChanged", this.state);
    }
    resumeSavedTerm() {
      this.state.screen = "playing";
      this.state.tutorialStep = -1;
      this.state.speed = 1;
      this.recomputeProjectedDeltas();
      this.updateScore();
      this.emit("stateChanged", this.state);
    }
    setSpeed(speed) {
      this.state.speed = speed;
      this.emit("stateChanged", this.state);
    }
    setTutorialStep(step) {
      if (step >= TUTORIAL_STEPS.length || step < 0) {
        this.state.tutorialStep = -1;
        if (this.state.speed === 0) {
          this.state.speed = 1;
        }
        this.emit("bannerMessage", "Tutorial complete! Guide Knowledge City to Year 30.");
      } else {
        this.state.tutorialStep = step;
      }
      this.emit("stateChanged", this.state);
    }
    setBudget(pillar, value) {
      this.state.budgets[pillar] = clamp(Math.round(value), 0, 100);
      this.recomputeProjectedDeltas();
      this.emit("stateChanged", this.state);
    }
    togglePolicy(policyId) {
      const policy = POLICIES.find((p) => p.id === policyId);
      if (!policy) return;
      const next = !this.state.activePolicies[policyId];
      this.state.activePolicies[policyId] = next;
      this.recomputeProjectedDeltas();
      this.emit("policyToggled", policyId, next, policy.pillar);
      if (next) {
        this.unlockConcept(policy.conceptId, true);
        this.emit("bannerMessage", `Activated: ${policy.name}`);
      } else {
        this.emit("bannerMessage", `Paused: ${policy.name}`);
      }
      if (this.state.tutorialStep === TUTORIAL_STEPS.length - 1) {
        this.setTutorialStep(-1);
      }
      this.emit("stateChanged", this.state);
    }
    triggerAction(actionId) {
      const action = ACTIONS.find((a) => a.id === actionId);
      if (!action) return false;
      const cd = this.state.actionCooldowns[actionId] ?? 0;
      if (cd > 0) return false;
      if (this.state.metrics.treasury < action.cost - 20) {
        this.emit("bannerMessage", "Treasury too low for this civic action right now!");
        return false;
      }
      this.state.metrics.treasury = round1(this.state.metrics.treasury - action.cost);
      this.applyEffects(action.effects);
      this.state.actionCooldowns[actionId] = action.cooldownYears;
      this.recomputeProjectedDeltas();
      this.updateScore();
      this.emit("actionTriggered", actionId, action.pillar);
      this.unlockConcept(action.conceptId, true);
      this.emit("bannerMessage", `Completed: ${action.name}!`);
      if (this.state.tutorialStep === TUTORIAL_STEPS.length - 1) {
        this.setTutorialStep(-1);
      }
      this.emit("stateChanged", this.state);
      return true;
    }
    resolveEvent(choiceId) {
      if (!this.state.activeEventId) return;
      const ev = CIVIC_EVENTS.find((e) => e.id === this.state.activeEventId);
      if (!ev) return;
      const choice = ev.choices.find((c) => c.id === choiceId);
      if (!choice) return;
      this.applyEffects(choice.effects);
      this.state.activeEventId = null;
      if (this.state.speed === 0) {
        this.state.speed = 1;
      }
      this.recomputeProjectedDeltas();
      this.updateScore();
      if (choice.conceptId) {
        this.unlockConcept(choice.conceptId, false);
      }
      this.emit("bannerMessage", `Decision enacted: ${choice.title}`);
      this.emit("stateChanged", this.state);
    }
    unlockConcept(conceptId, notifyPopup) {
      if (!CONCEPTS[conceptId]) return;
      if (!this.state.unlockedConcepts.includes(conceptId)) {
        this.state.unlockedConcepts.push(conceptId);
        if (notifyPopup && this.state.tutorialStep === -1 && !this.state.activeEventId) {
          this.emit("conceptUnlocked", conceptId);
        }
      }
    }
    step(dtSeconds) {
      if (this.state.screen !== "playing") return;
      if (this.state.speed === 0) return;
      if (this.state.activeEventId !== null) return;
      if (this.state.tutorialStep >= 0) return;
      const rate = this.state.speed === 2 ? 2 : 1;
      this.state.yearProgress += dtSeconds * rate / SECONDS_PER_YEAR_1X;
      if (this.state.yearProgress >= 1) {
        this.state.yearProgress -= 1;
        this.advanceYear();
      } else {
        this.emit("stateChanged", this.state);
      }
    }
    advanceYear() {
      if (this.state.screen !== "playing") return;
      if (this.state.activeEventId !== null) return;
      this.recomputeProjectedDeltas();
      const d = this.state.deltas;
      const m = this.state.metrics;
      m.prosperity = round1(clamp(m.prosperity + d.prosperity, 0, 100));
      m.trust = round1(clamp(m.trust + d.trust, 0, 100));
      m.innovation = round1(clamp(m.innovation + d.innovation, 0, 100));
      m.equity = round1(clamp(m.equity + d.equity, 0, 100));
      m.treasury = round1(clamp(m.treasury + d.treasury, -150, 999));
      for (const key of Object.keys(this.state.actionCooldowns)) {
        if (this.state.actionCooldowns[key] > 0) {
          this.state.actionCooldowns[key] -= 1;
        }
      }
      if (m.treasury < -60) {
        this.consecutiveInsolventYears += 1;
      } else {
        this.consecutiveInsolventYears = 0;
      }
      this.state.year += 1;
      this.state.yearProgress = 0;
      this.recomputeProjectedDeltas();
      this.updateScore();
      if (m.trust <= 0) {
        this.state.screen = "gameover";
        this.state.endReason = "trust_collapse";
        this.state.speed = 0;
        this.emit("gameEnded", this.state);
        this.emit("stateChanged", this.state);
        return;
      }
      if (this.consecutiveInsolventYears >= 3) {
        this.state.screen = "gameover";
        this.state.endReason = "insolvency";
        this.state.speed = 0;
        this.emit("gameEnded", this.state);
        this.emit("stateChanged", this.state);
        return;
      }
      if (this.state.year >= this.state.maxYears) {
        this.state.year = this.state.maxYears;
        this.state.screen = "gameover";
        this.state.endReason = "completed";
        this.state.speed = 0;
        this.updateScore();
        this.emit("gameEnded", this.state);
        this.emit("stateChanged", this.state);
        return;
      }
      this.emit("yearAdvanced", this.state.year, this.state);
      const avg = this.getAveragePillarScore();
      for (const ms of MILESTONES) {
        if (this.state.year === ms.year && avg >= ms.minAvgScore && !this.state.achievedMilestones.includes(ms.id)) {
          this.state.achievedMilestones.push(ms.id);
          this.emit("milestoneAchieved", ms);
        }
      }
      const dueEvent = CIVIC_EVENTS.find(
        (ev) => ev.year === this.state.year && !this.state.triggeredEvents.includes(ev.id)
      );
      if (dueEvent) {
        this.state.triggeredEvents.push(dueEvent.id);
        this.state.activeEventId = dueEvent.id;
        this.unlockConcept(dueEvent.conceptId, false);
        this.emit("eventTriggered", dueEvent);
      }
      this.emit("stateChanged", this.state);
    }
    getAveragePillarScore() {
      const m = this.state.metrics;
      return (m.prosperity + m.trust + m.innovation + m.equity) / 4;
    }
    getPillarScore(pillar) {
      const m = this.state.metrics;
      switch (pillar) {
        case "macro":
          return m.prosperity;
        case "dialogue":
          return m.trust;
        case "research":
          return m.innovation;
        case "democracy":
          return m.equity;
      }
    }
    applyEffects(effects) {
      const m = this.state.metrics;
      if (effects.prosperity) m.prosperity = round1(clamp(m.prosperity + effects.prosperity, 0, 100));
      if (effects.trust) m.trust = round1(clamp(m.trust + effects.trust, 0, 100));
      if (effects.innovation) m.innovation = round1(clamp(m.innovation + effects.innovation, 0, 100));
      if (effects.equity) m.equity = round1(clamp(m.equity + effects.equity, 0, 100));
      if (effects.treasury) m.treasury = round1(clamp(m.treasury + effects.treasury, -150, 999));
    }
    recomputeProjectedDeltas() {
      const m = this.state.metrics;
      const b = this.state.budgets;
      let dProsperity = (b.macro - 50) / 50 * 2.2;
      let dTrust = (b.dialogue - 50) / 50 * 2.2;
      let dInnovation = (b.research - 50) / 50 * 2.2;
      let dEquity = (b.democracy - 50) / 50 * 2.2;
      let policyCost = 0;
      for (const pol of POLICIES) {
        if (this.state.activePolicies[pol.id]) {
          policyCost += pol.annualCost;
          if (pol.effects.prosperity) dProsperity += pol.effects.prosperity;
          if (pol.effects.trust) dTrust += pol.effects.trust;
          if (pol.effects.innovation) dInnovation += pol.effects.innovation;
          if (pol.effects.equity) dEquity += pol.effects.equity;
        }
      }
      const scores = [m.prosperity, m.trust, m.innovation, m.equity];
      const minScore = Math.min(...scores);
      const maxScore = Math.max(...scores);
      const avgScore = (m.prosperity + m.trust + m.innovation + m.equity) / 4;
      const spread = maxScore - minScore;
      let synergyBonus = 0;
      if (minScore >= 72 && spread <= 22) {
        this.state.synergyLevel = "Golden Age";
        synergyBonus = 0.9;
      } else if (minScore >= 58 && spread <= 28) {
        this.state.synergyLevel = "Harmonious";
        synergyBonus = 0.45;
      } else if (minScore < 35 || spread > 40) {
        this.state.synergyLevel = "Strained";
        synergyBonus = -0.5;
      } else {
        this.state.synergyLevel = "Balanced";
        synergyBonus = 0.15;
      }
      const drag = (val) => val > 78 ? (val - 78) * 0.08 : 0;
      dProsperity = round1(dProsperity + synergyBonus - drag(m.prosperity));
      dTrust = round1(dTrust + synergyBonus - drag(m.trust));
      dInnovation = round1(dInnovation + synergyBonus - drag(m.innovation));
      dEquity = round1(dEquity + synergyBonus - drag(m.equity));
      if (m.treasury < 0) {
        dTrust = round1(dTrust - 1.2);
        dProsperity = round1(dProsperity - 0.8);
      }
      const revenue = 16 + m.prosperity * 0.36 + m.innovation * 0.16 + (avgScore >= 70 ? 4 : 0);
      const sliderSpend = (b.macro + b.dialogue + b.research + b.democracy) * 0.165;
      const dTreasury = round1(revenue - sliderSpend - policyCost);
      const deltas = {
        prosperity: dProsperity,
        trust: dTrust,
        innovation: dInnovation,
        equity: dEquity,
        treasury: dTreasury
      };
      this.state.deltas = deltas;
    }
    updateScore() {
      const avg = this.getAveragePillarScore();
      const treasuryBonus = Math.max(0, Math.min(200, this.state.metrics.treasury));
      const conceptBonus = this.state.unlockedConcepts.length * 15;
      const milestoneBonus = this.state.achievedMilestones.length * 50;
      const yearFactor = this.state.year * 12;
      this.state.score = Math.round(avg * 10 + treasuryBonus + conceptBonus + milestoneBonus + yearFactor);
      if (this.state.score > this.state.highScore) {
        this.state.highScore = this.state.score;
      }
    }
  };

  // src/ui/DashboardUI.ts
  var DashboardUI = class {
    sim;
    audio;
    activeMobilePillar = "macro";
    bannerTimeout = null;
    hasSavedRun = false;
    // Cached DOM references
    titleOverlay;
    hudLayer;
    btnStartNew;
    btnContinueSave;
    hudYearText;
    hudYearFill;
    valProsperity;
    valTrust;
    valInnovation;
    valEquity;
    valTreasury;
    deltaProsperity;
    deltaTrust;
    deltaInnovation;
    deltaEquity;
    deltaTreasury;
    valSynergy;
    btnPause;
    btnSpeed1x;
    btnSpeed2x;
    btnNextYear;
    btnGlossary;
    btnMute;
    statusBanner;
    statusBannerText;
    mobileTabsEl;
    pillarsGridEl;
    // Tutorial
    tutorialCard;
    tutStepBadge;
    tutTitle;
    tutText;
    btnTutPrev;
    btnTutNext;
    btnTutSkip;
    // Modals
    conceptModal;
    conceptTag;
    conceptTitle;
    conceptPlain;
    conceptRealworld;
    conceptIngame;
    btnConceptClose;
    eventModal;
    eventTag;
    eventTitle;
    eventDesc;
    eventChoicesEl;
    glossaryModal;
    glossaryListEl;
    btnGlossaryClose;
    reportModal;
    reportTag;
    reportTitle;
    reportGrade;
    reportSummary;
    reportGrid;
    btnRestartTerm;
    onNewGameCallback;
    onContinueCallback;
    constructor(sim, audio, callbacks) {
      this.sim = sim;
      this.audio = audio;
      this.onNewGameCallback = callbacks.onNewGame;
      this.onContinueCallback = callbacks.onContinue;
      const $ = (id) => document.getElementById(id);
      this.titleOverlay = $("title-overlay");
      this.hudLayer = $("hud-layer");
      this.btnStartNew = $("btn-start-new");
      this.btnContinueSave = $("btn-continue-save");
      this.hudYearText = $("hud-year-text");
      this.hudYearFill = $("hud-year-fill");
      this.valProsperity = $("val-prosperity");
      this.valTrust = $("val-trust");
      this.valInnovation = $("val-innovation");
      this.valEquity = $("val-equity");
      this.valTreasury = $("val-treasury");
      this.deltaProsperity = $("delta-prosperity");
      this.deltaTrust = $("delta-trust");
      this.deltaInnovation = $("delta-innovation");
      this.deltaEquity = $("delta-equity");
      this.deltaTreasury = $("delta-treasury");
      this.valSynergy = $("val-synergy");
      this.btnPause = $("btn-pause");
      this.btnSpeed1x = $("btn-speed-1x");
      this.btnSpeed2x = $("btn-speed-2x");
      this.btnNextYear = $("btn-next-year");
      this.btnGlossary = $("btn-glossary");
      this.btnMute = $("btn-mute");
      this.statusBanner = $("status-banner");
      this.statusBannerText = $("status-banner-text");
      this.mobileTabsEl = $("mobile-pillar-tabs");
      this.pillarsGridEl = $("pillars-grid");
      this.tutorialCard = $("tutorial-card");
      this.tutStepBadge = $("tut-step-badge");
      this.tutTitle = $("tut-title");
      this.tutText = $("tut-text");
      this.btnTutPrev = $("btn-tut-prev");
      this.btnTutNext = $("btn-tut-next");
      this.btnTutSkip = $("btn-tut-skip");
      this.conceptModal = $("concept-modal");
      this.conceptTag = $("concept-tag");
      this.conceptTitle = $("concept-title");
      this.conceptPlain = $("concept-plain");
      this.conceptRealworld = $("concept-realworld");
      this.conceptIngame = $("concept-ingame");
      this.btnConceptClose = $("btn-concept-close");
      this.eventModal = $("event-modal");
      this.eventTag = $("event-tag");
      this.eventTitle = $("event-title");
      this.eventDesc = $("event-desc");
      this.eventChoicesEl = $("event-choices");
      this.glossaryModal = $("glossary-modal");
      this.glossaryListEl = $("glossary-list");
      this.btnGlossaryClose = $("btn-glossary-close");
      this.reportModal = $("report-modal");
      this.reportTag = $("report-tag");
      this.reportTitle = $("report-title");
      this.reportGrade = $("report-grade");
      this.reportSummary = $("report-summary");
      this.reportGrid = $("report-grid");
      this.btnRestartTerm = $("btn-restart-term");
      this.buildPillarPanels();
      this.bindEvents();
      this.bindSimulationEvents();
      this.render(this.sim.state);
    }
    setHasSavedRun(hasSave) {
      this.hasSavedRun = hasSave;
      this.btnContinueSave.style.display = this.hasSavedRun ? "inline-block" : "none";
    }
    focusPillar(pillar) {
      this.activeMobilePillar = pillar;
      this.updateMobileTabs();
      const panel = this.pillarsGridEl.querySelector(`.pillar-panel[data-pillar="${pillar}"]`);
      if (panel) {
        panel.classList.add("tutorial-highlight");
        window.setTimeout(() => {
          if (this.sim.state.tutorialStep === -1) {
            panel.classList.remove("tutorial-highlight");
          }
        }, 650);
      }
      this.audio.playSfx("ui_click");
    }
    buildPillarPanels() {
      this.mobileTabsEl.innerHTML = "";
      this.pillarsGridEl.innerHTML = "";
      for (const pillar of PILLARS) {
        const tab = document.createElement("button");
        tab.className = `pillar-tab-btn${pillar.id === this.activeMobilePillar ? " active" : ""}`;
        tab.dataset.pillar = pillar.id;
        tab.style.borderColor = pillar.id === this.activeMobilePillar ? pillar.color : "";
        tab.innerHTML = `<span>${pillar.icon} ${pillar.shortTitle}</span><span id="tab-score-${pillar.id}" style="font-size:11px;color:${pillar.color};">55</span>`;
        tab.addEventListener("click", () => {
          this.activeMobilePillar = pillar.id;
          this.audio.playSfx("ui_click");
          this.updateMobileTabs();
        });
        this.mobileTabsEl.appendChild(tab);
        const panel = document.createElement("article");
        panel.className = `pillar-panel${pillar.id === this.activeMobilePillar ? " mobile-active" : ""}`;
        panel.dataset.pillar = pillar.id;
        const policies = POLICIES.filter((p) => p.pillar === pillar.id);
        const action = ACTIONS.find((a) => a.pillar === pillar.id);
        panel.innerHTML = `
        <div class="pillar-header">
          <div class="pillar-title-group">
            <span class="pillar-icon">${pillar.icon}</span>
            <span class="pillar-title">${pillar.title}</span>
          </div>
          <span id="score-pillar-${pillar.id}" class="pillar-score-badge">55</span>
        </div>

        <div class="slider-row">
          <div class="slider-label-row">
            <span>Annual Budget</span>
            <span id="budget-val-${pillar.id}" class="slider-val">50%</span>
          </div>
          <input id="slider-${pillar.id}" class="civic-slider" type="range" min="10" max="100" step="5" value="50" aria-label="${pillar.title} budget" />
        </div>

        <div class="policies-list">
          ${policies.map(
          (pol) => `
            <div class="policy-row">
              <button class="policy-toggle" data-policy="${pol.id}">
                <span>${pol.shortLabel}</span>
                <span class="policy-cost">-$${pol.annualCost}M</span>
              </button>
              <button class="info-dot-btn" data-concept="${pol.conceptId}" title="Plain-language explanation" aria-label="Explain ${pol.name}">?</button>
            </div>
          `
        ).join("")}
        </div>

        <button class="action-btn" data-action="${action.id}" title="${action.description}">
          <span>${action.name}</span>
          <span id="action-meta-${action.id}" style="color: #ffd166;">-$${action.cost}M</span>
        </button>
      `;
        const slider = panel.querySelector(`#slider-${pillar.id}`);
        slider.addEventListener("input", () => {
          this.sim.setBudget(pillar.id, Number(slider.value));
        });
        slider.addEventListener("change", () => {
          this.audio.playSfx("ui_click");
        });
        panel.querySelectorAll(".policy-toggle").forEach((btn) => {
          btn.addEventListener("click", () => {
            const pid = btn.dataset.policy;
            this.sim.togglePolicy(pid);
          });
        });
        panel.querySelectorAll(".info-dot-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const cid = btn.dataset.concept;
            this.audio.playSfx("ui_click");
            this.showConceptModal(cid);
          });
        });
        const actBtn = panel.querySelector(".action-btn");
        actBtn.addEventListener("click", () => {
          this.sim.triggerAction(action.id);
        });
        this.pillarsGridEl.appendChild(panel);
      }
    }
    bindEvents() {
      this.btnStartNew.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("milestone_fanfare");
        this.onNewGameCallback();
      });
      this.btnContinueSave.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("policy_on");
        this.onContinueCallback();
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.sim.setSpeed(0);
      });
      this.btnSpeed1x.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.sim.setSpeed(1);
      });
      this.btnSpeed2x.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.sim.setSpeed(2);
      });
      this.btnNextYear.addEventListener("click", () => {
        this.audio.playSfx("year_tick");
        if (this.sim.state.tutorialStep >= 0) {
          this.sim.setTutorialStep(-1);
        }
        this.sim.advanceYear();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.openGlossary();
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.glossaryModal.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      document.querySelectorAll(".metric-pill, .synergy-chip").forEach((el) => {
        el.addEventListener("click", () => {
          const cid = el.dataset.concept;
          if (cid) {
            this.audio.playSfx("ui_click");
            this.showConceptModal(cid);
          }
        });
      });
      this.btnTutPrev.addEventListener("click", () => {
        this.audio.playSfx("tutorial_step");
        const cur = this.sim.state.tutorialStep;
        if (cur > 0) this.sim.setTutorialStep(cur - 1);
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.playSfx("tutorial_step");
        this.sim.setTutorialStep(this.sim.state.tutorialStep + 1);
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.sim.setTutorialStep(-1);
      });
      this.btnConceptClose.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.conceptModal.classList.add("hidden");
      });
      this.btnRestartTerm.addEventListener("click", () => {
        this.audio.playSfx("milestone_fanfare");
        this.reportModal.classList.add("hidden");
        this.onNewGameCallback();
      });
    }
    bindSimulationEvents() {
      this.sim.on("stateChanged", (state) => this.render(state));
      this.sim.on("policyToggled", (_id, enabled) => {
        this.audio.playSfx(enabled ? "policy_on" : "policy_off");
      });
      this.sim.on("actionTriggered", () => {
        this.audio.playSfx("milestone_fanfare");
      });
      this.sim.on("yearAdvanced", () => {
        this.audio.playSfx("year_tick", { volume: 0.65 });
      });
      this.sim.on("conceptUnlocked", (conceptId) => {
        this.showConceptModal(conceptId);
      });
      this.sim.on("eventTriggered", (ev) => {
        this.audio.playSfx("event_alert");
        this.showEventModal(ev);
      });
      this.sim.on("milestoneAchieved", (ms) => {
        this.audio.playSfx("milestone_fanfare");
        this.showBanner(`\u2605 ${ms.title}: ${ms.message}`);
      });
      this.sim.on("bannerMessage", (msg) => {
        this.showBanner(msg);
      });
      this.sim.on("gameEnded", (state) => {
        this.audio.playSfx("milestone_fanfare");
        this.showReportCard(state);
      });
    }
    updateMobileTabs() {
      this.mobileTabsEl.querySelectorAll(".pillar-tab-btn").forEach((btn) => {
        const pid = btn.dataset.pillar;
        const p = PILLARS.find((x) => x.id === pid);
        const active = pid === this.activeMobilePillar;
        btn.classList.toggle("active", active);
        btn.style.borderColor = active ? p.color : "";
      });
      this.pillarsGridEl.querySelectorAll(".pillar-panel").forEach((panel) => {
        panel.classList.toggle("mobile-active", panel.dataset.pillar === this.activeMobilePillar);
      });
    }
    showBanner(msg) {
      this.statusBannerText.textContent = msg;
      this.statusBanner.classList.remove("hidden");
      if (this.bannerTimeout !== null) {
        window.clearTimeout(this.bannerTimeout);
      }
      this.bannerTimeout = window.setTimeout(() => {
        this.statusBanner.classList.add("hidden");
      }, 4500);
    }
    showConceptModal(conceptId) {
      const c = CONCEPTS[conceptId];
      if (!c) return;
      this.conceptTag.textContent = `Civic Academy \u2022 ${c.category}`;
      this.conceptTitle.textContent = c.term;
      this.conceptPlain.textContent = c.plainEnglish;
      this.conceptRealworld.textContent = c.realWorld;
      this.conceptIngame.textContent = c.inGame;
      this.conceptModal.classList.remove("hidden");
    }
    showEventModal(ev) {
      this.eventTag.textContent = `Year ${ev.year} \u2022 ${ev.category}`;
      this.eventTitle.textContent = ev.title;
      this.eventDesc.textContent = ev.description;
      this.eventChoicesEl.innerHTML = "";
      for (const choice of ev.choices) {
        const btn = document.createElement("button");
        btn.className = "event-choice-btn";
        btn.innerHTML = `
        <div class="event-choice-title">${choice.title}</div>
        <div class="event-choice-desc">${choice.description}</div>
        <div class="event-choice-effects">${choice.effectsSummary}</div>
      `;
        btn.addEventListener("click", () => {
          this.audio.playSfx("policy_on");
          this.eventModal.classList.add("hidden");
          this.sim.resolveEvent(choice.id);
        });
        this.eventChoicesEl.appendChild(btn);
      }
      this.eventModal.classList.remove("hidden");
    }
    openGlossary() {
      this.glossaryListEl.innerHTML = "";
      const unlocked = this.sim.state.unlockedConcepts;
      const allConcepts = Object.values(CONCEPTS);
      for (const c of allConcepts) {
        const isUnlocked = unlocked.includes(c.id);
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.style.opacity = isUnlocked ? "1" : "0.78";
        item.innerHTML = `
        <div class="glossary-term">${c.term} <span style="font-size:11px;color:#5eead4;margin-left:6px;">${c.category}</span></div>
        <div class="glossary-def">${c.plainEnglish}</div>
      `;
        this.glossaryListEl.appendChild(item);
      }
      this.glossaryModal.classList.remove("hidden");
    }
    showReportCard(state) {
      const avg = Math.round(this.sim.getAveragePillarScore());
      let grade = "B";
      let legacyTitle = "Resilient Knowledge City";
      let summary = "";
      if (state.endReason === "trust_collapse") {
        this.reportTag.textContent = `Term Ended Early \u2022 Year ${state.year}`;
        grade = "C";
        legacyTitle = "Civic Trust Needs Rebuilding";
        summary = "Public Trust dropped to 0. Investing early in Media Literacy Labs, Open Town Halls, and Participatory Budgeting keeps neighborhoods united through tough years. Ready to try a new term?";
      } else if (state.endReason === "insolvency") {
        this.reportTag.textContent = `Term Ended Early \u2022 Year ${state.year}`;
        grade = "C";
        legacyTitle = "City Treasury Recovery Needed";
        summary = "Extended deficits strained the City Treasury. Balancing annual budgets and growing Prosperity early ensures sustainable funding for all four pillars. Ready to try a new term?";
      } else {
        this.reportTag.textContent = "30-Year Civic Capstone Complete!";
        if (avg >= 82 && state.metrics.treasury >= 20) {
          grade = "S";
          legacyTitle = "Beacon of Civic Flourishing";
          summary = "Extraordinary leadership! You harmonized macroeconomics, high-trust civic dialogue, open research, and inclusive democracy to build a radiant 21st-century Knowledge City.";
        } else if (avg >= 70) {
          grade = "A";
          legacyTitle = "Thriving Knowledge Metropolis";
          summary = "Well done, Chief Civic Architect! Knowledge City flourished across 30 years with strong public goods, engaged residents, and resilient civic institutions.";
        } else if (avg >= 55) {
          grade = "B";
          legacyTitle = "Steady Civic Stewardship";
          summary = "Knowledge City navigated 30 years of real-world change and stayed on solid ground. Next term, aim for Four-Pillar Synergy to unlock a Golden Age!";
        } else {
          grade = "C+";
          legacyTitle = "Emerging Civic Foundation";
          summary = "You guided Knowledge City to Year 30! Experiment with balancing all four consoles together to grow both prosperity and public trust.";
        }
      }
      this.reportTitle.textContent = legacyTitle;
      this.reportGrade.textContent = grade;
      this.reportSummary.textContent = summary;
      this.reportGrid.innerHTML = `
      <div class="report-stat">
        <div class="report-stat-label">Prosperity</div>
        <div class="report-stat-val" style="color: var(--p-macro);">${Math.round(state.metrics.prosperity)} / 100</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Public Trust</div>
        <div class="report-stat-val" style="color: var(--p-dialogue);">${Math.round(state.metrics.trust)} / 100</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Innovation</div>
        <div class="report-stat-val" style="color: var(--p-research);">${Math.round(state.metrics.innovation)} / 100</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Equity &amp; Inclusion</div>
        <div class="report-stat-val" style="color: var(--p-democracy);">${Math.round(state.metrics.equity)} / 100</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Final Treasury</div>
        <div class="report-stat-val" style="color: var(--gold);">$${Math.round(state.metrics.treasury)}M</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Capstone Score</div>
        <div class="report-stat-val">${state.score} (Best: ${state.highScore})</div>
      </div>
    `;
      this.reportModal.classList.remove("hidden");
    }
    updateMuteButton() {
      this.btnMute.textContent = this.audio.isMuted() ? "Muted" : "Sound";
      this.btnMute.classList.toggle("active", !this.audio.isMuted());
    }
    formatDelta(el, val, isMoney = false) {
      const rounded = Math.round(val * 10) / 10;
      const sign = rounded > 0 ? "+" : "";
      el.textContent = isMoney ? `${sign}$${Math.round(rounded)}M` : `${sign}${rounded}`;
      el.className = `metric-delta ${rounded > 0.05 ? "pos" : rounded < -0.05 ? "neg" : "flat"}`;
    }
    render(state) {
      const onTitle = state.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !onTitle);
      this.hudLayer.classList.toggle("hidden", onTitle);
      this.updateMuteButton();
      if (onTitle) return;
      this.hudYearText.textContent = `Year ${state.year} / ${state.maxYears}`;
      const pct = Math.min(100, (state.year - 1 + state.yearProgress) / (state.maxYears - 1) * 100);
      this.hudYearFill.style.width = `${Math.max(3, pct)}%`;
      this.valProsperity.textContent = `${Math.round(state.metrics.prosperity)}`;
      this.valTrust.textContent = `${Math.round(state.metrics.trust)}`;
      this.valInnovation.textContent = `${Math.round(state.metrics.innovation)}`;
      this.valEquity.textContent = `${Math.round(state.metrics.equity)}`;
      this.valTreasury.textContent = `$${Math.round(state.metrics.treasury)}M`;
      this.valTreasury.style.color = state.metrics.treasury < 0 ? "#ff8080" : "#ffffff";
      this.formatDelta(this.deltaProsperity, state.deltas.prosperity);
      this.formatDelta(this.deltaTrust, state.deltas.trust);
      this.formatDelta(this.deltaInnovation, state.deltas.innovation);
      this.formatDelta(this.deltaEquity, state.deltas.equity);
      this.formatDelta(this.deltaTreasury, state.deltas.treasury, true);
      this.valSynergy.textContent = state.synergyLevel;
      this.btnPause.classList.toggle("active", state.speed === 0);
      this.btnSpeed1x.classList.toggle("active", state.speed === 1);
      this.btnSpeed2x.classList.toggle("active", state.speed === 2);
      for (const pillar of PILLARS) {
        const score = Math.round(this.sim.getPillarScore(pillar.id));
        const scoreEl = document.getElementById(`score-pillar-${pillar.id}`);
        if (scoreEl) scoreEl.textContent = `${score}`;
        const tabScoreEl = document.getElementById(`tab-score-${pillar.id}`);
        if (tabScoreEl) tabScoreEl.textContent = `${score}`;
        const budgetVal = state.budgets[pillar.id];
        const bEl = document.getElementById(`budget-val-${pillar.id}`);
        if (bEl) bEl.textContent = `${budgetVal}%`;
        const slider = document.getElementById(`slider-${pillar.id}`);
        if (slider && Number(slider.value) !== budgetVal) {
          slider.value = String(budgetVal);
        }
        const panel = this.pillarsGridEl.querySelector(`.pillar-panel[data-pillar="${pillar.id}"]`);
        if (panel) {
          panel.classList.toggle("illuminated", score >= 62);
        }
      }
      this.pillarsGridEl.querySelectorAll(".policy-toggle").forEach((btn) => {
        const pid = btn.dataset.policy;
        btn.classList.toggle("active", Boolean(state.activePolicies[pid]));
      });
      for (const act of ACTIONS) {
        const btn = this.pillarsGridEl.querySelector(`.action-btn[data-action="${act.id}"]`);
        const meta = document.getElementById(`action-meta-${act.id}`);
        const cd = state.actionCooldowns[act.id] ?? 0;
        if (btn && meta) {
          btn.disabled = cd > 0;
          meta.textContent = cd > 0 ? `${cd}y wait` : `-$${act.cost}M`;
        }
      }
      if (state.activeEventId && this.eventModal.classList.contains("hidden")) {
        const ev = CIVIC_EVENTS.find((e) => e.id === state.activeEventId);
        if (ev) this.showEventModal(ev);
      }
      if (state.tutorialStep >= 0 && state.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[state.tutorialStep];
        this.tutorialCard.classList.remove("hidden");
        this.tutStepBadge.textContent = `Step ${state.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
        this.tutTitle.textContent = step.title;
        this.tutText.textContent = step.text;
        this.btnTutPrev.style.visibility = state.tutorialStep === 0 ? "hidden" : "visible";
        this.btnTutNext.textContent = state.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Governing!" : "Next";
        this.pillarsGridEl.querySelectorAll(".pillar-panel").forEach((panel) => {
          panel.classList.toggle(
            "tutorial-highlight",
            Boolean(step.highlightPillar && panel.dataset.pillar === step.highlightPillar)
          );
        });
        if (step.highlightPillar) {
          this.activeMobilePillar = step.highlightPillar;
          this.updateMobileTabs();
        }
      } else {
        this.tutorialCard.classList.add("hidden");
        this.pillarsGridEl.querySelectorAll(".pillar-panel").forEach((panel) => {
          panel.classList.remove("tutorial-highlight");
        });
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.7,
      muteStorageKey: "civic_architect_muted"
    });
    void audio.load({
      bgm: "assets/audio/bgm_metropolis.mp3",
      ui_click: "assets/audio/ui_click.wav",
      policy_on: "assets/audio/policy_on.wav",
      policy_off: "assets/audio/policy_off.wav",
      year_tick: "assets/audio/year_tick.wav",
      event_alert: "assets/audio/event_alert.wav",
      milestone_fanfare: "assets/audio/milestone_fanfare.wav",
      tutorial_step: "assets/audio/tutorial_step.wav"
    });
    const startMusicOnGesture = () => {
      audio.unlock();
      audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
    };
    window.addEventListener("pointerdown", startMusicOnGesture, { once: true });
    window.addEventListener("keydown", startMusicOnGesture, { once: true });
    const highScore = await loadState("civic_high_score", 0);
    const savedRun = await loadState("civic_active_run", null);
    const sim = new CivicSimulation(Number.isFinite(highScore) ? highScore : 0);
    let hasValidSave = false;
    if (savedRun && typeof savedRun === "object" && Number.isFinite(savedRun.year) && (savedRun.year ?? 1) > 1 && (savedRun.year ?? 1) < 30) {
      sim.hydrate(savedRun, highScore);
      hasValidSave = true;
    }
    const ui = new DashboardUI(sim, audio, {
      onNewGame: () => {
        void deleteState("civic_active_run");
        sim.startNewTerm(false);
        startMusicOnGesture();
      },
      onContinue: () => {
        sim.resumeSavedTerm();
        startMusicOnGesture();
      }
    });
    ui.setHasSavedRun(hasValidSave);
    const phaserConfig = {
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b1628",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: []
    };
    const game = new import_phaser2.default.Game(phaserConfig);
    game.scene.add("MetropolisScene", MetropolisScene, true, {
      sim,
      onLandmarkClick: (pillar) => ui.focusPillar(pillar)
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    sim.on("yearAdvanced", () => {
      void saveState("civic_active_run", sim.state);
      void saveState("civic_high_score", sim.state.highScore);
    });
    sim.on("gameEnded", () => {
      void deleteState("civic_active_run");
      void saveState("civic_high_score", sim.state.highScore);
      ui.setHasSavedRun(false);
    });
    registerAutoSave(
      () => ({
        civic_high_score: sim.state.highScore,
        ...sim.state.screen === "playing" ? { civic_active_run: sim.state } : {}
      }),
      { intervalMs: 12e3 }
    );
    window.game = {
      get state() {
        return {
          screen: sim.state.screen,
          score: sim.state.score,
          lives: Math.max(0, Math.round(sim.state.metrics.trust)),
          year: sim.state.year,
          treasury: sim.state.metrics.treasury,
          metrics: { ...sim.state.metrics },
          tutorialStep: sim.state.tutorialStep,
          activeEventId: sim.state.activeEventId,
          player: { role: "Chief Civic Architect", year: sim.state.year }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.25));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.setSpeed(0);
      },
      resume() {
        sim.setSpeed(1);
      },
      startGame(skipTutorial = false) {
        sim.startNewTerm(skipTutorial);
      },
      advanceYear() {
        sim.advanceYear();
      },
      togglePolicy(policyId) {
        sim.togglePolicy(policyId);
      },
      triggerAction(actionId) {
        sim.triggerAction(actionId);
      },
      resolveEvent(choiceId) {
        sim.resolveEvent(choiceId);
      },
      setBudget(pillar, value) {
        sim.setBudget(pillar, value);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWVjSFJDYy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9NZXRyb3BvbGlzU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvY2l2aWNEYXRhLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbS9DaXZpY1NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpL0Rhc2hib2FyZFVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHtcbiAgZGVsZXRlU3RhdGUsXG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE1ldHJvcG9saXNTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01ldHJvcG9saXNTY2VuZSc7XG5pbXBvcnQgeyBDaXZpY1NpbXVsYXRpb24gfSBmcm9tICcuL3NpbS9DaXZpY1NpbXVsYXRpb24nO1xuaW1wb3J0IHsgRGFzaGJvYXJkVUkgfSBmcm9tICcuL3VpL0Rhc2hib2FyZFVJJztcbmltcG9ydCB0eXBlIHsgUGlsbGFySWQsIFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyAxLiBXYWl0IGZvciBvZmZsaW5lIGZvbnRzIHRvIGJlIHJlYWR5XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICAvLyAyLiBJbml0aWFsaXplIFdlYiBBdWRpbyBNYW5hZ2VyXG4gIGNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICBzZnhWb2x1bWU6IDAuNyxcbiAgICBtdXRlU3RvcmFnZUtleTogJ2NpdmljX2FyY2hpdGVjdF9tdXRlZCcsXG4gIH0pO1xuXG4gIC8vIFByZWxvYWQgQkdNIGFuZCBsYXllcmVkIFNGWCBhc3luY2hyb25vdXNseVxuICB2b2lkIGF1ZGlvLmxvYWQoe1xuICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbWV0cm9wb2xpcy5tcDMnLFxuICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgcG9saWN5X29uOiAnYXNzZXRzL2F1ZGlvL3BvbGljeV9vbi53YXYnLFxuICAgIHBvbGljeV9vZmY6ICdhc3NldHMvYXVkaW8vcG9saWN5X29mZi53YXYnLFxuICAgIHllYXJfdGljazogJ2Fzc2V0cy9hdWRpby95ZWFyX3RpY2sud2F2JyxcbiAgICBldmVudF9hbGVydDogJ2Fzc2V0cy9hdWRpby9ldmVudF9hbGVydC53YXYnLFxuICAgIG1pbGVzdG9uZV9mYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL21pbGVzdG9uZV9mYW5mYXJlLndhdicsXG4gICAgdHV0b3JpYWxfc3RlcDogJ2Fzc2V0cy9hdWRpby90dXRvcmlhbF9zdGVwLndhdicsXG4gIH0pO1xuXG4gIGNvbnN0IHN0YXJ0TXVzaWNPbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBzdGFydE11c2ljT25HZXN0dXJlLCB7IG9uY2U6IHRydWUgfSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgc3RhcnRNdXNpY09uR2VzdHVyZSwgeyBvbmNlOiB0cnVlIH0pO1xuXG4gIC8vIDMuIExvYWQgc2F2ZWQgc3RhdGUgJiBoaWdoIHNjb3JlIHZpYSBQaWxsb3dmb3J0IHBsYXRmb3JtIHN0b3JhZ2VcbiAgY29uc3QgaGlnaFNjb3JlID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oJ2NpdmljX2hpZ2hfc2NvcmUnLCAwKTtcbiAgY29uc3Qgc2F2ZWRSdW4gPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTaW11bGF0aW9uU3RhdGU+IHwgbnVsbD4oJ2NpdmljX2FjdGl2ZV9ydW4nLCBudWxsKTtcblxuICBjb25zdCBzaW0gPSBuZXcgQ2l2aWNTaW11bGF0aW9uKE51bWJlci5pc0Zpbml0ZShoaWdoU2NvcmUpID8gaGlnaFNjb3JlIDogMCk7XG4gIGxldCBoYXNWYWxpZFNhdmUgPSBmYWxzZTtcbiAgaWYgKHNhdmVkUnVuICYmIHR5cGVvZiBzYXZlZFJ1biA9PT0gJ29iamVjdCcgJiYgTnVtYmVyLmlzRmluaXRlKHNhdmVkUnVuLnllYXIpICYmIChzYXZlZFJ1bi55ZWFyID8/IDEpID4gMSAmJiAoc2F2ZWRSdW4ueWVhciA/PyAxKSA8IDMwKSB7XG4gICAgc2ltLmh5ZHJhdGUoc2F2ZWRSdW4sIGhpZ2hTY29yZSk7XG4gICAgaGFzVmFsaWRTYXZlID0gdHJ1ZTtcbiAgfVxuXG4gIC8vIDQuIENyZWF0ZSBEYXNoYm9hcmQgVUlcbiAgY29uc3QgdWkgPSBuZXcgRGFzaGJvYXJkVUkoc2ltLCBhdWRpbywge1xuICAgIG9uTmV3R2FtZTogKCkgPT4ge1xuICAgICAgdm9pZCBkZWxldGVTdGF0ZSgnY2l2aWNfYWN0aXZlX3J1bicpO1xuICAgICAgc2ltLnN0YXJ0TmV3VGVybShmYWxzZSk7XG4gICAgICBzdGFydE11c2ljT25HZXN0dXJlKCk7XG4gICAgfSxcbiAgICBvbkNvbnRpbnVlOiAoKSA9PiB7XG4gICAgICBzaW0ucmVzdW1lU2F2ZWRUZXJtKCk7XG4gICAgICBzdGFydE11c2ljT25HZXN0dXJlKCk7XG4gICAgfSxcbiAgfSk7XG4gIHVpLnNldEhhc1NhdmVkUnVuKGhhc1ZhbGlkU2F2ZSk7XG5cbiAgLy8gNS4gQm9vdCBQaGFzZXIgNCBMaXZpbmcgTWV0cm9wb2xpcyBTY2VuZVxuICBjb25zdCBwaGFzZXJDb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAncGhhc2VyLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjE2MjgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFtdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUocGhhc2VyQ29uZmlnKTtcbiAgZ2FtZS5zY2VuZS5hZGQoJ01ldHJvcG9saXNTY2VuZScsIE1ldHJvcG9saXNTY2VuZSwgdHJ1ZSwge1xuICAgIHNpbSxcbiAgICBvbkxhbmRtYXJrQ2xpY2s6IChwaWxsYXI6IFBpbGxhcklkKSA9PiB1aS5mb2N1c1BpbGxhcihwaWxsYXIpLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gNi4gQXV0by1zYXZlICYgbWlsZXN0b25lIHBlcnNpc3RlbmNlXG4gIHNpbS5vbigneWVhckFkdmFuY2VkJywgKCkgPT4ge1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdjaXZpY19hY3RpdmVfcnVuJywgc2ltLnN0YXRlKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnY2l2aWNfaGlnaF9zY29yZScsIHNpbS5zdGF0ZS5oaWdoU2NvcmUpO1xuICB9KTtcblxuICBzaW0ub24oJ2dhbWVFbmRlZCcsICgpID0+IHtcbiAgICB2b2lkIGRlbGV0ZVN0YXRlKCdjaXZpY19hY3RpdmVfcnVuJyk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2NpdmljX2hpZ2hfc2NvcmUnLCBzaW0uc3RhdGUuaGlnaFNjb3JlKTtcbiAgICB1aS5zZXRIYXNTYXZlZFJ1bihmYWxzZSk7XG4gIH0pO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4gKHtcbiAgICAgIGNpdmljX2hpZ2hfc2NvcmU6IHNpbS5zdGF0ZS5oaWdoU2NvcmUsXG4gICAgICAuLi4oc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8geyBjaXZpY19hY3RpdmVfcnVuOiBzaW0uc3RhdGUgfSA6IHt9KSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgKTtcblxuICAvLyA3LiBSZWdpc3RlciB3aW5kb3cuZ2FtZSBkZWJ1ZyAmIGRldGVybWluaXN0aWMgcGxheXRlc3QgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc2ltLnN0YXRlLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNpbS5zdGF0ZS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGgucm91bmQoc2ltLnN0YXRlLm1ldHJpY3MudHJ1c3QpKSxcbiAgICAgICAgeWVhcjogc2ltLnN0YXRlLnllYXIsXG4gICAgICAgIHRyZWFzdXJ5OiBzaW0uc3RhdGUubWV0cmljcy50cmVhc3VyeSxcbiAgICAgICAgbWV0cmljczogeyAuLi5zaW0uc3RhdGUubWV0cmljcyB9LFxuICAgICAgICB0dXRvcmlhbFN0ZXA6IHNpbS5zdGF0ZS50dXRvcmlhbFN0ZXAsXG4gICAgICAgIGFjdGl2ZUV2ZW50SWQ6IHNpbS5zdGF0ZS5hY3RpdmVFdmVudElkLFxuICAgICAgICBwbGF5ZXI6IHsgcm9sZTogJ0NoaWVmIENpdmljIEFyY2hpdGVjdCcsIHllYXI6IHNpbS5zdGF0ZS55ZWFyIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMjUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFNwZWVkKDApO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnNldFNwZWVkKDEpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKHNraXBUdXRvcmlhbCA9IGZhbHNlKSB7XG4gICAgICBzaW0uc3RhcnROZXdUZXJtKHNraXBUdXRvcmlhbCk7XG4gICAgfSxcbiAgICBhZHZhbmNlWWVhcigpIHtcbiAgICAgIHNpbS5hZHZhbmNlWWVhcigpO1xuICAgIH0sXG4gICAgdG9nZ2xlUG9saWN5KHBvbGljeUlkOiBzdHJpbmcpIHtcbiAgICAgIHNpbS50b2dnbGVQb2xpY3kocG9saWN5SWQpO1xuICAgIH0sXG4gICAgdHJpZ2dlckFjdGlvbihhY3Rpb25JZDogc3RyaW5nKSB7XG4gICAgICBzaW0udHJpZ2dlckFjdGlvbihhY3Rpb25JZCk7XG4gICAgfSxcbiAgICByZXNvbHZlRXZlbnQoY2hvaWNlSWQ6IHN0cmluZykge1xuICAgICAgc2ltLnJlc29sdmVFdmVudChjaG9pY2VJZCk7XG4gICAgfSxcbiAgICBzZXRCdWRnZXQocGlsbGFyOiBQaWxsYXJJZCwgdmFsdWU6IG51bWJlcikge1xuICAgICAgc2ltLnNldEJ1ZGdldChwaWxsYXIsIHZhbHVlKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBQSUxMQVJTIH0gZnJvbSAnLi4vZGF0YS9jaXZpY0RhdGEnO1xuaW1wb3J0IHR5cGUgeyBDaXZpY1NpbXVsYXRpb24gfSBmcm9tICcuLi9zaW0vQ2l2aWNTaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgUGlsbGFySWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBMYW5kbWFya1Zpc3VhbCB7XG4gIHBpbGxhcjogUGlsbGFySWQ7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBoYWxvOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBiYXNlWTogbnVtYmVyO1xuICB0YXJnZXRTY2FsZTogbnVtYmVyO1xuICBwdWxzZVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGaXJld29ya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ01vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTWV0cm9wb2xpc1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBDaXZpY1NpbXVsYXRpb247XG4gIHByaXZhdGUgb25MYW5kbWFya0NsaWNrPzogKHBpbGxhcjogUGlsbGFySWQpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBza3lCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkaXN0YW50U2t5bGluZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHdhdGVyU2hpbW1lckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmFuc2l0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhbmRtYXJrczogTGFuZG1hcmtWaXN1YWxbXSA9IFtdO1xuXG4gIHByaXZhdGUgbW9ub3JhaWxYID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBmaXJld29ya3M6IEZpcmV3b3JrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIG1vdGVzOiBGbG9hdGluZ01vdGVbXSA9IFtdO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdNZXRyb3BvbGlzU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YTogeyBzaW06IENpdmljU2ltdWxhdGlvbjsgb25MYW5kbWFya0NsaWNrPzogKHBpbGxhcjogUGlsbGFySWQpID0+IHZvaWQgfSk6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gZGF0YS5zaW07XG4gICAgdGhpcy5vbkxhbmRtYXJrQ2xpY2sgPSBkYXRhLm9uTGFuZG1hcmtDbGljaztcbiAgICB0aGlzLmxhbmRtYXJrcyA9IFtdO1xuICAgIHRoaXMuZmlyZXdvcmtzID0gW107XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21ldHJvcG9saXNfc2t5JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9tZXRyb3BvbGlzX3NreS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rpc3RhbnRfc2t5bGluZScsICdhc3NldHMvYmFja2dyb3VuZHMvZGlzdGFudF9za3lsaW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFuZG1hcmtfbWFjcm8nLCAnYXNzZXRzL3Nwcml0ZXMvbGFuZG1hcmtfbWFjcm8ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYW5kbWFya19kaWFsb2d1ZScsICdhc3NldHMvc3ByaXRlcy9sYW5kbWFya19kaWFsb2d1ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhbmRtYXJrX3Jlc2VhcmNoJywgJ2Fzc2V0cy9zcHJpdGVzL2xhbmRtYXJrX3Jlc2VhcmNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFuZG1hcmtfZGVtb2NyYWN5JywgJ2Fzc2V0cy9zcHJpdGVzL2xhbmRtYXJrX2RlbW9jcmFjeS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gMS4gU2t5ICYgV2F0ZXJmcm9udCBCYWNrZHJvcFxuICAgIHRoaXMuc2t5QmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbWV0cm9wb2xpc19za3knKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gRGlzdGFudCBTa3lsaW5lIFBhcmFsbGF4IFRpbGVTcHJpdGVcbiAgICB0aGlzLmRpc3RhbnRTa3lsaW5lID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHRoaXMuc2NhbGUud2lkdGgsIDUxMiwgJ2Rpc3RhbnRfc2t5bGluZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgLnNldEFscGhhKDAuOTIpO1xuXG4gICAgLy8gMy4gQW1iaWVudCBXYXRlciAmIExpZ2h0IFByb21lbmFkZSBHcmFwaGljc1xuICAgIHRoaXMud2F0ZXJTaGltbWVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIDQuIEZvdXIgSWxsdW1pbmF0ZWQgTGFuZG1hcmsgU3ByaXRlc1xuICAgIGNvbnN0IHBpbGxhckNvbG9yczogUmVjb3JkPFBpbGxhcklkLCBudW1iZXI+ID0ge1xuICAgICAgbWFjcm86IDB4ZjVhNjIzLFxuICAgICAgZGlhbG9ndWU6IDB4ZjA2NTY1LFxuICAgICAgcmVzZWFyY2g6IDB4MmRkNGJmLFxuICAgICAgZGVtb2NyYWN5OiAweDM0ZDM5OSxcbiAgICB9O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBQSUxMQVJTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gUElMTEFSU1tpXTtcbiAgICAgIGNvbnN0IGhhbG8gPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKDAsIDAsIDkwLCBwaWxsYXJDb2xvcnNbcC5pZF0sIDAuMjIpXG4gICAgICAgIC5zZXREZXB0aCg0KVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCBwLmxhbmRtYXJrS2V5KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgLnNldERlcHRoKDUgKyBpKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNwYXduQ2VsZWJyYXRpb25CdXJzdChzcHJpdGUueCwgc3ByaXRlLnkgLSBzcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNTUsIHBpbGxhckNvbG9yc1twLmlkXSwgMTQpO1xuICAgICAgICB0aGlzLm9uTGFuZG1hcmtDbGljaz8uKHAuaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMubGFuZG1hcmtzLnB1c2goe1xuICAgICAgICBwaWxsYXI6IHAuaWQsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgaGFsbyxcbiAgICAgICAgYmFzZVk6IDAsXG4gICAgICAgIHRhcmdldFNjYWxlOiAwLjQ1LFxuICAgICAgICBwdWxzZVBoYXNlOiBpICogMS40LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNS4gQW5pbWF0ZWQgTW9ub3JhaWwgJiBDZWxlYnJhdG9yeSBGaXJld29ya3MgTGF5ZXJcbiAgICB0aGlzLnRyYW5zaXRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBJbml0aWFsIExheW91dFxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gU3Vic2NyaWJlIHRvIHJlc2l6ZSB3aXRoIGNsZWFuIHNodXRkb3duIHRlYXJkb3duXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIExpc3RlbiBmb3IgY2VsZWJyYXRvcnkgc2ltdWxhdGlvbiBldmVudHNcbiAgICBjb25zdCBvblBvbGljeSA9IChfaWQ6IHN0cmluZywgZW5hYmxlZDogYm9vbGVhbiwgcGlsbGFyOiBQaWxsYXJJZCkgPT4ge1xuICAgICAgaWYgKCFlbmFibGVkKSByZXR1cm47XG4gICAgICBjb25zdCBsbSA9IHRoaXMubGFuZG1hcmtzLmZpbmQoKGwpID0+IGwucGlsbGFyID09PSBwaWxsYXIpO1xuICAgICAgaWYgKGxtKSB7XG4gICAgICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkJ1cnN0KGxtLnNwcml0ZS54LCBsbS5zcHJpdGUueSAtIGxtLnNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC42LCBwaWxsYXJDb2xvcnNbcGlsbGFyXSwgMjIpO1xuICAgICAgfVxuICAgIH07XG4gICAgY29uc3Qgb25BY3Rpb24gPSAoX2lkOiBzdHJpbmcsIHBpbGxhcjogUGlsbGFySWQpID0+IHtcbiAgICAgIGNvbnN0IGxtID0gdGhpcy5sYW5kbWFya3MuZmluZCgobCkgPT4gbC5waWxsYXIgPT09IHBpbGxhcik7XG4gICAgICBpZiAobG0pIHtcbiAgICAgICAgdGhpcy5zcGF3bkNlbGVicmF0aW9uQnVyc3QobG0uc3ByaXRlLngsIGxtLnNwcml0ZS55IC0gbG0uc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjY1LCBwaWxsYXJDb2xvcnNbcGlsbGFyXSwgMzApO1xuICAgICAgfVxuICAgIH07XG4gICAgY29uc3Qgb25NaWxlc3RvbmUgPSAoKSA9PiB7XG4gICAgICB0aGlzLnRyaWdnZXJHcmFuZEZpcmV3b3JrcygpO1xuICAgIH07XG4gICAgY29uc3Qgb25HYW1lRW5kZWQgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuZW5kUmVhc29uID09PSAnY29tcGxldGVkJykge1xuICAgICAgICB0aGlzLnRyaWdnZXJHcmFuZEZpcmV3b3JrcygpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLnNpbS5vbigncG9saWN5VG9nZ2xlZCcsIG9uUG9saWN5KTtcbiAgICB0aGlzLnNpbS5vbignYWN0aW9uVHJpZ2dlcmVkJywgb25BY3Rpb24pO1xuICAgIHRoaXMuc2ltLm9uKCdtaWxlc3RvbmVBY2hpZXZlZCcsIG9uTWlsZXN0b25lKTtcbiAgICB0aGlzLnNpbS5vbignZ2FtZUVuZGVkJywgb25HYW1lRW5kZWQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5zaW0ub2ZmKCdwb2xpY3lUb2dnbGVkJywgb25Qb2xpY3kpO1xuICAgICAgdGhpcy5zaW0ub2ZmKCdhY3Rpb25UcmlnZ2VyZWQnLCBvbkFjdGlvbik7XG4gICAgICB0aGlzLnNpbS5vZmYoJ21pbGVzdG9uZUFjaGlldmVkJywgb25NaWxlc3RvbmUpO1xuICAgICAgdGhpcy5zaW0ub2ZmKCdnYW1lRW5kZWQnLCBvbkdhbWVFbmRlZCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckdyYW5kRmlyZXdvcmtzKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb2xvcnMgPSBbMHhmZmQxNjYsIDB4MmRkNGJmLCAweGYwNjU2NSwgMHgzNGQzOTksIDB4ZmZmZmZmXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgY29uc3QgZnggPSB3ICogKDAuMTYgKyBpICogMC4xNyk7XG4gICAgICBjb25zdCBmeSA9IGggKiAoMC4xNiArIChpICUgMikgKiAwLjEpO1xuICAgICAgdGhpcy5zcGF3bkNlbGVicmF0aW9uQnVyc3QoZngsIGZ5LCBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLCAyNik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNlbGVicmF0aW9uQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMzU7XG4gICAgICBjb25zdCBzcGVlZCA9IDU1ICsgTWF0aC5yYW5kb20oKSAqIDExNTtcbiAgICAgIHRoaXMuZmlyZXdvcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDI1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2t5QmcgfHwgIXRoaXMuZGlzdGFudFNreWxpbmUpIHJldHVybjtcblxuICAgIC8vIENvdmVyIGVudGlyZSB2aWV3cG9ydCB3aXRoIG1ldHJvcG9saXNfc2t5XG4gICAgY29uc3Qgc2t5U2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuc2t5Qmcuc2V0UG9zaXRpb24od2lkdGggLyAyLCBoZWlnaHQgLyAyKS5zZXRTY2FsZShza3lTY2FsZSk7XG5cbiAgICAvLyBQb3NpdGlvbiB0aGUgY2l0eSBob3Jpem9uIGluIHRoZSB1cHBlci1taWRkbGUgdmlzaWJsZSBzdGFnZSB3aW5kb3dcbiAgICAvLyBPbiBkZXNrdG9wLCBib3R0b20gfjQyJSBpcyB0aGUgNC1wYW5lbCBkb2NrOyBvbiBtb2JpbGUsIGJvdHRvbSB+NDYlIGlzIHRoZSBhY3RpdmUgcGFuZWwuXG4gICAgY29uc3QgaXNOYXJyb3cgPSB3aWR0aCA8IDY4MCB8fCBoZWlnaHQgPCA1MDA7XG4gICAgY29uc3QgZ3JvdW5kWSA9IGlzTmFycm93ID8gaGVpZ2h0ICogMC41NCA6IGhlaWdodCAqIDAuNTc7XG5cbiAgICAvLyBTY2FsZSBkaXN0YW50IHNreWxpbmUgbmljZWx5IGJlaGluZCBsYW5kbWFya3NcbiAgICBjb25zdCBza3lsaW5lU2NhbGUgPSBNYXRoLm1heCgwLjI4LCBNYXRoLm1pbigwLjY1LCB3aWR0aCAvIDIyMDApKTtcbiAgICB0aGlzLmRpc3RhbnRTa3lsaW5lXG4gICAgICAuc2V0UG9zaXRpb24od2lkdGggLyAyLCBncm91bmRZICsgMTQpXG4gICAgICAuc2V0U2l6ZSh3aWR0aCAvIHNreWxpbmVTY2FsZSwgMTAyNClcbiAgICAgIC5zZXRTY2FsZShza3lsaW5lU2NhbGUpO1xuXG4gICAgLy8gQXJyYW5nZSA0IGxhbmRtYXJrcyBhY3Jvc3MgdGhlIHByb21lbmFkZVxuICAgIGNvbnN0IG1hcmdpblggPSBNYXRoLm1heCg0OCwgd2lkdGggKiAwLjExKTtcbiAgICBjb25zdCBzcGFuWCA9IE1hdGgubWF4KDEyMCwgd2lkdGggLSBtYXJnaW5YICogMik7XG4gICAgY29uc3QgbWF4TGFuZG1hcmtXID0gKHNwYW5YIC8gNCkgKiAxLjA4O1xuICAgIGNvbnN0IG1heExhbmRtYXJrSCA9IGhlaWdodCAqIChpc05hcnJvdyA/IDAuMjQgOiAwLjMwKTtcbiAgICBjb25zdCBiYXNlU2NhbGUgPSBNYXRoLm1heCgwLjE4LCBNYXRoLm1pbihtYXhMYW5kbWFya1cgLyA1MTIsIG1heExhbmRtYXJrSCAvIDUxMikpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxhbmRtYXJrcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbG0gPSB0aGlzLmxhbmRtYXJrc1tpXTtcbiAgICAgIGNvbnN0IGx4ID0gbWFyZ2luWCArIChzcGFuWCAvIDMpICogaTtcbiAgICAgIGxtLmJhc2VZID0gZ3JvdW5kWTtcbiAgICAgIGxtLnRhcmdldFNjYWxlID0gYmFzZVNjYWxlO1xuICAgICAgbG0uc3ByaXRlLnNldFBvc2l0aW9uKGx4LCBncm91bmRZKS5zZXRTY2FsZShiYXNlU2NhbGUpO1xuICAgICAgbG0uaGFsby5zZXRQb3NpdGlvbihseCwgZ3JvdW5kWSAtIDUxMiAqIGJhc2VTY2FsZSAqIDAuNDUpO1xuICAgICAgbG0uaGFsby5zZXRSYWRpdXMoTWF0aC5tYXgoMzYsIDUxMiAqIGJhc2VTY2FsZSAqIDAuNDYpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gQWR2YW5jZSBzaW11bGF0aW9uIGNsb2NrIHdoZW4gcGxheWluZ1xuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHBhcmFsbGF4IGRyaWZ0IG9uIGRpc3RhbnQgc2t5bGluZVxuICAgIGlmICh0aGlzLmRpc3RhbnRTa3lsaW5lKSB7XG4gICAgICB0aGlzLmRpc3RhbnRTa3lsaW5lLnRpbGVQb3NpdGlvblggKz0gZHQgKiA0LjU7XG4gICAgfVxuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gVXBkYXRlIGxhbmRtYXJrIGlsbHVtaW5hdGlvbiBiYXNlZCBvbiBwaWxsYXIgc2NvcmVzXG4gICAgY29uc3QgYXZnU2NvcmUgPSB0aGlzLnNpbSA/IHRoaXMuc2ltLmdldEF2ZXJhZ2VQaWxsYXJTY29yZSgpIDogNTU7XG4gICAgZm9yIChjb25zdCBsbSBvZiB0aGlzLmxhbmRtYXJrcykge1xuICAgICAgY29uc3Qgc2NvcmUgPSB0aGlzLnNpbSA/IHRoaXMuc2ltLmdldFBpbGxhclNjb3JlKGxtLnBpbGxhcikgOiA1NTtcbiAgICAgIGNvbnN0IG5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgoc2NvcmUgLSAyMCkgLyA4MCwgMC4xNSwgMS4wKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMiArIGxtLnB1bHNlUGhhc2UpICogMC4wNCAqIG5vcm07XG5cbiAgICAgIC8vIFNjYWxlIGdyb3dzIHN1YnRseSBhcyBwaWxsYXIgZmxvdXJpc2hlc1xuICAgICAgY29uc3QgcHJvc3Blcml0eVNjYWxlID0gbG0udGFyZ2V0U2NhbGUgKiAoMC44NiArIG5vcm0gKiAwLjIyKTtcbiAgICAgIGxtLnNwcml0ZS5zZXRTY2FsZShwcm9zcGVyaXR5U2NhbGUpO1xuXG4gICAgICAvLyBUaW50IGJyaWdodGVucyBmcm9tIG11dGVkIHR3aWxpZ2h0IHRvIGx1bWlub3VzIGZ1bGwgY29sb3JcbiAgICAgIGNvbnN0IGJyaWdodCA9IE1hdGguZmxvb3IoMTU1ICsgbm9ybSAqIDEwMCk7XG4gICAgICBjb25zdCB0aW50ID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3IoYnJpZ2h0LCBicmlnaHQsIGJyaWdodCk7XG4gICAgICBsbS5zcHJpdGUuc2V0VGludCh0aW50KTtcblxuICAgICAgLy8gR2xvd2luZyBoYWxvIHNjYWxlcyB3aXRoIHBpbGxhciBoZWFsdGhcbiAgICAgIGxtLmhhbG8uc2V0QWxwaGEoMC4wOCArIG5vcm0gKiAwLjMyKTtcbiAgICAgIGxtLmhhbG8uc2V0U2NhbGUocHVsc2UpO1xuXG4gICAgICAvLyBTcGF3biBnZW50bGUgcmlzaW5nIGNpdmljIGxpZ2h0IG1vdGVzIGZyb20gdGhyaXZpbmcgbGFuZG1hcmtzXG4gICAgICBpZiAoc2NvcmUgPj0gNjAgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMi4yKSB7XG4gICAgICAgIGNvbnN0IGNvbCA9IGxtLmhhbG8uZmlsbENvbG9yO1xuICAgICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICAgIHg6IGxtLnNwcml0ZS54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTAgKiBwcm9zcGVyaXR5U2NhbGUgKiAyLFxuICAgICAgICAgIHk6IGxtLmJhc2VZIC0gMjAgLSBNYXRoLnJhbmRvbSgpICogNjAsXG4gICAgICAgICAgdnk6IC0oMTggKyBNYXRoLnJhbmRvbSgpICogMjQpLFxuICAgICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICAgIGNvbG9yOiBjb2wsXG4gICAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgcHJvbWVuYWRlIHNoaW1tZXIgJiBnbGlkaW5nIGVsZWN0cmljIG1vbm9yYWlsXG4gICAgdGhpcy53YXRlclNoaW1tZXJHZnguY2xlYXIoKTtcbiAgICBjb25zdCBncm91bmRZID0gdGhpcy5sYW5kbWFya3NbMF0/LmJhc2VZID8/IGggKiAwLjU3O1xuICAgIHRoaXMud2F0ZXJTaGltbWVyR2Z4LmZpbGxTdHlsZSgweDBiMTYyOCwgMC40NSk7XG4gICAgdGhpcy53YXRlclNoaW1tZXJHZnguZmlsbFJlY3QoMCwgZ3JvdW5kWSAtIDQsIHcsIGggLSBncm91bmRZICsgNCk7XG5cbiAgICAvLyBHbG93aW5nIHByb21lbmFkZSByaWJib25cbiAgICB0aGlzLndhdGVyU2hpbW1lckdmeC5maWxsU3R5bGUoMHgyZGQ0YmYsIDAuMTggKyAoYXZnU2NvcmUgLyAxMDApICogMC4yMik7XG4gICAgdGhpcy53YXRlclNoaW1tZXJHZnguZmlsbFJlY3QoMCwgZ3JvdW5kWSAtIDMsIHcsIDQpO1xuXG4gICAgLy8gQW5pbWF0ZWQgRWxlY3RyaWMgTW9ub3JhaWwgYWxvbmcgdGhlIHNreWxpbmUgdmlhZHVjdFxuICAgIHRoaXMudHJhbnNpdEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHJhaWxZID0gZ3JvdW5kWSAtIDEyO1xuICAgIHRoaXMudHJhbnNpdEdmeC5saW5lU3R5bGUoMiwgMHg5NGM1ZmYsIDAuMzUpO1xuICAgIHRoaXMudHJhbnNpdEdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnRyYW5zaXRHZngubW92ZVRvKDAsIHJhaWxZKTtcbiAgICB0aGlzLnRyYW5zaXRHZngubGluZVRvKHcsIHJhaWxZKTtcbiAgICB0aGlzLnRyYW5zaXRHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgY29uc3QgdHJhbnNpdFNwZWVkID0gdGhpcy5zaW0/LnN0YXRlLmFjdGl2ZVBvbGljaWVzLnRyYW5zaXRfcGFya3MgPyAxMTUgOiA1ODtcbiAgICB0aGlzLm1vbm9yYWlsWCA9ICh0aGlzLm1vbm9yYWlsWCArIGR0ICogdHJhbnNpdFNwZWVkKSAlICh3ICsgMTgwKTtcbiAgICBjb25zdCB0cmFpblggPSB0aGlzLm1vbm9yYWlsWCAtIDkwO1xuICAgIHRoaXMudHJhbnNpdEdmeC5maWxsU3R5bGUoMHhmOGZhZmMsIDAuOTUpO1xuICAgIHRoaXMudHJhbnNpdEdmeC5maWxsUm91bmRlZFJlY3QodHJhaW5YLCByYWlsWSAtIDgsIDY2LCA5LCA0KTtcbiAgICB0aGlzLnRyYW5zaXRHZnguZmlsbFN0eWxlKDB4MmRkNGJmLCAwLjk1KTtcbiAgICB0aGlzLnRyYW5zaXRHZnguZmlsbFJlY3QodHJhaW5YICsgNiwgcmFpbFkgLSA2LCA1NCwgMyk7XG4gICAgLy8gV2FybSBoZWFkbGlnaHRcbiAgICB0aGlzLnRyYW5zaXRHZnguZmlsbFN0eWxlKDB4ZmZkMTY2LCAwLjg1KTtcbiAgICB0aGlzLnRyYW5zaXRHZnguZmlsbENpcmNsZSh0cmFpblggKyA2NiwgcmFpbFkgLSA0LCAzKTtcblxuICAgIC8vIFVwZGF0ZSAmIHJlbmRlciBmbG9hdGluZyBtb3RlcyBhbmQgY2VsZWJyYXRvcnkgZmlyZXdvcmtzXG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLm1vdGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBtdCA9IHRoaXMubW90ZXNbaV07XG4gICAgICBtdC55ICs9IG10LnZ5ICogZHQ7XG4gICAgICBtdC5hbHBoYSAtPSBkdCAqIDAuNDI7XG4gICAgICBpZiAobXQuYWxwaGEgPD0gMCkge1xuICAgICAgICB0aGlzLm1vdGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShtdC5jb2xvciwgbXQuYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKG10LngsIG10LnksIG10LnNpemUpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmZpcmV3b3Jrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZncgPSB0aGlzLmZpcmV3b3Jrc1tpXTtcbiAgICAgIGZ3LmxpZmUgKz0gZHQ7XG4gICAgICBpZiAoZncubGlmZSA+PSBmdy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuZmlyZXdvcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBmdy52eSArPSAxMjAgKiBkdDtcbiAgICAgIGZ3LnggKz0gZncudnggKiBkdDtcbiAgICAgIGZ3LnkgKz0gZncudnkgKiBkdDtcbiAgICAgIGNvbnN0IGEgPSAxIC0gZncubGlmZSAvIGZ3Lm1heExpZmU7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShmdy5jb2xvciwgYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoZncueCwgZncueSwgZncuc2l6ZSAqIGEgKyAxKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFjdGlvbkRlZixcbiAgQ2l2aWNFdmVudERlZixcbiAgQ29uY2VwdERlZixcbiAgTWlsZXN0b25lRGVmLFxuICBQaWxsYXJEZWYsXG4gIFBvbGljeURlZixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUElMTEFSUzogUGlsbGFyRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ21hY3JvJyxcbiAgICB0aXRsZTogJ01hY3JvZWNvbm9taWNzICYgUHVibGljIEdvb2RzJyxcbiAgICBzaG9ydFRpdGxlOiAnTWFjcm8nLFxuICAgIGljb246ICdcdUQ4M0NcdURGREInLFxuICAgIGNvbG9yOiAnI2Y1YTYyMycsXG4gICAgbGFuZG1hcmtLZXk6ICdsYW5kbWFya19tYWNybycsXG4gICAgY29uY2VwdElkOiAnYmFsYW5jZWRfYnVkZ2V0JyxcbiAgICBzdW1tYXJ5OiAnQmFsYW5jZSBjaXR5IGJ1ZGdldHMsIGZ1bmQgcHVibGljIHRyYW5zaXQgJiBwYXJrcywgYW5kIHRlYWNoIGZpbmFuY2lhbCBsaXRlcmFjeS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkaWFsb2d1ZScsXG4gICAgdGl0bGU6ICdDaXZpYyBEaWFsb2d1ZSAmIE1lZGlhIExpdGVyYWN5JyxcbiAgICBzaG9ydFRpdGxlOiAnRGlhbG9ndWUnLFxuICAgIGljb246ICdcdUQ4M0RcdURDQUMnLFxuICAgIGNvbG9yOiAnI2YwNjU2NScsXG4gICAgbGFuZG1hcmtLZXk6ICdsYW5kbWFya19kaWFsb2d1ZScsXG4gICAgY29uY2VwdElkOiAnbWVkaWFfbGl0ZXJhY3knLFxuICAgIHN1bW1hcnk6ICdCdWlsZCBwdWJsaWMgdHJ1c3QgdGhyb3VnaCBmYWN0LWNoZWNraW5nIHdvcmtzaG9wcywgdG93biBoYWxscywgYW5kIGNsZWFyIGNvbW11bmljYXRpb24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVzZWFyY2gnLFxuICAgIHRpdGxlOiAnT3BlbiBSZXNlYXJjaCAmIElubm92YXRpb24nLFxuICAgIHNob3J0VGl0bGU6ICdSZXNlYXJjaCcsXG4gICAgaWNvbjogJ1x1RDgzRFx1REQyQycsXG4gICAgY29sb3I6ICcjMmRkNGJmJyxcbiAgICBsYW5kbWFya0tleTogJ2xhbmRtYXJrX3Jlc2VhcmNoJyxcbiAgICBjb25jZXB0SWQ6ICdvcGVuX2FjY2VzcycsXG4gICAgc3VtbWFyeTogJ0ludmVzdCBpbiBvcGVuIGxpYnJhcmllcywgU1RFTSAmIGh1bWFuaXRpZXMgZ3JhbnRzLCBhbmQgY2xlYW4gcmVuZXdhYmxlIGVuZXJneS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZW1vY3JhY3knLFxuICAgIHRpdGxlOiAnSW5jbHVzaXZlIERlbW9jcmFjeScsXG4gICAgc2hvcnRUaXRsZTogJ0RlbW9jcmFjeScsXG4gICAgaWNvbjogJ1x1MjY5NicsXG4gICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICBsYW5kbWFya0tleTogJ2xhbmRtYXJrX2RlbW9jcmFjeScsXG4gICAgY29uY2VwdElkOiAncGFydGljaXBhdG9yeV9idWRnZXRpbmcnLFxuICAgIHN1bW1hcnk6ICdFbXBvd2VyIHJlc2lkZW50cyB3aXRoIHBhcnRpY2lwYXRvcnkgYnVkZ2V0aW5nLCBhY2Nlc3NpYmxlIHZvdGluZywgYW5kIG5laWdoYm9yaG9vZCBjb3VuY2lscy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFBPTElDSUVTOiBQb2xpY3lEZWZbXSA9IFtcbiAgLy8gUGlsbGFyIDE6IE1hY3JvZWNvbm9taWNzICYgUHVibGljIEdvb2RzXG4gIHtcbiAgICBpZDogJ3RyYW5zaXRfcGFya3MnLFxuICAgIHBpbGxhcjogJ21hY3JvJyxcbiAgICBuYW1lOiAnR3JlZW4gVHJhbnNpdCAmIFB1YmxpYyBQYXJrcycsXG4gICAgc2hvcnRMYWJlbDogJ1RyYW5zaXQgJiBQYXJrcycsXG4gICAgYW5udWFsQ29zdDogNixcbiAgICBjb25jZXB0SWQ6ICdwdWJsaWNfZ29vZHMnLFxuICAgIGVmZmVjdHM6IHsgcHJvc3Blcml0eTogMi4yLCBlcXVpdHk6IDEuMCB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdmaW5fbGl0ZXJhY3knLFxuICAgIHBpbGxhcjogJ21hY3JvJyxcbiAgICBuYW1lOiAnSy0xMiBGaW5hbmNpYWwgTGl0ZXJhY3kgQ3VycmljdWxhJyxcbiAgICBzaG9ydExhYmVsOiAnRmluYW5jaWFsIExpdGVyYWN5JyxcbiAgICBhbm51YWxDb3N0OiA0LFxuICAgIGNvbmNlcHRJZDogJ2Zpc2NhbF9tdWx0aXBsaWVyJyxcbiAgICBlZmZlY3RzOiB7IHByb3NwZXJpdHk6IDEuOCwgdHJ1c3Q6IDAuOSB9LFxuICB9LFxuICAvLyBQaWxsYXIgMjogQ2l2aWMgRGlhbG9ndWUgJiBNZWRpYSBMaXRlcmFjeVxuICB7XG4gICAgaWQ6ICdtZWRpYV93b3Jrc2hvcHMnLFxuICAgIHBpbGxhcjogJ2RpYWxvZ3VlJyxcbiAgICBuYW1lOiAnTWVkaWEgTGl0ZXJhY3kgJiBGYWN0LUNoZWNrIExhYnMnLFxuICAgIHNob3J0TGFiZWw6ICdNZWRpYSBMaXRlcmFjeSBMYWJzJyxcbiAgICBhbm51YWxDb3N0OiA0LFxuICAgIGNvbmNlcHRJZDogJ21lZGlhX2xpdGVyYWN5JyxcbiAgICBlZmZlY3RzOiB7IHRydXN0OiAyLjQsIGlubm92YXRpb246IDAuNiB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0b3duX2hhbGxzJyxcbiAgICBwaWxsYXI6ICdkaWFsb2d1ZScsXG4gICAgbmFtZTogJ01vbnRobHkgT3BlbiBUb3duIEhhbGxzJyxcbiAgICBzaG9ydExhYmVsOiAnT3BlbiBUb3duIEhhbGxzJyxcbiAgICBhbm51YWxDb3N0OiAzLFxuICAgIGNvbmNlcHRJZDogJ2NpdmljX3RydXN0JyxcbiAgICBlZmZlY3RzOiB7IHRydXN0OiAxLjksIGVxdWl0eTogMS4xIH0sXG4gIH0sXG4gIC8vIFBpbGxhciAzOiBPcGVuIFJlc2VhcmNoICYgSW5ub3ZhdGlvblxuICB7XG4gICAgaWQ6ICdvcGVuX2xpYnJhcmllcycsXG4gICAgcGlsbGFyOiAncmVzZWFyY2gnLFxuICAgIG5hbWU6ICdPcGVuIFJlc2VhcmNoIExpYnJhcmllcyBOZXR3b3JrJyxcbiAgICBzaG9ydExhYmVsOiAnT3BlbiBMaWJyYXJpZXMnLFxuICAgIGFubnVhbENvc3Q6IDUsXG4gICAgY29uY2VwdElkOiAnb3Blbl9hY2Nlc3MnLFxuICAgIGVmZmVjdHM6IHsgaW5ub3ZhdGlvbjogMi40LCBlcXVpdHk6IDAuOSB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdncmVlbl9ncmFudHMnLFxuICAgIHBpbGxhcjogJ3Jlc2VhcmNoJyxcbiAgICBuYW1lOiAnQ2xlYW4gVGVjaCAmIEh1bWFuaXRpZXMgR3JhbnRzJyxcbiAgICBzaG9ydExhYmVsOiAnU1RFTSArIEFydHMgR3JhbnRzJyxcbiAgICBhbm51YWxDb3N0OiA2LFxuICAgIGNvbmNlcHRJZDogJ2dyZWVuX3RyYW5zaXRpb24nLFxuICAgIGVmZmVjdHM6IHsgaW5ub3ZhdGlvbjogMi4zLCBwcm9zcGVyaXR5OiAxLjIgfSxcbiAgfSxcbiAgLy8gUGlsbGFyIDQ6IEluY2x1c2l2ZSBEZW1vY3JhdGljIEluc3RpdHV0aW9uc1xuICB7XG4gICAgaWQ6ICdwYXJ0X2J1ZGdldCcsXG4gICAgcGlsbGFyOiAnZGVtb2NyYWN5JyxcbiAgICBuYW1lOiAnUGFydGljaXBhdG9yeSBCdWRnZXRpbmcgQ291bmNpbHMnLFxuICAgIHNob3J0TGFiZWw6ICdQYXJ0aWNpcGF0b3J5IEJ1ZGdldCcsXG4gICAgYW5udWFsQ29zdDogNCxcbiAgICBjb25jZXB0SWQ6ICdwYXJ0aWNpcGF0b3J5X2J1ZGdldGluZycsXG4gICAgZWZmZWN0czogeyBlcXVpdHk6IDIuMywgdHJ1c3Q6IDEuMiB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdhY2Nlc3NpYmxlX3ZvdGluZycsXG4gICAgcGlsbGFyOiAnZGVtb2NyYWN5JyxcbiAgICBuYW1lOiAnQWNjZXNzaWJsZSBWb3RpbmcgJiBDaXZpYyBSaWdodHMnLFxuICAgIHNob3J0TGFiZWw6ICdBY2Nlc3NpYmxlIFZvdGluZycsXG4gICAgYW5udWFsQ29zdDogMyxcbiAgICBjb25jZXB0SWQ6ICdlcXVpdHknLFxuICAgIGVmZmVjdHM6IHsgZXF1aXR5OiAyLjEsIHRydXN0OiAwLjggfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBBQ1RJT05TOiBBY3Rpb25EZWZbXSA9IFtcbiAge1xuICAgIGlkOiAndGFyZ2V0ZWRfcmVsaWVmJyxcbiAgICBwaWxsYXI6ICdtYWNybycsXG4gICAgbmFtZTogJ1RhcmdldGVkIFJlbGllZiAmIEpvYnMgQm9vc3QnLFxuICAgIGNvc3Q6IDE0LFxuICAgIGNvb2xkb3duWWVhcnM6IDMsXG4gICAgY29uY2VwdElkOiAnY291bnRlcl9jeWNsaWNhbCcsXG4gICAgZGVzY3JpcHRpb246ICdTdXBwb3J0IGZhbWlsaWVzIGFuZCBsb2NhbCBzbWFsbCBidXNpbmVzc2VzIGR1cmluZyB0aWdodCB5ZWFycy4nLFxuICAgIGVmZmVjdHM6IHsgcHJvc3Blcml0eTogNiwgZXF1aXR5OiAzIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3B1YmxpY193b3Jrc2hvcCcsXG4gICAgcGlsbGFyOiAnZGlhbG9ndWUnLFxuICAgIG5hbWU6ICdDaXR5d2lkZSBDaXZpYyBXb3Jrc2hvcCcsXG4gICAgY29zdDogMTAsXG4gICAgY29vbGRvd25ZZWFyczogMyxcbiAgICBjb25jZXB0SWQ6ICdtZWRpYV9saXRlcmFjeScsXG4gICAgZGVzY3JpcHRpb246ICdIb3N0IGludGVyYWN0aXZlIG5laWdoYm9yaG9vZCBkaWFsb2d1ZXMgdGhhdCBjYWxtIHJ1bW9ycyBhbmQgYnVpbGQgdHJ1c3QuJyxcbiAgICBlZmZlY3RzOiB7IHRydXN0OiA3LCBlcXVpdHk6IDIgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW5ub3ZhdGlvbl9leHBvJyxcbiAgICBwaWxsYXI6ICdyZXNlYXJjaCcsXG4gICAgbmFtZTogJ1lvdXRoIE9wZW4tS25vd2xlZGdlIEV4cG8nLFxuICAgIGNvc3Q6IDEyLFxuICAgIGNvb2xkb3duWWVhcnM6IDMsXG4gICAgY29uY2VwdElkOiAnb3Blbl9hY2Nlc3MnLFxuICAgIGRlc2NyaXB0aW9uOiAnU2hvd2Nhc2Ugc3R1ZGVudCBzY2llbmNlLCBoaXN0b3J5LCBhbmQgY2xlYW4tZW5lcmd5IHByb3RvdHlwZXMuJyxcbiAgICBlZmZlY3RzOiB7IGlubm92YXRpb246IDcsIHByb3NwZXJpdHk6IDIgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29tbXVuaXR5X2Fzc2VtYmx5JyxcbiAgICBwaWxsYXI6ICdkZW1vY3JhY3knLFxuICAgIG5hbWU6ICdOZWlnaGJvcmhvb2QgQXNzZW1ibHkgVm90ZScsXG4gICAgY29zdDogMTAsXG4gICAgY29vbGRvd25ZZWFyczogMyxcbiAgICBjb25jZXB0SWQ6ICdwYXJ0aWNpcGF0b3J5X2J1ZGdldGluZycsXG4gICAgZGVzY3JpcHRpb246ICdMZXQgcmVzaWRlbnRzIHZvdGUgZGlyZWN0bHkgb24gbG9jYWwgcGFyaywgbGlicmFyeSwgYW5kIGNyb3Nzd2FsayB1cGdyYWRlcy4nLFxuICAgIGVmZmVjdHM6IHsgZXF1aXR5OiA3LCB0cnVzdDogMyB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0RGVmPiA9IHtcbiAgYmFsYW5jZWRfYnVkZ2V0OiB7XG4gICAgaWQ6ICdiYWxhbmNlZF9idWRnZXQnLFxuICAgIHRlcm06ICdCYWxhbmNlZCBCdWRnZXQgJiBUcmVhc3VyeScsXG4gICAgY2F0ZWdvcnk6ICdNYWNyb2Vjb25vbWljcycsXG4gICAgcGxhaW5FbmdsaXNoOiAnQSBiYWxhbmNlZCBidWRnZXQgbWVhbnMgYSBjaXR5IGNvbGxlY3RzIGVub3VnaCB0YXggcmV2ZW51ZSBmcm9tIGEgaGVhbHRoeSBlY29ub215IHRvIHBheSBmb3IgaXRzIHNjaG9vbHMsIHBhcmtzLCBhbmQgc2VydmljZXMgd2l0aG91dCBwaWxpbmcgdXAgdW5tYW5hZ2VhYmxlIGRlYnQuJyxcbiAgICByZWFsV29ybGQ6ICdKdXN0IGxpa2UgYSBmYW1pbHkgYnVkZ2V0IGNvbXBhcmVzIGluY29tZSBhbmQgbW9udGhseSBiaWxscywgY2l0aWVzIHBsYW4gYW5udWFsIGJ1ZGdldHMgc28gdGhleSBjYW4gc2F2ZSBkdXJpbmcgZ29vZCB5ZWFycyBhbmQgaGVscCByZXNpZGVudHMgZHVyaW5nIHRvdWdoIG9uZXMuJyxcbiAgICBpbkdhbWU6ICdLZWVwIHlvdXIgVHJlYXN1cnkgYWJvdmUgJDBNISBIaWdoZXIgUHJvc3Blcml0eSBhbmQgSW5ub3ZhdGlvbiBncm93IGFubnVhbCB0YXggcmV2ZW51ZSBzbyB5b3UgY2FuIGZ1bmQgbW9yZSBwcm9ncmFtcy4nLFxuICB9LFxuICBwdWJsaWNfZ29vZHM6IHtcbiAgICBpZDogJ3B1YmxpY19nb29kcycsXG4gICAgdGVybTogJ1B1YmxpYyBHb29kcycsXG4gICAgY2F0ZWdvcnk6ICdNYWNyb2Vjb25vbWljcycsXG4gICAgcGxhaW5FbmdsaXNoOiAnUHVibGljIGdvb2RzIGFyZSBzaGFyZWQgcmVzb3VyY2VzXHUyMDE0bGlrZSBwYXJrcywgc2lkZXdhbGtzLCBjbGVhbiBhaXIsIGFuZCBwdWJsaWMgdHJhbnNpdFx1MjAxNHRoYXQgZXZlcnlvbmUgaW4gYSBjb21tdW5pdHkgY2FuIHVzZSBhbmQgYmVuZWZpdCBmcm9tIHRvZ2V0aGVyLicsXG4gICAgcmVhbFdvcmxkOiAnV2hlbiBhIGNpdHkgYnVpbGRzIHJlbGlhYmxlIGxpZ2h0IHJhaWwgYW5kIHNoYWR5IHBhcmtzLCBjb21tdXRpbmcgZ2V0cyBjaGVhcGVyLCBsb2NhbCBzaG9wcyBnZXQgbW9yZSB2aXNpdG9ycywgYW5kIG5laWdoYm9yaG9vZHMgc3RheSBoZWFsdGhpZXIuJyxcbiAgICBpbkdhbWU6ICdGdW5kaW5nIEdyZWVuIFRyYW5zaXQgJiBQdWJsaWMgUGFya3MgbGlmdHMgYm90aCBQcm9zcGVyaXR5IGFuZCBFcXVpdHkgZXZlcnkgeWVhciB3aGlsZSBpbGx1bWluYXRpbmcgdGhlIFRyYW5zaXQgSHViLicsXG4gIH0sXG4gIGZpc2NhbF9tdWx0aXBsaWVyOiB7XG4gICAgaWQ6ICdmaXNjYWxfbXVsdGlwbGllcicsXG4gICAgdGVybTogJ0Zpc2NhbCBNdWx0aXBsaWVyICYgRmluYW5jaWFsIExpdGVyYWN5JyxcbiAgICBjYXRlZ29yeTogJ01hY3JvZWNvbm9taWNzJyxcbiAgICBwbGFpbkVuZ2xpc2g6ICdTbWFydCBwdWJsaWMgaW52ZXN0bWVudHMgY3JlYXRlIGEgcmlwcGxlIGVmZmVjdDogbW9uZXkgc3BlbnQgb24gc2Nob29scywgdHJhbnNpdCwgb3Igc21hbGwgYnVzaW5lc3NlcyBnZXRzIHNwZW50IGFnYWluIGF0IGxvY2FsIHN0b3JlcywgZ3Jvd2luZyB0aGUgd2hvbGUgY2l0eSBlY29ub215LicsXG4gICAgcmVhbFdvcmxkOiAnVGVhY2hpbmcgSy0xMiBmaW5hbmNpYWwgbGl0ZXJhY3kgaGVscHMgZmFtaWxpZXMgYnVkZ2V0LCBhdm9pZCBzY2FtcywgYW5kIHNhdmUgZm9yIHRoZSBmdXR1cmUsIG1ha2luZyB0aGUgd2hvbGUgY29tbXVuaXR5IG1vcmUgcmVzaWxpZW50LicsXG4gICAgaW5HYW1lOiAnSy0xMiBGaW5hbmNpYWwgTGl0ZXJhY3kgQ3VycmljdWxhIHN0ZWFkaWVzIFByb3NwZXJpdHkgYW5kIGN1c2hpb25zIHlvdXIgY2l0eSBkdXJpbmcgZWNvbm9taWMgZG93bnR1cm5zLicsXG4gIH0sXG4gIGNvdW50ZXJfY3ljbGljYWw6IHtcbiAgICBpZDogJ2NvdW50ZXJfY3ljbGljYWwnLFxuICAgIHRlcm06ICdDb3VudGVyLUN5Y2xpY2FsIFJlbGllZicsXG4gICAgY2F0ZWdvcnk6ICdNYWNyb2Vjb25vbWljcycsXG4gICAgcGxhaW5FbmdsaXNoOiAnU2F2aW5nIGEgcmFpbnktZGF5IHJlc2VydmUgZHVyaW5nIGJvb20geWVhcnMgc28gdGhlIGNpdHkgY2FuIHN0ZXAgaW4gd2l0aCB0YXJnZXRlZCByZWxpZWYgd2hlbiBhIG1hcmtldCBzbHVtcCBoaXRzLicsXG4gICAgcmVhbFdvcmxkOiAnRHVyaW5nIHJlY2Vzc2lvbnMsIHRhcmdldGVkIGpvYiB0cmFpbmluZyBhbmQgc21hbGwtYnVzaW5lc3MgZ3JhbnRzIGhlbHAgY29tbXVuaXRpZXMgYm91bmNlIGJhY2sgZmFzdGVyIHRoYW4gY3V0dGluZyBlc3NlbnRpYWwgc2VydmljZXMuJyxcbiAgICBpbkdhbWU6ICdVc2UgVGFyZ2V0ZWQgUmVsaWVmICYgSm9icyBCb29zdCB0byBsaWZ0IFByb3NwZXJpdHkgYW5kIEVxdWl0eSByaWdodCB3aGVuIGEgZG93bnR1cm4gc3RyaWtlcy4nLFxuICB9LFxuICBtZWRpYV9saXRlcmFjeToge1xuICAgIGlkOiAnbWVkaWFfbGl0ZXJhY3knLFxuICAgIHRlcm06ICdNZWRpYSBMaXRlcmFjeScsXG4gICAgY2F0ZWdvcnk6ICdDaXZpYyBEaWFsb2d1ZScsXG4gICAgcGxhaW5FbmdsaXNoOiAnVGhlIHNraWxsIG9mIGNoZWNraW5nIHNvdXJjZXMsIHNwb3R0aW5nIG1pc2xlYWRpbmcgaGVhZGxpbmVzLCBhbmQgc2VwYXJhdGluZyB2ZXJpZmllZCBmYWN0cyBmcm9tIHJ1bW9ycyBiZWZvcmUgc2hhcmluZyBpbmZvcm1hdGlvbi4nLFxuICAgIHJlYWxXb3JsZDogJ1NjaG9vbHMsIGxpYnJhcmllcywgYW5kIGNvbW11bml0eSB3b3Jrc2hvcHMgdGVhY2ggc3R1ZGVudHMgYW5kIGFkdWx0cyBob3cgdG8gdmVyaWZ5IG5ld3Mgc28gbmVpZ2hib3JzIGNhbiBzb2x2ZSBwcm9ibGVtcyBiYXNlZCBvbiBzaGFyZWQgZmFjdHMuJyxcbiAgICBpbkdhbWU6ICdNZWRpYSBMaXRlcmFjeSBMYWJzIHByb3RlY3QgUHVibGljIFRydXN0IGFuZCByZWR1Y2UgdGhlIGltcGFjdCBvZiBNaXNpbmZvcm1hdGlvbiBXYXZlcy4nLFxuICB9LFxuICBjaXZpY190cnVzdDoge1xuICAgIGlkOiAnY2l2aWNfdHJ1c3QnLFxuICAgIHRlcm06ICdIaWdoLVRydXN0IENpdmljIERpYWxvZ3VlJyxcbiAgICBjYXRlZ29yeTogJ0NpdmljIERpYWxvZ3VlJyxcbiAgICBwbGFpbkVuZ2xpc2g6ICdXaGVuIG5laWdoYm9ycyBhbmQgY2l0eSBsZWFkZXJzIGxpc3RlbiByZXNwZWN0ZnVsbHkgYW5kIGV4cGxhaW4gZGVjaXNpb25zIG9wZW5seSwgcGVvcGxlIHRydXN0IGVhY2ggb3RoZXIgZW5vdWdoIHRvIHRhY2tsZSBiaWcgY2hhbGxlbmdlcyB0b2dldGhlci4nLFxuICAgIHJlYWxXb3JsZDogJ09wZW4gdG93biBoYWxscyBsZXQgcmVzaWRlbnRzIGFzayBxdWVzdGlvbnMgZGlyZWN0bHkgYW5kIHNlZSBob3cgdGhlaXIgZmVlZGJhY2sgc2hhcGVzIHJlYWwgbmVpZ2hib3Job29kIGltcHJvdmVtZW50cy4nLFxuICAgIGluR2FtZTogJ0tlZXAgUHVibGljIFRydXN0IGhlYWx0aHkhIElmIFRydXN0IGZhbGxzIHRvIDAsIHJlc2lkZW50cyBsb3NlIGNvbmZpZGVuY2UgYW5kIHlvdXIgY2l2aWMgdGVybSBlbmRzIGVhcmx5LicsXG4gIH0sXG4gIG9wZW5fYWNjZXNzOiB7XG4gICAgaWQ6ICdvcGVuX2FjY2VzcycsXG4gICAgdGVybTogJ09wZW4gUmVzZWFyY2ggJiBGcmVlIEtub3dsZWRnZScsXG4gICAgY2F0ZWdvcnk6ICdPcGVuIFJlc2VhcmNoJyxcbiAgICBwbGFpbkVuZ2xpc2g6ICdNYWtpbmcgYm9va3MsIHNjaWVudGlmaWMgZGF0YSwgYW5kIGhpc3RvcmljYWwgYXJjaGl2ZXMgZnJlZWx5IGF2YWlsYWJsZSBhdCBwdWJsaWMgbGlicmFyaWVzIHNvIGFueSBzdHVkZW50LCB0ZWFjaGVyLCBvciBpbnZlbnRvciBjYW4gbGVhcm4gYW5kIGJ1aWxkIG5ldyBpZGVhcy4nLFxuICAgIHJlYWxXb3JsZDogJ09wZW4gcmVzZWFyY2ggbGlicmFyaWVzIGxldCBzdHVkZW50cyBmcm9tIGV2ZXJ5IHppcCBjb2RlIGFjY2VzcyB0aGUgc2FtZSBkaXNjb3ZlcmllcyBhcyB0b3AgdW5pdmVyc2l0aWVzLicsXG4gICAgaW5HYW1lOiAnT3BlbiBSZXNlYXJjaCBMaWJyYXJpZXMgYm9vc3QgSW5ub3ZhdGlvbiBhbmQgRXF1aXR5LCBsaWdodGluZyB1cCB0aGUgR3JhbmQgTGlicmFyeSAmIE9ic2VydmF0b3J5LicsXG4gIH0sXG4gIGdyZWVuX3RyYW5zaXRpb246IHtcbiAgICBpZDogJ2dyZWVuX3RyYW5zaXRpb24nLFxuICAgIHRlcm06ICdDbGVhbiBFbmVyZ3kgVHJhbnNpdGlvbicsXG4gICAgY2F0ZWdvcnk6ICdPcGVuIFJlc2VhcmNoJyxcbiAgICBwbGFpbkVuZ2xpc2g6ICdVcGdyYWRpbmcgY2l0eSBwb3dlciwgdHJhbnNpdCwgYW5kIGJ1aWxkaW5ncyBmcm9tIHBvbGx1dGluZyBmdWVscyB0byByZW5ld2FibGUgc29sYXIsIHdpbmQsIGFuZCBlbmVyZ3ktZWZmaWNpZW50IGRlc2lnbi4nLFxuICAgIHJlYWxXb3JsZDogJ0NsZWFuIGVuZXJneSBjcmVhdGVzIHNraWxsZWQgbG9jYWwgam9icywgbG93ZXJzIHV0aWxpdHkgYmlsbHMgb3ZlciB0aW1lLCBhbmQga2VlcHMgY2l0eSBhaXIgY2xlYW4gZm9yIGZhbWlsaWVzLicsXG4gICAgaW5HYW1lOiAnQ2xlYW4gVGVjaCAmIEh1bWFuaXRpZXMgR3JhbnRzIGJvb3N0IGJvdGggSW5ub3ZhdGlvbiBhbmQgbG9uZy10ZXJtIFByb3NwZXJpdHkuJyxcbiAgfSxcbiAgcGFydGljaXBhdG9yeV9idWRnZXRpbmc6IHtcbiAgICBpZDogJ3BhcnRpY2lwYXRvcnlfYnVkZ2V0aW5nJyxcbiAgICB0ZXJtOiAnUGFydGljaXBhdG9yeSBCdWRnZXRpbmcnLFxuICAgIGNhdGVnb3J5OiAnSW5jbHVzaXZlIERlbW9jcmFjeScsXG4gICAgcGxhaW5FbmdsaXNoOiAnQSBkZW1vY3JhdGljIHByb2Nlc3Mgd2hlcmUgZXZlcnlkYXkgcmVzaWRlbnRzXHUyMDE0aW5jbHVkaW5nIHlvdXRoXHUyMDE0cHJvcG9zZSBhbmQgdm90ZSBkaXJlY3RseSBvbiBob3cgdG8gc3BlbmQgYSBzbGljZSBvZiB0aGUgY2l0eSBidWRnZXQuJyxcbiAgICByZWFsV29ybGQ6ICdIdW5kcmVkcyBvZiByZWFsIGNpdGllcyB1c2UgcGFydGljaXBhdG9yeSBidWRnZXRpbmcgdG8gZnVuZCBuZWlnaGJvcmhvb2QgcGxheWdyb3VuZHMsIGNyb3Nzd2FsayBzYWZldHksIGFuZCBsaWJyYXJ5IG1ha2VyLXNwYWNlcy4nLFxuICAgIGluR2FtZTogJ1BhcnRpY2lwYXRvcnkgQnVkZ2V0aW5nIENvdW5jaWxzIHN0cm9uZ2x5IGJvb3N0IGJvdGggRXF1aXR5IGFuZCBQdWJsaWMgVHJ1c3QuJyxcbiAgfSxcbiAgZXF1aXR5OiB7XG4gICAgaWQ6ICdlcXVpdHknLFxuICAgIHRlcm06ICdFcXVpdHkgJiBJbmNsdXNpdmUgSW5zdGl0dXRpb25zJyxcbiAgICBjYXRlZ29yeTogJ0luY2x1c2l2ZSBEZW1vY3JhY3knLFxuICAgIHBsYWluRW5nbGlzaDogJ0Rlc2lnbmluZyBjaXR5IHNlcnZpY2VzLCB2b3RpbmcgYWNjZXNzLCBhbmQgcHVibGljIHNwYWNlcyBzbyBldmVyeSByZXNpZGVudFx1MjAxNHJlZ2FyZGxlc3Mgb2YgYWdlLCBiYWNrZ3JvdW5kLCBvciBuZWlnaGJvcmhvb2RcdTIwMTRoYXMgYSBmYWlyIHZvaWNlIGFuZCBvcHBvcnR1bml0eS4nLFxuICAgIHJlYWxXb3JsZDogJ0FjY2Vzc2libGUgcmFtcHMsIG11bHRpbGluZ3VhbCBiYWxsb3RzLCBhbmQgbmVpZ2hib3Job29kIGNvdW5jaWxzIGVuc3VyZSBkZWNpc2lvbnMgcmVmbGVjdCB0aGUgd2hvbGUgY2l0eSwgbm90IGp1c3QgYSBmZXcgdm9pY2VzLicsXG4gICAgaW5HYW1lOiAnSGlnaCBFcXVpdHkgdW5sb2NrcyBGb3VyLVBpbGxhciBTeW5lcmd5IGJvbnVzZXMgYW5kIGlsbHVtaW5hdGVzIHRoZSBEZW1vY3JhdGljIEFzc2VtYmx5IEhhbGwuJyxcbiAgfSxcbiAgcHJvc3Blcml0eToge1xuICAgIGlkOiAncHJvc3Blcml0eScsXG4gICAgdGVybTogJ1NoYXJlZCBQcm9zcGVyaXR5JyxcbiAgICBjYXRlZ29yeTogJ01hY3JvZWNvbm9taWNzJyxcbiAgICBwbGFpbkVuZ2xpc2g6ICdBIHN0cm9uZyBsb2NhbCBlY29ub215IHdoZXJlIGJ1c2luZXNzZXMgdGhyaXZlLCBqb2JzIGFyZSBwbGVudGlmdWwsIGFuZCBmYW1pbGllcyBjYW4gYWZmb3JkIGhvdXNpbmcsIGZvb2QsIGFuZCBlZHVjYXRpb24uJyxcbiAgICByZWFsV29ybGQ6ICdQcm9zcGVyaXR5IGlzIG1lYXN1cmVkIG5vdCBqdXN0IGJ5IHRvdGFsIGRvbGxhcnMsIGJ1dCBieSBob3cgcmVsaWFibHkgYSBjaXR5IHN1cHBvcnRzIGV2ZXJ5ZGF5IHdlbGwtYmVpbmcuJyxcbiAgICBpbkdhbWU6ICdIaWdoZXIgUHJvc3Blcml0eSBpbmNyZWFzZXMgeW91ciBhbm51YWwgdGF4IHJldmVudWUgc28geW91IGNhbiBpbnZlc3QgYWNyb3NzIGFsbCBmb3VyIHBpbGxhcnMuJyxcbiAgfSxcbiAgY2l2aWNfc3luZXJneToge1xuICAgIGlkOiAnY2l2aWNfc3luZXJneScsXG4gICAgdGVybTogJ0ZvdXItUGlsbGFyIENpdmljIFN5bmVyZ3knLFxuICAgIGNhdGVnb3J5OiAnU3lzdGVtcyBUaGlua2luZycsXG4gICAgcGxhaW5FbmdsaXNoOiAnQ2l0aWVzIHdvcmsgYmVzdCBhcyBjb25uZWN0ZWQgc3lzdGVtczogYSBzdHJvbmcgZWNvbm9teSBmdW5kcyBsaWJyYXJpZXMsIGxpYnJhcmllcyBmdWVsIGlubm92YXRpb24sIG1lZGlhIGxpdGVyYWN5IGJ1aWxkcyB0cnVzdCwgYW5kIGluY2x1c2l2ZSBkZW1vY3JhY3kga2VlcHMgZ3Jvd3RoIGZhaXIuJyxcbiAgICByZWFsV29ybGQ6ICdIaXN0b3J5IHNob3dzIHRoYXQgdGhyaXZpbmcgY2l0aWVzIGJhbGFuY2UgZWNvbm9taWMgaGVhbHRoLCBvcGVuIGlucXVpcnksIHRydXRoZnVsIGRpYWxvZ3VlLCBhbmQgZmFpciByZXByZXNlbnRhdGlvbiB0b2dldGhlci4nLFxuICAgIGluR2FtZTogJ0tlZXAgYWxsIGZvdXIgcGlsbGFyIHNjb3JlcyBjbG9zZSBhbmQgYWJvdmUgNjUgdG8gdW5sb2NrIEhhcm1vbmlvdXMgYW5kIEdvbGRlbiBBZ2UgYm9udXMgZ3Jvd3RoIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ0lWSUNfRVZFTlRTOiBDaXZpY0V2ZW50RGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ21hcmtldF9zbHVtcCcsXG4gICAgeWVhcjogNCxcbiAgICB0aXRsZTogJ1JlZ2lvbmFsIEVjb25vbWljIERvd250dXJuJyxcbiAgICBjYXRlZ29yeTogJ01hY3JvZWNvbm9taWNzIEV2ZW50JyxcbiAgICBkZXNjcmlwdGlvbjogJ0EgcmVnaW9uYWwgbWFya2V0IHNsdW1wIGhhcyBzbG93ZWQgbG9jYWwgc2hvcHMgYW5kIHJlZHVjZWQgY2l0eSB0YXggcmV2ZW51ZS4gRmFtaWxpZXMgYXJlIHdvcnJpZWQgYWJvdXQgaG91c2Vob2xkIGJ1ZGdldHMgYW5kIGpvYiBzZWN1cml0eS4nLFxuICAgIGNvbmNlcHRJZDogJ2NvdW50ZXJfY3ljbGljYWwnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyZWxpZWZfYW5kX2xpdGVyYWN5JyxcbiAgICAgICAgdGl0bGU6ICdUYXJnZXRlZCBSZWxpZWYgKyBGaW5hbmNpYWwgTGl0ZXJhY3knLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1VzZSB0cmVhc3VyeSByZXNlcnZlcyBmb3Igc21hbGwtYnVzaW5lc3MgZ3JhbnRzIGFuZCBsYXVuY2ggZmFtaWx5IGJ1ZGdldGluZyB3b3Jrc2hvcHMgaW4gc2Nob29scy4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJ1RyZWFzdXJ5IC0kMTZNIHwgUHJvc3Blcml0eSArNyB8IFRydXN0ICs0IHwgRXF1aXR5ICs0JyxcbiAgICAgICAgY29uY2VwdElkOiAnZmlzY2FsX211bHRpcGxpZXInLFxuICAgICAgICBlZmZlY3RzOiB7IHRyZWFzdXJ5OiAtMTYsIHByb3NwZXJpdHk6IDcsIHRydXN0OiA0LCBlcXVpdHk6IDQgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndGFyZ2V0ZWRfY3V0cycsXG4gICAgICAgIHRpdGxlOiAnVGFyZ2V0ZWQgQWRtaW5pc3RyYXRpdmUgQ3V0cycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnVHJpbSBub24tZXNzZW50aWFsIG92ZXJoZWFkIHdoaWxlIHByb3RlY3RpbmcgY29yZSBzY2hvb2xzIGFuZCBwYXJrcyB0byBrZWVwIHRoZSBidWRnZXQgc3RlYWR5LicsXG4gICAgICAgIGVmZmVjdHNTdW1tYXJ5OiAnVHJlYXN1cnkgKyQxMk0gfCBQcm9zcGVyaXR5IC0zIHwgVHJ1c3QgLTInLFxuICAgICAgICBjb25jZXB0SWQ6ICdiYWxhbmNlZF9idWRnZXQnLFxuICAgICAgICBlZmZlY3RzOiB7IHRyZWFzdXJ5OiAxMiwgcHJvc3Blcml0eTogLTMsIHRydXN0OiAtMiB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwdWJsaWNfZm9ydW1fYnVkZ2V0JyxcbiAgICAgICAgdGl0bGU6ICdDby1EZXNpZ24gUmVjb3ZlcnkgYXQgUHVibGljIFdvcmtzaG9wcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSW52aXRlIHJlc2lkZW50cyBhbmQgbG9jYWwgbWVyY2hhbnRzIHRvIHByaW9yaXRpemUgZW1lcmdlbmN5IHNwZW5kaW5nIHRvZ2V0aGVyLicsXG4gICAgICAgIGVmZmVjdHNTdW1tYXJ5OiAnVHJlYXN1cnkgLSQ4TSB8IFByb3NwZXJpdHkgKzMgfCBUcnVzdCArNiB8IEVxdWl0eSArMycsXG4gICAgICAgIGNvbmNlcHRJZDogJ3BhcnRpY2lwYXRvcnlfYnVkZ2V0aW5nJyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogLTgsIHByb3NwZXJpdHk6IDMsIHRydXN0OiA2LCBlcXVpdHk6IDMgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWlzaW5mb193YXZlJyxcbiAgICB5ZWFyOiA4LFxuICAgIHRpdGxlOiAnVmlyYWwgTWlzaW5mb3JtYXRpb24gV2F2ZScsXG4gICAgY2F0ZWdvcnk6ICdDaXZpYyBEaWFsb2d1ZSBFdmVudCcsXG4gICAgZGVzY3JpcHRpb246ICdDb25mdXNpbmcgcnVtb3JzIGFib3V0IHRoZSBjaXR5IHRyYW5zaXQgYnVkZ2V0IGFyZSBzcHJlYWRpbmcgZmFzdCBvbmxpbmUsIHNwYXJraW5nIGhlYXRlZCBhcmd1bWVudHMgYXQgbmVpZ2hib3Job29kIG1lZXRpbmdzLicsXG4gICAgY29uY2VwdElkOiAnbWVkaWFfbGl0ZXJhY3knLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYWN0X3dvcmtzaG9wcycsXG4gICAgICAgIHRpdGxlOiAnTGF1bmNoIENvbW11bml0eSBGYWN0LUNoZWNrIFdvcmtzaG9wcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnUGFydG5lciB3aXRoIGxpYnJhcmlhbnMgYW5kIGxvY2FsIHRlYWNoZXJzIHRvIGhvc3QgZnJpZW5kbHkgbWVkaWEtbGl0ZXJhY3kgc2Vzc2lvbnMgYW5kIHB1Ymxpc2ggYW4gb3BlbiBidWRnZXQgZXhwbG9yZXIuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSAtJDEwTSB8IFRydXN0ICs5IHwgSW5ub3ZhdGlvbiArMycsXG4gICAgICAgIGNvbmNlcHRJZDogJ21lZGlhX2xpdGVyYWN5JyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogLTEwLCB0cnVzdDogOSwgaW5ub3ZhdGlvbjogMyB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcGVuX3Rvd25oYWxsJyxcbiAgICAgICAgdGl0bGU6ICdIb3N0IExpdmUgUSZBIFRvd24gSGFsbCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQW5zd2VyIGV2ZXJ5IHJlc2lkZW50IHF1ZXN0aW9uIHRyYW5zcGFyZW50bHkgb24gbG9jYWwgY29tbXVuaXR5IHJhZGlvIGFuZCB0b3duIGhhbGwgc3RyZWFtcy4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJ1RyZWFzdXJ5IC0kNE0gfCBUcnVzdCArNiB8IEVxdWl0eSArMycsXG4gICAgICAgIGNvbmNlcHRJZDogJ2NpdmljX3RydXN0JyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogLTQsIHRydXN0OiA2LCBlcXVpdHk6IDMgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaWdub3JlX3J1bW9ycycsXG4gICAgICAgIHRpdGxlOiAnV2FpdCBJdCBPdXQgJiBTYXZlIEZ1bmRzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdBdm9pZCBzcGVuZGluZyBleHRyYSBmdW5kcyBhbmQgaG9wZSB0aGUgb25saW5lIHJ1bW9ycyBmYWRlIG9uIHRoZWlyIG93bi4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJ1RyZWFzdXJ5ICskNE0gfCBUcnVzdCAtNyB8IEVxdWl0eSAtMycsXG4gICAgICAgIGVmZmVjdHM6IHsgdHJlYXN1cnk6IDQsIHRydXN0OiAtNywgZXF1aXR5OiAtMyB9LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbGVhbl9lbmVyZ3lfc2hpZnQnLFxuICAgIHllYXI6IDEyLFxuICAgIHRpdGxlOiAnQ2xlYW4gRW5lcmd5IFRyYW5zaXRpb24gT3Bwb3J0dW5pdHknLFxuICAgIGNhdGVnb3J5OiAnT3BlbiBSZXNlYXJjaCBFdmVudCcsXG4gICAgZGVzY3JpcHRpb246ICdFbmdpbmVlcnMgZnJvbSB0aGUgT3BlbiBSZXNlYXJjaCBMaWJyYXJ5IGRlc2lnbmVkIGEgc29sYXIgbWljcm9ncmlkIGFuZCB3aW5kLXBvd2VyIHBsYW4gdGhhdCBjYW4gY3V0IGVuZXJneSBiaWxscyBhbmQgY2xlYW4gdGhlIGNpdHkgYWlyLicsXG4gICAgY29uY2VwdElkOiAnZ3JlZW5fdHJhbnNpdGlvbicsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Z1bGxfZ3JlZW5fZ3JpZCcsXG4gICAgICAgIHRpdGxlOiAnQnVpbGQgQ29tbXVuaXR5IFNvbGFyICYgV2luZCBHcmlkJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdJbnZlc3QgdXBmcm9udCBpbiBzb2xhciByb29mdG9wcyBhbmQgY2xlYW4tdGVjaCBhcHByZW50aWNlc2hpcHMgZm9yIGhpZ2ggc2Nob29sZXJzLicsXG4gICAgICAgIGVmZmVjdHNTdW1tYXJ5OiAnVHJlYXN1cnkgLSQxOE0gfCBJbm5vdmF0aW9uICs5IHwgUHJvc3Blcml0eSArNSB8IEVxdWl0eSArMycsXG4gICAgICAgIGNvbmNlcHRJZDogJ2dyZWVuX3RyYW5zaXRpb24nLFxuICAgICAgICBlZmZlY3RzOiB7IHRyZWFzdXJ5OiAtMTgsIGlubm92YXRpb246IDksIHByb3NwZXJpdHk6IDUsIGVxdWl0eTogMyB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaGFzZWRfcGlsb3QnLFxuICAgICAgICB0aXRsZTogJ1N0YXJ0IHdpdGggU2Nob29scyAmIExpYnJhcmllcyBQaWxvdCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnVGVzdCBzb2xhciBjYW5vcGllcyBvbiBwdWJsaWMgbGlicmFyaWVzIGZpcnN0IHRvIHByb3ZlIHNhdmluZ3MgYmVmb3JlIGV4cGFuZGluZy4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJ1RyZWFzdXJ5IC0kOE0gfCBJbm5vdmF0aW9uICs1IHwgUHJvc3Blcml0eSArMicsXG4gICAgICAgIGVmZmVjdHM6IHsgdHJlYXN1cnk6IC04LCBpbm5vdmF0aW9uOiA1LCBwcm9zcGVyaXR5OiAyIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3ByaXZhdGVfYmlkJyxcbiAgICAgICAgdGl0bGU6ICdMaWNlbnNlIERlc2lnbiBmb3IgUmV2ZW51ZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU2hhcmUgdGhlIGJsdWVwcmludCB3aXRoIHJlZ2lvbmFsIHV0aWxpdGllcyBmb3IgYSBsaWNlbnNpbmcgZmVlIHRvIGJvbHN0ZXIgdGhlIHRyZWFzdXJ5LicsXG4gICAgICAgIGVmZmVjdHNTdW1tYXJ5OiAnVHJlYXN1cnkgKyQxNk0gfCBJbm5vdmF0aW9uICszIHwgRXF1aXR5IC0yJyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogMTYsIGlubm92YXRpb246IDMsIGVxdWl0eTogLTIgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaG91c2luZ190cmFuc2l0X2NydW5jaCcsXG4gICAgeWVhcjogMTYsXG4gICAgdGl0bGU6ICdHcm93aW5nIENpdHkgVHJhbnNpdCAmIEhvdXNpbmcgQ3J1bmNoJyxcbiAgICBjYXRlZ29yeTogJ01ldHJvcG9saXMgR3Jvd3RoIEV2ZW50JyxcbiAgICBkZXNjcmlwdGlvbjogJ0tub3dsZWRnZSBDaXR5IGlzIGF0dHJhY3RpbmcgbmV3IGZhbWlsaWVzISBMb25nZXIgY29tbXV0ZXMgYW5kIHJpc2luZyByZW50cyBtZWFuIG5laWdoYm9yaG9vZHMgbmVlZCBzbWFydGVyIHRyYW5zaXQgYW5kIHdhbGthYmxlIGhvdXNpbmcuJyxcbiAgICBjb25jZXB0SWQ6ICdwdWJsaWNfZ29vZHMnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0cmFuc2l0X29yaWVudGVkJyxcbiAgICAgICAgdGl0bGU6ICdFeHBhbmQgTGlnaHQgUmFpbCAmIE1peGVkLUluY29tZSBIb3VzaW5nJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdCdWlsZCB3YWxrYWJsZSBhcGFydG1lbnRzIG5lYXIgbW9ub3JhaWwgc3RhdGlvbnMgd2l0aCBjb21tdW5pdHkgZ3JlZW4gc3BhY2VzLicsXG4gICAgICAgIGVmZmVjdHNTdW1tYXJ5OiAnVHJlYXN1cnkgLSQxNk0gfCBQcm9zcGVyaXR5ICs2IHwgRXF1aXR5ICs3IHwgVHJ1c3QgKzMnLFxuICAgICAgICBjb25jZXB0SWQ6ICdwdWJsaWNfZ29vZHMnLFxuICAgICAgICBlZmZlY3RzOiB7IHRyZWFzdXJ5OiAtMTYsIHByb3NwZXJpdHk6IDYsIGVxdWl0eTogNywgdHJ1c3Q6IDMgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYnVzX2xhbmVzJyxcbiAgICAgICAgdGl0bGU6ICdSYXBpZCBFbGVjdHJpYyBCdXMgQ29ycmlkb3JzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdBIG5pbWJsZSwgYnVkZ2V0LWZyaWVuZGx5IHVwZ3JhZGUgdGhhdCBzcGVlZHMgdXAgY29tbXV0ZXMgYWNyb3NzIGFsbCBkaXN0cmljdHMuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSAtJDdNIHwgUHJvc3Blcml0eSArMyB8IEVxdWl0eSArNCcsXG4gICAgICAgIGVmZmVjdHM6IHsgdHJlYXN1cnk6IC03LCBwcm9zcGVyaXR5OiAzLCBlcXVpdHk6IDQgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZGV2ZWxvcGVyX2ZlZXMnLFxuICAgICAgICB0aXRsZTogJ0NvbGxlY3QgQ29tbWVyY2lhbCBJbXBhY3QgRmVlcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnUmFpc2UgY2l0eSBmdW5kcyBmcm9tIG5ldyBjb21tZXJjaWFsIHRvd2VycywgdGhvdWdoIGNvbW11dGVzIHN0YXkgY3Jvd2RlZCBmb3Igbm93LicsXG4gICAgICAgIGVmZmVjdHNTdW1tYXJ5OiAnVHJlYXN1cnkgKyQxNU0gfCBQcm9zcGVyaXR5ICsyIHwgRXF1aXR5IC00IHwgVHJ1c3QgLTInLFxuICAgICAgICBlZmZlY3RzOiB7IHRyZWFzdXJ5OiAxNSwgcHJvc3Blcml0eTogMiwgZXF1aXR5OiAtNCwgdHJ1c3Q6IC0yIH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3lvdXRoX2NpdmljX3N1cmdlJyxcbiAgICB5ZWFyOiAyMCxcbiAgICB0aXRsZTogJ1lvdXRoIENpdmljIEVuZ2FnZW1lbnQgU3VyZ2UnLFxuICAgIGNhdGVnb3J5OiAnSW5jbHVzaXZlIERlbW9jcmFjeSBFdmVudCcsXG4gICAgZGVzY3JpcHRpb246ICdNaWRkbGUgYW5kIGhpZ2ggc2Nob29sIHN0dWRlbnRzIGFjcm9zcyBLbm93bGVkZ2UgQ2l0eSBoYXZlIG9yZ2FuaXplZCBhIFlvdXRoIENpdmljIENvdW5jaWwgcHJvcG9zaW5nIHdlZWtlbmQgbWFrZXItc3BhY2VzIGFuZCB1cmJhbiBnYXJkZW5zLicsXG4gICAgY29uY2VwdElkOiAncGFydGljaXBhdG9yeV9idWRnZXRpbmcnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd5b3V0aF9zZWF0JyxcbiAgICAgICAgdGl0bGU6ICdGdW5kIFlvdXRoIFBhcnRpY2lwYXRvcnkgQnVkZ2V0JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdHaXZlIHN0dWRlbnQgZGVsZWdhdGVzIGEgZGVkaWNhdGVkIGNpdmljIGdyYW50IHRvIGJ1aWxkIG5laWdoYm9yaG9vZCBnYXJkZW5zIGFuZCBjb2RpbmcgY2x1YnMuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSAtJDEwTSB8IEVxdWl0eSArOCB8IFRydXN0ICs2IHwgSW5ub3ZhdGlvbiArNCcsXG4gICAgICAgIGNvbmNlcHRJZDogJ3BhcnRpY2lwYXRvcnlfYnVkZ2V0aW5nJyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogLTEwLCBlcXVpdHk6IDgsIHRydXN0OiA2LCBpbm5vdmF0aW9uOiA0IH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Fkdmlzb3J5X2JvYXJkJyxcbiAgICAgICAgdGl0bGU6ICdDcmVhdGUgQ2l2aWMgTWVudG9yc2hpcCBQcm9ncmFtJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdQYWlyIHN0dWRlbnRzIHdpdGggY2l0eSBwbGFubmVycyBhbmQgbGlicmFyaWFucyBmb3IgZnJlZSBoYW5kcy1vbiB3b3Jrc2hvcHMuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSAtJDNNIHwgRXF1aXR5ICs0IHwgVHJ1c3QgKzQgfCBJbm5vdmF0aW9uICsyJyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogLTMsIGVxdWl0eTogNCwgdHJ1c3Q6IDQsIGlubm92YXRpb246IDIgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3ltYm9saWNfZGF5JyxcbiAgICAgICAgdGl0bGU6ICdIb3N0IE9uZS1EYXkgU3R1ZGVudCBSZWNvZ25pdGlvbicsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQ2VsZWJyYXRlIHN0dWRlbnQgbGVhZGVycyBhdCBDaXR5IEhhbGwgd2l0aG91dCBjaGFuZ2luZyB0aGUgYW5udWFsIGJ1ZGdldC4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJ1RydXN0ICsxIHwgRXF1aXR5IC0yJyxcbiAgICAgICAgZWZmZWN0czogeyB0cnVzdDogMSwgZXF1aXR5OiAtMiB9LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXBwbHlfc3F1ZWV6ZScsXG4gICAgeWVhcjogMjQsXG4gICAgdGl0bGU6ICdHbG9iYWwgU3VwcGx5IENoYWluICYgVGVjaCBTaGlmdCcsXG4gICAgY2F0ZWdvcnk6ICdNYWNyb2Vjb25vbWljcyAmIFJlc2VhcmNoIEV2ZW50JyxcbiAgICBkZXNjcmlwdGlvbjogJ0F1dG9tYXRlZCB0b29scyBhbmQgc2hpZnRpbmcgdHJhZGUgcm91dGVzIGFyZSBjaGFuZ2luZyBsb2NhbCBqb2JzLiBXb3JrZXJzIGFyZSBhc2tpbmcgaG93IHRvIHByZXBhcmUgZm9yIHRoZSBuZXh0IGRlY2FkZS4nLFxuICAgIGNvbmNlcHRJZDogJ29wZW5fYWNjZXNzJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGlmZWxvbmdfbGVhcm5pbmcnLFxuICAgICAgICB0aXRsZTogJ09wZW4tQWNjZXNzIFJldHJhaW5pbmcgJiBUcmFkZSBHcmFudHMnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1VzZSBwdWJsaWMgbGlicmFyaWVzIGFuZCBjb21tdW5pdHkgY29sbGVnZXMgdG8gb2ZmZXIgZnJlZSBza2lsbHMgY2VydGlmaWNhdGVzIGFuZCBmaW5hbmNpYWwgY29hY2hpbmcuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSAtJDE0TSB8IFByb3NwZXJpdHkgKzYgfCBJbm5vdmF0aW9uICs2IHwgRXF1aXR5ICs1JyxcbiAgICAgICAgY29uY2VwdElkOiAnb3Blbl9hY2Nlc3MnLFxuICAgICAgICBlZmZlY3RzOiB7IHRyZWFzdXJ5OiAtMTQsIHByb3NwZXJpdHk6IDYsIGlubm92YXRpb246IDYsIGVxdWl0eTogNSB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbm5vdmF0aW9uX2h1YicsXG4gICAgICAgIHRpdGxlOiAnQ28tT3AgU21hbGwgQnVzaW5lc3MgSW5jdWJhdG9yJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdIZWxwIGxvY2FsIG1ha2VycyBhbmQgbmVpZ2hib3Job29kIGNvb3BlcmF0aXZlcyBzaGFyZSBlcXVpcG1lbnQgYW5kIHN0YXkgY29tcGV0aXRpdmUuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSAtJDlNIHwgUHJvc3Blcml0eSArNSB8IElubm92YXRpb24gKzQnLFxuICAgICAgICBlZmZlY3RzOiB7IHRyZWFzdXJ5OiAtOSwgcHJvc3Blcml0eTogNSwgaW5ub3ZhdGlvbjogNCB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlbWVyZ2VuY3lfcmVzZXJ2ZScsXG4gICAgICAgIHRpdGxlOiAnQnVpbGQgUmFpbnktRGF5IFJlc2VydmUnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0hvbGQgYmFjayBzcGVuZGluZyB0byBndWFyYW50ZWUgYSBzdXJwbHVzIGhlYWRpbmcgaW50byB0aGUgZmluYWwgeWVhcnMuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSArJDE0TSB8IFByb3NwZXJpdHkgLTIgfCBJbm5vdmF0aW9uIC0yJyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogMTQsIHByb3NwZXJpdHk6IC0yLCBpbm5vdmF0aW9uOiAtMiB9LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXBzdG9uZV9zdW1taXQnLFxuICAgIHllYXI6IDI4LFxuICAgIHRpdGxlOiAnV29ybGQgS25vd2xlZGdlIENpdGllcyBTdW1taXQnLFxuICAgIGNhdGVnb3J5OiAnQ2VsZWJyYXRvcnkgQ2Fwc3RvbmUgRXZlbnQnLFxuICAgIGRlc2NyaXB0aW9uOiAnRGVsZWdhdGlvbnMgZnJvbSBhcm91bmQgdGhlIGdsb2JlIHdhbnQgdG8gdmlzaXQgS25vd2xlZGdlIENpdHkgdG8gbGVhcm4gaG93IHlvdXIgZm91ciBjaXZpYyBwaWxsYXJzIHdvcmsgdG9nZXRoZXIhJyxcbiAgICBjb25jZXB0SWQ6ICdjaXZpY19zeW5lcmd5JyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3Blbl9mZXN0aXZhbCcsXG4gICAgICAgIHRpdGxlOiAnSG9zdCBPcGVuIENpdmljIEZlc3RpdmFsICYgUGxheWJvb2snLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1B1Ymxpc2ggS25vd2xlZGdlIENpdHlcdTIwMTlzIG9wZW4tc291cmNlIGNpdmljIGd1aWRlIGFuZCBjZWxlYnJhdGUgd2l0aCBldmVyeSBuZWlnaGJvcmhvb2QuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSAtJDEyTSB8IEFsbCBGb3VyIFBpbGxhcnMgKzUhJyxcbiAgICAgICAgY29uY2VwdElkOiAnY2l2aWNfc3luZXJneScsXG4gICAgICAgIGVmZmVjdHM6IHsgdHJlYXN1cnk6IC0xMiwgcHJvc3Blcml0eTogNSwgdHJ1c3Q6IDUsIGlubm92YXRpb246IDUsIGVxdWl0eTogNSB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzY2hvbGFyX2V4Y2hhbmdlJyxcbiAgICAgICAgdGl0bGU6ICdHbG9iYWwgU3R1ZGVudCAmIExpYnJhcmlhbiBFeGNoYW5nZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnRm9jdXMgdGhlIHN1bW1pdCBvbiBvcGVuIHJlc2VhcmNoIGFuZCBLLTEyIGNpdmljIGVkdWNhdGlvbiBwYXJ0bmVyc2hpcHMuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSAtJDZNIHwgSW5ub3ZhdGlvbiArNiB8IFRydXN0ICs0IHwgRXF1aXR5ICszJyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogLTYsIGlubm92YXRpb246IDYsIHRydXN0OiA0LCBlcXVpdHk6IDMgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndHJhZGVfc2hvd2Nhc2UnLFxuICAgICAgICB0aXRsZTogJ0dyZWVuIEVjb25vbXkgVHJhZGUgU2hvd2Nhc2UnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0hpZ2hsaWdodCBLbm93bGVkZ2UgQ2l0eVx1MjAxOXMgY2xlYW4tdGVjaCBjb21wYW5pZXMgdG8gYnJpbmcgaW4gc3Ryb25nIHJldmVudWUuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdUcmVhc3VyeSArJDE4TSB8IFByb3NwZXJpdHkgKzUgfCBJbm5vdmF0aW9uICszJyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogMTgsIHByb3NwZXJpdHk6IDUsIGlubm92YXRpb246IDMgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBNSUxFU1RPTkVTOiBNaWxlc3RvbmVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAneWVhcl81X2p1YmlsZWUnLFxuICAgIHllYXI6IDUsXG4gICAgdGl0bGU6ICdZZWFyIDUgQ2l2aWMgSnViaWxlZScsXG4gICAgbWVzc2FnZTogJ0tub3dsZWRnZSBDaXR5IGNlbGVicmF0ZXMgNSB5ZWFycyBvZiB0aG91Z2h0ZnVsIHBsYW5uaW5nIScsXG4gICAgbWluQXZnU2NvcmU6IDUyLFxuICB9LFxuICB7XG4gICAgaWQ6ICd5ZWFyXzEwX3RyYW5zaXQnLFxuICAgIHllYXI6IDEwLFxuICAgIHRpdGxlOiAnRGVjYWRlIG9mIENvbm5lY3RlZCBUcmFuc2l0JyxcbiAgICBtZXNzYWdlOiAnQSBkZWNhZGUgb2YgZ3Jvd3RoISBFbGVjdHJpYyB0cmFuc2l0IGFuZCBwdWJsaWMgc3BhY2VzIGFyZSB0aHJpdmluZy4nLFxuICAgIG1pbkF2Z1Njb3JlOiA1OCxcbiAgfSxcbiAge1xuICAgIGlkOiAneWVhcl8xNV9rbm93bGVkZ2UnLFxuICAgIHllYXI6IDE1LFxuICAgIHRpdGxlOiAnTWlkdGVybSBPcGVuIEtub3dsZWRnZSBBd2FyZCcsXG4gICAgbWVzc2FnZTogJ0hhbGZ3YXkgdG8gWWVhciAzMCEgS25vd2xlZGdlIENpdHkgaXMgcmVjb2duaXplZCBhcyBhIG1vZGVsIGxlYXJuaW5nIG1ldHJvcG9saXMuJyxcbiAgICBtaW5BdmdTY29yZTogNjQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3llYXJfMjBfdHJ1c3QnLFxuICAgIHllYXI6IDIwLFxuICAgIHRpdGxlOiAnMjAtWWVhciBIaWdoLVRydXN0IE1ldHJvcG9saXMnLFxuICAgIG1lc3NhZ2U6ICdUd28gZGVjYWRlcyBvZiBjaXZpYyBkaWFsb2d1ZSBhbmQgaW5jbHVzaXZlIGxlYWRlcnNoaXAgc2hpbmUgYWNyb3NzIHRoZSBza3lsaW5lIScsXG4gICAgbWluQXZnU2NvcmU6IDcwLFxuICB9LFxuICB7XG4gICAgaWQ6ICd5ZWFyXzI1X3JlbmV3YWJsZScsXG4gICAgeWVhcjogMjUsXG4gICAgdGl0bGU6ICdTaWx2ZXIgSnViaWxlZSBSZW5ld2FibGUgQ2l0eScsXG4gICAgbWVzc2FnZTogJ1llYXIgMjUhIE9ubHkgZml2ZSB5ZWFycyBsZWZ0IHRvIGNlbWVudCB5b3VyIGxlZ2VuZGFyeSBjaXZpYyBsZWdhY3kuJyxcbiAgICBtaW5BdmdTY29yZTogNzQsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcERlZiB7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHRleHQ6IHN0cmluZztcbiAgaGlnaGxpZ2h0UGlsbGFyPzogJ21hY3JvJyB8ICdkaWFsb2d1ZScgfCAncmVzZWFyY2gnIHwgJ2RlbW9jcmFjeSc7XG4gIHJlcXVpcmVQb2xpY3lUb2dnbGU/OiBib29sZWFuO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcERlZltdID0gW1xuICB7XG4gICAgdGl0bGU6ICdXZWxjb21lLCBDaGllZiBDaXZpYyBBcmNoaXRlY3QhJyxcbiAgICB0ZXh0OiAnWW91ciBnb2FsIGlzIHRvIGd1aWRlIEtub3dsZWRnZSBDaXR5IGFjcm9zcyAzMCB0aHJpdmluZyB5ZWFycy4gV2F0Y2ggdGhlIHRvcCBiYXI6IGtlZXAgUHJvc3Blcml0eSwgVHJ1c3QsIElubm92YXRpb24sIGFuZCBFcXVpdHkgZ3Jvd2luZyB3aGlsZSBrZWVwaW5nIHlvdXIgQ2l0eSBUcmVhc3VyeSBoZWFsdGh5IScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1BpbGxhciAxOiBNYWNyb2Vjb25vbWljcyAmIFB1YmxpYyBHb29kcycsXG4gICAgdGV4dDogJ1VzZSB0aGUgZ29sZGVuIHBhbmVsIHRvIGZ1bmQgR3JlZW4gVHJhbnNpdCwgUGFya3MsIGFuZCBLLTEyIEZpbmFuY2lhbCBMaXRlcmFjeS4gU3Ryb25nIFByb3NwZXJpdHkgZ3Jvd3MgeW91ciBhbm51YWwgdGF4IHJldmVudWUgc28geW91IGNhbiBmdW5kIHRoZSB3aG9sZSBjaXR5LicsXG4gICAgaGlnaGxpZ2h0UGlsbGFyOiAnbWFjcm8nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdQaWxsYXIgMjogQ2l2aWMgRGlhbG9ndWUgJiBNZWRpYSBMaXRlcmFjeScsXG4gICAgdGV4dDogJ1VzZSB0aGUgY29yYWwgcGFuZWwgdG8gcnVuIEZhY3QtQ2hlY2sgTGFicyBhbmQgT3BlbiBUb3duIEhhbGxzLiBIaWdoIFB1YmxpYyBUcnVzdCBoZWxwcyBuZWlnaGJvcmhvb2RzIHN0YXkgdW5pdGVkIHdoZW4gcnVtb3JzIG9yIGNyaXNlcyBhcHBlYXIuJyxcbiAgICBoaWdobGlnaHRQaWxsYXI6ICdkaWFsb2d1ZScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1BpbGxhciAzOiBPcGVuIFJlc2VhcmNoICYgSW5ub3ZhdGlvbicsXG4gICAgdGV4dDogJ1VzZSB0aGUgdGVhbCBwYW5lbCB0byBzdXBwb3J0IE9wZW4gUmVzZWFyY2ggTGlicmFyaWVzIGFuZCBDbGVhbiBUZWNoIEdyYW50cy4gSW5ub3ZhdGlvbiBwb3dlcnMgbmV3IHNvbHV0aW9ucyBhbmQgbGlnaHRzIHVwIHRoZSBPYnNlcnZhdG9yeSBza3lsaW5lIScsXG4gICAgaGlnaGxpZ2h0UGlsbGFyOiAncmVzZWFyY2gnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdQaWxsYXIgNDogRGVtb2NyYWN5ICYgWW91ciBGaXJzdCBQb2xpY3khJyxcbiAgICB0ZXh0OiAnVXNlIHRoZSBlbWVyYWxkIHBhbmVsIHRvIGVtcG93ZXIgUGFydGljaXBhdG9yeSBCdWRnZXRpbmcgYW5kIEFjY2Vzc2libGUgVm90aW5nLiBUcnkgY2xpY2tpbmcgYW55IFBvbGljeSBUb2dnbGUgb3IgQWN0aW9uIEJ1dHRvbiBub3dcdTIwMTRvciBjbGljayBcIlN0YXJ0IEdvdmVybmluZ1wiIHRvIGJlZ2luIScsXG4gICAgaGlnaGxpZ2h0UGlsbGFyOiAnZGVtb2NyYWN5JyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEFDVElPTlMsXG4gIENJVklDX0VWRU5UUyxcbiAgQ09OQ0VQVFMsXG4gIE1JTEVTVE9ORVMsXG4gIFBPTElDSUVTLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vZGF0YS9jaXZpY0RhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBDaXZpY0V2ZW50RGVmLFxuICBDaXZpY01ldHJpY3MsXG4gIE1ldHJpY0RlbHRhcyxcbiAgTWlsZXN0b25lRGVmLFxuICBQaWxsYXJJZCxcbiAgU2ltdWxhdGlvblN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNFQ09ORFNfUEVSX1lFQVJfMVggPSA2LjU7XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmZ1bmN0aW9uIHJvdW5kMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5yb3VuZCh2ICogMTApIC8gMTA7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltdWxhdGlvbkV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpID0+IHZvaWQ7XG4gIHllYXJBZHZhbmNlZDogKHllYXI6IG51bWJlciwgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSkgPT4gdm9pZDtcbiAgY29uY2VwdFVubG9ja2VkOiAoY29uY2VwdElkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIGV2ZW50VHJpZ2dlcmVkOiAoZXZlbnQ6IENpdmljRXZlbnREZWYpID0+IHZvaWQ7XG4gIG1pbGVzdG9uZUFjaGlldmVkOiAobWlsZXN0b25lOiBNaWxlc3RvbmVEZWYpID0+IHZvaWQ7XG4gIHBvbGljeVRvZ2dsZWQ6IChwb2xpY3lJZDogc3RyaW5nLCBlbmFibGVkOiBib29sZWFuLCBwaWxsYXI6IFBpbGxhcklkKSA9PiB2b2lkO1xuICBhY3Rpb25UcmlnZ2VyZWQ6IChhY3Rpb25JZDogc3RyaW5nLCBwaWxsYXI6IFBpbGxhcklkKSA9PiB2b2lkO1xuICBnYW1lRW5kZWQ6IChzdGF0ZTogU2ltdWxhdGlvblN0YXRlKSA9PiB2b2lkO1xuICBiYW5uZXJNZXNzYWdlOiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoaGlnaFNjb3JlID0gMCk6IFNpbXVsYXRpb25TdGF0ZSB7XG4gIGNvbnN0IHN0YXRlOiBTaW11bGF0aW9uU3RhdGUgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHllYXI6IDEsXG4gICAgbWF4WWVhcnM6IDMwLFxuICAgIHllYXJQcm9ncmVzczogMCxcbiAgICBzcGVlZDogMSxcbiAgICBtZXRyaWNzOiB7XG4gICAgICBwcm9zcGVyaXR5OiA1NixcbiAgICAgIHRydXN0OiA1NixcbiAgICAgIGlubm92YXRpb246IDUyLFxuICAgICAgZXF1aXR5OiA1NCxcbiAgICAgIHRyZWFzdXJ5OiAxMjAsXG4gICAgfSxcbiAgICBkZWx0YXM6IHtcbiAgICAgIHByb3NwZXJpdHk6IDAsXG4gICAgICB0cnVzdDogMCxcbiAgICAgIGlubm92YXRpb246IDAsXG4gICAgICBlcXVpdHk6IDAsXG4gICAgICB0cmVhc3VyeTogMCxcbiAgICB9LFxuICAgIGJ1ZGdldHM6IHtcbiAgICAgIG1hY3JvOiA1NSxcbiAgICAgIGRpYWxvZ3VlOiA1MCxcbiAgICAgIHJlc2VhcmNoOiA1MCxcbiAgICAgIGRlbW9jcmFjeTogNTAsXG4gICAgfSxcbiAgICBhY3RpdmVQb2xpY2llczoge1xuICAgICAgdHJhbnNpdF9wYXJrczogdHJ1ZSxcbiAgICAgIGZpbl9saXRlcmFjeTogZmFsc2UsXG4gICAgICBtZWRpYV93b3Jrc2hvcHM6IGZhbHNlLFxuICAgICAgdG93bl9oYWxsczogdHJ1ZSxcbiAgICAgIG9wZW5fbGlicmFyaWVzOiBmYWxzZSxcbiAgICAgIGdyZWVuX2dyYW50czogZmFsc2UsXG4gICAgICBwYXJ0X2J1ZGdldDogZmFsc2UsXG4gICAgICBhY2Nlc3NpYmxlX3ZvdGluZzogZmFsc2UsXG4gICAgfSxcbiAgICBhY3Rpb25Db29sZG93bnM6IHt9LFxuICAgIHVubG9ja2VkQ29uY2VwdHM6IFsnYmFsYW5jZWRfYnVkZ2V0JywgJ2NpdmljX3N5bmVyZ3knXSxcbiAgICB0cmlnZ2VyZWRFdmVudHM6IFtdLFxuICAgIGFjdGl2ZUV2ZW50SWQ6IG51bGwsXG4gICAgYWNoaWV2ZWRNaWxlc3RvbmVzOiBbXSxcbiAgICBzeW5lcmd5TGV2ZWw6ICdCYWxhbmNlZCcsXG4gICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgIGVuZFJlYXNvbjogbnVsbCxcbiAgICBzY29yZTogMCxcbiAgICBoaWdoU2NvcmUsXG4gIH07XG4gIHJldHVybiBzdGF0ZTtcbn1cblxuZXhwb3J0IGNsYXNzIENpdmljU2ltdWxhdGlvbiBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW11bGF0aW9uRXZlbnRzPiB7XG4gIHB1YmxpYyBzdGF0ZTogU2ltdWxhdGlvblN0YXRlO1xuICBwcml2YXRlIGNvbnNlY3V0aXZlSW5zb2x2ZW50WWVhcnMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGhpZ2hTY29yZSA9IDApIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuc3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoaGlnaFNjb3JlKTtcbiAgICB0aGlzLnJlY29tcHV0ZVByb2plY3RlZERlbHRhcygpO1xuICB9XG5cbiAgcHVibGljIGh5ZHJhdGUoc2F2ZWQ6IFBhcnRpYWw8U2ltdWxhdGlvblN0YXRlPiB8IG51bGwsIGhpZ2hTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYmFzZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZShoaWdoU2NvcmUpO1xuICAgIGlmICghc2F2ZWQgfHwgdHlwZW9mIHNhdmVkICE9PSAnb2JqZWN0Jykge1xuICAgICAgdGhpcy5zdGF0ZSA9IGJhc2U7XG4gICAgICB0aGlzLnJlY29tcHV0ZVByb2plY3RlZERlbHRhcygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBtID0gc2F2ZWQubWV0cmljcyAmJiB0eXBlb2Ygc2F2ZWQubWV0cmljcyA9PT0gJ29iamVjdCcgPyBzYXZlZC5tZXRyaWNzIDogYmFzZS5tZXRyaWNzO1xuICAgIGNvbnN0IGIgPSBzYXZlZC5idWRnZXRzICYmIHR5cGVvZiBzYXZlZC5idWRnZXRzID09PSAnb2JqZWN0JyA/IHNhdmVkLmJ1ZGdldHMgOiBiYXNlLmJ1ZGdldHM7XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIC4uLmJhc2UsXG4gICAgICAuLi5zYXZlZCxcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHllYXI6IE51bWJlci5pc0Zpbml0ZShzYXZlZC55ZWFyKSA/IGNsYW1wKE1hdGguZmxvb3Ioc2F2ZWQueWVhciEpLCAxLCAzMCkgOiAxLFxuICAgICAgeWVhclByb2dyZXNzOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQueWVhclByb2dyZXNzKSA/IGNsYW1wKHNhdmVkLnllYXJQcm9ncmVzcyEsIDAsIDEpIDogMCxcbiAgICAgIHNwZWVkOiBzYXZlZC5zcGVlZCA9PT0gMCB8fCBzYXZlZC5zcGVlZCA9PT0gMSB8fCBzYXZlZC5zcGVlZCA9PT0gMiA/IHNhdmVkLnNwZWVkIDogMSxcbiAgICAgIG1ldHJpY3M6IHtcbiAgICAgICAgcHJvc3Blcml0eTogTnVtYmVyLmlzRmluaXRlKG0ucHJvc3Blcml0eSkgPyBjbGFtcChtLnByb3NwZXJpdHksIDAsIDEwMCkgOiBiYXNlLm1ldHJpY3MucHJvc3Blcml0eSxcbiAgICAgICAgdHJ1c3Q6IE51bWJlci5pc0Zpbml0ZShtLnRydXN0KSA/IGNsYW1wKG0udHJ1c3QsIDAsIDEwMCkgOiBiYXNlLm1ldHJpY3MudHJ1c3QsXG4gICAgICAgIGlubm92YXRpb246IE51bWJlci5pc0Zpbml0ZShtLmlubm92YXRpb24pID8gY2xhbXAobS5pbm5vdmF0aW9uLCAwLCAxMDApIDogYmFzZS5tZXRyaWNzLmlubm92YXRpb24sXG4gICAgICAgIGVxdWl0eTogTnVtYmVyLmlzRmluaXRlKG0uZXF1aXR5KSA/IGNsYW1wKG0uZXF1aXR5LCAwLCAxMDApIDogYmFzZS5tZXRyaWNzLmVxdWl0eSxcbiAgICAgICAgdHJlYXN1cnk6IE51bWJlci5pc0Zpbml0ZShtLnRyZWFzdXJ5KSA/IGNsYW1wKG0udHJlYXN1cnksIC0yMDAsIDk5OSkgOiBiYXNlLm1ldHJpY3MudHJlYXN1cnksXG4gICAgICB9LFxuICAgICAgYnVkZ2V0czoge1xuICAgICAgICBtYWNybzogTnVtYmVyLmlzRmluaXRlKGIubWFjcm8pID8gY2xhbXAoYi5tYWNybywgMCwgMTAwKSA6IGJhc2UuYnVkZ2V0cy5tYWNybyxcbiAgICAgICAgZGlhbG9ndWU6IE51bWJlci5pc0Zpbml0ZShiLmRpYWxvZ3VlKSA/IGNsYW1wKGIuZGlhbG9ndWUsIDAsIDEwMCkgOiBiYXNlLmJ1ZGdldHMuZGlhbG9ndWUsXG4gICAgICAgIHJlc2VhcmNoOiBOdW1iZXIuaXNGaW5pdGUoYi5yZXNlYXJjaCkgPyBjbGFtcChiLnJlc2VhcmNoLCAwLCAxMDApIDogYmFzZS5idWRnZXRzLnJlc2VhcmNoLFxuICAgICAgICBkZW1vY3JhY3k6IE51bWJlci5pc0Zpbml0ZShiLmRlbW9jcmFjeSkgPyBjbGFtcChiLmRlbW9jcmFjeSwgMCwgMTAwKSA6IGJhc2UuYnVkZ2V0cy5kZW1vY3JhY3ksXG4gICAgICB9LFxuICAgICAgYWN0aXZlUG9saWNpZXM6IHNhdmVkLmFjdGl2ZVBvbGljaWVzICYmIHR5cGVvZiBzYXZlZC5hY3RpdmVQb2xpY2llcyA9PT0gJ29iamVjdCdcbiAgICAgICAgPyB7IC4uLmJhc2UuYWN0aXZlUG9saWNpZXMsIC4uLnNhdmVkLmFjdGl2ZVBvbGljaWVzIH1cbiAgICAgICAgOiB7IC4uLmJhc2UuYWN0aXZlUG9saWNpZXMgfSxcbiAgICAgIGFjdGlvbkNvb2xkb3duczogc2F2ZWQuYWN0aW9uQ29vbGRvd25zICYmIHR5cGVvZiBzYXZlZC5hY3Rpb25Db29sZG93bnMgPT09ICdvYmplY3QnXG4gICAgICAgID8geyAuLi5zYXZlZC5hY3Rpb25Db29sZG93bnMgfVxuICAgICAgICA6IHt9LFxuICAgICAgdW5sb2NrZWRDb25jZXB0czogQXJyYXkuaXNBcnJheShzYXZlZC51bmxvY2tlZENvbmNlcHRzKVxuICAgICAgICA/IHNhdmVkLnVubG9ja2VkQ29uY2VwdHNcbiAgICAgICAgOiBbLi4uYmFzZS51bmxvY2tlZENvbmNlcHRzXSxcbiAgICAgIHRyaWdnZXJlZEV2ZW50czogQXJyYXkuaXNBcnJheShzYXZlZC50cmlnZ2VyZWRFdmVudHMpID8gc2F2ZWQudHJpZ2dlcmVkRXZlbnRzIDogW10sXG4gICAgICBhY3RpdmVFdmVudElkOiB0eXBlb2Ygc2F2ZWQuYWN0aXZlRXZlbnRJZCA9PT0gJ3N0cmluZycgPyBzYXZlZC5hY3RpdmVFdmVudElkIDogbnVsbCxcbiAgICAgIGFjaGlldmVkTWlsZXN0b25lczogQXJyYXkuaXNBcnJheShzYXZlZC5hY2hpZXZlZE1pbGVzdG9uZXMpID8gc2F2ZWQuYWNoaWV2ZWRNaWxlc3RvbmVzIDogW10sXG4gICAgICB0dXRvcmlhbFN0ZXA6IE51bWJlci5pc0Zpbml0ZShzYXZlZC50dXRvcmlhbFN0ZXApID8gc2F2ZWQudHV0b3JpYWxTdGVwISA6IC0xLFxuICAgICAgZW5kUmVhc29uOiBudWxsLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heChoaWdoU2NvcmUsIE51bWJlci5pc0Zpbml0ZShzYXZlZC5oaWdoU2NvcmUpID8gc2F2ZWQuaGlnaFNjb3JlISA6IDApLFxuICAgIH07XG4gICAgdGhpcy5yZWNvbXB1dGVQcm9qZWN0ZWREZWx0YXMoKTtcbiAgICB0aGlzLnVwZGF0ZVNjb3JlKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1Rlcm0oc2tpcFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBocyA9IHRoaXMuc3RhdGUuaGlnaFNjb3JlO1xuICAgIHRoaXMuc3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoaHMpO1xuICAgIHRoaXMuY29uc2VjdXRpdmVJbnNvbHZlbnRZZWFycyA9IDA7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSBza2lwVHV0b3JpYWwgPyAtMSA6IDA7XG4gICAgdGhpcy5zdGF0ZS5zcGVlZCA9IHNraXBUdXRvcmlhbCA/IDEgOiAwOyAvLyBQYXVzZSBkdXJpbmcgb25ib2FyZGluZyB0dXRvcmlhbCBzbyBwbGF5ZXIgaXNuJ3QgcnVzaGVkXG4gICAgdGhpcy5yZWNvbXB1dGVQcm9qZWN0ZWREZWx0YXMoKTtcbiAgICB0aGlzLnVwZGF0ZVNjb3JlKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN1bWVTYXZlZFRlcm0oKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICB0aGlzLnN0YXRlLnNwZWVkID0gMTtcbiAgICB0aGlzLnJlY29tcHV0ZVByb2plY3RlZERlbHRhcygpO1xuICAgIHRoaXMudXBkYXRlU2NvcmUoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHNldFNwZWVkKHNwZWVkOiAwIHwgMSB8IDIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNwZWVkID0gc3BlZWQ7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUdXRvcmlhbFN0ZXAoc3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIHx8IHN0ZXAgPCAwKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc3BlZWQgPT09IDApIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5zcGVlZCA9IDE7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ2Jhbm5lck1lc3NhZ2UnLCAnVHV0b3JpYWwgY29tcGxldGUhIEd1aWRlIEtub3dsZWRnZSBDaXR5IHRvIFllYXIgMzAuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gc3RlcDtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRCdWRnZXQocGlsbGFyOiBQaWxsYXJJZCwgdmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuYnVkZ2V0c1twaWxsYXJdID0gY2xhbXAoTWF0aC5yb3VuZCh2YWx1ZSksIDAsIDEwMCk7XG4gICAgdGhpcy5yZWNvbXB1dGVQcm9qZWN0ZWREZWx0YXMoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVBvbGljeShwb2xpY3lJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgcG9saWN5ID0gUE9MSUNJRVMuZmluZCgocCkgPT4gcC5pZCA9PT0gcG9saWN5SWQpO1xuICAgIGlmICghcG9saWN5KSByZXR1cm47XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLnN0YXRlLmFjdGl2ZVBvbGljaWVzW3BvbGljeUlkXTtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZVBvbGljaWVzW3BvbGljeUlkXSA9IG5leHQ7XG4gICAgdGhpcy5yZWNvbXB1dGVQcm9qZWN0ZWREZWx0YXMoKTtcbiAgICB0aGlzLmVtaXQoJ3BvbGljeVRvZ2dsZWQnLCBwb2xpY3lJZCwgbmV4dCwgcG9saWN5LnBpbGxhcik7XG4gICAgaWYgKG5leHQpIHtcbiAgICAgIHRoaXMudW5sb2NrQ29uY2VwdChwb2xpY3kuY29uY2VwdElkLCB0cnVlKTtcbiAgICAgIHRoaXMuZW1pdCgnYmFubmVyTWVzc2FnZScsIGBBY3RpdmF0ZWQ6ICR7cG9saWN5Lm5hbWV9YCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgnYmFubmVyTWVzc2FnZScsIGBQYXVzZWQ6ICR7cG9saWN5Lm5hbWV9YCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5zZXRUdXRvcmlhbFN0ZXAoLTEpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJBY3Rpb24oYWN0aW9uSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGFjdGlvbiA9IEFDVElPTlMuZmluZCgoYSkgPT4gYS5pZCA9PT0gYWN0aW9uSWQpO1xuICAgIGlmICghYWN0aW9uKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2QgPSB0aGlzLnN0YXRlLmFjdGlvbkNvb2xkb3duc1thY3Rpb25JZF0gPz8gMDtcbiAgICBpZiAoY2QgPiAwKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc3RhdGUubWV0cmljcy50cmVhc3VyeSA8IGFjdGlvbi5jb3N0IC0gMjApIHtcbiAgICAgIHRoaXMuZW1pdCgnYmFubmVyTWVzc2FnZScsICdUcmVhc3VyeSB0b28gbG93IGZvciB0aGlzIGNpdmljIGFjdGlvbiByaWdodCBub3chJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0ZS5tZXRyaWNzLnRyZWFzdXJ5ID0gcm91bmQxKHRoaXMuc3RhdGUubWV0cmljcy50cmVhc3VyeSAtIGFjdGlvbi5jb3N0KTtcbiAgICB0aGlzLmFwcGx5RWZmZWN0cyhhY3Rpb24uZWZmZWN0cyk7XG4gICAgdGhpcy5zdGF0ZS5hY3Rpb25Db29sZG93bnNbYWN0aW9uSWRdID0gYWN0aW9uLmNvb2xkb3duWWVhcnM7XG4gICAgdGhpcy5yZWNvbXB1dGVQcm9qZWN0ZWREZWx0YXMoKTtcbiAgICB0aGlzLnVwZGF0ZVNjb3JlKCk7XG4gICAgdGhpcy5lbWl0KCdhY3Rpb25UcmlnZ2VyZWQnLCBhY3Rpb25JZCwgYWN0aW9uLnBpbGxhcik7XG4gICAgdGhpcy51bmxvY2tDb25jZXB0KGFjdGlvbi5jb25jZXB0SWQsIHRydWUpO1xuICAgIHRoaXMuZW1pdCgnYmFubmVyTWVzc2FnZScsIGBDb21wbGV0ZWQ6ICR7YWN0aW9uLm5hbWV9IWApO1xuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5zZXRUdXRvcmlhbFN0ZXAoLTEpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc29sdmVFdmVudChjaG9pY2VJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLmFjdGl2ZUV2ZW50SWQpIHJldHVybjtcbiAgICBjb25zdCBldiA9IENJVklDX0VWRU5UUy5maW5kKChlKSA9PiBlLmlkID09PSB0aGlzLnN0YXRlLmFjdGl2ZUV2ZW50SWQpO1xuICAgIGlmICghZXYpIHJldHVybjtcbiAgICBjb25zdCBjaG9pY2UgPSBldi5jaG9pY2VzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNob2ljZUlkKTtcbiAgICBpZiAoIWNob2ljZSkgcmV0dXJuO1xuXG4gICAgdGhpcy5hcHBseUVmZmVjdHMoY2hvaWNlLmVmZmVjdHMpO1xuICAgIHRoaXMuc3RhdGUuYWN0aXZlRXZlbnRJZCA9IG51bGw7XG4gICAgaWYgKHRoaXMuc3RhdGUuc3BlZWQgPT09IDApIHtcbiAgICAgIHRoaXMuc3RhdGUuc3BlZWQgPSAxO1xuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZVByb2plY3RlZERlbHRhcygpO1xuICAgIHRoaXMudXBkYXRlU2NvcmUoKTtcbiAgICBpZiAoY2hvaWNlLmNvbmNlcHRJZCkge1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KGNob2ljZS5jb25jZXB0SWQsIGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdiYW5uZXJNZXNzYWdlJywgYERlY2lzaW9uIGVuYWN0ZWQ6ICR7Y2hvaWNlLnRpdGxlfWApO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQ29uY2VwdChjb25jZXB0SWQ6IHN0cmluZywgbm90aWZ5UG9wdXA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIUNPTkNFUFRTW2NvbmNlcHRJZF0pIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc3RhdGUudW5sb2NrZWRDb25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSB7XG4gICAgICB0aGlzLnN0YXRlLnVubG9ja2VkQ29uY2VwdHMucHVzaChjb25jZXB0SWQpO1xuICAgICAgaWYgKG5vdGlmeVBvcHVwICYmIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAtMSAmJiAhdGhpcy5zdGF0ZS5hY3RpdmVFdmVudElkKSB7XG4gICAgICAgIHRoaXMuZW1pdCgnY29uY2VwdFVubG9ja2VkJywgY29uY2VwdElkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGUuc3BlZWQgPT09IDApIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS5hY3RpdmVFdmVudElkICE9PSBudWxsKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID49IDApIHJldHVybjtcblxuICAgIGNvbnN0IHJhdGUgPSB0aGlzLnN0YXRlLnNwZWVkID09PSAyID8gMiA6IDE7XG4gICAgdGhpcy5zdGF0ZS55ZWFyUHJvZ3Jlc3MgKz0gKGR0U2Vjb25kcyAqIHJhdGUpIC8gU0VDT05EU19QRVJfWUVBUl8xWDtcbiAgICBpZiAodGhpcy5zdGF0ZS55ZWFyUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgdGhpcy5zdGF0ZS55ZWFyUHJvZ3Jlc3MgLT0gMTtcbiAgICAgIHRoaXMuYWR2YW5jZVllYXIoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVllYXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS5hY3RpdmVFdmVudElkICE9PSBudWxsKSByZXR1cm47XG5cbiAgICAvLyBBcHBseSBhbm51YWwgZGVsdGFzXG4gICAgdGhpcy5yZWNvbXB1dGVQcm9qZWN0ZWREZWx0YXMoKTtcbiAgICBjb25zdCBkID0gdGhpcy5zdGF0ZS5kZWx0YXM7XG4gICAgY29uc3QgbSA9IHRoaXMuc3RhdGUubWV0cmljcztcbiAgICBtLnByb3NwZXJpdHkgPSByb3VuZDEoY2xhbXAobS5wcm9zcGVyaXR5ICsgZC5wcm9zcGVyaXR5LCAwLCAxMDApKTtcbiAgICBtLnRydXN0ID0gcm91bmQxKGNsYW1wKG0udHJ1c3QgKyBkLnRydXN0LCAwLCAxMDApKTtcbiAgICBtLmlubm92YXRpb24gPSByb3VuZDEoY2xhbXAobS5pbm5vdmF0aW9uICsgZC5pbm5vdmF0aW9uLCAwLCAxMDApKTtcbiAgICBtLmVxdWl0eSA9IHJvdW5kMShjbGFtcChtLmVxdWl0eSArIGQuZXF1aXR5LCAwLCAxMDApKTtcbiAgICBtLnRyZWFzdXJ5ID0gcm91bmQxKGNsYW1wKG0udHJlYXN1cnkgKyBkLnRyZWFzdXJ5LCAtMTUwLCA5OTkpKTtcblxuICAgIC8vIERlY3JlbWVudCBjb29sZG93bnNcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyh0aGlzLnN0YXRlLmFjdGlvbkNvb2xkb3ducykpIHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmFjdGlvbkNvb2xkb3duc1trZXldID4gMCkge1xuICAgICAgICB0aGlzLnN0YXRlLmFjdGlvbkNvb2xkb3duc1trZXldIC09IDE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVHJhY2sgaW5zb2x2ZW5jeVxuICAgIGlmIChtLnRyZWFzdXJ5IDwgLTYwKSB7XG4gICAgICB0aGlzLmNvbnNlY3V0aXZlSW5zb2x2ZW50WWVhcnMgKz0gMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25zZWN1dGl2ZUluc29sdmVudFllYXJzID0gMDtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRlLnllYXIgKz0gMTtcbiAgICB0aGlzLnN0YXRlLnllYXJQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5yZWNvbXB1dGVQcm9qZWN0ZWREZWx0YXMoKTtcbiAgICB0aGlzLnVwZGF0ZVNjb3JlKCk7XG5cbiAgICAvLyBDaGVjayBsb3NzIGNvbmRpdGlvbnNcbiAgICBpZiAobS50cnVzdCA8PSAwKSB7XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnN0YXRlLmVuZFJlYXNvbiA9ICd0cnVzdF9jb2xsYXBzZSc7XG4gICAgICB0aGlzLnN0YXRlLnNwZWVkID0gMDtcbiAgICAgIHRoaXMuZW1pdCgnZ2FtZUVuZGVkJywgdGhpcy5zdGF0ZSk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5jb25zZWN1dGl2ZUluc29sdmVudFllYXJzID49IDMpIHtcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc3RhdGUuZW5kUmVhc29uID0gJ2luc29sdmVuY3knO1xuICAgICAgdGhpcy5zdGF0ZS5zcGVlZCA9IDA7XG4gICAgICB0aGlzLmVtaXQoJ2dhbWVFbmRlZCcsIHRoaXMuc3RhdGUpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBZZWFyIDMwIENvbXBsZXRpb24hXG4gICAgaWYgKHRoaXMuc3RhdGUueWVhciA+PSB0aGlzLnN0YXRlLm1heFllYXJzKSB7XG4gICAgICB0aGlzLnN0YXRlLnllYXIgPSB0aGlzLnN0YXRlLm1heFllYXJzO1xuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zdGF0ZS5lbmRSZWFzb24gPSAnY29tcGxldGVkJztcbiAgICAgIHRoaXMuc3RhdGUuc3BlZWQgPSAwO1xuICAgICAgdGhpcy51cGRhdGVTY29yZSgpO1xuICAgICAgdGhpcy5lbWl0KCdnYW1lRW5kZWQnLCB0aGlzLnN0YXRlKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCd5ZWFyQWR2YW5jZWQnLCB0aGlzLnN0YXRlLnllYXIsIHRoaXMuc3RhdGUpO1xuXG4gICAgLy8gQ2hlY2sgbWlsZXN0b25lc1xuICAgIGNvbnN0IGF2ZyA9IHRoaXMuZ2V0QXZlcmFnZVBpbGxhclNjb3JlKCk7XG4gICAgZm9yIChjb25zdCBtcyBvZiBNSUxFU1RPTkVTKSB7XG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuc3RhdGUueWVhciA9PT0gbXMueWVhciAmJlxuICAgICAgICBhdmcgPj0gbXMubWluQXZnU2NvcmUgJiZcbiAgICAgICAgIXRoaXMuc3RhdGUuYWNoaWV2ZWRNaWxlc3RvbmVzLmluY2x1ZGVzKG1zLmlkKVxuICAgICAgKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuYWNoaWV2ZWRNaWxlc3RvbmVzLnB1c2gobXMuaWQpO1xuICAgICAgICB0aGlzLmVtaXQoJ21pbGVzdG9uZUFjaGlldmVkJywgbXMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIHNjaGVkdWxlZCBkeW5hbWljIGNpdmljIGV2ZW50c1xuICAgIGNvbnN0IGR1ZUV2ZW50ID0gQ0lWSUNfRVZFTlRTLmZpbmQoXG4gICAgICAoZXYpID0+IGV2LnllYXIgPT09IHRoaXMuc3RhdGUueWVhciAmJiAhdGhpcy5zdGF0ZS50cmlnZ2VyZWRFdmVudHMuaW5jbHVkZXMoZXYuaWQpXG4gICAgKTtcbiAgICBpZiAoZHVlRXZlbnQpIHtcbiAgICAgIHRoaXMuc3RhdGUudHJpZ2dlcmVkRXZlbnRzLnB1c2goZHVlRXZlbnQuaWQpO1xuICAgICAgdGhpcy5zdGF0ZS5hY3RpdmVFdmVudElkID0gZHVlRXZlbnQuaWQ7XG4gICAgICB0aGlzLnVubG9ja0NvbmNlcHQoZHVlRXZlbnQuY29uY2VwdElkLCBmYWxzZSk7XG4gICAgICB0aGlzLmVtaXQoJ2V2ZW50VHJpZ2dlcmVkJywgZHVlRXZlbnQpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QXZlcmFnZVBpbGxhclNjb3JlKCk6IG51bWJlciB7XG4gICAgY29uc3QgbSA9IHRoaXMuc3RhdGUubWV0cmljcztcbiAgICByZXR1cm4gKG0ucHJvc3Blcml0eSArIG0udHJ1c3QgKyBtLmlubm92YXRpb24gKyBtLmVxdWl0eSkgLyA0O1xuICB9XG5cbiAgcHVibGljIGdldFBpbGxhclNjb3JlKHBpbGxhcjogUGlsbGFySWQpOiBudW1iZXIge1xuICAgIGNvbnN0IG0gPSB0aGlzLnN0YXRlLm1ldHJpY3M7XG4gICAgc3dpdGNoIChwaWxsYXIpIHtcbiAgICAgIGNhc2UgJ21hY3JvJzpcbiAgICAgICAgcmV0dXJuIG0ucHJvc3Blcml0eTtcbiAgICAgIGNhc2UgJ2RpYWxvZ3VlJzpcbiAgICAgICAgcmV0dXJuIG0udHJ1c3Q7XG4gICAgICBjYXNlICdyZXNlYXJjaCc6XG4gICAgICAgIHJldHVybiBtLmlubm92YXRpb247XG4gICAgICBjYXNlICdkZW1vY3JhY3knOlxuICAgICAgICByZXR1cm4gbS5lcXVpdHk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUVmZmVjdHMoZWZmZWN0czoge1xuICAgIHByb3NwZXJpdHk/OiBudW1iZXI7XG4gICAgdHJ1c3Q/OiBudW1iZXI7XG4gICAgaW5ub3ZhdGlvbj86IG51bWJlcjtcbiAgICBlcXVpdHk/OiBudW1iZXI7XG4gICAgdHJlYXN1cnk/OiBudW1iZXI7XG4gIH0pOiB2b2lkIHtcbiAgICBjb25zdCBtID0gdGhpcy5zdGF0ZS5tZXRyaWNzO1xuICAgIGlmIChlZmZlY3RzLnByb3NwZXJpdHkpIG0ucHJvc3Blcml0eSA9IHJvdW5kMShjbGFtcChtLnByb3NwZXJpdHkgKyBlZmZlY3RzLnByb3NwZXJpdHksIDAsIDEwMCkpO1xuICAgIGlmIChlZmZlY3RzLnRydXN0KSBtLnRydXN0ID0gcm91bmQxKGNsYW1wKG0udHJ1c3QgKyBlZmZlY3RzLnRydXN0LCAwLCAxMDApKTtcbiAgICBpZiAoZWZmZWN0cy5pbm5vdmF0aW9uKSBtLmlubm92YXRpb24gPSByb3VuZDEoY2xhbXAobS5pbm5vdmF0aW9uICsgZWZmZWN0cy5pbm5vdmF0aW9uLCAwLCAxMDApKTtcbiAgICBpZiAoZWZmZWN0cy5lcXVpdHkpIG0uZXF1aXR5ID0gcm91bmQxKGNsYW1wKG0uZXF1aXR5ICsgZWZmZWN0cy5lcXVpdHksIDAsIDEwMCkpO1xuICAgIGlmIChlZmZlY3RzLnRyZWFzdXJ5KSBtLnRyZWFzdXJ5ID0gcm91bmQxKGNsYW1wKG0udHJlYXN1cnkgKyBlZmZlY3RzLnRyZWFzdXJ5LCAtMTUwLCA5OTkpKTtcbiAgfVxuXG4gIHB1YmxpYyByZWNvbXB1dGVQcm9qZWN0ZWREZWx0YXMoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuc3RhdGUubWV0cmljcztcbiAgICBjb25zdCBiID0gdGhpcy5zdGF0ZS5idWRnZXRzO1xuXG4gICAgLy8gQmFzZSBidWRnZXQgZWZmZWN0czogNTAgaXMgbmV1dHJhbCAoMCksIDEwMCBnaXZlcyArMi40LCAwIGdpdmVzIC0yLjRcbiAgICBsZXQgZFByb3NwZXJpdHkgPSAoKGIubWFjcm8gLSA1MCkgLyA1MCkgKiAyLjI7XG4gICAgbGV0IGRUcnVzdCA9ICgoYi5kaWFsb2d1ZSAtIDUwKSAvIDUwKSAqIDIuMjtcbiAgICBsZXQgZElubm92YXRpb24gPSAoKGIucmVzZWFyY2ggLSA1MCkgLyA1MCkgKiAyLjI7XG4gICAgbGV0IGRFcXVpdHkgPSAoKGIuZGVtb2NyYWN5IC0gNTApIC8gNTApICogMi4yO1xuXG4gICAgLy8gUG9saWN5IGVmZmVjdHMgYW5kIGNvc3RzXG4gICAgbGV0IHBvbGljeUNvc3QgPSAwO1xuICAgIGZvciAoY29uc3QgcG9sIG9mIFBPTElDSUVTKSB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5hY3RpdmVQb2xpY2llc1twb2wuaWRdKSB7XG4gICAgICAgIHBvbGljeUNvc3QgKz0gcG9sLmFubnVhbENvc3Q7XG4gICAgICAgIGlmIChwb2wuZWZmZWN0cy5wcm9zcGVyaXR5KSBkUHJvc3Blcml0eSArPSBwb2wuZWZmZWN0cy5wcm9zcGVyaXR5O1xuICAgICAgICBpZiAocG9sLmVmZmVjdHMudHJ1c3QpIGRUcnVzdCArPSBwb2wuZWZmZWN0cy50cnVzdDtcbiAgICAgICAgaWYgKHBvbC5lZmZlY3RzLmlubm92YXRpb24pIGRJbm5vdmF0aW9uICs9IHBvbC5lZmZlY3RzLmlubm92YXRpb247XG4gICAgICAgIGlmIChwb2wuZWZmZWN0cy5lcXVpdHkpIGRFcXVpdHkgKz0gcG9sLmVmZmVjdHMuZXF1aXR5O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZvdXItcGlsbGFyIHN5bmVyZ3kgY2hlY2tcbiAgICBjb25zdCBzY29yZXMgPSBbbS5wcm9zcGVyaXR5LCBtLnRydXN0LCBtLmlubm92YXRpb24sIG0uZXF1aXR5XTtcbiAgICBjb25zdCBtaW5TY29yZSA9IE1hdGgubWluKC4uLnNjb3Jlcyk7XG4gICAgY29uc3QgbWF4U2NvcmUgPSBNYXRoLm1heCguLi5zY29yZXMpO1xuICAgIGNvbnN0IGF2Z1Njb3JlID0gKG0ucHJvc3Blcml0eSArIG0udHJ1c3QgKyBtLmlubm92YXRpb24gKyBtLmVxdWl0eSkgLyA0O1xuICAgIGNvbnN0IHNwcmVhZCA9IG1heFNjb3JlIC0gbWluU2NvcmU7XG5cbiAgICBsZXQgc3luZXJneUJvbnVzID0gMDtcbiAgICBpZiAobWluU2NvcmUgPj0gNzIgJiYgc3ByZWFkIDw9IDIyKSB7XG4gICAgICB0aGlzLnN0YXRlLnN5bmVyZ3lMZXZlbCA9ICdHb2xkZW4gQWdlJztcbiAgICAgIHN5bmVyZ3lCb251cyA9IDAuOTtcbiAgICB9IGVsc2UgaWYgKG1pblNjb3JlID49IDU4ICYmIHNwcmVhZCA8PSAyOCkge1xuICAgICAgdGhpcy5zdGF0ZS5zeW5lcmd5TGV2ZWwgPSAnSGFybW9uaW91cyc7XG4gICAgICBzeW5lcmd5Qm9udXMgPSAwLjQ1O1xuICAgIH0gZWxzZSBpZiAobWluU2NvcmUgPCAzNSB8fCBzcHJlYWQgPiA0MCkge1xuICAgICAgdGhpcy5zdGF0ZS5zeW5lcmd5TGV2ZWwgPSAnU3RyYWluZWQnO1xuICAgICAgc3luZXJneUJvbnVzID0gLTAuNTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5zeW5lcmd5TGV2ZWwgPSAnQmFsYW5jZWQnO1xuICAgICAgc3luZXJneUJvbnVzID0gMC4xNTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgbmF0dXJhbCBlcXVpbGlicml1bSBkcmFnIG5lYXIgMTAwIHNvIGNob2ljZXMgc3RheSBtZWFuaW5nZnVsXG4gICAgY29uc3QgZHJhZyA9ICh2YWw6IG51bWJlcikgPT4gKHZhbCA+IDc4ID8gKHZhbCAtIDc4KSAqIDAuMDggOiAwKTtcblxuICAgIGRQcm9zcGVyaXR5ID0gcm91bmQxKGRQcm9zcGVyaXR5ICsgc3luZXJneUJvbnVzIC0gZHJhZyhtLnByb3NwZXJpdHkpKTtcbiAgICBkVHJ1c3QgPSByb3VuZDEoZFRydXN0ICsgc3luZXJneUJvbnVzIC0gZHJhZyhtLnRydXN0KSk7XG4gICAgZElubm92YXRpb24gPSByb3VuZDEoZElubm92YXRpb24gKyBzeW5lcmd5Qm9udXMgLSBkcmFnKG0uaW5ub3ZhdGlvbikpO1xuICAgIGRFcXVpdHkgPSByb3VuZDEoZEVxdWl0eSArIHN5bmVyZ3lCb251cyAtIGRyYWcobS5lcXVpdHkpKTtcblxuICAgIC8vIERlYnQgcGVuYWx0eSBpZiB0cmVhc3VyeSBpcyBuZWdhdGl2ZVxuICAgIGlmIChtLnRyZWFzdXJ5IDwgMCkge1xuICAgICAgZFRydXN0ID0gcm91bmQxKGRUcnVzdCAtIDEuMik7XG4gICAgICBkUHJvc3Blcml0eSA9IHJvdW5kMShkUHJvc3Blcml0eSAtIDAuOCk7XG4gICAgfVxuXG4gICAgLy8gVGF4IFJldmVudWUgdnMgQnVkZ2V0ICsgUG9saWN5IFNwZW5kaW5nXG4gICAgY29uc3QgcmV2ZW51ZSA9IDE2ICsgbS5wcm9zcGVyaXR5ICogMC4zNiArIG0uaW5ub3ZhdGlvbiAqIDAuMTYgKyAoYXZnU2NvcmUgPj0gNzAgPyA0IDogMCk7XG4gICAgY29uc3Qgc2xpZGVyU3BlbmQgPSAoYi5tYWNybyArIGIuZGlhbG9ndWUgKyBiLnJlc2VhcmNoICsgYi5kZW1vY3JhY3kpICogMC4xNjU7XG4gICAgY29uc3QgZFRyZWFzdXJ5ID0gcm91bmQxKHJldmVudWUgLSBzbGlkZXJTcGVuZCAtIHBvbGljeUNvc3QpO1xuXG4gICAgY29uc3QgZGVsdGFzOiBNZXRyaWNEZWx0YXMgPSB7XG4gICAgICBwcm9zcGVyaXR5OiBkUHJvc3Blcml0eSxcbiAgICAgIHRydXN0OiBkVHJ1c3QsXG4gICAgICBpbm5vdmF0aW9uOiBkSW5ub3ZhdGlvbixcbiAgICAgIGVxdWl0eTogZEVxdWl0eSxcbiAgICAgIHRyZWFzdXJ5OiBkVHJlYXN1cnksXG4gICAgfTtcbiAgICB0aGlzLnN0YXRlLmRlbHRhcyA9IGRlbHRhcztcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2NvcmUoKTogdm9pZCB7XG4gICAgY29uc3QgYXZnID0gdGhpcy5nZXRBdmVyYWdlUGlsbGFyU2NvcmUoKTtcbiAgICBjb25zdCB0cmVhc3VyeUJvbnVzID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMjAwLCB0aGlzLnN0YXRlLm1ldHJpY3MudHJlYXN1cnkpKTtcbiAgICBjb25zdCBjb25jZXB0Qm9udXMgPSB0aGlzLnN0YXRlLnVubG9ja2VkQ29uY2VwdHMubGVuZ3RoICogMTU7XG4gICAgY29uc3QgbWlsZXN0b25lQm9udXMgPSB0aGlzLnN0YXRlLmFjaGlldmVkTWlsZXN0b25lcy5sZW5ndGggKiA1MDtcbiAgICBjb25zdCB5ZWFyRmFjdG9yID0gdGhpcy5zdGF0ZS55ZWFyICogMTI7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSA9IE1hdGgucm91bmQoYXZnICogMTAgKyB0cmVhc3VyeUJvbnVzICsgY29uY2VwdEJvbnVzICsgbWlsZXN0b25lQm9udXMgKyB5ZWFyRmFjdG9yKTtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY29yZSA+IHRoaXMuc3RhdGUuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLnN0YXRlLmhpZ2hTY29yZSA9IHRoaXMuc3RhdGUuc2NvcmU7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7XG4gIEFDVElPTlMsXG4gIENJVklDX0VWRU5UUyxcbiAgQ09OQ0VQVFMsXG4gIFBJTExBUlMsXG4gIFBPTElDSUVTLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vZGF0YS9jaXZpY0RhdGEnO1xuaW1wb3J0IHR5cGUgeyBDaXZpY1NpbXVsYXRpb24gfSBmcm9tICcuLi9zaW0vQ2l2aWNTaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgQ2l2aWNFdmVudERlZiwgUGlsbGFySWQsIFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIERhc2hib2FyZFVJIHtcbiAgcHJpdmF0ZSBzaW06IENpdmljU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGFjdGl2ZU1vYmlsZVBpbGxhcjogUGlsbGFySWQgPSAnbWFjcm8nO1xuICBwcml2YXRlIGJhbm5lclRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhhc1NhdmVkUnVuID0gZmFsc2U7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMYXllcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnROZXc6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbnRpbnVlU2F2ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRZZWFyVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkWWVhckZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFByb3NwZXJpdHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFRydXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxJbm5vdmF0aW9uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxFcXVpdHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFRyZWFzdXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWx0YVByb3NwZXJpdHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlbHRhVHJ1c3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlbHRhSW5ub3ZhdGlvbjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVsdGFFcXVpdHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlbHRhVHJlYXN1cnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFN5bmVyZ3k6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuUGF1c2U6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWVkMXg6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWVkMng6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRZZWFyOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lclRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vYmlsZVRhYnNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGlsbGFyc0dyaWRFbDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gVHV0b3JpYWxcbiAgcHJpdmF0ZSB0dXRvcmlhbENhcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFN0ZXBCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dFByZXY6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dE5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dFNraXA6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIE1vZGFsc1xuICBwcml2YXRlIGNvbmNlcHRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0UGxhaW46IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRSZWFsd29ybGQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRJbmdhbWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbmNlcHRDbG9zZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBldmVudE1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBldmVudFRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXZlbnRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXZlbnREZXNjOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBldmVudENob2ljZXNFbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnlDbG9zZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZXBvcnRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVwb3J0VGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXBvcnRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVwb3J0R3JhZGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlcG9ydFN1bW1hcnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlcG9ydEdyaWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnRUZXJtOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG9uTmV3R2FtZUNhbGxiYWNrOiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uQ29udGludWVDYWxsYmFjazogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBzaW06IENpdmljU2ltdWxhdGlvbixcbiAgICBhdWRpbzogQXVkaW9NYW5hZ2VyLFxuICAgIGNhbGxiYWNrczogeyBvbk5ld0dhbWU6ICgpID0+IHZvaWQ7IG9uQ29udGludWU6ICgpID0+IHZvaWQgfVxuICApIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vbk5ld0dhbWVDYWxsYmFjayA9IGNhbGxiYWNrcy5vbk5ld0dhbWU7XG4gICAgdGhpcy5vbkNvbnRpbnVlQ2FsbGJhY2sgPSBjYWxsYmFja3Mub25Db250aW51ZTtcblxuICAgIGNvbnN0ICQgPSA8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCA9PiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCkgYXMgVDtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gJCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuaHVkTGF5ZXIgPSAkKCdodWQtbGF5ZXInKTtcbiAgICB0aGlzLmJ0blN0YXJ0TmV3ID0gJCgnYnRuLXN0YXJ0LW5ldycpO1xuICAgIHRoaXMuYnRuQ29udGludWVTYXZlID0gJCgnYnRuLWNvbnRpbnVlLXNhdmUnKTtcblxuICAgIHRoaXMuaHVkWWVhclRleHQgPSAkKCdodWQteWVhci10ZXh0Jyk7XG4gICAgdGhpcy5odWRZZWFyRmlsbCA9ICQoJ2h1ZC15ZWFyLWZpbGwnKTtcbiAgICB0aGlzLnZhbFByb3NwZXJpdHkgPSAkKCd2YWwtcHJvc3Blcml0eScpO1xuICAgIHRoaXMudmFsVHJ1c3QgPSAkKCd2YWwtdHJ1c3QnKTtcbiAgICB0aGlzLnZhbElubm92YXRpb24gPSAkKCd2YWwtaW5ub3ZhdGlvbicpO1xuICAgIHRoaXMudmFsRXF1aXR5ID0gJCgndmFsLWVxdWl0eScpO1xuICAgIHRoaXMudmFsVHJlYXN1cnkgPSAkKCd2YWwtdHJlYXN1cnknKTtcbiAgICB0aGlzLmRlbHRhUHJvc3Blcml0eSA9ICQoJ2RlbHRhLXByb3NwZXJpdHknKTtcbiAgICB0aGlzLmRlbHRhVHJ1c3QgPSAkKCdkZWx0YS10cnVzdCcpO1xuICAgIHRoaXMuZGVsdGFJbm5vdmF0aW9uID0gJCgnZGVsdGEtaW5ub3ZhdGlvbicpO1xuICAgIHRoaXMuZGVsdGFFcXVpdHkgPSAkKCdkZWx0YS1lcXVpdHknKTtcbiAgICB0aGlzLmRlbHRhVHJlYXN1cnkgPSAkKCdkZWx0YS10cmVhc3VyeScpO1xuICAgIHRoaXMudmFsU3luZXJneSA9ICQoJ3ZhbC1zeW5lcmd5Jyk7XG5cbiAgICB0aGlzLmJ0blBhdXNlID0gJCgnYnRuLXBhdXNlJyk7XG4gICAgdGhpcy5idG5TcGVlZDF4ID0gJCgnYnRuLXNwZWVkLTF4Jyk7XG4gICAgdGhpcy5idG5TcGVlZDJ4ID0gJCgnYnRuLXNwZWVkLTJ4Jyk7XG4gICAgdGhpcy5idG5OZXh0WWVhciA9ICQoJ2J0bi1uZXh0LXllYXInKTtcbiAgICB0aGlzLmJ0bkdsb3NzYXJ5ID0gJCgnYnRuLWdsb3NzYXJ5Jyk7XG4gICAgdGhpcy5idG5NdXRlID0gJCgnYnRuLW11dGUnKTtcblxuICAgIHRoaXMuc3RhdHVzQmFubmVyID0gJCgnc3RhdHVzLWJhbm5lcicpO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dCA9ICQoJ3N0YXR1cy1iYW5uZXItdGV4dCcpO1xuICAgIHRoaXMubW9iaWxlVGFic0VsID0gJCgnbW9iaWxlLXBpbGxhci10YWJzJyk7XG4gICAgdGhpcy5waWxsYXJzR3JpZEVsID0gJCgncGlsbGFycy1ncmlkJyk7XG5cbiAgICB0aGlzLnR1dG9yaWFsQ2FyZCA9ICQoJ3R1dG9yaWFsLWNhcmQnKTtcbiAgICB0aGlzLnR1dFN0ZXBCYWRnZSA9ICQoJ3R1dC1zdGVwLWJhZGdlJyk7XG4gICAgdGhpcy50dXRUaXRsZSA9ICQoJ3R1dC10aXRsZScpO1xuICAgIHRoaXMudHV0VGV4dCA9ICQoJ3R1dC10ZXh0Jyk7XG4gICAgdGhpcy5idG5UdXRQcmV2ID0gJCgnYnRuLXR1dC1wcmV2Jyk7XG4gICAgdGhpcy5idG5UdXROZXh0ID0gJCgnYnRuLXR1dC1uZXh0Jyk7XG4gICAgdGhpcy5idG5UdXRTa2lwID0gJCgnYnRuLXR1dC1za2lwJyk7XG5cbiAgICB0aGlzLmNvbmNlcHRNb2RhbCA9ICQoJ2NvbmNlcHQtbW9kYWwnKTtcbiAgICB0aGlzLmNvbmNlcHRUYWcgPSAkKCdjb25jZXB0LXRhZycpO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlID0gJCgnY29uY2VwdC10aXRsZScpO1xuICAgIHRoaXMuY29uY2VwdFBsYWluID0gJCgnY29uY2VwdC1wbGFpbicpO1xuICAgIHRoaXMuY29uY2VwdFJlYWx3b3JsZCA9ICQoJ2NvbmNlcHQtcmVhbHdvcmxkJyk7XG4gICAgdGhpcy5jb25jZXB0SW5nYW1lID0gJCgnY29uY2VwdC1pbmdhbWUnKTtcbiAgICB0aGlzLmJ0bkNvbmNlcHRDbG9zZSA9ICQoJ2J0bi1jb25jZXB0LWNsb3NlJyk7XG5cbiAgICB0aGlzLmV2ZW50TW9kYWwgPSAkKCdldmVudC1tb2RhbCcpO1xuICAgIHRoaXMuZXZlbnRUYWcgPSAkKCdldmVudC10YWcnKTtcbiAgICB0aGlzLmV2ZW50VGl0bGUgPSAkKCdldmVudC10aXRsZScpO1xuICAgIHRoaXMuZXZlbnREZXNjID0gJCgnZXZlbnQtZGVzYycpO1xuICAgIHRoaXMuZXZlbnRDaG9pY2VzRWwgPSAkKCdldmVudC1jaG9pY2VzJyk7XG5cbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwgPSAkKCdnbG9zc2FyeS1tb2RhbCcpO1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0RWwgPSAkKCdnbG9zc2FyeS1saXN0Jyk7XG4gICAgdGhpcy5idG5HbG9zc2FyeUNsb3NlID0gJCgnYnRuLWdsb3NzYXJ5LWNsb3NlJyk7XG5cbiAgICB0aGlzLnJlcG9ydE1vZGFsID0gJCgncmVwb3J0LW1vZGFsJyk7XG4gICAgdGhpcy5yZXBvcnRUYWcgPSAkKCdyZXBvcnQtdGFnJyk7XG4gICAgdGhpcy5yZXBvcnRUaXRsZSA9ICQoJ3JlcG9ydC10aXRsZScpO1xuICAgIHRoaXMucmVwb3J0R3JhZGUgPSAkKCdyZXBvcnQtZ3JhZGUnKTtcbiAgICB0aGlzLnJlcG9ydFN1bW1hcnkgPSAkKCdyZXBvcnQtc3VtbWFyeScpO1xuICAgIHRoaXMucmVwb3J0R3JpZCA9ICQoJ3JlcG9ydC1ncmlkJyk7XG4gICAgdGhpcy5idG5SZXN0YXJ0VGVybSA9ICQoJ2J0bi1yZXN0YXJ0LXRlcm0nKTtcblxuICAgIHRoaXMuYnVpbGRQaWxsYXJQYW5lbHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmJpbmRTaW11bGF0aW9uRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHNldEhhc1NhdmVkUnVuKGhhc1NhdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmhhc1NhdmVkUnVuID0gaGFzU2F2ZTtcbiAgICB0aGlzLmJ0bkNvbnRpbnVlU2F2ZS5zdHlsZS5kaXNwbGF5ID0gdGhpcy5oYXNTYXZlZFJ1biA/ICdpbmxpbmUtYmxvY2snIDogJ25vbmUnO1xuICB9XG5cbiAgcHVibGljIGZvY3VzUGlsbGFyKHBpbGxhcjogUGlsbGFySWQpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vYmlsZVBpbGxhciA9IHBpbGxhcjtcbiAgICB0aGlzLnVwZGF0ZU1vYmlsZVRhYnMoKTtcbiAgICBjb25zdCBwYW5lbCA9IHRoaXMucGlsbGFyc0dyaWRFbC5xdWVyeVNlbGVjdG9yKGAucGlsbGFyLXBhbmVsW2RhdGEtcGlsbGFyPVwiJHtwaWxsYXJ9XCJdYCk7XG4gICAgaWYgKHBhbmVsKSB7XG4gICAgICBwYW5lbC5jbGFzc0xpc3QuYWRkKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gLTEpIHtcbiAgICAgICAgICBwYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgICAgICAgfVxuICAgICAgfSwgNjUwKTtcbiAgICB9XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBpbGxhclBhbmVscygpOiB2b2lkIHtcbiAgICB0aGlzLm1vYmlsZVRhYnNFbC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLnBpbGxhcnNHcmlkRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IHBpbGxhciBvZiBQSUxMQVJTKSB7XG4gICAgICAvLyBNb2JpbGUgdGFiIGJ1dHRvblxuICAgICAgY29uc3QgdGFiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICB0YWIuY2xhc3NOYW1lID0gYHBpbGxhci10YWItYnRuJHtwaWxsYXIuaWQgPT09IHRoaXMuYWN0aXZlTW9iaWxlUGlsbGFyID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIHRhYi5kYXRhc2V0LnBpbGxhciA9IHBpbGxhci5pZDtcbiAgICAgIHRhYi5zdHlsZS5ib3JkZXJDb2xvciA9IHBpbGxhci5pZCA9PT0gdGhpcy5hY3RpdmVNb2JpbGVQaWxsYXIgPyBwaWxsYXIuY29sb3IgOiAnJztcbiAgICAgIHRhYi5pbm5lckhUTUwgPSBgPHNwYW4+JHtwaWxsYXIuaWNvbn0gJHtwaWxsYXIuc2hvcnRUaXRsZX08L3NwYW4+PHNwYW4gaWQ9XCJ0YWItc2NvcmUtJHtwaWxsYXIuaWR9XCIgc3R5bGU9XCJmb250LXNpemU6MTFweDtjb2xvcjoke3BpbGxhci5jb2xvcn07XCI+NTU8L3NwYW4+YDtcbiAgICAgIHRhYi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hY3RpdmVNb2JpbGVQaWxsYXIgPSBwaWxsYXIuaWQ7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy51cGRhdGVNb2JpbGVUYWJzKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMubW9iaWxlVGFic0VsLmFwcGVuZENoaWxkKHRhYik7XG5cbiAgICAgIC8vIFBpbGxhciBQYW5lbCBDYXJkXG4gICAgICBjb25zdCBwYW5lbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2FydGljbGUnKTtcbiAgICAgIHBhbmVsLmNsYXNzTmFtZSA9IGBwaWxsYXItcGFuZWwke3BpbGxhci5pZCA9PT0gdGhpcy5hY3RpdmVNb2JpbGVQaWxsYXIgPyAnIG1vYmlsZS1hY3RpdmUnIDogJyd9YDtcbiAgICAgIHBhbmVsLmRhdGFzZXQucGlsbGFyID0gcGlsbGFyLmlkO1xuXG4gICAgICBjb25zdCBwb2xpY2llcyA9IFBPTElDSUVTLmZpbHRlcigocCkgPT4gcC5waWxsYXIgPT09IHBpbGxhci5pZCk7XG4gICAgICBjb25zdCBhY3Rpb24gPSBBQ1RJT05TLmZpbmQoKGEpID0+IGEucGlsbGFyID09PSBwaWxsYXIuaWQpITtcblxuICAgICAgcGFuZWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWhlYWRlclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwaWxsYXItdGl0bGUtZ3JvdXBcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbGFyLWljb25cIj4ke3BpbGxhci5pY29ufTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbGFyLXRpdGxlXCI+JHtwaWxsYXIudGl0bGV9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxzcGFuIGlkPVwic2NvcmUtcGlsbGFyLSR7cGlsbGFyLmlkfVwiIGNsYXNzPVwicGlsbGFyLXNjb3JlLWJhZGdlXCI+NTU8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcm93XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbC1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuPkFubnVhbCBCdWRnZXQ8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cImJ1ZGdldC12YWwtJHtwaWxsYXIuaWR9XCIgY2xhc3M9XCJzbGlkZXItdmFsXCI+NTAlPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxpbnB1dCBpZD1cInNsaWRlci0ke3BpbGxhci5pZH1cIiBjbGFzcz1cImNpdmljLXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjEwXCIgbWF4PVwiMTAwXCIgc3RlcD1cIjVcIiB2YWx1ZT1cIjUwXCIgYXJpYS1sYWJlbD1cIiR7cGlsbGFyLnRpdGxlfSBidWRnZXRcIiAvPlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWNpZXMtbGlzdFwiPlxuICAgICAgICAgICR7cG9saWNpZXNcbiAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgIChwb2wpID0+IGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb2xpY3ktcm93XCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwb2xpY3ktdG9nZ2xlXCIgZGF0YS1wb2xpY3k9XCIke3BvbC5pZH1cIj5cbiAgICAgICAgICAgICAgICA8c3Bhbj4ke3BvbC5zaG9ydExhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBvbGljeS1jb3N0XCI+LSQke3BvbC5hbm51YWxDb3N0fU08L3NwYW4+XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaW5mby1kb3QtYnRuXCIgZGF0YS1jb25jZXB0PVwiJHtwb2wuY29uY2VwdElkfVwiIHRpdGxlPVwiUGxhaW4tbGFuZ3VhZ2UgZXhwbGFuYXRpb25cIiBhcmlhLWxhYmVsPVwiRXhwbGFpbiAke3BvbC5uYW1lfVwiPj88L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGBcbiAgICAgICAgICAgIClcbiAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImFjdGlvbi1idG5cIiBkYXRhLWFjdGlvbj1cIiR7YWN0aW9uLmlkfVwiIHRpdGxlPVwiJHthY3Rpb24uZGVzY3JpcHRpb259XCI+XG4gICAgICAgICAgPHNwYW4+JHthY3Rpb24ubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gaWQ9XCJhY3Rpb24tbWV0YS0ke2FjdGlvbi5pZH1cIiBzdHlsZT1cImNvbG9yOiAjZmZkMTY2O1wiPi0kJHthY3Rpb24uY29zdH1NPC9zcGFuPlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG5cbiAgICAgIC8vIEJpbmQgc2xpZGVyXG4gICAgICBjb25zdCBzbGlkZXIgPSBwYW5lbC5xdWVyeVNlbGVjdG9yKGAjc2xpZGVyLSR7cGlsbGFyLmlkfWApIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgICBzbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltLnNldEJ1ZGdldChwaWxsYXIuaWQsIE51bWJlcihzbGlkZXIudmFsdWUpKTtcbiAgICAgIH0pO1xuICAgICAgc2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgfSk7XG5cbiAgICAgIC8vIEJpbmQgcG9saWNpZXNcbiAgICAgIHBhbmVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucG9saWN5LXRvZ2dsZScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgcGlkID0gYnRuLmRhdGFzZXQucG9saWN5ITtcbiAgICAgICAgICB0aGlzLnNpbS50b2dnbGVQb2xpY3kocGlkKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgLy8gQmluZCBjb25jZXB0IGluZm8gYnV0dG9uc1xuICAgICAgcGFuZWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5pbmZvLWRvdC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGNpZCA9IGJ0bi5kYXRhc2V0LmNvbmNlcHQhO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgICAgICB0aGlzLnNob3dDb25jZXB0TW9kYWwoY2lkKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgLy8gQmluZCBpbnN0YW50IGFjdGlvbiBidXR0b25cbiAgICAgIGNvbnN0IGFjdEJ0biA9IHBhbmVsLnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYWN0aW9uLWJ0bicpITtcbiAgICAgIGFjdEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0udHJpZ2dlckFjdGlvbihhY3Rpb24uaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucGlsbGFyc0dyaWRFbC5hcHBlbmRDaGlsZChwYW5lbCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnROZXcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtaWxlc3RvbmVfZmFuZmFyZScpO1xuICAgICAgdGhpcy5vbk5ld0dhbWVDYWxsYmFjaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db250aW51ZVNhdmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwb2xpY3lfb24nKTtcbiAgICAgIHRoaXMub25Db250aW51ZUNhbGxiYWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBhdXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zaW0uc2V0U3BlZWQoMCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5TcGVlZDF4LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zaW0uc2V0U3BlZWQoMSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5TcGVlZDJ4LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zaW0uc2V0U3BlZWQoMik7XG4gICAgfSk7XG4gICAgdGhpcy5idG5OZXh0WWVhci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgneWVhcl90aWNrJyk7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUudHV0b3JpYWxTdGVwID49IDApIHtcbiAgICAgICAgdGhpcy5zaW0uc2V0VHV0b3JpYWxTdGVwKC0xKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2ltLmFkdmFuY2VZZWFyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIC8vIE1ldHJpYyBwaWxsIGNsaWNrcyBvcGVuIHRoZWlyIHBsYWluLWxhbmd1YWdlIGV4cGxhbmF0aW9uXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5tZXRyaWMtcGlsbCwgLnN5bmVyZ3ktY2hpcCcpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgY2lkID0gZWwuZGF0YXNldC5jb25jZXB0O1xuICAgICAgICBpZiAoY2lkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgICAgIHRoaXMuc2hvd0NvbmNlcHRNb2RhbChjaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFR1dG9yaWFsIG5hdmlnYXRpb25cbiAgICB0aGlzLmJ0blR1dFByZXYuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3R1dG9yaWFsX3N0ZXAnKTtcbiAgICAgIGNvbnN0IGN1ciA9IHRoaXMuc2ltLnN0YXRlLnR1dG9yaWFsU3RlcDtcbiAgICAgIGlmIChjdXIgPiAwKSB0aGlzLnNpbS5zZXRUdXRvcmlhbFN0ZXAoY3VyIC0gMSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5UdXROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0dXRvcmlhbF9zdGVwJyk7XG4gICAgICB0aGlzLnNpbS5zZXRUdXRvcmlhbFN0ZXAodGhpcy5zaW0uc3RhdGUudHV0b3JpYWxTdGVwICsgMSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zaW0uc2V0VHV0b3JpYWxTdGVwKC0xKTtcbiAgICB9KTtcblxuICAgIC8vIENvbmNlcHQgbW9kYWwgY2xvc2VcbiAgICB0aGlzLmJ0bkNvbmNlcHRDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzdGFydCBmcm9tIFJlcG9ydCBDYXJkXG4gICAgdGhpcy5idG5SZXN0YXJ0VGVybS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbWlsZXN0b25lX2ZhbmZhcmUnKTtcbiAgICAgIHRoaXMucmVwb3J0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm9uTmV3R2FtZUNhbGxiYWNrKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW11bGF0aW9uRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoc3RhdGUpID0+IHRoaXMucmVuZGVyKHN0YXRlKSk7XG5cbiAgICB0aGlzLnNpbS5vbigncG9saWN5VG9nZ2xlZCcsIChfaWQsIGVuYWJsZWQpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChlbmFibGVkID8gJ3BvbGljeV9vbicgOiAncG9saWN5X29mZicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2FjdGlvblRyaWdnZXJlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbWlsZXN0b25lX2ZhbmZhcmUnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCd5ZWFyQWR2YW5jZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3llYXJfdGljaycsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2NvbmNlcHRVbmxvY2tlZCcsIChjb25jZXB0SWQpID0+IHtcbiAgICAgIHRoaXMuc2hvd0NvbmNlcHRNb2RhbChjb25jZXB0SWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2V2ZW50VHJpZ2dlcmVkJywgKGV2KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2V2ZW50X2FsZXJ0Jyk7XG4gICAgICB0aGlzLnNob3dFdmVudE1vZGFsKGV2KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdtaWxlc3RvbmVBY2hpZXZlZCcsIChtcykgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtaWxlc3RvbmVfZmFuZmFyZScpO1xuICAgICAgdGhpcy5zaG93QmFubmVyKGBcdTI2MDUgJHttcy50aXRsZX06ICR7bXMubWVzc2FnZX1gKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdiYW5uZXJNZXNzYWdlJywgKG1zZykgPT4ge1xuICAgICAgdGhpcy5zaG93QmFubmVyKG1zZyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignZ2FtZUVuZGVkJywgKHN0YXRlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ21pbGVzdG9uZV9mYW5mYXJlJyk7XG4gICAgICB0aGlzLnNob3dSZXBvcnRDYXJkKHN0YXRlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTW9iaWxlVGFicygpOiB2b2lkIHtcbiAgICB0aGlzLm1vYmlsZVRhYnNFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnBpbGxhci10YWItYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBwaWQgPSBidG4uZGF0YXNldC5waWxsYXIgYXMgUGlsbGFySWQ7XG4gICAgICBjb25zdCBwID0gUElMTEFSUy5maW5kKCh4KSA9PiB4LmlkID09PSBwaWQpITtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHBpZCA9PT0gdGhpcy5hY3RpdmVNb2JpbGVQaWxsYXI7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYWN0aXZlKTtcbiAgICAgIGJ0bi5zdHlsZS5ib3JkZXJDb2xvciA9IGFjdGl2ZSA/IHAuY29sb3IgOiAnJztcbiAgICB9KTtcbiAgICB0aGlzLnBpbGxhcnNHcmlkRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5waWxsYXItcGFuZWwnKS5mb3JFYWNoKChwYW5lbCkgPT4ge1xuICAgICAgcGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnbW9iaWxlLWFjdGl2ZScsIHBhbmVsLmRhdGFzZXQucGlsbGFyID09PSB0aGlzLmFjdGl2ZU1vYmlsZVBpbGxhcik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dCYW5uZXIobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lclRleHQudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMuYmFubmVyVGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmJhbm5lclRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLmJhbm5lclRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCA0NTAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdE1vZGFsKGNvbmNlcHRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IENPTkNFUFRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFjKSByZXR1cm47XG4gICAgdGhpcy5jb25jZXB0VGFnLnRleHRDb250ZW50ID0gYENpdmljIEFjYWRlbXkgXHUyMDIyICR7Yy5jYXRlZ29yeX1gO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gYy50ZXJtO1xuICAgIHRoaXMuY29uY2VwdFBsYWluLnRleHRDb250ZW50ID0gYy5wbGFpbkVuZ2xpc2g7XG4gICAgdGhpcy5jb25jZXB0UmVhbHdvcmxkLnRleHRDb250ZW50ID0gYy5yZWFsV29ybGQ7XG4gICAgdGhpcy5jb25jZXB0SW5nYW1lLnRleHRDb250ZW50ID0gYy5pbkdhbWU7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dFdmVudE1vZGFsKGV2OiBDaXZpY0V2ZW50RGVmKTogdm9pZCB7XG4gICAgdGhpcy5ldmVudFRhZy50ZXh0Q29udGVudCA9IGBZZWFyICR7ZXYueWVhcn0gXHUyMDIyICR7ZXYuY2F0ZWdvcnl9YDtcbiAgICB0aGlzLmV2ZW50VGl0bGUudGV4dENvbnRlbnQgPSBldi50aXRsZTtcbiAgICB0aGlzLmV2ZW50RGVzYy50ZXh0Q29udGVudCA9IGV2LmRlc2NyaXB0aW9uO1xuICAgIHRoaXMuZXZlbnRDaG9pY2VzRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGNob2ljZSBvZiBldi5jaG9pY2VzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZXZlbnQtY2hvaWNlLWJ0bic7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXZlbnQtY2hvaWNlLXRpdGxlXCI+JHtjaG9pY2UudGl0bGV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJldmVudC1jaG9pY2UtZGVzY1wiPiR7Y2hvaWNlLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXZlbnQtY2hvaWNlLWVmZmVjdHNcIj4ke2Nob2ljZS5lZmZlY3RzU3VtbWFyeX08L2Rpdj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncG9saWN5X29uJyk7XG4gICAgICAgIHRoaXMuZXZlbnRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zaW0ucmVzb2x2ZUV2ZW50KGNob2ljZS5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZXZlbnRDaG9pY2VzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gICAgdGhpcy5ldmVudE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3RFbC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2ltLnN0YXRlLnVubG9ja2VkQ29uY2VwdHM7XG4gICAgY29uc3QgYWxsQ29uY2VwdHMgPSBPYmplY3QudmFsdWVzKENPTkNFUFRTKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgYWxsQ29uY2VwdHMpIHtcbiAgICAgIGNvbnN0IGlzVW5sb2NrZWQgPSB1bmxvY2tlZC5pbmNsdWRlcyhjLmlkKTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgaXRlbS5zdHlsZS5vcGFjaXR5ID0gaXNVbmxvY2tlZCA/ICcxJyA6ICcwLjc4JztcbiAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7Yy50ZXJtfSA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMXB4O2NvbG9yOiM1ZWVhZDQ7bWFyZ2luLWxlZnQ6NnB4O1wiPiR7Yy5jYXRlZ29yeX08L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2MucGxhaW5FbmdsaXNofTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0RWwuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1JlcG9ydENhcmQoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGF2ZyA9IE1hdGgucm91bmQodGhpcy5zaW0uZ2V0QXZlcmFnZVBpbGxhclNjb3JlKCkpO1xuICAgIGxldCBncmFkZSA9ICdCJztcbiAgICBsZXQgbGVnYWN5VGl0bGUgPSAnUmVzaWxpZW50IEtub3dsZWRnZSBDaXR5JztcbiAgICBsZXQgc3VtbWFyeSA9ICcnO1xuXG4gICAgaWYgKHN0YXRlLmVuZFJlYXNvbiA9PT0gJ3RydXN0X2NvbGxhcHNlJykge1xuICAgICAgdGhpcy5yZXBvcnRUYWcudGV4dENvbnRlbnQgPSBgVGVybSBFbmRlZCBFYXJseSBcdTIwMjIgWWVhciAke3N0YXRlLnllYXJ9YDtcbiAgICAgIGdyYWRlID0gJ0MnO1xuICAgICAgbGVnYWN5VGl0bGUgPSAnQ2l2aWMgVHJ1c3QgTmVlZHMgUmVidWlsZGluZyc7XG4gICAgICBzdW1tYXJ5ID1cbiAgICAgICAgJ1B1YmxpYyBUcnVzdCBkcm9wcGVkIHRvIDAuIEludmVzdGluZyBlYXJseSBpbiBNZWRpYSBMaXRlcmFjeSBMYWJzLCBPcGVuIFRvd24gSGFsbHMsIGFuZCBQYXJ0aWNpcGF0b3J5IEJ1ZGdldGluZyBrZWVwcyBuZWlnaGJvcmhvb2RzIHVuaXRlZCB0aHJvdWdoIHRvdWdoIHllYXJzLiBSZWFkeSB0byB0cnkgYSBuZXcgdGVybT8nO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuZW5kUmVhc29uID09PSAnaW5zb2x2ZW5jeScpIHtcbiAgICAgIHRoaXMucmVwb3J0VGFnLnRleHRDb250ZW50ID0gYFRlcm0gRW5kZWQgRWFybHkgXHUyMDIyIFllYXIgJHtzdGF0ZS55ZWFyfWA7XG4gICAgICBncmFkZSA9ICdDJztcbiAgICAgIGxlZ2FjeVRpdGxlID0gJ0NpdHkgVHJlYXN1cnkgUmVjb3ZlcnkgTmVlZGVkJztcbiAgICAgIHN1bW1hcnkgPVxuICAgICAgICAnRXh0ZW5kZWQgZGVmaWNpdHMgc3RyYWluZWQgdGhlIENpdHkgVHJlYXN1cnkuIEJhbGFuY2luZyBhbm51YWwgYnVkZ2V0cyBhbmQgZ3Jvd2luZyBQcm9zcGVyaXR5IGVhcmx5IGVuc3VyZXMgc3VzdGFpbmFibGUgZnVuZGluZyBmb3IgYWxsIGZvdXIgcGlsbGFycy4gUmVhZHkgdG8gdHJ5IGEgbmV3IHRlcm0/JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZXBvcnRUYWcudGV4dENvbnRlbnQgPSAnMzAtWWVhciBDaXZpYyBDYXBzdG9uZSBDb21wbGV0ZSEnO1xuICAgICAgaWYgKGF2ZyA+PSA4MiAmJiBzdGF0ZS5tZXRyaWNzLnRyZWFzdXJ5ID49IDIwKSB7XG4gICAgICAgIGdyYWRlID0gJ1MnO1xuICAgICAgICBsZWdhY3lUaXRsZSA9ICdCZWFjb24gb2YgQ2l2aWMgRmxvdXJpc2hpbmcnO1xuICAgICAgICBzdW1tYXJ5ID1cbiAgICAgICAgICAnRXh0cmFvcmRpbmFyeSBsZWFkZXJzaGlwISBZb3UgaGFybW9uaXplZCBtYWNyb2Vjb25vbWljcywgaGlnaC10cnVzdCBjaXZpYyBkaWFsb2d1ZSwgb3BlbiByZXNlYXJjaCwgYW5kIGluY2x1c2l2ZSBkZW1vY3JhY3kgdG8gYnVpbGQgYSByYWRpYW50IDIxc3QtY2VudHVyeSBLbm93bGVkZ2UgQ2l0eS4nO1xuICAgICAgfSBlbHNlIGlmIChhdmcgPj0gNzApIHtcbiAgICAgICAgZ3JhZGUgPSAnQSc7XG4gICAgICAgIGxlZ2FjeVRpdGxlID0gJ1Rocml2aW5nIEtub3dsZWRnZSBNZXRyb3BvbGlzJztcbiAgICAgICAgc3VtbWFyeSA9XG4gICAgICAgICAgJ1dlbGwgZG9uZSwgQ2hpZWYgQ2l2aWMgQXJjaGl0ZWN0ISBLbm93bGVkZ2UgQ2l0eSBmbG91cmlzaGVkIGFjcm9zcyAzMCB5ZWFycyB3aXRoIHN0cm9uZyBwdWJsaWMgZ29vZHMsIGVuZ2FnZWQgcmVzaWRlbnRzLCBhbmQgcmVzaWxpZW50IGNpdmljIGluc3RpdHV0aW9ucy4nO1xuICAgICAgfSBlbHNlIGlmIChhdmcgPj0gNTUpIHtcbiAgICAgICAgZ3JhZGUgPSAnQic7XG4gICAgICAgIGxlZ2FjeVRpdGxlID0gJ1N0ZWFkeSBDaXZpYyBTdGV3YXJkc2hpcCc7XG4gICAgICAgIHN1bW1hcnkgPVxuICAgICAgICAgICdLbm93bGVkZ2UgQ2l0eSBuYXZpZ2F0ZWQgMzAgeWVhcnMgb2YgcmVhbC13b3JsZCBjaGFuZ2UgYW5kIHN0YXllZCBvbiBzb2xpZCBncm91bmQuIE5leHQgdGVybSwgYWltIGZvciBGb3VyLVBpbGxhciBTeW5lcmd5IHRvIHVubG9jayBhIEdvbGRlbiBBZ2UhJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdyYWRlID0gJ0MrJztcbiAgICAgICAgbGVnYWN5VGl0bGUgPSAnRW1lcmdpbmcgQ2l2aWMgRm91bmRhdGlvbic7XG4gICAgICAgIHN1bW1hcnkgPVxuICAgICAgICAgICdZb3UgZ3VpZGVkIEtub3dsZWRnZSBDaXR5IHRvIFllYXIgMzAhIEV4cGVyaW1lbnQgd2l0aCBiYWxhbmNpbmcgYWxsIGZvdXIgY29uc29sZXMgdG9nZXRoZXIgdG8gZ3JvdyBib3RoIHByb3NwZXJpdHkgYW5kIHB1YmxpYyB0cnVzdC4nO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVwb3J0VGl0bGUudGV4dENvbnRlbnQgPSBsZWdhY3lUaXRsZTtcbiAgICB0aGlzLnJlcG9ydEdyYWRlLnRleHRDb250ZW50ID0gZ3JhZGU7XG4gICAgdGhpcy5yZXBvcnRTdW1tYXJ5LnRleHRDb250ZW50ID0gc3VtbWFyeTtcbiAgICB0aGlzLnJlcG9ydEdyaWQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdC1sYWJlbFwiPlByb3NwZXJpdHk8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LXZhbFwiIHN0eWxlPVwiY29sb3I6IHZhcigtLXAtbWFjcm8pO1wiPiR7TWF0aC5yb3VuZChzdGF0ZS5tZXRyaWNzLnByb3NwZXJpdHkpfSAvIDEwMDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LWxhYmVsXCI+UHVibGljIFRydXN0PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdC12YWxcIiBzdHlsZT1cImNvbG9yOiB2YXIoLS1wLWRpYWxvZ3VlKTtcIj4ke01hdGgucm91bmQoc3RhdGUubWV0cmljcy50cnVzdCl9IC8gMTAwPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtbGFiZWxcIj5Jbm5vdmF0aW9uPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdC12YWxcIiBzdHlsZT1cImNvbG9yOiB2YXIoLS1wLXJlc2VhcmNoKTtcIj4ke01hdGgucm91bmQoc3RhdGUubWV0cmljcy5pbm5vdmF0aW9uKX0gLyAxMDA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdC1sYWJlbFwiPkVxdWl0eSAmYW1wOyBJbmNsdXNpb248L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LXZhbFwiIHN0eWxlPVwiY29sb3I6IHZhcigtLXAtZGVtb2NyYWN5KTtcIj4ke01hdGgucm91bmQoc3RhdGUubWV0cmljcy5lcXVpdHkpfSAvIDEwMDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LWxhYmVsXCI+RmluYWwgVHJlYXN1cnk8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LXZhbFwiIHN0eWxlPVwiY29sb3I6IHZhcigtLWdvbGQpO1wiPiQke01hdGgucm91bmQoc3RhdGUubWV0cmljcy50cmVhc3VyeSl9TTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LWxhYmVsXCI+Q2Fwc3RvbmUgU2NvcmU8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LXZhbFwiPiR7c3RhdGUuc2NvcmV9IChCZXN0OiAke3N0YXRlLmhpZ2hTY29yZX0pPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5yZXBvcnRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQnO1xuICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhdGhpcy5hdWRpby5pc011dGVkKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBmb3JtYXREZWx0YShlbDogSFRNTEVsZW1lbnQsIHZhbDogbnVtYmVyLCBpc01vbmV5ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCByb3VuZGVkID0gTWF0aC5yb3VuZCh2YWwgKiAxMCkgLyAxMDtcbiAgICBjb25zdCBzaWduID0gcm91bmRlZCA+IDAgPyAnKycgOiAnJztcbiAgICBlbC50ZXh0Q29udGVudCA9IGlzTW9uZXkgPyBgJHtzaWdufSQke01hdGgucm91bmQocm91bmRlZCl9TWAgOiBgJHtzaWdufSR7cm91bmRlZH1gO1xuICAgIGVsLmNsYXNzTmFtZSA9IGBtZXRyaWMtZGVsdGEgJHtyb3VuZGVkID4gMC4wNSA/ICdwb3MnIDogcm91bmRlZCA8IC0wLjA1ID8gJ25lZycgOiAnZmxhdCd9YDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIC8vIFNjcmVlbiB2aXNpYmlsaXR5XG4gICAgY29uc3Qgb25UaXRsZSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhb25UaXRsZSk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBvblRpdGxlKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcblxuICAgIGlmIChvblRpdGxlKSByZXR1cm47XG5cbiAgICAvLyBZZWFyICYgUHJvZ3Jlc3NcbiAgICB0aGlzLmh1ZFllYXJUZXh0LnRleHRDb250ZW50ID0gYFllYXIgJHtzdGF0ZS55ZWFyfSAvICR7c3RhdGUubWF4WWVhcnN9YDtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxMDAsICgoc3RhdGUueWVhciAtIDEgKyBzdGF0ZS55ZWFyUHJvZ3Jlc3MpIC8gKHN0YXRlLm1heFllYXJzIC0gMSkpICogMTAwKTtcbiAgICB0aGlzLmh1ZFllYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMywgcGN0KX0lYDtcblxuICAgIC8vIEdsb2JhbCBNZXRyaWNzXG4gICAgdGhpcy52YWxQcm9zcGVyaXR5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5tZXRyaWNzLnByb3NwZXJpdHkpfWA7XG4gICAgdGhpcy52YWxUcnVzdC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUubWV0cmljcy50cnVzdCl9YDtcbiAgICB0aGlzLnZhbElubm92YXRpb24udGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRlLm1ldHJpY3MuaW5ub3ZhdGlvbil9YDtcbiAgICB0aGlzLnZhbEVxdWl0eS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUubWV0cmljcy5lcXVpdHkpfWA7XG4gICAgdGhpcy52YWxUcmVhc3VyeS50ZXh0Q29udGVudCA9IGAkJHtNYXRoLnJvdW5kKHN0YXRlLm1ldHJpY3MudHJlYXN1cnkpfU1gO1xuICAgIHRoaXMudmFsVHJlYXN1cnkuc3R5bGUuY29sb3IgPSBzdGF0ZS5tZXRyaWNzLnRyZWFzdXJ5IDwgMCA/ICcjZmY4MDgwJyA6ICcjZmZmZmZmJztcblxuICAgIHRoaXMuZm9ybWF0RGVsdGEodGhpcy5kZWx0YVByb3NwZXJpdHksIHN0YXRlLmRlbHRhcy5wcm9zcGVyaXR5KTtcbiAgICB0aGlzLmZvcm1hdERlbHRhKHRoaXMuZGVsdGFUcnVzdCwgc3RhdGUuZGVsdGFzLnRydXN0KTtcbiAgICB0aGlzLmZvcm1hdERlbHRhKHRoaXMuZGVsdGFJbm5vdmF0aW9uLCBzdGF0ZS5kZWx0YXMuaW5ub3ZhdGlvbik7XG4gICAgdGhpcy5mb3JtYXREZWx0YSh0aGlzLmRlbHRhRXF1aXR5LCBzdGF0ZS5kZWx0YXMuZXF1aXR5KTtcbiAgICB0aGlzLmZvcm1hdERlbHRhKHRoaXMuZGVsdGFUcmVhc3VyeSwgc3RhdGUuZGVsdGFzLnRyZWFzdXJ5LCB0cnVlKTtcblxuICAgIHRoaXMudmFsU3luZXJneS50ZXh0Q29udGVudCA9IHN0YXRlLnN5bmVyZ3lMZXZlbDtcblxuICAgIC8vIFNwZWVkIGJ1dHRvbnNcbiAgICB0aGlzLmJ0blBhdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN0YXRlLnNwZWVkID09PSAwKTtcbiAgICB0aGlzLmJ0blNwZWVkMXguY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUuc3BlZWQgPT09IDEpO1xuICAgIHRoaXMuYnRuU3BlZWQyeC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0ZS5zcGVlZCA9PT0gMik7XG5cbiAgICAvLyBVcGRhdGUgZWFjaCBQaWxsYXIgUGFuZWxcbiAgICBmb3IgKGNvbnN0IHBpbGxhciBvZiBQSUxMQVJTKSB7XG4gICAgICBjb25zdCBzY29yZSA9IE1hdGgucm91bmQodGhpcy5zaW0uZ2V0UGlsbGFyU2NvcmUocGlsbGFyLmlkKSk7XG4gICAgICBjb25zdCBzY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHNjb3JlLXBpbGxhci0ke3BpbGxhci5pZH1gKTtcbiAgICAgIGlmIChzY29yZUVsKSBzY29yZUVsLnRleHRDb250ZW50ID0gYCR7c2NvcmV9YDtcbiAgICAgIGNvbnN0IHRhYlNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdGFiLXNjb3JlLSR7cGlsbGFyLmlkfWApO1xuICAgICAgaWYgKHRhYlNjb3JlRWwpIHRhYlNjb3JlRWwudGV4dENvbnRlbnQgPSBgJHtzY29yZX1gO1xuXG4gICAgICBjb25zdCBidWRnZXRWYWwgPSBzdGF0ZS5idWRnZXRzW3BpbGxhci5pZF07XG4gICAgICBjb25zdCBiRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgYnVkZ2V0LXZhbC0ke3BpbGxhci5pZH1gKTtcbiAgICAgIGlmIChiRWwpIGJFbC50ZXh0Q29udGVudCA9IGAke2J1ZGdldFZhbH0lYDtcbiAgICAgIGNvbnN0IHNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBzbGlkZXItJHtwaWxsYXIuaWR9YCkgYXMgSFRNTElucHV0RWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoc2xpZGVyICYmIE51bWJlcihzbGlkZXIudmFsdWUpICE9PSBidWRnZXRWYWwpIHtcbiAgICAgICAgc2xpZGVyLnZhbHVlID0gU3RyaW5nKGJ1ZGdldFZhbCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHBhbmVsID0gdGhpcy5waWxsYXJzR3JpZEVsLnF1ZXJ5U2VsZWN0b3IoYC5waWxsYXItcGFuZWxbZGF0YS1waWxsYXI9XCIke3BpbGxhci5pZH1cIl1gKTtcbiAgICAgIGlmIChwYW5lbCkge1xuICAgICAgICBwYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdpbGx1bWluYXRlZCcsIHNjb3JlID49IDYyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQb2xpY3kgdG9nZ2xlIHN0YXRlc1xuICAgIHRoaXMucGlsbGFyc0dyaWRFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnBvbGljeS10b2dnbGUnKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IHBpZCA9IGJ0bi5kYXRhc2V0LnBvbGljeSE7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgQm9vbGVhbihzdGF0ZS5hY3RpdmVQb2xpY2llc1twaWRdKSk7XG4gICAgfSk7XG5cbiAgICAvLyBBY3Rpb24gYnV0dG9uIGNvb2xkb3duc1xuICAgIGZvciAoY29uc3QgYWN0IG9mIEFDVElPTlMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMucGlsbGFyc0dyaWRFbC5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PihgLmFjdGlvbi1idG5bZGF0YS1hY3Rpb249XCIke2FjdC5pZH1cIl1gKTtcbiAgICAgIGNvbnN0IG1ldGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgYWN0aW9uLW1ldGEtJHthY3QuaWR9YCk7XG4gICAgICBjb25zdCBjZCA9IHN0YXRlLmFjdGlvbkNvb2xkb3duc1thY3QuaWRdID8/IDA7XG4gICAgICBpZiAoYnRuICYmIG1ldGEpIHtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gY2QgPiAwO1xuICAgICAgICBtZXRhLnRleHRDb250ZW50ID0gY2QgPiAwID8gYCR7Y2R9eSB3YWl0YCA6IGAtJCR7YWN0LmNvc3R9TWA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIEV2ZW50IHN5bmMgKGluIGNhc2UgcmVzdG9yZWQgZnJvbSBzYXZlKVxuICAgIGlmIChzdGF0ZS5hY3RpdmVFdmVudElkICYmIHRoaXMuZXZlbnRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICBjb25zdCBldiA9IENJVklDX0VWRU5UUy5maW5kKChlKSA9PiBlLmlkID09PSBzdGF0ZS5hY3RpdmVFdmVudElkKTtcbiAgICAgIGlmIChldikgdGhpcy5zaG93RXZlbnRNb2RhbChldik7XG4gICAgfVxuXG4gICAgLy8gVHV0b3JpYWwgY2FyZCByZW5kZXJpbmdcbiAgICBpZiAoc3RhdGUudHV0b3JpYWxTdGVwID49IDAgJiYgc3RhdGUudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50dXRTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBgU3RlcCAke3N0YXRlLnR1dG9yaWFsU3RlcCArIDF9IG9mICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgICB0aGlzLnR1dFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICAgIHRoaXMudHV0VGV4dC50ZXh0Q29udGVudCA9IHN0ZXAudGV4dDtcbiAgICAgIHRoaXMuYnRuVHV0UHJldi5zdHlsZS52aXNpYmlsaXR5ID0gc3RhdGUudHV0b3JpYWxTdGVwID09PSAwID8gJ2hpZGRlbicgOiAndmlzaWJsZSc7XG4gICAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPVxuICAgICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnU3RhcnQgR292ZXJuaW5nIScgOiAnTmV4dCc7XG5cbiAgICAgIHRoaXMucGlsbGFyc0dyaWRFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnBpbGxhci1wYW5lbCcpLmZvckVhY2goKHBhbmVsKSA9PiB7XG4gICAgICAgIHBhbmVsLmNsYXNzTGlzdC50b2dnbGUoXG4gICAgICAgICAgJ3R1dG9yaWFsLWhpZ2hsaWdodCcsXG4gICAgICAgICAgQm9vbGVhbihzdGVwLmhpZ2hsaWdodFBpbGxhciAmJiBwYW5lbC5kYXRhc2V0LnBpbGxhciA9PT0gc3RlcC5oaWdobGlnaHRQaWxsYXIpXG4gICAgICAgICk7XG4gICAgICB9KTtcbiAgICAgIGlmIChzdGVwLmhpZ2hsaWdodFBpbGxhcikge1xuICAgICAgICB0aGlzLmFjdGl2ZU1vYmlsZVBpbGxhciA9IHN0ZXAuaGlnaGxpZ2h0UGlsbGFyO1xuICAgICAgICB0aGlzLnVwZGF0ZU1vYmlsZVRhYnMoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnBpbGxhcnNHcmlkRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5waWxsYXItcGFuZWwnKS5mb3JFYWNoKChwYW5lbCkgPT4ge1xuICAgICAgICBwYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxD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
