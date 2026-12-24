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

  // ../tmp/pf-build-phaser-shim-ANbXoX/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ANbXoX/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/education.ts
  var TUTORIAL_STEPS = [
    {
      kicker: "Mission Briefing \u2022 Step 1 of 3",
      title: "Welcome, Chief Pioneer!",
      body: "At the turn of the 20th century, scientists thought atoms were solid, unbreakable billiard balls. Your mission is to prove otherwise across three connected laboratory stages: purify glowing elements from pitchblende ore, fire alpha particles at gold foil, and operate a mobile X-ray ambulance.",
      tip: "Complete each stage to unlock the next discovery and earn your Pioneer of the Atom medal."
    },
    {
      kicker: "Lab Safety & Field Notes \u2022 Step 2 of 3",
      title: "Work Safely with Invisible Energy",
      body: "Radioactive minerals emit invisible energy rays. Keep an eye on your Radiation Safety Meter in Stage 1 and equip Lead-Lined Gear to shield yourself. Whenever a new scientific step begins, a concise Field Note will explain how it works in plain language.",
      tip: "You can interact directly with glassware on the bench OR use the clear action buttons along the bottom."
    },
    {
      kicker: "Science Glossary \u2022 Step 3 of 3",
      title: "Plain-Language Terms Anytime",
      body: "Curious what an Isotope, Alpha Particle, or Nucleus actually is? Tap the Glossary button in the top bar at any time to look up everyday definitions built for students and parents.",
      tip: "Ready to begin? Step up to the chemistry bench and start processing raw pitchblende ore!"
    }
  ];
  var CONCEPT_NOTES = {
    dissolve: {
      id: "dissolve",
      kicker: "Stage 1 \u2022 Step 1 of 4",
      title: "Dissolving Ore in Sulfuric Acid",
      body: "Raw pitchblende is a heavy black rock containing tiny traces of glowing radioactive elements locked inside solid mineral grains. By adding pitchblende chunks to warm sulfuric acid and stirring, we break the rock apart so the soluble minerals move into the liquid.",
      realWorld: "Safety Tip: Toggle on your Lead Gear right away! Real radiation labs use lead aprons, shielding, and time-limits to keep exposure low."
    },
    settle: {
      id: "settle",
      kicker: "Stage 1 \u2022 Step 2 of 4",
      title: "Settling Heavy Mineral Residue",
      body: "Most of the crushed pitchblende is ordinary rock and heavy waste that does not contain our target glow. By letting the heavy dark residue settle to the bottom and filtering it out, we keep the clear emerald-tinted liquid where the radioactive traces hide.",
      realWorld: "Real-World Chemistry: Pioneers processed tons of ore just to extract a tiny pinch of pure radioactive salt!"
    },
    barium: {
      id: "barium",
      kicker: "Stage 1 \u2022 Step 3 of 4",
      title: "Co-Precipitation with Barium Salts",
      body: 'There is so little radium in the flask that you cannot see or scoop it by itself. Adding Barium Chloride (BaCl2)\u2014a chemically similar "helper" salt\u2014causes white crystals to snow out of the liquid and carry the matching radium atoms down with them!',
      realWorld: "Why it works: Barium and Radium sit in the same column of the Periodic Table, so they behave like chemical cousins."
    },
    crystallize: {
      id: "crystallize",
      kicker: "Stage 1 \u2022 Step 4 of 4",
      title: "Fractional Crystallization",
      body: "Now radium and barium are mixed together. When we heat the solution until it dissolves and then slowly cool it, radium-rich crystals form slightly earlier than barium crystals. Repeating this Heat \u2192 Cool cycle concentrates the glowing emerald Radium & Polonium!",
      realWorld: "Discovery Milestone: Pure radium salts glow softly in the dark\u2014a clue that atoms themselves release energy from within."
    },
    alpha_scattering: {
      id: "alpha_scattering",
      kicker: "Stage 2 \u2022 Atomic Structure",
      title: "Gold-Foil Alpha Scattering",
      body: "Now that we have a radioactive source, we can aim a beam of tiny, positively charged Alpha Particles at an ultra-thin sheet of gold foil. A glowing circular screen around the foil flashes wherever a particle lands.",
      realWorld: "Watch closely! If atoms were solid balls, particles would stop or scatter evenly. Fire at least 50 particles and watch for rare Bounce-Backs!"
    },
    xray_triage: {
      id: "xray_triage",
      kicker: "Stage 3 \u2022 Medical Application",
      title: "Mobile X-Ray Ambulance Triage",
      body: "X-rays are invisible high-energy waves that pass easily through skin and muscle, but get blocked by dense bone and metal. Early mobile X-ray vans brought this life-saving imaging straight to field hospitals.",
      realWorld: "Adjust the X-Ray Tube Voltage (kV) to match limb thickness: too low looks dark and foggy; too high washes out the plate and risks overexposure!"
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Radioactivity",
      definition: "The natural process where unstable atoms release invisible energy or tiny particles from their center to become more stable.",
      example: "Pitchblende ore glows faintly and makes a Geiger counter click because of radioactivity."
    },
    {
      term: "Isotope",
      definition: "Different versions of the same chemical element that have the same number of protons, but different numbers of neutrons.",
      example: "Some isotopes are completely stable, while heavier ones like Radium-226 are radioactive."
    },
    {
      term: "Alpha Particle",
      definition: "A tiny, fast-moving, positively charged bundle of 2 protons and 2 neutrons shot out by certain radioactive atoms.",
      example: "Pioneers used alpha particles like microscopic cannonballs to probe thin gold foil."
    },
    {
      term: "Nucleus",
      definition: "The tiny, super-dense, positively charged core at the very center of an atom that holds almost all of its mass.",
      example: "If an atom were a sports stadium, its nucleus would be smaller than a marble on the center field!"
    },
    {
      term: "X-Ray",
      definition: "A high-energy form of invisible light that travels through soft tissue like skin, but is absorbed by dense bone and metal.",
      example: "Doctors use X-ray radiographs to spot broken bones or lodged metal fragments without surgery."
    },
    {
      term: "Co-Precipitation",
      definition: "A clever chemistry trick where a plentiful helper chemical (like barium) forms solid crystals that pull invisible traces of a rare element out of liquid.",
      example: "Adding BaCl2 drags microscopic radium atoms out of the sulfuric acid filtrate."
    },
    {
      term: "Fractional Crystallization",
      definition: "Repeatedly heating and cooling a mixture so the less-soluble substance forms pure crystals first, separating two similar elements step by step.",
      example: "Heating and cooling radium-barium salt concentrates the luminous emerald glow."
    }
  ];
  var DEDUCTION_QUESTION = {
    prompt: "Most alpha particles zipped straight through the gold foil, a few deflected at angles, and a rare few bounced straight back! What does this prove about the atom?",
    choices: [
      {
        id: "billiard",
        text: "Atoms are solid, indivisible billiard balls packed tightly with no empty space.",
        correct: false,
        feedback: "Not quite! If atoms were solid billiard balls, almost every alpha particle would bounce off instead of passing straight through."
      },
      {
        id: "nucleus",
        text: "Atoms are mostly empty space with a tiny, dense, positively charged nucleus at the center.",
        correct: true,
        feedback: "Brilliant deduction! Empty space lets most alpha particles fly straight through, while a direct hit on the tiny positive nucleus repels them straight back!"
      },
      {
        id: "holes",
        text: "The gold foil was torn with visible holes, so the particles fell through cracks.",
        correct: false,
        feedback: 'Good guess, but the gold foil is a continuous sheet of gold atoms\u2014the "empty space" is actually inside each individual atom!'
      }
    ]
  };
  var PATIENT_CASES = [
    {
      id: 0,
      name: "Courier \u2014 Forearm",
      limb: "forearm",
      summary: "Fell off a dispatch bicycle. Check the forearm bones for a hairline fracture.",
      minKv: 52,
      maxKv: 66,
      injuryType: "fracture",
      injuryLabel: "Radius Hairline Fracture",
      targetX: 0.46,
      targetY: 0.47,
      targetRadius: 0.13,
      treatmentNote: "Clean radius fracture immobilized with a padded splint\u2014excellent exposure control!"
    },
    {
      id: 1,
      name: "Mechanic \u2014 Hand",
      limb: "hand",
      summary: "Workshop gear shattered nearby. Thin hand bones need gentler voltage to spot metal.",
      minKv: 38,
      maxKv: 52,
      injuryType: "shrapnel",
      injuryLabel: "Lodged Brass Fragment",
      targetX: 0.56,
      targetY: 0.54,
      targetRadius: 0.13,
      treatmentNote: "Bright metallic shrapnel pinpointed between the metacarpals for quick, safe removal!"
    },
    {
      id: 2,
      name: "Scout \u2014 Lower Leg",
      limb: "shin",
      summary: "Dense shinbone injury. Higher voltage is needed to penetrate the thicker leg tissue.",
      minKv: 68,
      maxKv: 84,
      injuryType: "fracture",
      injuryLabel: "Tibia Spiral Fracture",
      targetX: 0.52,
      targetY: 0.58,
      targetRadius: 0.13,
      treatmentNote: "Tibia fracture accurately mapped on the radiograph plate\u2014ready for field casting!"
    }
  ];

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    screen = "title";
    stage = 1;
    score = 0;
    lives = 3;
    unlockedStage = 1;
    completedStages = /* @__PURE__ */ new Set();
    seenConcepts = /* @__PURE__ */ new Set();
    s1;
    s2;
    s3;
    // Visual layers
    bgImage;
    bgTint;
    ambientGfx;
    stageGfx;
    overlayGfx;
    // Title props
    titleVial;
    titleOre;
    // Stage 1 sprites
    oreSprites = [];
    bariumSprite;
    radiumVialSprite;
    leadBadgeSprite;
    // Stage 2 sprites
    emitterSprite;
    // Stage 3 sprites
    ambulanceSprite;
    // In-world apparatus labels
    leadLabel;
    zoomLabel;
    // Layout geometry (computed in layout())
    viewW = 1280;
    viewH = 720;
    flaskCenter = { x: 640, y: 390, r: 95 };
    ringCenter = { x: 640, y: 360, r: 160 };
    zoomCenter = { x: 960, y: 270, r: 68 };
    plateRect = { x: 440, y: 170, w: 400, h: 320 };
    // Dynamic simulation arrays
    motes = [];
    bubbles = [];
    flakes = [];
    alphaParticles = [];
    scintDots = [];
    zoomRays = [];
    bounceFlash = 0;
    xrayFlash = 0;
    clickMarker = null;
    beamAccum = 0;
    geigerAccum = 0;
    elapsed = 0;
    pointerDownInCanvas = false;
    resizeHandler;
    constructor() {
      super({ key: "LabScene" });
    }
    init() {
      this.resetStage1State();
      this.resetStage2State();
      this.resetStage3State();
      this.motes = [];
      this.bubbles = [];
      this.flakes = [];
      this.alphaParticles = [];
      this.scintDots = [];
      this.zoomRays = [];
      this.bounceFlash = 0;
      this.xrayFlash = 0;
      this.clickMarker = null;
      this.beamAccum = 0;
      this.geigerAccum = 0;
      this.elapsed = 0;
      this.pointerDownInCanvas = false;
    }
    resetStage1State() {
      this.s1 = {
        step: 1,
        oreAdded: 0,
        dissolveProgress: 0,
        settleProgress: 0,
        bariumAdded: false,
        bariumProgress: 0,
        crystalCycle: 0,
        crystalPhase: "heat",
        purity: 0,
        radiation: 8,
        leadGear: false,
        maxRadiation: 8,
        completed: false
      };
    }
    resetStage2State() {
      this.s2 = {
        straight: 0,
        deflected: 0,
        bounceBacks: 0,
        continuousBeam: false,
        deductionUnlocked: false,
        completed: false
      };
    }
    resetStage3State() {
      this.s3 = {
        activePatient: 0,
        voltageKv: 40,
        scannedQuality: "none",
        locatedInjury: false,
        treated: PATIENT_CASES.map(() => false),
        overexposures: 0,
        completed: false
      };
    }
    preload() {
      this.load.image("lab_backdrop", "assets/backgrounds/lab_backdrop.png");
      this.load.image("pitchblende_ore", "assets/sprites/pitchblende_ore.png");
      this.load.image("radium_vial", "assets/sprites/radium_vial.png");
      this.load.image("barium_jar", "assets/sprites/barium_jar.png");
      this.load.image("lead_apron", "assets/sprites/lead_apron.png");
      this.load.image("alpha_emitter", "assets/sprites/alpha_emitter.png");
      this.load.image("xray_ambulance", "assets/sprites/xray_ambulance.png");
    }
    create() {
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, "lab_backdrop").setDepth(0);
      this.bgTint = this.add.rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 462879, 0.42).setDepth(1);
      this.ambientGfx = this.add.graphics().setDepth(2);
      this.stageGfx = this.add.graphics().setDepth(4);
      this.overlayGfx = this.add.graphics().setDepth(10);
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random() * this.viewW,
          y: Math.random() * this.viewH,
          vx: (Math.random() - 0.5) * 14,
          vy: -8 - Math.random() * 14,
          r: 1.5 + Math.random() * 2.5,
          alpha: 0.15 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.titleOre = this.add.image(0, 0, "pitchblende_ore").setDepth(5);
      this.titleVial = this.add.image(0, 0, "radium_vial").setDepth(5);
      this.oreSprites = [];
      for (let i = 0; i < 3; i++) {
        const ore = this.add.image(0, 0, "pitchblende_ore").setDepth(7).setInteractive({ useHandCursor: true, draggable: true });
        ore.setData("oreIndex", i);
        ore.on("pointerdown", () => {
          if (this.screen !== "playing" || this.stage !== 1 || this.s1.step !== 1) return;
          this.audio?.unlockAndStartBgm();
          this.addOreChunk(i);
        });
        this.oreSprites.push(ore);
      }
      this.bariumSprite = this.add.image(0, 0, "barium_jar").setDepth(7).setInteractive({ useHandCursor: true });
      this.bariumSprite.on("pointerdown", () => {
        if (this.screen !== "playing" || this.stage !== 1 || this.s1.step !== 3) return;
        this.audio?.unlockAndStartBgm();
        this.triggerStage1Action();
      });
      this.radiumVialSprite = this.add.image(0, 0, "radium_vial").setDepth(7);
      this.leadBadgeSprite = this.add.image(0, 0, "lead_apron").setDepth(7).setInteractive({ useHandCursor: true });
      this.leadBadgeSprite.on("pointerdown", () => {
        if (this.screen !== "playing" || this.stage !== 1) return;
        this.audio?.unlockAndStartBgm();
        this.toggleLeadGear();
      });
      this.emitterSprite = this.add.image(0, 0, "alpha_emitter").setDepth(7).setInteractive({ useHandCursor: true });
      this.emitterSprite.on("pointerdown", () => {
        if (this.screen !== "playing" || this.stage !== 2) return;
        this.audio?.unlockAndStartBgm();
        this.fireAlphaBurst(6);
      });
      this.ambulanceSprite = this.add.image(0, 0, "xray_ambulance").setDepth(6);
      const labelStyle = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#fde68a",
        backgroundColor: "rgba(9,16,30,0.78)",
        padding: { x: 8, y: 3 }
      };
      this.leadLabel = this.add.text(0, 0, "LEAD GEAR", labelStyle).setOrigin(0.5, 0).setDepth(8);
      this.zoomLabel = this.add.text(0, 0, "ATOMIC ZOOM", labelStyle).setOrigin(0.5, 0).setDepth(8);
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        this.audio?.unlockAndStartBgm();
        this.pointerDownInCanvas = true;
        if (this.stage === 2) {
          const distToRing = import_phaser.default.Math.Distance.Between(
            pointer.x,
            pointer.y,
            this.ringCenter.x,
            this.ringCenter.y
          );
          if (distToRing <= this.ringCenter.r + 36) {
            this.fireAlphaBurst(5);
          }
        } else if (this.stage === 3) {
          this.handleXrayPlateTap(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", () => {
        this.pointerDownInCanvas = false;
      });
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.layout(this.viewW, this.viewH);
      this.syncSpriteVisibility();
      this.bus.emit("ready");
    }
    layout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(320, h);
      const portrait = this.viewH > this.viewW * 1.05;
      const minDim = Math.min(this.viewW, this.viewH);
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);
      this.bgTint.setPosition(this.viewW / 2, this.viewH / 2).setSize(this.viewW, this.viewH);
      const titleScale = import_phaser.default.Math.Clamp(minDim / 700, 0.45, 0.95);
      this.titleOre.setPosition(this.viewW * 0.16, this.viewH * 0.72).setScale(titleScale * 0.85);
      this.titleVial.setPosition(this.viewW * 0.84, this.viewH * 0.7).setScale(titleScale * 1.05);
      const centerY = portrait ? this.viewH * 0.48 : this.viewH * 0.51;
      const flaskR = import_phaser.default.Math.Clamp(minDim * (portrait ? 0.18 : 0.16), 54, 108);
      this.flaskCenter = { x: this.viewW * 0.5, y: centerY, r: flaskR };
      const oreScale = import_phaser.default.Math.Clamp(flaskR / 260, 0.24, 0.42);
      const oreSpacing = flaskR * 0.95;
      const oreY = portrait ? centerY + flaskR * 1.55 : centerY + flaskR * 0.35;
      const oreBaseX = portrait ? this.viewW * 0.5 - oreSpacing : this.viewW * 0.5 - flaskR * 2.35;
      this.oreSprites.forEach((ore, i) => {
        if (portrait) {
          ore.setPosition(oreBaseX + i * oreSpacing, oreY).setScale(oreScale);
        } else {
          ore.setPosition(oreBaseX, centerY - flaskR * 0.75 + i * (flaskR * 0.82)).setScale(oreScale);
        }
      });
      const propScale = import_phaser.default.Math.Clamp(flaskR / 170, 0.32, 0.62);
      this.bariumSprite.setPosition(
        portrait ? this.viewW * 0.22 : this.viewW * 0.5 - flaskR * 2.25,
        portrait ? centerY + flaskR * 1.35 : centerY
      ).setScale(propScale);
      this.radiumVialSprite.setPosition(
        portrait ? this.viewW * 0.78 : this.viewW * 0.5 + flaskR * 2.25,
        portrait ? centerY + flaskR * 1.35 : centerY
      ).setScale(propScale * 1.05);
      this.leadBadgeSprite.setPosition(
        portrait ? this.viewW * 0.82 : this.viewW * 0.5 + flaskR * 2.25,
        portrait ? centerY - flaskR * 1.25 : centerY - flaskR * 0.1
      ).setScale(propScale * 0.72);
      const ringR = import_phaser.default.Math.Clamp(minDim * (portrait ? 0.28 : 0.25), 86, 175);
      const ringX = portrait ? this.viewW * 0.56 : this.viewW * 0.5;
      const ringY = portrait ? this.viewH * 0.44 : this.viewH * 0.49;
      this.ringCenter = { x: ringX, y: ringY, r: ringR };
      const emitterScale = import_phaser.default.Math.Clamp(ringR / 250, 0.36, 0.72);
      this.emitterSprite.setPosition(ringX - ringR - (portrait ? 54 : 88) * (emitterScale / 0.55), ringY).setScale(emitterScale);
      const zoomR = import_phaser.default.Math.Clamp(ringR * 0.44, 42, 74);
      this.zoomCenter = portrait ? { x: this.viewW * 0.5, y: ringY + ringR + zoomR + 18, r: zoomR } : { x: Math.min(this.viewW - zoomR - 24, ringX + ringR + zoomR + 36), y: ringY, r: zoomR };
      const plateW = portrait ? Math.min(this.viewW * 0.84, 340) : Math.min(this.viewW * 0.46, 460);
      const plateH = portrait ? Math.min(this.viewH * 0.38, 300) : Math.min(this.viewH * 0.52, 330);
      const plateX = portrait ? (this.viewW - plateW) / 2 : this.viewW * 0.56 - plateW / 2;
      const plateY = portrait ? this.viewH * 0.25 : this.viewH * 0.5 - plateH / 2 - 12;
      this.plateRect = { x: plateX, y: plateY, w: plateW, h: plateH };
      const ambScale = import_phaser.default.Math.Clamp(minDim / 780, 0.35, 0.68);
      if (portrait) {
        this.ambulanceSprite.setPosition(this.viewW * 0.5, plateY + plateH + 64).setScale(ambScale * 0.85);
      } else {
        this.ambulanceSprite.setPosition(Math.max(120, plateX - 150 * ambScale / 0.5), plateY + plateH * 0.58).setScale(ambScale);
      }
      this.leadLabel.setPosition(
        this.leadBadgeSprite.x,
        this.leadBadgeSprite.y + this.leadBadgeSprite.displayHeight * 0.5 + 6
      );
      this.zoomLabel.setPosition(this.zoomCenter.x, this.zoomCenter.y + this.zoomCenter.r + 8);
    }
    startGame(targetStage = 1, triggerIntroConcept = true) {
      this.screen = "playing";
      this.setStage(targetStage, triggerIntroConcept);
    }
    setStage(stage, triggerIntroConcept = true) {
      this.stage = stage;
      this.s2.continuousBeam = false;
      this.clickMarker = null;
      this.syncSpriteVisibility();
      this.bus.emit("stateChanged");
      if (triggerIntroConcept) {
        if (stage === 1) this.maybeEmitConcept("dissolve");
        if (stage === 2) this.maybeEmitConcept("alpha_scattering");
        if (stage === 3) this.maybeEmitConcept("xray_triage");
      }
    }
    maybeEmitConcept(id) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      this.bus.emit("concept", id);
    }
    syncSpriteVisibility() {
      const isTitle = this.screen === "title";
      const isS1 = this.screen === "playing" && this.stage === 1;
      const isS2 = this.screen === "playing" && this.stage === 2;
      const isS3 = this.screen === "playing" && this.stage === 3;
      this.titleOre.setVisible(isTitle);
      this.titleVial.setVisible(isTitle);
      this.oreSprites.forEach((ore, idx) => {
        ore.setVisible(isS1 && this.s1.step === 1 && idx >= this.s1.oreAdded);
      });
      this.bariumSprite.setVisible(isS1 && this.s1.step === 3 && !this.s1.bariumAdded);
      this.radiumVialSprite.setVisible(isS1 && this.s1.step === 4);
      this.leadBadgeSprite.setVisible(isS1 && this.s1.step !== 4);
      this.leadBadgeSprite.setAlpha(this.s1.leadGear ? 1 : 0.42);
      this.leadLabel.setVisible(isS1 && this.s1.step !== 4);
      this.emitterSprite.setVisible(isS2);
      this.zoomLabel.setVisible(isS2);
      this.ambulanceSprite.setVisible(isS3);
    }
    // ==================== STAGE 1 ACTIONS ====================
    toggleLeadGear() {
      this.s1.leadGear = !this.s1.leadGear;
      this.audio?.playUiClick();
      this.syncSpriteVisibility();
      this.bus.emit(
        "toast",
        this.s1.leadGear ? "Lead-lined apron & gauntlets equipped! Radiation exposure reduced by 75%." : "Lead gear removed. Watch your Radiation Safety Meter!"
      );
      this.bus.emit("stateChanged");
    }
    addOreChunk(index) {
      if (this.s1.step !== 1 || this.s1.oreAdded >= 3) return;
      if (index !== void 0 && index < this.s1.oreAdded) return;
      this.s1.oreAdded = Math.min(3, this.s1.oreAdded + 1);
      this.score += 35;
      this.addRadiation(this.s1.leadGear ? 3 : 11);
      this.audio?.playGlassClink();
      this.audio?.playBubbleFizz();
      this.spawnBubbles(8);
      this.syncSpriteVisibility();
      if (this.s1.oreAdded === 3) {
        this.bus.emit("toast", "All 3 pitchblende chunks added! Now Stir & Heat to dissolve.");
      }
      this.bus.emit("stateChanged");
    }
    triggerStage1Action() {
      if (this.screen !== "playing" || this.stage !== 1) return;
      if (this.s1.step === 1) {
        if (this.s1.oreAdded < 3) {
          this.addOreChunk();
          return;
        }
        this.s1.dissolveProgress = Math.min(100, this.s1.dissolveProgress + 34);
        this.addRadiation(this.s1.leadGear ? 2 : 8);
        this.audio?.playBubbleFizz();
        this.spawnBubbles(10);
        if (this.s1.dissolveProgress >= 100) {
          this.score += 100;
          this.s1.step = 2;
          this.audio?.playCrystalChime(0);
          this.syncSpriteVisibility();
          this.bus.emit("toast", "Pitchblende dissolved! Ready to settle heavy mineral residue.");
          this.maybeEmitConcept("settle");
        }
        this.bus.emit("stateChanged");
        return;
      }
      if (this.s1.step === 2) {
        this.s1.settleProgress = Math.min(100, this.s1.settleProgress + 34);
        this.addRadiation(this.s1.leadGear ? 2 : 7);
        this.audio?.playFilterWhoosh();
        if (this.s1.settleProgress >= 100) {
          this.score += 110;
          this.s1.step = 3;
          this.audio?.playCrystalChime(1);
          this.syncSpriteVisibility();
          this.bus.emit("toast", "Heavy waste filtered out! Add Barium Chloride (BaCl2) next.");
          this.maybeEmitConcept("barium");
        }
        this.bus.emit("stateChanged");
        return;
      }
      if (this.s1.step === 3) {
        if (!this.s1.bariumAdded) {
          this.s1.bariumAdded = true;
          this.s1.bariumProgress = 45;
          this.score += 50;
          this.audio?.playGlassClink();
          this.spawnPrecipitate(26);
          this.syncSpriteVisibility();
          this.bus.emit("toast", "BaCl2 added! Stir gently to co-precipitate the trace radium.");
        } else {
          this.s1.bariumProgress = Math.min(100, this.s1.bariumProgress + 55);
          this.addRadiation(this.s1.leadGear ? 2 : 8);
          this.audio?.playBubbleFizz();
          this.spawnPrecipitate(18);
          if (this.s1.bariumProgress >= 100) {
            this.score += 120;
            this.s1.step = 4;
            this.s1.crystalCycle = 0;
            this.s1.crystalPhase = "heat";
            this.audio?.playCrystalChime(2);
            this.syncSpriteVisibility();
            this.bus.emit("toast", "Co-precipitate collected! Perform 3 Heat \u2192 Cool crystallization cycles.");
            this.maybeEmitConcept("crystallize");
          }
        }
        this.bus.emit("stateChanged");
        return;
      }
      if (this.s1.step === 4) {
        if (this.s1.crystalPhase === "heat") {
          this.s1.crystalPhase = "cool";
          this.addRadiation(this.s1.leadGear ? 3 : 10);
          this.audio?.playBubbleFizz();
          this.spawnBubbles(14);
          this.bus.emit("toast", "Solution heated! Now tap Cool & Crystallize to grow emerald crystals.");
          this.bus.emit("stateChanged");
        }
      }
    }
    triggerStage1Secondary() {
      if (this.screen !== "playing" || this.stage !== 1 || this.s1.step !== 4) return;
      if (this.s1.crystalPhase !== "cool") return;
      this.s1.crystalCycle += 1;
      this.s1.purity = this.s1.crystalCycle === 1 ? 38 : this.s1.crystalCycle === 2 ? 74 : 100;
      this.s1.crystalPhase = "heat";
      this.score += 90;
      this.audio?.playCrystalChime(this.s1.crystalCycle);
      if (this.s1.crystalCycle >= 3) {
        this.s1.completed = true;
        const safetyBonus = this.s1.maxRadiation < 60 ? 150 : 60;
        this.score += safetyBonus;
        this.completedStages.add(1);
        if (this.unlockedStage < 2) this.unlockedStage = 2;
        this.audio?.playDiscoveryChime();
        this.bus.emit("stateChanged");
        this.bus.emit("stageComplete", 1);
        return;
      }
      this.bus.emit(
        "toast",
        `Cycle ${this.s1.crystalCycle}/3 complete! Radium purity reached ${this.s1.purity}%.`
      );
      this.bus.emit("stateChanged");
    }
    addRadiation(amount) {
      this.s1.radiation = import_phaser.default.Math.Clamp(this.s1.radiation + amount, 0, 100);
      if (this.s1.radiation > this.s1.maxRadiation) {
        this.s1.maxRadiation = this.s1.radiation;
      }
      if (this.s1.radiation >= 75 && !this.s1.leadGear) {
        this.audio?.playWarningBeep();
        this.bus.emit("toast", "High radiation! Equip Lead Gear to shield yourself.");
      }
    }
    spawnBubbles(count) {
      for (let i = 0; i < count; i++) {
        this.bubbles.push({
          x: this.flaskCenter.x + (Math.random() - 0.5) * this.flaskCenter.r * 1.1,
          y: this.flaskCenter.y + this.flaskCenter.r * 0.45,
          vy: -38 - Math.random() * 45,
          r: 3 + Math.random() * 4.5,
          alpha: 0.9
        });
      }
    }
    spawnPrecipitate(count) {
      for (let i = 0; i < count; i++) {
        this.flakes.push({
          x: this.flaskCenter.x + (Math.random() - 0.5) * this.flaskCenter.r * 1.2,
          y: this.flaskCenter.y - this.flaskCenter.r * 0.35 + Math.random() * 20,
          vy: 28 + Math.random() * 35,
          vx: (Math.random() - 0.5) * 14,
          r: 2.5 + Math.random() * 2.5
        });
      }
    }
    // ==================== STAGE 2 ACTIONS ====================
    fireAlphaBurst(count = 10) {
      if (this.screen !== "playing" || this.stage !== 2) return;
      for (let i = 0; i < count; i++) {
        this.spawnAlphaParticle(i * 14);
      }
      this.audio?.playAlphaPing();
    }
    toggleContinuousBeam() {
      if (this.screen !== "playing" || this.stage !== 2) return;
      this.s2.continuousBeam = !this.s2.continuousBeam;
      this.audio?.playUiClick();
      this.bus.emit("stateChanged");
    }
    spawnAlphaParticle(offsetX = 0) {
      const startX = this.emitterSprite.x + this.emitterSprite.displayWidth * 0.42 - offsetX;
      const startY = this.ringCenter.y + (Math.random() - 0.5) * 8;
      const totalFired = this.s2.straight + this.s2.deflected + this.s2.bounceBacks + this.alphaParticles.length;
      let outcome;
      const roll = Math.random();
      if ((totalFired === 18 || totalFired === 42) && this.s2.bounceBacks < 2) {
        outcome = "bounce";
      } else if (roll < 0.038) {
        outcome = "bounce";
      } else if (roll < 0.155) {
        outcome = "deflect";
      } else {
        outcome = "straight";
      }
      const speed = 380 + Math.random() * 70;
      this.alphaParticles.push({
        x: startX,
        y: startY,
        vx: speed,
        vy: 0,
        phase: "toFoil",
        outcome,
        trail: [{ x: startX, y: startY }],
        alive: true
      });
    }
    completeStage2Deduction() {
      if (this.s2.completed) return;
      this.s2.completed = true;
      this.s2.continuousBeam = false;
      this.score += 300;
      this.completedStages.add(2);
      if (this.unlockedStage < 3) this.unlockedStage = 3;
      this.audio?.playDiscoveryChime();
      this.bus.emit("stateChanged");
      this.bus.emit("stageComplete", 2);
    }
    // ==================== STAGE 3 ACTIONS ====================
    selectPatient(index) {
      if (index < 0 || index >= PATIENT_CASES.length) return;
      this.s3.activePatient = index;
      this.s3.scannedQuality = "none";
      this.s3.locatedInjury = false;
      this.clickMarker = null;
      this.audio?.playUiClick();
      this.bus.emit("stateChanged");
    }
    setXrayVoltage(kv) {
      this.s3.voltageKv = import_phaser.default.Math.Clamp(Math.round(kv), 25, 100);
      if (this.s3.scannedQuality !== "none" && !this.s3.treated[this.s3.activePatient]) {
        this.s3.scannedQuality = "none";
        this.s3.locatedInjury = false;
        this.clickMarker = null;
      }
      this.bus.emit("stateChanged");
    }
    captureXray() {
      if (this.screen !== "playing" || this.stage !== 3) return;
      const p = PATIENT_CASES[this.s3.activePatient];
      this.xrayFlash = 1;
      this.clickMarker = null;
      this.s3.locatedInjury = false;
      if (this.s3.voltageKv < p.minKv) {
        this.s3.scannedQuality = "under";
        this.audio?.playXrayShutter(false);
        this.bus.emit("toast", `Underexposed (${this.s3.voltageKv} kV). Increase tube voltage to penetrate the bone clearly!`);
      } else if (this.s3.voltageKv > p.maxKv) {
        this.s3.scannedQuality = "over";
        this.s3.overexposures += 1;
        this.audio?.playXrayShutter(true);
        this.audio?.playWarningBeep();
        this.bus.emit("toast", `Overexposed (${this.s3.voltageKv} kV)! Lower voltage to protect the patient and sharpen detail.`);
      } else {
        this.s3.scannedQuality = "clear";
        this.score += 60;
        this.audio?.playXrayShutter(false);
        this.audio?.playCrystalChime(1);
        this.bus.emit("toast", `Crisp radiograph! Now tap directly on the ${p.injuryType === "fracture" ? "bone fracture" : "lodged metal fragment"} on the X-ray plate.`);
      }
      this.bus.emit("stateChanged");
    }
    handleXrayPlateTap(px, py) {
      const { x, y, w, h } = this.plateRect;
      if (px < x || px > x + w || py < y || py > y + h) return;
      const p = PATIENT_CASES[this.s3.activePatient];
      if (this.s3.treated[p.id]) return;
      if (this.s3.scannedQuality !== "clear") {
        this.audio?.playWarningBeep();
        this.bus.emit("toast", "First adjust voltage (kV) and tap Capture X-Ray for a clear image!");
        return;
      }
      const nx = (px - x) / w;
      const ny = (py - y) / h;
      const dist = Math.hypot(nx - p.targetX, ny - p.targetY);
      if (dist <= p.targetRadius) {
        this.s3.locatedInjury = true;
        this.clickMarker = { x: x + p.targetX * w, y: y + p.targetY * h, ok: true, alpha: 1 };
        this.audio?.playCrystalChime(2);
        this.bus.emit("toast", `Target locked: ${p.injuryLabel}! Tap Confirm & Treat.`);
        this.bus.emit("stateChanged");
      } else {
        this.clickMarker = { x: px, y: py, ok: false, alpha: 1 };
        this.audio?.playWarningBeep();
        this.bus.emit(
          "toast",
          p.injuryType === "fracture" ? "No break right there\u2014look for the dark jagged crack line across the bone!" : "Not there\u2014look for the bright white metallic speck lodged beside the bones!"
        );
      }
    }
    confirmTreatPatient() {
      if (this.screen !== "playing" || this.stage !== 3) return;
      const p = PATIENT_CASES[this.s3.activePatient];
      if (!this.s3.locatedInjury || this.s3.treated[p.id]) return;
      this.s3.treated[p.id] = true;
      this.score += 180;
      this.audio?.playDiscoveryChime();
      this.bus.emit("toast", p.treatmentNote);
      const allDone = this.s3.treated.every(Boolean);
      if (allDone) {
        this.s3.completed = true;
        this.completedStages.add(3);
        this.bus.emit("stateChanged");
        this.bus.emit("allComplete");
        return;
      }
      const nextIdx = this.s3.treated.findIndex((t) => !t);
      if (nextIdx >= 0) {
        this.selectPatient(nextIdx);
      } else {
        this.bus.emit("stateChanged");
      }
    }
    // ==================== UPDATE & RENDER LOOP ====================
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
      this.drawScene();
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -10) {
          m.y = this.viewH + 10;
          m.x = Math.random() * this.viewW;
        }
        if (m.x < -10) m.x = this.viewW + 10;
        if (m.x > this.viewW + 10) m.x = -10;
      }
      if (this.screen === "title") {
        this.titleVial.y = this.viewH * 0.7 + Math.sin(this.elapsed * 2.1) * 7;
        this.titleOre.y = this.viewH * 0.72 + Math.cos(this.elapsed * 1.7) * 5;
        return;
      }
      if (this.screen !== "playing") return;
      if (this.stage === 1) {
        const decayRate = this.s1.leadGear ? 5.5 : 2.2;
        const baseRad = this.s1.step >= 3 ? 12 : 5;
        if (this.s1.radiation > baseRad) {
          const prev = Math.round(this.s1.radiation);
          this.s1.radiation = Math.max(baseRad, this.s1.radiation - decayRate * dt);
          if (Math.round(this.s1.radiation) !== prev) {
            this.bus.emit("stateChanged");
          }
        }
        this.geigerAccum += dt;
        const geigerInterval = import_phaser.default.Math.Clamp(1.6 - this.s1.radiation / 100 * 1.35, 0.22, 1.6);
        if (this.geigerAccum >= geigerInterval) {
          this.geigerAccum = 0;
          this.audio?.playGeigerClick();
        }
        for (let i = this.bubbles.length - 1; i >= 0; i--) {
          const b = this.bubbles[i];
          b.y += b.vy * dt;
          b.alpha -= dt * 0.85;
          if (b.alpha <= 0 || b.y < this.flaskCenter.y - this.flaskCenter.r * 0.9) {
            this.bubbles.splice(i, 1);
          }
        }
        for (let i = this.flakes.length - 1; i >= 0; i--) {
          const f = this.flakes[i];
          f.y += f.vy * dt;
          f.x += f.vx * dt;
          if (f.y > this.flaskCenter.y + this.flaskCenter.r * 0.65) {
            this.flakes.splice(i, 1);
          }
        }
      }
      if (this.stage === 2) {
        if (this.s2.continuousBeam || this.pointerDownInCanvas) {
          this.beamAccum += dt;
          if (this.beamAccum >= 0.085) {
            this.beamAccum = 0;
            this.spawnAlphaParticle(0);
          }
        }
        const cx = this.ringCenter.x;
        const cy = this.ringCenter.y;
        const rr = this.ringCenter.r;
        let statsChanged = false;
        for (let i = this.alphaParticles.length - 1; i >= 0; i--) {
          const p = this.alphaParticles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 9) p.trail.shift();
          if (p.phase === "toFoil" && p.x >= cx) {
            p.x = cx;
            p.phase = "afterFoil";
            const speed = Math.hypot(p.vx, p.vy);
            let angleRad = 0;
            if (p.outcome === "straight") {
              angleRad = import_phaser.default.Math.DegToRad((Math.random() - 0.5) * 14);
            } else if (p.outcome === "deflect") {
              const sign = Math.random() < 0.5 ? -1 : 1;
              angleRad = import_phaser.default.Math.DegToRad(sign * (22 + Math.random() * 105));
              this.audio?.playAlphaDeflect();
              this.zoomRays.push({ progress: 0, outcome: "deflect", dir: sign });
            } else {
              const sign = Math.random() < 0.5 ? -1 : 1;
              angleRad = import_phaser.default.Math.DegToRad(sign * (148 + Math.random() * 26));
              this.bounceFlash = 1;
              this.audio?.playAlphaBounceBack();
              this.zoomRays.push({ progress: 0, outcome: "bounce", dir: sign });
            }
            p.vx = Math.cos(angleRad) * speed;
            p.vy = Math.sin(angleRad) * speed;
            if (p.outcome === "straight" && Math.random() < 0.25) {
              this.zoomRays.push({ progress: 0, outcome: "straight", dir: Math.random() < 0.5 ? -1 : 1 });
            }
          }
          if (p.phase === "afterFoil") {
            const dist = Math.hypot(p.x - cx, p.y - cy);
            if (dist >= rr - 4) {
              const hitAngle = Math.atan2(p.y - cy, p.x - cx);
              const dotColor = p.outcome === "bounce" ? 16498468 : p.outcome === "deflect" ? 3718648 : 3462041;
              this.scintDots.push({
                angle: hitAngle,
                alpha: 1,
                color: dotColor,
                radius: p.outcome === "bounce" ? 7 : 4.5
              });
              if (this.scintDots.length > 140) this.scintDots.shift();
              if (p.outcome === "straight") this.s2.straight += 1;
              else if (p.outcome === "deflect") this.s2.deflected += 1;
              else this.s2.bounceBacks += 1;
              this.score += p.outcome === "bounce" ? 25 : p.outcome === "deflect" ? 6 : 2;
              const total = this.s2.straight + this.s2.deflected + this.s2.bounceBacks;
              if (!this.s2.deductionUnlocked && total >= 45 && this.s2.bounceBacks >= 1) {
                this.s2.deductionUnlocked = true;
                this.bus.emit("toast", 'Enough scattering data collected! Tap "Deduce Structure" to share your conclusion.');
              }
              statsChanged = true;
              this.alphaParticles.splice(i, 1);
            }
          }
        }
        if (statsChanged) {
          this.bus.emit("stateChanged");
        }
        for (const dot of this.scintDots) {
          dot.alpha = Math.max(0.28, dot.alpha - dt * 0.22);
        }
        for (let i = this.zoomRays.length - 1; i >= 0; i--) {
          this.zoomRays[i].progress += dt * 1.4;
          if (this.zoomRays[i].progress >= 1) this.zoomRays.splice(i, 1);
        }
        if (this.bounceFlash > 0) this.bounceFlash = Math.max(0, this.bounceFlash - dt * 2.2);
      }
      if (this.stage === 3) {
        if (this.xrayFlash > 0) this.xrayFlash = Math.max(0, this.xrayFlash - dt * 2.6);
        if (this.clickMarker && !this.clickMarker.ok) {
          this.clickMarker.alpha = Math.max(0, this.clickMarker.alpha - dt * 1.3);
          if (this.clickMarker.alpha <= 0) this.clickMarker = null;
        }
      }
    }
    drawScene() {
      this.ambientGfx.clear();
      this.stageGfx.clear();
      this.overlayGfx.clear();
      for (const m of this.motes) {
        const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 2.5 + m.phase);
        this.ambientGfx.fillStyle(3462041, m.alpha * pulse);
        this.ambientGfx.fillCircle(m.x, m.y, m.r);
      }
      if (this.screen === "title") {
        const glow = 0.16 + 0.06 * Math.sin(this.elapsed * 2.4);
        this.ambientGfx.fillStyle(1096065, glow);
        this.ambientGfx.fillCircle(this.titleVial.x, this.titleVial.y, 76);
        this.ambientGfx.fillCircle(this.titleOre.x, this.titleOre.y, 68);
        return;
      }
      if (this.stage === 1) {
        this.drawStage1();
      } else if (this.stage === 2) {
        this.drawStage2();
      } else if (this.stage === 3) {
        this.drawStage3();
      }
    }
    drawStage1() {
      const { x, y, r } = this.flaskCenter;
      const g = this.stageGfx;
      const auraStrength = 0.08 + this.s1.step * 0.05 + this.s1.purity / 100 * 0.22;
      g.fillStyle(1096065, auraStrength);
      g.fillCircle(x, y, r * 1.55);
      g.lineStyle(5, 11831870, 0.9);
      g.lineBetween(x - r * 1.2, y + r * 1.15, x + r * 1.2, y + r * 1.15);
      g.lineBetween(x - r * 0.95, y + r * 1.15, x - r * 0.95, y - r * 0.65);
      g.lineBetween(x - r * 0.95, y - r * 0.15, x - r * 0.52, y - r * 0.15);
      const flameActive = this.s1.step === 1 && this.s1.oreAdded > 0 || this.s1.step === 4 && this.s1.crystalPhase === "cool";
      if (flameActive) {
        const flicker = Math.sin(this.elapsed * 22) * 5;
        g.fillStyle(16096779, 0.85);
        g.fillTriangle(x - 16, y + r * 1.12, x + 16, y + r * 1.12, x, y + r * 0.68 + flicker);
        g.fillStyle(3718648, 0.85);
        g.fillTriangle(x - 8, y + r * 1.12, x + 8, y + r * 1.12, x, y + r * 0.84 + flicker * 0.5);
      }
      let liquidColor = 9599028;
      let liquidAlpha = 0.72;
      let fillRatio = 0.58;
      if (this.s1.step === 1) {
        const t = this.s1.dissolveProgress / 100;
        liquidColor = t > 0.35 ? 1800798 : 8153643;
        fillRatio = 0.5 + this.s1.oreAdded * 0.07;
      } else if (this.s1.step === 2) {
        liquidColor = 1483642;
        fillRatio = 0.68 - this.s1.settleProgress / 100 * 0.12;
      } else if (this.s1.step === 3) {
        liquidColor = 2278795;
        fillRatio = 0.62;
      } else if (this.s1.step === 4) {
        liquidColor = this.s1.crystalPhase === "cool" ? 3462041 : 1096065;
        liquidAlpha = 0.78 + this.s1.purity / 100 * 0.2;
        fillRatio = 0.64;
      }
      g.fillStyle(liquidColor, liquidAlpha);
      g.beginPath();
      const startAng = Math.PI * (0.12 - (fillRatio - 0.5) * 0.55);
      const endAng = Math.PI - startAng;
      g.arc(x, y, r * 0.88, startAng, endAng, false);
      g.closePath();
      g.fillPath();
      if (this.s1.step === 1 && this.s1.oreAdded > 0) {
        g.fillStyle(2827293, 0.85);
        g.fillEllipse(x, y + r * 0.62, r * 0.95, r * 0.28);
      } else if (this.s1.step === 2) {
        const sludgeFrac = 1 - this.s1.settleProgress / 100;
        if (sludgeFrac > 0.05) {
          g.fillStyle(2827293, 0.9);
          g.fillEllipse(x, y + r * 0.64, r * 0.9 * sludgeFrac, r * 0.26 * sludgeFrac);
        }
        if (this.s1.settleProgress > 0 && this.s1.settleProgress < 100) {
          g.lineStyle(6, 4141863, 0.9);
          g.lineBetween(x, y + r * 0.88, x, y + r * 1.15);
        }
      }
      if (this.s1.step === 3 && this.s1.bariumAdded) {
        const bed = 0.3 + this.s1.bariumProgress / 100 * 0.7;
        g.fillStyle(13761253, 0.92);
        g.fillEllipse(x, y + r * 0.64, r * 0.92 * bed, r * 0.26 * bed);
      }
      if (this.s1.step === 4 && this.s1.crystalCycle > 0) {
        const crystalCount = this.s1.crystalCycle * 3;
        for (let i = 0; i < crystalCount; i++) {
          const cx = x + (i - (crystalCount - 1) / 2) * (r * 0.16);
          const ch = 16 + i % 3 * 8 + this.s1.crystalCycle * 6;
          g.fillStyle(7268279, 0.95);
          g.fillTriangle(cx - 7, y + r * 0.72, cx + 7, y + r * 0.72, cx, y + r * 0.72 - ch);
        }
      }
      for (const b of this.bubbles) {
        g.lineStyle(1.5, 11006928, b.alpha);
        g.strokeCircle(b.x, b.y, b.r);
      }
      for (const f of this.flakes) {
        g.fillStyle(15531509, 0.92);
        g.fillCircle(f.x, f.y, f.r);
      }
      g.lineStyle(3.5, 13358561, 0.88);
      g.strokeCircle(x, y, r * 0.92);
      g.fillStyle(725794, 0.65);
      g.fillRect(x - r * 0.22, y - r * 1.38, r * 0.44, r * 0.52);
      g.lineStyle(3.5, 13358561, 0.88);
      g.lineBetween(x - r * 0.22, y - r * 1.38, x - r * 0.22, y - r * 0.88);
      g.lineBetween(x + r * 0.22, y - r * 1.38, x + r * 0.22, y - r * 0.88);
      g.strokeRoundedRect(x - r * 0.28, y - r * 1.46, r * 0.56, r * 0.1, 4);
      g.lineStyle(2.5, 16777215, 0.35);
      g.beginPath();
      g.arc(x, y, r * 0.76, Math.PI * 1.15, Math.PI * 1.45, false);
      g.strokePath();
      if (this.leadBadgeSprite.visible && this.s1.leadGear) {
        g.lineStyle(3, 3462041, 0.85);
        g.strokeCircle(this.leadBadgeSprite.x, this.leadBadgeSprite.y, 44);
      }
      if (this.radiumVialSprite.visible) {
        const pGlow = 0.15 + this.s1.purity / 100 * 0.45;
        g.fillStyle(3462041, pGlow);
        g.fillCircle(this.radiumVialSprite.x, this.radiumVialSprite.y, 46 + this.s1.purity / 100 * 26);
      }
    }
    drawStage2() {
      const { x: cx, y: cy, r: rr } = this.ringCenter;
      const g = this.stageGfx;
      const ov = this.overlayGfx;
      g.fillStyle(594468, 0.86);
      g.fillCircle(cx, cy, rr);
      g.lineStyle(12, 1976635, 0.95);
      g.beginPath();
      g.arc(cx, cy, rr, Math.PI * 1.07, Math.PI * 2.93, false);
      g.strokePath();
      g.lineStyle(4, 3462041, 0.75);
      g.beginPath();
      g.arc(cx, cy, rr - 5, Math.PI * 1.07, Math.PI * 2.93, false);
      g.strokePath();
      g.lineStyle(1.5, 6583435, 0.55);
      for (let deg = 0; deg < 360; deg += 30) {
        if (deg === 180) continue;
        const rad = import_phaser.default.Math.DegToRad(deg);
        g.lineBetween(
          cx + Math.cos(rad) * (rr - 14),
          cy + Math.sin(rad) * (rr - 14),
          cx + Math.cos(rad) * (rr - 4),
          cy + Math.sin(rad) * (rr - 4)
        );
      }
      const nozzleX = this.emitterSprite.x + this.emitterSprite.displayWidth * 0.42;
      g.lineStyle(2, 16498468, 0.22);
      g.lineBetween(nozzleX, cy, cx, cy);
      const foilH = rr * 0.58;
      g.fillStyle(16096779, 0.24 + this.bounceFlash * 0.4);
      g.fillRoundedRect(cx - 10, cy - foilH / 2 - 4, 20, foilH + 8, 6);
      g.fillStyle(16639626, 0.96);
      g.fillRect(cx - 2.5, cy - foilH / 2, 5, foilH);
      g.fillStyle(11817737, 1);
      g.fillRect(cx - 8, cy - foilH / 2 - 8, 16, 8);
      g.fillRect(cx - 8, cy + foilH / 2, 16, 8);
      if (this.bounceFlash > 0.02) {
        ov.lineStyle(3, 16639626, this.bounceFlash);
        ov.strokeCircle(cx, cy, 12 + (1 - this.bounceFlash) * 44);
      }
      for (const dot of this.scintDots) {
        const dx = cx + Math.cos(dot.angle) * (rr - 5);
        const dy = cy + Math.sin(dot.angle) * (rr - 5);
        ov.fillStyle(dot.color, dot.alpha);
        ov.fillCircle(dx, dy, dot.radius);
      }
      for (const p of this.alphaParticles) {
        const color = p.phase === "afterFoil" && p.outcome === "bounce" ? 16707722 : p.phase === "afterFoil" && p.outcome === "deflect" ? 8246268 : 16498468;
        for (let i = 1; i < p.trail.length; i++) {
          const a = i / p.trail.length * 0.75;
          ov.lineStyle(2.5, color, a);
          ov.lineBetween(p.trail[i - 1].x, p.trail[i - 1].y, p.trail[i].x, p.trail[i].y);
        }
        ov.fillStyle(16777215, 1);
        ov.fillCircle(p.x, p.y, 3.2);
      }
      const { x: zx, y: zy, r: zr } = this.zoomCenter;
      g.fillStyle(463136, 0.92);
      g.fillCircle(zx, zy, zr);
      g.lineStyle(3, 16103746, 0.78);
      g.strokeCircle(zx, zy, zr);
      const offsets = [
        { ox: 0, oy: -zr * 0.44 },
        { ox: 0, oy: 0 },
        { ox: 0, oy: zr * 0.44 }
      ];
      for (const o of offsets) {
        g.lineStyle(1, 3462041, 0.25);
        g.strokeCircle(zx + o.ox, zy + o.oy, zr * 0.21);
        g.fillStyle(16498468, 0.98);
        g.fillCircle(zx + o.ox, zy + o.oy, 4.5);
      }
      for (const ray of this.zoomRays) {
        const t = ray.progress;
        const startX = zx - zr * 0.85;
        if (ray.outcome === "straight") {
          const ry = zy + ray.dir * zr * 0.22;
          const rx = import_phaser.default.Math.Linear(startX, zx + zr * 0.85, t);
          ov.fillStyle(3462041, 1 - t * 0.5);
          ov.fillCircle(rx, ry, 3);
        } else if (ray.outcome === "deflect") {
          const half = Math.min(1, t * 2);
          const rx = t < 0.5 ? import_phaser.default.Math.Linear(startX, zx, half) : import_phaser.default.Math.Linear(zx, zx + zr * 0.55, (t - 0.5) * 2);
          const ry = t < 0.5 ? zy + ray.dir * 8 : zy + ray.dir * (8 + (t - 0.5) * 2 * zr * 0.65);
          ov.fillStyle(3718648, 1 - t * 0.4);
          ov.fillCircle(rx, ry, 3.2);
        } else {
          const rx = t < 0.5 ? import_phaser.default.Math.Linear(startX, zx - 6, t * 2) : import_phaser.default.Math.Linear(zx - 6, startX, (t - 0.5) * 2);
          const ry = t < 0.5 ? zy : zy + ray.dir * (t - 0.5) * 24;
          ov.fillStyle(16707722, 1);
          ov.fillCircle(rx, ry, 4);
        }
      }
    }
    drawStage3() {
      const { x, y, w, h } = this.plateRect;
      const g = this.stageGfx;
      const ov = this.overlayGfx;
      const patient = PATIENT_CASES[this.s3.activePatient];
      const treated = this.s3.treated[patient.id];
      const q = treated ? "clear" : this.s3.scannedQuality;
      g.fillStyle(1121326, 0.96);
      g.fillRoundedRect(x - 14, y - 14, w + 28, h + 28, 16);
      g.lineStyle(3, treated ? 3462041 : 16103746, 0.72);
      g.strokeRoundedRect(x - 14, y - 14, w + 28, h + 28, 16);
      let bgColor = 330516;
      if (q === "under") bgColor = 594720;
      else if (q === "clear") bgColor = 533038;
      else if (q === "over") bgColor = 5410715;
      g.fillStyle(bgColor, 1);
      g.fillRoundedRect(x, y, w, h, 8);
      g.lineStyle(1, 3462041, q === "over" ? 0.12 : 0.08);
      for (let gx = x + 32; gx < x + w; gx += 32) {
        g.lineBetween(gx, y, gx, y + h);
      }
      for (let gy = y + 32; gy < y + h; gy += 32) {
        g.lineBetween(x, gy, x + w, gy);
      }
      const boneAlpha = q === "none" ? 0.12 : q === "under" ? 0.25 : q === "over" ? 0.28 : 0.92;
      const boneColor = q === "over" ? 14743546 : 12121064;
      g.fillStyle(3003583, q === "none" ? 0.05 : q === "over" ? 0.15 : 0.13);
      if (patient.limb === "forearm") {
        g.fillRoundedRect(x + w * 0.12, y + h * 0.28, w * 0.76, h * 0.44, 34);
        g.fillStyle(boneColor, boneAlpha);
        g.fillRoundedRect(x + w * 0.15, y + h * 0.37, w * 0.7, h * 0.11, 10);
        g.fillRoundedRect(x + w * 0.15, y + h * 0.54, w * 0.7, h * 0.1, 10);
        g.fillCircle(x + w * 0.17, y + h * 0.425, h * 0.075);
        g.fillCircle(x + w * 0.83, y + h * 0.425, h * 0.075);
        g.fillCircle(x + w * 0.17, y + h * 0.59, h * 0.068);
        g.fillCircle(x + w * 0.83, y + h * 0.59, h * 0.068);
      } else if (patient.limb === "hand") {
        g.fillRoundedRect(x + w * 0.26, y + h * 0.16, w * 0.48, h * 0.7, 36);
        g.fillStyle(boneColor, boneAlpha);
        for (let f = 0; f < 4; f++) {
          const fx = x + w * (0.36 + f * 0.09);
          g.fillRoundedRect(fx - 7, y + h * 0.2, 14, h * 0.24, 6);
          g.fillRoundedRect(fx - 8, y + h * 0.47, 16, h * 0.26, 7);
        }
        g.fillRoundedRect(x + w * 0.27, y + h * 0.48, 15, h * 0.22, 6);
        g.fillRoundedRect(x + w * 0.35, y + h * 0.75, w * 0.3, h * 0.08, 8);
      } else {
        g.fillRoundedRect(x + w * 0.28, y + h * 0.08, w * 0.44, h * 0.84, 34);
        g.fillStyle(boneColor, boneAlpha);
        g.fillRoundedRect(x + w * 0.44, y + h * 0.12, w * 0.14, h * 0.76, 12);
        g.fillRoundedRect(x + w * 0.34, y + h * 0.16, w * 0.065, h * 0.7, 8);
        g.fillEllipse(x + w * 0.51, y + h * 0.13, w * 0.2, h * 0.09);
        g.fillEllipse(x + w * 0.51, y + h * 0.87, w * 0.18, h * 0.08);
      }
      const tx = x + patient.targetX * w;
      const ty = y + patient.targetY * h;
      if (q === "clear") {
        if (patient.injuryType === "fracture") {
          ov.lineStyle(4, 332572, 0.98);
          ov.beginPath();
          ov.moveTo(tx - 16, ty - 14);
          ov.lineTo(tx - 3, ty - 2);
          ov.lineTo(tx + 5, ty + 4);
          ov.lineTo(tx + 18, ty + 16);
          ov.strokePath();
        } else {
          ov.fillStyle(16777215, 1);
          ov.fillTriangle(tx - 9, ty + 6, tx + 10, ty + 2, tx - 1, ty - 10);
          ov.lineStyle(2, 16639626, 0.9);
          ov.strokeTriangle(tx - 9, ty + 6, tx + 10, ty + 2, tx - 1, ty - 10);
        }
      }
      if (q === "over") {
        ov.fillStyle(14678527, 0.45);
        ov.fillRoundedRect(x, y, w, h, 8);
      }
      if (this.clickMarker) {
        const col = this.clickMarker.ok ? 3462041 : 16281969;
        ov.lineStyle(3, col, this.clickMarker.alpha);
        ov.strokeCircle(this.clickMarker.x, this.clickMarker.y, 26);
        ov.lineBetween(this.clickMarker.x - 34, this.clickMarker.y, this.clickMarker.x - 16, this.clickMarker.y);
        ov.lineBetween(this.clickMarker.x + 16, this.clickMarker.y, this.clickMarker.x + 34, this.clickMarker.y);
        ov.lineBetween(this.clickMarker.x, this.clickMarker.y - 34, this.clickMarker.x, this.clickMarker.y - 16);
        ov.lineBetween(this.clickMarker.x, this.clickMarker.y + 16, this.clickMarker.x, this.clickMarker.y + 34);
      }
      if (treated) {
        ov.lineStyle(4, 3462041, 0.95);
        ov.strokeCircle(tx, ty, 28);
      }
      if (this.xrayFlash > 0.01) {
        ov.fillStyle(11006928, this.xrayFlash * 0.55);
        ov.fillRoundedRect(x, y, w, h, 8);
      }
    }
  };

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    scene;
    audio;
    onSaveNeeded;
    onResetAll;
    // DOM references
    titleOverlay;
    uiLayer;
    btnStartLab;
    btnTitleGlossary;
    btnTitleMute;
    tabStage1;
    tabStage2;
    tabStage3;
    hudScore;
    btnGlossary;
    btnHelp;
    btnMute;
    objectiveStrip;
    // Stage 1 controls
    controlsS1;
    s1RadLabel;
    s1RadFill;
    btnLeadGear;
    s1ProgTitle;
    s1ProgVal;
    s1ProgFill;
    btnS1Action;
    btnS1Secondary;
    // Stage 2 controls
    controlsS2;
    s2Straight;
    s2Deflected;
    s2Bounce;
    btnFireBurst;
    btnBeamToggle;
    btnDeduce;
    // Stage 3 controls
    controlsS3;
    s3PatientTabs;
    s3KvSlider;
    s3KvVal;
    btnXrayScan;
    btnXrayTreat;
    // Modals & Toast
    modalBackdrop;
    modalCard;
    toastMsg;
    toastTimer;
    tutorialOpen = false;
    conceptOpen = false;
    glossaryOpen = false;
    tutorialStepIdx = 0;
    pendingTutorialAfterStart = true;
    constructor(scene, audio, onSaveNeeded, onResetAll) {
      this.scene = scene;
      this.audio = audio;
      this.onSaveNeeded = onSaveNeeded;
      this.onResetAll = onResetAll;
      this.titleOverlay = document.getElementById("title-overlay");
      this.uiLayer = document.getElementById("ui-layer");
      this.btnStartLab = document.getElementById("btn-start-lab");
      this.btnTitleGlossary = document.getElementById("btn-title-glossary");
      this.btnTitleMute = document.getElementById("btn-title-mute");
      this.tabStage1 = document.getElementById("tab-stage-1");
      this.tabStage2 = document.getElementById("tab-stage-2");
      this.tabStage3 = document.getElementById("tab-stage-3");
      this.hudScore = document.getElementById("hud-score");
      this.btnGlossary = document.getElementById("btn-glossary");
      this.btnHelp = document.getElementById("btn-help");
      this.btnMute = document.getElementById("btn-mute");
      this.objectiveStrip = document.getElementById("objective-strip");
      this.controlsS1 = document.getElementById("controls-stage-1");
      this.s1RadLabel = document.getElementById("s1-rad-label");
      this.s1RadFill = document.getElementById("s1-rad-fill");
      this.btnLeadGear = document.getElementById("btn-lead-gear");
      this.s1ProgTitle = document.getElementById("s1-prog-title");
      this.s1ProgVal = document.getElementById("s1-prog-val");
      this.s1ProgFill = document.getElementById("s1-prog-fill");
      this.btnS1Action = document.getElementById("btn-s1-action");
      this.btnS1Secondary = document.getElementById("btn-s1-secondary");
      this.controlsS2 = document.getElementById("controls-stage-2");
      this.s2Straight = document.getElementById("s2-straight");
      this.s2Deflected = document.getElementById("s2-deflected");
      this.s2Bounce = document.getElementById("s2-bounce");
      this.btnFireBurst = document.getElementById("btn-fire-burst");
      this.btnBeamToggle = document.getElementById("btn-beam-toggle");
      this.btnDeduce = document.getElementById("btn-deduce");
      this.controlsS3 = document.getElementById("controls-stage-3");
      this.s3PatientTabs = Array.from(
        document.querySelectorAll("#s3-patient-tabs button")
      );
      this.s3KvSlider = document.getElementById("s3-kv-slider");
      this.s3KvVal = document.getElementById("s3-kv-val");
      this.btnXrayScan = document.getElementById("btn-xray-scan");
      this.btnXrayTreat = document.getElementById("btn-xray-treat");
      this.modalBackdrop = document.getElementById("modal-backdrop");
      this.modalCard = document.getElementById("modal-card");
      this.toastMsg = document.getElementById("toast-msg");
      this.bindEvents();
      this.updateMuteButtons();
    }
    enableStart(tutorialSeen) {
      this.pendingTutorialAfterStart = !tutorialSeen;
      this.btnStartLab.disabled = false;
    }
    bindEvents() {
      this.btnStartLab.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.titleOverlay.classList.add("hidden");
        this.uiLayer.classList.remove("hidden");
        const showTut = this.pendingTutorialAfterStart;
        this.pendingTutorialAfterStart = false;
        this.scene.startGame(1, !showTut);
        if (showTut) {
          this.openTutorial(0);
        }
        this.syncHud();
      });
      this.btnTitleGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.openGlossary();
      });
      const toggleMute = () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButtons();
      };
      this.btnTitleMute.addEventListener("click", toggleMute);
      this.btnMute.addEventListener("click", toggleMute);
      this.btnGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.openGlossary();
      });
      this.btnHelp.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.openTutorial(0);
      });
      [this.tabStage1, this.tabStage2, this.tabStage3].forEach((tab) => {
        tab.addEventListener("click", () => {
          const st = Number(tab.dataset.stage);
          if (st > this.scene.unlockedStage) return;
          this.audio.unlockAndStartBgm();
          this.audio.playUiClick();
          this.scene.setStage(st, true);
          this.syncHud();
        });
      });
      this.btnLeadGear.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.scene.toggleLeadGear();
      });
      this.btnS1Action.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.scene.triggerStage1Action();
      });
      this.btnS1Secondary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.scene.triggerStage1Secondary();
      });
      this.btnFireBurst.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.scene.fireAlphaBurst(10);
      });
      this.btnBeamToggle.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.scene.toggleContinuousBeam();
      });
      this.btnDeduce.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.openDeductionModal();
      });
      this.s3PatientTabs.forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.patient);
          this.audio.unlockAndStartBgm();
          this.scene.selectPatient(idx);
        });
      });
      this.s3KvSlider.addEventListener("input", () => {
        this.scene.setXrayVoltage(Number(this.s3KvSlider.value));
      });
      this.btnXrayScan.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.scene.captureXray();
      });
      this.btnXrayTreat.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.scene.confirmTreatPatient();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !this.modalBackdrop.classList.contains("hidden")) {
          this.closeModal();
          return;
        }
        if (e.key === "m" || e.key === "M") {
          toggleMute();
        }
        if (this.scene.screen === "playing" && this.modalBackdrop.classList.contains("hidden")) {
          if (e.code === "Space") {
            e.preventDefault();
            if (this.scene.stage === 1) this.scene.triggerStage1Action();
            else if (this.scene.stage === 2) this.scene.fireAlphaBurst(10);
            else if (this.scene.stage === 3) this.scene.captureXray();
          }
        }
      });
      this.scene.bus.on("stateChanged", () => {
        this.syncHud();
        this.onSaveNeeded();
      });
      this.scene.bus.on("concept", (id) => {
        if (!this.tutorialOpen) {
          this.openConceptModal(id);
        }
      });
      this.scene.bus.on("toast", (msg) => this.showToast(msg));
      this.scene.bus.on("stageComplete", (stage) => {
        this.onSaveNeeded();
        this.openStageCompleteModal(stage);
      });
      this.scene.bus.on("allComplete", () => {
        this.onSaveNeeded();
        this.openFinalSummaryModal();
      });
    }
    updateMuteButtons() {
      const label = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
      this.btnTitleMute.textContent = label;
      this.btnMute.textContent = label;
    }
    showToast(msg) {
      this.toastMsg.textContent = msg;
      this.toastMsg.classList.add("visible");
      if (this.toastTimer) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastMsg.classList.remove("visible");
      }, 3400);
    }
    syncHud() {
      if (this.scene.screen === "title") return;
      this.hudScore.textContent = String(this.scene.score);
      const tabs = [
        [this.tabStage1, 1],
        [this.tabStage2, 2],
        [this.tabStage3, 3]
      ];
      tabs.forEach(([tab, id]) => {
        tab.disabled = id > this.scene.unlockedStage;
        tab.classList.toggle("active", this.scene.stage === id);
        tab.classList.toggle("done", this.scene.completedStages.has(id));
      });
      this.controlsS1.classList.toggle("hidden", this.scene.stage !== 1);
      this.controlsS2.classList.toggle("hidden", this.scene.stage !== 2);
      this.controlsS3.classList.toggle("hidden", this.scene.stage !== 3);
      if (this.scene.stage === 1) {
        this.syncStage1Hud();
      } else if (this.scene.stage === 2) {
        this.syncStage2Hud();
      } else {
        this.syncStage3Hud();
      }
    }
    syncStage1Hud() {
      const s1 = this.scene.s1;
      const radPct = Math.round(s1.radiation);
      const radStatus = radPct < 45 ? "Safe" : radPct < 75 ? "Caution" : "High!";
      this.s1RadLabel.textContent = `${radStatus} (${radPct}%)`;
      this.s1RadFill.style.width = `${radPct}%`;
      this.s1RadFill.className = `meter-fill${radPct >= 75 ? " danger" : radPct >= 45 ? " warn" : ""}`;
      this.btnLeadGear.textContent = s1.leadGear ? "Lead Gear: On" : "Lead Gear: Off";
      this.btnLeadGear.classList.toggle("btn-active", s1.leadGear);
      this.btnS1Secondary.classList.add("hidden");
      this.btnS1Action.disabled = false;
      if (s1.step === 1) {
        if (s1.oreAdded < 3) {
          this.objectiveStrip.textContent = `Step 1/4: Tap pitchblende ore chunks (${s1.oreAdded}/3) to drop into sulfuric acid.`;
          this.s1ProgTitle.textContent = "Ore Added";
          const pct = Math.round(s1.oreAdded / 3 * 100);
          this.s1ProgVal.textContent = `${s1.oreAdded}/3`;
          this.s1ProgFill.style.width = `${pct}%`;
          this.btnS1Action.textContent = "Add Ore Chunk";
        } else {
          this.objectiveStrip.textContent = "Step 1/4: Stir & Heat the sulfuric acid flask to dissolve the pitchblende ore.";
          this.s1ProgTitle.textContent = "Dissolving";
          this.s1ProgVal.textContent = `${Math.round(s1.dissolveProgress)}%`;
          this.s1ProgFill.style.width = `${s1.dissolveProgress}%`;
          this.btnS1Action.textContent = "Stir & Heat";
        }
      } else if (s1.step === 2) {
        this.objectiveStrip.textContent = "Step 2/4: Filter and settle out the heavy dark mineral residue.";
        this.s1ProgTitle.textContent = "Filtering Residue";
        this.s1ProgVal.textContent = `${Math.round(s1.settleProgress)}%`;
        this.s1ProgFill.style.width = `${s1.settleProgress}%`;
        this.btnS1Action.textContent = "Settle & Filter";
      } else if (s1.step === 3) {
        this.objectiveStrip.textContent = s1.bariumAdded ? "Step 3/4: Stir gently so barium crystals trap and co-precipitate the trace radium." : "Step 3/4: Tap the BaCl2 jar (or button) to add Barium Salts for co-precipitation.";
        this.s1ProgTitle.textContent = "Co-Precipitation";
        this.s1ProgVal.textContent = `${Math.round(s1.bariumProgress)}%`;
        this.s1ProgFill.style.width = `${s1.bariumProgress}%`;
        this.btnS1Action.textContent = s1.bariumAdded ? "Stir Precipitate" : "Add Barium Salts";
      } else {
        this.objectiveStrip.textContent = s1.crystalPhase === "heat" ? `Step 4/4 (Cycle ${s1.crystalCycle + 1}/3): Heat the radium-barium solution to dissolve crystals.` : `Step 4/4 (Cycle ${s1.crystalCycle + 1}/3): Cool & Crystallize to concentrate emerald Radium!`;
        this.s1ProgTitle.textContent = "Radium Purity";
        this.s1ProgVal.textContent = `${s1.purity}%`;
        this.s1ProgFill.style.width = `${s1.purity}%`;
        this.btnS1Action.textContent = "Heat Solution";
        this.btnS1Action.disabled = s1.crystalPhase !== "heat";
        this.btnS1Secondary.classList.remove("hidden");
        this.btnS1Secondary.disabled = s1.crystalPhase !== "cool";
      }
    }
    syncStage2Hud() {
      const s2 = this.scene.s2;
      this.s2Straight.textContent = String(s2.straight);
      this.s2Deflected.textContent = String(s2.deflected);
      this.s2Bounce.textContent = String(s2.bounceBacks);
      this.btnBeamToggle.textContent = s2.continuousBeam ? "Continuous Beam: On" : "Continuous Beam: Off";
      this.btnBeamToggle.classList.toggle("btn-active", s2.continuousBeam);
      this.btnDeduce.disabled = !s2.deductionUnlocked;
      const total = s2.straight + s2.deflected + s2.bounceBacks;
      if (s2.completed) {
        this.objectiveStrip.textContent = "Atomic Nucleus Discovered! Keep experimenting or advance to Stage 3.";
      } else if (s2.deductionUnlocked) {
        this.objectiveStrip.textContent = 'Data collected! Tap "Deduce Structure" to explain why rare particles bounced back.';
      } else {
        this.objectiveStrip.textContent = `Fire alpha particles at the gold foil (${Math.min(total, 45)}/45) and watch for rare Bounce-Backs!`;
      }
    }
    syncStage3Hud() {
      const s3 = this.scene.s3;
      const p = PATIENT_CASES[s3.activePatient];
      const treated = s3.treated[p.id];
      this.s3PatientTabs.forEach((btn, idx) => {
        const done = s3.treated[idx];
        btn.textContent = done ? `Case ${idx + 1} \u2713` : `Case ${idx + 1}`;
        btn.classList.toggle("btn-active", idx === s3.activePatient);
      });
      this.s3KvSlider.value = String(s3.voltageKv);
      this.s3KvVal.textContent = `${s3.voltageKv} kV`;
      this.btnXrayTreat.disabled = !s3.locatedInjury || treated;
      if (treated) {
        this.objectiveStrip.textContent = `${p.name} treated! Select another pending case to continue triage.`;
      } else if (s3.scannedQuality === "clear" && s3.locatedInjury) {
        this.objectiveStrip.textContent = `${p.injuryLabel} located! Tap "Confirm & Treat" to complete triage.`;
      } else if (s3.scannedQuality === "clear") {
        this.objectiveStrip.textContent = `Clear scan! Tap the ${p.injuryType === "fracture" ? "dark fracture crack" : "bright metallic fragment"} on the X-ray plate.`;
      } else {
        this.objectiveStrip.textContent = `${p.name}: ${p.summary} Adjust kV & tap Capture X-Ray.`;
      }
    }
    // ==================== MODALS ====================
    openModal(html, goldBorder = false) {
      this.modalCard.className = `modal-card${goldBorder ? " gold-border" : ""}`;
      this.modalCard.innerHTML = html;
      this.uiLayer.classList.add("hidden");
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      const wasTutorial = this.tutorialOpen;
      this.tutorialOpen = false;
      this.conceptOpen = false;
      this.glossaryOpen = false;
      this.modalBackdrop.classList.add("hidden");
      this.modalCard.innerHTML = "";
      if (this.scene.screen === "playing") {
        this.uiLayer.classList.remove("hidden");
      }
      if (wasTutorial && this.scene.screen === "playing" && this.scene.stage === 1) {
        this.scene.maybeEmitConcept("dissolve");
      }
      this.onSaveNeeded();
    }
    openTutorial(stepIdx = 0) {
      this.tutorialOpen = true;
      this.conceptOpen = false;
      this.glossaryOpen = false;
      this.tutorialStepIdx = stepIdx;
      const step = TUTORIAL_STEPS[stepIdx];
      const isLast = stepIdx === TUTORIAL_STEPS.length - 1;
      const dots = TUTORIAL_STEPS.map(
        (_, i) => `<span class="step-dot${i === stepIdx ? " active" : ""}"></span>`
      ).join("");
      this.openModal(`
      <div class="modal-kicker">${step.kicker}</div>
      <h2 class="modal-title">${step.title}</h2>
      <p class="modal-body">${step.body}</p>
      <div class="modal-callout">${step.tip}</div>
      <div class="modal-footer">
        <div class="step-dots">${dots}</div>
        <div class="btn-row">
          <button id="tut-skip" class="btn btn-ghost btn-sm">Skip</button>
          ${stepIdx > 0 ? '<button id="tut-prev" class="btn btn-ghost btn-sm">Back</button>' : ""}
          <button id="tut-next" class="btn btn-primary btn-sm">${isLast ? "Start Lab" : "Next"}</button>
        </div>
      </div>
    `);
      document.getElementById("tut-skip")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
      });
      document.getElementById("tut-prev")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.openTutorial(stepIdx - 1);
      });
      document.getElementById("tut-next")?.addEventListener("click", () => {
        this.audio.playUiClick();
        if (isLast) this.closeModal();
        else this.openTutorial(stepIdx + 1);
      });
    }
    openConceptModal(id) {
      const note = CONCEPT_NOTES[id];
      this.conceptOpen = true;
      this.tutorialOpen = false;
      this.glossaryOpen = false;
      this.openModal(`
      <div class="modal-kicker">${note.kicker}</div>
      <h2 class="modal-title">${note.title}</h2>
      <p class="modal-body">${note.body}</p>
      <div class="modal-callout">${note.realWorld}</div>
      <div class="modal-footer">
        <button id="concept-glossary" class="btn btn-ghost btn-sm">Open Glossary</button>
        <button id="concept-ok" class="btn btn-primary btn-sm">Got It</button>
      </div>
    `);
      document.getElementById("concept-glossary")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.openGlossary();
      });
      document.getElementById("concept-ok")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
      });
    }
    openGlossary() {
      this.glossaryOpen = true;
      this.tutorialOpen = false;
      this.conceptOpen = false;
      const itemsHtml = GLOSSARY_ENTRIES.map(
        (g) => `
      <div class="glossary-item">
        <div class="glossary-term">${g.term}</div>
        <div class="glossary-def">${g.definition}<br><span style="color:#6ee7b7;font-size:13px;">Example: ${g.example}</span></div>
      </div>`
      ).join("");
      this.openModal(`
      <div class="modal-kicker">Plain-Language Science Reference</div>
      <h2 class="modal-title">Science Glossary</h2>
      <div class="glossary-list">${itemsHtml}</div>
      <div class="modal-footer">
        <span style="font-size:13px; color:var(--text-muted);">Open anytime from the top bar.</span>
        <button id="glossary-close" class="btn btn-primary btn-sm">Close</button>
      </div>
    `);
      document.getElementById("glossary-close")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
      });
    }
    openDeductionModal() {
      this.conceptOpen = true;
      const choicesHtml = DEDUCTION_QUESTION.choices.map(
        (c) => `<button class="btn choice-btn" data-choice="${c.id}">${c.text}</button>`
      ).join("");
      this.openModal(
        `
      <div class="modal-kicker">Stage 2 \u2022 Scientific Deduction</div>
      <h2 class="modal-title">What Is Inside an Atom?</h2>
      <p class="modal-body">${DEDUCTION_QUESTION.prompt}</p>
      <div class="choice-list">${choicesHtml}</div>
      <div id="deduction-feedback" class="modal-callout hidden"></div>
      <div class="modal-footer">
        <button id="deduction-close" class="btn btn-ghost btn-sm">Back to Lab</button>
        <button id="deduction-continue" class="btn btn-gold btn-sm hidden">Unlock Stage 3</button>
      </div>
    `,
        true
      );
      const fb = document.getElementById("deduction-feedback");
      const contBtn = document.getElementById("deduction-continue");
      const choiceBtns = Array.from(this.modalCard.querySelectorAll(".choice-btn"));
      choiceBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const choice = DEDUCTION_QUESTION.choices.find((c) => c.id === btn.dataset.choice);
          fb.textContent = choice.feedback;
          fb.classList.remove("hidden");
          choiceBtns.forEach((b) => b.classList.remove("wrong", "correct"));
          if (choice.correct) {
            btn.classList.add("correct");
            this.audio.playDiscoveryChime();
            contBtn.classList.remove("hidden");
          } else {
            btn.classList.add("wrong");
            this.audio.playWarningBeep();
          }
        });
      });
      document.getElementById("deduction-close")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
      });
      contBtn.addEventListener("click", () => {
        this.closeModal();
        this.scene.completeStage2Deduction();
      });
    }
    openStageCompleteModal(stage) {
      this.conceptOpen = true;
      const isS1 = stage === 1;
      const title = isS1 ? "Polonium & Radium Isolated!" : "The Atomic Nucleus Discovered!";
      const body = isS1 ? "Your emerald vial glows with purified Radium & Polonium! You proved that atoms can release energy from within\u2014shattering the old billiard-ball theory." : "Your gold-foil scattering data revealed the hidden architecture of matter: atoms are mostly empty space surrounding a tiny, ultra-dense, positively charged nucleus!";
      const nextLabel = isS1 ? "Proceed to Stage 2: Gold Foil" : "Proceed to Stage 3: X-Ray Van";
      const nextStage = isS1 ? 2 : 3;
      this.openModal(
        `
      <div class="modal-kicker">Discovery Milestone Unlocked</div>
      <h2 class="modal-title">${title}</h2>
      <p class="modal-body">${body}</p>
      <div class="modal-callout">Current Discovery Score: <strong>${this.scene.score}</strong> \u2022 You can revisit any unlocked stage using the top tabs.</div>
      <div class="modal-footer">
        <button id="sc-stay" class="btn btn-ghost btn-sm">Stay Here</button>
        <button id="sc-next" class="btn btn-gold btn-sm">${nextLabel}</button>
      </div>
    `,
        true
      );
      document.getElementById("sc-stay")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
      });
      document.getElementById("sc-next")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
        this.scene.setStage(nextStage, true);
      });
    }
    openFinalSummaryModal() {
      this.conceptOpen = true;
      const safetyGrade = this.scene.s1.maxRadiation < 45 ? "Exemplary" : this.scene.s1.maxRadiation < 75 ? "Careful" : "Needs Shielding";
      const alphaTotal = this.scene.s2.straight + this.scene.s2.deflected + this.scene.s2.bounceBacks;
      this.openModal(
        `
      <div class="modal-kicker">Expedition Complete \u2022 Chief Pioneer</div>
      <h2 class="modal-title">Pioneer of the Atom</h2>
      <p class="modal-body">
        From processing raw pitchblende ore to probing the atomic nucleus and guiding a mobile X-ray ambulance, you connected laboratory breakthroughs to real-world medicine!
      </p>
      <div class="summary-grid">
        <div class="summary-stat"><span class="val">${this.scene.score}</span><span class="lbl">Discovery Score</span></div>
        <div class="summary-stat"><span class="val">${safetyGrade}</span><span class="lbl">Lab Safety Rating</span></div>
        <div class="summary-stat"><span class="val">${this.scene.s2.bounceBacks} / ${alphaTotal}</span><span class="lbl">Alpha Bounce-Backs</span></div>
        <div class="summary-stat"><span class="val">3 / 3</span><span class="lbl">X-Ray Patients Treated</span></div>
      </div>
      <div class="modal-footer">
        <button id="sum-replay-all" class="btn btn-ghost btn-sm">New Expedition</button>
        <div class="btn-row">
          <button id="sum-s1" class="btn btn-ghost btn-sm">Stage 1</button>
          <button id="sum-s2" class="btn btn-ghost btn-sm">Stage 2</button>
          <button id="sum-s3" class="btn btn-primary btn-sm">Stage 3</button>
        </div>
      </div>
    `,
        true
      );
      document.getElementById("sum-replay-all")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
        this.onResetAll();
      });
      document.getElementById("sum-s1")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
        this.scene.resetStage1State();
        this.scene.setStage(1, false);
      });
      document.getElementById("sum-s2")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
        this.scene.resetStage2State();
        this.scene.setStage(2, false);
      });
      document.getElementById("sum-s3")?.addEventListener("click", () => {
        this.audio.playUiClick();
        this.closeModal();
        this.scene.resetStage3State();
        this.scene.setStage(3, false);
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

  // src/audio/sfx.ts
  var LabAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    lastGeigerAt = 0;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "radiant_nucleus_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      try {
        const res = await this.mgr.load({ bgm: "assets/audio/bgm_lab.mp3" });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    getNodes() {
      if (this.mgr.isMuted()) return null;
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playUiClick() {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playGlassClink() {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const freqs = [1760, 2637];
      freqs.forEach((f, idx) => {
        const osc = n.ctx.createOscillator();
        const gain = n.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f + Math.random() * 40, now);
        gain.gain.setValueAtTime(idx === 0 ? 0.16 : 0.08, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
        osc.connect(gain);
        gain.connect(n.out);
        osc.start(now);
        osc.stop(now + 0.19);
      });
    }
    playBubbleFizz() {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = "sine";
      const base = 280 + Math.random() * 240;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 2.1, now + 0.09);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(now);
      osc.stop(now + 0.11);
    }
    playGeigerClick() {
      const n = this.getNodes();
      if (!n) return;
      const nowMs = performance.now();
      if (nowMs - this.lastGeigerAt < 65) return;
      this.lastGeigerAt = nowMs;
      const now = n.ctx.currentTime;
      const bufferSize = Math.floor(n.ctx.sampleRate * 0.012);
      const buf = n.ctx.createBuffer(1, bufferSize, n.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const src = n.ctx.createBufferSource();
      src.buffer = buf;
      const filter = n.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2400 + Math.random() * 600, now);
      const gain = n.ctx.createGain();
      gain.gain.setValueAtTime(0.22, now);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(n.out);
      src.start(now);
    }
    playFilterWhoosh() {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const dur = 0.26;
      const bufferSize = Math.floor(n.ctx.sampleRate * dur);
      const buf = n.ctx.createBuffer(1, bufferSize, n.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin(i / bufferSize * Math.PI);
      }
      const src = n.ctx.createBufferSource();
      src.buffer = buf;
      const filter = n.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1200, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + dur);
      const gain = n.ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(n.out);
      src.start(now);
    }
    playCrystalChime(step = 0) {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const scale = [523.25, 659.25, 783.99, 1046.5];
      const base = scale[Math.min(step, scale.length - 1)];
      [base, base * 1.5].forEach((freq, i) => {
        const osc = n.ctx.createOscillator();
        const gain = n.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.05);
        gain.gain.setValueAtTime(0.16, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.42 + i * 0.05);
        osc.connect(gain);
        gain.connect(n.out);
        osc.start(now + i * 0.05);
        osc.stop(now + 0.45 + i * 0.05);
      });
    }
    playAlphaPing() {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880 + Math.random() * 140, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(now);
      osc.stop(now + 0.075);
    }
    playAlphaDeflect() {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.11);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(now);
      osc.stop(now + 0.14);
    }
    playAlphaBounceBack() {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const freqs = [1174.66, 1760, 2349.32];
      freqs.forEach((f, idx) => {
        const osc = n.ctx.createOscillator();
        const gain = n.ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + 0.36);
        gain.gain.setValueAtTime(0.18 / (idx + 1), now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.38);
        osc.connect(gain);
        gain.connect(n.out);
        osc.start(now);
        osc.stop(now + 0.4);
      });
    }
    playXrayShutter(overexposed) {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = overexposed ? "sawtooth" : "sine";
      osc.frequency.setValueAtTime(overexposed ? 190 : 120, now);
      osc.frequency.linearRampToValueAtTime(overexposed ? 420 : 240, now + 0.24);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.28);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(now);
      osc.stop(now + 0.3);
    }
    playWarningBeep() {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const osc = n.ctx.createOscillator();
      const gain = n.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(340, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      osc.connect(gain);
      gain.connect(n.out);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    playDiscoveryChime() {
      const n = this.getNodes();
      if (!n) return;
      const now = n.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.085;
        const osc = n.ctx.createOscillator();
        const gain = n.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
        osc.connect(gain);
        gain.connect(n.out);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    }
  };

  // src/storage.ts
  var SAVE_KEY = "radiant_nucleus_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedStage: 1,
    completedStages: [],
    bestScore: 0,
    tutorialSeen: false
  };
  function isValidStage(val) {
    return val === 1 || val === 2 || val === 3;
  }
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedStages: [] };
    }
    const unlockedStage = isValidStage(raw.unlockedStage) ? raw.unlockedStage : 1;
    const completedStages = Array.isArray(raw.completedStages) ? raw.completedStages.filter(isValidStage) : [];
    const bestScore = Number.isFinite(raw.bestScore) && raw.bestScore >= 0 ? Math.floor(raw.bestScore) : 0;
    return {
      schemaVersion: 1,
      unlockedStage,
      completedStages,
      bestScore,
      tutorialSeen: Boolean(raw.tutorialSeen)
    };
  }
  async function persistSave(data) {
    await saveState(SAVE_KEY, data);
  }
  async function resetSave() {
    await deleteState(SAVE_KEY);
  }
  function attachAutoSave(getSnapshot) {
    return registerAutoSave(
      () => ({ [SAVE_KEY]: getSnapshot() }),
      { intervalMs: 12e3 }
    );
  }

  // src/main.ts
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new LabAudio();
    void audio.preload();
    const saved = await hydrateSave();
    const labScene = new LabScene();
    labScene.audio = audio;
    labScene.unlockedStage = saved.unlockedStage;
    saved.completedStages.forEach((s) => labScene.completedStages.add(s));
    let bestScore = saved.bestScore;
    let tutorialSeen = saved.tutorialSeen;
    const buildSaveSnapshot = () => {
      bestScore = Math.max(bestScore, labScene.score);
      return {
        schemaVersion: 1,
        unlockedStage: labScene.unlockedStage,
        completedStages: Array.from(labScene.completedStages),
        bestScore,
        tutorialSeen
      };
    };
    let ui;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b111e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [labScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const saveNow = () => {
      if (!ui.tutorialOpen && labScene.screen === "playing") {
        tutorialSeen = true;
      }
      void persistSave(buildSaveSnapshot());
    };
    const resetExpedition = () => {
      void resetSave();
      labScene.score = 0;
      labScene.unlockedStage = 1;
      labScene.completedStages.clear();
      labScene.seenConcepts.clear();
      labScene.resetStage1State();
      labScene.resetStage2State();
      labScene.resetStage3State();
      labScene.setStage(1, true);
      ui.syncHud();
    };
    ui = new OverlayUI(labScene, audio, saveNow, resetExpedition);
    labScene.bus.on("ready", () => {
      ui.enableStart(saved.tutorialSeen);
    });
    attachAutoSave(buildSaveSnapshot);
    const getState = () => ({
      screen: labScene.screen,
      stage: labScene.stage,
      score: labScene.score,
      lives: labScene.lives,
      player: {
        leadGear: labScene.s1.leadGear,
        radiation: Math.round(labScene.s1.radiation),
        stage1Step: labScene.s1.step,
        purity: labScene.s1.purity,
        alphaTotal: labScene.s2.straight + labScene.s2.deflected + labScene.s2.bounceBacks,
        bounceBacks: labScene.s2.bounceBacks,
        patientsTreated: labScene.s3.treated.filter(Boolean).length
      },
      unlockedStage: labScene.unlockedStage,
      completedStages: Array.from(labScene.completedStages),
      tutorialOpen: ui.tutorialOpen,
      conceptOpen: ui.conceptOpen,
      glossaryOpen: ui.glossaryOpen
    });
    window.game = {
      get state() {
        return getState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          labScene.stepSimulation(dt);
        }
        ui.syncHud();
      },
      pause() {
        game.scene.pause("LabScene");
      },
      resume() {
        game.scene.resume("LabScene");
      },
      goToStage(stage) {
        if (labScene.unlockedStage < stage) labScene.unlockedStage = stage;
        document.getElementById("title-overlay")?.classList.add("hidden");
        document.getElementById("ui-layer")?.classList.remove("hidden");
        ui.closeModal();
        labScene.screen = "playing";
        labScene.setStage(stage, false);
        ui.syncHud();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUFOYlhvWC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy91aS9PdmVybGF5VUkudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zZngudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExhYlNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTGFiU2NlbmUnO1xuaW1wb3J0IHsgT3ZlcmxheVVJIH0gZnJvbSAnLi91aS9PdmVybGF5VUknO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvL3NmeCc7XG5pbXBvcnQgeyBhdHRhY2hBdXRvU2F2ZSwgaHlkcmF0ZVNhdmUsIHBlcnNpc3RTYXZlLCByZXNldFNhdmUgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgR2FtZVN0YXRlU25hcHNob3QsIFNhdmVEYXRhLCBTdGFnZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgT0ZMIGZvbnRzIHNvIHR5cG9ncmFwaHkgcmVuZGVycyBjcmlzcGx5IG9mZmxpbmVcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gTm9uLWZhdGFsIGZhbGxiYWNrXG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBzYXZlZCA9IGF3YWl0IGh5ZHJhdGVTYXZlKCk7XG5cbiAgY29uc3QgbGFiU2NlbmUgPSBuZXcgTGFiU2NlbmUoKTtcbiAgbGFiU2NlbmUuYXVkaW8gPSBhdWRpbztcbiAgbGFiU2NlbmUudW5sb2NrZWRTdGFnZSA9IHNhdmVkLnVubG9ja2VkU3RhZ2U7XG4gIHNhdmVkLmNvbXBsZXRlZFN0YWdlcy5mb3JFYWNoKChzKSA9PiBsYWJTY2VuZS5jb21wbGV0ZWRTdGFnZXMuYWRkKHMpKTtcblxuICBsZXQgYmVzdFNjb3JlID0gc2F2ZWQuYmVzdFNjb3JlO1xuICBsZXQgdHV0b3JpYWxTZWVuID0gc2F2ZWQudHV0b3JpYWxTZWVuO1xuXG4gIGNvbnN0IGJ1aWxkU2F2ZVNuYXBzaG90ID0gKCk6IFNhdmVEYXRhID0+IHtcbiAgICBiZXN0U2NvcmUgPSBNYXRoLm1heChiZXN0U2NvcmUsIGxhYlNjZW5lLnNjb3JlKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIHVubG9ja2VkU3RhZ2U6IGxhYlNjZW5lLnVubG9ja2VkU3RhZ2UsXG4gICAgICBjb21wbGV0ZWRTdGFnZXM6IEFycmF5LmZyb20obGFiU2NlbmUuY29tcGxldGVkU3RhZ2VzKSxcbiAgICAgIGJlc3RTY29yZSxcbiAgICAgIHR1dG9yaWFsU2VlbixcbiAgICB9O1xuICB9O1xuXG4gIGxldCB1aSE6IE92ZXJsYXlVSTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjExMWUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIH0sXG4gICAgc2NlbmU6IFtsYWJTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBjb25zdCBzYXZlTm93ID0gKCkgPT4ge1xuICAgIGlmICghdWkudHV0b3JpYWxPcGVuICYmIGxhYlNjZW5lLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0dXRvcmlhbFNlZW4gPSB0cnVlO1xuICAgIH1cbiAgICB2b2lkIHBlcnNpc3RTYXZlKGJ1aWxkU2F2ZVNuYXBzaG90KCkpO1xuICB9O1xuXG4gIGNvbnN0IHJlc2V0RXhwZWRpdGlvbiA9ICgpID0+IHtcbiAgICB2b2lkIHJlc2V0U2F2ZSgpO1xuICAgIGxhYlNjZW5lLnNjb3JlID0gMDtcbiAgICBsYWJTY2VuZS51bmxvY2tlZFN0YWdlID0gMTtcbiAgICBsYWJTY2VuZS5jb21wbGV0ZWRTdGFnZXMuY2xlYXIoKTtcbiAgICBsYWJTY2VuZS5zZWVuQ29uY2VwdHMuY2xlYXIoKTtcbiAgICBsYWJTY2VuZS5yZXNldFN0YWdlMVN0YXRlKCk7XG4gICAgbGFiU2NlbmUucmVzZXRTdGFnZTJTdGF0ZSgpO1xuICAgIGxhYlNjZW5lLnJlc2V0U3RhZ2UzU3RhdGUoKTtcbiAgICBsYWJTY2VuZS5zZXRTdGFnZSgxLCB0cnVlKTtcbiAgICB1aS5zeW5jSHVkKCk7XG4gIH07XG5cbiAgdWkgPSBuZXcgT3ZlcmxheVVJKGxhYlNjZW5lLCBhdWRpbywgc2F2ZU5vdywgcmVzZXRFeHBlZGl0aW9uKTtcblxuICBsYWJTY2VuZS5idXMub24oJ3JlYWR5JywgKCkgPT4ge1xuICAgIHVpLmVuYWJsZVN0YXJ0KHNhdmVkLnR1dG9yaWFsU2Vlbik7XG4gIH0pO1xuXG4gIGF0dGFjaEF1dG9TYXZlKGJ1aWxkU2F2ZVNuYXBzaG90KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICBjb25zdCBnZXRTdGF0ZSA9ICgpOiBHYW1lU3RhdGVTbmFwc2hvdCA9PiAoe1xuICAgIHNjcmVlbjogbGFiU2NlbmUuc2NyZWVuLFxuICAgIHN0YWdlOiBsYWJTY2VuZS5zdGFnZSxcbiAgICBzY29yZTogbGFiU2NlbmUuc2NvcmUsXG4gICAgbGl2ZXM6IGxhYlNjZW5lLmxpdmVzLFxuICAgIHBsYXllcjoge1xuICAgICAgbGVhZEdlYXI6IGxhYlNjZW5lLnMxLmxlYWRHZWFyLFxuICAgICAgcmFkaWF0aW9uOiBNYXRoLnJvdW5kKGxhYlNjZW5lLnMxLnJhZGlhdGlvbiksXG4gICAgICBzdGFnZTFTdGVwOiBsYWJTY2VuZS5zMS5zdGVwLFxuICAgICAgcHVyaXR5OiBsYWJTY2VuZS5zMS5wdXJpdHksXG4gICAgICBhbHBoYVRvdGFsOlxuICAgICAgICBsYWJTY2VuZS5zMi5zdHJhaWdodCArIGxhYlNjZW5lLnMyLmRlZmxlY3RlZCArIGxhYlNjZW5lLnMyLmJvdW5jZUJhY2tzLFxuICAgICAgYm91bmNlQmFja3M6IGxhYlNjZW5lLnMyLmJvdW5jZUJhY2tzLFxuICAgICAgcGF0aWVudHNUcmVhdGVkOiBsYWJTY2VuZS5zMy50cmVhdGVkLmZpbHRlcihCb29sZWFuKS5sZW5ndGgsXG4gICAgfSxcbiAgICB1bmxvY2tlZFN0YWdlOiBsYWJTY2VuZS51bmxvY2tlZFN0YWdlLFxuICAgIGNvbXBsZXRlZFN0YWdlczogQXJyYXkuZnJvbShsYWJTY2VuZS5jb21wbGV0ZWRTdGFnZXMpLFxuICAgIHR1dG9yaWFsT3BlbjogdWkudHV0b3JpYWxPcGVuLFxuICAgIGNvbmNlcHRPcGVuOiB1aS5jb25jZXB0T3BlbixcbiAgICBnbG9zc2FyeU9wZW46IHVpLmdsb3NzYXJ5T3BlbixcbiAgfSk7XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGdldFN0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGxhYlNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHVpLnN5bmNIdWQoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnTGFiU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdMYWJTY2VuZScpO1xuICAgIH0sXG4gICAgZ29Ub1N0YWdlKHN0YWdlOiBTdGFnZUlkKSB7XG4gICAgICBpZiAobGFiU2NlbmUudW5sb2NrZWRTdGFnZSA8IHN0YWdlKSBsYWJTY2VuZS51bmxvY2tlZFN0YWdlID0gc3RhZ2U7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpPy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpPy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHVpLmNsb3NlTW9kYWwoKTtcbiAgICAgIGxhYlNjZW5lLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIGxhYlNjZW5lLnNldFN0YWdlKHN0YWdlLCBmYWxzZSk7XG4gICAgICB1aS5zeW5jSHVkKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQ29uY2VwdElkLFxuICBHYW1lU2NyZWVuLFxuICBTdGFnZTFTdGF0ZSxcbiAgU3RhZ2UyU3RhdGUsXG4gIFN0YWdlM1N0YXRlLFxuICBTdGFnZUlkLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBQQVRJRU5UX0NBU0VTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpby9zZngnO1xuXG5pbnRlcmZhY2UgQWxwaGFQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBwaGFzZTogJ3RvRm9pbCcgfCAnYWZ0ZXJGb2lsJztcbiAgb3V0Y29tZTogJ3N0cmFpZ2h0JyB8ICdkZWZsZWN0JyB8ICdib3VuY2UnO1xuICB0cmFpbDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W107XG4gIGFsaXZlOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgU2NpbnRpbGxhdGlvbkRvdCB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTGFiQnViYmxlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFByZWNpcGl0YXRlRmxha2Uge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQW1iaWVudE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIExhYkV2ZW50cyB7XG4gIHJlYWR5OiAoKSA9PiB2b2lkO1xuICBzdGF0ZUNoYW5nZWQ6ICgpID0+IHZvaWQ7XG4gIGNvbmNlcHQ6IChpZDogQ29uY2VwdElkKSA9PiB2b2lkO1xuICB0b2FzdDogKG1zZzogc3RyaW5nKSA9PiB2b2lkO1xuICBzdGFnZUNvbXBsZXRlOiAoc3RhZ2U6IFN0YWdlSWQpID0+IHZvaWQ7XG4gIG9wZW5EZWR1Y3Rpb246ICgpID0+IHZvaWQ7XG4gIGFsbENvbXBsZXRlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgYnVzID0gbmV3IEV2ZW50RW1pdHRlcjxMYWJFdmVudHM+KCk7XG4gIHB1YmxpYyBhdWRpbyE6IExhYkF1ZGlvO1xuXG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgc3RhZ2U6IFN0YWdlSWQgPSAxO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgbGl2ZXMgPSAzO1xuICBwdWJsaWMgdW5sb2NrZWRTdGFnZTogU3RhZ2VJZCA9IDE7XG4gIHB1YmxpYyBjb21wbGV0ZWRTdGFnZXMgPSBuZXcgU2V0PFN0YWdlSWQ+KCk7XG4gIHB1YmxpYyBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcblxuICBwdWJsaWMgczEhOiBTdGFnZTFTdGF0ZTtcbiAgcHVibGljIHMyITogU3RhZ2UyU3RhdGU7XG4gIHB1YmxpYyBzMyE6IFN0YWdlM1N0YXRlO1xuXG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnVGludCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgYW1iaWVudEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFnZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIFRpdGxlIHByb3BzXG4gIHByaXZhdGUgdGl0bGVWaWFsITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpdGxlT3JlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIFN0YWdlIDEgc3ByaXRlc1xuICBwcml2YXRlIG9yZVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYmFyaXVtU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJhZGl1bVZpYWxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVhZEJhZGdlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIFN0YWdlIDIgc3ByaXRlc1xuICBwcml2YXRlIGVtaXR0ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgLy8gU3RhZ2UgMyBzcHJpdGVzXG4gIHByaXZhdGUgYW1idWxhbmNlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIEluLXdvcmxkIGFwcGFyYXR1cyBsYWJlbHNcbiAgcHJpdmF0ZSBsZWFkTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB6b29tTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgKGNvbXB1dGVkIGluIGxheW91dCgpKVxuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSBmbGFza0NlbnRlciA9IHsgeDogNjQwLCB5OiAzOTAsIHI6IDk1IH07XG4gIHByaXZhdGUgcmluZ0NlbnRlciA9IHsgeDogNjQwLCB5OiAzNjAsIHI6IDE2MCB9O1xuICBwcml2YXRlIHpvb21DZW50ZXIgPSB7IHg6IDk2MCwgeTogMjcwLCByOiA2OCB9O1xuICBwcml2YXRlIHBsYXRlUmVjdCA9IHsgeDogNDQwLCB5OiAxNzAsIHc6IDQwMCwgaDogMzIwIH07XG5cbiAgLy8gRHluYW1pYyBzaW11bGF0aW9uIGFycmF5c1xuICBwcml2YXRlIG1vdGVzOiBBbWJpZW50TW90ZVtdID0gW107XG4gIHByaXZhdGUgYnViYmxlczogTGFiQnViYmxlW10gPSBbXTtcbiAgcHJpdmF0ZSBmbGFrZXM6IFByZWNpcGl0YXRlRmxha2VbXSA9IFtdO1xuICBwcml2YXRlIGFscGhhUGFydGljbGVzOiBBbHBoYVBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzY2ludERvdHM6IFNjaW50aWxsYXRpb25Eb3RbXSA9IFtdO1xuICBwcml2YXRlIHpvb21SYXlzOiB7IHByb2dyZXNzOiBudW1iZXI7IG91dGNvbWU6ICdzdHJhaWdodCcgfCAnZGVmbGVjdCcgfCAnYm91bmNlJzsgZGlyOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgYm91bmNlRmxhc2ggPSAwO1xuICBwcml2YXRlIHhyYXlGbGFzaCA9IDA7XG4gIHByaXZhdGUgY2xpY2tNYXJrZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IG9rOiBib29sZWFuOyBhbHBoYTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZWFtQWNjdW0gPSAwO1xuICBwcml2YXRlIGdlaWdlckFjY3VtID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyRG93bkluQ2FudmFzID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFN0YWdlMVN0YXRlKCk7XG4gICAgdGhpcy5yZXNldFN0YWdlMlN0YXRlKCk7XG4gICAgdGhpcy5yZXNldFN0YWdlM1N0YXRlKCk7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIHRoaXMuYnViYmxlcyA9IFtdO1xuICAgIHRoaXMuZmxha2VzID0gW107XG4gICAgdGhpcy5hbHBoYVBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuc2NpbnREb3RzID0gW107XG4gICAgdGhpcy56b29tUmF5cyA9IFtdO1xuICAgIHRoaXMuYm91bmNlRmxhc2ggPSAwO1xuICAgIHRoaXMueHJheUZsYXNoID0gMDtcbiAgICB0aGlzLmNsaWNrTWFya2VyID0gbnVsbDtcbiAgICB0aGlzLmJlYW1BY2N1bSA9IDA7XG4gICAgdGhpcy5nZWlnZXJBY2N1bSA9IDA7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnBvaW50ZXJEb3duSW5DYW52YXMgPSBmYWxzZTtcbiAgfVxuXG4gIHJlc2V0U3RhZ2UxU3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zMSA9IHtcbiAgICAgIHN0ZXA6IDEsXG4gICAgICBvcmVBZGRlZDogMCxcbiAgICAgIGRpc3NvbHZlUHJvZ3Jlc3M6IDAsXG4gICAgICBzZXR0bGVQcm9ncmVzczogMCxcbiAgICAgIGJhcml1bUFkZGVkOiBmYWxzZSxcbiAgICAgIGJhcml1bVByb2dyZXNzOiAwLFxuICAgICAgY3J5c3RhbEN5Y2xlOiAwLFxuICAgICAgY3J5c3RhbFBoYXNlOiAnaGVhdCcsXG4gICAgICBwdXJpdHk6IDAsXG4gICAgICByYWRpYXRpb246IDgsXG4gICAgICBsZWFkR2VhcjogZmFsc2UsXG4gICAgICBtYXhSYWRpYXRpb246IDgsXG4gICAgICBjb21wbGV0ZWQ6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICByZXNldFN0YWdlMlN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuczIgPSB7XG4gICAgICBzdHJhaWdodDogMCxcbiAgICAgIGRlZmxlY3RlZDogMCxcbiAgICAgIGJvdW5jZUJhY2tzOiAwLFxuICAgICAgY29udGludW91c0JlYW06IGZhbHNlLFxuICAgICAgZGVkdWN0aW9uVW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgY29tcGxldGVkOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgcmVzZXRTdGFnZTNTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnMzID0ge1xuICAgICAgYWN0aXZlUGF0aWVudDogMCxcbiAgICAgIHZvbHRhZ2VLdjogNDAsXG4gICAgICBzY2FubmVkUXVhbGl0eTogJ25vbmUnLFxuICAgICAgbG9jYXRlZEluanVyeTogZmFsc2UsXG4gICAgICB0cmVhdGVkOiBQQVRJRU5UX0NBU0VTLm1hcCgoKSA9PiBmYWxzZSksXG4gICAgICBvdmVyZXhwb3N1cmVzOiAwLFxuICAgICAgY29tcGxldGVkOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9iYWNrZHJvcCcsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2JhY2tkcm9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGl0Y2hibGVuZGVfb3JlJywgJ2Fzc2V0cy9zcHJpdGVzL3BpdGNoYmxlbmRlX29yZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhZGl1bV92aWFsJywgJ2Fzc2V0cy9zcHJpdGVzL3JhZGl1bV92aWFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFyaXVtX2phcicsICdhc3NldHMvc3ByaXRlcy9iYXJpdW1famFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGVhZF9hcHJvbicsICdhc3NldHMvc3ByaXRlcy9sZWFkX2Fwcm9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYWxwaGFfZW1pdHRlcicsICdhc3NldHMvc3ByaXRlcy9hbHBoYV9lbWl0dGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgneHJheV9hbWJ1bGFuY2UnLCAnYXNzZXRzL3Nwcml0ZXMveHJheV9hbWJ1bGFuY2UucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgdGhpcy52aWV3SCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gQmFja2dyb3VuZCBpbWFnZSArIGF0bW9zcGhlcmljIHNsYXRlIHZpZ25ldHRlXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCAnbGFiX2JhY2tkcm9wJykuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ1RpbnQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIsIHRoaXMudmlld1csIHRoaXMudmlld0gsIDB4MDcxMDFmLCAwLjQyKVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgdGhpcy5hbWJpZW50R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnN0YWdlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLm92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIFNlZWQgYW1iaWVudCBnbG93aW5nIGVtZXJhbGQgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLnZpZXdXLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy52aWV3SCxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB2eTogLTggLSBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIHI6IDEuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIGFscGhhOiAwLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBUaXRsZSBzaG93Y2FzZSBwcm9wc1xuICAgIHRoaXMudGl0bGVPcmUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGl0Y2hibGVuZGVfb3JlJykuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy50aXRsZVZpYWwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmFkaXVtX3ZpYWwnKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIFN0YWdlIDEgaW50ZXJhY3RpdmUgc3ByaXRlc1xuICAgIHRoaXMub3JlU3ByaXRlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBvcmUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ3BpdGNoYmxlbmRlX29yZScpXG4gICAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG4gICAgICBvcmUuc2V0RGF0YSgnb3JlSW5kZXgnLCBpKTtcbiAgICAgIG9yZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhZ2UgIT09IDEgfHwgdGhpcy5zMS5zdGVwICE9PSAxKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYWRkT3JlQ2h1bmsoaSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMub3JlU3ByaXRlcy5wdXNoKG9yZSk7XG4gICAgfVxuXG4gICAgdGhpcy5iYXJpdW1TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdiYXJpdW1famFyJylcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmJhcml1bVNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YWdlICE9PSAxIHx8IHRoaXMuczEuc3RlcCAhPT0gMykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudHJpZ2dlclN0YWdlMUFjdGlvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yYWRpdW1WaWFsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JhZGl1bV92aWFsJykuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5sZWFkQmFkZ2VTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdsZWFkX2Fwcm9uJylcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmxlYWRCYWRnZVNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YWdlICE9PSAxKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy50b2dnbGVMZWFkR2VhcigpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RhZ2UgMiBlbWl0dGVyIHNwcml0ZVxuICAgIHRoaXMuZW1pdHRlclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2FscGhhX2VtaXR0ZXInKVxuICAgICAgLnNldERlcHRoKDcpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuZW1pdHRlclNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YWdlICE9PSAyKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5maXJlQWxwaGFCdXJzdCg2KTtcbiAgICB9KTtcblxuICAgIC8vIFN0YWdlIDMgYW1idWxhbmNlIHNwcml0ZVxuICAgIHRoaXMuYW1idWxhbmNlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3hyYXlfYW1idWxhbmNlJykuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBDcmlzcCBkaWVnZXRpYyBhcHBhcmF0dXMgbGFiZWxzXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg5LDE2LDMwLDAuNzgpJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgIH07XG4gICAgdGhpcy5sZWFkTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdMRUFEIEdFQVInLCBsYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLnpvb21MYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0FUT01JQyBaT09NJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBDYW52YXMgcG9pbnRlciBoYW5kbGluZyBmb3IgU3RhZ2UgMiBmaXJpbmcgJiBTdGFnZSAzIFgtcmF5IHBsYXRlIGNsaWNraW5nXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5wb2ludGVyRG93bkluQ2FudmFzID0gdHJ1ZTtcblxuICAgICAgaWYgKHRoaXMuc3RhZ2UgPT09IDIpIHtcbiAgICAgICAgY29uc3QgZGlzdFRvUmluZyA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgICAgcG9pbnRlci54LFxuICAgICAgICAgIHBvaW50ZXIueSxcbiAgICAgICAgICB0aGlzLnJpbmdDZW50ZXIueCxcbiAgICAgICAgICB0aGlzLnJpbmdDZW50ZXIueVxuICAgICAgICApO1xuICAgICAgICBpZiAoZGlzdFRvUmluZyA8PSB0aGlzLnJpbmdDZW50ZXIuciArIDM2KSB7XG4gICAgICAgICAgdGhpcy5maXJlQWxwaGFCdXJzdCg1KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YWdlID09PSAzKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlWHJheVBsYXRlVGFwKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlckRvd25JbkNhbnZhcyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemUgbGlzdGVuZXIgd2l0aCBzaHV0ZG93biBjbGVhbnVwXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXQodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy5zeW5jU3ByaXRlVmlzaWJpbGl0eSgpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3JlYWR5Jyk7XG4gIH1cblxuICBwdWJsaWMgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDMyMCwgaCk7XG4gICAgY29uc3QgcG9ydHJhaXQgPSB0aGlzLnZpZXdIID4gdGhpcy52aWV3VyAqIDEuMDU7XG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4odGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG5cbiAgICAvLyBDb3Zlci1maXQgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh0aGlzLnZpZXdXIC8gMjA0OCwgdGhpcy52aWV3SCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuYmdUaW50LnNldFBvc2l0aW9uKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMikuc2V0U2l6ZSh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIC8vIFRpdGxlIHNob3djYXNlIHByb3BzXG4gICAgY29uc3QgdGl0bGVTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKG1pbkRpbSAvIDcwMCwgMC40NSwgMC45NSk7XG4gICAgdGhpcy50aXRsZU9yZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC4xNiwgdGhpcy52aWV3SCAqIDAuNzIpLnNldFNjYWxlKHRpdGxlU2NhbGUgKiAwLjg1KTtcbiAgICB0aGlzLnRpdGxlVmlhbC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC44NCwgdGhpcy52aWV3SCAqIDAuNykuc2V0U2NhbGUodGl0bGVTY2FsZSAqIDEuMDUpO1xuXG4gICAgLy8gU3RhZ2UgMSBsYXlvdXQgKGZsYXNrIGNlbnRlcmVkIGJldHdlZW4gdG9wIG9iamVjdGl2ZSBhbmQgYm90dG9tIGRvY2spXG4gICAgY29uc3QgY2VudGVyWSA9IHBvcnRyYWl0ID8gdGhpcy52aWV3SCAqIDAuNDggOiB0aGlzLnZpZXdIICogMC41MTtcbiAgICBjb25zdCBmbGFza1IgPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gKiAocG9ydHJhaXQgPyAwLjE4IDogMC4xNiksIDU0LCAxMDgpO1xuICAgIHRoaXMuZmxhc2tDZW50ZXIgPSB7IHg6IHRoaXMudmlld1cgKiAwLjUsIHk6IGNlbnRlclksIHI6IGZsYXNrUiB9O1xuXG4gICAgY29uc3Qgb3JlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChmbGFza1IgLyAyNjAsIDAuMjQsIDAuNDIpO1xuICAgIGNvbnN0IG9yZVNwYWNpbmcgPSBmbGFza1IgKiAwLjk1O1xuICAgIGNvbnN0IG9yZVkgPSBwb3J0cmFpdCA/IGNlbnRlclkgKyBmbGFza1IgKiAxLjU1IDogY2VudGVyWSArIGZsYXNrUiAqIDAuMzU7XG4gICAgY29uc3Qgb3JlQmFzZVggPSBwb3J0cmFpdCA/IHRoaXMudmlld1cgKiAwLjUgLSBvcmVTcGFjaW5nIDogdGhpcy52aWV3VyAqIDAuNSAtIGZsYXNrUiAqIDIuMzU7XG4gICAgdGhpcy5vcmVTcHJpdGVzLmZvckVhY2goKG9yZSwgaSkgPT4ge1xuICAgICAgaWYgKHBvcnRyYWl0KSB7XG4gICAgICAgIG9yZS5zZXRQb3NpdGlvbihvcmVCYXNlWCArIGkgKiBvcmVTcGFjaW5nLCBvcmVZKS5zZXRTY2FsZShvcmVTY2FsZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBvcmUuc2V0UG9zaXRpb24ob3JlQmFzZVgsIGNlbnRlclkgLSBmbGFza1IgKiAwLjc1ICsgaSAqIChmbGFza1IgKiAwLjgyKSkuc2V0U2NhbGUob3JlU2NhbGUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgcHJvcFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoZmxhc2tSIC8gMTcwLCAwLjMyLCAwLjYyKTtcbiAgICB0aGlzLmJhcml1bVNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKFxuICAgICAgICBwb3J0cmFpdCA/IHRoaXMudmlld1cgKiAwLjIyIDogdGhpcy52aWV3VyAqIDAuNSAtIGZsYXNrUiAqIDIuMjUsXG4gICAgICAgIHBvcnRyYWl0ID8gY2VudGVyWSArIGZsYXNrUiAqIDEuMzUgOiBjZW50ZXJZXG4gICAgICApXG4gICAgICAuc2V0U2NhbGUocHJvcFNjYWxlKTtcblxuICAgIHRoaXMucmFkaXVtVmlhbFNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKFxuICAgICAgICBwb3J0cmFpdCA/IHRoaXMudmlld1cgKiAwLjc4IDogdGhpcy52aWV3VyAqIDAuNSArIGZsYXNrUiAqIDIuMjUsXG4gICAgICAgIHBvcnRyYWl0ID8gY2VudGVyWSArIGZsYXNrUiAqIDEuMzUgOiBjZW50ZXJZXG4gICAgICApXG4gICAgICAuc2V0U2NhbGUocHJvcFNjYWxlICogMS4wNSk7XG5cbiAgICB0aGlzLmxlYWRCYWRnZVNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKFxuICAgICAgICBwb3J0cmFpdCA/IHRoaXMudmlld1cgKiAwLjgyIDogdGhpcy52aWV3VyAqIDAuNSArIGZsYXNrUiAqIDIuMjUsXG4gICAgICAgIHBvcnRyYWl0ID8gY2VudGVyWSAtIGZsYXNrUiAqIDEuMjUgOiBjZW50ZXJZIC0gZmxhc2tSICogMC4xXG4gICAgICApXG4gICAgICAuc2V0U2NhbGUocHJvcFNjYWxlICogMC43Mik7XG5cbiAgICAvLyBTdGFnZSAyIGxheW91dCAoQWxwaGEgRW1pdHRlciAtPiBDaXJjdWxhciBGbHVvcmVzY2VudCBTY3JlZW4gKyBHb2xkIEZvaWwgKyBBdG9taWMgWm9vbSBMZW5zKVxuICAgIGNvbnN0IHJpbmdSID0gUGhhc2VyLk1hdGguQ2xhbXAobWluRGltICogKHBvcnRyYWl0ID8gMC4yOCA6IDAuMjUpLCA4NiwgMTc1KTtcbiAgICBjb25zdCByaW5nWCA9IHBvcnRyYWl0ID8gdGhpcy52aWV3VyAqIDAuNTYgOiB0aGlzLnZpZXdXICogMC41O1xuICAgIGNvbnN0IHJpbmdZID0gcG9ydHJhaXQgPyB0aGlzLnZpZXdIICogMC40NCA6IHRoaXMudmlld0ggKiAwLjQ5O1xuICAgIHRoaXMucmluZ0NlbnRlciA9IHsgeDogcmluZ1gsIHk6IHJpbmdZLCByOiByaW5nUiB9O1xuXG4gICAgY29uc3QgZW1pdHRlclNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAocmluZ1IgLyAyNTAsIDAuMzYsIDAuNzIpO1xuICAgIHRoaXMuZW1pdHRlclNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKHJpbmdYIC0gcmluZ1IgLSAocG9ydHJhaXQgPyA1NCA6IDg4KSAqIChlbWl0dGVyU2NhbGUgLyAwLjU1KSwgcmluZ1kpXG4gICAgICAuc2V0U2NhbGUoZW1pdHRlclNjYWxlKTtcblxuICAgIGNvbnN0IHpvb21SID0gUGhhc2VyLk1hdGguQ2xhbXAocmluZ1IgKiAwLjQ0LCA0MiwgNzQpO1xuICAgIHRoaXMuem9vbUNlbnRlciA9IHBvcnRyYWl0XG4gICAgICA/IHsgeDogdGhpcy52aWV3VyAqIDAuNSwgeTogcmluZ1kgKyByaW5nUiArIHpvb21SICsgMTgsIHI6IHpvb21SIH1cbiAgICAgIDogeyB4OiBNYXRoLm1pbih0aGlzLnZpZXdXIC0gem9vbVIgLSAyNCwgcmluZ1ggKyByaW5nUiArIHpvb21SICsgMzYpLCB5OiByaW5nWSwgcjogem9vbVIgfTtcblxuICAgIC8vIFN0YWdlIDMgbGF5b3V0IChYLVJheSBSYWRpb2dyYXBoIExpZ2h0Ym94ICsgTW9iaWxlIEFtYnVsYW5jZSlcbiAgICBjb25zdCBwbGF0ZVcgPSBwb3J0cmFpdFxuICAgICAgPyBNYXRoLm1pbih0aGlzLnZpZXdXICogMC44NCwgMzQwKVxuICAgICAgOiBNYXRoLm1pbih0aGlzLnZpZXdXICogMC40NiwgNDYwKTtcbiAgICBjb25zdCBwbGF0ZUggPSBwb3J0cmFpdFxuICAgICAgPyBNYXRoLm1pbih0aGlzLnZpZXdIICogMC4zOCwgMzAwKVxuICAgICAgOiBNYXRoLm1pbih0aGlzLnZpZXdIICogMC41MiwgMzMwKTtcbiAgICBjb25zdCBwbGF0ZVggPSBwb3J0cmFpdCA/ICh0aGlzLnZpZXdXIC0gcGxhdGVXKSAvIDIgOiB0aGlzLnZpZXdXICogMC41NiAtIHBsYXRlVyAvIDI7XG4gICAgY29uc3QgcGxhdGVZID0gcG9ydHJhaXQgPyB0aGlzLnZpZXdIICogMC4yNSA6IHRoaXMudmlld0ggKiAwLjUgLSBwbGF0ZUggLyAyIC0gMTI7XG4gICAgdGhpcy5wbGF0ZVJlY3QgPSB7IHg6IHBsYXRlWCwgeTogcGxhdGVZLCB3OiBwbGF0ZVcsIGg6IHBsYXRlSCB9O1xuXG4gICAgY29uc3QgYW1iU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gLyA3ODAsIDAuMzUsIDAuNjgpO1xuICAgIGlmIChwb3J0cmFpdCkge1xuICAgICAgdGhpcy5hbWJ1bGFuY2VTcHJpdGVcbiAgICAgICAgLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHBsYXRlWSArIHBsYXRlSCArIDY0KVxuICAgICAgICAuc2V0U2NhbGUoYW1iU2NhbGUgKiAwLjg1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbWJ1bGFuY2VTcHJpdGVcbiAgICAgICAgLnNldFBvc2l0aW9uKE1hdGgubWF4KDEyMCwgcGxhdGVYIC0gMTUwICogYW1iU2NhbGUgLyAwLjUpLCBwbGF0ZVkgKyBwbGF0ZUggKiAwLjU4KVxuICAgICAgICAuc2V0U2NhbGUoYW1iU2NhbGUpO1xuICAgIH1cbiAgICB0aGlzLmxlYWRMYWJlbC5zZXRQb3NpdGlvbihcbiAgICAgIHRoaXMubGVhZEJhZGdlU3ByaXRlLngsXG4gICAgICB0aGlzLmxlYWRCYWRnZVNwcml0ZS55ICsgdGhpcy5sZWFkQmFkZ2VTcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNSArIDZcbiAgICApO1xuICAgIHRoaXMuem9vbUxhYmVsLnNldFBvc2l0aW9uKHRoaXMuem9vbUNlbnRlci54LCB0aGlzLnpvb21DZW50ZXIueSArIHRoaXMuem9vbUNlbnRlci5yICsgOCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKHRhcmdldFN0YWdlOiBTdGFnZUlkID0gMSwgdHJpZ2dlckludHJvQ29uY2VwdCA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNldFN0YWdlKHRhcmdldFN0YWdlLCB0cmlnZ2VySW50cm9Db25jZXB0KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTdGFnZShzdGFnZTogU3RhZ2VJZCwgdHJpZ2dlckludHJvQ29uY2VwdCA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlID0gc3RhZ2U7XG4gICAgdGhpcy5zMi5jb250aW51b3VzQmVhbSA9IGZhbHNlO1xuICAgIHRoaXMuY2xpY2tNYXJrZXIgPSBudWxsO1xuICAgIHRoaXMuc3luY1Nwcml0ZVZpc2liaWxpdHkoKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcblxuICAgIGlmICh0cmlnZ2VySW50cm9Db25jZXB0KSB7XG4gICAgICBpZiAoc3RhZ2UgPT09IDEpIHRoaXMubWF5YmVFbWl0Q29uY2VwdCgnZGlzc29sdmUnKTtcbiAgICAgIGlmIChzdGFnZSA9PT0gMikgdGhpcy5tYXliZUVtaXRDb25jZXB0KCdhbHBoYV9zY2F0dGVyaW5nJyk7XG4gICAgICBpZiAoc3RhZ2UgPT09IDMpIHRoaXMubWF5YmVFbWl0Q29uY2VwdCgneHJheV90cmlhZ2UnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbWF5YmVFbWl0Q29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoaWQpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ2NvbmNlcHQnLCBpZCk7XG4gIH1cblxuICBwdWJsaWMgc3luY1Nwcml0ZVZpc2liaWxpdHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUaXRsZSA9IHRoaXMuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGlzUzEgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc3RhZ2UgPT09IDE7XG4gICAgY29uc3QgaXNTMiA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zdGFnZSA9PT0gMjtcbiAgICBjb25zdCBpc1MzID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN0YWdlID09PSAzO1xuXG4gICAgdGhpcy50aXRsZU9yZS5zZXRWaXNpYmxlKGlzVGl0bGUpO1xuICAgIHRoaXMudGl0bGVWaWFsLnNldFZpc2libGUoaXNUaXRsZSk7XG5cbiAgICB0aGlzLm9yZVNwcml0ZXMuZm9yRWFjaCgob3JlLCBpZHgpID0+IHtcbiAgICAgIG9yZS5zZXRWaXNpYmxlKGlzUzEgJiYgdGhpcy5zMS5zdGVwID09PSAxICYmIGlkeCA+PSB0aGlzLnMxLm9yZUFkZGVkKTtcbiAgICB9KTtcbiAgICB0aGlzLmJhcml1bVNwcml0ZS5zZXRWaXNpYmxlKGlzUzEgJiYgdGhpcy5zMS5zdGVwID09PSAzICYmICF0aGlzLnMxLmJhcml1bUFkZGVkKTtcbiAgICB0aGlzLnJhZGl1bVZpYWxTcHJpdGUuc2V0VmlzaWJsZShpc1MxICYmIHRoaXMuczEuc3RlcCA9PT0gNCk7XG4gICAgdGhpcy5sZWFkQmFkZ2VTcHJpdGUuc2V0VmlzaWJsZShpc1MxICYmIHRoaXMuczEuc3RlcCAhPT0gNCk7XG4gICAgdGhpcy5sZWFkQmFkZ2VTcHJpdGUuc2V0QWxwaGEodGhpcy5zMS5sZWFkR2VhciA/IDEgOiAwLjQyKTtcbiAgICB0aGlzLmxlYWRMYWJlbC5zZXRWaXNpYmxlKGlzUzEgJiYgdGhpcy5zMS5zdGVwICE9PSA0KTtcblxuICAgIHRoaXMuZW1pdHRlclNwcml0ZS5zZXRWaXNpYmxlKGlzUzIpO1xuICAgIHRoaXMuem9vbUxhYmVsLnNldFZpc2libGUoaXNTMik7XG4gICAgdGhpcy5hbWJ1bGFuY2VTcHJpdGUuc2V0VmlzaWJsZShpc1MzKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFNUQUdFIDEgQUNUSU9OUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyB0b2dnbGVMZWFkR2VhcigpOiB2b2lkIHtcbiAgICB0aGlzLnMxLmxlYWRHZWFyID0gIXRoaXMuczEubGVhZEdlYXI7XG4gICAgdGhpcy5hdWRpbz8ucGxheVVpQ2xpY2soKTtcbiAgICB0aGlzLnN5bmNTcHJpdGVWaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5idXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICB0aGlzLnMxLmxlYWRHZWFyXG4gICAgICAgID8gJ0xlYWQtbGluZWQgYXByb24gJiBnYXVudGxldHMgZXF1aXBwZWQhIFJhZGlhdGlvbiBleHBvc3VyZSByZWR1Y2VkIGJ5IDc1JS4nXG4gICAgICAgIDogJ0xlYWQgZ2VhciByZW1vdmVkLiBXYXRjaCB5b3VyIFJhZGlhdGlvbiBTYWZldHkgTWV0ZXIhJ1xuICAgICk7XG4gICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgYWRkT3JlQ2h1bmsoaW5kZXg/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zMS5zdGVwICE9PSAxIHx8IHRoaXMuczEub3JlQWRkZWQgPj0gMykgcmV0dXJuO1xuICAgIGlmIChpbmRleCAhPT0gdW5kZWZpbmVkICYmIGluZGV4IDwgdGhpcy5zMS5vcmVBZGRlZCkgcmV0dXJuO1xuICAgIHRoaXMuczEub3JlQWRkZWQgPSBNYXRoLm1pbigzLCB0aGlzLnMxLm9yZUFkZGVkICsgMSk7XG4gICAgdGhpcy5zY29yZSArPSAzNTtcbiAgICB0aGlzLmFkZFJhZGlhdGlvbih0aGlzLnMxLmxlYWRHZWFyID8gMyA6IDExKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5R2xhc3NDbGluaygpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlCdWJibGVGaXp6KCk7XG4gICAgdGhpcy5zcGF3bkJ1YmJsZXMoOCk7XG4gICAgdGhpcy5zeW5jU3ByaXRlVmlzaWJpbGl0eSgpO1xuICAgIGlmICh0aGlzLnMxLm9yZUFkZGVkID09PSAzKSB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsICdBbGwgMyBwaXRjaGJsZW5kZSBjaHVua3MgYWRkZWQhIE5vdyBTdGlyICYgSGVhdCB0byBkaXNzb2x2ZS4nKTtcbiAgICB9XG4gICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclN0YWdlMUFjdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YWdlICE9PSAxKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zMS5zdGVwID09PSAxKSB7XG4gICAgICBpZiAodGhpcy5zMS5vcmVBZGRlZCA8IDMpIHtcbiAgICAgICAgdGhpcy5hZGRPcmVDaHVuaygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBTdGlyICYgSGVhdCB0byBkaXNzb2x2ZVxuICAgICAgdGhpcy5zMS5kaXNzb2x2ZVByb2dyZXNzID0gTWF0aC5taW4oMTAwLCB0aGlzLnMxLmRpc3NvbHZlUHJvZ3Jlc3MgKyAzNCk7XG4gICAgICB0aGlzLmFkZFJhZGlhdGlvbih0aGlzLnMxLmxlYWRHZWFyID8gMiA6IDgpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheUJ1YmJsZUZpenooKTtcbiAgICAgIHRoaXMuc3Bhd25CdWJibGVzKDEwKTtcbiAgICAgIGlmICh0aGlzLnMxLmRpc3NvbHZlUHJvZ3Jlc3MgPj0gMTAwKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgICAgICB0aGlzLnMxLnN0ZXAgPSAyO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5Q3J5c3RhbENoaW1lKDApO1xuICAgICAgICB0aGlzLnN5bmNTcHJpdGVWaXNpYmlsaXR5KCk7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgJ1BpdGNoYmxlbmRlIGRpc3NvbHZlZCEgUmVhZHkgdG8gc2V0dGxlIGhlYXZ5IG1pbmVyYWwgcmVzaWR1ZS4nKTtcbiAgICAgICAgdGhpcy5tYXliZUVtaXRDb25jZXB0KCdzZXR0bGUnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnMxLnN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMuczEuc2V0dGxlUHJvZ3Jlc3MgPSBNYXRoLm1pbigxMDAsIHRoaXMuczEuc2V0dGxlUHJvZ3Jlc3MgKyAzNCk7XG4gICAgICB0aGlzLmFkZFJhZGlhdGlvbih0aGlzLnMxLmxlYWRHZWFyID8gMiA6IDcpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheUZpbHRlcldob29zaCgpO1xuICAgICAgaWYgKHRoaXMuczEuc2V0dGxlUHJvZ3Jlc3MgPj0gMTAwKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTEwO1xuICAgICAgICB0aGlzLnMxLnN0ZXAgPSAzO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5Q3J5c3RhbENoaW1lKDEpO1xuICAgICAgICB0aGlzLnN5bmNTcHJpdGVWaXNpYmlsaXR5KCk7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgJ0hlYXZ5IHdhc3RlIGZpbHRlcmVkIG91dCEgQWRkIEJhcml1bSBDaGxvcmlkZSAoQmFDbDIpIG5leHQuJyk7XG4gICAgICAgIHRoaXMubWF5YmVFbWl0Q29uY2VwdCgnYmFyaXVtJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zMS5zdGVwID09PSAzKSB7XG4gICAgICBpZiAoIXRoaXMuczEuYmFyaXVtQWRkZWQpIHtcbiAgICAgICAgdGhpcy5zMS5iYXJpdW1BZGRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuczEuYmFyaXVtUHJvZ3Jlc3MgPSA0NTtcbiAgICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheUdsYXNzQ2xpbmsoKTtcbiAgICAgICAgdGhpcy5zcGF3blByZWNpcGl0YXRlKDI2KTtcbiAgICAgICAgdGhpcy5zeW5jU3ByaXRlVmlzaWJpbGl0eSgpO1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsICdCYUNsMiBhZGRlZCEgU3RpciBnZW50bHkgdG8gY28tcHJlY2lwaXRhdGUgdGhlIHRyYWNlIHJhZGl1bS4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuczEuYmFyaXVtUHJvZ3Jlc3MgPSBNYXRoLm1pbigxMDAsIHRoaXMuczEuYmFyaXVtUHJvZ3Jlc3MgKyA1NSk7XG4gICAgICAgIHRoaXMuYWRkUmFkaWF0aW9uKHRoaXMuczEubGVhZEdlYXIgPyAyIDogOCk7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlCdWJibGVGaXp6KCk7XG4gICAgICAgIHRoaXMuc3Bhd25QcmVjaXBpdGF0ZSgxOCk7XG4gICAgICAgIGlmICh0aGlzLnMxLmJhcml1bVByb2dyZXNzID49IDEwMCkge1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgICAgICAgIHRoaXMuczEuc3RlcCA9IDQ7XG4gICAgICAgICAgdGhpcy5zMS5jcnlzdGFsQ3ljbGUgPSAwO1xuICAgICAgICAgIHRoaXMuczEuY3J5c3RhbFBoYXNlID0gJ2hlYXQnO1xuICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXlDcnlzdGFsQ2hpbWUoMik7XG4gICAgICAgICAgdGhpcy5zeW5jU3ByaXRlVmlzaWJpbGl0eSgpO1xuICAgICAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgJ0NvLXByZWNpcGl0YXRlIGNvbGxlY3RlZCEgUGVyZm9ybSAzIEhlYXQgXHUyMTkyIENvb2wgY3J5c3RhbGxpemF0aW9uIGN5Y2xlcy4nKTtcbiAgICAgICAgICB0aGlzLm1heWJlRW1pdENvbmNlcHQoJ2NyeXN0YWxsaXplJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnMxLnN0ZXAgPT09IDQpIHtcbiAgICAgIC8vIFByaW1hcnkgYnV0dG9uID0gSGVhdFxuICAgICAgaWYgKHRoaXMuczEuY3J5c3RhbFBoYXNlID09PSAnaGVhdCcpIHtcbiAgICAgICAgdGhpcy5zMS5jcnlzdGFsUGhhc2UgPSAnY29vbCc7XG4gICAgICAgIHRoaXMuYWRkUmFkaWF0aW9uKHRoaXMuczEubGVhZEdlYXIgPyAzIDogMTApO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5QnViYmxlRml6eigpO1xuICAgICAgICB0aGlzLnNwYXduQnViYmxlcygxNCk7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgJ1NvbHV0aW9uIGhlYXRlZCEgTm93IHRhcCBDb29sICYgQ3J5c3RhbGxpemUgdG8gZ3JvdyBlbWVyYWxkIGNyeXN0YWxzLicpO1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclN0YWdlMVNlY29uZGFyeSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YWdlICE9PSAxIHx8IHRoaXMuczEuc3RlcCAhPT0gNCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnMxLmNyeXN0YWxQaGFzZSAhPT0gJ2Nvb2wnKSByZXR1cm47XG5cbiAgICB0aGlzLnMxLmNyeXN0YWxDeWNsZSArPSAxO1xuICAgIHRoaXMuczEucHVyaXR5ID0gdGhpcy5zMS5jcnlzdGFsQ3ljbGUgPT09IDEgPyAzOCA6IHRoaXMuczEuY3J5c3RhbEN5Y2xlID09PSAyID8gNzQgOiAxMDA7XG4gICAgdGhpcy5zMS5jcnlzdGFsUGhhc2UgPSAnaGVhdCc7XG4gICAgdGhpcy5zY29yZSArPSA5MDtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5Q3J5c3RhbENoaW1lKHRoaXMuczEuY3J5c3RhbEN5Y2xlKTtcblxuICAgIGlmICh0aGlzLnMxLmNyeXN0YWxDeWNsZSA+PSAzKSB7XG4gICAgICB0aGlzLnMxLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgICBjb25zdCBzYWZldHlCb251cyA9IHRoaXMuczEubWF4UmFkaWF0aW9uIDwgNjAgPyAxNTAgOiA2MDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gc2FmZXR5Qm9udXM7XG4gICAgICB0aGlzLmNvbXBsZXRlZFN0YWdlcy5hZGQoMSk7XG4gICAgICBpZiAodGhpcy51bmxvY2tlZFN0YWdlIDwgMikgdGhpcy51bmxvY2tlZFN0YWdlID0gMjtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlEaXNjb3ZlcnlDaGltZSgpO1xuICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzdGFnZUNvbXBsZXRlJywgMSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5idXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICBgQ3ljbGUgJHt0aGlzLnMxLmNyeXN0YWxDeWNsZX0vMyBjb21wbGV0ZSEgUmFkaXVtIHB1cml0eSByZWFjaGVkICR7dGhpcy5zMS5wdXJpdHl9JS5gXG4gICAgKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkUmFkaWF0aW9uKGFtb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zMS5yYWRpYXRpb24gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnMxLnJhZGlhdGlvbiArIGFtb3VudCwgMCwgMTAwKTtcbiAgICBpZiAodGhpcy5zMS5yYWRpYXRpb24gPiB0aGlzLnMxLm1heFJhZGlhdGlvbikge1xuICAgICAgdGhpcy5zMS5tYXhSYWRpYXRpb24gPSB0aGlzLnMxLnJhZGlhdGlvbjtcbiAgICB9XG4gICAgaWYgKHRoaXMuczEucmFkaWF0aW9uID49IDc1ICYmICF0aGlzLnMxLmxlYWRHZWFyKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5V2FybmluZ0JlZXAoKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgJ0hpZ2ggcmFkaWF0aW9uISBFcXVpcCBMZWFkIEdlYXIgdG8gc2hpZWxkIHlvdXJzZWxmLicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdWJibGVzKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMuYnViYmxlcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5mbGFza0NlbnRlci54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5mbGFza0NlbnRlci5yICogMS4xLFxuICAgICAgICB5OiB0aGlzLmZsYXNrQ2VudGVyLnkgKyB0aGlzLmZsYXNrQ2VudGVyLnIgKiAwLjQ1LFxuICAgICAgICB2eTogLTM4IC0gTWF0aC5yYW5kb20oKSAqIDQ1LFxuICAgICAgICByOiAzICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QcmVjaXBpdGF0ZShjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLmZsYWtlcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5mbGFza0NlbnRlci54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5mbGFza0NlbnRlci5yICogMS4yLFxuICAgICAgICB5OiB0aGlzLmZsYXNrQ2VudGVyLnkgLSB0aGlzLmZsYXNrQ2VudGVyLnIgKiAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDIwLFxuICAgICAgICB2eTogMjggKyBNYXRoLnJhbmRvbSgpICogMzUsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgcjogMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFNUQUdFIDIgQUNUSU9OUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyBmaXJlQWxwaGFCdXJzdChjb3VudCA9IDEwKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGFnZSAhPT0gMikgcmV0dXJuO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5zcGF3bkFscGhhUGFydGljbGUoaSAqIDE0KTtcbiAgICB9XG4gICAgdGhpcy5hdWRpbz8ucGxheUFscGhhUGluZygpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUNvbnRpbnVvdXNCZWFtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhZ2UgIT09IDIpIHJldHVybjtcbiAgICB0aGlzLnMyLmNvbnRpbnVvdXNCZWFtID0gIXRoaXMuczIuY29udGludW91c0JlYW07XG4gICAgdGhpcy5hdWRpbz8ucGxheVVpQ2xpY2soKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25BbHBoYVBhcnRpY2xlKG9mZnNldFggPSAwKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5lbWl0dGVyU3ByaXRlLnggKyB0aGlzLmVtaXR0ZXJTcHJpdGUuZGlzcGxheVdpZHRoICogMC40MiAtIG9mZnNldFg7XG4gICAgY29uc3Qgc3RhcnRZID0gdGhpcy5yaW5nQ2VudGVyLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4O1xuICAgIGNvbnN0IHRvdGFsRmlyZWQgPSB0aGlzLnMyLnN0cmFpZ2h0ICsgdGhpcy5zMi5kZWZsZWN0ZWQgKyB0aGlzLnMyLmJvdW5jZUJhY2tzICsgdGhpcy5hbHBoYVBhcnRpY2xlcy5sZW5ndGg7XG5cbiAgICAvLyBHdWFyYW50ZWUgb2JzZXJ2YWJsZSBib3VuY2UtYmFja3Mgd2hpbGUga2VlcGluZyByZWFsaXN0aWMgZmVlbCAofjg1JSBzdHJhaWdodCwgfjExLjUlIGRlZmxlY3QsIH4zLjUlIGJvdW5jZSlcbiAgICBsZXQgb3V0Y29tZTogJ3N0cmFpZ2h0JyB8ICdkZWZsZWN0JyB8ICdib3VuY2UnO1xuICAgIGNvbnN0IHJvbGwgPSBNYXRoLnJhbmRvbSgpO1xuICAgIGlmICgodG90YWxGaXJlZCA9PT0gMTggfHwgdG90YWxGaXJlZCA9PT0gNDIpICYmIHRoaXMuczIuYm91bmNlQmFja3MgPCAyKSB7XG4gICAgICBvdXRjb21lID0gJ2JvdW5jZSc7XG4gICAgfSBlbHNlIGlmIChyb2xsIDwgMC4wMzgpIHtcbiAgICAgIG91dGNvbWUgPSAnYm91bmNlJztcbiAgICB9IGVsc2UgaWYgKHJvbGwgPCAwLjE1NSkge1xuICAgICAgb3V0Y29tZSA9ICdkZWZsZWN0JztcbiAgICB9IGVsc2Uge1xuICAgICAgb3V0Y29tZSA9ICdzdHJhaWdodCc7XG4gICAgfVxuXG4gICAgY29uc3Qgc3BlZWQgPSAzODAgKyBNYXRoLnJhbmRvbSgpICogNzA7XG4gICAgdGhpcy5hbHBoYVBhcnRpY2xlcy5wdXNoKHtcbiAgICAgIHg6IHN0YXJ0WCxcbiAgICAgIHk6IHN0YXJ0WSxcbiAgICAgIHZ4OiBzcGVlZCxcbiAgICAgIHZ5OiAwLFxuICAgICAgcGhhc2U6ICd0b0ZvaWwnLFxuICAgICAgb3V0Y29tZSxcbiAgICAgIHRyYWlsOiBbeyB4OiBzdGFydFgsIHk6IHN0YXJ0WSB9XSxcbiAgICAgIGFsaXZlOiB0cnVlLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbXBsZXRlU3RhZ2UyRGVkdWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnMyLmNvbXBsZXRlZCkgcmV0dXJuO1xuICAgIHRoaXMuczIuY29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLnMyLmNvbnRpbnVvdXNCZWFtID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSArPSAzMDA7XG4gICAgdGhpcy5jb21wbGV0ZWRTdGFnZXMuYWRkKDIpO1xuICAgIGlmICh0aGlzLnVubG9ja2VkU3RhZ2UgPCAzKSB0aGlzLnVubG9ja2VkU3RhZ2UgPSAzO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlEaXNjb3ZlcnlDaGltZSgpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3N0YWdlQ29tcGxldGUnLCAyKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFNUQUdFIDMgQUNUSU9OUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyBzZWxlY3RQYXRpZW50KGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoaW5kZXggPCAwIHx8IGluZGV4ID49IFBBVElFTlRfQ0FTRVMubGVuZ3RoKSByZXR1cm47XG4gICAgdGhpcy5zMy5hY3RpdmVQYXRpZW50ID0gaW5kZXg7XG4gICAgdGhpcy5zMy5zY2FubmVkUXVhbGl0eSA9ICdub25lJztcbiAgICB0aGlzLnMzLmxvY2F0ZWRJbmp1cnkgPSBmYWxzZTtcbiAgICB0aGlzLmNsaWNrTWFya2VyID0gbnVsbDtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNldFhyYXlWb2x0YWdlKGt2OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnMzLnZvbHRhZ2VLdiA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQoa3YpLCAyNSwgMTAwKTtcbiAgICAvLyBDaGFuZ2luZyB2b2x0YWdlIGNsZWFycyBwcmV2aW91cyBwbGF0ZSB1bnRpbCByZS1zY2FubmVkXG4gICAgaWYgKHRoaXMuczMuc2Nhbm5lZFF1YWxpdHkgIT09ICdub25lJyAmJiAhdGhpcy5zMy50cmVhdGVkW3RoaXMuczMuYWN0aXZlUGF0aWVudF0pIHtcbiAgICAgIHRoaXMuczMuc2Nhbm5lZFF1YWxpdHkgPSAnbm9uZSc7XG4gICAgICB0aGlzLnMzLmxvY2F0ZWRJbmp1cnkgPSBmYWxzZTtcbiAgICAgIHRoaXMuY2xpY2tNYXJrZXIgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBjYXB0dXJlWHJheSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YWdlICE9PSAzKSByZXR1cm47XG4gICAgY29uc3QgcCA9IFBBVElFTlRfQ0FTRVNbdGhpcy5zMy5hY3RpdmVQYXRpZW50XTtcbiAgICB0aGlzLnhyYXlGbGFzaCA9IDE7XG4gICAgdGhpcy5jbGlja01hcmtlciA9IG51bGw7XG4gICAgdGhpcy5zMy5sb2NhdGVkSW5qdXJ5ID0gZmFsc2U7XG5cbiAgICBpZiAodGhpcy5zMy52b2x0YWdlS3YgPCBwLm1pbkt2KSB7XG4gICAgICB0aGlzLnMzLnNjYW5uZWRRdWFsaXR5ID0gJ3VuZGVyJztcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlYcmF5U2h1dHRlcihmYWxzZSk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsIGBVbmRlcmV4cG9zZWQgKCR7dGhpcy5zMy52b2x0YWdlS3Z9IGtWKS4gSW5jcmVhc2UgdHViZSB2b2x0YWdlIHRvIHBlbmV0cmF0ZSB0aGUgYm9uZSBjbGVhcmx5IWApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zMy52b2x0YWdlS3YgPiBwLm1heEt2KSB7XG4gICAgICB0aGlzLnMzLnNjYW5uZWRRdWFsaXR5ID0gJ292ZXInO1xuICAgICAgdGhpcy5zMy5vdmVyZXhwb3N1cmVzICs9IDE7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5WHJheVNodXR0ZXIodHJ1ZSk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5V2FybmluZ0JlZXAoKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgYE92ZXJleHBvc2VkICgke3RoaXMuczMudm9sdGFnZUt2fSBrVikhIExvd2VyIHZvbHRhZ2UgdG8gcHJvdGVjdCB0aGUgcGF0aWVudCBhbmQgc2hhcnBlbiBkZXRhaWwuYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuczMuc2Nhbm5lZFF1YWxpdHkgPSAnY2xlYXInO1xuICAgICAgdGhpcy5zY29yZSArPSA2MDtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlYcmF5U2h1dHRlcihmYWxzZSk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5Q3J5c3RhbENoaW1lKDEpO1xuICAgICAgdGhpcy5idXMuZW1pdCgndG9hc3QnLCBgQ3Jpc3AgcmFkaW9ncmFwaCEgTm93IHRhcCBkaXJlY3RseSBvbiB0aGUgJHtwLmluanVyeVR5cGUgPT09ICdmcmFjdHVyZScgPyAnYm9uZSBmcmFjdHVyZScgOiAnbG9kZ2VkIG1ldGFsIGZyYWdtZW50J30gb24gdGhlIFgtcmF5IHBsYXRlLmApO1xuICAgIH1cbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlWHJheVBsYXRlVGFwKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHksIHcsIGggfSA9IHRoaXMucGxhdGVSZWN0O1xuICAgIGlmIChweCA8IHggfHwgcHggPiB4ICsgdyB8fCBweSA8IHkgfHwgcHkgPiB5ICsgaCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcCA9IFBBVElFTlRfQ0FTRVNbdGhpcy5zMy5hY3RpdmVQYXRpZW50XTtcbiAgICBpZiAodGhpcy5zMy50cmVhdGVkW3AuaWRdKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zMy5zY2FubmVkUXVhbGl0eSAhPT0gJ2NsZWFyJykge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVdhcm5pbmdCZWVwKCk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsICdGaXJzdCBhZGp1c3Qgdm9sdGFnZSAoa1YpIGFuZCB0YXAgQ2FwdHVyZSBYLVJheSBmb3IgYSBjbGVhciBpbWFnZSEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBueCA9IChweCAtIHgpIC8gdztcbiAgICBjb25zdCBueSA9IChweSAtIHkpIC8gaDtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChueCAtIHAudGFyZ2V0WCwgbnkgLSBwLnRhcmdldFkpO1xuICAgIGlmIChkaXN0IDw9IHAudGFyZ2V0UmFkaXVzKSB7XG4gICAgICB0aGlzLnMzLmxvY2F0ZWRJbmp1cnkgPSB0cnVlO1xuICAgICAgdGhpcy5jbGlja01hcmtlciA9IHsgeDogeCArIHAudGFyZ2V0WCAqIHcsIHk6IHkgKyBwLnRhcmdldFkgKiBoLCBvazogdHJ1ZSwgYWxwaGE6IDEgfTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlDcnlzdGFsQ2hpbWUoMik7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsIGBUYXJnZXQgbG9ja2VkOiAke3AuaW5qdXJ5TGFiZWx9ISBUYXAgQ29uZmlybSAmIFRyZWF0LmApO1xuICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2xpY2tNYXJrZXIgPSB7IHg6IHB4LCB5OiBweSwgb2s6IGZhbHNlLCBhbHBoYTogMSB9O1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVdhcm5pbmdCZWVwKCk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KFxuICAgICAgICAndG9hc3QnLFxuICAgICAgICBwLmluanVyeVR5cGUgPT09ICdmcmFjdHVyZSdcbiAgICAgICAgICA/ICdObyBicmVhayByaWdodCB0aGVyZVx1MjAxNGxvb2sgZm9yIHRoZSBkYXJrIGphZ2dlZCBjcmFjayBsaW5lIGFjcm9zcyB0aGUgYm9uZSEnXG4gICAgICAgICAgOiAnTm90IHRoZXJlXHUyMDE0bG9vayBmb3IgdGhlIGJyaWdodCB3aGl0ZSBtZXRhbGxpYyBzcGVjayBsb2RnZWQgYmVzaWRlIHRoZSBib25lcyEnXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjb25maXJtVHJlYXRQYXRpZW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhZ2UgIT09IDMpIHJldHVybjtcbiAgICBjb25zdCBwID0gUEFUSUVOVF9DQVNFU1t0aGlzLnMzLmFjdGl2ZVBhdGllbnRdO1xuICAgIGlmICghdGhpcy5zMy5sb2NhdGVkSW5qdXJ5IHx8IHRoaXMuczMudHJlYXRlZFtwLmlkXSkgcmV0dXJuO1xuXG4gICAgdGhpcy5zMy50cmVhdGVkW3AuaWRdID0gdHJ1ZTtcbiAgICB0aGlzLnNjb3JlICs9IDE4MDtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5RGlzY292ZXJ5Q2hpbWUoKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsIHAudHJlYXRtZW50Tm90ZSk7XG5cbiAgICBjb25zdCBhbGxEb25lID0gdGhpcy5zMy50cmVhdGVkLmV2ZXJ5KEJvb2xlYW4pO1xuICAgIGlmIChhbGxEb25lKSB7XG4gICAgICB0aGlzLnMzLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgICB0aGlzLmNvbXBsZXRlZFN0YWdlcy5hZGQoMyk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2FsbENvbXBsZXRlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQXV0by1hZHZhbmNlIHRvIG5leHQgdW50cmVhdGVkIHBhdGllbnRcbiAgICBjb25zdCBuZXh0SWR4ID0gdGhpcy5zMy50cmVhdGVkLmZpbmRJbmRleCgodCkgPT4gIXQpO1xuICAgIGlmIChuZXh0SWR4ID49IDApIHtcbiAgICAgIHRoaXMuc2VsZWN0UGF0aWVudChuZXh0SWR4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gVVBEQVRFICYgUkVOREVSIExPT1AgPT09PT09PT09PT09PT09PT09PT1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLmRyYXdTY2VuZSgpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBVcGRhdGUgYW1iaWVudCBmbG9hdGluZyBlbWVyYWxkIG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0ueSA8IC0xMCkge1xuICAgICAgICBtLnkgPSB0aGlzLnZpZXdIICsgMTA7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCkgKiB0aGlzLnZpZXdXO1xuICAgICAgfVxuICAgICAgaWYgKG0ueCA8IC0xMCkgbS54ID0gdGhpcy52aWV3VyArIDEwO1xuICAgICAgaWYgKG0ueCA+IHRoaXMudmlld1cgKyAxMCkgbS54ID0gLTEwO1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSBib2JiaW5nIG9uIHRpdGxlIHNjcmVlbiBwcm9wc1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZVZpYWwueSA9IHRoaXMudmlld0ggKiAwLjcgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjEpICogNztcbiAgICAgIHRoaXMudGl0bGVPcmUueSA9IHRoaXMudmlld0ggKiAwLjcyICsgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMS43KSAqIDU7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIFN0YWdlIDEgc2ltdWxhdGlvbjogcmFkaWF0aW9uIGNvb2xpbmcsIGJ1YmJsZXMsIHByZWNpcGl0YXRlLCBHZWlnZXIgY2xpY2tzXG4gICAgaWYgKHRoaXMuc3RhZ2UgPT09IDEpIHtcbiAgICAgIGNvbnN0IGRlY2F5UmF0ZSA9IHRoaXMuczEubGVhZEdlYXIgPyA1LjUgOiAyLjI7XG4gICAgICBjb25zdCBiYXNlUmFkID0gdGhpcy5zMS5zdGVwID49IDMgPyAxMiA6IDU7XG4gICAgICBpZiAodGhpcy5zMS5yYWRpYXRpb24gPiBiYXNlUmFkKSB7XG4gICAgICAgIGNvbnN0IHByZXYgPSBNYXRoLnJvdW5kKHRoaXMuczEucmFkaWF0aW9uKTtcbiAgICAgICAgdGhpcy5zMS5yYWRpYXRpb24gPSBNYXRoLm1heChiYXNlUmFkLCB0aGlzLnMxLnJhZGlhdGlvbiAtIGRlY2F5UmF0ZSAqIGR0KTtcbiAgICAgICAgaWYgKE1hdGgucm91bmQodGhpcy5zMS5yYWRpYXRpb24pICE9PSBwcmV2KSB7XG4gICAgICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2VpZ2VyIGNvdW50ZXIgYW1iaWVudCBjbGlja3MgcHJvcG9ydGlvbmFsIHRvIHJhZGlhdGlvblxuICAgICAgdGhpcy5nZWlnZXJBY2N1bSArPSBkdDtcbiAgICAgIGNvbnN0IGdlaWdlckludGVydmFsID0gUGhhc2VyLk1hdGguQ2xhbXAoMS42IC0gKHRoaXMuczEucmFkaWF0aW9uIC8gMTAwKSAqIDEuMzUsIDAuMjIsIDEuNik7XG4gICAgICBpZiAodGhpcy5nZWlnZXJBY2N1bSA+PSBnZWlnZXJJbnRlcnZhbCkge1xuICAgICAgICB0aGlzLmdlaWdlckFjY3VtID0gMDtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheUdlaWdlckNsaWNrKCk7XG4gICAgICB9XG5cbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1YmJsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMuYnViYmxlc1tpXTtcbiAgICAgICAgYi55ICs9IGIudnkgKiBkdDtcbiAgICAgICAgYi5hbHBoYSAtPSBkdCAqIDAuODU7XG4gICAgICAgIGlmIChiLmFscGhhIDw9IDAgfHwgYi55IDwgdGhpcy5mbGFza0NlbnRlci55IC0gdGhpcy5mbGFza0NlbnRlci5yICogMC45KSB7XG4gICAgICAgICAgdGhpcy5idWJibGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBmb3IgKGxldCBpID0gdGhpcy5mbGFrZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmxha2VzW2ldO1xuICAgICAgICBmLnkgKz0gZi52eSAqIGR0O1xuICAgICAgICBmLnggKz0gZi52eCAqIGR0O1xuICAgICAgICBpZiAoZi55ID4gdGhpcy5mbGFza0NlbnRlci55ICsgdGhpcy5mbGFza0NlbnRlci5yICogMC42NSkge1xuICAgICAgICAgIHRoaXMuZmxha2VzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN0YWdlIDIgc2ltdWxhdGlvbjogY29udGludW91cyBiZWFtLCBhbHBoYSBwYXJ0aWNsZSBmbGlnaHQgJiBzY2F0dGVyaW5nXG4gICAgaWYgKHRoaXMuc3RhZ2UgPT09IDIpIHtcbiAgICAgIGlmICh0aGlzLnMyLmNvbnRpbnVvdXNCZWFtIHx8IHRoaXMucG9pbnRlckRvd25JbkNhbnZhcykge1xuICAgICAgICB0aGlzLmJlYW1BY2N1bSArPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuYmVhbUFjY3VtID49IDAuMDg1KSB7XG4gICAgICAgICAgdGhpcy5iZWFtQWNjdW0gPSAwO1xuICAgICAgICAgIHRoaXMuc3Bhd25BbHBoYVBhcnRpY2xlKDApO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5yaW5nQ2VudGVyLng7XG4gICAgICBjb25zdCBjeSA9IHRoaXMucmluZ0NlbnRlci55O1xuICAgICAgY29uc3QgcnIgPSB0aGlzLnJpbmdDZW50ZXIucjtcbiAgICAgIGxldCBzdGF0c0NoYW5nZWQgPSBmYWxzZTtcblxuICAgICAgZm9yIChsZXQgaSA9IHRoaXMuYWxwaGFQYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMuYWxwaGFQYXJ0aWNsZXNbaV07XG4gICAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIHAudHJhaWwucHVzaCh7IHg6IHAueCwgeTogcC55IH0pO1xuICAgICAgICBpZiAocC50cmFpbC5sZW5ndGggPiA5KSBwLnRyYWlsLnNoaWZ0KCk7XG5cbiAgICAgICAgLy8gSGl0IHRoZSBnb2xkIGZvaWwgYXQgeCA9PT0gY3hcbiAgICAgICAgaWYgKHAucGhhc2UgPT09ICd0b0ZvaWwnICYmIHAueCA+PSBjeCkge1xuICAgICAgICAgIHAueCA9IGN4O1xuICAgICAgICAgIHAucGhhc2UgPSAnYWZ0ZXJGb2lsJztcbiAgICAgICAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QocC52eCwgcC52eSk7XG4gICAgICAgICAgbGV0IGFuZ2xlUmFkID0gMDtcblxuICAgICAgICAgIGlmIChwLm91dGNvbWUgPT09ICdzdHJhaWdodCcpIHtcbiAgICAgICAgICAgIGFuZ2xlUmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQpO1xuICAgICAgICAgIH0gZWxzZSBpZiAocC5vdXRjb21lID09PSAnZGVmbGVjdCcpIHtcbiAgICAgICAgICAgIGNvbnN0IHNpZ24gPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gLTEgOiAxO1xuICAgICAgICAgICAgYW5nbGVSYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChzaWduICogKDIyICsgTWF0aC5yYW5kb20oKSAqIDEwNSkpO1xuICAgICAgICAgICAgdGhpcy5hdWRpbz8ucGxheUFscGhhRGVmbGVjdCgpO1xuICAgICAgICAgICAgdGhpcy56b29tUmF5cy5wdXNoKHsgcHJvZ3Jlc3M6IDAsIG91dGNvbWU6ICdkZWZsZWN0JywgZGlyOiBzaWduIH0pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAvLyBCb3VuY2UgYmFjayFcbiAgICAgICAgICAgIGNvbnN0IHNpZ24gPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gLTEgOiAxO1xuICAgICAgICAgICAgYW5nbGVSYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChzaWduICogKDE0OCArIE1hdGgucmFuZG9tKCkgKiAyNikpO1xuICAgICAgICAgICAgdGhpcy5ib3VuY2VGbGFzaCA9IDE7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5QWxwaGFCb3VuY2VCYWNrKCk7XG4gICAgICAgICAgICB0aGlzLnpvb21SYXlzLnB1c2goeyBwcm9ncmVzczogMCwgb3V0Y29tZTogJ2JvdW5jZScsIGRpcjogc2lnbiB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcC52eCA9IE1hdGguY29zKGFuZ2xlUmFkKSAqIHNwZWVkO1xuICAgICAgICAgIHAudnkgPSBNYXRoLnNpbihhbmdsZVJhZCkgKiBzcGVlZDtcblxuICAgICAgICAgIGlmIChwLm91dGNvbWUgPT09ICdzdHJhaWdodCcgJiYgTWF0aC5yYW5kb20oKSA8IDAuMjUpIHtcbiAgICAgICAgICAgIHRoaXMuem9vbVJheXMucHVzaCh7IHByb2dyZXNzOiAwLCBvdXRjb21lOiAnc3RyYWlnaHQnLCBkaXI6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAtMSA6IDEgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgY29sbGlzaW9uIHdpdGggY2lyY3VsYXIgZmx1b3Jlc2NlbnQgc2NyZWVuXG4gICAgICAgIGlmIChwLnBoYXNlID09PSAnYWZ0ZXJGb2lsJykge1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHAueCAtIGN4LCBwLnkgLSBjeSk7XG4gICAgICAgICAgaWYgKGRpc3QgPj0gcnIgLSA0KSB7XG4gICAgICAgICAgICBjb25zdCBoaXRBbmdsZSA9IE1hdGguYXRhbjIocC55IC0gY3ksIHAueCAtIGN4KTtcbiAgICAgICAgICAgIGNvbnN0IGRvdENvbG9yID1cbiAgICAgICAgICAgICAgcC5vdXRjb21lID09PSAnYm91bmNlJyA/IDB4ZmJiZjI0IDogcC5vdXRjb21lID09PSAnZGVmbGVjdCcgPyAweDM4YmRmOCA6IDB4MzRkMzk5O1xuICAgICAgICAgICAgdGhpcy5zY2ludERvdHMucHVzaCh7XG4gICAgICAgICAgICAgIGFuZ2xlOiBoaXRBbmdsZSxcbiAgICAgICAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgICAgICAgIGNvbG9yOiBkb3RDb2xvcixcbiAgICAgICAgICAgICAgcmFkaXVzOiBwLm91dGNvbWUgPT09ICdib3VuY2UnID8gNyA6IDQuNSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgaWYgKHRoaXMuc2NpbnREb3RzLmxlbmd0aCA+IDE0MCkgdGhpcy5zY2ludERvdHMuc2hpZnQoKTtcblxuICAgICAgICAgICAgaWYgKHAub3V0Y29tZSA9PT0gJ3N0cmFpZ2h0JykgdGhpcy5zMi5zdHJhaWdodCArPSAxO1xuICAgICAgICAgICAgZWxzZSBpZiAocC5vdXRjb21lID09PSAnZGVmbGVjdCcpIHRoaXMuczIuZGVmbGVjdGVkICs9IDE7XG4gICAgICAgICAgICBlbHNlIHRoaXMuczIuYm91bmNlQmFja3MgKz0gMTtcblxuICAgICAgICAgICAgdGhpcy5zY29yZSArPSBwLm91dGNvbWUgPT09ICdib3VuY2UnID8gMjUgOiBwLm91dGNvbWUgPT09ICdkZWZsZWN0JyA/IDYgOiAyO1xuICAgICAgICAgICAgY29uc3QgdG90YWwgPSB0aGlzLnMyLnN0cmFpZ2h0ICsgdGhpcy5zMi5kZWZsZWN0ZWQgKyB0aGlzLnMyLmJvdW5jZUJhY2tzO1xuICAgICAgICAgICAgaWYgKCF0aGlzLnMyLmRlZHVjdGlvblVubG9ja2VkICYmIHRvdGFsID49IDQ1ICYmIHRoaXMuczIuYm91bmNlQmFja3MgPj0gMSkge1xuICAgICAgICAgICAgICB0aGlzLnMyLmRlZHVjdGlvblVubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgdGhpcy5idXMuZW1pdCgndG9hc3QnLCAnRW5vdWdoIHNjYXR0ZXJpbmcgZGF0YSBjb2xsZWN0ZWQhIFRhcCBcIkRlZHVjZSBTdHJ1Y3R1cmVcIiB0byBzaGFyZSB5b3VyIGNvbmNsdXNpb24uJyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzdGF0c0NoYW5nZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5hbHBoYVBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzdGF0c0NoYW5nZWQpIHtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlY2F5IHNjaW50aWxsYXRpb24gZmxhc2hlcyAmIHpvb20gcmF5c1xuICAgICAgZm9yIChjb25zdCBkb3Qgb2YgdGhpcy5zY2ludERvdHMpIHtcbiAgICAgICAgZG90LmFscGhhID0gTWF0aC5tYXgoMC4yOCwgZG90LmFscGhhIC0gZHQgKiAwLjIyKTtcbiAgICAgIH1cbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLnpvb21SYXlzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIHRoaXMuem9vbVJheXNbaV0ucHJvZ3Jlc3MgKz0gZHQgKiAxLjQ7XG4gICAgICAgIGlmICh0aGlzLnpvb21SYXlzW2ldLnByb2dyZXNzID49IDEpIHRoaXMuem9vbVJheXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYm91bmNlRmxhc2ggPiAwKSB0aGlzLmJvdW5jZUZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5ib3VuY2VGbGFzaCAtIGR0ICogMi4yKTtcbiAgICB9XG5cbiAgICAvLyBTdGFnZSAzIHZpc3VhbCBkZWNheVxuICAgIGlmICh0aGlzLnN0YWdlID09PSAzKSB7XG4gICAgICBpZiAodGhpcy54cmF5Rmxhc2ggPiAwKSB0aGlzLnhyYXlGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMueHJheUZsYXNoIC0gZHQgKiAyLjYpO1xuICAgICAgaWYgKHRoaXMuY2xpY2tNYXJrZXIgJiYgIXRoaXMuY2xpY2tNYXJrZXIub2spIHtcbiAgICAgICAgdGhpcy5jbGlja01hcmtlci5hbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuY2xpY2tNYXJrZXIuYWxwaGEgLSBkdCAqIDEuMyk7XG4gICAgICAgIGlmICh0aGlzLmNsaWNrTWFya2VyLmFscGhhIDw9IDApIHRoaXMuY2xpY2tNYXJrZXIgPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NjZW5lKCk6IHZvaWQge1xuICAgIHRoaXMuYW1iaWVudEdmeC5jbGVhcigpO1xuICAgIHRoaXMuc3RhZ2VHZnguY2xlYXIoKTtcbiAgICB0aGlzLm92ZXJsYXlHZnguY2xlYXIoKTtcblxuICAgIC8vIERyYXcgYW1iaWVudCBsdW1pbm91cyBlbWVyYWxkIGR1c3QgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuNSArIG0ucGhhc2UpO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxTdHlsZSgweDM0ZDM5OSwgbS5hbHBoYSAqIHB1bHNlKTtcbiAgICAgIHRoaXMuYW1iaWVudEdmeC5maWxsQ2lyY2xlKG0ueCwgbS55LCBtLnIpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gU29mdCBnbG93aW5nIGhhbG9zIGJlaGluZCB0aXRsZSBwcm9wc1xuICAgICAgY29uc3QgZ2xvdyA9IDAuMTYgKyAwLjA2ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi40KTtcbiAgICAgIHRoaXMuYW1iaWVudEdmeC5maWxsU3R5bGUoMHgxMGI5ODEsIGdsb3cpO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxDaXJjbGUodGhpcy50aXRsZVZpYWwueCwgdGhpcy50aXRsZVZpYWwueSwgNzYpO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxDaXJjbGUodGhpcy50aXRsZU9yZS54LCB0aGlzLnRpdGxlT3JlLnksIDY4KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGFnZSA9PT0gMSkge1xuICAgICAgdGhpcy5kcmF3U3RhZ2UxKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YWdlID09PSAyKSB7XG4gICAgICB0aGlzLmRyYXdTdGFnZTIoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhZ2UgPT09IDMpIHtcbiAgICAgIHRoaXMuZHJhd1N0YWdlMygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YWdlMSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHksIHIgfSA9IHRoaXMuZmxhc2tDZW50ZXI7XG4gICAgY29uc3QgZyA9IHRoaXMuc3RhZ2VHZng7XG5cbiAgICAvLyBMdW1pbm91cyBlbWVyYWxkIGF1cmEgYmVoaW5kIGFwcGFyYXR1cyBwcm9wb3J0aW9uYWwgdG8gc3RlcC9wdXJpdHlcbiAgICBjb25zdCBhdXJhU3RyZW5ndGggPSAwLjA4ICsgKHRoaXMuczEuc3RlcCAqIDAuMDUpICsgKHRoaXMuczEucHVyaXR5IC8gMTAwKSAqIDAuMjI7XG4gICAgZy5maWxsU3R5bGUoMHgxMGI5ODEsIGF1cmFTdHJlbmd0aCk7XG4gICAgZy5maWxsQ2lyY2xlKHgsIHksIHIgKiAxLjU1KTtcblxuICAgIC8vIEJyYXNzIHJpbmcgc3RhbmQgJiBCdW5zZW4gYnVybmVyIHVuZGVyIGZsYXNrXG4gICAgZy5saW5lU3R5bGUoNSwgMHhiNDhhM2UsIDAuOSk7XG4gICAgZy5saW5lQmV0d2Vlbih4IC0gciAqIDEuMiwgeSArIHIgKiAxLjE1LCB4ICsgciAqIDEuMiwgeSArIHIgKiAxLjE1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHggLSByICogMC45NSwgeSArIHIgKiAxLjE1LCB4IC0gciAqIDAuOTUsIHkgLSByICogMC42NSk7XG4gICAgZy5saW5lQmV0d2Vlbih4IC0gciAqIDAuOTUsIHkgLSByICogMC4xNSwgeCAtIHIgKiAwLjUyLCB5IC0gciAqIDAuMTUpO1xuXG4gICAgLy8gQnVybmVyIGZsYW1lIHdoZW4gaGVhdGluZyBvciBkaXNzb2x2aW5nXG4gICAgY29uc3QgZmxhbWVBY3RpdmUgPVxuICAgICAgKHRoaXMuczEuc3RlcCA9PT0gMSAmJiB0aGlzLnMxLm9yZUFkZGVkID4gMCkgfHxcbiAgICAgICh0aGlzLnMxLnN0ZXAgPT09IDQgJiYgdGhpcy5zMS5jcnlzdGFsUGhhc2UgPT09ICdjb29sJyk7XG4gICAgaWYgKGZsYW1lQWN0aXZlKSB7XG4gICAgICBjb25zdCBmbGlja2VyID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMjIpICogNTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjU5ZTBiLCAwLjg1KTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKHggLSAxNiwgeSArIHIgKiAxLjEyLCB4ICsgMTYsIHkgKyByICogMS4xMiwgeCwgeSArIHIgKiAwLjY4ICsgZmxpY2tlcik7XG4gICAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMC44NSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSh4IC0gOCwgeSArIHIgKiAxLjEyLCB4ICsgOCwgeSArIHIgKiAxLjEyLCB4LCB5ICsgciAqIDAuODQgKyBmbGlja2VyICogMC41KTtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgbGlxdWlkIGNvbG9yICYgZmlsbCBoZWlnaHQgYnkgc3RlcFxuICAgIGxldCBsaXF1aWRDb2xvciA9IDB4OTI3ODM0OyAvLyB3YXJtIHN1bGZ1cmljIGFjaWRcbiAgICBsZXQgbGlxdWlkQWxwaGEgPSAwLjcyO1xuICAgIGxldCBmaWxsUmF0aW8gPSAwLjU4O1xuXG4gICAgaWYgKHRoaXMuczEuc3RlcCA9PT0gMSkge1xuICAgICAgY29uc3QgdCA9IHRoaXMuczEuZGlzc29sdmVQcm9ncmVzcyAvIDEwMDtcbiAgICAgIGxpcXVpZENvbG9yID0gdCA+IDAuMzUgPyAweDFiN2E1ZSA6IDB4N2M2YTJiO1xuICAgICAgZmlsbFJhdGlvID0gMC41ICsgdGhpcy5zMS5vcmVBZGRlZCAqIDAuMDc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnMxLnN0ZXAgPT09IDIpIHtcbiAgICAgIGxpcXVpZENvbG9yID0gMHgxNmEzN2E7XG4gICAgICBmaWxsUmF0aW8gPSAwLjY4IC0gKHRoaXMuczEuc2V0dGxlUHJvZ3Jlc3MgLyAxMDApICogMC4xMjtcbiAgICB9IGVsc2UgaWYgKHRoaXMuczEuc3RlcCA9PT0gMykge1xuICAgICAgbGlxdWlkQ29sb3IgPSAweDIyYzU4YjtcbiAgICAgIGZpbGxSYXRpbyA9IDAuNjI7XG4gICAgfSBlbHNlIGlmICh0aGlzLnMxLnN0ZXAgPT09IDQpIHtcbiAgICAgIGxpcXVpZENvbG9yID0gdGhpcy5zMS5jcnlzdGFsUGhhc2UgPT09ICdjb29sJyA/IDB4MzRkMzk5IDogMHgxMGI5ODE7XG4gICAgICBsaXF1aWRBbHBoYSA9IDAuNzggKyAodGhpcy5zMS5wdXJpdHkgLyAxMDApICogMC4yO1xuICAgICAgZmlsbFJhdGlvID0gMC42NDtcbiAgICB9XG5cbiAgICAvLyBSb3VuZC1ib3R0b20gYm9pbGluZyBmbGFzayBsaXF1aWRcbiAgICBnLmZpbGxTdHlsZShsaXF1aWRDb2xvciwgbGlxdWlkQWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgY29uc3Qgc3RhcnRBbmcgPSBNYXRoLlBJICogKDAuMTIgLSAoZmlsbFJhdGlvIC0gMC41KSAqIDAuNTUpO1xuICAgIGNvbnN0IGVuZEFuZyA9IE1hdGguUEkgLSBzdGFydEFuZztcbiAgICBnLmFyYyh4LCB5LCByICogMC44OCwgc3RhcnRBbmcsIGVuZEFuZywgZmFsc2UpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gSGVhdnkgbWluZXJhbCBzbHVkZ2UgbGF5ZXIgaW4gU3RlcCAxLzJcbiAgICBpZiAodGhpcy5zMS5zdGVwID09PSAxICYmIHRoaXMuczEub3JlQWRkZWQgPiAwKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDJiMjQxZCwgMC44NSk7XG4gICAgICBnLmZpbGxFbGxpcHNlKHgsIHkgKyByICogMC42MiwgciAqIDAuOTUsIHIgKiAwLjI4KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuczEuc3RlcCA9PT0gMikge1xuICAgICAgY29uc3Qgc2x1ZGdlRnJhYyA9IDEgLSB0aGlzLnMxLnNldHRsZVByb2dyZXNzIC8gMTAwO1xuICAgICAgaWYgKHNsdWRnZUZyYWMgPiAwLjA1KSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MmIyNDFkLCAwLjkpO1xuICAgICAgICBnLmZpbGxFbGxpcHNlKHgsIHkgKyByICogMC42NCwgciAqIDAuOSAqIHNsdWRnZUZyYWMsIHIgKiAwLjI2ICogc2x1ZGdlRnJhYyk7XG4gICAgICB9XG4gICAgICAvLyBXYXN0ZSBkcmFpbiBzdHJlYW1cbiAgICAgIGlmICh0aGlzLnMxLnNldHRsZVByb2dyZXNzID4gMCAmJiB0aGlzLnMxLnNldHRsZVByb2dyZXNzIDwgMTAwKSB7XG4gICAgICAgIGcubGluZVN0eWxlKDYsIDB4M2YzMzI3LCAwLjkpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHgsIHkgKyByICogMC44OCwgeCwgeSArIHIgKiAxLjE1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXaGl0ZS1lbWVyYWxkIGJhcml1bSBjby1wcmVjaXBpdGF0ZSBiZWQgaW4gU3RlcCAzXG4gICAgaWYgKHRoaXMuczEuc3RlcCA9PT0gMyAmJiB0aGlzLnMxLmJhcml1bUFkZGVkKSB7XG4gICAgICBjb25zdCBiZWQgPSAwLjMgKyAodGhpcy5zMS5iYXJpdW1Qcm9ncmVzcyAvIDEwMCkgKiAwLjc7XG4gICAgICBnLmZpbGxTdHlsZSgweGQxZmFlNSwgMC45Mik7XG4gICAgICBnLmZpbGxFbGxpcHNlKHgsIHkgKyByICogMC42NCwgciAqIDAuOTIgKiBiZWQsIHIgKiAwLjI2ICogYmVkKTtcbiAgICB9XG5cbiAgICAvLyBHcm93aW5nIGVtZXJhbGQgY3J5c3RhbHMgaW4gU3RlcCA0XG4gICAgaWYgKHRoaXMuczEuc3RlcCA9PT0gNCAmJiB0aGlzLnMxLmNyeXN0YWxDeWNsZSA+IDApIHtcbiAgICAgIGNvbnN0IGNyeXN0YWxDb3VudCA9IHRoaXMuczEuY3J5c3RhbEN5Y2xlICogMztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY3J5c3RhbENvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgY3ggPSB4ICsgKChpIC0gKGNyeXN0YWxDb3VudCAtIDEpIC8gMikgKiAociAqIDAuMTYpKTtcbiAgICAgICAgY29uc3QgY2ggPSAxNiArIChpICUgMykgKiA4ICsgdGhpcy5zMS5jcnlzdGFsQ3ljbGUgKiA2O1xuICAgICAgICBnLmZpbGxTdHlsZSgweDZlZTdiNywgMC45NSk7XG4gICAgICAgIGcuZmlsbFRyaWFuZ2xlKGN4IC0gNywgeSArIHIgKiAwLjcyLCBjeCArIDcsIHkgKyByICogMC43MiwgY3gsIHkgKyByICogMC43MiAtIGNoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCdWJibGVzICYgcHJlY2lwaXRhdGUgZmxha2VzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnViYmxlcykge1xuICAgICAgZy5saW5lU3R5bGUoMS41LCAweGE3ZjNkMCwgYi5hbHBoYSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShiLngsIGIueSwgYi5yKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxha2VzKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGVjZmRmNSwgMC45Mik7XG4gICAgICBnLmZpbGxDaXJjbGUoZi54LCBmLnksIGYucik7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgdmVjdG9yIGdsYXNzIGZsYXNrIG91dGxpbmUgKyBuZWNrICsgc3BlY3VsYXIgaGlnaGxpZ2h0XG4gICAgZy5saW5lU3R5bGUoMy41LCAweGNiZDVlMSwgMC44OCk7XG4gICAgZy5zdHJva2VDaXJjbGUoeCwgeSwgciAqIDAuOTIpO1xuICAgIC8vIEZsYXNrIG5lY2tcbiAgICBnLmZpbGxTdHlsZSgweDBiMTMyMiwgMC42NSk7XG4gICAgZy5maWxsUmVjdCh4IC0gciAqIDAuMjIsIHkgLSByICogMS4zOCwgciAqIDAuNDQsIHIgKiAwLjUyKTtcbiAgICBnLmxpbmVTdHlsZSgzLjUsIDB4Y2JkNWUxLCAwLjg4KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHggLSByICogMC4yMiwgeSAtIHIgKiAxLjM4LCB4IC0gciAqIDAuMjIsIHkgLSByICogMC44OCk7XG4gICAgZy5saW5lQmV0d2Vlbih4ICsgciAqIDAuMjIsIHkgLSByICogMS4zOCwgeCArIHIgKiAwLjIyLCB5IC0gciAqIDAuODgpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHIgKiAwLjI4LCB5IC0gciAqIDEuNDYsIHIgKiAwLjU2LCByICogMC4xLCA0KTtcblxuICAgIC8vIEdsYXNzIHNoZWVuIGFyY1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuMzUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoeCwgeSwgciAqIDAuNzYsIE1hdGguUEkgKiAxLjE1LCBNYXRoLlBJICogMS40NSwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gTGVhZCBzaGllbGQgZ2xvdyByaW5nIGFyb3VuZCBsZWFkIGFwcm9uIGljb24gaWYgZXF1aXBwZWRcbiAgICBpZiAodGhpcy5sZWFkQmFkZ2VTcHJpdGUudmlzaWJsZSAmJiB0aGlzLnMxLmxlYWRHZWFyKSB7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDM0ZDM5OSwgMC44NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmxlYWRCYWRnZVNwcml0ZS54LCB0aGlzLmxlYWRCYWRnZVNwcml0ZS55LCA0NCk7XG4gICAgfVxuXG4gICAgLy8gUmFkaXVtIHZpYWwgZ2xvdyB3aGVuIHB1cml0eSBpbmNyZWFzZXMgaW4gc3RlcCA0XG4gICAgaWYgKHRoaXMucmFkaXVtVmlhbFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICBjb25zdCBwR2xvdyA9IDAuMTUgKyAodGhpcy5zMS5wdXJpdHkgLyAxMDApICogMC40NTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MzRkMzk5LCBwR2xvdyk7XG4gICAgICBnLmZpbGxDaXJjbGUodGhpcy5yYWRpdW1WaWFsU3ByaXRlLngsIHRoaXMucmFkaXVtVmlhbFNwcml0ZS55LCA0NiArICh0aGlzLnMxLnB1cml0eSAvIDEwMCkgKiAyNik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhZ2UyKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgeDogY3gsIHk6IGN5LCByOiByciB9ID0gdGhpcy5yaW5nQ2VudGVyO1xuICAgIGNvbnN0IGcgPSB0aGlzLnN0YWdlR2Z4O1xuICAgIGNvbnN0IG92ID0gdGhpcy5vdmVybGF5R2Z4O1xuXG4gICAgLy8gRGFyayBjaGFtYmVyIGJhY2tpbmcgaW5zaWRlIGNpcmN1bGFyIHppbmMtc3VsZmlkZSBkZXRlY3RvciBzY3JlZW5cbiAgICBnLmZpbGxTdHlsZSgweDA5MTIyNCwgMC44Nik7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgcnIpO1xuXG4gICAgLy8gT3V0ZXIgYnJhc3MgJiBmbHVvcmVzY2VudCB6aW5jLXN1bGZpZGUgcmluZyAod2l0aCBlbnRyeSBzbGl0IG9uIGxlZnQpXG4gICAgZy5saW5lU3R5bGUoMTIsIDB4MWUyOTNiLCAwLjk1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKGN4LCBjeSwgcnIsIE1hdGguUEkgKiAxLjA3LCBNYXRoLlBJICogMi45MywgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5saW5lU3R5bGUoNCwgMHgzNGQzOTksIDAuNzUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoY3gsIGN5LCByciAtIDUsIE1hdGguUEkgKiAxLjA3LCBNYXRoLlBJICogMi45MywgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRGVncmVlIHRpY2sgbWFya3MgYXJvdW5kIGRldGVjdG9yIHJpbmdcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NjQ3NDhiLCAwLjU1KTtcbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSAzMCkge1xuICAgICAgaWYgKGRlZyA9PT0gMTgwKSBjb250aW51ZTsgLy8gZW50cnkgc2xpdFxuICAgICAgY29uc3QgcmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoZGVnKTtcbiAgICAgIGcubGluZUJldHdlZW4oXG4gICAgICAgIGN4ICsgTWF0aC5jb3MocmFkKSAqIChyciAtIDE0KSxcbiAgICAgICAgY3kgKyBNYXRoLnNpbihyYWQpICogKHJyIC0gMTQpLFxuICAgICAgICBjeCArIE1hdGguY29zKHJhZCkgKiAocnIgLSA0KSxcbiAgICAgICAgY3kgKyBNYXRoLnNpbihyYWQpICogKHJyIC0gNClcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGNvbGxpbWF0b3IgYmVhbSBndWlkZSBmcm9tIGVtaXR0ZXIgdG8gZ29sZCBmb2lsXG4gICAgY29uc3Qgbm96emxlWCA9IHRoaXMuZW1pdHRlclNwcml0ZS54ICsgdGhpcy5lbWl0dGVyU3ByaXRlLmRpc3BsYXlXaWR0aCAqIDAuNDI7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmYmJmMjQsIDAuMjIpO1xuICAgIGcubGluZUJldHdlZW4obm96emxlWCwgY3ksIGN4LCBjeSk7XG5cbiAgICAvLyBVbHRyYS10aGluIGdsb3dpbmcgR29sZCBGb2lsIHNoZWV0IGluIHRoZSBjZW50ZXIhXG4gICAgY29uc3QgZm9pbEggPSByciAqIDAuNTg7XG4gICAgZy5maWxsU3R5bGUoMHhmNTllMGIsIDAuMjQgKyB0aGlzLmJvdW5jZUZsYXNoICogMC40KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDEwLCBjeSAtIGZvaWxIIC8gMiAtIDQsIDIwLCBmb2lsSCArIDgsIDYpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmRlNjhhLCAwLjk2KTtcbiAgICBnLmZpbGxSZWN0KGN4IC0gMi41LCBjeSAtIGZvaWxIIC8gMiwgNSwgZm9pbEgpO1xuICAgIC8vIEJyYXNzIGZvaWwgY2xhbXBzIHRvcCAmIGJvdHRvbVxuICAgIGcuZmlsbFN0eWxlKDB4YjQ1MzA5LCAxKTtcbiAgICBnLmZpbGxSZWN0KGN4IC0gOCwgY3kgLSBmb2lsSCAvIDIgLSA4LCAxNiwgOCk7XG4gICAgZy5maWxsUmVjdChjeCAtIDgsIGN5ICsgZm9pbEggLyAyLCAxNiwgOCk7XG5cbiAgICAvLyBCb3VuY2UtYmFjayBnb2xkZW4gc2hvY2t3YXZlIHJpbmdcbiAgICBpZiAodGhpcy5ib3VuY2VGbGFzaCA+IDAuMDIpIHtcbiAgICAgIG92LmxpbmVTdHlsZSgzLCAweGZkZTY4YSwgdGhpcy5ib3VuY2VGbGFzaCk7XG4gICAgICBvdi5zdHJva2VDaXJjbGUoY3gsIGN5LCAxMiArICgxIC0gdGhpcy5ib3VuY2VGbGFzaCkgKiA0NCk7XG4gICAgfVxuXG4gICAgLy8gU2NpbnRpbGxhdGlvbiBmbGFzaCBkb3RzIG9uIGZsdW9yZXNjZW50IHNjcmVlblxuICAgIGZvciAoY29uc3QgZG90IG9mIHRoaXMuc2NpbnREb3RzKSB7XG4gICAgICBjb25zdCBkeCA9IGN4ICsgTWF0aC5jb3MoZG90LmFuZ2xlKSAqIChyciAtIDUpO1xuICAgICAgY29uc3QgZHkgPSBjeSArIE1hdGguc2luKGRvdC5hbmdsZSkgKiAocnIgLSA1KTtcbiAgICAgIG92LmZpbGxTdHlsZShkb3QuY29sb3IsIGRvdC5hbHBoYSk7XG4gICAgICBvdi5maWxsQ2lyY2xlKGR4LCBkeSwgZG90LnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIGFscGhhIHBhcnRpY2xlcyB3aXRoIGx1bWlub3VzIGFtYmVyLWdvbGQgdHJhaWxzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuYWxwaGFQYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgcC5waGFzZSA9PT0gJ2FmdGVyRm9pbCcgJiYgcC5vdXRjb21lID09PSAnYm91bmNlJ1xuICAgICAgICAgID8gMHhmZWYwOGFcbiAgICAgICAgICA6IHAucGhhc2UgPT09ICdhZnRlckZvaWwnICYmIHAub3V0Y29tZSA9PT0gJ2RlZmxlY3QnXG4gICAgICAgICAgICA/IDB4N2RkM2ZjXG4gICAgICAgICAgICA6IDB4ZmJiZjI0O1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwLnRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAvIHAudHJhaWwubGVuZ3RoKSAqIDAuNzU7XG4gICAgICAgIG92LmxpbmVTdHlsZSgyLjUsIGNvbG9yLCBhKTtcbiAgICAgICAgb3YubGluZUJldHdlZW4ocC50cmFpbFtpIC0gMV0ueCwgcC50cmFpbFtpIC0gMV0ueSwgcC50cmFpbFtpXS54LCBwLnRyYWlsW2ldLnkpO1xuICAgICAgfVxuICAgICAgb3YuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIG92LmZpbGxDaXJjbGUocC54LCBwLnksIDMuMik7XG4gICAgfVxuXG4gICAgLy8gQXRvbWljIFpvb20tSW4gTGVucyAoc2hvd3MgdGlueSBkZW5zZSBnb2xkIG51Y2xlaSBzdXJyb3VuZGVkIGJ5IHZhc3QgZW1wdHkgc3BhY2UhKVxuICAgIGNvbnN0IHsgeDogengsIHk6IHp5LCByOiB6ciB9ID0gdGhpcy56b29tQ2VudGVyO1xuICAgIGcuZmlsbFN0eWxlKDB4MDcxMTIwLCAwLjkyKTtcbiAgICBnLmZpbGxDaXJjbGUoengsIHp5LCB6cik7XG4gICAgZy5saW5lU3R5bGUoMywgMHhmNWI5NDIsIDAuNzgpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHp4LCB6eSwgenIpO1xuXG4gICAgLy8gMyBnb2xkIGF0b21zIChmYWludCBlbGVjdHJvbiBjbG91ZCArIHRpbnkgYnJpZ2h0IGdvbGQgbnVjbGV1cylcbiAgICBjb25zdCBvZmZzZXRzID0gW1xuICAgICAgeyBveDogMCwgb3k6IC16ciAqIDAuNDQgfSxcbiAgICAgIHsgb3g6IDAsIG95OiAwIH0sXG4gICAgICB7IG94OiAwLCBveTogenIgKiAwLjQ0IH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IG8gb2Ygb2Zmc2V0cykge1xuICAgICAgZy5saW5lU3R5bGUoMSwgMHgzNGQzOTksIDAuMjUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoenggKyBvLm94LCB6eSArIG8ub3ksIHpyICogMC4yMSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZiYmYyNCwgMC45OCk7XG4gICAgICBnLmZpbGxDaXJjbGUoenggKyBvLm94LCB6eSArIG8ub3ksIDQuNSk7XG4gICAgfVxuXG4gICAgLy8gTWluaSBhbmltYXRlZCBhbHBoYSByYXlzIGluc2lkZSB0aGUgYXRvbWljIHpvb20gbGVuc1xuICAgIGZvciAoY29uc3QgcmF5IG9mIHRoaXMuem9vbVJheXMpIHtcbiAgICAgIGNvbnN0IHQgPSByYXkucHJvZ3Jlc3M7XG4gICAgICBjb25zdCBzdGFydFggPSB6eCAtIHpyICogMC44NTtcbiAgICAgIGlmIChyYXkub3V0Y29tZSA9PT0gJ3N0cmFpZ2h0Jykge1xuICAgICAgICBjb25zdCByeSA9IHp5ICsgcmF5LmRpciAqIHpyICogMC4yMjtcbiAgICAgICAgY29uc3QgcnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRYLCB6eCArIHpyICogMC44NSwgdCk7XG4gICAgICAgIG92LmZpbGxTdHlsZSgweDM0ZDM5OSwgMSAtIHQgKiAwLjUpO1xuICAgICAgICBvdi5maWxsQ2lyY2xlKHJ4LCByeSwgMyk7XG4gICAgICB9IGVsc2UgaWYgKHJheS5vdXRjb21lID09PSAnZGVmbGVjdCcpIHtcbiAgICAgICAgY29uc3QgaGFsZiA9IE1hdGgubWluKDEsIHQgKiAyKTtcbiAgICAgICAgY29uc3QgcnggPSB0IDwgMC41ID8gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WCwgengsIGhhbGYpIDogUGhhc2VyLk1hdGguTGluZWFyKHp4LCB6eCArIHpyICogMC41NSwgKHQgLSAwLjUpICogMik7XG4gICAgICAgIGNvbnN0IHJ5ID0gdCA8IDAuNSA/IHp5ICsgcmF5LmRpciAqIDggOiB6eSArIHJheS5kaXIgKiAoOCArICh0IC0gMC41KSAqIDIgKiB6ciAqIDAuNjUpO1xuICAgICAgICBvdi5maWxsU3R5bGUoMHgzOGJkZjgsIDEgLSB0ICogMC40KTtcbiAgICAgICAgb3YuZmlsbENpcmNsZShyeCwgcnksIDMuMik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBIZWFkLW9uIG51Y2xldXMgYm91bmNlIGJhY2shXG4gICAgICAgIGNvbnN0IHJ4ID0gdCA8IDAuNSA/IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFgsIHp4IC0gNiwgdCAqIDIpIDogUGhhc2VyLk1hdGguTGluZWFyKHp4IC0gNiwgc3RhcnRYLCAodCAtIDAuNSkgKiAyKTtcbiAgICAgICAgY29uc3QgcnkgPSB0IDwgMC41ID8genkgOiB6eSArIHJheS5kaXIgKiAodCAtIDAuNSkgKiAyNDtcbiAgICAgICAgb3YuZmlsbFN0eWxlKDB4ZmVmMDhhLCAxKTtcbiAgICAgICAgb3YuZmlsbENpcmNsZShyeCwgcnksIDQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YWdlMygpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHksIHcsIGggfSA9IHRoaXMucGxhdGVSZWN0O1xuICAgIGNvbnN0IGcgPSB0aGlzLnN0YWdlR2Z4O1xuICAgIGNvbnN0IG92ID0gdGhpcy5vdmVybGF5R2Z4O1xuICAgIGNvbnN0IHBhdGllbnQgPSBQQVRJRU5UX0NBU0VTW3RoaXMuczMuYWN0aXZlUGF0aWVudF07XG4gICAgY29uc3QgdHJlYXRlZCA9IHRoaXMuczMudHJlYXRlZFtwYXRpZW50LmlkXTtcbiAgICBjb25zdCBxID0gdHJlYXRlZCA/ICdjbGVhcicgOiB0aGlzLnMzLnNjYW5uZWRRdWFsaXR5O1xuXG4gICAgLy8gTHVtaW5vdXMgWC1SYXkgTGlnaHRib3ggRnJhbWVcbiAgICBnLmZpbGxTdHlsZSgweDExMWMyZSwgMC45Nik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCAtIDE0LCB5IC0gMTQsIHcgKyAyOCwgaCArIDI4LCAxNik7XG4gICAgZy5saW5lU3R5bGUoMywgdHJlYXRlZCA/IDB4MzRkMzk5IDogMHhmNWI5NDIsIDAuNzIpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIDE0LCB5IC0gMTQsIHcgKyAyOCwgaCArIDI4LCAxNik7XG5cbiAgICAvLyBSYWRpb2dyYXBoIEZpbG0gUGxhdGUgQmFja2dyb3VuZFxuICAgIGxldCBiZ0NvbG9yID0gMHgwNTBiMTQ7XG4gICAgaWYgKHEgPT09ICd1bmRlcicpIGJnQ29sb3IgPSAweDA5MTMyMDtcbiAgICBlbHNlIGlmIChxID09PSAnY2xlYXInKSBiZ0NvbG9yID0gMHgwODIyMmU7XG4gICAgZWxzZSBpZiAocSA9PT0gJ292ZXInKSBiZ0NvbG9yID0gMHg1MjhmOWI7XG4gICAgZy5maWxsU3R5bGUoYmdDb2xvciwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgOCk7XG5cbiAgICAvLyBTdWJ0bGUgZmlsbSBncmlkIGxpbmVzXG4gICAgZy5saW5lU3R5bGUoMSwgMHgzNGQzOTksIHEgPT09ICdvdmVyJyA/IDAuMTIgOiAwLjA4KTtcbiAgICBmb3IgKGxldCBneCA9IHggKyAzMjsgZ3ggPCB4ICsgdzsgZ3ggKz0gMzIpIHtcbiAgICAgIGcubGluZUJldHdlZW4oZ3gsIHksIGd4LCB5ICsgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IGd5ID0geSArIDMyOyBneSA8IHkgKyBoOyBneSArPSAzMikge1xuICAgICAgZy5saW5lQmV0d2Vlbih4LCBneSwgeCArIHcsIGd5KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IEFuYXRvbWljYWwgUmFkaW9ncmFwaCB3aGVuIHNjYW5uZWQgKG9yIGZhaW50IHNpbGhvdWV0dGUgYmVmb3JlIHNjYW4pXG4gICAgY29uc3QgYm9uZUFscGhhID1cbiAgICAgIHEgPT09ICdub25lJyA/IDAuMTIgOiBxID09PSAndW5kZXInID8gMC4yNSA6IHEgPT09ICdvdmVyJyA/IDAuMjggOiAwLjkyO1xuICAgIGNvbnN0IGJvbmVDb2xvciA9IHEgPT09ICdvdmVyJyA/IDB4ZTBmN2ZhIDogMHhiOGYzZTg7XG5cbiAgICAvLyBTb2Z0IHRpc3N1ZSBzaWxob3VldHRlXG4gICAgZy5maWxsU3R5bGUoMHgyZGQ0YmYsIHEgPT09ICdub25lJyA/IDAuMDUgOiBxID09PSAnb3ZlcicgPyAwLjE1IDogMC4xMyk7XG4gICAgaWYgKHBhdGllbnQubGltYiA9PT0gJ2ZvcmVhcm0nKSB7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgdyAqIDAuMTIsIHkgKyBoICogMC4yOCwgdyAqIDAuNzYsIGggKiAwLjQ0LCAzNCk7XG4gICAgICAvLyBSYWRpdXMgJiBVbG5hIGJvbmVzXG4gICAgICBnLmZpbGxTdHlsZShib25lQ29sb3IsIGJvbmVBbHBoYSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgdyAqIDAuMTUsIHkgKyBoICogMC4zNywgdyAqIDAuNywgaCAqIDAuMTEsIDEwKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggKyB3ICogMC4xNSwgeSArIGggKiAwLjU0LCB3ICogMC43LCBoICogMC4xLCAxMCk7XG4gICAgICAvLyBKb2ludCBoZWFkc1xuICAgICAgZy5maWxsQ2lyY2xlKHggKyB3ICogMC4xNywgeSArIGggKiAwLjQyNSwgaCAqIDAuMDc1KTtcbiAgICAgIGcuZmlsbENpcmNsZSh4ICsgdyAqIDAuODMsIHkgKyBoICogMC40MjUsIGggKiAwLjA3NSk7XG4gICAgICBnLmZpbGxDaXJjbGUoeCArIHcgKiAwLjE3LCB5ICsgaCAqIDAuNTksIGggKiAwLjA2OCk7XG4gICAgICBnLmZpbGxDaXJjbGUoeCArIHcgKiAwLjgzLCB5ICsgaCAqIDAuNTksIGggKiAwLjA2OCk7XG4gICAgfSBlbHNlIGlmIChwYXRpZW50LmxpbWIgPT09ICdoYW5kJykge1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIHcgKiAwLjI2LCB5ICsgaCAqIDAuMTYsIHcgKiAwLjQ4LCBoICogMC43LCAzNik7XG4gICAgICAvLyBQYWxtIG1ldGFjYXJwYWxzICsgNCBmaW5nZXJzICsgdGh1bWJcbiAgICAgIGcuZmlsbFN0eWxlKGJvbmVDb2xvciwgYm9uZUFscGhhKTtcbiAgICAgIGZvciAobGV0IGYgPSAwOyBmIDwgNDsgZisrKSB7XG4gICAgICAgIGNvbnN0IGZ4ID0geCArIHcgKiAoMC4zNiArIGYgKiAwLjA5KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoZnggLSA3LCB5ICsgaCAqIDAuMiwgMTQsIGggKiAwLjI0LCA2KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoZnggLSA4LCB5ICsgaCAqIDAuNDcsIDE2LCBoICogMC4yNiwgNyk7XG4gICAgICB9XG4gICAgICAvLyBUaHVtYlxuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIHcgKiAwLjI3LCB5ICsgaCAqIDAuNDgsIDE1LCBoICogMC4yMiwgNik7XG4gICAgICAvLyBXcmlzdCBjYXJwYWxzXG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgdyAqIDAuMzUsIHkgKyBoICogMC43NSwgdyAqIDAuMywgaCAqIDAuMDgsIDgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb3dlciBsZWcgKHRpYmlhICsgZmlidWxhKVxuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIHcgKiAwLjI4LCB5ICsgaCAqIDAuMDgsIHcgKiAwLjQ0LCBoICogMC44NCwgMzQpO1xuICAgICAgZy5maWxsU3R5bGUoYm9uZUNvbG9yLCBib25lQWxwaGEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIHcgKiAwLjQ0LCB5ICsgaCAqIDAuMTIsIHcgKiAwLjE0LCBoICogMC43NiwgMTIpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIHcgKiAwLjM0LCB5ICsgaCAqIDAuMTYsIHcgKiAwLjA2NSwgaCAqIDAuNywgOCk7XG4gICAgICBnLmZpbGxFbGxpcHNlKHggKyB3ICogMC41MSwgeSArIGggKiAwLjEzLCB3ICogMC4yLCBoICogMC4wOSk7XG4gICAgICBnLmZpbGxFbGxpcHNlKHggKyB3ICogMC41MSwgeSArIGggKiAwLjg3LCB3ICogMC4xOCwgaCAqIDAuMDgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgdGhlIGluanVyeSBjbGVhcmx5IE9OTFkgd2hlbiBzY2FuIHF1YWxpdHkgaXMgY2xlYXIgKHZlcnkgZmFpbnQgb3RoZXJ3aXNlKVxuICAgIGNvbnN0IHR4ID0geCArIHBhdGllbnQudGFyZ2V0WCAqIHc7XG4gICAgY29uc3QgdHkgPSB5ICsgcGF0aWVudC50YXJnZXRZICogaDtcbiAgICBpZiAocSA9PT0gJ2NsZWFyJykge1xuICAgICAgaWYgKHBhdGllbnQuaW5qdXJ5VHlwZSA9PT0gJ2ZyYWN0dXJlJykge1xuICAgICAgICAvLyBDcmlzcCBkYXJrIGphZ2dlZCBmcmFjdHVyZSBsaW5lIGFjcm9zcyB0aGUgYm9uZVxuICAgICAgICBvdi5saW5lU3R5bGUoNCwgMHgwNTEzMWMsIDAuOTgpO1xuICAgICAgICBvdi5iZWdpblBhdGgoKTtcbiAgICAgICAgb3YubW92ZVRvKHR4IC0gMTYsIHR5IC0gMTQpO1xuICAgICAgICBvdi5saW5lVG8odHggLSAzLCB0eSAtIDIpO1xuICAgICAgICBvdi5saW5lVG8odHggKyA1LCB0eSArIDQpO1xuICAgICAgICBvdi5saW5lVG8odHggKyAxOCwgdHkgKyAxNik7XG4gICAgICAgIG92LnN0cm9rZVBhdGgoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIERlbnNlIHdoaXRlLWdvbGQgbWV0YWxsaWMgc2hyYXBuZWwgZnJhZ21lbnRcbiAgICAgICAgb3YuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgICAgb3YuZmlsbFRyaWFuZ2xlKHR4IC0gOSwgdHkgKyA2LCB0eCArIDEwLCB0eSArIDIsIHR4IC0gMSwgdHkgLSAxMCk7XG4gICAgICAgIG92LmxpbmVTdHlsZSgyLCAweGZkZTY4YSwgMC45KTtcbiAgICAgICAgb3Yuc3Ryb2tlVHJpYW5nbGUodHggLSA5LCB0eSArIDYsIHR4ICsgMTAsIHR5ICsgMiwgdHggLSAxLCB0eSAtIDEwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBPdmVyZXhwb3N1cmUgYmxpbmRpbmcgZ2xhcmUgd2FzaFxuICAgIGlmIChxID09PSAnb3ZlcicpIHtcbiAgICAgIG92LmZpbGxTdHlsZSgweGRmZjlmZiwgMC40NSk7XG4gICAgICBvdi5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgOCk7XG4gICAgfVxuXG4gICAgLy8gRGlhZ25vc3RpYyBjbGljayByZXRpY2xlXG4gICAgaWYgKHRoaXMuY2xpY2tNYXJrZXIpIHtcbiAgICAgIGNvbnN0IGNvbCA9IHRoaXMuY2xpY2tNYXJrZXIub2sgPyAweDM0ZDM5OSA6IDB4Zjg3MTcxO1xuICAgICAgb3YubGluZVN0eWxlKDMsIGNvbCwgdGhpcy5jbGlja01hcmtlci5hbHBoYSk7XG4gICAgICBvdi5zdHJva2VDaXJjbGUodGhpcy5jbGlja01hcmtlci54LCB0aGlzLmNsaWNrTWFya2VyLnksIDI2KTtcbiAgICAgIG92LmxpbmVCZXR3ZWVuKHRoaXMuY2xpY2tNYXJrZXIueCAtIDM0LCB0aGlzLmNsaWNrTWFya2VyLnksIHRoaXMuY2xpY2tNYXJrZXIueCAtIDE2LCB0aGlzLmNsaWNrTWFya2VyLnkpO1xuICAgICAgb3YubGluZUJldHdlZW4odGhpcy5jbGlja01hcmtlci54ICsgMTYsIHRoaXMuY2xpY2tNYXJrZXIueSwgdGhpcy5jbGlja01hcmtlci54ICsgMzQsIHRoaXMuY2xpY2tNYXJrZXIueSk7XG4gICAgICBvdi5saW5lQmV0d2Vlbih0aGlzLmNsaWNrTWFya2VyLngsIHRoaXMuY2xpY2tNYXJrZXIueSAtIDM0LCB0aGlzLmNsaWNrTWFya2VyLngsIHRoaXMuY2xpY2tNYXJrZXIueSAtIDE2KTtcbiAgICAgIG92LmxpbmVCZXR3ZWVuKHRoaXMuY2xpY2tNYXJrZXIueCwgdGhpcy5jbGlja01hcmtlci55ICsgMTYsIHRoaXMuY2xpY2tNYXJrZXIueCwgdGhpcy5jbGlja01hcmtlci55ICsgMzQpO1xuICAgIH1cblxuICAgIC8vIFRyZWF0ZWQgYmFkZ2UgY2hlY2tcbiAgICBpZiAodHJlYXRlZCkge1xuICAgICAgb3YubGluZVN0eWxlKDQsIDB4MzRkMzk5LCAwLjk1KTtcbiAgICAgIG92LnN0cm9rZUNpcmNsZSh0eCwgdHksIDI4KTtcbiAgICB9XG5cbiAgICAvLyBTaHV0dGVyIGZsYXNoIHB1bHNlXG4gICAgaWYgKHRoaXMueHJheUZsYXNoID4gMC4wMSkge1xuICAgICAgb3YuZmlsbFN0eWxlKDB4YTdmM2QwLCB0aGlzLnhyYXlGbGFzaCAqIDAuNTUpO1xuICAgICAgb3YuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIDgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IENvbmNlcHRJZCwgQ29uY2VwdE5vdGUsIEdsb3NzYXJ5RW50cnksIFBhdGllbnRDYXNlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcCB7XG4gIGtpY2tlcjogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIHRpcDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAga2lja2VyOiAnTWlzc2lvbiBCcmllZmluZyBcdTIwMjIgU3RlcCAxIG9mIDMnLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgQ2hpZWYgUGlvbmVlciEnLFxuICAgIGJvZHk6ICdBdCB0aGUgdHVybiBvZiB0aGUgMjB0aCBjZW50dXJ5LCBzY2llbnRpc3RzIHRob3VnaHQgYXRvbXMgd2VyZSBzb2xpZCwgdW5icmVha2FibGUgYmlsbGlhcmQgYmFsbHMuIFlvdXIgbWlzc2lvbiBpcyB0byBwcm92ZSBvdGhlcndpc2UgYWNyb3NzIHRocmVlIGNvbm5lY3RlZCBsYWJvcmF0b3J5IHN0YWdlczogcHVyaWZ5IGdsb3dpbmcgZWxlbWVudHMgZnJvbSBwaXRjaGJsZW5kZSBvcmUsIGZpcmUgYWxwaGEgcGFydGljbGVzIGF0IGdvbGQgZm9pbCwgYW5kIG9wZXJhdGUgYSBtb2JpbGUgWC1yYXkgYW1idWxhbmNlLicsXG4gICAgdGlwOiAnQ29tcGxldGUgZWFjaCBzdGFnZSB0byB1bmxvY2sgdGhlIG5leHQgZGlzY292ZXJ5IGFuZCBlYXJuIHlvdXIgUGlvbmVlciBvZiB0aGUgQXRvbSBtZWRhbC4nLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnTGFiIFNhZmV0eSAmIEZpZWxkIE5vdGVzIFx1MjAyMiBTdGVwIDIgb2YgMycsXG4gICAgdGl0bGU6ICdXb3JrIFNhZmVseSB3aXRoIEludmlzaWJsZSBFbmVyZ3knLFxuICAgIGJvZHk6ICdSYWRpb2FjdGl2ZSBtaW5lcmFscyBlbWl0IGludmlzaWJsZSBlbmVyZ3kgcmF5cy4gS2VlcCBhbiBleWUgb24geW91ciBSYWRpYXRpb24gU2FmZXR5IE1ldGVyIGluIFN0YWdlIDEgYW5kIGVxdWlwIExlYWQtTGluZWQgR2VhciB0byBzaGllbGQgeW91cnNlbGYuIFdoZW5ldmVyIGEgbmV3IHNjaWVudGlmaWMgc3RlcCBiZWdpbnMsIGEgY29uY2lzZSBGaWVsZCBOb3RlIHdpbGwgZXhwbGFpbiBob3cgaXQgd29ya3MgaW4gcGxhaW4gbGFuZ3VhZ2UuJyxcbiAgICB0aXA6ICdZb3UgY2FuIGludGVyYWN0IGRpcmVjdGx5IHdpdGggZ2xhc3N3YXJlIG9uIHRoZSBiZW5jaCBPUiB1c2UgdGhlIGNsZWFyIGFjdGlvbiBidXR0b25zIGFsb25nIHRoZSBib3R0b20uJyxcbiAgfSxcbiAge1xuICAgIGtpY2tlcjogJ1NjaWVuY2UgR2xvc3NhcnkgXHUyMDIyIFN0ZXAgMyBvZiAzJyxcbiAgICB0aXRsZTogJ1BsYWluLUxhbmd1YWdlIFRlcm1zIEFueXRpbWUnLFxuICAgIGJvZHk6ICdDdXJpb3VzIHdoYXQgYW4gSXNvdG9wZSwgQWxwaGEgUGFydGljbGUsIG9yIE51Y2xldXMgYWN0dWFsbHkgaXM/IFRhcCB0aGUgR2xvc3NhcnkgYnV0dG9uIGluIHRoZSB0b3AgYmFyIGF0IGFueSB0aW1lIHRvIGxvb2sgdXAgZXZlcnlkYXkgZGVmaW5pdGlvbnMgYnVpbHQgZm9yIHN0dWRlbnRzIGFuZCBwYXJlbnRzLicsXG4gICAgdGlwOiAnUmVhZHkgdG8gYmVnaW4/IFN0ZXAgdXAgdG8gdGhlIGNoZW1pc3RyeSBiZW5jaCBhbmQgc3RhcnQgcHJvY2Vzc2luZyByYXcgcGl0Y2hibGVuZGUgb3JlIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9OT1RFUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdE5vdGU+ID0ge1xuICBkaXNzb2x2ZToge1xuICAgIGlkOiAnZGlzc29sdmUnLFxuICAgIGtpY2tlcjogJ1N0YWdlIDEgXHUyMDIyIFN0ZXAgMSBvZiA0JyxcbiAgICB0aXRsZTogJ0Rpc3NvbHZpbmcgT3JlIGluIFN1bGZ1cmljIEFjaWQnLFxuICAgIGJvZHk6ICdSYXcgcGl0Y2hibGVuZGUgaXMgYSBoZWF2eSBibGFjayByb2NrIGNvbnRhaW5pbmcgdGlueSB0cmFjZXMgb2YgZ2xvd2luZyByYWRpb2FjdGl2ZSBlbGVtZW50cyBsb2NrZWQgaW5zaWRlIHNvbGlkIG1pbmVyYWwgZ3JhaW5zLiBCeSBhZGRpbmcgcGl0Y2hibGVuZGUgY2h1bmtzIHRvIHdhcm0gc3VsZnVyaWMgYWNpZCBhbmQgc3RpcnJpbmcsIHdlIGJyZWFrIHRoZSByb2NrIGFwYXJ0IHNvIHRoZSBzb2x1YmxlIG1pbmVyYWxzIG1vdmUgaW50byB0aGUgbGlxdWlkLicsXG4gICAgcmVhbFdvcmxkOiAnU2FmZXR5IFRpcDogVG9nZ2xlIG9uIHlvdXIgTGVhZCBHZWFyIHJpZ2h0IGF3YXkhIFJlYWwgcmFkaWF0aW9uIGxhYnMgdXNlIGxlYWQgYXByb25zLCBzaGllbGRpbmcsIGFuZCB0aW1lLWxpbWl0cyB0byBrZWVwIGV4cG9zdXJlIGxvdy4nLFxuICB9LFxuICBzZXR0bGU6IHtcbiAgICBpZDogJ3NldHRsZScsXG4gICAga2lja2VyOiAnU3RhZ2UgMSBcdTIwMjIgU3RlcCAyIG9mIDQnLFxuICAgIHRpdGxlOiAnU2V0dGxpbmcgSGVhdnkgTWluZXJhbCBSZXNpZHVlJyxcbiAgICBib2R5OiAnTW9zdCBvZiB0aGUgY3J1c2hlZCBwaXRjaGJsZW5kZSBpcyBvcmRpbmFyeSByb2NrIGFuZCBoZWF2eSB3YXN0ZSB0aGF0IGRvZXMgbm90IGNvbnRhaW4gb3VyIHRhcmdldCBnbG93LiBCeSBsZXR0aW5nIHRoZSBoZWF2eSBkYXJrIHJlc2lkdWUgc2V0dGxlIHRvIHRoZSBib3R0b20gYW5kIGZpbHRlcmluZyBpdCBvdXQsIHdlIGtlZXAgdGhlIGNsZWFyIGVtZXJhbGQtdGludGVkIGxpcXVpZCB3aGVyZSB0aGUgcmFkaW9hY3RpdmUgdHJhY2VzIGhpZGUuJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsLVdvcmxkIENoZW1pc3RyeTogUGlvbmVlcnMgcHJvY2Vzc2VkIHRvbnMgb2Ygb3JlIGp1c3QgdG8gZXh0cmFjdCBhIHRpbnkgcGluY2ggb2YgcHVyZSByYWRpb2FjdGl2ZSBzYWx0IScsXG4gIH0sXG4gIGJhcml1bToge1xuICAgIGlkOiAnYmFyaXVtJyxcbiAgICBraWNrZXI6ICdTdGFnZSAxIFx1MjAyMiBTdGVwIDMgb2YgNCcsXG4gICAgdGl0bGU6ICdDby1QcmVjaXBpdGF0aW9uIHdpdGggQmFyaXVtIFNhbHRzJyxcbiAgICBib2R5OiAnVGhlcmUgaXMgc28gbGl0dGxlIHJhZGl1bSBpbiB0aGUgZmxhc2sgdGhhdCB5b3UgY2Fubm90IHNlZSBvciBzY29vcCBpdCBieSBpdHNlbGYuIEFkZGluZyBCYXJpdW0gQ2hsb3JpZGUgKEJhQ2wyKVx1MjAxNGEgY2hlbWljYWxseSBzaW1pbGFyIFwiaGVscGVyXCIgc2FsdFx1MjAxNGNhdXNlcyB3aGl0ZSBjcnlzdGFscyB0byBzbm93IG91dCBvZiB0aGUgbGlxdWlkIGFuZCBjYXJyeSB0aGUgbWF0Y2hpbmcgcmFkaXVtIGF0b21zIGRvd24gd2l0aCB0aGVtIScsXG4gICAgcmVhbFdvcmxkOiAnV2h5IGl0IHdvcmtzOiBCYXJpdW0gYW5kIFJhZGl1bSBzaXQgaW4gdGhlIHNhbWUgY29sdW1uIG9mIHRoZSBQZXJpb2RpYyBUYWJsZSwgc28gdGhleSBiZWhhdmUgbGlrZSBjaGVtaWNhbCBjb3VzaW5zLicsXG4gIH0sXG4gIGNyeXN0YWxsaXplOiB7XG4gICAgaWQ6ICdjcnlzdGFsbGl6ZScsXG4gICAga2lja2VyOiAnU3RhZ2UgMSBcdTIwMjIgU3RlcCA0IG9mIDQnLFxuICAgIHRpdGxlOiAnRnJhY3Rpb25hbCBDcnlzdGFsbGl6YXRpb24nLFxuICAgIGJvZHk6ICdOb3cgcmFkaXVtIGFuZCBiYXJpdW0gYXJlIG1peGVkIHRvZ2V0aGVyLiBXaGVuIHdlIGhlYXQgdGhlIHNvbHV0aW9uIHVudGlsIGl0IGRpc3NvbHZlcyBhbmQgdGhlbiBzbG93bHkgY29vbCBpdCwgcmFkaXVtLXJpY2ggY3J5c3RhbHMgZm9ybSBzbGlnaHRseSBlYXJsaWVyIHRoYW4gYmFyaXVtIGNyeXN0YWxzLiBSZXBlYXRpbmcgdGhpcyBIZWF0IFx1MjE5MiBDb29sIGN5Y2xlIGNvbmNlbnRyYXRlcyB0aGUgZ2xvd2luZyBlbWVyYWxkIFJhZGl1bSAmIFBvbG9uaXVtIScsXG4gICAgcmVhbFdvcmxkOiAnRGlzY292ZXJ5IE1pbGVzdG9uZTogUHVyZSByYWRpdW0gc2FsdHMgZ2xvdyBzb2Z0bHkgaW4gdGhlIGRhcmtcdTIwMTRhIGNsdWUgdGhhdCBhdG9tcyB0aGVtc2VsdmVzIHJlbGVhc2UgZW5lcmd5IGZyb20gd2l0aGluLicsXG4gIH0sXG4gIGFscGhhX3NjYXR0ZXJpbmc6IHtcbiAgICBpZDogJ2FscGhhX3NjYXR0ZXJpbmcnLFxuICAgIGtpY2tlcjogJ1N0YWdlIDIgXHUyMDIyIEF0b21pYyBTdHJ1Y3R1cmUnLFxuICAgIHRpdGxlOiAnR29sZC1Gb2lsIEFscGhhIFNjYXR0ZXJpbmcnLFxuICAgIGJvZHk6ICdOb3cgdGhhdCB3ZSBoYXZlIGEgcmFkaW9hY3RpdmUgc291cmNlLCB3ZSBjYW4gYWltIGEgYmVhbSBvZiB0aW55LCBwb3NpdGl2ZWx5IGNoYXJnZWQgQWxwaGEgUGFydGljbGVzIGF0IGFuIHVsdHJhLXRoaW4gc2hlZXQgb2YgZ29sZCBmb2lsLiBBIGdsb3dpbmcgY2lyY3VsYXIgc2NyZWVuIGFyb3VuZCB0aGUgZm9pbCBmbGFzaGVzIHdoZXJldmVyIGEgcGFydGljbGUgbGFuZHMuJyxcbiAgICByZWFsV29ybGQ6ICdXYXRjaCBjbG9zZWx5ISBJZiBhdG9tcyB3ZXJlIHNvbGlkIGJhbGxzLCBwYXJ0aWNsZXMgd291bGQgc3RvcCBvciBzY2F0dGVyIGV2ZW5seS4gRmlyZSBhdCBsZWFzdCA1MCBwYXJ0aWNsZXMgYW5kIHdhdGNoIGZvciByYXJlIEJvdW5jZS1CYWNrcyEnLFxuICB9LFxuICB4cmF5X3RyaWFnZToge1xuICAgIGlkOiAneHJheV90cmlhZ2UnLFxuICAgIGtpY2tlcjogJ1N0YWdlIDMgXHUyMDIyIE1lZGljYWwgQXBwbGljYXRpb24nLFxuICAgIHRpdGxlOiAnTW9iaWxlIFgtUmF5IEFtYnVsYW5jZSBUcmlhZ2UnLFxuICAgIGJvZHk6ICdYLXJheXMgYXJlIGludmlzaWJsZSBoaWdoLWVuZXJneSB3YXZlcyB0aGF0IHBhc3MgZWFzaWx5IHRocm91Z2ggc2tpbiBhbmQgbXVzY2xlLCBidXQgZ2V0IGJsb2NrZWQgYnkgZGVuc2UgYm9uZSBhbmQgbWV0YWwuIEVhcmx5IG1vYmlsZSBYLXJheSB2YW5zIGJyb3VnaHQgdGhpcyBsaWZlLXNhdmluZyBpbWFnaW5nIHN0cmFpZ2h0IHRvIGZpZWxkIGhvc3BpdGFscy4nLFxuICAgIHJlYWxXb3JsZDogJ0FkanVzdCB0aGUgWC1SYXkgVHViZSBWb2x0YWdlIChrVikgdG8gbWF0Y2ggbGltYiB0aGlja25lc3M6IHRvbyBsb3cgbG9va3MgZGFyayBhbmQgZm9nZ3k7IHRvbyBoaWdoIHdhc2hlcyBvdXQgdGhlIHBsYXRlIGFuZCByaXNrcyBvdmVyZXhwb3N1cmUhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnUmFkaW9hY3Rpdml0eScsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSBuYXR1cmFsIHByb2Nlc3Mgd2hlcmUgdW5zdGFibGUgYXRvbXMgcmVsZWFzZSBpbnZpc2libGUgZW5lcmd5IG9yIHRpbnkgcGFydGljbGVzIGZyb20gdGhlaXIgY2VudGVyIHRvIGJlY29tZSBtb3JlIHN0YWJsZS4nLFxuICAgIGV4YW1wbGU6ICdQaXRjaGJsZW5kZSBvcmUgZ2xvd3MgZmFpbnRseSBhbmQgbWFrZXMgYSBHZWlnZXIgY291bnRlciBjbGljayBiZWNhdXNlIG9mIHJhZGlvYWN0aXZpdHkuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdJc290b3BlJyxcbiAgICBkZWZpbml0aW9uOiAnRGlmZmVyZW50IHZlcnNpb25zIG9mIHRoZSBzYW1lIGNoZW1pY2FsIGVsZW1lbnQgdGhhdCBoYXZlIHRoZSBzYW1lIG51bWJlciBvZiBwcm90b25zLCBidXQgZGlmZmVyZW50IG51bWJlcnMgb2YgbmV1dHJvbnMuJyxcbiAgICBleGFtcGxlOiAnU29tZSBpc290b3BlcyBhcmUgY29tcGxldGVseSBzdGFibGUsIHdoaWxlIGhlYXZpZXIgb25lcyBsaWtlIFJhZGl1bS0yMjYgYXJlIHJhZGlvYWN0aXZlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQWxwaGEgUGFydGljbGUnLFxuICAgIGRlZmluaXRpb246ICdBIHRpbnksIGZhc3QtbW92aW5nLCBwb3NpdGl2ZWx5IGNoYXJnZWQgYnVuZGxlIG9mIDIgcHJvdG9ucyBhbmQgMiBuZXV0cm9ucyBzaG90IG91dCBieSBjZXJ0YWluIHJhZGlvYWN0aXZlIGF0b21zLicsXG4gICAgZXhhbXBsZTogJ1Bpb25lZXJzIHVzZWQgYWxwaGEgcGFydGljbGVzIGxpa2UgbWljcm9zY29waWMgY2Fubm9uYmFsbHMgdG8gcHJvYmUgdGhpbiBnb2xkIGZvaWwuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdOdWNsZXVzJyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIHRpbnksIHN1cGVyLWRlbnNlLCBwb3NpdGl2ZWx5IGNoYXJnZWQgY29yZSBhdCB0aGUgdmVyeSBjZW50ZXIgb2YgYW4gYXRvbSB0aGF0IGhvbGRzIGFsbW9zdCBhbGwgb2YgaXRzIG1hc3MuJyxcbiAgICBleGFtcGxlOiAnSWYgYW4gYXRvbSB3ZXJlIGEgc3BvcnRzIHN0YWRpdW0sIGl0cyBudWNsZXVzIHdvdWxkIGJlIHNtYWxsZXIgdGhhbiBhIG1hcmJsZSBvbiB0aGUgY2VudGVyIGZpZWxkIScsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnWC1SYXknLFxuICAgIGRlZmluaXRpb246ICdBIGhpZ2gtZW5lcmd5IGZvcm0gb2YgaW52aXNpYmxlIGxpZ2h0IHRoYXQgdHJhdmVscyB0aHJvdWdoIHNvZnQgdGlzc3VlIGxpa2Ugc2tpbiwgYnV0IGlzIGFic29yYmVkIGJ5IGRlbnNlIGJvbmUgYW5kIG1ldGFsLicsXG4gICAgZXhhbXBsZTogJ0RvY3RvcnMgdXNlIFgtcmF5IHJhZGlvZ3JhcGhzIHRvIHNwb3QgYnJva2VuIGJvbmVzIG9yIGxvZGdlZCBtZXRhbCBmcmFnbWVudHMgd2l0aG91dCBzdXJnZXJ5LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ28tUHJlY2lwaXRhdGlvbicsXG4gICAgZGVmaW5pdGlvbjogJ0EgY2xldmVyIGNoZW1pc3RyeSB0cmljayB3aGVyZSBhIHBsZW50aWZ1bCBoZWxwZXIgY2hlbWljYWwgKGxpa2UgYmFyaXVtKSBmb3JtcyBzb2xpZCBjcnlzdGFscyB0aGF0IHB1bGwgaW52aXNpYmxlIHRyYWNlcyBvZiBhIHJhcmUgZWxlbWVudCBvdXQgb2YgbGlxdWlkLicsXG4gICAgZXhhbXBsZTogJ0FkZGluZyBCYUNsMiBkcmFncyBtaWNyb3Njb3BpYyByYWRpdW0gYXRvbXMgb3V0IG9mIHRoZSBzdWxmdXJpYyBhY2lkIGZpbHRyYXRlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRnJhY3Rpb25hbCBDcnlzdGFsbGl6YXRpb24nLFxuICAgIGRlZmluaXRpb246ICdSZXBlYXRlZGx5IGhlYXRpbmcgYW5kIGNvb2xpbmcgYSBtaXh0dXJlIHNvIHRoZSBsZXNzLXNvbHVibGUgc3Vic3RhbmNlIGZvcm1zIHB1cmUgY3J5c3RhbHMgZmlyc3QsIHNlcGFyYXRpbmcgdHdvIHNpbWlsYXIgZWxlbWVudHMgc3RlcCBieSBzdGVwLicsXG4gICAgZXhhbXBsZTogJ0hlYXRpbmcgYW5kIGNvb2xpbmcgcmFkaXVtLWJhcml1bSBzYWx0IGNvbmNlbnRyYXRlcyB0aGUgbHVtaW5vdXMgZW1lcmFsZCBnbG93LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgREVEVUNUSU9OX1FVRVNUSU9OID0ge1xuICBwcm9tcHQ6ICdNb3N0IGFscGhhIHBhcnRpY2xlcyB6aXBwZWQgc3RyYWlnaHQgdGhyb3VnaCB0aGUgZ29sZCBmb2lsLCBhIGZldyBkZWZsZWN0ZWQgYXQgYW5nbGVzLCBhbmQgYSByYXJlIGZldyBib3VuY2VkIHN0cmFpZ2h0IGJhY2shIFdoYXQgZG9lcyB0aGlzIHByb3ZlIGFib3V0IHRoZSBhdG9tPycsXG4gIGNob2ljZXM6IFtcbiAgICB7XG4gICAgICBpZDogJ2JpbGxpYXJkJyxcbiAgICAgIHRleHQ6ICdBdG9tcyBhcmUgc29saWQsIGluZGl2aXNpYmxlIGJpbGxpYXJkIGJhbGxzIHBhY2tlZCB0aWdodGx5IHdpdGggbm8gZW1wdHkgc3BhY2UuJyxcbiAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgZmVlZGJhY2s6ICdOb3QgcXVpdGUhIElmIGF0b21zIHdlcmUgc29saWQgYmlsbGlhcmQgYmFsbHMsIGFsbW9zdCBldmVyeSBhbHBoYSBwYXJ0aWNsZSB3b3VsZCBib3VuY2Ugb2ZmIGluc3RlYWQgb2YgcGFzc2luZyBzdHJhaWdodCB0aHJvdWdoLicsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ251Y2xldXMnLFxuICAgICAgdGV4dDogJ0F0b21zIGFyZSBtb3N0bHkgZW1wdHkgc3BhY2Ugd2l0aCBhIHRpbnksIGRlbnNlLCBwb3NpdGl2ZWx5IGNoYXJnZWQgbnVjbGV1cyBhdCB0aGUgY2VudGVyLicsXG4gICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgZmVlZGJhY2s6ICdCcmlsbGlhbnQgZGVkdWN0aW9uISBFbXB0eSBzcGFjZSBsZXRzIG1vc3QgYWxwaGEgcGFydGljbGVzIGZseSBzdHJhaWdodCB0aHJvdWdoLCB3aGlsZSBhIGRpcmVjdCBoaXQgb24gdGhlIHRpbnkgcG9zaXRpdmUgbnVjbGV1cyByZXBlbHMgdGhlbSBzdHJhaWdodCBiYWNrIScsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2hvbGVzJyxcbiAgICAgIHRleHQ6ICdUaGUgZ29sZCBmb2lsIHdhcyB0b3JuIHdpdGggdmlzaWJsZSBob2xlcywgc28gdGhlIHBhcnRpY2xlcyBmZWxsIHRocm91Z2ggY3JhY2tzLicsXG4gICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgIGZlZWRiYWNrOiAnR29vZCBndWVzcywgYnV0IHRoZSBnb2xkIGZvaWwgaXMgYSBjb250aW51b3VzIHNoZWV0IG9mIGdvbGQgYXRvbXNcdTIwMTR0aGUgXCJlbXB0eSBzcGFjZVwiIGlzIGFjdHVhbGx5IGluc2lkZSBlYWNoIGluZGl2aWR1YWwgYXRvbSEnLFxuICAgIH0sXG4gIF0sXG59O1xuXG5leHBvcnQgY29uc3QgUEFUSUVOVF9DQVNFUzogUGF0aWVudENhc2VbXSA9IFtcbiAge1xuICAgIGlkOiAwLFxuICAgIG5hbWU6ICdDb3VyaWVyIFx1MjAxNCBGb3JlYXJtJyxcbiAgICBsaW1iOiAnZm9yZWFybScsXG4gICAgc3VtbWFyeTogJ0ZlbGwgb2ZmIGEgZGlzcGF0Y2ggYmljeWNsZS4gQ2hlY2sgdGhlIGZvcmVhcm0gYm9uZXMgZm9yIGEgaGFpcmxpbmUgZnJhY3R1cmUuJyxcbiAgICBtaW5LdjogNTIsXG4gICAgbWF4S3Y6IDY2LFxuICAgIGluanVyeVR5cGU6ICdmcmFjdHVyZScsXG4gICAgaW5qdXJ5TGFiZWw6ICdSYWRpdXMgSGFpcmxpbmUgRnJhY3R1cmUnLFxuICAgIHRhcmdldFg6IDAuNDYsXG4gICAgdGFyZ2V0WTogMC40NyxcbiAgICB0YXJnZXRSYWRpdXM6IDAuMTMsXG4gICAgdHJlYXRtZW50Tm90ZTogJ0NsZWFuIHJhZGl1cyBmcmFjdHVyZSBpbW1vYmlsaXplZCB3aXRoIGEgcGFkZGVkIHNwbGludFx1MjAxNGV4Y2VsbGVudCBleHBvc3VyZSBjb250cm9sIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnTWVjaGFuaWMgXHUyMDE0IEhhbmQnLFxuICAgIGxpbWI6ICdoYW5kJyxcbiAgICBzdW1tYXJ5OiAnV29ya3Nob3AgZ2VhciBzaGF0dGVyZWQgbmVhcmJ5LiBUaGluIGhhbmQgYm9uZXMgbmVlZCBnZW50bGVyIHZvbHRhZ2UgdG8gc3BvdCBtZXRhbC4nLFxuICAgIG1pbkt2OiAzOCxcbiAgICBtYXhLdjogNTIsXG4gICAgaW5qdXJ5VHlwZTogJ3NocmFwbmVsJyxcbiAgICBpbmp1cnlMYWJlbDogJ0xvZGdlZCBCcmFzcyBGcmFnbWVudCcsXG4gICAgdGFyZ2V0WDogMC41NixcbiAgICB0YXJnZXRZOiAwLjU0LFxuICAgIHRhcmdldFJhZGl1czogMC4xMyxcbiAgICB0cmVhdG1lbnROb3RlOiAnQnJpZ2h0IG1ldGFsbGljIHNocmFwbmVsIHBpbnBvaW50ZWQgYmV0d2VlbiB0aGUgbWV0YWNhcnBhbHMgZm9yIHF1aWNrLCBzYWZlIHJlbW92YWwhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdTY291dCBcdTIwMTQgTG93ZXIgTGVnJyxcbiAgICBsaW1iOiAnc2hpbicsXG4gICAgc3VtbWFyeTogJ0RlbnNlIHNoaW5ib25lIGluanVyeS4gSGlnaGVyIHZvbHRhZ2UgaXMgbmVlZGVkIHRvIHBlbmV0cmF0ZSB0aGUgdGhpY2tlciBsZWcgdGlzc3VlLicsXG4gICAgbWluS3Y6IDY4LFxuICAgIG1heEt2OiA4NCxcbiAgICBpbmp1cnlUeXBlOiAnZnJhY3R1cmUnLFxuICAgIGluanVyeUxhYmVsOiAnVGliaWEgU3BpcmFsIEZyYWN0dXJlJyxcbiAgICB0YXJnZXRYOiAwLjUyLFxuICAgIHRhcmdldFk6IDAuNTgsXG4gICAgdGFyZ2V0UmFkaXVzOiAwLjEzLFxuICAgIHRyZWF0bWVudE5vdGU6ICdUaWJpYSBmcmFjdHVyZSBhY2N1cmF0ZWx5IG1hcHBlZCBvbiB0aGUgcmFkaW9ncmFwaCBwbGF0ZVx1MjAxNHJlYWR5IGZvciBmaWVsZCBjYXN0aW5nIScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IExhYlNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vc2Z4JztcbmltcG9ydCB7XG4gIENPTkNFUFRfTk9URVMsXG4gIERFRFVDVElPTl9RVUVTVElPTixcbiAgR0xPU1NBUllfRU5UUklFUyxcbiAgUEFUSUVOVF9DQVNFUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB7IENvbmNlcHRJZCwgU3RhZ2VJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlVSSB7XG4gIHByaXZhdGUgc2NlbmU6IExhYlNjZW5lO1xuICBwcml2YXRlIGF1ZGlvOiBMYWJBdWRpbztcbiAgcHJpdmF0ZSBvblNhdmVOZWVkZWQ6ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25SZXNldEFsbDogKCkgPT4gdm9pZDtcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdWlMYXllcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnRMYWI6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpdGxlR2xvc3Nhcnk6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpdGxlTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0YWJTdGFnZTE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRhYlN0YWdlMjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGFiU3RhZ2UzOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3Nhcnk6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkhlbHA6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG9iamVjdGl2ZVN0cmlwOiBIVE1MRWxlbWVudDtcblxuICAvLyBTdGFnZSAxIGNvbnRyb2xzXG4gIHByaXZhdGUgY29udHJvbHNTMTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgczFSYWRMYWJlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgczFSYWRGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5MZWFkR2VhcjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgczFQcm9nVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHMxUHJvZ1ZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgczFQcm9nRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUzFBY3Rpb246IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blMxU2Vjb25kYXJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBTdGFnZSAyIGNvbnRyb2xzXG4gIHByaXZhdGUgY29udHJvbHNTMjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgczJTdHJhaWdodDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgczJEZWZsZWN0ZWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHMyQm91bmNlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5GaXJlQnVyc3Q6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkJlYW1Ub2dnbGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkRlZHVjZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gU3RhZ2UgMyBjb250cm9sc1xuICBwcml2YXRlIGNvbnRyb2xzUzM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHMzUGF0aWVudFRhYnM6IEhUTUxCdXR0b25FbGVtZW50W107XG4gIHByaXZhdGUgczNLdlNsaWRlcjogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzM0t2VmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5YcmF5U2NhbjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuWHJheVRyZWF0OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBNb2RhbHMgJiBUb2FzdFxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQ2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RNc2c6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0VGltZXI/OiBudW1iZXI7XG5cbiAgcHVibGljIHR1dG9yaWFsT3BlbiA9IGZhbHNlO1xuICBwdWJsaWMgY29uY2VwdE9wZW4gPSBmYWxzZTtcbiAgcHVibGljIGdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcElkeCA9IDA7XG4gIHByaXZhdGUgcGVuZGluZ1R1dG9yaWFsQWZ0ZXJTdGFydCA9IHRydWU7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgc2NlbmU6IExhYlNjZW5lLFxuICAgIGF1ZGlvOiBMYWJBdWRpbyxcbiAgICBvblNhdmVOZWVkZWQ6ICgpID0+IHZvaWQsXG4gICAgb25SZXNldEFsbDogKCkgPT4gdm9pZFxuICApIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMub25TYXZlTmVlZGVkID0gb25TYXZlTmVlZGVkO1xuICAgIHRoaXMub25SZXNldEFsbCA9IG9uUmVzZXRBbGw7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMudWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpITtcbiAgICB0aGlzLmJ0blN0YXJ0TGFiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1sYWInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blRpdGxlR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5UaXRsZU11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMudGFiU3RhZ2UxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1zdGFnZS0xJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy50YWJTdGFnZTIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLXN0YWdlLTInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRhYlN0YWdlMyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItc3RhZ2UtMycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5IZWxwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWxwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5vYmplY3RpdmVTdHJpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmplY3RpdmUtc3RyaXAnKSE7XG5cbiAgICB0aGlzLmNvbnRyb2xzUzEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbHMtc3RhZ2UtMScpITtcbiAgICB0aGlzLnMxUmFkTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnczEtcmFkLWxhYmVsJykhO1xuICAgIHRoaXMuczFSYWRGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3MxLXJhZC1maWxsJykhO1xuICAgIHRoaXMuYnRuTGVhZEdlYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxlYWQtZ2VhcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuczFQcm9nVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnczEtcHJvZy10aXRsZScpITtcbiAgICB0aGlzLnMxUHJvZ1ZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzMS1wcm9nLXZhbCcpITtcbiAgICB0aGlzLnMxUHJvZ0ZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnczEtcHJvZy1maWxsJykhO1xuICAgIHRoaXMuYnRuUzFBY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXMxLWFjdGlvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUzFTZWNvbmRhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXMxLXNlY29uZGFyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5jb250cm9sc1MyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2xzLXN0YWdlLTInKSE7XG4gICAgdGhpcy5zMlN0cmFpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3MyLXN0cmFpZ2h0JykhO1xuICAgIHRoaXMuczJEZWZsZWN0ZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnczItZGVmbGVjdGVkJykhO1xuICAgIHRoaXMuczJCb3VuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnczItYm91bmNlJykhO1xuICAgIHRoaXMuYnRuRmlyZUJ1cnN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maXJlLWJ1cnN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5CZWFtVG9nZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1iZWFtLXRvZ2dsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuRGVkdWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZWR1Y2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29udHJvbHNTMyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9scy1zdGFnZS0zJykhO1xuICAgIHRoaXMuczNQYXRpZW50VGFicyA9IEFycmF5LmZyb20oXG4gICAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcjczMtcGF0aWVudC10YWJzIGJ1dHRvbicpXG4gICAgKSBhcyBIVE1MQnV0dG9uRWxlbWVudFtdO1xuICAgIHRoaXMuczNLdlNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzMy1rdi1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuczNLdlZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzMy1rdi12YWwnKSE7XG4gICAgdGhpcy5idG5YcmF5U2NhbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4teHJheS1zY2FuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5YcmF5VHJlYXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXhyYXktdHJlYXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpITtcbiAgICB0aGlzLm1vZGFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jYXJkJykhO1xuICAgIHRoaXMudG9hc3RNc2cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtbXNnJykhO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9ucygpO1xuICB9XG5cbiAgcHVibGljIGVuYWJsZVN0YXJ0KHR1dG9yaWFsU2VlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGVuZGluZ1R1dG9yaWFsQWZ0ZXJTdGFydCA9ICF0dXRvcmlhbFNlZW47XG4gICAgdGhpcy5idG5TdGFydExhYi5kaXNhYmxlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnRMYWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudWlMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IHNob3dUdXQgPSB0aGlzLnBlbmRpbmdUdXRvcmlhbEFmdGVyU3RhcnQ7XG4gICAgICB0aGlzLnBlbmRpbmdUdXRvcmlhbEFmdGVyU3RhcnQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRHYW1lKDEsICFzaG93VHV0KTtcbiAgICAgIGlmIChzaG93VHV0KSB7XG4gICAgICAgIHRoaXMub3BlblR1dG9yaWFsKDApO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRpdGxlR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgdG9nZ2xlTXV0ZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9ucygpO1xuICAgIH07XG4gICAgdGhpcy5idG5UaXRsZU11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB0b2dnbGVNdXRlKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB0b2dnbGVNdXRlKTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuVHV0b3JpYWwoMCk7XG4gICAgfSk7XG5cbiAgICAvLyBTdGFnZSBzd2l0Y2hlciB0YWJzXG4gICAgW3RoaXMudGFiU3RhZ2UxLCB0aGlzLnRhYlN0YWdlMiwgdGhpcy50YWJTdGFnZTNdLmZvckVhY2goKHRhYikgPT4ge1xuICAgICAgdGFiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzdCA9IE51bWJlcih0YWIuZGF0YXNldC5zdGFnZSkgYXMgU3RhZ2VJZDtcbiAgICAgICAgaWYgKHN0ID4gdGhpcy5zY2VuZS51bmxvY2tlZFN0YWdlKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldFN0YWdlKHN0LCB0cnVlKTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFN0YWdlIDEgY29udHJvbHNcbiAgICB0aGlzLmJ0bkxlYWRHZWFyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zY2VuZS50b2dnbGVMZWFkR2VhcigpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuUzFBY3Rpb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNjZW5lLnRyaWdnZXJTdGFnZTFBY3Rpb24oKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blMxU2Vjb25kYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyU3RhZ2UxU2Vjb25kYXJ5KCk7XG4gICAgfSk7XG5cbiAgICAvLyBTdGFnZSAyIGNvbnRyb2xzXG4gICAgdGhpcy5idG5GaXJlQnVyc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNjZW5lLmZpcmVBbHBoYUJ1cnN0KDEwKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkJlYW1Ub2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNjZW5lLnRvZ2dsZUNvbnRpbnVvdXNCZWFtKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5EZWR1Y2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5EZWR1Y3Rpb25Nb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RhZ2UgMyBjb250cm9sc1xuICAgIHRoaXMuczNQYXRpZW50VGFicy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnBhdGllbnQpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2NlbmUuc2VsZWN0UGF0aWVudChpZHgpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5zM0t2U2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zZXRYcmF5Vm9sdGFnZShOdW1iZXIodGhpcy5zM0t2U2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5YcmF5U2Nhbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2NlbmUuY2FwdHVyZVhyYXkoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blhyYXlUcmVhdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2NlbmUuY29uZmlybVRyZWF0UGF0aWVudCgpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyAmJiAhdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdG9nZ2xlTXV0ZSgpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NlbmUuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBpZiAodGhpcy5zY2VuZS5zdGFnZSA9PT0gMSkgdGhpcy5zY2VuZS50cmlnZ2VyU3RhZ2UxQWN0aW9uKCk7XG4gICAgICAgICAgZWxzZSBpZiAodGhpcy5zY2VuZS5zdGFnZSA9PT0gMikgdGhpcy5zY2VuZS5maXJlQWxwaGFCdXJzdCgxMCk7XG4gICAgICAgICAgZWxzZSBpZiAodGhpcy5zY2VuZS5zdGFnZSA9PT0gMykgdGhpcy5zY2VuZS5jYXB0dXJlWHJheSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTY2VuZSBldmVudHNcbiAgICB0aGlzLnNjZW5lLmJ1cy5vbignc3RhdGVDaGFuZ2VkJywgKCkgPT4ge1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB0aGlzLm9uU2F2ZU5lZWRlZCgpO1xuICAgIH0pO1xuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdjb25jZXB0JywgKGlkKSA9PiB7XG4gICAgICBpZiAoIXRoaXMudHV0b3JpYWxPcGVuKSB7XG4gICAgICAgIHRoaXMub3BlbkNvbmNlcHRNb2RhbChpZCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5zY2VuZS5idXMub24oJ3RvYXN0JywgKG1zZykgPT4gdGhpcy5zaG93VG9hc3QobXNnKSk7XG4gICAgdGhpcy5zY2VuZS5idXMub24oJ3N0YWdlQ29tcGxldGUnLCAoc3RhZ2UpID0+IHtcbiAgICAgIHRoaXMub25TYXZlTmVlZGVkKCk7XG4gICAgICB0aGlzLm9wZW5TdGFnZUNvbXBsZXRlTW9kYWwoc3RhZ2UpO1xuICAgIH0pO1xuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdhbGxDb21wbGV0ZScsICgpID0+IHtcbiAgICAgIHRoaXMub25TYXZlTmVlZGVkKCk7XG4gICAgICB0aGlzLm9wZW5GaW5hbFN1bW1hcnlNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gICAgdGhpcy5idG5UaXRsZU11dGUudGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0TXNnLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RNc2cuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0TXNnLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCAzNDAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jSHVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjZW5lLnNjcmVlbiA9PT0gJ3RpdGxlJykgcmV0dXJuO1xuXG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjZW5lLnNjb3JlKTtcblxuICAgIC8vIFN0YWdlIHRhYnNcbiAgICBjb25zdCB0YWJzOiBbSFRNTEJ1dHRvbkVsZW1lbnQsIFN0YWdlSWRdW10gPSBbXG4gICAgICBbdGhpcy50YWJTdGFnZTEsIDFdLFxuICAgICAgW3RoaXMudGFiU3RhZ2UyLCAyXSxcbiAgICAgIFt0aGlzLnRhYlN0YWdlMywgM10sXG4gICAgXTtcbiAgICB0YWJzLmZvckVhY2goKFt0YWIsIGlkXSkgPT4ge1xuICAgICAgdGFiLmRpc2FibGVkID0gaWQgPiB0aGlzLnNjZW5lLnVubG9ja2VkU3RhZ2U7XG4gICAgICB0YWIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zY2VuZS5zdGFnZSA9PT0gaWQpO1xuICAgICAgdGFiLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCB0aGlzLnNjZW5lLmNvbXBsZXRlZFN0YWdlcy5oYXMoaWQpKTtcbiAgICB9KTtcblxuICAgIC8vIFRvZ2dsZSBzdGFnZSBjb250cm9sIGJhcnNcbiAgICB0aGlzLmNvbnRyb2xzUzEuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY2VuZS5zdGFnZSAhPT0gMSk7XG4gICAgdGhpcy5jb250cm9sc1MyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2NlbmUuc3RhZ2UgIT09IDIpO1xuICAgIHRoaXMuY29udHJvbHNTMy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNjZW5lLnN0YWdlICE9PSAzKTtcblxuICAgIGlmICh0aGlzLnNjZW5lLnN0YWdlID09PSAxKSB7XG4gICAgICB0aGlzLnN5bmNTdGFnZTFIdWQoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NlbmUuc3RhZ2UgPT09IDIpIHtcbiAgICAgIHRoaXMuc3luY1N0YWdlMkh1ZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN5bmNTdGFnZTNIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNTdGFnZTFIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgczEgPSB0aGlzLnNjZW5lLnMxO1xuICAgIGNvbnN0IHJhZFBjdCA9IE1hdGgucm91bmQoczEucmFkaWF0aW9uKTtcbiAgICBjb25zdCByYWRTdGF0dXMgPSByYWRQY3QgPCA0NSA/ICdTYWZlJyA6IHJhZFBjdCA8IDc1ID8gJ0NhdXRpb24nIDogJ0hpZ2ghJztcbiAgICB0aGlzLnMxUmFkTGFiZWwudGV4dENvbnRlbnQgPSBgJHtyYWRTdGF0dXN9ICgke3JhZFBjdH0lKWA7XG4gICAgdGhpcy5zMVJhZEZpbGwuc3R5bGUud2lkdGggPSBgJHtyYWRQY3R9JWA7XG4gICAgdGhpcy5zMVJhZEZpbGwuY2xhc3NOYW1lID0gYG1ldGVyLWZpbGwke3JhZFBjdCA+PSA3NSA/ICcgZGFuZ2VyJyA6IHJhZFBjdCA+PSA0NSA/ICcgd2FybicgOiAnJ31gO1xuXG4gICAgdGhpcy5idG5MZWFkR2Vhci50ZXh0Q29udGVudCA9IHMxLmxlYWRHZWFyID8gJ0xlYWQgR2VhcjogT24nIDogJ0xlYWQgR2VhcjogT2ZmJztcbiAgICB0aGlzLmJ0bkxlYWRHZWFyLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1hY3RpdmUnLCBzMS5sZWFkR2Vhcik7XG5cbiAgICB0aGlzLmJ0blMxU2Vjb25kYXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYnRuUzFBY3Rpb24uZGlzYWJsZWQgPSBmYWxzZTtcblxuICAgIGlmIChzMS5zdGVwID09PSAxKSB7XG4gICAgICBpZiAoczEub3JlQWRkZWQgPCAzKSB7XG4gICAgICAgIHRoaXMub2JqZWN0aXZlU3RyaXAudGV4dENvbnRlbnQgPSBgU3RlcCAxLzQ6IFRhcCBwaXRjaGJsZW5kZSBvcmUgY2h1bmtzICgke3MxLm9yZUFkZGVkfS8zKSB0byBkcm9wIGludG8gc3VsZnVyaWMgYWNpZC5gO1xuICAgICAgICB0aGlzLnMxUHJvZ1RpdGxlLnRleHRDb250ZW50ID0gJ09yZSBBZGRlZCc7XG4gICAgICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoKHMxLm9yZUFkZGVkIC8gMykgKiAxMDApO1xuICAgICAgICB0aGlzLnMxUHJvZ1ZhbC50ZXh0Q29udGVudCA9IGAke3MxLm9yZUFkZGVkfS8zYDtcbiAgICAgICAgdGhpcy5zMVByb2dGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgICAgICB0aGlzLmJ0blMxQWN0aW9uLnRleHRDb250ZW50ID0gJ0FkZCBPcmUgQ2h1bmsnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5vYmplY3RpdmVTdHJpcC50ZXh0Q29udGVudCA9ICdTdGVwIDEvNDogU3RpciAmIEhlYXQgdGhlIHN1bGZ1cmljIGFjaWQgZmxhc2sgdG8gZGlzc29sdmUgdGhlIHBpdGNoYmxlbmRlIG9yZS4nO1xuICAgICAgICB0aGlzLnMxUHJvZ1RpdGxlLnRleHRDb250ZW50ID0gJ0Rpc3NvbHZpbmcnO1xuICAgICAgICB0aGlzLnMxUHJvZ1ZhbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoczEuZGlzc29sdmVQcm9ncmVzcyl9JWA7XG4gICAgICAgIHRoaXMuczFQcm9nRmlsbC5zdHlsZS53aWR0aCA9IGAke3MxLmRpc3NvbHZlUHJvZ3Jlc3N9JWA7XG4gICAgICAgIHRoaXMuYnRuUzFBY3Rpb24udGV4dENvbnRlbnQgPSAnU3RpciAmIEhlYXQnO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoczEuc3RlcCA9PT0gMikge1xuICAgICAgdGhpcy5vYmplY3RpdmVTdHJpcC50ZXh0Q29udGVudCA9ICdTdGVwIDIvNDogRmlsdGVyIGFuZCBzZXR0bGUgb3V0IHRoZSBoZWF2eSBkYXJrIG1pbmVyYWwgcmVzaWR1ZS4nO1xuICAgICAgdGhpcy5zMVByb2dUaXRsZS50ZXh0Q29udGVudCA9ICdGaWx0ZXJpbmcgUmVzaWR1ZSc7XG4gICAgICB0aGlzLnMxUHJvZ1ZhbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoczEuc2V0dGxlUHJvZ3Jlc3MpfSVgO1xuICAgICAgdGhpcy5zMVByb2dGaWxsLnN0eWxlLndpZHRoID0gYCR7czEuc2V0dGxlUHJvZ3Jlc3N9JWA7XG4gICAgICB0aGlzLmJ0blMxQWN0aW9uLnRleHRDb250ZW50ID0gJ1NldHRsZSAmIEZpbHRlcic7XG4gICAgfSBlbHNlIGlmIChzMS5zdGVwID09PSAzKSB7XG4gICAgICB0aGlzLm9iamVjdGl2ZVN0cmlwLnRleHRDb250ZW50ID0gczEuYmFyaXVtQWRkZWRcbiAgICAgICAgPyAnU3RlcCAzLzQ6IFN0aXIgZ2VudGx5IHNvIGJhcml1bSBjcnlzdGFscyB0cmFwIGFuZCBjby1wcmVjaXBpdGF0ZSB0aGUgdHJhY2UgcmFkaXVtLidcbiAgICAgICAgOiAnU3RlcCAzLzQ6IFRhcCB0aGUgQmFDbDIgamFyIChvciBidXR0b24pIHRvIGFkZCBCYXJpdW0gU2FsdHMgZm9yIGNvLXByZWNpcGl0YXRpb24uJztcbiAgICAgIHRoaXMuczFQcm9nVGl0bGUudGV4dENvbnRlbnQgPSAnQ28tUHJlY2lwaXRhdGlvbic7XG4gICAgICB0aGlzLnMxUHJvZ1ZhbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoczEuYmFyaXVtUHJvZ3Jlc3MpfSVgO1xuICAgICAgdGhpcy5zMVByb2dGaWxsLnN0eWxlLndpZHRoID0gYCR7czEuYmFyaXVtUHJvZ3Jlc3N9JWA7XG4gICAgICB0aGlzLmJ0blMxQWN0aW9uLnRleHRDb250ZW50ID0gczEuYmFyaXVtQWRkZWQgPyAnU3RpciBQcmVjaXBpdGF0ZScgOiAnQWRkIEJhcml1bSBTYWx0cyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlU3RyaXAudGV4dENvbnRlbnQgPVxuICAgICAgICBzMS5jcnlzdGFsUGhhc2UgPT09ICdoZWF0J1xuICAgICAgICAgID8gYFN0ZXAgNC80IChDeWNsZSAke3MxLmNyeXN0YWxDeWNsZSArIDF9LzMpOiBIZWF0IHRoZSByYWRpdW0tYmFyaXVtIHNvbHV0aW9uIHRvIGRpc3NvbHZlIGNyeXN0YWxzLmBcbiAgICAgICAgICA6IGBTdGVwIDQvNCAoQ3ljbGUgJHtzMS5jcnlzdGFsQ3ljbGUgKyAxfS8zKTogQ29vbCAmIENyeXN0YWxsaXplIHRvIGNvbmNlbnRyYXRlIGVtZXJhbGQgUmFkaXVtIWA7XG4gICAgICB0aGlzLnMxUHJvZ1RpdGxlLnRleHRDb250ZW50ID0gJ1JhZGl1bSBQdXJpdHknO1xuICAgICAgdGhpcy5zMVByb2dWYWwudGV4dENvbnRlbnQgPSBgJHtzMS5wdXJpdHl9JWA7XG4gICAgICB0aGlzLnMxUHJvZ0ZpbGwuc3R5bGUud2lkdGggPSBgJHtzMS5wdXJpdHl9JWA7XG4gICAgICB0aGlzLmJ0blMxQWN0aW9uLnRleHRDb250ZW50ID0gJ0hlYXQgU29sdXRpb24nO1xuICAgICAgdGhpcy5idG5TMUFjdGlvbi5kaXNhYmxlZCA9IHMxLmNyeXN0YWxQaGFzZSAhPT0gJ2hlYXQnO1xuICAgICAgdGhpcy5idG5TMVNlY29uZGFyeS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuUzFTZWNvbmRhcnkuZGlzYWJsZWQgPSBzMS5jcnlzdGFsUGhhc2UgIT09ICdjb29sJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNTdGFnZTJIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgczIgPSB0aGlzLnNjZW5lLnMyO1xuICAgIHRoaXMuczJTdHJhaWdodC50ZXh0Q29udGVudCA9IFN0cmluZyhzMi5zdHJhaWdodCk7XG4gICAgdGhpcy5zMkRlZmxlY3RlZC50ZXh0Q29udGVudCA9IFN0cmluZyhzMi5kZWZsZWN0ZWQpO1xuICAgIHRoaXMuczJCb3VuY2UudGV4dENvbnRlbnQgPSBTdHJpbmcoczIuYm91bmNlQmFja3MpO1xuXG4gICAgdGhpcy5idG5CZWFtVG9nZ2xlLnRleHRDb250ZW50ID0gczIuY29udGludW91c0JlYW1cbiAgICAgID8gJ0NvbnRpbnVvdXMgQmVhbTogT24nXG4gICAgICA6ICdDb250aW51b3VzIEJlYW06IE9mZic7XG4gICAgdGhpcy5idG5CZWFtVG9nZ2xlLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1hY3RpdmUnLCBzMi5jb250aW51b3VzQmVhbSk7XG5cbiAgICB0aGlzLmJ0bkRlZHVjZS5kaXNhYmxlZCA9ICFzMi5kZWR1Y3Rpb25VbmxvY2tlZDtcbiAgICBjb25zdCB0b3RhbCA9IHMyLnN0cmFpZ2h0ICsgczIuZGVmbGVjdGVkICsgczIuYm91bmNlQmFja3M7XG4gICAgaWYgKHMyLmNvbXBsZXRlZCkge1xuICAgICAgdGhpcy5vYmplY3RpdmVTdHJpcC50ZXh0Q29udGVudCA9ICdBdG9taWMgTnVjbGV1cyBEaXNjb3ZlcmVkISBLZWVwIGV4cGVyaW1lbnRpbmcgb3IgYWR2YW5jZSB0byBTdGFnZSAzLic7XG4gICAgfSBlbHNlIGlmIChzMi5kZWR1Y3Rpb25VbmxvY2tlZCkge1xuICAgICAgdGhpcy5vYmplY3RpdmVTdHJpcC50ZXh0Q29udGVudCA9ICdEYXRhIGNvbGxlY3RlZCEgVGFwIFwiRGVkdWNlIFN0cnVjdHVyZVwiIHRvIGV4cGxhaW4gd2h5IHJhcmUgcGFydGljbGVzIGJvdW5jZWQgYmFjay4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm9iamVjdGl2ZVN0cmlwLnRleHRDb250ZW50ID0gYEZpcmUgYWxwaGEgcGFydGljbGVzIGF0IHRoZSBnb2xkIGZvaWwgKCR7TWF0aC5taW4odG90YWwsIDQ1KX0vNDUpIGFuZCB3YXRjaCBmb3IgcmFyZSBCb3VuY2UtQmFja3MhYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNTdGFnZTNIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgczMgPSB0aGlzLnNjZW5lLnMzO1xuICAgIGNvbnN0IHAgPSBQQVRJRU5UX0NBU0VTW3MzLmFjdGl2ZVBhdGllbnRdO1xuICAgIGNvbnN0IHRyZWF0ZWQgPSBzMy50cmVhdGVkW3AuaWRdO1xuXG4gICAgdGhpcy5zM1BhdGllbnRUYWJzLmZvckVhY2goKGJ0biwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBkb25lID0gczMudHJlYXRlZFtpZHhdO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gZG9uZSA/IGBDYXNlICR7aWR4ICsgMX0gXHUyNzEzYCA6IGBDYXNlICR7aWR4ICsgMX1gO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1hY3RpdmUnLCBpZHggPT09IHMzLmFjdGl2ZVBhdGllbnQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zM0t2U2xpZGVyLnZhbHVlID0gU3RyaW5nKHMzLnZvbHRhZ2VLdik7XG4gICAgdGhpcy5zM0t2VmFsLnRleHRDb250ZW50ID0gYCR7czMudm9sdGFnZUt2fSBrVmA7XG4gICAgdGhpcy5idG5YcmF5VHJlYXQuZGlzYWJsZWQgPSAhczMubG9jYXRlZEluanVyeSB8fCB0cmVhdGVkO1xuXG4gICAgaWYgKHRyZWF0ZWQpIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlU3RyaXAudGV4dENvbnRlbnQgPSBgJHtwLm5hbWV9IHRyZWF0ZWQhIFNlbGVjdCBhbm90aGVyIHBlbmRpbmcgY2FzZSB0byBjb250aW51ZSB0cmlhZ2UuYDtcbiAgICB9IGVsc2UgaWYgKHMzLnNjYW5uZWRRdWFsaXR5ID09PSAnY2xlYXInICYmIHMzLmxvY2F0ZWRJbmp1cnkpIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlU3RyaXAudGV4dENvbnRlbnQgPSBgJHtwLmluanVyeUxhYmVsfSBsb2NhdGVkISBUYXAgXCJDb25maXJtICYgVHJlYXRcIiB0byBjb21wbGV0ZSB0cmlhZ2UuYDtcbiAgICB9IGVsc2UgaWYgKHMzLnNjYW5uZWRRdWFsaXR5ID09PSAnY2xlYXInKSB7XG4gICAgICB0aGlzLm9iamVjdGl2ZVN0cmlwLnRleHRDb250ZW50ID0gYENsZWFyIHNjYW4hIFRhcCB0aGUgJHtwLmluanVyeVR5cGUgPT09ICdmcmFjdHVyZScgPyAnZGFyayBmcmFjdHVyZSBjcmFjaycgOiAnYnJpZ2h0IG1ldGFsbGljIGZyYWdtZW50J30gb24gdGhlIFgtcmF5IHBsYXRlLmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlU3RyaXAudGV4dENvbnRlbnQgPSBgJHtwLm5hbWV9OiAke3Auc3VtbWFyeX0gQWRqdXN0IGtWICYgdGFwIENhcHR1cmUgWC1SYXkuYDtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBNT0RBTFMgPT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIG9wZW5Nb2RhbChodG1sOiBzdHJpbmcsIGdvbGRCb3JkZXIgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxDYXJkLmNsYXNzTmFtZSA9IGBtb2RhbC1jYXJkJHtnb2xkQm9yZGVyID8gJyBnb2xkLWJvcmRlcicgOiAnJ31gO1xuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHdhc1R1dG9yaWFsID0gdGhpcy50dXRvcmlhbE9wZW47XG4gICAgdGhpcy50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmNvbmNlcHRPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5nbG9zc2FyeU9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKHRoaXMuc2NlbmUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudWlMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBBZnRlciBjbG9zaW5nIG9uYm9hcmRpbmcgdHV0b3JpYWwsIGltbWVkaWF0ZWx5IHNob3cgU3RhZ2UgMSBTdGVwIDEgY29uY2VwdCBpZiB1bnNlZW5cbiAgICBpZiAod2FzVHV0b3JpYWwgJiYgdGhpcy5zY2VuZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnNjZW5lLnN0YWdlID09PSAxKSB7XG4gICAgICB0aGlzLnNjZW5lLm1heWJlRW1pdENvbmNlcHQoJ2Rpc3NvbHZlJyk7XG4gICAgfVxuICAgIHRoaXMub25TYXZlTmVlZGVkKCk7XG4gIH1cblxuICBwdWJsaWMgb3BlblR1dG9yaWFsKHN0ZXBJZHggPSAwKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMuY29uY2VwdE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwSWR4ID0gc3RlcElkeDtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcElkeF07XG4gICAgY29uc3QgaXNMYXN0ID0gc3RlcElkeCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMTtcblxuICAgIGNvbnN0IGRvdHMgPSBUVVRPUklBTF9TVEVQUy5tYXAoXG4gICAgICAoXywgaSkgPT4gYDxzcGFuIGNsYXNzPVwic3RlcC1kb3Qke2kgPT09IHN0ZXBJZHggPyAnIGFjdGl2ZScgOiAnJ31cIj48L3NwYW4+YFxuICAgICkuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+JHtzdGVwLmtpY2tlcn08L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtzdGVwLnRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke3N0ZXAuYm9keX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPiR7c3RlcC50aXB9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGVwLWRvdHNcIj4ke2RvdHN9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJidG4tcm93XCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cInR1dC1za2lwXCIgY2xhc3M9XCJidG4gYnRuLWdob3N0IGJ0bi1zbVwiPlNraXA8L2J1dHRvbj5cbiAgICAgICAgICAke3N0ZXBJZHggPiAwID8gJzxidXR0b24gaWQ9XCJ0dXQtcHJldlwiIGNsYXNzPVwiYnRuIGJ0bi1naG9zdCBidG4tc21cIj5CYWNrPC9idXR0b24+JyA6ICcnfVxuICAgICAgICAgIDxidXR0b24gaWQ9XCJ0dXQtbmV4dFwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5IGJ0bi1zbVwiPiR7aXNMYXN0ID8gJ1N0YXJ0IExhYicgOiAnTmV4dCd9PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXNraXAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXByZXYnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5UdXRvcmlhbChzdGVwSWR4IC0gMSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1uZXh0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgaWYgKGlzTGFzdCkgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICBlbHNlIHRoaXMub3BlblR1dG9yaWFsKHN0ZXBJZHggKyAxKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuQ29uY2VwdE1vZGFsKGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlID0gQ09OQ0VQVF9OT1RFU1tpZF07XG4gICAgdGhpcy5jb25jZXB0T3BlbiA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPiR7bm90ZS5raWNrZXJ9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7bm90ZS50aXRsZX08L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtub3RlLmJvZHl9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXRcIj4ke25vdGUucmVhbFdvcmxkfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiY29uY2VwdC1nbG9zc2FyeVwiIGNsYXNzPVwiYnRuIGJ0bi1naG9zdCBidG4tc21cIj5PcGVuIEdsb3NzYXJ5PC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJjb25jZXB0LW9rXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLXNtXCI+R290IEl0PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmNvbmNlcHRPcGVuID0gZmFsc2U7XG5cbiAgICBjb25zdCBpdGVtc0h0bWwgPSBHTE9TU0FSWV9FTlRSSUVTLm1hcChcbiAgICAgIChnKSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7Zy50ZXJtfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtnLmRlZmluaXRpb259PGJyPjxzcGFuIHN0eWxlPVwiY29sb3I6IzZlZTdiNztmb250LXNpemU6MTNweDtcIj5FeGFtcGxlOiAke2cuZXhhbXBsZX08L3NwYW4+PC9kaXY+XG4gICAgICA8L2Rpdj5gXG4gICAgKS5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5QbGFpbi1MYW5ndWFnZSBTY2llbmNlIFJlZmVyZW5jZTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5TY2llbmNlIEdsb3NzYXJ5PC9oMj5cbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1saXN0XCI+JHtpdGVtc0h0bWx9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEzcHg7IGNvbG9yOnZhcigtLXRleHQtbXV0ZWQpO1wiPk9wZW4gYW55dGltZSBmcm9tIHRoZSB0b3AgYmFyLjwvc3Bhbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImdsb3NzYXJ5LWNsb3NlXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLXNtXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5EZWR1Y3Rpb25Nb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRPcGVuID0gdHJ1ZTtcbiAgICBjb25zdCBjaG9pY2VzSHRtbCA9IERFRFVDVElPTl9RVUVTVElPTi5jaG9pY2VzXG4gICAgICAubWFwKFxuICAgICAgICAoYykgPT5cbiAgICAgICAgICBgPGJ1dHRvbiBjbGFzcz1cImJ0biBjaG9pY2UtYnRuXCIgZGF0YS1jaG9pY2U9XCIke2MuaWR9XCI+JHtjLnRleHR9PC9idXR0b24+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoXG4gICAgICBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+U3RhZ2UgMiBcdTIwMjIgU2NpZW50aWZpYyBEZWR1Y3Rpb248L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+V2hhdCBJcyBJbnNpZGUgYW4gQXRvbT88L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtERURVQ1RJT05fUVVFU1RJT04ucHJvbXB0fTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtbGlzdFwiPiR7Y2hvaWNlc0h0bWx9PC9kaXY+XG4gICAgICA8ZGl2IGlkPVwiZGVkdWN0aW9uLWZlZWRiYWNrXCIgY2xhc3M9XCJtb2RhbC1jYWxsb3V0IGhpZGRlblwiPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiZGVkdWN0aW9uLWNsb3NlXCIgY2xhc3M9XCJidG4gYnRuLWdob3N0IGJ0bi1zbVwiPkJhY2sgdG8gTGFiPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJkZWR1Y3Rpb24tY29udGludWVcIiBjbGFzcz1cImJ0biBidG4tZ29sZCBidG4tc20gaGlkZGVuXCI+VW5sb2NrIFN0YWdlIDM8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGAsXG4gICAgICB0cnVlXG4gICAgKTtcblxuICAgIGNvbnN0IGZiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZHVjdGlvbi1mZWVkYmFjaycpITtcbiAgICBjb25zdCBjb250QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZHVjdGlvbi1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIGNvbnN0IGNob2ljZUJ0bnMgPSBBcnJheS5mcm9tKHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3JBbGwoJy5jaG9pY2UtYnRuJykpIGFzIEhUTUxCdXR0b25FbGVtZW50W107XG5cbiAgICBjaG9pY2VCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBjaG9pY2UgPSBERURVQ1RJT05fUVVFU1RJT04uY2hvaWNlcy5maW5kKChjKSA9PiBjLmlkID09PSBidG4uZGF0YXNldC5jaG9pY2UpITtcbiAgICAgICAgZmIudGV4dENvbnRlbnQgPSBjaG9pY2UuZmVlZGJhY2s7XG4gICAgICAgIGZiLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICBjaG9pY2VCdG5zLmZvckVhY2goKGIpID0+IGIuY2xhc3NMaXN0LnJlbW92ZSgnd3JvbmcnLCAnY29ycmVjdCcpKTtcbiAgICAgICAgaWYgKGNob2ljZS5jb3JyZWN0KSB7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2NvcnJlY3QnKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlEaXNjb3ZlcnlDaGltZSgpO1xuICAgICAgICAgIGNvbnRCdG4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3dyb25nJyk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5V2FybmluZ0JlZXAoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVkdWN0aW9uLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgY29udEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5zY2VuZS5jb21wbGV0ZVN0YWdlMkRlZHVjdGlvbigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuU3RhZ2VDb21wbGV0ZU1vZGFsKHN0YWdlOiBTdGFnZUlkKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0T3BlbiA9IHRydWU7XG4gICAgY29uc3QgaXNTMSA9IHN0YWdlID09PSAxO1xuICAgIGNvbnN0IHRpdGxlID0gaXNTMVxuICAgICAgPyAnUG9sb25pdW0gJiBSYWRpdW0gSXNvbGF0ZWQhJ1xuICAgICAgOiAnVGhlIEF0b21pYyBOdWNsZXVzIERpc2NvdmVyZWQhJztcbiAgICBjb25zdCBib2R5ID0gaXNTMVxuICAgICAgPyAnWW91ciBlbWVyYWxkIHZpYWwgZ2xvd3Mgd2l0aCBwdXJpZmllZCBSYWRpdW0gJiBQb2xvbml1bSEgWW91IHByb3ZlZCB0aGF0IGF0b21zIGNhbiByZWxlYXNlIGVuZXJneSBmcm9tIHdpdGhpblx1MjAxNHNoYXR0ZXJpbmcgdGhlIG9sZCBiaWxsaWFyZC1iYWxsIHRoZW9yeS4nXG4gICAgICA6ICdZb3VyIGdvbGQtZm9pbCBzY2F0dGVyaW5nIGRhdGEgcmV2ZWFsZWQgdGhlIGhpZGRlbiBhcmNoaXRlY3R1cmUgb2YgbWF0dGVyOiBhdG9tcyBhcmUgbW9zdGx5IGVtcHR5IHNwYWNlIHN1cnJvdW5kaW5nIGEgdGlueSwgdWx0cmEtZGVuc2UsIHBvc2l0aXZlbHkgY2hhcmdlZCBudWNsZXVzISc7XG4gICAgY29uc3QgbmV4dExhYmVsID0gaXNTMSA/ICdQcm9jZWVkIHRvIFN0YWdlIDI6IEdvbGQgRm9pbCcgOiAnUHJvY2VlZCB0byBTdGFnZSAzOiBYLVJheSBWYW4nO1xuICAgIGNvbnN0IG5leHRTdGFnZTogU3RhZ2VJZCA9IGlzUzEgPyAyIDogMztcblxuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkRpc2NvdmVyeSBNaWxlc3RvbmUgVW5sb2NrZWQ8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHt0aXRsZX08L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtib2R5fTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYWxsb3V0XCI+Q3VycmVudCBEaXNjb3ZlcnkgU2NvcmU6IDxzdHJvbmc+JHt0aGlzLnNjZW5lLnNjb3JlfTwvc3Ryb25nPiBcdTIwMjIgWW91IGNhbiByZXZpc2l0IGFueSB1bmxvY2tlZCBzdGFnZSB1c2luZyB0aGUgdG9wIHRhYnMuPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJzYy1zdGF5XCIgY2xhc3M9XCJidG4gYnRuLWdob3N0IGJ0bi1zbVwiPlN0YXkgSGVyZTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwic2MtbmV4dFwiIGNsYXNzPVwiYnRuIGJ0bi1nb2xkIGJ0bi1zbVwiPiR7bmV4dExhYmVsfTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCxcbiAgICAgIHRydWVcbiAgICApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjLXN0YXknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2MtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRTdGFnZShuZXh0U3RhZ2UsIHRydWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuRmluYWxTdW1tYXJ5TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0T3BlbiA9IHRydWU7XG4gICAgY29uc3Qgc2FmZXR5R3JhZGUgPVxuICAgICAgdGhpcy5zY2VuZS5zMS5tYXhSYWRpYXRpb24gPCA0NVxuICAgICAgICA/ICdFeGVtcGxhcnknXG4gICAgICAgIDogdGhpcy5zY2VuZS5zMS5tYXhSYWRpYXRpb24gPCA3NVxuICAgICAgICAgID8gJ0NhcmVmdWwnXG4gICAgICAgICAgOiAnTmVlZHMgU2hpZWxkaW5nJztcbiAgICBjb25zdCBhbHBoYVRvdGFsID1cbiAgICAgIHRoaXMuc2NlbmUuczIuc3RyYWlnaHQgKyB0aGlzLnNjZW5lLnMyLmRlZmxlY3RlZCArIHRoaXMuc2NlbmUuczIuYm91bmNlQmFja3M7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5FeHBlZGl0aW9uIENvbXBsZXRlIFx1MjAyMiBDaGllZiBQaW9uZWVyPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlBpb25lZXIgb2YgdGhlIEF0b208L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIEZyb20gcHJvY2Vzc2luZyByYXcgcGl0Y2hibGVuZGUgb3JlIHRvIHByb2JpbmcgdGhlIGF0b21pYyBudWNsZXVzIGFuZCBndWlkaW5nIGEgbW9iaWxlIFgtcmF5IGFtYnVsYW5jZSwgeW91IGNvbm5lY3RlZCBsYWJvcmF0b3J5IGJyZWFrdGhyb3VnaHMgdG8gcmVhbC13b3JsZCBtZWRpY2luZSFcbiAgICAgIDwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxzcGFuIGNsYXNzPVwidmFsXCI+JHt0aGlzLnNjZW5lLnNjb3JlfTwvc3Bhbj48c3BhbiBjbGFzcz1cImxibFwiPkRpc2NvdmVyeSBTY29yZTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxzcGFuIGNsYXNzPVwidmFsXCI+JHtzYWZldHlHcmFkZX08L3NwYW4+PHNwYW4gY2xhc3M9XCJsYmxcIj5MYWIgU2FmZXR5IFJhdGluZzwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxzcGFuIGNsYXNzPVwidmFsXCI+JHt0aGlzLnNjZW5lLnMyLmJvdW5jZUJhY2tzfSAvICR7YWxwaGFUb3RhbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJsYmxcIj5BbHBoYSBCb3VuY2UtQmFja3M8L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj48c3BhbiBjbGFzcz1cInZhbFwiPjMgLyAzPC9zcGFuPjxzcGFuIGNsYXNzPVwibGJsXCI+WC1SYXkgUGF0aWVudHMgVHJlYXRlZDwvc3Bhbj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwic3VtLXJlcGxheS1hbGxcIiBjbGFzcz1cImJ0biBidG4tZ2hvc3QgYnRuLXNtXCI+TmV3IEV4cGVkaXRpb248L2J1dHRvbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJ0bi1yb3dcIj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwic3VtLXMxXCIgY2xhc3M9XCJidG4gYnRuLWdob3N0IGJ0bi1zbVwiPlN0YWdlIDE8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwic3VtLXMyXCIgY2xhc3M9XCJidG4gYnRuLWdob3N0IGJ0bi1zbVwiPlN0YWdlIDI8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwic3VtLXMzXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLXNtXCI+U3RhZ2UgMzwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGAsXG4gICAgICB0cnVlXG4gICAgKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tcmVwbGF5LWFsbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5vblJlc2V0QWxsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1zMScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5zY2VuZS5yZXNldFN0YWdlMVN0YXRlKCk7XG4gICAgICB0aGlzLnNjZW5lLnNldFN0YWdlKDEsIGZhbHNlKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXMyJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc2V0U3RhZ2UyU3RhdGUoKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0U3RhZ2UoMiwgZmFsc2UpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tczMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuc2NlbmUucmVzZXRTdGFnZTNTdGF0ZSgpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRTdGFnZSgzLCBmYWxzZSk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RHZWlnZXJBdCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3JhZGlhbnRfbnVjbGV1c19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tZ3IubG9hZCh7IGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMycgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXROb2RlcygpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IG4gPSB0aGlzLmdldE5vZGVzKCk7XG4gICAgaWYgKCFuKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gbi5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gbi5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBuLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg5MjAsIG5vdyArIDAuMDQ1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNTUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChuLm91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cblxuICBwbGF5R2xhc3NDbGluaygpOiB2b2lkIHtcbiAgICBjb25zdCBuID0gdGhpcy5nZXROb2RlcygpO1xuICAgIGlmICghbikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IG4uY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGZyZXFzID0gWzE3NjAsIDI2MzddO1xuICAgIGZyZXFzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gbi5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IG4uY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmICsgTWF0aC5yYW5kb20oKSAqIDQwLCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKGlkeCA9PT0gMCA/IDAuMTYgOiAwLjA4LCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qobi5vdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjE5KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlCdWJibGVGaXp6KCk6IHZvaWQge1xuICAgIGNvbnN0IG4gPSB0aGlzLmdldE5vZGVzKCk7XG4gICAgaWYgKCFuKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gbi5jdHguY3VycmVudFRpbWU7XG4gICAgLy8gQnViYmxlIHBvcCArIGJyaWVmIGZpenpcbiAgICBjb25zdCBvc2MgPSBuLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IG4uY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBjb25zdCBiYXNlID0gMjgwICsgTWF0aC5yYW5kb20oKSAqIDI0MDtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2UsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2UgKiAyLjEsIG5vdyArIDAuMDkpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEzLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChuLm91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMSk7XG4gIH1cblxuICBwbGF5R2VpZ2VyQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgbiA9IHRoaXMuZ2V0Tm9kZXMoKTtcbiAgICBpZiAoIW4pIHJldHVybjtcbiAgICBjb25zdCBub3dNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdEdlaWdlckF0IDwgNjUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RHZWlnZXJBdCA9IG5vd01zO1xuXG4gICAgY29uc3Qgbm93ID0gbi5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3Iobi5jdHguc2FtcGxlUmF0ZSAqIDAuMDEyKTtcbiAgICBjb25zdCBidWYgPSBuLmN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgbi5jdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5leHAoLWkgLyAoYnVmZmVyU2l6ZSAqIDAuMjUpKTtcbiAgICB9XG4gICAgY29uc3Qgc3JjID0gbi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICBjb25zdCBmaWx0ZXIgPSBuLmN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAwICsgTWF0aC5yYW5kb20oKSAqIDYwMCwgbm93KTtcbiAgICBjb25zdCBnYWluID0gbi5jdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIyLCBub3cpO1xuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG4ub3V0KTtcbiAgICBzcmMuc3RhcnQobm93KTtcbiAgfVxuXG4gIHBsYXlGaWx0ZXJXaG9vc2goKTogdm9pZCB7XG4gICAgY29uc3QgbiA9IHRoaXMuZ2V0Tm9kZXMoKTtcbiAgICBpZiAoIW4pIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBuLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBkdXIgPSAwLjI2O1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKG4uY3R4LnNhbXBsZVJhdGUgKiBkdXIpO1xuICAgIGNvbnN0IGJ1ZiA9IG4uY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBuLmN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLnNpbigoaSAvIGJ1ZmZlclNpemUpICogTWF0aC5QSSk7XG4gICAgfVxuICAgIGNvbnN0IHNyYyA9IG4uY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgY29uc3QgZmlsdGVyID0gbi5jdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMjAwLCBub3cpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzMjAsIG5vdyArIGR1cik7XG4gICAgY29uc3QgZ2FpbiA9IG4uY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICBzcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChuLm91dCk7XG4gICAgc3JjLnN0YXJ0KG5vdyk7XG4gIH1cblxuICBwbGF5Q3J5c3RhbENoaW1lKHN0ZXAgPSAwKTogdm9pZCB7XG4gICAgY29uc3QgbiA9IHRoaXMuZ2V0Tm9kZXMoKTtcbiAgICBpZiAoIW4pIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBuLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBzY2FsZSA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIGNvbnN0IGJhc2UgPSBzY2FsZVtNYXRoLm1pbihzdGVwLCBzY2FsZS5sZW5ndGggLSAxKV07XG4gICAgW2Jhc2UsIGJhc2UgKiAxLjVdLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IG4uY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBuLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93ICsgaSAqIDAuMDUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIG5vdyArIGkgKiAwLjA1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQyICsgaSAqIDAuMDUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qobi5vdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGkgKiAwLjA1KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuNDUgKyBpICogMC4wNSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5QWxwaGFQaW5nKCk6IHZvaWQge1xuICAgIGNvbnN0IG4gPSB0aGlzLmdldE5vZGVzKCk7XG4gICAgaWYgKCFuKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gbi5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gbi5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBuLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg4ODAgKyBNYXRoLnJhbmRvbSgpICogMTQwLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA3LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA3KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qobi5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDc1KTtcbiAgfVxuXG4gIHBsYXlBbHBoYURlZmxlY3QoKTogdm9pZCB7XG4gICAgY29uc3QgbiA9IHRoaXMuZ2V0Tm9kZXMoKTtcbiAgICBpZiAoIW4pIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBuLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBuLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IG4uY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDEzMjAsIG5vdyArIDAuMTEpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEzKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qobi5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTQpO1xuICB9XG5cbiAgcGxheUFscGhhQm91bmNlQmFjaygpOiB2b2lkIHtcbiAgICBjb25zdCBuID0gdGhpcy5nZXROb2RlcygpO1xuICAgIGlmICghbikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IG4uY3R4LmN1cnJlbnRUaW1lO1xuICAgIC8vIERyYW1hdGljIGdvbGRlbiByaWNvY2hldCBiZWxsXG4gICAgY29uc3QgZnJlcXMgPSBbMTE3NC42NiwgMTc2MCwgMjM0OS4zMl07XG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBuLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gbi5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpZHggPT09IDAgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGYgKiAwLjk2LCBub3cgKyAwLjM2KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4IC8gKGlkeCArIDEpLCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qobi5vdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjQpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVhyYXlTaHV0dGVyKG92ZXJleHBvc2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgbiA9IHRoaXMuZ2V0Tm9kZXMoKTtcbiAgICBpZiAoIW4pIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBuLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBuLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IG4uY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IG92ZXJleHBvc2VkID8gJ3Nhd3Rvb3RoJyA6ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKG92ZXJleHBvc2VkID8gMTkwIDogMTIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUob3ZlcmV4cG9zZWQgPyA0MjAgOiAyNDAsIG5vdyArIDAuMjQpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE1LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI4KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qobi5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMyk7XG4gIH1cblxuICBwbGF5V2FybmluZ0JlZXAoKTogdm9pZCB7XG4gICAgY29uc3QgbiA9IHRoaXMuZ2V0Tm9kZXMoKTtcbiAgICBpZiAoIW4pIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBuLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBuLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IG4uY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzcXVhcmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzQwLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA5LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE0KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qobi5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTUpO1xuICB9XG5cbiAgcGxheURpc2NvdmVyeUNoaW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IG4gPSB0aGlzLmdldE5vZGVzKCk7XG4gICAgaWYgKCFuKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gbi5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDg1O1xuICAgICAgY29uc3Qgb3NjID0gbi5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IG4uY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNTUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qobi5vdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNTgpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIGRlbGV0ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYXZlRGF0YSwgU3RhZ2VJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdyYWRpYW50X251Y2xldXNfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZFN0YWdlOiAxLFxuICBjb21wbGV0ZWRTdGFnZXM6IFtdLFxuICBiZXN0U2NvcmU6IDAsXG4gIHR1dG9yaWFsU2VlbjogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBpc1ZhbGlkU3RhZ2UodmFsOiB1bmtub3duKTogdmFsIGlzIFN0YWdlSWQge1xuICByZXR1cm4gdmFsID09PSAxIHx8IHZhbCA9PT0gMiB8fCB2YWwgPT09IDM7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRTdGFnZXM6IFtdIH07XG4gIH1cbiAgY29uc3QgdW5sb2NrZWRTdGFnZTogU3RhZ2VJZCA9IGlzVmFsaWRTdGFnZShyYXcudW5sb2NrZWRTdGFnZSkgPyByYXcudW5sb2NrZWRTdGFnZSA6IDE7XG4gIGNvbnN0IGNvbXBsZXRlZFN0YWdlczogU3RhZ2VJZFtdID0gQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkU3RhZ2VzKVxuICAgID8gcmF3LmNvbXBsZXRlZFN0YWdlcy5maWx0ZXIoaXNWYWxpZFN0YWdlKVxuICAgIDogW107XG4gIGNvbnN0IGJlc3RTY29yZSA9IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKSAmJiAocmF3LmJlc3RTY29yZSBhcyBudW1iZXIpID49IDBcbiAgICA/IE1hdGguZmxvb3IocmF3LmJlc3RTY29yZSBhcyBudW1iZXIpXG4gICAgOiAwO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdW5sb2NrZWRTdGFnZSxcbiAgICBjb21wbGV0ZWRTdGFnZXMsXG4gICAgYmVzdFNjb3JlLFxuICAgIHR1dG9yaWFsU2VlbjogQm9vbGVhbihyYXcudHV0b3JpYWxTZWVuKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiByZXNldFNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGF0dGFjaEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXRTbmFwc2hvdCgpIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICApO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMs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QUFDO0FBQ3ZELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixtQkFBUyxlQUFlLEVBQUU7QUFBQSxRQUM1QjtBQUNBLFdBQUcsUUFBUTtBQUFBLE1BQ2I7QUFBQSxNQUNBLFFBQVE7QUFDTixhQUFLLE1BQU0sTUFBTSxVQUFVO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFNBQVM7QUFDUCxhQUFLLE1BQU0sT0FBTyxVQUFVO0FBQUEsTUFDOUI7QUFBQSxNQUNBLFVBQVUsT0FBZ0I7QUFDeEIsWUFBSSxTQUFTLGdCQUFnQixNQUFPLFVBQVMsZ0JBQWdCO0FBQzdELGlCQUFTLGVBQWUsZUFBZSxHQUFHLFVBQVUsSUFBSSxRQUFRO0FBQ2hFLGlCQUFTLGVBQWUsVUFBVSxHQUFHLFVBQVUsT0FBTyxRQUFRO0FBQzlELFdBQUcsV0FBVztBQUNkLGlCQUFTLFNBQVM7QUFDbEIsaUJBQVMsU0FBUyxPQUFPLEtBQUs7QUFDOUIsV0FBRyxRQUFRO0FBQUEsTUFDYjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
