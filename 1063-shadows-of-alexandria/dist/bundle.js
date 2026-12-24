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

  // ../tmp/pf-build-phaser-shim-0jPeTg/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-0jPeTg/phaser-global-shim.cjs"(exports, module) {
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
  var import_phaser6 = __toESM(require_phaser_global_shim());

  // src/content.ts
  var CHAPTER_META = {
    chapter1: {
      number: 1,
      title: "Chapter 1: Eratosthenes' Shadow",
      subtitle: "Compare noon shadows in Syene and Alexandria to measure Earth's circumference.",
      badgeId: "earth_measurer",
      sceneKey: "Chapter1Scene"
    },
    chapter2: {
      number: 2,
      title: "Chapter 2: Archimedes' Buoyancy Bath",
      subtitle: "Submerge a royal crown and pure gold bar to compare water displacement and density.",
      badgeId: "crown_detective",
      sceneKey: "Chapter2Scene"
    },
    chapter3: {
      number: 3,
      title: "Chapter 3: The Great Library Catalog",
      subtitle: "Sort incoming papyrus scrolls into the Great Library wings using scientific clues.",
      badgeId: "master_librarian",
      sceneKey: "Chapter3Scene"
    }
  };
  var BADGES = [
    {
      id: "earth_measurer",
      name: "Earth Measurer",
      icon: "\u2600",
      chapter: "chapter1",
      description: "Calculated Earth's circumference within 2% using noon shadows and geometry."
    },
    {
      id: "crown_detective",
      name: "Crown Detective",
      icon: "\u265B",
      chapter: "chapter2",
      description: "Used water displacement and density to uncover silver inside a golden crown."
    },
    {
      id: "master_librarian",
      name: "Master Librarian",
      icon: "\u{1F4DC}",
      chapter: "chapter3",
      description: "Classified ancient scientific scrolls into the Great Library of Alexandria."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      tag: "Welcome, Natural Philosopher",
      title: "Measure the World with Curiosity",
      body: "Over 2,200 years ago, scholars in ancient Egypt and Greece proved you do not need satellites or computers to understand the universe\u2014just careful observation, sticks, shadows, and water!",
      tip: "Your goal is to complete 3 hands-on experiments and earn all 3 Scholar Badges."
    },
    {
      tag: "How to Interact",
      title: "Drag, Tap & Measure",
      body: "Each lab gives you real classical instruments. Drag glowing golden handles to measure shadow angles, dip crowns and gold ingots into water vessels, and sort papyrus scrolls onto library shelves.",
      tip: "Prefer buttons or a phone screen? Every experiment also works smoothly with single taps or arrow keys!"
    },
    {
      tag: "Learn as You Explore",
      title: "Concept Guides & Real-World Links",
      body: "Whenever a new scientific idea appears, a short papyrus note will explain it in plain, everyday language and connect it to modern science.",
      tip: "You can open the Map or Guide anytime from the top bar. Ready to begin in Syene and Alexandria?"
    }
  ];
  var CONCEPTS = {
    shadow_angles: {
      id: "shadow_angles",
      tag: "Chapter 1 \u2022 Geometry & Light",
      title: "Noon Shadows & Parallel Sunbeams",
      body: [
        "Because the Sun is very far away, its light rays reach Earth almost completely parallel\u2014like straight railroad tracks.",
        "At high noon on the summer solstice in Syene, sunlight shines straight down a deep well (0\xB0 shadow). Yet at the exact same moment in Alexandria to the north, a tall stick casts a 7.2\xB0 shadow because Earth curves!"
      ],
      vocabTerm: "Gnomon (NOH-mon)",
      vocabDef: "A vertical stick or pillar used to cast a shadow and measure the angle of the Sun.",
      realWorld: "Modern GPS satellites, solar-panel installers, and architects still calculate sun angles to map Earth and aim solar panels for maximum energy."
    },
    circumference_ratio: {
      id: "circumference_ratio",
      tag: "Chapter 1 \u2022 Circle Ratios",
      title: "From One Slice to the Whole Planet",
      body: [
        "A full circle around Earth is 360\xB0. The 7.2\xB0 shadow angle in Alexandria matches the angle between Syene and Alexandria at the center of Earth!",
        "By finding how many 7.2\xB0 slices fit into 360\xB0, and multiplying by the walked distance between the two cities, we can measure the entire planet."
      ],
      vocabTerm: "Circumference",
      vocabDef: "The total distance all the way around the outside of a circle or sphere.",
      realWorld: "Engineers use this exact same ratio idea whenever they scale a small blueprint measurement up to build bridges, tracks, or spacecraft orbits."
    },
    buoyancy_displacement: {
      id: "buoyancy_displacement",
      tag: "Chapter 2 \u2022 Density & Water",
      title: "Water Displacement & Density",
      body: [
        "When you lower an object completely underwater, it pushes aside (displaces) an amount of water equal to its own volume\u2014the space it takes up.",
        "Pure gold is very dense: 1,000 grams of gold packs into a small space. Silver is less dense, so 1,000 grams of silver takes up MORE space and pushes the water level higher!"
      ],
      vocabTerm: "Displacement",
      vocabDef: "The amount of liquid pushed out of the way when an object is submerged in it.",
      realWorld: "Shipbuilders, submarine engineers, and chemists use displacement and density every day to measure irregular shapes and keep giant cargo ships floating safely."
    },
    library_classification: {
      id: "library_classification",
      tag: "Chapter 3 \u2022 Information Science",
      title: "Cataloging Knowledge in the Great Library",
      body: [
        "The Great Library of Alexandria held hundreds of thousands of papyrus scrolls. Without an organized catalog, no scholar could ever find the scroll they needed!",
        "Read each scroll\u2019s clue and place it into the matching Library Wing: Astronomy & Geometry, Physics & Mechanics, or Geography & Navigation."
      ],
      vocabTerm: "Classification",
      vocabDef: "Grouping items or ideas by shared topics so anyone can locate and compare them quickly.",
      realWorld: "Ancient library catalogs inspired modern public libraries (like the Dewey Decimal System) and the search indexes powering websites and digital databases today."
    }
  };
  var LIBRARY_WINGS = {
    astronomy: {
      name: "Astronomy & Geometry",
      shortName: "Astronomy",
      color: 13210156,
      hex: "#b57d18",
      desc: "Sun angles, circles, stars & planetary math"
    },
    physics: {
      name: "Physics & Mechanics",
      shortName: "Physics",
      color: 2254477,
      hex: "#22668d",
      desc: "Water displacement, density, buoyancy & levers"
    },
    geography: {
      name: "Geography & Navigation",
      shortName: "Geography",
      color: 5009462,
      hex: "#4c7036",
      desc: "Maps, latitudes, stadia distances & sea routes"
    }
  };
  var LIBRARY_SCROLLS = [
    {
      id: "scroll_gnomon",
      title: "On Noon Shadows & Circles",
      excerpt: "\u201CA 7.2-degree shadow is one fiftieth of a 360-degree circle around the curved Earth.\u201D",
      wing: "astronomy",
      hint: "Look at the keywords: \u201C7.2-degree shadow\u201D and \u201C360-degree circle\u201D\u2014that is pure geometry and sun measurement!",
      learnedNote: "Cataloged in Astronomy & Geometry! Shadow angles connect sunlight to circle geometry."
    },
    {
      id: "scroll_crown",
      title: "On Floating Bodies & Gold",
      excerpt: "\u201CSubmerged in a full vessel, a less dense metal pushes aside a greater volume of water.\u201D",
      wing: "physics",
      hint: "Think about which wing studies water displacement, volume, and density.",
      learnedNote: "Cataloged in Physics & Mechanics! Displacement measures volume even for irregular shapes."
    },
    {
      id: "scroll_stadia",
      title: "The Nile Survey: Syene to Alexandria",
      excerpt: "\u201CTrained pacers counted 5,000 stadia along the north\u2013south road between the two cities.\u201D",
      wing: "geography",
      hint: "Distances between cities and north\u2013south routes belong with maps and travel!",
      learnedNote: "Cataloged in Geography & Navigation! Eratosthenes even coined the word \u201Cgeography.\u201D"
    },
    {
      id: "scroll_lever",
      title: "Treatise on Levers & Pulleys",
      excerpt: "\u201CGive me a place to stand and a long enough beam, and I can lift a heavy ship with small force.\u201D",
      wing: "physics",
      hint: "Levers, pulleys, and forces are classic tools of Mechanics!",
      learnedNote: "Cataloged in Physics & Mechanics! Simple machines multiply human effort."
    },
    {
      id: "scroll_north_star",
      title: "Sailing by Night Constellations",
      excerpt: "\u201CWhen desert dust or open sea hides the shore, northern stars keep travelers heading true north.\u201D",
      wing: "geography",
      hint: "Using landmarks or northern headings to find your route across sea and desert is Navigation!",
      learnedNote: "Cataloged in Geography & Navigation! Ancient travelers mapped routes by sky and coast."
    },
    {
      id: "scroll_well",
      title: "The Summer Solstice Well",
      excerpt: "\u201COn the longest day of the year, the Sun stands directly overhead at the Tropic, casting zero shadow.\u201D",
      wing: "astronomy",
      hint: "The summer solstice and the Sun\u2019s overhead path belong in Astronomy & Geometry!",
      learnedNote: "Cataloged in Astronomy & Geometry! Knowing the solstice timing made the Earth measurement possible."
    }
  ];

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "shadows_alexandria_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_mediterranean.mp3",
        tick: "assets/audio/sfx_tick.wav",
        click: "assets/audio/sfx_click.wav",
        splash: "assets/audio/sfx_splash.wav",
        scroll: "assets/audio/sfx_scroll.wav",
        chime: "assets/audio/sfx_chime.wav",
        badge: "assets/audio/sfx_badge.wav",
        wrong: "assets/audio/sfx_wrong.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var gameAudio = new GameAudio();

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/state.ts
  var SAVE_KEY = "shadows_alexandria_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    tutorialSeen: false,
    currentChapter: "chapter1",
    badges: {
      earth_measurer: false,
      crown_detective: false,
      master_librarian: false
    },
    seenConcepts: [],
    score: 0
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_SAVE);
    const obj = raw;
    const validChapters = ["chapter1", "chapter2", "chapter3"];
    const currentChapter = validChapters.includes(obj.currentChapter) ? obj.currentChapter : "chapter1";
    const badges = {
      earth_measurer: Boolean(obj.badges?.earth_measurer),
      crown_detective: Boolean(obj.badges?.crown_detective),
      master_librarian: Boolean(obj.badges?.master_librarian)
    };
    return {
      schemaVersion: 1,
      tutorialSeen: Boolean(obj.tutorialSeen),
      currentChapter,
      badges,
      seenConcepts: Array.isArray(obj.seenConcepts) ? obj.seenConcepts.filter((s) => typeof s === "string") : [],
      score: Number.isFinite(obj.score) ? Number(obj.score) : 0
    };
  }
  var GameStateStore = class extends eventemitter3_default {
    data = structuredClone(DEFAULT_SAVE);
    screen = "title";
    unsubAutoSave = null;
    async hydrate() {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      this.data = sanitizeSave(raw);
      this.unsubAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.data }), { intervalMs: 12e3 });
      this.emit("change", this.data);
    }
    setScreen(screen) {
      this.screen = screen;
      this.emit("screen", screen);
    }
    setChapter(chapter) {
      this.data.currentChapter = chapter;
      void saveState(SAVE_KEY, this.data);
      this.emit("chapter", chapter);
      this.emit("change", this.data);
    }
    markTutorialSeen() {
      if (!this.data.tutorialSeen) {
        this.data.tutorialSeen = true;
        void saveState(SAVE_KEY, this.data);
        this.emit("change", this.data);
      }
    }
    hasSeenConcept(conceptId) {
      return this.data.seenConcepts.includes(conceptId);
    }
    markConceptSeen(conceptId) {
      if (!this.data.seenConcepts.includes(conceptId)) {
        this.data.seenConcepts.push(conceptId);
        void saveState(SAVE_KEY, this.data);
      }
    }
    awardBadge(badgeId, bonusScore = 100) {
      const isNew = !this.data.badges[badgeId];
      if (isNew) {
        this.data.badges[badgeId] = true;
        this.data.score += bonusScore;
        void saveState(SAVE_KEY, this.data);
        this.emit("badge", badgeId);
        this.emit("change", this.data);
      }
      return isNew;
    }
    addScore(points) {
      this.data.score += points;
      void saveState(SAVE_KEY, this.data);
      this.emit("change", this.data);
    }
    getBadgeCount() {
      return Object.values(this.data.badges).filter(Boolean).length;
    }
    async resetProgress() {
      this.data = structuredClone(DEFAULT_SAVE);
      this.data.tutorialSeen = true;
      await deleteState(SAVE_KEY);
      await saveState(SAVE_KEY, this.data);
      this.emit("change", this.data);
    }
    dispose() {
      this.unsubAutoSave?.();
      this.unsubAutoSave = null;
    }
  };
  var gameState = new GameStateStore();

  // src/ui.ts
  var UIController = class {
    titleOverlay = document.getElementById("title-overlay");
    startBtn = document.getElementById("btn-start");
    hudBar = document.getElementById("hud-bar");
    hudChapterTitle = document.getElementById("hud-chapter-title");
    bottomDock = document.getElementById("bottom-dock");
    dockPanel = document.getElementById("dock-panel");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalContent = document.getElementById("modal-content");
    toastEl = document.getElementById("toast");
    mapBtn = document.getElementById("btn-map");
    helpBtn = document.getElementById("btn-help");
    muteBtn = document.getElementById("btn-mute");
    toastTimer = null;
    onNavigateChapter = null;
    onStartGame = null;
    modalCloseCallback = null;
    constructor() {
      this.startBtn.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.play("click");
        this.onStartGame?.();
      });
      this.mapBtn.addEventListener("click", () => {
        gameAudio.play("click");
        this.openChapterMap();
      });
      this.helpBtn.addEventListener("click", () => {
        gameAudio.play("click");
        this.openCurrentChapterConcept();
      });
      this.muteBtn.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        const muted = gameAudio.toggleMute();
        this.updateMuteIcon(muted);
        if (!muted) gameAudio.play("click");
      });
      gameState.on("change", () => this.syncHud());
      gameState.on("chapter", (ch) => {
        this.hudChapterTitle.textContent = CHAPTER_META[ch].title;
      });
      gameState.on("badge", (badgeId) => {
        const info = BADGES.find((b) => b.id === badgeId);
        if (info) {
          this.showToast(`Scholar Badge Earned: ${info.icon} ${info.name}!`);
        }
      });
      this.updateMuteIcon(gameAudio.isMuted());
    }
    bindCallbacks(opts) {
      this.onStartGame = opts.onStart;
      this.onNavigateChapter = opts.onNavigateChapter;
    }
    setReady() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Begin Expedition";
    }
    hideTitle() {
      this.titleOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.bottomDock.classList.remove("hidden");
      this.syncHud();
    }
    showTitle() {
      this.closeModal();
      this.titleOverlay.classList.remove("hidden");
      this.hudBar.classList.add("hidden");
      this.bottomDock.classList.add("hidden");
    }
    syncHud() {
      const ch = gameState.data.currentChapter;
      this.hudChapterTitle.textContent = CHAPTER_META[ch].title;
      for (const b of BADGES) {
        const el = document.getElementById(`badge-${b.id}`);
        if (el) {
          el.classList.toggle("earned", Boolean(gameState.data.badges[b.id]));
        }
      }
      this.updateMuteIcon(gameAudio.isMuted());
    }
    updateMuteIcon(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.muteBtn.setAttribute("aria-label", muted ? "Unmute Sound" : "Mute Sound");
    }
    setDockContent(html) {
      this.dockPanel.innerHTML = html;
      this.bottomDock.classList.toggle("hidden", html.trim().length === 0 || gameState.screen === "title" || this.isModalOpen());
    }
    getDockElement() {
      return this.dockPanel;
    }
    showToast(message, durationMs = 2800) {
      this.toastEl.textContent = message;
      this.toastEl.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    isModalOpen() {
      return !this.modalBackdrop.classList.contains("hidden");
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
      this.modalContent.innerHTML = "";
      if (gameState.screen !== "title") {
        this.hudBar.classList.remove("hidden");
        this.bottomDock.classList.toggle("hidden", this.dockPanel.innerHTML.trim().length === 0);
      }
      const cb = this.modalCloseCallback;
      this.modalCloseCallback = null;
      cb?.();
    }
    openModal(html, onClose) {
      this.modalCloseCallback = onClose ?? null;
      this.modalContent.innerHTML = html;
      this.hudBar.classList.add("hidden");
      this.bottomDock.classList.add("hidden");
      this.modalBackdrop.classList.remove("hidden");
    }
    /** Interactive 3-step Introductory Tutorial */
    openTutorial(onFinish) {
      let stepIndex = 0;
      const renderStep = () => {
        const step = TUTORIAL_STEPS[stepIndex];
        const dots = TUTORIAL_STEPS.map(
          (_, i) => `<span class="step-dot ${i === stepIndex ? "active" : ""}"></span>`
        ).join("");
        const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
        this.openModal(
          `
        <div class="modal-header">
          <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Natural Philosopher" />
          <div>
            <div class="modal-tag">${step.tag} (${stepIndex + 1}/${TUTORIAL_STEPS.length})</div>
            <h2 class="modal-title">${step.title}</h2>
          </div>
        </div>
        <div class="modal-body">
          <p>${step.body}</p>
          <div class="vocab-box"><strong>Tip:</strong> ${step.tip}</div>
        </div>
        <div class="modal-footer">
          <button id="tut-skip" class="btn btn-compact" type="button">Skip</button>
          <div class="step-dots">${dots}</div>
          <button id="tut-next" class="btn btn-primary" type="button">${isLast ? "Start Chapter 1" : "Next \u2192"}</button>
        </div>
      `
        );
        document.getElementById("tut-skip")?.addEventListener("click", () => {
          gameAudio.play("click");
          gameState.markTutorialSeen();
          this.closeModal();
          onFinish();
        });
        document.getElementById("tut-next")?.addEventListener("click", () => {
          gameAudio.play("click");
          if (isLast) {
            gameState.markTutorialSeen();
            this.closeModal();
            onFinish();
          } else {
            stepIndex++;
            renderStep();
          }
        });
      };
      renderStep();
    }
    /** Auto-triggered Concept Pop-up Dialogue */
    showConceptIfUnseen(conceptId, onClose) {
      if (gameState.hasSeenConcept(conceptId)) {
        onClose?.();
        return false;
      }
      gameState.markConceptSeen(conceptId);
      this.openConceptCard(CONCEPTS[conceptId], onClose);
      return true;
    }
    openConceptCard(concept, onClose) {
      if (!concept) {
        onClose?.();
        return;
      }
      const paragraphs = concept.body.map((p) => `<p>${p}</p>`).join("");
      this.openModal(
        `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Natural Philosopher" />
        <div>
          <div class="modal-tag">${concept.tag}</div>
          <h2 class="modal-title">${concept.title}</h2>
        </div>
      </div>
      <div class="modal-body">
        ${paragraphs}
        <div class="vocab-box"><strong>Word to Know \u2014 ${concept.vocabTerm}:</strong> ${concept.vocabDef}</div>
        <div class="real-world-box"><strong>Real-World Connection:</strong> ${concept.realWorld}</div>
      </div>
      <div class="modal-footer">
        <span></span>
        <button id="concept-ok" class="btn btn-primary" type="button">Got It! Continue</button>
      </div>
    `,
        onClose
      );
      document.getElementById("concept-ok")?.addEventListener("click", () => {
        gameAudio.play("click");
        this.closeModal();
      });
    }
    openCurrentChapterConcept() {
      const ch = gameState.data.currentChapter;
      const id = ch === "chapter1" ? "shadow_angles" : ch === "chapter2" ? "buoyancy_displacement" : "library_classification";
      this.openConceptCard(CONCEPTS[id]);
    }
    /** Chapter 1: Step-by-Step Circumference Geometry Wizard */
    openCircumferenceWizard(onComplete) {
      let step = 1;
      let feedbackHtml = "";
      const render = () => {
        if (step === 1) {
          this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Scholar" />
            <div>
              <div class="modal-tag">Geometry Proof Wizard \u2022 Step 1 of 2</div>
              <h2 class="modal-title">Divide the Full 360\xB0 Circle</h2>
            </div>
          </div>
          <div class="modal-body">
            <div class="wedge-svg-wrap">
              <svg width="144" height="144" viewBox="0 0 144 144" aria-label="7.2 degree slice of a 360 degree circle">
                <circle cx="72" cy="72" r="62" fill="#e9f3f8" stroke="#22668d" stroke-width="3"/>
                <path d="M72 72 L72 10 A62 62 0 0 1 80 10.5 Z" fill="#cf5d40" stroke="#7d2c19" stroke-width="2"/>
                <circle cx="72" cy="72" r="4" fill="#2c2117"/>
                <text x="86" y="28" font-size="12" font-weight="bold" fill="#8f3520">7.2\xB0</text>
                <text x="42" y="122" font-size="12" fill="#184a68">360\xB0 Earth</text>
              </svg>
            </div>
            <p>Great measurement! Alexandria's noon shadow angle is <strong>7.2\xB0</strong>, while Syene's well has a <strong>0\xB0</strong> shadow.</p>
            <p>How many <strong>7.2\xB0</strong> slices fit into a full <strong>360\xB0</strong> circle? (Calculate <strong>360 \xF7 7.2</strong>)</p>
            <div class="choice-grid">
              <button class="choice-btn" data-val="25" type="button">A) 25 slices (1/25 of Earth)</button>
              <button class="choice-btn" data-val="50" type="button">B) 50 slices (1/50 of Earth)</button>
              <button class="choice-btn" data-val="100" type="button">C) 100 slices (1/100 of Earth)</button>
            </div>
            ${feedbackHtml}
          </div>
        `);
          this.modalContent.querySelectorAll(".choice-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              const val = Number(btn.dataset.val);
              if (val === 50) {
                gameAudio.play("chime");
                step = 2;
                feedbackHtml = "";
                render();
              } else {
                gameAudio.play("wrong");
                feedbackHtml = `<div class="feedback-banner hint">Not quite! Hint: 7.2 \xD7 10 = 72. How many 72s fit inside 360? (72 \xD7 5 = 360!)</div>`;
                render();
              }
            });
          });
        } else if (step === 2) {
          this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Scholar" />
            <div>
              <div class="modal-tag">Geometry Proof Wizard \u2022 Step 2 of 2</div>
              <h2 class="modal-title">Multiply by the Walked Distance</h2>
            </div>
          </div>
          <div class="modal-body">
            <p><strong>Spot on!</strong> 360\xB0 \xF7 7.2\xB0 = <strong>50 slices</strong>. The road between Syene and Alexandria is exactly 1/50th of the way around Earth.</p>
            <p>Royal pacers walked the distance and measured <strong>5,000 stadia</strong>. Multiply <strong>50 \xD7 5,000 stadia</strong> to find Earth's total circumference!</p>
            <div class="choice-grid">
              <button class="choice-btn" data-val="50000" type="button">A) 50,000 stadia</button>
              <button class="choice-btn" data-val="250000" type="button">B) 250,000 stadia</button>
              <button class="choice-btn" data-val="500000" type="button">C) 500,000 stadia</button>
            </div>
            ${feedbackHtml}
          </div>
        `);
          this.modalContent.querySelectorAll(".choice-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              const val = Number(btn.dataset.val);
              if (val === 25e4) {
                gameAudio.play("badge");
                step = 3;
                onComplete();
                render();
              } else {
                gameAudio.play("wrong");
                feedbackHtml = `<div class="feedback-banner hint">Try again! Hint: 5 \xD7 5 = 25, then keep all four zeros from 50 \xD7 5,000!</div>`;
                render();
              }
            });
          });
        } else {
          this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Scholar" />
            <div>
              <div class="modal-tag">Scholar Badge Unlocked!</div>
              <h2 class="modal-title">\u2600 Earth Measurer</h2>
            </div>
          </div>
          <div class="modal-body">
            <div class="feedback-banner ok"><strong>250,000 stadia \u2248 40,000 km!</strong> Using only a sunny well, a stick's shadow, and walking paces, you measured Earth within 2% of its true size!</div>
            <div class="real-world-box"><strong>Real-World Connection:</strong> Eratosthenes' shadow geometry proved Earth is a measurable sphere over 1,700 years before Magellan's ships sailed around it.</div>
          </div>
          <div class="modal-footer">
            <button id="wiz-stay" class="btn" type="button">Keep Exploring</button>
            <button id="wiz-next" class="btn btn-primary" type="button">Chapter 2: Buoyancy Bath \u2192</button>
          </div>
        `);
          document.getElementById("wiz-stay")?.addEventListener("click", () => {
            gameAudio.play("click");
            this.closeModal();
          });
          document.getElementById("wiz-next")?.addEventListener("click", () => {
            gameAudio.play("click");
            this.closeModal();
            this.onNavigateChapter?.("chapter2");
          });
        }
      };
      render();
    }
    /** Chapter 2: Archimedes' Crown Deduction Modal */
    openBuoyancyDeduction(onComplete) {
      let solved = false;
      let feedbackHtml = "";
      const render = () => {
        if (!solved) {
          this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/crown.png" alt="Golden Crown" />
            <div>
              <div class="modal-tag">Archimedes' Lab \u2022 Deduction</div>
              <h2 class="modal-title">Is the King's Crown Pure Gold?</h2>
            </div>
          </div>
          <div class="modal-body">
            <p>Both objects weigh the exact same <strong>1,000 grams</strong>:</p>
            <div class="vocab-box">
              \u2022 <strong>Pure Gold Bar:</strong> Water rose by <strong>+52 mL</strong> (small volume, high density)<br/>
              \u2022 <strong>Royal Crown:</strong> Water rose by <strong>+74 mL</strong> (larger volume, lower density)
            </div>
            <p>Since the crown pushed aside <strong>more water</strong> than an equal weight of pure gold, what did you prove?</p>
            <div class="choice-grid">
              <button class="choice-btn" data-ans="pure" type="button">A) The crown is 100% pure gold.</button>
              <button class="choice-btn" data-ans="mixed" type="button">B) The crown is mixed with a lighter, less dense metal like silver!</button>
              <button class="choice-btn" data-ans="water" type="button">C) Water became heavier inside Vessel B.</button>
            </div>
            ${feedbackHtml}
          </div>
          <div class="modal-footer">
            <button id="ded-back" class="btn" type="button">Back to Vessels</button>
            <span></span>
          </div>
        `);
          document.getElementById("ded-back")?.addEventListener("click", () => {
            gameAudio.play("click");
            this.closeModal();
          });
          this.modalContent.querySelectorAll(".choice-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              const ans = btn.dataset.ans;
              if (ans === "mixed") {
                gameAudio.play("badge");
                solved = true;
                onComplete();
                render();
              } else if (ans === "pure") {
                gameAudio.play("wrong");
                feedbackHtml = `<div class="feedback-banner hint">Not quite! If the crown were pure gold of the exact same weight (1,000 g), it would have the exact same volume and displace +52 mL.</div>`;
                render();
              } else {
                gameAudio.play("wrong");
                feedbackHtml = `<div class="feedback-banner hint">Both vessels hold identical water! The extra +22 mL came from the crown taking up more space.</div>`;
                render();
              }
            });
          });
        } else {
          this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/crown.png" alt="Golden Crown" />
            <div>
              <div class="modal-tag">Scholar Badge Unlocked!</div>
              <h2 class="modal-title">\u265B Crown Detective</h2>
            </div>
          </div>
          <div class="modal-body">
            <div class="feedback-banner ok"><strong>Eureka!</strong> Because silver is less dense than gold, mixing silver into the crown made it bulkier\u2014so it displaced +74 mL of water instead of +52 mL!</div>
            <div class="real-world-box"><strong>Real-World Connection:</strong> Scientists and jewelers still use density (mass divided by volume) to test materials without scratching or melting them.</div>
          </div>
          <div class="modal-footer">
            <button id="ded-stay" class="btn" type="button">Keep Testing</button>
            <button id="ded-next" class="btn btn-primary" type="button">Chapter 3: Great Library \u2192</button>
          </div>
        `);
          document.getElementById("ded-stay")?.addEventListener("click", () => {
            gameAudio.play("click");
            this.closeModal();
          });
          document.getElementById("ded-next")?.addEventListener("click", () => {
            gameAudio.play("click");
            this.closeModal();
            this.onNavigateChapter?.("chapter3");
          });
        }
      };
      render();
    }
    /** Chapter 3 Completion & Grand Folio */
    openLibraryComplete() {
      const allEarned = gameState.getBadgeCount() === BADGES.length;
      this.openModal(`
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/scroll_rolled.png" alt="Papyrus Scroll" />
        <div>
          <div class="modal-tag">Scholar Badge Unlocked!</div>
          <h2 class="modal-title">\u{1F4DC} Master Librarian</h2>
        </div>
      </div>
      <div class="modal-body">
        <div class="feedback-banner ok">
          <strong>All 6 Scrolls Cataloged!</strong> Every discovery in Astronomy, Physics, and Geography is now neatly indexed for future scholars of Alexandria.
        </div>
        ${allEarned ? `<p><strong>Grand Expedition Complete!</strong> You have earned all 3 Scholar Badges (${gameState.data.score} Scholar Points) and mastered ancient observation, geometry, buoyancy, and classification.</p>` : `<p>Open the <strong>Map</strong> anytime to revisit earlier labs and collect any remaining Scholar Badges!</p>`}
        <div class="real-world-box"><strong>Real-World Connection:</strong> Organizing evidence into clear categories lets scientists around the world verify experiments and build new discoveries.</div>
      </div>
      <div class="modal-footer">
        <button id="lib-map" class="btn" type="button">Open Expedition Map</button>
        <button id="lib-replay" class="btn btn-primary" type="button">Play Again</button>
      </div>
    `);
      document.getElementById("lib-map")?.addEventListener("click", () => {
        gameAudio.play("click");
        this.openChapterMap();
      });
      document.getElementById("lib-replay")?.addEventListener("click", () => {
        gameAudio.play("click");
        this.closeModal();
        this.onNavigateChapter?.("chapter1");
      });
    }
    /** Expedition Map / Chapter Selector */
    openChapterMap() {
      const chapters = ["chapter1", "chapter2", "chapter3"];
      const cards = chapters.map((ch) => {
        const meta = CHAPTER_META[ch];
        const badge = BADGES.find((b) => b.id === meta.badgeId);
        const earned = gameState.data.badges[meta.badgeId];
        const isCurrent = gameState.data.currentChapter === ch;
        return `
          <div class="chapter-card ${isCurrent ? "active-ch" : ""}" data-chapter="${ch}">
            <div class="chapter-info">
              <h3>${meta.title}</h3>
              <p>${meta.subtitle}</p>
            </div>
            <span class="badge-chip ${earned ? "earned" : ""}">${badge.icon} ${earned ? "Earned" : "Open"}</span>
          </div>
        `;
      }).join("");
      this.openModal(`
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Expedition Map" />
        <div>
          <div class="modal-tag">Expedition Map \u2022 ${gameState.getBadgeCount()}/3 Badges \u2022 ${gameState.data.score} pts</div>
          <h2 class="modal-title">Syene &amp; Alexandria Labs</h2>
        </div>
      </div>
      <div class="modal-body">
        <p>Select any experiment below to explore or replay:</p>
        <div class="chapter-list">${cards}</div>
      </div>
      <div class="modal-footer">
        <button id="map-tutorial" class="btn btn-compact" type="button">Replay Tutorial</button>
        <button id="map-close" class="btn btn-primary" type="button">Resume</button>
      </div>
    `);
      this.modalContent.querySelectorAll(".chapter-card").forEach((card) => {
        card.addEventListener("click", () => {
          const ch = card.dataset.chapter;
          gameAudio.play("click");
          this.closeModal();
          this.onNavigateChapter?.(ch);
        });
      });
      document.getElementById("map-tutorial")?.addEventListener("click", () => {
        gameAudio.play("click");
        this.openTutorial(() => {
        });
      });
      document.getElementById("map-close")?.addEventListener("click", () => {
        gameAudio.play("click");
        this.closeModal();
      });
    }
  };
  var ui = new UIController();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("bg_alexandria", "assets/backgrounds/alexandria_bg.png");
      this.load.image("bg_bathhouse", "assets/backgrounds/bathhouse_bg.png");
      this.load.image("bg_library", "assets/backgrounds/library_bg.png");
      this.load.image("philosopher", "assets/sprites/philosopher.png");
      this.load.image("crown", "assets/sprites/crown.png");
      this.load.image("gold_bar", "assets/sprites/gold_bar.png");
      this.load.image("scroll_rolled", "assets/sprites/scroll_rolled.png");
    }
    create() {
      void gameAudio.init();
      void gameState.hydrate().then(() => {
        ui.setReady();
      });
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/Chapter1Scene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var TARGET_ANGLE = 7.2;
  var ANGLE_TOLERANCE = 0.45;
  var MIN_ANGLE = 0;
  var MAX_ANGLE = 18;
  var Chapter1Scene = class extends import_phaser2.default.Scene {
    bg;
    gfx;
    labels = {};
    handleHitZone;
    currentAngle = 14;
    draggingHandle = false;
    locked = false;
    elapsed = 0;
    lastTickTenths = 140;
    // Layout geometry cached for hit testing & drawing
    alexTopX = 0;
    alexTopY = 0;
    alexBaseY = 0;
    stickHeight = 200;
    protractorRadius = 150;
    handleX = 0;
    handleY = 0;
    cursors;
    constructor() {
      super({ key: "Chapter1Scene" });
    }
    create() {
      this.currentAngle = 14;
      this.draggingHandle = false;
      this.locked = Boolean(gameState.data.badges.earth_measurer);
      if (this.locked) {
        this.currentAngle = TARGET_ANGLE;
      }
      this.elapsed = 0;
      this.lastTickTenths = Math.round(this.currentAngle * 10);
      this.bg = this.add.image(0, 0, "bg_alexandria").setOrigin(0.5);
      this.gfx = this.add.graphics();
      const headingStyle = {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        color: "#5a2415",
        fontStyle: "bold"
      };
      const subStyle = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#2c2117"
      };
      const readoutStyle = {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "22px",
        color: "#184a68",
        fontStyle: "bold",
        backgroundColor: "#fbf4e2",
        padding: { x: 8, y: 4 }
      };
      this.labels = {
        syeneTitle: this.add.text(0, 0, "SYENE \u2022 HIGH NOON", headingStyle).setOrigin(0.5, 0),
        syeneSub: this.add.text(0, 0, "Sun shines straight down well (0.0\xB0 shadow)", subStyle).setOrigin(0.5, 0),
        alexTitle: this.add.text(0, 0, "ALEXANDRIA \u2022 SAME NOON", headingStyle).setOrigin(0.5, 0),
        alexSub: this.add.text(0, 0, "Drag the golden sunbeam to match the shadow tip", subStyle).setOrigin(0.5, 0),
        angleReadout: this.add.text(0, 0, "14.0\xB0", readoutStyle).setOrigin(0.5),
        wellTag: this.add.text(0, 0, "0.0\xB0", readoutStyle).setOrigin(0.5),
        targetHint: this.add.text(0, 0, "Shadow Tip", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#8f3520",
          fontStyle: "bold"
        }).setOrigin(0.5, 0)
      };
      this.handleHitZone = this.add.zone(0, 0, 96, 96).setInteractive({ cursor: "grab", draggable: true });
      this.handleHitZone.on("pointerdown", () => {
        if (ui.isModalOpen()) return;
        this.draggingHandle = true;
        gameAudio.play("click", { volume: 0.4 });
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.draggingHandle || ui.isModalOpen()) return;
        this.updateAngleFromPointer(pointer.x, pointer.y);
      });
      this.input.on("pointerup", () => {
        this.draggingHandle = false;
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
      }
      this.setupDock();
      this.layout(this.scale.width, this.scale.height);
      const onResize = (size) => this.layout(size.width, size.height);
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      if (gameState.data.tutorialSeen) {
        this.time.delayedCall(200, () => {
          ui.showConceptIfUnseen("shadow_angles");
        });
      }
    }
    setupDock() {
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      const hint = isTouch ? "Drag the golden sunbeam handle (or tap \u2212 / +) until it hits the shadow tip (~7.2\xB0)." : "Drag the golden sunbeam handle (or use \u2190/\u2192 or \u2212/+) to match Alexandria\u2019s shadow tip (~7.2\xB0).";
      ui.setDockContent(`
      <div class="dock-prompt" id="ch1-status"><strong>Measure Shadow:</strong> ${hint}</div>
      <div style="display:flex;align-items:center;gap:6px;">
        <button id="ch1-minus" class="btn btn-compact" type="button" aria-label="Decrease angle">\u22120.2\xB0</button>
        <button id="ch1-plus" class="btn btn-compact" type="button" aria-label="Increase angle">+0.2\xB0</button>
        <button id="ch1-lock" class="btn btn-primary btn-compact" type="button">Check Angle</button>
      </div>
    `);
      const dock = ui.getDockElement();
      dock.querySelector("#ch1-minus")?.addEventListener("click", () => this.adjustAngle(-0.2));
      dock.querySelector("#ch1-plus")?.addEventListener("click", () => this.adjustAngle(0.2));
      dock.querySelector("#ch1-lock")?.addEventListener("click", () => this.checkAndOpenWizard());
    }
    adjustAngle(delta) {
      if (ui.isModalOpen()) return;
      this.setAngle(this.currentAngle + delta);
    }
    setAngle(angle) {
      const clamped = import_phaser2.default.Math.Clamp(Math.round(angle * 10) / 10, MIN_ANGLE, MAX_ANGLE);
      if (clamped !== this.currentAngle) {
        this.currentAngle = clamped;
        const tenths = Math.round(clamped * 10);
        if (Math.abs(tenths - this.lastTickTenths) >= 2) {
          this.lastTickTenths = tenths;
          gameAudio.play("tick", { volume: 0.45, rate: 0.95 + clamped * 0.015 });
        }
        this.updateDockFeedback();
      }
    }
    updateAngleFromPointer(px, py) {
      const dx = px - this.alexTopX;
      const dy = Math.max(24, py - this.alexTopY);
      const visualRad = Math.atan2(dx, dy);
      const visualDeg = import_phaser2.default.Math.RadToDeg(visualRad);
      const trueDeg = visualDeg / 2.5;
      this.setAngle(trueDeg);
    }
    isAligned() {
      return Math.abs(this.currentAngle - TARGET_ANGLE) <= ANGLE_TOLERANCE;
    }
    updateDockFeedback() {
      const statusEl = document.getElementById("ch1-status");
      const lockBtn = document.getElementById("ch1-lock");
      if (!statusEl || !lockBtn) return;
      if (this.isAligned()) {
        statusEl.innerHTML = `<strong>Aligned at ${this.currentAngle.toFixed(1)}\xB0!</strong> The sunbeam meets the shadow tip\u2014tap <strong>Calculate Earth</strong>!`;
        lockBtn.textContent = "Calculate Earth \u2192";
        lockBtn.classList.add("btn-olive");
        lockBtn.classList.remove("btn-primary");
      } else {
        const dir = this.currentAngle > TARGET_ANGLE ? "too wide (move left)" : "too narrow (move right)";
        statusEl.innerHTML = `<strong>Current Angle: ${this.currentAngle.toFixed(1)}\xB0</strong> \u2014 Ray is ${dir} of the shadow tip.`;
        lockBtn.textContent = "Check Angle";
        lockBtn.classList.add("btn-primary");
        lockBtn.classList.remove("btn-olive");
      }
    }
    checkAndOpenWizard() {
      if (this.isAligned()) {
        this.currentAngle = TARGET_ANGLE;
        this.locked = true;
        gameAudio.play("chime");
        ui.showConceptIfUnseen("circumference_ratio", () => {
          ui.openCircumferenceWizard(() => {
            gameState.awardBadge("earth_measurer", 150);
          });
        });
      } else {
        gameAudio.play("wrong");
        const hint = this.currentAngle > TARGET_ANGLE ? "Angle is a bit too wide\u2014slide the golden beam closer to the stick (around 7.2\xB0)." : "Angle is too narrow\u2014slide the golden beam a bit further right to touch the shadow tip (around 7.2\xB0).";
        ui.showToast(hint, 2600);
      }
    }
    layout(w, h) {
      if (!this.bg) return;
      const scale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);
      const isPortrait = h > w * 1.05;
      const topSafe = isPortrait ? 102 : 76;
      const bottomSafe = isPortrait ? 132 : 96;
      const usableH = Math.max(240, h - topSafe - bottomSafe);
      const padX = Math.max(16, w * 0.04);
      if (isPortrait) {
        const panelW = w - padX * 2;
        const topPanelH = usableH * 0.36;
        const botPanelY = topSafe + topPanelH + 12;
        const botPanelH = usableH * 0.62;
        this.labels.syeneTitle.setPosition(w * 0.5, topSafe + 10).setFontSize(16);
        this.labels.syeneSub.setPosition(w * 0.5, topSafe + 30).setFontSize(12);
        this.labels.wellTag.setPosition(w * 0.5 + panelW * 0.25, topSafe + topPanelH * 0.6).setFontSize(16);
        this.labels.alexTitle.setPosition(w * 0.5, botPanelY + 10).setFontSize(16);
        this.labels.alexSub.setPosition(w * 0.5, botPanelY + 30).setFontSize(12);
        this.alexTopX = w * 0.38;
        this.alexTopY = botPanelY + 62;
        this.alexBaseY = botPanelY + botPanelH - 36;
        this.stickHeight = Math.max(110, this.alexBaseY - this.alexTopY);
        this.protractorRadius = Math.min(this.stickHeight * 0.72, panelW * 0.42);
      } else {
        const gap = 18;
        const panelW = (w - padX * 2 - gap) * 0.5;
        const leftCx = padX + panelW * 0.5;
        const rightCx = padX + panelW + gap + panelW * 0.5;
        this.labels.syeneTitle.setPosition(leftCx, topSafe + 14).setFontSize(w < 900 ? 17 : 20);
        this.labels.syeneSub.setPosition(leftCx, topSafe + 40).setFontSize(w < 900 ? 12 : 14);
        this.labels.wellTag.setPosition(leftCx + Math.min(110, panelW * 0.26), topSafe + usableH * 0.56).setFontSize(18);
        this.labels.alexTitle.setPosition(rightCx, topSafe + 14).setFontSize(w < 900 ? 17 : 20);
        this.labels.alexSub.setPosition(rightCx, topSafe + 40).setFontSize(w < 900 ? 12 : 14);
        this.alexTopX = rightCx - panelW * 0.16;
        this.alexTopY = topSafe + 86;
        this.alexBaseY = topSafe + usableH - 44;
        this.stickHeight = Math.max(130, this.alexBaseY - this.alexTopY);
        this.protractorRadius = Math.min(this.stickHeight * 0.72, panelW * 0.44);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      if (!ui.isModalOpen() && this.cursors) {
        if (this.cursors.left.isDown) this.setAngle(this.currentAngle - 6 * dt);
        if (this.cursors.right.isDown) this.setAngle(this.currentAngle + 6 * dt);
      }
      this.drawDiagram();
    }
    drawDiagram() {
      const w = this.scale.width;
      const h = this.scale.height;
      const isPortrait = h > w * 1.05;
      const topSafe = isPortrait ? 102 : 76;
      const bottomSafe = isPortrait ? 132 : 96;
      const usableH = Math.max(240, h - topSafe - bottomSafe);
      const padX = Math.max(16, w * 0.04);
      this.gfx.clear();
      let syeneRect;
      let alexRect;
      if (isPortrait) {
        const panelW = w - padX * 2;
        const topH = usableH * 0.36;
        syeneRect = new import_phaser2.default.Geom.Rectangle(padX, topSafe, panelW, topH);
        alexRect = new import_phaser2.default.Geom.Rectangle(padX, topSafe + topH + 12, panelW, usableH * 0.62);
      } else {
        const gap = 18;
        const panelW = (w - padX * 2 - gap) * 0.5;
        syeneRect = new import_phaser2.default.Geom.Rectangle(padX, topSafe, panelW, usableH);
        alexRect = new import_phaser2.default.Geom.Rectangle(padX + panelW + gap, topSafe, panelW, usableH);
      }
      for (const r of [syeneRect, alexRect]) {
        this.gfx.fillStyle(16380381, 0.88);
        this.gfx.fillRoundedRect(r.x, r.y, r.width, r.height, 14);
        this.gfx.lineStyle(2.5, 10910791, 0.95);
        this.gfx.strokeRoundedRect(r.x, r.y, r.width, r.height, 14);
      }
      const wellCx = syeneRect.centerX;
      const wellTopY = syeneRect.y + (isPortrait ? 58 : 88);
      const wellBotY = syeneRect.bottom - 24;
      const wellW = Math.min(86, syeneRect.width * 0.24);
      const wellH = Math.max(54, wellBotY - wellTopY);
      const sunY = wellTopY - 12;
      this.gfx.fillStyle(15908418, 0.95);
      this.gfx.fillCircle(wellCx, sunY, isPortrait ? 12 : 16);
      this.gfx.lineStyle(2, 13930012, 0.7);
      this.gfx.strokeCircle(wellCx, sunY, (isPortrait ? 16 : 21) + Math.sin(this.elapsed * 3) * 2);
      this.gfx.fillStyle(14271128, 1);
      this.gfx.fillRect(wellCx - wellW * 0.9, wellTopY + 12, wellW * 1.8, wellH - 12);
      this.gfx.fillStyle(5389868, 1);
      this.gfx.fillRect(wellCx - wellW * 0.5, wellTopY + 12, wellW, wellH - 12);
      this.gfx.lineStyle(2, 9399104, 1);
      this.gfx.strokeRect(wellCx - wellW * 0.5, wellTopY + 12, wellW, wellH - 12);
      const waterH = Math.max(14, wellH * 0.2);
      this.gfx.fillStyle(2655413, 0.95);
      this.gfx.fillRect(wellCx - wellW * 0.5 + 2, wellBotY - waterH, wellW - 4, waterH - 2);
      const beamAlpha = 0.32 + Math.sin(this.elapsed * 4) * 0.06;
      this.gfx.fillStyle(16768883, beamAlpha);
      this.gfx.fillRect(wellCx - wellW * 0.34, sunY + 10, wellW * 0.68, wellBotY - waterH - sunY);
      this.gfx.lineStyle(2.5, 15247397, 0.9);
      this.gfx.lineBetween(wellCx, sunY + 12, wellCx, wellBotY - waterH + 4);
      this.gfx.fillStyle(16774594, 0.85);
      this.gfx.fillEllipse(wellCx, wellBotY - waterH + 5, wellW * 0.58 + Math.sin(this.elapsed * 5) * 3, 7);
      const groundY = this.alexBaseY;
      const stickX = this.alexTopX;
      const stickTopY = this.alexTopY;
      this.gfx.lineStyle(3, 9399104, 1);
      this.gfx.lineBetween(alexRect.x + 20, groundY, alexRect.right - 20, groundY);
      const targetVisualRad = import_phaser2.default.Math.DegToRad(TARGET_ANGLE * 2.5);
      const shadowLen = Math.tan(targetVisualRad) * this.stickHeight;
      const shadowTipX = stickX + shadowLen;
      this.gfx.fillStyle(6043174, 0.45);
      this.gfx.fillRect(stickX, groundY - 5, shadowLen, 10);
      this.gfx.lineStyle(3, 9385248, 0.95);
      this.gfx.lineBetween(stickX, groundY, shadowTipX, groundY);
      const aligned = this.isAligned();
      this.gfx.fillStyle(aligned ? 5009462 : 12077873, 1);
      this.gfx.fillCircle(shadowTipX, groundY, 6);
      this.labels.targetHint.setPosition(shadowTipX, groundY + 9);
      this.labels.targetHint.setColor(aligned ? "#2f5c1e" : "#8f3520");
      this.gfx.fillStyle(13940358, 1);
      this.gfx.fillRect(stickX - 7, stickTopY, 14, this.stickHeight);
      this.gfx.lineStyle(2, 7031850, 1);
      this.gfx.strokeRect(stickX - 7, stickTopY, 14, this.stickHeight);
      this.gfx.fillStyle(13210156, 1);
      this.gfx.fillTriangle(stickX - 7, stickTopY, stickX + 7, stickTopY, stickX, stickTopY - 14);
      const pRad = this.protractorRadius;
      const startAngle = Math.PI * 0.5;
      const endAngle = Math.PI * 0.5 - import_phaser2.default.Math.DegToRad(MAX_ANGLE * 2.5);
      this.gfx.fillStyle(15914900, 0.22);
      this.gfx.slice(stickX, stickTopY, pRad, endAngle, startAngle, false);
      this.gfx.fillPath();
      this.gfx.lineStyle(2.5, 10910791, 0.9);
      this.gfx.beginPath();
      this.gfx.arc(stickX, stickTopY, pRad, endAngle, startAngle, false);
      this.gfx.strokePath();
      for (let deg = 0; deg <= MAX_ANGLE; deg += 1) {
        const a = Math.PI * 0.5 - import_phaser2.default.Math.DegToRad(deg * 2.5);
        const isMajor = deg % 5 === 0;
        const inner = isMajor ? pRad - 14 : pRad - 7;
        this.gfx.lineStyle(isMajor ? 2 : 1, 8214572, 0.75);
        this.gfx.lineBetween(
          stickX + Math.cos(a) * inner,
          stickTopY + Math.sin(a) * inner,
          stickX + Math.cos(a) * pRad,
          stickTopY + Math.sin(a) * pRad
        );
      }
      const curVisualRad = import_phaser2.default.Math.DegToRad(this.currentAngle * 2.5);
      const rayGroundX = stickX + Math.tan(curVisualRad) * this.stickHeight;
      this.gfx.fillStyle(aligned ? 9098855 : 16766814, 0.26);
      this.gfx.fillTriangle(stickX, stickTopY, stickX, groundY, rayGroundX, groundY);
      const skyX = stickX - Math.sin(curVisualRad) * 34;
      const skyY = stickTopY - Math.cos(curVisualRad) * 34;
      this.gfx.lineStyle(3.5, aligned ? 5009462 : 14258710, 1);
      this.gfx.lineBetween(skyX, skyY, rayGroundX, groundY);
      const handleAngle = Math.PI * 0.5 - curVisualRad;
      this.handleX = stickX + Math.cos(handleAngle) * pRad;
      this.handleY = stickTopY + Math.sin(handleAngle) * pRad;
      this.handleHitZone.setPosition(this.handleX, this.handleY);
      const pulse = 18 + Math.sin(this.elapsed * 4.5) * 3;
      this.gfx.fillStyle(aligned ? 6464323 : 15251531, 0.35);
      this.gfx.fillCircle(this.handleX, this.handleY, pulse);
      this.gfx.fillStyle(aligned ? 5009462 : 13589824, 1);
      this.gfx.fillCircle(this.handleX, this.handleY, 12);
      this.gfx.lineStyle(2.5, 16775399, 1);
      this.gfx.strokeCircle(this.handleX, this.handleY, 12);
      this.labels.angleReadout.setText(`${this.currentAngle.toFixed(1)}\xB0`);
      this.labels.angleReadout.setPosition(
        Math.min(alexRect.right - 54, this.handleX + 46),
        Math.max(alexRect.y + 68, this.handleY - 12)
      );
      this.labels.angleReadout.setColor(aligned ? "#2d5c1e" : "#184a68");
    }
  };

  // src/scenes/Chapter2Scene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var Chapter2Scene = class extends import_phaser3.default.Scene {
    bg;
    matGfx;
    gfx;
    vessels = [];
    drops = [];
    labels = {};
    elapsed = 0;
    constructor() {
      super({ key: "Chapter2Scene" });
    }
    create() {
      this.elapsed = 0;
      this.drops = [];
      this.vessels = [];
      this.bg = this.add.image(0, 0, "bg_bathhouse").setOrigin(0.5).setDepth(0);
      this.matGfx = this.add.graphics().setDepth(2);
      this.gfx = this.add.graphics().setDepth(8);
      const titleStyle = {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        color: "#5a2415",
        fontStyle: "bold"
      };
      const readoutStyle = {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "19px",
        color: "#184a68",
        fontStyle: "bold",
        backgroundColor: "#fbf4e2",
        padding: { x: 8, y: 4 }
      };
      const weightStyle = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#2c2117",
        backgroundColor: "#f7eed6",
        padding: { x: 10, y: 4 }
      };
      this.labels = {
        balanceBanner: this.add.text(0, 0, "\u2696 Equal Weight: Pure Gold Bar (1,000 g) = Royal Crown (1,000 g)", weightStyle).setOrigin(0.5).setDepth(10),
        goldTitle: this.add.text(0, 0, "VESSEL A \u2022 PURE GOLD", titleStyle).setOrigin(0.5).setDepth(10),
        crownTitle: this.add.text(0, 0, "VESSEL B \u2022 ROYAL CROWN", titleStyle).setOrigin(0.5).setDepth(10),
        goldReadout: this.add.text(0, 0, "150 mL", readoutStyle).setOrigin(0.5).setDepth(10),
        crownReadout: this.add.text(0, 0, "150 mL", readoutStyle).setOrigin(0.5).setDepth(10)
      };
      const goldSprite = this.add.image(0, 0, "gold_bar").setOrigin(0.5).setInteractive({ cursor: "pointer" });
      const crownSprite = this.add.image(0, 0, "crown").setOrigin(0.5).setInteractive({ cursor: "pointer" });
      this.vessels = [
        {
          id: "gold",
          label: "Pure Gold Bar",
          baseMl: 150,
          displacedMl: 52,
          currentMl: 150,
          submerged: false,
          measuredOnce: false,
          x: 0,
          y: 0,
          w: 160,
          h: 220,
          sprite: goldSprite,
          homeY: 0,
          submergedY: 0
        },
        {
          id: "crown",
          label: "Royal Crown",
          baseMl: 150,
          displacedMl: 74,
          currentMl: 150,
          submerged: false,
          measuredOnce: false,
          x: 0,
          y: 0,
          w: 160,
          h: 220,
          sprite: crownSprite,
          homeY: 0,
          submergedY: 0
        }
      ];
      for (const v of this.vessels) {
        let dragMoved = false;
        let startY = 0;
        v.sprite.on("pointerdown", (pointer) => {
          if (ui.isModalOpen()) return;
          dragMoved = false;
          startY = pointer.y;
          this.input.setDraggable(v.sprite, true);
        });
        v.sprite.on("drag", (_pointer, _dragX, dragY) => {
          if (ui.isModalOpen()) return;
          if (Math.abs(dragY - startY) > 10) dragMoved = true;
          v.sprite.y = import_phaser3.default.Math.Clamp(dragY, v.homeY - 12, v.submergedY + 8);
        });
        v.sprite.on("dragend", () => {
          if (ui.isModalOpen()) return;
          if (dragMoved) {
            const midY = (v.homeY + v.submergedY) * 0.5;
            this.setSubmerged(v, v.sprite.y >= midY);
          } else {
            this.setSubmerged(v, !v.submerged);
          }
        });
        v.sprite.on("pointerup", () => {
          if (ui.isModalOpen() || dragMoved) return;
          this.setSubmerged(v, !v.submerged);
        });
      }
      this.setupDock();
      this.layout(this.scale.width, this.scale.height);
      const onResize = (size) => this.layout(size.width, size.height);
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.time.delayedCall(220, () => {
        ui.showConceptIfUnseen("buoyancy_displacement");
      });
    }
    setupDock() {
      ui.setDockContent(`
      <div class="dock-prompt" id="ch2-status"><strong>Buoyancy Lab:</strong> Tap or drag BOTH the <strong>Gold Bar</strong> and the <strong>Royal Crown</strong> into the water vessels to measure displacement!</div>
      <div style="display:flex;align-items:center;gap:8px;">
        <button id="ch2-dip-all" class="btn btn-azure btn-compact" type="button">Submerge Both</button>
        <button id="ch2-deduce" class="btn btn-primary btn-compact" type="button">Make Deduction</button>
      </div>
    `);
      const dock = ui.getDockElement();
      dock.querySelector("#ch2-dip-all")?.addEventListener("click", () => {
        if (ui.isModalOpen()) return;
        const anyUp = this.vessels.some((v) => !v.submerged);
        for (const v of this.vessels) {
          this.setSubmerged(v, anyUp);
        }
      });
      dock.querySelector("#ch2-deduce")?.addEventListener("click", () => {
        if (ui.isModalOpen()) return;
        const bothMeasured = this.vessels.every((v) => v.measuredOnce);
        if (!bothMeasured) {
          gameAudio.play("wrong");
          ui.showToast("Submerge BOTH the Pure Gold Bar and the Royal Crown first to compare water levels!", 2600);
          return;
        }
        gameAudio.play("click");
        ui.openBuoyancyDeduction(() => {
          gameState.awardBadge("crown_detective", 150);
        });
      });
    }
    setSubmerged(v, submerged) {
      const changed = v.submerged !== submerged;
      v.submerged = submerged;
      if (submerged) {
        v.measuredOnce = true;
      }
      this.tweens.killTweensOf(v.sprite);
      this.tweens.add({
        targets: v.sprite,
        y: submerged ? v.submergedY : v.homeY,
        duration: 360,
        ease: "Back.easeOut"
      });
      if (changed) {
        gameAudio.play("splash", { volume: submerged ? 0.72 : 0.45, rate: submerged ? 1 : 1.25 });
        if (submerged) {
          this.spawnSplash(v.x, v.y + v.h * 0.44);
        }
      }
      this.updateDockStatus();
    }
    spawnSplash(cx, waterY) {
      for (let i = 0; i < 14; i++) {
        this.drops.push({
          x: cx + import_phaser3.default.Math.Between(-36, 36),
          y: waterY,
          vx: import_phaser3.default.Math.FloatBetween(-95, 95),
          vy: import_phaser3.default.Math.FloatBetween(-160, -65),
          r: import_phaser3.default.Math.FloatBetween(3, 6),
          life: 0.65
        });
      }
    }
    updateDockStatus() {
      const statusEl = document.getElementById("ch2-status");
      const dipBtn = document.getElementById("ch2-dip-all");
      const dedBtn = document.getElementById("ch2-deduce");
      if (!statusEl || !dipBtn || !dedBtn) return;
      const allDown = this.vessels.every((v) => v.submerged);
      dipBtn.textContent = allDown ? "Lift Both" : "Submerge Both";
      const bothMeasured = this.vessels.every((v) => v.measuredOnce);
      if (bothMeasured) {
        statusEl.innerHTML = `<strong>Measured!</strong> Gold: <strong>+52 mL</strong> vs. Crown: <strong>+74 mL</strong>. Tap <strong>Make Deduction</strong> to solve the mystery!`;
        dedBtn.classList.add("btn-olive");
        dedBtn.classList.remove("btn-primary");
      } else {
        const remaining = this.vessels.find((v) => !v.measuredOnce)?.label ?? "object";
        statusEl.innerHTML = `<strong>Keep Testing:</strong> Now lower the <strong>${remaining}</strong> into its vessel to compare water levels!`;
      }
    }
    layout(w, h) {
      if (!this.bg) return;
      const scale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);
      const isPortrait = h > w * 1.05;
      const topSafe = isPortrait ? 104 : 76;
      const bottomSafe = isPortrait ? 132 : 98;
      const usableH = Math.max(240, h - topSafe - bottomSafe);
      this.labels.balanceBanner.setPosition(w * 0.5, topSafe + 16).setFontSize(w < 640 ? 11 : 14);
      const vesselW = Math.min(200, Math.max(122, w * (isPortrait ? 0.38 : 0.22)));
      const vesselH = Math.min(240, Math.max(150, usableH * 0.54));
      const vesselTopY = topSafe + usableH - vesselH - 28;
      const spread = Math.min(w * 0.25, vesselW * 0.85 + 48);
      const xs = [w * 0.5 - spread, w * 0.5 + spread];
      this.vessels.forEach((v, idx) => {
        v.x = xs[idx];
        v.y = vesselTopY;
        v.w = vesselW;
        v.h = vesselH;
        v.homeY = vesselTopY - Math.min(54, usableH * 0.16);
        v.submergedY = vesselTopY + vesselH * 0.68;
        const targetSpriteW = Math.min(vesselW * 0.68, 114);
        const spScale = targetSpriteW / v.sprite.width;
        v.sprite.setScale(spScale);
        v.sprite.setPosition(v.x, v.submerged ? v.submergedY : v.homeY);
        v.sprite.setDepth(5);
      });
      this.labels.goldTitle.setPosition(xs[0], vesselTopY + vesselH + 16).setFontSize(w < 640 ? 13 : 16);
      this.labels.crownTitle.setPosition(xs[1], vesselTopY + vesselH + 16).setFontSize(w < 640 ? 13 : 16);
      this.labels.goldReadout.setPosition(xs[0], vesselTopY + 26).setFontSize(w < 640 ? 14 : 17);
      this.labels.crownReadout.setPosition(xs[1], vesselTopY + 26).setFontSize(w < 640 ? 14 : 17);
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      for (const v of this.vessels) {
        const targetMl = v.submerged ? v.baseMl + v.displacedMl : v.baseMl;
        v.currentMl = import_phaser3.default.Math.Linear(v.currentMl, targetMl, Math.min(1, dt * 8));
      }
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i];
        d.vy += 420 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.life -= dt;
        if (d.life <= 0) this.drops.splice(i, 1);
      }
      this.drawLab();
    }
    drawLab() {
      this.matGfx.clear();
      this.gfx.clear();
      if (this.vessels.length === 2) {
        const leftV = this.vessels[0];
        const rightV = this.vessels[1];
        const pad = 28;
        const boxX = leftV.x - leftV.w * 0.5 - pad;
        const boxY = leftV.homeY - 46;
        const boxW = rightV.x + rightV.w * 0.5 + pad - boxX;
        const boxH = leftV.y + leftV.h + 44 - boxY;
        this.matGfx.fillStyle(16380381, 0.86);
        this.matGfx.fillRoundedRect(boxX, boxY, boxW, boxH, 16);
        this.matGfx.lineStyle(2.5, 10910791, 0.95);
        this.matGfx.strokeRoundedRect(boxX, boxY, boxW, boxH, 16);
      }
      for (const v of this.vessels) {
        const left = v.x - v.w * 0.5;
        const top = v.y;
        const bot = v.y + v.h;
        this.matGfx.lineStyle(2.5, 11895338, 0.95);
        this.matGfx.lineBetween(v.x, v.homeY - 36, v.x, v.sprite.y);
        this.matGfx.fillStyle(13210156, 1);
        this.matGfx.fillCircle(v.x, v.homeY - 36, 5);
        const mlToY = (ml) => {
          const t = import_phaser3.default.Math.Clamp((ml - 100) / 150, 0, 1);
          return import_phaser3.default.Math.Linear(bot - 12, top + 28, t);
        };
        const waterTopY = mlToY(v.currentMl);
        const baseLineY = mlToY(v.baseMl);
        this.gfx.fillStyle(2655413, 0.44);
        this.gfx.fillRect(left + 4, waterTopY, v.w - 8, bot - waterTopY - 3);
        this.gfx.lineStyle(3, 7327999, 0.95);
        this.gfx.beginPath();
        const segs = 12;
        for (let i = 0; i <= segs; i++) {
          const px = left + 4 + (v.w - 8) * i / segs;
          const py = waterTopY + Math.sin(this.elapsed * 4 + i * 0.8 + (v.id === "crown" ? 2 : 0)) * 2.2;
          if (i === 0) this.gfx.moveTo(px, py);
          else this.gfx.lineTo(px, py);
        }
        this.gfx.strokePath();
        if (v.currentMl > v.baseMl + 2) {
          this.gfx.lineStyle(1.5, 12077873, 0.85);
          for (let sx = left + 8; sx < left + v.w - 10; sx += 10) {
            this.gfx.lineBetween(sx, baseLineY, sx + 5, baseLineY);
          }
        }
        this.gfx.lineStyle(3.5, 6048054, 0.95);
        this.gfx.strokeRoundedRect(left, top, v.w, v.h, { tl: 4, tr: 4, bl: 12, br: 12 });
        for (const mark of [100, 150, 200, 250]) {
          const my = mlToY(mark);
          this.gfx.lineStyle(mark === 150 ? 2.5 : 1.5, 6048054, 0.75);
          this.gfx.lineBetween(left + 4, my, left + 18, my);
          this.gfx.lineBetween(left + v.w - 18, my, left + v.w - 4, my);
        }
        const shownMl = Math.round(v.currentMl);
        const diff = shownMl - v.baseMl;
        const readoutText = diff > 0 ? `${shownMl} mL (+${diff})` : `${shownMl} mL`;
        const readoutObj = v.id === "gold" ? this.labels.goldReadout : this.labels.crownReadout;
        readoutObj.setText(readoutText);
        readoutObj.setColor(diff > 60 ? "#8f3520" : diff > 0 ? "#2f5c1e" : "#184a68");
      }
      for (const d of this.drops) {
        this.gfx.fillStyle(7327999, import_phaser3.default.Math.Clamp(d.life * 1.4, 0, 1));
        this.gfx.fillCircle(d.x, d.y, d.r);
      }
    }
  };

  // src/scenes/Chapter3Scene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var Chapter3Scene = class extends import_phaser4.default.Scene {
    bg;
    gfx;
    scrollSprite;
    scrollTitleText;
    scrollExcerptText;
    progressText;
    wingSlots = [];
    currentIndex = 0;
    homeX = 0;
    homeY = 0;
    cardRect = new import_phaser4.default.Geom.Rectangle(0, 0, 420, 170);
    completed = false;
    dragging = false;
    constructor() {
      super({ key: "Chapter3Scene" });
    }
    create() {
      this.currentIndex = 0;
      this.completed = false;
      this.dragging = false;
      this.wingSlots = [];
      this.bg = this.add.image(0, 0, "bg_library").setOrigin(0.5);
      this.gfx = this.add.graphics();
      this.progressText = this.add.text(0, 0, "Scroll 1 of 6", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#184a68",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.scrollTitleText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "22px",
        color: "#5a2415",
        fontStyle: "bold",
        align: "center"
      }).setOrigin(0.5);
      this.scrollExcerptText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#2c2117",
        align: "center",
        wordWrap: { width: 420 }
      }).setOrigin(0.5);
      const wings = ["astronomy", "physics", "geography"];
      for (const wing of wings) {
        const meta = LIBRARY_WINGS[wing];
        const zone = this.add.zone(0, 0, 200, 120).setInteractive({ cursor: "pointer" });
        const titleText = this.add.text(0, 0, meta.name, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "18px",
          color: "#fffaf0",
          fontStyle: "bold",
          align: "center"
        }).setOrigin(0.5);
        const descText = this.add.text(0, 0, meta.desc, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#2c2117",
          align: "center",
          wordWrap: { width: 180 }
        }).setOrigin(0.5);
        const countText = this.add.text(0, 0, "0 / 2 scrolls", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#5c4936",
          fontStyle: "bold"
        }).setOrigin(0.5);
        const slot = {
          wing,
          rect: new import_phaser4.default.Geom.Rectangle(),
          zone,
          titleText,
          descText,
          countText,
          count: 0,
          hovered: false
        };
        zone.on("pointerover", () => {
          slot.hovered = true;
        });
        zone.on("pointerout", () => {
          slot.hovered = false;
        });
        zone.on("pointerdown", () => {
          if (ui.isModalOpen() || this.completed) return;
          this.attemptCatalog(wing);
        });
        this.wingSlots.push(slot);
      }
      this.scrollSprite = this.add.image(0, 0, "scroll_rolled").setOrigin(0.5).setDepth(12).setInteractive({ cursor: "grab", draggable: true });
      this.scrollSprite.on("dragstart", () => {
        if (ui.isModalOpen() || this.completed) return;
        this.dragging = true;
        gameAudio.play("scroll", { volume: 0.55 });
      });
      this.scrollSprite.on("drag", (_pointer, dragX, dragY) => {
        if (!this.dragging || ui.isModalOpen()) return;
        this.scrollSprite.setPosition(dragX, dragY);
        for (const s of this.wingSlots) {
          s.hovered = s.rect.contains(dragX, dragY);
        }
      });
      this.scrollSprite.on("dragend", () => {
        if (!this.dragging) return;
        this.dragging = false;
        const hit = this.wingSlots.find((s) => s.rect.contains(this.scrollSprite.x, this.scrollSprite.y));
        for (const s of this.wingSlots) s.hovered = false;
        if (hit) {
          this.attemptCatalog(hit.wing);
        } else {
          this.snapScrollHome();
        }
      });
      this.setupDock();
      this.layout(this.scale.width, this.scale.height);
      this.loadCurrentScroll(true);
      const onResize = (size) => this.layout(size.width, size.height);
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.time.delayedCall(220, () => {
        ui.showConceptIfUnseen("library_classification");
      });
    }
    setupDock() {
      ui.setDockContent(`
      <div class="dock-prompt" id="ch3-status"><strong>Great Library:</strong> Read the scroll's clue, then <strong>drag the scroll</strong> or <strong>tap the matching Library Wing</strong> below!</div>
      <button id="ch3-hint" class="btn btn-compact" type="button">Clue Hint</button>
    `);
      ui.getDockElement().querySelector("#ch3-hint")?.addEventListener("click", () => {
        if (ui.isModalOpen() || this.completed) return;
        const item = LIBRARY_SCROLLS[this.currentIndex];
        if (item) {
          gameAudio.play("click");
          ui.showToast(item.hint, 3400);
        }
      });
    }
    loadCurrentScroll(immediate = false) {
      if (this.currentIndex >= LIBRARY_SCROLLS.length) {
        this.completed = true;
        this.scrollSprite.setVisible(false);
        this.progressText.setText("All 6 Scrolls Cataloged!");
        this.scrollTitleText.setText("Great Library Catalog Complete");
        this.scrollExcerptText.setText("Every scientific discovery is organized and ready for future scholars.");
        return;
      }
      const item = LIBRARY_SCROLLS[this.currentIndex];
      this.progressText.setText(`Scroll ${this.currentIndex + 1} of ${LIBRARY_SCROLLS.length}`);
      this.scrollTitleText.setText(item.title);
      this.scrollExcerptText.setText(item.excerpt);
      this.scrollSprite.setVisible(true);
      if (immediate) {
        this.tweens.killTweensOf(this.scrollSprite);
        this.scrollSprite.setPosition(this.homeX, this.homeY);
      } else {
        this.snapScrollHome();
      }
    }
    snapScrollHome() {
      this.tweens.killTweensOf(this.scrollSprite);
      this.tweens.add({
        targets: this.scrollSprite,
        x: this.homeX,
        y: this.homeY,
        duration: 240,
        ease: "Back.easeOut"
      });
    }
    attemptCatalog(chosenWing) {
      const item = LIBRARY_SCROLLS[this.currentIndex];
      if (!item) return;
      if (item.wing === chosenWing) {
        gameAudio.play("chime");
        const slot = this.wingSlots.find((s) => s.wing === chosenWing);
        if (slot) {
          slot.count += 1;
          slot.countText.setText(`${slot.count} / 2 scrolls`);
        }
        gameState.addScore(25);
        ui.showToast(item.learnedNote, 2600);
        if (slot) {
          this.tweens.killTweensOf(this.scrollSprite);
          this.tweens.add({
            targets: this.scrollSprite,
            x: slot.rect.centerX,
            y: slot.rect.centerY,
            scale: 0.25,
            alpha: 0,
            duration: 240,
            onComplete: () => {
              this.currentIndex += 1;
              const targetScale = Math.min(130 / this.scrollSprite.width, 0.56);
              this.scrollSprite.setAlpha(1).setScale(targetScale);
              this.loadCurrentScroll();
              if (this.currentIndex >= LIBRARY_SCROLLS.length) {
                gameAudio.play("badge");
                gameState.awardBadge("master_librarian", 150);
                this.time.delayedCall(380, () => ui.openLibraryComplete());
              }
            }
          });
        }
      } else {
        gameAudio.play("wrong");
        ui.showToast(item.hint, 3200);
        this.snapScrollHome();
      }
    }
    layout(w, h) {
      if (!this.bg) return;
      const scale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);
      const isPortrait = h > w * 1.05;
      const topSafe = isPortrait ? 104 : 76;
      const bottomSafe = isPortrait ? 124 : 94;
      const usableH = Math.max(260, h - topSafe - bottomSafe);
      const padX = Math.max(14, w * 0.04);
      const cardW = Math.min(620, w - padX * 2);
      const cardH = Math.min(190, usableH * (isPortrait ? 0.36 : 0.44));
      const cardX = (w - cardW) * 0.5;
      const cardY = topSafe + 8;
      this.cardRect.setTo(cardX, cardY, cardW, cardH);
      this.progressText.setPosition(w * 0.5, cardY + 18).setFontSize(w < 540 ? 12 : 14);
      this.scrollTitleText.setPosition(w * 0.5, cardY + 46).setFontSize(w < 540 ? 17 : 21);
      this.scrollExcerptText.setPosition(w * 0.5, cardY + 92).setFontSize(w < 540 ? 13 : 15).setWordWrapWidth(cardW - 36);
      this.homeX = w * 0.5;
      this.homeY = cardY + cardH - 26;
      const scrollScale = Math.min(130 / this.scrollSprite.width, w < 540 ? 0.42 : 0.54);
      this.scrollSprite.setScale(scrollScale);
      if (!this.dragging) {
        this.scrollSprite.setPosition(this.homeX, this.homeY);
      }
      const wingsTopY = cardY + cardH + (isPortrait ? 20 : 28);
      const wingsAvailH = Math.max(116, topSafe + usableH - wingsTopY - 8);
      if (isPortrait) {
        const slotH = Math.min(92, (wingsAvailH - 16) / 3);
        const slotW = w - padX * 2;
        this.wingSlots.forEach((s, i) => {
          const sy = wingsTopY + i * (slotH + 8);
          s.rect.setTo(padX, sy, slotW, slotH);
          s.zone.setPosition(s.rect.centerX, s.rect.centerY).setSize(slotW, slotH);
          s.titleText.setPosition(s.rect.centerX, sy + 20).setFontSize(15);
          s.descText.setPosition(s.rect.centerX, sy + 48).setFontSize(12).setWordWrapWidth(slotW - 24);
          s.countText.setPosition(s.rect.centerX, sy + slotH - 14).setFontSize(12);
        });
      } else {
        const gap = 16;
        const slotW = Math.min(280, (w - padX * 2 - gap * 2) / 3);
        const totalW = slotW * 3 + gap * 2;
        const startX = (w - totalW) * 0.5;
        const slotH = Math.min(176, wingsAvailH);
        this.wingSlots.forEach((s, i) => {
          const sx = startX + i * (slotW + gap);
          s.rect.setTo(sx, wingsTopY, slotW, slotH);
          s.zone.setPosition(s.rect.centerX, s.rect.centerY).setSize(slotW, slotH);
          s.titleText.setPosition(s.rect.centerX, wingsTopY + 24).setFontSize(w < 860 ? 14 : 17);
          s.descText.setPosition(s.rect.centerX, wingsTopY + slotH * 0.55).setFontSize(w < 860 ? 11 : 13).setWordWrapWidth(slotW - 22);
          s.countText.setPosition(s.rect.centerX, wingsTopY + slotH - 20).setFontSize(13);
        });
      }
    }
    update() {
      this.gfx.clear();
      this.gfx.fillStyle(16512226, 0.94);
      this.gfx.fillRoundedRect(this.cardRect.x, this.cardRect.y, this.cardRect.width, this.cardRect.height, 14);
      this.gfx.lineStyle(2.5, 10910791, 1);
      this.gfx.strokeRoundedRect(this.cardRect.x, this.cardRect.y, this.cardRect.width, this.cardRect.height, 14);
      for (const s of this.wingSlots) {
        const meta = LIBRARY_WINGS[s.wing];
        const r = s.rect;
        this.gfx.fillStyle(s.hovered ? 16775391 : 16248534, 0.94);
        this.gfx.fillRoundedRect(r.x, r.y, r.width, r.height, 14);
        const headerH = r.height < 100 ? 34 : 44;
        this.gfx.fillStyle(meta.color, 0.95);
        this.gfx.fillRoundedRect(r.x, r.y, r.width, headerH, { tl: 14, tr: 14, bl: 0, br: 0 });
        this.gfx.lineStyle(s.hovered ? 3.5 : 2.5, s.hovered ? 14258710 : 9399104, 1);
        this.gfx.strokeRoundedRect(r.x, r.y, r.width, r.height, 14);
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser5.default.Scene {
    bg;
    geoGfx;
    motes = [];
    elapsed = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    create() {
      this.elapsed = 0;
      this.bg = this.add.image(0, 0, "bg_alexandria").setOrigin(0.5);
      this.geoGfx = this.add.graphics();
      this.motes = Array.from({ length: 34 }, (_, i) => ({
        x: i * 97 % 100 / 100,
        y: i * 53 % 100 / 100,
        r: 2 + i % 4,
        speedY: 8e-3 + i % 5 * 3e-3,
        drift: 4e-3 + i % 3 * 2e-3,
        phase: i * 0.7,
        alpha: 0.25 + i % 4 * 0.14
      }));
      this.layout(this.scale.width, this.scale.height);
      const onResize = (size) => this.layout(size.width, size.height);
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
    }
    layout(w, h) {
      if (!this.bg) return;
      const scale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      const cx = w * 0.5;
      const cy = h * 0.42;
      const radius = Math.min(w, h) * 0.36;
      this.geoGfx.clear();
      this.geoGfx.lineStyle(2, 13210156, 0.32);
      this.geoGfx.strokeCircle(cx, cy, radius);
      this.geoGfx.lineStyle(1.5, 12077873, 0.22);
      this.geoGfx.strokeCircle(cx, cy, radius * 0.84);
      const tickCount = 36;
      for (let i = 0; i < tickCount; i++) {
        const a = i / tickCount * Math.PI * 2 + this.elapsed * 0.08;
        const inner = i % 3 === 0 ? radius * 0.91 : radius * 0.95;
        this.geoGfx.lineStyle(i % 3 === 0 ? 2 : 1, 13210156, 0.34);
        this.geoGfx.lineBetween(
          cx + Math.cos(a) * inner,
          cy + Math.sin(a) * inner,
          cx + Math.cos(a) * radius,
          cy + Math.sin(a) * radius
        );
      }
      for (const m of this.motes) {
        m.y -= m.speedY * dt;
        if (m.y < -0.05) m.y = 1.05;
        const mx = (m.x + Math.sin(this.elapsed * 0.7 + m.phase) * m.drift) * w;
        const my = m.y * h;
        this.geoGfx.fillStyle(16773566, m.alpha);
        this.geoGfx.fillCircle(mx, my, m.r);
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const config = {
      type: import_phaser6.default.AUTO,
      parent: "game-container",
      backgroundColor: "#e6d4b1",
      scale: {
        mode: import_phaser6.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [BootScene, TitleScene, Chapter1Scene, Chapter2Scene, Chapter3Scene]
    };
    const phaserGame = new import_phaser6.default.Game(config);
    const navigateToChapter = (chapter) => {
      const meta = CHAPTER_META[chapter];
      gameState.setScreen("playing");
      gameState.setChapter(chapter);
      ui.hideTitle();
      for (const key of ["TitleScene", "Chapter1Scene", "Chapter2Scene", "Chapter3Scene"]) {
        if (key !== meta.sceneKey && phaserGame.scene.isActive(key)) {
          phaserGame.scene.stop(key);
        }
      }
      phaserGame.scene.start(meta.sceneKey);
    };
    ui.bindCallbacks({
      onStart: () => {
        const targetChapter = gameState.data.currentChapter;
        navigateToChapter(targetChapter);
        if (!gameState.data.tutorialSeen) {
          ui.openTutorial(() => {
            ui.showConceptIfUnseen("shadow_angles");
          });
        }
      },
      onNavigateChapter: navigateToChapter
    });
    phaserGame.events.once(import_phaser6.default.Core.Events.READY, () => {
      const canvas = phaserGame.canvas;
      canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    });
    const stateProxy = {
      get screen() {
        return gameState.screen;
      },
      get chapter() {
        return gameState.data.currentChapter;
      },
      get score() {
        return gameState.data.score;
      },
      get lives() {
        return 3;
      },
      get badgesEarned() {
        return gameState.getBadgeCount();
      },
      get player() {
        return { x: Math.round(phaserGame.scale.width * 0.5), y: Math.round(phaserGame.scale.height * 0.5) };
      }
    };
    window.game = {
      state: stateProxy,
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          phaserGame.step(performance.now() + i * 16.666, 16.666);
        }
      },
      pause() {
        phaserGame.scene.getScenes(true).forEach((s) => phaserGame.scene.pause(s.scene.key));
      },
      resume() {
        phaserGame.scene.getScenes(false).forEach((s) => {
          if (phaserGame.scene.isPaused(s.scene.key)) {
            phaserGame.scene.resume(s.scene.key);
          }
        });
      },
      goToChapter: navigateToChapter
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTBqUGVUZy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvY29udGVudC50cyIsICIuLi9zcmMvc2NlbmVzL0Jvb3RTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3N0YXRlLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvc2NlbmVzL0NoYXB0ZXIxU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9DaGFwdGVyMlNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2hhcHRlcjNTY2VuZS50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENIQVBURVJfTUVUQSB9IGZyb20gJy4vY29udGVudCc7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgQ2hhcHRlcjFTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NoYXB0ZXIxU2NlbmUnO1xuaW1wb3J0IHsgQ2hhcHRlcjJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NoYXB0ZXIyU2NlbmUnO1xuaW1wb3J0IHsgQ2hhcHRlcjNTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NoYXB0ZXIzU2NlbmUnO1xuaW1wb3J0IHsgVGl0bGVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1RpdGxlU2NlbmUnO1xuaW1wb3J0IHsgZ2FtZVN0YXRlIH0gZnJvbSAnLi9zdGF0ZSc7XG5pbXBvcnQgeyBDaGFwdGVySWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IHVpIH0gZnJvbSAnLi91aSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgZ3JhY2VmdWxseSBpZiBmb250cyBBUEkgcmVqZWN0c1xuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZTZkNGIxJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgQ2hhcHRlcjFTY2VuZSwgQ2hhcHRlcjJTY2VuZSwgQ2hhcHRlcjNTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IG5hdmlnYXRlVG9DaGFwdGVyID0gKGNoYXB0ZXI6IENoYXB0ZXJJZCkgPT4ge1xuICAgIGNvbnN0IG1ldGEgPSBDSEFQVEVSX01FVEFbY2hhcHRlcl07XG4gICAgZ2FtZVN0YXRlLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIGdhbWVTdGF0ZS5zZXRDaGFwdGVyKGNoYXB0ZXIpO1xuICAgIHVpLmhpZGVUaXRsZSgpO1xuXG4gICAgLy8gU3RvcCBhbnkgb3RoZXIgYWN0aXZlIGdhbWVwbGF5L3RpdGxlIHNjZW5lcyBjbGVhbmx5IGJlZm9yZSBzdGFydGluZyB0YXJnZXQgY2hhcHRlclxuICAgIGZvciAoY29uc3Qga2V5IG9mIFsnVGl0bGVTY2VuZScsICdDaGFwdGVyMVNjZW5lJywgJ0NoYXB0ZXIyU2NlbmUnLCAnQ2hhcHRlcjNTY2VuZSddKSB7XG4gICAgICBpZiAoa2V5ICE9PSBtZXRhLnNjZW5lS2V5ICYmIHBoYXNlckdhbWUuc2NlbmUuaXNBY3RpdmUoa2V5KSkge1xuICAgICAgICBwaGFzZXJHYW1lLnNjZW5lLnN0b3Aoa2V5KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcGhhc2VyR2FtZS5zY2VuZS5zdGFydChtZXRhLnNjZW5lS2V5KTtcbiAgfTtcblxuICB1aS5iaW5kQ2FsbGJhY2tzKHtcbiAgICBvblN0YXJ0OiAoKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXRDaGFwdGVyID0gZ2FtZVN0YXRlLmRhdGEuY3VycmVudENoYXB0ZXI7XG4gICAgICBuYXZpZ2F0ZVRvQ2hhcHRlcih0YXJnZXRDaGFwdGVyKTtcbiAgICAgIGlmICghZ2FtZVN0YXRlLmRhdGEudHV0b3JpYWxTZWVuKSB7XG4gICAgICAgIHVpLm9wZW5UdXRvcmlhbCgoKSA9PiB7XG4gICAgICAgICAgdWkuc2hvd0NvbmNlcHRJZlVuc2Vlbignc2hhZG93X2FuZ2xlcycpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uTmF2aWdhdGVDaGFwdGVyOiBuYXZpZ2F0ZVRvQ2hhcHRlcixcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gcGhhc2VyR2FtZS5jYW52YXM7XG4gICAgY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyB0ZXN0aW5nICYgaW5zcGVjdGlvblxuICBjb25zdCBzdGF0ZVByb3h5ID0ge1xuICAgIGdldCBzY3JlZW4oKSB7XG4gICAgICByZXR1cm4gZ2FtZVN0YXRlLnNjcmVlbjtcbiAgICB9LFxuICAgIGdldCBjaGFwdGVyKCkge1xuICAgICAgcmV0dXJuIGdhbWVTdGF0ZS5kYXRhLmN1cnJlbnRDaGFwdGVyO1xuICAgIH0sXG4gICAgZ2V0IHNjb3JlKCkge1xuICAgICAgcmV0dXJuIGdhbWVTdGF0ZS5kYXRhLnNjb3JlO1xuICAgIH0sXG4gICAgZ2V0IGxpdmVzKCkge1xuICAgICAgcmV0dXJuIDM7XG4gICAgfSxcbiAgICBnZXQgYmFkZ2VzRWFybmVkKCkge1xuICAgICAgcmV0dXJuIGdhbWVTdGF0ZS5nZXRCYWRnZUNvdW50KCk7XG4gICAgfSxcbiAgICBnZXQgcGxheWVyKCkge1xuICAgICAgcmV0dXJuIHsgeDogTWF0aC5yb3VuZChwaGFzZXJHYW1lLnNjYWxlLndpZHRoICogMC41KSwgeTogTWF0aC5yb3VuZChwaGFzZXJHYW1lLnNjYWxlLmhlaWdodCAqIDAuNSkgfTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiBzdGF0ZVByb3h5LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBwaGFzZXJHYW1lLnN0ZXAocGVyZm9ybWFuY2Uubm93KCkgKyBpICogMTYuNjY2LCAxNi42NjYpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lcyh0cnVlKS5mb3JFYWNoKChzKSA9PiBwaGFzZXJHYW1lLnNjZW5lLnBhdXNlKHMuc2NlbmUua2V5KSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lcyhmYWxzZSkuZm9yRWFjaCgocykgPT4ge1xuICAgICAgICBpZiAocGhhc2VyR2FtZS5zY2VuZS5pc1BhdXNlZChzLnNjZW5lLmtleSkpIHtcbiAgICAgICAgICBwaGFzZXJHYW1lLnNjZW5lLnJlc3VtZShzLnNjZW5lLmtleSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0sXG4gICAgZ29Ub0NoYXB0ZXI6IG5hdmlnYXRlVG9DaGFwdGVyLFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCB7IEJhZGdlSW5mbywgQ2hhcHRlcklkLCBDb25jZXB0Q2FyZCwgTGlicmFyeVdpbmcsIFNjcm9sbEl0ZW0sIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0hBUFRFUl9NRVRBOiBSZWNvcmQ8XG4gIENoYXB0ZXJJZCxcbiAgeyBudW1iZXI6IG51bWJlcjsgdGl0bGU6IHN0cmluZzsgc3VidGl0bGU6IHN0cmluZzsgYmFkZ2VJZDogQmFkZ2VJbmZvWydpZCddOyBzY2VuZUtleTogc3RyaW5nIH1cbj4gPSB7XG4gIGNoYXB0ZXIxOiB7XG4gICAgbnVtYmVyOiAxLFxuICAgIHRpdGxlOiBcIkNoYXB0ZXIgMTogRXJhdG9zdGhlbmVzJyBTaGFkb3dcIixcbiAgICBzdWJ0aXRsZTogXCJDb21wYXJlIG5vb24gc2hhZG93cyBpbiBTeWVuZSBhbmQgQWxleGFuZHJpYSB0byBtZWFzdXJlIEVhcnRoJ3MgY2lyY3VtZmVyZW5jZS5cIixcbiAgICBiYWRnZUlkOiAnZWFydGhfbWVhc3VyZXInLFxuICAgIHNjZW5lS2V5OiAnQ2hhcHRlcjFTY2VuZScsXG4gIH0sXG4gIGNoYXB0ZXIyOiB7XG4gICAgbnVtYmVyOiAyLFxuICAgIHRpdGxlOiBcIkNoYXB0ZXIgMjogQXJjaGltZWRlcycgQnVveWFuY3kgQmF0aFwiLFxuICAgIHN1YnRpdGxlOiAnU3VibWVyZ2UgYSByb3lhbCBjcm93biBhbmQgcHVyZSBnb2xkIGJhciB0byBjb21wYXJlIHdhdGVyIGRpc3BsYWNlbWVudCBhbmQgZGVuc2l0eS4nLFxuICAgIGJhZGdlSWQ6ICdjcm93bl9kZXRlY3RpdmUnLFxuICAgIHNjZW5lS2V5OiAnQ2hhcHRlcjJTY2VuZScsXG4gIH0sXG4gIGNoYXB0ZXIzOiB7XG4gICAgbnVtYmVyOiAzLFxuICAgIHRpdGxlOiAnQ2hhcHRlciAzOiBUaGUgR3JlYXQgTGlicmFyeSBDYXRhbG9nJyxcbiAgICBzdWJ0aXRsZTogJ1NvcnQgaW5jb21pbmcgcGFweXJ1cyBzY3JvbGxzIGludG8gdGhlIEdyZWF0IExpYnJhcnkgd2luZ3MgdXNpbmcgc2NpZW50aWZpYyBjbHVlcy4nLFxuICAgIGJhZGdlSWQ6ICdtYXN0ZXJfbGlicmFyaWFuJyxcbiAgICBzY2VuZUtleTogJ0NoYXB0ZXIzU2NlbmUnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEJBREdFUzogQmFkZ2VJbmZvW10gPSBbXG4gIHtcbiAgICBpZDogJ2VhcnRoX21lYXN1cmVyJyxcbiAgICBuYW1lOiAnRWFydGggTWVhc3VyZXInLFxuICAgIGljb246ICdcdTI2MDAnLFxuICAgIGNoYXB0ZXI6ICdjaGFwdGVyMScsXG4gICAgZGVzY3JpcHRpb246IFwiQ2FsY3VsYXRlZCBFYXJ0aCdzIGNpcmN1bWZlcmVuY2Ugd2l0aGluIDIlIHVzaW5nIG5vb24gc2hhZG93cyBhbmQgZ2VvbWV0cnkuXCIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nyb3duX2RldGVjdGl2ZScsXG4gICAgbmFtZTogJ0Nyb3duIERldGVjdGl2ZScsXG4gICAgaWNvbjogJ1x1MjY1QicsXG4gICAgY2hhcHRlcjogJ2NoYXB0ZXIyJyxcbiAgICBkZXNjcmlwdGlvbjogJ1VzZWQgd2F0ZXIgZGlzcGxhY2VtZW50IGFuZCBkZW5zaXR5IHRvIHVuY292ZXIgc2lsdmVyIGluc2lkZSBhIGdvbGRlbiBjcm93bi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXN0ZXJfbGlicmFyaWFuJyxcbiAgICBuYW1lOiAnTWFzdGVyIExpYnJhcmlhbicsXG4gICAgaWNvbjogJ1x1RDgzRFx1RENEQycsXG4gICAgY2hhcHRlcjogJ2NoYXB0ZXIzJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NsYXNzaWZpZWQgYW5jaWVudCBzY2llbnRpZmljIHNjcm9sbHMgaW50byB0aGUgR3JlYXQgTGlicmFyeSBvZiBBbGV4YW5kcmlhLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGFnOiAnV2VsY29tZSwgTmF0dXJhbCBQaGlsb3NvcGhlcicsXG4gICAgdGl0bGU6ICdNZWFzdXJlIHRoZSBXb3JsZCB3aXRoIEN1cmlvc2l0eScsXG4gICAgYm9keTogJ092ZXIgMiwyMDAgeWVhcnMgYWdvLCBzY2hvbGFycyBpbiBhbmNpZW50IEVneXB0IGFuZCBHcmVlY2UgcHJvdmVkIHlvdSBkbyBub3QgbmVlZCBzYXRlbGxpdGVzIG9yIGNvbXB1dGVycyB0byB1bmRlcnN0YW5kIHRoZSB1bml2ZXJzZVx1MjAxNGp1c3QgY2FyZWZ1bCBvYnNlcnZhdGlvbiwgc3RpY2tzLCBzaGFkb3dzLCBhbmQgd2F0ZXIhJyxcbiAgICB0aXA6ICdZb3VyIGdvYWwgaXMgdG8gY29tcGxldGUgMyBoYW5kcy1vbiBleHBlcmltZW50cyBhbmQgZWFybiBhbGwgMyBTY2hvbGFyIEJhZGdlcy4nLFxuICB9LFxuICB7XG4gICAgdGFnOiAnSG93IHRvIEludGVyYWN0JyxcbiAgICB0aXRsZTogJ0RyYWcsIFRhcCAmIE1lYXN1cmUnLFxuICAgIGJvZHk6ICdFYWNoIGxhYiBnaXZlcyB5b3UgcmVhbCBjbGFzc2ljYWwgaW5zdHJ1bWVudHMuIERyYWcgZ2xvd2luZyBnb2xkZW4gaGFuZGxlcyB0byBtZWFzdXJlIHNoYWRvdyBhbmdsZXMsIGRpcCBjcm93bnMgYW5kIGdvbGQgaW5nb3RzIGludG8gd2F0ZXIgdmVzc2VscywgYW5kIHNvcnQgcGFweXJ1cyBzY3JvbGxzIG9udG8gbGlicmFyeSBzaGVsdmVzLicsXG4gICAgdGlwOiAnUHJlZmVyIGJ1dHRvbnMgb3IgYSBwaG9uZSBzY3JlZW4/IEV2ZXJ5IGV4cGVyaW1lbnQgYWxzbyB3b3JrcyBzbW9vdGhseSB3aXRoIHNpbmdsZSB0YXBzIG9yIGFycm93IGtleXMhJyxcbiAgfSxcbiAge1xuICAgIHRhZzogJ0xlYXJuIGFzIFlvdSBFeHBsb3JlJyxcbiAgICB0aXRsZTogJ0NvbmNlcHQgR3VpZGVzICYgUmVhbC1Xb3JsZCBMaW5rcycsXG4gICAgYm9keTogJ1doZW5ldmVyIGEgbmV3IHNjaWVudGlmaWMgaWRlYSBhcHBlYXJzLCBhIHNob3J0IHBhcHlydXMgbm90ZSB3aWxsIGV4cGxhaW4gaXQgaW4gcGxhaW4sIGV2ZXJ5ZGF5IGxhbmd1YWdlIGFuZCBjb25uZWN0IGl0IHRvIG1vZGVybiBzY2llbmNlLicsXG4gICAgdGlwOiAnWW91IGNhbiBvcGVuIHRoZSBNYXAgb3IgR3VpZGUgYW55dGltZSBmcm9tIHRoZSB0b3AgYmFyLiBSZWFkeSB0byBiZWdpbiBpbiBTeWVuZSBhbmQgQWxleGFuZHJpYT8nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0Q2FyZD4gPSB7XG4gIHNoYWRvd19hbmdsZXM6IHtcbiAgICBpZDogJ3NoYWRvd19hbmdsZXMnLFxuICAgIHRhZzogJ0NoYXB0ZXIgMSBcdTIwMjIgR2VvbWV0cnkgJiBMaWdodCcsXG4gICAgdGl0bGU6ICdOb29uIFNoYWRvd3MgJiBQYXJhbGxlbCBTdW5iZWFtcycsXG4gICAgYm9keTogW1xuICAgICAgJ0JlY2F1c2UgdGhlIFN1biBpcyB2ZXJ5IGZhciBhd2F5LCBpdHMgbGlnaHQgcmF5cyByZWFjaCBFYXJ0aCBhbG1vc3QgY29tcGxldGVseSBwYXJhbGxlbFx1MjAxNGxpa2Ugc3RyYWlnaHQgcmFpbHJvYWQgdHJhY2tzLicsXG4gICAgICAnQXQgaGlnaCBub29uIG9uIHRoZSBzdW1tZXIgc29sc3RpY2UgaW4gU3llbmUsIHN1bmxpZ2h0IHNoaW5lcyBzdHJhaWdodCBkb3duIGEgZGVlcCB3ZWxsICgwXHUwMEIwIHNoYWRvdykuIFlldCBhdCB0aGUgZXhhY3Qgc2FtZSBtb21lbnQgaW4gQWxleGFuZHJpYSB0byB0aGUgbm9ydGgsIGEgdGFsbCBzdGljayBjYXN0cyBhIDcuMlx1MDBCMCBzaGFkb3cgYmVjYXVzZSBFYXJ0aCBjdXJ2ZXMhJyxcbiAgICBdLFxuICAgIHZvY2FiVGVybTogJ0dub21vbiAoTk9ILW1vbiknLFxuICAgIHZvY2FiRGVmOiAnQSB2ZXJ0aWNhbCBzdGljayBvciBwaWxsYXIgdXNlZCB0byBjYXN0IGEgc2hhZG93IGFuZCBtZWFzdXJlIHRoZSBhbmdsZSBvZiB0aGUgU3VuLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ01vZGVybiBHUFMgc2F0ZWxsaXRlcywgc29sYXItcGFuZWwgaW5zdGFsbGVycywgYW5kIGFyY2hpdGVjdHMgc3RpbGwgY2FsY3VsYXRlIHN1biBhbmdsZXMgdG8gbWFwIEVhcnRoIGFuZCBhaW0gc29sYXIgcGFuZWxzIGZvciBtYXhpbXVtIGVuZXJneS4nLFxuICB9LFxuICBjaXJjdW1mZXJlbmNlX3JhdGlvOiB7XG4gICAgaWQ6ICdjaXJjdW1mZXJlbmNlX3JhdGlvJyxcbiAgICB0YWc6ICdDaGFwdGVyIDEgXHUyMDIyIENpcmNsZSBSYXRpb3MnLFxuICAgIHRpdGxlOiAnRnJvbSBPbmUgU2xpY2UgdG8gdGhlIFdob2xlIFBsYW5ldCcsXG4gICAgYm9keTogW1xuICAgICAgJ0EgZnVsbCBjaXJjbGUgYXJvdW5kIEVhcnRoIGlzIDM2MFx1MDBCMC4gVGhlIDcuMlx1MDBCMCBzaGFkb3cgYW5nbGUgaW4gQWxleGFuZHJpYSBtYXRjaGVzIHRoZSBhbmdsZSBiZXR3ZWVuIFN5ZW5lIGFuZCBBbGV4YW5kcmlhIGF0IHRoZSBjZW50ZXIgb2YgRWFydGghJyxcbiAgICAgICdCeSBmaW5kaW5nIGhvdyBtYW55IDcuMlx1MDBCMCBzbGljZXMgZml0IGludG8gMzYwXHUwMEIwLCBhbmQgbXVsdGlwbHlpbmcgYnkgdGhlIHdhbGtlZCBkaXN0YW5jZSBiZXR3ZWVuIHRoZSB0d28gY2l0aWVzLCB3ZSBjYW4gbWVhc3VyZSB0aGUgZW50aXJlIHBsYW5ldC4nLFxuICAgIF0sXG4gICAgdm9jYWJUZXJtOiAnQ2lyY3VtZmVyZW5jZScsXG4gICAgdm9jYWJEZWY6ICdUaGUgdG90YWwgZGlzdGFuY2UgYWxsIHRoZSB3YXkgYXJvdW5kIHRoZSBvdXRzaWRlIG9mIGEgY2lyY2xlIG9yIHNwaGVyZS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdFbmdpbmVlcnMgdXNlIHRoaXMgZXhhY3Qgc2FtZSByYXRpbyBpZGVhIHdoZW5ldmVyIHRoZXkgc2NhbGUgYSBzbWFsbCBibHVlcHJpbnQgbWVhc3VyZW1lbnQgdXAgdG8gYnVpbGQgYnJpZGdlcywgdHJhY2tzLCBvciBzcGFjZWNyYWZ0IG9yYml0cy4nLFxuICB9LFxuICBidW95YW5jeV9kaXNwbGFjZW1lbnQ6IHtcbiAgICBpZDogJ2J1b3lhbmN5X2Rpc3BsYWNlbWVudCcsXG4gICAgdGFnOiAnQ2hhcHRlciAyIFx1MjAyMiBEZW5zaXR5ICYgV2F0ZXInLFxuICAgIHRpdGxlOiAnV2F0ZXIgRGlzcGxhY2VtZW50ICYgRGVuc2l0eScsXG4gICAgYm9keTogW1xuICAgICAgJ1doZW4geW91IGxvd2VyIGFuIG9iamVjdCBjb21wbGV0ZWx5IHVuZGVyd2F0ZXIsIGl0IHB1c2hlcyBhc2lkZSAoZGlzcGxhY2VzKSBhbiBhbW91bnQgb2Ygd2F0ZXIgZXF1YWwgdG8gaXRzIG93biB2b2x1bWVcdTIwMTR0aGUgc3BhY2UgaXQgdGFrZXMgdXAuJyxcbiAgICAgICdQdXJlIGdvbGQgaXMgdmVyeSBkZW5zZTogMSwwMDAgZ3JhbXMgb2YgZ29sZCBwYWNrcyBpbnRvIGEgc21hbGwgc3BhY2UuIFNpbHZlciBpcyBsZXNzIGRlbnNlLCBzbyAxLDAwMCBncmFtcyBvZiBzaWx2ZXIgdGFrZXMgdXAgTU9SRSBzcGFjZSBhbmQgcHVzaGVzIHRoZSB3YXRlciBsZXZlbCBoaWdoZXIhJyxcbiAgICBdLFxuICAgIHZvY2FiVGVybTogJ0Rpc3BsYWNlbWVudCcsXG4gICAgdm9jYWJEZWY6ICdUaGUgYW1vdW50IG9mIGxpcXVpZCBwdXNoZWQgb3V0IG9mIHRoZSB3YXkgd2hlbiBhbiBvYmplY3QgaXMgc3VibWVyZ2VkIGluIGl0LicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1NoaXBidWlsZGVycywgc3VibWFyaW5lIGVuZ2luZWVycywgYW5kIGNoZW1pc3RzIHVzZSBkaXNwbGFjZW1lbnQgYW5kIGRlbnNpdHkgZXZlcnkgZGF5IHRvIG1lYXN1cmUgaXJyZWd1bGFyIHNoYXBlcyBhbmQga2VlcCBnaWFudCBjYXJnbyBzaGlwcyBmbG9hdGluZyBzYWZlbHkuJyxcbiAgfSxcbiAgbGlicmFyeV9jbGFzc2lmaWNhdGlvbjoge1xuICAgIGlkOiAnbGlicmFyeV9jbGFzc2lmaWNhdGlvbicsXG4gICAgdGFnOiAnQ2hhcHRlciAzIFx1MjAyMiBJbmZvcm1hdGlvbiBTY2llbmNlJyxcbiAgICB0aXRsZTogJ0NhdGFsb2dpbmcgS25vd2xlZGdlIGluIHRoZSBHcmVhdCBMaWJyYXJ5JyxcbiAgICBib2R5OiBbXG4gICAgICAnVGhlIEdyZWF0IExpYnJhcnkgb2YgQWxleGFuZHJpYSBoZWxkIGh1bmRyZWRzIG9mIHRob3VzYW5kcyBvZiBwYXB5cnVzIHNjcm9sbHMuIFdpdGhvdXQgYW4gb3JnYW5pemVkIGNhdGFsb2csIG5vIHNjaG9sYXIgY291bGQgZXZlciBmaW5kIHRoZSBzY3JvbGwgdGhleSBuZWVkZWQhJyxcbiAgICAgICdSZWFkIGVhY2ggc2Nyb2xsXHUyMDE5cyBjbHVlIGFuZCBwbGFjZSBpdCBpbnRvIHRoZSBtYXRjaGluZyBMaWJyYXJ5IFdpbmc6IEFzdHJvbm9teSAmIEdlb21ldHJ5LCBQaHlzaWNzICYgTWVjaGFuaWNzLCBvciBHZW9ncmFwaHkgJiBOYXZpZ2F0aW9uLicsXG4gICAgXSxcbiAgICB2b2NhYlRlcm06ICdDbGFzc2lmaWNhdGlvbicsXG4gICAgdm9jYWJEZWY6ICdHcm91cGluZyBpdGVtcyBvciBpZGVhcyBieSBzaGFyZWQgdG9waWNzIHNvIGFueW9uZSBjYW4gbG9jYXRlIGFuZCBjb21wYXJlIHRoZW0gcXVpY2tseS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdBbmNpZW50IGxpYnJhcnkgY2F0YWxvZ3MgaW5zcGlyZWQgbW9kZXJuIHB1YmxpYyBsaWJyYXJpZXMgKGxpa2UgdGhlIERld2V5IERlY2ltYWwgU3lzdGVtKSBhbmQgdGhlIHNlYXJjaCBpbmRleGVzIHBvd2VyaW5nIHdlYnNpdGVzIGFuZCBkaWdpdGFsIGRhdGFiYXNlcyB0b2RheS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IExJQlJBUllfV0lOR1M6IFJlY29yZDxMaWJyYXJ5V2luZywgeyBuYW1lOiBzdHJpbmc7IHNob3J0TmFtZTogc3RyaW5nOyBjb2xvcjogbnVtYmVyOyBoZXg6IHN0cmluZzsgZGVzYzogc3RyaW5nIH0+ID0ge1xuICBhc3Ryb25vbXk6IHtcbiAgICBuYW1lOiAnQXN0cm9ub215ICYgR2VvbWV0cnknLFxuICAgIHNob3J0TmFtZTogJ0FzdHJvbm9teScsXG4gICAgY29sb3I6IDB4Yzk5MjJjLFxuICAgIGhleDogJyNiNTdkMTgnLFxuICAgIGRlc2M6ICdTdW4gYW5nbGVzLCBjaXJjbGVzLCBzdGFycyAmIHBsYW5ldGFyeSBtYXRoJyxcbiAgfSxcbiAgcGh5c2ljczoge1xuICAgIG5hbWU6ICdQaHlzaWNzICYgTWVjaGFuaWNzJyxcbiAgICBzaG9ydE5hbWU6ICdQaHlzaWNzJyxcbiAgICBjb2xvcjogMHgyMjY2OGQsXG4gICAgaGV4OiAnIzIyNjY4ZCcsXG4gICAgZGVzYzogJ1dhdGVyIGRpc3BsYWNlbWVudCwgZGVuc2l0eSwgYnVveWFuY3kgJiBsZXZlcnMnLFxuICB9LFxuICBnZW9ncmFwaHk6IHtcbiAgICBuYW1lOiAnR2VvZ3JhcGh5ICYgTmF2aWdhdGlvbicsXG4gICAgc2hvcnROYW1lOiAnR2VvZ3JhcGh5JyxcbiAgICBjb2xvcjogMHg0YzcwMzYsXG4gICAgaGV4OiAnIzRjNzAzNicsXG4gICAgZGVzYzogJ01hcHMsIGxhdGl0dWRlcywgc3RhZGlhIGRpc3RhbmNlcyAmIHNlYSByb3V0ZXMnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IExJQlJBUllfU0NST0xMUzogU2Nyb2xsSXRlbVtdID0gW1xuICB7XG4gICAgaWQ6ICdzY3JvbGxfZ25vbW9uJyxcbiAgICB0aXRsZTogJ09uIE5vb24gU2hhZG93cyAmIENpcmNsZXMnLFxuICAgIGV4Y2VycHQ6ICdcdTIwMUNBIDcuMi1kZWdyZWUgc2hhZG93IGlzIG9uZSBmaWZ0aWV0aCBvZiBhIDM2MC1kZWdyZWUgY2lyY2xlIGFyb3VuZCB0aGUgY3VydmVkIEVhcnRoLlx1MjAxRCcsXG4gICAgd2luZzogJ2FzdHJvbm9teScsXG4gICAgaGludDogJ0xvb2sgYXQgdGhlIGtleXdvcmRzOiBcdTIwMUM3LjItZGVncmVlIHNoYWRvd1x1MjAxRCBhbmQgXHUyMDFDMzYwLWRlZ3JlZSBjaXJjbGVcdTIwMURcdTIwMTR0aGF0IGlzIHB1cmUgZ2VvbWV0cnkgYW5kIHN1biBtZWFzdXJlbWVudCEnLFxuICAgIGxlYXJuZWROb3RlOiAnQ2F0YWxvZ2VkIGluIEFzdHJvbm9teSAmIEdlb21ldHJ5ISBTaGFkb3cgYW5nbGVzIGNvbm5lY3Qgc3VubGlnaHQgdG8gY2lyY2xlIGdlb21ldHJ5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Njcm9sbF9jcm93bicsXG4gICAgdGl0bGU6ICdPbiBGbG9hdGluZyBCb2RpZXMgJiBHb2xkJyxcbiAgICBleGNlcnB0OiAnXHUyMDFDU3VibWVyZ2VkIGluIGEgZnVsbCB2ZXNzZWwsIGEgbGVzcyBkZW5zZSBtZXRhbCBwdXNoZXMgYXNpZGUgYSBncmVhdGVyIHZvbHVtZSBvZiB3YXRlci5cdTIwMUQnLFxuICAgIHdpbmc6ICdwaHlzaWNzJyxcbiAgICBoaW50OiAnVGhpbmsgYWJvdXQgd2hpY2ggd2luZyBzdHVkaWVzIHdhdGVyIGRpc3BsYWNlbWVudCwgdm9sdW1lLCBhbmQgZGVuc2l0eS4nLFxuICAgIGxlYXJuZWROb3RlOiAnQ2F0YWxvZ2VkIGluIFBoeXNpY3MgJiBNZWNoYW5pY3MhIERpc3BsYWNlbWVudCBtZWFzdXJlcyB2b2x1bWUgZXZlbiBmb3IgaXJyZWd1bGFyIHNoYXBlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzY3JvbGxfc3RhZGlhJyxcbiAgICB0aXRsZTogJ1RoZSBOaWxlIFN1cnZleTogU3llbmUgdG8gQWxleGFuZHJpYScsXG4gICAgZXhjZXJwdDogJ1x1MjAxQ1RyYWluZWQgcGFjZXJzIGNvdW50ZWQgNSwwMDAgc3RhZGlhIGFsb25nIHRoZSBub3J0aFx1MjAxM3NvdXRoIHJvYWQgYmV0d2VlbiB0aGUgdHdvIGNpdGllcy5cdTIwMUQnLFxuICAgIHdpbmc6ICdnZW9ncmFwaHknLFxuICAgIGhpbnQ6ICdEaXN0YW5jZXMgYmV0d2VlbiBjaXRpZXMgYW5kIG5vcnRoXHUyMDEzc291dGggcm91dGVzIGJlbG9uZyB3aXRoIG1hcHMgYW5kIHRyYXZlbCEnLFxuICAgIGxlYXJuZWROb3RlOiAnQ2F0YWxvZ2VkIGluIEdlb2dyYXBoeSAmIE5hdmlnYXRpb24hIEVyYXRvc3RoZW5lcyBldmVuIGNvaW5lZCB0aGUgd29yZCBcdTIwMUNnZW9ncmFwaHkuXHUyMDFEJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Nyb2xsX2xldmVyJyxcbiAgICB0aXRsZTogJ1RyZWF0aXNlIG9uIExldmVycyAmIFB1bGxleXMnLFxuICAgIGV4Y2VycHQ6ICdcdTIwMUNHaXZlIG1lIGEgcGxhY2UgdG8gc3RhbmQgYW5kIGEgbG9uZyBlbm91Z2ggYmVhbSwgYW5kIEkgY2FuIGxpZnQgYSBoZWF2eSBzaGlwIHdpdGggc21hbGwgZm9yY2UuXHUyMDFEJyxcbiAgICB3aW5nOiAncGh5c2ljcycsXG4gICAgaGludDogJ0xldmVycywgcHVsbGV5cywgYW5kIGZvcmNlcyBhcmUgY2xhc3NpYyB0b29scyBvZiBNZWNoYW5pY3MhJyxcbiAgICBsZWFybmVkTm90ZTogJ0NhdGFsb2dlZCBpbiBQaHlzaWNzICYgTWVjaGFuaWNzISBTaW1wbGUgbWFjaGluZXMgbXVsdGlwbHkgaHVtYW4gZWZmb3J0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Njcm9sbF9ub3J0aF9zdGFyJyxcbiAgICB0aXRsZTogJ1NhaWxpbmcgYnkgTmlnaHQgQ29uc3RlbGxhdGlvbnMnLFxuICAgIGV4Y2VycHQ6ICdcdTIwMUNXaGVuIGRlc2VydCBkdXN0IG9yIG9wZW4gc2VhIGhpZGVzIHRoZSBzaG9yZSwgbm9ydGhlcm4gc3RhcnMga2VlcCB0cmF2ZWxlcnMgaGVhZGluZyB0cnVlIG5vcnRoLlx1MjAxRCcsXG4gICAgd2luZzogJ2dlb2dyYXBoeScsXG4gICAgaGludDogJ1VzaW5nIGxhbmRtYXJrcyBvciBub3J0aGVybiBoZWFkaW5ncyB0byBmaW5kIHlvdXIgcm91dGUgYWNyb3NzIHNlYSBhbmQgZGVzZXJ0IGlzIE5hdmlnYXRpb24hJyxcbiAgICBsZWFybmVkTm90ZTogJ0NhdGFsb2dlZCBpbiBHZW9ncmFwaHkgJiBOYXZpZ2F0aW9uISBBbmNpZW50IHRyYXZlbGVycyBtYXBwZWQgcm91dGVzIGJ5IHNreSBhbmQgY29hc3QuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Nyb2xsX3dlbGwnLFxuICAgIHRpdGxlOiAnVGhlIFN1bW1lciBTb2xzdGljZSBXZWxsJyxcbiAgICBleGNlcnB0OiAnXHUyMDFDT24gdGhlIGxvbmdlc3QgZGF5IG9mIHRoZSB5ZWFyLCB0aGUgU3VuIHN0YW5kcyBkaXJlY3RseSBvdmVyaGVhZCBhdCB0aGUgVHJvcGljLCBjYXN0aW5nIHplcm8gc2hhZG93Llx1MjAxRCcsXG4gICAgd2luZzogJ2FzdHJvbm9teScsXG4gICAgaGludDogJ1RoZSBzdW1tZXIgc29sc3RpY2UgYW5kIHRoZSBTdW5cdTIwMTlzIG92ZXJoZWFkIHBhdGggYmVsb25nIGluIEFzdHJvbm9teSAmIEdlb21ldHJ5IScsXG4gICAgbGVhcm5lZE5vdGU6ICdDYXRhbG9nZWQgaW4gQXN0cm9ub215ICYgR2VvbWV0cnkhIEtub3dpbmcgdGhlIHNvbHN0aWNlIHRpbWluZyBtYWRlIHRoZSBFYXJ0aCBtZWFzdXJlbWVudCBwb3NzaWJsZS4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnYW1lU3RhdGUgfSBmcm9tICcuLi9zdGF0ZSc7XG5pbXBvcnQgeyB1aSB9IGZyb20gJy4uL3VpJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19hbGV4YW5kcmlhJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9hbGV4YW5kcmlhX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfYmF0aGhvdXNlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iYXRoaG91c2VfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19saWJyYXJ5JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9saWJyYXJ5X2JnLnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLmltYWdlKCdwaGlsb3NvcGhlcicsICdhc3NldHMvc3ByaXRlcy9waGlsb3NvcGhlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nyb3duJywgJ2Fzc2V0cy9zcHJpdGVzL2Nyb3duLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ29sZF9iYXInLCAnYXNzZXRzL3Nwcml0ZXMvZ29sZF9iYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzY3JvbGxfcm9sbGVkJywgJ2Fzc2V0cy9zcHJpdGVzL3Njcm9sbF9yb2xsZWQucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdm9pZCBnYW1lQXVkaW8uaW5pdCgpO1xuICAgIHZvaWQgZ2FtZVN0YXRlLmh5ZHJhdGUoKS50aGVuKCgpID0+IHtcbiAgICAgIHVpLnNldFJlYWR5KCk7XG4gICAgfSk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPSAndGljaycgfCAnY2xpY2snIHwgJ3NwbGFzaCcgfCAnc2Nyb2xsJyB8ICdjaGltZScgfCAnYmFkZ2UnIHwgJ3dyb25nJztcblxuY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc2hhZG93c19hbGV4YW5kcmlhX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX21lZGl0ZXJyYW5lYW4ubXAzJyxcbiAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgc3BsYXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9zcGxhc2gud2F2JyxcbiAgICAgIHNjcm9sbDogJ2Fzc2V0cy9hdWRpby9zZnhfc2Nyb2xsLndhdicsXG4gICAgICBjaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2hpbWUud2F2JyxcbiAgICAgIGJhZGdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9iYWRnZS53YXYnLFxuICAgICAgd3Jvbmc6ICdhc3NldHMvYXVkaW8vc2Z4X3dyb25nLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlcjsgbWluR2FwTXM/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVBdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUsIGRlbGV0ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBCYWRnZUlkLCBDaGFwdGVySWQsIEdhbWVTYXZlRGF0YSwgU2NyZWVuTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdzaGFkb3dzX2FsZXhhbmRyaWFfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IEdhbWVTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdHV0b3JpYWxTZWVuOiBmYWxzZSxcbiAgY3VycmVudENoYXB0ZXI6ICdjaGFwdGVyMScsXG4gIGJhZGdlczoge1xuICAgIGVhcnRoX21lYXN1cmVyOiBmYWxzZSxcbiAgICBjcm93bl9kZXRlY3RpdmU6IGZhbHNlLFxuICAgIG1hc3Rlcl9saWJyYXJpYW46IGZhbHNlLFxuICB9LFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICBzY29yZTogMCxcbn07XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBHYW1lU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JykgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxHYW1lU2F2ZURhdGE+O1xuICBjb25zdCB2YWxpZENoYXB0ZXJzOiBDaGFwdGVySWRbXSA9IFsnY2hhcHRlcjEnLCAnY2hhcHRlcjInLCAnY2hhcHRlcjMnXTtcbiAgY29uc3QgY3VycmVudENoYXB0ZXI6IENoYXB0ZXJJZCA9IHZhbGlkQ2hhcHRlcnMuaW5jbHVkZXMob2JqLmN1cnJlbnRDaGFwdGVyIGFzIENoYXB0ZXJJZClcbiAgICA/IChvYmouY3VycmVudENoYXB0ZXIgYXMgQ2hhcHRlcklkKVxuICAgIDogJ2NoYXB0ZXIxJztcbiAgY29uc3QgYmFkZ2VzID0ge1xuICAgIGVhcnRoX21lYXN1cmVyOiBCb29sZWFuKG9iai5iYWRnZXM/LmVhcnRoX21lYXN1cmVyKSxcbiAgICBjcm93bl9kZXRlY3RpdmU6IEJvb2xlYW4ob2JqLmJhZGdlcz8uY3Jvd25fZGV0ZWN0aXZlKSxcbiAgICBtYXN0ZXJfbGlicmFyaWFuOiBCb29sZWFuKG9iai5iYWRnZXM/Lm1hc3Rlcl9saWJyYXJpYW4pLFxuICB9O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdHV0b3JpYWxTZWVuOiBCb29sZWFuKG9iai50dXRvcmlhbFNlZW4pLFxuICAgIGN1cnJlbnRDaGFwdGVyLFxuICAgIGJhZGdlcyxcbiAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkob2JqLnNlZW5Db25jZXB0cylcbiAgICAgID8gb2JqLnNlZW5Db25jZXB0cy5maWx0ZXIoKHMpOiBzIGlzIHN0cmluZyA9PiB0eXBlb2YgcyA9PT0gJ3N0cmluZycpXG4gICAgICA6IFtdLFxuICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLnNjb3JlKSA/IE51bWJlcihvYmouc2NvcmUpIDogMCxcbiAgfTtcbn1cblxuY2xhc3MgR2FtZVN0YXRlU3RvcmUgZXh0ZW5kcyBFdmVudEVtaXR0ZXIge1xuICBwdWJsaWMgZGF0YTogR2FtZVNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHB1YmxpYyBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGFzeW5jIGh5ZHJhdGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPEdhbWVTYXZlRGF0YT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5kYXRhID0gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiB0aGlzLmRhdGEgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmRhdGEpO1xuICB9XG5cbiAgc2V0U2NyZWVuKHNjcmVlbjogU2NyZWVuTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gc2NyZWVuO1xuICAgIHRoaXMuZW1pdCgnc2NyZWVuJywgc2NyZWVuKTtcbiAgfVxuXG4gIHNldENoYXB0ZXIoY2hhcHRlcjogQ2hhcHRlcklkKTogdm9pZCB7XG4gICAgdGhpcy5kYXRhLmN1cnJlbnRDaGFwdGVyID0gY2hhcHRlcjtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5kYXRhKTtcbiAgICB0aGlzLmVtaXQoJ2NoYXB0ZXInLCBjaGFwdGVyKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScsIHRoaXMuZGF0YSk7XG4gIH1cblxuICBtYXJrVHV0b3JpYWxTZWVuKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kYXRhLnR1dG9yaWFsU2Vlbikge1xuICAgICAgdGhpcy5kYXRhLnR1dG9yaWFsU2VlbiA9IHRydWU7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5kYXRhKTtcbiAgICAgIHRoaXMuZW1pdCgnY2hhbmdlJywgdGhpcy5kYXRhKTtcbiAgICB9XG4gIH1cblxuICBoYXNTZWVuQ29uY2VwdChjb25jZXB0SWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmRhdGEuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCk7XG4gIH1cblxuICBtYXJrQ29uY2VwdFNlZW4oY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZGF0YS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkge1xuICAgICAgdGhpcy5kYXRhLnNlZW5Db25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5kYXRhKTtcbiAgICB9XG4gIH1cblxuICBhd2FyZEJhZGdlKGJhZGdlSWQ6IEJhZGdlSWQsIGJvbnVzU2NvcmUgPSAxMDApOiBib29sZWFuIHtcbiAgICBjb25zdCBpc05ldyA9ICF0aGlzLmRhdGEuYmFkZ2VzW2JhZGdlSWRdO1xuICAgIGlmIChpc05ldykge1xuICAgICAgdGhpcy5kYXRhLmJhZGdlc1tiYWRnZUlkXSA9IHRydWU7XG4gICAgICB0aGlzLmRhdGEuc2NvcmUgKz0gYm9udXNTY29yZTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLmRhdGEpO1xuICAgICAgdGhpcy5lbWl0KCdiYWRnZScsIGJhZGdlSWQpO1xuICAgICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmRhdGEpO1xuICAgIH1cbiAgICByZXR1cm4gaXNOZXc7XG4gIH1cblxuICBhZGRTY29yZShwb2ludHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZGF0YS5zY29yZSArPSBwb2ludHM7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuZGF0YSk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmRhdGEpO1xuICB9XG5cbiAgZ2V0QmFkZ2VDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiBPYmplY3QudmFsdWVzKHRoaXMuZGF0YS5iYWRnZXMpLmZpbHRlcihCb29sZWFuKS5sZW5ndGg7XG4gIH1cblxuICBhc3luYyByZXNldFByb2dyZXNzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuZGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuZGF0YS50dXRvcmlhbFNlZW4gPSB0cnVlO1xuICAgIGF3YWl0IGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuZGF0YSk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmRhdGEpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLnVuc3ViQXV0b1NhdmU/LigpO1xuICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IG51bGw7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVTdGF0ZSA9IG5ldyBHYW1lU3RhdGVTdG9yZSgpO1xuIiwgImltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQkFER0VTLCBDSEFQVEVSX01FVEEsIENPTkNFUFRTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vY29udGVudCc7XG5pbXBvcnQgeyBnYW1lU3RhdGUgfSBmcm9tICcuL3N0YXRlJztcbmltcG9ydCB7IEJhZGdlSWQsIENoYXB0ZXJJZCwgQ29uY2VwdENhcmQgfSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgVUlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGh1ZEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmFyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQ2hhcHRlclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jaGFwdGVyLXRpdGxlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGJvdHRvbURvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWRvY2snKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBkb2NrUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1wYW5lbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29udGVudCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBtYXBCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1hcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGhlbHBCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhlbHAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvbk5hdmlnYXRlQ2hhcHRlcjogKChjaGFwdGVyOiBDaGFwdGVySWQpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgb25TdGFydEdhbWU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1vZGFsQ2xvc2VDYWxsYmFjazogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9uU3RhcnRHYW1lPy4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMubWFwQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5DaGFwdGVyTWFwKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmhlbHBCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkN1cnJlbnRDaGFwdGVyQ29uY2VwdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGdhbWVBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKG11dGVkKTtcbiAgICAgIGlmICghbXV0ZWQpIGdhbWVBdWRpby5wbGF5KCdjbGljaycpO1xuICAgIH0pO1xuXG4gICAgZ2FtZVN0YXRlLm9uKCdjaGFuZ2UnLCAoKSA9PiB0aGlzLnN5bmNIdWQoKSk7XG4gICAgZ2FtZVN0YXRlLm9uKCdjaGFwdGVyJywgKGNoOiBDaGFwdGVySWQpID0+IHtcbiAgICAgIHRoaXMuaHVkQ2hhcHRlclRpdGxlLnRleHRDb250ZW50ID0gQ0hBUFRFUl9NRVRBW2NoXS50aXRsZTtcbiAgICB9KTtcbiAgICBnYW1lU3RhdGUub24oJ2JhZGdlJywgKGJhZGdlSWQ6IEJhZGdlSWQpID0+IHtcbiAgICAgIGNvbnN0IGluZm8gPSBCQURHRVMuZmluZCgoYikgPT4gYi5pZCA9PT0gYmFkZ2VJZCk7XG4gICAgICBpZiAoaW5mbykge1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgU2Nob2xhciBCYWRnZSBFYXJuZWQ6ICR7aW5mby5pY29ufSAke2luZm8ubmFtZX0hYCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnVwZGF0ZU11dGVJY29uKGdhbWVBdWRpby5pc011dGVkKCkpO1xuICB9XG5cbiAgYmluZENhbGxiYWNrcyhvcHRzOiB7IG9uU3RhcnQ6ICgpID0+IHZvaWQ7IG9uTmF2aWdhdGVDaGFwdGVyOiAoY2hhcHRlcjogQ2hhcHRlcklkKSA9PiB2b2lkIH0pOiB2b2lkIHtcbiAgICB0aGlzLm9uU3RhcnRHYW1lID0gb3B0cy5vblN0YXJ0O1xuICAgIHRoaXMub25OYXZpZ2F0ZUNoYXB0ZXIgPSBvcHRzLm9uTmF2aWdhdGVDaGFwdGVyO1xuICB9XG5cbiAgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSAnQmVnaW4gRXhwZWRpdGlvbic7XG4gIH1cblxuICBoaWRlVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5ib3R0b21Eb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYm90dG9tRG9jay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHN5bmNIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgY2ggPSBnYW1lU3RhdGUuZGF0YS5jdXJyZW50Q2hhcHRlcjtcbiAgICB0aGlzLmh1ZENoYXB0ZXJUaXRsZS50ZXh0Q29udGVudCA9IENIQVBURVJfTUVUQVtjaF0udGl0bGU7XG4gICAgZm9yIChjb25zdCBiIG9mIEJBREdFUykge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgYmFkZ2UtJHtiLmlkfWApO1xuICAgICAgaWYgKGVsKSB7XG4gICAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2Vhcm5lZCcsIEJvb2xlYW4oZ2FtZVN0YXRlLmRhdGEuYmFkZ2VzW2IuaWRdKSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMudXBkYXRlTXV0ZUljb24oZ2FtZUF1ZGlvLmlzTXV0ZWQoKSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVJY29uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBtdXRlZCA/ICdVbm11dGUgU291bmQnIDogJ011dGUgU291bmQnKTtcbiAgfVxuXG4gIHNldERvY2tDb250ZW50KGh0bWw6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZG9ja1BhbmVsLmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5ib3R0b21Eb2NrLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGh0bWwudHJpbSgpLmxlbmd0aCA9PT0gMCB8fCBnYW1lU3RhdGUuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuaXNNb2RhbE9wZW4oKSk7XG4gIH1cblxuICBnZXREb2NrRWxlbWVudCgpOiBIVE1MRGl2RWxlbWVudCB7XG4gICAgcmV0dXJuIHRoaXMuZG9ja1BhbmVsO1xuICB9XG5cbiAgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgZHVyYXRpb25NcyA9IDI4MDApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIGlzTW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gIH1cblxuICBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAoZ2FtZVN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJvdHRvbURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5kb2NrUGFuZWwuaW5uZXJIVE1MLnRyaW0oKS5sZW5ndGggPT09IDApO1xuICAgIH1cbiAgICBjb25zdCBjYiA9IHRoaXMubW9kYWxDbG9zZUNhbGxiYWNrO1xuICAgIHRoaXMubW9kYWxDbG9zZUNhbGxiYWNrID0gbnVsbDtcbiAgICBjYj8uKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Nb2RhbChodG1sOiBzdHJpbmcsIG9uQ2xvc2U/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENsb3NlQ2FsbGJhY2sgPSBvbkNsb3NlID8/IG51bGw7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gaHRtbDtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJvdHRvbURvY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgLyoqIEludGVyYWN0aXZlIDMtc3RlcCBJbnRyb2R1Y3RvcnkgVHV0b3JpYWwgKi9cbiAgb3BlblR1dG9yaWFsKG9uRmluaXNoOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgbGV0IHN0ZXBJbmRleCA9IDA7XG5cbiAgICBjb25zdCByZW5kZXJTdGVwID0gKCkgPT4ge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3N0ZXBJbmRleF07XG4gICAgICBjb25zdCBkb3RzID0gVFVUT1JJQUxfU1RFUFMubWFwKFxuICAgICAgICAoXywgaSkgPT4gYDxzcGFuIGNsYXNzPVwic3RlcC1kb3QgJHtpID09PSBzdGVwSW5kZXggPyAnYWN0aXZlJyA6ICcnfVwiPjwvc3Bhbj5gXG4gICAgICApLmpvaW4oJycpO1xuICAgICAgY29uc3QgaXNMYXN0ID0gc3RlcEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxO1xuXG4gICAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgICAgYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cIm1vZGFsLXBvcnRyYWl0XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvcGhpbG9zb3BoZXIucG5nXCIgYWx0PVwiTmF0dXJhbCBQaGlsb3NvcGhlclwiIC8+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj4ke3N0ZXAudGFnfSAoJHtzdGVwSW5kZXggKyAxfS8ke1RVVE9SSUFMX1NURVBTLmxlbmd0aH0pPC9kaXY+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7c3RlcC50aXRsZX08L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgICA8cD4ke3N0ZXAuYm9keX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWJveFwiPjxzdHJvbmc+VGlwOjwvc3Ryb25nPiAke3N0ZXAudGlwfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJ0dXQtc2tpcFwiIGNsYXNzPVwiYnRuIGJ0bi1jb21wYWN0XCIgdHlwZT1cImJ1dHRvblwiPlNraXA8L2J1dHRvbj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1kb3RzXCI+JHtkb3RzfTwvZGl2PlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJ0dXQtbmV4dFwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPiR7aXNMYXN0ID8gJ1N0YXJ0IENoYXB0ZXIgMScgOiAnTmV4dCBcdTIxOTInfTwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICAgICk7XG5cbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIGdhbWVTdGF0ZS5tYXJrVHV0b3JpYWxTZWVuKCk7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICBvbkZpbmlzaCgpO1xuICAgICAgfSk7XG5cbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIGlmIChpc0xhc3QpIHtcbiAgICAgICAgICBnYW1lU3RhdGUubWFya1R1dG9yaWFsU2VlbigpO1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgIG9uRmluaXNoKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3RlcEluZGV4Kys7XG4gICAgICAgICAgcmVuZGVyU3RlcCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9O1xuXG4gICAgcmVuZGVyU3RlcCgpO1xuICB9XG5cbiAgLyoqIEF1dG8tdHJpZ2dlcmVkIENvbmNlcHQgUG9wLXVwIERpYWxvZ3VlICovXG4gIHNob3dDb25jZXB0SWZVbnNlZW4oY29uY2VwdElkOiBzdHJpbmcsIG9uQ2xvc2U/OiAoKSA9PiB2b2lkKTogYm9vbGVhbiB7XG4gICAgaWYgKGdhbWVTdGF0ZS5oYXNTZWVuQ29uY2VwdChjb25jZXB0SWQpKSB7XG4gICAgICBvbkNsb3NlPy4oKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgZ2FtZVN0YXRlLm1hcmtDb25jZXB0U2Vlbihjb25jZXB0SWQpO1xuICAgIHRoaXMub3BlbkNvbmNlcHRDYXJkKENPTkNFUFRTW2NvbmNlcHRJZF0sIG9uQ2xvc2UpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgb3BlbkNvbmNlcHRDYXJkKGNvbmNlcHQ6IENvbmNlcHRDYXJkLCBvbkNsb3NlPzogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGlmICghY29uY2VwdCkge1xuICAgICAgb25DbG9zZT8uKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhcmFncmFwaHMgPSBjb25jZXB0LmJvZHkubWFwKChwKSA9PiBgPHA+JHtwfTwvcD5gKS5qb2luKCcnKTtcbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGltZyBjbGFzcz1cIm1vZGFsLXBvcnRyYWl0XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvcGhpbG9zb3BoZXIucG5nXCIgYWx0PVwiTmF0dXJhbCBQaGlsb3NvcGhlclwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRhZ1wiPiR7Y29uY2VwdC50YWd9PC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2NvbmNlcHQudGl0bGV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgICR7cGFyYWdyYXBoc31cbiAgICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWJveFwiPjxzdHJvbmc+V29yZCB0byBLbm93IFx1MjAxNCAke2NvbmNlcHQudm9jYWJUZXJtfTo8L3N0cm9uZz4gJHtjb25jZXB0LnZvY2FiRGVmfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVhbC13b3JsZC1ib3hcIj48c3Ryb25nPlJlYWwtV29ybGQgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtjb25jZXB0LnJlYWxXb3JsZH08L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8c3Bhbj48L3NwYW4+XG4gICAgICAgIDxidXR0b24gaWQ9XCJjb25jZXB0LW9rXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+R290IEl0ISBDb250aW51ZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCxcbiAgICAgIG9uQ2xvc2VcbiAgICApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgb3BlbkN1cnJlbnRDaGFwdGVyQ29uY2VwdCgpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IGdhbWVTdGF0ZS5kYXRhLmN1cnJlbnRDaGFwdGVyO1xuICAgIGNvbnN0IGlkID1cbiAgICAgIGNoID09PSAnY2hhcHRlcjEnXG4gICAgICAgID8gJ3NoYWRvd19hbmdsZXMnXG4gICAgICAgIDogY2ggPT09ICdjaGFwdGVyMidcbiAgICAgICAgICA/ICdidW95YW5jeV9kaXNwbGFjZW1lbnQnXG4gICAgICAgICAgOiAnbGlicmFyeV9jbGFzc2lmaWNhdGlvbic7XG4gICAgdGhpcy5vcGVuQ29uY2VwdENhcmQoQ09OQ0VQVFNbaWRdKTtcbiAgfVxuXG4gIC8qKiBDaGFwdGVyIDE6IFN0ZXAtYnktU3RlcCBDaXJjdW1mZXJlbmNlIEdlb21ldHJ5IFdpemFyZCAqL1xuICBvcGVuQ2lyY3VtZmVyZW5jZVdpemFyZChvbkNvbXBsZXRlOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgbGV0IHN0ZXAgPSAxO1xuICAgIGxldCBmZWVkYmFja0h0bWwgPSAnJztcblxuICAgIGNvbnN0IHJlbmRlciA9ICgpID0+IHtcbiAgICAgIGlmIChzdGVwID09PSAxKSB7XG4gICAgICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgICA8aW1nIGNsYXNzPVwibW9kYWwtcG9ydHJhaXRcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9waGlsb3NvcGhlci5wbmdcIiBhbHQ9XCJTY2hvbGFyXCIgLz5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj5HZW9tZXRyeSBQcm9vZiBXaXphcmQgXHUyMDIyIFN0ZXAgMSBvZiAyPC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+RGl2aWRlIHRoZSBGdWxsIDM2MFx1MDBCMCBDaXJjbGU8L2gyPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3ZWRnZS1zdmctd3JhcFwiPlxuICAgICAgICAgICAgICA8c3ZnIHdpZHRoPVwiMTQ0XCIgaGVpZ2h0PVwiMTQ0XCIgdmlld0JveD1cIjAgMCAxNDQgMTQ0XCIgYXJpYS1sYWJlbD1cIjcuMiBkZWdyZWUgc2xpY2Ugb2YgYSAzNjAgZGVncmVlIGNpcmNsZVwiPlxuICAgICAgICAgICAgICAgIDxjaXJjbGUgY3g9XCI3MlwiIGN5PVwiNzJcIiByPVwiNjJcIiBmaWxsPVwiI2U5ZjNmOFwiIHN0cm9rZT1cIiMyMjY2OGRcIiBzdHJva2Utd2lkdGg9XCIzXCIvPlxuICAgICAgICAgICAgICAgIDxwYXRoIGQ9XCJNNzIgNzIgTDcyIDEwIEE2MiA2MiAwIDAgMSA4MCAxMC41IFpcIiBmaWxsPVwiI2NmNWQ0MFwiIHN0cm9rZT1cIiM3ZDJjMTlcIiBzdHJva2Utd2lkdGg9XCIyXCIvPlxuICAgICAgICAgICAgICAgIDxjaXJjbGUgY3g9XCI3MlwiIGN5PVwiNzJcIiByPVwiNFwiIGZpbGw9XCIjMmMyMTE3XCIvPlxuICAgICAgICAgICAgICAgIDx0ZXh0IHg9XCI4NlwiIHk9XCIyOFwiIGZvbnQtc2l6ZT1cIjEyXCIgZm9udC13ZWlnaHQ9XCJib2xkXCIgZmlsbD1cIiM4ZjM1MjBcIj43LjJcdTAwQjA8L3RleHQ+XG4gICAgICAgICAgICAgICAgPHRleHQgeD1cIjQyXCIgeT1cIjEyMlwiIGZvbnQtc2l6ZT1cIjEyXCIgZmlsbD1cIiMxODRhNjhcIj4zNjBcdTAwQjAgRWFydGg8L3RleHQ+XG4gICAgICAgICAgICAgIDwvc3ZnPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8cD5HcmVhdCBtZWFzdXJlbWVudCEgQWxleGFuZHJpYSdzIG5vb24gc2hhZG93IGFuZ2xlIGlzIDxzdHJvbmc+Ny4yXHUwMEIwPC9zdHJvbmc+LCB3aGlsZSBTeWVuZSdzIHdlbGwgaGFzIGEgPHN0cm9uZz4wXHUwMEIwPC9zdHJvbmc+IHNoYWRvdy48L3A+XG4gICAgICAgICAgICA8cD5Ib3cgbWFueSA8c3Ryb25nPjcuMlx1MDBCMDwvc3Ryb25nPiBzbGljZXMgZml0IGludG8gYSBmdWxsIDxzdHJvbmc+MzYwXHUwMEIwPC9zdHJvbmc+IGNpcmNsZT8gKENhbGN1bGF0ZSA8c3Ryb25nPjM2MCBcdTAwRjcgNy4yPC9zdHJvbmc+KTwvcD5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZ3JpZFwiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2hvaWNlLWJ0blwiIGRhdGEtdmFsPVwiMjVcIiB0eXBlPVwiYnV0dG9uXCI+QSkgMjUgc2xpY2VzICgxLzI1IG9mIEVhcnRoKTwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2hvaWNlLWJ0blwiIGRhdGEtdmFsPVwiNTBcIiB0eXBlPVwiYnV0dG9uXCI+QikgNTAgc2xpY2VzICgxLzUwIG9mIEVhcnRoKTwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2hvaWNlLWJ0blwiIGRhdGEtdmFsPVwiMTAwXCIgdHlwZT1cImJ1dHRvblwiPkMpIDEwMCBzbGljZXMgKDEvMTAwIG9mIEVhcnRoKTwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAke2ZlZWRiYWNrSHRtbH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCk7XG5cbiAgICAgICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jaG9pY2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgdmFsID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnZhbCk7XG4gICAgICAgICAgICBpZiAodmFsID09PSA1MCkge1xuICAgICAgICAgICAgICBnYW1lQXVkaW8ucGxheSgnY2hpbWUnKTtcbiAgICAgICAgICAgICAgc3RlcCA9IDI7XG4gICAgICAgICAgICAgIGZlZWRiYWNrSHRtbCA9ICcnO1xuICAgICAgICAgICAgICByZW5kZXIoKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIGdhbWVBdWRpby5wbGF5KCd3cm9uZycpO1xuICAgICAgICAgICAgICBmZWVkYmFja0h0bWwgPSBgPGRpdiBjbGFzcz1cImZlZWRiYWNrLWJhbm5lciBoaW50XCI+Tm90IHF1aXRlISBIaW50OiA3LjIgXHUwMEQ3IDEwID0gNzIuIEhvdyBtYW55IDcycyBmaXQgaW5zaWRlIDM2MD8gKDcyIFx1MDBENyA1ID0gMzYwISk8L2Rpdj5gO1xuICAgICAgICAgICAgICByZW5kZXIoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKHN0ZXAgPT09IDIpIHtcbiAgICAgICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJtb2RhbC1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3BoaWxvc29waGVyLnBuZ1wiIGFsdD1cIlNjaG9sYXJcIiAvPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRhZ1wiPkdlb21ldHJ5IFByb29mIFdpemFyZCBcdTIwMjIgU3RlcCAyIG9mIDI8L2Rpdj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5NdWx0aXBseSBieSB0aGUgV2Fsa2VkIERpc3RhbmNlPC9oMj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgICAgICA8cD48c3Ryb25nPlNwb3Qgb24hPC9zdHJvbmc+IDM2MFx1MDBCMCBcdTAwRjcgNy4yXHUwMEIwID0gPHN0cm9uZz41MCBzbGljZXM8L3N0cm9uZz4uIFRoZSByb2FkIGJldHdlZW4gU3llbmUgYW5kIEFsZXhhbmRyaWEgaXMgZXhhY3RseSAxLzUwdGggb2YgdGhlIHdheSBhcm91bmQgRWFydGguPC9wPlxuICAgICAgICAgICAgPHA+Um95YWwgcGFjZXJzIHdhbGtlZCB0aGUgZGlzdGFuY2UgYW5kIG1lYXN1cmVkIDxzdHJvbmc+NSwwMDAgc3RhZGlhPC9zdHJvbmc+LiBNdWx0aXBseSA8c3Ryb25nPjUwIFx1MDBENyA1LDAwMCBzdGFkaWE8L3N0cm9uZz4gdG8gZmluZCBFYXJ0aCdzIHRvdGFsIGNpcmN1bWZlcmVuY2UhPC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1ncmlkXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJjaG9pY2UtYnRuXCIgZGF0YS12YWw9XCI1MDAwMFwiIHR5cGU9XCJidXR0b25cIj5BKSA1MCwwMDAgc3RhZGlhPC9idXR0b24+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJjaG9pY2UtYnRuXCIgZGF0YS12YWw9XCIyNTAwMDBcIiB0eXBlPVwiYnV0dG9uXCI+QikgMjUwLDAwMCBzdGFkaWE8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1idG5cIiBkYXRhLXZhbD1cIjUwMDAwMFwiIHR5cGU9XCJidXR0b25cIj5DKSA1MDAsMDAwIHN0YWRpYTwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAke2ZlZWRiYWNrSHRtbH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCk7XG5cbiAgICAgICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jaG9pY2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgdmFsID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnZhbCk7XG4gICAgICAgICAgICBpZiAodmFsID09PSAyNTAwMDApIHtcbiAgICAgICAgICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ2JhZGdlJyk7XG4gICAgICAgICAgICAgIHN0ZXAgPSAzO1xuICAgICAgICAgICAgICBvbkNvbXBsZXRlKCk7XG4gICAgICAgICAgICAgIHJlbmRlcigpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ3dyb25nJyk7XG4gICAgICAgICAgICAgIGZlZWRiYWNrSHRtbCA9IGA8ZGl2IGNsYXNzPVwiZmVlZGJhY2stYmFubmVyIGhpbnRcIj5UcnkgYWdhaW4hIEhpbnQ6IDUgXHUwMEQ3IDUgPSAyNSwgdGhlbiBrZWVwIGFsbCBmb3VyIHplcm9zIGZyb20gNTAgXHUwMEQ3IDUsMDAwITwvZGl2PmA7XG4gICAgICAgICAgICAgIHJlbmRlcigpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgICA8aW1nIGNsYXNzPVwibW9kYWwtcG9ydHJhaXRcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9waGlsb3NvcGhlci5wbmdcIiBhbHQ9XCJTY2hvbGFyXCIgLz5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj5TY2hvbGFyIEJhZGdlIFVubG9ja2VkITwvZGl2PlxuICAgICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlx1MjYwMCBFYXJ0aCBNZWFzdXJlcjwvaDI+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZlZWRiYWNrLWJhbm5lciBva1wiPjxzdHJvbmc+MjUwLDAwMCBzdGFkaWEgXHUyMjQ4IDQwLDAwMCBrbSE8L3N0cm9uZz4gVXNpbmcgb25seSBhIHN1bm55IHdlbGwsIGEgc3RpY2sncyBzaGFkb3csIGFuZCB3YWxraW5nIHBhY2VzLCB5b3UgbWVhc3VyZWQgRWFydGggd2l0aGluIDIlIG9mIGl0cyB0cnVlIHNpemUhPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVhbC13b3JsZC1ib3hcIj48c3Ryb25nPlJlYWwtV29ybGQgQ29ubmVjdGlvbjo8L3N0cm9uZz4gRXJhdG9zdGhlbmVzJyBzaGFkb3cgZ2VvbWV0cnkgcHJvdmVkIEVhcnRoIGlzIGEgbWVhc3VyYWJsZSBzcGhlcmUgb3ZlciAxLDcwMCB5ZWFycyBiZWZvcmUgTWFnZWxsYW4ncyBzaGlwcyBzYWlsZWQgYXJvdW5kIGl0LjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJ3aXotc3RheVwiIGNsYXNzPVwiYnRuXCIgdHlwZT1cImJ1dHRvblwiPktlZXAgRXhwbG9yaW5nPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwid2l6LW5leHRcIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5DaGFwdGVyIDI6IEJ1b3lhbmN5IEJhdGggXHUyMTkyPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGApO1xuXG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXotc3RheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBnYW1lQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXotbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBnYW1lQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgICB0aGlzLm9uTmF2aWdhdGVDaGFwdGVyPy4oJ2NoYXB0ZXIyJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH07XG5cbiAgICByZW5kZXIoKTtcbiAgfVxuXG4gIC8qKiBDaGFwdGVyIDI6IEFyY2hpbWVkZXMnIENyb3duIERlZHVjdGlvbiBNb2RhbCAqL1xuICBvcGVuQnVveWFuY3lEZWR1Y3Rpb24ob25Db21wbGV0ZTogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGxldCBzb2x2ZWQgPSBmYWxzZTtcbiAgICBsZXQgZmVlZGJhY2tIdG1sID0gJyc7XG5cbiAgICBjb25zdCByZW5kZXIgPSAoKSA9PiB7XG4gICAgICBpZiAoIXNvbHZlZCkge1xuICAgICAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICAgICAgPGltZyBjbGFzcz1cIm1vZGFsLXBvcnRyYWl0XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvY3Jvd24ucG5nXCIgYWx0PVwiR29sZGVuIENyb3duXCIgLz5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj5BcmNoaW1lZGVzJyBMYWIgXHUyMDIyIERlZHVjdGlvbjwvZGl2PlxuICAgICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPklzIHRoZSBLaW5nJ3MgQ3Jvd24gUHVyZSBHb2xkPzwvaDI+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICAgICAgPHA+Qm90aCBvYmplY3RzIHdlaWdoIHRoZSBleGFjdCBzYW1lIDxzdHJvbmc+MSwwMDAgZ3JhbXM8L3N0cm9uZz46PC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWJveFwiPlxuICAgICAgICAgICAgICBcdTIwMjIgPHN0cm9uZz5QdXJlIEdvbGQgQmFyOjwvc3Ryb25nPiBXYXRlciByb3NlIGJ5IDxzdHJvbmc+KzUyIG1MPC9zdHJvbmc+IChzbWFsbCB2b2x1bWUsIGhpZ2ggZGVuc2l0eSk8YnIvPlxuICAgICAgICAgICAgICBcdTIwMjIgPHN0cm9uZz5Sb3lhbCBDcm93bjo8L3N0cm9uZz4gV2F0ZXIgcm9zZSBieSA8c3Ryb25nPis3NCBtTDwvc3Ryb25nPiAobGFyZ2VyIHZvbHVtZSwgbG93ZXIgZGVuc2l0eSlcbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHA+U2luY2UgdGhlIGNyb3duIHB1c2hlZCBhc2lkZSA8c3Ryb25nPm1vcmUgd2F0ZXI8L3N0cm9uZz4gdGhhbiBhbiBlcXVhbCB3ZWlnaHQgb2YgcHVyZSBnb2xkLCB3aGF0IGRpZCB5b3UgcHJvdmU/PC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1ncmlkXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJjaG9pY2UtYnRuXCIgZGF0YS1hbnM9XCJwdXJlXCIgdHlwZT1cImJ1dHRvblwiPkEpIFRoZSBjcm93biBpcyAxMDAlIHB1cmUgZ29sZC48L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1idG5cIiBkYXRhLWFucz1cIm1peGVkXCIgdHlwZT1cImJ1dHRvblwiPkIpIFRoZSBjcm93biBpcyBtaXhlZCB3aXRoIGEgbGlnaHRlciwgbGVzcyBkZW5zZSBtZXRhbCBsaWtlIHNpbHZlciE8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1idG5cIiBkYXRhLWFucz1cIndhdGVyXCIgdHlwZT1cImJ1dHRvblwiPkMpIFdhdGVyIGJlY2FtZSBoZWF2aWVyIGluc2lkZSBWZXNzZWwgQi48L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgJHtmZWVkYmFja0h0bWx9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImRlZC1iYWNrXCIgY2xhc3M9XCJidG5cIiB0eXBlPVwiYnV0dG9uXCI+QmFjayB0byBWZXNzZWxzPC9idXR0b24+XG4gICAgICAgICAgICA8c3Bhbj48L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGApO1xuXG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWQtYmFjaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBnYW1lQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jaG9pY2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYW5zID0gYnRuLmRhdGFzZXQuYW5zO1xuICAgICAgICAgICAgaWYgKGFucyA9PT0gJ21peGVkJykge1xuICAgICAgICAgICAgICBnYW1lQXVkaW8ucGxheSgnYmFkZ2UnKTtcbiAgICAgICAgICAgICAgc29sdmVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgb25Db21wbGV0ZSgpO1xuICAgICAgICAgICAgICByZW5kZXIoKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoYW5zID09PSAncHVyZScpIHtcbiAgICAgICAgICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ3dyb25nJyk7XG4gICAgICAgICAgICAgIGZlZWRiYWNrSHRtbCA9IGA8ZGl2IGNsYXNzPVwiZmVlZGJhY2stYmFubmVyIGhpbnRcIj5Ob3QgcXVpdGUhIElmIHRoZSBjcm93biB3ZXJlIHB1cmUgZ29sZCBvZiB0aGUgZXhhY3Qgc2FtZSB3ZWlnaHQgKDEsMDAwIGcpLCBpdCB3b3VsZCBoYXZlIHRoZSBleGFjdCBzYW1lIHZvbHVtZSBhbmQgZGlzcGxhY2UgKzUyIG1MLjwvZGl2PmA7XG4gICAgICAgICAgICAgIHJlbmRlcigpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ3dyb25nJyk7XG4gICAgICAgICAgICAgIGZlZWRiYWNrSHRtbCA9IGA8ZGl2IGNsYXNzPVwiZmVlZGJhY2stYmFubmVyIGhpbnRcIj5Cb3RoIHZlc3NlbHMgaG9sZCBpZGVudGljYWwgd2F0ZXIhIFRoZSBleHRyYSArMjIgbUwgY2FtZSBmcm9tIHRoZSBjcm93biB0YWtpbmcgdXAgbW9yZSBzcGFjZS48L2Rpdj5gO1xuICAgICAgICAgICAgICByZW5kZXIoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICAgICAgPGltZyBjbGFzcz1cIm1vZGFsLXBvcnRyYWl0XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvY3Jvd24ucG5nXCIgYWx0PVwiR29sZGVuIENyb3duXCIgLz5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj5TY2hvbGFyIEJhZGdlIFVubG9ja2VkITwvZGl2PlxuICAgICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlx1MjY1QiBDcm93biBEZXRlY3RpdmU8L2gyPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJmZWVkYmFjay1iYW5uZXIgb2tcIj48c3Ryb25nPkV1cmVrYSE8L3N0cm9uZz4gQmVjYXVzZSBzaWx2ZXIgaXMgbGVzcyBkZW5zZSB0aGFuIGdvbGQsIG1peGluZyBzaWx2ZXIgaW50byB0aGUgY3Jvd24gbWFkZSBpdCBidWxraWVyXHUyMDE0c28gaXQgZGlzcGxhY2VkICs3NCBtTCBvZiB3YXRlciBpbnN0ZWFkIG9mICs1MiBtTCE8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWFsLXdvcmxkLWJveFwiPjxzdHJvbmc+UmVhbC1Xb3JsZCBDb25uZWN0aW9uOjwvc3Ryb25nPiBTY2llbnRpc3RzIGFuZCBqZXdlbGVycyBzdGlsbCB1c2UgZGVuc2l0eSAobWFzcyBkaXZpZGVkIGJ5IHZvbHVtZSkgdG8gdGVzdCBtYXRlcmlhbHMgd2l0aG91dCBzY3JhdGNoaW5nIG9yIG1lbHRpbmcgdGhlbS48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiZGVkLXN0YXlcIiBjbGFzcz1cImJ0blwiIHR5cGU9XCJidXR0b25cIj5LZWVwIFRlc3Rpbmc8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJkZWQtbmV4dFwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkNoYXB0ZXIgMzogR3JlYXQgTGlicmFyeSBcdTIxOTI8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCk7XG5cbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZC1zdGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGdhbWVBdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICB9KTtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZC1uZXh0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGdhbWVBdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgIHRoaXMub25OYXZpZ2F0ZUNoYXB0ZXI/LignY2hhcHRlcjMnKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIHJlbmRlcigpO1xuICB9XG5cbiAgLyoqIENoYXB0ZXIgMyBDb21wbGV0aW9uICYgR3JhbmQgRm9saW8gKi9cbiAgb3BlbkxpYnJhcnlDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhbGxFYXJuZWQgPSBnYW1lU3RhdGUuZ2V0QmFkZ2VDb3VudCgpID09PSBCQURHRVMubGVuZ3RoO1xuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGltZyBjbGFzcz1cIm1vZGFsLXBvcnRyYWl0XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvc2Nyb2xsX3JvbGxlZC5wbmdcIiBhbHQ9XCJQYXB5cnVzIFNjcm9sbFwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRhZ1wiPlNjaG9sYXIgQmFkZ2UgVW5sb2NrZWQhPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5cdUQ4M0RcdURDREMgTWFzdGVyIExpYnJhcmlhbjwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZmVlZGJhY2stYmFubmVyIG9rXCI+XG4gICAgICAgICAgPHN0cm9uZz5BbGwgNiBTY3JvbGxzIENhdGFsb2dlZCE8L3N0cm9uZz4gRXZlcnkgZGlzY292ZXJ5IGluIEFzdHJvbm9teSwgUGh5c2ljcywgYW5kIEdlb2dyYXBoeSBpcyBub3cgbmVhdGx5IGluZGV4ZWQgZm9yIGZ1dHVyZSBzY2hvbGFycyBvZiBBbGV4YW5kcmlhLlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgJHtcbiAgICAgICAgICBhbGxFYXJuZWRcbiAgICAgICAgICAgID8gYDxwPjxzdHJvbmc+R3JhbmQgRXhwZWRpdGlvbiBDb21wbGV0ZSE8L3N0cm9uZz4gWW91IGhhdmUgZWFybmVkIGFsbCAzIFNjaG9sYXIgQmFkZ2VzICgke2dhbWVTdGF0ZS5kYXRhLnNjb3JlfSBTY2hvbGFyIFBvaW50cykgYW5kIG1hc3RlcmVkIGFuY2llbnQgb2JzZXJ2YXRpb24sIGdlb21ldHJ5LCBidW95YW5jeSwgYW5kIGNsYXNzaWZpY2F0aW9uLjwvcD5gXG4gICAgICAgICAgICA6IGA8cD5PcGVuIHRoZSA8c3Ryb25nPk1hcDwvc3Ryb25nPiBhbnl0aW1lIHRvIHJldmlzaXQgZWFybGllciBsYWJzIGFuZCBjb2xsZWN0IGFueSByZW1haW5pbmcgU2Nob2xhciBCYWRnZXMhPC9wPmBcbiAgICAgICAgfVxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVhbC13b3JsZC1ib3hcIj48c3Ryb25nPlJlYWwtV29ybGQgQ29ubmVjdGlvbjo8L3N0cm9uZz4gT3JnYW5pemluZyBldmlkZW5jZSBpbnRvIGNsZWFyIGNhdGVnb3JpZXMgbGV0cyBzY2llbnRpc3RzIGFyb3VuZCB0aGUgd29ybGQgdmVyaWZ5IGV4cGVyaW1lbnRzIGFuZCBidWlsZCBuZXcgZGlzY292ZXJpZXMuPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImxpYi1tYXBcIiBjbGFzcz1cImJ0blwiIHR5cGU9XCJidXR0b25cIj5PcGVuIEV4cGVkaXRpb24gTWFwPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJsaWItcmVwbGF5XCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+UGxheSBBZ2FpbjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGliLW1hcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuQ2hhcHRlck1hcCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaWItcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMub25OYXZpZ2F0ZUNoYXB0ZXI/LignY2hhcHRlcjEnKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBFeHBlZGl0aW9uIE1hcCAvIENoYXB0ZXIgU2VsZWN0b3IgKi9cbiAgb3BlbkNoYXB0ZXJNYXAoKTogdm9pZCB7XG4gICAgY29uc3QgY2hhcHRlcnM6IENoYXB0ZXJJZFtdID0gWydjaGFwdGVyMScsICdjaGFwdGVyMicsICdjaGFwdGVyMyddO1xuICAgIGNvbnN0IGNhcmRzID0gY2hhcHRlcnNcbiAgICAgIC5tYXAoKGNoKSA9PiB7XG4gICAgICAgIGNvbnN0IG1ldGEgPSBDSEFQVEVSX01FVEFbY2hdO1xuICAgICAgICBjb25zdCBiYWRnZSA9IEJBREdFUy5maW5kKChiKSA9PiBiLmlkID09PSBtZXRhLmJhZGdlSWQpITtcbiAgICAgICAgY29uc3QgZWFybmVkID0gZ2FtZVN0YXRlLmRhdGEuYmFkZ2VzW21ldGEuYmFkZ2VJZF07XG4gICAgICAgIGNvbnN0IGlzQ3VycmVudCA9IGdhbWVTdGF0ZS5kYXRhLmN1cnJlbnRDaGFwdGVyID09PSBjaDtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hhcHRlci1jYXJkICR7aXNDdXJyZW50ID8gJ2FjdGl2ZS1jaCcgOiAnJ31cIiBkYXRhLWNoYXB0ZXI9XCIke2NofVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNoYXB0ZXItaW5mb1wiPlxuICAgICAgICAgICAgICA8aDM+JHttZXRhLnRpdGxlfTwvaDM+XG4gICAgICAgICAgICAgIDxwPiR7bWV0YS5zdWJ0aXRsZX08L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFkZ2UtY2hpcCAke2Vhcm5lZCA/ICdlYXJuZWQnIDogJyd9XCI+JHtiYWRnZS5pY29ufSAke2Vhcm5lZCA/ICdFYXJuZWQnIDogJ09wZW4nfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJtb2RhbC1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3BoaWxvc29waGVyLnBuZ1wiIGFsdD1cIkV4cGVkaXRpb24gTWFwXCIgLz5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGFnXCI+RXhwZWRpdGlvbiBNYXAgXHUyMDIyICR7Z2FtZVN0YXRlLmdldEJhZGdlQ291bnQoKX0vMyBCYWRnZXMgXHUyMDIyICR7Z2FtZVN0YXRlLmRhdGEuc2NvcmV9IHB0czwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+U3llbmUgJmFtcDsgQWxleGFuZHJpYSBMYWJzPC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIDxwPlNlbGVjdCBhbnkgZXhwZXJpbWVudCBiZWxvdyB0byBleHBsb3JlIG9yIHJlcGxheTo8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaGFwdGVyLWxpc3RcIj4ke2NhcmRzfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtYXAtdHV0b3JpYWxcIiBjbGFzcz1cImJ0biBidG4tY29tcGFjdFwiIHR5cGU9XCJidXR0b25cIj5SZXBsYXkgVHV0b3JpYWw8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1hcC1jbG9zZVwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPlJlc3VtZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxEaXZFbGVtZW50PignLmNoYXB0ZXItY2FyZCcpLmZvckVhY2goKGNhcmQpID0+IHtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNoID0gY2FyZC5kYXRhc2V0LmNoYXB0ZXIgYXMgQ2hhcHRlcklkO1xuICAgICAgICBnYW1lQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHRoaXMub25OYXZpZ2F0ZUNoYXB0ZXI/LihjaCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXAtdHV0b3JpYWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsKCgpID0+IHt9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXAtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnYW1lU3RhdGUgfSBmcm9tICcuLi9zdGF0ZSc7XG5pbXBvcnQgeyB1aSB9IGZyb20gJy4uL3VpJztcblxuY29uc3QgVEFSR0VUX0FOR0xFID0gNy4yO1xuY29uc3QgQU5HTEVfVE9MRVJBTkNFID0gMC40NTtcbmNvbnN0IE1JTl9BTkdMRSA9IDA7XG5jb25zdCBNQVhfQU5HTEUgPSAxODtcblxuZXhwb3J0IGNsYXNzIENoYXB0ZXIxU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsYWJlbHM6IFJlY29yZDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PiA9IHt9O1xuICBwcml2YXRlIGhhbmRsZUhpdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIGN1cnJlbnRBbmdsZSA9IDE0LjA7XG4gIHByaXZhdGUgZHJhZ2dpbmdIYW5kbGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGlja1RlbnRocyA9IDE0MDtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgY2FjaGVkIGZvciBoaXQgdGVzdGluZyAmIGRyYXdpbmdcbiAgcHJpdmF0ZSBhbGV4VG9wWCA9IDA7XG4gIHByaXZhdGUgYWxleFRvcFkgPSAwO1xuICBwcml2YXRlIGFsZXhCYXNlWSA9IDA7XG4gIHByaXZhdGUgc3RpY2tIZWlnaHQgPSAyMDA7XG4gIHByaXZhdGUgcHJvdHJhY3RvclJhZGl1cyA9IDE1MDtcbiAgcHJpdmF0ZSBoYW5kbGVYID0gMDtcbiAgcHJpdmF0ZSBoYW5kbGVZID0gMDtcblxuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NoYXB0ZXIxU2NlbmUnIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudEFuZ2xlID0gMTQuMDtcbiAgICB0aGlzLmRyYWdnaW5nSGFuZGxlID0gZmFsc2U7XG4gICAgdGhpcy5sb2NrZWQgPSBCb29sZWFuKGdhbWVTdGF0ZS5kYXRhLmJhZGdlcy5lYXJ0aF9tZWFzdXJlcik7XG4gICAgaWYgKHRoaXMubG9ja2VkKSB7XG4gICAgICB0aGlzLmN1cnJlbnRBbmdsZSA9IFRBUkdFVF9BTkdMRTtcbiAgICB9XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmxhc3RUaWNrVGVudGhzID0gTWF0aC5yb3VuZCh0aGlzLmN1cnJlbnRBbmdsZSAqIDEwKTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmdfYWxleGFuZHJpYScpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IGhlYWRpbmdTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjNWEyNDE1JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH07XG4gICAgY29uc3Qgc3ViU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjMmMyMTE3JyxcbiAgICB9O1xuICAgIGNvbnN0IHJlYWRvdXRTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgY29sb3I6ICcjMTg0YTY4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZiZjRlMicsXG4gICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICB9O1xuXG4gICAgdGhpcy5sYWJlbHMgPSB7XG4gICAgICBzeWVuZVRpdGxlOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdTWUVORSBcdTIwMjIgSElHSCBOT09OJywgaGVhZGluZ1N0eWxlKS5zZXRPcmlnaW4oMC41LCAwKSxcbiAgICAgIHN5ZW5lU3ViOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdTdW4gc2hpbmVzIHN0cmFpZ2h0IGRvd24gd2VsbCAoMC4wXHUwMEIwIHNoYWRvdyknLCBzdWJTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMCksXG4gICAgICBhbGV4VGl0bGU6IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0FMRVhBTkRSSUEgXHUyMDIyIFNBTUUgTk9PTicsIGhlYWRpbmdTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMCksXG4gICAgICBhbGV4U3ViOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdEcmFnIHRoZSBnb2xkZW4gc3VuYmVhbSB0byBtYXRjaCB0aGUgc2hhZG93IHRpcCcsIHN1YlN0eWxlKS5zZXRPcmlnaW4oMC41LCAwKSxcbiAgICAgIGFuZ2xlUmVhZG91dDogdGhpcy5hZGQudGV4dCgwLCAwLCAnMTQuMFx1MDBCMCcsIHJlYWRvdXRTdHlsZSkuc2V0T3JpZ2luKDAuNSksXG4gICAgICB3ZWxsVGFnOiB0aGlzLmFkZC50ZXh0KDAsIDAsICcwLjBcdTAwQjAnLCByZWFkb3V0U3R5bGUpLnNldE9yaWdpbigwLjUpLFxuICAgICAgdGFyZ2V0SGludDogdGhpcy5hZGQudGV4dCgwLCAwLCAnU2hhZG93IFRpcCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjOGYzNTIwJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41LCAwKSxcbiAgICB9O1xuXG4gICAgdGhpcy5oYW5kbGVIaXRab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA5NiwgOTYpLnNldEludGVyYWN0aXZlKHsgY3Vyc29yOiAnZ3JhYicsIGRyYWdnYWJsZTogdHJ1ZSB9KTtcbiAgICB0aGlzLmhhbmRsZUhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHVpLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgIHRoaXMuZHJhZ2dpbmdIYW5kbGUgPSB0cnVlO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNCB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdIYW5kbGUgfHwgdWkuaXNNb2RhbE9wZW4oKSkgcmV0dXJuO1xuICAgICAgdGhpcy51cGRhdGVBbmdsZUZyb21Qb2ludGVyKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdIYW5kbGUgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICB9XG5cbiAgICB0aGlzLnNldHVwRG9jaygpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHRoaXMubGF5b3V0KHNpemUud2lkdGgsIHNpemUuaGVpZ2h0KTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgLy8gVHJpZ2dlciBjb25jZXB0IGV4cGxhbmF0aW9uIGF1dG9tYXRpY2FsbHkgb24gZmlyc3QgYXJyaXZhbFxuICAgIGlmIChnYW1lU3RhdGUuZGF0YS50dXRvcmlhbFNlZW4pIHtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyMDAsICgpID0+IHtcbiAgICAgICAgdWkuc2hvd0NvbmNlcHRJZlVuc2Vlbignc2hhZG93X2FuZ2xlcycpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cERvY2soKTogdm9pZCB7XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgaGludCA9IGlzVG91Y2hcbiAgICAgID8gJ0RyYWcgdGhlIGdvbGRlbiBzdW5iZWFtIGhhbmRsZSAob3IgdGFwIFx1MjIxMiAvICspIHVudGlsIGl0IGhpdHMgdGhlIHNoYWRvdyB0aXAgKH43LjJcdTAwQjApLidcbiAgICAgIDogJ0RyYWcgdGhlIGdvbGRlbiBzdW5iZWFtIGhhbmRsZSAob3IgdXNlIFx1MjE5MC9cdTIxOTIgb3IgXHUyMjEyLyspIHRvIG1hdGNoIEFsZXhhbmRyaWFcdTIwMTlzIHNoYWRvdyB0aXAgKH43LjJcdTAwQjApLic7XG5cbiAgICB1aS5zZXREb2NrQ29udGVudChgXG4gICAgICA8ZGl2IGNsYXNzPVwiZG9jay1wcm9tcHRcIiBpZD1cImNoMS1zdGF0dXNcIj48c3Ryb25nPk1lYXN1cmUgU2hhZG93Ojwvc3Ryb25nPiAke2hpbnR9PC9kaXY+XG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6NnB4O1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiY2gxLW1pbnVzXCIgY2xhc3M9XCJidG4gYnRuLWNvbXBhY3RcIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIkRlY3JlYXNlIGFuZ2xlXCI+XHUyMjEyMC4yXHUwMEIwPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJjaDEtcGx1c1wiIGNsYXNzPVwiYnRuIGJ0bi1jb21wYWN0XCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJJbmNyZWFzZSBhbmdsZVwiPiswLjJcdTAwQjA8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImNoMS1sb2NrXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLWNvbXBhY3RcIiB0eXBlPVwiYnV0dG9uXCI+Q2hlY2sgQW5nbGU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgY29uc3QgZG9jayA9IHVpLmdldERvY2tFbGVtZW50KCk7XG4gICAgZG9jay5xdWVyeVNlbGVjdG9yKCcjY2gxLW1pbnVzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hZGp1c3RBbmdsZSgtMC4yKSk7XG4gICAgZG9jay5xdWVyeVNlbGVjdG9yKCcjY2gxLXBsdXMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFkanVzdEFuZ2xlKDAuMikpO1xuICAgIGRvY2sucXVlcnlTZWxlY3RvcignI2NoMS1sb2NrJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jaGVja0FuZE9wZW5XaXphcmQoKSk7XG4gIH1cblxuICBwcml2YXRlIGFkanVzdEFuZ2xlKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodWkuaXNNb2RhbE9wZW4oKSkgcmV0dXJuO1xuICAgIHRoaXMuc2V0QW5nbGUodGhpcy5jdXJyZW50QW5nbGUgKyBkZWx0YSk7XG4gIH1cblxuICBwcml2YXRlIHNldEFuZ2xlKGFuZ2xlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5yb3VuZChhbmdsZSAqIDEwKSAvIDEwLCBNSU5fQU5HTEUsIE1BWF9BTkdMRSk7XG4gICAgaWYgKGNsYW1wZWQgIT09IHRoaXMuY3VycmVudEFuZ2xlKSB7XG4gICAgICB0aGlzLmN1cnJlbnRBbmdsZSA9IGNsYW1wZWQ7XG4gICAgICBjb25zdCB0ZW50aHMgPSBNYXRoLnJvdW5kKGNsYW1wZWQgKiAxMCk7XG4gICAgICBpZiAoTWF0aC5hYnModGVudGhzIC0gdGhpcy5sYXN0VGlja1RlbnRocykgPj0gMikge1xuICAgICAgICB0aGlzLmxhc3RUaWNrVGVudGhzID0gdGVudGhzO1xuICAgICAgICBnYW1lQXVkaW8ucGxheSgndGljaycsIHsgdm9sdW1lOiAwLjQ1LCByYXRlOiAwLjk1ICsgY2xhbXBlZCAqIDAuMDE1IH0pO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVEb2NrRmVlZGJhY2soKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuZ2xlRnJvbVBvaW50ZXIocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0gcHggLSB0aGlzLmFsZXhUb3BYO1xuICAgIGNvbnN0IGR5ID0gTWF0aC5tYXgoMjQsIHB5IC0gdGhpcy5hbGV4VG9wWSk7XG4gICAgLy8gVmlzdWFsIGV4YWdnZXJhdGlvbiBmYWN0b3Igc28gNy4yXHUwMEIwIGlzIGNyaXNwIGFuZCBlYXN5IHRvIGRyYWcgb24gc2NyZWVuOlxuICAgIC8vIFdlIG1hcCB2aXN1YWwgYW5nbGUgPSB0cnVlQW5nbGUgKiAyLjUgc28gNy4yXHUwMEIwIGRpc3BsYXlzIGF0IDE4XHUwMEIwIHZpc3VhbGx5IGZvciBjbGFyaXR5XG4gICAgY29uc3QgdmlzdWFsUmFkID0gTWF0aC5hdGFuMihkeCwgZHkpO1xuICAgIGNvbnN0IHZpc3VhbERlZyA9IFBoYXNlci5NYXRoLlJhZFRvRGVnKHZpc3VhbFJhZCk7XG4gICAgY29uc3QgdHJ1ZURlZyA9IHZpc3VhbERlZyAvIDIuNTtcbiAgICB0aGlzLnNldEFuZ2xlKHRydWVEZWcpO1xuICB9XG5cbiAgcHJpdmF0ZSBpc0FsaWduZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIE1hdGguYWJzKHRoaXMuY3VycmVudEFuZ2xlIC0gVEFSR0VUX0FOR0xFKSA8PSBBTkdMRV9UT0xFUkFOQ0U7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURvY2tGZWVkYmFjaygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGF0dXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaDEtc3RhdHVzJyk7XG4gICAgY29uc3QgbG9ja0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaDEtbG9jaycpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoIXN0YXR1c0VsIHx8ICFsb2NrQnRuKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5pc0FsaWduZWQoKSkge1xuICAgICAgc3RhdHVzRWwuaW5uZXJIVE1MID0gYDxzdHJvbmc+QWxpZ25lZCBhdCAke3RoaXMuY3VycmVudEFuZ2xlLnRvRml4ZWQoMSl9XHUwMEIwITwvc3Ryb25nPiBUaGUgc3VuYmVhbSBtZWV0cyB0aGUgc2hhZG93IHRpcFx1MjAxNHRhcCA8c3Ryb25nPkNhbGN1bGF0ZSBFYXJ0aDwvc3Ryb25nPiFgO1xuICAgICAgbG9ja0J0bi50ZXh0Q29udGVudCA9ICdDYWxjdWxhdGUgRWFydGggXHUyMTkyJztcbiAgICAgIGxvY2tCdG4uY2xhc3NMaXN0LmFkZCgnYnRuLW9saXZlJyk7XG4gICAgICBsb2NrQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2J0bi1wcmltYXJ5Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGRpciA9IHRoaXMuY3VycmVudEFuZ2xlID4gVEFSR0VUX0FOR0xFID8gJ3RvbyB3aWRlIChtb3ZlIGxlZnQpJyA6ICd0b28gbmFycm93IChtb3ZlIHJpZ2h0KSc7XG4gICAgICBzdGF0dXNFbC5pbm5lckhUTUwgPSBgPHN0cm9uZz5DdXJyZW50IEFuZ2xlOiAke3RoaXMuY3VycmVudEFuZ2xlLnRvRml4ZWQoMSl9XHUwMEIwPC9zdHJvbmc+IFx1MjAxNCBSYXkgaXMgJHtkaXJ9IG9mIHRoZSBzaGFkb3cgdGlwLmA7XG4gICAgICBsb2NrQnRuLnRleHRDb250ZW50ID0gJ0NoZWNrIEFuZ2xlJztcbiAgICAgIGxvY2tCdG4uY2xhc3NMaXN0LmFkZCgnYnRuLXByaW1hcnknKTtcbiAgICAgIGxvY2tCdG4uY2xhc3NMaXN0LnJlbW92ZSgnYnRuLW9saXZlJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0FuZE9wZW5XaXphcmQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNBbGlnbmVkKCkpIHtcbiAgICAgIHRoaXMuY3VycmVudEFuZ2xlID0gVEFSR0VUX0FOR0xFO1xuICAgICAgdGhpcy5sb2NrZWQgPSB0cnVlO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ2NoaW1lJyk7XG4gICAgICB1aS5zaG93Q29uY2VwdElmVW5zZWVuKCdjaXJjdW1mZXJlbmNlX3JhdGlvJywgKCkgPT4ge1xuICAgICAgICB1aS5vcGVuQ2lyY3VtZmVyZW5jZVdpemFyZCgoKSA9PiB7XG4gICAgICAgICAgZ2FtZVN0YXRlLmF3YXJkQmFkZ2UoJ2VhcnRoX21lYXN1cmVyJywgMTUwKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ3dyb25nJyk7XG4gICAgICBjb25zdCBoaW50ID1cbiAgICAgICAgdGhpcy5jdXJyZW50QW5nbGUgPiBUQVJHRVRfQU5HTEVcbiAgICAgICAgICA/ICdBbmdsZSBpcyBhIGJpdCB0b28gd2lkZVx1MjAxNHNsaWRlIHRoZSBnb2xkZW4gYmVhbSBjbG9zZXIgdG8gdGhlIHN0aWNrIChhcm91bmQgNy4yXHUwMEIwKS4nXG4gICAgICAgICAgOiAnQW5nbGUgaXMgdG9vIG5hcnJvd1x1MjAxNHNsaWRlIHRoZSBnb2xkZW4gYmVhbSBhIGJpdCBmdXJ0aGVyIHJpZ2h0IHRvIHRvdWNoIHRoZSBzaGFkb3cgdGlwIChhcm91bmQgNy4yXHUwMEIwKS4nO1xuICAgICAgdWkuc2hvd1RvYXN0KGhpbnQsIDI2MDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnKSByZXR1cm47XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gdGhpcy5iZy53aWR0aCwgaCAvIHRoaXMuYmcuaGVpZ2h0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKHNjYWxlKTtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdyAqIDEuMDU7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzUG9ydHJhaXQgPyAxMDIgOiA3NjtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaXNQb3J0cmFpdCA/IDEzMiA6IDk2O1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgyNDAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDE2LCB3ICogMC4wNCk7XG5cbiAgICBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgY29uc3QgcGFuZWxXID0gdyAtIHBhZFggKiAyO1xuICAgICAgY29uc3QgdG9wUGFuZWxIID0gdXNhYmxlSCAqIDAuMzY7XG4gICAgICBjb25zdCBib3RQYW5lbFkgPSB0b3BTYWZlICsgdG9wUGFuZWxIICsgMTI7XG4gICAgICBjb25zdCBib3RQYW5lbEggPSB1c2FibGVIICogMC42MjtcblxuICAgICAgdGhpcy5sYWJlbHMuc3llbmVUaXRsZS5zZXRQb3NpdGlvbih3ICogMC41LCB0b3BTYWZlICsgMTApLnNldEZvbnRTaXplKDE2KTtcbiAgICAgIHRoaXMubGFiZWxzLnN5ZW5lU3ViLnNldFBvc2l0aW9uKHcgKiAwLjUsIHRvcFNhZmUgKyAzMCkuc2V0Rm9udFNpemUoMTIpO1xuICAgICAgdGhpcy5sYWJlbHMud2VsbFRhZy5zZXRQb3NpdGlvbih3ICogMC41ICsgcGFuZWxXICogMC4yNSwgdG9wU2FmZSArIHRvcFBhbmVsSCAqIDAuNikuc2V0Rm9udFNpemUoMTYpO1xuXG4gICAgICB0aGlzLmxhYmVscy5hbGV4VGl0bGUuc2V0UG9zaXRpb24odyAqIDAuNSwgYm90UGFuZWxZICsgMTApLnNldEZvbnRTaXplKDE2KTtcbiAgICAgIHRoaXMubGFiZWxzLmFsZXhTdWIuc2V0UG9zaXRpb24odyAqIDAuNSwgYm90UGFuZWxZICsgMzApLnNldEZvbnRTaXplKDEyKTtcblxuICAgICAgdGhpcy5hbGV4VG9wWCA9IHcgKiAwLjM4O1xuICAgICAgdGhpcy5hbGV4VG9wWSA9IGJvdFBhbmVsWSArIDYyO1xuICAgICAgdGhpcy5hbGV4QmFzZVkgPSBib3RQYW5lbFkgKyBib3RQYW5lbEggLSAzNjtcbiAgICAgIHRoaXMuc3RpY2tIZWlnaHQgPSBNYXRoLm1heCgxMTAsIHRoaXMuYWxleEJhc2VZIC0gdGhpcy5hbGV4VG9wWSk7XG4gICAgICB0aGlzLnByb3RyYWN0b3JSYWRpdXMgPSBNYXRoLm1pbih0aGlzLnN0aWNrSGVpZ2h0ICogMC43MiwgcGFuZWxXICogMC40Mik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdhcCA9IDE4O1xuICAgICAgY29uc3QgcGFuZWxXID0gKHcgLSBwYWRYICogMiAtIGdhcCkgKiAwLjU7XG4gICAgICBjb25zdCBsZWZ0Q3ggPSBwYWRYICsgcGFuZWxXICogMC41O1xuICAgICAgY29uc3QgcmlnaHRDeCA9IHBhZFggKyBwYW5lbFcgKyBnYXAgKyBwYW5lbFcgKiAwLjU7XG5cbiAgICAgIHRoaXMubGFiZWxzLnN5ZW5lVGl0bGUuc2V0UG9zaXRpb24obGVmdEN4LCB0b3BTYWZlICsgMTQpLnNldEZvbnRTaXplKHcgPCA5MDAgPyAxNyA6IDIwKTtcbiAgICAgIHRoaXMubGFiZWxzLnN5ZW5lU3ViLnNldFBvc2l0aW9uKGxlZnRDeCwgdG9wU2FmZSArIDQwKS5zZXRGb250U2l6ZSh3IDwgOTAwID8gMTIgOiAxNCk7XG4gICAgICB0aGlzLmxhYmVscy53ZWxsVGFnLnNldFBvc2l0aW9uKGxlZnRDeCArIE1hdGgubWluKDExMCwgcGFuZWxXICogMC4yNiksIHRvcFNhZmUgKyB1c2FibGVIICogMC41Nikuc2V0Rm9udFNpemUoMTgpO1xuXG4gICAgICB0aGlzLmxhYmVscy5hbGV4VGl0bGUuc2V0UG9zaXRpb24ocmlnaHRDeCwgdG9wU2FmZSArIDE0KS5zZXRGb250U2l6ZSh3IDwgOTAwID8gMTcgOiAyMCk7XG4gICAgICB0aGlzLmxhYmVscy5hbGV4U3ViLnNldFBvc2l0aW9uKHJpZ2h0Q3gsIHRvcFNhZmUgKyA0MCkuc2V0Rm9udFNpemUodyA8IDkwMCA/IDEyIDogMTQpO1xuXG4gICAgICB0aGlzLmFsZXhUb3BYID0gcmlnaHRDeCAtIHBhbmVsVyAqIDAuMTY7XG4gICAgICB0aGlzLmFsZXhUb3BZID0gdG9wU2FmZSArIDg2O1xuICAgICAgdGhpcy5hbGV4QmFzZVkgPSB0b3BTYWZlICsgdXNhYmxlSCAtIDQ0O1xuICAgICAgdGhpcy5zdGlja0hlaWdodCA9IE1hdGgubWF4KDEzMCwgdGhpcy5hbGV4QmFzZVkgLSB0aGlzLmFsZXhUb3BZKTtcbiAgICAgIHRoaXMucHJvdHJhY3RvclJhZGl1cyA9IE1hdGgubWluKHRoaXMuc3RpY2tIZWlnaHQgKiAwLjcyLCBwYW5lbFcgKiAwLjQ0KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgaWYgKCF1aS5pc01vZGFsT3BlbigpICYmIHRoaXMuY3Vyc29ycykge1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5sZWZ0LmlzRG93bikgdGhpcy5zZXRBbmdsZSh0aGlzLmN1cnJlbnRBbmdsZSAtIDYgKiBkdCk7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnJpZ2h0LmlzRG93bikgdGhpcy5zZXRBbmdsZSh0aGlzLmN1cnJlbnRBbmdsZSArIDYgKiBkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3RGlhZ3JhbSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGlhZ3JhbSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNQb3J0cmFpdCA/IDEwMiA6IDc2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc1BvcnRyYWl0ID8gMTMyIDogOTY7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDI0MCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTYsIHcgKiAwLjA0KTtcblxuICAgIHRoaXMuZ2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBQYW5lbCBib3VuZHNcbiAgICBsZXQgc3llbmVSZWN0OiBQaGFzZXIuR2VvbS5SZWN0YW5nbGU7XG4gICAgbGV0IGFsZXhSZWN0OiBQaGFzZXIuR2VvbS5SZWN0YW5nbGU7XG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIGNvbnN0IHBhbmVsVyA9IHcgLSBwYWRYICogMjtcbiAgICAgIGNvbnN0IHRvcEggPSB1c2FibGVIICogMC4zNjtcbiAgICAgIHN5ZW5lUmVjdCA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUocGFkWCwgdG9wU2FmZSwgcGFuZWxXLCB0b3BIKTtcbiAgICAgIGFsZXhSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShwYWRYLCB0b3BTYWZlICsgdG9wSCArIDEyLCBwYW5lbFcsIHVzYWJsZUggKiAwLjYyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ2FwID0gMTg7XG4gICAgICBjb25zdCBwYW5lbFcgPSAodyAtIHBhZFggKiAyIC0gZ2FwKSAqIDAuNTtcbiAgICAgIHN5ZW5lUmVjdCA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUocGFkWCwgdG9wU2FmZSwgcGFuZWxXLCB1c2FibGVIKTtcbiAgICAgIGFsZXhSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShwYWRYICsgcGFuZWxXICsgZ2FwLCB0b3BTYWZlLCBwYW5lbFcsIHVzYWJsZUgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgd2FybSB0cmFuc2x1Y2VudCBwYXB5cnVzIGRpYWdyYW0gcGxhdGVzXG4gICAgZm9yIChjb25zdCByIG9mIFtzeWVuZVJlY3QsIGFsZXhSZWN0XSkge1xuICAgICAgdGhpcy5nZnguZmlsbFN0eWxlKDB4ZjlmMWRkLCAwLjg4KTtcbiAgICAgIHRoaXMuZ2Z4LmZpbGxSb3VuZGVkUmVjdChyLngsIHIueSwgci53aWR0aCwgci5oZWlnaHQsIDE0KTtcbiAgICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgyLjUsIDB4YTY3YzQ3LCAwLjk1KTtcbiAgICAgIHRoaXMuZ2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHIueCwgci55LCByLndpZHRoLCByLmhlaWdodCwgMTQpO1xuICAgIH1cblxuICAgIC8vIC0tLSBMRUZUIFBBTkVMOiBTWUVORSdTIERFRVAgV0VMTCAoMFx1MDBCMCBTSEFET1cpIC0tLVxuICAgIGNvbnN0IHdlbGxDeCA9IHN5ZW5lUmVjdC5jZW50ZXJYO1xuICAgIGNvbnN0IHdlbGxUb3BZID0gc3llbmVSZWN0LnkgKyAoaXNQb3J0cmFpdCA/IDU4IDogODgpO1xuICAgIGNvbnN0IHdlbGxCb3RZID0gc3llbmVSZWN0LmJvdHRvbSAtIDI0O1xuICAgIGNvbnN0IHdlbGxXID0gTWF0aC5taW4oODYsIHN5ZW5lUmVjdC53aWR0aCAqIDAuMjQpO1xuICAgIGNvbnN0IHdlbGxIID0gTWF0aC5tYXgoNTQsIHdlbGxCb3RZIC0gd2VsbFRvcFkpO1xuXG4gICAgLy8gU3VuIG92ZXJoZWFkXG4gICAgY29uc3Qgc3VuWSA9IHdlbGxUb3BZIC0gMTI7XG4gICAgdGhpcy5nZnguZmlsbFN0eWxlKDB4ZjJiZTQyLCAwLjk1KTtcbiAgICB0aGlzLmdmeC5maWxsQ2lyY2xlKHdlbGxDeCwgc3VuWSwgaXNQb3J0cmFpdCA/IDEyIDogMTYpO1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgyLCAweGQ0OGUxYywgMC43KTtcbiAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUod2VsbEN4LCBzdW5ZLCAoaXNQb3J0cmFpdCA/IDE2IDogMjEpICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMykgKiAyKTtcblxuICAgIC8vIFN0b25lIHdhbGxzIG9mIHRoZSB3ZWxsXG4gICAgdGhpcy5nZnguZmlsbFN0eWxlKDB4ZDljMjk4LCAxKTtcbiAgICB0aGlzLmdmeC5maWxsUmVjdCh3ZWxsQ3ggLSB3ZWxsVyAqIDAuOSwgd2VsbFRvcFkgKyAxMiwgd2VsbFcgKiAxLjgsIHdlbGxIIC0gMTIpO1xuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZSgweDUyM2UyYywgMSk7XG4gICAgdGhpcy5nZnguZmlsbFJlY3Qod2VsbEN4IC0gd2VsbFcgKiAwLjUsIHdlbGxUb3BZICsgMTIsIHdlbGxXLCB3ZWxsSCAtIDEyKTtcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUoMiwgMHg4ZjZiNDAsIDEpO1xuICAgIHRoaXMuZ2Z4LnN0cm9rZVJlY3Qod2VsbEN4IC0gd2VsbFcgKiAwLjUsIHdlbGxUb3BZICsgMTIsIHdlbGxXLCB3ZWxsSCAtIDEyKTtcblxuICAgIC8vIFNoaW1tZXJpbmcgd2F0ZXIgYXQgYm90dG9tIG9mIHdlbGxcbiAgICBjb25zdCB3YXRlckggPSBNYXRoLm1heCgxNCwgd2VsbEggKiAwLjIpO1xuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZSgweDI4ODRiNSwgMC45NSk7XG4gICAgdGhpcy5nZnguZmlsbFJlY3Qod2VsbEN4IC0gd2VsbFcgKiAwLjUgKyAyLCB3ZWxsQm90WSAtIHdhdGVySCwgd2VsbFcgLSA0LCB3YXRlckggLSAyKTtcblxuICAgIC8vIFZlcnRpY2FsIG5vb24gc3VuYmVhbSBzdHJhaWdodCBkb3duIHRvIHRoZSB3YXRlciAoMFx1MDBCMClcbiAgICBjb25zdCBiZWFtQWxwaGEgPSAwLjMyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNCkgKiAwLjA2O1xuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZSgweGZmZGY3MywgYmVhbUFscGhhKTtcbiAgICB0aGlzLmdmeC5maWxsUmVjdCh3ZWxsQ3ggLSB3ZWxsVyAqIDAuMzQsIHN1blkgKyAxMCwgd2VsbFcgKiAwLjY4LCB3ZWxsQm90WSAtIHdhdGVySCAtIHN1blkpO1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZThhODI1LCAwLjkpO1xuICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKHdlbGxDeCwgc3VuWSArIDEyLCB3ZWxsQ3gsIHdlbGxCb3RZIC0gd2F0ZXJIICsgNCk7XG5cbiAgICAvLyBCcmlnaHQgcmVmbGVjdGlvbiBnbG93IG9uIHdhdGVyIHN1cmZhY2VcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHhmZmY1YzIsIDAuODUpO1xuICAgIHRoaXMuZ2Z4LmZpbGxFbGxpcHNlKHdlbGxDeCwgd2VsbEJvdFkgLSB3YXRlckggKyA1LCB3ZWxsVyAqIDAuNTggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1KSAqIDMsIDcpO1xuXG4gICAgLy8gLS0tIFJJR0hUIFBBTkVMOiBBTEVYQU5EUklBJ1MgR05PTU9OICYgSU5URVJBQ1RJVkUgUFJPVFJBQ1RPUiAtLS1cbiAgICBjb25zdCBncm91bmRZID0gdGhpcy5hbGV4QmFzZVk7XG4gICAgY29uc3Qgc3RpY2tYID0gdGhpcy5hbGV4VG9wWDtcbiAgICBjb25zdCBzdGlja1RvcFkgPSB0aGlzLmFsZXhUb3BZO1xuXG4gICAgLy8gQ291cnR5YXJkIGdyb3VuZCBsaW5lXG4gICAgdGhpcy5nZngubGluZVN0eWxlKDMsIDB4OGY2YjQwLCAxKTtcbiAgICB0aGlzLmdmeC5saW5lQmV0d2VlbihhbGV4UmVjdC54ICsgMjAsIGdyb3VuZFksIGFsZXhSZWN0LnJpZ2h0IC0gMjAsIGdyb3VuZFkpO1xuXG4gICAgLy8gVGFyZ2V0IHNoYWRvdyBjYXN0IGJ5IHRoZSA3LjJcdTAwQjAgc3VuYmVhbSAodmlzdWFsbHkgYW1wbGlmaWVkIGJ5IDIuNXggZm9yIGNyaXNwIGdlb21ldHJ5IHJlYWRhYmlsaXR5KVxuICAgIGNvbnN0IHRhcmdldFZpc3VhbFJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKFRBUkdFVF9BTkdMRSAqIDIuNSk7XG4gICAgY29uc3Qgc2hhZG93TGVuID0gTWF0aC50YW4odGFyZ2V0VmlzdWFsUmFkKSAqIHRoaXMuc3RpY2tIZWlnaHQ7XG4gICAgY29uc3Qgc2hhZG93VGlwWCA9IHN0aWNrWCArIHNoYWRvd0xlbjtcblxuICAgIC8vIERyYXcgZGFyayB0ZXJyYWNvdHRhIHNoYWRvdyBhbG9uZyBncm91bmRcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHg1YzM2MjYsIDAuNDUpO1xuICAgIHRoaXMuZ2Z4LmZpbGxSZWN0KHN0aWNrWCwgZ3JvdW5kWSAtIDUsIHNoYWRvd0xlbiwgMTApO1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgzLCAweDhmMzUyMCwgMC45NSk7XG4gICAgdGhpcy5nZngubGluZUJldHdlZW4oc3RpY2tYLCBncm91bmRZLCBzaGFkb3dUaXBYLCBncm91bmRZKTtcblxuICAgIC8vIFRhcmdldCBzaGFkb3cgdGlwIG1hcmtlclxuICAgIGNvbnN0IGFsaWduZWQgPSB0aGlzLmlzQWxpZ25lZCgpO1xuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZShhbGlnbmVkID8gMHg0YzcwMzYgOiAweGI4NGIzMSwgMSk7XG4gICAgdGhpcy5nZnguZmlsbENpcmNsZShzaGFkb3dUaXBYLCBncm91bmRZLCA2KTtcbiAgICB0aGlzLmxhYmVscy50YXJnZXRIaW50LnNldFBvc2l0aW9uKHNoYWRvd1RpcFgsIGdyb3VuZFkgKyA5KTtcbiAgICB0aGlzLmxhYmVscy50YXJnZXRIaW50LnNldENvbG9yKGFsaWduZWQgPyAnIzJmNWMxZScgOiAnIzhmMzUyMCcpO1xuXG4gICAgLy8gVmVydGljYWwgT2JlbGlzayAvIFN1bmRpYWwgU3RpY2sgKEdub21vbilcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHhkNGI2ODYsIDEpO1xuICAgIHRoaXMuZ2Z4LmZpbGxSZWN0KHN0aWNrWCAtIDcsIHN0aWNrVG9wWSwgMTQsIHRoaXMuc3RpY2tIZWlnaHQpO1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgyLCAweDZiNGMyYSwgMSk7XG4gICAgdGhpcy5nZnguc3Ryb2tlUmVjdChzdGlja1ggLSA3LCBzdGlja1RvcFksIDE0LCB0aGlzLnN0aWNrSGVpZ2h0KTtcbiAgICAvLyBQb2ludGVkIG9iZWxpc2sgY2FwXG4gICAgdGhpcy5nZnguZmlsbFN0eWxlKDB4Yzk5MjJjLCAxKTtcbiAgICB0aGlzLmdmeC5maWxsVHJpYW5nbGUoc3RpY2tYIC0gNywgc3RpY2tUb3BZLCBzdGlja1ggKyA3LCBzdGlja1RvcFksIHN0aWNrWCwgc3RpY2tUb3BZIC0gMTQpO1xuXG4gICAgLy8gQnJhc3MgR2VvbWV0cmljIFByb3RyYWN0b3IgQXJjIGFuY2hvcmVkIGF0IHRvcCBvZiBzdGlja1xuICAgIGNvbnN0IHBSYWQgPSB0aGlzLnByb3RyYWN0b3JSYWRpdXM7XG4gICAgY29uc3Qgc3RhcnRBbmdsZSA9IE1hdGguUEkgKiAwLjU7IC8vIHN0cmFpZ2h0IGRvd25cbiAgICBjb25zdCBlbmRBbmdsZSA9IE1hdGguUEkgKiAwLjUgLSBQaGFzZXIuTWF0aC5EZWdUb1JhZChNQVhfQU5HTEUgKiAyLjUpO1xuXG4gICAgdGhpcy5nZnguZmlsbFN0eWxlKDB4ZjJkNzk0LCAwLjIyKTtcbiAgICB0aGlzLmdmeC5zbGljZShzdGlja1gsIHN0aWNrVG9wWSwgcFJhZCwgZW5kQW5nbGUsIHN0YXJ0QW5nbGUsIGZhbHNlKTtcbiAgICB0aGlzLmdmeC5maWxsUGF0aCgpO1xuXG4gICAgdGhpcy5nZngubGluZVN0eWxlKDIuNSwgMHhhNjdjNDcsIDAuOSk7XG4gICAgdGhpcy5nZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5nZnguYXJjKHN0aWNrWCwgc3RpY2tUb3BZLCBwUmFkLCBlbmRBbmdsZSwgc3RhcnRBbmdsZSwgZmFsc2UpO1xuICAgIHRoaXMuZ2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERlZ3JlZSB0aWNrIG1hcmtzIG9uIHByb3RyYWN0b3IgKDBcdTAwQjAsIDVcdTAwQjAsIDEwXHUwMEIwLCAxNVx1MDBCMClcbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPD0gTUFYX0FOR0xFOyBkZWcgKz0gMSkge1xuICAgICAgY29uc3QgYSA9IE1hdGguUEkgKiAwLjUgLSBQaGFzZXIuTWF0aC5EZWdUb1JhZChkZWcgKiAyLjUpO1xuICAgICAgY29uc3QgaXNNYWpvciA9IGRlZyAlIDUgPT09IDA7XG4gICAgICBjb25zdCBpbm5lciA9IGlzTWFqb3IgPyBwUmFkIC0gMTQgOiBwUmFkIC0gNztcbiAgICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZShpc01ham9yID8gMiA6IDEsIDB4N2Q1ODJjLCAwLjc1KTtcbiAgICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgICBzdGlja1ggKyBNYXRoLmNvcyhhKSAqIGlubmVyLFxuICAgICAgICBzdGlja1RvcFkgKyBNYXRoLnNpbihhKSAqIGlubmVyLFxuICAgICAgICBzdGlja1ggKyBNYXRoLmNvcyhhKSAqIHBSYWQsXG4gICAgICAgIHN0aWNrVG9wWSArIE1hdGguc2luKGEpICogcFJhZFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBQbGF5ZXIncyBjdXJyZW50IGludGVyYWN0aXZlIFN1bmJlYW0gUmF5XG4gICAgY29uc3QgY3VyVmlzdWFsUmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQodGhpcy5jdXJyZW50QW5nbGUgKiAyLjUpO1xuICAgIGNvbnN0IHJheUdyb3VuZFggPSBzdGlja1ggKyBNYXRoLnRhbihjdXJWaXN1YWxSYWQpICogdGhpcy5zdGlja0hlaWdodDtcblxuICAgIC8vIFN1bmJlYW0gcG9seWdvbiAoc29mdCBzdW5saXQgY29uZSlcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoYWxpZ25lZCA/IDB4OGFkNjY3IDogMHhmZmQ3NWUsIDAuMjYpO1xuICAgIHRoaXMuZ2Z4LmZpbGxUcmlhbmdsZShzdGlja1gsIHN0aWNrVG9wWSwgc3RpY2tYLCBncm91bmRZLCByYXlHcm91bmRYLCBncm91bmRZKTtcblxuICAgIC8vIENyaXNwIHN1bmJlYW0gcmF5IGxpbmUgZXh0ZW5kaW5nIHNsaWdodGx5IGFib3ZlIHRoZSBvYmVsaXNrIHRpcCB0b3dhcmQgdGhlIHNreVxuICAgIGNvbnN0IHNreVggPSBzdGlja1ggLSBNYXRoLnNpbihjdXJWaXN1YWxSYWQpICogMzQ7XG4gICAgY29uc3Qgc2t5WSA9IHN0aWNrVG9wWSAtIE1hdGguY29zKGN1clZpc3VhbFJhZCkgKiAzNDtcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUoMy41LCBhbGlnbmVkID8gMHg0YzcwMzYgOiAweGQ5OTIxNiwgMSk7XG4gICAgdGhpcy5nZngubGluZUJldHdlZW4oc2t5WCwgc2t5WSwgcmF5R3JvdW5kWCwgZ3JvdW5kWSk7XG5cbiAgICAvLyBEcmFnZ2FibGUgZ29sZGVuIGhhbmRsZSBzaXR0aW5nIG9uIHRoZSBwcm90cmFjdG9yIHJpbVxuICAgIGNvbnN0IGhhbmRsZUFuZ2xlID0gTWF0aC5QSSAqIDAuNSAtIGN1clZpc3VhbFJhZDtcbiAgICB0aGlzLmhhbmRsZVggPSBzdGlja1ggKyBNYXRoLmNvcyhoYW5kbGVBbmdsZSkgKiBwUmFkO1xuICAgIHRoaXMuaGFuZGxlWSA9IHN0aWNrVG9wWSArIE1hdGguc2luKGhhbmRsZUFuZ2xlKSAqIHBSYWQ7XG4gICAgdGhpcy5oYW5kbGVIaXRab25lLnNldFBvc2l0aW9uKHRoaXMuaGFuZGxlWCwgdGhpcy5oYW5kbGVZKTtcblxuICAgIC8vIEdsb3dpbmcgaGFuZGxlIHB1bHNlXG4gICAgY29uc3QgcHVsc2UgPSAxOCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuNSkgKiAzO1xuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZShhbGlnbmVkID8gMHg2MmEzNDMgOiAweGU4Yjg0YiwgMC4zNSk7XG4gICAgdGhpcy5nZnguZmlsbENpcmNsZSh0aGlzLmhhbmRsZVgsIHRoaXMuaGFuZGxlWSwgcHVsc2UpO1xuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZShhbGlnbmVkID8gMHg0YzcwMzYgOiAweGNmNWQ0MCwgMSk7XG4gICAgdGhpcy5nZnguZmlsbENpcmNsZSh0aGlzLmhhbmRsZVgsIHRoaXMuaGFuZGxlWSwgMTIpO1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmOGU3LCAxKTtcbiAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUodGhpcy5oYW5kbGVYLCB0aGlzLmhhbmRsZVksIDEyKTtcblxuICAgIC8vIEFuZ2xlIHJlYWRvdXQgYmFkZ2VcbiAgICB0aGlzLmxhYmVscy5hbmdsZVJlYWRvdXQuc2V0VGV4dChgJHt0aGlzLmN1cnJlbnRBbmdsZS50b0ZpeGVkKDEpfVx1MDBCMGApO1xuICAgIHRoaXMubGFiZWxzLmFuZ2xlUmVhZG91dC5zZXRQb3NpdGlvbihcbiAgICAgIE1hdGgubWluKGFsZXhSZWN0LnJpZ2h0IC0gNTQsIHRoaXMuaGFuZGxlWCArIDQ2KSxcbiAgICAgIE1hdGgubWF4KGFsZXhSZWN0LnkgKyA2OCwgdGhpcy5oYW5kbGVZIC0gMTIpXG4gICAgKTtcbiAgICB0aGlzLmxhYmVscy5hbmdsZVJlYWRvdXQuc2V0Q29sb3IoYWxpZ25lZCA/ICcjMmQ1YzFlJyA6ICcjMTg0YTY4Jyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnYW1lU3RhdGUgfSBmcm9tICcuLi9zdGF0ZSc7XG5pbXBvcnQgeyB1aSB9IGZyb20gJy4uL3VpJztcblxuaW50ZXJmYWNlIFNwbGFzaERyb3Age1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBWZXNzZWxTdGF0ZSB7XG4gIGlkOiAnZ29sZCcgfCAnY3Jvd24nO1xuICBsYWJlbDogc3RyaW5nO1xuICBiYXNlTWw6IG51bWJlcjtcbiAgZGlzcGxhY2VkTWw6IG51bWJlcjtcbiAgY3VycmVudE1sOiBudW1iZXI7XG4gIHN1Ym1lcmdlZDogYm9vbGVhbjtcbiAgbWVhc3VyZWRPbmNlOiBib29sZWFuO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBob21lWTogbnVtYmVyO1xuICBzdWJtZXJnZWRZOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDaGFwdGVyMlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtYXRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZlc3NlbHM6IFZlc3NlbFN0YXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBkcm9wczogU3BsYXNoRHJvcFtdID0gW107XG4gIHByaXZhdGUgbGFiZWxzOiBSZWNvcmQ8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4gPSB7fTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NoYXB0ZXIyU2NlbmUnIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5kcm9wcyA9IFtdO1xuICAgIHRoaXMudmVzc2VscyA9IFtdO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19iYXRoaG91c2UnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLm1hdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5nZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgY29uc3QgdGl0bGVTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjNWEyNDE1JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH07XG4gICAgY29uc3QgcmVhZG91dFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICBjb2xvcjogJyMxODRhNjgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmJmNGUyJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogNCB9LFxuICAgIH07XG4gICAgY29uc3Qgd2VpZ2h0U3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjMmMyMTE3JyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmN2VlZDYnLFxuICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNCB9LFxuICAgIH07XG5cbiAgICB0aGlzLmxhYmVscyA9IHtcbiAgICAgIGJhbGFuY2VCYW5uZXI6IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjY5NiBFcXVhbCBXZWlnaHQ6IFB1cmUgR29sZCBCYXIgKDEsMDAwIGcpID0gUm95YWwgQ3Jvd24gKDEsMDAwIGcpJywgd2VpZ2h0U3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKSxcbiAgICAgIGdvbGRUaXRsZTogdGhpcy5hZGQudGV4dCgwLCAwLCAnVkVTU0VMIEEgXHUyMDIyIFBVUkUgR09MRCcsIHRpdGxlU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKSxcbiAgICAgIGNyb3duVGl0bGU6IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1ZFU1NFTCBCIFx1MjAyMiBST1lBTCBDUk9XTicsIHRpdGxlU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKSxcbiAgICAgIGdvbGRSZWFkb3V0OiB0aGlzLmFkZC50ZXh0KDAsIDAsICcxNTAgbUwnLCByZWFkb3V0U3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKSxcbiAgICAgIGNyb3duUmVhZG91dDogdGhpcy5hZGQudGV4dCgwLCAwLCAnMTUwIG1MJywgcmVhZG91dFN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMCksXG4gICAgfTtcblxuICAgIGNvbnN0IGdvbGRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ29sZF9iYXInKS5zZXRPcmlnaW4oMC41KS5zZXRJbnRlcmFjdGl2ZSh7IGN1cnNvcjogJ3BvaW50ZXInIH0pO1xuICAgIGNvbnN0IGNyb3duU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Nyb3duJykuc2V0T3JpZ2luKDAuNSkuc2V0SW50ZXJhY3RpdmUoeyBjdXJzb3I6ICdwb2ludGVyJyB9KTtcblxuICAgIHRoaXMudmVzc2VscyA9IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnb2xkJyxcbiAgICAgICAgbGFiZWw6ICdQdXJlIEdvbGQgQmFyJyxcbiAgICAgICAgYmFzZU1sOiAxNTAsXG4gICAgICAgIGRpc3BsYWNlZE1sOiA1MixcbiAgICAgICAgY3VycmVudE1sOiAxNTAsXG4gICAgICAgIHN1Ym1lcmdlZDogZmFsc2UsXG4gICAgICAgIG1lYXN1cmVkT25jZTogZmFsc2UsXG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIHc6IDE2MCxcbiAgICAgICAgaDogMjIwLFxuICAgICAgICBzcHJpdGU6IGdvbGRTcHJpdGUsXG4gICAgICAgIGhvbWVZOiAwLFxuICAgICAgICBzdWJtZXJnZWRZOiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjcm93bicsXG4gICAgICAgIGxhYmVsOiAnUm95YWwgQ3Jvd24nLFxuICAgICAgICBiYXNlTWw6IDE1MCxcbiAgICAgICAgZGlzcGxhY2VkTWw6IDc0LFxuICAgICAgICBjdXJyZW50TWw6IDE1MCxcbiAgICAgICAgc3VibWVyZ2VkOiBmYWxzZSxcbiAgICAgICAgbWVhc3VyZWRPbmNlOiBmYWxzZSxcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgdzogMTYwLFxuICAgICAgICBoOiAyMjAsXG4gICAgICAgIHNwcml0ZTogY3Jvd25TcHJpdGUsXG4gICAgICAgIGhvbWVZOiAwLFxuICAgICAgICBzdWJtZXJnZWRZOiAwLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgLy8gQm90aCB0YXAtdG8tdG9nZ2xlIEFORCB2ZXJ0aWNhbCBkcmFnIHdvcmsgbmF0dXJhbGx5IVxuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZlc3NlbHMpIHtcbiAgICAgIGxldCBkcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIGxldCBzdGFydFkgPSAwO1xuXG4gICAgICB2LnNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHVpLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgICAgZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgICAgIHN0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgICAgdGhpcy5pbnB1dC5zZXREcmFnZ2FibGUodi5zcHJpdGUsIHRydWUpO1xuICAgICAgfSk7XG5cbiAgICAgIHYuc3ByaXRlLm9uKCdkcmFnJywgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX2RyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKHVpLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgICAgaWYgKE1hdGguYWJzKGRyYWdZIC0gc3RhcnRZKSA+IDEwKSBkcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgICB2LnNwcml0ZS55ID0gUGhhc2VyLk1hdGguQ2xhbXAoZHJhZ1ksIHYuaG9tZVkgLSAxMiwgdi5zdWJtZXJnZWRZICsgOCk7XG4gICAgICB9KTtcblxuICAgICAgdi5zcHJpdGUub24oJ2RyYWdlbmQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh1aS5pc01vZGFsT3BlbigpKSByZXR1cm47XG4gICAgICAgIGlmIChkcmFnTW92ZWQpIHtcbiAgICAgICAgICBjb25zdCBtaWRZID0gKHYuaG9tZVkgKyB2LnN1Ym1lcmdlZFkpICogMC41O1xuICAgICAgICAgIHRoaXMuc2V0U3VibWVyZ2VkKHYsIHYuc3ByaXRlLnkgPj0gbWlkWSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZXRTdWJtZXJnZWQodiwgIXYuc3VibWVyZ2VkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIC8vIEZhbGxiYWNrIHRhcCB3aGVuIHBvaW50ZXJ1cCBmaXJlcyB3aXRob3V0IGRyYWdcbiAgICAgIHYuc3ByaXRlLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICAgIGlmICh1aS5pc01vZGFsT3BlbigpIHx8IGRyYWdNb3ZlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLnNldFN1Ym1lcmdlZCh2LCAhdi5zdWJtZXJnZWQpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zZXR1cERvY2soKTtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB0aGlzLmxheW91dChzaXplLndpZHRoLCBzaXplLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyMjAsICgpID0+IHtcbiAgICAgIHVpLnNob3dDb25jZXB0SWZVbnNlZW4oJ2J1b3lhbmN5X2Rpc3BsYWNlbWVudCcpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cERvY2soKTogdm9pZCB7XG4gICAgdWkuc2V0RG9ja0NvbnRlbnQoYFxuICAgICAgPGRpdiBjbGFzcz1cImRvY2stcHJvbXB0XCIgaWQ9XCJjaDItc3RhdHVzXCI+PHN0cm9uZz5CdW95YW5jeSBMYWI6PC9zdHJvbmc+IFRhcCBvciBkcmFnIEJPVEggdGhlIDxzdHJvbmc+R29sZCBCYXI8L3N0cm9uZz4gYW5kIHRoZSA8c3Ryb25nPlJveWFsIENyb3duPC9zdHJvbmc+IGludG8gdGhlIHdhdGVyIHZlc3NlbHMgdG8gbWVhc3VyZSBkaXNwbGFjZW1lbnQhPC9kaXY+XG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6OHB4O1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiY2gyLWRpcC1hbGxcIiBjbGFzcz1cImJ0biBidG4tYXp1cmUgYnRuLWNvbXBhY3RcIiB0eXBlPVwiYnV0dG9uXCI+U3VibWVyZ2UgQm90aDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiY2gyLWRlZHVjZVwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5IGJ0bi1jb21wYWN0XCIgdHlwZT1cImJ1dHRvblwiPk1ha2UgRGVkdWN0aW9uPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGNvbnN0IGRvY2sgPSB1aS5nZXREb2NrRWxlbWVudCgpO1xuICAgIGRvY2sucXVlcnlTZWxlY3RvcignI2NoMi1kaXAtYWxsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHVpLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgIGNvbnN0IGFueVVwID0gdGhpcy52ZXNzZWxzLnNvbWUoKHYpID0+ICF2LnN1Ym1lcmdlZCk7XG4gICAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52ZXNzZWxzKSB7XG4gICAgICAgIHRoaXMuc2V0U3VibWVyZ2VkKHYsIGFueVVwKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBkb2NrLnF1ZXJ5U2VsZWN0b3IoJyNjaDItZGVkdWNlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHVpLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgIGNvbnN0IGJvdGhNZWFzdXJlZCA9IHRoaXMudmVzc2Vscy5ldmVyeSgodikgPT4gdi5tZWFzdXJlZE9uY2UpO1xuICAgICAgaWYgKCFib3RoTWVhc3VyZWQpIHtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXkoJ3dyb25nJyk7XG4gICAgICAgIHVpLnNob3dUb2FzdCgnU3VibWVyZ2UgQk9USCB0aGUgUHVyZSBHb2xkIEJhciBhbmQgdGhlIFJveWFsIENyb3duIGZpcnN0IHRvIGNvbXBhcmUgd2F0ZXIgbGV2ZWxzIScsIDI2MDApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBnYW1lQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHVpLm9wZW5CdW95YW5jeURlZHVjdGlvbigoKSA9PiB7XG4gICAgICAgIGdhbWVTdGF0ZS5hd2FyZEJhZGdlKCdjcm93bl9kZXRlY3RpdmUnLCAxNTApO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldFN1Ym1lcmdlZCh2OiBWZXNzZWxTdGF0ZSwgc3VibWVyZ2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY2hhbmdlZCA9IHYuc3VibWVyZ2VkICE9PSBzdWJtZXJnZWQ7XG4gICAgdi5zdWJtZXJnZWQgPSBzdWJtZXJnZWQ7XG4gICAgaWYgKHN1Ym1lcmdlZCkge1xuICAgICAgdi5tZWFzdXJlZE9uY2UgPSB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih2LnNwcml0ZSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHYuc3ByaXRlLFxuICAgICAgeTogc3VibWVyZ2VkID8gdi5zdWJtZXJnZWRZIDogdi5ob21lWSxcbiAgICAgIGR1cmF0aW9uOiAzNjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICBnYW1lQXVkaW8ucGxheSgnc3BsYXNoJywgeyB2b2x1bWU6IHN1Ym1lcmdlZCA/IDAuNzIgOiAwLjQ1LCByYXRlOiBzdWJtZXJnZWQgPyAxLjAgOiAxLjI1IH0pO1xuICAgICAgaWYgKHN1Ym1lcmdlZCkge1xuICAgICAgICB0aGlzLnNwYXduU3BsYXNoKHYueCwgdi55ICsgdi5oICogMC40NCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVEb2NrU3RhdHVzKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BsYXNoKGN4OiBudW1iZXIsIHdhdGVyWTogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICB0aGlzLmRyb3BzLnB1c2goe1xuICAgICAgICB4OiBjeCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTM2LCAzNiksXG4gICAgICAgIHk6IHdhdGVyWSxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtOTUsIDk1KSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTYwLCAtNjUpLFxuICAgICAgICByOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMywgNiksXG4gICAgICAgIGxpZmU6IDAuNjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURvY2tTdGF0dXMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhdHVzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2gyLXN0YXR1cycpO1xuICAgIGNvbnN0IGRpcEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaDItZGlwLWFsbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICBjb25zdCBkZWRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2gyLWRlZHVjZScpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoIXN0YXR1c0VsIHx8ICFkaXBCdG4gfHwgIWRlZEJ0bikgcmV0dXJuO1xuXG4gICAgY29uc3QgYWxsRG93biA9IHRoaXMudmVzc2Vscy5ldmVyeSgodikgPT4gdi5zdWJtZXJnZWQpO1xuICAgIGRpcEJ0bi50ZXh0Q29udGVudCA9IGFsbERvd24gPyAnTGlmdCBCb3RoJyA6ICdTdWJtZXJnZSBCb3RoJztcblxuICAgIGNvbnN0IGJvdGhNZWFzdXJlZCA9IHRoaXMudmVzc2Vscy5ldmVyeSgodikgPT4gdi5tZWFzdXJlZE9uY2UpO1xuICAgIGlmIChib3RoTWVhc3VyZWQpIHtcbiAgICAgIHN0YXR1c0VsLmlubmVySFRNTCA9IGA8c3Ryb25nPk1lYXN1cmVkITwvc3Ryb25nPiBHb2xkOiA8c3Ryb25nPis1MiBtTDwvc3Ryb25nPiB2cy4gQ3Jvd246IDxzdHJvbmc+Kzc0IG1MPC9zdHJvbmc+LiBUYXAgPHN0cm9uZz5NYWtlIERlZHVjdGlvbjwvc3Ryb25nPiB0byBzb2x2ZSB0aGUgbXlzdGVyeSFgO1xuICAgICAgZGVkQnRuLmNsYXNzTGlzdC5hZGQoJ2J0bi1vbGl2ZScpO1xuICAgICAgZGVkQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2J0bi1wcmltYXJ5Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMudmVzc2Vscy5maW5kKCh2KSA9PiAhdi5tZWFzdXJlZE9uY2UpPy5sYWJlbCA/PyAnb2JqZWN0JztcbiAgICAgIHN0YXR1c0VsLmlubmVySFRNTCA9IGA8c3Ryb25nPktlZXAgVGVzdGluZzo8L3N0cm9uZz4gTm93IGxvd2VyIHRoZSA8c3Ryb25nPiR7cmVtYWluaW5nfTwvc3Ryb25nPiBpbnRvIGl0cyB2ZXNzZWwgdG8gY29tcGFyZSB3YXRlciBsZXZlbHMhYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMuYmcud2lkdGgsIGggLyB0aGlzLmJnLmhlaWdodCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShzY2FsZSk7XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjA1O1xuICAgIGNvbnN0IHRvcFNhZmUgPSBpc1BvcnRyYWl0ID8gMTA0IDogNzY7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzUG9ydHJhaXQgPyAxMzIgOiA5ODtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMjQwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgdGhpcy5sYWJlbHMuYmFsYW5jZUJhbm5lclxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjUsIHRvcFNhZmUgKyAxNilcbiAgICAgIC5zZXRGb250U2l6ZSh3IDwgNjQwID8gMTEgOiAxNCk7XG5cbiAgICBjb25zdCB2ZXNzZWxXID0gTWF0aC5taW4oMjAwLCBNYXRoLm1heCgxMjIsIHcgKiAoaXNQb3J0cmFpdCA/IDAuMzggOiAwLjIyKSkpO1xuICAgIGNvbnN0IHZlc3NlbEggPSBNYXRoLm1pbigyNDAsIE1hdGgubWF4KDE1MCwgdXNhYmxlSCAqIDAuNTQpKTtcbiAgICBjb25zdCB2ZXNzZWxUb3BZID0gdG9wU2FmZSArIHVzYWJsZUggLSB2ZXNzZWxIIC0gMjg7XG4gICAgY29uc3Qgc3ByZWFkID0gTWF0aC5taW4odyAqIDAuMjUsIHZlc3NlbFcgKiAwLjg1ICsgNDgpO1xuXG4gICAgY29uc3QgeHMgPSBbdyAqIDAuNSAtIHNwcmVhZCwgdyAqIDAuNSArIHNwcmVhZF07XG5cbiAgICB0aGlzLnZlc3NlbHMuZm9yRWFjaCgodiwgaWR4KSA9PiB7XG4gICAgICB2LnggPSB4c1tpZHhdO1xuICAgICAgdi55ID0gdmVzc2VsVG9wWTtcbiAgICAgIHYudyA9IHZlc3NlbFc7XG4gICAgICB2LmggPSB2ZXNzZWxIO1xuICAgICAgdi5ob21lWSA9IHZlc3NlbFRvcFkgLSBNYXRoLm1pbig1NCwgdXNhYmxlSCAqIDAuMTYpO1xuICAgICAgdi5zdWJtZXJnZWRZID0gdmVzc2VsVG9wWSArIHZlc3NlbEggKiAwLjY4O1xuXG4gICAgICBjb25zdCB0YXJnZXRTcHJpdGVXID0gTWF0aC5taW4odmVzc2VsVyAqIDAuNjgsIDExNCk7XG4gICAgICBjb25zdCBzcFNjYWxlID0gdGFyZ2V0U3ByaXRlVyAvIHYuc3ByaXRlLndpZHRoO1xuICAgICAgdi5zcHJpdGUuc2V0U2NhbGUoc3BTY2FsZSk7XG4gICAgICB2LnNwcml0ZS5zZXRQb3NpdGlvbih2LngsIHYuc3VibWVyZ2VkID8gdi5zdWJtZXJnZWRZIDogdi5ob21lWSk7XG4gICAgICB2LnNwcml0ZS5zZXREZXB0aCg1KTtcbiAgICB9KTtcblxuICAgIHRoaXMubGFiZWxzLmdvbGRUaXRsZS5zZXRQb3NpdGlvbih4c1swXSwgdmVzc2VsVG9wWSArIHZlc3NlbEggKyAxNikuc2V0Rm9udFNpemUodyA8IDY0MCA/IDEzIDogMTYpO1xuICAgIHRoaXMubGFiZWxzLmNyb3duVGl0bGUuc2V0UG9zaXRpb24oeHNbMV0sIHZlc3NlbFRvcFkgKyB2ZXNzZWxIICsgMTYpLnNldEZvbnRTaXplKHcgPCA2NDAgPyAxMyA6IDE2KTtcbiAgICB0aGlzLmxhYmVscy5nb2xkUmVhZG91dC5zZXRQb3NpdGlvbih4c1swXSwgdmVzc2VsVG9wWSArIDI2KS5zZXRGb250U2l6ZSh3IDwgNjQwID8gMTQgOiAxNyk7XG4gICAgdGhpcy5sYWJlbHMuY3Jvd25SZWFkb3V0LnNldFBvc2l0aW9uKHhzWzFdLCB2ZXNzZWxUb3BZICsgMjYpLnNldEZvbnRTaXplKHcgPCA2NDAgPyAxNCA6IDE3KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52ZXNzZWxzKSB7XG4gICAgICBjb25zdCB0YXJnZXRNbCA9IHYuc3VibWVyZ2VkID8gdi5iYXNlTWwgKyB2LmRpc3BsYWNlZE1sIDogdi5iYXNlTWw7XG4gICAgICB2LmN1cnJlbnRNbCA9IFBoYXNlci5NYXRoLkxpbmVhcih2LmN1cnJlbnRNbCwgdGFyZ2V0TWwsIE1hdGgubWluKDEsIGR0ICogOCkpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzcGxhc2ggZHJvcGxldHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5kcm9wcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuZHJvcHNbaV07XG4gICAgICBkLnZ5ICs9IDQyMCAqIGR0O1xuICAgICAgZC54ICs9IGQudnggKiBkdDtcbiAgICAgIGQueSArPSBkLnZ5ICogZHQ7XG4gICAgICBkLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoZC5saWZlIDw9IDApIHRoaXMuZHJvcHMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd0xhYigpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGFiKCk6IHZvaWQge1xuICAgIHRoaXMubWF0R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5nZnguY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHBhcHlydXMgc3RhZ2UgbWF0IGJlaGluZCB2ZXNzZWxzIGFuZCBzcHJpdGVzXG4gICAgaWYgKHRoaXMudmVzc2Vscy5sZW5ndGggPT09IDIpIHtcbiAgICAgIGNvbnN0IGxlZnRWID0gdGhpcy52ZXNzZWxzWzBdO1xuICAgICAgY29uc3QgcmlnaHRWID0gdGhpcy52ZXNzZWxzWzFdO1xuICAgICAgY29uc3QgcGFkID0gMjg7XG4gICAgICBjb25zdCBib3hYID0gbGVmdFYueCAtIGxlZnRWLncgKiAwLjUgLSBwYWQ7XG4gICAgICBjb25zdCBib3hZID0gbGVmdFYuaG9tZVkgLSA0NjtcbiAgICAgIGNvbnN0IGJveFcgPSByaWdodFYueCArIHJpZ2h0Vi53ICogMC41ICsgcGFkIC0gYm94WDtcbiAgICAgIGNvbnN0IGJveEggPSBsZWZ0Vi55ICsgbGVmdFYuaCArIDQ0IC0gYm94WTtcblxuICAgICAgdGhpcy5tYXRHZnguZmlsbFN0eWxlKDB4ZjlmMWRkLCAwLjg2KTtcbiAgICAgIHRoaXMubWF0R2Z4LmZpbGxSb3VuZGVkUmVjdChib3hYLCBib3hZLCBib3hXLCBib3hILCAxNik7XG4gICAgICB0aGlzLm1hdEdmeC5saW5lU3R5bGUoMi41LCAweGE2N2M0NywgMC45NSk7XG4gICAgICB0aGlzLm1hdEdmeC5zdHJva2VSb3VuZGVkUmVjdChib3hYLCBib3hZLCBib3hXLCBib3hILCAxNik7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudmVzc2Vscykge1xuICAgICAgY29uc3QgbGVmdCA9IHYueCAtIHYudyAqIDAuNTtcbiAgICAgIGNvbnN0IHRvcCA9IHYueTtcbiAgICAgIGNvbnN0IGJvdCA9IHYueSArIHYuaDtcblxuICAgICAgLy8gR29sZGVuIHN1c3BlbnNpb24gY2hhaW4gZnJvbSBob29rIGFib3ZlIGRvd24gdG8gb2JqZWN0IChiZWhpbmQgc3ByaXRlKVxuICAgICAgdGhpcy5tYXRHZngubGluZVN0eWxlKDIuNSwgMHhiNTgyMmEsIDAuOTUpO1xuICAgICAgdGhpcy5tYXRHZngubGluZUJldHdlZW4odi54LCB2LmhvbWVZIC0gMzYsIHYueCwgdi5zcHJpdGUueSk7XG4gICAgICB0aGlzLm1hdEdmeC5maWxsU3R5bGUoMHhjOTkyMmMsIDEpO1xuICAgICAgdGhpcy5tYXRHZnguZmlsbENpcmNsZSh2LngsIHYuaG9tZVkgLSAzNiwgNSk7XG5cbiAgICAgIC8vIE1hcCAxMDAgbUwgLT4gYm90dG9tKzEyJSAsIDI1MCBtTCAtPiB0b3ArMTYlXG4gICAgICBjb25zdCBtbFRvWSA9IChtbDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5DbGFtcCgobWwgLSAxMDApIC8gMTUwLCAwLCAxKTtcbiAgICAgICAgcmV0dXJuIFBoYXNlci5NYXRoLkxpbmVhcihib3QgLSAxMiwgdG9wICsgMjgsIHQpO1xuICAgICAgfTtcblxuICAgICAgY29uc3Qgd2F0ZXJUb3BZID0gbWxUb1kodi5jdXJyZW50TWwpO1xuICAgICAgY29uc3QgYmFzZUxpbmVZID0gbWxUb1kodi5iYXNlTWwpO1xuXG4gICAgICAvLyBUcmFuc2x1Y2VudCBsYXBpcy1henVyZSB3YXRlciBib2R5XG4gICAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHgyODg0YjUsIDAuNDQpO1xuICAgICAgdGhpcy5nZnguZmlsbFJlY3QobGVmdCArIDQsIHdhdGVyVG9wWSwgdi53IC0gOCwgYm90IC0gd2F0ZXJUb3BZIC0gMyk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIHNoaW1tZXJpbmcgd2F0ZXIgc3VyZmFjZSB3YXZlXG4gICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMywgMHg2ZmQwZmYsIDAuOTUpO1xuICAgICAgdGhpcy5nZnguYmVnaW5QYXRoKCk7XG4gICAgICBjb25zdCBzZWdzID0gMTI7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzZWdzOyBpKyspIHtcbiAgICAgICAgY29uc3QgcHggPSBsZWZ0ICsgNCArICgodi53IC0gOCkgKiBpKSAvIHNlZ3M7XG4gICAgICAgIGNvbnN0IHB5ID0gd2F0ZXJUb3BZICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNCArIGkgKiAwLjggKyAodi5pZCA9PT0gJ2Nyb3duJyA/IDIgOiAwKSkgKiAyLjI7XG4gICAgICAgIGlmIChpID09PSAwKSB0aGlzLmdmeC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSB0aGlzLmdmeC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gRGFzaGVkIGJhc2VsaW5lIHJlZmVyZW5jZSAoMTUwIG1MKSB3aGVuIGRpc3BsYWNlZFxuICAgICAgaWYgKHYuY3VycmVudE1sID4gdi5iYXNlTWwgKyAyKSB7XG4gICAgICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgxLjUsIDB4Yjg0YjMxLCAwLjg1KTtcbiAgICAgICAgZm9yIChsZXQgc3ggPSBsZWZ0ICsgODsgc3ggPCBsZWZ0ICsgdi53IC0gMTA7IHN4ICs9IDEwKSB7XG4gICAgICAgICAgdGhpcy5nZngubGluZUJldHdlZW4oc3gsIGJhc2VMaW5lWSwgc3ggKyA1LCBiYXNlTGluZVkpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdsYXNzIGN5bGluZGVyIG91dGxpbmUgJiBncmFkdWF0aW9uIG1hcmtzICgxMDAsIDE1MCwgMjAwLCAyNTAgbUwpXG4gICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMy41LCAweDVjNDkzNiwgMC45NSk7XG4gICAgICB0aGlzLmdmeC5zdHJva2VSb3VuZGVkUmVjdChsZWZ0LCB0b3AsIHYudywgdi5oLCB7IHRsOiA0LCB0cjogNCwgYmw6IDEyLCBicjogMTIgfSk7XG5cbiAgICAgIGZvciAoY29uc3QgbWFyayBvZiBbMTAwLCAxNTAsIDIwMCwgMjUwXSkge1xuICAgICAgICBjb25zdCBteSA9IG1sVG9ZKG1hcmspO1xuICAgICAgICB0aGlzLmdmeC5saW5lU3R5bGUobWFyayA9PT0gMTUwID8gMi41IDogMS41LCAweDVjNDkzNiwgMC43NSk7XG4gICAgICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKGxlZnQgKyA0LCBteSwgbGVmdCArIDE4LCBteSk7XG4gICAgICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKGxlZnQgKyB2LncgLSAxOCwgbXksIGxlZnQgKyB2LncgLSA0LCBteSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSBsaXZlIG1MIHJlYWRvdXRcbiAgICAgIGNvbnN0IHNob3duTWwgPSBNYXRoLnJvdW5kKHYuY3VycmVudE1sKTtcbiAgICAgIGNvbnN0IGRpZmYgPSBzaG93bk1sIC0gdi5iYXNlTWw7XG4gICAgICBjb25zdCByZWFkb3V0VGV4dCA9IGRpZmYgPiAwID8gYCR7c2hvd25NbH0gbUwgKCske2RpZmZ9KWAgOiBgJHtzaG93bk1sfSBtTGA7XG4gICAgICBjb25zdCByZWFkb3V0T2JqID0gdi5pZCA9PT0gJ2dvbGQnID8gdGhpcy5sYWJlbHMuZ29sZFJlYWRvdXQgOiB0aGlzLmxhYmVscy5jcm93blJlYWRvdXQ7XG4gICAgICByZWFkb3V0T2JqLnNldFRleHQocmVhZG91dFRleHQpO1xuICAgICAgcmVhZG91dE9iai5zZXRDb2xvcihkaWZmID4gNjAgPyAnIzhmMzUyMCcgOiBkaWZmID4gMCA/ICcjMmY1YzFlJyA6ICcjMTg0YTY4Jyk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBzcGxhc2ggZHJvcGxldHNcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kcm9wcykge1xuICAgICAgdGhpcy5nZnguZmlsbFN0eWxlKDB4NmZkMGZmLCBQaGFzZXIuTWF0aC5DbGFtcChkLmxpZmUgKiAxLjQsIDAsIDEpKTtcbiAgICAgIHRoaXMuZ2Z4LmZpbGxDaXJjbGUoZC54LCBkLnksIGQucik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZ2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTElCUkFSWV9TQ1JPTExTLCBMSUJSQVJZX1dJTkdTIH0gZnJvbSAnLi4vY29udGVudCc7XG5pbXBvcnQgeyBnYW1lU3RhdGUgfSBmcm9tICcuLi9zdGF0ZSc7XG5pbXBvcnQgeyBMaWJyYXJ5V2luZyB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IHVpIH0gZnJvbSAnLi4vdWknO1xuXG5pbnRlcmZhY2UgV2luZ1Nsb3Qge1xuICB3aW5nOiBMaWJyYXJ5V2luZztcbiAgcmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xuICB6b25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgdGl0bGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZGVzY1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBjb3VudFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBjb3VudDogbnVtYmVyO1xuICBob3ZlcmVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgQ2hhcHRlcjNTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNjcm9sbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzY3JvbGxUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY3JvbGxFeGNlcnB0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdpbmdTbG90czogV2luZ1Nsb3RbXSA9IFtdO1xuXG4gIHByaXZhdGUgY3VycmVudEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBob21lWCA9IDA7XG4gIHByaXZhdGUgaG9tZVkgPSAwO1xuICBwcml2YXRlIGNhcmRSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgwLCAwLCA0MjAsIDE3MCk7XG4gIHByaXZhdGUgY29tcGxldGVkID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ2dpbmcgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NoYXB0ZXIzU2NlbmUnIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudEluZGV4ID0gMDtcbiAgICB0aGlzLmNvbXBsZXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLndpbmdTbG90cyA9IFtdO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19saWJyYXJ5Jykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5nZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5wcm9ncmVzc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1Njcm9sbCAxIG9mIDYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzE4NGE2OCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc2Nyb2xsVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyM1YTI0MTUnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc2Nyb2xsRXhjZXJwdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjMmMyMTE3JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogNDIwIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gVGhyZWUgTGlicmFyeSBXaW5nIEFsY292ZXNcbiAgICBjb25zdCB3aW5nczogTGlicmFyeVdpbmdbXSA9IFsnYXN0cm9ub215JywgJ3BoeXNpY3MnLCAnZ2VvZ3JhcGh5J107XG4gICAgZm9yIChjb25zdCB3aW5nIG9mIHdpbmdzKSB7XG4gICAgICBjb25zdCBtZXRhID0gTElCUkFSWV9XSU5HU1t3aW5nXTtcbiAgICAgIGNvbnN0IHpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDIwMCwgMTIwKS5zZXRJbnRlcmFjdGl2ZSh7IGN1cnNvcjogJ3BvaW50ZXInIH0pO1xuICAgICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgbWV0YS5uYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZhZjAnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgZGVzY1RleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBtZXRhLmRlc2MsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjMmMyMTE3JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDE4MCB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBjb3VudFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnMCAvIDIgc2Nyb2xscycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjNWM0OTM2JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzbG90OiBXaW5nU2xvdCA9IHtcbiAgICAgICAgd2luZyxcbiAgICAgICAgcmVjdDogbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgpLFxuICAgICAgICB6b25lLFxuICAgICAgICB0aXRsZVRleHQsXG4gICAgICAgIGRlc2NUZXh0LFxuICAgICAgICBjb3VudFRleHQsXG4gICAgICAgIGNvdW50OiAwLFxuICAgICAgICBob3ZlcmVkOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIHpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBzbG90LmhvdmVyZWQgPSB0cnVlO1xuICAgICAgfSk7XG4gICAgICB6b25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBzbG90LmhvdmVyZWQgPSBmYWxzZTtcbiAgICAgIH0pO1xuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh1aS5pc01vZGFsT3BlbigpIHx8IHRoaXMuY29tcGxldGVkKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXR0ZW1wdENhdGFsb2cod2luZyk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy53aW5nU2xvdHMucHVzaChzbG90KTtcbiAgICB9XG5cbiAgICAvLyBEcmFnZ2FibGUgcGFweXJ1cyBzY3JvbGwgc3ByaXRlXG4gICAgdGhpcy5zY3JvbGxTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzY3JvbGxfcm9sbGVkJylcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgY3Vyc29yOiAnZ3JhYicsIGRyYWdnYWJsZTogdHJ1ZSB9KTtcblxuICAgIHRoaXMuc2Nyb2xsU3ByaXRlLm9uKCdkcmFnc3RhcnQnLCAoKSA9PiB7XG4gICAgICBpZiAodWkuaXNNb2RhbE9wZW4oKSB8fCB0aGlzLmNvbXBsZXRlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnZ2luZyA9IHRydWU7XG4gICAgICBnYW1lQXVkaW8ucGxheSgnc2Nyb2xsJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjcm9sbFNwcml0ZS5vbignZHJhZycsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGRyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZyB8fCB1aS5pc01vZGFsT3BlbigpKSByZXR1cm47XG4gICAgICB0aGlzLnNjcm9sbFNwcml0ZS5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMud2luZ1Nsb3RzKSB7XG4gICAgICAgIHMuaG92ZXJlZCA9IHMucmVjdC5jb250YWlucyhkcmFnWCwgZHJhZ1kpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zY3JvbGxTcHJpdGUub24oJ2RyYWdlbmQnLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmcpIHJldHVybjtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGhpdCA9IHRoaXMud2luZ1Nsb3RzLmZpbmQoKHMpID0+IHMucmVjdC5jb250YWlucyh0aGlzLnNjcm9sbFNwcml0ZS54LCB0aGlzLnNjcm9sbFNwcml0ZS55KSk7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy53aW5nU2xvdHMpIHMuaG92ZXJlZCA9IGZhbHNlO1xuICAgICAgaWYgKGhpdCkge1xuICAgICAgICB0aGlzLmF0dGVtcHRDYXRhbG9nKGhpdC53aW5nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc25hcFNjcm9sbEhvbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2V0dXBEb2NrKCk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMubG9hZEN1cnJlbnRTY3JvbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB0aGlzLmxheW91dChzaXplLndpZHRoLCBzaXplLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyMjAsICgpID0+IHtcbiAgICAgIHVpLnNob3dDb25jZXB0SWZVbnNlZW4oJ2xpYnJhcnlfY2xhc3NpZmljYXRpb24nKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBEb2NrKCk6IHZvaWQge1xuICAgIHVpLnNldERvY2tDb250ZW50KGBcbiAgICAgIDxkaXYgY2xhc3M9XCJkb2NrLXByb21wdFwiIGlkPVwiY2gzLXN0YXR1c1wiPjxzdHJvbmc+R3JlYXQgTGlicmFyeTo8L3N0cm9uZz4gUmVhZCB0aGUgc2Nyb2xsJ3MgY2x1ZSwgdGhlbiA8c3Ryb25nPmRyYWcgdGhlIHNjcm9sbDwvc3Ryb25nPiBvciA8c3Ryb25nPnRhcCB0aGUgbWF0Y2hpbmcgTGlicmFyeSBXaW5nPC9zdHJvbmc+IGJlbG93ITwvZGl2PlxuICAgICAgPGJ1dHRvbiBpZD1cImNoMy1oaW50XCIgY2xhc3M9XCJidG4gYnRuLWNvbXBhY3RcIiB0eXBlPVwiYnV0dG9uXCI+Q2x1ZSBIaW50PC9idXR0b24+XG4gICAgYCk7XG5cbiAgICB1aS5nZXREb2NrRWxlbWVudCgpXG4gICAgICAucXVlcnlTZWxlY3RvcignI2NoMy1oaW50JylcbiAgICAgID8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh1aS5pc01vZGFsT3BlbigpIHx8IHRoaXMuY29tcGxldGVkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGl0ZW0gPSBMSUJSQVJZX1NDUk9MTFNbdGhpcy5jdXJyZW50SW5kZXhdO1xuICAgICAgICBpZiAoaXRlbSkge1xuICAgICAgICAgIGdhbWVBdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICAgIHVpLnNob3dUb2FzdChpdGVtLmhpbnQsIDM0MDApO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEN1cnJlbnRTY3JvbGwoaW1tZWRpYXRlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jdXJyZW50SW5kZXggPj0gTElCUkFSWV9TQ1JPTExTLmxlbmd0aCkge1xuICAgICAgdGhpcy5jb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zY3JvbGxTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnByb2dyZXNzVGV4dC5zZXRUZXh0KCdBbGwgNiBTY3JvbGxzIENhdGFsb2dlZCEnKTtcbiAgICAgIHRoaXMuc2Nyb2xsVGl0bGVUZXh0LnNldFRleHQoJ0dyZWF0IExpYnJhcnkgQ2F0YWxvZyBDb21wbGV0ZScpO1xuICAgICAgdGhpcy5zY3JvbGxFeGNlcnB0VGV4dC5zZXRUZXh0KCdFdmVyeSBzY2llbnRpZmljIGRpc2NvdmVyeSBpcyBvcmdhbml6ZWQgYW5kIHJlYWR5IGZvciBmdXR1cmUgc2Nob2xhcnMuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgaXRlbSA9IExJQlJBUllfU0NST0xMU1t0aGlzLmN1cnJlbnRJbmRleF07XG4gICAgdGhpcy5wcm9ncmVzc1RleHQuc2V0VGV4dChgU2Nyb2xsICR7dGhpcy5jdXJyZW50SW5kZXggKyAxfSBvZiAke0xJQlJBUllfU0NST0xMUy5sZW5ndGh9YCk7XG4gICAgdGhpcy5zY3JvbGxUaXRsZVRleHQuc2V0VGV4dChpdGVtLnRpdGxlKTtcbiAgICB0aGlzLnNjcm9sbEV4Y2VycHRUZXh0LnNldFRleHQoaXRlbS5leGNlcnB0KTtcbiAgICB0aGlzLnNjcm9sbFNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGlmIChpbW1lZGlhdGUpIHtcbiAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnNjcm9sbFNwcml0ZSk7XG4gICAgICB0aGlzLnNjcm9sbFNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmhvbWVYLCB0aGlzLmhvbWVZKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zbmFwU2Nyb2xsSG9tZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc25hcFNjcm9sbEhvbWUoKTogdm9pZCB7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuc2Nyb2xsU3ByaXRlKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5zY3JvbGxTcHJpdGUsXG4gICAgICB4OiB0aGlzLmhvbWVYLFxuICAgICAgeTogdGhpcy5ob21lWSxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXR0ZW1wdENhdGFsb2coY2hvc2VuV2luZzogTGlicmFyeVdpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtID0gTElCUkFSWV9TQ1JPTExTW3RoaXMuY3VycmVudEluZGV4XTtcbiAgICBpZiAoIWl0ZW0pIHJldHVybjtcblxuICAgIGlmIChpdGVtLndpbmcgPT09IGNob3NlbldpbmcpIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5KCdjaGltZScpO1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMud2luZ1Nsb3RzLmZpbmQoKHMpID0+IHMud2luZyA9PT0gY2hvc2VuV2luZyk7XG4gICAgICBpZiAoc2xvdCkge1xuICAgICAgICBzbG90LmNvdW50ICs9IDE7XG4gICAgICAgIHNsb3QuY291bnRUZXh0LnNldFRleHQoYCR7c2xvdC5jb3VudH0gLyAyIHNjcm9sbHNgKTtcbiAgICAgIH1cbiAgICAgIGdhbWVTdGF0ZS5hZGRTY29yZSgyNSk7XG4gICAgICB1aS5zaG93VG9hc3QoaXRlbS5sZWFybmVkTm90ZSwgMjYwMCk7XG5cbiAgICAgIC8vIFF1aWNrIGZsaWdodCBhbmltYXRpb24gaW50byB0aGUgY2hvc2VuIHdpbmdcbiAgICAgIGlmIChzbG90KSB7XG4gICAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnNjcm9sbFNwcml0ZSk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdGhpcy5zY3JvbGxTcHJpdGUsXG4gICAgICAgICAgeDogc2xvdC5yZWN0LmNlbnRlclgsXG4gICAgICAgICAgeTogc2xvdC5yZWN0LmNlbnRlclksXG4gICAgICAgICAgc2NhbGU6IDAuMjUsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmN1cnJlbnRJbmRleCArPSAxO1xuICAgICAgICAgICAgY29uc3QgdGFyZ2V0U2NhbGUgPSBNYXRoLm1pbigxMzAgLyB0aGlzLnNjcm9sbFNwcml0ZS53aWR0aCwgMC41Nik7XG4gICAgICAgICAgICB0aGlzLnNjcm9sbFNwcml0ZS5zZXRBbHBoYSgxKS5zZXRTY2FsZSh0YXJnZXRTY2FsZSk7XG4gICAgICAgICAgICB0aGlzLmxvYWRDdXJyZW50U2Nyb2xsKCk7XG4gICAgICAgICAgICBpZiAodGhpcy5jdXJyZW50SW5kZXggPj0gTElCUkFSWV9TQ1JPTExTLmxlbmd0aCkge1xuICAgICAgICAgICAgICBnYW1lQXVkaW8ucGxheSgnYmFkZ2UnKTtcbiAgICAgICAgICAgICAgZ2FtZVN0YXRlLmF3YXJkQmFkZ2UoJ21hc3Rlcl9saWJyYXJpYW4nLCAxNTApO1xuICAgICAgICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMzgwLCAoKSA9PiB1aS5vcGVuTGlicmFyeUNvbXBsZXRlKCkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0sXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBnYW1lQXVkaW8ucGxheSgnd3JvbmcnKTtcbiAgICAgIHVpLnNob3dUb2FzdChpdGVtLmhpbnQsIDMyMDApO1xuICAgICAgdGhpcy5zbmFwU2Nyb2xsSG9tZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnKSByZXR1cm47XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gdGhpcy5iZy53aWR0aCwgaCAvIHRoaXMuYmcuaGVpZ2h0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKHNjYWxlKTtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdyAqIDEuMDU7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzUG9ydHJhaXQgPyAxMDQgOiA3NjtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaXNQb3J0cmFpdCA/IDEyNCA6IDk0O1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgyNjAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDE0LCB3ICogMC4wNCk7XG5cbiAgICAvLyBUb3AgcmVhZGluZyBsZWN0ZXJuIGNhcmRcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKDYyMCwgdyAtIHBhZFggKiAyKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKDE5MCwgdXNhYmxlSCAqIChpc1BvcnRyYWl0ID8gMC4zNiA6IDAuNDQpKTtcbiAgICBjb25zdCBjYXJkWCA9ICh3IC0gY2FyZFcpICogMC41O1xuICAgIGNvbnN0IGNhcmRZID0gdG9wU2FmZSArIDg7XG4gICAgdGhpcy5jYXJkUmVjdC5zZXRUbyhjYXJkWCwgY2FyZFksIGNhcmRXLCBjYXJkSCk7XG5cbiAgICB0aGlzLnByb2dyZXNzVGV4dC5zZXRQb3NpdGlvbih3ICogMC41LCBjYXJkWSArIDE4KS5zZXRGb250U2l6ZSh3IDwgNTQwID8gMTIgOiAxNCk7XG4gICAgdGhpcy5zY3JvbGxUaXRsZVRleHQuc2V0UG9zaXRpb24odyAqIDAuNSwgY2FyZFkgKyA0Nikuc2V0Rm9udFNpemUodyA8IDU0MCA/IDE3IDogMjEpO1xuICAgIHRoaXMuc2Nyb2xsRXhjZXJwdFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC41LCBjYXJkWSArIDkyKVxuICAgICAgLnNldEZvbnRTaXplKHcgPCA1NDAgPyAxMyA6IDE1KVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoY2FyZFcgLSAzNik7XG5cbiAgICB0aGlzLmhvbWVYID0gdyAqIDAuNTtcbiAgICB0aGlzLmhvbWVZID0gY2FyZFkgKyBjYXJkSCAtIDI2O1xuICAgIGNvbnN0IHNjcm9sbFNjYWxlID0gTWF0aC5taW4oMTMwIC8gdGhpcy5zY3JvbGxTcHJpdGUud2lkdGgsIHcgPCA1NDAgPyAwLjQyIDogMC41NCk7XG4gICAgdGhpcy5zY3JvbGxTcHJpdGUuc2V0U2NhbGUoc2Nyb2xsU2NhbGUpO1xuICAgIGlmICghdGhpcy5kcmFnZ2luZykge1xuICAgICAgdGhpcy5zY3JvbGxTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5ob21lWCwgdGhpcy5ob21lWSk7XG4gICAgfVxuXG4gICAgLy8gQm90dG9tIDMgTGlicmFyeSBXaW5nIEFsY292ZXNcbiAgICBjb25zdCB3aW5nc1RvcFkgPSBjYXJkWSArIGNhcmRIICsgKGlzUG9ydHJhaXQgPyAyMCA6IDI4KTtcbiAgICBjb25zdCB3aW5nc0F2YWlsSCA9IE1hdGgubWF4KDExNiwgdG9wU2FmZSArIHVzYWJsZUggLSB3aW5nc1RvcFkgLSA4KTtcblxuICAgIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICBjb25zdCBzbG90SCA9IE1hdGgubWluKDkyLCAod2luZ3NBdmFpbEggLSAxNikgLyAzKTtcbiAgICAgIGNvbnN0IHNsb3RXID0gdyAtIHBhZFggKiAyO1xuICAgICAgdGhpcy53aW5nU2xvdHMuZm9yRWFjaCgocywgaSkgPT4ge1xuICAgICAgICBjb25zdCBzeSA9IHdpbmdzVG9wWSArIGkgKiAoc2xvdEggKyA4KTtcbiAgICAgICAgcy5yZWN0LnNldFRvKHBhZFgsIHN5LCBzbG90Vywgc2xvdEgpO1xuICAgICAgICBzLnpvbmUuc2V0UG9zaXRpb24ocy5yZWN0LmNlbnRlclgsIHMucmVjdC5jZW50ZXJZKS5zZXRTaXplKHNsb3RXLCBzbG90SCk7XG4gICAgICAgIHMudGl0bGVUZXh0LnNldFBvc2l0aW9uKHMucmVjdC5jZW50ZXJYLCBzeSArIDIwKS5zZXRGb250U2l6ZSgxNSk7XG4gICAgICAgIHMuZGVzY1RleHQuc2V0UG9zaXRpb24ocy5yZWN0LmNlbnRlclgsIHN5ICsgNDgpLnNldEZvbnRTaXplKDEyKS5zZXRXb3JkV3JhcFdpZHRoKHNsb3RXIC0gMjQpO1xuICAgICAgICBzLmNvdW50VGV4dC5zZXRQb3NpdGlvbihzLnJlY3QuY2VudGVyWCwgc3kgKyBzbG90SCAtIDE0KS5zZXRGb250U2l6ZSgxMik7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ2FwID0gMTY7XG4gICAgICBjb25zdCBzbG90VyA9IE1hdGgubWluKDI4MCwgKHcgLSBwYWRYICogMiAtIGdhcCAqIDIpIC8gMyk7XG4gICAgICBjb25zdCB0b3RhbFcgPSBzbG90VyAqIDMgKyBnYXAgKiAyO1xuICAgICAgY29uc3Qgc3RhcnRYID0gKHcgLSB0b3RhbFcpICogMC41O1xuICAgICAgY29uc3Qgc2xvdEggPSBNYXRoLm1pbigxNzYsIHdpbmdzQXZhaWxIKTtcblxuICAgICAgdGhpcy53aW5nU2xvdHMuZm9yRWFjaCgocywgaSkgPT4ge1xuICAgICAgICBjb25zdCBzeCA9IHN0YXJ0WCArIGkgKiAoc2xvdFcgKyBnYXApO1xuICAgICAgICBzLnJlY3Quc2V0VG8oc3gsIHdpbmdzVG9wWSwgc2xvdFcsIHNsb3RIKTtcbiAgICAgICAgcy56b25lLnNldFBvc2l0aW9uKHMucmVjdC5jZW50ZXJYLCBzLnJlY3QuY2VudGVyWSkuc2V0U2l6ZShzbG90Vywgc2xvdEgpO1xuICAgICAgICBzLnRpdGxlVGV4dC5zZXRQb3NpdGlvbihzLnJlY3QuY2VudGVyWCwgd2luZ3NUb3BZICsgMjQpLnNldEZvbnRTaXplKHcgPCA4NjAgPyAxNCA6IDE3KTtcbiAgICAgICAgcy5kZXNjVGV4dC5zZXRQb3NpdGlvbihzLnJlY3QuY2VudGVyWCwgd2luZ3NUb3BZICsgc2xvdEggKiAwLjU1KS5zZXRGb250U2l6ZSh3IDwgODYwID8gMTEgOiAxMykuc2V0V29yZFdyYXBXaWR0aChzbG90VyAtIDIyKTtcbiAgICAgICAgcy5jb3VudFRleHQuc2V0UG9zaXRpb24ocy5yZWN0LmNlbnRlclgsIHdpbmdzVG9wWSArIHNsb3RIIC0gMjApLnNldEZvbnRTaXplKDEzKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmdmeC5jbGVhcigpO1xuXG4gICAgLy8gRHJhdyBjZW50cmFsIHJlYWRpbmcgbGVjdGVybiBwYXB5cnVzIGNhcmRcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHhmYmY0ZTIsIDAuOTQpO1xuICAgIHRoaXMuZ2Z4LmZpbGxSb3VuZGVkUmVjdCh0aGlzLmNhcmRSZWN0LngsIHRoaXMuY2FyZFJlY3QueSwgdGhpcy5jYXJkUmVjdC53aWR0aCwgdGhpcy5jYXJkUmVjdC5oZWlnaHQsIDE0KTtcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUoMi41LCAweGE2N2M0NywgMSk7XG4gICAgdGhpcy5nZnguc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5jYXJkUmVjdC54LCB0aGlzLmNhcmRSZWN0LnksIHRoaXMuY2FyZFJlY3Qud2lkdGgsIHRoaXMuY2FyZFJlY3QuaGVpZ2h0LCAxNCk7XG5cbiAgICAvLyBEcmF3IHRoZSAzIExpYnJhcnkgV2luZyBBbGNvdmVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMud2luZ1Nsb3RzKSB7XG4gICAgICBjb25zdCBtZXRhID0gTElCUkFSWV9XSU5HU1tzLndpbmddO1xuICAgICAgY29uc3QgciA9IHMucmVjdDtcblxuICAgICAgdGhpcy5nZnguZmlsbFN0eWxlKHMuaG92ZXJlZCA/IDB4ZmZmOGRmIDogMHhmN2VlZDYsIDAuOTQpO1xuICAgICAgdGhpcy5nZnguZmlsbFJvdW5kZWRSZWN0KHIueCwgci55LCByLndpZHRoLCByLmhlaWdodCwgMTQpO1xuXG4gICAgICAvLyBDb2xvcmVkIHdpbmcgaGVhZGVyIGJhbmRcbiAgICAgIGNvbnN0IGhlYWRlckggPSByLmhlaWdodCA8IDEwMCA/IDM0IDogNDQ7XG4gICAgICB0aGlzLmdmeC5maWxsU3R5bGUobWV0YS5jb2xvciwgMC45NSk7XG4gICAgICB0aGlzLmdmeC5maWxsUm91bmRlZFJlY3Qoci54LCByLnksIHIud2lkdGgsIGhlYWRlckgsIHsgdGw6IDE0LCB0cjogMTQsIGJsOiAwLCBicjogMCB9KTtcblxuICAgICAgdGhpcy5nZngubGluZVN0eWxlKHMuaG92ZXJlZCA/IDMuNSA6IDIuNSwgcy5ob3ZlcmVkID8gMHhkOTkyMTYgOiAweDhmNmI0MCwgMSk7XG4gICAgICB0aGlzLmdmeC5zdHJva2VSb3VuZGVkUmVjdChyLngsIHIueSwgci53aWR0aCwgci5oZWlnaHQsIDE0KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHNwZWVkWTogbnVtYmVyO1xuICBkcmlmdDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VvR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmdfYWxleGFuZHJpYScpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZ2VvR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMubW90ZXMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAzNCB9LCAoXywgaSkgPT4gKHtcbiAgICAgIHg6ICgoaSAqIDk3KSAlIDEwMCkgLyAxMDAsXG4gICAgICB5OiAoKGkgKiA1MykgJSAxMDApIC8gMTAwLFxuICAgICAgcjogMiArIChpICUgNCksXG4gICAgICBzcGVlZFk6IDAuMDA4ICsgKGkgJSA1KSAqIDAuMDAzLFxuICAgICAgZHJpZnQ6IDAuMDA0ICsgKGkgJSAzKSAqIDAuMDAyLFxuICAgICAgcGhhc2U6IGkgKiAwLjcsXG4gICAgICBhbHBoYTogMC4yNSArIChpICUgNCkgKiAwLjE0LFxuICAgIH0pKTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB0aGlzLmxheW91dChzaXplLndpZHRoLCBzaXplLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnKSByZXR1cm47XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gdGhpcy5iZy53aWR0aCwgaCAvIHRoaXMuYmcuaGVpZ2h0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKHNjYWxlKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNDI7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5taW4odywgaCkgKiAwLjM2O1xuXG4gICAgdGhpcy5nZW9HZnguY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSByb3RhdGluZyBnb2xkZW4gZ2VvbWV0cmljIGFzdHJvbGFiZSByaW5ncyBpbiB0aGUgc3VubGl0IHNreVxuICAgIHRoaXMuZ2VvR2Z4LmxpbmVTdHlsZSgyLCAweGM5OTIyYywgMC4zMik7XG4gICAgdGhpcy5nZW9HZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcmFkaXVzKTtcbiAgICB0aGlzLmdlb0dmeC5saW5lU3R5bGUoMS41LCAweGI4NGIzMSwgMC4yMik7XG4gICAgdGhpcy5nZW9HZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcmFkaXVzICogMC44NCk7XG5cbiAgICAvLyBSb3RhdGluZyBkZWdyZWUgdGlja3NcbiAgICBjb25zdCB0aWNrQ291bnQgPSAzNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRpY2tDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyB0aWNrQ291bnQpICogTWF0aC5QSSAqIDIgKyB0aGlzLmVsYXBzZWQgKiAwLjA4O1xuICAgICAgY29uc3QgaW5uZXIgPSBpICUgMyA9PT0gMCA/IHJhZGl1cyAqIDAuOTEgOiByYWRpdXMgKiAwLjk1O1xuICAgICAgdGhpcy5nZW9HZngubGluZVN0eWxlKGkgJSAzID09PSAwID8gMiA6IDEsIDB4Yzk5MjJjLCAwLjM0KTtcbiAgICAgIHRoaXMuZ2VvR2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgICBjeCArIE1hdGguY29zKGEpICogaW5uZXIsXG4gICAgICAgIGN5ICsgTWF0aC5zaW4oYSkgKiBpbm5lcixcbiAgICAgICAgY3ggKyBNYXRoLmNvcyhhKSAqIHJhZGl1cyxcbiAgICAgICAgY3kgKyBNYXRoLnNpbihhKSAqIHJhZGl1c1xuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgc3VubGl0IGdvbGRlbiBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueSAtPSBtLnNwZWVkWSAqIGR0O1xuICAgICAgaWYgKG0ueSA8IC0wLjA1KSBtLnkgPSAxLjA1O1xuICAgICAgY29uc3QgbXggPSAobS54ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC43ICsgbS5waGFzZSkgKiBtLmRyaWZ0KSAqIHc7XG4gICAgICBjb25zdCBteSA9IG0ueSAqIGg7XG4gICAgICB0aGlzLmdlb0dmeC5maWxsU3R5bGUoMHhmZmYxYmUsIG0uYWxwaGEpO1xuICAgICAgdGhpcy5nZW9HZnguZmlsbENpcmNsZShteCwgbXksIG0ucik7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3Mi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QUFLLE1BQU0sV0FBVyxNQUFNLFFBQVEsR0FBRyxHQUFHLEdBQUcsS0FBSyxNQUFNLFdBQVcsTUFBTSxTQUFTLEdBQUcsRUFBRTtBQUFBLE1BQ3JHO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixxQkFBVyxLQUFLLFlBQVksSUFBSSxJQUFJLElBQUksUUFBUSxNQUFNO0FBQUEsUUFDeEQ7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsTUFBTSxVQUFVLElBQUksRUFBRSxRQUFRLENBQUMsTUFBTSxXQUFXLE1BQU0sTUFBTSxFQUFFLE1BQU0sR0FBRyxDQUFDO0FBQUEsTUFDckY7QUFBQSxNQUNBLFNBQVM7QUFDUCxtQkFBVyxNQUFNLFVBQVUsS0FBSyxFQUFFLFFBQVEsQ0FBQyxNQUFNO0FBQy9DLGNBQUksV0FBVyxNQUFNLFNBQVMsRUFBRSxNQUFNLEdBQUcsR0FBRztBQUMxQyx1QkFBVyxNQUFNLE9BQU8sRUFBRSxNQUFNLEdBQUc7QUFBQSxVQUNyQztBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLGFBQWE7QUFBQSxJQUNmO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
