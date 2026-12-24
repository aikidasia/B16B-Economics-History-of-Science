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

  // ../tmp/pf-build-phaser-shim-TFgg3N/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-TFgg3N/phaser-global-shim.cjs"(exports, module) {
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
        bgmVolume: 0.28,
        sfxVolume: 0.55,
        muteStorageKey: "winwin_table_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/boardroom_bgm.mp3",
          click: "assets/audio/sfx_click.wav",
          card_flip: "assets/audio/sfx_card_flip.wav",
          insight: "assets/audio/sfx_insight.wav",
          trust_up: "assets/audio/sfx_trust_up.wav",
          trust_down: "assets/audio/sfx_trust_down.wav",
          deal_win: "assets/audio/sfx_deal_win.wav",
          deal_fail: "assets/audio/sfx_deal_fail.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      try {
        this.audio.unlock();
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.26, fadeMs: 600 });
        }
      } catch {
      }
    }
    playSfx(key, opts) {
      try {
        this.audio.playSfx(key, {
          volume: opts?.volume ?? 0.65,
          rate: opts?.rate ?? 1,
          jitter: 0.03
        });
      } catch {
      }
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/scenarios.ts
  var SCENARIOS = [
    {
      id: "tech_contract",
      index: 0,
      title: "Scenario 1: Tech Launch Contract",
      shortTitle: "1. Tech Contract",
      maxTurns: 6,
      playerBatnaTitle: "Bootstrap funding using personal savings (steady solo project).",
      playerBatnaScore: 60,
      counterpartName: "Maya Chen",
      counterpartRole: "Founder, LumenSpark Apps",
      counterpartPortrait: "assets/sprites/portrait_maya.png",
      counterpartBatnaTitle: "Hire a slow template agency with no custom support.",
      counterpartBatnaScore: 60,
      openingDialogue: '"Thanks for meeting! I love your software portfolio, though my budget only allows a modest flat fee right now."',
      priorities: [
        {
          id: "p_demo",
          title: "Early Investor Launch Demo",
          hint: "Ask about Maya's upcoming deadlines or milestones.",
          description: "Maya pitches investors in 3 weeks and desperately needs a working early demo to unlock her next funding round."
        },
        {
          id: "p_support",
          title: "Reliable Ongoing Support",
          hint: "Ask what worries Maya after the software launches.",
          description: "Her startup has no full-time engineer yet\u2014she is happy to pay a strong monthly retainer once funded."
        },
        {
          id: "p_cashflow",
          title: "Milestone Cash-Flow Flexibility",
          hint: "Ask how her budget changes between this month and next quarter.",
          description: "Cash is tight today, but splitting payment into launch milestones eases her short-term pressure."
        }
      ],
      questions: [
        {
          id: "q_timeline",
          label: "Curiosity Question",
          text: '"What upcoming milestone or deadline matters most to your team right now?"',
          kind: "curiosity",
          trustDelta: 15,
          reply: '"Honestly? We have an investor showcase in 3 weeks. Having a live early demo would be huge for us!"',
          unlocksPriorityId: "p_demo",
          unlocksTermId: "t_fast_demo"
        },
        {
          id: "q_support",
          label: "Curiosity Question",
          text: '"Once the app goes live, what worries you most about keeping it running?"',
          kind: "curiosity",
          trustDelta: 15,
          reply: `"We don't have an in-house developer yet! After our investor round closes, I'd gladly invest in a strong ongoing support retainer."`,
          unlocksPriorityId: "p_support",
          unlocksTermId: "t_retainer"
        },
        {
          id: "q_budget",
          label: "Curiosity Question",
          text: '"How does your budget look between this month and after your launch?"',
          kind: "curiosity",
          trustDelta: 12,
          reply: '"Upfront cash is tight right now, so splitting payments across clear milestones makes saying yes much easier."',
          unlocksPriorityId: "p_cashflow",
          unlocksTermId: "t_milestones"
        },
        {
          id: "q_scope",
          label: "Curiosity Question",
          text: '"Could we start with a focused Phase-1 feature set so you launch faster?"',
          kind: "curiosity",
          trustDelta: 10,
          reply: '"Yes! Focusing on the 3 hero features first would save us both time and impress our investors."',
          unlocksTermId: "t_phased"
        },
        {
          id: "q_haggle",
          label: "Hardball Haggle (Risky)",
          text: `"Pay my full flat fee upfront or I'm walking away right now."`,
          kind: "haggle",
          trustDelta: -22,
          reply: `"Whoa\u2014I can't stretch our upfront cash that far. If we only argue over one flat price, we're stuck."`
        }
      ],
      terms: [
        {
          id: "t_base_flat",
          name: "Basic Flat-Fee Build",
          description: "Standard 8-week build for a single modest payment. Safe baseline, but small pie.",
          unlockedByDefault: true,
          playerValue: 48,
          counterpartValue: 46
        },
        {
          id: "t_fast_demo",
          name: "Accelerated 3-Week Demo",
          description: "Deliver a clickable MVP demo before Maya's investor pitch.",
          unlockedByHint: "Uncover Maya's deadline priority",
          playerValue: -6,
          counterpartValue: 34,
          isValueTrade: true
        },
        {
          id: "t_retainer",
          name: "Higher Long-Term Retainer",
          description: "12-month ongoing support & updates paid after funding closes.",
          unlockedByHint: "Uncover Maya's post-launch worry",
          playerValue: 38,
          counterpartValue: -4,
          isValueTrade: true
        },
        {
          id: "t_milestones",
          name: "Milestone Split Payment",
          description: "Pay 30% now, 70% after the investor demo succeeds.",
          unlockedByHint: "Ask about her budget timing",
          playerValue: 6,
          counterpartValue: 16
        },
        {
          id: "t_phased",
          name: "Focused Phase-1 Roadmap",
          description: "Trim low-impact extras so both sides ship cleaner, faster work.",
          unlockedByHint: "Ask about a focused Phase-1 scope",
          playerValue: 12,
          counterpartValue: 10
        }
      ],
      winLesson: "Awesome value trade! By trading an accelerated investor demo (high value to Maya) for a higher long-term support retainer (high value to you), you expanded the pie and beat both BATNAs!"
    },
    {
      id: "community_sponsor",
      index: 1,
      title: "Scenario 2: Makers Fair Sponsorship",
      shortTitle: "2. Community Sponsor",
      maxTurns: 6,
      playerBatnaTitle: "Host a small gym showcase funded by club bake sales.",
      playerBatnaScore: 65,
      counterpartName: "Marcus Vance",
      counterpartRole: "Owner, Oak & Bean Roasters",
      counterpartPortrait: "assets/sprites/portrait_marcus.png",
      counterpartBatnaTitle: "Spend the same budget on standard online banner ads.",
      counterpartBatnaScore: 65,
      openingDialogue: '"I love supporting local students, but my advertising budget is pretty tight for big cash sponsorships this season."',
      priorities: [
        {
          id: "p_foottraffic",
          title: "Weekend Family Foot Traffic",
          hint: "Ask what helps Marcus grow his neighborhood cafe.",
          description: "Marcus opened a second patio and wants local families to visit on Saturdays\u2014not just see a tiny logo on a flyer."
        },
        {
          id: "p_mentor",
          title: "Hands-On Youth Mentorship",
          hint: "Ask what makes community events meaningful to him.",
          description: "He used to be a robotics kid himself and would love to judge projects and mentor teams!"
        },
        {
          id: "p_multiyear",
          title: "Multi-Year Neighborhood Partner",
          hint: "Ask how he thinks about one-time ads vs. lasting partnerships.",
          description: "One-day banners are forgotten quickly; a 2-year Founding Partner title builds real neighborhood trust."
        }
      ],
      questions: [
        {
          id: "q2_traffic",
          label: "Curiosity Question",
          text: '"What kind of neighborhood connection actually helps your cafe thrive?"',
          kind: "curiosity",
          trustDelta: 15,
          reply: '"When families stop by on weekends and experience the space! A live robot demo on our patio would draw a joyful crowd."',
          unlocksPriorityId: "p_foottraffic",
          unlocksTermId: "t2_popup"
        },
        {
          id: "q2_mentor",
          label: "Curiosity Question",
          text: '"Beyond a logo, how would you enjoy being involved with our student makers?"',
          kind: "curiosity",
          trustDelta: 15,
          reply: '"I actually built bots in high school! Hosting a student mentor Q&A and judging awards would mean the world to me."',
          unlocksPriorityId: "p_mentor",
          unlocksTermId: "t2_mentor_role"
        },
        {
          id: "q2_multiyear",
          label: "Curiosity Question",
          text: '"Do you prefer one-off event promos or steady seasonal partnerships?"',
          kind: "curiosity",
          trustDelta: 12,
          reply: '"Steady partnerships! If we spread support across two years as Founding Partner, I can budget much more generously."',
          unlocksPriorityId: "p_multiyear",
          unlocksTermId: "t2_multiyear"
        },
        {
          id: "q2_inkind",
          label: "Curiosity Question",
          text: '"Could we swap part of the cash ask for snacks and meeting space at your cafe?"',
          kind: "curiosity",
          trustDelta: 10,
          reply: '"Oh, absolutely! Providing cocoa, pastries, and workshop tables costs me way less than writing a big check."',
          unlocksTermId: "t2_inkind"
        },
        {
          id: "q2_haggle",
          label: "Hardball Haggle (Risky)",
          text: '"Every other business gives us $2,000 cash\u2014can you match it or not?"',
          kind: "haggle",
          trustDelta: -22,
          reply: `"Pressuring me on a flat cash number doesn't fit how a small neighborhood shop operates."`
        }
      ],
      terms: [
        {
          id: "t2_base",
          name: "Standard Banner Cash Tier",
          description: "Modest cash donation with a small logo printed on the gym banner.",
          unlockedByDefault: true,
          playerValue: 44,
          counterpartValue: 42
        },
        {
          id: "t2_popup",
          name: "Saturday Cafe Robot Pop-Up",
          description: "Students showcase mini-bots at Oak & Bean, bringing local families in.",
          unlockedByHint: "Ask what helps his cafe thrive",
          playerValue: 4,
          counterpartValue: 32,
          isValueTrade: true
        },
        {
          id: "t2_multiyear",
          name: "2-Year Founding Partner Grant",
          description: "Predictable two-year funding commitment that secures next year's fair too.",
          unlockedByHint: "Ask about one-off vs. steady partnerships",
          playerValue: 32,
          counterpartValue: 10,
          isValueTrade: true
        },
        {
          id: "t2_inkind",
          name: "In-Kind Refreshments & Space",
          description: "Marcus supplies event snacks and build-night tables at low wholesale cost.",
          unlockedByHint: "Ask about swapping cash for snacks/space",
          playerValue: 22,
          counterpartValue: -4,
          isValueTrade: true
        },
        {
          id: "t2_mentor_role",
          name: "Lead Mentor & Judge Spotlight",
          description: "Marcus mentors teams and presents the Innovation Award.",
          unlockedByHint: "Ask how he wants to be involved",
          playerValue: 10,
          counterpartValue: 18
        }
      ],
      winLesson: "Brilliant! Instead of demanding pure cash, you traded Saturday foot traffic and mentorship for in-kind resources and multi-year stability\u2014a textbook Win-Win!"
    },
    {
      id: "studio_commission",
      index: 2,
      title: "Scenario 3: Youth Studio Exhibit Site",
      shortTitle: "3. Studio Design",
      maxTurns: 6,
      playerBatnaTitle: "Take a quick freelance flyer job with no portfolio credit.",
      playerBatnaScore: 70,
      counterpartName: "Elena Navarro",
      counterpartRole: "Director, Solstice Youth Studio",
      counterpartPortrait: "assets/sprites/portrait_elena.png",
      counterpartBatnaTitle: "Keep last year's clunky website for another season.",
      counterpartBatnaScore: 68,
      openingDialogue: `"Our youth art studio badly needs a fresh online gallery, though our nonprofit grant can't pay big agency rates."`,
      priorities: [
        {
          id: "p3_upload",
          title: "Easy Student Art Uploads",
          hint: "Ask what slows Elena's staff down on their current website.",
          description: "Teachers spend hours formatting student art photos\u2014an easy upload tool saves their team every week."
        },
        {
          id: "p3_credit",
          title: "Public Spotlight & Portfolio Credit",
          hint: "Ask what recognition or connections the studio can offer.",
          description: "The studio's spring gallery gets local press coverage and museum board visits\u2014huge visibility for your portfolio!"
        },
        {
          id: "p3_grant",
          title: "2-Year Grant Maintenance Stipend",
          hint: "Ask how her nonprofit arts grants are renewed each year.",
          description: "Her annual tech grant easily covers a recurring 2-year maintenance stipend even if upfront funds are small."
        }
      ],
      questions: [
        {
          id: "q3_upload",
          label: "Curiosity Question",
          text: '"What is the biggest headache for your teachers when updating the current gallery?"',
          kind: "curiosity",
          trustDelta: 15,
          reply: '"Formatting student artwork takes forever! A simple drag-and-drop upload page would save our teachers hours every week."',
          unlocksPriorityId: "p3_upload",
          unlocksTermId: "t3_uploader"
        },
        {
          id: "q3_credit",
          label: "Curiosity Question",
          text: '"Besides the fee, are there ways we could share credit at the spring showcase?"',
          kind: "curiosity",
          trustDelta: 15,
          reply: '"Yes! We can feature your name in the press release, credit you on the site footer, and write a glowing recommendation letter."',
          unlocksPriorityId: "p3_credit",
          unlocksTermId: "t3_credit"
        },
        {
          id: "q3_grant",
          label: "Curiosity Question",
          text: '"How does your nonprofit grant schedule work across the next two years?"',
          kind: "curiosity",
          trustDelta: 12,
          reply: '"Our annual digital arts grant renews every fall, so I can guarantee a steady 2-year upkeep stipend!"',
          unlocksPriorityId: "p3_grant",
          unlocksTermId: "t3_stipend"
        },
        {
          id: "q3_template",
          label: "Curiosity Question",
          text: '"Would you mind if I build reusable gallery templates I can showcase in my portfolio?"',
          kind: "curiosity",
          trustDelta: 10,
          reply: '"Not at all\u2014as long as student privacy is protected, you can proudly showcase the design system!"',
          unlocksTermId: "t3_template"
        },
        {
          id: "q3_haggle",
          label: "Hardball Haggle (Risky)",
          text: '"Nonprofit or not, double your upfront budget or find someone else."',
          kind: "haggle",
          trustDelta: -24,
          reply: `"I wish I could, truly, but our grant rules cap upfront spending. Pushing harder won't create money that isn't there."`
        }
      ],
      terms: [
        {
          id: "t3_base",
          name: "Basic Gallery Redesign",
          description: "Clean visual refresh funded by this semester's small grant.",
          unlockedByDefault: true,
          playerValue: 45,
          counterpartValue: 46
        },
        {
          id: "t3_uploader",
          name: "Simple Student Upload Tool",
          description: "One-click gallery uploader that saves teachers hours every week.",
          unlockedByHint: "Ask about teachers' biggest headache",
          playerValue: -5,
          counterpartValue: 34,
          isValueTrade: true
        },
        {
          id: "t3_stipend",
          name: "2-Year Grant Upkeep Stipend",
          description: "Reliable recurring seasonal pay funded by the annual arts grant.",
          unlockedByHint: "Ask about her grant renewal schedule",
          playerValue: 30,
          counterpartValue: 6,
          isValueTrade: true
        },
        {
          id: "t3_credit",
          name: "Press Credit & Recommendation",
          description: "Featured designer bio at the city showcase plus a director referral.",
          unlockedByHint: "Ask about shared credit at the showcase",
          playerValue: 22,
          counterpartValue: 4,
          isValueTrade: true
        },
        {
          id: "t3_template",
          name: "Reusable Portfolio Case Study",
          description: "Permission to publish the gallery layout as a flagship portfolio piece.",
          unlockedByHint: "Ask about reusing the design system",
          playerValue: 14,
          counterpartValue: 6
        }
      ],
      winLesson: "Masterful negotiation! When upfront cash is capped, combining grant-cycle stability, portfolio credit, and teacher-saving tools creates huge value for both sides!"
    }
  ];

  // src/engine/NegotiationEngine.ts
  var TUTORIAL_STEPS = [
    {
      eyebrow: "Quick Guide \u2014 Step 1 of 4",
      title: "Welcome to the Win-Win Table!",
      body: "Weak negotiators argue over one fixed price. Pros uncover what the other person truly cares about (their Interests) and build creative trades where BOTH sides come out ahead!"
    },
    {
      eyebrow: "Quick Guide \u2014 Step 2 of 4",
      title: "Step 1: Know Your BATNA (Safety Net)",
      body: 'Check your golden BATNA card on the left. BATNA stands for "Best Alternative to a Negotiated Agreement"\u2014your backup plan if you walk away. Any deal you sign MUST beat your BATNA score!'
    },
    {
      eyebrow: "Quick Guide \u2014 Step 3 of 4",
      title: "Step 2: Ask Curiosity Questions",
      body: "Tap the teal Diagnostic Curiosity Cards to ask open questions. They build Trust and reveal glowing Hidden Priority cards\u2014unlocking creative new deal terms! Watch out: aggressive hardball haggling drops Trust."
    },
    {
      eyebrow: "Quick Guide \u2014 Step 4 of 4",
      title: "Step 3: Find the ZOPA & Close the Deal",
      body: 'In the center ZOPA Deal Table, toggle unlocked terms to combine a Value Trade. When BOTH value bars pass their golden BATNA markers, you are inside the ZOPA (Zone of Possible Agreement). Hit "Propose Deal" to win!'
    }
  ];
  var STORAGE_KEY = "winwin_table_progress_v1";
  var NegotiationEngine = class extends eventemitter3_default {
    screen = "title";
    selectedScenarioId = SCENARIOS[0].id;
    scenario = SCENARIOS[0];
    turn = 1;
    trust = 50;
    score = 0;
    dialogue = "";
    askedQuestionIds = /* @__PURE__ */ new Set();
    revealedPriorityIds = /* @__PURE__ */ new Set();
    unlockedTermIds = /* @__PURE__ */ new Set();
    selectedTermIds = /* @__PURE__ */ new Set();
    lastEvaluation = null;
    tutorialActive = false;
    tutorialStepIndex = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    activePopup = null;
    progress = {
      completedScenarioIds: [],
      tutorialSeen: false,
      highScore: 0
    };
    simTime = 0;
    constructor() {
      super();
      this.loadScenarioState(SCENARIOS[0], false);
    }
    async hydrateProgress() {
      try {
        const saved = await loadState(STORAGE_KEY, {
          completedScenarioIds: [],
          tutorialSeen: false,
          highScore: 0
        });
        if (saved && Array.isArray(saved.completedScenarioIds)) {
          this.progress = saved;
        }
      } catch {
      }
      this.emit("state-changed");
    }
    persistProgress() {
      saveState(STORAGE_KEY, this.progress).catch(() => {
      });
    }
    isScenarioUnlocked(scenarioId) {
      const idx = SCENARIOS.findIndex((s) => s.id === scenarioId);
      if (idx <= 0) return true;
      const prevId = SCENARIOS[idx - 1].id;
      return this.progress.completedScenarioIds.includes(prevId) || this.progress.completedScenarioIds.includes(scenarioId);
    }
    selectTitleScenario(scenarioId) {
      if (!this.isScenarioUnlocked(scenarioId)) return;
      this.selectedScenarioId = scenarioId;
      this.emit("state-changed");
    }
    startScenario(scenarioId, showTutorialIfFirst = true) {
      const targetId = scenarioId ?? this.selectedScenarioId;
      const found = SCENARIOS.find((s) => s.id === targetId) ?? SCENARIOS[0];
      this.selectedScenarioId = found.id;
      this.loadScenarioState(found, true);
      this.screen = "playing";
      if (showTutorialIfFirst && !this.progress.tutorialSeen && found.index === 0) {
        this.tutorialActive = true;
        this.tutorialStepIndex = 0;
      } else {
        this.tutorialActive = false;
      }
      this.emit("scenario-started", found);
      this.emit("state-changed");
    }
    openTutorial() {
      this.tutorialActive = true;
      this.tutorialStepIndex = 0;
      this.emit("state-changed");
    }
    nextTutorialStep() {
      if (!this.tutorialActive) return;
      if (this.tutorialStepIndex + 1 < TUTORIAL_STEPS.length) {
        this.tutorialStepIndex += 1;
      } else {
        this.closeTutorial();
        return;
      }
      this.emit("state-changed");
    }
    closeTutorial() {
      this.tutorialActive = false;
      this.progress.tutorialSeen = true;
      this.persistProgress();
      this.emit("state-changed");
    }
    dismissPopup() {
      this.activePopup = null;
      this.emit("state-changed");
    }
    returnToTitle() {
      this.screen = "title";
      this.tutorialActive = false;
      this.activePopup = null;
      this.lastEvaluation = null;
      this.emit("state-changed");
    }
    loadScenarioState(sc, resetScore) {
      this.scenario = sc;
      this.turn = 1;
      this.trust = 50;
      if (resetScore) {
        this.score = 0;
      }
      this.dialogue = sc.openingDialogue;
      this.askedQuestionIds = /* @__PURE__ */ new Set();
      this.revealedPriorityIds = /* @__PURE__ */ new Set();
      this.unlockedTermIds = new Set(
        sc.terms.filter((t) => t.unlockedByDefault).map((t) => t.id)
      );
      this.selectedTermIds = new Set(
        sc.terms.filter((t) => t.unlockedByDefault).map((t) => t.id)
      );
      this.lastEvaluation = null;
      this.activePopup = null;
    }
    askQuestion(questionId) {
      if (this.screen !== "playing") return;
      const q = this.scenario.questions.find((item) => item.id === questionId);
      if (!q || this.askedQuestionIds.has(q.id)) return;
      if (this.turn > this.scenario.maxTurns) return;
      this.askedQuestionIds.add(q.id);
      this.turn = Math.min(this.scenario.maxTurns + 1, this.turn + 1);
      const prevTrust = this.trust;
      this.trust = Math.max(0, Math.min(100, this.trust + q.trustDelta));
      this.dialogue = q.reply;
      let unlockedPriority = false;
      if (q.unlocksPriorityId && !this.revealedPriorityIds.has(q.unlocksPriorityId)) {
        this.revealedPriorityIds.add(q.unlocksPriorityId);
        unlockedPriority = true;
      }
      if (q.unlocksTermId) {
        this.unlockedTermIds.add(q.unlocksTermId);
      }
      if (unlockedPriority) {
        this.emit("insight-unlocked", { priorityId: q.unlocksPriorityId, trust: this.trust });
        this.triggerConceptOnce(
          "first_priority",
          "Interest-Based Bargaining",
          "You Uncovered a Hidden Interest!",
          "Notice how asking a curious question revealed WHY they care\u2014not just a price tag. That unlocked a new Deal Term on the center table that you can combine into a Win-Win trade!"
        );
      } else if (q.kind === "haggle") {
        this.emit("trust-dropped", { delta: this.trust - prevTrust, trust: this.trust });
        this.triggerConceptOnce(
          "first_haggle",
          "Watch Your Trust Meter!",
          "Positional Haggling Shrinks Trust",
          'Demanding one fixed number ("take it or leave it") is called Positional Bargaining. It lowers Trust and hides creative options. Try Diagnostic Curiosity Questions instead to uncover shared value!'
        );
      } else {
        this.emit("trust-changed", { delta: this.trust - prevTrust, trust: this.trust });
      }
      this.emit("state-changed");
    }
    toggleTerm(termId) {
      if (this.screen !== "playing") return;
      if (!this.unlockedTermIds.has(termId)) return;
      if (this.selectedTermIds.has(termId)) {
        this.selectedTermIds.delete(termId);
      } else {
        this.selectedTermIds.add(termId);
      }
      const preview = this.getLiveDealMetrics();
      this.emit("deal-updated", preview);
      if (preview.inZopa) {
        this.triggerConceptOnce(
          "first_zopa",
          "Zone of Possible Agreement (ZOPA)",
          "You Found the Win-Win Zone!",
          `Both deal bars just passed their golden BATNA markers! That means this package beats BOTH your backup plan and your counterpart's backup plan. You can keep expanding the pie or click "Propose Deal" now!`
        );
      }
      this.emit("state-changed");
    }
    getLiveDealMetrics() {
      let playerValue = 0;
      let counterpartValue = 0;
      for (const term of this.scenario.terms) {
        if (this.selectedTermIds.has(term.id)) {
          playerValue += term.playerValue;
          counterpartValue += term.counterpartValue;
        }
      }
      let trustBonus = 0;
      if (this.trust >= 75) trustBonus = 6;
      else if (this.trust >= 60) trustBonus = 3;
      else if (this.trust < 35) trustBonus = -10;
      if (this.selectedTermIds.size > 0) {
        counterpartValue += trustBonus;
      }
      playerValue = Math.max(0, playerValue);
      counterpartValue = Math.max(0, counterpartValue);
      const beatsPlayer = playerValue > this.scenario.playerBatnaScore;
      const beatsCounterpart = counterpartValue > this.scenario.counterpartBatnaScore;
      const inZopa = beatsPlayer && beatsCounterpart;
      const pieScore = playerValue + counterpartValue;
      return {
        playerValue,
        counterpartValue,
        beatsPlayer,
        beatsCounterpart,
        inZopa,
        trustBonus,
        pieScore
      };
    }
    proposeDeal() {
      if (this.screen !== "playing") return null;
      const m = this.getLiveDealMetrics();
      const sc = this.scenario;
      let outcome = "no-deal";
      let headline = "No Deal Yet \u2014 Outside the ZOPA";
      let summary = "";
      let lesson = "";
      if (m.inZopa) {
        outcome = "win-win";
        const surplus = m.playerValue - sc.playerBatnaScore + (m.counterpartValue - sc.counterpartBatnaScore);
        this.score = Math.round(m.pieScore + this.trust + surplus);
        headline = "Win-Win Agreement Closed!";
        summary = `${sc.counterpartName} happily signs the agreement! Both of you beat your backup plans (BATNAs) and expanded the pie to ${m.pieScore} combined value.`;
        lesson = sc.winLesson;
        if (!this.progress.completedScenarioIds.includes(sc.id)) {
          this.progress.completedScenarioIds.push(sc.id);
        }
        if (this.score > this.progress.highScore) {
          this.progress.highScore = this.score;
        }
        this.persistProgress();
        this.screen = "gameover";
        this.emit("deal-win", { score: this.score, pieScore: m.pieScore });
      } else if (m.beatsPlayer && !m.beatsCounterpart) {
        outcome = "partial";
        headline = `${sc.counterpartName} Declined (Win-Lose Offer)`;
        summary = `This deal beats your BATNA (${m.playerValue} vs ${sc.playerBatnaScore}), but it falls short of ${sc.counterpartName}'s fallback plan. A durable deal must work for BOTH sides!`;
        lesson = "Tip: Ask more Curiosity Questions to uncover what matters most to your counterpart, then add a term that gives them big value at low cost to you.";
        this.emit("deal-rejected", { reason: "counterpart" });
      } else if (!m.beatsPlayer && m.beatsCounterpart) {
        outcome = "partial";
        headline = "Wait\u2014That Deal Hurts Your BATNA!";
        summary = `${sc.counterpartName} would love this deal, but ${m.playerValue} pts is worse than your own backup plan (${sc.playerBatnaScore} pts). Never sign a deal worse than your BATNA!`;
        lesson = "Tip: Pair what they want with a high-value term for you (like a long-term retainer, multi-year grant, or shared credit) so both sides win.";
        this.emit("deal-rejected", { reason: "player" });
      } else {
        outcome = "no-deal";
        headline = "Deadlock \u2014 Below Both BATNAs";
        summary = `Right now this package doesn't beat either side's backup plan. That's what happens when negotiators stick to one small flat offer instead of expanding the pie.`;
        lesson = "Tip: Use your Diagnostic Curiosity Questions on the left to unlock creative Value Trade cards, then combine them in the center ZOPA table!";
        this.emit("deal-rejected", { reason: "both" });
      }
      const evaluation = {
        outcome,
        playerValue: m.playerValue,
        playerBatna: sc.playerBatnaScore,
        beatsPlayerBatna: m.beatsPlayer,
        counterpartValue: m.counterpartValue,
        counterpartBatna: sc.counterpartBatnaScore,
        beatsCounterpartBatna: m.beatsCounterpart,
        pieScore: m.pieScore,
        trustBonus: m.trustBonus,
        headline,
        summary,
        lesson
      };
      this.lastEvaluation = evaluation;
      this.emit("deal-evaluated", evaluation);
      this.emit("state-changed");
      return evaluation;
    }
    dismissResultToContinue() {
      this.lastEvaluation = null;
      if (this.screen === "gameover") {
        this.screen = "playing";
      }
      this.emit("state-changed");
    }
    getNextScenario() {
      const nextIdx = this.scenario.index + 1;
      return nextIdx < SCENARIOS.length ? SCENARIOS[nextIdx] : null;
    }
    triggerConceptOnce(id, eyebrow, title, body) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      this.activePopup = { id, eyebrow, title, body };
    }
    sim(seconds) {
      this.simTime += Math.max(0, seconds);
    }
    getSnapshot() {
      const m = this.getLiveDealMetrics();
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.max(0, this.scenario.maxTurns - this.turn + 1),
        scenarioId: this.scenario.id,
        turn: this.turn,
        maxTurns: this.scenario.maxTurns,
        trust: this.trust,
        revealedPriorities: this.revealedPriorityIds.size,
        totalPriorities: this.scenario.priorities.length,
        inZopa: m.inZopa,
        selectedTermIds: Array.from(this.selectedTermIds),
        player: {
          batna: this.scenario.playerBatnaScore,
          dealValue: m.playerValue,
          trust: this.trust
        }
      };
    }
  };

  // src/scenes/BoardroomScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BoardroomScene = class extends import_phaser.default.Scene {
    engine;
    bgImage;
    mugSprite;
    notebookSprite;
    tabletSprite;
    auraGraphics;
    fxGraphics;
    motes = [];
    sparkles = [];
    elapsed = 0;
    targetAuraRadius = 90;
    currentAuraRadius = 90;
    auraInZopa = false;
    boundOnResize;
    boundOnInsight;
    boundOnDealUpdated;
    boundOnDealWin;
    boundOnTrustDropped;
    constructor(engine) {
      super({ key: "BoardroomScene" });
      this.engine = engine;
    }
    preload() {
      this.load.image("boardroom_bg", "assets/backgrounds/boardroom_table.png");
      this.load.image("prop_mug", "assets/sprites/prop_coffee_mug.png");
      this.load.image("prop_notebook", "assets/sprites/prop_notebook.png");
      this.load.image("prop_tablet", "assets/sprites/prop_tablet.png");
    }
    create() {
      this.elapsed = 0;
      this.sparkles = [];
      this.motes = [];
      this.bgImage = this.add.image(0, 0, "boardroom_bg").setOrigin(0.5);
      this.mugSprite = this.add.image(0, 0, "prop_mug").setOrigin(0.5).setAlpha(0.9);
      this.notebookSprite = this.add.image(0, 0, "prop_notebook").setOrigin(0.5).setAlpha(0.88).setAngle(-7);
      this.tabletSprite = this.add.image(0, 0, "prop_tablet").setOrigin(0.5).setAlpha(0.88).setAngle(6);
      this.auraGraphics = this.add.graphics();
      this.fxGraphics = this.add.graphics();
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < 24; i++) {
        this.motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 10,
          vy: -4 - Math.random() * 8,
          radius: 1.5 + Math.random() * 2.2,
          alpha: 0.15 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.layoutScene(w, h);
      this.boundOnResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundOnResize);
      this.boundOnInsight = () => {
        this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.5, 22, 15382366);
      };
      this.boundOnDealUpdated = (m) => {
        this.auraInZopa = m.inZopa;
        this.targetAuraRadius = 70 + Math.min(180, m.pieScore * 0.85);
        if (m.inZopa) {
          this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.5, 16, 3725760);
        }
      };
      this.boundOnDealWin = () => {
        this.auraInZopa = true;
        this.targetAuraRadius = 250;
        this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.48, 48, 3462041);
        this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.48, 30, 16767370);
      };
      this.boundOnTrustDropped = () => {
        this.spawnBurst(this.scale.width * 0.5, this.scale.height * 0.5, 14, 16281969);
      };
      this.engine.on("insight-unlocked", this.boundOnInsight);
      this.engine.on("deal-updated", this.boundOnDealUpdated);
      this.engine.on("deal-win", this.boundOnDealWin);
      this.engine.on("trust-dropped", this.boundOnTrustDropped);
      this.events.once("shutdown", () => {
        if (this.boundOnResize) this.scale.off("resize", this.boundOnResize);
        if (this.boundOnInsight) this.engine.off("insight-unlocked", this.boundOnInsight);
        if (this.boundOnDealUpdated) this.engine.off("deal-updated", this.boundOnDealUpdated);
        if (this.boundOnDealWin) this.engine.off("deal-win", this.boundOnDealWin);
        if (this.boundOnTrustDropped) this.engine.off("trust-dropped", this.boundOnTrustDropped);
      });
    }
    layoutScene(width, height) {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const texW = 2048;
      const texH = 1024;
      const coverScale = Math.max(width / texW, height / texH);
      this.bgImage.setPosition(cx, cy).setScale(coverScale);
      const propScale = Math.max(0.28, Math.min(0.54, Math.min(width, height) / 1450));
      this.mugSprite.setPosition(width * 0.06, height * 0.88).setScale(propScale);
      this.notebookSprite.setPosition(width * 0.93, height * 0.88).setScale(propScale * 1.15);
      this.tabletSprite.setPosition(width * 0.93, height * 0.14).setScale(propScale * 1.05);
    }
    spawnBurst(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 55 + Math.random() * 175;
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.55,
          color,
          size: 2.5 + Math.random() * 3.5
        });
      }
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.elapsed += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      const cx = w * 0.5;
      const cy = h * 0.52;
      this.currentAuraRadius += (this.targetAuraRadius - this.currentAuraRadius) * Math.min(1, dt * 4);
      const pulse = Math.sin(this.elapsed * 2.2) * 8;
      const r = this.currentAuraRadius + pulse;
      this.auraGraphics.clear();
      const ringColor = this.auraInZopa ? 3725760 : 15382366;
      const outerAlpha = this.auraInZopa ? 0.16 : 0.09;
      this.auraGraphics.fillStyle(ringColor, outerAlpha * 0.65);
      this.auraGraphics.fillCircle(cx, cy, r * 1.15);
      this.auraGraphics.lineStyle(2, ringColor, this.auraInZopa ? 0.45 : 0.22);
      this.auraGraphics.strokeCircle(cx, cy, r);
      this.auraGraphics.lineStyle(1.5, 16767370, this.auraInZopa ? 0.35 : 0.15);
      this.auraGraphics.strokeCircle(cx, cy, r * 0.72);
      this.fxGraphics.clear();
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        const a = m.alpha * (0.65 + 0.35 * Math.sin(this.elapsed * 1.8 + m.phase));
        this.fxGraphics.fillStyle(16768921, a);
        this.fxGraphics.fillCircle(m.x, m.y, m.radius);
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const p = this.sparkles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.sparkles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        const t = 1 - p.life / p.maxLife;
        this.fxGraphics.fillStyle(p.color, t * 0.9);
        this.fxGraphics.fillCircle(p.x, p.y, p.size * t);
      }
    }
  };

  // src/data/glossary.ts
  var GLOSSARY_ENTRIES = [
    {
      term: "BATNA",
      shortName: "Best Alternative to a Negotiated Agreement",
      plainDefinition: 'Your backup plan if you walk away without a deal. Knowing your BATNA protects you from saying "yes" to a bad agreement.',
      example: "Example: Bootstrapping your app with personal savings gives you 60 points of safety\u2014so any contract you sign must beat 60!"
    },
    {
      term: "ZOPA",
      shortName: "Zone of Possible Agreement",
      plainDefinition: "The overlap where a proposed deal is better than BOTH sides' backup plans (BATNAs). Inside the ZOPA, everyone wins by saying yes.",
      example: "Example: When your deal gives you 85+ points and Maya 85+ points, both of you beat your 60-point backups!"
    },
    {
      term: "Interest vs. Position",
      shortName: "Why they want it vs. What they ask for",
      plainDefinition: 'A "position" is a single demand (like "Pay me $10,000"). An "interest" is the real reason underneath (like needing an early demo for investors).',
      example: "Tip: Fighting over positions leads to deadlocks; solving underlying interests unlocks creative trades."
    },
    {
      term: "Expanding the Pie",
      shortName: "Creating more total value together",
      plainDefinition: "Instead of arguing over how to split one fixed slice, both sides trade things that cost one person little but mean a lot to the other.",
      example: "Example: Delivering a fast demo costs you a little extra focus, but means everything to a startup founder\u2014who happily pays a steady retainer in return!"
    },
    {
      term: "Diagnostic Curiosity Question",
      shortName: 'Asking "why" and "what matters most"',
      plainDefinition: "Open, friendly questions that uncover hidden goals, worries, and timelines while building high trust at the table.",
      example: 'Example: "What milestone matters most to your team this month?"'
    },
    {
      term: "Value Trade (Logrolling)",
      shortName: "Trading high-value, low-cost items",
      plainDefinition: "Pairing a term that helps your counterpart a lot with a term that helps you a lot\u2014turning a tug-of-war into teamwork.",
      example: "Example: Trading an accelerated launch demo for a long-term support retainer."
    }
  ];

  // src/ui/TabletopUI.ts
  var TabletopUI = class {
    engine;
    audio;
    activeMobileTab = "player";
    glossaryOpen = false;
    // Cached DOM references
    titleScreen = document.getElementById("title-screen");
    titleScenarioPicker = document.getElementById("title-scenario-picker");
    btnStartGame = document.getElementById("btn-start-game");
    topHud = document.getElementById("top-hud");
    hudScenario = document.getElementById("hud-scenario");
    hudRound = document.getElementById("hud-round");
    hudTrustBar = document.getElementById("hud-trust-bar");
    hudTrustVal = document.getElementById("hud-trust-val");
    btnGlossary = document.getElementById("btn-glossary");
    btnTutorial = document.getElementById("btn-tutorial");
    btnMute = document.getElementById("btn-mute");
    btnMenu = document.getElementById("btn-menu");
    mobileTabs = document.getElementById("mobile-tabs");
    boardGrid = document.getElementById("board-grid");
    panelPlayer = document.getElementById("panel-player");
    panelTable = document.getElementById("panel-table");
    panelCounterpart = document.getElementById("panel-counterpart");
    playerBatnaScore = document.getElementById("player-batna-score");
    playerBatnaDesc = document.getElementById("player-batna-desc");
    questionsLeftLabel = document.getElementById("questions-left-label");
    questionsList = document.getElementById("questions-list");
    zopaBadge = document.getElementById("zopa-badge");
    meterPlayer = document.getElementById("meter-player");
    meterPlayerStatus = document.getElementById("meter-player-status");
    meterPlayerFill = document.getElementById("meter-player-fill");
    meterPlayerMarker = document.getElementById("meter-player-marker");
    meterPlayerVal = document.getElementById("meter-player-val");
    meterPlayerGoal = document.getElementById("meter-player-goal");
    meterCp = document.getElementById("meter-cp");
    meterCpName = document.getElementById("meter-cp-name");
    meterCpStatus = document.getElementById("meter-cp-status");
    meterCpFill = document.getElementById("meter-cp-fill");
    meterCpMarker = document.getElementById("meter-cp-marker");
    meterCpVal = document.getElementById("meter-cp-val");
    meterCpGoal = document.getElementById("meter-cp-goal");
    termsGrid = document.getElementById("terms-grid");
    zopaHint = document.getElementById("zopa-hint");
    btnPropose = document.getElementById("btn-propose");
    prioritiesCount = document.getElementById("priorities-count");
    cpPortraitRing = document.getElementById("cp-portrait-ring");
    cpPortrait = document.getElementById("cp-portrait");
    cpName = document.getElementById("cp-name");
    cpRole = document.getElementById("cp-role");
    cpMood = document.getElementById("cp-mood");
    cpDialogue = document.getElementById("cp-dialogue");
    prioritiesList = document.getElementById("priorities-list");
    tutorialModal = document.getElementById("tutorial-banner");
    tutDots = document.getElementById("tut-dots");
    tutEyebrow = document.getElementById("tut-eyebrow");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    btnTutSkip = document.getElementById("btn-tut-skip");
    btnTutNext = document.getElementById("btn-tut-next");
    conceptModal = document.getElementById("concept-modal");
    conceptEyebrow = document.getElementById("concept-eyebrow");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    btnConceptOk = document.getElementById("btn-concept-ok");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    resultModal = document.getElementById("result-modal");
    resultEyebrow = document.getElementById("result-eyebrow");
    resultTitle = document.getElementById("result-title");
    resultSummary = document.getElementById("result-summary");
    resPlayerBox = document.getElementById("res-player-box");
    resPlayerVal = document.getElementById("res-player-val");
    resPlayerNote = document.getElementById("res-player-note");
    resCpBox = document.getElementById("res-cp-box");
    resCpLabel = document.getElementById("res-cp-label");
    resCpVal = document.getElementById("res-cp-val");
    resCpNote = document.getElementById("res-cp-note");
    resultLesson = document.getElementById("result-lesson");
    resultActions = document.getElementById("result-actions");
    constructor(engine, audio) {
      this.engine = engine;
      this.audio = audio;
      this.populateGlossary();
      this.bindEvents();
      this.render();
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const item of GLOSSARY_ENTRIES) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `
        <strong>${item.term} \u2014 ${item.shortName}</strong>
        <div class="g-plain">${item.plainDefinition}</div>
        <div class="g-ex">${item.example}</div>
      `;
        this.glossaryList.appendChild(div);
      }
    }
    bindEvents() {
      const unlockAudio = () => this.audio.unlockAndStartBgm();
      this.btnStartGame.addEventListener("click", () => {
        unlockAudio();
        this.audio.playSfx("click");
        this.engine.startScenario(this.engine.selectedScenarioId, true);
      });
      this.btnGlossary.addEventListener("click", () => {
        unlockAudio();
        this.audio.playSfx("click");
        this.glossaryOpen = true;
        this.render();
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.glossaryOpen = false;
        this.render();
      });
      this.btnTutorial.addEventListener("click", () => {
        unlockAudio();
        this.audio.playSfx("click");
        this.engine.openTutorial();
      });
      this.btnMute.addEventListener("click", () => {
        unlockAudio();
        this.audio.toggleMute();
        this.renderMuteButton();
      });
      this.btnMenu.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.glossaryOpen = false;
        this.engine.returnToTitle();
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.engine.closeTutorial();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.engine.nextTutorialStep();
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.engine.dismissPopup();
      });
      this.btnPropose.addEventListener("click", () => {
        unlockAudio();
        const result = this.engine.proposeDeal();
        if (result) {
          this.audio.playSfx(result.outcome === "win-win" ? "deal_win" : "deal_fail");
        }
      });
      this.mobileTabs.querySelectorAll(".mob-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.tab;
          if (tab) {
            this.audio.playSfx("click");
            this.activeMobileTab = tab;
            this.renderMobileTabs();
          }
        });
      });
      this.engine.on("insight-unlocked", () => {
        this.audio.playSfx("insight");
      });
      this.engine.on("trust-changed", (e) => {
        this.audio.playSfx(e.delta >= 0 ? "trust_up" : "trust_down");
      });
      this.engine.on("trust-dropped", () => {
        this.audio.playSfx("trust_down");
      });
      this.engine.on("state-changed", () => {
        this.render();
      });
    }
    renderMuteButton() {
      this.btnMute.textContent = this.audio.isMuted() ? "Muted" : "Sound On";
    }
    renderMobileTabs() {
      this.mobileTabs.querySelectorAll(".mob-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === this.activeMobileTab);
      });
      this.panelPlayer.classList.toggle("mob-active", this.activeMobileTab === "player");
      this.panelTable.classList.toggle("mob-active", this.activeMobileTab === "table");
      this.panelCounterpart.classList.toggle("mob-active", this.activeMobileTab === "counterpart");
    }
    render() {
      const isTitle = this.engine.screen === "title";
      this.titleScreen.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.boardGrid.classList.toggle("hidden", isTitle);
      this.mobileTabs.classList.toggle("hidden", isTitle);
      this.renderMuteButton();
      if (isTitle) {
        this.renderTitleScenarios();
        this.tutorialModal.classList.add("hidden");
        this.conceptModal.classList.add("hidden");
        this.glossaryModal.classList.add("hidden");
        this.resultModal.classList.add("hidden");
        return;
      }
      this.renderHud();
      this.renderPlayerPanel();
      this.renderCenterZopaTable();
      this.renderCounterpartPanel();
      this.renderMobileTabs();
      this.renderModals();
    }
    renderTitleScenarios() {
      this.titleScenarioPicker.innerHTML = "";
      for (const sc of SCENARIOS) {
        const unlocked = this.engine.isScenarioUnlocked(sc.id);
        const completed = this.engine.progress.completedScenarioIds.includes(sc.id);
        const selected = this.engine.selectedScenarioId === sc.id;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `scenario-pill${selected ? " selected" : ""}${completed ? " completed" : ""}`;
        btn.disabled = !unlocked;
        btn.textContent = completed ? `\u2713 ${sc.shortTitle}` : unlocked ? sc.shortTitle : `\u{1F512} ${sc.shortTitle}`;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click");
          this.engine.selectTitleScenario(sc.id);
        });
        this.titleScenarioPicker.appendChild(btn);
      }
    }
    renderHud() {
      const sc = this.engine.scenario;
      this.hudScenario.textContent = sc.title;
      const displayTurn = Math.min(this.engine.turn, sc.maxTurns);
      this.hudRound.textContent = this.engine.turn > sc.maxTurns ? "Final Deal Phase" : `Turn ${displayTurn} / ${sc.maxTurns}`;
      const trust = this.engine.trust;
      this.hudTrustBar.style.width = `${trust}%`;
      if (trust >= 70) {
        this.hudTrustBar.style.background = "linear-gradient(90deg, #38d9c0, #34d399)";
        this.hudTrustVal.style.color = "#6ee7b7";
      } else if (trust >= 40) {
        this.hudTrustBar.style.background = "linear-gradient(90deg, #eab75e, #38d9c0)";
        this.hudTrustVal.style.color = "#ffd98a";
      } else {
        this.hudTrustBar.style.background = "linear-gradient(90deg, #f87171, #f59e0b)";
        this.hudTrustVal.style.color = "#fca5a5";
      }
      this.hudTrustVal.textContent = `${trust}%`;
    }
    renderPlayerPanel() {
      const sc = this.engine.scenario;
      this.playerBatnaScore.textContent = `Beat ${sc.playerBatnaScore} pts`;
      this.playerBatnaDesc.textContent = sc.playerBatnaTitle;
      const remainingTurns = Math.max(0, sc.maxTurns - this.engine.turn + 1);
      this.questionsLeftLabel.textContent = remainingTurns > 0 ? `${remainingTurns} turns left` : "Ready to close";
      this.questionsList.innerHTML = "";
      for (const q of sc.questions) {
        const asked = this.engine.askedQuestionIds.has(q.id);
        const outOfTurns = this.engine.turn > sc.maxTurns;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `question-card${q.kind === "haggle" ? " haggle" : ""}${asked ? " asked" : ""}`;
        btn.disabled = asked || outOfTurns;
        const statusText = asked ? "Asked \u2713" : q.kind === "haggle" ? "Trust Risk" : "+Trust & Clue";
        btn.innerHTML = `
        <div class="q-meta">
          <span class="q-badge">${q.label}</span>
          <span style="color: var(--text-muted);">${statusText}</span>
        </div>
        <div class="q-text">${q.text}</div>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("card_flip");
          this.engine.askQuestion(q.id);
        });
        this.questionsList.appendChild(btn);
      }
    }
    renderCenterZopaTable() {
      const sc = this.engine.scenario;
      const m = this.engine.getLiveDealMetrics();
      const maxScale = 115;
      const pPct = Math.min(100, m.playerValue / maxScale * 100);
      const pMarkerPct = Math.min(96, sc.playerBatnaScore / maxScale * 100);
      this.meterPlayer.classList.toggle("beating", m.beatsPlayer);
      this.meterPlayerStatus.className = `meter-status ${m.beatsPlayer ? "yes" : "no"}`;
      this.meterPlayerStatus.textContent = m.beatsPlayer ? "Beats BATNA \u2713" : "Below BATNA";
      this.meterPlayerFill.style.width = `${pPct}%`;
      this.meterPlayerFill.classList.toggle("win", m.beatsPlayer);
      this.meterPlayerMarker.style.left = `${pMarkerPct}%`;
      this.meterPlayerVal.textContent = `${m.playerValue} pts`;
      this.meterPlayerGoal.textContent = `BATNA: ${sc.playerBatnaScore}`;
      const cpFirstName = sc.counterpartName.split(" ")[0];
      const cPct = Math.min(100, m.counterpartValue / maxScale * 100);
      const cMarkerPct = Math.min(96, sc.counterpartBatnaScore / maxScale * 100);
      this.meterCpName.textContent = `${cpFirstName}'s Value`;
      this.meterCp.classList.toggle("beating", m.beatsCounterpart);
      this.meterCpStatus.className = `meter-status ${m.beatsCounterpart ? "yes" : "no"}`;
      this.meterCpStatus.textContent = m.beatsCounterpart ? "Beats BATNA \u2713" : "Below BATNA";
      this.meterCpFill.style.width = `${cPct}%`;
      this.meterCpFill.classList.toggle("win", m.beatsCounterpart);
      this.meterCpMarker.style.left = `${cMarkerPct}%`;
      this.meterCpVal.textContent = `${m.counterpartValue} pts`;
      this.meterCpGoal.textContent = `Fallback: ${sc.counterpartBatnaScore}`;
      if (m.inZopa) {
        this.zopaBadge.textContent = `IN ZOPA! Pie: ${m.pieScore}`;
        this.zopaBadge.style.color = "#6ee7b7";
        this.zopaHint.className = "zopa-hint ready";
        this.zopaHint.textContent = "Win-Win Zone reached! Both sides beat their BATNAs. Propose Deal now or expand the pie further!";
      } else {
        this.zopaBadge.textContent = `Pie: ${m.pieScore} pts`;
        this.zopaBadge.style.color = "var(--gold-bright)";
        this.zopaHint.className = "zopa-hint";
        this.zopaHint.textContent = this.engine.unlockedTermIds.size <= 1 ? "Ask Curiosity Questions on the left to unlock Value Trade terms!" : "Toggle unlocked terms above until BOTH bars pass their golden BATNA lines.";
      }
      this.termsGrid.innerHTML = "";
      for (const term of sc.terms) {
        const unlocked = this.engine.unlockedTermIds.has(term.id);
        const selected = this.engine.selectedTermIds.has(term.id);
        const card = document.createElement("button");
        card.type = "button";
        card.className = `term-card${selected ? " selected" : ""}${unlocked ? "" : " locked"}`;
        card.disabled = !unlocked;
        if (!unlocked) {
          card.innerHTML = `
          <div class="term-head">
            <span class="term-name">Locked Term</span>
            <span class="term-check">Locked</span>
          </div>
          <div class="term-desc">${term.unlockedByHint ?? "Ask a curiosity question to unlock."}</div>
        `;
        } else {
          const pSign = term.playerValue >= 0 ? `+${term.playerValue}` : `${term.playerValue}`;
          const cSign = term.counterpartValue >= 0 ? `+${term.counterpartValue}` : `${term.counterpartValue}`;
          const pCls = term.playerValue > 0 ? "pos" : term.playerValue < 0 ? "neg" : "neu";
          const cCls = term.counterpartValue > 0 ? "pos" : term.counterpartValue < 0 ? "neg" : "neu";
          card.innerHTML = `
          <div class="term-head">
            <span class="term-name">${term.name}</span>
            <span class="term-check">${selected ? "In Deal \u2713" : "Add +"}</span>
          </div>
          <div class="term-desc">${term.description}</div>
          <div class="term-impact">
            <span class="impact-pill ${pCls}">You ${pSign}</span>
            <span class="impact-pill ${cCls}">${cpFirstName} ${cSign}</span>
          </div>
        `;
          card.addEventListener("click", () => {
            this.audio.unlockAndStartBgm();
            this.audio.playSfx("card_flip");
            this.engine.toggleTerm(term.id);
          });
        }
        this.termsGrid.appendChild(card);
      }
      this.btnPropose.disabled = this.engine.selectedTermIds.size === 0;
    }
    renderCounterpartPanel() {
      const sc = this.engine.scenario;
      this.cpName.textContent = sc.counterpartName;
      this.cpRole.textContent = sc.counterpartRole;
      if (this.cpPortrait.getAttribute("src") !== sc.counterpartPortrait) {
        this.cpPortrait.setAttribute("src", sc.counterpartPortrait);
      }
      const trust = this.engine.trust;
      this.cpPortraitRing.classList.toggle("low-trust", trust < 40);
      if (trust >= 75) {
        this.cpMood.textContent = "High Trust & Collaborative";
      } else if (trust >= 50) {
        this.cpMood.textContent = "Warm & Listening";
      } else if (trust >= 35) {
        this.cpMood.textContent = "Guarded";
      } else {
        this.cpMood.textContent = "Defensive (Low Trust)";
      }
      this.cpDialogue.textContent = this.engine.dialogue;
      this.prioritiesCount.textContent = `${this.engine.revealedPriorityIds.size} / ${sc.priorities.length} Uncovered`;
      this.prioritiesList.innerHTML = "";
      for (const p of sc.priorities) {
        const revealed = this.engine.revealedPriorityIds.has(p.id);
        const div = document.createElement("div");
        div.className = `priority-card${revealed ? " revealed" : ""}`;
        div.innerHTML = revealed ? `
          <div class="priority-title">\u2726 ${p.title}</div>
          <div class="priority-body">${p.description}</div>
        ` : `
          <div class="priority-title">? Hidden Priority</div>
          <div class="priority-body" style="color: var(--text-muted);">${p.hint}</div>
        `;
        this.prioritiesList.appendChild(div);
      }
    }
    renderModals() {
      this.glossaryModal.classList.toggle("hidden", !this.glossaryOpen);
      const showTut = this.engine.tutorialActive && !this.glossaryOpen;
      this.tutorialModal.classList.toggle("hidden", !showTut);
      if (showTut) {
        const step = TUTORIAL_STEPS[this.engine.tutorialStepIndex];
        this.tutEyebrow.textContent = step.eyebrow;
        this.tutTitle.textContent = step.title;
        this.tutBody.textContent = step.body;
        this.btnTutNext.textContent = this.engine.tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? "Let's Negotiate!" : "Next";
        this.tutDots.innerHTML = "";
        for (let i = 0; i < TUTORIAL_STEPS.length; i++) {
          const dot = document.createElement("div");
          dot.className = `tut-dot${i === this.engine.tutorialStepIndex ? " active" : i < this.engine.tutorialStepIndex ? " done" : ""}`;
          this.tutDots.appendChild(dot);
        }
      }
      const showPopup = Boolean(this.engine.activePopup) && !showTut && !this.glossaryOpen && !this.engine.lastEvaluation;
      this.conceptModal.classList.toggle("hidden", !showPopup);
      if (showPopup && this.engine.activePopup) {
        this.conceptEyebrow.textContent = this.engine.activePopup.eyebrow;
        this.conceptTitle.textContent = this.engine.activePopup.title;
        this.conceptBody.textContent = this.engine.activePopup.body;
      }
      const ev = this.engine.lastEvaluation;
      const showResult = Boolean(ev) && !this.glossaryOpen;
      this.resultModal.classList.toggle("hidden", !showResult);
      if (showResult && ev) {
        const cpFirstName = this.engine.scenario.counterpartName.split(" ")[0];
        this.resultEyebrow.textContent = ev.outcome === "win-win" ? "ZOPA Achieved \u2014 Expanding the Pie!" : "Deal Feedback";
        this.resultTitle.textContent = ev.headline;
        this.resultSummary.textContent = ev.summary;
        this.resPlayerBox.className = `result-stat ${ev.beatsPlayerBatna ? "pass" : "fail"}`;
        this.resPlayerVal.textContent = `${ev.playerValue} vs ${ev.playerBatna}`;
        this.resPlayerNote.textContent = ev.beatsPlayerBatna ? "Beats your BATNA \u2713" : "Below your BATNA";
        this.resCpBox.className = `result-stat ${ev.beatsCounterpartBatna ? "pass" : "fail"}`;
        this.resCpLabel.textContent = `${cpFirstName}'s Deal vs. BATNA`;
        this.resCpVal.textContent = `${ev.counterpartValue} vs ${ev.counterpartBatna}`;
        this.resCpNote.textContent = ev.beatsCounterpartBatna ? `Beats ${cpFirstName}'s BATNA \u2713` : `Below ${cpFirstName}'s BATNA`;
        this.resultLesson.textContent = ev.lesson;
        this.resultActions.innerHTML = "";
        if (ev.outcome === "win-win") {
          const btnReplay = document.createElement("button");
          btnReplay.type = "button";
          btnReplay.className = "btn-ghost";
          btnReplay.textContent = "Play Again";
          btnReplay.addEventListener("click", () => {
            this.audio.playSfx("click");
            this.engine.startScenario(this.engine.scenario.id, false);
          });
          this.resultActions.appendChild(btnReplay);
          const nextSc = this.engine.getNextScenario();
          if (nextSc) {
            const btnNext = document.createElement("button");
            btnNext.type = "button";
            btnNext.className = "btn-primary";
            btnNext.textContent = `Next: ${nextSc.shortTitle}`;
            btnNext.addEventListener("click", () => {
              this.audio.playSfx("click");
              this.engine.startScenario(nextSc.id, false);
            });
            this.resultActions.appendChild(btnNext);
          } else {
            const btnMenu = document.createElement("button");
            btnMenu.type = "button";
            btnMenu.className = "btn-primary";
            btnMenu.textContent = "All Scenarios Complete!";
            btnMenu.addEventListener("click", () => {
              this.audio.playSfx("click");
              this.engine.returnToTitle();
            });
            this.resultActions.appendChild(btnMenu);
          }
        } else {
          const btnAdjust = document.createElement("button");
          btnAdjust.type = "button";
          btnAdjust.className = "btn-primary";
          btnAdjust.textContent = "Adjust Deal & Keep Talking";
          btnAdjust.addEventListener("click", () => {
            this.audio.playSfx("click");
            this.engine.dismissResultToContinue();
          });
          this.resultActions.appendChild(btnAdjust);
        }
      }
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
    const engine = new NegotiationEngine();
    const audio = new GameAudio();
    void audio.preload();
    await engine.hydrateProgress();
    const boardroomScene = new BoardroomScene(engine);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#14191f",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER,
        width: "100%",
        height: "100%"
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [boardroomScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    new TabletopUI(engine, audio);
    window.game = {
      get state() {
        return engine.getSnapshot();
      },
      sim(seconds) {
        engine.sim(seconds);
      },
      pause() {
        game.scene.pause("BoardroomScene");
      },
      resume() {
        game.scene.resume("BoardroomScene");
      },
      startScenario(scenarioId) {
        engine.startScenario(scenarioId, false);
      },
      askQuestion(questionId) {
        engine.askQuestion(questionId);
      },
      toggleTerm(termId) {
        engine.toggleTerm(termId);
      },
      proposeDeal() {
        return engine.proposeDeal();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVRGZ2czTi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvc2NlbmFyaW9zLnRzIiwgIi4uL3NyYy9lbmdpbmUvTmVnb3RpYXRpb25FbmdpbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9Cb2FyZHJvb21TY2VuZS50cyIsICIuLi9zcmMvZGF0YS9nbG9zc2FyeS50cyIsICIuLi9zcmMvdWkvVGFibGV0b3BVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBOZWdvdGlhdGlvbkVuZ2luZSB9IGZyb20gJy4vZW5naW5lL05lZ290aWF0aW9uRW5naW5lJztcbmltcG9ydCB7IEJvYXJkcm9vbVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9hcmRyb29tU2NlbmUnO1xuaW1wb3J0IHsgVGFibGV0b3BVSSB9IGZyb20gJy4vdWkvVGFibGV0b3BVSSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgY3VyYXRlZCBvZmZsaW5lIE9GTCBmb250cyBiZWZvcmUgcmVuZGVyaW5nXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgaWYgZm9udHMgQVBJIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBlbmdpbmUgPSBuZXcgTmVnb3RpYXRpb25FbmdpbmUoKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuICBhd2FpdCBlbmdpbmUuaHlkcmF0ZVByb2dyZXNzKCk7XG5cbiAgY29uc3QgYm9hcmRyb29tU2NlbmUgPSBuZXcgQm9hcmRyb29tU2NlbmUoZW5naW5lKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdwaGFzZXItcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxNDE5MWYnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIHdpZHRoOiAnMTAwJScsXG4gICAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtib2FyZHJvb21TY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgbmV3IFRhYmxldG9wVUkoZW5naW5lLCBhdWRpbyk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RzXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBlbmdpbmUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGVuZ2luZS5zaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ0JvYXJkcm9vbVNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnQm9hcmRyb29tU2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0U2NlbmFyaW8oc2NlbmFyaW9JZDogc3RyaW5nKSB7XG4gICAgICBlbmdpbmUuc3RhcnRTY2VuYXJpbyhzY2VuYXJpb0lkLCBmYWxzZSk7XG4gICAgfSxcbiAgICBhc2tRdWVzdGlvbihxdWVzdGlvbklkOiBzdHJpbmcpIHtcbiAgICAgIGVuZ2luZS5hc2tRdWVzdGlvbihxdWVzdGlvbklkKTtcbiAgICB9LFxuICAgIHRvZ2dsZVRlcm0odGVybUlkOiBzdHJpbmcpIHtcbiAgICAgIGVuZ2luZS50b2dnbGVUZXJtKHRlcm1JZCk7XG4gICAgfSxcbiAgICBwcm9wb3NlRGVhbCgpIHtcbiAgICAgIHJldHVybiBlbmdpbmUucHJvcG9zZURlYWwoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2snXG4gIHwgJ2NhcmRfZmxpcCdcbiAgfCAnaW5zaWdodCdcbiAgfCAndHJ1c3RfdXAnXG4gIHwgJ3RydXN0X2Rvd24nXG4gIHwgJ2RlYWxfd2luJ1xuICB8ICdkZWFsX2ZhaWwnO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd3aW53aW5fdGFibGVfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYm9hcmRyb29tX2JnbS5tcDMnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgY2FyZF9mbGlwOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYXJkX2ZsaXAud2F2JyxcbiAgICAgICAgaW5zaWdodDogJ2Fzc2V0cy9hdWRpby9zZnhfaW5zaWdodC53YXYnLFxuICAgICAgICB0cnVzdF91cDogJ2Fzc2V0cy9hdWRpby9zZnhfdHJ1c3RfdXAud2F2JyxcbiAgICAgICAgdHJ1c3RfZG93bjogJ2Fzc2V0cy9hdWRpby9zZnhfdHJ1c3RfZG93bi53YXYnLFxuICAgICAgICBkZWFsX3dpbjogJ2Fzc2V0cy9hdWRpby9zZnhfZGVhbF93aW4ud2F2JyxcbiAgICAgICAgZGVhbF9mYWlsOiAnYXNzZXRzL2F1ZGlvL3NmeF9kZWFsX2ZhaWwud2F2JyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGxvYWQgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgYXVkaW8gY29udGV4dCBjYW5ub3QgdW5sb2NrIHlldFxuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHtcbiAgICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC42NSxcbiAgICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLFxuICAgICAgICBqaXR0ZXI6IDAuMDMsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBub3QgdW5sb2NrZWRcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHsgU2NlbmFyaW9Db25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTQ0VOQVJJT1M6IFNjZW5hcmlvQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3RlY2hfY29udHJhY3QnLFxuICAgIGluZGV4OiAwLFxuICAgIHRpdGxlOiAnU2NlbmFyaW8gMTogVGVjaCBMYXVuY2ggQ29udHJhY3QnLFxuICAgIHNob3J0VGl0bGU6ICcxLiBUZWNoIENvbnRyYWN0JyxcbiAgICBtYXhUdXJuczogNixcbiAgICBwbGF5ZXJCYXRuYVRpdGxlOiAnQm9vdHN0cmFwIGZ1bmRpbmcgdXNpbmcgcGVyc29uYWwgc2F2aW5ncyAoc3RlYWR5IHNvbG8gcHJvamVjdCkuJyxcbiAgICBwbGF5ZXJCYXRuYVNjb3JlOiA2MCxcbiAgICBjb3VudGVycGFydE5hbWU6ICdNYXlhIENoZW4nLFxuICAgIGNvdW50ZXJwYXJ0Um9sZTogJ0ZvdW5kZXIsIEx1bWVuU3BhcmsgQXBwcycsXG4gICAgY291bnRlcnBhcnRQb3J0cmFpdDogJ2Fzc2V0cy9zcHJpdGVzL3BvcnRyYWl0X21heWEucG5nJyxcbiAgICBjb3VudGVycGFydEJhdG5hVGl0bGU6ICdIaXJlIGEgc2xvdyB0ZW1wbGF0ZSBhZ2VuY3kgd2l0aCBubyBjdXN0b20gc3VwcG9ydC4nLFxuICAgIGNvdW50ZXJwYXJ0QmF0bmFTY29yZTogNjAsXG4gICAgb3BlbmluZ0RpYWxvZ3VlOlxuICAgICAgJ1wiVGhhbmtzIGZvciBtZWV0aW5nISBJIGxvdmUgeW91ciBzb2Z0d2FyZSBwb3J0Zm9saW8sIHRob3VnaCBteSBidWRnZXQgb25seSBhbGxvd3MgYSBtb2Rlc3QgZmxhdCBmZWUgcmlnaHQgbm93LlwiJyxcbiAgICBwcmlvcml0aWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncF9kZW1vJyxcbiAgICAgICAgdGl0bGU6ICdFYXJseSBJbnZlc3RvciBMYXVuY2ggRGVtbycsXG4gICAgICAgIGhpbnQ6ICdBc2sgYWJvdXQgTWF5YVxcJ3MgdXBjb21pbmcgZGVhZGxpbmVzIG9yIG1pbGVzdG9uZXMuJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ01heWEgcGl0Y2hlcyBpbnZlc3RvcnMgaW4gMyB3ZWVrcyBhbmQgZGVzcGVyYXRlbHkgbmVlZHMgYSB3b3JraW5nIGVhcmx5IGRlbW8gdG8gdW5sb2NrIGhlciBuZXh0IGZ1bmRpbmcgcm91bmQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncF9zdXBwb3J0JyxcbiAgICAgICAgdGl0bGU6ICdSZWxpYWJsZSBPbmdvaW5nIFN1cHBvcnQnLFxuICAgICAgICBoaW50OiAnQXNrIHdoYXQgd29ycmllcyBNYXlhIGFmdGVyIHRoZSBzb2Z0d2FyZSBsYXVuY2hlcy4nLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnSGVyIHN0YXJ0dXAgaGFzIG5vIGZ1bGwtdGltZSBlbmdpbmVlciB5ZXRcdTIwMTRzaGUgaXMgaGFwcHkgdG8gcGF5IGEgc3Ryb25nIG1vbnRobHkgcmV0YWluZXIgb25jZSBmdW5kZWQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncF9jYXNoZmxvdycsXG4gICAgICAgIHRpdGxlOiAnTWlsZXN0b25lIENhc2gtRmxvdyBGbGV4aWJpbGl0eScsXG4gICAgICAgIGhpbnQ6ICdBc2sgaG93IGhlciBidWRnZXQgY2hhbmdlcyBiZXR3ZWVuIHRoaXMgbW9udGggYW5kIG5leHQgcXVhcnRlci4nLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnQ2FzaCBpcyB0aWdodCB0b2RheSwgYnV0IHNwbGl0dGluZyBwYXltZW50IGludG8gbGF1bmNoIG1pbGVzdG9uZXMgZWFzZXMgaGVyIHNob3J0LXRlcm0gcHJlc3N1cmUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBxdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdxX3RpbWVsaW5lJyxcbiAgICAgICAgbGFiZWw6ICdDdXJpb3NpdHkgUXVlc3Rpb24nLFxuICAgICAgICB0ZXh0OiAnXCJXaGF0IHVwY29taW5nIG1pbGVzdG9uZSBvciBkZWFkbGluZSBtYXR0ZXJzIG1vc3QgdG8geW91ciB0ZWFtIHJpZ2h0IG5vdz9cIicsXG4gICAgICAgIGtpbmQ6ICdjdXJpb3NpdHknLFxuICAgICAgICB0cnVzdERlbHRhOiAxNSxcbiAgICAgICAgcmVwbHk6XG4gICAgICAgICAgJ1wiSG9uZXN0bHk/IFdlIGhhdmUgYW4gaW52ZXN0b3Igc2hvd2Nhc2UgaW4gMyB3ZWVrcy4gSGF2aW5nIGEgbGl2ZSBlYXJseSBkZW1vIHdvdWxkIGJlIGh1Z2UgZm9yIHVzIVwiJyxcbiAgICAgICAgdW5sb2Nrc1ByaW9yaXR5SWQ6ICdwX2RlbW8nLFxuICAgICAgICB1bmxvY2tzVGVybUlkOiAndF9mYXN0X2RlbW8nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdxX3N1cHBvcnQnLFxuICAgICAgICBsYWJlbDogJ0N1cmlvc2l0eSBRdWVzdGlvbicsXG4gICAgICAgIHRleHQ6ICdcIk9uY2UgdGhlIGFwcCBnb2VzIGxpdmUsIHdoYXQgd29ycmllcyB5b3UgbW9zdCBhYm91dCBrZWVwaW5nIGl0IHJ1bm5pbmc/XCInLFxuICAgICAgICBraW5kOiAnY3VyaW9zaXR5JyxcbiAgICAgICAgdHJ1c3REZWx0YTogMTUsXG4gICAgICAgIHJlcGx5OlxuICAgICAgICAgICdcIldlIGRvblxcJ3QgaGF2ZSBhbiBpbi1ob3VzZSBkZXZlbG9wZXIgeWV0ISBBZnRlciBvdXIgaW52ZXN0b3Igcm91bmQgY2xvc2VzLCBJXFwnZCBnbGFkbHkgaW52ZXN0IGluIGEgc3Ryb25nIG9uZ29pbmcgc3VwcG9ydCByZXRhaW5lci5cIicsXG4gICAgICAgIHVubG9ja3NQcmlvcml0eUlkOiAncF9zdXBwb3J0JyxcbiAgICAgICAgdW5sb2Nrc1Rlcm1JZDogJ3RfcmV0YWluZXInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdxX2J1ZGdldCcsXG4gICAgICAgIGxhYmVsOiAnQ3VyaW9zaXR5IFF1ZXN0aW9uJyxcbiAgICAgICAgdGV4dDogJ1wiSG93IGRvZXMgeW91ciBidWRnZXQgbG9vayBiZXR3ZWVuIHRoaXMgbW9udGggYW5kIGFmdGVyIHlvdXIgbGF1bmNoP1wiJyxcbiAgICAgICAga2luZDogJ2N1cmlvc2l0eScsXG4gICAgICAgIHRydXN0RGVsdGE6IDEyLFxuICAgICAgICByZXBseTpcbiAgICAgICAgICAnXCJVcGZyb250IGNhc2ggaXMgdGlnaHQgcmlnaHQgbm93LCBzbyBzcGxpdHRpbmcgcGF5bWVudHMgYWNyb3NzIGNsZWFyIG1pbGVzdG9uZXMgbWFrZXMgc2F5aW5nIHllcyBtdWNoIGVhc2llci5cIicsXG4gICAgICAgIHVubG9ja3NQcmlvcml0eUlkOiAncF9jYXNoZmxvdycsXG4gICAgICAgIHVubG9ja3NUZXJtSWQ6ICd0X21pbGVzdG9uZXMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdxX3Njb3BlJyxcbiAgICAgICAgbGFiZWw6ICdDdXJpb3NpdHkgUXVlc3Rpb24nLFxuICAgICAgICB0ZXh0OiAnXCJDb3VsZCB3ZSBzdGFydCB3aXRoIGEgZm9jdXNlZCBQaGFzZS0xIGZlYXR1cmUgc2V0IHNvIHlvdSBsYXVuY2ggZmFzdGVyP1wiJyxcbiAgICAgICAga2luZDogJ2N1cmlvc2l0eScsXG4gICAgICAgIHRydXN0RGVsdGE6IDEwLFxuICAgICAgICByZXBseTpcbiAgICAgICAgICAnXCJZZXMhIEZvY3VzaW5nIG9uIHRoZSAzIGhlcm8gZmVhdHVyZXMgZmlyc3Qgd291bGQgc2F2ZSB1cyBib3RoIHRpbWUgYW5kIGltcHJlc3Mgb3VyIGludmVzdG9ycy5cIicsXG4gICAgICAgIHVubG9ja3NUZXJtSWQ6ICd0X3BoYXNlZCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3FfaGFnZ2xlJyxcbiAgICAgICAgbGFiZWw6ICdIYXJkYmFsbCBIYWdnbGUgKFJpc2t5KScsXG4gICAgICAgIHRleHQ6ICdcIlBheSBteSBmdWxsIGZsYXQgZmVlIHVwZnJvbnQgb3IgSVxcJ20gd2Fsa2luZyBhd2F5IHJpZ2h0IG5vdy5cIicsXG4gICAgICAgIGtpbmQ6ICdoYWdnbGUnLFxuICAgICAgICB0cnVzdERlbHRhOiAtMjIsXG4gICAgICAgIHJlcGx5OlxuICAgICAgICAgICdcIldob2FcdTIwMTRJIGNhblxcJ3Qgc3RyZXRjaCBvdXIgdXBmcm9udCBjYXNoIHRoYXQgZmFyLiBJZiB3ZSBvbmx5IGFyZ3VlIG92ZXIgb25lIGZsYXQgcHJpY2UsIHdlXFwncmUgc3R1Y2suXCInLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRlcm1zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndF9iYXNlX2ZsYXQnLFxuICAgICAgICBuYW1lOiAnQmFzaWMgRmxhdC1GZWUgQnVpbGQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1N0YW5kYXJkIDgtd2VlayBidWlsZCBmb3IgYSBzaW5nbGUgbW9kZXN0IHBheW1lbnQuIFNhZmUgYmFzZWxpbmUsIGJ1dCBzbWFsbCBwaWUuJyxcbiAgICAgICAgdW5sb2NrZWRCeURlZmF1bHQ6IHRydWUsXG4gICAgICAgIHBsYXllclZhbHVlOiA0OCxcbiAgICAgICAgY291bnRlcnBhcnRWYWx1ZTogNDYsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RfZmFzdF9kZW1vJyxcbiAgICAgICAgbmFtZTogJ0FjY2VsZXJhdGVkIDMtV2VlayBEZW1vJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdEZWxpdmVyIGEgY2xpY2thYmxlIE1WUCBkZW1vIGJlZm9yZSBNYXlhXFwncyBpbnZlc3RvciBwaXRjaC4nLFxuICAgICAgICB1bmxvY2tlZEJ5SGludDogJ1VuY292ZXIgTWF5YVxcJ3MgZGVhZGxpbmUgcHJpb3JpdHknLFxuICAgICAgICBwbGF5ZXJWYWx1ZTogLTYsXG4gICAgICAgIGNvdW50ZXJwYXJ0VmFsdWU6IDM0LFxuICAgICAgICBpc1ZhbHVlVHJhZGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RfcmV0YWluZXInLFxuICAgICAgICBuYW1lOiAnSGlnaGVyIExvbmctVGVybSBSZXRhaW5lcicsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnMTItbW9udGggb25nb2luZyBzdXBwb3J0ICYgdXBkYXRlcyBwYWlkIGFmdGVyIGZ1bmRpbmcgY2xvc2VzLicsXG4gICAgICAgIHVubG9ja2VkQnlIaW50OiAnVW5jb3ZlciBNYXlhXFwncyBwb3N0LWxhdW5jaCB3b3JyeScsXG4gICAgICAgIHBsYXllclZhbHVlOiAzOCxcbiAgICAgICAgY291bnRlcnBhcnRWYWx1ZTogLTQsXG4gICAgICAgIGlzVmFsdWVUcmFkZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndF9taWxlc3RvbmVzJyxcbiAgICAgICAgbmFtZTogJ01pbGVzdG9uZSBTcGxpdCBQYXltZW50JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdQYXkgMzAlIG5vdywgNzAlIGFmdGVyIHRoZSBpbnZlc3RvciBkZW1vIHN1Y2NlZWRzLicsXG4gICAgICAgIHVubG9ja2VkQnlIaW50OiAnQXNrIGFib3V0IGhlciBidWRnZXQgdGltaW5nJyxcbiAgICAgICAgcGxheWVyVmFsdWU6IDYsXG4gICAgICAgIGNvdW50ZXJwYXJ0VmFsdWU6IDE2LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0X3BoYXNlZCcsXG4gICAgICAgIG5hbWU6ICdGb2N1c2VkIFBoYXNlLTEgUm9hZG1hcCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnVHJpbSBsb3ctaW1wYWN0IGV4dHJhcyBzbyBib3RoIHNpZGVzIHNoaXAgY2xlYW5lciwgZmFzdGVyIHdvcmsuJyxcbiAgICAgICAgdW5sb2NrZWRCeUhpbnQ6ICdBc2sgYWJvdXQgYSBmb2N1c2VkIFBoYXNlLTEgc2NvcGUnLFxuICAgICAgICBwbGF5ZXJWYWx1ZTogMTIsXG4gICAgICAgIGNvdW50ZXJwYXJ0VmFsdWU6IDEwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHdpbkxlc3NvbjpcbiAgICAgICdBd2Vzb21lIHZhbHVlIHRyYWRlISBCeSB0cmFkaW5nIGFuIGFjY2VsZXJhdGVkIGludmVzdG9yIGRlbW8gKGhpZ2ggdmFsdWUgdG8gTWF5YSkgZm9yIGEgaGlnaGVyIGxvbmctdGVybSBzdXBwb3J0IHJldGFpbmVyIChoaWdoIHZhbHVlIHRvIHlvdSksIHlvdSBleHBhbmRlZCB0aGUgcGllIGFuZCBiZWF0IGJvdGggQkFUTkFzIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbW11bml0eV9zcG9uc29yJyxcbiAgICBpbmRleDogMSxcbiAgICB0aXRsZTogJ1NjZW5hcmlvIDI6IE1ha2VycyBGYWlyIFNwb25zb3JzaGlwJyxcbiAgICBzaG9ydFRpdGxlOiAnMi4gQ29tbXVuaXR5IFNwb25zb3InLFxuICAgIG1heFR1cm5zOiA2LFxuICAgIHBsYXllckJhdG5hVGl0bGU6ICdIb3N0IGEgc21hbGwgZ3ltIHNob3djYXNlIGZ1bmRlZCBieSBjbHViIGJha2Ugc2FsZXMuJyxcbiAgICBwbGF5ZXJCYXRuYVNjb3JlOiA2NSxcbiAgICBjb3VudGVycGFydE5hbWU6ICdNYXJjdXMgVmFuY2UnLFxuICAgIGNvdW50ZXJwYXJ0Um9sZTogJ093bmVyLCBPYWsgJiBCZWFuIFJvYXN0ZXJzJyxcbiAgICBjb3VudGVycGFydFBvcnRyYWl0OiAnYXNzZXRzL3Nwcml0ZXMvcG9ydHJhaXRfbWFyY3VzLnBuZycsXG4gICAgY291bnRlcnBhcnRCYXRuYVRpdGxlOiAnU3BlbmQgdGhlIHNhbWUgYnVkZ2V0IG9uIHN0YW5kYXJkIG9ubGluZSBiYW5uZXIgYWRzLicsXG4gICAgY291bnRlcnBhcnRCYXRuYVNjb3JlOiA2NSxcbiAgICBvcGVuaW5nRGlhbG9ndWU6XG4gICAgICAnXCJJIGxvdmUgc3VwcG9ydGluZyBsb2NhbCBzdHVkZW50cywgYnV0IG15IGFkdmVydGlzaW5nIGJ1ZGdldCBpcyBwcmV0dHkgdGlnaHQgZm9yIGJpZyBjYXNoIHNwb25zb3JzaGlwcyB0aGlzIHNlYXNvbi5cIicsXG4gICAgcHJpb3JpdGllczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BfZm9vdHRyYWZmaWMnLFxuICAgICAgICB0aXRsZTogJ1dlZWtlbmQgRmFtaWx5IEZvb3QgVHJhZmZpYycsXG4gICAgICAgIGhpbnQ6ICdBc2sgd2hhdCBoZWxwcyBNYXJjdXMgZ3JvdyBoaXMgbmVpZ2hib3Job29kIGNhZmUuJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ01hcmN1cyBvcGVuZWQgYSBzZWNvbmQgcGF0aW8gYW5kIHdhbnRzIGxvY2FsIGZhbWlsaWVzIHRvIHZpc2l0IG9uIFNhdHVyZGF5c1x1MjAxNG5vdCBqdXN0IHNlZSBhIHRpbnkgbG9nbyBvbiBhIGZseWVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BfbWVudG9yJyxcbiAgICAgICAgdGl0bGU6ICdIYW5kcy1PbiBZb3V0aCBNZW50b3JzaGlwJyxcbiAgICAgICAgaGludDogJ0FzayB3aGF0IG1ha2VzIGNvbW11bml0eSBldmVudHMgbWVhbmluZ2Z1bCB0byBoaW0uJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0hlIHVzZWQgdG8gYmUgYSByb2JvdGljcyBraWQgaGltc2VsZiBhbmQgd291bGQgbG92ZSB0byBqdWRnZSBwcm9qZWN0cyBhbmQgbWVudG9yIHRlYW1zIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BfbXVsdGl5ZWFyJyxcbiAgICAgICAgdGl0bGU6ICdNdWx0aS1ZZWFyIE5laWdoYm9yaG9vZCBQYXJ0bmVyJyxcbiAgICAgICAgaGludDogJ0FzayBob3cgaGUgdGhpbmtzIGFib3V0IG9uZS10aW1lIGFkcyB2cy4gbGFzdGluZyBwYXJ0bmVyc2hpcHMuJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ09uZS1kYXkgYmFubmVycyBhcmUgZm9yZ290dGVuIHF1aWNrbHk7IGEgMi15ZWFyIEZvdW5kaW5nIFBhcnRuZXIgdGl0bGUgYnVpbGRzIHJlYWwgbmVpZ2hib3Job29kIHRydXN0LicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcXVlc3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncTJfdHJhZmZpYycsXG4gICAgICAgIGxhYmVsOiAnQ3VyaW9zaXR5IFF1ZXN0aW9uJyxcbiAgICAgICAgdGV4dDogJ1wiV2hhdCBraW5kIG9mIG5laWdoYm9yaG9vZCBjb25uZWN0aW9uIGFjdHVhbGx5IGhlbHBzIHlvdXIgY2FmZSB0aHJpdmU/XCInLFxuICAgICAgICBraW5kOiAnY3VyaW9zaXR5JyxcbiAgICAgICAgdHJ1c3REZWx0YTogMTUsXG4gICAgICAgIHJlcGx5OlxuICAgICAgICAgICdcIldoZW4gZmFtaWxpZXMgc3RvcCBieSBvbiB3ZWVrZW5kcyBhbmQgZXhwZXJpZW5jZSB0aGUgc3BhY2UhIEEgbGl2ZSByb2JvdCBkZW1vIG9uIG91ciBwYXRpbyB3b3VsZCBkcmF3IGEgam95ZnVsIGNyb3dkLlwiJyxcbiAgICAgICAgdW5sb2Nrc1ByaW9yaXR5SWQ6ICdwX2Zvb3R0cmFmZmljJyxcbiAgICAgICAgdW5sb2Nrc1Rlcm1JZDogJ3QyX3BvcHVwJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncTJfbWVudG9yJyxcbiAgICAgICAgbGFiZWw6ICdDdXJpb3NpdHkgUXVlc3Rpb24nLFxuICAgICAgICB0ZXh0OiAnXCJCZXlvbmQgYSBsb2dvLCBob3cgd291bGQgeW91IGVuam95IGJlaW5nIGludm9sdmVkIHdpdGggb3VyIHN0dWRlbnQgbWFrZXJzP1wiJyxcbiAgICAgICAga2luZDogJ2N1cmlvc2l0eScsXG4gICAgICAgIHRydXN0RGVsdGE6IDE1LFxuICAgICAgICByZXBseTpcbiAgICAgICAgICAnXCJJIGFjdHVhbGx5IGJ1aWx0IGJvdHMgaW4gaGlnaCBzY2hvb2whIEhvc3RpbmcgYSBzdHVkZW50IG1lbnRvciBRJkEgYW5kIGp1ZGdpbmcgYXdhcmRzIHdvdWxkIG1lYW4gdGhlIHdvcmxkIHRvIG1lLlwiJyxcbiAgICAgICAgdW5sb2Nrc1ByaW9yaXR5SWQ6ICdwX21lbnRvcicsXG4gICAgICAgIHVubG9ja3NUZXJtSWQ6ICd0Ml9tZW50b3Jfcm9sZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3EyX211bHRpeWVhcicsXG4gICAgICAgIGxhYmVsOiAnQ3VyaW9zaXR5IFF1ZXN0aW9uJyxcbiAgICAgICAgdGV4dDogJ1wiRG8geW91IHByZWZlciBvbmUtb2ZmIGV2ZW50IHByb21vcyBvciBzdGVhZHkgc2Vhc29uYWwgcGFydG5lcnNoaXBzP1wiJyxcbiAgICAgICAga2luZDogJ2N1cmlvc2l0eScsXG4gICAgICAgIHRydXN0RGVsdGE6IDEyLFxuICAgICAgICByZXBseTpcbiAgICAgICAgICAnXCJTdGVhZHkgcGFydG5lcnNoaXBzISBJZiB3ZSBzcHJlYWQgc3VwcG9ydCBhY3Jvc3MgdHdvIHllYXJzIGFzIEZvdW5kaW5nIFBhcnRuZXIsIEkgY2FuIGJ1ZGdldCBtdWNoIG1vcmUgZ2VuZXJvdXNseS5cIicsXG4gICAgICAgIHVubG9ja3NQcmlvcml0eUlkOiAncF9tdWx0aXllYXInLFxuICAgICAgICB1bmxvY2tzVGVybUlkOiAndDJfbXVsdGl5ZWFyJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncTJfaW5raW5kJyxcbiAgICAgICAgbGFiZWw6ICdDdXJpb3NpdHkgUXVlc3Rpb24nLFxuICAgICAgICB0ZXh0OiAnXCJDb3VsZCB3ZSBzd2FwIHBhcnQgb2YgdGhlIGNhc2ggYXNrIGZvciBzbmFja3MgYW5kIG1lZXRpbmcgc3BhY2UgYXQgeW91ciBjYWZlP1wiJyxcbiAgICAgICAga2luZDogJ2N1cmlvc2l0eScsXG4gICAgICAgIHRydXN0RGVsdGE6IDEwLFxuICAgICAgICByZXBseTpcbiAgICAgICAgICAnXCJPaCwgYWJzb2x1dGVseSEgUHJvdmlkaW5nIGNvY29hLCBwYXN0cmllcywgYW5kIHdvcmtzaG9wIHRhYmxlcyBjb3N0cyBtZSB3YXkgbGVzcyB0aGFuIHdyaXRpbmcgYSBiaWcgY2hlY2suXCInLFxuICAgICAgICB1bmxvY2tzVGVybUlkOiAndDJfaW5raW5kJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncTJfaGFnZ2xlJyxcbiAgICAgICAgbGFiZWw6ICdIYXJkYmFsbCBIYWdnbGUgKFJpc2t5KScsXG4gICAgICAgIHRleHQ6ICdcIkV2ZXJ5IG90aGVyIGJ1c2luZXNzIGdpdmVzIHVzICQyLDAwMCBjYXNoXHUyMDE0Y2FuIHlvdSBtYXRjaCBpdCBvciBub3Q/XCInLFxuICAgICAgICBraW5kOiAnaGFnZ2xlJyxcbiAgICAgICAgdHJ1c3REZWx0YTogLTIyLFxuICAgICAgICByZXBseTpcbiAgICAgICAgICAnXCJQcmVzc3VyaW5nIG1lIG9uIGEgZmxhdCBjYXNoIG51bWJlciBkb2VzblxcJ3QgZml0IGhvdyBhIHNtYWxsIG5laWdoYm9yaG9vZCBzaG9wIG9wZXJhdGVzLlwiJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0ZXJtczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3QyX2Jhc2UnLFxuICAgICAgICBuYW1lOiAnU3RhbmRhcmQgQmFubmVyIENhc2ggVGllcicsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTW9kZXN0IGNhc2ggZG9uYXRpb24gd2l0aCBhIHNtYWxsIGxvZ28gcHJpbnRlZCBvbiB0aGUgZ3ltIGJhbm5lci4nLFxuICAgICAgICB1bmxvY2tlZEJ5RGVmYXVsdDogdHJ1ZSxcbiAgICAgICAgcGxheWVyVmFsdWU6IDQ0LFxuICAgICAgICBjb3VudGVycGFydFZhbHVlOiA0MixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDJfcG9wdXAnLFxuICAgICAgICBuYW1lOiAnU2F0dXJkYXkgQ2FmZSBSb2JvdCBQb3AtVXAnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1N0dWRlbnRzIHNob3djYXNlIG1pbmktYm90cyBhdCBPYWsgJiBCZWFuLCBicmluZ2luZyBsb2NhbCBmYW1pbGllcyBpbi4nLFxuICAgICAgICB1bmxvY2tlZEJ5SGludDogJ0FzayB3aGF0IGhlbHBzIGhpcyBjYWZlIHRocml2ZScsXG4gICAgICAgIHBsYXllclZhbHVlOiA0LFxuICAgICAgICBjb3VudGVycGFydFZhbHVlOiAzMixcbiAgICAgICAgaXNWYWx1ZVRyYWRlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0Ml9tdWx0aXllYXInLFxuICAgICAgICBuYW1lOiAnMi1ZZWFyIEZvdW5kaW5nIFBhcnRuZXIgR3JhbnQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1ByZWRpY3RhYmxlIHR3by15ZWFyIGZ1bmRpbmcgY29tbWl0bWVudCB0aGF0IHNlY3VyZXMgbmV4dCB5ZWFyXFwncyBmYWlyIHRvby4nLFxuICAgICAgICB1bmxvY2tlZEJ5SGludDogJ0FzayBhYm91dCBvbmUtb2ZmIHZzLiBzdGVhZHkgcGFydG5lcnNoaXBzJyxcbiAgICAgICAgcGxheWVyVmFsdWU6IDMyLFxuICAgICAgICBjb3VudGVycGFydFZhbHVlOiAxMCxcbiAgICAgICAgaXNWYWx1ZVRyYWRlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0Ml9pbmtpbmQnLFxuICAgICAgICBuYW1lOiAnSW4tS2luZCBSZWZyZXNobWVudHMgJiBTcGFjZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTWFyY3VzIHN1cHBsaWVzIGV2ZW50IHNuYWNrcyBhbmQgYnVpbGQtbmlnaHQgdGFibGVzIGF0IGxvdyB3aG9sZXNhbGUgY29zdC4nLFxuICAgICAgICB1bmxvY2tlZEJ5SGludDogJ0FzayBhYm91dCBzd2FwcGluZyBjYXNoIGZvciBzbmFja3Mvc3BhY2UnLFxuICAgICAgICBwbGF5ZXJWYWx1ZTogMjIsXG4gICAgICAgIGNvdW50ZXJwYXJ0VmFsdWU6IC00LFxuICAgICAgICBpc1ZhbHVlVHJhZGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3QyX21lbnRvcl9yb2xlJyxcbiAgICAgICAgbmFtZTogJ0xlYWQgTWVudG9yICYgSnVkZ2UgU3BvdGxpZ2h0JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdNYXJjdXMgbWVudG9ycyB0ZWFtcyBhbmQgcHJlc2VudHMgdGhlIElubm92YXRpb24gQXdhcmQuJyxcbiAgICAgICAgdW5sb2NrZWRCeUhpbnQ6ICdBc2sgaG93IGhlIHdhbnRzIHRvIGJlIGludm9sdmVkJyxcbiAgICAgICAgcGxheWVyVmFsdWU6IDEwLFxuICAgICAgICBjb3VudGVycGFydFZhbHVlOiAxOCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB3aW5MZXNzb246XG4gICAgICAnQnJpbGxpYW50ISBJbnN0ZWFkIG9mIGRlbWFuZGluZyBwdXJlIGNhc2gsIHlvdSB0cmFkZWQgU2F0dXJkYXkgZm9vdCB0cmFmZmljIGFuZCBtZW50b3JzaGlwIGZvciBpbi1raW5kIHJlc291cmNlcyBhbmQgbXVsdGkteWVhciBzdGFiaWxpdHlcdTIwMTRhIHRleHRib29rIFdpbi1XaW4hJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3R1ZGlvX2NvbW1pc3Npb24nLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnU2NlbmFyaW8gMzogWW91dGggU3R1ZGlvIEV4aGliaXQgU2l0ZScsXG4gICAgc2hvcnRUaXRsZTogJzMuIFN0dWRpbyBEZXNpZ24nLFxuICAgIG1heFR1cm5zOiA2LFxuICAgIHBsYXllckJhdG5hVGl0bGU6ICdUYWtlIGEgcXVpY2sgZnJlZWxhbmNlIGZseWVyIGpvYiB3aXRoIG5vIHBvcnRmb2xpbyBjcmVkaXQuJyxcbiAgICBwbGF5ZXJCYXRuYVNjb3JlOiA3MCxcbiAgICBjb3VudGVycGFydE5hbWU6ICdFbGVuYSBOYXZhcnJvJyxcbiAgICBjb3VudGVycGFydFJvbGU6ICdEaXJlY3RvciwgU29sc3RpY2UgWW91dGggU3R1ZGlvJyxcbiAgICBjb3VudGVycGFydFBvcnRyYWl0OiAnYXNzZXRzL3Nwcml0ZXMvcG9ydHJhaXRfZWxlbmEucG5nJyxcbiAgICBjb3VudGVycGFydEJhdG5hVGl0bGU6ICdLZWVwIGxhc3QgeWVhclxcJ3MgY2x1bmt5IHdlYnNpdGUgZm9yIGFub3RoZXIgc2Vhc29uLicsXG4gICAgY291bnRlcnBhcnRCYXRuYVNjb3JlOiA2OCxcbiAgICBvcGVuaW5nRGlhbG9ndWU6XG4gICAgICAnXCJPdXIgeW91dGggYXJ0IHN0dWRpbyBiYWRseSBuZWVkcyBhIGZyZXNoIG9ubGluZSBnYWxsZXJ5LCB0aG91Z2ggb3VyIG5vbnByb2ZpdCBncmFudCBjYW5cXCd0IHBheSBiaWcgYWdlbmN5IHJhdGVzLlwiJyxcbiAgICBwcmlvcml0aWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncDNfdXBsb2FkJyxcbiAgICAgICAgdGl0bGU6ICdFYXN5IFN0dWRlbnQgQXJ0IFVwbG9hZHMnLFxuICAgICAgICBoaW50OiAnQXNrIHdoYXQgc2xvd3MgRWxlbmFcXCdzIHN0YWZmIGRvd24gb24gdGhlaXIgY3VycmVudCB3ZWJzaXRlLicsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdUZWFjaGVycyBzcGVuZCBob3VycyBmb3JtYXR0aW5nIHN0dWRlbnQgYXJ0IHBob3Rvc1x1MjAxNGFuIGVhc3kgdXBsb2FkIHRvb2wgc2F2ZXMgdGhlaXIgdGVhbSBldmVyeSB3ZWVrLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AzX2NyZWRpdCcsXG4gICAgICAgIHRpdGxlOiAnUHVibGljIFNwb3RsaWdodCAmIFBvcnRmb2xpbyBDcmVkaXQnLFxuICAgICAgICBoaW50OiAnQXNrIHdoYXQgcmVjb2duaXRpb24gb3IgY29ubmVjdGlvbnMgdGhlIHN0dWRpbyBjYW4gb2ZmZXIuJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ1RoZSBzdHVkaW9cXCdzIHNwcmluZyBnYWxsZXJ5IGdldHMgbG9jYWwgcHJlc3MgY292ZXJhZ2UgYW5kIG11c2V1bSBib2FyZCB2aXNpdHNcdTIwMTRodWdlIHZpc2liaWxpdHkgZm9yIHlvdXIgcG9ydGZvbGlvIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AzX2dyYW50JyxcbiAgICAgICAgdGl0bGU6ICcyLVllYXIgR3JhbnQgTWFpbnRlbmFuY2UgU3RpcGVuZCcsXG4gICAgICAgIGhpbnQ6ICdBc2sgaG93IGhlciBub25wcm9maXQgYXJ0cyBncmFudHMgYXJlIHJlbmV3ZWQgZWFjaCB5ZWFyLicsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdIZXIgYW5udWFsIHRlY2ggZ3JhbnQgZWFzaWx5IGNvdmVycyBhIHJlY3VycmluZyAyLXllYXIgbWFpbnRlbmFuY2Ugc3RpcGVuZCBldmVuIGlmIHVwZnJvbnQgZnVuZHMgYXJlIHNtYWxsLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcXVlc3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncTNfdXBsb2FkJyxcbiAgICAgICAgbGFiZWw6ICdDdXJpb3NpdHkgUXVlc3Rpb24nLFxuICAgICAgICB0ZXh0OiAnXCJXaGF0IGlzIHRoZSBiaWdnZXN0IGhlYWRhY2hlIGZvciB5b3VyIHRlYWNoZXJzIHdoZW4gdXBkYXRpbmcgdGhlIGN1cnJlbnQgZ2FsbGVyeT9cIicsXG4gICAgICAgIGtpbmQ6ICdjdXJpb3NpdHknLFxuICAgICAgICB0cnVzdERlbHRhOiAxNSxcbiAgICAgICAgcmVwbHk6XG4gICAgICAgICAgJ1wiRm9ybWF0dGluZyBzdHVkZW50IGFydHdvcmsgdGFrZXMgZm9yZXZlciEgQSBzaW1wbGUgZHJhZy1hbmQtZHJvcCB1cGxvYWQgcGFnZSB3b3VsZCBzYXZlIG91ciB0ZWFjaGVycyBob3VycyBldmVyeSB3ZWVrLlwiJyxcbiAgICAgICAgdW5sb2Nrc1ByaW9yaXR5SWQ6ICdwM191cGxvYWQnLFxuICAgICAgICB1bmxvY2tzVGVybUlkOiAndDNfdXBsb2FkZXInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdxM19jcmVkaXQnLFxuICAgICAgICBsYWJlbDogJ0N1cmlvc2l0eSBRdWVzdGlvbicsXG4gICAgICAgIHRleHQ6ICdcIkJlc2lkZXMgdGhlIGZlZSwgYXJlIHRoZXJlIHdheXMgd2UgY291bGQgc2hhcmUgY3JlZGl0IGF0IHRoZSBzcHJpbmcgc2hvd2Nhc2U/XCInLFxuICAgICAgICBraW5kOiAnY3VyaW9zaXR5JyxcbiAgICAgICAgdHJ1c3REZWx0YTogMTUsXG4gICAgICAgIHJlcGx5OlxuICAgICAgICAgICdcIlllcyEgV2UgY2FuIGZlYXR1cmUgeW91ciBuYW1lIGluIHRoZSBwcmVzcyByZWxlYXNlLCBjcmVkaXQgeW91IG9uIHRoZSBzaXRlIGZvb3RlciwgYW5kIHdyaXRlIGEgZ2xvd2luZyByZWNvbW1lbmRhdGlvbiBsZXR0ZXIuXCInLFxuICAgICAgICB1bmxvY2tzUHJpb3JpdHlJZDogJ3AzX2NyZWRpdCcsXG4gICAgICAgIHVubG9ja3NUZXJtSWQ6ICd0M19jcmVkaXQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdxM19ncmFudCcsXG4gICAgICAgIGxhYmVsOiAnQ3VyaW9zaXR5IFF1ZXN0aW9uJyxcbiAgICAgICAgdGV4dDogJ1wiSG93IGRvZXMgeW91ciBub25wcm9maXQgZ3JhbnQgc2NoZWR1bGUgd29yayBhY3Jvc3MgdGhlIG5leHQgdHdvIHllYXJzP1wiJyxcbiAgICAgICAga2luZDogJ2N1cmlvc2l0eScsXG4gICAgICAgIHRydXN0RGVsdGE6IDEyLFxuICAgICAgICByZXBseTpcbiAgICAgICAgICAnXCJPdXIgYW5udWFsIGRpZ2l0YWwgYXJ0cyBncmFudCByZW5ld3MgZXZlcnkgZmFsbCwgc28gSSBjYW4gZ3VhcmFudGVlIGEgc3RlYWR5IDIteWVhciB1cGtlZXAgc3RpcGVuZCFcIicsXG4gICAgICAgIHVubG9ja3NQcmlvcml0eUlkOiAncDNfZ3JhbnQnLFxuICAgICAgICB1bmxvY2tzVGVybUlkOiAndDNfc3RpcGVuZCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3EzX3RlbXBsYXRlJyxcbiAgICAgICAgbGFiZWw6ICdDdXJpb3NpdHkgUXVlc3Rpb24nLFxuICAgICAgICB0ZXh0OiAnXCJXb3VsZCB5b3UgbWluZCBpZiBJIGJ1aWxkIHJldXNhYmxlIGdhbGxlcnkgdGVtcGxhdGVzIEkgY2FuIHNob3djYXNlIGluIG15IHBvcnRmb2xpbz9cIicsXG4gICAgICAgIGtpbmQ6ICdjdXJpb3NpdHknLFxuICAgICAgICB0cnVzdERlbHRhOiAxMCxcbiAgICAgICAgcmVwbHk6XG4gICAgICAgICAgJ1wiTm90IGF0IGFsbFx1MjAxNGFzIGxvbmcgYXMgc3R1ZGVudCBwcml2YWN5IGlzIHByb3RlY3RlZCwgeW91IGNhbiBwcm91ZGx5IHNob3djYXNlIHRoZSBkZXNpZ24gc3lzdGVtIVwiJyxcbiAgICAgICAgdW5sb2Nrc1Rlcm1JZDogJ3QzX3RlbXBsYXRlJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncTNfaGFnZ2xlJyxcbiAgICAgICAgbGFiZWw6ICdIYXJkYmFsbCBIYWdnbGUgKFJpc2t5KScsXG4gICAgICAgIHRleHQ6ICdcIk5vbnByb2ZpdCBvciBub3QsIGRvdWJsZSB5b3VyIHVwZnJvbnQgYnVkZ2V0IG9yIGZpbmQgc29tZW9uZSBlbHNlLlwiJyxcbiAgICAgICAga2luZDogJ2hhZ2dsZScsXG4gICAgICAgIHRydXN0RGVsdGE6IC0yNCxcbiAgICAgICAgcmVwbHk6XG4gICAgICAgICAgJ1wiSSB3aXNoIEkgY291bGQsIHRydWx5LCBidXQgb3VyIGdyYW50IHJ1bGVzIGNhcCB1cGZyb250IHNwZW5kaW5nLiBQdXNoaW5nIGhhcmRlciB3b25cXCd0IGNyZWF0ZSBtb25leSB0aGF0IGlzblxcJ3QgdGhlcmUuXCInLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRlcm1zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndDNfYmFzZScsXG4gICAgICAgIG5hbWU6ICdCYXNpYyBHYWxsZXJ5IFJlZGVzaWduJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdDbGVhbiB2aXN1YWwgcmVmcmVzaCBmdW5kZWQgYnkgdGhpcyBzZW1lc3RlclxcJ3Mgc21hbGwgZ3JhbnQuJyxcbiAgICAgICAgdW5sb2NrZWRCeURlZmF1bHQ6IHRydWUsXG4gICAgICAgIHBsYXllclZhbHVlOiA0NSxcbiAgICAgICAgY291bnRlcnBhcnRWYWx1ZTogNDYsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3QzX3VwbG9hZGVyJyxcbiAgICAgICAgbmFtZTogJ1NpbXBsZSBTdHVkZW50IFVwbG9hZCBUb29sJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdPbmUtY2xpY2sgZ2FsbGVyeSB1cGxvYWRlciB0aGF0IHNhdmVzIHRlYWNoZXJzIGhvdXJzIGV2ZXJ5IHdlZWsuJyxcbiAgICAgICAgdW5sb2NrZWRCeUhpbnQ6ICdBc2sgYWJvdXQgdGVhY2hlcnNcXCcgYmlnZ2VzdCBoZWFkYWNoZScsXG4gICAgICAgIHBsYXllclZhbHVlOiAtNSxcbiAgICAgICAgY291bnRlcnBhcnRWYWx1ZTogMzQsXG4gICAgICAgIGlzVmFsdWVUcmFkZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDNfc3RpcGVuZCcsXG4gICAgICAgIG5hbWU6ICcyLVllYXIgR3JhbnQgVXBrZWVwIFN0aXBlbmQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1JlbGlhYmxlIHJlY3VycmluZyBzZWFzb25hbCBwYXkgZnVuZGVkIGJ5IHRoZSBhbm51YWwgYXJ0cyBncmFudC4nLFxuICAgICAgICB1bmxvY2tlZEJ5SGludDogJ0FzayBhYm91dCBoZXIgZ3JhbnQgcmVuZXdhbCBzY2hlZHVsZScsXG4gICAgICAgIHBsYXllclZhbHVlOiAzMCxcbiAgICAgICAgY291bnRlcnBhcnRWYWx1ZTogNixcbiAgICAgICAgaXNWYWx1ZVRyYWRlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0M19jcmVkaXQnLFxuICAgICAgICBuYW1lOiAnUHJlc3MgQ3JlZGl0ICYgUmVjb21tZW5kYXRpb24nLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0ZlYXR1cmVkIGRlc2lnbmVyIGJpbyBhdCB0aGUgY2l0eSBzaG93Y2FzZSBwbHVzIGEgZGlyZWN0b3IgcmVmZXJyYWwuJyxcbiAgICAgICAgdW5sb2NrZWRCeUhpbnQ6ICdBc2sgYWJvdXQgc2hhcmVkIGNyZWRpdCBhdCB0aGUgc2hvd2Nhc2UnLFxuICAgICAgICBwbGF5ZXJWYWx1ZTogMjIsXG4gICAgICAgIGNvdW50ZXJwYXJ0VmFsdWU6IDQsXG4gICAgICAgIGlzVmFsdWVUcmFkZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDNfdGVtcGxhdGUnLFxuICAgICAgICBuYW1lOiAnUmV1c2FibGUgUG9ydGZvbGlvIENhc2UgU3R1ZHknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1Blcm1pc3Npb24gdG8gcHVibGlzaCB0aGUgZ2FsbGVyeSBsYXlvdXQgYXMgYSBmbGFnc2hpcCBwb3J0Zm9saW8gcGllY2UuJyxcbiAgICAgICAgdW5sb2NrZWRCeUhpbnQ6ICdBc2sgYWJvdXQgcmV1c2luZyB0aGUgZGVzaWduIHN5c3RlbScsXG4gICAgICAgIHBsYXllclZhbHVlOiAxNCxcbiAgICAgICAgY291bnRlcnBhcnRWYWx1ZTogNixcbiAgICAgIH0sXG4gICAgXSxcbiAgICB3aW5MZXNzb246XG4gICAgICAnTWFzdGVyZnVsIG5lZ290aWF0aW9uISBXaGVuIHVwZnJvbnQgY2FzaCBpcyBjYXBwZWQsIGNvbWJpbmluZyBncmFudC1jeWNsZSBzdGFiaWxpdHksIHBvcnRmb2xpbyBjcmVkaXQsIGFuZCB0ZWFjaGVyLXNhdmluZyB0b29scyBjcmVhdGVzIGh1Z2UgdmFsdWUgZm9yIGJvdGggc2lkZXMhJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTQ0VOQVJJT1MgfSBmcm9tICcuLi9kYXRhL3NjZW5hcmlvcyc7XG5pbXBvcnQge1xuICBDb25jZXB0UG9wdXAsXG4gIERlYWxFdmFsdWF0aW9uLFxuICBHYW1lU25hcHNob3QsXG4gIFBlcnNpc3RlZFByb2dyZXNzLFxuICBTY2VuYXJpb0NvbmZpZyxcbiAgU2NyZWVuU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBUdXRvcmlhbFN0ZXAge1xuICBleWVicm93OiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGJvZHk6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGV5ZWJyb3c6ICdRdWljayBHdWlkZSBcdTIwMTQgU3RlcCAxIG9mIDQnLFxuICAgIHRpdGxlOiAnV2VsY29tZSB0byB0aGUgV2luLVdpbiBUYWJsZSEnLFxuICAgIGJvZHk6ICdXZWFrIG5lZ290aWF0b3JzIGFyZ3VlIG92ZXIgb25lIGZpeGVkIHByaWNlLiBQcm9zIHVuY292ZXIgd2hhdCB0aGUgb3RoZXIgcGVyc29uIHRydWx5IGNhcmVzIGFib3V0ICh0aGVpciBJbnRlcmVzdHMpIGFuZCBidWlsZCBjcmVhdGl2ZSB0cmFkZXMgd2hlcmUgQk9USCBzaWRlcyBjb21lIG91dCBhaGVhZCEnLFxuICB9LFxuICB7XG4gICAgZXllYnJvdzogJ1F1aWNrIEd1aWRlIFx1MjAxNCBTdGVwIDIgb2YgNCcsXG4gICAgdGl0bGU6ICdTdGVwIDE6IEtub3cgWW91ciBCQVROQSAoU2FmZXR5IE5ldCknLFxuICAgIGJvZHk6ICdDaGVjayB5b3VyIGdvbGRlbiBCQVROQSBjYXJkIG9uIHRoZSBsZWZ0LiBCQVROQSBzdGFuZHMgZm9yIFwiQmVzdCBBbHRlcm5hdGl2ZSB0byBhIE5lZ290aWF0ZWQgQWdyZWVtZW50XCJcdTIwMTR5b3VyIGJhY2t1cCBwbGFuIGlmIHlvdSB3YWxrIGF3YXkuIEFueSBkZWFsIHlvdSBzaWduIE1VU1QgYmVhdCB5b3VyIEJBVE5BIHNjb3JlIScsXG4gIH0sXG4gIHtcbiAgICBleWVicm93OiAnUXVpY2sgR3VpZGUgXHUyMDE0IFN0ZXAgMyBvZiA0JyxcbiAgICB0aXRsZTogJ1N0ZXAgMjogQXNrIEN1cmlvc2l0eSBRdWVzdGlvbnMnLFxuICAgIGJvZHk6ICdUYXAgdGhlIHRlYWwgRGlhZ25vc3RpYyBDdXJpb3NpdHkgQ2FyZHMgdG8gYXNrIG9wZW4gcXVlc3Rpb25zLiBUaGV5IGJ1aWxkIFRydXN0IGFuZCByZXZlYWwgZ2xvd2luZyBIaWRkZW4gUHJpb3JpdHkgY2FyZHNcdTIwMTR1bmxvY2tpbmcgY3JlYXRpdmUgbmV3IGRlYWwgdGVybXMhIFdhdGNoIG91dDogYWdncmVzc2l2ZSBoYXJkYmFsbCBoYWdnbGluZyBkcm9wcyBUcnVzdC4nLFxuICB9LFxuICB7XG4gICAgZXllYnJvdzogJ1F1aWNrIEd1aWRlIFx1MjAxNCBTdGVwIDQgb2YgNCcsXG4gICAgdGl0bGU6ICdTdGVwIDM6IEZpbmQgdGhlIFpPUEEgJiBDbG9zZSB0aGUgRGVhbCcsXG4gICAgYm9keTogJ0luIHRoZSBjZW50ZXIgWk9QQSBEZWFsIFRhYmxlLCB0b2dnbGUgdW5sb2NrZWQgdGVybXMgdG8gY29tYmluZSBhIFZhbHVlIFRyYWRlLiBXaGVuIEJPVEggdmFsdWUgYmFycyBwYXNzIHRoZWlyIGdvbGRlbiBCQVROQSBtYXJrZXJzLCB5b3UgYXJlIGluc2lkZSB0aGUgWk9QQSAoWm9uZSBvZiBQb3NzaWJsZSBBZ3JlZW1lbnQpLiBIaXQgXCJQcm9wb3NlIERlYWxcIiB0byB3aW4hJyxcbiAgfSxcbl07XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3dpbndpbl90YWJsZV9wcm9ncmVzc192MSc7XG5cbmV4cG9ydCBjbGFzcyBOZWdvdGlhdGlvbkVuZ2luZSBleHRlbmRzIEV2ZW50RW1pdHRlciB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBzZWxlY3RlZFNjZW5hcmlvSWQ6IHN0cmluZyA9IFNDRU5BUklPU1swXS5pZDtcbiAgc2NlbmFyaW86IFNjZW5hcmlvQ29uZmlnID0gU0NFTkFSSU9TWzBdO1xuXG4gIHR1cm4gPSAxO1xuICB0cnVzdCA9IDUwO1xuICBzY29yZSA9IDA7XG4gIGRpYWxvZ3VlID0gJyc7XG4gIGFza2VkUXVlc3Rpb25JZHM6IFNldDxzdHJpbmc+ID0gbmV3IFNldCgpO1xuICByZXZlYWxlZFByaW9yaXR5SWRzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcbiAgdW5sb2NrZWRUZXJtSWRzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcbiAgc2VsZWN0ZWRUZXJtSWRzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcbiAgbGFzdEV2YWx1YXRpb246IERlYWxFdmFsdWF0aW9uIHwgbnVsbCA9IG51bGw7XG5cbiAgdHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgdHV0b3JpYWxTdGVwSW5kZXggPSAwO1xuXG4gIHNlZW5Db25jZXB0czogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG4gIGFjdGl2ZVBvcHVwOiBDb25jZXB0UG9wdXAgfCBudWxsID0gbnVsbDtcblxuICBwcm9ncmVzczogUGVyc2lzdGVkUHJvZ3Jlc3MgPSB7XG4gICAgY29tcGxldGVkU2NlbmFyaW9JZHM6IFtdLFxuICAgIHR1dG9yaWFsU2VlbjogZmFsc2UsXG4gICAgaGlnaFNjb3JlOiAwLFxuICB9O1xuXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmxvYWRTY2VuYXJpb1N0YXRlKFNDRU5BUklPU1swXSwgZmFsc2UpO1xuICB9XG5cbiAgYXN5bmMgaHlkcmF0ZVByb2dyZXNzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQZXJzaXN0ZWRQcm9ncmVzcz4oU1RPUkFHRV9LRVksIHtcbiAgICAgICAgY29tcGxldGVkU2NlbmFyaW9JZHM6IFtdLFxuICAgICAgICB0dXRvcmlhbFNlZW46IGZhbHNlLFxuICAgICAgICBoaWdoU2NvcmU6IDAsXG4gICAgICB9KTtcbiAgICAgIGlmIChzYXZlZCAmJiBBcnJheS5pc0FycmF5KHNhdmVkLmNvbXBsZXRlZFNjZW5hcmlvSWRzKSkge1xuICAgICAgICB0aGlzLnByb2dyZXNzID0gc2F2ZWQ7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayB0byBkZWZhdWx0IHByb2dyZXNzXG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCB0aGlzLnByb2dyZXNzKS5jYXRjaCgoKSA9PiB7XG4gICAgICAvLyBJZ25vcmUgc3RvcmFnZSBlcnJvcnNcbiAgICB9KTtcbiAgfVxuXG4gIGlzU2NlbmFyaW9VbmxvY2tlZChzY2VuYXJpb0lkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBpZHggPSBTQ0VOQVJJT1MuZmluZEluZGV4KChzKSA9PiBzLmlkID09PSBzY2VuYXJpb0lkKTtcbiAgICBpZiAoaWR4IDw9IDApIHJldHVybiB0cnVlO1xuICAgIGNvbnN0IHByZXZJZCA9IFNDRU5BUklPU1tpZHggLSAxXS5pZDtcbiAgICByZXR1cm4gKFxuICAgICAgdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRTY2VuYXJpb0lkcy5pbmNsdWRlcyhwcmV2SWQpIHx8XG4gICAgICB0aGlzLnByb2dyZXNzLmNvbXBsZXRlZFNjZW5hcmlvSWRzLmluY2x1ZGVzKHNjZW5hcmlvSWQpXG4gICAgKTtcbiAgfVxuXG4gIHNlbGVjdFRpdGxlU2NlbmFyaW8oc2NlbmFyaW9JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlzU2NlbmFyaW9VbmxvY2tlZChzY2VuYXJpb0lkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRTY2VuYXJpb0lkID0gc2NlbmFyaW9JZDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnKTtcbiAgfVxuXG4gIHN0YXJ0U2NlbmFyaW8oc2NlbmFyaW9JZD86IHN0cmluZywgc2hvd1R1dG9yaWFsSWZGaXJzdCA9IHRydWUpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXRJZCA9IHNjZW5hcmlvSWQgPz8gdGhpcy5zZWxlY3RlZFNjZW5hcmlvSWQ7XG4gICAgY29uc3QgZm91bmQgPSBTQ0VOQVJJT1MuZmluZCgocykgPT4gcy5pZCA9PT0gdGFyZ2V0SWQpID8/IFNDRU5BUklPU1swXTtcbiAgICB0aGlzLnNlbGVjdGVkU2NlbmFyaW9JZCA9IGZvdW5kLmlkO1xuICAgIHRoaXMubG9hZFNjZW5hcmlvU3RhdGUoZm91bmQsIHRydWUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuXG4gICAgaWYgKHNob3dUdXRvcmlhbElmRmlyc3QgJiYgIXRoaXMucHJvZ3Jlc3MudHV0b3JpYWxTZWVuICYmIGZvdW5kLmluZGV4ID09PSAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzY2VuYXJpby1zdGFydGVkJywgZm91bmQpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcpO1xuICB9XG5cbiAgb3BlblR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAwO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcpO1xuICB9XG5cbiAgbmV4dFR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXBJbmRleCArIDEgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggKz0gMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jbG9zZVR1dG9yaWFsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcpO1xuICB9XG5cbiAgY2xvc2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wcm9ncmVzcy50dXRvcmlhbFNlZW4gPSB0cnVlO1xuICAgIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJyk7XG4gIH1cblxuICBkaXNtaXNzUG9wdXAoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJyk7XG4gIH1cblxuICByZXR1cm5Ub1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgdGhpcy5sYXN0RXZhbHVhdGlvbiA9IG51bGw7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJyk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRTY2VuYXJpb1N0YXRlKHNjOiBTY2VuYXJpb0NvbmZpZywgcmVzZXRTY29yZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NlbmFyaW8gPSBzYztcbiAgICB0aGlzLnR1cm4gPSAxO1xuICAgIHRoaXMudHJ1c3QgPSA1MDtcbiAgICBpZiAocmVzZXRTY29yZSkge1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgfVxuICAgIHRoaXMuZGlhbG9ndWUgPSBzYy5vcGVuaW5nRGlhbG9ndWU7XG4gICAgdGhpcy5hc2tlZFF1ZXN0aW9uSWRzID0gbmV3IFNldCgpO1xuICAgIHRoaXMucmV2ZWFsZWRQcmlvcml0eUlkcyA9IG5ldyBTZXQoKTtcbiAgICB0aGlzLnVubG9ja2VkVGVybUlkcyA9IG5ldyBTZXQoXG4gICAgICBzYy50ZXJtcy5maWx0ZXIoKHQpID0+IHQudW5sb2NrZWRCeURlZmF1bHQpLm1hcCgodCkgPT4gdC5pZClcbiAgICApO1xuICAgIHRoaXMuc2VsZWN0ZWRUZXJtSWRzID0gbmV3IFNldChcbiAgICAgIHNjLnRlcm1zLmZpbHRlcigodCkgPT4gdC51bmxvY2tlZEJ5RGVmYXVsdCkubWFwKCh0KSA9PiB0LmlkKVxuICAgICk7XG4gICAgdGhpcy5sYXN0RXZhbHVhdGlvbiA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IG51bGw7XG4gIH1cblxuICBhc2tRdWVzdGlvbihxdWVzdGlvbklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHEgPSB0aGlzLnNjZW5hcmlvLnF1ZXN0aW9ucy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSBxdWVzdGlvbklkKTtcbiAgICBpZiAoIXEgfHwgdGhpcy5hc2tlZFF1ZXN0aW9uSWRzLmhhcyhxLmlkKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnR1cm4gPiB0aGlzLnNjZW5hcmlvLm1heFR1cm5zKSByZXR1cm47XG5cbiAgICB0aGlzLmFza2VkUXVlc3Rpb25JZHMuYWRkKHEuaWQpO1xuICAgIHRoaXMudHVybiA9IE1hdGgubWluKHRoaXMuc2NlbmFyaW8ubWF4VHVybnMgKyAxLCB0aGlzLnR1cm4gKyAxKTtcblxuICAgIGNvbnN0IHByZXZUcnVzdCA9IHRoaXMudHJ1c3Q7XG4gICAgdGhpcy50cnVzdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy50cnVzdCArIHEudHJ1c3REZWx0YSkpO1xuICAgIHRoaXMuZGlhbG9ndWUgPSBxLnJlcGx5O1xuXG4gICAgbGV0IHVubG9ja2VkUHJpb3JpdHkgPSBmYWxzZTtcbiAgICBpZiAocS51bmxvY2tzUHJpb3JpdHlJZCAmJiAhdGhpcy5yZXZlYWxlZFByaW9yaXR5SWRzLmhhcyhxLnVubG9ja3NQcmlvcml0eUlkKSkge1xuICAgICAgdGhpcy5yZXZlYWxlZFByaW9yaXR5SWRzLmFkZChxLnVubG9ja3NQcmlvcml0eUlkKTtcbiAgICAgIHVubG9ja2VkUHJpb3JpdHkgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmIChxLnVubG9ja3NUZXJtSWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWRUZXJtSWRzLmFkZChxLnVubG9ja3NUZXJtSWQpO1xuICAgIH1cblxuICAgIGlmICh1bmxvY2tlZFByaW9yaXR5KSB7XG4gICAgICB0aGlzLmVtaXQoJ2luc2lnaHQtdW5sb2NrZWQnLCB7IHByaW9yaXR5SWQ6IHEudW5sb2Nrc1ByaW9yaXR5SWQsIHRydXN0OiB0aGlzLnRydXN0IH0pO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoXG4gICAgICAgICdmaXJzdF9wcmlvcml0eScsXG4gICAgICAgICdJbnRlcmVzdC1CYXNlZCBCYXJnYWluaW5nJyxcbiAgICAgICAgJ1lvdSBVbmNvdmVyZWQgYSBIaWRkZW4gSW50ZXJlc3QhJyxcbiAgICAgICAgJ05vdGljZSBob3cgYXNraW5nIGEgY3VyaW91cyBxdWVzdGlvbiByZXZlYWxlZCBXSFkgdGhleSBjYXJlXHUyMDE0bm90IGp1c3QgYSBwcmljZSB0YWcuIFRoYXQgdW5sb2NrZWQgYSBuZXcgRGVhbCBUZXJtIG9uIHRoZSBjZW50ZXIgdGFibGUgdGhhdCB5b3UgY2FuIGNvbWJpbmUgaW50byBhIFdpbi1XaW4gdHJhZGUhJ1xuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHEua2luZCA9PT0gJ2hhZ2dsZScpIHtcbiAgICAgIHRoaXMuZW1pdCgndHJ1c3QtZHJvcHBlZCcsIHsgZGVsdGE6IHRoaXMudHJ1c3QgLSBwcmV2VHJ1c3QsIHRydXN0OiB0aGlzLnRydXN0IH0pO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoXG4gICAgICAgICdmaXJzdF9oYWdnbGUnLFxuICAgICAgICAnV2F0Y2ggWW91ciBUcnVzdCBNZXRlciEnLFxuICAgICAgICAnUG9zaXRpb25hbCBIYWdnbGluZyBTaHJpbmtzIFRydXN0JyxcbiAgICAgICAgJ0RlbWFuZGluZyBvbmUgZml4ZWQgbnVtYmVyIChcInRha2UgaXQgb3IgbGVhdmUgaXRcIikgaXMgY2FsbGVkIFBvc2l0aW9uYWwgQmFyZ2FpbmluZy4gSXQgbG93ZXJzIFRydXN0IGFuZCBoaWRlcyBjcmVhdGl2ZSBvcHRpb25zLiBUcnkgRGlhZ25vc3RpYyBDdXJpb3NpdHkgUXVlc3Rpb25zIGluc3RlYWQgdG8gdW5jb3ZlciBzaGFyZWQgdmFsdWUhJ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCd0cnVzdC1jaGFuZ2VkJywgeyBkZWx0YTogdGhpcy50cnVzdCAtIHByZXZUcnVzdCwgdHJ1c3Q6IHRoaXMudHJ1c3QgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJyk7XG4gIH1cblxuICB0b2dnbGVUZXJtKHRlcm1JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWRUZXJtSWRzLmhhcyh0ZXJtSWQpKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZFRlcm1JZHMuaGFzKHRlcm1JZCkpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUZXJtSWRzLmRlbGV0ZSh0ZXJtSWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVGVybUlkcy5hZGQodGVybUlkKTtcbiAgICB9XG5cbiAgICBjb25zdCBwcmV2aWV3ID0gdGhpcy5nZXRMaXZlRGVhbE1ldHJpY3MoKTtcbiAgICB0aGlzLmVtaXQoJ2RlYWwtdXBkYXRlZCcsIHByZXZpZXcpO1xuXG4gICAgaWYgKHByZXZpZXcuaW5ab3BhKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZShcbiAgICAgICAgJ2ZpcnN0X3pvcGEnLFxuICAgICAgICAnWm9uZSBvZiBQb3NzaWJsZSBBZ3JlZW1lbnQgKFpPUEEpJyxcbiAgICAgICAgJ1lvdSBGb3VuZCB0aGUgV2luLVdpbiBab25lIScsXG4gICAgICAgICdCb3RoIGRlYWwgYmFycyBqdXN0IHBhc3NlZCB0aGVpciBnb2xkZW4gQkFUTkEgbWFya2VycyEgVGhhdCBtZWFucyB0aGlzIHBhY2thZ2UgYmVhdHMgQk9USCB5b3VyIGJhY2t1cCBwbGFuIGFuZCB5b3VyIGNvdW50ZXJwYXJ0XFwncyBiYWNrdXAgcGxhbi4gWW91IGNhbiBrZWVwIGV4cGFuZGluZyB0aGUgcGllIG9yIGNsaWNrIFwiUHJvcG9zZSBEZWFsXCIgbm93ISdcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJyk7XG4gIH1cblxuICBnZXRMaXZlRGVhbE1ldHJpY3MoKToge1xuICAgIHBsYXllclZhbHVlOiBudW1iZXI7XG4gICAgY291bnRlcnBhcnRWYWx1ZTogbnVtYmVyO1xuICAgIGJlYXRzUGxheWVyOiBib29sZWFuO1xuICAgIGJlYXRzQ291bnRlcnBhcnQ6IGJvb2xlYW47XG4gICAgaW5ab3BhOiBib29sZWFuO1xuICAgIHRydXN0Qm9udXM6IG51bWJlcjtcbiAgICBwaWVTY29yZTogbnVtYmVyO1xuICB9IHtcbiAgICBsZXQgcGxheWVyVmFsdWUgPSAwO1xuICAgIGxldCBjb3VudGVycGFydFZhbHVlID0gMDtcbiAgICBmb3IgKGNvbnN0IHRlcm0gb2YgdGhpcy5zY2VuYXJpby50ZXJtcykge1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRUZXJtSWRzLmhhcyh0ZXJtLmlkKSkge1xuICAgICAgICBwbGF5ZXJWYWx1ZSArPSB0ZXJtLnBsYXllclZhbHVlO1xuICAgICAgICBjb3VudGVycGFydFZhbHVlICs9IHRlcm0uY291bnRlcnBhcnRWYWx1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIaWdoIHRydXN0IGFkZHMgYSBjb2xsYWJvcmF0aXZlIHJhcHBvcnQgYm9udXM7IHZlcnkgbG93IHRydXN0IGNyZWF0ZXMgZnJpY3Rpb25cbiAgICBsZXQgdHJ1c3RCb251cyA9IDA7XG4gICAgaWYgKHRoaXMudHJ1c3QgPj0gNzUpIHRydXN0Qm9udXMgPSA2O1xuICAgIGVsc2UgaWYgKHRoaXMudHJ1c3QgPj0gNjApIHRydXN0Qm9udXMgPSAzO1xuICAgIGVsc2UgaWYgKHRoaXMudHJ1c3QgPCAzNSkgdHJ1c3RCb251cyA9IC0xMDtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkVGVybUlkcy5zaXplID4gMCkge1xuICAgICAgY291bnRlcnBhcnRWYWx1ZSArPSB0cnVzdEJvbnVzO1xuICAgIH1cblxuICAgIHBsYXllclZhbHVlID0gTWF0aC5tYXgoMCwgcGxheWVyVmFsdWUpO1xuICAgIGNvdW50ZXJwYXJ0VmFsdWUgPSBNYXRoLm1heCgwLCBjb3VudGVycGFydFZhbHVlKTtcblxuICAgIGNvbnN0IGJlYXRzUGxheWVyID0gcGxheWVyVmFsdWUgPiB0aGlzLnNjZW5hcmlvLnBsYXllckJhdG5hU2NvcmU7XG4gICAgY29uc3QgYmVhdHNDb3VudGVycGFydCA9IGNvdW50ZXJwYXJ0VmFsdWUgPiB0aGlzLnNjZW5hcmlvLmNvdW50ZXJwYXJ0QmF0bmFTY29yZTtcbiAgICBjb25zdCBpblpvcGEgPSBiZWF0c1BsYXllciAmJiBiZWF0c0NvdW50ZXJwYXJ0O1xuICAgIGNvbnN0IHBpZVNjb3JlID0gcGxheWVyVmFsdWUgKyBjb3VudGVycGFydFZhbHVlO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHBsYXllclZhbHVlLFxuICAgICAgY291bnRlcnBhcnRWYWx1ZSxcbiAgICAgIGJlYXRzUGxheWVyLFxuICAgICAgYmVhdHNDb3VudGVycGFydCxcbiAgICAgIGluWm9wYSxcbiAgICAgIHRydXN0Qm9udXMsXG4gICAgICBwaWVTY29yZSxcbiAgICB9O1xuICB9XG5cbiAgcHJvcG9zZURlYWwoKTogRGVhbEV2YWx1YXRpb24gfCBudWxsIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgbSA9IHRoaXMuZ2V0TGl2ZURlYWxNZXRyaWNzKCk7XG4gICAgY29uc3Qgc2MgPSB0aGlzLnNjZW5hcmlvO1xuXG4gICAgbGV0IG91dGNvbWU6IERlYWxFdmFsdWF0aW9uWydvdXRjb21lJ10gPSAnbm8tZGVhbCc7XG4gICAgbGV0IGhlYWRsaW5lID0gJ05vIERlYWwgWWV0IFx1MjAxNCBPdXRzaWRlIHRoZSBaT1BBJztcbiAgICBsZXQgc3VtbWFyeSA9ICcnO1xuICAgIGxldCBsZXNzb24gPSAnJztcblxuICAgIGlmIChtLmluWm9wYSkge1xuICAgICAgb3V0Y29tZSA9ICd3aW4td2luJztcbiAgICAgIGNvbnN0IHN1cnBsdXMgPVxuICAgICAgICBtLnBsYXllclZhbHVlIC0gc2MucGxheWVyQmF0bmFTY29yZSArIChtLmNvdW50ZXJwYXJ0VmFsdWUgLSBzYy5jb3VudGVycGFydEJhdG5hU2NvcmUpO1xuICAgICAgdGhpcy5zY29yZSA9IE1hdGgucm91bmQobS5waWVTY29yZSArIHRoaXMudHJ1c3QgKyBzdXJwbHVzKTtcbiAgICAgIGhlYWRsaW5lID0gJ1dpbi1XaW4gQWdyZWVtZW50IENsb3NlZCEnO1xuICAgICAgc3VtbWFyeSA9IGAke3NjLmNvdW50ZXJwYXJ0TmFtZX0gaGFwcGlseSBzaWducyB0aGUgYWdyZWVtZW50ISBCb3RoIG9mIHlvdSBiZWF0IHlvdXIgYmFja3VwIHBsYW5zIChCQVROQXMpIGFuZCBleHBhbmRlZCB0aGUgcGllIHRvICR7bS5waWVTY29yZX0gY29tYmluZWQgdmFsdWUuYDtcbiAgICAgIGxlc3NvbiA9IHNjLndpbkxlc3NvbjtcblxuICAgICAgaWYgKCF0aGlzLnByb2dyZXNzLmNvbXBsZXRlZFNjZW5hcmlvSWRzLmluY2x1ZGVzKHNjLmlkKSkge1xuICAgICAgICB0aGlzLnByb2dyZXNzLmNvbXBsZXRlZFNjZW5hcmlvSWRzLnB1c2goc2MuaWQpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLnByb2dyZXNzLmhpZ2hTY29yZSkge1xuICAgICAgICB0aGlzLnByb2dyZXNzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB9XG4gICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5lbWl0KCdkZWFsLXdpbicsIHsgc2NvcmU6IHRoaXMuc2NvcmUsIHBpZVNjb3JlOiBtLnBpZVNjb3JlIH0pO1xuICAgIH0gZWxzZSBpZiAobS5iZWF0c1BsYXllciAmJiAhbS5iZWF0c0NvdW50ZXJwYXJ0KSB7XG4gICAgICBvdXRjb21lID0gJ3BhcnRpYWwnO1xuICAgICAgaGVhZGxpbmUgPSBgJHtzYy5jb3VudGVycGFydE5hbWV9IERlY2xpbmVkIChXaW4tTG9zZSBPZmZlcilgO1xuICAgICAgc3VtbWFyeSA9IGBUaGlzIGRlYWwgYmVhdHMgeW91ciBCQVROQSAoJHttLnBsYXllclZhbHVlfSB2cyAke3NjLnBsYXllckJhdG5hU2NvcmV9KSwgYnV0IGl0IGZhbGxzIHNob3J0IG9mICR7c2MuY291bnRlcnBhcnROYW1lfSdzIGZhbGxiYWNrIHBsYW4uIEEgZHVyYWJsZSBkZWFsIG11c3Qgd29yayBmb3IgQk9USCBzaWRlcyFgO1xuICAgICAgbGVzc29uID1cbiAgICAgICAgJ1RpcDogQXNrIG1vcmUgQ3VyaW9zaXR5IFF1ZXN0aW9ucyB0byB1bmNvdmVyIHdoYXQgbWF0dGVycyBtb3N0IHRvIHlvdXIgY291bnRlcnBhcnQsIHRoZW4gYWRkIGEgdGVybSB0aGF0IGdpdmVzIHRoZW0gYmlnIHZhbHVlIGF0IGxvdyBjb3N0IHRvIHlvdS4nO1xuICAgICAgdGhpcy5lbWl0KCdkZWFsLXJlamVjdGVkJywgeyByZWFzb246ICdjb3VudGVycGFydCcgfSk7XG4gICAgfSBlbHNlIGlmICghbS5iZWF0c1BsYXllciAmJiBtLmJlYXRzQ291bnRlcnBhcnQpIHtcbiAgICAgIG91dGNvbWUgPSAncGFydGlhbCc7XG4gICAgICBoZWFkbGluZSA9ICdXYWl0XHUyMDE0VGhhdCBEZWFsIEh1cnRzIFlvdXIgQkFUTkEhJztcbiAgICAgIHN1bW1hcnkgPSBgJHtzYy5jb3VudGVycGFydE5hbWV9IHdvdWxkIGxvdmUgdGhpcyBkZWFsLCBidXQgJHttLnBsYXllclZhbHVlfSBwdHMgaXMgd29yc2UgdGhhbiB5b3VyIG93biBiYWNrdXAgcGxhbiAoJHtzYy5wbGF5ZXJCYXRuYVNjb3JlfSBwdHMpLiBOZXZlciBzaWduIGEgZGVhbCB3b3JzZSB0aGFuIHlvdXIgQkFUTkEhYDtcbiAgICAgIGxlc3NvbiA9XG4gICAgICAgICdUaXA6IFBhaXIgd2hhdCB0aGV5IHdhbnQgd2l0aCBhIGhpZ2gtdmFsdWUgdGVybSBmb3IgeW91IChsaWtlIGEgbG9uZy10ZXJtIHJldGFpbmVyLCBtdWx0aS15ZWFyIGdyYW50LCBvciBzaGFyZWQgY3JlZGl0KSBzbyBib3RoIHNpZGVzIHdpbi4nO1xuICAgICAgdGhpcy5lbWl0KCdkZWFsLXJlamVjdGVkJywgeyByZWFzb246ICdwbGF5ZXInIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBvdXRjb21lID0gJ25vLWRlYWwnO1xuICAgICAgaGVhZGxpbmUgPSAnRGVhZGxvY2sgXHUyMDE0IEJlbG93IEJvdGggQkFUTkFzJztcbiAgICAgIHN1bW1hcnkgPSBgUmlnaHQgbm93IHRoaXMgcGFja2FnZSBkb2Vzbid0IGJlYXQgZWl0aGVyIHNpZGUncyBiYWNrdXAgcGxhbi4gVGhhdCdzIHdoYXQgaGFwcGVucyB3aGVuIG5lZ290aWF0b3JzIHN0aWNrIHRvIG9uZSBzbWFsbCBmbGF0IG9mZmVyIGluc3RlYWQgb2YgZXhwYW5kaW5nIHRoZSBwaWUuYDtcbiAgICAgIGxlc3NvbiA9XG4gICAgICAgICdUaXA6IFVzZSB5b3VyIERpYWdub3N0aWMgQ3VyaW9zaXR5IFF1ZXN0aW9ucyBvbiB0aGUgbGVmdCB0byB1bmxvY2sgY3JlYXRpdmUgVmFsdWUgVHJhZGUgY2FyZHMsIHRoZW4gY29tYmluZSB0aGVtIGluIHRoZSBjZW50ZXIgWk9QQSB0YWJsZSEnO1xuICAgICAgdGhpcy5lbWl0KCdkZWFsLXJlamVjdGVkJywgeyByZWFzb246ICdib3RoJyB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBldmFsdWF0aW9uOiBEZWFsRXZhbHVhdGlvbiA9IHtcbiAgICAgIG91dGNvbWUsXG4gICAgICBwbGF5ZXJWYWx1ZTogbS5wbGF5ZXJWYWx1ZSxcbiAgICAgIHBsYXllckJhdG5hOiBzYy5wbGF5ZXJCYXRuYVNjb3JlLFxuICAgICAgYmVhdHNQbGF5ZXJCYXRuYTogbS5iZWF0c1BsYXllcixcbiAgICAgIGNvdW50ZXJwYXJ0VmFsdWU6IG0uY291bnRlcnBhcnRWYWx1ZSxcbiAgICAgIGNvdW50ZXJwYXJ0QmF0bmE6IHNjLmNvdW50ZXJwYXJ0QmF0bmFTY29yZSxcbiAgICAgIGJlYXRzQ291bnRlcnBhcnRCYXRuYTogbS5iZWF0c0NvdW50ZXJwYXJ0LFxuICAgICAgcGllU2NvcmU6IG0ucGllU2NvcmUsXG4gICAgICB0cnVzdEJvbnVzOiBtLnRydXN0Qm9udXMsXG4gICAgICBoZWFkbGluZSxcbiAgICAgIHN1bW1hcnksXG4gICAgICBsZXNzb24sXG4gICAgfTtcblxuICAgIHRoaXMubGFzdEV2YWx1YXRpb24gPSBldmFsdWF0aW9uO1xuICAgIHRoaXMuZW1pdCgnZGVhbC1ldmFsdWF0ZWQnLCBldmFsdWF0aW9uKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnKTtcbiAgICByZXR1cm4gZXZhbHVhdGlvbjtcbiAgfVxuXG4gIGRpc21pc3NSZXN1bHRUb0NvbnRpbnVlKCk6IHZvaWQge1xuICAgIHRoaXMubGFzdEV2YWx1YXRpb24gPSBudWxsO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcpO1xuICB9XG5cbiAgZ2V0TmV4dFNjZW5hcmlvKCk6IFNjZW5hcmlvQ29uZmlnIHwgbnVsbCB7XG4gICAgY29uc3QgbmV4dElkeCA9IHRoaXMuc2NlbmFyaW8uaW5kZXggKyAxO1xuICAgIHJldHVybiBuZXh0SWR4IDwgU0NFTkFSSU9TLmxlbmd0aCA/IFNDRU5BUklPU1tuZXh0SWR4XSA6IG51bGw7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0T25jZShpZDogc3RyaW5nLCBleWVicm93OiBzdHJpbmcsIHRpdGxlOiBzdHJpbmcsIGJvZHk6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Db25jZXB0cy5oYXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGlkKTtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0geyBpZCwgZXllYnJvdywgdGl0bGUsIGJvZHkgfTtcbiAgfVxuXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIGNvbnN0IG0gPSB0aGlzLmdldExpdmVEZWFsTWV0cmljcygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgdGhpcy5zY2VuYXJpby5tYXhUdXJucyAtIHRoaXMudHVybiArIDEpLFxuICAgICAgc2NlbmFyaW9JZDogdGhpcy5zY2VuYXJpby5pZCxcbiAgICAgIHR1cm46IHRoaXMudHVybixcbiAgICAgIG1heFR1cm5zOiB0aGlzLnNjZW5hcmlvLm1heFR1cm5zLFxuICAgICAgdHJ1c3Q6IHRoaXMudHJ1c3QsXG4gICAgICByZXZlYWxlZFByaW9yaXRpZXM6IHRoaXMucmV2ZWFsZWRQcmlvcml0eUlkcy5zaXplLFxuICAgICAgdG90YWxQcmlvcml0aWVzOiB0aGlzLnNjZW5hcmlvLnByaW9yaXRpZXMubGVuZ3RoLFxuICAgICAgaW5ab3BhOiBtLmluWm9wYSxcbiAgICAgIHNlbGVjdGVkVGVybUlkczogQXJyYXkuZnJvbSh0aGlzLnNlbGVjdGVkVGVybUlkcyksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgYmF0bmE6IHRoaXMuc2NlbmFyaW8ucGxheWVyQmF0bmFTY29yZSxcbiAgICAgICAgZGVhbFZhbHVlOiBtLnBsYXllclZhbHVlLFxuICAgICAgICB0cnVzdDogdGhpcy50cnVzdCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE5lZ290aWF0aW9uRW5naW5lIH0gZnJvbSAnLi4vZW5naW5lL05lZ290aWF0aW9uRW5naW5lJztcblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtsZVBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBCb2FyZHJvb21TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgZW5naW5lOiBOZWdvdGlhdGlvbkVuZ2luZTtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG11Z1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBub3RlYm9va1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0YWJsZXRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYXVyYUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBtb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrbGVzOiBTcGFya2xlUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHRhcmdldEF1cmFSYWRpdXMgPSA5MDtcbiAgcHJpdmF0ZSBjdXJyZW50QXVyYVJhZGl1cyA9IDkwO1xuICBwcml2YXRlIGF1cmFJblpvcGEgPSBmYWxzZTtcblxuICBwcml2YXRlIGJvdW5kT25SZXNpemU/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRPbkluc2lnaHQ/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kT25EZWFsVXBkYXRlZD86IChtOiB7IGluWm9wYTogYm9vbGVhbjsgcGllU2NvcmU6IG51bWJlciB9KSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kT25EZWFsV2luPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZE9uVHJ1c3REcm9wcGVkPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihlbmdpbmU6IE5lZ290aWF0aW9uRW5naW5lKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb2FyZHJvb21TY2VuZScgfSk7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm9hcmRyb29tX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ib2FyZHJvb21fdGFibGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9wX211ZycsICdhc3NldHMvc3ByaXRlcy9wcm9wX2NvZmZlZV9tdWcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9wX25vdGVib29rJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3Bfbm90ZWJvb2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9wX3RhYmxldCcsICdhc3NldHMvc3ByaXRlcy9wcm9wX3RhYmxldC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLm1vdGVzID0gW107XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYm9hcmRyb29tX2JnJykuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm11Z1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwcm9wX211ZycpLnNldE9yaWdpbigwLjUpLnNldEFscGhhKDAuOSk7XG4gICAgdGhpcy5ub3RlYm9va1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwcm9wX25vdGVib29rJykuc2V0T3JpZ2luKDAuNSkuc2V0QWxwaGEoMC44OCkuc2V0QW5nbGUoLTcpO1xuICAgIHRoaXMudGFibGV0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Byb3BfdGFibGV0Jykuc2V0T3JpZ2luKDAuNSkuc2V0QWxwaGEoMC44OCkuc2V0QW5nbGUoNik7XG5cbiAgICB0aGlzLmF1cmFHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB3LFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogaCxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICB2eTogLTQgLSBNYXRoLnJhbmRvbSgpICogOCxcbiAgICAgICAgcmFkaXVzOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICBhbHBoYTogMC4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjI4LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh3LCBoKTtcblxuICAgIHRoaXMuYm91bmRPblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRPblJlc2l6ZSk7XG5cbiAgICB0aGlzLmJvdW5kT25JbnNpZ2h0ID0gKCkgPT4ge1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMuc2NhbGUud2lkdGggKiAwLjUsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC41LCAyMiwgMHhlYWI3NWUpO1xuICAgIH07XG4gICAgdGhpcy5ib3VuZE9uRGVhbFVwZGF0ZWQgPSAobSkgPT4ge1xuICAgICAgdGhpcy5hdXJhSW5ab3BhID0gbS5pblpvcGE7XG4gICAgICB0aGlzLnRhcmdldEF1cmFSYWRpdXMgPSA3MCArIE1hdGgubWluKDE4MCwgbS5waWVTY29yZSAqIDAuODUpO1xuICAgICAgaWYgKG0uaW5ab3BhKSB7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLnNjYWxlLndpZHRoICogMC41LCB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNSwgMTYsIDB4MzhkOWMwKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuYm91bmRPbkRlYWxXaW4gPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1cmFJblpvcGEgPSB0cnVlO1xuICAgICAgdGhpcy50YXJnZXRBdXJhUmFkaXVzID0gMjUwO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMuc2NhbGUud2lkdGggKiAwLjUsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40OCwgNDgsIDB4MzRkMzk5KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLnNjYWxlLndpZHRoICogMC41LCB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNDgsIDMwLCAweGZmZDk4YSk7XG4gICAgfTtcbiAgICB0aGlzLmJvdW5kT25UcnVzdERyb3BwZWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5zY2FsZS53aWR0aCAqIDAuNSwgdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjUsIDE0LCAweGY4NzE3MSk7XG4gICAgfTtcblxuICAgIHRoaXMuZW5naW5lLm9uKCdpbnNpZ2h0LXVubG9ja2VkJywgdGhpcy5ib3VuZE9uSW5zaWdodCk7XG4gICAgdGhpcy5lbmdpbmUub24oJ2RlYWwtdXBkYXRlZCcsIHRoaXMuYm91bmRPbkRlYWxVcGRhdGVkKTtcbiAgICB0aGlzLmVuZ2luZS5vbignZGVhbC13aW4nLCB0aGlzLmJvdW5kT25EZWFsV2luKTtcbiAgICB0aGlzLmVuZ2luZS5vbigndHJ1c3QtZHJvcHBlZCcsIHRoaXMuYm91bmRPblRydXN0RHJvcHBlZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kT25SZXNpemUpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kT25SZXNpemUpO1xuICAgICAgaWYgKHRoaXMuYm91bmRPbkluc2lnaHQpIHRoaXMuZW5naW5lLm9mZignaW5zaWdodC11bmxvY2tlZCcsIHRoaXMuYm91bmRPbkluc2lnaHQpO1xuICAgICAgaWYgKHRoaXMuYm91bmRPbkRlYWxVcGRhdGVkKSB0aGlzLmVuZ2luZS5vZmYoJ2RlYWwtdXBkYXRlZCcsIHRoaXMuYm91bmRPbkRlYWxVcGRhdGVkKTtcbiAgICAgIGlmICh0aGlzLmJvdW5kT25EZWFsV2luKSB0aGlzLmVuZ2luZS5vZmYoJ2RlYWwtd2luJywgdGhpcy5ib3VuZE9uRGVhbFdpbik7XG4gICAgICBpZiAodGhpcy5ib3VuZE9uVHJ1c3REcm9wcGVkKSB0aGlzLmVuZ2luZS5vZmYoJ3RydXN0LWRyb3BwZWQnLCB0aGlzLmJvdW5kT25UcnVzdERyb3BwZWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gd2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgKiAwLjU7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kIGltYWdlIGNsZWFubHlcbiAgICBjb25zdCB0ZXhXID0gMjA0ODtcbiAgICBjb25zdCB0ZXhIID0gMTAyNDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgod2lkdGggLyB0ZXhXLCBoZWlnaHQgLyB0ZXhIKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIHRhYmxldG9wIHByb3BzIGFyb3VuZCB0aGUgd29vZCBtYXJnaW5zXG4gICAgY29uc3QgcHJvcFNjYWxlID0gTWF0aC5tYXgoMC4yOCwgTWF0aC5taW4oMC41NCwgTWF0aC5taW4od2lkdGgsIGhlaWdodCkgLyAxNDUwKSk7XG4gICAgdGhpcy5tdWdTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuMDYsIGhlaWdodCAqIDAuODgpXG4gICAgICAuc2V0U2NhbGUocHJvcFNjYWxlKTtcbiAgICB0aGlzLm5vdGVib29rU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24od2lkdGggKiAwLjkzLCBoZWlnaHQgKiAwLjg4KVxuICAgICAgLnNldFNjYWxlKHByb3BTY2FsZSAqIDEuMTUpO1xuICAgIHRoaXMudGFibGV0U3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24od2lkdGggKiAwLjkzLCBoZWlnaHQgKiAwLjE0KVxuICAgICAgLnNldFNjYWxlKHByb3BTY2FsZSAqIDEuMDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZWVkID0gNTUgKyBNYXRoLnJhbmRvbSgpICogMTc1O1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjUyO1xuXG4gICAgLy8gU21vb3RobHkgYW5pbWF0ZSBaT1BBIGF1cmEgcmFkaXVzXG4gICAgdGhpcy5jdXJyZW50QXVyYVJhZGl1cyArPSAodGhpcy50YXJnZXRBdXJhUmFkaXVzIC0gdGhpcy5jdXJyZW50QXVyYVJhZGl1cykgKiBNYXRoLm1pbigxLCBkdCAqIDQpO1xuICAgIGNvbnN0IHB1bHNlID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4yKSAqIDg7XG4gICAgY29uc3QgciA9IHRoaXMuY3VycmVudEF1cmFSYWRpdXMgKyBwdWxzZTtcblxuICAgIHRoaXMuYXVyYUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgY29uc3QgcmluZ0NvbG9yID0gdGhpcy5hdXJhSW5ab3BhID8gMHgzOGQ5YzAgOiAweGVhYjc1ZTtcbiAgICBjb25zdCBvdXRlckFscGhhID0gdGhpcy5hdXJhSW5ab3BhID8gMC4xNiA6IDAuMDk7XG5cbiAgICB0aGlzLmF1cmFHcmFwaGljcy5maWxsU3R5bGUocmluZ0NvbG9yLCBvdXRlckFscGhhICogMC42NSk7XG4gICAgdGhpcy5hdXJhR3JhcGhpY3MuZmlsbENpcmNsZShjeCwgY3ksIHIgKiAxLjE1KTtcblxuICAgIHRoaXMuYXVyYUdyYXBoaWNzLmxpbmVTdHlsZSgyLCByaW5nQ29sb3IsIHRoaXMuYXVyYUluWm9wYSA/IDAuNDUgOiAwLjIyKTtcbiAgICB0aGlzLmF1cmFHcmFwaGljcy5zdHJva2VDaXJjbGUoY3gsIGN5LCByKTtcblxuICAgIHRoaXMuYXVyYUdyYXBoaWNzLmxpbmVTdHlsZSgxLjUsIDB4ZmZkOThhLCB0aGlzLmF1cmFJblpvcGEgPyAwLjM1IDogMC4xNSk7XG4gICAgdGhpcy5hdXJhR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuNzIpO1xuXG4gICAgLy8gRHJhdyBhbWJpZW50IHdhcm0gZHVzdCBtb3RlcyBhbmQgc3BhcmtsZSBidXJzdHNcbiAgICB0aGlzLmZ4R3JhcGhpY3MuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS55IDwgLTEwKSB7XG4gICAgICAgIG0ueSA9IGggKyAxMDtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKSAqIHc7XG4gICAgICB9XG4gICAgICBpZiAobS54IDwgLTEwKSBtLnggPSB3ICsgMTA7XG4gICAgICBpZiAobS54ID4gdyArIDEwKSBtLnggPSAtMTA7XG4gICAgICBjb25zdCBhID0gbS5hbHBoYSAqICgwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuOCArIG0ucGhhc2UpKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsU3R5bGUoMHhmZmRmOTksIGEpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxDaXJjbGUobS54LCBtLnksIG0ucmFkaXVzKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3BhcmtsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnggKj0gMC45NjtcbiAgICAgIHAudnkgKj0gMC45NjtcbiAgICAgIGNvbnN0IHQgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxTdHlsZShwLmNvbG9yLCB0ICogMC45KTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiB0KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHbG9zc2FyeUVudHJ5IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfRU5UUklFUzogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgdGVybTogJ0JBVE5BJyxcbiAgICBzaG9ydE5hbWU6ICdCZXN0IEFsdGVybmF0aXZlIHRvIGEgTmVnb3RpYXRlZCBBZ3JlZW1lbnQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdZb3VyIGJhY2t1cCBwbGFuIGlmIHlvdSB3YWxrIGF3YXkgd2l0aG91dCBhIGRlYWwuIEtub3dpbmcgeW91ciBCQVROQSBwcm90ZWN0cyB5b3UgZnJvbSBzYXlpbmcgXCJ5ZXNcIiB0byBhIGJhZCBhZ3JlZW1lbnQuJyxcbiAgICBleGFtcGxlOlxuICAgICAgJ0V4YW1wbGU6IEJvb3RzdHJhcHBpbmcgeW91ciBhcHAgd2l0aCBwZXJzb25hbCBzYXZpbmdzIGdpdmVzIHlvdSA2MCBwb2ludHMgb2Ygc2FmZXR5XHUyMDE0c28gYW55IGNvbnRyYWN0IHlvdSBzaWduIG11c3QgYmVhdCA2MCEnLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1pPUEEnLFxuICAgIHNob3J0TmFtZTogJ1pvbmUgb2YgUG9zc2libGUgQWdyZWVtZW50JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnVGhlIG92ZXJsYXAgd2hlcmUgYSBwcm9wb3NlZCBkZWFsIGlzIGJldHRlciB0aGFuIEJPVEggc2lkZXNcXCcgYmFja3VwIHBsYW5zIChCQVROQXMpLiBJbnNpZGUgdGhlIFpPUEEsIGV2ZXJ5b25lIHdpbnMgYnkgc2F5aW5nIHllcy4nLFxuICAgIGV4YW1wbGU6XG4gICAgICAnRXhhbXBsZTogV2hlbiB5b3VyIGRlYWwgZ2l2ZXMgeW91IDg1KyBwb2ludHMgYW5kIE1heWEgODUrIHBvaW50cywgYm90aCBvZiB5b3UgYmVhdCB5b3VyIDYwLXBvaW50IGJhY2t1cHMhJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdJbnRlcmVzdCB2cy4gUG9zaXRpb24nLFxuICAgIHNob3J0TmFtZTogJ1doeSB0aGV5IHdhbnQgaXQgdnMuIFdoYXQgdGhleSBhc2sgZm9yJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBcInBvc2l0aW9uXCIgaXMgYSBzaW5nbGUgZGVtYW5kIChsaWtlIFwiUGF5IG1lICQxMCwwMDBcIikuIEFuIFwiaW50ZXJlc3RcIiBpcyB0aGUgcmVhbCByZWFzb24gdW5kZXJuZWF0aCAobGlrZSBuZWVkaW5nIGFuIGVhcmx5IGRlbW8gZm9yIGludmVzdG9ycykuJyxcbiAgICBleGFtcGxlOlxuICAgICAgJ1RpcDogRmlnaHRpbmcgb3ZlciBwb3NpdGlvbnMgbGVhZHMgdG8gZGVhZGxvY2tzOyBzb2x2aW5nIHVuZGVybHlpbmcgaW50ZXJlc3RzIHVubG9ja3MgY3JlYXRpdmUgdHJhZGVzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRXhwYW5kaW5nIHRoZSBQaWUnLFxuICAgIHNob3J0TmFtZTogJ0NyZWF0aW5nIG1vcmUgdG90YWwgdmFsdWUgdG9nZXRoZXInLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdJbnN0ZWFkIG9mIGFyZ3Vpbmcgb3ZlciBob3cgdG8gc3BsaXQgb25lIGZpeGVkIHNsaWNlLCBib3RoIHNpZGVzIHRyYWRlIHRoaW5ncyB0aGF0IGNvc3Qgb25lIHBlcnNvbiBsaXR0bGUgYnV0IG1lYW4gYSBsb3QgdG8gdGhlIG90aGVyLicsXG4gICAgZXhhbXBsZTpcbiAgICAgICdFeGFtcGxlOiBEZWxpdmVyaW5nIGEgZmFzdCBkZW1vIGNvc3RzIHlvdSBhIGxpdHRsZSBleHRyYSBmb2N1cywgYnV0IG1lYW5zIGV2ZXJ5dGhpbmcgdG8gYSBzdGFydHVwIGZvdW5kZXJcdTIwMTR3aG8gaGFwcGlseSBwYXlzIGEgc3RlYWR5IHJldGFpbmVyIGluIHJldHVybiEnLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0RpYWdub3N0aWMgQ3VyaW9zaXR5IFF1ZXN0aW9uJyxcbiAgICBzaG9ydE5hbWU6ICdBc2tpbmcgXCJ3aHlcIiBhbmQgXCJ3aGF0IG1hdHRlcnMgbW9zdFwiJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnT3BlbiwgZnJpZW5kbHkgcXVlc3Rpb25zIHRoYXQgdW5jb3ZlciBoaWRkZW4gZ29hbHMsIHdvcnJpZXMsIGFuZCB0aW1lbGluZXMgd2hpbGUgYnVpbGRpbmcgaGlnaCB0cnVzdCBhdCB0aGUgdGFibGUuJyxcbiAgICBleGFtcGxlOlxuICAgICAgJ0V4YW1wbGU6IFwiV2hhdCBtaWxlc3RvbmUgbWF0dGVycyBtb3N0IHRvIHlvdXIgdGVhbSB0aGlzIG1vbnRoP1wiJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdWYWx1ZSBUcmFkZSAoTG9ncm9sbGluZyknLFxuICAgIHNob3J0TmFtZTogJ1RyYWRpbmcgaGlnaC12YWx1ZSwgbG93LWNvc3QgaXRlbXMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdQYWlyaW5nIGEgdGVybSB0aGF0IGhlbHBzIHlvdXIgY291bnRlcnBhcnQgYSBsb3Qgd2l0aCBhIHRlcm0gdGhhdCBoZWxwcyB5b3UgYSBsb3RcdTIwMTR0dXJuaW5nIGEgdHVnLW9mLXdhciBpbnRvIHRlYW13b3JrLicsXG4gICAgZXhhbXBsZTpcbiAgICAgICdFeGFtcGxlOiBUcmFkaW5nIGFuIGFjY2VsZXJhdGVkIGxhdW5jaCBkZW1vIGZvciBhIGxvbmctdGVybSBzdXBwb3J0IHJldGFpbmVyLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IEdMT1NTQVJZX0VOVFJJRVMgfSBmcm9tICcuLi9kYXRhL2dsb3NzYXJ5JztcbmltcG9ydCB7IFNDRU5BUklPUyB9IGZyb20gJy4uL2RhdGEvc2NlbmFyaW9zJztcbmltcG9ydCB7IE5lZ290aWF0aW9uRW5naW5lLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2VuZ2luZS9OZWdvdGlhdGlvbkVuZ2luZSc7XG5cbmV4cG9ydCBjbGFzcyBUYWJsZXRvcFVJIHtcbiAgcHJpdmF0ZSBlbmdpbmU6IE5lZ290aWF0aW9uRW5naW5lO1xuICBwcml2YXRlIGF1ZGlvOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgYWN0aXZlTW9iaWxlVGFiOiAncGxheWVyJyB8ICd0YWJsZScgfCAnY291bnRlcnBhcnQnID0gJ3BsYXllcic7XG4gIHByaXZhdGUgZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykhO1xuICBwcml2YXRlIHRpdGxlU2NlbmFyaW9QaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NlbmFyaW8tcGlja2VyJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0R2FtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgaHVkU2NlbmFyaW8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjZW5hcmlvJykhO1xuICBwcml2YXRlIGh1ZFJvdW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb3VuZCcpITtcbiAgcHJpdmF0ZSBodWRUcnVzdEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdHJ1c3QtYmFyJykhO1xuICBwcml2YXRlIGh1ZFRydXN0VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10cnVzdC12YWwnKSE7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0b3JpYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dG9yaWFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk1lbnUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1lbnUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1vYmlsZVRhYnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9iaWxlLXRhYnMnKSE7XG4gIHByaXZhdGUgYm9hcmRHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvYXJkLWdyaWQnKSE7XG4gIHByaXZhdGUgcGFuZWxQbGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtcGxheWVyJykhO1xuICBwcml2YXRlIHBhbmVsVGFibGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtdGFibGUnKSE7XG4gIHByaXZhdGUgcGFuZWxDb3VudGVycGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1jb3VudGVycGFydCcpITtcblxuICBwcml2YXRlIHBsYXllckJhdG5hU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxheWVyLWJhdG5hLXNjb3JlJykhO1xuICBwcml2YXRlIHBsYXllckJhdG5hRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF5ZXItYmF0bmEtZGVzYycpITtcbiAgcHJpdmF0ZSBxdWVzdGlvbnNMZWZ0TGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVlc3Rpb25zLWxlZnQtbGFiZWwnKSE7XG4gIHByaXZhdGUgcXVlc3Rpb25zTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdWVzdGlvbnMtbGlzdCcpITtcblxuICBwcml2YXRlIHpvcGFCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd6b3BhLWJhZGdlJykhO1xuICBwcml2YXRlIG1ldGVyUGxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldGVyLXBsYXllcicpITtcbiAgcHJpdmF0ZSBtZXRlclBsYXllclN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1wbGF5ZXItc3RhdHVzJykhO1xuICBwcml2YXRlIG1ldGVyUGxheWVyRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1wbGF5ZXItZmlsbCcpITtcbiAgcHJpdmF0ZSBtZXRlclBsYXllck1hcmtlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1wbGF5ZXItbWFya2VyJykhO1xuICBwcml2YXRlIG1ldGVyUGxheWVyVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldGVyLXBsYXllci12YWwnKSE7XG4gIHByaXZhdGUgbWV0ZXJQbGF5ZXJHb2FsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldGVyLXBsYXllci1nb2FsJykhO1xuXG4gIHByaXZhdGUgbWV0ZXJDcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1jcCcpITtcbiAgcHJpdmF0ZSBtZXRlckNwTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1jcC1uYW1lJykhO1xuICBwcml2YXRlIG1ldGVyQ3BTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0ZXItY3Atc3RhdHVzJykhO1xuICBwcml2YXRlIG1ldGVyQ3BGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldGVyLWNwLWZpbGwnKSE7XG4gIHByaXZhdGUgbWV0ZXJDcE1hcmtlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1jcC1tYXJrZXInKSE7XG4gIHByaXZhdGUgbWV0ZXJDcFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1jcC12YWwnKSE7XG4gIHByaXZhdGUgbWV0ZXJDcEdvYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0ZXItY3AtZ29hbCcpITtcblxuICBwcml2YXRlIHRlcm1zR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZXJtcy1ncmlkJykhO1xuICBwcml2YXRlIHpvcGFIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3pvcGEtaGludCcpITtcbiAgcHJpdmF0ZSBidG5Qcm9wb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wcm9wb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBwcmlvcml0aWVzQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJpb3JpdGllcy1jb3VudCcpITtcbiAgcHJpdmF0ZSBjcFBvcnRyYWl0UmluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcC1wb3J0cmFpdC1yaW5nJykhO1xuICBwcml2YXRlIGNwUG9ydHJhaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3AtcG9ydHJhaXQnKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGNwTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcC1uYW1lJykhO1xuICBwcml2YXRlIGNwUm9sZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcC1yb2xlJykhO1xuICBwcml2YXRlIGNwTW9vZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcC1tb29kJykhO1xuICBwcml2YXRlIGNwRGlhbG9ndWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3AtZGlhbG9ndWUnKSE7XG4gIHByaXZhdGUgcHJpb3JpdGllc0xpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJpb3JpdGllcy1saXN0JykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0RG90cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtZG90cycpITtcbiAgcHJpdmF0ZSB0dXRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1leWVicm93JykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuICBwcml2YXRlIGJ0blR1dFNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJykhO1xuICBwcml2YXRlIGNvbmNlcHRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZXllYnJvdycpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgYnRuQ29uY2VwdE9rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZXN1bHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVzdWx0RXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtZXllYnJvdycpITtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc3VtbWFyeScpITtcbiAgcHJpdmF0ZSByZXNQbGF5ZXJCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXBsYXllci1ib3gnKSE7XG4gIHByaXZhdGUgcmVzUGxheWVyVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1wbGF5ZXItdmFsJykhO1xuICBwcml2YXRlIHJlc1BsYXllck5vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXBsYXllci1ub3RlJykhO1xuICBwcml2YXRlIHJlc0NwQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1jcC1ib3gnKSE7XG4gIHByaXZhdGUgcmVzQ3BMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtY3AtbGFiZWwnKSE7XG4gIHByaXZhdGUgcmVzQ3BWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWNwLXZhbCcpITtcbiAgcHJpdmF0ZSByZXNDcE5vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWNwLW5vdGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0TGVzc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1sZXNzb24nKSE7XG4gIHByaXZhdGUgcmVzdWx0QWN0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtYWN0aW9ucycpITtcblxuICBjb25zdHJ1Y3RvcihlbmdpbmU6IE5lZ290aWF0aW9uRW5naW5lLCBhdWRpbzogR2FtZUF1ZGlvKSB7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIEdMT1NTQVJZX0VOVFJJRVMpIHtcbiAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZGl2LmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzdHJvbmc+JHtpdGVtLnRlcm19IFx1MjAxNCAke2l0ZW0uc2hvcnROYW1lfTwvc3Ryb25nPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZy1wbGFpblwiPiR7aXRlbS5wbGFpbkRlZmluaXRpb259PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnLWV4XCI+JHtpdGVtLmV4YW1wbGV9PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrQXVkaW8gPSAoKSA9PiB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICB0aGlzLmJ0blN0YXJ0R2FtZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVuZ2luZS5zdGFydFNjZW5hcmlvKHRoaXMuZW5naW5lLnNlbGVjdGVkU2NlbmFyaW9JZCwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrQXVkaW8oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gdHJ1ZTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0b3JpYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5lbmdpbmUub3BlblR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnJlbmRlck11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTWVudS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLmVuZ2luZS5yZXR1cm5Ub1RpdGxlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVuZ2luZS5jbG9zZVR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVuZ2luZS5uZXh0VHV0b3JpYWxTdGVwKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZW5naW5lLmRpc21pc3NQb3B1cCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Qcm9wb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrQXVkaW8oKTtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuZW5naW5lLnByb3Bvc2VEZWFsKCk7XG4gICAgICBpZiAocmVzdWx0KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChyZXN1bHQub3V0Y29tZSA9PT0gJ3dpbi13aW4nID8gJ2RlYWxfd2luJyA6ICdkZWFsX2ZhaWwnKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIE1vYmlsZSB0YWIgc3dpdGNoaW5nXG4gICAgdGhpcy5tb2JpbGVUYWJzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW9iLXRhYicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB0YWIgPSBidG4uZGF0YXNldC50YWIgYXMgJ3BsYXllcicgfCAndGFibGUnIHwgJ2NvdW50ZXJwYXJ0JztcbiAgICAgICAgaWYgKHRhYikge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZU1vYmlsZVRhYiA9IHRhYjtcbiAgICAgICAgICB0aGlzLnJlbmRlck1vYmlsZVRhYnMoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBFbmdpbmUgU0ZYIGhvb2tzXG4gICAgdGhpcy5lbmdpbmUub24oJ2luc2lnaHQtdW5sb2NrZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2luc2lnaHQnKTtcbiAgICB9KTtcbiAgICB0aGlzLmVuZ2luZS5vbigndHJ1c3QtY2hhbmdlZCcsIChlOiB7IGRlbHRhOiBudW1iZXIgfSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KGUuZGVsdGEgPj0gMCA/ICd0cnVzdF91cCcgOiAndHJ1c3RfZG93bicpO1xuICAgIH0pO1xuICAgIHRoaXMuZW5naW5lLm9uKCd0cnVzdC1kcm9wcGVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0cnVzdF9kb3duJyk7XG4gICAgfSk7XG4gICAgdGhpcy5lbmdpbmUub24oJ3N0YXRlLWNoYW5nZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTb3VuZCBPbic7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1vYmlsZVRhYnMoKTogdm9pZCB7XG4gICAgdGhpcy5tb2JpbGVUYWJzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW9iLXRhYicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0LnRhYiA9PT0gdGhpcy5hY3RpdmVNb2JpbGVUYWIpO1xuICAgIH0pO1xuICAgIHRoaXMucGFuZWxQbGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnbW9iLWFjdGl2ZScsIHRoaXMuYWN0aXZlTW9iaWxlVGFiID09PSAncGxheWVyJyk7XG4gICAgdGhpcy5wYW5lbFRhYmxlLmNsYXNzTGlzdC50b2dnbGUoJ21vYi1hY3RpdmUnLCB0aGlzLmFjdGl2ZU1vYmlsZVRhYiA9PT0gJ3RhYmxlJyk7XG4gICAgdGhpcy5wYW5lbENvdW50ZXJwYXJ0LmNsYXNzTGlzdC50b2dnbGUoJ21vYi1hY3RpdmUnLCB0aGlzLmFjdGl2ZU1vYmlsZVRhYiA9PT0gJ2NvdW50ZXJwYXJ0Jyk7XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUaXRsZSA9IHRoaXMuZW5naW5lLnNjcmVlbiA9PT0gJ3RpdGxlJztcblxuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuYm9hcmRHcmlkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMubW9iaWxlVGFicy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcblxuICAgIHRoaXMucmVuZGVyTXV0ZUJ1dHRvbigpO1xuXG4gICAgaWYgKGlzVGl0bGUpIHtcbiAgICAgIHRoaXMucmVuZGVyVGl0bGVTY2VuYXJpb3MoKTtcbiAgICAgIHRoaXMudHV0b3JpYWxNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMucmVuZGVyUGxheWVyUGFuZWwoKTtcbiAgICB0aGlzLnJlbmRlckNlbnRlclpvcGFUYWJsZSgpO1xuICAgIHRoaXMucmVuZGVyQ291bnRlcnBhcnRQYW5lbCgpO1xuICAgIHRoaXMucmVuZGVyTW9iaWxlVGFicygpO1xuICAgIHRoaXMucmVuZGVyTW9kYWxzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlU2NlbmFyaW9zKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTY2VuYXJpb1BpY2tlci5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHNjIG9mIFNDRU5BUklPUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLmVuZ2luZS5pc1NjZW5hcmlvVW5sb2NrZWQoc2MuaWQpO1xuICAgICAgY29uc3QgY29tcGxldGVkID0gdGhpcy5lbmdpbmUucHJvZ3Jlc3MuY29tcGxldGVkU2NlbmFyaW9JZHMuaW5jbHVkZXMoc2MuaWQpO1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLmVuZ2luZS5zZWxlY3RlZFNjZW5hcmlvSWQgPT09IHNjLmlkO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHNjZW5hcmlvLXBpbGwke3NlbGVjdGVkID8gJyBzZWxlY3RlZCcgOiAnJ30ke2NvbXBsZXRlZCA/ICcgY29tcGxldGVkJyA6ICcnfWA7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhdW5sb2NrZWQ7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBjb21wbGV0ZWRcbiAgICAgICAgPyBgXHUyNzEzICR7c2Muc2hvcnRUaXRsZX1gXG4gICAgICAgIDogdW5sb2NrZWRcbiAgICAgICAgICA/IHNjLnNob3J0VGl0bGVcbiAgICAgICAgICA6IGBcdUQ4M0RcdUREMTIgJHtzYy5zaG9ydFRpdGxlfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmVuZ2luZS5zZWxlY3RUaXRsZVNjZW5hcmlvKHNjLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy50aXRsZVNjZW5hcmlvUGlja2VyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIdWQoKTogdm9pZCB7XG4gICAgY29uc3Qgc2MgPSB0aGlzLmVuZ2luZS5zY2VuYXJpbztcbiAgICB0aGlzLmh1ZFNjZW5hcmlvLnRleHRDb250ZW50ID0gc2MudGl0bGU7XG4gICAgY29uc3QgZGlzcGxheVR1cm4gPSBNYXRoLm1pbih0aGlzLmVuZ2luZS50dXJuLCBzYy5tYXhUdXJucyk7XG4gICAgdGhpcy5odWRSb3VuZC50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLmVuZ2luZS50dXJuID4gc2MubWF4VHVybnNcbiAgICAgICAgPyAnRmluYWwgRGVhbCBQaGFzZSdcbiAgICAgICAgOiBgVHVybiAke2Rpc3BsYXlUdXJufSAvICR7c2MubWF4VHVybnN9YDtcblxuICAgIGNvbnN0IHRydXN0ID0gdGhpcy5lbmdpbmUudHJ1c3Q7XG4gICAgdGhpcy5odWRUcnVzdEJhci5zdHlsZS53aWR0aCA9IGAke3RydXN0fSVgO1xuICAgIGlmICh0cnVzdCA+PSA3MCkge1xuICAgICAgdGhpcy5odWRUcnVzdEJhci5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgIzM4ZDljMCwgIzM0ZDM5OSknO1xuICAgICAgdGhpcy5odWRUcnVzdFZhbC5zdHlsZS5jb2xvciA9ICcjNmVlN2I3JztcbiAgICB9IGVsc2UgaWYgKHRydXN0ID49IDQwKSB7XG4gICAgICB0aGlzLmh1ZFRydXN0QmFyLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZWFiNzVlLCAjMzhkOWMwKSc7XG4gICAgICB0aGlzLmh1ZFRydXN0VmFsLnN0eWxlLmNvbG9yID0gJyNmZmQ5OGEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFRydXN0QmFyLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZjg3MTcxLCAjZjU5ZTBiKSc7XG4gICAgICB0aGlzLmh1ZFRydXN0VmFsLnN0eWxlLmNvbG9yID0gJyNmY2E1YTUnO1xuICAgIH1cbiAgICB0aGlzLmh1ZFRydXN0VmFsLnRleHRDb250ZW50ID0gYCR7dHJ1c3R9JWA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBsYXllclBhbmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjID0gdGhpcy5lbmdpbmUuc2NlbmFyaW87XG4gICAgdGhpcy5wbGF5ZXJCYXRuYVNjb3JlLnRleHRDb250ZW50ID0gYEJlYXQgJHtzYy5wbGF5ZXJCYXRuYVNjb3JlfSBwdHNgO1xuICAgIHRoaXMucGxheWVyQmF0bmFEZXNjLnRleHRDb250ZW50ID0gc2MucGxheWVyQmF0bmFUaXRsZTtcblxuICAgIGNvbnN0IHJlbWFpbmluZ1R1cm5zID0gTWF0aC5tYXgoMCwgc2MubWF4VHVybnMgLSB0aGlzLmVuZ2luZS50dXJuICsgMSk7XG4gICAgdGhpcy5xdWVzdGlvbnNMZWZ0TGFiZWwudGV4dENvbnRlbnQgPVxuICAgICAgcmVtYWluaW5nVHVybnMgPiAwID8gYCR7cmVtYWluaW5nVHVybnN9IHR1cm5zIGxlZnRgIDogJ1JlYWR5IHRvIGNsb3NlJztcblxuICAgIHRoaXMucXVlc3Rpb25zTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHEgb2Ygc2MucXVlc3Rpb25zKSB7XG4gICAgICBjb25zdCBhc2tlZCA9IHRoaXMuZW5naW5lLmFza2VkUXVlc3Rpb25JZHMuaGFzKHEuaWQpO1xuICAgICAgY29uc3Qgb3V0T2ZUdXJucyA9IHRoaXMuZW5naW5lLnR1cm4gPiBzYy5tYXhUdXJucztcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBxdWVzdGlvbi1jYXJkJHtxLmtpbmQgPT09ICdoYWdnbGUnID8gJyBoYWdnbGUnIDogJyd9JHthc2tlZCA/ICcgYXNrZWQnIDogJyd9YDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGFza2VkIHx8IG91dE9mVHVybnM7XG5cbiAgICAgIGNvbnN0IHN0YXR1c1RleHQgPSBhc2tlZFxuICAgICAgICA/ICdBc2tlZCBcdTI3MTMnXG4gICAgICAgIDogcS5raW5kID09PSAnaGFnZ2xlJ1xuICAgICAgICAgID8gJ1RydXN0IFJpc2snXG4gICAgICAgICAgOiAnK1RydXN0ICYgQ2x1ZSc7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJxLW1ldGFcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInEtYmFkZ2VcIj4ke3EubGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIHN0eWxlPVwiY29sb3I6IHZhcigtLXRleHQtbXV0ZWQpO1wiPiR7c3RhdHVzVGV4dH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicS10ZXh0XCI+JHtxLnRleHR9PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjYXJkX2ZsaXAnKTtcbiAgICAgICAgdGhpcy5lbmdpbmUuYXNrUXVlc3Rpb24ocS5pZCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5xdWVzdGlvbnNMaXN0LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDZW50ZXJab3BhVGFibGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2MgPSB0aGlzLmVuZ2luZS5zY2VuYXJpbztcbiAgICBjb25zdCBtID0gdGhpcy5lbmdpbmUuZ2V0TGl2ZURlYWxNZXRyaWNzKCk7XG4gICAgY29uc3QgbWF4U2NhbGUgPSAxMTU7XG5cbiAgICAvLyBQbGF5ZXIgbWV0ZXJcbiAgICBjb25zdCBwUGN0ID0gTWF0aC5taW4oMTAwLCAobS5wbGF5ZXJWYWx1ZSAvIG1heFNjYWxlKSAqIDEwMCk7XG4gICAgY29uc3QgcE1hcmtlclBjdCA9IE1hdGgubWluKDk2LCAoc2MucGxheWVyQmF0bmFTY29yZSAvIG1heFNjYWxlKSAqIDEwMCk7XG4gICAgdGhpcy5tZXRlclBsYXllci5jbGFzc0xpc3QudG9nZ2xlKCdiZWF0aW5nJywgbS5iZWF0c1BsYXllcik7XG4gICAgdGhpcy5tZXRlclBsYXllclN0YXR1cy5jbGFzc05hbWUgPSBgbWV0ZXItc3RhdHVzICR7bS5iZWF0c1BsYXllciA/ICd5ZXMnIDogJ25vJ31gO1xuICAgIHRoaXMubWV0ZXJQbGF5ZXJTdGF0dXMudGV4dENvbnRlbnQgPSBtLmJlYXRzUGxheWVyID8gJ0JlYXRzIEJBVE5BIFx1MjcxMycgOiAnQmVsb3cgQkFUTkEnO1xuICAgIHRoaXMubWV0ZXJQbGF5ZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cFBjdH0lYDtcbiAgICB0aGlzLm1ldGVyUGxheWVyRmlsbC5jbGFzc0xpc3QudG9nZ2xlKCd3aW4nLCBtLmJlYXRzUGxheWVyKTtcbiAgICB0aGlzLm1ldGVyUGxheWVyTWFya2VyLnN0eWxlLmxlZnQgPSBgJHtwTWFya2VyUGN0fSVgO1xuICAgIHRoaXMubWV0ZXJQbGF5ZXJWYWwudGV4dENvbnRlbnQgPSBgJHttLnBsYXllclZhbHVlfSBwdHNgO1xuICAgIHRoaXMubWV0ZXJQbGF5ZXJHb2FsLnRleHRDb250ZW50ID0gYEJBVE5BOiAke3NjLnBsYXllckJhdG5hU2NvcmV9YDtcblxuICAgIC8vIENvdW50ZXJwYXJ0IG1ldGVyXG4gICAgY29uc3QgY3BGaXJzdE5hbWUgPSBzYy5jb3VudGVycGFydE5hbWUuc3BsaXQoJyAnKVswXTtcbiAgICBjb25zdCBjUGN0ID0gTWF0aC5taW4oMTAwLCAobS5jb3VudGVycGFydFZhbHVlIC8gbWF4U2NhbGUpICogMTAwKTtcbiAgICBjb25zdCBjTWFya2VyUGN0ID0gTWF0aC5taW4oOTYsIChzYy5jb3VudGVycGFydEJhdG5hU2NvcmUgLyBtYXhTY2FsZSkgKiAxMDApO1xuICAgIHRoaXMubWV0ZXJDcE5hbWUudGV4dENvbnRlbnQgPSBgJHtjcEZpcnN0TmFtZX0ncyBWYWx1ZWA7XG4gICAgdGhpcy5tZXRlckNwLmNsYXNzTGlzdC50b2dnbGUoJ2JlYXRpbmcnLCBtLmJlYXRzQ291bnRlcnBhcnQpO1xuICAgIHRoaXMubWV0ZXJDcFN0YXR1cy5jbGFzc05hbWUgPSBgbWV0ZXItc3RhdHVzICR7bS5iZWF0c0NvdW50ZXJwYXJ0ID8gJ3llcycgOiAnbm8nfWA7XG4gICAgdGhpcy5tZXRlckNwU3RhdHVzLnRleHRDb250ZW50ID0gbS5iZWF0c0NvdW50ZXJwYXJ0ID8gJ0JlYXRzIEJBVE5BIFx1MjcxMycgOiAnQmVsb3cgQkFUTkEnO1xuICAgIHRoaXMubWV0ZXJDcEZpbGwuc3R5bGUud2lkdGggPSBgJHtjUGN0fSVgO1xuICAgIHRoaXMubWV0ZXJDcEZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnd2luJywgbS5iZWF0c0NvdW50ZXJwYXJ0KTtcbiAgICB0aGlzLm1ldGVyQ3BNYXJrZXIuc3R5bGUubGVmdCA9IGAke2NNYXJrZXJQY3R9JWA7XG4gICAgdGhpcy5tZXRlckNwVmFsLnRleHRDb250ZW50ID0gYCR7bS5jb3VudGVycGFydFZhbHVlfSBwdHNgO1xuICAgIHRoaXMubWV0ZXJDcEdvYWwudGV4dENvbnRlbnQgPSBgRmFsbGJhY2s6ICR7c2MuY291bnRlcnBhcnRCYXRuYVNjb3JlfWA7XG5cbiAgICAvLyBaT1BBIGJhZGdlIGFuZCBoaW50XG4gICAgaWYgKG0uaW5ab3BhKSB7XG4gICAgICB0aGlzLnpvcGFCYWRnZS50ZXh0Q29udGVudCA9IGBJTiBaT1BBISBQaWU6ICR7bS5waWVTY29yZX1gO1xuICAgICAgdGhpcy56b3BhQmFkZ2Uuc3R5bGUuY29sb3IgPSAnIzZlZTdiNyc7XG4gICAgICB0aGlzLnpvcGFIaW50LmNsYXNzTmFtZSA9ICd6b3BhLWhpbnQgcmVhZHknO1xuICAgICAgdGhpcy56b3BhSGludC50ZXh0Q29udGVudCA9XG4gICAgICAgICdXaW4tV2luIFpvbmUgcmVhY2hlZCEgQm90aCBzaWRlcyBiZWF0IHRoZWlyIEJBVE5Bcy4gUHJvcG9zZSBEZWFsIG5vdyBvciBleHBhbmQgdGhlIHBpZSBmdXJ0aGVyISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuem9wYUJhZGdlLnRleHRDb250ZW50ID0gYFBpZTogJHttLnBpZVNjb3JlfSBwdHNgO1xuICAgICAgdGhpcy56b3BhQmFkZ2Uuc3R5bGUuY29sb3IgPSAndmFyKC0tZ29sZC1icmlnaHQpJztcbiAgICAgIHRoaXMuem9wYUhpbnQuY2xhc3NOYW1lID0gJ3pvcGEtaGludCc7XG4gICAgICB0aGlzLnpvcGFIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5lbmdpbmUudW5sb2NrZWRUZXJtSWRzLnNpemUgPD0gMVxuICAgICAgICAgID8gJ0FzayBDdXJpb3NpdHkgUXVlc3Rpb25zIG9uIHRoZSBsZWZ0IHRvIHVubG9jayBWYWx1ZSBUcmFkZSB0ZXJtcyEnXG4gICAgICAgICAgOiAnVG9nZ2xlIHVubG9ja2VkIHRlcm1zIGFib3ZlIHVudGlsIEJPVEggYmFycyBwYXNzIHRoZWlyIGdvbGRlbiBCQVROQSBsaW5lcy4nO1xuICAgIH1cblxuICAgIC8vIERlYWwgVGVybSBDYXJkc1xuICAgIHRoaXMudGVybXNHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdGVybSBvZiBzYy50ZXJtcykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLmVuZ2luZS51bmxvY2tlZFRlcm1JZHMuaGFzKHRlcm0uaWQpO1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLmVuZ2luZS5zZWxlY3RlZFRlcm1JZHMuaGFzKHRlcm0uaWQpO1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHRlcm0tY2FyZCR7c2VsZWN0ZWQgPyAnIHNlbGVjdGVkJyA6ICcnfSR7dW5sb2NrZWQgPyAnJyA6ICcgbG9ja2VkJ31gO1xuICAgICAgY2FyZC5kaXNhYmxlZCA9ICF1bmxvY2tlZDtcblxuICAgICAgaWYgKCF1bmxvY2tlZCkge1xuICAgICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVybS1oZWFkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRlcm0tbmFtZVwiPkxvY2tlZCBUZXJtPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0ZXJtLWNoZWNrXCI+TG9ja2VkPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0ZXJtLWRlc2NcIj4ke3Rlcm0udW5sb2NrZWRCeUhpbnQgPz8gJ0FzayBhIGN1cmlvc2l0eSBxdWVzdGlvbiB0byB1bmxvY2suJ308L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHBTaWduID0gdGVybS5wbGF5ZXJWYWx1ZSA+PSAwID8gYCske3Rlcm0ucGxheWVyVmFsdWV9YCA6IGAke3Rlcm0ucGxheWVyVmFsdWV9YDtcbiAgICAgICAgY29uc3QgY1NpZ24gPVxuICAgICAgICAgIHRlcm0uY291bnRlcnBhcnRWYWx1ZSA+PSAwID8gYCske3Rlcm0uY291bnRlcnBhcnRWYWx1ZX1gIDogYCR7dGVybS5jb3VudGVycGFydFZhbHVlfWA7XG4gICAgICAgIGNvbnN0IHBDbHMgPSB0ZXJtLnBsYXllclZhbHVlID4gMCA/ICdwb3MnIDogdGVybS5wbGF5ZXJWYWx1ZSA8IDAgPyAnbmVnJyA6ICduZXUnO1xuICAgICAgICBjb25zdCBjQ2xzID1cbiAgICAgICAgICB0ZXJtLmNvdW50ZXJwYXJ0VmFsdWUgPiAwID8gJ3BvcycgOiB0ZXJtLmNvdW50ZXJwYXJ0VmFsdWUgPCAwID8gJ25lZycgOiAnbmV1JztcblxuICAgICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVybS1oZWFkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRlcm0tbmFtZVwiPiR7dGVybS5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGVybS1jaGVja1wiPiR7c2VsZWN0ZWQgPyAnSW4gRGVhbCBcdTI3MTMnIDogJ0FkZCArJ308L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRlcm0tZGVzY1wiPiR7dGVybS5kZXNjcmlwdGlvbn08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVybS1pbXBhY3RcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaW1wYWN0LXBpbGwgJHtwQ2xzfVwiPllvdSAke3BTaWdufTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaW1wYWN0LXBpbGwgJHtjQ2xzfVwiPiR7Y3BGaXJzdE5hbWV9ICR7Y1NpZ259PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuXG4gICAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2FyZF9mbGlwJyk7XG4gICAgICAgICAgdGhpcy5lbmdpbmUudG9nZ2xlVGVybSh0ZXJtLmlkKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMudGVybXNHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMuYnRuUHJvcG9zZS5kaXNhYmxlZCA9IHRoaXMuZW5naW5lLnNlbGVjdGVkVGVybUlkcy5zaXplID09PSAwO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb3VudGVycGFydFBhbmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjID0gdGhpcy5lbmdpbmUuc2NlbmFyaW87XG4gICAgdGhpcy5jcE5hbWUudGV4dENvbnRlbnQgPSBzYy5jb3VudGVycGFydE5hbWU7XG4gICAgdGhpcy5jcFJvbGUudGV4dENvbnRlbnQgPSBzYy5jb3VudGVycGFydFJvbGU7XG4gICAgaWYgKHRoaXMuY3BQb3J0cmFpdC5nZXRBdHRyaWJ1dGUoJ3NyYycpICE9PSBzYy5jb3VudGVycGFydFBvcnRyYWl0KSB7XG4gICAgICB0aGlzLmNwUG9ydHJhaXQuc2V0QXR0cmlidXRlKCdzcmMnLCBzYy5jb3VudGVycGFydFBvcnRyYWl0KTtcbiAgICB9XG5cbiAgICBjb25zdCB0cnVzdCA9IHRoaXMuZW5naW5lLnRydXN0O1xuICAgIHRoaXMuY3BQb3J0cmFpdFJpbmcuY2xhc3NMaXN0LnRvZ2dsZSgnbG93LXRydXN0JywgdHJ1c3QgPCA0MCk7XG4gICAgaWYgKHRydXN0ID49IDc1KSB7XG4gICAgICB0aGlzLmNwTW9vZC50ZXh0Q29udGVudCA9ICdIaWdoIFRydXN0ICYgQ29sbGFib3JhdGl2ZSc7XG4gICAgfSBlbHNlIGlmICh0cnVzdCA+PSA1MCkge1xuICAgICAgdGhpcy5jcE1vb2QudGV4dENvbnRlbnQgPSAnV2FybSAmIExpc3RlbmluZyc7XG4gICAgfSBlbHNlIGlmICh0cnVzdCA+PSAzNSkge1xuICAgICAgdGhpcy5jcE1vb2QudGV4dENvbnRlbnQgPSAnR3VhcmRlZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY3BNb29kLnRleHRDb250ZW50ID0gJ0RlZmVuc2l2ZSAoTG93IFRydXN0KSc7XG4gICAgfVxuXG4gICAgdGhpcy5jcERpYWxvZ3VlLnRleHRDb250ZW50ID0gdGhpcy5lbmdpbmUuZGlhbG9ndWU7XG4gICAgdGhpcy5wcmlvcml0aWVzQ291bnQudGV4dENvbnRlbnQgPSBgJHt0aGlzLmVuZ2luZS5yZXZlYWxlZFByaW9yaXR5SWRzLnNpemV9IC8gJHtzYy5wcmlvcml0aWVzLmxlbmd0aH0gVW5jb3ZlcmVkYDtcblxuICAgIHRoaXMucHJpb3JpdGllc0xpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBwIG9mIHNjLnByaW9yaXRpZXMpIHtcbiAgICAgIGNvbnN0IHJldmVhbGVkID0gdGhpcy5lbmdpbmUucmV2ZWFsZWRQcmlvcml0eUlkcy5oYXMocC5pZCk7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSBgcHJpb3JpdHktY2FyZCR7cmV2ZWFsZWQgPyAnIHJldmVhbGVkJyA6ICcnfWA7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gcmV2ZWFsZWRcbiAgICAgICAgPyBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInByaW9yaXR5LXRpdGxlXCI+XHUyNzI2ICR7cC50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicHJpb3JpdHktYm9keVwiPiR7cC5kZXNjcmlwdGlvbn08L2Rpdj5cbiAgICAgICAgYFxuICAgICAgICA6IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicHJpb3JpdHktdGl0bGVcIj4/IEhpZGRlbiBQcmlvcml0eTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcmlvcml0eS1ib2R5XCIgc3R5bGU9XCJjb2xvcjogdmFyKC0tdGV4dC1tdXRlZCk7XCI+JHtwLmhpbnR9PC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB0aGlzLnByaW9yaXRpZXNMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNb2RhbHMoKTogdm9pZCB7XG4gICAgLy8gMS4gR2xvc3NhcnkgTW9kYWxcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXRoaXMuZ2xvc3NhcnlPcGVuKTtcblxuICAgIC8vIDIuIFR1dG9yaWFsIE1vZGFsXG4gICAgY29uc3Qgc2hvd1R1dCA9IHRoaXMuZW5naW5lLnR1dG9yaWFsQWN0aXZlICYmICF0aGlzLmdsb3NzYXJ5T3BlbjtcbiAgICB0aGlzLnR1dG9yaWFsTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dUdXQpO1xuICAgIGlmIChzaG93VHV0KSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy5lbmdpbmUudHV0b3JpYWxTdGVwSW5kZXhdO1xuICAgICAgdGhpcy50dXRFeWVicm93LnRleHRDb250ZW50ID0gc3RlcC5leWVicm93O1xuICAgICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLmVuZ2luZS50dXRvcmlhbFN0ZXBJbmRleCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/IFwiTGV0J3MgTmVnb3RpYXRlIVwiIDogJ05leHQnO1xuXG4gICAgICB0aGlzLnR1dERvdHMuaW5uZXJIVE1MID0gJyc7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGRvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBkb3QuY2xhc3NOYW1lID0gYHR1dC1kb3Qke2kgPT09IHRoaXMuZW5naW5lLnR1dG9yaWFsU3RlcEluZGV4ID8gJyBhY3RpdmUnIDogaSA8IHRoaXMuZW5naW5lLnR1dG9yaWFsU3RlcEluZGV4ID8gJyBkb25lJyA6ICcnfWA7XG4gICAgICAgIHRoaXMudHV0RG90cy5hcHBlbmRDaGlsZChkb3QpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIENvbnRleHR1YWwgQ29uY2VwdCBQb3B1cFxuICAgIGNvbnN0IHNob3dQb3B1cCA9IEJvb2xlYW4odGhpcy5lbmdpbmUuYWN0aXZlUG9wdXApICYmICFzaG93VHV0ICYmICF0aGlzLmdsb3NzYXJ5T3BlbiAmJiAhdGhpcy5lbmdpbmUubGFzdEV2YWx1YXRpb247XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dQb3B1cCk7XG4gICAgaWYgKHNob3dQb3B1cCAmJiB0aGlzLmVuZ2luZS5hY3RpdmVQb3B1cCkge1xuICAgICAgdGhpcy5jb25jZXB0RXllYnJvdy50ZXh0Q29udGVudCA9IHRoaXMuZW5naW5lLmFjdGl2ZVBvcHVwLmV5ZWJyb3c7XG4gICAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IHRoaXMuZW5naW5lLmFjdGl2ZVBvcHVwLnRpdGxlO1xuICAgICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IHRoaXMuZW5naW5lLmFjdGl2ZVBvcHVwLmJvZHk7XG4gICAgfVxuXG4gICAgLy8gNC4gRGVhbCBFdmFsdWF0aW9uIFJlc3VsdCBNb2RhbFxuICAgIGNvbnN0IGV2ID0gdGhpcy5lbmdpbmUubGFzdEV2YWx1YXRpb247XG4gICAgY29uc3Qgc2hvd1Jlc3VsdCA9IEJvb2xlYW4oZXYpICYmICF0aGlzLmdsb3NzYXJ5T3BlbjtcbiAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93UmVzdWx0KTtcbiAgICBpZiAoc2hvd1Jlc3VsdCAmJiBldikge1xuICAgICAgY29uc3QgY3BGaXJzdE5hbWUgPSB0aGlzLmVuZ2luZS5zY2VuYXJpby5jb3VudGVycGFydE5hbWUuc3BsaXQoJyAnKVswXTtcbiAgICAgIHRoaXMucmVzdWx0RXllYnJvdy50ZXh0Q29udGVudCA9XG4gICAgICAgIGV2Lm91dGNvbWUgPT09ICd3aW4td2luJyA/ICdaT1BBIEFjaGlldmVkIFx1MjAxNCBFeHBhbmRpbmcgdGhlIFBpZSEnIDogJ0RlYWwgRmVlZGJhY2snO1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IGV2LmhlYWRsaW5lO1xuICAgICAgdGhpcy5yZXN1bHRTdW1tYXJ5LnRleHRDb250ZW50ID0gZXYuc3VtbWFyeTtcblxuICAgICAgdGhpcy5yZXNQbGF5ZXJCb3guY2xhc3NOYW1lID0gYHJlc3VsdC1zdGF0ICR7ZXYuYmVhdHNQbGF5ZXJCYXRuYSA/ICdwYXNzJyA6ICdmYWlsJ31gO1xuICAgICAgdGhpcy5yZXNQbGF5ZXJWYWwudGV4dENvbnRlbnQgPSBgJHtldi5wbGF5ZXJWYWx1ZX0gdnMgJHtldi5wbGF5ZXJCYXRuYX1gO1xuICAgICAgdGhpcy5yZXNQbGF5ZXJOb3RlLnRleHRDb250ZW50ID0gZXYuYmVhdHNQbGF5ZXJCYXRuYVxuICAgICAgICA/ICdCZWF0cyB5b3VyIEJBVE5BIFx1MjcxMydcbiAgICAgICAgOiAnQmVsb3cgeW91ciBCQVROQSc7XG5cbiAgICAgIHRoaXMucmVzQ3BCb3guY2xhc3NOYW1lID0gYHJlc3VsdC1zdGF0ICR7ZXYuYmVhdHNDb3VudGVycGFydEJhdG5hID8gJ3Bhc3MnIDogJ2ZhaWwnfWA7XG4gICAgICB0aGlzLnJlc0NwTGFiZWwudGV4dENvbnRlbnQgPSBgJHtjcEZpcnN0TmFtZX0ncyBEZWFsIHZzLiBCQVROQWA7XG4gICAgICB0aGlzLnJlc0NwVmFsLnRleHRDb250ZW50ID0gYCR7ZXYuY291bnRlcnBhcnRWYWx1ZX0gdnMgJHtldi5jb3VudGVycGFydEJhdG5hfWA7XG4gICAgICB0aGlzLnJlc0NwTm90ZS50ZXh0Q29udGVudCA9IGV2LmJlYXRzQ291bnRlcnBhcnRCYXRuYVxuICAgICAgICA/IGBCZWF0cyAke2NwRmlyc3ROYW1lfSdzIEJBVE5BIFx1MjcxM2BcbiAgICAgICAgOiBgQmVsb3cgJHtjcEZpcnN0TmFtZX0ncyBCQVROQWA7XG5cbiAgICAgIHRoaXMucmVzdWx0TGVzc29uLnRleHRDb250ZW50ID0gZXYubGVzc29uO1xuXG4gICAgICB0aGlzLnJlc3VsdEFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgICBpZiAoZXYub3V0Y29tZSA9PT0gJ3dpbi13aW4nKSB7XG4gICAgICAgIGNvbnN0IGJ0blJlcGxheSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG5SZXBsYXkudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG5SZXBsYXkuY2xhc3NOYW1lID0gJ2J0bi1naG9zdCc7XG4gICAgICAgIGJ0blJlcGxheS50ZXh0Q29udGVudCA9ICdQbGF5IEFnYWluJztcbiAgICAgICAgYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5zdGFydFNjZW5hcmlvKHRoaXMuZW5naW5lLnNjZW5hcmlvLmlkLCBmYWxzZSk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnJlc3VsdEFjdGlvbnMuYXBwZW5kQ2hpbGQoYnRuUmVwbGF5KTtcblxuICAgICAgICBjb25zdCBuZXh0U2MgPSB0aGlzLmVuZ2luZS5nZXROZXh0U2NlbmFyaW8oKTtcbiAgICAgICAgaWYgKG5leHRTYykge1xuICAgICAgICAgIGNvbnN0IGJ0bk5leHQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgICBidG5OZXh0LnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgICBidG5OZXh0LmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgICAgICAgYnRuTmV4dC50ZXh0Q29udGVudCA9IGBOZXh0OiAke25leHRTYy5zaG9ydFRpdGxlfWA7XG4gICAgICAgICAgYnRuTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICAgIHRoaXMuZW5naW5lLnN0YXJ0U2NlbmFyaW8obmV4dFNjLmlkLCBmYWxzZSk7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5yZXN1bHRBY3Rpb25zLmFwcGVuZENoaWxkKGJ0bk5leHQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGJ0bk1lbnUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgICBidG5NZW51LnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgICBidG5NZW51LmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgICAgICAgYnRuTWVudS50ZXh0Q29udGVudCA9ICdBbGwgU2NlbmFyaW9zIENvbXBsZXRlISc7XG4gICAgICAgICAgYnRuTWVudS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICAgIHRoaXMuZW5naW5lLnJldHVyblRvVGl0bGUoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLnJlc3VsdEFjdGlvbnMuYXBwZW5kQ2hpbGQoYnRuTWVudSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGJ0bkFkanVzdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG5BZGp1c3QudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG5BZGp1c3QuY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICAgICAgYnRuQWRqdXN0LnRleHRDb250ZW50ID0gJ0FkanVzdCBEZWFsICYgS2VlcCBUYWxraW5nJztcbiAgICAgICAgYnRuQWRqdXN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5kaXNtaXNzUmVzdWx0VG9Db250aW51ZSgpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5yZXN1bHRBY3Rpb25zLmFwcGVuZENoaWxkKGJ0bkFkanVzdCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2Ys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
