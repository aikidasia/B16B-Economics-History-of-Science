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

  // ../tmp/pf-build-phaser-shim-FJDGSk/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-FJDGSk/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/ChartScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var PORTS = {
    liujiagang: {
      id: "liujiagang",
      name: "Liujiagang",
      region: "Ming China (Home Port)",
      x: 0.915,
      y: 0.23,
      unlockVoyage: 1,
      prestigeReward: 0,
      silverReward: 0,
      cargoCost: 0,
      historicalNote: "The great anchorage near Nanjing where Admiral Zheng He assembled over 300 ships and 27,000 sailors before each Indian Ocean expedition."
    },
    champa: {
      id: "champa",
      name: "Champa",
      region: "Southeast Asia",
      x: 0.835,
      y: 0.445,
      unlockVoyage: 1,
      prestigeReward: 10,
      silverReward: 25,
      cargoCost: 1,
      historicalNote: "An early maritime kingdom along the coast of central Vietnam. The Treasure Fleet regularly stopped here for fresh water, timber, and aromatic woods."
    },
    java: {
      id: "java",
      name: "Majapahit (Java)",
      region: "Southeast Asia",
      x: 0.825,
      y: 0.78,
      unlockVoyage: 1,
      prestigeReward: 12,
      silverReward: 30,
      cargoCost: 1,
      historicalNote: "A wealthy island empire famous for spices and shipbuilding. Ming envoys exchanged fine silk brocades for diplomatic friendship."
    },
    malacca: {
      id: "malacca",
      name: "Malacca",
      region: "Malay Strait",
      x: 0.76,
      y: 0.615,
      unlockVoyage: 1,
      prestigeReward: 14,
      silverReward: 35,
      cargoCost: 1,
      historicalNote: "A strategic trading crossroads connecting the South China Sea and the Indian Ocean. Zheng He built supply warehouses here for the fleet."
    },
    ceylon: {
      id: "ceylon",
      name: "Ceylon",
      region: "Sri Lanka",
      x: 0.55,
      y: 0.565,
      unlockVoyage: 1,
      tributeId: "sapphire",
      prestigeReward: 18,
      silverReward: 40,
      cargoCost: 1,
      historicalNote: "Modern-day Sri Lanka, famed for sparkling blue sapphires and cinnamon. Zheng He erected a trilingual stone tablet here honoring three faiths."
    },
    calicut: {
      id: "calicut",
      name: "Calicut",
      region: "Malabar Coast, India",
      x: 0.492,
      y: 0.48,
      unlockVoyage: 1,
      tributeId: "spices",
      prestigeReward: 20,
      silverReward: 45,
      cargoCost: 1,
      historicalNote: "A bustling Indian spice port ruled by the Zamorin. Blue-and-white Ming porcelain was prized here in exchange for black pepper and fine textiles."
    },
    hormuz: {
      id: "hormuz",
      name: "Hormuz",
      region: "Persian Gulf, Arabia",
      x: 0.305,
      y: 0.21,
      unlockVoyage: 4,
      tributeId: "pearls",
      prestigeReward: 24,
      silverReward: 55,
      cargoCost: 2,
      historicalNote: "A glittering island emporium guarding the Persian Gulf, where merchants traded gleaming pearls, frankincense, carpets, and Arabian horses."
    },
    aden: {
      id: "aden",
      name: "Aden",
      region: "Southern Arabia",
      x: 0.2,
      y: 0.435,
      unlockVoyage: 5,
      prestigeReward: 22,
      silverReward: 50,
      cargoCost: 1,
      historicalNote: "A volcanic harbor at the mouth of the Red Sea linking Indian Ocean sailors to caravan routes across Arabia and Egypt."
    },
    mogadishu: {
      id: "mogadishu",
      name: "Mogadishu",
      region: "Horn of Africa",
      x: 0.175,
      y: 0.605,
      unlockVoyage: 5,
      prestigeReward: 22,
      silverReward: 48,
      cargoCost: 1,
      historicalNote: "A thriving East African coral-stone port city. Ming chroniclers admired its tall stone houses and skilled weavers."
    },
    malindi: {
      id: "malindi",
      name: "Malindi",
      region: "East Africa",
      x: 0.132,
      y: 0.75,
      unlockVoyage: 5,
      tributeId: "giraffe",
      prestigeReward: 30,
      silverReward: 60,
      cargoCost: 2,
      historicalNote: 'A Swahili coast kingdom whose envoys gifted an East African giraffe to the Ming Emperor\u2014welcomed at court as a mythical "Qilin," symbol of peace.'
    }
  };
  var PORT_LIST = Object.values(PORTS);
  var SEA_LANES = [
    { from: "liujiagang", to: "champa", ctrlX: 0.9, ctrlY: 0.36 },
    { from: "champa", to: "malacca", ctrlX: 0.8, ctrlY: 0.57 },
    { from: "champa", to: "java", ctrlX: 0.85, ctrlY: 0.62 },
    { from: "java", to: "malacca", ctrlX: 0.785, ctrlY: 0.71 },
    { from: "malacca", to: "ceylon", ctrlX: 0.66, ctrlY: 0.62 },
    { from: "ceylon", to: "calicut", ctrlX: 0.515, ctrlY: 0.56 },
    { from: "calicut", to: "hormuz", ctrlX: 0.39, ctrlY: 0.35 },
    { from: "calicut", to: "aden", ctrlX: 0.34, ctrlY: 0.49 },
    { from: "hormuz", to: "aden", ctrlX: 0.295, ctrlY: 0.38 },
    { from: "aden", to: "mogadishu", ctrlX: 0.24, ctrlY: 0.52 },
    { from: "mogadishu", to: "malindi", ctrlX: 0.165, ctrlY: 0.685 },
    { from: "ceylon", to: "mogadishu", ctrlX: 0.36, ctrlY: 0.65 }
  ];
  function laneKey(a, b) {
    return a < b ? `${a}|${b}` : `${b}|${a}`;
  }
  function getNeighbors(portId, unlockedVoyage) {
    const result = [];
    for (const lane of SEA_LANES) {
      if (lane.from === portId && PORTS[lane.to].unlockVoyage <= unlockedVoyage) {
        result.push(lane.to);
      } else if (lane.to === portId && PORTS[lane.from].unlockVoyage <= unlockedVoyage) {
        result.push(lane.from);
      }
    }
    return result;
  }
  function findLane(a, b) {
    return SEA_LANES.find(
      (l) => l.from === a && l.to === b || l.from === b && l.to === a
    );
  }
  var TRIBUTES = {
    giraffe: {
      id: "giraffe",
      name: "Malindi Giraffe (Qilin)",
      originPort: "malindi",
      frameIndex: 0,
      prestigeBonus: 25,
      happinessBonus: 12,
      description: "Gifted by the Sultan of Malindi, this gentle East African giraffe amazed the Ming court, who hailed it as a lucky Qilin."
    },
    spices: {
      id: "spices",
      name: "Malabar Spices",
      originPort: "calicut",
      frameIndex: 1,
      prestigeBonus: 15,
      happinessBonus: 8,
      description: "Fragrant cinnamon bark and black peppercorns from India\u2014so valuable in the 1400s that merchants treated them like silver."
    },
    pearls: {
      id: "pearls",
      name: "Hormuz Pearls & Incense",
      originPort: "hormuz",
      frameIndex: 2,
      prestigeBonus: 20,
      happinessBonus: 8,
      description: "Lustrous Persian Gulf pearls and sweet-smelling frankincense prized in imperial ceremonies."
    },
    sapphire: {
      id: "sapphire",
      name: "Ceylon Star Sapphire",
      originPort: "ceylon",
      frameIndex: 3,
      prestigeBonus: 18,
      happinessBonus: 6,
      description: "A deep cobalt-blue gemstone from Sri Lanka whose color echoed Ming China\u2019s finest blue-and-white porcelain."
    }
  };
  var VOYAGES = [
    {
      number: 1,
      years: "1405\u20131407",
      title: "Voyage I: First Reach to Calicut",
      targetPorts: ["calicut"],
      briefing: "Sail across Southeast Asia and the Bay of Bengal to trade porcelain at Calicut, then return home to Liujiagang.",
      monsoonLanes: [],
      frontierDrain: 8,
      silverGrant: 70
    },
    {
      number: 2,
      years: "1407\u20131409",
      title: "Voyage II: Winds of the Monsoon",
      targetPorts: ["ceylon", "calicut"],
      briefing: "Monsoon storms now stir the Bay of Bengal! Visit Ceylon and Calicut, steer through storms by starlight, and return to Liujiagang.",
      monsoonLanes: [["malacca", "ceylon"]],
      frontierDrain: 10,
      silverGrant: 75
    },
    {
      number: 3,
      years: "1409\u20131411",
      title: "Voyage III: Unrest in the Strait",
      targetPorts: ["ceylon"],
      briefing: "A local port rebellion has flared in Ceylon! Mediate the dispute, wait it out, or reroute safely, then return to Liujiagang.",
      monsoonLanes: [["champa", "malacca"]],
      rebellionPort: "ceylon",
      frontierDrain: 12,
      silverGrant: 80
    },
    {
      number: 4,
      years: "1413\u20131415",
      title: "Voyage IV: Gateway to Hormuz",
      targetPorts: ["hormuz"],
      briefing: "Chart new sea lanes west to Hormuz in the Persian Gulf to trade for pearls and frankincense, then return home.",
      monsoonLanes: [["calicut", "hormuz"]],
      rebellionPort: "malacca",
      frontierDrain: 13,
      silverGrant: 85
    },
    {
      number: 5,
      years: "1417\u20131419",
      title: "Voyage V: The Giraffe of Malindi",
      targetPorts: ["malindi"],
      briefing: "East African ports are now charted! Reach Malindi to receive the celebrated Giraffe (Qilin) for the Ming Court, then return to Liujiagang.",
      monsoonLanes: [
        ["calicut", "aden"],
        ["ceylon", "mogadishu"]
      ],
      frontierDrain: 14,
      silverGrant: 90
    },
    {
      number: 6,
      years: "1421\u20131422",
      title: "Voyage VI: Escorting Foreign Envoys",
      targetPorts: ["aden", "hormuz"],
      briefing: "Northern border pressure is rising. Visit Aden and Hormuz while keeping Great Wall defenses funded, then return home.",
      monsoonLanes: [
        ["hormuz", "aden"],
        ["malacca", "ceylon"]
      ],
      rebellionPort: "calicut",
      frontierDrain: 16,
      silverGrant: 90
    },
    {
      number: 7,
      years: "1431\u20131433",
      title: "Voyage VII: The Final Grand Horizon",
      targetPorts: ["hormuz", "malindi"],
      briefing: "The seventh and final Treasure Fleet voyage! Visit Hormuz and Malindi across stormy seas, then return to Liujiagang to seal your legacy.",
      monsoonLanes: [
        ["malacca", "ceylon"],
        ["calicut", "hormuz"],
        ["aden", "mogadishu"]
      ],
      rebellionPort: "aden",
      frontierDrain: 16,
      silverGrant: 95
    }
  ];
  var CONCEPTS = {
    tribute: {
      title: "Tribute Diplomacy & Exotic Gifts",
      badge: "New Concept",
      plainMeaning: 'In Ming China, "tribute" meant a formal exchange of gifts showing mutual respect\u2014not conquering colonies. Admiral Zheng He gave fine blue-and-white porcelain and silk, and foreign rulers sent back rare curiosities like spices, sapphires, and even a giraffe!',
      gameplayTip: "Exchanging Porcelain & Silk at foreign ports earns Court Prestige, Silver, and rare Exotic Tributes that boost Public Happiness."
    },
    monsoon: {
      title: "Monsoon Winds & Star-Chart Navigation",
      badge: "Weather System",
      plainMeaning: 'A "monsoon" is a powerful seasonal wind across the Indian Ocean that flips direction twice a year. Ming navigators used magnetic compasses and star-charts (measuring star heights above the horizon) to steer safely through sudden storms.',
      gameplayTip: "When sailing across a swirling storm icon, connect the 4 glowing stars in order (1 \u2192 2 \u2192 3 \u2192 4) before the storm gauge fills to sail through unharmed!"
    },
    rebellion: {
      title: "Port Rebellions & Diplomatic Mediation",
      badge: "Regional Event",
      plainMeaning: "Busy trading ports sometimes faced local political disputes or rebellions that closed their harbors to foreign ships. Rather than building colonial forts, the Ming fleet often mediated peacefully or waited for order to return.",
      gameplayTip: "Rebelling ports show a red seal warning. You can mediate using gifts & silver, wait out the unrest, or reroute to another port."
    },
    budget: {
      title: "Maritime Openness vs. Northern Frontier",
      badge: "Imperial Treasury",
      plainMeaning: "Every year, the Ming Court faced a real-world budget trade-off: spend silver on giant treasure ships to explore the ocean, OR reinforce the Great Wall and northern garrisons against steppe raiders.",
      gameplayTip: "Between voyages, divide your Imperial Silver between Fleet Upgrades (hull, cargo, diplomacy) and Northern-Frontier Defense. Do not let Frontier Defense fall to 0%!"
    },
    taxation: {
      title: "Emergency Agricultural Taxation",
      badge: "Treasury Tool",
      plainMeaning: 'When the imperial "treasury" (the empire\u2019s silver savings) ran low, officials could collect extra emergency taxes from farming villages. While this raised quick silver, heavy taxes made everyday families unhappy.',
      gameplayTip: "Use Emergency Tax if you run short of Silver, but watch Public Happiness\u2014if Happiness falls to 0%, unrest ends the expedition!"
    },
    frontier_crisis: {
      title: "Northern Frontier Pressure Rising!",
      badge: "Court Warning",
      plainMeaning: "Court officials in Beijing warn that northern frontier garrisons are stretched thin. Historically, rising defense costs along the Great Wall were a major reason the Ming Dynasty eventually paused the treasure voyages.",
      gameplayTip: "Allocate silver to Northern-Frontier Defense at Liujiagang on your next return to keep the empire secure."
    }
  };
  var GLOSSARY = [
    {
      term: "Quartermaster",
      simpleDefinition: "The officer in charge of a fleet\u2019s supplies, cargo, repairs, and budget.",
      historicalContext: "Feeding 27,000 sailors across thousands of miles required careful planning of rice, fresh water, timber, and trade goods."
    },
    {
      term: "Treasure Junk (Baochuan)",
      simpleDefinition: "A giant Chinese sailing ship with stiff bamboo-ribbed sails and watertight hull compartments.",
      historicalContext: "Records describe Zheng He\u2019s largest flagships carrying up to nine masts\u2014dwarfing European caravels of the 1400s."
    },
    {
      term: "Tribute",
      simpleDefinition: "Ceremonial gifts exchanged between kingdoms to show friendship and diplomatic recognition.",
      historicalContext: "The Ming court often gave away more silk and porcelain than it received, valuing prestige and peaceful trade ties."
    },
    {
      term: "Porcelain",
      simpleDefinition: "Smooth, luminous white pottery fired at very high heat and painted with cobalt-blue designs.",
      historicalContext: "Crafted in Jingdezhen, Ming blue-and-white porcelain was treasured across Asia, Arabia, and Africa."
    },
    {
      term: "Monsoon",
      simpleDefinition: "A strong seasonal wind that blows steadily across the Indian Ocean in one direction for months, then reverses.",
      historicalContext: "Sailors timed voyages to ride winter winds west toward Africa and summer winds back east toward China."
    },
    {
      term: "Treasury",
      simpleDefinition: "The government\u2019s store of silver used to pay for ships, salaries, and defense.",
      historicalContext: "Balancing ocean expeditions against Great Wall construction was one of the biggest debates in the Ming Court."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      title: "Welcome, Ming Fleet Quartermaster!",
      body: "It is 1405. Admiral Zheng He has entrusted you with planning seven historic voyages across the Indian Ocean. Your goal: earn Court Prestige through peaceful gift diplomacy while keeping the Ming Empire stable."
    },
    {
      title: "Watch Your Imperial Resources",
      body: "This top bar tracks your Silver (Treasury), Court Prestige, Public Happiness, Northern-Frontier Defense, Porcelain & Silk Cargo, and Fleet Hull. Keep Happiness, Frontier, and Hull above 0%!",
      highlightId: "hud-stats"
    },
    {
      title: "Follow Your Voyage Orders",
      body: "Your current mission is shown here at the bottom left. For Voyage I, sail west to Calicut in India to trade porcelain for spices, then return home to Liujiagang.",
      highlightId: "voyage-banner"
    },
    {
      title: "Plot Your Route on the Star-Chart",
      body: "Click or tap any glowing blue port connected to your ship by a dashed sea lane to sail there. Your nine-masted treasure junk will chart the waters automatically!"
    },
    {
      title: "Trade, Balance Budgets & Explore!",
      body: "At foreign ports, exchange Porcelain & Silk for Prestige and Exotic Tributes. When you return to Liujiagang, you will split the Imperial Silver budget between Fleet Upgrades and Northern-Frontier Defense. Ready to set sail?"
    }
  ];

  // src/scenes/ChartScene.ts
  var MAP_W = 2048;
  var MAP_H = 1024;
  var ChartScene = class extends import_phaser.default.Scene {
    bus;
    getState;
    mapSprite;
    lanesGraphics;
    wakeGraphics;
    compassSprite;
    shipSprite;
    portVisuals = /* @__PURE__ */ new Map();
    stormSprites = [];
    wakes = [];
    wakeTimer = 0;
    pulseTime = 0;
    sailAnim = null;
    compassTargetAngle = 0;
    isDragging = false;
    dragStartX = 0;
    dragCamStartX = 0;
    dragMoved = false;
    onResizeBound;
    constructor() {
      super({ key: "ChartScene" });
    }
    init(data) {
      this.bus = data.bus;
      this.getState = data.getState;
      this.sailAnim = null;
      this.wakes = [];
      this.portVisuals.clear();
      this.stormSprites = [];
    }
    preload() {
      this.load.image("indian_ocean_chart", "assets/backgrounds/indian_ocean_chart.png");
      this.load.image("treasure_junk", "assets/sprites/treasure_junk.png");
      this.load.image("compass_rose", "assets/sprites/compass_rose.png");
      this.load.image("monsoon_storm", "assets/sprites/monsoon_storm.png");
    }
    create() {
      this.mapSprite = this.add.image(MAP_W / 2, MAP_H / 2, "indian_ocean_chart");
      this.mapSprite.setOrigin(0.5, 0.5);
      this.mapSprite.setDepth(0);
      this.lanesGraphics = this.add.graphics();
      this.lanesGraphics.setDepth(2);
      this.wakeGraphics = this.add.graphics();
      this.wakeGraphics.setDepth(4);
      this.compassSprite = this.add.image(MAP_W * 0.43, MAP_H * 0.81, "compass_rose");
      this.compassSprite.setScale(0.68);
      this.compassSprite.setAlpha(0.92);
      this.compassSprite.setDepth(3);
      for (const port of PORT_LIST) {
        this.createPortVisual(port.id);
      }
      const home = PORTS.liujiagang;
      this.shipSprite = this.add.image(home.x * MAP_W, home.y * MAP_H - 18, "treasure_junk");
      this.shipSprite.setScale(0.42);
      this.shipSprite.setOrigin(0.5, 0.65);
      this.shipSprite.setDepth(12);
      this.input.on("pointerdown", (pointer) => {
        this.isDragging = true;
        this.dragStartX = pointer.x;
        this.dragCamStartX = this.cameras.main.scrollX;
        this.dragMoved = false;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging) return;
        const dx = pointer.x - this.dragStartX;
        if (Math.abs(dx) > 10) this.dragMoved = true;
        if (this.dragMoved) {
          const cam = this.cameras.main;
          cam.scrollX = this.dragCamStartX - dx / cam.zoom;
        }
      });
      this.input.on("pointerup", () => {
        this.isDragging = false;
      });
      this.cameras.main.setBounds(0, 0, MAP_W, MAP_H);
      this.updateCameraLayout();
      this.onResizeBound = () => this.updateCameraLayout();
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.refreshMapVisuals();
      this.bus.emit("scene-ready");
    }
    createPortVisual(portId) {
      const port = PORTS[portId];
      const px = port.x * MAP_W;
      const py = port.y * MAP_H;
      const container = this.add.container(px, py);
      container.setDepth(8);
      const pulse = this.add.circle(0, 0, 24, 2845872, 0.25);
      const ring = this.add.circle(0, 0, 15, 16250091, 1);
      ring.setStrokeStyle(3.5, 1788298, 1);
      const dot = this.add.circle(0, 0, 7, 1788298, 1);
      const labelOffsetY = port.y > 0.72 ? -30 : 26;
      const labelText = this.add.text(0, labelOffsetY, port.name, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#102B52"
      });
      labelText.setOrigin(0.5, 0.5);
      const padX = 10;
      const padY = 4;
      const lw = labelText.width + padX * 2;
      const lh = labelText.height + padY * 2;
      const labelBg = this.add.graphics();
      labelBg.fillStyle(16250091, 0.92);
      labelBg.lineStyle(2, 1788298, 0.85);
      labelBg.fillRoundedRect(-lw / 2, labelOffsetY - lh / 2, lw, lh, 6);
      labelBg.strokeRoundedRect(-lw / 2, labelOffsetY - lh / 2, lw, lh, 6);
      const rebelBadge = this.add.container(18, -18);
      const rCircle = this.add.circle(0, 0, 12, 12073770, 1);
      rCircle.setStrokeStyle(2, 16250091, 1);
      const rText = this.add.text(0, 0, "!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#FFF9EE"
      });
      rText.setOrigin(0.5, 0.5);
      rebelBadge.add([rCircle, rText]);
      rebelBadge.setVisible(false);
      const hitZone = this.add.zone(0, 0, 68, 68);
      hitZone.setInteractive({ useHandCursor: true });
      hitZone.on("pointerup", () => {
        if (this.dragMoved) return;
        this.bus.emit("port-clicked", portId);
      });
      hitZone.on("pointerover", () => {
        container.setScale(1.12);
      });
      hitZone.on("pointerout", () => {
        container.setScale(1);
      });
      container.add([pulse, ring, dot, labelBg, labelText, rebelBadge, hitZone]);
      this.portVisuals.set(portId, {
        id: portId,
        container,
        ring,
        dot,
        pulse,
        rebelBadge,
        labelBg,
        labelText,
        hitZone
      });
    }
    updateCameraLayout() {
      const cam = this.cameras?.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      if (vw <= 0 || vh <= 0) return;
      const aspect = vw / vh;
      if (aspect < 1) {
        const zoom = Math.max(vh / MAP_H, vw / MAP_W * 1.65);
        cam.setZoom(zoom);
        if (this.shipSprite) {
          cam.centerOn(this.shipSprite.x, MAP_H / 2);
        } else {
          cam.centerOn(MAP_W * 0.7, MAP_H / 2);
        }
      } else {
        const coverZoom = Math.max(vw / MAP_W, vh / MAP_H);
        const maxSafeZoom = vw / (MAP_W * 0.89);
        const fitZoom = Math.min(coverZoom, maxSafeZoom);
        cam.setZoom(fitZoom);
        cam.centerOn(MAP_W / 2, MAP_H / 2);
      }
    }
    getShipPosition() {
      return {
        x: Math.round(this.shipSprite?.x ?? 0),
        y: Math.round(this.shipSprite?.y ?? 0)
      };
    }
    snapShipToPort(portId) {
      const p = PORTS[portId];
      this.sailAnim = null;
      if (this.shipSprite) {
        this.shipSprite.setPosition(p.x * MAP_W, p.y * MAP_H - 18);
        this.shipSprite.setFlipX(portId !== "malindi");
      }
      this.refreshMapVisuals();
    }
    startSailing(from, to) {
      const lane = findLane(from, to);
      const pFrom = PORTS[from];
      const pTo = PORTS[to];
      const p0 = new import_phaser.default.Math.Vector2(pFrom.x * MAP_W, pFrom.y * MAP_H - 18);
      const p2 = new import_phaser.default.Math.Vector2(pTo.x * MAP_W, pTo.y * MAP_H - 18);
      const midX = lane?.ctrlX ? lane.ctrlX * MAP_W : (p0.x + p2.x) / 2;
      const midY = lane?.ctrlY ? lane.ctrlY * MAP_H - 18 : (p0.y + p2.y) / 2;
      const p1 = new import_phaser.default.Math.Vector2(midX, midY);
      const dist = import_phaser.default.Math.Distance.Between(p0.x, p0.y, p2.x, p2.y);
      const duration = import_phaser.default.Math.Clamp(dist / 360, 0.85, 1.9);
      this.sailAnim = {
        from,
        to,
        p0,
        p1,
        p2,
        elapsed: 0,
        duration,
        paused: false
      };
      const angle = import_phaser.default.Math.Angle.Between(p0.x, p0.y, p2.x, p2.y);
      this.compassTargetAngle = angle + Math.PI / 2;
      this.refreshMapVisuals();
    }
    refreshMapVisuals() {
      if (!this.lanesGraphics) return;
      const state = this.getState();
      const neighbors = new Set(getNeighbors(state.currentPort, state.voyage));
      const currentVoyageTargets = /* @__PURE__ */ new Set();
      if (state.voyage >= 1 && state.voyage <= 7) {
        const visited = new Set(state.visitedThisVoyage);
        const { VOYAGES: VOYAGES2 } = requireData();
        const vDef = VOYAGES2[state.voyage - 1];
        if (vDef) {
          const allTargetsVisited = vDef.targetPorts.every((tp) => visited.has(tp));
          if (allTargetsVisited) {
            currentVoyageTargets.add("liujiagang");
          } else {
            for (const tp of vDef.targetPorts) {
              if (!visited.has(tp)) currentVoyageTargets.add(tp);
            }
          }
        }
      }
      for (const s of this.stormSprites) s.destroy();
      this.stormSprites = [];
      this.lanesGraphics.clear();
      for (const lane of SEA_LANES) {
        const a = PORTS[lane.from];
        const b = PORTS[lane.to];
        const unlocked = a.unlockVoyage <= state.voyage && b.unlockVoyage <= state.voyage;
        const isReachable = unlocked && !state.sailing && (lane.from === state.currentPort && neighbors.has(lane.to) || lane.to === state.currentPort && neighbors.has(lane.from));
        const p0 = new import_phaser.default.Math.Vector2(a.x * MAP_W, a.y * MAP_H);
        const p2 = new import_phaser.default.Math.Vector2(b.x * MAP_W, b.y * MAP_H);
        const p1 = new import_phaser.default.Math.Vector2(
          (lane.ctrlX ?? (a.x + b.x) / 2) * MAP_W,
          (lane.ctrlY ?? (a.y + b.y) / 2) * MAP_H
        );
        const curve = new import_phaser.default.Curves.QuadraticBezier(p0, p1, p2);
        const lk = laneKey(lane.from, lane.to);
        const hasStorm = state.activeMonsoons.includes(lk);
        if (isReachable) {
          this.lanesGraphics.lineStyle(hasStorm ? 5 : 4.5, hasStorm ? 12073770 : 1788298, 0.9);
        } else if (unlocked) {
          this.lanesGraphics.lineStyle(2.5, 2845872, 0.42);
        } else {
          this.lanesGraphics.lineStyle(1.8, 8098482, 0.22);
        }
        const steps = 22;
        for (let i = 0; i < steps; i += 2) {
          const t0 = i / steps;
          const t1 = Math.min(1, (i + 1.15) / steps);
          const pt0 = curve.getPoint(t0);
          const pt1 = curve.getPoint(t1);
          this.lanesGraphics.beginPath();
          this.lanesGraphics.moveTo(pt0.x, pt0.y);
          this.lanesGraphics.lineTo(pt1.x, pt1.y);
          this.lanesGraphics.strokePath();
        }
        if (unlocked && hasStorm) {
          const mid = curve.getPoint(0.5);
          const storm = this.add.image(mid.x, mid.y, "monsoon_storm");
          storm.setScale(0.32);
          storm.setDepth(6);
          this.stormSprites.push(storm);
        }
      }
      for (const [id, vis] of this.portVisuals.entries()) {
        const def = PORTS[id];
        const unlocked = def.unlockVoyage <= state.voyage;
        const isCurrent = id === state.currentPort;
        const isReachable = unlocked && !state.sailing && neighbors.has(id);
        const isTarget = currentVoyageTargets.has(id);
        const isRebelling = state.activeRebellions.includes(id);
        const isTraded = state.tradedThisVoyage.includes(id);
        vis.container.setVisible(unlocked);
        if (!unlocked) continue;
        vis.rebelBadge.setVisible(isRebelling);
        vis.pulse.setVisible(isReachable || isTarget);
        if (isCurrent) {
          vis.ring.setFillStyle(13146940, 1);
          vis.ring.setStrokeStyle(4, 1059666, 1);
          vis.dot.setFillStyle(16250091, 1);
        } else if (isRebelling) {
          vis.ring.setFillStyle(16575206, 1);
          vis.ring.setStrokeStyle(4, 12073770, 1);
          vis.dot.setFillStyle(12073770, 1);
        } else if (isTarget) {
          vis.ring.setFillStyle(16774876, 1);
          vis.ring.setStrokeStyle(4.5, 13146940, 1);
          vis.dot.setFillStyle(13146940, 1);
        } else if (isTraded) {
          vis.ring.setFillStyle(15135980, 1);
          vis.ring.setStrokeStyle(3.5, 3046747, 1);
          vis.dot.setFillStyle(3046747, 1);
        } else if (isReachable) {
          vis.ring.setFillStyle(16250091, 1);
          vis.ring.setStrokeStyle(4, 1788298, 1);
          vis.dot.setFillStyle(2845872, 1);
        } else {
          vis.ring.setFillStyle(16250091, 0.85);
          vis.ring.setStrokeStyle(2.5, 6059929, 0.8);
          vis.dot.setFillStyle(6059929, 0.8);
        }
        if (isTarget) {
          vis.pulse.setFillStyle(13146940, 0.36);
        } else {
          vis.pulse.setFillStyle(2845872, 0.25);
        }
      }
    }
    stepSimulation(dtSeconds) {
      const dt = Math.min(dtSeconds, 0.1);
      this.pulseTime += dt;
      for (const s of this.stormSprites) {
        s.rotation += dt * 1.1;
      }
      if (this.compassSprite) {
        const state = this.getState();
        if (state.screen === "title") {
          this.compassSprite.rotation += dt * 0.12;
        } else {
          const diff = import_phaser.default.Math.Angle.Wrap(this.compassTargetAngle - this.compassSprite.rotation);
          this.compassSprite.rotation += diff * Math.min(1, dt * 4);
        }
      }
      const pulseScale = 1 + Math.sin(this.pulseTime * 3.5) * 0.22;
      for (const vis of this.portVisuals.values()) {
        if (vis.pulse.visible) {
          vis.pulse.setScale(pulseScale);
        }
      }
      if (this.sailAnim && !this.sailAnim.paused) {
        this.sailAnim.elapsed += dt;
        const t = import_phaser.default.Math.Clamp(this.sailAnim.elapsed / this.sailAnim.duration, 0, 1);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const inv = 1 - ease;
        const x = inv * inv * this.sailAnim.p0.x + 2 * inv * ease * this.sailAnim.p1.x + ease * ease * this.sailAnim.p2.x;
        const y = inv * inv * this.sailAnim.p0.y + 2 * inv * ease * this.sailAnim.p1.y + ease * ease * this.sailAnim.p2.y;
        const prevX = this.shipSprite.x;
        this.shipSprite.setPosition(x, y + Math.sin(this.pulseTime * 7) * 2.5);
        if (Math.abs(x - prevX) > 0.1) {
          this.shipSprite.setFlipX(x < prevX);
        }
        if (this.scale.width < this.scale.height) {
          const cam = this.cameras.main;
          cam.scrollX += (x - cam.width / 2 - cam.scrollX) * Math.min(1, dt * 4);
        }
        this.wakeTimer += dt;
        if (this.wakeTimer >= 0.08) {
          this.wakeTimer = 0;
          this.wakes.push({ x, y: y + 18, radius: 6, alpha: 0.7 });
        }
        if (t >= 1) {
          const dest = this.sailAnim.to;
          this.sailAnim = null;
          this.bus.emit("sail-arrived", dest);
        }
      } else if (this.shipSprite) {
        const state = this.getState();
        const home = PORTS[state.currentPort];
        this.shipSprite.y = home.y * MAP_H - 18 + Math.sin(this.pulseTime * 2.4) * 3.2;
        this.shipSprite.rotation = Math.sin(this.pulseTime * 1.8) * 0.035;
      }
      this.wakeGraphics.clear();
      for (let i = this.wakes.length - 1; i >= 0; i--) {
        const w = this.wakes[i];
        w.radius += dt * 26;
        w.alpha -= dt * 0.75;
        if (w.alpha <= 0) {
          this.wakes.splice(i, 1);
        } else {
          this.wakeGraphics.lineStyle(2, 2845872, w.alpha * 0.75);
          this.wakeGraphics.strokeCircle(w.x, w.y, w.radius);
        }
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
  };
  function requireData() {
    return { VOYAGES };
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
    unlocked = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.7,
        muteStorageKey: "nine_masted_horizons_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/ming_voyage_bgm.mp3",
        compass_click: "assets/audio/compass_click.wav",
        sail_whoosh: "assets/audio/sail_whoosh.wav",
        silver_clink: "assets/audio/silver_clink.wav",
        storm_thunder: "assets/audio/storm_thunder.wav",
        seal_stamp: "assets/audio/seal_stamp.wav",
        constellation_chime: "assets/audio/constellation_chime.wav",
        rebellion_horn: "assets/audio/rebellion_horn.wav",
        victory_fanfare: "assets/audio/victory_fanfare.wav"
      });
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        this.audio.unlock();
      }
      this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
    }
    playSfx(key, volume = 0.72) {
      if (!this.unlocked) {
        this.unlocked = true;
        this.audio.unlock();
      }
      this.audio.playSfx(key, { volume, jitter: 0.04 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var sound = new SoundController();

  // src/ui/HudController.ts
  var HudController = class {
    titleOverlay = document.getElementById("title-overlay");
    uiLayer = document.getElementById("ui-layer");
    toastBanner = document.getElementById("toast-banner");
    tutorialCard = document.getElementById("tutorial-card");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    btnStart = document.getElementById("btn-start-game");
    btnTitleGlossary = document.getElementById("btn-title-glossary");
    btnTax = document.getElementById("btn-tax");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    btnPortAction = document.getElementById("btn-port-action");
    toastTimer = null;
    monsoonInterval = null;
    activeHighlightEl = null;
    cb;
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindBaseListeners();
    }
    bindBaseListeners() {
      this.btnStart.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.playSfx("seal_stamp");
        this.cb.onStartGame();
      });
      window.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && this.lastState?.screen === "title" && !this.isModalOpen()) {
          e.preventDefault();
          sound.unlockAndStartBgm();
          sound.playSfx("seal_stamp");
          this.cb.onStartGame();
        }
      });
      this.btnTitleGlossary.addEventListener("click", () => {
        sound.playSfx("compass_click");
        this.showGlossaryModal([]);
      });
      this.btnTax.addEventListener("click", () => {
        sound.playSfx("compass_click");
        this.showTaxModal();
      });
      this.btnGlossary.addEventListener("click", () => {
        sound.playSfx("compass_click");
        const state = this.lastState;
        this.showGlossaryModal(state?.collectedTributes ?? []);
      });
      this.btnMute.addEventListener("click", () => {
        this.cb.onToggleMute();
      });
      this.btnPortAction.addEventListener("click", () => {
        sound.playSfx("compass_click");
        this.cb.onOpenCurrentPort();
      });
      document.getElementById("tut-next").addEventListener("click", () => {
        sound.playSfx("compass_click");
        if (!this.lastState) return;
        const next = this.lastState.tutorialStep + 1;
        if (next >= TUTORIAL_STEPS.length) {
          this.cb.onTutorialStep("done");
        } else {
          this.cb.onTutorialStep(next);
        }
      });
      document.getElementById("tut-skip").addEventListener("click", () => {
        sound.playSfx("compass_click");
        this.cb.onTutorialStep("done");
      });
    }
    lastState = null;
    sync(state) {
      this.lastState = state;
      const isTitle = state.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.uiLayer.classList.toggle("hidden", isTitle);
      this.setText("val-voyage", `${state.voyage}/7`);
      this.setText("val-silver", `${state.silver}`);
      this.setText("val-prestige", `${state.prestige}`);
      this.setText("val-happiness", `${state.happiness}%`);
      this.setText("val-frontier", `${state.frontier}%`);
      this.setText("val-cargo", `${state.cargo}/${state.maxCargo}`);
      this.setText("val-hull", `${state.hull}%`);
      this.setWarn("pill-silver", state.silver < 30);
      this.setWarn("pill-happiness", state.happiness <= 30);
      this.setWarn("pill-frontier", state.frontier <= 30);
      this.setWarn("pill-hull", state.hull <= 35);
      this.btnMute.textContent = state.muted ? "Sound: Off" : "Sound: On";
      const vDef = VOYAGES[Math.min(state.voyage - 1, VOYAGES.length - 1)];
      if (vDef) {
        this.setText("val-year", vDef.years);
        this.setText("val-voyage-name", vDef.title);
        const targetsLeft = vDef.targetPorts.filter((tp) => !state.visitedThisVoyage.includes(tp));
        if (targetsLeft.length > 0) {
          const names = targetsLeft.map((id) => PORTS[id].name).join(" & ");
          this.setText(
            "val-voyage-goal",
            `Docked at ${PORTS[state.currentPort].name}. Next goal: Sail to ${names}, then return to Liujiagang.`
          );
        } else if (state.currentPort !== "liujiagang") {
          this.setText(
            "val-voyage-goal",
            `All voyage targets visited! Return east to Liujiagang to report to the Ming Court.`
          );
        } else {
          this.setText("val-voyage-goal", vDef.briefing);
        }
      }
      const showPortBtn = state.screen === "playing" && !state.sailing;
      this.btnPortAction.classList.toggle("hidden", !showPortBtn);
      if (showPortBtn) {
        this.btnPortAction.textContent = state.currentPort === "liujiagang" ? "Ming Court & Harbor" : `Trade at ${PORTS[state.currentPort].name}`;
      }
      this.clearTutorialHighlight();
      if (state.screen === "playing" && state.tutorialActive) {
        const step = TUTORIAL_STEPS[state.tutorialStep];
        if (step) {
          this.tutorialCard.classList.remove("hidden");
          this.setText("tut-step-badge", `Quartermaster Briefing ${state.tutorialStep + 1}/${TUTORIAL_STEPS.length}`);
          this.setText("tut-title", step.title);
          this.setText("tut-body", step.body);
          const nextBtn = document.getElementById("tut-next");
          nextBtn.textContent = state.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Set Sail!" : "Next Step";
          if (step.highlightId) {
            const el = document.getElementById(step.highlightId);
            if (el) {
              el.classList.add("tutorial-highlight");
              this.activeHighlightEl = el;
            }
          }
        }
      } else {
        this.tutorialCard.classList.add("hidden");
      }
    }
    clearTutorialHighlight() {
      if (this.activeHighlightEl) {
        this.activeHighlightEl.classList.remove("tutorial-highlight");
        this.activeHighlightEl = null;
      }
    }
    setText(id, text) {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    }
    setWarn(id, warn) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("warn", warn);
    }
    showToast(msg, durationMs = 2600) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.remove("hidden");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.add("hidden");
      }, durationMs);
    }
    closeModal() {
      if (this.monsoonInterval !== null) {
        window.clearInterval(this.monsoonInterval);
        this.monsoonInterval = null;
      }
      this.modalBackdrop.classList.add("hidden");
      this.modalCard.innerHTML = "";
    }
    isModalOpen() {
      return !this.modalBackdrop.classList.contains("hidden");
    }
    openModal(html) {
      this.closeModal();
      this.modalCard.innerHTML = html;
      this.modalBackdrop.classList.remove("hidden");
    }
    showConceptModal(key, onContinue) {
      const c = CONCEPTS[key];
      this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">${c.badge}</span>
          <h2 class="porcelain-title" style="margin-top:6px;">${c.title}</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;">${c.plainMeaning}</p>
        <div class="history-box">
          <strong>Quartermaster Tip:</strong> ${c.gameplayTip}
        </div>
      </div>
      <div class="modal-footer">
        <button id="modal-concept-ok" class="btn btn-gold">Got It!</button>
      </div>
    `);
      document.getElementById("modal-concept-ok").addEventListener("click", () => {
        sound.playSfx("compass_click");
        this.closeModal();
        onContinue?.();
      });
    }
    showPortModal(state, portId) {
      const port = PORTS[portId];
      const isHome = portId === "liujiagang";
      const alreadyTraded = state.tradedThisVoyage.includes(portId);
      const tribute = port.tributeId ? TRIBUTES[port.tributeId] : void 0;
      const hasTribute = tribute ? state.collectedTributes.includes(tribute.id) : false;
      const repairCost = Math.max(10, Math.ceil((100 - state.hull) * 0.45));
      const canRepair = state.hull < 100 && state.silver >= repairCost;
      const canTrade = !isHome && !alreadyTraded && state.cargo >= port.cargoCost;
      const restockCost = Math.max(10, (state.maxCargo - state.cargo) * 10);
      const canRestock = isHome && state.cargo < state.maxCargo && state.silver >= restockCost;
      const tributeHtml = tribute ? `
        <div class="tribute-preview">
          <div class="tribute-icon-frame" style="background-position: ${tribute.frameIndex * 100 / 3}% 0%;"></div>
          <div>
            <strong style="color:var(--cobalt-dark);font-family:'Spectral',serif;">Exotic Tribute: ${tribute.name}</strong>
            <div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">
              ${hasTribute ? "Already presented to the Ming Court!" : `+${tribute.prestigeBonus} Prestige, +${tribute.happinessBonus}% Happiness`}
            </div>
            <div style="font-size:12px;margin-top:4px;">${tribute.description}</div>
          </div>
        </div>
      ` : "";
      this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">${port.region}</span>
          <h2 class="porcelain-title" style="margin-top:6px;">${port.name}</h2>
        </div>
        <button id="modal-close-x" class="btn btn-outline btn-sm">Depart</button>
      </div>
      <div class="modal-body">
        <div class="history-box" style="margin-bottom:10px;">
          <strong>Historical Note:</strong> ${port.historicalNote}
        </div>
        ${tributeHtml}
        <div class="action-grid" style="margin-top:10px;">
          ${!isHome ? `
            <div class="choice-card">
              <div>
                <h3>Diplomatic Gift Exchange</h3>
                <p>Present <strong>${port.cargoCost} Porcelain &amp; Silk</strong> for <strong>+${port.prestigeReward + state.diplomacyBonus} Prestige</strong> and <strong>+${port.silverReward} Silver</strong>${tribute && !hasTribute ? ` plus <strong>${tribute.name}</strong>` : ""}.</p>
              </div>
              <button id="btn-do-trade" class="btn btn-gold" ${canTrade ? "" : "disabled"}>
                ${alreadyTraded ? "Diplomacy Completed" : state.cargo < port.cargoCost ? "Need More Cargo" : "Exchange Gifts"}
              </button>
            </div>
          ` : `
            <div class="choice-card">
              <div>
                <h3>Load Porcelain &amp; Silk</h3>
                <p>Refill your hold to <strong>${state.maxCargo} Cargo</strong> at Nanjing kilns for <strong>${restockCost} Silver</strong>.</p>
              </div>
              <button id="btn-do-restock" class="btn btn-gold" ${canRestock ? "" : "disabled"}>
                ${state.cargo >= state.maxCargo ? "Hold Full" : `Restock (${restockCost} Silver)`}
              </button>
            </div>
          `}
          <div class="choice-card">
            <div>
              <h3>Shipyard Hull Repair</h3>
              <p>Patch watertight bamboo-caulked planks back to <strong>100% Hull</strong> for <strong>${repairCost} Silver</strong>.</p>
            </div>
            <button id="btn-do-repair" class="btn btn-outline" ${canRepair ? "" : "disabled"}>
              ${state.hull >= 100 ? "Hull Intact (100%)" : `Repair Hull (${repairCost} Silver)`}
            </button>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button id="btn-port-depart" class="btn">Return to Star-Chart</button>
      </div>
    `);
      const close = () => {
        sound.playSfx("compass_click");
        this.closeModal();
      };
      document.getElementById("modal-close-x")?.addEventListener("click", close);
      document.getElementById("btn-port-depart")?.addEventListener("click", close);
      document.getElementById("btn-do-trade")?.addEventListener("click", () => {
        this.cb.onTradeAtPort(portId);
      });
      document.getElementById("btn-do-restock")?.addEventListener("click", () => {
        this.cb.onRestockCargo();
      });
      document.getElementById("btn-do-repair")?.addEventListener("click", () => {
        this.cb.onRepairHull();
      });
    }
    showBudgetModal(state, nextVoyageNumber) {
      const vDef = VOYAGES[nextVoyageNumber - 1];
      const available = Math.min(state.silver, 140);
      let fleetSpend = Math.min(40, Math.floor(available * 0.45));
      let frontierSpend = Math.min(50, Math.floor(available * 0.45));
      let selectedUpgrade = "cargo";
      this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Imperial Court Council</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Annual Silver Budget (Voyage ${nextVoyageNumber})</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 8px;">
          The Ming Court granted <strong>+${vDef.silverGrant} Silver</strong> (Treasury: <strong>${state.silver} Silver</strong>).
          Northern steppe pressure will reduce Frontier Defense by <strong>-${vDef.frontierDrain}%</strong> this cycle.
          Split your budget wisely between the <strong>Treasure Fleet</strong> and <strong>Great Wall Garrisons</strong>!
        </p>

        <div class="budget-row" style="margin-bottom:8px;">
          <div class="budget-row-top">
            <span>Northern-Frontier Defense (Great Wall)</span>
            <span id="lbl-frontier-spend">${frontierSpend} Silver (+${Math.round(frontierSpend * 0.45)}% Defense)</span>
          </div>
          <input id="rng-frontier" type="range" min="0" max="${Math.max(0, state.silver)}" step="5" value="${frontierSpend}" />
        </div>

        <div class="budget-row" style="margin-bottom:8px;">
          <div class="budget-row-top">
            <span>Maritime Fleet Investment</span>
            <span id="lbl-fleet-spend">${fleetSpend} Silver</span>
          </div>
          <input id="rng-fleet" type="range" min="0" max="${Math.max(0, state.silver)}" step="5" value="${fleetSpend}" />
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
            <button type="button" class="btn btn-sm" id="upg-cargo">+1 Max Cargo Hold</button>
            <button type="button" class="btn btn-outline btn-sm" id="upg-diplomacy">+5 Gift Prestige</button>
            <button type="button" class="btn btn-outline btn-sm" id="upg-hull">Full Hull Refit</button>
          </div>
        </div>

        <div class="history-box" id="lbl-budget-summary"></div>
      </div>
      <div class="modal-footer">
        <button id="btn-budget-tax" class="btn btn-vermilion">Emergency Tax (+75 Silver)</button>
        <button id="btn-budget-confirm" class="btn btn-gold">Approve Budget &amp; Launch Voyage ${nextVoyageNumber}</button>
      </div>
    `);
      const rngFrontier = document.getElementById("rng-frontier");
      const rngFleet = document.getElementById("rng-fleet");
      const lblFrontier = document.getElementById("lbl-frontier-spend");
      const lblFleet = document.getElementById("lbl-fleet-spend");
      const lblSummary = document.getElementById("lbl-budget-summary");
      const btnConfirm = document.getElementById("btn-budget-confirm");
      const upgButtons = {
        cargo: document.getElementById("upg-cargo"),
        diplomacy: document.getElementById("upg-diplomacy"),
        hull: document.getElementById("upg-hull")
      };
      const refresh = () => {
        frontierSpend = parseInt(rngFrontier.value, 10);
        fleetSpend = parseInt(rngFleet.value, 10);
        const total = frontierSpend + fleetSpend;
        const remaining = state.silver - total;
        const frontierGain = Math.round(frontierSpend * 0.45);
        const projectedFrontier = Math.min(100, Math.max(0, state.frontier - vDef.frontierDrain + frontierGain));
        lblFrontier.textContent = `${frontierSpend} Silver (+${frontierGain}% Defense)`;
        lblFleet.textContent = `${fleetSpend} Silver (${fleetSpend >= 35 ? "Upgrade Unlocked!" : "Need 35+ for Upgrade"})`;
        for (const [k, btn] of Object.entries(upgButtons)) {
          btn.classList.toggle("btn-outline", k !== selectedUpgrade);
        }
        if (remaining < 0) {
          lblSummary.innerHTML = `<strong style="color:var(--vermilion);">Over budget by ${-remaining} Silver!</strong> Lower a slider or levy Emergency Tax.`;
          btnConfirm.disabled = true;
        } else {
          lblSummary.innerHTML = `Remaining Treasury: <strong>${remaining} Silver</strong> &nbsp;|&nbsp; Projected Frontier Defense: <strong>${projectedFrontier}%</strong>`;
          btnConfirm.disabled = false;
        }
      };
      rngFrontier.addEventListener("input", refresh);
      rngFleet.addEventListener("input", refresh);
      ["cargo", "diplomacy", "hull"].forEach((k) => {
        upgButtons[k].addEventListener("click", () => {
          sound.playSfx("compass_click");
          selectedUpgrade = k;
          refresh();
        });
      });
      document.getElementById("btn-budget-tax").addEventListener("click", () => {
        this.cb.onLevyTax();
        if (this.lastState) {
          this.showBudgetModal(this.lastState, nextVoyageNumber);
        }
      });
      btnConfirm.addEventListener("click", () => {
        sound.playSfx("seal_stamp");
        this.closeModal();
        this.cb.onApplyBudget(fleetSpend, frontierSpend, selectedUpgrade);
      });
      refresh();
    }
    showTaxModal() {
      const state = this.lastState;
      if (!state) return;
      this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Imperial Treasury Action</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Emergency Agricultural Taxation</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;">
          Levy an emergency silver tax on Ming farming provinces to refill the imperial treasury.
        </p>
        <div class="history-box">
          <strong>Effect:</strong> +75 Silver Treasury &nbsp;|&nbsp; <strong style="color:var(--vermilion);">-18% Public Happiness</strong><br/>
          Current Happiness: <strong>${state.happiness}%</strong> (If Happiness reaches 0%, widespread unrest halts the Treasure Fleet.)
        </div>
      </div>
      <div class="modal-footer">
        <button id="btn-tax-cancel" class="btn btn-outline">Cancel</button>
        <button id="btn-tax-confirm" class="btn btn-vermilion">Collect Emergency Tax</button>
      </div>
    `);
      document.getElementById("btn-tax-cancel").addEventListener("click", () => {
        sound.playSfx("compass_click");
        this.closeModal();
      });
      document.getElementById("btn-tax-confirm").addEventListener("click", () => {
        this.closeModal();
        this.cb.onLevyTax();
      });
    }
    showRebellionModal(state, portId) {
      const port = PORTS[portId];
      const canMediate = state.cargo >= 1 && state.silver >= 10;
      const canWait = state.silver >= 15;
      this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Port Unrest Alert</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Rebellion at ${port.name}!</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;">
          Local faction disputes have temporarily closed the harbor at <strong>${port.name}</strong>.
          Choose how the Ming Treasure Fleet responds:
        </p>
        <div class="action-grid">
          <div class="choice-card">
            <div>
              <h3>Diplomatic Mediation</h3>
              <p>Offer imperial gifts (<strong>1 Cargo &amp; 10 Silver</strong>) to broker peace. Reopens harbor &amp; earns <strong>+12 Prestige</strong>.</p>
            </div>
            <button id="btn-reb-mediate" class="btn btn-gold" ${canMediate ? "" : "disabled"}>Mediate Peace</button>
          </div>
          <div class="choice-card">
            <div>
              <h3>Wait Out Unrest</h3>
              <p>Anchor offshore until order returns. Costs <strong>15 Silver</strong> upkeep and <strong>-5% Frontier</strong> time pressure.</p>
            </div>
            <button id="btn-reb-wait" class="btn btn-outline" ${canWait ? "" : "disabled"}>Wait Offshore</button>
          </div>
          <div class="choice-card">
            <div>
              <h3>Reroute Fleet</h3>
              <p>Leave ${port.name} closed for now and sail to another port along the Indian Ocean.</p>
            </div>
            <button id="btn-reb-reroute" class="btn">Reroute</button>
          </div>
        </div>
      </div>
    `);
      document.getElementById("btn-reb-mediate").addEventListener("click", () => {
        this.closeModal();
        this.cb.onResolveRebellion(portId, "mediate");
      });
      document.getElementById("btn-reb-wait").addEventListener("click", () => {
        this.closeModal();
        this.cb.onResolveRebellion(portId, "wait");
      });
      document.getElementById("btn-reb-reroute").addEventListener("click", () => {
        sound.playSfx("compass_click");
        this.closeModal();
        this.cb.onResolveRebellion(portId, "reroute");
      });
    }
    showMonsoonMinigame(destPort) {
      sound.playSfx("storm_thunder");
      const nodes = [
        { id: 1, x: 16 + Math.random() * 12, y: 24 + Math.random() * 52 },
        { id: 2, x: 38 + Math.random() * 12, y: 20 + Math.random() * 56 },
        { id: 3, x: 60 + Math.random() * 12, y: 22 + Math.random() * 54 },
        { id: 4, x: 80 + Math.random() * 10, y: 24 + Math.random() * 52 }
      ];
      let nextExpected = 1;
      let stormProgress = 0;
      const maxSeconds = 16;
      this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Monsoon Storm Ahead!</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Star-Chart Constellation Navigation</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 8px;">
          Heavy monsoon gales block the sea lane to <strong>${PORTS[destPort].name}</strong>!
          Tap the glowing stars in order <strong>1 \u2192 2 \u2192 3 \u2192 4</strong> to lock your magnetic compass bearing before the storm gauge fills!
        </p>
        <div class="monsoon-canvas-wrap" id="monsoon-field">
          <svg id="monsoon-svg" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
          ${nodes.map(
        (n) => `<button type="button" class="star-node ${n.id === 1 ? "next" : ""}" data-star="${n.id}" style="left:${n.x}%;top:${n.y}%;">${n.id}</button>`
      ).join("")}
        </div>
        <div style="margin-top:10px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
            <span>Monsoon Gale Intensity</span>
            <span id="storm-pct">0%</span>
          </div>
          <div class="storm-bar-track">
            <div class="storm-bar-fill" id="storm-fill"></div>
          </div>
        </div>
      </div>
    `);
      const svg = document.getElementById("monsoon-svg");
      const fill = document.getElementById("storm-fill");
      const pct = document.getElementById("storm-pct");
      const starBtns = Array.from(this.modalCard.querySelectorAll(".star-node"));
      const finish = (success) => {
        this.closeModal();
        this.cb.onMonsoonResult(success);
      };
      const redrawLines = () => {
        let lines = "";
        for (let i = 0; i < nextExpected - 2; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#E8C775" stroke-width="1.3" stroke-dasharray="2.5 1.5" />`;
        }
        svg.innerHTML = lines;
      };
      starBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const num = parseInt(btn.dataset.star || "0", 10);
          if (num === nextExpected) {
            sound.playSfx("constellation_chime");
            btn.classList.remove("next");
            btn.classList.add("done");
            nextExpected++;
            redrawLines();
            if (nextExpected > 4) {
              finish(true);
              return;
            }
            const nextBtn = starBtns.find((b) => parseInt(b.dataset.star || "0", 10) === nextExpected);
            nextBtn?.classList.add("next");
          } else {
            sound.playSfx("compass_click", 0.45);
            stormProgress = Math.min(100, stormProgress + 8);
          }
        });
      });
      this.monsoonInterval = window.setInterval(() => {
        stormProgress += 100 / maxSeconds * 0.1;
        fill.style.width = `${Math.min(100, stormProgress)}%`;
        pct.textContent = `${Math.min(100, Math.round(stormProgress))}%`;
        if (stormProgress >= 100) {
          finish(false);
        }
      }, 100);
    }
    showGlossaryModal(collected) {
      const tributesHtml = Object.values(TRIBUTES).map((t) => {
        const unlocked = collected.includes(t.id);
        return `
          <div class="tribute-card" style="opacity:${unlocked ? 1 : 0.48};">
            <div class="tribute-icon-frame" style="width:52px;height:52px;background-position:${t.frameIndex * 100 / 3}% 0%;"></div>
            <strong style="color:var(--cobalt-dark);">${t.name}</strong>
            <span style="color:var(--ink-muted);">${unlocked ? "Collected" : `From ${PORTS[t.originPort].name}`}</span>
          </div>
        `;
      }).join("");
      const glossaryHtml = GLOSSARY.map(
        (g) => `
      <div class="glossary-item">
        <div class="glossary-term">${g.term}</div>
        <div style="font-size:13px;margin-top:2px;">${g.simpleDefinition}</div>
        <div style="font-size:12px;color:var(--ink-muted);margin-top:2px;"><em>History:</em> ${g.historicalContext}</div>
      </div>
    `
      ).join("");
      this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">K\u201312 Historical Field Guide</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Glossary &amp; Exotic Tributes</h2>
        </div>
        <button id="modal-gloss-close" class="btn btn-outline btn-sm">Close</button>
      </div>
      <div class="modal-body">
        <h3 class="porcelain-title" style="font-size:16px;margin-bottom:8px;">Exotic Tributes Collected (${collected.length}/4)</h3>
        <div class="tribute-gallery" style="margin-bottom:14px;">${tributesHtml}</div>
        <h3 class="porcelain-title" style="font-size:16px;margin-bottom:4px;">Key Maritime &amp; Historical Terms</h3>
        <div>${glossaryHtml}</div>
      </div>
      <div class="modal-footer">
        <button id="modal-gloss-ok" class="btn btn-gold">Back to Chart</button>
      </div>
    `);
      const close = () => {
        sound.playSfx("compass_click");
        this.closeModal();
      };
      document.getElementById("modal-gloss-close").addEventListener("click", close);
      document.getElementById("modal-gloss-ok").addEventListener("click", close);
    }
    showVictoryModal(state) {
      sound.playSfx("victory_fanfare");
      const rank = state.score >= 340 ? "Grand Imperial Navigator" : state.score >= 250 ? "Master Fleet Quartermaster" : "Resolute Voyaging Officer";
      const tributesHtml = state.collectedTributes.length > 0 ? state.collectedTributes.map((id) => {
        const t = TRIBUTES[id];
        return `
                <div class="tribute-card">
                  <div class="tribute-icon-frame" style="width:52px;height:52px;background-position:${t.frameIndex * 100 / 3}% 0%;"></div>
                  <strong style="color:var(--cobalt-dark);">${t.name}</strong>
                </div>
              `;
      }).join("") : '<p style="font-size:13px;color:var(--ink-muted);">No exotic tributes collected this run.</p>';
      this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">All 7 Historic Voyages Complete!</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Grand Maritime Legacy</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;">
          Congratulations, Quartermaster! Between 1405 and 1433, you guided Admiral Zheng He's
          nine-masted Treasure Fleet across the Indian Ocean through diplomatic gift-exchange,
          monsoon star-charts, and careful imperial budgeting.
        </p>
        <div class="history-box" style="margin-bottom:10px;">
          <strong>Quartermaster Rank:</strong> ${rank}<br/>
          <strong>Final Legacy Score:</strong> ${state.score} &nbsp;|&nbsp; <strong>Best Score:</strong> ${state.bestScore}<br/>
          <strong>Court Prestige:</strong> ${state.prestige} &nbsp;|&nbsp; <strong>Happiness:</strong> ${state.happiness}% &nbsp;|&nbsp; <strong>Frontier:</strong> ${state.frontier}%
        </div>
        <h3 class="porcelain-title" style="font-size:16px;margin-bottom:6px;">Exotic Tributes Presented to the Ming Court</h3>
        <div class="tribute-gallery">${tributesHtml}</div>
      </div>
      <div class="modal-footer">
        <button id="btn-victory-replay" class="btn btn-gold">Play Again</button>
      </div>
    `);
      document.getElementById("btn-victory-replay").addEventListener("click", () => {
        sound.playSfx("seal_stamp");
        this.closeModal();
        this.cb.onRestart();
      });
    }
    showGameOverModal(state) {
      sound.playSfx("rebellion_horn");
      this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Expedition Halted</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Imperial Court Debrief</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;"><strong>${state.gameOverReason}</strong></p>
        <div class="history-box">
          <strong>Historical Connection:</strong> In real history, the Ming Court eventually ended the
          Treasure Voyages after 1433 because defending the northern frontier and funding domestic
          needs grew more expensive than overseas diplomacy. Balancing trade, public happiness, and
          defense was the central challenge of the era!
        </div>
        <p style="margin:10px 0 0;font-size:13px;color:var(--ink-muted);">
          Reached <strong>Voyage ${state.voyage}/7</strong> &nbsp;|&nbsp; Court Prestige: <strong>${state.prestige}</strong> &nbsp;|&nbsp; Score: <strong>${state.score}</strong>
        </p>
      </div>
      <div class="modal-footer">
        <button id="btn-gameover-replay" class="btn btn-gold">Play Again</button>
      </div>
    `);
      document.getElementById("btn-gameover-replay").addEventListener("click", () => {
        sound.playSfx("seal_stamp");
        this.closeModal();
        this.cb.onRestart();
      });
    }
  };

  // src/main.ts
  var HIGH_SCORE_KEY = "nine_masted_best_score";
  function createInitialState(bestScore, muted) {
    const v1 = VOYAGES[0];
    return {
      screen: "title",
      voyage: 1,
      currentPort: "liujiagang",
      sailing: false,
      silver: 180,
      prestige: 25,
      happiness: 75,
      frontier: 70,
      cargo: 4,
      maxCargo: 4,
      hull: 100,
      diplomacyBonus: 0,
      visitedThisVoyage: ["liujiagang"],
      tradedThisVoyage: [],
      collectedTributes: [],
      activeRebellions: v1.rebellionPort ? [v1.rebellionPort] : [],
      activeMonsoons: v1.monsoonLanes.map(([a, b]) => laneKey(a, b)),
      seenConcepts: [],
      tutorialActive: true,
      tutorialStep: 0,
      score: 25,
      bestScore,
      gameOverReason: "",
      muted
    };
  }
  var NineMastedGame = class {
    bus = new eventemitter3_default();
    state;
    hud;
    phaserGame;
    chartScene = null;
    pendingMonsoonDest = null;
    paused = false;
    constructor() {
      this.state = createInitialState(0, sound.isMuted());
      this.hud = new HudController({
        onStartGame: () => this.startGame(),
        onTradeAtPort: (portId) => this.handleTrade(portId),
        onRepairHull: () => this.handleRepairHull(),
        onRestockCargo: () => this.handleRestockCargo(),
        onApplyBudget: (fleetSilver, frontierSilver, upgrade) => this.handleApplyBudget(fleetSilver, frontierSilver, upgrade),
        onLevyTax: () => this.handleLevyTax(),
        onResolveRebellion: (portId, method) => this.handleResolveRebellion(portId, method),
        onMonsoonResult: (success) => this.handleMonsoonResult(success),
        onTutorialStep: (step) => this.handleTutorialStep(step),
        onToggleMute: () => this.handleToggleMute(),
        onRestart: () => this.restartGame(),
        onOpenCurrentPort: () => this.openCurrentPortModal()
      });
      this.bus.on("scene-ready", () => {
        this.chartScene = this.phaserGame.scene.getScene("ChartScene");
        this.chartScene.snapShipToPort(this.state.currentPort);
        this.syncAll();
      });
      this.bus.on("port-clicked", (portId) => this.handlePortClick(portId));
      this.bus.on("sail-arrived", (portId) => this.handleSailArrived(portId));
      const config = {
        type: import_phaser2.default.AUTO,
        parent: "game-root",
        backgroundColor: "#F7F4EB",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: window.innerWidth,
          height: window.innerHeight
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [ChartScene]
      };
      this.phaserGame = new import_phaser2.default.Game(config);
      this.phaserGame.scene.start("ChartScene", {
        bus: this.bus,
        getState: () => this.state
      });
      this.exposeWindowHandle();
      this.hydrateStorage();
      sound.init();
    }
    async hydrateStorage() {
      const best = await loadState(HIGH_SCORE_KEY, 0);
      if (Number.isFinite(best) && best > this.state.bestScore) {
        this.state.bestScore = best;
      }
      registerAutoSave(() => ({ [HIGH_SCORE_KEY]: this.state.bestScore }), { intervalMs: 15e3 });
    }
    computeScore() {
      return this.state.prestige + this.state.collectedTributes.length * 30 + Math.max(0, this.state.voyage - 1) * 20 + Math.round((this.state.happiness + this.state.frontier) * 0.4);
    }
    syncAll() {
      this.state.score = this.computeScore();
      if (this.state.score > this.state.bestScore) {
        this.state.bestScore = this.state.score;
      }
      this.hud.sync(this.state);
      this.chartScene?.refreshMapVisuals();
      this.updateWindowHandleState();
    }
    maybeShowConcept(key, after) {
      if (this.state.seenConcepts.includes(key)) {
        after?.();
        return false;
      }
      this.state.seenConcepts.push(key);
      this.hud.showConceptModal(key, after);
      return true;
    }
    startGame() {
      if (this.state.screen !== "title") return;
      this.state.screen = "playing";
      this.state.tutorialActive = true;
      this.state.tutorialStep = 0;
      this.syncAll();
      this.hud.showToast("Voyage I begins! Follow the briefing or click Champa to sail.");
    }
    restartGame() {
      const best = this.state.bestScore;
      const muted = this.state.muted;
      this.state = createInitialState(best, muted);
      this.state.screen = "playing";
      this.state.tutorialActive = false;
      this.pendingMonsoonDest = null;
      this.chartScene?.snapShipToPort("liujiagang");
      this.syncAll();
      this.hud.showToast("New Ming Treasure Fleet expedition launched!");
    }
    handleTutorialStep(step) {
      if (step === "done") {
        this.state.tutorialActive = false;
        this.hud.showToast("Click or tap Champa (southeast of Liujiagang) to set sail!");
      } else {
        this.state.tutorialStep = step;
      }
      this.syncAll();
    }
    handleToggleMute() {
      this.state.muted = sound.toggleMute();
      this.syncAll();
    }
    openCurrentPortModal() {
      if (this.state.screen !== "playing" || this.state.sailing) return;
      this.hud.showPortModal(this.state, this.state.currentPort);
    }
    handlePortClick(portId) {
      if (this.state.screen !== "playing" || this.state.sailing || this.hud.isModalOpen()) return;
      if (this.state.tutorialActive) {
        this.state.tutorialActive = false;
      }
      if (portId === this.state.currentPort) {
        sound.playSfx("compass_click");
        this.openCurrentPortModal();
        return;
      }
      const neighbors = getNeighbors(this.state.currentPort, this.state.voyage);
      if (!neighbors.includes(portId)) {
        sound.playSfx("compass_click", 0.4);
        this.hud.showToast(`Chart a step-by-step route! Click a port connected by a dark blue lane.`);
        return;
      }
      const lk = laneKey(this.state.currentPort, portId);
      if (this.state.activeMonsoons.includes(lk)) {
        this.pendingMonsoonDest = portId;
        this.maybeShowConcept("monsoon", () => {
          this.hud.showMonsoonMinigame(portId);
        });
        return;
      }
      this.beginSailingTo(portId);
    }
    beginSailingTo(portId) {
      const from = this.state.currentPort;
      this.state.sailing = true;
      sound.playSfx("sail_whoosh");
      this.chartScene?.startSailing(from, portId);
      this.syncAll();
    }
    handleMonsoonResult(success) {
      const dest = this.pendingMonsoonDest;
      this.pendingMonsoonDest = null;
      if (!dest) return;
      const lk = laneKey(this.state.currentPort, dest);
      this.state.activeMonsoons = this.state.activeMonsoons.filter((k) => k !== lk);
      if (success) {
        this.state.prestige += 8;
        this.hud.showToast("Star-chart aligned! Steered cleanly through the monsoon (+8 Prestige).");
      } else {
        this.state.hull = Math.max(0, this.state.hull - 20);
        this.state.cargo = Math.max(0, this.state.cargo - 1);
        this.hud.showToast("Monsoon battered the fleet! (-20% Hull, -1 Cargo)");
        if (this.checkDefeat()) return;
      }
      this.beginSailingTo(dest);
    }
    handleSailArrived(portId) {
      this.state.sailing = false;
      this.state.currentPort = portId;
      if (!this.state.visitedThisVoyage.includes(portId)) {
        this.state.visitedThisVoyage.push(portId);
      }
      this.state.hull = Math.max(0, this.state.hull - 4);
      if (this.checkDefeat()) return;
      this.syncAll();
      const vDef = VOYAGES[this.state.voyage - 1];
      const allTargetsVisited = vDef.targetPorts.every((tp) => this.state.visitedThisVoyage.includes(tp));
      if (portId === "liujiagang" && allTargetsVisited) {
        this.completeCurrentVoyage();
        return;
      }
      if (this.state.activeRebellions.includes(portId)) {
        sound.playSfx("rebellion_horn");
        this.maybeShowConcept("rebellion", () => {
          this.hud.showRebellionModal(this.state, portId);
        });
        return;
      }
      if (portId !== "liujiagang") {
        this.maybeShowConcept("tribute", () => {
          this.hud.showPortModal(this.state, portId);
        });
      } else {
        this.hud.showPortModal(this.state, portId);
      }
    }
    handleTrade(portId) {
      const port = PORTS[portId];
      if (this.state.tradedThisVoyage.includes(portId) || this.state.cargo < port.cargoCost) return;
      sound.playSfx("silver_clink");
      this.state.cargo -= port.cargoCost;
      this.state.prestige += port.prestigeReward + this.state.diplomacyBonus;
      this.state.silver += port.silverReward;
      this.state.tradedThisVoyage.push(portId);
      let msg = `Exchanged gifts at ${port.name}: +${port.prestigeReward + this.state.diplomacyBonus} Prestige, +${port.silverReward} Silver!`;
      if (port.tributeId && !this.state.collectedTributes.includes(port.tributeId)) {
        const trib = TRIBUTES[port.tributeId];
        this.state.collectedTributes.push(port.tributeId);
        this.state.prestige += trib.prestigeBonus;
        this.state.happiness = Math.min(100, this.state.happiness + trib.happinessBonus);
        sound.playSfx("seal_stamp");
        msg = `Acquired ${trib.name}! (+${trib.prestigeBonus} Prestige, +${trib.happinessBonus}% Happiness)`;
      }
      this.syncAll();
      this.hud.showPortModal(this.state, portId);
      this.hud.showToast(msg, 3200);
    }
    handleRepairHull() {
      const cost = Math.max(10, Math.ceil((100 - this.state.hull) * 0.45));
      if (this.state.hull >= 100 || this.state.silver < cost) return;
      sound.playSfx("silver_clink");
      this.state.silver -= cost;
      this.state.hull = 100;
      this.syncAll();
      this.hud.showPortModal(this.state, this.state.currentPort);
      this.hud.showToast("Treasure fleet hull repaired to 100%!");
    }
    handleRestockCargo() {
      const cost = Math.max(10, (this.state.maxCargo - this.state.cargo) * 10);
      if (this.state.cargo >= this.state.maxCargo || this.state.silver < cost) return;
      sound.playSfx("silver_clink");
      this.state.silver -= cost;
      this.state.cargo = this.state.maxCargo;
      this.syncAll();
      this.hud.showPortModal(this.state, this.state.currentPort);
      this.hud.showToast("Cargo hold refilled with Ming porcelain & silk!");
    }
    handleResolveRebellion(portId, method) {
      if (method === "reroute") {
        this.hud.showToast(`Rerouting away from ${PORTS[portId].name}. Select another connected port.`);
        return;
      }
      if (method === "mediate") {
        if (this.state.cargo < 1 || this.state.silver < 10) return;
        sound.playSfx("seal_stamp");
        this.state.cargo -= 1;
        this.state.silver -= 10;
        this.state.prestige += 12;
        this.state.activeRebellions = this.state.activeRebellions.filter((p) => p !== portId);
        this.hud.showToast(`Peace mediated at ${PORTS[portId].name}! (+12 Prestige)`);
      } else if (method === "wait") {
        if (this.state.silver < 15) return;
        sound.playSfx("sail_whoosh");
        this.state.silver -= 15;
        this.state.frontier = Math.max(0, this.state.frontier - 5);
        this.state.activeRebellions = this.state.activeRebellions.filter((p) => p !== portId);
        this.hud.showToast(`Unrest subsided at ${PORTS[portId].name}. Harbor reopened.`);
        if (this.checkDefeat()) return;
      }
      this.syncAll();
      this.hud.showPortModal(this.state, portId);
    }
    handleLevyTax() {
      const triggerTax = () => {
        sound.playSfx("silver_clink");
        this.state.silver += 75;
        this.state.happiness = Math.max(0, this.state.happiness - 18);
        this.syncAll();
        if (!this.checkDefeat()) {
          this.hud.showToast("Emergency Tax levied: +75 Silver, -18% Public Happiness.");
        }
      };
      if (!this.state.seenConcepts.includes("taxation")) {
        this.maybeShowConcept("taxation", triggerTax);
      } else {
        triggerTax();
      }
    }
    completeCurrentVoyage() {
      if (this.state.voyage >= 7) {
        this.state.screen = "victory";
        this.state.score = this.computeScore() + 50;
        if (this.state.score > this.state.bestScore) {
          this.state.bestScore = this.state.score;
          saveState(HIGH_SCORE_KEY, this.state.bestScore);
        }
        this.syncAll();
        this.hud.showVictoryModal(this.state);
        return;
      }
      const nextVoyageNum = this.state.voyage + 1;
      const nextDef = VOYAGES[nextVoyageNum - 1];
      this.state.silver += nextDef.silverGrant;
      this.state.happiness = Math.min(100, this.state.happiness + 4);
      this.syncAll();
      const openBudget = () => {
        this.hud.showBudgetModal(this.state, nextVoyageNum);
      };
      if (this.state.frontier <= 40 && !this.state.seenConcepts.includes("frontier_crisis")) {
        this.maybeShowConcept("frontier_crisis", openBudget);
      } else {
        this.maybeShowConcept("budget", openBudget);
      }
    }
    handleApplyBudget(fleetSilver, frontierSilver, upgrade) {
      const nextVoyageNum = this.state.voyage + 1;
      const nextDef = VOYAGES[nextVoyageNum - 1];
      this.state.silver = Math.max(0, this.state.silver - fleetSilver - frontierSilver);
      const frontierGain = Math.round(frontierSilver * 0.45);
      this.state.frontier = Math.min(100, Math.max(0, this.state.frontier - nextDef.frontierDrain + frontierGain));
      if (fleetSilver >= 35) {
        if (upgrade === "cargo") {
          this.state.maxCargo += 1;
        } else if (upgrade === "diplomacy") {
          this.state.diplomacyBonus += 5;
        } else if (upgrade === "hull") {
          this.state.hull = 100;
        }
      }
      this.state.voyage = nextVoyageNum;
      this.state.cargo = this.state.maxCargo;
      this.state.hull = Math.min(100, this.state.hull + 20);
      this.state.visitedThisVoyage = ["liujiagang"];
      this.state.tradedThisVoyage = [];
      this.state.activeMonsoons = nextDef.monsoonLanes.map(([a, b]) => laneKey(a, b));
      this.state.activeRebellions = nextDef.rebellionPort ? [nextDef.rebellionPort] : [];
      saveState(HIGH_SCORE_KEY, this.state.bestScore);
      this.syncAll();
      if (!this.checkDefeat()) {
        this.hud.showToast(`${nextDef.title} launched! Cargo hold refilled.`);
      }
    }
    checkDefeat() {
      if (this.state.screen !== "playing") return false;
      let reason = "";
      if (this.state.happiness <= 0) {
        reason = "Public Happiness collapsed to 0%. Heavy taxation and domestic strain forced the Ming Court to recall the Treasure Fleet.";
      } else if (this.state.frontier <= 0) {
        reason = "Northern-Frontier Defense collapsed to 0%. Urgent steppe border crises forced the empire to divert all silver away from the sea.";
      } else if (this.state.hull <= 0) {
        reason = "The nine-masted flagship suffered critical hull damage at sea and could not continue the expedition.";
      }
      if (reason) {
        this.state.screen = "gameover";
        this.state.gameOverReason = reason;
        this.syncAll();
        this.hud.showGameOverModal(this.state);
        return true;
      }
      return false;
    }
    exposeWindowHandle() {
      const self = this;
      window.game = {
        state: {
          screen: this.state.screen,
          score: this.state.score,
          lives: this.state.hull,
          voyage: this.state.voyage,
          silver: this.state.silver,
          prestige: this.state.prestige,
          happiness: this.state.happiness,
          frontier: this.state.frontier,
          hull: this.state.hull,
          cargo: this.state.cargo,
          currentPort: this.state.currentPort,
          sailing: this.state.sailing,
          player: { x: 0, y: 0, port: this.state.currentPort }
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.chartScene?.stepSimulation(dt);
          }
          self.updateWindowHandleState();
        },
        pause() {
          self.paused = true;
          self.phaserGame.scene.pause("ChartScene");
        },
        resume() {
          self.paused = false;
          self.phaserGame.scene.resume("ChartScene");
        },
        startGame() {
          self.startGame();
        },
        sailTo(portId) {
          self.handlePortClick(portId);
        }
      };
    }
    updateWindowHandleState() {
      if (!window.game) return;
      const pos = this.chartScene?.getShipPosition() ?? { x: 0, y: 0 };
      window.game.state.screen = this.state.screen === "victory" ? "gameover" : this.state.screen;
      window.game.state.actualScreen = this.state.screen;
      window.game.state.score = this.state.score;
      window.game.state.lives = this.state.hull;
      window.game.state.voyage = this.state.voyage;
      window.game.state.silver = this.state.silver;
      window.game.state.prestige = this.state.prestige;
      window.game.state.happiness = this.state.happiness;
      window.game.state.frontier = this.state.frontier;
      window.game.state.hull = this.state.hull;
      window.game.state.cargo = this.state.cargo;
      window.game.state.currentPort = this.state.currentPort;
      window.game.state.sailing = this.state.sailing;
      window.game.state.player = { x: pos.x, y: pos.y, port: this.state.currentPort };
      window.game.state.paused = this.paused;
    }
  };
  document.fonts.ready.then(() => {
    new NineMastedGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUZKREdTay9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9DaGFydFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IENoYXJ0U2NlbmUsIENoYXJ0U2NlbmVFdmVudHMgfSBmcm9tICcuL3NjZW5lcy9DaGFydFNjZW5lJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHsgZ2V0TmVpZ2hib3JzLCBsYW5lS2V5LCBQT1JUUywgVFJJQlVURVMsIFZPWUFHRVMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgQ29uY2VwdEtleSwgR2FtZVN0YXRlLCBQb3J0SWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IHNvdW5kIH0gZnJvbSAnLi9hdWRpbyc7XG5cbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ25pbmVfbWFzdGVkX2Jlc3Rfc2NvcmUnO1xuXG5mdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoYmVzdFNjb3JlOiBudW1iZXIsIG11dGVkOiBib29sZWFuKTogR2FtZVN0YXRlIHtcbiAgY29uc3QgdjEgPSBWT1lBR0VTWzBdO1xuICByZXR1cm4ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICB2b3lhZ2U6IDEsXG4gICAgY3VycmVudFBvcnQ6ICdsaXVqaWFnYW5nJyxcbiAgICBzYWlsaW5nOiBmYWxzZSxcbiAgICBzaWx2ZXI6IDE4MCxcbiAgICBwcmVzdGlnZTogMjUsXG4gICAgaGFwcGluZXNzOiA3NSxcbiAgICBmcm9udGllcjogNzAsXG4gICAgY2FyZ286IDQsXG4gICAgbWF4Q2FyZ286IDQsXG4gICAgaHVsbDogMTAwLFxuICAgIGRpcGxvbWFjeUJvbnVzOiAwLFxuICAgIHZpc2l0ZWRUaGlzVm95YWdlOiBbJ2xpdWppYWdhbmcnXSxcbiAgICB0cmFkZWRUaGlzVm95YWdlOiBbXSxcbiAgICBjb2xsZWN0ZWRUcmlidXRlczogW10sXG4gICAgYWN0aXZlUmViZWxsaW9uczogdjEucmViZWxsaW9uUG9ydCA/IFt2MS5yZWJlbGxpb25Qb3J0XSA6IFtdLFxuICAgIGFjdGl2ZU1vbnNvb25zOiB2MS5tb25zb29uTGFuZXMubWFwKChbYSwgYl0pID0+IGxhbmVLZXkoYSwgYikpLFxuICAgIHNlZW5Db25jZXB0czogW10sXG4gICAgdHV0b3JpYWxBY3RpdmU6IHRydWUsXG4gICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgIHNjb3JlOiAyNSxcbiAgICBiZXN0U2NvcmUsXG4gICAgZ2FtZU92ZXJSZWFzb246ICcnLFxuICAgIG11dGVkLFxuICB9O1xufVxuXG5jbGFzcyBOaW5lTWFzdGVkR2FtZSB7XG4gIHByaXZhdGUgYnVzID0gbmV3IEV2ZW50RW1pdHRlcjxDaGFydFNjZW5lRXZlbnRzPigpO1xuICBwcml2YXRlIHN0YXRlOiBHYW1lU3RhdGU7XG4gIHByaXZhdGUgaHVkOiBIdWRDb250cm9sbGVyO1xuICBwcml2YXRlIHBoYXNlckdhbWU6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIGNoYXJ0U2NlbmU6IENoYXJ0U2NlbmUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwZW5kaW5nTW9uc29vbkRlc3Q6IFBvcnRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuc3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoMCwgc291bmQuaXNNdXRlZCgpKTtcblxuICAgIHRoaXMuaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblRyYWRlQXRQb3J0OiAocG9ydElkKSA9PiB0aGlzLmhhbmRsZVRyYWRlKHBvcnRJZCksXG4gICAgICBvblJlcGFpckh1bGw6ICgpID0+IHRoaXMuaGFuZGxlUmVwYWlySHVsbCgpLFxuICAgICAgb25SZXN0b2NrQ2FyZ286ICgpID0+IHRoaXMuaGFuZGxlUmVzdG9ja0NhcmdvKCksXG4gICAgICBvbkFwcGx5QnVkZ2V0OiAoZmxlZXRTaWx2ZXIsIGZyb250aWVyU2lsdmVyLCB1cGdyYWRlKSA9PlxuICAgICAgICB0aGlzLmhhbmRsZUFwcGx5QnVkZ2V0KGZsZWV0U2lsdmVyLCBmcm9udGllclNpbHZlciwgdXBncmFkZSksXG4gICAgICBvbkxldnlUYXg6ICgpID0+IHRoaXMuaGFuZGxlTGV2eVRheCgpLFxuICAgICAgb25SZXNvbHZlUmViZWxsaW9uOiAocG9ydElkLCBtZXRob2QpID0+IHRoaXMuaGFuZGxlUmVzb2x2ZVJlYmVsbGlvbihwb3J0SWQsIG1ldGhvZCksXG4gICAgICBvbk1vbnNvb25SZXN1bHQ6IChzdWNjZXNzKSA9PiB0aGlzLmhhbmRsZU1vbnNvb25SZXN1bHQoc3VjY2VzcyksXG4gICAgICBvblR1dG9yaWFsU3RlcDogKHN0ZXApID0+IHRoaXMuaGFuZGxlVHV0b3JpYWxTdGVwKHN0ZXApLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLmhhbmRsZVRvZ2dsZU11dGUoKSxcbiAgICAgIG9uUmVzdGFydDogKCkgPT4gdGhpcy5yZXN0YXJ0R2FtZSgpLFxuICAgICAgb25PcGVuQ3VycmVudFBvcnQ6ICgpID0+IHRoaXMub3BlbkN1cnJlbnRQb3J0TW9kYWwoKSxcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCdzY2VuZS1yZWFkeScsICgpID0+IHtcbiAgICAgIHRoaXMuY2hhcnRTY2VuZSA9IHRoaXMucGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnQ2hhcnRTY2VuZScpIGFzIENoYXJ0U2NlbmU7XG4gICAgICB0aGlzLmNoYXJ0U2NlbmUuc25hcFNoaXBUb1BvcnQodGhpcy5zdGF0ZS5jdXJyZW50UG9ydCk7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCdwb3J0LWNsaWNrZWQnLCAocG9ydElkKSA9PiB0aGlzLmhhbmRsZVBvcnRDbGljayhwb3J0SWQpKTtcbiAgICB0aGlzLmJ1cy5vbignc2FpbC1hcnJpdmVkJywgKHBvcnRJZCkgPT4gdGhpcy5oYW5kbGVTYWlsQXJyaXZlZChwb3J0SWQpKTtcblxuICAgIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyNGN0Y0RUInLFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFtDaGFydFNjZW5lXSxcbiAgICB9O1xuXG4gICAgdGhpcy5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4gICAgdGhpcy5waGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdDaGFydFNjZW5lJywge1xuICAgICAgYnVzOiB0aGlzLmJ1cyxcbiAgICAgIGdldFN0YXRlOiAoKSA9PiB0aGlzLnN0YXRlLFxuICAgIH0pO1xuXG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmh5ZHJhdGVTdG9yYWdlKCk7XG4gICAgc291bmQuaW5pdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU3RvcmFnZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBiZXN0ID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oSElHSF9TQ09SRV9LRVksIDApO1xuICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoYmVzdCkgJiYgYmVzdCA+IHRoaXMuc3RhdGUuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLnN0YXRlLmJlc3RTY29yZSA9IGJlc3Q7XG4gICAgfVxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW0hJR0hfU0NPUkVfS0VZXTogdGhpcy5zdGF0ZS5iZXN0U2NvcmUgfSksIHsgaW50ZXJ2YWxNczogMTUwMDAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVTY29yZSgpOiBudW1iZXIge1xuICAgIHJldHVybiAoXG4gICAgICB0aGlzLnN0YXRlLnByZXN0aWdlICtcbiAgICAgIHRoaXMuc3RhdGUuY29sbGVjdGVkVHJpYnV0ZXMubGVuZ3RoICogMzAgK1xuICAgICAgTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS52b3lhZ2UgLSAxKSAqIDIwICtcbiAgICAgIE1hdGgucm91bmQoKHRoaXMuc3RhdGUuaGFwcGluZXNzICsgdGhpcy5zdGF0ZS5mcm9udGllcikgKiAwLjQpXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0FsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNjb3JlID0gdGhpcy5jb21wdXRlU2NvcmUoKTtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY29yZSA+IHRoaXMuc3RhdGUuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLnN0YXRlLmJlc3RTY29yZSA9IHRoaXMuc3RhdGUuc2NvcmU7XG4gICAgfVxuICAgIHRoaXMuaHVkLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5jaGFydFNjZW5lPy5yZWZyZXNoTWFwVmlzdWFscygpO1xuICAgIHRoaXMudXBkYXRlV2luZG93SGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbWF5YmVTaG93Q29uY2VwdChrZXk6IENvbmNlcHRLZXksIGFmdGVyPzogKCkgPT4gdm9pZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhrZXkpKSB7XG4gICAgICBhZnRlcj8uKCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuc2VlbkNvbmNlcHRzLnB1c2goa2V5KTtcbiAgICB0aGlzLmh1ZC5zaG93Q29uY2VwdE1vZGFsKGtleSwgYWZ0ZXIpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgdGhpcy5odWQuc2hvd1RvYXN0KCdWb3lhZ2UgSSBiZWdpbnMhIEZvbGxvdyB0aGUgYnJpZWZpbmcgb3IgY2xpY2sgQ2hhbXBhIHRvIHNhaWwuJyk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgYmVzdCA9IHRoaXMuc3RhdGUuYmVzdFNjb3JlO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5zdGF0ZS5tdXRlZDtcbiAgICB0aGlzLnN0YXRlID0gY3JlYXRlSW5pdGlhbFN0YXRlKGJlc3QsIG11dGVkKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wZW5kaW5nTW9uc29vbkRlc3QgPSBudWxsO1xuICAgIHRoaXMuY2hhcnRTY2VuZT8uc25hcFNoaXBUb1BvcnQoJ2xpdWppYWdhbmcnKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ05ldyBNaW5nIFRyZWFzdXJlIEZsZWV0IGV4cGVkaXRpb24gbGF1bmNoZWQhJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVR1dG9yaWFsU3RlcChzdGVwOiBudW1iZXIgfCAnZG9uZScpOiB2b2lkIHtcbiAgICBpZiAoc3RlcCA9PT0gJ2RvbmUnKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ0NsaWNrIG9yIHRhcCBDaGFtcGEgKHNvdXRoZWFzdCBvZiBMaXVqaWFnYW5nKSB0byBzZXQgc2FpbCEnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSBzdGVwO1xuICAgIH1cbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLm11dGVkID0gc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQ3VycmVudFBvcnRNb2RhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLnNhaWxpbmcpIHJldHVybjtcbiAgICB0aGlzLmh1ZC5zaG93UG9ydE1vZGFsKHRoaXMuc3RhdGUsIHRoaXMuc3RhdGUuY3VycmVudFBvcnQpO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZVBvcnRDbGljayhwb3J0SWQ6IFBvcnRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUuc2FpbGluZyB8fCB0aGlzLmh1ZC5pc01vZGFsT3BlbigpKSByZXR1cm47XG5cbiAgICAvLyBBdXRvLWRpc21pc3MgdHV0b3JpYWwgaWYgcGxheWVyIGFjdGl2ZWx5IGNsaWNrcyBhIHBvcnQgdG8gc2FpbFxuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKHBvcnRJZCA9PT0gdGhpcy5zdGF0ZS5jdXJyZW50UG9ydCkge1xuICAgICAgc291bmQucGxheVNmeCgnY29tcGFzc19jbGljaycpO1xuICAgICAgdGhpcy5vcGVuQ3VycmVudFBvcnRNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG5laWdoYm9ycyA9IGdldE5laWdoYm9ycyh0aGlzLnN0YXRlLmN1cnJlbnRQb3J0LCB0aGlzLnN0YXRlLnZveWFnZSk7XG4gICAgaWYgKCFuZWlnaGJvcnMuaW5jbHVkZXMocG9ydElkKSkge1xuICAgICAgc291bmQucGxheVNmeCgnY29tcGFzc19jbGljaycsIDAuNCk7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYENoYXJ0IGEgc3RlcC1ieS1zdGVwIHJvdXRlISBDbGljayBhIHBvcnQgY29ubmVjdGVkIGJ5IGEgZGFyayBibHVlIGxhbmUuYCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgbW9uc29vbiBzdG9ybSBvbiB0aGlzIHNlYSBsYW5lXG4gICAgY29uc3QgbGsgPSBsYW5lS2V5KHRoaXMuc3RhdGUuY3VycmVudFBvcnQsIHBvcnRJZCk7XG4gICAgaWYgKHRoaXMuc3RhdGUuYWN0aXZlTW9uc29vbnMuaW5jbHVkZXMobGspKSB7XG4gICAgICB0aGlzLnBlbmRpbmdNb25zb29uRGVzdCA9IHBvcnRJZDtcbiAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdCgnbW9uc29vbicsICgpID0+IHtcbiAgICAgICAgdGhpcy5odWQuc2hvd01vbnNvb25NaW5pZ2FtZShwb3J0SWQpO1xuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5iZWdpblNhaWxpbmdUbyhwb3J0SWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBiZWdpblNhaWxpbmdUbyhwb3J0SWQ6IFBvcnRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGZyb20gPSB0aGlzLnN0YXRlLmN1cnJlbnRQb3J0O1xuICAgIHRoaXMuc3RhdGUuc2FpbGluZyA9IHRydWU7XG4gICAgc291bmQucGxheVNmeCgnc2FpbF93aG9vc2gnKTtcbiAgICB0aGlzLmNoYXJ0U2NlbmU/LnN0YXJ0U2FpbGluZyhmcm9tLCBwb3J0SWQpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVNb25zb29uUmVzdWx0KHN1Y2Nlc3M6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5wZW5kaW5nTW9uc29vbkRlc3Q7XG4gICAgdGhpcy5wZW5kaW5nTW9uc29vbkRlc3QgPSBudWxsO1xuICAgIGlmICghZGVzdCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbGsgPSBsYW5lS2V5KHRoaXMuc3RhdGUuY3VycmVudFBvcnQsIGRlc3QpO1xuICAgIHRoaXMuc3RhdGUuYWN0aXZlTW9uc29vbnMgPSB0aGlzLnN0YXRlLmFjdGl2ZU1vbnNvb25zLmZpbHRlcigoaykgPT4gayAhPT0gbGspO1xuXG4gICAgaWYgKHN1Y2Nlc3MpIHtcbiAgICAgIHRoaXMuc3RhdGUucHJlc3RpZ2UgKz0gODtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnU3Rhci1jaGFydCBhbGlnbmVkISBTdGVlcmVkIGNsZWFubHkgdGhyb3VnaCB0aGUgbW9uc29vbiAoKzggUHJlc3RpZ2UpLicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRlLmh1bGwgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmh1bGwgLSAyMCk7XG4gICAgICB0aGlzLnN0YXRlLmNhcmdvID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5jYXJnbyAtIDEpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdNb25zb29uIGJhdHRlcmVkIHRoZSBmbGVldCEgKC0yMCUgSHVsbCwgLTEgQ2FyZ28pJyk7XG4gICAgICBpZiAodGhpcy5jaGVja0RlZmVhdCgpKSByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5iZWdpblNhaWxpbmdUbyhkZXN0KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2FpbEFycml2ZWQocG9ydElkOiBQb3J0SWQpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNhaWxpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmN1cnJlbnRQb3J0ID0gcG9ydElkO1xuICAgIGlmICghdGhpcy5zdGF0ZS52aXNpdGVkVGhpc1ZveWFnZS5pbmNsdWRlcyhwb3J0SWQpKSB7XG4gICAgICB0aGlzLnN0YXRlLnZpc2l0ZWRUaGlzVm95YWdlLnB1c2gocG9ydElkKTtcbiAgICB9XG5cbiAgICAvLyBTbWFsbCBzYWlsaW5nIGh1bGwgd2VhclxuICAgIHRoaXMuc3RhdGUuaHVsbCA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuaHVsbCAtIDQpO1xuICAgIGlmICh0aGlzLmNoZWNrRGVmZWF0KCkpIHJldHVybjtcblxuICAgIHRoaXMuc3luY0FsbCgpO1xuXG4gICAgLy8gQ2hlY2sgaWYgcmV0dXJuaW5nIHRvIExpdWppYWdhbmcgd2l0aCB2b3lhZ2UgdGFyZ2V0KHMpIGNvbXBsZXRlZFxuICAgIGNvbnN0IHZEZWYgPSBWT1lBR0VTW3RoaXMuc3RhdGUudm95YWdlIC0gMV07XG4gICAgY29uc3QgYWxsVGFyZ2V0c1Zpc2l0ZWQgPSB2RGVmLnRhcmdldFBvcnRzLmV2ZXJ5KCh0cCkgPT4gdGhpcy5zdGF0ZS52aXNpdGVkVGhpc1ZveWFnZS5pbmNsdWRlcyh0cCkpO1xuXG4gICAgaWYgKHBvcnRJZCA9PT0gJ2xpdWppYWdhbmcnICYmIGFsbFRhcmdldHNWaXNpdGVkKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudFZveWFnZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHBvcnQgaGFzIGFuIGFjdGl2ZSByZWJlbGxpb25cbiAgICBpZiAodGhpcy5zdGF0ZS5hY3RpdmVSZWJlbGxpb25zLmluY2x1ZGVzKHBvcnRJZCkpIHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3JlYmVsbGlvbl9ob3JuJyk7XG4gICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ3JlYmVsbGlvbicsICgpID0+IHtcbiAgICAgICAgdGhpcy5odWQuc2hvd1JlYmVsbGlvbk1vZGFsKHRoaXMuc3RhdGUsIHBvcnRJZCk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBPdGhlcndpc2Ugb3BlbiBwb3J0IGRpcGxvbWFjeSBtb2RhbCAoaW50cm9kdWNpbmcgdHJpYnV0ZSBjb25jZXB0IG9uIGZpcnN0IGZvcmVpZ24gcG9ydClcbiAgICBpZiAocG9ydElkICE9PSAnbGl1amlhZ2FuZycpIHtcbiAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdCgndHJpYnV0ZScsICgpID0+IHtcbiAgICAgICAgdGhpcy5odWQuc2hvd1BvcnRNb2RhbCh0aGlzLnN0YXRlLCBwb3J0SWQpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkLnNob3dQb3J0TW9kYWwodGhpcy5zdGF0ZSwgcG9ydElkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRyYWRlKHBvcnRJZDogUG9ydElkKTogdm9pZCB7XG4gICAgY29uc3QgcG9ydCA9IFBPUlRTW3BvcnRJZF07XG4gICAgaWYgKHRoaXMuc3RhdGUudHJhZGVkVGhpc1ZveWFnZS5pbmNsdWRlcyhwb3J0SWQpIHx8IHRoaXMuc3RhdGUuY2FyZ28gPCBwb3J0LmNhcmdvQ29zdCkgcmV0dXJuO1xuXG4gICAgc291bmQucGxheVNmeCgnc2lsdmVyX2NsaW5rJyk7XG4gICAgdGhpcy5zdGF0ZS5jYXJnbyAtPSBwb3J0LmNhcmdvQ29zdDtcbiAgICB0aGlzLnN0YXRlLnByZXN0aWdlICs9IHBvcnQucHJlc3RpZ2VSZXdhcmQgKyB0aGlzLnN0YXRlLmRpcGxvbWFjeUJvbnVzO1xuICAgIHRoaXMuc3RhdGUuc2lsdmVyICs9IHBvcnQuc2lsdmVyUmV3YXJkO1xuICAgIHRoaXMuc3RhdGUudHJhZGVkVGhpc1ZveWFnZS5wdXNoKHBvcnRJZCk7XG5cbiAgICBsZXQgbXNnID0gYEV4Y2hhbmdlZCBnaWZ0cyBhdCAke3BvcnQubmFtZX06ICske3BvcnQucHJlc3RpZ2VSZXdhcmQgKyB0aGlzLnN0YXRlLmRpcGxvbWFjeUJvbnVzfSBQcmVzdGlnZSwgKyR7cG9ydC5zaWx2ZXJSZXdhcmR9IFNpbHZlciFgO1xuXG4gICAgaWYgKHBvcnQudHJpYnV0ZUlkICYmICF0aGlzLnN0YXRlLmNvbGxlY3RlZFRyaWJ1dGVzLmluY2x1ZGVzKHBvcnQudHJpYnV0ZUlkKSkge1xuICAgICAgY29uc3QgdHJpYiA9IFRSSUJVVEVTW3BvcnQudHJpYnV0ZUlkXTtcbiAgICAgIHRoaXMuc3RhdGUuY29sbGVjdGVkVHJpYnV0ZXMucHVzaChwb3J0LnRyaWJ1dGVJZCk7XG4gICAgICB0aGlzLnN0YXRlLnByZXN0aWdlICs9IHRyaWIucHJlc3RpZ2VCb251cztcbiAgICAgIHRoaXMuc3RhdGUuaGFwcGluZXNzID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRlLmhhcHBpbmVzcyArIHRyaWIuaGFwcGluZXNzQm9udXMpO1xuICAgICAgc291bmQucGxheVNmeCgnc2VhbF9zdGFtcCcpO1xuICAgICAgbXNnID0gYEFjcXVpcmVkICR7dHJpYi5uYW1lfSEgKCske3RyaWIucHJlc3RpZ2VCb251c30gUHJlc3RpZ2UsICske3RyaWIuaGFwcGluZXNzQm9udXN9JSBIYXBwaW5lc3MpYDtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB0aGlzLmh1ZC5zaG93UG9ydE1vZGFsKHRoaXMuc3RhdGUsIHBvcnRJZCk7XG4gICAgdGhpcy5odWQuc2hvd1RvYXN0KG1zZywgMzIwMCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlcGFpckh1bGwoKTogdm9pZCB7XG4gICAgY29uc3QgY29zdCA9IE1hdGgubWF4KDEwLCBNYXRoLmNlaWwoKDEwMCAtIHRoaXMuc3RhdGUuaHVsbCkgKiAwLjQ1KSk7XG4gICAgaWYgKHRoaXMuc3RhdGUuaHVsbCA+PSAxMDAgfHwgdGhpcy5zdGF0ZS5zaWx2ZXIgPCBjb3N0KSByZXR1cm47XG4gICAgc291bmQucGxheVNmeCgnc2lsdmVyX2NsaW5rJyk7XG4gICAgdGhpcy5zdGF0ZS5zaWx2ZXIgLT0gY29zdDtcbiAgICB0aGlzLnN0YXRlLmh1bGwgPSAxMDA7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgdGhpcy5odWQuc2hvd1BvcnRNb2RhbCh0aGlzLnN0YXRlLCB0aGlzLnN0YXRlLmN1cnJlbnRQb3J0KTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ1RyZWFzdXJlIGZsZWV0IGh1bGwgcmVwYWlyZWQgdG8gMTAwJSEnKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzdG9ja0NhcmdvKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvc3QgPSBNYXRoLm1heCgxMCwgKHRoaXMuc3RhdGUubWF4Q2FyZ28gLSB0aGlzLnN0YXRlLmNhcmdvKSAqIDEwKTtcbiAgICBpZiAodGhpcy5zdGF0ZS5jYXJnbyA+PSB0aGlzLnN0YXRlLm1heENhcmdvIHx8IHRoaXMuc3RhdGUuc2lsdmVyIDwgY29zdCkgcmV0dXJuO1xuICAgIHNvdW5kLnBsYXlTZngoJ3NpbHZlcl9jbGluaycpO1xuICAgIHRoaXMuc3RhdGUuc2lsdmVyIC09IGNvc3Q7XG4gICAgdGhpcy5zdGF0ZS5jYXJnbyA9IHRoaXMuc3RhdGUubWF4Q2FyZ287XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgdGhpcy5odWQuc2hvd1BvcnRNb2RhbCh0aGlzLnN0YXRlLCB0aGlzLnN0YXRlLmN1cnJlbnRQb3J0KTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ0NhcmdvIGhvbGQgcmVmaWxsZWQgd2l0aCBNaW5nIHBvcmNlbGFpbiAmIHNpbGshJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc29sdmVSZWJlbGxpb24ocG9ydElkOiBQb3J0SWQsIG1ldGhvZDogJ21lZGlhdGUnIHwgJ3dhaXQnIHwgJ3Jlcm91dGUnKTogdm9pZCB7XG4gICAgaWYgKG1ldGhvZCA9PT0gJ3Jlcm91dGUnKSB7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYFJlcm91dGluZyBhd2F5IGZyb20gJHtQT1JUU1twb3J0SWRdLm5hbWV9LiBTZWxlY3QgYW5vdGhlciBjb25uZWN0ZWQgcG9ydC5gKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAobWV0aG9kID09PSAnbWVkaWF0ZScpIHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmNhcmdvIDwgMSB8fCB0aGlzLnN0YXRlLnNpbHZlciA8IDEwKSByZXR1cm47XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdzZWFsX3N0YW1wJyk7XG4gICAgICB0aGlzLnN0YXRlLmNhcmdvIC09IDE7XG4gICAgICB0aGlzLnN0YXRlLnNpbHZlciAtPSAxMDtcbiAgICAgIHRoaXMuc3RhdGUucHJlc3RpZ2UgKz0gMTI7XG4gICAgICB0aGlzLnN0YXRlLmFjdGl2ZVJlYmVsbGlvbnMgPSB0aGlzLnN0YXRlLmFjdGl2ZVJlYmVsbGlvbnMuZmlsdGVyKChwKSA9PiBwICE9PSBwb3J0SWQpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KGBQZWFjZSBtZWRpYXRlZCBhdCAke1BPUlRTW3BvcnRJZF0ubmFtZX0hICgrMTIgUHJlc3RpZ2UpYCk7XG4gICAgfSBlbHNlIGlmIChtZXRob2QgPT09ICd3YWl0Jykge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2lsdmVyIDwgMTUpIHJldHVybjtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3NhaWxfd2hvb3NoJyk7XG4gICAgICB0aGlzLnN0YXRlLnNpbHZlciAtPSAxNTtcbiAgICAgIHRoaXMuc3RhdGUuZnJvbnRpZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmZyb250aWVyIC0gNSk7XG4gICAgICB0aGlzLnN0YXRlLmFjdGl2ZVJlYmVsbGlvbnMgPSB0aGlzLnN0YXRlLmFjdGl2ZVJlYmVsbGlvbnMuZmlsdGVyKChwKSA9PiBwICE9PSBwb3J0SWQpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KGBVbnJlc3Qgc3Vic2lkZWQgYXQgJHtQT1JUU1twb3J0SWRdLm5hbWV9LiBIYXJib3IgcmVvcGVuZWQuYCk7XG4gICAgICBpZiAodGhpcy5jaGVja0RlZmVhdCgpKSByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgdGhpcy5odWQuc2hvd1BvcnRNb2RhbCh0aGlzLnN0YXRlLCBwb3J0SWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMZXZ5VGF4KCk6IHZvaWQge1xuICAgIGNvbnN0IHRyaWdnZXJUYXggPSAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdzaWx2ZXJfY2xpbmsnKTtcbiAgICAgIHRoaXMuc3RhdGUuc2lsdmVyICs9IDc1O1xuICAgICAgdGhpcy5zdGF0ZS5oYXBwaW5lc3MgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmhhcHBpbmVzcyAtIDE4KTtcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgICAgaWYgKCF0aGlzLmNoZWNrRGVmZWF0KCkpIHtcbiAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdFbWVyZ2VuY3kgVGF4IGxldmllZDogKzc1IFNpbHZlciwgLTE4JSBQdWJsaWMgSGFwcGluZXNzLicpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBpZiAoIXRoaXMuc3RhdGUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCd0YXhhdGlvbicpKSB7XG4gICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ3RheGF0aW9uJywgdHJpZ2dlclRheCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRyaWdnZXJUYXgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlQ3VycmVudFZveWFnZSgpOiB2b2lkIHtcbiAgICAvLyBDaGVjayBpZiBWb3lhZ2UgNyBpcyBmaW5pc2hlZCFcbiAgICBpZiAodGhpcy5zdGF0ZS52b3lhZ2UgPj0gNykge1xuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlID0gdGhpcy5jb21wdXRlU2NvcmUoKSArIDUwO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NvcmUgPiB0aGlzLnN0YXRlLmJlc3RTY29yZSkge1xuICAgICAgICB0aGlzLnN0YXRlLmJlc3RTY29yZSA9IHRoaXMuc3RhdGUuc2NvcmU7XG4gICAgICAgIHNhdmVTdGF0ZShISUdIX1NDT1JFX0tFWSwgdGhpcy5zdGF0ZS5iZXN0U2NvcmUpO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB0aGlzLmh1ZC5zaG93VmljdG9yeU1vZGFsKHRoaXMuc3RhdGUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG5leHRWb3lhZ2VOdW0gPSB0aGlzLnN0YXRlLnZveWFnZSArIDE7XG4gICAgY29uc3QgbmV4dERlZiA9IFZPWUFHRVNbbmV4dFZveWFnZU51bSAtIDFdO1xuICAgIHRoaXMuc3RhdGUuc2lsdmVyICs9IG5leHREZWYuc2lsdmVyR3JhbnQ7XG4gICAgdGhpcy5zdGF0ZS5oYXBwaW5lc3MgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhdGUuaGFwcGluZXNzICsgNCk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG5cbiAgICBjb25zdCBvcGVuQnVkZ2V0ID0gKCkgPT4ge1xuICAgICAgdGhpcy5odWQuc2hvd0J1ZGdldE1vZGFsKHRoaXMuc3RhdGUsIG5leHRWb3lhZ2VOdW0pO1xuICAgIH07XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5mcm9udGllciA8PSA0MCAmJiAhdGhpcy5zdGF0ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ2Zyb250aWVyX2NyaXNpcycpKSB7XG4gICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ2Zyb250aWVyX2NyaXNpcycsIG9wZW5CdWRnZXQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ2J1ZGdldCcsIG9wZW5CdWRnZXQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQXBwbHlCdWRnZXQoXG4gICAgZmxlZXRTaWx2ZXI6IG51bWJlcixcbiAgICBmcm9udGllclNpbHZlcjogbnVtYmVyLFxuICAgIHVwZ3JhZGU6ICdjYXJnbycgfCAnZGlwbG9tYWN5JyB8ICdodWxsJ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0Vm95YWdlTnVtID0gdGhpcy5zdGF0ZS52b3lhZ2UgKyAxO1xuICAgIGNvbnN0IG5leHREZWYgPSBWT1lBR0VTW25leHRWb3lhZ2VOdW0gLSAxXTtcblxuICAgIHRoaXMuc3RhdGUuc2lsdmVyID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5zaWx2ZXIgLSBmbGVldFNpbHZlciAtIGZyb250aWVyU2lsdmVyKTtcbiAgICBjb25zdCBmcm9udGllckdhaW4gPSBNYXRoLnJvdW5kKGZyb250aWVyU2lsdmVyICogMC40NSk7XG4gICAgdGhpcy5zdGF0ZS5mcm9udGllciA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5mcm9udGllciAtIG5leHREZWYuZnJvbnRpZXJEcmFpbiArIGZyb250aWVyR2FpbikpO1xuXG4gICAgaWYgKGZsZWV0U2lsdmVyID49IDM1KSB7XG4gICAgICBpZiAodXBncmFkZSA9PT0gJ2NhcmdvJykge1xuICAgICAgICB0aGlzLnN0YXRlLm1heENhcmdvICs9IDE7XG4gICAgICB9IGVsc2UgaWYgKHVwZ3JhZGUgPT09ICdkaXBsb21hY3knKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuZGlwbG9tYWN5Qm9udXMgKz0gNTtcbiAgICAgIH0gZWxzZSBpZiAodXBncmFkZSA9PT0gJ2h1bGwnKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuaHVsbCA9IDEwMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIHRvIG5leHQgdm95YWdlXG4gICAgdGhpcy5zdGF0ZS52b3lhZ2UgPSBuZXh0Vm95YWdlTnVtO1xuICAgIHRoaXMuc3RhdGUuY2FyZ28gPSB0aGlzLnN0YXRlLm1heENhcmdvO1xuICAgIHRoaXMuc3RhdGUuaHVsbCA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0ZS5odWxsICsgMjApO1xuICAgIHRoaXMuc3RhdGUudmlzaXRlZFRoaXNWb3lhZ2UgPSBbJ2xpdWppYWdhbmcnXTtcbiAgICB0aGlzLnN0YXRlLnRyYWRlZFRoaXNWb3lhZ2UgPSBbXTtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZU1vbnNvb25zID0gbmV4dERlZi5tb25zb29uTGFuZXMubWFwKChbYSwgYl0pID0+IGxhbmVLZXkoYSwgYikpO1xuICAgIHRoaXMuc3RhdGUuYWN0aXZlUmViZWxsaW9ucyA9IG5leHREZWYucmViZWxsaW9uUG9ydCA/IFtuZXh0RGVmLnJlYmVsbGlvblBvcnRdIDogW107XG5cbiAgICBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIHRoaXMuc3RhdGUuYmVzdFNjb3JlKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcblxuICAgIGlmICghdGhpcy5jaGVja0RlZmVhdCgpKSB7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYCR7bmV4dERlZi50aXRsZX0gbGF1bmNoZWQhIENhcmdvIGhvbGQgcmVmaWxsZWQuYCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0RlZmVhdCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGxldCByZWFzb24gPSAnJztcbiAgICBpZiAodGhpcy5zdGF0ZS5oYXBwaW5lc3MgPD0gMCkge1xuICAgICAgcmVhc29uID1cbiAgICAgICAgJ1B1YmxpYyBIYXBwaW5lc3MgY29sbGFwc2VkIHRvIDAlLiBIZWF2eSB0YXhhdGlvbiBhbmQgZG9tZXN0aWMgc3RyYWluIGZvcmNlZCB0aGUgTWluZyBDb3VydCB0byByZWNhbGwgdGhlIFRyZWFzdXJlIEZsZWV0Lic7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLmZyb250aWVyIDw9IDApIHtcbiAgICAgIHJlYXNvbiA9XG4gICAgICAgICdOb3J0aGVybi1Gcm9udGllciBEZWZlbnNlIGNvbGxhcHNlZCB0byAwJS4gVXJnZW50IHN0ZXBwZSBib3JkZXIgY3Jpc2VzIGZvcmNlZCB0aGUgZW1waXJlIHRvIGRpdmVydCBhbGwgc2lsdmVyIGF3YXkgZnJvbSB0aGUgc2VhLic7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLmh1bGwgPD0gMCkge1xuICAgICAgcmVhc29uID1cbiAgICAgICAgJ1RoZSBuaW5lLW1hc3RlZCBmbGFnc2hpcCBzdWZmZXJlZCBjcml0aWNhbCBodWxsIGRhbWFnZSBhdCBzZWEgYW5kIGNvdWxkIG5vdCBjb250aW51ZSB0aGUgZXhwZWRpdGlvbi4nO1xuICAgIH1cblxuICAgIGlmIChyZWFzb24pIHtcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc3RhdGUuZ2FtZU92ZXJSZWFzb24gPSByZWFzb247XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgIHRoaXMuaHVkLnNob3dHYW1lT3Zlck1vZGFsKHRoaXMuc3RhdGUpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnN0YXRlLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc3RhdGUuc2NvcmUsXG4gICAgICAgIGxpdmVzOiB0aGlzLnN0YXRlLmh1bGwsXG4gICAgICAgIHZveWFnZTogdGhpcy5zdGF0ZS52b3lhZ2UsXG4gICAgICAgIHNpbHZlcjogdGhpcy5zdGF0ZS5zaWx2ZXIsXG4gICAgICAgIHByZXN0aWdlOiB0aGlzLnN0YXRlLnByZXN0aWdlLFxuICAgICAgICBoYXBwaW5lc3M6IHRoaXMuc3RhdGUuaGFwcGluZXNzLFxuICAgICAgICBmcm9udGllcjogdGhpcy5zdGF0ZS5mcm9udGllcixcbiAgICAgICAgaHVsbDogdGhpcy5zdGF0ZS5odWxsLFxuICAgICAgICBjYXJnbzogdGhpcy5zdGF0ZS5jYXJnbyxcbiAgICAgICAgY3VycmVudFBvcnQ6IHRoaXMuc3RhdGUuY3VycmVudFBvcnQsXG4gICAgICAgIHNhaWxpbmc6IHRoaXMuc3RhdGUuc2FpbGluZyxcbiAgICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIHBvcnQ6IHRoaXMuc3RhdGUuY3VycmVudFBvcnQgfSxcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuY2hhcnRTY2VuZT8uc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYudXBkYXRlV2luZG93SGFuZGxlU3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnBoYXNlckdhbWUuc2NlbmUucGF1c2UoJ0NoYXJ0U2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNlbGYucGhhc2VyR2FtZS5zY2VuZS5yZXN1bWUoJ0NoYXJ0U2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgc2FpbFRvKHBvcnRJZDogUG9ydElkKTogdm9pZCB7XG4gICAgICAgIHNlbGYuaGFuZGxlUG9ydENsaWNrKHBvcnRJZCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdpbmRvd0hhbmRsZVN0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBwb3MgPSB0aGlzLmNoYXJ0U2NlbmU/LmdldFNoaXBQb3NpdGlvbigpID8/IHsgeDogMCwgeTogMCB9O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc3RhdGUuc2NyZWVuID09PSAndmljdG9yeScgPyAnZ2FtZW92ZXInIDogdGhpcy5zdGF0ZS5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYWN0dWFsU2NyZWVuID0gdGhpcy5zdGF0ZS5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnN0YXRlLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxpdmVzID0gdGhpcy5zdGF0ZS5odWxsO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnZveWFnZSA9IHRoaXMuc3RhdGUudm95YWdlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNpbHZlciA9IHRoaXMuc3RhdGUuc2lsdmVyO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnByZXN0aWdlID0gdGhpcy5zdGF0ZS5wcmVzdGlnZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5oYXBwaW5lc3MgPSB0aGlzLnN0YXRlLmhhcHBpbmVzcztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5mcm9udGllciA9IHRoaXMuc3RhdGUuZnJvbnRpZXI7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuaHVsbCA9IHRoaXMuc3RhdGUuaHVsbDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jYXJnbyA9IHRoaXMuc3RhdGUuY2FyZ287XG4gICAgd2luZG93LmdhbWUuc3RhdGUuY3VycmVudFBvcnQgPSB0aGlzLnN0YXRlLmN1cnJlbnRQb3J0O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNhaWxpbmcgPSB0aGlzLnN0YXRlLnNhaWxpbmc7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0geyB4OiBwb3MueCwgeTogcG9zLnksIHBvcnQ6IHRoaXMuc3RhdGUuY3VycmVudFBvcnQgfTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wYXVzZWQgPSB0aGlzLnBhdXNlZDtcbiAgfVxufVxuXG4vLyBXYWl0IGZvciBjdXN0b20gT0ZMIGZvbnRzIGJlZm9yZSBib290aW5nIFBoYXNlciBzbyBDYW52YXMgdGV4dCByZW5kZXJzIHdpdGggU3BlY3RyYWxcbmRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oKCkgPT4ge1xuICBuZXcgTmluZU1hc3RlZEdhbWUoKTtcbn0pO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBmaW5kTGFuZSwgZ2V0TmVpZ2hib3JzLCBsYW5lS2V5LCBQT1JUX0xJU1QsIFBPUlRTLCBTRUFfTEFORVMgfSBmcm9tICcuLi9kYXRhJztcbmltcG9ydCB7IEdhbWVTdGF0ZSwgUG9ydElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENoYXJ0U2NlbmVFdmVudHMge1xuICAncG9ydC1jbGlja2VkJzogKHBvcnRJZDogUG9ydElkKSA9PiB2b2lkO1xuICAnc2FpbC1hcnJpdmVkJzogKHBvcnRJZDogUG9ydElkKSA9PiB2b2lkO1xuICAnc2NlbmUtcmVhZHknOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBNQVBfVyA9IDIwNDg7XG5jb25zdCBNQVBfSCA9IDEwMjQ7XG5cbmludGVyZmFjZSBQb3J0VmlzdWFsIHtcbiAgaWQ6IFBvcnRJZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBkb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHB1bHNlOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICByZWJlbEJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBsYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5pbnRlcmZhY2UgU2FpbEFuaW0ge1xuICBmcm9tOiBQb3J0SWQ7XG4gIHRvOiBQb3J0SWQ7XG4gIHAwOiBQaGFzZXIuTWF0aC5WZWN0b3IyO1xuICBwMTogUGhhc2VyLk1hdGguVmVjdG9yMjtcbiAgcDI6IFBoYXNlci5NYXRoLlZlY3RvcjI7XG4gIGVsYXBzZWQ6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgcGF1c2VkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgQ2hhcnRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBidXMhOiBFdmVudEVtaXR0ZXI8Q2hhcnRTY2VuZUV2ZW50cz47XG4gIHByaXZhdGUgZ2V0U3RhdGUhOiAoKSA9PiBHYW1lU3RhdGU7XG5cbiAgcHJpdmF0ZSBtYXBTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGFuZXNHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YWtlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29tcGFzc1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzaGlwU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBvcnRWaXN1YWxzOiBNYXA8UG9ydElkLCBQb3J0VmlzdWFsPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBzdG9ybVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG5cbiAgcHJpdmF0ZSB3YWtlczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcmFkaXVzOiBudW1iZXI7IGFscGhhOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgd2FrZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwdWxzZVRpbWUgPSAwO1xuICBwcml2YXRlIHNhaWxBbmltOiBTYWlsQW5pbSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXBhc3NUYXJnZXRBbmdsZSA9IDA7XG5cbiAgcHJpdmF0ZSBpc0RyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ0NhbVN0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NoYXJ0U2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhOiB7IGJ1czogRXZlbnRFbWl0dGVyPENoYXJ0U2NlbmVFdmVudHM+OyBnZXRTdGF0ZTogKCkgPT4gR2FtZVN0YXRlIH0pOiB2b2lkIHtcbiAgICB0aGlzLmJ1cyA9IGRhdGEuYnVzO1xuICAgIHRoaXMuZ2V0U3RhdGUgPSBkYXRhLmdldFN0YXRlO1xuICAgIHRoaXMuc2FpbEFuaW0gPSBudWxsO1xuICAgIHRoaXMud2FrZXMgPSBbXTtcbiAgICB0aGlzLnBvcnRWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5zdG9ybVNwcml0ZXMgPSBbXTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbmRpYW5fb2NlYW5fY2hhcnQnLCAnYXNzZXRzL2JhY2tncm91bmRzL2luZGlhbl9vY2Vhbl9jaGFydC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyZWFzdXJlX2p1bmsnLCAnYXNzZXRzL3Nwcml0ZXMvdHJlYXN1cmVfanVuay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvbXBhc3Nfcm9zZScsICdhc3NldHMvc3ByaXRlcy9jb21wYXNzX3Jvc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb25zb29uX3N0b3JtJywgJ2Fzc2V0cy9zcHJpdGVzL21vbnNvb25fc3Rvcm0ucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gQmFja2dyb3VuZCBtYXBcbiAgICB0aGlzLm1hcFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKE1BUF9XIC8gMiwgTUFQX0ggLyAyLCAnaW5kaWFuX29jZWFuX2NoYXJ0Jyk7XG4gICAgdGhpcy5tYXBTcHJpdGUuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLm1hcFNwcml0ZS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFNlYSBsYW5lcyBncmFwaGljc1xuICAgIHRoaXMubGFuZXNHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5sYW5lc0dyYXBoaWNzLnNldERlcHRoKDIpO1xuXG4gICAgLy8gV2FrZSByaXBwbGVzIGdyYXBoaWNzXG4gICAgdGhpcy53YWtlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMud2FrZUdyYXBoaWNzLnNldERlcHRoKDQpO1xuXG4gICAgLy8gT3JuYXRlIE1pbmcgY29tcGFzcyByb3NlIGluIGxvd2VyLWNlbnRlciBvcGVuIG9jZWFuXG4gICAgdGhpcy5jb21wYXNzU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoTUFQX1cgKiAwLjQzLCBNQVBfSCAqIDAuODEsICdjb21wYXNzX3Jvc2UnKTtcbiAgICB0aGlzLmNvbXBhc3NTcHJpdGUuc2V0U2NhbGUoMC42OCk7XG4gICAgdGhpcy5jb21wYXNzU3ByaXRlLnNldEFscGhhKDAuOTIpO1xuICAgIHRoaXMuY29tcGFzc1Nwcml0ZS5zZXREZXB0aCgzKTtcblxuICAgIC8vIEJ1aWxkIHBvcnQgbWFya2Vyc1xuICAgIGZvciAoY29uc3QgcG9ydCBvZiBQT1JUX0xJU1QpIHtcbiAgICAgIHRoaXMuY3JlYXRlUG9ydFZpc3VhbChwb3J0LmlkKTtcbiAgICB9XG5cbiAgICAvLyBUcmVhc3VyZSBqdW5rIGZsYWdzaGlwXG4gICAgY29uc3QgaG9tZSA9IFBPUlRTLmxpdWppYWdhbmc7XG4gICAgdGhpcy5zaGlwU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoaG9tZS54ICogTUFQX1csIGhvbWUueSAqIE1BUF9IIC0gMTgsICd0cmVhc3VyZV9qdW5rJyk7XG4gICAgdGhpcy5zaGlwU3ByaXRlLnNldFNjYWxlKDAuNDIpO1xuICAgIHRoaXMuc2hpcFNwcml0ZS5zZXRPcmlnaW4oMC41LCAwLjY1KTtcbiAgICB0aGlzLnNoaXBTcHJpdGUuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gUG9pbnRlciBkcmFnIGZvciBwb3J0cmFpdCAvIHpvb21lZCBwYW5uaW5nXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdDYW1TdGFydFggPSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYO1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZykgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBpZiAoTWF0aC5hYnMoZHgpID4gMTApIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICAgICAgY2FtLnNjcm9sbFggPSB0aGlzLmRyYWdDYW1TdGFydFggLSBkeCAvIGNhbS56b29tO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGNhbWVyYSBsYXlvdXRcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgTUFQX1csIE1BUF9IKTtcbiAgICB0aGlzLnVwZGF0ZUNhbWVyYUxheW91dCgpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucmVmcmVzaE1hcFZpc3VhbHMoKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzY2VuZS1yZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQb3J0VmlzdWFsKHBvcnRJZDogUG9ydElkKTogdm9pZCB7XG4gICAgY29uc3QgcG9ydCA9IFBPUlRTW3BvcnRJZF07XG4gICAgY29uc3QgcHggPSBwb3J0LnggKiBNQVBfVztcbiAgICBjb25zdCBweSA9IHBvcnQueSAqIE1BUF9IO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHB4LCBweSk7XG4gICAgY29udGFpbmVyLnNldERlcHRoKDgpO1xuXG4gICAgY29uc3QgcHVsc2UgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjQsIDB4MmI2Y2IwLCAwLjI1KTtcbiAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDE1LCAweGY3ZjRlYiwgMSk7XG4gICAgcmluZy5zZXRTdHJva2VTdHlsZSgzLjUsIDB4MWI0OThhLCAxKTtcbiAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNywgMHgxYjQ5OGEsIDEpO1xuXG4gICAgLy8gTGFiZWwgYmVsb3cvYWJvdmUgZGVwZW5kaW5nIG9uIHBvc2l0aW9uXG4gICAgY29uc3QgbGFiZWxPZmZzZXRZID0gcG9ydC55ID4gMC43MiA/IC0zMCA6IDI2O1xuICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgbGFiZWxPZmZzZXRZLCBwb3J0Lm5hbWUsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMTAyQjUyJyxcbiAgICB9KTtcbiAgICBsYWJlbFRleHQuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHBhZFggPSAxMDtcbiAgICBjb25zdCBwYWRZID0gNDtcbiAgICBjb25zdCBsdyA9IGxhYmVsVGV4dC53aWR0aCArIHBhZFggKiAyO1xuICAgIGNvbnN0IGxoID0gbGFiZWxUZXh0LmhlaWdodCArIHBhZFkgKiAyO1xuICAgIGNvbnN0IGxhYmVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGxhYmVsQmcuZmlsbFN0eWxlKDB4ZjdmNGViLCAwLjkyKTtcbiAgICBsYWJlbEJnLmxpbmVTdHlsZSgyLCAweDFiNDk4YSwgMC44NSk7XG4gICAgbGFiZWxCZy5maWxsUm91bmRlZFJlY3QoLWx3IC8gMiwgbGFiZWxPZmZzZXRZIC0gbGggLyAyLCBsdywgbGgsIDYpO1xuICAgIGxhYmVsQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWx3IC8gMiwgbGFiZWxPZmZzZXRZIC0gbGggLyAyLCBsdywgbGgsIDYpO1xuXG4gICAgLy8gVmVybWlsaW9uIHJlYmVsbGlvbiB3YXJuaW5nIHNlYWxcbiAgICBjb25zdCByZWJlbEJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDE4LCAtMTgpO1xuICAgIGNvbnN0IHJDaXJjbGUgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMTIsIDB4YjgzYjJhLCAxKTtcbiAgICByQ2lyY2xlLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjdmNGViLCAxKTtcbiAgICBjb25zdCByVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJyEnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI0ZGRjlFRScsXG4gICAgfSk7XG4gICAgclRleHQuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICByZWJlbEJhZGdlLmFkZChbckNpcmNsZSwgclRleHRdKTtcbiAgICByZWJlbEJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gR2VuZXJvdXMgaW50ZXJhY3RpdmUgaGl0IGFyZWFcbiAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA2OCwgNjgpO1xuICAgIGhpdFpvbmUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGhpdFpvbmUub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5idXMuZW1pdCgncG9ydC1jbGlja2VkJywgcG9ydElkKTtcbiAgICB9KTtcbiAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGNvbnRhaW5lci5zZXRTY2FsZSgxLjEyKTtcbiAgICB9KTtcbiAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgY29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbcHVsc2UsIHJpbmcsIGRvdCwgbGFiZWxCZywgbGFiZWxUZXh0LCByZWJlbEJhZGdlLCBoaXRab25lXSk7XG5cbiAgICB0aGlzLnBvcnRWaXN1YWxzLnNldChwb3J0SWQsIHtcbiAgICAgIGlkOiBwb3J0SWQsXG4gICAgICBjb250YWluZXIsXG4gICAgICByaW5nLFxuICAgICAgZG90LFxuICAgICAgcHVsc2UsXG4gICAgICByZWJlbEJhZGdlLFxuICAgICAgbGFiZWxCZyxcbiAgICAgIGxhYmVsVGV4dCxcbiAgICAgIGhpdFpvbmUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQ2FtZXJhTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcz8ubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGlmICh2dyA8PSAwIHx8IHZoIDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IGFzcGVjdCA9IHZ3IC8gdmg7XG4gICAgaWYgKGFzcGVjdCA8IDEuMCkge1xuICAgICAgLy8gUG9ydHJhaXQgcGhvbmU6IHpvb20gdG8gZml0IGhlaWdodCBuaWNlbHkgYW5kIGNlbnRlciBvbiBzaGlwIHNvIG1hcCBpcyByZWFkYWJsZSBhbmQgcGFubmFibGVcbiAgICAgIGNvbnN0IHpvb20gPSBNYXRoLm1heCh2aCAvIE1BUF9ILCAodncgLyBNQVBfVykgKiAxLjY1KTtcbiAgICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgICAgaWYgKHRoaXMuc2hpcFNwcml0ZSkge1xuICAgICAgICBjYW0uY2VudGVyT24odGhpcy5zaGlwU3ByaXRlLngsIE1BUF9IIC8gMik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjYW0uY2VudGVyT24oTUFQX1cgKiAwLjcsIE1BUF9IIC8gMik7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERlc2t0b3AgLyBFZGl0b3IgcGFuZSAvIExhbmRzY2FwZSBwaG9uZTogZmlsbCB2aWV3cG9ydCBjbGVhbmx5IHdpdGhvdXQgY2xpcHBpbmcgb3V0ZXIgcG9ydHMgKHg6IDAuMTMuLjAuOTIpXG4gICAgICBjb25zdCBjb3Zlclpvb20gPSBNYXRoLm1heCh2dyAvIE1BUF9XLCB2aCAvIE1BUF9IKTtcbiAgICAgIGNvbnN0IG1heFNhZmVab29tID0gdncgLyAoTUFQX1cgKiAwLjg5KTtcbiAgICAgIGNvbnN0IGZpdFpvb20gPSBNYXRoLm1pbihjb3Zlclpvb20sIG1heFNhZmVab29tKTtcbiAgICAgIGNhbS5zZXRab29tKGZpdFpvb20pO1xuICAgICAgY2FtLmNlbnRlck9uKE1BUF9XIC8gMiwgTUFQX0ggLyAyKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U2hpcFBvc2l0aW9uKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5zaGlwU3ByaXRlPy54ID8/IDApLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnNoaXBTcHJpdGU/LnkgPz8gMCksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzbmFwU2hpcFRvUG9ydChwb3J0SWQ6IFBvcnRJZCk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSBQT1JUU1twb3J0SWRdO1xuICAgIHRoaXMuc2FpbEFuaW0gPSBudWxsO1xuICAgIGlmICh0aGlzLnNoaXBTcHJpdGUpIHtcbiAgICAgIHRoaXMuc2hpcFNwcml0ZS5zZXRQb3NpdGlvbihwLnggKiBNQVBfVywgcC55ICogTUFQX0ggLSAxOCk7XG4gICAgICB0aGlzLnNoaXBTcHJpdGUuc2V0RmxpcFgocG9ydElkICE9PSAnbWFsaW5kaScpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hNYXBWaXN1YWxzKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTYWlsaW5nKGZyb206IFBvcnRJZCwgdG86IFBvcnRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGxhbmUgPSBmaW5kTGFuZShmcm9tLCB0byk7XG4gICAgY29uc3QgcEZyb20gPSBQT1JUU1tmcm9tXTtcbiAgICBjb25zdCBwVG8gPSBQT1JUU1t0b107XG4gICAgY29uc3QgcDAgPSBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihwRnJvbS54ICogTUFQX1csIHBGcm9tLnkgKiBNQVBfSCAtIDE4KTtcbiAgICBjb25zdCBwMiA9IG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHBUby54ICogTUFQX1csIHBUby55ICogTUFQX0ggLSAxOCk7XG4gICAgY29uc3QgbWlkWCA9IGxhbmU/LmN0cmxYID8gbGFuZS5jdHJsWCAqIE1BUF9XIDogKHAwLnggKyBwMi54KSAvIDI7XG4gICAgY29uc3QgbWlkWSA9IGxhbmU/LmN0cmxZID8gbGFuZS5jdHJsWSAqIE1BUF9IIC0gMTggOiAocDAueSArIHAyLnkpIC8gMjtcbiAgICBjb25zdCBwMSA9IG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKG1pZFgsIG1pZFkpO1xuXG4gICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocDAueCwgcDAueSwgcDIueCwgcDIueSk7XG4gICAgY29uc3QgZHVyYXRpb24gPSBQaGFzZXIuTWF0aC5DbGFtcChkaXN0IC8gMzYwLCAwLjg1LCAxLjkpO1xuXG4gICAgdGhpcy5zYWlsQW5pbSA9IHtcbiAgICAgIGZyb20sXG4gICAgICB0byxcbiAgICAgIHAwLFxuICAgICAgcDEsXG4gICAgICBwMixcbiAgICAgIGVsYXBzZWQ6IDAsXG4gICAgICBkdXJhdGlvbixcbiAgICAgIHBhdXNlZDogZmFsc2UsXG4gICAgfTtcblxuICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuQmV0d2VlbihwMC54LCBwMC55LCBwMi54LCBwMi55KTtcbiAgICB0aGlzLmNvbXBhc3NUYXJnZXRBbmdsZSA9IGFuZ2xlICsgTWF0aC5QSSAvIDI7XG4gICAgdGhpcy5yZWZyZXNoTWFwVmlzdWFscygpO1xuICB9XG5cbiAgcHVibGljIHJlZnJlc2hNYXBWaXN1YWxzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sYW5lc0dyYXBoaWNzKSByZXR1cm47XG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLmdldFN0YXRlKCk7XG4gICAgY29uc3QgbmVpZ2hib3JzID0gbmV3IFNldChnZXROZWlnaGJvcnMoc3RhdGUuY3VycmVudFBvcnQsIHN0YXRlLnZveWFnZSkpO1xuICAgIGNvbnN0IGN1cnJlbnRWb3lhZ2VUYXJnZXRzID0gbmV3IFNldDxQb3J0SWQ+KCk7XG4gICAgaWYgKHN0YXRlLnZveWFnZSA+PSAxICYmIHN0YXRlLnZveWFnZSA8PSA3KSB7XG4gICAgICAvLyBXZSBoaWdobGlnaHQgdGFyZ2V0IHBvcnRzIHZpYSByaW5nIGNvbG9yXG4gICAgICBjb25zdCB2aXNpdGVkID0gbmV3IFNldChzdGF0ZS52aXNpdGVkVGhpc1ZveWFnZSk7XG4gICAgICAvLyBEZXRlcm1pbmUgdGFyZ2V0IHBvcnRzIGZyb20gc3RhdGUudm95YWdlXG4gICAgICBjb25zdCB7IFZPWUFHRVMgfSA9IHJlcXVpcmVEYXRhKCk7XG4gICAgICBjb25zdCB2RGVmID0gVk9ZQUdFU1tzdGF0ZS52b3lhZ2UgLSAxXTtcbiAgICAgIGlmICh2RGVmKSB7XG4gICAgICAgIGNvbnN0IGFsbFRhcmdldHNWaXNpdGVkID0gdkRlZi50YXJnZXRQb3J0cy5ldmVyeSgodHA6IFBvcnRJZCkgPT4gdmlzaXRlZC5oYXModHApKTtcbiAgICAgICAgaWYgKGFsbFRhcmdldHNWaXNpdGVkKSB7XG4gICAgICAgICAgY3VycmVudFZveWFnZVRhcmdldHMuYWRkKCdsaXVqaWFnYW5nJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZm9yIChjb25zdCB0cCBvZiB2RGVmLnRhcmdldFBvcnRzKSB7XG4gICAgICAgICAgICBpZiAoIXZpc2l0ZWQuaGFzKHRwKSkgY3VycmVudFZveWFnZVRhcmdldHMuYWRkKHRwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDbGVhciBvbGQgc3Rvcm0gc3ByaXRlc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0b3JtU3ByaXRlcykgcy5kZXN0cm95KCk7XG4gICAgdGhpcy5zdG9ybVNwcml0ZXMgPSBbXTtcblxuICAgIC8vIERyYXcgc2VhIGxhbmVzXG4gICAgdGhpcy5sYW5lc0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBsYW5lIG9mIFNFQV9MQU5FUykge1xuICAgICAgY29uc3QgYSA9IFBPUlRTW2xhbmUuZnJvbV07XG4gICAgICBjb25zdCBiID0gUE9SVFNbbGFuZS50b107XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGEudW5sb2NrVm95YWdlIDw9IHN0YXRlLnZveWFnZSAmJiBiLnVubG9ja1ZveWFnZSA8PSBzdGF0ZS52b3lhZ2U7XG4gICAgICBjb25zdCBpc1JlYWNoYWJsZSA9XG4gICAgICAgIHVubG9ja2VkICYmXG4gICAgICAgICFzdGF0ZS5zYWlsaW5nICYmXG4gICAgICAgICgobGFuZS5mcm9tID09PSBzdGF0ZS5jdXJyZW50UG9ydCAmJiBuZWlnaGJvcnMuaGFzKGxhbmUudG8pKSB8fFxuICAgICAgICAgIChsYW5lLnRvID09PSBzdGF0ZS5jdXJyZW50UG9ydCAmJiBuZWlnaGJvcnMuaGFzKGxhbmUuZnJvbSkpKTtcblxuICAgICAgY29uc3QgcDAgPSBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihhLnggKiBNQVBfVywgYS55ICogTUFQX0gpO1xuICAgICAgY29uc3QgcDIgPSBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihiLnggKiBNQVBfVywgYi55ICogTUFQX0gpO1xuICAgICAgY29uc3QgcDEgPSBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihcbiAgICAgICAgKGxhbmUuY3RybFggPz8gKGEueCArIGIueCkgLyAyKSAqIE1BUF9XLFxuICAgICAgICAobGFuZS5jdHJsWSA/PyAoYS55ICsgYi55KSAvIDIpICogTUFQX0hcbiAgICAgICk7XG4gICAgICBjb25zdCBjdXJ2ZSA9IG5ldyBQaGFzZXIuQ3VydmVzLlF1YWRyYXRpY0JlemllcihwMCwgcDEsIHAyKTtcblxuICAgICAgY29uc3QgbGsgPSBsYW5lS2V5KGxhbmUuZnJvbSwgbGFuZS50byk7XG4gICAgICBjb25zdCBoYXNTdG9ybSA9IHN0YXRlLmFjdGl2ZU1vbnNvb25zLmluY2x1ZGVzKGxrKTtcblxuICAgICAgaWYgKGlzUmVhY2hhYmxlKSB7XG4gICAgICAgIHRoaXMubGFuZXNHcmFwaGljcy5saW5lU3R5bGUoaGFzU3Rvcm0gPyA1IDogNC41LCBoYXNTdG9ybSA/IDB4YjgzYjJhIDogMHgxYjQ5OGEsIDAuOSk7XG4gICAgICB9IGVsc2UgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIHRoaXMubGFuZXNHcmFwaGljcy5saW5lU3R5bGUoMi41LCAweDJiNmNiMCwgMC40Mik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxhbmVzR3JhcGhpY3MubGluZVN0eWxlKDEuOCwgMHg3YjkyYjIsIDAuMjIpO1xuICAgICAgfVxuXG4gICAgICAvLyBEYXNoZWQgY3VydmUgc2VnbWVudHNcbiAgICAgIGNvbnN0IHN0ZXBzID0gMjI7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpICs9IDIpIHtcbiAgICAgICAgY29uc3QgdDAgPSBpIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IHQxID0gTWF0aC5taW4oMSwgKGkgKyAxLjE1KSAvIHN0ZXBzKTtcbiAgICAgICAgY29uc3QgcHQwID0gY3VydmUuZ2V0UG9pbnQodDApO1xuICAgICAgICBjb25zdCBwdDEgPSBjdXJ2ZS5nZXRQb2ludCh0MSk7XG4gICAgICAgIHRoaXMubGFuZXNHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5sYW5lc0dyYXBoaWNzLm1vdmVUbyhwdDAueCwgcHQwLnkpO1xuICAgICAgICB0aGlzLmxhbmVzR3JhcGhpY3MubGluZVRvKHB0MS54LCBwdDEueSk7XG4gICAgICAgIHRoaXMubGFuZXNHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFBsYWNlIG1vbnNvb24gc3Rvcm0gaWNvbiBhdCBtaWRwb2ludCBvZiBzdG9ybXkgbGFuZVxuICAgICAgaWYgKHVubG9ja2VkICYmIGhhc1N0b3JtKSB7XG4gICAgICAgIGNvbnN0IG1pZCA9IGN1cnZlLmdldFBvaW50KDAuNSk7XG4gICAgICAgIGNvbnN0IHN0b3JtID0gdGhpcy5hZGQuaW1hZ2UobWlkLngsIG1pZC55LCAnbW9uc29vbl9zdG9ybScpO1xuICAgICAgICBzdG9ybS5zZXRTY2FsZSgwLjMyKTtcbiAgICAgICAgc3Rvcm0uc2V0RGVwdGgoNik7XG4gICAgICAgIHRoaXMuc3Rvcm1TcHJpdGVzLnB1c2goc3Rvcm0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwb3J0IHZpc3VhbHNcbiAgICBmb3IgKGNvbnN0IFtpZCwgdmlzXSBvZiB0aGlzLnBvcnRWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgY29uc3QgZGVmID0gUE9SVFNbaWRdO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBkZWYudW5sb2NrVm95YWdlIDw9IHN0YXRlLnZveWFnZTtcbiAgICAgIGNvbnN0IGlzQ3VycmVudCA9IGlkID09PSBzdGF0ZS5jdXJyZW50UG9ydDtcbiAgICAgIGNvbnN0IGlzUmVhY2hhYmxlID0gdW5sb2NrZWQgJiYgIXN0YXRlLnNhaWxpbmcgJiYgbmVpZ2hib3JzLmhhcyhpZCk7XG4gICAgICBjb25zdCBpc1RhcmdldCA9IGN1cnJlbnRWb3lhZ2VUYXJnZXRzLmhhcyhpZCk7XG4gICAgICBjb25zdCBpc1JlYmVsbGluZyA9IHN0YXRlLmFjdGl2ZVJlYmVsbGlvbnMuaW5jbHVkZXMoaWQpO1xuICAgICAgY29uc3QgaXNUcmFkZWQgPSBzdGF0ZS50cmFkZWRUaGlzVm95YWdlLmluY2x1ZGVzKGlkKTtcblxuICAgICAgdmlzLmNvbnRhaW5lci5zZXRWaXNpYmxlKHVubG9ja2VkKTtcbiAgICAgIGlmICghdW5sb2NrZWQpIGNvbnRpbnVlO1xuXG4gICAgICB2aXMucmViZWxCYWRnZS5zZXRWaXNpYmxlKGlzUmViZWxsaW5nKTtcbiAgICAgIHZpcy5wdWxzZS5zZXRWaXNpYmxlKGlzUmVhY2hhYmxlIHx8IGlzVGFyZ2V0KTtcblxuICAgICAgaWYgKGlzQ3VycmVudCkge1xuICAgICAgICB2aXMucmluZy5zZXRGaWxsU3R5bGUoMHhjODliM2MsIDEpO1xuICAgICAgICB2aXMucmluZy5zZXRTdHJva2VTdHlsZSg0LCAweDEwMmI1MiwgMSk7XG4gICAgICAgIHZpcy5kb3Quc2V0RmlsbFN0eWxlKDB4ZjdmNGViLCAxKTtcbiAgICAgIH0gZWxzZSBpZiAoaXNSZWJlbGxpbmcpIHtcbiAgICAgICAgdmlzLnJpbmcuc2V0RmlsbFN0eWxlKDB4ZmNlYWU2LCAxKTtcbiAgICAgICAgdmlzLnJpbmcuc2V0U3Ryb2tlU3R5bGUoNCwgMHhiODNiMmEsIDEpO1xuICAgICAgICB2aXMuZG90LnNldEZpbGxTdHlsZSgweGI4M2IyYSwgMSk7XG4gICAgICB9IGVsc2UgaWYgKGlzVGFyZ2V0KSB7XG4gICAgICAgIHZpcy5yaW5nLnNldEZpbGxTdHlsZSgweGZmZjZkYywgMSk7XG4gICAgICAgIHZpcy5yaW5nLnNldFN0cm9rZVN0eWxlKDQuNSwgMHhjODliM2MsIDEpO1xuICAgICAgICB2aXMuZG90LnNldEZpbGxTdHlsZSgweGM4OWIzYywgMSk7XG4gICAgICB9IGVsc2UgaWYgKGlzVHJhZGVkKSB7XG4gICAgICAgIHZpcy5yaW5nLnNldEZpbGxTdHlsZSgweGU2ZjRlYywgMSk7XG4gICAgICAgIHZpcy5yaW5nLnNldFN0cm9rZVN0eWxlKDMuNSwgMHgyZTdkNWIsIDEpO1xuICAgICAgICB2aXMuZG90LnNldEZpbGxTdHlsZSgweDJlN2Q1YiwgMSk7XG4gICAgICB9IGVsc2UgaWYgKGlzUmVhY2hhYmxlKSB7XG4gICAgICAgIHZpcy5yaW5nLnNldEZpbGxTdHlsZSgweGY3ZjRlYiwgMSk7XG4gICAgICAgIHZpcy5yaW5nLnNldFN0cm9rZVN0eWxlKDQsIDB4MWI0OThhLCAxKTtcbiAgICAgICAgdmlzLmRvdC5zZXRGaWxsU3R5bGUoMHgyYjZjYjAsIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdmlzLnJpbmcuc2V0RmlsbFN0eWxlKDB4ZjdmNGViLCAwLjg1KTtcbiAgICAgICAgdmlzLnJpbmcuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDVjNzc5OSwgMC44KTtcbiAgICAgICAgdmlzLmRvdC5zZXRGaWxsU3R5bGUoMHg1Yzc3OTksIDAuOCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChpc1RhcmdldCkge1xuICAgICAgICB2aXMucHVsc2Uuc2V0RmlsbFN0eWxlKDB4Yzg5YjNjLCAwLjM2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5wdWxzZS5zZXRGaWxsU3R5bGUoMHgyYjZjYjAsIDAuMjUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZHRTZWNvbmRzLCAwLjEpO1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIHN0b3JtIHJvdGF0aW9uXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3Rvcm1TcHJpdGVzKSB7XG4gICAgICBzLnJvdGF0aW9uICs9IGR0ICogMS4xO1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSBjb21wYXNzIG5lZWRsZSB0cmFja2luZ1xuICAgIGlmICh0aGlzLmNvbXBhc3NTcHJpdGUpIHtcbiAgICAgIGNvbnN0IHN0YXRlID0gdGhpcy5nZXRTdGF0ZSgpO1xuICAgICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLmNvbXBhc3NTcHJpdGUucm90YXRpb24gKz0gZHQgKiAwLjEyO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZGlmZiA9IFBoYXNlci5NYXRoLkFuZ2xlLldyYXAodGhpcy5jb21wYXNzVGFyZ2V0QW5nbGUgLSB0aGlzLmNvbXBhc3NTcHJpdGUucm90YXRpb24pO1xuICAgICAgICB0aGlzLmNvbXBhc3NTcHJpdGUucm90YXRpb24gKz0gZGlmZiAqIE1hdGgubWluKDEsIGR0ICogNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUHVsc2UgcmVhY2hhYmxlL3RhcmdldCBwb3J0c1xuICAgIGNvbnN0IHB1bHNlU2NhbGUgPSAxICsgTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiAzLjUpICogMC4yMjtcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLnBvcnRWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICBpZiAodmlzLnB1bHNlLnZpc2libGUpIHtcbiAgICAgICAgdmlzLnB1bHNlLnNldFNjYWxlKHB1bHNlU2NhbGUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgc2hpcCBzYWlsaW5nIG9yIGdlbnRsZSBvY2VhbiBib2JcbiAgICBpZiAodGhpcy5zYWlsQW5pbSAmJiAhdGhpcy5zYWlsQW5pbS5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc2FpbEFuaW0uZWxhcHNlZCArPSBkdDtcbiAgICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNhaWxBbmltLmVsYXBzZWQgLyB0aGlzLnNhaWxBbmltLmR1cmF0aW9uLCAwLCAxKTtcbiAgICAgIGNvbnN0IGVhc2UgPSB0IDwgMC41ID8gMiAqIHQgKiB0IDogMSAtIE1hdGgucG93KC0yICogdCArIDIsIDIpIC8gMjtcblxuICAgICAgY29uc3QgaW52ID0gMSAtIGVhc2U7XG4gICAgICBjb25zdCB4ID1cbiAgICAgICAgaW52ICogaW52ICogdGhpcy5zYWlsQW5pbS5wMC54ICtcbiAgICAgICAgMiAqIGludiAqIGVhc2UgKiB0aGlzLnNhaWxBbmltLnAxLnggK1xuICAgICAgICBlYXNlICogZWFzZSAqIHRoaXMuc2FpbEFuaW0ucDIueDtcbiAgICAgIGNvbnN0IHkgPVxuICAgICAgICBpbnYgKiBpbnYgKiB0aGlzLnNhaWxBbmltLnAwLnkgK1xuICAgICAgICAyICogaW52ICogZWFzZSAqIHRoaXMuc2FpbEFuaW0ucDEueSArXG4gICAgICAgIGVhc2UgKiBlYXNlICogdGhpcy5zYWlsQW5pbS5wMi55O1xuXG4gICAgICBjb25zdCBwcmV2WCA9IHRoaXMuc2hpcFNwcml0ZS54O1xuICAgICAgdGhpcy5zaGlwU3ByaXRlLnNldFBvc2l0aW9uKHgsIHkgKyBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDcpICogMi41KTtcbiAgICAgIGlmIChNYXRoLmFicyh4IC0gcHJldlgpID4gMC4xKSB7XG4gICAgICAgIHRoaXMuc2hpcFNwcml0ZS5zZXRGbGlwWCh4IDwgcHJldlgpO1xuICAgICAgfVxuXG4gICAgICAvLyBHZW50bHkgcGFuIGNhbWVyYSBpbiBwb3J0cmFpdCBtb2RlIHRvIGZvbGxvdyBzaGlwXG4gICAgICBpZiAodGhpcy5zY2FsZS53aWR0aCA8IHRoaXMuc2NhbGUuaGVpZ2h0KSB7XG4gICAgICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgICAgICBjYW0uc2Nyb2xsWCArPSAoeCAtIGNhbS53aWR0aCAvIDIgLSBjYW0uc2Nyb2xsWCkgKiBNYXRoLm1pbigxLCBkdCAqIDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBTcGF3biB3YWtlIHJpcHBsZXNcbiAgICAgIHRoaXMud2FrZVRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMud2FrZVRpbWVyID49IDAuMDgpIHtcbiAgICAgICAgdGhpcy53YWtlVGltZXIgPSAwO1xuICAgICAgICB0aGlzLndha2VzLnB1c2goeyB4LCB5OiB5ICsgMTgsIHJhZGl1czogNiwgYWxwaGE6IDAuNyB9KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHQgPj0gMSkge1xuICAgICAgICBjb25zdCBkZXN0ID0gdGhpcy5zYWlsQW5pbS50bztcbiAgICAgICAgdGhpcy5zYWlsQW5pbSA9IG51bGw7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3NhaWwtYXJyaXZlZCcsIGRlc3QpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zaGlwU3ByaXRlKSB7XG4gICAgICBjb25zdCBzdGF0ZSA9IHRoaXMuZ2V0U3RhdGUoKTtcbiAgICAgIGNvbnN0IGhvbWUgPSBQT1JUU1tzdGF0ZS5jdXJyZW50UG9ydF07XG4gICAgICB0aGlzLnNoaXBTcHJpdGUueSA9IGhvbWUueSAqIE1BUF9IIC0gMTggKyBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDIuNCkgKiAzLjI7XG4gICAgICB0aGlzLnNoaXBTcHJpdGUucm90YXRpb24gPSBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDEuOCkgKiAwLjAzNTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgd2FrZSByaXBwbGVzXG4gICAgdGhpcy53YWtlR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy53YWtlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdyA9IHRoaXMud2FrZXNbaV07XG4gICAgICB3LnJhZGl1cyArPSBkdCAqIDI2O1xuICAgICAgdy5hbHBoYSAtPSBkdCAqIDAuNzU7XG4gICAgICBpZiAody5hbHBoYSA8PSAwKSB7XG4gICAgICAgIHRoaXMud2FrZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy53YWtlR3JhcGhpY3MubGluZVN0eWxlKDIsIDB4MmI2Y2IwLCB3LmFscGhhICogMC43NSk7XG4gICAgICAgIHRoaXMud2FrZUdyYXBoaWNzLnN0cm9rZUNpcmNsZSh3LngsIHcueSwgdy5yYWRpdXMpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG59XG5cbi8vIEhlbHBlciB0byBhdm9pZCBjaXJjdWxhciBpbXBvcnQgb3JkZXIgaXNzdWVzIHdoaWxlIGtlZXBpbmcgdHlwZSBzYWZldHlcbmltcG9ydCB7IFZPWUFHRVMgfSBmcm9tICcuLi9kYXRhJztcbmZ1bmN0aW9uIHJlcXVpcmVEYXRhKCkge1xuICByZXR1cm4geyBWT1lBR0VTIH07XG59XG4iLCAiaW1wb3J0IHtcbiAgQ29uY2VwdEtleSxcbiAgR2xvc3NhcnlFbnRyeSxcbiAgUG9ydERlZixcbiAgUG9ydElkLFxuICBTZWFMYW5lLFxuICBUcmlidXRlRGVmLFxuICBUcmlidXRlSWQsXG4gIFR1dG9yaWFsU3RlcCxcbiAgVm95YWdlRGVmLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBPUlRTOiBSZWNvcmQ8UG9ydElkLCBQb3J0RGVmPiA9IHtcbiAgbGl1amlhZ2FuZzoge1xuICAgIGlkOiAnbGl1amlhZ2FuZycsXG4gICAgbmFtZTogJ0xpdWppYWdhbmcnLFxuICAgIHJlZ2lvbjogJ01pbmcgQ2hpbmEgKEhvbWUgUG9ydCknLFxuICAgIHg6IDAuOTE1LFxuICAgIHk6IDAuMjMsXG4gICAgdW5sb2NrVm95YWdlOiAxLFxuICAgIHByZXN0aWdlUmV3YXJkOiAwLFxuICAgIHNpbHZlclJld2FyZDogMCxcbiAgICBjYXJnb0Nvc3Q6IDAsXG4gICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAnVGhlIGdyZWF0IGFuY2hvcmFnZSBuZWFyIE5hbmppbmcgd2hlcmUgQWRtaXJhbCBaaGVuZyBIZSBhc3NlbWJsZWQgb3ZlciAzMDAgc2hpcHMgYW5kIDI3LDAwMCBzYWlsb3JzIGJlZm9yZSBlYWNoIEluZGlhbiBPY2VhbiBleHBlZGl0aW9uLicsXG4gIH0sXG4gIGNoYW1wYToge1xuICAgIGlkOiAnY2hhbXBhJyxcbiAgICBuYW1lOiAnQ2hhbXBhJyxcbiAgICByZWdpb246ICdTb3V0aGVhc3QgQXNpYScsXG4gICAgeDogMC44MzUsXG4gICAgeTogMC40NDUsXG4gICAgdW5sb2NrVm95YWdlOiAxLFxuICAgIHByZXN0aWdlUmV3YXJkOiAxMCxcbiAgICBzaWx2ZXJSZXdhcmQ6IDI1LFxuICAgIGNhcmdvQ29zdDogMSxcbiAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICdBbiBlYXJseSBtYXJpdGltZSBraW5nZG9tIGFsb25nIHRoZSBjb2FzdCBvZiBjZW50cmFsIFZpZXRuYW0uIFRoZSBUcmVhc3VyZSBGbGVldCByZWd1bGFybHkgc3RvcHBlZCBoZXJlIGZvciBmcmVzaCB3YXRlciwgdGltYmVyLCBhbmQgYXJvbWF0aWMgd29vZHMuJyxcbiAgfSxcbiAgamF2YToge1xuICAgIGlkOiAnamF2YScsXG4gICAgbmFtZTogJ01hamFwYWhpdCAoSmF2YSknLFxuICAgIHJlZ2lvbjogJ1NvdXRoZWFzdCBBc2lhJyxcbiAgICB4OiAwLjgyNSxcbiAgICB5OiAwLjc4LFxuICAgIHVubG9ja1ZveWFnZTogMSxcbiAgICBwcmVzdGlnZVJld2FyZDogMTIsXG4gICAgc2lsdmVyUmV3YXJkOiAzMCxcbiAgICBjYXJnb0Nvc3Q6IDEsXG4gICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAnQSB3ZWFsdGh5IGlzbGFuZCBlbXBpcmUgZmFtb3VzIGZvciBzcGljZXMgYW5kIHNoaXBidWlsZGluZy4gTWluZyBlbnZveXMgZXhjaGFuZ2VkIGZpbmUgc2lsayBicm9jYWRlcyBmb3IgZGlwbG9tYXRpYyBmcmllbmRzaGlwLicsXG4gIH0sXG4gIG1hbGFjY2E6IHtcbiAgICBpZDogJ21hbGFjY2EnLFxuICAgIG5hbWU6ICdNYWxhY2NhJyxcbiAgICByZWdpb246ICdNYWxheSBTdHJhaXQnLFxuICAgIHg6IDAuNzYsXG4gICAgeTogMC42MTUsXG4gICAgdW5sb2NrVm95YWdlOiAxLFxuICAgIHByZXN0aWdlUmV3YXJkOiAxNCxcbiAgICBzaWx2ZXJSZXdhcmQ6IDM1LFxuICAgIGNhcmdvQ29zdDogMSxcbiAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICdBIHN0cmF0ZWdpYyB0cmFkaW5nIGNyb3Nzcm9hZHMgY29ubmVjdGluZyB0aGUgU291dGggQ2hpbmEgU2VhIGFuZCB0aGUgSW5kaWFuIE9jZWFuLiBaaGVuZyBIZSBidWlsdCBzdXBwbHkgd2FyZWhvdXNlcyBoZXJlIGZvciB0aGUgZmxlZXQuJyxcbiAgfSxcbiAgY2V5bG9uOiB7XG4gICAgaWQ6ICdjZXlsb24nLFxuICAgIG5hbWU6ICdDZXlsb24nLFxuICAgIHJlZ2lvbjogJ1NyaSBMYW5rYScsXG4gICAgeDogMC41NSxcbiAgICB5OiAwLjU2NSxcbiAgICB1bmxvY2tWb3lhZ2U6IDEsXG4gICAgdHJpYnV0ZUlkOiAnc2FwcGhpcmUnLFxuICAgIHByZXN0aWdlUmV3YXJkOiAxOCxcbiAgICBzaWx2ZXJSZXdhcmQ6IDQwLFxuICAgIGNhcmdvQ29zdDogMSxcbiAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICdNb2Rlcm4tZGF5IFNyaSBMYW5rYSwgZmFtZWQgZm9yIHNwYXJrbGluZyBibHVlIHNhcHBoaXJlcyBhbmQgY2lubmFtb24uIFpoZW5nIEhlIGVyZWN0ZWQgYSB0cmlsaW5ndWFsIHN0b25lIHRhYmxldCBoZXJlIGhvbm9yaW5nIHRocmVlIGZhaXRocy4nLFxuICB9LFxuICBjYWxpY3V0OiB7XG4gICAgaWQ6ICdjYWxpY3V0JyxcbiAgICBuYW1lOiAnQ2FsaWN1dCcsXG4gICAgcmVnaW9uOiAnTWFsYWJhciBDb2FzdCwgSW5kaWEnLFxuICAgIHg6IDAuNDkyLFxuICAgIHk6IDAuNDgsXG4gICAgdW5sb2NrVm95YWdlOiAxLFxuICAgIHRyaWJ1dGVJZDogJ3NwaWNlcycsXG4gICAgcHJlc3RpZ2VSZXdhcmQ6IDIwLFxuICAgIHNpbHZlclJld2FyZDogNDUsXG4gICAgY2FyZ29Db3N0OiAxLFxuICAgIGhpc3RvcmljYWxOb3RlOlxuICAgICAgJ0EgYnVzdGxpbmcgSW5kaWFuIHNwaWNlIHBvcnQgcnVsZWQgYnkgdGhlIFphbW9yaW4uIEJsdWUtYW5kLXdoaXRlIE1pbmcgcG9yY2VsYWluIHdhcyBwcml6ZWQgaGVyZSBpbiBleGNoYW5nZSBmb3IgYmxhY2sgcGVwcGVyIGFuZCBmaW5lIHRleHRpbGVzLicsXG4gIH0sXG4gIGhvcm11ejoge1xuICAgIGlkOiAnaG9ybXV6JyxcbiAgICBuYW1lOiAnSG9ybXV6JyxcbiAgICByZWdpb246ICdQZXJzaWFuIEd1bGYsIEFyYWJpYScsXG4gICAgeDogMC4zMDUsXG4gICAgeTogMC4yMSxcbiAgICB1bmxvY2tWb3lhZ2U6IDQsXG4gICAgdHJpYnV0ZUlkOiAncGVhcmxzJyxcbiAgICBwcmVzdGlnZVJld2FyZDogMjQsXG4gICAgc2lsdmVyUmV3YXJkOiA1NSxcbiAgICBjYXJnb0Nvc3Q6IDIsXG4gICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAnQSBnbGl0dGVyaW5nIGlzbGFuZCBlbXBvcml1bSBndWFyZGluZyB0aGUgUGVyc2lhbiBHdWxmLCB3aGVyZSBtZXJjaGFudHMgdHJhZGVkIGdsZWFtaW5nIHBlYXJscywgZnJhbmtpbmNlbnNlLCBjYXJwZXRzLCBhbmQgQXJhYmlhbiBob3JzZXMuJyxcbiAgfSxcbiAgYWRlbjoge1xuICAgIGlkOiAnYWRlbicsXG4gICAgbmFtZTogJ0FkZW4nLFxuICAgIHJlZ2lvbjogJ1NvdXRoZXJuIEFyYWJpYScsXG4gICAgeDogMC4yMCxcbiAgICB5OiAwLjQzNSxcbiAgICB1bmxvY2tWb3lhZ2U6IDUsXG4gICAgcHJlc3RpZ2VSZXdhcmQ6IDIyLFxuICAgIHNpbHZlclJld2FyZDogNTAsXG4gICAgY2FyZ29Db3N0OiAxLFxuICAgIGhpc3RvcmljYWxOb3RlOlxuICAgICAgJ0Egdm9sY2FuaWMgaGFyYm9yIGF0IHRoZSBtb3V0aCBvZiB0aGUgUmVkIFNlYSBsaW5raW5nIEluZGlhbiBPY2VhbiBzYWlsb3JzIHRvIGNhcmF2YW4gcm91dGVzIGFjcm9zcyBBcmFiaWEgYW5kIEVneXB0LicsXG4gIH0sXG4gIG1vZ2FkaXNodToge1xuICAgIGlkOiAnbW9nYWRpc2h1JyxcbiAgICBuYW1lOiAnTW9nYWRpc2h1JyxcbiAgICByZWdpb246ICdIb3JuIG9mIEFmcmljYScsXG4gICAgeDogMC4xNzUsXG4gICAgeTogMC42MDUsXG4gICAgdW5sb2NrVm95YWdlOiA1LFxuICAgIHByZXN0aWdlUmV3YXJkOiAyMixcbiAgICBzaWx2ZXJSZXdhcmQ6IDQ4LFxuICAgIGNhcmdvQ29zdDogMSxcbiAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICdBIHRocml2aW5nIEVhc3QgQWZyaWNhbiBjb3JhbC1zdG9uZSBwb3J0IGNpdHkuIE1pbmcgY2hyb25pY2xlcnMgYWRtaXJlZCBpdHMgdGFsbCBzdG9uZSBob3VzZXMgYW5kIHNraWxsZWQgd2VhdmVycy4nLFxuICB9LFxuICBtYWxpbmRpOiB7XG4gICAgaWQ6ICdtYWxpbmRpJyxcbiAgICBuYW1lOiAnTWFsaW5kaScsXG4gICAgcmVnaW9uOiAnRWFzdCBBZnJpY2EnLFxuICAgIHg6IDAuMTMyLFxuICAgIHk6IDAuNzUsXG4gICAgdW5sb2NrVm95YWdlOiA1LFxuICAgIHRyaWJ1dGVJZDogJ2dpcmFmZmUnLFxuICAgIHByZXN0aWdlUmV3YXJkOiAzMCxcbiAgICBzaWx2ZXJSZXdhcmQ6IDYwLFxuICAgIGNhcmdvQ29zdDogMixcbiAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICdBIFN3YWhpbGkgY29hc3Qga2luZ2RvbSB3aG9zZSBlbnZveXMgZ2lmdGVkIGFuIEVhc3QgQWZyaWNhbiBnaXJhZmZlIHRvIHRoZSBNaW5nIEVtcGVyb3JcdTIwMTR3ZWxjb21lZCBhdCBjb3VydCBhcyBhIG15dGhpY2FsIFwiUWlsaW4sXCIgc3ltYm9sIG9mIHBlYWNlLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUE9SVF9MSVNUOiBQb3J0RGVmW10gPSBPYmplY3QudmFsdWVzKFBPUlRTKTtcblxuZXhwb3J0IGNvbnN0IFNFQV9MQU5FUzogU2VhTGFuZVtdID0gW1xuICB7IGZyb206ICdsaXVqaWFnYW5nJywgdG86ICdjaGFtcGEnLCBjdHJsWDogMC45MCwgY3RybFk6IDAuMzYgfSxcbiAgeyBmcm9tOiAnY2hhbXBhJywgdG86ICdtYWxhY2NhJywgY3RybFg6IDAuODAsIGN0cmxZOiAwLjU3IH0sXG4gIHsgZnJvbTogJ2NoYW1wYScsIHRvOiAnamF2YScsIGN0cmxYOiAwLjg1LCBjdHJsWTogMC42MiB9LFxuICB7IGZyb206ICdqYXZhJywgdG86ICdtYWxhY2NhJywgY3RybFg6IDAuNzg1LCBjdHJsWTogMC43MSB9LFxuICB7IGZyb206ICdtYWxhY2NhJywgdG86ICdjZXlsb24nLCBjdHJsWDogMC42NiwgY3RybFk6IDAuNjIgfSxcbiAgeyBmcm9tOiAnY2V5bG9uJywgdG86ICdjYWxpY3V0JywgY3RybFg6IDAuNTE1LCBjdHJsWTogMC41NiB9LFxuICB7IGZyb206ICdjYWxpY3V0JywgdG86ICdob3JtdXonLCBjdHJsWDogMC4zOSwgY3RybFk6IDAuMzUgfSxcbiAgeyBmcm9tOiAnY2FsaWN1dCcsIHRvOiAnYWRlbicsIGN0cmxYOiAwLjM0LCBjdHJsWTogMC40OSB9LFxuICB7IGZyb206ICdob3JtdXonLCB0bzogJ2FkZW4nLCBjdHJsWDogMC4yOTUsIGN0cmxZOiAwLjM4IH0sXG4gIHsgZnJvbTogJ2FkZW4nLCB0bzogJ21vZ2FkaXNodScsIGN0cmxYOiAwLjI0LCBjdHJsWTogMC41MiB9LFxuICB7IGZyb206ICdtb2dhZGlzaHUnLCB0bzogJ21hbGluZGknLCBjdHJsWDogMC4xNjUsIGN0cmxZOiAwLjY4NSB9LFxuICB7IGZyb206ICdjZXlsb24nLCB0bzogJ21vZ2FkaXNodScsIGN0cmxYOiAwLjM2LCBjdHJsWTogMC42NSB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGxhbmVLZXkoYTogUG9ydElkLCBiOiBQb3J0SWQpOiBzdHJpbmcge1xuICByZXR1cm4gYSA8IGIgPyBgJHthfXwke2J9YCA6IGAke2J9fCR7YX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TmVpZ2hib3JzKHBvcnRJZDogUG9ydElkLCB1bmxvY2tlZFZveWFnZTogbnVtYmVyKTogUG9ydElkW10ge1xuICBjb25zdCByZXN1bHQ6IFBvcnRJZFtdID0gW107XG4gIGZvciAoY29uc3QgbGFuZSBvZiBTRUFfTEFORVMpIHtcbiAgICBpZiAobGFuZS5mcm9tID09PSBwb3J0SWQgJiYgUE9SVFNbbGFuZS50b10udW5sb2NrVm95YWdlIDw9IHVubG9ja2VkVm95YWdlKSB7XG4gICAgICByZXN1bHQucHVzaChsYW5lLnRvKTtcbiAgICB9IGVsc2UgaWYgKGxhbmUudG8gPT09IHBvcnRJZCAmJiBQT1JUU1tsYW5lLmZyb21dLnVubG9ja1ZveWFnZSA8PSB1bmxvY2tlZFZveWFnZSkge1xuICAgICAgcmVzdWx0LnB1c2gobGFuZS5mcm9tKTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZpbmRMYW5lKGE6IFBvcnRJZCwgYjogUG9ydElkKTogU2VhTGFuZSB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiBTRUFfTEFORVMuZmluZChcbiAgICAobCkgPT4gKGwuZnJvbSA9PT0gYSAmJiBsLnRvID09PSBiKSB8fCAobC5mcm9tID09PSBiICYmIGwudG8gPT09IGEpXG4gICk7XG59XG5cbmV4cG9ydCBjb25zdCBUUklCVVRFUzogUmVjb3JkPFRyaWJ1dGVJZCwgVHJpYnV0ZURlZj4gPSB7XG4gIGdpcmFmZmU6IHtcbiAgICBpZDogJ2dpcmFmZmUnLFxuICAgIG5hbWU6ICdNYWxpbmRpIEdpcmFmZmUgKFFpbGluKScsXG4gICAgb3JpZ2luUG9ydDogJ21hbGluZGknLFxuICAgIGZyYW1lSW5kZXg6IDAsXG4gICAgcHJlc3RpZ2VCb251czogMjUsXG4gICAgaGFwcGluZXNzQm9udXM6IDEyLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0dpZnRlZCBieSB0aGUgU3VsdGFuIG9mIE1hbGluZGksIHRoaXMgZ2VudGxlIEVhc3QgQWZyaWNhbiBnaXJhZmZlIGFtYXplZCB0aGUgTWluZyBjb3VydCwgd2hvIGhhaWxlZCBpdCBhcyBhIGx1Y2t5IFFpbGluLicsXG4gIH0sXG4gIHNwaWNlczoge1xuICAgIGlkOiAnc3BpY2VzJyxcbiAgICBuYW1lOiAnTWFsYWJhciBTcGljZXMnLFxuICAgIG9yaWdpblBvcnQ6ICdjYWxpY3V0JyxcbiAgICBmcmFtZUluZGV4OiAxLFxuICAgIHByZXN0aWdlQm9udXM6IDE1LFxuICAgIGhhcHBpbmVzc0JvbnVzOiA4LFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0ZyYWdyYW50IGNpbm5hbW9uIGJhcmsgYW5kIGJsYWNrIHBlcHBlcmNvcm5zIGZyb20gSW5kaWFcdTIwMTRzbyB2YWx1YWJsZSBpbiB0aGUgMTQwMHMgdGhhdCBtZXJjaGFudHMgdHJlYXRlZCB0aGVtIGxpa2Ugc2lsdmVyLicsXG4gIH0sXG4gIHBlYXJsczoge1xuICAgIGlkOiAncGVhcmxzJyxcbiAgICBuYW1lOiAnSG9ybXV6IFBlYXJscyAmIEluY2Vuc2UnLFxuICAgIG9yaWdpblBvcnQ6ICdob3JtdXonLFxuICAgIGZyYW1lSW5kZXg6IDIsXG4gICAgcHJlc3RpZ2VCb251czogMjAsXG4gICAgaGFwcGluZXNzQm9udXM6IDgsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnTHVzdHJvdXMgUGVyc2lhbiBHdWxmIHBlYXJscyBhbmQgc3dlZXQtc21lbGxpbmcgZnJhbmtpbmNlbnNlIHByaXplZCBpbiBpbXBlcmlhbCBjZXJlbW9uaWVzLicsXG4gIH0sXG4gIHNhcHBoaXJlOiB7XG4gICAgaWQ6ICdzYXBwaGlyZScsXG4gICAgbmFtZTogJ0NleWxvbiBTdGFyIFNhcHBoaXJlJyxcbiAgICBvcmlnaW5Qb3J0OiAnY2V5bG9uJyxcbiAgICBmcmFtZUluZGV4OiAzLFxuICAgIHByZXN0aWdlQm9udXM6IDE4LFxuICAgIGhhcHBpbmVzc0JvbnVzOiA2LFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0EgZGVlcCBjb2JhbHQtYmx1ZSBnZW1zdG9uZSBmcm9tIFNyaSBMYW5rYSB3aG9zZSBjb2xvciBlY2hvZWQgTWluZyBDaGluYVx1MjAxOXMgZmluZXN0IGJsdWUtYW5kLXdoaXRlIHBvcmNlbGFpbi4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFZPWUFHRVM6IFZveWFnZURlZltdID0gW1xuICB7XG4gICAgbnVtYmVyOiAxLFxuICAgIHllYXJzOiAnMTQwNVx1MjAxMzE0MDcnLFxuICAgIHRpdGxlOiAnVm95YWdlIEk6IEZpcnN0IFJlYWNoIHRvIENhbGljdXQnLFxuICAgIHRhcmdldFBvcnRzOiBbJ2NhbGljdXQnXSxcbiAgICBicmllZmluZzpcbiAgICAgICdTYWlsIGFjcm9zcyBTb3V0aGVhc3QgQXNpYSBhbmQgdGhlIEJheSBvZiBCZW5nYWwgdG8gdHJhZGUgcG9yY2VsYWluIGF0IENhbGljdXQsIHRoZW4gcmV0dXJuIGhvbWUgdG8gTGl1amlhZ2FuZy4nLFxuICAgIG1vbnNvb25MYW5lczogW10sXG4gICAgZnJvbnRpZXJEcmFpbjogOCxcbiAgICBzaWx2ZXJHcmFudDogNzAsXG4gIH0sXG4gIHtcbiAgICBudW1iZXI6IDIsXG4gICAgeWVhcnM6ICcxNDA3XHUyMDEzMTQwOScsXG4gICAgdGl0bGU6ICdWb3lhZ2UgSUk6IFdpbmRzIG9mIHRoZSBNb25zb29uJyxcbiAgICB0YXJnZXRQb3J0czogWydjZXlsb24nLCAnY2FsaWN1dCddLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ01vbnNvb24gc3Rvcm1zIG5vdyBzdGlyIHRoZSBCYXkgb2YgQmVuZ2FsISBWaXNpdCBDZXlsb24gYW5kIENhbGljdXQsIHN0ZWVyIHRocm91Z2ggc3Rvcm1zIGJ5IHN0YXJsaWdodCwgYW5kIHJldHVybiB0byBMaXVqaWFnYW5nLicsXG4gICAgbW9uc29vbkxhbmVzOiBbWydtYWxhY2NhJywgJ2NleWxvbiddXSxcbiAgICBmcm9udGllckRyYWluOiAxMCxcbiAgICBzaWx2ZXJHcmFudDogNzUsXG4gIH0sXG4gIHtcbiAgICBudW1iZXI6IDMsXG4gICAgeWVhcnM6ICcxNDA5XHUyMDEzMTQxMScsXG4gICAgdGl0bGU6ICdWb3lhZ2UgSUlJOiBVbnJlc3QgaW4gdGhlIFN0cmFpdCcsXG4gICAgdGFyZ2V0UG9ydHM6IFsnY2V5bG9uJ10sXG4gICAgYnJpZWZpbmc6XG4gICAgICAnQSBsb2NhbCBwb3J0IHJlYmVsbGlvbiBoYXMgZmxhcmVkIGluIENleWxvbiEgTWVkaWF0ZSB0aGUgZGlzcHV0ZSwgd2FpdCBpdCBvdXQsIG9yIHJlcm91dGUgc2FmZWx5LCB0aGVuIHJldHVybiB0byBMaXVqaWFnYW5nLicsXG4gICAgbW9uc29vbkxhbmVzOiBbWydjaGFtcGEnLCAnbWFsYWNjYSddXSxcbiAgICByZWJlbGxpb25Qb3J0OiAnY2V5bG9uJyxcbiAgICBmcm9udGllckRyYWluOiAxMixcbiAgICBzaWx2ZXJHcmFudDogODAsXG4gIH0sXG4gIHtcbiAgICBudW1iZXI6IDQsXG4gICAgeWVhcnM6ICcxNDEzXHUyMDEzMTQxNScsXG4gICAgdGl0bGU6ICdWb3lhZ2UgSVY6IEdhdGV3YXkgdG8gSG9ybXV6JyxcbiAgICB0YXJnZXRQb3J0czogWydob3JtdXonXSxcbiAgICBicmllZmluZzpcbiAgICAgICdDaGFydCBuZXcgc2VhIGxhbmVzIHdlc3QgdG8gSG9ybXV6IGluIHRoZSBQZXJzaWFuIEd1bGYgdG8gdHJhZGUgZm9yIHBlYXJscyBhbmQgZnJhbmtpbmNlbnNlLCB0aGVuIHJldHVybiBob21lLicsXG4gICAgbW9uc29vbkxhbmVzOiBbWydjYWxpY3V0JywgJ2hvcm11eiddXSxcbiAgICByZWJlbGxpb25Qb3J0OiAnbWFsYWNjYScsXG4gICAgZnJvbnRpZXJEcmFpbjogMTMsXG4gICAgc2lsdmVyR3JhbnQ6IDg1LFxuICB9LFxuICB7XG4gICAgbnVtYmVyOiA1LFxuICAgIHllYXJzOiAnMTQxN1x1MjAxMzE0MTknLFxuICAgIHRpdGxlOiAnVm95YWdlIFY6IFRoZSBHaXJhZmZlIG9mIE1hbGluZGknLFxuICAgIHRhcmdldFBvcnRzOiBbJ21hbGluZGknXSxcbiAgICBicmllZmluZzpcbiAgICAgICdFYXN0IEFmcmljYW4gcG9ydHMgYXJlIG5vdyBjaGFydGVkISBSZWFjaCBNYWxpbmRpIHRvIHJlY2VpdmUgdGhlIGNlbGVicmF0ZWQgR2lyYWZmZSAoUWlsaW4pIGZvciB0aGUgTWluZyBDb3VydCwgdGhlbiByZXR1cm4gdG8gTGl1amlhZ2FuZy4nLFxuICAgIG1vbnNvb25MYW5lczogW1xuICAgICAgWydjYWxpY3V0JywgJ2FkZW4nXSxcbiAgICAgIFsnY2V5bG9uJywgJ21vZ2FkaXNodSddLFxuICAgIF0sXG4gICAgZnJvbnRpZXJEcmFpbjogMTQsXG4gICAgc2lsdmVyR3JhbnQ6IDkwLFxuICB9LFxuICB7XG4gICAgbnVtYmVyOiA2LFxuICAgIHllYXJzOiAnMTQyMVx1MjAxMzE0MjInLFxuICAgIHRpdGxlOiAnVm95YWdlIFZJOiBFc2NvcnRpbmcgRm9yZWlnbiBFbnZveXMnLFxuICAgIHRhcmdldFBvcnRzOiBbJ2FkZW4nLCAnaG9ybXV6J10sXG4gICAgYnJpZWZpbmc6XG4gICAgICAnTm9ydGhlcm4gYm9yZGVyIHByZXNzdXJlIGlzIHJpc2luZy4gVmlzaXQgQWRlbiBhbmQgSG9ybXV6IHdoaWxlIGtlZXBpbmcgR3JlYXQgV2FsbCBkZWZlbnNlcyBmdW5kZWQsIHRoZW4gcmV0dXJuIGhvbWUuJyxcbiAgICBtb25zb29uTGFuZXM6IFtcbiAgICAgIFsnaG9ybXV6JywgJ2FkZW4nXSxcbiAgICAgIFsnbWFsYWNjYScsICdjZXlsb24nXSxcbiAgICBdLFxuICAgIHJlYmVsbGlvblBvcnQ6ICdjYWxpY3V0JyxcbiAgICBmcm9udGllckRyYWluOiAxNixcbiAgICBzaWx2ZXJHcmFudDogOTAsXG4gIH0sXG4gIHtcbiAgICBudW1iZXI6IDcsXG4gICAgeWVhcnM6ICcxNDMxXHUyMDEzMTQzMycsXG4gICAgdGl0bGU6ICdWb3lhZ2UgVklJOiBUaGUgRmluYWwgR3JhbmQgSG9yaXpvbicsXG4gICAgdGFyZ2V0UG9ydHM6IFsnaG9ybXV6JywgJ21hbGluZGknXSxcbiAgICBicmllZmluZzpcbiAgICAgICdUaGUgc2V2ZW50aCBhbmQgZmluYWwgVHJlYXN1cmUgRmxlZXQgdm95YWdlISBWaXNpdCBIb3JtdXogYW5kIE1hbGluZGkgYWNyb3NzIHN0b3JteSBzZWFzLCB0aGVuIHJldHVybiB0byBMaXVqaWFnYW5nIHRvIHNlYWwgeW91ciBsZWdhY3kuJyxcbiAgICBtb25zb29uTGFuZXM6IFtcbiAgICAgIFsnbWFsYWNjYScsICdjZXlsb24nXSxcbiAgICAgIFsnY2FsaWN1dCcsICdob3JtdXonXSxcbiAgICAgIFsnYWRlbicsICdtb2dhZGlzaHUnXSxcbiAgICBdLFxuICAgIHJlYmVsbGlvblBvcnQ6ICdhZGVuJyxcbiAgICBmcm9udGllckRyYWluOiAxNixcbiAgICBzaWx2ZXJHcmFudDogOTUsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxcbiAgQ29uY2VwdEtleSxcbiAgeyB0aXRsZTogc3RyaW5nOyBiYWRnZTogc3RyaW5nOyBwbGFpbk1lYW5pbmc6IHN0cmluZzsgZ2FtZXBsYXlUaXA6IHN0cmluZyB9XG4+ID0ge1xuICB0cmlidXRlOiB7XG4gICAgdGl0bGU6ICdUcmlidXRlIERpcGxvbWFjeSAmIEV4b3RpYyBHaWZ0cycsXG4gICAgYmFkZ2U6ICdOZXcgQ29uY2VwdCcsXG4gICAgcGxhaW5NZWFuaW5nOlxuICAgICAgJ0luIE1pbmcgQ2hpbmEsIFwidHJpYnV0ZVwiIG1lYW50IGEgZm9ybWFsIGV4Y2hhbmdlIG9mIGdpZnRzIHNob3dpbmcgbXV0dWFsIHJlc3BlY3RcdTIwMTRub3QgY29ucXVlcmluZyBjb2xvbmllcy4gQWRtaXJhbCBaaGVuZyBIZSBnYXZlIGZpbmUgYmx1ZS1hbmQtd2hpdGUgcG9yY2VsYWluIGFuZCBzaWxrLCBhbmQgZm9yZWlnbiBydWxlcnMgc2VudCBiYWNrIHJhcmUgY3VyaW9zaXRpZXMgbGlrZSBzcGljZXMsIHNhcHBoaXJlcywgYW5kIGV2ZW4gYSBnaXJhZmZlIScsXG4gICAgZ2FtZXBsYXlUaXA6XG4gICAgICAnRXhjaGFuZ2luZyBQb3JjZWxhaW4gJiBTaWxrIGF0IGZvcmVpZ24gcG9ydHMgZWFybnMgQ291cnQgUHJlc3RpZ2UsIFNpbHZlciwgYW5kIHJhcmUgRXhvdGljIFRyaWJ1dGVzIHRoYXQgYm9vc3QgUHVibGljIEhhcHBpbmVzcy4nLFxuICB9LFxuICBtb25zb29uOiB7XG4gICAgdGl0bGU6ICdNb25zb29uIFdpbmRzICYgU3Rhci1DaGFydCBOYXZpZ2F0aW9uJyxcbiAgICBiYWRnZTogJ1dlYXRoZXIgU3lzdGVtJyxcbiAgICBwbGFpbk1lYW5pbmc6XG4gICAgICAnQSBcIm1vbnNvb25cIiBpcyBhIHBvd2VyZnVsIHNlYXNvbmFsIHdpbmQgYWNyb3NzIHRoZSBJbmRpYW4gT2NlYW4gdGhhdCBmbGlwcyBkaXJlY3Rpb24gdHdpY2UgYSB5ZWFyLiBNaW5nIG5hdmlnYXRvcnMgdXNlZCBtYWduZXRpYyBjb21wYXNzZXMgYW5kIHN0YXItY2hhcnRzIChtZWFzdXJpbmcgc3RhciBoZWlnaHRzIGFib3ZlIHRoZSBob3Jpem9uKSB0byBzdGVlciBzYWZlbHkgdGhyb3VnaCBzdWRkZW4gc3Rvcm1zLicsXG4gICAgZ2FtZXBsYXlUaXA6XG4gICAgICAnV2hlbiBzYWlsaW5nIGFjcm9zcyBhIHN3aXJsaW5nIHN0b3JtIGljb24sIGNvbm5lY3QgdGhlIDQgZ2xvd2luZyBzdGFycyBpbiBvcmRlciAoMSBcdTIxOTIgMiBcdTIxOTIgMyBcdTIxOTIgNCkgYmVmb3JlIHRoZSBzdG9ybSBnYXVnZSBmaWxscyB0byBzYWlsIHRocm91Z2ggdW5oYXJtZWQhJyxcbiAgfSxcbiAgcmViZWxsaW9uOiB7XG4gICAgdGl0bGU6ICdQb3J0IFJlYmVsbGlvbnMgJiBEaXBsb21hdGljIE1lZGlhdGlvbicsXG4gICAgYmFkZ2U6ICdSZWdpb25hbCBFdmVudCcsXG4gICAgcGxhaW5NZWFuaW5nOlxuICAgICAgJ0J1c3kgdHJhZGluZyBwb3J0cyBzb21ldGltZXMgZmFjZWQgbG9jYWwgcG9saXRpY2FsIGRpc3B1dGVzIG9yIHJlYmVsbGlvbnMgdGhhdCBjbG9zZWQgdGhlaXIgaGFyYm9ycyB0byBmb3JlaWduIHNoaXBzLiBSYXRoZXIgdGhhbiBidWlsZGluZyBjb2xvbmlhbCBmb3J0cywgdGhlIE1pbmcgZmxlZXQgb2Z0ZW4gbWVkaWF0ZWQgcGVhY2VmdWxseSBvciB3YWl0ZWQgZm9yIG9yZGVyIHRvIHJldHVybi4nLFxuICAgIGdhbWVwbGF5VGlwOlxuICAgICAgJ1JlYmVsbGluZyBwb3J0cyBzaG93IGEgcmVkIHNlYWwgd2FybmluZy4gWW91IGNhbiBtZWRpYXRlIHVzaW5nIGdpZnRzICYgc2lsdmVyLCB3YWl0IG91dCB0aGUgdW5yZXN0LCBvciByZXJvdXRlIHRvIGFub3RoZXIgcG9ydC4nLFxuICB9LFxuICBidWRnZXQ6IHtcbiAgICB0aXRsZTogJ01hcml0aW1lIE9wZW5uZXNzIHZzLiBOb3J0aGVybiBGcm9udGllcicsXG4gICAgYmFkZ2U6ICdJbXBlcmlhbCBUcmVhc3VyeScsXG4gICAgcGxhaW5NZWFuaW5nOlxuICAgICAgJ0V2ZXJ5IHllYXIsIHRoZSBNaW5nIENvdXJ0IGZhY2VkIGEgcmVhbC13b3JsZCBidWRnZXQgdHJhZGUtb2ZmOiBzcGVuZCBzaWx2ZXIgb24gZ2lhbnQgdHJlYXN1cmUgc2hpcHMgdG8gZXhwbG9yZSB0aGUgb2NlYW4sIE9SIHJlaW5mb3JjZSB0aGUgR3JlYXQgV2FsbCBhbmQgbm9ydGhlcm4gZ2Fycmlzb25zIGFnYWluc3Qgc3RlcHBlIHJhaWRlcnMuJyxcbiAgICBnYW1lcGxheVRpcDpcbiAgICAgICdCZXR3ZWVuIHZveWFnZXMsIGRpdmlkZSB5b3VyIEltcGVyaWFsIFNpbHZlciBiZXR3ZWVuIEZsZWV0IFVwZ3JhZGVzIChodWxsLCBjYXJnbywgZGlwbG9tYWN5KSBhbmQgTm9ydGhlcm4tRnJvbnRpZXIgRGVmZW5zZS4gRG8gbm90IGxldCBGcm9udGllciBEZWZlbnNlIGZhbGwgdG8gMCUhJyxcbiAgfSxcbiAgdGF4YXRpb246IHtcbiAgICB0aXRsZTogJ0VtZXJnZW5jeSBBZ3JpY3VsdHVyYWwgVGF4YXRpb24nLFxuICAgIGJhZGdlOiAnVHJlYXN1cnkgVG9vbCcsXG4gICAgcGxhaW5NZWFuaW5nOlxuICAgICAgJ1doZW4gdGhlIGltcGVyaWFsIFwidHJlYXN1cnlcIiAodGhlIGVtcGlyZVx1MjAxOXMgc2lsdmVyIHNhdmluZ3MpIHJhbiBsb3csIG9mZmljaWFscyBjb3VsZCBjb2xsZWN0IGV4dHJhIGVtZXJnZW5jeSB0YXhlcyBmcm9tIGZhcm1pbmcgdmlsbGFnZXMuIFdoaWxlIHRoaXMgcmFpc2VkIHF1aWNrIHNpbHZlciwgaGVhdnkgdGF4ZXMgbWFkZSBldmVyeWRheSBmYW1pbGllcyB1bmhhcHB5LicsXG4gICAgZ2FtZXBsYXlUaXA6XG4gICAgICAnVXNlIEVtZXJnZW5jeSBUYXggaWYgeW91IHJ1biBzaG9ydCBvZiBTaWx2ZXIsIGJ1dCB3YXRjaCBQdWJsaWMgSGFwcGluZXNzXHUyMDE0aWYgSGFwcGluZXNzIGZhbGxzIHRvIDAlLCB1bnJlc3QgZW5kcyB0aGUgZXhwZWRpdGlvbiEnLFxuICB9LFxuICBmcm9udGllcl9jcmlzaXM6IHtcbiAgICB0aXRsZTogJ05vcnRoZXJuIEZyb250aWVyIFByZXNzdXJlIFJpc2luZyEnLFxuICAgIGJhZGdlOiAnQ291cnQgV2FybmluZycsXG4gICAgcGxhaW5NZWFuaW5nOlxuICAgICAgJ0NvdXJ0IG9mZmljaWFscyBpbiBCZWlqaW5nIHdhcm4gdGhhdCBub3J0aGVybiBmcm9udGllciBnYXJyaXNvbnMgYXJlIHN0cmV0Y2hlZCB0aGluLiBIaXN0b3JpY2FsbHksIHJpc2luZyBkZWZlbnNlIGNvc3RzIGFsb25nIHRoZSBHcmVhdCBXYWxsIHdlcmUgYSBtYWpvciByZWFzb24gdGhlIE1pbmcgRHluYXN0eSBldmVudHVhbGx5IHBhdXNlZCB0aGUgdHJlYXN1cmUgdm95YWdlcy4nLFxuICAgIGdhbWVwbGF5VGlwOlxuICAgICAgJ0FsbG9jYXRlIHNpbHZlciB0byBOb3J0aGVybi1Gcm9udGllciBEZWZlbnNlIGF0IExpdWppYWdhbmcgb24geW91ciBuZXh0IHJldHVybiB0byBrZWVwIHRoZSBlbXBpcmUgc2VjdXJlLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUlk6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIHRlcm06ICdRdWFydGVybWFzdGVyJyxcbiAgICBzaW1wbGVEZWZpbml0aW9uOiAnVGhlIG9mZmljZXIgaW4gY2hhcmdlIG9mIGEgZmxlZXRcdTIwMTlzIHN1cHBsaWVzLCBjYXJnbywgcmVwYWlycywgYW5kIGJ1ZGdldC4nLFxuICAgIGhpc3RvcmljYWxDb250ZXh0OlxuICAgICAgJ0ZlZWRpbmcgMjcsMDAwIHNhaWxvcnMgYWNyb3NzIHRob3VzYW5kcyBvZiBtaWxlcyByZXF1aXJlZCBjYXJlZnVsIHBsYW5uaW5nIG9mIHJpY2UsIGZyZXNoIHdhdGVyLCB0aW1iZXIsIGFuZCB0cmFkZSBnb29kcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1RyZWFzdXJlIEp1bmsgKEJhb2NodWFuKScsXG4gICAgc2ltcGxlRGVmaW5pdGlvbjogJ0EgZ2lhbnQgQ2hpbmVzZSBzYWlsaW5nIHNoaXAgd2l0aCBzdGlmZiBiYW1ib28tcmliYmVkIHNhaWxzIGFuZCB3YXRlcnRpZ2h0IGh1bGwgY29tcGFydG1lbnRzLicsXG4gICAgaGlzdG9yaWNhbENvbnRleHQ6XG4gICAgICAnUmVjb3JkcyBkZXNjcmliZSBaaGVuZyBIZVx1MjAxOXMgbGFyZ2VzdCBmbGFnc2hpcHMgY2FycnlpbmcgdXAgdG8gbmluZSBtYXN0c1x1MjAxNGR3YXJmaW5nIEV1cm9wZWFuIGNhcmF2ZWxzIG9mIHRoZSAxNDAwcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1RyaWJ1dGUnLFxuICAgIHNpbXBsZURlZmluaXRpb246ICdDZXJlbW9uaWFsIGdpZnRzIGV4Y2hhbmdlZCBiZXR3ZWVuIGtpbmdkb21zIHRvIHNob3cgZnJpZW5kc2hpcCBhbmQgZGlwbG9tYXRpYyByZWNvZ25pdGlvbi4nLFxuICAgIGhpc3RvcmljYWxDb250ZXh0OlxuICAgICAgJ1RoZSBNaW5nIGNvdXJ0IG9mdGVuIGdhdmUgYXdheSBtb3JlIHNpbGsgYW5kIHBvcmNlbGFpbiB0aGFuIGl0IHJlY2VpdmVkLCB2YWx1aW5nIHByZXN0aWdlIGFuZCBwZWFjZWZ1bCB0cmFkZSB0aWVzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUG9yY2VsYWluJyxcbiAgICBzaW1wbGVEZWZpbml0aW9uOiAnU21vb3RoLCBsdW1pbm91cyB3aGl0ZSBwb3R0ZXJ5IGZpcmVkIGF0IHZlcnkgaGlnaCBoZWF0IGFuZCBwYWludGVkIHdpdGggY29iYWx0LWJsdWUgZGVzaWducy4nLFxuICAgIGhpc3RvcmljYWxDb250ZXh0OlxuICAgICAgJ0NyYWZ0ZWQgaW4gSmluZ2RlemhlbiwgTWluZyBibHVlLWFuZC13aGl0ZSBwb3JjZWxhaW4gd2FzIHRyZWFzdXJlZCBhY3Jvc3MgQXNpYSwgQXJhYmlhLCBhbmQgQWZyaWNhLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTW9uc29vbicsXG4gICAgc2ltcGxlRGVmaW5pdGlvbjogJ0Egc3Ryb25nIHNlYXNvbmFsIHdpbmQgdGhhdCBibG93cyBzdGVhZGlseSBhY3Jvc3MgdGhlIEluZGlhbiBPY2VhbiBpbiBvbmUgZGlyZWN0aW9uIGZvciBtb250aHMsIHRoZW4gcmV2ZXJzZXMuJyxcbiAgICBoaXN0b3JpY2FsQ29udGV4dDpcbiAgICAgICdTYWlsb3JzIHRpbWVkIHZveWFnZXMgdG8gcmlkZSB3aW50ZXIgd2luZHMgd2VzdCB0b3dhcmQgQWZyaWNhIGFuZCBzdW1tZXIgd2luZHMgYmFjayBlYXN0IHRvd2FyZCBDaGluYS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1RyZWFzdXJ5JyxcbiAgICBzaW1wbGVEZWZpbml0aW9uOiAnVGhlIGdvdmVybm1lbnRcdTIwMTlzIHN0b3JlIG9mIHNpbHZlciB1c2VkIHRvIHBheSBmb3Igc2hpcHMsIHNhbGFyaWVzLCBhbmQgZGVmZW5zZS4nLFxuICAgIGhpc3RvcmljYWxDb250ZXh0OlxuICAgICAgJ0JhbGFuY2luZyBvY2VhbiBleHBlZGl0aW9ucyBhZ2FpbnN0IEdyZWF0IFdhbGwgY29uc3RydWN0aW9uIHdhcyBvbmUgb2YgdGhlIGJpZ2dlc3QgZGViYXRlcyBpbiB0aGUgTWluZyBDb3VydC4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHRpdGxlOiAnV2VsY29tZSwgTWluZyBGbGVldCBRdWFydGVybWFzdGVyIScsXG4gICAgYm9keTogJ0l0IGlzIDE0MDUuIEFkbWlyYWwgWmhlbmcgSGUgaGFzIGVudHJ1c3RlZCB5b3Ugd2l0aCBwbGFubmluZyBzZXZlbiBoaXN0b3JpYyB2b3lhZ2VzIGFjcm9zcyB0aGUgSW5kaWFuIE9jZWFuLiBZb3VyIGdvYWw6IGVhcm4gQ291cnQgUHJlc3RpZ2UgdGhyb3VnaCBwZWFjZWZ1bCBnaWZ0IGRpcGxvbWFjeSB3aGlsZSBrZWVwaW5nIHRoZSBNaW5nIEVtcGlyZSBzdGFibGUuJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnV2F0Y2ggWW91ciBJbXBlcmlhbCBSZXNvdXJjZXMnLFxuICAgIGJvZHk6ICdUaGlzIHRvcCBiYXIgdHJhY2tzIHlvdXIgU2lsdmVyIChUcmVhc3VyeSksIENvdXJ0IFByZXN0aWdlLCBQdWJsaWMgSGFwcGluZXNzLCBOb3J0aGVybi1Gcm9udGllciBEZWZlbnNlLCBQb3JjZWxhaW4gJiBTaWxrIENhcmdvLCBhbmQgRmxlZXQgSHVsbC4gS2VlcCBIYXBwaW5lc3MsIEZyb250aWVyLCBhbmQgSHVsbCBhYm92ZSAwJSEnLFxuICAgIGhpZ2hsaWdodElkOiAnaHVkLXN0YXRzJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnRm9sbG93IFlvdXIgVm95YWdlIE9yZGVycycsXG4gICAgYm9keTogJ1lvdXIgY3VycmVudCBtaXNzaW9uIGlzIHNob3duIGhlcmUgYXQgdGhlIGJvdHRvbSBsZWZ0LiBGb3IgVm95YWdlIEksIHNhaWwgd2VzdCB0byBDYWxpY3V0IGluIEluZGlhIHRvIHRyYWRlIHBvcmNlbGFpbiBmb3Igc3BpY2VzLCB0aGVuIHJldHVybiBob21lIHRvIExpdWppYWdhbmcuJyxcbiAgICBoaWdobGlnaHRJZDogJ3ZveWFnZS1iYW5uZXInLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdQbG90IFlvdXIgUm91dGUgb24gdGhlIFN0YXItQ2hhcnQnLFxuICAgIGJvZHk6ICdDbGljayBvciB0YXAgYW55IGdsb3dpbmcgYmx1ZSBwb3J0IGNvbm5lY3RlZCB0byB5b3VyIHNoaXAgYnkgYSBkYXNoZWQgc2VhIGxhbmUgdG8gc2FpbCB0aGVyZS4gWW91ciBuaW5lLW1hc3RlZCB0cmVhc3VyZSBqdW5rIHdpbGwgY2hhcnQgdGhlIHdhdGVycyBhdXRvbWF0aWNhbGx5IScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1RyYWRlLCBCYWxhbmNlIEJ1ZGdldHMgJiBFeHBsb3JlIScsXG4gICAgYm9keTogJ0F0IGZvcmVpZ24gcG9ydHMsIGV4Y2hhbmdlIFBvcmNlbGFpbiAmIFNpbGsgZm9yIFByZXN0aWdlIGFuZCBFeG90aWMgVHJpYnV0ZXMuIFdoZW4geW91IHJldHVybiB0byBMaXVqaWFnYW5nLCB5b3Ugd2lsbCBzcGxpdCB0aGUgSW1wZXJpYWwgU2lsdmVyIGJ1ZGdldCBiZXR3ZWVuIEZsZWV0IFVwZ3JhZGVzIGFuZCBOb3J0aGVybi1Gcm9udGllciBEZWZlbnNlLiBSZWFkeSB0byBzZXQgc2FpbD8nLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NvbXBhc3NfY2xpY2snXG4gIHwgJ3NhaWxfd2hvb3NoJ1xuICB8ICdzaWx2ZXJfY2xpbmsnXG4gIHwgJ3N0b3JtX3RodW5kZXInXG4gIHwgJ3NlYWxfc3RhbXAnXG4gIHwgJ2NvbnN0ZWxsYXRpb25fY2hpbWUnXG4gIHwgJ3JlYmVsbGlvbl9ob3JuJ1xuICB8ICd2aWN0b3J5X2ZhbmZhcmUnO1xuXG5jbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ25pbmVfbWFzdGVkX2hvcml6b25zX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL21pbmdfdm95YWdlX2JnbS5tcDMnLFxuICAgICAgY29tcGFzc19jbGljazogJ2Fzc2V0cy9hdWRpby9jb21wYXNzX2NsaWNrLndhdicsXG4gICAgICBzYWlsX3dob29zaDogJ2Fzc2V0cy9hdWRpby9zYWlsX3dob29zaC53YXYnLFxuICAgICAgc2lsdmVyX2NsaW5rOiAnYXNzZXRzL2F1ZGlvL3NpbHZlcl9jbGluay53YXYnLFxuICAgICAgc3Rvcm1fdGh1bmRlcjogJ2Fzc2V0cy9hdWRpby9zdG9ybV90aHVuZGVyLndhdicsXG4gICAgICBzZWFsX3N0YW1wOiAnYXNzZXRzL2F1ZGlvL3NlYWxfc3RhbXAud2F2JyxcbiAgICAgIGNvbnN0ZWxsYXRpb25fY2hpbWU6ICdhc3NldHMvYXVkaW8vY29uc3RlbGxhdGlvbl9jaGltZS53YXYnLFxuICAgICAgcmViZWxsaW9uX2hvcm46ICdhc3NldHMvYXVkaW8vcmViZWxsaW9uX2hvcm4ud2F2JyxcbiAgICAgIHZpY3RvcnlfZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby92aWN0b3J5X2ZhbmZhcmUud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNzIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB9XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyB2b2x1bWUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIEdMT1NTQVJZLCBQT1JUUywgVFJJQlVURVMsIFRVVE9SSUFMX1NURVBTLCBWT1lBR0VTIH0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQgeyBDb25jZXB0S2V5LCBHYW1lU3RhdGUsIFBvcnRJZCwgVHJpYnV0ZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uVHJhZGVBdFBvcnQ6IChwb3J0SWQ6IFBvcnRJZCkgPT4gdm9pZDtcbiAgb25SZXBhaXJIdWxsOiAoKSA9PiB2b2lkO1xuICBvblJlc3RvY2tDYXJnbzogKCkgPT4gdm9pZDtcbiAgb25BcHBseUJ1ZGdldDogKGZsZWV0U2lsdmVyOiBudW1iZXIsIGZyb250aWVyU2lsdmVyOiBudW1iZXIsIHVwZ3JhZGVUeXBlOiAnY2FyZ28nIHwgJ2RpcGxvbWFjeScgfCAnaHVsbCcpID0+IHZvaWQ7XG4gIG9uTGV2eVRheDogKCkgPT4gdm9pZDtcbiAgb25SZXNvbHZlUmViZWxsaW9uOiAocG9ydElkOiBQb3J0SWQsIG1ldGhvZDogJ21lZGlhdGUnIHwgJ3dhaXQnIHwgJ3Jlcm91dGUnKSA9PiB2b2lkO1xuICBvbk1vbnNvb25SZXN1bHQ6IChzdWNjZXNzOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsU3RlcDogKG5leHRTdGVwOiBudW1iZXIgfCAnZG9uZScpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvbk9wZW5DdXJyZW50UG9ydDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gIHByaXZhdGUgdG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dG9yaWFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1jYXJkJykhO1xuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSE7XG4gIHByaXZhdGUgbW9kYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSE7XG5cbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpdGxlR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGF4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10YXgnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUG9ydEFjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcG9ydC1hY3Rpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1vbnNvb25JbnRlcnZhbDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlSGlnaGxpZ2h0RWw6IEhUTUxFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2I6IEh1ZENhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kQmFzZUxpc3RlbmVycygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQmFzZUxpc3RlbmVycygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3NlYWxfc3RhbXAnKTtcbiAgICAgIHRoaXMuY2Iub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICgoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykgJiYgdGhpcy5sYXN0U3RhdGU/LnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAhdGhpcy5pc01vZGFsT3BlbigpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgc291bmQucGxheVNmeCgnc2VhbF9zdGFtcCcpO1xuICAgICAgICB0aGlzLmNiLm9uU3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRpdGxlR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjb21wYXNzX2NsaWNrJyk7XG4gICAgICB0aGlzLnNob3dHbG9zc2FyeU1vZGFsKFtdKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVGF4LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY29tcGFzc19jbGljaycpO1xuICAgICAgdGhpcy5zaG93VGF4TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjb21wYXNzX2NsaWNrJyk7XG4gICAgICBjb25zdCBzdGF0ZSA9IHRoaXMubGFzdFN0YXRlO1xuICAgICAgdGhpcy5zaG93R2xvc3NhcnlNb2RhbChzdGF0ZT8uY29sbGVjdGVkVHJpYnV0ZXMgPz8gW10pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUG9ydEFjdGlvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NvbXBhc3NfY2xpY2snKTtcbiAgICAgIHRoaXMuY2Iub25PcGVuQ3VycmVudFBvcnQoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbmV4dCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NvbXBhc3NfY2xpY2snKTtcbiAgICAgIGlmICghdGhpcy5sYXN0U3RhdGUpIHJldHVybjtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLmxhc3RTdGF0ZS50dXRvcmlhbFN0ZXAgKyAxO1xuICAgICAgaWYgKG5leHQgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuY2Iub25UdXRvcmlhbFN0ZXAoJ2RvbmUnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2Iub25UdXRvcmlhbFN0ZXAobmV4dCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXNraXAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjb21wYXNzX2NsaWNrJyk7XG4gICAgICB0aGlzLmNiLm9uVHV0b3JpYWxTdGVwKCdkb25lJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxhc3RTdGF0ZTogR2FtZVN0YXRlIHwgbnVsbCA9IG51bGw7XG5cbiAgcHVibGljIHN5bmMoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMubGFzdFN0YXRlID0gc3RhdGU7XG5cbiAgICBjb25zdCBpc1RpdGxlID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG5cbiAgICAvLyBVcGRhdGUgdG9wIEhVRCB2YWx1ZXNcbiAgICB0aGlzLnNldFRleHQoJ3ZhbC12b3lhZ2UnLCBgJHtzdGF0ZS52b3lhZ2V9LzdgKTtcbiAgICB0aGlzLnNldFRleHQoJ3ZhbC1zaWx2ZXInLCBgJHtzdGF0ZS5zaWx2ZXJ9YCk7XG4gICAgdGhpcy5zZXRUZXh0KCd2YWwtcHJlc3RpZ2UnLCBgJHtzdGF0ZS5wcmVzdGlnZX1gKTtcbiAgICB0aGlzLnNldFRleHQoJ3ZhbC1oYXBwaW5lc3MnLCBgJHtzdGF0ZS5oYXBwaW5lc3N9JWApO1xuICAgIHRoaXMuc2V0VGV4dCgndmFsLWZyb250aWVyJywgYCR7c3RhdGUuZnJvbnRpZXJ9JWApO1xuICAgIHRoaXMuc2V0VGV4dCgndmFsLWNhcmdvJywgYCR7c3RhdGUuY2FyZ299LyR7c3RhdGUubWF4Q2FyZ299YCk7XG4gICAgdGhpcy5zZXRUZXh0KCd2YWwtaHVsbCcsIGAke3N0YXRlLmh1bGx9JWApO1xuXG4gICAgdGhpcy5zZXRXYXJuKCdwaWxsLXNpbHZlcicsIHN0YXRlLnNpbHZlciA8IDMwKTtcbiAgICB0aGlzLnNldFdhcm4oJ3BpbGwtaGFwcGluZXNzJywgc3RhdGUuaGFwcGluZXNzIDw9IDMwKTtcbiAgICB0aGlzLnNldFdhcm4oJ3BpbGwtZnJvbnRpZXInLCBzdGF0ZS5mcm9udGllciA8PSAzMCk7XG4gICAgdGhpcy5zZXRXYXJuKCdwaWxsLWh1bGwnLCBzdGF0ZS5odWxsIDw9IDM1KTtcblxuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHN0YXRlLm11dGVkID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG5cbiAgICAvLyBVcGRhdGUgdm95YWdlIGJhbm5lclxuICAgIGNvbnN0IHZEZWYgPSBWT1lBR0VTW01hdGgubWluKHN0YXRlLnZveWFnZSAtIDEsIFZPWUFHRVMubGVuZ3RoIC0gMSldO1xuICAgIGlmICh2RGVmKSB7XG4gICAgICB0aGlzLnNldFRleHQoJ3ZhbC15ZWFyJywgdkRlZi55ZWFycyk7XG4gICAgICB0aGlzLnNldFRleHQoJ3ZhbC12b3lhZ2UtbmFtZScsIHZEZWYudGl0bGUpO1xuICAgICAgY29uc3QgdGFyZ2V0c0xlZnQgPSB2RGVmLnRhcmdldFBvcnRzLmZpbHRlcigodHApID0+ICFzdGF0ZS52aXNpdGVkVGhpc1ZveWFnZS5pbmNsdWRlcyh0cCkpO1xuICAgICAgaWYgKHRhcmdldHNMZWZ0Lmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgbmFtZXMgPSB0YXJnZXRzTGVmdC5tYXAoKGlkKSA9PiBQT1JUU1tpZF0ubmFtZSkuam9pbignICYgJyk7XG4gICAgICAgIHRoaXMuc2V0VGV4dChcbiAgICAgICAgICAndmFsLXZveWFnZS1nb2FsJyxcbiAgICAgICAgICBgRG9ja2VkIGF0ICR7UE9SVFNbc3RhdGUuY3VycmVudFBvcnRdLm5hbWV9LiBOZXh0IGdvYWw6IFNhaWwgdG8gJHtuYW1lc30sIHRoZW4gcmV0dXJuIHRvIExpdWppYWdhbmcuYFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIGlmIChzdGF0ZS5jdXJyZW50UG9ydCAhPT0gJ2xpdWppYWdhbmcnKSB7XG4gICAgICAgIHRoaXMuc2V0VGV4dChcbiAgICAgICAgICAndmFsLXZveWFnZS1nb2FsJyxcbiAgICAgICAgICBgQWxsIHZveWFnZSB0YXJnZXRzIHZpc2l0ZWQhIFJldHVybiBlYXN0IHRvIExpdWppYWdhbmcgdG8gcmVwb3J0IHRvIHRoZSBNaW5nIENvdXJ0LmBcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2V0VGV4dCgndmFsLXZveWFnZS1nb2FsJywgdkRlZi5icmllZmluZyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29udGV4dHVhbCBwb3J0IGJ1dHRvblxuICAgIGNvbnN0IHNob3dQb3J0QnRuID0gc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgIXN0YXRlLnNhaWxpbmc7XG4gICAgdGhpcy5idG5Qb3J0QWN0aW9uLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93UG9ydEJ0bik7XG4gICAgaWYgKHNob3dQb3J0QnRuKSB7XG4gICAgICB0aGlzLmJ0blBvcnRBY3Rpb24udGV4dENvbnRlbnQgPVxuICAgICAgICBzdGF0ZS5jdXJyZW50UG9ydCA9PT0gJ2xpdWppYWdhbmcnID8gJ01pbmcgQ291cnQgJiBIYXJib3InIDogYFRyYWRlIGF0ICR7UE9SVFNbc3RhdGUuY3VycmVudFBvcnRdLm5hbWV9YDtcbiAgICB9XG5cbiAgICAvLyBUdXRvcmlhbCB2aXNpYmlsaXR5XG4gICAgdGhpcy5jbGVhclR1dG9yaWFsSGlnaGxpZ2h0KCk7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHN0YXRlLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICAgIGlmIChzdGVwKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnNldFRleHQoJ3R1dC1zdGVwLWJhZGdlJywgYFF1YXJ0ZXJtYXN0ZXIgQnJpZWZpbmcgJHtzdGF0ZS50dXRvcmlhbFN0ZXAgKyAxfS8ke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gKTtcbiAgICAgICAgdGhpcy5zZXRUZXh0KCd0dXQtdGl0bGUnLCBzdGVwLnRpdGxlKTtcbiAgICAgICAgdGhpcy5zZXRUZXh0KCd0dXQtYm9keScsIHN0ZXAuYm9keSk7XG4gICAgICAgIGNvbnN0IG5leHRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LW5leHQnKSE7XG4gICAgICAgIG5leHRCdG4udGV4dENvbnRlbnQgPSBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnU2V0IFNhaWwhJyA6ICdOZXh0IFN0ZXAnO1xuICAgICAgICBpZiAoc3RlcC5oaWdobGlnaHRJZCkge1xuICAgICAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoc3RlcC5oaWdobGlnaHRJZCk7XG4gICAgICAgICAgaWYgKGVsKSB7XG4gICAgICAgICAgICBlbC5jbGFzc0xpc3QuYWRkKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgICAgICAgICAgIHRoaXMuYWN0aXZlSGlnaGxpZ2h0RWwgPSBlbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclR1dG9yaWFsSGlnaGxpZ2h0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUhpZ2hsaWdodEVsKSB7XG4gICAgICB0aGlzLmFjdGl2ZUhpZ2hsaWdodEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLWhpZ2hsaWdodCcpO1xuICAgICAgdGhpcy5hY3RpdmVIaWdobGlnaHRFbCA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRUZXh0KGlkOiBzdHJpbmcsIHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmIChlbCkgZWwudGV4dENvbnRlbnQgPSB0ZXh0O1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRXYXJuKGlkOiBzdHJpbmcsIHdhcm46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoZWwpIGVsLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCB3YXJuKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobXNnOiBzdHJpbmcsIGR1cmF0aW9uTXMgPSAyNjAwKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9uc29vbkludGVydmFsICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJJbnRlcnZhbCh0aGlzLm1vbnNvb25JbnRlcnZhbCk7XG4gICAgICB0aGlzLm1vbnNvb25JbnRlcnZhbCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSAnJztcbiAgfVxuXG4gIHB1YmxpYyBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gIXRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTW9kYWwoaHRtbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gaHRtbDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0NvbmNlcHRNb2RhbChrZXk6IENvbmNlcHRLZXksIG9uQ29udGludWU/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IENPTkNFUFRTW2tleV07XG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2VhbC1iYWRnZVwiPiR7Yy5iYWRnZX08L3NwYW4+XG4gICAgICAgICAgPGgyIGNsYXNzPVwicG9yY2VsYWluLXRpdGxlXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjZweDtcIj4ke2MudGl0bGV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjAgMCAxMHB4O1wiPiR7Yy5wbGFpbk1lYW5pbmd9PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaGlzdG9yeS1ib3hcIj5cbiAgICAgICAgICA8c3Ryb25nPlF1YXJ0ZXJtYXN0ZXIgVGlwOjwvc3Ryb25nPiAke2MuZ2FtZXBsYXlUaXB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtb2RhbC1jb25jZXB0LW9rXCIgY2xhc3M9XCJidG4gYnRuLWdvbGRcIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29uY2VwdC1vaycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NvbXBhc3NfY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgb25Db250aW51ZT8uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1BvcnRNb2RhbChzdGF0ZTogR2FtZVN0YXRlLCBwb3J0SWQ6IFBvcnRJZCk6IHZvaWQge1xuICAgIGNvbnN0IHBvcnQgPSBQT1JUU1twb3J0SWRdO1xuICAgIGNvbnN0IGlzSG9tZSA9IHBvcnRJZCA9PT0gJ2xpdWppYWdhbmcnO1xuICAgIGNvbnN0IGFscmVhZHlUcmFkZWQgPSBzdGF0ZS50cmFkZWRUaGlzVm95YWdlLmluY2x1ZGVzKHBvcnRJZCk7XG4gICAgY29uc3QgdHJpYnV0ZSA9IHBvcnQudHJpYnV0ZUlkID8gVFJJQlVURVNbcG9ydC50cmlidXRlSWRdIDogdW5kZWZpbmVkO1xuICAgIGNvbnN0IGhhc1RyaWJ1dGUgPSB0cmlidXRlID8gc3RhdGUuY29sbGVjdGVkVHJpYnV0ZXMuaW5jbHVkZXModHJpYnV0ZS5pZCkgOiBmYWxzZTtcblxuICAgIGNvbnN0IHJlcGFpckNvc3QgPSBNYXRoLm1heCgxMCwgTWF0aC5jZWlsKCgxMDAgLSBzdGF0ZS5odWxsKSAqIDAuNDUpKTtcbiAgICBjb25zdCBjYW5SZXBhaXIgPSBzdGF0ZS5odWxsIDwgMTAwICYmIHN0YXRlLnNpbHZlciA+PSByZXBhaXJDb3N0O1xuICAgIGNvbnN0IGNhblRyYWRlID0gIWlzSG9tZSAmJiAhYWxyZWFkeVRyYWRlZCAmJiBzdGF0ZS5jYXJnbyA+PSBwb3J0LmNhcmdvQ29zdDtcbiAgICBjb25zdCByZXN0b2NrQ29zdCA9IE1hdGgubWF4KDEwLCAoc3RhdGUubWF4Q2FyZ28gLSBzdGF0ZS5jYXJnbykgKiAxMCk7XG4gICAgY29uc3QgY2FuUmVzdG9jayA9IGlzSG9tZSAmJiBzdGF0ZS5jYXJnbyA8IHN0YXRlLm1heENhcmdvICYmIHN0YXRlLnNpbHZlciA+PSByZXN0b2NrQ29zdDtcblxuICAgIGNvbnN0IHRyaWJ1dGVIdG1sID0gdHJpYnV0ZVxuICAgICAgPyBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0cmlidXRlLXByZXZpZXdcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHJpYnV0ZS1pY29uLWZyYW1lXCIgc3R5bGU9XCJiYWNrZ3JvdW5kLXBvc2l0aW9uOiAkeyh0cmlidXRlLmZyYW1lSW5kZXggKiAxMDApIC8gM30lIDAlO1wiPjwvZGl2PlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tY29iYWx0LWRhcmspO2ZvbnQtZmFtaWx5OidTcGVjdHJhbCcsc2VyaWY7XCI+RXhvdGljIFRyaWJ1dGU6ICR7dHJpYnV0ZS5uYW1lfTwvc3Ryb25nPlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOnZhcigtLWluay1tdXRlZCk7bWFyZ2luLXRvcDoycHg7XCI+XG4gICAgICAgICAgICAgICR7aGFzVHJpYnV0ZSA/ICdBbHJlYWR5IHByZXNlbnRlZCB0byB0aGUgTWluZyBDb3VydCEnIDogYCske3RyaWJ1dGUucHJlc3RpZ2VCb251c30gUHJlc3RpZ2UsICske3RyaWJ1dGUuaGFwcGluZXNzQm9udXN9JSBIYXBwaW5lc3NgfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7bWFyZ2luLXRvcDo0cHg7XCI+JHt0cmlidXRlLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICAgIDogJyc7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzZWFsLWJhZGdlXCI+JHtwb3J0LnJlZ2lvbn08L3NwYW4+XG4gICAgICAgICAgPGgyIGNsYXNzPVwicG9yY2VsYWluLXRpdGxlXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjZweDtcIj4ke3BvcnQubmFtZX08L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWNsb3NlLXhcIiBjbGFzcz1cImJ0biBidG4tb3V0bGluZSBidG4tc21cIj5EZXBhcnQ8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImhpc3RvcnktYm94XCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjEwcHg7XCI+XG4gICAgICAgICAgPHN0cm9uZz5IaXN0b3JpY2FsIE5vdGU6PC9zdHJvbmc+ICR7cG9ydC5oaXN0b3JpY2FsTm90ZX1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7dHJpYnV0ZUh0bWx9XG4gICAgICAgIDxkaXYgY2xhc3M9XCJhY3Rpb24tZ3JpZFwiIHN0eWxlPVwibWFyZ2luLXRvcDoxMHB4O1wiPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICAhaXNIb21lXG4gICAgICAgICAgICAgID8gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1jYXJkXCI+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGgzPkRpcGxvbWF0aWMgR2lmdCBFeGNoYW5nZTwvaDM+XG4gICAgICAgICAgICAgICAgPHA+UHJlc2VudCA8c3Ryb25nPiR7cG9ydC5jYXJnb0Nvc3R9IFBvcmNlbGFpbiAmYW1wOyBTaWxrPC9zdHJvbmc+IGZvciA8c3Ryb25nPiske3BvcnQucHJlc3RpZ2VSZXdhcmQgKyBzdGF0ZS5kaXBsb21hY3lCb251c30gUHJlc3RpZ2U8L3N0cm9uZz4gYW5kIDxzdHJvbmc+KyR7cG9ydC5zaWx2ZXJSZXdhcmR9IFNpbHZlcjwvc3Ryb25nPiR7dHJpYnV0ZSAmJiAhaGFzVHJpYnV0ZSA/IGAgcGx1cyA8c3Ryb25nPiR7dHJpYnV0ZS5uYW1lfTwvc3Ryb25nPmAgOiAnJ30uPC9wPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1kby10cmFkZVwiIGNsYXNzPVwiYnRuIGJ0bi1nb2xkXCIgJHtjYW5UcmFkZSA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgICAgICAgJHthbHJlYWR5VHJhZGVkID8gJ0RpcGxvbWFjeSBDb21wbGV0ZWQnIDogc3RhdGUuY2FyZ28gPCBwb3J0LmNhcmdvQ29zdCA/ICdOZWVkIE1vcmUgQ2FyZ28nIDogJ0V4Y2hhbmdlIEdpZnRzJ31cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICBgXG4gICAgICAgICAgICAgIDogYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1jYXJkXCI+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGgzPkxvYWQgUG9yY2VsYWluICZhbXA7IFNpbGs8L2gzPlxuICAgICAgICAgICAgICAgIDxwPlJlZmlsbCB5b3VyIGhvbGQgdG8gPHN0cm9uZz4ke3N0YXRlLm1heENhcmdvfSBDYXJnbzwvc3Ryb25nPiBhdCBOYW5qaW5nIGtpbG5zIGZvciA8c3Ryb25nPiR7cmVzdG9ja0Nvc3R9IFNpbHZlcjwvc3Ryb25nPi48L3A+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWRvLXJlc3RvY2tcIiBjbGFzcz1cImJ0biBidG4tZ29sZFwiICR7Y2FuUmVzdG9jayA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgICAgICAgJHtzdGF0ZS5jYXJnbyA+PSBzdGF0ZS5tYXhDYXJnbyA/ICdIb2xkIEZ1bGwnIDogYFJlc3RvY2sgKCR7cmVzdG9ja0Nvc3R9IFNpbHZlcilgfVxuICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGBcbiAgICAgICAgICB9XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1jYXJkXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8aDM+U2hpcHlhcmQgSHVsbCBSZXBhaXI8L2gzPlxuICAgICAgICAgICAgICA8cD5QYXRjaCB3YXRlcnRpZ2h0IGJhbWJvby1jYXVsa2VkIHBsYW5rcyBiYWNrIHRvIDxzdHJvbmc+MTAwJSBIdWxsPC9zdHJvbmc+IGZvciA8c3Ryb25nPiR7cmVwYWlyQ29zdH0gU2lsdmVyPC9zdHJvbmc+LjwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1kby1yZXBhaXJcIiBjbGFzcz1cImJ0biBidG4tb3V0bGluZVwiICR7Y2FuUmVwYWlyID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAgICAgJHtzdGF0ZS5odWxsID49IDEwMCA/ICdIdWxsIEludGFjdCAoMTAwJSknIDogYFJlcGFpciBIdWxsICgke3JlcGFpckNvc3R9IFNpbHZlcilgfVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tcG9ydC1kZXBhcnRcIiBjbGFzcz1cImJ0blwiPlJldHVybiB0byBTdGFyLUNoYXJ0PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGNvbnN0IGNsb3NlID0gKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY29tcGFzc19jbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2xvc2UteCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNsb3NlKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBvcnQtZGVwYXJ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2UpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZG8tdHJhZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVHJhZGVBdFBvcnQocG9ydElkKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRvLXJlc3RvY2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUmVzdG9ja0NhcmdvKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kby1yZXBhaXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUmVwYWlySHVsbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dCdWRnZXRNb2RhbChzdGF0ZTogR2FtZVN0YXRlLCBuZXh0Vm95YWdlTnVtYmVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB2RGVmID0gVk9ZQUdFU1tuZXh0Vm95YWdlTnVtYmVyIC0gMV07XG4gICAgY29uc3QgYXZhaWxhYmxlID0gTWF0aC5taW4oc3RhdGUuc2lsdmVyLCAxNDApO1xuICAgIGxldCBmbGVldFNwZW5kID0gTWF0aC5taW4oNDAsIE1hdGguZmxvb3IoYXZhaWxhYmxlICogMC40NSkpO1xuICAgIGxldCBmcm9udGllclNwZW5kID0gTWF0aC5taW4oNTAsIE1hdGguZmxvb3IoYXZhaWxhYmxlICogMC40NSkpO1xuICAgIGxldCBzZWxlY3RlZFVwZ3JhZGU6ICdjYXJnbycgfCAnZGlwbG9tYWN5JyB8ICdodWxsJyA9ICdjYXJnbyc7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzZWFsLWJhZGdlXCI+SW1wZXJpYWwgQ291cnQgQ291bmNpbDwvc3Bhbj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJwb3JjZWxhaW4tdGl0bGVcIiBzdHlsZT1cIm1hcmdpbi10b3A6NnB4O1wiPkFubnVhbCBTaWx2ZXIgQnVkZ2V0IChWb3lhZ2UgJHtuZXh0Vm95YWdlTnVtYmVyfSk8L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MCAwIDhweDtcIj5cbiAgICAgICAgICBUaGUgTWluZyBDb3VydCBncmFudGVkIDxzdHJvbmc+KyR7dkRlZi5zaWx2ZXJHcmFudH0gU2lsdmVyPC9zdHJvbmc+IChUcmVhc3VyeTogPHN0cm9uZz4ke3N0YXRlLnNpbHZlcn0gU2lsdmVyPC9zdHJvbmc+KS5cbiAgICAgICAgICBOb3J0aGVybiBzdGVwcGUgcHJlc3N1cmUgd2lsbCByZWR1Y2UgRnJvbnRpZXIgRGVmZW5zZSBieSA8c3Ryb25nPi0ke3ZEZWYuZnJvbnRpZXJEcmFpbn0lPC9zdHJvbmc+IHRoaXMgY3ljbGUuXG4gICAgICAgICAgU3BsaXQgeW91ciBidWRnZXQgd2lzZWx5IGJldHdlZW4gdGhlIDxzdHJvbmc+VHJlYXN1cmUgRmxlZXQ8L3N0cm9uZz4gYW5kIDxzdHJvbmc+R3JlYXQgV2FsbCBHYXJyaXNvbnM8L3N0cm9uZz4hXG4gICAgICAgIDwvcD5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiYnVkZ2V0LXJvd1wiIHN0eWxlPVwibWFyZ2luLWJvdHRvbTo4cHg7XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJ1ZGdldC1yb3ctdG9wXCI+XG4gICAgICAgICAgICA8c3Bhbj5Ob3J0aGVybi1Gcm9udGllciBEZWZlbnNlIChHcmVhdCBXYWxsKTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwibGJsLWZyb250aWVyLXNwZW5kXCI+JHtmcm9udGllclNwZW5kfSBTaWx2ZXIgKCske01hdGgucm91bmQoZnJvbnRpZXJTcGVuZCAqIDAuNDUpfSUgRGVmZW5zZSk8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGlucHV0IGlkPVwicm5nLWZyb250aWVyXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIiR7TWF0aC5tYXgoMCwgc3RhdGUuc2lsdmVyKX1cIiBzdGVwPVwiNVwiIHZhbHVlPVwiJHtmcm9udGllclNwZW5kfVwiIC8+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJidWRnZXQtcm93XCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjhweDtcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnVkZ2V0LXJvdy10b3BcIj5cbiAgICAgICAgICAgIDxzcGFuPk1hcml0aW1lIEZsZWV0IEludmVzdG1lbnQ8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cImxibC1mbGVldC1zcGVuZFwiPiR7ZmxlZXRTcGVuZH0gU2lsdmVyPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxpbnB1dCBpZD1cInJuZy1mbGVldFwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIke01hdGgubWF4KDAsIHN0YXRlLnNpbHZlcil9XCIgc3RlcD1cIjVcIiB2YWx1ZT1cIiR7ZmxlZXRTcGVuZH1cIiAvPlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7ZmxleC13cmFwOndyYXA7Z2FwOjZweDttYXJnaW4tdG9wOjRweDtcIj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuIGJ0bi1zbVwiIGlkPVwidXBnLWNhcmdvXCI+KzEgTWF4IENhcmdvIEhvbGQ8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuIGJ0bi1vdXRsaW5lIGJ0bi1zbVwiIGlkPVwidXBnLWRpcGxvbWFjeVwiPis1IEdpZnQgUHJlc3RpZ2U8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuIGJ0bi1vdXRsaW5lIGJ0bi1zbVwiIGlkPVwidXBnLWh1bGxcIj5GdWxsIEh1bGwgUmVmaXQ8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImhpc3RvcnktYm94XCIgaWQ9XCJsYmwtYnVkZ2V0LXN1bW1hcnlcIj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWJ1ZGdldC10YXhcIiBjbGFzcz1cImJ0biBidG4tdmVybWlsaW9uXCI+RW1lcmdlbmN5IFRheCAoKzc1IFNpbHZlcik8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1idWRnZXQtY29uZmlybVwiIGNsYXNzPVwiYnRuIGJ0bi1nb2xkXCI+QXBwcm92ZSBCdWRnZXQgJmFtcDsgTGF1bmNoIFZveWFnZSAke25leHRWb3lhZ2VOdW1iZXJ9PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGNvbnN0IHJuZ0Zyb250aWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JuZy1mcm9udGllcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgY29uc3Qgcm5nRmxlZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm5nLWZsZWV0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICBjb25zdCBsYmxGcm9udGllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtZnJvbnRpZXItc3BlbmQnKSE7XG4gICAgY29uc3QgbGJsRmxlZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLWZsZWV0LXNwZW5kJykhO1xuICAgIGNvbnN0IGxibFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLWJ1ZGdldC1zdW1tYXJ5JykhO1xuICAgIGNvbnN0IGJ0bkNvbmZpcm0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJ1ZGdldC1jb25maXJtJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICBjb25zdCB1cGdCdXR0b25zOiBSZWNvcmQ8J2NhcmdvJyB8ICdkaXBsb21hY3knIHwgJ2h1bGwnLCBIVE1MQnV0dG9uRWxlbWVudD4gPSB7XG4gICAgICBjYXJnbzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZy1jYXJnbycpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgICAgZGlwbG9tYWN5OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBnLWRpcGxvbWFjeScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgICAgaHVsbDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZy1odWxsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgfTtcblxuICAgIGNvbnN0IHJlZnJlc2ggPSAoKSA9PiB7XG4gICAgICBmcm9udGllclNwZW5kID0gcGFyc2VJbnQocm5nRnJvbnRpZXIudmFsdWUsIDEwKTtcbiAgICAgIGZsZWV0U3BlbmQgPSBwYXJzZUludChybmdGbGVldC52YWx1ZSwgMTApO1xuICAgICAgY29uc3QgdG90YWwgPSBmcm9udGllclNwZW5kICsgZmxlZXRTcGVuZDtcbiAgICAgIGNvbnN0IHJlbWFpbmluZyA9IHN0YXRlLnNpbHZlciAtIHRvdGFsO1xuICAgICAgY29uc3QgZnJvbnRpZXJHYWluID0gTWF0aC5yb3VuZChmcm9udGllclNwZW5kICogMC40NSk7XG4gICAgICBjb25zdCBwcm9qZWN0ZWRGcm9udGllciA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoMCwgc3RhdGUuZnJvbnRpZXIgLSB2RGVmLmZyb250aWVyRHJhaW4gKyBmcm9udGllckdhaW4pKTtcblxuICAgICAgbGJsRnJvbnRpZXIudGV4dENvbnRlbnQgPSBgJHtmcm9udGllclNwZW5kfSBTaWx2ZXIgKCske2Zyb250aWVyR2Fpbn0lIERlZmVuc2UpYDtcbiAgICAgIGxibEZsZWV0LnRleHRDb250ZW50ID0gYCR7ZmxlZXRTcGVuZH0gU2lsdmVyICgke2ZsZWV0U3BlbmQgPj0gMzUgPyAnVXBncmFkZSBVbmxvY2tlZCEnIDogJ05lZWQgMzUrIGZvciBVcGdyYWRlJ30pYDtcblxuICAgICAgZm9yIChjb25zdCBbaywgYnRuXSBvZiBPYmplY3QuZW50cmllcyh1cGdCdXR0b25zKSkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYnRuLW91dGxpbmUnLCBrICE9PSBzZWxlY3RlZFVwZ3JhZGUpO1xuICAgICAgfVxuXG4gICAgICBpZiAocmVtYWluaW5nIDwgMCkge1xuICAgICAgICBsYmxTdW1tYXJ5LmlubmVySFRNTCA9IGA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tdmVybWlsaW9uKTtcIj5PdmVyIGJ1ZGdldCBieSAkey1yZW1haW5pbmd9IFNpbHZlciE8L3N0cm9uZz4gTG93ZXIgYSBzbGlkZXIgb3IgbGV2eSBFbWVyZ2VuY3kgVGF4LmA7XG4gICAgICAgIGJ0bkNvbmZpcm0uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbGJsU3VtbWFyeS5pbm5lckhUTUwgPSBgUmVtYWluaW5nIFRyZWFzdXJ5OiA8c3Ryb25nPiR7cmVtYWluaW5nfSBTaWx2ZXI8L3N0cm9uZz4gJm5ic3A7fCZuYnNwOyBQcm9qZWN0ZWQgRnJvbnRpZXIgRGVmZW5zZTogPHN0cm9uZz4ke3Byb2plY3RlZEZyb250aWVyfSU8L3N0cm9uZz5gO1xuICAgICAgICBidG5Db25maXJtLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfTtcblxuICAgIHJuZ0Zyb250aWVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgcmVmcmVzaCk7XG4gICAgcm5nRmxlZXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCByZWZyZXNoKTtcblxuICAgIChbJ2NhcmdvJywgJ2RpcGxvbWFjeScsICdodWxsJ10gYXMgY29uc3QpLmZvckVhY2goKGspID0+IHtcbiAgICAgIHVwZ0J1dHRvbnNba10uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ2NvbXBhc3NfY2xpY2snKTtcbiAgICAgICAgc2VsZWN0ZWRVcGdyYWRlID0gaztcbiAgICAgICAgcmVmcmVzaCgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJ1ZGdldC10YXgnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uTGV2eVRheCgpO1xuICAgICAgaWYgKHRoaXMubGFzdFN0YXRlKSB7XG4gICAgICAgIHRoaXMuc2hvd0J1ZGdldE1vZGFsKHRoaXMubGFzdFN0YXRlLCBuZXh0Vm95YWdlTnVtYmVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGJ0bkNvbmZpcm0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdzZWFsX3N0YW1wJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2Iub25BcHBseUJ1ZGdldChmbGVldFNwZW5kLCBmcm9udGllclNwZW5kLCBzZWxlY3RlZFVwZ3JhZGUpO1xuICAgIH0pO1xuXG4gICAgcmVmcmVzaCgpO1xuICB9XG5cbiAgcHVibGljIHNob3dUYXhNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGF0ZSA9IHRoaXMubGFzdFN0YXRlO1xuICAgIGlmICghc3RhdGUpIHJldHVybjtcbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzZWFsLWJhZGdlXCI+SW1wZXJpYWwgVHJlYXN1cnkgQWN0aW9uPC9zcGFuPlxuICAgICAgICAgIDxoMiBjbGFzcz1cInBvcmNlbGFpbi10aXRsZVwiIHN0eWxlPVwibWFyZ2luLXRvcDo2cHg7XCI+RW1lcmdlbmN5IEFncmljdWx0dXJhbCBUYXhhdGlvbjwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbjowIDAgMTBweDtcIj5cbiAgICAgICAgICBMZXZ5IGFuIGVtZXJnZW5jeSBzaWx2ZXIgdGF4IG9uIE1pbmcgZmFybWluZyBwcm92aW5jZXMgdG8gcmVmaWxsIHRoZSBpbXBlcmlhbCB0cmVhc3VyeS5cbiAgICAgICAgPC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaGlzdG9yeS1ib3hcIj5cbiAgICAgICAgICA8c3Ryb25nPkVmZmVjdDo8L3N0cm9uZz4gKzc1IFNpbHZlciBUcmVhc3VyeSAmbmJzcDt8Jm5ic3A7IDxzdHJvbmcgc3R5bGU9XCJjb2xvcjp2YXIoLS12ZXJtaWxpb24pO1wiPi0xOCUgUHVibGljIEhhcHBpbmVzczwvc3Ryb25nPjxici8+XG4gICAgICAgICAgQ3VycmVudCBIYXBwaW5lc3M6IDxzdHJvbmc+JHtzdGF0ZS5oYXBwaW5lc3N9JTwvc3Ryb25nPiAoSWYgSGFwcGluZXNzIHJlYWNoZXMgMCUsIHdpZGVzcHJlYWQgdW5yZXN0IGhhbHRzIHRoZSBUcmVhc3VyZSBGbGVldC4pXG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tdGF4LWNhbmNlbFwiIGNsYXNzPVwiYnRuIGJ0bi1vdXRsaW5lXCI+Q2FuY2VsPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tdGF4LWNvbmZpcm1cIiBjbGFzcz1cImJ0biBidG4tdmVybWlsaW9uXCI+Q29sbGVjdCBFbWVyZ2VuY3kgVGF4PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRheC1jYW5jZWwnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjb21wYXNzX2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRheC1jb25maXJtJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uTGV2eVRheCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dSZWJlbGxpb25Nb2RhbChzdGF0ZTogR2FtZVN0YXRlLCBwb3J0SWQ6IFBvcnRJZCk6IHZvaWQge1xuICAgIGNvbnN0IHBvcnQgPSBQT1JUU1twb3J0SWRdO1xuICAgIGNvbnN0IGNhbk1lZGlhdGUgPSBzdGF0ZS5jYXJnbyA+PSAxICYmIHN0YXRlLnNpbHZlciA+PSAxMDtcbiAgICBjb25zdCBjYW5XYWl0ID0gc3RhdGUuc2lsdmVyID49IDE1O1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2VhbC1iYWRnZVwiPlBvcnQgVW5yZXN0IEFsZXJ0PC9zcGFuPlxuICAgICAgICAgIDxoMiBjbGFzcz1cInBvcmNlbGFpbi10aXRsZVwiIHN0eWxlPVwibWFyZ2luLXRvcDo2cHg7XCI+UmViZWxsaW9uIGF0ICR7cG9ydC5uYW1lfSE8L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MCAwIDEwcHg7XCI+XG4gICAgICAgICAgTG9jYWwgZmFjdGlvbiBkaXNwdXRlcyBoYXZlIHRlbXBvcmFyaWx5IGNsb3NlZCB0aGUgaGFyYm9yIGF0IDxzdHJvbmc+JHtwb3J0Lm5hbWV9PC9zdHJvbmc+LlxuICAgICAgICAgIENob29zZSBob3cgdGhlIE1pbmcgVHJlYXN1cmUgRmxlZXQgcmVzcG9uZHM6XG4gICAgICAgIDwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImFjdGlvbi1ncmlkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1jYXJkXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8aDM+RGlwbG9tYXRpYyBNZWRpYXRpb248L2gzPlxuICAgICAgICAgICAgICA8cD5PZmZlciBpbXBlcmlhbCBnaWZ0cyAoPHN0cm9uZz4xIENhcmdvICZhbXA7IDEwIFNpbHZlcjwvc3Ryb25nPikgdG8gYnJva2VyIHBlYWNlLiBSZW9wZW5zIGhhcmJvciAmYW1wOyBlYXJucyA8c3Ryb25nPisxMiBQcmVzdGlnZTwvc3Ryb25nPi48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmViLW1lZGlhdGVcIiBjbGFzcz1cImJ0biBidG4tZ29sZFwiICR7Y2FuTWVkaWF0ZSA/ICcnIDogJ2Rpc2FibGVkJ30+TWVkaWF0ZSBQZWFjZTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtY2FyZFwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGgzPldhaXQgT3V0IFVucmVzdDwvaDM+XG4gICAgICAgICAgICAgIDxwPkFuY2hvciBvZmZzaG9yZSB1bnRpbCBvcmRlciByZXR1cm5zLiBDb3N0cyA8c3Ryb25nPjE1IFNpbHZlcjwvc3Ryb25nPiB1cGtlZXAgYW5kIDxzdHJvbmc+LTUlIEZyb250aWVyPC9zdHJvbmc+IHRpbWUgcHJlc3N1cmUuPC9wPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXJlYi13YWl0XCIgY2xhc3M9XCJidG4gYnRuLW91dGxpbmVcIiAke2NhbldhaXQgPyAnJyA6ICdkaXNhYmxlZCd9PldhaXQgT2Zmc2hvcmU8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxoMz5SZXJvdXRlIEZsZWV0PC9oMz5cbiAgICAgICAgICAgICAgPHA+TGVhdmUgJHtwb3J0Lm5hbWV9IGNsb3NlZCBmb3Igbm93IGFuZCBzYWlsIHRvIGFub3RoZXIgcG9ydCBhbG9uZyB0aGUgSW5kaWFuIE9jZWFuLjwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1yZWItcmVyb3V0ZVwiIGNsYXNzPVwiYnRuXCI+UmVyb3V0ZTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWItbWVkaWF0ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYi5vblJlc29sdmVSZWJlbGxpb24ocG9ydElkLCAnbWVkaWF0ZScpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmViLXdhaXQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2Iub25SZXNvbHZlUmViZWxsaW9uKHBvcnRJZCwgJ3dhaXQnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlYi1yZXJvdXRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY29tcGFzc19jbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uUmVzb2x2ZVJlYmVsbGlvbihwb3J0SWQsICdyZXJvdXRlJyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd01vbnNvb25NaW5pZ2FtZShkZXN0UG9ydDogUG9ydElkKTogdm9pZCB7XG4gICAgc291bmQucGxheVNmeCgnc3Rvcm1fdGh1bmRlcicpO1xuXG4gICAgLy8gR2VuZXJhdGUgNCB3ZWxsLXNwYWNlZCBzdGFyIGNvb3JkaW5hdGVzIChwZXJjZW50YWdlKVxuICAgIGNvbnN0IG5vZGVzID0gW1xuICAgICAgeyBpZDogMSwgeDogMTYgKyBNYXRoLnJhbmRvbSgpICogMTIsIHk6IDI0ICsgTWF0aC5yYW5kb20oKSAqIDUyIH0sXG4gICAgICB7IGlkOiAyLCB4OiAzOCArIE1hdGgucmFuZG9tKCkgKiAxMiwgeTogMjAgKyBNYXRoLnJhbmRvbSgpICogNTYgfSxcbiAgICAgIHsgaWQ6IDMsIHg6IDYwICsgTWF0aC5yYW5kb20oKSAqIDEyLCB5OiAyMiArIE1hdGgucmFuZG9tKCkgKiA1NCB9LFxuICAgICAgeyBpZDogNCwgeDogODAgKyBNYXRoLnJhbmRvbSgpICogMTAsIHk6IDI0ICsgTWF0aC5yYW5kb20oKSAqIDUyIH0sXG4gICAgXTtcblxuICAgIGxldCBuZXh0RXhwZWN0ZWQgPSAxO1xuICAgIGxldCBzdG9ybVByb2dyZXNzID0gMDtcbiAgICBjb25zdCBtYXhTZWNvbmRzID0gMTY7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzZWFsLWJhZGdlXCI+TW9uc29vbiBTdG9ybSBBaGVhZCE8L3NwYW4+XG4gICAgICAgICAgPGgyIGNsYXNzPVwicG9yY2VsYWluLXRpdGxlXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjZweDtcIj5TdGFyLUNoYXJ0IENvbnN0ZWxsYXRpb24gTmF2aWdhdGlvbjwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbjowIDAgOHB4O1wiPlxuICAgICAgICAgIEhlYXZ5IG1vbnNvb24gZ2FsZXMgYmxvY2sgdGhlIHNlYSBsYW5lIHRvIDxzdHJvbmc+JHtQT1JUU1tkZXN0UG9ydF0ubmFtZX08L3N0cm9uZz4hXG4gICAgICAgICAgVGFwIHRoZSBnbG93aW5nIHN0YXJzIGluIG9yZGVyIDxzdHJvbmc+MSBcdTIxOTIgMiBcdTIxOTIgMyBcdTIxOTIgNDwvc3Ryb25nPiB0byBsb2NrIHlvdXIgbWFnbmV0aWMgY29tcGFzcyBiZWFyaW5nIGJlZm9yZSB0aGUgc3Rvcm0gZ2F1Z2UgZmlsbHMhXG4gICAgICAgIDwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vbnNvb24tY2FudmFzLXdyYXBcIiBpZD1cIm1vbnNvb24tZmllbGRcIj5cbiAgICAgICAgICA8c3ZnIGlkPVwibW9uc29vbi1zdmdcIiB2aWV3Qm94PVwiMCAwIDEwMCAxMDBcIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPVwibm9uZVwiPjwvc3ZnPlxuICAgICAgICAgICR7bm9kZXNcbiAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgIChuKSA9PlxuICAgICAgICAgICAgICAgIGA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInN0YXItbm9kZSAke24uaWQgPT09IDEgPyAnbmV4dCcgOiAnJ31cIiBkYXRhLXN0YXI9XCIke24uaWR9XCIgc3R5bGU9XCJsZWZ0OiR7bi54fSU7dG9wOiR7bi55fSU7XCI+JHtuLmlkfTwvYnV0dG9uPmBcbiAgICAgICAgICAgIClcbiAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjEwcHg7XCI+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2Vlbjtmb250LXNpemU6MTJweDttYXJnaW4tYm90dG9tOjRweDtcIj5cbiAgICAgICAgICAgIDxzcGFuPk1vbnNvb24gR2FsZSBJbnRlbnNpdHk8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cInN0b3JtLXBjdFwiPjAlPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdG9ybS1iYXItdHJhY2tcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdG9ybS1iYXItZmlsbFwiIGlkPVwic3Rvcm0tZmlsbFwiPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgY29uc3Qgc3ZnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vbnNvb24tc3ZnJykhO1xuICAgIGNvbnN0IGZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Rvcm0tZmlsbCcpITtcbiAgICBjb25zdCBwY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Rvcm0tcGN0JykhO1xuICAgIGNvbnN0IHN0YXJCdG5zID0gQXJyYXkuZnJvbSh0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yQWxsKCcuc3Rhci1ub2RlJykpIGFzIEhUTUxCdXR0b25FbGVtZW50W107XG5cbiAgICBjb25zdCBmaW5pc2ggPSAoc3VjY2VzczogYm9vbGVhbikgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uTW9uc29vblJlc3VsdChzdWNjZXNzKTtcbiAgICB9O1xuXG4gICAgY29uc3QgcmVkcmF3TGluZXMgPSAoKSA9PiB7XG4gICAgICBsZXQgbGluZXMgPSAnJztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbmV4dEV4cGVjdGVkIC0gMjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSBub2Rlc1tpXTtcbiAgICAgICAgY29uc3QgYiA9IG5vZGVzW2kgKyAxXTtcbiAgICAgICAgbGluZXMgKz0gYDxsaW5lIHgxPVwiJHthLnh9XCIgeTE9XCIke2EueX1cIiB4Mj1cIiR7Yi54fVwiIHkyPVwiJHtiLnl9XCIgc3Ryb2tlPVwiI0U4Qzc3NVwiIHN0cm9rZS13aWR0aD1cIjEuM1wiIHN0cm9rZS1kYXNoYXJyYXk9XCIyLjUgMS41XCIgLz5gO1xuICAgICAgfVxuICAgICAgc3ZnLmlubmVySFRNTCA9IGxpbmVzO1xuICAgIH07XG5cbiAgICBzdGFyQnRucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgbnVtID0gcGFyc2VJbnQoYnRuLmRhdGFzZXQuc3RhciB8fCAnMCcsIDEwKTtcbiAgICAgICAgaWYgKG51bSA9PT0gbmV4dEV4cGVjdGVkKSB7XG4gICAgICAgICAgc291bmQucGxheVNmeCgnY29uc3RlbGxhdGlvbl9jaGltZScpO1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCduZXh0Jyk7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2RvbmUnKTtcbiAgICAgICAgICBuZXh0RXhwZWN0ZWQrKztcbiAgICAgICAgICByZWRyYXdMaW5lcygpO1xuICAgICAgICAgIGlmIChuZXh0RXhwZWN0ZWQgPiA0KSB7XG4gICAgICAgICAgICBmaW5pc2godHJ1ZSk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN0IG5leHRCdG4gPSBzdGFyQnRucy5maW5kKChiKSA9PiBwYXJzZUludChiLmRhdGFzZXQuc3RhciB8fCAnMCcsIDEwKSA9PT0gbmV4dEV4cGVjdGVkKTtcbiAgICAgICAgICBuZXh0QnRuPy5jbGFzc0xpc3QuYWRkKCduZXh0Jyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gV3Jvbmcgc3RhciBudWRnZXMgc3Rvcm0gZ2F1Z2Ugc2xpZ2h0bHlcbiAgICAgICAgICBzb3VuZC5wbGF5U2Z4KCdjb21wYXNzX2NsaWNrJywgMC40NSk7XG4gICAgICAgICAgc3Rvcm1Qcm9ncmVzcyA9IE1hdGgubWluKDEwMCwgc3Rvcm1Qcm9ncmVzcyArIDgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9uc29vbkludGVydmFsID0gd2luZG93LnNldEludGVydmFsKCgpID0+IHtcbiAgICAgIHN0b3JtUHJvZ3Jlc3MgKz0gKDEwMCAvIG1heFNlY29uZHMpICogMC4xO1xuICAgICAgZmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgc3Rvcm1Qcm9ncmVzcyl9JWA7XG4gICAgICBwY3QudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc3Rvcm1Qcm9ncmVzcykpfSVgO1xuICAgICAgaWYgKHN0b3JtUHJvZ3Jlc3MgPj0gMTAwKSB7XG4gICAgICAgIGZpbmlzaChmYWxzZSk7XG4gICAgICB9XG4gICAgfSwgMTAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2xvc3NhcnlNb2RhbChjb2xsZWN0ZWQ6IFRyaWJ1dGVJZFtdKTogdm9pZCB7XG4gICAgY29uc3QgdHJpYnV0ZXNIdG1sID0gT2JqZWN0LnZhbHVlcyhUUklCVVRFUylcbiAgICAgIC5tYXAoKHQpID0+IHtcbiAgICAgICAgY29uc3QgdW5sb2NrZWQgPSBjb2xsZWN0ZWQuaW5jbHVkZXModC5pZCk7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRyaWJ1dGUtY2FyZFwiIHN0eWxlPVwib3BhY2l0eToke3VubG9ja2VkID8gMSA6IDAuNDh9O1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRyaWJ1dGUtaWNvbi1mcmFtZVwiIHN0eWxlPVwid2lkdGg6NTJweDtoZWlnaHQ6NTJweDtiYWNrZ3JvdW5kLXBvc2l0aW9uOiR7KHQuZnJhbWVJbmRleCAqIDEwMCkgLyAzfSUgMCU7XCI+PC9kaXY+XG4gICAgICAgICAgICA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tY29iYWx0LWRhcmspO1wiPiR7dC5uYW1lfTwvc3Ryb25nPlxuICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjp2YXIoLS1pbmstbXV0ZWQpO1wiPiR7dW5sb2NrZWQgPyAnQ29sbGVjdGVkJyA6IGBGcm9tICR7UE9SVFNbdC5vcmlnaW5Qb3J0XS5uYW1lfWB9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IGdsb3NzYXJ5SHRtbCA9IEdMT1NTQVJZLm1hcChcbiAgICAgIChnKSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7Zy50ZXJtfTwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEzcHg7bWFyZ2luLXRvcDoycHg7XCI+JHtnLnNpbXBsZURlZmluaXRpb259PC9kaXY+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTJweDtjb2xvcjp2YXIoLS1pbmstbXV0ZWQpO21hcmdpbi10b3A6MnB4O1wiPjxlbT5IaXN0b3J5OjwvZW0+ICR7Zy5oaXN0b3JpY2FsQ29udGV4dH08L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGBcbiAgICApLmpvaW4oJycpO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2VhbC1iYWRnZVwiPktcdTIwMTMxMiBIaXN0b3JpY2FsIEZpZWxkIEd1aWRlPC9zcGFuPlxuICAgICAgICAgIDxoMiBjbGFzcz1cInBvcmNlbGFpbi10aXRsZVwiIHN0eWxlPVwibWFyZ2luLXRvcDo2cHg7XCI+R2xvc3NhcnkgJmFtcDsgRXhvdGljIFRyaWJ1dGVzPC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtb2RhbC1nbG9zcy1jbG9zZVwiIGNsYXNzPVwiYnRuIGJ0bi1vdXRsaW5lIGJ0bi1zbVwiPkNsb3NlPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIDxoMyBjbGFzcz1cInBvcmNlbGFpbi10aXRsZVwiIHN0eWxlPVwiZm9udC1zaXplOjE2cHg7bWFyZ2luLWJvdHRvbTo4cHg7XCI+RXhvdGljIFRyaWJ1dGVzIENvbGxlY3RlZCAoJHtjb2xsZWN0ZWQubGVuZ3RofS80KTwvaDM+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0cmlidXRlLWdhbGxlcnlcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MTRweDtcIj4ke3RyaWJ1dGVzSHRtbH08L2Rpdj5cbiAgICAgICAgPGgzIGNsYXNzPVwicG9yY2VsYWluLXRpdGxlXCIgc3R5bGU9XCJmb250LXNpemU6MTZweDttYXJnaW4tYm90dG9tOjRweDtcIj5LZXkgTWFyaXRpbWUgJmFtcDsgSGlzdG9yaWNhbCBUZXJtczwvaDM+XG4gICAgICAgIDxkaXY+JHtnbG9zc2FyeUh0bWx9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWdsb3NzLW9rXCIgY2xhc3M9XCJidG4gYnRuLWdvbGRcIj5CYWNrIHRvIENoYXJ0PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGNvbnN0IGNsb3NlID0gKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY29tcGFzc19jbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZ2xvc3MtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWdsb3NzLW9rJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2UpO1xuICB9XG5cbiAgcHVibGljIHNob3dWaWN0b3J5TW9kYWwoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIHNvdW5kLnBsYXlTZngoJ3ZpY3RvcnlfZmFuZmFyZScpO1xuICAgIGNvbnN0IHJhbmsgPVxuICAgICAgc3RhdGUuc2NvcmUgPj0gMzQwXG4gICAgICAgID8gJ0dyYW5kIEltcGVyaWFsIE5hdmlnYXRvcidcbiAgICAgICAgOiBzdGF0ZS5zY29yZSA+PSAyNTBcbiAgICAgICAgICA/ICdNYXN0ZXIgRmxlZXQgUXVhcnRlcm1hc3RlcidcbiAgICAgICAgICA6ICdSZXNvbHV0ZSBWb3lhZ2luZyBPZmZpY2VyJztcblxuICAgIGNvbnN0IHRyaWJ1dGVzSHRtbCA9XG4gICAgICBzdGF0ZS5jb2xsZWN0ZWRUcmlidXRlcy5sZW5ndGggPiAwXG4gICAgICAgID8gc3RhdGUuY29sbGVjdGVkVHJpYnV0ZXNcbiAgICAgICAgICAgIC5tYXAoKGlkKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IHQgPSBUUklCVVRFU1tpZF07XG4gICAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRyaWJ1dGUtY2FyZFwiPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRyaWJ1dGUtaWNvbi1mcmFtZVwiIHN0eWxlPVwid2lkdGg6NTJweDtoZWlnaHQ6NTJweDtiYWNrZ3JvdW5kLXBvc2l0aW9uOiR7KHQuZnJhbWVJbmRleCAqIDEwMCkgLyAzfSUgMCU7XCI+PC9kaXY+XG4gICAgICAgICAgICAgICAgICA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tY29iYWx0LWRhcmspO1wiPiR7dC5uYW1lfTwvc3Ryb25nPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgfSlcbiAgICAgICAgICAgIC5qb2luKCcnKVxuICAgICAgICA6ICc8cCBzdHlsZT1cImZvbnQtc2l6ZToxM3B4O2NvbG9yOnZhcigtLWluay1tdXRlZCk7XCI+Tm8gZXhvdGljIHRyaWJ1dGVzIGNvbGxlY3RlZCB0aGlzIHJ1bi48L3A+JztcblxuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNlYWwtYmFkZ2VcIj5BbGwgNyBIaXN0b3JpYyBWb3lhZ2VzIENvbXBsZXRlITwvc3Bhbj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJwb3JjZWxhaW4tdGl0bGVcIiBzdHlsZT1cIm1hcmdpbi10b3A6NnB4O1wiPkdyYW5kIE1hcml0aW1lIExlZ2FjeTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbjowIDAgMTBweDtcIj5cbiAgICAgICAgICBDb25ncmF0dWxhdGlvbnMsIFF1YXJ0ZXJtYXN0ZXIhIEJldHdlZW4gMTQwNSBhbmQgMTQzMywgeW91IGd1aWRlZCBBZG1pcmFsIFpoZW5nIEhlJ3NcbiAgICAgICAgICBuaW5lLW1hc3RlZCBUcmVhc3VyZSBGbGVldCBhY3Jvc3MgdGhlIEluZGlhbiBPY2VhbiB0aHJvdWdoIGRpcGxvbWF0aWMgZ2lmdC1leGNoYW5nZSxcbiAgICAgICAgICBtb25zb29uIHN0YXItY2hhcnRzLCBhbmQgY2FyZWZ1bCBpbXBlcmlhbCBidWRnZXRpbmcuXG4gICAgICAgIDwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImhpc3RvcnktYm94XCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjEwcHg7XCI+XG4gICAgICAgICAgPHN0cm9uZz5RdWFydGVybWFzdGVyIFJhbms6PC9zdHJvbmc+ICR7cmFua308YnIvPlxuICAgICAgICAgIDxzdHJvbmc+RmluYWwgTGVnYWN5IFNjb3JlOjwvc3Ryb25nPiAke3N0YXRlLnNjb3JlfSAmbmJzcDt8Jm5ic3A7IDxzdHJvbmc+QmVzdCBTY29yZTo8L3N0cm9uZz4gJHtzdGF0ZS5iZXN0U2NvcmV9PGJyLz5cbiAgICAgICAgICA8c3Ryb25nPkNvdXJ0IFByZXN0aWdlOjwvc3Ryb25nPiAke3N0YXRlLnByZXN0aWdlfSAmbmJzcDt8Jm5ic3A7IDxzdHJvbmc+SGFwcGluZXNzOjwvc3Ryb25nPiAke3N0YXRlLmhhcHBpbmVzc30lICZuYnNwO3wmbmJzcDsgPHN0cm9uZz5Gcm9udGllcjo8L3N0cm9uZz4gJHtzdGF0ZS5mcm9udGllcn0lXG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8aDMgY2xhc3M9XCJwb3JjZWxhaW4tdGl0bGVcIiBzdHlsZT1cImZvbnQtc2l6ZToxNnB4O21hcmdpbi1ib3R0b206NnB4O1wiPkV4b3RpYyBUcmlidXRlcyBQcmVzZW50ZWQgdG8gdGhlIE1pbmcgQ291cnQ8L2gzPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHJpYnV0ZS1nYWxsZXJ5XCI+JHt0cmlidXRlc0h0bWx9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi12aWN0b3J5LXJlcGxheVwiIGNsYXNzPVwiYnRuIGJ0bi1nb2xkXCI+UGxheSBBZ2FpbjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZpY3RvcnktcmVwbGF5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnc2VhbF9zdGFtcCcpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uUmVzdGFydCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dHYW1lT3Zlck1vZGFsKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICBzb3VuZC5wbGF5U2Z4KCdyZWJlbGxpb25faG9ybicpO1xuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNlYWwtYmFkZ2VcIj5FeHBlZGl0aW9uIEhhbHRlZDwvc3Bhbj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJwb3JjZWxhaW4tdGl0bGVcIiBzdHlsZT1cIm1hcmdpbi10b3A6NnB4O1wiPkltcGVyaWFsIENvdXJ0IERlYnJpZWY8L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MCAwIDEwcHg7XCI+PHN0cm9uZz4ke3N0YXRlLmdhbWVPdmVyUmVhc29ufTwvc3Ryb25nPjwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImhpc3RvcnktYm94XCI+XG4gICAgICAgICAgPHN0cm9uZz5IaXN0b3JpY2FsIENvbm5lY3Rpb246PC9zdHJvbmc+IEluIHJlYWwgaGlzdG9yeSwgdGhlIE1pbmcgQ291cnQgZXZlbnR1YWxseSBlbmRlZCB0aGVcbiAgICAgICAgICBUcmVhc3VyZSBWb3lhZ2VzIGFmdGVyIDE0MzMgYmVjYXVzZSBkZWZlbmRpbmcgdGhlIG5vcnRoZXJuIGZyb250aWVyIGFuZCBmdW5kaW5nIGRvbWVzdGljXG4gICAgICAgICAgbmVlZHMgZ3JldyBtb3JlIGV4cGVuc2l2ZSB0aGFuIG92ZXJzZWFzIGRpcGxvbWFjeS4gQmFsYW5jaW5nIHRyYWRlLCBwdWJsaWMgaGFwcGluZXNzLCBhbmRcbiAgICAgICAgICBkZWZlbnNlIHdhcyB0aGUgY2VudHJhbCBjaGFsbGVuZ2Ugb2YgdGhlIGVyYSFcbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjEwcHggMCAwO2ZvbnQtc2l6ZToxM3B4O2NvbG9yOnZhcigtLWluay1tdXRlZCk7XCI+XG4gICAgICAgICAgUmVhY2hlZCA8c3Ryb25nPlZveWFnZSAke3N0YXRlLnZveWFnZX0vNzwvc3Ryb25nPiAmbmJzcDt8Jm5ic3A7IENvdXJ0IFByZXN0aWdlOiA8c3Ryb25nPiR7c3RhdGUucHJlc3RpZ2V9PC9zdHJvbmc+ICZuYnNwO3wmbmJzcDsgU2NvcmU6IDxzdHJvbmc+JHtzdGF0ZS5zY29yZX08L3N0cm9uZz5cbiAgICAgICAgPC9wPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tZ2FtZW92ZXItcmVwbGF5XCIgY2xhc3M9XCJidG4gYnRuLWdvbGRcIj5QbGF5IEFnYWluPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2FtZW92ZXItcmVwbGF5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnc2VhbF9zdGFtcCcpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uUmVzdGFydCgpO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxHQUFHLFFBQVE7QUFFM0QsZUFBTztBQUFBLE1BQ1Q7QUFTQSxlQUFTLFdBQVcsU0FBUyxLQUFLO0FBQ2hDLFlBQUksRUFBRSxRQUFRLGlCQUFpQixFQUFHLFNBQVEsVUFBVSxJQUFJLE9BQU87QUFBQSxZQUMxRCxRQUFPLFFBQVEsUUFBUSxHQUFHO0FBQUEsTUFDakM7QUFTQSxlQUFTQSxnQkFBZTtBQUN0QixhQUFLLFVBQVUsSUFBSSxPQUFPO0FBQzFCLGFBQUssZUFBZTtBQUFBLE1BQ3RCO0FBU0EsTUFBQUEsY0FBYSxVQUFVLGFBQWEsU0FBUyxhQUFhO0FBQ3hELFlBQUksUUFBUSxDQUFDLEdBQ1QsUUFDQTtBQUVKLFlBQUksS0FBSyxpQkFBaUIsRUFBRyxRQUFPO0FBRXBDLGFBQUssUUFBUyxTQUFTLEtBQUssU0FBVTtBQUNwQyxjQUFJLElBQUksS0FBSyxRQUFRLElBQUksRUFBRyxPQUFNLEtBQUssU0FBUyxLQUFLLE1BQU0sQ0FBQyxJQUFJLElBQUk7QUFBQSxRQUN0RTtBQUVBLFlBQUksT0FBTyx1QkFBdUI7QUFDaEMsaUJBQU8sTUFBTSxPQUFPLE9BQU8sc0JBQXNCLE1BQU0sQ0FBQztBQUFBLFFBQzFEO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFTQSxNQUFBQSxjQUFhLFVBQVUsWUFBWSxTQUFTLFVBQVUsT0FBTztBQUMzRCxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVEsT0FDaEMsV0FBVyxLQUFLLFFBQVEsR0FBRztBQUUvQixZQUFJLENBQUMsU0FBVSxRQUFPLENBQUM7QUFDdkIsWUFBSSxTQUFTLEdBQUksUUFBTyxDQUFDLFNBQVMsRUFBRTtBQUVwQyxpQkFBUyxJQUFJLEdBQUcsSUFBSSxTQUFTLFFBQVEsS0FBSyxJQUFJLE1BQU0sQ0FBQyxHQUFHLElBQUksR0FBRyxLQUFLO0FBQ2xFLGFBQUcsQ0FBQyxJQUFJLFNBQVMsQ0FBQyxFQUFFO0FBQUEsUUFDdEI7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxnQkFBZ0IsU0FBUyxjQUFjLE9BQU87QUFDbkUsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRLE9BQ2hDLFlBQVksS0FBSyxRQUFRLEdBQUc7QUFFaEMsWUFBSSxDQUFDLFVBQVcsUUFBTztBQUN2QixZQUFJLFVBQVUsR0FBSSxRQUFPO0FBQ3pCLGVBQU8sVUFBVTtBQUFBLE1BQ25CO0FBU0EsTUFBQUEsY0FBYSxVQUFVLE9BQU8sU0FBUyxLQUFLLE9BQU8sSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJO0FBQ3JFLFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsS0FBSyxRQUFRLEdBQUcsRUFBRyxRQUFPO0FBRS9CLFlBQUksWUFBWSxLQUFLLFFBQVEsR0FBRyxHQUM1QixNQUFNLFVBQVUsUUFDaEIsTUFDQTtBQUVKLFlBQUksVUFBVSxJQUFJO0FBQ2hCLGNBQUksVUFBVSxLQUFNLE1BQUssZUFBZSxPQUFPLFVBQVUsSUFBSSxRQUFXLElBQUk7QUFFNUUsa0JBQVEsS0FBSztBQUFBLFlBQ1gsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsT0FBTyxHQUFHO0FBQUEsWUFDckQsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxFQUFFLEdBQUc7QUFBQSxZQUN6RCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDN0QsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDakUsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUNyRSxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUEsVUFDM0U7QUFFQSxlQUFLLElBQUksR0FBRyxPQUFPLElBQUksTUFBTSxNQUFLLENBQUMsR0FBRyxJQUFJLEtBQUssS0FBSztBQUNsRCxpQkFBSyxJQUFJLENBQUMsSUFBSSxVQUFVLENBQUM7QUFBQSxVQUMzQjtBQUVBLG9CQUFVLEdBQUcsTUFBTSxVQUFVLFNBQVMsSUFBSTtBQUFBLFFBQzVDLE9BQU87QUFDTCxjQUFJLFNBQVMsVUFBVSxRQUNuQjtBQUVKLGVBQUssSUFBSSxHQUFHLElBQUksUUFBUSxLQUFLO0FBQzNCLGdCQUFJLFVBQVUsQ0FBQyxFQUFFLEtBQU0sTUFBSyxlQUFlLE9BQU8sVUFBVSxDQUFDLEVBQUUsSUFBSSxRQUFXLElBQUk7QUFFbEYsb0JBQVEsS0FBSztBQUFBLGNBQ1gsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsT0FBTztBQUFHO0FBQUEsY0FDcEQsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBQUc7QUFBQSxjQUN4RCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUksRUFBRTtBQUFHO0FBQUEsY0FDNUQsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxJQUFJLElBQUksRUFBRTtBQUFHO0FBQUEsY0FDaEU7QUFDRSxvQkFBSSxDQUFDLEtBQU0sTUFBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLE1BQU0sTUFBSyxDQUFDLEdBQUcsSUFBSSxLQUFLLEtBQUs7QUFDN0QsdUJBQUssSUFBSSxDQUFDLElBQUksVUFBVSxDQUFDO0FBQUEsZ0JBQzNCO0FBRUEsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsTUFBTSxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUk7QUFBQSxZQUNwRDtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFXQSxNQUFBQSxjQUFhLFVBQVUsS0FBSyxTQUFTLEdBQUcsT0FBTyxJQUFJLFNBQVM7QUFDMUQsZUFBTyxZQUFZLE1BQU0sT0FBTyxJQUFJLFNBQVMsS0FBSztBQUFBLE1BQ3BEO0FBV0EsTUFBQUEsY0FBYSxVQUFVLE9BQU8sU0FBUyxLQUFLLE9BQU8sSUFBSSxTQUFTO0FBQzlELGVBQU8sWUFBWSxNQUFNLE9BQU8sSUFBSSxTQUFTLElBQUk7QUFBQSxNQUNuRDtBQVlBLE1BQUFBLGNBQWEsVUFBVSxpQkFBaUIsU0FBUyxlQUFlLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDeEYsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxLQUFLLFFBQVEsR0FBRyxFQUFHLFFBQU87QUFDL0IsWUFBSSxDQUFDLElBQUk7QUFDUCxxQkFBVyxNQUFNLEdBQUc7QUFDcEIsaUJBQU87QUFBQSxRQUNUO0FBRUEsWUFBSSxZQUFZLEtBQUssUUFBUSxHQUFHO0FBRWhDLFlBQUksVUFBVSxJQUFJO0FBQ2hCLGNBQ0UsVUFBVSxPQUFPLE9BQ2hCLENBQUMsUUFBUSxVQUFVLFVBQ25CLENBQUMsV0FBVyxVQUFVLFlBQVksVUFDbkM7QUFDQSx1QkFBVyxNQUFNLEdBQUc7QUFBQSxVQUN0QjtBQUFBLFFBQ0YsT0FBTztBQUNMLG1CQUFTLElBQUksR0FBRyxTQUFTLENBQUMsR0FBRyxTQUFTLFVBQVUsUUFBUSxJQUFJLFFBQVEsS0FBSztBQUN2RSxnQkFDRSxVQUFVLENBQUMsRUFBRSxPQUFPLE1BQ25CLFFBQVEsQ0FBQyxVQUFVLENBQUMsRUFBRSxRQUN0QixXQUFXLFVBQVUsQ0FBQyxFQUFFLFlBQVksU0FDckM7QUFDQSxxQkFBTyxLQUFLLFVBQVUsQ0FBQyxDQUFDO0FBQUEsWUFDMUI7QUFBQSxVQUNGO0FBS0EsY0FBSSxPQUFPLE9BQVEsTUFBSyxRQUFRLEdBQUcsSUFBSSxPQUFPLFdBQVcsSUFBSSxPQUFPLENBQUMsSUFBSTtBQUFBLGNBQ3BFLFlBQVcsTUFBTSxHQUFHO0FBQUEsUUFDM0I7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxxQkFBcUIsU0FBUyxtQkFBbUIsT0FBTztBQUM3RSxZQUFJO0FBRUosWUFBSSxPQUFPO0FBQ1QsZ0JBQU0sU0FBUyxTQUFTLFFBQVE7QUFDaEMsY0FBSSxLQUFLLFFBQVEsR0FBRyxFQUFHLFlBQVcsTUFBTSxHQUFHO0FBQUEsUUFDN0MsT0FBTztBQUNMLGVBQUssVUFBVSxJQUFJLE9BQU87QUFDMUIsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQUtBLE1BQUFBLGNBQWEsVUFBVSxNQUFNQSxjQUFhLFVBQVU7QUFDcEQsTUFBQUEsY0FBYSxVQUFVLGNBQWNBLGNBQWEsVUFBVTtBQUs1RCxNQUFBQSxjQUFhLFdBQVc7QUFLeEIsTUFBQUEsY0FBYSxlQUFlQTtBQUs1QixVQUFJLGdCQUFnQixPQUFPLFFBQVE7QUFDakMsZUFBTyxVQUFVQTtBQUFBLE1BQ25CO0FBQUE7QUFBQTs7O0FDL1VBLE1BQUFDLGlCQUFtQjs7O0FDQW5CLHFCQUF5QjtBQUd6QixNQUFPLHdCQUFRLGFBQUFDOzs7QUN5RGYsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdBQVcsY0FBYyxRQUFRLEdBQUc7QUFDaEQsVUFBSSxRQUFRLFFBQVEsUUFBUSxPQUFXLFFBQU87QUFDOUMsYUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGtCQUFrQixLQUFhLE9BQXNCO0FBQzVELFFBQUk7QUFDRixVQUFJLFVBQVUsUUFBVztBQUN2QixtQkFBVyxjQUFjLFdBQVcsR0FBRztBQUN2QztBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsVUFBSSxlQUFlLFFBQVc7QUFDNUIsbUJBQVcsY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLGNBQTZCO0FBQzNFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGNBQU0sUUFBUSxNQUFNO0FBQUEsVUFBZ0I7QUFBQSxVQUFTLE1BQzNDLFFBQVEsSUFBTyxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUNBLGVBQU8sVUFBVSxRQUFRLFVBQVUsU0FBWSxlQUFlO0FBQUEsTUFDaEUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxpQkFBaUIsS0FBSyxZQUFZO0FBQUEsRUFDM0M7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLE9BQXNCO0FBQ3BFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGVBQU8sTUFBTSxnQkFBZ0IsU0FBUyxNQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3JFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLHNCQUFrQixLQUFLLEtBQUs7QUFDNUIsV0FBTztBQUFBLEVBQ1Q7QUFvQkEsV0FBUyw2QkFDUCxNQUNBLFNBQ007QUFDTixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZix3QkFBa0IsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNyQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUErQixHQUFHO0FBQ3BFLFlBQUksTUFBTSxPQUFXLG1CQUFrQixHQUFHLENBQUM7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsc0JBQ2IsTUFDQSxTQUNlO0FBQ2YsUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxVQUFVLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDbkMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsWUFBTSxRQUFRO0FBQUEsUUFDWixPQUFPLFFBQVEsSUFBK0IsRUFDM0MsT0FBTyxDQUFDLENBQUMsRUFBRSxDQUFDLE1BQU0sTUFBTSxNQUFTLEVBQ2pDLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxNQUFNLFVBQVUsR0FBRyxDQUFDLENBQUM7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBT08sV0FBUyxpQkFDZCxVQUNBLFVBQTJCLENBQUMsR0FDaEI7QUFDWixVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxjQUFjLENBQUMsaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ3pELGFBQU8sUUFBUSxXQUFXLE9BQU8sV0FBVztBQUMxQyxjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsWUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsZ0JBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUN6QyxpQkFBTztBQUFBLFFBQ1Q7QUFJQSxxQ0FBNkIsTUFBTSxPQUFPO0FBQzFDLGVBQU87QUFBQSxNQUNULEdBQUcsT0FBTztBQUFBLElBQ1o7QUFFQSxRQUFJLFdBQVc7QUFDZixVQUFNLE1BQU0sT0FBTyxXQUFtQjtBQUNwQyxVQUFJLFNBQVU7QUFDZCxVQUFJO0FBQ0YsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLGNBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUFBLE1BQzNDLFNBQVMsT0FBTztBQUNkLGdCQUFRLE1BQU0sd0JBQXdCLEtBQUs7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxlQUFlLEVBQUMsUUFBUSxNQUFNLE9BQU07QUFDMUMsVUFBTSxNQUFPLFdBQXFDO0FBQ2xELFVBQU0sTUFBTyxXQUFpQztBQUM5QyxTQUFLO0FBQUEsTUFDSDtBQUFBLE1BQ0EsTUFBTTtBQUNKLFlBQUksS0FBSyxvQkFBb0IsU0FBVSxNQUFLLElBQUksa0JBQWtCO0FBQUEsTUFDcEU7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUNBLFNBQUssaUJBQWlCLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFlBQVk7QUFFMUUsVUFBTSxjQUFjLFFBQVEsY0FBYztBQUMxQyxRQUFJLFFBQStDO0FBQ25ELFFBQUksT0FBTyxTQUFTLFdBQVcsS0FBSyxjQUFjLEdBQUc7QUFDbkQsWUFBTSxZQUFZLEtBQUssSUFBSSxLQUFNLFdBQVc7QUFDNUMsY0FBUSxZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxTQUFTO0FBQUEsSUFDM0Q7QUFFQSxXQUFPLE1BQU07QUFDWCxpQkFBVztBQUNYLFlBQU0sTUFBTTtBQUNaLFVBQUksVUFBVSxLQUFNLGVBQWMsS0FBSztBQUFBLElBQ3pDO0FBQUEsRUFDRjs7O0FDdlJBLHNCQUFtQjs7O0FDWVosTUFBTSxRQUFpQztBQUFBLElBQzVDLFlBQVk7QUFBQSxNQUNWLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILGNBQWM7QUFBQSxNQUNkLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLGdCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsV0FBVztBQUFBLE1BQ1gsZ0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxNQUFNO0FBQUEsTUFDSixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxjQUFjO0FBQUEsTUFDZCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxnQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILGNBQWM7QUFBQSxNQUNkLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLGdCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsY0FBYztBQUFBLE1BQ2QsV0FBVztBQUFBLE1BQ1gsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsV0FBVztBQUFBLE1BQ1gsZ0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDUCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxnQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLGdCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsTUFBTTtBQUFBLE1BQ0osSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsV0FBVztBQUFBLE1BQ1gsZ0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxXQUFXO0FBQUEsTUFDVCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxjQUFjO0FBQUEsTUFDZCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxnQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLGdCQUNFO0FBQUEsSUFDSjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFlBQXVCLE9BQU8sT0FBTyxLQUFLO0FBRWhELE1BQU0sWUFBdUI7QUFBQSxJQUNsQyxFQUFFLE1BQU0sY0FBYyxJQUFJLFVBQVUsT0FBTyxLQUFNLE9BQU8sS0FBSztBQUFBLElBQzdELEVBQUUsTUFBTSxVQUFVLElBQUksV0FBVyxPQUFPLEtBQU0sT0FBTyxLQUFLO0FBQUEsSUFDMUQsRUFBRSxNQUFNLFVBQVUsSUFBSSxRQUFRLE9BQU8sTUFBTSxPQUFPLEtBQUs7QUFBQSxJQUN2RCxFQUFFLE1BQU0sUUFBUSxJQUFJLFdBQVcsT0FBTyxPQUFPLE9BQU8sS0FBSztBQUFBLElBQ3pELEVBQUUsTUFBTSxXQUFXLElBQUksVUFBVSxPQUFPLE1BQU0sT0FBTyxLQUFLO0FBQUEsSUFDMUQsRUFBRSxNQUFNLFVBQVUsSUFBSSxXQUFXLE9BQU8sT0FBTyxPQUFPLEtBQUs7QUFBQSxJQUMzRCxFQUFFLE1BQU0sV0FBVyxJQUFJLFVBQVUsT0FBTyxNQUFNLE9BQU8sS0FBSztBQUFBLElBQzFELEVBQUUsTUFBTSxXQUFXLElBQUksUUFBUSxPQUFPLE1BQU0sT0FBTyxLQUFLO0FBQUEsSUFDeEQsRUFBRSxNQUFNLFVBQVUsSUFBSSxRQUFRLE9BQU8sT0FBTyxPQUFPLEtBQUs7QUFBQSxJQUN4RCxFQUFFLE1BQU0sUUFBUSxJQUFJLGFBQWEsT0FBTyxNQUFNLE9BQU8sS0FBSztBQUFBLElBQzFELEVBQUUsTUFBTSxhQUFhLElBQUksV0FBVyxPQUFPLE9BQU8sT0FBTyxNQUFNO0FBQUEsSUFDL0QsRUFBRSxNQUFNLFVBQVUsSUFBSSxhQUFhLE9BQU8sTUFBTSxPQUFPLEtBQUs7QUFBQSxFQUM5RDtBQUVPLFdBQVMsUUFBUSxHQUFXLEdBQW1CO0FBQ3BELFdBQU8sSUFBSSxJQUFJLEdBQUcsQ0FBQyxJQUFJLENBQUMsS0FBSyxHQUFHLENBQUMsSUFBSSxDQUFDO0FBQUEsRUFDeEM7QUFFTyxXQUFTLGFBQWEsUUFBZ0IsZ0JBQWtDO0FBQzdFLFVBQU0sU0FBbUIsQ0FBQztBQUMxQixlQUFXLFFBQVEsV0FBVztBQUM1QixVQUFJLEtBQUssU0FBUyxVQUFVLE1BQU0sS0FBSyxFQUFFLEVBQUUsZ0JBQWdCLGdCQUFnQjtBQUN6RSxlQUFPLEtBQUssS0FBSyxFQUFFO0FBQUEsTUFDckIsV0FBVyxLQUFLLE9BQU8sVUFBVSxNQUFNLEtBQUssSUFBSSxFQUFFLGdCQUFnQixnQkFBZ0I7QUFDaEYsZUFBTyxLQUFLLEtBQUssSUFBSTtBQUFBLE1BQ3ZCO0FBQUEsSUFDRjtBQUNBLFdBQU87QUFBQSxFQUNUO0FBRU8sV0FBUyxTQUFTLEdBQVcsR0FBZ0M7QUFDbEUsV0FBTyxVQUFVO0FBQUEsTUFDZixDQUFDLE1BQU8sRUFBRSxTQUFTLEtBQUssRUFBRSxPQUFPLEtBQU8sRUFBRSxTQUFTLEtBQUssRUFBRSxPQUFPO0FBQUEsSUFDbkU7QUFBQSxFQUNGO0FBRU8sTUFBTSxXQUEwQztBQUFBLElBQ3JELFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLFlBQVk7QUFBQSxNQUNaLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGFBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsTUFDWixlQUFlO0FBQUEsTUFDZixnQkFBZ0I7QUFBQSxNQUNoQixhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osZUFBZTtBQUFBLE1BQ2YsZ0JBQWdCO0FBQUEsTUFDaEIsYUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLFVBQVU7QUFBQSxNQUNSLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLFlBQVk7QUFBQSxNQUNaLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGFBQ0U7QUFBQSxJQUNKO0FBQUEsRUFDRjtBQUVPLE1BQU0sVUFBdUI7QUFBQSxJQUNsQztBQUFBLE1BQ0UsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsYUFBYSxDQUFDLFNBQVM7QUFBQSxNQUN2QixVQUNFO0FBQUEsTUFDRixjQUFjLENBQUM7QUFBQSxNQUNmLGVBQWU7QUFBQSxNQUNmLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsYUFBYSxDQUFDLFVBQVUsU0FBUztBQUFBLE1BQ2pDLFVBQ0U7QUFBQSxNQUNGLGNBQWMsQ0FBQyxDQUFDLFdBQVcsUUFBUSxDQUFDO0FBQUEsTUFDcEMsZUFBZTtBQUFBLE1BQ2YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxhQUFhLENBQUMsUUFBUTtBQUFBLE1BQ3RCLFVBQ0U7QUFBQSxNQUNGLGNBQWMsQ0FBQyxDQUFDLFVBQVUsU0FBUyxDQUFDO0FBQUEsTUFDcEMsZUFBZTtBQUFBLE1BQ2YsZUFBZTtBQUFBLE1BQ2YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxhQUFhLENBQUMsUUFBUTtBQUFBLE1BQ3RCLFVBQ0U7QUFBQSxNQUNGLGNBQWMsQ0FBQyxDQUFDLFdBQVcsUUFBUSxDQUFDO0FBQUEsTUFDcEMsZUFBZTtBQUFBLE1BQ2YsZUFBZTtBQUFBLE1BQ2YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxhQUFhLENBQUMsU0FBUztBQUFBLE1BQ3ZCLFVBQ0U7QUFBQSxNQUNGLGNBQWM7QUFBQSxRQUNaLENBQUMsV0FBVyxNQUFNO0FBQUEsUUFDbEIsQ0FBQyxVQUFVLFdBQVc7QUFBQSxNQUN4QjtBQUFBLE1BQ0EsZUFBZTtBQUFBLE1BQ2YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxhQUFhLENBQUMsUUFBUSxRQUFRO0FBQUEsTUFDOUIsVUFDRTtBQUFBLE1BQ0YsY0FBYztBQUFBLFFBQ1osQ0FBQyxVQUFVLE1BQU07QUFBQSxRQUNqQixDQUFDLFdBQVcsUUFBUTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxlQUFlO0FBQUEsTUFDZixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLGFBQWEsQ0FBQyxVQUFVLFNBQVM7QUFBQSxNQUNqQyxVQUNFO0FBQUEsTUFDRixjQUFjO0FBQUEsUUFDWixDQUFDLFdBQVcsUUFBUTtBQUFBLFFBQ3BCLENBQUMsV0FBVyxRQUFRO0FBQUEsUUFDcEIsQ0FBQyxRQUFRLFdBQVc7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsZUFBZTtBQUFBLE1BQ2YsZUFBZTtBQUFBLE1BQ2YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxXQUdUO0FBQUEsSUFDRixTQUFTO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxjQUNFO0FBQUEsTUFDRixhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsU0FBUztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsY0FDRTtBQUFBLE1BQ0YsYUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLGNBQ0U7QUFBQSxNQUNGLGFBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxjQUNFO0FBQUEsTUFDRixhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsVUFBVTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsY0FDRTtBQUFBLE1BQ0YsYUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLGlCQUFpQjtBQUFBLE1BQ2YsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsY0FDRTtBQUFBLE1BQ0YsYUFDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBRU8sTUFBTSxXQUE0QjtBQUFBLElBQ3ZDO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixrQkFBa0I7QUFBQSxNQUNsQixtQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixrQkFBa0I7QUFBQSxNQUNsQixtQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixrQkFBa0I7QUFBQSxNQUNsQixtQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixrQkFBa0I7QUFBQSxNQUNsQixtQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixrQkFBa0I7QUFBQSxNQUNsQixtQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixrQkFBa0I7QUFBQSxNQUNsQixtQkFDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBRU8sTUFBTSxpQkFBaUM7QUFBQSxJQUM1QztBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7OztBRDlhQSxNQUFNLFFBQVE7QUFDZCxNQUFNLFFBQVE7QUF5QlAsTUFBTSxhQUFOLGNBQXlCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ3BDO0FBQUEsSUFDQztBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxjQUF1QyxvQkFBSSxJQUFJO0FBQUEsSUFDL0MsZUFBMkMsQ0FBQztBQUFBLElBRTVDLFFBQW1FLENBQUM7QUFBQSxJQUNwRSxZQUFZO0FBQUEsSUFDWixZQUFZO0FBQUEsSUFDWixXQUE0QjtBQUFBLElBQzVCLHFCQUFxQjtBQUFBLElBRXJCLGFBQWE7QUFBQSxJQUNiLGFBQWE7QUFBQSxJQUNiLGdCQUFnQjtBQUFBLElBQ2hCLFlBQVk7QUFBQSxJQUVaO0FBQUEsSUFFUixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssYUFBYSxDQUFDO0FBQUEsSUFDN0I7QUFBQSxJQUVBLEtBQUssTUFBZ0Y7QUFDbkYsV0FBSyxNQUFNLEtBQUs7QUFDaEIsV0FBSyxXQUFXLEtBQUs7QUFDckIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssUUFBUSxDQUFDO0FBQ2QsV0FBSyxZQUFZLE1BQU07QUFDdkIsV0FBSyxlQUFlLENBQUM7QUFBQSxJQUN2QjtBQUFBLElBRUEsVUFBZ0I7QUFDZCxXQUFLLEtBQUssTUFBTSxzQkFBc0IsMkNBQTJDO0FBQ2pGLFdBQUssS0FBSyxNQUFNLGlCQUFpQixrQ0FBa0M7QUFDbkUsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLGlDQUFpQztBQUNqRSxXQUFLLEtBQUssTUFBTSxpQkFBaUIsa0NBQWtDO0FBQUEsSUFDckU7QUFBQSxJQUVBLFNBQWU7QUFFYixXQUFLLFlBQVksS0FBSyxJQUFJLE1BQU0sUUFBUSxHQUFHLFFBQVEsR0FBRyxvQkFBb0I7QUFDMUUsV0FBSyxVQUFVLFVBQVUsS0FBSyxHQUFHO0FBQ2pDLFdBQUssVUFBVSxTQUFTLENBQUM7QUFHekIsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFNBQVM7QUFDdkMsV0FBSyxjQUFjLFNBQVMsQ0FBQztBQUc3QixXQUFLLGVBQWUsS0FBSyxJQUFJLFNBQVM7QUFDdEMsV0FBSyxhQUFhLFNBQVMsQ0FBQztBQUc1QixXQUFLLGdCQUFnQixLQUFLLElBQUksTUFBTSxRQUFRLE1BQU0sUUFBUSxNQUFNLGNBQWM7QUFDOUUsV0FBSyxjQUFjLFNBQVMsSUFBSTtBQUNoQyxXQUFLLGNBQWMsU0FBUyxJQUFJO0FBQ2hDLFdBQUssY0FBYyxTQUFTLENBQUM7QUFHN0IsaUJBQVcsUUFBUSxXQUFXO0FBQzVCLGFBQUssaUJBQWlCLEtBQUssRUFBRTtBQUFBLE1BQy9CO0FBR0EsWUFBTSxPQUFPLE1BQU07QUFDbkIsV0FBSyxhQUFhLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxPQUFPLEtBQUssSUFBSSxRQUFRLElBQUksZUFBZTtBQUNyRixXQUFLLFdBQVcsU0FBUyxJQUFJO0FBQzdCLFdBQUssV0FBVyxVQUFVLEtBQUssSUFBSTtBQUNuQyxXQUFLLFdBQVcsU0FBUyxFQUFFO0FBRzNCLFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxhQUFLLGFBQWE7QUFDbEIsYUFBSyxhQUFhLFFBQVE7QUFDMUIsYUFBSyxnQkFBZ0IsS0FBSyxRQUFRLEtBQUs7QUFDdkMsYUFBSyxZQUFZO0FBQUEsTUFDbkIsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxZQUFJLENBQUMsS0FBSyxXQUFZO0FBQ3RCLGNBQU0sS0FBSyxRQUFRLElBQUksS0FBSztBQUM1QixZQUFJLEtBQUssSUFBSSxFQUFFLElBQUksR0FBSSxNQUFLLFlBQVk7QUFDeEMsWUFBSSxLQUFLLFdBQVc7QUFDbEIsZ0JBQU0sTUFBTSxLQUFLLFFBQVE7QUFDekIsY0FBSSxVQUFVLEtBQUssZ0JBQWdCLEtBQUssSUFBSTtBQUFBLFFBQzlDO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsYUFBYSxNQUFNO0FBQy9CLGFBQUssYUFBYTtBQUFBLE1BQ3BCLENBQUM7QUFHRCxXQUFLLFFBQVEsS0FBSyxVQUFVLEdBQUcsR0FBRyxPQUFPLEtBQUs7QUFDOUMsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxnQkFBZ0IsTUFBTSxLQUFLLG1CQUFtQjtBQUNuRCxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssYUFBYTtBQUUxQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGFBQWE7QUFBQSxRQUM3QztBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssSUFBSSxLQUFLLGFBQWE7QUFBQSxJQUM3QjtBQUFBLElBRVEsaUJBQWlCLFFBQXNCO0FBQzdDLFlBQU0sT0FBTyxNQUFNLE1BQU07QUFDekIsWUFBTSxLQUFLLEtBQUssSUFBSTtBQUNwQixZQUFNLEtBQUssS0FBSyxJQUFJO0FBRXBCLFlBQU0sWUFBWSxLQUFLLElBQUksVUFBVSxJQUFJLEVBQUU7QUFDM0MsZ0JBQVUsU0FBUyxDQUFDO0FBRXBCLFlBQU0sUUFBUSxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsSUFBSSxTQUFVLElBQUk7QUFDdEQsWUFBTSxPQUFPLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxJQUFJLFVBQVUsQ0FBQztBQUNsRCxXQUFLLGVBQWUsS0FBSyxTQUFVLENBQUM7QUFDcEMsWUFBTSxNQUFNLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxHQUFHLFNBQVUsQ0FBQztBQUdoRCxZQUFNLGVBQWUsS0FBSyxJQUFJLE9BQU8sTUFBTTtBQUMzQyxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQUssR0FBRyxjQUFjLEtBQUssTUFBTTtBQUFBLFFBQzFELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxnQkFBVSxVQUFVLEtBQUssR0FBRztBQUU1QixZQUFNLE9BQU87QUFDYixZQUFNLE9BQU87QUFDYixZQUFNLEtBQUssVUFBVSxRQUFRLE9BQU87QUFDcEMsWUFBTSxLQUFLLFVBQVUsU0FBUyxPQUFPO0FBQ3JDLFlBQU0sVUFBVSxLQUFLLElBQUksU0FBUztBQUNsQyxjQUFRLFVBQVUsVUFBVSxJQUFJO0FBQ2hDLGNBQVEsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUNuQyxjQUFRLGdCQUFnQixDQUFDLEtBQUssR0FBRyxlQUFlLEtBQUssR0FBRyxJQUFJLElBQUksQ0FBQztBQUNqRSxjQUFRLGtCQUFrQixDQUFDLEtBQUssR0FBRyxlQUFlLEtBQUssR0FBRyxJQUFJLElBQUksQ0FBQztBQUduRSxZQUFNLGFBQWEsS0FBSyxJQUFJLFVBQVUsSUFBSSxHQUFHO0FBQzdDLFlBQU0sVUFBVSxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsSUFBSSxVQUFVLENBQUM7QUFDckQsY0FBUSxlQUFlLEdBQUcsVUFBVSxDQUFDO0FBQ3JDLFlBQU0sUUFBUSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsS0FBSztBQUFBLFFBQ3JDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxZQUFNLFVBQVUsS0FBSyxHQUFHO0FBQ3hCLGlCQUFXLElBQUksQ0FBQyxTQUFTLEtBQUssQ0FBQztBQUMvQixpQkFBVyxXQUFXLEtBQUs7QUFHM0IsWUFBTSxVQUFVLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxJQUFJLEVBQUU7QUFDMUMsY0FBUSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDOUMsY0FBUSxHQUFHLGFBQWEsTUFBTTtBQUM1QixZQUFJLEtBQUssVUFBVztBQUNwQixhQUFLLElBQUksS0FBSyxnQkFBZ0IsTUFBTTtBQUFBLE1BQ3RDLENBQUM7QUFDRCxjQUFRLEdBQUcsZUFBZSxNQUFNO0FBQzlCLGtCQUFVLFNBQVMsSUFBSTtBQUFBLE1BQ3pCLENBQUM7QUFDRCxjQUFRLEdBQUcsY0FBYyxNQUFNO0FBQzdCLGtCQUFVLFNBQVMsQ0FBQztBQUFBLE1BQ3RCLENBQUM7QUFFRCxnQkFBVSxJQUFJLENBQUMsT0FBTyxNQUFNLEtBQUssU0FBUyxXQUFXLFlBQVksT0FBTyxDQUFDO0FBRXpFLFdBQUssWUFBWSxJQUFJLFFBQVE7QUFBQSxRQUMzQixJQUFJO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxxQkFBMkI7QUFDaEMsWUFBTSxNQUFNLEtBQUssU0FBUztBQUMxQixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sS0FBSyxLQUFLLE1BQU07QUFDdEIsWUFBTSxLQUFLLEtBQUssTUFBTTtBQUN0QixVQUFJLE1BQU0sS0FBSyxNQUFNLEVBQUc7QUFFeEIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxTQUFTLEdBQUs7QUFFaEIsY0FBTSxPQUFPLEtBQUssSUFBSSxLQUFLLE9BQVEsS0FBSyxRQUFTLElBQUk7QUFDckQsWUFBSSxRQUFRLElBQUk7QUFDaEIsWUFBSSxLQUFLLFlBQVk7QUFDbkIsY0FBSSxTQUFTLEtBQUssV0FBVyxHQUFHLFFBQVEsQ0FBQztBQUFBLFFBQzNDLE9BQU87QUFDTCxjQUFJLFNBQVMsUUFBUSxLQUFLLFFBQVEsQ0FBQztBQUFBLFFBQ3JDO0FBQUEsTUFDRixPQUFPO0FBRUwsY0FBTSxZQUFZLEtBQUssSUFBSSxLQUFLLE9BQU8sS0FBSyxLQUFLO0FBQ2pELGNBQU0sY0FBYyxNQUFNLFFBQVE7QUFDbEMsY0FBTSxVQUFVLEtBQUssSUFBSSxXQUFXLFdBQVc7QUFDL0MsWUFBSSxRQUFRLE9BQU87QUFDbkIsWUFBSSxTQUFTLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFBQSxNQUNuQztBQUFBLElBQ0Y7QUFBQSxJQUVPLGtCQUE0QztBQUNqRCxhQUFPO0FBQUEsUUFDTCxHQUFHLEtBQUssTUFBTSxLQUFLLFlBQVksS0FBSyxDQUFDO0FBQUEsUUFDckMsR0FBRyxLQUFLLE1BQU0sS0FBSyxZQUFZLEtBQUssQ0FBQztBQUFBLE1BQ3ZDO0FBQUEsSUFDRjtBQUFBLElBRU8sZUFBZSxRQUFzQjtBQUMxQyxZQUFNLElBQUksTUFBTSxNQUFNO0FBQ3RCLFdBQUssV0FBVztBQUNoQixVQUFJLEtBQUssWUFBWTtBQUNuQixhQUFLLFdBQVcsWUFBWSxFQUFFLElBQUksT0FBTyxFQUFFLElBQUksUUFBUSxFQUFFO0FBQ3pELGFBQUssV0FBVyxTQUFTLFdBQVcsU0FBUztBQUFBLE1BQy9DO0FBQ0EsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRU8sYUFBYSxNQUFjLElBQWtCO0FBQ2xELFlBQU0sT0FBTyxTQUFTLE1BQU0sRUFBRTtBQUM5QixZQUFNLFFBQVEsTUFBTSxJQUFJO0FBQ3hCLFlBQU0sTUFBTSxNQUFNLEVBQUU7QUFDcEIsWUFBTSxLQUFLLElBQUksY0FBQUEsUUFBTyxLQUFLLFFBQVEsTUFBTSxJQUFJLE9BQU8sTUFBTSxJQUFJLFFBQVEsRUFBRTtBQUN4RSxZQUFNLEtBQUssSUFBSSxjQUFBQSxRQUFPLEtBQUssUUFBUSxJQUFJLElBQUksT0FBTyxJQUFJLElBQUksUUFBUSxFQUFFO0FBQ3BFLFlBQU0sT0FBTyxNQUFNLFFBQVEsS0FBSyxRQUFRLFNBQVMsR0FBRyxJQUFJLEdBQUcsS0FBSztBQUNoRSxZQUFNLE9BQU8sTUFBTSxRQUFRLEtBQUssUUFBUSxRQUFRLE1BQU0sR0FBRyxJQUFJLEdBQUcsS0FBSztBQUNyRSxZQUFNLEtBQUssSUFBSSxjQUFBQSxRQUFPLEtBQUssUUFBUSxNQUFNLElBQUk7QUFFN0MsWUFBTSxPQUFPLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ2hFLFlBQU0sV0FBVyxjQUFBQSxRQUFPLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxHQUFHO0FBRXhELFdBQUssV0FBVztBQUFBLFFBQ2Q7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxTQUFTO0FBQUEsUUFDVDtBQUFBLFFBQ0EsUUFBUTtBQUFBLE1BQ1Y7QUFFQSxZQUFNLFFBQVEsY0FBQUEsUUFBTyxLQUFLLE1BQU0sUUFBUSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDOUQsV0FBSyxxQkFBcUIsUUFBUSxLQUFLLEtBQUs7QUFDNUMsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFVBQUksQ0FBQyxLQUFLLGNBQWU7QUFDekIsWUFBTSxRQUFRLEtBQUssU0FBUztBQUM1QixZQUFNLFlBQVksSUFBSSxJQUFJLGFBQWEsTUFBTSxhQUFhLE1BQU0sTUFBTSxDQUFDO0FBQ3ZFLFlBQU0sdUJBQXVCLG9CQUFJLElBQVk7QUFDN0MsVUFBSSxNQUFNLFVBQVUsS0FBSyxNQUFNLFVBQVUsR0FBRztBQUUxQyxjQUFNLFVBQVUsSUFBSSxJQUFJLE1BQU0saUJBQWlCO0FBRS9DLGNBQU0sRUFBRSxTQUFBQyxTQUFRLElBQUksWUFBWTtBQUNoQyxjQUFNLE9BQU9BLFNBQVEsTUFBTSxTQUFTLENBQUM7QUFDckMsWUFBSSxNQUFNO0FBQ1IsZ0JBQU0sb0JBQW9CLEtBQUssWUFBWSxNQUFNLENBQUMsT0FBZSxRQUFRLElBQUksRUFBRSxDQUFDO0FBQ2hGLGNBQUksbUJBQW1CO0FBQ3JCLGlDQUFxQixJQUFJLFlBQVk7QUFBQSxVQUN2QyxPQUFPO0FBQ0wsdUJBQVcsTUFBTSxLQUFLLGFBQWE7QUFDakMsa0JBQUksQ0FBQyxRQUFRLElBQUksRUFBRSxFQUFHLHNCQUFxQixJQUFJLEVBQUU7QUFBQSxZQUNuRDtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLGlCQUFXLEtBQUssS0FBSyxhQUFjLEdBQUUsUUFBUTtBQUM3QyxXQUFLLGVBQWUsQ0FBQztBQUdyQixXQUFLLGNBQWMsTUFBTTtBQUN6QixpQkFBVyxRQUFRLFdBQVc7QUFDNUIsY0FBTSxJQUFJLE1BQU0sS0FBSyxJQUFJO0FBQ3pCLGNBQU0sSUFBSSxNQUFNLEtBQUssRUFBRTtBQUN2QixjQUFNLFdBQVcsRUFBRSxnQkFBZ0IsTUFBTSxVQUFVLEVBQUUsZ0JBQWdCLE1BQU07QUFDM0UsY0FBTSxjQUNKLFlBQ0EsQ0FBQyxNQUFNLFlBQ0wsS0FBSyxTQUFTLE1BQU0sZUFBZSxVQUFVLElBQUksS0FBSyxFQUFFLEtBQ3ZELEtBQUssT0FBTyxNQUFNLGVBQWUsVUFBVSxJQUFJLEtBQUssSUFBSTtBQUU3RCxjQUFNLEtBQUssSUFBSSxjQUFBRCxRQUFPLEtBQUssUUFBUSxFQUFFLElBQUksT0FBTyxFQUFFLElBQUksS0FBSztBQUMzRCxjQUFNLEtBQUssSUFBSSxjQUFBQSxRQUFPLEtBQUssUUFBUSxFQUFFLElBQUksT0FBTyxFQUFFLElBQUksS0FBSztBQUMzRCxjQUFNLEtBQUssSUFBSSxjQUFBQSxRQUFPLEtBQUs7QUFBQSxXQUN4QixLQUFLLFVBQVUsRUFBRSxJQUFJLEVBQUUsS0FBSyxLQUFLO0FBQUEsV0FDakMsS0FBSyxVQUFVLEVBQUUsSUFBSSxFQUFFLEtBQUssS0FBSztBQUFBLFFBQ3BDO0FBQ0EsY0FBTSxRQUFRLElBQUksY0FBQUEsUUFBTyxPQUFPLGdCQUFnQixJQUFJLElBQUksRUFBRTtBQUUxRCxjQUFNLEtBQUssUUFBUSxLQUFLLE1BQU0sS0FBSyxFQUFFO0FBQ3JDLGNBQU0sV0FBVyxNQUFNLGVBQWUsU0FBUyxFQUFFO0FBRWpELFlBQUksYUFBYTtBQUNmLGVBQUssY0FBYyxVQUFVLFdBQVcsSUFBSSxLQUFLLFdBQVcsV0FBVyxTQUFVLEdBQUc7QUFBQSxRQUN0RixXQUFXLFVBQVU7QUFDbkIsZUFBSyxjQUFjLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFBQSxRQUNsRCxPQUFPO0FBQ0wsZUFBSyxjQUFjLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFBQSxRQUNsRDtBQUdBLGNBQU0sUUFBUTtBQUNkLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSyxHQUFHO0FBQ2pDLGdCQUFNLEtBQUssSUFBSTtBQUNmLGdCQUFNLEtBQUssS0FBSyxJQUFJLElBQUksSUFBSSxRQUFRLEtBQUs7QUFDekMsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsRUFBRTtBQUM3QixnQkFBTSxNQUFNLE1BQU0sU0FBUyxFQUFFO0FBQzdCLGVBQUssY0FBYyxVQUFVO0FBQzdCLGVBQUssY0FBYyxPQUFPLElBQUksR0FBRyxJQUFJLENBQUM7QUFDdEMsZUFBSyxjQUFjLE9BQU8sSUFBSSxHQUFHLElBQUksQ0FBQztBQUN0QyxlQUFLLGNBQWMsV0FBVztBQUFBLFFBQ2hDO0FBR0EsWUFBSSxZQUFZLFVBQVU7QUFDeEIsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsR0FBRztBQUM5QixnQkFBTSxRQUFRLEtBQUssSUFBSSxNQUFNLElBQUksR0FBRyxJQUFJLEdBQUcsZUFBZTtBQUMxRCxnQkFBTSxTQUFTLElBQUk7QUFDbkIsZ0JBQU0sU0FBUyxDQUFDO0FBQ2hCLGVBQUssYUFBYSxLQUFLLEtBQUs7QUFBQSxRQUM5QjtBQUFBLE1BQ0Y7QUFHQSxpQkFBVyxDQUFDLElBQUksR0FBRyxLQUFLLEtBQUssWUFBWSxRQUFRLEdBQUc7QUFDbEQsY0FBTSxNQUFNLE1BQU0sRUFBRTtBQUNwQixjQUFNLFdBQVcsSUFBSSxnQkFBZ0IsTUFBTTtBQUMzQyxjQUFNLFlBQVksT0FBTyxNQUFNO0FBQy9CLGNBQU0sY0FBYyxZQUFZLENBQUMsTUFBTSxXQUFXLFVBQVUsSUFBSSxFQUFFO0FBQ2xFLGNBQU0sV0FBVyxxQkFBcUIsSUFBSSxFQUFFO0FBQzVDLGNBQU0sY0FBYyxNQUFNLGlCQUFpQixTQUFTLEVBQUU7QUFDdEQsY0FBTSxXQUFXLE1BQU0saUJBQWlCLFNBQVMsRUFBRTtBQUVuRCxZQUFJLFVBQVUsV0FBVyxRQUFRO0FBQ2pDLFlBQUksQ0FBQyxTQUFVO0FBRWYsWUFBSSxXQUFXLFdBQVcsV0FBVztBQUNyQyxZQUFJLE1BQU0sV0FBVyxlQUFlLFFBQVE7QUFFNUMsWUFBSSxXQUFXO0FBQ2IsY0FBSSxLQUFLLGFBQWEsVUFBVSxDQUFDO0FBQ2pDLGNBQUksS0FBSyxlQUFlLEdBQUcsU0FBVSxDQUFDO0FBQ3RDLGNBQUksSUFBSSxhQUFhLFVBQVUsQ0FBQztBQUFBLFFBQ2xDLFdBQVcsYUFBYTtBQUN0QixjQUFJLEtBQUssYUFBYSxVQUFVLENBQUM7QUFDakMsY0FBSSxLQUFLLGVBQWUsR0FBRyxVQUFVLENBQUM7QUFDdEMsY0FBSSxJQUFJLGFBQWEsVUFBVSxDQUFDO0FBQUEsUUFDbEMsV0FBVyxVQUFVO0FBQ25CLGNBQUksS0FBSyxhQUFhLFVBQVUsQ0FBQztBQUNqQyxjQUFJLEtBQUssZUFBZSxLQUFLLFVBQVUsQ0FBQztBQUN4QyxjQUFJLElBQUksYUFBYSxVQUFVLENBQUM7QUFBQSxRQUNsQyxXQUFXLFVBQVU7QUFDbkIsY0FBSSxLQUFLLGFBQWEsVUFBVSxDQUFDO0FBQ2pDLGNBQUksS0FBSyxlQUFlLEtBQUssU0FBVSxDQUFDO0FBQ3hDLGNBQUksSUFBSSxhQUFhLFNBQVUsQ0FBQztBQUFBLFFBQ2xDLFdBQVcsYUFBYTtBQUN0QixjQUFJLEtBQUssYUFBYSxVQUFVLENBQUM7QUFDakMsY0FBSSxLQUFLLGVBQWUsR0FBRyxTQUFVLENBQUM7QUFDdEMsY0FBSSxJQUFJLGFBQWEsU0FBVSxDQUFDO0FBQUEsUUFDbEMsT0FBTztBQUNMLGNBQUksS0FBSyxhQUFhLFVBQVUsSUFBSTtBQUNwQyxjQUFJLEtBQUssZUFBZSxLQUFLLFNBQVUsR0FBRztBQUMxQyxjQUFJLElBQUksYUFBYSxTQUFVLEdBQUc7QUFBQSxRQUNwQztBQUVBLFlBQUksVUFBVTtBQUNaLGNBQUksTUFBTSxhQUFhLFVBQVUsSUFBSTtBQUFBLFFBQ3ZDLE9BQU87QUFDTCxjQUFJLE1BQU0sYUFBYSxTQUFVLElBQUk7QUFBQSxRQUN2QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxlQUFlLFdBQXlCO0FBQzdDLFlBQU0sS0FBSyxLQUFLLElBQUksV0FBVyxHQUFHO0FBQ2xDLFdBQUssYUFBYTtBQUdsQixpQkFBVyxLQUFLLEtBQUssY0FBYztBQUNqQyxVQUFFLFlBQVksS0FBSztBQUFBLE1BQ3JCO0FBR0EsVUFBSSxLQUFLLGVBQWU7QUFDdEIsY0FBTSxRQUFRLEtBQUssU0FBUztBQUM1QixZQUFJLE1BQU0sV0FBVyxTQUFTO0FBQzVCLGVBQUssY0FBYyxZQUFZLEtBQUs7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsZ0JBQU0sT0FBTyxjQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLEtBQUsscUJBQXFCLEtBQUssY0FBYyxRQUFRO0FBQ3pGLGVBQUssY0FBYyxZQUFZLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxDQUFDO0FBQUEsUUFDMUQ7QUFBQSxNQUNGO0FBR0EsWUFBTSxhQUFhLElBQUksS0FBSyxJQUFJLEtBQUssWUFBWSxHQUFHLElBQUk7QUFDeEQsaUJBQVcsT0FBTyxLQUFLLFlBQVksT0FBTyxHQUFHO0FBQzNDLFlBQUksSUFBSSxNQUFNLFNBQVM7QUFDckIsY0FBSSxNQUFNLFNBQVMsVUFBVTtBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxZQUFZLENBQUMsS0FBSyxTQUFTLFFBQVE7QUFDMUMsYUFBSyxTQUFTLFdBQVc7QUFDekIsY0FBTSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssU0FBUyxVQUFVLEtBQUssU0FBUyxVQUFVLEdBQUcsQ0FBQztBQUNoRixjQUFNLE9BQU8sSUFBSSxNQUFNLElBQUksSUFBSSxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSTtBQUVqRSxjQUFNLE1BQU0sSUFBSTtBQUNoQixjQUFNLElBQ0osTUFBTSxNQUFNLEtBQUssU0FBUyxHQUFHLElBQzdCLElBQUksTUFBTSxPQUFPLEtBQUssU0FBUyxHQUFHLElBQ2xDLE9BQU8sT0FBTyxLQUFLLFNBQVMsR0FBRztBQUNqQyxjQUFNLElBQ0osTUFBTSxNQUFNLEtBQUssU0FBUyxHQUFHLElBQzdCLElBQUksTUFBTSxPQUFPLEtBQUssU0FBUyxHQUFHLElBQ2xDLE9BQU8sT0FBTyxLQUFLLFNBQVMsR0FBRztBQUVqQyxjQUFNLFFBQVEsS0FBSyxXQUFXO0FBQzlCLGFBQUssV0FBVyxZQUFZLEdBQUcsSUFBSSxLQUFLLElBQUksS0FBSyxZQUFZLENBQUMsSUFBSSxHQUFHO0FBQ3JFLFlBQUksS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUs7QUFDN0IsZUFBSyxXQUFXLFNBQVMsSUFBSSxLQUFLO0FBQUEsUUFDcEM7QUFHQSxZQUFJLEtBQUssTUFBTSxRQUFRLEtBQUssTUFBTSxRQUFRO0FBQ3hDLGdCQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLGNBQUksWUFBWSxJQUFJLElBQUksUUFBUSxJQUFJLElBQUksV0FBVyxLQUFLLElBQUksR0FBRyxLQUFLLENBQUM7QUFBQSxRQUN2RTtBQUdBLGFBQUssYUFBYTtBQUNsQixZQUFJLEtBQUssYUFBYSxNQUFNO0FBQzFCLGVBQUssWUFBWTtBQUNqQixlQUFLLE1BQU0sS0FBSyxFQUFFLEdBQUcsR0FBRyxJQUFJLElBQUksUUFBUSxHQUFHLE9BQU8sSUFBSSxDQUFDO0FBQUEsUUFDekQ7QUFFQSxZQUFJLEtBQUssR0FBRztBQUNWLGdCQUFNLE9BQU8sS0FBSyxTQUFTO0FBQzNCLGVBQUssV0FBVztBQUNoQixlQUFLLElBQUksS0FBSyxnQkFBZ0IsSUFBSTtBQUFBLFFBQ3BDO0FBQUEsTUFDRixXQUFXLEtBQUssWUFBWTtBQUMxQixjQUFNLFFBQVEsS0FBSyxTQUFTO0FBQzVCLGNBQU0sT0FBTyxNQUFNLE1BQU0sV0FBVztBQUNwQyxhQUFLLFdBQVcsSUFBSSxLQUFLLElBQUksUUFBUSxLQUFLLEtBQUssSUFBSSxLQUFLLFlBQVksR0FBRyxJQUFJO0FBQzNFLGFBQUssV0FBVyxXQUFXLEtBQUssSUFBSSxLQUFLLFlBQVksR0FBRyxJQUFJO0FBQUEsTUFDOUQ7QUFHQSxXQUFLLGFBQWEsTUFBTTtBQUN4QixlQUFTLElBQUksS0FBSyxNQUFNLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUMvQyxjQUFNLElBQUksS0FBSyxNQUFNLENBQUM7QUFDdEIsVUFBRSxVQUFVLEtBQUs7QUFDakIsVUFBRSxTQUFTLEtBQUs7QUFDaEIsWUFBSSxFQUFFLFNBQVMsR0FBRztBQUNoQixlQUFLLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN4QixPQUFPO0FBQ0wsZUFBSyxhQUFhLFVBQVUsR0FBRyxTQUFVLEVBQUUsUUFBUSxJQUFJO0FBQ3ZELGVBQUssYUFBYSxhQUFhLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxNQUFNO0FBQUEsUUFDbkQ7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRUEsT0FBTyxPQUFlLE9BQXFCO0FBQ3pDLFdBQUssZUFBZSxRQUFRLEdBQUk7QUFBQSxJQUNsQztBQUFBLEVBQ0Y7QUFJQSxXQUFTLGNBQWM7QUFDckIsV0FBTyxFQUFFLFFBQVE7QUFBQSxFQUNuQjs7O0FFbmNBLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ2hiQSxNQUFNLGtCQUFOLE1BQXNCO0FBQUEsSUFDWjtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsV0FBVztBQUFBLElBRW5CLGNBQWM7QUFDWixXQUFLLFFBQVEsWUFBWTtBQUFBLFFBQ3ZCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxNQUFNLE9BQXNCO0FBQzFCLFVBQUksS0FBSyxPQUFRO0FBQ2pCLFdBQUssU0FBUztBQUNkLFlBQU0sS0FBSyxNQUFNLEtBQUs7QUFBQSxRQUNwQixLQUFLO0FBQUEsUUFDTCxlQUFlO0FBQUEsUUFDZixhQUFhO0FBQUEsUUFDYixjQUFjO0FBQUEsUUFDZCxlQUFlO0FBQUEsUUFDZixZQUFZO0FBQUEsUUFDWixxQkFBcUI7QUFBQSxRQUNyQixnQkFBZ0I7QUFBQSxRQUNoQixpQkFBaUI7QUFBQSxNQUNuQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsb0JBQTBCO0FBQ3hCLFVBQUksQ0FBQyxLQUFLLFVBQVU7QUFDbEIsYUFBSyxXQUFXO0FBQ2hCLGFBQUssTUFBTSxPQUFPO0FBQUEsTUFDcEI7QUFDQSxXQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLElBQ3JFO0FBQUEsSUFFQSxRQUFRLEtBQWEsU0FBUyxNQUFZO0FBQ3hDLFVBQUksQ0FBQyxLQUFLLFVBQVU7QUFDbEIsYUFBSyxXQUFXO0FBQ2hCLGFBQUssTUFBTSxPQUFPO0FBQUEsTUFDcEI7QUFDQSxXQUFLLE1BQU0sUUFBUSxLQUFLLEVBQUUsUUFBUSxRQUFRLEtBQUssQ0FBQztBQUFBLElBQ2xEO0FBQUEsSUFFQSxhQUFzQjtBQUNwQixZQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVBLFVBQW1CO0FBQ2pCLGFBQU8sS0FBSyxNQUFNLFFBQVE7QUFBQSxJQUM1QjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFFBQVEsSUFBSSxnQkFBZ0I7OztBQ2pEbEMsTUFBTSxnQkFBTixNQUFvQjtBQUFBLElBQ2pCLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUVoRCxXQUFXLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUNuRCxtQkFBbUIsU0FBUyxlQUFlLG9CQUFvQjtBQUFBLElBQy9ELFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUMxQyxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGdCQUFnQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFFekQsYUFBNEI7QUFBQSxJQUM1QixrQkFBaUM7QUFBQSxJQUNqQyxvQkFBd0M7QUFBQSxJQUN4QztBQUFBLElBRVIsWUFBWSxXQUF5QjtBQUNuQyxXQUFLLEtBQUs7QUFDVixXQUFLLGtCQUFrQjtBQUFBLElBQ3pCO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDNUMsY0FBTSxrQkFBa0I7QUFDeEIsY0FBTSxRQUFRLFlBQVk7QUFDMUIsYUFBSyxHQUFHLFlBQVk7QUFBQSxNQUN0QixDQUFDO0FBRUQsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsYUFBSyxFQUFFLFFBQVEsV0FBVyxFQUFFLFFBQVEsUUFBUSxLQUFLLFdBQVcsV0FBVyxXQUFXLENBQUMsS0FBSyxZQUFZLEdBQUc7QUFDckcsWUFBRSxlQUFlO0FBQ2pCLGdCQUFNLGtCQUFrQjtBQUN4QixnQkFBTSxRQUFRLFlBQVk7QUFDMUIsZUFBSyxHQUFHLFlBQVk7QUFBQSxRQUN0QjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssaUJBQWlCLGlCQUFpQixTQUFTLE1BQU07QUFDcEQsY0FBTSxRQUFRLGVBQWU7QUFDN0IsYUFBSyxrQkFBa0IsQ0FBQyxDQUFDO0FBQUEsTUFDM0IsQ0FBQztBQUVELFdBQUssT0FBTyxpQkFBaUIsU0FBUyxNQUFNO0FBQzFDLGNBQU0sUUFBUSxlQUFlO0FBQzdCLGFBQUssYUFBYTtBQUFBLE1BQ3BCLENBQUM7QUFFRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxjQUFNLFFBQVEsZUFBZTtBQUM3QixjQUFNLFFBQVEsS0FBSztBQUNuQixhQUFLLGtCQUFrQixPQUFPLHFCQUFxQixDQUFDLENBQUM7QUFBQSxNQUN2RCxDQUFDO0FBRUQsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsYUFBSyxHQUFHLGFBQWE7QUFBQSxNQUN2QixDQUFDO0FBRUQsV0FBSyxjQUFjLGlCQUFpQixTQUFTLE1BQU07QUFDakQsY0FBTSxRQUFRLGVBQWU7QUFDN0IsYUFBSyxHQUFHLGtCQUFrQjtBQUFBLE1BQzVCLENBQUM7QUFFRCxlQUFTLGVBQWUsVUFBVSxFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDbkUsY0FBTSxRQUFRLGVBQWU7QUFDN0IsWUFBSSxDQUFDLEtBQUssVUFBVztBQUNyQixjQUFNLE9BQU8sS0FBSyxVQUFVLGVBQWU7QUFDM0MsWUFBSSxRQUFRLGVBQWUsUUFBUTtBQUNqQyxlQUFLLEdBQUcsZUFBZSxNQUFNO0FBQUEsUUFDL0IsT0FBTztBQUNMLGVBQUssR0FBRyxlQUFlLElBQUk7QUFBQSxRQUM3QjtBQUFBLE1BQ0YsQ0FBQztBQUVELGVBQVMsZUFBZSxVQUFVLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRSxjQUFNLFFBQVEsZUFBZTtBQUM3QixhQUFLLEdBQUcsZUFBZSxNQUFNO0FBQUEsTUFDL0IsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLFlBQThCO0FBQUEsSUFFL0IsS0FBSyxPQUF3QjtBQUNsQyxXQUFLLFlBQVk7QUFFakIsWUFBTSxVQUFVLE1BQU0sV0FBVztBQUNqQyxXQUFLLGFBQWEsVUFBVSxPQUFPLFVBQVUsQ0FBQyxPQUFPO0FBQ3JELFdBQUssUUFBUSxVQUFVLE9BQU8sVUFBVSxPQUFPO0FBRy9DLFdBQUssUUFBUSxjQUFjLEdBQUcsTUFBTSxNQUFNLElBQUk7QUFDOUMsV0FBSyxRQUFRLGNBQWMsR0FBRyxNQUFNLE1BQU0sRUFBRTtBQUM1QyxXQUFLLFFBQVEsZ0JBQWdCLEdBQUcsTUFBTSxRQUFRLEVBQUU7QUFDaEQsV0FBSyxRQUFRLGlCQUFpQixHQUFHLE1BQU0sU0FBUyxHQUFHO0FBQ25ELFdBQUssUUFBUSxnQkFBZ0IsR0FBRyxNQUFNLFFBQVEsR0FBRztBQUNqRCxXQUFLLFFBQVEsYUFBYSxHQUFHLE1BQU0sS0FBSyxJQUFJLE1BQU0sUUFBUSxFQUFFO0FBQzVELFdBQUssUUFBUSxZQUFZLEdBQUcsTUFBTSxJQUFJLEdBQUc7QUFFekMsV0FBSyxRQUFRLGVBQWUsTUFBTSxTQUFTLEVBQUU7QUFDN0MsV0FBSyxRQUFRLGtCQUFrQixNQUFNLGFBQWEsRUFBRTtBQUNwRCxXQUFLLFFBQVEsaUJBQWlCLE1BQU0sWUFBWSxFQUFFO0FBQ2xELFdBQUssUUFBUSxhQUFhLE1BQU0sUUFBUSxFQUFFO0FBRTFDLFdBQUssUUFBUSxjQUFjLE1BQU0sUUFBUSxlQUFlO0FBR3hELFlBQU0sT0FBTyxRQUFRLEtBQUssSUFBSSxNQUFNLFNBQVMsR0FBRyxRQUFRLFNBQVMsQ0FBQyxDQUFDO0FBQ25FLFVBQUksTUFBTTtBQUNSLGFBQUssUUFBUSxZQUFZLEtBQUssS0FBSztBQUNuQyxhQUFLLFFBQVEsbUJBQW1CLEtBQUssS0FBSztBQUMxQyxjQUFNLGNBQWMsS0FBSyxZQUFZLE9BQU8sQ0FBQyxPQUFPLENBQUMsTUFBTSxrQkFBa0IsU0FBUyxFQUFFLENBQUM7QUFDekYsWUFBSSxZQUFZLFNBQVMsR0FBRztBQUMxQixnQkFBTSxRQUFRLFlBQVksSUFBSSxDQUFDLE9BQU8sTUFBTSxFQUFFLEVBQUUsSUFBSSxFQUFFLEtBQUssS0FBSztBQUNoRSxlQUFLO0FBQUEsWUFDSDtBQUFBLFlBQ0EsYUFBYSxNQUFNLE1BQU0sV0FBVyxFQUFFLElBQUksd0JBQXdCLEtBQUs7QUFBQSxVQUN6RTtBQUFBLFFBQ0YsV0FBVyxNQUFNLGdCQUFnQixjQUFjO0FBQzdDLGVBQUs7QUFBQSxZQUNIO0FBQUEsWUFDQTtBQUFBLFVBQ0Y7QUFBQSxRQUNGLE9BQU87QUFDTCxlQUFLLFFBQVEsbUJBQW1CLEtBQUssUUFBUTtBQUFBLFFBQy9DO0FBQUEsTUFDRjtBQUdBLFlBQU0sY0FBYyxNQUFNLFdBQVcsYUFBYSxDQUFDLE1BQU07QUFDekQsV0FBSyxjQUFjLFVBQVUsT0FBTyxVQUFVLENBQUMsV0FBVztBQUMxRCxVQUFJLGFBQWE7QUFDZixhQUFLLGNBQWMsY0FDakIsTUFBTSxnQkFBZ0IsZUFBZSx3QkFBd0IsWUFBWSxNQUFNLE1BQU0sV0FBVyxFQUFFLElBQUk7QUFBQSxNQUMxRztBQUdBLFdBQUssdUJBQXVCO0FBQzVCLFVBQUksTUFBTSxXQUFXLGFBQWEsTUFBTSxnQkFBZ0I7QUFDdEQsY0FBTSxPQUFPLGVBQWUsTUFBTSxZQUFZO0FBQzlDLFlBQUksTUFBTTtBQUNSLGVBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUMzQyxlQUFLLFFBQVEsa0JBQWtCLDBCQUEwQixNQUFNLGVBQWUsQ0FBQyxJQUFJLGVBQWUsTUFBTSxFQUFFO0FBQzFHLGVBQUssUUFBUSxhQUFhLEtBQUssS0FBSztBQUNwQyxlQUFLLFFBQVEsWUFBWSxLQUFLLElBQUk7QUFDbEMsZ0JBQU0sVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUNsRCxrQkFBUSxjQUFjLE1BQU0saUJBQWlCLGVBQWUsU0FBUyxJQUFJLGNBQWM7QUFDdkYsY0FBSSxLQUFLLGFBQWE7QUFDcEIsa0JBQU0sS0FBSyxTQUFTLGVBQWUsS0FBSyxXQUFXO0FBQ25ELGdCQUFJLElBQUk7QUFDTixpQkFBRyxVQUFVLElBQUksb0JBQW9CO0FBQ3JDLG1CQUFLLG9CQUFvQjtBQUFBLFlBQzNCO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUMxQztBQUFBLElBQ0Y7QUFBQSxJQUVRLHlCQUErQjtBQUNyQyxVQUFJLEtBQUssbUJBQW1CO0FBQzFCLGFBQUssa0JBQWtCLFVBQVUsT0FBTyxvQkFBb0I7QUFDNUQsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFFBQVEsSUFBWSxNQUFvQjtBQUM5QyxZQUFNLEtBQUssU0FBUyxlQUFlLEVBQUU7QUFDckMsVUFBSSxHQUFJLElBQUcsY0FBYztBQUFBLElBQzNCO0FBQUEsSUFFUSxRQUFRLElBQVksTUFBcUI7QUFDL0MsWUFBTSxLQUFLLFNBQVMsZUFBZSxFQUFFO0FBQ3JDLFVBQUksR0FBSSxJQUFHLFVBQVUsT0FBTyxRQUFRLElBQUk7QUFBQSxJQUMxQztBQUFBLElBRU8sVUFBVSxLQUFhLGFBQWEsTUFBWTtBQUNyRCxXQUFLLFlBQVksY0FBYztBQUMvQixXQUFLLFlBQVksVUFBVSxPQUFPLFFBQVE7QUFDMUMsVUFBSSxLQUFLLGVBQWUsS0FBTSxRQUFPLGFBQWEsS0FBSyxVQUFVO0FBQ2pFLFdBQUssYUFBYSxPQUFPLFdBQVcsTUFBTTtBQUN4QyxhQUFLLFlBQVksVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUN6QyxHQUFHLFVBQVU7QUFBQSxJQUNmO0FBQUEsSUFFTyxhQUFtQjtBQUN4QixVQUFJLEtBQUssb0JBQW9CLE1BQU07QUFDakMsZUFBTyxjQUFjLEtBQUssZUFBZTtBQUN6QyxhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCO0FBQ0EsV0FBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLFdBQUssVUFBVSxZQUFZO0FBQUEsSUFDN0I7QUFBQSxJQUVPLGNBQXVCO0FBQzVCLGFBQU8sQ0FBQyxLQUFLLGNBQWMsVUFBVSxTQUFTLFFBQVE7QUFBQSxJQUN4RDtBQUFBLElBRVEsVUFBVSxNQUFvQjtBQUNwQyxXQUFLLFdBQVc7QUFDaEIsV0FBSyxVQUFVLFlBQVk7QUFDM0IsV0FBSyxjQUFjLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDOUM7QUFBQSxJQUVPLGlCQUFpQixLQUFpQixZQUErQjtBQUN0RSxZQUFNLElBQUksU0FBUyxHQUFHO0FBQ3RCLFdBQUssVUFBVTtBQUFBO0FBQUE7QUFBQSxxQ0FHa0IsRUFBRSxLQUFLO0FBQUEsZ0VBQ29CLEVBQUUsS0FBSztBQUFBO0FBQUE7QUFBQTtBQUFBLHNDQUlqQyxFQUFFLFlBQVk7QUFBQTtBQUFBLGdEQUVKLEVBQUUsV0FBVztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxLQU14RDtBQUNELGVBQVMsZUFBZSxrQkFBa0IsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzNFLGNBQU0sUUFBUSxlQUFlO0FBQzdCLGFBQUssV0FBVztBQUNoQixxQkFBYTtBQUFBLE1BQ2YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLGNBQWMsT0FBa0IsUUFBc0I7QUFDM0QsWUFBTSxPQUFPLE1BQU0sTUFBTTtBQUN6QixZQUFNLFNBQVMsV0FBVztBQUMxQixZQUFNLGdCQUFnQixNQUFNLGlCQUFpQixTQUFTLE1BQU07QUFDNUQsWUFBTSxVQUFVLEtBQUssWUFBWSxTQUFTLEtBQUssU0FBUyxJQUFJO0FBQzVELFlBQU0sYUFBYSxVQUFVLE1BQU0sa0JBQWtCLFNBQVMsUUFBUSxFQUFFLElBQUk7QUFFNUUsWUFBTSxhQUFhLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxNQUFNLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFDcEUsWUFBTSxZQUFZLE1BQU0sT0FBTyxPQUFPLE1BQU0sVUFBVTtBQUN0RCxZQUFNLFdBQVcsQ0FBQyxVQUFVLENBQUMsaUJBQWlCLE1BQU0sU0FBUyxLQUFLO0FBQ2xFLFlBQU0sY0FBYyxLQUFLLElBQUksS0FBSyxNQUFNLFdBQVcsTUFBTSxTQUFTLEVBQUU7QUFDcEUsWUFBTSxhQUFhLFVBQVUsTUFBTSxRQUFRLE1BQU0sWUFBWSxNQUFNLFVBQVU7QUFFN0UsWUFBTSxjQUFjLFVBQ2hCO0FBQUE7QUFBQSx3RUFFaUUsUUFBUSxhQUFhLE1BQU8sQ0FBQztBQUFBO0FBQUEscUdBRUQsUUFBUSxJQUFJO0FBQUE7QUFBQSxnQkFFakcsYUFBYSx5Q0FBeUMsSUFBSSxRQUFRLGFBQWEsZUFBZSxRQUFRLGNBQWMsYUFBYTtBQUFBO0FBQUEsMERBRXZGLFFBQVEsV0FBVztBQUFBO0FBQUE7QUFBQSxVQUlyRTtBQUVKLFdBQUssVUFBVTtBQUFBO0FBQUE7QUFBQSxxQ0FHa0IsS0FBSyxNQUFNO0FBQUEsZ0VBQ2dCLEtBQUssSUFBSTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSw4Q0FNM0IsS0FBSyxjQUFjO0FBQUE7QUFBQSxVQUV2RCxXQUFXO0FBQUE7QUFBQSxZQUdULENBQUMsU0FDRztBQUFBO0FBQUE7QUFBQTtBQUFBLHFDQUlxQixLQUFLLFNBQVMsK0NBQStDLEtBQUssaUJBQWlCLE1BQU0sY0FBYyxtQ0FBbUMsS0FBSyxZQUFZLG1CQUFtQixXQUFXLENBQUMsYUFBYSxpQkFBaUIsUUFBUSxJQUFJLGNBQWMsRUFBRTtBQUFBO0FBQUEsK0RBRTFOLFdBQVcsS0FBSyxVQUFVO0FBQUEsa0JBQ3ZFLGdCQUFnQix3QkFBd0IsTUFBTSxRQUFRLEtBQUssWUFBWSxvQkFBb0IsZ0JBQWdCO0FBQUE7QUFBQTtBQUFBLGNBSTdHO0FBQUE7QUFBQTtBQUFBO0FBQUEsaURBSWlDLE1BQU0sUUFBUSxnREFBZ0QsV0FBVztBQUFBO0FBQUEsaUVBRXpELGFBQWEsS0FBSyxVQUFVO0FBQUEsa0JBQzNFLE1BQU0sU0FBUyxNQUFNLFdBQVcsY0FBYyxZQUFZLFdBQVcsVUFBVTtBQUFBO0FBQUE7QUFBQSxXQUl2RjtBQUFBO0FBQUE7QUFBQTtBQUFBLHlHQUkrRixVQUFVO0FBQUE7QUFBQSxpRUFFbEQsWUFBWSxLQUFLLFVBQVU7QUFBQSxnQkFDNUUsTUFBTSxRQUFRLE1BQU0sdUJBQXVCLGdCQUFnQixVQUFVLFVBQVU7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLEtBUTFGO0FBRUQsWUFBTSxRQUFRLE1BQU07QUFDbEIsY0FBTSxRQUFRLGVBQWU7QUFDN0IsYUFBSyxXQUFXO0FBQUEsTUFDbEI7QUFDQSxlQUFTLGVBQWUsZUFBZSxHQUFHLGlCQUFpQixTQUFTLEtBQUs7QUFDekUsZUFBUyxlQUFlLGlCQUFpQixHQUFHLGlCQUFpQixTQUFTLEtBQUs7QUFDM0UsZUFBUyxlQUFlLGNBQWMsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZFLGFBQUssR0FBRyxjQUFjLE1BQU07QUFBQSxNQUM5QixDQUFDO0FBQ0QsZUFBUyxlQUFlLGdCQUFnQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDekUsYUFBSyxHQUFHLGVBQWU7QUFBQSxNQUN6QixDQUFDO0FBQ0QsZUFBUyxlQUFlLGVBQWUsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3hFLGFBQUssR0FBRyxhQUFhO0FBQUEsTUFDdkIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLGdCQUFnQixPQUFrQixrQkFBZ0M7QUFDdkUsWUFBTSxPQUFPLFFBQVEsbUJBQW1CLENBQUM7QUFDekMsWUFBTSxZQUFZLEtBQUssSUFBSSxNQUFNLFFBQVEsR0FBRztBQUM1QyxVQUFJLGFBQWEsS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLFlBQVksSUFBSSxDQUFDO0FBQzFELFVBQUksZ0JBQWdCLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxZQUFZLElBQUksQ0FBQztBQUM3RCxVQUFJLGtCQUFrRDtBQUV0RCxXQUFLLFVBQVU7QUFBQTtBQUFBO0FBQUE7QUFBQSw2RkFJMEUsZ0JBQWdCO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSw0Q0FLakUsS0FBSyxXQUFXLHVDQUF1QyxNQUFNLE1BQU07QUFBQSw4RUFDakMsS0FBSyxhQUFhO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsNENBT3BELGFBQWEsYUFBYSxLQUFLLE1BQU0sZ0JBQWdCLElBQUksQ0FBQztBQUFBO0FBQUEsK0RBRXZDLEtBQUssSUFBSSxHQUFHLE1BQU0sTUFBTSxDQUFDLHFCQUFxQixhQUFhO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLHlDQU1qRixVQUFVO0FBQUE7QUFBQSw0REFFUyxLQUFLLElBQUksR0FBRyxNQUFNLE1BQU0sQ0FBQyxxQkFBcUIsVUFBVTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxrR0FZbEIsZ0JBQWdCO0FBQUE7QUFBQSxLQUU3RztBQUVELFlBQU0sY0FBYyxTQUFTLGVBQWUsY0FBYztBQUMxRCxZQUFNLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFDcEQsWUFBTSxjQUFjLFNBQVMsZUFBZSxvQkFBb0I7QUFDaEUsWUFBTSxXQUFXLFNBQVMsZUFBZSxpQkFBaUI7QUFDMUQsWUFBTSxhQUFhLFNBQVMsZUFBZSxvQkFBb0I7QUFDL0QsWUFBTSxhQUFhLFNBQVMsZUFBZSxvQkFBb0I7QUFFL0QsWUFBTSxhQUF3RTtBQUFBLFFBQzVFLE9BQU8sU0FBUyxlQUFlLFdBQVc7QUFBQSxRQUMxQyxXQUFXLFNBQVMsZUFBZSxlQUFlO0FBQUEsUUFDbEQsTUFBTSxTQUFTLGVBQWUsVUFBVTtBQUFBLE1BQzFDO0FBRUEsWUFBTSxVQUFVLE1BQU07QUFDcEIsd0JBQWdCLFNBQVMsWUFBWSxPQUFPLEVBQUU7QUFDOUMscUJBQWEsU0FBUyxTQUFTLE9BQU8sRUFBRTtBQUN4QyxjQUFNLFFBQVEsZ0JBQWdCO0FBQzlCLGNBQU0sWUFBWSxNQUFNLFNBQVM7QUFDakMsY0FBTSxlQUFlLEtBQUssTUFBTSxnQkFBZ0IsSUFBSTtBQUNwRCxjQUFNLG9CQUFvQixLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxNQUFNLFdBQVcsS0FBSyxnQkFBZ0IsWUFBWSxDQUFDO0FBRXZHLG9CQUFZLGNBQWMsR0FBRyxhQUFhLGFBQWEsWUFBWTtBQUNuRSxpQkFBUyxjQUFjLEdBQUcsVUFBVSxZQUFZLGNBQWMsS0FBSyxzQkFBc0Isc0JBQXNCO0FBRS9HLG1CQUFXLENBQUMsR0FBRyxHQUFHLEtBQUssT0FBTyxRQUFRLFVBQVUsR0FBRztBQUNqRCxjQUFJLFVBQVUsT0FBTyxlQUFlLE1BQU0sZUFBZTtBQUFBLFFBQzNEO0FBRUEsWUFBSSxZQUFZLEdBQUc7QUFDakIscUJBQVcsWUFBWSwwREFBMEQsQ0FBQyxTQUFTO0FBQzNGLHFCQUFXLFdBQVc7QUFBQSxRQUN4QixPQUFPO0FBQ0wscUJBQVcsWUFBWSwrQkFBK0IsU0FBUyxzRUFBc0UsaUJBQWlCO0FBQ3RKLHFCQUFXLFdBQVc7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFFQSxrQkFBWSxpQkFBaUIsU0FBUyxPQUFPO0FBQzdDLGVBQVMsaUJBQWlCLFNBQVMsT0FBTztBQUUxQyxNQUFDLENBQUMsU0FBUyxhQUFhLE1BQU0sRUFBWSxRQUFRLENBQUMsTUFBTTtBQUN2RCxtQkFBVyxDQUFDLEVBQUUsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxnQkFBTSxRQUFRLGVBQWU7QUFDN0IsNEJBQWtCO0FBQ2xCLGtCQUFRO0FBQUEsUUFDVixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBRUQsZUFBUyxlQUFlLGdCQUFnQixFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDekUsYUFBSyxHQUFHLFVBQVU7QUFDbEIsWUFBSSxLQUFLLFdBQVc7QUFDbEIsZUFBSyxnQkFBZ0IsS0FBSyxXQUFXLGdCQUFnQjtBQUFBLFFBQ3ZEO0FBQUEsTUFDRixDQUFDO0FBRUQsaUJBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUN6QyxjQUFNLFFBQVEsWUFBWTtBQUMxQixhQUFLLFdBQVc7QUFDaEIsYUFBSyxHQUFHLGNBQWMsWUFBWSxlQUFlLGVBQWU7QUFBQSxNQUNsRSxDQUFDO0FBRUQsY0FBUTtBQUFBLElBQ1Y7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFlBQU0sUUFBUSxLQUFLO0FBQ25CLFVBQUksQ0FBQyxNQUFPO0FBQ1osV0FBSyxVQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsdUNBYW9CLE1BQU0sU0FBUztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLEtBT2pEO0FBQ0QsZUFBUyxlQUFlLGdCQUFnQixFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDekUsY0FBTSxRQUFRLGVBQWU7QUFDN0IsYUFBSyxXQUFXO0FBQUEsTUFDbEIsQ0FBQztBQUNELGVBQVMsZUFBZSxpQkFBaUIsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzFFLGFBQUssV0FBVztBQUNoQixhQUFLLEdBQUcsVUFBVTtBQUFBLE1BQ3BCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxtQkFBbUIsT0FBa0IsUUFBc0I7QUFDaEUsWUFBTSxPQUFPLE1BQU0sTUFBTTtBQUN6QixZQUFNLGFBQWEsTUFBTSxTQUFTLEtBQUssTUFBTSxVQUFVO0FBQ3ZELFlBQU0sVUFBVSxNQUFNLFVBQVU7QUFFaEMsV0FBSyxVQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUEsNkVBSTBELEtBQUssSUFBSTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUZBS0wsS0FBSyxJQUFJO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGdFQVMxQixhQUFhLEtBQUssVUFBVTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGdFQU81QixVQUFVLEtBQUssVUFBVTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEseUJBS2hFLEtBQUssSUFBSTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxLQU03QjtBQUVELGVBQVMsZUFBZSxpQkFBaUIsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzFFLGFBQUssV0FBVztBQUNoQixhQUFLLEdBQUcsbUJBQW1CLFFBQVEsU0FBUztBQUFBLE1BQzlDLENBQUM7QUFDRCxlQUFTLGVBQWUsY0FBYyxFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDdkUsYUFBSyxXQUFXO0FBQ2hCLGFBQUssR0FBRyxtQkFBbUIsUUFBUSxNQUFNO0FBQUEsTUFDM0MsQ0FBQztBQUNELGVBQVMsZUFBZSxpQkFBaUIsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzFFLGNBQU0sUUFBUSxlQUFlO0FBQzdCLGFBQUssV0FBVztBQUNoQixhQUFLLEdBQUcsbUJBQW1CLFFBQVEsU0FBUztBQUFBLE1BQzlDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxvQkFBb0IsVUFBd0I7QUFDakQsWUFBTSxRQUFRLGVBQWU7QUFHN0IsWUFBTSxRQUFRO0FBQUEsUUFDWixFQUFFLElBQUksR0FBRyxHQUFHLEtBQUssS0FBSyxPQUFPLElBQUksSUFBSSxHQUFHLEtBQUssS0FBSyxPQUFPLElBQUksR0FBRztBQUFBLFFBQ2hFLEVBQUUsSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLE9BQU8sSUFBSSxJQUFJLEdBQUcsS0FBSyxLQUFLLE9BQU8sSUFBSSxHQUFHO0FBQUEsUUFDaEUsRUFBRSxJQUFJLEdBQUcsR0FBRyxLQUFLLEtBQUssT0FBTyxJQUFJLElBQUksR0FBRyxLQUFLLEtBQUssT0FBTyxJQUFJLEdBQUc7QUFBQSxRQUNoRSxFQUFFLElBQUksR0FBRyxHQUFHLEtBQUssS0FBSyxPQUFPLElBQUksSUFBSSxHQUFHLEtBQUssS0FBSyxPQUFPLElBQUksR0FBRztBQUFBLE1BQ2xFO0FBRUEsVUFBSSxlQUFlO0FBQ25CLFVBQUksZ0JBQWdCO0FBQ3BCLFlBQU0sYUFBYTtBQUVuQixXQUFLLFVBQVU7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsOERBUzJDLE1BQU0sUUFBUSxFQUFFLElBQUk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFlBS3RFLE1BQ0M7QUFBQSxRQUNDLENBQUMsTUFDQywwQ0FBMEMsRUFBRSxPQUFPLElBQUksU0FBUyxFQUFFLGdCQUFnQixFQUFFLEVBQUUsaUJBQWlCLEVBQUUsQ0FBQyxTQUFTLEVBQUUsQ0FBQyxPQUFPLEVBQUUsRUFBRTtBQUFBLE1BQ3JJLEVBQ0MsS0FBSyxFQUFFLENBQUM7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsS0FZaEI7QUFFRCxZQUFNLE1BQU0sU0FBUyxlQUFlLGFBQWE7QUFDakQsWUFBTSxPQUFPLFNBQVMsZUFBZSxZQUFZO0FBQ2pELFlBQU0sTUFBTSxTQUFTLGVBQWUsV0FBVztBQUMvQyxZQUFNLFdBQVcsTUFBTSxLQUFLLEtBQUssVUFBVSxpQkFBaUIsWUFBWSxDQUFDO0FBRXpFLFlBQU0sU0FBUyxDQUFDLFlBQXFCO0FBQ25DLGFBQUssV0FBVztBQUNoQixhQUFLLEdBQUcsZ0JBQWdCLE9BQU87QUFBQSxNQUNqQztBQUVBLFlBQU0sY0FBYyxNQUFNO0FBQ3hCLFlBQUksUUFBUTtBQUNaLGlCQUFTLElBQUksR0FBRyxJQUFJLGVBQWUsR0FBRyxLQUFLO0FBQ3pDLGdCQUFNLElBQUksTUFBTSxDQUFDO0FBQ2pCLGdCQUFNLElBQUksTUFBTSxJQUFJLENBQUM7QUFDckIsbUJBQVMsYUFBYSxFQUFFLENBQUMsU0FBUyxFQUFFLENBQUMsU0FBUyxFQUFFLENBQUMsU0FBUyxFQUFFLENBQUM7QUFBQSxRQUMvRDtBQUNBLFlBQUksWUFBWTtBQUFBLE1BQ2xCO0FBRUEsZUFBUyxRQUFRLENBQUMsUUFBUTtBQUN4QixZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZ0JBQU0sTUFBTSxTQUFTLElBQUksUUFBUSxRQUFRLEtBQUssRUFBRTtBQUNoRCxjQUFJLFFBQVEsY0FBYztBQUN4QixrQkFBTSxRQUFRLHFCQUFxQjtBQUNuQyxnQkFBSSxVQUFVLE9BQU8sTUFBTTtBQUMzQixnQkFBSSxVQUFVLElBQUksTUFBTTtBQUN4QjtBQUNBLHdCQUFZO0FBQ1osZ0JBQUksZUFBZSxHQUFHO0FBQ3BCLHFCQUFPLElBQUk7QUFDWDtBQUFBLFlBQ0Y7QUFDQSxrQkFBTSxVQUFVLFNBQVMsS0FBSyxDQUFDLE1BQU0sU0FBUyxFQUFFLFFBQVEsUUFBUSxLQUFLLEVBQUUsTUFBTSxZQUFZO0FBQ3pGLHFCQUFTLFVBQVUsSUFBSSxNQUFNO0FBQUEsVUFDL0IsT0FBTztBQUVMLGtCQUFNLFFBQVEsaUJBQWlCLElBQUk7QUFDbkMsNEJBQWdCLEtBQUssSUFBSSxLQUFLLGdCQUFnQixDQUFDO0FBQUEsVUFDakQ7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNILENBQUM7QUFFRCxXQUFLLGtCQUFrQixPQUFPLFlBQVksTUFBTTtBQUM5Qyx5QkFBa0IsTUFBTSxhQUFjO0FBQ3RDLGFBQUssTUFBTSxRQUFRLEdBQUcsS0FBSyxJQUFJLEtBQUssYUFBYSxDQUFDO0FBQ2xELFlBQUksY0FBYyxHQUFHLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxhQUFhLENBQUMsQ0FBQztBQUM3RCxZQUFJLGlCQUFpQixLQUFLO0FBQ3hCLGlCQUFPLEtBQUs7QUFBQSxRQUNkO0FBQUEsTUFDRixHQUFHLEdBQUc7QUFBQSxJQUNSO0FBQUEsSUFFTyxrQkFBa0IsV0FBOEI7QUFDckQsWUFBTSxlQUFlLE9BQU8sT0FBTyxRQUFRLEVBQ3hDLElBQUksQ0FBQyxNQUFNO0FBQ1YsY0FBTSxXQUFXLFVBQVUsU0FBUyxFQUFFLEVBQUU7QUFDeEMsZUFBTztBQUFBLHFEQUNzQyxXQUFXLElBQUksSUFBSTtBQUFBLGdHQUN5QixFQUFFLGFBQWEsTUFBTyxDQUFDO0FBQUEsd0RBQ2hFLEVBQUUsSUFBSTtBQUFBLG9EQUNWLFdBQVcsY0FBYyxRQUFRLE1BQU0sRUFBRSxVQUFVLEVBQUUsSUFBSSxFQUFFO0FBQUE7QUFBQTtBQUFBLE1BR3pHLENBQUMsRUFDQSxLQUFLLEVBQUU7QUFFVixZQUFNLGVBQWUsU0FBUztBQUFBLFFBQzVCLENBQUMsTUFBTTtBQUFBO0FBQUEscUNBRXdCLEVBQUUsSUFBSTtBQUFBLHNEQUNXLEVBQUUsZ0JBQWdCO0FBQUEsK0ZBQ3VCLEVBQUUsaUJBQWlCO0FBQUE7QUFBQTtBQUFBLE1BRzlHLEVBQUUsS0FBSyxFQUFFO0FBRVQsV0FBSyxVQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLDJHQVN3RixVQUFVLE1BQU07QUFBQSxtRUFDeEQsWUFBWTtBQUFBO0FBQUEsZUFFaEUsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsS0FLdEI7QUFFRCxZQUFNLFFBQVEsTUFBTTtBQUNsQixjQUFNLFFBQVEsZUFBZTtBQUM3QixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUNBLGVBQVMsZUFBZSxtQkFBbUIsRUFBRyxpQkFBaUIsU0FBUyxLQUFLO0FBQzdFLGVBQVMsZUFBZSxnQkFBZ0IsRUFBRyxpQkFBaUIsU0FBUyxLQUFLO0FBQUEsSUFDNUU7QUFBQSxJQUVPLGlCQUFpQixPQUF3QjtBQUM5QyxZQUFNLFFBQVEsaUJBQWlCO0FBQy9CLFlBQU0sT0FDSixNQUFNLFNBQVMsTUFDWCw2QkFDQSxNQUFNLFNBQVMsTUFDYiwrQkFDQTtBQUVSLFlBQU0sZUFDSixNQUFNLGtCQUFrQixTQUFTLElBQzdCLE1BQU0sa0JBQ0gsSUFBSSxDQUFDLE9BQU87QUFDWCxjQUFNLElBQUksU0FBUyxFQUFFO0FBQ3JCLGVBQU87QUFBQTtBQUFBLHNHQUVrRixFQUFFLGFBQWEsTUFBTyxDQUFDO0FBQUEsOERBQ2hFLEVBQUUsSUFBSTtBQUFBO0FBQUE7QUFBQSxNQUd4RCxDQUFDLEVBQ0EsS0FBSyxFQUFFLElBQ1Y7QUFFTixXQUFLLFVBQVU7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGlEQWM4QixJQUFJO0FBQUEsaURBQ0osTUFBTSxLQUFLLCtDQUErQyxNQUFNLFNBQVM7QUFBQSw2Q0FDN0UsTUFBTSxRQUFRLDhDQUE4QyxNQUFNLFNBQVMsOENBQThDLE1BQU0sUUFBUTtBQUFBO0FBQUE7QUFBQSx1Q0FHN0ksWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsS0FLOUM7QUFFRCxlQUFTLGVBQWUsb0JBQW9CLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUM3RSxjQUFNLFFBQVEsWUFBWTtBQUMxQixhQUFLLFdBQVc7QUFDaEIsYUFBSyxHQUFHLFVBQVU7QUFBQSxNQUNwQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sa0JBQWtCLE9BQXdCO0FBQy9DLFlBQU0sUUFBUSxnQkFBZ0I7QUFDOUIsV0FBSyxVQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSw4Q0FRMkIsTUFBTSxjQUFjO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxtQ0FRL0IsTUFBTSxNQUFNLHFEQUFxRCxNQUFNLFFBQVEsMENBQTBDLE1BQU0sS0FBSztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxLQU1sSztBQUVELGVBQVMsZUFBZSxxQkFBcUIsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlFLGNBQU0sUUFBUSxZQUFZO0FBQzFCLGFBQUssV0FBVztBQUNoQixhQUFLLEdBQUcsVUFBVTtBQUFBLE1BQ3BCLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjs7O0FQdHhCQSxNQUFNLGlCQUFpQjtBQUV2QixXQUFTLG1CQUFtQixXQUFtQixPQUEyQjtBQUN4RSxVQUFNLEtBQUssUUFBUSxDQUFDO0FBQ3BCLFdBQU87QUFBQSxNQUNMLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxNQUNULFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLGdCQUFnQjtBQUFBLE1BQ2hCLG1CQUFtQixDQUFDLFlBQVk7QUFBQSxNQUNoQyxrQkFBa0IsQ0FBQztBQUFBLE1BQ25CLG1CQUFtQixDQUFDO0FBQUEsTUFDcEIsa0JBQWtCLEdBQUcsZ0JBQWdCLENBQUMsR0FBRyxhQUFhLElBQUksQ0FBQztBQUFBLE1BQzNELGdCQUFnQixHQUFHLGFBQWEsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sUUFBUSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQzdELGNBQWMsQ0FBQztBQUFBLE1BQ2YsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsT0FBTztBQUFBLE1BQ1A7QUFBQSxNQUNBLGdCQUFnQjtBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLGlCQUFOLE1BQXFCO0FBQUEsSUFDWCxNQUFNLElBQUksc0JBQStCO0FBQUEsSUFDekM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsYUFBZ0M7QUFBQSxJQUNoQyxxQkFBb0M7QUFBQSxJQUNwQyxTQUFTO0FBQUEsSUFFakIsY0FBYztBQUNaLFdBQUssUUFBUSxtQkFBbUIsR0FBRyxNQUFNLFFBQVEsQ0FBQztBQUVsRCxXQUFLLE1BQU0sSUFBSSxjQUFjO0FBQUEsUUFDM0IsYUFBYSxNQUFNLEtBQUssVUFBVTtBQUFBLFFBQ2xDLGVBQWUsQ0FBQyxXQUFXLEtBQUssWUFBWSxNQUFNO0FBQUEsUUFDbEQsY0FBYyxNQUFNLEtBQUssaUJBQWlCO0FBQUEsUUFDMUMsZ0JBQWdCLE1BQU0sS0FBSyxtQkFBbUI7QUFBQSxRQUM5QyxlQUFlLENBQUMsYUFBYSxnQkFBZ0IsWUFDM0MsS0FBSyxrQkFBa0IsYUFBYSxnQkFBZ0IsT0FBTztBQUFBLFFBQzdELFdBQVcsTUFBTSxLQUFLLGNBQWM7QUFBQSxRQUNwQyxvQkFBb0IsQ0FBQyxRQUFRLFdBQVcsS0FBSyx1QkFBdUIsUUFBUSxNQUFNO0FBQUEsUUFDbEYsaUJBQWlCLENBQUMsWUFBWSxLQUFLLG9CQUFvQixPQUFPO0FBQUEsUUFDOUQsZ0JBQWdCLENBQUMsU0FBUyxLQUFLLG1CQUFtQixJQUFJO0FBQUEsUUFDdEQsY0FBYyxNQUFNLEtBQUssaUJBQWlCO0FBQUEsUUFDMUMsV0FBVyxNQUFNLEtBQUssWUFBWTtBQUFBLFFBQ2xDLG1CQUFtQixNQUFNLEtBQUsscUJBQXFCO0FBQUEsTUFDckQsQ0FBQztBQUVELFdBQUssSUFBSSxHQUFHLGVBQWUsTUFBTTtBQUMvQixhQUFLLGFBQWEsS0FBSyxXQUFXLE1BQU0sU0FBUyxZQUFZO0FBQzdELGFBQUssV0FBVyxlQUFlLEtBQUssTUFBTSxXQUFXO0FBQ3JELGFBQUssUUFBUTtBQUFBLE1BQ2YsQ0FBQztBQUVELFdBQUssSUFBSSxHQUFHLGdCQUFnQixDQUFDLFdBQVcsS0FBSyxnQkFBZ0IsTUFBTSxDQUFDO0FBQ3BFLFdBQUssSUFBSSxHQUFHLGdCQUFnQixDQUFDLFdBQVcsS0FBSyxrQkFBa0IsTUFBTSxDQUFDO0FBRXRFLFlBQU0sU0FBdUM7QUFBQSxRQUMzQyxNQUFNLGVBQUFFLFFBQU87QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLFFBQ2pCLE9BQU87QUFBQSxVQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsVUFDbkIsT0FBTyxPQUFPO0FBQUEsVUFDZCxRQUFRLE9BQU87QUFBQSxRQUNqQjtBQUFBLFFBQ0EsUUFBUTtBQUFBLFVBQ04sV0FBVztBQUFBLFVBQ1gsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxPQUFPLENBQUMsVUFBVTtBQUFBLE1BQ3BCO0FBRUEsV0FBSyxhQUFhLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFDeEMsV0FBSyxXQUFXLE1BQU0sTUFBTSxjQUFjO0FBQUEsUUFDeEMsS0FBSyxLQUFLO0FBQUEsUUFDVixVQUFVLE1BQU0sS0FBSztBQUFBLE1BQ3ZCLENBQUM7QUFFRCxXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGVBQWU7QUFDcEIsWUFBTSxLQUFLO0FBQUEsSUFDYjtBQUFBLElBRUEsTUFBYyxpQkFBZ0M7QUFDNUMsWUFBTSxPQUFPLE1BQU0sVUFBa0IsZ0JBQWdCLENBQUM7QUFDdEQsVUFBSSxPQUFPLFNBQVMsSUFBSSxLQUFLLE9BQU8sS0FBSyxNQUFNLFdBQVc7QUFDeEQsYUFBSyxNQUFNLFlBQVk7QUFBQSxNQUN6QjtBQUNBLHVCQUFpQixPQUFPLEVBQUUsQ0FBQyxjQUFjLEdBQUcsS0FBSyxNQUFNLFVBQVUsSUFBSSxFQUFFLFlBQVksS0FBTSxDQUFDO0FBQUEsSUFDNUY7QUFBQSxJQUVRLGVBQXVCO0FBQzdCLGFBQ0UsS0FBSyxNQUFNLFdBQ1gsS0FBSyxNQUFNLGtCQUFrQixTQUFTLEtBQ3RDLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxTQUFTLENBQUMsSUFBSSxLQUNyQyxLQUFLLE9BQU8sS0FBSyxNQUFNLFlBQVksS0FBSyxNQUFNLFlBQVksR0FBRztBQUFBLElBRWpFO0FBQUEsSUFFUSxVQUFnQjtBQUN0QixXQUFLLE1BQU0sUUFBUSxLQUFLLGFBQWE7QUFDckMsVUFBSSxLQUFLLE1BQU0sUUFBUSxLQUFLLE1BQU0sV0FBVztBQUMzQyxhQUFLLE1BQU0sWUFBWSxLQUFLLE1BQU07QUFBQSxNQUNwQztBQUNBLFdBQUssSUFBSSxLQUFLLEtBQUssS0FBSztBQUN4QixXQUFLLFlBQVksa0JBQWtCO0FBQ25DLFdBQUssd0JBQXdCO0FBQUEsSUFDL0I7QUFBQSxJQUVRLGlCQUFpQixLQUFpQixPQUE2QjtBQUNyRSxVQUFJLEtBQUssTUFBTSxhQUFhLFNBQVMsR0FBRyxHQUFHO0FBQ3pDLGdCQUFRO0FBQ1IsZUFBTztBQUFBLE1BQ1Q7QUFDQSxXQUFLLE1BQU0sYUFBYSxLQUFLLEdBQUc7QUFDaEMsV0FBSyxJQUFJLGlCQUFpQixLQUFLLEtBQUs7QUFDcEMsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLFlBQWtCO0FBQ3ZCLFVBQUksS0FBSyxNQUFNLFdBQVcsUUFBUztBQUNuQyxXQUFLLE1BQU0sU0FBUztBQUNwQixXQUFLLE1BQU0saUJBQWlCO0FBQzVCLFdBQUssTUFBTSxlQUFlO0FBQzFCLFdBQUssUUFBUTtBQUNiLFdBQUssSUFBSSxVQUFVLCtEQUErRDtBQUFBLElBQ3BGO0FBQUEsSUFFTyxjQUFvQjtBQUN6QixZQUFNLE9BQU8sS0FBSyxNQUFNO0FBQ3hCLFlBQU0sUUFBUSxLQUFLLE1BQU07QUFDekIsV0FBSyxRQUFRLG1CQUFtQixNQUFNLEtBQUs7QUFDM0MsV0FBSyxNQUFNLFNBQVM7QUFDcEIsV0FBSyxNQUFNLGlCQUFpQjtBQUM1QixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLFlBQVksZUFBZSxZQUFZO0FBQzVDLFdBQUssUUFBUTtBQUNiLFdBQUssSUFBSSxVQUFVLDhDQUE4QztBQUFBLElBQ25FO0FBQUEsSUFFUSxtQkFBbUIsTUFBNkI7QUFDdEQsVUFBSSxTQUFTLFFBQVE7QUFDbkIsYUFBSyxNQUFNLGlCQUFpQjtBQUM1QixhQUFLLElBQUksVUFBVSw0REFBNEQ7QUFBQSxNQUNqRixPQUFPO0FBQ0wsYUFBSyxNQUFNLGVBQWU7QUFBQSxNQUM1QjtBQUNBLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixXQUFLLE1BQU0sUUFBUSxNQUFNLFdBQVc7QUFDcEMsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFVBQUksS0FBSyxNQUFNLFdBQVcsYUFBYSxLQUFLLE1BQU0sUUFBUztBQUMzRCxXQUFLLElBQUksY0FBYyxLQUFLLE9BQU8sS0FBSyxNQUFNLFdBQVc7QUFBQSxJQUMzRDtBQUFBLElBRU8sZ0JBQWdCLFFBQXNCO0FBQzNDLFVBQUksS0FBSyxNQUFNLFdBQVcsYUFBYSxLQUFLLE1BQU0sV0FBVyxLQUFLLElBQUksWUFBWSxFQUFHO0FBR3JGLFVBQUksS0FBSyxNQUFNLGdCQUFnQjtBQUM3QixhQUFLLE1BQU0saUJBQWlCO0FBQUEsTUFDOUI7QUFFQSxVQUFJLFdBQVcsS0FBSyxNQUFNLGFBQWE7QUFDckMsY0FBTSxRQUFRLGVBQWU7QUFDN0IsYUFBSyxxQkFBcUI7QUFDMUI7QUFBQSxNQUNGO0FBRUEsWUFBTSxZQUFZLGFBQWEsS0FBSyxNQUFNLGFBQWEsS0FBSyxNQUFNLE1BQU07QUFDeEUsVUFBSSxDQUFDLFVBQVUsU0FBUyxNQUFNLEdBQUc7QUFDL0IsY0FBTSxRQUFRLGlCQUFpQixHQUFHO0FBQ2xDLGFBQUssSUFBSSxVQUFVLHlFQUF5RTtBQUM1RjtBQUFBLE1BQ0Y7QUFHQSxZQUFNLEtBQUssUUFBUSxLQUFLLE1BQU0sYUFBYSxNQUFNO0FBQ2pELFVBQUksS0FBSyxNQUFNLGVBQWUsU0FBUyxFQUFFLEdBQUc7QUFDMUMsYUFBSyxxQkFBcUI7QUFDMUIsYUFBSyxpQkFBaUIsV0FBVyxNQUFNO0FBQ3JDLGVBQUssSUFBSSxvQkFBb0IsTUFBTTtBQUFBLFFBQ3JDLENBQUM7QUFDRDtBQUFBLE1BQ0Y7QUFFQSxXQUFLLGVBQWUsTUFBTTtBQUFBLElBQzVCO0FBQUEsSUFFUSxlQUFlLFFBQXNCO0FBQzNDLFlBQU0sT0FBTyxLQUFLLE1BQU07QUFDeEIsV0FBSyxNQUFNLFVBQVU7QUFDckIsWUFBTSxRQUFRLGFBQWE7QUFDM0IsV0FBSyxZQUFZLGFBQWEsTUFBTSxNQUFNO0FBQzFDLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVRLG9CQUFvQixTQUF3QjtBQUNsRCxZQUFNLE9BQU8sS0FBSztBQUNsQixXQUFLLHFCQUFxQjtBQUMxQixVQUFJLENBQUMsS0FBTTtBQUVYLFlBQU0sS0FBSyxRQUFRLEtBQUssTUFBTSxhQUFhLElBQUk7QUFDL0MsV0FBSyxNQUFNLGlCQUFpQixLQUFLLE1BQU0sZUFBZSxPQUFPLENBQUMsTUFBTSxNQUFNLEVBQUU7QUFFNUUsVUFBSSxTQUFTO0FBQ1gsYUFBSyxNQUFNLFlBQVk7QUFDdkIsYUFBSyxJQUFJLFVBQVUsd0VBQXdFO0FBQUEsTUFDN0YsT0FBTztBQUNMLGFBQUssTUFBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxPQUFPLEVBQUU7QUFDbEQsYUFBSyxNQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFFBQVEsQ0FBQztBQUNuRCxhQUFLLElBQUksVUFBVSxtREFBbUQ7QUFDdEUsWUFBSSxLQUFLLFlBQVksRUFBRztBQUFBLE1BQzFCO0FBRUEsV0FBSyxlQUFlLElBQUk7QUFBQSxJQUMxQjtBQUFBLElBRVEsa0JBQWtCLFFBQXNCO0FBQzlDLFdBQUssTUFBTSxVQUFVO0FBQ3JCLFdBQUssTUFBTSxjQUFjO0FBQ3pCLFVBQUksQ0FBQyxLQUFLLE1BQU0sa0JBQWtCLFNBQVMsTUFBTSxHQUFHO0FBQ2xELGFBQUssTUFBTSxrQkFBa0IsS0FBSyxNQUFNO0FBQUEsTUFDMUM7QUFHQSxXQUFLLE1BQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sT0FBTyxDQUFDO0FBQ2pELFVBQUksS0FBSyxZQUFZLEVBQUc7QUFFeEIsV0FBSyxRQUFRO0FBR2IsWUFBTSxPQUFPLFFBQVEsS0FBSyxNQUFNLFNBQVMsQ0FBQztBQUMxQyxZQUFNLG9CQUFvQixLQUFLLFlBQVksTUFBTSxDQUFDLE9BQU8sS0FBSyxNQUFNLGtCQUFrQixTQUFTLEVBQUUsQ0FBQztBQUVsRyxVQUFJLFdBQVcsZ0JBQWdCLG1CQUFtQjtBQUNoRCxhQUFLLHNCQUFzQjtBQUMzQjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssTUFBTSxpQkFBaUIsU0FBUyxNQUFNLEdBQUc7QUFDaEQsY0FBTSxRQUFRLGdCQUFnQjtBQUM5QixhQUFLLGlCQUFpQixhQUFhLE1BQU07QUFDdkMsZUFBSyxJQUFJLG1CQUFtQixLQUFLLE9BQU8sTUFBTTtBQUFBLFFBQ2hELENBQUM7QUFDRDtBQUFBLE1BQ0Y7QUFHQSxVQUFJLFdBQVcsY0FBYztBQUMzQixhQUFLLGlCQUFpQixXQUFXLE1BQU07QUFDckMsZUFBSyxJQUFJLGNBQWMsS0FBSyxPQUFPLE1BQU07QUFBQSxRQUMzQyxDQUFDO0FBQUEsTUFDSCxPQUFPO0FBQ0wsYUFBSyxJQUFJLGNBQWMsS0FBSyxPQUFPLE1BQU07QUFBQSxNQUMzQztBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQVksUUFBc0I7QUFDeEMsWUFBTSxPQUFPLE1BQU0sTUFBTTtBQUN6QixVQUFJLEtBQUssTUFBTSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssS0FBSyxNQUFNLFFBQVEsS0FBSyxVQUFXO0FBRXZGLFlBQU0sUUFBUSxjQUFjO0FBQzVCLFdBQUssTUFBTSxTQUFTLEtBQUs7QUFDekIsV0FBSyxNQUFNLFlBQVksS0FBSyxpQkFBaUIsS0FBSyxNQUFNO0FBQ3hELFdBQUssTUFBTSxVQUFVLEtBQUs7QUFDMUIsV0FBSyxNQUFNLGlCQUFpQixLQUFLLE1BQU07QUFFdkMsVUFBSSxNQUFNLHNCQUFzQixLQUFLLElBQUksTUFBTSxLQUFLLGlCQUFpQixLQUFLLE1BQU0sY0FBYyxlQUFlLEtBQUssWUFBWTtBQUU5SCxVQUFJLEtBQUssYUFBYSxDQUFDLEtBQUssTUFBTSxrQkFBa0IsU0FBUyxLQUFLLFNBQVMsR0FBRztBQUM1RSxjQUFNLE9BQU8sU0FBUyxLQUFLLFNBQVM7QUFDcEMsYUFBSyxNQUFNLGtCQUFrQixLQUFLLEtBQUssU0FBUztBQUNoRCxhQUFLLE1BQU0sWUFBWSxLQUFLO0FBQzVCLGFBQUssTUFBTSxZQUFZLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxZQUFZLEtBQUssY0FBYztBQUMvRSxjQUFNLFFBQVEsWUFBWTtBQUMxQixjQUFNLFlBQVksS0FBSyxJQUFJLE9BQU8sS0FBSyxhQUFhLGVBQWUsS0FBSyxjQUFjO0FBQUEsTUFDeEY7QUFFQSxXQUFLLFFBQVE7QUFDYixXQUFLLElBQUksY0FBYyxLQUFLLE9BQU8sTUFBTTtBQUN6QyxXQUFLLElBQUksVUFBVSxLQUFLLElBQUk7QUFBQSxJQUM5QjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFlBQU0sT0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sTUFBTSxLQUFLLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFDbkUsVUFBSSxLQUFLLE1BQU0sUUFBUSxPQUFPLEtBQUssTUFBTSxTQUFTLEtBQU07QUFDeEQsWUFBTSxRQUFRLGNBQWM7QUFDNUIsV0FBSyxNQUFNLFVBQVU7QUFDckIsV0FBSyxNQUFNLE9BQU87QUFDbEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxJQUFJLGNBQWMsS0FBSyxPQUFPLEtBQUssTUFBTSxXQUFXO0FBQ3pELFdBQUssSUFBSSxVQUFVLHVDQUF1QztBQUFBLElBQzVEO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsWUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxXQUFXLEtBQUssTUFBTSxTQUFTLEVBQUU7QUFDdkUsVUFBSSxLQUFLLE1BQU0sU0FBUyxLQUFLLE1BQU0sWUFBWSxLQUFLLE1BQU0sU0FBUyxLQUFNO0FBQ3pFLFlBQU0sUUFBUSxjQUFjO0FBQzVCLFdBQUssTUFBTSxVQUFVO0FBQ3JCLFdBQUssTUFBTSxRQUFRLEtBQUssTUFBTTtBQUM5QixXQUFLLFFBQVE7QUFDYixXQUFLLElBQUksY0FBYyxLQUFLLE9BQU8sS0FBSyxNQUFNLFdBQVc7QUFDekQsV0FBSyxJQUFJLFVBQVUsaURBQWlEO0FBQUEsSUFDdEU7QUFBQSxJQUVRLHVCQUF1QixRQUFnQixRQUE4QztBQUMzRixVQUFJLFdBQVcsV0FBVztBQUN4QixhQUFLLElBQUksVUFBVSx1QkFBdUIsTUFBTSxNQUFNLEVBQUUsSUFBSSxrQ0FBa0M7QUFDOUY7QUFBQSxNQUNGO0FBRUEsVUFBSSxXQUFXLFdBQVc7QUFDeEIsWUFBSSxLQUFLLE1BQU0sUUFBUSxLQUFLLEtBQUssTUFBTSxTQUFTLEdBQUk7QUFDcEQsY0FBTSxRQUFRLFlBQVk7QUFDMUIsYUFBSyxNQUFNLFNBQVM7QUFDcEIsYUFBSyxNQUFNLFVBQVU7QUFDckIsYUFBSyxNQUFNLFlBQVk7QUFDdkIsYUFBSyxNQUFNLG1CQUFtQixLQUFLLE1BQU0saUJBQWlCLE9BQU8sQ0FBQyxNQUFNLE1BQU0sTUFBTTtBQUNwRixhQUFLLElBQUksVUFBVSxxQkFBcUIsTUFBTSxNQUFNLEVBQUUsSUFBSSxrQkFBa0I7QUFBQSxNQUM5RSxXQUFXLFdBQVcsUUFBUTtBQUM1QixZQUFJLEtBQUssTUFBTSxTQUFTLEdBQUk7QUFDNUIsY0FBTSxRQUFRLGFBQWE7QUFDM0IsYUFBSyxNQUFNLFVBQVU7QUFDckIsYUFBSyxNQUFNLFdBQVcsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFdBQVcsQ0FBQztBQUN6RCxhQUFLLE1BQU0sbUJBQW1CLEtBQUssTUFBTSxpQkFBaUIsT0FBTyxDQUFDLE1BQU0sTUFBTSxNQUFNO0FBQ3BGLGFBQUssSUFBSSxVQUFVLHNCQUFzQixNQUFNLE1BQU0sRUFBRSxJQUFJLG9CQUFvQjtBQUMvRSxZQUFJLEtBQUssWUFBWSxFQUFHO0FBQUEsTUFDMUI7QUFFQSxXQUFLLFFBQVE7QUFDYixXQUFLLElBQUksY0FBYyxLQUFLLE9BQU8sTUFBTTtBQUFBLElBQzNDO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsWUFBTSxhQUFhLE1BQU07QUFDdkIsY0FBTSxRQUFRLGNBQWM7QUFDNUIsYUFBSyxNQUFNLFVBQVU7QUFDckIsYUFBSyxNQUFNLFlBQVksS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFlBQVksRUFBRTtBQUM1RCxhQUFLLFFBQVE7QUFDYixZQUFJLENBQUMsS0FBSyxZQUFZLEdBQUc7QUFDdkIsZUFBSyxJQUFJLFVBQVUsMERBQTBEO0FBQUEsUUFDL0U7QUFBQSxNQUNGO0FBRUEsVUFBSSxDQUFDLEtBQUssTUFBTSxhQUFhLFNBQVMsVUFBVSxHQUFHO0FBQ2pELGFBQUssaUJBQWlCLFlBQVksVUFBVTtBQUFBLE1BQzlDLE9BQU87QUFDTCxtQkFBVztBQUFBLE1BQ2I7QUFBQSxJQUNGO0FBQUEsSUFFUSx3QkFBOEI7QUFFcEMsVUFBSSxLQUFLLE1BQU0sVUFBVSxHQUFHO0FBQzFCLGFBQUssTUFBTSxTQUFTO0FBQ3BCLGFBQUssTUFBTSxRQUFRLEtBQUssYUFBYSxJQUFJO0FBQ3pDLFlBQUksS0FBSyxNQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDM0MsZUFBSyxNQUFNLFlBQVksS0FBSyxNQUFNO0FBQ2xDLG9CQUFVLGdCQUFnQixLQUFLLE1BQU0sU0FBUztBQUFBLFFBQ2hEO0FBQ0EsYUFBSyxRQUFRO0FBQ2IsYUFBSyxJQUFJLGlCQUFpQixLQUFLLEtBQUs7QUFDcEM7QUFBQSxNQUNGO0FBRUEsWUFBTSxnQkFBZ0IsS0FBSyxNQUFNLFNBQVM7QUFDMUMsWUFBTSxVQUFVLFFBQVEsZ0JBQWdCLENBQUM7QUFDekMsV0FBSyxNQUFNLFVBQVUsUUFBUTtBQUM3QixXQUFLLE1BQU0sWUFBWSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sWUFBWSxDQUFDO0FBQzdELFdBQUssUUFBUTtBQUViLFlBQU0sYUFBYSxNQUFNO0FBQ3ZCLGFBQUssSUFBSSxnQkFBZ0IsS0FBSyxPQUFPLGFBQWE7QUFBQSxNQUNwRDtBQUVBLFVBQUksS0FBSyxNQUFNLFlBQVksTUFBTSxDQUFDLEtBQUssTUFBTSxhQUFhLFNBQVMsaUJBQWlCLEdBQUc7QUFDckYsYUFBSyxpQkFBaUIsbUJBQW1CLFVBQVU7QUFBQSxNQUNyRCxPQUFPO0FBQ0wsYUFBSyxpQkFBaUIsVUFBVSxVQUFVO0FBQUEsTUFDNUM7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFDTixhQUNBLGdCQUNBLFNBQ007QUFDTixZQUFNLGdCQUFnQixLQUFLLE1BQU0sU0FBUztBQUMxQyxZQUFNLFVBQVUsUUFBUSxnQkFBZ0IsQ0FBQztBQUV6QyxXQUFLLE1BQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sU0FBUyxjQUFjLGNBQWM7QUFDaEYsWUFBTSxlQUFlLEtBQUssTUFBTSxpQkFBaUIsSUFBSTtBQUNyRCxXQUFLLE1BQU0sV0FBVyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sV0FBVyxRQUFRLGdCQUFnQixZQUFZLENBQUM7QUFFM0csVUFBSSxlQUFlLElBQUk7QUFDckIsWUFBSSxZQUFZLFNBQVM7QUFDdkIsZUFBSyxNQUFNLFlBQVk7QUFBQSxRQUN6QixXQUFXLFlBQVksYUFBYTtBQUNsQyxlQUFLLE1BQU0sa0JBQWtCO0FBQUEsUUFDL0IsV0FBVyxZQUFZLFFBQVE7QUFDN0IsZUFBSyxNQUFNLE9BQU87QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLE1BQU0sU0FBUztBQUNwQixXQUFLLE1BQU0sUUFBUSxLQUFLLE1BQU07QUFDOUIsV0FBSyxNQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLE9BQU8sRUFBRTtBQUNwRCxXQUFLLE1BQU0sb0JBQW9CLENBQUMsWUFBWTtBQUM1QyxXQUFLLE1BQU0sbUJBQW1CLENBQUM7QUFDL0IsV0FBSyxNQUFNLGlCQUFpQixRQUFRLGFBQWEsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sUUFBUSxHQUFHLENBQUMsQ0FBQztBQUM5RSxXQUFLLE1BQU0sbUJBQW1CLFFBQVEsZ0JBQWdCLENBQUMsUUFBUSxhQUFhLElBQUksQ0FBQztBQUVqRixnQkFBVSxnQkFBZ0IsS0FBSyxNQUFNLFNBQVM7QUFDOUMsV0FBSyxRQUFRO0FBRWIsVUFBSSxDQUFDLEtBQUssWUFBWSxHQUFHO0FBQ3ZCLGFBQUssSUFBSSxVQUFVLEdBQUcsUUFBUSxLQUFLLGlDQUFpQztBQUFBLE1BQ3RFO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBdUI7QUFDN0IsVUFBSSxLQUFLLE1BQU0sV0FBVyxVQUFXLFFBQU87QUFDNUMsVUFBSSxTQUFTO0FBQ2IsVUFBSSxLQUFLLE1BQU0sYUFBYSxHQUFHO0FBQzdCLGlCQUNFO0FBQUEsTUFDSixXQUFXLEtBQUssTUFBTSxZQUFZLEdBQUc7QUFDbkMsaUJBQ0U7QUFBQSxNQUNKLFdBQVcsS0FBSyxNQUFNLFFBQVEsR0FBRztBQUMvQixpQkFDRTtBQUFBLE1BQ0o7QUFFQSxVQUFJLFFBQVE7QUFDVixhQUFLLE1BQU0sU0FBUztBQUNwQixhQUFLLE1BQU0saUJBQWlCO0FBQzVCLGFBQUssUUFBUTtBQUNiLGFBQUssSUFBSSxrQkFBa0IsS0FBSyxLQUFLO0FBQ3JDLGVBQU87QUFBQSxNQUNUO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLHFCQUEyQjtBQUNqQyxZQUFNLE9BQU87QUFDYixhQUFPLE9BQU87QUFBQSxRQUNaLE9BQU87QUFBQSxVQUNMLFFBQVEsS0FBSyxNQUFNO0FBQUEsVUFDbkIsT0FBTyxLQUFLLE1BQU07QUFBQSxVQUNsQixPQUFPLEtBQUssTUFBTTtBQUFBLFVBQ2xCLFFBQVEsS0FBSyxNQUFNO0FBQUEsVUFDbkIsUUFBUSxLQUFLLE1BQU07QUFBQSxVQUNuQixVQUFVLEtBQUssTUFBTTtBQUFBLFVBQ3JCLFdBQVcsS0FBSyxNQUFNO0FBQUEsVUFDdEIsVUFBVSxLQUFLLE1BQU07QUFBQSxVQUNyQixNQUFNLEtBQUssTUFBTTtBQUFBLFVBQ2pCLE9BQU8sS0FBSyxNQUFNO0FBQUEsVUFDbEIsYUFBYSxLQUFLLE1BQU07QUFBQSxVQUN4QixTQUFTLEtBQUssTUFBTTtBQUFBLFVBQ3BCLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sS0FBSyxNQUFNLFlBQVk7QUFBQSxRQUNyRDtBQUFBLFFBQ0EsSUFBSSxTQUF1QjtBQUN6QixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxLQUFLLFVBQVU7QUFDckIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLFlBQVksZUFBZSxFQUFFO0FBQUEsVUFDcEM7QUFDQSxlQUFLLHdCQUF3QjtBQUFBLFFBQy9CO0FBQUEsUUFDQSxRQUFjO0FBQ1osZUFBSyxTQUFTO0FBQ2QsZUFBSyxXQUFXLE1BQU0sTUFBTSxZQUFZO0FBQUEsUUFDMUM7QUFBQSxRQUNBLFNBQWU7QUFDYixlQUFLLFNBQVM7QUFDZCxlQUFLLFdBQVcsTUFBTSxPQUFPLFlBQVk7QUFBQSxRQUMzQztBQUFBLFFBQ0EsWUFBa0I7QUFDaEIsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFBQSxRQUNBLE9BQU8sUUFBc0I7QUFDM0IsZUFBSyxnQkFBZ0IsTUFBTTtBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxVQUFJLENBQUMsT0FBTyxLQUFNO0FBQ2xCLFlBQU0sTUFBTSxLQUFLLFlBQVksZ0JBQWdCLEtBQUssRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQy9ELGFBQU8sS0FBSyxNQUFNLFNBQVMsS0FBSyxNQUFNLFdBQVcsWUFBWSxhQUFhLEtBQUssTUFBTTtBQUNyRixhQUFPLEtBQUssTUFBTSxlQUFlLEtBQUssTUFBTTtBQUM1QyxhQUFPLEtBQUssTUFBTSxRQUFRLEtBQUssTUFBTTtBQUNyQyxhQUFPLEtBQUssTUFBTSxRQUFRLEtBQUssTUFBTTtBQUNyQyxhQUFPLEtBQUssTUFBTSxTQUFTLEtBQUssTUFBTTtBQUN0QyxhQUFPLEtBQUssTUFBTSxTQUFTLEtBQUssTUFBTTtBQUN0QyxhQUFPLEtBQUssTUFBTSxXQUFXLEtBQUssTUFBTTtBQUN4QyxhQUFPLEtBQUssTUFBTSxZQUFZLEtBQUssTUFBTTtBQUN6QyxhQUFPLEtBQUssTUFBTSxXQUFXLEtBQUssTUFBTTtBQUN4QyxhQUFPLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTTtBQUNwQyxhQUFPLEtBQUssTUFBTSxRQUFRLEtBQUssTUFBTTtBQUNyQyxhQUFPLEtBQUssTUFBTSxjQUFjLEtBQUssTUFBTTtBQUMzQyxhQUFPLEtBQUssTUFBTSxVQUFVLEtBQUssTUFBTTtBQUN2QyxhQUFPLEtBQUssTUFBTSxTQUFTLEVBQUUsR0FBRyxJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUcsTUFBTSxLQUFLLE1BQU0sWUFBWTtBQUM5RSxhQUFPLEtBQUssTUFBTSxTQUFTLEtBQUs7QUFBQSxJQUNsQztBQUFBLEVBQ0Y7QUFHQSxXQUFTLE1BQU0sTUFBTSxLQUFLLE1BQU07QUFDOUIsUUFBSSxlQUFlO0FBQUEsRUFDckIsQ0FBQzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJWT1lBR0VTIiwgIlBoYXNlciJdCn0K
