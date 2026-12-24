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

  // ../tmp/pf-build-phaser-shim-m0eBXC/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-m0eBXC/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/soundManager.ts
  var AUDIO_TRACKS = {
    bgm: "assets/audio/bgm_atlas.mp3",
    click: "assets/audio/sfx_click.wav",
    press: "assets/audio/sfx_press.wav",
    train: "assets/audio/sfx_train.wav",
    milestone: "assets/audio/sfx_milestone.wav",
    mutual_aid: "assets/audio/sfx_mutual_aid.wav",
    showcase: "assets/audio/sfx_showcase.wav"
  };
  var SoundManager = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "great_migration_atlas_mute",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(AUDIO_TRACKS).then(() => {
          this.loaded = true;
        }).catch(() => {
          this.loaded = false;
        });
      }
      await this.loadingPromise;
      if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playClick() {
      if (!this.loaded) return;
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.04 });
    }
    playPress() {
      if (!this.loaded) return;
      this.audio.playSfx("press", { volume: 0.65, jitter: 0.05 });
    }
    playTrain() {
      if (!this.loaded) return;
      this.audio.playSfx("train", { volume: 0.7 });
    }
    playMilestone() {
      if (!this.loaded) return;
      this.audio.playSfx("milestone", { volume: 0.8 });
    }
    playMutualAid() {
      if (!this.loaded) return;
      this.audio.playSfx("mutual_aid", { volume: 0.75 });
    }
    playShowcase() {
      if (!this.loaded) return;
      this.audio.playSfx("showcase", { volume: 0.8 });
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

  // src/scenes/AtlasScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/historicalData.ts
  var CITIES = [
    // Southern Origin Hubs
    {
      id: "mississippi_delta",
      name: "Mississippi Delta",
      shortName: "Mississippi Delta",
      kind: "origin",
      u: 0.59,
      v: 0.65,
      regionLabel: "Southern Origin Hub",
      historicalNote: "Thousands of families boarded northbound Illinois Central trains from Delta depots seeking industrial jobs, voting rights, and better schools."
    },
    {
      id: "atlanta",
      name: "Atlanta",
      shortName: "Atlanta",
      kind: "origin",
      u: 0.685,
      v: 0.635,
      regionLabel: "Southern Origin Hub",
      historicalNote: "A major rail junction where Southern families connected to Atlantic Coast trains bound for Washington, Philadelphia, and Harlem."
    },
    {
      id: "new_orleans",
      name: "New Orleans",
      shortName: "New Orleans",
      kind: "origin",
      u: 0.59,
      v: 0.745,
      regionLabel: "Southern Origin Hub",
      historicalNote: "Birthplace of jazz; musicians and families traveled both north toward Detroit and west along the Southern Pacific toward Los Angeles."
    },
    // Northern & Western Destination Cities
    {
      id: "chicago",
      name: "Chicago",
      shortName: "Chicago",
      kind: "destination",
      u: 0.615,
      v: 0.405,
      regionLabel: "Midwest Destination",
      historicalNote: "Home to the Black Metropolis (Bronzeville) and the Chicago Defender, whose Pullman porter network carried job listings and letters across the South.",
      milestoneGoal: 80,
      baseTrainDemand: 2,
      baseInkDemand: 1,
      branchRewardText: "+1 Train Car capacity & unlocks Great Lakes Corridor",
      branchRewardType: "train"
    },
    {
      id: "harlem",
      name: "Harlem / New York",
      shortName: "Harlem, NY",
      kind: "destination",
      u: 0.785,
      v: 0.415,
      regionLabel: "East Coast Destination",
      historicalNote: "The vibrant heart of the Harlem Renaissance, where poets, novelists, jazz bands, and civic institutions reshaped American culture.",
      milestoneGoal: 85,
      baseTrainDemand: 2,
      baseInkDemand: 2,
      branchRewardText: "+1 Press Ink capacity & boosts Showcase Cultural Reach",
      branchRewardType: "ink"
    },
    {
      id: "detroit",
      name: "Detroit",
      shortName: "Detroit",
      kind: "destination",
      u: 0.682,
      v: 0.388,
      regionLabel: "Great Lakes Destination",
      historicalNote: "Booming auto factories drew skilled workers and families who built thriving neighborhoods, churches, and mutual-aid leagues.",
      milestoneGoal: 95,
      baseTrainDemand: 2,
      baseInkDemand: 1,
      branchRewardText: "+1 Train Car capacity & unlocks Western Corridor",
      branchRewardType: "train"
    },
    {
      id: "los_angeles",
      name: "Los Angeles",
      shortName: "Los Angeles",
      kind: "destination",
      u: 0.22,
      v: 0.615,
      regionLabel: "West Coast Destination",
      historicalNote: "During the Second Great Migration, Central Avenue became a West Coast beacon for jazz, Black-owned businesses, and journalism.",
      milestoneGoal: 100,
      baseTrainDemand: 3,
      baseInkDemand: 2,
      branchRewardText: "+1 Train Car & +1 Press Ink (Full National Network)",
      branchRewardType: "both"
    }
  ];
  var RAIL_CORRIDORS = [
    {
      id: "illinois_central",
      name: "Illinois Central Line",
      fromCityId: "mississippi_delta",
      toCityId: "chicago",
      curveOffsetU: -0.025,
      curveOffsetV: -0.01,
      unlockBranchesRequired: 0,
      historicalSummary: "The famed steel highway linking the Mississippi Delta directly to Chicago\u2019s South Side."
    },
    {
      id: "atlantic_coast",
      name: "Atlantic Coast Corridor",
      fromCityId: "atlanta",
      toCityId: "harlem",
      curveOffsetU: 0.04,
      curveOffsetV: 0.02,
      unlockBranchesRequired: 0,
      historicalSummary: "Carried families, scholars, and artists from Georgia and the Carolinas straight into Harlem."
    },
    {
      id: "great_lakes",
      name: "Great Lakes Express",
      fromCityId: "new_orleans",
      toCityId: "detroit",
      curveOffsetU: 0.03,
      curveOffsetV: -0.02,
      unlockBranchesRequired: 1,
      unlockTurnFallback: 4,
      historicalSummary: "Connected Gulf Coast communities to Detroit\u2019s booming factories and vibrant music halls."
    },
    {
      id: "southern_pacific",
      name: "Southern Pacific Sunset",
      fromCityId: "new_orleans",
      toCityId: "los_angeles",
      curveOffsetU: -0.02,
      curveOffsetV: 0.08,
      unlockBranchesRequired: 2,
      unlockTurnFallback: 6,
      historicalSummary: "Opened the Western wave of the Great Migration, linking Louisiana and Texas to Los Angeles."
    }
  ];
  var SHOWCASE_WORKS = [
    {
      id: "chicago_defender",
      title: "The Chicago Defender",
      creator: "Robert S. Abbott & Pullman Porters",
      category: "Journalism",
      spritePath: "assets/sprites/printing_press.png",
      description: "A national Black-owned newspaper that published rail schedules, job openings, and family notices\u2014carried into Southern towns by Pullman sleeping-car porters.",
      realWorldConnection: "Shows how independent journalism acts as an information network connecting families across hundreds of miles.",
      requiredBranches: 0,
      inkCost: 1,
      reachBonus: 120,
      perkLabel: "+1 Press Ink capacity each turn",
      perkType: "ink_cap"
    },
    {
      id: "weary_blues",
      title: "The Weary Blues",
      creator: "Langston Hughes",
      category: "Literature",
      spritePath: "assets/sprites/harlem_lit.png",
      description: "Groundbreaking jazz-inflected poetry that celebrated everyday Black voices, resilience, and the rhythms of Lenox Avenue in Harlem.",
      realWorldConnection: "Connects written literature directly to spoken rhythm and community identity.",
      requiredBranches: 1,
      inkCost: 1,
      reachBonus: 160,
      perkLabel: "+25 Cultural Reach bonus every turn",
      perkType: "reach_per_turn"
    },
    {
      id: "harlem_jazz",
      title: "Harlem Stride & Big Band Jazz",
      creator: "Savoy Ballroom & Renaissance Ensembles",
      category: "Music",
      spritePath: "assets/sprites/harlem_jazz.png",
      description: "Musicians migrating from New Orleans and the Delta blended blues, ragtime, and brass improvisation into a sound heard around the world.",
      realWorldConnection: "Illustrates how migration mixes regional traditions to invent new cultural art forms.",
      requiredBranches: 1,
      inkCost: 2,
      reachBonus: 180,
      perkLabel: "+1 Train Car capacity each turn",
      perkType: "train_cap"
    },
    {
      id: "their_eyes",
      title: "Their Eyes Were Watching God",
      creator: "Zora Neale Hurston",
      category: "Literature",
      spritePath: "assets/sprites/harlem_lit.png",
      description: "An acclaimed novel and anthropological celebration of Southern folklore, dialect, and self-determination rooted in Hurston\u2019s fieldwork.",
      realWorldConnection: "Demonstrates why preserving oral history and local dialects matters in historical archives.",
      requiredBranches: 2,
      inkCost: 2,
      reachBonus: 210,
      perkLabel: "+20% City Milestone progress on inked routes",
      perkType: "morale_boost"
    },
    {
      id: "crisis_opportunity",
      title: "The Crisis & Opportunity",
      creator: "Harlem Literary Magazines",
      category: "Journalism",
      spritePath: "assets/sprites/printing_press.png",
      description: "Civic magazines that hosted literary contests, published emerging Black poets and essayists, and documented civil rights milestones.",
      realWorldConnection: "Highlights how community-run publications mentor and launch new generations of creators.",
      requiredBranches: 2,
      inkCost: 1,
      reachBonus: 190,
      perkLabel: "+1 Press Ink capacity each turn",
      perkType: "ink_cap"
    },
    {
      id: "migration_series",
      title: "Great Migration Visual Chronicles",
      creator: "Harlem Studio Storytellers",
      category: "Visual Art",
      spritePath: "assets/sprites/city_hub_north.png",
      description: "Bold narrative panel paintings capturing crowded train stations, northern factories, schoolrooms, and the determination of six million travelers.",
      realWorldConnection: "Shows how visual storytelling helps students and families understand complex history at a glance.",
      requiredBranches: 3,
      inkCost: 2,
      reachBonus: 260,
      perkLabel: "+35 Cultural Reach bonus every turn",
      perkType: "reach_per_turn"
    }
  ];
  var GLOSSARY_TERMS = [
    {
      id: "great_migration",
      term: "Great Migration",
      definition: "The movement of about six million Black Americans from the rural Southern United States to Northern, Midwestern, and Western cities between 1916 and 1970.",
      realWorldContext: "Families moved to escape Jim Crow segregation, seek better-paying jobs, and gain educational and voting opportunities."
    },
    {
      id: "rail_corridor",
      term: "Rail Corridor",
      definition: "A main train route connecting Southern departure towns to specific Northern or Western cities.",
      realWorldContext: "Because rail lines ran straight north or west, people from Mississippi often settled in Chicago, while people from Georgia often moved to Harlem."
    },
    {
      id: "dispatch",
      term: "Printing Press Dispatch",
      definition: "A newspaper edition or bulletin printed and sent along rail lines to share job openings, housing advice, and family news.",
      realWorldContext: "Papers like the Chicago Defender helped families coordinate travel and stay connected across regions."
    },
    {
      id: "mutual_aid",
      term: "Mutual Aid",
      definition: "Neighbors and local community groups\u2014such as churches, fraternal lodges, and aid leagues\u2014pooling money, food, and housing to help newcomers.",
      realWorldContext: "In this game, when you cannot send enough trains or ink to a city, local Mutual-Aid groups step in to cover part of the shortfall!"
    },
    {
      id: "city_branch",
      term: "City Branch",
      definition: "A permanent community hub established in a destination city once enough families and dispatches arrive.",
      realWorldContext: "Established branches expand your network by adding extra Train Cars or Printing Press Ink and unlocking new corridors."
    },
    {
      id: "harlem_renaissance",
      term: "Harlem Renaissance",
      definition: "A 1920s\u20131930s cultural flowering centered in Harlem, New York, featuring extraordinary achievements in poetry, novels, jazz music, visual art, and theater.",
      realWorldContext: "Writers like Langston Hughes and Zora Neale Hurston and pioneering jazz musicians reshaped American culture forever."
    },
    {
      id: "pullman_porters",
      term: "Pullman Porters",
      definition: "Black railroad attendants who worked on luxury sleeper trains and became trusted messengers carrying newspapers, letters, and travel advice.",
      realWorldContext: "They later formed the Brotherhood of Sleeping Car Porters, one of the most influential Black labor unions in U.S. history."
    },
    {
      id: "cultural_reach",
      term: "Cultural Reach",
      definition: "Your archive score measuring how widely families, journalism, literature, and music are connected across the nation.",
      realWorldContext: "Dispatching trains, establishing City Branches, and curating Harlem Renaissance Showcase works all increase Cultural Reach."
    }
  ];
  var EXPLANATIONS = {
    mutual_aid: {
      id: "mutual_aid",
      title: "Mutual-Aid Network Activated!",
      bodyHtml: `
      <p>One of your active destination cities did not receive its full share of Train Cars or Printing Press Ink this turn\u2014creating a temporary <strong>shortfall</strong>.</p>
      <p>Just like in history, local <span class="vocab-term" data-term="mutual_aid">Mutual Aid</span> groups\u2014community churches, lodges, and welcome leagues\u2014stepped in to cover part of the gap with temporary housing, hot meals, and job referrals!</p>
      <p style="font-size:13.5px; color:#3A4A63;"><em>Tip:</em> Mutual Aid keeps communities moving forward, but allocating full Train Cars and Ink reaches City Branches much faster.</p>
    `
    },
    city_branch: {
      id: "city_branch",
      title: "New City Branch Established!",
      bodyHtml: `
      <p>Congratulations! By connecting enough families and dispatches, you established a permanent <span class="vocab-term" data-term="city_branch">City Branch</span>.</p>
      <p>In real life, newcomers turned arrival neighborhoods into thriving cultural and civic centers\u2014which in turn helped relatives and friends make the journey next.</p>
      <p><strong>Network Reward:</strong> Your permanent Train Car or Printing Press Ink capacity has increased, and new <span class="vocab-term" data-term="harlem_renaissance">Harlem Renaissance</span> works or rail corridors may now be unlocked!</p>
    `
    },
    harlem_showcase: {
      id: "harlem_showcase",
      title: "Harlem Renaissance Showcase",
      bodyHtml: `
      <p>Welcome to the <span class="vocab-term" data-term="harlem_renaissance">Harlem Renaissance</span> Studio! As families arrived in Northern and Western cities, writers, journalists, and jazz musicians sparked an unforgettable cultural renaissance.</p>
      <p>Spend spare <strong>Printing Press Ink</strong> here to curate landmark works by Langston Hughes, Zora Neale Hurston, Harlem jazz ensembles, and Black newspapers like the <em>Chicago Defender</em>.</p>
      <p>Every curated work earns a major <span class="vocab-term" data-term="cultural_reach">Cultural Reach</span> bonus and grants a permanent upgrade to your atlas network!</p>
    `
    }
  };
  function getCityById(id) {
    const found = CITIES.find((c) => c.id === id);
    if (!found) {
      throw new Error(`Unknown city id: ${id}`);
    }
    return found;
  }
  function getCorridorById(id) {
    const found = RAIL_CORRIDORS.find((c) => c.id === id);
    if (!found) {
      throw new Error(`Unknown corridor id: ${id}`);
    }
    return found;
  }

  // src/scenes/AtlasScene.ts
  var AtlasScene = class extends import_phaser.default.Scene {
    gsm;
    mapBg;
    compass;
    railGfx;
    pulseGfx;
    cityVisuals = /* @__PURE__ */ new Map();
    trainAnims = [];
    ambientTrains = [];
    sparks = [];
    mapRect = { x: 0, y: 0, w: 1280, h: 720 };
    elapsed = 0;
    boundOnStateChanged;
    boundOnDispatchStarted;
    boundOnResize;
    constructor() {
      super({ key: "AtlasScene" });
    }
    setGameStateManager(gsm) {
      this.gsm = gsm;
    }
    preload() {
      this.load.image("atlas_map", "assets/backgrounds/atlas_map.png");
      this.load.image("compass_rose", "assets/sprites/compass_rose.png");
      this.load.image("steam_train", "assets/sprites/steam_train.png");
      this.load.image("printing_press", "assets/sprites/printing_press.png");
      this.load.image("city_hub_north", "assets/sprites/city_hub_north.png");
      this.load.image("city_hub_south", "assets/sprites/city_hub_south.png");
    }
    create() {
      this.cameras.main.setBackgroundColor("#0B1528");
      this.trainAnims = [];
      this.ambientTrains = [];
      this.sparks = [];
      this.cityVisuals.clear();
      this.mapBg = this.add.image(0, 0, "atlas_map").setOrigin(0.5, 0.5).setDepth(0);
      this.compass = this.add.image(0, 0, "compass_rose").setOrigin(0.5, 0.5).setAlpha(0.86).setDepth(2);
      this.railGfx = this.add.graphics().setDepth(4);
      this.pulseGfx = this.add.graphics().setDepth(5);
      for (const city of CITIES) {
        const container = this.add.container(0, 0).setDepth(10);
        const texKey = city.kind === "origin" ? "city_hub_south" : "city_hub_north";
        const sprite = this.add.image(0, 0, texKey).setOrigin(0.5, 0.5);
        const ringGfx = this.add.graphics();
        const labelBg = this.add.rectangle(0, 32, 118, 22, 726312, 0.9).setStrokeStyle(1, 13938487, 0.9).setOrigin(0.5, 0.5);
        const labelText = this.add.text(0, 32, city.shortName, {
          fontFamily: "AtlasSerif, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#F7F1E3"
        }).setOrigin(0.5, 0.5);
        const statusText = this.add.text(0, -32, "", {
          fontFamily: "AtlasSerif, Georgia, serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#F2C94C",
          backgroundColor: "rgba(11,21,40,0.88)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0.5).setVisible(false);
        const starText = this.add.text(20, -20, "\u2605", {
          fontFamily: "AtlasSerif, Georgia, serif",
          fontSize: "18px",
          color: "#F2C94C",
          stroke: "#0B1528",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setVisible(false);
        const hitZone = this.add.zone(0, 0, 68, 68).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          this.handleCityClick(city.id);
        });
        container.add([ringGfx, sprite, labelBg, labelText, statusText, starText, hitZone]);
        this.cityVisuals.set(city.id, {
          cityId: city.id,
          container,
          sprite,
          labelBg,
          labelText,
          statusText,
          ringGfx,
          starText,
          hitZone
        });
      }
      this.input.on("pointerdown", (pointer) => {
        if (!this.gsm) return;
        const snap = this.gsm.getSnapshot();
        if (snap.screen !== "playing") return;
        let bestId = null;
        let bestDist = 36;
        for (const def of RAIL_CORRIDORS) {
          if (!snap.corridors[def.id]?.unlocked) continue;
          const curve = this.buildCorridorCurve(def);
          for (let i = 0; i <= 16; i++) {
            const pt = curve.getPoint(i / 16);
            const d = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, pt.x, pt.y);
            if (d < bestDist) {
              bestDist = d;
              bestId = def.id;
            }
          }
        }
        if (bestId) {
          this.gsm.selectCorridor(bestId);
        }
      });
      this.layoutMap(this.scale.width, this.scale.height);
      this.spawnAmbientTrains();
      this.refreshVisuals();
      this.boundOnStateChanged = () => this.refreshVisuals();
      this.boundOnDispatchStarted = (report) => this.playDispatchAnimation(report);
      this.boundOnResize = (gameSize) => {
        this.layoutMap(gameSize.width, gameSize.height);
        this.refreshVisuals();
      };
      if (this.gsm) {
        this.gsm.on("stateChanged", this.boundOnStateChanged);
        this.gsm.on("dispatchStarted", this.boundOnDispatchStarted);
      }
      this.scale.on("resize", this.boundOnResize);
      this.events.once("shutdown", () => {
        if (this.gsm && this.boundOnStateChanged) {
          this.gsm.off("stateChanged", this.boundOnStateChanged);
        }
        if (this.gsm && this.boundOnDispatchStarted) {
          this.gsm.off("dispatchStarted", this.boundOnDispatchStarted);
        }
        if (this.boundOnResize) {
          this.scale.off("resize", this.boundOnResize);
        }
      });
    }
    handleCityClick(cityId) {
      if (!this.gsm) return;
      const snap = this.gsm.getSnapshot();
      if (snap.screen !== "playing") return;
      const destMatch = RAIL_CORRIDORS.find(
        (c) => c.toCityId === cityId && snap.corridors[c.id]?.unlocked
      );
      if (destMatch) {
        this.gsm.selectCorridor(destMatch.id);
        return;
      }
      const originMatch = RAIL_CORRIDORS.find(
        (c) => c.fromCityId === cityId && snap.corridors[c.id]?.unlocked
      );
      if (originMatch) {
        this.gsm.selectCorridor(originMatch.id);
      }
    }
    mapToScreen(u, v) {
      return {
        x: this.mapRect.x + u * this.mapRect.w,
        y: this.mapRect.y + v * this.mapRect.h
      };
    }
    buildCorridorCurve(def) {
      const from = getCityById(def.fromCityId);
      const to = getCityById(def.toCityId);
      const p0 = this.mapToScreen(from.u, from.v);
      const p2 = this.mapToScreen(to.u, to.v);
      const midU = (from.u + to.u) * 0.5 + def.curveOffsetU;
      const midV = (from.v + to.v) * 0.5 + def.curveOffsetV;
      const p1 = this.mapToScreen(midU, midV);
      return new import_phaser.default.Curves.QuadraticBezier(
        new import_phaser.default.Math.Vector2(p0.x, p0.y),
        new import_phaser.default.Math.Vector2(p1.x, p1.y),
        new import_phaser.default.Math.Vector2(p2.x, p2.y)
      );
    }
    layoutMap(viewW, viewH) {
      const texW = 2048;
      const texH = 1024;
      const aspect = texW / texH;
      const isPortrait = viewH > viewW;
      const isShortLandscape = viewH < 450;
      const topPad = isShortLandscape ? 42 : isPortrait ? 100 : 62;
      const bottomPad = isShortLandscape ? 115 : isPortrait ? 215 : 155;
      const availH = Math.max(180, viewH - topPad - bottomPad);
      const availW = Math.max(280, viewW - 16);
      let w;
      let h;
      if (isPortrait) {
        w = Math.max(availW * 1.32, availH * aspect * 0.9, viewH * aspect * 0.72);
        h = w / aspect;
      } else {
        const coverScale = Math.max(viewW / texW, viewH / texH);
        const fitScale = Math.min(availW * 1.15 / texW, availH * 1.32 / texH);
        const scale = Math.max(fitScale, coverScale * 1.02);
        w = texW * scale;
        h = texH * scale;
      }
      const playCenterX = viewW * 0.5;
      const playCenterY = topPad + availH * 0.52;
      const mapCenterX = playCenterX + (0.5 - 0.52) * w;
      const mapCenterY = import_phaser.default.Math.Clamp(
        playCenterY + (0.5 - 0.54) * h,
        viewH - h * 0.5,
        h * 0.5
      );
      this.mapRect = {
        x: mapCenterX - w * 0.5,
        y: mapCenterY - h * 0.5,
        w,
        h
      };
      this.mapBg.setPosition(mapCenterX, mapCenterY).setDisplaySize(w, h);
      const compPos = this.mapToScreen(0.11, 0.78);
      const compSize = import_phaser.default.Math.Clamp(Math.min(viewW, viewH) * 0.13, 52, 96);
      this.compass.setPosition(
        import_phaser.default.Math.Clamp(compPos.x, 42, viewW - 42),
        import_phaser.default.Math.Clamp(compPos.y, topPad + 36, viewH - bottomPad - 36)
      ).setDisplaySize(compSize, compSize);
      const hubSize = import_phaser.default.Math.Clamp(Math.min(viewW, viewH) * 0.072, 34, 52);
      for (const city of CITIES) {
        const vis = this.cityVisuals.get(city.id);
        if (!vis) continue;
        const pos = this.mapToScreen(city.u, city.v);
        vis.container.setPosition(pos.x, pos.y);
        vis.sprite.setDisplaySize(hubSize, hubSize);
        let labelOffsetX = 0;
        let labelOffsetY = hubSize * 0.74;
        if (city.id === "chicago") {
          labelOffsetX = -(hubSize * 0.55 + 36);
          labelOffsetY = 2;
        } else if (city.id === "detroit") {
          labelOffsetX = hubSize * 0.55 + 34;
          labelOffsetY = -6;
        } else if (city.id === "mississippi_delta") {
          labelOffsetX = -(hubSize * 0.55 + 56);
          labelOffsetY = 0;
        } else if (city.id === "new_orleans") {
          labelOffsetX = 0;
          labelOffsetY = hubSize * 0.76;
        } else if (city.id === "atlanta") {
          labelOffsetX = hubSize * 0.55 + 34;
          labelOffsetY = 6;
        }
        vis.labelText.setPosition(labelOffsetX, labelOffsetY);
        const labelW = Math.max(70, vis.labelText.width + 14);
        vis.labelBg.setPosition(labelOffsetX, labelOffsetY).setSize(labelW, 20);
        vis.statusText.setPosition(0, -hubSize * 0.8);
        vis.starText.setPosition(hubSize * 0.42, -hubSize * 0.42);
      }
      for (let i = 0; i < this.ambientTrains.length; i++) {
        const def = RAIL_CORRIDORS[i % RAIL_CORRIDORS.length];
        this.ambientTrains[i].curve = this.buildCorridorCurve(def);
      }
    }
    spawnAmbientTrains() {
      for (const t of this.ambientTrains) {
        t.sprite.destroy();
      }
      this.ambientTrains = [];
      for (let i = 0; i < 2; i++) {
        const def = RAIL_CORRIDORS[i];
        const curve = this.buildCorridorCurve(def);
        const sp = this.add.image(0, 0, "steam_train").setOrigin(0.5, 0.5).setDisplaySize(54, 14).setDepth(8).setAlpha(0.88);
        this.ambientTrains.push({
          sprite: sp,
          curve,
          t: i * 0.5,
          speed: 0.14 + i * 0.03,
          looping: true,
          sparkTimer: 0
        });
      }
    }
    refreshVisuals() {
      if (!this.gsm || !this.railGfx) return;
      const snap = this.gsm.getSnapshot();
      const showAmbient = snap.screen === "title";
      for (const t of this.ambientTrains) {
        t.sprite.setVisible(showAmbient);
      }
      this.railGfx.clear();
      for (const def of RAIL_CORRIDORS) {
        const cp = snap.corridors[def.id];
        const curve = this.buildCorridorCurve(def);
        const isSelected = snap.selectedCorridorId === def.id;
        const hasAlloc = cp.allocatedTrains > 0 || cp.allocatedInk > 0;
        if (!cp.unlocked) {
          this.railGfx.lineStyle(2, 13938487, 0.22);
          const pts2 = curve.getPoints(24);
          for (let i = 0; i < pts2.length - 1; i += 2) {
            this.railGfx.lineBetween(pts2[i].x, pts2[i].y, pts2[i + 1].x, pts2[i + 1].y);
          }
          continue;
        }
        if (isSelected || hasAlloc || cp.branchEstablished) {
          const glowColor = cp.branchEstablished ? 5231045 : isSelected ? 15911244 : 13938487;
          this.railGfx.lineStyle(isSelected ? 10 : 7, glowColor, isSelected ? 0.34 : 0.22);
          curve.draw(this.railGfx, 32);
        }
        const lineColor = cp.branchEstablished ? 5231045 : isSelected ? 15911244 : hasAlloc ? 15911244 : 13938487;
        this.railGfx.lineStyle(isSelected ? 4 : 3, lineColor, isSelected ? 1 : 0.85);
        curve.draw(this.railGfx, 32);
        const pts = curve.getPoints(18);
        this.railGfx.lineStyle(1.5, 726312, 0.55);
        for (let i = 1; i < pts.length - 1; i++) {
          const tan = curve.getTangent(i / 18);
          const nx = -tan.y * 4;
          const ny = tan.x * 4;
          this.railGfx.lineBetween(
            pts[i].x - nx,
            pts[i].y - ny,
            pts[i].x + nx,
            pts[i].y + ny
          );
        }
      }
      for (const city of CITIES) {
        const vis = this.cityVisuals.get(city.id);
        if (!vis) continue;
        vis.ringGfx.clear();
        if (city.kind === "origin") {
          vis.sprite.setAlpha(0.95);
          vis.statusText.setVisible(false);
          vis.starText.setVisible(false);
          continue;
        }
        const corridorDef = RAIL_CORRIDORS.find((c) => c.toCityId === city.id);
        if (!corridorDef) continue;
        const cp = snap.corridors[corridorDef.id];
        const goal = city.milestoneGoal ?? 100;
        const ratio = import_phaser.default.Math.Clamp(cp.progress / goal, 0, 1);
        const r = vis.sprite.displayWidth * 0.58;
        if (!cp.unlocked) {
          vis.sprite.setAlpha(0.42);
          vis.labelText.setColor("#8C9BB2");
          vis.statusText.setText("Locked").setColor("#B7C5DB").setVisible(true);
          vis.starText.setVisible(false);
        } else {
          vis.sprite.setAlpha(1);
          vis.labelText.setColor("#F7F1E3");
          vis.ringGfx.lineStyle(4, 726312, 0.85);
          vis.ringGfx.strokeCircle(0, 0, r);
          if (ratio > 0) {
            vis.ringGfx.lineStyle(4, cp.branchEstablished ? 5231045 : 15911244, 1);
            vis.ringGfx.beginPath();
            vis.ringGfx.arc(
              0,
              0,
              r,
              -Math.PI / 2,
              -Math.PI / 2 + Math.PI * 2 * ratio,
              false
            );
            vis.ringGfx.strokePath();
          }
          vis.starText.setVisible(cp.branchEstablished);
          if (cp.branchEstablished) {
            vis.statusText.setText("Branch Active").setColor("#4FD1C5").setVisible(true);
          } else if (cp.allocatedTrains > 0 || cp.allocatedInk > 0) {
            vis.statusText.setText(`\u{1F682}${cp.allocatedTrains} \u{1F58B}${cp.allocatedInk}`).setColor("#F2C94C").setVisible(true);
          } else if (snap.screen === "playing") {
            vis.statusText.setText(`${Math.round(ratio * 100)}%`).setColor("#F7F1E3").setVisible(true);
          } else {
            vis.statusText.setVisible(false);
          }
        }
      }
    }
    playDispatchAnimation(report) {
      for (const outcome of report.outcomes) {
        const def = RAIL_CORRIDORS.find((c) => c.id === outcome.corridorId);
        if (!def) continue;
        const curve = this.buildCorridorCurve(def);
        if (outcome.trainsSent > 0 || outcome.inkSent > 0) {
          const sp = this.add.image(0, 0, outcome.trainsSent > 0 ? "steam_train" : "printing_press").setOrigin(0.5, 0.5).setDepth(14);
          if (outcome.trainsSent > 0) {
            sp.setDisplaySize(58, 15);
          } else {
            sp.setDisplaySize(28, 28);
          }
          this.trainAnims.push({
            sprite: sp,
            curve,
            t: 0,
            speed: 0.85,
            looping: false,
            sparkTimer: 0
          });
        }
        const destCity = getCityById(def.toCityId);
        const destPos = this.mapToScreen(destCity.u, destCity.v);
        if (outcome.branchJustEstablished) {
          this.spawnFloatingText(destPos.x, destPos.y - 42, "\u2605 Branch Established!", "#4FD1C5");
        } else if (outcome.mutualAidHelped) {
          this.spawnFloatingText(
            destPos.x,
            destPos.y - 40,
            `Mutual Aid +${outcome.mutualAidBonus}`,
            "#F2C94C"
          );
        } else if (outcome.progressAdded > 0) {
          this.spawnFloatingText(
            destPos.x,
            destPos.y - 36,
            `+${outcome.progressAdded} Progress`,
            "#F7F1E3"
          );
        }
      }
    }
    spawnFloatingText(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: "AtlasSerif, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        backgroundColor: "rgba(11,21,40,0.92)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: 0,
        duration: 1500,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    spawnSpark(x, y, color = 15911244) {
      if (this.sparks.length > 48) return;
      const gfx = this.add.circle(x, y, import_phaser.default.Math.FloatBetween(1.8, 3.4), color, 0.9).setDepth(7);
      this.sparks.push({
        gfx,
        vx: import_phaser.default.Math.FloatBetween(-14, 14),
        vy: import_phaser.default.Math.FloatBetween(-18, -4),
        life: 0.45,
        maxLife: 0.45
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      if (this.gsm) {
        this.gsm.step(dt);
      }
      if (this.compass) {
        this.compass.setRotation(Math.sin(this.elapsed * 0.4) * 0.08);
      }
      this.pulseGfx.clear();
      if (this.gsm) {
        const snap = this.gsm.getSnapshot();
        if (snap.screen === "playing") {
          let targetCityId = null;
          if (snap.tutorialStep === "select_corridor") {
            targetCityId = "chicago";
          } else if (snap.selectedCorridorId) {
            const def = RAIL_CORRIDORS.find((c) => c.id === snap.selectedCorridorId);
            targetCityId = def ? def.toCityId : null;
          }
          if (targetCityId) {
            const vis = this.cityVisuals.get(targetCityId);
            if (vis) {
              const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 5.2);
              const radius = vis.sprite.displayWidth * (0.64 + pulse * 0.22);
              this.pulseGfx.lineStyle(3, 15911244, 0.85 - pulse * 0.45);
              this.pulseGfx.strokeCircle(vis.container.x, vis.container.y, radius);
            }
          }
        }
      }
      for (const anim of this.ambientTrains) {
        if (!anim.sprite.visible) continue;
        this.stepTrainAnim(anim, dt);
      }
      for (let i = this.trainAnims.length - 1; i >= 0; i--) {
        const anim = this.trainAnims[i];
        const done = this.stepTrainAnim(anim, dt);
        if (done) {
          anim.sprite.destroy();
          this.trainAnims.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          s.gfx.destroy();
          this.sparks.splice(i, 1);
          continue;
        }
        s.gfx.x += s.vx * dt;
        s.gfx.y += s.vy * dt;
        s.gfx.setAlpha(s.life / s.maxLife);
      }
    }
    stepTrainAnim(anim, dt) {
      anim.t += anim.speed * dt;
      if (anim.t >= 1) {
        if (anim.looping) {
          anim.t = anim.t % 1;
        } else {
          return true;
        }
      }
      const pt = anim.curve.getPoint(anim.t);
      const tan = anim.curve.getTangent(anim.t);
      anim.sprite.setPosition(pt.x, pt.y);
      if (anim.sprite.texture.key === "steam_train") {
        const angle = Math.atan2(tan.y, tan.x);
        if (tan.x < 0) {
          anim.sprite.setFlipX(true);
          anim.sprite.setRotation(angle - Math.PI);
        } else {
          anim.sprite.setFlipX(false);
          anim.sprite.setRotation(angle);
        }
      }
      anim.sparkTimer += dt;
      if (anim.sparkTimer > 0.08) {
        anim.sparkTimer = 0;
        this.spawnSpark(pt.x, pt.y, 15911244);
      }
      return false;
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/state/gameState.ts
  var GameStateManager = class extends eventemitter3_default {
    screen = "title";
    turn = 1;
    year = 1916;
    score = 0;
    trainCarsMax = 4;
    inkMax = 3;
    selectedCorridorId = null;
    tutorialStep = "select_corridor";
    dispatching = false;
    victoryAcknowledged = false;
    paused = false;
    curatedWorks = /* @__PURE__ */ new Set();
    seenExplanations = /* @__PURE__ */ new Set();
    explanationQueue = [];
    corridors = {};
    pendingDispatchTimer = 0;
    pendingReport = null;
    constructor() {
      super();
      this.initCorridors();
    }
    initCorridors() {
      this.corridors = {};
      for (const c of RAIL_CORRIDORS) {
        this.corridors[c.id] = {
          corridorId: c.id,
          unlocked: c.unlockBranchesRequired === 0,
          progress: 0,
          branchEstablished: false,
          allocatedTrains: 0,
          allocatedInk: 0,
          lastShortfallMutualAid: false
        };
      }
    }
    startNewGame(skipTitle = true) {
      this.screen = skipTitle ? "playing" : "title";
      this.turn = 1;
      this.year = 1916;
      this.score = 0;
      this.trainCarsMax = 4;
      this.inkMax = 3;
      this.selectedCorridorId = null;
      this.tutorialStep = "select_corridor";
      this.dispatching = false;
      this.victoryAcknowledged = false;
      this.paused = false;
      this.curatedWorks.clear();
      this.seenExplanations.clear();
      this.explanationQueue = [];
      this.pendingDispatchTimer = 0;
      this.pendingReport = null;
      this.initCorridors();
      this.emitState();
    }
    setPaused(p) {
      this.paused = p;
    }
    isPaused() {
      return this.paused;
    }
    getAllocatedTrainsTotal() {
      return Object.values(this.corridors).reduce((s, c) => s + c.allocatedTrains, 0);
    }
    getAllocatedInkTotal() {
      return Object.values(this.corridors).reduce((s, c) => s + c.allocatedInk, 0);
    }
    getTrainCarsAvailable() {
      return Math.max(0, this.trainCarsMax - this.getAllocatedTrainsTotal());
    }
    getInkAvailable() {
      return Math.max(0, this.inkMax - this.getAllocatedInkTotal());
    }
    getBranchesEstablishedCount() {
      return Object.values(this.corridors).filter((c) => c.branchEstablished).length;
    }
    getCuratableWorksCount() {
      const branches = this.getBranchesEstablishedCount();
      const inkAvail = this.getInkAvailable();
      return SHOWCASE_WORKS.filter(
        (w) => !this.curatedWorks.has(w.id) && branches >= w.requiredBranches && inkAvail >= w.inkCost
      ).length;
    }
    hasMoraleBoostPerk() {
      return SHOWCASE_WORKS.some(
        (w) => this.curatedWorks.has(w.id) && w.perkType === "morale_boost"
      );
    }
    getPassiveReachPerTurn() {
      let bonus = 0;
      for (const w of SHOWCASE_WORKS) {
        if (this.curatedWorks.has(w.id) && w.perkType === "reach_per_turn") {
          bonus += w.id === "migration_series" ? 35 : 25;
        }
      }
      return bonus;
    }
    getSnapshot() {
      const corridorsCopy = {};
      for (const [k, v] of Object.entries(this.corridors)) {
        corridorsCopy[k] = { ...v };
      }
      const branches = this.getBranchesEstablishedCount();
      return {
        screen: this.screen,
        turn: this.turn,
        year: this.year,
        score: this.score,
        lives: Math.max(1, this.trainCarsMax),
        trainCarsMax: this.trainCarsMax,
        inkMax: this.inkMax,
        trainCarsAvailable: this.getTrainCarsAvailable(),
        inkAvailable: this.getInkAvailable(),
        branchesEstablished: branches,
        totalBranches: RAIL_CORRIDORS.length,
        curatedWorks: Array.from(this.curatedWorks),
        selectedCorridorId: this.selectedCorridorId,
        tutorialStep: this.tutorialStep,
        dispatching: this.dispatching,
        corridors: corridorsCopy,
        player: {
          role: "Cultural-History Archivist",
          reach: this.score,
          branches
        }
      };
    }
    emitState() {
      this.emit("stateChanged", this.getSnapshot());
    }
    selectCorridor(corridorId) {
      const cp = this.corridors[corridorId];
      if (!cp || !cp.unlocked) return false;
      this.selectedCorridorId = corridorId;
      if (this.tutorialStep === "select_corridor") {
        this.tutorialStep = "allocate_resources";
      }
      this.emitState();
      return true;
    }
    skipTutorial() {
      this.tutorialStep = "done";
      if (!this.selectedCorridorId) {
        this.selectedCorridorId = RAIL_CORRIDORS[0].id;
      }
      this.emitState();
    }
    adjustTrainAllocation(corridorId, delta) {
      if (this.dispatching) return false;
      const cp = this.corridors[corridorId];
      if (!cp || !cp.unlocked) return false;
      if (delta > 0 && this.getTrainCarsAvailable() < delta) return false;
      if (delta < 0 && cp.allocatedTrains + delta < 0) return false;
      cp.allocatedTrains += delta;
      this.checkTutorialAllocationAdvance();
      this.emitState();
      return true;
    }
    adjustInkAllocation(corridorId, delta) {
      if (this.dispatching) return false;
      const cp = this.corridors[corridorId];
      if (!cp || !cp.unlocked) return false;
      if (delta > 0 && this.getInkAvailable() < delta) return false;
      if (delta < 0 && cp.allocatedInk + delta < 0) return false;
      cp.allocatedInk += delta;
      this.checkTutorialAllocationAdvance();
      this.emitState();
      return true;
    }
    checkTutorialAllocationAdvance() {
      if (this.tutorialStep === "allocate_resources" && this.getAllocatedTrainsTotal() >= 1 && this.getAllocatedInkTotal() >= 1) {
        this.tutorialStep = "dispatch_turn";
      }
    }
    triggerShowcaseExplanationIfFirst() {
      this.queueExplanation("harlem_showcase");
      this.flushNextExplanation();
    }
    curateWork(workId) {
      if (this.dispatching) return false;
      const work = SHOWCASE_WORKS.find((w) => w.id === workId);
      if (!work || this.curatedWorks.has(workId)) return false;
      if (this.getBranchesEstablishedCount() < work.requiredBranches) return false;
      if (this.getInkAvailable() < work.inkCost) return false;
      this.curatedWorks.add(work.id);
      this.score += work.reachBonus;
      if (work.perkType === "ink_cap") {
        this.inkMax += 1;
      } else if (work.perkType === "train_cap") {
        this.trainCarsMax += 1;
      }
      this.emit("workCurated", work);
      this.emitState();
      return true;
    }
    dispatchTurn() {
      if (this.screen !== "playing" || this.dispatching) return null;
      const outcomes = [];
      let totalReachEarned = this.getPassiveReachPerTurn();
      const newlyUnlockedCorridors = [];
      let triggeredMutualAid = false;
      let triggeredNewBranch = false;
      const moraleMultiplier = this.hasMoraleBoostPerk() ? 1.2 : 1;
      for (const def of RAIL_CORRIDORS) {
        const cp = this.corridors[def.id];
        if (!cp.unlocked) continue;
        const destCity = getCityById(def.toCityId);
        const goal = destCity.milestoneGoal ?? 100;
        const reqTrains = destCity.baseTrainDemand ?? 2;
        const reqInk = destCity.baseInkDemand ?? 1;
        const trainsSent = cp.allocatedTrains;
        const inkSent = cp.allocatedInk;
        let progressAdded = 0;
        let mutualAidHelped = false;
        let mutualAidBonus = 0;
        let branchJustEstablished = false;
        let reachEarned = 0;
        if (!cp.branchEstablished) {
          const trainContrib = trainsSent * 18;
          const inkContrib = inkSent * 14;
          const synergyBonus = trainsSent > 0 && inkSent > 0 ? 10 : 0;
          let rawGain = trainContrib + inkContrib + synergyBonus;
          if (inkSent > 0) {
            rawGain = Math.round(rawGain * moraleMultiplier);
          }
          const trainShortfall = Math.max(0, reqTrains - trainsSent);
          const inkShortfall = Math.max(0, reqInk - inkSent);
          if (trainShortfall > 0 || inkShortfall > 0) {
            mutualAidHelped = true;
            mutualAidBonus = Math.max(8, Math.round(trainShortfall * 7 + inkShortfall * 5));
            triggeredMutualAid = true;
          }
          cp.lastShortfallMutualAid = mutualAidHelped;
          progressAdded = rawGain + mutualAidBonus;
          cp.progress = Math.min(goal, cp.progress + progressAdded);
          reachEarned = Math.round(progressAdded * 2.2) + trainsSent * 10 + inkSent * 12;
          if (cp.progress >= goal) {
            cp.branchEstablished = true;
            branchJustEstablished = true;
            triggeredNewBranch = true;
            reachEarned += 150;
            if (destCity.branchRewardType === "train") {
              this.trainCarsMax += 1;
            } else if (destCity.branchRewardType === "ink") {
              this.inkMax += 1;
            } else if (destCity.branchRewardType === "both") {
              this.trainCarsMax += 1;
              this.inkMax += 1;
            }
          }
        } else {
          cp.lastShortfallMutualAid = false;
          if (trainsSent > 0 || inkSent > 0) {
            reachEarned = trainsSent * 25 + inkSent * 30;
          } else {
            reachEarned = 20;
          }
        }
        totalReachEarned += reachEarned;
        outcomes.push({
          corridorId: def.id,
          cityName: destCity.name,
          trainsSent,
          inkSent,
          progressAdded,
          mutualAidHelped,
          mutualAidBonus,
          branchJustEstablished,
          reachEarned
        });
        cp.allocatedTrains = 0;
        cp.allocatedInk = 0;
      }
      this.score += totalReachEarned;
      this.turn += 1;
      this.year = Math.min(1970, 1916 + (this.turn - 1) * 4);
      if (this.tutorialStep === "dispatch_turn") {
        this.tutorialStep = "done";
      }
      const branchesCount = this.getBranchesEstablishedCount();
      for (const def of RAIL_CORRIDORS) {
        const cp = this.corridors[def.id];
        if (!cp.unlocked) {
          const meetsBranches = branchesCount >= def.unlockBranchesRequired;
          const meetsFallback = def.unlockTurnFallback !== void 0 && this.turn >= def.unlockTurnFallback;
          if (meetsBranches || meetsFallback) {
            cp.unlocked = true;
            newlyUnlockedCorridors.push(def.id);
          }
        }
      }
      const victoryReached = branchesCount >= RAIL_CORRIDORS.length && !this.victoryAcknowledged;
      if (triggeredNewBranch) {
        this.queueExplanation("city_branch");
      }
      if (triggeredMutualAid) {
        this.queueExplanation("mutual_aid");
      }
      if (branchesCount >= 1 && this.curatedWorks.size === 0) {
        this.queueExplanation("harlem_showcase");
      }
      const report = {
        turn: this.turn - 1,
        year: this.year,
        outcomes,
        totalReachEarned,
        newlyUnlockedCorridors,
        victoryReached
      };
      this.dispatching = true;
      this.pendingReport = report;
      this.pendingDispatchTimer = 1.35;
      this.emit("dispatchStarted", report);
      this.emitState();
      return report;
    }
    step(dtSeconds) {
      if (this.paused || !this.dispatching) return;
      this.pendingDispatchTimer -= dtSeconds;
      if (this.pendingDispatchTimer <= 0) {
        this.finishDispatch();
      }
    }
    finishDispatch() {
      if (!this.dispatching || !this.pendingReport) return;
      const report = this.pendingReport;
      this.dispatching = false;
      this.pendingReport = null;
      this.pendingDispatchTimer = 0;
      this.emit("dispatchFinished", report);
      if (report.victoryReached) {
        this.victoryAcknowledged = true;
        this.screen = "gameover";
        this.emitState();
        this.emit("victory", this.getSnapshot());
        return;
      }
      this.emitState();
      this.flushNextExplanation();
    }
    continueExploringAfterVictory() {
      this.screen = "playing";
      this.emitState();
    }
    queueExplanation(id) {
      if (this.seenExplanations.has(id)) return;
      if (!this.explanationQueue.includes(id)) {
        this.explanationQueue.push(id);
      }
    }
    flushNextExplanation() {
      if (this.explanationQueue.length === 0) return;
      const next = this.explanationQueue.shift();
      this.seenExplanations.add(next);
      this.emit("explanationTriggered", next);
    }
    getCorridorMeta(corridorId) {
      const def = getCorridorById(corridorId);
      const from = getCityById(def.fromCityId);
      const to = getCityById(def.toCityId);
      const state = this.corridors[corridorId];
      return { def, from, to, state };
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    gsm;
    sound;
    toastTimer = null;
    // DOM elements
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    btnStart = document.getElementById("btn-start-game");
    hudYear = document.getElementById("hud-year");
    hudTrains = document.getElementById("hud-trains");
    hudInk = document.getElementById("hud-ink");
    hudBranches = document.getElementById("hud-branches");
    hudReach = document.getElementById("hud-reach");
    btnShowcase = document.getElementById("btn-showcase");
    showcaseBadge = document.getElementById("showcase-badge");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepTag = document.getElementById("tutorial-step-tag");
    tutorialText = document.getElementById("tutorial-text");
    btnSkipTutorial = document.getElementById("btn-skip-tutorial");
    turnToast = document.getElementById("turn-toast");
    corridorPills = document.getElementById("corridor-pills");
    panelName = document.getElementById("panel-corridor-name");
    panelRoute = document.getElementById("panel-corridor-route");
    panelProgressLabel = document.getElementById("panel-progress-label");
    panelProgressFill = document.getElementById("panel-progress-fill");
    panelDemandNote = document.getElementById("panel-demand-note");
    btnTrainMinus = document.getElementById("btn-train-minus");
    btnTrainPlus = document.getElementById("btn-train-plus");
    valTrainAlloc = document.getElementById("val-train-alloc");
    btnInkMinus = document.getElementById("btn-ink-minus");
    btnInkPlus = document.getElementById("btn-ink-plus");
    valInkAlloc = document.getElementById("val-ink-alloc");
    btnDispatch = document.getElementById("btn-dispatch-turn");
    // Modals
    modalShowcase = document.getElementById("modal-showcase");
    showcaseBody = document.getElementById("showcase-body");
    btnCloseShowcase = document.getElementById("btn-close-showcase");
    modalGlossary = document.getElementById("modal-glossary");
    glossaryBody = document.getElementById("glossary-body");
    btnCloseGlossary = document.getElementById("btn-close-glossary");
    modalExplain = document.getElementById("modal-explain");
    explainTitle = document.getElementById("explain-title");
    explainBody = document.getElementById("explain-body");
    btnCloseExplain = document.getElementById("btn-close-explain");
    modalVictory = document.getElementById("modal-victory");
    victoryBody = document.getElementById("victory-body");
    btnKeepExploring = document.getElementById("btn-keep-exploring");
    btnPlayAgain = document.getElementById("btn-play-again");
    vocabPopover = document.getElementById("vocab-popover");
    vocabPopTitle = document.getElementById("vocab-pop-title");
    vocabPopDef = document.getElementById("vocab-pop-def");
    vocabPopReal = document.getElementById("vocab-pop-real");
    vocabPopClose = document.getElementById("vocab-pop-close");
    constructor(gsm, sound) {
      this.gsm = gsm;
      this.sound = sound;
      this.bindControls();
      this.renderGlossaryList();
      this.updateMuteLabel();
      this.gsm.on("stateChanged", (snap) => this.render(snap));
      this.gsm.on("dispatchStarted", (report) => this.onDispatchStarted(report));
      this.gsm.on("dispatchFinished", (report) => this.onDispatchFinished(report));
      this.gsm.on("explanationTriggered", (id) => this.openExplanationModal(id));
      this.gsm.on("workCurated", () => {
        this.sound.playShowcase();
        this.renderShowcaseGrid();
      });
      this.gsm.on("victory", (snap) => this.openVictoryModal(snap));
      this.render(this.gsm.getSnapshot());
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => {
        void this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.gsm.startNewGame(true);
      });
      this.btnSkipTutorial.addEventListener("click", () => {
        this.sound.playClick();
        this.gsm.skipTutorial();
      });
      this.btnTrainMinus.addEventListener("click", () => {
        const id = this.gsm.getSnapshot().selectedCorridorId;
        if (id && this.gsm.adjustTrainAllocation(id, -1)) {
          this.sound.playClick();
        }
      });
      this.btnTrainPlus.addEventListener("click", () => {
        const id = this.gsm.getSnapshot().selectedCorridorId;
        if (id && this.gsm.adjustTrainAllocation(id, 1)) {
          this.sound.playClick();
        }
      });
      this.btnInkMinus.addEventListener("click", () => {
        const id = this.gsm.getSnapshot().selectedCorridorId;
        if (id && this.gsm.adjustInkAllocation(id, -1)) {
          this.sound.playClick();
        }
      });
      this.btnInkPlus.addEventListener("click", () => {
        const id = this.gsm.getSnapshot().selectedCorridorId;
        if (id && this.gsm.adjustInkAllocation(id, 1)) {
          this.sound.playPress();
        }
      });
      this.btnDispatch.addEventListener("click", () => {
        void this.sound.unlockAndStartBgm();
        this.gsm.dispatchTurn();
      });
      this.btnShowcase.addEventListener("click", () => {
        this.sound.playClick();
        this.renderShowcaseGrid();
        this.modalShowcase.classList.remove("hidden");
        this.gsm.triggerShowcaseExplanationIfFirst();
      });
      this.btnCloseShowcase.addEventListener("click", () => {
        this.sound.playClick();
        this.modalShowcase.classList.add("hidden");
      });
      this.btnGlossary.addEventListener("click", () => {
        this.sound.playClick();
        this.modalGlossary.classList.remove("hidden");
      });
      this.btnCloseGlossary.addEventListener("click", () => {
        this.sound.playClick();
        this.modalGlossary.classList.add("hidden");
      });
      this.btnCloseExplain.addEventListener("click", () => {
        this.sound.playClick();
        this.modalExplain.classList.add("hidden");
        this.gsm.flushNextExplanation();
      });
      this.btnKeepExploring.addEventListener("click", () => {
        this.sound.playClick();
        this.modalVictory.classList.add("hidden");
        this.gsm.continueExploringAfterVictory();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.sound.playClick();
        this.modalVictory.classList.add("hidden");
        this.gsm.startNewGame(true);
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteLabel();
      });
      this.vocabPopClose.addEventListener("click", () => {
        this.vocabPopover.classList.add("hidden");
      });
      document.addEventListener("click", (ev) => {
        const target = ev.target;
        if (!target) return;
        const vocabEl = target.closest(".vocab-term");
        if (vocabEl) {
          ev.stopPropagation();
          const termId = vocabEl.dataset.term;
          if (termId) {
            this.showVocabPopover(termId, vocabEl);
          }
          return;
        }
        if (!target.closest("#vocab-popover")) {
          this.vocabPopover.classList.add("hidden");
        }
      });
      window.addEventListener("keydown", (ev) => {
        const snap = this.gsm.getSnapshot();
        if (snap.screen !== "playing") return;
        const anyModalOpen = !this.modalShowcase.classList.contains("hidden") || !this.modalGlossary.classList.contains("hidden") || !this.modalExplain.classList.contains("hidden") || !this.modalVictory.classList.contains("hidden");
        if (anyModalOpen) {
          if (ev.key === "Escape") {
            this.modalShowcase.classList.add("hidden");
            this.modalGlossary.classList.add("hidden");
            this.modalExplain.classList.add("hidden");
            this.vocabPopover.classList.add("hidden");
          }
          return;
        }
        if (ev.key === "1" || ev.key === "2" || ev.key === "3" || ev.key === "4") {
          const idx = Number(ev.key) - 1;
          const def = RAIL_CORRIDORS[idx];
          if (def) this.gsm.selectCorridor(def.id);
        }
      });
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.sound.isMuted() ? "Sound: Off" : "Sound: On";
    }
    render(snap) {
      if (snap.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.uiRoot.classList.add("hidden");
        return;
      }
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.hudYear.textContent = `${snap.year} \xB7 T${snap.turn}`;
      this.hudTrains.textContent = `${snap.trainCarsAvailable} / ${snap.trainCarsMax}`;
      this.hudInk.textContent = `${snap.inkAvailable} / ${snap.inkMax}`;
      this.hudBranches.textContent = `${snap.branchesEstablished} / ${snap.totalBranches}`;
      this.hudReach.textContent = `${snap.score}`;
      const curatableCount = this.gsm.getCuratableWorksCount();
      if (curatableCount > 0) {
        this.showcaseBadge.textContent = String(curatableCount);
        this.showcaseBadge.classList.remove("hidden");
      } else {
        this.showcaseBadge.classList.add("hidden");
      }
      this.renderTutorial(snap);
      this.renderCorridorPills(snap);
      this.renderDispatchPanel(snap);
      if (!this.modalShowcase.classList.contains("hidden")) {
        this.renderShowcaseGrid();
      }
    }
    renderTutorial(snap) {
      if (snap.tutorialStep === "done") {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      if (snap.tutorialStep === "select_corridor") {
        this.tutorialStepTag.textContent = "Interactive Guide \xB7 Step 1 of 3";
        this.tutorialText.innerHTML = 'Tap <strong>Chicago</strong> on the map (or the <strong>Illinois Central</strong> tab below) to open your first <span class="vocab-term" data-term="rail_corridor">Rail Corridor</span>.';
      } else if (snap.tutorialStep === "allocate_resources") {
        this.tutorialStepTag.textContent = "Interactive Guide \xB7 Step 2 of 3";
        this.tutorialText.innerHTML = 'Use the <strong>+</strong> buttons below to assign at least <strong>1 Train Car</strong> and <strong>1 Printing Press Ink</strong> for <span class="vocab-term" data-term="dispatch">Newspaper Dispatches</span>.';
      } else if (snap.tutorialStep === "dispatch_turn") {
        this.tutorialStepTag.textContent = "Interactive Guide \xB7 Step 3 of 3";
        this.tutorialText.innerHTML = 'Great! Now press <strong>Dispatch Turn</strong> to send trains north, grow your <span class="vocab-term" data-term="city_branch">City Branch</span>, and advance the Great Migration.';
      }
    }
    renderCorridorPills(snap) {
      this.corridorPills.innerHTML = "";
      for (const def of RAIL_CORRIDORS) {
        const cp = snap.corridors[def.id];
        const toCity = getCityById(def.toCityId);
        const btn = document.createElement("button");
        btn.className = "corridor-pill";
        if (snap.selectedCorridorId === def.id) btn.classList.add("active");
        if (!cp.unlocked) btn.classList.add("locked");
        if (cp.branchEstablished) btn.classList.add("established");
        const badge = cp.branchEstablished ? "\u2605" : !cp.unlocked ? "\u{1F512}" : cp.allocatedTrains > 0 || cp.allocatedInk > 0 ? `\u{1F682}${cp.allocatedTrains} \u{1F58B}${cp.allocatedInk}` : `${Math.round(cp.progress / (toCity.milestoneGoal ?? 100) * 100)}%`;
        btn.innerHTML = `<span>${toCity.shortName}</span><span style="opacity:0.85;">${badge}</span>`;
        btn.disabled = !cp.unlocked;
        btn.addEventListener("click", () => {
          this.sound.playClick();
          this.gsm.selectCorridor(def.id);
        });
        this.corridorPills.appendChild(btn);
      }
    }
    renderDispatchPanel(snap) {
      this.btnDispatch.disabled = snap.dispatching;
      this.btnDispatch.textContent = snap.dispatching ? "Dispatching\u2026" : "Dispatch Turn";
      if (!snap.selectedCorridorId) {
        this.panelName.textContent = "Select a Rail Corridor";
        this.panelRoute.textContent = "Tap Chicago, Harlem, or a corridor tab above to plan dispatches.";
        this.panelProgressLabel.textContent = "Milestone: \u2014";
        this.panelProgressFill.style.width = "0%";
        this.panelDemandNote.innerHTML = 'Tip: Tap underlined words like <span class="vocab-term" data-term="great_migration">Great Migration</span> or <span class="vocab-term" data-term="mutual_aid">Mutual Aid</span> for K\u201312 definitions.';
        this.panelDemandNote.className = "demand-note";
        this.valTrainAlloc.textContent = "0";
        this.valInkAlloc.textContent = "0";
        this.btnTrainMinus.disabled = true;
        this.btnTrainPlus.disabled = true;
        this.btnInkMinus.disabled = true;
        this.btnInkPlus.disabled = true;
        return;
      }
      const { def, from, to, state } = this.gsm.getCorridorMeta(snap.selectedCorridorId);
      const goal = to.milestoneGoal ?? 100;
      const reqTrains = to.baseTrainDemand ?? 2;
      const reqInk = to.baseInkDemand ?? 1;
      const pct = Math.min(100, Math.round(state.progress / goal * 100));
      this.panelName.textContent = `${def.name} \u2192 ${to.name}`;
      this.panelRoute.textContent = `From ${from.name} \xB7 ${def.historicalSummary}`;
      this.panelProgressLabel.textContent = state.branchEstablished ? `\u2605 City Branch Established (${goal}/${goal})` : `Milestone: ${state.progress} / ${goal} (${pct}%)`;
      this.panelProgressFill.style.width = `${pct}%`;
      if (state.branchEstablished) {
        this.panelDemandNote.innerHTML = 'Branch active! Extra trains & ink sent here earn bonus <span class="vocab-term" data-term="cultural_reach">Cultural Reach</span>.';
        this.panelDemandNote.className = "demand-note";
      } else {
        const isShort = state.allocatedTrains < reqTrains || state.allocatedInk < reqInk;
        if (isShort) {
          this.panelDemandNote.innerHTML = `Suggested: <strong>${reqTrains} Trains, ${reqInk} Ink</strong> \xB7 Shortfalls activate <span class="vocab-term" data-term="mutual_aid">Mutual Aid</span> support.`;
          this.panelDemandNote.className = "demand-note warn";
        } else {
          this.panelDemandNote.innerHTML = `Full demand met! Reward on milestone: <strong>${to.branchRewardText}</strong>`;
          this.panelDemandNote.className = "demand-note";
        }
      }
      this.valTrainAlloc.textContent = String(state.allocatedTrains);
      this.valInkAlloc.textContent = String(state.allocatedInk);
      this.btnTrainMinus.disabled = snap.dispatching || state.allocatedTrains <= 0;
      this.btnTrainPlus.disabled = snap.dispatching || snap.trainCarsAvailable <= 0;
      this.btnInkMinus.disabled = snap.dispatching || state.allocatedInk <= 0;
      this.btnInkPlus.disabled = snap.dispatching || snap.inkAvailable <= 0;
    }
    onDispatchStarted(report) {
      const anyTrain = report.outcomes.some((o) => o.trainsSent > 0);
      if (anyTrain) {
        this.sound.playTrain();
      } else {
        this.sound.playPress();
      }
    }
    onDispatchFinished(report) {
      const established = report.outcomes.filter((o) => o.branchJustEstablished);
      const mutualAidCities = report.outcomes.filter((o) => o.mutualAidHelped);
      if (established.length > 0) {
        this.sound.playMilestone();
        this.showToast(
          `\u2605 City Branch Established in ${established.map((e) => e.cityName).join(", ")}! (+${report.totalReachEarned} Cultural Reach)`
        );
      } else if (mutualAidCities.length > 0) {
        this.sound.playMutualAid();
        this.showToast(
          `Mutual-Aid societies supported ${mutualAidCities.map((m) => m.cityName).join(" & ")} during a shortfall. (+${report.totalReachEarned} Reach)`
        );
      } else {
        this.showToast(
          `Year ${report.year}: Dispatches delivered! +${report.totalReachEarned} Cultural Reach.`
        );
      }
    }
    showToast(message) {
      this.turnToast.textContent = message;
      this.turnToast.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.turnToast.classList.add("hidden");
        this.toastTimer = null;
      }, 3600);
    }
    openExplanationModal(id) {
      const content = EXPLANATIONS[id];
      if (!content) return;
      this.explainTitle.textContent = content.title;
      this.explainBody.innerHTML = content.bodyHtml;
      this.modalExplain.classList.remove("hidden");
    }
    renderShowcaseGrid() {
      const snap = this.gsm.getSnapshot();
      const grid = document.createElement("div");
      grid.className = "showcase-grid";
      for (const work of SHOWCASE_WORKS) {
        const isCurated = snap.curatedWorks.includes(work.id);
        const meetsBranches = snap.branchesEstablished >= work.requiredBranches;
        const meetsInk = snap.inkAvailable >= work.inkCost;
        const card = document.createElement("div");
        card.className = `showcase-card${isCurated ? " curated" : ""}`;
        card.innerHTML = `
        <div class="showcase-card-top">
          <img class="showcase-thumb" src="${work.spritePath}" alt="${work.title}" />
          <div>
            <div class="showcase-cat">${work.category}</div>
            <h4 class="showcase-name">${work.title}</h4>
            <div class="showcase-author">${work.creator}</div>
          </div>
        </div>
        <p class="showcase-desc">${work.description}</p>
        <div class="showcase-perk">Bonus: +${work.reachBonus} Reach &middot; ${work.perkLabel}</div>
      `;
        const actionBtn = document.createElement("button");
        actionBtn.className = isCurated ? "deco-btn deco-btn-navy" : "deco-btn deco-btn-gold";
        actionBtn.style.minHeight = "40px";
        actionBtn.style.width = "100%";
        if (isCurated) {
          actionBtn.textContent = "\u2605 Curated in Archive";
          actionBtn.disabled = true;
        } else if (!meetsBranches) {
          actionBtn.textContent = `Requires ${work.requiredBranches} City Branch${work.requiredBranches > 1 ? "es" : ""}`;
          actionBtn.disabled = true;
        } else if (!meetsInk) {
          actionBtn.textContent = `Need ${work.inkCost} Available Ink`;
          actionBtn.disabled = true;
        } else {
          actionBtn.textContent = `Curate Work (${work.inkCost} Ink)`;
          actionBtn.addEventListener("click", () => {
            this.gsm.curateWork(work.id);
          });
        }
        card.appendChild(actionBtn);
        grid.appendChild(card);
      }
      this.showcaseBody.innerHTML = "";
      this.showcaseBody.appendChild(grid);
    }
    renderGlossaryList() {
      this.glossaryBody.innerHTML = GLOSSARY_TERMS.map(
        (g) => `
      <div class="glossary-item">
        <div class="glossary-term-name">${g.term}</div>
        <p class="glossary-def">${g.definition}</p>
        <p class="glossary-realworld">Real-World Connection: ${g.realWorldContext}</p>
      </div>
    `
      ).join("");
    }
    showVocabPopover(termId, anchor) {
      const entry = GLOSSARY_TERMS.find((g) => g.id === termId);
      if (!entry) return;
      this.sound.playClick();
      this.vocabPopTitle.textContent = entry.term;
      this.vocabPopDef.textContent = entry.definition;
      this.vocabPopReal.textContent = entry.realWorldContext;
      this.vocabPopover.classList.remove("hidden");
      const rect = anchor.getBoundingClientRect();
      const popRect = this.vocabPopover.getBoundingClientRect();
      const left = Math.min(
        Math.max(12, rect.left),
        window.innerWidth - popRect.width - 12
      );
      const top = rect.bottom + 8 + popRect.height < window.innerHeight ? rect.bottom + 8 : Math.max(12, rect.top - popRect.height - 8);
      this.vocabPopover.style.left = `${left}px`;
      this.vocabPopover.style.top = `${top}px`;
    }
    openVictoryModal(snap) {
      this.sound.playMilestone();
      this.victoryBody.innerHTML = `
      <p style="font-size:16px;">Across <strong>${snap.turn} turns</strong> (reaching <strong>${snap.year}</strong>), you established all <strong>${snap.totalBranches} City Branches</strong> across Chicago, Harlem, Detroit, and Los Angeles!</p>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin:14px 0;">
        <div style="background:rgba(11,21,40,0.08); padding:10px; border-radius:4px; border:1px solid #D4AF37;">
          <div style="font-size:12px; text-transform:uppercase; color:#3A4A63;">Final Cultural Reach</div>
          <div style="font-size:24px; font-weight:700; color:#0B1528;">${snap.score}</div>
        </div>
        <div style="background:rgba(11,21,40,0.08); padding:10px; border-radius:4px; border:1px solid #D4AF37;">
          <div style="font-size:12px; text-transform:uppercase; color:#3A4A63;">Showcase Works Curated</div>
          <div style="font-size:24px; font-weight:700; color:#0B1528;">${snap.curatedWorks.length} / ${SHOWCASE_WORKS.length}</div>
        </div>
      </div>
      <p style="font-size:14px; color:#3A4A63;">Between 1916 and 1970, six million Black Americans built enduring civic, literary, musical, and mutual-aid institutions that transformed the United States.</p>
    `;
      this.modalVictory.classList.remove("hidden");
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const gsm = new GameStateManager();
    const sound = new SoundManager();
    const atlasScene = new AtlasScene();
    atlasScene.setGameStateManager(gsm);
    new HudController(gsm, sound);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0B1528",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [atlasScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          gsm.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          gsm.setPaused(false);
        });
      }
    });
    window.game = {
      get state() {
        return gsm.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          gsm.step(dt);
        }
      },
      pause() {
        gsm.setPaused(true);
        game.scene.pause("AtlasScene");
      },
      resume() {
        gsm.setPaused(false);
        game.scene.resume("AtlasScene");
      },
      startNewGame() {
        gsm.startNewGame(true);
      },
      selectCorridor(corridorId) {
        gsm.selectCorridor(corridorId);
      },
      dispatchTurn() {
        gsm.dispatchTurn();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW0wZUJYQy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NvdW5kTWFuYWdlci50cyIsICIuLi9zcmMvc2NlbmVzL0F0bGFzU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvaGlzdG9yaWNhbERhdGEudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc3RhdGUvZ2FtZVN0YXRlLnRzIiwgIi4uL3NyYy91aS9odWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBBdGxhc1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQXRsYXNTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU3RhdGVNYW5hZ2VyIH0gZnJvbSAnLi9zdGF0ZS9nYW1lU3RhdGUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvaHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBjbGVhbmx5IGlmIGZvbnQgQVBJIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBnc20gPSBuZXcgR2FtZVN0YXRlTWFuYWdlcigpO1xuICBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiAgY29uc3QgYXRsYXNTY2VuZSA9IG5ldyBBdGxhc1NjZW5lKCk7XG4gIGF0bGFzU2NlbmUuc2V0R2FtZVN0YXRlTWFuYWdlcihnc20pO1xuXG4gIC8vIEluaXRpYWxpemUgSFVEIGJlZm9yZSBQaGFzZXIgYm9vdHMgc28gdGl0bGUgc2NyZWVuIGlzIGNyaXNwIGltbWVkaWF0ZWx5XG4gIG5ldyBIdWRDb250cm9sbGVyKGdzbSwgc291bmQpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMEIxNTI4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2F0bGFzU2NlbmVdLFxuICB9KTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3MgcmVzaWxpZW5jZVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZ3NtLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBnc20uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZ3NtLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZ3NtLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnc20uc2V0UGF1c2VkKHRydWUpO1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnQXRsYXNTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ3NtLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnQXRsYXNTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnROZXdHYW1lKCkge1xuICAgICAgZ3NtLnN0YXJ0TmV3R2FtZSh0cnVlKTtcbiAgICB9LFxuICAgIHNlbGVjdENvcnJpZG9yKGNvcnJpZG9ySWQ6IHN0cmluZykge1xuICAgICAgZ3NtLnNlbGVjdENvcnJpZG9yKGNvcnJpZG9ySWQpO1xuICAgIH0sXG4gICAgZGlzcGF0Y2hUdXJuKCkge1xuICAgICAgZ3NtLmRpc3BhdGNoVHVybigpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBBVURJT19UUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYXRsYXMubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHByZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9wcmVzcy53YXYnLFxuICB0cmFpbjogJ2Fzc2V0cy9hdWRpby9zZnhfdHJhaW4ud2F2JyxcbiAgbWlsZXN0b25lOiAnYXNzZXRzL2F1ZGlvL3NmeF9taWxlc3RvbmUud2F2JyxcbiAgbXV0dWFsX2FpZDogJ2Fzc2V0cy9hdWRpby9zZnhfbXV0dWFsX2FpZC53YXYnLFxuICBzaG93Y2FzZTogJ2Fzc2V0cy9hdWRpby9zZnhfc2hvd2Nhc2Uud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZ3JlYXRfbWlncmF0aW9uX2F0bGFzX211dGUnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyB1bmxvY2tBbmRTdGFydEJnbSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMuYXVkaW9cbiAgICAgICAgLmxvYWQoQVVESU9fVFJBQ0tTKVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gZmFsc2U7XG4gICAgICAgIH0pO1xuICAgIH1cbiAgICBhd2FpdCB0aGlzLmxvYWRpbmdQcm9taXNlO1xuICAgIGlmICh0aGlzLmxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVByZXNzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3ByZXNzJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VHJhaW4oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndHJhaW4nLCB7IHZvbHVtZTogMC43IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlNaWxlc3RvbmUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbWlsZXN0b25lJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TXV0dWFsQWlkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ211dHVhbF9haWQnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2hvd2Nhc2UoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2hvd2Nhc2UnLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDSVRJRVMsIFJBSUxfQ09SUklET1JTLCBnZXRDaXR5QnlJZCB9IGZyb20gJy4uL2RhdGEvaGlzdG9yaWNhbERhdGEnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGVNYW5hZ2VyIH0gZnJvbSAnLi4vc3RhdGUvZ2FtZVN0YXRlJztcbmltcG9ydCB0eXBlIHsgR2FtZVNuYXBzaG90LCBSYWlsQ29ycmlkb3IsIFR1cm5SZXBvcnQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBNYXBSZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQWN0aXZlVHJhaW5BbmltIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGN1cnZlOiBQaGFzZXIuQ3VydmVzLlF1YWRyYXRpY0JlemllcjtcbiAgdDogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBsb29waW5nOiBib29sZWFuO1xuICBzcGFya1RpbWVyOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDaXR5VmlzdWFsIHtcbiAgY2l0eUlkOiBzdHJpbmc7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICByaW5nR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHN0YXJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG59XG5cbmV4cG9ydCBjbGFzcyBBdGxhc1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBnc20hOiBHYW1lU3RhdGVNYW5hZ2VyO1xuICBwcml2YXRlIG1hcEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNvbXBhc3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmFpbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwdWxzZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjaXR5VmlzdWFscyA9IG5ldyBNYXA8c3RyaW5nLCBDaXR5VmlzdWFsPigpO1xuICBwcml2YXRlIHRyYWluQW5pbXM6IEFjdGl2ZVRyYWluQW5pbVtdID0gW107XG4gIHByaXZhdGUgYW1iaWVudFRyYWluczogQWN0aXZlVHJhaW5BbmltW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IEFycmF5PHtcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gICAgdng6IG51bWJlcjtcbiAgICB2eTogbnVtYmVyO1xuICAgIGxpZmU6IG51bWJlcjtcbiAgICBtYXhMaWZlOiBudW1iZXI7XG4gIH0+ID0gW107XG4gIHByaXZhdGUgbWFwUmVjdDogTWFwUmVjdCA9IHsgeDogMCwgeTogMCwgdzogMTI4MCwgaDogNzIwIH07XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgcHJpdmF0ZSBib3VuZE9uU3RhdGVDaGFuZ2VkPzogKHNuYXA6IEdhbWVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZE9uRGlzcGF0Y2hTdGFydGVkPzogKHJlcG9ydDogVHVyblJlcG9ydCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZE9uUmVzaXplPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQXRsYXNTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0R2FtZVN0YXRlTWFuYWdlcihnc206IEdhbWVTdGF0ZU1hbmFnZXIpOiB2b2lkIHtcbiAgICB0aGlzLmdzbSA9IGdzbTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXRsYXNfbWFwJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9hdGxhc19tYXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb21wYXNzX3Jvc2UnLCAnYXNzZXRzL3Nwcml0ZXMvY29tcGFzc19yb3NlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RlYW1fdHJhaW4nLCAnYXNzZXRzL3Nwcml0ZXMvc3RlYW1fdHJhaW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcmludGluZ19wcmVzcycsICdhc3NldHMvc3ByaXRlcy9wcmludGluZ19wcmVzcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NpdHlfaHViX25vcnRoJywgJ2Fzc2V0cy9zcHJpdGVzL2NpdHlfaHViX25vcnRoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2l0eV9odWJfc291dGgnLCAnYXNzZXRzL3Nwcml0ZXMvY2l0eV9odWJfc291dGgucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzBCMTUyOCcpO1xuICAgIHRoaXMudHJhaW5BbmltcyA9IFtdO1xuICAgIHRoaXMuYW1iaWVudFRyYWlucyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5jaXR5VmlzdWFscy5jbGVhcigpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBtYXBcbiAgICB0aGlzLm1hcEJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2F0bGFzX21hcCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBPcm5hdGUgY29tcGFzcyByb3NlXG4gICAgdGhpcy5jb21wYXNzID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY29tcGFzc19yb3NlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0QWxwaGEoMC44NilcbiAgICAgIC5zZXREZXB0aCgyKTtcblxuICAgIC8vIFJhaWwgbGluZXMgJiBwdWxzaW5nIHNlbGVjdGlvbiBncmFwaGljc1xuICAgIHRoaXMucmFpbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5wdWxzZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBDcmVhdGUgaW50ZXJhY3RpdmUgY2l0eSBodWIgbWFya2Vyc1xuICAgIGZvciAoY29uc3QgY2l0eSBvZiBDSVRJRVMpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgICBjb25zdCB0ZXhLZXkgPSBjaXR5LmtpbmQgPT09ICdvcmlnaW4nID8gJ2NpdHlfaHViX3NvdXRoJyA6ICdjaXR5X2h1Yl9ub3J0aCc7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0ZXhLZXkpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBjb25zdCByaW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgICAgY29uc3QgbGFiZWxCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgMzIsIDExOCwgMjIsIDB4MGIxNTI4LCAwLjkpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgxLCAweGQ0YWYzNywgMC45KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3QgbGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMzIsIGNpdHkuc2hvcnROYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0F0bGFzU2VyaWYsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI0Y3RjFFMycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBzdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTMyLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdBdGxhc1NlcmlmLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNGMkM5NEMnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTEsMjEsNDAsMC44OCknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IHN0YXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMjAsIC0yMCwgJ1x1MjYwNScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQXRsYXNTZXJpZiwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6ICcjRjJDOTRDJyxcbiAgICAgICAgICBzdHJva2U6ICcjMEIxNTI4JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgLy8gR2VuZXJvdXMgNjh4NjggaGl0IGFyZWEgZm9yIGNvbWZvcnRhYmxlIG1vYmlsZSB0YXBwaW5nXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgMCwgNjgsIDY4KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVDaXR5Q2xpY2soY2l0eS5pZCk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmluZ0dmeCwgc3ByaXRlLCBsYWJlbEJnLCBsYWJlbFRleHQsIHN0YXR1c1RleHQsIHN0YXJUZXh0LCBoaXRab25lXSk7XG5cbiAgICAgIHRoaXMuY2l0eVZpc3VhbHMuc2V0KGNpdHkuaWQsIHtcbiAgICAgICAgY2l0eUlkOiBjaXR5LmlkLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgbGFiZWxCZyxcbiAgICAgICAgbGFiZWxUZXh0LFxuICAgICAgICBzdGF0dXNUZXh0LFxuICAgICAgICByaW5nR2Z4LFxuICAgICAgICBzdGFyVGV4dCxcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEFsc28gYWxsb3cgY2xpY2tpbmcgbmVhciByYWlsIGNvcnJpZG9ycyBvbiB0aGUgbWFwIGJhY2tncm91bmRcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmdzbSkgcmV0dXJuO1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuZ3NtLmdldFNuYXBzaG90KCk7XG4gICAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgLy8gQ2hlY2sgaWYgY2xpY2sgd2FzIGNsb3NlIHRvIGFueSB1bmxvY2tlZCBjb3JyaWRvciBjdXJ2ZVxuICAgICAgbGV0IGJlc3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgICBsZXQgYmVzdERpc3QgPSAzNjtcbiAgICAgIGZvciAoY29uc3QgZGVmIG9mIFJBSUxfQ09SUklET1JTKSB7XG4gICAgICAgIGlmICghc25hcC5jb3JyaWRvcnNbZGVmLmlkXT8udW5sb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBjdXJ2ZSA9IHRoaXMuYnVpbGRDb3JyaWRvckN1cnZlKGRlZik7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDE2OyBpKyspIHtcbiAgICAgICAgICBjb25zdCBwdCA9IGN1cnZlLmdldFBvaW50KGkgLyAxNik7XG4gICAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIHB0LngsIHB0LnkpO1xuICAgICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICAgIGJlc3RJZCA9IGRlZi5pZDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChiZXN0SWQpIHtcbiAgICAgICAgdGhpcy5nc20uc2VsZWN0Q29ycmlkb3IoYmVzdElkKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0TWFwKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnNwYXduQW1iaWVudFRyYWlucygpO1xuICAgIHRoaXMucmVmcmVzaFZpc3VhbHMoKTtcblxuICAgIC8vIFN1YnNjcmliZSB0byBHYW1lU3RhdGVNYW5hZ2VyICYgUmVzaXplXG4gICAgdGhpcy5ib3VuZE9uU3RhdGVDaGFuZ2VkID0gKCkgPT4gdGhpcy5yZWZyZXNoVmlzdWFscygpO1xuICAgIHRoaXMuYm91bmRPbkRpc3BhdGNoU3RhcnRlZCA9IChyZXBvcnQpID0+IHRoaXMucGxheURpc3BhdGNoQW5pbWF0aW9uKHJlcG9ydCk7XG4gICAgdGhpcy5ib3VuZE9uUmVzaXplID0gKGdhbWVTaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dE1hcChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMucmVmcmVzaFZpc3VhbHMoKTtcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMuZ3NtKSB7XG4gICAgICB0aGlzLmdzbS5vbignc3RhdGVDaGFuZ2VkJywgdGhpcy5ib3VuZE9uU3RhdGVDaGFuZ2VkKTtcbiAgICAgIHRoaXMuZ3NtLm9uKCdkaXNwYXRjaFN0YXJ0ZWQnLCB0aGlzLmJvdW5kT25EaXNwYXRjaFN0YXJ0ZWQpO1xuICAgIH1cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kT25SZXNpemUpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5nc20gJiYgdGhpcy5ib3VuZE9uU3RhdGVDaGFuZ2VkKSB7XG4gICAgICAgIHRoaXMuZ3NtLm9mZignc3RhdGVDaGFuZ2VkJywgdGhpcy5ib3VuZE9uU3RhdGVDaGFuZ2VkKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmdzbSAmJiB0aGlzLmJvdW5kT25EaXNwYXRjaFN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5nc20ub2ZmKCdkaXNwYXRjaFN0YXJ0ZWQnLCB0aGlzLmJvdW5kT25EaXNwYXRjaFN0YXJ0ZWQpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYm91bmRPblJlc2l6ZSkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZE9uUmVzaXplKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2l0eUNsaWNrKGNpdHlJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmdzbSkgcmV0dXJuO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdzbS5nZXRTbmFwc2hvdCgpO1xuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBNYXRjaCBkZXN0aW5hdGlvbiBjaXR5IGZpcnN0LCBlbHNlIGZpcnN0IHVubG9ja2VkIGNvcnJpZG9yIG9yaWdpbmF0aW5nIGZyb20gdGhpcyBodWJcbiAgICBjb25zdCBkZXN0TWF0Y2ggPSBSQUlMX0NPUlJJRE9SUy5maW5kKFxuICAgICAgKGMpID0+IGMudG9DaXR5SWQgPT09IGNpdHlJZCAmJiBzbmFwLmNvcnJpZG9yc1tjLmlkXT8udW5sb2NrZWRcbiAgICApO1xuICAgIGlmIChkZXN0TWF0Y2gpIHtcbiAgICAgIHRoaXMuZ3NtLnNlbGVjdENvcnJpZG9yKGRlc3RNYXRjaC5pZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IG9yaWdpbk1hdGNoID0gUkFJTF9DT1JSSURPUlMuZmluZChcbiAgICAgIChjKSA9PiBjLmZyb21DaXR5SWQgPT09IGNpdHlJZCAmJiBzbmFwLmNvcnJpZG9yc1tjLmlkXT8udW5sb2NrZWRcbiAgICApO1xuICAgIGlmIChvcmlnaW5NYXRjaCkge1xuICAgICAgdGhpcy5nc20uc2VsZWN0Q29ycmlkb3Iob3JpZ2luTWF0Y2guaWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbWFwVG9TY3JlZW4odTogbnVtYmVyLCB2OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLm1hcFJlY3QueCArIHUgKiB0aGlzLm1hcFJlY3QudyxcbiAgICAgIHk6IHRoaXMubWFwUmVjdC55ICsgdiAqIHRoaXMubWFwUmVjdC5oLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ29ycmlkb3JDdXJ2ZShkZWY6IFJhaWxDb3JyaWRvcik6IFBoYXNlci5DdXJ2ZXMuUXVhZHJhdGljQmV6aWVyIHtcbiAgICBjb25zdCBmcm9tID0gZ2V0Q2l0eUJ5SWQoZGVmLmZyb21DaXR5SWQpO1xuICAgIGNvbnN0IHRvID0gZ2V0Q2l0eUJ5SWQoZGVmLnRvQ2l0eUlkKTtcbiAgICBjb25zdCBwMCA9IHRoaXMubWFwVG9TY3JlZW4oZnJvbS51LCBmcm9tLnYpO1xuICAgIGNvbnN0IHAyID0gdGhpcy5tYXBUb1NjcmVlbih0by51LCB0by52KTtcbiAgICBjb25zdCBtaWRVID0gKGZyb20udSArIHRvLnUpICogMC41ICsgZGVmLmN1cnZlT2Zmc2V0VTtcbiAgICBjb25zdCBtaWRWID0gKGZyb20udiArIHRvLnYpICogMC41ICsgZGVmLmN1cnZlT2Zmc2V0VjtcbiAgICBjb25zdCBwMSA9IHRoaXMubWFwVG9TY3JlZW4obWlkVSwgbWlkVik7XG4gICAgcmV0dXJuIG5ldyBQaGFzZXIuQ3VydmVzLlF1YWRyYXRpY0JlemllcihcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHAwLngsIHAwLnkpLFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIocDEueCwgcDEueSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihwMi54LCBwMi55KVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dE1hcCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdGV4VyA9IDIwNDg7XG4gICAgY29uc3QgdGV4SCA9IDEwMjQ7XG4gICAgY29uc3QgYXNwZWN0ID0gdGV4VyAvIHRleEg7XG5cbiAgICAvLyBSZXNlcnZlIGdlbnRsZSBicmVhdGhpbmcgcm9vbSBmb3IgdG9wIEhVRCBhbmQgYm90dG9tIGRpc3BhdGNoIGRvY2tcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdmlld0ggPiB2aWV3VztcbiAgICBjb25zdCBpc1Nob3J0TGFuZHNjYXBlID0gdmlld0ggPCA0NTA7XG4gICAgY29uc3QgdG9wUGFkID0gaXNTaG9ydExhbmRzY2FwZSA/IDQyIDogaXNQb3J0cmFpdCA/IDEwMCA6IDYyO1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IGlzU2hvcnRMYW5kc2NhcGUgPyAxMTUgOiBpc1BvcnRyYWl0ID8gMjE1IDogMTU1O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE4MCwgdmlld0ggLSB0b3BQYWQgLSBib3R0b21QYWQpO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI4MCwgdmlld1cgLSAxNik7XG5cbiAgICAvLyBDb21wdXRlIG1hcCBkaXNwbGF5IHJlY3Qgc28gdGhlIFVTIGxhbmRtYXNzIGZpdHMgY29tZm9ydGFibHkgd2l0aCBmdWxsLWJsZWVkIGNvdmVyYWdlXG4gICAgbGV0IHc6IG51bWJlcjtcbiAgICBsZXQgaDogbnVtYmVyO1xuICAgIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICB3ID0gTWF0aC5tYXgoYXZhaWxXICogMS4zMiwgYXZhaWxIICogYXNwZWN0ICogMC45LCB2aWV3SCAqIGFzcGVjdCAqIDAuNzIpO1xuICAgICAgaCA9IHcgLyBhc3BlY3Q7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBNYXRoLm1heCh2aWV3VyAvIHRleFcsIHZpZXdIIC8gdGV4SCk7XG4gICAgICBjb25zdCBmaXRTY2FsZSA9IE1hdGgubWluKChhdmFpbFcgKiAxLjE1KSAvIHRleFcsIChhdmFpbEggKiAxLjMyKSAvIHRleEgpO1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heChmaXRTY2FsZSwgY292ZXJTY2FsZSAqIDEuMDIpO1xuICAgICAgdyA9IHRleFcgKiBzY2FsZTtcbiAgICAgIGggPSB0ZXhIICogc2NhbGU7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIHRoZSBjb250aW5lbnRhbCBVUyAoY2VudGVyIGFyb3VuZCB1PTAuNTIsIHY9MC41NCkgaW4gdGhlIHBsYXlhYmxlIHZlcnRpY2FsIGJhbmRcbiAgICBjb25zdCBwbGF5Q2VudGVyWCA9IHZpZXdXICogMC41O1xuICAgIGNvbnN0IHBsYXlDZW50ZXJZID0gdG9wUGFkICsgYXZhaWxIICogMC41MjtcbiAgICBjb25zdCBtYXBDZW50ZXJYID0gcGxheUNlbnRlclggKyAoMC41IC0gMC41MikgKiB3O1xuICAgIGNvbnN0IG1hcENlbnRlclkgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIHBsYXlDZW50ZXJZICsgKDAuNSAtIDAuNTQpICogaCxcbiAgICAgIHZpZXdIIC0gaCAqIDAuNSxcbiAgICAgIGggKiAwLjVcbiAgICApO1xuXG4gICAgdGhpcy5tYXBSZWN0ID0ge1xuICAgICAgeDogbWFwQ2VudGVyWCAtIHcgKiAwLjUsXG4gICAgICB5OiBtYXBDZW50ZXJZIC0gaCAqIDAuNSxcbiAgICAgIHcsXG4gICAgICBoLFxuICAgIH07XG5cbiAgICB0aGlzLm1hcEJnLnNldFBvc2l0aW9uKG1hcENlbnRlclgsIG1hcENlbnRlclkpLnNldERpc3BsYXlTaXplKHcsIGgpO1xuXG4gICAgLy8gUGxhY2UgY29tcGFzcyByb3NlIGluIGxvd2VyLWxlZnQgb2NlYW4gYXJlYVxuICAgIGNvbnN0IGNvbXBQb3MgPSB0aGlzLm1hcFRvU2NyZWVuKDAuMTEsIDAuNzgpO1xuICAgIGNvbnN0IGNvbXBTaXplID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4odmlld1csIHZpZXdIKSAqIDAuMTMsIDUyLCA5Nik7XG4gICAgdGhpcy5jb21wYXNzXG4gICAgICAuc2V0UG9zaXRpb24oXG4gICAgICAgIFBoYXNlci5NYXRoLkNsYW1wKGNvbXBQb3MueCwgNDIsIHZpZXdXIC0gNDIpLFxuICAgICAgICBQaGFzZXIuTWF0aC5DbGFtcChjb21wUG9zLnksIHRvcFBhZCArIDM2LCB2aWV3SCAtIGJvdHRvbVBhZCAtIDM2KVxuICAgICAgKVxuICAgICAgLnNldERpc3BsYXlTaXplKGNvbXBTaXplLCBjb21wU2l6ZSk7XG5cbiAgICAvLyBQb3NpdGlvbiBhbGwgY2l0eSBodWJzXG4gICAgY29uc3QgaHViU2l6ZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHZpZXdXLCB2aWV3SCkgKiAwLjA3MiwgMzQsIDUyKTtcbiAgICBmb3IgKGNvbnN0IGNpdHkgb2YgQ0lUSUVTKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmNpdHlWaXN1YWxzLmdldChjaXR5LmlkKTtcbiAgICAgIGlmICghdmlzKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubWFwVG9TY3JlZW4oY2l0eS51LCBjaXR5LnYpO1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgdmlzLnNwcml0ZS5zZXREaXNwbGF5U2l6ZShodWJTaXplLCBodWJTaXplKTtcblxuICAgICAgLy8gS2VlcCBzdGF0dXNUZXh0IGNsZWFubHkgYWJvdmUgaHViLCBhbmQgcGxhY2UgbGFiZWxCZy9sYWJlbFRleHQgY2xlYXIgb2Ygc3RhdHVzVGV4dCAmIG5laWdoYm9yc1xuICAgICAgbGV0IGxhYmVsT2Zmc2V0WCA9IDA7XG4gICAgICBsZXQgbGFiZWxPZmZzZXRZID0gaHViU2l6ZSAqIDAuNzQ7XG4gICAgICBpZiAoY2l0eS5pZCA9PT0gJ2NoaWNhZ28nKSB7XG4gICAgICAgIGxhYmVsT2Zmc2V0WCA9IC0oaHViU2l6ZSAqIDAuNTUgKyAzNik7XG4gICAgICAgIGxhYmVsT2Zmc2V0WSA9IDI7XG4gICAgICB9IGVsc2UgaWYgKGNpdHkuaWQgPT09ICdkZXRyb2l0Jykge1xuICAgICAgICBsYWJlbE9mZnNldFggPSBodWJTaXplICogMC41NSArIDM0O1xuICAgICAgICBsYWJlbE9mZnNldFkgPSAtNjtcbiAgICAgIH0gZWxzZSBpZiAoY2l0eS5pZCA9PT0gJ21pc3Npc3NpcHBpX2RlbHRhJykge1xuICAgICAgICBsYWJlbE9mZnNldFggPSAtKGh1YlNpemUgKiAwLjU1ICsgNTYpO1xuICAgICAgICBsYWJlbE9mZnNldFkgPSAwO1xuICAgICAgfSBlbHNlIGlmIChjaXR5LmlkID09PSAnbmV3X29ybGVhbnMnKSB7XG4gICAgICAgIGxhYmVsT2Zmc2V0WCA9IDA7XG4gICAgICAgIGxhYmVsT2Zmc2V0WSA9IGh1YlNpemUgKiAwLjc2O1xuICAgICAgfSBlbHNlIGlmIChjaXR5LmlkID09PSAnYXRsYW50YScpIHtcbiAgICAgICAgbGFiZWxPZmZzZXRYID0gaHViU2l6ZSAqIDAuNTUgKyAzNDtcbiAgICAgICAgbGFiZWxPZmZzZXRZID0gNjtcbiAgICAgIH1cblxuICAgICAgdmlzLmxhYmVsVGV4dC5zZXRQb3NpdGlvbihsYWJlbE9mZnNldFgsIGxhYmVsT2Zmc2V0WSk7XG4gICAgICBjb25zdCBsYWJlbFcgPSBNYXRoLm1heCg3MCwgdmlzLmxhYmVsVGV4dC53aWR0aCArIDE0KTtcbiAgICAgIHZpcy5sYWJlbEJnLnNldFBvc2l0aW9uKGxhYmVsT2Zmc2V0WCwgbGFiZWxPZmZzZXRZKS5zZXRTaXplKGxhYmVsVywgMjApO1xuICAgICAgdmlzLnN0YXR1c1RleHQuc2V0UG9zaXRpb24oMCwgLWh1YlNpemUgKiAwLjgpO1xuICAgICAgdmlzLnN0YXJUZXh0LnNldFBvc2l0aW9uKGh1YlNpemUgKiAwLjQyLCAtaHViU2l6ZSAqIDAuNDIpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhbWJpZW50IHRyYWluIGN1cnZlcyBpZiBhbnlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYW1iaWVudFRyYWlucy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZGVmID0gUkFJTF9DT1JSSURPUlNbaSAlIFJBSUxfQ09SUklET1JTLmxlbmd0aF07XG4gICAgICB0aGlzLmFtYmllbnRUcmFpbnNbaV0uY3VydmUgPSB0aGlzLmJ1aWxkQ29ycmlkb3JDdXJ2ZShkZWYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25BbWJpZW50VHJhaW5zKCk6IHZvaWQge1xuICAgIC8vIENsZWFyIGV4aXN0aW5nXG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMuYW1iaWVudFRyYWlucykge1xuICAgICAgdC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmFtYmllbnRUcmFpbnMgPSBbXTtcblxuICAgIC8vIFR3byBnZW50bGUgZ29sZGVuIHRyYWlucyBnbGlkaW5nIG9uIHRoZSBsaXZlIGJhY2tncm91bmQgbWFwXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IGRlZiA9IFJBSUxfQ09SUklET1JTW2ldO1xuICAgICAgY29uc3QgY3VydmUgPSB0aGlzLmJ1aWxkQ29ycmlkb3JDdXJ2ZShkZWYpO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ3N0ZWFtX3RyYWluJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDU0LCAxNClcbiAgICAgICAgLnNldERlcHRoKDgpXG4gICAgICAgIC5zZXRBbHBoYSgwLjg4KTtcbiAgICAgIHRoaXMuYW1iaWVudFRyYWlucy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgY3VydmUsXG4gICAgICAgIHQ6IGkgKiAwLjUsXG4gICAgICAgIHNwZWVkOiAwLjE0ICsgaSAqIDAuMDMsXG4gICAgICAgIGxvb3Bpbmc6IHRydWUsXG4gICAgICAgIHNwYXJrVGltZXI6IDAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hWaXN1YWxzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5nc20gfHwgIXRoaXMucmFpbEdmeCkgcmV0dXJuO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdzbS5nZXRTbmFwc2hvdCgpO1xuXG4gICAgLy8gU2hvdyBhbWJpZW50IHRyYWlucyBvbiBUaXRsZSBTY3JlZW4sIGhpZGUgZHVyaW5nIGFjdGl2ZSBkaXNwYXRjaFxuICAgIGNvbnN0IHNob3dBbWJpZW50ID0gc25hcC5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMuYW1iaWVudFRyYWlucykge1xuICAgICAgdC5zcHJpdGUuc2V0VmlzaWJsZShzaG93QW1iaWVudCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyByYWlsIGNvcnJpZG9yc1xuICAgIHRoaXMucmFpbEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgZGVmIG9mIFJBSUxfQ09SUklET1JTKSB7XG4gICAgICBjb25zdCBjcCA9IHNuYXAuY29ycmlkb3JzW2RlZi5pZF07XG4gICAgICBjb25zdCBjdXJ2ZSA9IHRoaXMuYnVpbGRDb3JyaWRvckN1cnZlKGRlZik7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gc25hcC5zZWxlY3RlZENvcnJpZG9ySWQgPT09IGRlZi5pZDtcbiAgICAgIGNvbnN0IGhhc0FsbG9jID0gY3AuYWxsb2NhdGVkVHJhaW5zID4gMCB8fCBjcC5hbGxvY2F0ZWRJbmsgPiAwO1xuXG4gICAgICBpZiAoIWNwLnVubG9ja2VkKSB7XG4gICAgICAgIC8vIERhc2hlZCBsb2NrZWQgcm91dGVcbiAgICAgICAgdGhpcy5yYWlsR2Z4LmxpbmVTdHlsZSgyLCAweGQ0YWYzNywgMC4yMik7XG4gICAgICAgIGNvbnN0IHB0cyA9IGN1cnZlLmdldFBvaW50cygyNCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aCAtIDE7IGkgKz0gMikge1xuICAgICAgICAgIHRoaXMucmFpbEdmeC5saW5lQmV0d2VlbihwdHNbaV0ueCwgcHRzW2ldLnksIHB0c1tpICsgMV0ueCwgcHRzW2kgKyAxXS55KTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3V0ZXIgZ2xvd1xuICAgICAgaWYgKGlzU2VsZWN0ZWQgfHwgaGFzQWxsb2MgfHwgY3AuYnJhbmNoRXN0YWJsaXNoZWQpIHtcbiAgICAgICAgY29uc3QgZ2xvd0NvbG9yID0gY3AuYnJhbmNoRXN0YWJsaXNoZWRcbiAgICAgICAgICA/IDB4NGZkMWM1XG4gICAgICAgICAgOiBpc1NlbGVjdGVkXG4gICAgICAgICAgICA/IDB4ZjJjOTRjXG4gICAgICAgICAgICA6IDB4ZDRhZjM3O1xuICAgICAgICB0aGlzLnJhaWxHZngubGluZVN0eWxlKGlzU2VsZWN0ZWQgPyAxMCA6IDcsIGdsb3dDb2xvciwgaXNTZWxlY3RlZCA/IDAuMzQgOiAwLjIyKTtcbiAgICAgICAgY3VydmUuZHJhdyh0aGlzLnJhaWxHZngsIDMyKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29yZSByYWlsIGxpbmVcbiAgICAgIGNvbnN0IGxpbmVDb2xvciA9IGNwLmJyYW5jaEVzdGFibGlzaGVkXG4gICAgICAgID8gMHg0ZmQxYzVcbiAgICAgICAgOiBpc1NlbGVjdGVkXG4gICAgICAgICAgPyAweGYyYzk0Y1xuICAgICAgICAgIDogaGFzQWxsb2NcbiAgICAgICAgICAgID8gMHhmMmM5NGNcbiAgICAgICAgICAgIDogMHhkNGFmMzc7XG4gICAgICB0aGlzLnJhaWxHZngubGluZVN0eWxlKGlzU2VsZWN0ZWQgPyA0IDogMywgbGluZUNvbG9yLCBpc1NlbGVjdGVkID8gMSA6IDAuODUpO1xuICAgICAgY3VydmUuZHJhdyh0aGlzLnJhaWxHZngsIDMyKTtcblxuICAgICAgLy8gU3VidGxlIHJhaWxyb2FkIGNyb3NzLXRpZXMgYWxvbmcgdGhlIHJvdXRlXG4gICAgICBjb25zdCBwdHMgPSBjdXJ2ZS5nZXRQb2ludHMoMTgpO1xuICAgICAgdGhpcy5yYWlsR2Z4LmxpbmVTdHlsZSgxLjUsIDB4MGIxNTI4LCAwLjU1KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICBjb25zdCB0YW4gPSBjdXJ2ZS5nZXRUYW5nZW50KGkgLyAxOCk7XG4gICAgICAgIGNvbnN0IG54ID0gLXRhbi55ICogNDtcbiAgICAgICAgY29uc3QgbnkgPSB0YW4ueCAqIDQ7XG4gICAgICAgIHRoaXMucmFpbEdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgICBwdHNbaV0ueCAtIG54LFxuICAgICAgICAgIHB0c1tpXS55IC0gbnksXG4gICAgICAgICAgcHRzW2ldLnggKyBueCxcbiAgICAgICAgICBwdHNbaV0ueSArIG55XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNpdHkgaHViIHZpc3VhbHMgJiBjaXJjdWxhciBtaWxlc3RvbmUgcHJvZ3Jlc3MgcmluZ3NcbiAgICBmb3IgKGNvbnN0IGNpdHkgb2YgQ0lUSUVTKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmNpdHlWaXN1YWxzLmdldChjaXR5LmlkKTtcbiAgICAgIGlmICghdmlzKSBjb250aW51ZTtcbiAgICAgIHZpcy5yaW5nR2Z4LmNsZWFyKCk7XG5cbiAgICAgIGlmIChjaXR5LmtpbmQgPT09ICdvcmlnaW4nKSB7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0QWxwaGEoMC45NSk7XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2aXMuc3RhclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBjb3JyaWRvckRlZiA9IFJBSUxfQ09SUklET1JTLmZpbmQoKGMpID0+IGMudG9DaXR5SWQgPT09IGNpdHkuaWQpO1xuICAgICAgaWYgKCFjb3JyaWRvckRlZikgY29udGludWU7XG4gICAgICBjb25zdCBjcCA9IHNuYXAuY29ycmlkb3JzW2NvcnJpZG9yRGVmLmlkXTtcbiAgICAgIGNvbnN0IGdvYWwgPSBjaXR5Lm1pbGVzdG9uZUdvYWwgPz8gMTAwO1xuICAgICAgY29uc3QgcmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcChjcC5wcm9ncmVzcyAvIGdvYWwsIDAsIDEpO1xuICAgICAgY29uc3QgciA9IHZpcy5zcHJpdGUuZGlzcGxheVdpZHRoICogMC41ODtcblxuICAgICAgaWYgKCFjcC51bmxvY2tlZCkge1xuICAgICAgICB2aXMuc3ByaXRlLnNldEFscGhhKDAuNDIpO1xuICAgICAgICB2aXMubGFiZWxUZXh0LnNldENvbG9yKCcjOEM5QkIyJyk7XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQoJ0xvY2tlZCcpLnNldENvbG9yKCcjQjdDNURCJykuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdmlzLnN0YXJUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRBbHBoYSgxKTtcbiAgICAgICAgdmlzLmxhYmVsVGV4dC5zZXRDb2xvcignI0Y3RjFFMycpO1xuXG4gICAgICAgIC8vIEJhY2tncm91bmQgdHJhY2sgcmluZ1xuICAgICAgICB2aXMucmluZ0dmeC5saW5lU3R5bGUoNCwgMHgwYjE1MjgsIDAuODUpO1xuICAgICAgICB2aXMucmluZ0dmeC5zdHJva2VDaXJjbGUoMCwgMCwgcik7XG5cbiAgICAgICAgLy8gUHJvZ3Jlc3MgYXJjXG4gICAgICAgIGlmIChyYXRpbyA+IDApIHtcbiAgICAgICAgICB2aXMucmluZ0dmeC5saW5lU3R5bGUoNCwgY3AuYnJhbmNoRXN0YWJsaXNoZWQgPyAweDRmZDFjNSA6IDB4ZjJjOTRjLCAxKTtcbiAgICAgICAgICB2aXMucmluZ0dmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgICB2aXMucmluZ0dmeC5hcmMoXG4gICAgICAgICAgICAwLFxuICAgICAgICAgICAgMCxcbiAgICAgICAgICAgIHIsXG4gICAgICAgICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAgICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHJhdGlvLFxuICAgICAgICAgICAgZmFsc2VcbiAgICAgICAgICApO1xuICAgICAgICAgIHZpcy5yaW5nR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHZpcy5zdGFyVGV4dC5zZXRWaXNpYmxlKGNwLmJyYW5jaEVzdGFibGlzaGVkKTtcblxuICAgICAgICBpZiAoY3AuYnJhbmNoRXN0YWJsaXNoZWQpIHtcbiAgICAgICAgICB2aXMuc3RhdHVzVGV4dFxuICAgICAgICAgICAgLnNldFRleHQoJ0JyYW5jaCBBY3RpdmUnKVxuICAgICAgICAgICAgLnNldENvbG9yKCcjNEZEMUM1JylcbiAgICAgICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB9IGVsc2UgaWYgKGNwLmFsbG9jYXRlZFRyYWlucyA+IDAgfHwgY3AuYWxsb2NhdGVkSW5rID4gMCkge1xuICAgICAgICAgIHZpcy5zdGF0dXNUZXh0XG4gICAgICAgICAgICAuc2V0VGV4dChgXHVEODNEXHVERTgyJHtjcC5hbGxvY2F0ZWRUcmFpbnN9IFx1RDgzRFx1REQ4QiR7Y3AuYWxsb2NhdGVkSW5rfWApXG4gICAgICAgICAgICAuc2V0Q29sb3IoJyNGMkM5NEMnKVxuICAgICAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHZpcy5zdGF0dXNUZXh0XG4gICAgICAgICAgICAuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHJhdGlvICogMTAwKX0lYClcbiAgICAgICAgICAgIC5zZXRDb2xvcignI0Y3RjFFMycpXG4gICAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheURpc3BhdGNoQW5pbWF0aW9uKHJlcG9ydDogVHVyblJlcG9ydCk6IHZvaWQge1xuICAgIC8vIFNwYXduIG1vdmluZyB0cmFpbnMgYWxvbmcgZXZlcnkgY29ycmlkb3IgdGhhdCBoYWQgdHJhaW5zIG9yIGluayBkaXNwYXRjaGVkXG4gICAgZm9yIChjb25zdCBvdXRjb21lIG9mIHJlcG9ydC5vdXRjb21lcykge1xuICAgICAgY29uc3QgZGVmID0gUkFJTF9DT1JSSURPUlMuZmluZCgoYykgPT4gYy5pZCA9PT0gb3V0Y29tZS5jb3JyaWRvcklkKTtcbiAgICAgIGlmICghZGVmKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGN1cnZlID0gdGhpcy5idWlsZENvcnJpZG9yQ3VydmUoZGVmKTtcblxuICAgICAgaWYgKG91dGNvbWUudHJhaW5zU2VudCA+IDAgfHwgb3V0Y29tZS5pbmtTZW50ID4gMCkge1xuICAgICAgICBjb25zdCBzcCA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKDAsIDAsIG91dGNvbWUudHJhaW5zU2VudCA+IDAgPyAnc3RlYW1fdHJhaW4nIDogJ3ByaW50aW5nX3ByZXNzJylcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAgIC5zZXREZXB0aCgxNCk7XG4gICAgICAgIGlmIChvdXRjb21lLnRyYWluc1NlbnQgPiAwKSB7XG4gICAgICAgICAgc3Auc2V0RGlzcGxheVNpemUoNTgsIDE1KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzcC5zZXREaXNwbGF5U2l6ZSgyOCwgMjgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudHJhaW5Bbmltcy5wdXNoKHtcbiAgICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICAgIGN1cnZlLFxuICAgICAgICAgIHQ6IDAsXG4gICAgICAgICAgc3BlZWQ6IDAuODUsXG4gICAgICAgICAgbG9vcGluZzogZmFsc2UsXG4gICAgICAgICAgc3BhcmtUaW1lcjogMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEZsb2F0aW5nIHdvcmxkLXNwYWNlIGZlZWRiYWNrIGF0IGRlc3RpbmF0aW9uIGNpdHlcbiAgICAgIGNvbnN0IGRlc3RDaXR5ID0gZ2V0Q2l0eUJ5SWQoZGVmLnRvQ2l0eUlkKTtcbiAgICAgIGNvbnN0IGRlc3RQb3MgPSB0aGlzLm1hcFRvU2NyZWVuKGRlc3RDaXR5LnUsIGRlc3RDaXR5LnYpO1xuXG4gICAgICBpZiAob3V0Y29tZS5icmFuY2hKdXN0RXN0YWJsaXNoZWQpIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChkZXN0UG9zLngsIGRlc3RQb3MueSAtIDQyLCAnXHUyNjA1IEJyYW5jaCBFc3RhYmxpc2hlZCEnLCAnIzRGRDFDNScpO1xuICAgICAgfSBlbHNlIGlmIChvdXRjb21lLm11dHVhbEFpZEhlbHBlZCkge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAgIGRlc3RQb3MueCxcbiAgICAgICAgICBkZXN0UG9zLnkgLSA0MCxcbiAgICAgICAgICBgTXV0dWFsIEFpZCArJHtvdXRjb21lLm11dHVhbEFpZEJvbnVzfWAsXG4gICAgICAgICAgJyNGMkM5NEMnXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKG91dGNvbWUucHJvZ3Jlc3NBZGRlZCA+IDApIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICBkZXN0UG9zLngsXG4gICAgICAgICAgZGVzdFBvcy55IC0gMzYsXG4gICAgICAgICAgYCske291dGNvbWUucHJvZ3Jlc3NBZGRlZH0gUHJvZ3Jlc3NgLFxuICAgICAgICAgICcjRjdGMUUzJ1xuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtZXNzYWdlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdBdGxhc1NlcmlmLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxMSwyMSw0MCwwLjkyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSAzNCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDE1MDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvciA9IDB4ZjJjOTRjKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3BhcmtzLmxlbmd0aCA+IDQ4KSByZXR1cm47XG4gICAgY29uc3QgZ2Z4ID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoeCwgeSwgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuOCwgMy40KSwgY29sb3IsIDAuOSlcbiAgICAgIC5zZXREZXB0aCg3KTtcbiAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgIGdmeCxcbiAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTE0LCAxNCksXG4gICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xOCwgLTQpLFxuICAgICAgbGlmZTogMC40NSxcbiAgICAgIG1heExpZmU6IDAuNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuZ3NtKSB7XG4gICAgICB0aGlzLmdzbS5zdGVwKGR0KTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgY29tcGFzcyByb3RhdGlvblxuICAgIGlmICh0aGlzLmNvbXBhc3MpIHtcbiAgICAgIHRoaXMuY29tcGFzcy5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjQpICogMC4wOCk7XG4gICAgfVxuXG4gICAgLy8gUHVsc2UgcmluZyBhcm91bmQgc2VsZWN0ZWQgY2l0eSBvciBUdXRvcmlhbCBTdGVwIDEgdGFyZ2V0IChDaGljYWdvKVxuICAgIHRoaXMucHVsc2VHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5nc20pIHtcbiAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdzbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgbGV0IHRhcmdldENpdHlJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgICAgIGlmIChzbmFwLnR1dG9yaWFsU3RlcCA9PT0gJ3NlbGVjdF9jb3JyaWRvcicpIHtcbiAgICAgICAgICB0YXJnZXRDaXR5SWQgPSAnY2hpY2Fnbyc7XG4gICAgICAgIH0gZWxzZSBpZiAoc25hcC5zZWxlY3RlZENvcnJpZG9ySWQpIHtcbiAgICAgICAgICBjb25zdCBkZWYgPSBSQUlMX0NPUlJJRE9SUy5maW5kKChjKSA9PiBjLmlkID09PSBzbmFwLnNlbGVjdGVkQ29ycmlkb3JJZCk7XG4gICAgICAgICAgdGFyZ2V0Q2l0eUlkID0gZGVmID8gZGVmLnRvQ2l0eUlkIDogbnVsbDtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGFyZ2V0Q2l0eUlkKSB7XG4gICAgICAgICAgY29uc3QgdmlzID0gdGhpcy5jaXR5VmlzdWFscy5nZXQodGFyZ2V0Q2l0eUlkKTtcbiAgICAgICAgICBpZiAodmlzKSB7XG4gICAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUuMik7XG4gICAgICAgICAgICBjb25zdCByYWRpdXMgPSB2aXMuc3ByaXRlLmRpc3BsYXlXaWR0aCAqICgwLjY0ICsgcHVsc2UgKiAwLjIyKTtcbiAgICAgICAgICAgIHRoaXMucHVsc2VHZngubGluZVN0eWxlKDMsIDB4ZjJjOTRjLCAwLjg1IC0gcHVsc2UgKiAwLjQ1KTtcbiAgICAgICAgICAgIHRoaXMucHVsc2VHZnguc3Ryb2tlQ2lyY2xlKHZpcy5jb250YWluZXIueCwgdmlzLmNvbnRhaW5lci55LCByYWRpdXMpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhbWJpZW50IHRyYWluc1xuICAgIGZvciAoY29uc3QgYW5pbSBvZiB0aGlzLmFtYmllbnRUcmFpbnMpIHtcbiAgICAgIGlmICghYW5pbS5zcHJpdGUudmlzaWJsZSkgY29udGludWU7XG4gICAgICB0aGlzLnN0ZXBUcmFpbkFuaW0oYW5pbSwgZHQpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhY3RpdmUgZGlzcGF0Y2ggdHJhaW5zXG4gICAgZm9yIChsZXQgaSA9IHRoaXMudHJhaW5Bbmltcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYW5pbSA9IHRoaXMudHJhaW5Bbmltc1tpXTtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLnN0ZXBUcmFpbkFuaW0oYW5pbSwgZHQpO1xuICAgICAgaWYgKGRvbmUpIHtcbiAgICAgICAgYW5pbS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnRyYWluQW5pbXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBnb2xkZW4gc3RlYW0gc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHtcbiAgICAgICAgcy5nZnguZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcy5nZngueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLmdmeC55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMuZ2Z4LnNldEFscGhhKHMubGlmZSAvIHMubWF4TGlmZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwVHJhaW5BbmltKGFuaW06IEFjdGl2ZVRyYWluQW5pbSwgZHQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGFuaW0udCArPSBhbmltLnNwZWVkICogZHQ7XG4gICAgaWYgKGFuaW0udCA+PSAxKSB7XG4gICAgICBpZiAoYW5pbS5sb29waW5nKSB7XG4gICAgICAgIGFuaW0udCA9IGFuaW0udCAlIDE7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgY29uc3QgcHQgPSBhbmltLmN1cnZlLmdldFBvaW50KGFuaW0udCk7XG4gICAgY29uc3QgdGFuID0gYW5pbS5jdXJ2ZS5nZXRUYW5nZW50KGFuaW0udCk7XG4gICAgYW5pbS5zcHJpdGUuc2V0UG9zaXRpb24ocHQueCwgcHQueSk7XG5cbiAgICAvLyBPcmllbnQgbG9jb21vdGl2ZSBhbG9uZyByb3V0ZSB3aXRob3V0IHR1cm5pbmcgdXBzaWRlIGRvd25cbiAgICBpZiAoYW5pbS5zcHJpdGUudGV4dHVyZS5rZXkgPT09ICdzdGVhbV90cmFpbicpIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMih0YW4ueSwgdGFuLngpO1xuICAgICAgaWYgKHRhbi54IDwgMCkge1xuICAgICAgICBhbmltLnNwcml0ZS5zZXRGbGlwWCh0cnVlKTtcbiAgICAgICAgYW5pbS5zcHJpdGUuc2V0Um90YXRpb24oYW5nbGUgLSBNYXRoLlBJKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFuaW0uc3ByaXRlLnNldEZsaXBYKGZhbHNlKTtcbiAgICAgICAgYW5pbS5zcHJpdGUuc2V0Um90YXRpb24oYW5nbGUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGFuaW0uc3BhcmtUaW1lciArPSBkdDtcbiAgICBpZiAoYW5pbS5zcGFya1RpbWVyID4gMC4wOCkge1xuICAgICAgYW5pbS5zcGFya1RpbWVyID0gMDtcbiAgICAgIHRoaXMuc3Bhd25TcGFyayhwdC54LCBwdC55LCAweGYyYzk0Yyk7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ2l0eU5vZGUsXG4gIEV4cGxhbmF0aW9uQ29udGVudCxcbiAgR2xvc3NhcnlUZXJtLFxuICBSYWlsQ29ycmlkb3IsXG4gIFNob3djYXNlV29yayxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0lUSUVTOiBDaXR5Tm9kZVtdID0gW1xuICAvLyBTb3V0aGVybiBPcmlnaW4gSHVic1xuICB7XG4gICAgaWQ6ICdtaXNzaXNzaXBwaV9kZWx0YScsXG4gICAgbmFtZTogJ01pc3Npc3NpcHBpIERlbHRhJyxcbiAgICBzaG9ydE5hbWU6ICdNaXNzaXNzaXBwaSBEZWx0YScsXG4gICAga2luZDogJ29yaWdpbicsXG4gICAgdTogMC41OSxcbiAgICB2OiAwLjY1LFxuICAgIHJlZ2lvbkxhYmVsOiAnU291dGhlcm4gT3JpZ2luIEh1YicsXG4gICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAnVGhvdXNhbmRzIG9mIGZhbWlsaWVzIGJvYXJkZWQgbm9ydGhib3VuZCBJbGxpbm9pcyBDZW50cmFsIHRyYWlucyBmcm9tIERlbHRhIGRlcG90cyBzZWVraW5nIGluZHVzdHJpYWwgam9icywgdm90aW5nIHJpZ2h0cywgYW5kIGJldHRlciBzY2hvb2xzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2F0bGFudGEnLFxuICAgIG5hbWU6ICdBdGxhbnRhJyxcbiAgICBzaG9ydE5hbWU6ICdBdGxhbnRhJyxcbiAgICBraW5kOiAnb3JpZ2luJyxcbiAgICB1OiAwLjY4NSxcbiAgICB2OiAwLjYzNSxcbiAgICByZWdpb25MYWJlbDogJ1NvdXRoZXJuIE9yaWdpbiBIdWInLFxuICAgIGhpc3RvcmljYWxOb3RlOlxuICAgICAgJ0EgbWFqb3IgcmFpbCBqdW5jdGlvbiB3aGVyZSBTb3V0aGVybiBmYW1pbGllcyBjb25uZWN0ZWQgdG8gQXRsYW50aWMgQ29hc3QgdHJhaW5zIGJvdW5kIGZvciBXYXNoaW5ndG9uLCBQaGlsYWRlbHBoaWEsIGFuZCBIYXJsZW0uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmV3X29ybGVhbnMnLFxuICAgIG5hbWU6ICdOZXcgT3JsZWFucycsXG4gICAgc2hvcnROYW1lOiAnTmV3IE9ybGVhbnMnLFxuICAgIGtpbmQ6ICdvcmlnaW4nLFxuICAgIHU6IDAuNTksXG4gICAgdjogMC43NDUsXG4gICAgcmVnaW9uTGFiZWw6ICdTb3V0aGVybiBPcmlnaW4gSHViJyxcbiAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICdCaXJ0aHBsYWNlIG9mIGpheno7IG11c2ljaWFucyBhbmQgZmFtaWxpZXMgdHJhdmVsZWQgYm90aCBub3J0aCB0b3dhcmQgRGV0cm9pdCBhbmQgd2VzdCBhbG9uZyB0aGUgU291dGhlcm4gUGFjaWZpYyB0b3dhcmQgTG9zIEFuZ2VsZXMuJyxcbiAgfSxcblxuICAvLyBOb3J0aGVybiAmIFdlc3Rlcm4gRGVzdGluYXRpb24gQ2l0aWVzXG4gIHtcbiAgICBpZDogJ2NoaWNhZ28nLFxuICAgIG5hbWU6ICdDaGljYWdvJyxcbiAgICBzaG9ydE5hbWU6ICdDaGljYWdvJyxcbiAgICBraW5kOiAnZGVzdGluYXRpb24nLFxuICAgIHU6IDAuNjE1LFxuICAgIHY6IDAuNDA1LFxuICAgIHJlZ2lvbkxhYmVsOiAnTWlkd2VzdCBEZXN0aW5hdGlvbicsXG4gICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAnSG9tZSB0byB0aGUgQmxhY2sgTWV0cm9wb2xpcyAoQnJvbnpldmlsbGUpIGFuZCB0aGUgQ2hpY2FnbyBEZWZlbmRlciwgd2hvc2UgUHVsbG1hbiBwb3J0ZXIgbmV0d29yayBjYXJyaWVkIGpvYiBsaXN0aW5ncyBhbmQgbGV0dGVycyBhY3Jvc3MgdGhlIFNvdXRoLicsXG4gICAgbWlsZXN0b25lR29hbDogODAsXG4gICAgYmFzZVRyYWluRGVtYW5kOiAyLFxuICAgIGJhc2VJbmtEZW1hbmQ6IDEsXG4gICAgYnJhbmNoUmV3YXJkVGV4dDogJysxIFRyYWluIENhciBjYXBhY2l0eSAmIHVubG9ja3MgR3JlYXQgTGFrZXMgQ29ycmlkb3InLFxuICAgIGJyYW5jaFJld2FyZFR5cGU6ICd0cmFpbicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hhcmxlbScsXG4gICAgbmFtZTogJ0hhcmxlbSAvIE5ldyBZb3JrJyxcbiAgICBzaG9ydE5hbWU6ICdIYXJsZW0sIE5ZJyxcbiAgICBraW5kOiAnZGVzdGluYXRpb24nLFxuICAgIHU6IDAuNzg1LFxuICAgIHY6IDAuNDE1LFxuICAgIHJlZ2lvbkxhYmVsOiAnRWFzdCBDb2FzdCBEZXN0aW5hdGlvbicsXG4gICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAnVGhlIHZpYnJhbnQgaGVhcnQgb2YgdGhlIEhhcmxlbSBSZW5haXNzYW5jZSwgd2hlcmUgcG9ldHMsIG5vdmVsaXN0cywgamF6eiBiYW5kcywgYW5kIGNpdmljIGluc3RpdHV0aW9ucyByZXNoYXBlZCBBbWVyaWNhbiBjdWx0dXJlLicsXG4gICAgbWlsZXN0b25lR29hbDogODUsXG4gICAgYmFzZVRyYWluRGVtYW5kOiAyLFxuICAgIGJhc2VJbmtEZW1hbmQ6IDIsXG4gICAgYnJhbmNoUmV3YXJkVGV4dDogJysxIFByZXNzIEluayBjYXBhY2l0eSAmIGJvb3N0cyBTaG93Y2FzZSBDdWx0dXJhbCBSZWFjaCcsXG4gICAgYnJhbmNoUmV3YXJkVHlwZTogJ2luaycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RldHJvaXQnLFxuICAgIG5hbWU6ICdEZXRyb2l0JyxcbiAgICBzaG9ydE5hbWU6ICdEZXRyb2l0JyxcbiAgICBraW5kOiAnZGVzdGluYXRpb24nLFxuICAgIHU6IDAuNjgyLFxuICAgIHY6IDAuMzg4LFxuICAgIHJlZ2lvbkxhYmVsOiAnR3JlYXQgTGFrZXMgRGVzdGluYXRpb24nLFxuICAgIGhpc3RvcmljYWxOb3RlOlxuICAgICAgJ0Jvb21pbmcgYXV0byBmYWN0b3JpZXMgZHJldyBza2lsbGVkIHdvcmtlcnMgYW5kIGZhbWlsaWVzIHdobyBidWlsdCB0aHJpdmluZyBuZWlnaGJvcmhvb2RzLCBjaHVyY2hlcywgYW5kIG11dHVhbC1haWQgbGVhZ3Vlcy4nLFxuICAgIG1pbGVzdG9uZUdvYWw6IDk1LFxuICAgIGJhc2VUcmFpbkRlbWFuZDogMixcbiAgICBiYXNlSW5rRGVtYW5kOiAxLFxuICAgIGJyYW5jaFJld2FyZFRleHQ6ICcrMSBUcmFpbiBDYXIgY2FwYWNpdHkgJiB1bmxvY2tzIFdlc3Rlcm4gQ29ycmlkb3InLFxuICAgIGJyYW5jaFJld2FyZFR5cGU6ICd0cmFpbicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvc19hbmdlbGVzJyxcbiAgICBuYW1lOiAnTG9zIEFuZ2VsZXMnLFxuICAgIHNob3J0TmFtZTogJ0xvcyBBbmdlbGVzJyxcbiAgICBraW5kOiAnZGVzdGluYXRpb24nLFxuICAgIHU6IDAuMjIsXG4gICAgdjogMC42MTUsXG4gICAgcmVnaW9uTGFiZWw6ICdXZXN0IENvYXN0IERlc3RpbmF0aW9uJyxcbiAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICdEdXJpbmcgdGhlIFNlY29uZCBHcmVhdCBNaWdyYXRpb24sIENlbnRyYWwgQXZlbnVlIGJlY2FtZSBhIFdlc3QgQ29hc3QgYmVhY29uIGZvciBqYXp6LCBCbGFjay1vd25lZCBidXNpbmVzc2VzLCBhbmQgam91cm5hbGlzbS4nLFxuICAgIG1pbGVzdG9uZUdvYWw6IDEwMCxcbiAgICBiYXNlVHJhaW5EZW1hbmQ6IDMsXG4gICAgYmFzZUlua0RlbWFuZDogMixcbiAgICBicmFuY2hSZXdhcmRUZXh0OiAnKzEgVHJhaW4gQ2FyICYgKzEgUHJlc3MgSW5rIChGdWxsIE5hdGlvbmFsIE5ldHdvcmspJyxcbiAgICBicmFuY2hSZXdhcmRUeXBlOiAnYm90aCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUkFJTF9DT1JSSURPUlM6IFJhaWxDb3JyaWRvcltdID0gW1xuICB7XG4gICAgaWQ6ICdpbGxpbm9pc19jZW50cmFsJyxcbiAgICBuYW1lOiAnSWxsaW5vaXMgQ2VudHJhbCBMaW5lJyxcbiAgICBmcm9tQ2l0eUlkOiAnbWlzc2lzc2lwcGlfZGVsdGEnLFxuICAgIHRvQ2l0eUlkOiAnY2hpY2FnbycsXG4gICAgY3VydmVPZmZzZXRVOiAtMC4wMjUsXG4gICAgY3VydmVPZmZzZXRWOiAtMC4wMSxcbiAgICB1bmxvY2tCcmFuY2hlc1JlcXVpcmVkOiAwLFxuICAgIGhpc3RvcmljYWxTdW1tYXJ5OlxuICAgICAgJ1RoZSBmYW1lZCBzdGVlbCBoaWdod2F5IGxpbmtpbmcgdGhlIE1pc3Npc3NpcHBpIERlbHRhIGRpcmVjdGx5IHRvIENoaWNhZ29cdTIwMTlzIFNvdXRoIFNpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXRsYW50aWNfY29hc3QnLFxuICAgIG5hbWU6ICdBdGxhbnRpYyBDb2FzdCBDb3JyaWRvcicsXG4gICAgZnJvbUNpdHlJZDogJ2F0bGFudGEnLFxuICAgIHRvQ2l0eUlkOiAnaGFybGVtJyxcbiAgICBjdXJ2ZU9mZnNldFU6IDAuMDQsXG4gICAgY3VydmVPZmZzZXRWOiAwLjAyLFxuICAgIHVubG9ja0JyYW5jaGVzUmVxdWlyZWQ6IDAsXG4gICAgaGlzdG9yaWNhbFN1bW1hcnk6XG4gICAgICAnQ2FycmllZCBmYW1pbGllcywgc2Nob2xhcnMsIGFuZCBhcnRpc3RzIGZyb20gR2VvcmdpYSBhbmQgdGhlIENhcm9saW5hcyBzdHJhaWdodCBpbnRvIEhhcmxlbS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdncmVhdF9sYWtlcycsXG4gICAgbmFtZTogJ0dyZWF0IExha2VzIEV4cHJlc3MnLFxuICAgIGZyb21DaXR5SWQ6ICduZXdfb3JsZWFucycsXG4gICAgdG9DaXR5SWQ6ICdkZXRyb2l0JyxcbiAgICBjdXJ2ZU9mZnNldFU6IDAuMDMsXG4gICAgY3VydmVPZmZzZXRWOiAtMC4wMixcbiAgICB1bmxvY2tCcmFuY2hlc1JlcXVpcmVkOiAxLFxuICAgIHVubG9ja1R1cm5GYWxsYmFjazogNCxcbiAgICBoaXN0b3JpY2FsU3VtbWFyeTpcbiAgICAgICdDb25uZWN0ZWQgR3VsZiBDb2FzdCBjb21tdW5pdGllcyB0byBEZXRyb2l0XHUyMDE5cyBib29taW5nIGZhY3RvcmllcyBhbmQgdmlicmFudCBtdXNpYyBoYWxscy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb3V0aGVybl9wYWNpZmljJyxcbiAgICBuYW1lOiAnU291dGhlcm4gUGFjaWZpYyBTdW5zZXQnLFxuICAgIGZyb21DaXR5SWQ6ICduZXdfb3JsZWFucycsXG4gICAgdG9DaXR5SWQ6ICdsb3NfYW5nZWxlcycsXG4gICAgY3VydmVPZmZzZXRVOiAtMC4wMixcbiAgICBjdXJ2ZU9mZnNldFY6IDAuMDgsXG4gICAgdW5sb2NrQnJhbmNoZXNSZXF1aXJlZDogMixcbiAgICB1bmxvY2tUdXJuRmFsbGJhY2s6IDYsXG4gICAgaGlzdG9yaWNhbFN1bW1hcnk6XG4gICAgICAnT3BlbmVkIHRoZSBXZXN0ZXJuIHdhdmUgb2YgdGhlIEdyZWF0IE1pZ3JhdGlvbiwgbGlua2luZyBMb3Vpc2lhbmEgYW5kIFRleGFzIHRvIExvcyBBbmdlbGVzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU0hPV0NBU0VfV09SS1M6IFNob3djYXNlV29ya1tdID0gW1xuICB7XG4gICAgaWQ6ICdjaGljYWdvX2RlZmVuZGVyJyxcbiAgICB0aXRsZTogJ1RoZSBDaGljYWdvIERlZmVuZGVyJyxcbiAgICBjcmVhdG9yOiAnUm9iZXJ0IFMuIEFiYm90dCAmIFB1bGxtYW4gUG9ydGVycycsXG4gICAgY2F0ZWdvcnk6ICdKb3VybmFsaXNtJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcHJpbnRpbmdfcHJlc3MucG5nJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdBIG5hdGlvbmFsIEJsYWNrLW93bmVkIG5ld3NwYXBlciB0aGF0IHB1Ymxpc2hlZCByYWlsIHNjaGVkdWxlcywgam9iIG9wZW5pbmdzLCBhbmQgZmFtaWx5IG5vdGljZXNcdTIwMTRjYXJyaWVkIGludG8gU291dGhlcm4gdG93bnMgYnkgUHVsbG1hbiBzbGVlcGluZy1jYXIgcG9ydGVycy4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnU2hvd3MgaG93IGluZGVwZW5kZW50IGpvdXJuYWxpc20gYWN0cyBhcyBhbiBpbmZvcm1hdGlvbiBuZXR3b3JrIGNvbm5lY3RpbmcgZmFtaWxpZXMgYWNyb3NzIGh1bmRyZWRzIG9mIG1pbGVzLicsXG4gICAgcmVxdWlyZWRCcmFuY2hlczogMCxcbiAgICBpbmtDb3N0OiAxLFxuICAgIHJlYWNoQm9udXM6IDEyMCxcbiAgICBwZXJrTGFiZWw6ICcrMSBQcmVzcyBJbmsgY2FwYWNpdHkgZWFjaCB0dXJuJyxcbiAgICBwZXJrVHlwZTogJ2lua19jYXAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3ZWFyeV9ibHVlcycsXG4gICAgdGl0bGU6ICdUaGUgV2VhcnkgQmx1ZXMnLFxuICAgIGNyZWF0b3I6ICdMYW5nc3RvbiBIdWdoZXMnLFxuICAgIGNhdGVnb3J5OiAnTGl0ZXJhdHVyZScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2hhcmxlbV9saXQucG5nJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdHcm91bmRicmVha2luZyBqYXp6LWluZmxlY3RlZCBwb2V0cnkgdGhhdCBjZWxlYnJhdGVkIGV2ZXJ5ZGF5IEJsYWNrIHZvaWNlcywgcmVzaWxpZW5jZSwgYW5kIHRoZSByaHl0aG1zIG9mIExlbm94IEF2ZW51ZSBpbiBIYXJsZW0uJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0Nvbm5lY3RzIHdyaXR0ZW4gbGl0ZXJhdHVyZSBkaXJlY3RseSB0byBzcG9rZW4gcmh5dGhtIGFuZCBjb21tdW5pdHkgaWRlbnRpdHkuJyxcbiAgICByZXF1aXJlZEJyYW5jaGVzOiAxLFxuICAgIGlua0Nvc3Q6IDEsXG4gICAgcmVhY2hCb251czogMTYwLFxuICAgIHBlcmtMYWJlbDogJysyNSBDdWx0dXJhbCBSZWFjaCBib251cyBldmVyeSB0dXJuJyxcbiAgICBwZXJrVHlwZTogJ3JlYWNoX3Blcl90dXJuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGFybGVtX2phenonLFxuICAgIHRpdGxlOiAnSGFybGVtIFN0cmlkZSAmIEJpZyBCYW5kIEphenonLFxuICAgIGNyZWF0b3I6ICdTYXZveSBCYWxscm9vbSAmIFJlbmFpc3NhbmNlIEVuc2VtYmxlcycsXG4gICAgY2F0ZWdvcnk6ICdNdXNpYycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2hhcmxlbV9qYXp6LnBuZycsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnTXVzaWNpYW5zIG1pZ3JhdGluZyBmcm9tIE5ldyBPcmxlYW5zIGFuZCB0aGUgRGVsdGEgYmxlbmRlZCBibHVlcywgcmFndGltZSwgYW5kIGJyYXNzIGltcHJvdmlzYXRpb24gaW50byBhIHNvdW5kIGhlYXJkIGFyb3VuZCB0aGUgd29ybGQuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0lsbHVzdHJhdGVzIGhvdyBtaWdyYXRpb24gbWl4ZXMgcmVnaW9uYWwgdHJhZGl0aW9ucyB0byBpbnZlbnQgbmV3IGN1bHR1cmFsIGFydCBmb3Jtcy4nLFxuICAgIHJlcXVpcmVkQnJhbmNoZXM6IDEsXG4gICAgaW5rQ29zdDogMixcbiAgICByZWFjaEJvbnVzOiAxODAsXG4gICAgcGVya0xhYmVsOiAnKzEgVHJhaW4gQ2FyIGNhcGFjaXR5IGVhY2ggdHVybicsXG4gICAgcGVya1R5cGU6ICd0cmFpbl9jYXAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aGVpcl9leWVzJyxcbiAgICB0aXRsZTogJ1RoZWlyIEV5ZXMgV2VyZSBXYXRjaGluZyBHb2QnLFxuICAgIGNyZWF0b3I6ICdab3JhIE5lYWxlIEh1cnN0b24nLFxuICAgIGNhdGVnb3J5OiAnTGl0ZXJhdHVyZScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2hhcmxlbV9saXQucG5nJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdBbiBhY2NsYWltZWQgbm92ZWwgYW5kIGFudGhyb3BvbG9naWNhbCBjZWxlYnJhdGlvbiBvZiBTb3V0aGVybiBmb2xrbG9yZSwgZGlhbGVjdCwgYW5kIHNlbGYtZGV0ZXJtaW5hdGlvbiByb290ZWQgaW4gSHVyc3Rvblx1MjAxOXMgZmllbGR3b3JrLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdEZW1vbnN0cmF0ZXMgd2h5IHByZXNlcnZpbmcgb3JhbCBoaXN0b3J5IGFuZCBsb2NhbCBkaWFsZWN0cyBtYXR0ZXJzIGluIGhpc3RvcmljYWwgYXJjaGl2ZXMuJyxcbiAgICByZXF1aXJlZEJyYW5jaGVzOiAyLFxuICAgIGlua0Nvc3Q6IDIsXG4gICAgcmVhY2hCb251czogMjEwLFxuICAgIHBlcmtMYWJlbDogJysyMCUgQ2l0eSBNaWxlc3RvbmUgcHJvZ3Jlc3Mgb24gaW5rZWQgcm91dGVzJyxcbiAgICBwZXJrVHlwZTogJ21vcmFsZV9ib29zdCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyaXNpc19vcHBvcnR1bml0eScsXG4gICAgdGl0bGU6ICdUaGUgQ3Jpc2lzICYgT3Bwb3J0dW5pdHknLFxuICAgIGNyZWF0b3I6ICdIYXJsZW0gTGl0ZXJhcnkgTWFnYXppbmVzJyxcbiAgICBjYXRlZ29yeTogJ0pvdXJuYWxpc20nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9wcmludGluZ19wcmVzcy5wbmcnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0NpdmljIG1hZ2F6aW5lcyB0aGF0IGhvc3RlZCBsaXRlcmFyeSBjb250ZXN0cywgcHVibGlzaGVkIGVtZXJnaW5nIEJsYWNrIHBvZXRzIGFuZCBlc3NheWlzdHMsIGFuZCBkb2N1bWVudGVkIGNpdmlsIHJpZ2h0cyBtaWxlc3RvbmVzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdIaWdobGlnaHRzIGhvdyBjb21tdW5pdHktcnVuIHB1YmxpY2F0aW9ucyBtZW50b3IgYW5kIGxhdW5jaCBuZXcgZ2VuZXJhdGlvbnMgb2YgY3JlYXRvcnMuJyxcbiAgICByZXF1aXJlZEJyYW5jaGVzOiAyLFxuICAgIGlua0Nvc3Q6IDEsXG4gICAgcmVhY2hCb251czogMTkwLFxuICAgIHBlcmtMYWJlbDogJysxIFByZXNzIEluayBjYXBhY2l0eSBlYWNoIHR1cm4nLFxuICAgIHBlcmtUeXBlOiAnaW5rX2NhcCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21pZ3JhdGlvbl9zZXJpZXMnLFxuICAgIHRpdGxlOiAnR3JlYXQgTWlncmF0aW9uIFZpc3VhbCBDaHJvbmljbGVzJyxcbiAgICBjcmVhdG9yOiAnSGFybGVtIFN0dWRpbyBTdG9yeXRlbGxlcnMnLFxuICAgIGNhdGVnb3J5OiAnVmlzdWFsIEFydCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2NpdHlfaHViX25vcnRoLnBuZycsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQm9sZCBuYXJyYXRpdmUgcGFuZWwgcGFpbnRpbmdzIGNhcHR1cmluZyBjcm93ZGVkIHRyYWluIHN0YXRpb25zLCBub3J0aGVybiBmYWN0b3JpZXMsIHNjaG9vbHJvb21zLCBhbmQgdGhlIGRldGVybWluYXRpb24gb2Ygc2l4IG1pbGxpb24gdHJhdmVsZXJzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdTaG93cyBob3cgdmlzdWFsIHN0b3J5dGVsbGluZyBoZWxwcyBzdHVkZW50cyBhbmQgZmFtaWxpZXMgdW5kZXJzdGFuZCBjb21wbGV4IGhpc3RvcnkgYXQgYSBnbGFuY2UuJyxcbiAgICByZXF1aXJlZEJyYW5jaGVzOiAzLFxuICAgIGlua0Nvc3Q6IDIsXG4gICAgcmVhY2hCb251czogMjYwLFxuICAgIHBlcmtMYWJlbDogJyszNSBDdWx0dXJhbCBSZWFjaCBib251cyBldmVyeSB0dXJuJyxcbiAgICBwZXJrVHlwZTogJ3JlYWNoX3Blcl90dXJuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9URVJNUzogR2xvc3NhcnlUZXJtW10gPSBbXG4gIHtcbiAgICBpZDogJ2dyZWF0X21pZ3JhdGlvbicsXG4gICAgdGVybTogJ0dyZWF0IE1pZ3JhdGlvbicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgbW92ZW1lbnQgb2YgYWJvdXQgc2l4IG1pbGxpb24gQmxhY2sgQW1lcmljYW5zIGZyb20gdGhlIHJ1cmFsIFNvdXRoZXJuIFVuaXRlZCBTdGF0ZXMgdG8gTm9ydGhlcm4sIE1pZHdlc3Rlcm4sIGFuZCBXZXN0ZXJuIGNpdGllcyBiZXR3ZWVuIDE5MTYgYW5kIDE5NzAuJyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ0ZhbWlsaWVzIG1vdmVkIHRvIGVzY2FwZSBKaW0gQ3JvdyBzZWdyZWdhdGlvbiwgc2VlayBiZXR0ZXItcGF5aW5nIGpvYnMsIGFuZCBnYWluIGVkdWNhdGlvbmFsIGFuZCB2b3Rpbmcgb3Bwb3J0dW5pdGllcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyYWlsX2NvcnJpZG9yJyxcbiAgICB0ZXJtOiAnUmFpbCBDb3JyaWRvcicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIG1haW4gdHJhaW4gcm91dGUgY29ubmVjdGluZyBTb3V0aGVybiBkZXBhcnR1cmUgdG93bnMgdG8gc3BlY2lmaWMgTm9ydGhlcm4gb3IgV2VzdGVybiBjaXRpZXMuJyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ0JlY2F1c2UgcmFpbCBsaW5lcyByYW4gc3RyYWlnaHQgbm9ydGggb3Igd2VzdCwgcGVvcGxlIGZyb20gTWlzc2lzc2lwcGkgb2Z0ZW4gc2V0dGxlZCBpbiBDaGljYWdvLCB3aGlsZSBwZW9wbGUgZnJvbSBHZW9yZ2lhIG9mdGVuIG1vdmVkIHRvIEhhcmxlbS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkaXNwYXRjaCcsXG4gICAgdGVybTogJ1ByaW50aW5nIFByZXNzIERpc3BhdGNoJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgbmV3c3BhcGVyIGVkaXRpb24gb3IgYnVsbGV0aW4gcHJpbnRlZCBhbmQgc2VudCBhbG9uZyByYWlsIGxpbmVzIHRvIHNoYXJlIGpvYiBvcGVuaW5ncywgaG91c2luZyBhZHZpY2UsIGFuZCBmYW1pbHkgbmV3cy4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnUGFwZXJzIGxpa2UgdGhlIENoaWNhZ28gRGVmZW5kZXIgaGVscGVkIGZhbWlsaWVzIGNvb3JkaW5hdGUgdHJhdmVsIGFuZCBzdGF5IGNvbm5lY3RlZCBhY3Jvc3MgcmVnaW9ucy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtdXR1YWxfYWlkJyxcbiAgICB0ZXJtOiAnTXV0dWFsIEFpZCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdOZWlnaGJvcnMgYW5kIGxvY2FsIGNvbW11bml0eSBncm91cHNcdTIwMTRzdWNoIGFzIGNodXJjaGVzLCBmcmF0ZXJuYWwgbG9kZ2VzLCBhbmQgYWlkIGxlYWd1ZXNcdTIwMTRwb29saW5nIG1vbmV5LCBmb29kLCBhbmQgaG91c2luZyB0byBoZWxwIG5ld2NvbWVycy4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnSW4gdGhpcyBnYW1lLCB3aGVuIHlvdSBjYW5ub3Qgc2VuZCBlbm91Z2ggdHJhaW5zIG9yIGluayB0byBhIGNpdHksIGxvY2FsIE11dHVhbC1BaWQgZ3JvdXBzIHN0ZXAgaW4gdG8gY292ZXIgcGFydCBvZiB0aGUgc2hvcnRmYWxsIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NpdHlfYnJhbmNoJyxcbiAgICB0ZXJtOiAnQ2l0eSBCcmFuY2gnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBwZXJtYW5lbnQgY29tbXVuaXR5IGh1YiBlc3RhYmxpc2hlZCBpbiBhIGRlc3RpbmF0aW9uIGNpdHkgb25jZSBlbm91Z2ggZmFtaWxpZXMgYW5kIGRpc3BhdGNoZXMgYXJyaXZlLicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdFc3RhYmxpc2hlZCBicmFuY2hlcyBleHBhbmQgeW91ciBuZXR3b3JrIGJ5IGFkZGluZyBleHRyYSBUcmFpbiBDYXJzIG9yIFByaW50aW5nIFByZXNzIEluayBhbmQgdW5sb2NraW5nIG5ldyBjb3JyaWRvcnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGFybGVtX3JlbmFpc3NhbmNlJyxcbiAgICB0ZXJtOiAnSGFybGVtIFJlbmFpc3NhbmNlJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgMTkyMHNcdTIwMTMxOTMwcyBjdWx0dXJhbCBmbG93ZXJpbmcgY2VudGVyZWQgaW4gSGFybGVtLCBOZXcgWW9yaywgZmVhdHVyaW5nIGV4dHJhb3JkaW5hcnkgYWNoaWV2ZW1lbnRzIGluIHBvZXRyeSwgbm92ZWxzLCBqYXp6IG11c2ljLCB2aXN1YWwgYXJ0LCBhbmQgdGhlYXRlci4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnV3JpdGVycyBsaWtlIExhbmdzdG9uIEh1Z2hlcyBhbmQgWm9yYSBOZWFsZSBIdXJzdG9uIGFuZCBwaW9uZWVyaW5nIGphenogbXVzaWNpYW5zIHJlc2hhcGVkIEFtZXJpY2FuIGN1bHR1cmUgZm9yZXZlci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwdWxsbWFuX3BvcnRlcnMnLFxuICAgIHRlcm06ICdQdWxsbWFuIFBvcnRlcnMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQmxhY2sgcmFpbHJvYWQgYXR0ZW5kYW50cyB3aG8gd29ya2VkIG9uIGx1eHVyeSBzbGVlcGVyIHRyYWlucyBhbmQgYmVjYW1lIHRydXN0ZWQgbWVzc2VuZ2VycyBjYXJyeWluZyBuZXdzcGFwZXJzLCBsZXR0ZXJzLCBhbmQgdHJhdmVsIGFkdmljZS4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnVGhleSBsYXRlciBmb3JtZWQgdGhlIEJyb3RoZXJob29kIG9mIFNsZWVwaW5nIENhciBQb3J0ZXJzLCBvbmUgb2YgdGhlIG1vc3QgaW5mbHVlbnRpYWwgQmxhY2sgbGFib3IgdW5pb25zIGluIFUuUy4gaGlzdG9yeS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjdWx0dXJhbF9yZWFjaCcsXG4gICAgdGVybTogJ0N1bHR1cmFsIFJlYWNoJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1lvdXIgYXJjaGl2ZSBzY29yZSBtZWFzdXJpbmcgaG93IHdpZGVseSBmYW1pbGllcywgam91cm5hbGlzbSwgbGl0ZXJhdHVyZSwgYW5kIG11c2ljIGFyZSBjb25uZWN0ZWQgYWNyb3NzIHRoZSBuYXRpb24uJyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ0Rpc3BhdGNoaW5nIHRyYWlucywgZXN0YWJsaXNoaW5nIENpdHkgQnJhbmNoZXMsIGFuZCBjdXJhdGluZyBIYXJsZW0gUmVuYWlzc2FuY2UgU2hvd2Nhc2Ugd29ya3MgYWxsIGluY3JlYXNlIEN1bHR1cmFsIFJlYWNoLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRVhQTEFOQVRJT05TOiBSZWNvcmQ8c3RyaW5nLCBFeHBsYW5hdGlvbkNvbnRlbnQ+ID0ge1xuICBtdXR1YWxfYWlkOiB7XG4gICAgaWQ6ICdtdXR1YWxfYWlkJyxcbiAgICB0aXRsZTogJ011dHVhbC1BaWQgTmV0d29yayBBY3RpdmF0ZWQhJyxcbiAgICBib2R5SHRtbDogYFxuICAgICAgPHA+T25lIG9mIHlvdXIgYWN0aXZlIGRlc3RpbmF0aW9uIGNpdGllcyBkaWQgbm90IHJlY2VpdmUgaXRzIGZ1bGwgc2hhcmUgb2YgVHJhaW4gQ2FycyBvciBQcmludGluZyBQcmVzcyBJbmsgdGhpcyB0dXJuXHUyMDE0Y3JlYXRpbmcgYSB0ZW1wb3JhcnkgPHN0cm9uZz5zaG9ydGZhbGw8L3N0cm9uZz4uPC9wPlxuICAgICAgPHA+SnVzdCBsaWtlIGluIGhpc3RvcnksIGxvY2FsIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIm11dHVhbF9haWRcIj5NdXR1YWwgQWlkPC9zcGFuPiBncm91cHNcdTIwMTRjb21tdW5pdHkgY2h1cmNoZXMsIGxvZGdlcywgYW5kIHdlbGNvbWUgbGVhZ3Vlc1x1MjAxNHN0ZXBwZWQgaW4gdG8gY292ZXIgcGFydCBvZiB0aGUgZ2FwIHdpdGggdGVtcG9yYXJ5IGhvdXNpbmcsIGhvdCBtZWFscywgYW5kIGpvYiByZWZlcnJhbHMhPC9wPlxuICAgICAgPHAgc3R5bGU9XCJmb250LXNpemU6MTMuNXB4OyBjb2xvcjojM0E0QTYzO1wiPjxlbT5UaXA6PC9lbT4gTXV0dWFsIEFpZCBrZWVwcyBjb21tdW5pdGllcyBtb3ZpbmcgZm9yd2FyZCwgYnV0IGFsbG9jYXRpbmcgZnVsbCBUcmFpbiBDYXJzIGFuZCBJbmsgcmVhY2hlcyBDaXR5IEJyYW5jaGVzIG11Y2ggZmFzdGVyLjwvcD5cbiAgICBgLFxuICB9LFxuICBjaXR5X2JyYW5jaDoge1xuICAgIGlkOiAnY2l0eV9icmFuY2gnLFxuICAgIHRpdGxlOiAnTmV3IENpdHkgQnJhbmNoIEVzdGFibGlzaGVkIScsXG4gICAgYm9keUh0bWw6IGBcbiAgICAgIDxwPkNvbmdyYXR1bGF0aW9ucyEgQnkgY29ubmVjdGluZyBlbm91Z2ggZmFtaWxpZXMgYW5kIGRpc3BhdGNoZXMsIHlvdSBlc3RhYmxpc2hlZCBhIHBlcm1hbmVudCA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJjaXR5X2JyYW5jaFwiPkNpdHkgQnJhbmNoPC9zcGFuPi48L3A+XG4gICAgICA8cD5JbiByZWFsIGxpZmUsIG5ld2NvbWVycyB0dXJuZWQgYXJyaXZhbCBuZWlnaGJvcmhvb2RzIGludG8gdGhyaXZpbmcgY3VsdHVyYWwgYW5kIGNpdmljIGNlbnRlcnNcdTIwMTR3aGljaCBpbiB0dXJuIGhlbHBlZCByZWxhdGl2ZXMgYW5kIGZyaWVuZHMgbWFrZSB0aGUgam91cm5leSBuZXh0LjwvcD5cbiAgICAgIDxwPjxzdHJvbmc+TmV0d29yayBSZXdhcmQ6PC9zdHJvbmc+IFlvdXIgcGVybWFuZW50IFRyYWluIENhciBvciBQcmludGluZyBQcmVzcyBJbmsgY2FwYWNpdHkgaGFzIGluY3JlYXNlZCwgYW5kIG5ldyA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJoYXJsZW1fcmVuYWlzc2FuY2VcIj5IYXJsZW0gUmVuYWlzc2FuY2U8L3NwYW4+IHdvcmtzIG9yIHJhaWwgY29ycmlkb3JzIG1heSBub3cgYmUgdW5sb2NrZWQhPC9wPlxuICAgIGAsXG4gIH0sXG4gIGhhcmxlbV9zaG93Y2FzZToge1xuICAgIGlkOiAnaGFybGVtX3Nob3djYXNlJyxcbiAgICB0aXRsZTogJ0hhcmxlbSBSZW5haXNzYW5jZSBTaG93Y2FzZScsXG4gICAgYm9keUh0bWw6IGBcbiAgICAgIDxwPldlbGNvbWUgdG8gdGhlIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImhhcmxlbV9yZW5haXNzYW5jZVwiPkhhcmxlbSBSZW5haXNzYW5jZTwvc3Bhbj4gU3R1ZGlvISBBcyBmYW1pbGllcyBhcnJpdmVkIGluIE5vcnRoZXJuIGFuZCBXZXN0ZXJuIGNpdGllcywgd3JpdGVycywgam91cm5hbGlzdHMsIGFuZCBqYXp6IG11c2ljaWFucyBzcGFya2VkIGFuIHVuZm9yZ2V0dGFibGUgY3VsdHVyYWwgcmVuYWlzc2FuY2UuPC9wPlxuICAgICAgPHA+U3BlbmQgc3BhcmUgPHN0cm9uZz5QcmludGluZyBQcmVzcyBJbms8L3N0cm9uZz4gaGVyZSB0byBjdXJhdGUgbGFuZG1hcmsgd29ya3MgYnkgTGFuZ3N0b24gSHVnaGVzLCBab3JhIE5lYWxlIEh1cnN0b24sIEhhcmxlbSBqYXp6IGVuc2VtYmxlcywgYW5kIEJsYWNrIG5ld3NwYXBlcnMgbGlrZSB0aGUgPGVtPkNoaWNhZ28gRGVmZW5kZXI8L2VtPi48L3A+XG4gICAgICA8cD5FdmVyeSBjdXJhdGVkIHdvcmsgZWFybnMgYSBtYWpvciA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJjdWx0dXJhbF9yZWFjaFwiPkN1bHR1cmFsIFJlYWNoPC9zcGFuPiBib251cyBhbmQgZ3JhbnRzIGEgcGVybWFuZW50IHVwZ3JhZGUgdG8geW91ciBhdGxhcyBuZXR3b3JrITwvcD5cbiAgICBgLFxuICB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldENpdHlCeUlkKGlkOiBzdHJpbmcpOiBDaXR5Tm9kZSB7XG4gIGNvbnN0IGZvdW5kID0gQ0lUSUVTLmZpbmQoKGMpID0+IGMuaWQgPT09IGlkKTtcbiAgaWYgKCFmb3VuZCkge1xuICAgIHRocm93IG5ldyBFcnJvcihgVW5rbm93biBjaXR5IGlkOiAke2lkfWApO1xuICB9XG4gIHJldHVybiBmb3VuZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldENvcnJpZG9yQnlJZChpZDogc3RyaW5nKTogUmFpbENvcnJpZG9yIHtcbiAgY29uc3QgZm91bmQgPSBSQUlMX0NPUlJJRE9SUy5maW5kKChjKSA9PiBjLmlkID09PSBpZCk7XG4gIGlmICghZm91bmQpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoYFVua25vd24gY29ycmlkb3IgaWQ6ICR7aWR9YCk7XG4gIH1cbiAgcmV0dXJuIGZvdW5kO1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBSQUlMX0NPUlJJRE9SUyxcbiAgU0hPV0NBU0VfV09SS1MsXG4gIGdldENpdHlCeUlkLFxuICBnZXRDb3JyaWRvckJ5SWQsXG59IGZyb20gJy4uL2RhdGEvaGlzdG9yaWNhbERhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBDb3JyaWRvclByb2dyZXNzLFxuICBFeHBsYW5hdGlvbklkLFxuICBHYW1lU25hcHNob3QsXG4gIFNjcmVlblN0YXRlLFxuICBTaG93Y2FzZVdvcmssXG4gIFR1cm5Db3JyaWRvck91dGNvbWUsXG4gIFR1cm5SZXBvcnQsXG4gIFR1dG9yaWFsU3RlcCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVFdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzbmFwc2hvdDogR2FtZVNuYXBzaG90KSA9PiB2b2lkO1xuICBkaXNwYXRjaFN0YXJ0ZWQ6IChyZXBvcnQ6IFR1cm5SZXBvcnQpID0+IHZvaWQ7XG4gIGRpc3BhdGNoRmluaXNoZWQ6IChyZXBvcnQ6IFR1cm5SZXBvcnQpID0+IHZvaWQ7XG4gIGV4cGxhbmF0aW9uVHJpZ2dlcmVkOiAoaWQ6IEV4cGxhbmF0aW9uSWQpID0+IHZvaWQ7XG4gIHdvcmtDdXJhdGVkOiAod29yazogU2hvd2Nhc2VXb3JrKSA9PiB2b2lkO1xuICB2aWN0b3J5OiAoc25hcHNob3Q6IEdhbWVTbmFwc2hvdCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTdGF0ZU1hbmFnZXIgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8R2FtZUV2ZW50cz4ge1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHR1cm4gPSAxO1xuICBwcml2YXRlIHllYXIgPSAxOTE2O1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0cmFpbkNhcnNNYXggPSA0O1xuICBwcml2YXRlIGlua01heCA9IDM7XG4gIHByaXZhdGUgc2VsZWN0ZWRDb3JyaWRvcklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXA6IFR1dG9yaWFsU3RlcCA9ICdzZWxlY3RfY29ycmlkb3InO1xuICBwcml2YXRlIGRpc3BhdGNoaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgdmljdG9yeUFja25vd2xlZGdlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGN1cmF0ZWRXb3JrcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHNlZW5FeHBsYW5hdGlvbnMgPSBuZXcgU2V0PEV4cGxhbmF0aW9uSWQ+KCk7XG4gIHByaXZhdGUgZXhwbGFuYXRpb25RdWV1ZTogRXhwbGFuYXRpb25JZFtdID0gW107XG4gIHByaXZhdGUgY29ycmlkb3JzOiBSZWNvcmQ8c3RyaW5nLCBDb3JyaWRvclByb2dyZXNzPiA9IHt9O1xuICBwcml2YXRlIHBlbmRpbmdEaXNwYXRjaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nUmVwb3J0OiBUdXJuUmVwb3J0IHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmluaXRDb3JyaWRvcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdENvcnJpZG9ycygpOiB2b2lkIHtcbiAgICB0aGlzLmNvcnJpZG9ycyA9IHt9O1xuICAgIGZvciAoY29uc3QgYyBvZiBSQUlMX0NPUlJJRE9SUykge1xuICAgICAgdGhpcy5jb3JyaWRvcnNbYy5pZF0gPSB7XG4gICAgICAgIGNvcnJpZG9ySWQ6IGMuaWQsXG4gICAgICAgIHVubG9ja2VkOiBjLnVubG9ja0JyYW5jaGVzUmVxdWlyZWQgPT09IDAsXG4gICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICBicmFuY2hFc3RhYmxpc2hlZDogZmFsc2UsXG4gICAgICAgIGFsbG9jYXRlZFRyYWluczogMCxcbiAgICAgICAgYWxsb2NhdGVkSW5rOiAwLFxuICAgICAgICBsYXN0U2hvcnRmYWxsTXV0dWFsQWlkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZShza2lwVGl0bGUgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBza2lwVGl0bGUgPyAncGxheWluZycgOiAndGl0bGUnO1xuICAgIHRoaXMudHVybiA9IDE7XG4gICAgdGhpcy55ZWFyID0gMTkxNjtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnRyYWluQ2Fyc01heCA9IDQ7XG4gICAgdGhpcy5pbmtNYXggPSAzO1xuICAgIHRoaXMuc2VsZWN0ZWRDb3JyaWRvcklkID0gbnVsbDtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9ICdzZWxlY3RfY29ycmlkb3InO1xuICAgIHRoaXMuZGlzcGF0Y2hpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnZpY3RvcnlBY2tub3dsZWRnZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuY3VyYXRlZFdvcmtzLmNsZWFyKCk7XG4gICAgdGhpcy5zZWVuRXhwbGFuYXRpb25zLmNsZWFyKCk7XG4gICAgdGhpcy5leHBsYW5hdGlvblF1ZXVlID0gW107XG4gICAgdGhpcy5wZW5kaW5nRGlzcGF0Y2hUaW1lciA9IDA7XG4gICAgdGhpcy5wZW5kaW5nUmVwb3J0ID0gbnVsbDtcbiAgICB0aGlzLmluaXRDb3JyaWRvcnMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIGlzUGF1c2VkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBbGxvY2F0ZWRUcmFpbnNUb3RhbCgpOiBudW1iZXIge1xuICAgIHJldHVybiBPYmplY3QudmFsdWVzKHRoaXMuY29ycmlkb3JzKS5yZWR1Y2UoKHMsIGMpID0+IHMgKyBjLmFsbG9jYXRlZFRyYWlucywgMCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWxsb2NhdGVkSW5rVG90YWwoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gT2JqZWN0LnZhbHVlcyh0aGlzLmNvcnJpZG9ycykucmVkdWNlKChzLCBjKSA9PiBzICsgYy5hbGxvY2F0ZWRJbmssIDApO1xuICB9XG5cbiAgcHVibGljIGdldFRyYWluQ2Fyc0F2YWlsYWJsZSgpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLCB0aGlzLnRyYWluQ2Fyc01heCAtIHRoaXMuZ2V0QWxsb2NhdGVkVHJhaW5zVG90YWwoKSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0SW5rQXZhaWxhYmxlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWF4KDAsIHRoaXMuaW5rTWF4IC0gdGhpcy5nZXRBbGxvY2F0ZWRJbmtUb3RhbCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRCcmFuY2hlc0VzdGFibGlzaGVkQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gT2JqZWN0LnZhbHVlcyh0aGlzLmNvcnJpZG9ycykuZmlsdGVyKChjKSA9PiBjLmJyYW5jaEVzdGFibGlzaGVkKS5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VyYXRhYmxlV29ya3NDb3VudCgpOiBudW1iZXIge1xuICAgIGNvbnN0IGJyYW5jaGVzID0gdGhpcy5nZXRCcmFuY2hlc0VzdGFibGlzaGVkQ291bnQoKTtcbiAgICBjb25zdCBpbmtBdmFpbCA9IHRoaXMuZ2V0SW5rQXZhaWxhYmxlKCk7XG4gICAgcmV0dXJuIFNIT1dDQVNFX1dPUktTLmZpbHRlcihcbiAgICAgICh3KSA9PlxuICAgICAgICAhdGhpcy5jdXJhdGVkV29ya3MuaGFzKHcuaWQpICYmXG4gICAgICAgIGJyYW5jaGVzID49IHcucmVxdWlyZWRCcmFuY2hlcyAmJlxuICAgICAgICBpbmtBdmFpbCA+PSB3Lmlua0Nvc3RcbiAgICApLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBoYXNNb3JhbGVCb29zdFBlcmsoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIFNIT1dDQVNFX1dPUktTLnNvbWUoXG4gICAgICAodykgPT4gdGhpcy5jdXJhdGVkV29ya3MuaGFzKHcuaWQpICYmIHcucGVya1R5cGUgPT09ICdtb3JhbGVfYm9vc3QnXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQYXNzaXZlUmVhY2hQZXJUdXJuKCk6IG51bWJlciB7XG4gICAgbGV0IGJvbnVzID0gMDtcbiAgICBmb3IgKGNvbnN0IHcgb2YgU0hPV0NBU0VfV09SS1MpIHtcbiAgICAgIGlmICh0aGlzLmN1cmF0ZWRXb3Jrcy5oYXMody5pZCkgJiYgdy5wZXJrVHlwZSA9PT0gJ3JlYWNoX3Blcl90dXJuJykge1xuICAgICAgICBib251cyArPSB3LmlkID09PSAnbWlncmF0aW9uX3NlcmllcycgPyAzNSA6IDI1O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYm9udXM7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVNuYXBzaG90IHtcbiAgICBjb25zdCBjb3JyaWRvcnNDb3B5OiBSZWNvcmQ8c3RyaW5nLCBDb3JyaWRvclByb2dyZXNzPiA9IHt9O1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKHRoaXMuY29ycmlkb3JzKSkge1xuICAgICAgY29ycmlkb3JzQ29weVtrXSA9IHsgLi4udiB9O1xuICAgIH1cbiAgICBjb25zdCBicmFuY2hlcyA9IHRoaXMuZ2V0QnJhbmNoZXNFc3RhYmxpc2hlZENvdW50KCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICB0dXJuOiB0aGlzLnR1cm4sXG4gICAgICB5ZWFyOiB0aGlzLnllYXIsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgxLCB0aGlzLnRyYWluQ2Fyc01heCksXG4gICAgICB0cmFpbkNhcnNNYXg6IHRoaXMudHJhaW5DYXJzTWF4LFxuICAgICAgaW5rTWF4OiB0aGlzLmlua01heCxcbiAgICAgIHRyYWluQ2Fyc0F2YWlsYWJsZTogdGhpcy5nZXRUcmFpbkNhcnNBdmFpbGFibGUoKSxcbiAgICAgIGlua0F2YWlsYWJsZTogdGhpcy5nZXRJbmtBdmFpbGFibGUoKSxcbiAgICAgIGJyYW5jaGVzRXN0YWJsaXNoZWQ6IGJyYW5jaGVzLFxuICAgICAgdG90YWxCcmFuY2hlczogUkFJTF9DT1JSSURPUlMubGVuZ3RoLFxuICAgICAgY3VyYXRlZFdvcmtzOiBBcnJheS5mcm9tKHRoaXMuY3VyYXRlZFdvcmtzKSxcbiAgICAgIHNlbGVjdGVkQ29ycmlkb3JJZDogdGhpcy5zZWxlY3RlZENvcnJpZG9ySWQsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgZGlzcGF0Y2hpbmc6IHRoaXMuZGlzcGF0Y2hpbmcsXG4gICAgICBjb3JyaWRvcnM6IGNvcnJpZG9yc0NvcHksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcm9sZTogJ0N1bHR1cmFsLUhpc3RvcnkgQXJjaGl2aXN0JyxcbiAgICAgICAgcmVhY2g6IHRoaXMuc2NvcmUsXG4gICAgICAgIGJyYW5jaGVzLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdENvcnJpZG9yKGNvcnJpZG9ySWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGNwID0gdGhpcy5jb3JyaWRvcnNbY29ycmlkb3JJZF07XG4gICAgaWYgKCFjcCB8fCAhY3AudW5sb2NrZWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ29ycmlkb3JJZCA9IGNvcnJpZG9ySWQ7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAnc2VsZWN0X2NvcnJpZG9yJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAnYWxsb2NhdGVfcmVzb3VyY2VzJztcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAnZG9uZSc7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkQ29ycmlkb3JJZCkge1xuICAgICAgdGhpcy5zZWxlY3RlZENvcnJpZG9ySWQgPSBSQUlMX0NPUlJJRE9SU1swXS5pZDtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhZGp1c3RUcmFpbkFsbG9jYXRpb24oY29ycmlkb3JJZDogc3RyaW5nLCBkZWx0YTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuZGlzcGF0Y2hpbmcpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjcCA9IHRoaXMuY29ycmlkb3JzW2NvcnJpZG9ySWRdO1xuICAgIGlmICghY3AgfHwgIWNwLnVubG9ja2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGRlbHRhID4gMCAmJiB0aGlzLmdldFRyYWluQ2Fyc0F2YWlsYWJsZSgpIDwgZGVsdGEpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoZGVsdGEgPCAwICYmIGNwLmFsbG9jYXRlZFRyYWlucyArIGRlbHRhIDwgMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY3AuYWxsb2NhdGVkVHJhaW5zICs9IGRlbHRhO1xuICAgIHRoaXMuY2hlY2tUdXRvcmlhbEFsbG9jYXRpb25BZHZhbmNlKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBhZGp1c3RJbmtBbGxvY2F0aW9uKGNvcnJpZG9ySWQ6IHN0cmluZywgZGVsdGE6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmRpc3BhdGNoaW5nKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY3AgPSB0aGlzLmNvcnJpZG9yc1tjb3JyaWRvcklkXTtcbiAgICBpZiAoIWNwIHx8ICFjcC51bmxvY2tlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChkZWx0YSA+IDAgJiYgdGhpcy5nZXRJbmtBdmFpbGFibGUoKSA8IGRlbHRhKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGRlbHRhIDwgMCAmJiBjcC5hbGxvY2F0ZWRJbmsgKyBkZWx0YSA8IDApIHJldHVybiBmYWxzZTtcblxuICAgIGNwLmFsbG9jYXRlZEluayArPSBkZWx0YTtcbiAgICB0aGlzLmNoZWNrVHV0b3JpYWxBbGxvY2F0aW9uQWR2YW5jZSgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrVHV0b3JpYWxBbGxvY2F0aW9uQWR2YW5jZSgpOiB2b2lkIHtcbiAgICBpZiAoXG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gJ2FsbG9jYXRlX3Jlc291cmNlcycgJiZcbiAgICAgIHRoaXMuZ2V0QWxsb2NhdGVkVHJhaW5zVG90YWwoKSA+PSAxICYmXG4gICAgICB0aGlzLmdldEFsbG9jYXRlZElua1RvdGFsKCkgPj0gMVxuICAgICkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAnZGlzcGF0Y2hfdHVybic7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTaG93Y2FzZUV4cGxhbmF0aW9uSWZGaXJzdCgpOiB2b2lkIHtcbiAgICB0aGlzLnF1ZXVlRXhwbGFuYXRpb24oJ2hhcmxlbV9zaG93Y2FzZScpO1xuICAgIHRoaXMuZmx1c2hOZXh0RXhwbGFuYXRpb24oKTtcbiAgfVxuXG4gIHB1YmxpYyBjdXJhdGVXb3JrKHdvcmtJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuZGlzcGF0Y2hpbmcpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB3b3JrID0gU0hPV0NBU0VfV09SS1MuZmluZCgodykgPT4gdy5pZCA9PT0gd29ya0lkKTtcbiAgICBpZiAoIXdvcmsgfHwgdGhpcy5jdXJhdGVkV29ya3MuaGFzKHdvcmtJZCkpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5nZXRCcmFuY2hlc0VzdGFibGlzaGVkQ291bnQoKSA8IHdvcmsucmVxdWlyZWRCcmFuY2hlcykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmdldElua0F2YWlsYWJsZSgpIDwgd29yay5pbmtDb3N0KSByZXR1cm4gZmFsc2U7XG5cbiAgICAvLyBTcGVuZCBhdmFpbGFibGUgaW5rIGZvciB0aGlzIHR1cm4gYnkgcmVkdWNpbmcgaW5rIHRlbXBvcmFyaWx5IHZpYSBhIHZpcnR1YWwgYWxsb2NhdGlvbj9cbiAgICAvLyBFdmVuIGNsZWFuZXI6IGRlZHVjdCBpbmsgZnJvbSBjdXJyZW50IHR1cm4ncyB1bmFsbG9jYXRlZCBwb29sIGJ5IHRyYWNraW5nIHNwZW50IGluaywgb3Igc2ltcGx5IGFsbG93IGN1cmF0aW5nIGlmIGlua0F2YWlsYWJsZSA+PSBpbmtDb3N0IGFuZCBpbW1lZGlhdGVseSBhcHBseSBwZXJtYW5lbnQgdXBncmFkZSFcbiAgICAvLyBXYWl0OiBpZiB3ZSB3YW50IGlua0Nvc3QgdG8gZmVlbCBtZWFuaW5nZnVsLCBsZXQncyBjaGVjayBpZiB3ZSBuZWVkIGEgdHVybklua1NwZW50IHRyYWNrZXIuXG4gICAgLy8gTGV0J3MgYXBwbHkgdGhlIHBlcmsgaW1tZWRpYXRlbHkgYW5kIHJlY29yZCBjdXJhdGlvbiBjbGVhbmx5IVxuICAgIHRoaXMuY3VyYXRlZFdvcmtzLmFkZCh3b3JrLmlkKTtcbiAgICB0aGlzLnNjb3JlICs9IHdvcmsucmVhY2hCb251cztcbiAgICBpZiAod29yay5wZXJrVHlwZSA9PT0gJ2lua19jYXAnKSB7XG4gICAgICB0aGlzLmlua01heCArPSAxO1xuICAgIH0gZWxzZSBpZiAod29yay5wZXJrVHlwZSA9PT0gJ3RyYWluX2NhcCcpIHtcbiAgICAgIHRoaXMudHJhaW5DYXJzTWF4ICs9IDE7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCd3b3JrQ3VyYXRlZCcsIHdvcmspO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgZGlzcGF0Y2hUdXJuKCk6IFR1cm5SZXBvcnQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmRpc3BhdGNoaW5nKSByZXR1cm4gbnVsbDtcblxuICAgIC8vIElmIHBsYXllciBoYXNuJ3QgYWxsb2NhdGVkIGFueXRoaW5nIHlldCBvbiBUdXJuIDEsIG51ZGdlIG9yIHN0aWxsIGFsbG93IE11dHVhbCBBaWQgdG8gZGVtb25zdHJhdGUhXG4gICAgY29uc3Qgb3V0Y29tZXM6IFR1cm5Db3JyaWRvck91dGNvbWVbXSA9IFtdO1xuICAgIGxldCB0b3RhbFJlYWNoRWFybmVkID0gdGhpcy5nZXRQYXNzaXZlUmVhY2hQZXJUdXJuKCk7XG4gICAgY29uc3QgbmV3bHlVbmxvY2tlZENvcnJpZG9yczogc3RyaW5nW10gPSBbXTtcbiAgICBsZXQgdHJpZ2dlcmVkTXV0dWFsQWlkID0gZmFsc2U7XG4gICAgbGV0IHRyaWdnZXJlZE5ld0JyYW5jaCA9IGZhbHNlO1xuXG4gICAgY29uc3QgbW9yYWxlTXVsdGlwbGllciA9IHRoaXMuaGFzTW9yYWxlQm9vc3RQZXJrKCkgPyAxLjIgOiAxLjA7XG5cbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBSQUlMX0NPUlJJRE9SUykge1xuICAgICAgY29uc3QgY3AgPSB0aGlzLmNvcnJpZG9yc1tkZWYuaWRdO1xuICAgICAgaWYgKCFjcC51bmxvY2tlZCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGRlc3RDaXR5ID0gZ2V0Q2l0eUJ5SWQoZGVmLnRvQ2l0eUlkKTtcbiAgICAgIGNvbnN0IGdvYWwgPSBkZXN0Q2l0eS5taWxlc3RvbmVHb2FsID8/IDEwMDtcbiAgICAgIGNvbnN0IHJlcVRyYWlucyA9IGRlc3RDaXR5LmJhc2VUcmFpbkRlbWFuZCA/PyAyO1xuICAgICAgY29uc3QgcmVxSW5rID0gZGVzdENpdHkuYmFzZUlua0RlbWFuZCA/PyAxO1xuXG4gICAgICBjb25zdCB0cmFpbnNTZW50ID0gY3AuYWxsb2NhdGVkVHJhaW5zO1xuICAgICAgY29uc3QgaW5rU2VudCA9IGNwLmFsbG9jYXRlZEluaztcblxuICAgICAgbGV0IHByb2dyZXNzQWRkZWQgPSAwO1xuICAgICAgbGV0IG11dHVhbEFpZEhlbHBlZCA9IGZhbHNlO1xuICAgICAgbGV0IG11dHVhbEFpZEJvbnVzID0gMDtcbiAgICAgIGxldCBicmFuY2hKdXN0RXN0YWJsaXNoZWQgPSBmYWxzZTtcbiAgICAgIGxldCByZWFjaEVhcm5lZCA9IDA7XG5cbiAgICAgIGlmICghY3AuYnJhbmNoRXN0YWJsaXNoZWQpIHtcbiAgICAgICAgLy8gQmFzZSBjb250cmlidXRpb24gZnJvbSBwbGF5ZXIgcmVzb3VyY2VzXG4gICAgICAgIGNvbnN0IHRyYWluQ29udHJpYiA9IHRyYWluc1NlbnQgKiAxODtcbiAgICAgICAgY29uc3QgaW5rQ29udHJpYiA9IGlua1NlbnQgKiAxNDtcbiAgICAgICAgY29uc3Qgc3luZXJneUJvbnVzID0gdHJhaW5zU2VudCA+IDAgJiYgaW5rU2VudCA+IDAgPyAxMCA6IDA7XG4gICAgICAgIGxldCByYXdHYWluID0gdHJhaW5Db250cmliICsgaW5rQ29udHJpYiArIHN5bmVyZ3lCb251cztcblxuICAgICAgICBpZiAoaW5rU2VudCA+IDApIHtcbiAgICAgICAgICByYXdHYWluID0gTWF0aC5yb3VuZChyYXdHYWluICogbW9yYWxlTXVsdGlwbGllcik7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTaG9ydGZhbGwgZGV0ZWN0aW9uOiBpZiB1bmxvY2tlZCBub24tYnJhbmNoIGNpdHkgZ290IGZld2VyIHRyYWlucyBvciBpbmsgdGhhbiBkZW1hbmRlZFxuICAgICAgICBjb25zdCB0cmFpblNob3J0ZmFsbCA9IE1hdGgubWF4KDAsIHJlcVRyYWlucyAtIHRyYWluc1NlbnQpO1xuICAgICAgICBjb25zdCBpbmtTaG9ydGZhbGwgPSBNYXRoLm1heCgwLCByZXFJbmsgLSBpbmtTZW50KTtcbiAgICAgICAgaWYgKHRyYWluU2hvcnRmYWxsID4gMCB8fCBpbmtTaG9ydGZhbGwgPiAwKSB7XG4gICAgICAgICAgLy8gTG9jYWwgTXV0dWFsLUFpZCBncm91cHMgc3RlcCBpbiB0byBjb3ZlciB+NTAlIG9mIHRoZSBzaG9ydGZhbGwhXG4gICAgICAgICAgbXV0dWFsQWlkSGVscGVkID0gdHJ1ZTtcbiAgICAgICAgICBtdXR1YWxBaWRCb251cyA9IE1hdGgubWF4KDgsIE1hdGgucm91bmQodHJhaW5TaG9ydGZhbGwgKiA3ICsgaW5rU2hvcnRmYWxsICogNSkpO1xuICAgICAgICAgIHRyaWdnZXJlZE11dHVhbEFpZCA9IHRydWU7XG4gICAgICAgIH1cblxuICAgICAgICBjcC5sYXN0U2hvcnRmYWxsTXV0dWFsQWlkID0gbXV0dWFsQWlkSGVscGVkO1xuICAgICAgICBwcm9ncmVzc0FkZGVkID0gcmF3R2FpbiArIG11dHVhbEFpZEJvbnVzO1xuICAgICAgICBjcC5wcm9ncmVzcyA9IE1hdGgubWluKGdvYWwsIGNwLnByb2dyZXNzICsgcHJvZ3Jlc3NBZGRlZCk7XG5cbiAgICAgICAgcmVhY2hFYXJuZWQgPSBNYXRoLnJvdW5kKHByb2dyZXNzQWRkZWQgKiAyLjIpICsgdHJhaW5zU2VudCAqIDEwICsgaW5rU2VudCAqIDEyO1xuXG4gICAgICAgIGlmIChjcC5wcm9ncmVzcyA+PSBnb2FsKSB7XG4gICAgICAgICAgY3AuYnJhbmNoRXN0YWJsaXNoZWQgPSB0cnVlO1xuICAgICAgICAgIGJyYW5jaEp1c3RFc3RhYmxpc2hlZCA9IHRydWU7XG4gICAgICAgICAgdHJpZ2dlcmVkTmV3QnJhbmNoID0gdHJ1ZTtcbiAgICAgICAgICByZWFjaEVhcm5lZCArPSAxNTA7XG5cbiAgICAgICAgICAvLyBBcHBseSBDaXR5IEJyYW5jaCBwZXJtYW5lbnQgbmV0d29yayByZXdhcmRcbiAgICAgICAgICBpZiAoZGVzdENpdHkuYnJhbmNoUmV3YXJkVHlwZSA9PT0gJ3RyYWluJykge1xuICAgICAgICAgICAgdGhpcy50cmFpbkNhcnNNYXggKz0gMTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGRlc3RDaXR5LmJyYW5jaFJld2FyZFR5cGUgPT09ICdpbmsnKSB7XG4gICAgICAgICAgICB0aGlzLmlua01heCArPSAxO1xuICAgICAgICAgIH0gZWxzZSBpZiAoZGVzdENpdHkuYnJhbmNoUmV3YXJkVHlwZSA9PT0gJ2JvdGgnKSB7XG4gICAgICAgICAgICB0aGlzLnRyYWluQ2Fyc01heCArPSAxO1xuICAgICAgICAgICAgdGhpcy5pbmtNYXggKz0gMTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEFscmVhZHkgZXN0YWJsaXNoZWQgYnJhbmNoIHN0aWxsIGdlbmVyYXRlcyBDdWx0dXJhbCBSZWFjaCB3aGVuIHN1cHBvcnRlZFxuICAgICAgICBjcC5sYXN0U2hvcnRmYWxsTXV0dWFsQWlkID0gZmFsc2U7XG4gICAgICAgIGlmICh0cmFpbnNTZW50ID4gMCB8fCBpbmtTZW50ID4gMCkge1xuICAgICAgICAgIHJlYWNoRWFybmVkID0gdHJhaW5zU2VudCAqIDI1ICsgaW5rU2VudCAqIDMwO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJlYWNoRWFybmVkID0gMjA7IC8vIHRocml2aW5nIGJyYW5jaCBwYXNzaXZlIGN1bHR1cmFsIHJlYWNoXG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdG90YWxSZWFjaEVhcm5lZCArPSByZWFjaEVhcm5lZDtcblxuICAgICAgb3V0Y29tZXMucHVzaCh7XG4gICAgICAgIGNvcnJpZG9ySWQ6IGRlZi5pZCxcbiAgICAgICAgY2l0eU5hbWU6IGRlc3RDaXR5Lm5hbWUsXG4gICAgICAgIHRyYWluc1NlbnQsXG4gICAgICAgIGlua1NlbnQsXG4gICAgICAgIHByb2dyZXNzQWRkZWQsXG4gICAgICAgIG11dHVhbEFpZEhlbHBlZCxcbiAgICAgICAgbXV0dWFsQWlkQm9udXMsXG4gICAgICAgIGJyYW5jaEp1c3RFc3RhYmxpc2hlZCxcbiAgICAgICAgcmVhY2hFYXJuZWQsXG4gICAgICB9KTtcblxuICAgICAgLy8gUmVzZXQgdHVybiBhbGxvY2F0aW9ucyBhZnRlciBkaXNwYXRjaGluZ1xuICAgICAgY3AuYWxsb2NhdGVkVHJhaW5zID0gMDtcbiAgICAgIGNwLmFsbG9jYXRlZEluayA9IDA7XG4gICAgfVxuXG4gICAgdGhpcy5zY29yZSArPSB0b3RhbFJlYWNoRWFybmVkO1xuICAgIHRoaXMudHVybiArPSAxO1xuICAgIHRoaXMueWVhciA9IE1hdGgubWluKDE5NzAsIDE5MTYgKyAodGhpcy50dXJuIC0gMSkgKiA0KTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gJ2Rpc3BhdGNoX3R1cm4nKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9ICdkb25lJztcbiAgICB9XG5cbiAgICAvLyBDaGVjayBuZXdseSB1bmxvY2tlZCBjb3JyaWRvcnNcbiAgICBjb25zdCBicmFuY2hlc0NvdW50ID0gdGhpcy5nZXRCcmFuY2hlc0VzdGFibGlzaGVkQ291bnQoKTtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBSQUlMX0NPUlJJRE9SUykge1xuICAgICAgY29uc3QgY3AgPSB0aGlzLmNvcnJpZG9yc1tkZWYuaWRdO1xuICAgICAgaWYgKCFjcC51bmxvY2tlZCkge1xuICAgICAgICBjb25zdCBtZWV0c0JyYW5jaGVzID0gYnJhbmNoZXNDb3VudCA+PSBkZWYudW5sb2NrQnJhbmNoZXNSZXF1aXJlZDtcbiAgICAgICAgY29uc3QgbWVldHNGYWxsYmFjayA9XG4gICAgICAgICAgZGVmLnVubG9ja1R1cm5GYWxsYmFjayAhPT0gdW5kZWZpbmVkICYmIHRoaXMudHVybiA+PSBkZWYudW5sb2NrVHVybkZhbGxiYWNrO1xuICAgICAgICBpZiAobWVldHNCcmFuY2hlcyB8fCBtZWV0c0ZhbGxiYWNrKSB7XG4gICAgICAgICAgY3AudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgIG5ld2x5VW5sb2NrZWRDb3JyaWRvcnMucHVzaChkZWYuaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgdmljdG9yeVJlYWNoZWQgPVxuICAgICAgYnJhbmNoZXNDb3VudCA+PSBSQUlMX0NPUlJJRE9SUy5sZW5ndGggJiYgIXRoaXMudmljdG9yeUFja25vd2xlZGdlZDtcblxuICAgIGlmICh0cmlnZ2VyZWROZXdCcmFuY2gpIHtcbiAgICAgIHRoaXMucXVldWVFeHBsYW5hdGlvbignY2l0eV9icmFuY2gnKTtcbiAgICB9XG4gICAgaWYgKHRyaWdnZXJlZE11dHVhbEFpZCkge1xuICAgICAgdGhpcy5xdWV1ZUV4cGxhbmF0aW9uKCdtdXR1YWxfYWlkJyk7XG4gICAgfVxuICAgIGlmIChicmFuY2hlc0NvdW50ID49IDEgJiYgdGhpcy5jdXJhdGVkV29ya3Muc2l6ZSA9PT0gMCkge1xuICAgICAgdGhpcy5xdWV1ZUV4cGxhbmF0aW9uKCdoYXJsZW1fc2hvd2Nhc2UnKTtcbiAgICB9XG5cbiAgICBjb25zdCByZXBvcnQ6IFR1cm5SZXBvcnQgPSB7XG4gICAgICB0dXJuOiB0aGlzLnR1cm4gLSAxLFxuICAgICAgeWVhcjogdGhpcy55ZWFyLFxuICAgICAgb3V0Y29tZXMsXG4gICAgICB0b3RhbFJlYWNoRWFybmVkLFxuICAgICAgbmV3bHlVbmxvY2tlZENvcnJpZG9ycyxcbiAgICAgIHZpY3RvcnlSZWFjaGVkLFxuICAgIH07XG5cbiAgICB0aGlzLmRpc3BhdGNoaW5nID0gdHJ1ZTtcbiAgICB0aGlzLnBlbmRpbmdSZXBvcnQgPSByZXBvcnQ7XG4gICAgdGhpcy5wZW5kaW5nRGlzcGF0Y2hUaW1lciA9IDEuMzU7IC8vIHNlY29uZHMgZm9yIHRyYWluIGFuaW1hdGlvbiBhY3Jvc3MgY29ycmlkb3JzXG4gICAgdGhpcy5lbWl0KCdkaXNwYXRjaFN0YXJ0ZWQnLCByZXBvcnQpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHJlcG9ydDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8ICF0aGlzLmRpc3BhdGNoaW5nKSByZXR1cm47XG4gICAgdGhpcy5wZW5kaW5nRGlzcGF0Y2hUaW1lciAtPSBkdFNlY29uZHM7XG4gICAgaWYgKHRoaXMucGVuZGluZ0Rpc3BhdGNoVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hEaXNwYXRjaCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBmaW5pc2hEaXNwYXRjaCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZGlzcGF0Y2hpbmcgfHwgIXRoaXMucGVuZGluZ1JlcG9ydCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcG9ydCA9IHRoaXMucGVuZGluZ1JlcG9ydDtcbiAgICB0aGlzLmRpc3BhdGNoaW5nID0gZmFsc2U7XG4gICAgdGhpcy5wZW5kaW5nUmVwb3J0ID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdEaXNwYXRjaFRpbWVyID0gMDtcblxuICAgIHRoaXMuZW1pdCgnZGlzcGF0Y2hGaW5pc2hlZCcsIHJlcG9ydCk7XG5cbiAgICBpZiAocmVwb3J0LnZpY3RvcnlSZWFjaGVkKSB7XG4gICAgICB0aGlzLnZpY3RvcnlBY2tub3dsZWRnZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHRoaXMuZW1pdCgndmljdG9yeScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB0aGlzLmZsdXNoTmV4dEV4cGxhbmF0aW9uKCk7XG4gIH1cblxuICBwdWJsaWMgY29udGludWVFeHBsb3JpbmdBZnRlclZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcXVldWVFeHBsYW5hdGlvbihpZDogRXhwbGFuYXRpb25JZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5FeHBsYW5hdGlvbnMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5leHBsYW5hdGlvblF1ZXVlLmluY2x1ZGVzKGlkKSkge1xuICAgICAgdGhpcy5leHBsYW5hdGlvblF1ZXVlLnB1c2goaWQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBmbHVzaE5leHRFeHBsYW5hdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5leHBsYW5hdGlvblF1ZXVlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmV4cGxhbmF0aW9uUXVldWUuc2hpZnQoKSE7XG4gICAgdGhpcy5zZWVuRXhwbGFuYXRpb25zLmFkZChuZXh0KTtcbiAgICB0aGlzLmVtaXQoJ2V4cGxhbmF0aW9uVHJpZ2dlcmVkJywgbmV4dCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q29ycmlkb3JNZXRhKGNvcnJpZG9ySWQ6IHN0cmluZykge1xuICAgIGNvbnN0IGRlZiA9IGdldENvcnJpZG9yQnlJZChjb3JyaWRvcklkKTtcbiAgICBjb25zdCBmcm9tID0gZ2V0Q2l0eUJ5SWQoZGVmLmZyb21DaXR5SWQpO1xuICAgIGNvbnN0IHRvID0gZ2V0Q2l0eUJ5SWQoZGVmLnRvQ2l0eUlkKTtcbiAgICBjb25zdCBzdGF0ZSA9IHRoaXMuY29ycmlkb3JzW2NvcnJpZG9ySWRdO1xuICAgIHJldHVybiB7IGRlZiwgZnJvbSwgdG8sIHN0YXRlIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQge1xuICBFWFBMQU5BVElPTlMsXG4gIEdMT1NTQVJZX1RFUk1TLFxuICBSQUlMX0NPUlJJRE9SUyxcbiAgU0hPV0NBU0VfV09SS1MsXG4gIGdldENpdHlCeUlkLFxufSBmcm9tICcuLi9kYXRhL2hpc3RvcmljYWxEYXRhJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0YXRlTWFuYWdlciB9IGZyb20gJy4uL3N0YXRlL2dhbWVTdGF0ZSc7XG5pbXBvcnQgdHlwZSB7IEV4cGxhbmF0aW9uSWQsIEdhbWVTbmFwc2hvdCwgVHVyblJlcG9ydCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGdzbTogR2FtZVN0YXRlTWFuYWdlcjtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRZZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC15ZWFyJykhO1xuICBwcml2YXRlIGh1ZFRyYWlucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdHJhaW5zJykhO1xuICBwcml2YXRlIGh1ZEluayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaW5rJykhO1xuICBwcml2YXRlIGh1ZEJyYW5jaGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1icmFuY2hlcycpITtcbiAgcHJpdmF0ZSBodWRSZWFjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmVhY2gnKSE7XG5cbiAgcHJpdmF0ZSBidG5TaG93Y2FzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hvd2Nhc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzaG93Y2FzZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3djYXNlLWJhZGdlJykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtc3RlcC10YWcnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXRleHQnKSE7XG4gIHByaXZhdGUgYnRuU2tpcFR1dG9yaWFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1za2lwLXR1dG9yaWFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXJuVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHVybi10b2FzdCcpITtcblxuICBwcml2YXRlIGNvcnJpZG9yUGlsbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29ycmlkb3ItcGlsbHMnKSE7XG4gIHByaXZhdGUgcGFuZWxOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLWNvcnJpZG9yLW5hbWUnKSE7XG4gIHByaXZhdGUgcGFuZWxSb3V0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1jb3JyaWRvci1yb3V0ZScpITtcbiAgcHJpdmF0ZSBwYW5lbFByb2dyZXNzTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtcHJvZ3Jlc3MtbGFiZWwnKSE7XG4gIHByaXZhdGUgcGFuZWxQcm9ncmVzc0ZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtcHJvZ3Jlc3MtZmlsbCcpITtcbiAgcHJpdmF0ZSBwYW5lbERlbWFuZE5vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtZGVtYW5kLW5vdGUnKSE7XG5cbiAgcHJpdmF0ZSBidG5UcmFpbk1pbnVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10cmFpbi1taW51cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRyYWluUGx1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHJhaW4tcGx1cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHZhbFRyYWluQWxsb2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXRyYWluLWFsbG9jJykhO1xuXG4gIHByaXZhdGUgYnRuSW5rTWludXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWluay1taW51cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bklua1BsdXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWluay1wbHVzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsSW5rQWxsb2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWluay1hbGxvYycpITtcblxuICBwcml2YXRlIGJ0bkRpc3BhdGNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kaXNwYXRjaC10dXJuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgbW9kYWxTaG93Y2FzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1zaG93Y2FzZScpITtcbiAgcHJpdmF0ZSBzaG93Y2FzZUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvd2Nhc2UtYm9keScpITtcbiAgcHJpdmF0ZSBidG5DbG9zZVNob3djYXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1zaG93Y2FzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1nbG9zc2FyeScpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktYm9keScpITtcbiAgcHJpdmF0ZSBidG5DbG9zZUdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxFeHBsYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWV4cGxhaW4nKSE7XG4gIHByaXZhdGUgZXhwbGFpblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4cGxhaW4tdGl0bGUnKSE7XG4gIHByaXZhdGUgZXhwbGFpbkJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhwbGFpbi1ib2R5JykhO1xuICBwcml2YXRlIGJ0bkNsb3NlRXhwbGFpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZXhwbGFpbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxWaWN0b3J5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXZpY3RvcnknKSE7XG4gIHByaXZhdGUgdmljdG9yeUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1ib2R5JykhO1xuICBwcml2YXRlIGJ0bktlZXBFeHBsb3JpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWtlZXAtZXhwbG9yaW5nJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGxheUFnYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2b2NhYlBvcG92ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm9jYWItcG9wb3ZlcicpITtcbiAgcHJpdmF0ZSB2b2NhYlBvcFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZvY2FiLXBvcC10aXRsZScpITtcbiAgcHJpdmF0ZSB2b2NhYlBvcERlZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2NhYi1wb3AtZGVmJykhO1xuICBwcml2YXRlIHZvY2FiUG9wUmVhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2NhYi1wb3AtcmVhbCcpITtcbiAgcHJpdmF0ZSB2b2NhYlBvcENsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZvY2FiLXBvcC1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKGdzbTogR2FtZVN0YXRlTWFuYWdlciwgc291bmQ6IFNvdW5kTWFuYWdlcikge1xuICAgIHRoaXMuZ3NtID0gZ3NtO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLmJpbmRDb250cm9scygpO1xuICAgIHRoaXMucmVuZGVyR2xvc3NhcnlMaXN0KCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcblxuICAgIHRoaXMuZ3NtLm9uKCdzdGF0ZUNoYW5nZWQnLCAoc25hcCkgPT4gdGhpcy5yZW5kZXIoc25hcCkpO1xuICAgIHRoaXMuZ3NtLm9uKCdkaXNwYXRjaFN0YXJ0ZWQnLCAocmVwb3J0KSA9PiB0aGlzLm9uRGlzcGF0Y2hTdGFydGVkKHJlcG9ydCkpO1xuICAgIHRoaXMuZ3NtLm9uKCdkaXNwYXRjaEZpbmlzaGVkJywgKHJlcG9ydCkgPT4gdGhpcy5vbkRpc3BhdGNoRmluaXNoZWQocmVwb3J0KSk7XG4gICAgdGhpcy5nc20ub24oJ2V4cGxhbmF0aW9uVHJpZ2dlcmVkJywgKGlkKSA9PiB0aGlzLm9wZW5FeHBsYW5hdGlvbk1vZGFsKGlkKSk7XG4gICAgdGhpcy5nc20ub24oJ3dvcmtDdXJhdGVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2hvd2Nhc2UoKTtcbiAgICAgIHRoaXMucmVuZGVyU2hvd2Nhc2VHcmlkKCk7XG4gICAgfSk7XG4gICAgdGhpcy5nc20ub24oJ3ZpY3RvcnknLCAoc25hcCkgPT4gdGhpcy5vcGVuVmljdG9yeU1vZGFsKHNuYXApKTtcblxuICAgIHRoaXMucmVuZGVyKHRoaXMuZ3NtLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ3NtLnN0YXJ0TmV3R2FtZSh0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2tpcFR1dG9yaWFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ3NtLnNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UcmFpbk1pbnVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgaWQgPSB0aGlzLmdzbS5nZXRTbmFwc2hvdCgpLnNlbGVjdGVkQ29ycmlkb3JJZDtcbiAgICAgIGlmIChpZCAmJiB0aGlzLmdzbS5hZGp1c3RUcmFpbkFsbG9jYXRpb24oaWQsIC0xKSkge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UcmFpblBsdXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBpZCA9IHRoaXMuZ3NtLmdldFNuYXBzaG90KCkuc2VsZWN0ZWRDb3JyaWRvcklkO1xuICAgICAgaWYgKGlkICYmIHRoaXMuZ3NtLmFkanVzdFRyYWluQWxsb2NhdGlvbihpZCwgMSkpIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSW5rTWludXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBpZCA9IHRoaXMuZ3NtLmdldFNuYXBzaG90KCkuc2VsZWN0ZWRDb3JyaWRvcklkO1xuICAgICAgaWYgKGlkICYmIHRoaXMuZ3NtLmFkanVzdElua0FsbG9jYXRpb24oaWQsIC0xKSkge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5JbmtQbHVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgaWQgPSB0aGlzLmdzbS5nZXRTbmFwc2hvdCgpLnNlbGVjdGVkQ29ycmlkb3JJZDtcbiAgICAgIGlmIChpZCAmJiB0aGlzLmdzbS5hZGp1c3RJbmtBbGxvY2F0aW9uKGlkLCAxKSkge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlQcmVzcygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EaXNwYXRjaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5nc20uZGlzcGF0Y2hUdXJuKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNob3djYXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucmVuZGVyU2hvd2Nhc2VHcmlkKCk7XG4gICAgICB0aGlzLm1vZGFsU2hvd2Nhc2UuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmdzbS50cmlnZ2VyU2hvd2Nhc2VFeHBsYW5hdGlvbklmRmlyc3QoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VTaG93Y2FzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm1vZGFsU2hvd2Nhc2UuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMubW9kYWxHbG9zc2FyeS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VHbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm1vZGFsR2xvc3NhcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlRXhwbGFpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm1vZGFsRXhwbGFpbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZ3NtLmZsdXNoTmV4dEV4cGxhbmF0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bktlZXBFeHBsb3JpbmcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5tb2RhbFZpY3RvcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmdzbS5jb250aW51ZUV4cGxvcmluZ0FmdGVyVmljdG9yeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QbGF5QWdhaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5tb2RhbFZpY3RvcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmdzbS5zdGFydE5ld0dhbWUodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnZvY2FiUG9wQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnZvY2FiUG9wb3Zlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBkZWxlZ2F0ZWQgY2xpY2sgaGFuZGxlciBmb3IgYWNjZXNzaWJsZSB2b2NhYnVsYXJ5IHRlcm1zICgudm9jYWItdGVybSlcbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZXYudGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgICBjb25zdCB2b2NhYkVsID0gdGFyZ2V0LmNsb3Nlc3QoJy52b2NhYi10ZXJtJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHZvY2FiRWwpIHtcbiAgICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGNvbnN0IHRlcm1JZCA9IHZvY2FiRWwuZGF0YXNldC50ZXJtO1xuICAgICAgICBpZiAodGVybUlkKSB7XG4gICAgICAgICAgdGhpcy5zaG93Vm9jYWJQb3BvdmVyKHRlcm1JZCwgdm9jYWJFbCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKCF0YXJnZXQuY2xvc2VzdCgnI3ZvY2FiLXBvcG92ZXInKSkge1xuICAgICAgICB0aGlzLnZvY2FiUG9wb3Zlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0czogRW50ZXIvU3BhY2UgdG8gZGlzcGF0Y2ggd2hlbiBwbGF5aW5nICYgbm8gbW9kYWwgb3BlblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5nc20uZ2V0U25hcHNob3QoKTtcbiAgICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBhbnlNb2RhbE9wZW4gPVxuICAgICAgICAhdGhpcy5tb2RhbFNob3djYXNlLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICAgIXRoaXMubW9kYWxHbG9zc2FyeS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAgICF0aGlzLm1vZGFsRXhwbGFpbi5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAgICF0aGlzLm1vZGFsVmljdG9yeS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICAgICAgaWYgKGFueU1vZGFsT3Blbikge1xuICAgICAgICBpZiAoZXYua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICAgIHRoaXMubW9kYWxTaG93Y2FzZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgICB0aGlzLm1vZGFsR2xvc3NhcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5tb2RhbEV4cGxhaW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy52b2NhYlBvcG92ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGV2LmtleSA9PT0gJzEnIHx8IGV2LmtleSA9PT0gJzInIHx8IGV2LmtleSA9PT0gJzMnIHx8IGV2LmtleSA9PT0gJzQnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihldi5rZXkpIC0gMTtcbiAgICAgICAgY29uc3QgZGVmID0gUkFJTF9DT1JSSURPUlNbaWR4XTtcbiAgICAgICAgaWYgKGRlZikgdGhpcy5nc20uc2VsZWN0Q29ycmlkb3IoZGVmLmlkKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuc291bmQuaXNNdXRlZCgpID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcihzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICAvLyBUb3AgSFVEIGNvdW50ZXJzXG4gICAgdGhpcy5odWRZZWFyLnRleHRDb250ZW50ID0gYCR7c25hcC55ZWFyfSBcdTAwQjcgVCR7c25hcC50dXJufWA7XG4gICAgdGhpcy5odWRUcmFpbnMudGV4dENvbnRlbnQgPSBgJHtzbmFwLnRyYWluQ2Fyc0F2YWlsYWJsZX0gLyAke3NuYXAudHJhaW5DYXJzTWF4fWA7XG4gICAgdGhpcy5odWRJbmsudGV4dENvbnRlbnQgPSBgJHtzbmFwLmlua0F2YWlsYWJsZX0gLyAke3NuYXAuaW5rTWF4fWA7XG4gICAgdGhpcy5odWRCcmFuY2hlcy50ZXh0Q29udGVudCA9IGAke3NuYXAuYnJhbmNoZXNFc3RhYmxpc2hlZH0gLyAke3NuYXAudG90YWxCcmFuY2hlc31gO1xuICAgIHRoaXMuaHVkUmVhY2gudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNjb3JlfWA7XG5cbiAgICAvLyBTaG93Y2FzZSBub3RpZmljYXRpb24gYmFkZ2VcbiAgICBjb25zdCBjdXJhdGFibGVDb3VudCA9IHRoaXMuZ3NtLmdldEN1cmF0YWJsZVdvcmtzQ291bnQoKTtcbiAgICBpZiAoY3VyYXRhYmxlQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLnNob3djYXNlQmFkZ2UudGV4dENvbnRlbnQgPSBTdHJpbmcoY3VyYXRhYmxlQ291bnQpO1xuICAgICAgdGhpcy5zaG93Y2FzZUJhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3djYXNlQmFkZ2UuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gVHV0b3JpYWwgQmFubmVyXG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbChzbmFwKTtcblxuICAgIC8vIENvcnJpZG9yIHF1aWNrLXNlbGVjdCBwaWxsc1xuICAgIHRoaXMucmVuZGVyQ29ycmlkb3JQaWxscyhzbmFwKTtcblxuICAgIC8vIEJvdHRvbSBEaXNwYXRjaCBQYW5lbFxuICAgIHRoaXMucmVuZGVyRGlzcGF0Y2hQYW5lbChzbmFwKTtcblxuICAgIC8vIEtlZXAgU2hvd2Nhc2UgbW9kYWwgc3luY2VkIGlmIG9wZW5cbiAgICBpZiAoIXRoaXMubW9kYWxTaG93Y2FzZS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLnJlbmRlclNob3djYXNlR3JpZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWwoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKHNuYXAudHV0b3JpYWxTdGVwID09PSAnZG9uZScpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAoc25hcC50dXRvcmlhbFN0ZXAgPT09ICdzZWxlY3RfY29ycmlkb3InKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcFRhZy50ZXh0Q29udGVudCA9ICdJbnRlcmFjdGl2ZSBHdWlkZSBcdTAwQjcgU3RlcCAxIG9mIDMnO1xuICAgICAgdGhpcy50dXRvcmlhbFRleHQuaW5uZXJIVE1MID1cbiAgICAgICAgJ1RhcCA8c3Ryb25nPkNoaWNhZ288L3N0cm9uZz4gb24gdGhlIG1hcCAob3IgdGhlIDxzdHJvbmc+SWxsaW5vaXMgQ2VudHJhbDwvc3Ryb25nPiB0YWIgYmVsb3cpIHRvIG9wZW4geW91ciBmaXJzdCA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJyYWlsX2NvcnJpZG9yXCI+UmFpbCBDb3JyaWRvcjwvc3Bhbj4uJztcbiAgICB9IGVsc2UgaWYgKHNuYXAudHV0b3JpYWxTdGVwID09PSAnYWxsb2NhdGVfcmVzb3VyY2VzJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBUYWcudGV4dENvbnRlbnQgPSAnSW50ZXJhY3RpdmUgR3VpZGUgXHUwMEI3IFN0ZXAgMiBvZiAzJztcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9XG4gICAgICAgICdVc2UgdGhlIDxzdHJvbmc+Kzwvc3Ryb25nPiBidXR0b25zIGJlbG93IHRvIGFzc2lnbiBhdCBsZWFzdCA8c3Ryb25nPjEgVHJhaW4gQ2FyPC9zdHJvbmc+IGFuZCA8c3Ryb25nPjEgUHJpbnRpbmcgUHJlc3MgSW5rPC9zdHJvbmc+IGZvciA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJkaXNwYXRjaFwiPk5ld3NwYXBlciBEaXNwYXRjaGVzPC9zcGFuPi4nO1xuICAgIH0gZWxzZSBpZiAoc25hcC50dXRvcmlhbFN0ZXAgPT09ICdkaXNwYXRjaF90dXJuJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBUYWcudGV4dENvbnRlbnQgPSAnSW50ZXJhY3RpdmUgR3VpZGUgXHUwMEI3IFN0ZXAgMyBvZiAzJztcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9XG4gICAgICAgICdHcmVhdCEgTm93IHByZXNzIDxzdHJvbmc+RGlzcGF0Y2ggVHVybjwvc3Ryb25nPiB0byBzZW5kIHRyYWlucyBub3J0aCwgZ3JvdyB5b3VyIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImNpdHlfYnJhbmNoXCI+Q2l0eSBCcmFuY2g8L3NwYW4+LCBhbmQgYWR2YW5jZSB0aGUgR3JlYXQgTWlncmF0aW9uLic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb3JyaWRvclBpbGxzKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuY29ycmlkb3JQaWxscy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBSQUlMX0NPUlJJRE9SUykge1xuICAgICAgY29uc3QgY3AgPSBzbmFwLmNvcnJpZG9yc1tkZWYuaWRdO1xuICAgICAgY29uc3QgdG9DaXR5ID0gZ2V0Q2l0eUJ5SWQoZGVmLnRvQ2l0eUlkKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjb3JyaWRvci1waWxsJztcbiAgICAgIGlmIChzbmFwLnNlbGVjdGVkQ29ycmlkb3JJZCA9PT0gZGVmLmlkKSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAoIWNwLnVubG9ja2VkKSBidG4uY2xhc3NMaXN0LmFkZCgnbG9ja2VkJyk7XG4gICAgICBpZiAoY3AuYnJhbmNoRXN0YWJsaXNoZWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdlc3RhYmxpc2hlZCcpO1xuXG4gICAgICBjb25zdCBiYWRnZSA9IGNwLmJyYW5jaEVzdGFibGlzaGVkXG4gICAgICAgID8gJ1x1MjYwNSdcbiAgICAgICAgOiAhY3AudW5sb2NrZWRcbiAgICAgICAgICA/ICdcdUQ4M0RcdUREMTInXG4gICAgICAgICAgOiBjcC5hbGxvY2F0ZWRUcmFpbnMgPiAwIHx8IGNwLmFsbG9jYXRlZEluayA+IDBcbiAgICAgICAgICAgID8gYFx1RDgzRFx1REU4MiR7Y3AuYWxsb2NhdGVkVHJhaW5zfSBcdUQ4M0RcdUREOEIke2NwLmFsbG9jYXRlZElua31gXG4gICAgICAgICAgICA6IGAke01hdGgucm91bmQoKGNwLnByb2dyZXNzIC8gKHRvQ2l0eS5taWxlc3RvbmVHb2FsID8/IDEwMCkpICogMTAwKX0lYDtcblxuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3Bhbj4ke3RvQ2l0eS5zaG9ydE5hbWV9PC9zcGFuPjxzcGFuIHN0eWxlPVwib3BhY2l0eTowLjg1O1wiPiR7YmFkZ2V9PC9zcGFuPmA7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhY3AudW5sb2NrZWQ7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuZ3NtLnNlbGVjdENvcnJpZG9yKGRlZi5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY29ycmlkb3JQaWxscy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGlzcGF0Y2hQYW5lbChzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bkRpc3BhdGNoLmRpc2FibGVkID0gc25hcC5kaXNwYXRjaGluZztcbiAgICB0aGlzLmJ0bkRpc3BhdGNoLnRleHRDb250ZW50ID0gc25hcC5kaXNwYXRjaGluZyA/ICdEaXNwYXRjaGluZ1x1MjAyNicgOiAnRGlzcGF0Y2ggVHVybic7XG5cbiAgICBpZiAoIXNuYXAuc2VsZWN0ZWRDb3JyaWRvcklkKSB7XG4gICAgICB0aGlzLnBhbmVsTmFtZS50ZXh0Q29udGVudCA9ICdTZWxlY3QgYSBSYWlsIENvcnJpZG9yJztcbiAgICAgIHRoaXMucGFuZWxSb3V0ZS50ZXh0Q29udGVudCA9ICdUYXAgQ2hpY2FnbywgSGFybGVtLCBvciBhIGNvcnJpZG9yIHRhYiBhYm92ZSB0byBwbGFuIGRpc3BhdGNoZXMuJztcbiAgICAgIHRoaXMucGFuZWxQcm9ncmVzc0xhYmVsLnRleHRDb250ZW50ID0gJ01pbGVzdG9uZTogXHUyMDE0JztcbiAgICAgIHRoaXMucGFuZWxQcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSAnMCUnO1xuICAgICAgdGhpcy5wYW5lbERlbWFuZE5vdGUuaW5uZXJIVE1MID1cbiAgICAgICAgJ1RpcDogVGFwIHVuZGVybGluZWQgd29yZHMgbGlrZSA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJncmVhdF9taWdyYXRpb25cIj5HcmVhdCBNaWdyYXRpb248L3NwYW4+IG9yIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIm11dHVhbF9haWRcIj5NdXR1YWwgQWlkPC9zcGFuPiBmb3IgS1x1MjAxMzEyIGRlZmluaXRpb25zLic7XG4gICAgICB0aGlzLnBhbmVsRGVtYW5kTm90ZS5jbGFzc05hbWUgPSAnZGVtYW5kLW5vdGUnO1xuICAgICAgdGhpcy52YWxUcmFpbkFsbG9jLnRleHRDb250ZW50ID0gJzAnO1xuICAgICAgdGhpcy52YWxJbmtBbGxvYy50ZXh0Q29udGVudCA9ICcwJztcbiAgICAgIHRoaXMuYnRuVHJhaW5NaW51cy5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmJ0blRyYWluUGx1cy5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmJ0bklua01pbnVzLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuSW5rUGx1cy5kaXNhYmxlZCA9IHRydWU7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgeyBkZWYsIGZyb20sIHRvLCBzdGF0ZSB9ID0gdGhpcy5nc20uZ2V0Q29ycmlkb3JNZXRhKHNuYXAuc2VsZWN0ZWRDb3JyaWRvcklkKTtcbiAgICBjb25zdCBnb2FsID0gdG8ubWlsZXN0b25lR29hbCA/PyAxMDA7XG4gICAgY29uc3QgcmVxVHJhaW5zID0gdG8uYmFzZVRyYWluRGVtYW5kID8/IDI7XG4gICAgY29uc3QgcmVxSW5rID0gdG8uYmFzZUlua0RlbWFuZCA/PyAxO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgoc3RhdGUucHJvZ3Jlc3MgLyBnb2FsKSAqIDEwMCkpO1xuXG4gICAgdGhpcy5wYW5lbE5hbWUudGV4dENvbnRlbnQgPSBgJHtkZWYubmFtZX0gXHUyMTkyICR7dG8ubmFtZX1gO1xuICAgIHRoaXMucGFuZWxSb3V0ZS50ZXh0Q29udGVudCA9IGBGcm9tICR7ZnJvbS5uYW1lfSBcdTAwQjcgJHtkZWYuaGlzdG9yaWNhbFN1bW1hcnl9YDtcbiAgICB0aGlzLnBhbmVsUHJvZ3Jlc3NMYWJlbC50ZXh0Q29udGVudCA9IHN0YXRlLmJyYW5jaEVzdGFibGlzaGVkXG4gICAgICA/IGBcdTI2MDUgQ2l0eSBCcmFuY2ggRXN0YWJsaXNoZWQgKCR7Z29hbH0vJHtnb2FsfSlgXG4gICAgICA6IGBNaWxlc3RvbmU6ICR7c3RhdGUucHJvZ3Jlc3N9IC8gJHtnb2FsfSAoJHtwY3R9JSlgO1xuICAgIHRoaXMucGFuZWxQcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG5cbiAgICBpZiAoc3RhdGUuYnJhbmNoRXN0YWJsaXNoZWQpIHtcbiAgICAgIHRoaXMucGFuZWxEZW1hbmROb3RlLmlubmVySFRNTCA9XG4gICAgICAgICdCcmFuY2ggYWN0aXZlISBFeHRyYSB0cmFpbnMgJiBpbmsgc2VudCBoZXJlIGVhcm4gYm9udXMgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiY3VsdHVyYWxfcmVhY2hcIj5DdWx0dXJhbCBSZWFjaDwvc3Bhbj4uJztcbiAgICAgIHRoaXMucGFuZWxEZW1hbmROb3RlLmNsYXNzTmFtZSA9ICdkZW1hbmQtbm90ZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGlzU2hvcnQgPSBzdGF0ZS5hbGxvY2F0ZWRUcmFpbnMgPCByZXFUcmFpbnMgfHwgc3RhdGUuYWxsb2NhdGVkSW5rIDwgcmVxSW5rO1xuICAgICAgaWYgKGlzU2hvcnQpIHtcbiAgICAgICAgdGhpcy5wYW5lbERlbWFuZE5vdGUuaW5uZXJIVE1MID0gYFN1Z2dlc3RlZDogPHN0cm9uZz4ke3JlcVRyYWluc30gVHJhaW5zLCAke3JlcUlua30gSW5rPC9zdHJvbmc+IFx1MDBCNyBTaG9ydGZhbGxzIGFjdGl2YXRlIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIm11dHVhbF9haWRcIj5NdXR1YWwgQWlkPC9zcGFuPiBzdXBwb3J0LmA7XG4gICAgICAgIHRoaXMucGFuZWxEZW1hbmROb3RlLmNsYXNzTmFtZSA9ICdkZW1hbmQtbm90ZSB3YXJuJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGFuZWxEZW1hbmROb3RlLmlubmVySFRNTCA9IGBGdWxsIGRlbWFuZCBtZXQhIFJld2FyZCBvbiBtaWxlc3RvbmU6IDxzdHJvbmc+JHt0by5icmFuY2hSZXdhcmRUZXh0fTwvc3Ryb25nPmA7XG4gICAgICAgIHRoaXMucGFuZWxEZW1hbmROb3RlLmNsYXNzTmFtZSA9ICdkZW1hbmQtbm90ZSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy52YWxUcmFpbkFsbG9jLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLmFsbG9jYXRlZFRyYWlucyk7XG4gICAgdGhpcy52YWxJbmtBbGxvYy50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5hbGxvY2F0ZWRJbmspO1xuXG4gICAgdGhpcy5idG5UcmFpbk1pbnVzLmRpc2FibGVkID0gc25hcC5kaXNwYXRjaGluZyB8fCBzdGF0ZS5hbGxvY2F0ZWRUcmFpbnMgPD0gMDtcbiAgICB0aGlzLmJ0blRyYWluUGx1cy5kaXNhYmxlZCA9IHNuYXAuZGlzcGF0Y2hpbmcgfHwgc25hcC50cmFpbkNhcnNBdmFpbGFibGUgPD0gMDtcbiAgICB0aGlzLmJ0bklua01pbnVzLmRpc2FibGVkID0gc25hcC5kaXNwYXRjaGluZyB8fCBzdGF0ZS5hbGxvY2F0ZWRJbmsgPD0gMDtcbiAgICB0aGlzLmJ0bklua1BsdXMuZGlzYWJsZWQgPSBzbmFwLmRpc3BhdGNoaW5nIHx8IHNuYXAuaW5rQXZhaWxhYmxlIDw9IDA7XG4gIH1cblxuICBwcml2YXRlIG9uRGlzcGF0Y2hTdGFydGVkKHJlcG9ydDogVHVyblJlcG9ydCk6IHZvaWQge1xuICAgIGNvbnN0IGFueVRyYWluID0gcmVwb3J0Lm91dGNvbWVzLnNvbWUoKG8pID0+IG8udHJhaW5zU2VudCA+IDApO1xuICAgIGlmIChhbnlUcmFpbikge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VHJhaW4oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UHJlc3MoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uRGlzcGF0Y2hGaW5pc2hlZChyZXBvcnQ6IFR1cm5SZXBvcnQpOiB2b2lkIHtcbiAgICBjb25zdCBlc3RhYmxpc2hlZCA9IHJlcG9ydC5vdXRjb21lcy5maWx0ZXIoKG8pID0+IG8uYnJhbmNoSnVzdEVzdGFibGlzaGVkKTtcbiAgICBjb25zdCBtdXR1YWxBaWRDaXRpZXMgPSByZXBvcnQub3V0Y29tZXMuZmlsdGVyKChvKSA9PiBvLm11dHVhbEFpZEhlbHBlZCk7XG5cbiAgICBpZiAoZXN0YWJsaXNoZWQubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5TWlsZXN0b25lKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgICAgYFx1MjYwNSBDaXR5IEJyYW5jaCBFc3RhYmxpc2hlZCBpbiAke2VzdGFibGlzaGVkLm1hcCgoZSkgPT4gZS5jaXR5TmFtZSkuam9pbignLCAnKX0hICgrJHtyZXBvcnQudG90YWxSZWFjaEVhcm5lZH0gQ3VsdHVyYWwgUmVhY2gpYFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKG11dHVhbEFpZENpdGllcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlNdXR1YWxBaWQoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgTXV0dWFsLUFpZCBzb2NpZXRpZXMgc3VwcG9ydGVkICR7bXV0dWFsQWlkQ2l0aWVzLm1hcCgobSkgPT4gbS5jaXR5TmFtZSkuam9pbignICYgJyl9IGR1cmluZyBhIHNob3J0ZmFsbC4gKCske3JlcG9ydC50b3RhbFJlYWNoRWFybmVkfSBSZWFjaClgXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgICAgYFllYXIgJHtyZXBvcnQueWVhcn06IERpc3BhdGNoZXMgZGVsaXZlcmVkISArJHtyZXBvcnQudG90YWxSZWFjaEVhcm5lZH0gQ3VsdHVyYWwgUmVhY2guYFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnR1cm5Ub2FzdC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50dXJuVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnR1cm5Ub2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgMzYwMCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5FeHBsYW5hdGlvbk1vZGFsKGlkOiBFeHBsYW5hdGlvbklkKTogdm9pZCB7XG4gICAgY29uc3QgY29udGVudCA9IEVYUExBTkFUSU9OU1tpZF07XG4gICAgaWYgKCFjb250ZW50KSByZXR1cm47XG4gICAgdGhpcy5leHBsYWluVGl0bGUudGV4dENvbnRlbnQgPSBjb250ZW50LnRpdGxlO1xuICAgIHRoaXMuZXhwbGFpbkJvZHkuaW5uZXJIVE1MID0gY29udGVudC5ib2R5SHRtbDtcbiAgICB0aGlzLm1vZGFsRXhwbGFpbi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2hvd2Nhc2VHcmlkKCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdzbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IGdyaWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBncmlkLmNsYXNzTmFtZSA9ICdzaG93Y2FzZS1ncmlkJztcblxuICAgIGZvciAoY29uc3Qgd29yayBvZiBTSE9XQ0FTRV9XT1JLUykge1xuICAgICAgY29uc3QgaXNDdXJhdGVkID0gc25hcC5jdXJhdGVkV29ya3MuaW5jbHVkZXMod29yay5pZCk7XG4gICAgICBjb25zdCBtZWV0c0JyYW5jaGVzID0gc25hcC5icmFuY2hlc0VzdGFibGlzaGVkID49IHdvcmsucmVxdWlyZWRCcmFuY2hlcztcbiAgICAgIGNvbnN0IG1lZXRzSW5rID0gc25hcC5pbmtBdmFpbGFibGUgPj0gd29yay5pbmtDb3N0O1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBzaG93Y2FzZS1jYXJkJHtpc0N1cmF0ZWQgPyAnIGN1cmF0ZWQnIDogJyd9YDtcblxuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzaG93Y2FzZS1jYXJkLXRvcFwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJzaG93Y2FzZS10aHVtYlwiIHNyYz1cIiR7d29yay5zcHJpdGVQYXRofVwiIGFsdD1cIiR7d29yay50aXRsZX1cIiAvPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvd2Nhc2UtY2F0XCI+JHt3b3JrLmNhdGVnb3J5fTwvZGl2PlxuICAgICAgICAgICAgPGg0IGNsYXNzPVwic2hvd2Nhc2UtbmFtZVwiPiR7d29yay50aXRsZX08L2g0PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNob3djYXNlLWF1dGhvclwiPiR7d29yay5jcmVhdG9yfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJzaG93Y2FzZS1kZXNjXCI+JHt3b3JrLmRlc2NyaXB0aW9ufTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNob3djYXNlLXBlcmtcIj5Cb251czogKyR7d29yay5yZWFjaEJvbnVzfSBSZWFjaCAmbWlkZG90OyAke3dvcmsucGVya0xhYmVsfTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY29uc3QgYWN0aW9uQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBhY3Rpb25CdG4uY2xhc3NOYW1lID0gaXNDdXJhdGVkXG4gICAgICAgID8gJ2RlY28tYnRuIGRlY28tYnRuLW5hdnknXG4gICAgICAgIDogJ2RlY28tYnRuIGRlY28tYnRuLWdvbGQnO1xuICAgICAgYWN0aW9uQnRuLnN0eWxlLm1pbkhlaWdodCA9ICc0MHB4JztcbiAgICAgIGFjdGlvbkJ0bi5zdHlsZS53aWR0aCA9ICcxMDAlJztcblxuICAgICAgaWYgKGlzQ3VyYXRlZCkge1xuICAgICAgICBhY3Rpb25CdG4udGV4dENvbnRlbnQgPSAnXHUyNjA1IEN1cmF0ZWQgaW4gQXJjaGl2ZSc7XG4gICAgICAgIGFjdGlvbkJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKCFtZWV0c0JyYW5jaGVzKSB7XG4gICAgICAgIGFjdGlvbkJ0bi50ZXh0Q29udGVudCA9IGBSZXF1aXJlcyAke3dvcmsucmVxdWlyZWRCcmFuY2hlc30gQ2l0eSBCcmFuY2gke3dvcmsucmVxdWlyZWRCcmFuY2hlcyA+IDEgPyAnZXMnIDogJyd9YDtcbiAgICAgICAgYWN0aW9uQnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoIW1lZXRzSW5rKSB7XG4gICAgICAgIGFjdGlvbkJ0bi50ZXh0Q29udGVudCA9IGBOZWVkICR7d29yay5pbmtDb3N0fSBBdmFpbGFibGUgSW5rYDtcbiAgICAgICAgYWN0aW9uQnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGlvbkJ0bi50ZXh0Q29udGVudCA9IGBDdXJhdGUgV29yayAoJHt3b3JrLmlua0Nvc3R9IEluaylgO1xuICAgICAgICBhY3Rpb25CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5nc20uY3VyYXRlV29yayh3b3JrLmlkKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYWN0aW9uQnRuKTtcbiAgICAgIGdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuXG4gICAgdGhpcy5zaG93Y2FzZUJvZHkuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5zaG93Y2FzZUJvZHkuYXBwZW5kQ2hpbGQoZ3JpZCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdsb3NzYXJ5TGlzdCgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5Qm9keS5pbm5lckhUTUwgPSBHTE9TU0FSWV9URVJNUy5tYXAoXG4gICAgICAoZykgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm0tbmFtZVwiPiR7Zy50ZXJtfTwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Zy5kZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1yZWFsd29ybGRcIj5SZWFsLVdvcmxkIENvbm5lY3Rpb246ICR7Zy5yZWFsV29ybGRDb250ZXh0fTwvcD5cbiAgICAgIDwvZGl2PlxuICAgIGBcbiAgICApLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93Vm9jYWJQb3BvdmVyKHRlcm1JZDogc3RyaW5nLCBhbmNob3I6IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSBHTE9TU0FSWV9URVJNUy5maW5kKChnKSA9PiBnLmlkID09PSB0ZXJtSWQpO1xuICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgIHRoaXMudm9jYWJQb3BUaXRsZS50ZXh0Q29udGVudCA9IGVudHJ5LnRlcm07XG4gICAgdGhpcy52b2NhYlBvcERlZi50ZXh0Q29udGVudCA9IGVudHJ5LmRlZmluaXRpb247XG4gICAgdGhpcy52b2NhYlBvcFJlYWwudGV4dENvbnRlbnQgPSBlbnRyeS5yZWFsV29ybGRDb250ZXh0O1xuXG4gICAgdGhpcy52b2NhYlBvcG92ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgY29uc3QgcmVjdCA9IGFuY2hvci5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBwb3BSZWN0ID0gdGhpcy52b2NhYlBvcG92ZXIuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgbGVmdCA9IE1hdGgubWluKFxuICAgICAgTWF0aC5tYXgoMTIsIHJlY3QubGVmdCksXG4gICAgICB3aW5kb3cuaW5uZXJXaWR0aCAtIHBvcFJlY3Qud2lkdGggLSAxMlxuICAgICk7XG4gICAgY29uc3QgdG9wID1cbiAgICAgIHJlY3QuYm90dG9tICsgOCArIHBvcFJlY3QuaGVpZ2h0IDwgd2luZG93LmlubmVySGVpZ2h0XG4gICAgICAgID8gcmVjdC5ib3R0b20gKyA4XG4gICAgICAgIDogTWF0aC5tYXgoMTIsIHJlY3QudG9wIC0gcG9wUmVjdC5oZWlnaHQgLSA4KTtcblxuICAgIHRoaXMudm9jYWJQb3BvdmVyLnN0eWxlLmxlZnQgPSBgJHtsZWZ0fXB4YDtcbiAgICB0aGlzLnZvY2FiUG9wb3Zlci5zdHlsZS50b3AgPSBgJHt0b3B9cHhgO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVmljdG9yeU1vZGFsKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQucGxheU1pbGVzdG9uZSgpO1xuICAgIHRoaXMudmljdG9yeUJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPHAgc3R5bGU9XCJmb250LXNpemU6MTZweDtcIj5BY3Jvc3MgPHN0cm9uZz4ke3NuYXAudHVybn0gdHVybnM8L3N0cm9uZz4gKHJlYWNoaW5nIDxzdHJvbmc+JHtzbmFwLnllYXJ9PC9zdHJvbmc+KSwgeW91IGVzdGFibGlzaGVkIGFsbCA8c3Ryb25nPiR7c25hcC50b3RhbEJyYW5jaGVzfSBDaXR5IEJyYW5jaGVzPC9zdHJvbmc+IGFjcm9zcyBDaGljYWdvLCBIYXJsZW0sIERldHJvaXQsIGFuZCBMb3MgQW5nZWxlcyE8L3A+XG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpncmlkOyBncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyIDFmcjsgZ2FwOjEwcHg7IG1hcmdpbjoxNHB4IDA7XCI+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJiYWNrZ3JvdW5kOnJnYmEoMTEsMjEsNDAsMC4wOCk7IHBhZGRpbmc6MTBweDsgYm9yZGVyLXJhZGl1czo0cHg7IGJvcmRlcjoxcHggc29saWQgI0Q0QUYzNztcIj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7IHRleHQtdHJhbnNmb3JtOnVwcGVyY2FzZTsgY29sb3I6IzNBNEE2MztcIj5GaW5hbCBDdWx0dXJhbCBSZWFjaDwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MjRweDsgZm9udC13ZWlnaHQ6NzAwOyBjb2xvcjojMEIxNTI4O1wiPiR7c25hcC5zY29yZX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJiYWNrZ3JvdW5kOnJnYmEoMTEsMjEsNDAsMC4wOCk7IHBhZGRpbmc6MTBweDsgYm9yZGVyLXJhZGl1czo0cHg7IGJvcmRlcjoxcHggc29saWQgI0Q0QUYzNztcIj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7IHRleHQtdHJhbnNmb3JtOnVwcGVyY2FzZTsgY29sb3I6IzNBNEE2MztcIj5TaG93Y2FzZSBXb3JrcyBDdXJhdGVkPC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToyNHB4OyBmb250LXdlaWdodDo3MDA7IGNvbG9yOiMwQjE1Mjg7XCI+JHtzbmFwLmN1cmF0ZWRXb3Jrcy5sZW5ndGh9IC8gJHtTSE9XQ0FTRV9XT1JLUy5sZW5ndGh9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8cCBzdHlsZT1cImZvbnQtc2l6ZToxNHB4OyBjb2xvcjojM0E0QTYzO1wiPkJldHdlZW4gMTkxNiBhbmQgMTk3MCwgc2l4IG1pbGxpb24gQmxhY2sgQW1lcmljYW5zIGJ1aWx0IGVuZHVyaW5nIGNpdmljLCBsaXRlcmFyeSwgbXVzaWNhbCwgYW5kIG11dHVhbC1haWQgaW5zdGl0dXRpb25zIHRoYXQgdHJhbnNmb3JtZWQgdGhlIFVuaXRlZCBTdGF0ZXMuPC9wPlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbFZpY3RvcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcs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LE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsU0FBUztBQUFBLE1BQ1QsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osYUFDRTtBQUFBLE1BQ0YscUJBQ0U7QUFBQSxNQUNGLGtCQUFrQjtBQUFBLE1BQ2xCLFNBQVM7QUFBQSxNQUNULFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsU0FBUztBQUFBLE1BQ1QsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osYUFDRTtBQUFBLE1BQ0YscUJBQ0U7QUFBQSxNQUNGLGtCQUFrQjtBQUFBLE1BQ2xCLFNBQVM7QUFBQSxNQUNULFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNaO0FBQUEsRUFDRjtBQUVPLE1BQU0saUJBQWlDO0FBQUEsSUFDNUM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLGtCQUNFO0FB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Q3BCLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFDakIsY0FBSSxVQUFVLElBQUk7QUFBQSxRQUNwQixDQUFDO0FBQ0QsZUFBTyxpQkFBaUIsd0JBQXdCLE1BQU07QUFDcEQsY0FBSSxVQUFVLEtBQUs7QUFBQSxRQUNyQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxJQUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxVQUFVLElBQUk7QUFDbEIsYUFBSyxNQUFNLE1BQU0sWUFBWTtBQUFBLE1BQy9CO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxVQUFVLEtBQUs7QUFDbkIsYUFBSyxNQUFNLE9BQU8sWUFBWTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxlQUFlO0FBQ2IsWUFBSSxhQUFhLElBQUk7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsZUFBZSxZQUFvQjtBQUNqQyxZQUFJLGVBQWUsVUFBVTtBQUFBLE1BQy9CO0FBQUEsTUFDQSxlQUFlO0FBQ2IsWUFBSSxhQUFhO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgInB0cyIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
