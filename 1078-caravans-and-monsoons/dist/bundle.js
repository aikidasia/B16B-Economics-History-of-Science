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

  // ../tmp/pf-build-phaser-shim-BJnjfJ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-BJnjfJ/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var MAP_WIDTH = 2048;
  var MAP_HEIGHT = 1024;
  var SEASON_DURATION_SEC = 18;
  var MAX_SEASONS = 10;
  var GOLD_GOAL = 2500;
  var KNOWLEDGE_GOAL = 100;
  var STARTING_GOLD = 350;
  var VEHICLE_SPECS = {
    caravan: {
      name: "Camel Caravan",
      capacity: 2,
      dispatchCost: 40,
      icon: "\u{1F42B}",
      shortDesc: "Overland Silk Road. Steady year-round; carries 2 units of high-value luxury goods."
    },
    dhow: {
      name: "Monsoon Dhow",
      capacity: 6,
      dispatchCost: 55,
      icon: "\u26F5",
      shortDesc: "Indian Ocean ship. Carries 6 bulk units; super fast WITH monsoon winds, slow AGAINST."
    }
  };
  var HUBS = {
    kilwa: {
      id: "kilwa",
      name: "Kilwa",
      region: "East Africa (Swahili Coast)",
      hubType: "port",
      nx: 0.155,
      ny: 0.875,
      description: "A thriving Swahili coast port exporting East African timber and gold, eagerly buying Chinese porcelain and silk.",
      produces: ["timber", "spices"],
      demands: ["porcelain", "silk", "glassware"]
    },
    aden: {
      id: "aden",
      name: "Aden",
      region: "Arabian Peninsula",
      hubType: "crossroads",
      nx: 0.21,
      ny: 0.605,
      description: "Crossroads port at the mouth of the Red Sea linking Indian Ocean dhows with Arabian overland caravans.",
      produces: ["glassware", "spices"],
      demands: ["silk", "timber", "rice", "porcelain"]
    },
    merv: {
      id: "merv",
      name: "Merv",
      region: "Persia / Khorasan",
      hubType: "oasis",
      nx: 0.325,
      ny: 0.215,
      description: "A grand Silk Road oasis city famous for delicate glassware, scholars, and shaded caravanserai courtyards.",
      produces: ["glassware", "spices"],
      demands: ["silk", "porcelain"]
    },
    samarkand: {
      id: "samarkand",
      name: "Samarkand",
      region: "Central Asia",
      hubType: "oasis",
      nx: 0.405,
      ny: 0.175,
      description: "Heart of the Silk Road! Merchants from China, Persia, and India share meals, stories, and paper-making craft here.",
      produces: ["glassware", "silk"],
      demands: ["spices", "porcelain", "silk"]
    },
    dunhuang: {
      id: "dunhuang",
      name: "Dunhuang",
      region: "Gobi Desert Oasis",
      hubType: "oasis",
      nx: 0.625,
      ny: 0.165,
      description: "Desert gateway where Silk Road caravans rest, water their camels, and carry Chinese paper-making westward.",
      produces: ["silk", "spices"],
      demands: ["glassware", "spices"],
      originIdea: "papermaking"
    },
    changan: {
      id: "changan",
      name: "Chang'an",
      region: "Northern China",
      hubType: "oasis",
      nx: 0.765,
      ny: 0.255,
      description: "Imperial eastern terminus of the Silk Road, renowned for luminous woven silk and bustling cosmopolitan markets.",
      produces: ["silk", "porcelain"],
      demands: ["glassware", "spices", "timber"]
    },
    calicut: {
      id: "calicut",
      name: "Calicut",
      region: "South India (Malabar)",
      hubType: "port",
      nx: 0.475,
      ny: 0.655,
      description: "India\u2019s bustling pepper and spice port, where merchants learn Hindu-Arabic numerals to track massive ocean cargoes.",
      produces: ["spices", "rice"],
      demands: ["silk", "porcelain", "glassware", "timber"],
      originIdea: "numerals"
    },
    malacca: {
      id: "malacca",
      name: "Malacca",
      region: "Southeast Asia Strait",
      hubType: "port",
      nx: 0.715,
      ny: 0.775,
      description: "Strategic strait entrep\xF4t where ships wait for the monsoon winds to reverse while trading spices, rice, and timber.",
      produces: ["spices", "timber", "rice"],
      demands: ["porcelain", "silk", "glassware"],
      originIdea: "culinary"
    },
    guangzhou: {
      id: "guangzhou",
      name: "Guangzhou",
      region: "Southern China Port",
      hubType: "crossroads",
      nx: 0.805,
      ny: 0.485,
      description: "Great maritime gateway of China, loading dhow ships with blue-and-white porcelain and magnetic compasses.",
      produces: ["porcelain", "silk", "rice"],
      demands: ["timber", "spices", "glassware"],
      originIdea: "compass"
    }
  };
  var HUB_LIST = Object.values(HUBS);
  var ROUTES = [
    // Overland Silk Road
    {
      id: "merv-samarkand",
      from: "merv",
      to: "samarkand",
      kind: "overland",
      baseTime: 9,
      waypoints: [
        [0.325, 0.215],
        [0.365, 0.195],
        [0.405, 0.175]
      ]
    },
    {
      id: "samarkand-dunhuang",
      from: "samarkand",
      to: "dunhuang",
      kind: "overland",
      baseTime: 13,
      waypoints: [
        [0.405, 0.175],
        [0.485, 0.155],
        [0.555, 0.135],
        [0.625, 0.165]
      ]
    },
    {
      id: "dunhuang-changan",
      from: "dunhuang",
      to: "changan",
      kind: "overland",
      baseTime: 10,
      waypoints: [
        [0.625, 0.165],
        [0.7, 0.215],
        [0.765, 0.255]
      ]
    },
    // Overland bridge corridors connecting Silk Road & Indian Ocean
    {
      id: "aden-merv",
      from: "aden",
      to: "merv",
      kind: "overland",
      baseTime: 14,
      waypoints: [
        [0.21, 0.605],
        [0.205, 0.44],
        [0.255, 0.305],
        [0.325, 0.215]
      ]
    },
    {
      id: "changan-guangzhou",
      from: "changan",
      to: "guangzhou",
      kind: "overland",
      baseTime: 10,
      waypoints: [
        [0.765, 0.255],
        [0.795, 0.37],
        [0.805, 0.485]
      ]
    },
    // Maritime Indian Ocean Monsoon Network (Forward = NE direction = SW_SUMMER wind)
    {
      id: "kilwa-aden",
      from: "kilwa",
      to: "aden",
      kind: "maritime",
      baseTime: 12,
      favorableMonsoonForward: "SW_SUMMER",
      waypoints: [
        [0.155, 0.875],
        [0.225, 0.77],
        [0.27, 0.655],
        [0.21, 0.605]
      ]
    },
    {
      id: "aden-calicut",
      from: "aden",
      to: "calicut",
      kind: "maritime",
      baseTime: 12,
      favorableMonsoonForward: "SW_SUMMER",
      waypoints: [
        [0.21, 0.605],
        [0.345, 0.615],
        [0.475, 0.655]
      ]
    },
    {
      id: "calicut-malacca",
      from: "calicut",
      to: "malacca",
      kind: "maritime",
      baseTime: 13,
      favorableMonsoonForward: "SW_SUMMER",
      waypoints: [
        [0.475, 0.655],
        [0.525, 0.755],
        [0.615, 0.705],
        [0.68, 0.74],
        [0.715, 0.775]
      ]
    },
    {
      id: "malacca-guangzhou",
      from: "malacca",
      to: "guangzhou",
      kind: "maritime",
      baseTime: 12,
      favorableMonsoonForward: "SW_SUMMER",
      waypoints: [
        [0.715, 0.775],
        [0.755, 0.79],
        [0.785, 0.675],
        [0.81, 0.565],
        [0.805, 0.485]
      ]
    }
  ];
  var CARGOS = {
    silk: {
      id: "silk",
      name: "Silk",
      category: "luxury",
      baseValue: 170,
      costPerUnit: 30,
      icon: "\u{1F9F5}",
      bestVehicle: "caravan",
      plainDesc: "Lightweight, high-value woven cloth \u2014 ideal for Silk Road camel caravans."
    },
    glassware: {
      id: "glassware",
      name: "Glassware",
      category: "luxury",
      baseValue: 160,
      costPerUnit: 28,
      icon: "\u{1F3FA}",
      bestVehicle: "caravan",
      plainDesc: "Delicate Persian & Arabian craft prized in Central Asia and China."
    },
    spices: {
      id: "spices",
      name: "Spices",
      category: "luxury",
      baseValue: 135,
      costPerUnit: 22,
      icon: "\u{1F336}\uFE0F",
      bestVehicle: "both",
      plainDesc: "Pepper, cloves, and cinnamon \u2014 valuable by both camel caravan and dhow."
    },
    porcelain: {
      id: "porcelain",
      name: "Porcelain",
      category: "bulk",
      baseValue: 78,
      costPerUnit: 12,
      icon: "\u{1FAD6}",
      bestVehicle: "dhow",
      plainDesc: "Heavy Chinese ceramic bowls & jars \u2014 ships best in large bulk loads on dhows."
    },
    timber: {
      id: "timber",
      name: "Timber",
      category: "bulk",
      baseValue: 72,
      costPerUnit: 10,
      icon: "\u{1FAB5}",
      bestVehicle: "dhow",
      plainDesc: "Heavy mangrove & teak logs too bulky for camels, perfect for ocean dhows."
    },
    rice: {
      id: "rice",
      name: "Rice",
      category: "bulk",
      baseValue: 68,
      costPerUnit: 10,
      icon: "\u{1F33E}",
      bestVehicle: "dhow",
      plainDesc: "Everyday staple grain shipped in huge quantities across the Indian Ocean."
    }
  };
  var IDEAS = {
    papermaking: {
      id: "papermaking",
      name: "Paper-Making",
      originHub: "dunhuang",
      spreadTargets: ["samarkand", "merv"],
      bonusLabel: "+15% Caravan Profit",
      historyNote: "Chinese paper-making spread west along Silk Road oasis caravanserais to Samarkand and Persia, transforming books and record-keeping.",
      icon: "\u{1F4DC}"
    },
    numerals: {
      id: "numerals",
      name: "Hindu-Arabic Numerals",
      originHub: "calicut",
      spreadTargets: ["aden", "kilwa", "merv"],
      bonusLabel: "+15% All Trade Profit",
      historyNote: "Indian mathematicians created the decimal system and zero; Indian Ocean merchants carried these numerals to Arabia and beyond.",
      icon: "\u{1F522}"
    },
    compass: {
      id: "compass",
      name: "Magnetic Compass",
      originHub: "guangzhou",
      spreadTargets: ["malacca", "calicut", "aden"],
      bonusLabel: "+20% Dhow Sailing Speed",
      historyNote: "Developed in China and shared across busy southern ports, the magnetic compass helped dhow navigators sail open water safely.",
      icon: "\u{1F9ED}"
    },
    culinary: {
      id: "culinary",
      name: "Spice Cuisine & Preserving",
      originHub: "malacca",
      spreadTargets: ["calicut", "guangzhou", "changan"],
      bonusLabel: "-25% Disruption Delays",
      historyNote: "Cloves, nutmeg, and pepper didn\u2019t just flavor food\u2014they preserved rations on long voyages and blended cuisines across Asia and Africa.",
      icon: "\u{1F372}"
    }
  };
  var IDEA_LIST = Object.values(IDEAS);
  var CONCEPT_POPUPS = {
    monsoon_shift: {
      id: "monsoon_shift",
      badge: "Indian Ocean Science",
      title: "The Monsoon Winds Have Shifted!",
      body: "Every six months, the Indian Ocean monsoon winds reverse direction like clockwork. From April to September, Southwest Summer Monsoons blow ships northeast toward India and China. From October to March, Northeast Winter Monsoons blow them back southwest toward Arabia and East Africa!",
      tip: "Strategy Tip: Watch the animated ocean arrows! Send dhows WITH the wind for 1.7\xD7 speed, and use steady Silk Road caravans while waiting for ocean winds to turn."
    },
    caravanserai_spread: {
      id: "caravanserai_spread",
      badge: "Cultural Diffusion",
      title: "Ideas Travel Alongside Goods!",
      body: "Merchants didn\u2019t just trade silk and spices. When travelers rested overnight at shared oasis caravanserais and busy port cities, they shared paper-making, numerals, compasses, and recipes \u2014 spreading knowledge across continents.",
      tip: "Strategy Tip: Delivering from origin hubs (Dunhuang, Calicut, Guangzhou, Malacca) unlocks permanent trade bonuses in your Cultural Exchange Codex!"
    },
    disruption_intro: {
      id: "disruption_intro",
      badge: "Real-World Trade Risk",
      title: "Route Disruptions Ahead!",
      body: "Ancient merchants faced real hazards: desert sandstorms, bandit tolls, sudden monsoon squalls, or windless doldrums. Captains had to make tough choices between losing cargo to move fast or waiting safely and risking a missed wind window.",
      tip: "Strategy Tip: Drop cargo if a dhow needs to beat a monsoon shift; wait it out if you have plenty of time!"
    },
    bulk_vs_luxury: {
      id: "bulk_vs_luxury",
      badge: "Trade Economics",
      title: "Luxury Caravans vs. Bulk Ships",
      body: "Camels can only carry small loads across deserts, so Silk Road merchants focused on lightweight luxury goods like silk and glassware. Wooden dhow ships hold huge cargo bays, making it profitable to ship heavy bulk goods like timber, rice, and stacks of porcelain!",
      tip: "Strategy Tip: Match Luxury goods (Silk, Glassware) to Caravans, and Bulk goods (Timber, Porcelain, Rice) to Dhows for maximum profit!"
    }
  };
  var GLOSSARY = [
    {
      term: "Caravanserai",
      definition: "A walled roadside inn built along the Silk Road where camel caravans rested, traded goods, watered animals, and exchanged ideas safely."
    },
    {
      term: "Monsoon",
      definition: "Predictable seasonal winds across the Indian Ocean that blow northeast in summer and reverse to blow southwest in winter."
    },
    {
      term: "Dhow",
      definition: "A traditional wooden Indian Ocean sailing ship with a triangular lateen sail, designed to harness monsoon winds and carry heavy bulk cargo."
    },
    {
      term: "Bulk vs. Luxury Goods",
      definition: "Luxury goods (like silk or fine glass) are small, light, and high-value\u2014great for camels. Bulk goods (like timber, rice, or stacks of porcelain) are heavy and carried cheaply in large ship hulls."
    },
    {
      term: "Entrep\xF4t",
      definition: "A crossroads port city (like Malacca or Aden) where merchants store, repack, and swap goods while waiting for the seasonal winds to shift."
    },
    {
      term: "Cultural Diffusion",
      definition: "The spread of ideas, technologies (like paper-making and the compass), math, and foods from one culture to another along trade networks."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      step: 0,
      tag: "Step 1 of 4",
      title: "Select a Trade Hub",
      body: "Click or tap Chang'an (Silk Road oasis in China) or Kilwa (Indian Ocean port in East Africa) to open your dispatch log."
    },
    {
      step: 1,
      tag: "Step 2 of 4",
      title: "Match Cargo to Transport",
      body: "Caravans carry 2 luxury units (Silk/Glassware) year-round. Dhows carry 6 bulk units (Timber/Porcelain/Rice) across the sea!"
    },
    {
      step: 2,
      tag: "Step 3 of 4",
      title: "Check the Monsoon Wind",
      body: "Look at the glowing teal arrows on the ocean: dhows sailing WITH the wind travel super fast, while caravans stay steady on land."
    },
    {
      step: 3,
      tag: "Step 4 of 4",
      title: "Dispatch & Earn Gold + Knowledge!",
      body: "Pick a destination and press Dispatch! Watch your merchant travel, earn gold coins, and spread cultural knowledge."
    }
  ];
  function findConnectedRoutes(hubId, vehicle) {
    const neededKind = vehicle === "caravan" ? "overland" : "maritime";
    const out = [];
    for (const r of ROUTES) {
      if (r.kind !== neededKind) continue;
      if (r.from === hubId) out.push({ route: r, to: r.to, reverse: false });
      else if (r.to === hubId) out.push({ route: r, to: r.from, reverse: true });
    }
    return out;
  }
  function getRouteById(id) {
    return ROUTES.find((r) => r.id === id);
  }

  // src/scenes/MapScene.ts
  var MapScene = class extends import_phaser.default.Scene {
    gsm;
    routeGraphics;
    windGraphics;
    windStreams = [];
    hubVisuals = /* @__PURE__ */ new Map();
    expeditionVisuals = /* @__PURE__ */ new Map();
    compassNeedle;
    compassCurrentAngle = -Math.PI / 4;
    // NE for SW Summer Monsoon
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartScrollX = 0;
    camStartScrollY = 0;
    pointerMoved = false;
    onResizeBound;
    onDeliveryBound;
    onStateChangeBound;
    elapsedSec = 0;
    constructor() {
      super({ key: "MapScene" });
    }
    init(data) {
      this.gsm = data.gsm;
      this.hubVisuals.clear();
      this.expeditionVisuals.clear();
      this.windStreams = [];
      this.elapsedSec = 0;
      this.compassCurrentAngle = -Math.PI / 4;
    }
    preload() {
      this.load.image("trade_map", "assets/backgrounds/trade_map.png");
      this.load.image("caravan", "assets/sprites/caravan.png");
      this.load.image("dhow", "assets/sprites/dhow.png");
      this.load.image("hub_oasis", "assets/sprites/hub_oasis.png");
      this.load.image("hub_port", "assets/sprites/hub_port.png");
      this.load.image("compass_rose", "assets/sprites/compass_rose.png");
    }
    create() {
      if (!this.textures.exists("gold_coin")) {
        const c = this.textures.createCanvas("gold_coin", 24, 24);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(9, 9, 2, 12, 12, 11);
          grad.addColorStop(0, "#fff7c2");
          grad.addColorStop(0.45, "#ffd047");
          grad.addColorStop(1, "#a86b14");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(12, 12, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#6e4208";
          ctx.lineWidth = 2;
          ctx.stroke();
          c.refresh();
        }
      }
      const bg = this.add.image(MAP_WIDTH / 2, MAP_HEIGHT / 2, "trade_map");
      bg.setDisplaySize(MAP_WIDTH, MAP_HEIGHT);
      bg.setDepth(0);
      this.routeGraphics = this.add.graphics().setDepth(2);
      this.windGraphics = this.add.graphics().setDepth(3);
      this.initWindStreams();
      const compassX = MAP_WIDTH * 0.355;
      const compassY = MAP_HEIGHT * 0.84;
      const compass = this.add.image(compassX, compassY, "compass_rose");
      compass.setDisplaySize(168, 168);
      compass.setAlpha(0.9);
      compass.setDepth(4);
      this.compassNeedle = this.add.graphics({ x: compassX, y: compassY }).setDepth(5);
      this.drawCompassNeedle();
      this.createHubVisuals();
      this.cameras.main.setBounds(0, 0, MAP_WIDTH, MAP_HEIGHT);
      this.updateCameraLayout();
      this.onResizeBound = () => this.updateCameraLayout();
      this.scale.on("resize", this.onResizeBound);
      this.input.on("pointerdown", (pointer) => {
        this.isDragging = true;
        this.pointerMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartScrollX = this.cameras.main.scrollX;
        this.camStartScrollY = this.cameras.main.scrollY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging || !pointer.isDown) return;
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.pointerMoved = true;
        }
        if (this.pointerMoved) {
          const cam = this.cameras.main;
          cam.scrollX = this.camStartScrollX - dx / cam.zoom;
          cam.scrollY = this.camStartScrollY - dy / cam.zoom;
        }
      });
      this.input.on("pointerup", () => {
        this.isDragging = false;
      });
      this.onDeliveryBound = (res) => this.spawnDeliveryCelebration(res);
      this.gsm.on("delivery", this.onDeliveryBound);
      this.onStateChangeBound = () => this.refreshHubHighlights();
      this.gsm.on("stateChange", this.onStateChangeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.onDeliveryBound) this.gsm.off("delivery", this.onDeliveryBound);
        if (this.onStateChangeBound) this.gsm.off("stateChange", this.onStateChangeBound);
      });
      this.drawRoutes();
      this.refreshHubHighlights();
    }
    updateCameraLayout() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const fitX = vw / MAP_WIDTH;
      const fitY = vh / MAP_HEIGHT;
      if (vw < vh) {
        const zoom = Math.max(fitY * 0.92, fitX * 1.45);
        cam.setZoom(zoom);
        cam.centerOn(MAP_WIDTH * 0.48, MAP_HEIGHT * 0.52);
      } else {
        const zoom = Math.max(fitX, fitY);
        cam.setZoom(zoom);
        cam.centerOn(MAP_WIDTH * 0.5, MAP_HEIGHT * 0.5);
      }
    }
    initWindStreams() {
      const oceanSeeds = [
        [0.24, 0.8],
        [0.3, 0.72],
        [0.36, 0.65],
        [0.41, 0.73],
        [0.28, 0.88],
        [0.43, 0.84],
        [0.54, 0.8],
        [0.58, 0.69],
        [0.62, 0.76],
        [0.56, 0.6],
        [0.65, 0.66],
        [0.77, 0.64],
        [0.83, 0.57],
        [0.79, 0.73],
        [0.23, 0.67],
        [0.33, 0.57]
      ];
      this.windStreams = oceanSeeds.map(([nx, ny], idx) => ({
        x: nx * MAP_WIDTH,
        y: ny * MAP_HEIGHT,
        phase: idx * 0.37 % 1,
        speed: 0.22 + idx % 3 * 0.05,
        len: 76 + idx % 3 * 18
      }));
    }
    createHubVisuals() {
      for (const hub of HUB_LIST) {
        const x = hub.nx * MAP_WIDTH;
        const y = hub.ny * MAP_HEIGHT;
        const container = this.add.container(x, y).setDepth(10);
        const ringColor = hub.hubType === "oasis" ? 16107601 : 4309704;
        const ring = this.add.circle(0, 4, 46, ringColor, 0.18);
        ring.setStrokeStyle(3.5, ringColor, 0.9);
        container.add(ring);
        const texKey = hub.hubType === "oasis" ? "hub_oasis" : "hub_port";
        const sprite = this.add.image(0, 0, texKey);
        sprite.setDisplaySize(86, 86);
        container.add(sprite);
        const plateW = Math.max(94, hub.name.length * 10.5 + 22);
        const plate = this.add.rectangle(0, 46, plateW, 26, 1452858, 0.92);
        plate.setStrokeStyle(2, hub.hubType === "oasis" ? 14262587 : 4309704, 1);
        container.add(plate);
        const label = this.add.text(0, 46, hub.name, {
          fontFamily: "AtlasDisplay, Georgia, serif",
          fontSize: "16px",
          color: "#fdf5e4",
          fontStyle: "bold"
        }).setOrigin(0.5);
        container.add(label);
        const ideaText = hub.originIdea ? IDEAS[hub.originIdea].icon : "";
        const ideaBadge = this.add.text(32, -32, ideaText, {
          fontSize: "20px",
          backgroundColor: "#162b3a",
          padding: { x: 4, y: 2 }
        }).setOrigin(0.5).setVisible(Boolean(ideaText));
        container.add(ideaBadge);
        const hit = this.add.circle(0, 6, 52, 16777215, 1e-3).setInteractive({ useHandCursor: true });
        hit.on("pointerup", () => {
          if (this.pointerMoved) return;
          if (this.gsm.screen !== "playing") return;
          this.gsm.selectHub(hub.id);
        });
        hit.on("pointerover", () => {
          sprite.setScale(sprite.scaleX * 1.07);
        });
        hit.on("pointerout", () => {
          sprite.setDisplaySize(86, 86);
        });
        container.add(hit);
        this.hubVisuals.set(hub.id, { id: hub.id, container, sprite, ring, ideaBadge });
      }
    }
    drawCompassNeedle() {
      const g = this.compassNeedle;
      g.clear();
      g.lineStyle(4, 1058102, 0.85);
      g.fillStyle(16765527, 1);
      g.beginPath();
      g.moveTo(64, 0);
      g.lineTo(-14, -13);
      g.lineTo(-4, 0);
      g.lineTo(-14, 13);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }
    drawRoutes() {
      const g = this.routeGraphics;
      g.clear();
      const monsoon = this.gsm.monsoon;
      for (const route of ROUTES) {
        const pts = route.waypoints.map(([nx, ny]) => new import_phaser.default.Math.Vector2(nx * MAP_WIDTH, ny * MAP_HEIGHT));
        const curve = new import_phaser.default.Curves.Spline(pts);
        const samples = curve.getSpacedPoints(36);
        const isOverland = route.kind === "overland";
        const baseColor = isOverland ? 15908436 : 4972774;
        const shadowColor = isOverland ? 6043146 : 734274;
        g.lineStyle(isOverland ? 7 : 6, shadowColor, 0.42);
        g.beginPath();
        g.moveTo(samples[0].x, samples[0].y);
        for (let i = 1; i < samples.length; i++) {
          g.lineTo(samples[i].x, samples[i].y);
        }
        g.strokePath();
        g.lineStyle(isOverland ? 3.5 : 3, baseColor, isOverland ? 0.92 : 0.88);
        for (let i = 0; i < samples.length - 1; i += 2) {
          g.beginPath();
          g.moveTo(samples[i].x, samples[i].y);
          g.lineTo(samples[i + 1].x, samples[i + 1].y);
          g.strokePath();
        }
        if (!isOverland && samples.length > 18) {
          const forward = route.favorableMonsoonForward === monsoon;
          const midIdx = Math.floor(samples.length / 2);
          const pA = samples[forward ? midIdx - 1 : midIdx + 1];
          const pB = samples[forward ? midIdx + 1 : midIdx - 1];
          const ang = Math.atan2(pB.y - pA.y, pB.x - pA.x);
          const mx = samples[midIdx].x;
          const my = samples[midIdx].y;
          const sz = 11;
          g.fillStyle(8386298, 0.95);
          g.beginPath();
          g.moveTo(mx + Math.cos(ang) * sz, my + Math.sin(ang) * sz);
          g.lineTo(mx + Math.cos(ang + 2.4) * sz, my + Math.sin(ang + 2.4) * sz);
          g.lineTo(mx + Math.cos(ang - 2.4) * sz, my + Math.sin(ang - 2.4) * sz);
          g.closePath();
          g.fillPath();
        }
      }
    }
    drawWindStreams(dtSec) {
      const g = this.windGraphics;
      g.clear();
      const isSummer = this.gsm.monsoon === "SW_SUMMER";
      const dirX = isSummer ? 0.82 : -0.82;
      const dirY = isSummer ? -0.57 : 0.57;
      const angle = Math.atan2(dirY, dirX);
      let diff = angle - this.compassCurrentAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.compassCurrentAngle += diff * Math.min(1, dtSec * 4);
      this.compassNeedle.setRotation(this.compassCurrentAngle);
      const animRate = this.gsm.speed === 0 && this.gsm.screen === "playing" ? 0.15 : 1;
      for (const ws of this.windStreams) {
        ws.phase = (ws.phase + dtSec * ws.speed * animRate) % 1;
        const alpha = Math.sin(ws.phase * Math.PI) * 0.58;
        const travel = (ws.phase - 0.5) * 90;
        const cx = ws.x + dirX * travel;
        const cy = ws.y + dirY * travel;
        const x0 = cx - dirX * (ws.len * 0.5);
        const y0 = cy - dirY * (ws.len * 0.5);
        const x1 = cx + dirX * (ws.len * 0.5);
        const y1 = cy + dirY * (ws.len * 0.5);
        g.lineStyle(3, isSummer ? 6484213 : 16766323, alpha);
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.strokePath();
        const head = 10;
        g.fillStyle(isSummer ? 10287871 : 16770723, alpha);
        g.beginPath();
        g.moveTo(x1 + Math.cos(angle) * 4, y1 + Math.sin(angle) * 4);
        g.lineTo(x1 + Math.cos(angle + 2.5) * head, y1 + Math.sin(angle + 2.5) * head);
        g.lineTo(x1 + Math.cos(angle - 2.5) * head, y1 + Math.sin(angle - 2.5) * head);
        g.closePath();
        g.fillPath();
      }
    }
    refreshHubHighlights() {
      const selected = this.gsm.selectedHubId;
      const tutStep = this.gsm.tutorialStep;
      for (const [id, vis] of this.hubVisuals) {
        const isSelected = id === selected;
        const isTutorialTarget = tutStep === 0 && (id === "changan" || id === "kilwa");
        if (isSelected) {
          vis.ring.setStrokeStyle(5, 16769126, 1);
          vis.ring.setFillStyle(16769126, 0.32);
        } else if (isTutorialTarget) {
          vis.ring.setStrokeStyle(5, 8322994, 1);
          vis.ring.setFillStyle(8322994, 0.25);
        } else {
          const isOasis = HUBS[id].hubType === "oasis";
          vis.ring.setStrokeStyle(3, isOasis ? 16107601 : 4309704, 0.82);
          vis.ring.setFillStyle(isOasis ? 16107601 : 4309704, 0.14);
        }
      }
      this.drawRoutes();
    }
    sampleExpeditionPosition(exp) {
      const route = getRouteById(exp.routeId);
      if (!route) return { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2, dx: 1 };
      const rawPts = exp.reverse ? [...route.waypoints].reverse() : route.waypoints;
      const pts = rawPts.map(([nx, ny]) => new import_phaser.default.Math.Vector2(nx * MAP_WIDTH, ny * MAP_HEIGHT));
      const curve = new import_phaser.default.Curves.Spline(pts);
      const t = import_phaser.default.Math.Clamp(exp.progress, 0, 1);
      const p = curve.getPoint(t);
      const pNext = curve.getPoint(Math.min(1, t + 0.02));
      return { x: p.x, y: p.y, dx: pNext.x - p.x };
    }
    syncExpeditions() {
      const activeIds = new Set(this.gsm.expeditions.map((e) => e.id));
      for (const [id, vis] of this.expeditionVisuals) {
        if (!activeIds.has(id)) {
          vis.container.destroy();
          this.expeditionVisuals.delete(id);
        }
      }
      for (const exp of this.gsm.expeditions) {
        let vis = this.expeditionVisuals.get(exp.id);
        if (!vis) {
          const container = this.add.container(0, 0).setDepth(20);
          const sprite = this.add.image(0, 0, exp.vehicle === "caravan" ? "caravan" : "dhow");
          sprite.setDisplaySize(76, 76);
          container.add(sprite);
          const barBg = this.add.rectangle(0, 38, 48, 7, 1057070, 0.85);
          barBg.setStrokeStyle(1, 15909719, 0.9);
          const barFill = this.add.rectangle(-22, 38, 0, 5, exp.vehicle === "caravan" ? 16765527 : 5434351, 1).setOrigin(0, 0.5);
          container.add([barBg, barFill]);
          const alertText = this.add.text(0, -40, "\u26A0\uFE0F", { fontSize: "22px" }).setOrigin(0.5).setVisible(false);
          container.add(alertText);
          vis = { id: exp.id, container, sprite, barBg, barFill, alertText };
          this.expeditionVisuals.set(exp.id, vis);
        }
        const pos = this.sampleExpeditionPosition(exp);
        const bob = Math.sin(this.elapsedSec * 5 + exp.id) * 3;
        vis.container.setPosition(pos.x, pos.y + bob);
        vis.sprite.setFlipX(pos.dx < -0.2);
        vis.barFill.width = Math.max(2, Math.min(44, exp.progress * 44));
        vis.alertText.setVisible(exp.haltedByDisruption || exp.delayTimer > 0);
      }
    }
    spawnDeliveryCelebration(res) {
      const hub = HUBS[res.hubId];
      if (!hub) return;
      const x = hub.nx * MAP_WIDTH;
      const y = hub.ny * MAP_HEIGHT;
      const emitter = this.add.particles(x, y - 10, "gold_coin", {
        speed: { min: 90, max: 220 },
        angle: { min: 225, max: 315 },
        gravityY: 360,
        scale: { start: 0.9, end: 0.25 },
        lifespan: 950,
        quantity: 18,
        emitting: false
      });
      emitter.setDepth(30);
      emitter.explode(18);
      this.time.delayedCall(1100, () => emitter.destroy());
      const msg = res.ideaUnlocked ? `+${res.goldEarned} Gold  +${res.knowledgeEarned} Knowledge
${IDEAS[res.ideaUnlocked].icon} ${IDEAS[res.ideaUnlocked].name}!` : `+${res.goldEarned} Gold  +${res.knowledgeEarned} Knowledge`;
      const txt = this.add.text(x, y - 42, msg, {
        fontFamily: "AtlasDisplay, Georgia, serif",
        fontSize: "20px",
        color: "#ffe066",
        stroke: "#1c1208",
        strokeThickness: 5,
        align: "center"
      }).setOrigin(0.5).setDepth(32);
      this.tweens.add({
        targets: txt,
        y: y - 115,
        alpha: 0,
        duration: 1650,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    update(_time, delta) {
      const dtSec = Math.min(0.1, delta / 1e3);
      this.elapsedSec += dtSec;
      this.gsm.step(dtSec);
      this.drawWindStreams(dtSec);
      const pulse = 1 + Math.sin(this.elapsedSec * 4.2) * 0.08;
      for (const [id, vis] of this.hubVisuals) {
        const highlight = id === this.gsm.selectedHubId || this.gsm.tutorialStep === 0 && (id === "changan" || id === "kilwa");
        vis.ring.setScale(highlight ? pulse : 1);
      }
      this.syncExpeditions();
    }
  };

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

  // src/sound.ts
  var SoundManager = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.7,
        muteStorageKey: "caravans_monsoons_muted"
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/bgm_trade_winds.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    withCtx(fn) {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      fn(ctx, dest);
    }
    playClick() {
      this.withCtx((ctx, dest) => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.055);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.065);
        osc.connect(gain).connect(dest);
        osc.start(now);
        osc.stop(now + 0.07);
      });
    }
    playCaravanDispatch() {
      this.withCtx((ctx, dest) => {
        const now = ctx.currentTime;
        const freqs = [440, 554.37, 659.25];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          const t = now + i * 0.065;
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
          osc.connect(gain).connect(dest);
          osc.start(t);
          osc.stop(t + 0.3);
        });
      });
    }
    playDhowDispatch() {
      this.withCtx((ctx, dest) => {
        const now = ctx.currentTime;
        const bufferSize = Math.floor(ctx.sampleRate * 0.25);
        const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.sin(i / bufferSize * Math.PI);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(420, now);
        filter.frequency.exponentialRampToValueAtTime(980, now + 0.22);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.22, now);
        nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.25);
        noise.connect(filter).connect(nGain).connect(dest);
        noise.start(now);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(587.33, now + 0.05);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);
        g.gain.setValueAtTime(0.16, now + 0.05);
        g.gain.exponentialRampToValueAtTime(1e-3, now + 0.32);
        osc.connect(g).connect(dest);
        osc.start(now + 0.05);
        osc.stop(now + 0.34);
      });
    }
    playCoinFountain() {
      this.withCtx((ctx, dest) => {
        const now = ctx.currentTime;
        const notes = [880, 1108.73, 1318.51, 1567.98, 1760, 2093];
        notes.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const overtone = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.052;
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, t);
          overtone.type = "triangle";
          overtone.frequency.setValueAtTime(f * 2.01, t);
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
          osc.connect(gain);
          overtone.connect(gain);
          gain.connect(dest);
          osc.start(t);
          overtone.start(t);
          osc.stop(t + 0.34);
          overtone.stop(t + 0.34);
        });
      });
    }
    playKnowledgeChime() {
      this.withCtx((ctx, dest) => {
        const now = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.08;
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
          osc.connect(gain).connect(dest);
          osc.start(t);
          osc.stop(t + 0.58);
        });
      });
    }
    playWindShift() {
      this.withCtx((ctx, dest) => {
        const now = ctx.currentTime;
        const bufferSize = Math.floor(ctx.sampleRate * 0.65);
        const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.sin(i / bufferSize * Math.PI);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = 2.2;
        filter.frequency.setValueAtTime(280, now);
        filter.frequency.exponentialRampToValueAtTime(920, now + 0.32);
        filter.frequency.exponentialRampToValueAtTime(340, now + 0.65);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.65);
        noise.connect(filter).connect(gain).connect(dest);
        noise.start(now);
      });
    }
    playDisruptionAlert() {
      this.withCtx((ctx, dest) => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(165, now + 0.32);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 640;
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.36);
        osc.connect(filter).connect(gain).connect(dest);
        osc.start(now);
        osc.stop(now + 0.38);
      });
    }
    playPopupChime() {
      this.withCtx((ctx, dest) => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
        osc.connect(gain).connect(dest);
        osc.start(now);
        osc.stop(now + 0.24);
      });
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/state.ts
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestGold: 0,
    wins: 0
  };
  var GameStateManager = class extends eventemitter3_default {
    screen = "title";
    gold = STARTING_GOLD;
    knowledge = 0;
    season = 1;
    seasonTimer = 0;
    monsoon = "SW_SUMMER";
    speed = 1;
    // 0 = paused, 1 = normal, 2 = fast
    expeditions = [];
    unlockedIdeas = /* @__PURE__ */ new Set();
    hubIdeas;
    activeDisruption = null;
    activeConcept = null;
    seenConcepts = /* @__PURE__ */ new Set();
    selectedHubId = null;
    tutorialStep = 0;
    // 0..3 active, 4 = done
    endlessMode = false;
    won = false;
    totalDeliveries = 0;
    records = { ...DEFAULT_RECORDS };
    nextExpId = 1;
    dispatchedVehicles = /* @__PURE__ */ new Set();
    modalPauseBackup = 1;
    unsubscribeAutoSave = null;
    rngSeed = 1337;
    constructor() {
      super();
      this.hubIdeas = this.createInitialHubIdeas();
    }
    createInitialHubIdeas() {
      const map = {};
      for (const id of Object.keys(HUBS)) {
        map[id] = /* @__PURE__ */ new Set();
        const origin = HUBS[id].originIdea;
        if (origin) map[id].add(origin);
      }
      return map;
    }
    async initStorage() {
      try {
        const saved = await loadState("caravans_records_v1", DEFAULT_RECORDS);
        if (saved && typeof saved === "object") {
          this.records = {
            highScore: Number.isFinite(saved.highScore) ? saved.highScore : 0,
            bestGold: Number.isFinite(saved.bestGold) ? saved.bestGold : 0,
            wins: Number.isFinite(saved.wins) ? saved.wins : 0
          };
        }
        this.unsubscribeAutoSave = registerAutoSave(
          () => ({
            caravans_records_v1: this.records
          }),
          { intervalMs: 15e3 }
        );
        this.emit("recordsLoaded", this.records);
      } catch {
      }
    }
    dispose() {
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = null;
    }
    nextRand() {
      this.rngSeed = this.rngSeed * 1664525 + 1013904223 >>> 0;
      return this.rngSeed / 4294967295;
    }
    startNewGame() {
      this.screen = "playing";
      this.gold = STARTING_GOLD;
      this.knowledge = 0;
      this.season = 1;
      this.seasonTimer = 0;
      this.monsoon = "SW_SUMMER";
      this.speed = 1;
      this.expeditions = [];
      this.unlockedIdeas = /* @__PURE__ */ new Set();
      this.hubIdeas = this.createInitialHubIdeas();
      this.activeDisruption = null;
      this.activeConcept = null;
      this.seenConcepts = /* @__PURE__ */ new Set();
      this.selectedHubId = null;
      this.tutorialStep = 0;
      this.endlessMode = false;
      this.won = false;
      this.totalDeliveries = 0;
      this.dispatchedVehicles = /* @__PURE__ */ new Set();
      this.nextExpId = 1;
      this.emit("stateChange", this.getSnapshot());
      this.emit("gameStarted");
    }
    continueEndless() {
      this.endlessMode = true;
      this.screen = "playing";
      this.speed = 1;
      this.emit("stateChange", this.getSnapshot());
    }
    selectHub(hubId) {
      this.selectedHubId = hubId;
      if (hubId && this.tutorialStep === 0) {
        this.tutorialStep = 1;
      }
      this.emit("hubSelected", hubId);
      this.emit("stateChange", this.getSnapshot());
    }
    advanceTutorialTo(step) {
      if (this.tutorialStep < step && this.tutorialStep < 4) {
        this.tutorialStep = step;
        this.emit("stateChange", this.getSnapshot());
      }
    }
    skipTutorial() {
      this.tutorialStep = 4;
      this.emit("stateChange", this.getSnapshot());
    }
    setSpeed(newSpeed) {
      if (this.activeDisruption || this.activeConcept) return;
      this.speed = Math.max(0, Math.min(2, newSpeed));
      this.emit("stateChange", this.getSnapshot());
    }
    pause() {
      if (this.speed > 0) {
        this.modalPauseBackup = this.speed;
        this.speed = 0;
        this.emit("stateChange", this.getSnapshot());
      }
    }
    resume() {
      if (this.speed === 0 && !this.activeDisruption && !this.activeConcept) {
        this.speed = this.modalPauseBackup || 1;
        this.emit("stateChange", this.getSnapshot());
      }
    }
    getWindSpeedMultiplier(routeId, reverse) {
      const route = getRouteById(routeId);
      if (!route || route.kind === "overland") return 1;
      const compassBonus = this.unlockedIdeas.has("compass") ? 1.2 : 1;
      const isForwardFavorable = route.favorableMonsoonForward === this.monsoon;
      const sailingWithWind = reverse ? !isForwardFavorable : isForwardFavorable;
      return (sailingWithWind ? 1.7 : 0.42) * compassBonus;
    }
    previewDispatch(from, to, vehicle, cargoId) {
      const conn = findConnectedRoutes(from, vehicle).find((c) => c.to === to);
      if (!conn) return null;
      const spec = VEHICLE_SPECS[vehicle];
      const cargo = CARGOS[cargoId];
      const destHub = HUBS[to];
      const units = spec.capacity;
      const cost = spec.dispatchCost + cargo.costPerUnit * units;
      let matchMult = 1;
      let matchQuality = "good";
      if (cargo.bestVehicle === vehicle) {
        matchMult = 1.25;
        matchQuality = "ideal";
      } else if (cargo.bestVehicle === "both") {
        matchMult = 1.1;
        matchQuality = "good";
      } else {
        matchMult = 0.72;
        matchQuality = "poor";
      }
      const demandMult = destHub.demands.includes(cargoId) ? 1.28 : 1;
      const paperBonus = vehicle === "caravan" && this.unlockedIdeas.has("papermaking") ? 1.15 : 1;
      const numeralBonus = this.unlockedIdeas.has("numerals") ? 1.15 : 1;
      const estimatedGold = Math.round(
        cargo.baseValue * units * matchMult * demandMult * paperBonus * numeralBonus
      );
      const windMult = this.getWindSpeedMultiplier(conn.route.id, conn.reverse);
      const travelTime = Math.max(3.5, Math.round(conn.route.baseTime / windMult * 10) / 10);
      let windStatus = "steady";
      let windLabel = "Steady Year-Round (Overland)";
      if (conn.route.kind === "maritime") {
        const isForwardFavorable = conn.route.favorableMonsoonForward === this.monsoon;
        const withWind = conn.reverse ? !isForwardFavorable : isForwardFavorable;
        windStatus = withWind ? "with" : "against";
        windLabel = withWind ? "WITH Monsoon Wind (Fast!)" : "AGAINST Wind (Very Slow)";
      }
      const willSpreadIdea = this.pickIdeaToCarry(from, to);
      return {
        cost,
        estimatedGold,
        estimatedProfit: estimatedGold - cost,
        travelTime,
        windStatus,
        windLabel,
        units,
        matchQuality,
        willSpreadIdea
      };
    }
    pickIdeaToCarry(from, to) {
      const fromIdeas = this.hubIdeas[from];
      const toIdeas = this.hubIdeas[to];
      for (const ideaId of fromIdeas) {
        if (!toIdeas.has(ideaId)) {
          return ideaId;
        }
      }
      return null;
    }
    dispatchExpedition(from, to, vehicle, cargoId) {
      if (this.screen !== "playing") return false;
      const conn = findConnectedRoutes(from, vehicle).find((c) => c.to === to);
      if (!conn) return false;
      const preview = this.previewDispatch(from, to, vehicle, cargoId);
      if (!preview) return false;
      if (this.gold < preview.cost) return false;
      this.gold -= preview.cost;
      const exp = {
        id: this.nextExpId++,
        vehicle,
        routeId: conn.route.id,
        from,
        to,
        reverse: conn.reverse,
        cargoId,
        units: preview.units,
        progress: 0,
        baseTime: conn.route.baseTime,
        delayTimer: 0,
        haltedByDisruption: false,
        disruptionChecked: false,
        carryingIdea: preview.willSpreadIdea
      };
      this.expeditions.push(exp);
      this.dispatchedVehicles.add(vehicle);
      if (this.tutorialStep < 4) {
        this.tutorialStep = 4;
      }
      this.emit("expeditionDispatched", exp);
      this.emit("stateChange", this.getSnapshot());
      if (this.dispatchedVehicles.size === 2 && !this.seenConcepts.has("bulk_vs_luxury")) {
        this.triggerConcept("bulk_vs_luxury");
      }
      return true;
    }
    triggerConcept(conceptId) {
      if (this.seenConcepts.has(conceptId)) return;
      if (this.activeConcept || this.activeDisruption) return;
      this.seenConcepts.add(conceptId);
      this.activeConcept = conceptId;
      if (this.speed > 0) {
        this.modalPauseBackup = this.speed;
        this.speed = 0;
      }
      this.emit("conceptTriggered", CONCEPT_POPUPS[conceptId]);
      this.emit("stateChange", this.getSnapshot());
    }
    dismissConcept() {
      if (!this.activeConcept) return;
      this.activeConcept = null;
      if (!this.activeDisruption) {
        this.speed = this.modalPauseBackup || 1;
      }
      this.emit("conceptDismissed");
      this.emit("stateChange", this.getSnapshot());
    }
    resolveDisruption(choice) {
      if (!this.activeDisruption) return;
      const d = this.activeDisruption;
      const exp = this.expeditions.find((e) => e.id === d.expeditionId);
      if (exp) {
        exp.haltedByDisruption = false;
        if (choice === "drop") {
          exp.units = Math.max(1, Math.round(exp.units * (1 - d.dropFraction)));
        } else {
          const culinaryReduction = this.unlockedIdeas.has("culinary") ? 0.75 : 1;
          exp.delayTimer = d.delaySeconds * culinaryReduction;
        }
      }
      this.activeDisruption = null;
      if (!this.activeConcept) {
        this.speed = this.modalPauseBackup || 1;
      }
      this.emit("disruptionResolved", { choice, expeditionId: d.expeditionId });
      this.emit("stateChange", this.getSnapshot());
    }
    step(dtSeconds) {
      if (this.screen !== "playing") return;
      if (this.speed <= 0 || this.activeDisruption || this.activeConcept) return;
      const simDt = dtSeconds * this.speed;
      this.seasonTimer += simDt;
      if (this.seasonTimer >= SEASON_DURATION_SEC) {
        this.seasonTimer -= SEASON_DURATION_SEC;
        this.advanceSeason();
        if (this.screen !== "playing") return;
      }
      const completed = [];
      for (const exp of this.expeditions) {
        if (exp.haltedByDisruption) continue;
        if (exp.delayTimer > 0) {
          exp.delayTimer = Math.max(0, exp.delayTimer - simDt);
          continue;
        }
        const windMult = this.getWindSpeedMultiplier(exp.routeId, exp.reverse);
        const effectiveDuration = exp.baseTime / windMult;
        exp.progress += simDt / effectiveDuration;
        if (!exp.disruptionChecked && exp.progress >= 0.45 && this.totalDeliveries >= 1 && !this.activeDisruption && !this.activeConcept) {
          exp.disruptionChecked = true;
          const chance = this.seenConcepts.has("disruption_intro") ? 0.22 : 0.48;
          if (this.nextRand() < chance) {
            this.spawnDisruption(exp);
            break;
          }
        }
        if (exp.progress >= 1) {
          completed.push(exp);
        }
      }
      for (const exp of completed) {
        this.completeExpedition(exp);
      }
      this.emit("tick", this.getSnapshot());
    }
    spawnDisruption(exp) {
      exp.haltedByDisruption = true;
      const isLand = exp.vehicle === "caravan";
      const roll = this.nextRand();
      let title;
      let description;
      if (isLand) {
        if (roll < 0.5) {
          title = "Desert Sandstorm!";
          description = `Your camel caravan between ${HUBS[exp.from].name} and ${HUBS[exp.to].name} is caught in a howling Taklamakan sandstorm. Lighten the load to push through quickly, or shelter behind the dunes and wait it out?`;
        } else {
          title = "Mountain Pass Bandit Toll!";
          description = `Raiders block the Silk Road pass toward ${HUBS[exp.to].name}. Hand over 35% of your cargo as a quick toll to keep moving, or take a longer, safer caravan detour?`;
        }
      } else {
        if (roll < 0.5) {
          title = "Sudden Monsoon Squall!";
          description = `Dark storm clouds roll over the Indian Ocean near ${HUBS[exp.to].name}! Jettison some heavy deck cargo to outrun the squall, or drop anchor in a sheltered cove until the storm clears?`;
        } else {
          title = "Calm Ocean Doldrums!";
          description = `The wind dies completely along the sea lane to ${HUBS[exp.to].name}. Lighten the dhow to row through the glassy waters, or wait patiently for the monsoon breeze to return?`;
        }
      }
      this.activeDisruption = {
        expeditionId: exp.id,
        title,
        description,
        vehicle: exp.vehicle,
        delaySeconds: 5.5,
        dropFraction: 0.35
      };
      if (this.speed > 0) {
        this.modalPauseBackup = this.speed;
        this.speed = 0;
      }
      this.seenConcepts.add("disruption_intro");
      this.emit("disruptionTriggered", this.activeDisruption);
      this.emit("stateChange", this.getSnapshot());
    }
    completeExpedition(exp) {
      this.expeditions = this.expeditions.filter((e) => e.id !== exp.id);
      this.totalDeliveries += 1;
      const cargo = CARGOS[exp.cargoId];
      const destHub = HUBS[exp.to];
      let matchMult = 1;
      if (cargo.bestVehicle === exp.vehicle) matchMult = 1.25;
      else if (cargo.bestVehicle === "both") matchMult = 1.1;
      else matchMult = 0.72;
      const demandMult = destHub.demands.includes(exp.cargoId) ? 1.28 : 1;
      const paperBonus = exp.vehicle === "caravan" && this.unlockedIdeas.has("papermaking") ? 1.15 : 1;
      const numeralBonus = this.unlockedIdeas.has("numerals") ? 1.15 : 1;
      const goldEarned = Math.round(
        cargo.baseValue * exp.units * matchMult * demandMult * paperBonus * numeralBonus
      );
      this.gold += goldEarned;
      let knowledgeEarned = 10;
      let ideaUnlocked = null;
      if (exp.carryingIdea) {
        this.hubIdeas[exp.to].add(exp.carryingIdea);
        knowledgeEarned += 15;
        if (!this.unlockedIdeas.has(exp.carryingIdea)) {
          this.unlockedIdeas.add(exp.carryingIdea);
          ideaUnlocked = exp.carryingIdea;
          knowledgeEarned += 10;
        }
      }
      this.knowledge += knowledgeEarned;
      const result = {
        expeditionId: exp.id,
        hubId: exp.to,
        cargoId: exp.cargoId,
        vehicle: exp.vehicle,
        goldEarned,
        knowledgeEarned,
        ideaUnlocked
      };
      this.emit("delivery", result);
      this.checkWinOrRecords();
      if (ideaUnlocked && !this.seenConcepts.has("caravanserai_spread")) {
        this.triggerConcept("caravanserai_spread");
      }
      this.emit("stateChange", this.getSnapshot());
    }
    advanceSeason() {
      this.season += 1;
      this.monsoon = this.monsoon === "SW_SUMMER" ? "NE_WINTER" : "SW_SUMMER";
      this.emit("monsoonShifted", this.monsoon);
      if (!this.seenConcepts.has("monsoon_shift")) {
        this.triggerConcept("monsoon_shift");
      }
      if (!this.endlessMode && this.season > MAX_SEASONS) {
        this.screen = "gameover";
        this.won = this.gold >= GOLD_GOAL && this.knowledge >= KNOWLEDGE_GOAL;
        this.saveRecords();
        this.emit("gameOver", { won: this.won, snapshot: this.getSnapshot() });
      }
      this.emit("stateChange", this.getSnapshot());
    }
    checkWinOrRecords() {
      const score = this.computeScore();
      if (score > this.records.highScore || this.gold > this.records.bestGold) {
        this.records.highScore = Math.max(this.records.highScore, score);
        this.records.bestGold = Math.max(this.records.bestGold, this.gold);
        this.saveRecords();
      }
      if (!this.endlessMode && !this.won && this.gold >= GOLD_GOAL && this.knowledge >= KNOWLEDGE_GOAL) {
        this.won = true;
        this.records.wins += 1;
        this.screen = "gameover";
        this.speed = 0;
        this.saveRecords();
        this.emit("gameOver", { won: true, snapshot: this.getSnapshot() });
      }
    }
    saveRecords() {
      saveState("caravans_records_v1", this.records).catch(() => {
      });
    }
    computeScore() {
      return this.gold + this.knowledge * 15 + this.unlockedIdeas.size * 250;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.computeScore(),
        gold: this.gold,
        goldGoal: GOLD_GOAL,
        knowledge: this.knowledge,
        knowledgeGoal: KNOWLEDGE_GOAL,
        season: Math.min(this.season, this.endlessMode ? this.season : MAX_SEASONS),
        maxSeasons: MAX_SEASONS,
        seasonProgress: Math.min(1, this.seasonTimer / SEASON_DURATION_SEC),
        monsoon: this.monsoon,
        speed: this.speed,
        expeditionsCount: this.expeditions.length,
        unlockedIdeas: Array.from(this.unlockedIdeas),
        selectedHubId: this.selectedHubId,
        tutorialStep: this.tutorialStep,
        endlessMode: this.endlessMode,
        won: this.won,
        totalDeliveries: this.totalDeliveries,
        lives: 1,
        player: {
          hub: this.selectedHubId,
          gold: this.gold,
          knowledge: this.knowledge
        }
      };
    }
  };

  // src/ui.ts
  var UIController = class {
    gsm;
    sound;
    // Drawer local selection state
    chosenVehicle = "caravan";
    chosenCargo = "silk";
    chosenDest = null;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    titleHighscore = document.getElementById("title-highscore");
    topHud = document.getElementById("top-hud");
    hudGold = document.getElementById("hud-gold");
    hudKnowledge = document.getElementById("hud-knowledge");
    hudSeasonLabel = document.getElementById("hud-season-label");
    hudWindName = document.getElementById("hud-wind-name");
    hudWindArrow = document.getElementById("hud-wind-arrow");
    hudSeasonBar = document.getElementById("hud-season-bar");
    hudCodexCount = document.getElementById("hud-codex-count");
    mapHint = document.getElementById("map-hint");
    btnStart = document.getElementById("btn-start-game");
    btnPause = document.getElementById("btn-pause");
    btnSpeed1 = document.getElementById("btn-speed1");
    btnSpeed2 = document.getElementById("btn-speed2");
    btnCodex = document.getElementById("btn-codex");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepTag = document.getElementById("tutorial-step-tag");
    tutorialTitle = document.getElementById("tutorial-title");
    tutorialBody = document.getElementById("tutorial-body");
    btnSkipTutorial = document.getElementById("btn-skip-tutorial");
    hubDrawer = document.getElementById("hub-drawer");
    drawerHubName = document.getElementById("drawer-hub-name");
    drawerHubType = document.getElementById("drawer-hub-type");
    drawerHubDesc = document.getElementById("drawer-hub-desc");
    drawerVehicles = document.getElementById("drawer-vehicles");
    drawerCargos = document.getElementById("drawer-cargos");
    drawerDestinations = document.getElementById("drawer-destinations");
    drawerPreview = document.getElementById("drawer-preview");
    btnDispatch = document.getElementById("btn-dispatch");
    btnCloseDrawer = document.getElementById("btn-close-drawer");
    conceptModal = document.getElementById("concept-modal");
    conceptBadge = document.getElementById("concept-badge");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptTip = document.getElementById("concept-tip");
    btnConceptOk = document.getElementById("btn-concept-ok");
    disruptionModal = document.getElementById("disruption-modal");
    disruptionTitle = document.getElementById("disruption-title");
    disruptionBody = document.getElementById("disruption-body");
    btnDisruptionDrop = document.getElementById("btn-disruption-drop");
    btnDisruptionWait = document.getElementById("btn-disruption-wait");
    codexModal = document.getElementById("codex-modal");
    codexList = document.getElementById("codex-list");
    btnCodexClose = document.getElementById("btn-codex-close");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    gameoverModal = document.getElementById("gameover-modal");
    gameoverBadge = document.getElementById("gameover-badge");
    gameoverTitle = document.getElementById("gameover-title");
    gameoverSummary = document.getElementById("gameover-summary");
    gameoverStats = document.getElementById("gameover-stats");
    btnEndless = document.getElementById("btn-endless");
    btnPlayAgain = document.getElementById("btn-play-again");
    toastStack = document.getElementById("toast-stack");
    constructor(gsm, sound) {
      this.gsm = gsm;
      this.sound = sound;
      this.populateGlossary();
      this.bindEvents();
      this.bindStateEvents();
      this.updateMuteIcon();
    }
    populateGlossary() {
      this.glossaryList.innerHTML = GLOSSARY.map(
        (g) => `
      <div class="glossary-term">
        <strong>${g.term}</strong>
        <p>${g.definition}</p>
      </div>`
      ).join("");
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.gsm.startNewGame();
      });
      this.btnPause.addEventListener("click", () => {
        this.sound.playClick();
        this.gsm.setSpeed(0);
      });
      this.btnSpeed1.addEventListener("click", () => {
        this.sound.playClick();
        this.gsm.setSpeed(1);
      });
      this.btnSpeed2.addEventListener("click", () => {
        this.sound.playClick();
        this.gsm.setSpeed(2);
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteIcon();
      });
      this.btnCodex.addEventListener("click", () => {
        this.sound.playClick();
        this.renderCodex();
        this.codexModal.classList.remove("hidden");
      });
      this.btnCodexClose.addEventListener("click", () => {
        this.sound.playClick();
        this.codexModal.classList.add("hidden");
      });
      this.btnGlossary.addEventListener("click", () => {
        this.sound.playClick();
        this.glossaryModal.classList.remove("hidden");
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.sound.playClick();
        this.glossaryModal.classList.add("hidden");
      });
      document.getElementById("hud-wind-pill").addEventListener("click", () => {
        this.sound.playClick();
        this.glossaryModal.classList.remove("hidden");
      });
      this.btnSkipTutorial.addEventListener("click", () => {
        this.sound.playClick();
        this.gsm.skipTutorial();
      });
      this.btnCloseDrawer.addEventListener("click", () => {
        this.sound.playClick();
        this.gsm.selectHub(null);
      });
      this.btnDispatch.addEventListener("click", () => {
        const hubId = this.gsm.selectedHubId;
        if (!hubId || !this.chosenDest) return;
        const ok = this.gsm.dispatchExpedition(hubId, this.chosenDest, this.chosenVehicle, this.chosenCargo);
        if (ok) {
          if (this.chosenVehicle === "caravan") this.sound.playCaravanDispatch();
          else this.sound.playDhowDispatch();
          this.renderHubDrawer();
        }
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.sound.playClick();
        this.conceptModal.classList.add("hidden");
        this.gsm.dismissConcept();
      });
      this.btnDisruptionDrop.addEventListener("click", () => {
        this.sound.playClick();
        this.disruptionModal.classList.add("hidden");
        this.gsm.resolveDisruption("drop");
        this.showToast("Lightened cargo \u2014 expedition continues at full speed!");
      });
      this.btnDisruptionWait.addEventListener("click", () => {
        this.sound.playClick();
        this.disruptionModal.classList.add("hidden");
        this.gsm.resolveDisruption("wait");
        this.showToast("Sheltered safely \u2014 waiting out the delay with all cargo intact.");
      });
      this.btnEndless.addEventListener("click", () => {
        this.sound.playClick();
        this.gameoverModal.classList.add("hidden");
        this.gsm.continueEndless();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.sound.playClick();
        this.gameoverModal.classList.add("hidden");
        this.gsm.startNewGame();
      });
    }
    bindStateEvents() {
      this.gsm.on("recordsLoaded", () => {
        if (this.gsm.records.highScore > 0) {
          this.titleHighscore.textContent = `Best Trade Score: ${this.gsm.records.highScore.toLocaleString()} \u2022 Goal: 2,500 Gold & 100 Knowledge`;
        }
      });
      this.gsm.on("stateChange", (snap) => this.renderHud(snap));
      this.gsm.on("tick", (snap) => this.renderSeasonBar(snap));
      this.gsm.on("hubSelected", (hubId) => {
        if (hubId) {
          this.sound.playClick();
          this.initDrawerDefaults(hubId);
          this.renderHubDrawer();
          this.hubDrawer.classList.remove("hidden");
        } else {
          this.hubDrawer.classList.add("hidden");
        }
      });
      this.gsm.on("delivery", (res) => {
        this.sound.playCoinFountain();
        if (res.ideaUnlocked) {
          this.sound.playKnowledgeChime();
          this.showToast(`\u{1F4A1} New Idea Spread: ${IDEAS[res.ideaUnlocked].name}!`);
        } else {
          this.showToast(`Delivered to ${HUBS[res.hubId].name}: +${res.goldEarned} Gold!`);
        }
        if (this.gsm.selectedHubId) this.renderHubDrawer();
      });
      this.gsm.on("monsoonShifted", (phase) => {
        this.sound.playWindShift();
        const label = phase === "SW_SUMMER" ? "SW Summer Monsoon: Winds now blow Northeast (Africa \u2192 China)!" : "NE Winter Monsoon: Winds now blow Southwest (China \u2192 Africa)!";
        this.showToast(label);
        if (this.gsm.selectedHubId) this.renderHubDrawer();
      });
      this.gsm.on("conceptTriggered", (popup) => {
        this.sound.playPopupChime();
        this.conceptBadge.textContent = popup.badge;
        this.conceptTitle.textContent = popup.title;
        this.conceptBody.textContent = popup.body;
        this.conceptTip.textContent = popup.tip;
        this.conceptModal.classList.remove("hidden");
      });
      this.gsm.on("disruptionTriggered", (ev) => {
        this.sound.playDisruptionAlert();
        this.disruptionTitle.textContent = ev.title;
        this.disruptionBody.textContent = ev.description;
        this.disruptionModal.classList.remove("hidden");
      });
      this.gsm.on("gameOver", ({ won, snapshot }) => {
        this.sound.playKnowledgeChime();
        this.gameoverBadge.textContent = won ? "Victory \u2014 Trade Master" : "10 Seasons Complete";
        this.gameoverTitle.textContent = won ? "Grand Silk Road & Monsoon Navigator!" : "Season Journey Complete!";
        this.gameoverSummary.textContent = won ? "You mastered both overland Silk Road caravans and Indian Ocean monsoon dhows, connecting continents with wealth and shared knowledge!" : "Your ten-season expedition has ended. Review how your caravans and monsoon dhows performed, or continue in Endless Mode!";
        this.gameoverStats.innerHTML = `
        <div class="pillar-box"><strong>Total Gold</strong>${snapshot.gold.toLocaleString()} / ${snapshot.goldGoal.toLocaleString()}</div>
        <div class="pillar-box"><strong>Cultural Knowledge</strong>${snapshot.knowledge} / ${snapshot.knowledgeGoal}</div>
        <div class="pillar-box"><strong>Ideas Spread</strong>${snapshot.unlockedIdeas.length} / 4 Codex Ideas</div>
        <div class="pillar-box"><strong>Deliveries</strong>${snapshot.totalDeliveries} Expeditions</div>
      `;
        this.gameoverModal.classList.remove("hidden");
      });
    }
    updateMuteIcon() {
      this.btnMute.textContent = this.sound.isMuted() ? "Muted" : "Sound";
    }
    renderHud(snap) {
      const isTitle = snap.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.mapHint.classList.toggle("hidden", isTitle || Boolean(snap.selectedHubId) || snap.tutorialStep < 4);
      if (isTitle) return;
      this.hudGold.textContent = `${snap.gold.toLocaleString()} / ${snap.goldGoal.toLocaleString()}`;
      this.hudKnowledge.textContent = `${snap.knowledge} / ${snap.knowledgeGoal}`;
      this.hudSeasonLabel.textContent = snap.endlessMode ? `Season ${snap.season} (Endless)` : `Season ${snap.season} / ${snap.maxSeasons}`;
      const isSummer = snap.monsoon === "SW_SUMMER";
      this.hudWindName.textContent = isSummer ? "SW Summer Monsoon" : "NE Winter Monsoon";
      this.hudWindArrow.textContent = isSummer ? "\u2197" : "\u2199";
      this.hudWindArrow.style.borderColor = isSummer ? "#41c2c8" : "#ffd257";
      this.hudWindArrow.style.color = isSummer ? "#41c2c8" : "#ffd257";
      this.hudCodexCount.textContent = `${snap.unlockedIdeas.length}/4`;
      this.btnPause.classList.toggle("active", snap.speed === 0);
      this.btnSpeed1.classList.toggle("active", snap.speed === 1);
      this.btnSpeed2.classList.toggle("active", snap.speed === 2);
      this.renderSeasonBar(snap);
      if (snap.tutorialStep < 4 && snap.screen === "playing") {
        const t = TUTORIAL_STEPS[snap.tutorialStep];
        this.tutorialStepTag.textContent = t.tag;
        this.tutorialTitle.textContent = t.title;
        this.tutorialBody.textContent = t.body;
        this.tutorialBanner.classList.remove("hidden");
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
    }
    renderSeasonBar(snap) {
      this.hudSeasonBar.style.width = `${Math.round(snap.seasonProgress * 100)}%`;
    }
    initDrawerDefaults(hubId) {
      const hasCaravan = findConnectedRoutes(hubId, "caravan").length > 0;
      const hasDhow = findConnectedRoutes(hubId, "dhow").length > 0;
      if (hasCaravan && !hasDhow) this.chosenVehicle = "caravan";
      else if (hasDhow && !hasCaravan) this.chosenVehicle = "dhow";
      else this.chosenVehicle = "dhow";
      const hub = HUBS[hubId];
      this.chosenCargo = hub.produces[0];
      const conns = findConnectedRoutes(hubId, this.chosenVehicle);
      this.chosenDest = conns.length > 0 ? conns[0].to : null;
    }
    renderHubDrawer() {
      const hubId = this.gsm.selectedHubId;
      if (!hubId) return;
      const hub = HUBS[hubId];
      this.drawerHubName.textContent = `${hub.name} \u2014 ${hub.region}`;
      this.drawerHubType.textContent = hub.hubType === "oasis" ? "Silk Road Caravanserai" : hub.hubType === "port" ? "Indian Ocean Maritime Port" : "Land & Sea Crossroads Hub";
      this.drawerHubType.className = `hub-type-badge ${hub.hubType === "oasis" ? "oasis" : "port"}`;
      this.drawerHubDesc.textContent = hub.description;
      const hasCaravan = findConnectedRoutes(hubId, "caravan").length > 0;
      const hasDhow = findConnectedRoutes(hubId, "dhow").length > 0;
      if (this.chosenVehicle === "caravan" && !hasCaravan) this.chosenVehicle = "dhow";
      if (this.chosenVehicle === "dhow" && !hasDhow) this.chosenVehicle = "caravan";
      this.drawerVehicles.innerHTML = "";
      ["caravan", "dhow"].forEach((v) => {
        const available = v === "caravan" ? hasCaravan : hasDhow;
        const spec = VEHICLE_SPECS[v];
        const btn = document.createElement("button");
        btn.className = `choice-btn${this.chosenVehicle === v ? " selected" : ""}`;
        btn.disabled = !available;
        btn.innerHTML = `
        <div class="choice-title"><span>${spec.icon} ${spec.name}</span><span>Cap ${spec.capacity}</span></div>
        <div class="choice-sub">${available ? v === "caravan" ? "Overland \u2022 Steady" : "Ocean \u2022 Monsoon Wind" : "No route here"}</div>
      `;
        btn.addEventListener("click", () => {
          this.sound.playClick();
          this.chosenVehicle = v;
          const conns2 = findConnectedRoutes(hubId, v);
          this.chosenDest = conns2[0]?.to ?? null;
          this.gsm.advanceTutorialTo(2);
          this.renderHubDrawer();
        });
        this.drawerVehicles.appendChild(btn);
      });
      this.drawerCargos.innerHTML = "";
      hub.produces.forEach((cid) => {
        const cargo = CARGOS[cid];
        const btn = document.createElement("button");
        btn.className = `choice-btn${this.chosenCargo === cid ? " selected" : ""}`;
        const tagClass = cargo.category === "luxury" ? "tag-luxury" : "tag-bulk";
        const matchHint = cargo.bestVehicle === this.chosenVehicle ? "Best match!" : cargo.bestVehicle === "both" ? "Good fit" : "Sub-optimal";
        btn.innerHTML = `
        <div class="choice-title"><span>${cargo.icon} ${cargo.name}</span><span class="${tagClass}">${cargo.category.toUpperCase()}</span></div>
        <div class="choice-sub">${matchHint}</div>
      `;
        btn.title = cargo.plainDesc;
        btn.addEventListener("click", () => {
          this.sound.playClick();
          this.chosenCargo = cid;
          this.gsm.advanceTutorialTo(2);
          this.renderHubDrawer();
        });
        this.drawerCargos.appendChild(btn);
      });
      const conns = findConnectedRoutes(hubId, this.chosenVehicle);
      if (!conns.some((c) => c.to === this.chosenDest)) {
        this.chosenDest = conns[0]?.to ?? null;
      }
      this.drawerDestinations.innerHTML = "";
      conns.forEach((c) => {
        const dest = HUBS[c.to];
        const prev = this.gsm.previewDispatch(hubId, c.to, this.chosenVehicle, this.chosenCargo);
        const btn = document.createElement("button");
        btn.className = `choice-btn${this.chosenDest === c.to ? " selected" : ""}`;
        const windSpan = prev?.windStatus === "with" ? '<span class="tag-good">\u2197 With Wind</span>' : prev?.windStatus === "against" ? '<span class="tag-warn">\u2199 Against Wind</span>' : "<span>Steady</span>";
        const wants = dest.demands.includes(this.chosenCargo) ? " \u2022 High Demand!" : "";
        btn.innerHTML = `
        <div class="choice-title"><span>\u2192 ${dest.name}</span><span>${prev ? `${prev.travelTime}s` : ""}</span></div>
        <div class="choice-sub">${windSpan}${wants}</div>
      `;
        btn.addEventListener("click", () => {
          this.sound.playClick();
          this.chosenDest = c.to;
          this.gsm.advanceTutorialTo(3);
          this.renderHubDrawer();
        });
        this.drawerDestinations.appendChild(btn);
      });
      if (this.chosenDest) {
        const prev = this.gsm.previewDispatch(hubId, this.chosenDest, this.chosenVehicle, this.chosenCargo);
        if (prev) {
          const canAfford = this.gsm.gold >= prev.cost;
          const ideaLine = prev.willSpreadIdea ? `<br><span style="color: var(--violet); font-weight: 700;">\u2728 Will carry ${IDEAS[prev.willSpreadIdea].icon} ${IDEAS[prev.willSpreadIdea].name}</span>` : "";
          this.drawerPreview.innerHTML = `
          Cost: <strong>${prev.cost}g</strong> \u2022 Est. Return: <strong style="color: var(--emerald);">${prev.estimatedGold}g</strong> (+${prev.estimatedProfit}g)<br>
          ${prev.windLabel} \u2022 ${prev.units} units${ideaLine}
        `;
          this.btnDispatch.disabled = !canAfford;
          this.btnDispatch.textContent = canAfford ? `Dispatch (${prev.cost}g)` : `Need ${prev.cost}g`;
        }
      } else {
        this.drawerPreview.textContent = "No connected destination for this transport.";
        this.btnDispatch.disabled = true;
      }
    }
    renderCodex() {
      this.codexList.innerHTML = IDEA_LIST.map((idea) => {
        const unlocked = this.gsm.unlockedIdeas.has(idea.id);
        return `
        <div class="codex-item${unlocked ? " unlocked" : ""}">
          <h3>
            <span>${idea.icon} ${idea.name}</span>
            <span style="font-size: 12px; color: ${unlocked ? "var(--emerald)" : "var(--ink-soft)"};">
              ${unlocked ? `Unlocked: ${idea.bonusLabel}` : `Origin: ${HUBS[idea.originHub].name}`}
            </span>
          </h3>
          <p>${idea.historyNote}</p>
        </div>
      `;
      }).join("");
    }
    showToast(message) {
      const el = document.createElement("div");
      el.className = "toast";
      el.textContent = message;
      this.toastStack.appendChild(el);
      window.setTimeout(() => {
        el.remove();
      }, 3600);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const gsm = new GameStateManager();
    const sound = new SoundManager();
    await Promise.all([gsm.initStorage(), sound.preload()]);
    const ui = new UIController(gsm, sound);
    void ui;
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0f2738",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [MapScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.scene.start("MapScene", { gsm });
    phaserGame.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          gsm.pause();
        });
        canvas.addEventListener("webglcontextrestored", () => {
          gsm.resume();
        });
      }
    });
    window.game = {
      get state() {
        return gsm.getSnapshot();
      },
      sim(seconds) {
        const stepSize = 0.2;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(stepSize, remaining);
          gsm.step(dt);
          remaining -= dt;
        }
      },
      pause() {
        gsm.pause();
      },
      resume() {
        gsm.resume();
      },
      startGame() {
        sound.unlockAndStartBgm();
        gsm.startNewGame();
      },
      selectHub(hubId) {
        gsm.selectHub(hubId);
      },
      dispatchExpedition(from, to, vehicle, cargoId) {
        return gsm.dispatchExpedition(from, to, vehicle, cargoId);
      }
    };
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUJKbmpmSi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL01hcFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc291bmQudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc3RhdGUudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBNYXBTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01hcFNjZW5lJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4vc291bmQnO1xuaW1wb3J0IHsgR2FtZVN0YXRlTWFuYWdlciB9IGZyb20gJy4vc3RhdGUnO1xuaW1wb3J0IHsgQ2FyZ29JZCwgSHViSWQsIFZlaGljbGVLaW5kIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIHNvIENhbnZhcy9XZWJHTCBsYWJlbHMgcmVuZGVyIGNyaXNwbHlcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH1cblxuICBjb25zdCBnc20gPSBuZXcgR2FtZVN0YXRlTWFuYWdlcigpO1xuICBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiAgYXdhaXQgUHJvbWlzZS5hbGwoW2dzbS5pbml0U3RvcmFnZSgpLCBzb3VuZC5wcmVsb2FkKCldKTtcblxuICBjb25zdCB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoZ3NtLCBzb3VuZCk7XG4gIHZvaWQgdWk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGYyNzM4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgfSxcbiAgICBzY2VuZTogW01hcFNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4gIHBoYXNlckdhbWUuc2NlbmUuc3RhcnQoJ01hcFNjZW5lJywgeyBnc20gfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gcGhhc2VyR2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGdzbS5wYXVzZSgpO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIGdzbS5yZXN1bWUoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RzICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZ3NtLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwU2l6ZSA9IDAuMjtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcFNpemUsIHJlbWFpbmluZyk7XG4gICAgICAgIGdzbS5zdGVwKGR0KTtcbiAgICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnc20ucGF1c2UoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdzbS5yZXN1bWUoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBnc20uc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBzZWxlY3RIdWIoaHViSWQ6IEh1YklkIHwgbnVsbCkge1xuICAgICAgZ3NtLnNlbGVjdEh1YihodWJJZCk7XG4gICAgfSxcbiAgICBkaXNwYXRjaEV4cGVkaXRpb24oZnJvbTogSHViSWQsIHRvOiBIdWJJZCwgdmVoaWNsZTogVmVoaWNsZUtpbmQsIGNhcmdvSWQ6IENhcmdvSWQpIHtcbiAgICAgIHJldHVybiBnc20uZGlzcGF0Y2hFeHBlZGl0aW9uKGZyb20sIHRvLCB2ZWhpY2xlLCBjYXJnb0lkKTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290c3RyYXAoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBnZXRSb3V0ZUJ5SWQsXG4gIEhVQl9MSVNULFxuICBIVUJTLFxuICBJREVBUyxcbiAgTUFQX0hFSUdIVCxcbiAgTUFQX1dJRFRILFxuICBST1VURVMsXG59IGZyb20gJy4uL2RhdGEnO1xuaW1wb3J0IHsgR2FtZVN0YXRlTWFuYWdlciB9IGZyb20gJy4uL3N0YXRlJztcbmltcG9ydCB7IERlbGl2ZXJ5UmVzdWx0LCBFeHBlZGl0aW9uLCBIdWJJZCwgTW9uc29vblBoYXNlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgV2luZFN0cmVhbSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEh1YlZpc3VhbCB7XG4gIGlkOiBIdWJJZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgaWRlYUJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIEV4cGVkaXRpb25WaXN1YWwge1xuICBpZDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYXJCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgYmFyRmlsbDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgYWxlcnRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuZXhwb3J0IGNsYXNzIE1hcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBnc20hOiBHYW1lU3RhdGVNYW5hZ2VyO1xuICBwcml2YXRlIHJvdXRlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2luZEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdpbmRTdHJlYW1zOiBXaW5kU3RyZWFtW10gPSBbXTtcbiAgcHJpdmF0ZSBodWJWaXN1YWxzOiBNYXA8SHViSWQsIEh1YlZpc3VhbD4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgZXhwZWRpdGlvblZpc3VhbHM6IE1hcDxudW1iZXIsIEV4cGVkaXRpb25WaXN1YWw+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGNvbXBhc3NOZWVkbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29tcGFzc0N1cnJlbnRBbmdsZSA9IC1NYXRoLlBJIC8gNDsgLy8gTkUgZm9yIFNXIFN1bW1lciBNb25zb29uXG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0U2Nyb2xsWCA9IDA7XG4gIHByaXZhdGUgY2FtU3RhcnRTY3JvbGxZID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyTW92ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkRlbGl2ZXJ5Qm91bmQ/OiAocmVzOiBEZWxpdmVyeVJlc3VsdCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblN0YXRlQ2hhbmdlQm91bmQ/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFwU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhOiB7IGdzbTogR2FtZVN0YXRlTWFuYWdlciB9KTogdm9pZCB7XG4gICAgdGhpcy5nc20gPSBkYXRhLmdzbTtcbiAgICB0aGlzLmh1YlZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmV4cGVkaXRpb25WaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy53aW5kU3RyZWFtcyA9IFtdO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy5jb21wYXNzQ3VycmVudEFuZ2xlID0gLU1hdGguUEkgLyA0O1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYWRlX21hcCcsICdhc3NldHMvYmFja2dyb3VuZHMvdHJhZGVfbWFwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FyYXZhbicsICdhc3NldHMvc3ByaXRlcy9jYXJhdmFuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGhvdycsICdhc3NldHMvc3ByaXRlcy9kaG93LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaHViX29hc2lzJywgJ2Fzc2V0cy9zcHJpdGVzL2h1Yl9vYXNpcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2h1Yl9wb3J0JywgJ2Fzc2V0cy9zcHJpdGVzL2h1Yl9wb3J0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29tcGFzc19yb3NlJywgJ2Fzc2V0cy9zcHJpdGVzL2NvbXBhc3Nfcm9zZS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBTb2Z0IGdvbGQgY29pbiBwYXJ0aWNsZSB0ZXh0dXJlIChjcmVhdGVkIG9uY2UgZ2xvYmFsbHkpXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZ29sZF9jb2luJykpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZ29sZF9jb2luJywgMjQsIDI0KTtcbiAgICAgIGlmIChjKSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDksIDksIDIsIDEyLCAxMiwgMTEpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZjdjMicpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAnI2ZmZDA0NycpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnI2E4NmIxNCcpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDEyLCAxMiwgMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2ZTQyMDgnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjLnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCYWNrZ3JvdW5kIG1hcFxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuaW1hZ2UoTUFQX1dJRFRIIC8gMiwgTUFQX0hFSUdIVCAvIDIsICd0cmFkZV9tYXAnKTtcbiAgICBiZy5zZXREaXNwbGF5U2l6ZShNQVBfV0lEVEgsIE1BUF9IRUlHSFQpO1xuICAgIGJnLnNldERlcHRoKDApO1xuXG4gICAgLy8gUm91dGUgbGluZXMgYW5kIG1vbnNvb24gd2luZCBzdHJlYW1zXG4gICAgdGhpcy5yb3V0ZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLndpbmRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5pbml0V2luZFN0cmVhbXMoKTtcblxuICAgIC8vIE9ybmF0ZSBnb2xkZW4gY29tcGFzcyByb3NlIGluIHRoZSBvcGVuIEluZGlhbiBPY2VhblxuICAgIGNvbnN0IGNvbXBhc3NYID0gTUFQX1dJRFRIICogMC4zNTU7XG4gICAgY29uc3QgY29tcGFzc1kgPSBNQVBfSEVJR0hUICogMC44NDtcbiAgICBjb25zdCBjb21wYXNzID0gdGhpcy5hZGQuaW1hZ2UoY29tcGFzc1gsIGNvbXBhc3NZLCAnY29tcGFzc19yb3NlJyk7XG4gICAgY29tcGFzcy5zZXREaXNwbGF5U2l6ZSgxNjgsIDE2OCk7XG4gICAgY29tcGFzcy5zZXRBbHBoYSgwLjkpO1xuICAgIGNvbXBhc3Muc2V0RGVwdGgoNCk7XG5cbiAgICB0aGlzLmNvbXBhc3NOZWVkbGUgPSB0aGlzLmFkZC5ncmFwaGljcyh7IHg6IGNvbXBhc3NYLCB5OiBjb21wYXNzWSB9KS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmRyYXdDb21wYXNzTmVlZGxlKCk7XG5cbiAgICAvLyBDcmVhdGUgaW50ZXJhY3RpdmUgaHViIGNpdGllc1xuICAgIHRoaXMuY3JlYXRlSHViVmlzdWFscygpO1xuXG4gICAgLy8gQ2FtZXJhIGJvdW5kcyAmIHJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIE1BUF9XSURUSCwgTUFQX0hFSUdIVCk7XG4gICAgdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQoKTtcblxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIC8vIERyYWctdG8tcGFuIG9uIG5hcnJvdyAvIHpvb21lZCB2aWV3cG9ydHNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMucG9pbnRlck1vdmVkID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmNhbVN0YXJ0U2Nyb2xsWCA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFg7XG4gICAgICB0aGlzLmNhbVN0YXJ0U2Nyb2xsWSA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgfHwgIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5kcmFnU3RhcnRZO1xuICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgICAgdGhpcy5wb2ludGVyTW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucG9pbnRlck1vdmVkKSB7XG4gICAgICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgICAgICBjYW0uc2Nyb2xsWCA9IHRoaXMuY2FtU3RhcnRTY3JvbGxYIC0gZHggLyBjYW0uem9vbTtcbiAgICAgICAgY2FtLnNjcm9sbFkgPSB0aGlzLmNhbVN0YXJ0U2Nyb2xsWSAtIGR5IC8gY2FtLnpvb207XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIExpc3RlbiB0byBkZWxpdmVyeSBldmVudHMgZm9yIGdvbGQgY29pbiBmb3VudGFpbnMhXG4gICAgdGhpcy5vbkRlbGl2ZXJ5Qm91bmQgPSAocmVzOiBEZWxpdmVyeVJlc3VsdCkgPT4gdGhpcy5zcGF3bkRlbGl2ZXJ5Q2VsZWJyYXRpb24ocmVzKTtcbiAgICB0aGlzLmdzbS5vbignZGVsaXZlcnknLCB0aGlzLm9uRGVsaXZlcnlCb3VuZCk7XG5cbiAgICB0aGlzLm9uU3RhdGVDaGFuZ2VCb3VuZCA9ICgpID0+IHRoaXMucmVmcmVzaEh1YkhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLmdzbS5vbignc3RhdGVDaGFuZ2UnLCB0aGlzLm9uU3RhdGVDaGFuZ2VCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgaWYgKHRoaXMub25EZWxpdmVyeUJvdW5kKSB0aGlzLmdzbS5vZmYoJ2RlbGl2ZXJ5JywgdGhpcy5vbkRlbGl2ZXJ5Qm91bmQpO1xuICAgICAgaWYgKHRoaXMub25TdGF0ZUNoYW5nZUJvdW5kKSB0aGlzLmdzbS5vZmYoJ3N0YXRlQ2hhbmdlJywgdGhpcy5vblN0YXRlQ2hhbmdlQm91bmQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kcmF3Um91dGVzKCk7XG4gICAgdGhpcy5yZWZyZXNoSHViSGlnaGxpZ2h0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IGZpdFggPSB2dyAvIE1BUF9XSURUSDtcbiAgICBjb25zdCBmaXRZID0gdmggLyBNQVBfSEVJR0hUO1xuXG4gICAgLy8gT24gcG9ydHJhaXQgcGhvbmVzLCB6b29tIHNsaWdodGx5IGNsb3NlciBzbyBodWJzIGFyZSBjb21mb3J0YWJseSB0YXBwYWJsZSAmIHBhbm5hYmxlXG4gICAgaWYgKHZ3IDwgdmgpIHtcbiAgICAgIGNvbnN0IHpvb20gPSBNYXRoLm1heChmaXRZICogMC45MiwgZml0WCAqIDEuNDUpO1xuICAgICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgICBjYW0uY2VudGVyT24oTUFQX1dJRFRIICogMC40OCwgTUFQX0hFSUdIVCAqIDAuNTIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB6b29tID0gTWF0aC5tYXgoZml0WCwgZml0WSk7XG4gICAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICAgIGNhbS5jZW50ZXJPbihNQVBfV0lEVEggKiAwLjUsIE1BUF9IRUlHSFQgKiAwLjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdFdpbmRTdHJlYW1zKCk6IHZvaWQge1xuICAgIC8vIFNlZWQgd2luZCBzdHJlYW1zIHN0cmljdGx5IG92ZXIgdGhlIEluZGlhbiBPY2VhbiAmIEFyYWJpYW4gU2VhIC8gQmF5IG9mIEJlbmdhbCAvIFNvdXRoIENoaW5hIFNlYVxuICAgIGNvbnN0IG9jZWFuU2VlZHM6IFtudW1iZXIsIG51bWJlcl1bXSA9IFtcbiAgICAgIFswLjI0LCAwLjgwXSwgWzAuMzAsIDAuNzJdLCBbMC4zNiwgMC42NV0sIFswLjQxLCAwLjczXSxcbiAgICAgIFswLjI4LCAwLjg4XSwgWzAuNDMsIDAuODRdLCBbMC41NCwgMC44MF0sIFswLjU4LCAwLjY5XSxcbiAgICAgIFswLjYyLCAwLjc2XSwgWzAuNTYsIDAuNjBdLCBbMC42NSwgMC42Nl0sIFswLjc3LCAwLjY0XSxcbiAgICAgIFswLjgzLCAwLjU3XSwgWzAuNzksIDAuNzNdLCBbMC4yMywgMC42N10sIFswLjMzLCAwLjU3XSxcbiAgICBdO1xuICAgIHRoaXMud2luZFN0cmVhbXMgPSBvY2VhblNlZWRzLm1hcCgoW254LCBueV0sIGlkeCkgPT4gKHtcbiAgICAgIHg6IG54ICogTUFQX1dJRFRILFxuICAgICAgeTogbnkgKiBNQVBfSEVJR0hULFxuICAgICAgcGhhc2U6IChpZHggKiAwLjM3KSAlIDEsXG4gICAgICBzcGVlZDogMC4yMiArIChpZHggJSAzKSAqIDAuMDUsXG4gICAgICBsZW46IDc2ICsgKGlkeCAlIDMpICogMTgsXG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWJWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgaHViIG9mIEhVQl9MSVNUKSB7XG4gICAgICBjb25zdCB4ID0gaHViLm54ICogTUFQX1dJRFRIO1xuICAgICAgY29uc3QgeSA9IGh1Yi5ueSAqIE1BUF9IRUlHSFQ7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSkuc2V0RGVwdGgoMTApO1xuXG4gICAgICAvLyBQdWxzaW5nIHNlbGVjdGlvbiAvIHR1dG9yaWFsIHJpbmdcbiAgICAgIGNvbnN0IHJpbmdDb2xvciA9IGh1Yi5odWJUeXBlID09PSAnb2FzaXMnID8gMHhmNWM4NTEgOiAweDQxYzJjODtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgNCwgNDYsIHJpbmdDb2xvciwgMC4xOCk7XG4gICAgICByaW5nLnNldFN0cm9rZVN0eWxlKDMuNSwgcmluZ0NvbG9yLCAwLjkpO1xuICAgICAgY29udGFpbmVyLmFkZChyaW5nKTtcblxuICAgICAgLy8gSHViIHNwcml0ZVxuICAgICAgY29uc3QgdGV4S2V5ID0gaHViLmh1YlR5cGUgPT09ICdvYXNpcycgPyAnaHViX29hc2lzJyA6ICdodWJfcG9ydCc7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0ZXhLZXkpO1xuICAgICAgc3ByaXRlLnNldERpc3BsYXlTaXplKDg2LCA4Nik7XG4gICAgICBjb250YWluZXIuYWRkKHNwcml0ZSk7XG5cbiAgICAgIC8vIENyaXNwIHBhcmNobWVudCBuYW1lcGxhdGVcbiAgICAgIGNvbnN0IHBsYXRlVyA9IE1hdGgubWF4KDk0LCBodWIubmFtZS5sZW5ndGggKiAxMC41ICsgMjIpO1xuICAgICAgY29uc3QgcGxhdGUgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgNDYsIHBsYXRlVywgMjYsIDB4MTYyYjNhLCAwLjkyKTtcbiAgICAgIHBsYXRlLnNldFN0cm9rZVN0eWxlKDIsIGh1Yi5odWJUeXBlID09PSAnb2FzaXMnID8gMHhkOWExM2IgOiAweDQxYzJjOCwgMSk7XG4gICAgICBjb250YWluZXIuYWRkKHBsYXRlKTtcblxuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCA0NiwgaHViLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQXRsYXNEaXNwbGF5LCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZGY1ZTQnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb250YWluZXIuYWRkKGxhYmVsKTtcblxuICAgICAgLy8gT3JpZ2luIGlkZWEgYmFkZ2UgKHRvcC1yaWdodCBjb3JuZXIpXG4gICAgICBjb25zdCBpZGVhVGV4dCA9IGh1Yi5vcmlnaW5JZGVhID8gSURFQVNbaHViLm9yaWdpbklkZWFdLmljb24gOiAnJztcbiAgICAgIGNvbnN0IGlkZWFCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDMyLCAtMzIsIGlkZWFUZXh0LCB7XG4gICAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTYyYjNhJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKEJvb2xlYW4oaWRlYVRleHQpKTtcbiAgICAgIGNvbnRhaW5lci5hZGQoaWRlYUJhZGdlKTtcblxuICAgICAgLy8gSW50ZXJhY3RpdmUgaGl0IHpvbmVcbiAgICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkLmNpcmNsZSgwLCA2LCA1MiwgMHhmZmZmZmYsIDAuMDAxKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBoaXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucG9pbnRlck1vdmVkKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLmdzbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmdzbS5zZWxlY3RIdWIoaHViLmlkKTtcbiAgICAgIH0pO1xuICAgICAgaGl0Lm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgc3ByaXRlLnNldFNjYWxlKHNwcml0ZS5zY2FsZVggKiAxLjA3KTtcbiAgICAgIH0pO1xuICAgICAgaGl0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBzcHJpdGUuc2V0RGlzcGxheVNpemUoODYsIDg2KTtcbiAgICAgIH0pO1xuICAgICAgY29udGFpbmVyLmFkZChoaXQpO1xuXG4gICAgICB0aGlzLmh1YlZpc3VhbHMuc2V0KGh1Yi5pZCwgeyBpZDogaHViLmlkLCBjb250YWluZXIsIHNwcml0ZSwgcmluZywgaWRlYUJhZGdlIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbXBhc3NOZWVkbGUoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY29tcGFzc05lZWRsZTtcbiAgICBnLmNsZWFyKCk7XG4gICAgLy8gR2xvd2luZyBnb2xkZW4gcG9pbnRlciBhcnJvdyBpbmRpY2F0aW5nIG1vbnNvb24gd2luZCBmbG93XG4gICAgZy5saW5lU3R5bGUoNCwgMHgxMDI1MzYsIDAuODUpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZkMjU3LCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKDY0LCAwKTtcbiAgICBnLmxpbmVUbygtMTQsIC0xMyk7XG4gICAgZy5saW5lVG8oLTQsIDApO1xuICAgIGcubGluZVRvKC0xNCwgMTMpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Um91dGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnJvdXRlR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IG1vbnNvb246IE1vbnNvb25QaGFzZSA9IHRoaXMuZ3NtLm1vbnNvb247XG5cbiAgICBmb3IgKGNvbnN0IHJvdXRlIG9mIFJPVVRFUykge1xuICAgICAgY29uc3QgcHRzID0gcm91dGUud2F5cG9pbnRzLm1hcCgoW254LCBueV0pID0+IG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKG54ICogTUFQX1dJRFRILCBueSAqIE1BUF9IRUlHSFQpKTtcbiAgICAgIGNvbnN0IGN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuU3BsaW5lKHB0cyk7XG4gICAgICBjb25zdCBzYW1wbGVzID0gY3VydmUuZ2V0U3BhY2VkUG9pbnRzKDM2KTtcblxuICAgICAgY29uc3QgaXNPdmVybGFuZCA9IHJvdXRlLmtpbmQgPT09ICdvdmVybGFuZCc7XG4gICAgICBjb25zdCBiYXNlQ29sb3IgPSBpc092ZXJsYW5kID8gMHhmMmJlNTQgOiAweDRiZTBlNjtcbiAgICAgIGNvbnN0IHNoYWRvd0NvbG9yID0gaXNPdmVybGFuZCA/IDB4NWMzNjBhIDogMHgwYjM0NDI7XG5cbiAgICAgIC8vIFNvZnQgZGFyayBiYWNraW5nIHN0cm9rZSBmb3IgY29udHJhc3Qgb24gcGFyY2htZW50L29jZWFuXG4gICAgICBnLmxpbmVTdHlsZShpc092ZXJsYW5kID8gNyA6IDYsIHNoYWRvd0NvbG9yLCAwLjQyKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzYW1wbGVzWzBdLngsIHNhbXBsZXNbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHNhbXBsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgZy5saW5lVG8oc2FtcGxlc1tpXS54LCBzYW1wbGVzW2ldLnkpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIERhc2hlZCAvIGRvdHRlZCBsdW1pbm91cyB0cmFkZSBsYW5lXG4gICAgICBnLmxpbmVTdHlsZShpc092ZXJsYW5kID8gMy41IDogMywgYmFzZUNvbG9yLCBpc092ZXJsYW5kID8gMC45MiA6IDAuODgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVzLmxlbmd0aCAtIDE7IGkgKz0gMikge1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhzYW1wbGVzW2ldLngsIHNhbXBsZXNbaV0ueSk7XG4gICAgICAgIGcubGluZVRvKHNhbXBsZXNbaSArIDFdLngsIHNhbXBsZXNbaSArIDFdLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIGRpcmVjdGlvbmFsIGNoZXZyb24gYXQgbWlkcG9pbnQgb2YgbWFyaXRpbWUgcm91dGVzIHNob3dpbmcgZmF2b3JhYmxlIG1vbnNvb24gZmxvd1xuICAgICAgaWYgKCFpc092ZXJsYW5kICYmIHNhbXBsZXMubGVuZ3RoID4gMTgpIHtcbiAgICAgICAgY29uc3QgZm9yd2FyZCA9IHJvdXRlLmZhdm9yYWJsZU1vbnNvb25Gb3J3YXJkID09PSBtb25zb29uO1xuICAgICAgICBjb25zdCBtaWRJZHggPSBNYXRoLmZsb29yKHNhbXBsZXMubGVuZ3RoIC8gMik7XG4gICAgICAgIGNvbnN0IHBBID0gc2FtcGxlc1tmb3J3YXJkID8gbWlkSWR4IC0gMSA6IG1pZElkeCArIDFdO1xuICAgICAgICBjb25zdCBwQiA9IHNhbXBsZXNbZm9yd2FyZCA/IG1pZElkeCArIDEgOiBtaWRJZHggLSAxXTtcbiAgICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihwQi55IC0gcEEueSwgcEIueCAtIHBBLngpO1xuICAgICAgICBjb25zdCBteCA9IHNhbXBsZXNbbWlkSWR4XS54O1xuICAgICAgICBjb25zdCBteSA9IHNhbXBsZXNbbWlkSWR4XS55O1xuICAgICAgICBjb25zdCBzeiA9IDExO1xuICAgICAgICBnLmZpbGxTdHlsZSgweDdmZjZmYSwgMC45NSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKG14ICsgTWF0aC5jb3MoYW5nKSAqIHN6LCBteSArIE1hdGguc2luKGFuZykgKiBzeik7XG4gICAgICAgIGcubGluZVRvKG14ICsgTWF0aC5jb3MoYW5nICsgMi40KSAqIHN6LCBteSArIE1hdGguc2luKGFuZyArIDIuNCkgKiBzeik7XG4gICAgICAgIGcubGluZVRvKG14ICsgTWF0aC5jb3MoYW5nIC0gMi40KSAqIHN6LCBteSArIE1hdGguc2luKGFuZyAtIDIuNCkgKiBzeik7XG4gICAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdXaW5kU3RyZWFtcyhkdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMud2luZEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFNXIFN1bW1lciBNb25zb29uIGJsb3dzIE5FIChkeCA+IDAsIGR5IDwgMCk7IE5FIFdpbnRlciBNb25zb29uIGJsb3dzIFNXIChkeCA8IDAsIGR5ID4gMClcbiAgICBjb25zdCBpc1N1bW1lciA9IHRoaXMuZ3NtLm1vbnNvb24gPT09ICdTV19TVU1NRVInO1xuICAgIGNvbnN0IGRpclggPSBpc1N1bW1lciA/IDAuODIgOiAtMC44MjtcbiAgICBjb25zdCBkaXJZID0gaXNTdW1tZXIgPyAtMC41NyA6IDAuNTc7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKGRpclksIGRpclgpO1xuXG4gICAgLy8gU21vb3RobHkgcm90YXRlIGNvbXBhc3Mgd2luZCBuZWVkbGVcbiAgICBsZXQgZGlmZiA9IGFuZ2xlIC0gdGhpcy5jb21wYXNzQ3VycmVudEFuZ2xlO1xuICAgIHdoaWxlIChkaWZmID4gTWF0aC5QSSkgZGlmZiAtPSBNYXRoLlBJICogMjtcbiAgICB3aGlsZSAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IE1hdGguUEkgKiAyO1xuICAgIHRoaXMuY29tcGFzc0N1cnJlbnRBbmdsZSArPSBkaWZmICogTWF0aC5taW4oMSwgZHRTZWMgKiA0KTtcbiAgICB0aGlzLmNvbXBhc3NOZWVkbGUuc2V0Um90YXRpb24odGhpcy5jb21wYXNzQ3VycmVudEFuZ2xlKTtcblxuICAgIGNvbnN0IGFuaW1SYXRlID0gdGhpcy5nc20uc3BlZWQgPT09IDAgJiYgdGhpcy5nc20uc2NyZWVuID09PSAncGxheWluZycgPyAwLjE1IDogMS4wO1xuXG4gICAgZm9yIChjb25zdCB3cyBvZiB0aGlzLndpbmRTdHJlYW1zKSB7XG4gICAgICB3cy5waGFzZSA9ICh3cy5waGFzZSArIGR0U2VjICogd3Muc3BlZWQgKiBhbmltUmF0ZSkgJSAxO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbih3cy5waGFzZSAqIE1hdGguUEkpICogMC41ODtcbiAgICAgIGNvbnN0IHRyYXZlbCA9ICh3cy5waGFzZSAtIDAuNSkgKiA5MDtcbiAgICAgIGNvbnN0IGN4ID0gd3MueCArIGRpclggKiB0cmF2ZWw7XG4gICAgICBjb25zdCBjeSA9IHdzLnkgKyBkaXJZICogdHJhdmVsO1xuICAgICAgY29uc3QgeDAgPSBjeCAtIGRpclggKiAod3MubGVuICogMC41KTtcbiAgICAgIGNvbnN0IHkwID0gY3kgLSBkaXJZICogKHdzLmxlbiAqIDAuNSk7XG4gICAgICBjb25zdCB4MSA9IGN4ICsgZGlyWCAqICh3cy5sZW4gKiAwLjUpO1xuICAgICAgY29uc3QgeTEgPSBjeSArIGRpclkgKiAod3MubGVuICogMC41KTtcblxuICAgICAgZy5saW5lU3R5bGUoMywgaXNTdW1tZXIgPyAweDYyZjBmNSA6IDB4ZmZkNTczLCBhbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeDAsIHkwKTtcbiAgICAgIGcubGluZVRvKHgxLCB5MSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQXJyb3doZWFkIGF0IHRpcFxuICAgICAgY29uc3QgaGVhZCA9IDEwO1xuICAgICAgZy5maWxsU3R5bGUoaXNTdW1tZXIgPyAweDljZmFmZiA6IDB4ZmZlNmEzLCBhbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeDEgKyBNYXRoLmNvcyhhbmdsZSkgKiA0LCB5MSArIE1hdGguc2luKGFuZ2xlKSAqIDQpO1xuICAgICAgZy5saW5lVG8oeDEgKyBNYXRoLmNvcyhhbmdsZSArIDIuNSkgKiBoZWFkLCB5MSArIE1hdGguc2luKGFuZ2xlICsgMi41KSAqIGhlYWQpO1xuICAgICAgZy5saW5lVG8oeDEgKyBNYXRoLmNvcyhhbmdsZSAtIDIuNSkgKiBoZWFkLCB5MSArIE1hdGguc2luKGFuZ2xlIC0gMi41KSAqIGhlYWQpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWJIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5nc20uc2VsZWN0ZWRIdWJJZDtcbiAgICBjb25zdCB0dXRTdGVwID0gdGhpcy5nc20udHV0b3JpYWxTdGVwO1xuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMuaHViVmlzdWFscykge1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IGlkID09PSBzZWxlY3RlZDtcbiAgICAgIGNvbnN0IGlzVHV0b3JpYWxUYXJnZXQgPSB0dXRTdGVwID09PSAwICYmIChpZCA9PT0gJ2NoYW5nYW4nIHx8IGlkID09PSAna2lsd2EnKTtcbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIHZpcy5yaW5nLnNldFN0cm9rZVN0eWxlKDUsIDB4ZmZlMDY2LCAxKTtcbiAgICAgICAgdmlzLnJpbmcuc2V0RmlsbFN0eWxlKDB4ZmZlMDY2LCAwLjMyKTtcbiAgICAgIH0gZWxzZSBpZiAoaXNUdXRvcmlhbFRhcmdldCkge1xuICAgICAgICB2aXMucmluZy5zZXRTdHJva2VTdHlsZSg1LCAweDdlZmZiMiwgMSk7XG4gICAgICAgIHZpcy5yaW5nLnNldEZpbGxTdHlsZSgweDdlZmZiMiwgMC4yNSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBpc09hc2lzID0gSFVCU1tpZF0uaHViVHlwZSA9PT0gJ29hc2lzJztcbiAgICAgICAgdmlzLnJpbmcuc2V0U3Ryb2tlU3R5bGUoMywgaXNPYXNpcyA/IDB4ZjVjODUxIDogMHg0MWMyYzgsIDAuODIpO1xuICAgICAgICB2aXMucmluZy5zZXRGaWxsU3R5bGUoaXNPYXNpcyA/IDB4ZjVjODUxIDogMHg0MWMyYzgsIDAuMTQpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmRyYXdSb3V0ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlRXhwZWRpdGlvblBvc2l0aW9uKGV4cDogRXhwZWRpdGlvbik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGR4OiBudW1iZXIgfSB7XG4gICAgY29uc3Qgcm91dGUgPSBnZXRSb3V0ZUJ5SWQoZXhwLnJvdXRlSWQpO1xuICAgIGlmICghcm91dGUpIHJldHVybiB7IHg6IE1BUF9XSURUSCAvIDIsIHk6IE1BUF9IRUlHSFQgLyAyLCBkeDogMSB9O1xuICAgIGNvbnN0IHJhd1B0cyA9IGV4cC5yZXZlcnNlID8gWy4uLnJvdXRlLndheXBvaW50c10ucmV2ZXJzZSgpIDogcm91dGUud2F5cG9pbnRzO1xuICAgIGNvbnN0IHB0cyA9IHJhd1B0cy5tYXAoKFtueCwgbnldKSA9PiBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihueCAqIE1BUF9XSURUSCwgbnkgKiBNQVBfSEVJR0hUKSk7XG4gICAgY29uc3QgY3VydmUgPSBuZXcgUGhhc2VyLkN1cnZlcy5TcGxpbmUocHRzKTtcbiAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoZXhwLnByb2dyZXNzLCAwLCAxKTtcbiAgICBjb25zdCBwID0gY3VydmUuZ2V0UG9pbnQodCk7XG4gICAgY29uc3QgcE5leHQgPSBjdXJ2ZS5nZXRQb2ludChNYXRoLm1pbigxLCB0ICsgMC4wMikpO1xuICAgIHJldHVybiB7IHg6IHAueCwgeTogcC55LCBkeDogcE5leHQueCAtIHAueCB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jRXhwZWRpdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlSWRzID0gbmV3IFNldCh0aGlzLmdzbS5leHBlZGl0aW9ucy5tYXAoKGUpID0+IGUuaWQpKTtcblxuICAgIC8vIFJlbW92ZSBmaW5pc2hlZCBleHBlZGl0aW9uIHZpc3VhbHNcbiAgICBmb3IgKGNvbnN0IFtpZCwgdmlzXSBvZiB0aGlzLmV4cGVkaXRpb25WaXN1YWxzKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmV4cGVkaXRpb25WaXN1YWxzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIC8gdXBkYXRlIGFjdGl2ZSBleHBlZGl0aW9uc1xuICAgIGZvciAoY29uc3QgZXhwIG9mIHRoaXMuZ3NtLmV4cGVkaXRpb25zKSB7XG4gICAgICBsZXQgdmlzID0gdGhpcy5leHBlZGl0aW9uVmlzdWFscy5nZXQoZXhwLmlkKTtcbiAgICAgIGlmICghdmlzKSB7XG4gICAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGV4cC52ZWhpY2xlID09PSAnY2FyYXZhbicgPyAnY2FyYXZhbicgOiAnZGhvdycpO1xuICAgICAgICBzcHJpdGUuc2V0RGlzcGxheVNpemUoNzYsIDc2KTtcbiAgICAgICAgY29udGFpbmVyLmFkZChzcHJpdGUpO1xuXG4gICAgICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDM4LCA0OCwgNywgMHgxMDIxMmUsIDAuODUpO1xuICAgICAgICBiYXJCZy5zZXRTdHJva2VTdHlsZSgxLCAweGYyYzM1NywgMC45KTtcbiAgICAgICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgtMjIsIDM4LCAwLCA1LCBleHAudmVoaWNsZSA9PT0gJ2NhcmF2YW4nID8gMHhmZmQyNTcgOiAweDUyZWJlZiwgMSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICAgIGNvbnRhaW5lci5hZGQoW2JhckJnLCBiYXJGaWxsXSk7XG5cbiAgICAgICAgY29uc3QgYWxlcnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAtNDAsICdcdTI2QTBcdUZFMEYnLCB7IGZvbnRTaXplOiAnMjJweCcgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnRhaW5lci5hZGQoYWxlcnRUZXh0KTtcblxuICAgICAgICB2aXMgPSB7IGlkOiBleHAuaWQsIGNvbnRhaW5lciwgc3ByaXRlLCBiYXJCZywgYmFyRmlsbCwgYWxlcnRUZXh0IH07XG4gICAgICAgIHRoaXMuZXhwZWRpdGlvblZpc3VhbHMuc2V0KGV4cC5pZCwgdmlzKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcG9zID0gdGhpcy5zYW1wbGVFeHBlZGl0aW9uUG9zaXRpb24oZXhwKTtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDUgKyBleHAuaWQpICogMztcbiAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55ICsgYm9iKTtcbiAgICAgIHZpcy5zcHJpdGUuc2V0RmxpcFgocG9zLmR4IDwgLTAuMik7XG4gICAgICB2aXMuYmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDIsIE1hdGgubWluKDQ0LCBleHAucHJvZ3Jlc3MgKiA0NCkpO1xuICAgICAgdmlzLmFsZXJ0VGV4dC5zZXRWaXNpYmxlKGV4cC5oYWx0ZWRCeURpc3J1cHRpb24gfHwgZXhwLmRlbGF5VGltZXIgPiAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRGVsaXZlcnlDZWxlYnJhdGlvbihyZXM6IERlbGl2ZXJ5UmVzdWx0KTogdm9pZCB7XG4gICAgY29uc3QgaHViID0gSFVCU1tyZXMuaHViSWRdO1xuICAgIGlmICghaHViKSByZXR1cm47XG4gICAgY29uc3QgeCA9IGh1Yi5ueCAqIE1BUF9XSURUSDtcbiAgICBjb25zdCB5ID0gaHViLm55ICogTUFQX0hFSUdIVDtcblxuICAgIC8vIEdvbGQgY29pbiBmb3VudGFpbiBidXJzdCFcbiAgICBjb25zdCBlbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKHgsIHkgLSAxMCwgJ2dvbGRfY29pbicsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogOTAsIG1heDogMjIwIH0sXG4gICAgICBhbmdsZTogeyBtaW46IDIyNSwgbWF4OiAzMTUgfSxcbiAgICAgIGdyYXZpdHlZOiAzNjAsXG4gICAgICBzY2FsZTogeyBzdGFydDogMC45LCBlbmQ6IDAuMjUgfSxcbiAgICAgIGxpZmVzcGFuOiA5NTAsXG4gICAgICBxdWFudGl0eTogMTgsXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgZW1pdHRlci5zZXREZXB0aCgzMCk7XG4gICAgZW1pdHRlci5leHBsb2RlKDE4KTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTEwMCwgKCkgPT4gZW1pdHRlci5kZXN0cm95KCkpO1xuXG4gICAgLy8gRmxvYXRpbmcgK0dvbGQgJiArS25vd2xlZGdlIGNhbGxvdXRcbiAgICBjb25zdCBtc2cgPSByZXMuaWRlYVVubG9ja2VkXG4gICAgICA/IGArJHtyZXMuZ29sZEVhcm5lZH0gR29sZCAgKyR7cmVzLmtub3dsZWRnZUVhcm5lZH0gS25vd2xlZGdlXFxuJHtJREVBU1tyZXMuaWRlYVVubG9ja2VkXS5pY29ufSAke0lERUFTW3Jlcy5pZGVhVW5sb2NrZWRdLm5hbWV9IWBcbiAgICAgIDogYCske3Jlcy5nb2xkRWFybmVkfSBHb2xkICArJHtyZXMua25vd2xlZGdlRWFybmVkfSBLbm93bGVkZ2VgO1xuXG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHkgLSA0MiwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdBdGxhc0Rpc3BsYXksIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDY2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzFjMTIwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDMyKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiB5IC0gMTE1LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTY1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0U2VjID0gTWF0aC5taW4oMC4xLCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdFNlYztcblxuICAgIC8vIFN0ZXAgc2ltdWxhdGlvblxuICAgIHRoaXMuZ3NtLnN0ZXAoZHRTZWMpO1xuXG4gICAgLy8gQW5pbWF0ZSBtb25zb29uIHdpbmQgYXJyb3dzICYgY29tcGFzcyBuZWVkbGVcbiAgICB0aGlzLmRyYXdXaW5kU3RyZWFtcyhkdFNlYyk7XG5cbiAgICAvLyBTdWJ0bGUgcHVsc2Ugb24gc2VsZWN0ZWQvdHV0b3JpYWwgaHViIHJpbmdzXG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogNC4yKSAqIDAuMDg7XG4gICAgZm9yIChjb25zdCBbaWQsIHZpc10gb2YgdGhpcy5odWJWaXN1YWxzKSB7XG4gICAgICBjb25zdCBoaWdobGlnaHQgPVxuICAgICAgICBpZCA9PT0gdGhpcy5nc20uc2VsZWN0ZWRIdWJJZCB8fFxuICAgICAgICAodGhpcy5nc20udHV0b3JpYWxTdGVwID09PSAwICYmIChpZCA9PT0gJ2NoYW5nYW4nIHx8IGlkID09PSAna2lsd2EnKSk7XG4gICAgICB2aXMucmluZy5zZXRTY2FsZShoaWdobGlnaHQgPyBwdWxzZSA6IDEpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0V4cGVkaXRpb25zKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBDYXJnb0RlZixcbiAgQ2FyZ29JZCxcbiAgQ29uY2VwdElkLFxuICBDb25jZXB0UG9wdXAsXG4gIEdsb3NzYXJ5RW50cnksXG4gIEh1YkRlZixcbiAgSHViSWQsXG4gIElkZWFEZWYsXG4gIElkZWFJZCxcbiAgUm91dGVEZWYsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUFQX1dJRFRIID0gMjA0ODtcbmV4cG9ydCBjb25zdCBNQVBfSEVJR0hUID0gMTAyNDtcbmV4cG9ydCBjb25zdCBTRUFTT05fRFVSQVRJT05fU0VDID0gMTg7XG5leHBvcnQgY29uc3QgTUFYX1NFQVNPTlMgPSAxMDtcbmV4cG9ydCBjb25zdCBHT0xEX0dPQUwgPSAyNTAwO1xuZXhwb3J0IGNvbnN0IEtOT1dMRURHRV9HT0FMID0gMTAwO1xuZXhwb3J0IGNvbnN0IFNUQVJUSU5HX0dPTEQgPSAzNTA7XG5cbmV4cG9ydCBjb25zdCBWRUhJQ0xFX1NQRUNTID0ge1xuICBjYXJhdmFuOiB7XG4gICAgbmFtZTogJ0NhbWVsIENhcmF2YW4nLFxuICAgIGNhcGFjaXR5OiAyLFxuICAgIGRpc3BhdGNoQ29zdDogNDAsXG4gICAgaWNvbjogJ1x1RDgzRFx1REMyQicsXG4gICAgc2hvcnREZXNjOiAnT3ZlcmxhbmQgU2lsayBSb2FkLiBTdGVhZHkgeWVhci1yb3VuZDsgY2FycmllcyAyIHVuaXRzIG9mIGhpZ2gtdmFsdWUgbHV4dXJ5IGdvb2RzLicsXG4gIH0sXG4gIGRob3c6IHtcbiAgICBuYW1lOiAnTW9uc29vbiBEaG93JyxcbiAgICBjYXBhY2l0eTogNixcbiAgICBkaXNwYXRjaENvc3Q6IDU1LFxuICAgIGljb246ICdcdTI2RjUnLFxuICAgIHNob3J0RGVzYzogJ0luZGlhbiBPY2VhbiBzaGlwLiBDYXJyaWVzIDYgYnVsayB1bml0czsgc3VwZXIgZmFzdCBXSVRIIG1vbnNvb24gd2luZHMsIHNsb3cgQUdBSU5TVC4nLFxuICB9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IEhVQlM6IFJlY29yZDxIdWJJZCwgSHViRGVmPiA9IHtcbiAga2lsd2E6IHtcbiAgICBpZDogJ2tpbHdhJyxcbiAgICBuYW1lOiAnS2lsd2EnLFxuICAgIHJlZ2lvbjogJ0Vhc3QgQWZyaWNhIChTd2FoaWxpIENvYXN0KScsXG4gICAgaHViVHlwZTogJ3BvcnQnLFxuICAgIG54OiAwLjE1NSxcbiAgICBueTogMC44NzUsXG4gICAgZGVzY3JpcHRpb246ICdBIHRocml2aW5nIFN3YWhpbGkgY29hc3QgcG9ydCBleHBvcnRpbmcgRWFzdCBBZnJpY2FuIHRpbWJlciBhbmQgZ29sZCwgZWFnZXJseSBidXlpbmcgQ2hpbmVzZSBwb3JjZWxhaW4gYW5kIHNpbGsuJyxcbiAgICBwcm9kdWNlczogWyd0aW1iZXInLCAnc3BpY2VzJ10sXG4gICAgZGVtYW5kczogWydwb3JjZWxhaW4nLCAnc2lsaycsICdnbGFzc3dhcmUnXSxcbiAgfSxcbiAgYWRlbjoge1xuICAgIGlkOiAnYWRlbicsXG4gICAgbmFtZTogJ0FkZW4nLFxuICAgIHJlZ2lvbjogJ0FyYWJpYW4gUGVuaW5zdWxhJyxcbiAgICBodWJUeXBlOiAnY3Jvc3Nyb2FkcycsXG4gICAgbng6IDAuMjEwLFxuICAgIG55OiAwLjYwNSxcbiAgICBkZXNjcmlwdGlvbjogJ0Nyb3Nzcm9hZHMgcG9ydCBhdCB0aGUgbW91dGggb2YgdGhlIFJlZCBTZWEgbGlua2luZyBJbmRpYW4gT2NlYW4gZGhvd3Mgd2l0aCBBcmFiaWFuIG92ZXJsYW5kIGNhcmF2YW5zLicsXG4gICAgcHJvZHVjZXM6IFsnZ2xhc3N3YXJlJywgJ3NwaWNlcyddLFxuICAgIGRlbWFuZHM6IFsnc2lsaycsICd0aW1iZXInLCAncmljZScsICdwb3JjZWxhaW4nXSxcbiAgfSxcbiAgbWVydjoge1xuICAgIGlkOiAnbWVydicsXG4gICAgbmFtZTogJ01lcnYnLFxuICAgIHJlZ2lvbjogJ1BlcnNpYSAvIEtob3Jhc2FuJyxcbiAgICBodWJUeXBlOiAnb2FzaXMnLFxuICAgIG54OiAwLjMyNSxcbiAgICBueTogMC4yMTUsXG4gICAgZGVzY3JpcHRpb246ICdBIGdyYW5kIFNpbGsgUm9hZCBvYXNpcyBjaXR5IGZhbW91cyBmb3IgZGVsaWNhdGUgZ2xhc3N3YXJlLCBzY2hvbGFycywgYW5kIHNoYWRlZCBjYXJhdmFuc2VyYWkgY291cnR5YXJkcy4nLFxuICAgIHByb2R1Y2VzOiBbJ2dsYXNzd2FyZScsICdzcGljZXMnXSxcbiAgICBkZW1hbmRzOiBbJ3NpbGsnLCAncG9yY2VsYWluJ10sXG4gIH0sXG4gIHNhbWFya2FuZDoge1xuICAgIGlkOiAnc2FtYXJrYW5kJyxcbiAgICBuYW1lOiAnU2FtYXJrYW5kJyxcbiAgICByZWdpb246ICdDZW50cmFsIEFzaWEnLFxuICAgIGh1YlR5cGU6ICdvYXNpcycsXG4gICAgbng6IDAuNDA1LFxuICAgIG55OiAwLjE3NSxcbiAgICBkZXNjcmlwdGlvbjogJ0hlYXJ0IG9mIHRoZSBTaWxrIFJvYWQhIE1lcmNoYW50cyBmcm9tIENoaW5hLCBQZXJzaWEsIGFuZCBJbmRpYSBzaGFyZSBtZWFscywgc3RvcmllcywgYW5kIHBhcGVyLW1ha2luZyBjcmFmdCBoZXJlLicsXG4gICAgcHJvZHVjZXM6IFsnZ2xhc3N3YXJlJywgJ3NpbGsnXSxcbiAgICBkZW1hbmRzOiBbJ3NwaWNlcycsICdwb3JjZWxhaW4nLCAnc2lsayddLFxuICB9LFxuICBkdW5odWFuZzoge1xuICAgIGlkOiAnZHVuaHVhbmcnLFxuICAgIG5hbWU6ICdEdW5odWFuZycsXG4gICAgcmVnaW9uOiAnR29iaSBEZXNlcnQgT2FzaXMnLFxuICAgIGh1YlR5cGU6ICdvYXNpcycsXG4gICAgbng6IDAuNjI1LFxuICAgIG55OiAwLjE2NSxcbiAgICBkZXNjcmlwdGlvbjogJ0Rlc2VydCBnYXRld2F5IHdoZXJlIFNpbGsgUm9hZCBjYXJhdmFucyByZXN0LCB3YXRlciB0aGVpciBjYW1lbHMsIGFuZCBjYXJyeSBDaGluZXNlIHBhcGVyLW1ha2luZyB3ZXN0d2FyZC4nLFxuICAgIHByb2R1Y2VzOiBbJ3NpbGsnLCAnc3BpY2VzJ10sXG4gICAgZGVtYW5kczogWydnbGFzc3dhcmUnLCAnc3BpY2VzJ10sXG4gICAgb3JpZ2luSWRlYTogJ3BhcGVybWFraW5nJyxcbiAgfSxcbiAgY2hhbmdhbjoge1xuICAgIGlkOiAnY2hhbmdhbicsXG4gICAgbmFtZTogXCJDaGFuZydhblwiLFxuICAgIHJlZ2lvbjogJ05vcnRoZXJuIENoaW5hJyxcbiAgICBodWJUeXBlOiAnb2FzaXMnLFxuICAgIG54OiAwLjc2NSxcbiAgICBueTogMC4yNTUsXG4gICAgZGVzY3JpcHRpb246ICdJbXBlcmlhbCBlYXN0ZXJuIHRlcm1pbnVzIG9mIHRoZSBTaWxrIFJvYWQsIHJlbm93bmVkIGZvciBsdW1pbm91cyB3b3ZlbiBzaWxrIGFuZCBidXN0bGluZyBjb3Ntb3BvbGl0YW4gbWFya2V0cy4nLFxuICAgIHByb2R1Y2VzOiBbJ3NpbGsnLCAncG9yY2VsYWluJ10sXG4gICAgZGVtYW5kczogWydnbGFzc3dhcmUnLCAnc3BpY2VzJywgJ3RpbWJlciddLFxuICB9LFxuICBjYWxpY3V0OiB7XG4gICAgaWQ6ICdjYWxpY3V0JyxcbiAgICBuYW1lOiAnQ2FsaWN1dCcsXG4gICAgcmVnaW9uOiAnU291dGggSW5kaWEgKE1hbGFiYXIpJyxcbiAgICBodWJUeXBlOiAncG9ydCcsXG4gICAgbng6IDAuNDc1LFxuICAgIG55OiAwLjY1NSxcbiAgICBkZXNjcmlwdGlvbjogJ0luZGlhXHUyMDE5cyBidXN0bGluZyBwZXBwZXIgYW5kIHNwaWNlIHBvcnQsIHdoZXJlIG1lcmNoYW50cyBsZWFybiBIaW5kdS1BcmFiaWMgbnVtZXJhbHMgdG8gdHJhY2sgbWFzc2l2ZSBvY2VhbiBjYXJnb2VzLicsXG4gICAgcHJvZHVjZXM6IFsnc3BpY2VzJywgJ3JpY2UnXSxcbiAgICBkZW1hbmRzOiBbJ3NpbGsnLCAncG9yY2VsYWluJywgJ2dsYXNzd2FyZScsICd0aW1iZXInXSxcbiAgICBvcmlnaW5JZGVhOiAnbnVtZXJhbHMnLFxuICB9LFxuICBtYWxhY2NhOiB7XG4gICAgaWQ6ICdtYWxhY2NhJyxcbiAgICBuYW1lOiAnTWFsYWNjYScsXG4gICAgcmVnaW9uOiAnU291dGhlYXN0IEFzaWEgU3RyYWl0JyxcbiAgICBodWJUeXBlOiAncG9ydCcsXG4gICAgbng6IDAuNzE1LFxuICAgIG55OiAwLjc3NSxcbiAgICBkZXNjcmlwdGlvbjogJ1N0cmF0ZWdpYyBzdHJhaXQgZW50cmVwXHUwMEY0dCB3aGVyZSBzaGlwcyB3YWl0IGZvciB0aGUgbW9uc29vbiB3aW5kcyB0byByZXZlcnNlIHdoaWxlIHRyYWRpbmcgc3BpY2VzLCByaWNlLCBhbmQgdGltYmVyLicsXG4gICAgcHJvZHVjZXM6IFsnc3BpY2VzJywgJ3RpbWJlcicsICdyaWNlJ10sXG4gICAgZGVtYW5kczogWydwb3JjZWxhaW4nLCAnc2lsaycsICdnbGFzc3dhcmUnXSxcbiAgICBvcmlnaW5JZGVhOiAnY3VsaW5hcnknLFxuICB9LFxuICBndWFuZ3pob3U6IHtcbiAgICBpZDogJ2d1YW5nemhvdScsXG4gICAgbmFtZTogJ0d1YW5nemhvdScsXG4gICAgcmVnaW9uOiAnU291dGhlcm4gQ2hpbmEgUG9ydCcsXG4gICAgaHViVHlwZTogJ2Nyb3Nzcm9hZHMnLFxuICAgIG54OiAwLjgwNSxcbiAgICBueTogMC40ODUsXG4gICAgZGVzY3JpcHRpb246ICdHcmVhdCBtYXJpdGltZSBnYXRld2F5IG9mIENoaW5hLCBsb2FkaW5nIGRob3cgc2hpcHMgd2l0aCBibHVlLWFuZC13aGl0ZSBwb3JjZWxhaW4gYW5kIG1hZ25ldGljIGNvbXBhc3Nlcy4nLFxuICAgIHByb2R1Y2VzOiBbJ3BvcmNlbGFpbicsICdzaWxrJywgJ3JpY2UnXSxcbiAgICBkZW1hbmRzOiBbJ3RpbWJlcicsICdzcGljZXMnLCAnZ2xhc3N3YXJlJ10sXG4gICAgb3JpZ2luSWRlYTogJ2NvbXBhc3MnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEhVQl9MSVNUOiBIdWJEZWZbXSA9IE9iamVjdC52YWx1ZXMoSFVCUyk7XG5cbmV4cG9ydCBjb25zdCBST1VURVM6IFJvdXRlRGVmW10gPSBbXG4gIC8vIE92ZXJsYW5kIFNpbGsgUm9hZFxuICB7XG4gICAgaWQ6ICdtZXJ2LXNhbWFya2FuZCcsXG4gICAgZnJvbTogJ21lcnYnLFxuICAgIHRvOiAnc2FtYXJrYW5kJyxcbiAgICBraW5kOiAnb3ZlcmxhbmQnLFxuICAgIGJhc2VUaW1lOiA5LFxuICAgIHdheXBvaW50czogW1xuICAgICAgWzAuMzI1LCAwLjIxNV0sXG4gICAgICBbMC4zNjUsIDAuMTk1XSxcbiAgICAgIFswLjQwNSwgMC4xNzVdLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhbWFya2FuZC1kdW5odWFuZycsXG4gICAgZnJvbTogJ3NhbWFya2FuZCcsXG4gICAgdG86ICdkdW5odWFuZycsXG4gICAga2luZDogJ292ZXJsYW5kJyxcbiAgICBiYXNlVGltZTogMTMsXG4gICAgd2F5cG9pbnRzOiBbXG4gICAgICBbMC40MDUsIDAuMTc1XSxcbiAgICAgIFswLjQ4NSwgMC4xNTVdLFxuICAgICAgWzAuNTU1LCAwLjEzNV0sXG4gICAgICBbMC42MjUsIDAuMTY1XSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkdW5odWFuZy1jaGFuZ2FuJyxcbiAgICBmcm9tOiAnZHVuaHVhbmcnLFxuICAgIHRvOiAnY2hhbmdhbicsXG4gICAga2luZDogJ292ZXJsYW5kJyxcbiAgICBiYXNlVGltZTogMTAsXG4gICAgd2F5cG9pbnRzOiBbXG4gICAgICBbMC42MjUsIDAuMTY1XSxcbiAgICAgIFswLjcwMCwgMC4yMTVdLFxuICAgICAgWzAuNzY1LCAwLjI1NV0sXG4gICAgXSxcbiAgfSxcbiAgLy8gT3ZlcmxhbmQgYnJpZGdlIGNvcnJpZG9ycyBjb25uZWN0aW5nIFNpbGsgUm9hZCAmIEluZGlhbiBPY2VhblxuICB7XG4gICAgaWQ6ICdhZGVuLW1lcnYnLFxuICAgIGZyb206ICdhZGVuJyxcbiAgICB0bzogJ21lcnYnLFxuICAgIGtpbmQ6ICdvdmVybGFuZCcsXG4gICAgYmFzZVRpbWU6IDE0LFxuICAgIHdheXBvaW50czogW1xuICAgICAgWzAuMjEwLCAwLjYwNV0sXG4gICAgICBbMC4yMDUsIDAuNDQwXSxcbiAgICAgIFswLjI1NSwgMC4zMDVdLFxuICAgICAgWzAuMzI1LCAwLjIxNV0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hhbmdhbi1ndWFuZ3pob3UnLFxuICAgIGZyb206ICdjaGFuZ2FuJyxcbiAgICB0bzogJ2d1YW5nemhvdScsXG4gICAga2luZDogJ292ZXJsYW5kJyxcbiAgICBiYXNlVGltZTogMTAsXG4gICAgd2F5cG9pbnRzOiBbXG4gICAgICBbMC43NjUsIDAuMjU1XSxcbiAgICAgIFswLjc5NSwgMC4zNzBdLFxuICAgICAgWzAuODA1LCAwLjQ4NV0sXG4gICAgXSxcbiAgfSxcbiAgLy8gTWFyaXRpbWUgSW5kaWFuIE9jZWFuIE1vbnNvb24gTmV0d29yayAoRm9yd2FyZCA9IE5FIGRpcmVjdGlvbiA9IFNXX1NVTU1FUiB3aW5kKVxuICB7XG4gICAgaWQ6ICdraWx3YS1hZGVuJyxcbiAgICBmcm9tOiAna2lsd2EnLFxuICAgIHRvOiAnYWRlbicsXG4gICAga2luZDogJ21hcml0aW1lJyxcbiAgICBiYXNlVGltZTogMTIsXG4gICAgZmF2b3JhYmxlTW9uc29vbkZvcndhcmQ6ICdTV19TVU1NRVInLFxuICAgIHdheXBvaW50czogW1xuICAgICAgWzAuMTU1LCAwLjg3NV0sXG4gICAgICBbMC4yMjUsIDAuNzcwXSxcbiAgICAgIFswLjI3MCwgMC42NTVdLFxuICAgICAgWzAuMjEwLCAwLjYwNV0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWRlbi1jYWxpY3V0JyxcbiAgICBmcm9tOiAnYWRlbicsXG4gICAgdG86ICdjYWxpY3V0JyxcbiAgICBraW5kOiAnbWFyaXRpbWUnLFxuICAgIGJhc2VUaW1lOiAxMixcbiAgICBmYXZvcmFibGVNb25zb29uRm9yd2FyZDogJ1NXX1NVTU1FUicsXG4gICAgd2F5cG9pbnRzOiBbXG4gICAgICBbMC4yMTAsIDAuNjA1XSxcbiAgICAgIFswLjM0NSwgMC42MTVdLFxuICAgICAgWzAuNDc1LCAwLjY1NV0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FsaWN1dC1tYWxhY2NhJyxcbiAgICBmcm9tOiAnY2FsaWN1dCcsXG4gICAgdG86ICdtYWxhY2NhJyxcbiAgICBraW5kOiAnbWFyaXRpbWUnLFxuICAgIGJhc2VUaW1lOiAxMyxcbiAgICBmYXZvcmFibGVNb25zb29uRm9yd2FyZDogJ1NXX1NVTU1FUicsXG4gICAgd2F5cG9pbnRzOiBbXG4gICAgICBbMC40NzUsIDAuNjU1XSxcbiAgICAgIFswLjUyNSwgMC43NTVdLFxuICAgICAgWzAuNjE1LCAwLjcwNV0sXG4gICAgICBbMC42ODAsIDAuNzQwXSxcbiAgICAgIFswLjcxNSwgMC43NzVdLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hbGFjY2EtZ3Vhbmd6aG91JyxcbiAgICBmcm9tOiAnbWFsYWNjYScsXG4gICAgdG86ICdndWFuZ3pob3UnLFxuICAgIGtpbmQ6ICdtYXJpdGltZScsXG4gICAgYmFzZVRpbWU6IDEyLFxuICAgIGZhdm9yYWJsZU1vbnNvb25Gb3J3YXJkOiAnU1dfU1VNTUVSJyxcbiAgICB3YXlwb2ludHM6IFtcbiAgICAgIFswLjcxNSwgMC43NzVdLFxuICAgICAgWzAuNzU1LCAwLjc5MF0sXG4gICAgICBbMC43ODUsIDAuNjc1XSxcbiAgICAgIFswLjgxMCwgMC41NjVdLFxuICAgICAgWzAuODA1LCAwLjQ4NV0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDQVJHT1M6IFJlY29yZDxDYXJnb0lkLCBDYXJnb0RlZj4gPSB7XG4gIHNpbGs6IHtcbiAgICBpZDogJ3NpbGsnLFxuICAgIG5hbWU6ICdTaWxrJyxcbiAgICBjYXRlZ29yeTogJ2x1eHVyeScsXG4gICAgYmFzZVZhbHVlOiAxNzAsXG4gICAgY29zdFBlclVuaXQ6IDMwLFxuICAgIGljb246ICdcdUQ4M0VcdURERjUnLFxuICAgIGJlc3RWZWhpY2xlOiAnY2FyYXZhbicsXG4gICAgcGxhaW5EZXNjOiAnTGlnaHR3ZWlnaHQsIGhpZ2gtdmFsdWUgd292ZW4gY2xvdGggXHUyMDE0IGlkZWFsIGZvciBTaWxrIFJvYWQgY2FtZWwgY2FyYXZhbnMuJyxcbiAgfSxcbiAgZ2xhc3N3YXJlOiB7XG4gICAgaWQ6ICdnbGFzc3dhcmUnLFxuICAgIG5hbWU6ICdHbGFzc3dhcmUnLFxuICAgIGNhdGVnb3J5OiAnbHV4dXJ5JyxcbiAgICBiYXNlVmFsdWU6IDE2MCxcbiAgICBjb3N0UGVyVW5pdDogMjgsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REZGQScsXG4gICAgYmVzdFZlaGljbGU6ICdjYXJhdmFuJyxcbiAgICBwbGFpbkRlc2M6ICdEZWxpY2F0ZSBQZXJzaWFuICYgQXJhYmlhbiBjcmFmdCBwcml6ZWQgaW4gQ2VudHJhbCBBc2lhIGFuZCBDaGluYS4nLFxuICB9LFxuICBzcGljZXM6IHtcbiAgICBpZDogJ3NwaWNlcycsXG4gICAgbmFtZTogJ1NwaWNlcycsXG4gICAgY2F0ZWdvcnk6ICdsdXh1cnknLFxuICAgIGJhc2VWYWx1ZTogMTM1LFxuICAgIGNvc3RQZXJVbml0OiAyMixcbiAgICBpY29uOiAnXHVEODNDXHVERjM2XHVGRTBGJyxcbiAgICBiZXN0VmVoaWNsZTogJ2JvdGgnLFxuICAgIHBsYWluRGVzYzogJ1BlcHBlciwgY2xvdmVzLCBhbmQgY2lubmFtb24gXHUyMDE0IHZhbHVhYmxlIGJ5IGJvdGggY2FtZWwgY2FyYXZhbiBhbmQgZGhvdy4nLFxuICB9LFxuICBwb3JjZWxhaW46IHtcbiAgICBpZDogJ3BvcmNlbGFpbicsXG4gICAgbmFtZTogJ1BvcmNlbGFpbicsXG4gICAgY2F0ZWdvcnk6ICdidWxrJyxcbiAgICBiYXNlVmFsdWU6IDc4LFxuICAgIGNvc3RQZXJVbml0OiAxMixcbiAgICBpY29uOiAnXHVEODNFXHVERUQ2JyxcbiAgICBiZXN0VmVoaWNsZTogJ2Rob3cnLFxuICAgIHBsYWluRGVzYzogJ0hlYXZ5IENoaW5lc2UgY2VyYW1pYyBib3dscyAmIGphcnMgXHUyMDE0IHNoaXBzIGJlc3QgaW4gbGFyZ2UgYnVsayBsb2FkcyBvbiBkaG93cy4nLFxuICB9LFxuICB0aW1iZXI6IHtcbiAgICBpZDogJ3RpbWJlcicsXG4gICAgbmFtZTogJ1RpbWJlcicsXG4gICAgY2F0ZWdvcnk6ICdidWxrJyxcbiAgICBiYXNlVmFsdWU6IDcyLFxuICAgIGNvc3RQZXJVbml0OiAxMCxcbiAgICBpY29uOiAnXHVEODNFXHVERUI1JyxcbiAgICBiZXN0VmVoaWNsZTogJ2Rob3cnLFxuICAgIHBsYWluRGVzYzogJ0hlYXZ5IG1hbmdyb3ZlICYgdGVhayBsb2dzIHRvbyBidWxreSBmb3IgY2FtZWxzLCBwZXJmZWN0IGZvciBvY2VhbiBkaG93cy4nLFxuICB9LFxuICByaWNlOiB7XG4gICAgaWQ6ICdyaWNlJyxcbiAgICBuYW1lOiAnUmljZScsXG4gICAgY2F0ZWdvcnk6ICdidWxrJyxcbiAgICBiYXNlVmFsdWU6IDY4LFxuICAgIGNvc3RQZXJVbml0OiAxMCxcbiAgICBpY29uOiAnXHVEODNDXHVERjNFJyxcbiAgICBiZXN0VmVoaWNsZTogJ2Rob3cnLFxuICAgIHBsYWluRGVzYzogJ0V2ZXJ5ZGF5IHN0YXBsZSBncmFpbiBzaGlwcGVkIGluIGh1Z2UgcXVhbnRpdGllcyBhY3Jvc3MgdGhlIEluZGlhbiBPY2Vhbi4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IElERUFTOiBSZWNvcmQ8SWRlYUlkLCBJZGVhRGVmPiA9IHtcbiAgcGFwZXJtYWtpbmc6IHtcbiAgICBpZDogJ3BhcGVybWFraW5nJyxcbiAgICBuYW1lOiAnUGFwZXItTWFraW5nJyxcbiAgICBvcmlnaW5IdWI6ICdkdW5odWFuZycsXG4gICAgc3ByZWFkVGFyZ2V0czogWydzYW1hcmthbmQnLCAnbWVydiddLFxuICAgIGJvbnVzTGFiZWw6ICcrMTUlIENhcmF2YW4gUHJvZml0JyxcbiAgICBoaXN0b3J5Tm90ZTogJ0NoaW5lc2UgcGFwZXItbWFraW5nIHNwcmVhZCB3ZXN0IGFsb25nIFNpbGsgUm9hZCBvYXNpcyBjYXJhdmFuc2VyYWlzIHRvIFNhbWFya2FuZCBhbmQgUGVyc2lhLCB0cmFuc2Zvcm1pbmcgYm9va3MgYW5kIHJlY29yZC1rZWVwaW5nLicsXG4gICAgaWNvbjogJ1x1RDgzRFx1RENEQycsXG4gIH0sXG4gIG51bWVyYWxzOiB7XG4gICAgaWQ6ICdudW1lcmFscycsXG4gICAgbmFtZTogJ0hpbmR1LUFyYWJpYyBOdW1lcmFscycsXG4gICAgb3JpZ2luSHViOiAnY2FsaWN1dCcsXG4gICAgc3ByZWFkVGFyZ2V0czogWydhZGVuJywgJ2tpbHdhJywgJ21lcnYnXSxcbiAgICBib251c0xhYmVsOiAnKzE1JSBBbGwgVHJhZGUgUHJvZml0JyxcbiAgICBoaXN0b3J5Tm90ZTogJ0luZGlhbiBtYXRoZW1hdGljaWFucyBjcmVhdGVkIHRoZSBkZWNpbWFsIHN5c3RlbSBhbmQgemVybzsgSW5kaWFuIE9jZWFuIG1lcmNoYW50cyBjYXJyaWVkIHRoZXNlIG51bWVyYWxzIHRvIEFyYWJpYSBhbmQgYmV5b25kLicsXG4gICAgaWNvbjogJ1x1RDgzRFx1REQyMicsXG4gIH0sXG4gIGNvbXBhc3M6IHtcbiAgICBpZDogJ2NvbXBhc3MnLFxuICAgIG5hbWU6ICdNYWduZXRpYyBDb21wYXNzJyxcbiAgICBvcmlnaW5IdWI6ICdndWFuZ3pob3UnLFxuICAgIHNwcmVhZFRhcmdldHM6IFsnbWFsYWNjYScsICdjYWxpY3V0JywgJ2FkZW4nXSxcbiAgICBib251c0xhYmVsOiAnKzIwJSBEaG93IFNhaWxpbmcgU3BlZWQnLFxuICAgIGhpc3RvcnlOb3RlOiAnRGV2ZWxvcGVkIGluIENoaW5hIGFuZCBzaGFyZWQgYWNyb3NzIGJ1c3kgc291dGhlcm4gcG9ydHMsIHRoZSBtYWduZXRpYyBjb21wYXNzIGhlbHBlZCBkaG93IG5hdmlnYXRvcnMgc2FpbCBvcGVuIHdhdGVyIHNhZmVseS4nLFxuICAgIGljb246ICdcdUQ4M0VcdURERUQnLFxuICB9LFxuICBjdWxpbmFyeToge1xuICAgIGlkOiAnY3VsaW5hcnknLFxuICAgIG5hbWU6ICdTcGljZSBDdWlzaW5lICYgUHJlc2VydmluZycsXG4gICAgb3JpZ2luSHViOiAnbWFsYWNjYScsXG4gICAgc3ByZWFkVGFyZ2V0czogWydjYWxpY3V0JywgJ2d1YW5nemhvdScsICdjaGFuZ2FuJ10sXG4gICAgYm9udXNMYWJlbDogJy0yNSUgRGlzcnVwdGlvbiBEZWxheXMnLFxuICAgIGhpc3RvcnlOb3RlOiAnQ2xvdmVzLCBudXRtZWcsIGFuZCBwZXBwZXIgZGlkblx1MjAxOXQganVzdCBmbGF2b3IgZm9vZFx1MjAxNHRoZXkgcHJlc2VydmVkIHJhdGlvbnMgb24gbG9uZyB2b3lhZ2VzIGFuZCBibGVuZGVkIGN1aXNpbmVzIGFjcm9zcyBBc2lhIGFuZCBBZnJpY2EuJyxcbiAgICBpY29uOiAnXHVEODNDXHVERjcyJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBJREVBX0xJU1Q6IElkZWFEZWZbXSA9IE9iamVjdC52YWx1ZXMoSURFQVMpO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9QT1BVUFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRQb3B1cD4gPSB7XG4gIG1vbnNvb25fc2hpZnQ6IHtcbiAgICBpZDogJ21vbnNvb25fc2hpZnQnLFxuICAgIGJhZGdlOiAnSW5kaWFuIE9jZWFuIFNjaWVuY2UnLFxuICAgIHRpdGxlOiAnVGhlIE1vbnNvb24gV2luZHMgSGF2ZSBTaGlmdGVkIScsXG4gICAgYm9keTogJ0V2ZXJ5IHNpeCBtb250aHMsIHRoZSBJbmRpYW4gT2NlYW4gbW9uc29vbiB3aW5kcyByZXZlcnNlIGRpcmVjdGlvbiBsaWtlIGNsb2Nrd29yay4gRnJvbSBBcHJpbCB0byBTZXB0ZW1iZXIsIFNvdXRod2VzdCBTdW1tZXIgTW9uc29vbnMgYmxvdyBzaGlwcyBub3J0aGVhc3QgdG93YXJkIEluZGlhIGFuZCBDaGluYS4gRnJvbSBPY3RvYmVyIHRvIE1hcmNoLCBOb3J0aGVhc3QgV2ludGVyIE1vbnNvb25zIGJsb3cgdGhlbSBiYWNrIHNvdXRod2VzdCB0b3dhcmQgQXJhYmlhIGFuZCBFYXN0IEFmcmljYSEnLFxuICAgIHRpcDogJ1N0cmF0ZWd5IFRpcDogV2F0Y2ggdGhlIGFuaW1hdGVkIG9jZWFuIGFycm93cyEgU2VuZCBkaG93cyBXSVRIIHRoZSB3aW5kIGZvciAxLjdcdTAwRDcgc3BlZWQsIGFuZCB1c2Ugc3RlYWR5IFNpbGsgUm9hZCBjYXJhdmFucyB3aGlsZSB3YWl0aW5nIGZvciBvY2VhbiB3aW5kcyB0byB0dXJuLicsXG4gIH0sXG4gIGNhcmF2YW5zZXJhaV9zcHJlYWQ6IHtcbiAgICBpZDogJ2NhcmF2YW5zZXJhaV9zcHJlYWQnLFxuICAgIGJhZGdlOiAnQ3VsdHVyYWwgRGlmZnVzaW9uJyxcbiAgICB0aXRsZTogJ0lkZWFzIFRyYXZlbCBBbG9uZ3NpZGUgR29vZHMhJyxcbiAgICBib2R5OiAnTWVyY2hhbnRzIGRpZG5cdTIwMTl0IGp1c3QgdHJhZGUgc2lsayBhbmQgc3BpY2VzLiBXaGVuIHRyYXZlbGVycyByZXN0ZWQgb3Zlcm5pZ2h0IGF0IHNoYXJlZCBvYXNpcyBjYXJhdmFuc2VyYWlzIGFuZCBidXN5IHBvcnQgY2l0aWVzLCB0aGV5IHNoYXJlZCBwYXBlci1tYWtpbmcsIG51bWVyYWxzLCBjb21wYXNzZXMsIGFuZCByZWNpcGVzIFx1MjAxNCBzcHJlYWRpbmcga25vd2xlZGdlIGFjcm9zcyBjb250aW5lbnRzLicsXG4gICAgdGlwOiAnU3RyYXRlZ3kgVGlwOiBEZWxpdmVyaW5nIGZyb20gb3JpZ2luIGh1YnMgKER1bmh1YW5nLCBDYWxpY3V0LCBHdWFuZ3pob3UsIE1hbGFjY2EpIHVubG9ja3MgcGVybWFuZW50IHRyYWRlIGJvbnVzZXMgaW4geW91ciBDdWx0dXJhbCBFeGNoYW5nZSBDb2RleCEnLFxuICB9LFxuICBkaXNydXB0aW9uX2ludHJvOiB7XG4gICAgaWQ6ICdkaXNydXB0aW9uX2ludHJvJyxcbiAgICBiYWRnZTogJ1JlYWwtV29ybGQgVHJhZGUgUmlzaycsXG4gICAgdGl0bGU6ICdSb3V0ZSBEaXNydXB0aW9ucyBBaGVhZCEnLFxuICAgIGJvZHk6ICdBbmNpZW50IG1lcmNoYW50cyBmYWNlZCByZWFsIGhhemFyZHM6IGRlc2VydCBzYW5kc3Rvcm1zLCBiYW5kaXQgdG9sbHMsIHN1ZGRlbiBtb25zb29uIHNxdWFsbHMsIG9yIHdpbmRsZXNzIGRvbGRydW1zLiBDYXB0YWlucyBoYWQgdG8gbWFrZSB0b3VnaCBjaG9pY2VzIGJldHdlZW4gbG9zaW5nIGNhcmdvIHRvIG1vdmUgZmFzdCBvciB3YWl0aW5nIHNhZmVseSBhbmQgcmlza2luZyBhIG1pc3NlZCB3aW5kIHdpbmRvdy4nLFxuICAgIHRpcDogJ1N0cmF0ZWd5IFRpcDogRHJvcCBjYXJnbyBpZiBhIGRob3cgbmVlZHMgdG8gYmVhdCBhIG1vbnNvb24gc2hpZnQ7IHdhaXQgaXQgb3V0IGlmIHlvdSBoYXZlIHBsZW50eSBvZiB0aW1lIScsXG4gIH0sXG4gIGJ1bGtfdnNfbHV4dXJ5OiB7XG4gICAgaWQ6ICdidWxrX3ZzX2x1eHVyeScsXG4gICAgYmFkZ2U6ICdUcmFkZSBFY29ub21pY3MnLFxuICAgIHRpdGxlOiAnTHV4dXJ5IENhcmF2YW5zIHZzLiBCdWxrIFNoaXBzJyxcbiAgICBib2R5OiAnQ2FtZWxzIGNhbiBvbmx5IGNhcnJ5IHNtYWxsIGxvYWRzIGFjcm9zcyBkZXNlcnRzLCBzbyBTaWxrIFJvYWQgbWVyY2hhbnRzIGZvY3VzZWQgb24gbGlnaHR3ZWlnaHQgbHV4dXJ5IGdvb2RzIGxpa2Ugc2lsayBhbmQgZ2xhc3N3YXJlLiBXb29kZW4gZGhvdyBzaGlwcyBob2xkIGh1Z2UgY2FyZ28gYmF5cywgbWFraW5nIGl0IHByb2ZpdGFibGUgdG8gc2hpcCBoZWF2eSBidWxrIGdvb2RzIGxpa2UgdGltYmVyLCByaWNlLCBhbmQgc3RhY2tzIG9mIHBvcmNlbGFpbiEnLFxuICAgIHRpcDogJ1N0cmF0ZWd5IFRpcDogTWF0Y2ggTHV4dXJ5IGdvb2RzIChTaWxrLCBHbGFzc3dhcmUpIHRvIENhcmF2YW5zLCBhbmQgQnVsayBnb29kcyAoVGltYmVyLCBQb3JjZWxhaW4sIFJpY2UpIHRvIERob3dzIGZvciBtYXhpbXVtIHByb2ZpdCEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnQ2FyYXZhbnNlcmFpJyxcbiAgICBkZWZpbml0aW9uOiAnQSB3YWxsZWQgcm9hZHNpZGUgaW5uIGJ1aWx0IGFsb25nIHRoZSBTaWxrIFJvYWQgd2hlcmUgY2FtZWwgY2FyYXZhbnMgcmVzdGVkLCB0cmFkZWQgZ29vZHMsIHdhdGVyZWQgYW5pbWFscywgYW5kIGV4Y2hhbmdlZCBpZGVhcyBzYWZlbHkuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdNb25zb29uJyxcbiAgICBkZWZpbml0aW9uOiAnUHJlZGljdGFibGUgc2Vhc29uYWwgd2luZHMgYWNyb3NzIHRoZSBJbmRpYW4gT2NlYW4gdGhhdCBibG93IG5vcnRoZWFzdCBpbiBzdW1tZXIgYW5kIHJldmVyc2UgdG8gYmxvdyBzb3V0aHdlc3QgaW4gd2ludGVyLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRGhvdycsXG4gICAgZGVmaW5pdGlvbjogJ0EgdHJhZGl0aW9uYWwgd29vZGVuIEluZGlhbiBPY2VhbiBzYWlsaW5nIHNoaXAgd2l0aCBhIHRyaWFuZ3VsYXIgbGF0ZWVuIHNhaWwsIGRlc2lnbmVkIHRvIGhhcm5lc3MgbW9uc29vbiB3aW5kcyBhbmQgY2FycnkgaGVhdnkgYnVsayBjYXJnby4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0J1bGsgdnMuIEx1eHVyeSBHb29kcycsXG4gICAgZGVmaW5pdGlvbjogJ0x1eHVyeSBnb29kcyAobGlrZSBzaWxrIG9yIGZpbmUgZ2xhc3MpIGFyZSBzbWFsbCwgbGlnaHQsIGFuZCBoaWdoLXZhbHVlXHUyMDE0Z3JlYXQgZm9yIGNhbWVscy4gQnVsayBnb29kcyAobGlrZSB0aW1iZXIsIHJpY2UsIG9yIHN0YWNrcyBvZiBwb3JjZWxhaW4pIGFyZSBoZWF2eSBhbmQgY2FycmllZCBjaGVhcGx5IGluIGxhcmdlIHNoaXAgaHVsbHMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdFbnRyZXBcdTAwRjR0JyxcbiAgICBkZWZpbml0aW9uOiAnQSBjcm9zc3JvYWRzIHBvcnQgY2l0eSAobGlrZSBNYWxhY2NhIG9yIEFkZW4pIHdoZXJlIG1lcmNoYW50cyBzdG9yZSwgcmVwYWNrLCBhbmQgc3dhcCBnb29kcyB3aGlsZSB3YWl0aW5nIGZvciB0aGUgc2Vhc29uYWwgd2luZHMgdG8gc2hpZnQuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDdWx0dXJhbCBEaWZmdXNpb24nLFxuICAgIGRlZmluaXRpb246ICdUaGUgc3ByZWFkIG9mIGlkZWFzLCB0ZWNobm9sb2dpZXMgKGxpa2UgcGFwZXItbWFraW5nIGFuZCB0aGUgY29tcGFzcyksIG1hdGgsIGFuZCBmb29kcyBmcm9tIG9uZSBjdWx0dXJlIHRvIGFub3RoZXIgYWxvbmcgdHJhZGUgbmV0d29ya3MuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUyA9IFtcbiAge1xuICAgIHN0ZXA6IDAsXG4gICAgdGFnOiAnU3RlcCAxIG9mIDQnLFxuICAgIHRpdGxlOiAnU2VsZWN0IGEgVHJhZGUgSHViJyxcbiAgICBib2R5OiBcIkNsaWNrIG9yIHRhcCBDaGFuZydhbiAoU2lsayBSb2FkIG9hc2lzIGluIENoaW5hKSBvciBLaWx3YSAoSW5kaWFuIE9jZWFuIHBvcnQgaW4gRWFzdCBBZnJpY2EpIHRvIG9wZW4geW91ciBkaXNwYXRjaCBsb2cuXCIsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAxLFxuICAgIHRhZzogJ1N0ZXAgMiBvZiA0JyxcbiAgICB0aXRsZTogJ01hdGNoIENhcmdvIHRvIFRyYW5zcG9ydCcsXG4gICAgYm9keTogJ0NhcmF2YW5zIGNhcnJ5IDIgbHV4dXJ5IHVuaXRzIChTaWxrL0dsYXNzd2FyZSkgeWVhci1yb3VuZC4gRGhvd3MgY2FycnkgNiBidWxrIHVuaXRzIChUaW1iZXIvUG9yY2VsYWluL1JpY2UpIGFjcm9zcyB0aGUgc2VhIScsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAyLFxuICAgIHRhZzogJ1N0ZXAgMyBvZiA0JyxcbiAgICB0aXRsZTogJ0NoZWNrIHRoZSBNb25zb29uIFdpbmQnLFxuICAgIGJvZHk6ICdMb29rIGF0IHRoZSBnbG93aW5nIHRlYWwgYXJyb3dzIG9uIHRoZSBvY2VhbjogZGhvd3Mgc2FpbGluZyBXSVRIIHRoZSB3aW5kIHRyYXZlbCBzdXBlciBmYXN0LCB3aGlsZSBjYXJhdmFucyBzdGF5IHN0ZWFkeSBvbiBsYW5kLicsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAzLFxuICAgIHRhZzogJ1N0ZXAgNCBvZiA0JyxcbiAgICB0aXRsZTogJ0Rpc3BhdGNoICYgRWFybiBHb2xkICsgS25vd2xlZGdlIScsXG4gICAgYm9keTogJ1BpY2sgYSBkZXN0aW5hdGlvbiBhbmQgcHJlc3MgRGlzcGF0Y2ghIFdhdGNoIHlvdXIgbWVyY2hhbnQgdHJhdmVsLCBlYXJuIGdvbGQgY29pbnMsIGFuZCBzcHJlYWQgY3VsdHVyYWwga25vd2xlZGdlLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZmluZENvbm5lY3RlZFJvdXRlcyhodWJJZDogSHViSWQsIHZlaGljbGU6ICdjYXJhdmFuJyB8ICdkaG93Jyk6IHsgcm91dGU6IFJvdXRlRGVmOyB0bzogSHViSWQ7IHJldmVyc2U6IGJvb2xlYW4gfVtdIHtcbiAgY29uc3QgbmVlZGVkS2luZCA9IHZlaGljbGUgPT09ICdjYXJhdmFuJyA/ICdvdmVybGFuZCcgOiAnbWFyaXRpbWUnO1xuICBjb25zdCBvdXQ6IHsgcm91dGU6IFJvdXRlRGVmOyB0bzogSHViSWQ7IHJldmVyc2U6IGJvb2xlYW4gfVtdID0gW107XG4gIGZvciAoY29uc3QgciBvZiBST1VURVMpIHtcbiAgICBpZiAoci5raW5kICE9PSBuZWVkZWRLaW5kKSBjb250aW51ZTtcbiAgICBpZiAoci5mcm9tID09PSBodWJJZCkgb3V0LnB1c2goeyByb3V0ZTogciwgdG86IHIudG8sIHJldmVyc2U6IGZhbHNlIH0pO1xuICAgIGVsc2UgaWYgKHIudG8gPT09IGh1YklkKSBvdXQucHVzaCh7IHJvdXRlOiByLCB0bzogci5mcm9tLCByZXZlcnNlOiB0cnVlIH0pO1xuICB9XG4gIHJldHVybiBvdXQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRSb3V0ZUJ5SWQoaWQ6IHN0cmluZyk6IFJvdXRlRGVmIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIFJPVVRFUy5maW5kKChyKSA9PiByLmlkID09PSBpZCk7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NhcmF2YW5zX21vbnNvb25zX211dGVkJyxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fdHJhZGVfd2luZHMubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgd2l0aEN0eChmbjogKGN0eDogQXVkaW9Db250ZXh0LCBkZXN0OiBHYWluTm9kZSkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0KSByZXR1cm47XG4gICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGZuKGN0eCwgZGVzdCk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy53aXRoQ3R4KChjdHgsIGRlc3QpID0+IHtcbiAgICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc4MCwgbm93ICsgMC4wNTUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNjUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4wNyk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5Q2FyYXZhbkRpc3BhdGNoKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aEN0eCgoY3R4LCBkZXN0KSA9PiB7XG4gICAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAvLyBXYXJtIGNhbWVsIGJlbGwgdHJpYWRcbiAgICAgIGNvbnN0IGZyZXFzID0gWzQ0MCwgNTU0LjM3LCA2NTkuMjVdO1xuICAgICAgZnJlcXMuZm9yRWFjaCgoZiwgaSkgPT4ge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNjU7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI4KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChkZXN0KTtcbiAgICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgICBvc2Muc3RvcCh0ICsgMC4zKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheURob3dEaXNwYXRjaCgpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhDdHgoKGN0eCwgZGVzdCkgPT4ge1xuICAgICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgLy8gQmlsbG93aW5nIHNhaWwgd2hvb3NoICsgbmF1dGljYWwgYmVsbFxuICAgICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjI1KTtcbiAgICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIE1hdGguc2luKChpIC8gYnVmZmVyU2l6ZSkgKiBNYXRoLlBJKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgbm9pc2UuYnVmZmVyID0gYnVmO1xuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg0MjAsIG5vdyk7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTgwLCBub3cgKyAwLjIyKTtcbiAgICAgIGNvbnN0IG5HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICAgIG5HYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNSk7XG4gICAgICBub2lzZS5jb25uZWN0KGZpbHRlcikuY29ubmVjdChuR2FpbikuY29ubmVjdChkZXN0KTtcbiAgICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTg3LjMzLCBub3cgKyAwLjA1KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4ODAsIG5vdyArIDAuMTYpO1xuICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIG5vdyArIDAuMDUpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzIpO1xuICAgICAgb3NjLmNvbm5lY3QoZykuY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cgKyAwLjA1KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuMzQpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUNvaW5Gb3VudGFpbigpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhDdHgoKGN0eCwgZGVzdCkgPT4ge1xuICAgICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgLy8gU3BhcmtsaW5nIGNhc2NhZGluZyBnb2xkIGNvaW4gY2hpbWVzIVxuICAgICAgY29uc3Qgbm90ZXMgPSBbODgwLCAxMTA4LjczLCAxMzE4LjUxLCAxNTY3Ljk4LCAxNzYwLCAyMDkzXTtcbiAgICAgIG5vdGVzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3Qgb3ZlcnRvbmUgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA1MjtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICAgIG92ZXJ0b25lLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICBvdmVydG9uZS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiAqIDIuMDEsIHQpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zMik7XG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBvdmVydG9uZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3ZlcnRvbmUuc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjM0KTtcbiAgICAgICAgb3ZlcnRvbmUuc3RvcCh0ICsgMC4zNCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlLbm93bGVkZ2VDaGltZSgpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhDdHgoKGN0eCwgZGVzdCkgPT4ge1xuICAgICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICAgIG5vdGVzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wODtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjU1KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChkZXN0KTtcbiAgICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgICBvc2Muc3RvcCh0ICsgMC41OCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlXaW5kU2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoQ3R4KChjdHgsIGRlc3QpID0+IHtcbiAgICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC42NSk7XG4gICAgICBjb25zdCBidWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICAgIGNvbnN0IGRhdGEgPSBidWYuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLnNpbigoaSAvIGJ1ZmZlclNpemUpICogTWF0aC5QSSk7XG4gICAgICB9XG4gICAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgIGZpbHRlci5RLnZhbHVlID0gMi4yO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyODAsIG5vdyk7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTIwLCBub3cgKyAwLjMyKTtcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzNDAsIG5vdyArIDAuNjUpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjY1KTtcbiAgICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKS5jb25uZWN0KGdhaW4pLmNvbm5lY3QoZGVzdCk7XG4gICAgICBub2lzZS5zdGFydChub3cpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheURpc3J1cHRpb25BbGVydCgpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhDdHgoKGN0eCwgZGVzdCkgPT4ge1xuICAgICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMjAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDE2NSwgbm93ICsgMC4zMik7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA2NDA7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjM2KTtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcikuY29ubmVjdChnYWluKS5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjM4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlQb3B1cENoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aEN0eCgoY3R4LCBkZXN0KSA9PiB7XG4gICAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjYwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDg4MCwgbm93ICsgMC4xNCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuMjQpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBDQVJHT1MsXG4gIENPTkNFUFRfUE9QVVBTLFxuICBmaW5kQ29ubmVjdGVkUm91dGVzLFxuICBnZXRSb3V0ZUJ5SWQsXG4gIEdPTERfR09BTCxcbiAgSFVCUyxcbiAgSURFQVMsXG4gIEtOT1dMRURHRV9HT0FMLFxuICBNQVhfU0VBU09OUyxcbiAgU0VBU09OX0RVUkFUSU9OX1NFQyxcbiAgU1RBUlRJTkdfR09MRCxcbiAgVkVISUNMRV9TUEVDUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7XG4gIENhcmdvSWQsXG4gIENvbmNlcHRJZCxcbiAgRGVsaXZlcnlSZXN1bHQsXG4gIERpc3J1cHRpb25FdmVudCxcbiAgRXhwZWRpdGlvbixcbiAgR2FtZVNuYXBzaG90LFxuICBIdWJJZCxcbiAgSWRlYUlkLFxuICBNb25zb29uUGhhc2UsXG4gIFNjcmVlblN0YXRlLFxuICBWZWhpY2xlS2luZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTYXZlZFJlY29yZHMge1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgYmVzdEdvbGQ6IG51bWJlcjtcbiAgd2luczogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFNhdmVkUmVjb3JkcyA9IHtcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0R29sZDogMCxcbiAgd2luczogMCxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGlzcGF0Y2hQcmV2aWV3IHtcbiAgY29zdDogbnVtYmVyO1xuICBlc3RpbWF0ZWRHb2xkOiBudW1iZXI7XG4gIGVzdGltYXRlZFByb2ZpdDogbnVtYmVyO1xuICB0cmF2ZWxUaW1lOiBudW1iZXI7XG4gIHdpbmRTdGF0dXM6ICd3aXRoJyB8ICdhZ2FpbnN0JyB8ICdzdGVhZHknO1xuICB3aW5kTGFiZWw6IHN0cmluZztcbiAgdW5pdHM6IG51bWJlcjtcbiAgbWF0Y2hRdWFsaXR5OiAnaWRlYWwnIHwgJ2dvb2QnIHwgJ3Bvb3InO1xuICB3aWxsU3ByZWFkSWRlYTogSWRlYUlkIHwgbnVsbDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTdGF0ZU1hbmFnZXIgZXh0ZW5kcyBFdmVudEVtaXR0ZXIge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyBnb2xkID0gU1RBUlRJTkdfR09MRDtcbiAgcHVibGljIGtub3dsZWRnZSA9IDA7XG4gIHB1YmxpYyBzZWFzb24gPSAxO1xuICBwdWJsaWMgc2Vhc29uVGltZXIgPSAwO1xuICBwdWJsaWMgbW9uc29vbjogTW9uc29vblBoYXNlID0gJ1NXX1NVTU1FUic7XG4gIHB1YmxpYyBzcGVlZCA9IDE7IC8vIDAgPSBwYXVzZWQsIDEgPSBub3JtYWwsIDIgPSBmYXN0XG4gIHB1YmxpYyBleHBlZGl0aW9uczogRXhwZWRpdGlvbltdID0gW107XG4gIHB1YmxpYyB1bmxvY2tlZElkZWFzOiBTZXQ8SWRlYUlkPiA9IG5ldyBTZXQoKTtcbiAgcHVibGljIGh1YklkZWFzOiBSZWNvcmQ8SHViSWQsIFNldDxJZGVhSWQ+PjtcbiAgcHVibGljIGFjdGl2ZURpc3J1cHRpb246IERpc3J1cHRpb25FdmVudCB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgYWN0aXZlQ29uY2VwdDogQ29uY2VwdElkIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBzZWVuQ29uY2VwdHM6IFNldDxDb25jZXB0SWQ+ID0gbmV3IFNldCgpO1xuICBwdWJsaWMgc2VsZWN0ZWRIdWJJZDogSHViSWQgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHR1dG9yaWFsU3RlcCA9IDA7IC8vIDAuLjMgYWN0aXZlLCA0ID0gZG9uZVxuICBwdWJsaWMgZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgcHVibGljIHdvbiA9IGZhbHNlO1xuICBwdWJsaWMgdG90YWxEZWxpdmVyaWVzID0gMDtcbiAgcHVibGljIHJlY29yZHM6IFNhdmVkUmVjb3JkcyA9IHsgLi4uREVGQVVMVF9SRUNPUkRTIH07XG5cbiAgcHJpdmF0ZSBuZXh0RXhwSWQgPSAxO1xuICBwcml2YXRlIGRpc3BhdGNoZWRWZWhpY2xlczogU2V0PFZlaGljbGVLaW5kPiA9IG5ldyBTZXQoKTtcbiAgcHJpdmF0ZSBtb2RhbFBhdXNlQmFja3VwID0gMTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBybmdTZWVkID0gMTMzNztcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuaHViSWRlYXMgPSB0aGlzLmNyZWF0ZUluaXRpYWxIdWJJZGVhcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsSHViSWRlYXMoKTogUmVjb3JkPEh1YklkLCBTZXQ8SWRlYUlkPj4ge1xuICAgIGNvbnN0IG1hcCA9IHt9IGFzIFJlY29yZDxIdWJJZCwgU2V0PElkZWFJZD4+O1xuICAgIGZvciAoY29uc3QgaWQgb2YgT2JqZWN0LmtleXMoSFVCUykgYXMgSHViSWRbXSkge1xuICAgICAgbWFwW2lkXSA9IG5ldyBTZXQoKTtcbiAgICAgIGNvbnN0IG9yaWdpbiA9IEhVQlNbaWRdLm9yaWdpbklkZWE7XG4gICAgICBpZiAob3JpZ2luKSBtYXBbaWRdLmFkZChvcmlnaW4pO1xuICAgIH1cbiAgICByZXR1cm4gbWFwO1xuICB9XG5cbiAgYXN5bmMgaW5pdFN0b3JhZ2UoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUmVjb3Jkcz4oJ2NhcmF2YW5zX3JlY29yZHNfdjEnLCBERUZBVUxUX1JFQ09SRFMpO1xuICAgICAgaWYgKHNhdmVkICYmIHR5cGVvZiBzYXZlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5yZWNvcmRzID0ge1xuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkgPyBzYXZlZC5oaWdoU2NvcmUgOiAwLFxuICAgICAgICAgIGJlc3RHb2xkOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdEdvbGQpID8gc2F2ZWQuYmVzdEdvbGQgOiAwLFxuICAgICAgICAgIHdpbnM6IE51bWJlci5pc0Zpbml0ZShzYXZlZC53aW5zKSA/IHNhdmVkLndpbnMgOiAwLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICAgKCkgPT4gKHtcbiAgICAgICAgICBjYXJhdmFuc19yZWNvcmRzX3YxOiB0aGlzLnJlY29yZHMsXG4gICAgICAgIH0pLFxuICAgICAgICB7IGludGVydmFsTXM6IDE1MDAwIH1cbiAgICAgICk7XG4gICAgICB0aGlzLmVtaXQoJ3JlY29yZHNMb2FkZWQnLCB0aGlzLnJlY29yZHMpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBmYWxsYmFjayB3aGVuIHN0b3JhZ2UgaXMgdW5hdmFpbGFibGVcbiAgICB9XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgbmV4dFJhbmQoKTogbnVtYmVyIHtcbiAgICB0aGlzLnJuZ1NlZWQgPSAodGhpcy5ybmdTZWVkICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiB0aGlzLnJuZ1NlZWQgLyAweGZmZmZmZmZmO1xuICB9XG5cbiAgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZ29sZCA9IFNUQVJUSU5HX0dPTEQ7XG4gICAgdGhpcy5rbm93bGVkZ2UgPSAwO1xuICAgIHRoaXMuc2Vhc29uID0gMTtcbiAgICB0aGlzLnNlYXNvblRpbWVyID0gMDtcbiAgICB0aGlzLm1vbnNvb24gPSAnU1dfU1VNTUVSJztcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLmV4cGVkaXRpb25zID0gW107XG4gICAgdGhpcy51bmxvY2tlZElkZWFzID0gbmV3IFNldCgpO1xuICAgIHRoaXMuaHViSWRlYXMgPSB0aGlzLmNyZWF0ZUluaXRpYWxIdWJJZGVhcygpO1xuICAgIHRoaXMuYWN0aXZlRGlzcnVwdGlvbiA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLnNlZW5Db25jZXB0cyA9IG5ldyBTZXQoKTtcbiAgICB0aGlzLnNlbGVjdGVkSHViSWQgPSBudWxsO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZmFsc2U7XG4gICAgdGhpcy53b24gPSBmYWxzZTtcbiAgICB0aGlzLnRvdGFsRGVsaXZlcmllcyA9IDA7XG4gICAgdGhpcy5kaXNwYXRjaGVkVmVoaWNsZXMgPSBuZXcgU2V0KCk7XG4gICAgdGhpcy5uZXh0RXhwSWQgPSAxO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHRoaXMuZW1pdCgnZ2FtZVN0YXJ0ZWQnKTtcbiAgfVxuXG4gIGNvbnRpbnVlRW5kbGVzcygpOiB2b2lkIHtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gdHJ1ZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHNlbGVjdEh1YihodWJJZDogSHViSWQgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZEh1YklkID0gaHViSWQ7XG4gICAgaWYgKGh1YklkICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnaHViU2VsZWN0ZWQnLCBodWJJZCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBhZHZhbmNlVHV0b3JpYWxUbyhzdGVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCBzdGVwICYmIHRoaXMudHV0b3JpYWxTdGVwIDwgNCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBzdGVwO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuICB9XG5cbiAgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHNldFNwZWVkKG5ld1NwZWVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVEaXNydXB0aW9uIHx8IHRoaXMuYWN0aXZlQ29uY2VwdCkgcmV0dXJuO1xuICAgIHRoaXMuc3BlZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigyLCBuZXdTcGVlZCkpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3BlZWQgPiAwKSB7XG4gICAgICB0aGlzLm1vZGFsUGF1c2VCYWNrdXAgPSB0aGlzLnNwZWVkO1xuICAgICAgdGhpcy5zcGVlZCA9IDA7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH1cblxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3BlZWQgPT09IDAgJiYgIXRoaXMuYWN0aXZlRGlzcnVwdGlvbiAmJiAhdGhpcy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICB0aGlzLnNwZWVkID0gdGhpcy5tb2RhbFBhdXNlQmFja3VwIHx8IDE7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH1cblxuICBnZXRXaW5kU3BlZWRNdWx0aXBsaWVyKHJvdXRlSWQ6IHN0cmluZywgcmV2ZXJzZTogYm9vbGVhbik6IG51bWJlciB7XG4gICAgY29uc3Qgcm91dGUgPSBnZXRSb3V0ZUJ5SWQocm91dGVJZCk7XG4gICAgaWYgKCFyb3V0ZSB8fCByb3V0ZS5raW5kID09PSAnb3ZlcmxhbmQnKSByZXR1cm4gMS4wO1xuICAgIGNvbnN0IGNvbXBhc3NCb251cyA9IHRoaXMudW5sb2NrZWRJZGVhcy5oYXMoJ2NvbXBhc3MnKSA/IDEuMiA6IDEuMDtcbiAgICBjb25zdCBpc0ZvcndhcmRGYXZvcmFibGUgPSByb3V0ZS5mYXZvcmFibGVNb25zb29uRm9yd2FyZCA9PT0gdGhpcy5tb25zb29uO1xuICAgIGNvbnN0IHNhaWxpbmdXaXRoV2luZCA9IHJldmVyc2UgPyAhaXNGb3J3YXJkRmF2b3JhYmxlIDogaXNGb3J3YXJkRmF2b3JhYmxlO1xuICAgIHJldHVybiAoc2FpbGluZ1dpdGhXaW5kID8gMS43IDogMC40MikgKiBjb21wYXNzQm9udXM7XG4gIH1cblxuICBwcmV2aWV3RGlzcGF0Y2goXG4gICAgZnJvbTogSHViSWQsXG4gICAgdG86IEh1YklkLFxuICAgIHZlaGljbGU6IFZlaGljbGVLaW5kLFxuICAgIGNhcmdvSWQ6IENhcmdvSWRcbiAgKTogRGlzcGF0Y2hQcmV2aWV3IHwgbnVsbCB7XG4gICAgY29uc3QgY29ubiA9IGZpbmRDb25uZWN0ZWRSb3V0ZXMoZnJvbSwgdmVoaWNsZSkuZmluZCgoYykgPT4gYy50byA9PT0gdG8pO1xuICAgIGlmICghY29ubikgcmV0dXJuIG51bGw7XG4gICAgY29uc3Qgc3BlYyA9IFZFSElDTEVfU1BFQ1NbdmVoaWNsZV07XG4gICAgY29uc3QgY2FyZ28gPSBDQVJHT1NbY2FyZ29JZF07XG4gICAgY29uc3QgZGVzdEh1YiA9IEhVQlNbdG9dO1xuXG4gICAgY29uc3QgdW5pdHMgPSBzcGVjLmNhcGFjaXR5O1xuICAgIGNvbnN0IGNvc3QgPSBzcGVjLmRpc3BhdGNoQ29zdCArIGNhcmdvLmNvc3RQZXJVbml0ICogdW5pdHM7XG5cbiAgICAvLyBNYXRjaCBib251czogTHV4dXJ5IHNoaW5lcyBvbiBDYXJhdmFuLCBCdWxrIHNoaW5lcyBvbiBEaG93XG4gICAgbGV0IG1hdGNoTXVsdCA9IDEuMDtcbiAgICBsZXQgbWF0Y2hRdWFsaXR5OiAnaWRlYWwnIHwgJ2dvb2QnIHwgJ3Bvb3InID0gJ2dvb2QnO1xuICAgIGlmIChjYXJnby5iZXN0VmVoaWNsZSA9PT0gdmVoaWNsZSkge1xuICAgICAgbWF0Y2hNdWx0ID0gMS4yNTtcbiAgICAgIG1hdGNoUXVhbGl0eSA9ICdpZGVhbCc7XG4gICAgfSBlbHNlIGlmIChjYXJnby5iZXN0VmVoaWNsZSA9PT0gJ2JvdGgnKSB7XG4gICAgICBtYXRjaE11bHQgPSAxLjE7XG4gICAgICBtYXRjaFF1YWxpdHkgPSAnZ29vZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIG1hdGNoTXVsdCA9IDAuNzI7XG4gICAgICBtYXRjaFF1YWxpdHkgPSAncG9vcic7XG4gICAgfVxuXG4gICAgY29uc3QgZGVtYW5kTXVsdCA9IGRlc3RIdWIuZGVtYW5kcy5pbmNsdWRlcyhjYXJnb0lkKSA/IDEuMjggOiAxLjA7XG4gICAgY29uc3QgcGFwZXJCb251cyA9IHZlaGljbGUgPT09ICdjYXJhdmFuJyAmJiB0aGlzLnVubG9ja2VkSWRlYXMuaGFzKCdwYXBlcm1ha2luZycpID8gMS4xNSA6IDEuMDtcbiAgICBjb25zdCBudW1lcmFsQm9udXMgPSB0aGlzLnVubG9ja2VkSWRlYXMuaGFzKCdudW1lcmFscycpID8gMS4xNSA6IDEuMDtcblxuICAgIGNvbnN0IGVzdGltYXRlZEdvbGQgPSBNYXRoLnJvdW5kKFxuICAgICAgY2FyZ28uYmFzZVZhbHVlICogdW5pdHMgKiBtYXRjaE11bHQgKiBkZW1hbmRNdWx0ICogcGFwZXJCb251cyAqIG51bWVyYWxCb251c1xuICAgICk7XG5cbiAgICBjb25zdCB3aW5kTXVsdCA9IHRoaXMuZ2V0V2luZFNwZWVkTXVsdGlwbGllcihjb25uLnJvdXRlLmlkLCBjb25uLnJldmVyc2UpO1xuICAgIGNvbnN0IHRyYXZlbFRpbWUgPSBNYXRoLm1heCgzLjUsIE1hdGgucm91bmQoKGNvbm4ucm91dGUuYmFzZVRpbWUgLyB3aW5kTXVsdCkgKiAxMCkgLyAxMCk7XG5cbiAgICBsZXQgd2luZFN0YXR1czogJ3dpdGgnIHwgJ2FnYWluc3QnIHwgJ3N0ZWFkeScgPSAnc3RlYWR5JztcbiAgICBsZXQgd2luZExhYmVsID0gJ1N0ZWFkeSBZZWFyLVJvdW5kIChPdmVybGFuZCknO1xuICAgIGlmIChjb25uLnJvdXRlLmtpbmQgPT09ICdtYXJpdGltZScpIHtcbiAgICAgIGNvbnN0IGlzRm9yd2FyZEZhdm9yYWJsZSA9IGNvbm4ucm91dGUuZmF2b3JhYmxlTW9uc29vbkZvcndhcmQgPT09IHRoaXMubW9uc29vbjtcbiAgICAgIGNvbnN0IHdpdGhXaW5kID0gY29ubi5yZXZlcnNlID8gIWlzRm9yd2FyZEZhdm9yYWJsZSA6IGlzRm9yd2FyZEZhdm9yYWJsZTtcbiAgICAgIHdpbmRTdGF0dXMgPSB3aXRoV2luZCA/ICd3aXRoJyA6ICdhZ2FpbnN0JztcbiAgICAgIHdpbmRMYWJlbCA9IHdpdGhXaW5kID8gJ1dJVEggTW9uc29vbiBXaW5kIChGYXN0ISknIDogJ0FHQUlOU1QgV2luZCAoVmVyeSBTbG93KSc7XG4gICAgfVxuXG4gICAgY29uc3Qgd2lsbFNwcmVhZElkZWEgPSB0aGlzLnBpY2tJZGVhVG9DYXJyeShmcm9tLCB0byk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgY29zdCxcbiAgICAgIGVzdGltYXRlZEdvbGQsXG4gICAgICBlc3RpbWF0ZWRQcm9maXQ6IGVzdGltYXRlZEdvbGQgLSBjb3N0LFxuICAgICAgdHJhdmVsVGltZSxcbiAgICAgIHdpbmRTdGF0dXMsXG4gICAgICB3aW5kTGFiZWwsXG4gICAgICB1bml0cyxcbiAgICAgIG1hdGNoUXVhbGl0eSxcbiAgICAgIHdpbGxTcHJlYWRJZGVhLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHBpY2tJZGVhVG9DYXJyeShmcm9tOiBIdWJJZCwgdG86IEh1YklkKTogSWRlYUlkIHwgbnVsbCB7XG4gICAgY29uc3QgZnJvbUlkZWFzID0gdGhpcy5odWJJZGVhc1tmcm9tXTtcbiAgICBjb25zdCB0b0lkZWFzID0gdGhpcy5odWJJZGVhc1t0b107XG4gICAgZm9yIChjb25zdCBpZGVhSWQgb2YgZnJvbUlkZWFzKSB7XG4gICAgICBpZiAoIXRvSWRlYXMuaGFzKGlkZWFJZCkpIHtcbiAgICAgICAgcmV0dXJuIGlkZWFJZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBkaXNwYXRjaEV4cGVkaXRpb24oXG4gICAgZnJvbTogSHViSWQsXG4gICAgdG86IEh1YklkLFxuICAgIHZlaGljbGU6IFZlaGljbGVLaW5kLFxuICAgIGNhcmdvSWQ6IENhcmdvSWRcbiAgKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb25uID0gZmluZENvbm5lY3RlZFJvdXRlcyhmcm9tLCB2ZWhpY2xlKS5maW5kKChjKSA9PiBjLnRvID09PSB0byk7XG4gICAgaWYgKCFjb25uKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcHJldmlldyA9IHRoaXMucHJldmlld0Rpc3BhdGNoKGZyb20sIHRvLCB2ZWhpY2xlLCBjYXJnb0lkKTtcbiAgICBpZiAoIXByZXZpZXcpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5nb2xkIDwgcHJldmlldy5jb3N0KSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmdvbGQgLT0gcHJldmlldy5jb3N0O1xuXG4gICAgY29uc3QgZXhwOiBFeHBlZGl0aW9uID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dEV4cElkKyssXG4gICAgICB2ZWhpY2xlLFxuICAgICAgcm91dGVJZDogY29ubi5yb3V0ZS5pZCxcbiAgICAgIGZyb20sXG4gICAgICB0byxcbiAgICAgIHJldmVyc2U6IGNvbm4ucmV2ZXJzZSxcbiAgICAgIGNhcmdvSWQsXG4gICAgICB1bml0czogcHJldmlldy51bml0cyxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgYmFzZVRpbWU6IGNvbm4ucm91dGUuYmFzZVRpbWUsXG4gICAgICBkZWxheVRpbWVyOiAwLFxuICAgICAgaGFsdGVkQnlEaXNydXB0aW9uOiBmYWxzZSxcbiAgICAgIGRpc3J1cHRpb25DaGVja2VkOiBmYWxzZSxcbiAgICAgIGNhcnJ5aW5nSWRlYTogcHJldmlldy53aWxsU3ByZWFkSWRlYSxcbiAgICB9O1xuXG4gICAgdGhpcy5leHBlZGl0aW9ucy5wdXNoKGV4cCk7XG4gICAgdGhpcy5kaXNwYXRjaGVkVmVoaWNsZXMuYWRkKHZlaGljbGUpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgNCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSA0O1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnZXhwZWRpdGlvbkRpc3BhdGNoZWQnLCBleHApO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuXG4gICAgLy8gVHJpZ2dlciBCdWxrIHZzLiBMdXh1cnkgZXhwbGFuYXRpb24gb25jZSBwbGF5ZXIgdHJpZXMgYm90aCB0cmFuc3BvcnQgdHlwZXNcbiAgICBpZiAodGhpcy5kaXNwYXRjaGVkVmVoaWNsZXMuc2l6ZSA9PT0gMiAmJiAhdGhpcy5zZWVuQ29uY2VwdHMuaGFzKCdidWxrX3ZzX2x1eHVyeScpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdidWxrX3ZzX2x1eHVyeScpO1xuICAgIH1cblxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgdHJpZ2dlckNvbmNlcHQoY29uY2VwdElkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0IHx8IHRoaXMuYWN0aXZlRGlzcnVwdGlvbikgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChjb25jZXB0SWQpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IGNvbmNlcHRJZDtcbiAgICBpZiAodGhpcy5zcGVlZCA+IDApIHtcbiAgICAgIHRoaXMubW9kYWxQYXVzZUJhY2t1cCA9IHRoaXMuc3BlZWQ7XG4gICAgICB0aGlzLnNwZWVkID0gMDtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0VHJpZ2dlcmVkJywgQ09OQ0VQVF9QT1BVUFNbY29uY2VwdElkXSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBkaXNtaXNzQ29uY2VwdCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQ29uY2VwdCkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZURpc3J1cHRpb24pIHtcbiAgICAgIHRoaXMuc3BlZWQgPSB0aGlzLm1vZGFsUGF1c2VCYWNrdXAgfHwgMTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0RGlzbWlzc2VkJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICByZXNvbHZlRGlzcnVwdGlvbihjaG9pY2U6ICdkcm9wJyB8ICd3YWl0Jyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVEaXNydXB0aW9uKSByZXR1cm47XG4gICAgY29uc3QgZCA9IHRoaXMuYWN0aXZlRGlzcnVwdGlvbjtcbiAgICBjb25zdCBleHAgPSB0aGlzLmV4cGVkaXRpb25zLmZpbmQoKGUpID0+IGUuaWQgPT09IGQuZXhwZWRpdGlvbklkKTtcbiAgICBpZiAoZXhwKSB7XG4gICAgICBleHAuaGFsdGVkQnlEaXNydXB0aW9uID0gZmFsc2U7XG4gICAgICBpZiAoY2hvaWNlID09PSAnZHJvcCcpIHtcbiAgICAgICAgZXhwLnVuaXRzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChleHAudW5pdHMgKiAoMSAtIGQuZHJvcEZyYWN0aW9uKSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgY3VsaW5hcnlSZWR1Y3Rpb24gPSB0aGlzLnVubG9ja2VkSWRlYXMuaGFzKCdjdWxpbmFyeScpID8gMC43NSA6IDEuMDtcbiAgICAgICAgZXhwLmRlbGF5VGltZXIgPSBkLmRlbGF5U2Vjb25kcyAqIGN1bGluYXJ5UmVkdWN0aW9uO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmFjdGl2ZURpc3J1cHRpb24gPSBudWxsO1xuICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICB0aGlzLnNwZWVkID0gdGhpcy5tb2RhbFBhdXNlQmFja3VwIHx8IDE7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnZGlzcnVwdGlvblJlc29sdmVkJywgeyBjaG9pY2UsIGV4cGVkaXRpb25JZDogZC5leHBlZGl0aW9uSWQgfSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5zcGVlZCA8PSAwIHx8IHRoaXMuYWN0aXZlRGlzcnVwdGlvbiB8fCB0aGlzLmFjdGl2ZUNvbmNlcHQpIHJldHVybjtcblxuICAgIGNvbnN0IHNpbUR0ID0gZHRTZWNvbmRzICogdGhpcy5zcGVlZDtcblxuICAgIC8vIEFkdmFuY2Ugc2Vhc29uIGNsb2NrXG4gICAgdGhpcy5zZWFzb25UaW1lciArPSBzaW1EdDtcbiAgICBpZiAodGhpcy5zZWFzb25UaW1lciA+PSBTRUFTT05fRFVSQVRJT05fU0VDKSB7XG4gICAgICB0aGlzLnNlYXNvblRpbWVyIC09IFNFQVNPTl9EVVJBVElPTl9TRUM7XG4gICAgICB0aGlzLmFkdmFuY2VTZWFzb24oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBleHBlZGl0aW9uc1xuICAgIGNvbnN0IGNvbXBsZXRlZDogRXhwZWRpdGlvbltdID0gW107XG4gICAgZm9yIChjb25zdCBleHAgb2YgdGhpcy5leHBlZGl0aW9ucykge1xuICAgICAgaWYgKGV4cC5oYWx0ZWRCeURpc3J1cHRpb24pIGNvbnRpbnVlO1xuICAgICAgaWYgKGV4cC5kZWxheVRpbWVyID4gMCkge1xuICAgICAgICBleHAuZGVsYXlUaW1lciA9IE1hdGgubWF4KDAsIGV4cC5kZWxheVRpbWVyIC0gc2ltRHQpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgd2luZE11bHQgPSB0aGlzLmdldFdpbmRTcGVlZE11bHRpcGxpZXIoZXhwLnJvdXRlSWQsIGV4cC5yZXZlcnNlKTtcbiAgICAgIGNvbnN0IGVmZmVjdGl2ZUR1cmF0aW9uID0gZXhwLmJhc2VUaW1lIC8gd2luZE11bHQ7XG4gICAgICBleHAucHJvZ3Jlc3MgKz0gc2ltRHQgLyBlZmZlY3RpdmVEdXJhdGlvbjtcblxuICAgICAgLy8gQ2hhbmNlIGZvciBhIHJlYWxpc3RpYyBkaXNydXB0aW9uIG5lYXIgbWlkcG9pbnQgKGFmdGVyIGF0IGxlYXN0IDEgZGVsaXZlcnkgc28gVHVybiAxIGZlZWxzIGpveWZ1bClcbiAgICAgIGlmIChcbiAgICAgICAgIWV4cC5kaXNydXB0aW9uQ2hlY2tlZCAmJlxuICAgICAgICBleHAucHJvZ3Jlc3MgPj0gMC40NSAmJlxuICAgICAgICB0aGlzLnRvdGFsRGVsaXZlcmllcyA+PSAxICYmXG4gICAgICAgICF0aGlzLmFjdGl2ZURpc3J1cHRpb24gJiZcbiAgICAgICAgIXRoaXMuYWN0aXZlQ29uY2VwdFxuICAgICAgKSB7XG4gICAgICAgIGV4cC5kaXNydXB0aW9uQ2hlY2tlZCA9IHRydWU7XG4gICAgICAgIGNvbnN0IGNoYW5jZSA9IHRoaXMuc2VlbkNvbmNlcHRzLmhhcygnZGlzcnVwdGlvbl9pbnRybycpID8gMC4yMiA6IDAuNDg7XG4gICAgICAgIGlmICh0aGlzLm5leHRSYW5kKCkgPCBjaGFuY2UpIHtcbiAgICAgICAgICB0aGlzLnNwYXduRGlzcnVwdGlvbihleHApO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChleHAucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBjb21wbGV0ZWQucHVzaChleHApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgZXhwIG9mIGNvbXBsZXRlZCkge1xuICAgICAgdGhpcy5jb21wbGV0ZUV4cGVkaXRpb24oZXhwKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3RpY2snLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRpc3J1cHRpb24oZXhwOiBFeHBlZGl0aW9uKTogdm9pZCB7XG4gICAgZXhwLmhhbHRlZEJ5RGlzcnVwdGlvbiA9IHRydWU7XG4gICAgY29uc3QgaXNMYW5kID0gZXhwLnZlaGljbGUgPT09ICdjYXJhdmFuJztcbiAgICBjb25zdCByb2xsID0gdGhpcy5uZXh0UmFuZCgpO1xuICAgIGxldCB0aXRsZTogc3RyaW5nO1xuICAgIGxldCBkZXNjcmlwdGlvbjogc3RyaW5nO1xuICAgIGlmIChpc0xhbmQpIHtcbiAgICAgIGlmIChyb2xsIDwgMC41KSB7XG4gICAgICAgIHRpdGxlID0gJ0Rlc2VydCBTYW5kc3Rvcm0hJztcbiAgICAgICAgZGVzY3JpcHRpb24gPSBgWW91ciBjYW1lbCBjYXJhdmFuIGJldHdlZW4gJHtIVUJTW2V4cC5mcm9tXS5uYW1lfSBhbmQgJHtIVUJTW2V4cC50b10ubmFtZX0gaXMgY2F1Z2h0IGluIGEgaG93bGluZyBUYWtsYW1ha2FuIHNhbmRzdG9ybS4gTGlnaHRlbiB0aGUgbG9hZCB0byBwdXNoIHRocm91Z2ggcXVpY2tseSwgb3Igc2hlbHRlciBiZWhpbmQgdGhlIGR1bmVzIGFuZCB3YWl0IGl0IG91dD9gO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGl0bGUgPSAnTW91bnRhaW4gUGFzcyBCYW5kaXQgVG9sbCEnO1xuICAgICAgICBkZXNjcmlwdGlvbiA9IGBSYWlkZXJzIGJsb2NrIHRoZSBTaWxrIFJvYWQgcGFzcyB0b3dhcmQgJHtIVUJTW2V4cC50b10ubmFtZX0uIEhhbmQgb3ZlciAzNSUgb2YgeW91ciBjYXJnbyBhcyBhIHF1aWNrIHRvbGwgdG8ga2VlcCBtb3ZpbmcsIG9yIHRha2UgYSBsb25nZXIsIHNhZmVyIGNhcmF2YW4gZGV0b3VyP2A7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChyb2xsIDwgMC41KSB7XG4gICAgICAgIHRpdGxlID0gJ1N1ZGRlbiBNb25zb29uIFNxdWFsbCEnO1xuICAgICAgICBkZXNjcmlwdGlvbiA9IGBEYXJrIHN0b3JtIGNsb3VkcyByb2xsIG92ZXIgdGhlIEluZGlhbiBPY2VhbiBuZWFyICR7SFVCU1tleHAudG9dLm5hbWV9ISBKZXR0aXNvbiBzb21lIGhlYXZ5IGRlY2sgY2FyZ28gdG8gb3V0cnVuIHRoZSBzcXVhbGwsIG9yIGRyb3AgYW5jaG9yIGluIGEgc2hlbHRlcmVkIGNvdmUgdW50aWwgdGhlIHN0b3JtIGNsZWFycz9gO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGl0bGUgPSAnQ2FsbSBPY2VhbiBEb2xkcnVtcyEnO1xuICAgICAgICBkZXNjcmlwdGlvbiA9IGBUaGUgd2luZCBkaWVzIGNvbXBsZXRlbHkgYWxvbmcgdGhlIHNlYSBsYW5lIHRvICR7SFVCU1tleHAudG9dLm5hbWV9LiBMaWdodGVuIHRoZSBkaG93IHRvIHJvdyB0aHJvdWdoIHRoZSBnbGFzc3kgd2F0ZXJzLCBvciB3YWl0IHBhdGllbnRseSBmb3IgdGhlIG1vbnNvb24gYnJlZXplIHRvIHJldHVybj9gO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYWN0aXZlRGlzcnVwdGlvbiA9IHtcbiAgICAgIGV4cGVkaXRpb25JZDogZXhwLmlkLFxuICAgICAgdGl0bGUsXG4gICAgICBkZXNjcmlwdGlvbixcbiAgICAgIHZlaGljbGU6IGV4cC52ZWhpY2xlLFxuICAgICAgZGVsYXlTZWNvbmRzOiA1LjUsXG4gICAgICBkcm9wRnJhY3Rpb246IDAuMzUsXG4gICAgfTtcblxuICAgIGlmICh0aGlzLnNwZWVkID4gMCkge1xuICAgICAgdGhpcy5tb2RhbFBhdXNlQmFja3VwID0gdGhpcy5zcGVlZDtcbiAgICAgIHRoaXMuc3BlZWQgPSAwO1xuICAgIH1cblxuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZCgnZGlzcnVwdGlvbl9pbnRybycpO1xuICAgIHRoaXMuZW1pdCgnZGlzcnVwdGlvblRyaWdnZXJlZCcsIHRoaXMuYWN0aXZlRGlzcnVwdGlvbik7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlRXhwZWRpdGlvbihleHA6IEV4cGVkaXRpb24pOiB2b2lkIHtcbiAgICB0aGlzLmV4cGVkaXRpb25zID0gdGhpcy5leHBlZGl0aW9ucy5maWx0ZXIoKGUpID0+IGUuaWQgIT09IGV4cC5pZCk7XG4gICAgdGhpcy50b3RhbERlbGl2ZXJpZXMgKz0gMTtcblxuICAgIGNvbnN0IGNhcmdvID0gQ0FSR09TW2V4cC5jYXJnb0lkXTtcbiAgICBjb25zdCBkZXN0SHViID0gSFVCU1tleHAudG9dO1xuXG4gICAgbGV0IG1hdGNoTXVsdCA9IDEuMDtcbiAgICBpZiAoY2FyZ28uYmVzdFZlaGljbGUgPT09IGV4cC52ZWhpY2xlKSBtYXRjaE11bHQgPSAxLjI1O1xuICAgIGVsc2UgaWYgKGNhcmdvLmJlc3RWZWhpY2xlID09PSAnYm90aCcpIG1hdGNoTXVsdCA9IDEuMTtcbiAgICBlbHNlIG1hdGNoTXVsdCA9IDAuNzI7XG5cbiAgICBjb25zdCBkZW1hbmRNdWx0ID0gZGVzdEh1Yi5kZW1hbmRzLmluY2x1ZGVzKGV4cC5jYXJnb0lkKSA/IDEuMjggOiAxLjA7XG4gICAgY29uc3QgcGFwZXJCb251cyA9IGV4cC52ZWhpY2xlID09PSAnY2FyYXZhbicgJiYgdGhpcy51bmxvY2tlZElkZWFzLmhhcygncGFwZXJtYWtpbmcnKSA/IDEuMTUgOiAxLjA7XG4gICAgY29uc3QgbnVtZXJhbEJvbnVzID0gdGhpcy51bmxvY2tlZElkZWFzLmhhcygnbnVtZXJhbHMnKSA/IDEuMTUgOiAxLjA7XG5cbiAgICBjb25zdCBnb2xkRWFybmVkID0gTWF0aC5yb3VuZChcbiAgICAgIGNhcmdvLmJhc2VWYWx1ZSAqIGV4cC51bml0cyAqIG1hdGNoTXVsdCAqIGRlbWFuZE11bHQgKiBwYXBlckJvbnVzICogbnVtZXJhbEJvbnVzXG4gICAgKTtcbiAgICB0aGlzLmdvbGQgKz0gZ29sZEVhcm5lZDtcblxuICAgIC8vIEtub3dsZWRnZSAmIGN1bHR1cmFsIGV4Y2hhbmdlIGF0IGh1YnNcbiAgICBsZXQga25vd2xlZGdlRWFybmVkID0gMTA7XG4gICAgbGV0IGlkZWFVbmxvY2tlZDogSWRlYUlkIHwgbnVsbCA9IG51bGw7XG5cbiAgICBpZiAoZXhwLmNhcnJ5aW5nSWRlYSkge1xuICAgICAgdGhpcy5odWJJZGVhc1tleHAudG9dLmFkZChleHAuY2FycnlpbmdJZGVhKTtcbiAgICAgIGtub3dsZWRnZUVhcm5lZCArPSAxNTtcbiAgICAgIGlmICghdGhpcy51bmxvY2tlZElkZWFzLmhhcyhleHAuY2FycnlpbmdJZGVhKSkge1xuICAgICAgICB0aGlzLnVubG9ja2VkSWRlYXMuYWRkKGV4cC5jYXJyeWluZ0lkZWEpO1xuICAgICAgICBpZGVhVW5sb2NrZWQgPSBleHAuY2FycnlpbmdJZGVhO1xuICAgICAgICBrbm93bGVkZ2VFYXJuZWQgKz0gMTA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5rbm93bGVkZ2UgKz0ga25vd2xlZGdlRWFybmVkO1xuXG4gICAgY29uc3QgcmVzdWx0OiBEZWxpdmVyeVJlc3VsdCA9IHtcbiAgICAgIGV4cGVkaXRpb25JZDogZXhwLmlkLFxuICAgICAgaHViSWQ6IGV4cC50byxcbiAgICAgIGNhcmdvSWQ6IGV4cC5jYXJnb0lkLFxuICAgICAgdmVoaWNsZTogZXhwLnZlaGljbGUsXG4gICAgICBnb2xkRWFybmVkLFxuICAgICAga25vd2xlZGdlRWFybmVkLFxuICAgICAgaWRlYVVubG9ja2VkLFxuICAgIH07XG5cbiAgICB0aGlzLmVtaXQoJ2RlbGl2ZXJ5JywgcmVzdWx0KTtcbiAgICB0aGlzLmNoZWNrV2luT3JSZWNvcmRzKCk7XG5cbiAgICBpZiAoaWRlYVVubG9ja2VkICYmICF0aGlzLnNlZW5Db25jZXB0cy5oYXMoJ2NhcmF2YW5zZXJhaV9zcHJlYWQnKSkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnY2FyYXZhbnNlcmFpX3NwcmVhZCcpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlU2Vhc29uKCk6IHZvaWQge1xuICAgIHRoaXMuc2Vhc29uICs9IDE7XG4gICAgdGhpcy5tb25zb29uID0gdGhpcy5tb25zb29uID09PSAnU1dfU1VNTUVSJyA/ICdORV9XSU5URVInIDogJ1NXX1NVTU1FUic7XG4gICAgdGhpcy5lbWl0KCdtb25zb29uU2hpZnRlZCcsIHRoaXMubW9uc29vbik7XG5cbiAgICBpZiAoIXRoaXMuc2VlbkNvbmNlcHRzLmhhcygnbW9uc29vbl9zaGlmdCcpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdtb25zb29uX3NoaWZ0Jyk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmVuZGxlc3NNb2RlICYmIHRoaXMuc2Vhc29uID4gTUFYX1NFQVNPTlMpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMud29uID0gdGhpcy5nb2xkID49IEdPTERfR09BTCAmJiB0aGlzLmtub3dsZWRnZSA+PSBLTk9XTEVER0VfR09BTDtcbiAgICAgIHRoaXMuc2F2ZVJlY29yZHMoKTtcbiAgICAgIHRoaXMuZW1pdCgnZ2FtZU92ZXInLCB7IHdvbjogdGhpcy53b24sIHNuYXBzaG90OiB0aGlzLmdldFNuYXBzaG90KCkgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrV2luT3JSZWNvcmRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjb3JlID0gdGhpcy5jb21wdXRlU2NvcmUoKTtcbiAgICBpZiAoc2NvcmUgPiB0aGlzLnJlY29yZHMuaGlnaFNjb3JlIHx8IHRoaXMuZ29sZCA+IHRoaXMucmVjb3Jkcy5iZXN0R29sZCkge1xuICAgICAgdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsIHNjb3JlKTtcbiAgICAgIHRoaXMucmVjb3Jkcy5iZXN0R29sZCA9IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5iZXN0R29sZCwgdGhpcy5nb2xkKTtcbiAgICAgIHRoaXMuc2F2ZVJlY29yZHMoKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuZW5kbGVzc01vZGUgJiYgIXRoaXMud29uICYmIHRoaXMuZ29sZCA+PSBHT0xEX0dPQUwgJiYgdGhpcy5rbm93bGVkZ2UgPj0gS05PV0xFREdFX0dPQUwpIHtcbiAgICAgIHRoaXMud29uID0gdHJ1ZTtcbiAgICAgIHRoaXMucmVjb3Jkcy53aW5zICs9IDE7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnNwZWVkID0gMDtcbiAgICAgIHRoaXMuc2F2ZVJlY29yZHMoKTtcbiAgICAgIHRoaXMuZW1pdCgnZ2FtZU92ZXInLCB7IHdvbjogdHJ1ZSwgc25hcHNob3Q6IHRoaXMuZ2V0U25hcHNob3QoKSB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNhdmVSZWNvcmRzKCk6IHZvaWQge1xuICAgIHNhdmVTdGF0ZSgnY2FyYXZhbnNfcmVjb3Jkc192MScsIHRoaXMucmVjb3JkcykuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgY29tcHV0ZVNjb3JlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuZ29sZCArIHRoaXMua25vd2xlZGdlICogMTUgKyB0aGlzLnVubG9ja2VkSWRlYXMuc2l6ZSAqIDI1MDtcbiAgfVxuXG4gIGdldFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5jb21wdXRlU2NvcmUoKSxcbiAgICAgIGdvbGQ6IHRoaXMuZ29sZCxcbiAgICAgIGdvbGRHb2FsOiBHT0xEX0dPQUwsXG4gICAgICBrbm93bGVkZ2U6IHRoaXMua25vd2xlZGdlLFxuICAgICAga25vd2xlZGdlR29hbDogS05PV0xFREdFX0dPQUwsXG4gICAgICBzZWFzb246IE1hdGgubWluKHRoaXMuc2Vhc29uLCB0aGlzLmVuZGxlc3NNb2RlID8gdGhpcy5zZWFzb24gOiBNQVhfU0VBU09OUyksXG4gICAgICBtYXhTZWFzb25zOiBNQVhfU0VBU09OUyxcbiAgICAgIHNlYXNvblByb2dyZXNzOiBNYXRoLm1pbigxLCB0aGlzLnNlYXNvblRpbWVyIC8gU0VBU09OX0RVUkFUSU9OX1NFQyksXG4gICAgICBtb25zb29uOiB0aGlzLm1vbnNvb24sXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIGV4cGVkaXRpb25zQ291bnQ6IHRoaXMuZXhwZWRpdGlvbnMubGVuZ3RoLFxuICAgICAgdW5sb2NrZWRJZGVhczogQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkSWRlYXMpLFxuICAgICAgc2VsZWN0ZWRIdWJJZDogdGhpcy5zZWxlY3RlZEh1YklkLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIGVuZGxlc3NNb2RlOiB0aGlzLmVuZGxlc3NNb2RlLFxuICAgICAgd29uOiB0aGlzLndvbixcbiAgICAgIHRvdGFsRGVsaXZlcmllczogdGhpcy50b3RhbERlbGl2ZXJpZXMsXG4gICAgICBsaXZlczogMSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBodWI6IHRoaXMuc2VsZWN0ZWRIdWJJZCxcbiAgICAgICAgZ29sZDogdGhpcy5nb2xkLFxuICAgICAgICBrbm93bGVkZ2U6IHRoaXMua25vd2xlZGdlLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ0FSR09TLFxuICBmaW5kQ29ubmVjdGVkUm91dGVzLFxuICBHTE9TU0FSWSxcbiAgSFVCUyxcbiAgSURFQV9MSVNULFxuICBJREVBUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG4gIFZFSElDTEVfU1BFQ1MsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL3NvdW5kJztcbmltcG9ydCB7IEdhbWVTdGF0ZU1hbmFnZXIgfSBmcm9tICcuL3N0YXRlJztcbmltcG9ydCB7XG4gIENhcmdvSWQsXG4gIENvbmNlcHRQb3B1cCxcbiAgRGVsaXZlcnlSZXN1bHQsXG4gIERpc3J1cHRpb25FdmVudCxcbiAgR2FtZVNuYXBzaG90LFxuICBIdWJJZCxcbiAgTW9uc29vblBoYXNlLFxuICBWZWhpY2xlS2luZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIGdzbTogR2FtZVN0YXRlTWFuYWdlcjtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRNYW5hZ2VyO1xuXG4gIC8vIERyYXdlciBsb2NhbCBzZWxlY3Rpb24gc3RhdGVcbiAgcHJpdmF0ZSBjaG9zZW5WZWhpY2xlOiBWZWhpY2xlS2luZCA9ICdjYXJhdmFuJztcbiAgcHJpdmF0ZSBjaG9zZW5DYXJnbzogQ2FyZ29JZCA9ICdzaWxrJztcbiAgcHJpdmF0ZSBjaG9zZW5EZXN0OiBIdWJJZCB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSByZWZzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdGl0bGVIaWdoc2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtaGlnaHNjb3JlJykhO1xuICBwcml2YXRlIHRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICBwcml2YXRlIGh1ZEdvbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdvbGQnKSE7XG4gIHByaXZhdGUgaHVkS25vd2xlZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1rbm93bGVkZ2UnKSE7XG4gIHByaXZhdGUgaHVkU2Vhc29uTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlYXNvbi1sYWJlbCcpITtcbiAgcHJpdmF0ZSBodWRXaW5kTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2luZC1uYW1lJykhO1xuICBwcml2YXRlIGh1ZFdpbmRBcnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2luZC1hcnJvdycpITtcbiAgcHJpdmF0ZSBodWRTZWFzb25CYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlYXNvbi1iYXInKSE7XG4gIHByaXZhdGUgaHVkQ29kZXhDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29kZXgtY291bnQnKSE7XG4gIHByaXZhdGUgbWFwSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXAtaGludCcpITtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZDEnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkMicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvZGV4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb2RleCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtc3RlcC10YWcnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYm9keScpITtcbiAgcHJpdmF0ZSBidG5Ta2lwVHV0b3JpYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdHV0b3JpYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGh1YkRyYXdlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWItZHJhd2VyJykhO1xuICBwcml2YXRlIGRyYXdlckh1Yk5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLWh1Yi1uYW1lJykhO1xuICBwcml2YXRlIGRyYXdlckh1YlR5cGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLWh1Yi10eXBlJykhO1xuICBwcml2YXRlIGRyYXdlckh1YkRlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLWh1Yi1kZXNjJykhO1xuICBwcml2YXRlIGRyYXdlclZlaGljbGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYXdlci12ZWhpY2xlcycpITtcbiAgcHJpdmF0ZSBkcmF3ZXJDYXJnb3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLWNhcmdvcycpITtcbiAgcHJpdmF0ZSBkcmF3ZXJEZXN0aW5hdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLWRlc3RpbmF0aW9ucycpITtcbiAgcHJpdmF0ZSBkcmF3ZXJQcmV2aWV3ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYXdlci1wcmV2aWV3JykhO1xuICBwcml2YXRlIGJ0bkRpc3BhdGNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kaXNwYXRjaCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlRHJhd2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1kcmF3ZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJykhO1xuICBwcml2YXRlIGNvbmNlcHRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJhZGdlJykhO1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhO1xuICBwcml2YXRlIGNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGlwJykhO1xuICBwcml2YXRlIGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZGlzcnVwdGlvbk1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc3J1cHRpb24tbW9kYWwnKSE7XG4gIHByaXZhdGUgZGlzcnVwdGlvblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc3J1cHRpb24tdGl0bGUnKSE7XG4gIHByaXZhdGUgZGlzcnVwdGlvbkJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzcnVwdGlvbi1ib2R5JykhO1xuICBwcml2YXRlIGJ0bkRpc3J1cHRpb25Ecm9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kaXNydXB0aW9uLWRyb3AnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5EaXNydXB0aW9uV2FpdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlzcnVwdGlvbi13YWl0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb2RleE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvZGV4LW1vZGFsJykhO1xuICBwcml2YXRlIGNvZGV4TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2RleC1saXN0JykhO1xuICBwcml2YXRlIGJ0bkNvZGV4Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvZGV4LWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnYW1lb3Zlck1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW1vZGFsJykhO1xuICBwcml2YXRlIGdhbWVvdmVyQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItYmFkZ2UnKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci10aXRsZScpITtcbiAgcHJpdmF0ZSBnYW1lb3ZlclN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItc3VtbWFyeScpITtcbiAgcHJpdmF0ZSBnYW1lb3ZlclN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXN0YXRzJykhO1xuICBwcml2YXRlIGJ0bkVuZGxlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZGxlc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QbGF5QWdhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0U3RhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3Qtc3RhY2snKSE7XG5cbiAgY29uc3RydWN0b3IoZ3NtOiBHYW1lU3RhdGVNYW5hZ2VyLCBzb3VuZDogU291bmRNYW5hZ2VyKSB7XG4gICAgdGhpcy5nc20gPSBnc207XG4gICAgdGhpcy5zb3VuZCA9IHNvdW5kO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuYmluZFN0YXRlRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9IEdMT1NTQVJZLm1hcChcbiAgICAgIChnKSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPlxuICAgICAgICA8c3Ryb25nPiR7Zy50ZXJtfTwvc3Ryb25nPlxuICAgICAgICA8cD4ke2cuZGVmaW5pdGlvbn08L3A+XG4gICAgICA8L2Rpdj5gXG4gICAgKS5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ3NtLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdzbS5zZXRTcGVlZCgwKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blNwZWVkMS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdzbS5zZXRTcGVlZCgxKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blNwZWVkMi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdzbS5zZXRTcGVlZCgyKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db2RleC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnJlbmRlckNvZGV4KCk7XG4gICAgICB0aGlzLmNvZGV4TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5Db2RleENsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY29kZXhNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdpbmQtcGlsbCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNraXBUdXRvcmlhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdzbS5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VEcmF3ZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5nc20uc2VsZWN0SHViKG51bGwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EaXNwYXRjaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGh1YklkID0gdGhpcy5nc20uc2VsZWN0ZWRIdWJJZDtcbiAgICAgIGlmICghaHViSWQgfHwgIXRoaXMuY2hvc2VuRGVzdCkgcmV0dXJuO1xuICAgICAgY29uc3Qgb2sgPSB0aGlzLmdzbS5kaXNwYXRjaEV4cGVkaXRpb24oaHViSWQsIHRoaXMuY2hvc2VuRGVzdCwgdGhpcy5jaG9zZW5WZWhpY2xlLCB0aGlzLmNob3NlbkNhcmdvKTtcbiAgICAgIGlmIChvaykge1xuICAgICAgICBpZiAodGhpcy5jaG9zZW5WZWhpY2xlID09PSAnY2FyYXZhbicpIHRoaXMuc291bmQucGxheUNhcmF2YW5EaXNwYXRjaCgpO1xuICAgICAgICBlbHNlIHRoaXMuc291bmQucGxheURob3dEaXNwYXRjaCgpO1xuICAgICAgICB0aGlzLnJlbmRlckh1YkRyYXdlcigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmdzbS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EaXNydXB0aW9uRHJvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmRpc3J1cHRpb25Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZ3NtLnJlc29sdmVEaXNydXB0aW9uKCdkcm9wJyk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnTGlnaHRlbmVkIGNhcmdvIFx1MjAxNCBleHBlZGl0aW9uIGNvbnRpbnVlcyBhdCBmdWxsIHNwZWVkIScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EaXNydXB0aW9uV2FpdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmRpc3J1cHRpb25Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZ3NtLnJlc29sdmVEaXNydXB0aW9uKCd3YWl0Jyk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnU2hlbHRlcmVkIHNhZmVseSBcdTIwMTQgd2FpdGluZyBvdXQgdGhlIGRlbGF5IHdpdGggYWxsIGNhcmdvIGludGFjdC4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRW5kbGVzcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdhbWVvdmVyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmdzbS5jb250aW51ZUVuZGxlc3MoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZ3NtLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGVFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5nc20ub24oJ3JlY29yZHNMb2FkZWQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5nc20ucmVjb3Jkcy5oaWdoU2NvcmUgPiAwKSB7XG4gICAgICAgIHRoaXMudGl0bGVIaWdoc2NvcmUudGV4dENvbnRlbnQgPSBgQmVzdCBUcmFkZSBTY29yZTogJHt0aGlzLmdzbS5yZWNvcmRzLmhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfSBcdTIwMjIgR29hbDogMiw1MDAgR29sZCAmIDEwMCBLbm93bGVkZ2VgO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5nc20ub24oJ3N0YXRlQ2hhbmdlJywgKHNuYXA6IEdhbWVTbmFwc2hvdCkgPT4gdGhpcy5yZW5kZXJIdWQoc25hcCkpO1xuICAgIHRoaXMuZ3NtLm9uKCd0aWNrJywgKHNuYXA6IEdhbWVTbmFwc2hvdCkgPT4gdGhpcy5yZW5kZXJTZWFzb25CYXIoc25hcCkpO1xuXG4gICAgdGhpcy5nc20ub24oJ2h1YlNlbGVjdGVkJywgKGh1YklkOiBIdWJJZCB8IG51bGwpID0+IHtcbiAgICAgIGlmIChodWJJZCkge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmluaXREcmF3ZXJEZWZhdWx0cyhodWJJZCk7XG4gICAgICAgIHRoaXMucmVuZGVySHViRHJhd2VyKCk7XG4gICAgICAgIHRoaXMuaHViRHJhd2VyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5odWJEcmF3ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmdzbS5vbignZGVsaXZlcnknLCAocmVzOiBEZWxpdmVyeVJlc3VsdCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q29pbkZvdW50YWluKCk7XG4gICAgICBpZiAocmVzLmlkZWFVbmxvY2tlZCkge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlLbm93bGVkZ2VDaGltZSgpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgXHVEODNEXHVEQ0ExIE5ldyBJZGVhIFNwcmVhZDogJHtJREVBU1tyZXMuaWRlYVVubG9ja2VkXS5uYW1lfSFgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KGBEZWxpdmVyZWQgdG8gJHtIVUJTW3Jlcy5odWJJZF0ubmFtZX06ICske3Jlcy5nb2xkRWFybmVkfSBHb2xkIWApO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZ3NtLnNlbGVjdGVkSHViSWQpIHRoaXMucmVuZGVySHViRHJhd2VyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdzbS5vbignbW9uc29vblNoaWZ0ZWQnLCAocGhhc2U6IE1vbnNvb25QaGFzZSkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5V2luZFNoaWZ0KCk7XG4gICAgICBjb25zdCBsYWJlbCA9XG4gICAgICAgIHBoYXNlID09PSAnU1dfU1VNTUVSJ1xuICAgICAgICAgID8gJ1NXIFN1bW1lciBNb25zb29uOiBXaW5kcyBub3cgYmxvdyBOb3J0aGVhc3QgKEFmcmljYSBcdTIxOTIgQ2hpbmEpISdcbiAgICAgICAgICA6ICdORSBXaW50ZXIgTW9uc29vbjogV2luZHMgbm93IGJsb3cgU291dGh3ZXN0IChDaGluYSBcdTIxOTIgQWZyaWNhKSEnO1xuICAgICAgdGhpcy5zaG93VG9hc3QobGFiZWwpO1xuICAgICAgaWYgKHRoaXMuZ3NtLnNlbGVjdGVkSHViSWQpIHRoaXMucmVuZGVySHViRHJhd2VyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdzbS5vbignY29uY2VwdFRyaWdnZXJlZCcsIChwb3B1cDogQ29uY2VwdFBvcHVwKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlQb3B1cENoaW1lKCk7XG4gICAgICB0aGlzLmNvbmNlcHRCYWRnZS50ZXh0Q29udGVudCA9IHBvcHVwLmJhZGdlO1xuICAgICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBwb3B1cC50aXRsZTtcbiAgICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBwb3B1cC5ib2R5O1xuICAgICAgdGhpcy5jb25jZXB0VGlwLnRleHRDb250ZW50ID0gcG9wdXAudGlwO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdzbS5vbignZGlzcnVwdGlvblRyaWdnZXJlZCcsIChldjogRGlzcnVwdGlvbkV2ZW50KSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlEaXNydXB0aW9uQWxlcnQoKTtcbiAgICAgIHRoaXMuZGlzcnVwdGlvblRpdGxlLnRleHRDb250ZW50ID0gZXYudGl0bGU7XG4gICAgICB0aGlzLmRpc3J1cHRpb25Cb2R5LnRleHRDb250ZW50ID0gZXYuZGVzY3JpcHRpb247XG4gICAgICB0aGlzLmRpc3J1cHRpb25Nb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ3NtLm9uKCdnYW1lT3ZlcicsICh7IHdvbiwgc25hcHNob3QgfTogeyB3b246IGJvb2xlYW47IHNuYXBzaG90OiBHYW1lU25hcHNob3QgfSkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5S25vd2xlZGdlQ2hpbWUoKTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJCYWRnZS50ZXh0Q29udGVudCA9IHdvbiA/ICdWaWN0b3J5IFx1MjAxNCBUcmFkZSBNYXN0ZXInIDogJzEwIFNlYXNvbnMgQ29tcGxldGUnO1xuICAgICAgdGhpcy5nYW1lb3ZlclRpdGxlLnRleHRDb250ZW50ID0gd29uXG4gICAgICAgID8gJ0dyYW5kIFNpbGsgUm9hZCAmIE1vbnNvb24gTmF2aWdhdG9yISdcbiAgICAgICAgOiAnU2Vhc29uIEpvdXJuZXkgQ29tcGxldGUhJztcbiAgICAgIHRoaXMuZ2FtZW92ZXJTdW1tYXJ5LnRleHRDb250ZW50ID0gd29uXG4gICAgICAgID8gJ1lvdSBtYXN0ZXJlZCBib3RoIG92ZXJsYW5kIFNpbGsgUm9hZCBjYXJhdmFucyBhbmQgSW5kaWFuIE9jZWFuIG1vbnNvb24gZGhvd3MsIGNvbm5lY3RpbmcgY29udGluZW50cyB3aXRoIHdlYWx0aCBhbmQgc2hhcmVkIGtub3dsZWRnZSEnXG4gICAgICAgIDogJ1lvdXIgdGVuLXNlYXNvbiBleHBlZGl0aW9uIGhhcyBlbmRlZC4gUmV2aWV3IGhvdyB5b3VyIGNhcmF2YW5zIGFuZCBtb25zb29uIGRob3dzIHBlcmZvcm1lZCwgb3IgY29udGludWUgaW4gRW5kbGVzcyBNb2RlISc7XG4gICAgICB0aGlzLmdhbWVvdmVyU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWJveFwiPjxzdHJvbmc+VG90YWwgR29sZDwvc3Ryb25nPiR7c25hcHNob3QuZ29sZC50b0xvY2FsZVN0cmluZygpfSAvICR7c25hcHNob3QuZ29sZEdvYWwudG9Mb2NhbGVTdHJpbmcoKX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBpbGxhci1ib3hcIj48c3Ryb25nPkN1bHR1cmFsIEtub3dsZWRnZTwvc3Ryb25nPiR7c25hcHNob3Qua25vd2xlZGdlfSAvICR7c25hcHNob3Qua25vd2xlZGdlR29hbH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBpbGxhci1ib3hcIj48c3Ryb25nPklkZWFzIFNwcmVhZDwvc3Ryb25nPiR7c25hcHNob3QudW5sb2NrZWRJZGVhcy5sZW5ndGh9IC8gNCBDb2RleCBJZGVhczwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWJveFwiPjxzdHJvbmc+RGVsaXZlcmllczwvc3Ryb25nPiR7c25hcHNob3QudG90YWxEZWxpdmVyaWVzfSBFeHBlZGl0aW9uczwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ2FtZW92ZXJNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUljb24oKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnTXV0ZWQnIDogJ1NvdW5kJztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5tYXBIaW50LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUgfHwgQm9vbGVhbihzbmFwLnNlbGVjdGVkSHViSWQpIHx8IHNuYXAudHV0b3JpYWxTdGVwIDwgNCk7XG5cbiAgICBpZiAoaXNUaXRsZSkgcmV0dXJuO1xuXG4gICAgdGhpcy5odWRHb2xkLnRleHRDb250ZW50ID0gYCR7c25hcC5nb2xkLnRvTG9jYWxlU3RyaW5nKCl9IC8gJHtzbmFwLmdvbGRHb2FsLnRvTG9jYWxlU3RyaW5nKCl9YDtcbiAgICB0aGlzLmh1ZEtub3dsZWRnZS50ZXh0Q29udGVudCA9IGAke3NuYXAua25vd2xlZGdlfSAvICR7c25hcC5rbm93bGVkZ2VHb2FsfWA7XG4gICAgdGhpcy5odWRTZWFzb25MYWJlbC50ZXh0Q29udGVudCA9IHNuYXAuZW5kbGVzc01vZGVcbiAgICAgID8gYFNlYXNvbiAke3NuYXAuc2Vhc29ufSAoRW5kbGVzcylgXG4gICAgICA6IGBTZWFzb24gJHtzbmFwLnNlYXNvbn0gLyAke3NuYXAubWF4U2Vhc29uc31gO1xuXG4gICAgY29uc3QgaXNTdW1tZXIgPSBzbmFwLm1vbnNvb24gPT09ICdTV19TVU1NRVInO1xuICAgIHRoaXMuaHVkV2luZE5hbWUudGV4dENvbnRlbnQgPSBpc1N1bW1lciA/ICdTVyBTdW1tZXIgTW9uc29vbicgOiAnTkUgV2ludGVyIE1vbnNvb24nO1xuICAgIHRoaXMuaHVkV2luZEFycm93LnRleHRDb250ZW50ID0gaXNTdW1tZXIgPyAnXHUyMTk3JyA6ICdcdTIxOTknO1xuICAgIHRoaXMuaHVkV2luZEFycm93LnN0eWxlLmJvcmRlckNvbG9yID0gaXNTdW1tZXIgPyAnIzQxYzJjOCcgOiAnI2ZmZDI1Nyc7XG4gICAgdGhpcy5odWRXaW5kQXJyb3cuc3R5bGUuY29sb3IgPSBpc1N1bW1lciA/ICcjNDFjMmM4JyA6ICcjZmZkMjU3JztcblxuICAgIHRoaXMuaHVkQ29kZXhDb3VudC50ZXh0Q29udGVudCA9IGAke3NuYXAudW5sb2NrZWRJZGVhcy5sZW5ndGh9LzRgO1xuXG4gICAgdGhpcy5idG5QYXVzZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAwKTtcbiAgICB0aGlzLmJ0blNwZWVkMS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAxKTtcbiAgICB0aGlzLmJ0blNwZWVkMi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAyKTtcblxuICAgIHRoaXMucmVuZGVyU2Vhc29uQmFyKHNuYXApO1xuXG4gICAgLy8gVHV0b3JpYWwgYmFubmVyXG4gICAgaWYgKHNuYXAudHV0b3JpYWxTdGVwIDwgNCAmJiBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCB0ID0gVFVUT1JJQUxfU1RFUFNbc25hcC50dXRvcmlhbFN0ZXBdO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBUYWcudGV4dENvbnRlbnQgPSB0LnRhZztcbiAgICAgIHRoaXMudHV0b3JpYWxUaXRsZS50ZXh0Q29udGVudCA9IHQudGl0bGU7XG4gICAgICB0aGlzLnR1dG9yaWFsQm9keS50ZXh0Q29udGVudCA9IHQuYm9keTtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTZWFzb25CYXIoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5odWRTZWFzb25CYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHNuYXAuc2Vhc29uUHJvZ3Jlc3MgKiAxMDApfSVgO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0RHJhd2VyRGVmYXVsdHMoaHViSWQ6IEh1YklkKTogdm9pZCB7XG4gICAgY29uc3QgaGFzQ2FyYXZhbiA9IGZpbmRDb25uZWN0ZWRSb3V0ZXMoaHViSWQsICdjYXJhdmFuJykubGVuZ3RoID4gMDtcbiAgICBjb25zdCBoYXNEaG93ID0gZmluZENvbm5lY3RlZFJvdXRlcyhodWJJZCwgJ2Rob3cnKS5sZW5ndGggPiAwO1xuXG4gICAgaWYgKGhhc0NhcmF2YW4gJiYgIWhhc0Rob3cpIHRoaXMuY2hvc2VuVmVoaWNsZSA9ICdjYXJhdmFuJztcbiAgICBlbHNlIGlmIChoYXNEaG93ICYmICFoYXNDYXJhdmFuKSB0aGlzLmNob3NlblZlaGljbGUgPSAnZGhvdyc7XG4gICAgZWxzZSB0aGlzLmNob3NlblZlaGljbGUgPSAnZGhvdyc7XG5cbiAgICBjb25zdCBodWIgPSBIVUJTW2h1YklkXTtcbiAgICB0aGlzLmNob3NlbkNhcmdvID0gaHViLnByb2R1Y2VzWzBdO1xuICAgIGNvbnN0IGNvbm5zID0gZmluZENvbm5lY3RlZFJvdXRlcyhodWJJZCwgdGhpcy5jaG9zZW5WZWhpY2xlKTtcbiAgICB0aGlzLmNob3NlbkRlc3QgPSBjb25ucy5sZW5ndGggPiAwID8gY29ubnNbMF0udG8gOiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIdWJEcmF3ZXIoKTogdm9pZCB7XG4gICAgY29uc3QgaHViSWQgPSB0aGlzLmdzbS5zZWxlY3RlZEh1YklkO1xuICAgIGlmICghaHViSWQpIHJldHVybjtcbiAgICBjb25zdCBodWIgPSBIVUJTW2h1YklkXTtcblxuICAgIHRoaXMuZHJhd2VySHViTmFtZS50ZXh0Q29udGVudCA9IGAke2h1Yi5uYW1lfSBcdTIwMTQgJHtodWIucmVnaW9ufWA7XG4gICAgdGhpcy5kcmF3ZXJIdWJUeXBlLnRleHRDb250ZW50ID1cbiAgICAgIGh1Yi5odWJUeXBlID09PSAnb2FzaXMnXG4gICAgICAgID8gJ1NpbGsgUm9hZCBDYXJhdmFuc2VyYWknXG4gICAgICAgIDogaHViLmh1YlR5cGUgPT09ICdwb3J0J1xuICAgICAgICA/ICdJbmRpYW4gT2NlYW4gTWFyaXRpbWUgUG9ydCdcbiAgICAgICAgOiAnTGFuZCAmIFNlYSBDcm9zc3JvYWRzIEh1Yic7XG4gICAgdGhpcy5kcmF3ZXJIdWJUeXBlLmNsYXNzTmFtZSA9IGBodWItdHlwZS1iYWRnZSAke2h1Yi5odWJUeXBlID09PSAnb2FzaXMnID8gJ29hc2lzJyA6ICdwb3J0J31gO1xuICAgIHRoaXMuZHJhd2VySHViRGVzYy50ZXh0Q29udGVudCA9IGh1Yi5kZXNjcmlwdGlvbjtcblxuICAgIC8vIDEuIFZlaGljbGUgY2hvaWNlc1xuICAgIGNvbnN0IGhhc0NhcmF2YW4gPSBmaW5kQ29ubmVjdGVkUm91dGVzKGh1YklkLCAnY2FyYXZhbicpLmxlbmd0aCA+IDA7XG4gICAgY29uc3QgaGFzRGhvdyA9IGZpbmRDb25uZWN0ZWRSb3V0ZXMoaHViSWQsICdkaG93JykubGVuZ3RoID4gMDtcbiAgICBpZiAodGhpcy5jaG9zZW5WZWhpY2xlID09PSAnY2FyYXZhbicgJiYgIWhhc0NhcmF2YW4pIHRoaXMuY2hvc2VuVmVoaWNsZSA9ICdkaG93JztcbiAgICBpZiAodGhpcy5jaG9zZW5WZWhpY2xlID09PSAnZGhvdycgJiYgIWhhc0Rob3cpIHRoaXMuY2hvc2VuVmVoaWNsZSA9ICdjYXJhdmFuJztcblxuICAgIHRoaXMuZHJhd2VyVmVoaWNsZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgKFsnY2FyYXZhbicsICdkaG93J10gYXMgVmVoaWNsZUtpbmRbXSkuZm9yRWFjaCgodikgPT4ge1xuICAgICAgY29uc3QgYXZhaWxhYmxlID0gdiA9PT0gJ2NhcmF2YW4nID8gaGFzQ2FyYXZhbiA6IGhhc0Rob3c7XG4gICAgICBjb25zdCBzcGVjID0gVkVISUNMRV9TUEVDU1t2XTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBjaG9pY2UtYnRuJHt0aGlzLmNob3NlblZlaGljbGUgPT09IHYgPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhYXZhaWxhYmxlO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS10aXRsZVwiPjxzcGFuPiR7c3BlYy5pY29ufSAke3NwZWMubmFtZX08L3NwYW4+PHNwYW4+Q2FwICR7c3BlYy5jYXBhY2l0eX08L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2Utc3ViXCI+JHthdmFpbGFibGUgPyAodiA9PT0gJ2NhcmF2YW4nID8gJ092ZXJsYW5kIFx1MjAyMiBTdGVhZHknIDogJ09jZWFuIFx1MjAyMiBNb25zb29uIFdpbmQnKSA6ICdObyByb3V0ZSBoZXJlJ308L2Rpdj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuY2hvc2VuVmVoaWNsZSA9IHY7XG4gICAgICAgIGNvbnN0IGNvbm5zID0gZmluZENvbm5lY3RlZFJvdXRlcyhodWJJZCwgdik7XG4gICAgICAgIHRoaXMuY2hvc2VuRGVzdCA9IGNvbm5zWzBdPy50byA/PyBudWxsO1xuICAgICAgICB0aGlzLmdzbS5hZHZhbmNlVHV0b3JpYWxUbygyKTtcbiAgICAgICAgdGhpcy5yZW5kZXJIdWJEcmF3ZXIoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kcmF3ZXJWZWhpY2xlcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuXG4gICAgLy8gMi4gQ2FyZ28gY2hvaWNlc1xuICAgIHRoaXMuZHJhd2VyQ2FyZ29zLmlubmVySFRNTCA9ICcnO1xuICAgIGh1Yi5wcm9kdWNlcy5mb3JFYWNoKChjaWQpID0+IHtcbiAgICAgIGNvbnN0IGNhcmdvID0gQ0FSR09TW2NpZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgY2hvaWNlLWJ0biR7dGhpcy5jaG9zZW5DYXJnbyA9PT0gY2lkID8gJyBzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgY29uc3QgdGFnQ2xhc3MgPSBjYXJnby5jYXRlZ29yeSA9PT0gJ2x1eHVyeScgPyAndGFnLWx1eHVyeScgOiAndGFnLWJ1bGsnO1xuICAgICAgY29uc3QgbWF0Y2hIaW50ID1cbiAgICAgICAgY2FyZ28uYmVzdFZlaGljbGUgPT09IHRoaXMuY2hvc2VuVmVoaWNsZVxuICAgICAgICAgID8gJ0Jlc3QgbWF0Y2ghJ1xuICAgICAgICAgIDogY2FyZ28uYmVzdFZlaGljbGUgPT09ICdib3RoJ1xuICAgICAgICAgID8gJ0dvb2QgZml0J1xuICAgICAgICAgIDogJ1N1Yi1vcHRpbWFsJztcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj48c3Bhbj4ke2NhcmdvLmljb259ICR7Y2FyZ28ubmFtZX08L3NwYW4+PHNwYW4gY2xhc3M9XCIke3RhZ0NsYXNzfVwiPiR7Y2FyZ28uY2F0ZWdvcnkudG9VcHBlckNhc2UoKX08L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2Utc3ViXCI+JHttYXRjaEhpbnR9PC9kaXY+XG4gICAgICBgO1xuICAgICAgYnRuLnRpdGxlID0gY2FyZ28ucGxhaW5EZXNjO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmNob3NlbkNhcmdvID0gY2lkO1xuICAgICAgICB0aGlzLmdzbS5hZHZhbmNlVHV0b3JpYWxUbygyKTtcbiAgICAgICAgdGhpcy5yZW5kZXJIdWJEcmF3ZXIoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kcmF3ZXJDYXJnb3MuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcblxuICAgIC8vIDMuIERlc3RpbmF0aW9uIGNob2ljZXNcbiAgICBjb25zdCBjb25ucyA9IGZpbmRDb25uZWN0ZWRSb3V0ZXMoaHViSWQsIHRoaXMuY2hvc2VuVmVoaWNsZSk7XG4gICAgaWYgKCFjb25ucy5zb21lKChjKSA9PiBjLnRvID09PSB0aGlzLmNob3NlbkRlc3QpKSB7XG4gICAgICB0aGlzLmNob3NlbkRlc3QgPSBjb25uc1swXT8udG8gPz8gbnVsbDtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdlckRlc3RpbmF0aW9ucy5pbm5lckhUTUwgPSAnJztcbiAgICBjb25ucy5mb3JFYWNoKChjKSA9PiB7XG4gICAgICBjb25zdCBkZXN0ID0gSFVCU1tjLnRvXTtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLmdzbS5wcmV2aWV3RGlzcGF0Y2goaHViSWQsIGMudG8sIHRoaXMuY2hvc2VuVmVoaWNsZSwgdGhpcy5jaG9zZW5DYXJnbyk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgY2hvaWNlLWJ0biR7dGhpcy5jaG9zZW5EZXN0ID09PSBjLnRvID8gJyBzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgY29uc3Qgd2luZFNwYW4gPVxuICAgICAgICBwcmV2Py53aW5kU3RhdHVzID09PSAnd2l0aCdcbiAgICAgICAgICA/ICc8c3BhbiBjbGFzcz1cInRhZy1nb29kXCI+XHUyMTk3IFdpdGggV2luZDwvc3Bhbj4nXG4gICAgICAgICAgOiBwcmV2Py53aW5kU3RhdHVzID09PSAnYWdhaW5zdCdcbiAgICAgICAgICA/ICc8c3BhbiBjbGFzcz1cInRhZy13YXJuXCI+XHUyMTk5IEFnYWluc3QgV2luZDwvc3Bhbj4nXG4gICAgICAgICAgOiAnPHNwYW4+U3RlYWR5PC9zcGFuPic7XG4gICAgICBjb25zdCB3YW50cyA9IGRlc3QuZGVtYW5kcy5pbmNsdWRlcyh0aGlzLmNob3NlbkNhcmdvKSA/ICcgXHUyMDIyIEhpZ2ggRGVtYW5kIScgOiAnJztcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj48c3Bhbj5cdTIxOTIgJHtkZXN0Lm5hbWV9PC9zcGFuPjxzcGFuPiR7cHJldiA/IGAke3ByZXYudHJhdmVsVGltZX1zYCA6ICcnfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1zdWJcIj4ke3dpbmRTcGFufSR7d2FudHN9PC9kaXY+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmNob3NlbkRlc3QgPSBjLnRvO1xuICAgICAgICB0aGlzLmdzbS5hZHZhbmNlVHV0b3JpYWxUbygzKTtcbiAgICAgICAgdGhpcy5yZW5kZXJIdWJEcmF3ZXIoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kcmF3ZXJEZXN0aW5hdGlvbnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcblxuICAgIC8vIFByZXZpZXcgJiBEaXNwYXRjaCBidXR0b25cbiAgICBpZiAodGhpcy5jaG9zZW5EZXN0KSB7XG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5nc20ucHJldmlld0Rpc3BhdGNoKGh1YklkLCB0aGlzLmNob3NlbkRlc3QsIHRoaXMuY2hvc2VuVmVoaWNsZSwgdGhpcy5jaG9zZW5DYXJnbyk7XG4gICAgICBpZiAocHJldikge1xuICAgICAgICBjb25zdCBjYW5BZmZvcmQgPSB0aGlzLmdzbS5nb2xkID49IHByZXYuY29zdDtcbiAgICAgICAgY29uc3QgaWRlYUxpbmUgPSBwcmV2LndpbGxTcHJlYWRJZGVhXG4gICAgICAgICAgPyBgPGJyPjxzcGFuIHN0eWxlPVwiY29sb3I6IHZhcigtLXZpb2xldCk7IGZvbnQtd2VpZ2h0OiA3MDA7XCI+XHUyNzI4IFdpbGwgY2FycnkgJHtJREVBU1twcmV2LndpbGxTcHJlYWRJZGVhXS5pY29ufSAke0lERUFTW3ByZXYud2lsbFNwcmVhZElkZWFdLm5hbWV9PC9zcGFuPmBcbiAgICAgICAgICA6ICcnO1xuICAgICAgICB0aGlzLmRyYXdlclByZXZpZXcuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIENvc3Q6IDxzdHJvbmc+JHtwcmV2LmNvc3R9Zzwvc3Ryb25nPiBcdTIwMjIgRXN0LiBSZXR1cm46IDxzdHJvbmcgc3R5bGU9XCJjb2xvcjogdmFyKC0tZW1lcmFsZCk7XCI+JHtwcmV2LmVzdGltYXRlZEdvbGR9Zzwvc3Ryb25nPiAoKyR7cHJldi5lc3RpbWF0ZWRQcm9maXR9Zyk8YnI+XG4gICAgICAgICAgJHtwcmV2LndpbmRMYWJlbH0gXHUyMDIyICR7cHJldi51bml0c30gdW5pdHMke2lkZWFMaW5lfVxuICAgICAgICBgO1xuICAgICAgICB0aGlzLmJ0bkRpc3BhdGNoLmRpc2FibGVkID0gIWNhbkFmZm9yZDtcbiAgICAgICAgdGhpcy5idG5EaXNwYXRjaC50ZXh0Q29udGVudCA9IGNhbkFmZm9yZCA/IGBEaXNwYXRjaCAoJHtwcmV2LmNvc3R9ZylgIDogYE5lZWQgJHtwcmV2LmNvc3R9Z2A7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd2VyUHJldmlldy50ZXh0Q29udGVudCA9ICdObyBjb25uZWN0ZWQgZGVzdGluYXRpb24gZm9yIHRoaXMgdHJhbnNwb3J0Lic7XG4gICAgICB0aGlzLmJ0bkRpc3BhdGNoLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvZGV4KCk6IHZvaWQge1xuICAgIHRoaXMuY29kZXhMaXN0LmlubmVySFRNTCA9IElERUFfTElTVC5tYXAoKGlkZWEpID0+IHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5nc20udW5sb2NrZWRJZGVhcy5oYXMoaWRlYS5pZCk7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29kZXgtaXRlbSR7dW5sb2NrZWQgPyAnIHVubG9ja2VkJyA6ICcnfVwiPlxuICAgICAgICAgIDxoMz5cbiAgICAgICAgICAgIDxzcGFuPiR7aWRlYS5pY29ufSAke2lkZWEubmFtZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZTogMTJweDsgY29sb3I6ICR7dW5sb2NrZWQgPyAndmFyKC0tZW1lcmFsZCknIDogJ3ZhcigtLWluay1zb2Z0KSd9O1wiPlxuICAgICAgICAgICAgICAke3VubG9ja2VkID8gYFVubG9ja2VkOiAke2lkZWEuYm9udXNMYWJlbH1gIDogYE9yaWdpbjogJHtIVUJTW2lkZWEub3JpZ2luSHViXS5uYW1lfWB9XG4gICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgPC9oMz5cbiAgICAgICAgICA8cD4ke2lkZWEuaGlzdG9yeU5vdGV9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG4gIH1cblxuICBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBlbC5jbGFzc05hbWUgPSAndG9hc3QnO1xuICAgIGVsLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0U3RhY2suYXBwZW5kQ2hpbGQoZWwpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGVsLnJlbW92ZSgpO1xuICAgIH0sIDM2MDApO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxHQUFHLFFBQVE7QUFFM0Qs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TUFDTixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsUUFDVCxDQUFDLE9BQU8sS0FBSztBQUFBLFFBQ2IsQ0FBQyxPQUFPLEtBQUs7QUFBQSxRQUNiLENBQUMsT0FBTyxLQUFLO0FBQUEsTUFDZjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsUUFDVCxDQUFDLE9BQU8sS0FBSztBQUFBLFFBQ2IsQ0FBQyxPQUFPLEtBQUs7QUFBQSxRQUNiLENBQUMsT0FBTyxLQUFLO0FBQUEsUUFDYixDQUFDLE9BQU8sS0FBSztBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLFFBQ1QsQ0FBQyxPQUFPLEtBQUs7QUFBQSxRQUNiLENBQUMsS0FBTyxLQUFLO0FBQUEsUUFDYixDQUFDLE9BQU8sS0FBSztBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUVBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsUUFDVCxDQUFDLE1BQU8sS0FBSztBQUFBLFFBQ2IsQ0FBQyxPQUFPLElBQUs7QUFBQSxRQUNiLENBQUMsT0FBTyxLQUFLO0FBQUEsUUFDYixDQUFDLE9BQU8sS0FBSztBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLFFBQ1Qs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TUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLGNBQWM7QUFBQSxRQUNkLFdBQVc7QUFBQSxNQUNiO0FBQUEsTUFDQSxPQUFPLENBQUMsUUFBUTtBQUFBLElBQ2xCO0FBRUEsVUFBTSxhQUFhLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFDekMsZUFBVyxNQUFNLE1BQU0sWUFBWSxFQUFFLElBQUksQ0FBQztBQUcxQyxlQUFXLE9BQU8sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxPQUFPLE1BQU07QUFDckQsWUFBTSxTQUFTLFdBQVc7QUFDMUIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFDakIsY0FBSSxNQUFNO0FBQUEsUUFDWixDQUFDO0FBQ0QsZUFBTyxpQkFBaUIsd0JBQXdCLE1BQU07QUFDcEQsY0FBSSxPQUFPO0FBQUEsUUFDYixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxJQUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFdBQVc7QUFDakIsWUFBSSxZQUFZLEtBQUssSUFBSSxHQUFHLE9BQU87QUFDbkMsZUFBTyxZQUFZLEdBQUc7QUFDcEIsZ0JBQU0sS0FBSyxLQUFLLElBQUksVUFBVSxTQUFTO0FBQ3ZDLGNBQUksS0FBSyxFQUFFO0FBQ1gsdUJBQWE7QUFBQSxRQUNmO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksTUFBTTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLE9BQU87QUFBQSxNQUNiO0FBQUEsTUFDQSxZQUFZO0FBQ1YsY0FBTSxrQkFBa0I7QUFDeEIsWUFBSSxhQUFhO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFVBQVUsT0FBcUI7QUFDN0IsWUFBSSxVQUFVLEtBQUs7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsbUJBQW1CLE1BQWEsSUFBVyxTQUFzQixTQUFrQjtBQUNqRixlQUFPLElBQUksbUJBQW1CLE1BQU0sSUFBSSxTQUFTLE9BQU87QUFBQSxNQUMxRDtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsWUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJjb25ucyIsICJQaGFzZXIiXQp9Cg==
