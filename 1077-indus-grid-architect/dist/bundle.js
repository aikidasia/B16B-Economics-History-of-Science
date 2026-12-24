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

  // ../tmp/pf-build-phaser-shim-LnMWvQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-LnMWvQ/phaser-global-shim.cjs"(exports, module) {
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
  var AudioController = class {
    manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: "indus_grid_architect_muted",
      defaultSfxMinGapMs: 45
    });
    loaded = false;
    bgmStarted = false;
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_indus.mp3",
        brick: "assets/audio/sfx_brick.wav",
        drain: "assets/audio/sfx_drain_place.wav",
        ripple: "assets/audio/sfx_water_ripple.wav",
        alert: "assets/audio/sfx_silt_alert.wav",
        celebrate: "assets/audio/sfx_celebrate.wav",
        weight_ok: "assets/audio/sfx_weight_ok.wav",
        weight_err: "assets/audio/sfx_weight_err.wav",
        click: "assets/audio/sfx_ui_click.wav"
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
        volume: opts?.volume ?? 0.85,
        jitter: opts?.jitter ?? 0.06
      });
    }
    toggleMute() {
      this.manager.unlock();
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var audio = new AudioController();

  // src/scenes/CityScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/education.ts
  var EDU_CARDS = {
    elevation_drains: {
      id: "elevation_drains",
      tag: "Gravity & Hydraulics",
      title: "Gravity-Fed Covered Brick Drains",
      body: "Water always flows downhill! In Mohenjo-Daro, engineers used bronze plumb lines and brick channels sloped toward the river so household wastewater flowed smoothly from higher terraces down to riverbank outlets\u2014no pumps needed.",
      realWorld: "Modern city storm drains and sewer pipes still rely on gravity slopes calculated by civil engineers so wastewater flows naturally without expensive electric pumps."
    },
    silt_blockage: {
      id: "silt_blockage",
      tag: "Sanitation Maintenance",
      title: "Silt Blockages & Junction Boxes",
      body: "When mud and silt collect inside a brick junction box, wastewater backs up and releases warning vapor clouds. Tap any steaming junction box with the Inspect / Clear tool to scoop out the silt and restore clean indigo water flow!",
      realWorld: "Harappan cities invented removable brick inspection covers\u2014just like modern street manholes\u2014so city workers could safely clear clogs without digging up the whole street."
    },
    well_contamination: {
      id: "well_contamination",
      tag: "Public Health",
      title: "Wells & Upstream Pollution Tracing",
      body: "A residential well turned murky! When a nearby uphill drain backs up, dirty water can seep into clean well water. Tap the murky well with Inspect / Clear to trace upstream to the clogged drain, then clear the blockage to restore fresh drinking water.",
      realWorld: "Protecting drinking water from sewage leaks is one of the most important jobs in public health\u2014known today as watershed and groundwater protection."
    },
    great_bath: {
      id: "great_bath",
      tag: "Civic Architecture",
      title: "The Great Bath of Mohenjo-Daro",
      body: "Mohenjo-Daro\u2019s famous Great Bath was a waterproofed brick pool where citizens gathered to bathe and socialize. Connect your Great Bath to both a flowing downhill drain and a clean nearby well so visitor queues stay happy and Civic Health soars!",
      realWorld: "Instead of giant royal palaces, Indus cities invested in shared public water infrastructure\u2014showing how clean public spaces strengthen an entire community."
    },
    trade_weights: {
      id: "trade_weights",
      tag: "Mathematics & Fair Trade",
      title: "Standardized Stone Trade Weights",
      body: "Across hundreds of miles of the Indus Valley, merchants used identical polished chert stone cubes in exact doubling ratios (1, 2, 4, 8, 16). Inspect market stalls and balance the scale to verify fair trade and earn civic Reputation!",
      realWorld: "Standardized weights and measurements (like grams, kilograms, and meters today) let people from different towns trade honestly without arguments."
    },
    district_celebration: {
      id: "district_celebration",
      tag: "Civic Pride",
      title: "Pristine District Celebration!",
      body: "Your neighborhood has spotless right-angle streets, flowing gravity drains, clean water, and fair markets! Citizens are gathering in the Central Square with marigold petals and bronze chimes to celebrate your urban planning.",
      realWorld: "Well-planned cities with clean water and sanitation support larger, healthier communities\u2014a lesson Mohenjo-Daro pioneered over 4,000 years ago."
    }
  };
  var DISTRICT_MILESTONES = [
    {
      index: 0,
      name: "District 1: Riverfront Quarter",
      targetHouses: 4,
      targetBaths: 0,
      targetVerifiedStalls: 1,
      rewardRep: 100,
      rewardBricks: 80
    },
    {
      index: 1,
      name: "District 2: Terrace & Great Bath",
      targetHouses: 7,
      targetBaths: 1,
      targetVerifiedStalls: 2,
      rewardRep: 150,
      rewardBricks: 100
    },
    {
      index: 2,
      name: "District 3: Grand Mohenjo-Daro",
      targetHouses: 11,
      targetBaths: 2,
      targetVerifiedStalls: 3,
      rewardRep: 250,
      rewardBricks: 120
    }
  ];
  var TOOL_COSTS = {
    street: 5,
    house: 15,
    drain: 8,
    well: 20,
    great_bath: 40,
    inspect: 0,
    demolish: 0
  };
  var TRADE_GOODS_CATALOG = [
    { name: "Barley Sack", target: 6 },
    { name: "Cotton Bale", target: 10 },
    { name: "Carnelian Beads", target: 7 },
    { name: "Sesame Oil Jar", target: 12 },
    { name: "Copper Ingot", target: 14 },
    { name: "Terracotta Spice Pot", target: 5 },
    { name: "Indigo Dye Bundle", target: 9 }
  ];

  // src/simulation.ts
  var GRID_ROWS = 12;
  var GRID_COLS = 12;
  var TUTORIAL_STEPS = [
    {
      stepIndex: 0,
      totalSteps: 5,
      title: "Lay a Right-Angle Grid Street",
      body: "Select Street below and tap the glowing plateau tile (Elevation 3) to extend Mohenjo-Daro\u2019s neat grid.",
      requiredTool: "street",
      highlightTile: { row: 2, col: 6 }
    },
    {
      stepIndex: 1,
      totalSteps: 5,
      title: "Build a Mud-Brick House",
      body: "Now select House and place a home next to your new street on the glowing tile.",
      requiredTool: "house",
      highlightTile: { row: 2, col: 7 }
    },
    {
      stepIndex: 2,
      totalSteps: 5,
      title: "Connect a Gravity-Fed Brick Drain",
      body: "Water flows downhill from Elevation 3 -> 2 -> 1 -> 0! Select Brick Drain and tap the glowing tile to link your house downhill to the river.",
      requiredTool: "drain",
      highlightTile: { row: 3, col: 7 }
    },
    {
      stepIndex: 3,
      totalSteps: 5,
      title: "Clear a Silt Blockage",
      body: "A junction box is steaming with trapped wastewater! Select Inspect / Clear and tap the steaming drain to scoop out the silt.",
      requiredTool: "inspect",
      highlightTile: { row: 5, col: 7 }
    },
    {
      stepIndex: 4,
      totalSteps: 5,
      title: "Verify Standardized Trade Weights",
      body: "Tap the glowing Market Stall in the lower square to inspect the merchant\u2019s cubical stone weights and earn Reputation!",
      requiredTool: "inspect",
      highlightTile: { row: 6, col: 6 }
    }
  ];
  var CitySimulation = class extends eventemitter3_default {
    grid = [];
    screen = "title";
    selectedTool = "street";
    showElevation = true;
    civicHealth = 86;
    reputation = 100;
    population = 24;
    bricks = 160;
    districtIndex = 0;
    celebrationTimer = 0;
    tutorialActive = true;
    tutorialStep = 0;
    activeWeightChallenge = null;
    lastFocusTile = { row: 4, col: 5 };
    seenEduCards = /* @__PURE__ */ new Set();
    siltTimer = 0;
    incomeTimer = 0;
    bathTimer = 0;
    stallRefreshTimer = 0;
    tradeCatalogCursor = 0;
    paused = false;
    constructor() {
      super();
      this.resetWorld();
    }
    resetWorld() {
      this.grid = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        const rowArr = [];
        for (let c = 0; c < GRID_COLS; c++) {
          const elevation = r <= 2 ? 3 : r <= 5 ? 2 : r <= 8 ? 1 : 0;
          const isRiver = r >= 10;
          rowArr.push({
            row: r,
            col: c,
            elevation,
            kind: isRiver ? "river" : "empty",
            hasDrain: false,
            isOutlet: false,
            siltBlocked: false,
            drainState: "none",
            flowTarget: null,
            drained: false,
            hasCleanWater: false,
            wellContaminated: false,
            pollutionSource: null,
            bathQueue: 0,
            bathClean: false,
            stallNeedsCheck: false,
            stallVerified: false,
            stallChallengeTarget: 6,
            stallGoodsName: "Barley Sack"
          });
        }
        this.grid.push(rowArr);
      }
      this.grid[4][5].kind = "central_square";
      for (let r = 1; r <= 9; r++) {
        if (r !== 4) this.grid[r][5].kind = "street";
      }
      for (let c = 2; c <= 8; c++) {
        if (c !== 5) this.grid[4][c].kind = "street";
      }
      this.grid[2][4].kind = "house";
      this.grid[3][4].kind = "house";
      for (let r = 2; r <= 9; r++) {
        this.grid[r][4].hasDrain = true;
        if (r === 9) this.grid[r][4].isOutlet = true;
      }
      for (let r = 4; r <= 9; r++) {
        this.grid[r][7].hasDrain = true;
        if (r === 9) this.grid[r][7].isOutlet = true;
      }
      this.grid[3][6].kind = "well";
      this.seedMarketStall(6, 6, true);
      const palmCoords = [
        [9, 1],
        [9, 2],
        [9, 9],
        [9, 10],
        [0, 1],
        [0, 10]
      ];
      for (const [pr, pc] of palmCoords) {
        if (this.grid[pr][pc].kind === "empty") {
          this.grid[pr][pc].kind = "palm";
        }
      }
      this.civicHealth = 86;
      this.reputation = 100;
      this.bricks = 160;
      this.districtIndex = 0;
      this.celebrationTimer = 0;
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.selectedTool = "street";
      this.activeWeightChallenge = null;
      this.seenEduCards.clear();
      this.siltTimer = 0;
      this.incomeTimer = 0;
      this.bathTimer = 0;
      this.stallRefreshTimer = 0;
      this.tradeCatalogCursor = 1;
      this.recomputeSanitation();
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
    }
    seedMarketStall(r, c, needsCheck) {
      const tile = this.grid[r][c];
      const item = TRADE_GOODS_CATALOG[this.tradeCatalogCursor % TRADE_GOODS_CATALOG.length];
      this.tradeCatalogCursor++;
      tile.kind = "market_stall";
      tile.stallNeedsCheck = needsCheck;
      tile.stallVerified = !needsCheck;
      tile.stallChallengeTarget = item.target;
      tile.stallGoodsName = item.name;
    }
    startGame() {
      this.screen = "playing";
      this.emit("stateChanged", this.getSnapshot());
    }
    setPaused(p) {
      this.paused = p;
    }
    setTool(tool) {
      this.selectedTool = tool;
      this.emit("sfx", "click");
      this.emit("stateChanged", this.getSnapshot());
    }
    toggleElevation() {
      this.showElevation = !this.showElevation;
      this.emit("sfx", "click");
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
      return this.showElevation;
    }
    skipTutorial() {
      if (!this.tutorialActive) return;
      this.tutorialActive = false;
      this.emit("sfx", "click");
      this.emit("toast", "Tutorial skipped \u2014 build and expand Mohenjo-Daro freely!", "info");
      this.emit("stateChanged", this.getSnapshot());
    }
    getCurrentTutorialStep() {
      if (!this.tutorialActive || this.tutorialStep >= TUTORIAL_STEPS.length) {
        return null;
      }
      return TUTORIAL_STEPS[this.tutorialStep];
    }
    triggerEduCardOnce(id) {
      if (this.seenEduCards.has(id)) return;
      this.seenEduCards.add(id);
      this.emit("showEduCard", EDU_CARDS[id]);
    }
    getTile(row, col) {
      if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return null;
      return this.grid[row][col];
    }
    getNeighbors(row, col) {
      const out = [];
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1]
      ];
      for (const [dr, dc] of dirs) {
        const n = this.getTile(row + dr, col + dc);
        if (n) out.push(n);
      }
      return out;
    }
    interactTile(row, col) {
      const tile = this.getTile(row, col);
      if (!tile || this.screen !== "playing") return false;
      this.lastFocusTile = { row, col };
      if (tile.kind === "river") {
        this.emit("toast", "That is the indigo Indus River! Place drain outlets on the Riverbank (Elevation 0).", "info");
        return false;
      }
      if (tile.siltBlocked && this.selectedTool !== "demolish") {
        return this.clearSilt(tile);
      }
      if (tile.kind === "market_stall" && tile.stallNeedsCheck && this.selectedTool !== "demolish") {
        this.openStallInspection(tile);
        return true;
      }
      switch (this.selectedTool) {
        case "inspect":
          return this.inspectTile(tile);
        case "street":
          return this.placeStreet(tile);
        case "house":
          return this.placeHouse(tile);
        case "drain":
          return this.placeDrain(tile);
        case "well":
          return this.placeWell(tile);
        case "great_bath":
          return this.placeGreatBath(tile);
        case "demolish":
          return this.demolishTile(tile);
      }
    }
    spendBricks(cost) {
      if (this.bricks < cost) {
        this.emit("toast", `Need ${cost} Clay Bricks! Verified stalls and drained houses earn bricks.`, "warn");
        this.emit("sfx", "weight_err");
        return false;
      }
      this.bricks -= cost;
      return true;
    }
    placeStreet(tile) {
      if (tile.kind !== "empty" && tile.kind !== "palm") {
        this.emit("toast", "Choose an open tile for a mud-brick grid street.", "info");
        return false;
      }
      if (!this.spendBricks(TOOL_COSTS.street)) return false;
      tile.kind = "street";
      this.recomputeSanitation();
      this.emit("sfx", "brick");
      this.emit("tileEffect", tile.row, tile.col, "place");
      if (this.tutorialActive && this.tutorialStep === 0) {
        this.advanceTutorial();
      }
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    placeHouse(tile) {
      if (tile.kind !== "empty" && tile.kind !== "palm") {
        this.emit("toast", "Build houses on open earthen tiles.", "info");
        return false;
      }
      if (tile.row === 9) {
        this.emit("toast", "Keep the Riverbank (Elevation 0) clear for streets and drain outlets!", "warn");
        return false;
      }
      if (!this.spendBricks(TOOL_COSTS.house)) return false;
      tile.kind = "house";
      this.recomputeSanitation();
      this.emit("sfx", "brick");
      this.emit("tileEffect", tile.row, tile.col, "place");
      if (!tile.drained) {
        this.emit("toast", "House built! Connect a downhill Covered Brick Drain to keep it spotless.", "info");
      } else {
        this.emit("toast", "House built and connected to flowing drainage!", "good");
      }
      if (this.tutorialActive && this.tutorialStep === 1) {
        this.advanceTutorial();
      }
      this.checkMilestones();
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    placeDrain(tile) {
      if (tile.hasDrain) {
        this.emit("toast", "A covered brick drain is already built here.", "info");
        return false;
      }
      if (tile.kind === "central_square") {
        this.emit("toast", "Route drains around the Central Civic Square.", "info");
        return false;
      }
      if (!this.spendBricks(TOOL_COSTS.drain)) return false;
      tile.hasDrain = true;
      tile.isOutlet = tile.row === 9;
      this.recomputeSanitation();
      this.emit("sfx", "drain");
      this.emit("tileEffect", tile.row, tile.col, tile.drainState === "flowing" ? "ripple" : "place");
      if (tile.drainState === "flowing") {
        this.emit("sfx", "ripple");
        this.emit("toast", "Clean downhill flow connected to the Indus River!", "good");
      } else {
        this.emit("toast", "Drain placed! Extend it downhill to Elevation 0 (Riverbank) so water flows.", "info");
      }
      this.triggerEduCardOnce("elevation_drains");
      if (this.tutorialActive && this.tutorialStep === 2) {
        if (tile.drainState === "flowing" || tile.row === 3 && tile.col === 7) {
          this.advanceTutorial();
          const blockageTile = this.grid[5][7];
          if (blockageTile.hasDrain) {
            blockageTile.siltBlocked = true;
            this.recomputeSanitation();
            this.emit("sfx", "alert");
            this.triggerEduCardOnce("silt_blockage");
          }
        }
      }
      this.checkMilestones();
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    placeWell(tile) {
      if (tile.kind !== "empty" && tile.kind !== "palm") {
        this.emit("toast", "Place residential wells on open earthen tiles.", "info");
        return false;
      }
      if (tile.row === 9) {
        this.emit("toast", "Build wells on higher terraces (Elevation 1\u20133) for clean groundwater.", "info");
        return false;
      }
      if (!this.spendBricks(TOOL_COSTS.well)) return false;
      tile.kind = "well";
      this.recomputeSanitation();
      this.emit("sfx", "brick");
      this.emit("tileEffect", tile.row, tile.col, "ripple");
      this.emit("toast", "Residential Well dug! Supplies fresh water to nearby homes & baths.", "good");
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    placeGreatBath(tile) {
      if (tile.kind !== "empty" && tile.kind !== "palm") {
        this.emit("toast", "Choose an open earthen tile for the communal Great Bath.", "info");
        return false;
      }
      if (tile.row === 9) {
        this.emit("toast", "Build the Great Bath on Elevation 1\u20133 so wastewater can drain downhill.", "warn");
        return false;
      }
      if (!this.spendBricks(TOOL_COSTS.great_bath)) return false;
      tile.kind = "great_bath";
      tile.bathQueue = 2;
      this.recomputeSanitation();
      this.emit("sfx", "brick");
      this.emit("tileEffect", tile.row, tile.col, "place");
      this.triggerEduCardOnce("great_bath");
      if (tile.bathClean) {
        this.emit("toast", "Great Bath opened! Clean water & drains keep citizens thriving.", "good");
      } else {
        this.emit("toast", "Great Bath built! Connect a flowing drain & nearby clean well to serve visitors.", "warn");
      }
      this.checkMilestones();
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    demolishTile(tile) {
      if (tile.kind === "central_square" || tile.kind === "market_stall") {
        this.emit("toast", "Civic landmarks and market stalls cannot be demolished.", "warn");
        return false;
      }
      let changed = false;
      if (tile.kind !== "empty") {
        const refund = Math.floor((TOOL_COSTS[tile.kind] ?? 6) * 0.5);
        tile.kind = "empty";
        tile.bathQueue = 0;
        this.bricks += refund;
        changed = true;
      } else if (tile.hasDrain) {
        tile.hasDrain = false;
        tile.isOutlet = false;
        tile.siltBlocked = false;
        this.bricks += 4;
        changed = true;
      }
      if (!changed) return false;
      this.recomputeSanitation();
      this.emit("sfx", "brick");
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    clearSilt(tile) {
      tile.siltBlocked = false;
      const prevContaminated = this.countContaminatedWells();
      this.recomputeSanitation();
      const newContaminated = this.countContaminatedWells();
      this.reputation += 15;
      this.bricks += 10;
      this.emit("sfx", "ripple");
      this.emit("tileEffect", tile.row, tile.col, "ripple");
      if (newContaminated < prevContaminated) {
        this.reputation += 20;
        this.emit("toast", "Upstream blockage cleared! Polluted well water is clean again (+35 Rep)!", "good");
      } else {
        this.emit("toast", "Silt cleared! Clean indigo water ripples downhill (+15 Rep).", "good");
      }
      if (this.tutorialActive && this.tutorialStep === 3) {
        this.advanceTutorial();
        this.triggerEduCardOnce("trade_weights");
      }
      this.checkMilestones();
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    inspectTile(tile) {
      if (tile.siltBlocked) {
        return this.clearSilt(tile);
      }
      if (tile.kind === "market_stall") {
        if (tile.stallNeedsCheck) {
          this.openStallInspection(tile);
        } else {
          this.emit("toast", "This merchant stall carries the golden Harappan weight seal!", "good");
        }
        return true;
      }
      if (tile.kind === "well") {
        if (tile.wellContaminated && tile.pollutionSource) {
          this.emit("tracePollution", { row: tile.row, col: tile.col }, tile.pollutionSource);
          this.emit(
            "toast",
            `Contaminated Well! Follow the dashed trace upstream to clear the blocked drain!`,
            "warn"
          );
          this.emit("sfx", "alert");
        } else {
          this.emit("toast", "Clean Residential Well \u2014 supplying fresh water to nearby homes.", "good");
          this.emit("sfx", "click");
        }
        return true;
      }
      if (tile.kind === "great_bath") {
        if (tile.bathClean) {
          this.emit("toast", `Great Bath is spotless! ${tile.bathQueue} citizens enjoying clean water.`, "good");
        } else {
          const missing = !tile.drained ? "a flowing downhill drain" : "a clean nearby well";
          this.emit("toast", `Great Bath needs ${missing} to clear the visitor queue (${tile.bathQueue} waiting).`, "warn");
        }
        this.emit("sfx", "click");
        return true;
      }
      if (tile.kind === "house") {
        const status = tile.drained ? "Connected to flowing drain" : "Needs a downhill Brick Drain!";
        this.emit("toast", `Mud-Brick House (Elev ${tile.elevation}): ${status}`, tile.drained ? "good" : "warn");
        this.emit("sfx", "click");
        return true;
      }
      this.emit("toast", `Elevation Tier ${tile.elevation} \u2014 water flows from higher numbers to 0 (Riverbank).`, "info");
      this.emit("sfx", "click");
      return true;
    }
    openStallInspection(tile) {
      this.triggerEduCardOnce("trade_weights");
      this.activeWeightChallenge = {
        row: tile.row,
        col: tile.col,
        goodsName: tile.stallGoodsName,
        targetUnits: tile.stallChallengeTarget,
        currentUnits: 0
      };
      this.emit("sfx", "click");
      this.emit("openWeightCheck", { ...this.activeWeightChallenge });
    }
    addWeightToScale(units) {
      const ch = this.activeWeightChallenge;
      if (!ch) return { status: "under", challenge: null };
      ch.currentUnits += units;
      if (ch.currentUnits === ch.targetUnits) {
        const tile = this.getTile(ch.row, ch.col);
        if (tile && tile.kind === "market_stall") {
          tile.stallNeedsCheck = false;
          tile.stallVerified = true;
        }
        this.reputation += 25;
        this.bricks += 30;
        this.emit("sfx", "weight_ok");
        this.emit("tileEffect", ch.row, ch.col, "seal");
        this.emit("toast", `Weights Verified (${ch.targetUnits} units)! +25 Reputation & +30 Bricks!`, "good");
        if (this.tutorialActive && this.tutorialStep === 4) {
          this.advanceTutorial();
        }
        this.activeWeightChallenge = null;
        this.recomputeSanitation();
        this.checkMilestones();
        this.emit("gridChanged");
        this.emit("stateChanged", this.getSnapshot());
        return { status: "exact", challenge: ch };
      }
      if (ch.currentUnits > ch.targetUnits) {
        this.emit("sfx", "weight_err");
        return { status: "over", challenge: { ...ch } };
      }
      this.emit("sfx", "click");
      return { status: "under", challenge: { ...ch } };
    }
    resetWeightScale() {
      if (!this.activeWeightChallenge) return null;
      this.activeWeightChallenge.currentUnits = 0;
      this.emit("sfx", "click");
      return { ...this.activeWeightChallenge };
    }
    closeWeightScale() {
      this.activeWeightChallenge = null;
    }
    advanceTutorial() {
      this.tutorialStep++;
      if (this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.tutorialActive = false;
        this.reputation += 35;
        this.bricks += 35;
        this.emit("sfx", "celebrate");
        this.emit("toast", "Tutorial Complete! Expand Mohenjo-Daro to trigger a District Celebration!", "good");
      } else {
        const next = TUTORIAL_STEPS[this.tutorialStep];
        if (next.requiredTool) {
          this.selectedTool = next.requiredTool;
        }
      }
      this.emit("stateChanged", this.getSnapshot());
    }
    recomputeSanitation() {
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          t.drainState = "none";
          t.flowTarget = null;
          t.drained = false;
          t.hasCleanWater = false;
          t.wellContaminated = false;
          t.pollutionSource = null;
          t.bathClean = false;
        }
      }
      const queue = [];
      for (let c = 0; c < GRID_COLS; c++) {
        const outlet = this.grid[9][c];
        if (outlet.hasDrain) {
          outlet.isOutlet = true;
          if (outlet.siltBlocked) {
            outlet.drainState = "blocked";
          } else {
            outlet.drainState = "flowing";
            outlet.flowTarget = { row: 10, col: c };
            queue.push(outlet);
          }
        }
      }
      while (queue.length > 0) {
        const curr = queue.shift();
        for (const nb of this.getNeighbors(curr.row, curr.col)) {
          if (!nb.hasDrain || nb.drainState !== "none") continue;
          if (curr.elevation <= nb.elevation) {
            if (nb.siltBlocked) {
              nb.drainState = "blocked";
            } else {
              nb.drainState = "flowing";
              nb.flowTarget = { row: curr.row, col: curr.col };
              queue.push(nb);
            }
          }
        }
      }
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          if (!t.hasDrain) continue;
          if (t.siltBlocked) {
            t.drainState = "blocked";
          } else if (t.drainState === "none") {
            t.drainState = "backed_up";
          }
        }
      }
      const problemDrains = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          if (t.drainState === "blocked" || t.drainState === "backed_up") {
            problemDrains.push(t);
          }
        }
      }
      const cleanWells = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          if (t.kind !== "well") continue;
          let nearestSource = null;
          let bestDist = 999;
          for (const d of problemDrains) {
            const dist = Math.abs(d.row - t.row) + Math.abs(d.col - t.col);
            if (dist <= 2 && d.elevation >= t.elevation - 1 && dist < bestDist) {
              bestDist = dist;
              nearestSource = d;
            }
          }
          if (nearestSource) {
            t.wellContaminated = true;
            t.pollutionSource = { row: nearestSource.row, col: nearestSource.col };
          } else {
            t.wellContaminated = false;
            t.pollutionSource = null;
            cleanWells.push(t);
          }
        }
      }
      let totalHouses = 0;
      let drainedHouses = 0;
      let totalBaths = 0;
      let cleanBaths = 0;
      let verifiedStalls = 0;
      let blockedCount = 0;
      let contaminatedWells = 0;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          if (t.drainState === "blocked") blockedCount++;
          if (t.kind === "well" && t.wellContaminated) contaminatedWells++;
          if (t.kind === "market_stall" && t.stallVerified) verifiedStalls++;
          if (t.kind === "house" || t.kind === "great_bath") {
            const candidates = [t, ...this.getNeighbors(r, c)];
            t.drained = candidates.some(
              (n) => n.hasDrain && n.drainState === "flowing" && n.elevation <= t.elevation
            );
            t.hasCleanWater = cleanWells.some(
              (w) => Math.abs(w.row - r) + Math.abs(w.col - c) <= 3
            );
            if (t.kind === "house") {
              totalHouses++;
              if (t.drained) drainedHouses++;
            } else {
              totalBaths++;
              t.bathClean = t.drained && t.hasCleanWater;
              if (t.bathClean) cleanBaths++;
            }
          }
        }
      }
      const drainRatio = totalHouses > 0 ? drainedHouses / totalHouses : 1;
      let health = 60 + Math.round(drainRatio * 28);
      health += cleanBaths * 8;
      health += verifiedStalls * 4;
      health -= blockedCount * 10;
      health -= contaminatedWells * 14;
      if (totalBaths > cleanBaths) {
        health -= (totalBaths - cleanBaths) * 8;
      }
      this.civicHealth = Math.max(15, Math.min(100, health));
      this.population = totalHouses * 12 + cleanBaths * 18;
    }
    countContaminatedWells() {
      let n = 0;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (this.grid[r][c].kind === "well" && this.grid[r][c].wellContaminated) n++;
        }
      }
      return n;
    }
    checkMilestones() {
      const milestone = DISTRICT_MILESTONES[this.districtIndex];
      if (!milestone) return;
      const snap = this.getSnapshot();
      const allHousesDrained = snap.housesBuilt >= milestone.targetHouses && snap.drainedHouses === snap.housesBuilt;
      const bathsOk = snap.bathsBuilt >= milestone.targetBaths;
      const stallsOk = snap.verifiedStalls >= milestone.targetVerifiedStalls;
      const cleanCity = snap.blockedDrains === 0 && snap.contaminatedWells === 0;
      if (allHousesDrained && bathsOk && stallsOk && cleanCity) {
        this.reputation += milestone.rewardRep;
        this.bricks += milestone.rewardBricks;
        this.celebrationTimer = 6.5;
        this.districtIndex = Math.min(DISTRICT_MILESTONES.length, this.districtIndex + 1);
        this.emit("sfx", "celebrate");
        this.emit("tileEffect", 4, 5, "celebrate");
        this.emit(
          "toast",
          `${milestone.name} Complete! Civic Celebration in Central Square (+${milestone.rewardRep} Rep)!`,
          "good"
        );
        this.triggerEduCardOnce("district_celebration");
        if (this.districtIndex === 1 && this.grid[6][3].kind === "empty") {
          this.seedMarketStall(6, 3, true);
        } else if (this.districtIndex === 2 && this.grid[7][8].kind === "empty") {
          this.seedMarketStall(7, 8, true);
        }
      }
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.paused) return;
      if (this.celebrationTimer > 0) {
        this.celebrationTimer = Math.max(0, this.celebrationTimer - dtSeconds);
      }
      this.incomeTimer += dtSeconds;
      if (this.incomeTimer >= 6) {
        this.incomeTimer = 0;
        const snap = this.getSnapshot();
        const earned = Math.max(6, snap.drainedHouses * 3 + snap.verifiedStalls * 4);
        this.bricks += earned;
        this.emit("stateChanged", this.getSnapshot());
      }
      this.bathTimer += dtSeconds;
      if (this.bathTimer >= 4) {
        this.bathTimer = 0;
        let changed = false;
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < GRID_COLS; c++) {
            const t = this.grid[r][c];
            if (t.kind !== "great_bath") continue;
            if (t.bathClean) {
              t.bathQueue = Math.max(1, Math.min(3, t.bathQueue + (Math.random() > 0.5 ? 1 : -1)));
              this.reputation += 2;
            } else {
              t.bathQueue = Math.min(6, t.bathQueue + 1);
            }
            changed = true;
          }
        }
        if (changed) {
          this.emit("gridChanged");
          this.emit("stateChanged", this.getSnapshot());
        }
      }
      if (!this.tutorialActive) {
        this.siltTimer += dtSeconds;
        if (this.siltTimer >= 26) {
          this.siltTimer = 0;
          this.spawnRandomSiltBlockage();
        }
        this.stallRefreshTimer += dtSeconds;
        if (this.stallRefreshTimer >= 34) {
          this.stallRefreshTimer = 0;
          const stalls = [];
          for (let r = 0; r < GRID_ROWS; r++) {
            for (let c = 0; c < GRID_COLS; c++) {
              const t = this.grid[r][c];
              if (t.kind === "market_stall" && !t.stallNeedsCheck) stalls.push(t);
            }
          }
          if (stalls.length > 0) {
            const pick = stalls[Math.floor(Math.random() * stalls.length)];
            const item = TRADE_GOODS_CATALOG[this.tradeCatalogCursor % TRADE_GOODS_CATALOG.length];
            this.tradeCatalogCursor++;
            pick.stallNeedsCheck = true;
            pick.stallGoodsName = item.name;
            pick.stallChallengeTarget = item.target;
            this.emit("toast", `A merchant brought new ${item.name} \u2014 inspect their stone weights!`, "info");
            this.emit("gridChanged");
          }
        }
      }
    }
    spawnRandomSiltBlockage() {
      const candidates = [];
      let existingBlocked = 0;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          if (t.siltBlocked) existingBlocked++;
          if (t.hasDrain && t.drainState === "flowing" && r >= 2 && r <= 8) {
            candidates.push(t);
          }
        }
      }
      if (existingBlocked >= 2 || candidates.length === 0) return;
      let target = candidates[Math.floor(Math.random() * candidates.length)];
      if (!this.seenEduCards.has("well_contamination")) {
        const nearWell = candidates.find(
          (d) => this.grid.some(
            (row) => row.some(
              (w) => w.kind === "well" && Math.abs(w.row - d.row) + Math.abs(w.col - d.col) <= 2 && d.elevation >= w.elevation - 1
            )
          )
        );
        if (nearWell) target = nearWell;
      }
      target.siltBlocked = true;
      this.recomputeSanitation();
      this.emit("sfx", "alert");
      this.emit("tileEffect", target.row, target.col, "warn");
      if (this.countContaminatedWells() > 0) {
        this.triggerEduCardOnce("well_contamination");
        this.emit("toast", "Warning: A backed-up drain contaminated a nearby Well! Trace upstream to clear it.", "warn");
      } else {
        this.triggerEduCardOnce("silt_blockage");
        this.emit("toast", "Silt clogged a brick junction box! Tap the steaming drain to clear it.", "warn");
      }
      this.emit("gridChanged");
      this.emit("stateChanged", this.getSnapshot());
    }
    getSnapshot() {
      let housesBuilt = 0;
      let drainedHouses = 0;
      let bathsBuilt = 0;
      let verifiedStalls = 0;
      let blockedDrains = 0;
      let contaminatedWells = 0;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          if (t.kind === "house") {
            housesBuilt++;
            if (t.drained) drainedHouses++;
          } else if (t.kind === "great_bath") {
            bathsBuilt++;
          } else if (t.kind === "market_stall" && t.stallVerified) {
            verifiedStalls++;
          } else if (t.kind === "well" && t.wellContaminated) {
            contaminatedWells++;
          }
          if (t.drainState === "blocked") blockedDrains++;
        }
      }
      const milestone = DISTRICT_MILESTONES[Math.min(this.districtIndex, DISTRICT_MILESTONES.length - 1)];
      return {
        screen: this.screen,
        civicHealth: this.civicHealth,
        reputation: this.reputation,
        population: this.population,
        bricks: this.bricks,
        selectedTool: this.selectedTool,
        showElevation: this.showElevation,
        districtIndex: this.districtIndex,
        districtName: this.districtIndex >= DISTRICT_MILESTONES.length ? "Master Planner of Mohenjo-Daro" : milestone.name,
        housesBuilt,
        drainedHouses,
        bathsBuilt,
        verifiedStalls,
        blockedDrains,
        contaminatedWells,
        celebrationTimer: this.celebrationTimer,
        tutorialActive: this.tutorialActive,
        tutorialStep: this.tutorialStep,
        score: this.reputation,
        lives: Math.max(1, Math.round(this.civicHealth / 25)),
        player: { ...this.lastFocusTile }
      };
    }
  };

  // src/scenes/CityScene.ts
  var TILE_W = 104;
  var TILE_H = 52;
  var ELEV_STEP = 16;
  var CityScene = class extends import_phaser.default.Scene {
    sim;
    isModalOpenFn = () => false;
    terrainGfx;
    drainGfx;
    fxGfx;
    overlayGfx;
    buildingSprites = /* @__PURE__ */ new Map();
    elevLabels = [];
    badgeTexts = /* @__PURE__ */ new Map();
    vaporPuffs = [];
    waterDroplets = [];
    confetti = [];
    citizens = [];
    hoverTile = null;
    traceLine = null;
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartX = 0;
    camStartY = 0;
    dragMoved = false;
    cursors;
    wasd;
    animTime = 0;
    resizeBound = false;
    constructor() {
      super({ key: "CityScene" });
    }
    attachSimulation(sim, isModalOpenFn) {
      this.sim = sim;
      this.isModalOpenFn = isModalOpenFn;
    }
    preload() {
      this.load.image("house", "assets/sprites/house.png");
      this.load.image("great_bath", "assets/sprites/great_bath.png");
      this.load.image("well", "assets/sprites/well.png");
      this.load.image("market_stall", "assets/sprites/market_stall.png");
      this.load.image("central_square", "assets/sprites/central_square.png");
      this.load.image("palm_tree", "assets/sprites/palm_tree.png");
    }
    create() {
      this.cameras.main.setBackgroundColor("#d8b282");
      this.terrainGfx = this.add.graphics().setDepth(1);
      this.drainGfx = this.add.graphics().setDepth(2);
      this.fxGfx = this.add.graphics().setDepth(600);
      this.overlayGfx = this.add.graphics().setDepth(650);
      this.buildingSprites.clear();
      this.elevLabels = [];
      this.badgeTexts.clear();
      this.vaporPuffs = [];
      this.waterDroplets = [];
      this.confetti = [];
      this.citizens = [];
      this.isDragging = false;
      this.dragMoved = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.camStartX = 0;
      this.camStartY = 0;
      this.hoverTile = null;
      this.traceLine = null;
      this.createElevLabels();
      this.rebuildWorldVisuals();
      this.seedCitizens();
      this.centerCamera();
      this.input.on("pointerdown", (pointer) => {
        if (this.sim.screen !== "playing" || this.isModalOpenFn()) return;
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
      });
      this.input.on("pointermove", (pointer) => {
        if (this.sim.screen !== "playing" || this.isModalOpenFn()) {
          this.hoverTile = null;
          return;
        }
        if (this.isDragging && pointer.isDown) {
          const dx = pointer.x - this.dragStartX;
          const dy = pointer.y - this.dragStartY;
          if (Math.hypot(dx, dy) > 8) {
            this.dragMoved = true;
          }
          if (this.dragMoved) {
            const zoom = this.cameras.main.zoom;
            this.cameras.main.scrollX = this.camStartX - dx / zoom;
            this.cameras.main.scrollY = this.camStartY - dy / zoom;
          }
        }
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.hoverTile = this.screenToGrid(worldPt.x, worldPt.y);
      });
      this.input.on("pointerup", (pointer) => {
        if (this.sim.screen !== "playing" || this.isModalOpenFn()) {
          this.isDragging = false;
          return;
        }
        const wasDrag = this.dragMoved;
        this.isDragging = false;
        this.dragMoved = false;
        if (!wasDrag) {
          const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          const cell = this.screenToGrid(worldPt.x, worldPt.y);
          if (cell) {
            this.sim.interactTile(cell.row, cell.col);
          }
        }
      });
      this.input.on("wheel", (_pointer, _gos, _dx, dy) => {
        if (this.sim.screen !== "playing" || this.isModalOpenFn()) return;
        const nextZoom = import_phaser.default.Math.Clamp(this.cameras.main.zoom - dy * 8e-4, 0.52, 1.45);
        this.cameras.main.setZoom(nextZoom);
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D)
        };
      }
      const onGridChanged = () => this.rebuildWorldVisuals();
      const onTileEffect = (row, col, kind) => {
        this.spawnTileEffect(row, col, kind);
      };
      const onTrace = (from, to) => {
        this.traceLine = { from, to, timer: 5.5 };
      };
      this.sim.on("gridChanged", onGridChanged);
      this.sim.on("tileEffect", onTileEffect);
      this.sim.on("tracePollution", onTrace);
      const onResize = () => this.applyResponsiveZoom();
      if (!this.resizeBound) {
        this.scale.on("resize", onResize);
        this.resizeBound = true;
      }
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.sim.off("gridChanged", onGridChanged);
        this.sim.off("tileEffect", onTileEffect);
        this.sim.off("tracePollution", onTrace);
        this.scale.off("resize", onResize);
        this.resizeBound = false;
      });
    }
    gridToScreen(row, col, elevation = 0) {
      const x = (col - row) * (TILE_W / 2);
      const y = (col + row) * (TILE_H / 2) - elevation * ELEV_STEP;
      return { x, y };
    }
    screenToGrid(wx, wy) {
      let best = null;
      for (let r = GRID_ROWS - 1; r >= 0; r--) {
        for (let c = GRID_COLS - 1; c >= 0; c--) {
          const tile = this.sim.grid[r][c];
          const center = this.gridToScreen(r, c, tile.elevation);
          const dx = Math.abs(wx - center.x) / (TILE_W / 2);
          const dy = Math.abs(wy - center.y) / (TILE_H / 2);
          if (dx + dy <= 1.02) {
            best = { row: r, col: c };
            return best;
          }
        }
      }
      return best;
    }
    centerCamera() {
      const centerPt = this.gridToScreen(5.4, 5.2, 1);
      this.cameras.main.centerOn(centerPt.x, centerPt.y + 30);
      this.applyResponsiveZoom();
    }
    applyResponsiveZoom() {
      const w = this.scale.width;
      const h = this.scale.height;
      const minDim = Math.min(w, h);
      let zoom = 0.88;
      if (w < 500) {
        zoom = 0.56;
      } else if (minDim < 500) {
        zoom = 0.64;
      } else if (w < 920) {
        zoom = 0.74;
      }
      this.cameras.main.setZoom(zoom);
    }
    createElevLabels() {
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const tile = this.sim.grid[r][c];
          if (tile.kind === "river") continue;
          const pt = this.gridToScreen(r, c, tile.elevation);
          const txt = this.add.text(pt.x, pt.y + 6, `${tile.elevation}`, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "12px",
            color: "#4e2f1e",
            fontStyle: "bold"
          }).setOrigin(0.5).setAlpha(0.72).setDepth(3);
          txt.setData("row", r);
          txt.setData("col", c);
          this.elevLabels.push(txt);
        }
      }
    }
    rebuildWorldVisuals() {
      this.drawTerrainAndDrains();
      this.syncBuildingSprites();
      this.syncElevLabels();
    }
    syncElevLabels() {
      const show = this.sim.showElevation;
      for (const lbl of this.elevLabels) {
        const r = lbl.getData("row");
        const c = lbl.getData("col");
        const t = this.sim.grid[r][c];
        const occupied = t.kind !== "empty" || t.hasDrain;
        lbl.setVisible(show && !occupied);
      }
    }
    fillPoly(gfx, pts) {
      gfx.beginPath();
      gfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        gfx.lineTo(pts[i].x, pts[i].y);
      }
      gfx.closePath();
      gfx.fillPath();
    }
    strokePoly(gfx, pts) {
      gfx.beginPath();
      gfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        gfx.lineTo(pts[i].x, pts[i].y);
      }
      gfx.closePath();
      gfx.strokePath();
    }
    drawTerrainAndDrains() {
      this.terrainGfx.clear();
      this.drainGfx.clear();
      const elevTopColors = [13214579, 13933925, 14659956, 15254407];
      const elevSideLeft = [10056521, 10710594, 11631947, 12422488];
      const elevSideRight = [8215095, 8803890, 9725241, 10646598];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const tile = this.sim.grid[r][c];
          const pt = this.gridToScreen(r, c, tile.elevation);
          const hw = TILE_W / 2;
          const hh = TILE_H / 2;
          const top = { x: pt.x, y: pt.y - hh };
          const right = { x: pt.x + hw, y: pt.y };
          const bottom = { x: pt.x, y: pt.y + hh };
          const left = { x: pt.x - hw, y: pt.y };
          if (tile.kind === "river") {
            const riverDepth = 18;
            this.terrainGfx.fillStyle(2050419, 1);
            this.fillPoly(this.terrainGfx, [top, right, bottom, left]);
            this.terrainGfx.lineStyle(1, 2842513, 0.55);
            this.strokePoly(this.terrainGfx, [top, right, bottom, left]);
            if (r === GRID_ROWS - 1) {
              this.terrainGfx.fillStyle(1323602, 1);
              this.fillPoly(this.terrainGfx, [
                left,
                bottom,
                { x: bottom.x, y: bottom.y + riverDepth },
                { x: left.x, y: left.y + riverDepth }
              ]);
            }
            if (c === GRID_COLS - 1) {
              this.terrainGfx.fillStyle(1059141, 1);
              this.fillPoly(this.terrainGfx, [
                bottom,
                right,
                { x: right.x, y: right.y + riverDepth },
                { x: bottom.x, y: bottom.y + riverDepth }
              ]);
            }
            continue;
          }
          const skirtH = tile.elevation * ELEV_STEP + 18;
          this.terrainGfx.fillStyle(elevSideLeft[tile.elevation], 1);
          this.fillPoly(this.terrainGfx, [
            left,
            bottom,
            { x: bottom.x, y: bottom.y + skirtH },
            { x: left.x, y: left.y + skirtH }
          ]);
          this.terrainGfx.fillStyle(elevSideRight[tile.elevation], 1);
          this.fillPoly(this.terrainGfx, [
            bottom,
            right,
            { x: right.x, y: right.y + skirtH },
            { x: bottom.x, y: bottom.y + skirtH }
          ]);
          const checkerTint = (r + c) % 2 === 0 ? 0 : -394242;
          let fillColor = elevTopColors[tile.elevation] + checkerTint;
          if (tile.kind === "street") {
            fillColor = 13005900;
          } else if (tile.row === 9) {
            fillColor = 12094298;
          }
          this.terrainGfx.fillStyle(fillColor, 1);
          this.fillPoly(this.terrainGfx, [top, right, bottom, left]);
          if (tile.kind === "street") {
            this.terrainGfx.lineStyle(1.2, 9324329, 0.55);
            this.strokePoly(this.terrainGfx, [top, right, bottom, left]);
            this.terrainGfx.lineStyle(1, 14718572, 0.4);
            this.terrainGfx.lineBetween(
              (top.x + left.x) / 2,
              (top.y + left.y) / 2,
              (bottom.x + right.x) / 2,
              (bottom.y + right.y) / 2
            );
            this.terrainGfx.lineBetween(
              (top.x + right.x) / 2,
              (top.y + right.y) / 2,
              (bottom.x + left.x) / 2,
              (bottom.y + left.y) / 2
            );
          } else {
            this.terrainGfx.lineStyle(1, 10186308, 0.38);
            this.strokePoly(this.terrainGfx, [top, right, bottom, left]);
          }
          if (tile.hasDrain) {
            this.drawDrainOnTile(tile, pt.x, pt.y);
          }
        }
      }
    }
    drawDrainOnTile(tile, cx, cy) {
      const channelColor = tile.drainState === "flowing" ? 2845872 : tile.drainState === "blocked" ? 9127187 : 7039802;
      const rimColor = 7288094;
      const dirs = [
        { dr: -1, dc: 0 },
        { dr: 1, dc: 0 },
        { dr: 0, dc: -1 },
        { dr: 0, dc: 1 }
      ];
      for (const { dr, dc } of dirs) {
        const nb = this.sim.getTile(tile.row + dr, tile.col + dc);
        if (nb && (nb.hasDrain || tile.isOutlet && nb.kind === "river")) {
          const nbPt = this.gridToScreen(nb.row, nb.col, nb.elevation);
          const mx = (cx + nbPt.x) * 0.5;
          const my = (cy + nbPt.y) * 0.5;
          this.drainGfx.lineStyle(10, rimColor, 0.92);
          this.drainGfx.lineBetween(cx, cy, mx, my);
          this.drainGfx.lineStyle(5, channelColor, 0.95);
          this.drainGfx.lineBetween(cx, cy, mx, my);
        }
      }
      this.drainGfx.fillStyle(rimColor, 1);
      this.drainGfx.fillEllipse(cx, cy, 18, 11);
      this.drainGfx.fillStyle(channelColor, 1);
      this.drainGfx.fillEllipse(cx, cy, 11, 6.5);
      if (tile.isOutlet) {
        this.drainGfx.lineStyle(2, 6797288, 0.9);
        this.drainGfx.strokeEllipse(cx, cy, 22, 13);
      }
      if (tile.drainState === "blocked") {
        this.drainGfx.lineStyle(2.5, 15883323, 0.95);
        this.drainGfx.strokeEllipse(cx, cy, 26, 15);
      }
    }
    syncBuildingSprites() {
      const activeKeys = /* @__PURE__ */ new Set();
      const activeBadges = /* @__PURE__ */ new Set();
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const tile = this.sim.grid[r][c];
          const key = `${r}_${c}`;
          const spriteKey = this.spriteKeyForTile(tile);
          if (spriteKey) {
            activeKeys.add(key);
            const pt = this.gridToScreen(r, c, tile.elevation);
            let spr = this.buildingSprites.get(key);
            if (!spr || spr.texture.key !== spriteKey) {
              if (spr) spr.destroy();
              spr = this.add.image(pt.x, pt.y + 18, spriteKey).setOrigin(0.5, 0.82);
              this.buildingSprites.set(key, spr);
            }
            const targetScale = this.scaleForSprite(spriteKey);
            spr.setScale(targetScale);
            spr.setPosition(pt.x, pt.y + (spriteKey === "great_bath" ? 22 : 18));
            spr.setDepth(10 + (r + c) * 10);
            if (tile.kind === "well" && tile.wellContaminated) {
              spr.setTint(10397789);
            } else if (tile.kind === "house" && !tile.drained) {
              spr.setTint(14268579);
            } else {
              spr.clearTint();
            }
            const badgeInfo = this.badgeForTile(tile);
            if (badgeInfo) {
              activeBadges.add(key);
              let btxt = this.badgeTexts.get(key);
              if (!btxt) {
                btxt = this.add.text(pt.x, pt.y - 46, badgeInfo.label, {
                  fontFamily: "VarelaRound, sans-serif",
                  fontSize: "12px",
                  color: "#fff9ed",
                  backgroundColor: badgeInfo.bg,
                  padding: { x: 6, y: 2 }
                }).setOrigin(0.5).setDepth(550);
                this.badgeTexts.set(key, btxt);
              } else {
                btxt.setText(badgeInfo.label);
                btxt.setBackgroundColor(badgeInfo.bg);
                btxt.setPosition(pt.x, pt.y - 46);
              }
            }
          }
        }
      }
      for (const [k, spr] of this.buildingSprites.entries()) {
        if (!activeKeys.has(k)) {
          spr.destroy();
          this.buildingSprites.delete(k);
        }
      }
      for (const [k, txt] of this.badgeTexts.entries()) {
        if (!activeBadges.has(k)) {
          txt.destroy();
          this.badgeTexts.delete(k);
        }
      }
    }
    spriteKeyForTile(tile) {
      switch (tile.kind) {
        case "house":
          return "house";
        case "great_bath":
          return "great_bath";
        case "well":
          return "well";
        case "market_stall":
          return "market_stall";
        case "central_square":
          return "central_square";
        case "palm":
          return "palm_tree";
        default:
          return null;
      }
    }
    scaleForSprite(key) {
      switch (key) {
        case "great_bath":
          return 0.34;
        case "house":
          return 0.39;
        case "well":
          return 0.28;
        case "market_stall":
          return 0.38;
        case "central_square":
          return 0.42;
        case "palm_tree":
          return 0.34;
        default:
          return 0.35;
      }
    }
    badgeForTile(tile) {
      if (tile.kind === "market_stall") {
        if (tile.stallNeedsCheck) return { label: "Check Weights!", bg: "#b85232" };
        if (tile.stallVerified) return { label: "Sealed \u2713", bg: "#2f7a4d" };
      }
      if (tile.kind === "well" && tile.wellContaminated) {
        return { label: "Polluted! Trace", bg: "#8a6b1b" };
      }
      if (tile.kind === "great_bath") {
        if (tile.bathClean) {
          return { label: `Bath OK (${tile.bathQueue})`, bg: "#23476b" };
        }
        return { label: `Queue ${tile.bathQueue}! Need Drain/Well`, bg: "#a8442a" };
      }
      if (tile.kind === "house" && !tile.drained) {
        return { label: "Needs Drain", bg: "#995426" };
      }
      return null;
    }
    spawnTileEffect(row, col, kind) {
      const tile = this.sim.getTile(row, col);
      if (!tile) return;
      const pt = this.gridToScreen(row, col, tile.elevation);
      if (kind === "place") {
        const spr = this.buildingSprites.get(`${row}_${col}`);
        if (spr) {
          const baseScale = spr.scaleX;
          spr.setScale(baseScale * 0.78);
          this.tweens.add({
            targets: spr,
            scaleX: baseScale,
            scaleY: baseScale,
            duration: 210,
            ease: "Back.Out"
          });
        }
      } else if (kind === "celebrate") {
        const colors = [16038210, 15232058, 3900100, 16642244, 5024108];
        for (let i = 0; i < 42; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = 40 + Math.random() * 110;
          this.confetti.push({
            x: pt.x + (Math.random() - 0.5) * 30,
            y: pt.y - 24,
            vx: Math.cos(angle) * spd,
            vy: -70 - Math.random() * 90,
            color: colors[i % colors.length],
            age: 0,
            maxAge: 1.6 + Math.random() * 1.1,
            size: 3.5 + Math.random() * 3
          });
        }
      } else if (kind === "ripple" || kind === "seal") {
        const color = kind === "seal" ? 15909198 : 5682409;
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * Math.PI * 2;
          this.confetti.push({
            x: pt.x,
            y: pt.y - 6,
            vx: Math.cos(a) * 55,
            vy: Math.sin(a) * 28 - 18,
            color,
            age: 0,
            maxAge: 0.65,
            size: 3.2
          });
        }
      }
    }
    seedCitizens() {
      const colors = [15250781, 3960476, 13065274, 15916996];
      for (let i = 0; i < 14; i++) {
        const r = 2 + Math.random() * 5;
        const c = 3 + Math.random() * 5;
        const pt = this.gridToScreen(r, c, r <= 2 ? 3 : r <= 5 ? 2 : 1);
        this.citizens.push({
          x: pt.x,
          y: pt.y,
          tx: pt.x,
          ty: pt.y,
          tunicColor: colors[i % colors.length],
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.animTime += dt;
      this.sim.step(dt);
      if (this.sim.screen === "playing" && !this.isModalOpenFn()) {
        const panSpeed = 340 * dt / this.cameras.main.zoom;
        if (this.cursors?.left.isDown || this.wasd?.A.isDown) this.cameras.main.scrollX -= panSpeed;
        if (this.cursors?.right.isDown || this.wasd?.D.isDown) this.cameras.main.scrollX += panSpeed;
        if (this.cursors?.up.isDown || this.wasd?.W.isDown) this.cameras.main.scrollY -= panSpeed;
        if (this.cursors?.down.isDown || this.wasd?.S.isDown) this.cameras.main.scrollY += panSpeed;
      }
      this.updateParticlesAndEffects(dt);
      this.drawDynamicOverlay();
    }
    updateParticlesAndEffects(dt) {
      this.fxGfx.clear();
      this.fxGfx.lineStyle(2, 6072032, 0.38);
      for (let r = 10; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const pt = this.gridToScreen(r, c, 0);
          const shift = Math.sin(this.animTime * 2.2 + c * 0.9 + r) * 8;
          this.fxGfx.lineBetween(pt.x - 14 + shift, pt.y - 2, pt.x + 10 + shift, pt.y + 4);
        }
      }
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.sim.grid[r][c];
          if (!t.hasDrain) continue;
          const pt = this.gridToScreen(r, c, t.elevation);
          if ((t.drainState === "blocked" || t.drainState === "backed_up") && Math.random() < dt * 3.8) {
            this.vaporPuffs.push({
              x: pt.x + (Math.random() - 0.5) * 10,
              y: pt.y - 4,
              vx: (Math.random() - 0.5) * 10,
              vy: -24 - Math.random() * 14,
              age: 0,
              maxAge: 1.25 + Math.random() * 0.5,
              radius: 5 + Math.random() * 4
            });
          } else if (t.drainState === "flowing" && t.flowTarget && Math.random() < dt * 1.9) {
            const destTile = this.sim.getTile(t.flowTarget.row, t.flowTarget.col);
            const destPt = this.gridToScreen(
              t.flowTarget.row,
              t.flowTarget.col,
              destTile ? destTile.elevation : 0
            );
            this.waterDroplets.push({
              fromX: pt.x,
              fromY: pt.y,
              toX: destPt.x,
              toY: destPt.y,
              t: 0,
              speed: 1.35
            });
          }
        }
      }
      for (let i = this.waterDroplets.length - 1; i >= 0; i--) {
        const d = this.waterDroplets[i];
        d.t += dt * d.speed;
        if (d.t >= 1) {
          this.waterDroplets.splice(i, 1);
          continue;
        }
        const x = import_phaser.default.Math.Linear(d.fromX, d.toX, d.t);
        const y = import_phaser.default.Math.Linear(d.fromY, d.toY, d.t);
        this.fxGfx.fillStyle(8246268, 0.9);
        this.fxGfx.fillCircle(x, y, 3.2);
      }
      for (let i = this.vaporPuffs.length - 1; i >= 0; i--) {
        const v = this.vaporPuffs[i];
        v.age += dt;
        if (v.age >= v.maxAge) {
          this.vaporPuffs.splice(i, 1);
          continue;
        }
        v.x += v.vx * dt;
        v.y += v.vy * dt;
        const p = v.age / v.maxAge;
        const alpha = (1 - p) * 0.65;
        const rad = v.radius * (1 + p * 1.15);
        this.fxGfx.fillStyle(14213304, alpha);
        this.fxGfx.fillCircle(v.x, v.y, rad);
      }
      const celebrating = this.sim.celebrationTimer > 0;
      const squarePt = this.gridToScreen(4, 5, 2);
      for (const c of this.citizens) {
        const dist = Math.hypot(c.tx - c.x, c.ty - c.y);
        if (dist < 6) {
          if (celebrating) {
            const ang = Math.random() * Math.PI * 2;
            c.tx = squarePt.x + Math.cos(ang) * (34 + Math.random() * 24);
            c.ty = squarePt.y + Math.sin(ang) * (18 + Math.random() * 14);
          } else {
            const sr = 2 + Math.floor(Math.random() * 6);
            const sc = 3 + Math.floor(Math.random() * 5);
            const st = this.sim.grid[sr][sc];
            const spt = this.gridToScreen(sr, sc, st.elevation);
            c.tx = spt.x + (Math.random() - 0.5) * 18;
            c.ty = spt.y + (Math.random() - 0.5) * 10;
          }
        } else {
          const spd = celebrating ? 54 : 26;
          c.x += (c.tx - c.x) / dist * spd * dt;
          c.y += (c.ty - c.y) / dist * spd * dt;
        }
        const hop = celebrating ? Math.abs(Math.sin(this.animTime * 9 + c.phase)) * 6 : Math.abs(Math.sin(this.animTime * 4 + c.phase)) * 1.5;
        this.fxGfx.fillStyle(2889744, 0.3);
        this.fxGfx.fillEllipse(c.x, c.y + 2, 7, 3.5);
        this.fxGfx.fillStyle(c.tunicColor, 1);
        this.fxGfx.fillCircle(c.x, c.y - 4 - hop, 3.5);
        this.fxGfx.fillStyle(7226411, 1);
        this.fxGfx.fillCircle(c.x, c.y - 8.5 - hop, 2.2);
      }
      if (celebrating && Math.random() < dt * 16) {
        this.confetti.push({
          x: squarePt.x + (Math.random() - 0.5) * 70,
          y: squarePt.y - 20 - Math.random() * 20,
          vx: (Math.random() - 0.5) * 35,
          vy: -45 - Math.random() * 45,
          color: Math.random() > 0.5 ? 16038210 : 15232058,
          age: 0,
          maxAge: 1.2,
          size: 3.5
        });
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const p = this.confetti[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          this.confetti.splice(i, 1);
          continue;
        }
        p.vy += 120 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.age / p.maxAge;
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      if (this.traceLine) {
        this.traceLine.timer -= dt;
        if (this.traceLine.timer <= 0) {
          this.traceLine = null;
        }
      }
    }
    drawDynamicOverlay() {
      this.overlayGfx.clear();
      const step = this.sim.getCurrentTutorialStep();
      if (step?.highlightTile && this.sim.screen === "playing") {
        const ht = this.sim.getTile(step.highlightTile.row, step.highlightTile.col);
        if (ht) {
          const pt = this.gridToScreen(ht.row, ht.col, ht.elevation);
          const pulse = 0.55 + Math.sin(this.animTime * 5.2) * 0.35;
          const hw = TILE_W / 2;
          const hh = TILE_H / 2;
          this.overlayGfx.fillStyle(16769126, 0.25 + pulse * 0.18);
          this.fillPoly(this.overlayGfx, [
            { x: pt.x, y: pt.y - hh },
            { x: pt.x + hw, y: pt.y },
            { x: pt.x, y: pt.y + hh },
            { x: pt.x - hw, y: pt.y }
          ]);
          this.drawDiamondOutline(pt.x, pt.y, 16774049, 3.8, 0.95);
          const bob = Math.sin(this.animTime * 6) * 5;
          const ay = pt.y - 34 + bob;
          this.overlayGfx.fillStyle(12079666, 0.95);
          this.fillPoly(this.overlayGfx, [
            { x: pt.x, y: ay + 14 },
            { x: pt.x - 10, y: ay },
            { x: pt.x + 10, y: ay }
          ]);
          this.overlayGfx.lineStyle(2, 16774049, 1);
          this.strokePoly(this.overlayGfx, [
            { x: pt.x, y: ay + 14 },
            { x: pt.x - 10, y: ay },
            { x: pt.x + 10, y: ay }
          ]);
        }
      }
      if (this.hoverTile && this.sim.screen === "playing" && !this.isModalOpenFn()) {
        const ht = this.sim.getTile(this.hoverTile.row, this.hoverTile.col);
        if (ht && ht.kind !== "river") {
          const pt = this.gridToScreen(ht.row, ht.col, ht.elevation);
          this.drawDiamondOutline(pt.x, pt.y, 16774614, 2.5, 0.9);
        }
      }
      if (this.traceLine) {
        const tFrom = this.sim.getTile(this.traceLine.from.row, this.traceLine.from.col);
        const tTo = this.sim.getTile(this.traceLine.to.row, this.traceLine.to.col);
        if (tFrom && tTo) {
          const p1 = this.gridToScreen(tFrom.row, tFrom.col, tFrom.elevation);
          const p2 = this.gridToScreen(tTo.row, tTo.col, tTo.elevation);
          this.overlayGfx.lineStyle(4, 16765286, 0.95);
          const steps = 10;
          for (let i = 0; i < steps; i += 2) {
            const ax = import_phaser.default.Math.Linear(p1.x, p2.x, i / steps);
            const ay = import_phaser.default.Math.Linear(p1.y, p2.y, i / steps) - 10;
            const bx = import_phaser.default.Math.Linear(p1.x, p2.x, (i + 1) / steps);
            const by = import_phaser.default.Math.Linear(p1.y, p2.y, (i + 1) / steps) - 10;
            this.overlayGfx.lineBetween(ax, ay, bx, by);
          }
          this.drawDiamondOutline(p2.x, p2.y, 16734558, 3.5, 0.95);
        }
      }
    }
    drawDiamondOutline(cx, cy, color, width, alpha) {
      const hw = TILE_W / 2;
      const hh = TILE_H / 2;
      this.overlayGfx.lineStyle(width, color, alpha);
      this.strokePoly(this.overlayGfx, [
        { x: cx, y: cy - hh },
        { x: cx + hw, y: cy },
        { x: cx, y: cy + hh },
        { x: cx - hw, y: cy }
      ]);
    }
  };

  // src/ui.ts
  var UIManager = class {
    sim;
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    btnStart = document.getElementById("btn-start-game");
    hudHealthVal = document.getElementById("hud-health-val");
    hudHealthFill = document.getElementById("hud-health-fill");
    hudRepVal = document.getElementById("hud-rep-val");
    hudPopVal = document.getElementById("hud-pop-val");
    hudBricksVal = document.getElementById("hud-bricks-val");
    hudObjTitle = document.getElementById("hud-obj-title");
    hudObjDetail = document.getElementById("hud-obj-detail");
    btnElev = document.getElementById("btn-elev-toggle");
    btnGuide = document.getElementById("btn-guide");
    btnMute = document.getElementById("btn-mute");
    tutBanner = document.getElementById("tutorial-banner");
    tutBadge = document.getElementById("tut-step-badge");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    btnTutSkip = document.getElementById("btn-tut-skip");
    toastBar = document.getElementById("toast-bar");
    toolButtons = [];
    // Modals
    eduModal = document.getElementById("edu-modal");
    eduTag = document.getElementById("edu-modal-tag");
    eduTitle = document.getElementById("edu-modal-title");
    eduText = document.getElementById("edu-modal-text");
    eduRealWorld = document.getElementById("edu-modal-realworld");
    btnEduClose = document.getElementById("btn-edu-close");
    weightsModal = document.getElementById("weights-modal");
    scaleBeam = document.getElementById("scale-beam");
    scaleGoodsLabel = document.getElementById("scale-goods-label");
    scaleTargetVal = document.getElementById("scale-target-val");
    scaleCurrentVal = document.getElementById("scale-current-val");
    scaleStatus = document.getElementById("scale-status");
    btnWeightsReset = document.getElementById("btn-weights-reset");
    btnWeightsCancel = document.getElementById("btn-weights-cancel");
    guideModal = document.getElementById("guide-modal");
    guideContent = document.getElementById("guide-content");
    btnGuideClose = document.getElementById("btn-guide-close");
    toastTimeout = null;
    eduQueue = [];
    activeModalOpen = false;
    constructor(sim) {
      this.sim = sim;
      this.toolButtons = Array.from(document.querySelectorAll("#tool-dock .tool-btn"));
      this.populateGuide();
      this.bindEvents();
      this.renderSnapshot(sim.getSnapshot());
    }
    isModalOpen() {
      return this.activeModalOpen;
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        audio.playSfx("click");
        this.startFromOverlay();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          audio.unlockAndStartBgm();
          this.startFromOverlay();
          return;
        }
        if (this.sim.screen !== "playing" || this.activeModalOpen) return;
        const keyMap = {
          "1": "street",
          "2": "house",
          "3": "drain",
          "4": "well",
          "5": "great_bath",
          "6": "inspect",
          "7": "demolish"
        };
        if (keyMap[e.key]) {
          this.sim.setTool(keyMap[e.key]);
        }
      });
      for (const btn of this.toolButtons) {
        btn.addEventListener("click", () => {
          audio.unlockAndStartBgm();
          const tool = btn.dataset.tool;
          if (tool) this.sim.setTool(tool);
        });
      }
      this.btnElev.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        const on = this.sim.toggleElevation();
        this.btnElev.textContent = on ? "Elev: ON" : "Elev: OFF";
        this.btnElev.classList.toggle("active", on);
      });
      this.btnMute.addEventListener("click", () => {
        const muted = audio.toggleMute();
        this.updateMuteLabel(muted);
      });
      this.updateMuteLabel(audio.isMuted());
      this.btnGuide.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        audio.playSfx("click");
        this.openGuideModal();
      });
      this.btnGuideClose.addEventListener("click", () => {
        audio.playSfx("click");
        this.guideModal.classList.add("hidden");
        this.updateModalState();
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.sim.skipTutorial();
      });
      this.btnEduClose.addEventListener("click", () => {
        audio.playSfx("click");
        this.eduModal.classList.add("hidden");
        if (this.eduQueue.length > 0) {
          const next = this.eduQueue.shift();
          this.displayEduCard(next);
        } else {
          this.updateModalState();
        }
      });
      const weightBtns = Array.from(
        document.querySelectorAll(".weight-stone-btn")
      );
      for (const btn of weightBtns) {
        btn.addEventListener("click", () => {
          const val = Number(btn.dataset.weight || "1");
          const res = this.sim.addWeightToScale(val);
          if (!res.challenge) return;
          this.renderWeightScale(res.challenge, res.status);
          if (res.status === "exact") {
            window.setTimeout(() => {
              this.weightsModal.classList.add("hidden");
              this.updateModalState();
            }, 520);
          }
        });
      }
      this.btnWeightsReset.addEventListener("click", () => {
        const ch = this.sim.resetWeightScale();
        if (ch) this.renderWeightScale(ch, "under");
      });
      this.btnWeightsCancel.addEventListener("click", () => {
        audio.playSfx("click");
        this.sim.closeWeightScale();
        this.weightsModal.classList.add("hidden");
        this.updateModalState();
      });
      this.sim.on("stateChanged", (snap) => this.renderSnapshot(snap));
      this.sim.on("showEduCard", (card) => this.enqueueEduCard(card));
      this.sim.on("openWeightCheck", (ch) => this.openWeightsModal(ch));
      this.sim.on("toast", (msg, tone) => this.showToast(msg, tone));
      this.sim.on("sfx", (key) => audio.playSfx(key));
    }
    startFromOverlay() {
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.sim.startGame();
    }
    updateMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Muted" : "Sound";
      this.btnMute.classList.toggle("active", !muted);
    }
    updateModalState() {
      const anyOpen = !this.eduModal.classList.contains("hidden") || !this.weightsModal.classList.contains("hidden") || !this.guideModal.classList.contains("hidden");
      this.activeModalOpen = anyOpen;
      this.sim.setPaused(anyOpen);
    }
    enqueueEduCard(card) {
      if (!this.eduModal.classList.contains("hidden")) {
        this.eduQueue.push(card);
        return;
      }
      this.displayEduCard(card);
    }
    displayEduCard(card) {
      this.eduTag.textContent = card.tag;
      this.eduTitle.textContent = card.title;
      this.eduText.textContent = card.body;
      this.eduRealWorld.textContent = card.realWorld;
      this.eduModal.classList.remove("hidden");
      this.updateModalState();
    }
    openWeightsModal(ch) {
      this.scaleGoodsLabel.textContent = ch.goodsName;
      this.scaleTargetVal.textContent = `${ch.targetUnits} units`;
      this.renderWeightScale(ch, "under");
      this.weightsModal.classList.remove("hidden");
      this.updateModalState();
    }
    renderWeightScale(ch, status) {
      this.scaleCurrentVal.textContent = `${ch.currentUnits} units`;
      if (status === "exact") {
        this.scaleBeam.style.transform = "rotate(0deg)";
        this.scaleStatus.textContent = "Balanced! Harappan Seal Approved!";
        this.scaleStatus.style.color = "#2c7a4b";
      } else if (status === "over") {
        this.scaleBeam.style.transform = "rotate(6deg)";
        this.scaleStatus.textContent = `Too heavy (${ch.currentUnits} > ${ch.targetUnits})! Tap Clear Pan and try again.`;
        this.scaleStatus.style.color = "#b5382e";
      } else {
        const diff = ch.targetUnits - ch.currentUnits;
        const tilt = Math.max(-7, -diff * 0.9);
        this.scaleBeam.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
        this.scaleStatus.textContent = `Need ${diff} more unit${diff === 1 ? "" : "s"} to balance the scale.`;
        this.scaleStatus.style.color = "#23476b";
      }
    }
    openGuideModal() {
      this.guideModal.classList.remove("hidden");
      this.updateModalState();
    }
    populateGuide() {
      const items = Object.values(EDU_CARDS).map(
        (c) => `
        <div class="glossary-item">
          <h4>${c.title}</h4>
          <p>${c.body}</p>
        </div>`
      ).join("");
      this.guideContent.innerHTML = items;
    }
    showToast(message, tone = "info") {
      this.toastBar.textContent = message;
      this.toastBar.style.background = tone === "good" ? "rgba(42, 108, 70, 0.96)" : tone === "warn" ? "rgba(168, 78, 30, 0.96)" : "rgba(35, 71, 107, 0.96)";
      this.toastBar.classList.remove("hidden");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastBar.classList.add("hidden");
        this.toastTimeout = null;
      }, 3600);
    }
    renderSnapshot(snap) {
      if (snap.screen === "playing") {
        this.titleOverlay.classList.add("hidden");
        this.uiRoot.classList.remove("hidden");
      } else if (snap.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.uiRoot.classList.add("hidden");
      }
      this.hudHealthVal.textContent = `${snap.civicHealth}%`;
      this.hudHealthFill.style.width = `${snap.civicHealth}%`;
      this.hudHealthFill.style.background = snap.civicHealth >= 75 ? "#3a8b5c" : snap.civicHealth >= 50 ? "#d48324" : "#c43c32";
      this.hudRepVal.textContent = `${snap.reputation}`;
      this.hudPopVal.textContent = `${snap.population}`;
      this.hudBricksVal.textContent = `${snap.bricks}`;
      this.hudObjTitle.textContent = snap.districtName;
      if (snap.districtIndex < DISTRICT_MILESTONES.length) {
        const m = DISTRICT_MILESTONES[snap.districtIndex];
        const parts = [
          `Drained Homes ${snap.drainedHouses}/${m.targetHouses}`
        ];
        if (m.targetBaths > 0) parts.push(`Baths ${snap.bathsBuilt}/${m.targetBaths}`);
        parts.push(`Stalls ${snap.verifiedStalls}/${m.targetVerifiedStalls}`);
        if (snap.blockedDrains > 0) parts.push(`Silt: ${snap.blockedDrains}`);
        this.hudObjDetail.textContent = parts.join(" \u2022 ");
      } else {
        this.hudObjDetail.textContent = `Pristine City! Keep drains clear & expand freely.`;
      }
      for (const btn of this.toolButtons) {
        btn.classList.toggle("selected", btn.dataset.tool === snap.selectedTool);
      }
      const step = this.sim.getCurrentTutorialStep();
      if (step && snap.screen === "playing") {
        this.tutBadge.textContent = `Step ${step.stepIndex + 1} of ${step.totalSteps}`;
        this.tutTitle.textContent = step.title;
        this.tutBody.textContent = step.body;
        this.tutBanner.classList.remove("hidden");
      } else {
        this.tutBanner.classList.add("hidden");
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => window.setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    void audio.preload();
    const sim = new CitySimulation();
    const ui = new UIManager(sim);
    const cityScene = new CityScene();
    cityScene.attachSimulation(sim, () => ui.isModalOpen());
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#d8b282",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [cityScene]
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const stepDt = 0.25;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(stepDt, remaining);
          sim.step(dt);
          remaining -= dt;
        }
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      start() {
        ui.startFromOverlay();
      },
      selectTool(tool) {
        sim.setTool(tool);
      },
      clickTile(row, col) {
        return sim.interactTile(row, col);
      }
    };
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUxuTVd2US9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2l0eVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDaXR5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9DaXR5U2NlbmUnO1xuaW1wb3J0IHsgQ2l0eVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFVJTWFuYWdlciB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBPRkwgZm9udHMgc28gQ2FudmFzIHRleHQgdXNlcyBWYXJlbGFSb3VuZCBjbGVhbmx5XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHdpbmRvdy5zZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIGZvbnQgbG9hZGluZyB0aW1lb3V0XG4gICAgfVxuICB9XG5cbiAgLy8gUHJlbG9hZCBhdWRpbyBidWZmZXJzIGluIGJhY2tncm91bmQgKHBsYXliYWNrIHVubG9ja3Mgb24gZmlyc3QgZ2VzdHVyZSlcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2ltID0gbmV3IENpdHlTaW11bGF0aW9uKCk7XG4gIGNvbnN0IHVpID0gbmV3IFVJTWFuYWdlcihzaW0pO1xuICBjb25zdCBjaXR5U2NlbmUgPSBuZXcgQ2l0eVNjZW5lKCk7XG4gIGNpdHlTY2VuZS5hdHRhY2hTaW11bGF0aW9uKHNpbSwgKCkgPT4gdWkuaXNNb2RhbE9wZW4oKSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZDhiMjgyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbY2l0eVNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBEdCA9IDAuMjU7XG4gICAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXBEdCwgcmVtYWluaW5nKTtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0KCkge1xuICAgICAgdWkuc3RhcnRGcm9tT3ZlcmxheSgpO1xuICAgIH0sXG4gICAgc2VsZWN0VG9vbCh0b29sOiBUb29sSWQpIHtcbiAgICAgIHNpbS5zZXRUb29sKHRvb2wpO1xuICAgIH0sXG4gICAgY2xpY2tUaWxlKHJvdzogbnVtYmVyLCBjb2w6IG51bWJlcikge1xuICAgICAgcmV0dXJuIHNpbS5pbnRlcmFjdFRpbGUocm93LCBjb2wpO1xuICAgIH0sXG4gIH07XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdicmljaydcbiAgfCAnZHJhaW4nXG4gIHwgJ3JpcHBsZSdcbiAgfCAnYWxlcnQnXG4gIHwgJ2NlbGVicmF0ZSdcbiAgfCAnd2VpZ2h0X29rJ1xuICB8ICd3ZWlnaHRfZXJyJ1xuICB8ICdjbGljayc7XG5cbmNsYXNzIEF1ZGlvQ29udHJvbGxlciB7XG4gIHByaXZhdGUgbWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgIG11dGVTdG9yYWdlS2V5OiAnaW5kdXNfZ3JpZF9hcmNoaXRlY3RfbXV0ZWQnLFxuICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gIH0pO1xuXG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21faW5kdXMubXAzJyxcbiAgICAgIGJyaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9icmljay53YXYnLFxuICAgICAgZHJhaW46ICdhc3NldHMvYXVkaW8vc2Z4X2RyYWluX3BsYWNlLndhdicsXG4gICAgICByaXBwbGU6ICdhc3NldHMvYXVkaW8vc2Z4X3dhdGVyX3JpcHBsZS53YXYnLFxuICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NpbHRfYWxlcnQud2F2JyxcbiAgICAgIGNlbGVicmF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2VsZWJyYXRlLndhdicsXG4gICAgICB3ZWlnaHRfb2s6ICdhc3NldHMvYXVkaW8vc2Z4X3dlaWdodF9vay53YXYnLFxuICAgICAgd2VpZ2h0X2VycjogJ2Fzc2V0cy9hdWRpby9zZnhfd2VpZ2h0X2Vyci53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7XG4gICAgICB2b2x1bWU6IG9wdHM/LnZvbHVtZSA/PyAwLjg1LFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wNixcbiAgICB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDaXR5U2ltdWxhdGlvbiwgR1JJRF9DT0xTLCBHUklEX1JPV1MgfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgVGlsZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFRJTEVfVyA9IDEwNDtcbmNvbnN0IFRJTEVfSCA9IDUyO1xuY29uc3QgRUxFVl9TVEVQID0gMTY7XG5cbmludGVyZmFjZSBWYXBvclB1ZmYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdhdGVyRHJvcGxldCB7XG4gIGZyb21YOiBudW1iZXI7XG4gIGZyb21ZOiBudW1iZXI7XG4gIHRvWDogbnVtYmVyO1xuICB0b1k6IG51bWJlcjtcbiAgdDogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ29uZmV0dGlCaXQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDaXRpemVuRG90IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHR4OiBudW1iZXI7XG4gIHR5OiBudW1iZXI7XG4gIHR1bmljQ29sb3I6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENpdHlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogQ2l0eVNpbXVsYXRpb247XG4gIHByaXZhdGUgaXNNb2RhbE9wZW5GbjogKCkgPT4gYm9vbGVhbiA9ICgpID0+IGZhbHNlO1xuXG4gIHByaXZhdGUgdGVycmFpbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkcmFpbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgYnVpbGRpbmdTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBlbGV2TGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgYmFkZ2VUZXh0cyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4oKTtcblxuICBwcml2YXRlIHZhcG9yUHVmZnM6IFZhcG9yUHVmZltdID0gW107XG4gIHByaXZhdGUgd2F0ZXJEcm9wbGV0czogV2F0ZXJEcm9wbGV0W10gPSBbXTtcbiAgcHJpdmF0ZSBjb25mZXR0aTogQ29uZmV0dGlCaXRbXSA9IFtdO1xuICBwcml2YXRlIGNpdGl6ZW5zOiBDaXRpemVuRG90W10gPSBbXTtcblxuICBwcml2YXRlIGhvdmVyVGlsZTogeyByb3c6IG51bWJlcjsgY29sOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRyYWNlTGluZToge1xuICAgIGZyb206IHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH07XG4gICAgdG86IHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH07XG4gICAgdGltZXI6IG51bWJlcjtcbiAgfSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0WCA9IDA7XG4gIHByaXZhdGUgY2FtU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSB3YXNkPzoge1xuICAgIFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgQTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG5cbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgcmVzaXplQm91bmQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NpdHlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYXR0YWNoU2ltdWxhdGlvbihzaW06IENpdHlTaW11bGF0aW9uLCBpc01vZGFsT3BlbkZuOiAoKSA9PiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5pc01vZGFsT3BlbkZuID0gaXNNb2RhbE9wZW5GbjtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdob3VzZScsICdhc3NldHMvc3ByaXRlcy9ob3VzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dyZWF0X2JhdGgnLCAnYXNzZXRzL3Nwcml0ZXMvZ3JlYXRfYmF0aC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dlbGwnLCAnYXNzZXRzL3Nwcml0ZXMvd2VsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hcmtldF9zdGFsbCcsICdhc3NldHMvc3ByaXRlcy9tYXJrZXRfc3RhbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjZW50cmFsX3NxdWFyZScsICdhc3NldHMvc3ByaXRlcy9jZW50cmFsX3NxdWFyZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BhbG1fdHJlZScsICdhc3NldHMvc3ByaXRlcy9wYWxtX3RyZWUucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjZDhiMjgyJyk7XG5cbiAgICB0aGlzLnRlcnJhaW5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuZHJhaW5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYwMCk7XG4gICAgdGhpcy5vdmVybGF5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2NTApO1xuXG4gICAgdGhpcy5idWlsZGluZ1Nwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmVsZXZMYWJlbHMgPSBbXTtcbiAgICB0aGlzLmJhZGdlVGV4dHMuY2xlYXIoKTtcbiAgICB0aGlzLnZhcG9yUHVmZnMgPSBbXTtcbiAgICB0aGlzLndhdGVyRHJvcGxldHMgPSBbXTtcbiAgICB0aGlzLmNvbmZldHRpID0gW107XG4gICAgdGhpcy5jaXRpemVucyA9IFtdO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gMDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSAwO1xuICAgIHRoaXMuY2FtU3RhcnRYID0gMDtcbiAgICB0aGlzLmNhbVN0YXJ0WSA9IDA7XG4gICAgdGhpcy5ob3ZlclRpbGUgPSBudWxsO1xuICAgIHRoaXMudHJhY2VMaW5lID0gbnVsbDtcblxuICAgIHRoaXMuY3JlYXRlRWxldkxhYmVscygpO1xuICAgIHRoaXMucmVidWlsZFdvcmxkVmlzdWFscygpO1xuICAgIHRoaXMuc2VlZENpdGl6ZW5zKCk7XG4gICAgdGhpcy5jZW50ZXJDYW1lcmEoKTtcblxuICAgIC8vIElucHV0IGhhbmRsZXJzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTW9kYWxPcGVuRm4oKSkgcmV0dXJuO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmNhbVN0YXJ0WCA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFg7XG4gICAgICB0aGlzLmNhbVN0YXJ0WSA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNNb2RhbE9wZW5GbigpKSB7XG4gICAgICAgIHRoaXMuaG92ZXJUaWxlID0gbnVsbDtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZyAmJiBwb2ludGVyLmlzRG93bikge1xuICAgICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICAgICAgY29uc3QgZHkgPSBwb2ludGVyLnkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPiA4KSB7XG4gICAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgICAgIGNvbnN0IHpvb20gPSB0aGlzLmNhbWVyYXMubWFpbi56b29tO1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggPSB0aGlzLmNhbVN0YXJ0WCAtIGR4IC8gem9vbTtcbiAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxZID0gdGhpcy5jYW1TdGFydFkgLSBkeSAvIHpvb207XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuaG92ZXJUaWxlID0gdGhpcy5zY3JlZW5Ub0dyaWQod29ybGRQdC54LCB3b3JsZFB0LnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc01vZGFsT3BlbkZuKCkpIHtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHdhc0RyYWcgPSB0aGlzLmRyYWdNb3ZlZDtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIGlmICghd2FzRHJhZykge1xuICAgICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLnNjcmVlblRvR3JpZCh3b3JsZFB0LngsIHdvcmxkUHQueSk7XG4gICAgICAgIGlmIChjZWxsKSB7XG4gICAgICAgICAgdGhpcy5zaW0uaW50ZXJhY3RUaWxlKGNlbGwucm93LCBjZWxsLmNvbCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3doZWVsJywgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX2dvczogdW5rbm93biwgX2R4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTW9kYWxPcGVuRm4oKSkgcmV0dXJuO1xuICAgICAgY29uc3QgbmV4dFpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNhbWVyYXMubWFpbi56b29tIC0gZHkgKiAwLjAwMDgsIDAuNTIsIDEuNDUpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Wm9vbShuZXh0Wm9vbSk7XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLndhc2QgPSB7XG4gICAgICAgIFc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgQTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIEQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gU2ltdWxhdGlvbiBsaXN0ZW5lcnNcbiAgICBjb25zdCBvbkdyaWRDaGFuZ2VkID0gKCkgPT4gdGhpcy5yZWJ1aWxkV29ybGRWaXN1YWxzKCk7XG4gICAgY29uc3Qgb25UaWxlRWZmZWN0ID0gKHJvdzogbnVtYmVyLCBjb2w6IG51bWJlciwga2luZDogc3RyaW5nKSA9PiB7XG4gICAgICB0aGlzLnNwYXduVGlsZUVmZmVjdChyb3csIGNvbCwga2luZCk7XG4gICAgfTtcbiAgICBjb25zdCBvblRyYWNlID0gKGZyb206IHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0sIHRvOiB7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlciB9KSA9PiB7XG4gICAgICB0aGlzLnRyYWNlTGluZSA9IHsgZnJvbSwgdG8sIHRpbWVyOiA1LjUgfTtcbiAgICB9O1xuXG4gICAgdGhpcy5zaW0ub24oJ2dyaWRDaGFuZ2VkJywgb25HcmlkQ2hhbmdlZCk7XG4gICAgdGhpcy5zaW0ub24oJ3RpbGVFZmZlY3QnLCBvblRpbGVFZmZlY3QpO1xuICAgIHRoaXMuc2ltLm9uKCd0cmFjZVBvbGx1dGlvbicsIG9uVHJhY2UpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiB0aGlzLmFwcGx5UmVzcG9uc2l2ZVpvb20oKTtcbiAgICBpZiAoIXRoaXMucmVzaXplQm91bmQpIHtcbiAgICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMucmVzaXplQm91bmQgPSB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLm9mZignZ3JpZENoYW5nZWQnLCBvbkdyaWRDaGFuZ2VkKTtcbiAgICAgIHRoaXMuc2ltLm9mZigndGlsZUVmZmVjdCcsIG9uVGlsZUVmZmVjdCk7XG4gICAgICB0aGlzLnNpbS5vZmYoJ3RyYWNlUG9sbHV0aW9uJywgb25UcmFjZSk7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgdGhpcy5yZXNpemVCb3VuZCA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBncmlkVG9TY3JlZW4ocm93OiBudW1iZXIsIGNvbDogbnVtYmVyLCBlbGV2YXRpb24gPSAwKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCB4ID0gKGNvbCAtIHJvdykgKiAoVElMRV9XIC8gMik7XG4gICAgY29uc3QgeSA9IChjb2wgKyByb3cpICogKFRJTEVfSCAvIDIpIC0gZWxldmF0aW9uICogRUxFVl9TVEVQO1xuICAgIHJldHVybiB7IHgsIHkgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9HcmlkKHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiB7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlciB9IHwgbnVsbCB7XG4gICAgLy8gVGVzdCBlbGV2YXRlZCBkaWFtb25kcyBmcm9tIGZyb250LXRvLWJhY2sgKGhpZ2hlciByb3crY29sIGZpcnN0KSBzbyBlbGV2YXRlZCBjbGlmZnMgcGljayBhY2N1cmF0ZWx5XG4gICAgbGV0IGJlc3Q6IHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGxldCByID0gR1JJRF9ST1dTIC0gMTsgciA+PSAwOyByLS0pIHtcbiAgICAgIGZvciAobGV0IGMgPSBHUklEX0NPTFMgLSAxOyBjID49IDA7IGMtLSkge1xuICAgICAgICBjb25zdCB0aWxlID0gdGhpcy5zaW0uZ3JpZFtyXVtjXTtcbiAgICAgICAgY29uc3QgY2VudGVyID0gdGhpcy5ncmlkVG9TY3JlZW4ociwgYywgdGlsZS5lbGV2YXRpb24pO1xuICAgICAgICBjb25zdCBkeCA9IE1hdGguYWJzKHd4IC0gY2VudGVyLngpIC8gKFRJTEVfVyAvIDIpO1xuICAgICAgICBjb25zdCBkeSA9IE1hdGguYWJzKHd5IC0gY2VudGVyLnkpIC8gKFRJTEVfSCAvIDIpO1xuICAgICAgICBpZiAoZHggKyBkeSA8PSAxLjAyKSB7XG4gICAgICAgICAgYmVzdCA9IHsgcm93OiByLCBjb2w6IGMgfTtcbiAgICAgICAgICByZXR1cm4gYmVzdDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHByaXZhdGUgY2VudGVyQ2FtZXJhKCk6IHZvaWQge1xuICAgIGNvbnN0IGNlbnRlclB0ID0gdGhpcy5ncmlkVG9TY3JlZW4oNS40LCA1LjIsIDEpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKGNlbnRlclB0LngsIGNlbnRlclB0LnkgKyAzMCk7XG4gICAgdGhpcy5hcHBseVJlc3BvbnNpdmVab29tKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5UmVzcG9uc2l2ZVpvb20oKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHcsIGgpO1xuICAgIGxldCB6b29tID0gMC44ODtcbiAgICBpZiAodyA8IDUwMCkge1xuICAgICAgem9vbSA9IDAuNTY7XG4gICAgfSBlbHNlIGlmIChtaW5EaW0gPCA1MDApIHtcbiAgICAgIHpvb20gPSAwLjY0O1xuICAgIH0gZWxzZSBpZiAodyA8IDkyMCkge1xuICAgICAgem9vbSA9IDAuNzQ7XG4gICAgfVxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20oem9vbSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVsZXZMYWJlbHMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCB0aWxlID0gdGhpcy5zaW0uZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ3JpdmVyJykgY29udGludWU7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5ncmlkVG9TY3JlZW4ociwgYywgdGlsZS5lbGV2YXRpb24pO1xuICAgICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHB0LngsIHB0LnkgKyA2LCBgJHt0aWxlLmVsZXZhdGlvbn1gLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzRlMmYxZScsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXRBbHBoYSgwLjcyKVxuICAgICAgICAgIC5zZXREZXB0aCgzKTtcbiAgICAgICAgdHh0LnNldERhdGEoJ3JvdycsIHIpO1xuICAgICAgICB0eHQuc2V0RGF0YSgnY29sJywgYyk7XG4gICAgICAgIHRoaXMuZWxldkxhYmVscy5wdXNoKHR4dCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkV29ybGRWaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMuZHJhd1RlcnJhaW5BbmREcmFpbnMoKTtcbiAgICB0aGlzLnN5bmNCdWlsZGluZ1Nwcml0ZXMoKTtcbiAgICB0aGlzLnN5bmNFbGV2TGFiZWxzKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNFbGV2TGFiZWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNob3cgPSB0aGlzLnNpbS5zaG93RWxldmF0aW9uO1xuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMuZWxldkxhYmVscykge1xuICAgICAgY29uc3QgciA9IGxibC5nZXREYXRhKCdyb3cnKSBhcyBudW1iZXI7XG4gICAgICBjb25zdCBjID0gbGJsLmdldERhdGEoJ2NvbCcpIGFzIG51bWJlcjtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnNpbS5ncmlkW3JdW2NdO1xuICAgICAgY29uc3Qgb2NjdXBpZWQgPSB0LmtpbmQgIT09ICdlbXB0eScgfHwgdC5oYXNEcmFpbjtcbiAgICAgIGxibC5zZXRWaXNpYmxlKHNob3cgJiYgIW9jY3VwaWVkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbGxQb2x5KFxuICAgIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHB0czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PlxuICApOiB2b2lkIHtcbiAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgZ2Z4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBnZngubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgfVxuICAgIGdmeC5jbG9zZVBhdGgoKTtcbiAgICBnZnguZmlsbFBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUG9seShcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT5cbiAgKTogdm9pZCB7XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGdmeC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgZ2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICBnZnguY2xvc2VQYXRoKCk7XG4gICAgZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RlcnJhaW5BbmREcmFpbnMoKTogdm9pZCB7XG4gICAgdGhpcy50ZXJyYWluR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5kcmFpbkdmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgZWxldlRvcENvbG9ycyA9IFsweGM5YTM3MywgMHhkNDlkNjUsIDB4ZGZiMTc0LCAweGU4YzM4N107XG4gICAgY29uc3QgZWxldlNpZGVMZWZ0ID0gWzB4OTk3MzQ5LCAweGEzNmU0MiwgMHhiMTdkNGIsIDB4YmQ4ZDU4XTtcbiAgICBjb25zdCBlbGV2U2lkZVJpZ2h0ID0gWzB4N2Q1YTM3LCAweDg2NTYzMiwgMHg5NDY1MzksIDB4YTI3NDQ2XTtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5ncmlkVG9TY3JlZW4ociwgYywgdGlsZS5lbGV2YXRpb24pO1xuICAgICAgICBjb25zdCBodyA9IFRJTEVfVyAvIDI7XG4gICAgICAgIGNvbnN0IGhoID0gVElMRV9IIC8gMjtcblxuICAgICAgICAvLyBEaWFtb25kIGNvcm5lcnM6IHRvcCwgcmlnaHQsIGJvdHRvbSwgbGVmdFxuICAgICAgICBjb25zdCB0b3AgPSB7IHg6IHB0LngsIHk6IHB0LnkgLSBoaCB9O1xuICAgICAgICBjb25zdCByaWdodCA9IHsgeDogcHQueCArIGh3LCB5OiBwdC55IH07XG4gICAgICAgIGNvbnN0IGJvdHRvbSA9IHsgeDogcHQueCwgeTogcHQueSArIGhoIH07XG4gICAgICAgIGNvbnN0IGxlZnQgPSB7IHg6IHB0LnggLSBodywgeTogcHQueSB9O1xuXG4gICAgICAgIGlmICh0aWxlLmtpbmQgPT09ICdyaXZlcicpIHtcbiAgICAgICAgICBjb25zdCByaXZlckRlcHRoID0gMTg7XG4gICAgICAgICAgdGhpcy50ZXJyYWluR2Z4LmZpbGxTdHlsZSgweDFmNDk3MywgMSk7XG4gICAgICAgICAgdGhpcy5maWxsUG9seSh0aGlzLnRlcnJhaW5HZngsIFt0b3AsIHJpZ2h0LCBib3R0b20sIGxlZnRdKTtcbiAgICAgICAgICB0aGlzLnRlcnJhaW5HZngubGluZVN0eWxlKDEsIDB4MmI1ZjkxLCAwLjU1KTtcbiAgICAgICAgICB0aGlzLnN0cm9rZVBvbHkodGhpcy50ZXJyYWluR2Z4LCBbdG9wLCByaWdodCwgYm90dG9tLCBsZWZ0XSk7XG5cbiAgICAgICAgICAvLyBSaXZlciBmcm9udCBlZGdlIHNraXJ0IG9uIGxhc3Qgcm93XG4gICAgICAgICAgaWYgKHIgPT09IEdSSURfUk9XUyAtIDEpIHtcbiAgICAgICAgICAgIHRoaXMudGVycmFpbkdmeC5maWxsU3R5bGUoMHgxNDMyNTIsIDEpO1xuICAgICAgICAgICAgdGhpcy5maWxsUG9seSh0aGlzLnRlcnJhaW5HZngsIFtcbiAgICAgICAgICAgICAgbGVmdCxcbiAgICAgICAgICAgICAgYm90dG9tLFxuICAgICAgICAgICAgICB7IHg6IGJvdHRvbS54LCB5OiBib3R0b20ueSArIHJpdmVyRGVwdGggfSxcbiAgICAgICAgICAgICAgeyB4OiBsZWZ0LngsIHk6IGxlZnQueSArIHJpdmVyRGVwdGggfSxcbiAgICAgICAgICAgIF0pO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoYyA9PT0gR1JJRF9DT0xTIC0gMSkge1xuICAgICAgICAgICAgdGhpcy50ZXJyYWluR2Z4LmZpbGxTdHlsZSgweDEwMjk0NSwgMSk7XG4gICAgICAgICAgICB0aGlzLmZpbGxQb2x5KHRoaXMudGVycmFpbkdmeCwgW1xuICAgICAgICAgICAgICBib3R0b20sXG4gICAgICAgICAgICAgIHJpZ2h0LFxuICAgICAgICAgICAgICB7IHg6IHJpZ2h0LngsIHk6IHJpZ2h0LnkgKyByaXZlckRlcHRoIH0sXG4gICAgICAgICAgICAgIHsgeDogYm90dG9tLngsIHk6IGJvdHRvbS55ICsgcml2ZXJEZXB0aCB9LFxuICAgICAgICAgICAgXSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRHJhdyAzRCBpc29tZXRyaWMgdGVycmFjZSBjbGlmZiBza2lydHMgc28gZWxldmF0aW9uIHRpZXJzIHJlYWQgY2xlYXJseSFcbiAgICAgICAgY29uc3Qgc2tpcnRIID0gdGlsZS5lbGV2YXRpb24gKiBFTEVWX1NURVAgKyAxODtcbiAgICAgICAgdGhpcy50ZXJyYWluR2Z4LmZpbGxTdHlsZShlbGV2U2lkZUxlZnRbdGlsZS5lbGV2YXRpb25dLCAxKTtcbiAgICAgICAgdGhpcy5maWxsUG9seSh0aGlzLnRlcnJhaW5HZngsIFtcbiAgICAgICAgICBsZWZ0LFxuICAgICAgICAgIGJvdHRvbSxcbiAgICAgICAgICB7IHg6IGJvdHRvbS54LCB5OiBib3R0b20ueSArIHNraXJ0SCB9LFxuICAgICAgICAgIHsgeDogbGVmdC54LCB5OiBsZWZ0LnkgKyBza2lydEggfSxcbiAgICAgICAgXSk7XG4gICAgICAgIHRoaXMudGVycmFpbkdmeC5maWxsU3R5bGUoZWxldlNpZGVSaWdodFt0aWxlLmVsZXZhdGlvbl0sIDEpO1xuICAgICAgICB0aGlzLmZpbGxQb2x5KHRoaXMudGVycmFpbkdmeCwgW1xuICAgICAgICAgIGJvdHRvbSxcbiAgICAgICAgICByaWdodCxcbiAgICAgICAgICB7IHg6IHJpZ2h0LngsIHk6IHJpZ2h0LnkgKyBza2lydEggfSxcbiAgICAgICAgICB7IHg6IGJvdHRvbS54LCB5OiBib3R0b20ueSArIHNraXJ0SCB9LFxuICAgICAgICBdKTtcblxuICAgICAgICAvLyBUb3AgZmFjZSBmaWxsXG4gICAgICAgIGNvbnN0IGNoZWNrZXJUaW50ID0gKHIgKyBjKSAlIDIgPT09IDAgPyAwIDogLTB4MDYwNDAyO1xuICAgICAgICBsZXQgZmlsbENvbG9yID0gZWxldlRvcENvbG9yc1t0aWxlLmVsZXZhdGlvbl0gKyBjaGVja2VyVGludDtcbiAgICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ3N0cmVldCcpIHtcbiAgICAgICAgICBmaWxsQ29sb3IgPSAweGM2NzQ0YzsgLy8gRmlyZWQgdGVycmFjb3R0YSBicmljayBzdHJlZXRcbiAgICAgICAgfSBlbHNlIGlmICh0aWxlLnJvdyA9PT0gOSkge1xuICAgICAgICAgIGZpbGxDb2xvciA9IDB4Yjg4YjVhOyAvLyBTdG9uZS1saW5lZCByaXZlcmJhbmsgcXVheVxuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy50ZXJyYWluR2Z4LmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgICAgICB0aGlzLmZpbGxQb2x5KHRoaXMudGVycmFpbkdmeCwgW3RvcCwgcmlnaHQsIGJvdHRvbSwgbGVmdF0pO1xuXG4gICAgICAgIC8vIFN0cmVldCBicmljayBncmlkIHBhdHRlcm5cbiAgICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ3N0cmVldCcpIHtcbiAgICAgICAgICB0aGlzLnRlcnJhaW5HZngubGluZVN0eWxlKDEuMiwgMHg4ZTQ3MjksIDAuNTUpO1xuICAgICAgICAgIHRoaXMuc3Ryb2tlUG9seSh0aGlzLnRlcnJhaW5HZngsIFt0b3AsIHJpZ2h0LCBib3R0b20sIGxlZnRdKTtcbiAgICAgICAgICB0aGlzLnRlcnJhaW5HZngubGluZVN0eWxlKDEsIDB4ZTA5NjZjLCAwLjQpO1xuICAgICAgICAgIHRoaXMudGVycmFpbkdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgICAgICh0b3AueCArIGxlZnQueCkgLyAyLFxuICAgICAgICAgICAgKHRvcC55ICsgbGVmdC55KSAvIDIsXG4gICAgICAgICAgICAoYm90dG9tLnggKyByaWdodC54KSAvIDIsXG4gICAgICAgICAgICAoYm90dG9tLnkgKyByaWdodC55KSAvIDJcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMudGVycmFpbkdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgICAgICh0b3AueCArIHJpZ2h0LngpIC8gMixcbiAgICAgICAgICAgICh0b3AueSArIHJpZ2h0LnkpIC8gMixcbiAgICAgICAgICAgIChib3R0b20ueCArIGxlZnQueCkgLyAyLFxuICAgICAgICAgICAgKGJvdHRvbS55ICsgbGVmdC55KSAvIDJcbiAgICAgICAgICApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMudGVycmFpbkdmeC5saW5lU3R5bGUoMSwgMHg5YjZlNDQsIDAuMzgpO1xuICAgICAgICAgIHRoaXMuc3Ryb2tlUG9seSh0aGlzLnRlcnJhaW5HZngsIFt0b3AsIHJpZ2h0LCBib3R0b20sIGxlZnRdKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERyYXcgQ292ZXJlZCBCcmljayBEcmFpbnMgJiBKdW5jdGlvbiBCb3hlc1xuICAgICAgICBpZiAodGlsZS5oYXNEcmFpbikge1xuICAgICAgICAgIHRoaXMuZHJhd0RyYWluT25UaWxlKHRpbGUsIHB0LngsIHB0LnkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJhaW5PblRpbGUodGlsZTogVGlsZURhdGEsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjaGFubmVsQ29sb3IgPVxuICAgICAgdGlsZS5kcmFpblN0YXRlID09PSAnZmxvd2luZydcbiAgICAgICAgPyAweDJiNmNiMFxuICAgICAgICA6IHRpbGUuZHJhaW5TdGF0ZSA9PT0gJ2Jsb2NrZWQnXG4gICAgICAgID8gMHg4YjQ1MTNcbiAgICAgICAgOiAweDZiNmIzYTtcblxuICAgIGNvbnN0IHJpbUNvbG9yID0gMHg2ZjM1MWU7XG5cbiAgICAvLyBEcmF3IGNvbm5lY3RpbmcgYXJtcyB0byBhZGphY2VudCBkcmFpbnNcbiAgICBjb25zdCBkaXJzID0gW1xuICAgICAgeyBkcjogLTEsIGRjOiAwIH0sXG4gICAgICB7IGRyOiAxLCBkYzogMCB9LFxuICAgICAgeyBkcjogMCwgZGM6IC0xIH0sXG4gICAgICB7IGRyOiAwLCBkYzogMSB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCB7IGRyLCBkYyB9IG9mIGRpcnMpIHtcbiAgICAgIGNvbnN0IG5iID0gdGhpcy5zaW0uZ2V0VGlsZSh0aWxlLnJvdyArIGRyLCB0aWxlLmNvbCArIGRjKTtcbiAgICAgIGlmIChuYiAmJiAobmIuaGFzRHJhaW4gfHwgKHRpbGUuaXNPdXRsZXQgJiYgbmIua2luZCA9PT0gJ3JpdmVyJykpKSB7XG4gICAgICAgIGNvbnN0IG5iUHQgPSB0aGlzLmdyaWRUb1NjcmVlbihuYi5yb3csIG5iLmNvbCwgbmIuZWxldmF0aW9uKTtcbiAgICAgICAgY29uc3QgbXggPSAoY3ggKyBuYlB0LngpICogMC41O1xuICAgICAgICBjb25zdCBteSA9IChjeSArIG5iUHQueSkgKiAwLjU7XG4gICAgICAgIHRoaXMuZHJhaW5HZngubGluZVN0eWxlKDEwLCByaW1Db2xvciwgMC45Mik7XG4gICAgICAgIHRoaXMuZHJhaW5HZngubGluZUJldHdlZW4oY3gsIGN5LCBteCwgbXkpO1xuICAgICAgICB0aGlzLmRyYWluR2Z4LmxpbmVTdHlsZSg1LCBjaGFubmVsQ29sb3IsIDAuOTUpO1xuICAgICAgICB0aGlzLmRyYWluR2Z4LmxpbmVCZXR3ZWVuKGN4LCBjeSwgbXgsIG15KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDZW50cmFsIGJyaWNrIGp1bmN0aW9uIGJveCBjb3ZlclxuICAgIHRoaXMuZHJhaW5HZnguZmlsbFN0eWxlKHJpbUNvbG9yLCAxKTtcbiAgICB0aGlzLmRyYWluR2Z4LmZpbGxFbGxpcHNlKGN4LCBjeSwgMTgsIDExKTtcbiAgICB0aGlzLmRyYWluR2Z4LmZpbGxTdHlsZShjaGFubmVsQ29sb3IsIDEpO1xuICAgIHRoaXMuZHJhaW5HZnguZmlsbEVsbGlwc2UoY3gsIGN5LCAxMSwgNi41KTtcblxuICAgIC8vIFJpdmVyYmFuayBkaXNjaGFyZ2UgYXJjaCBoaWdobGlnaHRcbiAgICBpZiAodGlsZS5pc091dGxldCkge1xuICAgICAgdGhpcy5kcmFpbkdmeC5saW5lU3R5bGUoMiwgMHg2N2I3ZTgsIDAuOSk7XG4gICAgICB0aGlzLmRyYWluR2Z4LnN0cm9rZUVsbGlwc2UoY3gsIGN5LCAyMiwgMTMpO1xuICAgIH1cblxuICAgIC8vIEJsb2NrZWQganVuY3Rpb24gd2FybmluZyByaW5nXG4gICAgaWYgKHRpbGUuZHJhaW5TdGF0ZSA9PT0gJ2Jsb2NrZWQnKSB7XG4gICAgICB0aGlzLmRyYWluR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZjI1YzNiLCAwLjk1KTtcbiAgICAgIHRoaXMuZHJhaW5HZnguc3Ryb2tlRWxsaXBzZShjeCwgY3ksIDI2LCAxNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQnVpbGRpbmdTcHJpdGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBjb25zdCBhY3RpdmVCYWRnZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGNvbnN0IGtleSA9IGAke3J9XyR7Y31gO1xuICAgICAgICBjb25zdCBzcHJpdGVLZXkgPSB0aGlzLnNwcml0ZUtleUZvclRpbGUodGlsZSk7XG5cbiAgICAgICAgaWYgKHNwcml0ZUtleSkge1xuICAgICAgICAgIGFjdGl2ZUtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgcHQgPSB0aGlzLmdyaWRUb1NjcmVlbihyLCBjLCB0aWxlLmVsZXZhdGlvbik7XG4gICAgICAgICAgbGV0IHNwciA9IHRoaXMuYnVpbGRpbmdTcHJpdGVzLmdldChrZXkpO1xuICAgICAgICAgIGlmICghc3ByIHx8IHNwci50ZXh0dXJlLmtleSAhPT0gc3ByaXRlS2V5KSB7XG4gICAgICAgICAgICBpZiAoc3ByKSBzcHIuZGVzdHJveSgpO1xuICAgICAgICAgICAgc3ByID0gdGhpcy5hZGQuaW1hZ2UocHQueCwgcHQueSArIDE4LCBzcHJpdGVLZXkpLnNldE9yaWdpbigwLjUsIDAuODIpO1xuICAgICAgICAgICAgdGhpcy5idWlsZGluZ1Nwcml0ZXMuc2V0KGtleSwgc3ByKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBjb25zdCB0YXJnZXRTY2FsZSA9IHRoaXMuc2NhbGVGb3JTcHJpdGUoc3ByaXRlS2V5KTtcbiAgICAgICAgICBzcHIuc2V0U2NhbGUodGFyZ2V0U2NhbGUpO1xuICAgICAgICAgIHNwci5zZXRQb3NpdGlvbihwdC54LCBwdC55ICsgKHNwcml0ZUtleSA9PT0gJ2dyZWF0X2JhdGgnID8gMjIgOiAxOCkpO1xuICAgICAgICAgIHNwci5zZXREZXB0aCgxMCArIChyICsgYykgKiAxMCk7XG5cbiAgICAgICAgICAvLyBWaXN1YWwgdGludCBmb3IgY29udGFtaW5hdGVkIHdlbGwgb3IgdW5jb25uZWN0ZWQgYnVpbGRpbmdcbiAgICAgICAgICBpZiAodGlsZS5raW5kID09PSAnd2VsbCcgJiYgdGlsZS53ZWxsQ29udGFtaW5hdGVkKSB7XG4gICAgICAgICAgICBzcHIuc2V0VGludCgweDllYTg1ZCk7XG4gICAgICAgICAgfSBlbHNlIGlmICh0aWxlLmtpbmQgPT09ICdob3VzZScgJiYgIXRpbGUuZHJhaW5lZCkge1xuICAgICAgICAgICAgc3ByLnNldFRpbnQoMHhkOWI4YTMpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzcHIuY2xlYXJUaW50KCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhdHVzIGJhZGdlIGFib3ZlIGtleSBpbnRlcmFjdGl2ZSBidWlsZGluZ3NcbiAgICAgICAgICBjb25zdCBiYWRnZUluZm8gPSB0aGlzLmJhZGdlRm9yVGlsZSh0aWxlKTtcbiAgICAgICAgICBpZiAoYmFkZ2VJbmZvKSB7XG4gICAgICAgICAgICBhY3RpdmVCYWRnZXMuYWRkKGtleSk7XG4gICAgICAgICAgICBsZXQgYnR4dCA9IHRoaXMuYmFkZ2VUZXh0cy5nZXQoa2V5KTtcbiAgICAgICAgICAgIGlmICghYnR4dCkge1xuICAgICAgICAgICAgICBidHh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAgICAgICAudGV4dChwdC54LCBwdC55IC0gNDYsIGJhZGdlSW5mby5sYWJlbCwge1xuICAgICAgICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgICAgICAgICBjb2xvcjogJyNmZmY5ZWQnLFxuICAgICAgICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBiYWRnZUluZm8uYmcsXG4gICAgICAgICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgICAgICAgIC5zZXREZXB0aCg1NTApO1xuICAgICAgICAgICAgICB0aGlzLmJhZGdlVGV4dHMuc2V0KGtleSwgYnR4dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBidHh0LnNldFRleHQoYmFkZ2VJbmZvLmxhYmVsKTtcbiAgICAgICAgICAgICAgYnR4dC5zZXRCYWNrZ3JvdW5kQ29sb3IoYmFkZ2VJbmZvLmJnKTtcbiAgICAgICAgICAgICAgYnR4dC5zZXRQb3NpdGlvbihwdC54LCBwdC55IC0gNDYpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlbW92ZSBzdGFsZSBzcHJpdGVzICYgYmFkZ2VzXG4gICAgZm9yIChjb25zdCBbaywgc3ByXSBvZiB0aGlzLmJ1aWxkaW5nU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlS2V5cy5oYXMoaykpIHtcbiAgICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5idWlsZGluZ1Nwcml0ZXMuZGVsZXRlKGspO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtrLCB0eHRdIG9mIHRoaXMuYmFkZ2VUZXh0cy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlQmFkZ2VzLmhhcyhrKSkge1xuICAgICAgICB0eHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmJhZGdlVGV4dHMuZGVsZXRlKGspO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3ByaXRlS2V5Rm9yVGlsZSh0aWxlOiBUaWxlRGF0YSk6IHN0cmluZyB8IG51bGwge1xuICAgIHN3aXRjaCAodGlsZS5raW5kKSB7XG4gICAgICBjYXNlICdob3VzZSc6XG4gICAgICAgIHJldHVybiAnaG91c2UnO1xuICAgICAgY2FzZSAnZ3JlYXRfYmF0aCc6XG4gICAgICAgIHJldHVybiAnZ3JlYXRfYmF0aCc7XG4gICAgICBjYXNlICd3ZWxsJzpcbiAgICAgICAgcmV0dXJuICd3ZWxsJztcbiAgICAgIGNhc2UgJ21hcmtldF9zdGFsbCc6XG4gICAgICAgIHJldHVybiAnbWFya2V0X3N0YWxsJztcbiAgICAgIGNhc2UgJ2NlbnRyYWxfc3F1YXJlJzpcbiAgICAgICAgcmV0dXJuICdjZW50cmFsX3NxdWFyZSc7XG4gICAgICBjYXNlICdwYWxtJzpcbiAgICAgICAgcmV0dXJuICdwYWxtX3RyZWUnO1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzY2FsZUZvclNwcml0ZShrZXk6IHN0cmluZyk6IG51bWJlciB7XG4gICAgc3dpdGNoIChrZXkpIHtcbiAgICAgIGNhc2UgJ2dyZWF0X2JhdGgnOlxuICAgICAgICByZXR1cm4gMC4zNDtcbiAgICAgIGNhc2UgJ2hvdXNlJzpcbiAgICAgICAgcmV0dXJuIDAuMzk7XG4gICAgICBjYXNlICd3ZWxsJzpcbiAgICAgICAgcmV0dXJuIDAuMjg7XG4gICAgICBjYXNlICdtYXJrZXRfc3RhbGwnOlxuICAgICAgICByZXR1cm4gMC4zODtcbiAgICAgIGNhc2UgJ2NlbnRyYWxfc3F1YXJlJzpcbiAgICAgICAgcmV0dXJuIDAuNDI7XG4gICAgICBjYXNlICdwYWxtX3RyZWUnOlxuICAgICAgICByZXR1cm4gMC4zNDtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHJldHVybiAwLjM1O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmFkZ2VGb3JUaWxlKHRpbGU6IFRpbGVEYXRhKTogeyBsYWJlbDogc3RyaW5nOyBiZzogc3RyaW5nIH0gfCBudWxsIHtcbiAgICBpZiAodGlsZS5raW5kID09PSAnbWFya2V0X3N0YWxsJykge1xuICAgICAgaWYgKHRpbGUuc3RhbGxOZWVkc0NoZWNrKSByZXR1cm4geyBsYWJlbDogJ0NoZWNrIFdlaWdodHMhJywgYmc6ICcjYjg1MjMyJyB9O1xuICAgICAgaWYgKHRpbGUuc3RhbGxWZXJpZmllZCkgcmV0dXJuIHsgbGFiZWw6ICdTZWFsZWQgXHUyNzEzJywgYmc6ICcjMmY3YTRkJyB9O1xuICAgIH1cbiAgICBpZiAodGlsZS5raW5kID09PSAnd2VsbCcgJiYgdGlsZS53ZWxsQ29udGFtaW5hdGVkKSB7XG4gICAgICByZXR1cm4geyBsYWJlbDogJ1BvbGx1dGVkISBUcmFjZScsIGJnOiAnIzhhNmIxYicgfTtcbiAgICB9XG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ2dyZWF0X2JhdGgnKSB7XG4gICAgICBpZiAodGlsZS5iYXRoQ2xlYW4pIHtcbiAgICAgICAgcmV0dXJuIHsgbGFiZWw6IGBCYXRoIE9LICgke3RpbGUuYmF0aFF1ZXVlfSlgLCBiZzogJyMyMzQ3NmInIH07XG4gICAgICB9XG4gICAgICByZXR1cm4geyBsYWJlbDogYFF1ZXVlICR7dGlsZS5iYXRoUXVldWV9ISBOZWVkIERyYWluL1dlbGxgLCBiZzogJyNhODQ0MmEnIH07XG4gICAgfVxuICAgIGlmICh0aWxlLmtpbmQgPT09ICdob3VzZScgJiYgIXRpbGUuZHJhaW5lZCkge1xuICAgICAgcmV0dXJuIHsgbGFiZWw6ICdOZWVkcyBEcmFpbicsIGJnOiAnIzk5NTQyNicgfTtcbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIHNwYXduVGlsZUVmZmVjdChyb3c6IG51bWJlciwgY29sOiBudW1iZXIsIGtpbmQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLnNpbS5nZXRUaWxlKHJvdywgY29sKTtcbiAgICBpZiAoIXRpbGUpIHJldHVybjtcbiAgICBjb25zdCBwdCA9IHRoaXMuZ3JpZFRvU2NyZWVuKHJvdywgY29sLCB0aWxlLmVsZXZhdGlvbik7XG5cbiAgICBpZiAoa2luZCA9PT0gJ3BsYWNlJykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5idWlsZGluZ1Nwcml0ZXMuZ2V0KGAke3Jvd31fJHtjb2x9YCk7XG4gICAgICBpZiAoc3ByKSB7XG4gICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHNwci5zY2FsZVg7XG4gICAgICAgIHNwci5zZXRTY2FsZShiYXNlU2NhbGUgKiAwLjc4KTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzcHIsXG4gICAgICAgICAgc2NhbGVYOiBiYXNlU2NhbGUsXG4gICAgICAgICAgc2NhbGVZOiBiYXNlU2NhbGUsXG4gICAgICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5PdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdjZWxlYnJhdGUnKSB7XG4gICAgICBjb25zdCBjb2xvcnMgPSBbMHhmNGI5NDIsIDB4ZTg2YzNhLCAweDNiODJjNCwgMHhmZGYwYzQsIDB4NGNhOTZjXTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3Qgc3BkID0gNDAgKyBNYXRoLnJhbmRvbSgpICogMTEwO1xuICAgICAgICB0aGlzLmNvbmZldHRpLnB1c2goe1xuICAgICAgICAgIHg6IHB0LnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMCxcbiAgICAgICAgICB5OiBwdC55IC0gMjQsXG4gICAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZCxcbiAgICAgICAgICB2eTogLTcwIC0gTWF0aC5yYW5kb20oKSAqIDkwLFxuICAgICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICBtYXhBZ2U6IDEuNiArIE1hdGgucmFuZG9tKCkgKiAxLjEsXG4gICAgICAgICAgc2l6ZTogMy41ICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ3JpcHBsZScgfHwga2luZCA9PT0gJ3NlYWwnKSB7XG4gICAgICBjb25zdCBjb2xvciA9IGtpbmQgPT09ICdzZWFsJyA/IDB4ZjJjMTRlIDogMHg1NmI0ZTk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpIC8gMTQpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgICAgeDogcHQueCxcbiAgICAgICAgICB5OiBwdC55IC0gNixcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiA1NSxcbiAgICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiAyOCAtIDE4LFxuICAgICAgICAgIGNvbG9yLFxuICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICBtYXhBZ2U6IDAuNjUsXG4gICAgICAgICAgc2l6ZTogMy4yLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNlZWRDaXRpemVucygpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvcnMgPSBbMHhlOGI1NWQsIDB4M2M2ZTljLCAweGM3NWMzYSwgMHhmMmRmYzRdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgY29uc3QgciA9IDIgKyBNYXRoLnJhbmRvbSgpICogNTtcbiAgICAgIGNvbnN0IGMgPSAzICsgTWF0aC5yYW5kb20oKSAqIDU7XG4gICAgICBjb25zdCBwdCA9IHRoaXMuZ3JpZFRvU2NyZWVuKHIsIGMsIHIgPD0gMiA/IDMgOiByIDw9IDUgPyAyIDogMSk7XG4gICAgICB0aGlzLmNpdGl6ZW5zLnB1c2goe1xuICAgICAgICB4OiBwdC54LFxuICAgICAgICB5OiBwdC55LFxuICAgICAgICB0eDogcHQueCxcbiAgICAgICAgdHk6IHB0LnksXG4gICAgICAgIHR1bmljQ29sb3I6IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gU3RlcCBzaW11bGF0aW9uXG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICAvLyBLZXlib2FyZCBjYW1lcmEgcGFuXG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzTW9kYWxPcGVuRm4oKSkge1xuICAgICAgY29uc3QgcGFuU3BlZWQgPSAzNDAgKiBkdCAvIHRoaXMuY2FtZXJhcy5tYWluLnpvb207XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLndhc2Q/LkEuaXNEb3duKSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYIC09IHBhblNwZWVkO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMud2FzZD8uRC5pc0Rvd24pIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggKz0gcGFuU3BlZWQ7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy53YXNkPy5XLmlzRG93bikgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWSAtPSBwYW5TcGVlZDtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMud2FzZD8uUy5pc0Rvd24pIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFkgKz0gcGFuU3BlZWQ7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXNBbmRFZmZlY3RzKGR0KTtcbiAgICB0aGlzLmRyYXdEeW5hbWljT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZXNBbmRFZmZlY3RzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyAxLiBSaXZlciBzaGltbWVyIGxpbmVzXG4gICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMiwgMHg1Y2E2ZTAsIDAuMzgpO1xuICAgIGZvciAobGV0IHIgPSAxMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5ncmlkVG9TY3JlZW4ociwgYywgMCk7XG4gICAgICAgIGNvbnN0IHNoaWZ0ID0gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDIuMiArIGMgKiAwLjkgKyByKSAqIDg7XG4gICAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4ocHQueCAtIDE0ICsgc2hpZnQsIHB0LnkgLSAyLCBwdC54ICsgMTAgKyBzaGlmdCwgcHQueSArIDQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFNwYXduICYgdXBkYXRlIHZhcG9yIGNsb3VkcyBvbiBibG9ja2VkL2JhY2tlZC11cCBkcmFpbnMgKyB3YXRlciBkcm9wbGV0cyBvbiBmbG93aW5nIGRyYWluc1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGlmICghdC5oYXNEcmFpbikgY29udGludWU7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5ncmlkVG9TY3JlZW4ociwgYywgdC5lbGV2YXRpb24pO1xuXG4gICAgICAgIGlmICgodC5kcmFpblN0YXRlID09PSAnYmxvY2tlZCcgfHwgdC5kcmFpblN0YXRlID09PSAnYmFja2VkX3VwJykgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMy44KSB7XG4gICAgICAgICAgdGhpcy52YXBvclB1ZmZzLnB1c2goe1xuICAgICAgICAgICAgeDogcHQueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICAgICAgeTogcHQueSAtIDQsXG4gICAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgICAgICB2eTogLTI0IC0gTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICAgICAgYWdlOiAwLFxuICAgICAgICAgICAgbWF4QWdlOiAxLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNSxcbiAgICAgICAgICAgIHJhZGl1czogNSArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2UgaWYgKHQuZHJhaW5TdGF0ZSA9PT0gJ2Zsb3dpbmcnICYmIHQuZmxvd1RhcmdldCAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAxLjkpIHtcbiAgICAgICAgICBjb25zdCBkZXN0VGlsZSA9IHRoaXMuc2ltLmdldFRpbGUodC5mbG93VGFyZ2V0LnJvdywgdC5mbG93VGFyZ2V0LmNvbCk7XG4gICAgICAgICAgY29uc3QgZGVzdFB0ID0gdGhpcy5ncmlkVG9TY3JlZW4oXG4gICAgICAgICAgICB0LmZsb3dUYXJnZXQucm93LFxuICAgICAgICAgICAgdC5mbG93VGFyZ2V0LmNvbCxcbiAgICAgICAgICAgIGRlc3RUaWxlID8gZGVzdFRpbGUuZWxldmF0aW9uIDogMFxuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy53YXRlckRyb3BsZXRzLnB1c2goe1xuICAgICAgICAgICAgZnJvbVg6IHB0LngsXG4gICAgICAgICAgICBmcm9tWTogcHQueSxcbiAgICAgICAgICAgIHRvWDogZGVzdFB0LngsXG4gICAgICAgICAgICB0b1k6IGRlc3RQdC55LFxuICAgICAgICAgICAgdDogMCxcbiAgICAgICAgICAgIHNwZWVkOiAxLjM1LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHdhdGVyIGRyb3BsZXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMud2F0ZXJEcm9wbGV0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMud2F0ZXJEcm9wbGV0c1tpXTtcbiAgICAgIGQudCArPSBkdCAqIGQuc3BlZWQ7XG4gICAgICBpZiAoZC50ID49IDEpIHtcbiAgICAgICAgdGhpcy53YXRlckRyb3BsZXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKGQuZnJvbVgsIGQudG9YLCBkLnQpO1xuICAgICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkxpbmVhcihkLmZyb21ZLCBkLnRvWSwgZC50KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4N2RkM2ZjLCAwLjkpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHgsIHksIDMuMik7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHJpc2luZyB2YXBvciBjbG91ZHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy52YXBvclB1ZmZzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB2ID0gdGhpcy52YXBvclB1ZmZzW2ldO1xuICAgICAgdi5hZ2UgKz0gZHQ7XG4gICAgICBpZiAodi5hZ2UgPj0gdi5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy52YXBvclB1ZmZzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICB2LnggKz0gdi52eCAqIGR0O1xuICAgICAgdi55ICs9IHYudnkgKiBkdDtcbiAgICAgIGNvbnN0IHAgPSB2LmFnZSAvIHYubWF4QWdlO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHApICogMC42NTtcbiAgICAgIGNvbnN0IHJhZCA9IHYucmFkaXVzICogKDEgKyBwICogMS4xNSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGQ4ZTBiOCwgYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHYueCwgdi55LCByYWQpO1xuICAgIH1cblxuICAgIC8vIDMuIENpdGl6ZW5zIHN0cm9sbGluZyAmIGNlbGVicmF0aW5nXG4gICAgY29uc3QgY2VsZWJyYXRpbmcgPSB0aGlzLnNpbS5jZWxlYnJhdGlvblRpbWVyID4gMDtcbiAgICBjb25zdCBzcXVhcmVQdCA9IHRoaXMuZ3JpZFRvU2NyZWVuKDQsIDUsIDIpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNpdGl6ZW5zKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChjLnR4IC0gYy54LCBjLnR5IC0gYy55KTtcbiAgICAgIGlmIChkaXN0IDwgNikge1xuICAgICAgICBpZiAoY2VsZWJyYXRpbmcpIHtcbiAgICAgICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgICAgYy50eCA9IHNxdWFyZVB0LnggKyBNYXRoLmNvcyhhbmcpICogKDM0ICsgTWF0aC5yYW5kb20oKSAqIDI0KTtcbiAgICAgICAgICBjLnR5ID0gc3F1YXJlUHQueSArIE1hdGguc2luKGFuZykgKiAoMTggKyBNYXRoLnJhbmRvbSgpICogMTQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFBpY2sgYSBzdHJlZXQgb3IgYmF0aCB0aWxlXG4gICAgICAgICAgY29uc3Qgc3IgPSAyICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNik7XG4gICAgICAgICAgY29uc3Qgc2MgPSAzICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNSk7XG4gICAgICAgICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5ncmlkW3NyXVtzY107XG4gICAgICAgICAgY29uc3Qgc3B0ID0gdGhpcy5ncmlkVG9TY3JlZW4oc3IsIHNjLCBzdC5lbGV2YXRpb24pO1xuICAgICAgICAgIGMudHggPSBzcHQueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4O1xuICAgICAgICAgIGMudHkgPSBzcHQueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzcGQgPSBjZWxlYnJhdGluZyA/IDU0IDogMjY7XG4gICAgICAgIGMueCArPSAoKGMudHggLSBjLngpIC8gZGlzdCkgKiBzcGQgKiBkdDtcbiAgICAgICAgYy55ICs9ICgoYy50eSAtIGMueSkgLyBkaXN0KSAqIHNwZCAqIGR0O1xuICAgICAgfVxuXG4gICAgICBjb25zdCBob3AgPSBjZWxlYnJhdGluZyA/IE1hdGguYWJzKE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA5ICsgYy5waGFzZSkpICogNiA6IE1hdGguYWJzKE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0ICsgYy5waGFzZSkpICogMS41O1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHgyYzE4MTAsIDAuMyk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxFbGxpcHNlKGMueCwgYy55ICsgMiwgNywgMy41KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKGMudHVuaWNDb2xvciwgMSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoYy54LCBjLnkgLSA0IC0gaG9wLCAzLjUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHg2ZTQ0MmIsIDEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKGMueCwgYy55IC0gOC41IC0gaG9wLCAyLjIpO1xuICAgIH1cblxuICAgIC8vIENvbnRpbnVvdXMgY2VsZWJyYXRpb24gc3BhcmtsZXNcbiAgICBpZiAoY2VsZWJyYXRpbmcgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMTYpIHtcbiAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgIHg6IHNxdWFyZVB0LnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA3MCxcbiAgICAgICAgeTogc3F1YXJlUHQueSAtIDIwIC0gTWF0aC5yYW5kb20oKSAqIDIwLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzUsXG4gICAgICAgIHZ5OiAtNDUgLSBNYXRoLnJhbmRvbSgpICogNDUsXG4gICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC41ID8gMHhmNGI5NDIgOiAweGU4NmMzYSxcbiAgICAgICAgYWdlOiAwLFxuICAgICAgICBtYXhBZ2U6IDEuMixcbiAgICAgICAgc2l6ZTogMy41LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNC4gQ29uZmV0dGkgLyByaXBwbGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY29uZmV0dGkubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmNvbmZldHRpW2ldO1xuICAgICAgcC5hZ2UgKz0gZHQ7XG4gICAgICBpZiAocC5hZ2UgPj0gcC5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52eSArPSAxMjAgKiBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgY29uc3QgYWxwaGEgPSAxIC0gcC5hZ2UgLyBwLm1heEFnZTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFJlY3QocC54IC0gcC5zaXplIC8gMiwgcC55IC0gcC5zaXplIC8gMiwgcC5zaXplLCBwLnNpemUpO1xuICAgIH1cblxuICAgIC8vIDUuIFVwc3RyZWFtIHBvbGx1dGlvbiB0cmFjZSB0aW1lclxuICAgIGlmICh0aGlzLnRyYWNlTGluZSkge1xuICAgICAgdGhpcy50cmFjZUxpbmUudGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50cmFjZUxpbmUudGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnRyYWNlTGluZSA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHluYW1pY092ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBUdXRvcmlhbCB0YXJnZXQgdGlsZSBnbG93ICsgYm91bmNpbmcgcG9pbnRlciBiZWFjb25cbiAgICBjb25zdCBzdGVwID0gdGhpcy5zaW0uZ2V0Q3VycmVudFR1dG9yaWFsU3RlcCgpO1xuICAgIGlmIChzdGVwPy5oaWdobGlnaHRUaWxlICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBodCA9IHRoaXMuc2ltLmdldFRpbGUoc3RlcC5oaWdobGlnaHRUaWxlLnJvdywgc3RlcC5oaWdobGlnaHRUaWxlLmNvbCk7XG4gICAgICBpZiAoaHQpIHtcbiAgICAgICAgY29uc3QgcHQgPSB0aGlzLmdyaWRUb1NjcmVlbihodC5yb3csIGh0LmNvbCwgaHQuZWxldmF0aW9uKTtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDUuMikgKiAwLjM1O1xuICAgICAgICBjb25zdCBodyA9IFRJTEVfVyAvIDI7XG4gICAgICAgIGNvbnN0IGhoID0gVElMRV9IIC8gMjtcbiAgICAgICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxTdHlsZSgweGZmZTA2NiwgMC4yNSArIHB1bHNlICogMC4xOCk7XG4gICAgICAgIHRoaXMuZmlsbFBvbHkodGhpcy5vdmVybGF5R2Z4LCBbXG4gICAgICAgICAgeyB4OiBwdC54LCB5OiBwdC55IC0gaGggfSxcbiAgICAgICAgICB7IHg6IHB0LnggKyBodywgeTogcHQueSB9LFxuICAgICAgICAgIHsgeDogcHQueCwgeTogcHQueSArIGhoIH0sXG4gICAgICAgICAgeyB4OiBwdC54IC0gaHcsIHk6IHB0LnkgfSxcbiAgICAgICAgXSk7XG4gICAgICAgIHRoaXMuZHJhd0RpYW1vbmRPdXRsaW5lKHB0LngsIHB0LnksIDB4ZmZmM2ExLCAzLjgsIDAuOTUpO1xuXG4gICAgICAgIC8vIEJvdW5jaW5nIHBvaW50ZXIgYXJyb3cgYWJvdmUgdGlsZVxuICAgICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNikgKiA1O1xuICAgICAgICBjb25zdCBheSA9IHB0LnkgLSAzNCArIGJvYjtcbiAgICAgICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxTdHlsZSgweGI4NTIzMiwgMC45NSk7XG4gICAgICAgIHRoaXMuZmlsbFBvbHkodGhpcy5vdmVybGF5R2Z4LCBbXG4gICAgICAgICAgeyB4OiBwdC54LCB5OiBheSArIDE0IH0sXG4gICAgICAgICAgeyB4OiBwdC54IC0gMTAsIHk6IGF5IH0sXG4gICAgICAgICAgeyB4OiBwdC54ICsgMTAsIHk6IGF5IH0sXG4gICAgICAgIF0pO1xuICAgICAgICB0aGlzLm92ZXJsYXlHZngubGluZVN0eWxlKDIsIDB4ZmZmM2ExLCAxKTtcbiAgICAgICAgdGhpcy5zdHJva2VQb2x5KHRoaXMub3ZlcmxheUdmeCwgW1xuICAgICAgICAgIHsgeDogcHQueCwgeTogYXkgKyAxNCB9LFxuICAgICAgICAgIHsgeDogcHQueCAtIDEwLCB5OiBheSB9LFxuICAgICAgICAgIHsgeDogcHQueCArIDEwLCB5OiBheSB9LFxuICAgICAgICBdKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIb3ZlciB0aWxlIGhpZ2hsaWdodFxuICAgIGlmICh0aGlzLmhvdmVyVGlsZSAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5pc01vZGFsT3BlbkZuKCkpIHtcbiAgICAgIGNvbnN0IGh0ID0gdGhpcy5zaW0uZ2V0VGlsZSh0aGlzLmhvdmVyVGlsZS5yb3csIHRoaXMuaG92ZXJUaWxlLmNvbCk7XG4gICAgICBpZiAoaHQgJiYgaHQua2luZCAhPT0gJ3JpdmVyJykge1xuICAgICAgICBjb25zdCBwdCA9IHRoaXMuZ3JpZFRvU2NyZWVuKGh0LnJvdywgaHQuY29sLCBodC5lbGV2YXRpb24pO1xuICAgICAgICB0aGlzLmRyYXdEaWFtb25kT3V0bGluZShwdC54LCBwdC55LCAweGZmZjVkNiwgMi41LCAwLjkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwc3RyZWFtIGNvbnRhbWluYXRpb24gdHJhY2UgbGluZVxuICAgIGlmICh0aGlzLnRyYWNlTGluZSkge1xuICAgICAgY29uc3QgdEZyb20gPSB0aGlzLnNpbS5nZXRUaWxlKHRoaXMudHJhY2VMaW5lLmZyb20ucm93LCB0aGlzLnRyYWNlTGluZS5mcm9tLmNvbCk7XG4gICAgICBjb25zdCB0VG8gPSB0aGlzLnNpbS5nZXRUaWxlKHRoaXMudHJhY2VMaW5lLnRvLnJvdywgdGhpcy50cmFjZUxpbmUudG8uY29sKTtcbiAgICAgIGlmICh0RnJvbSAmJiB0VG8pIHtcbiAgICAgICAgY29uc3QgcDEgPSB0aGlzLmdyaWRUb1NjcmVlbih0RnJvbS5yb3csIHRGcm9tLmNvbCwgdEZyb20uZWxldmF0aW9uKTtcbiAgICAgICAgY29uc3QgcDIgPSB0aGlzLmdyaWRUb1NjcmVlbih0VG8ucm93LCB0VG8uY29sLCB0VG8uZWxldmF0aW9uKTtcbiAgICAgICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSg0LCAweGZmZDE2NiwgMC45NSk7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gMTA7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkgKz0gMikge1xuICAgICAgICAgIGNvbnN0IGF4ID0gUGhhc2VyLk1hdGguTGluZWFyKHAxLngsIHAyLngsIGkgLyBzdGVwcyk7XG4gICAgICAgICAgY29uc3QgYXkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocDEueSwgcDIueSwgaSAvIHN0ZXBzKSAtIDEwO1xuICAgICAgICAgIGNvbnN0IGJ4ID0gUGhhc2VyLk1hdGguTGluZWFyKHAxLngsIHAyLngsIChpICsgMSkgLyBzdGVwcyk7XG4gICAgICAgICAgY29uc3QgYnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocDEueSwgcDIueSwgKGkgKyAxKSAvIHN0ZXBzKSAtIDEwO1xuICAgICAgICAgIHRoaXMub3ZlcmxheUdmeC5saW5lQmV0d2VlbihheCwgYXksIGJ4LCBieSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5kcmF3RGlhbW9uZE91dGxpbmUocDIueCwgcDIueSwgMHhmZjU5NWUsIDMuNSwgMC45NSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGlhbW9uZE91dGxpbmUoXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgd2lkdGg6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGh3ID0gVElMRV9XIC8gMjtcbiAgICBjb25zdCBoaCA9IFRJTEVfSCAvIDI7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSh3aWR0aCwgY29sb3IsIGFscGhhKTtcbiAgICB0aGlzLnN0cm9rZVBvbHkodGhpcy5vdmVybGF5R2Z4LCBbXG4gICAgICB7IHg6IGN4LCB5OiBjeSAtIGhoIH0sXG4gICAgICB7IHg6IGN4ICsgaHcsIHk6IGN5IH0sXG4gICAgICB7IHg6IGN4LCB5OiBjeSArIGhoIH0sXG4gICAgICB7IHg6IGN4IC0gaHcsIHk6IGN5IH0sXG4gICAgXSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IEVkdUNhcmREZWYsIEVkdUNhcmRJZCwgRGlzdHJpY3RNaWxlc3RvbmUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEVEVV9DQVJEUzogUmVjb3JkPEVkdUNhcmRJZCwgRWR1Q2FyZERlZj4gPSB7XG4gIGVsZXZhdGlvbl9kcmFpbnM6IHtcbiAgICBpZDogJ2VsZXZhdGlvbl9kcmFpbnMnLFxuICAgIHRhZzogJ0dyYXZpdHkgJiBIeWRyYXVsaWNzJyxcbiAgICB0aXRsZTogJ0dyYXZpdHktRmVkIENvdmVyZWQgQnJpY2sgRHJhaW5zJyxcbiAgICBib2R5OiAnV2F0ZXIgYWx3YXlzIGZsb3dzIGRvd25oaWxsISBJbiBNb2hlbmpvLURhcm8sIGVuZ2luZWVycyB1c2VkIGJyb256ZSBwbHVtYiBsaW5lcyBhbmQgYnJpY2sgY2hhbm5lbHMgc2xvcGVkIHRvd2FyZCB0aGUgcml2ZXIgc28gaG91c2Vob2xkIHdhc3Rld2F0ZXIgZmxvd2VkIHNtb290aGx5IGZyb20gaGlnaGVyIHRlcnJhY2VzIGRvd24gdG8gcml2ZXJiYW5rIG91dGxldHNcdTIwMTRubyBwdW1wcyBuZWVkZWQuJyxcbiAgICByZWFsV29ybGQ6ICdNb2Rlcm4gY2l0eSBzdG9ybSBkcmFpbnMgYW5kIHNld2VyIHBpcGVzIHN0aWxsIHJlbHkgb24gZ3Jhdml0eSBzbG9wZXMgY2FsY3VsYXRlZCBieSBjaXZpbCBlbmdpbmVlcnMgc28gd2FzdGV3YXRlciBmbG93cyBuYXR1cmFsbHkgd2l0aG91dCBleHBlbnNpdmUgZWxlY3RyaWMgcHVtcHMuJyxcbiAgfSxcbiAgc2lsdF9ibG9ja2FnZToge1xuICAgIGlkOiAnc2lsdF9ibG9ja2FnZScsXG4gICAgdGFnOiAnU2FuaXRhdGlvbiBNYWludGVuYW5jZScsXG4gICAgdGl0bGU6ICdTaWx0IEJsb2NrYWdlcyAmIEp1bmN0aW9uIEJveGVzJyxcbiAgICBib2R5OiAnV2hlbiBtdWQgYW5kIHNpbHQgY29sbGVjdCBpbnNpZGUgYSBicmljayBqdW5jdGlvbiBib3gsIHdhc3Rld2F0ZXIgYmFja3MgdXAgYW5kIHJlbGVhc2VzIHdhcm5pbmcgdmFwb3IgY2xvdWRzLiBUYXAgYW55IHN0ZWFtaW5nIGp1bmN0aW9uIGJveCB3aXRoIHRoZSBJbnNwZWN0IC8gQ2xlYXIgdG9vbCB0byBzY29vcCBvdXQgdGhlIHNpbHQgYW5kIHJlc3RvcmUgY2xlYW4gaW5kaWdvIHdhdGVyIGZsb3chJyxcbiAgICByZWFsV29ybGQ6ICdIYXJhcHBhbiBjaXRpZXMgaW52ZW50ZWQgcmVtb3ZhYmxlIGJyaWNrIGluc3BlY3Rpb24gY292ZXJzXHUyMDE0anVzdCBsaWtlIG1vZGVybiBzdHJlZXQgbWFuaG9sZXNcdTIwMTRzbyBjaXR5IHdvcmtlcnMgY291bGQgc2FmZWx5IGNsZWFyIGNsb2dzIHdpdGhvdXQgZGlnZ2luZyB1cCB0aGUgd2hvbGUgc3RyZWV0LicsXG4gIH0sXG4gIHdlbGxfY29udGFtaW5hdGlvbjoge1xuICAgIGlkOiAnd2VsbF9jb250YW1pbmF0aW9uJyxcbiAgICB0YWc6ICdQdWJsaWMgSGVhbHRoJyxcbiAgICB0aXRsZTogJ1dlbGxzICYgVXBzdHJlYW0gUG9sbHV0aW9uIFRyYWNpbmcnLFxuICAgIGJvZHk6ICdBIHJlc2lkZW50aWFsIHdlbGwgdHVybmVkIG11cmt5ISBXaGVuIGEgbmVhcmJ5IHVwaGlsbCBkcmFpbiBiYWNrcyB1cCwgZGlydHkgd2F0ZXIgY2FuIHNlZXAgaW50byBjbGVhbiB3ZWxsIHdhdGVyLiBUYXAgdGhlIG11cmt5IHdlbGwgd2l0aCBJbnNwZWN0IC8gQ2xlYXIgdG8gdHJhY2UgdXBzdHJlYW0gdG8gdGhlIGNsb2dnZWQgZHJhaW4sIHRoZW4gY2xlYXIgdGhlIGJsb2NrYWdlIHRvIHJlc3RvcmUgZnJlc2ggZHJpbmtpbmcgd2F0ZXIuJyxcbiAgICByZWFsV29ybGQ6ICdQcm90ZWN0aW5nIGRyaW5raW5nIHdhdGVyIGZyb20gc2V3YWdlIGxlYWtzIGlzIG9uZSBvZiB0aGUgbW9zdCBpbXBvcnRhbnQgam9icyBpbiBwdWJsaWMgaGVhbHRoXHUyMDE0a25vd24gdG9kYXkgYXMgd2F0ZXJzaGVkIGFuZCBncm91bmR3YXRlciBwcm90ZWN0aW9uLicsXG4gIH0sXG4gIGdyZWF0X2JhdGg6IHtcbiAgICBpZDogJ2dyZWF0X2JhdGgnLFxuICAgIHRhZzogJ0NpdmljIEFyY2hpdGVjdHVyZScsXG4gICAgdGl0bGU6ICdUaGUgR3JlYXQgQmF0aCBvZiBNb2hlbmpvLURhcm8nLFxuICAgIGJvZHk6ICdNb2hlbmpvLURhcm9cdTIwMTlzIGZhbW91cyBHcmVhdCBCYXRoIHdhcyBhIHdhdGVycHJvb2ZlZCBicmljayBwb29sIHdoZXJlIGNpdGl6ZW5zIGdhdGhlcmVkIHRvIGJhdGhlIGFuZCBzb2NpYWxpemUuIENvbm5lY3QgeW91ciBHcmVhdCBCYXRoIHRvIGJvdGggYSBmbG93aW5nIGRvd25oaWxsIGRyYWluIGFuZCBhIGNsZWFuIG5lYXJieSB3ZWxsIHNvIHZpc2l0b3IgcXVldWVzIHN0YXkgaGFwcHkgYW5kIENpdmljIEhlYWx0aCBzb2FycyEnLFxuICAgIHJlYWxXb3JsZDogJ0luc3RlYWQgb2YgZ2lhbnQgcm95YWwgcGFsYWNlcywgSW5kdXMgY2l0aWVzIGludmVzdGVkIGluIHNoYXJlZCBwdWJsaWMgd2F0ZXIgaW5mcmFzdHJ1Y3R1cmVcdTIwMTRzaG93aW5nIGhvdyBjbGVhbiBwdWJsaWMgc3BhY2VzIHN0cmVuZ3RoZW4gYW4gZW50aXJlIGNvbW11bml0eS4nLFxuICB9LFxuICB0cmFkZV93ZWlnaHRzOiB7XG4gICAgaWQ6ICd0cmFkZV93ZWlnaHRzJyxcbiAgICB0YWc6ICdNYXRoZW1hdGljcyAmIEZhaXIgVHJhZGUnLFxuICAgIHRpdGxlOiAnU3RhbmRhcmRpemVkIFN0b25lIFRyYWRlIFdlaWdodHMnLFxuICAgIGJvZHk6ICdBY3Jvc3MgaHVuZHJlZHMgb2YgbWlsZXMgb2YgdGhlIEluZHVzIFZhbGxleSwgbWVyY2hhbnRzIHVzZWQgaWRlbnRpY2FsIHBvbGlzaGVkIGNoZXJ0IHN0b25lIGN1YmVzIGluIGV4YWN0IGRvdWJsaW5nIHJhdGlvcyAoMSwgMiwgNCwgOCwgMTYpLiBJbnNwZWN0IG1hcmtldCBzdGFsbHMgYW5kIGJhbGFuY2UgdGhlIHNjYWxlIHRvIHZlcmlmeSBmYWlyIHRyYWRlIGFuZCBlYXJuIGNpdmljIFJlcHV0YXRpb24hJyxcbiAgICByZWFsV29ybGQ6ICdTdGFuZGFyZGl6ZWQgd2VpZ2h0cyBhbmQgbWVhc3VyZW1lbnRzIChsaWtlIGdyYW1zLCBraWxvZ3JhbXMsIGFuZCBtZXRlcnMgdG9kYXkpIGxldCBwZW9wbGUgZnJvbSBkaWZmZXJlbnQgdG93bnMgdHJhZGUgaG9uZXN0bHkgd2l0aG91dCBhcmd1bWVudHMuJyxcbiAgfSxcbiAgZGlzdHJpY3RfY2VsZWJyYXRpb246IHtcbiAgICBpZDogJ2Rpc3RyaWN0X2NlbGVicmF0aW9uJyxcbiAgICB0YWc6ICdDaXZpYyBQcmlkZScsXG4gICAgdGl0bGU6ICdQcmlzdGluZSBEaXN0cmljdCBDZWxlYnJhdGlvbiEnLFxuICAgIGJvZHk6ICdZb3VyIG5laWdoYm9yaG9vZCBoYXMgc3BvdGxlc3MgcmlnaHQtYW5nbGUgc3RyZWV0cywgZmxvd2luZyBncmF2aXR5IGRyYWlucywgY2xlYW4gd2F0ZXIsIGFuZCBmYWlyIG1hcmtldHMhIENpdGl6ZW5zIGFyZSBnYXRoZXJpbmcgaW4gdGhlIENlbnRyYWwgU3F1YXJlIHdpdGggbWFyaWdvbGQgcGV0YWxzIGFuZCBicm9uemUgY2hpbWVzIHRvIGNlbGVicmF0ZSB5b3VyIHVyYmFuIHBsYW5uaW5nLicsXG4gICAgcmVhbFdvcmxkOiAnV2VsbC1wbGFubmVkIGNpdGllcyB3aXRoIGNsZWFuIHdhdGVyIGFuZCBzYW5pdGF0aW9uIHN1cHBvcnQgbGFyZ2VyLCBoZWFsdGhpZXIgY29tbXVuaXRpZXNcdTIwMTRhIGxlc3NvbiBNb2hlbmpvLURhcm8gcGlvbmVlcmVkIG92ZXIgNCwwMDAgeWVhcnMgYWdvLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRElTVFJJQ1RfTUlMRVNUT05FUzogRGlzdHJpY3RNaWxlc3RvbmVbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIG5hbWU6ICdEaXN0cmljdCAxOiBSaXZlcmZyb250IFF1YXJ0ZXInLFxuICAgIHRhcmdldEhvdXNlczogNCxcbiAgICB0YXJnZXRCYXRoczogMCxcbiAgICB0YXJnZXRWZXJpZmllZFN0YWxsczogMSxcbiAgICByZXdhcmRSZXA6IDEwMCxcbiAgICByZXdhcmRCcmlja3M6IDgwLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ0Rpc3RyaWN0IDI6IFRlcnJhY2UgJiBHcmVhdCBCYXRoJyxcbiAgICB0YXJnZXRIb3VzZXM6IDcsXG4gICAgdGFyZ2V0QmF0aHM6IDEsXG4gICAgdGFyZ2V0VmVyaWZpZWRTdGFsbHM6IDIsXG4gICAgcmV3YXJkUmVwOiAxNTAsXG4gICAgcmV3YXJkQnJpY2tzOiAxMDAsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnRGlzdHJpY3QgMzogR3JhbmQgTW9oZW5qby1EYXJvJyxcbiAgICB0YXJnZXRIb3VzZXM6IDExLFxuICAgIHRhcmdldEJhdGhzOiAyLFxuICAgIHRhcmdldFZlcmlmaWVkU3RhbGxzOiAzLFxuICAgIHJld2FyZFJlcDogMjUwLFxuICAgIHJld2FyZEJyaWNrczogMTIwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRPT0xfQ09TVFM6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4gPSB7XG4gIHN0cmVldDogNSxcbiAgaG91c2U6IDE1LFxuICBkcmFpbjogOCxcbiAgd2VsbDogMjAsXG4gIGdyZWF0X2JhdGg6IDQwLFxuICBpbnNwZWN0OiAwLFxuICBkZW1vbGlzaDogMCxcbn07XG5cbmV4cG9ydCBjb25zdCBUUkFERV9HT09EU19DQVRBTE9HOiBBcnJheTx7IG5hbWU6IHN0cmluZzsgdGFyZ2V0OiBudW1iZXIgfT4gPSBbXG4gIHsgbmFtZTogJ0JhcmxleSBTYWNrJywgdGFyZ2V0OiA2IH0sXG4gIHsgbmFtZTogJ0NvdHRvbiBCYWxlJywgdGFyZ2V0OiAxMCB9LFxuICB7IG5hbWU6ICdDYXJuZWxpYW4gQmVhZHMnLCB0YXJnZXQ6IDcgfSxcbiAgeyBuYW1lOiAnU2VzYW1lIE9pbCBKYXInLCB0YXJnZXQ6IDEyIH0sXG4gIHsgbmFtZTogJ0NvcHBlciBJbmdvdCcsIHRhcmdldDogMTQgfSxcbiAgeyBuYW1lOiAnVGVycmFjb3R0YSBTcGljZSBQb3QnLCB0YXJnZXQ6IDUgfSxcbiAgeyBuYW1lOiAnSW5kaWdvIER5ZSBCdW5kbGUnLCB0YXJnZXQ6IDkgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIERJU1RSSUNUX01JTEVTVE9ORVMsXG4gIEVEVV9DQVJEUyxcbiAgVE9PTF9DT1NUUyxcbiAgVFJBREVfR09PRFNfQ0FUQUxPRyxcbn0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHR5cGUge1xuICBDaXR5U3RhdGVTbmFwc2hvdCxcbiAgRWR1Q2FyZERlZixcbiAgRWR1Q2FyZElkLFxuICBUaWxlRGF0YSxcbiAgVG9vbElkLFxuICBUdXRvcmlhbFN0ZXBEZWYsXG4gIFdlaWdodENoYWxsZW5nZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUklEX1JPV1MgPSAxMjtcbmV4cG9ydCBjb25zdCBHUklEX0NPTFMgPSAxMjtcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzbmFwc2hvdDogQ2l0eVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIGdyaWRDaGFuZ2VkOiAoKSA9PiB2b2lkO1xuICBzaG93RWR1Q2FyZDogKGNhcmQ6IEVkdUNhcmREZWYpID0+IHZvaWQ7XG4gIG9wZW5XZWlnaHRDaGVjazogKGNoYWxsZW5nZTogV2VpZ2h0Q2hhbGxlbmdlKSA9PiB2b2lkO1xuICB0b2FzdDogKG1lc3NhZ2U6IHN0cmluZywgdG9uZT86ICdpbmZvJyB8ICdnb29kJyB8ICd3YXJuJykgPT4gdm9pZDtcbiAgc2Z4OiAoa2V5OiAnYnJpY2snIHwgJ2RyYWluJyB8ICdyaXBwbGUnIHwgJ2FsZXJ0JyB8ICdjZWxlYnJhdGUnIHwgJ3dlaWdodF9vaycgfCAnd2VpZ2h0X2VycicgfCAnY2xpY2snKSA9PiB2b2lkO1xuICB0aWxlRWZmZWN0OiAocm93OiBudW1iZXIsIGNvbDogbnVtYmVyLCBraW5kOiAncGxhY2UnIHwgJ3JpcHBsZScgfCAnY2VsZWJyYXRlJyB8ICdzZWFsJyB8ICd3YXJuJykgPT4gdm9pZDtcbiAgdHJhY2VQb2xsdXRpb246IChmcm9tOiB7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlciB9LCB0bzogeyByb3c6IG51bWJlcjsgY29sOiBudW1iZXIgfSkgPT4gdm9pZDtcbn1cblxuY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcERlZltdID0gW1xuICB7XG4gICAgc3RlcEluZGV4OiAwLFxuICAgIHRvdGFsU3RlcHM6IDUsXG4gICAgdGl0bGU6ICdMYXkgYSBSaWdodC1BbmdsZSBHcmlkIFN0cmVldCcsXG4gICAgYm9keTogJ1NlbGVjdCBTdHJlZXQgYmVsb3cgYW5kIHRhcCB0aGUgZ2xvd2luZyBwbGF0ZWF1IHRpbGUgKEVsZXZhdGlvbiAzKSB0byBleHRlbmQgTW9oZW5qby1EYXJvXHUyMDE5cyBuZWF0IGdyaWQuJyxcbiAgICByZXF1aXJlZFRvb2w6ICdzdHJlZXQnLFxuICAgIGhpZ2hsaWdodFRpbGU6IHsgcm93OiAyLCBjb2w6IDYgfSxcbiAgfSxcbiAge1xuICAgIHN0ZXBJbmRleDogMSxcbiAgICB0b3RhbFN0ZXBzOiA1LFxuICAgIHRpdGxlOiAnQnVpbGQgYSBNdWQtQnJpY2sgSG91c2UnLFxuICAgIGJvZHk6ICdOb3cgc2VsZWN0IEhvdXNlIGFuZCBwbGFjZSBhIGhvbWUgbmV4dCB0byB5b3VyIG5ldyBzdHJlZXQgb24gdGhlIGdsb3dpbmcgdGlsZS4nLFxuICAgIHJlcXVpcmVkVG9vbDogJ2hvdXNlJyxcbiAgICBoaWdobGlnaHRUaWxlOiB7IHJvdzogMiwgY29sOiA3IH0sXG4gIH0sXG4gIHtcbiAgICBzdGVwSW5kZXg6IDIsXG4gICAgdG90YWxTdGVwczogNSxcbiAgICB0aXRsZTogJ0Nvbm5lY3QgYSBHcmF2aXR5LUZlZCBCcmljayBEcmFpbicsXG4gICAgYm9keTogJ1dhdGVyIGZsb3dzIGRvd25oaWxsIGZyb20gRWxldmF0aW9uIDMgLT4gMiAtPiAxIC0+IDAhIFNlbGVjdCBCcmljayBEcmFpbiBhbmQgdGFwIHRoZSBnbG93aW5nIHRpbGUgdG8gbGluayB5b3VyIGhvdXNlIGRvd25oaWxsIHRvIHRoZSByaXZlci4nLFxuICAgIHJlcXVpcmVkVG9vbDogJ2RyYWluJyxcbiAgICBoaWdobGlnaHRUaWxlOiB7IHJvdzogMywgY29sOiA3IH0sXG4gIH0sXG4gIHtcbiAgICBzdGVwSW5kZXg6IDMsXG4gICAgdG90YWxTdGVwczogNSxcbiAgICB0aXRsZTogJ0NsZWFyIGEgU2lsdCBCbG9ja2FnZScsXG4gICAgYm9keTogJ0EganVuY3Rpb24gYm94IGlzIHN0ZWFtaW5nIHdpdGggdHJhcHBlZCB3YXN0ZXdhdGVyISBTZWxlY3QgSW5zcGVjdCAvIENsZWFyIGFuZCB0YXAgdGhlIHN0ZWFtaW5nIGRyYWluIHRvIHNjb29wIG91dCB0aGUgc2lsdC4nLFxuICAgIHJlcXVpcmVkVG9vbDogJ2luc3BlY3QnLFxuICAgIGhpZ2hsaWdodFRpbGU6IHsgcm93OiA1LCBjb2w6IDcgfSxcbiAgfSxcbiAge1xuICAgIHN0ZXBJbmRleDogNCxcbiAgICB0b3RhbFN0ZXBzOiA1LFxuICAgIHRpdGxlOiAnVmVyaWZ5IFN0YW5kYXJkaXplZCBUcmFkZSBXZWlnaHRzJyxcbiAgICBib2R5OiAnVGFwIHRoZSBnbG93aW5nIE1hcmtldCBTdGFsbCBpbiB0aGUgbG93ZXIgc3F1YXJlIHRvIGluc3BlY3QgdGhlIG1lcmNoYW50XHUyMDE5cyBjdWJpY2FsIHN0b25lIHdlaWdodHMgYW5kIGVhcm4gUmVwdXRhdGlvbiEnLFxuICAgIHJlcXVpcmVkVG9vbDogJ2luc3BlY3QnLFxuICAgIGhpZ2hsaWdodFRpbGU6IHsgcm93OiA2LCBjb2w6IDYgfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBDaXR5U2ltdWxhdGlvbiBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgcHVibGljIGdyaWQ6IFRpbGVEYXRhW11bXSA9IFtdO1xuICBwdWJsaWMgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzZWxlY3RlZFRvb2w6IFRvb2xJZCA9ICdzdHJlZXQnO1xuICBwdWJsaWMgc2hvd0VsZXZhdGlvbiA9IHRydWU7XG5cbiAgcHVibGljIGNpdmljSGVhbHRoID0gODY7XG4gIHB1YmxpYyByZXB1dGF0aW9uID0gMTAwO1xuICBwdWJsaWMgcG9wdWxhdGlvbiA9IDI0O1xuICBwdWJsaWMgYnJpY2tzID0gMTYwO1xuICBwdWJsaWMgZGlzdHJpY3RJbmRleCA9IDA7XG4gIHB1YmxpYyBjZWxlYnJhdGlvblRpbWVyID0gMDtcblxuICBwdWJsaWMgdHV0b3JpYWxBY3RpdmUgPSB0cnVlO1xuICBwdWJsaWMgdHV0b3JpYWxTdGVwID0gMDtcblxuICBwdWJsaWMgYWN0aXZlV2VpZ2h0Q2hhbGxlbmdlOiBXZWlnaHRDaGFsbGVuZ2UgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGxhc3RGb2N1c1RpbGUgPSB7IHJvdzogNCwgY29sOiA1IH07XG5cbiAgcHJpdmF0ZSBzZWVuRWR1Q2FyZHMgPSBuZXcgU2V0PEVkdUNhcmRJZD4oKTtcbiAgcHJpdmF0ZSBzaWx0VGltZXIgPSAwO1xuICBwcml2YXRlIGluY29tZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBiYXRoVGltZXIgPSAwO1xuICBwcml2YXRlIHN0YWxsUmVmcmVzaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSB0cmFkZUNhdGFsb2dDdXJzb3IgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5yZXNldFdvcmxkKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRXb3JsZCgpOiB2b2lkIHtcbiAgICB0aGlzLmdyaWQgPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBjb25zdCByb3dBcnI6IFRpbGVEYXRhW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgZWxldmF0aW9uID0gciA8PSAyID8gMyA6IHIgPD0gNSA/IDIgOiByIDw9IDggPyAxIDogMDtcbiAgICAgICAgY29uc3QgaXNSaXZlciA9IHIgPj0gMTA7XG4gICAgICAgIHJvd0Fyci5wdXNoKHtcbiAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgY29sOiBjLFxuICAgICAgICAgIGVsZXZhdGlvbixcbiAgICAgICAgICBraW5kOiBpc1JpdmVyID8gJ3JpdmVyJyA6ICdlbXB0eScsXG4gICAgICAgICAgaGFzRHJhaW46IGZhbHNlLFxuICAgICAgICAgIGlzT3V0bGV0OiBmYWxzZSxcbiAgICAgICAgICBzaWx0QmxvY2tlZDogZmFsc2UsXG4gICAgICAgICAgZHJhaW5TdGF0ZTogJ25vbmUnLFxuICAgICAgICAgIGZsb3dUYXJnZXQ6IG51bGwsXG4gICAgICAgICAgZHJhaW5lZDogZmFsc2UsXG4gICAgICAgICAgaGFzQ2xlYW5XYXRlcjogZmFsc2UsXG4gICAgICAgICAgd2VsbENvbnRhbWluYXRlZDogZmFsc2UsXG4gICAgICAgICAgcG9sbHV0aW9uU291cmNlOiBudWxsLFxuICAgICAgICAgIGJhdGhRdWV1ZTogMCxcbiAgICAgICAgICBiYXRoQ2xlYW46IGZhbHNlLFxuICAgICAgICAgIHN0YWxsTmVlZHNDaGVjazogZmFsc2UsXG4gICAgICAgICAgc3RhbGxWZXJpZmllZDogZmFsc2UsXG4gICAgICAgICAgc3RhbGxDaGFsbGVuZ2VUYXJnZXQ6IDYsXG4gICAgICAgICAgc3RhbGxHb29kc05hbWU6ICdCYXJsZXkgU2FjaycsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5ncmlkLnB1c2gocm93QXJyKTtcbiAgICB9XG5cbiAgICAvLyBDZW50cmFsIENpdmljIFNxdWFyZVxuICAgIHRoaXMuZ3JpZFs0XVs1XS5raW5kID0gJ2NlbnRyYWxfc3F1YXJlJztcblxuICAgIC8vIFN0YXJ0ZXIgTWFpbiBHcmlkIFN0cmVldHMgKHJpZ2h0LWFuZ2xlIE1vaGVuam8tRGFybyBncmlkKVxuICAgIGZvciAobGV0IHIgPSAxOyByIDw9IDk7IHIrKykge1xuICAgICAgaWYgKHIgIT09IDQpIHRoaXMuZ3JpZFtyXVs1XS5raW5kID0gJ3N0cmVldCc7XG4gICAgfVxuICAgIGZvciAobGV0IGMgPSAyOyBjIDw9IDg7IGMrKykge1xuICAgICAgaWYgKGMgIT09IDUpIHRoaXMuZ3JpZFs0XVtjXS5raW5kID0gJ3N0cmVldCc7XG4gICAgfVxuXG4gICAgLy8gU3RhcnRlciBNdWQtQnJpY2sgSG91c2VzIG9uIHVwcGVyLWxlZnQgdGVycmFjZVxuICAgIHRoaXMuZ3JpZFsyXVs0XS5raW5kID0gJ2hvdXNlJztcbiAgICB0aGlzLmdyaWRbM11bNF0ua2luZCA9ICdob3VzZSc7XG5cbiAgICAvLyBTdGFydGVyIENvdmVyZWQgQnJpY2sgRHJhaW4gYWxvbmcgY29sIDQgZG93biB0byByaXZlcmJhbmsgb3V0bGV0ICg5LDQpXG4gICAgZm9yIChsZXQgciA9IDI7IHIgPD0gOTsgcisrKSB7XG4gICAgICB0aGlzLmdyaWRbcl1bNF0uaGFzRHJhaW4gPSB0cnVlO1xuICAgICAgaWYgKHIgPT09IDkpIHRoaXMuZ3JpZFtyXVs0XS5pc091dGxldCA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gU3RhcnRlciBsb3dlciBkcmFpbiBsaW5lIGFsb25nIGNvbCA3IChyb3dzIDQuLjkpIHJlYWR5IGZvciB0dXRvcmlhbCBob3VzZSBhdCAoMiw3KVxuICAgIGZvciAobGV0IHIgPSA0OyByIDw9IDk7IHIrKykge1xuICAgICAgdGhpcy5ncmlkW3JdWzddLmhhc0RyYWluID0gdHJ1ZTtcbiAgICAgIGlmIChyID09PSA5KSB0aGlzLmdyaWRbcl1bN10uaXNPdXRsZXQgPSB0cnVlO1xuICAgIH1cblxuICAgIC8vIFN0YXJ0ZXIgUmVzaWRlbnRpYWwgV2VsbCBhdCAoMyw2KVxuICAgIHRoaXMuZ3JpZFszXVs2XS5raW5kID0gJ3dlbGwnO1xuXG4gICAgLy8gU3RhcnRlciBNYXJrZXQgU3RhbGwgYXQgKDYsNilcbiAgICB0aGlzLnNlZWRNYXJrZXRTdGFsbCg2LCA2LCB0cnVlKTtcblxuICAgIC8vIERlY29yYXRpdmUgcml2ZXJzaWRlICYgcGxhdGVhdSBEYXRlIFBhbG1zXG4gICAgY29uc3QgcGFsbUNvb3JkczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICBbOSwgMV0sXG4gICAgICBbOSwgMl0sXG4gICAgICBbOSwgOV0sXG4gICAgICBbOSwgMTBdLFxuICAgICAgWzAsIDFdLFxuICAgICAgWzAsIDEwXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW3ByLCBwY10gb2YgcGFsbUNvb3Jkcykge1xuICAgICAgaWYgKHRoaXMuZ3JpZFtwcl1bcGNdLmtpbmQgPT09ICdlbXB0eScpIHtcbiAgICAgICAgdGhpcy5ncmlkW3ByXVtwY10ua2luZCA9ICdwYWxtJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNpdmljSGVhbHRoID0gODY7XG4gICAgdGhpcy5yZXB1dGF0aW9uID0gMTAwO1xuICAgIHRoaXMuYnJpY2tzID0gMTYwO1xuICAgIHRoaXMuZGlzdHJpY3RJbmRleCA9IDA7XG4gICAgdGhpcy5jZWxlYnJhdGlvblRpbWVyID0gMDtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZFRvb2wgPSAnc3RyZWV0JztcbiAgICB0aGlzLmFjdGl2ZVdlaWdodENoYWxsZW5nZSA9IG51bGw7XG4gICAgdGhpcy5zZWVuRWR1Q2FyZHMuY2xlYXIoKTtcbiAgICB0aGlzLnNpbHRUaW1lciA9IDA7XG4gICAgdGhpcy5pbmNvbWVUaW1lciA9IDA7XG4gICAgdGhpcy5iYXRoVGltZXIgPSAwO1xuICAgIHRoaXMuc3RhbGxSZWZyZXNoVGltZXIgPSAwO1xuICAgIHRoaXMudHJhZGVDYXRhbG9nQ3Vyc29yID0gMTtcblxuICAgIHRoaXMucmVjb21wdXRlU2FuaXRhdGlvbigpO1xuICAgIHRoaXMuZW1pdCgnZ3JpZENoYW5nZWQnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIHNlZWRNYXJrZXRTdGFsbChyOiBudW1iZXIsIGM6IG51bWJlciwgbmVlZHNDaGVjazogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgY29uc3QgaXRlbSA9IFRSQURFX0dPT0RTX0NBVEFMT0dbdGhpcy50cmFkZUNhdGFsb2dDdXJzb3IgJSBUUkFERV9HT09EU19DQVRBTE9HLmxlbmd0aF07XG4gICAgdGhpcy50cmFkZUNhdGFsb2dDdXJzb3IrKztcbiAgICB0aWxlLmtpbmQgPSAnbWFya2V0X3N0YWxsJztcbiAgICB0aWxlLnN0YWxsTmVlZHNDaGVjayA9IG5lZWRzQ2hlY2s7XG4gICAgdGlsZS5zdGFsbFZlcmlmaWVkID0gIW5lZWRzQ2hlY2s7XG4gICAgdGlsZS5zdGFsbENoYWxsZW5nZVRhcmdldCA9IGl0ZW0udGFyZ2V0O1xuICAgIHRpbGUuc3RhbGxHb29kc05hbWUgPSBpdGVtLm5hbWU7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUb29sKHRvb2w6IFRvb2xJZCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gdG9vbDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVFbGV2YXRpb24oKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zaG93RWxldmF0aW9uID0gIXRoaXMuc2hvd0VsZXZhdGlvbjtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgIHRoaXMuZW1pdCgnZ3JpZENoYW5nZWQnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRoaXMuc2hvd0VsZXZhdGlvbjtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsQWN0aXZlKSByZXR1cm47XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsICdUdXRvcmlhbCBza2lwcGVkIFx1MjAxNCBidWlsZCBhbmQgZXhwYW5kIE1vaGVuam8tRGFybyBmcmVlbHkhJywgJ2luZm8nKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudFR1dG9yaWFsU3RlcCgpOiBUdXRvcmlhbFN0ZXBEZWYgfCBudWxsIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUgfHwgdGhpcy50dXRvcmlhbFN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgcmV0dXJuIFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRWR1Q2FyZE9uY2UoaWQ6IEVkdUNhcmRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5FZHVDYXJkcy5oYXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuRWR1Q2FyZHMuYWRkKGlkKTtcbiAgICB0aGlzLmVtaXQoJ3Nob3dFZHVDYXJkJywgRURVX0NBUkRTW2lkXSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0VGlsZShyb3c6IG51bWJlciwgY29sOiBudW1iZXIpOiBUaWxlRGF0YSB8IG51bGwge1xuICAgIGlmIChyb3cgPCAwIHx8IHJvdyA+PSBHUklEX1JPV1MgfHwgY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9DT0xTKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5ncmlkW3Jvd11bY29sXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXROZWlnaGJvcnMocm93OiBudW1iZXIsIGNvbDogbnVtYmVyKTogVGlsZURhdGFbXSB7XG4gICAgY29uc3Qgb3V0OiBUaWxlRGF0YVtdID0gW107XG4gICAgY29uc3QgZGlycyA9IFtcbiAgICAgIFstMSwgMF0sXG4gICAgICBbMSwgMF0sXG4gICAgICBbMCwgLTFdLFxuICAgICAgWzAsIDFdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbZHIsIGRjXSBvZiBkaXJzKSB7XG4gICAgICBjb25zdCBuID0gdGhpcy5nZXRUaWxlKHJvdyArIGRyLCBjb2wgKyBkYyk7XG4gICAgICBpZiAobikgb3V0LnB1c2gobik7XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwdWJsaWMgaW50ZXJhY3RUaWxlKHJvdzogbnVtYmVyLCBjb2w6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdldFRpbGUocm93LCBjb2wpO1xuICAgIGlmICghdGlsZSB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5sYXN0Rm9jdXNUaWxlID0geyByb3csIGNvbCB9O1xuXG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ3JpdmVyJykge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdUaGF0IGlzIHRoZSBpbmRpZ28gSW5kdXMgUml2ZXIhIFBsYWNlIGRyYWluIG91dGxldHMgb24gdGhlIFJpdmVyYmFuayAoRWxldmF0aW9uIDApLicsICdpbmZvJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ29udmVuaWVuY2U6IGNsaWNraW5nIGEgc3RlYW1pbmcgYmxvY2tlZCBkcmFpbiBhbHdheXMgY2xlYXJzIGl0IGlmIG5vdCBkZW1vbGlzaGluZ1xuICAgIGlmICh0aWxlLnNpbHRCbG9ja2VkICYmIHRoaXMuc2VsZWN0ZWRUb29sICE9PSAnZGVtb2xpc2gnKSB7XG4gICAgICByZXR1cm4gdGhpcy5jbGVhclNpbHQodGlsZSk7XG4gICAgfVxuXG4gICAgLy8gQ29udmVuaWVuY2U6IGNsaWNraW5nIGEgbWFya2V0IHN0YWxsIG5lZWRpbmcgd2VpZ2h0IGluc3BlY3Rpb24gb3BlbnMgdGhlIHNjYWxlIGNoZWNrXG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ21hcmtldF9zdGFsbCcgJiYgdGlsZS5zdGFsbE5lZWRzQ2hlY2sgJiYgdGhpcy5zZWxlY3RlZFRvb2wgIT09ICdkZW1vbGlzaCcpIHtcbiAgICAgIHRoaXMub3BlblN0YWxsSW5zcGVjdGlvbih0aWxlKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHN3aXRjaCAodGhpcy5zZWxlY3RlZFRvb2wpIHtcbiAgICAgIGNhc2UgJ2luc3BlY3QnOlxuICAgICAgICByZXR1cm4gdGhpcy5pbnNwZWN0VGlsZSh0aWxlKTtcbiAgICAgIGNhc2UgJ3N0cmVldCc6XG4gICAgICAgIHJldHVybiB0aGlzLnBsYWNlU3RyZWV0KHRpbGUpO1xuICAgICAgY2FzZSAnaG91c2UnOlxuICAgICAgICByZXR1cm4gdGhpcy5wbGFjZUhvdXNlKHRpbGUpO1xuICAgICAgY2FzZSAnZHJhaW4nOlxuICAgICAgICByZXR1cm4gdGhpcy5wbGFjZURyYWluKHRpbGUpO1xuICAgICAgY2FzZSAnd2VsbCc6XG4gICAgICAgIHJldHVybiB0aGlzLnBsYWNlV2VsbCh0aWxlKTtcbiAgICAgIGNhc2UgJ2dyZWF0X2JhdGgnOlxuICAgICAgICByZXR1cm4gdGhpcy5wbGFjZUdyZWF0QmF0aCh0aWxlKTtcbiAgICAgIGNhc2UgJ2RlbW9saXNoJzpcbiAgICAgICAgcmV0dXJuIHRoaXMuZGVtb2xpc2hUaWxlKHRpbGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3BlbmRCcmlja3MoY29zdDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuYnJpY2tzIDwgY29zdCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBOZWVkICR7Y29zdH0gQ2xheSBCcmlja3MhIFZlcmlmaWVkIHN0YWxscyBhbmQgZHJhaW5lZCBob3VzZXMgZWFybiBicmlja3MuYCwgJ3dhcm4nKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3dlaWdodF9lcnInKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5icmlja3MgLT0gY29zdDtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VTdHJlZXQodGlsZTogVGlsZURhdGEpOiBib29sZWFuIHtcbiAgICBpZiAodGlsZS5raW5kICE9PSAnZW1wdHknICYmIHRpbGUua2luZCAhPT0gJ3BhbG0nKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0Nob29zZSBhbiBvcGVuIHRpbGUgZm9yIGEgbXVkLWJyaWNrIGdyaWQgc3RyZWV0LicsICdpbmZvJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICghdGhpcy5zcGVuZEJyaWNrcyhUT09MX0NPU1RTLnN0cmVldCkpIHJldHVybiBmYWxzZTtcbiAgICB0aWxlLmtpbmQgPSAnc3RyZWV0JztcbiAgICB0aGlzLnJlY29tcHV0ZVNhbml0YXRpb24oKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdicmljaycpO1xuICAgIHRoaXMuZW1pdCgndGlsZUVmZmVjdCcsIHRpbGUucm93LCB0aWxlLmNvbCwgJ3BsYWNlJyk7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdncmlkQ2hhbmdlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VIb3VzZSh0aWxlOiBUaWxlRGF0YSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aWxlLmtpbmQgIT09ICdlbXB0eScgJiYgdGlsZS5raW5kICE9PSAncGFsbScpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQnVpbGQgaG91c2VzIG9uIG9wZW4gZWFydGhlbiB0aWxlcy4nLCAnaW5mbycpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAodGlsZS5yb3cgPT09IDkpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnS2VlcCB0aGUgUml2ZXJiYW5rIChFbGV2YXRpb24gMCkgY2xlYXIgZm9yIHN0cmVldHMgYW5kIGRyYWluIG91dGxldHMhJywgJ3dhcm4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnNwZW5kQnJpY2tzKFRPT0xfQ09TVFMuaG91c2UpKSByZXR1cm4gZmFsc2U7XG4gICAgdGlsZS5raW5kID0gJ2hvdXNlJztcbiAgICB0aGlzLnJlY29tcHV0ZVNhbml0YXRpb24oKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdicmljaycpO1xuICAgIHRoaXMuZW1pdCgndGlsZUVmZmVjdCcsIHRpbGUucm93LCB0aWxlLmNvbCwgJ3BsYWNlJyk7XG5cbiAgICBpZiAoIXRpbGUuZHJhaW5lZCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdIb3VzZSBidWlsdCEgQ29ubmVjdCBhIGRvd25oaWxsIENvdmVyZWQgQnJpY2sgRHJhaW4gdG8ga2VlcCBpdCBzcG90bGVzcy4nLCAnaW5mbycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0hvdXNlIGJ1aWx0IGFuZCBjb25uZWN0ZWQgdG8gZmxvd2luZyBkcmFpbmFnZSEnLCAnZ29vZCcpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVzKCk7XG4gICAgdGhpcy5lbWl0KCdncmlkQ2hhbmdlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VEcmFpbih0aWxlOiBUaWxlRGF0YSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aWxlLmhhc0RyYWluKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0EgY292ZXJlZCBicmljayBkcmFpbiBpcyBhbHJlYWR5IGJ1aWx0IGhlcmUuJywgJ2luZm8nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ2NlbnRyYWxfc3F1YXJlJykge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdSb3V0ZSBkcmFpbnMgYXJvdW5kIHRoZSBDZW50cmFsIENpdmljIFNxdWFyZS4nLCAnaW5mbycpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc3BlbmRCcmlja3MoVE9PTF9DT1NUUy5kcmFpbikpIHJldHVybiBmYWxzZTtcblxuICAgIHRpbGUuaGFzRHJhaW4gPSB0cnVlO1xuICAgIHRpbGUuaXNPdXRsZXQgPSB0aWxlLnJvdyA9PT0gOTtcbiAgICB0aGlzLnJlY29tcHV0ZVNhbml0YXRpb24oKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdkcmFpbicpO1xuICAgIHRoaXMuZW1pdCgndGlsZUVmZmVjdCcsIHRpbGUucm93LCB0aWxlLmNvbCwgdGlsZS5kcmFpblN0YXRlID09PSAnZmxvd2luZycgPyAncmlwcGxlJyA6ICdwbGFjZScpO1xuXG4gICAgaWYgKHRpbGUuZHJhaW5TdGF0ZSA9PT0gJ2Zsb3dpbmcnKSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdyaXBwbGUnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQ2xlYW4gZG93bmhpbGwgZmxvdyBjb25uZWN0ZWQgdG8gdGhlIEluZHVzIFJpdmVyIScsICdnb29kJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnRHJhaW4gcGxhY2VkISBFeHRlbmQgaXQgZG93bmhpbGwgdG8gRWxldmF0aW9uIDAgKFJpdmVyYmFuaykgc28gd2F0ZXIgZmxvd3MuJywgJ2luZm8nKTtcbiAgICB9XG5cbiAgICB0aGlzLnRyaWdnZXJFZHVDYXJkT25jZSgnZWxldmF0aW9uX2RyYWlucycpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIC8vIEFkdmFuY2Ugb25jZSBwbGF5ZXIgcGxhY2VzIGEgZmxvd2luZyBkcmFpbiAob3Igb24gdGhlIGhpZ2hsaWdodGVkIHRpbGUpXG4gICAgICBpZiAodGlsZS5kcmFpblN0YXRlID09PSAnZmxvd2luZycgfHwgKHRpbGUucm93ID09PSAzICYmIHRpbGUuY29sID09PSA3KSkge1xuICAgICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgICAgICAvLyBUcmlnZ2VyIGd1aWRlZCBzaWx0IGJsb2NrYWdlIGF0ICg1LDcpIGZvciBTdGVwIDNcbiAgICAgICAgY29uc3QgYmxvY2thZ2VUaWxlID0gdGhpcy5ncmlkWzVdWzddO1xuICAgICAgICBpZiAoYmxvY2thZ2VUaWxlLmhhc0RyYWluKSB7XG4gICAgICAgICAgYmxvY2thZ2VUaWxlLnNpbHRCbG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnJlY29tcHV0ZVNhbml0YXRpb24oKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgICAgICAgIHRoaXMudHJpZ2dlckVkdUNhcmRPbmNlKCdzaWx0X2Jsb2NrYWdlJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrTWlsZXN0b25lcygpO1xuICAgIHRoaXMuZW1pdCgnZ3JpZENoYW5nZWQnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHBsYWNlV2VsbCh0aWxlOiBUaWxlRGF0YSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aWxlLmtpbmQgIT09ICdlbXB0eScgJiYgdGlsZS5raW5kICE9PSAncGFsbScpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnUGxhY2UgcmVzaWRlbnRpYWwgd2VsbHMgb24gb3BlbiBlYXJ0aGVuIHRpbGVzLicsICdpbmZvJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICh0aWxlLnJvdyA9PT0gOSkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdCdWlsZCB3ZWxscyBvbiBoaWdoZXIgdGVycmFjZXMgKEVsZXZhdGlvbiAxXHUyMDEzMykgZm9yIGNsZWFuIGdyb3VuZHdhdGVyLicsICdpbmZvJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICghdGhpcy5zcGVuZEJyaWNrcyhUT09MX0NPU1RTLndlbGwpKSByZXR1cm4gZmFsc2U7XG4gICAgdGlsZS5raW5kID0gJ3dlbGwnO1xuICAgIHRoaXMucmVjb21wdXRlU2FuaXRhdGlvbigpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2JyaWNrJyk7XG4gICAgdGhpcy5lbWl0KCd0aWxlRWZmZWN0JywgdGlsZS5yb3csIHRpbGUuY29sLCAncmlwcGxlJyk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsICdSZXNpZGVudGlhbCBXZWxsIGR1ZyEgU3VwcGxpZXMgZnJlc2ggd2F0ZXIgdG8gbmVhcmJ5IGhvbWVzICYgYmF0aHMuJywgJ2dvb2QnKTtcbiAgICB0aGlzLmVtaXQoJ2dyaWRDaGFuZ2VkJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZUdyZWF0QmF0aCh0aWxlOiBUaWxlRGF0YSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aWxlLmtpbmQgIT09ICdlbXB0eScgJiYgdGlsZS5raW5kICE9PSAncGFsbScpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQ2hvb3NlIGFuIG9wZW4gZWFydGhlbiB0aWxlIGZvciB0aGUgY29tbXVuYWwgR3JlYXQgQmF0aC4nLCAnaW5mbycpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAodGlsZS5yb3cgPT09IDkpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQnVpbGQgdGhlIEdyZWF0IEJhdGggb24gRWxldmF0aW9uIDFcdTIwMTMzIHNvIHdhc3Rld2F0ZXIgY2FuIGRyYWluIGRvd25oaWxsLicsICd3YXJuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICghdGhpcy5zcGVuZEJyaWNrcyhUT09MX0NPU1RTLmdyZWF0X2JhdGgpKSByZXR1cm4gZmFsc2U7XG4gICAgdGlsZS5raW5kID0gJ2dyZWF0X2JhdGgnO1xuICAgIHRpbGUuYmF0aFF1ZXVlID0gMjtcbiAgICB0aGlzLnJlY29tcHV0ZVNhbml0YXRpb24oKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdicmljaycpO1xuICAgIHRoaXMuZW1pdCgndGlsZUVmZmVjdCcsIHRpbGUucm93LCB0aWxlLmNvbCwgJ3BsYWNlJyk7XG4gICAgdGhpcy50cmlnZ2VyRWR1Q2FyZE9uY2UoJ2dyZWF0X2JhdGgnKTtcblxuICAgIGlmICh0aWxlLmJhdGhDbGVhbikge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdHcmVhdCBCYXRoIG9wZW5lZCEgQ2xlYW4gd2F0ZXIgJiBkcmFpbnMga2VlcCBjaXRpemVucyB0aHJpdmluZy4nLCAnZ29vZCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0dyZWF0IEJhdGggYnVpbHQhIENvbm5lY3QgYSBmbG93aW5nIGRyYWluICYgbmVhcmJ5IGNsZWFuIHdlbGwgdG8gc2VydmUgdmlzaXRvcnMuJywgJ3dhcm4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrTWlsZXN0b25lcygpO1xuICAgIHRoaXMuZW1pdCgnZ3JpZENoYW5nZWQnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGRlbW9saXNoVGlsZSh0aWxlOiBUaWxlRGF0YSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aWxlLmtpbmQgPT09ICdjZW50cmFsX3NxdWFyZScgfHwgdGlsZS5raW5kID09PSAnbWFya2V0X3N0YWxsJykge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdDaXZpYyBsYW5kbWFya3MgYW5kIG1hcmtldCBzdGFsbHMgY2Fubm90IGJlIGRlbW9saXNoZWQuJywgJ3dhcm4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgbGV0IGNoYW5nZWQgPSBmYWxzZTtcbiAgICBpZiAodGlsZS5raW5kICE9PSAnZW1wdHknKSB7XG4gICAgICBjb25zdCByZWZ1bmQgPSBNYXRoLmZsb29yKChUT09MX0NPU1RTW3RpbGUua2luZF0gPz8gNikgKiAwLjUpO1xuICAgICAgdGlsZS5raW5kID0gJ2VtcHR5JztcbiAgICAgIHRpbGUuYmF0aFF1ZXVlID0gMDtcbiAgICAgIHRoaXMuYnJpY2tzICs9IHJlZnVuZDtcbiAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgIH0gZWxzZSBpZiAodGlsZS5oYXNEcmFpbikge1xuICAgICAgdGlsZS5oYXNEcmFpbiA9IGZhbHNlO1xuICAgICAgdGlsZS5pc091dGxldCA9IGZhbHNlO1xuICAgICAgdGlsZS5zaWx0QmxvY2tlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5icmlja3MgKz0gNDtcbiAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAoIWNoYW5nZWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnJlY29tcHV0ZVNhbml0YXRpb24oKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdicmljaycpO1xuICAgIHRoaXMuZW1pdCgnZ3JpZENoYW5nZWQnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyU2lsdCh0aWxlOiBUaWxlRGF0YSk6IGJvb2xlYW4ge1xuICAgIHRpbGUuc2lsdEJsb2NrZWQgPSBmYWxzZTtcbiAgICBjb25zdCBwcmV2Q29udGFtaW5hdGVkID0gdGhpcy5jb3VudENvbnRhbWluYXRlZFdlbGxzKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVTYW5pdGF0aW9uKCk7XG4gICAgY29uc3QgbmV3Q29udGFtaW5hdGVkID0gdGhpcy5jb3VudENvbnRhbWluYXRlZFdlbGxzKCk7XG5cbiAgICB0aGlzLnJlcHV0YXRpb24gKz0gMTU7XG4gICAgdGhpcy5icmlja3MgKz0gMTA7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAncmlwcGxlJyk7XG4gICAgdGhpcy5lbWl0KCd0aWxlRWZmZWN0JywgdGlsZS5yb3csIHRpbGUuY29sLCAncmlwcGxlJyk7XG5cbiAgICBpZiAobmV3Q29udGFtaW5hdGVkIDwgcHJldkNvbnRhbWluYXRlZCkge1xuICAgICAgdGhpcy5yZXB1dGF0aW9uICs9IDIwO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdVcHN0cmVhbSBibG9ja2FnZSBjbGVhcmVkISBQb2xsdXRlZCB3ZWxsIHdhdGVyIGlzIGNsZWFuIGFnYWluICgrMzUgUmVwKSEnLCAnZ29vZCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1NpbHQgY2xlYXJlZCEgQ2xlYW4gaW5kaWdvIHdhdGVyIHJpcHBsZXMgZG93bmhpbGwgKCsxNSBSZXApLicsICdnb29kJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsKCk7XG4gICAgICB0aGlzLnRyaWdnZXJFZHVDYXJkT25jZSgndHJhZGVfd2VpZ2h0cycpO1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVzKCk7XG4gICAgdGhpcy5lbWl0KCdncmlkQ2hhbmdlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgaW5zcGVjdFRpbGUodGlsZTogVGlsZURhdGEpOiBib29sZWFuIHtcbiAgICBpZiAodGlsZS5zaWx0QmxvY2tlZCkge1xuICAgICAgcmV0dXJuIHRoaXMuY2xlYXJTaWx0KHRpbGUpO1xuICAgIH1cbiAgICBpZiAodGlsZS5raW5kID09PSAnbWFya2V0X3N0YWxsJykge1xuICAgICAgaWYgKHRpbGUuc3RhbGxOZWVkc0NoZWNrKSB7XG4gICAgICAgIHRoaXMub3BlblN0YWxsSW5zcGVjdGlvbih0aWxlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnVGhpcyBtZXJjaGFudCBzdGFsbCBjYXJyaWVzIHRoZSBnb2xkZW4gSGFyYXBwYW4gd2VpZ2h0IHNlYWwhJywgJ2dvb2QnKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICBpZiAodGlsZS5raW5kID09PSAnd2VsbCcpIHtcbiAgICAgIGlmICh0aWxlLndlbGxDb250YW1pbmF0ZWQgJiYgdGlsZS5wb2xsdXRpb25Tb3VyY2UpIHtcbiAgICAgICAgdGhpcy5lbWl0KCd0cmFjZVBvbGx1dGlvbicsIHsgcm93OiB0aWxlLnJvdywgY29sOiB0aWxlLmNvbCB9LCB0aWxlLnBvbGx1dGlvblNvdXJjZSk7XG4gICAgICAgIHRoaXMuZW1pdChcbiAgICAgICAgICAndG9hc3QnLFxuICAgICAgICAgIGBDb250YW1pbmF0ZWQgV2VsbCEgRm9sbG93IHRoZSBkYXNoZWQgdHJhY2UgdXBzdHJlYW0gdG8gY2xlYXIgdGhlIGJsb2NrZWQgZHJhaW4hYCxcbiAgICAgICAgICAnd2FybidcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQ2xlYW4gUmVzaWRlbnRpYWwgV2VsbCBcdTIwMTQgc3VwcGx5aW5nIGZyZXNoIHdhdGVyIHRvIG5lYXJieSBob21lcy4nLCAnZ29vZCcpO1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIGlmICh0aWxlLmtpbmQgPT09ICdncmVhdF9iYXRoJykge1xuICAgICAgaWYgKHRpbGUuYmF0aENsZWFuKSB7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgR3JlYXQgQmF0aCBpcyBzcG90bGVzcyEgJHt0aWxlLmJhdGhRdWV1ZX0gY2l0aXplbnMgZW5qb3lpbmcgY2xlYW4gd2F0ZXIuYCwgJ2dvb2QnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IG1pc3NpbmcgPSAhdGlsZS5kcmFpbmVkID8gJ2EgZmxvd2luZyBkb3duaGlsbCBkcmFpbicgOiAnYSBjbGVhbiBuZWFyYnkgd2VsbCc7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgR3JlYXQgQmF0aCBuZWVkcyAke21pc3Npbmd9IHRvIGNsZWFyIHRoZSB2aXNpdG9yIHF1ZXVlICgke3RpbGUuYmF0aFF1ZXVlfSB3YWl0aW5nKS5gLCAnd2FybicpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICBpZiAodGlsZS5raW5kID09PSAnaG91c2UnKSB7XG4gICAgICBjb25zdCBzdGF0dXMgPSB0aWxlLmRyYWluZWQgPyAnQ29ubmVjdGVkIHRvIGZsb3dpbmcgZHJhaW4nIDogJ05lZWRzIGEgZG93bmhpbGwgQnJpY2sgRHJhaW4hJztcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTXVkLUJyaWNrIEhvdXNlIChFbGV2ICR7dGlsZS5lbGV2YXRpb259KTogJHtzdGF0dXN9YCwgdGlsZS5kcmFpbmVkID8gJ2dvb2QnIDogJ3dhcm4nKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBFbGV2YXRpb24gVGllciAke3RpbGUuZWxldmF0aW9ufSBcdTIwMTQgd2F0ZXIgZmxvd3MgZnJvbSBoaWdoZXIgbnVtYmVycyB0byAwIChSaXZlcmJhbmspLmAsICdpbmZvJyk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblN0YWxsSW5zcGVjdGlvbih0aWxlOiBUaWxlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMudHJpZ2dlckVkdUNhcmRPbmNlKCd0cmFkZV93ZWlnaHRzJyk7XG4gICAgdGhpcy5hY3RpdmVXZWlnaHRDaGFsbGVuZ2UgPSB7XG4gICAgICByb3c6IHRpbGUucm93LFxuICAgICAgY29sOiB0aWxlLmNvbCxcbiAgICAgIGdvb2RzTmFtZTogdGlsZS5zdGFsbEdvb2RzTmFtZSxcbiAgICAgIHRhcmdldFVuaXRzOiB0aWxlLnN0YWxsQ2hhbGxlbmdlVGFyZ2V0LFxuICAgICAgY3VycmVudFVuaXRzOiAwLFxuICAgIH07XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXQoJ29wZW5XZWlnaHRDaGVjaycsIHsgLi4udGhpcy5hY3RpdmVXZWlnaHRDaGFsbGVuZ2UgfSk7XG4gIH1cblxuICBwdWJsaWMgYWRkV2VpZ2h0VG9TY2FsZSh1bml0czogbnVtYmVyKTogeyBzdGF0dXM6ICd1bmRlcicgfCAnZXhhY3QnIHwgJ292ZXInOyBjaGFsbGVuZ2U6IFdlaWdodENoYWxsZW5nZSB8IG51bGwgfSB7XG4gICAgY29uc3QgY2ggPSB0aGlzLmFjdGl2ZVdlaWdodENoYWxsZW5nZTtcbiAgICBpZiAoIWNoKSByZXR1cm4geyBzdGF0dXM6ICd1bmRlcicsIGNoYWxsZW5nZTogbnVsbCB9O1xuICAgIGNoLmN1cnJlbnRVbml0cyArPSB1bml0cztcblxuICAgIGlmIChjaC5jdXJyZW50VW5pdHMgPT09IGNoLnRhcmdldFVuaXRzKSB7XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5nZXRUaWxlKGNoLnJvdywgY2guY29sKTtcbiAgICAgIGlmICh0aWxlICYmIHRpbGUua2luZCA9PT0gJ21hcmtldF9zdGFsbCcpIHtcbiAgICAgICAgdGlsZS5zdGFsbE5lZWRzQ2hlY2sgPSBmYWxzZTtcbiAgICAgICAgdGlsZS5zdGFsbFZlcmlmaWVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVwdXRhdGlvbiArPSAyNTtcbiAgICAgIHRoaXMuYnJpY2tzICs9IDMwO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnd2VpZ2h0X29rJyk7XG4gICAgICB0aGlzLmVtaXQoJ3RpbGVFZmZlY3QnLCBjaC5yb3csIGNoLmNvbCwgJ3NlYWwnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgV2VpZ2h0cyBWZXJpZmllZCAoJHtjaC50YXJnZXRVbml0c30gdW5pdHMpISArMjUgUmVwdXRhdGlvbiAmICszMCBCcmlja3MhYCwgJ2dvb2QnKTtcblxuICAgICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDQpIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYWN0aXZlV2VpZ2h0Q2hhbGxlbmdlID0gbnVsbDtcbiAgICAgIHRoaXMucmVjb21wdXRlU2FuaXRhdGlvbigpO1xuICAgICAgdGhpcy5jaGVja01pbGVzdG9uZXMoKTtcbiAgICAgIHRoaXMuZW1pdCgnZ3JpZENoYW5nZWQnKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJldHVybiB7IHN0YXR1czogJ2V4YWN0JywgY2hhbGxlbmdlOiBjaCB9O1xuICAgIH1cblxuICAgIGlmIChjaC5jdXJyZW50VW5pdHMgPiBjaC50YXJnZXRVbml0cykge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnd2VpZ2h0X2VycicpO1xuICAgICAgcmV0dXJuIHsgc3RhdHVzOiAnb3ZlcicsIGNoYWxsZW5nZTogeyAuLi5jaCB9IH07XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICByZXR1cm4geyBzdGF0dXM6ICd1bmRlcicsIGNoYWxsZW5nZTogeyAuLi5jaCB9IH07XG4gIH1cblxuICBwdWJsaWMgcmVzZXRXZWlnaHRTY2FsZSgpOiBXZWlnaHRDaGFsbGVuZ2UgfCBudWxsIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlV2VpZ2h0Q2hhbGxlbmdlKSByZXR1cm4gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZVdlaWdodENoYWxsZW5nZS5jdXJyZW50VW5pdHMgPSAwO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgcmV0dXJuIHsgLi4udGhpcy5hY3RpdmVXZWlnaHRDaGFsbGVuZ2UgfTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZVdlaWdodFNjYWxlKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlV2VpZ2h0Q2hhbGxlbmdlID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwKys7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5yZXB1dGF0aW9uICs9IDM1O1xuICAgICAgdGhpcy5icmlja3MgKz0gMzU7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjZWxlYnJhdGUnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnVHV0b3JpYWwgQ29tcGxldGUhIEV4cGFuZCBNb2hlbmpvLURhcm8gdG8gdHJpZ2dlciBhIERpc3RyaWN0IENlbGVicmF0aW9uIScsICdnb29kJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG5leHQgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgICBpZiAobmV4dC5yZXF1aXJlZFRvb2wpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFRvb2wgPSBuZXh0LnJlcXVpcmVkVG9vbDtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHJlY29tcHV0ZVNhbml0YXRpb24oKTogdm9pZCB7XG4gICAgLy8gMS4gUmVzZXQgZHJhaW4gc3RhdGVzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICB0LmRyYWluU3RhdGUgPSAnbm9uZSc7XG4gICAgICAgIHQuZmxvd1RhcmdldCA9IG51bGw7XG4gICAgICAgIHQuZHJhaW5lZCA9IGZhbHNlO1xuICAgICAgICB0Lmhhc0NsZWFuV2F0ZXIgPSBmYWxzZTtcbiAgICAgICAgdC53ZWxsQ29udGFtaW5hdGVkID0gZmFsc2U7XG4gICAgICAgIHQucG9sbHV0aW9uU291cmNlID0gbnVsbDtcbiAgICAgICAgdC5iYXRoQ2xlYW4gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBCYWNrd2FyZHMgQkZTIGZyb20gdW5vYnN0cnVjdGVkIHJpdmVyYmFuayBvdXRsZXRzIChyb3cgOSkgYWxvbmcgdXBoaWxsLW9yLWxldmVsIGxpbmtzXG4gICAgLy8gRHJhaW4gQSBjYW4gZmxvdyBpbnRvIG5laWdoYm9yIEIgaWYgQi5lbGV2YXRpb24gPD0gQS5lbGV2YXRpb24gYW5kIEEgaXMgbm90IHNpbHRCbG9ja2VkLlxuICAgIGNvbnN0IHF1ZXVlOiBUaWxlRGF0YVtdID0gW107XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgY29uc3Qgb3V0bGV0ID0gdGhpcy5ncmlkWzldW2NdO1xuICAgICAgaWYgKG91dGxldC5oYXNEcmFpbikge1xuICAgICAgICBvdXRsZXQuaXNPdXRsZXQgPSB0cnVlO1xuICAgICAgICBpZiAob3V0bGV0LnNpbHRCbG9ja2VkKSB7XG4gICAgICAgICAgb3V0bGV0LmRyYWluU3RhdGUgPSAnYmxvY2tlZCc7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgb3V0bGV0LmRyYWluU3RhdGUgPSAnZmxvd2luZyc7XG4gICAgICAgICAgb3V0bGV0LmZsb3dUYXJnZXQgPSB7IHJvdzogMTAsIGNvbDogYyB9O1xuICAgICAgICAgIHF1ZXVlLnB1c2gob3V0bGV0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBjdXJyID0gcXVldWUuc2hpZnQoKSE7XG4gICAgICBmb3IgKGNvbnN0IG5iIG9mIHRoaXMuZ2V0TmVpZ2hib3JzKGN1cnIucm93LCBjdXJyLmNvbCkpIHtcbiAgICAgICAgaWYgKCFuYi5oYXNEcmFpbiB8fCBuYi5kcmFpblN0YXRlICE9PSAnbm9uZScpIGNvbnRpbnVlO1xuICAgICAgICAvLyBuYiBjYW4gZmxvdyBpbnRvIGN1cnIgaWYgY3Vyci5lbGV2YXRpb24gPD0gbmIuZWxldmF0aW9uIChkb3duaGlsbCBvciBzYW1lIHRlcnJhY2UpXG4gICAgICAgIGlmIChjdXJyLmVsZXZhdGlvbiA8PSBuYi5lbGV2YXRpb24pIHtcbiAgICAgICAgICBpZiAobmIuc2lsdEJsb2NrZWQpIHtcbiAgICAgICAgICAgIG5iLmRyYWluU3RhdGUgPSAnYmxvY2tlZCc7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIG5iLmRyYWluU3RhdGUgPSAnZmxvd2luZyc7XG4gICAgICAgICAgICBuYi5mbG93VGFyZ2V0ID0geyByb3c6IGN1cnIucm93LCBjb2w6IGN1cnIuY29sIH07XG4gICAgICAgICAgICBxdWV1ZS5wdXNoKG5iKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNYXJrIHJlbWFpbmluZyBkcmFpbnMgYXMgYmxvY2tlZCBvciBiYWNrZWRfdXBcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICghdC5oYXNEcmFpbikgY29udGludWU7XG4gICAgICAgIGlmICh0LnNpbHRCbG9ja2VkKSB7XG4gICAgICAgICAgdC5kcmFpblN0YXRlID0gJ2Jsb2NrZWQnO1xuICAgICAgICB9IGVsc2UgaWYgKHQuZHJhaW5TdGF0ZSA9PT0gJ25vbmUnKSB7XG4gICAgICAgICAgdC5kcmFpblN0YXRlID0gJ2JhY2tlZF91cCc7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBDaGVjayB3ZWxscyBmb3IgdXBzdHJlYW0vbmVhcmJ5IGRyYWluIGNvbnRhbWluYXRpb25cbiAgICBjb25zdCBwcm9ibGVtRHJhaW5zOiBUaWxlRGF0YVtdID0gW107XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICBpZiAodC5kcmFpblN0YXRlID09PSAnYmxvY2tlZCcgfHwgdC5kcmFpblN0YXRlID09PSAnYmFja2VkX3VwJykge1xuICAgICAgICAgIHByb2JsZW1EcmFpbnMucHVzaCh0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGNsZWFuV2VsbHM6IFRpbGVEYXRhW10gPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICh0LmtpbmQgIT09ICd3ZWxsJykgY29udGludWU7XG4gICAgICAgIGxldCBuZWFyZXN0U291cmNlOiBUaWxlRGF0YSB8IG51bGwgPSBudWxsO1xuICAgICAgICBsZXQgYmVzdERpc3QgPSA5OTk7XG4gICAgICAgIGZvciAoY29uc3QgZCBvZiBwcm9ibGVtRHJhaW5zKSB7XG4gICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKGQucm93IC0gdC5yb3cpICsgTWF0aC5hYnMoZC5jb2wgLSB0LmNvbCk7XG4gICAgICAgICAgaWYgKGRpc3QgPD0gMiAmJiBkLmVsZXZhdGlvbiA+PSB0LmVsZXZhdGlvbiAtIDEgJiYgZGlzdCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICAgICAgICBuZWFyZXN0U291cmNlID0gZDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG5lYXJlc3RTb3VyY2UpIHtcbiAgICAgICAgICB0LndlbGxDb250YW1pbmF0ZWQgPSB0cnVlO1xuICAgICAgICAgIHQucG9sbHV0aW9uU291cmNlID0geyByb3c6IG5lYXJlc3RTb3VyY2Uucm93LCBjb2w6IG5lYXJlc3RTb3VyY2UuY29sIH07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdC53ZWxsQ29udGFtaW5hdGVkID0gZmFsc2U7XG4gICAgICAgICAgdC5wb2xsdXRpb25Tb3VyY2UgPSBudWxsO1xuICAgICAgICAgIGNsZWFuV2VsbHMucHVzaCh0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEV2YWx1YXRlIEhvdXNlcyBhbmQgR3JlYXQgQmF0aHNcbiAgICBsZXQgdG90YWxIb3VzZXMgPSAwO1xuICAgIGxldCBkcmFpbmVkSG91c2VzID0gMDtcbiAgICBsZXQgdG90YWxCYXRocyA9IDA7XG4gICAgbGV0IGNsZWFuQmF0aHMgPSAwO1xuICAgIGxldCB2ZXJpZmllZFN0YWxscyA9IDA7XG4gICAgbGV0IGJsb2NrZWRDb3VudCA9IDA7XG4gICAgbGV0IGNvbnRhbWluYXRlZFdlbGxzID0gMDtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKHQuZHJhaW5TdGF0ZSA9PT0gJ2Jsb2NrZWQnKSBibG9ja2VkQ291bnQrKztcbiAgICAgICAgaWYgKHQua2luZCA9PT0gJ3dlbGwnICYmIHQud2VsbENvbnRhbWluYXRlZCkgY29udGFtaW5hdGVkV2VsbHMrKztcbiAgICAgICAgaWYgKHQua2luZCA9PT0gJ21hcmtldF9zdGFsbCcgJiYgdC5zdGFsbFZlcmlmaWVkKSB2ZXJpZmllZFN0YWxscysrO1xuXG4gICAgICAgIGlmICh0LmtpbmQgPT09ICdob3VzZScgfHwgdC5raW5kID09PSAnZ3JlYXRfYmF0aCcpIHtcbiAgICAgICAgICAvLyBDaGVjayBpZiBhZGphY2VudCB0byBvciBvbiBhIGZsb3dpbmcgZHJhaW4gYXQgPD0gZWxldmF0aW9uXG4gICAgICAgICAgY29uc3QgY2FuZGlkYXRlcyA9IFt0LCAuLi50aGlzLmdldE5laWdoYm9ycyhyLCBjKV07XG4gICAgICAgICAgdC5kcmFpbmVkID0gY2FuZGlkYXRlcy5zb21lKFxuICAgICAgICAgICAgKG4pID0+IG4uaGFzRHJhaW4gJiYgbi5kcmFpblN0YXRlID09PSAnZmxvd2luZycgJiYgbi5lbGV2YXRpb24gPD0gdC5lbGV2YXRpb25cbiAgICAgICAgICApO1xuICAgICAgICAgIHQuaGFzQ2xlYW5XYXRlciA9IGNsZWFuV2VsbHMuc29tZShcbiAgICAgICAgICAgICh3KSA9PiBNYXRoLmFicyh3LnJvdyAtIHIpICsgTWF0aC5hYnMody5jb2wgLSBjKSA8PSAzXG4gICAgICAgICAgKTtcbiAgICAgICAgICBpZiAodC5raW5kID09PSAnaG91c2UnKSB7XG4gICAgICAgICAgICB0b3RhbEhvdXNlcysrO1xuICAgICAgICAgICAgaWYgKHQuZHJhaW5lZCkgZHJhaW5lZEhvdXNlcysrO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0b3RhbEJhdGhzKys7XG4gICAgICAgICAgICB0LmJhdGhDbGVhbiA9IHQuZHJhaW5lZCAmJiB0Lmhhc0NsZWFuV2F0ZXI7XG4gICAgICAgICAgICBpZiAodC5iYXRoQ2xlYW4pIGNsZWFuQmF0aHMrKztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBDb21wdXRlIENpdmljIEhlYWx0aCAmIFBvcHVsYXRpb25cbiAgICBjb25zdCBkcmFpblJhdGlvID0gdG90YWxIb3VzZXMgPiAwID8gZHJhaW5lZEhvdXNlcyAvIHRvdGFsSG91c2VzIDogMTtcbiAgICBsZXQgaGVhbHRoID0gNjAgKyBNYXRoLnJvdW5kKGRyYWluUmF0aW8gKiAyOCk7XG4gICAgaGVhbHRoICs9IGNsZWFuQmF0aHMgKiA4O1xuICAgIGhlYWx0aCArPSB2ZXJpZmllZFN0YWxscyAqIDQ7XG4gICAgaGVhbHRoIC09IGJsb2NrZWRDb3VudCAqIDEwO1xuICAgIGhlYWx0aCAtPSBjb250YW1pbmF0ZWRXZWxscyAqIDE0O1xuICAgIGlmICh0b3RhbEJhdGhzID4gY2xlYW5CYXRocykge1xuICAgICAgaGVhbHRoIC09ICh0b3RhbEJhdGhzIC0gY2xlYW5CYXRocykgKiA4O1xuICAgIH1cbiAgICB0aGlzLmNpdmljSGVhbHRoID0gTWF0aC5tYXgoMTUsIE1hdGgubWluKDEwMCwgaGVhbHRoKSk7XG4gICAgdGhpcy5wb3B1bGF0aW9uID0gdG90YWxIb3VzZXMgKiAxMiArIGNsZWFuQmF0aHMgKiAxODtcbiAgfVxuXG4gIHByaXZhdGUgY291bnRDb250YW1pbmF0ZWRXZWxscygpOiBudW1iZXIge1xuICAgIGxldCBuID0gMDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGlmICh0aGlzLmdyaWRbcl1bY10ua2luZCA9PT0gJ3dlbGwnICYmIHRoaXMuZ3JpZFtyXVtjXS53ZWxsQ29udGFtaW5hdGVkKSBuKys7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBuO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pbGVzdG9uZXMoKTogdm9pZCB7XG4gICAgY29uc3QgbWlsZXN0b25lID0gRElTVFJJQ1RfTUlMRVNUT05FU1t0aGlzLmRpc3RyaWN0SW5kZXhdO1xuICAgIGlmICghbWlsZXN0b25lKSByZXR1cm47XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBhbGxIb3VzZXNEcmFpbmVkID0gc25hcC5ob3VzZXNCdWlsdCA+PSBtaWxlc3RvbmUudGFyZ2V0SG91c2VzICYmIHNuYXAuZHJhaW5lZEhvdXNlcyA9PT0gc25hcC5ob3VzZXNCdWlsdDtcbiAgICBjb25zdCBiYXRoc09rID0gc25hcC5iYXRoc0J1aWx0ID49IG1pbGVzdG9uZS50YXJnZXRCYXRocztcbiAgICBjb25zdCBzdGFsbHNPayA9IHNuYXAudmVyaWZpZWRTdGFsbHMgPj0gbWlsZXN0b25lLnRhcmdldFZlcmlmaWVkU3RhbGxzO1xuICAgIGNvbnN0IGNsZWFuQ2l0eSA9IHNuYXAuYmxvY2tlZERyYWlucyA9PT0gMCAmJiBzbmFwLmNvbnRhbWluYXRlZFdlbGxzID09PSAwO1xuXG4gICAgaWYgKGFsbEhvdXNlc0RyYWluZWQgJiYgYmF0aHNPayAmJiBzdGFsbHNPayAmJiBjbGVhbkNpdHkpIHtcbiAgICAgIHRoaXMucmVwdXRhdGlvbiArPSBtaWxlc3RvbmUucmV3YXJkUmVwO1xuICAgICAgdGhpcy5icmlja3MgKz0gbWlsZXN0b25lLnJld2FyZEJyaWNrcztcbiAgICAgIHRoaXMuY2VsZWJyYXRpb25UaW1lciA9IDYuNTtcbiAgICAgIHRoaXMuZGlzdHJpY3RJbmRleCA9IE1hdGgubWluKERJU1RSSUNUX01JTEVTVE9ORVMubGVuZ3RoLCB0aGlzLmRpc3RyaWN0SW5kZXggKyAxKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NlbGVicmF0ZScpO1xuICAgICAgdGhpcy5lbWl0KCd0aWxlRWZmZWN0JywgNCwgNSwgJ2NlbGVicmF0ZScpO1xuICAgICAgdGhpcy5lbWl0KFxuICAgICAgICAndG9hc3QnLFxuICAgICAgICBgJHttaWxlc3RvbmUubmFtZX0gQ29tcGxldGUhIENpdmljIENlbGVicmF0aW9uIGluIENlbnRyYWwgU3F1YXJlICgrJHttaWxlc3RvbmUucmV3YXJkUmVwfSBSZXApIWAsXG4gICAgICAgICdnb29kJ1xuICAgICAgKTtcbiAgICAgIHRoaXMudHJpZ2dlckVkdUNhcmRPbmNlKCdkaXN0cmljdF9jZWxlYnJhdGlvbicpO1xuXG4gICAgICAvLyBTcGF3biBhZGRpdGlvbmFsIG1hcmtldCBzdGFsbHMgZm9yIGhpZ2hlciBkaXN0cmljdHNcbiAgICAgIGlmICh0aGlzLmRpc3RyaWN0SW5kZXggPT09IDEgJiYgdGhpcy5ncmlkWzZdWzNdLmtpbmQgPT09ICdlbXB0eScpIHtcbiAgICAgICAgdGhpcy5zZWVkTWFya2V0U3RhbGwoNiwgMywgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZGlzdHJpY3RJbmRleCA9PT0gMiAmJiB0aGlzLmdyaWRbN11bOF0ua2luZCA9PT0gJ2VtcHR5Jykge1xuICAgICAgICB0aGlzLnNlZWRNYXJrZXRTdGFsbCg3LCA4LCB0cnVlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5jZWxlYnJhdGlvblRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jZWxlYnJhdGlvblRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jZWxlYnJhdGlvblRpbWVyIC0gZHRTZWNvbmRzKTtcbiAgICB9XG5cbiAgICAvLyBQZXJpb2RpYyBicmljayBpbmNvbWUgZnJvbSB0aHJpdmluZyBob21lc1xuICAgIHRoaXMuaW5jb21lVGltZXIgKz0gZHRTZWNvbmRzO1xuICAgIGlmICh0aGlzLmluY29tZVRpbWVyID49IDYuMCkge1xuICAgICAgdGhpcy5pbmNvbWVUaW1lciA9IDA7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgICAgY29uc3QgZWFybmVkID0gTWF0aC5tYXgoNiwgc25hcC5kcmFpbmVkSG91c2VzICogMyArIHNuYXAudmVyaWZpZWRTdGFsbHMgKiA0KTtcbiAgICAgIHRoaXMuYnJpY2tzICs9IGVhcm5lZDtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG5cbiAgICAvLyBHcmVhdCBCYXRoIHZpc2l0b3IgcXVldWUgc2ltdWxhdGlvblxuICAgIHRoaXMuYmF0aFRpbWVyICs9IGR0U2Vjb25kcztcbiAgICBpZiAodGhpcy5iYXRoVGltZXIgPj0gNC4wKSB7XG4gICAgICB0aGlzLmJhdGhUaW1lciA9IDA7XG4gICAgICBsZXQgY2hhbmdlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgICBpZiAodC5raW5kICE9PSAnZ3JlYXRfYmF0aCcpIGNvbnRpbnVlO1xuICAgICAgICAgIGlmICh0LmJhdGhDbGVhbikge1xuICAgICAgICAgICAgdC5iYXRoUXVldWUgPSBNYXRoLm1heCgxLCBNYXRoLm1pbigzLCB0LmJhdGhRdWV1ZSArIChNYXRoLnJhbmRvbSgpID4gMC41ID8gMSA6IC0xKSkpO1xuICAgICAgICAgICAgdGhpcy5yZXB1dGF0aW9uICs9IDI7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHQuYmF0aFF1ZXVlID0gTWF0aC5taW4oNiwgdC5iYXRoUXVldWUgKyAxKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICAgIHRoaXMuZW1pdCgnZ3JpZENoYW5nZWQnKTtcbiAgICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIHNpbHQgYmxvY2thZ2UgYWZ0ZXIgdHV0b3JpYWwgKGtlZXBzIHNhbml0YXRpb24gYWN0aXZlICYgZWR1Y2F0aW9uYWwpXG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICB0aGlzLnNpbHRUaW1lciArPSBkdFNlY29uZHM7XG4gICAgICBpZiAodGhpcy5zaWx0VGltZXIgPj0gMjYuMCkge1xuICAgICAgICB0aGlzLnNpbHRUaW1lciA9IDA7XG4gICAgICAgIHRoaXMuc3Bhd25SYW5kb21TaWx0QmxvY2thZ2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gUGVyaW9kaWNhbGx5IGludml0ZSBhIG5ldyB3ZWlnaHQgaW5zcGVjdGlvbiBpZiBhbGwgc3RhbGxzIGFyZSB2ZXJpZmllZFxuICAgICAgdGhpcy5zdGFsbFJlZnJlc2hUaW1lciArPSBkdFNlY29uZHM7XG4gICAgICBpZiAodGhpcy5zdGFsbFJlZnJlc2hUaW1lciA+PSAzNC4wKSB7XG4gICAgICAgIHRoaXMuc3RhbGxSZWZyZXNoVGltZXIgPSAwO1xuICAgICAgICBjb25zdCBzdGFsbHM6IFRpbGVEYXRhW10gPSBbXTtcbiAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHQgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgICAgICBpZiAodC5raW5kID09PSAnbWFya2V0X3N0YWxsJyAmJiAhdC5zdGFsbE5lZWRzQ2hlY2spIHN0YWxscy5wdXNoKHQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoc3RhbGxzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICBjb25zdCBwaWNrID0gc3RhbGxzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHN0YWxscy5sZW5ndGgpXTtcbiAgICAgICAgICBjb25zdCBpdGVtID0gVFJBREVfR09PRFNfQ0FUQUxPR1t0aGlzLnRyYWRlQ2F0YWxvZ0N1cnNvciAlIFRSQURFX0dPT0RTX0NBVEFMT0cubGVuZ3RoXTtcbiAgICAgICAgICB0aGlzLnRyYWRlQ2F0YWxvZ0N1cnNvcisrO1xuICAgICAgICAgIHBpY2suc3RhbGxOZWVkc0NoZWNrID0gdHJ1ZTtcbiAgICAgICAgICBwaWNrLnN0YWxsR29vZHNOYW1lID0gaXRlbS5uYW1lO1xuICAgICAgICAgIHBpY2suc3RhbGxDaGFsbGVuZ2VUYXJnZXQgPSBpdGVtLnRhcmdldDtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYEEgbWVyY2hhbnQgYnJvdWdodCBuZXcgJHtpdGVtLm5hbWV9IFx1MjAxNCBpbnNwZWN0IHRoZWlyIHN0b25lIHdlaWdodHMhYCwgJ2luZm8nKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2dyaWRDaGFuZ2VkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUmFuZG9tU2lsdEJsb2NrYWdlKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbmRpZGF0ZXM6IFRpbGVEYXRhW10gPSBbXTtcbiAgICBsZXQgZXhpc3RpbmdCbG9ja2VkID0gMDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICh0LnNpbHRCbG9ja2VkKSBleGlzdGluZ0Jsb2NrZWQrKztcbiAgICAgICAgaWYgKHQuaGFzRHJhaW4gJiYgdC5kcmFpblN0YXRlID09PSAnZmxvd2luZycgJiYgciA+PSAyICYmIHIgPD0gOCkge1xuICAgICAgICAgIGNhbmRpZGF0ZXMucHVzaCh0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAoZXhpc3RpbmdCbG9ja2VkID49IDIgfHwgY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIC8vIFByZWZlciBhIGRyYWluIG5lYXIgYSB3ZWxsIGF0IGxlYXN0IG9uY2Ugc28gcGxheWVycyBleHBlcmllbmNlIHVwc3RyZWFtIHdlbGwgdHJhY2luZyFcbiAgICBsZXQgdGFyZ2V0ID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgIGlmICghdGhpcy5zZWVuRWR1Q2FyZHMuaGFzKCd3ZWxsX2NvbnRhbWluYXRpb24nKSkge1xuICAgICAgY29uc3QgbmVhcldlbGwgPSBjYW5kaWRhdGVzLmZpbmQoKGQpID0+XG4gICAgICAgIHRoaXMuZ3JpZC5zb21lKChyb3cpID0+XG4gICAgICAgICAgcm93LnNvbWUoXG4gICAgICAgICAgICAodykgPT5cbiAgICAgICAgICAgICAgdy5raW5kID09PSAnd2VsbCcgJiZcbiAgICAgICAgICAgICAgTWF0aC5hYnMody5yb3cgLSBkLnJvdykgKyBNYXRoLmFicyh3LmNvbCAtIGQuY29sKSA8PSAyICYmXG4gICAgICAgICAgICAgIGQuZWxldmF0aW9uID49IHcuZWxldmF0aW9uIC0gMVxuICAgICAgICAgIClcbiAgICAgICAgKVxuICAgICAgKTtcbiAgICAgIGlmIChuZWFyV2VsbCkgdGFyZ2V0ID0gbmVhcldlbGw7XG4gICAgfVxuXG4gICAgdGFyZ2V0LnNpbHRCbG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnJlY29tcHV0ZVNhbml0YXRpb24oKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgIHRoaXMuZW1pdCgndGlsZUVmZmVjdCcsIHRhcmdldC5yb3csIHRhcmdldC5jb2wsICd3YXJuJyk7XG5cbiAgICBpZiAodGhpcy5jb3VudENvbnRhbWluYXRlZFdlbGxzKCkgPiAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJFZHVDYXJkT25jZSgnd2VsbF9jb250YW1pbmF0aW9uJyk7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1dhcm5pbmc6IEEgYmFja2VkLXVwIGRyYWluIGNvbnRhbWluYXRlZCBhIG5lYXJieSBXZWxsISBUcmFjZSB1cHN0cmVhbSB0byBjbGVhciBpdC4nLCAnd2FybicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyaWdnZXJFZHVDYXJkT25jZSgnc2lsdF9ibG9ja2FnZScpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdTaWx0IGNsb2dnZWQgYSBicmljayBqdW5jdGlvbiBib3ghIFRhcCB0aGUgc3RlYW1pbmcgZHJhaW4gdG8gY2xlYXIgaXQuJywgJ3dhcm4nKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdncmlkQ2hhbmdlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBDaXR5U3RhdGVTbmFwc2hvdCB7XG4gICAgbGV0IGhvdXNlc0J1aWx0ID0gMDtcbiAgICBsZXQgZHJhaW5lZEhvdXNlcyA9IDA7XG4gICAgbGV0IGJhdGhzQnVpbHQgPSAwO1xuICAgIGxldCB2ZXJpZmllZFN0YWxscyA9IDA7XG4gICAgbGV0IGJsb2NrZWREcmFpbnMgPSAwO1xuICAgIGxldCBjb250YW1pbmF0ZWRXZWxscyA9IDA7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICh0LmtpbmQgPT09ICdob3VzZScpIHtcbiAgICAgICAgICBob3VzZXNCdWlsdCsrO1xuICAgICAgICAgIGlmICh0LmRyYWluZWQpIGRyYWluZWRIb3VzZXMrKztcbiAgICAgICAgfSBlbHNlIGlmICh0LmtpbmQgPT09ICdncmVhdF9iYXRoJykge1xuICAgICAgICAgIGJhdGhzQnVpbHQrKztcbiAgICAgICAgfSBlbHNlIGlmICh0LmtpbmQgPT09ICdtYXJrZXRfc3RhbGwnICYmIHQuc3RhbGxWZXJpZmllZCkge1xuICAgICAgICAgIHZlcmlmaWVkU3RhbGxzKys7XG4gICAgICAgIH0gZWxzZSBpZiAodC5raW5kID09PSAnd2VsbCcgJiYgdC53ZWxsQ29udGFtaW5hdGVkKSB7XG4gICAgICAgICAgY29udGFtaW5hdGVkV2VsbHMrKztcbiAgICAgICAgfVxuICAgICAgICBpZiAodC5kcmFpblN0YXRlID09PSAnYmxvY2tlZCcpIGJsb2NrZWREcmFpbnMrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBtaWxlc3RvbmUgPVxuICAgICAgRElTVFJJQ1RfTUlMRVNUT05FU1tNYXRoLm1pbih0aGlzLmRpc3RyaWN0SW5kZXgsIERJU1RSSUNUX01JTEVTVE9ORVMubGVuZ3RoIC0gMSldO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBjaXZpY0hlYWx0aDogdGhpcy5jaXZpY0hlYWx0aCxcbiAgICAgIHJlcHV0YXRpb246IHRoaXMucmVwdXRhdGlvbixcbiAgICAgIHBvcHVsYXRpb246IHRoaXMucG9wdWxhdGlvbixcbiAgICAgIGJyaWNrczogdGhpcy5icmlja3MsXG4gICAgICBzZWxlY3RlZFRvb2w6IHRoaXMuc2VsZWN0ZWRUb29sLFxuICAgICAgc2hvd0VsZXZhdGlvbjogdGhpcy5zaG93RWxldmF0aW9uLFxuICAgICAgZGlzdHJpY3RJbmRleDogdGhpcy5kaXN0cmljdEluZGV4LFxuICAgICAgZGlzdHJpY3ROYW1lOlxuICAgICAgICB0aGlzLmRpc3RyaWN0SW5kZXggPj0gRElTVFJJQ1RfTUlMRVNUT05FUy5sZW5ndGhcbiAgICAgICAgICA/ICdNYXN0ZXIgUGxhbm5lciBvZiBNb2hlbmpvLURhcm8nXG4gICAgICAgICAgOiBtaWxlc3RvbmUubmFtZSxcbiAgICAgIGhvdXNlc0J1aWx0LFxuICAgICAgZHJhaW5lZEhvdXNlcyxcbiAgICAgIGJhdGhzQnVpbHQsXG4gICAgICB2ZXJpZmllZFN0YWxscyxcbiAgICAgIGJsb2NrZWREcmFpbnMsXG4gICAgICBjb250YW1pbmF0ZWRXZWxscyxcbiAgICAgIGNlbGVicmF0aW9uVGltZXI6IHRoaXMuY2VsZWJyYXRpb25UaW1lcixcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiB0aGlzLnR1dG9yaWFsQWN0aXZlLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIHNjb3JlOiB0aGlzLnJlcHV0YXRpb24sXG4gICAgICBsaXZlczogTWF0aC5tYXgoMSwgTWF0aC5yb3VuZCh0aGlzLmNpdmljSGVhbHRoIC8gMjUpKSxcbiAgICAgIHBsYXllcjogeyAuLi50aGlzLmxhc3RGb2N1c1RpbGUgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERJU1RSSUNUX01JTEVTVE9ORVMsIEVEVV9DQVJEUyB9IGZyb20gJy4vZWR1Y2F0aW9uJztcbmltcG9ydCB0eXBlIHsgQ2l0eVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDaXR5U3RhdGVTbmFwc2hvdCwgRWR1Q2FyZERlZiwgVG9vbElkLCBXZWlnaHRDaGFsbGVuZ2UgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFVJTWFuYWdlciB7XG4gIHByaXZhdGUgc2ltOiBDaXR5U2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkSGVhbHRoVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1oZWFsdGgtdmFsJykhO1xuICBwcml2YXRlIGh1ZEhlYWx0aEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhlYWx0aC1maWxsJykhO1xuICBwcml2YXRlIGh1ZFJlcFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmVwLXZhbCcpITtcbiAgcHJpdmF0ZSBodWRQb3BWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBvcC12YWwnKSE7XG4gIHByaXZhdGUgaHVkQnJpY2tzVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1icmlja3MtdmFsJykhO1xuICBwcml2YXRlIGh1ZE9ialRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vYmotdGl0bGUnKSE7XG4gIHByaXZhdGUgaHVkT2JqRGV0YWlsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vYmotZGV0YWlsJykhO1xuXG4gIHByaXZhdGUgYnRuRWxldiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZWxldi10b2dnbGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWJhZGdlJykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuICBwcml2YXRlIGJ0blR1dFNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYXInKSE7XG4gIHByaXZhdGUgdG9vbEJ1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcblxuICAvLyBNb2RhbHNcbiAgcHJpdmF0ZSBlZHVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtbW9kYWwnKSE7XG4gIHByaXZhdGUgZWR1VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1tb2RhbC10YWcnKSE7XG4gIHByaXZhdGUgZWR1VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LW1vZGFsLXRpdGxlJykhO1xuICBwcml2YXRlIGVkdVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LW1vZGFsLXRleHQnKSE7XG4gIHByaXZhdGUgZWR1UmVhbFdvcmxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1tb2RhbC1yZWFsd29ybGQnKSE7XG4gIHByaXZhdGUgYnRuRWR1Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVkdS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgd2VpZ2h0c01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dlaWdodHMtbW9kYWwnKSE7XG4gIHByaXZhdGUgc2NhbGVCZWFtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYWxlLWJlYW0nKSE7XG4gIHByaXZhdGUgc2NhbGVHb29kc0xhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYWxlLWdvb2RzLWxhYmVsJykhO1xuICBwcml2YXRlIHNjYWxlVGFyZ2V0VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYWxlLXRhcmdldC12YWwnKSE7XG4gIHByaXZhdGUgc2NhbGVDdXJyZW50VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYWxlLWN1cnJlbnQtdmFsJykhO1xuICBwcml2YXRlIHNjYWxlU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYWxlLXN0YXR1cycpITtcbiAgcHJpdmF0ZSBidG5XZWlnaHRzUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXdlaWdodHMtcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5XZWlnaHRzQ2FuY2VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13ZWlnaHRzLWNhbmNlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ3VpZGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBndWlkZUNvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtY29udGVudCcpITtcbiAgcHJpdmF0ZSBidG5HdWlkZUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlZHVRdWV1ZTogRWR1Q2FyZERlZltdID0gW107XG4gIHByaXZhdGUgYWN0aXZlTW9kYWxPcGVuID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBDaXR5U2ltdWxhdGlvbikge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMudG9vbEJ1dHRvbnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjdG9vbC1kb2NrIC50b29sLWJ0bicpKTtcbiAgICB0aGlzLnBvcHVsYXRlR3VpZGUoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlclNuYXBzaG90KHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hY3RpdmVNb2RhbE9wZW47XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFydEZyb21PdmVybGF5KCk7XG4gICAgfSk7XG5cbiAgICAvLyBBbGxvdyBjbGlja2luZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgb3ZlcmxheSBjYXJkIG9yIHByZXNzaW5nIEVudGVyL1NwYWNlIHRvIHN0YXJ0XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0RnJvbU92ZXJsYXkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlTW9kYWxPcGVuKSByZXR1cm47XG4gICAgICBjb25zdCBrZXlNYXA6IFJlY29yZDxzdHJpbmcsIFRvb2xJZD4gPSB7XG4gICAgICAgICcxJzogJ3N0cmVldCcsXG4gICAgICAgICcyJzogJ2hvdXNlJyxcbiAgICAgICAgJzMnOiAnZHJhaW4nLFxuICAgICAgICAnNCc6ICd3ZWxsJyxcbiAgICAgICAgJzUnOiAnZ3JlYXRfYmF0aCcsXG4gICAgICAgICc2JzogJ2luc3BlY3QnLFxuICAgICAgICAnNyc6ICdkZW1vbGlzaCcsXG4gICAgICB9O1xuICAgICAgaWYgKGtleU1hcFtlLmtleV0pIHtcbiAgICAgICAgdGhpcy5zaW0uc2V0VG9vbChrZXlNYXBbZS5rZXldKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudG9vbEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgdG9vbCA9IGJ0bi5kYXRhc2V0LnRvb2wgYXMgVG9vbElkO1xuICAgICAgICBpZiAodG9vbCkgdGhpcy5zaW0uc2V0VG9vbCh0b29sKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYnRuRWxldi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBvbiA9IHRoaXMuc2ltLnRvZ2dsZUVsZXZhdGlvbigpO1xuICAgICAgdGhpcy5idG5FbGV2LnRleHRDb250ZW50ID0gb24gPyAnRWxldjogT04nIDogJ0VsZXY6IE9GRic7XG4gICAgICB0aGlzLmJ0bkVsZXYuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgb24pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbChtdXRlZCk7XG4gICAgfSk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3Blbkd1aWRlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGVDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVwZGF0ZU1vZGFsU3RhdGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0U2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FZHVDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVkdU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgaWYgKHRoaXMuZWR1UXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBuZXh0ID0gdGhpcy5lZHVRdWV1ZS5zaGlmdCgpITtcbiAgICAgICAgdGhpcy5kaXNwbGF5RWR1Q2FyZChuZXh0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudXBkYXRlTW9kYWxTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU3RhbmRhcmRpemVkIFRyYWRlIFdlaWdodHMgTW9kYWwgYnV0dG9uc1xuICAgIGNvbnN0IHdlaWdodEJ0bnMgPSBBcnJheS5mcm9tKFxuICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy53ZWlnaHQtc3RvbmUtYnRuJylcbiAgICApO1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHdlaWdodEJ0bnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdmFsID0gTnVtYmVyKGJ0bi5kYXRhc2V0LndlaWdodCB8fCAnMScpO1xuICAgICAgICBjb25zdCByZXMgPSB0aGlzLnNpbS5hZGRXZWlnaHRUb1NjYWxlKHZhbCk7XG4gICAgICAgIGlmICghcmVzLmNoYWxsZW5nZSkgcmV0dXJuO1xuICAgICAgICB0aGlzLnJlbmRlcldlaWdodFNjYWxlKHJlcy5jaGFsbGVuZ2UsIHJlcy5zdGF0dXMpO1xuICAgICAgICBpZiAocmVzLnN0YXR1cyA9PT0gJ2V4YWN0Jykge1xuICAgICAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgIHRoaXMud2VpZ2h0c01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICAgICAgdGhpcy51cGRhdGVNb2RhbFN0YXRlKCk7XG4gICAgICAgICAgfSwgNTIwKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5XZWlnaHRzUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBjaCA9IHRoaXMuc2ltLnJlc2V0V2VpZ2h0U2NhbGUoKTtcbiAgICAgIGlmIChjaCkgdGhpcy5yZW5kZXJXZWlnaHRTY2FsZShjaCwgJ3VuZGVyJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bldlaWdodHNDYW5jZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uY2xvc2VXZWlnaHRTY2FsZSgpO1xuICAgICAgdGhpcy53ZWlnaHRzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVwZGF0ZU1vZGFsU3RhdGUoKTtcbiAgICB9KTtcblxuICAgIC8vIFNpbXVsYXRpb24gZXZlbnRzXG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsIChzbmFwKSA9PiB0aGlzLnJlbmRlclNuYXBzaG90KHNuYXApKTtcbiAgICB0aGlzLnNpbS5vbignc2hvd0VkdUNhcmQnLCAoY2FyZCkgPT4gdGhpcy5lbnF1ZXVlRWR1Q2FyZChjYXJkKSk7XG4gICAgdGhpcy5zaW0ub24oJ29wZW5XZWlnaHRDaGVjaycsIChjaCkgPT4gdGhpcy5vcGVuV2VpZ2h0c01vZGFsKGNoKSk7XG4gICAgdGhpcy5zaW0ub24oJ3RvYXN0JywgKG1zZywgdG9uZSkgPT4gdGhpcy5zaG93VG9hc3QobXNnLCB0b25lKSk7XG4gICAgdGhpcy5zaW0ub24oJ3NmeCcsIChrZXkpID0+IGF1ZGlvLnBsYXlTZngoa2V5KSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRGcm9tT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNpbS5zdGFydEdhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kJztcbiAgICB0aGlzLmJ0bk11dGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIW11dGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTW9kYWxTdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhbnlPcGVuID1cbiAgICAgICF0aGlzLmVkdU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLndlaWdodHNNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3RpdmVNb2RhbE9wZW4gPSBhbnlPcGVuO1xuICAgIHRoaXMuc2ltLnNldFBhdXNlZChhbnlPcGVuKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5xdWV1ZUVkdUNhcmQoY2FyZDogRWR1Q2FyZERlZik6IHZvaWQge1xuICAgIGlmICghdGhpcy5lZHVNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLmVkdVF1ZXVlLnB1c2goY2FyZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZGlzcGxheUVkdUNhcmQoY2FyZCk7XG4gIH1cblxuICBwcml2YXRlIGRpc3BsYXlFZHVDYXJkKGNhcmQ6IEVkdUNhcmREZWYpOiB2b2lkIHtcbiAgICB0aGlzLmVkdVRhZy50ZXh0Q29udGVudCA9IGNhcmQudGFnO1xuICAgIHRoaXMuZWR1VGl0bGUudGV4dENvbnRlbnQgPSBjYXJkLnRpdGxlO1xuICAgIHRoaXMuZWR1VGV4dC50ZXh0Q29udGVudCA9IGNhcmQuYm9keTtcbiAgICB0aGlzLmVkdVJlYWxXb3JsZC50ZXh0Q29udGVudCA9IGNhcmQucmVhbFdvcmxkO1xuICAgIHRoaXMuZWR1TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51cGRhdGVNb2RhbFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5XZWlnaHRzTW9kYWwoY2g6IFdlaWdodENoYWxsZW5nZSk6IHZvaWQge1xuICAgIHRoaXMuc2NhbGVHb29kc0xhYmVsLnRleHRDb250ZW50ID0gY2guZ29vZHNOYW1lO1xuICAgIHRoaXMuc2NhbGVUYXJnZXRWYWwudGV4dENvbnRlbnQgPSBgJHtjaC50YXJnZXRVbml0c30gdW5pdHNgO1xuICAgIHRoaXMucmVuZGVyV2VpZ2h0U2NhbGUoY2gsICd1bmRlcicpO1xuICAgIHRoaXMud2VpZ2h0c01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudXBkYXRlTW9kYWxTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXZWlnaHRTY2FsZShcbiAgICBjaDogV2VpZ2h0Q2hhbGxlbmdlLFxuICAgIHN0YXR1czogJ3VuZGVyJyB8ICdleGFjdCcgfCAnb3ZlcidcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5zY2FsZUN1cnJlbnRWYWwudGV4dENvbnRlbnQgPSBgJHtjaC5jdXJyZW50VW5pdHN9IHVuaXRzYDtcbiAgICBpZiAoc3RhdHVzID09PSAnZXhhY3QnKSB7XG4gICAgICB0aGlzLnNjYWxlQmVhbS5zdHlsZS50cmFuc2Zvcm0gPSAncm90YXRlKDBkZWcpJztcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXMudGV4dENvbnRlbnQgPSAnQmFsYW5jZWQhIEhhcmFwcGFuIFNlYWwgQXBwcm92ZWQhJztcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXMuc3R5bGUuY29sb3IgPSAnIzJjN2E0Yic7XG4gICAgfSBlbHNlIGlmIChzdGF0dXMgPT09ICdvdmVyJykge1xuICAgICAgdGhpcy5zY2FsZUJlYW0uc3R5bGUudHJhbnNmb3JtID0gJ3JvdGF0ZSg2ZGVnKSc7XG4gICAgICB0aGlzLnNjYWxlU3RhdHVzLnRleHRDb250ZW50ID0gYFRvbyBoZWF2eSAoJHtjaC5jdXJyZW50VW5pdHN9ID4gJHtjaC50YXJnZXRVbml0c30pISBUYXAgQ2xlYXIgUGFuIGFuZCB0cnkgYWdhaW4uYDtcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXMuc3R5bGUuY29sb3IgPSAnI2I1MzgyZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGRpZmYgPSBjaC50YXJnZXRVbml0cyAtIGNoLmN1cnJlbnRVbml0cztcbiAgICAgIGNvbnN0IHRpbHQgPSBNYXRoLm1heCgtNywgLWRpZmYgKiAwLjkpO1xuICAgICAgdGhpcy5zY2FsZUJlYW0uc3R5bGUudHJhbnNmb3JtID0gYHJvdGF0ZSgke3RpbHQudG9GaXhlZCgxKX1kZWcpYDtcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXMudGV4dENvbnRlbnQgPSBgTmVlZCAke2RpZmZ9IG1vcmUgdW5pdCR7ZGlmZiA9PT0gMSA/ICcnIDogJ3MnfSB0byBiYWxhbmNlIHRoZSBzY2FsZS5gO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1cy5zdHlsZS5jb2xvciA9ICcjMjM0NzZiJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9wZW5HdWlkZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVwZGF0ZU1vZGFsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHdWlkZSgpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtcyA9IE9iamVjdC52YWx1ZXMoRURVX0NBUkRTKVxuICAgICAgLm1hcChcbiAgICAgICAgKGMpID0+IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgICA8aDQ+JHtjLnRpdGxlfTwvaDQ+XG4gICAgICAgICAgPHA+JHtjLmJvZHl9PC9wPlxuICAgICAgICA8L2Rpdj5gXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG4gICAgdGhpcy5ndWlkZUNvbnRlbnQuaW5uZXJIVE1MID0gaXRlbXM7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIHRvbmU6ICdpbmZvJyB8ICdnb29kJyB8ICd3YXJuJyA9ICdpbmZvJyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RCYXIudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RCYXIuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICB0b25lID09PSAnZ29vZCdcbiAgICAgICAgPyAncmdiYSg0MiwgMTA4LCA3MCwgMC45NiknXG4gICAgICAgIDogdG9uZSA9PT0gJ3dhcm4nXG4gICAgICAgID8gJ3JnYmEoMTY4LCA3OCwgMzAsIDAuOTYpJ1xuICAgICAgICA6ICdyZ2JhKDM1LCA3MSwgMTA3LCAwLjk2KSc7XG4gICAgdGhpcy50b2FzdEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gbnVsbDtcbiAgICB9LCAzNjAwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU25hcHNob3Qoc25hcDogQ2l0eVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMuaHVkSGVhbHRoVmFsLnRleHRDb250ZW50ID0gYCR7c25hcC5jaXZpY0hlYWx0aH0lYDtcbiAgICB0aGlzLmh1ZEhlYWx0aEZpbGwuc3R5bGUud2lkdGggPSBgJHtzbmFwLmNpdmljSGVhbHRofSVgO1xuICAgIHRoaXMuaHVkSGVhbHRoRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIHNuYXAuY2l2aWNIZWFsdGggPj0gNzUgPyAnIzNhOGI1YycgOiBzbmFwLmNpdmljSGVhbHRoID49IDUwID8gJyNkNDgzMjQnIDogJyNjNDNjMzInO1xuXG4gICAgdGhpcy5odWRSZXBWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLnJlcHV0YXRpb259YDtcbiAgICB0aGlzLmh1ZFBvcFZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAucG9wdWxhdGlvbn1gO1xuICAgIHRoaXMuaHVkQnJpY2tzVmFsLnRleHRDb250ZW50ID0gYCR7c25hcC5icmlja3N9YDtcblxuICAgIC8vIERpc3RyaWN0IE9iamVjdGl2ZSBQaWxsXG4gICAgdGhpcy5odWRPYmpUaXRsZS50ZXh0Q29udGVudCA9IHNuYXAuZGlzdHJpY3ROYW1lO1xuICAgIGlmIChzbmFwLmRpc3RyaWN0SW5kZXggPCBESVNUUklDVF9NSUxFU1RPTkVTLmxlbmd0aCkge1xuICAgICAgY29uc3QgbSA9IERJU1RSSUNUX01JTEVTVE9ORVNbc25hcC5kaXN0cmljdEluZGV4XTtcbiAgICAgIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtcbiAgICAgICAgYERyYWluZWQgSG9tZXMgJHtzbmFwLmRyYWluZWRIb3VzZXN9LyR7bS50YXJnZXRIb3VzZXN9YCxcbiAgICAgIF07XG4gICAgICBpZiAobS50YXJnZXRCYXRocyA+IDApIHBhcnRzLnB1c2goYEJhdGhzICR7c25hcC5iYXRoc0J1aWx0fS8ke20udGFyZ2V0QmF0aHN9YCk7XG4gICAgICBwYXJ0cy5wdXNoKGBTdGFsbHMgJHtzbmFwLnZlcmlmaWVkU3RhbGxzfS8ke20udGFyZ2V0VmVyaWZpZWRTdGFsbHN9YCk7XG4gICAgICBpZiAoc25hcC5ibG9ja2VkRHJhaW5zID4gMCkgcGFydHMucHVzaChgU2lsdDogJHtzbmFwLmJsb2NrZWREcmFpbnN9YCk7XG4gICAgICB0aGlzLmh1ZE9iakRldGFpbC50ZXh0Q29udGVudCA9IHBhcnRzLmpvaW4oJyBcdTIwMjIgJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkT2JqRGV0YWlsLnRleHRDb250ZW50ID0gYFByaXN0aW5lIENpdHkhIEtlZXAgZHJhaW5zIGNsZWFyICYgZXhwYW5kIGZyZWVseS5gO1xuICAgIH1cblxuICAgIC8vIFRvb2wgZG9jayBzZWxlY3Rpb24gc3RhdGVcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnRvb2xCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBidG4uZGF0YXNldC50b29sID09PSBzbmFwLnNlbGVjdGVkVG9vbCk7XG4gICAgfVxuXG4gICAgLy8gSW50ZXJhY3RpdmUgVHV0b3JpYWwgQmFubmVyXG4gICAgY29uc3Qgc3RlcCA9IHRoaXMuc2ltLmdldEN1cnJlbnRUdXRvcmlhbFN0ZXAoKTtcbiAgICBpZiAoc3RlcCAmJiBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnR1dEJhZGdlLnRleHRDb250ZW50ID0gYFN0ZXAgJHtzdGVwLnN0ZXBJbmRleCArIDF9IG9mICR7c3RlcC50b3RhbFN0ZXBzfWA7XG4gICAgICB0aGlzLnR1dFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICAgIHRoaXMudHV0Qm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICAgIHRoaXMudHV0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZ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QU87QUFDbkMsZUFBTyxZQUFZLEdBQUc7QUFDcEIsZ0JBQU0sS0FBSyxLQUFLLElBQUksUUFBUSxTQUFTO0FBQ3JDLGNBQUksS0FBSyxFQUFFO0FBQ1gsdUJBQWE7QUFBQSxRQUNmO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksVUFBVSxJQUFJO0FBQUEsTUFDcEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFVBQVUsS0FBSztBQUFBLE1BQ3JCO0FBQUEsTUFDQSxRQUFRO0FBQ04sV0FBRyxpQkFBaUI7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsV0FBVyxNQUFjO0FBQ3ZCLFlBQUksUUFBUSxJQUFJO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFVBQVUsS0FBYSxLQUFhO0FBQ2xDLGVBQU8sSUFBSSxhQUFhLEtBQUssR0FBRztBQUFBLE1BQ2xDO0FBQUEsSUFDRjtBQUdBLFNBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUN2RCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBQUEsRUFDSDtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
