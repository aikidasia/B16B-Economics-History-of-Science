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

  // ../tmp/pf-build-phaser-shim-NcEBf4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-NcEBf4/phaser-global-shim.cjs"(exports, module) {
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

  // src/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var MAP_WIDTH = 2048;
  var MAP_HEIGHT = 1024;
  var TOWNS = {
    mainz: {
      id: "mainz",
      name: "Mainz",
      region: "Rhine Valley \xB7 Starting Workshop",
      nx: 0.505,
      ny: 0.415,
      specialty: "Balanced paper & metal-type alloys",
      basePaperPrice: 12,
      baseInkPrice: 12,
      shopCost: 0,
      demands: ["bible", "pamphlet"],
      payoutMultiplier: 1
    },
    strasbourg: {
      id: "strasbourg",
      name: "Strasbourg",
      region: "Upper Rhine \xB7 Rag-Paper Mills",
      nx: 0.475,
      ny: 0.555,
      specialty: "Cheap Rag Paper (-30%)",
      basePaperPrice: 8,
      baseInkPrice: 14,
      shopCost: 110,
      demands: ["treatise", "pamphlet"],
      payoutMultiplier: 1.1
    },
    nuremberg: {
      id: "nuremberg",
      name: "Nuremberg",
      region: "Franconia \xB7 Brass & Metal Guilds",
      nx: 0.605,
      ny: 0.485,
      specialty: "Cheap Lampblack Ink & Alloy (-30%)",
      basePaperPrice: 14,
      baseInkPrice: 8,
      shopCost: 120,
      demands: ["treatise", "bible"],
      payoutMultiplier: 1.15
    },
    antwerp: {
      id: "antwerp",
      name: "Antwerp",
      region: "North Sea Port \xB7 Merchant Exchange",
      nx: 0.415,
      ny: 0.305,
      specialty: "High Book Payouts (+25%)",
      basePaperPrice: 13,
      baseInkPrice: 13,
      shopCost: 145,
      demands: ["pamphlet", "bible"],
      payoutMultiplier: 1.25
    },
    paris: {
      id: "paris",
      name: "Paris",
      region: "Seine Basin \xB7 University Quarter",
      nx: 0.325,
      ny: 0.505,
      specialty: "Scholarly Demand & Literacy Hub",
      basePaperPrice: 15,
      baseInkPrice: 14,
      shopCost: 160,
      demands: ["bible", "treatise"],
      payoutMultiplier: 1.3
    },
    venice: {
      id: "venice",
      name: "Venice",
      region: "Adriatic Republic \xB7 Publishing Capital",
      nx: 0.635,
      ny: 0.775,
      specialty: "Premium Scientific Prints (+35%)",
      basePaperPrice: 10,
      baseInkPrice: 15,
      shopCost: 185,
      demands: ["treatise", "pamphlet"],
      payoutMultiplier: 1.35
    }
  };
  var TOWN_LIST = Object.values(TOWNS);
  var TRADE_ROUTES = [
    ["mainz", "strasbourg"],
    ["mainz", "nuremberg"],
    ["mainz", "antwerp"],
    ["strasbourg", "paris"],
    ["strasbourg", "venice"],
    ["antwerp", "paris"],
    ["nuremberg", "venice"]
  ];
  var BOOK_TYPES = {
    pamphlet: {
      id: "pamphlet",
      name: "Civic Pamphlet",
      shortName: "Pamphlet",
      icon: "\u{1F4F0}",
      basePricePerBatch: 38,
      literacyWeight: 1.1,
      accuracyWeight: 0.6,
      description: "Fast, viral everyday-language broadsheets that spread news and civic ideas."
    },
    bible: {
      id: "bible",
      name: "Vernacular Bible",
      shortName: "Bible",
      icon: "\u{1F4D6}",
      basePricePerBatch: 52,
      literacyWeight: 1.85,
      accuracyWeight: 0.9,
      description: "Printed in local everyday languages instead of Latin, multiplying public literacy."
    },
    treatise: {
      id: "treatise",
      name: "Scientific Treatise",
      shortName: "Treatise",
      icon: "\u{1F4D0}",
      basePricePerBatch: 58,
      literacyWeight: 0.95,
      accuracyWeight: 2.1,
      description: "Identical engraved star charts & anatomy diagrams that accelerate science."
    }
  };
  var RUN_SIZES = {
    small: {
      id: "small",
      name: "Small Run",
      copies: 50,
      paperCost: 6,
      inkCost: 4,
      alloyUpkeepFlorins: 4,
      durationSec: 4.5,
      impactMultiplier: 1,
      revenueMultiplier: 1
    },
    medium: {
      id: "medium",
      name: "Medium Run",
      copies: 250,
      paperCost: 16,
      inkCost: 10,
      alloyUpkeepFlorins: 10,
      durationSec: 7.5,
      impactMultiplier: 2.7,
      revenueMultiplier: 2.35
    },
    mass: {
      id: "mass",
      name: "Mass Print Run",
      copies: 1e3,
      paperCost: 34,
      inkCost: 22,
      alloyUpkeepFlorins: 22,
      durationSec: 11,
      impactMultiplier: 6.4,
      revenueMultiplier: 5.2
    }
  };
  var CRESTS = [
    {
      id: "mark1",
      name: "Golden Press Mark I",
      icon: "assets/sprites/golden_press_mark.png",
      requirementText: "Reach 25% Literacy or fulfill 3 book orders",
      priceBonusPct: 20
    },
    {
      id: "mark2",
      name: "Master's Colophon",
      icon: "assets/sprites/golden_press_mark.png",
      requirementText: "Reach 50% Scientific Accuracy & own 2 Print Shops",
      priceBonusPct: 35
    },
    {
      id: "royal",
      name: "Royal Crest of Letters",
      icon: "assets/sprites/royal_crest.png",
      requirementText: "Reach 75% Literacy & own 3 Print Shops",
      priceBonusPct: 50
    }
  ];
  var PROOFREAD_PUZZLES = [
    {
      id: "rhine_weights",
      regionLabel: "Rhine Valley Merchant Guide",
      originalSentence: "\u201CMeasure three local thimble-fists of lampblack soot into the linseed oil.\u201D",
      question: "Choose the clear, standardized vernacular wording so printers in Paris and Venice get the exact same ink:",
      options: [
        {
          text: "\u201CMeasure three standard guild ounces of lampblack soot into the linseed oil.\u201D",
          correct: true,
          explanation: "Standardized units let workshops across Europe reproduce the exact same ink recipe!"
        },
        {
          text: "\u201CToss in a Mainz tavern-cup of dark dust until it looks thick.\u201D",
          correct: false,
          explanation: "Regional slang like \u201Ctavern-cup\u201D meant different sizes in different towns."
        },
        {
          text: "\u201CMix sundry humors of charcoal as the village baker sees fit.\u201D",
          correct: false,
          explanation: "Vague dialect guesses caused uneven ink that smudged printed pages."
        }
      ]
    },
    {
      id: "anatomy_diagram",
      regionLabel: "Scientific Treatise \xB7 Botany & Medicine",
      originalSentence: "\u201CSteep the meadow-eye root (called \u2018sun-whisker\u2019 in Swabia) before sundown.\u201D",
      question: "Which phrasing ensures scholars in every European town identify the exact same plant?",
      options: [
        {
          text: "\u201CSteep the common chamomile root (Matricaria, shown in Woodcut Plate IV) before sundown.\u201D",
          correct: true,
          explanation: "Pairing clear vernacular names with numbered woodcut diagrams revolutionized botany and medicine!"
        },
        {
          text: "\u201CSteep the little yellow hill-weed that grows behind Uncle Heinrich\u2019s barn.\u201D",
          correct: false,
          explanation: "Local nicknames confused readers just two valleys away."
        },
        {
          text: "\u201CUse whichever white flower smells nicest in springtime.\u201D",
          correct: false,
          explanation: "Inexact descriptions led to dangerous errors in medical books."
        }
      ]
    },
    {
      id: "civic_pamphlet",
      regionLabel: "Civic Broadsheet \xB7 Town Market Rules",
      originalSentence: "\u201CNo cart-wright may park his wain athwart the cobble-way past the bell-toll.\u201D",
      question: "Select the clearest everyday vernacular wording for ordinary townsfolk:",
      options: [
        {
          text: "\u201CKeep market wagons off the main street after the evening bell rings.\u201D",
          correct: true,
          explanation: "Plain everyday language helped artisans, merchants, and families learn to read quickly!"
        },
        {
          text: "\u201CQuodlibet vehiculum non stet in via publica post vesperas.\u201D",
          correct: false,
          explanation: "Keeping civic notices in Latin shut out most everyday townspeople."
        },
        {
          text: "\u201CWain-folk shan\u2019t loiter nigh the cobbled gutter-stone.\u201D",
          correct: false,
          explanation: "Heavy regional dialect made notices harder to read across neighboring towns."
        }
      ]
    },
    {
      id: "astronomy_chart",
      regionLabel: "Scientific Treatise \xB7 Star Navigation",
      originalSentence: "\u201CSight the high north-nail star two thumbs above the mast-tip.\u201D",
      question: "Pick the clearest standardized phrasing for accurate navigation:",
      options: [
        {
          text: "\u201CMeasure the North Star\u2019s angle above the horizon using the engraved degree scale.\u201D",
          correct: true,
          explanation: "Accurate printed star tables and degree scales enabled safer sea voyages and astronomy!"
        },
        {
          text: "\u201CLook up at the shiny northern spark about a hand-span over the waves.\u201D",
          correct: false,
          explanation: "Everyone\u2019s hand size is different\u2014navigation required uniform numbers."
        },
        {
          text: "\u201CSail toward the brightest star whenever the wind feels warm.\u201D",
          correct: false,
          explanation: "That would send merchant ships far off course!"
        }
      ]
    },
    {
      id: "vernacular_proverb",
      regionLabel: "Vernacular Reader \xB7 Student Primer",
      originalSentence: "\u201CHe who hoards candle-tallow in the cellar-crock sees nought of the road.\u201D",
      question: "Which standardized vernacular version is clearest for young readers across Europe?",
      options: [
        {
          text: "\u201CA lamp hidden in a cellar lights no traveler\u2019s road; share knowledge openly.\u201D",
          correct: true,
          explanation: "Clear printed primers helped standardize modern European languages and boosted literacy!"
        },
        {
          text: "\u201CWhoso keepeth tallow-drip in the darkling croft hath dim eyen.\u201D",
          correct: false,
          explanation: "Archaic local spellings slowed down new readers."
        },
        {
          text: "\u201CCellar grease maketh no bright path-way.\u201D",
          correct: false,
          explanation: "Overly literal dialect lost the clear meaning of the proverb."
        }
      ]
    }
  ];
  var CONCEPTS = {
    movable_type: {
      id: "movable_type",
      badge: "Core Invention \xB7 1440s",
      title: "Movable Metal Type",
      body: "Instead of copying one page at a time by hand, master printers cast tiny reusable metal letters (from a durable lead-tin-antimony alloy). Letters could be arranged into a page, inked, pressed onto hundreds of sheets, and rearranged for the next page!",
      history: "Why It Mattered: Hand-copying a single book took months. Movable metal type let workshops produce hundreds of identical copies in days, slashing book prices so ordinary families could afford to read."
    },
    economies_of_scale: {
      id: "economies_of_scale",
      badge: "Real-World Economics",
      title: "Print-Run Volume & Unit Cost",
      body: "Setting up metal type takes the same effort whether you print 50 copies or 1,000 copies! Larger print runs cost more paper and ink upfront, but the cost per single book drops dramatically\u2014and identical copies spread literacy and scientific accuracy much faster.",
      history: "Real-World Connection: Businesses today still use \u201Ceconomies of scale\u201D\u2014spreading fixed setup costs across more items to lower the price per unit."
    },
    vernacular: {
      id: "vernacular",
      badge: "Cultural Shift",
      title: "Vernacular Languages",
      body: "\u201CVernacular\u201D means the everyday language spoken by local people (like German, French, Dutch, or Italian) rather than formal Latin used only by a few scholars.",
      history: "Why It Mattered: Printing affordable books in vernacular languages invited merchants, artisans, and families to learn to read\u2014sparking the Renaissance and Reformation."
    },
    apprentice: {
      id: "apprentice",
      badge: "Workshop Life",
      title: "Apprentice Scholars & Book Breaks",
      body: "Your apprentice Lukas sets metal type and translates texts, boosting press speed by +65%. Because young scholars are curious readers, Lukas occasionally asks for a quick \u201CBook Break.\u201D Granting it restores morale and even nudges literacy upward!",
      history: "Workshop Reality: 15th-century print shops were bustling hubs where apprentices, woodcut artists, and university scholars worked side by side."
    },
    proofreading: {
      id: "proofreading",
      badge: "Quality Control",
      title: "Dialect Proofreading",
      body: "Before printing hundreds of copies, a printer must check the proof sheet! Catching confusing local dialects and choosing clear, standard phrasing earns a +25% quality bonus and prevents spreading errors.",
      history: "Why It Mattered: Printing helped standardize spelling and grammar across entire countries\u2014and ensured scientific diagrams stayed accurate instead of degrading with every hand copy."
    },
    ink_shortage: {
      id: "ink_shortage",
      badge: "Supply Chain Challenge",
      title: "Ink & Metal Alloy Shortage",
      body: "Oil-based printing ink needed lampblack soot, linseed oil, and durable metal alloys for fresh type. When a shortage strikes one town, its ink prices spike\u2014so smart printers send a Supply Caravan to buy cheaper ink from another trade town (like Nuremberg)!",
      history: "Real-World Logistics: Managing backup suppliers across trade routes kept workshops running when local shortages hit."
    },
    paper_strike: {
      id: "paper_strike",
      badge: "Supply Chain Challenge",
      title: "Paper Mill Strike",
      body: "15th-century paper was handmade from linen rags in water-powered mills. When a local paper mill shuts down during a strike, paper cannot be bought there\u2014source alternative parchment or rag paper from neighboring towns like Strasbourg or Venice!",
      history: "Why It Mattered: Rag paper was far cheaper than animal-skin parchment, making the printing revolution possible\u2014so mill stoppages were a real emergency."
    },
    press_marks: {
      id: "press_marks",
      badge: "Prestige & Reputation",
      title: "Golden Press Marks & Royal Crests",
      body: "Master printers stamped their finest books with a unique emblem called a Press Mark (or Colophon). High literacy and accurate editions earn Golden Press Marks and Royal Crests that permanently boost book sale prices in every town!",
      history: "Real-World Connection: Printer\u2019s marks were some of Europe\u2019s earliest quality trademarks\u2014telling buyers a book was trustworthy and well-edited."
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "Step 1 of 4 \xB7 Open Mainz Workshop",
      text: "Welcome to 1445! Click or tap Mainz (the glowing press in the center of the map) to open your first workshop."
    },
    {
      title: "Step 2 of 4 \xB7 Start a Print Run",
      text: "Choose a Book Type and Run Volume (notice how larger runs lower cost per book!), then click \u201CStart Print Run.\u201D"
    },
    {
      title: "Step 3 of 4 \xB7 Ship Your Printed Books",
      text: "Once the press finishes (and you check the proof sheet!), click a \u201CShip to\u2026\u201D button in the workshop ledger to send a book wagon!"
    },
    {
      title: "Step 4 of 4 \xB7 Expand Across Europe",
      text: "Earn Florins, establish Print Shops in neighboring towns, handle supply events, and drive Literacy & Scientific Accuracy to 100%!"
    }
  ];

  // src/MapScene.ts
  var MapScene = class extends import_phaser.default.Scene {
    sim;
    routeGraphics;
    townVisuals = /* @__PURE__ */ new Map();
    wagonSprites = /* @__PURE__ */ new Map();
    minZoom = 0.45;
    maxZoom = 1.65;
    baseFitZoom = 0.8;
    dragging = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartX = 0;
    camStartY = 0;
    pointerMoved = false;
    boundOnResize;
    boundOnToast;
    boundOnState;
    cursors;
    wasd;
    cameraNormPos = { x: 0.5, y: 0.5 };
    constructor() {
      super({ key: "MapScene" });
    }
    setSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("europe_map", "assets/backgrounds/europe_map.png");
      this.load.image("town_marker", "assets/sprites/town_marker.png");
      this.load.image("print_shop", "assets/sprites/print_shop.png");
      this.load.image("book_wagon", "assets/sprites/book_wagon.png");
      this.load.image("golden_press_mark", "assets/sprites/golden_press_mark.png");
      this.load.image("royal_crest", "assets/sprites/royal_crest.png");
    }
    create() {
      this.townVisuals.clear();
      this.wagonSprites.clear();
      this.dragging = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.camStartX = 0;
      this.camStartY = 0;
      this.pointerMoved = false;
      const mapImg = this.add.image(MAP_WIDTH / 2, MAP_HEIGHT / 2, "europe_map");
      mapImg.setDepth(0);
      const borderGfx = this.add.graphics().setDepth(1);
      borderGfx.lineStyle(8, 7688471, 0.75);
      borderGfx.strokeRect(8, 8, MAP_WIDTH - 16, MAP_HEIGHT - 16);
      borderGfx.lineStyle(2, 2300176, 0.55);
      borderGfx.strokeRect(18, 18, MAP_WIDTH - 36, MAP_HEIGHT - 36);
      this.routeGraphics = this.add.graphics().setDepth(2);
      this.drawTradeRoutes();
      for (const town of TOWN_LIST) {
        const tx = town.nx * MAP_WIDTH;
        const ty = town.ny * MAP_HEIGHT;
        const container = this.add.container(tx, ty).setDepth(10);
        const halo = this.add.circle(0, 0, 56, 16182485, 0.72);
        halo.setStrokeStyle(2.5, 7688471, 0.9);
        const pulseRing = this.add.circle(0, 0, 62, 12139055, 0);
        pulseRing.setStrokeStyle(4, 12139055, 0.85);
        pulseRing.setVisible(false);
        const selectionRing = this.add.circle(0, 0, 66, 14727520, 0.18);
        selectionRing.setStrokeStyle(4, 14727520, 1);
        selectionRing.setVisible(false);
        const townSprite = this.add.image(0, -4, "town_marker").setScale(0.36);
        const shopBadge = this.add.image(34, -30, "print_shop").setScale(0.24).setVisible(false);
        const labelBg = this.add.rectangle(0, 52, 134, 30, 16182485, 0.95).setStrokeStyle(2, 7688471, 1);
        const labelText = this.add.text(0, 52, town.name, {
          fontFamily: "MedievalSharp, Georgia, serif",
          fontSize: "20px",
          color: "#231910",
          fontStyle: "bold"
        }).setOrigin(0.5);
        const orderBadgeBg = this.add.circle(-40, -34, 17, 2845527, 1).setStrokeStyle(2, 16182485, 1).setVisible(false);
        const orderBadgeText = this.add.text(-40, -34, "!", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "18px",
          color: "#ffffff",
          fontStyle: "bold"
        }).setOrigin(0.5).setVisible(false);
        const eventBadgeBg = this.add.circle(44, 12, 16, 10234658, 1).setStrokeStyle(2, 16182485, 1).setVisible(false);
        const eventBadgeText = this.add.text(44, 12, "\u26A0", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "16px",
          color: "#fff6e6",
          fontStyle: "bold"
        }).setOrigin(0.5).setVisible(false);
        const progressBg = this.add.rectangle(0, 74, 110, 10, 2300176, 0.8).setStrokeStyle(1.5, 14727520, 1).setVisible(false);
        const progressFill = this.add.rectangle(-53, 74, 0, 7, 14727520, 1).setOrigin(0, 0.5).setVisible(false);
        container.add([
          selectionRing,
          pulseRing,
          halo,
          townSprite,
          shopBadge,
          labelBg,
          labelText,
          orderBadgeBg,
          orderBadgeText,
          eventBadgeBg,
          eventBadgeText,
          progressBg,
          progressFill
        ]);
        const hitZone = this.add.circle(0, 6, 74, 0, 0).setInteractive({ useHandCursor: true });
        container.add(hitZone);
        hitZone.on("pointerup", () => {
          if (!this.pointerMoved && this.sim?.screen === "playing") {
            this.sim.selectTown(town.id);
          }
        });
        this.townVisuals.set(town.id, {
          container,
          townSprite,
          shopBadge,
          selectionRing,
          pulseRing,
          orderBadgeBg,
          orderBadgeText,
          eventBadgeBg,
          eventBadgeText,
          progressBg,
          progressFill
        });
      }
      this.cameras.main.setBounds(0, 0, MAP_WIDTH, MAP_HEIGHT);
      this.fitCameraToEurope();
      this.input.on("pointerdown", (pointer) => {
        this.dragging = true;
        this.pointerMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.dragging) return;
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.pointerMoved = true;
        }
        if (this.pointerMoved) {
          const cam = this.cameras.main;
          cam.scrollX = this.camStartX - dx / cam.zoom;
          cam.scrollY = this.camStartY - dy / cam.zoom;
        }
      });
      this.input.on("pointerup", () => {
        this.dragging = false;
      });
      this.input.on(
        "wheel",
        (_pointer, _go, _dx, dy) => {
          this.zoomBy(dy > 0 ? -0.1 : 0.1);
        }
      );
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D)
        };
        this.input.keyboard.on("keydown-SPACE", () => {
          if (this.sim?.screen === "playing" && !this.sim.paused) {
            this.sim.selectTown(this.sim.selectedTown ? null : "mainz");
          }
        });
      }
      this.boundOnResize = () => {
        this.fitCameraToEurope();
      };
      this.scale.on("resize", this.boundOnResize);
      this.boundOnToast = (toast) => this.spawnFloatingToast(toast);
      this.boundOnState = () => this.syncTownVisuals();
      this.sim.on("toast", this.boundOnToast);
      this.sim.on("stateChanged", this.boundOnState);
      this.events.once("shutdown", () => {
        if (this.boundOnResize) this.scale.off("resize", this.boundOnResize);
        if (this.boundOnToast) this.sim.off("toast", this.boundOnToast);
        if (this.boundOnState) this.sim.off("stateChanged", this.boundOnState);
      });
      this.syncTownVisuals();
    }
    fitCameraToEurope() {
      const cam = this.cameras?.main;
      if (!cam) return;
      const vw = this.scale.width || window.innerWidth;
      const vh = this.scale.height || window.innerHeight;
      const clusterW = MAP_WIDTH * (vw >= 820 ? 0.64 : 0.56);
      const clusterH = MAP_HEIGHT * 0.76;
      const zoomX = vw / clusterW;
      const zoomY = vh / clusterH;
      this.baseFitZoom = import_phaser.default.Math.Clamp(Math.min(zoomX, zoomY) * 0.92, 0.45, 1.35);
      this.minZoom = Math.max(0.42, Math.max(vw / MAP_WIDTH, vh / MAP_HEIGHT));
      cam.setZoom(Math.max(this.baseFitZoom, this.minZoom));
      cam.centerOn(MAP_WIDTH * (vw >= 820 ? 0.53 : 0.48), MAP_HEIGHT * 0.53);
    }
    zoomBy(delta) {
      const cam = this.cameras?.main;
      if (!cam) return;
      const next = import_phaser.default.Math.Clamp(cam.zoom + delta, this.minZoom, this.maxZoom);
      cam.setZoom(next);
    }
    drawTradeRoutes() {
      const g = this.routeGraphics;
      g.clear();
      for (const [aId, bId] of TRADE_ROUTES) {
        const a = TOWNS[aId];
        const b = TOWNS[bId];
        const ax = a.nx * MAP_WIDTH;
        const ay = a.ny * MAP_HEIGHT;
        const bx = b.nx * MAP_WIDTH;
        const by = b.ny * MAP_HEIGHT;
        const mx = (ax + bx) / 2 + (by - ay) * 0.08;
        const my = (ay + by) / 2 - (bx - ax) * 0.08;
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(ax, ay),
          new import_phaser.default.Math.Vector2(mx, my),
          new import_phaser.default.Math.Vector2(bx, by)
        );
        g.lineStyle(6, 13941126, 0.65);
        curve.draw(g, 24);
        const pts = curve.getSpacedPoints(26);
        g.lineStyle(3, 3876887, 0.85);
        for (let i = 0; i < pts.length - 1; i += 2) {
          g.beginPath();
          g.moveTo(pts[i].x, pts[i].y);
          g.lineTo(pts[i + 1].x, pts[i + 1].y);
          g.strokePath();
        }
      }
    }
    syncTownVisuals() {
      if (!this.sim) return;
      for (const town of TOWN_LIST) {
        const vis = this.townVisuals.get(town.id);
        if (!vis) continue;
        const owned = this.sim.ownedShops.has(town.id);
        const selected = this.sim.selectedTown === town.id;
        const job = this.sim.activeJobs.get(town.id);
        const hasOrder = this.sim.orders.some((o) => o.townId === town.id);
        const hasUrgent = this.sim.orders.some((o) => o.townId === town.id && o.urgent);
        const hasEvent = this.sim.activeEvent?.affectedTown === town.id;
        const tutHighlight = this.sim.tutorialStep === 0 && town.id === "mainz";
        vis.shopBadge.setVisible(owned);
        vis.selectionRing.setVisible(selected);
        vis.pulseRing.setVisible(tutHighlight || hasUrgent);
        vis.orderBadgeBg.setVisible(hasOrder);
        vis.orderBadgeText.setVisible(hasOrder);
        if (hasOrder) {
          vis.orderBadgeBg.setFillStyle(hasUrgent ? 12139055 : 2845527, 1);
          vis.orderBadgeText.setText(hasUrgent ? "!" : "\u2605");
        }
        vis.eventBadgeBg.setVisible(hasEvent);
        vis.eventBadgeText.setVisible(hasEvent);
        if (job) {
          vis.progressBg.setVisible(true);
          vis.progressFill.setVisible(true);
          vis.progressFill.width = Math.max(4, Math.round(106 * job.progress));
        } else {
          vis.progressBg.setVisible(false);
          vis.progressFill.setVisible(false);
        }
      }
    }
    spawnFloatingToast(toast) {
      const town = TOWNS[toast.townId];
      if (!town) return;
      const x = town.nx * MAP_WIDTH;
      const y = town.ny * MAP_HEIGHT - 64;
      const txt = this.add.text(x, y, toast.text, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "21px",
        fontStyle: "bold",
        color: toast.color,
        backgroundColor: "#f6ecd5",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5).setDepth(40);
      this.tweens.add({
        targets: txt,
        y: y - 48,
        alpha: 0,
        duration: 1700,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    update(time, delta) {
      if (!this.sim) return;
      this.sim.step(delta / 1e3);
      if (this.sim.screen === "playing" && !this.sim.paused) {
        const cam = this.cameras.main;
        const panSpeed = 520 / cam.zoom * (delta / 1e3);
        let vx = 0;
        let vy = 0;
        if (this.cursors?.left.isDown || this.wasd?.A.isDown) vx -= 1;
        if (this.cursors?.right.isDown || this.wasd?.D.isDown) vx += 1;
        if (this.cursors?.up.isDown || this.wasd?.W.isDown) vy -= 1;
        if (this.cursors?.down.isDown || this.wasd?.S.isDown) vy += 1;
        const pads = navigator.getGamepads?.() ?? [];
        for (const pad of pads) {
          if (!pad) continue;
          if (Math.abs(pad.axes[0] ?? 0) > 0.25) vx += pad.axes[0];
          if (Math.abs(pad.axes[1] ?? 0) > 0.25) vy += pad.axes[1];
        }
        if (vx !== 0 || vy !== 0) {
          cam.scrollX += vx * panSpeed;
          cam.scrollY += vy * panSpeed;
        }
        this.cameraNormPos.x = Number(((cam.midPoint.x || 0) / MAP_WIDTH).toFixed(4));
        this.cameraNormPos.y = Number(((cam.midPoint.y || 0) / MAP_HEIGHT).toFixed(4));
        this.sim.cameraFocus.x = this.cameraNormPos.x;
        this.sim.cameraFocus.y = this.cameraNormPos.y;
      }
      const pulseScale = 1 + Math.sin(time * 6e-3) * 0.08;
      for (const vis of this.townVisuals.values()) {
        if (vis.pulseRing.visible) {
          vis.pulseRing.setScale(pulseScale);
        }
      }
      const activeIds = /* @__PURE__ */ new Set();
      for (const car of this.sim.caravans) {
        activeIds.add(car.id);
        let sprite = this.wagonSprites.get(car.id);
        if (!sprite) {
          sprite = this.add.image(0, 0, "book_wagon").setScale(0.24).setDepth(20);
          if (car.kind === "supply") {
            sprite.setTint(14086372);
          }
          this.wagonSprites.set(car.id, sprite);
        }
        const from = TOWNS[car.fromTown];
        const to = TOWNS[car.toTown];
        const ax = from.nx * MAP_WIDTH;
        const ay = from.ny * MAP_HEIGHT;
        const bx = to.nx * MAP_WIDTH;
        const by = to.ny * MAP_HEIGHT;
        const mx = (ax + bx) / 2 + (by - ay) * 0.08;
        const my = (ay + by) / 2 - (bx - ax) * 0.08;
        const t = import_phaser.default.Math.Clamp(car.progress, 0, 1);
        const inv = 1 - t;
        const x = inv * inv * ax + 2 * inv * t * mx + t * t * bx;
        const y = inv * inv * ay + 2 * inv * t * my + t * t * by;
        sprite.setPosition(x, y - 6 + Math.sin(time * 0.02) * 2);
        sprite.setFlipX(bx < ax);
      }
      for (const [id, sprite] of Array.from(this.wagonSprites.entries())) {
        if (!activeIds.has(id)) {
          sprite.destroy();
          this.wagonSprites.delete(id);
        }
      }
    }
  };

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
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "ink_type_trade_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async initAndUnlock() {
      try {
        await this.mgr.unlock();
        if (!this.loaded) {
          this.loaded = true;
          await this.mgr.load({
            bgm: "assets/audio/renaissance_bgm.mp3",
            press_clack: "assets/audio/press_clack.wav",
            coin_clink: "assets/audio/coin_clink.wav",
            parchment_rustle: "assets/audio/parchment_rustle.wav",
            bell_chime: "assets/audio/bell_chime.wav",
            alert_horn: "assets/audio/alert_horn.wav",
            proofread_ok: "assets/audio/proofread_ok.wav"
          });
        }
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
        }
      } catch {
      }
    }
    playSfx(key, rate = 1) {
      if (!this.loaded) return;
      try {
        this.mgr.playSfx(key, { rate, jitter: 0.05 });
      } catch {
      }
    }
    toggleMute() {
      const next = !this.mgr.isMuted();
      this.mgr.setMuted(next);
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var gameAudio = new GameAudio();

  // src/simulation.ts
  var GameSimulation = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    florins = 140;
    paper = 35;
    ink = 25;
    literacy = 4;
    // %
    accuracy = 12;
    // %
    year = 1445;
    yearAccumulatorSec = 0;
    booksPrinted = 0;
    ordersCompleted = 0;
    victoryReached = false;
    endlessMode = false;
    selectedTown = null;
    cameraFocus = { x: 0.505, y: 0.415 };
    ownedShops = /* @__PURE__ */ new Set(["mainz"]);
    unlockedCrests = /* @__PURE__ */ new Set();
    seenConcepts = /* @__PURE__ */ new Set();
    activeJobs = /* @__PURE__ */ new Map();
    readyStock = [];
    orders = [];
    caravans = [];
    activeEvent = null;
    pendingProofreadTown = null;
    proofreadCounter = 0;
    nextEventCooldownSec = 34;
    orderSpawnCooldownSec = 6;
    idSeq = 1;
    // Tutorial: 0=select Mainz, 1=start print run, 2=ship books, 3=expand, 4=done
    tutorialStep = 0;
    apprentice = {
      status: "working",
      workTimerSec: 42,
      restTimerSec: 0,
      speedMultiplier: 1.65
    };
    highScore = 0;
    unsubAutoSave = null;
    constructor() {
      super();
      this.seedInitialOrders();
      void this.hydrateMeta();
    }
    async hydrateMeta() {
      const saved = await loadState("ink_type_trade_meta", {
        highScore: 0,
        bestBooksPrinted: 0
      });
      if (saved && Number.isFinite(saved.highScore)) {
        this.highScore = saved.highScore;
      }
    }
    startNewGame() {
      this.screen = "playing";
      this.paused = false;
      this.florins = 140;
      this.paper = 35;
      this.ink = 25;
      this.literacy = 4;
      this.accuracy = 12;
      this.year = 1445;
      this.yearAccumulatorSec = 0;
      this.booksPrinted = 0;
      this.ordersCompleted = 0;
      this.victoryReached = false;
      this.endlessMode = false;
      this.selectedTown = null;
      this.ownedShops = /* @__PURE__ */ new Set(["mainz"]);
      this.unlockedCrests = /* @__PURE__ */ new Set();
      this.activeJobs.clear();
      this.readyStock = [];
      this.orders = [];
      this.caravans = [];
      this.activeEvent = null;
      this.pendingProofreadTown = null;
      this.proofreadCounter = 0;
      this.nextEventCooldownSec = 36;
      this.orderSpawnCooldownSec = 8;
      this.tutorialStep = 0;
      this.apprentice = {
        status: "working",
        workTimerSec: 44,
        restTimerSec: 0,
        speedMultiplier: 1.65
      };
      this.seedInitialOrders();
      if (!this.unsubAutoSave) {
        this.unsubAutoSave = registerAutoSave(
          () => ({
            ink_type_trade_meta: {
              highScore: Math.max(this.highScore, this.getScore()),
              bestBooksPrinted: this.booksPrinted
            }
          }),
          { intervalMs: 15e3 }
        );
      }
      this.emit("stateChanged");
    }
    seedInitialOrders() {
      this.orders = [
        {
          id: `ord_${this.idSeq++}`,
          townId: "strasbourg",
          bookType: "pamphlet",
          urgent: false,
          bonusFlorins: 18,
          timeRemainingSec: 120,
          maxTimeSec: 120
        },
        {
          id: `ord_${this.idSeq++}`,
          townId: "nuremberg",
          bookType: "treatise",
          urgent: false,
          bonusFlorins: 24,
          timeRemainingSec: 140,
          maxTimeSec: 140
        },
        {
          id: `ord_${this.idSeq++}`,
          townId: "antwerp",
          bookType: "bible",
          urgent: false,
          bonusFlorins: 28,
          timeRemainingSec: 150,
          maxTimeSec: 150
        }
      ];
    }
    getScore() {
      return Math.round(
        this.florins + this.literacy * 25 + this.accuracy * 25 + this.ordersCompleted * 60 + this.unlockedCrests.size * 250
      );
    }
    getPriceBonusMultiplier() {
      let pct = 0;
      for (const crest of CRESTS) {
        if (this.unlockedCrests.has(crest.id)) {
          pct += crest.priceBonusPct;
        }
      }
      return 1 + pct / 100;
    }
    getWasteDiscount() {
      return this.unlockedCrests.has("mark2") ? 0.85 : 1;
    }
    getTownPaperPrice(townId) {
      const base = TOWNS[townId].basePaperPrice;
      if (this.activeEvent?.kind === "paper_strike" && this.activeEvent.affectedTown === townId) {
        return { price: base * 3, blocked: true, surcharge: true };
      }
      return { price: base, blocked: false, surcharge: false };
    }
    getTownInkPrice(townId) {
      const base = TOWNS[townId].baseInkPrice;
      if (this.activeEvent?.kind === "ink_shortage" && this.activeEvent.affectedTown === townId) {
        return { price: Math.round(base * 2.4), blocked: false, surcharge: true };
      }
      return { price: base, blocked: false, surcharge: false };
    }
    getRunCosts(runSize) {
      const cfg = RUN_SIZES[runSize];
      const disc = this.getWasteDiscount();
      return {
        paper: Math.max(2, Math.round(cfg.paperCost * disc)),
        ink: Math.max(2, Math.round(cfg.inkCost * disc)),
        upkeep: cfg.alloyUpkeepFlorins
      };
    }
    selectTown(townId) {
      this.selectedTown = townId;
      if (townId === "mainz" && this.tutorialStep === 0) {
        this.tutorialStep = 1;
      }
      if (townId) {
        gameAudio.playSfx("parchment_rustle");
      }
      this.emit("stateChanged");
    }
    skipTutorial() {
      this.tutorialStep = 4;
      this.emit("stateChanged");
    }
    buySupply(townId, kind, amount = 10) {
      const info = kind === "paper" ? this.getTownPaperPrice(townId) : this.getTownInkPrice(townId);
      if (info.blocked) return false;
      const cost = Math.round(info.price * amount / 10);
      if (this.florins < cost) return false;
      this.florins -= cost;
      const isRemote = !this.ownedShops.has(townId);
      if (isRemote) {
        const dest = Array.from(this.ownedShops)[0] ?? "mainz";
        this.caravans.push({
          id: `car_${this.idSeq++}`,
          kind: "supply",
          fromTown: townId,
          toTown: dest,
          progress: 0,
          durationSec: 4,
          supplyKind: kind,
          supplyAmount: amount
        });
        this.emit("toast", {
          townId,
          text: `Supply Caravan: +${amount} ${kind === "paper" ? "Paper" : "Ink"}`,
          color: "#2b6b57"
        });
      } else {
        if (kind === "paper") this.paper += amount;
        else this.ink += amount;
        this.emit("toast", {
          townId,
          text: `+${amount} ${kind === "paper" ? "Paper" : "Ink"}`,
          color: "#2b6b57"
        });
      }
      gameAudio.playSfx("coin_clink", 0.92);
      this.emit("stateChanged");
      return true;
    }
    establishPrintShop(townId) {
      if (this.ownedShops.has(townId)) return false;
      const cost = TOWNS[townId].shopCost;
      if (this.florins < cost) return false;
      this.florins -= cost;
      this.ownedShops.add(townId);
      if (this.tutorialStep === 3) {
        this.tutorialStep = 4;
      }
      gameAudio.playSfx("bell_chime");
      this.emit("toast", {
        townId,
        text: `Print Shop Opened!`,
        color: "#9c2b22"
      });
      this.checkCrestsAndMilestones();
      this.emit("stateChanged");
      return true;
    }
    startPrintRun(townId, bookType, runSize) {
      if (!this.ownedShops.has(townId)) return false;
      if (this.activeJobs.has(townId)) return false;
      const costs = this.getRunCosts(runSize);
      if (this.paper < costs.paper || this.ink < costs.ink || this.florins < costs.upkeep) {
        return false;
      }
      this.paper -= costs.paper;
      this.ink -= costs.ink;
      this.florins -= costs.upkeep;
      const runCfg = RUN_SIZES[runSize];
      this.proofreadCounter += 1;
      const needsProofread = this.proofreadCounter === 1 || this.proofreadCounter % 2 === 1 || runSize === "mass";
      this.activeJobs.set(townId, {
        townId,
        bookType,
        runSize,
        progress: 0,
        durationSec: runCfg.durationSec,
        needsProofread,
        proofreadBonus: 1
      });
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      gameAudio.playSfx("press_clack");
      this.emit("toast", {
        townId,
        text: `Pressing ${runCfg.copies} ${BOOK_TYPES[bookType].shortName}s\u2026`,
        color: "#755117"
      });
      if (this.proofreadCounter === 1) {
        this.triggerConceptOnce("movable_type");
      } else if (runSize === "medium" || runSize === "mass") {
        this.triggerConceptOnce("economies_of_scale");
      } else if (bookType === "bible") {
        this.triggerConceptOnce("vernacular");
      }
      this.emit("stateChanged");
      return true;
    }
    resolveProofread(townId, isCorrect) {
      const job = this.activeJobs.get(townId);
      if (!job) {
        this.pendingProofreadTown = null;
        this.paused = false;
        this.emit("stateChanged");
        return;
      }
      job.needsProofread = false;
      job.proofreadBonus = isCorrect ? 1.25 : 1;
      this.pendingProofreadTown = null;
      this.paused = false;
      if (isCorrect) {
        this.literacy = Math.min(100, this.literacy + 2.5);
        this.accuracy = Math.min(100, this.accuracy + 2.5);
        gameAudio.playSfx("proofread_ok");
        this.emit("toast", {
          townId,
          text: `Proofread +25% Quality!`,
          color: "#2b6b57"
        });
      } else {
        gameAudio.playSfx("parchment_rustle");
      }
      this.finishPrintJob(townId, job);
      this.emit("stateChanged");
    }
    finishPrintJob(townId, job) {
      this.activeJobs.delete(townId);
      const runCfg = RUN_SIZES[job.runSize];
      this.readyStock.push({
        id: `stk_${this.idSeq++}`,
        townId,
        bookType: job.bookType,
        runSize: job.runSize,
        copies: runCfg.copies,
        qualityBonus: job.proofreadBonus
      });
      gameAudio.playSfx("press_clack", 1.15);
      this.emit("toast", {
        townId,
        text: `${runCfg.copies} ${BOOK_TYPES[job.bookType].shortName}s Ready!`,
        color: "#2b6b57"
      });
    }
    shipStock(stockId, destTown, orderId) {
      const idx = this.readyStock.findIndex((s) => s.id === stockId);
      if (idx === -1) return false;
      const stock = this.readyStock[idx];
      this.readyStock.splice(idx, 1);
      const from = TOWNS[stock.townId];
      const to = TOWNS[destTown];
      const dist = Math.hypot(from.nx - to.nx, from.ny - to.ny);
      const durationSec = Math.max(2.6, Math.min(6.5, dist * 14));
      this.caravans.push({
        id: `car_${this.idSeq++}`,
        kind: "books",
        fromTown: stock.townId,
        toTown: destTown,
        progress: 0,
        durationSec,
        bookType: stock.bookType,
        runSize: stock.runSize,
        copies: stock.copies,
        qualityBonus: stock.qualityBonus,
        orderId
      });
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      gameAudio.playSfx("parchment_rustle", 1.08);
      this.emit("toast", {
        townId: stock.townId,
        text: `Wagon -> ${TOWNS[destTown].name}`,
        color: "#755117"
      });
      this.emit("stateChanged");
      return true;
    }
    grantApprenticeBreak() {
      if (this.apprentice.status !== "needs_break") return;
      this.apprentice.status = "resting";
      this.apprentice.restTimerSec = 7;
      this.apprentice.speedMultiplier = 1;
      this.literacy = Math.min(100, this.literacy + 2);
      gameAudio.playSfx("proofread_ok");
      this.emit("toast", {
        townId: Array.from(this.ownedShops)[0] ?? "mainz",
        text: `Lukas reading \xB7 +2% Literacy`,
        color: "#2b6b57"
      });
      this.emit("stateChanged");
    }
    nudgeApprentice() {
      if (this.apprentice.status !== "needs_break") return;
      this.apprentice.status = "working";
      this.apprentice.workTimerSec = 26;
      this.apprentice.speedMultiplier = 1.35;
      gameAudio.playSfx("parchment_rustle");
      this.emit("stateChanged");
    }
    continueEndless() {
      this.endlessMode = true;
      this.screen = "playing";
      this.paused = false;
      this.emit("stateChanged");
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.paused) return;
      const dt = Math.min(0.25, Math.max(0, dtSeconds));
      if (dt <= 0) return;
      this.yearAccumulatorSec += dt;
      if (this.yearAccumulatorSec >= 18) {
        this.yearAccumulatorSec -= 18;
        this.year = Math.min(1495, this.year + 1);
      }
      if (this.apprentice.status === "working") {
        if (this.activeJobs.size > 0) {
          this.apprentice.workTimerSec -= dt;
          if (this.apprentice.workTimerSec <= 0) {
            this.apprentice.status = "needs_break";
            this.apprentice.speedMultiplier = 1;
            gameAudio.playSfx("parchment_rustle", 0.9);
            this.triggerConceptOnce("apprentice");
          }
        }
      } else if (this.apprentice.status === "resting") {
        this.apprentice.restTimerSec -= dt;
        if (this.apprentice.restTimerSec <= 0) {
          this.apprentice.status = "working";
          this.apprentice.workTimerSec = 48;
          this.apprentice.speedMultiplier = 1.65;
        }
      }
      for (const [townId, job] of Array.from(this.activeJobs.entries())) {
        const speed = this.apprentice.speedMultiplier;
        job.progress = Math.min(1, job.progress + dt * speed / job.durationSec);
        if (job.progress >= 1) {
          if (job.needsProofread && !this.pendingProofreadTown) {
            this.pendingProofreadTown = townId;
            this.paused = true;
            const puzzle = PROOFREAD_PUZZLES[(this.proofreadCounter - 1) % PROOFREAD_PUZZLES.length];
            this.triggerConceptOnce("proofreading");
            this.emit("proofreadRequired", townId, puzzle);
          } else if (!job.needsProofread) {
            this.finishPrintJob(townId, job);
          }
        }
      }
      for (let i = this.caravans.length - 1; i >= 0; i--) {
        const car = this.caravans[i];
        car.progress += dt / car.durationSec;
        if (car.progress >= 1) {
          this.caravans.splice(i, 1);
          this.completeCaravan(car);
        }
      }
      for (let i = this.orders.length - 1; i >= 0; i--) {
        this.orders[i].timeRemainingSec -= dt;
        if (this.orders[i].timeRemainingSec <= 0) {
          this.orders.splice(i, 1);
        }
      }
      this.orderSpawnCooldownSec -= dt;
      if (this.orders.length < 4 && this.orderSpawnCooldownSec <= 0) {
        this.spawnOrder(false);
        this.orderSpawnCooldownSec = 10;
      }
      if (this.activeEvent) {
        this.activeEvent.timeRemainingSec -= dt;
        if (this.activeEvent.timeRemainingSec <= 0) {
          this.activeEvent = null;
          this.nextEventCooldownSec = 38;
        }
      } else if (this.ordersCompleted >= 1 || this.booksPrinted > 0) {
        this.nextEventCooldownSec -= dt;
        if (this.nextEventCooldownSec <= 0) {
          this.triggerSupplyEvent();
        }
      }
      this.emit("stateChanged");
    }
    completeCaravan(car) {
      if (car.kind === "supply" && car.supplyKind && car.supplyAmount) {
        if (car.supplyKind === "paper") this.paper += car.supplyAmount;
        else this.ink += car.supplyAmount;
        gameAudio.playSfx("parchment_rustle");
        this.emit("toast", {
          townId: car.toTown,
          text: `Arrived: +${car.supplyAmount} ${car.supplyKind === "paper" ? "Paper" : "Ink"}`,
          color: "#2b6b57"
        });
        return;
      }
      if (car.kind === "books" && car.bookType && car.runSize && car.copies) {
        const bookCfg = BOOK_TYPES[car.bookType];
        const runCfg = RUN_SIZES[car.runSize];
        const townCfg = TOWNS[car.toTown];
        let orderBonus = 0;
        if (car.orderId) {
          const ordIdx = this.orders.findIndex((o) => o.id === car.orderId);
          if (ordIdx !== -1) {
            orderBonus = this.orders[ordIdx].bonusFlorins;
            this.orders.splice(ordIdx, 1);
            this.ordersCompleted += 1;
          }
        } else {
          const matchIdx = this.orders.findIndex(
            (o) => o.townId === car.toTown && o.bookType === car.bookType
          );
          if (matchIdx !== -1) {
            orderBonus = this.orders[matchIdx].bonusFlorins;
            this.orders.splice(matchIdx, 1);
            this.ordersCompleted += 1;
          }
        }
        const crestMult = this.getPriceBonusMultiplier();
        const quality = car.qualityBonus ?? 1;
        const earnedFlorins = Math.round(
          (bookCfg.basePricePerBatch * runCfg.revenueMultiplier * townCfg.payoutMultiplier + orderBonus) * crestMult * quality
        );
        const networkMult = 1 + (this.ownedShops.size - 1) * 0.45;
        const litGain = Math.min(
          26,
          bookCfg.literacyWeight * runCfg.impactMultiplier * 2.2 * networkMult * quality
        );
        const accGain = Math.min(
          26,
          bookCfg.accuracyWeight * runCfg.impactMultiplier * 2.1 * networkMult * quality
        );
        const circulationRipple = Math.round(
          car.copies * (1 + this.ownedShops.size * 1.5) * (1 + this.literacy / 25)
        );
        this.florins += earnedFlorins;
        this.literacy = Math.min(100, +(this.literacy + litGain).toFixed(1));
        this.accuracy = Math.min(100, +(this.accuracy + accGain).toFixed(1));
        this.booksPrinted += circulationRipple;
        gameAudio.playSfx("coin_clink");
        this.emit("toast", {
          townId: car.toTown,
          text: `+${earnedFlorins} Fl \xB7 +${litGain.toFixed(1)}% Lit`,
          color: "#8c5a08"
        });
        this.checkCrestsAndMilestones();
      }
    }
    spawnOrder(urgent) {
      const candidates = TOWN_LIST.filter(
        (t) => !this.orders.some((o) => o.townId === t.id && o.urgent === urgent)
      );
      const pool = candidates.length > 0 ? candidates : TOWN_LIST;
      const town = pool[Math.floor(Math.random() * pool.length)];
      const bookType = town.demands[Math.floor(Math.random() * town.demands.length)];
      this.orders.push({
        id: `ord_${this.idSeq++}`,
        townId: town.id,
        bookType,
        urgent,
        bonusFlorins: urgent ? 48 : 22,
        timeRemainingSec: urgent ? 55 : 130,
        maxTimeSec: urgent ? 55 : 130
      });
    }
    triggerSupplyEvent() {
      const ownedArr = Array.from(this.ownedShops);
      const affectedTown = ownedArr[Math.floor(Math.random() * ownedArr.length)] ?? "mainz";
      const kind = Math.random() < 0.5 ? "ink_shortage" : "paper_strike";
      if (kind === "ink_shortage") {
        this.activeEvent = {
          id: `ev_${this.idSeq++}`,
          kind,
          affectedTown,
          title: `Ink & Alloy Shortage in ${TOWNS[affectedTown].name}!`,
          description: `Lampblack ink prices spiked in ${TOWNS[affectedTown].name}. Import ink from Nuremberg or another trade town to fill urgent orders!`,
          timeRemainingSec: 36
        };
        this.spawnOrder(true);
        this.triggerConceptOnce("ink_shortage");
      } else {
        this.activeEvent = {
          id: `ev_${this.idSeq++}`,
          kind,
          affectedTown,
          title: `Paper Mill Strike in ${TOWNS[affectedTown].name}!`,
          description: `Local rag-paper mills shut down in ${TOWNS[affectedTown].name}. Order parchment & paper from Strasbourg or Venice!`,
          timeRemainingSec: 36
        };
        this.triggerConceptOnce("paper_strike");
      }
      gameAudio.playSfx("alert_horn");
      this.emit("stateChanged");
    }
    checkCrestsAndMilestones() {
      let newlyUnlocked = false;
      if (!this.unlockedCrests.has("mark1") && (this.literacy >= 25 || this.ordersCompleted >= 3)) {
        this.unlockedCrests.add("mark1");
        newlyUnlocked = true;
      }
      if (!this.unlockedCrests.has("mark2") && this.accuracy >= 50 && this.ownedShops.size >= 2) {
        this.unlockedCrests.add("mark2");
        newlyUnlocked = true;
      }
      if (!this.unlockedCrests.has("royal") && this.literacy >= 75 && this.ownedShops.size >= 3) {
        this.unlockedCrests.add("royal");
        newlyUnlocked = true;
      }
      if (newlyUnlocked) {
        gameAudio.playSfx("bell_chime", 1.1);
        this.triggerConceptOnce("press_marks");
      }
      const score = this.getScore();
      if (score > this.highScore) {
        this.highScore = score;
        void saveState("ink_type_trade_meta", {
          highScore: this.highScore,
          bestBooksPrinted: this.booksPrinted
        });
      }
      if (!this.victoryReached && this.literacy >= 100 && this.accuracy >= 100) {
        this.victoryReached = true;
        this.paused = true;
        this.screen = "gameover";
        gameAudio.playSfx("bell_chime", 1.25);
        this.emit("victory");
      }
    }
    triggerConceptOnce(conceptId) {
      if (this.seenConcepts.has(conceptId)) return;
      const entry = CONCEPTS[conceptId];
      if (!entry) return;
      this.seenConcepts.add(conceptId);
      this.paused = true;
      this.emit("conceptPopup", entry);
    }
    dismissConceptPopup() {
      if (!this.pendingProofreadTown && this.screen === "playing") {
        this.paused = false;
      }
      this.emit("stateChanged");
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.getScore(),
        florins: this.florins,
        paper: this.paper,
        ink: this.ink,
        literacy: this.literacy,
        accuracy: this.accuracy,
        year: this.year,
        booksPrinted: this.booksPrinted,
        ordersCompleted: this.ordersCompleted,
        selectedTown: this.selectedTown,
        ownedShops: Array.from(this.ownedShops),
        unlockedCrests: Array.from(this.unlockedCrests),
        tutorialStep: this.tutorialStep,
        activeEvent: this.activeEvent ? { ...this.activeEvent } : null,
        apprentice: { ...this.apprentice },
        victoryReached: this.victoryReached,
        player: { x: this.cameraFocus.x, y: this.cameraFocus.y }
      };
    }
  };

  // src/ui.ts
  var UIController = class {
    sim;
    getScene;
    chosenBook = "pamphlet";
    chosenRun = "small";
    lastDrawerSignature = "";
    // Cached DOM elements
    titleOverlay = document.getElementById("title-overlay");
    hudTop = document.getElementById("hud-top");
    hudMiddle = document.getElementById("hud-middle");
    hudBottom = document.getElementById("hud-bottom");
    statFlorins = document.getElementById("stat-florins");
    statPaper = document.getElementById("stat-paper");
    statInk = document.getElementById("stat-ink");
    statLiteracy = document.getElementById("stat-literacy");
    statAccuracy = document.getElementById("stat-accuracy");
    statYear = document.getElementById("stat-year");
    statBooks = document.getElementById("stat-books");
    statPriceBonus = document.getElementById("stat-price-bonus");
    tutBanner = document.getElementById("tutorial-banner");
    tutTitle = document.getElementById("tut-title");
    tutText = document.getElementById("tut-text");
    eventBanner = document.getElementById("event-banner");
    eventTitle = document.getElementById("event-title");
    eventDesc = document.getElementById("event-desc");
    apprenticeStatus = document.getElementById("apprentice-status");
    apprenticeActions = document.getElementById("apprentice-actions");
    townDrawer = document.getElementById("town-drawer");
    drawerTownName = document.getElementById("drawer-town-name");
    drawerTownDesc = document.getElementById("drawer-town-desc");
    drawerContent = document.getElementById("drawer-content");
    conceptModal = document.getElementById("concept-modal");
    conceptBadge = document.getElementById("concept-badge");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptHistory = document.getElementById("concept-history");
    proofModal = document.getElementById("proof-modal");
    proofTitle = document.getElementById("proof-title");
    proofPrompt = document.getElementById("proof-prompt");
    proofSample = document.getElementById("proof-sample");
    proofOptions = document.getElementById("proof-options");
    proofFeedback = document.getElementById("proof-feedback");
    proofContinueRow = document.getElementById("proof-continue-row");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    victoryModal = document.getElementById("victory-modal");
    victoryBody = document.getElementById("victory-body");
    muteBtn = document.getElementById("btn-mute");
    pendingProofTown = null;
    pendingProofCorrect = false;
    constructor(sim, getScene) {
      this.sim = sim;
      this.getScene = getScene;
      this.bindControls();
      this.bindSimEvents();
      this.render();
    }
    bindControls() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        void gameAudio.initAndUnlock();
        this.sim.startNewGame();
      });
      document.getElementById("btn-skip-tut")?.addEventListener("click", () => {
        this.sim.skipTutorial();
      });
      document.getElementById("btn-close-drawer")?.addEventListener("click", () => {
        this.sim.selectTown(null);
      });
      document.getElementById("btn-grant-break")?.addEventListener("click", () => {
        this.sim.grantApprenticeBreak();
      });
      document.getElementById("btn-nudge-work")?.addEventListener("click", () => {
        this.sim.nudgeApprentice();
      });
      document.getElementById("btn-close-concept")?.addEventListener("click", () => {
        this.conceptModal.classList.add("hidden");
        this.updateModalUiMask();
        this.sim.dismissConceptPopup();
      });
      document.getElementById("btn-proof-done")?.addEventListener("click", () => {
        this.proofModal.classList.add("hidden");
        this.updateModalUiMask();
        if (this.pendingProofTown) {
          this.sim.resolveProofread(this.pendingProofTown, this.pendingProofCorrect);
          this.pendingProofTown = null;
        }
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.openGlossary();
      });
      document.getElementById("btn-close-glossary")?.addEventListener("click", () => {
        this.glossaryModal.classList.add("hidden");
        this.updateModalUiMask();
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = gameAudio.toggleMute();
        this.muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
      });
      document.getElementById("btn-zoom-in")?.addEventListener("click", () => {
        this.getScene()?.zoomBy(0.16);
      });
      document.getElementById("btn-zoom-out")?.addEventListener("click", () => {
        this.getScene()?.zoomBy(-0.16);
      });
      document.getElementById("btn-zoom-fit")?.addEventListener("click", () => {
        this.getScene()?.fitCameraToEurope();
      });
      document.getElementById("btn-continue-endless")?.addEventListener("click", () => {
        this.victoryModal.classList.add("hidden");
        this.sim.continueEndless();
      });
      document.getElementById("btn-play-again")?.addEventListener("click", () => {
        this.victoryModal.classList.add("hidden");
        this.sim.startNewGame();
      });
    }
    bindSimEvents() {
      this.sim.on("stateChanged", () => this.render());
      this.sim.on("conceptPopup", (concept) => this.showConceptPopup(concept));
      this.sim.on(
        "proofreadRequired",
        (townId, puzzle) => this.showProofreadModal(townId, puzzle)
      );
      this.sim.on("victory", () => this.showVictoryModal());
    }
    showConceptPopup(concept) {
      this.conceptBadge.textContent = concept.badge;
      this.conceptTitle.textContent = concept.title;
      this.conceptBody.textContent = concept.body;
      this.conceptHistory.textContent = concept.history;
      this.conceptModal.classList.remove("hidden");
      this.updateModalUiMask();
    }
    showProofreadModal(townId, puzzle) {
      this.pendingProofTown = townId;
      this.pendingProofCorrect = false;
      this.proofTitle.textContent = `Proofread: ${puzzle.regionLabel}`;
      this.proofPrompt.textContent = puzzle.question;
      this.proofSample.textContent = puzzle.originalSentence;
      this.proofFeedback.classList.add("hidden");
      this.proofContinueRow.classList.add("hidden");
      this.proofOptions.innerHTML = "";
      const opts = [...puzzle.options];
      if (puzzle.id.length % 2 === 1) {
        opts.reverse();
      }
      for (const opt of opts) {
        const btn = document.createElement("button");
        btn.className = "btn proof-option-btn";
        btn.textContent = opt.text;
        btn.addEventListener("click", () => {
          this.pendingProofCorrect = opt.correct;
          for (const child of Array.from(this.proofOptions.children)) {
            child.disabled = true;
          }
          btn.classList.add(opt.correct ? "btn-green" : "btn-primary");
          this.proofFeedback.innerHTML = opt.correct ? `<strong>Excellent Proofreading! (+25% Quality Bonus)</strong> ${opt.explanation}` : `<strong>Confusing Dialect Kept:</strong> ${opt.explanation}`;
          this.proofFeedback.classList.remove("hidden");
          this.proofContinueRow.classList.remove("hidden");
        });
        this.proofOptions.appendChild(btn);
      }
      this.proofModal.classList.remove("hidden");
      this.updateModalUiMask();
    }
    openGlossary() {
      this.glossaryList.innerHTML = "";
      const crestSec = document.createElement("div");
      crestSec.className = "glossary-entry";
      crestSec.innerHTML = `<strong>Prestigious Press Marks & Royal Crests</strong>`;
      for (const crest of CRESTS) {
        const unlocked = this.sim.unlockedCrests.has(crest.id);
        const row = document.createElement("div");
        row.style.marginTop = "4px";
        row.innerHTML = `${unlocked ? "\u2705" : "\u{1F512}"} <b>${crest.name}</b> (+${crest.priceBonusPct}% sale prices) \u2014 <i>${crest.requirementText}</i>`;
        crestSec.appendChild(row);
      }
      this.glossaryList.appendChild(crestSec);
      for (const entry of Object.values(CONCEPTS)) {
        const div = document.createElement("div");
        div.className = "glossary-entry";
        div.innerHTML = `<strong>${entry.title}</strong><div>${entry.body}</div><div style="margin-top:4px;color:#2b6b57;">${entry.history}</div>`;
        this.glossaryList.appendChild(div);
      }
      this.glossaryModal.classList.remove("hidden");
      this.updateModalUiMask();
    }
    showVictoryModal() {
      this.victoryBody.innerHTML = `
      By <strong>${this.sim.year}</strong>, your printing network across
      <strong>${this.sim.ownedShops.size} European trade towns</strong> put
      <strong>${this.sim.booksPrinted.toLocaleString()}</strong> books into circulation,
      reaching <strong>100% Vernacular Literacy</strong> and
      <strong>100% Scientific Diagram Accuracy</strong>!
    `;
      this.victoryModal.classList.remove("hidden");
      this.updateModalUiMask();
    }
    updateModalUiMask() {
      const anyModalOpen = !this.conceptModal.classList.contains("hidden") || !this.proofModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden") || !this.victoryModal.classList.contains("hidden");
      const uiRoot = document.getElementById("ui-root");
      if (uiRoot) {
        uiRoot.style.visibility = anyModalOpen ? "hidden" : "visible";
      }
    }
    render() {
      const isTitle = this.sim.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudTop.classList.toggle("hidden", isTitle);
      this.hudMiddle.classList.toggle("hidden", isTitle);
      this.hudBottom.classList.toggle("hidden", isTitle);
      this.updateModalUiMask();
      if (isTitle) return;
      this.statFlorins.textContent = `${Math.floor(this.sim.florins)}`;
      this.statPaper.textContent = `${this.sim.paper}`;
      this.statInk.textContent = `${this.sim.ink}`;
      this.statLiteracy.textContent = `${Math.round(this.sim.literacy)}%`;
      this.statAccuracy.textContent = `${Math.round(this.sim.accuracy)}%`;
      this.statYear.textContent = `${this.sim.year}`;
      this.statBooks.textContent = this.sim.booksPrinted.toLocaleString();
      const bonusPct = Math.round((this.sim.getPriceBonusMultiplier() - 1) * 100);
      this.statPriceBonus.textContent = bonusPct > 0 ? `Crest Bonus: +${bonusPct}% Prices` : "";
      for (const crest of CRESTS) {
        const el = document.getElementById(`crest-${crest.id}`);
        if (el) {
          el.classList.toggle("unlocked", this.sim.unlockedCrests.has(crest.id));
        }
      }
      if (this.sim.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[this.sim.tutorialStep];
        this.tutTitle.textContent = step.title;
        this.tutText.textContent = step.text;
        this.tutBanner.classList.remove("hidden");
      } else {
        this.tutBanner.classList.add("hidden");
      }
      if (this.sim.activeEvent) {
        this.eventTitle.textContent = `\u26A0 ${this.sim.activeEvent.title} (${Math.ceil(
          this.sim.activeEvent.timeRemainingSec
        )}s)`;
        this.eventDesc.textContent = this.sim.activeEvent.description;
        this.eventBanner.classList.remove("hidden");
      } else {
        this.eventBanner.classList.add("hidden");
      }
      const app = this.sim.apprentice;
      if (app.status === "needs_break") {
        this.apprenticeStatus.textContent = "Requesting a quick Book Break!";
        this.apprenticeStatus.className = "apprentice-status break-needed";
        this.apprenticeActions.classList.remove("hidden");
      } else if (app.status === "resting") {
        this.apprenticeStatus.textContent = `Reading quietly (${Math.ceil(app.restTimerSec)}s)\u2026`;
        this.apprenticeStatus.className = "apprentice-status";
        this.apprenticeActions.classList.add("hidden");
      } else {
        const pct = Math.round((app.speedMultiplier - 1) * 100);
        this.apprenticeStatus.textContent = `Typesetting Boost: +${pct}%`;
        this.apprenticeStatus.className = "apprentice-status";
        this.apprenticeActions.classList.add("hidden");
      }
      this.renderTownDrawer();
    }
    renderTownDrawer() {
      const townId = this.sim.selectedTown;
      if (!townId) {
        this.townDrawer.classList.add("hidden");
        this.lastDrawerSignature = "";
        return;
      }
      this.townDrawer.classList.remove("hidden");
      const town = TOWNS[townId];
      const owned = this.sim.ownedShops.has(townId);
      const job = this.sim.activeJobs.get(townId);
      const localStock = this.sim.readyStock.filter((s) => s.townId === townId);
      const paperInfo = this.sim.getTownPaperPrice(townId);
      const inkInfo = this.sim.getTownInkPrice(townId);
      const sig = JSON.stringify({
        townId,
        owned,
        florins: Math.floor(this.sim.florins),
        paper: this.sim.paper,
        ink: this.sim.ink,
        chosenBook: this.chosenBook,
        chosenRun: this.chosenRun,
        jobProg: job ? Math.floor(job.progress * 20) : -1,
        stockIds: localStock.map((s) => s.id),
        orders: this.sim.orders.map((o) => `${o.id}:${o.urgent}`),
        ev: this.sim.activeEvent?.id ?? "",
        crests: this.sim.unlockedCrests.size
      });
      if (sig === this.lastDrawerSignature) return;
      this.lastDrawerSignature = sig;
      this.drawerTownName.textContent = `${town.name}${owned ? " \xB7 Print Shop" : ""}`;
      this.drawerTownDesc.textContent = `${town.region} \xB7 ${town.specialty}`;
      const root = document.createElement("div");
      root.style.display = "flex";
      root.style.flexDirection = "column";
      root.style.gap = "9px";
      const marketSec = document.createElement("div");
      marketSec.className = "drawer-section";
      marketSec.innerHTML = `<div class="section-heading"><span>Local Supply Market</span><span>${owned ? "Instant" : "Via Caravan"}</span></div>`;
      const grid = document.createElement("div");
      grid.className = "market-grid";
      const paperCard = document.createElement("div");
      paperCard.className = "market-card";
      paperCard.innerHTML = `
      <div><strong>\u{1F4DC} Rag Paper (10)</strong></div>
      <div class="price-tag ${paperInfo.surcharge ? "shortage" : ""}">
        ${paperInfo.blocked ? "MILL ON STRIKE" : `${paperInfo.price} Florins`}
      </div>
    `;
      const buyPaperBtn = document.createElement("button");
      buyPaperBtn.className = "btn";
      buyPaperBtn.textContent = owned ? "Buy +10 Paper" : "Import +10 Paper";
      buyPaperBtn.disabled = paperInfo.blocked || this.sim.florins < paperInfo.price;
      buyPaperBtn.addEventListener("click", () => this.sim.buySupply(townId, "paper", 10));
      paperCard.appendChild(buyPaperBtn);
      const inkCard = document.createElement("div");
      inkCard.className = "market-card";
      inkCard.innerHTML = `
      <div><strong>\u{1F58B}\uFE0F Lampblack Ink (10)</strong></div>
      <div class="price-tag ${inkInfo.surcharge ? "shortage" : ""}">
        ${inkInfo.price} Florins${inkInfo.surcharge ? " (SHORTAGE)" : ""}
      </div>
    `;
      const buyInkBtn = document.createElement("button");
      buyInkBtn.className = "btn";
      buyInkBtn.textContent = owned ? "Buy +10 Ink" : "Import +10 Ink";
      buyInkBtn.disabled = this.sim.florins < inkInfo.price;
      buyInkBtn.addEventListener("click", () => this.sim.buySupply(townId, "ink", 10));
      inkCard.appendChild(buyInkBtn);
      grid.append(paperCard, inkCard);
      marketSec.appendChild(grid);
      root.appendChild(marketSec);
      if (!owned) {
        const expandSec = document.createElement("div");
        expandSec.className = "drawer-section";
        expandSec.innerHTML = `
        <div class="section-heading"><span>Expand Your Network</span><span>${town.shopCost} Fl</span></div>
        <div style="font-size:13px;color:var(--ink-muted);margin-bottom:8px;">
          Open a local wooden screw press in <strong>${town.name}</strong> to print directly here, access local supply prices instantly, and multiply literacy growth across Europe!
        </div>
      `;
        const openBtn = document.createElement("button");
        openBtn.className = "btn btn-gold";
        openBtn.style.width = "100%";
        openBtn.textContent = `Establish Print Shop (${town.shopCost} Florins)`;
        openBtn.disabled = this.sim.florins < town.shopCost;
        openBtn.addEventListener("click", () => this.sim.establishPrintShop(townId));
        expandSec.appendChild(openBtn);
        root.appendChild(expandSec);
      } else {
        const pressSec = document.createElement("div");
        pressSec.className = "drawer-section";
        pressSec.innerHTML = `<div class="section-heading"><span>Screw Printing Press</span><span>${job ? "Pressing\u2026" : "Idle"}</span></div>`;
        if (job) {
          const bCfg = BOOK_TYPES[job.bookType];
          const rCfg = RUN_SIZES[job.runSize];
          const pct = Math.round(job.progress * 100);
          pressSec.innerHTML += `
          <div style="font-size:13.5px;font-weight:700;">${bCfg.icon} ${rCfg.name}: ${rCfg.copies} ${bCfg.name}s (${pct}%)</div>
          <div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
          <div style="font-size:12px;color:var(--ink-muted);">Lukas is typesetting at ${Math.round(this.sim.apprentice.speedMultiplier * 100)}% speed.</div>
        `;
        } else {
          const bookRow = document.createElement("div");
          bookRow.className = "selector-row";
          for (const b of Object.values(BOOK_TYPES)) {
            const chip = document.createElement("button");
            chip.className = `chip-btn ${this.chosenBook === b.id ? "active" : ""}`;
            chip.textContent = `${b.icon} ${b.shortName}`;
            chip.addEventListener("click", () => {
              this.chosenBook = b.id;
              this.lastDrawerSignature = "";
              this.renderTownDrawer();
            });
            bookRow.appendChild(chip);
          }
          pressSec.appendChild(bookRow);
          const runRow = document.createElement("div");
          runRow.className = "selector-row";
          for (const r of Object.values(RUN_SIZES)) {
            const chip = document.createElement("button");
            chip.className = `chip-btn ${this.chosenRun === r.id ? "active" : ""}`;
            chip.innerHTML = `${r.name}<br><span style="font-size:11px;font-weight:400;">${r.copies} copies</span>`;
            chip.addEventListener("click", () => {
              this.chosenRun = r.id;
              this.lastDrawerSignature = "";
              this.renderTownDrawer();
            });
            runRow.appendChild(chip);
          }
          pressSec.appendChild(runRow);
          const costs = this.sim.getRunCosts(this.chosenRun);
          const rCfg = RUN_SIZES[this.chosenRun];
          const bCfg = BOOK_TYPES[this.chosenBook];
          const estMaterialFlorins = costs.paper * 1.2 + costs.ink * 1.2 + costs.upkeep;
          const unitCost = (estMaterialFlorins / rCfg.copies).toFixed(2);
          const estRevenue = Math.round(
            bCfg.basePricePerBatch * rCfg.revenueMultiplier * this.sim.getPriceBonusMultiplier()
          );
          const ecoBox = document.createElement("div");
          ecoBox.className = "economics-box";
          ecoBox.innerHTML = `
          <div><strong>Costs:</strong> ${costs.paper} Paper \xB7 ${costs.ink} Ink \xB7 ${costs.upkeep} Fl alloy upkeep</div>
          <div><strong>Unit Economics:</strong> ~${unitCost} Fl/book \xB7 Est. Sale: <strong>${estRevenue}+ Fl</strong> \xB7 Impact: <strong>${rCfg.impactMultiplier}\xD7</strong></div>
        `;
          pressSec.appendChild(ecoBox);
          const canAfford = this.sim.paper >= costs.paper && this.sim.ink >= costs.ink && this.sim.florins >= costs.upkeep;
          const startBtn = document.createElement("button");
          startBtn.className = "btn btn-primary";
          startBtn.style.width = "100%";
          startBtn.textContent = canAfford ? `Start Print Run (${rCfg.copies} ${bCfg.shortName}s)` : "Need More Paper, Ink, or Florins";
          startBtn.disabled = !canAfford;
          startBtn.addEventListener(
            "click",
            () => this.sim.startPrintRun(townId, this.chosenBook, this.chosenRun)
          );
          pressSec.appendChild(startBtn);
        }
        root.appendChild(pressSec);
        if (localStock.length > 0) {
          const shipSec = document.createElement("div");
          shipSec.className = "drawer-section";
          shipSec.innerHTML = `<div class="section-heading"><span>Ready Books to Ship</span><span>${localStock.length} batch${localStock.length > 1 ? "es" : ""}</span></div>`;
          for (const stk of localStock) {
            const bCfg = BOOK_TYPES[stk.bookType];
            const item = document.createElement("div");
            item.style.marginBottom = "8px";
            item.innerHTML = `<div style="font-size:13.5px;font-weight:700;margin-bottom:4px;">${bCfg.icon} ${stk.copies} ${bCfg.name}s${stk.qualityBonus > 1 ? " \u2728" : ""}</div>`;
            const btnWrap = document.createElement("div");
            btnWrap.style.display = "flex";
            btnWrap.style.flexWrap = "wrap";
            btnWrap.style.gap = "5px";
            const matchingOrders = this.sim.orders.filter(
              (o) => o.bookType === stk.bookType && o.townId !== townId
            );
            const shownTowns = /* @__PURE__ */ new Set();
            for (const ord of matchingOrders) {
              shownTowns.add(ord.townId);
              const btn = document.createElement("button");
              btn.className = ord.urgent ? "btn btn-primary" : "btn btn-green";
              btn.style.fontSize = "12.5px";
              btn.textContent = `Ship -> ${TOWNS[ord.townId].name} (+${ord.bonusFlorins} Fl Order)`;
              btn.addEventListener(
                "click",
                () => this.sim.shipStock(stk.id, ord.townId, ord.id)
              );
              btnWrap.appendChild(btn);
            }
            for (const other of Object.values(TOWNS)) {
              if (other.id === townId || shownTowns.has(other.id)) continue;
              if (btnWrap.children.length >= 3) break;
              const btn = document.createElement("button");
              btn.className = "btn";
              btn.style.fontSize = "12.5px";
              btn.textContent = `Ship -> ${other.name}`;
              btn.addEventListener("click", () => this.sim.shipStock(stk.id, other.id));
              btnWrap.appendChild(btn);
            }
            item.appendChild(btnWrap);
            shipSec.appendChild(item);
          }
          root.appendChild(shipSec);
        }
      }
      const ordSec = document.createElement("div");
      ordSec.className = "drawer-section";
      ordSec.innerHTML = `<div class="section-heading"><span>Active Book Orders</span><span>${this.sim.orders.length} open</span></div>`;
      if (this.sim.orders.length === 0) {
        ordSec.innerHTML += `<div style="font-size:13px;color:var(--ink-muted);">New orders arriving from merchants soon\u2026</div>`;
      } else {
        for (const ord of this.sim.orders) {
          const bCfg = BOOK_TYPES[ord.bookType];
          const row = document.createElement("div");
          row.className = "order-item";
          row.innerHTML = `
          <span>${ord.urgent ? "\u{1F525} " : ""}${bCfg.icon} <strong>${TOWNS[ord.townId].name}</strong> wants ${bCfg.name}</span>
          <span style="font-weight:700;color:${ord.urgent ? "var(--wax-red)" : "var(--verdigris)"};">+${ord.bonusFlorins} Fl</span>
        `;
          ordSec.appendChild(row);
        }
      }
      root.appendChild(ordSec);
      this.drawerContent.innerHTML = "";
      this.drawerContent.appendChild(root);
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new GameSimulation();
    const mapScene = new MapScene();
    mapScene.setSimulation(sim);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#cbb68f",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [mapScene]
    };
    const game = new import_phaser2.default.Game(config);
    new UIController(sim, () => {
      return game.scene.getScene("MapScene") ?? null;
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame() {
        sim.startNewGame();
      },
      selectTown(id) {
        sim.selectTown(id);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU5jRUJmNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvTWFwU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTWFwU2NlbmUgfSBmcm9tICcuL01hcFNjZW5lJztcbmltcG9ydCB7IEdhbWVTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHR5cGUgeyBUb3duSWQgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3Igb2ZmbGluZSBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMgdG93biBuYW1lcGxhdGVzXG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBHYW1lU2ltdWxhdGlvbigpO1xuICBjb25zdCBtYXBTY2VuZSA9IG5ldyBNYXBTY2VuZSgpO1xuICBtYXBTY2VuZS5zZXRTaW11bGF0aW9uKHNpbSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjY2JiNjhmJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW21hcFNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgbmV3IFVJQ29udHJvbGxlcihzaW0sICgpID0+IHtcbiAgICByZXR1cm4gKGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ01hcFNjZW5lJykgYXMgTWFwU2NlbmUgfCBudWxsKSA/PyBudWxsO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9wbGF5dGVzdCBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNpbS5zdGFydE5ld0dhbWUoKTtcbiAgICB9LFxuICAgIHNlbGVjdFRvd24oaWQ6IFRvd25JZCkge1xuICAgICAgc2ltLnNlbGVjdFRvd24oaWQpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE1BUF9IRUlHSFQsIE1BUF9XSURUSCwgVE9XTl9MSVNULCBUT1dOUywgVFJBREVfUk9VVEVTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgR2FtZVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBGbG9hdGluZ1RvYXN0LCBUb3duSWQgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFRvd25Ob2RlVmlzdWFsIHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICB0b3duU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNob3BCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzZWxlY3Rpb25SaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwdWxzZVJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIG9yZGVyQmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgb3JkZXJCYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBldmVudEJhZGdlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGV2ZW50QmFkZ2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJvZ3Jlc3NCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJvZ3Jlc3NGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xufVxuXG5leHBvcnQgY2xhc3MgTWFwU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IEdhbWVTaW11bGF0aW9uO1xuICBwcml2YXRlIHJvdXRlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdG93blZpc3VhbHMgPSBuZXcgTWFwPFRvd25JZCwgVG93bk5vZGVWaXN1YWw+KCk7XG4gIHByaXZhdGUgd2Fnb25TcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcblxuICBwcml2YXRlIG1pblpvb20gPSAwLjQ1O1xuICBwcml2YXRlIG1heFpvb20gPSAxLjY1O1xuICBwcml2YXRlIGJhc2VGaXRab29tID0gMC44O1xuICBwcml2YXRlIGRyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgY2FtU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFkgPSAwO1xuICBwcml2YXRlIHBvaW50ZXJNb3ZlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgYm91bmRPblJlc2l6ZT86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZE9uVG9hc3Q/OiAodG9hc3Q6IEZsb2F0aW5nVG9hc3QpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRPblN0YXRlPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBjdXJzb3JzPzogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUgd2FzZD86IFJlY29yZDwnVycgfCAnQScgfCAnUycgfCAnRCcsIFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk+O1xuICBwcml2YXRlIGNhbWVyYU5vcm1Qb3MgPSB7IHg6IDAuNSwgeTogMC41IH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdNYXBTY2VuZScgfSk7XG4gIH1cblxuICBzZXRTaW11bGF0aW9uKHNpbTogR2FtZVNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdldXJvcGVfbWFwJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ldXJvcGVfbWFwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndG93bl9tYXJrZXInLCAnYXNzZXRzL3Nwcml0ZXMvdG93bl9tYXJrZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcmludF9zaG9wJywgJ2Fzc2V0cy9zcHJpdGVzL3ByaW50X3Nob3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdib29rX3dhZ29uJywgJ2Fzc2V0cy9zcHJpdGVzL2Jvb2tfd2Fnb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnb2xkZW5fcHJlc3NfbWFyaycsICdhc3NldHMvc3ByaXRlcy9nb2xkZW5fcHJlc3NfbWFyay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JveWFsX2NyZXN0JywgJ2Fzc2V0cy9zcHJpdGVzL3JveWFsX2NyZXN0LnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMudG93blZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLndhZ29uU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdTdGFydFggPSAwO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IDA7XG4gICAgdGhpcy5jYW1TdGFydFggPSAwO1xuICAgIHRoaXMuY2FtU3RhcnRZID0gMDtcbiAgICB0aGlzLnBvaW50ZXJNb3ZlZCA9IGZhbHNlO1xuXG4gICAgLy8gRnVsbCB3b29kY3V0IEV1cm9wZWFuIG1hcFxuICAgIGNvbnN0IG1hcEltZyA9IHRoaXMuYWRkLmltYWdlKE1BUF9XSURUSCAvIDIsIE1BUF9IRUlHSFQgLyAyLCAnZXVyb3BlX21hcCcpO1xuICAgIG1hcEltZy5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSBkZWNvcmF0aXZlIGJyYXNzIGJvcmRlciBmcmFtaW5nIHRoZSBtYXBcbiAgICBjb25zdCBib3JkZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIGJvcmRlckdmeC5saW5lU3R5bGUoOCwgMHg3NTUxMTcsIDAuNzUpO1xuICAgIGJvcmRlckdmeC5zdHJva2VSZWN0KDgsIDgsIE1BUF9XSURUSCAtIDE2LCBNQVBfSEVJR0hUIC0gMTYpO1xuICAgIGJvcmRlckdmeC5saW5lU3R5bGUoMiwgMHgyMzE5MTAsIDAuNTUpO1xuICAgIGJvcmRlckdmeC5zdHJva2VSZWN0KDE4LCAxOCwgTUFQX1dJRFRIIC0gMzYsIE1BUF9IRUlHSFQgLSAzNik7XG5cbiAgICAvLyBUcmFkZSByb3V0ZXMgbGF5ZXJcbiAgICB0aGlzLnJvdXRlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZHJhd1RyYWRlUm91dGVzKCk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSB0b3duIG5vZGVzXG4gICAgZm9yIChjb25zdCB0b3duIG9mIFRPV05fTElTVCkge1xuICAgICAgY29uc3QgdHggPSB0b3duLm54ICogTUFQX1dJRFRIO1xuICAgICAgY29uc3QgdHkgPSB0b3duLm55ICogTUFQX0hFSUdIVDtcblxuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHR4LCB0eSkuc2V0RGVwdGgoMTApO1xuXG4gICAgICAvLyBTb2Z0IHBhcmNobWVudCBoYWxvIGJlaGluZCBpY29uIGZvciBmaWd1cmUtZ3JvdW5kIGNvbnRyYXN0XG4gICAgICBjb25zdCBoYWxvID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDU2LCAweGY2ZWNkNSwgMC43Mik7XG4gICAgICBoYWxvLnNldFN0cm9rZVN0eWxlKDIuNSwgMHg3NTUxMTcsIDAuOSk7XG5cbiAgICAgIGNvbnN0IHB1bHNlUmluZyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA2MiwgMHhiOTNhMmYsIDApO1xuICAgICAgcHVsc2VSaW5nLnNldFN0cm9rZVN0eWxlKDQsIDB4YjkzYTJmLCAwLjg1KTtcbiAgICAgIHB1bHNlUmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29uc3Qgc2VsZWN0aW9uUmluZyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA2NiwgMHhlMGI5NjAsIDAuMTgpO1xuICAgICAgc2VsZWN0aW9uUmluZy5zZXRTdHJva2VTdHlsZSg0LCAweGUwYjk2MCwgMSk7XG4gICAgICBzZWxlY3Rpb25SaW5nLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCB0b3duU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTQsICd0b3duX21hcmtlcicpLnNldFNjYWxlKDAuMzYpO1xuICAgICAgY29uc3Qgc2hvcEJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDM0LCAtMzAsICdwcmludF9zaG9wJylcbiAgICAgICAgLnNldFNjYWxlKDAuMjQpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgLy8gV29vZGN1dCBwYXJjaG1lbnQgbmFtZXBsYXRlXG4gICAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCA1MiwgMTM0LCAzMCwgMHhmNmVjZDUsIDAuOTUpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDc1NTExNywgMSk7XG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCA1MiwgdG93bi5uYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ01lZGlldmFsU2hhcnAsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzIzMTkxMCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgLy8gQWN0aXZlIG9yZGVyIGluZGljYXRvciBiYWRnZSAodG9wLWxlZnQgb2YgdG93bilcbiAgICAgIGNvbnN0IG9yZGVyQmFkZ2VCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoLTQwLCAtMzQsIDE3LCAweDJiNmI1NywgMSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjZlY2Q1LCAxKVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCBvcmRlckJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KC00MCwgLTM0LCAnIScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIC8vIFN1cHBseSBldmVudCB3YXJuaW5nIGJhZGdlICh0b3AtcmlnaHQgbG93ZXIpXG4gICAgICBjb25zdCBldmVudEJhZGdlQmcgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKDQ0LCAxMiwgMTYsIDB4OWMyYjIyLCAxKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmNmVjZDUsIDEpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGV2ZW50QmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoNDQsIDEyLCAnXHUyNkEwJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmNmU2JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgLy8gUHJpbnQgam9iIHByb2dyZXNzIGJhciB1bmRlciBuYW1lcGxhdGVcbiAgICAgIGNvbnN0IHByb2dyZXNzQmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDc0LCAxMTAsIDEwLCAweDIzMTkxMCwgMC44KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGUwYjk2MCwgMSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgcHJvZ3Jlc3NGaWxsID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgtNTMsIDc0LCAwLCA3LCAweGUwYjk2MCwgMSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29udGFpbmVyLmFkZChbXG4gICAgICAgIHNlbGVjdGlvblJpbmcsXG4gICAgICAgIHB1bHNlUmluZyxcbiAgICAgICAgaGFsbyxcbiAgICAgICAgdG93blNwcml0ZSxcbiAgICAgICAgc2hvcEJhZGdlLFxuICAgICAgICBsYWJlbEJnLFxuICAgICAgICBsYWJlbFRleHQsXG4gICAgICAgIG9yZGVyQmFkZ2VCZyxcbiAgICAgICAgb3JkZXJCYWRnZVRleHQsXG4gICAgICAgIGV2ZW50QmFkZ2VCZyxcbiAgICAgICAgZXZlbnRCYWRnZVRleHQsXG4gICAgICAgIHByb2dyZXNzQmcsXG4gICAgICAgIHByb2dyZXNzRmlsbCxcbiAgICAgIF0pO1xuXG4gICAgICAvLyBHZW5lcm91cyBjaXJjdWxhciBoaXQgem9uZSBmb3IgY29tZm9ydGFibGUgZGVza3RvcCAmIG1vYmlsZSB0YXBwaW5nXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZSgwLCA2LCA3NCwgMHgwMDAwMDAsIDApXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBjb250YWluZXIuYWRkKGhpdFpvbmUpO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5wb2ludGVyTW92ZWQgJiYgdGhpcy5zaW0/LnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5zaW0uc2VsZWN0VG93bih0b3duLmlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudG93blZpc3VhbHMuc2V0KHRvd24uaWQsIHtcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICB0b3duU3ByaXRlLFxuICAgICAgICBzaG9wQmFkZ2UsXG4gICAgICAgIHNlbGVjdGlvblJpbmcsXG4gICAgICAgIHB1bHNlUmluZyxcbiAgICAgICAgb3JkZXJCYWRnZUJnLFxuICAgICAgICBvcmRlckJhZGdlVGV4dCxcbiAgICAgICAgZXZlbnRCYWRnZUJnLFxuICAgICAgICBldmVudEJhZGdlVGV4dCxcbiAgICAgICAgcHJvZ3Jlc3NCZyxcbiAgICAgICAgcHJvZ3Jlc3NGaWxsLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2FtZXJhIGJvdW5kcyAmIHJlc3BvbnNpdmUgZnJhbWluZ1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJvdW5kcygwLCAwLCBNQVBfV0lEVEgsIE1BUF9IRUlHSFQpO1xuICAgIHRoaXMuZml0Q2FtZXJhVG9FdXJvcGUoKTtcblxuICAgIC8vIFBvaW50ZXIgcGFuICYgd2hlZWwgem9vbVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMucG9pbnRlck1vdmVkID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmNhbVN0YXJ0WCA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFg7XG4gICAgICB0aGlzLmNhbVN0YXJ0WSA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nKSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5kcmFnU3RhcnRZO1xuICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgICAgdGhpcy5wb2ludGVyTW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucG9pbnRlck1vdmVkKSB7XG4gICAgICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgICAgICBjYW0uc2Nyb2xsWCA9IHRoaXMuY2FtU3RhcnRYIC0gZHggLyBjYW0uem9vbTtcbiAgICAgICAgY2FtLnNjcm9sbFkgPSB0aGlzLmNhbVN0YXJ0WSAtIGR5IC8gY2FtLnpvb207XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdnaW5nID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKFxuICAgICAgJ3doZWVsJyxcbiAgICAgIChcbiAgICAgICAgX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLFxuICAgICAgICBfZ286IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10sXG4gICAgICAgIF9keDogbnVtYmVyLFxuICAgICAgICBkeTogbnVtYmVyXG4gICAgICApID0+IHtcbiAgICAgICAgdGhpcy56b29tQnkoZHkgPiAwID8gLTAuMSA6IDAuMSk7XG4gICAgICB9XG4gICAgKTtcblxuICAgIC8vIEtleWJvYXJkIHBhbiAoV0FTRCAvIEFycm93IGtleXMpICYgU3BhY2UvRW50ZXIgdG8gb3BlbiBNYWluelxuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMud2FzZCA9IHtcbiAgICAgICAgVzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgfTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbT8uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLnBhdXNlZCkge1xuICAgICAgICAgIHRoaXMuc2ltLnNlbGVjdFRvd24odGhpcy5zaW0uc2VsZWN0ZWRUb3duID8gbnVsbCA6ICdtYWlueicpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBSZXNpemUgbGlzdGVuZXIgKGNsZWFuZWQgdXAgb24gc2h1dGRvd24pXG4gICAgdGhpcy5ib3VuZE9uUmVzaXplID0gKCkgPT4ge1xuICAgICAgdGhpcy5maXRDYW1lcmFUb0V1cm9wZSgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZE9uUmVzaXplKTtcblxuICAgIC8vIFNpbXVsYXRpb24gZXZlbnRzXG4gICAgdGhpcy5ib3VuZE9uVG9hc3QgPSAodG9hc3Q6IEZsb2F0aW5nVG9hc3QpID0+IHRoaXMuc3Bhd25GbG9hdGluZ1RvYXN0KHRvYXN0KTtcbiAgICB0aGlzLmJvdW5kT25TdGF0ZSA9ICgpID0+IHRoaXMuc3luY1Rvd25WaXN1YWxzKCk7XG4gICAgdGhpcy5zaW0ub24oJ3RvYXN0JywgdGhpcy5ib3VuZE9uVG9hc3QpO1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmJvdW5kT25TdGF0ZSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kT25SZXNpemUpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kT25SZXNpemUpO1xuICAgICAgaWYgKHRoaXMuYm91bmRPblRvYXN0KSB0aGlzLnNpbS5vZmYoJ3RvYXN0JywgdGhpcy5ib3VuZE9uVG9hc3QpO1xuICAgICAgaWYgKHRoaXMuYm91bmRPblN0YXRlKSB0aGlzLnNpbS5vZmYoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuYm91bmRPblN0YXRlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY1Rvd25WaXN1YWxzKCk7XG4gIH1cblxuICBmaXRDYW1lcmFUb0V1cm9wZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXM/Lm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQ7XG5cbiAgICAvLyBGcmFtZSB0aGUgY2VudHJhbCBFdXJvcGVhbiB0b3duIGNsdXN0ZXIgKHg6IDAuMjQuLjAuNzIsIHk6IDAuMjAuLjAuODgpXG4gICAgY29uc3QgY2x1c3RlclcgPSBNQVBfV0lEVEggKiAodncgPj0gODIwID8gMC42NCA6IDAuNTYpO1xuICAgIGNvbnN0IGNsdXN0ZXJIID0gTUFQX0hFSUdIVCAqIDAuNzY7XG4gICAgY29uc3Qgem9vbVggPSB2dyAvIGNsdXN0ZXJXO1xuICAgIGNvbnN0IHpvb21ZID0gdmggLyBjbHVzdGVySDtcbiAgICB0aGlzLmJhc2VGaXRab29tID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4oem9vbVgsIHpvb21ZKSAqIDAuOTIsIDAuNDUsIDEuMzUpO1xuICAgIHRoaXMubWluWm9vbSA9IE1hdGgubWF4KDAuNDIsIE1hdGgubWF4KHZ3IC8gTUFQX1dJRFRILCB2aCAvIE1BUF9IRUlHSFQpKTtcblxuICAgIGNhbS5zZXRab29tKE1hdGgubWF4KHRoaXMuYmFzZUZpdFpvb20sIHRoaXMubWluWm9vbSkpO1xuICAgIGNhbS5jZW50ZXJPbihNQVBfV0lEVEggKiAodncgPj0gODIwID8gMC41MyA6IDAuNDgpLCBNQVBfSEVJR0hUICogMC41Myk7XG4gIH1cblxuICB6b29tQnkoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcz8ubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHQgPSBQaGFzZXIuTWF0aC5DbGFtcChjYW0uem9vbSArIGRlbHRhLCB0aGlzLm1pblpvb20sIHRoaXMubWF4Wm9vbSk7XG4gICAgY2FtLnNldFpvb20obmV4dCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmFkZVJvdXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yb3V0ZUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgW2FJZCwgYklkXSBvZiBUUkFERV9ST1VURVMpIHtcbiAgICAgIGNvbnN0IGEgPSBUT1dOU1thSWRdO1xuICAgICAgY29uc3QgYiA9IFRPV05TW2JJZF07XG4gICAgICBjb25zdCBheCA9IGEubnggKiBNQVBfV0lEVEg7XG4gICAgICBjb25zdCBheSA9IGEubnkgKiBNQVBfSEVJR0hUO1xuICAgICAgY29uc3QgYnggPSBiLm54ICogTUFQX1dJRFRIO1xuICAgICAgY29uc3QgYnkgPSBiLm55ICogTUFQX0hFSUdIVDtcblxuICAgICAgLy8gU3VidGxlIGN1cnZlZCB3b29kY3V0IHJvYWQgdXNpbmcgbWlkcG9pbnQgb2Zmc2V0XG4gICAgICBjb25zdCBteCA9IChheCArIGJ4KSAvIDIgKyAoYnkgLSBheSkgKiAwLjA4O1xuICAgICAgY29uc3QgbXkgPSAoYXkgKyBieSkgLyAyIC0gKGJ4IC0gYXgpICogMC4wODtcbiAgICAgIGNvbnN0IGN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuUXVhZHJhdGljQmV6aWVyKFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihheCwgYXkpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihteCwgbXkpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihieCwgYnkpXG4gICAgICApO1xuXG4gICAgICAvLyBXYXJtIGJyYXNzIG91dGVyIHN0cm9rZVxuICAgICAgZy5saW5lU3R5bGUoNiwgMHhkNGI5ODYsIDAuNjUpO1xuICAgICAgY3VydmUuZHJhdyhnLCAyNCk7XG5cbiAgICAgIC8vIERhc2hlZCB3b29kY3V0IGluayByb2FkXG4gICAgICBjb25zdCBwdHMgPSBjdXJ2ZS5nZXRTcGFjZWRQb2ludHMoMjYpO1xuICAgICAgZy5saW5lU3R5bGUoMywgMHgzYjI4MTcsIDAuODUpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSArPSAyKSB7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICAgIGcubGluZVRvKHB0c1tpICsgMV0ueCwgcHRzW2kgKyAxXS55KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVG93blZpc3VhbHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuXG4gICAgZm9yIChjb25zdCB0b3duIG9mIFRPV05fTElTVCkge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy50b3duVmlzdWFscy5nZXQodG93bi5pZCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG5cbiAgICAgIGNvbnN0IG93bmVkID0gdGhpcy5zaW0ub3duZWRTaG9wcy5oYXModG93bi5pZCk7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuc2ltLnNlbGVjdGVkVG93biA9PT0gdG93bi5pZDtcbiAgICAgIGNvbnN0IGpvYiA9IHRoaXMuc2ltLmFjdGl2ZUpvYnMuZ2V0KHRvd24uaWQpO1xuICAgICAgY29uc3QgaGFzT3JkZXIgPSB0aGlzLnNpbS5vcmRlcnMuc29tZSgobykgPT4gby50b3duSWQgPT09IHRvd24uaWQpO1xuICAgICAgY29uc3QgaGFzVXJnZW50ID0gdGhpcy5zaW0ub3JkZXJzLnNvbWUoKG8pID0+IG8udG93bklkID09PSB0b3duLmlkICYmIG8udXJnZW50KTtcbiAgICAgIGNvbnN0IGhhc0V2ZW50ID0gdGhpcy5zaW0uYWN0aXZlRXZlbnQ/LmFmZmVjdGVkVG93biA9PT0gdG93bi5pZDtcbiAgICAgIGNvbnN0IHR1dEhpZ2hsaWdodCA9IHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiB0b3duLmlkID09PSAnbWFpbnonO1xuXG4gICAgICB2aXMuc2hvcEJhZGdlLnNldFZpc2libGUob3duZWQpO1xuICAgICAgdmlzLnNlbGVjdGlvblJpbmcuc2V0VmlzaWJsZShzZWxlY3RlZCk7XG4gICAgICB2aXMucHVsc2VSaW5nLnNldFZpc2libGUodHV0SGlnaGxpZ2h0IHx8IGhhc1VyZ2VudCk7XG5cbiAgICAgIHZpcy5vcmRlckJhZGdlQmcuc2V0VmlzaWJsZShoYXNPcmRlcik7XG4gICAgICB2aXMub3JkZXJCYWRnZVRleHQuc2V0VmlzaWJsZShoYXNPcmRlcik7XG4gICAgICBpZiAoaGFzT3JkZXIpIHtcbiAgICAgICAgdmlzLm9yZGVyQmFkZ2VCZy5zZXRGaWxsU3R5bGUoaGFzVXJnZW50ID8gMHhiOTNhMmYgOiAweDJiNmI1NywgMSk7XG4gICAgICAgIHZpcy5vcmRlckJhZGdlVGV4dC5zZXRUZXh0KGhhc1VyZ2VudCA/ICchJyA6ICdcdTI2MDUnKTtcbiAgICAgIH1cblxuICAgICAgdmlzLmV2ZW50QmFkZ2VCZy5zZXRWaXNpYmxlKGhhc0V2ZW50KTtcbiAgICAgIHZpcy5ldmVudEJhZGdlVGV4dC5zZXRWaXNpYmxlKGhhc0V2ZW50KTtcblxuICAgICAgaWYgKGpvYikge1xuICAgICAgICB2aXMucHJvZ3Jlc3NCZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB2aXMucHJvZ3Jlc3NGaWxsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHZpcy5wcm9ncmVzc0ZpbGwud2lkdGggPSBNYXRoLm1heCg0LCBNYXRoLnJvdW5kKDEwNiAqIGpvYi5wcm9ncmVzcykpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdmlzLnByb2dyZXNzQmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHZpcy5wcm9ncmVzc0ZpbGwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVG9hc3QodG9hc3Q6IEZsb2F0aW5nVG9hc3QpOiB2b2lkIHtcbiAgICBjb25zdCB0b3duID0gVE9XTlNbdG9hc3QudG93bklkXTtcbiAgICBpZiAoIXRvd24pIHJldHVybjtcbiAgICBjb25zdCB4ID0gdG93bi5ueCAqIE1BUF9XSURUSDtcbiAgICBjb25zdCB5ID0gdG93bi5ueSAqIE1BUF9IRUlHSFQgLSA2NDtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0b2FzdC50ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIxcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IHRvYXN0LmNvbG9yLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZjZlY2Q1JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNDApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0OCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDE3MDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgdXBkYXRlKHRpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcblxuICAgIC8vIFN0ZXAgc2ltdWxhdGlvbiBhdCBzbW9vdGggZnJhbWUgZGVsdGFcbiAgICB0aGlzLnNpbS5zdGVwKGRlbHRhIC8gMTAwMCk7XG5cbiAgICAvLyBLZXlib2FyZCAmIGhhcmR3YXJlIGdhbWVwYWQgY2FtZXJhIHBhbm5pbmdcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLnBhdXNlZCkge1xuICAgICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgICBjb25zdCBwYW5TcGVlZCA9ICg1MjAgLyBjYW0uem9vbSkgKiAoZGVsdGEgLyAxMDAwKTtcbiAgICAgIGxldCB2eCA9IDA7XG4gICAgICBsZXQgdnkgPSAwO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkPy5BLmlzRG93bikgdnggLT0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLndhc2Q/LkQuaXNEb3duKSB2eCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMud2FzZD8uVy5pc0Rvd24pIHZ5IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLndhc2Q/LlMuaXNEb3duKSB2eSArPSAxO1xuXG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKSA/PyBbXTtcbiAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjI1KSB2eCArPSBwYWQuYXhlc1swXTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4yNSkgdnkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICB9XG5cbiAgICAgIGlmICh2eCAhPT0gMCB8fCB2eSAhPT0gMCkge1xuICAgICAgICBjYW0uc2Nyb2xsWCArPSB2eCAqIHBhblNwZWVkO1xuICAgICAgICBjYW0uc2Nyb2xsWSArPSB2eSAqIHBhblNwZWVkO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmNhbWVyYU5vcm1Qb3MueCA9IE51bWJlcigoKGNhbS5taWRQb2ludC54IHx8IDApIC8gTUFQX1dJRFRIKS50b0ZpeGVkKDQpKTtcbiAgICAgIHRoaXMuY2FtZXJhTm9ybVBvcy55ID0gTnVtYmVyKCgoY2FtLm1pZFBvaW50LnkgfHwgMCkgLyBNQVBfSEVJR0hUKS50b0ZpeGVkKDQpKTtcbiAgICAgIHRoaXMuc2ltLmNhbWVyYUZvY3VzLnggPSB0aGlzLmNhbWVyYU5vcm1Qb3MueDtcbiAgICAgIHRoaXMuc2ltLmNhbWVyYUZvY3VzLnkgPSB0aGlzLmNhbWVyYU5vcm1Qb3MueTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcHVsc2UgYW5pbWF0aW9uIG9uIGhpZ2hsaWdodGVkIHJpbmdzXG4gICAgY29uc3QgcHVsc2VTY2FsZSA9IDEgKyBNYXRoLnNpbih0aW1lICogMC4wMDYpICogMC4wODtcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLnRvd25WaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICBpZiAodmlzLnB1bHNlUmluZy52aXNpYmxlKSB7XG4gICAgICAgIHZpcy5wdWxzZVJpbmcuc2V0U2NhbGUocHVsc2VTY2FsZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3luYyBhY3RpdmUgd2Fnb24gc3ByaXRlcyBzbW9vdGhseSBhbG9uZyB0cmFkZSByb3V0ZXNcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBmb3IgKGNvbnN0IGNhciBvZiB0aGlzLnNpbS5jYXJhdmFucykge1xuICAgICAgYWN0aXZlSWRzLmFkZChjYXIuaWQpO1xuICAgICAgbGV0IHNwcml0ZSA9IHRoaXMud2Fnb25TcHJpdGVzLmdldChjYXIuaWQpO1xuICAgICAgaWYgKCFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UoMCwgMCwgJ2Jvb2tfd2Fnb24nKVxuICAgICAgICAgIC5zZXRTY2FsZSgwLjI0KVxuICAgICAgICAgIC5zZXREZXB0aCgyMCk7XG4gICAgICAgIGlmIChjYXIua2luZCA9PT0gJ3N1cHBseScpIHtcbiAgICAgICAgICBzcHJpdGUuc2V0VGludCgweGQ2ZjBlNCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy53YWdvblNwcml0ZXMuc2V0KGNhci5pZCwgc3ByaXRlKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZnJvbSA9IFRPV05TW2Nhci5mcm9tVG93bl07XG4gICAgICBjb25zdCB0byA9IFRPV05TW2Nhci50b1Rvd25dO1xuICAgICAgY29uc3QgYXggPSBmcm9tLm54ICogTUFQX1dJRFRIO1xuICAgICAgY29uc3QgYXkgPSBmcm9tLm55ICogTUFQX0hFSUdIVDtcbiAgICAgIGNvbnN0IGJ4ID0gdG8ubnggKiBNQVBfV0lEVEg7XG4gICAgICBjb25zdCBieSA9IHRvLm55ICogTUFQX0hFSUdIVDtcbiAgICAgIGNvbnN0IG14ID0gKGF4ICsgYngpIC8gMiArIChieSAtIGF5KSAqIDAuMDg7XG4gICAgICBjb25zdCBteSA9IChheSArIGJ5KSAvIDIgLSAoYnggLSBheCkgKiAwLjA4O1xuXG4gICAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoY2FyLnByb2dyZXNzLCAwLCAxKTtcbiAgICAgIGNvbnN0IGludiA9IDEgLSB0O1xuICAgICAgY29uc3QgeCA9IGludiAqIGludiAqIGF4ICsgMiAqIGludiAqIHQgKiBteCArIHQgKiB0ICogYng7XG4gICAgICBjb25zdCB5ID0gaW52ICogaW52ICogYXkgKyAyICogaW52ICogdCAqIG15ICsgdCAqIHQgKiBieTtcblxuICAgICAgc3ByaXRlLnNldFBvc2l0aW9uKHgsIHkgLSA2ICsgTWF0aC5zaW4odGltZSAqIDAuMDIpICogMik7XG4gICAgICBzcHJpdGUuc2V0RmxpcFgoYnggPCBheCk7XG4gICAgfVxuXG4gICAgLy8gUmVtb3ZlIGZpbmlzaGVkIHdhZ29uIHNwcml0ZXNcbiAgICBmb3IgKGNvbnN0IFtpZCwgc3ByaXRlXSBvZiBBcnJheS5mcm9tKHRoaXMud2Fnb25TcHJpdGVzLmVudHJpZXMoKSkpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy53YWdvblNwcml0ZXMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEJvb2tUeXBlQ29uZmlnLFxuICBDb25jZXB0RW50cnksXG4gIENyZXN0Q29uZmlnLFxuICBQcm9vZnJlYWRQdXp6bGUsXG4gIFJ1blNpemVDb25maWcsXG4gIFRvd25Db25maWcsXG4gIFRvd25JZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVBfV0lEVEggPSAyMDQ4O1xuZXhwb3J0IGNvbnN0IE1BUF9IRUlHSFQgPSAxMDI0O1xuXG5leHBvcnQgY29uc3QgVE9XTlM6IFJlY29yZDxUb3duSWQsIFRvd25Db25maWc+ID0ge1xuICBtYWluejoge1xuICAgIGlkOiAnbWFpbnonLFxuICAgIG5hbWU6ICdNYWlueicsXG4gICAgcmVnaW9uOiAnUmhpbmUgVmFsbGV5IFx1MDBCNyBTdGFydGluZyBXb3Jrc2hvcCcsXG4gICAgbng6IDAuNTA1LFxuICAgIG55OiAwLjQxNSxcbiAgICBzcGVjaWFsdHk6ICdCYWxhbmNlZCBwYXBlciAmIG1ldGFsLXR5cGUgYWxsb3lzJyxcbiAgICBiYXNlUGFwZXJQcmljZTogMTIsXG4gICAgYmFzZUlua1ByaWNlOiAxMixcbiAgICBzaG9wQ29zdDogMCxcbiAgICBkZW1hbmRzOiBbJ2JpYmxlJywgJ3BhbXBobGV0J10sXG4gICAgcGF5b3V0TXVsdGlwbGllcjogMS4wLFxuICB9LFxuICBzdHJhc2JvdXJnOiB7XG4gICAgaWQ6ICdzdHJhc2JvdXJnJyxcbiAgICBuYW1lOiAnU3RyYXNib3VyZycsXG4gICAgcmVnaW9uOiAnVXBwZXIgUmhpbmUgXHUwMEI3IFJhZy1QYXBlciBNaWxscycsXG4gICAgbng6IDAuNDc1LFxuICAgIG55OiAwLjU1NSxcbiAgICBzcGVjaWFsdHk6ICdDaGVhcCBSYWcgUGFwZXIgKC0zMCUpJyxcbiAgICBiYXNlUGFwZXJQcmljZTogOCxcbiAgICBiYXNlSW5rUHJpY2U6IDE0LFxuICAgIHNob3BDb3N0OiAxMTAsXG4gICAgZGVtYW5kczogWyd0cmVhdGlzZScsICdwYW1waGxldCddLFxuICAgIHBheW91dE11bHRpcGxpZXI6IDEuMSxcbiAgfSxcbiAgbnVyZW1iZXJnOiB7XG4gICAgaWQ6ICdudXJlbWJlcmcnLFxuICAgIG5hbWU6ICdOdXJlbWJlcmcnLFxuICAgIHJlZ2lvbjogJ0ZyYW5jb25pYSBcdTAwQjcgQnJhc3MgJiBNZXRhbCBHdWlsZHMnLFxuICAgIG54OiAwLjYwNSxcbiAgICBueTogMC40ODUsXG4gICAgc3BlY2lhbHR5OiAnQ2hlYXAgTGFtcGJsYWNrIEluayAmIEFsbG95ICgtMzAlKScsXG4gICAgYmFzZVBhcGVyUHJpY2U6IDE0LFxuICAgIGJhc2VJbmtQcmljZTogOCxcbiAgICBzaG9wQ29zdDogMTIwLFxuICAgIGRlbWFuZHM6IFsndHJlYXRpc2UnLCAnYmlibGUnXSxcbiAgICBwYXlvdXRNdWx0aXBsaWVyOiAxLjE1LFxuICB9LFxuICBhbnR3ZXJwOiB7XG4gICAgaWQ6ICdhbnR3ZXJwJyxcbiAgICBuYW1lOiAnQW50d2VycCcsXG4gICAgcmVnaW9uOiAnTm9ydGggU2VhIFBvcnQgXHUwMEI3IE1lcmNoYW50IEV4Y2hhbmdlJyxcbiAgICBueDogMC40MTUsXG4gICAgbnk6IDAuMzA1LFxuICAgIHNwZWNpYWx0eTogJ0hpZ2ggQm9vayBQYXlvdXRzICgrMjUlKScsXG4gICAgYmFzZVBhcGVyUHJpY2U6IDEzLFxuICAgIGJhc2VJbmtQcmljZTogMTMsXG4gICAgc2hvcENvc3Q6IDE0NSxcbiAgICBkZW1hbmRzOiBbJ3BhbXBobGV0JywgJ2JpYmxlJ10sXG4gICAgcGF5b3V0TXVsdGlwbGllcjogMS4yNSxcbiAgfSxcbiAgcGFyaXM6IHtcbiAgICBpZDogJ3BhcmlzJyxcbiAgICBuYW1lOiAnUGFyaXMnLFxuICAgIHJlZ2lvbjogJ1NlaW5lIEJhc2luIFx1MDBCNyBVbml2ZXJzaXR5IFF1YXJ0ZXInLFxuICAgIG54OiAwLjMyNSxcbiAgICBueTogMC41MDUsXG4gICAgc3BlY2lhbHR5OiAnU2Nob2xhcmx5IERlbWFuZCAmIExpdGVyYWN5IEh1YicsXG4gICAgYmFzZVBhcGVyUHJpY2U6IDE1LFxuICAgIGJhc2VJbmtQcmljZTogMTQsXG4gICAgc2hvcENvc3Q6IDE2MCxcbiAgICBkZW1hbmRzOiBbJ2JpYmxlJywgJ3RyZWF0aXNlJ10sXG4gICAgcGF5b3V0TXVsdGlwbGllcjogMS4zLFxuICB9LFxuICB2ZW5pY2U6IHtcbiAgICBpZDogJ3ZlbmljZScsXG4gICAgbmFtZTogJ1ZlbmljZScsXG4gICAgcmVnaW9uOiAnQWRyaWF0aWMgUmVwdWJsaWMgXHUwMEI3IFB1Ymxpc2hpbmcgQ2FwaXRhbCcsXG4gICAgbng6IDAuNjM1LFxuICAgIG55OiAwLjc3NSxcbiAgICBzcGVjaWFsdHk6ICdQcmVtaXVtIFNjaWVudGlmaWMgUHJpbnRzICgrMzUlKScsXG4gICAgYmFzZVBhcGVyUHJpY2U6IDEwLFxuICAgIGJhc2VJbmtQcmljZTogMTUsXG4gICAgc2hvcENvc3Q6IDE4NSxcbiAgICBkZW1hbmRzOiBbJ3RyZWF0aXNlJywgJ3BhbXBobGV0J10sXG4gICAgcGF5b3V0TXVsdGlwbGllcjogMS4zNSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUT1dOX0xJU1Q6IFRvd25Db25maWdbXSA9IE9iamVjdC52YWx1ZXMoVE9XTlMpO1xuXG5leHBvcnQgY29uc3QgVFJBREVfUk9VVEVTOiBbVG93bklkLCBUb3duSWRdW10gPSBbXG4gIFsnbWFpbnonLCAnc3RyYXNib3VyZyddLFxuICBbJ21haW56JywgJ251cmVtYmVyZyddLFxuICBbJ21haW56JywgJ2FudHdlcnAnXSxcbiAgWydzdHJhc2JvdXJnJywgJ3BhcmlzJ10sXG4gIFsnc3RyYXNib3VyZycsICd2ZW5pY2UnXSxcbiAgWydhbnR3ZXJwJywgJ3BhcmlzJ10sXG4gIFsnbnVyZW1iZXJnJywgJ3ZlbmljZSddLFxuXTtcblxuZXhwb3J0IGNvbnN0IEJPT0tfVFlQRVM6IFJlY29yZDxCb29rVHlwZUNvbmZpZ1snaWQnXSwgQm9va1R5cGVDb25maWc+ID0ge1xuICBwYW1waGxldDoge1xuICAgIGlkOiAncGFtcGhsZXQnLFxuICAgIG5hbWU6ICdDaXZpYyBQYW1waGxldCcsXG4gICAgc2hvcnROYW1lOiAnUGFtcGhsZXQnLFxuICAgIGljb246ICdcdUQ4M0RcdURDRjAnLFxuICAgIGJhc2VQcmljZVBlckJhdGNoOiAzOCxcbiAgICBsaXRlcmFjeVdlaWdodDogMS4xLFxuICAgIGFjY3VyYWN5V2VpZ2h0OiAwLjYsXG4gICAgZGVzY3JpcHRpb246ICdGYXN0LCB2aXJhbCBldmVyeWRheS1sYW5ndWFnZSBicm9hZHNoZWV0cyB0aGF0IHNwcmVhZCBuZXdzIGFuZCBjaXZpYyBpZGVhcy4nLFxuICB9LFxuICBiaWJsZToge1xuICAgIGlkOiAnYmlibGUnLFxuICAgIG5hbWU6ICdWZXJuYWN1bGFyIEJpYmxlJyxcbiAgICBzaG9ydE5hbWU6ICdCaWJsZScsXG4gICAgaWNvbjogJ1x1RDgzRFx1RENENicsXG4gICAgYmFzZVByaWNlUGVyQmF0Y2g6IDUyLFxuICAgIGxpdGVyYWN5V2VpZ2h0OiAxLjg1LFxuICAgIGFjY3VyYWN5V2VpZ2h0OiAwLjksXG4gICAgZGVzY3JpcHRpb246ICdQcmludGVkIGluIGxvY2FsIGV2ZXJ5ZGF5IGxhbmd1YWdlcyBpbnN0ZWFkIG9mIExhdGluLCBtdWx0aXBseWluZyBwdWJsaWMgbGl0ZXJhY3kuJyxcbiAgfSxcbiAgdHJlYXRpc2U6IHtcbiAgICBpZDogJ3RyZWF0aXNlJyxcbiAgICBuYW1lOiAnU2NpZW50aWZpYyBUcmVhdGlzZScsXG4gICAgc2hvcnROYW1lOiAnVHJlYXRpc2UnLFxuICAgIGljb246ICdcdUQ4M0RcdURDRDAnLFxuICAgIGJhc2VQcmljZVBlckJhdGNoOiA1OCxcbiAgICBsaXRlcmFjeVdlaWdodDogMC45NSxcbiAgICBhY2N1cmFjeVdlaWdodDogMi4xLFxuICAgIGRlc2NyaXB0aW9uOiAnSWRlbnRpY2FsIGVuZ3JhdmVkIHN0YXIgY2hhcnRzICYgYW5hdG9teSBkaWFncmFtcyB0aGF0IGFjY2VsZXJhdGUgc2NpZW5jZS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFJVTl9TSVpFUzogUmVjb3JkPFJ1blNpemVDb25maWdbJ2lkJ10sIFJ1blNpemVDb25maWc+ID0ge1xuICBzbWFsbDoge1xuICAgIGlkOiAnc21hbGwnLFxuICAgIG5hbWU6ICdTbWFsbCBSdW4nLFxuICAgIGNvcGllczogNTAsXG4gICAgcGFwZXJDb3N0OiA2LFxuICAgIGlua0Nvc3Q6IDQsXG4gICAgYWxsb3lVcGtlZXBGbG9yaW5zOiA0LFxuICAgIGR1cmF0aW9uU2VjOiA0LjUsXG4gICAgaW1wYWN0TXVsdGlwbGllcjogMS4wLFxuICAgIHJldmVudWVNdWx0aXBsaWVyOiAxLjAsXG4gIH0sXG4gIG1lZGl1bToge1xuICAgIGlkOiAnbWVkaXVtJyxcbiAgICBuYW1lOiAnTWVkaXVtIFJ1bicsXG4gICAgY29waWVzOiAyNTAsXG4gICAgcGFwZXJDb3N0OiAxNixcbiAgICBpbmtDb3N0OiAxMCxcbiAgICBhbGxveVVwa2VlcEZsb3JpbnM6IDEwLFxuICAgIGR1cmF0aW9uU2VjOiA3LjUsXG4gICAgaW1wYWN0TXVsdGlwbGllcjogMi43LFxuICAgIHJldmVudWVNdWx0aXBsaWVyOiAyLjM1LFxuICB9LFxuICBtYXNzOiB7XG4gICAgaWQ6ICdtYXNzJyxcbiAgICBuYW1lOiAnTWFzcyBQcmludCBSdW4nLFxuICAgIGNvcGllczogMTAwMCxcbiAgICBwYXBlckNvc3Q6IDM0LFxuICAgIGlua0Nvc3Q6IDIyLFxuICAgIGFsbG95VXBrZWVwRmxvcmluczogMjIsXG4gICAgZHVyYXRpb25TZWM6IDExLjAsXG4gICAgaW1wYWN0TXVsdGlwbGllcjogNi40LFxuICAgIHJldmVudWVNdWx0aXBsaWVyOiA1LjIsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ1JFU1RTOiBDcmVzdENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdtYXJrMScsXG4gICAgbmFtZTogJ0dvbGRlbiBQcmVzcyBNYXJrIEknLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9nb2xkZW5fcHJlc3NfbWFyay5wbmcnLFxuICAgIHJlcXVpcmVtZW50VGV4dDogJ1JlYWNoIDI1JSBMaXRlcmFjeSBvciBmdWxmaWxsIDMgYm9vayBvcmRlcnMnLFxuICAgIHByaWNlQm9udXNQY3Q6IDIwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXJrMicsXG4gICAgbmFtZTogXCJNYXN0ZXIncyBDb2xvcGhvblwiLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9nb2xkZW5fcHJlc3NfbWFyay5wbmcnLFxuICAgIHJlcXVpcmVtZW50VGV4dDogJ1JlYWNoIDUwJSBTY2llbnRpZmljIEFjY3VyYWN5ICYgb3duIDIgUHJpbnQgU2hvcHMnLFxuICAgIHByaWNlQm9udXNQY3Q6IDM1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdyb3lhbCcsXG4gICAgbmFtZTogJ1JveWFsIENyZXN0IG9mIExldHRlcnMnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9yb3lhbF9jcmVzdC5wbmcnLFxuICAgIHJlcXVpcmVtZW50VGV4dDogJ1JlYWNoIDc1JSBMaXRlcmFjeSAmIG93biAzIFByaW50IFNob3BzJyxcbiAgICBwcmljZUJvbnVzUGN0OiA1MCxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBQUk9PRlJFQURfUFVaWkxFUzogUHJvb2ZyZWFkUHV6emxlW10gPSBbXG4gIHtcbiAgICBpZDogJ3JoaW5lX3dlaWdodHMnLFxuICAgIHJlZ2lvbkxhYmVsOiAnUmhpbmUgVmFsbGV5IE1lcmNoYW50IEd1aWRlJyxcbiAgICBvcmlnaW5hbFNlbnRlbmNlOiAnXHUyMDFDTWVhc3VyZSB0aHJlZSBsb2NhbCB0aGltYmxlLWZpc3RzIG9mIGxhbXBibGFjayBzb290IGludG8gdGhlIGxpbnNlZWQgb2lsLlx1MjAxRCcsXG4gICAgcXVlc3Rpb246ICdDaG9vc2UgdGhlIGNsZWFyLCBzdGFuZGFyZGl6ZWQgdmVybmFjdWxhciB3b3JkaW5nIHNvIHByaW50ZXJzIGluIFBhcmlzIGFuZCBWZW5pY2UgZ2V0IHRoZSBleGFjdCBzYW1lIGluazonLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1x1MjAxQ01lYXN1cmUgdGhyZWUgc3RhbmRhcmQgZ3VpbGQgb3VuY2VzIG9mIGxhbXBibGFjayBzb290IGludG8gdGhlIGxpbnNlZWQgb2lsLlx1MjAxRCcsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnU3RhbmRhcmRpemVkIHVuaXRzIGxldCB3b3Jrc2hvcHMgYWNyb3NzIEV1cm9wZSByZXByb2R1Y2UgdGhlIGV4YWN0IHNhbWUgaW5rIHJlY2lwZSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1x1MjAxQ1Rvc3MgaW4gYSBNYWlueiB0YXZlcm4tY3VwIG9mIGRhcmsgZHVzdCB1bnRpbCBpdCBsb29rcyB0aGljay5cdTIwMUQnLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdSZWdpb25hbCBzbGFuZyBsaWtlIFx1MjAxQ3RhdmVybi1jdXBcdTIwMUQgbWVhbnQgZGlmZmVyZW50IHNpemVzIGluIGRpZmZlcmVudCB0b3ducy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1x1MjAxQ01peCBzdW5kcnkgaHVtb3JzIG9mIGNoYXJjb2FsIGFzIHRoZSB2aWxsYWdlIGJha2VyIHNlZXMgZml0Llx1MjAxRCcsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1ZhZ3VlIGRpYWxlY3QgZ3Vlc3NlcyBjYXVzZWQgdW5ldmVuIGluayB0aGF0IHNtdWRnZWQgcHJpbnRlZCBwYWdlcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbmF0b215X2RpYWdyYW0nLFxuICAgIHJlZ2lvbkxhYmVsOiAnU2NpZW50aWZpYyBUcmVhdGlzZSBcdTAwQjcgQm90YW55ICYgTWVkaWNpbmUnLFxuICAgIG9yaWdpbmFsU2VudGVuY2U6ICdcdTIwMUNTdGVlcCB0aGUgbWVhZG93LWV5ZSByb290IChjYWxsZWQgXHUyMDE4c3VuLXdoaXNrZXJcdTIwMTkgaW4gU3dhYmlhKSBiZWZvcmUgc3VuZG93bi5cdTIwMUQnLFxuICAgIHF1ZXN0aW9uOiAnV2hpY2ggcGhyYXNpbmcgZW5zdXJlcyBzY2hvbGFycyBpbiBldmVyeSBFdXJvcGVhbiB0b3duIGlkZW50aWZ5IHRoZSBleGFjdCBzYW1lIHBsYW50PycsXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICB0ZXh0OiAnXHUyMDFDU3RlZXAgdGhlIGNvbW1vbiBjaGFtb21pbGUgcm9vdCAoTWF0cmljYXJpYSwgc2hvd24gaW4gV29vZGN1dCBQbGF0ZSBJVikgYmVmb3JlIHN1bmRvd24uXHUyMDFEJyxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdQYWlyaW5nIGNsZWFyIHZlcm5hY3VsYXIgbmFtZXMgd2l0aCBudW1iZXJlZCB3b29kY3V0IGRpYWdyYW1zIHJldm9sdXRpb25pemVkIGJvdGFueSBhbmQgbWVkaWNpbmUhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdcdTIwMUNTdGVlcCB0aGUgbGl0dGxlIHllbGxvdyBoaWxsLXdlZWQgdGhhdCBncm93cyBiZWhpbmQgVW5jbGUgSGVpbnJpY2hcdTIwMTlzIGJhcm4uXHUyMDFEJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnTG9jYWwgbmlja25hbWVzIGNvbmZ1c2VkIHJlYWRlcnMganVzdCB0d28gdmFsbGV5cyBhd2F5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnXHUyMDFDVXNlIHdoaWNoZXZlciB3aGl0ZSBmbG93ZXIgc21lbGxzIG5pY2VzdCBpbiBzcHJpbmd0aW1lLlx1MjAxRCcsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0luZXhhY3QgZGVzY3JpcHRpb25zIGxlZCB0byBkYW5nZXJvdXMgZXJyb3JzIGluIG1lZGljYWwgYm9va3MuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2l2aWNfcGFtcGhsZXQnLFxuICAgIHJlZ2lvbkxhYmVsOiAnQ2l2aWMgQnJvYWRzaGVldCBcdTAwQjcgVG93biBNYXJrZXQgUnVsZXMnLFxuICAgIG9yaWdpbmFsU2VudGVuY2U6ICdcdTIwMUNObyBjYXJ0LXdyaWdodCBtYXkgcGFyayBoaXMgd2FpbiBhdGh3YXJ0IHRoZSBjb2JibGUtd2F5IHBhc3QgdGhlIGJlbGwtdG9sbC5cdTIwMUQnLFxuICAgIHF1ZXN0aW9uOiAnU2VsZWN0IHRoZSBjbGVhcmVzdCBldmVyeWRheSB2ZXJuYWN1bGFyIHdvcmRpbmcgZm9yIG9yZGluYXJ5IHRvd25zZm9sazonLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1x1MjAxQ0tlZXAgbWFya2V0IHdhZ29ucyBvZmYgdGhlIG1haW4gc3RyZWV0IGFmdGVyIHRoZSBldmVuaW5nIGJlbGwgcmluZ3MuXHUyMDFEJyxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdQbGFpbiBldmVyeWRheSBsYW5ndWFnZSBoZWxwZWQgYXJ0aXNhbnMsIG1lcmNoYW50cywgYW5kIGZhbWlsaWVzIGxlYXJuIHRvIHJlYWQgcXVpY2tseSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1x1MjAxQ1F1b2RsaWJldCB2ZWhpY3VsdW0gbm9uIHN0ZXQgaW4gdmlhIHB1YmxpY2EgcG9zdCB2ZXNwZXJhcy5cdTIwMUQnLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdLZWVwaW5nIGNpdmljIG5vdGljZXMgaW4gTGF0aW4gc2h1dCBvdXQgbW9zdCBldmVyeWRheSB0b3duc3Blb3BsZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1x1MjAxQ1dhaW4tZm9sayBzaGFuXHUyMDE5dCBsb2l0ZXIgbmlnaCB0aGUgY29iYmxlZCBndXR0ZXItc3RvbmUuXHUyMDFEJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnSGVhdnkgcmVnaW9uYWwgZGlhbGVjdCBtYWRlIG5vdGljZXMgaGFyZGVyIHRvIHJlYWQgYWNyb3NzIG5laWdoYm9yaW5nIHRvd25zLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FzdHJvbm9teV9jaGFydCcsXG4gICAgcmVnaW9uTGFiZWw6ICdTY2llbnRpZmljIFRyZWF0aXNlIFx1MDBCNyBTdGFyIE5hdmlnYXRpb24nLFxuICAgIG9yaWdpbmFsU2VudGVuY2U6ICdcdTIwMUNTaWdodCB0aGUgaGlnaCBub3J0aC1uYWlsIHN0YXIgdHdvIHRodW1icyBhYm92ZSB0aGUgbWFzdC10aXAuXHUyMDFEJyxcbiAgICBxdWVzdGlvbjogJ1BpY2sgdGhlIGNsZWFyZXN0IHN0YW5kYXJkaXplZCBwaHJhc2luZyBmb3IgYWNjdXJhdGUgbmF2aWdhdGlvbjonLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1x1MjAxQ01lYXN1cmUgdGhlIE5vcnRoIFN0YXJcdTIwMTlzIGFuZ2xlIGFib3ZlIHRoZSBob3Jpem9uIHVzaW5nIHRoZSBlbmdyYXZlZCBkZWdyZWUgc2NhbGUuXHUyMDFEJyxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdBY2N1cmF0ZSBwcmludGVkIHN0YXIgdGFibGVzIGFuZCBkZWdyZWUgc2NhbGVzIGVuYWJsZWQgc2FmZXIgc2VhIHZveWFnZXMgYW5kIGFzdHJvbm9teSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1x1MjAxQ0xvb2sgdXAgYXQgdGhlIHNoaW55IG5vcnRoZXJuIHNwYXJrIGFib3V0IGEgaGFuZC1zcGFuIG92ZXIgdGhlIHdhdmVzLlx1MjAxRCcsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0V2ZXJ5b25lXHUyMDE5cyBoYW5kIHNpemUgaXMgZGlmZmVyZW50XHUyMDE0bmF2aWdhdGlvbiByZXF1aXJlZCB1bmlmb3JtIG51bWJlcnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdcdTIwMUNTYWlsIHRvd2FyZCB0aGUgYnJpZ2h0ZXN0IHN0YXIgd2hlbmV2ZXIgdGhlIHdpbmQgZmVlbHMgd2FybS5cdTIwMUQnLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdUaGF0IHdvdWxkIHNlbmQgbWVyY2hhbnQgc2hpcHMgZmFyIG9mZiBjb3Vyc2UhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAndmVybmFjdWxhcl9wcm92ZXJiJyxcbiAgICByZWdpb25MYWJlbDogJ1Zlcm5hY3VsYXIgUmVhZGVyIFx1MDBCNyBTdHVkZW50IFByaW1lcicsXG4gICAgb3JpZ2luYWxTZW50ZW5jZTogJ1x1MjAxQ0hlIHdobyBob2FyZHMgY2FuZGxlLXRhbGxvdyBpbiB0aGUgY2VsbGFyLWNyb2NrIHNlZXMgbm91Z2h0IG9mIHRoZSByb2FkLlx1MjAxRCcsXG4gICAgcXVlc3Rpb246ICdXaGljaCBzdGFuZGFyZGl6ZWQgdmVybmFjdWxhciB2ZXJzaW9uIGlzIGNsZWFyZXN0IGZvciB5b3VuZyByZWFkZXJzIGFjcm9zcyBFdXJvcGU/JyxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdcdTIwMUNBIGxhbXAgaGlkZGVuIGluIGEgY2VsbGFyIGxpZ2h0cyBubyB0cmF2ZWxlclx1MjAxOXMgcm9hZDsgc2hhcmUga25vd2xlZGdlIG9wZW5seS5cdTIwMUQnLFxuICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0NsZWFyIHByaW50ZWQgcHJpbWVycyBoZWxwZWQgc3RhbmRhcmRpemUgbW9kZXJuIEV1cm9wZWFuIGxhbmd1YWdlcyBhbmQgYm9vc3RlZCBsaXRlcmFjeSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1x1MjAxQ1dob3NvIGtlZXBldGggdGFsbG93LWRyaXAgaW4gdGhlIGRhcmtsaW5nIGNyb2Z0IGhhdGggZGltIGV5ZW4uXHUyMDFEJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnQXJjaGFpYyBsb2NhbCBzcGVsbGluZ3Mgc2xvd2VkIGRvd24gbmV3IHJlYWRlcnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdcdTIwMUNDZWxsYXIgZ3JlYXNlIG1ha2V0aCBubyBicmlnaHQgcGF0aC13YXkuXHUyMDFEJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnT3Zlcmx5IGxpdGVyYWwgZGlhbGVjdCBsb3N0IHRoZSBjbGVhciBtZWFuaW5nIG9mIHRoZSBwcm92ZXJiLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRFbnRyeT4gPSB7XG4gIG1vdmFibGVfdHlwZToge1xuICAgIGlkOiAnbW92YWJsZV90eXBlJyxcbiAgICBiYWRnZTogJ0NvcmUgSW52ZW50aW9uIFx1MDBCNyAxNDQwcycsXG4gICAgdGl0bGU6ICdNb3ZhYmxlIE1ldGFsIFR5cGUnLFxuICAgIGJvZHk6ICdJbnN0ZWFkIG9mIGNvcHlpbmcgb25lIHBhZ2UgYXQgYSB0aW1lIGJ5IGhhbmQsIG1hc3RlciBwcmludGVycyBjYXN0IHRpbnkgcmV1c2FibGUgbWV0YWwgbGV0dGVycyAoZnJvbSBhIGR1cmFibGUgbGVhZC10aW4tYW50aW1vbnkgYWxsb3kpLiBMZXR0ZXJzIGNvdWxkIGJlIGFycmFuZ2VkIGludG8gYSBwYWdlLCBpbmtlZCwgcHJlc3NlZCBvbnRvIGh1bmRyZWRzIG9mIHNoZWV0cywgYW5kIHJlYXJyYW5nZWQgZm9yIHRoZSBuZXh0IHBhZ2UhJyxcbiAgICBoaXN0b3J5OiAnV2h5IEl0IE1hdHRlcmVkOiBIYW5kLWNvcHlpbmcgYSBzaW5nbGUgYm9vayB0b29rIG1vbnRocy4gTW92YWJsZSBtZXRhbCB0eXBlIGxldCB3b3Jrc2hvcHMgcHJvZHVjZSBodW5kcmVkcyBvZiBpZGVudGljYWwgY29waWVzIGluIGRheXMsIHNsYXNoaW5nIGJvb2sgcHJpY2VzIHNvIG9yZGluYXJ5IGZhbWlsaWVzIGNvdWxkIGFmZm9yZCB0byByZWFkLicsXG4gIH0sXG4gIGVjb25vbWllc19vZl9zY2FsZToge1xuICAgIGlkOiAnZWNvbm9taWVzX29mX3NjYWxlJyxcbiAgICBiYWRnZTogJ1JlYWwtV29ybGQgRWNvbm9taWNzJyxcbiAgICB0aXRsZTogJ1ByaW50LVJ1biBWb2x1bWUgJiBVbml0IENvc3QnLFxuICAgIGJvZHk6ICdTZXR0aW5nIHVwIG1ldGFsIHR5cGUgdGFrZXMgdGhlIHNhbWUgZWZmb3J0IHdoZXRoZXIgeW91IHByaW50IDUwIGNvcGllcyBvciAxLDAwMCBjb3BpZXMhIExhcmdlciBwcmludCBydW5zIGNvc3QgbW9yZSBwYXBlciBhbmQgaW5rIHVwZnJvbnQsIGJ1dCB0aGUgY29zdCBwZXIgc2luZ2xlIGJvb2sgZHJvcHMgZHJhbWF0aWNhbGx5XHUyMDE0YW5kIGlkZW50aWNhbCBjb3BpZXMgc3ByZWFkIGxpdGVyYWN5IGFuZCBzY2llbnRpZmljIGFjY3VyYWN5IG11Y2ggZmFzdGVyLicsXG4gICAgaGlzdG9yeTogJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogQnVzaW5lc3NlcyB0b2RheSBzdGlsbCB1c2UgXHUyMDFDZWNvbm9taWVzIG9mIHNjYWxlXHUyMDFEXHUyMDE0c3ByZWFkaW5nIGZpeGVkIHNldHVwIGNvc3RzIGFjcm9zcyBtb3JlIGl0ZW1zIHRvIGxvd2VyIHRoZSBwcmljZSBwZXIgdW5pdC4nLFxuICB9LFxuICB2ZXJuYWN1bGFyOiB7XG4gICAgaWQ6ICd2ZXJuYWN1bGFyJyxcbiAgICBiYWRnZTogJ0N1bHR1cmFsIFNoaWZ0JyxcbiAgICB0aXRsZTogJ1Zlcm5hY3VsYXIgTGFuZ3VhZ2VzJyxcbiAgICBib2R5OiAnXHUyMDFDVmVybmFjdWxhclx1MjAxRCBtZWFucyB0aGUgZXZlcnlkYXkgbGFuZ3VhZ2Ugc3Bva2VuIGJ5IGxvY2FsIHBlb3BsZSAobGlrZSBHZXJtYW4sIEZyZW5jaCwgRHV0Y2gsIG9yIEl0YWxpYW4pIHJhdGhlciB0aGFuIGZvcm1hbCBMYXRpbiB1c2VkIG9ubHkgYnkgYSBmZXcgc2Nob2xhcnMuJyxcbiAgICBoaXN0b3J5OiAnV2h5IEl0IE1hdHRlcmVkOiBQcmludGluZyBhZmZvcmRhYmxlIGJvb2tzIGluIHZlcm5hY3VsYXIgbGFuZ3VhZ2VzIGludml0ZWQgbWVyY2hhbnRzLCBhcnRpc2FucywgYW5kIGZhbWlsaWVzIHRvIGxlYXJuIHRvIHJlYWRcdTIwMTRzcGFya2luZyB0aGUgUmVuYWlzc2FuY2UgYW5kIFJlZm9ybWF0aW9uLicsXG4gIH0sXG4gIGFwcHJlbnRpY2U6IHtcbiAgICBpZDogJ2FwcHJlbnRpY2UnLFxuICAgIGJhZGdlOiAnV29ya3Nob3AgTGlmZScsXG4gICAgdGl0bGU6ICdBcHByZW50aWNlIFNjaG9sYXJzICYgQm9vayBCcmVha3MnLFxuICAgIGJvZHk6ICdZb3VyIGFwcHJlbnRpY2UgTHVrYXMgc2V0cyBtZXRhbCB0eXBlIGFuZCB0cmFuc2xhdGVzIHRleHRzLCBib29zdGluZyBwcmVzcyBzcGVlZCBieSArNjUlLiBCZWNhdXNlIHlvdW5nIHNjaG9sYXJzIGFyZSBjdXJpb3VzIHJlYWRlcnMsIEx1a2FzIG9jY2FzaW9uYWxseSBhc2tzIGZvciBhIHF1aWNrIFx1MjAxQ0Jvb2sgQnJlYWsuXHUyMDFEIEdyYW50aW5nIGl0IHJlc3RvcmVzIG1vcmFsZSBhbmQgZXZlbiBudWRnZXMgbGl0ZXJhY3kgdXB3YXJkIScsXG4gICAgaGlzdG9yeTogJ1dvcmtzaG9wIFJlYWxpdHk6IDE1dGgtY2VudHVyeSBwcmludCBzaG9wcyB3ZXJlIGJ1c3RsaW5nIGh1YnMgd2hlcmUgYXBwcmVudGljZXMsIHdvb2RjdXQgYXJ0aXN0cywgYW5kIHVuaXZlcnNpdHkgc2Nob2xhcnMgd29ya2VkIHNpZGUgYnkgc2lkZS4nLFxuICB9LFxuICBwcm9vZnJlYWRpbmc6IHtcbiAgICBpZDogJ3Byb29mcmVhZGluZycsXG4gICAgYmFkZ2U6ICdRdWFsaXR5IENvbnRyb2wnLFxuICAgIHRpdGxlOiAnRGlhbGVjdCBQcm9vZnJlYWRpbmcnLFxuICAgIGJvZHk6ICdCZWZvcmUgcHJpbnRpbmcgaHVuZHJlZHMgb2YgY29waWVzLCBhIHByaW50ZXIgbXVzdCBjaGVjayB0aGUgcHJvb2Ygc2hlZXQhIENhdGNoaW5nIGNvbmZ1c2luZyBsb2NhbCBkaWFsZWN0cyBhbmQgY2hvb3NpbmcgY2xlYXIsIHN0YW5kYXJkIHBocmFzaW5nIGVhcm5zIGEgKzI1JSBxdWFsaXR5IGJvbnVzIGFuZCBwcmV2ZW50cyBzcHJlYWRpbmcgZXJyb3JzLicsXG4gICAgaGlzdG9yeTogJ1doeSBJdCBNYXR0ZXJlZDogUHJpbnRpbmcgaGVscGVkIHN0YW5kYXJkaXplIHNwZWxsaW5nIGFuZCBncmFtbWFyIGFjcm9zcyBlbnRpcmUgY291bnRyaWVzXHUyMDE0YW5kIGVuc3VyZWQgc2NpZW50aWZpYyBkaWFncmFtcyBzdGF5ZWQgYWNjdXJhdGUgaW5zdGVhZCBvZiBkZWdyYWRpbmcgd2l0aCBldmVyeSBoYW5kIGNvcHkuJyxcbiAgfSxcbiAgaW5rX3Nob3J0YWdlOiB7XG4gICAgaWQ6ICdpbmtfc2hvcnRhZ2UnLFxuICAgIGJhZGdlOiAnU3VwcGx5IENoYWluIENoYWxsZW5nZScsXG4gICAgdGl0bGU6ICdJbmsgJiBNZXRhbCBBbGxveSBTaG9ydGFnZScsXG4gICAgYm9keTogJ09pbC1iYXNlZCBwcmludGluZyBpbmsgbmVlZGVkIGxhbXBibGFjayBzb290LCBsaW5zZWVkIG9pbCwgYW5kIGR1cmFibGUgbWV0YWwgYWxsb3lzIGZvciBmcmVzaCB0eXBlLiBXaGVuIGEgc2hvcnRhZ2Ugc3RyaWtlcyBvbmUgdG93biwgaXRzIGluayBwcmljZXMgc3Bpa2VcdTIwMTRzbyBzbWFydCBwcmludGVycyBzZW5kIGEgU3VwcGx5IENhcmF2YW4gdG8gYnV5IGNoZWFwZXIgaW5rIGZyb20gYW5vdGhlciB0cmFkZSB0b3duIChsaWtlIE51cmVtYmVyZykhJyxcbiAgICBoaXN0b3J5OiAnUmVhbC1Xb3JsZCBMb2dpc3RpY3M6IE1hbmFnaW5nIGJhY2t1cCBzdXBwbGllcnMgYWNyb3NzIHRyYWRlIHJvdXRlcyBrZXB0IHdvcmtzaG9wcyBydW5uaW5nIHdoZW4gbG9jYWwgc2hvcnRhZ2VzIGhpdC4nLFxuICB9LFxuICBwYXBlcl9zdHJpa2U6IHtcbiAgICBpZDogJ3BhcGVyX3N0cmlrZScsXG4gICAgYmFkZ2U6ICdTdXBwbHkgQ2hhaW4gQ2hhbGxlbmdlJyxcbiAgICB0aXRsZTogJ1BhcGVyIE1pbGwgU3RyaWtlJyxcbiAgICBib2R5OiAnMTV0aC1jZW50dXJ5IHBhcGVyIHdhcyBoYW5kbWFkZSBmcm9tIGxpbmVuIHJhZ3MgaW4gd2F0ZXItcG93ZXJlZCBtaWxscy4gV2hlbiBhIGxvY2FsIHBhcGVyIG1pbGwgc2h1dHMgZG93biBkdXJpbmcgYSBzdHJpa2UsIHBhcGVyIGNhbm5vdCBiZSBib3VnaHQgdGhlcmVcdTIwMTRzb3VyY2UgYWx0ZXJuYXRpdmUgcGFyY2htZW50IG9yIHJhZyBwYXBlciBmcm9tIG5laWdoYm9yaW5nIHRvd25zIGxpa2UgU3RyYXNib3VyZyBvciBWZW5pY2UhJyxcbiAgICBoaXN0b3J5OiAnV2h5IEl0IE1hdHRlcmVkOiBSYWcgcGFwZXIgd2FzIGZhciBjaGVhcGVyIHRoYW4gYW5pbWFsLXNraW4gcGFyY2htZW50LCBtYWtpbmcgdGhlIHByaW50aW5nIHJldm9sdXRpb24gcG9zc2libGVcdTIwMTRzbyBtaWxsIHN0b3BwYWdlcyB3ZXJlIGEgcmVhbCBlbWVyZ2VuY3kuJyxcbiAgfSxcbiAgcHJlc3NfbWFya3M6IHtcbiAgICBpZDogJ3ByZXNzX21hcmtzJyxcbiAgICBiYWRnZTogJ1ByZXN0aWdlICYgUmVwdXRhdGlvbicsXG4gICAgdGl0bGU6ICdHb2xkZW4gUHJlc3MgTWFya3MgJiBSb3lhbCBDcmVzdHMnLFxuICAgIGJvZHk6ICdNYXN0ZXIgcHJpbnRlcnMgc3RhbXBlZCB0aGVpciBmaW5lc3QgYm9va3Mgd2l0aCBhIHVuaXF1ZSBlbWJsZW0gY2FsbGVkIGEgUHJlc3MgTWFyayAob3IgQ29sb3Bob24pLiBIaWdoIGxpdGVyYWN5IGFuZCBhY2N1cmF0ZSBlZGl0aW9ucyBlYXJuIEdvbGRlbiBQcmVzcyBNYXJrcyBhbmQgUm95YWwgQ3Jlc3RzIHRoYXQgcGVybWFuZW50bHkgYm9vc3QgYm9vayBzYWxlIHByaWNlcyBpbiBldmVyeSB0b3duIScsXG4gICAgaGlzdG9yeTogJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogUHJpbnRlclx1MjAxOXMgbWFya3Mgd2VyZSBzb21lIG9mIEV1cm9wZVx1MjAxOXMgZWFybGllc3QgcXVhbGl0eSB0cmFkZW1hcmtzXHUyMDE0dGVsbGluZyBidXllcnMgYSBib29rIHdhcyB0cnVzdHdvcnRoeSBhbmQgd2VsbC1lZGl0ZWQuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUyA9IFtcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDQgXHUwMEI3IE9wZW4gTWFpbnogV29ya3Nob3AnLFxuICAgIHRleHQ6ICdXZWxjb21lIHRvIDE0NDUhIENsaWNrIG9yIHRhcCBNYWlueiAodGhlIGdsb3dpbmcgcHJlc3MgaW4gdGhlIGNlbnRlciBvZiB0aGUgbWFwKSB0byBvcGVuIHlvdXIgZmlyc3Qgd29ya3Nob3AuJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAyIG9mIDQgXHUwMEI3IFN0YXJ0IGEgUHJpbnQgUnVuJyxcbiAgICB0ZXh0OiAnQ2hvb3NlIGEgQm9vayBUeXBlIGFuZCBSdW4gVm9sdW1lIChub3RpY2UgaG93IGxhcmdlciBydW5zIGxvd2VyIGNvc3QgcGVyIGJvb2shKSwgdGhlbiBjbGljayBcdTIwMUNTdGFydCBQcmludCBSdW4uXHUyMDFEJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAzIG9mIDQgXHUwMEI3IFNoaXAgWW91ciBQcmludGVkIEJvb2tzJyxcbiAgICB0ZXh0OiAnT25jZSB0aGUgcHJlc3MgZmluaXNoZXMgKGFuZCB5b3UgY2hlY2sgdGhlIHByb29mIHNoZWV0ISksIGNsaWNrIGEgXHUyMDFDU2hpcCB0b1x1MjAyNlx1MjAxRCBidXR0b24gaW4gdGhlIHdvcmtzaG9wIGxlZGdlciB0byBzZW5kIGEgYm9vayB3YWdvbiEnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdTdGVwIDQgb2YgNCBcdTAwQjcgRXhwYW5kIEFjcm9zcyBFdXJvcGUnLFxuICAgIHRleHQ6ICdFYXJuIEZsb3JpbnMsIGVzdGFibGlzaCBQcmludCBTaG9wcyBpbiBuZWlnaGJvcmluZyB0b3ducywgaGFuZGxlIHN1cHBseSBldmVudHMsIGFuZCBkcml2ZSBMaXRlcmFjeSAmIFNjaWVudGlmaWMgQWNjdXJhY3kgdG8gMTAwJSEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3ByZXNzX2NsYWNrJ1xuICB8ICdjb2luX2NsaW5rJ1xuICB8ICdwYXJjaG1lbnRfcnVzdGxlJ1xuICB8ICdiZWxsX2NoaW1lJ1xuICB8ICdhbGVydF9ob3JuJ1xuICB8ICdwcm9vZnJlYWRfb2snO1xuXG5jbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaW5rX3R5cGVfdHJhZGVfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXRBbmRVbmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLnVubG9jaygpO1xuICAgICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9yZW5haXNzYW5jZV9iZ20ubXAzJyxcbiAgICAgICAgICBwcmVzc19jbGFjazogJ2Fzc2V0cy9hdWRpby9wcmVzc19jbGFjay53YXYnLFxuICAgICAgICAgIGNvaW5fY2xpbms6ICdhc3NldHMvYXVkaW8vY29pbl9jbGluay53YXYnLFxuICAgICAgICAgIHBhcmNobWVudF9ydXN0bGU6ICdhc3NldHMvYXVkaW8vcGFyY2htZW50X3J1c3RsZS53YXYnLFxuICAgICAgICAgIGJlbGxfY2hpbWU6ICdhc3NldHMvYXVkaW8vYmVsbF9jaGltZS53YXYnLFxuICAgICAgICAgIGFsZXJ0X2hvcm46ICdhc3NldHMvYXVkaW8vYWxlcnRfaG9ybi53YXYnLFxuICAgICAgICAgIHByb29mcmVhZF9vazogJ2Fzc2V0cy9hdWRpby9wcm9vZnJlYWRfb2sud2F2JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBBdWRpbyBpcyBvcHRpb25hbCBpZiBibG9ja2VkIGJ5IGhlYWRsZXNzL2F1dG9wbGF5IGVudmlyb25tZW50XG4gICAgfVxuICB9XG5cbiAgcGxheVNmeChrZXk6IFNmeEtleSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5tZ3IucGxheVNmeChrZXksIHsgcmF0ZSwgaml0dGVyOiAwLjA1IH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLm1nci5pc011dGVkKCk7XG4gICAgdGhpcy5tZ3Iuc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVBdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIEJPT0tfVFlQRVMsXG4gIENPTkNFUFRTLFxuICBDUkVTVFMsXG4gIFBST09GUkVBRF9QVVpaTEVTLFxuICBSVU5fU0laRVMsXG4gIFRPV05fTElTVCxcbiAgVE9XTlMsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHtcbiAgQWN0aXZlQ2FyYXZhbixcbiAgQWN0aXZlUHJpbnRKb2IsXG4gIEFwcHJlbnRpY2VTdGF0ZSxcbiAgQm9va1R5cGVJZCxcbiAgQ29uY2VwdEVudHJ5LFxuICBGbG9hdGluZ1RvYXN0LFxuICBHYW1lU25hcHNob3QsXG4gIFByb29mcmVhZFB1enpsZSxcbiAgUmVhZHlTdG9jayxcbiAgUnVuU2l6ZUlkLFxuICBTY3JlZW5Nb2RlLFxuICBTdXBwbHlFdmVudCxcbiAgVG93bklkLFxuICBUb3duT3JkZXIsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbiAgY29uY2VwdFBvcHVwOiAoY29uY2VwdDogQ29uY2VwdEVudHJ5KSA9PiB2b2lkO1xuICBwcm9vZnJlYWRSZXF1aXJlZDogKGpvYlRvd25JZDogVG93bklkLCBwdXp6bGU6IFByb29mcmVhZFB1enpsZSkgPT4gdm9pZDtcbiAgdG9hc3Q6ICh0b2FzdDogRmxvYXRpbmdUb2FzdCkgPT4gdm9pZDtcbiAgdmljdG9yeTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBlcnNpc3RlZE1ldGEge1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgYmVzdEJvb2tzUHJpbnRlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGZsb3JpbnMgPSAxNDA7XG4gIHBhcGVyID0gMzU7XG4gIGluayA9IDI1O1xuICBsaXRlcmFjeSA9IDQ7IC8vICVcbiAgYWNjdXJhY3kgPSAxMjsgLy8gJVxuICB5ZWFyID0gMTQ0NTtcbiAgeWVhckFjY3VtdWxhdG9yU2VjID0gMDtcbiAgYm9va3NQcmludGVkID0gMDtcbiAgb3JkZXJzQ29tcGxldGVkID0gMDtcbiAgdmljdG9yeVJlYWNoZWQgPSBmYWxzZTtcbiAgZW5kbGVzc01vZGUgPSBmYWxzZTtcblxuICBzZWxlY3RlZFRvd246IFRvd25JZCB8IG51bGwgPSBudWxsO1xuICBjYW1lcmFGb2N1cyA9IHsgeDogMC41MDUsIHk6IDAuNDE1IH07XG4gIG93bmVkU2hvcHMgPSBuZXcgU2V0PFRvd25JZD4oWydtYWlueiddKTtcbiAgdW5sb2NrZWRDcmVzdHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cbiAgYWN0aXZlSm9icyA9IG5ldyBNYXA8VG93bklkLCBBY3RpdmVQcmludEpvYj4oKTtcbiAgcmVhZHlTdG9jazogUmVhZHlTdG9ja1tdID0gW107XG4gIG9yZGVyczogVG93bk9yZGVyW10gPSBbXTtcbiAgY2FyYXZhbnM6IEFjdGl2ZUNhcmF2YW5bXSA9IFtdO1xuICBhY3RpdmVFdmVudDogU3VwcGx5RXZlbnQgfCBudWxsID0gbnVsbDtcblxuICBwZW5kaW5nUHJvb2ZyZWFkVG93bjogVG93bklkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHJvb2ZyZWFkQ291bnRlciA9IDA7XG4gIHByaXZhdGUgbmV4dEV2ZW50Q29vbGRvd25TZWMgPSAzNDtcbiAgcHJpdmF0ZSBvcmRlclNwYXduQ29vbGRvd25TZWMgPSA2O1xuICBwcml2YXRlIGlkU2VxID0gMTtcblxuICAvLyBUdXRvcmlhbDogMD1zZWxlY3QgTWFpbnosIDE9c3RhcnQgcHJpbnQgcnVuLCAyPXNoaXAgYm9va3MsIDM9ZXhwYW5kLCA0PWRvbmVcbiAgdHV0b3JpYWxTdGVwID0gMDtcblxuICBhcHByZW50aWNlOiBBcHByZW50aWNlU3RhdGUgPSB7XG4gICAgc3RhdHVzOiAnd29ya2luZycsXG4gICAgd29ya1RpbWVyU2VjOiA0MixcbiAgICByZXN0VGltZXJTZWM6IDAsXG4gICAgc3BlZWRNdWx0aXBsaWVyOiAxLjY1LFxuICB9O1xuXG4gIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgdW5zdWJBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnNlZWRJbml0aWFsT3JkZXJzKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVNZXRhKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVNZXRhKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFBlcnNpc3RlZE1ldGE+KCdpbmtfdHlwZV90cmFkZV9tZXRhJywge1xuICAgICAgaGlnaFNjb3JlOiAwLFxuICAgICAgYmVzdEJvb2tzUHJpbnRlZDogMCxcbiAgICB9KTtcbiAgICBpZiAoc2F2ZWQgJiYgTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gc2F2ZWQuaGlnaFNjb3JlO1xuICAgIH1cbiAgfVxuXG4gIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZmxvcmlucyA9IDE0MDtcbiAgICB0aGlzLnBhcGVyID0gMzU7XG4gICAgdGhpcy5pbmsgPSAyNTtcbiAgICB0aGlzLmxpdGVyYWN5ID0gNDtcbiAgICB0aGlzLmFjY3VyYWN5ID0gMTI7XG4gICAgdGhpcy55ZWFyID0gMTQ0NTtcbiAgICB0aGlzLnllYXJBY2N1bXVsYXRvclNlYyA9IDA7XG4gICAgdGhpcy5ib29rc1ByaW50ZWQgPSAwO1xuICAgIHRoaXMub3JkZXJzQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLnZpY3RvcnlSZWFjaGVkID0gZmFsc2U7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IGZhbHNlO1xuXG4gICAgdGhpcy5zZWxlY3RlZFRvd24gPSBudWxsO1xuICAgIHRoaXMub3duZWRTaG9wcyA9IG5ldyBTZXQ8VG93bklkPihbJ21haW56J10pO1xuICAgIHRoaXMudW5sb2NrZWRDcmVzdHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICB0aGlzLmFjdGl2ZUpvYnMuY2xlYXIoKTtcbiAgICB0aGlzLnJlYWR5U3RvY2sgPSBbXTtcbiAgICB0aGlzLm9yZGVycyA9IFtdO1xuICAgIHRoaXMuY2FyYXZhbnMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUV2ZW50ID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdQcm9vZnJlYWRUb3duID0gbnVsbDtcbiAgICB0aGlzLnByb29mcmVhZENvdW50ZXIgPSAwO1xuICAgIHRoaXMubmV4dEV2ZW50Q29vbGRvd25TZWMgPSAzNjtcbiAgICB0aGlzLm9yZGVyU3Bhd25Db29sZG93blNlYyA9IDg7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuXG4gICAgdGhpcy5hcHByZW50aWNlID0ge1xuICAgICAgc3RhdHVzOiAnd29ya2luZycsXG4gICAgICB3b3JrVGltZXJTZWM6IDQ0LFxuICAgICAgcmVzdFRpbWVyU2VjOiAwLFxuICAgICAgc3BlZWRNdWx0aXBsaWVyOiAxLjY1LFxuICAgIH07XG5cbiAgICB0aGlzLnNlZWRJbml0aWFsT3JkZXJzKCk7XG5cbiAgICBpZiAoIXRoaXMudW5zdWJBdXRvU2F2ZSkge1xuICAgICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICAgKCkgPT4gKHtcbiAgICAgICAgICBpbmtfdHlwZV90cmFkZV9tZXRhOiB7XG4gICAgICAgICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLmdldFNjb3JlKCkpLFxuICAgICAgICAgICAgYmVzdEJvb2tzUHJpbnRlZDogdGhpcy5ib29rc1ByaW50ZWQsXG4gICAgICAgICAgfSxcbiAgICAgICAgfSksXG4gICAgICAgIHsgaW50ZXJ2YWxNczogMTUwMDAgfVxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkSW5pdGlhbE9yZGVycygpOiB2b2lkIHtcbiAgICB0aGlzLm9yZGVycyA9IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6IGBvcmRfJHt0aGlzLmlkU2VxKyt9YCxcbiAgICAgICAgdG93bklkOiAnc3RyYXNib3VyZycsXG4gICAgICAgIGJvb2tUeXBlOiAncGFtcGhsZXQnLFxuICAgICAgICB1cmdlbnQ6IGZhbHNlLFxuICAgICAgICBib251c0Zsb3JpbnM6IDE4LFxuICAgICAgICB0aW1lUmVtYWluaW5nU2VjOiAxMjAsXG4gICAgICAgIG1heFRpbWVTZWM6IDEyMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiBgb3JkXyR7dGhpcy5pZFNlcSsrfWAsXG4gICAgICAgIHRvd25JZDogJ251cmVtYmVyZycsXG4gICAgICAgIGJvb2tUeXBlOiAndHJlYXRpc2UnLFxuICAgICAgICB1cmdlbnQ6IGZhbHNlLFxuICAgICAgICBib251c0Zsb3JpbnM6IDI0LFxuICAgICAgICB0aW1lUmVtYWluaW5nU2VjOiAxNDAsXG4gICAgICAgIG1heFRpbWVTZWM6IDE0MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiBgb3JkXyR7dGhpcy5pZFNlcSsrfWAsXG4gICAgICAgIHRvd25JZDogJ2FudHdlcnAnLFxuICAgICAgICBib29rVHlwZTogJ2JpYmxlJyxcbiAgICAgICAgdXJnZW50OiBmYWxzZSxcbiAgICAgICAgYm9udXNGbG9yaW5zOiAyOCxcbiAgICAgICAgdGltZVJlbWFpbmluZ1NlYzogMTUwLFxuICAgICAgICBtYXhUaW1lU2VjOiAxNTAsXG4gICAgICB9LFxuICAgIF07XG4gIH1cblxuICBnZXRTY29yZSgpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLnJvdW5kKFxuICAgICAgdGhpcy5mbG9yaW5zICtcbiAgICAgICAgdGhpcy5saXRlcmFjeSAqIDI1ICtcbiAgICAgICAgdGhpcy5hY2N1cmFjeSAqIDI1ICtcbiAgICAgICAgdGhpcy5vcmRlcnNDb21wbGV0ZWQgKiA2MCArXG4gICAgICAgIHRoaXMudW5sb2NrZWRDcmVzdHMuc2l6ZSAqIDI1MFxuICAgICk7XG4gIH1cblxuICBnZXRQcmljZUJvbnVzTXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgIGxldCBwY3QgPSAwO1xuICAgIGZvciAoY29uc3QgY3Jlc3Qgb2YgQ1JFU1RTKSB7XG4gICAgICBpZiAodGhpcy51bmxvY2tlZENyZXN0cy5oYXMoY3Jlc3QuaWQpKSB7XG4gICAgICAgIHBjdCArPSBjcmVzdC5wcmljZUJvbnVzUGN0O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gMSArIHBjdCAvIDEwMDtcbiAgfVxuXG4gIGdldFdhc3RlRGlzY291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy51bmxvY2tlZENyZXN0cy5oYXMoJ21hcmsyJykgPyAwLjg1IDogMS4wO1xuICB9XG5cbiAgZ2V0VG93blBhcGVyUHJpY2UodG93bklkOiBUb3duSWQpOiB7IHByaWNlOiBudW1iZXI7IGJsb2NrZWQ6IGJvb2xlYW47IHN1cmNoYXJnZTogYm9vbGVhbiB9IHtcbiAgICBjb25zdCBiYXNlID0gVE9XTlNbdG93bklkXS5iYXNlUGFwZXJQcmljZTtcbiAgICBpZiAodGhpcy5hY3RpdmVFdmVudD8ua2luZCA9PT0gJ3BhcGVyX3N0cmlrZScgJiYgdGhpcy5hY3RpdmVFdmVudC5hZmZlY3RlZFRvd24gPT09IHRvd25JZCkge1xuICAgICAgcmV0dXJuIHsgcHJpY2U6IGJhc2UgKiAzLCBibG9ja2VkOiB0cnVlLCBzdXJjaGFyZ2U6IHRydWUgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgcHJpY2U6IGJhc2UsIGJsb2NrZWQ6IGZhbHNlLCBzdXJjaGFyZ2U6IGZhbHNlIH07XG4gIH1cblxuICBnZXRUb3duSW5rUHJpY2UodG93bklkOiBUb3duSWQpOiB7IHByaWNlOiBudW1iZXI7IGJsb2NrZWQ6IGJvb2xlYW47IHN1cmNoYXJnZTogYm9vbGVhbiB9IHtcbiAgICBjb25zdCBiYXNlID0gVE9XTlNbdG93bklkXS5iYXNlSW5rUHJpY2U7XG4gICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQ/LmtpbmQgPT09ICdpbmtfc2hvcnRhZ2UnICYmIHRoaXMuYWN0aXZlRXZlbnQuYWZmZWN0ZWRUb3duID09PSB0b3duSWQpIHtcbiAgICAgIHJldHVybiB7IHByaWNlOiBNYXRoLnJvdW5kKGJhc2UgKiAyLjQpLCBibG9ja2VkOiBmYWxzZSwgc3VyY2hhcmdlOiB0cnVlIH07XG4gICAgfVxuICAgIHJldHVybiB7IHByaWNlOiBiYXNlLCBibG9ja2VkOiBmYWxzZSwgc3VyY2hhcmdlOiBmYWxzZSB9O1xuICB9XG5cbiAgZ2V0UnVuQ29zdHMocnVuU2l6ZTogUnVuU2l6ZUlkKTogeyBwYXBlcjogbnVtYmVyOyBpbms6IG51bWJlcjsgdXBrZWVwOiBudW1iZXIgfSB7XG4gICAgY29uc3QgY2ZnID0gUlVOX1NJWkVTW3J1blNpemVdO1xuICAgIGNvbnN0IGRpc2MgPSB0aGlzLmdldFdhc3RlRGlzY291bnQoKTtcbiAgICByZXR1cm4ge1xuICAgICAgcGFwZXI6IE1hdGgubWF4KDIsIE1hdGgucm91bmQoY2ZnLnBhcGVyQ29zdCAqIGRpc2MpKSxcbiAgICAgIGluazogTWF0aC5tYXgoMiwgTWF0aC5yb3VuZChjZmcuaW5rQ29zdCAqIGRpc2MpKSxcbiAgICAgIHVwa2VlcDogY2ZnLmFsbG95VXBrZWVwRmxvcmlucyxcbiAgICB9O1xuICB9XG5cbiAgc2VsZWN0VG93bih0b3duSWQ6IFRvd25JZCB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkVG93biA9IHRvd25JZDtcbiAgICBpZiAodG93bklkID09PSAnbWFpbnonICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgfVxuICAgIGlmICh0b3duSWQpIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdwYXJjaG1lbnRfcnVzdGxlJyk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSA0O1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBidXlTdXBwbHkodG93bklkOiBUb3duSWQsIGtpbmQ6ICdwYXBlcicgfCAnaW5rJywgYW1vdW50ID0gMTApOiBib29sZWFuIHtcbiAgICBjb25zdCBpbmZvID0ga2luZCA9PT0gJ3BhcGVyJyA/IHRoaXMuZ2V0VG93blBhcGVyUHJpY2UodG93bklkKSA6IHRoaXMuZ2V0VG93bklua1ByaWNlKHRvd25JZCk7XG4gICAgaWYgKGluZm8uYmxvY2tlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSBNYXRoLnJvdW5kKChpbmZvLnByaWNlICogYW1vdW50KSAvIDEwKTtcbiAgICBpZiAodGhpcy5mbG9yaW5zIDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5mbG9yaW5zIC09IGNvc3Q7XG4gICAgY29uc3QgaXNSZW1vdGUgPSAhdGhpcy5vd25lZFNob3BzLmhhcyh0b3duSWQpO1xuICAgIGlmIChpc1JlbW90ZSkge1xuICAgICAgLy8gRGlzcGF0Y2ggYSBmYXN0IHN1cHBseSBjYXJhdmFuIGZyb20gdGhhdCB0b3duIGJhY2sgdG8gTWFpbnogKG9yIG5lYXJlc3Qgb3duZWQgc2hvcClcbiAgICAgIGNvbnN0IGRlc3QgPSBBcnJheS5mcm9tKHRoaXMub3duZWRTaG9wcylbMF0gPz8gJ21haW56JztcbiAgICAgIHRoaXMuY2FyYXZhbnMucHVzaCh7XG4gICAgICAgIGlkOiBgY2FyXyR7dGhpcy5pZFNlcSsrfWAsXG4gICAgICAgIGtpbmQ6ICdzdXBwbHknLFxuICAgICAgICBmcm9tVG93bjogdG93bklkLFxuICAgICAgICB0b1Rvd246IGRlc3QsXG4gICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICBkdXJhdGlvblNlYzogNC4wLFxuICAgICAgICBzdXBwbHlLaW5kOiBraW5kLFxuICAgICAgICBzdXBwbHlBbW91bnQ6IGFtb3VudCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdG93bklkLFxuICAgICAgICB0ZXh0OiBgU3VwcGx5IENhcmF2YW46ICske2Ftb3VudH0gJHtraW5kID09PSAncGFwZXInID8gJ1BhcGVyJyA6ICdJbmsnfWAsXG4gICAgICAgIGNvbG9yOiAnIzJiNmI1NycsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKGtpbmQgPT09ICdwYXBlcicpIHRoaXMucGFwZXIgKz0gYW1vdW50O1xuICAgICAgZWxzZSB0aGlzLmluayArPSBhbW91bnQ7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgICB0b3duSWQsXG4gICAgICAgIHRleHQ6IGArJHthbW91bnR9ICR7a2luZCA9PT0gJ3BhcGVyJyA/ICdQYXBlcicgOiAnSW5rJ31gLFxuICAgICAgICBjb2xvcjogJyMyYjZiNTcnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdjb2luX2NsaW5rJywgMC45Mik7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGVzdGFibGlzaFByaW50U2hvcCh0b3duSWQ6IFRvd25JZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLm93bmVkU2hvcHMuaGFzKHRvd25JZCkpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb3N0ID0gVE9XTlNbdG93bklkXS5zaG9wQ29zdDtcbiAgICBpZiAodGhpcy5mbG9yaW5zIDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5mbG9yaW5zIC09IGNvc3Q7XG4gICAgdGhpcy5vd25lZFNob3BzLmFkZCh0b3duSWQpO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSA0O1xuICAgIH1cbiAgICBnYW1lQXVkaW8ucGxheVNmeCgnYmVsbF9jaGltZScpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICB0b3duSWQsXG4gICAgICB0ZXh0OiBgUHJpbnQgU2hvcCBPcGVuZWQhYCxcbiAgICAgIGNvbG9yOiAnIzljMmIyMicsXG4gICAgfSk7XG4gICAgdGhpcy5jaGVja0NyZXN0c0FuZE1pbGVzdG9uZXMoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgc3RhcnRQcmludFJ1bih0b3duSWQ6IFRvd25JZCwgYm9va1R5cGU6IEJvb2tUeXBlSWQsIHJ1blNpemU6IFJ1blNpemVJZCk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5vd25lZFNob3BzLmhhcyh0b3duSWQpKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuYWN0aXZlSm9icy5oYXModG93bklkKSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgY29zdHMgPSB0aGlzLmdldFJ1bkNvc3RzKHJ1blNpemUpO1xuICAgIGlmICh0aGlzLnBhcGVyIDwgY29zdHMucGFwZXIgfHwgdGhpcy5pbmsgPCBjb3N0cy5pbmsgfHwgdGhpcy5mbG9yaW5zIDwgY29zdHMudXBrZWVwKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5wYXBlciAtPSBjb3N0cy5wYXBlcjtcbiAgICB0aGlzLmluayAtPSBjb3N0cy5pbms7XG4gICAgdGhpcy5mbG9yaW5zIC09IGNvc3RzLnVwa2VlcDtcblxuICAgIGNvbnN0IHJ1bkNmZyA9IFJVTl9TSVpFU1tydW5TaXplXTtcbiAgICB0aGlzLnByb29mcmVhZENvdW50ZXIgKz0gMTtcbiAgICAvLyBUcmlnZ2VyIGRpYWxlY3QgcHJvb2ZyZWFkaW5nIG9uIHRoZSAxc3QgcnVuIGFuZCBldmVyeSAybmQgcnVuIHRoZXJlYWZ0ZXIgKG9yIGFueSBNYXNzIFByaW50IFJ1bilcbiAgICBjb25zdCBuZWVkc1Byb29mcmVhZCA9XG4gICAgICB0aGlzLnByb29mcmVhZENvdW50ZXIgPT09IDEgfHwgdGhpcy5wcm9vZnJlYWRDb3VudGVyICUgMiA9PT0gMSB8fCBydW5TaXplID09PSAnbWFzcyc7XG5cbiAgICB0aGlzLmFjdGl2ZUpvYnMuc2V0KHRvd25JZCwge1xuICAgICAgdG93bklkLFxuICAgICAgYm9va1R5cGUsXG4gICAgICBydW5TaXplLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBkdXJhdGlvblNlYzogcnVuQ2ZnLmR1cmF0aW9uU2VjLFxuICAgICAgbmVlZHNQcm9vZnJlYWQsXG4gICAgICBwcm9vZnJlYWRCb251czogMS4wLFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfVxuXG4gICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3ByZXNzX2NsYWNrJyk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgIHRvd25JZCxcbiAgICAgIHRleHQ6IGBQcmVzc2luZyAke3J1bkNmZy5jb3BpZXN9ICR7Qk9PS19UWVBFU1tib29rVHlwZV0uc2hvcnROYW1lfXNcdTIwMjZgLFxuICAgICAgY29sb3I6ICcjNzU1MTE3JyxcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLnByb29mcmVhZENvdW50ZXIgPT09IDEpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdtb3ZhYmxlX3R5cGUnKTtcbiAgICB9IGVsc2UgaWYgKHJ1blNpemUgPT09ICdtZWRpdW0nIHx8IHJ1blNpemUgPT09ICdtYXNzJykge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2Vjb25vbWllc19vZl9zY2FsZScpO1xuICAgIH0gZWxzZSBpZiAoYm9va1R5cGUgPT09ICdiaWJsZScpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCd2ZXJuYWN1bGFyJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHJlc29sdmVQcm9vZnJlYWQodG93bklkOiBUb3duSWQsIGlzQ29ycmVjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGpvYiA9IHRoaXMuYWN0aXZlSm9icy5nZXQodG93bklkKTtcbiAgICBpZiAoIWpvYikge1xuICAgICAgdGhpcy5wZW5kaW5nUHJvb2ZyZWFkVG93biA9IG51bGw7XG4gICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBqb2IubmVlZHNQcm9vZnJlYWQgPSBmYWxzZTtcbiAgICBqb2IucHJvb2ZyZWFkQm9udXMgPSBpc0NvcnJlY3QgPyAxLjI1IDogMS4wO1xuICAgIHRoaXMucGVuZGluZ1Byb29mcmVhZFRvd24gPSBudWxsO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG5cbiAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLmxpdGVyYWN5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmxpdGVyYWN5ICsgMi41KTtcbiAgICAgIHRoaXMuYWNjdXJhY3kgPSBNYXRoLm1pbigxMDAsIHRoaXMuYWNjdXJhY3kgKyAyLjUpO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3Byb29mcmVhZF9vaycpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdG93bklkLFxuICAgICAgICB0ZXh0OiBgUHJvb2ZyZWFkICsyNSUgUXVhbGl0eSFgLFxuICAgICAgICBjb2xvcjogJyMyYjZiNTcnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdwYXJjaG1lbnRfcnVzdGxlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5maW5pc2hQcmludEpvYih0b3duSWQsIGpvYik7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoUHJpbnRKb2IodG93bklkOiBUb3duSWQsIGpvYjogQWN0aXZlUHJpbnRKb2IpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUpvYnMuZGVsZXRlKHRvd25JZCk7XG4gICAgY29uc3QgcnVuQ2ZnID0gUlVOX1NJWkVTW2pvYi5ydW5TaXplXTtcbiAgICB0aGlzLnJlYWR5U3RvY2sucHVzaCh7XG4gICAgICBpZDogYHN0a18ke3RoaXMuaWRTZXErK31gLFxuICAgICAgdG93bklkLFxuICAgICAgYm9va1R5cGU6IGpvYi5ib29rVHlwZSxcbiAgICAgIHJ1blNpemU6IGpvYi5ydW5TaXplLFxuICAgICAgY29waWVzOiBydW5DZmcuY29waWVzLFxuICAgICAgcXVhbGl0eUJvbnVzOiBqb2IucHJvb2ZyZWFkQm9udXMsXG4gICAgfSk7XG4gICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3ByZXNzX2NsYWNrJywgMS4xNSk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgIHRvd25JZCxcbiAgICAgIHRleHQ6IGAke3J1bkNmZy5jb3BpZXN9ICR7Qk9PS19UWVBFU1tqb2IuYm9va1R5cGVdLnNob3J0TmFtZX1zIFJlYWR5IWAsXG4gICAgICBjb2xvcjogJyMyYjZiNTcnLFxuICAgIH0pO1xuICB9XG5cbiAgc2hpcFN0b2NrKHN0b2NrSWQ6IHN0cmluZywgZGVzdFRvd246IFRvd25JZCwgb3JkZXJJZD86IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMucmVhZHlTdG9jay5maW5kSW5kZXgoKHMpID0+IHMuaWQgPT09IHN0b2NrSWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3Qgc3RvY2sgPSB0aGlzLnJlYWR5U3RvY2tbaWR4XTtcbiAgICB0aGlzLnJlYWR5U3RvY2suc3BsaWNlKGlkeCwgMSk7XG5cbiAgICBjb25zdCBmcm9tID0gVE9XTlNbc3RvY2sudG93bklkXTtcbiAgICBjb25zdCB0byA9IFRPV05TW2Rlc3RUb3duXTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChmcm9tLm54IC0gdG8ubngsIGZyb20ubnkgLSB0by5ueSk7XG4gICAgY29uc3QgZHVyYXRpb25TZWMgPSBNYXRoLm1heCgyLjYsIE1hdGgubWluKDYuNSwgZGlzdCAqIDE0KSk7XG5cbiAgICB0aGlzLmNhcmF2YW5zLnB1c2goe1xuICAgICAgaWQ6IGBjYXJfJHt0aGlzLmlkU2VxKyt9YCxcbiAgICAgIGtpbmQ6ICdib29rcycsXG4gICAgICBmcm9tVG93bjogc3RvY2sudG93bklkLFxuICAgICAgdG9Ub3duOiBkZXN0VG93bixcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgZHVyYXRpb25TZWMsXG4gICAgICBib29rVHlwZTogc3RvY2suYm9va1R5cGUsXG4gICAgICBydW5TaXplOiBzdG9jay5ydW5TaXplLFxuICAgICAgY29waWVzOiBzdG9jay5jb3BpZXMsXG4gICAgICBxdWFsaXR5Qm9udXM6IHN0b2NrLnF1YWxpdHlCb251cyxcbiAgICAgIG9yZGVySWQsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICB9XG5cbiAgICBnYW1lQXVkaW8ucGxheVNmeCgncGFyY2htZW50X3J1c3RsZScsIDEuMDgpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICB0b3duSWQ6IHN0b2NrLnRvd25JZCxcbiAgICAgIHRleHQ6IGBXYWdvbiAtPiAke1RPV05TW2Rlc3RUb3duXS5uYW1lfWAsXG4gICAgICBjb2xvcjogJyM3NTUxMTcnLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBncmFudEFwcHJlbnRpY2VCcmVhaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hcHByZW50aWNlLnN0YXR1cyAhPT0gJ25lZWRzX2JyZWFrJykgcmV0dXJuO1xuICAgIHRoaXMuYXBwcmVudGljZS5zdGF0dXMgPSAncmVzdGluZyc7XG4gICAgdGhpcy5hcHByZW50aWNlLnJlc3RUaW1lclNlYyA9IDc7XG4gICAgdGhpcy5hcHByZW50aWNlLnNwZWVkTXVsdGlwbGllciA9IDEuMDtcbiAgICB0aGlzLmxpdGVyYWN5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmxpdGVyYWN5ICsgMik7XG4gICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3Byb29mcmVhZF9vaycpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICB0b3duSWQ6IEFycmF5LmZyb20odGhpcy5vd25lZFNob3BzKVswXSA/PyAnbWFpbnonLFxuICAgICAgdGV4dDogYEx1a2FzIHJlYWRpbmcgXHUwMEI3ICsyJSBMaXRlcmFjeWAsXG4gICAgICBjb2xvcjogJyMyYjZiNTcnLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBudWRnZUFwcHJlbnRpY2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXBwcmVudGljZS5zdGF0dXMgIT09ICduZWVkc19icmVhaycpIHJldHVybjtcbiAgICB0aGlzLmFwcHJlbnRpY2Uuc3RhdHVzID0gJ3dvcmtpbmcnO1xuICAgIHRoaXMuYXBwcmVudGljZS53b3JrVGltZXJTZWMgPSAyNjtcbiAgICB0aGlzLmFwcHJlbnRpY2Uuc3BlZWRNdWx0aXBsaWVyID0gMS4zNTtcbiAgICBnYW1lQXVkaW8ucGxheVNmeCgncGFyY2htZW50X3J1c3RsZScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBjb250aW51ZUVuZGxlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IHRydWU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjI1LCBNYXRoLm1heCgwLCBkdFNlY29uZHMpKTtcbiAgICBpZiAoZHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gR2VudGxlIGhpc3RvcmljYWwgeWVhciBwcm9ncmVzc2lvbiAoMTQ0NSAtPiAxNDk1KVxuICAgIHRoaXMueWVhckFjY3VtdWxhdG9yU2VjICs9IGR0O1xuICAgIGlmICh0aGlzLnllYXJBY2N1bXVsYXRvclNlYyA+PSAxOCkge1xuICAgICAgdGhpcy55ZWFyQWNjdW11bGF0b3JTZWMgLT0gMTg7XG4gICAgICB0aGlzLnllYXIgPSBNYXRoLm1pbigxNDk1LCB0aGlzLnllYXIgKyAxKTtcbiAgICB9XG5cbiAgICAvLyBBcHByZW50aWNlIHNjaG9sYXIgY3ljbGVcbiAgICBpZiAodGhpcy5hcHByZW50aWNlLnN0YXR1cyA9PT0gJ3dvcmtpbmcnKSB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVKb2JzLnNpemUgPiAwKSB7XG4gICAgICAgIHRoaXMuYXBwcmVudGljZS53b3JrVGltZXJTZWMgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLmFwcHJlbnRpY2Uud29ya1RpbWVyU2VjIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmFwcHJlbnRpY2Uuc3RhdHVzID0gJ25lZWRzX2JyZWFrJztcbiAgICAgICAgICB0aGlzLmFwcHJlbnRpY2Uuc3BlZWRNdWx0aXBsaWVyID0gMS4wO1xuICAgICAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdwYXJjaG1lbnRfcnVzdGxlJywgMC45KTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnYXBwcmVudGljZScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmFwcHJlbnRpY2Uuc3RhdHVzID09PSAncmVzdGluZycpIHtcbiAgICAgIHRoaXMuYXBwcmVudGljZS5yZXN0VGltZXJTZWMgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hcHByZW50aWNlLnJlc3RUaW1lclNlYyA8PSAwKSB7XG4gICAgICAgIHRoaXMuYXBwcmVudGljZS5zdGF0dXMgPSAnd29ya2luZyc7XG4gICAgICAgIHRoaXMuYXBwcmVudGljZS53b3JrVGltZXJTZWMgPSA0ODtcbiAgICAgICAgdGhpcy5hcHByZW50aWNlLnNwZWVkTXVsdGlwbGllciA9IDEuNjU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIFByaW50IEpvYnNcbiAgICBmb3IgKGNvbnN0IFt0b3duSWQsIGpvYl0gb2YgQXJyYXkuZnJvbSh0aGlzLmFjdGl2ZUpvYnMuZW50cmllcygpKSkge1xuICAgICAgY29uc3Qgc3BlZWQgPSB0aGlzLmFwcHJlbnRpY2Uuc3BlZWRNdWx0aXBsaWVyO1xuICAgICAgam9iLnByb2dyZXNzID0gTWF0aC5taW4oMSwgam9iLnByb2dyZXNzICsgKGR0ICogc3BlZWQpIC8gam9iLmR1cmF0aW9uU2VjKTtcbiAgICAgIGlmIChqb2IucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBpZiAoam9iLm5lZWRzUHJvb2ZyZWFkICYmICF0aGlzLnBlbmRpbmdQcm9vZnJlYWRUb3duKSB7XG4gICAgICAgICAgdGhpcy5wZW5kaW5nUHJvb2ZyZWFkVG93biA9IHRvd25JZDtcbiAgICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICAgICAgY29uc3QgcHV6emxlID1cbiAgICAgICAgICAgIFBST09GUkVBRF9QVVpaTEVTWyh0aGlzLnByb29mcmVhZENvdW50ZXIgLSAxKSAlIFBST09GUkVBRF9QVVpaTEVTLmxlbmd0aF07XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3Byb29mcmVhZGluZycpO1xuICAgICAgICAgIHRoaXMuZW1pdCgncHJvb2ZyZWFkUmVxdWlyZWQnLCB0b3duSWQsIHB1enpsZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoIWpvYi5uZWVkc1Byb29mcmVhZCkge1xuICAgICAgICAgIHRoaXMuZmluaXNoUHJpbnRKb2IodG93bklkLCBqb2IpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIENhcmF2YW5zXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FyYXZhbnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGNhciA9IHRoaXMuY2FyYXZhbnNbaV07XG4gICAgICBjYXIucHJvZ3Jlc3MgKz0gZHQgLyBjYXIuZHVyYXRpb25TZWM7XG4gICAgICBpZiAoY2FyLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5jYXJhdmFucy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIHRoaXMuY29tcGxldGVDYXJhdmFuKGNhcik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVG93biBPcmRlcnMgY291bnRkb3duICYgcmVwbGVuaXNobWVudFxuICAgIGZvciAobGV0IGkgPSB0aGlzLm9yZGVycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5vcmRlcnNbaV0udGltZVJlbWFpbmluZ1NlYyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLm9yZGVyc1tpXS50aW1lUmVtYWluaW5nU2VjIDw9IDApIHtcbiAgICAgICAgdGhpcy5vcmRlcnMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLm9yZGVyU3Bhd25Db29sZG93blNlYyAtPSBkdDtcbiAgICBpZiAodGhpcy5vcmRlcnMubGVuZ3RoIDwgNCAmJiB0aGlzLm9yZGVyU3Bhd25Db29sZG93blNlYyA8PSAwKSB7XG4gICAgICB0aGlzLnNwYXduT3JkZXIoZmFsc2UpO1xuICAgICAgdGhpcy5vcmRlclNwYXduQ29vbGRvd25TZWMgPSAxMDtcbiAgICB9XG5cbiAgICAvLyBEeW5hbWljIFN1cHBseSBFdmVudHMgKEluayBTaG9ydGFnZSAvIFBhcGVyIE1pbGwgU3RyaWtlKVxuICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50KSB7XG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50LnRpbWVSZW1haW5pbmdTZWMgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hY3RpdmVFdmVudC50aW1lUmVtYWluaW5nU2VjIDw9IDApIHtcbiAgICAgICAgdGhpcy5hY3RpdmVFdmVudCA9IG51bGw7XG4gICAgICAgIHRoaXMubmV4dEV2ZW50Q29vbGRvd25TZWMgPSAzODtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMub3JkZXJzQ29tcGxldGVkID49IDEgfHwgdGhpcy5ib29rc1ByaW50ZWQgPiAwKSB7XG4gICAgICB0aGlzLm5leHRFdmVudENvb2xkb3duU2VjIC09IGR0O1xuICAgICAgaWYgKHRoaXMubmV4dEV2ZW50Q29vbGRvd25TZWMgPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJTdXBwbHlFdmVudCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlQ2FyYXZhbihjYXI6IEFjdGl2ZUNhcmF2YW4pOiB2b2lkIHtcbiAgICBpZiAoY2FyLmtpbmQgPT09ICdzdXBwbHknICYmIGNhci5zdXBwbHlLaW5kICYmIGNhci5zdXBwbHlBbW91bnQpIHtcbiAgICAgIGlmIChjYXIuc3VwcGx5S2luZCA9PT0gJ3BhcGVyJykgdGhpcy5wYXBlciArPSBjYXIuc3VwcGx5QW1vdW50O1xuICAgICAgZWxzZSB0aGlzLmluayArPSBjYXIuc3VwcGx5QW1vdW50O1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3BhcmNobWVudF9ydXN0bGUnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgIHRvd25JZDogY2FyLnRvVG93bixcbiAgICAgICAgdGV4dDogYEFycml2ZWQ6ICske2Nhci5zdXBwbHlBbW91bnR9ICR7Y2FyLnN1cHBseUtpbmQgPT09ICdwYXBlcicgPyAnUGFwZXInIDogJ0luayd9YCxcbiAgICAgICAgY29sb3I6ICcjMmI2YjU3JyxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChjYXIua2luZCA9PT0gJ2Jvb2tzJyAmJiBjYXIuYm9va1R5cGUgJiYgY2FyLnJ1blNpemUgJiYgY2FyLmNvcGllcykge1xuICAgICAgY29uc3QgYm9va0NmZyA9IEJPT0tfVFlQRVNbY2FyLmJvb2tUeXBlXTtcbiAgICAgIGNvbnN0IHJ1bkNmZyA9IFJVTl9TSVpFU1tjYXIucnVuU2l6ZV07XG4gICAgICBjb25zdCB0b3duQ2ZnID0gVE9XTlNbY2FyLnRvVG93bl07XG5cbiAgICAgIGxldCBvcmRlckJvbnVzID0gMDtcbiAgICAgIGlmIChjYXIub3JkZXJJZCkge1xuICAgICAgICBjb25zdCBvcmRJZHggPSB0aGlzLm9yZGVycy5maW5kSW5kZXgoKG8pID0+IG8uaWQgPT09IGNhci5vcmRlcklkKTtcbiAgICAgICAgaWYgKG9yZElkeCAhPT0gLTEpIHtcbiAgICAgICAgICBvcmRlckJvbnVzID0gdGhpcy5vcmRlcnNbb3JkSWR4XS5ib251c0Zsb3JpbnM7XG4gICAgICAgICAgdGhpcy5vcmRlcnMuc3BsaWNlKG9yZElkeCwgMSk7XG4gICAgICAgICAgdGhpcy5vcmRlcnNDb21wbGV0ZWQgKz0gMTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQWxzbyBmdWxmaWxsIG1hdGNoaW5nIG9yZGVyIGF0IGRlc3RpbmF0aW9uIGlmIG9uZSBleGlzdHNcbiAgICAgICAgY29uc3QgbWF0Y2hJZHggPSB0aGlzLm9yZGVycy5maW5kSW5kZXgoXG4gICAgICAgICAgKG8pID0+IG8udG93bklkID09PSBjYXIudG9Ub3duICYmIG8uYm9va1R5cGUgPT09IGNhci5ib29rVHlwZVxuICAgICAgICApO1xuICAgICAgICBpZiAobWF0Y2hJZHggIT09IC0xKSB7XG4gICAgICAgICAgb3JkZXJCb251cyA9IHRoaXMub3JkZXJzW21hdGNoSWR4XS5ib251c0Zsb3JpbnM7XG4gICAgICAgICAgdGhpcy5vcmRlcnMuc3BsaWNlKG1hdGNoSWR4LCAxKTtcbiAgICAgICAgICB0aGlzLm9yZGVyc0NvbXBsZXRlZCArPSAxO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGNyZXN0TXVsdCA9IHRoaXMuZ2V0UHJpY2VCb251c011bHRpcGxpZXIoKTtcbiAgICAgIGNvbnN0IHF1YWxpdHkgPSBjYXIucXVhbGl0eUJvbnVzID8/IDEuMDtcbiAgICAgIGNvbnN0IGVhcm5lZEZsb3JpbnMgPSBNYXRoLnJvdW5kKFxuICAgICAgICAoYm9va0NmZy5iYXNlUHJpY2VQZXJCYXRjaCAqIHJ1bkNmZy5yZXZlbnVlTXVsdGlwbGllciAqIHRvd25DZmcucGF5b3V0TXVsdGlwbGllciArXG4gICAgICAgICAgb3JkZXJCb251cykgKlxuICAgICAgICAgIGNyZXN0TXVsdCAqXG4gICAgICAgICAgcXVhbGl0eVxuICAgICAgKTtcblxuICAgICAgLy8gRXhwb25lbnRpYWwgZ3Jvd3RoIGZlZWw6IG5ldHdvcmsgbXVsdGlwbGllciBzY2FsZXMgd2l0aCBvd25lZCBwcmludCBzaG9wcyFcbiAgICAgIGNvbnN0IG5ldHdvcmtNdWx0ID0gMSArICh0aGlzLm93bmVkU2hvcHMuc2l6ZSAtIDEpICogMC40NTtcbiAgICAgIGNvbnN0IGxpdEdhaW4gPSBNYXRoLm1pbihcbiAgICAgICAgMjYsXG4gICAgICAgIGJvb2tDZmcubGl0ZXJhY3lXZWlnaHQgKiBydW5DZmcuaW1wYWN0TXVsdGlwbGllciAqIDIuMiAqIG5ldHdvcmtNdWx0ICogcXVhbGl0eVxuICAgICAgKTtcbiAgICAgIGNvbnN0IGFjY0dhaW4gPSBNYXRoLm1pbihcbiAgICAgICAgMjYsXG4gICAgICAgIGJvb2tDZmcuYWNjdXJhY3lXZWlnaHQgKiBydW5DZmcuaW1wYWN0TXVsdGlwbGllciAqIDIuMSAqIG5ldHdvcmtNdWx0ICogcXVhbGl0eVxuICAgICAgKTtcblxuICAgICAgLy8gU2NhbGVkIGhpc3RvcmljYWwgYm9vayBjaXJjdWxhdGlvbiBjb3VudCAocmVmbGVjdGluZyBFdXJvcGVhbiByZXByaW50IHJpcHBsZSlcbiAgICAgIGNvbnN0IGNpcmN1bGF0aW9uUmlwcGxlID0gTWF0aC5yb3VuZChcbiAgICAgICAgY2FyLmNvcGllcyAqICgxICsgdGhpcy5vd25lZFNob3BzLnNpemUgKiAxLjUpICogKDEgKyB0aGlzLmxpdGVyYWN5IC8gMjUpXG4gICAgICApO1xuXG4gICAgICB0aGlzLmZsb3JpbnMgKz0gZWFybmVkRmxvcmlucztcbiAgICAgIHRoaXMubGl0ZXJhY3kgPSBNYXRoLm1pbigxMDAsICsodGhpcy5saXRlcmFjeSArIGxpdEdhaW4pLnRvRml4ZWQoMSkpO1xuICAgICAgdGhpcy5hY2N1cmFjeSA9IE1hdGgubWluKDEwMCwgKyh0aGlzLmFjY3VyYWN5ICsgYWNjR2FpbikudG9GaXhlZCgxKSk7XG4gICAgICB0aGlzLmJvb2tzUHJpbnRlZCArPSBjaXJjdWxhdGlvblJpcHBsZTtcblxuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ2NvaW5fY2xpbmsnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgIHRvd25JZDogY2FyLnRvVG93bixcbiAgICAgICAgdGV4dDogYCske2Vhcm5lZEZsb3JpbnN9IEZsIFx1MDBCNyArJHtsaXRHYWluLnRvRml4ZWQoMSl9JSBMaXRgLFxuICAgICAgICBjb2xvcjogJyM4YzVhMDgnLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuY2hlY2tDcmVzdHNBbmRNaWxlc3RvbmVzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk9yZGVyKHVyZ2VudDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSBUT1dOX0xJU1QuZmlsdGVyKFxuICAgICAgKHQpID0+ICF0aGlzLm9yZGVycy5zb21lKChvKSA9PiBvLnRvd25JZCA9PT0gdC5pZCAmJiBvLnVyZ2VudCA9PT0gdXJnZW50KVxuICAgICk7XG4gICAgY29uc3QgcG9vbCA9IGNhbmRpZGF0ZXMubGVuZ3RoID4gMCA/IGNhbmRpZGF0ZXMgOiBUT1dOX0xJU1Q7XG4gICAgY29uc3QgdG93biA9IHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcbiAgICBjb25zdCBib29rVHlwZSA9IHRvd24uZGVtYW5kc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB0b3duLmRlbWFuZHMubGVuZ3RoKV07XG5cbiAgICB0aGlzLm9yZGVycy5wdXNoKHtcbiAgICAgIGlkOiBgb3JkXyR7dGhpcy5pZFNlcSsrfWAsXG4gICAgICB0b3duSWQ6IHRvd24uaWQsXG4gICAgICBib29rVHlwZSxcbiAgICAgIHVyZ2VudCxcbiAgICAgIGJvbnVzRmxvcmluczogdXJnZW50ID8gNDggOiAyMixcbiAgICAgIHRpbWVSZW1haW5pbmdTZWM6IHVyZ2VudCA/IDU1IDogMTMwLFxuICAgICAgbWF4VGltZVNlYzogdXJnZW50ID8gNTUgOiAxMzAsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTdXBwbHlFdmVudCgpOiB2b2lkIHtcbiAgICBjb25zdCBvd25lZEFyciA9IEFycmF5LmZyb20odGhpcy5vd25lZFNob3BzKTtcbiAgICBjb25zdCBhZmZlY3RlZFRvd24gPSBvd25lZEFycltNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBvd25lZEFyci5sZW5ndGgpXSA/PyAnbWFpbnonO1xuICAgIGNvbnN0IGtpbmQgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gJ2lua19zaG9ydGFnZScgOiAncGFwZXJfc3RyaWtlJztcblxuICAgIGlmIChraW5kID09PSAnaW5rX3Nob3J0YWdlJykge1xuICAgICAgdGhpcy5hY3RpdmVFdmVudCA9IHtcbiAgICAgICAgaWQ6IGBldl8ke3RoaXMuaWRTZXErK31gLFxuICAgICAgICBraW5kLFxuICAgICAgICBhZmZlY3RlZFRvd24sXG4gICAgICAgIHRpdGxlOiBgSW5rICYgQWxsb3kgU2hvcnRhZ2UgaW4gJHtUT1dOU1thZmZlY3RlZFRvd25dLm5hbWV9IWAsXG4gICAgICAgIGRlc2NyaXB0aW9uOiBgTGFtcGJsYWNrIGluayBwcmljZXMgc3Bpa2VkIGluICR7VE9XTlNbYWZmZWN0ZWRUb3duXS5uYW1lfS4gSW1wb3J0IGluayBmcm9tIE51cmVtYmVyZyBvciBhbm90aGVyIHRyYWRlIHRvd24gdG8gZmlsbCB1cmdlbnQgb3JkZXJzIWAsXG4gICAgICAgIHRpbWVSZW1haW5pbmdTZWM6IDM2LFxuICAgICAgfTtcbiAgICAgIHRoaXMuc3Bhd25PcmRlcih0cnVlKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdpbmtfc2hvcnRhZ2UnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hY3RpdmVFdmVudCA9IHtcbiAgICAgICAgaWQ6IGBldl8ke3RoaXMuaWRTZXErK31gLFxuICAgICAgICBraW5kLFxuICAgICAgICBhZmZlY3RlZFRvd24sXG4gICAgICAgIHRpdGxlOiBgUGFwZXIgTWlsbCBTdHJpa2UgaW4gJHtUT1dOU1thZmZlY3RlZFRvd25dLm5hbWV9IWAsXG4gICAgICAgIGRlc2NyaXB0aW9uOiBgTG9jYWwgcmFnLXBhcGVyIG1pbGxzIHNodXQgZG93biBpbiAke1RPV05TW2FmZmVjdGVkVG93bl0ubmFtZX0uIE9yZGVyIHBhcmNobWVudCAmIHBhcGVyIGZyb20gU3RyYXNib3VyZyBvciBWZW5pY2UhYCxcbiAgICAgICAgdGltZVJlbWFpbmluZ1NlYzogMzYsXG4gICAgICB9O1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3BhcGVyX3N0cmlrZScpO1xuICAgIH1cblxuICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdhbGVydF9ob3JuJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tDcmVzdHNBbmRNaWxlc3RvbmVzKCk6IHZvaWQge1xuICAgIGxldCBuZXdseVVubG9ja2VkID0gZmFsc2U7XG5cbiAgICBpZiAoXG4gICAgICAhdGhpcy51bmxvY2tlZENyZXN0cy5oYXMoJ21hcmsxJykgJiZcbiAgICAgICh0aGlzLmxpdGVyYWN5ID49IDI1IHx8IHRoaXMub3JkZXJzQ29tcGxldGVkID49IDMpXG4gICAgKSB7XG4gICAgICB0aGlzLnVubG9ja2VkQ3Jlc3RzLmFkZCgnbWFyazEnKTtcbiAgICAgIG5ld2x5VW5sb2NrZWQgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmIChcbiAgICAgICF0aGlzLnVubG9ja2VkQ3Jlc3RzLmhhcygnbWFyazInKSAmJlxuICAgICAgdGhpcy5hY2N1cmFjeSA+PSA1MCAmJlxuICAgICAgdGhpcy5vd25lZFNob3BzLnNpemUgPj0gMlxuICAgICkge1xuICAgICAgdGhpcy51bmxvY2tlZENyZXN0cy5hZGQoJ21hcmsyJyk7XG4gICAgICBuZXdseVVubG9ja2VkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoXG4gICAgICAhdGhpcy51bmxvY2tlZENyZXN0cy5oYXMoJ3JveWFsJykgJiZcbiAgICAgIHRoaXMubGl0ZXJhY3kgPj0gNzUgJiZcbiAgICAgIHRoaXMub3duZWRTaG9wcy5zaXplID49IDNcbiAgICApIHtcbiAgICAgIHRoaXMudW5sb2NrZWRDcmVzdHMuYWRkKCdyb3lhbCcpO1xuICAgICAgbmV3bHlVbmxvY2tlZCA9IHRydWU7XG4gICAgfVxuXG4gICAgaWYgKG5ld2x5VW5sb2NrZWQpIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdiZWxsX2NoaW1lJywgMS4xKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdwcmVzc19tYXJrcycpO1xuICAgIH1cblxuICAgIGNvbnN0IHNjb3JlID0gdGhpcy5nZXRTY29yZSgpO1xuICAgIGlmIChzY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHNjb3JlO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2lua190eXBlX3RyYWRlX21ldGEnLCB7XG4gICAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICAgIGJlc3RCb29rc1ByaW50ZWQ6IHRoaXMuYm9va3NQcmludGVkLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnZpY3RvcnlSZWFjaGVkICYmIHRoaXMubGl0ZXJhY3kgPj0gMTAwICYmIHRoaXMuYWNjdXJhY3kgPj0gMTAwKSB7XG4gICAgICB0aGlzLnZpY3RvcnlSZWFjaGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdiZWxsX2NoaW1lJywgMS4yNSk7XG4gICAgICB0aGlzLmVtaXQoJ3ZpY3RvcnknKTtcbiAgICB9XG4gIH1cblxuICB0cmlnZ2VyQ29uY2VwdE9uY2UoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBjb25zdCBlbnRyeSA9IENPTkNFUFRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChjb25jZXB0SWQpO1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2NvbmNlcHRQb3B1cCcsIGVudHJ5KTtcbiAgfVxuXG4gIGRpc21pc3NDb25jZXB0UG9wdXAoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnBlbmRpbmdQcm9vZnJlYWRUb3duICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuZ2V0U2NvcmUoKSxcbiAgICAgIGZsb3JpbnM6IHRoaXMuZmxvcmlucyxcbiAgICAgIHBhcGVyOiB0aGlzLnBhcGVyLFxuICAgICAgaW5rOiB0aGlzLmluayxcbiAgICAgIGxpdGVyYWN5OiB0aGlzLmxpdGVyYWN5LFxuICAgICAgYWNjdXJhY3k6IHRoaXMuYWNjdXJhY3ksXG4gICAgICB5ZWFyOiB0aGlzLnllYXIsXG4gICAgICBib29rc1ByaW50ZWQ6IHRoaXMuYm9va3NQcmludGVkLFxuICAgICAgb3JkZXJzQ29tcGxldGVkOiB0aGlzLm9yZGVyc0NvbXBsZXRlZCxcbiAgICAgIHNlbGVjdGVkVG93bjogdGhpcy5zZWxlY3RlZFRvd24sXG4gICAgICBvd25lZFNob3BzOiBBcnJheS5mcm9tKHRoaXMub3duZWRTaG9wcyksXG4gICAgICB1bmxvY2tlZENyZXN0czogQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkQ3Jlc3RzKSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBhY3RpdmVFdmVudDogdGhpcy5hY3RpdmVFdmVudCA/IHsgLi4udGhpcy5hY3RpdmVFdmVudCB9IDogbnVsbCxcbiAgICAgIGFwcHJlbnRpY2U6IHsgLi4udGhpcy5hcHByZW50aWNlIH0sXG4gICAgICB2aWN0b3J5UmVhY2hlZDogdGhpcy52aWN0b3J5UmVhY2hlZCxcbiAgICAgIHBsYXllcjogeyB4OiB0aGlzLmNhbWVyYUZvY3VzLngsIHk6IHRoaXMuY2FtZXJhRm9jdXMueSB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBCT09LX1RZUEVTLFxuICBDT05DRVBUUyxcbiAgQ1JFU1RTLFxuICBSVU5fU0laRVMsXG4gIFRPV05TLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBHYW1lU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IE1hcFNjZW5lIH0gZnJvbSAnLi9NYXBTY2VuZSc7XG5pbXBvcnQgdHlwZSB7XG4gIEJvb2tUeXBlSWQsXG4gIENvbmNlcHRFbnRyeSxcbiAgUHJvb2ZyZWFkUHV6emxlLFxuICBSdW5TaXplSWQsXG4gIFRvd25JZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogR2FtZVNpbXVsYXRpb247XG4gIHByaXZhdGUgZ2V0U2NlbmU6ICgpID0+IE1hcFNjZW5lIHwgbnVsbDtcblxuICBwcml2YXRlIGNob3NlbkJvb2s6IEJvb2tUeXBlSWQgPSAncGFtcGhsZXQnO1xuICBwcml2YXRlIGNob3NlblJ1bjogUnVuU2l6ZUlkID0gJ3NtYWxsJztcbiAgcHJpdmF0ZSBsYXN0RHJhd2VyU2lnbmF0dXJlID0gJyc7XG5cbiAgLy8gQ2FjaGVkIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZE1pZGRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlkZGxlJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuXG4gIHByaXZhdGUgc3RhdEZsb3JpbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1mbG9yaW5zJykhO1xuICBwcml2YXRlIHN0YXRQYXBlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXBhcGVyJykhO1xuICBwcml2YXRlIHN0YXRJbmsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1pbmsnKSE7XG4gIHByaXZhdGUgc3RhdExpdGVyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtbGl0ZXJhY3knKSE7XG4gIHByaXZhdGUgc3RhdEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYWNjdXJhY3knKSE7XG4gIHByaXZhdGUgc3RhdFllYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC15ZWFyJykhO1xuICBwcml2YXRlIHN0YXRCb29rcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWJvb2tzJykhO1xuICBwcml2YXRlIHN0YXRQcmljZUJvbnVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtcHJpY2UtYm9udXMnKSE7XG5cbiAgcHJpdmF0ZSB0dXRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10ZXh0JykhO1xuXG4gIHByaXZhdGUgZXZlbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtYmFubmVyJykhO1xuICBwcml2YXRlIGV2ZW50VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtdGl0bGUnKSE7XG4gIHByaXZhdGUgZXZlbnREZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LWRlc2MnKSE7XG5cbiAgcHJpdmF0ZSBhcHByZW50aWNlU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwcHJlbnRpY2Utc3RhdHVzJykhO1xuICBwcml2YXRlIGFwcHJlbnRpY2VBY3Rpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwcHJlbnRpY2UtYWN0aW9ucycpITtcblxuICBwcml2YXRlIHRvd25EcmF3ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG93bi1kcmF3ZXInKSE7XG4gIHByaXZhdGUgZHJhd2VyVG93bk5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLXRvd24tbmFtZScpITtcbiAgcHJpdmF0ZSBkcmF3ZXJUb3duRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmF3ZXItdG93bi1kZXNjJykhO1xuICBwcml2YXRlIGRyYXdlckNvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLWNvbnRlbnQnKSE7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1iYWRnZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdEhpc3RvcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1oaXN0b3J5JykhO1xuXG4gIHByaXZhdGUgcHJvb2ZNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9vZi1tb2RhbCcpITtcbiAgcHJpdmF0ZSBwcm9vZlRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb29mLXRpdGxlJykhO1xuICBwcml2YXRlIHByb29mUHJvbXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb29mLXByb21wdCcpITtcbiAgcHJpdmF0ZSBwcm9vZlNhbXBsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9vZi1zYW1wbGUnKSE7XG4gIHByaXZhdGUgcHJvb2ZPcHRpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb29mLW9wdGlvbnMnKSE7XG4gIHByaXZhdGUgcHJvb2ZGZWVkYmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9vZi1mZWVkYmFjaycpITtcbiAgcHJpdmF0ZSBwcm9vZkNvbnRpbnVlUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb29mLWNvbnRpbnVlLXJvdycpITtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG5cbiAgcHJpdmF0ZSB2aWN0b3J5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSB2aWN0b3J5Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LWJvZHknKSE7XG5cbiAgcHJpdmF0ZSBtdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuXG4gIHByaXZhdGUgcGVuZGluZ1Byb29mVG93bjogVG93bklkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGVuZGluZ1Byb29mQ29ycmVjdCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogR2FtZVNpbXVsYXRpb24sIGdldFNjZW5lOiAoKSA9PiBNYXBTY2VuZSB8IG51bGwpIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmdldFNjZW5lID0gZ2V0U2NlbmU7XG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLmJpbmRTaW1FdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBnYW1lQXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgdGhpcy5zaW0uc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdHV0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWRyYXdlcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNlbGVjdFRvd24obnVsbCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdyYW50LWJyZWFrJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uZ3JhbnRBcHByZW50aWNlQnJlYWsoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbnVkZ2Utd29yaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLm51ZGdlQXBwcmVudGljZSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1jb25jZXB0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVwZGF0ZU1vZGFsVWlNYXNrKCk7XG4gICAgICB0aGlzLnNpbS5kaXNtaXNzQ29uY2VwdFBvcHVwKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXByb29mLWRvbmUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnByb29mTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVwZGF0ZU1vZGFsVWlNYXNrKCk7XG4gICAgICBpZiAodGhpcy5wZW5kaW5nUHJvb2ZUb3duKSB7XG4gICAgICAgIHRoaXMuc2ltLnJlc29sdmVQcm9vZnJlYWQodGhpcy5wZW5kaW5nUHJvb2ZUb3duLCB0aGlzLnBlbmRpbmdQcm9vZkNvcnJlY3QpO1xuICAgICAgICB0aGlzLnBlbmRpbmdQcm9vZlRvd24gPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy51cGRhdGVNb2RhbFVpTWFzaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBnYW1lQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tem9vbS1pbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2V0U2NlbmUoKT8uem9vbUJ5KDAuMTYpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tem9vbS1vdXQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdldFNjZW5lKCk/Lnpvb21CeSgtMC4xNik7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi16b29tLWZpdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2V0U2NlbmUoKT8uZml0Q2FtZXJhVG9FdXJvcGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29udGludWUtZW5kbGVzcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uY29udGludWVFbmRsZXNzKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU2ltRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoKSA9PiB0aGlzLnJlbmRlcigpKTtcbiAgICB0aGlzLnNpbS5vbignY29uY2VwdFBvcHVwJywgKGNvbmNlcHQpID0+IHRoaXMuc2hvd0NvbmNlcHRQb3B1cChjb25jZXB0KSk7XG4gICAgdGhpcy5zaW0ub24oJ3Byb29mcmVhZFJlcXVpcmVkJywgKHRvd25JZCwgcHV6emxlKSA9PlxuICAgICAgdGhpcy5zaG93UHJvb2ZyZWFkTW9kYWwodG93bklkLCBwdXp6bGUpXG4gICAgKTtcbiAgICB0aGlzLnNpbS5vbigndmljdG9yeScsICgpID0+IHRoaXMuc2hvd1ZpY3RvcnlNb2RhbCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHRQb3B1cChjb25jZXB0OiBDb25jZXB0RW50cnkpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRCYWRnZS50ZXh0Q29udGVudCA9IGNvbmNlcHQuYmFkZ2U7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBjb25jZXB0LnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBjb25jZXB0LmJvZHk7XG4gICAgdGhpcy5jb25jZXB0SGlzdG9yeS50ZXh0Q29udGVudCA9IGNvbmNlcHQuaGlzdG9yeTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVwZGF0ZU1vZGFsVWlNYXNrKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dQcm9vZnJlYWRNb2RhbCh0b3duSWQ6IFRvd25JZCwgcHV6emxlOiBQcm9vZnJlYWRQdXp6bGUpOiB2b2lkIHtcbiAgICAvLyBXYWl0IHVudGlsIGNvbmNlcHQgcG9wdXAgaXMgY2xvc2VkIGlmIGl0IGp1c3QgcG9wcGVkIHVwLCBvciBsYXllciBjbGVhbmx5IGFib3ZlIGl0XG4gICAgdGhpcy5wZW5kaW5nUHJvb2ZUb3duID0gdG93bklkO1xuICAgIHRoaXMucGVuZGluZ1Byb29mQ29ycmVjdCA9IGZhbHNlO1xuXG4gICAgdGhpcy5wcm9vZlRpdGxlLnRleHRDb250ZW50ID0gYFByb29mcmVhZDogJHtwdXp6bGUucmVnaW9uTGFiZWx9YDtcbiAgICB0aGlzLnByb29mUHJvbXB0LnRleHRDb250ZW50ID0gcHV6emxlLnF1ZXN0aW9uO1xuICAgIHRoaXMucHJvb2ZTYW1wbGUudGV4dENvbnRlbnQgPSBwdXp6bGUub3JpZ2luYWxTZW50ZW5jZTtcbiAgICB0aGlzLnByb29mRmVlZGJhY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5wcm9vZkNvbnRpbnVlUm93LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucHJvb2ZPcHRpb25zLmlubmVySFRNTCA9ICcnO1xuXG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBzaHVmZmxlZCBvcmRlciBiYXNlZCBvbiBwdXp6bGUgaWQgbGVuZ3RoXG4gICAgY29uc3Qgb3B0cyA9IFsuLi5wdXp6bGUub3B0aW9uc107XG4gICAgaWYgKHB1enpsZS5pZC5sZW5ndGggJSAyID09PSAxKSB7XG4gICAgICBvcHRzLnJldmVyc2UoKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IG9wdCBvZiBvcHRzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuIHByb29mLW9wdGlvbi1idG4nO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gb3B0LnRleHQ7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucGVuZGluZ1Byb29mQ29ycmVjdCA9IG9wdC5jb3JyZWN0O1xuICAgICAgICAvLyBEaXNhYmxlIGFsbCBvcHRpb24gYnV0dG9ucyBhbmQgaGlnaGxpZ2h0IHJlc3VsdFxuICAgICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIEFycmF5LmZyb20odGhpcy5wcm9vZk9wdGlvbnMuY2hpbGRyZW4pKSB7XG4gICAgICAgICAgKGNoaWxkIGFzIEhUTUxCdXR0b25FbGVtZW50KS5kaXNhYmxlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQob3B0LmNvcnJlY3QgPyAnYnRuLWdyZWVuJyA6ICdidG4tcHJpbWFyeScpO1xuICAgICAgICB0aGlzLnByb29mRmVlZGJhY2suaW5uZXJIVE1MID0gb3B0LmNvcnJlY3RcbiAgICAgICAgICA/IGA8c3Ryb25nPkV4Y2VsbGVudCBQcm9vZnJlYWRpbmchICgrMjUlIFF1YWxpdHkgQm9udXMpPC9zdHJvbmc+ICR7b3B0LmV4cGxhbmF0aW9ufWBcbiAgICAgICAgICA6IGA8c3Ryb25nPkNvbmZ1c2luZyBEaWFsZWN0IEtlcHQ6PC9zdHJvbmc+ICR7b3B0LmV4cGxhbmF0aW9ufWA7XG4gICAgICAgIHRoaXMucHJvb2ZGZWVkYmFjay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5wcm9vZkNvbnRpbnVlUm93LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnByb29mT3B0aW9ucy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIHRoaXMucHJvb2ZNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVwZGF0ZU1vZGFsVWlNYXNrKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSAnJztcblxuICAgIC8vIENyZXN0cyBzdW1tYXJ5XG4gICAgY29uc3QgY3Jlc3RTZWMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBjcmVzdFNlYy5jbGFzc05hbWUgPSAnZ2xvc3NhcnktZW50cnknO1xuICAgIGNyZXN0U2VjLmlubmVySFRNTCA9IGA8c3Ryb25nPlByZXN0aWdpb3VzIFByZXNzIE1hcmtzICYgUm95YWwgQ3Jlc3RzPC9zdHJvbmc+YDtcbiAgICBmb3IgKGNvbnN0IGNyZXN0IG9mIENSRVNUUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNpbS51bmxvY2tlZENyZXN0cy5oYXMoY3Jlc3QuaWQpO1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuc3R5bGUubWFyZ2luVG9wID0gJzRweCc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYCR7dW5sb2NrZWQgPyAnXHUyNzA1JyA6ICdcdUQ4M0RcdUREMTInfSA8Yj4ke2NyZXN0Lm5hbWV9PC9iPiAoKyR7Y3Jlc3QucHJpY2VCb251c1BjdH0lIHNhbGUgcHJpY2VzKSBcdTIwMTQgPGk+JHtjcmVzdC5yZXF1aXJlbWVudFRleHR9PC9pPmA7XG4gICAgICBjcmVzdFNlYy5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH1cbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChjcmVzdFNlYyk7XG5cbiAgICAvLyBDb25jZXB0c1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgT2JqZWN0LnZhbHVlcyhDT05DRVBUUykpIHtcbiAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZGl2LmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1lbnRyeSc7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtlbnRyeS50aXRsZX08L3N0cm9uZz48ZGl2PiR7ZW50cnkuYm9keX08L2Rpdj48ZGl2IHN0eWxlPVwibWFyZ2luLXRvcDo0cHg7Y29sb3I6IzJiNmI1NztcIj4ke2VudHJ5Lmhpc3Rvcnl9PC9kaXY+YDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuXG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudXBkYXRlTW9kYWxVaU1hc2soKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1ZpY3RvcnlNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnZpY3RvcnlCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgIEJ5IDxzdHJvbmc+JHt0aGlzLnNpbS55ZWFyfTwvc3Ryb25nPiwgeW91ciBwcmludGluZyBuZXR3b3JrIGFjcm9zc1xuICAgICAgPHN0cm9uZz4ke3RoaXMuc2ltLm93bmVkU2hvcHMuc2l6ZX0gRXVyb3BlYW4gdHJhZGUgdG93bnM8L3N0cm9uZz4gcHV0XG4gICAgICA8c3Ryb25nPiR7dGhpcy5zaW0uYm9va3NQcmludGVkLnRvTG9jYWxlU3RyaW5nKCl9PC9zdHJvbmc+IGJvb2tzIGludG8gY2lyY3VsYXRpb24sXG4gICAgICByZWFjaGluZyA8c3Ryb25nPjEwMCUgVmVybmFjdWxhciBMaXRlcmFjeTwvc3Ryb25nPiBhbmRcbiAgICAgIDxzdHJvbmc+MTAwJSBTY2llbnRpZmljIERpYWdyYW0gQWNjdXJhY3k8L3N0cm9uZz4hXG4gICAgYDtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVwZGF0ZU1vZGFsVWlNYXNrKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1vZGFsVWlNYXNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGFueU1vZGFsT3BlbiA9XG4gICAgICAhdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMucHJvb2ZNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICAgIGNvbnN0IHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290Jyk7XG4gICAgaWYgKHVpUm9vdCkge1xuICAgICAgdWlSb290LnN0eWxlLnZpc2liaWxpdHkgPSBhbnlNb2RhbE9wZW4gPyAnaGlkZGVuJyA6ICd2aXNpYmxlJztcbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUaXRsZSA9IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5odWRNaWRkbGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy51cGRhdGVNb2RhbFVpTWFzaygpO1xuXG4gICAgaWYgKGlzVGl0bGUpIHJldHVybjtcblxuICAgIHRoaXMuc3RhdEZsb3JpbnMudGV4dENvbnRlbnQgPSBgJHtNYXRoLmZsb29yKHRoaXMuc2ltLmZsb3JpbnMpfWA7XG4gICAgdGhpcy5zdGF0UGFwZXIudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5wYXBlcn1gO1xuICAgIHRoaXMuc3RhdEluay50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLmlua31gO1xuICAgIHRoaXMuc3RhdExpdGVyYWN5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLnNpbS5saXRlcmFjeSl9JWA7XG4gICAgdGhpcy5zdGF0QWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHRoaXMuc2ltLmFjY3VyYWN5KX0lYDtcbiAgICB0aGlzLnN0YXRZZWFyLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ueWVhcn1gO1xuICAgIHRoaXMuc3RhdEJvb2tzLnRleHRDb250ZW50ID0gdGhpcy5zaW0uYm9va3NQcmludGVkLnRvTG9jYWxlU3RyaW5nKCk7XG5cbiAgICBjb25zdCBib251c1BjdCA9IE1hdGgucm91bmQoKHRoaXMuc2ltLmdldFByaWNlQm9udXNNdWx0aXBsaWVyKCkgLSAxKSAqIDEwMCk7XG4gICAgdGhpcy5zdGF0UHJpY2VCb251cy50ZXh0Q29udGVudCA9IGJvbnVzUGN0ID4gMCA/IGBDcmVzdCBCb251czogKyR7Ym9udXNQY3R9JSBQcmljZXNgIDogJyc7XG5cbiAgICAvLyBDcmVzdCBzdHJpcFxuICAgIGZvciAoY29uc3QgY3Jlc3Qgb2YgQ1JFU1RTKSB7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBjcmVzdC0ke2NyZXN0LmlkfWApO1xuICAgICAgaWYgKGVsKSB7XG4gICAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ3VubG9ja2VkJywgdGhpcy5zaW0udW5sb2NrZWRDcmVzdHMuaGFzKGNyZXN0LmlkKSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVHV0b3JpYWwgYmFubmVyXG4gICAgaWYgKHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMuc2ltLnR1dG9yaWFsU3RlcF07XG4gICAgICB0aGlzLnR1dFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICAgIHRoaXMudHV0VGV4dC50ZXh0Q29udGVudCA9IHN0ZXAudGV4dDtcbiAgICAgIHRoaXMudHV0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBTdXBwbHkgZXZlbnQgYmFubmVyXG4gICAgaWYgKHRoaXMuc2ltLmFjdGl2ZUV2ZW50KSB7XG4gICAgICB0aGlzLmV2ZW50VGl0bGUudGV4dENvbnRlbnQgPSBgXHUyNkEwICR7dGhpcy5zaW0uYWN0aXZlRXZlbnQudGl0bGV9ICgke01hdGguY2VpbChcbiAgICAgICAgdGhpcy5zaW0uYWN0aXZlRXZlbnQudGltZVJlbWFpbmluZ1NlY1xuICAgICAgKX1zKWA7XG4gICAgICB0aGlzLmV2ZW50RGVzYy50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmFjdGl2ZUV2ZW50LmRlc2NyaXB0aW9uO1xuICAgICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBBcHByZW50aWNlIHNjaG9sYXIgd2lkZ2V0XG4gICAgY29uc3QgYXBwID0gdGhpcy5zaW0uYXBwcmVudGljZTtcbiAgICBpZiAoYXBwLnN0YXR1cyA9PT0gJ25lZWRzX2JyZWFrJykge1xuICAgICAgdGhpcy5hcHByZW50aWNlU3RhdHVzLnRleHRDb250ZW50ID0gJ1JlcXVlc3RpbmcgYSBxdWljayBCb29rIEJyZWFrISc7XG4gICAgICB0aGlzLmFwcHJlbnRpY2VTdGF0dXMuY2xhc3NOYW1lID0gJ2FwcHJlbnRpY2Utc3RhdHVzIGJyZWFrLW5lZWRlZCc7XG4gICAgICB0aGlzLmFwcHJlbnRpY2VBY3Rpb25zLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAoYXBwLnN0YXR1cyA9PT0gJ3Jlc3RpbmcnKSB7XG4gICAgICB0aGlzLmFwcHJlbnRpY2VTdGF0dXMudGV4dENvbnRlbnQgPSBgUmVhZGluZyBxdWlldGx5ICgke01hdGguY2VpbChhcHAucmVzdFRpbWVyU2VjKX1zKVx1MjAyNmA7XG4gICAgICB0aGlzLmFwcHJlbnRpY2VTdGF0dXMuY2xhc3NOYW1lID0gJ2FwcHJlbnRpY2Utc3RhdHVzJztcbiAgICAgIHRoaXMuYXBwcmVudGljZUFjdGlvbnMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoKGFwcC5zcGVlZE11bHRpcGxpZXIgLSAxKSAqIDEwMCk7XG4gICAgICB0aGlzLmFwcHJlbnRpY2VTdGF0dXMudGV4dENvbnRlbnQgPSBgVHlwZXNldHRpbmcgQm9vc3Q6ICske3BjdH0lYDtcbiAgICAgIHRoaXMuYXBwcmVudGljZVN0YXR1cy5jbGFzc05hbWUgPSAnYXBwcmVudGljZS1zdGF0dXMnO1xuICAgICAgdGhpcy5hcHByZW50aWNlQWN0aW9ucy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclRvd25EcmF3ZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVG93bkRyYXdlcigpOiB2b2lkIHtcbiAgICBjb25zdCB0b3duSWQgPSB0aGlzLnNpbS5zZWxlY3RlZFRvd247XG4gICAgaWYgKCF0b3duSWQpIHtcbiAgICAgIHRoaXMudG93bkRyYXdlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubGFzdERyYXdlclNpZ25hdHVyZSA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudG93bkRyYXdlci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCB0b3duID0gVE9XTlNbdG93bklkXTtcbiAgICBjb25zdCBvd25lZCA9IHRoaXMuc2ltLm93bmVkU2hvcHMuaGFzKHRvd25JZCk7XG4gICAgY29uc3Qgam9iID0gdGhpcy5zaW0uYWN0aXZlSm9icy5nZXQodG93bklkKTtcbiAgICBjb25zdCBsb2NhbFN0b2NrID0gdGhpcy5zaW0ucmVhZHlTdG9jay5maWx0ZXIoKHMpID0+IHMudG93bklkID09PSB0b3duSWQpO1xuICAgIGNvbnN0IHBhcGVySW5mbyA9IHRoaXMuc2ltLmdldFRvd25QYXBlclByaWNlKHRvd25JZCk7XG4gICAgY29uc3QgaW5rSW5mbyA9IHRoaXMuc2ltLmdldFRvd25JbmtQcmljZSh0b3duSWQpO1xuXG4gICAgLy8gQXZvaWQgcmVidWlsZGluZyBET00gZXZlcnkgNjBmcHMgdGljayB1bmxlc3Mgc3RhdGUgcmVsZXZhbnQgdG8gZHJhd2VyIGNoYW5nZWRcbiAgICBjb25zdCBzaWcgPSBKU09OLnN0cmluZ2lmeSh7XG4gICAgICB0b3duSWQsXG4gICAgICBvd25lZCxcbiAgICAgIGZsb3JpbnM6IE1hdGguZmxvb3IodGhpcy5zaW0uZmxvcmlucyksXG4gICAgICBwYXBlcjogdGhpcy5zaW0ucGFwZXIsXG4gICAgICBpbms6IHRoaXMuc2ltLmluayxcbiAgICAgIGNob3NlbkJvb2s6IHRoaXMuY2hvc2VuQm9vayxcbiAgICAgIGNob3NlblJ1bjogdGhpcy5jaG9zZW5SdW4sXG4gICAgICBqb2JQcm9nOiBqb2IgPyBNYXRoLmZsb29yKGpvYi5wcm9ncmVzcyAqIDIwKSA6IC0xLFxuICAgICAgc3RvY2tJZHM6IGxvY2FsU3RvY2subWFwKChzKSA9PiBzLmlkKSxcbiAgICAgIG9yZGVyczogdGhpcy5zaW0ub3JkZXJzLm1hcCgobykgPT4gYCR7by5pZH06JHtvLnVyZ2VudH1gKSxcbiAgICAgIGV2OiB0aGlzLnNpbS5hY3RpdmVFdmVudD8uaWQgPz8gJycsXG4gICAgICBjcmVzdHM6IHRoaXMuc2ltLnVubG9ja2VkQ3Jlc3RzLnNpemUsXG4gICAgfSk7XG4gICAgaWYgKHNpZyA9PT0gdGhpcy5sYXN0RHJhd2VyU2lnbmF0dXJlKSByZXR1cm47XG4gICAgdGhpcy5sYXN0RHJhd2VyU2lnbmF0dXJlID0gc2lnO1xuXG4gICAgdGhpcy5kcmF3ZXJUb3duTmFtZS50ZXh0Q29udGVudCA9IGAke3Rvd24ubmFtZX0ke293bmVkID8gJyBcdTAwQjcgUHJpbnQgU2hvcCcgOiAnJ31gO1xuICAgIHRoaXMuZHJhd2VyVG93bkRlc2MudGV4dENvbnRlbnQgPSBgJHt0b3duLnJlZ2lvbn0gXHUwMEI3ICR7dG93bi5zcGVjaWFsdHl9YDtcblxuICAgIGNvbnN0IHJvb3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICByb290LnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgcm9vdC5zdHlsZS5mbGV4RGlyZWN0aW9uID0gJ2NvbHVtbic7XG4gICAgcm9vdC5zdHlsZS5nYXAgPSAnOXB4JztcblxuICAgIC8vIDEuIFN1cHBseSBNYXJrZXQgU2VjdGlvbiAoYXZhaWxhYmxlIGluIGV2ZXJ5IHRvd24gc28gcGxheWVycyBjYW4gaW1wb3J0IGR1cmluZyBzaG9ydGFnZXMvc3RyaWtlcyEpXG4gICAgY29uc3QgbWFya2V0U2VjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgbWFya2V0U2VjLmNsYXNzTmFtZSA9ICdkcmF3ZXItc2VjdGlvbic7XG4gICAgbWFya2V0U2VjLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwic2VjdGlvbi1oZWFkaW5nXCI+PHNwYW4+TG9jYWwgU3VwcGx5IE1hcmtldDwvc3Bhbj48c3Bhbj4ke293bmVkID8gJ0luc3RhbnQnIDogJ1ZpYSBDYXJhdmFuJ308L3NwYW4+PC9kaXY+YDtcbiAgICBjb25zdCBncmlkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZ3JpZC5jbGFzc05hbWUgPSAnbWFya2V0LWdyaWQnO1xuXG4gICAgY29uc3QgcGFwZXJDYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgcGFwZXJDYXJkLmNsYXNzTmFtZSA9ICdtYXJrZXQtY2FyZCc7XG4gICAgcGFwZXJDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXY+PHN0cm9uZz5cdUQ4M0RcdURDREMgUmFnIFBhcGVyICgxMCk8L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJwcmljZS10YWcgJHtwYXBlckluZm8uc3VyY2hhcmdlID8gJ3Nob3J0YWdlJyA6ICcnfVwiPlxuICAgICAgICAke3BhcGVySW5mby5ibG9ja2VkID8gJ01JTEwgT04gU1RSSUtFJyA6IGAke3BhcGVySW5mby5wcmljZX0gRmxvcmluc2B9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIGNvbnN0IGJ1eVBhcGVyQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnV5UGFwZXJCdG4uY2xhc3NOYW1lID0gJ2J0bic7XG4gICAgYnV5UGFwZXJCdG4udGV4dENvbnRlbnQgPSBvd25lZCA/ICdCdXkgKzEwIFBhcGVyJyA6ICdJbXBvcnQgKzEwIFBhcGVyJztcbiAgICBidXlQYXBlckJ0bi5kaXNhYmxlZCA9IHBhcGVySW5mby5ibG9ja2VkIHx8IHRoaXMuc2ltLmZsb3JpbnMgPCBwYXBlckluZm8ucHJpY2U7XG4gICAgYnV5UGFwZXJCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5idXlTdXBwbHkodG93bklkLCAncGFwZXInLCAxMCkpO1xuICAgIHBhcGVyQ2FyZC5hcHBlbmRDaGlsZChidXlQYXBlckJ0bik7XG5cbiAgICBjb25zdCBpbmtDYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgaW5rQ2FyZC5jbGFzc05hbWUgPSAnbWFya2V0LWNhcmQnO1xuICAgIGlua0NhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdj48c3Ryb25nPlx1RDgzRFx1REQ4Qlx1RkUwRiBMYW1wYmxhY2sgSW5rICgxMCk8L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJwcmljZS10YWcgJHtpbmtJbmZvLnN1cmNoYXJnZSA/ICdzaG9ydGFnZScgOiAnJ31cIj5cbiAgICAgICAgJHtpbmtJbmZvLnByaWNlfSBGbG9yaW5zJHtpbmtJbmZvLnN1cmNoYXJnZSA/ICcgKFNIT1JUQUdFKScgOiAnJ31cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgY29uc3QgYnV5SW5rQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnV5SW5rQnRuLmNsYXNzTmFtZSA9ICdidG4nO1xuICAgIGJ1eUlua0J0bi50ZXh0Q29udGVudCA9IG93bmVkID8gJ0J1eSArMTAgSW5rJyA6ICdJbXBvcnQgKzEwIEluayc7XG4gICAgYnV5SW5rQnRuLmRpc2FibGVkID0gdGhpcy5zaW0uZmxvcmlucyA8IGlua0luZm8ucHJpY2U7XG4gICAgYnV5SW5rQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uYnV5U3VwcGx5KHRvd25JZCwgJ2luaycsIDEwKSk7XG4gICAgaW5rQ2FyZC5hcHBlbmRDaGlsZChidXlJbmtCdG4pO1xuXG4gICAgZ3JpZC5hcHBlbmQocGFwZXJDYXJkLCBpbmtDYXJkKTtcbiAgICBtYXJrZXRTZWMuYXBwZW5kQ2hpbGQoZ3JpZCk7XG4gICAgcm9vdC5hcHBlbmRDaGlsZChtYXJrZXRTZWMpO1xuXG4gICAgLy8gMi4gSWYgbm90IG93bmVkLCBzaG93IEVzdGFibGlzaCBQcmludCBTaG9wICsgbG9jYWwgYWN0aXZlIG9yZGVyc1xuICAgIGlmICghb3duZWQpIHtcbiAgICAgIGNvbnN0IGV4cGFuZFNlYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZXhwYW5kU2VjLmNsYXNzTmFtZSA9ICdkcmF3ZXItc2VjdGlvbic7XG4gICAgICBleHBhbmRTZWMuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdGlvbi1oZWFkaW5nXCI+PHNwYW4+RXhwYW5kIFlvdXIgTmV0d29yazwvc3Bhbj48c3Bhbj4ke3Rvd24uc2hvcENvc3R9IEZsPC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEzcHg7Y29sb3I6dmFyKC0taW5rLW11dGVkKTttYXJnaW4tYm90dG9tOjhweDtcIj5cbiAgICAgICAgICBPcGVuIGEgbG9jYWwgd29vZGVuIHNjcmV3IHByZXNzIGluIDxzdHJvbmc+JHt0b3duLm5hbWV9PC9zdHJvbmc+IHRvIHByaW50IGRpcmVjdGx5IGhlcmUsIGFjY2VzcyBsb2NhbCBzdXBwbHkgcHJpY2VzIGluc3RhbnRseSwgYW5kIG11bHRpcGx5IGxpdGVyYWN5IGdyb3d0aCBhY3Jvc3MgRXVyb3BlIVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBvcGVuQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBvcGVuQnRuLmNsYXNzTmFtZSA9ICdidG4gYnRuLWdvbGQnO1xuICAgICAgb3BlbkJ0bi5zdHlsZS53aWR0aCA9ICcxMDAlJztcbiAgICAgIG9wZW5CdG4udGV4dENvbnRlbnQgPSBgRXN0YWJsaXNoIFByaW50IFNob3AgKCR7dG93bi5zaG9wQ29zdH0gRmxvcmlucylgO1xuICAgICAgb3BlbkJ0bi5kaXNhYmxlZCA9IHRoaXMuc2ltLmZsb3JpbnMgPCB0b3duLnNob3BDb3N0O1xuICAgICAgb3BlbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLmVzdGFibGlzaFByaW50U2hvcCh0b3duSWQpKTtcbiAgICAgIGV4cGFuZFNlYy5hcHBlbmRDaGlsZChvcGVuQnRuKTtcbiAgICAgIHJvb3QuYXBwZW5kQ2hpbGQoZXhwYW5kU2VjKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gMy4gUHJpbnRpbmcgUHJlc3MgU2VjdGlvbiAoT3duZWQgc2hvcClcbiAgICAgIGNvbnN0IHByZXNzU2VjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBwcmVzc1NlYy5jbGFzc05hbWUgPSAnZHJhd2VyLXNlY3Rpb24nO1xuICAgICAgcHJlc3NTZWMuaW5uZXJIVE1MID0gYDxkaXYgY2xhc3M9XCJzZWN0aW9uLWhlYWRpbmdcIj48c3Bhbj5TY3JldyBQcmludGluZyBQcmVzczwvc3Bhbj48c3Bhbj4ke2pvYiA/ICdQcmVzc2luZ1x1MjAyNicgOiAnSWRsZSd9PC9zcGFuPjwvZGl2PmA7XG5cbiAgICAgIGlmIChqb2IpIHtcbiAgICAgICAgY29uc3QgYkNmZyA9IEJPT0tfVFlQRVNbam9iLmJvb2tUeXBlXTtcbiAgICAgICAgY29uc3QgckNmZyA9IFJVTl9TSVpFU1tqb2IucnVuU2l6ZV07XG4gICAgICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoam9iLnByb2dyZXNzICogMTAwKTtcbiAgICAgICAgcHJlc3NTZWMuaW5uZXJIVE1MICs9IGBcbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEzLjVweDtmb250LXdlaWdodDo3MDA7XCI+JHtiQ2ZnLmljb259ICR7ckNmZy5uYW1lfTogJHtyQ2ZnLmNvcGllc30gJHtiQ2ZnLm5hbWV9cyAoJHtwY3R9JSk8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicHJvZ3Jlc3MtYmFyLXdyYXBcIj48ZGl2IGNsYXNzPVwicHJvZ3Jlc3MtYmFyLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7cGN0fSVcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7Y29sb3I6dmFyKC0taW5rLW11dGVkKTtcIj5MdWthcyBpcyB0eXBlc2V0dGluZyBhdCAke01hdGgucm91bmQodGhpcy5zaW0uYXBwcmVudGljZS5zcGVlZE11bHRpcGxpZXIgKiAxMDApfSUgc3BlZWQuPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBCb29rIHR5cGUgc2VsZWN0b3JcbiAgICAgICAgY29uc3QgYm9va1JvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBib29rUm93LmNsYXNzTmFtZSA9ICdzZWxlY3Rvci1yb3cnO1xuICAgICAgICBmb3IgKGNvbnN0IGIgb2YgT2JqZWN0LnZhbHVlcyhCT09LX1RZUEVTKSkge1xuICAgICAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgICBjaGlwLmNsYXNzTmFtZSA9IGBjaGlwLWJ0biAke3RoaXMuY2hvc2VuQm9vayA9PT0gYi5pZCA/ICdhY3RpdmUnIDogJyd9YDtcbiAgICAgICAgICBjaGlwLnRleHRDb250ZW50ID0gYCR7Yi5pY29ufSAke2Iuc2hvcnROYW1lfWA7XG4gICAgICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuY2hvc2VuQm9vayA9IGIuaWQ7XG4gICAgICAgICAgICB0aGlzLmxhc3REcmF3ZXJTaWduYXR1cmUgPSAnJztcbiAgICAgICAgICAgIHRoaXMucmVuZGVyVG93bkRyYXdlcigpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIGJvb2tSb3cuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgICAgIH1cbiAgICAgICAgcHJlc3NTZWMuYXBwZW5kQ2hpbGQoYm9va1Jvdyk7XG5cbiAgICAgICAgLy8gUnVuIHNpemUgc2VsZWN0b3JcbiAgICAgICAgY29uc3QgcnVuUm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHJ1blJvdy5jbGFzc05hbWUgPSAnc2VsZWN0b3Itcm93JztcbiAgICAgICAgZm9yIChjb25zdCByIG9mIE9iamVjdC52YWx1ZXMoUlVOX1NJWkVTKSkge1xuICAgICAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgICBjaGlwLmNsYXNzTmFtZSA9IGBjaGlwLWJ0biAke3RoaXMuY2hvc2VuUnVuID09PSByLmlkID8gJ2FjdGl2ZScgOiAnJ31gO1xuICAgICAgICAgIGNoaXAuaW5uZXJIVE1MID0gYCR7ci5uYW1lfTxicj48c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMXB4O2ZvbnQtd2VpZ2h0OjQwMDtcIj4ke3IuY29waWVzfSBjb3BpZXM8L3NwYW4+YDtcbiAgICAgICAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5jaG9zZW5SdW4gPSByLmlkO1xuICAgICAgICAgICAgdGhpcy5sYXN0RHJhd2VyU2lnbmF0dXJlID0gJyc7XG4gICAgICAgICAgICB0aGlzLnJlbmRlclRvd25EcmF3ZXIoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBydW5Sb3cuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgICAgIH1cbiAgICAgICAgcHJlc3NTZWMuYXBwZW5kQ2hpbGQocnVuUm93KTtcblxuICAgICAgICAvLyBVbml0IEVjb25vbWljcyBwcmV2aWV3XG4gICAgICAgIGNvbnN0IGNvc3RzID0gdGhpcy5zaW0uZ2V0UnVuQ29zdHModGhpcy5jaG9zZW5SdW4pO1xuICAgICAgICBjb25zdCByQ2ZnID0gUlVOX1NJWkVTW3RoaXMuY2hvc2VuUnVuXTtcbiAgICAgICAgY29uc3QgYkNmZyA9IEJPT0tfVFlQRVNbdGhpcy5jaG9zZW5Cb29rXTtcbiAgICAgICAgY29uc3QgZXN0TWF0ZXJpYWxGbG9yaW5zID0gY29zdHMucGFwZXIgKiAxLjIgKyBjb3N0cy5pbmsgKiAxLjIgKyBjb3N0cy51cGtlZXA7XG4gICAgICAgIGNvbnN0IHVuaXRDb3N0ID0gKGVzdE1hdGVyaWFsRmxvcmlucyAvIHJDZmcuY29waWVzKS50b0ZpeGVkKDIpO1xuICAgICAgICBjb25zdCBlc3RSZXZlbnVlID0gTWF0aC5yb3VuZChcbiAgICAgICAgICBiQ2ZnLmJhc2VQcmljZVBlckJhdGNoICpcbiAgICAgICAgICAgIHJDZmcucmV2ZW51ZU11bHRpcGxpZXIgKlxuICAgICAgICAgICAgdGhpcy5zaW0uZ2V0UHJpY2VCb251c011bHRpcGxpZXIoKVxuICAgICAgICApO1xuXG4gICAgICAgIGNvbnN0IGVjb0JveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBlY29Cb3guY2xhc3NOYW1lID0gJ2Vjb25vbWljcy1ib3gnO1xuICAgICAgICBlY29Cb3guaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXY+PHN0cm9uZz5Db3N0czo8L3N0cm9uZz4gJHtjb3N0cy5wYXBlcn0gUGFwZXIgXHUwMEI3ICR7Y29zdHMuaW5rfSBJbmsgXHUwMEI3ICR7Y29zdHMudXBrZWVwfSBGbCBhbGxveSB1cGtlZXA8L2Rpdj5cbiAgICAgICAgICA8ZGl2PjxzdHJvbmc+VW5pdCBFY29ub21pY3M6PC9zdHJvbmc+IH4ke3VuaXRDb3N0fSBGbC9ib29rIFx1MDBCNyBFc3QuIFNhbGU6IDxzdHJvbmc+JHtlc3RSZXZlbnVlfSsgRmw8L3N0cm9uZz4gXHUwMEI3IEltcGFjdDogPHN0cm9uZz4ke3JDZmcuaW1wYWN0TXVsdGlwbGllcn1cdTAwRDc8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgICAgcHJlc3NTZWMuYXBwZW5kQ2hpbGQoZWNvQm94KTtcblxuICAgICAgICBjb25zdCBjYW5BZmZvcmQgPVxuICAgICAgICAgIHRoaXMuc2ltLnBhcGVyID49IGNvc3RzLnBhcGVyICYmXG4gICAgICAgICAgdGhpcy5zaW0uaW5rID49IGNvc3RzLmluayAmJlxuICAgICAgICAgIHRoaXMuc2ltLmZsb3JpbnMgPj0gY29zdHMudXBrZWVwO1xuXG4gICAgICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIHN0YXJ0QnRuLmNsYXNzTmFtZSA9ICdidG4gYnRuLXByaW1hcnknO1xuICAgICAgICBzdGFydEJ0bi5zdHlsZS53aWR0aCA9ICcxMDAlJztcbiAgICAgICAgc3RhcnRCdG4udGV4dENvbnRlbnQgPSBjYW5BZmZvcmRcbiAgICAgICAgICA/IGBTdGFydCBQcmludCBSdW4gKCR7ckNmZy5jb3BpZXN9ICR7YkNmZy5zaG9ydE5hbWV9cylgXG4gICAgICAgICAgOiAnTmVlZCBNb3JlIFBhcGVyLCBJbmssIG9yIEZsb3JpbnMnO1xuICAgICAgICBzdGFydEJ0bi5kaXNhYmxlZCA9ICFjYW5BZmZvcmQ7XG4gICAgICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT5cbiAgICAgICAgICB0aGlzLnNpbS5zdGFydFByaW50UnVuKHRvd25JZCwgdGhpcy5jaG9zZW5Cb29rLCB0aGlzLmNob3NlblJ1bilcbiAgICAgICAgKTtcbiAgICAgICAgcHJlc3NTZWMuYXBwZW5kQ2hpbGQoc3RhcnRCdG4pO1xuICAgICAgfVxuICAgICAgcm9vdC5hcHBlbmRDaGlsZChwcmVzc1NlYyk7XG5cbiAgICAgIC8vIDQuIFJlYWR5IFN0b2NrICYgU2hpcHBpbmcgRGlzcGF0Y2hcbiAgICAgIGlmIChsb2NhbFN0b2NrLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3Qgc2hpcFNlYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBzaGlwU2VjLmNsYXNzTmFtZSA9ICdkcmF3ZXItc2VjdGlvbic7XG4gICAgICAgIHNoaXBTZWMuaW5uZXJIVE1MID0gYDxkaXYgY2xhc3M9XCJzZWN0aW9uLWhlYWRpbmdcIj48c3Bhbj5SZWFkeSBCb29rcyB0byBTaGlwPC9zcGFuPjxzcGFuPiR7bG9jYWxTdG9jay5sZW5ndGh9IGJhdGNoJHtsb2NhbFN0b2NrLmxlbmd0aCA+IDEgPyAnZXMnIDogJyd9PC9zcGFuPjwvZGl2PmA7XG5cbiAgICAgICAgZm9yIChjb25zdCBzdGsgb2YgbG9jYWxTdG9jaykge1xuICAgICAgICAgIGNvbnN0IGJDZmcgPSBCT09LX1RZUEVTW3N0ay5ib29rVHlwZV07XG4gICAgICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICAgIGl0ZW0uc3R5bGUubWFyZ2luQm90dG9tID0gJzhweCc7XG4gICAgICAgICAgaXRlbS5pbm5lckhUTUwgPSBgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMy41cHg7Zm9udC13ZWlnaHQ6NzAwO21hcmdpbi1ib3R0b206NHB4O1wiPiR7YkNmZy5pY29ufSAke3N0ay5jb3BpZXN9ICR7YkNmZy5uYW1lfXMke3N0ay5xdWFsaXR5Qm9udXMgPiAxID8gJyBcdTI3MjgnIDogJyd9PC9kaXY+YDtcblxuICAgICAgICAgIGNvbnN0IGJ0bldyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgICBidG5XcmFwLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgICAgICAgYnRuV3JhcC5zdHlsZS5mbGV4V3JhcCA9ICd3cmFwJztcbiAgICAgICAgICBidG5XcmFwLnN0eWxlLmdhcCA9ICc1cHgnO1xuXG4gICAgICAgICAgLy8gU2hvdyBtYXRjaGluZyBhY3RpdmUgb3JkZXJzIGZpcnN0LCB0aGVuIGJlc3QgdHJhZGUgZGVzdGluYXRpb25zXG4gICAgICAgICAgY29uc3QgbWF0Y2hpbmdPcmRlcnMgPSB0aGlzLnNpbS5vcmRlcnMuZmlsdGVyKFxuICAgICAgICAgICAgKG8pID0+IG8uYm9va1R5cGUgPT09IHN0ay5ib29rVHlwZSAmJiBvLnRvd25JZCAhPT0gdG93bklkXG4gICAgICAgICAgKTtcbiAgICAgICAgICBjb25zdCBzaG93blRvd25zID0gbmV3IFNldDxUb3duSWQ+KCk7XG5cbiAgICAgICAgICBmb3IgKGNvbnN0IG9yZCBvZiBtYXRjaGluZ09yZGVycykge1xuICAgICAgICAgICAgc2hvd25Ub3ducy5hZGQob3JkLnRvd25JZCk7XG4gICAgICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgICAgIGJ0bi5jbGFzc05hbWUgPSBvcmQudXJnZW50ID8gJ2J0biBidG4tcHJpbWFyeScgOiAnYnRuIGJ0bi1ncmVlbic7XG4gICAgICAgICAgICBidG4uc3R5bGUuZm9udFNpemUgPSAnMTIuNXB4JztcbiAgICAgICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGBTaGlwIC0+ICR7VE9XTlNbb3JkLnRvd25JZF0ubmFtZX0gKCske29yZC5ib251c0Zsb3JpbnN9IEZsIE9yZGVyKWA7XG4gICAgICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PlxuICAgICAgICAgICAgICB0aGlzLnNpbS5zaGlwU3RvY2soc3RrLmlkLCBvcmQudG93bklkLCBvcmQuaWQpXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgYnRuV3JhcC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEZhbGxiYWNrOiB1cCB0byAyIG90aGVyIHRvd25zXG4gICAgICAgICAgZm9yIChjb25zdCBvdGhlciBvZiBPYmplY3QudmFsdWVzKFRPV05TKSkge1xuICAgICAgICAgICAgaWYgKG90aGVyLmlkID09PSB0b3duSWQgfHwgc2hvd25Ub3ducy5oYXMob3RoZXIuaWQpKSBjb250aW51ZTtcbiAgICAgICAgICAgIGlmIChidG5XcmFwLmNoaWxkcmVuLmxlbmd0aCA+PSAzKSBicmVhaztcbiAgICAgICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4nO1xuICAgICAgICAgICAgYnRuLnN0eWxlLmZvbnRTaXplID0gJzEyLjVweCc7XG4gICAgICAgICAgICBidG4udGV4dENvbnRlbnQgPSBgU2hpcCAtPiAke290aGVyLm5hbWV9YDtcbiAgICAgICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnNoaXBTdG9jayhzdGsuaWQsIG90aGVyLmlkKSk7XG4gICAgICAgICAgICBidG5XcmFwLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaXRlbS5hcHBlbmRDaGlsZChidG5XcmFwKTtcbiAgICAgICAgICBzaGlwU2VjLmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgICAgICB9XG4gICAgICAgIHJvb3QuYXBwZW5kQ2hpbGQoc2hpcFNlYyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gQWN0aXZlIEV1cm9wZWFuIEJvb2sgT3JkZXJzIG92ZXJ2aWV3XG4gICAgY29uc3Qgb3JkU2VjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgb3JkU2VjLmNsYXNzTmFtZSA9ICdkcmF3ZXItc2VjdGlvbic7XG4gICAgb3JkU2VjLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwic2VjdGlvbi1oZWFkaW5nXCI+PHNwYW4+QWN0aXZlIEJvb2sgT3JkZXJzPC9zcGFuPjxzcGFuPiR7dGhpcy5zaW0ub3JkZXJzLmxlbmd0aH0gb3Blbjwvc3Bhbj48L2Rpdj5gO1xuICAgIGlmICh0aGlzLnNpbS5vcmRlcnMubGVuZ3RoID09PSAwKSB7XG4gICAgICBvcmRTZWMuaW5uZXJIVE1MICs9IGA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEzcHg7Y29sb3I6dmFyKC0taW5rLW11dGVkKTtcIj5OZXcgb3JkZXJzIGFycml2aW5nIGZyb20gbWVyY2hhbnRzIHNvb25cdTIwMjY8L2Rpdj5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IG9yZCBvZiB0aGlzLnNpbS5vcmRlcnMpIHtcbiAgICAgICAgY29uc3QgYkNmZyA9IEJPT0tfVFlQRVNbb3JkLmJvb2tUeXBlXTtcbiAgICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHJvdy5jbGFzc05hbWUgPSAnb3JkZXItaXRlbSc7XG4gICAgICAgIHJvdy5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPHNwYW4+JHtvcmQudXJnZW50ID8gJ1x1RDgzRFx1REQyNSAnIDogJyd9JHtiQ2ZnLmljb259IDxzdHJvbmc+JHtUT1dOU1tvcmQudG93bklkXS5uYW1lfTwvc3Ryb25nPiB3YW50cyAke2JDZmcubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXdlaWdodDo3MDA7Y29sb3I6JHtvcmQudXJnZW50ID8gJ3ZhcigtLXdheC1yZWQpJyA6ICd2YXIoLS12ZXJkaWdyaXMpJ307XCI+KyR7b3JkLmJvbnVzRmxvcmluc30gRmw8L3NwYW4+XG4gICAgICAgIGA7XG4gICAgICAgIG9yZFNlYy5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgfVxuICAgIH1cbiAgICByb290LmFwcGVuZENoaWxkKG9yZFNlYyk7XG5cbiAgICB0aGlzLmRyYXdlckNvbnRlbnQuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5kcmF3ZXJDb250ZW50LmFwcGVuZENoaWxkKHJvb3QpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZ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QUFBLE1BQ0osYUFBYTtBQUFBLE1BQ2Isa0JBQWtCO0FBQUEsTUFDbEIsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULGFBQWE7QUFBQSxRQUNmO0FBQUEsUUFDQTtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsYUFBYTtBQUFBLFFBQ2Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxhQUFhO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osYUFBYTtBQUFBLE1BQ2Isa0JBQWtCO0FBQUEsTUFDbEIsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULGFBQWE7QUFBQSxRQUNmO0FBQUEsUUFDQTtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsYUFBYTtBQUFBLFFBQ2Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxhQUFhO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osYUFBYTtBQUFBLE1BQ2Isa0JBQWtCO0FBQUEsTUFDbEIsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULGFBQWE7QUFBQSxRQUNmO0FBQUEsUUFDQTtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsYUFBYTtBQUFBLFFBQ2Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxhQUFhO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVPLE1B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Q25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFFBQVE7QUFBQSxJQUNsQjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBRW5DLFFBQUksYUFBYSxLQUFLLE1BQU07QUFDMUIsYUFBUSxLQUFLLE1BQU0sU0FBUyxVQUFVLEtBQXlCO0FBQUEsSUFDakUsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxJQUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsR0FBRyxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLGFBQWE7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsV0FBVyxJQUFZO0FBQ3JCLFlBQUksV0FBVyxFQUFFO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
