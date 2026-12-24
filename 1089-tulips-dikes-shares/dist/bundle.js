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

  // ../tmp/pf-build-phaser-shim-l1nsG4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-l1nsG4/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/gameData.ts
  var POLDER_BUILD_COST = 160;
  var POLDER_UPGRADE_COST = 220;
  var POLDER_LV1_ACRES = 20;
  var POLDER_LV2_ACRES = 45;
  var POLDER_LV1_INCOME = 45;
  var POLDER_LV2_INCOME = 100;
  var ERAS = [
    {
      turn: 0,
      year: 1602,
      season: "Spring",
      headline: "VOC Charter Signed",
      eraNote: "Amsterdam launches the world\u2019s first joint-stock company so everyday merchants can share sea-voyage risk.",
      tulipMultiplier: 1
    },
    {
      turn: 1,
      year: 1604,
      season: "Autumn",
      headline: "First Spice Fleets",
      eraNote: "Spice ships brave autumn gales. Smart captains protect the hull when storms hit.",
      tulipMultiplier: 1.02
    },
    {
      turn: 2,
      year: 1608,
      season: "Spring",
      headline: "Amsterdam Bourse Opens",
      eraNote: "Merchants now trade fractional shares openly in the courtyard exchange.",
      tulipMultiplier: 1.05
    },
    {
      turn: 3,
      year: 1612,
      season: "Spring",
      headline: "Beemster Polder Drained",
      eraNote: "Windmill pumps turn flooded sea-beds into rich, steady-income Dutch farmland.",
      tulipMultiplier: 1.08
    },
    {
      turn: 4,
      year: 1616,
      season: "Autumn",
      headline: "Baltic Grain Boom",
      eraNote: "Steady grain trade feeds Europe while funding new dikes and shipyards.",
      tulipMultiplier: 1.12
    },
    {
      turn: 5,
      year: 1620,
      season: "Spring",
      headline: "Levant Silk Expansion",
      eraNote: "Mediterranean silk voyages offer balanced risk and handsome dividends.",
      tulipMultiplier: 1.16
    },
    {
      turn: 6,
      year: 1624,
      season: "Autumn",
      headline: "North Sea Gales",
      eraNote: "Stormy seas remind traders why polder farmland and fractional shares protect wealth.",
      tulipMultiplier: 1.22
    },
    {
      turn: 7,
      year: 1628,
      season: "Spring",
      headline: "Golden Age Prosperity",
      eraNote: "Amsterdam warehouses overflow with spices, grain, and rare Ottoman tulip bulbs.",
      tulipMultiplier: 1.32
    },
    {
      turn: 8,
      year: 1632,
      season: "Spring",
      headline: "Rare Tulips in Fashion",
      eraNote: "Flamed petals like Semper Augustus catch collectors\u2019 eyes. Watch the Fundamental Value line!",
      tulipMultiplier: 1.55
    },
    {
      turn: 9,
      year: 1634,
      season: "Autumn",
      headline: "Tulip Bidding Heats Up",
      eraNote: "Traders begin bidding for bulbs hoping someone else will pay even more next season.",
      tulipMultiplier: 2.15
    },
    {
      turn: 10,
      year: 1635,
      season: "Spring",
      headline: "Tavern Auctions Surge",
      eraNote: "Speculative bidding pushes tulip prices past 2.5\xD7 their true horticultural value!",
      tulipMultiplier: 3.1
    },
    {
      turn: 11,
      year: 1635,
      season: "Autumn",
      headline: "Tulip Fever Spreads",
      eraNote: "Bakers and weavers trade looms for single bulbs\u2014classic signs of an asset bubble.",
      tulipMultiplier: 4.4
    },
    {
      turn: 12,
      year: 1636,
      season: "Spring",
      headline: "Speculative Frenzy!",
      eraNote: "A single Semper Augustus now costs as much as a canal-side townhouse!",
      tulipMultiplier: 6.1
    },
    {
      turn: 13,
      year: 1636,
      season: "Autumn",
      headline: "Peak Mania Approaches",
      eraNote: "Prices tower 7\xD7 above Fundamental Value. Discipline now separates winners from ruin.",
      tulipMultiplier: 7.4
    },
    {
      turn: 14,
      year: 1637,
      season: "Winter",
      headline: "February 1637 Peak!",
      eraNote: "Auction halls are packed, yet cautious buyers are quietly stepping back\u2026",
      tulipMultiplier: 8.2
    },
    {
      turn: 15,
      year: 1637,
      season: "Spring",
      headline: "THE TULIP BUBBLE POPS!",
      eraNote: "Buyers vanish overnight in Haarlem and Amsterdam! Bulb prices collapse back to Fundamental Value.",
      tulipMultiplier: 0.92,
      isCrash: true
    },
    {
      turn: 16,
      year: 1637,
      season: "Summer",
      headline: "Golden Age Reckoning",
      eraNote: "The dust settles. Real farmland and diversified shipping endure long after the mania fades.",
      tulipMultiplier: 1,
      isFinal: true
    }
  ];
  var ROUTE_TEMPLATES = [
    {
      routeId: "spice",
      routeName: "Spice Isles (East Indies)",
      shipNames: ["De Gouden Leeuw", "Batavia Star", "Halve Maen", "Oost-Indi\xEB"],
      baseCost: 400,
      expectedReturnMult: 1.85,
      stormChance: 0.42,
      durationSeasons: 1,
      riskLabel: "High",
      description: "High-value nutmeg & pepper cargo. Big dividends, fierce monsoon storms."
    },
    {
      routeId: "silk",
      routeName: "Levant Silk & Dye",
      shipNames: ["De Zilveren Zeil", "Amstel Prins", "Middelland", "Witte Zwaan"],
      baseCost: 320,
      expectedReturnMult: 1.52,
      stormChance: 0.25,
      durationSeasons: 1,
      riskLabel: "Medium",
      description: "Fine Mediterranean silk & saffron. Balanced reward and moderate sea risk."
    },
    {
      routeId: "grain",
      routeName: "Baltic Grain Route",
      shipNames: ["Korenbloem", "Noordster", "Fluyt Vrede", "De Windmolen"],
      baseCost: 240,
      expectedReturnMult: 1.32,
      stormChance: 0.12,
      durationSeasons: 1,
      riskLabel: "Low",
      description: "Reliable northern grain trade. Modest profit, calm waters."
    }
  ];
  var TULIP_TEMPLATES = [
    {
      id: "semper",
      name: "Semper Augustus",
      subtitle: "Rare crimson-and-white flamed petals",
      fundamentalValue: 90,
      volatility: 1.15
    },
    {
      id: "viceroy",
      name: "Viceroy",
      subtitle: "Deep violet & gold feathered bloom",
      fundamentalValue: 55,
      volatility: 1
    },
    {
      id: "admiral",
      name: "Admiral van der Eyck",
      subtitle: "Popular cherry-striped garden bulb",
      fundamentalValue: 30,
      volatility: 0.9
    }
  ];
  var INITIAL_CONCEPTS = [
    {
      id: "joint_stock",
      term: "Joint-Stock Share",
      shortDef: "Owning a fraction (like 25% or 50%) of a ship or company instead of paying for the whole thing alone.",
      realWorld: "Today, buying shares of stock lets everyday people own small pieces of companies and share both profits and risks.",
      unlocked: true
    },
    {
      id: "diversification",
      term: "Diversification",
      shortDef: "Spreading your money across different investments\u2014like farmland, grain ships, and spice ships\u2014so one bad storm cannot wipe you out.",
      realWorld: "Families diversify savings across index funds, bonds, and cash rather than putting everything into one single stock.",
      unlocked: false
    },
    {
      id: "risk_management",
      term: "Risk Management (Jettison)",
      shortDef: "Accepting a smaller, predictable loss (tossing heavy cargo in a gale) to avoid a catastrophic total loss (sinking the whole ship).",
      realWorld: "Insurance, emergency funds, and stop-loss rules work the same way: small protections prevent disasters.",
      unlocked: false
    },
    {
      id: "dividend",
      term: "Dividend",
      shortDef: "Your share of the profits paid out to shareholders when a voyage or company earns money.",
      realWorld: "Many real-world companies pay quarterly cash dividends that investors can reinvest to grow wealth over time.",
      unlocked: false
    },
    {
      id: "polder",
      term: "Polder & Steady Cash Flow",
      shortDef: "Low-lying farmland drained by windmills. It costs money up front, then pays reliable, low-risk income every single season.",
      realWorld: "Building steady income streams (like skills, savings interest, or rental property) anchors your budget during market swings.",
      unlocked: false
    },
    {
      id: "fundamental_value",
      term: "Fundamental Value",
      shortDef: "What something is actually worth based on its real usefulness, scarcity, or earning power\u2014shown by the Delft-blue dashed line.",
      realWorld: "Comparing a company\u2019s stock price to its real earnings helps investors tell a fair bargain from an overpriced fad.",
      unlocked: false
    },
    {
      id: "speculative_bubble",
      term: "Speculative Bubble",
      shortDef: "When people buy an item only because they expect prices to keep rising, pushing Market Price far above Fundamental Value\u2014until buyers stop and prices crash!",
      realWorld: "From 1637 Tulip Mania to modern housing and tech manias, bubbles always burst when excitement outruns real value.",
      unlocked: false
    }
  ];
  var TUTORIAL_STEPS = [
    {
      step: 1,
      title: "Step 1: Fund Your First Spice Ship",
      text: "Welcome to 1602 Amsterdam! Instead of risking all \u0192600 on one vessel, joint-stock shares let you buy a fraction of a voyage.",
      hint: '\u{1F449} In the Exchange tab, buy a 25% or 50% share in the Spice Isles ship, then click "Next Season \u25B8".'
    },
    {
      step: 2,
      title: "Step 2: Weather the Rough Storm!",
      text: "A sudden monsoon gale has struck our spice ship! Smart merchants manage risk instead of gambling everything on luck.",
      hint: '\u{1F449} Choose "Jettison Cargo" in the storm pop-up to save the hull and bring home a safe partial profit.'
    },
    {
      step: 3,
      title: "Step 3: Reinvest Dividends into a Polder",
      text: "Well played! Your spice dividend has arrived. Now balance risky sea trade with steady, low-risk farmland.",
      hint: "\u{1F449} Tap any flooded blue tile on the left Polder Map to build a Windmill Pump (\u0192160), or buy another ship share."
    },
    {
      step: 4,
      title: "Step 4: Watch the Tulip Market",
      text: "Rare tulip bulbs are arriving in Amsterdam. Compare the red Market Price to the blue Fundamental Value line\u2014if mania strikes, sell before the bubble pops!",
      hint: '\u{1F449} Click the "\u{1F337} Tulips" tab to inspect the live price chart and complete your orientation.'
    }
  ];

  // src/scenes/MapScene.ts
  var MapScene = class extends import_phaser.default.Scene {
    sim;
    onReadyCallback;
    bgImage;
    mapBounds = { x: 0, y: 0, w: 1e3, h: 600 };
    waterSparkles = [];
    polderVisuals = [];
    shipVisuals = /* @__PURE__ */ new Map();
    ambientShip;
    laneGraphics;
    elapsed = 0;
    boundOnState;
    boundOnFloat;
    boundOnResize;
    constructor() {
      super({ key: "MapScene" });
    }
    bindSimulation(sim, onReady) {
      this.sim = sim;
      this.onReadyCallback = onReady;
    }
    preload() {
      this.load.image("harbor_map", "assets/backgrounds/harbor_map.png");
      this.load.image("windmill", "assets/sprites/windmill.png");
      this.load.image("merchant_ship", "assets/sprites/merchant_ship.png");
      this.load.image("storm_cloud", "assets/sprites/storm_cloud.png");
    }
    create() {
      this.polderVisuals = [];
      this.shipVisuals.clear();
      this.waterSparkles = [];
      this.elapsed = 0;
      this.bgImage = this.add.image(0, 0, "harbor_map").setOrigin(0.5, 0.5).setDepth(0);
      this.laneGraphics = this.add.graphics().setDepth(2);
      for (let i = 0; i < 16; i++) {
        const dot = this.add.circle(0, 0, 2.2, 16512746, 0.5).setDepth(1);
        dot.setData("nx", 0.62 + i * 37 % 34 / 100);
        dot.setData("ny", 0.16 + i * 53 % 74 / 100);
        dot.setData("phase", i * 0.7);
        this.waterSparkles.push(dot);
      }
      this.ambientShip = this.add.image(0, 0, "merchant_ship").setOrigin(0.5, 0.55).setDepth(5).setAlpha(0.95);
      for (let i = 0; i < 9; i++) {
        const bg = this.add.graphics().setDepth(3);
        const windmill = this.add.image(0, 0, "windmill").setOrigin(0.5, 0.72).setDepth(6).setVisible(false);
        const rotor = this.add.graphics().setDepth(7).setVisible(false);
        const label = this.add.text(0, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#153457",
          backgroundColor: "rgba(251,246,234,0.88)",
          padding: { x: 4, y: 2 }
        }).setOrigin(0.5, 0.5).setDepth(8);
        const sublabel = this.add.text(0, 0, "", {
          fontFamily: "Spectral, serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#fbf6ea",
          stroke: "#153457",
          strokeThickness: 3
        }).setOrigin(0.5, 0.5).setDepth(8);
        const zone = this.add.zone(0, 0, 80, 80).setInteractive({ useHandCursor: true }).setDepth(9);
        const pv = {
          id: i,
          zone,
          bg,
          windmill,
          rotor,
          label,
          sublabel,
          cx: 0,
          cy: 0,
          w: 80,
          h: 80,
          hovered: false
        };
        zone.on("pointerover", () => {
          pv.hovered = true;
          if (this.sim) this.drawPolderTile(pv, this.sim.getSnapshot());
        });
        zone.on("pointerout", () => {
          pv.hovered = false;
          if (this.sim) this.drawPolderTile(pv, this.sim.getSnapshot());
        });
        zone.on("pointerdown", () => {
          if (this.sim) {
            this.sim.buildOrUpgradePolder(pv.id);
          }
        });
        this.polderVisuals.push(pv);
      }
      this.boundOnState = (snap) => this.syncFromState(snap);
      this.boundOnFloat = (ev) => this.spawnFloatingText(ev);
      this.boundOnResize = (gameSize) => this.layout(gameSize.width, gameSize.height);
      if (this.sim) {
        this.sim.on("state-changed", this.boundOnState);
        this.sim.on("floating-text", this.boundOnFloat);
      }
      this.scale.on("resize", this.boundOnResize);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.sim && this.boundOnState) this.sim.off("state-changed", this.boundOnState);
        if (this.sim && this.boundOnFloat) this.sim.off("floating-text", this.boundOnFloat);
        if (this.boundOnResize) this.scale.off("resize", this.boundOnResize);
      });
      this.layout(this.scale.width, this.scale.height);
      if (this.sim) {
        this.syncFromState(this.sim.getSnapshot());
      }
      if (this.onReadyCallback) {
        this.onReadyCallback();
      }
    }
    layout(width, height) {
      const w = Math.max(200, width);
      const h = Math.max(160, height);
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      const bgScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const padX = Math.max(12, w * 0.03);
      const padY = Math.max(12, h * 0.06);
      this.mapBounds = {
        x: padX,
        y: padY,
        w: w - padX * 2,
        h: h - padY * 2
      };
      const gridX = this.mapBounds.x + this.mapBounds.w * 0.02;
      const gridY = this.mapBounds.y + this.mapBounds.h * 0.12;
      const gridW = this.mapBounds.w * 0.43;
      const gridH = this.mapBounds.h * 0.72;
      const gap = Math.max(6, Math.min(12, gridW * 0.03));
      const cellW = (gridW - gap * 2) / 3;
      const cellH = (gridH - gap * 2) / 3;
      for (const pv of this.polderVisuals) {
        const row = Math.floor(pv.id / 3);
        const col = pv.id % 3;
        pv.w = cellW;
        pv.h = cellH;
        pv.cx = gridX + col * (cellW + gap) + cellW / 2;
        pv.cy = gridY + row * (cellH + gap) + cellH / 2;
        pv.zone.setPosition(pv.cx, pv.cy).setSize(cellW, cellH);
        const wmScale = Math.min(cellW / 270, cellH / 240) * 0.92;
        pv.windmill.setPosition(pv.cx, pv.cy + cellH * 0.1).setScale(wmScale);
        pv.rotor.setPosition(pv.cx + wmScale * 8, pv.cy - cellH * 0.14);
        pv.label.setPosition(pv.cx, pv.cy + cellH * 0.34);
        pv.sublabel.setPosition(pv.cx, pv.cy - cellH * 0.34);
      }
      this.laneGraphics.clear();
      const harborX = this.mapBounds.x + this.mapBounds.w * 0.56;
      const harborY = this.mapBounds.y + this.mapBounds.h * 0.52;
      const lanes = [
        { tx: this.mapBounds.x + this.mapBounds.w * 0.94, ty: this.mapBounds.y + this.mapBounds.h * 0.24, color: 3042110 },
        { tx: this.mapBounds.x + this.mapBounds.w * 0.95, ty: this.mapBounds.y + this.mapBounds.h * 0.52, color: 13142571 },
        { tx: this.mapBounds.x + this.mapBounds.w * 0.93, ty: this.mapBounds.y + this.mapBounds.h * 0.8, color: 11022898 }
      ];
      for (const lane of lanes) {
        this.laneGraphics.lineStyle(2, lane.color, 0.45);
        const steps = 14;
        for (let s = 0; s < steps; s += 2) {
          const t0 = s / steps;
          const t1 = (s + 1) / steps;
          this.laneGraphics.beginPath();
          this.laneGraphics.moveTo(
            import_phaser.default.Math.Linear(harborX, lane.tx, t0),
            import_phaser.default.Math.Linear(harborY, lane.ty, t0)
          );
          this.laneGraphics.lineTo(
            import_phaser.default.Math.Linear(harborX, lane.tx, t1),
            import_phaser.default.Math.Linear(harborY, lane.ty, t1)
          );
          this.laneGraphics.strokePath();
        }
      }
      for (const dot of this.waterSparkles) {
        const nx = dot.getData("nx");
        const ny = dot.getData("ny");
        dot.setPosition(
          this.mapBounds.x + this.mapBounds.w * nx,
          this.mapBounds.y + this.mapBounds.h * ny
        );
      }
      const shipScale = Math.max(0.22, Math.min(0.42, this.mapBounds.w / 2200));
      this.ambientShip.setScale(shipScale);
      if (this.sim) {
        this.syncFromState(this.sim.getSnapshot());
      }
    }
    drawPolderTile(pv, snap) {
      const tile = snap.polders[pv.id];
      if (!tile) return;
      pv.bg.clear();
      const x = pv.cx - pv.w / 2;
      const y = pv.cy - pv.h / 2;
      const r = 8;
      const isTutorialHighlight = snap.tutorialStep === 3 && tile.level === 0;
      if (tile.level === 0) {
        pv.bg.fillStyle(pv.hovered ? 2975385 : 1986169, pv.hovered ? 0.68 : 0.56);
        pv.bg.fillRoundedRect(x, y, pv.w, pv.h, r);
        pv.bg.lineStyle(isTutorialHighlight ? 3 : 2, isTutorialHighlight ? 14919747 : 14411762, 0.9);
        pv.bg.strokeRoundedRect(x, y, pv.w, pv.h, r);
        pv.windmill.setVisible(false);
        pv.rotor.setVisible(false);
        pv.sublabel.setText("Flooded").setVisible(pv.h > 64 && pv.w > 70);
        pv.label.setFontSize(pv.w < 84 ? "10px" : "12px");
        pv.label.setText(pv.w < 84 ? `\u0192${POLDER_BUILD_COST}` : `Drain \u0192${POLDER_BUILD_COST}`).setColor("#153457");
      } else if (tile.level === 1) {
        pv.bg.fillStyle(pv.hovered ? 6067794 : 4948549, 0.62);
        pv.bg.fillRoundedRect(x, y, pv.w, pv.h, r);
        pv.bg.lineStyle(2.5, pv.hovered ? 14919747 : 13142571, 0.95);
        pv.bg.strokeRoundedRect(x, y, pv.w, pv.h, r);
        pv.windmill.setVisible(true).clearTint();
        pv.rotor.setVisible(false);
        pv.sublabel.setText(`+\u0192${tile.incomePerSeason}/szn`).setVisible(pv.h > 64 && pv.w > 70);
        pv.label.setFontSize(pv.w < 84 ? "10px" : "12px");
        pv.label.setText(
          pv.hovered ? pv.w < 84 ? `Up \u0192${POLDER_UPGRADE_COST}` : `Upgrade \u0192${POLDER_UPGRADE_COST}` : `${tile.acres} ac`
        ).setColor(pv.hovered ? "#8f5c14" : "#2e6b3e");
      } else {
        pv.bg.fillStyle(8169033, 0.68);
        pv.bg.fillRoundedRect(x, y, pv.w, pv.h, r);
        pv.bg.lineStyle(3, 14919747, 1);
        pv.bg.strokeRoundedRect(x, y, pv.w, pv.h, r);
        pv.windmill.setVisible(true).setTint(16774097);
        pv.rotor.setVisible(false);
        pv.sublabel.setText(`\u2605 +\u0192${tile.incomePerSeason}/szn`).setVisible(pv.h > 64 && pv.w > 70);
        pv.label.setFontSize(pv.w < 84 ? "10px" : "12px");
        pv.label.setText(`${tile.acres} ac MAX`).setColor("#8f5c14");
      }
    }
    drawRotor(g, radius, color) {
      g.clear();
      g.lineStyle(2.2, 6044180, 0.9);
      g.beginPath();
      g.moveTo(-radius, 0);
      g.lineTo(radius, 0);
      g.moveTo(0, -radius);
      g.lineTo(0, radius);
      g.strokePath();
      g.fillStyle(color, 0.85);
      g.fillRect(3, -3, radius - 4, 5);
      g.fillRect(-radius + 1, -2, radius - 4, 5);
      g.fillRect(-2, 3, 5, radius - 4);
      g.fillRect(-3, -radius + 1, 5, radius - 4);
      g.fillStyle(1389655, 1);
      g.fillCircle(0, 0, 3);
    }
    syncFromState(snap) {
      for (const pv of this.polderVisuals) {
        this.drawPolderTile(pv, snap);
      }
      const activeIds = new Set(snap.activeVoyages.map((v) => v.id));
      for (const [id, sv] of this.shipVisuals.entries()) {
        if (!activeIds.has(id)) {
          sv.container.destroy();
          this.shipVisuals.delete(id);
        }
      }
      const shipScale = Math.max(0.24, Math.min(0.42, this.mapBounds.w / 2050));
      snap.activeVoyages.forEach((v, idx) => {
        let sv = this.shipVisuals.get(v.id);
        if (!sv) {
          const container = this.add.container(0, 0).setDepth(10);
          const ship = this.add.image(0, 0, "merchant_ship").setOrigin(0.5, 0.55);
          const storm = this.add.image(0, -44, "storm_cloud").setOrigin(0.5, 0.5).setVisible(false);
          const badge = this.add.text(0, 28, "", {
            fontFamily: "SpaceMono, monospace",
            fontSize: "11px",
            fontStyle: "bold",
            color: "#fbf6ea",
            backgroundColor: "rgba(21,52,87,0.9)",
            padding: { x: 5, y: 2 }
          }).setOrigin(0.5, 0.5);
          container.add([ship, storm, badge]);
          sv = {
            id: v.id,
            routeId: v.routeId,
            container,
            ship,
            storm,
            badge,
            phase: idx * 1.4
          };
          this.shipVisuals.set(v.id, sv);
        }
        sv.ship.setScale(shipScale);
        sv.storm.setScale(shipScale * 0.95).setVisible(v.inStorm);
        const shortRoute = v.routeId === "spice" ? "Spice" : v.routeId === "silk" ? "Silk" : "Grain";
        sv.badge.setText(`${v.sharePct}% ${shortRoute}`);
      });
      this.ambientShip.setVisible(snap.activeVoyages.length === 0);
    }
    spawnFloatingText(ev) {
      let x = this.mapBounds.x + this.mapBounds.w * 0.72;
      let y = this.mapBounds.y + this.mapBounds.h * 0.45;
      if (ev.area === "polder") {
        if (ev.tileId !== void 0 && this.polderVisuals[ev.tileId]) {
          x = this.polderVisuals[ev.tileId].cx;
          y = this.polderVisuals[ev.tileId].cy - 12;
        } else {
          x = this.mapBounds.x + this.mapBounds.w * 0.24;
          y = this.mapBounds.y + this.mapBounds.h * 0.42;
        }
      }
      const txt = this.add.text(x, y, ev.text, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: ev.color,
        backgroundColor: "rgba(251,246,234,0.92)",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5, 0.5).setDepth(25);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 1450,
        ease: "Cubic.Out",
        onComplete: () => txt.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.elapsed += dt;
      for (const pv of this.polderVisuals) {
        if (pv.windmill.visible) {
          pv.windmill.setAngle(Math.sin(this.elapsed * 2.1 + pv.id * 0.9) * 2.4);
        }
      }
      for (const dot of this.waterSparkles) {
        const ph = dot.getData("phase") || 0;
        dot.setAlpha(0.2 + 0.35 * (0.5 + 0.5 * Math.sin(this.elapsed * 1.9 + ph)));
      }
      if (this.ambientShip.visible) {
        const baseX = this.mapBounds.x + this.mapBounds.w * 0.72;
        const baseY = this.mapBounds.y + this.mapBounds.h * 0.52;
        this.ambientShip.setPosition(
          baseX + Math.sin(this.elapsed * 0.45) * (this.mapBounds.w * 0.08),
          baseY + Math.cos(this.elapsed * 1.6) * 4
        );
        this.ambientShip.setAngle(Math.sin(this.elapsed * 1.8) * 3.5);
      }
      const harborX = this.mapBounds.x + this.mapBounds.w * 0.6;
      const seaX = this.mapBounds.x + this.mapBounds.w * 0.87;
      let index = 0;
      for (const sv of this.shipVisuals.values()) {
        const laneYNorm = sv.routeId === "grain" ? 0.28 : sv.routeId === "silk" ? 0.52 : 0.76;
        const t = 0.5 + 0.42 * Math.sin(this.elapsed * 0.65 + sv.phase);
        const sx = import_phaser.default.Math.Linear(harborX, seaX, t);
        const sy = this.mapBounds.y + this.mapBounds.h * laneYNorm + Math.sin(this.elapsed * 2.4 + index) * 4;
        sv.container.setPosition(sx, sy);
        sv.ship.setAngle(Math.sin(this.elapsed * 2.2 + sv.phase) * 4);
        if (sv.storm.visible) {
          sv.storm.setY(-42 + Math.sin(this.elapsed * 5) * 4);
        }
        index++;
      }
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

  // src/systems/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_harbor.mp3",
    coin: "assets/audio/sfx_coin.wav",
    windmill: "assets/audio/sfx_windmill.wav",
    bell: "assets/audio/sfx_bell.wav",
    storm: "assets/audio/sfx_storm.wav",
    bubble_pop: "assets/audio/sfx_bubble_pop.wav",
    click: "assets/audio/sfx_click.wav",
    fanfare: "assets/audio/sfx_fanfare.wav"
  };
  var AudioSystem = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "tulips_dikes_shares_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      try {
        await this.mgr.load(TRACKS);
        this.loaded = true;
      } catch {
      }
    }
    unlockAndStartBgm() {
      try {
        this.mgr.unlock();
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
        }
      } catch {
      }
    }
    playSfx(name) {
      try {
        this.mgr.unlock();
        this.mgr.playSfx(name, { jitter: 0.04 });
      } catch {
      }
    }
    toggleMute() {
      const next = this.mgr.toggleMute();
      if (!next && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/simulation.ts
  var MarketSimulation = class extends eventemitter3_default {
    screen = "title";
    turn = 0;
    treasury = 600;
    activeTab = "exchange";
    tutorialStep = 1;
    // 1..4, 0 = done
    polders = [];
    voyageOffers = [];
    activeVoyages = [];
    pendingStorm = null;
    tulips = [];
    concepts = [];
    shownPopups = /* @__PURE__ */ new Set();
    bubblePopped = false;
    peakTulipProfit = 0;
    realizedTulipProfit = 0;
    crashLoss = 0;
    totalDividendsEarned = 0;
    totalPolderEarned = 0;
    lastSeasonMessage = "Spring 1602: The Amsterdam Exchange opens its doors.";
    rngState = 1602;
    offerCounter = 0;
    constructor() {
      super();
      this.reset("title");
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    reset(initialScreen = "playing") {
      this.screen = initialScreen;
      this.turn = 0;
      this.treasury = 600;
      this.activeTab = "exchange";
      this.tutorialStep = 1;
      this.pendingStorm = null;
      this.activeVoyages = [];
      this.bubblePopped = false;
      this.peakTulipProfit = 0;
      this.realizedTulipProfit = 0;
      this.crashLoss = 0;
      this.totalDividendsEarned = 0;
      this.totalPolderEarned = 0;
      this.rngState = 1602;
      this.offerCounter = 0;
      this.shownPopups.clear();
      this.lastSeasonMessage = "Spring 1602: Welcome to Amsterdam! Fund your first spice voyage.";
      this.polders = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const id = r * 3 + c;
          const starter = id === 4;
          this.polders.push({
            id,
            row: r,
            col: c,
            level: starter ? 1 : 0,
            acres: starter ? POLDER_LV1_ACRES : 0,
            incomePerSeason: starter ? POLDER_LV1_INCOME : 0
          });
        }
      }
      this.concepts = INITIAL_CONCEPTS.map((c) => ({ ...c }));
      this.tulips = TULIP_TEMPLATES.map((t) => ({
        id: t.id,
        name: t.name,
        subtitle: t.subtitle,
        fundamentalValue: t.fundamentalValue,
        price: t.fundamentalValue,
        owned: 0,
        avgCost: 0,
        priceHistory: [t.fundamentalValue],
        fundamentalHistory: [t.fundamentalValue]
      }));
      this.generateVoyageOffers();
      this.emitChange();
    }
    startGame() {
      if (this.screen === "playing") return;
      this.reset("playing");
      this.emit("sfx", "bell");
    }
    setTab(tab) {
      if (this.activeTab === tab) return;
      this.activeTab = tab;
      this.emit("sfx", "click");
      if (tab === "tulips") {
        this.unlockConcept("fundamental_value", false);
        if (this.tutorialStep === 4) {
          this.tutorialStep = 0;
          this.emit("toast", "Orientation complete! Grow your polders, diversify voyages, and beat the 1637 Tulip Bubble.");
        }
      }
      this.emitChange();
    }
    skipTutorial() {
      this.tutorialStep = 0;
      this.emit("sfx", "click");
      this.emitChange();
    }
    generateVoyageOffers() {
      this.voyageOffers = ROUTE_TEMPLATES.map((tpl) => {
        const idx = (this.turn + this.offerCounter++) % tpl.shipNames.length;
        const costJitter = this.turn === 0 ? 1 : 0.92 + this.rand() * 0.18;
        const totalCost = Math.round(tpl.baseCost * costJitter / 20) * 20;
        return {
          id: `offer_${this.turn}_${tpl.routeId}_${this.offerCounter}`,
          routeId: tpl.routeId,
          shipName: tpl.shipNames[idx],
          routeName: tpl.routeName,
          totalCost,
          expectedReturnMult: tpl.expectedReturnMult,
          stormChance: tpl.stormChance,
          durationSeasons: tpl.durationSeasons,
          riskLabel: tpl.riskLabel,
          purchasedPct: 0
        };
      });
    }
    buyShare(offerId, pct) {
      if (this.screen !== "playing" || this.pendingStorm) return false;
      const offer = this.voyageOffers.find((o) => o.id === offerId);
      if (!offer) return false;
      const remainingPct = 100 - offer.purchasedPct;
      const actualPct = Math.min(pct, remainingPct);
      if (actualPct <= 0) return false;
      const cost = Math.round(offer.totalCost * actualPct / 100);
      if (this.treasury < cost) {
        this.emit("toast", `Need \u0192${cost} to buy a ${actualPct}% share in ${offer.shipName}.`);
        return false;
      }
      this.treasury -= cost;
      offer.purchasedPct += actualPct;
      const existing = this.activeVoyages.find((v) => v.id === offer.id);
      if (existing) {
        existing.invested += cost;
        existing.sharePct += actualPct;
      } else {
        this.activeVoyages.push({
          id: offer.id,
          routeId: offer.routeId,
          shipName: offer.shipName,
          routeName: offer.routeName,
          invested: cost,
          sharePct: actualPct,
          expectedReturnMult: offer.expectedReturnMult,
          stormChance: offer.stormChance,
          seasonsLeft: offer.durationSeasons,
          totalSeasons: offer.durationSeasons,
          stormResolved: false,
          jettisoned: false,
          inStorm: false
        });
      }
      this.emit("sfx", "bell");
      this.emit("floating-text", {
        area: "harbor",
        text: `-${cost}\u0192 (${actualPct}% share)`,
        color: "#153457"
      });
      if (this.activeVoyages.length >= 2) {
        this.unlockConcept("diversification", true);
      }
      if (this.tutorialStep === 1 && offer.routeId === "spice") {
        this.emit("toast", `Great! You bought a ${actualPct}% share in ${offer.shipName}. Now click "Next Season \u25B8"!`);
      }
      this.emitChange();
      return true;
    }
    buildOrUpgradePolder(tileId) {
      if (this.screen !== "playing" || this.pendingStorm) return false;
      const tile = this.polders.find((p) => p.id === tileId);
      if (!tile) return false;
      if (tile.level === 0) {
        if (this.treasury < POLDER_BUILD_COST) {
          this.emit("toast", `Need \u0192${POLDER_BUILD_COST} to build a Windmill Pump.`);
          return false;
        }
        this.treasury -= POLDER_BUILD_COST;
        tile.level = 1;
        tile.acres = POLDER_LV1_ACRES;
        tile.incomePerSeason = POLDER_LV1_INCOME;
        this.emit("sfx", "windmill");
        this.emit("floating-text", {
          area: "polder",
          tileId,
          text: `+${POLDER_LV1_ACRES} ac!`,
          color: "#2e6b3e"
        });
        this.unlockConcept("polder", true);
        if (this.tutorialStep === 3) {
          this.tutorialStep = 4;
          this.emit("toast", 'Windmill built! Now open the "\u{1F337} Tulips" tab to learn about Price vs. Fundamental Value.');
        }
        this.emitChange();
        return true;
      }
      if (tile.level === 1) {
        if (this.treasury < POLDER_UPGRADE_COST) {
          this.emit("toast", `Need \u0192${POLDER_UPGRADE_COST} to upgrade to a Twin-Pump Windmill.`);
          return false;
        }
        this.treasury -= POLDER_UPGRADE_COST;
        tile.level = 2;
        tile.acres = POLDER_LV2_ACRES;
        tile.incomePerSeason = POLDER_LV2_INCOME;
        this.emit("sfx", "windmill");
        this.emit("floating-text", {
          area: "polder",
          tileId,
          text: `Twin-Pump! +\u0192${POLDER_LV2_INCOME}/szn`,
          color: "#8f5c14"
        });
        this.emitChange();
        return true;
      }
      this.emit("toast", "This polder is already at maximum Twin-Pump fertility!");
      return false;
    }
    buyTulip(id) {
      if (this.screen !== "playing" || this.pendingStorm) return false;
      const tulip = this.tulips.find((t) => t.id === id);
      if (!tulip) return false;
      if (this.treasury < tulip.price) {
        this.emit("toast", `Need \u0192${tulip.price} to buy 1 ${tulip.name} bulb.`);
        return false;
      }
      const totalCostBefore = tulip.avgCost * tulip.owned;
      this.treasury -= tulip.price;
      tulip.owned += 1;
      tulip.avgCost = Math.round((totalCostBefore + tulip.price) / tulip.owned);
      this.emit("sfx", "coin");
      this.unlockConcept("fundamental_value", false);
      this.emitChange();
      return true;
    }
    sellTulip(id, sellAll = false) {
      if (this.screen !== "playing" || this.pendingStorm) return false;
      const tulip = this.tulips.find((t) => t.id === id);
      if (!tulip || tulip.owned <= 0) return false;
      const qty = sellAll ? tulip.owned : 1;
      const proceeds = qty * tulip.price;
      const costBasis = qty * tulip.avgCost;
      const profit = proceeds - costBasis;
      this.treasury += proceeds;
      tulip.owned -= qty;
      if (tulip.owned === 0) tulip.avgCost = 0;
      this.realizedTulipProfit += profit;
      if (this.realizedTulipProfit > this.peakTulipProfit) {
        this.peakTulipProfit = this.realizedTulipProfit;
      }
      this.emit("sfx", "coin");
      this.emit(
        "toast",
        `Sold ${qty}\xD7 ${tulip.name} for \u0192${proceeds} (${profit >= 0 ? "+" : ""}\u0192${profit}).`
      );
      this.emitChange();
      return true;
    }
    advanceSeason() {
      if (this.screen !== "playing" || this.pendingStorm) return;
      for (const v of this.activeVoyages) {
        if (!v.stormResolved) {
          const forceTutorialStorm = this.tutorialStep === 1 && v.routeId === "spice";
          const hitsStorm = forceTutorialStorm || this.rand() < v.stormChance;
          if (hitsStorm) {
            v.inStorm = true;
            const jettisonPayout = Math.round(v.invested * (1 + (v.expectedReturnMult - 1) * 0.35));
            const braveSuccessPayout = Math.round(v.invested * v.expectedReturnMult);
            this.pendingStorm = {
              voyageId: v.id,
              shipName: v.shipName,
              routeName: v.routeName,
              invested: v.invested,
              sharePct: v.sharePct,
              jettisonPayout,
              braveSuccessPayout,
              braveLossChance: v.routeId === "spice" ? 0.55 : v.routeId === "silk" ? 0.45 : 0.3
            };
            if (this.tutorialStep === 1) {
              this.tutorialStep = 2;
            }
            this.emit("sfx", "storm");
            this.emitChange();
            return;
          }
          v.stormResolved = true;
        }
      }
      this.completeSeasonAdvance();
    }
    resolveStorm(action) {
      if (!this.pendingStorm) return;
      const decision = this.pendingStorm;
      const voyage = this.activeVoyages.find((v) => v.id === decision.voyageId);
      this.pendingStorm = null;
      if (voyage) {
        voyage.stormResolved = true;
        voyage.inStorm = false;
        if (action === "jettison") {
          voyage.jettisoned = true;
          this.unlockConcept("risk_management", true);
          this.emit("sfx", "coin");
          this.emit("toast", `${voyage.shipName} jettisoned heavy cargo and rode out the gale safely!`);
        } else {
          const sank = this.rand() < decision.braveLossChance;
          if (sank) {
            this.activeVoyages = this.activeVoyages.filter((v) => v.id !== voyage.id);
            this.emit("sfx", "storm");
            this.emit("floating-text", {
              area: "harbor",
              text: `${voyage.shipName} lost!`,
              color: "#a83232"
            });
            this.emit("toast", `Disaster! ${voyage.shipName} was lost in the gale (-\u0192${voyage.invested}).`);
            this.unlockConcept("risk_management", true);
          } else {
            this.emit("sfx", "bell");
            this.emit("toast", `${voyage.shipName} braved the storm intact with full cargo!`);
          }
        }
      }
      this.advanceSeason();
    }
    completeSeasonAdvance() {
      const polderIncome = this.polders.reduce((sum, p) => sum + p.incomePerSeason, 0);
      if (polderIncome > 0) {
        this.treasury += polderIncome;
        this.totalPolderEarned += polderIncome;
        this.emit("floating-text", {
          area: "polder",
          text: `+\u0192${polderIncome} Polders`,
          color: "#2e6b3e"
        });
      }
      let dividendTotal = 0;
      const stillAtSea = [];
      for (const v of this.activeVoyages) {
        v.seasonsLeft -= 1;
        if (v.seasonsLeft <= 0) {
          const mult = v.jettisoned ? 1 + (v.expectedReturnMult - 1) * 0.35 : v.expectedReturnMult * (0.94 + this.rand() * 0.14);
          const payout = Math.round(v.invested * mult);
          dividendTotal += payout;
        } else {
          stillAtSea.push(v);
        }
      }
      this.activeVoyages = stillAtSea;
      if (dividendTotal > 0) {
        this.treasury += dividendTotal;
        this.totalDividendsEarned += dividendTotal;
        this.emit("sfx", "coin");
        this.emit("floating-text", {
          area: "harbor",
          text: `+\u0192${dividendTotal} Dividends`,
          color: "#b87614"
        });
        this.unlockConcept("dividend", false);
        if (this.tutorialStep === 2) {
          this.tutorialStep = 3;
        }
      } else if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      this.turn = Math.min(this.turn + 1, ERAS.length - 1);
      const era = ERAS[this.turn];
      const preCrashValue = this.getTulipPortfolioValue();
      for (const t of this.tulips) {
        const tpl = TULIP_TEMPLATES.find((x) => x.id === t.id);
        const nextFund = Math.round(tpl.fundamentalValue * (1 + this.turn * 0.012));
        t.fundamentalValue = nextFund;
        let mult = era.tulipMultiplier;
        if (era.isCrash) {
          mult = 0.85 + this.rand() * 0.18;
        } else if (mult > 1.5) {
          mult = 1 + (mult - 1) * tpl.volatility * (0.95 + this.rand() * 0.12);
        } else {
          mult = mult * (0.96 + this.rand() * 0.08);
        }
        t.price = Math.max(12, Math.round(nextFund * mult));
        t.priceHistory.push(t.price);
        t.fundamentalHistory.push(nextFund);
      }
      if (era.isCrash) {
        this.bubblePopped = true;
        const postCrashValue = this.getTulipPortfolioValue();
        this.crashLoss = Math.max(0, preCrashValue - postCrashValue);
        this.emit("sfx", "bubble_pop");
        this.unlockConcept("speculative_bubble", true);
      } else if (this.getBubbleRatio() >= 2.6 && !this.shownPopups.has("speculative_bubble")) {
        this.unlockConcept("speculative_bubble", true);
      }
      this.generateVoyageOffers();
      const parts = [`${era.season} ${era.year}: ${era.headline}.`];
      if (polderIncome > 0) parts.push(`Polders +\u0192${polderIncome}`);
      if (dividendTotal > 0) parts.push(`Dividends +\u0192${dividendTotal}`);
      this.lastSeasonMessage = parts.join(" \u2022 ");
      this.emit("toast", this.lastSeasonMessage);
      if (era.isFinal) {
        this.screen = "gameover";
        this.emit("sfx", "fanfare");
      }
      this.emitChange();
    }
    unlockConcept(id, showPopup) {
      const entry = this.concepts.find((c) => c.id === id);
      if (!entry) return;
      entry.unlocked = true;
      if (showPopup && !this.shownPopups.has(id)) {
        this.shownPopups.add(id);
        this.emit("concept-popup", entry);
      }
    }
    getTulipPortfolioValue() {
      return this.tulips.reduce((sum, t) => sum + t.owned * t.price, 0);
    }
    getPolderAssetValue() {
      return this.polders.reduce((sum, p) => {
        if (p.level === 1) return sum + POLDER_BUILD_COST;
        if (p.level === 2) return sum + POLDER_BUILD_COST + POLDER_UPGRADE_COST;
        return sum;
      }, 0);
    }
    getActiveShipValue() {
      return this.activeVoyages.reduce((sum, v) => sum + v.invested, 0);
    }
    getBubbleRatio() {
      const avgRatio = this.tulips.reduce((sum, t) => sum + t.price / Math.max(1, t.fundamentalValue), 0) / this.tulips.length;
      return Math.round(avgRatio * 10) / 10;
    }
    computeDiversification() {
      const polderVal = this.getPolderAssetValue();
      const shipVal = this.getActiveShipValue();
      const tulipVal = this.getTulipPortfolioValue();
      const total = Math.max(1, this.treasury + polderVal + shipVal + tulipVal);
      const drainedCount = this.polders.filter((p) => p.level > 0).length;
      const tulipShare = tulipVal / total;
      const polderShare = polderVal / total;
      let score = 45;
      score += Math.min(25, drainedCount * 7);
      score += Math.min(20, this.activeVoyages.length * 10);
      if (polderShare >= 0.2 && polderShare <= 0.65) score += 10;
      if (tulipShare > 0.45 && this.getBubbleRatio() > 2.2) score -= 35;
      score = Math.max(10, Math.min(100, Math.round(score)));
      const label = score >= 72 ? "Diversified" : score >= 45 ? "Balanced" : "Concentrated";
      return { score, label };
    }
    getSnapshot() {
      const era = ERAS[this.turn];
      const polderVal = this.getPolderAssetValue();
      const shipVal = this.getActiveShipValue();
      const tulipVal = this.getTulipPortfolioValue();
      const netWorth = Math.round(this.treasury + polderVal + shipVal + tulipVal);
      const polderAcres = this.polders.reduce((sum, p) => sum + p.acres, 0);
      const polderIncome = this.polders.reduce((sum, p) => sum + p.incomePerSeason, 0);
      const div = this.computeDiversification();
      return {
        screen: this.screen,
        turn: this.turn,
        year: era.year,
        season: era.season,
        headline: era.headline,
        treasury: Math.round(this.treasury),
        netWorth,
        score: netWorth,
        polderAcres,
        polderIncome,
        diversificationScore: div.score,
        riskLabel: div.label,
        activeTab: this.activeTab,
        tutorialStep: this.tutorialStep,
        polders: this.polders.map((p) => ({ ...p })),
        voyageOffers: this.voyageOffers.map((o) => ({ ...o })),
        activeVoyages: this.activeVoyages.map((v) => ({ ...v })),
        pendingStorm: this.pendingStorm ? { ...this.pendingStorm } : null,
        tulips: this.tulips.map((t) => ({
          ...t,
          priceHistory: [...t.priceHistory],
          fundamentalHistory: [...t.fundamentalHistory]
        })),
        bubbleRatio: this.getBubbleRatio(),
        bubblePopped: this.bubblePopped,
        peakTulipProfit: Math.round(this.peakTulipProfit),
        crashLoss: Math.round(this.crashLoss),
        totalDividendsEarned: Math.round(this.totalDividendsEarned),
        totalPolderEarned: Math.round(this.totalPolderEarned),
        concepts: this.concepts.map((c) => ({ ...c })),
        lastSeasonMessage: this.lastSeasonMessage
      };
    }
    emitChange() {
      this.emit("state-changed", this.getSnapshot());
    }
  };

  // src/ui/DashboardUI.ts
  var DashboardUI = class {
    sim;
    audio;
    toastTimer = null;
    activeConceptPopup = null;
    // Cached DOM references
    eraSubtitle = document.getElementById("era-subtitle");
    statTreasury = document.getElementById("stat-treasury");
    statNetworth = document.getElementById("stat-networth");
    statPolders = document.getElementById("stat-polders");
    statRisk = document.getElementById("stat-risk");
    btnAdvance = document.getElementById("btn-advance");
    btnMute = document.getElementById("btn-mute");
    tulipAlertDot = document.getElementById("tulip-alert-dot");
    panelExchange = document.getElementById("panel-exchange");
    panelTulips = document.getElementById("panel-tulips");
    panelConcepts = document.getElementById("panel-concepts");
    tutorialDock = document.getElementById("tutorial-dock");
    tutorialStepBadge = document.getElementById("tutorial-step-badge");
    tutorialTitle = document.getElementById("tutorial-title");
    tutorialText = document.getElementById("tutorial-text");
    tutorialHint = document.getElementById("tutorial-action-hint");
    btnSkipTutorial = document.getElementById("btn-skip-tutorial");
    seasonToast = document.getElementById("season-toast");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.bindStaticEvents();
      this.sim.on("state-changed", (snap) => this.render(snap));
      this.sim.on("toast", (msg) => this.showToast(msg));
      this.sim.on("concept-popup", (concept) => {
        this.activeConceptPopup = concept;
        this.render(this.sim.getSnapshot());
      });
      this.sim.on("sfx", (name) => this.audio.playSfx(name));
    }
    markSceneReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Begin Trading \u2693";
    }
    bindStaticEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.startGame();
      });
      this.btnAdvance.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.advanceSeason();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.btnSkipTutorial.addEventListener("click", () => {
        this.sim.skipTutorial();
      });
      document.querySelectorAll(".dash-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          const tab = btn.dataset.tab;
          if (tab) this.sim.setTab(tab);
        });
      });
      this.panelExchange.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-buy-share]");
        if (!btn) return;
        this.audio.unlockAndStartBgm();
        const offerId = btn.dataset.offerId;
        const pct = Number(btn.dataset.buyShare);
        this.sim.buyShare(offerId, pct);
      });
      this.panelTulips.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-tulip-action]");
        if (!btn) return;
        this.audio.unlockAndStartBgm();
        const id = btn.dataset.tulipId;
        const action = btn.dataset.tulipAction;
        if (action === "buy") this.sim.buyTulip(id);
        else if (action === "sell1") this.sim.sellTulip(id, false);
        else if (action === "sellall") this.sim.sellTulip(id, true);
      });
    }
    showToast(msg) {
      this.seasonToast.textContent = msg;
      this.seasonToast.classList.remove("hidden");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.seasonToast.classList.add("hidden");
      }, 4200);
    }
    render(snap) {
      const titleVisible = snap.screen === "title";
      const modalVisible = snap.screen === "gameover" || snap.pendingStorm !== null || this.activeConceptPopup !== null;
      this.titleOverlay.classList.toggle("hidden", !titleVisible);
      document.getElementById("game-root")?.classList.toggle("overlay-active", titleVisible || modalVisible);
      this.eraSubtitle.textContent = `${snap.season} ${snap.year} \u2022 ${snap.headline}`;
      this.statTreasury.textContent = `\u0192 ${snap.treasury.toLocaleString()}`;
      this.statNetworth.textContent = `\u0192 ${snap.netWorth.toLocaleString()}`;
      this.statPolders.textContent = `${snap.polderAcres} ac (+\u0192${snap.polderIncome})`;
      this.statRisk.textContent = snap.riskLabel;
      this.statRisk.className = "stat-value " + (snap.riskLabel === "Diversified" ? "badge-diversified" : snap.riskLabel === "Balanced" ? "badge-balanced" : "badge-concentrated");
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      this.btnAdvance.disabled = snap.screen !== "playing" || snap.pendingStorm !== null;
      const shouldPulseNext = snap.screen === "playing" && snap.tutorialStep === 1 && snap.activeVoyages.length > 0;
      this.btnAdvance.classList.toggle("pulse-ready", shouldPulseNext);
      const tulipAlert = snap.bubbleRatio >= 2.2 || snap.tutorialStep === 4;
      this.tulipAlertDot.classList.toggle("hidden", !tulipAlert);
      document.querySelectorAll(".dash-tab").forEach((btn) => {
        const isActive = btn.dataset.tab === snap.activeTab;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
      this.panelExchange.classList.toggle("active", snap.activeTab === "exchange");
      this.panelTulips.classList.toggle("active", snap.activeTab === "tulips");
      this.panelConcepts.classList.toggle("active", snap.activeTab === "concepts");
      this.renderExchangeTab(snap);
      this.renderTulipsTab(snap);
      this.renderConceptsTab(snap);
      this.renderTutorialDock(snap);
      this.renderModals(snap);
    }
    renderExchangeTab(snap) {
      const offersHtml = snap.voyageOffers.map((o) => {
        const remaining = 100 - o.purchasedPct;
        const riskCls = o.riskLabel === "Low" ? "risk-low" : o.riskLabel === "Medium" ? "risk-med" : "risk-high";
        const highlight = snap.tutorialStep === 1 && o.routeId === "spice" ? "highlight-card" : "";
        const shareButtons = [25, 50, 100].map((pct) => {
          const cost = Math.round(o.totalCost * pct / 100);
          const disabled = pct > remaining || snap.treasury < cost || snap.pendingStorm !== null;
          return `<button class="share-btn" data-offer-id="${o.id}" data-buy-share="${pct}" ${disabled ? "disabled" : ""}>${pct}% (\u0192${cost})</button>`;
        }).join("");
        return `
          <div class="ledger-card ${highlight}">
            <div class="card-top">
              <div>
                <div class="card-title">${o.shipName}</div>
                <div class="card-sub">${o.routeName}</div>
              </div>
              <span class="risk-tag ${riskCls}">${o.riskLabel} Risk</span>
            </div>
            <div class="card-metrics">
              <span>Target Return: <strong>+${Math.round((o.expectedReturnMult - 1) * 100)}%</strong></span>
              <span>Storm Chance: <strong>${Math.round(o.stormChance * 100)}%</strong></span>
              ${o.purchasedPct > 0 ? `<span>Owned: <strong>${o.purchasedPct}%</strong></span>` : ""}
            </div>
            <div class="share-row">${shareButtons}</div>
          </div>
        `;
      }).join("");
      const activeHtml = snap.activeVoyages.length === 0 ? `<div class="card-sub">No ships currently at sea. Buy fractional shares above to launch voyages!</div>` : snap.activeVoyages.map(
        (v) => `
              <div class="active-voyage-row">
                <div>
                  <strong>${v.shipName}</strong> (${v.sharePct}% share)
                  <div class="card-sub">${v.routeName} \u2022 Invested \u0192${v.invested}</div>
                </div>
                <span class="risk-tag ${v.inStorm ? "risk-high" : "risk-low"}">
                  ${v.inStorm ? "\u26A1 In Storm!" : "At Sea"}
                </span>
              </div>
            `
      ).join("");
      this.panelExchange.innerHTML = `
      <div class="section-heading">
        <span>Joint-Stock Voyages (${snap.year})</span>
        <span class="card-sub">Pool risk with fractions</span>
      </div>
      ${offersHtml}
      <div class="section-heading">
        <span>Active Fleet at Sea (${snap.activeVoyages.length})</span>
      </div>
      ${activeHtml}
    `;
    }
    renderTulipsTab(snap) {
      const ratio = snap.bubbleRatio;
      const bannerCls = snap.bubblePopped ? "bubble-calm" : ratio >= 2.8 ? "bubble-mania" : ratio >= 1.6 ? "bubble-heated" : "bubble-calm";
      const bannerText = snap.bubblePopped ? "\u{1F4C9} Post-Crash 1637: Prices returned to Fundamental Value." : ratio >= 2.8 ? `\u{1F6A8} TULIP MANIA! Market is ${ratio.toFixed(1)}\xD7 Fundamental Value \u2014 Sell before it pops!` : ratio >= 1.6 ? `\u26A0\uFE0F Speculation Rising: Market is ${ratio.toFixed(1)}\xD7 Fundamental Value.` : `\u2705 Fair Pricing: Market is ${ratio.toFixed(1)}\xD7 Fundamental Value.`;
      const flagship = snap.tulips[0];
      const svgChart = this.buildTulipChartSvg(flagship.priceHistory, flagship.fundamentalHistory);
      const cardsHtml = snap.tulips.map((t) => {
        const multiple = (t.price / Math.max(1, t.fundamentalValue)).toFixed(1);
        const canBuy = snap.treasury >= t.price && snap.pendingStorm === null;
        const canSell = t.owned > 0 && snap.pendingStorm === null;
        const pnl = t.owned > 0 ? (t.price - t.avgCost) * t.owned : 0;
        return `
          <div class="ledger-card">
            <div class="card-top">
              <div>
                <div class="card-title">${t.name}</div>
                <div class="card-sub">${t.subtitle}</div>
              </div>
              <span class="risk-tag ${Number(multiple) >= 2.5 ? "risk-high" : Number(multiple) >= 1.5 ? "risk-med" : "risk-low"}">
                ${multiple}\xD7 Value
              </span>
            </div>
            <div class="card-metrics">
              <span>Market: <strong class="mono">\u0192${t.price}</strong></span>
              <span>Fundamental: <strong class="mono">\u0192${t.fundamentalValue}</strong></span>
              <span>Owned: <strong class="mono">${t.owned}</strong>${t.owned > 0 ? ` (${pnl >= 0 ? "+" : ""}\u0192${pnl})` : ""}</span>
            </div>
            <div class="tulip-actions">
              <button class="btn-secondary" data-tulip-id="${t.id}" data-tulip-action="buy" ${canBuy ? "" : "disabled"}>Buy 1 (\u0192${t.price})</button>
              <button class="btn-outline" data-tulip-id="${t.id}" data-tulip-action="sell1" ${canSell ? "" : "disabled"}>Sell 1</button>
              <button class="btn-danger" data-tulip-id="${t.id}" data-tulip-action="sellall" ${canSell ? "" : "disabled"}>Sell All</button>
            </div>
          </div>
        `;
      }).join("");
      this.panelTulips.innerHTML = `
      <div class="bubble-banner ${bannerCls}">${bannerText}</div>
      <div class="chart-box">
        <div class="chart-header">
          <strong>Semper Augustus Price Chart</strong>
          <div class="chart-legend">
            <span class="legend-market">\u2501 Market</span>
            <span class="legend-fundamental">\u2504 Fundamental</span>
          </div>
        </div>
        ${svgChart}
      </div>
      ${cardsHtml}
    `;
    }
    buildTulipChartSvg(prices, fundamentals) {
      const w = 320;
      const h = 124;
      const padL = 36;
      const padR = 10;
      const padT = 10;
      const padB = 20;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const maxVal = Math.max(160, ...prices, ...fundamentals) * 1.08;
      const count = Math.max(2, prices.length);
      const toPoints = (arr) => arr.map((v, i) => {
        const x = padL + i / (count - 1) * plotW;
        const y = padT + plotH - v / maxVal * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
      const pricePts = prices.length === 1 ? `${padL},${padT + plotH - prices[0] / maxVal * plotH} ${w - padR},${padT + plotH - prices[0] / maxVal * plotH}` : toPoints(prices);
      const fundPts = fundamentals.length === 1 ? `${padL},${padT + plotH - fundamentals[0] / maxVal * plotH} ${w - padR},${padT + plotH - fundamentals[0] / maxVal * plotH}` : toPoints(fundamentals);
      return `
      <svg class="tulip-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Tulip market price versus fundamental value chart">
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="#9db2c7" stroke-width="1.2" />
        <line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="#9db2c7" stroke-width="1.2" />
        <text x="2" y="${padT + 8}" font-size="10" fill="#526170" font-family="SpaceMono, monospace">\u0192${Math.round(maxVal)}</text>
        <text x="2" y="${h - padB}" font-size="10" fill="#526170" font-family="SpaceMono, monospace">\u01920</text>
        <text x="${padL}" y="${h - 4}" font-size="10" fill="#526170">1602</text>
        <text x="${w - 36}" y="${h - 4}" font-size="10" fill="#526170">Now</text>
        <polyline fill="none" stroke="#235082" stroke-width="2" stroke-dasharray="5,4" points="${fundPts}" />
        <polyline fill="none" stroke="#a83232" stroke-width="2.6" points="${pricePts}" />
      </svg>
    `;
    }
    renderConceptsTab(snap) {
      const unlockedCount = snap.concepts.filter((c) => c.unlocked).length;
      const listHtml = snap.concepts.map(
        (c) => `
        <div class="concept-card ${c.unlocked ? "unlocked" : ""}">
          <div class="concept-term">
            <span>${c.term}</span>
            <span class="risk-tag ${c.unlocked ? "risk-low" : "risk-med"}">${c.unlocked ? "Learned" : "Guide"}</span>
          </div>
          <div class="concept-def">${c.shortDef}</div>
          <div class="concept-real">Real-World Link: ${c.realWorld}</div>
        </div>
      `
      ).join("");
      this.panelConcepts.innerHTML = `
      <div class="section-heading">
        <span>Merchant's Finance Glossary</span>
        <span class="card-sub">${unlockedCount}/${snap.concepts.length} discovered</span>
      </div>
      ${listHtml}
    `;
    }
    renderTutorialDock(snap) {
      const show = snap.screen === "playing" && snap.tutorialStep >= 1 && snap.tutorialStep <= 4 && snap.pendingStorm === null && this.activeConceptPopup === null;
      this.tutorialDock.classList.toggle("hidden", !show);
      if (!show) return;
      const stepInfo = TUTORIAL_STEPS.find((s) => s.step === snap.tutorialStep);
      if (!stepInfo) return;
      this.tutorialStepBadge.textContent = `Guide ${stepInfo.step} / 4`;
      this.tutorialTitle.textContent = stepInfo.title;
      this.tutorialText.textContent = stepInfo.text;
      this.tutorialHint.textContent = stepInfo.hint;
    }
    renderModals(snap) {
      if (snap.screen === "gameover") {
        this.modalBackdrop.classList.remove("hidden");
        this.renderGameOverModal(snap);
        return;
      }
      if (snap.pendingStorm) {
        this.modalBackdrop.classList.remove("hidden");
        const s = snap.pendingStorm;
        this.modalCard.innerHTML = `
        <div class="modal-hero">
          <img src="assets/sprites/storm_cloud.png" alt="Storm" class="modal-icon" />
          <div>
            <div class="modal-subtitle">ROUGH WEATHER AT SEA!</div>
            <div class="modal-title">${s.shipName} Caught in a Gale</div>
          </div>
        </div>
        <p class="modal-copy">
          Your <strong>${s.sharePct}% share</strong> (\u0192${s.invested}) on the ${s.routeName} route is battling towering waves.
          Will you lighten the ship by jettisoning part of the cargo, or risk the entire hull?
        </p>
        <div class="modal-callout">
          <strong>Risk Management Tip:</strong> Jettisoning cargo guarantees the ship returns safely with a smaller payout (<strong>\u0192${s.jettisonPayout}</strong>). Braving the gale could bring <strong>\u0192${s.braveSuccessPayout}</strong>\u2014or sink everything (${Math.round(s.braveLossChance * 100)}% loss risk)!
        </div>
        <div class="modal-actions">
          <button id="btn-storm-jettison" class="btn-primary" type="button">
            Jettison Cargo (Safe \u0192${s.jettisonPayout})
          </button>
          <button id="btn-storm-brave" class="btn-danger" type="button">
            Brave the Gale (${Math.round(s.braveLossChance * 100)}% Sink Risk)
          </button>
        </div>
      `;
        document.getElementById("btn-storm-jettison")?.addEventListener("click", () => {
          this.sim.resolveStorm("jettison");
        });
        document.getElementById("btn-storm-brave")?.addEventListener("click", () => {
          this.sim.resolveStorm("brave");
        });
        return;
      }
      if (this.activeConceptPopup) {
        this.modalBackdrop.classList.remove("hidden");
        const c = this.activeConceptPopup;
        this.modalCard.innerHTML = `
        <div class="modal-hero">
          <img src="assets/sprites/trader_portrait.png" alt="Master Hendrik" class="modal-icon" />
          <div>
            <div class="modal-subtitle">MASTER HENDRIK'S LEDGER NOTE</div>
            <div class="modal-title">${c.term}</div>
          </div>
        </div>
        <p class="modal-copy">${c.shortDef}</p>
        <div class="modal-callout">
          <strong>Real-World Connection:</strong> ${c.realWorld}
        </div>
        <div class="modal-actions">
          <button id="btn-close-concept" class="btn-primary" type="button">Got It! Continue Trading</button>
        </div>
      `;
        document.getElementById("btn-close-concept")?.addEventListener("click", () => {
          this.audio.playSfx("click");
          this.activeConceptPopup = null;
          this.render(this.sim.getSnapshot());
        });
        return;
      }
      this.modalBackdrop.classList.add("hidden");
    }
    renderGameOverModal(snap) {
      const grade = snap.netWorth >= 2600 && snap.crashLoss <= 150 ? "S \u2014 Golden Age Master" : snap.netWorth >= 1800 ? "A \u2014 Shrewd Amsterdam Merchant" : snap.netWorth >= 1100 ? "B \u2014 Steady Burghers\u2019 Steward" : "C \u2014 Weathered the Bubble";
      const bubbleVerdict = snap.crashLoss === 0 ? "Brilliant bubble discipline! You avoided getting trapped when Tulip Mania burst in Spring 1637." : `You lost \u0192${snap.crashLoss} in the 1637 Tulip Crash\u2014a vivid reminder to compare Market Price to Fundamental Value!`;
      this.modalCard.innerHTML = `
      <div class="modal-hero">
        <img src="assets/sprites/tulip_bulb.png" alt="Tulip" class="modal-icon" />
        <div>
          <div class="modal-subtitle">SUMMER 1637 \u2022 END OF ERA SUMMARY</div>
          <div class="modal-title">The Amsterdam Reckoning</div>
        </div>
      </div>
      <div class="summary-grade">${grade}</div>
      <div class="summary-grid">
        <div class="summary-box">
          <div class="stat-label">Final Net Worth</div>
          <div class="stat-value mono">\u0192 ${snap.netWorth.toLocaleString()}</div>
        </div>
        <div class="summary-box">
          <div class="stat-label">Polder Farmland</div>
          <div class="stat-value mono">${snap.polderAcres} acres</div>
        </div>
        <div class="summary-box">
          <div class="stat-label">Ship Dividends Earned</div>
          <div class="stat-value mono">\u0192 ${snap.totalDividendsEarned.toLocaleString()}</div>
        </div>
        <div class="summary-box">
          <div class="stat-label">1637 Crash Loss</div>
          <div class="stat-value mono">\u0192 ${snap.crashLoss.toLocaleString()}</div>
        </div>
      </div>
      <p class="modal-copy">${bubbleVerdict}</p>
      <div class="modal-callout">
        <strong>History &amp; Life Skill Takeaway:</strong> The Dutch Republic thrived for centuries not because of tulip mania, but because of real infrastructure (polders), shared risk (joint-stock companies), and disciplined investing.
      </div>
      <div class="modal-actions">
        <button id="btn-play-again" class="btn-primary" type="button">Play Again (1602)</button>
      </div>
    `;
      document.getElementById("btn-play-again")?.addEventListener("click", () => {
        this.activeConceptPopup = null;
        this.audio.playSfx("bell");
        this.sim.reset("playing");
      });
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new AudioSystem();
    void audio.preload();
    const sim = new MarketSimulation();
    const ui = new DashboardUI(sim, audio);
    const mapScene = new MapScene();
    mapScene.bindSimulation(sim, () => {
      ui.markSceneReady();
    });
    const host = document.getElementById("phaser-host");
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: host,
      width: Math.max(320, host.clientWidth || window.innerWidth),
      height: Math.max(200, host.clientHeight || window.innerHeight),
      backgroundColor: "#234668",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [mapScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    window.addEventListener("keydown", (e) => {
      const snap = sim.getSnapshot();
      if (e.key === "m" || e.key === "M") {
        audio.toggleMute();
        ui.render(snap);
        return;
      }
      if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        audio.unlockAndStartBgm();
        sim.startGame();
        return;
      }
      if (snap.screen !== "playing" || snap.pendingStorm) return;
      if (e.key === "1") sim.setTab("exchange");
      else if (e.key === "2") sim.setTab("tulips");
      else if (e.key === "3") sim.setTab("concepts");
    });
    ui.render(sim.getSnapshot());
    const handle = {
      get state() {
        const s = sim.getSnapshot();
        return {
          screen: s.screen,
          score: s.score,
          lives: 1,
          player: {
            treasury: s.treasury,
            netWorth: s.netWorth,
            polderAcres: s.polderAcres,
            turn: s.turn,
            year: s.year,
            tutorialStep: s.tutorialStep
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const scene = phaserGame.scene.getScene("MapScene");
        for (let i = 0; i < steps; i++) {
          scene?.update(i * 16.67, 16.67);
        }
      },
      pause() {
        phaserGame.scene.pause("MapScene");
      },
      resume() {
        phaserGame.scene.resume("MapScene");
      },
      startGame() {
        sim.startGame();
      },
      advanceSeason() {
        sim.advanceSeason();
      },
      buyShare(offerId, pct) {
        return sim.buyShare(offerId, pct);
      },
      buildOrUpgradePolder(tileId) {
        return sim.buildOrUpgradePolder(tileId);
      },
      buyTulip(id) {
        return sim.buyTulip(id);
      },
      sellTulip(id, all = false) {
        return sim.sellTulip(id, all);
      },
      resolveStorm(action) {
        sim.resolveStorm(action);
      },
      restart() {
        sim.reset("playing");
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWwxbnNHNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL01hcFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2dhbWVEYXRhLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zeXN0ZW1zL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpL0Rhc2hib2FyZFVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBNYXBTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01hcFNjZW5lJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IE1hcmtldFNpbXVsYXRpb24gfSBmcm9tICcuL3N5c3RlbXMvc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBEYXNoYm9hcmRVSSB9IGZyb20gJy4vdWkvRGFzaGJvYXJkVUknO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBzYWZlbHlcbiAgICB9XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb1N5c3RlbSgpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBzaW0gPSBuZXcgTWFya2V0U2ltdWxhdGlvbigpO1xuICBjb25zdCB1aSA9IG5ldyBEYXNoYm9hcmRVSShzaW0sIGF1ZGlvKTtcbiAgY29uc3QgbWFwU2NlbmUgPSBuZXcgTWFwU2NlbmUoKTtcbiAgbWFwU2NlbmUuYmluZFNpbXVsYXRpb24oc2ltLCAoKSA9PiB7XG4gICAgdWkubWFya1NjZW5lUmVhZHkoKTtcbiAgfSk7XG5cbiAgY29uc3QgaG9zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZXItaG9zdCcpITtcbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBob3N0LFxuICAgIHdpZHRoOiBNYXRoLm1heCgzMjAsIGhvc3QuY2xpZW50V2lkdGggfHwgd2luZG93LmlubmVyV2lkdGgpLFxuICAgIGhlaWdodDogTWF0aC5tYXgoMjAwLCBob3N0LmNsaWVudEhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQpLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyMzQ2NjgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFttYXBTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZmFzdCBkZXNrdG9wIHBsYXlcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB1aS5yZW5kZXIoc25hcCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNuYXAucGVuZGluZ1N0b3JtKSByZXR1cm47XG4gICAgaWYgKGUua2V5ID09PSAnMScpIHNpbS5zZXRUYWIoJ2V4Y2hhbmdlJyk7XG4gICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgc2ltLnNldFRhYigndHVsaXBzJyk7XG4gICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgc2ltLnNldFRhYignY29uY2VwdHMnKTtcbiAgfSk7XG5cbiAgLy8gUmVuZGVyIGluaXRpYWwgc3RhdGVcbiAgdWkucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBmLWluc3BlY3QgYW5kIHBmLXBsYXl0ZXN0XG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHMuc2NyZWVuLFxuICAgICAgICBzY29yZTogcy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHRyZWFzdXJ5OiBzLnRyZWFzdXJ5LFxuICAgICAgICAgIG5ldFdvcnRoOiBzLm5ldFdvcnRoLFxuICAgICAgICAgIHBvbGRlckFjcmVzOiBzLnBvbGRlckFjcmVzLFxuICAgICAgICAgIHR1cm46IHMudHVybixcbiAgICAgICAgICB5ZWFyOiBzLnllYXIsXG4gICAgICAgICAgdHV0b3JpYWxTdGVwOiBzLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBzY2VuZSA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ01hcFNjZW5lJykgYXMgTWFwU2NlbmUgfCBudWxsO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lPy51cGRhdGUoaSAqIDE2LjY3LCAxNi42Nyk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUucGF1c2UoJ01hcFNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnJlc3VtZSgnTWFwU2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNpbS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIGFkdmFuY2VTZWFzb24oKSB7XG4gICAgICBzaW0uYWR2YW5jZVNlYXNvbigpO1xuICAgIH0sXG4gICAgYnV5U2hhcmUob2ZmZXJJZCwgcGN0KSB7XG4gICAgICByZXR1cm4gc2ltLmJ1eVNoYXJlKG9mZmVySWQsIHBjdCk7XG4gICAgfSxcbiAgICBidWlsZE9yVXBncmFkZVBvbGRlcih0aWxlSWQpIHtcbiAgICAgIHJldHVybiBzaW0uYnVpbGRPclVwZ3JhZGVQb2xkZXIodGlsZUlkKTtcbiAgICB9LFxuICAgIGJ1eVR1bGlwKGlkKSB7XG4gICAgICByZXR1cm4gc2ltLmJ1eVR1bGlwKGlkKTtcbiAgICB9LFxuICAgIHNlbGxUdWxpcChpZCwgYWxsID0gZmFsc2UpIHtcbiAgICAgIHJldHVybiBzaW0uc2VsbFR1bGlwKGlkLCBhbGwpO1xuICAgIH0sXG4gICAgcmVzb2x2ZVN0b3JtKGFjdGlvbikge1xuICAgICAgc2ltLnJlc29sdmVTdG9ybShhY3Rpb24pO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIHNpbS5yZXNldCgncGxheWluZycpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFBPTERFUl9CVUlMRF9DT1NULCBQT0xERVJfVVBHUkFERV9DT1NUIH0gZnJvbSAnLi4vZGF0YS9nYW1lRGF0YSc7XG5pbXBvcnQgeyBNYXJrZXRTaW11bGF0aW9uIH0gZnJvbSAnLi4vc3lzdGVtcy9zaW11bGF0aW9uJztcbmltcG9ydCB7IEdhbWVTbmFwc2hvdCwgUm91dGVJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFBvbGRlclZpc3VhbCB7XG4gIGlkOiBudW1iZXI7XG4gIHpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB3aW5kbWlsbDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByb3RvcjogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN1YmxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGhvdmVyZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTaGlwVmlzdWFsIHtcbiAgaWQ6IHN0cmluZztcbiAgcm91dGVJZDogUm91dGVJZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzaGlwOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHN0b3JtOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE1hcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBNYXJrZXRTaW11bGF0aW9uO1xuICBwcml2YXRlIG9uUmVhZHlDYWxsYmFjaz86ICgpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG1hcEJvdW5kcyA9IHsgeDogMCwgeTogMCwgdzogMTAwMCwgaDogNjAwIH07XG4gIHByaXZhdGUgd2F0ZXJTcGFya2xlczogUGhhc2VyLkdhbWVPYmplY3RzLkFyY1tdID0gW107XG4gIHByaXZhdGUgcG9sZGVyVmlzdWFsczogUG9sZGVyVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBzaGlwVmlzdWFsczogTWFwPHN0cmluZywgU2hpcFZpc3VhbD4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgYW1iaWVudFNoaXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGFuZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIHByaXZhdGUgYm91bmRPblN0YXRlPzogKHNuYXA6IEdhbWVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZE9uRmxvYXQ/OiAoZXY6IHsgYXJlYTogJ3BvbGRlcicgfCAnaGFyYm9yJzsgdGlsZUlkPzogbnVtYmVyOyB0ZXh0OiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZE9uUmVzaXplPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFwU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRTaW11bGF0aW9uKHNpbTogTWFya2V0U2ltdWxhdGlvbiwgb25SZWFkeT86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjayA9IG9uUmVhZHk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hhcmJvcl9tYXAnLCAnYXNzZXRzL2JhY2tncm91bmRzL2hhcmJvcl9tYXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3aW5kbWlsbCcsICdhc3NldHMvc3ByaXRlcy93aW5kbWlsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21lcmNoYW50X3NoaXAnLCAnYXNzZXRzL3Nwcml0ZXMvbWVyY2hhbnRfc2hpcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0b3JtX2Nsb3VkJywgJ2Fzc2V0cy9zcHJpdGVzL3N0b3JtX2Nsb3VkLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBvbGRlclZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLnNoaXBWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy53YXRlclNwYXJrbGVzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdoYXJib3JfbWFwJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmxhbmVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBTdWJ0bGUgYW5pbWF0ZWQgd2F0ZXIgc3BhcmtsZXMgb24gdGhlIHJpZ2h0IHNlYSBhcmVhXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMi4yLCAweGZiZjZlYSwgMC41KS5zZXREZXB0aCgxKTtcbiAgICAgIGRvdC5zZXREYXRhKCdueCcsIDAuNjIgKyAoKGkgKiAzNykgJSAzNCkgLyAxMDApO1xuICAgICAgZG90LnNldERhdGEoJ255JywgMC4xNiArICgoaSAqIDUzKSAlIDc0KSAvIDEwMCk7XG4gICAgICBkb3Quc2V0RGF0YSgncGhhc2UnLCBpICogMC43KTtcbiAgICAgIHRoaXMud2F0ZXJTcGFya2xlcy5wdXNoKGRvdCk7XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIGFtYmllbnQgaGFyYm9yIG1lcmNoYW50IHNoaXAgb24gdGl0bGUvaWRsZSBzbyB0aGUgaGFyYm9yIGFsd2F5cyBmZWVscyBhbGl2ZVxuICAgIHRoaXMuYW1iaWVudFNoaXAgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdtZXJjaGFudF9zaGlwJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjU1KVxuICAgICAgLnNldERlcHRoKDUpXG4gICAgICAuc2V0QWxwaGEoMC45NSk7XG5cbiAgICAvLyBDcmVhdGUgM3gzIGludGVyYWN0aXZlIFBvbGRlciBHcmlkXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5OyBpKyspIHtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICAgIGNvbnN0IHdpbmRtaWxsID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICd3aW5kbWlsbCcpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjcyKVxuICAgICAgICAuc2V0RGVwdGgoNilcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCByb3RvciA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNykuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMTUzNDU3JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI1MSwyNDYsMjM0LDAuODgpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgICBjb25zdCBzdWJsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmYmY2ZWEnLFxuICAgICAgICAgIHN0cm9rZTogJyMxNTM0NTcnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA4MCwgODApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCg5KTtcblxuICAgICAgY29uc3QgcHY6IFBvbGRlclZpc3VhbCA9IHtcbiAgICAgICAgaWQ6IGksXG4gICAgICAgIHpvbmUsXG4gICAgICAgIGJnLFxuICAgICAgICB3aW5kbWlsbCxcbiAgICAgICAgcm90b3IsXG4gICAgICAgIGxhYmVsLFxuICAgICAgICBzdWJsYWJlbCxcbiAgICAgICAgY3g6IDAsXG4gICAgICAgIGN5OiAwLFxuICAgICAgICB3OiA4MCxcbiAgICAgICAgaDogODAsXG4gICAgICAgIGhvdmVyZWQ6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgem9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIHB2LmhvdmVyZWQgPSB0cnVlO1xuICAgICAgICBpZiAodGhpcy5zaW0pIHRoaXMuZHJhd1BvbGRlclRpbGUocHYsIHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgfSk7XG4gICAgICB6b25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBwdi5ob3ZlcmVkID0gZmFsc2U7XG4gICAgICAgIGlmICh0aGlzLnNpbSkgdGhpcy5kcmF3UG9sZGVyVGlsZShwdiwgdGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICB9KTtcbiAgICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgICAgICB0aGlzLnNpbS5idWlsZE9yVXBncmFkZVBvbGRlcihwdi5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnBvbGRlclZpc3VhbHMucHVzaChwdik7XG4gICAgfVxuXG4gICAgLy8gQmluZCBsaXN0ZW5lcnMgYW5kIGNsZWFuIHRoZW0gdXAgb24gc2h1dGRvd25cbiAgICB0aGlzLmJvdW5kT25TdGF0ZSA9IChzbmFwKSA9PiB0aGlzLnN5bmNGcm9tU3RhdGUoc25hcCk7XG4gICAgdGhpcy5ib3VuZE9uRmxvYXQgPSAoZXYpID0+IHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoZXYpO1xuICAgIHRoaXMuYm91bmRPblJlc2l6ZSA9IChnYW1lU2l6ZSkgPT4gdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuc2ltLm9uKCdzdGF0ZS1jaGFuZ2VkJywgdGhpcy5ib3VuZE9uU3RhdGUpO1xuICAgICAgdGhpcy5zaW0ub24oJ2Zsb2F0aW5nLXRleHQnLCB0aGlzLmJvdW5kT25GbG9hdCk7XG4gICAgfVxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRPblJlc2l6ZSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0gJiYgdGhpcy5ib3VuZE9uU3RhdGUpIHRoaXMuc2ltLm9mZignc3RhdGUtY2hhbmdlZCcsIHRoaXMuYm91bmRPblN0YXRlKTtcbiAgICAgIGlmICh0aGlzLnNpbSAmJiB0aGlzLmJvdW5kT25GbG9hdCkgdGhpcy5zaW0ub2ZmKCdmbG9hdGluZy10ZXh0JywgdGhpcy5ib3VuZE9uRmxvYXQpO1xuICAgICAgaWYgKHRoaXMuYm91bmRPblJlc2l6ZSkgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRPblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLnN5bmNGcm9tU3RhdGUodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMub25SZWFkeUNhbGxiYWNrKSB7XG4gICAgICB0aGlzLm9uUmVhZHlDYWxsYmFjaygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDIwMCwgd2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxNjAsIGhlaWdodCk7XG5cbiAgICAvLyBDb3ZlciB2aWV3cG9ydCB3aXRoIGhhcmJvcl9tYXAgKDIwNDh4MTAyNCA9IDI6MSkgd2hpbGUgcHJlc2VydmluZyBmdWxsIG1hcCByZWFkYWJpbGl0eVxuICAgIGNvbnN0IHNjYWxlWCA9IHcgLyAyMDQ4O1xuICAgIGNvbnN0IHNjYWxlWSA9IGggLyAxMDI0O1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBQbGF5YWJsZSBzYWZlIG1hcCByZWN0YW5nbGUgaW5zaWRlIHRoZSB2aXNpYmxlIHZpZXdwb3J0XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDEyLCB3ICogMC4wMyk7XG4gICAgY29uc3QgcGFkWSA9IE1hdGgubWF4KDEyLCBoICogMC4wNik7XG4gICAgdGhpcy5tYXBCb3VuZHMgPSB7XG4gICAgICB4OiBwYWRYLFxuICAgICAgeTogcGFkWSxcbiAgICAgIHc6IHcgLSBwYWRYICogMixcbiAgICAgIGg6IGggLSBwYWRZICogMixcbiAgICB9O1xuXG4gICAgLy8gUG9zaXRpb24gM3gzIFBvbGRlciBHcmlkIG92ZXIgdGhlIGxlZnQgcG9sZGVyIGJhc2luICgwJS4uNDQlIHdpZHRoLCAxMiUuLjg2JSBoZWlnaHQpXG4gICAgY29uc3QgZ3JpZFggPSB0aGlzLm1hcEJvdW5kcy54ICsgdGhpcy5tYXBCb3VuZHMudyAqIDAuMDI7XG4gICAgY29uc3QgZ3JpZFkgPSB0aGlzLm1hcEJvdW5kcy55ICsgdGhpcy5tYXBCb3VuZHMuaCAqIDAuMTI7XG4gICAgY29uc3QgZ3JpZFcgPSB0aGlzLm1hcEJvdW5kcy53ICogMC40MztcbiAgICBjb25zdCBncmlkSCA9IHRoaXMubWFwQm91bmRzLmggKiAwLjcyO1xuICAgIGNvbnN0IGdhcCA9IE1hdGgubWF4KDYsIE1hdGgubWluKDEyLCBncmlkVyAqIDAuMDMpKTtcbiAgICBjb25zdCBjZWxsVyA9IChncmlkVyAtIGdhcCAqIDIpIC8gMztcbiAgICBjb25zdCBjZWxsSCA9IChncmlkSCAtIGdhcCAqIDIpIC8gMztcblxuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wb2xkZXJWaXN1YWxzKSB7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKHB2LmlkIC8gMyk7XG4gICAgICBjb25zdCBjb2wgPSBwdi5pZCAlIDM7XG4gICAgICBwdi53ID0gY2VsbFc7XG4gICAgICBwdi5oID0gY2VsbEg7XG4gICAgICBwdi5jeCA9IGdyaWRYICsgY29sICogKGNlbGxXICsgZ2FwKSArIGNlbGxXIC8gMjtcbiAgICAgIHB2LmN5ID0gZ3JpZFkgKyByb3cgKiAoY2VsbEggKyBnYXApICsgY2VsbEggLyAyO1xuXG4gICAgICBwdi56b25lLnNldFBvc2l0aW9uKHB2LmN4LCBwdi5jeSkuc2V0U2l6ZShjZWxsVywgY2VsbEgpO1xuXG4gICAgICBjb25zdCB3bVNjYWxlID0gTWF0aC5taW4oY2VsbFcgLyAyNzAsIGNlbGxIIC8gMjQwKSAqIDAuOTI7XG4gICAgICBwdi53aW5kbWlsbC5zZXRQb3NpdGlvbihwdi5jeCwgcHYuY3kgKyBjZWxsSCAqIDAuMSkuc2V0U2NhbGUod21TY2FsZSk7XG4gICAgICBwdi5yb3Rvci5zZXRQb3NpdGlvbihwdi5jeCArIHdtU2NhbGUgKiA4LCBwdi5jeSAtIGNlbGxIICogMC4xNCk7XG4gICAgICBwdi5sYWJlbC5zZXRQb3NpdGlvbihwdi5jeCwgcHYuY3kgKyBjZWxsSCAqIDAuMzQpO1xuICAgICAgcHYuc3VibGFiZWwuc2V0UG9zaXRpb24ocHYuY3gsIHB2LmN5IC0gY2VsbEggKiAwLjM0KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IHN1YnRsZSBjYXJ0b2dyYXBoaWMgZG90dGVkIHNlYSBsYW5lcyBvbiB0aGUgcmlnaHQgaGFsZlxuICAgIHRoaXMubGFuZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgY29uc3QgaGFyYm9yWCA9IHRoaXMubWFwQm91bmRzLnggKyB0aGlzLm1hcEJvdW5kcy53ICogMC41NjtcbiAgICBjb25zdCBoYXJib3JZID0gdGhpcy5tYXBCb3VuZHMueSArIHRoaXMubWFwQm91bmRzLmggKiAwLjUyO1xuICAgIGNvbnN0IGxhbmVzOiBBcnJheTx7IHR4OiBudW1iZXI7IHR5OiBudW1iZXI7IGNvbG9yOiBudW1iZXIgfT4gPSBbXG4gICAgICB7IHR4OiB0aGlzLm1hcEJvdW5kcy54ICsgdGhpcy5tYXBCb3VuZHMudyAqIDAuOTQsIHR5OiB0aGlzLm1hcEJvdW5kcy55ICsgdGhpcy5tYXBCb3VuZHMuaCAqIDAuMjQsIGNvbG9yOiAweDJlNmIzZSB9LFxuICAgICAgeyB0eDogdGhpcy5tYXBCb3VuZHMueCArIHRoaXMubWFwQm91bmRzLncgKiAwLjk1LCB0eTogdGhpcy5tYXBCb3VuZHMueSArIHRoaXMubWFwQm91bmRzLmggKiAwLjUyLCBjb2xvcjogMHhjODhhMmIgfSxcbiAgICAgIHsgdHg6IHRoaXMubWFwQm91bmRzLnggKyB0aGlzLm1hcEJvdW5kcy53ICogMC45MywgdHk6IHRoaXMubWFwQm91bmRzLnkgKyB0aGlzLm1hcEJvdW5kcy5oICogMC44MCwgY29sb3I6IDB4YTgzMjMyIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGxhbmUgb2YgbGFuZXMpIHtcbiAgICAgIHRoaXMubGFuZUdyYXBoaWNzLmxpbmVTdHlsZSgyLCBsYW5lLmNvbG9yLCAwLjQ1KTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gMTQ7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8IHN0ZXBzOyBzICs9IDIpIHtcbiAgICAgICAgY29uc3QgdDAgPSBzIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IHQxID0gKHMgKyAxKSAvIHN0ZXBzO1xuICAgICAgICB0aGlzLmxhbmVHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5sYW5lR3JhcGhpY3MubW92ZVRvKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihoYXJib3JYLCBsYW5lLnR4LCB0MCksXG4gICAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKGhhcmJvclksIGxhbmUudHksIHQwKVxuICAgICAgICApO1xuICAgICAgICB0aGlzLmxhbmVHcmFwaGljcy5saW5lVG8oXG4gICAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKGhhcmJvclgsIGxhbmUudHgsIHQxKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIoaGFyYm9yWSwgbGFuZS50eSwgdDEpXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMubGFuZUdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZXBvc2l0aW9uIHNwYXJrbGVzXG4gICAgZm9yIChjb25zdCBkb3Qgb2YgdGhpcy53YXRlclNwYXJrbGVzKSB7XG4gICAgICBjb25zdCBueCA9IGRvdC5nZXREYXRhKCdueCcpIGFzIG51bWJlcjtcbiAgICAgIGNvbnN0IG55ID0gZG90LmdldERhdGEoJ255JykgYXMgbnVtYmVyO1xuICAgICAgZG90LnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLm1hcEJvdW5kcy54ICsgdGhpcy5tYXBCb3VuZHMudyAqIG54LFxuICAgICAgICB0aGlzLm1hcEJvdW5kcy55ICsgdGhpcy5tYXBCb3VuZHMuaCAqIG55XG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEFtYmllbnQgc2hpcCBzY2FsZVxuICAgIGNvbnN0IHNoaXBTY2FsZSA9IE1hdGgubWF4KDAuMjIsIE1hdGgubWluKDAuNDIsIHRoaXMubWFwQm91bmRzLncgLyAyMjAwKSk7XG4gICAgdGhpcy5hbWJpZW50U2hpcC5zZXRTY2FsZShzaGlwU2NhbGUpO1xuXG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLnN5bmNGcm9tU3RhdGUodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UG9sZGVyVGlsZShwdjogUG9sZGVyVmlzdWFsLCBzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCB0aWxlID0gc25hcC5wb2xkZXJzW3B2LmlkXTtcbiAgICBpZiAoIXRpbGUpIHJldHVybjtcblxuICAgIHB2LmJnLmNsZWFyKCk7XG4gICAgY29uc3QgeCA9IHB2LmN4IC0gcHYudyAvIDI7XG4gICAgY29uc3QgeSA9IHB2LmN5IC0gcHYuaCAvIDI7XG4gICAgY29uc3QgciA9IDg7XG5cbiAgICBjb25zdCBpc1R1dG9yaWFsSGlnaGxpZ2h0ID0gc25hcC50dXRvcmlhbFN0ZXAgPT09IDMgJiYgdGlsZS5sZXZlbCA9PT0gMDtcblxuICAgIGlmICh0aWxlLmxldmVsID09PSAwKSB7XG4gICAgICAvLyBGbG9vZGVkIG1hcnNoIHRpbGVcbiAgICAgIHB2LmJnLmZpbGxTdHlsZShwdi5ob3ZlcmVkID8gMHgyZDY2OTkgOiAweDFlNGU3OSwgcHYuaG92ZXJlZCA/IDAuNjggOiAwLjU2KTtcbiAgICAgIHB2LmJnLmZpbGxSb3VuZGVkUmVjdCh4LCB5LCBwdi53LCBwdi5oLCByKTtcbiAgICAgIHB2LmJnLmxpbmVTdHlsZShpc1R1dG9yaWFsSGlnaGxpZ2h0ID8gMyA6IDIsIGlzVHV0b3JpYWxIaWdobGlnaHQgPyAweGUzYTg0MyA6IDB4ZGJlN2YyLCAwLjkpO1xuICAgICAgcHYuYmcuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgcHYudywgcHYuaCwgcik7XG5cbiAgICAgIHB2LndpbmRtaWxsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcHYucm90b3Iuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBwdi5zdWJsYWJlbC5zZXRUZXh0KCdGbG9vZGVkJykuc2V0VmlzaWJsZShwdi5oID4gNjQgJiYgcHYudyA+IDcwKTtcbiAgICAgIHB2LmxhYmVsLnNldEZvbnRTaXplKHB2LncgPCA4NCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgICBwdi5sYWJlbFxuICAgICAgICAuc2V0VGV4dChwdi53IDwgODQgPyBgXHUwMTkyJHtQT0xERVJfQlVJTERfQ09TVH1gIDogYERyYWluIFx1MDE5MiR7UE9MREVSX0JVSUxEX0NPU1R9YClcbiAgICAgICAgLnNldENvbG9yKCcjMTUzNDU3Jyk7XG4gICAgfSBlbHNlIGlmICh0aWxlLmxldmVsID09PSAxKSB7XG4gICAgICAvLyBEcmFpbmVkIHBvbGRlciB3aXRoIFdpbmRtaWxsIFB1bXBcbiAgICAgIHB2LmJnLmZpbGxTdHlsZShwdi5ob3ZlcmVkID8gMHg1Yzk2NTIgOiAweDRiODI0NSwgMC42Mik7XG4gICAgICBwdi5iZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgcHYudywgcHYuaCwgcik7XG4gICAgICBwdi5iZy5saW5lU3R5bGUoMi41LCBwdi5ob3ZlcmVkID8gMHhlM2E4NDMgOiAweGM4OGEyYiwgMC45NSk7XG4gICAgICBwdi5iZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCBwdi53LCBwdi5oLCByKTtcblxuICAgICAgcHYud2luZG1pbGwuc2V0VmlzaWJsZSh0cnVlKS5jbGVhclRpbnQoKTtcbiAgICAgIHB2LnJvdG9yLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcHYuc3VibGFiZWwuc2V0VGV4dChgK1x1MDE5MiR7dGlsZS5pbmNvbWVQZXJTZWFzb259L3N6bmApLnNldFZpc2libGUocHYuaCA+IDY0ICYmIHB2LncgPiA3MCk7XG4gICAgICBwdi5sYWJlbC5zZXRGb250U2l6ZShwdi53IDwgODQgPyAnMTBweCcgOiAnMTJweCcpO1xuICAgICAgcHYubGFiZWxcbiAgICAgICAgLnNldFRleHQoXG4gICAgICAgICAgcHYuaG92ZXJlZFxuICAgICAgICAgICAgPyBwdi53IDwgODRcbiAgICAgICAgICAgICAgPyBgVXAgXHUwMTkyJHtQT0xERVJfVVBHUkFERV9DT1NUfWBcbiAgICAgICAgICAgICAgOiBgVXBncmFkZSBcdTAxOTIke1BPTERFUl9VUEdSQURFX0NPU1R9YFxuICAgICAgICAgICAgOiBgJHt0aWxlLmFjcmVzfSBhY2BcbiAgICAgICAgKVxuICAgICAgICAuc2V0Q29sb3IocHYuaG92ZXJlZCA/ICcjOGY1YzE0JyA6ICcjMmU2YjNlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExldmVsIDIgVHdpbi1QdW1wIEdvbGRlbiBQb2xkZXJcbiAgICAgIHB2LmJnLmZpbGxTdHlsZSgweDdjYTY0OSwgMC42OCk7XG4gICAgICBwdi5iZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgcHYudywgcHYuaCwgcik7XG4gICAgICBwdi5iZy5saW5lU3R5bGUoMywgMHhlM2E4NDMsIDEpO1xuICAgICAgcHYuYmcuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgcHYudywgcHYuaCwgcik7XG5cbiAgICAgIHB2LndpbmRtaWxsLnNldFZpc2libGUodHJ1ZSkuc2V0VGludCgweGZmZjNkMSk7XG4gICAgICBwdi5yb3Rvci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHB2LnN1YmxhYmVsLnNldFRleHQoYFx1MjYwNSArXHUwMTkyJHt0aWxlLmluY29tZVBlclNlYXNvbn0vc3puYCkuc2V0VmlzaWJsZShwdi5oID4gNjQgJiYgcHYudyA+IDcwKTtcbiAgICAgIHB2LmxhYmVsLnNldEZvbnRTaXplKHB2LncgPCA4NCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgICBwdi5sYWJlbC5zZXRUZXh0KGAke3RpbGUuYWNyZXN9IGFjIE1BWGApLnNldENvbG9yKCcjOGY1YzE0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Um90b3IoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCByYWRpdXM6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGcuY2xlYXIoKTtcbiAgICBnLmxpbmVTdHlsZSgyLjIsIDB4NWMzYTE0LCAwLjkpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oLXJhZGl1cywgMCk7XG4gICAgZy5saW5lVG8ocmFkaXVzLCAwKTtcbiAgICBnLm1vdmVUbygwLCAtcmFkaXVzKTtcbiAgICBnLmxpbmVUbygwLCByYWRpdXMpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5maWxsU3R5bGUoY29sb3IsIDAuODUpO1xuICAgIGcuZmlsbFJlY3QoMywgLTMsIHJhZGl1cyAtIDQsIDUpO1xuICAgIGcuZmlsbFJlY3QoLXJhZGl1cyArIDEsIC0yLCByYWRpdXMgLSA0LCA1KTtcbiAgICBnLmZpbGxSZWN0KC0yLCAzLCA1LCByYWRpdXMgLSA0KTtcbiAgICBnLmZpbGxSZWN0KC0zLCAtcmFkaXVzICsgMSwgNSwgcmFkaXVzIC0gNCk7XG4gICAgZy5maWxsU3R5bGUoMHgxNTM0NTcsIDEpO1xuICAgIGcuZmlsbENpcmNsZSgwLCAwLCAzKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0Zyb21TdGF0ZShzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHB2IG9mIHRoaXMucG9sZGVyVmlzdWFscykge1xuICAgICAgdGhpcy5kcmF3UG9sZGVyVGlsZShwdiwgc25hcCk7XG4gICAgfVxuXG4gICAgLy8gU3luYyBhY3RpdmUgbWVyY2hhbnQgc2hpcHMgb24gdGhlIHJpZ2h0IGhhcmJvci9zZWFcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0KHNuYXAuYWN0aXZlVm95YWdlcy5tYXAoKHYpID0+IHYuaWQpKTtcbiAgICBmb3IgKGNvbnN0IFtpZCwgc3ZdIG9mIHRoaXMuc2hpcFZpc3VhbHMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHN2LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc2hpcFZpc3VhbHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzaGlwU2NhbGUgPSBNYXRoLm1heCgwLjI0LCBNYXRoLm1pbigwLjQyLCB0aGlzLm1hcEJvdW5kcy53IC8gMjA1MCkpO1xuICAgIHNuYXAuYWN0aXZlVm95YWdlcy5mb3JFYWNoKCh2LCBpZHgpID0+IHtcbiAgICAgIGxldCBzdiA9IHRoaXMuc2hpcFZpc3VhbHMuZ2V0KHYuaWQpO1xuICAgICAgaWYgKCFzdikge1xuICAgICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgICAgICBjb25zdCBzaGlwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21lcmNoYW50X3NoaXAnKS5zZXRPcmlnaW4oMC41LCAwLjU1KTtcbiAgICAgICAgY29uc3Qgc3Rvcm0gPSB0aGlzLmFkZC5pbWFnZSgwLCAtNDQsICdzdG9ybV9jbG91ZCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAyOCwgJycsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmYmY2ZWEnLFxuICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyMSw1Miw4NywwLjkpJyxcbiAgICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgICAgY29udGFpbmVyLmFkZChbc2hpcCwgc3Rvcm0sIGJhZGdlXSk7XG4gICAgICAgIHN2ID0ge1xuICAgICAgICAgIGlkOiB2LmlkLFxuICAgICAgICAgIHJvdXRlSWQ6IHYucm91dGVJZCxcbiAgICAgICAgICBjb250YWluZXIsXG4gICAgICAgICAgc2hpcCxcbiAgICAgICAgICBzdG9ybSxcbiAgICAgICAgICBiYWRnZSxcbiAgICAgICAgICBwaGFzZTogaWR4ICogMS40LFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLnNoaXBWaXN1YWxzLnNldCh2LmlkLCBzdik7XG4gICAgICB9XG5cbiAgICAgIHN2LnNoaXAuc2V0U2NhbGUoc2hpcFNjYWxlKTtcbiAgICAgIHN2LnN0b3JtLnNldFNjYWxlKHNoaXBTY2FsZSAqIDAuOTUpLnNldFZpc2libGUodi5pblN0b3JtKTtcbiAgICAgIGNvbnN0IHNob3J0Um91dGUgPSB2LnJvdXRlSWQgPT09ICdzcGljZScgPyAnU3BpY2UnIDogdi5yb3V0ZUlkID09PSAnc2lsaycgPyAnU2lsaycgOiAnR3JhaW4nO1xuICAgICAgc3YuYmFkZ2Uuc2V0VGV4dChgJHt2LnNoYXJlUGN0fSUgJHtzaG9ydFJvdXRlfWApO1xuICAgIH0pO1xuXG4gICAgLy8gU2hvdyBhbWJpZW50IGhhcmJvciBzaGlwIG9ubHkgd2hlbiBubyBwbGF5ZXIgc2hpcHMgYXJlIHNhaWxpbmdcbiAgICB0aGlzLmFtYmllbnRTaGlwLnNldFZpc2libGUoc25hcC5hY3RpdmVWb3lhZ2VzLmxlbmd0aCA9PT0gMCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KGV2OiB7IGFyZWE6ICdwb2xkZXInIHwgJ2hhcmJvcic7IHRpbGVJZD86IG51bWJlcjsgdGV4dDogc3RyaW5nOyBjb2xvcjogc3RyaW5nIH0pOiB2b2lkIHtcbiAgICBsZXQgeCA9IHRoaXMubWFwQm91bmRzLnggKyB0aGlzLm1hcEJvdW5kcy53ICogMC43MjtcbiAgICBsZXQgeSA9IHRoaXMubWFwQm91bmRzLnkgKyB0aGlzLm1hcEJvdW5kcy5oICogMC40NTtcbiAgICBpZiAoZXYuYXJlYSA9PT0gJ3BvbGRlcicpIHtcbiAgICAgIGlmIChldi50aWxlSWQgIT09IHVuZGVmaW5lZCAmJiB0aGlzLnBvbGRlclZpc3VhbHNbZXYudGlsZUlkXSkge1xuICAgICAgICB4ID0gdGhpcy5wb2xkZXJWaXN1YWxzW2V2LnRpbGVJZF0uY3g7XG4gICAgICAgIHkgPSB0aGlzLnBvbGRlclZpc3VhbHNbZXYudGlsZUlkXS5jeSAtIDEyO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgeCA9IHRoaXMubWFwQm91bmRzLnggKyB0aGlzLm1hcEJvdW5kcy53ICogMC4yNDtcbiAgICAgICAgeSA9IHRoaXMubWFwQm91bmRzLnkgKyB0aGlzLm1hcEJvdW5kcy5oICogMC40MjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgZXYudGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGV2LmNvbG9yLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI1MSwyNDYsMjM0LDAuOTIpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTQ1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgcmh5dGhtaWMgd2luZCBzd2F5IG9uIGFjdGl2ZSBwb2xkZXIgd2luZG1pbGxzXG4gICAgZm9yIChjb25zdCBwdiBvZiB0aGlzLnBvbGRlclZpc3VhbHMpIHtcbiAgICAgIGlmIChwdi53aW5kbWlsbC52aXNpYmxlKSB7XG4gICAgICAgIHB2LndpbmRtaWxsLnNldEFuZ2xlKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSArIHB2LmlkICogMC45KSAqIDIuNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIHNwYXJrbGUgc2hpbW1lciBvbiB0aGUgWnVpZGVyemVlXG4gICAgZm9yIChjb25zdCBkb3Qgb2YgdGhpcy53YXRlclNwYXJrbGVzKSB7XG4gICAgICBjb25zdCBwaCA9IChkb3QuZ2V0RGF0YSgncGhhc2UnKSBhcyBudW1iZXIpIHx8IDA7XG4gICAgICBkb3Quc2V0QWxwaGEoMC4yICsgMC4zNSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjkgKyBwaCkpKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlIGFtYmllbnQgc2hpcCBnbGlkaW5nIG5lYXIgQW1zdGVyZGFtIGhhcmJvclxuICAgIGlmICh0aGlzLmFtYmllbnRTaGlwLnZpc2libGUpIHtcbiAgICAgIGNvbnN0IGJhc2VYID0gdGhpcy5tYXBCb3VuZHMueCArIHRoaXMubWFwQm91bmRzLncgKiAwLjcyO1xuICAgICAgY29uc3QgYmFzZVkgPSB0aGlzLm1hcEJvdW5kcy55ICsgdGhpcy5tYXBCb3VuZHMuaCAqIDAuNTI7XG4gICAgICB0aGlzLmFtYmllbnRTaGlwLnNldFBvc2l0aW9uKFxuICAgICAgICBiYXNlWCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNDUpICogKHRoaXMubWFwQm91bmRzLncgKiAwLjA4KSxcbiAgICAgICAgYmFzZVkgKyBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAxLjYpICogNFxuICAgICAgKTtcbiAgICAgIHRoaXMuYW1iaWVudFNoaXAuc2V0QW5nbGUoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS44KSAqIDMuNSk7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBhY3RpdmUgbWVyY2hhbnQgdm95YWdlcyBhbG9uZyB0aGVpciByZXNwZWN0aXZlIHNoaXBwaW5nIGxhbmVzXG4gICAgY29uc3QgaGFyYm9yWCA9IHRoaXMubWFwQm91bmRzLnggKyB0aGlzLm1hcEJvdW5kcy53ICogMC42MDtcbiAgICBjb25zdCBzZWFYID0gdGhpcy5tYXBCb3VuZHMueCArIHRoaXMubWFwQm91bmRzLncgKiAwLjg3O1xuXG4gICAgbGV0IGluZGV4ID0gMDtcbiAgICBmb3IgKGNvbnN0IHN2IG9mIHRoaXMuc2hpcFZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGxhbmVZTm9ybSA9XG4gICAgICAgIHN2LnJvdXRlSWQgPT09ICdncmFpbicgPyAwLjI4IDogc3Yucm91dGVJZCA9PT0gJ3NpbGsnID8gMC41MiA6IDAuNzY7XG4gICAgICBjb25zdCB0ID0gMC41ICsgMC40MiAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNjUgKyBzdi5waGFzZSk7XG4gICAgICBjb25zdCBzeCA9IFBoYXNlci5NYXRoLkxpbmVhcihoYXJib3JYLCBzZWFYLCB0KTtcbiAgICAgIGNvbnN0IHN5ID1cbiAgICAgICAgdGhpcy5tYXBCb3VuZHMueSArXG4gICAgICAgIHRoaXMubWFwQm91bmRzLmggKiBsYW5lWU5vcm0gK1xuICAgICAgICBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjQgKyBpbmRleCkgKiA0O1xuICAgICAgc3YuY29udGFpbmVyLnNldFBvc2l0aW9uKHN4LCBzeSk7XG4gICAgICBzdi5zaGlwLnNldEFuZ2xlKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMiArIHN2LnBoYXNlKSAqIDQpO1xuICAgICAgaWYgKHN2LnN0b3JtLnZpc2libGUpIHtcbiAgICAgICAgc3Yuc3Rvcm0uc2V0WSgtNDIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1KSAqIDQpO1xuICAgICAgfVxuICAgICAgaW5kZXgrKztcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0RW50cnksIEVyYUluZm8sIFJvdXRlSWQsIFR1bGlwSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQT0xERVJfQlVJTERfQ09TVCA9IDE2MDtcbmV4cG9ydCBjb25zdCBQT0xERVJfVVBHUkFERV9DT1NUID0gMjIwO1xuZXhwb3J0IGNvbnN0IFBPTERFUl9MVjFfQUNSRVMgPSAyMDtcbmV4cG9ydCBjb25zdCBQT0xERVJfTFYyX0FDUkVTID0gNDU7XG5leHBvcnQgY29uc3QgUE9MREVSX0xWMV9JTkNPTUUgPSA0NTtcbmV4cG9ydCBjb25zdCBQT0xERVJfTFYyX0lOQ09NRSA9IDEwMDtcblxuZXhwb3J0IGNvbnN0IEVSQVM6IEVyYUluZm9bXSA9IFtcbiAge1xuICAgIHR1cm46IDAsXG4gICAgeWVhcjogMTYwMixcbiAgICBzZWFzb246ICdTcHJpbmcnLFxuICAgIGhlYWRsaW5lOiAnVk9DIENoYXJ0ZXIgU2lnbmVkJyxcbiAgICBlcmFOb3RlOiAnQW1zdGVyZGFtIGxhdW5jaGVzIHRoZSB3b3JsZFx1MjAxOXMgZmlyc3Qgam9pbnQtc3RvY2sgY29tcGFueSBzbyBldmVyeWRheSBtZXJjaGFudHMgY2FuIHNoYXJlIHNlYS12b3lhZ2Ugcmlzay4nLFxuICAgIHR1bGlwTXVsdGlwbGllcjogMS4wLFxuICB9LFxuICB7XG4gICAgdHVybjogMSxcbiAgICB5ZWFyOiAxNjA0LFxuICAgIHNlYXNvbjogJ0F1dHVtbicsXG4gICAgaGVhZGxpbmU6ICdGaXJzdCBTcGljZSBGbGVldHMnLFxuICAgIGVyYU5vdGU6ICdTcGljZSBzaGlwcyBicmF2ZSBhdXR1bW4gZ2FsZXMuIFNtYXJ0IGNhcHRhaW5zIHByb3RlY3QgdGhlIGh1bGwgd2hlbiBzdG9ybXMgaGl0LicsXG4gICAgdHVsaXBNdWx0aXBsaWVyOiAxLjAyLFxuICB9LFxuICB7XG4gICAgdHVybjogMixcbiAgICB5ZWFyOiAxNjA4LFxuICAgIHNlYXNvbjogJ1NwcmluZycsXG4gICAgaGVhZGxpbmU6ICdBbXN0ZXJkYW0gQm91cnNlIE9wZW5zJyxcbiAgICBlcmFOb3RlOiAnTWVyY2hhbnRzIG5vdyB0cmFkZSBmcmFjdGlvbmFsIHNoYXJlcyBvcGVubHkgaW4gdGhlIGNvdXJ0eWFyZCBleGNoYW5nZS4nLFxuICAgIHR1bGlwTXVsdGlwbGllcjogMS4wNSxcbiAgfSxcbiAge1xuICAgIHR1cm46IDMsXG4gICAgeWVhcjogMTYxMixcbiAgICBzZWFzb246ICdTcHJpbmcnLFxuICAgIGhlYWRsaW5lOiAnQmVlbXN0ZXIgUG9sZGVyIERyYWluZWQnLFxuICAgIGVyYU5vdGU6ICdXaW5kbWlsbCBwdW1wcyB0dXJuIGZsb29kZWQgc2VhLWJlZHMgaW50byByaWNoLCBzdGVhZHktaW5jb21lIER1dGNoIGZhcm1sYW5kLicsXG4gICAgdHVsaXBNdWx0aXBsaWVyOiAxLjA4LFxuICB9LFxuICB7XG4gICAgdHVybjogNCxcbiAgICB5ZWFyOiAxNjE2LFxuICAgIHNlYXNvbjogJ0F1dHVtbicsXG4gICAgaGVhZGxpbmU6ICdCYWx0aWMgR3JhaW4gQm9vbScsXG4gICAgZXJhTm90ZTogJ1N0ZWFkeSBncmFpbiB0cmFkZSBmZWVkcyBFdXJvcGUgd2hpbGUgZnVuZGluZyBuZXcgZGlrZXMgYW5kIHNoaXB5YXJkcy4nLFxuICAgIHR1bGlwTXVsdGlwbGllcjogMS4xMixcbiAgfSxcbiAge1xuICAgIHR1cm46IDUsXG4gICAgeWVhcjogMTYyMCxcbiAgICBzZWFzb246ICdTcHJpbmcnLFxuICAgIGhlYWRsaW5lOiAnTGV2YW50IFNpbGsgRXhwYW5zaW9uJyxcbiAgICBlcmFOb3RlOiAnTWVkaXRlcnJhbmVhbiBzaWxrIHZveWFnZXMgb2ZmZXIgYmFsYW5jZWQgcmlzayBhbmQgaGFuZHNvbWUgZGl2aWRlbmRzLicsXG4gICAgdHVsaXBNdWx0aXBsaWVyOiAxLjE2LFxuICB9LFxuICB7XG4gICAgdHVybjogNixcbiAgICB5ZWFyOiAxNjI0LFxuICAgIHNlYXNvbjogJ0F1dHVtbicsXG4gICAgaGVhZGxpbmU6ICdOb3J0aCBTZWEgR2FsZXMnLFxuICAgIGVyYU5vdGU6ICdTdG9ybXkgc2VhcyByZW1pbmQgdHJhZGVycyB3aHkgcG9sZGVyIGZhcm1sYW5kIGFuZCBmcmFjdGlvbmFsIHNoYXJlcyBwcm90ZWN0IHdlYWx0aC4nLFxuICAgIHR1bGlwTXVsdGlwbGllcjogMS4yMixcbiAgfSxcbiAge1xuICAgIHR1cm46IDcsXG4gICAgeWVhcjogMTYyOCxcbiAgICBzZWFzb246ICdTcHJpbmcnLFxuICAgIGhlYWRsaW5lOiAnR29sZGVuIEFnZSBQcm9zcGVyaXR5JyxcbiAgICBlcmFOb3RlOiAnQW1zdGVyZGFtIHdhcmVob3VzZXMgb3ZlcmZsb3cgd2l0aCBzcGljZXMsIGdyYWluLCBhbmQgcmFyZSBPdHRvbWFuIHR1bGlwIGJ1bGJzLicsXG4gICAgdHVsaXBNdWx0aXBsaWVyOiAxLjMyLFxuICB9LFxuICB7XG4gICAgdHVybjogOCxcbiAgICB5ZWFyOiAxNjMyLFxuICAgIHNlYXNvbjogJ1NwcmluZycsXG4gICAgaGVhZGxpbmU6ICdSYXJlIFR1bGlwcyBpbiBGYXNoaW9uJyxcbiAgICBlcmFOb3RlOiAnRmxhbWVkIHBldGFscyBsaWtlIFNlbXBlciBBdWd1c3R1cyBjYXRjaCBjb2xsZWN0b3JzXHUyMDE5IGV5ZXMuIFdhdGNoIHRoZSBGdW5kYW1lbnRhbCBWYWx1ZSBsaW5lIScsXG4gICAgdHVsaXBNdWx0aXBsaWVyOiAxLjU1LFxuICB9LFxuICB7XG4gICAgdHVybjogOSxcbiAgICB5ZWFyOiAxNjM0LFxuICAgIHNlYXNvbjogJ0F1dHVtbicsXG4gICAgaGVhZGxpbmU6ICdUdWxpcCBCaWRkaW5nIEhlYXRzIFVwJyxcbiAgICBlcmFOb3RlOiAnVHJhZGVycyBiZWdpbiBiaWRkaW5nIGZvciBidWxicyBob3Bpbmcgc29tZW9uZSBlbHNlIHdpbGwgcGF5IGV2ZW4gbW9yZSBuZXh0IHNlYXNvbi4nLFxuICAgIHR1bGlwTXVsdGlwbGllcjogMi4xNSxcbiAgfSxcbiAge1xuICAgIHR1cm46IDEwLFxuICAgIHllYXI6IDE2MzUsXG4gICAgc2Vhc29uOiAnU3ByaW5nJyxcbiAgICBoZWFkbGluZTogJ1RhdmVybiBBdWN0aW9ucyBTdXJnZScsXG4gICAgZXJhTm90ZTogJ1NwZWN1bGF0aXZlIGJpZGRpbmcgcHVzaGVzIHR1bGlwIHByaWNlcyBwYXN0IDIuNVx1MDBENyB0aGVpciB0cnVlIGhvcnRpY3VsdHVyYWwgdmFsdWUhJyxcbiAgICB0dWxpcE11bHRpcGxpZXI6IDMuMSxcbiAgfSxcbiAge1xuICAgIHR1cm46IDExLFxuICAgIHllYXI6IDE2MzUsXG4gICAgc2Vhc29uOiAnQXV0dW1uJyxcbiAgICBoZWFkbGluZTogJ1R1bGlwIEZldmVyIFNwcmVhZHMnLFxuICAgIGVyYU5vdGU6ICdCYWtlcnMgYW5kIHdlYXZlcnMgdHJhZGUgbG9vbXMgZm9yIHNpbmdsZSBidWxic1x1MjAxNGNsYXNzaWMgc2lnbnMgb2YgYW4gYXNzZXQgYnViYmxlLicsXG4gICAgdHVsaXBNdWx0aXBsaWVyOiA0LjQsXG4gIH0sXG4gIHtcbiAgICB0dXJuOiAxMixcbiAgICB5ZWFyOiAxNjM2LFxuICAgIHNlYXNvbjogJ1NwcmluZycsXG4gICAgaGVhZGxpbmU6ICdTcGVjdWxhdGl2ZSBGcmVuenkhJyxcbiAgICBlcmFOb3RlOiAnQSBzaW5nbGUgU2VtcGVyIEF1Z3VzdHVzIG5vdyBjb3N0cyBhcyBtdWNoIGFzIGEgY2FuYWwtc2lkZSB0b3duaG91c2UhJyxcbiAgICB0dWxpcE11bHRpcGxpZXI6IDYuMSxcbiAgfSxcbiAge1xuICAgIHR1cm46IDEzLFxuICAgIHllYXI6IDE2MzYsXG4gICAgc2Vhc29uOiAnQXV0dW1uJyxcbiAgICBoZWFkbGluZTogJ1BlYWsgTWFuaWEgQXBwcm9hY2hlcycsXG4gICAgZXJhTm90ZTogJ1ByaWNlcyB0b3dlciA3XHUwMEQ3IGFib3ZlIEZ1bmRhbWVudGFsIFZhbHVlLiBEaXNjaXBsaW5lIG5vdyBzZXBhcmF0ZXMgd2lubmVycyBmcm9tIHJ1aW4uJyxcbiAgICB0dWxpcE11bHRpcGxpZXI6IDcuNCxcbiAgfSxcbiAge1xuICAgIHR1cm46IDE0LFxuICAgIHllYXI6IDE2MzcsXG4gICAgc2Vhc29uOiAnV2ludGVyJyxcbiAgICBoZWFkbGluZTogJ0ZlYnJ1YXJ5IDE2MzcgUGVhayEnLFxuICAgIGVyYU5vdGU6ICdBdWN0aW9uIGhhbGxzIGFyZSBwYWNrZWQsIHlldCBjYXV0aW91cyBidXllcnMgYXJlIHF1aWV0bHkgc3RlcHBpbmcgYmFja1x1MjAyNicsXG4gICAgdHVsaXBNdWx0aXBsaWVyOiA4LjIsXG4gIH0sXG4gIHtcbiAgICB0dXJuOiAxNSxcbiAgICB5ZWFyOiAxNjM3LFxuICAgIHNlYXNvbjogJ1NwcmluZycsXG4gICAgaGVhZGxpbmU6ICdUSEUgVFVMSVAgQlVCQkxFIFBPUFMhJyxcbiAgICBlcmFOb3RlOiAnQnV5ZXJzIHZhbmlzaCBvdmVybmlnaHQgaW4gSGFhcmxlbSBhbmQgQW1zdGVyZGFtISBCdWxiIHByaWNlcyBjb2xsYXBzZSBiYWNrIHRvIEZ1bmRhbWVudGFsIFZhbHVlLicsXG4gICAgdHVsaXBNdWx0aXBsaWVyOiAwLjkyLFxuICAgIGlzQ3Jhc2g6IHRydWUsXG4gIH0sXG4gIHtcbiAgICB0dXJuOiAxNixcbiAgICB5ZWFyOiAxNjM3LFxuICAgIHNlYXNvbjogJ1N1bW1lcicsXG4gICAgaGVhZGxpbmU6ICdHb2xkZW4gQWdlIFJlY2tvbmluZycsXG4gICAgZXJhTm90ZTogJ1RoZSBkdXN0IHNldHRsZXMuIFJlYWwgZmFybWxhbmQgYW5kIGRpdmVyc2lmaWVkIHNoaXBwaW5nIGVuZHVyZSBsb25nIGFmdGVyIHRoZSBtYW5pYSBmYWRlcy4nLFxuICAgIHR1bGlwTXVsdGlwbGllcjogMS4wLFxuICAgIGlzRmluYWw6IHRydWUsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvdXRlVGVtcGxhdGUge1xuICByb3V0ZUlkOiBSb3V0ZUlkO1xuICByb3V0ZU5hbWU6IHN0cmluZztcbiAgc2hpcE5hbWVzOiBzdHJpbmdbXTtcbiAgYmFzZUNvc3Q6IG51bWJlcjtcbiAgZXhwZWN0ZWRSZXR1cm5NdWx0OiBudW1iZXI7XG4gIHN0b3JtQ2hhbmNlOiBudW1iZXI7XG4gIGR1cmF0aW9uU2Vhc29uczogbnVtYmVyO1xuICByaXNrTGFiZWw6ICdMb3cnIHwgJ01lZGl1bScgfCAnSGlnaCc7XG4gIGRlc2NyaXB0aW9uOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBST1VURV9URU1QTEFURVM6IFJvdXRlVGVtcGxhdGVbXSA9IFtcbiAge1xuICAgIHJvdXRlSWQ6ICdzcGljZScsXG4gICAgcm91dGVOYW1lOiAnU3BpY2UgSXNsZXMgKEVhc3QgSW5kaWVzKScsXG4gICAgc2hpcE5hbWVzOiBbJ0RlIEdvdWRlbiBMZWV1dycsICdCYXRhdmlhIFN0YXInLCAnSGFsdmUgTWFlbicsICdPb3N0LUluZGlcdTAwRUInXSxcbiAgICBiYXNlQ29zdDogNDAwLFxuICAgIGV4cGVjdGVkUmV0dXJuTXVsdDogMS44NSxcbiAgICBzdG9ybUNoYW5jZTogMC40MixcbiAgICBkdXJhdGlvblNlYXNvbnM6IDEsXG4gICAgcmlza0xhYmVsOiAnSGlnaCcsXG4gICAgZGVzY3JpcHRpb246ICdIaWdoLXZhbHVlIG51dG1lZyAmIHBlcHBlciBjYXJnby4gQmlnIGRpdmlkZW5kcywgZmllcmNlIG1vbnNvb24gc3Rvcm1zLicsXG4gIH0sXG4gIHtcbiAgICByb3V0ZUlkOiAnc2lsaycsXG4gICAgcm91dGVOYW1lOiAnTGV2YW50IFNpbGsgJiBEeWUnLFxuICAgIHNoaXBOYW1lczogWydEZSBaaWx2ZXJlbiBaZWlsJywgJ0Ftc3RlbCBQcmlucycsICdNaWRkZWxsYW5kJywgJ1dpdHRlIFp3YWFuJ10sXG4gICAgYmFzZUNvc3Q6IDMyMCxcbiAgICBleHBlY3RlZFJldHVybk11bHQ6IDEuNTIsXG4gICAgc3Rvcm1DaGFuY2U6IDAuMjUsXG4gICAgZHVyYXRpb25TZWFzb25zOiAxLFxuICAgIHJpc2tMYWJlbDogJ01lZGl1bScsXG4gICAgZGVzY3JpcHRpb246ICdGaW5lIE1lZGl0ZXJyYW5lYW4gc2lsayAmIHNhZmZyb24uIEJhbGFuY2VkIHJld2FyZCBhbmQgbW9kZXJhdGUgc2VhIHJpc2suJyxcbiAgfSxcbiAge1xuICAgIHJvdXRlSWQ6ICdncmFpbicsXG4gICAgcm91dGVOYW1lOiAnQmFsdGljIEdyYWluIFJvdXRlJyxcbiAgICBzaGlwTmFtZXM6IFsnS29yZW5ibG9lbScsICdOb29yZHN0ZXInLCAnRmx1eXQgVnJlZGUnLCAnRGUgV2luZG1vbGVuJ10sXG4gICAgYmFzZUNvc3Q6IDI0MCxcbiAgICBleHBlY3RlZFJldHVybk11bHQ6IDEuMzIsXG4gICAgc3Rvcm1DaGFuY2U6IDAuMTIsXG4gICAgZHVyYXRpb25TZWFzb25zOiAxLFxuICAgIHJpc2tMYWJlbDogJ0xvdycsXG4gICAgZGVzY3JpcHRpb246ICdSZWxpYWJsZSBub3J0aGVybiBncmFpbiB0cmFkZS4gTW9kZXN0IHByb2ZpdCwgY2FsbSB3YXRlcnMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHVsaXBUZW1wbGF0ZSB7XG4gIGlkOiBUdWxpcElkO1xuICBuYW1lOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIGZ1bmRhbWVudGFsVmFsdWU6IG51bWJlcjtcbiAgdm9sYXRpbGl0eTogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgVFVMSVBfVEVNUExBVEVTOiBUdWxpcFRlbXBsYXRlW10gPSBbXG4gIHtcbiAgICBpZDogJ3NlbXBlcicsXG4gICAgbmFtZTogJ1NlbXBlciBBdWd1c3R1cycsXG4gICAgc3VidGl0bGU6ICdSYXJlIGNyaW1zb24tYW5kLXdoaXRlIGZsYW1lZCBwZXRhbHMnLFxuICAgIGZ1bmRhbWVudGFsVmFsdWU6IDkwLFxuICAgIHZvbGF0aWxpdHk6IDEuMTUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZpY2Vyb3knLFxuICAgIG5hbWU6ICdWaWNlcm95JyxcbiAgICBzdWJ0aXRsZTogJ0RlZXAgdmlvbGV0ICYgZ29sZCBmZWF0aGVyZWQgYmxvb20nLFxuICAgIGZ1bmRhbWVudGFsVmFsdWU6IDU1LFxuICAgIHZvbGF0aWxpdHk6IDEuMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWRtaXJhbCcsXG4gICAgbmFtZTogJ0FkbWlyYWwgdmFuIGRlciBFeWNrJyxcbiAgICBzdWJ0aXRsZTogJ1BvcHVsYXIgY2hlcnJ5LXN0cmlwZWQgZ2FyZGVuIGJ1bGInLFxuICAgIGZ1bmRhbWVudGFsVmFsdWU6IDMwLFxuICAgIHZvbGF0aWxpdHk6IDAuOSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBJTklUSUFMX0NPTkNFUFRTOiBDb25jZXB0RW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAnam9pbnRfc3RvY2snLFxuICAgIHRlcm06ICdKb2ludC1TdG9jayBTaGFyZScsXG4gICAgc2hvcnREZWY6ICdPd25pbmcgYSBmcmFjdGlvbiAobGlrZSAyNSUgb3IgNTAlKSBvZiBhIHNoaXAgb3IgY29tcGFueSBpbnN0ZWFkIG9mIHBheWluZyBmb3IgdGhlIHdob2xlIHRoaW5nIGFsb25lLicsXG4gICAgcmVhbFdvcmxkOiAnVG9kYXksIGJ1eWluZyBzaGFyZXMgb2Ygc3RvY2sgbGV0cyBldmVyeWRheSBwZW9wbGUgb3duIHNtYWxsIHBpZWNlcyBvZiBjb21wYW5pZXMgYW5kIHNoYXJlIGJvdGggcHJvZml0cyBhbmQgcmlza3MuJyxcbiAgICB1bmxvY2tlZDogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGl2ZXJzaWZpY2F0aW9uJyxcbiAgICB0ZXJtOiAnRGl2ZXJzaWZpY2F0aW9uJyxcbiAgICBzaG9ydERlZjogJ1NwcmVhZGluZyB5b3VyIG1vbmV5IGFjcm9zcyBkaWZmZXJlbnQgaW52ZXN0bWVudHNcdTIwMTRsaWtlIGZhcm1sYW5kLCBncmFpbiBzaGlwcywgYW5kIHNwaWNlIHNoaXBzXHUyMDE0c28gb25lIGJhZCBzdG9ybSBjYW5ub3Qgd2lwZSB5b3Ugb3V0LicsXG4gICAgcmVhbFdvcmxkOiAnRmFtaWxpZXMgZGl2ZXJzaWZ5IHNhdmluZ3MgYWNyb3NzIGluZGV4IGZ1bmRzLCBib25kcywgYW5kIGNhc2ggcmF0aGVyIHRoYW4gcHV0dGluZyBldmVyeXRoaW5nIGludG8gb25lIHNpbmdsZSBzdG9jay4nLFxuICAgIHVubG9ja2VkOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAncmlza19tYW5hZ2VtZW50JyxcbiAgICB0ZXJtOiAnUmlzayBNYW5hZ2VtZW50IChKZXR0aXNvbiknLFxuICAgIHNob3J0RGVmOiAnQWNjZXB0aW5nIGEgc21hbGxlciwgcHJlZGljdGFibGUgbG9zcyAodG9zc2luZyBoZWF2eSBjYXJnbyBpbiBhIGdhbGUpIHRvIGF2b2lkIGEgY2F0YXN0cm9waGljIHRvdGFsIGxvc3MgKHNpbmtpbmcgdGhlIHdob2xlIHNoaXApLicsXG4gICAgcmVhbFdvcmxkOiAnSW5zdXJhbmNlLCBlbWVyZ2VuY3kgZnVuZHMsIGFuZCBzdG9wLWxvc3MgcnVsZXMgd29yayB0aGUgc2FtZSB3YXk6IHNtYWxsIHByb3RlY3Rpb25zIHByZXZlbnQgZGlzYXN0ZXJzLicsXG4gICAgdW5sb2NrZWQ6IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkaXZpZGVuZCcsXG4gICAgdGVybTogJ0RpdmlkZW5kJyxcbiAgICBzaG9ydERlZjogJ1lvdXIgc2hhcmUgb2YgdGhlIHByb2ZpdHMgcGFpZCBvdXQgdG8gc2hhcmVob2xkZXJzIHdoZW4gYSB2b3lhZ2Ugb3IgY29tcGFueSBlYXJucyBtb25leS4nLFxuICAgIHJlYWxXb3JsZDogJ01hbnkgcmVhbC13b3JsZCBjb21wYW5pZXMgcGF5IHF1YXJ0ZXJseSBjYXNoIGRpdmlkZW5kcyB0aGF0IGludmVzdG9ycyBjYW4gcmVpbnZlc3QgdG8gZ3JvdyB3ZWFsdGggb3ZlciB0aW1lLicsXG4gICAgdW5sb2NrZWQ6IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwb2xkZXInLFxuICAgIHRlcm06ICdQb2xkZXIgJiBTdGVhZHkgQ2FzaCBGbG93JyxcbiAgICBzaG9ydERlZjogJ0xvdy1seWluZyBmYXJtbGFuZCBkcmFpbmVkIGJ5IHdpbmRtaWxscy4gSXQgY29zdHMgbW9uZXkgdXAgZnJvbnQsIHRoZW4gcGF5cyByZWxpYWJsZSwgbG93LXJpc2sgaW5jb21lIGV2ZXJ5IHNpbmdsZSBzZWFzb24uJyxcbiAgICByZWFsV29ybGQ6ICdCdWlsZGluZyBzdGVhZHkgaW5jb21lIHN0cmVhbXMgKGxpa2Ugc2tpbGxzLCBzYXZpbmdzIGludGVyZXN0LCBvciByZW50YWwgcHJvcGVydHkpIGFuY2hvcnMgeW91ciBidWRnZXQgZHVyaW5nIG1hcmtldCBzd2luZ3MuJyxcbiAgICB1bmxvY2tlZDogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Z1bmRhbWVudGFsX3ZhbHVlJyxcbiAgICB0ZXJtOiAnRnVuZGFtZW50YWwgVmFsdWUnLFxuICAgIHNob3J0RGVmOiAnV2hhdCBzb21ldGhpbmcgaXMgYWN0dWFsbHkgd29ydGggYmFzZWQgb24gaXRzIHJlYWwgdXNlZnVsbmVzcywgc2NhcmNpdHksIG9yIGVhcm5pbmcgcG93ZXJcdTIwMTRzaG93biBieSB0aGUgRGVsZnQtYmx1ZSBkYXNoZWQgbGluZS4nLFxuICAgIHJlYWxXb3JsZDogJ0NvbXBhcmluZyBhIGNvbXBhbnlcdTIwMTlzIHN0b2NrIHByaWNlIHRvIGl0cyByZWFsIGVhcm5pbmdzIGhlbHBzIGludmVzdG9ycyB0ZWxsIGEgZmFpciBiYXJnYWluIGZyb20gYW4gb3ZlcnByaWNlZCBmYWQuJyxcbiAgICB1bmxvY2tlZDogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NwZWN1bGF0aXZlX2J1YmJsZScsXG4gICAgdGVybTogJ1NwZWN1bGF0aXZlIEJ1YmJsZScsXG4gICAgc2hvcnREZWY6ICdXaGVuIHBlb3BsZSBidXkgYW4gaXRlbSBvbmx5IGJlY2F1c2UgdGhleSBleHBlY3QgcHJpY2VzIHRvIGtlZXAgcmlzaW5nLCBwdXNoaW5nIE1hcmtldCBQcmljZSBmYXIgYWJvdmUgRnVuZGFtZW50YWwgVmFsdWVcdTIwMTR1bnRpbCBidXllcnMgc3RvcCBhbmQgcHJpY2VzIGNyYXNoIScsXG4gICAgcmVhbFdvcmxkOiAnRnJvbSAxNjM3IFR1bGlwIE1hbmlhIHRvIG1vZGVybiBob3VzaW5nIGFuZCB0ZWNoIG1hbmlhcywgYnViYmxlcyBhbHdheXMgYnVyc3Qgd2hlbiBleGNpdGVtZW50IG91dHJ1bnMgcmVhbCB2YWx1ZS4nLFxuICAgIHVubG9ja2VkOiBmYWxzZSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUyA9IFtcbiAge1xuICAgIHN0ZXA6IDEsXG4gICAgdGl0bGU6ICdTdGVwIDE6IEZ1bmQgWW91ciBGaXJzdCBTcGljZSBTaGlwJyxcbiAgICB0ZXh0OiAnV2VsY29tZSB0byAxNjAyIEFtc3RlcmRhbSEgSW5zdGVhZCBvZiByaXNraW5nIGFsbCBcdTAxOTI2MDAgb24gb25lIHZlc3NlbCwgam9pbnQtc3RvY2sgc2hhcmVzIGxldCB5b3UgYnV5IGEgZnJhY3Rpb24gb2YgYSB2b3lhZ2UuJyxcbiAgICBoaW50OiAnXHVEODNEXHVEQzQ5IEluIHRoZSBFeGNoYW5nZSB0YWIsIGJ1eSBhIDI1JSBvciA1MCUgc2hhcmUgaW4gdGhlIFNwaWNlIElzbGVzIHNoaXAsIHRoZW4gY2xpY2sgXCJOZXh0IFNlYXNvbiBcdTI1QjhcIi4nLFxuICB9LFxuICB7XG4gICAgc3RlcDogMixcbiAgICB0aXRsZTogJ1N0ZXAgMjogV2VhdGhlciB0aGUgUm91Z2ggU3Rvcm0hJyxcbiAgICB0ZXh0OiAnQSBzdWRkZW4gbW9uc29vbiBnYWxlIGhhcyBzdHJ1Y2sgb3VyIHNwaWNlIHNoaXAhIFNtYXJ0IG1lcmNoYW50cyBtYW5hZ2UgcmlzayBpbnN0ZWFkIG9mIGdhbWJsaW5nIGV2ZXJ5dGhpbmcgb24gbHVjay4nLFxuICAgIGhpbnQ6ICdcdUQ4M0RcdURDNDkgQ2hvb3NlIFwiSmV0dGlzb24gQ2FyZ29cIiBpbiB0aGUgc3Rvcm0gcG9wLXVwIHRvIHNhdmUgdGhlIGh1bGwgYW5kIGJyaW5nIGhvbWUgYSBzYWZlIHBhcnRpYWwgcHJvZml0LicsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAzLFxuICAgIHRpdGxlOiAnU3RlcCAzOiBSZWludmVzdCBEaXZpZGVuZHMgaW50byBhIFBvbGRlcicsXG4gICAgdGV4dDogJ1dlbGwgcGxheWVkISBZb3VyIHNwaWNlIGRpdmlkZW5kIGhhcyBhcnJpdmVkLiBOb3cgYmFsYW5jZSByaXNreSBzZWEgdHJhZGUgd2l0aCBzdGVhZHksIGxvdy1yaXNrIGZhcm1sYW5kLicsXG4gICAgaGludDogJ1x1RDgzRFx1REM0OSBUYXAgYW55IGZsb29kZWQgYmx1ZSB0aWxlIG9uIHRoZSBsZWZ0IFBvbGRlciBNYXAgdG8gYnVpbGQgYSBXaW5kbWlsbCBQdW1wIChcdTAxOTIxNjApLCBvciBidXkgYW5vdGhlciBzaGlwIHNoYXJlLicsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiA0LFxuICAgIHRpdGxlOiAnU3RlcCA0OiBXYXRjaCB0aGUgVHVsaXAgTWFya2V0JyxcbiAgICB0ZXh0OiAnUmFyZSB0dWxpcCBidWxicyBhcmUgYXJyaXZpbmcgaW4gQW1zdGVyZGFtLiBDb21wYXJlIHRoZSByZWQgTWFya2V0IFByaWNlIHRvIHRoZSBibHVlIEZ1bmRhbWVudGFsIFZhbHVlIGxpbmVcdTIwMTRpZiBtYW5pYSBzdHJpa2VzLCBzZWxsIGJlZm9yZSB0aGUgYnViYmxlIHBvcHMhJyxcbiAgICBoaW50OiAnXHVEODNEXHVEQzQ5IENsaWNrIHRoZSBcIlx1RDgzQ1x1REYzNyBUdWxpcHNcIiB0YWIgdG8gaW5zcGVjdCB0aGUgbGl2ZSBwcmljZSBjaGFydCBhbmQgY29tcGxldGUgeW91ciBvcmllbnRhdGlvbi4nLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdjb2luJ1xuICB8ICd3aW5kbWlsbCdcbiAgfCAnYmVsbCdcbiAgfCAnc3Rvcm0nXG4gIHwgJ2J1YmJsZV9wb3AnXG4gIHwgJ2NsaWNrJ1xuICB8ICdmYW5mYXJlJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2hhcmJvci5tcDMnLFxuICBjb2luOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb2luLndhdicsXG4gIHdpbmRtaWxsOiAnYXNzZXRzL2F1ZGlvL3NmeF93aW5kbWlsbC53YXYnLFxuICBiZWxsOiAnYXNzZXRzL2F1ZGlvL3NmeF9iZWxsLndhdicsXG4gIHN0b3JtOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdG9ybS53YXYnLFxuICBidWJibGVfcG9wOiAnYXNzZXRzL2F1ZGlvL3NmeF9idWJibGVfcG9wLndhdicsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICBmYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9mYW5mYXJlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9TeXN0ZW0ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndHVsaXBzX2Rpa2VzX3NoYXJlc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoVFJBQ0tTKTtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpbiBoZWFkbGVzcyBvciBhdWRpby1yZXN0cmljdGVkIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zMiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gcG9saWN5IGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KG5hbWU6IFNmeE5hbWUpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgICB0aGlzLm1nci5wbGF5U2Z4KG5hbWUsIHsgaml0dGVyOiAwLjA0IH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgRVJBUyxcbiAgSU5JVElBTF9DT05DRVBUUyxcbiAgUE9MREVSX0JVSUxEX0NPU1QsXG4gIFBPTERFUl9MVjFfQUNSRVMsXG4gIFBPTERFUl9MVjFfSU5DT01FLFxuICBQT0xERVJfTFYyX0FDUkVTLFxuICBQT0xERVJfTFYyX0lOQ09NRSxcbiAgUE9MREVSX1VQR1JBREVfQ09TVCxcbiAgUk9VVEVfVEVNUExBVEVTLFxuICBUVUxJUF9URU1QTEFURVMsXG59IGZyb20gJy4uL2RhdGEvZ2FtZURhdGEnO1xuaW1wb3J0IHtcbiAgQWN0aXZlVm95YWdlLFxuICBDb25jZXB0RW50cnksXG4gIERhc2hib2FyZFRhYixcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVNuYXBzaG90LFxuICBQb2xkZXJUaWxlLFxuICBTdG9ybURlY2lzaW9uLFxuICBUdWxpcElkLFxuICBUdWxpcFN0YXRlLFxuICBWb3lhZ2VPZmZlcixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gICdzdGF0ZS1jaGFuZ2VkJzogW0dhbWVTbmFwc2hvdF07XG4gICdjb25jZXB0LXBvcHVwJzogW0NvbmNlcHRFbnRyeV07XG4gICdmbG9hdGluZy10ZXh0JzogW3sgYXJlYTogJ3BvbGRlcicgfCAnaGFyYm9yJzsgdGlsZUlkPzogbnVtYmVyOyB0ZXh0OiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfV07XG4gICdzZngnOiBbJ2NvaW4nIHwgJ3dpbmRtaWxsJyB8ICdiZWxsJyB8ICdzdG9ybScgfCAnYnViYmxlX3BvcCcgfCAnY2xpY2snIHwgJ2ZhbmZhcmUnXTtcbiAgJ3RvYXN0JzogW3N0cmluZ107XG59XG5cbmV4cG9ydCBjbGFzcyBNYXJrZXRTaW11bGF0aW9uIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgdHVybiA9IDA7XG4gIHByaXZhdGUgdHJlYXN1cnkgPSA2MDA7XG4gIHByaXZhdGUgYWN0aXZlVGFiOiBEYXNoYm9hcmRUYWIgPSAnZXhjaGFuZ2UnO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDE7IC8vIDEuLjQsIDAgPSBkb25lXG4gIHByaXZhdGUgcG9sZGVyczogUG9sZGVyVGlsZVtdID0gW107XG4gIHByaXZhdGUgdm95YWdlT2ZmZXJzOiBWb3lhZ2VPZmZlcltdID0gW107XG4gIHByaXZhdGUgYWN0aXZlVm95YWdlczogQWN0aXZlVm95YWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBwZW5kaW5nU3Rvcm06IFN0b3JtRGVjaXNpb24gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0dWxpcHM6IFR1bGlwU3RhdGVbXSA9IFtdO1xuICBwcml2YXRlIGNvbmNlcHRzOiBDb25jZXB0RW50cnlbXSA9IFtdO1xuICBwcml2YXRlIHNob3duUG9wdXBzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgYnViYmxlUG9wcGVkID0gZmFsc2U7XG4gIHByaXZhdGUgcGVha1R1bGlwUHJvZml0ID0gMDtcbiAgcHJpdmF0ZSByZWFsaXplZFR1bGlwUHJvZml0ID0gMDtcbiAgcHJpdmF0ZSBjcmFzaExvc3MgPSAwO1xuICBwcml2YXRlIHRvdGFsRGl2aWRlbmRzRWFybmVkID0gMDtcbiAgcHJpdmF0ZSB0b3RhbFBvbGRlckVhcm5lZCA9IDA7XG4gIHByaXZhdGUgbGFzdFNlYXNvbk1lc3NhZ2UgPSAnU3ByaW5nIDE2MDI6IFRoZSBBbXN0ZXJkYW0gRXhjaGFuZ2Ugb3BlbnMgaXRzIGRvb3JzLic7XG4gIHByaXZhdGUgcm5nU3RhdGUgPSAxNjAyO1xuICBwcml2YXRlIG9mZmVyQ291bnRlciA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnJlc2V0KCd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSByYW5kKCk6IG51bWJlciB7XG4gICAgLy8gU2ltcGxlIGRldGVybWluaXN0aWMgTENHIHNvIHJ1bnMgZmVlbCBsaXZlbHkgeWV0IHJlcHJvZHVjaWJsZVxuICAgIHRoaXMucm5nU3RhdGUgPSAodGhpcy5ybmdTdGF0ZSAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gdGhpcy5ybmdTdGF0ZSAvIDQyOTQ5NjcyOTY7XG4gIH1cblxuICBwdWJsaWMgcmVzZXQoaW5pdGlhbFNjcmVlbjogR2FtZVNjcmVlbiA9ICdwbGF5aW5nJyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gaW5pdGlhbFNjcmVlbjtcbiAgICB0aGlzLnR1cm4gPSAwO1xuICAgIHRoaXMudHJlYXN1cnkgPSA2MDA7XG4gICAgdGhpcy5hY3RpdmVUYWIgPSAnZXhjaGFuZ2UnO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICB0aGlzLnBlbmRpbmdTdG9ybSA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVWb3lhZ2VzID0gW107XG4gICAgdGhpcy5idWJibGVQb3BwZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBlYWtUdWxpcFByb2ZpdCA9IDA7XG4gICAgdGhpcy5yZWFsaXplZFR1bGlwUHJvZml0ID0gMDtcbiAgICB0aGlzLmNyYXNoTG9zcyA9IDA7XG4gICAgdGhpcy50b3RhbERpdmlkZW5kc0Vhcm5lZCA9IDA7XG4gICAgdGhpcy50b3RhbFBvbGRlckVhcm5lZCA9IDA7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IDE2MDI7XG4gICAgdGhpcy5vZmZlckNvdW50ZXIgPSAwO1xuICAgIHRoaXMuc2hvd25Qb3B1cHMuY2xlYXIoKTtcbiAgICB0aGlzLmxhc3RTZWFzb25NZXNzYWdlID0gJ1NwcmluZyAxNjAyOiBXZWxjb21lIHRvIEFtc3RlcmRhbSEgRnVuZCB5b3VyIGZpcnN0IHNwaWNlIHZveWFnZS4nO1xuXG4gICAgLy8gM3gzIHBvbGRlciBncmlkOyBjZW50ZXIgdGlsZSAoaWQ9NCkgc3RhcnRzIGRyYWluZWQgYXMgdGhlIHBsYXllcidzIGluaGVyaXRlZCBmYW1pbHkgcG9sZGVyXG4gICAgdGhpcy5wb2xkZXJzID0gW107XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCAzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgMzsgYysrKSB7XG4gICAgICAgIGNvbnN0IGlkID0gciAqIDMgKyBjO1xuICAgICAgICBjb25zdCBzdGFydGVyID0gaWQgPT09IDQ7XG4gICAgICAgIHRoaXMucG9sZGVycy5wdXNoKHtcbiAgICAgICAgICBpZCxcbiAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgY29sOiBjLFxuICAgICAgICAgIGxldmVsOiBzdGFydGVyID8gMSA6IDAsXG4gICAgICAgICAgYWNyZXM6IHN0YXJ0ZXIgPyBQT0xERVJfTFYxX0FDUkVTIDogMCxcbiAgICAgICAgICBpbmNvbWVQZXJTZWFzb246IHN0YXJ0ZXIgPyBQT0xERVJfTFYxX0lOQ09NRSA6IDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuY29uY2VwdHMgPSBJTklUSUFMX0NPTkNFUFRTLm1hcCgoYykgPT4gKHsgLi4uYyB9KSk7XG4gICAgdGhpcy50dWxpcHMgPSBUVUxJUF9URU1QTEFURVMubWFwKCh0KSA9PiAoe1xuICAgICAgaWQ6IHQuaWQsXG4gICAgICBuYW1lOiB0Lm5hbWUsXG4gICAgICBzdWJ0aXRsZTogdC5zdWJ0aXRsZSxcbiAgICAgIGZ1bmRhbWVudGFsVmFsdWU6IHQuZnVuZGFtZW50YWxWYWx1ZSxcbiAgICAgIHByaWNlOiB0LmZ1bmRhbWVudGFsVmFsdWUsXG4gICAgICBvd25lZDogMCxcbiAgICAgIGF2Z0Nvc3Q6IDAsXG4gICAgICBwcmljZUhpc3Rvcnk6IFt0LmZ1bmRhbWVudGFsVmFsdWVdLFxuICAgICAgZnVuZGFtZW50YWxIaXN0b3J5OiBbdC5mdW5kYW1lbnRhbFZhbHVlXSxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmdlbmVyYXRlVm95YWdlT2ZmZXJzKCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5yZXNldCgncGxheWluZycpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2JlbGwnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUYWIodGFiOiBEYXNoYm9hcmRUYWIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVUYWIgPT09IHRhYikgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlVGFiID0gdGFiO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG5cbiAgICBpZiAodGFiID09PSAndHVsaXBzJykge1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdmdW5kYW1lbnRhbF92YWx1ZScsIGZhbHNlKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gNCkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnT3JpZW50YXRpb24gY29tcGxldGUhIEdyb3cgeW91ciBwb2xkZXJzLCBkaXZlcnNpZnkgdm95YWdlcywgYW5kIGJlYXQgdGhlIDE2MzcgVHVsaXAgQnViYmxlLicpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwcml2YXRlIGdlbmVyYXRlVm95YWdlT2ZmZXJzKCk6IHZvaWQge1xuICAgIHRoaXMudm95YWdlT2ZmZXJzID0gUk9VVEVfVEVNUExBVEVTLm1hcCgodHBsKSA9PiB7XG4gICAgICBjb25zdCBpZHggPSAodGhpcy50dXJuICsgdGhpcy5vZmZlckNvdW50ZXIrKykgJSB0cGwuc2hpcE5hbWVzLmxlbmd0aDtcbiAgICAgIGNvbnN0IGNvc3RKaXR0ZXIgPSB0aGlzLnR1cm4gPT09IDAgPyAxIDogMC45MiArIHRoaXMucmFuZCgpICogMC4xODtcbiAgICAgIGNvbnN0IHRvdGFsQ29zdCA9IE1hdGgucm91bmQoKHRwbC5iYXNlQ29zdCAqIGNvc3RKaXR0ZXIpIC8gMjApICogMjA7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZDogYG9mZmVyXyR7dGhpcy50dXJufV8ke3RwbC5yb3V0ZUlkfV8ke3RoaXMub2ZmZXJDb3VudGVyfWAsXG4gICAgICAgIHJvdXRlSWQ6IHRwbC5yb3V0ZUlkLFxuICAgICAgICBzaGlwTmFtZTogdHBsLnNoaXBOYW1lc1tpZHhdLFxuICAgICAgICByb3V0ZU5hbWU6IHRwbC5yb3V0ZU5hbWUsXG4gICAgICAgIHRvdGFsQ29zdCxcbiAgICAgICAgZXhwZWN0ZWRSZXR1cm5NdWx0OiB0cGwuZXhwZWN0ZWRSZXR1cm5NdWx0LFxuICAgICAgICBzdG9ybUNoYW5jZTogdHBsLnN0b3JtQ2hhbmNlLFxuICAgICAgICBkdXJhdGlvblNlYXNvbnM6IHRwbC5kdXJhdGlvblNlYXNvbnMsXG4gICAgICAgIHJpc2tMYWJlbDogdHBsLnJpc2tMYWJlbCxcbiAgICAgICAgcHVyY2hhc2VkUGN0OiAwLFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBidXlTaGFyZShvZmZlcklkOiBzdHJpbmcsIHBjdDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wZW5kaW5nU3Rvcm0pIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBvZmZlciA9IHRoaXMudm95YWdlT2ZmZXJzLmZpbmQoKG8pID0+IG8uaWQgPT09IG9mZmVySWQpO1xuICAgIGlmICghb2ZmZXIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCByZW1haW5pbmdQY3QgPSAxMDAgLSBvZmZlci5wdXJjaGFzZWRQY3Q7XG4gICAgY29uc3QgYWN0dWFsUGN0ID0gTWF0aC5taW4ocGN0LCByZW1haW5pbmdQY3QpO1xuICAgIGlmIChhY3R1YWxQY3QgPD0gMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgY29zdCA9IE1hdGgucm91bmQoKG9mZmVyLnRvdGFsQ29zdCAqIGFjdHVhbFBjdCkgLyAxMDApO1xuICAgIGlmICh0aGlzLnRyZWFzdXJ5IDwgY29zdCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBOZWVkIFx1MDE5MiR7Y29zdH0gdG8gYnV5IGEgJHthY3R1YWxQY3R9JSBzaGFyZSBpbiAke29mZmVyLnNoaXBOYW1lfS5gKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnRyZWFzdXJ5IC09IGNvc3Q7XG4gICAgb2ZmZXIucHVyY2hhc2VkUGN0ICs9IGFjdHVhbFBjdDtcblxuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5hY3RpdmVWb3lhZ2VzLmZpbmQoKHYpID0+IHYuaWQgPT09IG9mZmVyLmlkKTtcbiAgICBpZiAoZXhpc3RpbmcpIHtcbiAgICAgIGV4aXN0aW5nLmludmVzdGVkICs9IGNvc3Q7XG4gICAgICBleGlzdGluZy5zaGFyZVBjdCArPSBhY3R1YWxQY3Q7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWN0aXZlVm95YWdlcy5wdXNoKHtcbiAgICAgICAgaWQ6IG9mZmVyLmlkLFxuICAgICAgICByb3V0ZUlkOiBvZmZlci5yb3V0ZUlkLFxuICAgICAgICBzaGlwTmFtZTogb2ZmZXIuc2hpcE5hbWUsXG4gICAgICAgIHJvdXRlTmFtZTogb2ZmZXIucm91dGVOYW1lLFxuICAgICAgICBpbnZlc3RlZDogY29zdCxcbiAgICAgICAgc2hhcmVQY3Q6IGFjdHVhbFBjdCxcbiAgICAgICAgZXhwZWN0ZWRSZXR1cm5NdWx0OiBvZmZlci5leHBlY3RlZFJldHVybk11bHQsXG4gICAgICAgIHN0b3JtQ2hhbmNlOiBvZmZlci5zdG9ybUNoYW5jZSxcbiAgICAgICAgc2Vhc29uc0xlZnQ6IG9mZmVyLmR1cmF0aW9uU2Vhc29ucyxcbiAgICAgICAgdG90YWxTZWFzb25zOiBvZmZlci5kdXJhdGlvblNlYXNvbnMsXG4gICAgICAgIHN0b3JtUmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgICBqZXR0aXNvbmVkOiBmYWxzZSxcbiAgICAgICAgaW5TdG9ybTogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdiZWxsJyk7XG4gICAgdGhpcy5lbWl0KCdmbG9hdGluZy10ZXh0Jywge1xuICAgICAgYXJlYTogJ2hhcmJvcicsXG4gICAgICB0ZXh0OiBgLSR7Y29zdH1cdTAxOTIgKCR7YWN0dWFsUGN0fSUgc2hhcmUpYCxcbiAgICAgIGNvbG9yOiAnIzE1MzQ1NycsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5hY3RpdmVWb3lhZ2VzLmxlbmd0aCA+PSAyKSB7XG4gICAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ2RpdmVyc2lmaWNhdGlvbicsIHRydWUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiBvZmZlci5yb3V0ZUlkID09PSAnc3BpY2UnKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYEdyZWF0ISBZb3UgYm91Z2h0IGEgJHthY3R1YWxQY3R9JSBzaGFyZSBpbiAke29mZmVyLnNoaXBOYW1lfS4gTm93IGNsaWNrIFwiTmV4dCBTZWFzb24gXHUyNUI4XCIhYCk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgYnVpbGRPclVwZ3JhZGVQb2xkZXIodGlsZUlkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBlbmRpbmdTdG9ybSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLnBvbGRlcnMuZmluZCgocCkgPT4gcC5pZCA9PT0gdGlsZUlkKTtcbiAgICBpZiAoIXRpbGUpIHJldHVybiBmYWxzZTtcblxuICAgIGlmICh0aWxlLmxldmVsID09PSAwKSB7XG4gICAgICBpZiAodGhpcy50cmVhc3VyeSA8IFBPTERFUl9CVUlMRF9DT1NUKSB7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCBcdTAxOTIke1BPTERFUl9CVUlMRF9DT1NUfSB0byBidWlsZCBhIFdpbmRtaWxsIFB1bXAuYCk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHRoaXMudHJlYXN1cnkgLT0gUE9MREVSX0JVSUxEX0NPU1Q7XG4gICAgICB0aWxlLmxldmVsID0gMTtcbiAgICAgIHRpbGUuYWNyZXMgPSBQT0xERVJfTFYxX0FDUkVTO1xuICAgICAgdGlsZS5pbmNvbWVQZXJTZWFzb24gPSBQT0xERVJfTFYxX0lOQ09NRTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3dpbmRtaWxsJyk7XG4gICAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nLXRleHQnLCB7XG4gICAgICAgIGFyZWE6ICdwb2xkZXInLFxuICAgICAgICB0aWxlSWQsXG4gICAgICAgIHRleHQ6IGArJHtQT0xERVJfTFYxX0FDUkVTfSBhYyFgLFxuICAgICAgICBjb2xvcjogJyMyZTZiM2UnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ3BvbGRlcicsIHRydWUpO1xuXG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSA0O1xuICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1dpbmRtaWxsIGJ1aWx0ISBOb3cgb3BlbiB0aGUgXCJcdUQ4M0NcdURGMzcgVHVsaXBzXCIgdGFiIHRvIGxlYXJuIGFib3V0IFByaWNlIHZzLiBGdW5kYW1lbnRhbCBWYWx1ZS4nKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHRpbGUubGV2ZWwgPT09IDEpIHtcbiAgICAgIGlmICh0aGlzLnRyZWFzdXJ5IDwgUE9MREVSX1VQR1JBREVfQ09TVCkge1xuICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYE5lZWQgXHUwMTkyJHtQT0xERVJfVVBHUkFERV9DT1NUfSB0byB1cGdyYWRlIHRvIGEgVHdpbi1QdW1wIFdpbmRtaWxsLmApO1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgICB0aGlzLnRyZWFzdXJ5IC09IFBPTERFUl9VUEdSQURFX0NPU1Q7XG4gICAgICB0aWxlLmxldmVsID0gMjtcbiAgICAgIHRpbGUuYWNyZXMgPSBQT0xERVJfTFYyX0FDUkVTO1xuICAgICAgdGlsZS5pbmNvbWVQZXJTZWFzb24gPSBQT0xERVJfTFYyX0lOQ09NRTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3dpbmRtaWxsJyk7XG4gICAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nLXRleHQnLCB7XG4gICAgICAgIGFyZWE6ICdwb2xkZXInLFxuICAgICAgICB0aWxlSWQsXG4gICAgICAgIHRleHQ6IGBUd2luLVB1bXAhICtcdTAxOTIke1BPTERFUl9MVjJfSU5DT01FfS9zem5gLFxuICAgICAgICBjb2xvcjogJyM4ZjVjMTQnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnVGhpcyBwb2xkZXIgaXMgYWxyZWFkeSBhdCBtYXhpbXVtIFR3aW4tUHVtcCBmZXJ0aWxpdHkhJyk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGJ1eVR1bGlwKGlkOiBUdWxpcElkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wZW5kaW5nU3Rvcm0pIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB0dWxpcCA9IHRoaXMudHVsaXBzLmZpbmQoKHQpID0+IHQuaWQgPT09IGlkKTtcbiAgICBpZiAoIXR1bGlwKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMudHJlYXN1cnkgPCB0dWxpcC5wcmljZSkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBOZWVkIFx1MDE5MiR7dHVsaXAucHJpY2V9IHRvIGJ1eSAxICR7dHVsaXAubmFtZX0gYnVsYi5gKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCB0b3RhbENvc3RCZWZvcmUgPSB0dWxpcC5hdmdDb3N0ICogdHVsaXAub3duZWQ7XG4gICAgdGhpcy50cmVhc3VyeSAtPSB0dWxpcC5wcmljZTtcbiAgICB0dWxpcC5vd25lZCArPSAxO1xuICAgIHR1bGlwLmF2Z0Nvc3QgPSBNYXRoLnJvdW5kKCh0b3RhbENvc3RCZWZvcmUgKyB0dWxpcC5wcmljZSkgLyB0dWxpcC5vd25lZCk7XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjb2luJyk7XG4gICAgdGhpcy51bmxvY2tDb25jZXB0KCdmdW5kYW1lbnRhbF92YWx1ZScsIGZhbHNlKTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxsVHVsaXAoaWQ6IFR1bGlwSWQsIHNlbGxBbGwgPSBmYWxzZSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGVuZGluZ1N0b3JtKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgdHVsaXAgPSB0aGlzLnR1bGlwcy5maW5kKCh0KSA9PiB0LmlkID09PSBpZCk7XG4gICAgaWYgKCF0dWxpcCB8fCB0dWxpcC5vd25lZCA8PSAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBxdHkgPSBzZWxsQWxsID8gdHVsaXAub3duZWQgOiAxO1xuICAgIGNvbnN0IHByb2NlZWRzID0gcXR5ICogdHVsaXAucHJpY2U7XG4gICAgY29uc3QgY29zdEJhc2lzID0gcXR5ICogdHVsaXAuYXZnQ29zdDtcbiAgICBjb25zdCBwcm9maXQgPSBwcm9jZWVkcyAtIGNvc3RCYXNpcztcblxuICAgIHRoaXMudHJlYXN1cnkgKz0gcHJvY2VlZHM7XG4gICAgdHVsaXAub3duZWQgLT0gcXR5O1xuICAgIGlmICh0dWxpcC5vd25lZCA9PT0gMCkgdHVsaXAuYXZnQ29zdCA9IDA7XG5cbiAgICB0aGlzLnJlYWxpemVkVHVsaXBQcm9maXQgKz0gcHJvZml0O1xuICAgIGlmICh0aGlzLnJlYWxpemVkVHVsaXBQcm9maXQgPiB0aGlzLnBlYWtUdWxpcFByb2ZpdCkge1xuICAgICAgdGhpcy5wZWFrVHVsaXBQcm9maXQgPSB0aGlzLnJlYWxpemVkVHVsaXBQcm9maXQ7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY29pbicpO1xuICAgIHRoaXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICBgU29sZCAke3F0eX1cdTAwRDcgJHt0dWxpcC5uYW1lfSBmb3IgXHUwMTkyJHtwcm9jZWVkc30gKCR7cHJvZml0ID49IDAgPyAnKycgOiAnJ31cdTAxOTIke3Byb2ZpdH0pLmBcbiAgICApO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VTZWFzb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wZW5kaW5nU3Rvcm0pIHJldHVybjtcblxuICAgIC8vIDEuIENoZWNrIGlmIGFueSBhY3RpdmUgdm95YWdlIGhpdHMgYSBzdG9ybSBiZWZvcmUgcmV0dXJuaW5nXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMuYWN0aXZlVm95YWdlcykge1xuICAgICAgaWYgKCF2LnN0b3JtUmVzb2x2ZWQpIHtcbiAgICAgICAgY29uc3QgZm9yY2VUdXRvcmlhbFN0b3JtID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgJiYgdi5yb3V0ZUlkID09PSAnc3BpY2UnO1xuICAgICAgICBjb25zdCBoaXRzU3Rvcm0gPSBmb3JjZVR1dG9yaWFsU3Rvcm0gfHwgdGhpcy5yYW5kKCkgPCB2LnN0b3JtQ2hhbmNlO1xuICAgICAgICBpZiAoaGl0c1N0b3JtKSB7XG4gICAgICAgICAgdi5pblN0b3JtID0gdHJ1ZTtcbiAgICAgICAgICBjb25zdCBqZXR0aXNvblBheW91dCA9IE1hdGgucm91bmQodi5pbnZlc3RlZCAqICgxICsgKHYuZXhwZWN0ZWRSZXR1cm5NdWx0IC0gMSkgKiAwLjM1KSk7XG4gICAgICAgICAgY29uc3QgYnJhdmVTdWNjZXNzUGF5b3V0ID0gTWF0aC5yb3VuZCh2LmludmVzdGVkICogdi5leHBlY3RlZFJldHVybk11bHQpO1xuICAgICAgICAgIHRoaXMucGVuZGluZ1N0b3JtID0ge1xuICAgICAgICAgICAgdm95YWdlSWQ6IHYuaWQsXG4gICAgICAgICAgICBzaGlwTmFtZTogdi5zaGlwTmFtZSxcbiAgICAgICAgICAgIHJvdXRlTmFtZTogdi5yb3V0ZU5hbWUsXG4gICAgICAgICAgICBpbnZlc3RlZDogdi5pbnZlc3RlZCxcbiAgICAgICAgICAgIHNoYXJlUGN0OiB2LnNoYXJlUGN0LFxuICAgICAgICAgICAgamV0dGlzb25QYXlvdXQsXG4gICAgICAgICAgICBicmF2ZVN1Y2Nlc3NQYXlvdXQsXG4gICAgICAgICAgICBicmF2ZUxvc3NDaGFuY2U6IHYucm91dGVJZCA9PT0gJ3NwaWNlJyA/IDAuNTUgOiB2LnJvdXRlSWQgPT09ICdzaWxrJyA/IDAuNDUgOiAwLjMsXG4gICAgICAgICAgfTtcbiAgICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnc3Rvcm0nKTtcbiAgICAgICAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdi5zdG9ybVJlc29sdmVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBObyBwZW5kaW5nIHN0b3JtcyBcdTIwMTQgcmVzb2x2ZSBzZWFzb24hXG4gICAgdGhpcy5jb21wbGV0ZVNlYXNvbkFkdmFuY2UoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlU3Rvcm0oYWN0aW9uOiAnamV0dGlzb24nIHwgJ2JyYXZlJyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wZW5kaW5nU3Rvcm0pIHJldHVybjtcbiAgICBjb25zdCBkZWNpc2lvbiA9IHRoaXMucGVuZGluZ1N0b3JtO1xuICAgIGNvbnN0IHZveWFnZSA9IHRoaXMuYWN0aXZlVm95YWdlcy5maW5kKCh2KSA9PiB2LmlkID09PSBkZWNpc2lvbi52b3lhZ2VJZCk7XG4gICAgdGhpcy5wZW5kaW5nU3Rvcm0gPSBudWxsO1xuXG4gICAgaWYgKHZveWFnZSkge1xuICAgICAgdm95YWdlLnN0b3JtUmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgdm95YWdlLmluU3Rvcm0gPSBmYWxzZTtcblxuICAgICAgaWYgKGFjdGlvbiA9PT0gJ2pldHRpc29uJykge1xuICAgICAgICB2b3lhZ2UuamV0dGlzb25lZCA9IHRydWU7XG4gICAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgncmlza19tYW5hZ2VtZW50JywgdHJ1ZSk7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NvaW4nKTtcbiAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGAke3ZveWFnZS5zaGlwTmFtZX0gamV0dGlzb25lZCBoZWF2eSBjYXJnbyBhbmQgcm9kZSBvdXQgdGhlIGdhbGUgc2FmZWx5IWApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc2FuayA9IHRoaXMucmFuZCgpIDwgZGVjaXNpb24uYnJhdmVMb3NzQ2hhbmNlO1xuICAgICAgICBpZiAoc2Fuaykge1xuICAgICAgICAgIC8vIEh1bGwgbG9zdCBhdCBzZWFcbiAgICAgICAgICB0aGlzLmFjdGl2ZVZveWFnZXMgPSB0aGlzLmFjdGl2ZVZveWFnZXMuZmlsdGVyKCh2KSA9PiB2LmlkICE9PSB2b3lhZ2UuaWQpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3N0b3JtJyk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdmbG9hdGluZy10ZXh0Jywge1xuICAgICAgICAgICAgYXJlYTogJ2hhcmJvcicsXG4gICAgICAgICAgICB0ZXh0OiBgJHt2b3lhZ2Uuc2hpcE5hbWV9IGxvc3QhYCxcbiAgICAgICAgICAgIGNvbG9yOiAnI2E4MzIzMicsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBEaXNhc3RlciEgJHt2b3lhZ2Uuc2hpcE5hbWV9IHdhcyBsb3N0IGluIHRoZSBnYWxlICgtXHUwMTkyJHt2b3lhZ2UuaW52ZXN0ZWR9KS5gKTtcbiAgICAgICAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ3Jpc2tfbWFuYWdlbWVudCcsIHRydWUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2JlbGwnKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYCR7dm95YWdlLnNoaXBOYW1lfSBicmF2ZWQgdGhlIHN0b3JtIGludGFjdCB3aXRoIGZ1bGwgY2FyZ28hYCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhbm90aGVyIGFjdGl2ZSB2b3lhZ2UgYWxzbyBoaXRzIGEgc3Rvcm07IGlmIG5vdCwgZmluaXNoIHNlYXNvblxuICAgIHRoaXMuYWR2YW5jZVNlYXNvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVNlYXNvbkFkdmFuY2UoKTogdm9pZCB7XG4gICAgLy8gSGFydmVzdCBwb2xkZXJzXG4gICAgY29uc3QgcG9sZGVySW5jb21lID0gdGhpcy5wb2xkZXJzLnJlZHVjZSgoc3VtLCBwKSA9PiBzdW0gKyBwLmluY29tZVBlclNlYXNvbiwgMCk7XG4gICAgaWYgKHBvbGRlckluY29tZSA+IDApIHtcbiAgICAgIHRoaXMudHJlYXN1cnkgKz0gcG9sZGVySW5jb21lO1xuICAgICAgdGhpcy50b3RhbFBvbGRlckVhcm5lZCArPSBwb2xkZXJJbmNvbWU7XG4gICAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nLXRleHQnLCB7XG4gICAgICAgIGFyZWE6ICdwb2xkZXInLFxuICAgICAgICB0ZXh0OiBgK1x1MDE5MiR7cG9sZGVySW5jb21lfSBQb2xkZXJzYCxcbiAgICAgICAgY29sb3I6ICcjMmU2YjNlJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFJlc29sdmUgcmV0dXJuaW5nIHZveWFnZXMgJiBwYXkgZGl2aWRlbmRzXG4gICAgbGV0IGRpdmlkZW5kVG90YWwgPSAwO1xuICAgIGNvbnN0IHN0aWxsQXRTZWE6IEFjdGl2ZVZveWFnZVtdID0gW107XG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMuYWN0aXZlVm95YWdlcykge1xuICAgICAgdi5zZWFzb25zTGVmdCAtPSAxO1xuICAgICAgaWYgKHYuc2Vhc29uc0xlZnQgPD0gMCkge1xuICAgICAgICBjb25zdCBtdWx0ID0gdi5qZXR0aXNvbmVkXG4gICAgICAgICAgPyAxICsgKHYuZXhwZWN0ZWRSZXR1cm5NdWx0IC0gMSkgKiAwLjM1XG4gICAgICAgICAgOiB2LmV4cGVjdGVkUmV0dXJuTXVsdCAqICgwLjk0ICsgdGhpcy5yYW5kKCkgKiAwLjE0KTtcbiAgICAgICAgY29uc3QgcGF5b3V0ID0gTWF0aC5yb3VuZCh2LmludmVzdGVkICogbXVsdCk7XG4gICAgICAgIGRpdmlkZW5kVG90YWwgKz0gcGF5b3V0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3RpbGxBdFNlYS5wdXNoKHYpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmFjdGl2ZVZveWFnZXMgPSBzdGlsbEF0U2VhO1xuXG4gICAgaWYgKGRpdmlkZW5kVG90YWwgPiAwKSB7XG4gICAgICB0aGlzLnRyZWFzdXJ5ICs9IGRpdmlkZW5kVG90YWw7XG4gICAgICB0aGlzLnRvdGFsRGl2aWRlbmRzRWFybmVkICs9IGRpdmlkZW5kVG90YWw7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjb2luJyk7XG4gICAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nLXRleHQnLCB7XG4gICAgICAgIGFyZWE6ICdoYXJib3InLFxuICAgICAgICB0ZXh0OiBgK1x1MDE5MiR7ZGl2aWRlbmRUb3RhbH0gRGl2aWRlbmRzYCxcbiAgICAgICAgY29sb3I6ICcjYjg3NjE0JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdkaXZpZGVuZCcsIGZhbHNlKTtcblxuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSB0dXJuICYgZXJhXG4gICAgdGhpcy50dXJuID0gTWF0aC5taW4odGhpcy50dXJuICsgMSwgRVJBUy5sZW5ndGggLSAxKTtcbiAgICBjb25zdCBlcmEgPSBFUkFTW3RoaXMudHVybl07XG5cbiAgICAvLyBVcGRhdGUgdHVsaXAgbWFya2V0IHByaWNlcyB2cy4gZnVuZGFtZW50YWwgdmFsdWVzXG4gICAgY29uc3QgcHJlQ3Jhc2hWYWx1ZSA9IHRoaXMuZ2V0VHVsaXBQb3J0Zm9saW9WYWx1ZSgpO1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnR1bGlwcykge1xuICAgICAgY29uc3QgdHBsID0gVFVMSVBfVEVNUExBVEVTLmZpbmQoKHgpID0+IHguaWQgPT09IHQuaWQpITtcbiAgICAgIC8vIEZ1bmRhbWVudGFsIHZhbHVlIGdyb3dzIG9ubHkgdmVyeSBzbGlnaHRseSBvdmVyIDM1IHllYXJzXG4gICAgICBjb25zdCBuZXh0RnVuZCA9IE1hdGgucm91bmQodHBsLmZ1bmRhbWVudGFsVmFsdWUgKiAoMSArIHRoaXMudHVybiAqIDAuMDEyKSk7XG4gICAgICB0LmZ1bmRhbWVudGFsVmFsdWUgPSBuZXh0RnVuZDtcblxuICAgICAgbGV0IG11bHQgPSBlcmEudHVsaXBNdWx0aXBsaWVyO1xuICAgICAgaWYgKGVyYS5pc0NyYXNoKSB7XG4gICAgICAgIG11bHQgPSAwLjg1ICsgdGhpcy5yYW5kKCkgKiAwLjE4O1xuICAgICAgfSBlbHNlIGlmIChtdWx0ID4gMS41KSB7XG4gICAgICAgIG11bHQgPSAxICsgKG11bHQgLSAxKSAqIHRwbC52b2xhdGlsaXR5ICogKDAuOTUgKyB0aGlzLnJhbmQoKSAqIDAuMTIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbXVsdCA9IG11bHQgKiAoMC45NiArIHRoaXMucmFuZCgpICogMC4wOCk7XG4gICAgICB9XG4gICAgICB0LnByaWNlID0gTWF0aC5tYXgoMTIsIE1hdGgucm91bmQobmV4dEZ1bmQgKiBtdWx0KSk7XG4gICAgICB0LnByaWNlSGlzdG9yeS5wdXNoKHQucHJpY2UpO1xuICAgICAgdC5mdW5kYW1lbnRhbEhpc3RvcnkucHVzaChuZXh0RnVuZCk7XG4gICAgfVxuXG4gICAgaWYgKGVyYS5pc0NyYXNoKSB7XG4gICAgICB0aGlzLmJ1YmJsZVBvcHBlZCA9IHRydWU7XG4gICAgICBjb25zdCBwb3N0Q3Jhc2hWYWx1ZSA9IHRoaXMuZ2V0VHVsaXBQb3J0Zm9saW9WYWx1ZSgpO1xuICAgICAgdGhpcy5jcmFzaExvc3MgPSBNYXRoLm1heCgwLCBwcmVDcmFzaFZhbHVlIC0gcG9zdENyYXNoVmFsdWUpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYnViYmxlX3BvcCcpO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdzcGVjdWxhdGl2ZV9idWJibGUnLCB0cnVlKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZ2V0QnViYmxlUmF0aW8oKSA+PSAyLjYgJiYgIXRoaXMuc2hvd25Qb3B1cHMuaGFzKCdzcGVjdWxhdGl2ZV9idWJibGUnKSkge1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdzcGVjdWxhdGl2ZV9idWJibGUnLCB0cnVlKTtcbiAgICB9XG5cbiAgICAvLyBSZWZyZXNoIHZveWFnZSBvZmZlcnMgZm9yIHRoZSBuZXcgc2Vhc29uXG4gICAgdGhpcy5nZW5lcmF0ZVZveWFnZU9mZmVycygpO1xuXG4gICAgY29uc3QgcGFydHM6IHN0cmluZ1tdID0gW2Ake2VyYS5zZWFzb259ICR7ZXJhLnllYXJ9OiAke2VyYS5oZWFkbGluZX0uYF07XG4gICAgaWYgKHBvbGRlckluY29tZSA+IDApIHBhcnRzLnB1c2goYFBvbGRlcnMgK1x1MDE5MiR7cG9sZGVySW5jb21lfWApO1xuICAgIGlmIChkaXZpZGVuZFRvdGFsID4gMCkgcGFydHMucHVzaChgRGl2aWRlbmRzICtcdTAxOTIke2RpdmlkZW5kVG90YWx9YCk7XG4gICAgdGhpcy5sYXN0U2Vhc29uTWVzc2FnZSA9IHBhcnRzLmpvaW4oJyBcdTIwMjIgJyk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHRoaXMubGFzdFNlYXNvbk1lc3NhZ2UpO1xuXG4gICAgaWYgKGVyYS5pc0ZpbmFsKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdmYW5mYXJlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwcml2YXRlIHVubG9ja0NvbmNlcHQoaWQ6IHN0cmluZywgc2hvd1BvcHVwOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSB0aGlzLmNvbmNlcHRzLmZpbmQoKGMpID0+IGMuaWQgPT09IGlkKTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgZW50cnkudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmIChzaG93UG9wdXAgJiYgIXRoaXMuc2hvd25Qb3B1cHMuaGFzKGlkKSkge1xuICAgICAgdGhpcy5zaG93blBvcHVwcy5hZGQoaWQpO1xuICAgICAgdGhpcy5lbWl0KCdjb25jZXB0LXBvcHVwJywgZW50cnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0VHVsaXBQb3J0Zm9saW9WYWx1ZSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnR1bGlwcy5yZWR1Y2UoKHN1bSwgdCkgPT4gc3VtICsgdC5vd25lZCAqIHQucHJpY2UsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQb2xkZXJBc3NldFZhbHVlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMucG9sZGVycy5yZWR1Y2UoKHN1bSwgcCkgPT4ge1xuICAgICAgaWYgKHAubGV2ZWwgPT09IDEpIHJldHVybiBzdW0gKyBQT0xERVJfQlVJTERfQ09TVDtcbiAgICAgIGlmIChwLmxldmVsID09PSAyKSByZXR1cm4gc3VtICsgUE9MREVSX0JVSUxEX0NPU1QgKyBQT0xERVJfVVBHUkFERV9DT1NUO1xuICAgICAgcmV0dXJuIHN1bTtcbiAgICB9LCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWN0aXZlU2hpcFZhbHVlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuYWN0aXZlVm95YWdlcy5yZWR1Y2UoKHN1bSwgdikgPT4gc3VtICsgdi5pbnZlc3RlZCwgMCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QnViYmxlUmF0aW8oKTogbnVtYmVyIHtcbiAgICBjb25zdCBhdmdSYXRpbyA9XG4gICAgICB0aGlzLnR1bGlwcy5yZWR1Y2UoKHN1bSwgdCkgPT4gc3VtICsgdC5wcmljZSAvIE1hdGgubWF4KDEsIHQuZnVuZGFtZW50YWxWYWx1ZSksIDApIC9cbiAgICAgIHRoaXMudHVsaXBzLmxlbmd0aDtcbiAgICByZXR1cm4gTWF0aC5yb3VuZChhdmdSYXRpbyAqIDEwKSAvIDEwO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlRGl2ZXJzaWZpY2F0aW9uKCk6IHsgc2NvcmU6IG51bWJlcjsgbGFiZWw6ICdDb25jZW50cmF0ZWQnIHwgJ0JhbGFuY2VkJyB8ICdEaXZlcnNpZmllZCcgfSB7XG4gICAgY29uc3QgcG9sZGVyVmFsID0gdGhpcy5nZXRQb2xkZXJBc3NldFZhbHVlKCk7XG4gICAgY29uc3Qgc2hpcFZhbCA9IHRoaXMuZ2V0QWN0aXZlU2hpcFZhbHVlKCk7XG4gICAgY29uc3QgdHVsaXBWYWwgPSB0aGlzLmdldFR1bGlwUG9ydGZvbGlvVmFsdWUoKTtcbiAgICBjb25zdCB0b3RhbCA9IE1hdGgubWF4KDEsIHRoaXMudHJlYXN1cnkgKyBwb2xkZXJWYWwgKyBzaGlwVmFsICsgdHVsaXBWYWwpO1xuXG4gICAgY29uc3QgZHJhaW5lZENvdW50ID0gdGhpcy5wb2xkZXJzLmZpbHRlcigocCkgPT4gcC5sZXZlbCA+IDApLmxlbmd0aDtcbiAgICBjb25zdCB0dWxpcFNoYXJlID0gdHVsaXBWYWwgLyB0b3RhbDtcbiAgICBjb25zdCBwb2xkZXJTaGFyZSA9IHBvbGRlclZhbCAvIHRvdGFsO1xuXG4gICAgbGV0IHNjb3JlID0gNDU7XG4gICAgc2NvcmUgKz0gTWF0aC5taW4oMjUsIGRyYWluZWRDb3VudCAqIDcpO1xuICAgIHNjb3JlICs9IE1hdGgubWluKDIwLCB0aGlzLmFjdGl2ZVZveWFnZXMubGVuZ3RoICogMTApO1xuICAgIGlmIChwb2xkZXJTaGFyZSA+PSAwLjIgJiYgcG9sZGVyU2hhcmUgPD0gMC42NSkgc2NvcmUgKz0gMTA7XG4gICAgaWYgKHR1bGlwU2hhcmUgPiAwLjQ1ICYmIHRoaXMuZ2V0QnViYmxlUmF0aW8oKSA+IDIuMikgc2NvcmUgLT0gMzU7IC8vIEhpZ2ggYnViYmxlIGV4cG9zdXJlIHBlbmFsdHlcbiAgICBzY29yZSA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc2NvcmUpKSk7XG5cbiAgICBjb25zdCBsYWJlbCA9XG4gICAgICBzY29yZSA+PSA3MiA/ICdEaXZlcnNpZmllZCcgOiBzY29yZSA+PSA0NSA/ICdCYWxhbmNlZCcgOiAnQ29uY2VudHJhdGVkJztcbiAgICByZXR1cm4geyBzY29yZSwgbGFiZWwgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIGNvbnN0IGVyYSA9IEVSQVNbdGhpcy50dXJuXTtcbiAgICBjb25zdCBwb2xkZXJWYWwgPSB0aGlzLmdldFBvbGRlckFzc2V0VmFsdWUoKTtcbiAgICBjb25zdCBzaGlwVmFsID0gdGhpcy5nZXRBY3RpdmVTaGlwVmFsdWUoKTtcbiAgICBjb25zdCB0dWxpcFZhbCA9IHRoaXMuZ2V0VHVsaXBQb3J0Zm9saW9WYWx1ZSgpO1xuICAgIGNvbnN0IG5ldFdvcnRoID0gTWF0aC5yb3VuZCh0aGlzLnRyZWFzdXJ5ICsgcG9sZGVyVmFsICsgc2hpcFZhbCArIHR1bGlwVmFsKTtcbiAgICBjb25zdCBwb2xkZXJBY3JlcyA9IHRoaXMucG9sZGVycy5yZWR1Y2UoKHN1bSwgcCkgPT4gc3VtICsgcC5hY3JlcywgMCk7XG4gICAgY29uc3QgcG9sZGVySW5jb21lID0gdGhpcy5wb2xkZXJzLnJlZHVjZSgoc3VtLCBwKSA9PiBzdW0gKyBwLmluY29tZVBlclNlYXNvbiwgMCk7XG4gICAgY29uc3QgZGl2ID0gdGhpcy5jb21wdXRlRGl2ZXJzaWZpY2F0aW9uKCk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHR1cm46IHRoaXMudHVybixcbiAgICAgIHllYXI6IGVyYS55ZWFyLFxuICAgICAgc2Vhc29uOiBlcmEuc2Vhc29uLFxuICAgICAgaGVhZGxpbmU6IGVyYS5oZWFkbGluZSxcbiAgICAgIHRyZWFzdXJ5OiBNYXRoLnJvdW5kKHRoaXMudHJlYXN1cnkpLFxuICAgICAgbmV0V29ydGgsXG4gICAgICBzY29yZTogbmV0V29ydGgsXG4gICAgICBwb2xkZXJBY3JlcyxcbiAgICAgIHBvbGRlckluY29tZSxcbiAgICAgIGRpdmVyc2lmaWNhdGlvblNjb3JlOiBkaXYuc2NvcmUsXG4gICAgICByaXNrTGFiZWw6IGRpdi5sYWJlbCxcbiAgICAgIGFjdGl2ZVRhYjogdGhpcy5hY3RpdmVUYWIsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgcG9sZGVyczogdGhpcy5wb2xkZXJzLm1hcCgocCkgPT4gKHsgLi4ucCB9KSksXG4gICAgICB2b3lhZ2VPZmZlcnM6IHRoaXMudm95YWdlT2ZmZXJzLm1hcCgobykgPT4gKHsgLi4ubyB9KSksXG4gICAgICBhY3RpdmVWb3lhZ2VzOiB0aGlzLmFjdGl2ZVZveWFnZXMubWFwKCh2KSA9PiAoeyAuLi52IH0pKSxcbiAgICAgIHBlbmRpbmdTdG9ybTogdGhpcy5wZW5kaW5nU3Rvcm0gPyB7IC4uLnRoaXMucGVuZGluZ1N0b3JtIH0gOiBudWxsLFxuICAgICAgdHVsaXBzOiB0aGlzLnR1bGlwcy5tYXAoKHQpID0+ICh7XG4gICAgICAgIC4uLnQsXG4gICAgICAgIHByaWNlSGlzdG9yeTogWy4uLnQucHJpY2VIaXN0b3J5XSxcbiAgICAgICAgZnVuZGFtZW50YWxIaXN0b3J5OiBbLi4udC5mdW5kYW1lbnRhbEhpc3RvcnldLFxuICAgICAgfSkpLFxuICAgICAgYnViYmxlUmF0aW86IHRoaXMuZ2V0QnViYmxlUmF0aW8oKSxcbiAgICAgIGJ1YmJsZVBvcHBlZDogdGhpcy5idWJibGVQb3BwZWQsXG4gICAgICBwZWFrVHVsaXBQcm9maXQ6IE1hdGgucm91bmQodGhpcy5wZWFrVHVsaXBQcm9maXQpLFxuICAgICAgY3Jhc2hMb3NzOiBNYXRoLnJvdW5kKHRoaXMuY3Jhc2hMb3NzKSxcbiAgICAgIHRvdGFsRGl2aWRlbmRzRWFybmVkOiBNYXRoLnJvdW5kKHRoaXMudG90YWxEaXZpZGVuZHNFYXJuZWQpLFxuICAgICAgdG90YWxQb2xkZXJFYXJuZWQ6IE1hdGgucm91bmQodGhpcy50b3RhbFBvbGRlckVhcm5lZCksXG4gICAgICBjb25jZXB0czogdGhpcy5jb25jZXB0cy5tYXAoKGMpID0+ICh7IC4uLmMgfSkpLFxuICAgICAgbGFzdFNlYXNvbk1lc3NhZ2U6IHRoaXMubGFzdFNlYXNvbk1lc3NhZ2UsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdENoYW5nZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9kYXRhL2dhbWVEYXRhJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBNYXJrZXRTaW11bGF0aW9uIH0gZnJvbSAnLi4vc3lzdGVtcy9zaW11bGF0aW9uJztcbmltcG9ydCB7IENvbmNlcHRFbnRyeSwgRGFzaGJvYXJkVGFiLCBHYW1lU25hcHNob3QsIFR1bGlwSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBEYXNoYm9hcmRVSSB7XG4gIHByaXZhdGUgc2ltOiBNYXJrZXRTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb1N5c3RlbTtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVDb25jZXB0UG9wdXA6IENvbmNlcHRFbnRyeSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGVyYVN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VyYS1zdWJ0aXRsZScpITtcbiAgcHJpdmF0ZSBzdGF0VHJlYXN1cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC10cmVhc3VyeScpITtcbiAgcHJpdmF0ZSBzdGF0TmV0d29ydGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1uZXR3b3J0aCcpITtcbiAgcHJpdmF0ZSBzdGF0UG9sZGVycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXBvbGRlcnMnKSE7XG4gIHByaXZhdGUgc3RhdFJpc2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1yaXNrJykhO1xuICBwcml2YXRlIGJ0bkFkdmFuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFkdmFuY2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdHVsaXBBbGVydERvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dWxpcC1hbGVydC1kb3QnKSE7XG5cbiAgcHJpdmF0ZSBwYW5lbEV4Y2hhbmdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLWV4Y2hhbmdlJykhO1xuICBwcml2YXRlIHBhbmVsVHVsaXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLXR1bGlwcycpITtcbiAgcHJpdmF0ZSBwYW5lbENvbmNlcHRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLWNvbmNlcHRzJykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWRvY2snKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtc3RlcC1iYWRnZScpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXRpdGxlJykhO1xuICBwcml2YXRlIHR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXh0JykhO1xuICBwcml2YXRlIHR1dG9yaWFsSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1hY3Rpb24taGludCcpITtcbiAgcHJpdmF0ZSBidG5Ta2lwVHV0b3JpYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdHV0b3JpYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHNlYXNvblRvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlYXNvbi10b2FzdCcpITtcbiAgcHJpdmF0ZSBtb2RhbEJhY2tkcm9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhY2tkcm9wJykhO1xuICBwcml2YXRlIG1vZGFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jYXJkJykhO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihzaW06IE1hcmtldFNpbXVsYXRpb24sIGF1ZGlvOiBBdWRpb1N5c3RlbSkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIHRoaXMuYmluZFN0YXRpY0V2ZW50cygpO1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZS1jaGFuZ2VkJywgKHNuYXApID0+IHRoaXMucmVuZGVyKHNuYXApKTtcbiAgICB0aGlzLnNpbS5vbigndG9hc3QnLCAobXNnKSA9PiB0aGlzLnNob3dUb2FzdChtc2cpKTtcbiAgICB0aGlzLnNpbS5vbignY29uY2VwdC1wb3B1cCcsIChjb25jZXB0KSA9PiB7XG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHRQb3B1cCA9IGNvbmNlcHQ7XG4gICAgICB0aGlzLnJlbmRlcih0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbignc2Z4JywgKG5hbWUpID0+IHRoaXMuYXVkaW8ucGxheVNmeChuYW1lKSk7XG4gIH1cblxuICBwdWJsaWMgbWFya1NjZW5lUmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnQmVnaW4gVHJhZGluZyBcdTI2OTMnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQWR2YW5jZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLmFkdmFuY2VTZWFzb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNraXBUdXRvcmlhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5kYXNoLXRhYicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IHRhYiA9IGJ0bi5kYXRhc2V0LnRhYiBhcyBEYXNoYm9hcmRUYWI7XG4gICAgICAgIGlmICh0YWIpIHRoaXMuc2ltLnNldFRhYih0YWIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBFdmVudCBkZWxlZ2F0aW9uIGZvciBFeGNoYW5nZSBzaGFyZXNcbiAgICB0aGlzLnBhbmVsRXhjaGFuZ2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbG9zZXN0PEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtYnV5LXNoYXJlXScpO1xuICAgICAgaWYgKCFidG4pIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG9mZmVySWQgPSBidG4uZGF0YXNldC5vZmZlcklkITtcbiAgICAgIGNvbnN0IHBjdCA9IE51bWJlcihidG4uZGF0YXNldC5idXlTaGFyZSk7XG4gICAgICB0aGlzLnNpbS5idXlTaGFyZShvZmZlcklkLCBwY3QpO1xuICAgIH0pO1xuXG4gICAgLy8gRXZlbnQgZGVsZWdhdGlvbiBmb3IgVHVsaXAgbWFya2V0XG4gICAgdGhpcy5wYW5lbFR1bGlwcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBjb25zdCBidG4gPSAoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpLmNsb3Nlc3Q8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS10dWxpcC1hY3Rpb25dJyk7XG4gICAgICBpZiAoIWJ0bikgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC50dWxpcElkIGFzIFR1bGlwSWQ7XG4gICAgICBjb25zdCBhY3Rpb24gPSBidG4uZGF0YXNldC50dWxpcEFjdGlvbjtcbiAgICAgIGlmIChhY3Rpb24gPT09ICdidXknKSB0aGlzLnNpbS5idXlUdWxpcChpZCk7XG4gICAgICBlbHNlIGlmIChhY3Rpb24gPT09ICdzZWxsMScpIHRoaXMuc2ltLnNlbGxUdWxpcChpZCwgZmFsc2UpO1xuICAgICAgZWxzZSBpZiAoYWN0aW9uID09PSAnc2VsbGFsbCcpIHRoaXMuc2ltLnNlbGxUdWxpcChpZCwgdHJ1ZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2Vhc29uVG9hc3QudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy5zZWFzb25Ub2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5zZWFzb25Ub2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCA0MjAwKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gMS4gVGl0bGUgc2NyZWVuIHZpc2liaWxpdHlcbiAgICBjb25zdCB0aXRsZVZpc2libGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBtb2RhbFZpc2libGUgPVxuICAgICAgc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicgfHxcbiAgICAgIHNuYXAucGVuZGluZ1N0b3JtICE9PSBudWxsIHx8XG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHRQb3B1cCAhPT0gbnVsbDtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdGl0bGVWaXNpYmxlKTtcbiAgICBkb2N1bWVudFxuICAgICAgLmdldEVsZW1lbnRCeUlkKCdnYW1lLXJvb3QnKVxuICAgICAgPy5jbGFzc0xpc3QudG9nZ2xlKCdvdmVybGF5LWFjdGl2ZScsIHRpdGxlVmlzaWJsZSB8fCBtb2RhbFZpc2libGUpO1xuXG4gICAgLy8gMi4gVG9wIExlZGdlciBCYXJcbiAgICB0aGlzLmVyYVN1YnRpdGxlLnRleHRDb250ZW50ID0gYCR7c25hcC5zZWFzb259ICR7c25hcC55ZWFyfSBcdTIwMjIgJHtzbmFwLmhlYWRsaW5lfWA7XG4gICAgdGhpcy5zdGF0VHJlYXN1cnkudGV4dENvbnRlbnQgPSBgXHUwMTkyICR7c25hcC50cmVhc3VyeS50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgdGhpcy5zdGF0TmV0d29ydGgudGV4dENvbnRlbnQgPSBgXHUwMTkyICR7c25hcC5uZXRXb3J0aC50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgdGhpcy5zdGF0UG9sZGVycy50ZXh0Q29udGVudCA9IGAke3NuYXAucG9sZGVyQWNyZXN9IGFjICgrXHUwMTkyJHtzbmFwLnBvbGRlckluY29tZX0pYDtcblxuICAgIHRoaXMuc3RhdFJpc2sudGV4dENvbnRlbnQgPSBzbmFwLnJpc2tMYWJlbDtcbiAgICB0aGlzLnN0YXRSaXNrLmNsYXNzTmFtZSA9XG4gICAgICAnc3RhdC12YWx1ZSAnICtcbiAgICAgIChzbmFwLnJpc2tMYWJlbCA9PT0gJ0RpdmVyc2lmaWVkJ1xuICAgICAgICA/ICdiYWRnZS1kaXZlcnNpZmllZCdcbiAgICAgICAgOiBzbmFwLnJpc2tMYWJlbCA9PT0gJ0JhbGFuY2VkJ1xuICAgICAgICAgID8gJ2JhZGdlLWJhbGFuY2VkJ1xuICAgICAgICAgIDogJ2JhZGdlLWNvbmNlbnRyYXRlZCcpO1xuXG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIHRoaXMuYnRuQWR2YW5jZS5kaXNhYmxlZCA9IHNuYXAuc2NyZWVuICE9PSAncGxheWluZycgfHwgc25hcC5wZW5kaW5nU3Rvcm0gIT09IG51bGw7XG5cbiAgICAvLyBQdWxzZSBOZXh0IFNlYXNvbiB3aGVuIHBsYXllciBoYXMgYm91Z2h0IGEgc2hhcmUgZHVyaW5nIHR1dG9yaWFsIHN0ZXAgMVxuICAgIGNvbnN0IHNob3VsZFB1bHNlTmV4dCA9XG4gICAgICBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICBzbmFwLnR1dG9yaWFsU3RlcCA9PT0gMSAmJlxuICAgICAgc25hcC5hY3RpdmVWb3lhZ2VzLmxlbmd0aCA+IDA7XG4gICAgdGhpcy5idG5BZHZhbmNlLmNsYXNzTGlzdC50b2dnbGUoJ3B1bHNlLXJlYWR5Jywgc2hvdWxkUHVsc2VOZXh0KTtcblxuICAgIC8vIFR1bGlwIGFsZXJ0IGJhZGdlIGR1cmluZyBtYW5pYSBvciB0dXRvcmlhbCBzdGVwIDRcbiAgICBjb25zdCB0dWxpcEFsZXJ0ID0gc25hcC5idWJibGVSYXRpbyA+PSAyLjIgfHwgc25hcC50dXRvcmlhbFN0ZXAgPT09IDQ7XG4gICAgdGhpcy50dWxpcEFsZXJ0RG90LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0dWxpcEFsZXJ0KTtcblxuICAgIC8vIDMuIFRhYnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmRhc2gtdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9IGJ0bi5kYXRhc2V0LnRhYiA9PT0gc25hcC5hY3RpdmVUYWI7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaXNBY3RpdmUpO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1zZWxlY3RlZCcsIFN0cmluZyhpc0FjdGl2ZSkpO1xuICAgIH0pO1xuICAgIHRoaXMucGFuZWxFeGNoYW5nZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLmFjdGl2ZVRhYiA9PT0gJ2V4Y2hhbmdlJyk7XG4gICAgdGhpcy5wYW5lbFR1bGlwcy5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLmFjdGl2ZVRhYiA9PT0gJ3R1bGlwcycpO1xuICAgIHRoaXMucGFuZWxDb25jZXB0cy5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLmFjdGl2ZVRhYiA9PT0gJ2NvbmNlcHRzJyk7XG5cbiAgICB0aGlzLnJlbmRlckV4Y2hhbmdlVGFiKHNuYXApO1xuICAgIHRoaXMucmVuZGVyVHVsaXBzVGFiKHNuYXApO1xuICAgIHRoaXMucmVuZGVyQ29uY2VwdHNUYWIoc25hcCk7XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbERvY2soc25hcCk7XG4gICAgdGhpcy5yZW5kZXJNb2RhbHMoc25hcCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckV4Y2hhbmdlVGFiKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IG9mZmVyc0h0bWwgPSBzbmFwLnZveWFnZU9mZmVyc1xuICAgICAgLm1hcCgobykgPT4ge1xuICAgICAgICBjb25zdCByZW1haW5pbmcgPSAxMDAgLSBvLnB1cmNoYXNlZFBjdDtcbiAgICAgICAgY29uc3Qgcmlza0NscyA9XG4gICAgICAgICAgby5yaXNrTGFiZWwgPT09ICdMb3cnXG4gICAgICAgICAgICA/ICdyaXNrLWxvdydcbiAgICAgICAgICAgIDogby5yaXNrTGFiZWwgPT09ICdNZWRpdW0nXG4gICAgICAgICAgICAgID8gJ3Jpc2stbWVkJ1xuICAgICAgICAgICAgICA6ICdyaXNrLWhpZ2gnO1xuICAgICAgICBjb25zdCBoaWdobGlnaHQgPSBzbmFwLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiBvLnJvdXRlSWQgPT09ICdzcGljZScgPyAnaGlnaGxpZ2h0LWNhcmQnIDogJyc7XG4gICAgICAgIGNvbnN0IHNoYXJlQnV0dG9ucyA9IFsyNSwgNTAsIDEwMF1cbiAgICAgICAgICAubWFwKChwY3QpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGNvc3QgPSBNYXRoLnJvdW5kKChvLnRvdGFsQ29zdCAqIHBjdCkgLyAxMDApO1xuICAgICAgICAgICAgY29uc3QgZGlzYWJsZWQgPSBwY3QgPiByZW1haW5pbmcgfHwgc25hcC50cmVhc3VyeSA8IGNvc3QgfHwgc25hcC5wZW5kaW5nU3Rvcm0gIT09IG51bGw7XG4gICAgICAgICAgICByZXR1cm4gYDxidXR0b24gY2xhc3M9XCJzaGFyZS1idG5cIiBkYXRhLW9mZmVyLWlkPVwiJHtvLmlkfVwiIGRhdGEtYnV5LXNoYXJlPVwiJHtwY3R9XCIgJHtcbiAgICAgICAgICAgICAgZGlzYWJsZWQgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICAgIH0+JHtwY3R9JSAoXHUwMTkyJHtjb3N0fSk8L2J1dHRvbj5gO1xuICAgICAgICAgIH0pXG4gICAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1jYXJkICR7aGlnaGxpZ2h0fVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtdG9wXCI+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtdGl0bGVcIj4ke28uc2hpcE5hbWV9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtc3ViXCI+JHtvLnJvdXRlTmFtZX08L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicmlzay10YWcgJHtyaXNrQ2xzfVwiPiR7by5yaXNrTGFiZWx9IFJpc2s8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLW1ldHJpY3NcIj5cbiAgICAgICAgICAgICAgPHNwYW4+VGFyZ2V0IFJldHVybjogPHN0cm9uZz4rJHtNYXRoLnJvdW5kKChvLmV4cGVjdGVkUmV0dXJuTXVsdCAtIDEpICogMTAwKX0lPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgICAgICA8c3Bhbj5TdG9ybSBDaGFuY2U6IDxzdHJvbmc+JHtNYXRoLnJvdW5kKG8uc3Rvcm1DaGFuY2UgKiAxMDApfSU8L3N0cm9uZz48L3NwYW4+XG4gICAgICAgICAgICAgICR7by5wdXJjaGFzZWRQY3QgPiAwID8gYDxzcGFuPk93bmVkOiA8c3Ryb25nPiR7by5wdXJjaGFzZWRQY3R9JTwvc3Ryb25nPjwvc3Bhbj5gIDogJyd9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaGFyZS1yb3dcIj4ke3NoYXJlQnV0dG9uc308L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBhY3RpdmVIdG1sID1cbiAgICAgIHNuYXAuYWN0aXZlVm95YWdlcy5sZW5ndGggPT09IDBcbiAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNhcmQtc3ViXCI+Tm8gc2hpcHMgY3VycmVudGx5IGF0IHNlYS4gQnV5IGZyYWN0aW9uYWwgc2hhcmVzIGFib3ZlIHRvIGxhdW5jaCB2b3lhZ2VzITwvZGl2PmBcbiAgICAgICAgOiBzbmFwLmFjdGl2ZVZveWFnZXNcbiAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICh2KSA9PiBgXG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhY3RpdmUtdm95YWdlLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgICA8c3Ryb25nPiR7di5zaGlwTmFtZX08L3N0cm9uZz4gKCR7di5zaGFyZVBjdH0lIHNoYXJlKVxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtc3ViXCI+JHt2LnJvdXRlTmFtZX0gXHUyMDIyIEludmVzdGVkIFx1MDE5MiR7di5pbnZlc3RlZH08L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInJpc2stdGFnICR7di5pblN0b3JtID8gJ3Jpc2staGlnaCcgOiAncmlzay1sb3cnfVwiPlxuICAgICAgICAgICAgICAgICAgJHt2LmluU3Rvcm0gPyAnXHUyNkExIEluIFN0b3JtIScgOiAnQXQgU2VhJ31cbiAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgYFxuICAgICAgICAgICAgKVxuICAgICAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5wYW5lbEV4Y2hhbmdlLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzZWN0aW9uLWhlYWRpbmdcIj5cbiAgICAgICAgPHNwYW4+Sm9pbnQtU3RvY2sgVm95YWdlcyAoJHtzbmFwLnllYXJ9KTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjYXJkLXN1YlwiPlBvb2wgcmlzayB3aXRoIGZyYWN0aW9uczwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgJHtvZmZlcnNIdG1sfVxuICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24taGVhZGluZ1wiPlxuICAgICAgICA8c3Bhbj5BY3RpdmUgRmxlZXQgYXQgU2VhICgke3NuYXAuYWN0aXZlVm95YWdlcy5sZW5ndGh9KTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgJHthY3RpdmVIdG1sfVxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1bGlwc1RhYihzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCByYXRpbyA9IHNuYXAuYnViYmxlUmF0aW87XG4gICAgY29uc3QgYmFubmVyQ2xzID1cbiAgICAgIHNuYXAuYnViYmxlUG9wcGVkXG4gICAgICAgID8gJ2J1YmJsZS1jYWxtJ1xuICAgICAgICA6IHJhdGlvID49IDIuOFxuICAgICAgICAgID8gJ2J1YmJsZS1tYW5pYSdcbiAgICAgICAgICA6IHJhdGlvID49IDEuNlxuICAgICAgICAgICAgPyAnYnViYmxlLWhlYXRlZCdcbiAgICAgICAgICAgIDogJ2J1YmJsZS1jYWxtJztcbiAgICBjb25zdCBiYW5uZXJUZXh0ID0gc25hcC5idWJibGVQb3BwZWRcbiAgICAgID8gJ1x1RDgzRFx1RENDOSBQb3N0LUNyYXNoIDE2Mzc6IFByaWNlcyByZXR1cm5lZCB0byBGdW5kYW1lbnRhbCBWYWx1ZS4nXG4gICAgICA6IHJhdGlvID49IDIuOFxuICAgICAgICA/IGBcdUQ4M0RcdURFQTggVFVMSVAgTUFOSUEhIE1hcmtldCBpcyAke3JhdGlvLnRvRml4ZWQoMSl9XHUwMEQ3IEZ1bmRhbWVudGFsIFZhbHVlIFx1MjAxNCBTZWxsIGJlZm9yZSBpdCBwb3BzIWBcbiAgICAgICAgOiByYXRpbyA+PSAxLjZcbiAgICAgICAgICA/IGBcdTI2QTBcdUZFMEYgU3BlY3VsYXRpb24gUmlzaW5nOiBNYXJrZXQgaXMgJHtyYXRpby50b0ZpeGVkKDEpfVx1MDBENyBGdW5kYW1lbnRhbCBWYWx1ZS5gXG4gICAgICAgICAgOiBgXHUyNzA1IEZhaXIgUHJpY2luZzogTWFya2V0IGlzICR7cmF0aW8udG9GaXhlZCgxKX1cdTAwRDcgRnVuZGFtZW50YWwgVmFsdWUuYDtcblxuICAgIC8vIEJ1aWxkIFNWRyBjaGFydCBmb3IgZmxhZ3NoaXAgU2VtcGVyIEF1Z3VzdHVzIChNYXJrZXQgUHJpY2UgdnMgRnVuZGFtZW50YWwgVmFsdWUpXG4gICAgY29uc3QgZmxhZ3NoaXAgPSBzbmFwLnR1bGlwc1swXTtcbiAgICBjb25zdCBzdmdDaGFydCA9IHRoaXMuYnVpbGRUdWxpcENoYXJ0U3ZnKGZsYWdzaGlwLnByaWNlSGlzdG9yeSwgZmxhZ3NoaXAuZnVuZGFtZW50YWxIaXN0b3J5KTtcblxuICAgIGNvbnN0IGNhcmRzSHRtbCA9IHNuYXAudHVsaXBzXG4gICAgICAubWFwKCh0KSA9PiB7XG4gICAgICAgIGNvbnN0IG11bHRpcGxlID0gKHQucHJpY2UgLyBNYXRoLm1heCgxLCB0LmZ1bmRhbWVudGFsVmFsdWUpKS50b0ZpeGVkKDEpO1xuICAgICAgICBjb25zdCBjYW5CdXkgPSBzbmFwLnRyZWFzdXJ5ID49IHQucHJpY2UgJiYgc25hcC5wZW5kaW5nU3Rvcm0gPT09IG51bGw7XG4gICAgICAgIGNvbnN0IGNhblNlbGwgPSB0Lm93bmVkID4gMCAmJiBzbmFwLnBlbmRpbmdTdG9ybSA9PT0gbnVsbDtcbiAgICAgICAgY29uc3QgcG5sID0gdC5vd25lZCA+IDAgPyAodC5wcmljZSAtIHQuYXZnQ29zdCkgKiB0Lm93bmVkIDogMDtcblxuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtdG9wXCI+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtdGl0bGVcIj4ke3QubmFtZX08L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1zdWJcIj4ke3Quc3VidGl0bGV9PC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInJpc2stdGFnICR7TnVtYmVyKG11bHRpcGxlKSA+PSAyLjUgPyAncmlzay1oaWdoJyA6IE51bWJlcihtdWx0aXBsZSkgPj0gMS41ID8gJ3Jpc2stbWVkJyA6ICdyaXNrLWxvdyd9XCI+XG4gICAgICAgICAgICAgICAgJHttdWx0aXBsZX1cdTAwRDcgVmFsdWVcbiAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1tZXRyaWNzXCI+XG4gICAgICAgICAgICAgIDxzcGFuPk1hcmtldDogPHN0cm9uZyBjbGFzcz1cIm1vbm9cIj5cdTAxOTIke3QucHJpY2V9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgICAgICA8c3Bhbj5GdW5kYW1lbnRhbDogPHN0cm9uZyBjbGFzcz1cIm1vbm9cIj5cdTAxOTIke3QuZnVuZGFtZW50YWxWYWx1ZX08L3N0cm9uZz48L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuPk93bmVkOiA8c3Ryb25nIGNsYXNzPVwibW9ub1wiPiR7dC5vd25lZH08L3N0cm9uZz4ke1xuICAgICAgICAgICAgICAgIHQub3duZWQgPiAwID8gYCAoJHtwbmwgPj0gMCA/ICcrJyA6ICcnfVx1MDE5MiR7cG5sfSlgIDogJydcbiAgICAgICAgICAgICAgfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInR1bGlwLWFjdGlvbnNcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBkYXRhLXR1bGlwLWlkPVwiJHt0LmlkfVwiIGRhdGEtdHVsaXAtYWN0aW9uPVwiYnV5XCIgJHtcbiAgICAgICAgICAgICAgICBjYW5CdXkgPyAnJyA6ICdkaXNhYmxlZCdcbiAgICAgICAgICAgICAgfT5CdXkgMSAoXHUwMTkyJHt0LnByaWNlfSk8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1vdXRsaW5lXCIgZGF0YS10dWxpcC1pZD1cIiR7dC5pZH1cIiBkYXRhLXR1bGlwLWFjdGlvbj1cInNlbGwxXCIgJHtcbiAgICAgICAgICAgICAgICBjYW5TZWxsID8gJycgOiAnZGlzYWJsZWQnXG4gICAgICAgICAgICAgIH0+U2VsbCAxPC9idXR0b24+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tZGFuZ2VyXCIgZGF0YS10dWxpcC1pZD1cIiR7dC5pZH1cIiBkYXRhLXR1bGlwLWFjdGlvbj1cInNlbGxhbGxcIiAke1xuICAgICAgICAgICAgICAgIGNhblNlbGwgPyAnJyA6ICdkaXNhYmxlZCdcbiAgICAgICAgICAgICAgfT5TZWxsIEFsbDwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5wYW5lbFR1bGlwcy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiYnViYmxlLWJhbm5lciAke2Jhbm5lckNsc31cIj4ke2Jhbm5lclRleHR9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hhcnQtYm94XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaGFydC1oZWFkZXJcIj5cbiAgICAgICAgICA8c3Ryb25nPlNlbXBlciBBdWd1c3R1cyBQcmljZSBDaGFydDwvc3Ryb25nPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGFydC1sZWdlbmRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibGVnZW5kLW1hcmtldFwiPlx1MjUwMSBNYXJrZXQ8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImxlZ2VuZC1mdW5kYW1lbnRhbFwiPlx1MjUwNCBGdW5kYW1lbnRhbDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7c3ZnQ2hhcnR9XG4gICAgICA8L2Rpdj5cbiAgICAgICR7Y2FyZHNIdG1sfVxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVHVsaXBDaGFydFN2ZyhwcmljZXM6IG51bWJlcltdLCBmdW5kYW1lbnRhbHM6IG51bWJlcltdKTogc3RyaW5nIHtcbiAgICBjb25zdCB3ID0gMzIwO1xuICAgIGNvbnN0IGggPSAxMjQ7XG4gICAgY29uc3QgcGFkTCA9IDM2O1xuICAgIGNvbnN0IHBhZFIgPSAxMDtcbiAgICBjb25zdCBwYWRUID0gMTA7XG4gICAgY29uc3QgcGFkQiA9IDIwO1xuICAgIGNvbnN0IHBsb3RXID0gdyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IHBsb3RIID0gaCAtIHBhZFQgLSBwYWRCO1xuXG4gICAgY29uc3QgbWF4VmFsID0gTWF0aC5tYXgoMTYwLCAuLi5wcmljZXMsIC4uLmZ1bmRhbWVudGFscykgKiAxLjA4O1xuICAgIGNvbnN0IGNvdW50ID0gTWF0aC5tYXgoMiwgcHJpY2VzLmxlbmd0aCk7XG5cbiAgICBjb25zdCB0b1BvaW50cyA9IChhcnI6IG51bWJlcltdKTogc3RyaW5nID0+XG4gICAgICBhcnJcbiAgICAgICAgLm1hcCgodiwgaSkgPT4ge1xuICAgICAgICAgIGNvbnN0IHggPSBwYWRMICsgKGkgLyAoY291bnQgLSAxKSkgKiBwbG90VztcbiAgICAgICAgICBjb25zdCB5ID0gcGFkVCArIHBsb3RIIC0gKHYgLyBtYXhWYWwpICogcGxvdEg7XG4gICAgICAgICAgcmV0dXJuIGAke3gudG9GaXhlZCgxKX0sJHt5LnRvRml4ZWQoMSl9YDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJyAnKTtcblxuICAgIGNvbnN0IHByaWNlUHRzID0gcHJpY2VzLmxlbmd0aCA9PT0gMSA/IGAke3BhZEx9LCR7cGFkVCArIHBsb3RIIC0gKHByaWNlc1swXSAvIG1heFZhbCkgKiBwbG90SH0gJHt3IC0gcGFkUn0sJHtwYWRUICsgcGxvdEggLSAocHJpY2VzWzBdIC8gbWF4VmFsKSAqIHBsb3RIfWAgOiB0b1BvaW50cyhwcmljZXMpO1xuICAgIGNvbnN0IGZ1bmRQdHMgPSBmdW5kYW1lbnRhbHMubGVuZ3RoID09PSAxID8gYCR7cGFkTH0sJHtwYWRUICsgcGxvdEggLSAoZnVuZGFtZW50YWxzWzBdIC8gbWF4VmFsKSAqIHBsb3RIfSAke3cgLSBwYWRSfSwke3BhZFQgKyBwbG90SCAtIChmdW5kYW1lbnRhbHNbMF0gLyBtYXhWYWwpICogcGxvdEh9YCA6IHRvUG9pbnRzKGZ1bmRhbWVudGFscyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPHN2ZyBjbGFzcz1cInR1bGlwLXN2Z1wiIHZpZXdCb3g9XCIwIDAgJHt3fSAke2h9XCIgcm9sZT1cImltZ1wiIGFyaWEtbGFiZWw9XCJUdWxpcCBtYXJrZXQgcHJpY2UgdmVyc3VzIGZ1bmRhbWVudGFsIHZhbHVlIGNoYXJ0XCI+XG4gICAgICAgIDxsaW5lIHgxPVwiJHtwYWRMfVwiIHkxPVwiJHtwYWRUfVwiIHgyPVwiJHtwYWRMfVwiIHkyPVwiJHtoIC0gcGFkQn1cIiBzdHJva2U9XCIjOWRiMmM3XCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIgLz5cbiAgICAgICAgPGxpbmUgeDE9XCIke3BhZEx9XCIgeTE9XCIke2ggLSBwYWRCfVwiIHgyPVwiJHt3IC0gcGFkUn1cIiB5Mj1cIiR7aCAtIHBhZEJ9XCIgc3Ryb2tlPVwiIzlkYjJjN1wiIHN0cm9rZS13aWR0aD1cIjEuMlwiIC8+XG4gICAgICAgIDx0ZXh0IHg9XCIyXCIgeT1cIiR7cGFkVCArIDh9XCIgZm9udC1zaXplPVwiMTBcIiBmaWxsPVwiIzUyNjE3MFwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vLCBtb25vc3BhY2VcIj5cdTAxOTIke01hdGgucm91bmQobWF4VmFsKX08L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIyXCIgeT1cIiR7aCAtIHBhZEJ9XCIgZm9udC1zaXplPVwiMTBcIiBmaWxsPVwiIzUyNjE3MFwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vLCBtb25vc3BhY2VcIj5cdTAxOTIwPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiJHtwYWRMfVwiIHk9XCIke2ggLSA0fVwiIGZvbnQtc2l6ZT1cIjEwXCIgZmlsbD1cIiM1MjYxNzBcIj4xNjAyPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiJHt3IC0gMzZ9XCIgeT1cIiR7aCAtIDR9XCIgZm9udC1zaXplPVwiMTBcIiBmaWxsPVwiIzUyNjE3MFwiPk5vdzwvdGV4dD5cbiAgICAgICAgPHBvbHlsaW5lIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzIzNTA4MlwiIHN0cm9rZS13aWR0aD1cIjJcIiBzdHJva2UtZGFzaGFycmF5PVwiNSw0XCIgcG9pbnRzPVwiJHtmdW5kUHRzfVwiIC8+XG4gICAgICAgIDxwb2x5bGluZSBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNhODMyMzJcIiBzdHJva2Utd2lkdGg9XCIyLjZcIiBwb2ludHM9XCIke3ByaWNlUHRzfVwiIC8+XG4gICAgICA8L3N2Zz5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb25jZXB0c1RhYihzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tlZENvdW50ID0gc25hcC5jb25jZXB0cy5maWx0ZXIoKGMpID0+IGMudW5sb2NrZWQpLmxlbmd0aDtcbiAgICBjb25zdCBsaXN0SHRtbCA9IHNuYXAuY29uY2VwdHNcbiAgICAgIC5tYXAoXG4gICAgICAgIChjKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LWNhcmQgJHtjLnVubG9ja2VkID8gJ3VubG9ja2VkJyA6ICcnfVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LXRlcm1cIj5cbiAgICAgICAgICAgIDxzcGFuPiR7Yy50ZXJtfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicmlzay10YWcgJHtjLnVubG9ja2VkID8gJ3Jpc2stbG93JyA6ICdyaXNrLW1lZCd9XCI+JHtjLnVubG9ja2VkID8gJ0xlYXJuZWQnIDogJ0d1aWRlJ308L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtZGVmXCI+JHtjLnNob3J0RGVmfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LXJlYWxcIj5SZWFsLVdvcmxkIExpbms6ICR7Yy5yZWFsV29ybGR9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5wYW5lbENvbmNlcHRzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzZWN0aW9uLWhlYWRpbmdcIj5cbiAgICAgICAgPHNwYW4+TWVyY2hhbnQncyBGaW5hbmNlIEdsb3NzYXJ5PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmQtc3ViXCI+JHt1bmxvY2tlZENvdW50fS8ke3NuYXAuY29uY2VwdHMubGVuZ3RofSBkaXNjb3ZlcmVkPC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICAke2xpc3RIdG1sfVxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsRG9jayhzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBzaG93ID1cbiAgICAgIHNuYXAuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgIHNuYXAudHV0b3JpYWxTdGVwID49IDEgJiZcbiAgICAgIHNuYXAudHV0b3JpYWxTdGVwIDw9IDQgJiZcbiAgICAgIHNuYXAucGVuZGluZ1N0b3JtID09PSBudWxsICYmXG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHRQb3B1cCA9PT0gbnVsbDtcblxuICAgIHRoaXMudHV0b3JpYWxEb2NrLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93KTtcbiAgICBpZiAoIXNob3cpIHJldHVybjtcblxuICAgIGNvbnN0IHN0ZXBJbmZvID0gVFVUT1JJQUxfU1RFUFMuZmluZCgocykgPT4gcy5zdGVwID09PSBzbmFwLnR1dG9yaWFsU3RlcCk7XG4gICAgaWYgKCFzdGVwSW5mbykgcmV0dXJuO1xuXG4gICAgdGhpcy50dXRvcmlhbFN0ZXBCYWRnZS50ZXh0Q29udGVudCA9IGBHdWlkZSAke3N0ZXBJbmZvLnN0ZXB9IC8gNGA7XG4gICAgdGhpcy50dXRvcmlhbFRpdGxlLnRleHRDb250ZW50ID0gc3RlcEluZm8udGl0bGU7XG4gICAgdGhpcy50dXRvcmlhbFRleHQudGV4dENvbnRlbnQgPSBzdGVwSW5mby50ZXh0O1xuICAgIHRoaXMudHV0b3JpYWxIaW50LnRleHRDb250ZW50ID0gc3RlcEluZm8uaGludDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9kYWxzKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIFByaW9yaXR5IDE6IEdhbWUgT3ZlciAxNjM3IFJlY2tvbmluZyBTdW1tYXJ5XG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlckdhbWVPdmVyTW9kYWwoc25hcCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUHJpb3JpdHkgMjogU3Rvcm0gRGVjaXNpb24gTW9kYWxcbiAgICBpZiAoc25hcC5wZW5kaW5nU3Rvcm0pIHtcbiAgICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IHMgPSBzbmFwLnBlbmRpbmdTdG9ybTtcbiAgICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlcm9cIj5cbiAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3N0b3JtX2Nsb3VkLnBuZ1wiIGFsdD1cIlN0b3JtXCIgY2xhc3M9XCJtb2RhbC1pY29uXCIgLz5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXN1YnRpdGxlXCI+Uk9VR0ggV0VBVEhFUiBBVCBTRUEhPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3Muc2hpcE5hbWV9IENhdWdodCBpbiBhIEdhbGU8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxwIGNsYXNzPVwibW9kYWwtY29weVwiPlxuICAgICAgICAgIFlvdXIgPHN0cm9uZz4ke3Muc2hhcmVQY3R9JSBzaGFyZTwvc3Ryb25nPiAoXHUwMTkyJHtzLmludmVzdGVkfSkgb24gdGhlICR7cy5yb3V0ZU5hbWV9IHJvdXRlIGlzIGJhdHRsaW5nIHRvd2VyaW5nIHdhdmVzLlxuICAgICAgICAgIFdpbGwgeW91IGxpZ2h0ZW4gdGhlIHNoaXAgYnkgamV0dGlzb25pbmcgcGFydCBvZiB0aGUgY2FyZ28sIG9yIHJpc2sgdGhlIGVudGlyZSBodWxsP1xuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYWxsb3V0XCI+XG4gICAgICAgICAgPHN0cm9uZz5SaXNrIE1hbmFnZW1lbnQgVGlwOjwvc3Ryb25nPiBKZXR0aXNvbmluZyBjYXJnbyBndWFyYW50ZWVzIHRoZSBzaGlwIHJldHVybnMgc2FmZWx5IHdpdGggYSBzbWFsbGVyIHBheW91dCAoPHN0cm9uZz5cdTAxOTIke3MuamV0dGlzb25QYXlvdXR9PC9zdHJvbmc+KS4gQnJhdmluZyB0aGUgZ2FsZSBjb3VsZCBicmluZyA8c3Ryb25nPlx1MDE5MiR7cy5icmF2ZVN1Y2Nlc3NQYXlvdXR9PC9zdHJvbmc+XHUyMDE0b3Igc2luayBldmVyeXRoaW5nICgke01hdGgucm91bmQocy5icmF2ZUxvc3NDaGFuY2UgKiAxMDApfSUgbG9zcyByaXNrKSFcbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1zdG9ybS1qZXR0aXNvblwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICBKZXR0aXNvbiBDYXJnbyAoU2FmZSBcdTAxOTIke3MuamV0dGlzb25QYXlvdXR9KVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tc3Rvcm0tYnJhdmVcIiBjbGFzcz1cImJ0bi1kYW5nZXJcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICBCcmF2ZSB0aGUgR2FsZSAoJHtNYXRoLnJvdW5kKHMuYnJhdmVMb3NzQ2hhbmNlICogMTAwKX0lIFNpbmsgUmlzaylcbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0b3JtLWpldHRpc29uJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNpbS5yZXNvbHZlU3Rvcm0oJ2pldHRpc29uJyk7XG4gICAgICB9KTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3Rvcm0tYnJhdmUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltLnJlc29sdmVTdG9ybSgnYnJhdmUnKTtcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFByaW9yaXR5IDM6IENvbnRleHR1YWwgQ29uY2VwdCBFeHBsYW5hdGlvbiBQb3AtdXBcbiAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0UG9wdXApIHtcbiAgICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmFjdGl2ZUNvbmNlcHRQb3B1cDtcbiAgICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlcm9cIj5cbiAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3RyYWRlcl9wb3J0cmFpdC5wbmdcIiBhbHQ9XCJNYXN0ZXIgSGVuZHJpa1wiIGNsYXNzPVwibW9kYWwtaWNvblwiIC8+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1zdWJ0aXRsZVwiPk1BU1RFUiBIRU5EUklLJ1MgTEVER0VSIE5PVEU8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7Yy50ZXJtfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1jb3B5XCI+JHtjLnNob3J0RGVmfTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXRcIj5cbiAgICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtjLnJlYWxXb3JsZH1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jbG9zZS1jb25jZXB0XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5Hb3QgSXQhIENvbnRpbnVlIFRyYWRpbmc8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1jb25jZXB0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdFBvcHVwID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdhbWVPdmVyTW9kYWwoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgZ3JhZGUgPVxuICAgICAgc25hcC5uZXRXb3J0aCA+PSAyNjAwICYmIHNuYXAuY3Jhc2hMb3NzIDw9IDE1MFxuICAgICAgICA/ICdTIFx1MjAxNCBHb2xkZW4gQWdlIE1hc3RlcidcbiAgICAgICAgOiBzbmFwLm5ldFdvcnRoID49IDE4MDBcbiAgICAgICAgICA/ICdBIFx1MjAxNCBTaHJld2QgQW1zdGVyZGFtIE1lcmNoYW50J1xuICAgICAgICAgIDogc25hcC5uZXRXb3J0aCA+PSAxMTAwXG4gICAgICAgICAgICA/ICdCIFx1MjAxNCBTdGVhZHkgQnVyZ2hlcnNcdTIwMTkgU3Rld2FyZCdcbiAgICAgICAgICAgIDogJ0MgXHUyMDE0IFdlYXRoZXJlZCB0aGUgQnViYmxlJztcblxuICAgIGNvbnN0IGJ1YmJsZVZlcmRpY3QgPVxuICAgICAgc25hcC5jcmFzaExvc3MgPT09IDBcbiAgICAgICAgPyAnQnJpbGxpYW50IGJ1YmJsZSBkaXNjaXBsaW5lISBZb3UgYXZvaWRlZCBnZXR0aW5nIHRyYXBwZWQgd2hlbiBUdWxpcCBNYW5pYSBidXJzdCBpbiBTcHJpbmcgMTYzNy4nXG4gICAgICAgIDogYFlvdSBsb3N0IFx1MDE5MiR7c25hcC5jcmFzaExvc3N9IGluIHRoZSAxNjM3IFR1bGlwIENyYXNoXHUyMDE0YSB2aXZpZCByZW1pbmRlciB0byBjb21wYXJlIE1hcmtldCBQcmljZSB0byBGdW5kYW1lbnRhbCBWYWx1ZSFgO1xuXG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlcm9cIj5cbiAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy90dWxpcF9idWxiLnBuZ1wiIGFsdD1cIlR1bGlwXCIgY2xhc3M9XCJtb2RhbC1pY29uXCIgLz5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtc3VidGl0bGVcIj5TVU1NRVIgMTYzNyBcdTIwMjIgRU5EIE9GIEVSQSBTVU1NQVJZPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+VGhlIEFtc3RlcmRhbSBSZWNrb25pbmc8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWdyYWRlXCI+JHtncmFkZX08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5GaW5hbCBOZXQgV29ydGg8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWx1ZSBtb25vXCI+XHUwMTkyICR7c25hcC5uZXRXb3J0aC50b0xvY2FsZVN0cmluZygpfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5Qb2xkZXIgRmFybWxhbmQ8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWx1ZSBtb25vXCI+JHtzbmFwLnBvbGRlckFjcmVzfSBhY3JlczwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5TaGlwIERpdmlkZW5kcyBFYXJuZWQ8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWx1ZSBtb25vXCI+XHUwMTkyICR7c25hcC50b3RhbERpdmlkZW5kc0Vhcm5lZC50b0xvY2FsZVN0cmluZygpfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj4xNjM3IENyYXNoIExvc3M8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWx1ZSBtb25vXCI+XHUwMTkyICR7c25hcC5jcmFzaExvc3MudG9Mb2NhbGVTdHJpbmcoKX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtY29weVwiPiR7YnViYmxlVmVyZGljdH08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPlxuICAgICAgICA8c3Ryb25nPkhpc3RvcnkgJmFtcDsgTGlmZSBTa2lsbCBUYWtlYXdheTo8L3N0cm9uZz4gVGhlIER1dGNoIFJlcHVibGljIHRocml2ZWQgZm9yIGNlbnR1cmllcyBub3QgYmVjYXVzZSBvZiB0dWxpcCBtYW5pYSwgYnV0IGJlY2F1c2Ugb2YgcmVhbCBpbmZyYXN0cnVjdHVyZSAocG9sZGVycyksIHNoYXJlZCByaXNrIChqb2ludC1zdG9jayBjb21wYW5pZXMpLCBhbmQgZGlzY2lwbGluZWQgaW52ZXN0aW5nLlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXBsYXktYWdhaW5cIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPlBsYXkgQWdhaW4gKDE2MDIpPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0UG9wdXAgPSBudWxsO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdiZWxsJyk7XG4gICAgICB0aGlzLnNpbS5yZXNldCgncGxheWluZycpO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxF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UztBQUFBLE1BQ1QsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULGlCQUFpQjtBQUFBLElBQ25CO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULGlCQUFpQjtBQUFBLElBQ25CO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULGlCQUFpQjtBQUFBLElBQ25CO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULGlCQUFpQjtBQUFBLElBQ25CO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxpQkFBaUI7QUFBQSxNQUNqQixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULGlCQUFpQjtBQUFBLE1BQ2pCLFNBQVM7QUFBQSxJQUNYO0FBQUEsRUFDRjtBQWNPLE1BQU0sa0JBQW1DO0FBQUEsSUFDOUM7QUFBQSxNQUNFLFNBQVM7QUFBQSxNQUNULFdBQVc7QUFBQSxNQUNYLFdBQVcsQ0FBQyxtQkFBbUIsZ0JBQWdCLGNBQWMsZUFBWTtBQUFBLE1BQ3pFLFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLGFBQWE7QUFBQSxNQUNiLGlCQUFpQjtBQUFBLE1BQ2pCLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsU0FBUztBQUFBLE1BQ1QsV0FBVztBQUFBLE1BQ1gsV0FBVyxDQUFDLG9CQUFvQixnQkFBZ0IsY0FBYyxhQUFhO0FBQUEsTUFDM0UsVUFBVTtBQUFBLE1BQ1Ysb0JBQW9CO0FBQUEsTUFDcEIsYUFBYTtBQUFBLE1BQ2IsaUJBQWlCO0FBQUEsTUFDakIsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxTQUFTO0FBQUEsTUFDVCxXQUFXO0FBQUEsTUFDWCxXQUFXLENBQUMsY0FBYyxhQUFhLGVBQWUsY0FBYztBQUFBLE1BQ3BFLFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLGFBQWE7QUFBQSxNQUNiLGlCQUFpQjtBQUFBLE1BQ2pCLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxJQUNmO0FBQUEsRUFDRjtBQVVPLE1BQU0sa0JBQW1DO0FBQUEsSUFDOUM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1Ysa0JBQWtCO0FBQUEsTUFDbEIsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixrQkFBa0I7QUFBQSxNQUNsQixZQUFZO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7QUFFTyxNQUFNLG1CQUFtQztBQUFBLElBQzlDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGlCQUFpQjtBQUFBLElBQzVCO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7OztBRHJSTyxNQUFNLFdBQU4sY0FBdUIsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDakM7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0EsWUFBWSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxLQUFNLEdBQUcsSUFBSTtBQUFBLElBQzFDLGdCQUEwQyxDQUFDO0FBQUEsSUFDM0MsZ0JBQWdDLENBQUM7QUFBQSxJQUNqQyxjQUF1QyxvQkFBSSxJQUFJO0FBQUEsSUFDL0M7QUFBQSxJQUNBO0FBQUEsSUFDQSxVQUFVO0FBQUEsSUFFVjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFUixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssV0FBVyxDQUFDO0FBQUEsSUFDM0I7QUFBQSxJQUVPLGVBQWUsS0FBdUIsU0FBNEI7QUFDdkUsV0FBSyxNQUFNO0FBQ1gsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxLQUFLLE1BQU0sY0FBYyxtQ0FBbUM7QUFDakUsV0FBSyxLQUFLLE1BQU0sWUFBWSw2QkFBNkI7QUFDekQsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFrQztBQUNuRSxXQUFLLEtBQUssTUFBTSxlQUFlLGdDQUFnQztBQUFBLElBQ2pFO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFdBQUssZ0JBQWdCLENBQUM7QUFDdEIsV0FBSyxZQUFZLE1BQU07QUFDdkIsV0FBSyxnQkFBZ0IsQ0FBQztBQUN0QixXQUFLLFVBQVU7QUFFZixXQUFLLFVBQVUsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFlBQVksRUFBRSxVQUFVLEtBQUssR0FBRyxFQUFFLFNBQVMsQ0FBQztBQUNoRixXQUFLLGVBQWUsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFHbEQsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsY0FBTSxNQUFNLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxLQUFLLFVBQVUsR0FBRyxFQUFFLFNBQVMsQ0FBQztBQUNoRSxZQUFJLFFBQVEsTUFBTSxPQUFTLElBQUksS0FBTSxLQUFNLEdBQUc7QUFDOUMsWUFBSSxRQUFRLE1BQU0sT0FBUyxJQUFJLEtBQU0sS0FBTSxHQUFHO0FBQzlDLFlBQUksUUFBUSxTQUFTLElBQUksR0FBRztBQUM1QixhQUFLLGNBQWMsS0FBSyxHQUFHO0FBQUEsTUFDN0I7QUFHQSxXQUFLLGNBQWMsS0FBSyxJQUNyQixNQUFNLEdBQUcsR0FBRyxlQUFlLEVBQzNCLFVBQVUsS0FBSyxJQUFJLEVBQ25CLFNBQVMsQ0FBQyxFQUNWLFNBQVMsSUFBSTtBQUdoQixlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLEtBQUssS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDekMsY0FBTSxXQUFXLEtBQUssSUFDbkIsTUFBTSxHQUFHLEdBQUcsVUFBVSxFQUN0QixVQUFVLEtBQUssSUFBSSxFQUNuQixTQUFTLENBQUMsRUFDVixXQUFXLEtBQUs7QUFFbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDLEVBQUUsV0FBVyxLQUFLO0FBRTlELGNBQU0sUUFBUSxLQUFLLElBQ2hCLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLGlCQUFpQjtBQUFBLFVBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsUUFDeEIsQ0FBQyxFQUNBLFVBQVUsS0FBSyxHQUFHLEVBQ2xCLFNBQVMsQ0FBQztBQUViLGNBQU0sV0FBVyxLQUFLLElBQ25CLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLGlCQUFpQjtBQUFBLFFBQ25CLENBQUMsRUFDQSxVQUFVLEtBQUssR0FBRyxFQUNsQixTQUFTLENBQUM7QUFFYixjQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLElBQUksRUFBRSxFQUFFLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQyxFQUFFLFNBQVMsQ0FBQztBQUUzRixjQUFNLEtBQW1CO0FBQUEsVUFDdkIsSUFBSTtBQUFBLFVBQ0o7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0EsSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsU0FBUztBQUFBLFFBQ1g7QUFFQSxhQUFLLEdBQUcsZUFBZSxNQUFNO0FBQzNCLGFBQUcsVUFBVTtBQUNiLGNBQUksS0FBSyxJQUFLLE1BQUssZUFBZSxJQUFJLEtBQUssSUFBSSxZQUFZLENBQUM7QUFBQSxRQUM5RCxDQUFDO0FBQ0QsYUFBSyxHQUFHLGNBQWMsTUFBTTtBQUMxQixhQUFHLFVBQVU7QUFDYixjQUFJLEtBQUssSUFBSyxNQUFLLGVBQWUsSUFBSSxLQUFLLElBQUksWUFBWSxDQUFDO0FBQUEsUUFDOUQsQ0FBQztBQUNELGFBQUssR0FBRyxlQUFlLE1BQU07QUFDM0IsY0FBSSxLQUFLLEtBQUs7QUFDWixpQkFBSyxJQUFJLHFCQUFxQixHQUFHLEVBQUU7QUFBQSxVQUNyQztBQUFBLFFBQ0YsQ0FBQztBQUVELGFBQUssY0FBYyxLQUFLLEVBQUU7QUFBQSxNQUM1QjtBQUdBLFdBQUssZUFBZSxDQUFDLFNBQVMsS0FBSyxjQUFjLElBQUk7QUFDckQsV0FBSyxlQUFlLENBQUMsT0FBTyxLQUFLLGtCQUFrQixFQUFFO0FBQ3JELFdBQUssZ0JBQWdCLENBQUMsYUFBYSxLQUFLLE9BQU8sU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUU5RSxVQUFJLEtBQUssS0FBSztBQUNaLGFBQUssSUFBSSxHQUFHLGlCQUFpQixLQUFLLFlBQVk7QUFDOUMsYUFBSyxJQUFJLEdBQUcsaUJBQWlCLEtBQUssWUFBWTtBQUFBLE1BQ2hEO0FBQ0EsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFFMUMsV0FBSyxPQUFPLEtBQUssY0FBQUEsUUFBTyxPQUFPLE9BQU8sVUFBVSxNQUFNO0FBQ3BELFlBQUksS0FBSyxPQUFPLEtBQUssYUFBYyxNQUFLLElBQUksSUFBSSxpQkFBaUIsS0FBSyxZQUFZO0FBQ2xGLFlBQUksS0FBSyxPQUFPLEtBQUssYUFBYyxNQUFLLElBQUksSUFBSSxpQkFBaUIsS0FBSyxZQUFZO0FBQ2xGLFlBQUksS0FBSyxjQUFlLE1BQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQUEsTUFDckUsQ0FBQztBQUVELFdBQUssT0FBTyxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUMvQyxVQUFJLEtBQUssS0FBSztBQUNaLGFBQUssY0FBYyxLQUFLLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDM0M7QUFFQSxVQUFJLEtBQUssaUJBQWlCO0FBQ3hCLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsSUFFUSxPQUFPLE9BQWUsUUFBc0I7QUFDbEQsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUs7QUFDN0IsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLE1BQU07QUFHOUIsWUFBTSxTQUFTLElBQUk7QUFDbkIsWUFBTSxTQUFTLElBQUk7QUFDbkIsWUFBTSxVQUFVLEtBQUssSUFBSSxRQUFRLE1BQU07QUFDdkMsV0FBSyxRQUFRLFlBQVksSUFBSSxHQUFHLElBQUksQ0FBQyxFQUFFLFNBQVMsT0FBTztBQUd2RCxZQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJO0FBQ2xDLFlBQU0sT0FBTyxLQUFLLElBQUksSUFBSSxJQUFJLElBQUk7QUFDbEMsV0FBSyxZQUFZO0FBQUEsUUFDZixHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsUUFDSCxHQUFHLElBQUksT0FBTztBQUFBLFFBQ2QsR0FBRyxJQUFJLE9BQU87QUFBQSxNQUNoQjtBQUdBLFlBQU0sUUFBUSxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUNwRCxZQUFNLFFBQVEsS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLElBQUk7QUFDcEQsWUFBTSxRQUFRLEtBQUssVUFBVSxJQUFJO0FBQ2pDLFlBQU0sUUFBUSxLQUFLLFVBQVUsSUFBSTtBQUNqQyxZQUFNLE1BQU0sS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLElBQUksUUFBUSxJQUFJLENBQUM7QUFDbEQsWUFBTSxTQUFTLFFBQVEsTUFBTSxLQUFLO0FBQ2xDLFlBQU0sU0FBUyxRQUFRLE1BQU0sS0FBSztBQUVsQyxpQkFBVyxNQUFNLEtBQUssZUFBZTtBQUNuQyxjQUFNLE1BQU0sS0FBSyxNQUFNLEdBQUcsS0FBSyxDQUFDO0FBQ2hDLGNBQU0sTUFBTSxHQUFHLEtBQUs7QUFDcEIsV0FBRyxJQUFJO0FBQ1AsV0FBRyxJQUFJO0FBQ1AsV0FBRyxLQUFLLFFBQVEsT0FBTyxRQUFRLE9BQU8sUUFBUTtBQUM5QyxXQUFHLEtBQUssUUFBUSxPQUFPLFFBQVEsT0FBTyxRQUFRO0FBRTlDLFdBQUcsS0FBSyxZQUFZLEdBQUcsSUFBSSxHQUFHLEVBQUUsRUFBRSxRQUFRLE9BQU8sS0FBSztBQUV0RCxjQUFNLFVBQVUsS0FBSyxJQUFJLFFBQVEsS0FBSyxRQUFRLEdBQUcsSUFBSTtBQUNyRCxXQUFHLFNBQVMsWUFBWSxHQUFHLElBQUksR0FBRyxLQUFLLFFBQVEsR0FBRyxFQUFFLFNBQVMsT0FBTztBQUNwRSxXQUFHLE1BQU0sWUFBWSxHQUFHLEtBQUssVUFBVSxHQUFHLEdBQUcsS0FBSyxRQUFRLElBQUk7QUFDOUQsV0FBRyxNQUFNLFlBQVksR0FBRyxJQUFJLEdBQUcsS0FBSyxRQUFRLElBQUk7QUFDaEQsV0FBRyxTQUFTLFlBQVksR0FBRyxJQUFJLEdBQUcsS0FBSyxRQUFRLElBQUk7QUFBQSxNQUNyRDtBQUdBLFdBQUssYUFBYSxNQUFNO0FBQ3hCLFlBQU0sVUFBVSxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUN0RCxZQUFNLFVBQVUsS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLElBQUk7QUFDdEQsWUFBTSxRQUEwRDtBQUFBLFFBQzlELEVBQUUsSUFBSSxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSSxNQUFNLElBQUksS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLElBQUksTUFBTSxPQUFPLFFBQVM7QUFBQSxRQUNsSCxFQUFFLElBQUksS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLElBQUksTUFBTSxJQUFJLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxJQUFJLE1BQU0sT0FBTyxTQUFTO0FBQUEsUUFDbEgsRUFBRSxJQUFJLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxJQUFJLE1BQU0sSUFBSSxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSSxLQUFNLE9BQU8sU0FBUztBQUFBLE1BQ3BIO0FBQ0EsaUJBQVcsUUFBUSxPQUFPO0FBQ3hCLGFBQUssYUFBYSxVQUFVLEdBQUcsS0FBSyxPQUFPLElBQUk7QUFDL0MsY0FBTSxRQUFRO0FBQ2QsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLLEdBQUc7QUFDakMsZ0JBQU0sS0FBSyxJQUFJO0FBQ2YsZ0JBQU0sTUFBTSxJQUFJLEtBQUs7QUFDckIsZUFBSyxhQUFhLFVBQVU7QUFDNUIsZUFBSyxhQUFhO0FBQUEsWUFDaEIsY0FBQUEsUUFBTyxLQUFLLE9BQU8sU0FBUyxLQUFLLElBQUksRUFBRTtBQUFBLFlBQ3ZDLGNBQUFBLFFBQU8sS0FBSyxPQUFPLFNBQVMsS0FBSyxJQUFJLEVBQUU7QUFBQSxVQUN6QztBQUNBLGVBQUssYUFBYTtBQUFBLFlBQ2hCLGNBQUFBLFFBQU8sS0FBSyxPQUFPLFNBQVMsS0FBSyxJQUFJLEVBQUU7QUFBQSxZQUN2QyxjQUFBQSxRQUFPLEtBQUssT0FBTyxTQUFTLEtBQUssSUFBSSxFQUFFO0FBQUEsVUFDekM7QUFDQSxlQUFLLGFBQWEsV0FBVztBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUdBLGlCQUFXLE9BQU8sS0FBSyxlQUFlO0FBQ3BDLGNBQU0sS0FBSyxJQUFJLFFBQVEsSUFBSTtBQUMzQixjQUFNLEtBQUssSUFBSSxRQUFRLElBQUk7QUFDM0IsWUFBSTtBQUFBLFVBQ0YsS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLElBQUk7QUFBQSxVQUN0QyxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUFBLFFBQ3hDO0FBQUEsTUFDRjtBQUdBLFlBQU0sWUFBWSxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksTUFBTSxLQUFLLFVBQVUsSUFBSSxJQUFJLENBQUM7QUFDeEUsV0FBSyxZQUFZLFNBQVMsU0FBUztBQUVuQyxVQUFJLEtBQUssS0FBSztBQUNaLGFBQUssY0FBYyxLQUFLLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDM0M7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFlLElBQWtCLE1BQTBCO0FBQ2pFLFlBQU0sT0FBTyxLQUFLLFFBQVEsR0FBRyxFQUFFO0FBQy9CLFVBQUksQ0FBQyxLQUFNO0FBRVgsU0FBRyxHQUFHLE1BQU07QUFDWixZQUFNLElBQUksR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUN6QixZQUFNLElBQUksR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUN6QixZQUFNLElBQUk7QUFFVixZQUFNLHNCQUFzQixLQUFLLGlCQUFpQixLQUFLLEtBQUssVUFBVTtBQUV0RSxVQUFJLEtBQUssVUFBVSxHQUFHO0FBRXBCLFdBQUcsR0FBRyxVQUFVLEdBQUcsVUFBVSxVQUFXLFNBQVUsR0FBRyxVQUFVLE9BQU8sSUFBSTtBQUMxRSxXQUFHLEdBQUcsZ0JBQWdCLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDekMsV0FBRyxHQUFHLFVBQVUsc0JBQXNCLElBQUksR0FBRyxzQkFBc0IsV0FBVyxVQUFVLEdBQUc7QUFDM0YsV0FBRyxHQUFHLGtCQUFrQixHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBRTNDLFdBQUcsU0FBUyxXQUFXLEtBQUs7QUFDNUIsV0FBRyxNQUFNLFdBQVcsS0FBSztBQUN6QixXQUFHLFNBQVMsUUFBUSxTQUFTLEVBQUUsV0FBVyxHQUFHLElBQUksTUFBTSxHQUFHLElBQUksRUFBRTtBQUNoRSxXQUFHLE1BQU0sWUFBWSxHQUFHLElBQUksS0FBSyxTQUFTLE1BQU07QUFDaEQsV0FBRyxNQUNBLFFBQVEsR0FBRyxJQUFJLEtBQUssU0FBSSxpQkFBaUIsS0FBSyxlQUFVLGlCQUFpQixFQUFFLEVBQzNFLFNBQVMsU0FBUztBQUFBLE1BQ3ZCLFdBQVcsS0FBSyxVQUFVLEdBQUc7QUFFM0IsV0FBRyxHQUFHLFVBQVUsR0FBRyxVQUFVLFVBQVcsU0FBVSxJQUFJO0FBQ3RELFdBQUcsR0FBRyxnQkFBZ0IsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUN6QyxXQUFHLEdBQUcsVUFBVSxLQUFLLEdBQUcsVUFBVSxXQUFXLFVBQVUsSUFBSTtBQUMzRCxXQUFHLEdBQUcsa0JBQWtCLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFFM0MsV0FBRyxTQUFTLFdBQVcsSUFBSSxFQUFFLFVBQVU7QUFDdkMsV0FBRyxNQUFNLFdBQVcsS0FBSztBQUN6QixXQUFHLFNBQVMsUUFBUSxVQUFLLEtBQUssZUFBZSxNQUFNLEVBQUUsV0FBVyxHQUFHLElBQUksTUFBTSxHQUFHLElBQUksRUFBRTtBQUN0RixXQUFHLE1BQU0sWUFBWSxHQUFHLElBQUksS0FBSyxTQUFTLE1BQU07QUFDaEQsV0FBRyxNQUNBO0FBQUEsVUFDQyxHQUFHLFVBQ0MsR0FBRyxJQUFJLEtBQ0wsWUFBTyxtQkFBbUIsS0FDMUIsaUJBQVksbUJBQW1CLEtBQ2pDLEdBQUcsS0FBSyxLQUFLO0FBQUEsUUFDbkIsRUFDQyxTQUFTLEdBQUcsVUFBVSxZQUFZLFNBQVM7QUFBQSxNQUNoRCxPQUFPO0FBRUwsV0FBRyxHQUFHLFVBQVUsU0FBVSxJQUFJO0FBQzlCLFdBQUcsR0FBRyxnQkFBZ0IsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUN6QyxXQUFHLEdBQUcsVUFBVSxHQUFHLFVBQVUsQ0FBQztBQUM5QixXQUFHLEdBQUcsa0JBQWtCLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFFM0MsV0FBRyxTQUFTLFdBQVcsSUFBSSxFQUFFLFFBQVEsUUFBUTtBQUM3QyxXQUFHLE1BQU0sV0FBVyxLQUFLO0FBQ3pCLFdBQUcsU0FBUyxRQUFRLGlCQUFPLEtBQUssZUFBZSxNQUFNLEVBQUUsV0FBVyxHQUFHLElBQUksTUFBTSxHQUFHLElBQUksRUFBRTtBQUN4RixXQUFHLE1BQU0sWUFBWSxHQUFHLElBQUksS0FBSyxTQUFTLE1BQU07QUFDaEQsV0FBRyxNQUFNLFFBQVEsR0FBRyxLQUFLLEtBQUssU0FBUyxFQUFFLFNBQVMsU0FBUztBQUFBLE1BQzdEO0FBQUEsSUFDRjtBQUFBLElBRVEsVUFBVSxHQUFnQyxRQUFnQixPQUFxQjtBQUNyRixRQUFFLE1BQU07QUFDUixRQUFFLFVBQVUsS0FBSyxTQUFVLEdBQUc7QUFDOUIsUUFBRSxVQUFVO0FBQ1osUUFBRSxPQUFPLENBQUMsUUFBUSxDQUFDO0FBQ25CLFFBQUUsT0FBTyxRQUFRLENBQUM7QUFDbEIsUUFBRSxPQUFPLEdBQUcsQ0FBQyxNQUFNO0FBQ25CLFFBQUUsT0FBTyxHQUFHLE1BQU07QUFDbEIsUUFBRSxXQUFXO0FBRWIsUUFBRSxVQUFVLE9BQU8sSUFBSTtBQUN2QixRQUFFLFNBQVMsR0FBRyxJQUFJLFNBQVMsR0FBRyxDQUFDO0FBQy9CLFFBQUUsU0FBUyxDQUFDLFNBQVMsR0FBRyxJQUFJLFNBQVMsR0FBRyxDQUFDO0FBQ3pDLFFBQUUsU0FBUyxJQUFJLEdBQUcsR0FBRyxTQUFTLENBQUM7QUFDL0IsUUFBRSxTQUFTLElBQUksQ0FBQyxTQUFTLEdBQUcsR0FBRyxTQUFTLENBQUM7QUFDekMsUUFBRSxVQUFVLFNBQVUsQ0FBQztBQUN2QixRQUFFLFdBQVcsR0FBRyxHQUFHLENBQUM7QUFBQSxJQUN0QjtBQUFBLElBRVEsY0FBYyxNQUEwQjtBQUM5QyxpQkFBVyxNQUFNLEtBQUssZUFBZTtBQUNuQyxhQUFLLGVBQWUsSUFBSSxJQUFJO0FBQUEsTUFDOUI7QUFHQSxZQUFNLFlBQVksSUFBSSxJQUFJLEtBQUssY0FBYyxJQUFJLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQztBQUM3RCxpQkFBVyxDQUFDLElBQUksRUFBRSxLQUFLLEtBQUssWUFBWSxRQUFRLEdBQUc7QUFDakQsWUFBSSxDQUFDLFVBQVUsSUFBSSxFQUFFLEdBQUc7QUFDdEIsYUFBRyxVQUFVLFFBQVE7QUFDckIsZUFBSyxZQUFZLE9BQU8sRUFBRTtBQUFBLFFBQzVCO0FBQUEsTUFDRjtBQUVBLFlBQU0sWUFBWSxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksTUFBTSxLQUFLLFVBQVUsSUFBSSxJQUFJLENBQUM7QUFDeEUsV0FBSyxjQUFjLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDckMsWUFBSSxLQUFLLEtBQUssWUFBWSxJQUFJLEVBQUUsRUFBRTtBQUNsQyxZQUFJLENBQUMsSUFBSTtBQUNQLGdCQUFNLFlBQVksS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBQ3RELGdCQUFNLE9BQU8sS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGVBQWUsRUFBRSxVQUFVLEtBQUssSUFBSTtBQUN0RSxnQkFBTSxRQUFRLEtBQUssSUFBSSxNQUFNLEdBQUcsS0FBSyxhQUFhLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxXQUFXLEtBQUs7QUFDeEYsZ0JBQU0sUUFBUSxLQUFLLElBQ2hCLEtBQUssR0FBRyxJQUFJLElBQUk7QUFBQSxZQUNmLFlBQVk7QUFBQSxZQUNaLFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxZQUNYLE9BQU87QUFBQSxZQUNQLGlCQUFpQjtBQUFBLFlBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsVUFDeEIsQ0FBQyxFQUNBLFVBQVUsS0FBSyxHQUFHO0FBRXJCLG9CQUFVLElBQUksQ0FBQyxNQUFNLE9BQU8sS0FBSyxDQUFDO0FBQ2xDLGVBQUs7QUFBQSxZQUNILElBQUksRUFBRTtBQUFBLFlBQ04sU0FBUyxFQUFFO0FBQUEsWUFDWDtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0EsT0FBTyxNQUFNO0FBQUEsVUFDZjtBQUNBLGVBQUssWUFBWSxJQUFJLEVBQUUsSUFBSSxFQUFFO0FBQUEsUUFDL0I7QUFFQSxXQUFHLEtBQUssU0FBUyxTQUFTO0FBQzFCLFdBQUcsTUFBTSxTQUFTLFlBQVksSUFBSSxFQUFFLFdBQVcsRUFBRSxPQUFPO0FBQ3hELGNBQU0sYUFBYSxFQUFFLFlBQVksVUFBVSxVQUFVLEVBQUUsWUFBWSxTQUFTLFNBQVM7QUFDckYsV0FBRyxNQUFNLFFBQVEsR0FBRyxFQUFFLFFBQVEsS0FBSyxVQUFVLEVBQUU7QUFBQSxNQUNqRCxDQUFDO0FBR0QsV0FBSyxZQUFZLFdBQVcsS0FBSyxjQUFjLFdBQVcsQ0FBQztBQUFBLElBQzdEO0FBQUEsSUFFUSxrQkFBa0IsSUFBdUY7QUFDL0csVUFBSSxJQUFJLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxJQUFJO0FBQzlDLFVBQUksSUFBSSxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUM5QyxVQUFJLEdBQUcsU0FBUyxVQUFVO0FBQ3hCLFlBQUksR0FBRyxXQUFXLFVBQWEsS0FBSyxjQUFjLEdBQUcsTUFBTSxHQUFHO0FBQzVELGNBQUksS0FBSyxjQUFjLEdBQUcsTUFBTSxFQUFFO0FBQ2xDLGNBQUksS0FBSyxjQUFjLEdBQUcsTUFBTSxFQUFFLEtBQUs7QUFBQSxRQUN6QyxPQUFPO0FBQ0wsY0FBSSxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUMxQyxjQUFJLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxJQUFJO0FBQUEsUUFDNUM7QUFBQSxNQUNGO0FBRUEsWUFBTSxNQUFNLEtBQUssSUFDZCxLQUFLLEdBQUcsR0FBRyxHQUFHLE1BQU07QUFBQSxRQUNuQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPLEdBQUc7QUFBQSxRQUNWLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNBLFVBQVUsS0FBSyxHQUFHLEVBQ2xCLFNBQVMsRUFBRTtBQUVkLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxHQUFHLElBQUk7QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFlBQVksTUFBTSxJQUFJLFFBQVE7QUFBQSxNQUNoQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFlBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxRQUFRLEdBQUk7QUFDdEMsV0FBSyxXQUFXO0FBR2hCLGlCQUFXLE1BQU0sS0FBSyxlQUFlO0FBQ25DLFlBQUksR0FBRyxTQUFTLFNBQVM7QUFDdkIsYUFBRyxTQUFTLFNBQVMsS0FBSyxJQUFJLEtBQUssVUFBVSxNQUFNLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRztBQUFBLFFBQ3ZFO0FBQUEsTUFDRjtBQUdBLGlCQUFXLE9BQU8sS0FBSyxlQUFlO0FBQ3BDLGNBQU0sS0FBTSxJQUFJLFFBQVEsT0FBTyxLQUFnQjtBQUMvQyxZQUFJLFNBQVMsTUFBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLE1BQU0sRUFBRSxFQUFFO0FBQUEsTUFDM0U7QUFHQSxVQUFJLEtBQUssWUFBWSxTQUFTO0FBQzVCLGNBQU0sUUFBUSxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUNwRCxjQUFNLFFBQVEsS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLElBQUk7QUFDcEQsYUFBSyxZQUFZO0FBQUEsVUFDZixRQUFRLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxLQUFLLEtBQUssVUFBVSxJQUFJO0FBQUEsVUFDNUQsUUFBUSxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSTtBQUFBLFFBQ3pDO0FBQ0EsYUFBSyxZQUFZLFNBQVMsS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHLElBQUksR0FBRztBQUFBLE1BQzlEO0FBR0EsWUFBTSxVQUFVLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxJQUFJO0FBQ3RELFlBQU0sT0FBTyxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUVuRCxVQUFJLFFBQVE7QUFDWixpQkFBVyxNQUFNLEtBQUssWUFBWSxPQUFPLEdBQUc7QUFDMUMsY0FBTSxZQUNKLEdBQUcsWUFBWSxVQUFVLE9BQU8sR0FBRyxZQUFZLFNBQVMsT0FBTztBQUNqRSxjQUFNLElBQUksTUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLFVBQVUsT0FBTyxHQUFHLEtBQUs7QUFDOUQsY0FBTSxLQUFLLGNBQUFBLFFBQU8sS0FBSyxPQUFPLFNBQVMsTUFBTSxDQUFDO0FBQzlDLGNBQU0sS0FDSixLQUFLLFVBQVUsSUFDZixLQUFLLFVBQVUsSUFBSSxZQUNuQixLQUFLLElBQUksS0FBSyxVQUFVLE1BQU0sS0FBSyxJQUFJO0FBQ3pDLFdBQUcsVUFBVSxZQUFZLElBQUksRUFBRTtBQUMvQixXQUFHLEtBQUssU0FBUyxLQUFLLElBQUksS0FBSyxVQUFVLE1BQU0sR0FBRyxLQUFLLElBQUksQ0FBQztBQUM1RCxZQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3BCLGFBQUcsTUFBTSxLQUFLLE1BQU0sS0FBSyxJQUFJLEtBQUssVUFBVSxDQUFDLElBQUksQ0FBQztBQUFBLFFBQ3BEO0FBQ0E7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBRXBiQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDs7O0FDeEZBLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ2piQSxNQUFNLFNBQWlDO0FBQUEsSUFDckMsS0FBSztBQUFBLElBQ0wsTUFBTTtBQUFBLElBQ04sVUFBVTtBQUFBLElBQ1YsTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLElBQ1AsWUFBWTtBQUFBLElBQ1osT0FBTztBQUFBLElBQ1AsU0FBUztBQUFBLEVBQ1g7QUFFTyxNQUFNLGNBQU4sTUFBa0I7QUFBQSxJQUNmO0FBQUEsSUFDQSxTQUFTO0FBQUEsSUFDVCxhQUFhO0FBQUEsSUFFckIsY0FBYztBQUNaLFdBQUssTUFBTSxZQUFZO0FBQUEsUUFDckIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLE1BQWEsVUFBeUI7QUFDcEMsVUFBSSxLQUFLLE9BQVE7QUFDakIsVUFBSTtBQUNGLGNBQU0sS0FBSyxJQUFJLEtBQUssTUFBTTtBQUMxQixhQUFLLFNBQVM7QUFBQSxNQUNoQixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixVQUFJO0FBQ0YsYUFBSyxJQUFJLE9BQU87QUFDaEIsWUFBSSxDQUFDLEtBQUssWUFBWTtBQUNwQixlQUFLLGFBQWE7QUFDbEIsZUFBSyxJQUFJLFFBQVEsT0FBTyxFQUFFLE1BQU0sTUFBTSxRQUFRLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFBQSxRQUNuRTtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsSUFFTyxRQUFRLE1BQXFCO0FBQ2xDLFVBQUk7QUFDRixhQUFLLElBQUksT0FBTztBQUNoQixhQUFLLElBQUksUUFBUSxNQUFNLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFBQSxNQUN6QyxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGFBQXNCO0FBQzNCLFlBQU0sT0FBTyxLQUFLLElBQUksV0FBVztBQUNqQyxVQUFJLENBQUMsUUFBUSxDQUFDLEtBQUssWUFBWTtBQUM3QixhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSyxJQUFJLFFBQVE7QUFBQSxJQUMxQjtBQUFBLEVBQ0Y7OztBQzlFQSxxQkFBeUI7QUFHekIsTUFBTyx3QkFBUSxhQUFBQzs7O0FDK0JSLE1BQU0sbUJBQU4sY0FBK0Isc0JBQXdCO0FBQUEsSUFDcEQsU0FBcUI7QUFBQSxJQUNyQixPQUFPO0FBQUEsSUFDUCxXQUFXO0FBQUEsSUFDWCxZQUEwQjtBQUFBLElBQzFCLGVBQWU7QUFBQTtBQUFBLElBQ2YsVUFBd0IsQ0FBQztBQUFBLElBQ3pCLGVBQThCLENBQUM7QUFBQSxJQUMvQixnQkFBZ0MsQ0FBQztBQUFBLElBQ2pDLGVBQXFDO0FBQUEsSUFDckMsU0FBdUIsQ0FBQztBQUFBLElBQ3hCLFdBQTJCLENBQUM7QUFBQSxJQUM1QixjQUFjLG9CQUFJLElBQVk7QUFBQSxJQUM5QixlQUFlO0FBQUEsSUFDZixrQkFBa0I7QUFBQSxJQUNsQixzQkFBc0I7QUFBQSxJQUN0QixZQUFZO0FBQUEsSUFDWix1QkFBdUI7QUFBQSxJQUN2QixvQkFBb0I7QUFBQSxJQUNwQixvQkFBb0I7QUFBQSxJQUNwQixXQUFXO0FBQUEsSUFDWCxlQUFlO0FBQUEsSUFFdkIsY0FBYztBQUNaLFlBQU07QUFDTixXQUFLLE1BQU0sT0FBTztBQUFBLElBQ3BCO0FBQUEsSUFFUSxPQUFlO0FBRXJCLFdBQUssV0FBWSxLQUFLLFdBQVcsVUFBVSxlQUFnQjtBQUMzRCxhQUFPLEtBQUssV0FBVztBQUFBLElBQ3pCO0FBQUEsSUFFTyxNQUFNLGdCQUE0QixXQUFpQjtBQUN4RCxXQUFLLFNBQVM7QUFDZCxXQUFLLE9BQU87QUFDWixXQUFLLFdBQVc7QUFDaEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssZUFBZTtBQUNwQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxnQkFBZ0IsQ0FBQztBQUN0QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxZQUFZO0FBQ2pCLFdBQUssdUJBQXVCO0FBQzVCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssV0FBVztBQUNoQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxZQUFZLE1BQU07QUFDdkIsV0FBSyxvQkFBb0I7QUFHekIsV0FBSyxVQUFVLENBQUM7QUFDaEIsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLEtBQUssSUFBSSxJQUFJO0FBQ25CLGdCQUFNLFVBQVUsT0FBTztBQUN2QixlQUFLLFFBQVEsS0FBSztBQUFBLFlBQ2hCO0FBQUEsWUFDQSxLQUFLO0FBQUEsWUFDTCxLQUFLO0FBQUEsWUFDTCxPQUFPLFVBQVUsSUFBSTtBQUFBLFlBQ3JCLE9BQU8sVUFBVSxtQkFBbUI7QUFBQSxZQUNwQyxpQkFBaUIsVUFBVSxvQkFBb0I7QUFBQSxVQUNqRCxDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFFQSxXQUFLLFdBQVcsaUJBQWlCLElBQUksQ0FBQyxPQUFPLEVBQUUsR0FBRyxFQUFFLEVBQUU7QUFDdEQsV0FBSyxTQUFTLGdCQUFnQixJQUFJLENBQUMsT0FBTztBQUFBLFFBQ3hDLElBQUksRUFBRTtBQUFBLFFBQ04sTUFBTSxFQUFFO0FBQUEsUUFDUixVQUFVLEVBQUU7QUFBQSxRQUNaLGtCQUFrQixFQUFFO0FBQUEsUUFDcEIsT0FBTyxFQUFFO0FBQUEsUUFDVCxPQUFPO0FBQUEsUUFDUCxTQUFTO0FBQUEsUUFDVCxjQUFjLENBQUMsRUFBRSxnQkFBZ0I7QUFBQSxRQUNqQyxvQkFBb0IsQ0FBQyxFQUFFLGdCQUFnQjtBQUFBLE1BQ3pDLEVBQUU7QUFFRixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRU8sWUFBa0I7QUFDdkIsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixXQUFLLE1BQU0sU0FBUztBQUNwQixXQUFLLEtBQUssT0FBTyxNQUFNO0FBQUEsSUFDekI7QUFBQSxJQUVPLE9BQU8sS0FBeUI7QUFDckMsVUFBSSxLQUFLLGNBQWMsSUFBSztBQUM1QixXQUFLLFlBQVk7QUFDakIsV0FBSyxLQUFLLE9BQU8sT0FBTztBQUV4QixVQUFJLFFBQVEsVUFBVTtBQUNwQixhQUFLLGNBQWMscUJBQXFCLEtBQUs7QUFDN0MsWUFBSSxLQUFLLGlCQUFpQixHQUFHO0FBQzNCLGVBQUssZUFBZTtBQUNwQixlQUFLLEtBQUssU0FBUyw2RkFBNkY7QUFBQSxRQUNsSDtBQUFBLE1BQ0Y7QUFDQSxXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRU8sZUFBcUI7QUFDMUIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssS0FBSyxPQUFPLE9BQU87QUFDeEIsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxXQUFLLGVBQWUsZ0JBQWdCLElBQUksQ0FBQyxRQUFRO0FBQy9DLGNBQU0sT0FBTyxLQUFLLE9BQU8sS0FBSyxrQkFBa0IsSUFBSSxVQUFVO0FBQzlELGNBQU0sYUFBYSxLQUFLLFNBQVMsSUFBSSxJQUFJLE9BQU8sS0FBSyxLQUFLLElBQUk7QUFDOUQsY0FBTSxZQUFZLEtBQUssTUFBTyxJQUFJLFdBQVcsYUFBYyxFQUFFLElBQUk7QUFDakUsZUFBTztBQUFBLFVBQ0wsSUFBSSxTQUFTLEtBQUssSUFBSSxJQUFJLElBQUksT0FBTyxJQUFJLEtBQUssWUFBWTtBQUFBLFVBQzFELFNBQVMsSUFBSTtBQUFBLFVBQ2IsVUFBVSxJQUFJLFVBQVUsR0FBRztBQUFBLFVBQzNCLFdBQVcsSUFBSTtBQUFBLFVBQ2Y7QUFBQSxVQUNBLG9CQUFvQixJQUFJO0FBQUEsVUFDeEIsYUFBYSxJQUFJO0FBQUEsVUFDakIsaUJBQWlCLElBQUk7QUFBQSxVQUNyQixXQUFXLElBQUk7QUFBQSxVQUNmLGNBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFNBQVMsU0FBaUIsS0FBc0I7QUFDckQsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLGFBQWMsUUFBTztBQUMzRCxZQUFNLFFBQVEsS0FBSyxhQUFhLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxPQUFPO0FBQzVELFVBQUksQ0FBQyxNQUFPLFFBQU87QUFDbkIsWUFBTSxlQUFlLE1BQU0sTUFBTTtBQUNqQyxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQUssWUFBWTtBQUM1QyxVQUFJLGFBQWEsRUFBRyxRQUFPO0FBRTNCLFlBQU0sT0FBTyxLQUFLLE1BQU8sTUFBTSxZQUFZLFlBQWEsR0FBRztBQUMzRCxVQUFJLEtBQUssV0FBVyxNQUFNO0FBQ3hCLGFBQUssS0FBSyxTQUFTLGNBQVMsSUFBSSxhQUFhLFNBQVMsY0FBYyxNQUFNLFFBQVEsR0FBRztBQUNyRixlQUFPO0FBQUEsTUFDVDtBQUVBLFdBQUssWUFBWTtBQUNqQixZQUFNLGdCQUFnQjtBQUV0QixZQUFNLFdBQVcsS0FBSyxjQUFjLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxNQUFNLEVBQUU7QUFDakUsVUFBSSxVQUFVO0FBQ1osaUJBQVMsWUFBWTtBQUNyQixpQkFBUyxZQUFZO0FBQUEsTUFDdkIsT0FBTztBQUNMLGFBQUssY0FBYyxLQUFLO0FBQUEsVUFDdEIsSUFBSSxNQUFNO0FBQUEsVUFDVixTQUFTLE1BQU07QUFBQSxVQUNmLFVBQVUsTUFBTTtBQUFBLFVBQ2hCLFdBQVcsTUFBTTtBQUFBLFVBQ2pCLFVBQVU7QUFBQSxVQUNWLFVBQVU7QUFBQSxVQUNWLG9CQUFvQixNQUFNO0FBQUEsVUFDMUIsYUFBYSxNQUFNO0FBQUEsVUFDbkIsYUFBYSxNQUFNO0FBQUEsVUFDbkIsY0FBYyxNQUFNO0FBQUEsVUFDcEIsZUFBZTtBQUFBLFVBQ2YsWUFBWTtBQUFBLFVBQ1osU0FBUztBQUFBLFFBQ1gsQ0FBQztBQUFBLE1BQ0g7QUFFQSxXQUFLLEtBQUssT0FBTyxNQUFNO0FBQ3ZCLFdBQUssS0FBSyxpQkFBaUI7QUFBQSxRQUN6QixNQUFNO0FBQUEsUUFDTixNQUFNLElBQUksSUFBSSxXQUFNLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBRUQsVUFBSSxLQUFLLGNBQWMsVUFBVSxHQUFHO0FBQ2xDLGFBQUssY0FBYyxtQkFBbUIsSUFBSTtBQUFBLE1BQzVDO0FBRUEsVUFBSSxLQUFLLGlCQUFpQixLQUFLLE1BQU0sWUFBWSxTQUFTO0FBQ3hELGFBQUssS0FBSyxTQUFTLHVCQUF1QixTQUFTLGNBQWMsTUFBTSxRQUFRLG1DQUE4QjtBQUFBLE1BQy9HO0FBRUEsV0FBSyxXQUFXO0FBQ2hCLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxxQkFBcUIsUUFBeUI7QUFDbkQsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLGFBQWMsUUFBTztBQUMzRCxZQUFNLE9BQU8sS0FBSyxRQUFRLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxNQUFNO0FBQ3JELFVBQUksQ0FBQyxLQUFNLFFBQU87QUFFbEIsVUFBSSxLQUFLLFVBQVUsR0FBRztBQUNwQixZQUFJLEtBQUssV0FBVyxtQkFBbUI7QUFDckMsZUFBSyxLQUFLLFNBQVMsY0FBUyxpQkFBaUIsNEJBQTRCO0FBQ3pFLGlCQUFPO0FBQUEsUUFDVDtBQUNBLGFBQUssWUFBWTtBQUNqQixhQUFLLFFBQVE7QUFDYixhQUFLLFFBQVE7QUFDYixhQUFLLGtCQUFrQjtBQUN2QixhQUFLLEtBQUssT0FBTyxVQUFVO0FBQzNCLGFBQUssS0FBSyxpQkFBaUI7QUFBQSxVQUN6QixNQUFNO0FBQUEsVUFDTjtBQUFBLFVBQ0EsTUFBTSxJQUFJLGdCQUFnQjtBQUFBLFVBQzFCLE9BQU87QUFBQSxRQUNULENBQUM7QUFDRCxhQUFLLGNBQWMsVUFBVSxJQUFJO0FBRWpDLFlBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixlQUFLLGVBQWU7QUFDcEIsZUFBSyxLQUFLLFNBQVMsaUdBQTBGO0FBQUEsUUFDL0c7QUFDQSxhQUFLLFdBQVc7QUFDaEIsZUFBTztBQUFBLE1BQ1Q7QUFFQSxVQUFJLEtBQUssVUFBVSxHQUFHO0FBQ3BCLFlBQUksS0FBSyxXQUFXLHFCQUFxQjtBQUN2QyxlQUFLLEtBQUssU0FBUyxjQUFTLG1CQUFtQixzQ0FBc0M7QUFDckYsaUJBQU87QUFBQSxRQUNUO0FBQ0EsYUFBSyxZQUFZO0FBQ2pCLGFBQUssUUFBUTtBQUNiLGFBQUssUUFBUTtBQUNiLGFBQUssa0JBQWtCO0FBQ3ZCLGFBQUssS0FBSyxPQUFPLFVBQVU7QUFDM0IsYUFBSyxLQUFLLGlCQUFpQjtBQUFBLFVBQ3pCLE1BQU07QUFBQSxVQUNOO0FBQUEsVUFDQSxNQUFNLHFCQUFnQixpQkFBaUI7QUFBQSxVQUN2QyxPQUFPO0FBQUEsUUFDVCxDQUFDO0FBQ0QsYUFBSyxXQUFXO0FBQ2hCLGVBQU87QUFBQSxNQUNUO0FBRUEsV0FBSyxLQUFLLFNBQVMsd0RBQXdEO0FBQzNFLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxTQUFTLElBQXNCO0FBQ3BDLFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxhQUFjLFFBQU87QUFDM0QsWUFBTSxRQUFRLEtBQUssT0FBTyxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRTtBQUNqRCxVQUFJLENBQUMsTUFBTyxRQUFPO0FBQ25CLFVBQUksS0FBSyxXQUFXLE1BQU0sT0FBTztBQUMvQixhQUFLLEtBQUssU0FBUyxjQUFTLE1BQU0sS0FBSyxhQUFhLE1BQU0sSUFBSSxRQUFRO0FBQ3RFLGVBQU87QUFBQSxNQUNUO0FBRUEsWUFBTSxrQkFBa0IsTUFBTSxVQUFVLE1BQU07QUFDOUMsV0FBSyxZQUFZLE1BQU07QUFDdkIsWUFBTSxTQUFTO0FBQ2YsWUFBTSxVQUFVLEtBQUssT0FBTyxrQkFBa0IsTUFBTSxTQUFTLE1BQU0sS0FBSztBQUV4RSxXQUFLLEtBQUssT0FBTyxNQUFNO0FBQ3ZCLFdBQUssY0FBYyxxQkFBcUIsS0FBSztBQUM3QyxXQUFLLFdBQVc7QUFDaEIsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLFVBQVUsSUFBYSxVQUFVLE9BQWdCO0FBQ3RELFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxhQUFjLFFBQU87QUFDM0QsWUFBTSxRQUFRLEtBQUssT0FBTyxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRTtBQUNqRCxVQUFJLENBQUMsU0FBUyxNQUFNLFNBQVMsRUFBRyxRQUFPO0FBRXZDLFlBQU0sTUFBTSxVQUFVLE1BQU0sUUFBUTtBQUNwQyxZQUFNLFdBQVcsTUFBTSxNQUFNO0FBQzdCLFlBQU0sWUFBWSxNQUFNLE1BQU07QUFDOUIsWUFBTSxTQUFTLFdBQVc7QUFFMUIsV0FBSyxZQUFZO0FBQ2pCLFlBQU0sU0FBUztBQUNmLFVBQUksTUFBTSxVQUFVLEVBQUcsT0FBTSxVQUFVO0FBRXZDLFdBQUssdUJBQXVCO0FBQzVCLFVBQUksS0FBSyxzQkFBc0IsS0FBSyxpQkFBaUI7QUFDbkQsYUFBSyxrQkFBa0IsS0FBSztBQUFBLE1BQzlCO0FBRUEsV0FBSyxLQUFLLE9BQU8sTUFBTTtBQUN2QixXQUFLO0FBQUEsUUFDSDtBQUFBLFFBQ0EsUUFBUSxHQUFHLFFBQUssTUFBTSxJQUFJLGNBQVMsUUFBUSxLQUFLLFVBQVUsSUFBSSxNQUFNLEVBQUUsU0FBSSxNQUFNO0FBQUEsTUFDbEY7QUFDQSxXQUFLLFdBQVc7QUFDaEIsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLGdCQUFzQjtBQUMzQixVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssYUFBYztBQUdwRCxpQkFBVyxLQUFLLEtBQUssZUFBZTtBQUNsQyxZQUFJLENBQUMsRUFBRSxlQUFlO0FBQ3BCLGdCQUFNLHFCQUFxQixLQUFLLGlCQUFpQixLQUFLLEVBQUUsWUFBWTtBQUNwRSxnQkFBTSxZQUFZLHNCQUFzQixLQUFLLEtBQUssSUFBSSxFQUFFO0FBQ3hELGNBQUksV0FBVztBQUNiLGNBQUUsVUFBVTtBQUNaLGtCQUFNLGlCQUFpQixLQUFLLE1BQU0sRUFBRSxZQUFZLEtBQUssRUFBRSxxQkFBcUIsS0FBSyxLQUFLO0FBQ3RGLGtCQUFNLHFCQUFxQixLQUFLLE1BQU0sRUFBRSxXQUFXLEVBQUUsa0JBQWtCO0FBQ3ZFLGlCQUFLLGVBQWU7QUFBQSxjQUNsQixVQUFVLEVBQUU7QUFBQSxjQUNaLFVBQVUsRUFBRTtBQUFBLGNBQ1osV0FBVyxFQUFFO0FBQUEsY0FDYixVQUFVLEVBQUU7QUFBQSxjQUNaLFVBQVUsRUFBRTtBQUFBLGNBQ1o7QUFBQSxjQUNBO0FBQUEsY0FDQSxpQkFBaUIsRUFBRSxZQUFZLFVBQVUsT0FBTyxFQUFFLFlBQVksU0FBUyxPQUFPO0FBQUEsWUFDaEY7QUFDQSxnQkFBSSxLQUFLLGlCQUFpQixHQUFHO0FBQzNCLG1CQUFLLGVBQWU7QUFBQSxZQUN0QjtBQUNBLGlCQUFLLEtBQUssT0FBTyxPQUFPO0FBQ3hCLGlCQUFLLFdBQVc7QUFDaEI7QUFBQSxVQUNGO0FBQ0EsWUFBRSxnQkFBZ0I7QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLHNCQUFzQjtBQUFBLElBQzdCO0FBQUEsSUFFTyxhQUFhLFFBQW9DO0FBQ3RELFVBQUksQ0FBQyxLQUFLLGFBQWM7QUFDeEIsWUFBTSxXQUFXLEtBQUs7QUFDdEIsWUFBTSxTQUFTLEtBQUssY0FBYyxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sU0FBUyxRQUFRO0FBQ3hFLFdBQUssZUFBZTtBQUVwQixVQUFJLFFBQVE7QUFDVixlQUFPLGdCQUFnQjtBQUN2QixlQUFPLFVBQVU7QUFFakIsWUFBSSxXQUFXLFlBQVk7QUFDekIsaUJBQU8sYUFBYTtBQUNwQixlQUFLLGNBQWMsbUJBQW1CLElBQUk7QUFDMUMsZUFBSyxLQUFLLE9BQU8sTUFBTTtBQUN2QixlQUFLLEtBQUssU0FBUyxHQUFHLE9BQU8sUUFBUSx1REFBdUQ7QUFBQSxRQUM5RixPQUFPO0FBQ0wsZ0JBQU0sT0FBTyxLQUFLLEtBQUssSUFBSSxTQUFTO0FBQ3BDLGNBQUksTUFBTTtBQUVSLGlCQUFLLGdCQUFnQixLQUFLLGNBQWMsT0FBTyxDQUFDLE1BQU0sRUFBRSxPQUFPLE9BQU8sRUFBRTtBQUN4RSxpQkFBSyxLQUFLLE9BQU8sT0FBTztBQUN4QixpQkFBSyxLQUFLLGlCQUFpQjtBQUFBLGNBQ3pCLE1BQU07QUFBQSxjQUNOLE1BQU0sR0FBRyxPQUFPLFFBQVE7QUFBQSxjQUN4QixPQUFPO0FBQUEsWUFDVCxDQUFDO0FBQ0QsaUJBQUssS0FBSyxTQUFTLGFBQWEsT0FBTyxRQUFRLGlDQUE0QixPQUFPLFFBQVEsSUFBSTtBQUM5RixpQkFBSyxjQUFjLG1CQUFtQixJQUFJO0FBQUEsVUFDNUMsT0FBTztBQUNMLGlCQUFLLEtBQUssT0FBTyxNQUFNO0FBQ3ZCLGlCQUFLLEtBQUssU0FBUyxHQUFHLE9BQU8sUUFBUSwyQ0FBMkM7QUFBQSxVQUNsRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVRLHdCQUE4QjtBQUVwQyxZQUFNLGVBQWUsS0FBSyxRQUFRLE9BQU8sQ0FBQyxLQUFLLE1BQU0sTUFBTSxFQUFFLGlCQUFpQixDQUFDO0FBQy9FLFVBQUksZUFBZSxHQUFHO0FBQ3BCLGFBQUssWUFBWTtBQUNqQixhQUFLLHFCQUFxQjtBQUMxQixhQUFLLEtBQUssaUJBQWlCO0FBQUEsVUFDekIsTUFBTTtBQUFBLFVBQ04sTUFBTSxVQUFLLFlBQVk7QUFBQSxVQUN2QixPQUFPO0FBQUEsUUFDVCxDQUFDO0FBQUEsTUFDSDtBQUdBLFVBQUksZ0JBQWdCO0FBQ3BCLFlBQU0sYUFBNkIsQ0FBQztBQUNwQyxpQkFBVyxLQUFLLEtBQUssZUFBZTtBQUNsQyxVQUFFLGVBQWU7QUFDakIsWUFBSSxFQUFFLGVBQWUsR0FBRztBQUN0QixnQkFBTSxPQUFPLEVBQUUsYUFDWCxLQUFLLEVBQUUscUJBQXFCLEtBQUssT0FDakMsRUFBRSxzQkFBc0IsT0FBTyxLQUFLLEtBQUssSUFBSTtBQUNqRCxnQkFBTSxTQUFTLEtBQUssTUFBTSxFQUFFLFdBQVcsSUFBSTtBQUMzQywyQkFBaUI7QUFBQSxRQUNuQixPQUFPO0FBQ0wscUJBQVcsS0FBSyxDQUFDO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQ0EsV0FBSyxnQkFBZ0I7QUFFckIsVUFBSSxnQkFBZ0IsR0FBRztBQUNyQixhQUFLLFlBQVk7QUFDakIsYUFBSyx3QkFBd0I7QUFDN0IsYUFBSyxLQUFLLE9BQU8sTUFBTTtBQUN2QixhQUFLLEtBQUssaUJBQWlCO0FBQUEsVUFDekIsTUFBTTtBQUFBLFVBQ04sTUFBTSxVQUFLLGFBQWE7QUFBQSxVQUN4QixPQUFPO0FBQUEsUUFDVCxDQUFDO0FBQ0QsYUFBSyxjQUFjLFlBQVksS0FBSztBQUVwQyxZQUFJLEtBQUssaUJBQWlCLEdBQUc7QUFDM0IsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFBQSxNQUNGLFdBQVcsS0FBSyxpQkFBaUIsR0FBRztBQUNsQyxhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQUdBLFdBQUssT0FBTyxLQUFLLElBQUksS0FBSyxPQUFPLEdBQUcsS0FBSyxTQUFTLENBQUM7QUFDbkQsWUFBTSxNQUFNLEtBQUssS0FBSyxJQUFJO0FBRzFCLFlBQU0sZ0JBQWdCLEtBQUssdUJBQXVCO0FBQ2xELGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLGNBQU0sTUFBTSxnQkFBZ0IsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUUsRUFBRTtBQUVyRCxjQUFNLFdBQVcsS0FBSyxNQUFNLElBQUksb0JBQW9CLElBQUksS0FBSyxPQUFPLE1BQU07QUFDMUUsVUFBRSxtQkFBbUI7QUFFckIsWUFBSSxPQUFPLElBQUk7QUFDZixZQUFJLElBQUksU0FBUztBQUNmLGlCQUFPLE9BQU8sS0FBSyxLQUFLLElBQUk7QUFBQSxRQUM5QixXQUFXLE9BQU8sS0FBSztBQUNyQixpQkFBTyxLQUFLLE9BQU8sS0FBSyxJQUFJLGNBQWMsT0FBTyxLQUFLLEtBQUssSUFBSTtBQUFBLFFBQ2pFLE9BQU87QUFDTCxpQkFBTyxRQUFRLE9BQU8sS0FBSyxLQUFLLElBQUk7QUFBQSxRQUN0QztBQUNBLFVBQUUsUUFBUSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sV0FBVyxJQUFJLENBQUM7QUFDbEQsVUFBRSxhQUFhLEtBQUssRUFBRSxLQUFLO0FBQzNCLFVBQUUsbUJBQW1CLEtBQUssUUFBUTtBQUFBLE1BQ3BDO0FBRUEsVUFBSSxJQUFJLFNBQVM7QUFDZixhQUFLLGVBQWU7QUFDcEIsY0FBTSxpQkFBaUIsS0FBSyx1QkFBdUI7QUFDbkQsYUFBSyxZQUFZLEtBQUssSUFBSSxHQUFHLGdCQUFnQixjQUFjO0FBQzNELGFBQUssS0FBSyxPQUFPLFlBQVk7QUFDN0IsYUFBSyxjQUFjLHNCQUFzQixJQUFJO0FBQUEsTUFDL0MsV0FBVyxLQUFLLGVBQWUsS0FBSyxPQUFPLENBQUMsS0FBSyxZQUFZLElBQUksb0JBQW9CLEdBQUc7QUFDdEYsYUFBSyxjQUFjLHNCQUFzQixJQUFJO0FBQUEsTUFDL0M7QUFHQSxXQUFLLHFCQUFxQjtBQUUxQixZQUFNLFFBQWtCLENBQUMsR0FBRyxJQUFJLE1BQU0sSUFBSSxJQUFJLElBQUksS0FBSyxJQUFJLFFBQVEsR0FBRztBQUN0RSxVQUFJLGVBQWUsRUFBRyxPQUFNLEtBQUssa0JBQWEsWUFBWSxFQUFFO0FBQzVELFVBQUksZ0JBQWdCLEVBQUcsT0FBTSxLQUFLLG9CQUFlLGFBQWEsRUFBRTtBQUNoRSxXQUFLLG9CQUFvQixNQUFNLEtBQUssVUFBSztBQUN6QyxXQUFLLEtBQUssU0FBUyxLQUFLLGlCQUFpQjtBQUV6QyxVQUFJLElBQUksU0FBUztBQUNmLGFBQUssU0FBUztBQUNkLGFBQUssS0FBSyxPQUFPLFNBQVM7QUFBQSxNQUM1QjtBQUVBLFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFFUSxjQUFjLElBQVksV0FBMEI7QUFDMUQsWUFBTSxRQUFRLEtBQUssU0FBUyxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRTtBQUNuRCxVQUFJLENBQUMsTUFBTztBQUNaLFlBQU0sV0FBVztBQUNqQixVQUFJLGFBQWEsQ0FBQyxLQUFLLFlBQVksSUFBSSxFQUFFLEdBQUc7QUFDMUMsYUFBSyxZQUFZLElBQUksRUFBRTtBQUN2QixhQUFLLEtBQUssaUJBQWlCLEtBQUs7QUFBQSxNQUNsQztBQUFBLElBQ0Y7QUFBQSxJQUVRLHlCQUFpQztBQUN2QyxhQUFPLEtBQUssT0FBTyxPQUFPLENBQUMsS0FBSyxNQUFNLE1BQU0sRUFBRSxRQUFRLEVBQUUsT0FBTyxDQUFDO0FBQUEsSUFDbEU7QUFBQSxJQUVRLHNCQUE4QjtBQUNwQyxhQUFPLEtBQUssUUFBUSxPQUFPLENBQUMsS0FBSyxNQUFNO0FBQ3JDLFlBQUksRUFBRSxVQUFVLEVBQUcsUUFBTyxNQUFNO0FBQ2hDLFlBQUksRUFBRSxVQUFVLEVBQUcsUUFBTyxNQUFNLG9CQUFvQjtBQUNwRCxlQUFPO0FBQUEsTUFDVCxHQUFHLENBQUM7QUFBQSxJQUNOO0FBQUEsSUFFUSxxQkFBNkI7QUFDbkMsYUFBTyxLQUFLLGNBQWMsT0FBTyxDQUFDLEtBQUssTUFBTSxNQUFNLEVBQUUsVUFBVSxDQUFDO0FBQUEsSUFDbEU7QUFBQSxJQUVPLGlCQUF5QjtBQUM5QixZQUFNLFdBQ0osS0FBSyxPQUFPLE9BQU8sQ0FBQyxLQUFLLE1BQU0sTUFBTSxFQUFFLFFBQVEsS0FBSyxJQUFJLEdBQUcsRUFBRSxnQkFBZ0IsR0FBRyxDQUFDLElBQ2pGLEtBQUssT0FBTztBQUNkLGFBQU8sS0FBSyxNQUFNLFdBQVcsRUFBRSxJQUFJO0FBQUEsSUFDckM7QUFBQSxJQUVRLHlCQUFnRztBQUN0RyxZQUFNLFlBQVksS0FBSyxvQkFBb0I7QUFDM0MsWUFBTSxVQUFVLEtBQUssbUJBQW1CO0FBQ3hDLFlBQU0sV0FBVyxLQUFLLHVCQUF1QjtBQUM3QyxZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXLFlBQVksVUFBVSxRQUFRO0FBRXhFLFlBQU0sZUFBZSxLQUFLLFFBQVEsT0FBTyxDQUFDLE1BQU0sRUFBRSxRQUFRLENBQUMsRUFBRTtBQUM3RCxZQUFNLGFBQWEsV0FBVztBQUM5QixZQUFNLGNBQWMsWUFBWTtBQUVoQyxVQUFJLFFBQVE7QUFDWixlQUFTLEtBQUssSUFBSSxJQUFJLGVBQWUsQ0FBQztBQUN0QyxlQUFTLEtBQUssSUFBSSxJQUFJLEtBQUssY0FBYyxTQUFTLEVBQUU7QUFDcEQsVUFBSSxlQUFlLE9BQU8sZUFBZSxLQUFNLFVBQVM7QUFDeEQsVUFBSSxhQUFhLFFBQVEsS0FBSyxlQUFlLElBQUksSUFBSyxVQUFTO0FBQy9ELGNBQVEsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssQ0FBQyxDQUFDO0FBRXJELFlBQU0sUUFDSixTQUFTLEtBQUssZ0JBQWdCLFNBQVMsS0FBSyxhQUFhO0FBQzNELGFBQU8sRUFBRSxPQUFPLE1BQU07QUFBQSxJQUN4QjtBQUFBLElBRU8sY0FBNEI7QUFDakMsWUFBTSxNQUFNLEtBQUssS0FBSyxJQUFJO0FBQzFCLFlBQU0sWUFBWSxLQUFLLG9CQUFvQjtBQUMzQyxZQUFNLFVBQVUsS0FBSyxtQkFBbUI7QUFDeEMsWUFBTSxXQUFXLEtBQUssdUJBQXVCO0FBQzdDLFlBQU0sV0FBVyxLQUFLLE1BQU0sS0FBSyxXQUFXLFlBQVksVUFBVSxRQUFRO0FBQzFFLFlBQU0sY0FBYyxLQUFLLFFBQVEsT0FBTyxDQUFDLEtBQUssTUFBTSxNQUFNLEVBQUUsT0FBTyxDQUFDO0FBQ3BFLFlBQU0sZUFBZSxLQUFLLFFBQVEsT0FBTyxDQUFDLEtBQUssTUFBTSxNQUFNLEVBQUUsaUJBQWlCLENBQUM7QUFDL0UsWUFBTSxNQUFNLEtBQUssdUJBQXVCO0FBRXhDLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsTUFBTSxLQUFLO0FBQUEsUUFDWCxNQUFNLElBQUk7QUFBQSxRQUNWLFFBQVEsSUFBSTtBQUFBLFFBQ1osVUFBVSxJQUFJO0FBQUEsUUFDZCxVQUFVLEtBQUssTUFBTSxLQUFLLFFBQVE7QUFBQSxRQUNsQztBQUFBLFFBQ0EsT0FBTztBQUFBLFFBQ1A7QUFBQSxRQUNBO0FBQUEsUUFDQSxzQkFBc0IsSUFBSTtBQUFBLFFBQzFCLFdBQVcsSUFBSTtBQUFBLFFBQ2YsV0FBVyxLQUFLO0FBQUEsUUFDaEIsY0FBYyxLQUFLO0FBQUEsUUFDbkIsU0FBUyxLQUFLLFFBQVEsSUFBSSxDQUFDLE9BQU8sRUFBRSxHQUFHLEVBQUUsRUFBRTtBQUFBLFFBQzNDLGNBQWMsS0FBSyxhQUFhLElBQUksQ0FBQyxPQUFPLEVBQUUsR0FBRyxFQUFFLEVBQUU7QUFBQSxRQUNyRCxlQUFlLEtBQUssY0FBYyxJQUFJLENBQUMsT0FBTyxFQUFFLEdBQUcsRUFBRSxFQUFFO0FBQUEsUUFDdkQsY0FBYyxLQUFLLGVBQWUsRUFBRSxHQUFHLEtBQUssYUFBYSxJQUFJO0FBQUEsUUFDN0QsUUFBUSxLQUFLLE9BQU8sSUFBSSxDQUFDLE9BQU87QUFBQSxVQUM5QixHQUFHO0FBQUEsVUFDSCxjQUFjLENBQUMsR0FBRyxFQUFFLFlBQVk7QUFBQSxVQUNoQyxvQkFBb0IsQ0FBQyxHQUFHLEVBQUUsa0JBQWtCO0FBQUEsUUFDOUMsRUFBRTtBQUFBLFFBQ0YsYUFBYSxLQUFLLGVBQWU7QUFBQSxRQUNqQyxjQUFjLEtBQUs7QUFBQSxRQUNuQixpQkFBaUIsS0FBSyxNQUFNLEtBQUssZUFBZTtBQUFBLFFBQ2hELFdBQVcsS0FBSyxNQUFNLEtBQUssU0FBUztBQUFBLFFBQ3BDLHNCQUFzQixLQUFLLE1BQU0sS0FBSyxvQkFBb0I7QUFBQSxRQUMxRCxtQkFBbUIsS0FBSyxNQUFNLEtBQUssaUJBQWlCO0FBQUEsUUFDcEQsVUFBVSxLQUFLLFNBQVMsSUFBSSxDQUFDLE9BQU8sRUFBRSxHQUFHLEVBQUUsRUFBRTtBQUFBLFFBQzdDLG1CQUFtQixLQUFLO0FBQUEsTUFDMUI7QUFBQSxJQUNGO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLEtBQUssaUJBQWlCLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDL0M7QUFBQSxFQUNGOzs7QUMzbEJPLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsSUFDQSxhQUE0QjtBQUFBLElBQzVCLHFCQUEwQztBQUFBO0FBQUEsSUFHMUMsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGdCQUFnQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFFekQsZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN4RCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUV4RCxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsb0JBQW9CLFNBQVMsZUFBZSxxQkFBcUI7QUFBQSxJQUNqRSxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxlQUFlLFNBQVMsZUFBZSxzQkFBc0I7QUFBQSxJQUM3RCxrQkFBa0IsU0FBUyxlQUFlLG1CQUFtQjtBQUFBLElBRTdELGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUVoRCxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsV0FBVyxTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFFM0QsWUFBWSxLQUF1QixPQUFvQjtBQUNyRCxXQUFLLE1BQU07QUFDWCxXQUFLLFFBQVE7QUFFYixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLElBQUksR0FBRyxpQkFBaUIsQ0FBQyxTQUFTLEtBQUssT0FBTyxJQUFJLENBQUM7QUFDeEQsV0FBSyxJQUFJLEdBQUcsU0FBUyxDQUFDLFFBQVEsS0FBSyxVQUFVLEdBQUcsQ0FBQztBQUNqRCxXQUFLLElBQUksR0FBRyxpQkFBaUIsQ0FBQyxZQUFZO0FBQ3hDLGFBQUsscUJBQXFCO0FBQzFCLGFBQUssT0FBTyxLQUFLLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDcEMsQ0FBQztBQUNELFdBQUssSUFBSSxHQUFHLE9BQU8sQ0FBQyxTQUFTLEtBQUssTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLElBQ3ZEO0FBQUEsSUFFTyxpQkFBdUI7QUFDNUIsV0FBSyxTQUFTLFdBQVc7QUFDekIsV0FBSyxTQUFTLGNBQWM7QUFBQSxJQUM5QjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVDLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxJQUFJLFVBQVU7QUFBQSxNQUNyQixDQUFDO0FBRUQsV0FBSyxXQUFXLGlCQUFpQixTQUFTLE1BQU07QUFDOUMsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLElBQUksY0FBYztBQUFBLE1BQ3pCLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxjQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsYUFBSyxRQUFRLGNBQWMsUUFBUSxjQUFPO0FBQUEsTUFDNUMsQ0FBQztBQUVELFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLE1BQU07QUFDbkQsYUFBSyxJQUFJLGFBQWE7QUFBQSxNQUN4QixDQUFDO0FBRUQsZUFBUyxpQkFBb0MsV0FBVyxFQUFFLFFBQVEsQ0FBQyxRQUFRO0FBQ3pFLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxlQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGdCQUFNLE1BQU0sSUFBSSxRQUFRO0FBQ3hCLGNBQUksSUFBSyxNQUFLLElBQUksT0FBTyxHQUFHO0FBQUEsUUFDOUIsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUdELFdBQUssY0FBYyxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDbEQsY0FBTSxNQUFPLEVBQUUsT0FBdUIsUUFBMkIsa0JBQWtCO0FBQ25GLFlBQUksQ0FBQyxJQUFLO0FBQ1YsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixjQUFNLFVBQVUsSUFBSSxRQUFRO0FBQzVCLGNBQU0sTUFBTSxPQUFPLElBQUksUUFBUSxRQUFRO0FBQ3ZDLGFBQUssSUFBSSxTQUFTLFNBQVMsR0FBRztBQUFBLE1BQ2hDLENBQUM7QUFHRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsQ0FBQyxNQUFNO0FBQ2hELGNBQU0sTUFBTyxFQUFFLE9BQXVCLFFBQTJCLHFCQUFxQjtBQUN0RixZQUFJLENBQUMsSUFBSztBQUNWLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsY0FBTSxLQUFLLElBQUksUUFBUTtBQUN2QixjQUFNLFNBQVMsSUFBSSxRQUFRO0FBQzNCLFlBQUksV0FBVyxNQUFPLE1BQUssSUFBSSxTQUFTLEVBQUU7QUFBQSxpQkFDakMsV0FBVyxRQUFTLE1BQUssSUFBSSxVQUFVLElBQUksS0FBSztBQUFBLGlCQUNoRCxXQUFXLFVBQVcsTUFBSyxJQUFJLFVBQVUsSUFBSSxJQUFJO0FBQUEsTUFDNUQsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLFVBQVUsS0FBbUI7QUFDbkMsV0FBSyxZQUFZLGNBQWM7QUFDL0IsV0FBSyxZQUFZLFVBQVUsT0FBTyxRQUFRO0FBQzFDLFVBQUksS0FBSyxlQUFlLEtBQU0sUUFBTyxhQUFhLEtBQUssVUFBVTtBQUNqRSxXQUFLLGFBQWEsT0FBTyxXQUFXLE1BQU07QUFDeEMsYUFBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDekMsR0FBRyxJQUFJO0FBQUEsSUFDVDtBQUFBLElBRU8sT0FBTyxNQUEwQjtBQUV0QyxZQUFNLGVBQWUsS0FBSyxXQUFXO0FBQ3JDLFlBQU0sZUFDSixLQUFLLFdBQVcsY0FDaEIsS0FBSyxpQkFBaUIsUUFDdEIsS0FBSyx1QkFBdUI7QUFDOUIsV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLENBQUMsWUFBWTtBQUMxRCxlQUNHLGVBQWUsV0FBVyxHQUN6QixVQUFVLE9BQU8sa0JBQWtCLGdCQUFnQixZQUFZO0FBR25FLFdBQUssWUFBWSxjQUFjLEdBQUcsS0FBSyxNQUFNLElBQUksS0FBSyxJQUFJLFdBQU0sS0FBSyxRQUFRO0FBQzdFLFdBQUssYUFBYSxjQUFjLFVBQUssS0FBSyxTQUFTLGVBQWUsQ0FBQztBQUNuRSxXQUFLLGFBQWEsY0FBYyxVQUFLLEtBQUssU0FBUyxlQUFlLENBQUM7QUFDbkUsV0FBSyxZQUFZLGNBQWMsR0FBRyxLQUFLLFdBQVcsZUFBVSxLQUFLLFlBQVk7QUFFN0UsV0FBSyxTQUFTLGNBQWMsS0FBSztBQUNqQyxXQUFLLFNBQVMsWUFDWixpQkFDQyxLQUFLLGNBQWMsZ0JBQ2hCLHNCQUNBLEtBQUssY0FBYyxhQUNqQixtQkFDQTtBQUVSLFdBQUssUUFBUSxjQUFjLEtBQUssTUFBTSxRQUFRLElBQUksY0FBTztBQUN6RCxXQUFLLFdBQVcsV0FBVyxLQUFLLFdBQVcsYUFBYSxLQUFLLGlCQUFpQjtBQUc5RSxZQUFNLGtCQUNKLEtBQUssV0FBVyxhQUNoQixLQUFLLGlCQUFpQixLQUN0QixLQUFLLGNBQWMsU0FBUztBQUM5QixXQUFLLFdBQVcsVUFBVSxPQUFPLGVBQWUsZUFBZTtBQUcvRCxZQUFNLGFBQWEsS0FBSyxlQUFlLE9BQU8sS0FBSyxpQkFBaUI7QUFDcEUsV0FBSyxjQUFjLFVBQVUsT0FBTyxVQUFVLENBQUMsVUFBVTtBQUd6RCxlQUFTLGlCQUFvQyxXQUFXLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDekUsY0FBTSxXQUFXLElBQUksUUFBUSxRQUFRLEtBQUs7QUFDMUMsWUFBSSxVQUFVLE9BQU8sVUFBVSxRQUFRO0FBQ3ZDLFlBQUksYUFBYSxpQkFBaUIsT0FBTyxRQUFRLENBQUM7QUFBQSxNQUNwRCxDQUFDO0FBQ0QsV0FBSyxjQUFjLFVBQVUsT0FBTyxVQUFVLEtBQUssY0FBYyxVQUFVO0FBQzNFLFdBQUssWUFBWSxVQUFVLE9BQU8sVUFBVSxLQUFLLGNBQWMsUUFBUTtBQUN2RSxXQUFLLGNBQWMsVUFBVSxPQUFPLFVBQVUsS0FBSyxjQUFjLFVBQVU7QUFFM0UsV0FBSyxrQkFBa0IsSUFBSTtBQUMzQixXQUFLLGdCQUFnQixJQUFJO0FBQ3pCLFdBQUssa0JBQWtCLElBQUk7QUFDM0IsV0FBSyxtQkFBbUIsSUFBSTtBQUM1QixXQUFLLGFBQWEsSUFBSTtBQUFBLElBQ3hCO0FBQUEsSUFFUSxrQkFBa0IsTUFBMEI7QUFDbEQsWUFBTSxhQUFhLEtBQUssYUFDckIsSUFBSSxDQUFDLE1BQU07QUFDVixjQUFNLFlBQVksTUFBTSxFQUFFO0FBQzFCLGNBQU0sVUFDSixFQUFFLGNBQWMsUUFDWixhQUNBLEVBQUUsY0FBYyxXQUNkLGFBQ0E7QUFDUixjQUFNLFlBQVksS0FBSyxpQkFBaUIsS0FBSyxFQUFFLFlBQVksVUFBVSxtQkFBbUI7QUFDeEYsY0FBTSxlQUFlLENBQUMsSUFBSSxJQUFJLEdBQUcsRUFDOUIsSUFBSSxDQUFDLFFBQVE7QUFDWixnQkFBTSxPQUFPLEtBQUssTUFBTyxFQUFFLFlBQVksTUFBTyxHQUFHO0FBQ2pELGdCQUFNLFdBQVcsTUFBTSxhQUFhLEtBQUssV0FBVyxRQUFRLEtBQUssaUJBQWlCO0FBQ2xGLGlCQUFPLDRDQUE0QyxFQUFFLEVBQUUscUJBQXFCLEdBQUcsS0FDN0UsV0FBVyxhQUFhLEVBQzFCLElBQUksR0FBRyxZQUFPLElBQUk7QUFBQSxRQUNwQixDQUFDLEVBQ0EsS0FBSyxFQUFFO0FBRVYsZUFBTztBQUFBLG9DQUNxQixTQUFTO0FBQUE7QUFBQTtBQUFBLDBDQUdILEVBQUUsUUFBUTtBQUFBLHdDQUNaLEVBQUUsU0FBUztBQUFBO0FBQUEsc0NBRWIsT0FBTyxLQUFLLEVBQUUsU0FBUztBQUFBO0FBQUE7QUFBQSw4Q0FHZixLQUFLLE9BQU8sRUFBRSxxQkFBcUIsS0FBSyxHQUFHLENBQUM7QUFBQSw0Q0FDOUMsS0FBSyxNQUFNLEVBQUUsY0FBYyxHQUFHLENBQUM7QUFBQSxnQkFDM0QsRUFBRSxlQUFlLElBQUksd0JBQXdCLEVBQUUsWUFBWSxzQkFBc0IsRUFBRTtBQUFBO0FBQUEscUNBRTlELFlBQVk7QUFBQTtBQUFBO0FBQUEsTUFHM0MsQ0FBQyxFQUNBLEtBQUssRUFBRTtBQUVWLFlBQU0sYUFDSixLQUFLLGNBQWMsV0FBVyxJQUMxQiwwR0FDQSxLQUFLLGNBQ0Y7QUFBQSxRQUNDLENBQUMsTUFBTTtBQUFBO0FBQUE7QUFBQSw0QkFHTyxFQUFFLFFBQVEsY0FBYyxFQUFFLFFBQVE7QUFBQSwwQ0FDcEIsRUFBRSxTQUFTLDBCQUFnQixFQUFFLFFBQVE7QUFBQTtBQUFBLHdDQUV2QyxFQUFFLFVBQVUsY0FBYyxVQUFVO0FBQUEsb0JBQ3hELEVBQUUsVUFBVSxxQkFBZ0IsUUFBUTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BSTVDLEVBQ0MsS0FBSyxFQUFFO0FBRWhCLFdBQUssY0FBYyxZQUFZO0FBQUE7QUFBQSxxQ0FFRSxLQUFLLElBQUk7QUFBQTtBQUFBO0FBQUEsUUFHdEMsVUFBVTtBQUFBO0FBQUEscUNBRW1CLEtBQUssY0FBYyxNQUFNO0FBQUE7QUFBQSxRQUV0RCxVQUFVO0FBQUE7QUFBQSxJQUVoQjtBQUFBLElBRVEsZ0JBQWdCLE1BQTBCO0FBQ2hELFlBQU0sUUFBUSxLQUFLO0FBQ25CLFlBQU0sWUFDSixLQUFLLGVBQ0QsZ0JBQ0EsU0FBUyxNQUNQLGlCQUNBLFNBQVMsTUFDUCxrQkFDQTtBQUNWLFlBQU0sYUFBYSxLQUFLLGVBQ3BCLHFFQUNBLFNBQVMsTUFDUCxvQ0FBNkIsTUFBTSxRQUFRLENBQUMsQ0FBQyx1REFDN0MsU0FBUyxNQUNQLDhDQUFvQyxNQUFNLFFBQVEsQ0FBQyxDQUFDLDRCQUNwRCxrQ0FBNkIsTUFBTSxRQUFRLENBQUMsQ0FBQztBQUdyRCxZQUFNLFdBQVcsS0FBSyxPQUFPLENBQUM7QUFDOUIsWUFBTSxXQUFXLEtBQUssbUJBQW1CLFNBQVMsY0FBYyxTQUFTLGtCQUFrQjtBQUUzRixZQUFNLFlBQVksS0FBSyxPQUNwQixJQUFJLENBQUMsTUFBTTtBQUNWLGNBQU0sWUFBWSxFQUFFLFFBQVEsS0FBSyxJQUFJLEdBQUcsRUFBRSxnQkFBZ0IsR0FBRyxRQUFRLENBQUM7QUFDdEUsY0FBTSxTQUFTLEtBQUssWUFBWSxFQUFFLFNBQVMsS0FBSyxpQkFBaUI7QUFDakUsY0FBTSxVQUFVLEVBQUUsUUFBUSxLQUFLLEtBQUssaUJBQWlCO0FBQ3JELGNBQU0sTUFBTSxFQUFFLFFBQVEsS0FBSyxFQUFFLFFBQVEsRUFBRSxXQUFXLEVBQUUsUUFBUTtBQUU1RCxlQUFPO0FBQUE7QUFBQTtBQUFBO0FBQUEsMENBSTJCLEVBQUUsSUFBSTtBQUFBLHdDQUNSLEVBQUUsUUFBUTtBQUFBO0FBQUEsc0NBRVosT0FBTyxRQUFRLEtBQUssTUFBTSxjQUFjLE9BQU8sUUFBUSxLQUFLLE1BQU0sYUFBYSxVQUFVO0FBQUEsa0JBQzdHLFFBQVE7QUFBQTtBQUFBO0FBQUE7QUFBQSx5REFJMEIsRUFBRSxLQUFLO0FBQUEsOERBQ0YsRUFBRSxnQkFBZ0I7QUFBQSxrREFDekIsRUFBRSxLQUFLLFlBQ3pDLEVBQUUsUUFBUSxJQUFJLEtBQUssT0FBTyxJQUFJLE1BQU0sRUFBRSxTQUFJLEdBQUcsTUFBTSxFQUNyRDtBQUFBO0FBQUE7QUFBQSw2REFHK0MsRUFBRSxFQUFFLDZCQUNqRCxTQUFTLEtBQUssVUFDaEIsaUJBQVksRUFBRSxLQUFLO0FBQUEsMkRBQzBCLEVBQUUsRUFBRSwrQkFDL0MsVUFBVSxLQUFLLFVBQ2pCO0FBQUEsMERBQzRDLEVBQUUsRUFBRSxpQ0FDOUMsVUFBVSxLQUFLLFVBQ2pCO0FBQUE7QUFBQTtBQUFBO0FBQUEsTUFJUixDQUFDLEVBQ0EsS0FBSyxFQUFFO0FBRVYsV0FBSyxZQUFZLFlBQVk7QUFBQSxrQ0FDQyxTQUFTLEtBQUssVUFBVTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVNoRCxRQUFRO0FBQUE7QUFBQSxRQUVWLFNBQVM7QUFBQTtBQUFBLElBRWY7QUFBQSxJQUVRLG1CQUFtQixRQUFrQixjQUFnQztBQUMzRSxZQUFNLElBQUk7QUFDVixZQUFNLElBQUk7QUFDVixZQUFNLE9BQU87QUFDYixZQUFNLE9BQU87QUFDYixZQUFNLE9BQU87QUFDYixZQUFNLE9BQU87QUFDYixZQUFNLFFBQVEsSUFBSSxPQUFPO0FBQ3pCLFlBQU0sUUFBUSxJQUFJLE9BQU87QUFFekIsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLEdBQUcsUUFBUSxHQUFHLFlBQVksSUFBSTtBQUMzRCxZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsT0FBTyxNQUFNO0FBRXZDLFlBQU0sV0FBVyxDQUFDLFFBQ2hCLElBQ0csSUFBSSxDQUFDLEdBQUcsTUFBTTtBQUNiLGNBQU0sSUFBSSxPQUFRLEtBQUssUUFBUSxLQUFNO0FBQ3JDLGNBQU0sSUFBSSxPQUFPLFFBQVMsSUFBSSxTQUFVO0FBQ3hDLGVBQU8sR0FBRyxFQUFFLFFBQVEsQ0FBQyxDQUFDLElBQUksRUFBRSxRQUFRLENBQUMsQ0FBQztBQUFBLE1BQ3hDLENBQUMsRUFDQSxLQUFLLEdBQUc7QUFFYixZQUFNLFdBQVcsT0FBTyxXQUFXLElBQUksR0FBRyxJQUFJLElBQUksT0FBTyxRQUFTLE9BQU8sQ0FBQyxJQUFJLFNBQVUsS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLE9BQU8sUUFBUyxPQUFPLENBQUMsSUFBSSxTQUFVLEtBQUssS0FBSyxTQUFTLE1BQU07QUFDNUssWUFBTSxVQUFVLGFBQWEsV0FBVyxJQUFJLEdBQUcsSUFBSSxJQUFJLE9BQU8sUUFBUyxhQUFhLENBQUMsSUFBSSxTQUFVLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxPQUFPLFFBQVMsYUFBYSxDQUFDLElBQUksU0FBVSxLQUFLLEtBQUssU0FBUyxZQUFZO0FBRW5NLGFBQU87QUFBQSw0Q0FDaUMsQ0FBQyxJQUFJLENBQUM7QUFBQSxvQkFDOUIsSUFBSSxTQUFTLElBQUksU0FBUyxJQUFJLFNBQVMsSUFBSSxJQUFJO0FBQUEsb0JBQy9DLElBQUksU0FBUyxJQUFJLElBQUksU0FBUyxJQUFJLElBQUksU0FBUyxJQUFJLElBQUk7QUFBQSx5QkFDbEQsT0FBTyxDQUFDLDRFQUF1RSxLQUFLLE1BQU0sTUFBTSxDQUFDO0FBQUEseUJBQ2pHLElBQUksSUFBSTtBQUFBLG1CQUNkLElBQUksUUFBUSxJQUFJLENBQUM7QUFBQSxtQkFDakIsSUFBSSxFQUFFLFFBQVEsSUFBSSxDQUFDO0FBQUEsaUdBQzJELE9BQU87QUFBQSw0RUFDNUIsUUFBUTtBQUFBO0FBQUE7QUFBQSxJQUdsRjtBQUFBLElBRVEsa0JBQWtCLE1BQTBCO0FBQ2xELFlBQU0sZ0JBQWdCLEtBQUssU0FBUyxPQUFPLENBQUMsTUFBTSxFQUFFLFFBQVEsRUFBRTtBQUM5RCxZQUFNLFdBQVcsS0FBSyxTQUNuQjtBQUFBLFFBQ0MsQ0FBQyxNQUFNO0FBQUEsbUNBQ29CLEVBQUUsV0FBVyxhQUFhLEVBQUU7QUFBQTtBQUFBLG9CQUUzQyxFQUFFLElBQUk7QUFBQSxvQ0FDVSxFQUFFLFdBQVcsYUFBYSxVQUFVLEtBQUssRUFBRSxXQUFXLFlBQVksT0FBTztBQUFBO0FBQUEscUNBRXhFLEVBQUUsUUFBUTtBQUFBLHVEQUNRLEVBQUUsU0FBUztBQUFBO0FBQUE7QUFBQSxNQUc1RCxFQUNDLEtBQUssRUFBRTtBQUVWLFdBQUssY0FBYyxZQUFZO0FBQUE7QUFBQTtBQUFBLGlDQUdGLGFBQWEsSUFBSSxLQUFLLFNBQVMsTUFBTTtBQUFBO0FBQUEsUUFFOUQsUUFBUTtBQUFBO0FBQUEsSUFFZDtBQUFBLElBRVEsbUJBQW1CLE1BQTBCO0FBQ25ELFlBQU0sT0FDSixLQUFLLFdBQVcsYUFDaEIsS0FBSyxnQkFBZ0IsS0FDckIsS0FBSyxnQkFBZ0IsS0FDckIsS0FBSyxpQkFBaUIsUUFDdEIsS0FBSyx1QkFBdUI7QUFFOUIsV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLENBQUMsSUFBSTtBQUNsRCxVQUFJLENBQUMsS0FBTTtBQUVYLFlBQU0sV0FBVyxlQUFlLEtBQUssQ0FBQyxNQUFNLEVBQUUsU0FBUyxLQUFLLFlBQVk7QUFDeEUsVUFBSSxDQUFDLFNBQVU7QUFFZixXQUFLLGtCQUFrQixjQUFjLFNBQVMsU0FBUyxJQUFJO0FBQzNELFdBQUssY0FBYyxjQUFjLFNBQVM7QUFDMUMsV0FBSyxhQUFhLGNBQWMsU0FBUztBQUN6QyxXQUFLLGFBQWEsY0FBYyxTQUFTO0FBQUEsSUFDM0M7QUFBQSxJQUVRLGFBQWEsTUFBMEI7QUFFN0MsVUFBSSxLQUFLLFdBQVcsWUFBWTtBQUM5QixhQUFLLGNBQWMsVUFBVSxPQUFPLFFBQVE7QUFDNUMsYUFBSyxvQkFBb0IsSUFBSTtBQUM3QjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssY0FBYztBQUNyQixhQUFLLGNBQWMsVUFBVSxPQUFPLFFBQVE7QUFDNUMsY0FBTSxJQUFJLEtBQUs7QUFDZixhQUFLLFVBQVUsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsdUNBS00sRUFBRSxRQUFRO0FBQUE7QUFBQTtBQUFBO0FBQUEseUJBSXhCLEVBQUUsUUFBUSwyQkFBc0IsRUFBRSxRQUFRLFlBQVksRUFBRSxTQUFTO0FBQUE7QUFBQTtBQUFBO0FBQUEsNElBSTZDLEVBQUUsY0FBYywwREFBcUQsRUFBRSxrQkFBa0Isc0NBQWlDLEtBQUssTUFBTSxFQUFFLGtCQUFrQixHQUFHLENBQUM7QUFBQTtBQUFBO0FBQUE7QUFBQSx5Q0FJaFEsRUFBRSxjQUFjO0FBQUE7QUFBQTtBQUFBLDhCQUd0QixLQUFLLE1BQU0sRUFBRSxrQkFBa0IsR0FBRyxDQUFDO0FBQUE7QUFBQTtBQUFBO0FBSzNELGlCQUFTLGVBQWUsb0JBQW9CLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUM3RSxlQUFLLElBQUksYUFBYSxVQUFVO0FBQUEsUUFDbEMsQ0FBQztBQUNELGlCQUFTLGVBQWUsaUJBQWlCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUMxRSxlQUFLLElBQUksYUFBYSxPQUFPO0FBQUEsUUFDL0IsQ0FBQztBQUNEO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxvQkFBb0I7QUFDM0IsYUFBSyxjQUFjLFVBQVUsT0FBTyxRQUFRO0FBQzVDLGNBQU0sSUFBSSxLQUFLO0FBQ2YsYUFBSyxVQUFVLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLHVDQUtNLEVBQUUsSUFBSTtBQUFBO0FBQUE7QUFBQSxnQ0FHYixFQUFFLFFBQVE7QUFBQTtBQUFBLG9EQUVVLEVBQUUsU0FBUztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFNekQsaUJBQVMsZUFBZSxtQkFBbUIsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVFLGVBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsZUFBSyxxQkFBcUI7QUFDMUIsZUFBSyxPQUFPLEtBQUssSUFBSSxZQUFZLENBQUM7QUFBQSxRQUNwQyxDQUFDO0FBQ0Q7QUFBQSxNQUNGO0FBRUEsV0FBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQUEsSUFDM0M7QUFBQSxJQUVRLG9CQUFvQixNQUEwQjtBQUNwRCxZQUFNLFFBQ0osS0FBSyxZQUFZLFFBQVEsS0FBSyxhQUFhLE1BQ3ZDLCtCQUNBLEtBQUssWUFBWSxPQUNmLHVDQUNBLEtBQUssWUFBWSxPQUNmLDJDQUNBO0FBRVYsWUFBTSxnQkFDSixLQUFLLGNBQWMsSUFDZixvR0FDQSxrQkFBYSxLQUFLLFNBQVM7QUFFakMsV0FBSyxVQUFVLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLG1DQVFJLEtBQUs7QUFBQTtBQUFBO0FBQUE7QUFBQSxnREFJRyxLQUFLLFNBQVMsZUFBZSxDQUFDO0FBQUE7QUFBQTtBQUFBO0FBQUEseUNBSWhDLEtBQUssV0FBVztBQUFBO0FBQUE7QUFBQTtBQUFBLGdEQUlkLEtBQUsscUJBQXFCLGVBQWUsQ0FBQztBQUFBO0FBQUE7QUFBQTtBQUFBLGdEQUkxQyxLQUFLLFVBQVUsZUFBZSxDQUFDO0FBQUE7QUFBQTtBQUFBLDhCQUc1QyxhQUFhO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFTdkMsZUFBUyxlQUFlLGdCQUFnQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDekUsYUFBSyxxQkFBcUI7QUFDMUIsYUFBSyxNQUFNLFFBQVEsTUFBTTtBQUN6QixhQUFLLElBQUksTUFBTSxTQUFTO0FBQUEsTUFDMUIsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGOzs7QVI1aEJBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLFVBQUk7QUFDRixjQUFNLFNBQVMsTUFBTTtBQUFBLE1BQ3ZCLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLFlBQVk7QUFDOUIsU0FBSyxNQUFNLFFBQVE7QUFFbkIsVUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLFVBQU0sS0FBSyxJQUFJLFlBQVksS0FBSyxLQUFLO0FBQ3JDLFVBQU0sV0FBVyxJQUFJLFNBQVM7QUFDOUIsYUFBUyxlQUFlLEtBQUssTUFBTTtBQUNqQyxTQUFHLGVBQWU7QUFBQSxJQUNwQixDQUFDO0FBRUQsVUFBTSxPQUFPLFNBQVMsZUFBZSxhQUFhO0FBQ2xELFVBQU0sYUFBYSxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLE1BQ2pDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLGVBQWUsT0FBTyxVQUFVO0FBQUEsTUFDMUQsUUFBUSxLQUFLLElBQUksS0FBSyxLQUFLLGdCQUFnQixPQUFPLFdBQVc7QUFBQSxNQUM3RCxpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFFBQVE7QUFBQSxJQUNsQixDQUFDO0FBR0QsZUFBVyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxPQUFPO0FBQzlELFNBQUcsZUFBZTtBQUFBLElBQ3BCLENBQUM7QUFHRCxXQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxZQUFNLE9BQU8sSUFBSSxZQUFZO0FBQzdCLFVBQUksRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDbEMsY0FBTSxXQUFXO0FBQ2pCLFdBQUcsT0FBTyxJQUFJO0FBQ2Q7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLFdBQVcsWUFBWSxFQUFFLFFBQVEsV0FBVyxFQUFFLFFBQVEsTUFBTTtBQUNuRSxjQUFNLGtCQUFrQjtBQUN4QixZQUFJLFVBQVU7QUFDZDtBQUFBLE1BQ0Y7QUFDQSxVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssYUFBYztBQUNwRCxVQUFJLEVBQUUsUUFBUSxJQUFLLEtBQUksT0FBTyxVQUFVO0FBQUEsZUFDL0IsRUFBRSxRQUFRLElBQUssS0FBSSxPQUFPLFFBQVE7QUFBQSxlQUNsQyxFQUFFLFFBQVEsSUFBSyxLQUFJLE9BQU8sVUFBVTtBQUFBLElBQy9DLENBQUM7QUFHRCxPQUFHLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFHM0IsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLElBQUksUUFBUTtBQUNWLGNBQU0sSUFBSSxJQUFJLFlBQVk7QUFDMUIsZUFBTztBQUFBLFVBQ0wsUUFBUSxFQUFFO0FBQUEsVUFDVixPQUFPLEVBQUU7QUFBQSxVQUNULE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxZQUNOLFVBQVUsRUFBRTtBQUFBLFlBQ1osVUFBVSxFQUFFO0FBQUEsWUFDWixhQUFhLEVBQUU7QUFBQSxZQUNmLE1BQU0sRUFBRTtBQUFBLFlBQ1IsTUFBTSxFQUFFO0FBQUEsWUFDUixjQUFjLEVBQUU7QUFBQSxVQUNsQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxRQUFRLFdBQVcsTUFBTSxTQUFTLFVBQVU7QUFDbEQsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFPLE9BQU8sSUFBSSxPQUFPLEtBQUs7QUFBQSxRQUNoQztBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixtQkFBVyxNQUFNLE1BQU0sVUFBVTtBQUFBLE1BQ25DO0FBQUEsTUFDQSxTQUFTO0FBQ1AsbUJBQVcsTUFBTSxPQUFPLFVBQVU7QUFBQSxNQUNwQztBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxnQkFBZ0I7QUFDZCxZQUFJLGNBQWM7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsU0FBUyxTQUFTLEtBQUs7QUFDckIsZUFBTyxJQUFJLFNBQVMsU0FBUyxHQUFHO0FBQUEsTUFDbEM7QUFBQSxNQUNBLHFCQUFxQixRQUFRO0FBQzNCLGVBQU8sSUFBSSxxQkFBcUIsTUFBTTtBQUFBLE1BQ3hDO0FBQUEsTUFDQSxTQUFTLElBQUk7QUFDWCxlQUFPLElBQUksU0FBUyxFQUFFO0FBQUEsTUFDeEI7QUFBQSxNQUNBLFVBQVUsSUFBSSxNQUFNLE9BQU87QUFDekIsZUFBTyxJQUFJLFVBQVUsSUFBSSxHQUFHO0FBQUEsTUFDOUI7QUFBQSxNQUNBLGFBQWEsUUFBUTtBQUNuQixZQUFJLGFBQWEsTUFBTTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxVQUFVO0FBQ1IsWUFBSSxNQUFNLFNBQVM7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
