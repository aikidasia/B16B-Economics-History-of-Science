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

  // ../tmp/pf-build-phaser-shim-DelM3d/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-DelM3d/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/ExpeditionScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/curriculum.ts
  var CONCEPTS = {
    variation: {
      id: "variation",
      title: "Trait Variation",
      shortDef: "Natural differences among individuals of the same species.",
      explanation: "Look closely at the island finches: even within one population, some birds naturally hatch with slender, shallow beaks while others have thicker, deeper beaks. No two individuals are identical!",
      realWorldTool: "Field Tool \u2014 Brass Vernier Calipers: 19th-century naturalists and modern wildlife biologists both use precision calipers to measure beak depth down to 0.1 millimeters."
    },
    selection_pressure: {
      id: "selection_pressure",
      title: "Environmental Pressure & Drought",
      shortDef: "When conditions change, certain traits suddenly become survival advantages.",
      explanation: "During a severe drought, delicate soft-seed bushes wither away. Only tough, hard-shelled seeds remain! Shallow-beaked finches struggle to crack them, while deep-beaked finches can crush the hard shells and survive.",
      realWorldTool: "Field Tool \u2014 Botanical Hardness Log: Ecologists track food availability and seed shell strength (in Newtons) across wet and dry years to see why survival rates shift."
    },
    heritability: {
      id: "heritability",
      title: "Heritability & Descent with Modification",
      shortDef: "Survivors pass their helpful traits down to the next generation.",
      explanation: "Because beak depth is inherited from parents, the deep-beaked finches that survived the drought raise chicks with deeper beaks too! Over generations, the whole population shifts: Variation + Heritability + Selection = Evolution.",
      realWorldTool: "Field Tool \u2014 Population Histogram: Plotting measurements across generations in your Field Journal proves mathematically that the population average changed."
    },
    biogeography: {
      id: "biogeography",
      title: "Biogeography",
      shortDef: "The study of where plants and animals live across Earth \u2014 and why.",
      explanation: "Welcome to the Malay Archipelago! Even though these tropical islands have nearly identical rainforest climates, the wildlife on the western islands looks completely different from the wildlife on the eastern islands.",
      realWorldTool: "Field Tool \u2014 Nautical Specimen Ledger: Mapping exactly which island each animal inhabits reveals invisible natural borders across the globe."
    },
    wallace_line: {
      id: "wallace_line",
      title: "The Wallace Line",
      shortDef: "A deep-ocean trench that kept Asian and Australian animals separate for millions of years.",
      explanation: "During past Ice Ages, sea levels dropped and shallow seafloors became land bridges connecting western islands to Asia and eastern islands to Australia. Only the abyssal deep-ocean trench stayed flooded \u2014 blocking land animals from crossing!",
      realWorldTool: "Field Tool \u2014 Bathymetric Depth Chart: Today, oceanographers use sonar depth maps (bathymetry) just like 19th-century sounding lines to locate underwater trenches."
    }
  };
  var MALAY_SPECIES = [
    {
      id: "tiger",
      name: "Sumatran Tiger",
      islandName: "West Isle \xB7 Sunda Forest",
      spriteKey: "fauna_tiger",
      realm: "asian",
      clue: "A large placental big cat related to mainland Bengal and Indochinese tigers.",
      fact: "Tigers walked across Ice Age land bridges from mainland Asia onto Sumatra, Java, and Bali \u2014 but never crossed the deep Lombok Strait!",
      x: 280,
      y: 310
    },
    {
      id: "hornbill",
      name: "Rhinoceros Hornbill",
      islandName: "West Isle \xB7 Borneo Canopy",
      spriteKey: "fauna_hornbill",
      realm: "asian",
      clue: "A giant rainforest fruit-eater with a curved casque, native to Southeast Asian jungles.",
      fact: "Even strong-flying Asian forest birds rarely cross wide open-ocean trenches, keeping their range on the western Sunda shelf.",
      x: 340,
      y: 590
    },
    {
      id: "macaque",
      name: "Long-Tailed Macaque",
      islandName: "West Isle \xB7 Bali Coast",
      spriteKey: "fauna_macaque",
      realm: "asian",
      clue: "An Old World placental monkey closely related to mainland Asian primates.",
      fact: "Placental mammals like monkeys, deer, and wild cats dominate the western islands connected to the Asian continental shelf.",
      x: 410,
      y: 830
    },
    {
      id: "cockatoo",
      name: "Sulphur-Crested Cockatoo",
      islandName: "East Isle \xB7 Lombok Ridge",
      spriteKey: "fauna_cockatoo",
      realm: "australian",
      clue: "A crest-raising parrot belonging to the Australian & New Guinea cockatoo family.",
      fact: "Just 20 miles east across the deep trench from Bali, cockatoos replace Asian woodpeckers and barbets!",
      x: 980,
      y: 300
    },
    {
      id: "kangaroo",
      name: "Tree Kangaroo",
      islandName: "East Isle \xB7 Sulawesi Woods",
      spriteKey: "fauna_kangaroo",
      realm: "australian",
      clue: "A pouch-bearing marsupial adapted to climbing rainforest canopies.",
      fact: "Marsupials evolved in isolation on the Australian continent and nearby eastern islands, never reaching mainland Asia.",
      x: 1050,
      y: 580
    },
    {
      id: "paradise",
      name: "Bird-of-Paradise",
      islandName: "East Isle \xB7 Aru Canopy",
      spriteKey: "fauna_paradise",
      realm: "australian",
      clue: "Famous for dazzling golden courtship plumes found only in the Australasian region.",
      fact: "Isolated eastern islands allowed birds-of-paradise to evolve spectacular display feathers found nowhere on the Asian shelf.",
      x: 960,
      y: 840
    }
  ];
  function getTutorialCopy(step, isTouch) {
    const moveHint = isTouch ? "Tap anywhere on the island to walk" : "Use WASD / Arrow Keys or Click to walk";
    const inspectHint = isTouch ? "Tap a finch" : "Click a finch (or press Space near one)";
    const sailHint = isTouch ? "Tap the sea to sail your brigantine" : "Use WASD / Arrows or Click the sea to sail";
    switch (step) {
      case 0:
        return {
          badge: "Step 1 of 6 \xB7 Island Exploration",
          text: `Welcome, Field Naturalist! ${moveHint} and observe the Galapagos finches.`
        };
      case 1:
        return {
          badge: "Step 2 of 6 \xB7 Brass Caliper Measurement",
          text: `${inspectHint} to measure its beak depth in millimeters and sketch it in your journal.`
        };
      case 2:
        return {
          badge: "Step 3 of 6 \xB7 Map Seeds & Variation",
          text: "Measure 3 finches and inspect a Soft-Seed Bush and a Hard-Seed Cactus to record the Wet Season."
        };
      case 3:
        return {
          badge: "Step 4 of 6 \xB7 Drought Selection Test",
          text: "Drought has arrived! Soft seeds have withered. Measure 3 surviving finches to see how beak depth shifts."
        };
      case 4:
        return {
          badge: "Step 5 of 6 \xB7 Verify Heritability",
          text: "Generation 3 chicks inherited deeper beaks! Measure 2 finches, then open your Field Journal to verify Evolution."
        };
      case 5:
        return {
          badge: "Step 6 of 6 \xB7 Malay Archipelago & Wallace Line",
          text: `${sailHint}. Observe Asian fauna (West) and Australian fauna (East), then plot the Wallace Line along the deep trench!`
        };
      default:
        return null;
    }
  }

  // src/scenes/ExpeditionScene.ts
  var WORLD_W = 1400;
  var WORLD_H = 1050;
  var ISLAND_CX = 700;
  var ISLAND_CY = 525;
  var ISLAND_RX = 470;
  var ISLAND_RY = 340;
  var ExpeditionScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    screenMode = "title";
    expedition = "galapagos";
    season = "wet";
    generation = 1;
    plottingWallace = false;
    wallaceLinePlotted = false;
    pausedForModal = false;
    finches = [];
    bushes = [];
    faunaActors = [];
    buoys = [];
    linkedTrenchBuoys = [];
    oceanTile;
    worldGroup;
    seasonOverlay;
    wallaceGraphics;
    wakeGraphics;
    playerSprite;
    playerCompass;
    targetMarker;
    promptText;
    moveTarget = null;
    pendingInspect = null;
    wakePoints = [];
    dustMotes = [];
    cursors;
    keysWASD;
    elapsedTime = 0;
    hasMovedOnce = false;
    resizeHandler;
    constructor() {
      super({ key: "ExpeditionScene" });
    }
    preload() {
      this.load.image("ocean_tile", "assets/backgrounds/ocean_tile.png");
      this.load.image("island_grass", "assets/backgrounds/island_grass_tile.png");
      this.load.image("naturalist", "assets/sprites/naturalist.png");
      this.load.image("ship", "assets/sprites/ship.png");
      this.load.image("finch_shallow", "assets/sprites/finch_shallow.png");
      this.load.image("finch_medium", "assets/sprites/finch_medium.png");
      this.load.image("finch_deep", "assets/sprites/finch_deep.png");
      this.load.image("bush_soft", "assets/sprites/bush_soft.png");
      this.load.image("bush_hard", "assets/sprites/bush_hard.png");
      this.load.image("fauna_tiger", "assets/sprites/fauna_tiger.png");
      this.load.image("fauna_hornbill", "assets/sprites/fauna_hornbill.png");
      this.load.image("fauna_macaque", "assets/sprites/fauna_macaque.png");
      this.load.image("fauna_cockatoo", "assets/sprites/fauna_cockatoo.png");
      this.load.image("fauna_kangaroo", "assets/sprites/fauna_kangaroo.png");
      this.load.image("fauna_paradise", "assets/sprites/fauna_paradise.png");
    }
    create() {
      this.finches = [];
      this.bushes = [];
      this.faunaActors = [];
      this.buoys = [];
      this.linkedTrenchBuoys = [];
      this.wakePoints = [];
      this.dustMotes = [];
      this.moveTarget = null;
      this.pendingInspect = null;
      this.elapsedTime = 0;
      this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
      if (!this.textures.exists("island_grass_oval")) {
        const srcImg = this.textures.get("island_grass").getSourceImage();
        const cw = 900;
        const ch = 640;
        const canvasTex = this.textures.createCanvas("island_grass_oval", cw, ch);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cw / 2, ch / 2, cw / 2 - 8, ch / 2 - 8, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(srcImg, 0, 0, cw, ch);
          ctx.restore();
          canvasTex.refresh();
        }
      }
      this.oceanTile = this.add.tileSprite(WORLD_W / 2, WORLD_H / 2, WORLD_W + 400, WORLD_H + 400, "ocean_tile");
      this.oceanTile.setDepth(0);
      this.worldGroup = this.add.container(0, 0).setDepth(5);
      this.wakeGraphics = this.add.graphics().setDepth(14);
      this.wallaceGraphics = this.add.graphics().setDepth(18);
      this.targetMarker = this.add.circle(0, 0, 14, 13146940, 0.25).setStrokeStyle(2, 7885592, 0.8).setDepth(16).setVisible(false);
      this.playerCompass = this.add.circle(ISLAND_CX, ISLAND_CY + 100, 26, 15057781, 0.2).setStrokeStyle(2, 12093234, 0.85).setDepth(19);
      this.playerSprite = this.add.image(ISLAND_CX, ISLAND_CY + 100, "naturalist").setScale(0.32).setOrigin(0.5, 0.72).setDepth(22);
      this.promptText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#2a1d13",
        backgroundColor: "#f5ebd6",
        padding: { left: 8, right: 8, top: 4, bottom: 4 }
      }).setOrigin(0.5, 1).setDepth(30).setVisible(false);
      this.seasonOverlay = this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 400, WORLD_H + 400, 13929531, 0).setDepth(28);
      for (let i = 0; i < 24; i++) {
        const mote = this.add.circle(
          import_phaser.default.Math.Between(100, WORLD_W - 100),
          import_phaser.default.Math.Between(100, WORLD_H - 100),
          import_phaser.default.Math.Between(2, 4),
          16643811,
          0.45
        ).setDepth(27);
        this.dustMotes.push({
          obj: mote,
          vx: import_phaser.default.Math.FloatBetween(8, 22),
          vy: import_phaser.default.Math.FloatBetween(-6, 6)
        });
      }
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keysWASD = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          E: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screenMode !== "playing" || this.pausedForModal) return;
        const wx = pointer.worldX;
        const wy = pointer.worldY;
        this.handleWorldTap(wx, wy);
      });
      this.buildGalapagosWorld("wet", 1);
      this.updateCameraLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateCameraLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.eventsBus.emit("scene-ready");
    }
    updateCameraLayout(width, height) {
      const cam = this.cameras.main;
      if (!cam) return;
      const minDim = Math.min(width, height);
      let zoom = 1;
      if (minDim < 480) {
        zoom = 0.72;
      } else if (minDim < 700) {
        zoom = 0.85;
      } else {
        zoom = 1;
      }
      cam.setZoom(zoom);
      if (this.screenMode === "playing") {
        cam.startFollow(this.playerSprite, true, 0.09, 0.09);
      } else {
        cam.stopFollow();
        cam.centerOn(ISLAND_CX, ISLAND_CY);
      }
    }
    setScreenMode(mode) {
      this.screenMode = mode;
      if (mode === "playing") {
        this.cameras.main.startFollow(this.playerSprite, true, 0.09, 0.09);
      } else {
        this.cameras.main.stopFollow();
        this.cameras.main.centerOn(ISLAND_CX, ISLAND_CY);
      }
    }
    getPlayerPosition() {
      return {
        x: Math.round(this.playerSprite?.x ?? ISLAND_CX),
        y: Math.round(this.playerSprite?.y ?? ISLAND_CY)
      };
    }
    getMeasuredCount() {
      return this.finches.filter((f) => f.data.measured).length;
    }
    getInspectedBushes() {
      return {
        soft: this.bushes.some((b) => b.data.type === "soft" && b.data.inspected),
        hard: this.bushes.some((b) => b.data.type === "hard" && b.data.inspected)
      };
    }
    getObservedFaunaCount() {
      return this.faunaActors.filter((f) => f.data.observed).length;
    }
    getObservedRealms() {
      return {
        asian: this.faunaActors.filter((f) => f.data.observed && f.data.realm === "asian").length,
        australian: this.faunaActors.filter((f) => f.data.observed && f.data.realm === "australian").length
      };
    }
    clearWorldEntities() {
      this.worldGroup.removeAll(true);
      for (const f of this.finches) {
        f.sprite.destroy();
        f.badge.destroy();
        f.statusTag.destroy();
      }
      this.finches = [];
      for (const b of this.bushes) {
        b.sprite.destroy();
        b.label.destroy();
      }
      this.bushes = [];
      for (const fa of this.faunaActors) {
        fa.sprite.destroy();
        fa.ring.destroy();
        fa.label.destroy();
      }
      this.faunaActors = [];
      for (const buoy of this.buoys) {
        buoy.circle.destroy();
        buoy.ring.destroy();
        buoy.label.destroy();
      }
      this.buoys = [];
      this.linkedTrenchBuoys = [];
      this.wallaceGraphics.clear();
      this.wakeGraphics.clear();
      this.wakePoints = [];
      this.moveTarget = null;
      this.pendingInspect = null;
      this.targetMarker.setVisible(false);
      this.promptText.setVisible(false);
    }
    buildGalapagosWorld(season, generation) {
      this.clearWorldEntities();
      this.expedition = "galapagos";
      this.season = season;
      this.generation = generation;
      this.plottingWallace = false;
      const g = this.add.graphics();
      g.fillStyle(8176832, 0.36);
      g.fillEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 + 120, ISLAND_RY * 2 + 100);
      g.fillStyle(15259050, 1);
      g.fillEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 + 34, ISLAND_RY * 2 + 26);
      g.lineStyle(3, 9137991, 0.7);
      g.strokeEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 + 34, ISLAND_RY * 2 + 26);
      const landColor = season === "drought" ? 13084524 : season === "post_drought" ? 10204021 : 9416816;
      g.fillStyle(landColor, 1);
      g.fillEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 - 12, ISLAND_RY * 2 - 14);
      g.lineStyle(2.5, 4930340, 0.55);
      g.strokeEllipse(ISLAND_CX, ISLAND_CY, ISLAND_RX * 2 - 12, ISLAND_RY * 2 - 14);
      g.lineStyle(1.5, 7033654, 0.28);
      g.strokeEllipse(ISLAND_CX - 60, ISLAND_CY - 40, 320, 210);
      g.strokeEllipse(ISLAND_CX - 60, ISLAND_CY - 40, 180, 115);
      this.drawCompassRose(g, 165, 175, 48);
      this.worldGroup.add(g);
      const grassPatch = this.add.image(ISLAND_CX, ISLAND_CY, "island_grass_oval").setDisplaySize(ISLAND_RX * 2 - 22, ISLAND_RY * 2 - 22).setAlpha(season === "drought" ? 0.36 : 0.72);
      if (season === "drought") {
        grassPatch.setTint(14464120);
      }
      this.worldGroup.add(grassPatch);
      const islandTitle = this.add.text(ISLAND_CX, 118, "DAPHNE MAJOR \xB7 GALAPAGOS ARCHIPELAGO", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#3a291a",
        letterSpacing: 3
      }).setOrigin(0.5);
      this.worldGroup.add(islandTitle);
      this.playerSprite.setTexture("naturalist").setScale(0.32).setRotation(0).setOrigin(0.5, 0.72);
      this.playerSprite.setPosition(ISLAND_CX, ISLAND_CY + 140);
      this.playerCompass.setPosition(this.playerSprite.x, this.playerSprite.y);
      const bushSpots = [
        { x: ISLAND_CX - 280, y: ISLAND_CY - 120, type: "soft" },
        { x: ISLAND_CX - 140, y: ISLAND_CY + 130, type: "soft" },
        { x: ISLAND_CX + 180, y: ISLAND_CY - 140, type: "soft" },
        { x: ISLAND_CX + 260, y: ISLAND_CY + 90, type: "soft" },
        { x: ISLAND_CX - 260, y: ISLAND_CY + 70, type: "hard" },
        { x: ISLAND_CX - 40, y: ISLAND_CY - 170, type: "hard" },
        { x: ISLAND_CX + 120, y: ISLAND_CY + 160, type: "hard" },
        { x: ISLAND_CX + 310, y: ISLAND_CY - 30, type: "hard" }
      ];
      bushSpots.forEach((spot, idx) => {
        const withered = season === "drought" && spot.type === "soft";
        const data = {
          id: `bush_${idx}`,
          type: spot.type,
          label: spot.type === "soft" ? "Soft-Seed Meadow Bush" : "Hard-Seed Prickly Cactus",
          hardnessN: spot.type === "soft" ? 2.5 : 14.5,
          inspected: false,
          withered,
          x: spot.x,
          y: spot.y
        };
        const sprite = this.add.image(spot.x, spot.y, spot.type === "soft" ? "bush_soft" : "bush_hard").setScale(withered ? 0.24 : 0.34).setDepth(12);
        if (withered) {
          sprite.setTint(11047533).setAlpha(0.58);
        }
        const label = this.add.text(
          spot.x,
          spot.y + 42,
          withered ? "Withered (No Soft Seeds)" : spot.type === "soft" ? "Soft Seeds" : "Hard Seeds",
          {
            fontFamily: "Spectral, Georgia, serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: withered ? "#7c4c28" : "#2a1d13",
            backgroundColor: "rgba(245, 235, 214, 0.82)",
            padding: { left: 5, right: 5, top: 2, bottom: 2 }
          }
        ).setOrigin(0.5, 0).setDepth(13);
        this.bushes.push({ data, sprite, label });
      });
      this.spawnFinchPopulation(season, generation);
      if (season === "drought") {
        this.seasonOverlay.setFillStyle(14257974, 0.16);
      } else if (season === "post_drought") {
        this.seasonOverlay.setFillStyle(7382392, 0.05);
      } else {
        this.seasonOverlay.setFillStyle(14257974, 0);
      }
      if (this.screenMode === "playing") {
        this.cameras.main.startFollow(this.playerSprite, true, 0.09, 0.09);
      }
    }
    spawnFinchPopulation(season, generation) {
      const distributions = {
        1: [7.6, 8, 8.3, 8.7, 9.2, 9.5, 9.8, 10.1, 10.6, 11.2, 11.7, 12.1],
        2: [8.1, 8.6, 10.4, 10.8, 11.1, 11.4, 11.7, 12, 12.2, 12.5, 12.8, 13],
        3: [10.6, 11.1, 11.5, 11.8, 12, 12.2, 12.4, 12.6, 12.8, 13, 13.2, 13.4]
      };
      const depths = distributions[generation] ?? distributions[1];
      const names = [
        "Specimen A",
        "Specimen B",
        "Specimen C",
        "Specimen D",
        "Specimen E",
        "Specimen F",
        "Specimen G",
        "Specimen H",
        "Specimen I",
        "Specimen J",
        "Specimen K",
        "Specimen L"
      ];
      depths.forEach((depth, i) => {
        const category = depth < 9.3 ? "shallow" : depth < 11.2 ? "medium" : "deep";
        const angle = i / depths.length * Math.PI * 2 + 0.25;
        const distX = import_phaser.default.Math.Between(120, ISLAND_RX - 90);
        const distY = import_phaser.default.Math.Between(90, ISLAND_RY - 80);
        const x = ISLAND_CX + Math.cos(angle) * distX;
        const y = ISLAND_CY + Math.sin(angle) * distY;
        const struggling = season === "drought" && category === "shallow";
        const data = {
          id: `finch_g${generation}_${i}`,
          name: `Gen ${generation} \xB7 ${names[i]}`,
          beakDepthMm: depth,
          category,
          measured: false,
          generation,
          struggling,
          x,
          y
        };
        const texKey = category === "shallow" ? "finch_shallow" : category === "medium" ? "finch_medium" : "finch_deep";
        const scale = category === "deep" ? 0.25 : 0.22;
        const sprite = this.add.image(x, y, texKey).setScale(scale).setDepth(20);
        if (struggling) {
          sprite.setAlpha(0.75);
        }
        const badge = this.add.text(x, y - 34, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#225433",
          backgroundColor: "#e8f5e5",
          padding: { left: 5, right: 5, top: 1, bottom: 1 }
        }).setOrigin(0.5, 1).setDepth(25).setVisible(false);
        const statusTag = this.add.text(x, y + 26, struggling ? "Struggling (Hard Seeds)" : "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#8c2d19",
          backgroundColor: "rgba(255, 240, 220, 0.88)",
          padding: { left: 4, right: 4, top: 1, bottom: 1 }
        }).setOrigin(0.5, 0).setDepth(24).setVisible(struggling);
        this.finches.push({
          data,
          sprite,
          badge,
          statusTag,
          targetX: x,
          targetY: y,
          hopPhase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          waitTimer: import_phaser.default.Math.FloatBetween(0.5, 3)
        });
      });
    }
    buildMalayWorld(observedIds, alreadyPlotted) {
      this.clearWorldEntities();
      this.expedition = "malay";
      this.wallaceLinePlotted = alreadyPlotted;
      this.plottingWallace = false;
      this.seasonOverlay.setFillStyle(0, 0);
      const g = this.add.graphics();
      g.fillStyle(8045502, 0.28);
      g.fillRoundedRect(80, 120, 500, 820, 90);
      g.fillStyle(8045502, 0.24);
      g.fillRoundedRect(810, 120, 500, 820, 90);
      const trenchPts = [
        { x: 690, y: 80 },
        { x: 650, y: 290 },
        { x: 695, y: 520 },
        { x: 645, y: 750 },
        { x: 700, y: 970 }
      ];
      g.lineStyle(118, 1982300, 0.42);
      g.beginPath();
      g.moveTo(trenchPts[0].x, trenchPts[0].y);
      for (let i = 1; i < trenchPts.length; i++) g.lineTo(trenchPts[i].x, trenchPts[i].y);
      g.strokePath();
      g.lineStyle(62, 1321796, 0.65);
      g.beginPath();
      g.moveTo(trenchPts[0].x, trenchPts[0].y);
      for (let i = 1; i < trenchPts.length; i++) g.lineTo(trenchPts[i].x, trenchPts[i].y);
      g.strokePath();
      g.lineStyle(1.5, 10405334, 0.45);
      g.strokePath();
      const labelStyle = {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#2a1d13",
        backgroundColor: "rgba(245, 235, 214, 0.78)",
        padding: { left: 8, right: 8, top: 3, bottom: 3 }
      };
      this.worldGroup.add(g);
      this.worldGroup.add(this.add.text(310, 115, "WEST \xB7 ASIAN SHELF (SHALLOW -60m)", labelStyle).setOrigin(0.5));
      this.worldGroup.add(this.add.text(1050, 115, "EAST \xB7 AUSTRALIAN SHELF (SHALLOW -80m)", labelStyle).setOrigin(0.5));
      this.worldGroup.add(
        this.add.text(675, 165, "DEEP-OCEAN TRENCH\n(-4,500 m)", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#e8f3f8",
          align: "center",
          backgroundColor: "rgba(20, 43, 68, 0.78)",
          padding: { left: 6, right: 6, top: 3, bottom: 3 }
        }).setOrigin(0.5)
      );
      this.drawCompassRose(g, 130, 930, 44);
      MALAY_SPECIES.forEach((sp) => {
        const ig = this.add.graphics();
        ig.fillStyle(15259050, 1);
        ig.fillEllipse(sp.x, sp.y, 200, 145);
        ig.lineStyle(2.5, 9137991, 0.75);
        ig.strokeEllipse(sp.x, sp.y, 200, 145);
        const isWest = sp.realm === "asian";
        ig.fillStyle(isWest ? 7314275 : 8233835, 1);
        ig.fillEllipse(sp.x, sp.y, 174, 122);
        this.worldGroup.add(ig);
        const observed = observedIds.includes(sp.id);
        const data = {
          ...sp,
          observed,
          classifiedCorrectly: observed
        };
        const ring = this.add.circle(
          sp.x,
          sp.y,
          52,
          observed ? 4155975 : 15057781,
          observed ? 0.22 : 0.25
        ).setStrokeStyle(2.5, observed ? 2507820 : 12093234, 0.9).setDepth(16);
        const sprite = this.add.image(sp.x, sp.y - 6, sp.spriteKey).setScale(0.36).setDepth(21);
        const label = this.add.text(
          sp.x,
          sp.y + 52,
          observed ? `\u2713 ${sp.name} (${sp.realm === "asian" ? "Asian" : "Australian"})` : `${sp.islandName}`,
          {
            fontFamily: "Spectral, Georgia, serif",
            fontSize: "13px",
            fontStyle: "bold",
            color: observed ? "#1e4628" : "#2a1d13",
            backgroundColor: "rgba(245, 235, 214, 0.92)",
            padding: { left: 6, right: 6, top: 2, bottom: 2 }
          }
        ).setOrigin(0.5, 0).setDepth(23);
        this.faunaActors.push({
          data,
          sprite,
          ring,
          label,
          bobPhase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      });
      const buoyDefs = [
        { id: "t1", x: 682, y: 210, isTrench: true, text: "Trench Buoy 1" },
        { id: "t2", x: 658, y: 390, isTrench: true, text: "Trench Buoy 2" },
        { id: "t3", x: 686, y: 565, isTrench: true, text: "Trench Buoy 3" },
        { id: "t4", x: 655, y: 745, isTrench: true, text: "Trench Buoy 4" },
        { id: "t5", x: 692, y: 905, isTrench: true, text: "Trench Buoy 5" },
        // Two shallow-shelf decoys to test student understanding
        { id: "d_west", x: 485, y: 470, isTrench: false, text: "Shallow Shelf (-50m)" },
        { id: "d_east", x: 865, y: 470, isTrench: false, text: "Shallow Shelf (-70m)" }
      ];
      buoyDefs.forEach((b) => {
        const ring = this.add.circle(b.x, b.y, 24, 15057781, 0.25).setStrokeStyle(2.5, b.isTrench ? 16111490 : 12093234, 0.9).setDepth(24).setVisible(false);
        const circle = this.add.circle(b.x, b.y, 11, b.isTrench ? 13146940 : 9141093, 1).setStrokeStyle(2, 2759955, 1).setDepth(25).setVisible(false);
        const label = this.add.text(b.x, b.y + 24, b.text, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#faf3e3",
          backgroundColor: "rgba(20, 43, 68, 0.85)",
          padding: { left: 5, right: 5, top: 2, bottom: 2 }
        }).setOrigin(0.5, 0).setDepth(25).setVisible(false);
        this.buoys.push({
          id: b.id,
          x: b.x,
          y: b.y,
          isTrench: b.isTrench,
          linked: false,
          circle,
          ring,
          label
        });
      });
      this.playerSprite.setTexture("ship").setScale(0.36).setOrigin(0.5, 0.5).setRotation(0);
      this.playerSprite.setPosition(670, 520);
      this.playerCompass.setPosition(this.playerSprite.x, this.playerSprite.y);
      if (alreadyPlotted) {
        this.completeWallaceLinePlotVisual();
      }
      if (this.screenMode === "playing") {
        this.cameras.main.startFollow(this.playerSprite, true, 0.09, 0.09);
      }
    }
    startWallacePlottingMode() {
      if (this.expedition !== "malay" || this.wallaceLinePlotted) return;
      this.plottingWallace = true;
      this.linkedTrenchBuoys = [];
      this.wallaceGraphics.clear();
      for (const buoy of this.buoys) {
        buoy.linked = false;
        buoy.circle.setVisible(true).setFillStyle(buoy.isTrench ? 15057781 : 10193778, 1);
        buoy.ring.setVisible(true);
        buoy.label.setVisible(true);
      }
      this.cameras.main.stopFollow();
      this.cameras.main.pan(680, 540, 450, "Sine.easeInOut");
    }
    completeWallaceLinePlotVisual() {
      this.plottingWallace = false;
      this.wallaceLinePlotted = true;
      const trenchBuoys = this.buoys.filter((b) => b.isTrench);
      this.linkedTrenchBuoys = [...trenchBuoys];
      for (const buoy of this.buoys) {
        buoy.linked = buoy.isTrench;
        buoy.circle.setVisible(buoy.isTrench).setFillStyle(10171176, 1);
        buoy.ring.setVisible(false);
        buoy.label.setVisible(false);
      }
      this.redrawWallaceLine(true);
      if (this.screenMode === "playing") {
        this.cameras.main.startFollow(this.playerSprite, true, 0.09, 0.09);
      }
    }
    redrawWallaceLine(finalized) {
      this.wallaceGraphics.clear();
      if (this.linkedTrenchBuoys.length < 2) return;
      const pts = [...this.linkedTrenchBuoys].sort((a, b) => a.y - b.y);
      this.wallaceGraphics.lineStyle(10, 16116694, 0.72);
      this.wallaceGraphics.beginPath();
      this.wallaceGraphics.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) this.wallaceGraphics.lineTo(pts[i].x, pts[i].y);
      this.wallaceGraphics.strokePath();
      this.wallaceGraphics.lineStyle(5, 10171176, 1);
      this.wallaceGraphics.beginPath();
      this.wallaceGraphics.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) this.wallaceGraphics.lineTo(pts[i].x, pts[i].y);
      this.wallaceGraphics.strokePath();
      if (finalized) {
        const banner = this.add.text(678, 520, "THE WALLACE LINE", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#faf3e3",
          backgroundColor: "#9b3328",
          padding: { left: 10, right: 10, top: 4, bottom: 4 }
        }).setOrigin(0.5).setDepth(26);
        this.worldGroup.add(banner);
      }
    }
    drawCompassRose(g, cx, cy, r) {
      g.lineStyle(1.5, 7885592, 0.55);
      g.strokeCircle(cx, cy, r);
      g.strokeCircle(cx, cy, r * 0.75);
      g.lineBetween(cx, cy - r - 8, cx, cy + r + 8);
      g.lineBetween(cx - r - 8, cy, cx + r + 8, cy);
      g.fillStyle(12093234, 0.55);
      g.fillTriangle(cx, cy - r - 6, cx - 7, cy, cx + 7, cy);
    }
    handleWorldTap(wx, wy) {
      if (this.expedition === "malay" && this.plottingWallace) {
        for (const buoy of this.buoys) {
          if (import_phaser.default.Math.Distance.Between(wx, wy, buoy.x, buoy.y) < 46) {
            if (!buoy.isTrench) {
              this.eventsBus.emit("wallace-buoy-wrong");
              return;
            }
            if (!buoy.linked) {
              buoy.linked = true;
              buoy.circle.setFillStyle(10171176, 1);
              buoy.ring.setStrokeStyle(2.5, 10171176, 1);
              this.linkedTrenchBuoys.push(buoy);
              this.redrawWallaceLine(false);
              this.eventsBus.emit("wallace-buoy-linked", this.linkedTrenchBuoys.length, 5);
              if (this.linkedTrenchBuoys.length >= 5) {
                this.completeWallaceLinePlotVisual();
                this.eventsBus.emit("wallace-line-complete");
              }
            }
            return;
          }
        }
        return;
      }
      if (this.expedition === "galapagos") {
        for (const f of this.finches) {
          if (import_phaser.default.Math.Distance.Between(wx, wy, f.sprite.x, f.sprite.y) < 46) {
            this.walkToAndInspect(f.sprite.x, f.sprite.y, () => {
              this.eventsBus.emit("inspect-finch", f.data);
            });
            return;
          }
        }
        for (const b of this.bushes) {
          if (import_phaser.default.Math.Distance.Between(wx, wy, b.sprite.x, b.sprite.y) < 52) {
            this.walkToAndInspect(b.sprite.x, b.sprite.y, () => {
              this.eventsBus.emit("inspect-bush", b.data);
            });
            return;
          }
        }
        const clamped = this.clampToIsland(wx, wy);
        this.setMoveTarget(clamped.x, clamped.y, null);
      } else {
        for (const fa of this.faunaActors) {
          if (import_phaser.default.Math.Distance.Between(wx, wy, fa.sprite.x, fa.sprite.y) < 88) {
            const angle = import_phaser.default.Math.Angle.Between(fa.sprite.x, fa.sprite.y, this.playerSprite.x, this.playerSprite.y);
            const dockX = fa.sprite.x + Math.cos(angle) * 112;
            const dockY = fa.sprite.y + Math.sin(angle) * 86;
            this.walkToAndInspect(dockX, dockY, () => {
              this.eventsBus.emit("inspect-fauna", fa.data);
            });
            return;
          }
        }
        const cx = import_phaser.default.Math.Clamp(wx, 90, WORLD_W - 90);
        const cy = import_phaser.default.Math.Clamp(wy, 90, WORLD_H - 90);
        this.setMoveTarget(cx, cy, null);
      }
    }
    walkToAndInspect(tx, ty, onArrive) {
      const dist = import_phaser.default.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, tx, ty);
      if (dist < 85) {
        onArrive();
      } else {
        const clamped = this.expedition === "galapagos" ? this.clampToIsland(tx, ty) : { x: tx, y: ty };
        this.setMoveTarget(clamped.x, clamped.y, onArrive);
      }
    }
    setMoveTarget(x, y, onArrive) {
      this.moveTarget = { x, y };
      this.pendingInspect = onArrive;
      this.targetMarker.setPosition(x, y).setVisible(true);
      if (!this.hasMovedOnce) {
        this.hasMovedOnce = true;
        this.eventsBus.emit("player-moved");
      }
    }
    clampToIsland(x, y) {
      const dx = x - ISLAND_CX;
      const dy = y - ISLAND_CY;
      const norm = dx * dx / ((ISLAND_RX - 36) * (ISLAND_RX - 36)) + dy * dy / ((ISLAND_RY - 34) * (ISLAND_RY - 34));
      if (norm <= 1) return { x, y };
      const s = 1 / Math.sqrt(norm);
      return { x: ISLAND_CX + dx * s, y: ISLAND_CY + dy * s };
    }
    markFinchMeasured(finchId) {
      const actor = this.finches.find((f) => f.data.id === finchId);
      if (!actor) return;
      actor.data.measured = true;
      actor.badge.setText(`\u2713 ${actor.data.beakDepthMm.toFixed(1)} mm`).setVisible(true);
    }
    markBushInspected(bushId) {
      const actor = this.bushes.find((b) => b.data.id === bushId);
      if (!actor) return;
      actor.data.inspected = true;
      actor.label.setText(
        actor.data.withered ? "\u2713 Withered Soft Seeds" : actor.data.type === "soft" ? "\u2713 Soft Seeds (2.5 N)" : "\u2713 Hard Seeds (14.5 N)"
      );
    }
    markFaunaObserved(speciesId) {
      const actor = this.faunaActors.find((f) => f.data.id === speciesId);
      if (!actor) return;
      actor.data.observed = true;
      actor.data.classifiedCorrectly = true;
      actor.ring.setFillStyle(4155975, 0.24).setStrokeStyle(2.5, 2507820, 0.95);
      actor.label.setText(
        `\u2713 ${actor.data.name} (${actor.data.realm === "asian" ? "Asian" : "Australian"})`
      );
    }
    inspectNearest() {
      if (this.screenMode !== "playing" || this.pausedForModal) return;
      if (this.expedition === "galapagos") {
        let bestDist = 115;
        let bestAction = null;
        for (const f of this.finches) {
          const d = import_phaser.default.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, f.sprite.x, f.sprite.y);
          if (d < bestDist) {
            bestDist = d;
            bestAction = () => this.eventsBus.emit("inspect-finch", f.data);
          }
        }
        for (const b of this.bushes) {
          const d = import_phaser.default.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, b.sprite.x, b.sprite.y);
          if (d < bestDist) {
            bestDist = d;
            bestAction = () => this.eventsBus.emit("inspect-bush", b.data);
          }
        }
        if (bestAction) bestAction();
      } else {
        let bestDist = 175;
        let bestFauna = null;
        for (const fa of this.faunaActors) {
          const d = import_phaser.default.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, fa.sprite.x, fa.sprite.y);
          if (d < bestDist) {
            bestDist = d;
            bestFauna = fa;
          }
        }
        if (bestFauna) {
          this.eventsBus.emit("inspect-fauna", bestFauna.data);
        }
      }
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      this.oceanTile.tilePositionX += dt * 7;
      this.oceanTile.tilePositionY += dt * 3;
      if (this.screenMode === "title") {
        const cx = ISLAND_CX + Math.sin(this.elapsedTime * 0.25) * 42;
        const cy = ISLAND_CY + Math.cos(this.elapsedTime * 0.2) * 24;
        this.cameras.main.centerOn(cx, cy);
      }
      for (const m of this.dustMotes) {
        m.obj.x += m.vx * dt * (this.season === "drought" ? 2.1 : 0.8);
        m.obj.y += m.vy * dt;
        if (m.obj.x > WORLD_W) m.obj.x = 20;
        if (m.obj.y < 20) m.obj.y = WORLD_H - 20;
        if (m.obj.y > WORLD_H - 20) m.obj.y = 20;
        m.obj.setFillStyle(this.season === "drought" ? 15054953 : 16643811, this.season === "drought" ? 0.55 : 0.35);
      }
      if (this.expedition === "galapagos") {
        for (const f of this.finches) {
          f.waitTimer -= dt;
          const dx = f.targetX - f.sprite.x;
          const dy = f.targetY - f.sprite.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 6) {
            const spd = f.data.struggling ? 24 : 52;
            f.sprite.x += dx / dist * spd * dt;
            f.sprite.y += dy / dist * spd * dt;
            f.sprite.setFlipX(dx < 0);
            f.hopPhase += dt * 11;
            f.sprite.y += Math.sin(f.hopPhase) * 0.35;
          } else if (f.waitTimer <= 0) {
            const aliveBushes = this.bushes.filter((b) => !b.data.withered);
            if (aliveBushes.length > 0 && Math.random() < 0.65) {
              const b = import_phaser.default.Utils.Array.GetRandom(aliveBushes);
              const pt = this.clampToIsland(b.data.x + import_phaser.default.Math.Between(-65, 65), b.data.y + import_phaser.default.Math.Between(-50, 50));
              f.targetX = pt.x;
              f.targetY = pt.y;
            } else {
              const pt = this.clampToIsland(
                f.sprite.x + import_phaser.default.Math.Between(-130, 130),
                f.sprite.y + import_phaser.default.Math.Between(-100, 100)
              );
              f.targetX = pt.x;
              f.targetY = pt.y;
            }
            f.waitTimer = import_phaser.default.Math.FloatBetween(1.4, 3.8);
          }
          f.data.x = f.sprite.x;
          f.data.y = f.sprite.y;
          f.badge.setPosition(f.sprite.x, f.sprite.y - 34);
          f.statusTag.setPosition(f.sprite.x, f.sprite.y + 26);
        }
      }
      if (this.expedition === "malay") {
        for (const fa of this.faunaActors) {
          fa.bobPhase += dt * 2.2;
          fa.sprite.y = fa.data.y - 6 + Math.sin(fa.bobPhase) * 2.5;
        }
        if (this.plottingWallace) {
          const pulse = 1 + Math.sin(this.elapsedTime * 5) * 0.14;
          for (const b of this.buoys) {
            if (!b.linked) b.ring.setScale(pulse);
          }
        }
      }
      if (this.screenMode === "playing" && !this.pausedForModal && !this.plottingWallace) {
        this.updatePlayerMovement(dt);
        this.updateNearestPrompt();
      } else {
        this.promptText.setVisible(false);
      }
      this.wakeGraphics.clear();
      if (this.expedition === "malay") {
        for (let i = this.wakePoints.length - 1; i >= 0; i--) {
          const wp = this.wakePoints[i];
          wp.alpha -= dt * 0.65;
          if (wp.alpha <= 0) {
            this.wakePoints.splice(i, 1);
            continue;
          }
          this.wakeGraphics.lineStyle(2, 16644591, wp.alpha * 0.7);
          this.wakeGraphics.strokeCircle(wp.x, wp.y, 10 + (1 - wp.alpha) * 18);
        }
      }
    }
    updatePlayerMovement(dt) {
      let vx = 0;
      let vy = 0;
      if (this.cursors) {
        if (this.cursors.left.isDown || this.keysWASD.A.isDown) vx -= 1;
        if (this.cursors.right.isDown || this.keysWASD.D.isDown) vx += 1;
        if (this.cursors.up.isDown || this.keysWASD.W.isDown) vy -= 1;
        if (this.cursors.down.isDown || this.keysWASD.S.isDown) vy += 1;
        if (import_phaser.default.Input.Keyboard.JustDown(this.keysWASD.SPACE) || import_phaser.default.Input.Keyboard.JustDown(this.keysWASD.E)) {
          this.inspectNearest();
        }
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[0] ?? 0) > 0.25) vx += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.25) vy += pad.axes[1];
        if (pad.buttons[0]?.pressed) this.inspectNearest();
        break;
      }
      const speed = this.expedition === "galapagos" ? 210 : 235;
      if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
        this.moveTarget = null;
        this.pendingInspect = null;
        this.targetMarker.setVisible(false);
        const len = Math.hypot(vx, vy);
        vx /= len;
        vy /= len;
        if (!this.hasMovedOnce) {
          this.hasMovedOnce = true;
          this.eventsBus.emit("player-moved");
        }
      } else if (this.moveTarget) {
        const dx = this.moveTarget.x - this.playerSprite.x;
        const dy = this.moveTarget.y - this.playerSprite.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 14) {
          this.moveTarget = null;
          this.targetMarker.setVisible(false);
          if (this.pendingInspect) {
            const fn = this.pendingInspect;
            this.pendingInspect = null;
            fn();
          }
        } else {
          vx = dx / dist;
          vy = dy / dist;
        }
      }
      if (vx !== 0 || vy !== 0) {
        let nx = this.playerSprite.x + vx * speed * dt;
        let ny = this.playerSprite.y + vy * speed * dt;
        if (this.expedition === "galapagos") {
          const clamped = this.clampToIsland(nx, ny);
          nx = clamped.x;
          ny = clamped.y;
          this.playerSprite.setFlipX(vx < -0.05);
        } else {
          nx = import_phaser.default.Math.Clamp(nx, 70, WORLD_W - 70);
          ny = import_phaser.default.Math.Clamp(ny, 70, WORLD_H - 70);
          const targetAngle = Math.atan2(vy, vx) + Math.PI / 2;
          this.playerSprite.rotation = import_phaser.default.Math.Angle.RotateTo(this.playerSprite.rotation, targetAngle, dt * 6);
          if (Math.random() < dt * 8) {
            this.wakePoints.push({ x: this.playerSprite.x, y: this.playerSprite.y, alpha: 0.85 });
            this.eventsBus.emit("ship-sail-wake");
          }
        }
        this.playerSprite.setPosition(nx, ny);
        this.playerCompass.setPosition(nx, ny);
      }
    }
    updateNearestPrompt() {
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      const verb = isTouch ? "Tap" : "Space / Click";
      if (this.expedition === "galapagos") {
        let closest = null;
        for (const f of this.finches) {
          const d = import_phaser.default.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, f.sprite.x, f.sprite.y);
          if (d < 95 && (!closest || d < closest.dist)) {
            closest = {
              x: f.sprite.x,
              y: f.sprite.y - 36,
              text: `${verb}: Measure Finch`,
              dist: d
            };
          }
        }
        for (const b of this.bushes) {
          const d = import_phaser.default.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, b.sprite.x, b.sprite.y);
          if (d < 95 && (!closest || d < closest.dist)) {
            closest = {
              x: b.sprite.x,
              y: b.sprite.y - 44,
              text: `${verb}: Inspect ${b.data.type === "soft" ? "Soft" : "Hard"} Seeds`,
              dist: d
            };
          }
        }
        if (closest) {
          this.promptText.setPosition(closest.x, closest.y).setText(closest.text).setVisible(true);
        } else {
          this.promptText.setVisible(false);
        }
      } else {
        let closest = null;
        for (const fa of this.faunaActors) {
          const d = import_phaser.default.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, fa.sprite.x, fa.sprite.y);
          if (d < 160 && (!closest || d < closest.dist)) {
            closest = {
              x: fa.sprite.x,
              y: fa.sprite.y - 52,
              text: `${verb}: Observe ${fa.data.name}`,
              dist: d
            };
          }
        }
        if (closest) {
          this.promptText.setPosition(closest.x, closest.y).setText(closest.text).setVisible(true);
        } else {
          this.promptText.setVisible(false);
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
  };

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    events = new eventemitter3_default();
    activeModal = null;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    btnContinue = document.getElementById("btn-continue-game");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudExpName = document.getElementById("hud-expedition-name");
    hudPhaseTag = document.getElementById("hud-phase-tag");
    hudProgressText = document.getElementById("hud-progress-text");
    hudScoreVal = document.getElementById("hud-score-val");
    btnJournal = document.getElementById("btn-journal");
    btnMute = document.getElementById("btn-mute");
    actionDock = document.getElementById("action-dock");
    tutBanner = document.getElementById("tutorial-banner");
    tutBadge = document.getElementById("tut-step-badge");
    tutText = document.getElementById("tut-step-text");
    btnTutDismiss = document.getElementById("btn-tut-dismiss");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    toastBar = document.getElementById("toast-bar");
    toastTimer = null;
    constructor() {
      this.btnStart.addEventListener("click", () => this.events.emit("start-new"));
      this.btnContinue.addEventListener("click", () => this.events.emit("continue-saved"));
      this.btnJournal.addEventListener("click", () => this.events.emit("open-journal"));
      this.btnMute.addEventListener("click", () => this.events.emit("toggle-mute"));
      this.btnTutDismiss.addEventListener("click", () => {
        this.tutBanner.classList.add("hidden");
        this.events.emit("dismiss-tutorial");
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop && this.activeModal !== "victory") {
          this.closeModal();
        }
      });
    }
    setContinueAvailable(available) {
      this.btnContinue.classList.toggle("hidden", !available);
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.closeModal();
    }
    showGameplayHud() {
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
    }
    updateMuteButton(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    updateHud(opts) {
      this.hudScoreVal.textContent = String(opts.score);
      this.hudProgressText.textContent = opts.progressLabel;
      if (opts.expedition === "galapagos") {
        this.hudExpName.textContent = "Galapagos Island";
        this.hudPhaseTag.className = "hud-tag " + (opts.season === "wet" ? "tag-wet" : opts.season === "drought" ? "tag-drought" : "tag-post");
        const seasonName = opts.season === "wet" ? "Wet Season" : opts.season === "drought" ? "Severe Drought" : "Post-Drought";
        this.hudPhaseTag.textContent = `${seasonName} \xB7 Gen ${opts.generation}`;
      } else {
        this.hudExpName.textContent = "Malay Archipelago";
        this.hudPhaseTag.className = "hud-tag tag-malay";
        this.hudPhaseTag.textContent = "Biogeography Survey";
      }
    }
    updateTutorial(step, hidden) {
      if (hidden) {
        this.tutBanner.classList.add("hidden");
        return;
      }
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      const copy = getTutorialCopy(step, isTouch);
      if (!copy) {
        this.tutBanner.classList.add("hidden");
        return;
      }
      this.tutBadge.textContent = copy.badge;
      this.tutText.textContent = copy.text;
      this.tutBanner.classList.remove("hidden");
    }
    setActionButtons(buttons) {
      this.actionDock.innerHTML = "";
      for (const b of buttons) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn ${b.style ?? ""}`.trim();
        btn.textContent = b.label;
        btn.addEventListener("click", b.onClick);
        this.actionDock.appendChild(btn);
      }
    }
    showToast(msg) {
      this.toastBar.textContent = msg;
      this.toastBar.classList.add("show");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBar.classList.remove("show");
      }, 3e3);
    }
    closeModal() {
      this.activeModal = null;
      this.modalBackdrop.classList.add("hidden");
      this.modalCard.innerHTML = "";
      this.modalCard.classList.remove("wide");
      if (this.titleOverlay.classList.contains("hidden")) {
        this.hudTop.classList.remove("hidden");
        this.hudBottom.classList.remove("hidden");
      }
      this.events.emit("modal-closed");
    }
    openModalContainer() {
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.modalBackdrop.classList.remove("hidden");
      this.events.emit("modal-opened");
    }
    showConceptPopup(concept) {
      this.activeModal = `concept_${concept.id}`;
      this.modalCard.classList.remove("wide");
      this.modalCard.innerHTML = `
      <div class="modal-eyebrow">Naturalist Field Guide \xB7 New Concept</div>
      <h2 class="modal-title">${concept.title}</h2>
      <p class="modal-body"><strong>In plain words:</strong> ${concept.shortDef}</p>
      <p class="modal-body">${concept.explanation}</p>
      <div class="callout-box"><strong>Real-World Science:</strong> ${concept.realWorldTool}</div>
      <div class="modal-actions">
        <button class="btn" id="btn-concept-ok" type="button">Got It! Continue</button>
      </div>
    `;
      this.openModalContainer();
      document.getElementById("btn-concept-ok")?.addEventListener("click", () => this.closeModal());
    }
    showCaliperModal(finch, onSketch) {
      this.activeModal = "caliper";
      this.modalCard.classList.remove("wide");
      const spriteUrl = finch.category === "shallow" ? "assets/sprites/finch_shallow.png" : finch.category === "medium" ? "assets/sprites/finch_medium.png" : "assets/sprites/finch_deep.png";
      const startVal = 7;
      const targetMm = finch.beakDepthMm;
      let currentMm = finch.measured ? targetMm : startVal;
      this.modalCard.innerHTML = `
      <div class="modal-eyebrow">Brass Vernier Caliper \xB7 ${finch.name}</div>
      <h2 class="modal-title">Measure &amp; Sketch Beak Depth</h2>
      <p class="modal-body">
        Slide the brass caliper jaws to match the finch's beak depth (${targetMm.toFixed(1)} mm), or tap <strong>Quick-Align</strong>, then sketch it into your Field Journal.
      </p>
      <div class="specimen-stage">
        <div class="specimen-preview-wrap">
          <img src="${spriteUrl}" alt="${finch.name}" />
          <div class="caliper-overlay">
            <div class="caliper-jaw"></div>
            <div class="caliper-gap" id="caliper-gap-bar" style="height: ${Math.round(currentMm * 2.8)}px"></div>
            <div class="caliper-jaw"></div>
          </div>
        </div>
        <div class="caliper-slider-row">
          <input type="range" id="caliper-range" min="7.0" max="13.5" step="0.1" value="${currentMm.toFixed(1)}" />
          <div class="caliper-readout" id="caliper-readout">${currentMm.toFixed(1)} mm</div>
        </div>
        <div id="caliper-feedback" style="font-size:13.5px; color:#5a4431; margin-top:6px;">
          Target beak depth: <strong>${targetMm.toFixed(1)} mm</strong> (${finch.category.toUpperCase()} beak)
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" id="btn-caliper-cancel" type="button">Close</button>
        <button class="btn btn-secondary" id="btn-caliper-align" type="button">Quick-Align</button>
        <button class="btn btn-sage" id="btn-caliper-sketch" type="button">Sketch in Journal</button>
      </div>
    `;
      this.openModalContainer();
      const slider = document.getElementById("caliper-range");
      const readout = document.getElementById("caliper-readout");
      const gapBar = document.getElementById("caliper-gap-bar");
      const feedback = document.getElementById("caliper-feedback");
      const syncSlider = (val) => {
        currentMm = val;
        slider.value = val.toFixed(1);
        readout.textContent = `${val.toFixed(1)} mm`;
        gapBar.style.height = `${Math.round(val * 2.8)}px`;
        const diff = Math.abs(val - targetMm);
        if (diff <= 0.4) {
          feedback.innerHTML = `<strong style="color:#225433;">\u2713 Caliper aligned! (${targetMm.toFixed(1)} mm \u2014 ${finch.category} beak)</strong>`;
        } else {
          feedback.innerHTML = `Adjust closer to <strong>${targetMm.toFixed(1)} mm</strong> (off by ${diff.toFixed(1)} mm)`;
        }
      };
      slider.addEventListener("input", () => {
        syncSlider(parseFloat(slider.value));
        this.events.emit("caliper-tick");
      });
      document.getElementById("btn-caliper-align")?.addEventListener("click", () => {
        syncSlider(targetMm);
        this.events.emit("caliper-tick");
      });
      document.getElementById("btn-caliper-cancel")?.addEventListener("click", () => this.closeModal());
      document.getElementById("btn-caliper-sketch")?.addEventListener("click", () => {
        this.closeModal();
        onSketch(targetMm);
      });
    }
    showBushModal(bush, onLog) {
      this.activeModal = "bush";
      this.modalCard.classList.remove("wide");
      const spriteUrl = bush.type === "soft" ? "assets/sprites/bush_soft.png" : "assets/sprites/bush_hard.png";
      const desc = bush.withered ? "This meadow shrub has dried out during the severe drought! Its small, soft seeds are gone \u2014 leaving shallow-beaked finches without their usual food." : bush.type === "soft" ? "Produces abundant tiny, soft-shelled seeds (only 2.5 Newtons to crack). Easy for shallow- and medium-beaked finches to eat during wet seasons!" : "Produces large, woody, hard-shelled nuts (14.5 Newtons to crack). Survives severe droughts, giving deep-beaked finches a huge survival advantage!";
      this.modalCard.innerHTML = `
      <div class="modal-eyebrow">Botanical Seed Log</div>
      <h2 class="modal-title">${bush.label}</h2>
      <div class="specimen-stage">
        <img src="${spriteUrl}" alt="${bush.label}" style="max-height:115px; object-fit:contain; ${bush.withered ? "filter: sepia(0.6) opacity(0.75);" : ""}" />
        <div style="margin-top:8px; font-weight:700;">
          Shell Hardness: ${bush.withered ? "Withered (Unavailable)" : `${bush.hardnessN.toFixed(1)} Newtons`}
        </div>
      </div>
      <p class="modal-body">${desc}</p>
      <div class="modal-actions">
        <button class="btn btn-sage" id="btn-bush-log" type="button">Record in Field Journal</button>
      </div>
    `;
      this.openModalContainer();
      document.getElementById("btn-bush-log")?.addEventListener("click", () => {
        this.closeModal();
        onLog();
      });
    }
    showFaunaModal(species, onClassify) {
      this.activeModal = "fauna";
      this.modalCard.classList.remove("wide");
      this.modalCard.innerHTML = `
      <div class="modal-eyebrow">${species.islandName}</div>
      <h2 class="modal-title">${species.name}</h2>
      <div class="specimen-stage">
        <img src="assets/sprites/${species.spriteKey}.png" alt="${species.name}" style="max-height:130px; object-fit:contain;" />
      </div>
      <p class="modal-body"><strong>Field Clue:</strong> ${species.clue}</p>
      <div id="fauna-feedback" class="callout-box hidden"></div>
      <p class="modal-body" id="fauna-prompt" style="font-weight:700;">Which biogeographical region does this species belong to?</p>
      <div class="modal-actions" id="fauna-choices">
        <button class="btn btn-secondary" id="btn-realm-asian" type="button">Asian Fauna (West)</button>
        <button class="btn btn-secondary" id="btn-realm-australian" type="button">Australian Fauna (East)</button>
      </div>
    `;
      this.openModalContainer();
      const handleChoice = (choice) => {
        const correct = choice === species.realm;
        const fb = document.getElementById("fauna-feedback");
        const choices = document.getElementById("fauna-choices");
        const prompt = document.getElementById("fauna-prompt");
        fb.classList.remove("hidden");
        if (correct) {
          fb.innerHTML = `<strong style="color:#225433;">\u2713 Spot on!</strong> ${species.fact}`;
          prompt.classList.add("hidden");
          choices.innerHTML = `<button class="btn btn-sage" id="btn-fauna-done" type="button">Sketch &amp; Log Species</button>`;
          document.getElementById("btn-fauna-done")?.addEventListener("click", () => {
            this.closeModal();
            onClassify(true);
          });
        } else {
          fb.innerHTML = `<strong style="color:#8c2d19;">Not quite!</strong> Re-read the field clue and check which side of the deep-ocean trench this island sits on. Try the other region!`;
        }
      };
      document.getElementById("btn-realm-asian")?.addEventListener("click", () => handleChoice("asian"));
      document.getElementById("btn-realm-australian")?.addEventListener("click", () => handleChoice("australian"));
    }
    showJournalModal(opts) {
      this.activeModal = "journal";
      this.modalCard.classList.add("wide");
      let activeTab = "graph";
      const renderTab = () => {
        const gen1 = opts.generationHistory.find((g) => g.generation === 1);
        const gen2 = opts.generationHistory.find((g) => g.generation === 2);
        const gen3 = opts.generationHistory.find((g) => g.generation === 3);
        const barHeight = (mm) => {
          if (!mm) return 10;
          return Math.max(18, Math.min(120, Math.round((mm - 6.5) / 7.2 * 115)));
        };
        let bodyHtml = "";
        if (activeTab === "graph") {
          bodyHtml = `
          <div class="graph-box">
            <div style="font-weight:700; margin-bottom:6px;">Average Finch Beak Depth Across Generations (mm)</div>
            <div class="graph-bars">
              <div class="graph-col">
                <div class="graph-val">${gen1 ? gen1.meanBeakDepth.toFixed(1) + " mm" : "\u2014"}</div>
                <div class="graph-bar" style="height:${barHeight(gen1?.meanBeakDepth)}px; background:#76a882;"></div>
                <div class="graph-lbl">Gen 1<br/>Wet Season</div>
              </div>
              <div class="graph-col">
                <div class="graph-val">${gen2 ? gen2.meanBeakDepth.toFixed(1) + " mm" : "\u2014"}</div>
                <div class="graph-bar" style="height:${barHeight(gen2?.meanBeakDepth)}px; background:#d68d43;"></div>
                <div class="graph-lbl">Gen 2<br/>Drought</div>
              </div>
              <div class="graph-col">
                <div class="graph-val">${gen3 ? gen3.meanBeakDepth.toFixed(1) + " mm" : "\u2014"}</div>
                <div class="graph-bar" style="height:${barHeight(gen3?.meanBeakDepth)}px; background:#537a9c;"></div>
                <div class="graph-lbl">Gen 3<br/>Offspring</div>
              </div>
            </div>
          </div>
          <div class="callout-box">
            <strong>Natural Selection Formula:</strong><br/>
            Trait <strong>Variation</strong> (shallow &amp; deep beaks) + <strong>Selection</strong> (drought hard seeds) + <strong>Heritability</strong> (passed to chicks) = <strong>Descent with Modification</strong>!
          </div>
          ${opts.canVerifyEvolution && !opts.galapagosCompleted ? `<button class="btn btn-sage" id="btn-verify-evo" type="button" style="width:100%;">Verify Natural Selection &amp; Unlock Malay Voyage</button>` : opts.galapagosCompleted ? `<button class="btn" id="btn-sail-malay" type="button" style="width:100%;">Sail to Malay Archipelago</button>` : `<p style="font-size:13.5px; color:#5a4431; margin:0;">Measure finches across all 3 generations (Wet \u2192 Drought \u2192 Post-Drought) to verify Natural Selection.</p>`}
        `;
        } else if (activeTab === "malay") {
          const asian = MALAY_SPECIES.filter((s) => s.realm === "asian");
          const aus = MALAY_SPECIES.filter((s) => s.realm === "australian");
          const renderList = (list) => list.map((sp) => {
            const seen = opts.observedSpeciesIds.includes(sp.id);
            return `
                <div class="ledger-item" style="opacity:${seen ? 1 : 0.5};">
                  <img src="assets/sprites/${sp.spriteKey}.png" alt="${sp.name}" />
                  <div>
                    <strong>${seen ? sp.name : "Undiscovered Species"}</strong><br/>
                    <span style="font-size:12.5px; color:#5a4431;">${sp.islandName}</span>
                  </div>
                </div>
              `;
          }).join("");
          bodyHtml = `
          <div class="ledger-grid">
            <div class="ledger-col">
              <h4>West \xB7 Asian Fauna</h4>
              ${renderList(asian)}
            </div>
            <div class="ledger-col">
              <h4>East \xB7 Australian Fauna</h4>
              ${renderList(aus)}
            </div>
          </div>
        `;
        } else {
          const keys = opts.unlockedConcepts.length > 0 ? opts.unlockedConcepts : ["variation"];
          bodyHtml = keys.map((k) => {
            const c = CONCEPTS[k];
            if (!c) return "";
            return `
              <div class="glossary-item">
                <h4>${c.title}</h4>
                <p><strong>${c.shortDef}</strong> ${c.explanation}</p>
              </div>
            `;
          }).join("");
        }
        this.modalCard.innerHTML = `
        <div class="modal-eyebrow">Naturalist Field Journal</div>
        <h2 class="modal-title">Expedition Records &amp; Data</h2>
        <div class="tab-row">
          <button class="tab-btn ${activeTab === "graph" ? "active" : ""}" id="tab-graph" type="button">Finch Graph</button>
          <button class="tab-btn ${activeTab === "malay" ? "active" : ""}" id="tab-malay" type="button">Malay Ledger</button>
          <button class="tab-btn ${activeTab === "glossary" ? "active" : ""}" id="tab-glossary" type="button">Glossary (${opts.unlockedConcepts.length})</button>
        </div>
        <div>${bodyHtml}</div>
        <div class="modal-actions">
          <button class="btn btn-secondary" id="btn-journal-close" type="button">Close Journal</button>
        </div>
      `;
        document.getElementById("tab-graph")?.addEventListener("click", () => {
          activeTab = "graph";
          renderTab();
        });
        document.getElementById("tab-malay")?.addEventListener("click", () => {
          activeTab = "malay";
          renderTab();
        });
        document.getElementById("tab-glossary")?.addEventListener("click", () => {
          activeTab = "glossary";
          renderTab();
        });
        document.getElementById("btn-journal-close")?.addEventListener("click", () => this.closeModal());
        document.getElementById("btn-verify-evo")?.addEventListener("click", () => {
          this.closeModal();
          opts.onVerifyEvolution();
        });
        document.getElementById("btn-sail-malay")?.addEventListener("click", () => {
          this.closeModal();
          opts.onSailToMalay();
        });
      };
      renderTab();
      this.openModalContainer();
    }
    showVictoryMonograph(opts) {
      this.activeModal = "victory";
      this.modalCard.classList.add("wide");
      this.modalCard.innerHTML = `
      <div class="modal-eyebrow">Expedition Complete \xB7 Royal Society Monograph</div>
      <h2 class="modal-title">Islands of Selection Mastered!</h2>
      <p class="modal-body">
        Congratulations, Field Naturalist! You proved both pillars of evolutionary biogeography through direct measurement and mapping:
      </p>
      <div class="callout-box">
        <strong>1. Galapagos Natural Selection:</strong> Average finch beak depth shifted from
        <strong>${opts.gen1Mean.toFixed(1)} mm</strong> (Wet Season) to
        <strong>${opts.gen3Mean.toFixed(1)} mm</strong> (Post-Drought Offspring) as hard seeds favored deeper beaks.<br/><br/>
        <strong>2. The Wallace Line:</strong> You logged <strong>${opts.speciesCount}/6</strong> distinct Asian &amp; Australian species and inked the Wallace Line along the deep-ocean trench that kept them evolving apart!
      </div>
      <div style="text-align:center; font-size:20px; font-weight:700; margin:10px 0;">
        Final Naturalist Score: ${opts.score}
      </div>
      <div class="modal-actions" style="justify-content:center;">
        <button class="btn btn-secondary" id="btn-victory-explore" type="button">Explore Archipelago</button>
        <button class="btn" id="btn-victory-replay" type="button">New Expedition</button>
      </div>
    `;
      this.openModalContainer();
      document.getElementById("btn-victory-replay")?.addEventListener("click", () => {
        this.closeModal();
        opts.onPlayAgain();
      });
      document.getElementById("btn-victory-explore")?.addEventListener("click", () => {
        this.closeModal();
        opts.onExploreFreely();
      });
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

  // src/systems/audio.ts
  var NaturalistAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "islands_of_selection_muted",
        defaultSfxMinGapMs: 80
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_expedition.mp3",
        caliper: "assets/audio/sfx_caliper.wav",
        sketch: "assets/audio/sfx_sketch.wav",
        chirp: "assets/audio/sfx_chirp.wav",
        chime: "assets/audio/sfx_chime.wav",
        season: "assets/audio/sfx_season.wav",
        wave: "assets/audio/sfx_wave.wav",
        fanfare: "assets/audio/sfx_fanfare.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playCaliper() {
      this.audio.playSfx("caliper", { volume: 0.65, jitter: 0.08 });
    }
    playSketch() {
      this.audio.playSfx("sketch", { volume: 0.72, jitter: 0.06 });
    }
    playChirp() {
      this.audio.playSfx("chirp", { volume: 0.55, jitter: 0.14 });
    }
    playChime() {
      this.audio.playSfx("chime", { volume: 0.6 });
    }
    playSeason() {
      this.audio.playSfx("season", { volume: 0.7 });
    }
    playWave() {
      this.audio.playSfx("wave", { volume: 0.45, minGapMs: 450 });
    }
    playFanfare() {
      this.audio.playSfx("fanfare", { volume: 0.72 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "islands_selection_run_v1";
  var HIGH_SCORE_KEY = "islands_selection_high_score";
  function createDefaultSave() {
    return {
      schemaVersion: 1,
      expedition: "galapagos",
      season: "wet",
      generation: 1,
      score: 0,
      highScore: 0,
      unlockedConcepts: [],
      generationHistory: [],
      galapagosCompleted: false,
      malayCompleted: false,
      wallaceLinePlotted: false,
      observedSpeciesIds: [],
      tutorialStep: 0,
      tutorialHidden: false
    };
  }
  async function loadExpeditionSave() {
    const defaults = createDefaultSave();
    const [raw, highScore] = await Promise.all([
      loadState(SAVE_KEY, null),
      loadState(HIGH_SCORE_KEY, 0)
    ]);
    if (!raw || typeof raw !== "object") {
      return {
        hasSave: false,
        state: { ...defaults, highScore: Number.isFinite(highScore) ? highScore : 0 }
      };
    }
    const hydrated = {
      ...defaults,
      ...raw,
      score: Number.isFinite(raw.score) ? raw.score : 0,
      highScore: Math.max(
        Number.isFinite(highScore) ? highScore : 0,
        Number.isFinite(raw.highScore) ? raw.highScore : 0
      ),
      generation: Number.isFinite(raw.generation) ? Math.max(1, Math.min(3, raw.generation)) : 1,
      tutorialStep: Number.isFinite(raw.tutorialStep) ? raw.tutorialStep : 0,
      unlockedConcepts: Array.isArray(raw.unlockedConcepts) ? raw.unlockedConcepts : [],
      generationHistory: Array.isArray(raw.generationHistory) ? raw.generationHistory : [],
      observedSpeciesIds: Array.isArray(raw.observedSpeciesIds) ? raw.observedSpeciesIds : []
    };
    const hasProgress = hydrated.score > 0 || hydrated.generation > 1 || hydrated.expedition === "malay" || hydrated.observedSpeciesIds.length > 0;
    return { hasSave: hasProgress, state: hydrated };
  }
  async function persistExpeditionSave(state) {
    const best = Math.max(state.highScore, state.score);
    state.highScore = best;
    await Promise.all([
      saveState(SAVE_KEY, state),
      saveState(HIGH_SCORE_KEY, best)
    ]);
  }
  async function clearActiveRunSave() {
    await deleteState(SAVE_KEY);
  }
  function bindExpeditionAutoSave(getSnapshot) {
    return registerAutoSave(
      () => {
        const snap = getSnapshot();
        return {
          [SAVE_KEY]: snap,
          [HIGH_SCORE_KEY]: Math.max(snap.highScore, snap.score)
        };
      },
      { intervalMs: 12e3 }
    );
  }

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
  var IslandsOfSelectionApp = class {
    game;
    scene;
    ui = new OverlayUI();
    audio = new NaturalistAudio();
    save = createDefaultSave();
    unsubAutoSave = null;
    sceneReady = false;
    constructor() {
      this.audio.preload();
      const expScene = new ExpeditionScene();
      this.scene = expScene;
      this.game = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#c8dce0",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [expScene],
        callbacks: {
          postBoot: enableTileSpriteHardwareRepeat
        }
      });
      this.bindEvents();
      this.registerWindowHandle();
      this.hydrateSave();
      window.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
    async hydrateSave() {
      const { hasSave, state } = await loadExpeditionSave();
      this.save = state;
      this.ui.setContinueAvailable(hasSave);
      this.ui.updateMuteButton(this.audio.isMuted());
    }
    unlockConcept(id, showPopup = true) {
      if (this.save.unlockedConcepts.includes(id)) return;
      this.save.unlockedConcepts.push(id);
      const concept = CONCEPTS[id];
      if (concept && showPopup) {
        this.audio.playChime();
        this.ui.showConceptPopup(concept);
      }
    }
    bindEvents() {
      this.scene.eventsBus.on("scene-ready", () => {
        this.sceneReady = true;
        this.ui.showTitle();
      });
      this.ui.events.on("start-new", async () => {
        this.audio.unlockAndStartBgm();
        this.audio.playChime();
        await clearActiveRunSave();
        const best = this.save.highScore;
        this.save = createDefaultSave();
        this.save.highScore = best;
        this.beginExpedition("galapagos");
      });
      this.ui.events.on("continue-saved", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playChime();
        this.beginExpedition(this.save.expedition, true);
      });
      this.ui.events.on("open-journal", () => {
        this.audio.playChime();
        this.openJournal();
      });
      this.ui.events.on("toggle-mute", () => {
        const muted = this.audio.toggleMute();
        this.ui.updateMuteButton(muted);
      });
      this.ui.events.on("dismiss-tutorial", () => {
        this.save.tutorialHidden = true;
      });
      this.ui.events.on("modal-opened", () => {
        this.scene.pausedForModal = true;
      });
      this.ui.events.on("modal-closed", () => {
        this.scene.pausedForModal = false;
      });
      this.ui.events.on("caliper-tick", () => {
        this.audio.playCaliper();
      });
      this.scene.eventsBus.on("player-moved", () => {
        if (this.save.tutorialStep === 0) {
          this.save.tutorialStep = 1;
          this.refreshUI();
        }
      });
      this.scene.eventsBus.on("ship-sail-wake", () => {
        this.audio.playWave();
      });
      this.scene.eventsBus.on("inspect-finch", (finch) => {
        this.audio.playChirp();
        this.ui.showCaliperModal(finch, (measuredMm) => {
          this.audio.playSketch();
          if (!finch.measured) {
            this.scene.markFinchMeasured(finch.id);
            this.save.score += 100;
            this.recordGenerationMeasurement(measuredMm);
            this.ui.showToast(`Sketched ${finch.name}: ${measuredMm.toFixed(1)} mm (+100)`);
          }
          if (this.save.tutorialStep < 2) {
            this.save.tutorialStep = 2;
          }
          if (!this.save.unlockedConcepts.includes("variation")) {
            this.unlockConcept("variation", true);
          }
          if (this.save.generation === 3 && !this.save.unlockedConcepts.includes("heritability")) {
            this.unlockConcept("heritability", true);
          }
          persistExpeditionSave(this.save);
          this.refreshUI();
        });
      });
      this.scene.eventsBus.on("inspect-bush", (bush) => {
        this.audio.playChime();
        this.ui.showBushModal(bush, () => {
          this.audio.playSketch();
          if (!bush.inspected) {
            this.scene.markBushInspected(bush.id);
            this.save.score += 75;
            this.ui.showToast(`Logged ${bush.label} (+75)`);
          }
          persistExpeditionSave(this.save);
          this.refreshUI();
        });
      });
      this.scene.eventsBus.on("inspect-fauna", (species) => {
        this.audio.playChirp();
        this.ui.showFaunaModal(species, (correct) => {
          if (correct) {
            this.audio.playSketch();
            if (!this.save.observedSpeciesIds.includes(species.id)) {
              this.save.observedSpeciesIds.push(species.id);
              this.save.score += 150;
              this.ui.showToast(`Logged ${species.name} (+150)`);
            }
            this.scene.markFaunaObserved(species.id);
            persistExpeditionSave(this.save);
            this.refreshUI();
          }
        });
      });
      this.scene.eventsBus.on("wallace-buoy-wrong", () => {
        this.audio.playCaliper();
        this.ui.showToast("Shallow shelf! Ice-Age land bridges crossed here \u2014 plot along the DEEP dark-blue trench!");
      });
      this.scene.eventsBus.on("wallace-buoy-linked", (count, total) => {
        this.audio.playSketch();
        this.ui.showToast(`Trench Buoy ${count}/${total} inked!`);
      });
      this.scene.eventsBus.on("wallace-line-complete", () => {
        this.finishWallaceLine();
      });
    }
    recordGenerationMeasurement(depthMm) {
      let entry = this.save.generationHistory.find((g) => g.generation === this.save.generation);
      if (!entry) {
        entry = {
          generation: this.save.generation,
          season: this.save.season,
          measuredDepths: [],
          meanBeakDepth: depthMm
        };
        this.save.generationHistory.push(entry);
      }
      entry.measuredDepths.push(depthMm);
      const sum = entry.measuredDepths.reduce((a, b) => a + b, 0);
      entry.meanBeakDepth = sum / entry.measuredDepths.length;
    }
    beginExpedition(expedition, resuming = false) {
      if (!this.sceneReady) return;
      this.save.expedition = expedition;
      this.scene.setScreenMode("playing");
      this.ui.showGameplayHud();
      if (expedition === "galapagos") {
        this.scene.buildGalapagosWorld(this.save.season, this.save.generation);
      } else {
        this.scene.buildMalayWorld(this.save.observedSpeciesIds, this.save.wallaceLinePlotted);
        this.save.tutorialStep = 5;
        if (!resuming && !this.save.unlockedConcepts.includes("biogeography")) {
          this.unlockConcept("biogeography", true);
        }
      }
      if (!this.unsubAutoSave) {
        this.unsubAutoSave = bindExpeditionAutoSave(() => ({ ...this.save }));
      }
      this.refreshUI();
    }
    advanceGalapagosSeason() {
      if (this.save.expedition !== "galapagos") return;
      this.audio.playSeason();
      if (this.save.generation === 1) {
        this.save.generation = 2;
        this.save.season = "drought";
        this.save.tutorialStep = 3;
        this.scene.buildGalapagosWorld("drought", 2);
        this.unlockConcept("selection_pressure", true);
        this.ui.showToast("Severe Drought! Soft seeds withered \u2014 measure surviving finches.");
      } else if (this.save.generation === 2) {
        this.save.generation = 3;
        this.save.season = "post_drought";
        this.save.tutorialStep = 4;
        this.scene.buildGalapagosWorld("post_drought", 3);
        this.unlockConcept("heritability", true);
        this.ui.showToast("Generation 3 hatched! Measure the offspring beaks.");
      }
      persistExpeditionSave(this.save);
      this.refreshUI();
    }
    openJournal() {
      const hasGen3 = this.save.generationHistory.some((g) => g.generation === 3 && g.measuredDepths.length >= 2);
      this.ui.showJournalModal({
        generationHistory: this.save.generationHistory,
        observedSpeciesIds: this.save.observedSpeciesIds,
        unlockedConcepts: this.save.unlockedConcepts,
        canVerifyEvolution: hasGen3,
        galapagosCompleted: this.save.galapagosCompleted,
        onVerifyEvolution: () => {
          this.audio.playFanfare();
          this.save.galapagosCompleted = true;
          this.save.score += 300;
          persistExpeditionSave(this.save);
          this.ui.showToast("Natural Selection Verified! (+300) Ready to sail to the Malay Archipelago!");
          this.beginExpedition("malay");
        },
        onSailToMalay: () => {
          this.beginExpedition("malay");
        }
      });
    }
    finishWallaceLine() {
      this.audio.playFanfare();
      this.save.wallaceLinePlotted = true;
      this.save.malayCompleted = true;
      this.save.score += 400;
      this.save.tutorialStep = 6;
      this.unlockConcept("wallace_line", false);
      persistExpeditionSave(this.save);
      this.refreshUI();
      const gen1Mean = this.save.generationHistory.find((g) => g.generation === 1)?.meanBeakDepth ?? 9.4;
      const gen3Mean = this.save.generationHistory.find((g) => g.generation === 3)?.meanBeakDepth ?? 12.1;
      this.scene.setScreenMode("gameover");
      this.ui.showVictoryMonograph({
        score: this.save.score,
        gen1Mean,
        gen3Mean,
        speciesCount: this.save.observedSpeciesIds.length,
        onPlayAgain: async () => {
          await clearActiveRunSave();
          const best = this.save.highScore;
          this.save = createDefaultSave();
          this.save.highScore = best;
          this.beginExpedition("galapagos");
        },
        onExploreFreely: () => {
          this.scene.setScreenMode("playing");
          this.refreshUI();
        }
      });
    }
    refreshUI() {
      if (this.save.expedition === "galapagos") {
        const measured = this.scene.getMeasuredCount();
        const needed = this.save.generation === 3 ? 2 : 3;
        const bushes = this.scene.getInspectedBushes();
        this.ui.updateHud({
          expedition: "galapagos",
          season: this.save.season,
          generation: this.save.generation,
          score: this.save.score,
          progressLabel: `Finches: ${measured}/${needed}`
        });
        const actions = [];
        if (this.save.generation === 1 && measured >= 3) {
          actions.push({
            label: bushes.soft || bushes.hard ? "Trigger Drought Season \u2192" : "Trigger Drought Season \u2192",
            style: "btn-crimson",
            onClick: () => this.advanceGalapagosSeason()
          });
        } else if (this.save.generation === 2 && measured >= 3) {
          actions.push({
            label: "Hatch Gen 3 Offspring \u2192",
            style: "btn-sage",
            onClick: () => this.advanceGalapagosSeason()
          });
        } else if (this.save.generation === 3 && measured >= 2) {
          actions.push({
            label: "Verify Evolution in Journal \u2192",
            style: "btn-sage",
            onClick: () => this.openJournal()
          });
        }
        if (this.save.galapagosCompleted) {
          actions.push({
            label: "Sail to Malay Archipelago",
            style: "btn-secondary",
            onClick: () => this.beginExpedition("malay")
          });
        }
        this.ui.setActionButtons(actions);
      } else {
        const realms = this.scene.getObservedRealms();
        const totalObs = this.scene.getObservedFaunaCount();
        this.ui.updateHud({
          expedition: "malay",
          season: this.save.season,
          generation: this.save.generation,
          score: this.save.score,
          progressLabel: `West ${realms.asian}/3 \xB7 East ${realms.australian}/3`
        });
        const actions = [];
        if (!this.save.wallaceLinePlotted && realms.asian >= 2 && realms.australian >= 2 && !this.scene.plottingWallace) {
          actions.push({
            label: "Plot Wallace Line on Trench \u2192",
            style: "btn-crimson",
            onClick: () => {
              this.audio.playChime();
              this.unlockConcept("wallace_line", true);
              this.scene.startWallacePlottingMode();
              this.refreshUI();
              this.ui.showToast("Tap all 5 glowing buoys along the DEEP dark-blue trench!");
            }
          });
        } else if (this.scene.plottingWallace) {
          actions.push({
            label: "Tap the 5 Deep-Trench Buoys...",
            style: "btn-secondary",
            onClick: () => this.ui.showToast("Click or tap each glowing brass buoy along the deep blue trench!")
          });
        }
        actions.push({
          label: "Return to Galapagos",
          style: "btn-secondary",
          onClick: () => this.beginExpedition("galapagos")
        });
        if (totalObs === 6 && this.save.wallaceLinePlotted) {
          actions.push({
            label: "View Monograph",
            style: "btn-sage",
            onClick: () => this.finishWallaceLine()
          });
        }
        this.ui.setActionButtons(actions);
      }
      this.ui.updateTutorial(this.save.tutorialStep, this.save.tutorialHidden);
    }
    registerWindowHandle() {
      const app = this;
      window.game = {
        get state() {
          return {
            screen: app.scene.screenMode,
            expedition: app.save.expedition,
            season: app.save.season,
            generation: app.save.generation,
            score: app.save.score,
            lives: 3,
            player: app.scene.getPlayerPosition(),
            measuredCount: app.scene.getMeasuredCount(),
            observedFaunaCount: app.scene.getObservedFaunaCount(),
            wallaceLinePlotted: app.save.wallaceLinePlotted,
            activeModal: app.ui.activeModal,
            tutorialStep: app.save.tutorialStep
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            app.scene.stepSimulation(dt);
          }
        },
        pause() {
          app.scene.pausedForModal = true;
        },
        resume() {
          app.scene.pausedForModal = false;
        },
        startExpedition(exp = "galapagos") {
          app.beginExpedition(exp);
        },
        advanceSeason() {
          app.advanceGalapagosSeason();
        },
        openJournal() {
          app.openJournal();
        },
        closeModal() {
          app.ui.closeModal();
        },
        completeWallaceLine() {
          if (app.save.expedition !== "malay") {
            app.beginExpedition("malay");
          }
          app.scene.completeWallaceLinePlotVisual();
          app.finishWallaceLine();
        }
      };
    }
  };
  document.fonts.ready.then(() => {
    new IslandsOfSelectionApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLURlbE0zZC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0V4cGVkaXRpb25TY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9kYXRhL2N1cnJpY3VsdW0udHMiLCAiLi4vc3JjL3VpL092ZXJsYXlVSS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvc3RvcmFnZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRXhwZWRpdGlvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRXhwZWRpdGlvblNjZW5lJztcbmltcG9ydCB7IE92ZXJsYXlVSSB9IGZyb20gJy4vdWkvT3ZlcmxheVVJJztcbmltcG9ydCB7IE5hdHVyYWxpc3RBdWRpbyB9IGZyb20gJy4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQge1xuICBiaW5kRXhwZWRpdGlvbkF1dG9TYXZlLFxuICBjbGVhckFjdGl2ZVJ1blNhdmUsXG4gIGNyZWF0ZURlZmF1bHRTYXZlLFxuICBsb2FkRXhwZWRpdGlvblNhdmUsXG4gIHBlcnNpc3RFeHBlZGl0aW9uU2F2ZSxcbn0gZnJvbSAnLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuaW1wb3J0IHsgQ09OQ0VQVFMgfSBmcm9tICcuL2RhdGEvY3VycmljdWx1bSc7XG5pbXBvcnQgeyBFeHBlZGl0aW9uSWQsIEZpbmNoRGF0YSwgTWFsYXlTcGVjaWVzRGF0YSwgU2F2ZVN0YXRlLCBTZWVkQnVzaERhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmIGYudjAgPT09IDEgJiYgZi51MSA9PT0gMSAmJiBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuY2xhc3MgSXNsYW5kc09mU2VsZWN0aW9uQXBwIHtcbiAgcHJpdmF0ZSBnYW1lOiBQaGFzZXIuR2FtZTtcbiAgcHJpdmF0ZSBzY2VuZSE6IEV4cGVkaXRpb25TY2VuZTtcbiAgcHJpdmF0ZSB1aSA9IG5ldyBPdmVybGF5VUkoKTtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBOYXR1cmFsaXN0QXVkaW8oKTtcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlU3RhdGUgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNjZW5lUmVhZHkgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvLnByZWxvYWQoKTtcblxuICAgIGNvbnN0IGV4cFNjZW5lID0gbmV3IEV4cGVkaXRpb25TY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUgPSBleHBTY2VuZTtcblxuICAgIHRoaXMuZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2M4ZGNlMCcsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW2V4cFNjZW5lXSxcbiAgICAgIGNhbGxiYWNrczoge1xuICAgICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHsgaGFzU2F2ZSwgc3RhdGUgfSA9IGF3YWl0IGxvYWRFeHBlZGl0aW9uU2F2ZSgpO1xuICAgIHRoaXMuc2F2ZSA9IHN0YXRlO1xuICAgIHRoaXMudWkuc2V0Q29udGludWVBdmFpbGFibGUoaGFzU2F2ZSk7XG4gICAgdGhpcy51aS51cGRhdGVNdXRlQnV0dG9uKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrQ29uY2VwdChpZDogc3RyaW5nLCBzaG93UG9wdXAgPSB0cnVlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2F2ZS51bmxvY2tlZENvbmNlcHRzLmluY2x1ZGVzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZS51bmxvY2tlZENvbmNlcHRzLnB1c2goaWQpO1xuICAgIGNvbnN0IGNvbmNlcHQgPSBDT05DRVBUU1tpZF07XG4gICAgaWYgKGNvbmNlcHQgJiYgc2hvd1BvcHVwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDaGltZSgpO1xuICAgICAgdGhpcy51aS5zaG93Q29uY2VwdFBvcHVwKGNvbmNlcHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbignc2NlbmUtcmVhZHknLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lUmVhZHkgPSB0cnVlO1xuICAgICAgdGhpcy51aS5zaG93VGl0bGUoKTtcbiAgICB9KTtcblxuICAgIC8vIFVJIC0+IEFwcCBldmVudHNcbiAgICB0aGlzLnVpLmV2ZW50cy5vbignc3RhcnQtbmV3JywgYXN5bmMgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2hpbWUoKTtcbiAgICAgIGF3YWl0IGNsZWFyQWN0aXZlUnVuU2F2ZSgpO1xuICAgICAgY29uc3QgYmVzdCA9IHRoaXMuc2F2ZS5oaWdoU2NvcmU7XG4gICAgICB0aGlzLnNhdmUgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICAgICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IGJlc3Q7XG4gICAgICB0aGlzLmJlZ2luRXhwZWRpdGlvbignZ2FsYXBhZ29zJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLmV2ZW50cy5vbignY29udGludWUtc2F2ZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDaGltZSgpO1xuICAgICAgdGhpcy5iZWdpbkV4cGVkaXRpb24odGhpcy5zYXZlLmV4cGVkaXRpb24sIHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5ldmVudHMub24oJ29wZW4tam91cm5hbCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNoaW1lKCk7XG4gICAgICB0aGlzLm9wZW5Kb3VybmFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLmV2ZW50cy5vbigndG9nZ2xlLW11dGUnLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51aS51cGRhdGVNdXRlQnV0dG9uKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuZXZlbnRzLm9uKCdkaXNtaXNzLXR1dG9yaWFsJywgKCkgPT4ge1xuICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsSGlkZGVuID0gdHJ1ZTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuZXZlbnRzLm9uKCdtb2RhbC1vcGVuZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnBhdXNlZEZvck1vZGFsID0gdHJ1ZTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuZXZlbnRzLm9uKCdtb2RhbC1jbG9zZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLmV2ZW50cy5vbignY2FsaXBlci10aWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2FsaXBlcigpO1xuICAgIH0pO1xuXG4gICAgLy8gU2NlbmUgLT4gQXBwIGV2ZW50c1xuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdwbGF5ZXItbW92ZWQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgICB0aGlzLnNhdmUudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdzaGlwLXNhaWwtd2FrZScsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVdhdmUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdpbnNwZWN0LWZpbmNoJywgKGZpbmNoOiBGaW5jaERhdGEpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNoaXJwKCk7XG4gICAgICB0aGlzLnVpLnNob3dDYWxpcGVyTW9kYWwoZmluY2gsIChtZWFzdXJlZE1tKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNrZXRjaCgpO1xuICAgICAgICBpZiAoIWZpbmNoLm1lYXN1cmVkKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5tYXJrRmluY2hNZWFzdXJlZChmaW5jaC5pZCk7XG4gICAgICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IDEwMDtcbiAgICAgICAgICB0aGlzLnJlY29yZEdlbmVyYXRpb25NZWFzdXJlbWVudChtZWFzdXJlZE1tKTtcbiAgICAgICAgICB0aGlzLnVpLnNob3dUb2FzdChgU2tldGNoZWQgJHtmaW5jaC5uYW1lfTogJHttZWFzdXJlZE1tLnRvRml4ZWQoMSl9IG1tICgrMTAwKWApO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPCAyKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICAgIH1cbiAgICAgICAgLy8gVHJpZ2dlciBWYXJpYXRpb24gY29uY2VwdCBvbiBmaXJzdCBmaW5jaCBtZWFzdXJlZFxuICAgICAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZENvbmNlcHRzLmluY2x1ZGVzKCd2YXJpYXRpb24nKSkge1xuICAgICAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgndmFyaWF0aW9uJywgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgICAgLy8gVHJpZ2dlciBIZXJpdGFiaWxpdHkgY29uY2VwdCBpbiBHZW4gM1xuICAgICAgICBpZiAodGhpcy5zYXZlLmdlbmVyYXRpb24gPT09IDMgJiYgIXRoaXMuc2F2ZS51bmxvY2tlZENvbmNlcHRzLmluY2x1ZGVzKCdoZXJpdGFiaWxpdHknKSkge1xuICAgICAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgnaGVyaXRhYmlsaXR5JywgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICBwZXJzaXN0RXhwZWRpdGlvblNhdmUodGhpcy5zYXZlKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ2luc3BlY3QtYnVzaCcsIChidXNoOiBTZWVkQnVzaERhdGEpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNoaW1lKCk7XG4gICAgICB0aGlzLnVpLnNob3dCdXNoTW9kYWwoYnVzaCwgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTa2V0Y2goKTtcbiAgICAgICAgaWYgKCFidXNoLmluc3BlY3RlZCkge1xuICAgICAgICAgIHRoaXMuc2NlbmUubWFya0J1c2hJbnNwZWN0ZWQoYnVzaC5pZCk7XG4gICAgICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IDc1O1xuICAgICAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGBMb2dnZWQgJHtidXNoLmxhYmVsfSAoKzc1KWApO1xuICAgICAgICB9XG4gICAgICAgIHBlcnNpc3RFeHBlZGl0aW9uU2F2ZSh0aGlzLnNhdmUpO1xuICAgICAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbignaW5zcGVjdC1mYXVuYScsIChzcGVjaWVzOiBNYWxheVNwZWNpZXNEYXRhKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDaGlycCgpO1xuICAgICAgdGhpcy51aS5zaG93RmF1bmFNb2RhbChzcGVjaWVzLCAoY29ycmVjdCkgPT4ge1xuICAgICAgICBpZiAoY29ycmVjdCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNrZXRjaCgpO1xuICAgICAgICAgIGlmICghdGhpcy5zYXZlLm9ic2VydmVkU3BlY2llc0lkcy5pbmNsdWRlcyhzcGVjaWVzLmlkKSkge1xuICAgICAgICAgICAgdGhpcy5zYXZlLm9ic2VydmVkU3BlY2llc0lkcy5wdXNoKHNwZWNpZXMuaWQpO1xuICAgICAgICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IDE1MDtcbiAgICAgICAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGBMb2dnZWQgJHtzcGVjaWVzLm5hbWV9ICgrMTUwKWApO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnNjZW5lLm1hcmtGYXVuYU9ic2VydmVkKHNwZWNpZXMuaWQpO1xuICAgICAgICAgIHBlcnNpc3RFeHBlZGl0aW9uU2F2ZSh0aGlzLnNhdmUpO1xuICAgICAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ3dhbGxhY2UtYnVveS13cm9uZycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNhbGlwZXIoKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdTaGFsbG93IHNoZWxmISBJY2UtQWdlIGxhbmQgYnJpZGdlcyBjcm9zc2VkIGhlcmUgXHUyMDE0IHBsb3QgYWxvbmcgdGhlIERFRVAgZGFyay1ibHVlIHRyZW5jaCEnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCd3YWxsYWNlLWJ1b3ktbGlua2VkJywgKGNvdW50OiBudW1iZXIsIHRvdGFsOiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNrZXRjaCgpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYFRyZW5jaCBCdW95ICR7Y291bnR9LyR7dG90YWx9IGlua2VkIWApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ3dhbGxhY2UtbGluZS1jb21wbGV0ZScsICgpID0+IHtcbiAgICAgIHRoaXMuZmluaXNoV2FsbGFjZUxpbmUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb3JkR2VuZXJhdGlvbk1lYXN1cmVtZW50KGRlcHRoTW06IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBlbnRyeSA9IHRoaXMuc2F2ZS5nZW5lcmF0aW9uSGlzdG9yeS5maW5kKChnKSA9PiBnLmdlbmVyYXRpb24gPT09IHRoaXMuc2F2ZS5nZW5lcmF0aW9uKTtcbiAgICBpZiAoIWVudHJ5KSB7XG4gICAgICBlbnRyeSA9IHtcbiAgICAgICAgZ2VuZXJhdGlvbjogdGhpcy5zYXZlLmdlbmVyYXRpb24sXG4gICAgICAgIHNlYXNvbjogdGhpcy5zYXZlLnNlYXNvbixcbiAgICAgICAgbWVhc3VyZWREZXB0aHM6IFtdLFxuICAgICAgICBtZWFuQmVha0RlcHRoOiBkZXB0aE1tLFxuICAgICAgfTtcbiAgICAgIHRoaXMuc2F2ZS5nZW5lcmF0aW9uSGlzdG9yeS5wdXNoKGVudHJ5KTtcbiAgICB9XG4gICAgZW50cnkubWVhc3VyZWREZXB0aHMucHVzaChkZXB0aE1tKTtcbiAgICBjb25zdCBzdW0gPSBlbnRyeS5tZWFzdXJlZERlcHRocy5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcbiAgICBlbnRyeS5tZWFuQmVha0RlcHRoID0gc3VtIC8gZW50cnkubWVhc3VyZWREZXB0aHMubGVuZ3RoO1xuICB9XG5cbiAgcHVibGljIGJlZ2luRXhwZWRpdGlvbihleHBlZGl0aW9uOiBFeHBlZGl0aW9uSWQsIHJlc3VtaW5nID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NlbmVSZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZS5leHBlZGl0aW9uID0gZXhwZWRpdGlvbjtcbiAgICB0aGlzLnNjZW5lLnNldFNjcmVlbk1vZGUoJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVpLnNob3dHYW1lcGxheUh1ZCgpO1xuXG4gICAgaWYgKGV4cGVkaXRpb24gPT09ICdnYWxhcGFnb3MnKSB7XG4gICAgICB0aGlzLnNjZW5lLmJ1aWxkR2FsYXBhZ29zV29ybGQodGhpcy5zYXZlLnNlYXNvbiwgdGhpcy5zYXZlLmdlbmVyYXRpb24pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjZW5lLmJ1aWxkTWFsYXlXb3JsZCh0aGlzLnNhdmUub2JzZXJ2ZWRTcGVjaWVzSWRzLCB0aGlzLnNhdmUud2FsbGFjZUxpbmVQbG90dGVkKTtcbiAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPSA1O1xuICAgICAgaWYgKCFyZXN1bWluZyAmJiAhdGhpcy5zYXZlLnVubG9ja2VkQ29uY2VwdHMuaW5jbHVkZXMoJ2Jpb2dlb2dyYXBoeScpKSB7XG4gICAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgnYmlvZ2VvZ3JhcGh5JywgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnVuc3ViQXV0b1NhdmUpIHtcbiAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IGJpbmRFeHBlZGl0aW9uQXV0b1NhdmUoKCkgPT4gKHsgLi4udGhpcy5zYXZlIH0pKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VHYWxhcGFnb3NTZWFzb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2F2ZS5leHBlZGl0aW9uICE9PSAnZ2FsYXBhZ29zJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNlYXNvbigpO1xuXG4gICAgaWYgKHRoaXMuc2F2ZS5nZW5lcmF0aW9uID09PSAxKSB7XG4gICAgICB0aGlzLnNhdmUuZ2VuZXJhdGlvbiA9IDI7XG4gICAgICB0aGlzLnNhdmUuc2Vhc29uID0gJ2Ryb3VnaHQnO1xuICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICB0aGlzLnNjZW5lLmJ1aWxkR2FsYXBhZ29zV29ybGQoJ2Ryb3VnaHQnLCAyKTtcbiAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgnc2VsZWN0aW9uX3ByZXNzdXJlJywgdHJ1ZSk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCgnU2V2ZXJlIERyb3VnaHQhIFNvZnQgc2VlZHMgd2l0aGVyZWQgXHUyMDE0IG1lYXN1cmUgc3Vydml2aW5nIGZpbmNoZXMuJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNhdmUuZ2VuZXJhdGlvbiA9PT0gMikge1xuICAgICAgdGhpcy5zYXZlLmdlbmVyYXRpb24gPSAzO1xuICAgICAgdGhpcy5zYXZlLnNlYXNvbiA9ICdwb3N0X2Ryb3VnaHQnO1xuICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9IDQ7XG4gICAgICB0aGlzLnNjZW5lLmJ1aWxkR2FsYXBhZ29zV29ybGQoJ3Bvc3RfZHJvdWdodCcsIDMpO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdoZXJpdGFiaWxpdHknLCB0cnVlKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdHZW5lcmF0aW9uIDMgaGF0Y2hlZCEgTWVhc3VyZSB0aGUgb2Zmc3ByaW5nIGJlYWtzLicpO1xuICAgIH1cbiAgICBwZXJzaXN0RXhwZWRpdGlvblNhdmUodGhpcy5zYXZlKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuSm91cm5hbCgpOiB2b2lkIHtcbiAgICBjb25zdCBoYXNHZW4zID0gdGhpcy5zYXZlLmdlbmVyYXRpb25IaXN0b3J5LnNvbWUoKGcpID0+IGcuZ2VuZXJhdGlvbiA9PT0gMyAmJiBnLm1lYXN1cmVkRGVwdGhzLmxlbmd0aCA+PSAyKTtcbiAgICB0aGlzLnVpLnNob3dKb3VybmFsTW9kYWwoe1xuICAgICAgZ2VuZXJhdGlvbkhpc3Rvcnk6IHRoaXMuc2F2ZS5nZW5lcmF0aW9uSGlzdG9yeSxcbiAgICAgIG9ic2VydmVkU3BlY2llc0lkczogdGhpcy5zYXZlLm9ic2VydmVkU3BlY2llc0lkcyxcbiAgICAgIHVubG9ja2VkQ29uY2VwdHM6IHRoaXMuc2F2ZS51bmxvY2tlZENvbmNlcHRzLFxuICAgICAgY2FuVmVyaWZ5RXZvbHV0aW9uOiBoYXNHZW4zLFxuICAgICAgZ2FsYXBhZ29zQ29tcGxldGVkOiB0aGlzLnNhdmUuZ2FsYXBhZ29zQ29tcGxldGVkLFxuICAgICAgb25WZXJpZnlFdm9sdXRpb246ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RmFuZmFyZSgpO1xuICAgICAgICB0aGlzLnNhdmUuZ2FsYXBhZ29zQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IDMwMDtcbiAgICAgICAgcGVyc2lzdEV4cGVkaXRpb25TYXZlKHRoaXMuc2F2ZSk7XG4gICAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdOYXR1cmFsIFNlbGVjdGlvbiBWZXJpZmllZCEgKCszMDApIFJlYWR5IHRvIHNhaWwgdG8gdGhlIE1hbGF5IEFyY2hpcGVsYWdvIScpO1xuICAgICAgICB0aGlzLmJlZ2luRXhwZWRpdGlvbignbWFsYXknKTtcbiAgICAgIH0sXG4gICAgICBvblNhaWxUb01hbGF5OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYmVnaW5FeHBlZGl0aW9uKCdtYWxheScpO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoV2FsbGFjZUxpbmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5RmFuZmFyZSgpO1xuICAgIHRoaXMuc2F2ZS53YWxsYWNlTGluZVBsb3R0ZWQgPSB0cnVlO1xuICAgIHRoaXMuc2F2ZS5tYWxheUNvbXBsZXRlZCA9IHRydWU7XG4gICAgdGhpcy5zYXZlLnNjb3JlICs9IDQwMDtcbiAgICB0aGlzLnNhdmUudHV0b3JpYWxTdGVwID0gNjtcbiAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ3dhbGxhY2VfbGluZScsIGZhbHNlKTtcbiAgICBwZXJzaXN0RXhwZWRpdGlvblNhdmUodGhpcy5zYXZlKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuXG4gICAgY29uc3QgZ2VuMU1lYW4gPSB0aGlzLnNhdmUuZ2VuZXJhdGlvbkhpc3RvcnkuZmluZCgoZykgPT4gZy5nZW5lcmF0aW9uID09PSAxKT8ubWVhbkJlYWtEZXB0aCA/PyA5LjQ7XG4gICAgY29uc3QgZ2VuM01lYW4gPSB0aGlzLnNhdmUuZ2VuZXJhdGlvbkhpc3RvcnkuZmluZCgoZykgPT4gZy5nZW5lcmF0aW9uID09PSAzKT8ubWVhbkJlYWtEZXB0aCA/PyAxMi4xO1xuXG4gICAgdGhpcy5zY2VuZS5zZXRTY3JlZW5Nb2RlKCdnYW1lb3ZlcicpO1xuICAgIHRoaXMudWkuc2hvd1ZpY3RvcnlNb25vZ3JhcGgoe1xuICAgICAgc2NvcmU6IHRoaXMuc2F2ZS5zY29yZSxcbiAgICAgIGdlbjFNZWFuLFxuICAgICAgZ2VuM01lYW4sXG4gICAgICBzcGVjaWVzQ291bnQ6IHRoaXMuc2F2ZS5vYnNlcnZlZFNwZWNpZXNJZHMubGVuZ3RoLFxuICAgICAgb25QbGF5QWdhaW46IGFzeW5jICgpID0+IHtcbiAgICAgICAgYXdhaXQgY2xlYXJBY3RpdmVSdW5TYXZlKCk7XG4gICAgICAgIGNvbnN0IGJlc3QgPSB0aGlzLnNhdmUuaGlnaFNjb3JlO1xuICAgICAgICB0aGlzLnNhdmUgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICAgICAgICB0aGlzLnNhdmUuaGlnaFNjb3JlID0gYmVzdDtcbiAgICAgICAgdGhpcy5iZWdpbkV4cGVkaXRpb24oJ2dhbGFwYWdvcycpO1xuICAgICAgfSxcbiAgICAgIG9uRXhwbG9yZUZyZWVseTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnNldFNjcmVlbk1vZGUoJ3BsYXlpbmcnKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hVSSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLmV4cGVkaXRpb24gPT09ICdnYWxhcGFnb3MnKSB7XG4gICAgICBjb25zdCBtZWFzdXJlZCA9IHRoaXMuc2NlbmUuZ2V0TWVhc3VyZWRDb3VudCgpO1xuICAgICAgY29uc3QgbmVlZGVkID0gdGhpcy5zYXZlLmdlbmVyYXRpb24gPT09IDMgPyAyIDogMztcbiAgICAgIGNvbnN0IGJ1c2hlcyA9IHRoaXMuc2NlbmUuZ2V0SW5zcGVjdGVkQnVzaGVzKCk7XG5cbiAgICAgIHRoaXMudWkudXBkYXRlSHVkKHtcbiAgICAgICAgZXhwZWRpdGlvbjogJ2dhbGFwYWdvcycsXG4gICAgICAgIHNlYXNvbjogdGhpcy5zYXZlLnNlYXNvbixcbiAgICAgICAgZ2VuZXJhdGlvbjogdGhpcy5zYXZlLmdlbmVyYXRpb24sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNhdmUuc2NvcmUsXG4gICAgICAgIHByb2dyZXNzTGFiZWw6IGBGaW5jaGVzOiAke21lYXN1cmVkfS8ke25lZWRlZH1gLFxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGFjdGlvbnM6IHsgbGFiZWw6IHN0cmluZzsgc3R5bGU/OiBzdHJpbmc7IG9uQ2xpY2s6ICgpID0+IHZvaWQgfVtdID0gW107XG4gICAgICBpZiAodGhpcy5zYXZlLmdlbmVyYXRpb24gPT09IDEgJiYgbWVhc3VyZWQgPj0gMykge1xuICAgICAgICBhY3Rpb25zLnB1c2goe1xuICAgICAgICAgIGxhYmVsOiBidXNoZXMuc29mdCB8fCBidXNoZXMuaGFyZCA/ICdUcmlnZ2VyIERyb3VnaHQgU2Vhc29uIFx1MjE5MicgOiAnVHJpZ2dlciBEcm91Z2h0IFNlYXNvbiBcdTIxOTInLFxuICAgICAgICAgIHN0eWxlOiAnYnRuLWNyaW1zb24nLFxuICAgICAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMuYWR2YW5jZUdhbGFwYWdvc1NlYXNvbigpLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zYXZlLmdlbmVyYXRpb24gPT09IDIgJiYgbWVhc3VyZWQgPj0gMykge1xuICAgICAgICBhY3Rpb25zLnB1c2goe1xuICAgICAgICAgIGxhYmVsOiAnSGF0Y2ggR2VuIDMgT2Zmc3ByaW5nIFx1MjE5MicsXG4gICAgICAgICAgc3R5bGU6ICdidG4tc2FnZScsXG4gICAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5hZHZhbmNlR2FsYXBhZ29zU2Vhc29uKCksXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNhdmUuZ2VuZXJhdGlvbiA9PT0gMyAmJiBtZWFzdXJlZCA+PSAyKSB7XG4gICAgICAgIGFjdGlvbnMucHVzaCh7XG4gICAgICAgICAgbGFiZWw6ICdWZXJpZnkgRXZvbHV0aW9uIGluIEpvdXJuYWwgXHUyMTkyJyxcbiAgICAgICAgICBzdHlsZTogJ2J0bi1zYWdlJyxcbiAgICAgICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLm9wZW5Kb3VybmFsKCksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2F2ZS5nYWxhcGFnb3NDb21wbGV0ZWQpIHtcbiAgICAgICAgYWN0aW9ucy5wdXNoKHtcbiAgICAgICAgICBsYWJlbDogJ1NhaWwgdG8gTWFsYXkgQXJjaGlwZWxhZ28nLFxuICAgICAgICAgIHN0eWxlOiAnYnRuLXNlY29uZGFyeScsXG4gICAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5iZWdpbkV4cGVkaXRpb24oJ21hbGF5JyksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy51aS5zZXRBY3Rpb25CdXR0b25zKGFjdGlvbnMpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCByZWFsbXMgPSB0aGlzLnNjZW5lLmdldE9ic2VydmVkUmVhbG1zKCk7XG4gICAgICBjb25zdCB0b3RhbE9icyA9IHRoaXMuc2NlbmUuZ2V0T2JzZXJ2ZWRGYXVuYUNvdW50KCk7XG4gICAgICB0aGlzLnVpLnVwZGF0ZUh1ZCh7XG4gICAgICAgIGV4cGVkaXRpb246ICdtYWxheScsXG4gICAgICAgIHNlYXNvbjogdGhpcy5zYXZlLnNlYXNvbixcbiAgICAgICAgZ2VuZXJhdGlvbjogdGhpcy5zYXZlLmdlbmVyYXRpb24sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNhdmUuc2NvcmUsXG4gICAgICAgIHByb2dyZXNzTGFiZWw6IGBXZXN0ICR7cmVhbG1zLmFzaWFufS8zIFx1MDBCNyBFYXN0ICR7cmVhbG1zLmF1c3RyYWxpYW59LzNgLFxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGFjdGlvbnM6IHsgbGFiZWw6IHN0cmluZzsgc3R5bGU/OiBzdHJpbmc7IG9uQ2xpY2s6ICgpID0+IHZvaWQgfVtdID0gW107XG4gICAgICBpZiAoIXRoaXMuc2F2ZS53YWxsYWNlTGluZVBsb3R0ZWQgJiYgcmVhbG1zLmFzaWFuID49IDIgJiYgcmVhbG1zLmF1c3RyYWxpYW4gPj0gMiAmJiAhdGhpcy5zY2VuZS5wbG90dGluZ1dhbGxhY2UpIHtcbiAgICAgICAgYWN0aW9ucy5wdXNoKHtcbiAgICAgICAgICBsYWJlbDogJ1Bsb3QgV2FsbGFjZSBMaW5lIG9uIFRyZW5jaCBcdTIxOTInLFxuICAgICAgICAgIHN0eWxlOiAnYnRuLWNyaW1zb24nLFxuICAgICAgICAgIG9uQ2xpY2s6ICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUNoaW1lKCk7XG4gICAgICAgICAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ3dhbGxhY2VfbGluZScsIHRydWUpO1xuICAgICAgICAgICAgdGhpcy5zY2VuZS5zdGFydFdhbGxhY2VQbG90dGluZ01vZGUoKTtcbiAgICAgICAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgICAgICAgICB0aGlzLnVpLnNob3dUb2FzdCgnVGFwIGFsbCA1IGdsb3dpbmcgYnVveXMgYWxvbmcgdGhlIERFRVAgZGFyay1ibHVlIHRyZW5jaCEnKTtcbiAgICAgICAgICB9LFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY2VuZS5wbG90dGluZ1dhbGxhY2UpIHtcbiAgICAgICAgYWN0aW9ucy5wdXNoKHtcbiAgICAgICAgICBsYWJlbDogJ1RhcCB0aGUgNSBEZWVwLVRyZW5jaCBCdW95cy4uLicsXG4gICAgICAgICAgc3R5bGU6ICdidG4tc2Vjb25kYXJ5JyxcbiAgICAgICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLnVpLnNob3dUb2FzdCgnQ2xpY2sgb3IgdGFwIGVhY2ggZ2xvd2luZyBicmFzcyBidW95IGFsb25nIHRoZSBkZWVwIGJsdWUgdHJlbmNoIScpLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgYWN0aW9ucy5wdXNoKHtcbiAgICAgICAgbGFiZWw6ICdSZXR1cm4gdG8gR2FsYXBhZ29zJyxcbiAgICAgICAgc3R5bGU6ICdidG4tc2Vjb25kYXJ5JyxcbiAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5iZWdpbkV4cGVkaXRpb24oJ2dhbGFwYWdvcycpLFxuICAgICAgfSk7XG5cbiAgICAgIGlmICh0b3RhbE9icyA9PT0gNiAmJiB0aGlzLnNhdmUud2FsbGFjZUxpbmVQbG90dGVkKSB7XG4gICAgICAgIGFjdGlvbnMucHVzaCh7XG4gICAgICAgICAgbGFiZWw6ICdWaWV3IE1vbm9ncmFwaCcsXG4gICAgICAgICAgc3R5bGU6ICdidG4tc2FnZScsXG4gICAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5maW5pc2hXYWxsYWNlTGluZSgpLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudWkuc2V0QWN0aW9uQnV0dG9ucyhhY3Rpb25zKTtcbiAgICB9XG5cbiAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAsIHRoaXMuc2F2ZS50dXRvcmlhbEhpZGRlbik7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGFwcCA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBhcHAuc2NlbmUuc2NyZWVuTW9kZSxcbiAgICAgICAgICBleHBlZGl0aW9uOiBhcHAuc2F2ZS5leHBlZGl0aW9uLFxuICAgICAgICAgIHNlYXNvbjogYXBwLnNhdmUuc2Vhc29uLFxuICAgICAgICAgIGdlbmVyYXRpb246IGFwcC5zYXZlLmdlbmVyYXRpb24sXG4gICAgICAgICAgc2NvcmU6IGFwcC5zYXZlLnNjb3JlLFxuICAgICAgICAgIGxpdmVzOiAzLFxuICAgICAgICAgIHBsYXllcjogYXBwLnNjZW5lLmdldFBsYXllclBvc2l0aW9uKCksXG4gICAgICAgICAgbWVhc3VyZWRDb3VudDogYXBwLnNjZW5lLmdldE1lYXN1cmVkQ291bnQoKSxcbiAgICAgICAgICBvYnNlcnZlZEZhdW5hQ291bnQ6IGFwcC5zY2VuZS5nZXRPYnNlcnZlZEZhdW5hQ291bnQoKSxcbiAgICAgICAgICB3YWxsYWNlTGluZVBsb3R0ZWQ6IGFwcC5zYXZlLndhbGxhY2VMaW5lUGxvdHRlZCxcbiAgICAgICAgICBhY3RpdmVNb2RhbDogYXBwLnVpLmFjdGl2ZU1vZGFsLFxuICAgICAgICAgIHR1dG9yaWFsU3RlcDogYXBwLnNhdmUudHV0b3JpYWxTdGVwLFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgYXBwLnNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBhcHAuc2NlbmUucGF1c2VkRm9yTW9kYWwgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgYXBwLnNjZW5lLnBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRFeHBlZGl0aW9uKGV4cDogRXhwZWRpdGlvbklkID0gJ2dhbGFwYWdvcycpIHtcbiAgICAgICAgYXBwLmJlZ2luRXhwZWRpdGlvbihleHApO1xuICAgICAgfSxcbiAgICAgIGFkdmFuY2VTZWFzb24oKSB7XG4gICAgICAgIGFwcC5hZHZhbmNlR2FsYXBhZ29zU2Vhc29uKCk7XG4gICAgICB9LFxuICAgICAgb3BlbkpvdXJuYWwoKSB7XG4gICAgICAgIGFwcC5vcGVuSm91cm5hbCgpO1xuICAgICAgfSxcbiAgICAgIGNsb3NlTW9kYWwoKSB7XG4gICAgICAgIGFwcC51aS5jbG9zZU1vZGFsKCk7XG4gICAgICB9LFxuICAgICAgY29tcGxldGVXYWxsYWNlTGluZSgpIHtcbiAgICAgICAgaWYgKGFwcC5zYXZlLmV4cGVkaXRpb24gIT09ICdtYWxheScpIHtcbiAgICAgICAgICBhcHAuYmVnaW5FeHBlZGl0aW9uKCdtYWxheScpO1xuICAgICAgICB9XG4gICAgICAgIGFwcC5zY2VuZS5jb21wbGV0ZVdhbGxhY2VMaW5lUGxvdFZpc3VhbCgpO1xuICAgICAgICBhcHAuZmluaXNoV2FsbGFjZUxpbmUoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5kb2N1bWVudC5mb250cy5yZWFkeS50aGVuKCgpID0+IHtcbiAgbmV3IElzbGFuZHNPZlNlbGVjdGlvbkFwcCgpO1xufSk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEJlYWtDYXRlZ29yeSxcbiAgRXhwZWRpdGlvbklkLFxuICBGaW5jaERhdGEsXG4gIE1hbGF5U3BlY2llc0RhdGEsXG4gIFNjcmVlbk1vZGUsXG4gIFNlYXNvbklkLFxuICBTZWVkQnVzaERhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IE1BTEFZX1NQRUNJRVMgfSBmcm9tICcuLi9kYXRhL2N1cnJpY3VsdW0nO1xuXG5jb25zdCBXT1JMRF9XID0gMTQwMDtcbmNvbnN0IFdPUkxEX0ggPSAxMDUwO1xuY29uc3QgSVNMQU5EX0NYID0gNzAwO1xuY29uc3QgSVNMQU5EX0NZID0gNTI1O1xuY29uc3QgSVNMQU5EX1JYID0gNDcwO1xuY29uc3QgSVNMQU5EX1JZID0gMzQwO1xuXG5pbnRlcmZhY2UgRmluY2hBY3RvciB7XG4gIGRhdGE6IEZpbmNoRGF0YTtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3RhdHVzVGFnOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIGhvcFBoYXNlOiBudW1iZXI7XG4gIHdhaXRUaW1lcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQnVzaEFjdG9yIHtcbiAgZGF0YTogU2VlZEJ1c2hEYXRhO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgRmF1bmFBY3RvciB7XG4gIGRhdGE6IE1hbGF5U3BlY2llc0RhdGE7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUcmVuY2hCdW95IHtcbiAgaWQ6IHN0cmluZztcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGlzVHJlbmNoOiBib29sZWFuO1xuICBsaW5rZWQ6IGJvb2xlYW47XG4gIGNpcmNsZTogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5leHBvcnQgY2xhc3MgRXhwZWRpdGlvblNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGV2ZW50c0J1cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcblxuICBwdWJsaWMgc2NyZWVuTW9kZTogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyBleHBlZGl0aW9uOiBFeHBlZGl0aW9uSWQgPSAnZ2FsYXBhZ29zJztcbiAgcHVibGljIHNlYXNvbjogU2Vhc29uSWQgPSAnd2V0JztcbiAgcHVibGljIGdlbmVyYXRpb24gPSAxO1xuICBwdWJsaWMgcGxvdHRpbmdXYWxsYWNlID0gZmFsc2U7XG4gIHB1YmxpYyB3YWxsYWNlTGluZVBsb3R0ZWQgPSBmYWxzZTtcbiAgcHVibGljIHBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG5cbiAgcHVibGljIGZpbmNoZXM6IEZpbmNoQWN0b3JbXSA9IFtdO1xuICBwdWJsaWMgYnVzaGVzOiBCdXNoQWN0b3JbXSA9IFtdO1xuICBwdWJsaWMgZmF1bmFBY3RvcnM6IEZhdW5hQWN0b3JbXSA9IFtdO1xuICBwcml2YXRlIGJ1b3lzOiBUcmVuY2hCdW95W10gPSBbXTtcbiAgcHJpdmF0ZSBsaW5rZWRUcmVuY2hCdW95czogVHJlbmNoQnVveVtdID0gW107XG5cbiAgcHJpdmF0ZSBvY2VhblRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB3b3JsZEdyb3VwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzZWFzb25PdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB3YWxsYWNlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2FrZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgcGxheWVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBsYXllckNvbXBhc3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIHRhcmdldE1hcmtlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgcHJvbXB0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgbW92ZVRhcmdldDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGVuZGluZ0luc3BlY3Q6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdha2VQb2ludHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGFscGhhOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgZHVzdE1vdGVzOiB7IG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkFyYzsgdng6IG51bWJlcjsgdnk6IG51bWJlciB9W10gPSBbXTtcblxuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlzV0FTRCE6IHtcbiAgICBXOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBEOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNQQUNFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG5cbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG4gIHByaXZhdGUgaGFzTW92ZWRPbmNlID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0V4cGVkaXRpb25TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29jZWFuX3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL29jZWFuX3RpbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpc2xhbmRfZ3Jhc3MnLCAnYXNzZXRzL2JhY2tncm91bmRzL2lzbGFuZF9ncmFzc190aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmF0dXJhbGlzdCcsICdhc3NldHMvc3ByaXRlcy9uYXR1cmFsaXN0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2hpcCcsICdhc3NldHMvc3ByaXRlcy9zaGlwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmluY2hfc2hhbGxvdycsICdhc3NldHMvc3ByaXRlcy9maW5jaF9zaGFsbG93LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmluY2hfbWVkaXVtJywgJ2Fzc2V0cy9zcHJpdGVzL2ZpbmNoX21lZGl1bS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZpbmNoX2RlZXAnLCAnYXNzZXRzL3Nwcml0ZXMvZmluY2hfZGVlcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2J1c2hfc29mdCcsICdhc3NldHMvc3ByaXRlcy9idXNoX3NvZnQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdidXNoX2hhcmQnLCAnYXNzZXRzL3Nwcml0ZXMvYnVzaF9oYXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmF1bmFfdGlnZXInLCAnYXNzZXRzL3Nwcml0ZXMvZmF1bmFfdGlnZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmYXVuYV9ob3JuYmlsbCcsICdhc3NldHMvc3ByaXRlcy9mYXVuYV9ob3JuYmlsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZhdW5hX21hY2FxdWUnLCAnYXNzZXRzL3Nwcml0ZXMvZmF1bmFfbWFjYXF1ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZhdW5hX2NvY2thdG9vJywgJ2Fzc2V0cy9zcHJpdGVzL2ZhdW5hX2NvY2thdG9vLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmF1bmFfa2FuZ2Fyb28nLCAnYXNzZXRzL3Nwcml0ZXMvZmF1bmFfa2FuZ2Fyb28ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmYXVuYV9wYXJhZGlzZScsICdhc3NldHMvc3ByaXRlcy9mYXVuYV9wYXJhZGlzZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgYWxsIHBlci1ydW4gZGlzcGxheSBvYmplY3QgYXJyYXlzIGNsZWFubHkgZm9yIHNjZW5lLnJlc3RhcnQoKVxuICAgIHRoaXMuZmluY2hlcyA9IFtdO1xuICAgIHRoaXMuYnVzaGVzID0gW107XG4gICAgdGhpcy5mYXVuYUFjdG9ycyA9IFtdO1xuICAgIHRoaXMuYnVveXMgPSBbXTtcbiAgICB0aGlzLmxpbmtlZFRyZW5jaEJ1b3lzID0gW107XG4gICAgdGhpcy53YWtlUG9pbnRzID0gW107XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICB0aGlzLm1vdmVUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMucGVuZGluZ0luc3BlY3QgPSBudWxsO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgPSAwO1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1csIFdPUkxEX0gpO1xuXG4gICAgLy8gQ3JlYXRlIGEgY2xlYW4gb3ZhbC1jbGlwcGVkIGJvdGFuaWNhbCBpc2xhbmQgdGV4dHVyZSBvbmNlIChwZXJzaXN0cyBhY3Jvc3MgcmVzdGFydHMpXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnaXNsYW5kX2dyYXNzX292YWwnKSkge1xuICAgICAgY29uc3Qgc3JjSW1nID0gdGhpcy50ZXh0dXJlcy5nZXQoJ2lzbGFuZF9ncmFzcycpLmdldFNvdXJjZUltYWdlKCkgYXMgSFRNTEltYWdlRWxlbWVudCB8IEhUTUxDYW52YXNFbGVtZW50O1xuICAgICAgY29uc3QgY3cgPSA5MDA7XG4gICAgICBjb25zdCBjaCA9IDY0MDtcbiAgICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdpc2xhbmRfZ3Jhc3Nfb3ZhbCcsIGN3LCBjaCk7XG4gICAgICBpZiAoY2FudmFzVGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoY3cgLyAyLCBjaCAvIDIsIGN3IC8gMiAtIDgsIGNoIC8gMiAtIDgsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmNsaXAoKTtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShzcmNJbWcsIDAsIDAsIGN3LCBjaCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIGNhbnZhc1RleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2VhbWxlc3Mgb2NlYW4gYmFja2dyb3VuZFxuICAgIHRoaXMub2NlYW5UaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZShXT1JMRF9XIC8gMiwgV09STERfSCAvIDIsIFdPUkxEX1cgKyA0MDAsIFdPUkxEX0ggKyA0MDAsICdvY2Vhbl90aWxlJyk7XG4gICAgdGhpcy5vY2VhblRpbGUuc2V0RGVwdGgoMCk7XG5cbiAgICB0aGlzLndvcmxkR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy53YWtlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLndhbGxhY2VHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gTW92ZSB0YXJnZXQgcmluZ1xuICAgIHRoaXMudGFyZ2V0TWFya2VyID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDE0LCAweGM4OWIzYywgMC4yNSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDc4NTMxOCwgMC44KVxuICAgICAgLnNldERlcHRoKDE2KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gUGxheWVyIGJyYXNzIGNvbXBhc3MgaGFsbyArIHNwcml0ZVxuICAgIHRoaXMucGxheWVyQ29tcGFzcyA9IHRoaXMuYWRkLmNpcmNsZShJU0xBTkRfQ1gsIElTTEFORF9DWSArIDEwMCwgMjYsIDB4ZTVjMzc1LCAwLjIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhiODg3MzIsIDAuODUpXG4gICAgICAuc2V0RGVwdGgoMTkpO1xuXG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShJU0xBTkRfQ1gsIElTTEFORF9DWSArIDEwMCwgJ25hdHVyYWxpc3QnKVxuICAgICAgLnNldFNjYWxlKDAuMzIpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC43MilcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLnByb21wdFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzJhMWQxMycsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZjVlYmQ2JyxcbiAgICAgIHBhZGRpbmc6IHsgbGVmdDogOCwgcmlnaHQ6IDgsIHRvcDogNCwgYm90dG9tOiA0IH0sXG4gICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDMwKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gQXRtb3NwaGVyaWMgdGludCBvdmVybGF5ICh1c2VkIGZvciBkcm91Z2h0IHdhcm10aClcbiAgICB0aGlzLnNlYXNvbk92ZXJsYXkgPSB0aGlzLmFkZC5yZWN0YW5nbGUoV09STERfVyAvIDIsIFdPUkxEX0ggLyAyLCBXT1JMRF9XICsgNDAwLCBXT1JMRF9IICsgNDAwLCAweGQ0OGMzYiwgMClcbiAgICAgIC5zZXREZXB0aCgyOCk7XG5cbiAgICAvLyBDcmVhdGUgc3VidGxlIGR1c3QvcG9sbGVuIG1vdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBtb3RlID0gdGhpcy5hZGQuY2lyY2xlKFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDEwMCwgV09STERfVyAtIDEwMCksXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMTAwLCBXT1JMRF9IIC0gMTAwKSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigyLCA0KSxcbiAgICAgICAgMHhmZGY2ZTMsXG4gICAgICAgIDAuNDUsXG4gICAgICApLnNldERlcHRoKDI3KTtcbiAgICAgIHRoaXMuZHVzdE1vdGVzLnB1c2goe1xuICAgICAgICBvYmo6IG1vdGUsXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oOCwgMjIpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC02LCA2KSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIElucHV0IHNldHVwXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzV0FTRCA9IHtcbiAgICAgICAgVzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBTUEFDRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBQb2ludGVyIGNsaWNrL3RhcCB0byBtb3ZlIG9yIGludGVyYWN0XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZEZvck1vZGFsKSByZXR1cm47XG4gICAgICBjb25zdCB3eCA9IHBvaW50ZXIud29ybGRYO1xuICAgICAgY29uc3Qgd3kgPSBwb2ludGVyLndvcmxkWTtcbiAgICAgIHRoaXMuaGFuZGxlV29ybGRUYXAod3gsIHd5KTtcbiAgICB9KTtcblxuICAgIC8vIEJ1aWxkIGluaXRpYWwgR2FsYXBhZ29zIHdvcmxkIHNvIFRpdGxlIFNjcmVlbiBoYXMgYSBsaXZlIGFuaW1hdGVkIGJhY2tkcm9wXG4gICAgdGhpcy5idWlsZEdhbGFwYWdvc1dvcmxkKCd3ZXQnLCAxKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgem9vbSAmIGNhbWVyYSBzZXR1cFxuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdzY2VuZS1yZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHdpZHRoLCBoZWlnaHQpO1xuICAgIGxldCB6b29tID0gMS4wO1xuICAgIGlmIChtaW5EaW0gPCA0ODApIHtcbiAgICAgIHpvb20gPSAwLjcyO1xuICAgIH0gZWxzZSBpZiAobWluRGltIDwgNzAwKSB7XG4gICAgICB6b29tID0gMC44NTtcbiAgICB9IGVsc2Uge1xuICAgICAgem9vbSA9IDEuMDtcbiAgICB9XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjYW0uc3RhcnRGb2xsb3codGhpcy5wbGF5ZXJTcHJpdGUsIHRydWUsIDAuMDksIDAuMDkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjYW0uc3RvcEZvbGxvdygpO1xuICAgICAgY2FtLmNlbnRlck9uKElTTEFORF9DWCwgSVNMQU5EX0NZKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0U2NyZWVuTW9kZShtb2RlOiBTY3JlZW5Nb2RlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gbW9kZTtcbiAgICBpZiAobW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zdGFydEZvbGxvdyh0aGlzLnBsYXllclNwcml0ZSwgdHJ1ZSwgMC4wOSwgMC4wOSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnN0b3BGb2xsb3coKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKElTTEFORF9DWCwgSVNMQU5EX0NZKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0UGxheWVyUG9zaXRpb24oKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnBsYXllclNwcml0ZT8ueCA/PyBJU0xBTkRfQ1gpLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBsYXllclNwcml0ZT8ueSA/PyBJU0xBTkRfQ1kpLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0TWVhc3VyZWRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmZpbmNoZXMuZmlsdGVyKChmKSA9PiBmLmRhdGEubWVhc3VyZWQpLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRJbnNwZWN0ZWRCdXNoZXMoKTogeyBzb2Z0OiBib29sZWFuOyBoYXJkOiBib29sZWFuIH0ge1xuICAgIHJldHVybiB7XG4gICAgICBzb2Z0OiB0aGlzLmJ1c2hlcy5zb21lKChiKSA9PiBiLmRhdGEudHlwZSA9PT0gJ3NvZnQnICYmIGIuZGF0YS5pbnNwZWN0ZWQpLFxuICAgICAgaGFyZDogdGhpcy5idXNoZXMuc29tZSgoYikgPT4gYi5kYXRhLnR5cGUgPT09ICdoYXJkJyAmJiBiLmRhdGEuaW5zcGVjdGVkKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldE9ic2VydmVkRmF1bmFDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmZhdW5hQWN0b3JzLmZpbHRlcigoZikgPT4gZi5kYXRhLm9ic2VydmVkKS5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgZ2V0T2JzZXJ2ZWRSZWFsbXMoKTogeyBhc2lhbjogbnVtYmVyOyBhdXN0cmFsaWFuOiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGFzaWFuOiB0aGlzLmZhdW5hQWN0b3JzLmZpbHRlcigoZikgPT4gZi5kYXRhLm9ic2VydmVkICYmIGYuZGF0YS5yZWFsbSA9PT0gJ2FzaWFuJykubGVuZ3RoLFxuICAgICAgYXVzdHJhbGlhbjogdGhpcy5mYXVuYUFjdG9ycy5maWx0ZXIoKGYpID0+IGYuZGF0YS5vYnNlcnZlZCAmJiBmLmRhdGEucmVhbG0gPT09ICdhdXN0cmFsaWFuJykubGVuZ3RoLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGNsZWFyV29ybGRFbnRpdGllcygpOiB2b2lkIHtcbiAgICB0aGlzLndvcmxkR3JvdXAucmVtb3ZlQWxsKHRydWUpO1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZpbmNoZXMpIHtcbiAgICAgIGYuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGYuYmFkZ2UuZGVzdHJveSgpO1xuICAgICAgZi5zdGF0dXNUYWcuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmZpbmNoZXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idXNoZXMpIHtcbiAgICAgIGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGIubGFiZWwuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmJ1c2hlcyA9IFtdO1xuICAgIGZvciAoY29uc3QgZmEgb2YgdGhpcy5mYXVuYUFjdG9ycykge1xuICAgICAgZmEuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGZhLnJpbmcuZGVzdHJveSgpO1xuICAgICAgZmEubGFiZWwuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmZhdW5hQWN0b3JzID0gW107XG4gICAgZm9yIChjb25zdCBidW95IG9mIHRoaXMuYnVveXMpIHtcbiAgICAgIGJ1b3kuY2lyY2xlLmRlc3Ryb3koKTtcbiAgICAgIGJ1b3kucmluZy5kZXN0cm95KCk7XG4gICAgICBidW95LmxhYmVsLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5idW95cyA9IFtdO1xuICAgIHRoaXMubGlua2VkVHJlbmNoQnVveXMgPSBbXTtcbiAgICB0aGlzLndhbGxhY2VHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMud2FrZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgdGhpcy53YWtlUG9pbnRzID0gW107XG4gICAgdGhpcy5tb3ZlVGFyZ2V0ID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdJbnNwZWN0ID0gbnVsbDtcbiAgICB0aGlzLnRhcmdldE1hcmtlci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnByb21wdFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgYnVpbGRHYWxhcGFnb3NXb3JsZChzZWFzb246IFNlYXNvbklkLCBnZW5lcmF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyV29ybGRFbnRpdGllcygpO1xuICAgIHRoaXMuZXhwZWRpdGlvbiA9ICdnYWxhcGFnb3MnO1xuICAgIHRoaXMuc2Vhc29uID0gc2Vhc29uO1xuICAgIHRoaXMuZ2VuZXJhdGlvbiA9IGdlbmVyYXRpb247XG4gICAgdGhpcy5wbG90dGluZ1dhbGxhY2UgPSBmYWxzZTtcblxuICAgIC8vIERyYXcgb3JnYW5pYyBsYXllcmVkIHdhdGVyY29sb3IgaXNsYW5kXG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgLy8gU2hhbGxvdyBjb2FzdGFsIHR1cnF1b2lzZSBoYWxvXG4gICAgZy5maWxsU3R5bGUoMHg3Y2M0YzAsIDAuMzYpO1xuICAgIGcuZmlsbEVsbGlwc2UoSVNMQU5EX0NYLCBJU0xBTkRfQ1ksIElTTEFORF9SWCAqIDIgKyAxMjAsIElTTEFORF9SWSAqIDIgKyAxMDApO1xuICAgIC8vIFdhcm0gc2FuZHkgYmVhY2ggc2hvcmVsaW5lXG4gICAgZy5maWxsU3R5bGUoMHhlOGQ1YWEsIDEpO1xuICAgIGcuZmlsbEVsbGlwc2UoSVNMQU5EX0NYLCBJU0xBTkRfQ1ksIElTTEFORF9SWCAqIDIgKyAzNCwgSVNMQU5EX1JZICogMiArIDI2KTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDhiNmY0NywgMC43KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoSVNMQU5EX0NYLCBJU0xBTkRfQ1ksIElTTEFORF9SWCAqIDIgKyAzNCwgSVNMQU5EX1JZICogMiArIDI2KTtcblxuICAgIC8vIEx1c2ggaXNsYW5kIGJvZHkgKHRpbnRzIHNsaWdodGx5IHdhcm1lci9wYXJjaGVkIGluIERyb3VnaHQpXG4gICAgY29uc3QgbGFuZENvbG9yID0gc2Vhc29uID09PSAnZHJvdWdodCcgPyAweGM3YTc2YyA6IHNlYXNvbiA9PT0gJ3Bvc3RfZHJvdWdodCcgPyAweDliYjM3NSA6IDB4OGZiMDcwO1xuICAgIGcuZmlsbFN0eWxlKGxhbmRDb2xvciwgMSk7XG4gICAgZy5maWxsRWxsaXBzZShJU0xBTkRfQ1gsIElTTEFORF9DWSwgSVNMQU5EX1JYICogMiAtIDEyLCBJU0xBTkRfUlkgKiAyIC0gMTQpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHg0YjNiMjQsIDAuNTUpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZShJU0xBTkRfQ1gsIElTTEFORF9DWSwgSVNMQU5EX1JYICogMiAtIDEyLCBJU0xBTkRfUlkgKiAyIC0gMTQpO1xuXG4gICAgLy8gU3VidGxlIHZvbGNhbmljIGhpZ2hsYW5kIGNvbnRvdXIgcmluZ3NcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NmI1MzM2LCAwLjI4KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoSVNMQU5EX0NYIC0gNjAsIElTTEFORF9DWSAtIDQwLCAzMjAsIDIxMCk7XG4gICAgZy5zdHJva2VFbGxpcHNlKElTTEFORF9DWCAtIDYwLCBJU0xBTkRfQ1kgLSA0MCwgMTgwLCAxMTUpO1xuXG4gICAgLy8gQ29tcGFzcyByb3NlIHdhdGVybWFyayBpbiBvY2VhbiBjb3JuZXJcbiAgICB0aGlzLmRyYXdDb21wYXNzUm9zZShnLCAxNjUsIDE3NSwgNDgpO1xuXG4gICAgdGhpcy53b3JsZEdyb3VwLmFkZChnKTtcblxuICAgIC8vIFRleHR1cmVkIGJvdGFuaWNhbCB3YXRlcmNvbG9yIGdyYXNzIG92ZXJsYXkgY2xlYW5seSBjbGlwcGVkIHRvIGlzbGFuZCBvdmFsXG4gICAgY29uc3QgZ3Jhc3NQYXRjaCA9IHRoaXMuYWRkLmltYWdlKElTTEFORF9DWCwgSVNMQU5EX0NZLCAnaXNsYW5kX2dyYXNzX292YWwnKVxuICAgICAgLnNldERpc3BsYXlTaXplKElTTEFORF9SWCAqIDIgLSAyMiwgSVNMQU5EX1JZICogMiAtIDIyKVxuICAgICAgLnNldEFscGhhKHNlYXNvbiA9PT0gJ2Ryb3VnaHQnID8gMC4zNiA6IDAuNzIpO1xuICAgIGlmIChzZWFzb24gPT09ICdkcm91Z2h0Jykge1xuICAgICAgZ3Jhc3NQYXRjaC5zZXRUaW50KDB4ZGNiNDc4KTtcbiAgICB9XG4gICAgdGhpcy53b3JsZEdyb3VwLmFkZChncmFzc1BhdGNoKTtcblxuICAgIC8vIENhcnRvZ3JhcGhpYyBpc2xhbmQgdGl0bGUgYmFubmVyIGluIHdhdGVyXG4gICAgY29uc3QgaXNsYW5kVGl0bGUgPSB0aGlzLmFkZC50ZXh0KElTTEFORF9DWCwgMTE4LCAnREFQSE5FIE1BSk9SIFx1MDBCNyBHQUxBUEFHT1MgQVJDSElQRUxBR08nLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzNhMjkxYScsXG4gICAgICBsZXR0ZXJTcGFjaW5nOiAzLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMud29ybGRHcm91cC5hZGQoaXNsYW5kVGl0bGUpO1xuXG4gICAgLy8gUGxheWVyIGFzIEZpZWxkIE5hdHVyYWxpc3RcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRUZXh0dXJlKCduYXR1cmFsaXN0Jykuc2V0U2NhbGUoMC4zMikuc2V0Um90YXRpb24oMCkuc2V0T3JpZ2luKDAuNSwgMC43Mik7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0UG9zaXRpb24oSVNMQU5EX0NYLCBJU0xBTkRfQ1kgKyAxNDApO1xuICAgIHRoaXMucGxheWVyQ29tcGFzcy5zZXRQb3NpdGlvbih0aGlzLnBsYXllclNwcml0ZS54LCB0aGlzLnBsYXllclNwcml0ZS55KTtcblxuICAgIC8vIFNwYXduIDggU2VlZCBCdXNoZXMgKDQgc29mdCwgNCBoYXJkKVxuICAgIGNvbnN0IGJ1c2hTcG90czogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdHlwZTogJ3NvZnQnIHwgJ2hhcmQnIH1bXSA9IFtcbiAgICAgIHsgeDogSVNMQU5EX0NYIC0gMjgwLCB5OiBJU0xBTkRfQ1kgLSAxMjAsIHR5cGU6ICdzb2Z0JyB9LFxuICAgICAgeyB4OiBJU0xBTkRfQ1ggLSAxNDAsIHk6IElTTEFORF9DWSArIDEzMCwgdHlwZTogJ3NvZnQnIH0sXG4gICAgICB7IHg6IElTTEFORF9DWCArIDE4MCwgeTogSVNMQU5EX0NZIC0gMTQwLCB0eXBlOiAnc29mdCcgfSxcbiAgICAgIHsgeDogSVNMQU5EX0NYICsgMjYwLCB5OiBJU0xBTkRfQ1kgKyA5MCwgdHlwZTogJ3NvZnQnIH0sXG4gICAgICB7IHg6IElTTEFORF9DWCAtIDI2MCwgeTogSVNMQU5EX0NZICsgNzAsIHR5cGU6ICdoYXJkJyB9LFxuICAgICAgeyB4OiBJU0xBTkRfQ1ggLSA0MCwgeTogSVNMQU5EX0NZIC0gMTcwLCB0eXBlOiAnaGFyZCcgfSxcbiAgICAgIHsgeDogSVNMQU5EX0NYICsgMTIwLCB5OiBJU0xBTkRfQ1kgKyAxNjAsIHR5cGU6ICdoYXJkJyB9LFxuICAgICAgeyB4OiBJU0xBTkRfQ1ggKyAzMTAsIHk6IElTTEFORF9DWSAtIDMwLCB0eXBlOiAnaGFyZCcgfSxcbiAgICBdO1xuXG4gICAgYnVzaFNwb3RzLmZvckVhY2goKHNwb3QsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgd2l0aGVyZWQgPSBzZWFzb24gPT09ICdkcm91Z2h0JyAmJiBzcG90LnR5cGUgPT09ICdzb2Z0JztcbiAgICAgIGNvbnN0IGRhdGE6IFNlZWRCdXNoRGF0YSA9IHtcbiAgICAgICAgaWQ6IGBidXNoXyR7aWR4fWAsXG4gICAgICAgIHR5cGU6IHNwb3QudHlwZSxcbiAgICAgICAgbGFiZWw6IHNwb3QudHlwZSA9PT0gJ3NvZnQnID8gJ1NvZnQtU2VlZCBNZWFkb3cgQnVzaCcgOiAnSGFyZC1TZWVkIFByaWNrbHkgQ2FjdHVzJyxcbiAgICAgICAgaGFyZG5lc3NOOiBzcG90LnR5cGUgPT09ICdzb2Z0JyA/IDIuNSA6IDE0LjUsXG4gICAgICAgIGluc3BlY3RlZDogZmFsc2UsXG4gICAgICAgIHdpdGhlcmVkLFxuICAgICAgICB4OiBzcG90LngsXG4gICAgICAgIHk6IHNwb3QueSxcbiAgICAgIH07XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShzcG90LngsIHNwb3QueSwgc3BvdC50eXBlID09PSAnc29mdCcgPyAnYnVzaF9zb2Z0JyA6ICdidXNoX2hhcmQnKVxuICAgICAgICAuc2V0U2NhbGUod2l0aGVyZWQgPyAwLjI0IDogMC4zNClcbiAgICAgICAgLnNldERlcHRoKDEyKTtcbiAgICAgIGlmICh3aXRoZXJlZCkge1xuICAgICAgICBzcHJpdGUuc2V0VGludCgweGE4OTI2ZCkuc2V0QWxwaGEoMC41OCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGQudGV4dChcbiAgICAgICAgc3BvdC54LFxuICAgICAgICBzcG90LnkgKyA0MixcbiAgICAgICAgd2l0aGVyZWQgPyAnV2l0aGVyZWQgKE5vIFNvZnQgU2VlZHMpJyA6IHNwb3QudHlwZSA9PT0gJ3NvZnQnID8gJ1NvZnQgU2VlZHMnIDogJ0hhcmQgU2VlZHMnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogd2l0aGVyZWQgPyAnIzdjNGMyOCcgOiAnIzJhMWQxMycsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNDUsIDIzNSwgMjE0LCAwLjgyKScsXG4gICAgICAgICAgcGFkZGluZzogeyBsZWZ0OiA1LCByaWdodDogNSwgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICAgICAgfSxcbiAgICAgICkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTMpO1xuXG4gICAgICB0aGlzLmJ1c2hlcy5wdXNoKHsgZGF0YSwgc3ByaXRlLCBsYWJlbCB9KTtcbiAgICB9KTtcblxuICAgIC8vIFNwYXduIDEyIEZpbmNoZXMgd2l0aCBnZW5lcmF0aW9uLWFwcHJvcHJpYXRlIGJlYWsgZGVwdGggZGlzdHJpYnV0aW9uIVxuICAgIHRoaXMuc3Bhd25GaW5jaFBvcHVsYXRpb24oc2Vhc29uLCBnZW5lcmF0aW9uKTtcblxuICAgIC8vIFVwZGF0ZSBhdG1vc3BoZXJpYyBzZWFzb24gdGludFxuICAgIGlmIChzZWFzb24gPT09ICdkcm91Z2h0Jykge1xuICAgICAgdGhpcy5zZWFzb25PdmVybGF5LnNldEZpbGxTdHlsZSgweGQ5OGYzNiwgMC4xNik7XG4gICAgfSBlbHNlIGlmIChzZWFzb24gPT09ICdwb3N0X2Ryb3VnaHQnKSB7XG4gICAgICB0aGlzLnNlYXNvbk92ZXJsYXkuc2V0RmlsbFN0eWxlKDB4NzBhNTc4LCAwLjA1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZWFzb25PdmVybGF5LnNldEZpbGxTdHlsZSgweGQ5OGYzNiwgMCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zdGFydEZvbGxvdyh0aGlzLnBsYXllclNwcml0ZSwgdHJ1ZSwgMC4wOSwgMC4wOSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZpbmNoUG9wdWxhdGlvbihzZWFzb246IFNlYXNvbklkLCBnZW5lcmF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBSZWFsaXN0aWMgZXZvbHV0aW9uYXJ5IHNoaWZ0IGFjcm9zcyBnZW5lcmF0aW9uczpcbiAgICAvLyBHZW4gMSAoV2V0KTogV2lkZSB2YXJpYXRpb24gfjcuNiB0byAxMi4yIG1tIChtZWFuIH45LjUgbW0pXG4gICAgLy8gR2VuIDIgKERyb3VnaHQpOiBTb2Z0IHNlZWRzIGdvbmU7IHNoYWxsb3cgYmlyZHMgc3RydWdnbGUsIG1vcmUgbWVkaXVtL2RlZXAgc3Vydml2ZSAobWVhbiB+MTEuMSBtbSlcbiAgICAvLyBHZW4gMyAoUG9zdC1Ecm91Z2h0KTogT2Zmc3ByaW5nIGluaGVyaXQgZGVlcGVyIGJlYWtzIH4xMC44IHRvIDEzLjQgbW0gKG1lYW4gfjEyLjEgbW0pXG4gICAgY29uc3QgZGlzdHJpYnV0aW9uczogUmVjb3JkPG51bWJlciwgbnVtYmVyW10+ID0ge1xuICAgICAgMTogWzcuNiwgOC4wLCA4LjMsIDguNywgOS4yLCA5LjUsIDkuOCwgMTAuMSwgMTAuNiwgMTEuMiwgMTEuNywgMTIuMV0sXG4gICAgICAyOiBbOC4xLCA4LjYsIDEwLjQsIDEwLjgsIDExLjEsIDExLjQsIDExLjcsIDEyLjAsIDEyLjIsIDEyLjUsIDEyLjgsIDEzLjBdLFxuICAgICAgMzogWzEwLjYsIDExLjEsIDExLjUsIDExLjgsIDEyLjAsIDEyLjIsIDEyLjQsIDEyLjYsIDEyLjgsIDEzLjAsIDEzLjIsIDEzLjRdLFxuICAgIH07XG5cbiAgICBjb25zdCBkZXB0aHMgPSBkaXN0cmlidXRpb25zW2dlbmVyYXRpb25dID8/IGRpc3RyaWJ1dGlvbnNbMV07XG4gICAgY29uc3QgbmFtZXMgPSBbXG4gICAgICAnU3BlY2ltZW4gQScsICdTcGVjaW1lbiBCJywgJ1NwZWNpbWVuIEMnLCAnU3BlY2ltZW4gRCcsXG4gICAgICAnU3BlY2ltZW4gRScsICdTcGVjaW1lbiBGJywgJ1NwZWNpbWVuIEcnLCAnU3BlY2ltZW4gSCcsXG4gICAgICAnU3BlY2ltZW4gSScsICdTcGVjaW1lbiBKJywgJ1NwZWNpbWVuIEsnLCAnU3BlY2ltZW4gTCcsXG4gICAgXTtcblxuICAgIGRlcHRocy5mb3JFYWNoKChkZXB0aCwgaSkgPT4ge1xuICAgICAgY29uc3QgY2F0ZWdvcnk6IEJlYWtDYXRlZ29yeSA9IGRlcHRoIDwgOS4zID8gJ3NoYWxsb3cnIDogZGVwdGggPCAxMS4yID8gJ21lZGl1bScgOiAnZGVlcCc7XG4gICAgICBjb25zdCBhbmdsZSA9IChpIC8gZGVwdGhzLmxlbmd0aCkgKiBNYXRoLlBJICogMiArIDAuMjU7XG4gICAgICBjb25zdCBkaXN0WCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMTIwLCBJU0xBTkRfUlggLSA5MCk7XG4gICAgICBjb25zdCBkaXN0WSA9IFBoYXNlci5NYXRoLkJldHdlZW4oOTAsIElTTEFORF9SWSAtIDgwKTtcbiAgICAgIGNvbnN0IHggPSBJU0xBTkRfQ1ggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0WDtcbiAgICAgIGNvbnN0IHkgPSBJU0xBTkRfQ1kgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0WTtcblxuICAgICAgY29uc3Qgc3RydWdnbGluZyA9IHNlYXNvbiA9PT0gJ2Ryb3VnaHQnICYmIGNhdGVnb3J5ID09PSAnc2hhbGxvdyc7XG4gICAgICBjb25zdCBkYXRhOiBGaW5jaERhdGEgPSB7XG4gICAgICAgIGlkOiBgZmluY2hfZyR7Z2VuZXJhdGlvbn1fJHtpfWAsXG4gICAgICAgIG5hbWU6IGBHZW4gJHtnZW5lcmF0aW9ufSBcdTAwQjcgJHtuYW1lc1tpXX1gLFxuICAgICAgICBiZWFrRGVwdGhNbTogZGVwdGgsXG4gICAgICAgIGNhdGVnb3J5LFxuICAgICAgICBtZWFzdXJlZDogZmFsc2UsXG4gICAgICAgIGdlbmVyYXRpb24sXG4gICAgICAgIHN0cnVnZ2xpbmcsXG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICB9O1xuXG4gICAgICBjb25zdCB0ZXhLZXkgPVxuICAgICAgICBjYXRlZ29yeSA9PT0gJ3NoYWxsb3cnID8gJ2ZpbmNoX3NoYWxsb3cnIDogY2F0ZWdvcnkgPT09ICdtZWRpdW0nID8gJ2ZpbmNoX21lZGl1bScgOiAnZmluY2hfZGVlcCc7XG4gICAgICBjb25zdCBzY2FsZSA9IGNhdGVnb3J5ID09PSAnZGVlcCcgPyAwLjI1IDogMC4yMjtcblxuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgdGV4S2V5KS5zZXRTY2FsZShzY2FsZSkuc2V0RGVwdGgoMjApO1xuICAgICAgaWYgKHN0cnVnZ2xpbmcpIHtcbiAgICAgICAgc3ByaXRlLnNldEFscGhhKDAuNzUpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkLnRleHQoeCwgeSAtIDM0LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzIyNTQzMycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNlOGY1ZTUnLFxuICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDUsIHJpZ2h0OiA1LCB0b3A6IDEsIGJvdHRvbTogMSB9LFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMjUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBzdGF0dXNUYWcgPSB0aGlzLmFkZC50ZXh0KHgsIHkgKyAyNiwgc3RydWdnbGluZyA/ICdTdHJ1Z2dsaW5nIChIYXJkIFNlZWRzKScgOiAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzhjMmQxOScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjU1LCAyNDAsIDIyMCwgMC44OCknLFxuICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDQsIHJpZ2h0OiA0LCB0b3A6IDEsIGJvdHRvbTogMSB9LFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMjQpLnNldFZpc2libGUoc3RydWdnbGluZyk7XG5cbiAgICAgIHRoaXMuZmluY2hlcy5wdXNoKHtcbiAgICAgICAgZGF0YSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBiYWRnZSxcbiAgICAgICAgc3RhdHVzVGFnLFxuICAgICAgICB0YXJnZXRYOiB4LFxuICAgICAgICB0YXJnZXRZOiB5LFxuICAgICAgICBob3BQaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgICAgd2FpdFRpbWVyOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC41LCAzLjApLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYnVpbGRNYWxheVdvcmxkKG9ic2VydmVkSWRzOiBzdHJpbmdbXSwgYWxyZWFkeVBsb3R0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyV29ybGRFbnRpdGllcygpO1xuICAgIHRoaXMuZXhwZWRpdGlvbiA9ICdtYWxheSc7XG4gICAgdGhpcy53YWxsYWNlTGluZVBsb3R0ZWQgPSBhbHJlYWR5UGxvdHRlZDtcbiAgICB0aGlzLnBsb3R0aW5nV2FsbGFjZSA9IGZhbHNlO1xuICAgIHRoaXMuc2Vhc29uT3ZlcmxheS5zZXRGaWxsU3R5bGUoMHgwMDAwMDAsIDApO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBTaGFsbG93IHdlc3Rlcm4gU3VuZGEgU2hlbGYgKEFzaWFuIHNpZGUpXG4gICAgZy5maWxsU3R5bGUoMHg3YWMzYmUsIDAuMjgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KDgwLCAxMjAsIDUwMCwgODIwLCA5MCk7XG5cbiAgICAvLyBTaGFsbG93IGVhc3Rlcm4gU2FodWwvQXVzdHJhbGlhbiBTaGVsZlxuICAgIGcuZmlsbFN0eWxlKDB4N2FjM2JlLCAwLjI0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCg4MTAsIDEyMCwgNTAwLCA4MjAsIDkwKTtcblxuICAgIC8vIERyYW1hdGljIERlZXAtT2NlYW4gVHJlbmNoIChNYWthc3NhciAmIExvbWJvayBTdHJhaXQpIHJ1bm5pbmcgTm9ydGgtU291dGghXG4gICAgY29uc3QgdHJlbmNoUHRzID0gW1xuICAgICAgeyB4OiA2OTAsIHk6IDgwIH0sXG4gICAgICB7IHg6IDY1MCwgeTogMjkwIH0sXG4gICAgICB7IHg6IDY5NSwgeTogNTIwIH0sXG4gICAgICB7IHg6IDY0NSwgeTogNzUwIH0sXG4gICAgICB7IHg6IDcwMCwgeTogOTcwIH0sXG4gICAgXTtcbiAgICAvLyBPdXRlciBhYnlzc2FsIHNoYWRvd1xuICAgIGcubGluZVN0eWxlKDExOCwgMHgxZTNmNWMsIDAuNDIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8odHJlbmNoUHRzWzBdLngsIHRyZW5jaFB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRyZW5jaFB0cy5sZW5ndGg7IGkrKykgZy5saW5lVG8odHJlbmNoUHRzW2ldLngsIHRyZW5jaFB0c1tpXS55KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERlZXAgdHJlbmNoIGNvcmVcbiAgICBnLmxpbmVTdHlsZSg2MiwgMHgxNDJiNDQsIDAuNjUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8odHJlbmNoUHRzWzBdLngsIHRyZW5jaFB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRyZW5jaFB0cy5sZW5ndGg7IGkrKykgZy5saW5lVG8odHJlbmNoUHRzW2ldLngsIHRyZW5jaFB0c1tpXS55KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEJhdGh5bWV0cmljIGRlcHRoIGNvbnRvdXIgbGluZXNcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4OWVjNWQ2LCAwLjQ1KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERlcHRoICYgU2hlbGYgQ2FydG9ncmFwaGljIExhYmVsc1xuICAgIGNvbnN0IGxhYmVsU3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzJhMWQxMycsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI0NSwgMjM1LCAyMTQsIDAuNzgpJyxcbiAgICAgIHBhZGRpbmc6IHsgbGVmdDogOCwgcmlnaHQ6IDgsIHRvcDogMywgYm90dG9tOiAzIH0sXG4gICAgfTtcbiAgICB0aGlzLndvcmxkR3JvdXAuYWRkKGcpO1xuICAgIHRoaXMud29ybGRHcm91cC5hZGQodGhpcy5hZGQudGV4dCgzMTAsIDExNSwgJ1dFU1QgXHUwMEI3IEFTSUFOIFNIRUxGIChTSEFMTE9XIC02MG0pJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSkpO1xuICAgIHRoaXMud29ybGRHcm91cC5hZGQodGhpcy5hZGQudGV4dCgxMDUwLCAxMTUsICdFQVNUIFx1MDBCNyBBVVNUUkFMSUFOIFNIRUxGIChTSEFMTE9XIC04MG0pJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSkpO1xuICAgIHRoaXMud29ybGRHcm91cC5hZGQoXG4gICAgICB0aGlzLmFkZC50ZXh0KDY3NSwgMTY1LCAnREVFUC1PQ0VBTiBUUkVOQ0hcXG4oLTQsNTAwIG0pJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZjNmOCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyMCwgNDMsIDY4LCAwLjc4KScsXG4gICAgICAgIHBhZGRpbmc6IHsgbGVmdDogNiwgcmlnaHQ6IDYsIHRvcDogMywgYm90dG9tOiAzIH0sXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KSxcbiAgICApO1xuXG4gICAgdGhpcy5kcmF3Q29tcGFzc1Jvc2UoZywgMTMwLCA5MzAsIDQ0KTtcblxuICAgIC8vIERyYXcgdGhlIDYgTWFsYXkgSXNsYW5kcyBhbmQgdGhlaXIgRmF1bmEhXG4gICAgTUFMQVlfU1BFQ0lFUy5mb3JFYWNoKChzcCkgPT4ge1xuICAgICAgY29uc3QgaWcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgLy8gQmVhY2ggcmltXG4gICAgICBpZy5maWxsU3R5bGUoMHhlOGQ1YWEsIDEpO1xuICAgICAgaWcuZmlsbEVsbGlwc2Uoc3AueCwgc3AueSwgMjAwLCAxNDUpO1xuICAgICAgaWcubGluZVN0eWxlKDIuNSwgMHg4YjZmNDcsIDAuNzUpO1xuICAgICAgaWcuc3Ryb2tlRWxsaXBzZShzcC54LCBzcC55LCAyMDAsIDE0NSk7XG4gICAgICAvLyBMdXNoIHJhaW5mb3Jlc3QgZ3JlZW5cbiAgICAgIGNvbnN0IGlzV2VzdCA9IHNwLnJlYWxtID09PSAnYXNpYW4nO1xuICAgICAgaWcuZmlsbFN0eWxlKGlzV2VzdCA/IDB4NmY5YjYzIDogMHg3ZGEzNmIsIDEpO1xuICAgICAgaWcuZmlsbEVsbGlwc2Uoc3AueCwgc3AueSwgMTc0LCAxMjIpO1xuICAgICAgdGhpcy53b3JsZEdyb3VwLmFkZChpZyk7XG5cbiAgICAgIGNvbnN0IG9ic2VydmVkID0gb2JzZXJ2ZWRJZHMuaW5jbHVkZXMoc3AuaWQpO1xuICAgICAgY29uc3QgZGF0YTogTWFsYXlTcGVjaWVzRGF0YSA9IHtcbiAgICAgICAgLi4uc3AsXG4gICAgICAgIG9ic2VydmVkLFxuICAgICAgICBjbGFzc2lmaWVkQ29ycmVjdGx5OiBvYnNlcnZlZCxcbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoXG4gICAgICAgIHNwLngsXG4gICAgICAgIHNwLnksXG4gICAgICAgIDUyLFxuICAgICAgICBvYnNlcnZlZCA/IDB4M2Y2YTQ3IDogMHhlNWMzNzUsXG4gICAgICAgIG9ic2VydmVkID8gMC4yMiA6IDAuMjUsXG4gICAgICApXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIG9ic2VydmVkID8gMHgyNjQ0MmMgOiAweGI4ODczMiwgMC45KVxuICAgICAgICAuc2V0RGVwdGgoMTYpO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShzcC54LCBzcC55IC0gNiwgc3Auc3ByaXRlS2V5KVxuICAgICAgICAuc2V0U2NhbGUoMC4zNilcbiAgICAgICAgLnNldERlcHRoKDIxKTtcblxuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZC50ZXh0KFxuICAgICAgICBzcC54LFxuICAgICAgICBzcC55ICsgNTIsXG4gICAgICAgIG9ic2VydmVkID8gYFx1MjcxMyAke3NwLm5hbWV9ICgke3NwLnJlYWxtID09PSAnYXNpYW4nID8gJ0FzaWFuJyA6ICdBdXN0cmFsaWFuJ30pYCA6IGAke3NwLmlzbGFuZE5hbWV9YCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IG9ic2VydmVkID8gJyMxZTQ2MjgnIDogJyMyYTFkMTMnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjQ1LCAyMzUsIDIxNCwgMC45MiknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgbGVmdDogNiwgcmlnaHQ6IDYsIHRvcDogMiwgYm90dG9tOiAyIH0sXG4gICAgICAgIH0sXG4gICAgICApLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDIzKTtcblxuICAgICAgdGhpcy5mYXVuYUFjdG9ycy5wdXNoKHtcbiAgICAgICAgZGF0YSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICByaW5nLFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgYm9iUGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIENyZWF0ZSBTdXJ2ZXkgQnVveXMgYWxvbmcgdGhlIERlZXAgVHJlbmNoIChmb3IgV2FsbGFjZSBMaW5lIFBsb3R0aW5nKVxuICAgIGNvbnN0IGJ1b3lEZWZzID0gW1xuICAgICAgeyBpZDogJ3QxJywgeDogNjgyLCB5OiAyMTAsIGlzVHJlbmNoOiB0cnVlLCB0ZXh0OiAnVHJlbmNoIEJ1b3kgMScgfSxcbiAgICAgIHsgaWQ6ICd0MicsIHg6IDY1OCwgeTogMzkwLCBpc1RyZW5jaDogdHJ1ZSwgdGV4dDogJ1RyZW5jaCBCdW95IDInIH0sXG4gICAgICB7IGlkOiAndDMnLCB4OiA2ODYsIHk6IDU2NSwgaXNUcmVuY2g6IHRydWUsIHRleHQ6ICdUcmVuY2ggQnVveSAzJyB9LFxuICAgICAgeyBpZDogJ3Q0JywgeDogNjU1LCB5OiA3NDUsIGlzVHJlbmNoOiB0cnVlLCB0ZXh0OiAnVHJlbmNoIEJ1b3kgNCcgfSxcbiAgICAgIHsgaWQ6ICd0NScsIHg6IDY5MiwgeTogOTA1LCBpc1RyZW5jaDogdHJ1ZSwgdGV4dDogJ1RyZW5jaCBCdW95IDUnIH0sXG4gICAgICAvLyBUd28gc2hhbGxvdy1zaGVsZiBkZWNveXMgdG8gdGVzdCBzdHVkZW50IHVuZGVyc3RhbmRpbmdcbiAgICAgIHsgaWQ6ICdkX3dlc3QnLCB4OiA0ODUsIHk6IDQ3MCwgaXNUcmVuY2g6IGZhbHNlLCB0ZXh0OiAnU2hhbGxvdyBTaGVsZiAoLTUwbSknIH0sXG4gICAgICB7IGlkOiAnZF9lYXN0JywgeDogODY1LCB5OiA0NzAsIGlzVHJlbmNoOiBmYWxzZSwgdGV4dDogJ1NoYWxsb3cgU2hlbGYgKC03MG0pJyB9LFxuICAgIF07XG5cbiAgICBidW95RGVmcy5mb3JFYWNoKChiKSA9PiB7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuY2lyY2xlKGIueCwgYi55LCAyNCwgMHhlNWMzNzUsIDAuMjUpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIGIuaXNUcmVuY2ggPyAweGY1ZDc4MiA6IDB4Yjg4NzMyLCAwLjkpXG4gICAgICAgIC5zZXREZXB0aCgyNClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgY2lyY2xlID0gdGhpcy5hZGQuY2lyY2xlKGIueCwgYi55LCAxMSwgYi5pc1RyZW5jaCA/IDB4Yzg5YjNjIDogMHg4YjdiNjUsIDEpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDJhMWQxMywgMSlcbiAgICAgICAgLnNldERlcHRoKDI1KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkLnRleHQoYi54LCBiLnkgKyAyNCwgYi50ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmFmM2UzJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyMCwgNDMsIDY4LCAwLjg1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgbGVmdDogNSwgcmlnaHQ6IDUsIHRvcDogMiwgYm90dG9tOiAyIH0sXG4gICAgICB9KS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCgyNSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIHRoaXMuYnVveXMucHVzaCh7XG4gICAgICAgIGlkOiBiLmlkLFxuICAgICAgICB4OiBiLngsXG4gICAgICAgIHk6IGIueSxcbiAgICAgICAgaXNUcmVuY2g6IGIuaXNUcmVuY2gsXG4gICAgICAgIGxpbmtlZDogZmFsc2UsXG4gICAgICAgIGNpcmNsZSxcbiAgICAgICAgcmluZyxcbiAgICAgICAgbGFiZWwsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFBsYXllciBhcyBTdXJ2ZXkgQnJpZ2FudGluZSBTYWlsaW5nIFNoaXBcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRUZXh0dXJlKCdzaGlwJykuc2V0U2NhbGUoMC4zNikuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRSb3RhdGlvbigwKTtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRQb3NpdGlvbig2NzAsIDUyMCk7XG4gICAgdGhpcy5wbGF5ZXJDb21wYXNzLnNldFBvc2l0aW9uKHRoaXMucGxheWVyU3ByaXRlLngsIHRoaXMucGxheWVyU3ByaXRlLnkpO1xuXG4gICAgaWYgKGFscmVhZHlQbG90dGVkKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlV2FsbGFjZUxpbmVQbG90VmlzdWFsKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zdGFydEZvbGxvdyh0aGlzLnBsYXllclNwcml0ZSwgdHJ1ZSwgMC4wOSwgMC4wOSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0V2FsbGFjZVBsb3R0aW5nTW9kZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5leHBlZGl0aW9uICE9PSAnbWFsYXknIHx8IHRoaXMud2FsbGFjZUxpbmVQbG90dGVkKSByZXR1cm47XG4gICAgdGhpcy5wbG90dGluZ1dhbGxhY2UgPSB0cnVlO1xuICAgIHRoaXMubGlua2VkVHJlbmNoQnVveXMgPSBbXTtcbiAgICB0aGlzLndhbGxhY2VHcmFwaGljcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgYnVveSBvZiB0aGlzLmJ1b3lzKSB7XG4gICAgICBidW95LmxpbmtlZCA9IGZhbHNlO1xuICAgICAgYnVveS5jaXJjbGUuc2V0VmlzaWJsZSh0cnVlKS5zZXRGaWxsU3R5bGUoYnVveS5pc1RyZW5jaCA/IDB4ZTVjMzc1IDogMHg5YjhiNzIsIDEpO1xuICAgICAgYnVveS5yaW5nLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICBidW95LmxhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnN0b3BGb2xsb3coKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5wYW4oNjgwLCA1NDAsIDQ1MCwgJ1NpbmUuZWFzZUluT3V0Jyk7XG4gIH1cblxuICBwdWJsaWMgY29tcGxldGVXYWxsYWNlTGluZVBsb3RWaXN1YWwoKTogdm9pZCB7XG4gICAgdGhpcy5wbG90dGluZ1dhbGxhY2UgPSBmYWxzZTtcbiAgICB0aGlzLndhbGxhY2VMaW5lUGxvdHRlZCA9IHRydWU7XG4gICAgY29uc3QgdHJlbmNoQnVveXMgPSB0aGlzLmJ1b3lzLmZpbHRlcigoYikgPT4gYi5pc1RyZW5jaCk7XG4gICAgdGhpcy5saW5rZWRUcmVuY2hCdW95cyA9IFsuLi50cmVuY2hCdW95c107XG4gICAgZm9yIChjb25zdCBidW95IG9mIHRoaXMuYnVveXMpIHtcbiAgICAgIGJ1b3kubGlua2VkID0gYnVveS5pc1RyZW5jaDtcbiAgICAgIGJ1b3kuY2lyY2xlLnNldFZpc2libGUoYnVveS5pc1RyZW5jaCkuc2V0RmlsbFN0eWxlKDB4OWIzMzI4LCAxKTtcbiAgICAgIGJ1b3kucmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGJ1b3kubGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3V2FsbGFjZUxpbmUodHJ1ZSk7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zdGFydEZvbGxvdyh0aGlzLnBsYXllclNwcml0ZSwgdHJ1ZSwgMC4wOSwgMC4wOSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdXYWxsYWNlTGluZShmaW5hbGl6ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLndhbGxhY2VHcmFwaGljcy5jbGVhcigpO1xuICAgIGlmICh0aGlzLmxpbmtlZFRyZW5jaEJ1b3lzLmxlbmd0aCA8IDIpIHJldHVybjtcbiAgICAvLyBTb3J0IG5vcnRoLXRvLXNvdXRoIHNvIHRoZSBsaW5lIGFsd2F5cyBmbG93cyBjbGVhbmx5IGFsb25nIHRoZSB0cmVuY2hcbiAgICBjb25zdCBwdHMgPSBbLi4udGhpcy5saW5rZWRUcmVuY2hCdW95c10uc29ydCgoYSwgYikgPT4gYS55IC0gYi55KTtcblxuICAgIC8vIFBhcmNobWVudCBoYWxvIGJlaGluZCBjcmltc29uIGluayBsaW5lXG4gICAgdGhpcy53YWxsYWNlR3JhcGhpY3MubGluZVN0eWxlKDEwLCAweGY1ZWJkNiwgMC43Mik7XG4gICAgdGhpcy53YWxsYWNlR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgdGhpcy53YWxsYWNlR3JhcGhpY3MubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHRoaXMud2FsbGFjZUdyYXBoaWNzLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIHRoaXMud2FsbGFjZUdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEJvbGQgY3JpbXNvbi1zZXBpYSBXYWxsYWNlIExpbmVcbiAgICB0aGlzLndhbGxhY2VHcmFwaGljcy5saW5lU3R5bGUoNSwgMHg5YjMzMjgsIDEpO1xuICAgIHRoaXMud2FsbGFjZUdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMud2FsbGFjZUdyYXBoaWNzLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB0aGlzLndhbGxhY2VHcmFwaGljcy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB0aGlzLndhbGxhY2VHcmFwaGljcy5zdHJva2VQYXRoKCk7XG5cbiAgICBpZiAoZmluYWxpemVkKSB7XG4gICAgICAvLyBEcmF3IGEgY2FydG9ncmFwaGljIFwiV0FMTEFDRSBMSU5FXCIgYmFubmVyIGFsb25nIHRoZSB0cmVuY2hcbiAgICAgIGNvbnN0IGJhbm5lciA9IHRoaXMuYWRkLnRleHQoNjc4LCA1MjAsICdUSEUgV0FMTEFDRSBMSU5FJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZhZjNlMycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyM5YjMzMjgnLFxuICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDEwLCByaWdodDogMTAsIHRvcDogNCwgYm90dG9tOiA0IH0sXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgyNik7XG4gICAgICB0aGlzLndvcmxkR3JvdXAuYWRkKGJhbm5lcik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29tcGFzc1Jvc2UoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCByOiBudW1iZXIpOiB2b2lkIHtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4Nzg1MzE4LCAwLjU1KTtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuNzUpO1xuICAgIGcubGluZUJldHdlZW4oY3gsIGN5IC0gciAtIDgsIGN4LCBjeSArIHIgKyA4KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gciAtIDgsIGN5LCBjeCArIHIgKyA4LCBjeSk7XG4gICAgZy5maWxsU3R5bGUoMHhiODg3MzIsIDAuNTUpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKGN4LCBjeSAtIHIgLSA2LCBjeCAtIDcsIGN5LCBjeCArIDcsIGN5KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlV29ybGRUYXAod3g6IG51bWJlciwgd3k6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFNwZWNpYWwgY2FzZTogV2FsbGFjZSBMaW5lIFBsb3R0aW5nIE1vZGUhXG4gICAgaWYgKHRoaXMuZXhwZWRpdGlvbiA9PT0gJ21hbGF5JyAmJiB0aGlzLnBsb3R0aW5nV2FsbGFjZSkge1xuICAgICAgZm9yIChjb25zdCBidW95IG9mIHRoaXMuYnVveXMpIHtcbiAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od3gsIHd5LCBidW95LngsIGJ1b3kueSkgPCA0Nikge1xuICAgICAgICAgIGlmICghYnVveS5pc1RyZW5jaCkge1xuICAgICAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnd2FsbGFjZS1idW95LXdyb25nJyk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICghYnVveS5saW5rZWQpIHtcbiAgICAgICAgICAgIGJ1b3kubGlua2VkID0gdHJ1ZTtcbiAgICAgICAgICAgIGJ1b3kuY2lyY2xlLnNldEZpbGxTdHlsZSgweDliMzMyOCwgMSk7XG4gICAgICAgICAgICBidW95LnJpbmcuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDliMzMyOCwgMSk7XG4gICAgICAgICAgICB0aGlzLmxpbmtlZFRyZW5jaEJ1b3lzLnB1c2goYnVveSk7XG4gICAgICAgICAgICB0aGlzLnJlZHJhd1dhbGxhY2VMaW5lKGZhbHNlKTtcbiAgICAgICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3dhbGxhY2UtYnVveS1saW5rZWQnLCB0aGlzLmxpbmtlZFRyZW5jaEJ1b3lzLmxlbmd0aCwgNSk7XG4gICAgICAgICAgICBpZiAodGhpcy5saW5rZWRUcmVuY2hCdW95cy5sZW5ndGggPj0gNSkge1xuICAgICAgICAgICAgICB0aGlzLmNvbXBsZXRlV2FsbGFjZUxpbmVQbG90VmlzdWFsKCk7XG4gICAgICAgICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3dhbGxhY2UtbGluZS1jb21wbGV0ZScpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5leHBlZGl0aW9uID09PSAnZ2FsYXBhZ29zJykge1xuICAgICAgLy8gQ2hlY2sgaWYgdGFwcGVkIGRpcmVjdGx5IG9uIGEgZmluY2hcbiAgICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZpbmNoZXMpIHtcbiAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od3gsIHd5LCBmLnNwcml0ZS54LCBmLnNwcml0ZS55KSA8IDQ2KSB7XG4gICAgICAgICAgdGhpcy53YWxrVG9BbmRJbnNwZWN0KGYuc3ByaXRlLngsIGYuc3ByaXRlLnksICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2luc3BlY3QtZmluY2gnLCBmLmRhdGEpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgLy8gQ2hlY2sgaWYgdGFwcGVkIGRpcmVjdGx5IG9uIGEgc2VlZCBidXNoXG4gICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idXNoZXMpIHtcbiAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od3gsIHd5LCBiLnNwcml0ZS54LCBiLnNwcml0ZS55KSA8IDUyKSB7XG4gICAgICAgICAgdGhpcy53YWxrVG9BbmRJbnNwZWN0KGIuc3ByaXRlLngsIGIuc3ByaXRlLnksICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2luc3BlY3QtYnVzaCcsIGIuZGF0YSk7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICAvLyBPdGhlcndpc2Ugd2FsayB0byBjbGFtcGVkIHBvaW50IG9uIHRoZSBpc2xhbmRcbiAgICAgIGNvbnN0IGNsYW1wZWQgPSB0aGlzLmNsYW1wVG9Jc2xhbmQod3gsIHd5KTtcbiAgICAgIHRoaXMuc2V0TW92ZVRhcmdldChjbGFtcGVkLngsIGNsYW1wZWQueSwgbnVsbCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE1hbGF5IEFyY2hpcGVsYWdvOiBjaGVjayBpZiB0YXBwZWQgb24gYSBmYXVuYSBpc2xhbmRcbiAgICAgIGZvciAoY29uc3QgZmEgb2YgdGhpcy5mYXVuYUFjdG9ycykge1xuICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih3eCwgd3ksIGZhLnNwcml0ZS54LCBmYS5zcHJpdGUueSkgPCA4OCkge1xuICAgICAgICAgIC8vIFNhaWwgdG8gY29hc3RhbCBsYW5kaW5nIG5lYXIgaXNsYW5kXG4gICAgICAgICAgY29uc3QgYW5nbGUgPSBQaGFzZXIuTWF0aC5BbmdsZS5CZXR3ZWVuKGZhLnNwcml0ZS54LCBmYS5zcHJpdGUueSwgdGhpcy5wbGF5ZXJTcHJpdGUueCwgdGhpcy5wbGF5ZXJTcHJpdGUueSk7XG4gICAgICAgICAgY29uc3QgZG9ja1ggPSBmYS5zcHJpdGUueCArIE1hdGguY29zKGFuZ2xlKSAqIDExMjtcbiAgICAgICAgICBjb25zdCBkb2NrWSA9IGZhLnNwcml0ZS55ICsgTWF0aC5zaW4oYW5nbGUpICogODY7XG4gICAgICAgICAgdGhpcy53YWxrVG9BbmRJbnNwZWN0KGRvY2tYLCBkb2NrWSwgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnaW5zcGVjdC1mYXVuYScsIGZhLmRhdGEpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgLy8gT3RoZXJ3aXNlIHNhaWwgdG8gc2VhIGNvb3JkaW5hdGVzXG4gICAgICBjb25zdCBjeCA9IFBoYXNlci5NYXRoLkNsYW1wKHd4LCA5MCwgV09STERfVyAtIDkwKTtcbiAgICAgIGNvbnN0IGN5ID0gUGhhc2VyLk1hdGguQ2xhbXAod3ksIDkwLCBXT1JMRF9IIC0gOTApO1xuICAgICAgdGhpcy5zZXRNb3ZlVGFyZ2V0KGN4LCBjeSwgbnVsbCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB3YWxrVG9BbmRJbnNwZWN0KHR4OiBudW1iZXIsIHR5OiBudW1iZXIsIG9uQXJyaXZlOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXJTcHJpdGUueCwgdGhpcy5wbGF5ZXJTcHJpdGUueSwgdHgsIHR5KTtcbiAgICBpZiAoZGlzdCA8IDg1KSB7XG4gICAgICBvbkFycml2ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjbGFtcGVkID0gdGhpcy5leHBlZGl0aW9uID09PSAnZ2FsYXBhZ29zJyA/IHRoaXMuY2xhbXBUb0lzbGFuZCh0eCwgdHkpIDogeyB4OiB0eCwgeTogdHkgfTtcbiAgICAgIHRoaXMuc2V0TW92ZVRhcmdldChjbGFtcGVkLngsIGNsYW1wZWQueSwgb25BcnJpdmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0TW92ZVRhcmdldCh4OiBudW1iZXIsIHk6IG51bWJlciwgb25BcnJpdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLm1vdmVUYXJnZXQgPSB7IHgsIHkgfTtcbiAgICB0aGlzLnBlbmRpbmdJbnNwZWN0ID0gb25BcnJpdmU7XG4gICAgdGhpcy50YXJnZXRNYXJrZXIuc2V0UG9zaXRpb24oeCwgeSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBpZiAoIXRoaXMuaGFzTW92ZWRPbmNlKSB7XG4gICAgICB0aGlzLmhhc01vdmVkT25jZSA9IHRydWU7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdwbGF5ZXItbW92ZWQnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsYW1wVG9Jc2xhbmQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGR4ID0geCAtIElTTEFORF9DWDtcbiAgICBjb25zdCBkeSA9IHkgLSBJU0xBTkRfQ1k7XG4gICAgY29uc3Qgbm9ybSA9IChkeCAqIGR4KSAvICgoSVNMQU5EX1JYIC0gMzYpICogKElTTEFORF9SWCAtIDM2KSkgKyAoZHkgKiBkeSkgLyAoKElTTEFORF9SWSAtIDM0KSAqIChJU0xBTkRfUlkgLSAzNCkpO1xuICAgIGlmIChub3JtIDw9IDEpIHJldHVybiB7IHgsIHkgfTtcbiAgICBjb25zdCBzID0gMSAvIE1hdGguc3FydChub3JtKTtcbiAgICByZXR1cm4geyB4OiBJU0xBTkRfQ1ggKyBkeCAqIHMsIHk6IElTTEFORF9DWSArIGR5ICogcyB9O1xuICB9XG5cbiAgcHVibGljIG1hcmtGaW5jaE1lYXN1cmVkKGZpbmNoSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGFjdG9yID0gdGhpcy5maW5jaGVzLmZpbmQoKGYpID0+IGYuZGF0YS5pZCA9PT0gZmluY2hJZCk7XG4gICAgaWYgKCFhY3RvcikgcmV0dXJuO1xuICAgIGFjdG9yLmRhdGEubWVhc3VyZWQgPSB0cnVlO1xuICAgIGFjdG9yLmJhZGdlLnNldFRleHQoYFx1MjcxMyAke2FjdG9yLmRhdGEuYmVha0RlcHRoTW0udG9GaXhlZCgxKX0gbW1gKS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHVibGljIG1hcmtCdXNoSW5zcGVjdGVkKGJ1c2hJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgYWN0b3IgPSB0aGlzLmJ1c2hlcy5maW5kKChiKSA9PiBiLmRhdGEuaWQgPT09IGJ1c2hJZCk7XG4gICAgaWYgKCFhY3RvcikgcmV0dXJuO1xuICAgIGFjdG9yLmRhdGEuaW5zcGVjdGVkID0gdHJ1ZTtcbiAgICBhY3Rvci5sYWJlbC5zZXRUZXh0KFxuICAgICAgYWN0b3IuZGF0YS53aXRoZXJlZFxuICAgICAgICA/ICdcdTI3MTMgV2l0aGVyZWQgU29mdCBTZWVkcydcbiAgICAgICAgOiBhY3Rvci5kYXRhLnR5cGUgPT09ICdzb2Z0J1xuICAgICAgICAgID8gJ1x1MjcxMyBTb2Z0IFNlZWRzICgyLjUgTiknXG4gICAgICAgICAgOiAnXHUyNzEzIEhhcmQgU2VlZHMgKDE0LjUgTiknLFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgbWFya0ZhdW5hT2JzZXJ2ZWQoc3BlY2llc0lkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RvciA9IHRoaXMuZmF1bmFBY3RvcnMuZmluZCgoZikgPT4gZi5kYXRhLmlkID09PSBzcGVjaWVzSWQpO1xuICAgIGlmICghYWN0b3IpIHJldHVybjtcbiAgICBhY3Rvci5kYXRhLm9ic2VydmVkID0gdHJ1ZTtcbiAgICBhY3Rvci5kYXRhLmNsYXNzaWZpZWRDb3JyZWN0bHkgPSB0cnVlO1xuICAgIGFjdG9yLnJpbmcuc2V0RmlsbFN0eWxlKDB4M2Y2YTQ3LCAwLjI0KS5zZXRTdHJva2VTdHlsZSgyLjUsIDB4MjY0NDJjLCAwLjk1KTtcbiAgICBhY3Rvci5sYWJlbC5zZXRUZXh0KFxuICAgICAgYFx1MjcxMyAke2FjdG9yLmRhdGEubmFtZX0gKCR7YWN0b3IuZGF0YS5yZWFsbSA9PT0gJ2FzaWFuJyA/ICdBc2lhbicgOiAnQXVzdHJhbGlhbid9KWAsXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBpbnNwZWN0TmVhcmVzdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWRGb3JNb2RhbCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmV4cGVkaXRpb24gPT09ICdnYWxhcGFnb3MnKSB7XG4gICAgICBsZXQgYmVzdERpc3QgPSAxMTU7XG4gICAgICBsZXQgYmVzdEFjdGlvbjogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gICAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5maW5jaGVzKSB7XG4gICAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucGxheWVyU3ByaXRlLngsIHRoaXMucGxheWVyU3ByaXRlLnksIGYuc3ByaXRlLngsIGYuc3ByaXRlLnkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIGJlc3RBY3Rpb24gPSAoKSA9PiB0aGlzLmV2ZW50c0J1cy5lbWl0KCdpbnNwZWN0LWZpbmNoJywgZi5kYXRhKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVzaGVzKSB7XG4gICAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucGxheWVyU3ByaXRlLngsIHRoaXMucGxheWVyU3ByaXRlLnksIGIuc3ByaXRlLngsIGIuc3ByaXRlLnkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIGJlc3RBY3Rpb24gPSAoKSA9PiB0aGlzLmV2ZW50c0J1cy5lbWl0KCdpbnNwZWN0LWJ1c2gnLCBiLmRhdGEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoYmVzdEFjdGlvbikgYmVzdEFjdGlvbigpO1xuICAgIH0gZWxzZSB7XG4gICAgICBsZXQgYmVzdERpc3QgPSAxNzU7XG4gICAgICBsZXQgYmVzdEZhdW5hOiBGYXVuYUFjdG9yIHwgbnVsbCA9IG51bGw7XG4gICAgICBmb3IgKGNvbnN0IGZhIG9mIHRoaXMuZmF1bmFBY3RvcnMpIHtcbiAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXJTcHJpdGUueCwgdGhpcy5wbGF5ZXJTcHJpdGUueSwgZmEuc3ByaXRlLngsIGZhLnNwcml0ZS55KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0RmF1bmEgPSBmYTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGJlc3RGYXVuYSkge1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdpbnNwZWN0LWZhdW5hJywgYmVzdEZhdW5hLmRhdGEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBvY2VhbiBkcmlmdFxuICAgIHRoaXMub2NlYW5UaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiA3O1xuICAgIHRoaXMub2NlYW5UaWxlLnRpbGVQb3NpdGlvblkgKz0gZHQgKiAzO1xuXG4gICAgLy8gVGl0bGUgc2NyZWVuIGdlbnRsZSBhbWJpZW50IGNhbWVyYSBkcmlmdFxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGN4ID0gSVNMQU5EX0NYICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDAuMjUpICogNDI7XG4gICAgICBjb25zdCBjeSA9IElTTEFORF9DWSArIE1hdGguY29zKHRoaXMuZWxhcHNlZFRpbWUgKiAwLjIpICogMjQ7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5jZW50ZXJPbihjeCwgY3kpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgZHVzdC9wb2xsZW4gbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIG0ub2JqLnggKz0gbS52eCAqIGR0ICogKHRoaXMuc2Vhc29uID09PSAnZHJvdWdodCcgPyAyLjEgOiAwLjgpO1xuICAgICAgbS5vYmoueSArPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS5vYmoueCA+IFdPUkxEX1cpIG0ub2JqLnggPSAyMDtcbiAgICAgIGlmIChtLm9iai55IDwgMjApIG0ub2JqLnkgPSBXT1JMRF9IIC0gMjA7XG4gICAgICBpZiAobS5vYmoueSA+IFdPUkxEX0ggLSAyMCkgbS5vYmoueSA9IDIwO1xuICAgICAgbS5vYmouc2V0RmlsbFN0eWxlKHRoaXMuc2Vhc29uID09PSAnZHJvdWdodCcgPyAweGU1Yjg2OSA6IDB4ZmRmNmUzLCB0aGlzLnNlYXNvbiA9PT0gJ2Ryb3VnaHQnID8gMC41NSA6IDAuMzUpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgR2FsYXBhZ29zIGZpbmNoZXMgaG9wcGluZyBnZW50bHlcbiAgICBpZiAodGhpcy5leHBlZGl0aW9uID09PSAnZ2FsYXBhZ29zJykge1xuICAgICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmluY2hlcykge1xuICAgICAgICBmLndhaXRUaW1lciAtPSBkdDtcbiAgICAgICAgY29uc3QgZHggPSBmLnRhcmdldFggLSBmLnNwcml0ZS54O1xuICAgICAgICBjb25zdCBkeSA9IGYudGFyZ2V0WSAtIGYuc3ByaXRlLnk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICAgICAgaWYgKGRpc3QgPiA2KSB7XG4gICAgICAgICAgY29uc3Qgc3BkID0gZi5kYXRhLnN0cnVnZ2xpbmcgPyAyNCA6IDUyO1xuICAgICAgICAgIGYuc3ByaXRlLnggKz0gKGR4IC8gZGlzdCkgKiBzcGQgKiBkdDtcbiAgICAgICAgICBmLnNwcml0ZS55ICs9IChkeSAvIGRpc3QpICogc3BkICogZHQ7XG4gICAgICAgICAgZi5zcHJpdGUuc2V0RmxpcFgoZHggPCAwKTtcbiAgICAgICAgICBmLmhvcFBoYXNlICs9IGR0ICogMTE7XG4gICAgICAgICAgZi5zcHJpdGUueSArPSBNYXRoLnNpbihmLmhvcFBoYXNlKSAqIDAuMzU7XG4gICAgICAgIH0gZWxzZSBpZiAoZi53YWl0VGltZXIgPD0gMCkge1xuICAgICAgICAgIC8vIFBpY2sgYSBuZXcgbmVhcmJ5IHNwb3Qgb24gdGhlIGlzbGFuZCAocHJlZmVycmluZyBub24td2l0aGVyZWQgYnVzaGVzISlcbiAgICAgICAgICBjb25zdCBhbGl2ZUJ1c2hlcyA9IHRoaXMuYnVzaGVzLmZpbHRlcigoYikgPT4gIWIuZGF0YS53aXRoZXJlZCk7XG4gICAgICAgICAgaWYgKGFsaXZlQnVzaGVzLmxlbmd0aCA+IDAgJiYgTWF0aC5yYW5kb20oKSA8IDAuNjUpIHtcbiAgICAgICAgICAgIGNvbnN0IGIgPSBQaGFzZXIuVXRpbHMuQXJyYXkuR2V0UmFuZG9tKGFsaXZlQnVzaGVzKTtcbiAgICAgICAgICAgIGNvbnN0IHB0ID0gdGhpcy5jbGFtcFRvSXNsYW5kKGIuZGF0YS54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNjUsIDY1KSwgYi5kYXRhLnkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC01MCwgNTApKTtcbiAgICAgICAgICAgIGYudGFyZ2V0WCA9IHB0Lng7XG4gICAgICAgICAgICBmLnRhcmdldFkgPSBwdC55O1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjb25zdCBwdCA9IHRoaXMuY2xhbXBUb0lzbGFuZChcbiAgICAgICAgICAgICAgZi5zcHJpdGUueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTEzMCwgMTMwKSxcbiAgICAgICAgICAgICAgZi5zcHJpdGUueSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTEwMCwgMTAwKSxcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICBmLnRhcmdldFggPSBwdC54O1xuICAgICAgICAgICAgZi50YXJnZXRZID0gcHQueTtcbiAgICAgICAgICB9XG4gICAgICAgICAgZi53YWl0VGltZXIgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS40LCAzLjgpO1xuICAgICAgICB9XG5cbiAgICAgICAgZi5kYXRhLnggPSBmLnNwcml0ZS54O1xuICAgICAgICBmLmRhdGEueSA9IGYuc3ByaXRlLnk7XG4gICAgICAgIGYuYmFkZ2Uuc2V0UG9zaXRpb24oZi5zcHJpdGUueCwgZi5zcHJpdGUueSAtIDM0KTtcbiAgICAgICAgZi5zdGF0dXNUYWcuc2V0UG9zaXRpb24oZi5zcHJpdGUueCwgZi5zcHJpdGUueSArIDI2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBbmltYXRlIE1hbGF5IGZhdW5hIGdlbnRsZSBicmVhdGhpbmdcbiAgICBpZiAodGhpcy5leHBlZGl0aW9uID09PSAnbWFsYXknKSB7XG4gICAgICBmb3IgKGNvbnN0IGZhIG9mIHRoaXMuZmF1bmFBY3RvcnMpIHtcbiAgICAgICAgZmEuYm9iUGhhc2UgKz0gZHQgKiAyLjI7XG4gICAgICAgIGZhLnNwcml0ZS55ID0gZmEuZGF0YS55IC0gNiArIE1hdGguc2luKGZhLmJvYlBoYXNlKSAqIDIuNTtcbiAgICAgIH1cbiAgICAgIC8vIFB1bHNlIHRyZW5jaCBidW95cyBkdXJpbmcgcGxvdHRpbmdcbiAgICAgIGlmICh0aGlzLnBsb3R0aW5nV2FsbGFjZSkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNSkgKiAwLjE0O1xuICAgICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idW95cykge1xuICAgICAgICAgIGlmICghYi5saW5rZWQpIGIucmluZy5zZXRTY2FsZShwdWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQbGF5ZXIgbW92ZW1lbnQgJiBpbnRlcmFjdGlvbiB3aGVuIHBsYXlpbmdcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkRm9yTW9kYWwgJiYgIXRoaXMucGxvdHRpbmdXYWxsYWNlKSB7XG4gICAgICB0aGlzLnVwZGF0ZVBsYXllck1vdmVtZW50KGR0KTtcbiAgICAgIHRoaXMudXBkYXRlTmVhcmVzdFByb21wdCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnByb21wdFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBzYWlsaW5nIHdha2VzIGluIE1hbGF5IEFyY2hpcGVsYWdvXG4gICAgdGhpcy53YWtlR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5leHBlZGl0aW9uID09PSAnbWFsYXknKSB7XG4gICAgICBmb3IgKGxldCBpID0gdGhpcy53YWtlUG9pbnRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIGNvbnN0IHdwID0gdGhpcy53YWtlUG9pbnRzW2ldO1xuICAgICAgICB3cC5hbHBoYSAtPSBkdCAqIDAuNjU7XG4gICAgICAgIGlmICh3cC5hbHBoYSA8PSAwKSB7XG4gICAgICAgICAgdGhpcy53YWtlUG9pbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLndha2VHcmFwaGljcy5saW5lU3R5bGUoMiwgMHhmZGY5ZWYsIHdwLmFscGhhICogMC43KTtcbiAgICAgICAgdGhpcy53YWtlR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHdwLngsIHdwLnksIDEwICsgKDEgLSB3cC5hbHBoYSkgKiAxOCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQbGF5ZXJNb3ZlbWVudChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHZ4ID0gMDtcbiAgICBsZXQgdnkgPSAwO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycykge1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXNXQVNELkEuaXNEb3duKSB2eCAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzV0FTRC5ELmlzRG93bikgdnggKz0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMudXAuaXNEb3duIHx8IHRoaXMua2V5c1dBU0QuVy5pc0Rvd24pIHZ5IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLmRvd24uaXNEb3duIHx8IHRoaXMua2V5c1dBU0QuUy5pc0Rvd24pIHZ5ICs9IDE7XG5cbiAgICAgIGlmIChcbiAgICAgICAgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5c1dBU0QuU1BBQ0UpIHx8XG4gICAgICAgIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXNXQVNELkUpXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5pbnNwZWN0TmVhcmVzdCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIEdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSA/PyAwKSA+IDAuMjUpIHZ4ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4yNSkgdnkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHRoaXMuaW5zcGVjdE5lYXJlc3QoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNvbnN0IHNwZWVkID0gdGhpcy5leHBlZGl0aW9uID09PSAnZ2FsYXBhZ29zJyA/IDIxMCA6IDIzNTtcblxuICAgIGlmIChNYXRoLmFicyh2eCkgPiAwLjA1IHx8IE1hdGguYWJzKHZ5KSA+IDAuMDUpIHtcbiAgICAgIHRoaXMubW92ZVRhcmdldCA9IG51bGw7XG4gICAgICB0aGlzLnBlbmRpbmdJbnNwZWN0ID0gbnVsbDtcbiAgICAgIHRoaXMudGFyZ2V0TWFya2VyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdCh2eCwgdnkpO1xuICAgICAgdnggLz0gbGVuO1xuICAgICAgdnkgLz0gbGVuO1xuICAgICAgaWYgKCF0aGlzLmhhc01vdmVkT25jZSkge1xuICAgICAgICB0aGlzLmhhc01vdmVkT25jZSA9IHRydWU7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3BsYXllci1tb3ZlZCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5tb3ZlVGFyZ2V0KSB7XG4gICAgICBjb25zdCBkeCA9IHRoaXMubW92ZVRhcmdldC54IC0gdGhpcy5wbGF5ZXJTcHJpdGUueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5tb3ZlVGFyZ2V0LnkgLSB0aGlzLnBsYXllclNwcml0ZS55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDwgMTQpIHtcbiAgICAgICAgdGhpcy5tb3ZlVGFyZ2V0ID0gbnVsbDtcbiAgICAgICAgdGhpcy50YXJnZXRNYXJrZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGlmICh0aGlzLnBlbmRpbmdJbnNwZWN0KSB7XG4gICAgICAgICAgY29uc3QgZm4gPSB0aGlzLnBlbmRpbmdJbnNwZWN0O1xuICAgICAgICAgIHRoaXMucGVuZGluZ0luc3BlY3QgPSBudWxsO1xuICAgICAgICAgIGZuKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZ4ID0gZHggLyBkaXN0O1xuICAgICAgICB2eSA9IGR5IC8gZGlzdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodnggIT09IDAgfHwgdnkgIT09IDApIHtcbiAgICAgIGxldCBueCA9IHRoaXMucGxheWVyU3ByaXRlLnggKyB2eCAqIHNwZWVkICogZHQ7XG4gICAgICBsZXQgbnkgPSB0aGlzLnBsYXllclNwcml0ZS55ICsgdnkgKiBzcGVlZCAqIGR0O1xuICAgICAgaWYgKHRoaXMuZXhwZWRpdGlvbiA9PT0gJ2dhbGFwYWdvcycpIHtcbiAgICAgICAgY29uc3QgY2xhbXBlZCA9IHRoaXMuY2xhbXBUb0lzbGFuZChueCwgbnkpO1xuICAgICAgICBueCA9IGNsYW1wZWQueDtcbiAgICAgICAgbnkgPSBjbGFtcGVkLnk7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldEZsaXBYKHZ4IDwgLTAuMDUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbnggPSBQaGFzZXIuTWF0aC5DbGFtcChueCwgNzAsIFdPUkxEX1cgLSA3MCk7XG4gICAgICAgIG55ID0gUGhhc2VyLk1hdGguQ2xhbXAobnksIDcwLCBXT1JMRF9IIC0gNzApO1xuICAgICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IE1hdGguYXRhbjIodnksIHZ4KSArIE1hdGguUEkgLyAyO1xuICAgICAgICB0aGlzLnBsYXllclNwcml0ZS5yb3RhdGlvbiA9IFBoYXNlci5NYXRoLkFuZ2xlLlJvdGF0ZVRvKHRoaXMucGxheWVyU3ByaXRlLnJvdGF0aW9uLCB0YXJnZXRBbmdsZSwgZHQgKiA2KTtcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBkdCAqIDgpIHtcbiAgICAgICAgICB0aGlzLndha2VQb2ludHMucHVzaCh7IHg6IHRoaXMucGxheWVyU3ByaXRlLngsIHk6IHRoaXMucGxheWVyU3ByaXRlLnksIGFscGhhOiAwLjg1IH0pO1xuICAgICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3NoaXAtc2FpbC13YWtlJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKG54LCBueSk7XG4gICAgICB0aGlzLnBsYXllckNvbXBhc3Muc2V0UG9zaXRpb24obngsIG55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU5lYXJlc3RQcm9tcHQoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgdmVyYiA9IGlzVG91Y2ggPyAnVGFwJyA6ICdTcGFjZSAvIENsaWNrJztcblxuICAgIGlmICh0aGlzLmV4cGVkaXRpb24gPT09ICdnYWxhcGFnb3MnKSB7XG4gICAgICBsZXQgY2xvc2VzdDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdGV4dDogc3RyaW5nOyBkaXN0OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICAgICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmluY2hlcykge1xuICAgICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnBsYXllclNwcml0ZS54LCB0aGlzLnBsYXllclNwcml0ZS55LCBmLnNwcml0ZS54LCBmLnNwcml0ZS55KTtcbiAgICAgICAgaWYgKGQgPCA5NSAmJiAoIWNsb3Nlc3QgfHwgZCA8IGNsb3Nlc3QuZGlzdCkpIHtcbiAgICAgICAgICBjbG9zZXN0ID0ge1xuICAgICAgICAgICAgeDogZi5zcHJpdGUueCxcbiAgICAgICAgICAgIHk6IGYuc3ByaXRlLnkgLSAzNixcbiAgICAgICAgICAgIHRleHQ6IGAke3ZlcmJ9OiBNZWFzdXJlIEZpbmNoYCxcbiAgICAgICAgICAgIGRpc3Q6IGQsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVzaGVzKSB7XG4gICAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucGxheWVyU3ByaXRlLngsIHRoaXMucGxheWVyU3ByaXRlLnksIGIuc3ByaXRlLngsIGIuc3ByaXRlLnkpO1xuICAgICAgICBpZiAoZCA8IDk1ICYmICghY2xvc2VzdCB8fCBkIDwgY2xvc2VzdC5kaXN0KSkge1xuICAgICAgICAgIGNsb3Nlc3QgPSB7XG4gICAgICAgICAgICB4OiBiLnNwcml0ZS54LFxuICAgICAgICAgICAgeTogYi5zcHJpdGUueSAtIDQ0LFxuICAgICAgICAgICAgdGV4dDogYCR7dmVyYn06IEluc3BlY3QgJHtiLmRhdGEudHlwZSA9PT0gJ3NvZnQnID8gJ1NvZnQnIDogJ0hhcmQnfSBTZWVkc2AsXG4gICAgICAgICAgICBkaXN0OiBkLFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChjbG9zZXN0KSB7XG4gICAgICAgIHRoaXMucHJvbXB0VGV4dC5zZXRQb3NpdGlvbihjbG9zZXN0LngsIGNsb3Nlc3QueSkuc2V0VGV4dChjbG9zZXN0LnRleHQpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnByb21wdFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGxldCBjbG9zZXN0OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB0ZXh0OiBzdHJpbmc7IGRpc3Q6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gICAgICBmb3IgKGNvbnN0IGZhIG9mIHRoaXMuZmF1bmFBY3RvcnMpIHtcbiAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXJTcHJpdGUueCwgdGhpcy5wbGF5ZXJTcHJpdGUueSwgZmEuc3ByaXRlLngsIGZhLnNwcml0ZS55KTtcbiAgICAgICAgaWYgKGQgPCAxNjAgJiYgKCFjbG9zZXN0IHx8IGQgPCBjbG9zZXN0LmRpc3QpKSB7XG4gICAgICAgICAgY2xvc2VzdCA9IHtcbiAgICAgICAgICAgIHg6IGZhLnNwcml0ZS54LFxuICAgICAgICAgICAgeTogZmEuc3ByaXRlLnkgLSA1MixcbiAgICAgICAgICAgIHRleHQ6IGAke3ZlcmJ9OiBPYnNlcnZlICR7ZmEuZGF0YS5uYW1lfWAsXG4gICAgICAgICAgICBkaXN0OiBkLFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChjbG9zZXN0KSB7XG4gICAgICAgIHRoaXMucHJvbXB0VGV4dC5zZXRQb3NpdGlvbihjbG9zZXN0LngsIGNsb3Nlc3QueSkuc2V0VGV4dChjbG9zZXN0LnRleHQpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnByb21wdFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHsgQ29uY2VwdEVudHJ5LCBNYWxheVNwZWNpZXNEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRFbnRyeT4gPSB7XG4gIHZhcmlhdGlvbjoge1xuICAgIGlkOiAndmFyaWF0aW9uJyxcbiAgICB0aXRsZTogJ1RyYWl0IFZhcmlhdGlvbicsXG4gICAgc2hvcnREZWY6ICdOYXR1cmFsIGRpZmZlcmVuY2VzIGFtb25nIGluZGl2aWR1YWxzIG9mIHRoZSBzYW1lIHNwZWNpZXMuJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdMb29rIGNsb3NlbHkgYXQgdGhlIGlzbGFuZCBmaW5jaGVzOiBldmVuIHdpdGhpbiBvbmUgcG9wdWxhdGlvbiwgc29tZSBiaXJkcyBuYXR1cmFsbHkgaGF0Y2ggd2l0aCBzbGVuZGVyLCBzaGFsbG93IGJlYWtzIHdoaWxlIG90aGVycyBoYXZlIHRoaWNrZXIsIGRlZXBlciBiZWFrcy4gTm8gdHdvIGluZGl2aWR1YWxzIGFyZSBpZGVudGljYWwhJyxcbiAgICByZWFsV29ybGRUb29sOlxuICAgICAgJ0ZpZWxkIFRvb2wgXHUyMDE0IEJyYXNzIFZlcm5pZXIgQ2FsaXBlcnM6IDE5dGgtY2VudHVyeSBuYXR1cmFsaXN0cyBhbmQgbW9kZXJuIHdpbGRsaWZlIGJpb2xvZ2lzdHMgYm90aCB1c2UgcHJlY2lzaW9uIGNhbGlwZXJzIHRvIG1lYXN1cmUgYmVhayBkZXB0aCBkb3duIHRvIDAuMSBtaWxsaW1ldGVycy4nLFxuICB9LFxuICBzZWxlY3Rpb25fcHJlc3N1cmU6IHtcbiAgICBpZDogJ3NlbGVjdGlvbl9wcmVzc3VyZScsXG4gICAgdGl0bGU6ICdFbnZpcm9ubWVudGFsIFByZXNzdXJlICYgRHJvdWdodCcsXG4gICAgc2hvcnREZWY6ICdXaGVuIGNvbmRpdGlvbnMgY2hhbmdlLCBjZXJ0YWluIHRyYWl0cyBzdWRkZW5seSBiZWNvbWUgc3Vydml2YWwgYWR2YW50YWdlcy4nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0R1cmluZyBhIHNldmVyZSBkcm91Z2h0LCBkZWxpY2F0ZSBzb2Z0LXNlZWQgYnVzaGVzIHdpdGhlciBhd2F5LiBPbmx5IHRvdWdoLCBoYXJkLXNoZWxsZWQgc2VlZHMgcmVtYWluISBTaGFsbG93LWJlYWtlZCBmaW5jaGVzIHN0cnVnZ2xlIHRvIGNyYWNrIHRoZW0sIHdoaWxlIGRlZXAtYmVha2VkIGZpbmNoZXMgY2FuIGNydXNoIHRoZSBoYXJkIHNoZWxscyBhbmQgc3Vydml2ZS4nLFxuICAgIHJlYWxXb3JsZFRvb2w6XG4gICAgICAnRmllbGQgVG9vbCBcdTIwMTQgQm90YW5pY2FsIEhhcmRuZXNzIExvZzogRWNvbG9naXN0cyB0cmFjayBmb29kIGF2YWlsYWJpbGl0eSBhbmQgc2VlZCBzaGVsbCBzdHJlbmd0aCAoaW4gTmV3dG9ucykgYWNyb3NzIHdldCBhbmQgZHJ5IHllYXJzIHRvIHNlZSB3aHkgc3Vydml2YWwgcmF0ZXMgc2hpZnQuJyxcbiAgfSxcbiAgaGVyaXRhYmlsaXR5OiB7XG4gICAgaWQ6ICdoZXJpdGFiaWxpdHknLFxuICAgIHRpdGxlOiAnSGVyaXRhYmlsaXR5ICYgRGVzY2VudCB3aXRoIE1vZGlmaWNhdGlvbicsXG4gICAgc2hvcnREZWY6ICdTdXJ2aXZvcnMgcGFzcyB0aGVpciBoZWxwZnVsIHRyYWl0cyBkb3duIHRvIHRoZSBuZXh0IGdlbmVyYXRpb24uJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdCZWNhdXNlIGJlYWsgZGVwdGggaXMgaW5oZXJpdGVkIGZyb20gcGFyZW50cywgdGhlIGRlZXAtYmVha2VkIGZpbmNoZXMgdGhhdCBzdXJ2aXZlZCB0aGUgZHJvdWdodCByYWlzZSBjaGlja3Mgd2l0aCBkZWVwZXIgYmVha3MgdG9vISBPdmVyIGdlbmVyYXRpb25zLCB0aGUgd2hvbGUgcG9wdWxhdGlvbiBzaGlmdHM6IFZhcmlhdGlvbiArIEhlcml0YWJpbGl0eSArIFNlbGVjdGlvbiA9IEV2b2x1dGlvbi4nLFxuICAgIHJlYWxXb3JsZFRvb2w6XG4gICAgICAnRmllbGQgVG9vbCBcdTIwMTQgUG9wdWxhdGlvbiBIaXN0b2dyYW06IFBsb3R0aW5nIG1lYXN1cmVtZW50cyBhY3Jvc3MgZ2VuZXJhdGlvbnMgaW4geW91ciBGaWVsZCBKb3VybmFsIHByb3ZlcyBtYXRoZW1hdGljYWxseSB0aGF0IHRoZSBwb3B1bGF0aW9uIGF2ZXJhZ2UgY2hhbmdlZC4nLFxuICB9LFxuICBiaW9nZW9ncmFwaHk6IHtcbiAgICBpZDogJ2Jpb2dlb2dyYXBoeScsXG4gICAgdGl0bGU6ICdCaW9nZW9ncmFwaHknLFxuICAgIHNob3J0RGVmOiAnVGhlIHN0dWR5IG9mIHdoZXJlIHBsYW50cyBhbmQgYW5pbWFscyBsaXZlIGFjcm9zcyBFYXJ0aCBcdTIwMTQgYW5kIHdoeS4nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1dlbGNvbWUgdG8gdGhlIE1hbGF5IEFyY2hpcGVsYWdvISBFdmVuIHRob3VnaCB0aGVzZSB0cm9waWNhbCBpc2xhbmRzIGhhdmUgbmVhcmx5IGlkZW50aWNhbCByYWluZm9yZXN0IGNsaW1hdGVzLCB0aGUgd2lsZGxpZmUgb24gdGhlIHdlc3Rlcm4gaXNsYW5kcyBsb29rcyBjb21wbGV0ZWx5IGRpZmZlcmVudCBmcm9tIHRoZSB3aWxkbGlmZSBvbiB0aGUgZWFzdGVybiBpc2xhbmRzLicsXG4gICAgcmVhbFdvcmxkVG9vbDpcbiAgICAgICdGaWVsZCBUb29sIFx1MjAxNCBOYXV0aWNhbCBTcGVjaW1lbiBMZWRnZXI6IE1hcHBpbmcgZXhhY3RseSB3aGljaCBpc2xhbmQgZWFjaCBhbmltYWwgaW5oYWJpdHMgcmV2ZWFscyBpbnZpc2libGUgbmF0dXJhbCBib3JkZXJzIGFjcm9zcyB0aGUgZ2xvYmUuJyxcbiAgfSxcbiAgd2FsbGFjZV9saW5lOiB7XG4gICAgaWQ6ICd3YWxsYWNlX2xpbmUnLFxuICAgIHRpdGxlOiAnVGhlIFdhbGxhY2UgTGluZScsXG4gICAgc2hvcnREZWY6ICdBIGRlZXAtb2NlYW4gdHJlbmNoIHRoYXQga2VwdCBBc2lhbiBhbmQgQXVzdHJhbGlhbiBhbmltYWxzIHNlcGFyYXRlIGZvciBtaWxsaW9ucyBvZiB5ZWFycy4nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0R1cmluZyBwYXN0IEljZSBBZ2VzLCBzZWEgbGV2ZWxzIGRyb3BwZWQgYW5kIHNoYWxsb3cgc2VhZmxvb3JzIGJlY2FtZSBsYW5kIGJyaWRnZXMgY29ubmVjdGluZyB3ZXN0ZXJuIGlzbGFuZHMgdG8gQXNpYSBhbmQgZWFzdGVybiBpc2xhbmRzIHRvIEF1c3RyYWxpYS4gT25seSB0aGUgYWJ5c3NhbCBkZWVwLW9jZWFuIHRyZW5jaCBzdGF5ZWQgZmxvb2RlZCBcdTIwMTQgYmxvY2tpbmcgbGFuZCBhbmltYWxzIGZyb20gY3Jvc3NpbmchJyxcbiAgICByZWFsV29ybGRUb29sOlxuICAgICAgJ0ZpZWxkIFRvb2wgXHUyMDE0IEJhdGh5bWV0cmljIERlcHRoIENoYXJ0OiBUb2RheSwgb2NlYW5vZ3JhcGhlcnMgdXNlIHNvbmFyIGRlcHRoIG1hcHMgKGJhdGh5bWV0cnkpIGp1c3QgbGlrZSAxOXRoLWNlbnR1cnkgc291bmRpbmcgbGluZXMgdG8gbG9jYXRlIHVuZGVyd2F0ZXIgdHJlbmNoZXMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBNQUxBWV9TUEVDSUVTOiBPbWl0PE1hbGF5U3BlY2llc0RhdGEsICdvYnNlcnZlZCcgfCAnY2xhc3NpZmllZENvcnJlY3RseSc+W10gPSBbXG4gIHtcbiAgICBpZDogJ3RpZ2VyJyxcbiAgICBuYW1lOiAnU3VtYXRyYW4gVGlnZXInLFxuICAgIGlzbGFuZE5hbWU6ICdXZXN0IElzbGUgXHUwMEI3IFN1bmRhIEZvcmVzdCcsXG4gICAgc3ByaXRlS2V5OiAnZmF1bmFfdGlnZXInLFxuICAgIHJlYWxtOiAnYXNpYW4nLFxuICAgIGNsdWU6ICdBIGxhcmdlIHBsYWNlbnRhbCBiaWcgY2F0IHJlbGF0ZWQgdG8gbWFpbmxhbmQgQmVuZ2FsIGFuZCBJbmRvY2hpbmVzZSB0aWdlcnMuJyxcbiAgICBmYWN0OiAnVGlnZXJzIHdhbGtlZCBhY3Jvc3MgSWNlIEFnZSBsYW5kIGJyaWRnZXMgZnJvbSBtYWlubGFuZCBBc2lhIG9udG8gU3VtYXRyYSwgSmF2YSwgYW5kIEJhbGkgXHUyMDE0IGJ1dCBuZXZlciBjcm9zc2VkIHRoZSBkZWVwIExvbWJvayBTdHJhaXQhJyxcbiAgICB4OiAyODAsXG4gICAgeTogMzEwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdob3JuYmlsbCcsXG4gICAgbmFtZTogJ1JoaW5vY2Vyb3MgSG9ybmJpbGwnLFxuICAgIGlzbGFuZE5hbWU6ICdXZXN0IElzbGUgXHUwMEI3IEJvcm5lbyBDYW5vcHknLFxuICAgIHNwcml0ZUtleTogJ2ZhdW5hX2hvcm5iaWxsJyxcbiAgICByZWFsbTogJ2FzaWFuJyxcbiAgICBjbHVlOiAnQSBnaWFudCByYWluZm9yZXN0IGZydWl0LWVhdGVyIHdpdGggYSBjdXJ2ZWQgY2FzcXVlLCBuYXRpdmUgdG8gU291dGhlYXN0IEFzaWFuIGp1bmdsZXMuJyxcbiAgICBmYWN0OiAnRXZlbiBzdHJvbmctZmx5aW5nIEFzaWFuIGZvcmVzdCBiaXJkcyByYXJlbHkgY3Jvc3Mgd2lkZSBvcGVuLW9jZWFuIHRyZW5jaGVzLCBrZWVwaW5nIHRoZWlyIHJhbmdlIG9uIHRoZSB3ZXN0ZXJuIFN1bmRhIHNoZWxmLicsXG4gICAgeDogMzQwLFxuICAgIHk6IDU5MCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFjYXF1ZScsXG4gICAgbmFtZTogJ0xvbmctVGFpbGVkIE1hY2FxdWUnLFxuICAgIGlzbGFuZE5hbWU6ICdXZXN0IElzbGUgXHUwMEI3IEJhbGkgQ29hc3QnLFxuICAgIHNwcml0ZUtleTogJ2ZhdW5hX21hY2FxdWUnLFxuICAgIHJlYWxtOiAnYXNpYW4nLFxuICAgIGNsdWU6ICdBbiBPbGQgV29ybGQgcGxhY2VudGFsIG1vbmtleSBjbG9zZWx5IHJlbGF0ZWQgdG8gbWFpbmxhbmQgQXNpYW4gcHJpbWF0ZXMuJyxcbiAgICBmYWN0OiAnUGxhY2VudGFsIG1hbW1hbHMgbGlrZSBtb25rZXlzLCBkZWVyLCBhbmQgd2lsZCBjYXRzIGRvbWluYXRlIHRoZSB3ZXN0ZXJuIGlzbGFuZHMgY29ubmVjdGVkIHRvIHRoZSBBc2lhbiBjb250aW5lbnRhbCBzaGVsZi4nLFxuICAgIHg6IDQxMCxcbiAgICB5OiA4MzAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvY2thdG9vJyxcbiAgICBuYW1lOiAnU3VscGh1ci1DcmVzdGVkIENvY2thdG9vJyxcbiAgICBpc2xhbmROYW1lOiAnRWFzdCBJc2xlIFx1MDBCNyBMb21ib2sgUmlkZ2UnLFxuICAgIHNwcml0ZUtleTogJ2ZhdW5hX2NvY2thdG9vJyxcbiAgICByZWFsbTogJ2F1c3RyYWxpYW4nLFxuICAgIGNsdWU6ICdBIGNyZXN0LXJhaXNpbmcgcGFycm90IGJlbG9uZ2luZyB0byB0aGUgQXVzdHJhbGlhbiAmIE5ldyBHdWluZWEgY29ja2F0b28gZmFtaWx5LicsXG4gICAgZmFjdDogJ0p1c3QgMjAgbWlsZXMgZWFzdCBhY3Jvc3MgdGhlIGRlZXAgdHJlbmNoIGZyb20gQmFsaSwgY29ja2F0b29zIHJlcGxhY2UgQXNpYW4gd29vZHBlY2tlcnMgYW5kIGJhcmJldHMhJyxcbiAgICB4OiA5ODAsXG4gICAgeTogMzAwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrYW5nYXJvbycsXG4gICAgbmFtZTogJ1RyZWUgS2FuZ2Fyb28nLFxuICAgIGlzbGFuZE5hbWU6ICdFYXN0IElzbGUgXHUwMEI3IFN1bGF3ZXNpIFdvb2RzJyxcbiAgICBzcHJpdGVLZXk6ICdmYXVuYV9rYW5nYXJvbycsXG4gICAgcmVhbG06ICdhdXN0cmFsaWFuJyxcbiAgICBjbHVlOiAnQSBwb3VjaC1iZWFyaW5nIG1hcnN1cGlhbCBhZGFwdGVkIHRvIGNsaW1iaW5nIHJhaW5mb3Jlc3QgY2Fub3BpZXMuJyxcbiAgICBmYWN0OiAnTWFyc3VwaWFscyBldm9sdmVkIGluIGlzb2xhdGlvbiBvbiB0aGUgQXVzdHJhbGlhbiBjb250aW5lbnQgYW5kIG5lYXJieSBlYXN0ZXJuIGlzbGFuZHMsIG5ldmVyIHJlYWNoaW5nIG1haW5sYW5kIEFzaWEuJyxcbiAgICB4OiAxMDUwLFxuICAgIHk6IDU4MCxcbiAgfSxcbiAge1xuICAgIGlkOiAncGFyYWRpc2UnLFxuICAgIG5hbWU6ICdCaXJkLW9mLVBhcmFkaXNlJyxcbiAgICBpc2xhbmROYW1lOiAnRWFzdCBJc2xlIFx1MDBCNyBBcnUgQ2Fub3B5JyxcbiAgICBzcHJpdGVLZXk6ICdmYXVuYV9wYXJhZGlzZScsXG4gICAgcmVhbG06ICdhdXN0cmFsaWFuJyxcbiAgICBjbHVlOiAnRmFtb3VzIGZvciBkYXp6bGluZyBnb2xkZW4gY291cnRzaGlwIHBsdW1lcyBmb3VuZCBvbmx5IGluIHRoZSBBdXN0cmFsYXNpYW4gcmVnaW9uLicsXG4gICAgZmFjdDogJ0lzb2xhdGVkIGVhc3Rlcm4gaXNsYW5kcyBhbGxvd2VkIGJpcmRzLW9mLXBhcmFkaXNlIHRvIGV2b2x2ZSBzcGVjdGFjdWxhciBkaXNwbGF5IGZlYXRoZXJzIGZvdW5kIG5vd2hlcmUgb24gdGhlIEFzaWFuIHNoZWxmLicsXG4gICAgeDogOTYwLFxuICAgIHk6IDg0MCxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUdXRvcmlhbENvcHkoc3RlcDogbnVtYmVyLCBpc1RvdWNoOiBib29sZWFuKTogeyBiYWRnZTogc3RyaW5nOyB0ZXh0OiBzdHJpbmcgfSB8IG51bGwge1xuICBjb25zdCBtb3ZlSGludCA9IGlzVG91Y2ggPyAnVGFwIGFueXdoZXJlIG9uIHRoZSBpc2xhbmQgdG8gd2FsaycgOiAnVXNlIFdBU0QgLyBBcnJvdyBLZXlzIG9yIENsaWNrIHRvIHdhbGsnO1xuICBjb25zdCBpbnNwZWN0SGludCA9IGlzVG91Y2ggPyAnVGFwIGEgZmluY2gnIDogJ0NsaWNrIGEgZmluY2ggKG9yIHByZXNzIFNwYWNlIG5lYXIgb25lKSc7XG4gIGNvbnN0IHNhaWxIaW50ID0gaXNUb3VjaCA/ICdUYXAgdGhlIHNlYSB0byBzYWlsIHlvdXIgYnJpZ2FudGluZScgOiAnVXNlIFdBU0QgLyBBcnJvd3Mgb3IgQ2xpY2sgdGhlIHNlYSB0byBzYWlsJztcblxuICBzd2l0Y2ggKHN0ZXApIHtcbiAgICBjYXNlIDA6XG4gICAgICByZXR1cm4ge1xuICAgICAgICBiYWRnZTogJ1N0ZXAgMSBvZiA2IFx1MDBCNyBJc2xhbmQgRXhwbG9yYXRpb24nLFxuICAgICAgICB0ZXh0OiBgV2VsY29tZSwgRmllbGQgTmF0dXJhbGlzdCEgJHttb3ZlSGludH0gYW5kIG9ic2VydmUgdGhlIEdhbGFwYWdvcyBmaW5jaGVzLmAsXG4gICAgICB9O1xuICAgIGNhc2UgMTpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGJhZGdlOiAnU3RlcCAyIG9mIDYgXHUwMEI3IEJyYXNzIENhbGlwZXIgTWVhc3VyZW1lbnQnLFxuICAgICAgICB0ZXh0OiBgJHtpbnNwZWN0SGludH0gdG8gbWVhc3VyZSBpdHMgYmVhayBkZXB0aCBpbiBtaWxsaW1ldGVycyBhbmQgc2tldGNoIGl0IGluIHlvdXIgam91cm5hbC5gLFxuICAgICAgfTtcbiAgICBjYXNlIDI6XG4gICAgICByZXR1cm4ge1xuICAgICAgICBiYWRnZTogJ1N0ZXAgMyBvZiA2IFx1MDBCNyBNYXAgU2VlZHMgJiBWYXJpYXRpb24nLFxuICAgICAgICB0ZXh0OiAnTWVhc3VyZSAzIGZpbmNoZXMgYW5kIGluc3BlY3QgYSBTb2Z0LVNlZWQgQnVzaCBhbmQgYSBIYXJkLVNlZWQgQ2FjdHVzIHRvIHJlY29yZCB0aGUgV2V0IFNlYXNvbi4nLFxuICAgICAgfTtcbiAgICBjYXNlIDM6XG4gICAgICByZXR1cm4ge1xuICAgICAgICBiYWRnZTogJ1N0ZXAgNCBvZiA2IFx1MDBCNyBEcm91Z2h0IFNlbGVjdGlvbiBUZXN0JyxcbiAgICAgICAgdGV4dDogJ0Ryb3VnaHQgaGFzIGFycml2ZWQhIFNvZnQgc2VlZHMgaGF2ZSB3aXRoZXJlZC4gTWVhc3VyZSAzIHN1cnZpdmluZyBmaW5jaGVzIHRvIHNlZSBob3cgYmVhayBkZXB0aCBzaGlmdHMuJyxcbiAgICAgIH07XG4gICAgY2FzZSA0OlxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgYmFkZ2U6ICdTdGVwIDUgb2YgNiBcdTAwQjcgVmVyaWZ5IEhlcml0YWJpbGl0eScsXG4gICAgICAgIHRleHQ6ICdHZW5lcmF0aW9uIDMgY2hpY2tzIGluaGVyaXRlZCBkZWVwZXIgYmVha3MhIE1lYXN1cmUgMiBmaW5jaGVzLCB0aGVuIG9wZW4geW91ciBGaWVsZCBKb3VybmFsIHRvIHZlcmlmeSBFdm9sdXRpb24uJyxcbiAgICAgIH07XG4gICAgY2FzZSA1OlxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgYmFkZ2U6ICdTdGVwIDYgb2YgNiBcdTAwQjcgTWFsYXkgQXJjaGlwZWxhZ28gJiBXYWxsYWNlIExpbmUnLFxuICAgICAgICB0ZXh0OiBgJHtzYWlsSGludH0uIE9ic2VydmUgQXNpYW4gZmF1bmEgKFdlc3QpIGFuZCBBdXN0cmFsaWFuIGZhdW5hIChFYXN0KSwgdGhlbiBwbG90IHRoZSBXYWxsYWNlIExpbmUgYWxvbmcgdGhlIGRlZXAgdHJlbmNoIWAsXG4gICAgICB9O1xuICAgIGRlZmF1bHQ6XG4gICAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDb25jZXB0RW50cnksXG4gIEV4cGVkaXRpb25JZCxcbiAgRmluY2hEYXRhLFxuICBHZW5lcmF0aW9uU3RhdHMsXG4gIE1hbGF5U3BlY2llc0RhdGEsXG4gIFNlYXNvbklkLFxuICBTZWVkQnVzaERhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IENPTkNFUFRTLCBnZXRUdXRvcmlhbENvcHksIE1BTEFZX1NQRUNJRVMgfSBmcm9tICcuLi9kYXRhL2N1cnJpY3VsdW0nO1xuXG5leHBvcnQgY2xhc3MgT3ZlcmxheVVJIHtcbiAgcHVibGljIGV2ZW50cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcbiAgcHVibGljIGFjdGl2ZU1vZGFsOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhO1xuICBwcml2YXRlIGJ0bkNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb250aW51ZS1nYW1lJykhO1xuXG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gIHByaXZhdGUgaHVkRXhwTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZXhwZWRpdGlvbi1uYW1lJykhO1xuICBwcml2YXRlIGh1ZFBoYXNlVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1waGFzZS10YWcnKSE7XG4gIHByaXZhdGUgaHVkUHJvZ3Jlc3NUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9ncmVzcy10ZXh0JykhO1xuICBwcml2YXRlIGh1ZFNjb3JlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS12YWwnKSE7XG4gIHByaXZhdGUgYnRuSm91cm5hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tam91cm5hbCcpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuXG4gIHByaXZhdGUgYWN0aW9uRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3Rpb24tZG9jaycpITtcbiAgcHJpdmF0ZSB0dXRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWJhZGdlJykhO1xuICBwcml2YXRlIHR1dFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtdGV4dCcpITtcbiAgcHJpdmF0ZSBidG5UdXREaXNtaXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtZGlzbWlzcycpITtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSE7XG4gIHByaXZhdGUgbW9kYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSE7XG4gIHByaXZhdGUgdG9hc3RCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFyJykhO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmV2ZW50cy5lbWl0KCdzdGFydC1uZXcnKSk7XG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZXZlbnRzLmVtaXQoJ2NvbnRpbnVlLXNhdmVkJykpO1xuICAgIHRoaXMuYnRuSm91cm5hbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZXZlbnRzLmVtaXQoJ29wZW4tam91cm5hbCcpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmV2ZW50cy5lbWl0KCd0b2dnbGUtbXV0ZScpKTtcbiAgICB0aGlzLmJ0blR1dERpc21pc3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnR1dEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2Rpc21pc3MtdHV0b3JpYWwnKTtcbiAgICB9KTtcblxuICAgIC8vIENsaWNraW5nIGJhY2tkcm9wIGNsb3NlcyBub24tY3JpdGljYWwgbW9kYWxzXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5tb2RhbEJhY2tkcm9wICYmIHRoaXMuYWN0aXZlTW9kYWwgIT09ICd2aWN0b3J5Jykge1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDb250aW51ZUF2YWlsYWJsZShhdmFpbGFibGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bkNvbnRpbnVlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFhdmFpbGFibGUpO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXlIdWQoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkKG9wdHM6IHtcbiAgICBleHBlZGl0aW9uOiBFeHBlZGl0aW9uSWQ7XG4gICAgc2Vhc29uOiBTZWFzb25JZDtcbiAgICBnZW5lcmF0aW9uOiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBwcm9ncmVzc0xhYmVsOiBzdHJpbmc7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlVmFsLnRleHRDb250ZW50ID0gU3RyaW5nKG9wdHMuc2NvcmUpO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3NUZXh0LnRleHRDb250ZW50ID0gb3B0cy5wcm9ncmVzc0xhYmVsO1xuXG4gICAgaWYgKG9wdHMuZXhwZWRpdGlvbiA9PT0gJ2dhbGFwYWdvcycpIHtcbiAgICAgIHRoaXMuaHVkRXhwTmFtZS50ZXh0Q29udGVudCA9ICdHYWxhcGFnb3MgSXNsYW5kJztcbiAgICAgIHRoaXMuaHVkUGhhc2VUYWcuY2xhc3NOYW1lID0gJ2h1ZC10YWcgJyArIChcbiAgICAgICAgb3B0cy5zZWFzb24gPT09ICd3ZXQnID8gJ3RhZy13ZXQnIDogb3B0cy5zZWFzb24gPT09ICdkcm91Z2h0JyA/ICd0YWctZHJvdWdodCcgOiAndGFnLXBvc3QnXG4gICAgICApO1xuICAgICAgY29uc3Qgc2Vhc29uTmFtZSA9XG4gICAgICAgIG9wdHMuc2Vhc29uID09PSAnd2V0JyA/ICdXZXQgU2Vhc29uJyA6IG9wdHMuc2Vhc29uID09PSAnZHJvdWdodCcgPyAnU2V2ZXJlIERyb3VnaHQnIDogJ1Bvc3QtRHJvdWdodCc7XG4gICAgICB0aGlzLmh1ZFBoYXNlVGFnLnRleHRDb250ZW50ID0gYCR7c2Vhc29uTmFtZX0gXHUwMEI3IEdlbiAke29wdHMuZ2VuZXJhdGlvbn1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZEV4cE5hbWUudGV4dENvbnRlbnQgPSAnTWFsYXkgQXJjaGlwZWxhZ28nO1xuICAgICAgdGhpcy5odWRQaGFzZVRhZy5jbGFzc05hbWUgPSAnaHVkLXRhZyB0YWctbWFsYXknO1xuICAgICAgdGhpcy5odWRQaGFzZVRhZy50ZXh0Q29udGVudCA9ICdCaW9nZW9ncmFwaHkgU3VydmV5JztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVHV0b3JpYWwoc3RlcDogbnVtYmVyLCBoaWRkZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoaGlkZGVuKSB7XG4gICAgICB0aGlzLnR1dEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgY29weSA9IGdldFR1dG9yaWFsQ29weShzdGVwLCBpc1RvdWNoKTtcbiAgICBpZiAoIWNvcHkpIHtcbiAgICAgIHRoaXMudHV0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnR1dEJhZGdlLnRleHRDb250ZW50ID0gY29weS5iYWRnZTtcbiAgICB0aGlzLnR1dFRleHQudGV4dENvbnRlbnQgPSBjb3B5LnRleHQ7XG4gICAgdGhpcy50dXRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0QWN0aW9uQnV0dG9ucyhidXR0b25zOiB7IGxhYmVsOiBzdHJpbmc7IHN0eWxlPzogc3RyaW5nOyBvbkNsaWNrOiAoKSA9PiB2b2lkIH1bXSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aW9uRG9jay5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGIgb2YgYnV0dG9ucykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBidG4gJHtiLnN0eWxlID8/ICcnfWAudHJpbSgpO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYi5sYWJlbDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGIub25DbGljayk7XG4gICAgICB0aGlzLmFjdGlvbkRvY2suYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhci50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLnRvYXN0QmFyLmNsYXNzTGlzdC5hZGQoJ3Nob3cnKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhci5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgfSwgMzAwMCk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gbnVsbDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5tb2RhbENhcmQuY2xhc3NMaXN0LnJlbW92ZSgnd2lkZScpO1xuICAgIGlmICh0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdtb2RhbC1jbG9zZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbk1vZGFsQ29udGFpbmVyKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdtb2RhbC1vcGVuZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdFBvcHVwKGNvbmNlcHQ6IENvbmNlcHRFbnRyeSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSBgY29uY2VwdF8ke2NvbmNlcHQuaWR9YDtcbiAgICB0aGlzLm1vZGFsQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCd3aWRlJyk7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWV5ZWJyb3dcIj5OYXR1cmFsaXN0IEZpZWxkIEd1aWRlIFx1MDBCNyBOZXcgQ29uY2VwdDwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2NvbmNlcHQudGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPjxzdHJvbmc+SW4gcGxhaW4gd29yZHM6PC9zdHJvbmc+ICR7Y29uY2VwdC5zaG9ydERlZn08L3A+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke2NvbmNlcHQuZXhwbGFuYXRpb259PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cImNhbGxvdXQtYm94XCI+PHN0cm9uZz5SZWFsLVdvcmxkIFNjaWVuY2U6PC9zdHJvbmc+ICR7Y29uY2VwdC5yZWFsV29ybGRUb29sfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0blwiIGlkPVwiYnRuLWNvbmNlcHQtb2tcIiB0eXBlPVwiYnV0dG9uXCI+R290IEl0ISBDb250aW51ZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm9wZW5Nb2RhbENvbnRhaW5lcigpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q2FsaXBlck1vZGFsKGZpbmNoOiBGaW5jaERhdGEsIG9uU2tldGNoOiAobWVhc3VyZWRNbTogbnVtYmVyKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdjYWxpcGVyJztcbiAgICB0aGlzLm1vZGFsQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCd3aWRlJyk7XG4gICAgY29uc3Qgc3ByaXRlVXJsID1cbiAgICAgIGZpbmNoLmNhdGVnb3J5ID09PSAnc2hhbGxvdydcbiAgICAgICAgPyAnYXNzZXRzL3Nwcml0ZXMvZmluY2hfc2hhbGxvdy5wbmcnXG4gICAgICAgIDogZmluY2guY2F0ZWdvcnkgPT09ICdtZWRpdW0nXG4gICAgICAgICAgPyAnYXNzZXRzL3Nwcml0ZXMvZmluY2hfbWVkaXVtLnBuZydcbiAgICAgICAgICA6ICdhc3NldHMvc3ByaXRlcy9maW5jaF9kZWVwLnBuZyc7XG5cbiAgICBjb25zdCBzdGFydFZhbCA9IDcuMDtcbiAgICBjb25zdCB0YXJnZXRNbSA9IGZpbmNoLmJlYWtEZXB0aE1tO1xuICAgIGxldCBjdXJyZW50TW0gPSBmaW5jaC5tZWFzdXJlZCA/IHRhcmdldE1tIDogc3RhcnRWYWw7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZXllYnJvd1wiPkJyYXNzIFZlcm5pZXIgQ2FsaXBlciBcdTAwQjcgJHtmaW5jaC5uYW1lfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5NZWFzdXJlICZhbXA7IFNrZXRjaCBCZWFrIERlcHRoPC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICBTbGlkZSB0aGUgYnJhc3MgY2FsaXBlciBqYXdzIHRvIG1hdGNoIHRoZSBmaW5jaCdzIGJlYWsgZGVwdGggKCR7dGFyZ2V0TW0udG9GaXhlZCgxKX0gbW0pLCBvciB0YXAgPHN0cm9uZz5RdWljay1BbGlnbjwvc3Ryb25nPiwgdGhlbiBza2V0Y2ggaXQgaW50byB5b3VyIEZpZWxkIEpvdXJuYWwuXG4gICAgICA8L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwic3BlY2ltZW4tc3RhZ2VcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNwZWNpbWVuLXByZXZpZXctd3JhcFwiPlxuICAgICAgICAgIDxpbWcgc3JjPVwiJHtzcHJpdGVVcmx9XCIgYWx0PVwiJHtmaW5jaC5uYW1lfVwiIC8+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhbGlwZXItb3ZlcmxheVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhbGlwZXItamF3XCI+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FsaXBlci1nYXBcIiBpZD1cImNhbGlwZXItZ2FwLWJhclwiIHN0eWxlPVwiaGVpZ2h0OiAke01hdGgucm91bmQoY3VycmVudE1tICogMi44KX1weFwiPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhbGlwZXItamF3XCI+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FsaXBlci1zbGlkZXItcm93XCI+XG4gICAgICAgICAgPGlucHV0IHR5cGU9XCJyYW5nZVwiIGlkPVwiY2FsaXBlci1yYW5nZVwiIG1pbj1cIjcuMFwiIG1heD1cIjEzLjVcIiBzdGVwPVwiMC4xXCIgdmFsdWU9XCIke2N1cnJlbnRNbS50b0ZpeGVkKDEpfVwiIC8+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhbGlwZXItcmVhZG91dFwiIGlkPVwiY2FsaXBlci1yZWFkb3V0XCI+JHtjdXJyZW50TW0udG9GaXhlZCgxKX0gbW08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgaWQ9XCJjYWxpcGVyLWZlZWRiYWNrXCIgc3R5bGU9XCJmb250LXNpemU6MTMuNXB4OyBjb2xvcjojNWE0NDMxOyBtYXJnaW4tdG9wOjZweDtcIj5cbiAgICAgICAgICBUYXJnZXQgYmVhayBkZXB0aDogPHN0cm9uZz4ke3RhcmdldE1tLnRvRml4ZWQoMSl9IG1tPC9zdHJvbmc+ICgke2ZpbmNoLmNhdGVnb3J5LnRvVXBwZXJDYXNlKCl9IGJlYWspXG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi1jYWxpcGVyLWNhbmNlbFwiIHR5cGU9XCJidXR0b25cIj5DbG9zZTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi1jYWxpcGVyLWFsaWduXCIgdHlwZT1cImJ1dHRvblwiPlF1aWNrLUFsaWduPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNhZ2VcIiBpZD1cImJ0bi1jYWxpcGVyLXNrZXRjaFwiIHR5cGU9XCJidXR0b25cIj5Ta2V0Y2ggaW4gSm91cm5hbDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMub3Blbk1vZGFsQ29udGFpbmVyKCk7XG5cbiAgICBjb25zdCBzbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsaXBlci1yYW5nZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgY29uc3QgcmVhZG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWxpcGVyLXJlYWRvdXQnKSE7XG4gICAgY29uc3QgZ2FwQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbGlwZXItZ2FwLWJhcicpITtcbiAgICBjb25zdCBmZWVkYmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWxpcGVyLWZlZWRiYWNrJykhO1xuXG4gICAgY29uc3Qgc3luY1NsaWRlciA9ICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgY3VycmVudE1tID0gdmFsO1xuICAgICAgc2xpZGVyLnZhbHVlID0gdmFsLnRvRml4ZWQoMSk7XG4gICAgICByZWFkb3V0LnRleHRDb250ZW50ID0gYCR7dmFsLnRvRml4ZWQoMSl9IG1tYDtcbiAgICAgIGdhcEJhci5zdHlsZS5oZWlnaHQgPSBgJHtNYXRoLnJvdW5kKHZhbCAqIDIuOCl9cHhgO1xuICAgICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHZhbCAtIHRhcmdldE1tKTtcbiAgICAgIGlmIChkaWZmIDw9IDAuNCkge1xuICAgICAgICBmZWVkYmFjay5pbm5lckhUTUwgPSBgPHN0cm9uZyBzdHlsZT1cImNvbG9yOiMyMjU0MzM7XCI+XHUyNzEzIENhbGlwZXIgYWxpZ25lZCEgKCR7dGFyZ2V0TW0udG9GaXhlZCgxKX0gbW0gXHUyMDE0ICR7ZmluY2guY2F0ZWdvcnl9IGJlYWspPC9zdHJvbmc+YDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGZlZWRiYWNrLmlubmVySFRNTCA9IGBBZGp1c3QgY2xvc2VyIHRvIDxzdHJvbmc+JHt0YXJnZXRNbS50b0ZpeGVkKDEpfSBtbTwvc3Ryb25nPiAob2ZmIGJ5ICR7ZGlmZi50b0ZpeGVkKDEpfSBtbSlgO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBzbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBzeW5jU2xpZGVyKHBhcnNlRmxvYXQoc2xpZGVyLnZhbHVlKSk7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdjYWxpcGVyLXRpY2snKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2FsaXBlci1hbGlnbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHN5bmNTbGlkZXIodGFyZ2V0TW0pO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnY2FsaXBlci10aWNrJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhbGlwZXItY2FuY2VsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYWxpcGVyLXNrZXRjaCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIC8vIFNuYXAgY2xlYW5seSBpZiBjbG9zZSwgb3IgYWNjZXB0IG1lYXN1cmVtZW50XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIG9uU2tldGNoKHRhcmdldE1tKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93QnVzaE1vZGFsKGJ1c2g6IFNlZWRCdXNoRGF0YSwgb25Mb2c6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2J1c2gnO1xuICAgIHRoaXMubW9kYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ3dpZGUnKTtcbiAgICBjb25zdCBzcHJpdGVVcmwgPSBidXNoLnR5cGUgPT09ICdzb2Z0JyA/ICdhc3NldHMvc3ByaXRlcy9idXNoX3NvZnQucG5nJyA6ICdhc3NldHMvc3ByaXRlcy9idXNoX2hhcmQucG5nJztcbiAgICBjb25zdCBkZXNjID0gYnVzaC53aXRoZXJlZFxuICAgICAgPyAnVGhpcyBtZWFkb3cgc2hydWIgaGFzIGRyaWVkIG91dCBkdXJpbmcgdGhlIHNldmVyZSBkcm91Z2h0ISBJdHMgc21hbGwsIHNvZnQgc2VlZHMgYXJlIGdvbmUgXHUyMDE0IGxlYXZpbmcgc2hhbGxvdy1iZWFrZWQgZmluY2hlcyB3aXRob3V0IHRoZWlyIHVzdWFsIGZvb2QuJ1xuICAgICAgOiBidXNoLnR5cGUgPT09ICdzb2Z0J1xuICAgICAgICA/ICdQcm9kdWNlcyBhYnVuZGFudCB0aW55LCBzb2Z0LXNoZWxsZWQgc2VlZHMgKG9ubHkgMi41IE5ld3RvbnMgdG8gY3JhY2spLiBFYXN5IGZvciBzaGFsbG93LSBhbmQgbWVkaXVtLWJlYWtlZCBmaW5jaGVzIHRvIGVhdCBkdXJpbmcgd2V0IHNlYXNvbnMhJ1xuICAgICAgICA6ICdQcm9kdWNlcyBsYXJnZSwgd29vZHksIGhhcmQtc2hlbGxlZCBudXRzICgxNC41IE5ld3RvbnMgdG8gY3JhY2spLiBTdXJ2aXZlcyBzZXZlcmUgZHJvdWdodHMsIGdpdmluZyBkZWVwLWJlYWtlZCBmaW5jaGVzIGEgaHVnZSBzdXJ2aXZhbCBhZHZhbnRhZ2UhJztcblxuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+Qm90YW5pY2FsIFNlZWQgTG9nPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7YnVzaC5sYWJlbH08L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cInNwZWNpbWVuLXN0YWdlXCI+XG4gICAgICAgIDxpbWcgc3JjPVwiJHtzcHJpdGVVcmx9XCIgYWx0PVwiJHtidXNoLmxhYmVsfVwiIHN0eWxlPVwibWF4LWhlaWdodDoxMTVweDsgb2JqZWN0LWZpdDpjb250YWluOyAke2J1c2gud2l0aGVyZWQgPyAnZmlsdGVyOiBzZXBpYSgwLjYpIG9wYWNpdHkoMC43NSk7JyA6ICcnfVwiIC8+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjhweDsgZm9udC13ZWlnaHQ6NzAwO1wiPlxuICAgICAgICAgIFNoZWxsIEhhcmRuZXNzOiAke2J1c2gud2l0aGVyZWQgPyAnV2l0aGVyZWQgKFVuYXZhaWxhYmxlKScgOiBgJHtidXNoLmhhcmRuZXNzTi50b0ZpeGVkKDEpfSBOZXd0b25zYH1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7ZGVzY308L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zYWdlXCIgaWQ9XCJidG4tYnVzaC1sb2dcIiB0eXBlPVwiYnV0dG9uXCI+UmVjb3JkIGluIEZpZWxkIEpvdXJuYWw8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5vcGVuTW9kYWxDb250YWluZXIoKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJ1c2gtbG9nJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICBvbkxvZygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dGYXVuYU1vZGFsKHNwZWNpZXM6IE1hbGF5U3BlY2llc0RhdGEsIG9uQ2xhc3NpZnk6IChjb3JyZWN0OiBib29sZWFuKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdmYXVuYSc7XG4gICAgdGhpcy5tb2RhbENhcmQuY2xhc3NMaXN0LnJlbW92ZSgnd2lkZScpO1xuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+JHtzcGVjaWVzLmlzbGFuZE5hbWV9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7c3BlY2llcy5uYW1lfTwvaDI+XG4gICAgICA8ZGl2IGNsYXNzPVwic3BlY2ltZW4tc3RhZ2VcIj5cbiAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy8ke3NwZWNpZXMuc3ByaXRlS2V5fS5wbmdcIiBhbHQ9XCIke3NwZWNpZXMubmFtZX1cIiBzdHlsZT1cIm1heC1oZWlnaHQ6MTMwcHg7IG9iamVjdC1maXQ6Y29udGFpbjtcIiAvPlxuICAgICAgPC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj48c3Ryb25nPkZpZWxkIENsdWU6PC9zdHJvbmc+ICR7c3BlY2llcy5jbHVlfTwvcD5cbiAgICAgIDxkaXYgaWQ9XCJmYXVuYS1mZWVkYmFja1wiIGNsYXNzPVwiY2FsbG91dC1ib3ggaGlkZGVuXCI+PC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIiBpZD1cImZhdW5hLXByb21wdFwiIHN0eWxlPVwiZm9udC13ZWlnaHQ6NzAwO1wiPldoaWNoIGJpb2dlb2dyYXBoaWNhbCByZWdpb24gZG9lcyB0aGlzIHNwZWNpZXMgYmVsb25nIHRvPzwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCIgaWQ9XCJmYXVuYS1jaG9pY2VzXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNlY29uZGFyeVwiIGlkPVwiYnRuLXJlYWxtLWFzaWFuXCIgdHlwZT1cImJ1dHRvblwiPkFzaWFuIEZhdW5hIChXZXN0KTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi1yZWFsbS1hdXN0cmFsaWFuXCIgdHlwZT1cImJ1dHRvblwiPkF1c3RyYWxpYW4gRmF1bmEgKEVhc3QpPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMub3Blbk1vZGFsQ29udGFpbmVyKCk7XG5cbiAgICBjb25zdCBoYW5kbGVDaG9pY2UgPSAoY2hvaWNlOiAnYXNpYW4nIHwgJ2F1c3RyYWxpYW4nKSA9PiB7XG4gICAgICBjb25zdCBjb3JyZWN0ID0gY2hvaWNlID09PSBzcGVjaWVzLnJlYWxtO1xuICAgICAgY29uc3QgZmIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmF1bmEtZmVlZGJhY2snKSE7XG4gICAgICBjb25zdCBjaG9pY2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZhdW5hLWNob2ljZXMnKSE7XG4gICAgICBjb25zdCBwcm9tcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmF1bmEtcHJvbXB0JykhO1xuICAgICAgZmIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBpZiAoY29ycmVjdCkge1xuICAgICAgICBmYi5pbm5lckhUTUwgPSBgPHN0cm9uZyBzdHlsZT1cImNvbG9yOiMyMjU0MzM7XCI+XHUyNzEzIFNwb3Qgb24hPC9zdHJvbmc+ICR7c3BlY2llcy5mYWN0fWA7XG4gICAgICAgIHByb21wdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgY2hvaWNlcy5pbm5lckhUTUwgPSBgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2FnZVwiIGlkPVwiYnRuLWZhdW5hLWRvbmVcIiB0eXBlPVwiYnV0dG9uXCI+U2tldGNoICZhbXA7IExvZyBTcGVjaWVzPC9idXR0b24+YDtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mYXVuYS1kb25lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgIG9uQ2xhc3NpZnkodHJ1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZmIuaW5uZXJIVE1MID0gYDxzdHJvbmcgc3R5bGU9XCJjb2xvcjojOGMyZDE5O1wiPk5vdCBxdWl0ZSE8L3N0cm9uZz4gUmUtcmVhZCB0aGUgZmllbGQgY2x1ZSBhbmQgY2hlY2sgd2hpY2ggc2lkZSBvZiB0aGUgZGVlcC1vY2VhbiB0cmVuY2ggdGhpcyBpc2xhbmQgc2l0cyBvbi4gVHJ5IHRoZSBvdGhlciByZWdpb24hYDtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWFsbS1hc2lhbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGhhbmRsZUNob2ljZSgnYXNpYW4nKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWFsbS1hdXN0cmFsaWFuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gaGFuZGxlQ2hvaWNlKCdhdXN0cmFsaWFuJykpO1xuICB9XG5cbiAgcHVibGljIHNob3dKb3VybmFsTW9kYWwob3B0czoge1xuICAgIGdlbmVyYXRpb25IaXN0b3J5OiBHZW5lcmF0aW9uU3RhdHNbXTtcbiAgICBvYnNlcnZlZFNwZWNpZXNJZHM6IHN0cmluZ1tdO1xuICAgIHVubG9ja2VkQ29uY2VwdHM6IHN0cmluZ1tdO1xuICAgIGNhblZlcmlmeUV2b2x1dGlvbjogYm9vbGVhbjtcbiAgICBnYWxhcGFnb3NDb21wbGV0ZWQ6IGJvb2xlYW47XG4gICAgb25WZXJpZnlFdm9sdXRpb246ICgpID0+IHZvaWQ7XG4gICAgb25TYWlsVG9NYWxheTogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnam91cm5hbCc7XG4gICAgdGhpcy5tb2RhbENhcmQuY2xhc3NMaXN0LmFkZCgnd2lkZScpO1xuXG4gICAgbGV0IGFjdGl2ZVRhYjogJ2dyYXBoJyB8ICdtYWxheScgfCAnZ2xvc3NhcnknID0gJ2dyYXBoJztcblxuICAgIGNvbnN0IHJlbmRlclRhYiA9ICgpID0+IHtcbiAgICAgIGNvbnN0IGdlbjEgPSBvcHRzLmdlbmVyYXRpb25IaXN0b3J5LmZpbmQoKGcpID0+IGcuZ2VuZXJhdGlvbiA9PT0gMSk7XG4gICAgICBjb25zdCBnZW4yID0gb3B0cy5nZW5lcmF0aW9uSGlzdG9yeS5maW5kKChnKSA9PiBnLmdlbmVyYXRpb24gPT09IDIpO1xuICAgICAgY29uc3QgZ2VuMyA9IG9wdHMuZ2VuZXJhdGlvbkhpc3RvcnkuZmluZCgoZykgPT4gZy5nZW5lcmF0aW9uID09PSAzKTtcblxuICAgICAgY29uc3QgYmFySGVpZ2h0ID0gKG1tOiBudW1iZXIgfCB1bmRlZmluZWQpID0+IHtcbiAgICAgICAgaWYgKCFtbSkgcmV0dXJuIDEwO1xuICAgICAgICByZXR1cm4gTWF0aC5tYXgoMTgsIE1hdGgubWluKDEyMCwgTWF0aC5yb3VuZCgoKG1tIC0gNi41KSAvIDcuMikgKiAxMTUpKSk7XG4gICAgICB9O1xuXG4gICAgICBsZXQgYm9keUh0bWwgPSAnJztcbiAgICAgIGlmIChhY3RpdmVUYWIgPT09ICdncmFwaCcpIHtcbiAgICAgICAgYm9keUh0bWwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdyYXBoLWJveFwiPlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtd2VpZ2h0OjcwMDsgbWFyZ2luLWJvdHRvbTo2cHg7XCI+QXZlcmFnZSBGaW5jaCBCZWFrIERlcHRoIEFjcm9zcyBHZW5lcmF0aW9ucyAobW0pPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3JhcGgtYmFyc1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3JhcGgtY29sXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdyYXBoLXZhbFwiPiR7Z2VuMSA/IGdlbjEubWVhbkJlYWtEZXB0aC50b0ZpeGVkKDEpICsgJyBtbScgOiAnXHUyMDE0J308L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3JhcGgtYmFyXCIgc3R5bGU9XCJoZWlnaHQ6JHtiYXJIZWlnaHQoZ2VuMT8ubWVhbkJlYWtEZXB0aCl9cHg7IGJhY2tncm91bmQ6Izc2YTg4MjtcIj48L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3JhcGgtbGJsXCI+R2VuIDE8YnIvPldldCBTZWFzb248L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJncmFwaC1jb2xcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3JhcGgtdmFsXCI+JHtnZW4yID8gZ2VuMi5tZWFuQmVha0RlcHRoLnRvRml4ZWQoMSkgKyAnIG1tJyA6ICdcdTIwMTQnfTwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJncmFwaC1iYXJcIiBzdHlsZT1cImhlaWdodDoke2JhckhlaWdodChnZW4yPy5tZWFuQmVha0RlcHRoKX1weDsgYmFja2dyb3VuZDojZDY4ZDQzO1wiPjwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJncmFwaC1sYmxcIj5HZW4gMjxici8+RHJvdWdodDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdyYXBoLWNvbFwiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJncmFwaC12YWxcIj4ke2dlbjMgPyBnZW4zLm1lYW5CZWFrRGVwdGgudG9GaXhlZCgxKSArICcgbW0nIDogJ1x1MjAxNCd9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdyYXBoLWJhclwiIHN0eWxlPVwiaGVpZ2h0OiR7YmFySGVpZ2h0KGdlbjM/Lm1lYW5CZWFrRGVwdGgpfXB4OyBiYWNrZ3JvdW5kOiM1MzdhOWM7XCI+PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdyYXBoLWxibFwiPkdlbiAzPGJyLz5PZmZzcHJpbmc8L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FsbG91dC1ib3hcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+TmF0dXJhbCBTZWxlY3Rpb24gRm9ybXVsYTo8L3N0cm9uZz48YnIvPlxuICAgICAgICAgICAgVHJhaXQgPHN0cm9uZz5WYXJpYXRpb248L3N0cm9uZz4gKHNoYWxsb3cgJmFtcDsgZGVlcCBiZWFrcykgKyA8c3Ryb25nPlNlbGVjdGlvbjwvc3Ryb25nPiAoZHJvdWdodCBoYXJkIHNlZWRzKSArIDxzdHJvbmc+SGVyaXRhYmlsaXR5PC9zdHJvbmc+IChwYXNzZWQgdG8gY2hpY2tzKSA9IDxzdHJvbmc+RGVzY2VudCB3aXRoIE1vZGlmaWNhdGlvbjwvc3Ryb25nPiFcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgb3B0cy5jYW5WZXJpZnlFdm9sdXRpb24gJiYgIW9wdHMuZ2FsYXBhZ29zQ29tcGxldGVkXG4gICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNhZ2VcIiBpZD1cImJ0bi12ZXJpZnktZXZvXCIgdHlwZT1cImJ1dHRvblwiIHN0eWxlPVwid2lkdGg6MTAwJTtcIj5WZXJpZnkgTmF0dXJhbCBTZWxlY3Rpb24gJmFtcDsgVW5sb2NrIE1hbGF5IFZveWFnZTwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiBvcHRzLmdhbGFwYWdvc0NvbXBsZXRlZFxuICAgICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG5cIiBpZD1cImJ0bi1zYWlsLW1hbGF5XCIgdHlwZT1cImJ1dHRvblwiIHN0eWxlPVwid2lkdGg6MTAwJTtcIj5TYWlsIHRvIE1hbGF5IEFyY2hpcGVsYWdvPC9idXR0b24+YFxuICAgICAgICAgICAgICAgIDogYDxwIHN0eWxlPVwiZm9udC1zaXplOjEzLjVweDsgY29sb3I6IzVhNDQzMTsgbWFyZ2luOjA7XCI+TWVhc3VyZSBmaW5jaGVzIGFjcm9zcyBhbGwgMyBnZW5lcmF0aW9ucyAoV2V0IFx1MjE5MiBEcm91Z2h0IFx1MjE5MiBQb3N0LURyb3VnaHQpIHRvIHZlcmlmeSBOYXR1cmFsIFNlbGVjdGlvbi48L3A+YFxuICAgICAgICAgIH1cbiAgICAgICAgYDtcbiAgICAgIH0gZWxzZSBpZiAoYWN0aXZlVGFiID09PSAnbWFsYXknKSB7XG4gICAgICAgIGNvbnN0IGFzaWFuID0gTUFMQVlfU1BFQ0lFUy5maWx0ZXIoKHMpID0+IHMucmVhbG0gPT09ICdhc2lhbicpO1xuICAgICAgICBjb25zdCBhdXMgPSBNQUxBWV9TUEVDSUVTLmZpbHRlcigocykgPT4gcy5yZWFsbSA9PT0gJ2F1c3RyYWxpYW4nKTtcbiAgICAgICAgY29uc3QgcmVuZGVyTGlzdCA9IChsaXN0OiB0eXBlb2YgYXNpYW4pID0+XG4gICAgICAgICAgbGlzdFxuICAgICAgICAgICAgLm1hcCgoc3ApID0+IHtcbiAgICAgICAgICAgICAgY29uc3Qgc2VlbiA9IG9wdHMub2JzZXJ2ZWRTcGVjaWVzSWRzLmluY2x1ZGVzKHNwLmlkKTtcbiAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibGVkZ2VyLWl0ZW1cIiBzdHlsZT1cIm9wYWNpdHk6JHtzZWVuID8gMSA6IDAuNX07XCI+XG4gICAgICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzLyR7c3Auc3ByaXRlS2V5fS5wbmdcIiBhbHQ9XCIke3NwLm5hbWV9XCIgLz5cbiAgICAgICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgICAgIDxzdHJvbmc+JHtzZWVuID8gc3AubmFtZSA6ICdVbmRpc2NvdmVyZWQgU3BlY2llcyd9PC9zdHJvbmc+PGJyLz5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTIuNXB4OyBjb2xvcjojNWE0NDMxO1wiPiR7c3AuaXNsYW5kTmFtZX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgYDtcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuam9pbignJyk7XG4gICAgICAgIGJvZHlIdG1sID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItZ3JpZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1jb2xcIj5cbiAgICAgICAgICAgICAgPGg0Pldlc3QgXHUwMEI3IEFzaWFuIEZhdW5hPC9oND5cbiAgICAgICAgICAgICAgJHtyZW5kZXJMaXN0KGFzaWFuKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1jb2xcIj5cbiAgICAgICAgICAgICAgPGg0PkVhc3QgXHUwMEI3IEF1c3RyYWxpYW4gRmF1bmE8L2g0PlxuICAgICAgICAgICAgICAke3JlbmRlckxpc3QoYXVzKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qga2V5cyA9IG9wdHMudW5sb2NrZWRDb25jZXB0cy5sZW5ndGggPiAwID8gb3B0cy51bmxvY2tlZENvbmNlcHRzIDogWyd2YXJpYXRpb24nXTtcbiAgICAgICAgYm9keUh0bWwgPSBrZXlzXG4gICAgICAgICAgLm1hcCgoaykgPT4ge1xuICAgICAgICAgICAgY29uc3QgYyA9IENPTkNFUFRTW2tdO1xuICAgICAgICAgICAgaWYgKCFjKSByZXR1cm4gJyc7XG4gICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgICAgICAgIDxoND4ke2MudGl0bGV9PC9oND5cbiAgICAgICAgICAgICAgICA8cD48c3Ryb25nPiR7Yy5zaG9ydERlZn08L3N0cm9uZz4gJHtjLmV4cGxhbmF0aW9ufTwvcD5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICBgO1xuICAgICAgICAgIH0pXG4gICAgICAgICAgLmpvaW4oJycpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+TmF0dXJhbGlzdCBGaWVsZCBKb3VybmFsPC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+RXhwZWRpdGlvbiBSZWNvcmRzICZhbXA7IERhdGE8L2gyPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGFiLXJvd1wiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0YWItYnRuICR7YWN0aXZlVGFiID09PSAnZ3JhcGgnID8gJ2FjdGl2ZScgOiAnJ31cIiBpZD1cInRhYi1ncmFwaFwiIHR5cGU9XCJidXR0b25cIj5GaW5jaCBHcmFwaDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0YWItYnRuICR7YWN0aXZlVGFiID09PSAnbWFsYXknID8gJ2FjdGl2ZScgOiAnJ31cIiBpZD1cInRhYi1tYWxheVwiIHR5cGU9XCJidXR0b25cIj5NYWxheSBMZWRnZXI8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGFiLWJ0biAke2FjdGl2ZVRhYiA9PT0gJ2dsb3NzYXJ5JyA/ICdhY3RpdmUnIDogJyd9XCIgaWQ9XCJ0YWItZ2xvc3NhcnlcIiB0eXBlPVwiYnV0dG9uXCI+R2xvc3NhcnkgKCR7b3B0cy51bmxvY2tlZENvbmNlcHRzLmxlbmd0aH0pPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2PiR7Ym9keUh0bWx9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tam91cm5hbC1jbG9zZVwiIHR5cGU9XCJidXR0b25cIj5DbG9zZSBKb3VybmFsPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcblxuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1ncmFwaCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgYWN0aXZlVGFiID0gJ2dyYXBoJzsgcmVuZGVyVGFiKCk7IH0pO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1tYWxheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgYWN0aXZlVGFiID0gJ21hbGF5JzsgcmVuZGVyVGFiKCk7IH0pO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgYWN0aXZlVGFiID0gJ2dsb3NzYXJ5JzsgcmVuZGVyVGFiKCk7IH0pO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1qb3VybmFsLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkpO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12ZXJpZnktZXZvJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgb3B0cy5vblZlcmlmeUV2b2x1dGlvbigpO1xuICAgICAgfSk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNhaWwtbWFsYXknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICBvcHRzLm9uU2FpbFRvTWFsYXkoKTtcbiAgICAgIH0pO1xuICAgIH07XG5cbiAgICByZW5kZXJUYWIoKTtcbiAgICB0aGlzLm9wZW5Nb2RhbENvbnRhaW5lcigpO1xuICB9XG5cbiAgcHVibGljIHNob3dWaWN0b3J5TW9ub2dyYXBoKG9wdHM6IHtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGdlbjFNZWFuOiBudW1iZXI7XG4gICAgZ2VuM01lYW46IG51bWJlcjtcbiAgICBzcGVjaWVzQ291bnQ6IG51bWJlcjtcbiAgICBvblBsYXlBZ2FpbjogKCkgPT4gdm9pZDtcbiAgICBvbkV4cGxvcmVGcmVlbHk6ICgpID0+IHZvaWQ7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ3ZpY3RvcnknO1xuICAgIHRoaXMubW9kYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ3dpZGUnKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZXllYnJvd1wiPkV4cGVkaXRpb24gQ29tcGxldGUgXHUwMEI3IFJveWFsIFNvY2lldHkgTW9ub2dyYXBoPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPklzbGFuZHMgb2YgU2VsZWN0aW9uIE1hc3RlcmVkITwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgQ29uZ3JhdHVsYXRpb25zLCBGaWVsZCBOYXR1cmFsaXN0ISBZb3UgcHJvdmVkIGJvdGggcGlsbGFycyBvZiBldm9sdXRpb25hcnkgYmlvZ2VvZ3JhcGh5IHRocm91Z2ggZGlyZWN0IG1lYXN1cmVtZW50IGFuZCBtYXBwaW5nOlxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cImNhbGxvdXQtYm94XCI+XG4gICAgICAgIDxzdHJvbmc+MS4gR2FsYXBhZ29zIE5hdHVyYWwgU2VsZWN0aW9uOjwvc3Ryb25nPiBBdmVyYWdlIGZpbmNoIGJlYWsgZGVwdGggc2hpZnRlZCBmcm9tXG4gICAgICAgIDxzdHJvbmc+JHtvcHRzLmdlbjFNZWFuLnRvRml4ZWQoMSl9IG1tPC9zdHJvbmc+IChXZXQgU2Vhc29uKSB0b1xuICAgICAgICA8c3Ryb25nPiR7b3B0cy5nZW4zTWVhbi50b0ZpeGVkKDEpfSBtbTwvc3Ryb25nPiAoUG9zdC1Ecm91Z2h0IE9mZnNwcmluZykgYXMgaGFyZCBzZWVkcyBmYXZvcmVkIGRlZXBlciBiZWFrcy48YnIvPjxici8+XG4gICAgICAgIDxzdHJvbmc+Mi4gVGhlIFdhbGxhY2UgTGluZTo8L3N0cm9uZz4gWW91IGxvZ2dlZCA8c3Ryb25nPiR7b3B0cy5zcGVjaWVzQ291bnR9LzY8L3N0cm9uZz4gZGlzdGluY3QgQXNpYW4gJmFtcDsgQXVzdHJhbGlhbiBzcGVjaWVzIGFuZCBpbmtlZCB0aGUgV2FsbGFjZSBMaW5lIGFsb25nIHRoZSBkZWVwLW9jZWFuIHRyZW5jaCB0aGF0IGtlcHQgdGhlbSBldm9sdmluZyBhcGFydCFcbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cInRleHQtYWxpZ246Y2VudGVyOyBmb250LXNpemU6MjBweDsgZm9udC13ZWlnaHQ6NzAwOyBtYXJnaW46MTBweCAwO1wiPlxuICAgICAgICBGaW5hbCBOYXR1cmFsaXN0IFNjb3JlOiAke29wdHMuc2NvcmV9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCIgc3R5bGU9XCJqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi12aWN0b3J5LWV4cGxvcmVcIiB0eXBlPVwiYnV0dG9uXCI+RXhwbG9yZSBBcmNoaXBlbGFnbzwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuXCIgaWQ9XCJidG4tdmljdG9yeS1yZXBsYXlcIiB0eXBlPVwiYnV0dG9uXCI+TmV3IEV4cGVkaXRpb248L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5vcGVuTW9kYWxDb250YWluZXIoKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZpY3RvcnktcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICBvcHRzLm9uUGxheUFnYWluKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LWV4cGxvcmUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIG9wdHMub25FeHBsb3JlRnJlZWx5KCk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBOYXR1cmFsaXN0QXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2lzbGFuZHNfb2Zfc2VsZWN0aW9uX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogODAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fZXhwZWRpdGlvbi5tcDMnLFxuICAgICAgY2FsaXBlcjogJ2Fzc2V0cy9hdWRpby9zZnhfY2FsaXBlci53YXYnLFxuICAgICAgc2tldGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9za2V0Y2gud2F2JyxcbiAgICAgIGNoaXJwOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGlycC53YXYnLFxuICAgICAgY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2NoaW1lLndhdicsXG4gICAgICBzZWFzb246ICdhc3NldHMvYXVkaW8vc2Z4X3NlYXNvbi53YXYnLFxuICAgICAgd2F2ZTogJ2Fzc2V0cy9hdWRpby9zZnhfd2F2ZS53YXYnLFxuICAgICAgZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfZmFuZmFyZS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUNhbGlwZXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjYWxpcGVyJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2tldGNoKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2tldGNoJywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wNiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2hpcnAoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjaGlycCcsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMTQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hpbWUnLCB7IHZvbHVtZTogMC42IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTZWFzb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZWFzb24nLCB7IHZvbHVtZTogMC43IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXZlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2F2ZScsIHsgdm9sdW1lOiAwLjQ1LCBtaW5HYXBNczogNDUwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlGYW5mYXJlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZmFuZmFyZScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIGRlbGV0ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYXZlU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2lzbGFuZHNfc2VsZWN0aW9uX3J1bl92MSc7XG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdpc2xhbmRzX3NlbGVjdGlvbl9oaWdoX3Njb3JlJztcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRTYXZlKCk6IFNhdmVTdGF0ZSB7XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBleHBlZGl0aW9uOiAnZ2FsYXBhZ29zJyxcbiAgICBzZWFzb246ICd3ZXQnLFxuICAgIGdlbmVyYXRpb246IDEsXG4gICAgc2NvcmU6IDAsXG4gICAgaGlnaFNjb3JlOiAwLFxuICAgIHVubG9ja2VkQ29uY2VwdHM6IFtdLFxuICAgIGdlbmVyYXRpb25IaXN0b3J5OiBbXSxcbiAgICBnYWxhcGFnb3NDb21wbGV0ZWQ6IGZhbHNlLFxuICAgIG1hbGF5Q29tcGxldGVkOiBmYWxzZSxcbiAgICB3YWxsYWNlTGluZVBsb3R0ZWQ6IGZhbHNlLFxuICAgIG9ic2VydmVkU3BlY2llc0lkczogW10sXG4gICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgIHR1dG9yaWFsSGlkZGVuOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRFeHBlZGl0aW9uU2F2ZSgpOiBQcm9taXNlPHsgaGFzU2F2ZTogYm9vbGVhbjsgc3RhdGU6IFNhdmVTdGF0ZSB9PiB7XG4gIGNvbnN0IGRlZmF1bHRzID0gY3JlYXRlRGVmYXVsdFNhdmUoKTtcbiAgY29uc3QgW3JhdywgaGlnaFNjb3JlXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICBsb2FkU3RhdGU8UGFydGlhbDxTYXZlU3RhdGU+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpLFxuICAgIGxvYWRTdGF0ZTxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKSxcbiAgXSk7XG5cbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4ge1xuICAgICAgaGFzU2F2ZTogZmFsc2UsXG4gICAgICBzdGF0ZTogeyAuLi5kZWZhdWx0cywgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoaGlnaFNjb3JlKSA/IGhpZ2hTY29yZSA6IDAgfSxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgaHlkcmF0ZWQ6IFNhdmVTdGF0ZSA9IHtcbiAgICAuLi5kZWZhdWx0cyxcbiAgICAuLi5yYXcsXG4gICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gKHJhdy5zY29yZSBhcyBudW1iZXIpIDogMCxcbiAgICBoaWdoU2NvcmU6IE1hdGgubWF4KFxuICAgICAgTnVtYmVyLmlzRmluaXRlKGhpZ2hTY29yZSkgPyBoaWdoU2NvcmUgOiAwLFxuICAgICAgTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gKHJhdy5oaWdoU2NvcmUgYXMgbnVtYmVyKSA6IDAsXG4gICAgKSxcbiAgICBnZW5lcmF0aW9uOiBOdW1iZXIuaXNGaW5pdGUocmF3LmdlbmVyYXRpb24pID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oMywgcmF3LmdlbmVyYXRpb24gYXMgbnVtYmVyKSkgOiAxLFxuICAgIHR1dG9yaWFsU3RlcDogTnVtYmVyLmlzRmluaXRlKHJhdy50dXRvcmlhbFN0ZXApID8gKHJhdy50dXRvcmlhbFN0ZXAgYXMgbnVtYmVyKSA6IDAsXG4gICAgdW5sb2NrZWRDb25jZXB0czogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRDb25jZXB0cykgPyByYXcudW5sb2NrZWRDb25jZXB0cyA6IFtdLFxuICAgIGdlbmVyYXRpb25IaXN0b3J5OiBBcnJheS5pc0FycmF5KHJhdy5nZW5lcmF0aW9uSGlzdG9yeSkgPyByYXcuZ2VuZXJhdGlvbkhpc3RvcnkgOiBbXSxcbiAgICBvYnNlcnZlZFNwZWNpZXNJZHM6IEFycmF5LmlzQXJyYXkocmF3Lm9ic2VydmVkU3BlY2llc0lkcykgPyByYXcub2JzZXJ2ZWRTcGVjaWVzSWRzIDogW10sXG4gIH07XG5cbiAgY29uc3QgaGFzUHJvZ3Jlc3MgPVxuICAgIGh5ZHJhdGVkLnNjb3JlID4gMCB8fFxuICAgIGh5ZHJhdGVkLmdlbmVyYXRpb24gPiAxIHx8XG4gICAgaHlkcmF0ZWQuZXhwZWRpdGlvbiA9PT0gJ21hbGF5JyB8fFxuICAgIGh5ZHJhdGVkLm9ic2VydmVkU3BlY2llc0lkcy5sZW5ndGggPiAwO1xuXG4gIHJldHVybiB7IGhhc1NhdmU6IGhhc1Byb2dyZXNzLCBzdGF0ZTogaHlkcmF0ZWQgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RFeHBlZGl0aW9uU2F2ZShzdGF0ZTogU2F2ZVN0YXRlKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGJlc3QgPSBNYXRoLm1heChzdGF0ZS5oaWdoU2NvcmUsIHN0YXRlLnNjb3JlKTtcbiAgc3RhdGUuaGlnaFNjb3JlID0gYmVzdDtcbiAgYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwgc3RhdGUpLFxuICAgIHNhdmVTdGF0ZShISUdIX1NDT1JFX0tFWSwgYmVzdCksXG4gIF0pO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gY2xlYXJBY3RpdmVSdW5TYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kRXhwZWRpdGlvbkF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlU3RhdGUpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IGdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBbU0FWRV9LRVldOiBzbmFwLFxuICAgICAgICBbSElHSF9TQ09SRV9LRVldOiBNYXRoLm1heChzbmFwLmhpZ2hTY29yZSwgc25hcC5zY29yZSksXG4gICAgICB9O1xuICAgIH0sXG4gICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9LFxuICApO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUcsU0FBUSxRQUFRLEdBQUcsSUFBSSxVQUFVLFFBQVE7QUFBQSxpQkFDM0QsQ0FBQyxRQUFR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LE1BQ2xDO0FBRUEsV0FBSyxHQUFHLGVBQWUsS0FBSyxLQUFLLGNBQWMsS0FBSyxLQUFLLGNBQWM7QUFBQSxJQUN6RTtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sTUFBTTtBQUNaLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUFRO0FBQ1YsaUJBQU87QUFBQSxZQUNMLFFBQVEsSUFBSSxNQUFNO0FBQUEsWUFDbEIsWUFBWSxJQUFJLEtBQUs7QUFBQSxZQUNyQixRQUFRLElBQUksS0FBSztBQUFBLFlBQ2pCLFlBQVksSUFBSSxLQUFLO0FBQUEsWUFDckIsT0FBTyxJQUFJLEtBQUs7QUFBQSxZQUNoQixPQUFPO0FBQUEsWUFDUCxRQUFRLElBQUksTUFBTSxrQkFBa0I7QUFBQSxZQUNwQyxlQUFlLElBQUksTUFBTSxpQkFBaUI7QUFBQSxZQUMxQyxvQkFBb0IsSUFBSSxNQUFNLHNCQUFzQjtBQUFBLFlBQ3BELG9CQUFvQixJQUFJLEtBQUs7QUFBQSxZQUM3QixhQUFhLElBQUksR0FBRztBQUFBLFlBQ3BCLGNBQWMsSUFBSSxLQUFLO0FBQUEsVUFDekI7QUFBQSxRQUNGO0FBQUEsUUFDQSxJQUFJLFNBQWlCO0FBQ25CLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZ0JBQUksTUFBTSxlQUFlLEVBQUU7QUFBQSxVQUM3QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixjQUFJLE1BQU0saUJBQWlCO0FBQUEsUUFDN0I7QUFBQSxRQUNBLFNBQVM7QUFDUCxjQUFJLE1BQU0saUJBQWlCO0FBQUEsUUFDN0I7QUFBQSxRQUNBLGdCQUFnQixNQUFvQixhQUFhO0FBQy9DLGNBQUksZ0JBQWdCLEdBQUc7QUFBQSxRQUN6QjtBQUFBLFFBQ0EsZ0JBQWdCO0FBQ2QsY0FBSSx1QkFBdUI7QUFBQSxRQUM3QjtBQUFBLFFBQ0EsY0FBYztBQUNaLGNBQUksWUFBWTtBQUFBLFFBQ2xCO0FBQUEsUUFDQSxhQUFhO0FBQ1gsY0FBSSxHQUFHLFdBQVc7QUFBQSxRQUNwQjtBQUFBLFFBQ0Esc0JBQXNCO0FBQ3BCLGNBQUksSUFBSSxLQUFLLGVBQWUsU0FBUztBQUNuQyxnQkFBSSxnQkFBZ0IsT0FBTztBQUFBLFVBQzdCO0FBQ0EsY0FBSSxNQUFNLDhCQUE4QjtBQUN4QyxjQUFJLGtCQUFrQjtBQUFBLFFBQ3hCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsV0FBUyxNQUFNLE1BQU0sS0FBSyxNQUFNO0FBQzlCLFFBQUksc0JBQXNCO0FBQUEsRUFDNUIsQ0FBQzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
