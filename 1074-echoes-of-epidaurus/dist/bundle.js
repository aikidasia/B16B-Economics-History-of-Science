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

  // ../tmp/pf-build-phaser-shim-h11PtG/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-h11PtG/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/AmphitheaterScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/acoustics.ts
  var TIER_COUNT = 12;
  var MAX_SPECTATORS = 14e3;
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function evaluateAcoustics(params, act, firstRowPlaced) {
    if (!firstRowPlaced) {
      return {
        clarityPct: 18,
        rumbleFilterPct: 10,
        vocalProjectionPct: 22,
        echoDissonance: 0.85,
        spectatorsHearing: 1200,
        tierHearing: Array.from({ length: TIER_COUNT }, (_, i) => i < 2),
        isSuccess: false,
        diagnosis: "Place the limestone seating tiers first so vocal waves can bounce cleanly up the hillside!"
      };
    }
    const target = act.targetParams;
    const dSlope = Math.abs(params.slopeDeg - target.slopeDeg);
    const dHeight = Math.abs(params.stepHeightCm - target.stepHeightCm);
    const dSpacing = Math.abs(params.rowSpacingCm - target.rowSpacingCm);
    const slopeScore = Math.exp(-(dSlope * dSlope) / (2 * 6.5 * 6.5));
    const heightScore = Math.exp(-(dHeight * dHeight) / (2 * 10.5 * 10.5));
    const spacingScore = Math.exp(-(dSpacing * dSpacing) / (2 * 14 * 14));
    const rumbleFilterRaw = 0.62 * spacingScore + 0.38 * heightScore;
    const rumbleFilterPct = Math.round(clamp(rumbleFilterRaw * 100, 12, 99));
    const vocalProjectionRaw = 0.62 * slopeScore + 0.38 * heightScore;
    const vocalProjectionPct = Math.round(clamp(vocalProjectionRaw * 100, 15, 99));
    const unfilteredRumble = (1 - rumbleFilterRaw) * act.crowdRumbleLevel;
    const combined = 0.45 * vocalProjectionRaw + 0.42 * rumbleFilterRaw + 0.13 * (slopeScore * spacingScore) - unfilteredRumble * 0.24;
    const clarityPct = Math.round(clamp(combined * 104, 14, 99));
    const echoDissonance = clamp(1 - clarityPct / 95, 0, 1);
    const ratio = clamp((clarityPct - 12) / 84, 0.08, 1);
    const spectatorsHearing = Math.min(
      MAX_SPECTATORS,
      Math.round(ratio * MAX_SPECTATORS / 100) * 100
    );
    const litTiers = clamp(Math.round(ratio * TIER_COUNT), 1, TIER_COUNT);
    const tierHearing = Array.from({ length: TIER_COUNT }, (_, i) => i < litTiers);
    const isSuccess = clarityPct >= act.minClarityPct;
    let diagnosis = "Crystal-clear Epidaurus acoustics! Even a whisper reaches the top 14,000th seat.";
    if (!isSuccess) {
      const slopeNorm = dSlope / 6.5;
      const heightNorm = dHeight / 10.5;
      const spacingNorm = dSpacing / 14;
      if (slopeNorm >= heightNorm && slopeNorm >= spacingNorm) {
        diagnosis = params.slopeDeg < target.slopeDeg ? "Rows are too flat\u2014front spectators block the voice! Try raising Row Slope toward ~26\u201328\xB0." : "Rows are too steep\u2014sound bounces back as sharp red echoes! Lower Row Slope toward ~26\u201328\xB0.";
      } else if (spacingNorm >= heightNorm) {
        diagnosis = params.rowSpacingCm < target.rowSpacingCm ? "Row Spacing is too tight to trap low crowd rumble. Widen spacing toward ~80 cm." : "Row Spacing is too wide\u2014corrugated filtering is weakened. Narrow spacing toward ~80 cm.";
      } else {
        diagnosis = params.stepHeightCm < target.stepHeightCm ? "Limestone steps are too shallow to lift vocal waves. Raise Step Height toward ~38\u201340 cm." : "Limestone steps are too tall, creating harsh slap-back echoes! Lower Step Height toward ~38\u201340 cm.";
      }
    }
    return {
      clarityPct,
      rumbleFilterPct,
      vocalProjectionPct,
      echoDissonance,
      spectatorsHearing,
      tierHearing,
      isSuccess,
      diagnosis
    };
  }
  function sampleOscilloscope(x, timeSec, dissonance, pulseEnergy) {
    const env = Math.sin(Math.PI * x);
    const amp = 0.25 + 0.58 * pulseEnergy;
    const cleanWave = Math.sin(x * 20 - timeSec * 7.5) * 0.65 + Math.sin(x * 36 - timeSec * 11.2) * 0.28 + Math.cos(x * 12 - timeSec * 4.2) * 0.14;
    const rumble = Math.sin(x * 6.5 + timeSec * 3.8) * 0.55;
    const harshHarmonic = Math.sin(x * 58 + timeSec * 23) * Math.sin(x * 29 - timeSec * 15);
    const spikeGate = Math.abs(Math.sin(x * 19 - timeSec * 9.5)) > 0.78 ? 1 : 0;
    const jaggedSpike = spikeGate * Math.sign(harshHarmonic) * (0.7 + 0.45 * Math.abs(harshHarmonic));
    const blended = cleanWave * (1 - dissonance * 0.55) + (rumble * 0.65 + harshHarmonic * 0.45 + jaggedSpike * 0.95) * dissonance;
    const y = clamp(blended * env * amp, -1, 1);
    const spikeIntensity = clamp(dissonance * (0.45 + 0.55 * spikeGate) * (0.4 + 0.6 * pulseEnergy), 0, 1);
    return { y, spikeIntensity };
  }

  // src/scenes/AmphitheaterScene.ts
  var AmphitheaterScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    bg;
    skeneColumn;
    chorusSprite;
    protagonistSprite;
    activeMaskBadge;
    stageGfx;
    tiersGfx;
    crowdGfx;
    waveGfx;
    scopeGfx;
    blueprintLabel;
    scopeTitleText;
    scopeMetricsText;
    speechBubbleText;
    speechBubbleBg;
    firstRowHitZone;
    params = { slopeDeg: 18, stepHeightCm: 26, rowSpacingCm: 62 };
    firstRowPlaced = false;
    lastResult = null;
    activeMaskIndex = 0;
    simTime = 0;
    waveArcs = [];
    sparks = [];
    pulseEnergy = 0.2;
    speechTimer = 0;
    celebrationTimer = 0;
    tierGeoms = [];
    stageOriginX = 240;
    stageOriginY = 460;
    speechOriginX = 285;
    speechOriginY = 390;
    resizeHandler;
    constructor() {
      super({ key: "AmphitheaterScene" });
    }
    preload() {
      this.load.image("epidaurus_sky", "assets/backgrounds/epidaurus_sky.png");
      this.load.image("protagonist", "assets/sprites/protagonist.png");
      this.load.image("chorus", "assets/sprites/chorus.png");
      this.load.image("skene_column", "assets/sprites/skene_column.png");
      this.load.spritesheet("masks_sheet", "assets/sprites/masks_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.simTime = 0;
      this.waveArcs = [];
      this.sparks = [];
      this.pulseEnergy = 0.22;
      this.speechTimer = 0;
      this.celebrationTimer = 0;
      this.bg = this.add.image(0, 0, "epidaurus_sky").setOrigin(0.5, 0.5).setDepth(0);
      this.stageGfx = this.add.graphics().setDepth(4);
      this.skeneColumn = this.add.image(0, 0, "skene_column").setOrigin(0.5, 1).setDepth(6);
      this.chorusSprite = this.add.image(0, 0, "chorus").setOrigin(0.5, 1).setDepth(7);
      this.protagonistSprite = this.add.image(0, 0, "protagonist").setOrigin(0.5, 1).setDepth(8);
      this.activeMaskBadge = this.add.sprite(0, 0, "masks_sheet", this.activeMaskIndex).setOrigin(0.5, 0.5).setDepth(11);
      this.tiersGfx = this.add.graphics().setDepth(9);
      this.crowdGfx = this.add.graphics().setDepth(10);
      this.waveGfx = this.add.graphics().setDepth(15);
      this.speechBubbleBg = this.add.graphics().setDepth(18);
      this.speechBubbleText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#242936",
        align: "center",
        wordWrap: { width: 280 }
      }).setOrigin(0.5, 0.5).setDepth(19).setVisible(false);
      this.blueprintLabel = this.add.text(0, 0, "Tap to Place First Limestone Row", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        color: "#fff8e2",
        backgroundColor: "#1b465e",
        padding: { left: 12, right: 12, top: 7, bottom: 7 }
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.firstRowHitZone = this.add.zone(0, 0, 260, 140).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true }).setDepth(21);
      this.firstRowHitZone.on("pointerdown", () => {
        if (!this.firstRowPlaced) {
          this.eventsBus.emit("request-place-first-row");
        }
      });
      this.scopeGfx = this.add.graphics().setDepth(16);
      this.scopeTitleText = this.add.text(0, 0, "ACOUSTIC WAVE OSCILLOSCOPE", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "12px",
        color: "#f4d382"
      }).setOrigin(0, 0).setDepth(17);
      this.scopeMetricsText = this.add.text(0, 0, "Rumble Filter: --%   \u2022   Voice Lift: --%", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "11px",
        color: "#dcebf2"
      }).setOrigin(0, 0).setDepth(17);
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.eventsBus.emit("scene-ready");
    }
    showBlueprintPrompt = false;
    setAcousticState(params, firstRowPlaced, result, maskIndex, showBlueprintPrompt = true) {
      this.params = { ...params };
      this.firstRowPlaced = firstRowPlaced;
      this.lastResult = result;
      this.activeMaskIndex = maskIndex;
      this.showBlueprintPrompt = showBlueprintPrompt;
      if (this.activeMaskBadge) {
        this.activeMaskBadge.setFrame(maskIndex);
      }
      if (this.scale && this.stageGfx) {
        this.rebuildGeometry(this.scale.width, this.scale.height);
      }
    }
    triggerSoundWave(result, spokenLine) {
      this.lastResult = result;
      this.pulseEnergy = 1;
      for (let i = 0; i < 3; i++) {
        this.waveArcs.push({
          age: -i * 0.18,
          maxAge: 1.55,
          good: result.isSuccess,
          dissonance: result.echoDissonance,
          clarityPct: result.clarityPct
        });
      }
      if (spokenLine && this.speechBubbleText) {
        this.speechBubbleText.setText(spokenLine).setVisible(true);
        this.speechTimer = 3.6;
      }
      if (result.isSuccess) {
        this.celebrationTimer = 2.4;
        this.spawnApplauseSparks();
      }
    }
    stepSimulation(seconds) {
      if (!this.scale || !this.stageGfx) return;
      const dt = Math.min(Math.max(seconds, 0), 0.1);
      const steps = Math.max(1, Math.ceil(seconds / 0.016));
      const stepDt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.advance(stepDt || dt);
      }
      this.renderDynamicFrame();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.advance(dt);
      this.renderDynamicFrame();
    }
    advance(dt) {
      this.simTime += dt;
      this.pulseEnergy = Math.max(0.22, this.pulseEnergy - dt * 0.42);
      if (this.speechTimer > 0) {
        this.speechTimer = Math.max(0, this.speechTimer - dt);
        if (this.speechTimer === 0 && this.speechBubbleText) {
          this.speechBubbleText.setVisible(false);
          this.speechBubbleBg.clear();
        }
      }
      if (this.celebrationTimer > 0) {
        this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
      }
      for (let i = this.waveArcs.length - 1; i >= 0; i--) {
        this.waveArcs[i].age += dt;
        if (this.waveArcs[i].age >= this.waveArcs[i].maxAge) {
          this.waveArcs.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 24 * dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
    }
    spawnApplauseSparks() {
      const colors = [16174949, 5231029, 16774614, 15244092];
      for (const tier of this.tierGeoms) {
        for (let k = 0; k < 4; k++) {
          this.sparks.push({
            x: tier.x + tier.w * (0.2 + Math.random() * 0.6),
            y: tier.y - 10 - Math.random() * 14,
            vx: (Math.random() - 0.5) * 46,
            vy: -36 - Math.random() * 58,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.9,
            color: colors[Math.floor(Math.random() * colors.length)],
            radius: 2.5 + Math.random() * 2.8
          });
        }
      }
    }
    layoutScene(width, height) {
      if (!this.bg) return;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bg.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const isPhonePortrait = width < 600 && height > width;
      const deckReserve = isPhonePortrait ? Math.min(235, height * 0.31) : Math.min(138, height * 0.22);
      const groundY = height - deckReserve - 16;
      const unitScale = import_phaser.default.Math.Clamp(Math.min(width / 1280, height / 720), 0.52, 1.15);
      this.stageOriginX = Math.max(54, width * 0.08);
      this.stageOriginY = groundY;
      const colX = this.stageOriginX + 18 * unitScale;
      this.skeneColumn.setPosition(colX, groundY).setScale(0.54 * unitScale);
      const chorusX = this.stageOriginX + 96 * unitScale;
      this.chorusSprite.setPosition(chorusX, groundY).setScale(0.37 * unitScale);
      const protagX = this.stageOriginX + 206 * unitScale;
      this.protagonistSprite.setPosition(protagX, groundY).setScale(0.41 * unitScale);
      this.speechOriginX = protagX + 22 * unitScale;
      this.speechOriginY = groundY - 146 * unitScale;
      this.activeMaskBadge.setPosition(protagX - 2 * unitScale, groundY - 216 * unitScale).setScale(0.105 * unitScale);
      this.rebuildGeometry(width, height);
    }
    rebuildGeometry(width, height) {
      if (!this.stageGfx) return;
      const isPhonePortrait = width < 600 && height > width;
      const deckReserve = isPhonePortrait ? Math.min(235, height * 0.31) : Math.min(138, height * 0.22);
      const groundY = height - deckReserve - 16;
      const unitScale = import_phaser.default.Math.Clamp(Math.min(width / 1280, height / 720), 0.52, 1.15);
      this.stageGfx.clear();
      const stageLeft = Math.max(12, this.stageOriginX - 42 * unitScale);
      const stageRight = this.stageOriginX + 292 * unitScale;
      const stageW = stageRight - stageLeft;
      this.stageGfx.fillStyle(9204560, 0.45);
      this.stageGfx.fillRect(0, groundY, width, height - groundY);
      this.stageGfx.fillStyle(16116693, 1);
      this.stageGfx.fillRoundedRect(stageLeft, groundY - 4, stageW, 24, 6);
      this.stageGfx.lineStyle(2, 12948803, 0.9);
      this.stageGfx.strokeRoundedRect(stageLeft, groundY - 4, stageW, 24, 6);
      this.stageGfx.fillStyle(12077613, 0.9);
      this.stageGfx.fillRect(stageLeft + 10, groundY + 11, stageW - 20, 4);
      this.tierGeoms = [];
      const tiersStartX = stageRight + 18 * unitScale;
      const availableW = Math.max(150, width - tiersStartX - 18);
      const maxRiseH = Math.max(110, groundY - (isPhonePortrait ? 210 : 148));
      const spacingFactor = (this.params.rowSpacingCm - 58) / (106 - 58);
      const baseStepW = availableW / TIER_COUNT * (0.86 + 0.18 * spacingFactor);
      const slopeRad = import_phaser.default.Math.DegToRad(this.params.slopeDeg);
      const heightScale = this.params.stepHeightCm / 38;
      let curX = tiersStartX;
      let curY = groundY;
      for (let i = 0; i < TIER_COUNT; i++) {
        const stepW = Math.min(baseStepW, (width - 14 - curX) / Math.max(1, TIER_COUNT - i));
        const rawRise = Math.tan(slopeRad) * stepW * (0.72 + 0.28 * heightScale);
        const stepH = import_phaser.default.Math.Clamp(rawRise, 7, maxRiseH / TIER_COUNT + 9);
        curY -= stepH;
        this.tierGeoms.push({
          x: curX,
          y: curY,
          w: Math.max(14, stepW),
          h: stepH
        });
        curX += stepW;
      }
      const firstTier = this.tierGeoms[0];
      if (firstTier) {
        const zoneX = firstTier.x + Math.min(120, availableW * 0.32);
        const zoneY = groundY - 42;
        this.firstRowHitZone.setPosition(zoneX, zoneY).setSize(Math.max(180, availableW * 0.65), 140);
        this.firstRowHitZone.setVisible(!this.firstRowPlaced);
        this.blueprintLabel.setPosition(zoneX, zoneY - 36).setVisible(!this.firstRowPlaced);
      }
      this.drawLimestoneTiers(groundY);
    }
    drawLimestoneTiers(groundY) {
      this.tiersGfx.clear();
      if (!this.firstRowPlaced) {
        const first = this.tierGeoms[0];
        if (!first) return;
        const pulse = 0.55 + 0.35 * Math.sin(this.simTime * 5);
        this.tiersGfx.lineStyle(3, 16174949, pulse);
        this.tiersGfx.fillStyle(16174949, 0.16 * pulse);
        for (let i = 0; i < 4; i++) {
          const t = this.tierGeoms[i];
          this.tiersGfx.fillRect(t.x, t.y, t.w + 2, groundY - t.y);
          this.tiersGfx.strokeRect(t.x, t.y, t.w + 2, groundY - t.y);
        }
        return;
      }
      for (let i = 0; i < this.tierGeoms.length; i++) {
        const t = this.tierGeoms[i];
        const hears = this.lastResult ? this.lastResult.tierHearing[i] : true;
        this.tiersGfx.fillStyle(i % 2 === 0 ? 15194558 : 14667954, 1);
        this.tiersGfx.fillRect(t.x, t.y, t.w + 1, groundY - t.y + 18);
        this.tiersGfx.fillStyle(hears ? 16446435 : 14470064, 1);
        this.tiersGfx.fillRect(t.x, t.y, t.w + 1, 5);
        this.tiersGfx.fillStyle(10126432, 0.65);
        this.tiersGfx.fillRect(t.x, t.y + 5, 4, Math.max(4, t.h * 0.55));
        this.tiersGfx.lineStyle(1.4, 9402968, 0.8);
        this.tiersGfx.strokeRect(t.x, t.y, t.w + 1, Math.max(6, t.h));
      }
    }
    renderDynamicFrame() {
      const width = this.scale.width;
      const height = this.scale.height;
      const isPhonePortrait = width < 600 && height > width;
      const deckReserve = isPhonePortrait ? Math.min(235, height * 0.31) : Math.min(138, height * 0.22);
      const groundY = height - deckReserve - 16;
      if (this.protagonistSprite) {
        this.protagonistSprite.y = groundY + Math.sin(this.simTime * 2.2) * 1.5;
      }
      if (this.activeMaskBadge) {
        const baseMaskY = this.speechOriginY - 70;
        this.activeMaskBadge.y = baseMaskY + Math.sin(this.simTime * 2.8) * 4;
      }
      if (!this.firstRowPlaced) {
        this.drawLimestoneTiers(groundY);
      }
      this.drawSpectators();
      this.drawSoundWaves(width, groundY);
      this.drawOscilloscope(width, height);
      this.drawSpeechBubble();
    }
    drawSpectators() {
      this.crowdGfx.clear();
      if (!this.firstRowPlaced) return;
      const tunicColors = [2846090, 12081208, 13079098, 5208146, 9263994, 14206883];
      for (let i = 0; i < this.tierGeoms.length; i++) {
        const t = this.tierGeoms[i];
        const hears = this.lastResult ? this.lastResult.tierHearing[i] : false;
        const cheering = this.celebrationTimer > 0 && hears;
        const peopleOnTier = Math.max(2, Math.floor(t.w / 14));
        for (let p = 0; p < peopleOnTier; p++) {
          const px = t.x + (p + 0.5) / peopleOnTier * t.w;
          const bob = cheering ? Math.abs(Math.sin(this.simTime * 11 + i + p)) * 5 : 0;
          const py = t.y - bob;
          const color = tunicColors[(i * 5 + p * 3) % tunicColors.length];
          const alpha = hears || !this.lastResult ? 0.96 : 0.45;
          this.crowdGfx.fillStyle(color, alpha);
          this.crowdGfx.fillRoundedRect(px - 4, py - 12, 8, 12, 3);
          this.crowdGfx.fillStyle(15914934, alpha);
          this.crowdGfx.fillCircle(px, py - 15.5, 3.6);
          if (cheering) {
            this.crowdGfx.lineStyle(1.8, 15914934, 0.95);
            this.crowdGfx.beginPath();
            this.crowdGfx.moveTo(px - 3, py - 9);
            this.crowdGfx.lineTo(px - 7, py - 18);
            this.crowdGfx.moveTo(px + 3, py - 9);
            this.crowdGfx.lineTo(px + 7, py - 18);
            this.crowdGfx.strokePath();
          }
        }
      }
    }
    drawSoundWaves(width, groundY) {
      this.waveGfx.clear();
      const startX = this.speechOriginX;
      const startY = this.speechOriginY;
      const lastTier = this.tierGeoms[this.tierGeoms.length - 1];
      const targetX = lastTier ? lastTier.x + lastTier.w * 0.7 : width * 0.9;
      const targetY = lastTier ? lastTier.y - 14 : groundY - 180;
      const idleR = 24 + this.simTime * 28 % 68;
      const idleA = Math.max(0, 0.24 * (1 - idleR / 92));
      this.waveGfx.lineStyle(2, 16044930, idleA);
      this.waveGfx.beginPath();
      this.waveGfx.arc(startX, startY, idleR, -0.85, 0.45);
      this.waveGfx.strokePath();
      for (const wave of this.waveArcs) {
        if (wave.age < 0) continue;
        const progress = import_phaser.default.Math.Clamp(wave.age / wave.maxAge, 0, 1);
        const fade = 1 - progress * 0.85;
        if (wave.good) {
          const maxDist = import_phaser.default.Math.Distance.Between(startX, startY, targetX, targetY);
          const radius = 26 + progress * maxDist * 1.04;
          this.waveGfx.lineStyle(4.5, 16240741, 0.85 * fade);
          this.waveGfx.beginPath();
          this.waveGfx.arc(startX, startY, radius, -0.92, 0.22);
          this.waveGfx.strokePath();
          this.waveGfx.lineStyle(2.5, 4114610, 0.75 * fade);
          this.waveGfx.beginPath();
          this.waveGfx.arc(startX, startY, Math.max(12, radius - 14), -0.88, 0.18);
          this.waveGfx.strokePath();
          const filterIdx = Math.floor(progress * (this.tierGeoms.length - 1));
          const tier = this.tierGeoms[filterIdx];
          if (tier) {
            this.waveGfx.lineStyle(2, 5231029, 0.55 * fade);
            this.waveGfx.strokeCircle(tier.x + tier.w * 0.4, tier.y + 4, 9 + progress * 10);
          }
        } else {
          const reach = 0.65 + wave.clarityPct / 100 * 0.35;
          const curEndX = import_phaser.default.Math.Linear(startX + 40, targetX, Math.min(1, progress * 1.35) * reach);
          this.waveGfx.lineStyle(8, 16720932, 0.32 * fade);
          this.strokeJaggedRedWave(startX + 10, startY, curEndX, targetY, progress, wave.dissonance);
          this.waveGfx.lineStyle(3, 16732754, 0.96 * fade);
          this.strokeJaggedRedWave(startX + 10, startY, curEndX, targetY, progress, wave.dissonance);
          const bounceR = 22 + progress * 110;
          this.waveGfx.lineStyle(2.6, 16726843, 0.72 * fade);
          this.waveGfx.strokeCircle(curEndX, import_phaser.default.Math.Linear(startY, targetY, Math.min(1, progress * 1.35) * reach), bounceR * 0.48);
        }
      }
      for (const s of this.sparks) {
        const a = 1 - s.life / s.maxLife;
        this.waveGfx.fillStyle(s.color, a);
        this.waveGfx.fillCircle(s.x, s.y, s.radius);
      }
    }
    strokeJaggedRedWave(x0, y0, x1, y1, progress, dissonance) {
      const segs = 28;
      const spikeAmp = (18 + 38 * dissonance) * (1 - progress * 0.3);
      this.waveGfx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const bx = import_phaser.default.Math.Linear(x0, x1, t);
        const by = import_phaser.default.Math.Linear(y0, y1, t);
        const env = Math.sin(Math.PI * t);
        const spike = Math.sin(t * 34 + this.simTime * 22) * (Math.abs(Math.sin(t * 17 - this.simTime * 11)) > 0.55 ? 1.45 : 0.45);
        const py = by + spike * spikeAmp * env;
        if (i === 0) this.waveGfx.moveTo(bx, py);
        else this.waveGfx.lineTo(bx, py);
      }
      this.waveGfx.strokePath();
    }
    drawOscilloscope(width, height) {
      this.scopeGfx.clear();
      const isCompact = width < 900 || height < 480;
      const isPortraitPhone = width < 600 && height > width;
      const scopeW = isPortraitPhone ? Math.min(260, width - 24) : isCompact ? 236 : 310;
      const scopeH = isCompact ? 76 : 104;
      const sx = width - scopeW - 14;
      const sy = isPortraitPhone ? 190 : isCompact ? 62 : 82;
      const dissonance = this.lastResult ? this.lastResult.echoDissonance : 0.45;
      const isRedAlert = this.lastResult ? !this.lastResult.isSuccess && this.pulseEnergy > 0.28 : false;
      this.scopeGfx.fillStyle(1254968, 0.88);
      this.scopeGfx.fillRoundedRect(sx, sy, scopeW, scopeH, 12);
      this.scopeGfx.lineStyle(2, isRedAlert ? 16731469 : 14066506, 0.92);
      this.scopeGfx.strokeRoundedRect(sx, sy, scopeW, scopeH, 12);
      const waveTop = sy + 24;
      const waveH = scopeH - 44;
      const midY = waveTop + waveH * 0.5;
      this.scopeGfx.lineStyle(1, 4945814, 0.25);
      this.scopeGfx.lineBetween(sx + 10, midY, sx + scopeW - 10, midY);
      for (let gx = 1; gx < 6; gx++) {
        const x = sx + scopeW * gx / 6;
        this.scopeGfx.lineBetween(x, waveTop, x, waveTop + waveH);
      }
      const samples = 72;
      const traceColor = this.lastResult && !this.lastResult.isSuccess ? 16730955 : this.lastResult && this.lastResult.isSuccess ? 5231029 : 16041564;
      this.scopeGfx.lineStyle(4.5, traceColor, 0.28);
      this.strokeScopeTrace(sx + 10, scopeW - 20, midY, waveH * 0.46, samples, dissonance);
      this.scopeGfx.lineStyle(2.2, traceColor, 0.96);
      this.strokeScopeTrace(sx + 10, scopeW - 20, midY, waveH * 0.46, samples, dissonance);
      this.scopeTitleText.setPosition(sx + 12, sy + 6);
      const rumbleTxt = this.lastResult ? `${this.lastResult.rumbleFilterPct}%` : "--%";
      const voiceTxt = this.lastResult ? `${this.lastResult.vocalProjectionPct}%` : "--%";
      this.scopeMetricsText.setPosition(sx + 12, sy + scopeH - 17).setText(`Rumble Filter: ${rumbleTxt}  \u2022  Voice Lift: ${voiceTxt}`);
    }
    strokeScopeTrace(leftX, traceW, midY, ampY, samples, dissonance) {
      this.scopeGfx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const { y } = sampleOscilloscope(u, this.simTime, dissonance, this.pulseEnergy);
        const px = leftX + u * traceW;
        const py = midY + y * ampY;
        if (i === 0) this.scopeGfx.moveTo(px, py);
        else this.scopeGfx.lineTo(px, py);
      }
      this.scopeGfx.strokePath();
    }
    drawSpeechBubble() {
      this.speechBubbleBg.clear();
      if (!this.speechBubbleText.visible) return;
      const bx = import_phaser.default.Math.Clamp(this.speechOriginX + 70, 155, this.scale.width - 160);
      const by = Math.max(120, this.speechOriginY - 82);
      this.speechBubbleText.setPosition(bx, by);
      const bounds = this.speechBubbleText.getBounds();
      const padX = 12;
      const padY = 8;
      this.speechBubbleBg.fillStyle(16512747, 0.95);
      this.speechBubbleBg.fillRoundedRect(
        bounds.x - padX,
        bounds.y - padY,
        bounds.width + padX * 2,
        bounds.height + padY * 2,
        10
      );
      this.speechBubbleBg.lineStyle(2, 12948803, 0.95);
      this.speechBubbleBg.strokeRoundedRect(
        bounds.x - padX,
        bounds.y - padY,
        bounds.width + padX * 2,
        bounds.height + padY * 2,
        10
      );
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
  var AudioSystem = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "echoes_epidaurus_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/epidaurus_lyre.mp3",
          whisper: "assets/audio/sfx_whisper.wav",
          applause: "assets/audio/sfx_applause.wav",
          echo_bad: "assets/audio/sfx_echo_bad.wav",
          stone: "assets/audio/sfx_stone.wav",
          ui: "assets/audio/sfx_ui.wav",
          fanfare: "assets/audio/sfx_fanfare.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    playWhisper() {
      this.manager.unlock();
      this.manager.playSfx("whisper", { volume: 0.78, jitter: 0.04 });
    }
    playApplause() {
      this.manager.unlock();
      this.manager.playSfx("applause", { volume: 0.8 });
    }
    playBadEcho() {
      this.manager.unlock();
      this.manager.playSfx("echo_bad", { volume: 0.75 });
    }
    playStone() {
      this.manager.unlock();
      this.manager.playSfx("stone", { volume: 0.55, jitter: 0.08, minGapMs: 70 });
    }
    playUi() {
      this.manager.unlock();
      this.manager.playSfx("ui", { volume: 0.5, jitter: 0.03 });
    }
    playFanfare() {
      this.manager.unlock();
      this.manager.playSfx("fanfare", { volume: 0.85 });
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/data/curriculum.ts
  var CONCEPT_CARDS = {
    acoustics: {
      id: "acoustics",
      tag: "Physics of Sound",
      title: "Limestone Acoustics & Corrugation",
      pronunciation: "uh-KOO-stiks  \u2022  kor-uh-GAY-shun",
      maskIndex: 3,
      summary: "In ancient Epidaurus, 14,000 spectators sat up to 60 meters from the stage without a single microphone. The secret was stepped limestone rows! Their regular corrugated pattern acts like an acoustic filter: it absorbs low-frequency crowd murmur and wind rumble (below 500 Hz) while bouncing crisp human speech frequencies (1,000\u20134,000 Hz) cleanly up to the top seats.",
      realWorldTitle: "Real-World Connection: Modern Concert Halls",
      realWorldBody: "Acoustic engineers still use stepped stone ridges, wooden diffusers, and sloped seating in modern symphony halls, movie theaters, and school auditoriums to cancel muddy echoes and keep voices clear."
    },
    chorus: {
      id: "chorus",
      tag: "Greek Theater Element",
      title: "The Chorus & Orchestra",
      pronunciation: "KOR-us  \u2022  OR-kes-truh",
      maskIndex: 3,
      summary: 'The circular stage floor is called the Orchestra ("dancing place"). Here, the Chorus\u2014a group of masked citizens\u2014speaks and sings as the voice of the community, questioning the hero\u2019s choices and reminding the audience of civic duty.',
      realWorldTitle: "Real-World Connection: Community Dialogue",
      realWorldBody: "Greek drama wasn\u2019t just entertainment; it was a civic town hall where thousands of citizens reflected together on fairness, leadership, and responsibility."
    },
    hamartia: {
      id: "hamartia",
      tag: "Act I \u2022 Aristotle\u2019s Tragic Arc",
      title: "Hamartia (Tragic Flaw)",
      pronunciation: "ha-mar-TEE-ah",
      maskIndex: 0,
      summary: "Aristotle described Hamartia as a noble character\u2019s fateful mistake or blind spot\u2014often driven by Hubris (excessive pride). Rather than being pure villains, tragic heroes make relatable errors in judgment that set the whole story in motion.",
      realWorldTitle: "Real-World Connection: Everyday Decision-Making",
      realWorldBody: "Recognizing our own blind spots\u2014like refusing advice when we feel overconfident\u2014is a practical life skill in teamwork, science, and leadership."
    },
    anagnorisis: {
      id: "anagnorisis",
      tag: "Act II \u2022 Aristotle\u2019s Tragic Arc",
      title: "Anagnorisis (Recognition)",
      pronunciation: "an-ag-NOR-ih-sis",
      maskIndex: 1,
      summary: "Anagnorisis is the dramatic turning point when the protagonist suddenly sees the truth about their own actions. The mask shifts from proud certainty to startled realization\u2014often delivered in a hushed, breathless whisper that must still reach the back row!",
      realWorldTitle: "Real-World Connection: Critical Thinking",
      realWorldBody: "In both drama and real life, owning up to a mistake when new evidence appears takes courage and opens the door to repairing harm."
    },
    catharsis: {
      id: "catharsis",
      tag: "Act III \u2022 Aristotle\u2019s Tragic Arc",
      title: "Catharsis (Emotional Release)",
      pronunciation: "kuh-THAR-sis",
      maskIndex: 2,
      summary: "Catharsis is the deep emotional release and renewal the audience feels at the end of a tragedy. By sharing pity and awe together, spectators leave feeling wiser, calmer, and more connected to their fellow citizens.",
      realWorldTitle: "Real-World Connection: Empathy Through Storytelling",
      realWorldBody: "Books, films, and theater today still use catharsis to help people process big emotions safely and build empathy for others."
    }
  };
  var GLOSSARY_ORDER = ["acoustics", "chorus", "hamartia", "anagnorisis", "catharsis"];
  var ACTS = [
    {
      index: 0,
      shortLabel: "Act I: Hamartia",
      title: "Act I \u2014 The Proud Decree (Hamartia)",
      greekTerm: "Hamartia",
      conceptId: "hamartia",
      maskIndex: 0,
      minClarityPct: 78,
      crowdRumbleLevel: 0.55,
      targetParams: { slopeDeg: 26, stepHeightCm: 38, rowSpacingCm: 80 },
      initialParams: { slopeDeg: 18, stepHeightCm: 26, rowSpacingCm: 62 },
      acousticBrief: "Afternoon breezes rustle the cypress trees. Tune the limestone rows to at least 78% Clarity so Archon Lykos\u2019s proud decree reaches all 14,000 citizens.",
      chorusPrompt: 'Chorus of Elders: "Archon Lykos! The mountain springs run low. If you divert the valley river to gild your marble palace, the hillside farms will thirst. Will you hear the city\u2019s counsel?"',
      choices: [
        {
          id: "act1_hubris",
          label: "Proud Hubris (Fits Hamartia)",
          line: '"No council binds my hand! My monument will shine across Greece\u2014the river shall obey its ruler!"',
          isCanonical: true,
          feedback: "Spot on! Archon Lykos\u2019s overconfidence (Hubris) creates his Hamartia\u2014a fatal error in judgment that sets the tragedy in motion."
        },
        {
          id: "act1_cancel",
          label: "Immediately Agree & Cancel",
          line: '"You are right, Elders. Let us pause the palace today and hold a budget meeting instead."',
          isCanonical: false,
          feedback: "Wise governance in real life, but in Aristotle\u2019s tragic arc, Act I needs a fateful mistake (Hamartia) so the audience can witness the cost of unchecked pride."
        },
        {
          id: "act1_joke",
          label: "Lighthearted Comedy",
          line: '"Perhaps we should build a giant water slide for the goats instead!"',
          isCanonical: false,
          feedback: "That fits an ancient Greek Comedy! For a Civic Tragedy, choose the dramatic beat that reveals Lykos\u2019s proud blind spot."
        }
      ],
      successBanner: "Act I Staged! The crowd gasps as Archon Lykos\u2019s hubris echoes cleanly across the marble tiers."
    },
    {
      index: 1,
      shortLabel: "Act II: Anagnorisis",
      title: "Act II \u2014 The Whispered Truth (Anagnorisis)",
      greekTerm: "Anagnorisis",
      conceptId: "anagnorisis",
      maskIndex: 1,
      minClarityPct: 84,
      crowdRumbleLevel: 0.72,
      targetParams: { slopeDeg: 27, stepHeightCm: 40, rowSpacingCm: 82 },
      initialParams: { slopeDeg: 35, stepHeightCm: 54, rowSpacingCm: 98 },
      acousticBrief: "The terraces are restless! Lykos delivers his moment of recognition in a fragile whisper. Reach 84% Clarity to silence dissonant echoes.",
      chorusPrompt: 'Chorus of Elders: "Look to the dry cisterns, Lykos. Even your own orchard withers. Whose hand brought drought upon Epidaurus?"',
      choices: [
        {
          id: "act2_blame",
          label: "Deny & Blame the Weather",
          line: '"It is mere bad luck! Surely the clouds simply forgot their schedule this summer."',
          isCanonical: false,
          feedback: "Denial delays the turning point. Anagnorisis happens when the hero finally sees the truth clearly."
        },
        {
          id: "act2_recognition",
          label: "Startled Recognition (Fits Anagnorisis)",
          line: '"Wait... my own canal drained the hillside! I built stone for my name and stole water from my neighbors..."',
          isCanonical: true,
          feedback: "Powerful Anagnorisis! In a hushed whisper, Lykos recognizes that his own hubris caused the crisis\u2014and the limestone steps carry every syllable."
        },
        {
          id: "act2_flee",
          label: "Sneak Away Silently",
          line: '"I will leave the stage quietly before anyone asks another question."',
          isCanonical: false,
          feedback: "A tragic hero must face the moment of realization in front of the Chorus so the audience feels the turning point."
        }
      ],
      successBanner: "Act II Staged! Even the highest row hears Lykos\u2019s whispered realization in breathless silence."
    },
    {
      index: 2,
      shortLabel: "Act III: Catharsis",
      title: "Act III \u2014 The Civic Oath (Catharsis)",
      greekTerm: "Catharsis",
      conceptId: "catharsis",
      maskIndex: 2,
      minClarityPct: 88,
      crowdRumbleLevel: 0.9,
      targetParams: { slopeDeg: 27, stepHeightCm: 39, rowSpacingCm: 81 },
      initialParams: { slopeDeg: 20, stepHeightCm: 52, rowSpacingCm: 64 },
      acousticBrief: "All 14,000 festival spectators murmur at once! Dial in Epidaurus\u2019s true corrugated limestone geometry to achieve 88% Clarity and total Catharsis.",
      chorusPrompt: 'Chorus of Elders: "Pride cracked the earth, yet truth still stands. How shall a humbled leader restore trust with the citizens?"',
      choices: [
        {
          id: "act3_catharsis",
          label: "Humility & Civic Renewal (Fits Catharsis)",
          line: '"Break my marble sluice and return the river to every field. Let our law\u2014not one ruler\u2019s pride\u2014guard Epidaurus forever."',
          isCanonical: true,
          feedback: "True Catharsis! Lykos accepts responsibility, heals the city, and leaves all 14,000 spectators united in emotional release and civic wisdom."
        },
        {
          id: "act3_stubborn",
          label: "Double Down on Pride",
          line: '"Never mind the farms\u2014build the marble palace twice as tall!"',
          isCanonical: false,
          feedback: "Repeating hubris prevents emotional resolution. Catharsis requires hard-won wisdom and renewal."
        },
        {
          id: "act3_riddle",
          label: "Leave an Unrelated Riddle",
          line: '"What walks on four legs at dawn? Ask me again next festival!"',
          isCanonical: false,
          feedback: "A classic Greek riddle, but Act III needs a heartfelt civic resolution that brings emotional release to the audience."
        }
      ],
      successBanner: "Act III Staged! Thunderous applause rolls down all 55 tiers of Epidaurus\u201414,000 hearts moved as one!"
    }
  ];

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    audio;
    screen = "title";
    tutorialStep = 1;
    firstRowPlaced = false;
    actIndex = 0;
    actsCompleted = 0;
    score = 0;
    params = { ...ACTS[0].initialParams };
    lastResult = null;
    shownConcepts = /* @__PURE__ */ new Set();
    activeConceptId = null;
    pendingConceptQueue = [];
    selectedChoice = null;
    toastTimeout = null;
    // DOM Elements
    titleScreen = document.getElementById("title-screen");
    uiOverlay = document.getElementById("ui-overlay");
    hudAct = document.getElementById("hud-act");
    hudClarity = document.getElementById("hud-clarity");
    hudClarityBar = document.getElementById("hud-clarity-bar");
    hudSpectators = document.getElementById("hud-spectators");
    btnStart = document.getElementById("btn-start");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialBadge = document.getElementById("tutorial-badge");
    tutorialText = document.getElementById("tutorial-text");
    btnTutorialAction = document.getElementById("btn-tutorial-action");
    sliderSlope = document.getElementById("slider-slope");
    sliderHeight = document.getElementById("slider-height");
    sliderSpacing = document.getElementById("slider-spacing");
    valSlope = document.getElementById("val-slope");
    valHeight = document.getElementById("val-height");
    valSpacing = document.getElementById("val-spacing");
    btnTestWhisper = document.getElementById("btn-test-whisper");
    btnStageScene = document.getElementById("btn-stage-scene");
    statusToast = document.getElementById("status-toast");
    conceptModal = document.getElementById("concept-modal");
    conceptMask = document.getElementById("concept-mask");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptPronounce = document.getElementById("concept-pronounce");
    conceptBody = document.getElementById("concept-body");
    conceptRealWorld = document.getElementById("concept-realworld");
    btnConceptClose = document.getElementById("btn-concept-close");
    stageModal = document.getElementById("stage-modal");
    stageMask = document.getElementById("stage-mask");
    stageActTag = document.getElementById("stage-act-tag");
    stageTitle = document.getElementById("stage-title");
    stageChorusQuote = document.getElementById("stage-chorus-quote");
    stageChoices = document.getElementById("stage-choices");
    stageFeedback = document.getElementById("stage-feedback");
    btnStageCancel = document.getElementById("btn-stage-cancel");
    btnStagePerform = document.getElementById("btn-stage-perform");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    finaleModal = document.getElementById("finale-modal");
    finaleSummary = document.getElementById("finale-summary");
    btnPlayAgain = document.getElementById("btn-play-again");
    isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.bindEvents();
      this.populateGlossary();
      this.syncSlidersFromParams();
      this.syncSceneAndHud();
      this.updateMuteLabel();
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        tutorialStep: this.tutorialStep,
        firstRowPlaced: this.firstRowPlaced,
        actIndex: this.actIndex,
        actsCompleted: this.actsCompleted,
        params: { ...this.params },
        lastResult: this.lastResult ? { ...this.lastResult } : null,
        activeConceptId: this.activeConceptId,
        player: {
          role: "Epidaurus Dramaturg & Architect",
          clarityPct: this.lastResult ? this.lastResult.clarityPct : 0,
          spectatorsHearing: this.lastResult ? this.lastResult.spectatorsHearing : 0
        }
      };
    }
    placeFirstRow() {
      if (this.firstRowPlaced) return;
      this.firstRowPlaced = true;
      this.audio.playStone();
      this.score += 100;
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      this.syncSceneAndHud();
      this.showToast("Limestone tiers placed! Now test a whispered line from the orchestra.", "good");
    }
    setAcoustics(partial) {
      if (typeof partial.slopeDeg === "number") this.params.slopeDeg = partial.slopeDeg;
      if (typeof partial.stepHeightCm === "number") this.params.stepHeightCm = partial.stepHeightCm;
      if (typeof partial.rowSpacingCm === "number") this.params.rowSpacingCm = partial.rowSpacingCm;
      this.syncSlidersFromParams();
      this.syncSceneAndHud();
    }
    testWhisper() {
      const act = ACTS[this.actIndex];
      const result = evaluateAcoustics(this.params, act, this.firstRowPlaced);
      this.lastResult = result;
      this.audio.playWhisper();
      this.scene.triggerSoundWave(
        result,
        result.isSuccess ? '"Hear me, citizens of Epidaurus..."' : '"Hear me\u2014[muffled echo]..."'
      );
      if (result.isSuccess) {
        window.setTimeout(() => this.audio.playApplause(), 220);
        this.showToast(
          `${result.clarityPct}% Clarity! ${result.spectatorsHearing.toLocaleString()} spectators hear the whisper cleanly.`,
          "good"
        );
      } else {
        window.setTimeout(() => this.audio.playBadEcho(), 180);
        this.showToast(`Dissonant Echoes (${result.clarityPct}%): ${result.diagnosis}`, "bad");
      }
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.queueConcept("acoustics");
        this.flushConceptQueue();
      } else if (this.tutorialStep === 3 && result.isSuccess) {
        this.tutorialStep = "done";
        this.score += 200;
        this.queueConcept("chorus");
        this.queueConcept(act.conceptId);
        this.flushConceptQueue();
      }
      this.syncSceneAndHud();
      return result;
    }
    dismissModal() {
      this.closeConceptModal();
      this.stageModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.startGame());
      this.scene.eventsBus.on("scene-ready", () => {
        this.syncSceneAndHud();
      });
      this.scene.eventsBus.on("request-place-first-row", () => {
        if (this.screen === "playing") {
          this.placeFirstRow();
        }
      });
      this.btnTutorialAction.addEventListener("click", () => {
        this.audio.playUi();
        if (this.tutorialStep === 1) {
          this.placeFirstRow();
        } else if (this.tutorialStep === 2) {
          this.testWhisper();
        } else if (this.tutorialStep === 3) {
          this.setAcoustics({ slopeDeg: 26, stepHeightCm: 38, rowSpacingCm: 80 });
          this.testWhisper();
        }
      });
      const onSliderChange = () => {
        this.params.slopeDeg = Number(this.sliderSlope.value);
        this.params.stepHeightCm = Number(this.sliderHeight.value);
        this.params.rowSpacingCm = Number(this.sliderSpacing.value);
        this.audio.playStone();
        this.syncSlidersFromParams();
        this.syncSceneAndHud();
      };
      this.sliderSlope.addEventListener("input", onSliderChange);
      this.sliderHeight.addEventListener("input", onSliderChange);
      this.sliderSpacing.addEventListener("input", onSliderChange);
      this.btnTestWhisper.addEventListener("click", () => {
        this.testWhisper();
      });
      this.btnStageScene.addEventListener("click", () => {
        this.audio.playUi();
        this.openStageModal();
      });
      this.btnConceptClose.addEventListener("click", () => {
        this.audio.playUi();
        this.closeConceptModal();
      });
      this.btnStageCancel.addEventListener("click", () => {
        this.audio.playUi();
        this.stageModal.classList.add("hidden");
      });
      this.btnStagePerform.addEventListener("click", () => {
        this.performStagedScene();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playUi();
        this.glossaryModal.classList.remove("hidden");
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.playUi();
        this.glossaryModal.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.audio.playUi();
        this.resetGame();
      });
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playUi();
      this.screen = "playing";
      this.titleScreen.classList.add("hidden");
      this.uiOverlay.classList.remove("hidden");
      this.syncSceneAndHud();
    }
    resetGame() {
      this.finaleModal.classList.add("hidden");
      this.screen = "playing";
      this.tutorialStep = "done";
      this.firstRowPlaced = true;
      this.actIndex = 0;
      this.actsCompleted = 0;
      this.score = 0;
      this.params = { ...ACTS[0].initialParams };
      this.lastResult = null;
      this.syncSlidersFromParams();
      this.syncSceneAndHud();
      this.showToast("New festival begun! Tune Act I acoustics and stage Archon Lykos\u2019s tragedy.", "good");
    }
    openStageModal() {
      const act = ACTS[this.actIndex];
      const check = evaluateAcoustics(this.params, act, this.firstRowPlaced);
      this.lastResult = check;
      this.syncSceneAndHud();
      if (!this.firstRowPlaced) {
        this.showToast("Place the limestone tiers first before staging the scene!", "bad");
        return;
      }
      if (!check.isSuccess) {
        this.audio.playBadEcho();
        this.scene.triggerSoundWave(check, '"[Echoes drown the stage...]"');
        this.showToast(
          `Need ${act.minClarityPct}% Clarity to stage ${act.shortLabel} (currently ${check.clarityPct}%). ${check.diagnosis}`,
          "bad"
        );
        return;
      }
      if (!this.shownConcepts.has(act.conceptId)) {
        this.queueConcept(act.conceptId);
        this.flushConceptQueue();
        return;
      }
      this.selectedChoice = null;
      this.btnStagePerform.disabled = true;
      this.stageFeedback.classList.add("hidden");
      this.stageMask.src = `assets/sprites/mask_${act.maskIndex}.png`;
      this.stageActTag.textContent = act.shortLabel;
      this.stageTitle.textContent = act.title;
      this.stageChorusQuote.textContent = act.chorusPrompt;
      this.stageChoices.innerHTML = "";
      for (const choice of act.choices) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.innerHTML = `
        <span class="choice-label">${choice.label}</span>
        <span class="choice-line">${choice.line}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.playUi();
          this.selectDialogueChoice(choice, btn);
        });
        this.stageChoices.appendChild(btn);
      }
      this.stageModal.classList.remove("hidden");
    }
    selectDialogueChoice(choice, buttonEl) {
      const allBtns = this.stageChoices.querySelectorAll(".choice-btn");
      allBtns.forEach((b) => b.classList.remove("selected-good", "selected-warn"));
      this.stageFeedback.classList.remove("hidden", "good", "warn");
      this.stageFeedback.textContent = choice.feedback;
      if (choice.isCanonical) {
        this.selectedChoice = choice;
        buttonEl.classList.add("selected-good");
        this.stageFeedback.classList.add("good");
        this.btnStagePerform.disabled = false;
      } else {
        this.selectedChoice = null;
        buttonEl.classList.add("selected-warn");
        this.stageFeedback.classList.add("warn");
        this.btnStagePerform.disabled = true;
      }
    }
    performStagedScene() {
      if (!this.selectedChoice) return;
      const act = ACTS[this.actIndex];
      const result = evaluateAcoustics(this.params, act, this.firstRowPlaced);
      this.lastResult = result;
      this.stageModal.classList.add("hidden");
      this.score += 300 + result.clarityPct * 3;
      this.actsCompleted += 1;
      this.audio.playFanfare();
      this.scene.triggerSoundWave(result, this.selectedChoice.line);
      this.showToast(act.successBanner, "good");
      if (this.actIndex < ACTS.length - 1) {
        this.actIndex += 1;
        const nextAct = ACTS[this.actIndex];
        this.params = { ...nextAct.initialParams };
        this.lastResult = null;
        this.syncSlidersFromParams();
        this.syncSceneAndHud();
        window.setTimeout(() => {
          this.queueConcept(nextAct.conceptId);
          this.flushConceptQueue();
        }, 1500);
      } else {
        this.screen = "gameover";
        this.syncSceneAndHud();
        window.setTimeout(() => {
          this.finaleSummary.innerHTML = `
          <p>Bravo, Master Dramaturg! You tuned the stepped limestone rows of Epidaurus so all <strong>14,000 spectators</strong> heard every whispered truth\u2014and guided Archon Lykos through all three pillars of Aristotle\u2019s tragic arc:</p>
          <p><strong>Act I (Hamartia)</strong> \u2192 <strong>Act II (Anagnorisis)</strong> \u2192 <strong>Act III (Catharsis)</strong></p>
          <p>Final Mastery Score: <strong>${this.score.toLocaleString()}</strong></p>
        `;
          this.finaleModal.classList.remove("hidden");
        }, 1600);
      }
    }
    queueConcept(id) {
      if (this.shownConcepts.has(id) || this.pendingConceptQueue.includes(id)) return;
      this.pendingConceptQueue.push(id);
    }
    flushConceptQueue() {
      if (this.activeConceptId || this.pendingConceptQueue.length === 0) return;
      const nextId = this.pendingConceptQueue.shift();
      const card = CONCEPT_CARDS[nextId];
      if (!card) return;
      this.shownConcepts.add(nextId);
      this.activeConceptId = nextId;
      this.conceptMask.src = `assets/sprites/mask_${card.maskIndex}.png`;
      this.conceptTag.textContent = card.tag;
      this.conceptTitle.textContent = card.title;
      this.conceptPronounce.textContent = card.pronunciation;
      this.conceptBody.textContent = card.summary;
      this.conceptRealWorld.innerHTML = `<strong>${card.realWorldTitle}</strong>${card.realWorldBody}`;
      this.conceptModal.classList.remove("hidden");
    }
    closeConceptModal() {
      this.conceptModal.classList.add("hidden");
      this.activeConceptId = null;
      if (this.pendingConceptQueue.length > 0) {
        this.flushConceptQueue();
      }
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const id of GLOSSARY_ORDER) {
        const c = CONCEPT_CARDS[id];
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `
        <h4>${c.title} <span style="font-size:12px;color:#6c7585;font-family:VarelaRound,sans-serif">(${c.pronunciation})</span></h4>
        <p>${c.summary}</p>
      `;
        this.glossaryList.appendChild(div);
      }
    }
    syncSlidersFromParams() {
      this.sliderSlope.value = String(this.params.slopeDeg);
      this.sliderHeight.value = String(this.params.stepHeightCm);
      this.sliderSpacing.value = String(this.params.rowSpacingCm);
      this.valSlope.textContent = `${this.params.slopeDeg}\xB0`;
      this.valHeight.textContent = `${this.params.stepHeightCm} cm`;
      this.valSpacing.textContent = `${this.params.rowSpacingCm} cm`;
    }
    syncSceneAndHud() {
      const act = ACTS[this.actIndex];
      const preview = this.lastResult ?? evaluateAcoustics(this.params, act, this.firstRowPlaced);
      const isTitle = this.screen === "title";
      this.scene.setAcousticState(
        isTitle ? { slopeDeg: 27, stepHeightCm: 39, rowSpacingCm: 81 } : this.params,
        isTitle ? true : this.firstRowPlaced,
        this.lastResult,
        act.maskIndex,
        !isTitle
      );
      this.hudAct.textContent = this.tutorialStep !== "done" ? "Guided Tutorial" : act.shortLabel;
      const shownClarity = this.firstRowPlaced ? preview.clarityPct : 0;
      this.hudClarity.textContent = this.firstRowPlaced ? `${shownClarity}%` : "--%";
      this.hudClarity.className = `hud-value ${shownClarity >= act.minClarityPct ? "good" : shownClarity >= 55 ? "warn" : "bad"}`;
      this.hudClarityBar.style.width = `${shownClarity}%`;
      const listeners = this.firstRowPlaced ? preview.spectatorsHearing : 0;
      this.hudSpectators.textContent = `${listeners.toLocaleString()} / 14,000`;
      const verb = this.isTouchDevice ? "Tap" : "Click";
      if (this.tutorialStep === 1) {
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialBadge.textContent = "Step 1 of 3";
        this.tutorialText.innerHTML = `<strong>Build the Amphitheater:</strong> ${verb} the glowing limestone outline on the hill (or press <em>Place Row</em>) to carve the first stepped tiers.`;
        this.btnTutorialAction.textContent = "Place Row";
        this.btnTutorialAction.classList.remove("hidden");
      } else if (this.tutorialStep === 2) {
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialBadge.textContent = "Step 2 of 3";
        this.tutorialText.innerHTML = `<strong>Test Sound Waves:</strong> Press <strong>Test Whisper</strong> to send a soft voice from the orchestra and watch the Wave Oscilloscope!`;
        this.btnTutorialAction.textContent = "Test Whisper";
        this.btnTutorialAction.classList.remove("hidden");
      } else if (this.tutorialStep === 3) {
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialBadge.textContent = "Step 3 of 3";
        this.tutorialText.innerHTML = `<strong>Tune the Limestone:</strong> Adjust the 3 sliders below until red echo spikes turn into smooth golden-teal waves (<strong>\u2265 ${act.minClarityPct}% Clarity</strong>), then press <em>Test Whisper</em>.`;
        this.btnTutorialAction.textContent = "Auto-Tune Hint";
        this.btnTutorialAction.classList.remove("hidden");
      } else {
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialBadge.textContent = act.shortLabel;
        this.tutorialText.innerHTML = `${act.acousticBrief} Then press <strong>Stage Scene</strong> for the Chorus vs. Protagonist exchange!`;
        this.btnTutorialAction.classList.add("hidden");
      }
      const slidersDisabled = !this.firstRowPlaced;
      this.sliderSlope.disabled = slidersDisabled;
      this.sliderHeight.disabled = slidersDisabled;
      this.sliderSpacing.disabled = slidersDisabled;
      this.btnTestWhisper.disabled = !this.firstRowPlaced;
      this.btnStageScene.disabled = this.tutorialStep !== "done";
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Sound Off" : "Sound On";
    }
    showToast(message, kind) {
      this.statusToast.textContent = message;
      this.statusToast.classList.remove("hidden", "toast-good", "toast-bad");
      this.statusToast.classList.add(kind === "good" ? "toast-good" : "toast-bad");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.statusToast.classList.add("hidden");
        this.toastTimeout = null;
      }, 3600);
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
    const audio = new AudioSystem();
    void audio.preload();
    const scene = new AmphitheaterScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#589cc4",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
        });
      }
    });
    const hud = new HudController(scene, audio);
    window.game = {
      get state() {
        return hud.getSnapshot();
      },
      sim(seconds) {
        scene.stepSimulation(seconds);
      },
      pause() {
        game.scene.pause("AmphitheaterScene");
      },
      resume() {
        game.scene.resume("AmphitheaterScene");
      },
      placeFirstRow() {
        hud.placeFirstRow();
      },
      setAcoustics(partial) {
        hud.setAcoustics(partial);
      },
      testWhisper() {
        return hud.testWhisper();
      },
      dismissModal() {
        hud.dismissModal();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWgxMVB0Ry9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0FtcGhpdGhlYXRlclNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3N5c3RlbXMvYWNvdXN0aWNzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9jdXJyaWN1bHVtLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBbXBoaXRoZWF0ZXJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0FtcGhpdGhlYXRlclNjZW5lJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9TeXN0ZW0oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgQW1waGl0aGVhdGVyU2NlbmUoKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdwaGFzZXItY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzU4OWNjNCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJ1xuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV1cbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2NlbmUsIGF1ZGlvKTtcblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gaHVkLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnQW1waGl0aGVhdGVyU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdBbXBoaXRoZWF0ZXJTY2VuZScpO1xuICAgIH0sXG4gICAgcGxhY2VGaXJzdFJvdygpIHtcbiAgICAgIGh1ZC5wbGFjZUZpcnN0Um93KCk7XG4gICAgfSxcbiAgICBzZXRBY291c3RpY3MocGFydGlhbCkge1xuICAgICAgaHVkLnNldEFjb3VzdGljcyhwYXJ0aWFsKTtcbiAgICB9LFxuICAgIHRlc3RXaGlzcGVyKCkge1xuICAgICAgcmV0dXJuIGh1ZC50ZXN0V2hpc3BlcigpO1xuICAgIH0sXG4gICAgZGlzbWlzc01vZGFsKCkge1xuICAgICAgaHVkLmRpc21pc3NNb2RhbCgpO1xuICAgIH1cbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgc2FtcGxlT3NjaWxsb3Njb3BlLCBUSUVSX0NPVU5UIH0gZnJvbSAnLi4vc3lzdGVtcy9hY291c3RpY3MnO1xuaW1wb3J0IHR5cGUgeyBBY291c3RpY1BhcmFtcywgQWNvdXN0aWNSZXN1bHQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBXYXZlQXJjIHtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xuICBnb29kOiBib29sZWFuO1xuICBkaXNzb25hbmNlOiBudW1iZXI7XG4gIGNsYXJpdHlQY3Q6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFwcGxhdXNlU3Bhcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVGllckdlb21ldHJ5IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQW1waGl0aGVhdGVyU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgZXZlbnRzQnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2tlbmVDb2x1bW4hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2hvcnVzU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHByb3RhZ29uaXN0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFjdGl2ZU1hc2tCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG5cbiAgcHJpdmF0ZSBzdGFnZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aWVyc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjcm93ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YXZlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNjb3BlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgYmx1ZXByaW50TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29wZVRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3BlTWV0cmljc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzcGVlY2hCdWJibGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3BlZWNoQnViYmxlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBmaXJzdFJvd0hpdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIHBhcmFtczogQWNvdXN0aWNQYXJhbXMgPSB7IHNsb3BlRGVnOiAxOCwgc3RlcEhlaWdodENtOiAyNiwgcm93U3BhY2luZ0NtOiA2MiB9O1xuICBwcml2YXRlIGZpcnN0Um93UGxhY2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFJlc3VsdDogQWNvdXN0aWNSZXN1bHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVNYXNrSW5kZXggPSAwO1xuXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgd2F2ZUFyY3M6IFdhdmVBcmNbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrczogQXBwbGF1c2VTcGFya1tdID0gW107XG4gIHByaXZhdGUgcHVsc2VFbmVyZ3kgPSAwLjI7XG4gIHByaXZhdGUgc3BlZWNoVGltZXIgPSAwO1xuICBwcml2YXRlIGNlbGVicmF0aW9uVGltZXIgPSAwO1xuICBwcml2YXRlIHRpZXJHZW9tczogVGllckdlb21ldHJ5W10gPSBbXTtcbiAgcHJpdmF0ZSBzdGFnZU9yaWdpblggPSAyNDA7XG4gIHByaXZhdGUgc3RhZ2VPcmlnaW5ZID0gNDYwO1xuICBwcml2YXRlIHNwZWVjaE9yaWdpblggPSAyODU7XG4gIHByaXZhdGUgc3BlZWNoT3JpZ2luWSA9IDM5MDtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdBbXBoaXRoZWF0ZXJTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VwaWRhdXJ1c19za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL2VwaWRhdXJ1c19za3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm90YWdvbmlzdCcsICdhc3NldHMvc3ByaXRlcy9wcm90YWdvbmlzdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nob3J1cycsICdhc3NldHMvc3ByaXRlcy9jaG9ydXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdza2VuZV9jb2x1bW4nLCAnYXNzZXRzL3Nwcml0ZXMvc2tlbmVfY29sdW1uLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnbWFza3Nfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvbWFza3Nfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTJcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmaWVsZHMgc2FmZWx5IG9uIHNpbmdsZXRvbiBzY2VuZSByZXVzZVxuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy53YXZlQXJjcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5wdWxzZUVuZXJneSA9IDAuMjI7XG4gICAgdGhpcy5zcGVlY2hUaW1lciA9IDA7XG4gICAgdGhpcy5jZWxlYnJhdGlvblRpbWVyID0gMDtcblxuICAgIC8vIEZ1bGwtYmxlZWQgc3VubGl0IEVwaWRhdXJ1cyBiYWNrZ3JvdW5kXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdlcGlkYXVydXNfc2t5Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEFyY2hpdGVjdHVyYWwgc3RhZ2UgZmxvb3IgJiBvcmNoZXN0cmEgZ3JhcGhpY3NcbiAgICB0aGlzLnN0YWdlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIENsYXNzaWNhbCBza2VuZSBwb3J0aWNvIGNvbHVtbiAmIGFjdG9yc1xuICAgIHRoaXMuc2tlbmVDb2x1bW4gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2tlbmVfY29sdW1uJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5jaG9ydXNTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2hvcnVzJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5wcm90YWdvbmlzdFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwcm90YWdvbmlzdCcpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gRmxvYXRpbmcgYWN0aXZlIG1hc2sgZW1ibGVtIGFib3ZlIHByb3RhZ29uaXN0XG4gICAgdGhpcy5hY3RpdmVNYXNrQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSgwLCAwLCAnbWFza3Nfc2hlZXQnLCB0aGlzLmFjdGl2ZU1hc2tJbmRleClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTEpO1xuXG4gICAgLy8gU3RlcHBlZCBsaW1lc3RvbmUgYW1waGl0aGVhdGVyICYgc3BlY3RhdG9yc1xuICAgIHRoaXMudGllcnNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuICAgIHRoaXMuY3Jvd2RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIEFuaW1hdGVkIHNvdW5kIHdhdmUgcmliYm9ucyAmIHJlZCBkaXNzb25hbmNlIHNwaWtlc1xuICAgIHRoaXMud2F2ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuXG4gICAgLy8gRGllZ2V0aWMgc3BlZWNoIGNhcHRpb24gb3ZlciBzdGFnZVxuICAgIHRoaXMuc3BlZWNoQnViYmxlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLnNwZWVjaEJ1YmJsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMjQyOTM2JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogMjgwIH1cbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE5KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gVHV0b3JpYWwgYmx1ZXByaW50IHByb21wdCBvbiB0aGUgaGlsbHNpZGVcbiAgICB0aGlzLmJsdWVwcmludExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUYXAgdG8gUGxhY2UgRmlyc3QgTGltZXN0b25lIFJvdycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjhlMicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxYjQ2NWUnLFxuICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDEyLCByaWdodDogMTIsIHRvcDogNywgYm90dG9tOiA3IH1cbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIwKTtcblxuICAgIC8vIEludGVyYWN0aXZlIGhpdCB6b25lIGZvciBwbGFjaW5nIHRoZSBmaXJzdCBsaW1lc3RvbmUgcm93IGRpcmVjdGx5IG9uIHRoZSBjYW52YXNcbiAgICB0aGlzLmZpcnN0Um93SGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAyNjAsIDE0MClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0RGVwdGgoMjEpO1xuXG4gICAgdGhpcy5maXJzdFJvd0hpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmZpcnN0Um93UGxhY2VkKSB7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3JlcXVlc3QtcGxhY2UtZmlyc3Qtcm93Jyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBMaXZlIFdhdmUgT3NjaWxsb3Njb3BlIHBhbmVsIChkcmF3biBjbGVhbmx5IGluIHVwcGVyIHJpZ2h0IHNreSlcbiAgICB0aGlzLnNjb3BlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5zY29wZVRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQUNPVVNUSUMgV0FWRSBPU0NJTExPU0NPUEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmNGQzODInXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDE3KTtcblxuICAgIHRoaXMuc2NvcGVNZXRyaWNzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUnVtYmxlIEZpbHRlcjogLS0lICAgXHUyMDIyICAgVm9pY2UgTGlmdDogLS0lJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNkY2ViZjInXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDE3KTtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc2NlbmUtcmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0JsdWVwcmludFByb21wdCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBzZXRBY291c3RpY1N0YXRlKFxuICAgIHBhcmFtczogQWNvdXN0aWNQYXJhbXMsXG4gICAgZmlyc3RSb3dQbGFjZWQ6IGJvb2xlYW4sXG4gICAgcmVzdWx0OiBBY291c3RpY1Jlc3VsdCB8IG51bGwsXG4gICAgbWFza0luZGV4OiBudW1iZXIsXG4gICAgc2hvd0JsdWVwcmludFByb21wdCA9IHRydWVcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5wYXJhbXMgPSB7IC4uLnBhcmFtcyB9O1xuICAgIHRoaXMuZmlyc3RSb3dQbGFjZWQgPSBmaXJzdFJvd1BsYWNlZDtcbiAgICB0aGlzLmxhc3RSZXN1bHQgPSByZXN1bHQ7XG4gICAgdGhpcy5hY3RpdmVNYXNrSW5kZXggPSBtYXNrSW5kZXg7XG4gICAgdGhpcy5zaG93Qmx1ZXByaW50UHJvbXB0ID0gc2hvd0JsdWVwcmludFByb21wdDtcbiAgICBpZiAodGhpcy5hY3RpdmVNYXNrQmFkZ2UpIHtcbiAgICAgIHRoaXMuYWN0aXZlTWFza0JhZGdlLnNldEZyYW1lKG1hc2tJbmRleCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNjYWxlICYmIHRoaXMuc3RhZ2VHZngpIHtcbiAgICAgIHRoaXMucmVidWlsZEdlb21ldHJ5KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNvdW5kV2F2ZShyZXN1bHQ6IEFjb3VzdGljUmVzdWx0LCBzcG9rZW5MaW5lPzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0UmVzdWx0ID0gcmVzdWx0O1xuICAgIHRoaXMucHVsc2VFbmVyZ3kgPSAxLjA7XG5cbiAgICAvLyBFbWl0IDMgc3RhZ2dlcmVkIGFjb3VzdGljIHdhdmUgZnJvbnRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMud2F2ZUFyY3MucHVzaCh7XG4gICAgICAgIGFnZTogLWkgKiAwLjE4LFxuICAgICAgICBtYXhBZ2U6IDEuNTUsXG4gICAgICAgIGdvb2Q6IHJlc3VsdC5pc1N1Y2Nlc3MsXG4gICAgICAgIGRpc3NvbmFuY2U6IHJlc3VsdC5lY2hvRGlzc29uYW5jZSxcbiAgICAgICAgY2xhcml0eVBjdDogcmVzdWx0LmNsYXJpdHlQY3RcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmIChzcG9rZW5MaW5lICYmIHRoaXMuc3BlZWNoQnViYmxlVGV4dCkge1xuICAgICAgdGhpcy5zcGVlY2hCdWJibGVUZXh0LnNldFRleHQoc3Bva2VuTGluZSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuc3BlZWNoVGltZXIgPSAzLjY7XG4gICAgfVxuXG4gICAgaWYgKHJlc3VsdC5pc1N1Y2Nlc3MpIHtcbiAgICAgIHRoaXMuY2VsZWJyYXRpb25UaW1lciA9IDIuNDtcbiAgICAgIHRoaXMuc3Bhd25BcHBsYXVzZVNwYXJrcygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NhbGUgfHwgIXRoaXMuc3RhZ2VHZngpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKE1hdGgubWF4KHNlY29uZHMsIDApLCAwLjEpO1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjAxNikpO1xuICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIHRoaXMuYWR2YW5jZShzdGVwRHQgfHwgZHQpO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckR5bmFtaWNGcmFtZSgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuYWR2YW5jZShkdCk7XG4gICAgdGhpcy5yZW5kZXJEeW5hbWljRnJhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIHRoaXMucHVsc2VFbmVyZ3kgPSBNYXRoLm1heCgwLjIyLCB0aGlzLnB1bHNlRW5lcmd5IC0gZHQgKiAwLjQyKTtcblxuICAgIGlmICh0aGlzLnNwZWVjaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zcGVlY2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc3BlZWNoVGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5zcGVlY2hUaW1lciA9PT0gMCAmJiB0aGlzLnNwZWVjaEJ1YmJsZVRleHQpIHtcbiAgICAgICAgdGhpcy5zcGVlY2hCdWJibGVUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLnNwZWVjaEJ1YmJsZUJnLmNsZWFyKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2VsZWJyYXRpb25UaW1lciA+IDApIHtcbiAgICAgIHRoaXMuY2VsZWJyYXRpb25UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY2VsZWJyYXRpb25UaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcHJvcGFnYXRpbmcgc291bmQgd2F2ZSBhcmNzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMud2F2ZUFyY3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMud2F2ZUFyY3NbaV0uYWdlICs9IGR0O1xuICAgICAgaWYgKHRoaXMud2F2ZUFyY3NbaV0uYWdlID49IHRoaXMud2F2ZUFyY3NbaV0ubWF4QWdlKSB7XG4gICAgICAgIHRoaXMud2F2ZUFyY3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBnb2xkZW4gYXBwbGF1c2Ugc3BhcmtsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eSArPSAyNCAqIGR0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25BcHBsYXVzZVNwYXJrcygpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvcnMgPSBbMHhmNmNmNjUsIDB4NGZkMWI1LCAweGZmZjVkNiwgMHhlODliM2NdO1xuICAgIGZvciAoY29uc3QgdGllciBvZiB0aGlzLnRpZXJHZW9tcykge1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIHtcbiAgICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgICAgeDogdGllci54ICsgdGllci53ICogKDAuMiArIE1hdGgucmFuZG9tKCkgKiAwLjYpLFxuICAgICAgICAgIHk6IHRpZXIueSAtIDEwIC0gTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NixcbiAgICAgICAgICB2eTogLTM2IC0gTWF0aC5yYW5kb20oKSAqIDU4LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuOSxcbiAgICAgICAgICBjb2xvcjogY29sb3JzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNvbG9ycy5sZW5ndGgpXSxcbiAgICAgICAgICByYWRpdXM6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjhcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgdmlld3BvcnQgY2xlYW5seSB3aXRoIHN1bmxpdCBFcGlkYXVydXMgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBSZXNlcnZlIGNsZWFuIGJvdHRvbSBzcGFjZSBmb3IgSFRNTCBhY291c3RpYyBkZWNrIHNvIHN0YWdlICYgdGllcnMgc2l0IGNsZWFybHkgYWJvdmUgaXRcbiAgICBjb25zdCBpc1Bob25lUG9ydHJhaXQgPSB3aWR0aCA8IDYwMCAmJiBoZWlnaHQgPiB3aWR0aDtcbiAgICBjb25zdCBkZWNrUmVzZXJ2ZSA9IGlzUGhvbmVQb3J0cmFpdCA/IE1hdGgubWluKDIzNSwgaGVpZ2h0ICogMC4zMSkgOiBNYXRoLm1pbigxMzgsIGhlaWdodCAqIDAuMjIpO1xuICAgIGNvbnN0IGdyb3VuZFkgPSBoZWlnaHQgLSBkZWNrUmVzZXJ2ZSAtIDE2O1xuXG4gICAgY29uc3QgdW5pdFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4od2lkdGggLyAxMjgwLCBoZWlnaHQgLyA3MjApLCAwLjUyLCAxLjE1KTtcblxuICAgIHRoaXMuc3RhZ2VPcmlnaW5YID0gTWF0aC5tYXgoNTQsIHdpZHRoICogMC4wOCk7XG4gICAgdGhpcy5zdGFnZU9yaWdpblkgPSBncm91bmRZO1xuXG4gICAgLy8gUG9zaXRpb24gc2tlbmUgY29sdW1uLCBjaG9ydXMsIGFuZCBwcm90YWdvbmlzdCBvbiB0aGUgb3JjaGVzdHJhIHN0YWdlIChsZWZ0IHNpZGUpXG4gICAgY29uc3QgY29sWCA9IHRoaXMuc3RhZ2VPcmlnaW5YICsgMTggKiB1bml0U2NhbGU7XG4gICAgdGhpcy5za2VuZUNvbHVtbi5zZXRQb3NpdGlvbihjb2xYLCBncm91bmRZKS5zZXRTY2FsZSgwLjU0ICogdW5pdFNjYWxlKTtcblxuICAgIGNvbnN0IGNob3J1c1ggPSB0aGlzLnN0YWdlT3JpZ2luWCArIDk2ICogdW5pdFNjYWxlO1xuICAgIHRoaXMuY2hvcnVzU3ByaXRlLnNldFBvc2l0aW9uKGNob3J1c1gsIGdyb3VuZFkpLnNldFNjYWxlKDAuMzcgKiB1bml0U2NhbGUpO1xuXG4gICAgY29uc3QgcHJvdGFnWCA9IHRoaXMuc3RhZ2VPcmlnaW5YICsgMjA2ICogdW5pdFNjYWxlO1xuICAgIHRoaXMucHJvdGFnb25pc3RTcHJpdGUuc2V0UG9zaXRpb24ocHJvdGFnWCwgZ3JvdW5kWSkuc2V0U2NhbGUoMC40MSAqIHVuaXRTY2FsZSk7XG5cbiAgICB0aGlzLnNwZWVjaE9yaWdpblggPSBwcm90YWdYICsgMjIgKiB1bml0U2NhbGU7XG4gICAgdGhpcy5zcGVlY2hPcmlnaW5ZID0gZ3JvdW5kWSAtIDE0NiAqIHVuaXRTY2FsZTtcblxuICAgIHRoaXMuYWN0aXZlTWFza0JhZGdlXG4gICAgICAuc2V0UG9zaXRpb24ocHJvdGFnWCAtIDIgKiB1bml0U2NhbGUsIGdyb3VuZFkgLSAyMTYgKiB1bml0U2NhbGUpXG4gICAgICAuc2V0U2NhbGUoMC4xMDUgKiB1bml0U2NhbGUpO1xuXG4gICAgdGhpcy5yZWJ1aWxkR2VvbWV0cnkod2lkdGgsIGhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRHZW9tZXRyeSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGFnZUdmeCkgcmV0dXJuO1xuXG4gICAgY29uc3QgaXNQaG9uZVBvcnRyYWl0ID0gd2lkdGggPCA2MDAgJiYgaGVpZ2h0ID4gd2lkdGg7XG4gICAgY29uc3QgZGVja1Jlc2VydmUgPSBpc1Bob25lUG9ydHJhaXQgPyBNYXRoLm1pbigyMzUsIGhlaWdodCAqIDAuMzEpIDogTWF0aC5taW4oMTM4LCBoZWlnaHQgKiAwLjIyKTtcbiAgICBjb25zdCBncm91bmRZID0gaGVpZ2h0IC0gZGVja1Jlc2VydmUgLSAxNjtcbiAgICBjb25zdCB1bml0U2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3aWR0aCAvIDEyODAsIGhlaWdodCAvIDcyMCksIDAuNTIsIDEuMTUpO1xuXG4gICAgLy8gRHJhdyBzdW5saXQgbWFyYmxlIG9yY2hlc3RyYSBzdGFnZSBwbGF0Zm9ybSBvbiB0aGUgbGVmdFxuICAgIHRoaXMuc3RhZ2VHZnguY2xlYXIoKTtcbiAgICBjb25zdCBzdGFnZUxlZnQgPSBNYXRoLm1heCgxMiwgdGhpcy5zdGFnZU9yaWdpblggLSA0MiAqIHVuaXRTY2FsZSk7XG4gICAgY29uc3Qgc3RhZ2VSaWdodCA9IHRoaXMuc3RhZ2VPcmlnaW5YICsgMjkyICogdW5pdFNjYWxlO1xuICAgIGNvbnN0IHN0YWdlVyA9IHN0YWdlUmlnaHQgLSBzdGFnZUxlZnQ7XG5cbiAgICAvLyBHcm91bmQgc2hhZG93ICsgd2FybSB0cmF2ZXJ0aW5lIGZvdW5kYXRpb25cbiAgICB0aGlzLnN0YWdlR2Z4LmZpbGxTdHlsZSgweDhjNzM1MCwgMC40NSk7XG4gICAgdGhpcy5zdGFnZUdmeC5maWxsUmVjdCgwLCBncm91bmRZLCB3aWR0aCwgaGVpZ2h0IC0gZ3JvdW5kWSk7XG5cbiAgICAvLyBNYXJibGUgb3JjaGVzdHJhIGZsb29yXG4gICAgdGhpcy5zdGFnZUdmeC5maWxsU3R5bGUoMHhmNWViZDUsIDEpO1xuICAgIHRoaXMuc3RhZ2VHZnguZmlsbFJvdW5kZWRSZWN0KHN0YWdlTGVmdCwgZ3JvdW5kWSAtIDQsIHN0YWdlVywgMjQsIDYpO1xuICAgIHRoaXMuc3RhZ2VHZngubGluZVN0eWxlKDIsIDB4YzU5NTQzLCAwLjkpO1xuICAgIHRoaXMuc3RhZ2VHZnguc3Ryb2tlUm91bmRlZFJlY3Qoc3RhZ2VMZWZ0LCBncm91bmRZIC0gNCwgc3RhZ2VXLCAyNCwgNik7XG5cbiAgICAvLyBEZWNvcmF0aXZlIHRlcnJhY290dGEgJiBicm9uemUgb3JjaGVzdHJhIHJpbVxuICAgIHRoaXMuc3RhZ2VHZnguZmlsbFN0eWxlKDB4Yjg0YTJkLCAwLjkpO1xuICAgIHRoaXMuc3RhZ2VHZnguZmlsbFJlY3Qoc3RhZ2VMZWZ0ICsgMTAsIGdyb3VuZFkgKyAxMSwgc3RhZ2VXIC0gMjAsIDQpO1xuXG4gICAgLy8gQ29tcHV0ZSAxMiBsaW1lc3RvbmUgc3RlcHBlZCB0aWVycyByaXNpbmcgdG8gdGhlIHJpZ2h0XG4gICAgdGhpcy50aWVyR2VvbXMgPSBbXTtcbiAgICBjb25zdCB0aWVyc1N0YXJ0WCA9IHN0YWdlUmlnaHQgKyAxOCAqIHVuaXRTY2FsZTtcbiAgICBjb25zdCBhdmFpbGFibGVXID0gTWF0aC5tYXgoMTUwLCB3aWR0aCAtIHRpZXJzU3RhcnRYIC0gMTgpO1xuICAgIGNvbnN0IG1heFJpc2VIID0gTWF0aC5tYXgoMTEwLCBncm91bmRZIC0gKGlzUGhvbmVQb3J0cmFpdCA/IDIxMCA6IDE0OCkpO1xuXG4gICAgY29uc3Qgc3BhY2luZ0ZhY3RvciA9ICh0aGlzLnBhcmFtcy5yb3dTcGFjaW5nQ20gLSA1OCkgLyAoMTA2IC0gNTgpOyAvLyAwLi4xXG4gICAgY29uc3QgYmFzZVN0ZXBXID0gKGF2YWlsYWJsZVcgLyBUSUVSX0NPVU5UKSAqICgwLjg2ICsgMC4xOCAqIHNwYWNpbmdGYWN0b3IpO1xuICAgIGNvbnN0IHNsb3BlUmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQodGhpcy5wYXJhbXMuc2xvcGVEZWcpO1xuICAgIGNvbnN0IGhlaWdodFNjYWxlID0gdGhpcy5wYXJhbXMuc3RlcEhlaWdodENtIC8gMzg7XG5cbiAgICBsZXQgY3VyWCA9IHRpZXJzU3RhcnRYO1xuICAgIGxldCBjdXJZID0gZ3JvdW5kWTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgVElFUl9DT1VOVDsgaSsrKSB7XG4gICAgICBjb25zdCBzdGVwVyA9IE1hdGgubWluKGJhc2VTdGVwVywgKHdpZHRoIC0gMTQgLSBjdXJYKSAvIE1hdGgubWF4KDEsIFRJRVJfQ09VTlQgLSBpKSk7XG4gICAgICBjb25zdCByYXdSaXNlID0gTWF0aC50YW4oc2xvcGVSYWQpICogc3RlcFcgKiAoMC43MiArIDAuMjggKiBoZWlnaHRTY2FsZSk7XG4gICAgICBjb25zdCBzdGVwSCA9IFBoYXNlci5NYXRoLkNsYW1wKHJhd1Jpc2UsIDcsIG1heFJpc2VIIC8gVElFUl9DT1VOVCArIDkpO1xuICAgICAgY3VyWSAtPSBzdGVwSDtcblxuICAgICAgdGhpcy50aWVyR2VvbXMucHVzaCh7XG4gICAgICAgIHg6IGN1clgsXG4gICAgICAgIHk6IGN1clksXG4gICAgICAgIHc6IE1hdGgubWF4KDE0LCBzdGVwVyksXG4gICAgICAgIGg6IHN0ZXBIXG4gICAgICB9KTtcbiAgICAgIGN1clggKz0gc3RlcFc7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gdHV0b3JpYWwgaGl0IHpvbmUgJiBibHVlcHJpbnQgbGFiZWwgb24gZmlyc3QgbGltZXN0b25lIHRpZXIgYXJlYVxuICAgIGNvbnN0IGZpcnN0VGllciA9IHRoaXMudGllckdlb21zWzBdO1xuICAgIGlmIChmaXJzdFRpZXIpIHtcbiAgICAgIGNvbnN0IHpvbmVYID0gZmlyc3RUaWVyLnggKyBNYXRoLm1pbigxMjAsIGF2YWlsYWJsZVcgKiAwLjMyKTtcbiAgICAgIGNvbnN0IHpvbmVZID0gZ3JvdW5kWSAtIDQyO1xuICAgICAgdGhpcy5maXJzdFJvd0hpdFpvbmUuc2V0UG9zaXRpb24oem9uZVgsIHpvbmVZKS5zZXRTaXplKE1hdGgubWF4KDE4MCwgYXZhaWxhYmxlVyAqIDAuNjUpLCAxNDApO1xuICAgICAgdGhpcy5maXJzdFJvd0hpdFpvbmUuc2V0VmlzaWJsZSghdGhpcy5maXJzdFJvd1BsYWNlZCk7XG4gICAgICB0aGlzLmJsdWVwcmludExhYmVsLnNldFBvc2l0aW9uKHpvbmVYLCB6b25lWSAtIDM2KS5zZXRWaXNpYmxlKCF0aGlzLmZpcnN0Um93UGxhY2VkKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdMaW1lc3RvbmVUaWVycyhncm91bmRZKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xpbWVzdG9uZVRpZXJzKGdyb3VuZFk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGllcnNHZnguY2xlYXIoKTtcblxuICAgIGlmICghdGhpcy5maXJzdFJvd1BsYWNlZCkge1xuICAgICAgLy8gR2xvd2luZyBibHVlcHJpbnQgb3V0bGluZSBmb3IgVHV0b3JpYWwgU3RlcCAxXG4gICAgICBjb25zdCBmaXJzdCA9IHRoaXMudGllckdlb21zWzBdO1xuICAgICAgaWYgKCFmaXJzdCkgcmV0dXJuO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUpO1xuICAgICAgdGhpcy50aWVyc0dmeC5saW5lU3R5bGUoMywgMHhmNmNmNjUsIHB1bHNlKTtcbiAgICAgIHRoaXMudGllcnNHZnguZmlsbFN0eWxlKDB4ZjZjZjY1LCAwLjE2ICogcHVsc2UpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMudGllckdlb21zW2ldO1xuICAgICAgICB0aGlzLnRpZXJzR2Z4LmZpbGxSZWN0KHQueCwgdC55LCB0LncgKyAyLCBncm91bmRZIC0gdC55KTtcbiAgICAgICAgdGhpcy50aWVyc0dmeC5zdHJva2VSZWN0KHQueCwgdC55LCB0LncgKyAyLCBncm91bmRZIC0gdC55KTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTb2xpZCBzdW5saXQgbGltZXN0b25lIGFtcGhpdGhlYXRlciBmb3VuZGF0aW9uICYgc3RlcHBlZCB0aWVyc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy50aWVyR2VvbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnRpZXJHZW9tc1tpXTtcbiAgICAgIGNvbnN0IGhlYXJzID0gdGhpcy5sYXN0UmVzdWx0ID8gdGhpcy5sYXN0UmVzdWx0LnRpZXJIZWFyaW5nW2ldIDogdHJ1ZTtcblxuICAgICAgLy8gUmlzZXIgYm9keSAod2FybSB0cmF2ZXJ0aW5lIGxpbWVzdG9uZSlcbiAgICAgIHRoaXMudGllcnNHZnguZmlsbFN0eWxlKGkgJSAyID09PSAwID8gMHhlN2Q5YmUgOiAweGRmZDBiMiwgMSk7XG4gICAgICB0aGlzLnRpZXJzR2Z4LmZpbGxSZWN0KHQueCwgdC55LCB0LncgKyAxLCBncm91bmRZIC0gdC55ICsgMTgpO1xuXG4gICAgICAvLyBTdW5saXQgbGltZXN0b25lIHRvcCB0cmVhZFxuICAgICAgdGhpcy50aWVyc0dmeC5maWxsU3R5bGUoaGVhcnMgPyAweGZhZjNlMyA6IDB4ZGNjYmIwLCAxKTtcbiAgICAgIHRoaXMudGllcnNHZnguZmlsbFJlY3QodC54LCB0LnksIHQudyArIDEsIDUpO1xuXG4gICAgICAvLyBDb3JydWdhdGVkIGFjb3VzdGljIG5vdGNoIHVuZGVyIGVhY2ggbGlwIChFcGlkYXVydXMgc291bmQtdHJhcCBkZXRhaWwhKVxuICAgICAgdGhpcy50aWVyc0dmeC5maWxsU3R5bGUoMHg5YTg0NjAsIDAuNjUpO1xuICAgICAgdGhpcy50aWVyc0dmeC5maWxsUmVjdCh0LngsIHQueSArIDUsIDQsIE1hdGgubWF4KDQsIHQuaCAqIDAuNTUpKTtcblxuICAgICAgLy8gQ3Jpc3AgYXJjaGl0ZWN0dXJhbCBsaW5ld29ya1xuICAgICAgdGhpcy50aWVyc0dmeC5saW5lU3R5bGUoMS40LCAweDhmN2E1OCwgMC44KTtcbiAgICAgIHRoaXMudGllcnNHZnguc3Ryb2tlUmVjdCh0LngsIHQueSwgdC53ICsgMSwgTWF0aC5tYXgoNiwgdC5oKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEeW5hbWljRnJhbWUoKTogdm9pZCB7XG4gICAgY29uc3Qgd2lkdGggPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGhlaWdodCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGlzUGhvbmVQb3J0cmFpdCA9IHdpZHRoIDwgNjAwICYmIGhlaWdodCA+IHdpZHRoO1xuICAgIGNvbnN0IGRlY2tSZXNlcnZlID0gaXNQaG9uZVBvcnRyYWl0ID8gTWF0aC5taW4oMjM1LCBoZWlnaHQgKiAwLjMxKSA6IE1hdGgubWluKDEzOCwgaGVpZ2h0ICogMC4yMik7XG4gICAgY29uc3QgZ3JvdW5kWSA9IGhlaWdodCAtIGRlY2tSZXNlcnZlIC0gMTY7XG5cbiAgICAvLyBHZW50bGUgbGl2aW5nIHRoZWF0cmljYWwgbW90aW9uIG9uIGFjdG9ycyBhbmQgZmxvYXRpbmcgbWFza1xuICAgIGlmICh0aGlzLnByb3RhZ29uaXN0U3ByaXRlKSB7XG4gICAgICB0aGlzLnByb3RhZ29uaXN0U3ByaXRlLnkgPSBncm91bmRZICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi4yKSAqIDEuNTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYWN0aXZlTWFza0JhZGdlKSB7XG4gICAgICBjb25zdCBiYXNlTWFza1kgPSB0aGlzLnNwZWVjaE9yaWdpblkgLSA3MDtcbiAgICAgIHRoaXMuYWN0aXZlTWFza0JhZGdlLnkgPSBiYXNlTWFza1kgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjgpICogNDtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuZmlyc3RSb3dQbGFjZWQpIHtcbiAgICAgIHRoaXMuZHJhd0xpbWVzdG9uZVRpZXJzKGdyb3VuZFkpO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd1NwZWN0YXRvcnMoKTtcbiAgICB0aGlzLmRyYXdTb3VuZFdhdmVzKHdpZHRoLCBncm91bmRZKTtcbiAgICB0aGlzLmRyYXdPc2NpbGxvc2NvcGUod2lkdGgsIGhlaWdodCk7XG4gICAgdGhpcy5kcmF3U3BlZWNoQnViYmxlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcGVjdGF0b3JzKCk6IHZvaWQge1xuICAgIHRoaXMuY3Jvd2RHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuZmlyc3RSb3dQbGFjZWQpIHJldHVybjtcblxuICAgIGNvbnN0IHR1bmljQ29sb3JzID0gWzB4MmI2ZDhhLCAweGI4NTgzOCwgMHhjNzkyM2EsIDB4NGY3ODUyLCAweDhkNWI3YSwgMHhkOGM3YTNdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnRpZXJHZW9tcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgdCA9IHRoaXMudGllckdlb21zW2ldO1xuICAgICAgY29uc3QgaGVhcnMgPSB0aGlzLmxhc3RSZXN1bHQgPyB0aGlzLmxhc3RSZXN1bHQudGllckhlYXJpbmdbaV0gOiBmYWxzZTtcbiAgICAgIGNvbnN0IGNoZWVyaW5nID0gdGhpcy5jZWxlYnJhdGlvblRpbWVyID4gMCAmJiBoZWFycztcbiAgICAgIGNvbnN0IHBlb3BsZU9uVGllciA9IE1hdGgubWF4KDIsIE1hdGguZmxvb3IodC53IC8gMTQpKTtcblxuICAgICAgZm9yIChsZXQgcCA9IDA7IHAgPCBwZW9wbGVPblRpZXI7IHArKykge1xuICAgICAgICBjb25zdCBweCA9IHQueCArICgocCArIDAuNSkgLyBwZW9wbGVPblRpZXIpICogdC53O1xuICAgICAgICBjb25zdCBib2IgPSBjaGVlcmluZyA/IE1hdGguYWJzKE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDExICsgaSArIHApKSAqIDUgOiAwO1xuICAgICAgICBjb25zdCBweSA9IHQueSAtIGJvYjtcblxuICAgICAgICBjb25zdCBjb2xvciA9IHR1bmljQ29sb3JzWyhpICogNSArIHAgKiAzKSAlIHR1bmljQ29sb3JzLmxlbmd0aF07XG4gICAgICAgIGNvbnN0IGFscGhhID0gaGVhcnMgfHwgIXRoaXMubGFzdFJlc3VsdCA/IDAuOTYgOiAwLjQ1O1xuXG4gICAgICAgIC8vIFNlYXRlZCBib2R5XG4gICAgICAgIHRoaXMuY3Jvd2RHZnguZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgICAgIHRoaXMuY3Jvd2RHZnguZmlsbFJvdW5kZWRSZWN0KHB4IC0gNCwgcHkgLSAxMiwgOCwgMTIsIDMpO1xuXG4gICAgICAgIC8vIEhlYWRcbiAgICAgICAgdGhpcy5jcm93ZEdmeC5maWxsU3R5bGUoMHhmMmQ3YjYsIGFscGhhKTtcbiAgICAgICAgdGhpcy5jcm93ZEdmeC5maWxsQ2lyY2xlKHB4LCBweSAtIDE1LjUsIDMuNik7XG5cbiAgICAgICAgLy8gUmFpc2VkIGNoZWVyaW5nIGFybXMgb24gc3VjY2Vzc1xuICAgICAgICBpZiAoY2hlZXJpbmcpIHtcbiAgICAgICAgICB0aGlzLmNyb3dkR2Z4LmxpbmVTdHlsZSgxLjgsIDB4ZjJkN2I2LCAwLjk1KTtcbiAgICAgICAgICB0aGlzLmNyb3dkR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIHRoaXMuY3Jvd2RHZngubW92ZVRvKHB4IC0gMywgcHkgLSA5KTtcbiAgICAgICAgICB0aGlzLmNyb3dkR2Z4LmxpbmVUbyhweCAtIDcsIHB5IC0gMTgpO1xuICAgICAgICAgIHRoaXMuY3Jvd2RHZngubW92ZVRvKHB4ICsgMywgcHkgLSA5KTtcbiAgICAgICAgICB0aGlzLmNyb3dkR2Z4LmxpbmVUbyhweCArIDcsIHB5IC0gMTgpO1xuICAgICAgICAgIHRoaXMuY3Jvd2RHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U291bmRXYXZlcyh3aWR0aDogbnVtYmVyLCBncm91bmRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndhdmVHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMuc3BlZWNoT3JpZ2luWDtcbiAgICBjb25zdCBzdGFydFkgPSB0aGlzLnNwZWVjaE9yaWdpblk7XG4gICAgY29uc3QgbGFzdFRpZXIgPSB0aGlzLnRpZXJHZW9tc1t0aGlzLnRpZXJHZW9tcy5sZW5ndGggLSAxXTtcbiAgICBjb25zdCB0YXJnZXRYID0gbGFzdFRpZXIgPyBsYXN0VGllci54ICsgbGFzdFRpZXIudyAqIDAuNyA6IHdpZHRoICogMC45O1xuICAgIGNvbnN0IHRhcmdldFkgPSBsYXN0VGllciA/IGxhc3RUaWVyLnkgLSAxNCA6IGdyb3VuZFkgLSAxODA7XG5cbiAgICAvLyBTdWJ0bGUgaWRsZSBhbWJpZW50IGFjb3VzdGljIHNoaW1tZXIgb24gdGl0bGUvcGxheWluZyBzY3JlZW5cbiAgICBjb25zdCBpZGxlUiA9IDI0ICsgKCh0aGlzLnNpbVRpbWUgKiAyOCkgJSA2OCk7XG4gICAgY29uc3QgaWRsZUEgPSBNYXRoLm1heCgwLCAwLjI0ICogKDEgLSBpZGxlUiAvIDkyKSk7XG4gICAgdGhpcy53YXZlR2Z4LmxpbmVTdHlsZSgyLCAweGY0ZDM4MiwgaWRsZUEpO1xuICAgIHRoaXMud2F2ZUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLndhdmVHZnguYXJjKHN0YXJ0WCwgc3RhcnRZLCBpZGxlUiwgLTAuODUsIDAuNDUpO1xuICAgIHRoaXMud2F2ZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBBY3RpdmUgcHJvcGFnYXRpbmcgd2F2ZXMgZnJvbSBUZXN0IFdoaXNwZXIgLyBTdGFnZSBTY2VuZVxuICAgIGZvciAoY29uc3Qgd2F2ZSBvZiB0aGlzLndhdmVBcmNzKSB7XG4gICAgICBpZiAod2F2ZS5hZ2UgPCAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gUGhhc2VyLk1hdGguQ2xhbXAod2F2ZS5hZ2UgLyB3YXZlLm1heEFnZSwgMCwgMSk7XG4gICAgICBjb25zdCBmYWRlID0gMSAtIHByb2dyZXNzICogMC44NTtcblxuICAgICAgaWYgKHdhdmUuZ29vZCkge1xuICAgICAgICAvLyBTbW9vdGggZ29sZGVuICYgQWVnZWFuIHRlYWwgdm9jYWwgd2F2ZXMgcmVhY2hpbmcgYWxsIDE0LDAwMCBzZWF0c1xuICAgICAgICBjb25zdCBtYXhEaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihzdGFydFgsIHN0YXJ0WSwgdGFyZ2V0WCwgdGFyZ2V0WSk7XG4gICAgICAgIGNvbnN0IHJhZGl1cyA9IDI2ICsgcHJvZ3Jlc3MgKiBtYXhEaXN0ICogMS4wNDtcblxuICAgICAgICB0aGlzLndhdmVHZngubGluZVN0eWxlKDQuNSwgMHhmN2QwNjUsIDAuODUgKiBmYWRlKTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLndhdmVHZnguYXJjKHN0YXJ0WCwgc3RhcnRZLCByYWRpdXMsIC0wLjkyLCAwLjIyKTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgICB0aGlzLndhdmVHZngubGluZVN0eWxlKDIuNSwgMHgzZWM4YjIsIDAuNzUgKiBmYWRlKTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLndhdmVHZnguYXJjKHN0YXJ0WCwgc3RhcnRZLCBNYXRoLm1heCgxMiwgcmFkaXVzIC0gMTQpLCAtMC44OCwgMC4xOCk7XG4gICAgICAgIHRoaXMud2F2ZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gVmlzdWFsaXplIGxvdy1mcmVxdWVuY3kgY3Jvd2QgcnVtYmxlIGdldHRpbmcgZmlsdGVyZWQgY2xlYW5seSBhdCB0aGUgbGltZXN0b25lIHJpc2Vyc1xuICAgICAgICBjb25zdCBmaWx0ZXJJZHggPSBNYXRoLmZsb29yKHByb2dyZXNzICogKHRoaXMudGllckdlb21zLmxlbmd0aCAtIDEpKTtcbiAgICAgICAgY29uc3QgdGllciA9IHRoaXMudGllckdlb21zW2ZpbHRlcklkeF07XG4gICAgICAgIGlmICh0aWVyKSB7XG4gICAgICAgICAgdGhpcy53YXZlR2Z4LmxpbmVTdHlsZSgyLCAweDRmZDFiNSwgMC41NSAqIGZhZGUpO1xuICAgICAgICAgIHRoaXMud2F2ZUdmeC5zdHJva2VDaXJjbGUodGllci54ICsgdGllci53ICogMC40LCB0aWVyLnkgKyA0LCA5ICsgcHJvZ3Jlc3MgKiAxMCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZsYXdlZCBhY291c3RpY3M6IGdsb3dpbmcgcmVkIGRpc3NvbmFudCB3YXZlZm9ybSBzcGlrZXMgYWNyb3NzIHRoZSBzY3JlZW4hXG4gICAgICAgIGNvbnN0IHJlYWNoID0gMC42NSArICh3YXZlLmNsYXJpdHlQY3QgLyAxMDApICogMC4zNTtcbiAgICAgICAgY29uc3QgY3VyRW5kWCA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFggKyA0MCwgdGFyZ2V0WCwgTWF0aC5taW4oMSwgcHJvZ3Jlc3MgKiAxLjM1KSAqIHJlYWNoKTtcblxuICAgICAgICAvLyBKYWdnZWQgZ2xvd2luZyByZWQgZWNobyByaWJib24gYWNyb3NzIHRoZSBhbXBoaXRoZWF0ZXJcbiAgICAgICAgdGhpcy53YXZlR2Z4LmxpbmVTdHlsZSg4LCAweGZmMjQyNCwgMC4zMiAqIGZhZGUpO1xuICAgICAgICB0aGlzLnN0cm9rZUphZ2dlZFJlZFdhdmUoc3RhcnRYICsgMTAsIHN0YXJ0WSwgY3VyRW5kWCwgdGFyZ2V0WSwgcHJvZ3Jlc3MsIHdhdmUuZGlzc29uYW5jZSk7XG5cbiAgICAgICAgdGhpcy53YXZlR2Z4LmxpbmVTdHlsZSgzLCAweGZmNTI1MiwgMC45NiAqIGZhZGUpO1xuICAgICAgICB0aGlzLnN0cm9rZUphZ2dlZFJlZFdhdmUoc3RhcnRYICsgMTAsIHN0YXJ0WSwgY3VyRW5kWCwgdGFyZ2V0WSwgcHJvZ3Jlc3MsIHdhdmUuZGlzc29uYW5jZSk7XG5cbiAgICAgICAgLy8gQm91bmNpbmcgZGlzc29uYW50IHJlZCBlY2hvIHJpbmdzIGJhY2sgdG93YXJkIHRoZSBzdGFnZVxuICAgICAgICBjb25zdCBib3VuY2VSID0gMjIgKyBwcm9ncmVzcyAqIDExMDtcbiAgICAgICAgdGhpcy53YXZlR2Z4LmxpbmVTdHlsZSgyLjYsIDB4ZmYzYjNiLCAwLjcyICogZmFkZSk7XG4gICAgICAgIHRoaXMud2F2ZUdmeC5zdHJva2VDaXJjbGUoY3VyRW5kWCwgUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WSwgdGFyZ2V0WSwgTWF0aC5taW4oMSwgcHJvZ3Jlc3MgKiAxLjM1KSAqIHJlYWNoKSwgYm91bmNlUiAqIDAuNDgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgZ29sZGVuIGFwcGxhdXNlIHNwYXJrbGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhID0gMSAtIHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgIHRoaXMud2F2ZUdmeC5maWxsU3R5bGUocy5jb2xvciwgYSk7XG4gICAgICB0aGlzLndhdmVHZnguZmlsbENpcmNsZShzLngsIHMueSwgcy5yYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlSmFnZ2VkUmVkV2F2ZShcbiAgICB4MDogbnVtYmVyLFxuICAgIHkwOiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHByb2dyZXNzOiBudW1iZXIsXG4gICAgZGlzc29uYW5jZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHNlZ3MgPSAyODtcbiAgICBjb25zdCBzcGlrZUFtcCA9ICgxOCArIDM4ICogZGlzc29uYW5jZSkgKiAoMSAtIHByb2dyZXNzICogMC4zKTtcbiAgICB0aGlzLndhdmVHZnguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHNlZ3M7XG4gICAgICBjb25zdCBieCA9IFBoYXNlci5NYXRoLkxpbmVhcih4MCwgeDEsIHQpO1xuICAgICAgY29uc3QgYnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoeTAsIHkxLCB0KTtcbiAgICAgIGNvbnN0IGVudiA9IE1hdGguc2luKE1hdGguUEkgKiB0KTtcbiAgICAgIGNvbnN0IHNwaWtlID1cbiAgICAgICAgTWF0aC5zaW4odCAqIDM0ICsgdGhpcy5zaW1UaW1lICogMjIpICpcbiAgICAgICAgKE1hdGguYWJzKE1hdGguc2luKHQgKiAxNyAtIHRoaXMuc2ltVGltZSAqIDExKSkgPiAwLjU1ID8gMS40NSA6IDAuNDUpO1xuICAgICAgY29uc3QgcHkgPSBieSArIHNwaWtlICogc3Bpa2VBbXAgKiBlbnY7XG4gICAgICBpZiAoaSA9PT0gMCkgdGhpcy53YXZlR2Z4Lm1vdmVUbyhieCwgcHkpO1xuICAgICAgZWxzZSB0aGlzLndhdmVHZngubGluZVRvKGJ4LCBweSk7XG4gICAgfVxuICAgIHRoaXMud2F2ZUdmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPc2NpbGxvc2NvcGUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3BlR2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3aWR0aCA8IDkwMCB8fCBoZWlnaHQgPCA0ODA7XG4gICAgY29uc3QgaXNQb3J0cmFpdFBob25lID0gd2lkdGggPCA2MDAgJiYgaGVpZ2h0ID4gd2lkdGg7XG4gICAgY29uc3Qgc2NvcGVXID0gaXNQb3J0cmFpdFBob25lID8gTWF0aC5taW4oMjYwLCB3aWR0aCAtIDI0KSA6IGlzQ29tcGFjdCA/IDIzNiA6IDMxMDtcbiAgICBjb25zdCBzY29wZUggPSBpc0NvbXBhY3QgPyA3NiA6IDEwNDtcbiAgICBjb25zdCBzeCA9IHdpZHRoIC0gc2NvcGVXIC0gMTQ7XG4gICAgY29uc3Qgc3kgPSBpc1BvcnRyYWl0UGhvbmUgPyAxOTAgOiBpc0NvbXBhY3QgPyA2MiA6IDgyO1xuXG4gICAgY29uc3QgZGlzc29uYW5jZSA9IHRoaXMubGFzdFJlc3VsdCA/IHRoaXMubGFzdFJlc3VsdC5lY2hvRGlzc29uYW5jZSA6IDAuNDU7XG4gICAgY29uc3QgaXNSZWRBbGVydCA9IHRoaXMubGFzdFJlc3VsdCA/ICF0aGlzLmxhc3RSZXN1bHQuaXNTdWNjZXNzICYmIHRoaXMucHVsc2VFbmVyZ3kgPiAwLjI4IDogZmFsc2U7XG5cbiAgICAvLyBEYXJrIEFlZ2VhbiBzbGF0ZSBnbGFzcyBiYWNraW5nIHdpdGggYnJvbnplIGNsYXNzaWNhbCBmcmFtZVxuICAgIHRoaXMuc2NvcGVHZnguZmlsbFN0eWxlKDB4MTMyNjM4LCAwLjg4KTtcbiAgICB0aGlzLnNjb3BlR2Z4LmZpbGxSb3VuZGVkUmVjdChzeCwgc3ksIHNjb3BlVywgc2NvcGVILCAxMik7XG4gICAgdGhpcy5zY29wZUdmeC5saW5lU3R5bGUoMiwgaXNSZWRBbGVydCA/IDB4ZmY0ZDRkIDogMHhkNmEzNGEsIDAuOTIpO1xuICAgIHRoaXMuc2NvcGVHZnguc3Ryb2tlUm91bmRlZFJlY3Qoc3gsIHN5LCBzY29wZVcsIHNjb3BlSCwgMTIpO1xuXG4gICAgLy8gU3VidGxlIG9zY2lsbG9zY29wZSBncmlkIGxpbmVzXG4gICAgY29uc3Qgd2F2ZVRvcCA9IHN5ICsgMjQ7XG4gICAgY29uc3Qgd2F2ZUggPSBzY29wZUggLSA0NDtcbiAgICBjb25zdCBtaWRZID0gd2F2ZVRvcCArIHdhdmVIICogMC41O1xuXG4gICAgdGhpcy5zY29wZUdmeC5saW5lU3R5bGUoMSwgMHg0Yjc3OTYsIDAuMjUpO1xuICAgIHRoaXMuc2NvcGVHZngubGluZUJldHdlZW4oc3ggKyAxMCwgbWlkWSwgc3ggKyBzY29wZVcgLSAxMCwgbWlkWSk7XG4gICAgZm9yIChsZXQgZ3ggPSAxOyBneCA8IDY7IGd4KyspIHtcbiAgICAgIGNvbnN0IHggPSBzeCArIChzY29wZVcgKiBneCkgLyA2O1xuICAgICAgdGhpcy5zY29wZUdmeC5saW5lQmV0d2Vlbih4LCB3YXZlVG9wLCB4LCB3YXZlVG9wICsgd2F2ZUgpO1xuICAgIH1cblxuICAgIC8vIExpdmUgc2Nyb2xsaW5nIHdhdmVmb3JtIHRyYWNlXG4gICAgY29uc3Qgc2FtcGxlcyA9IDcyO1xuICAgIGNvbnN0IHRyYWNlQ29sb3IgPVxuICAgICAgdGhpcy5sYXN0UmVzdWx0ICYmICF0aGlzLmxhc3RSZXN1bHQuaXNTdWNjZXNzXG4gICAgICAgID8gMHhmZjRiNGJcbiAgICAgICAgOiB0aGlzLmxhc3RSZXN1bHQgJiYgdGhpcy5sYXN0UmVzdWx0LmlzU3VjY2Vzc1xuICAgICAgICAgID8gMHg0ZmQxYjVcbiAgICAgICAgICA6IDB4ZjRjNjVjO1xuXG4gICAgLy8gT3V0ZXIgZ2xvdyBzdHJva2VcbiAgICB0aGlzLnNjb3BlR2Z4LmxpbmVTdHlsZSg0LjUsIHRyYWNlQ29sb3IsIDAuMjgpO1xuICAgIHRoaXMuc3Ryb2tlU2NvcGVUcmFjZShzeCArIDEwLCBzY29wZVcgLSAyMCwgbWlkWSwgd2F2ZUggKiAwLjQ2LCBzYW1wbGVzLCBkaXNzb25hbmNlKTtcblxuICAgIC8vIENvcmUgY3Jpc3AgdHJhY2VcbiAgICB0aGlzLnNjb3BlR2Z4LmxpbmVTdHlsZSgyLjIsIHRyYWNlQ29sb3IsIDAuOTYpO1xuICAgIHRoaXMuc3Ryb2tlU2NvcGVUcmFjZShzeCArIDEwLCBzY29wZVcgLSAyMCwgbWlkWSwgd2F2ZUggKiAwLjQ2LCBzYW1wbGVzLCBkaXNzb25hbmNlKTtcblxuICAgIC8vIFVwZGF0ZSBsYWJlbHNcbiAgICB0aGlzLnNjb3BlVGl0bGVUZXh0LnNldFBvc2l0aW9uKHN4ICsgMTIsIHN5ICsgNik7XG4gICAgY29uc3QgcnVtYmxlVHh0ID0gdGhpcy5sYXN0UmVzdWx0ID8gYCR7dGhpcy5sYXN0UmVzdWx0LnJ1bWJsZUZpbHRlclBjdH0lYCA6ICctLSUnO1xuICAgIGNvbnN0IHZvaWNlVHh0ID0gdGhpcy5sYXN0UmVzdWx0ID8gYCR7dGhpcy5sYXN0UmVzdWx0LnZvY2FsUHJvamVjdGlvblBjdH0lYCA6ICctLSUnO1xuICAgIHRoaXMuc2NvcGVNZXRyaWNzVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHN4ICsgMTIsIHN5ICsgc2NvcGVIIC0gMTcpXG4gICAgICAuc2V0VGV4dChgUnVtYmxlIEZpbHRlcjogJHtydW1ibGVUeHR9ICBcdTIwMjIgIFZvaWNlIExpZnQ6ICR7dm9pY2VUeHR9YCk7XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZVNjb3BlVHJhY2UoXG4gICAgbGVmdFg6IG51bWJlcixcbiAgICB0cmFjZVc6IG51bWJlcixcbiAgICBtaWRZOiBudW1iZXIsXG4gICAgYW1wWTogbnVtYmVyLFxuICAgIHNhbXBsZXM6IG51bWJlcixcbiAgICBkaXNzb25hbmNlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5zY29wZUdmeC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHUgPSBpIC8gc2FtcGxlcztcbiAgICAgIGNvbnN0IHsgeSB9ID0gc2FtcGxlT3NjaWxsb3Njb3BlKHUsIHRoaXMuc2ltVGltZSwgZGlzc29uYW5jZSwgdGhpcy5wdWxzZUVuZXJneSk7XG4gICAgICBjb25zdCBweCA9IGxlZnRYICsgdSAqIHRyYWNlVztcbiAgICAgIGNvbnN0IHB5ID0gbWlkWSArIHkgKiBhbXBZO1xuICAgICAgaWYgKGkgPT09IDApIHRoaXMuc2NvcGVHZngubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIHRoaXMuc2NvcGVHZngubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIHRoaXMuc2NvcGVHZnguc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3BlZWNoQnViYmxlKCk6IHZvaWQge1xuICAgIHRoaXMuc3BlZWNoQnViYmxlQmcuY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuc3BlZWNoQnViYmxlVGV4dC52aXNpYmxlKSByZXR1cm47XG5cbiAgICBjb25zdCBieCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc3BlZWNoT3JpZ2luWCArIDcwLCAxNTUsIHRoaXMuc2NhbGUud2lkdGggLSAxNjApO1xuICAgIGNvbnN0IGJ5ID0gTWF0aC5tYXgoMTIwLCB0aGlzLnNwZWVjaE9yaWdpblkgLSA4Mik7XG4gICAgdGhpcy5zcGVlY2hCdWJibGVUZXh0LnNldFBvc2l0aW9uKGJ4LCBieSk7XG5cbiAgICBjb25zdCBib3VuZHMgPSB0aGlzLnNwZWVjaEJ1YmJsZVRleHQuZ2V0Qm91bmRzKCk7XG4gICAgY29uc3QgcGFkWCA9IDEyO1xuICAgIGNvbnN0IHBhZFkgPSA4O1xuICAgIHRoaXMuc3BlZWNoQnViYmxlQmcuZmlsbFN0eWxlKDB4ZmJmNmViLCAwLjk1KTtcbiAgICB0aGlzLnNwZWVjaEJ1YmJsZUJnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIGJvdW5kcy54IC0gcGFkWCxcbiAgICAgIGJvdW5kcy55IC0gcGFkWSxcbiAgICAgIGJvdW5kcy53aWR0aCArIHBhZFggKiAyLFxuICAgICAgYm91bmRzLmhlaWdodCArIHBhZFkgKiAyLFxuICAgICAgMTBcbiAgICApO1xuICAgIHRoaXMuc3BlZWNoQnViYmxlQmcubGluZVN0eWxlKDIsIDB4YzU5NTQzLCAwLjk1KTtcbiAgICB0aGlzLnNwZWVjaEJ1YmJsZUJnLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgYm91bmRzLnggLSBwYWRYLFxuICAgICAgYm91bmRzLnkgLSBwYWRZLFxuICAgICAgYm91bmRzLndpZHRoICsgcGFkWCAqIDIsXG4gICAgICBib3VuZHMuaGVpZ2h0ICsgcGFkWSAqIDIsXG4gICAgICAxMFxuICAgICk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IEFjb3VzdGljUGFyYW1zLCBBY291c3RpY1Jlc3VsdCwgQWN0Q29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVElFUl9DT1VOVCA9IDEyO1xuZXhwb3J0IGNvbnN0IE1BWF9TUEVDVEFUT1JTID0gMTQwMDA7XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbi8qKlxuICogRXZhbHVhdGVzIGFuY2llbnQgRXBpZGF1cnVzIGxpbWVzdG9uZSBzdGVwcGVkIGFjb3VzdGljczpcbiAqIC0gUm93IFNsb3BlICh+MjYtMjggZGVnKSBlbnN1cmVzIGRpcmVjdCB1bm9ic3RydWN0ZWQgbGluZS1vZi1zaWdodCBhbmQgZWFybHkgdm9pY2UgcmVmbGVjdGlvbnMuXG4gKiAtIFN0ZXAgSGVpZ2h0ICh+MzYtNDIgY20pIHR1bmVzIHZlcnRpY2FsIHJpc2VyIHJlZmxlY3Rpb24gYW5nbGVzIGZvciAxLTQga0h6IHZvY2FsIHNwZWVjaC5cbiAqIC0gUm93IFNwYWNpbmcgKH43Ni04NiBjbSkgY3JlYXRlcyBjb3JydWdhdGVkIEJyYWdnLWxpa2UgZmlsdGVyaW5nIHRoYXQgc3VwcHJlc3NlcyA8IDUwMCBIeiBjcm93ZCBydW1ibGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUFjb3VzdGljcyhcbiAgcGFyYW1zOiBBY291c3RpY1BhcmFtcyxcbiAgYWN0OiBBY3RDb25maWcsXG4gIGZpcnN0Um93UGxhY2VkOiBib29sZWFuXG4pOiBBY291c3RpY1Jlc3VsdCB7XG4gIGlmICghZmlyc3RSb3dQbGFjZWQpIHtcbiAgICByZXR1cm4ge1xuICAgICAgY2xhcml0eVBjdDogMTgsXG4gICAgICBydW1ibGVGaWx0ZXJQY3Q6IDEwLFxuICAgICAgdm9jYWxQcm9qZWN0aW9uUGN0OiAyMixcbiAgICAgIGVjaG9EaXNzb25hbmNlOiAwLjg1LFxuICAgICAgc3BlY3RhdG9yc0hlYXJpbmc6IDEyMDAsXG4gICAgICB0aWVySGVhcmluZzogQXJyYXkuZnJvbSh7IGxlbmd0aDogVElFUl9DT1VOVCB9LCAoXywgaSkgPT4gaSA8IDIpLFxuICAgICAgaXNTdWNjZXNzOiBmYWxzZSxcbiAgICAgIGRpYWdub3NpczogJ1BsYWNlIHRoZSBsaW1lc3RvbmUgc2VhdGluZyB0aWVycyBmaXJzdCBzbyB2b2NhbCB3YXZlcyBjYW4gYm91bmNlIGNsZWFubHkgdXAgdGhlIGhpbGxzaWRlISdcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgdGFyZ2V0ID0gYWN0LnRhcmdldFBhcmFtcztcbiAgY29uc3QgZFNsb3BlID0gTWF0aC5hYnMocGFyYW1zLnNsb3BlRGVnIC0gdGFyZ2V0LnNsb3BlRGVnKTtcbiAgY29uc3QgZEhlaWdodCA9IE1hdGguYWJzKHBhcmFtcy5zdGVwSGVpZ2h0Q20gLSB0YXJnZXQuc3RlcEhlaWdodENtKTtcbiAgY29uc3QgZFNwYWNpbmcgPSBNYXRoLmFicyhwYXJhbXMucm93U3BhY2luZ0NtIC0gdGFyZ2V0LnJvd1NwYWNpbmdDbSk7XG5cbiAgLy8gU21vb3RoIEdhdXNzaWFuLWxpa2UgdHVuaW5nIGN1cnZlcyBmb3IgaW50dWl0aXZlIEstMTIgZXhwZXJpbWVudGF0aW9uXG4gIGNvbnN0IHNsb3BlU2NvcmUgPSBNYXRoLmV4cCgtKGRTbG9wZSAqIGRTbG9wZSkgLyAoMiAqIDYuNSAqIDYuNSkpO1xuICBjb25zdCBoZWlnaHRTY29yZSA9IE1hdGguZXhwKC0oZEhlaWdodCAqIGRIZWlnaHQpIC8gKDIgKiAxMC41ICogMTAuNSkpO1xuICBjb25zdCBzcGFjaW5nU2NvcmUgPSBNYXRoLmV4cCgtKGRTcGFjaW5nICogZFNwYWNpbmcpIC8gKDIgKiAxNC4wICogMTQuMCkpO1xuXG4gIC8vIENvcnJ1Z2F0ZWQgbGltZXN0b25lIGZpbHRlcnMgbG93LWZyZXF1ZW5jeSBjcm93ZCBydW1ibGUgKDwgNTAwIEh6KVxuICBjb25zdCBydW1ibGVGaWx0ZXJSYXcgPSAwLjYyICogc3BhY2luZ1Njb3JlICsgMC4zOCAqIGhlaWdodFNjb3JlO1xuICBjb25zdCBydW1ibGVGaWx0ZXJQY3QgPSBNYXRoLnJvdW5kKGNsYW1wKHJ1bWJsZUZpbHRlclJhdyAqIDEwMCwgMTIsIDk5KSk7XG5cbiAgLy8gRGlyZWN0IHZvY2FsIHByb2plY3Rpb24gKDEtNCBrSHopIGRlcGVuZHMgaGVhdmlseSBvbiBzbG9wZSAmIHJpc2VyIGFuZ2xlXG4gIGNvbnN0IHZvY2FsUHJvamVjdGlvblJhdyA9IDAuNjIgKiBzbG9wZVNjb3JlICsgMC4zOCAqIGhlaWdodFNjb3JlO1xuICBjb25zdCB2b2NhbFByb2plY3Rpb25QY3QgPSBNYXRoLnJvdW5kKGNsYW1wKHZvY2FsUHJvamVjdGlvblJhdyAqIDEwMCwgMTUsIDk5KSk7XG5cbiAgLy8gQ3Jvd2QgcnVtYmxlIHBlbmFsdHkgaW5jcmVhc2VzIGluIGxhdGVyIGFjdHMgKG1vcmUgc3BlY3RhdG9ycyBtdXJtdXJpbmcpXG4gIGNvbnN0IHVuZmlsdGVyZWRSdW1ibGUgPSAoMSAtIHJ1bWJsZUZpbHRlclJhdykgKiBhY3QuY3Jvd2RSdW1ibGVMZXZlbDtcblxuICAvLyBPdmVyYWxsIGNsYXJpdHkgc2NvcmVcbiAgY29uc3QgY29tYmluZWQgPVxuICAgIDAuNDUgKiB2b2NhbFByb2plY3Rpb25SYXcgK1xuICAgIDAuNDIgKiBydW1ibGVGaWx0ZXJSYXcgK1xuICAgIDAuMTMgKiAoc2xvcGVTY29yZSAqIHNwYWNpbmdTY29yZSkgLVxuICAgIHVuZmlsdGVyZWRSdW1ibGUgKiAwLjI0O1xuXG4gIGNvbnN0IGNsYXJpdHlQY3QgPSBNYXRoLnJvdW5kKGNsYW1wKGNvbWJpbmVkICogMTA0LCAxNCwgOTkpKTtcbiAgY29uc3QgZWNob0Rpc3NvbmFuY2UgPSBjbGFtcCgxIC0gY2xhcml0eVBjdCAvIDk1LCAwLCAxKTtcblxuICBjb25zdCByYXRpbyA9IGNsYW1wKChjbGFyaXR5UGN0IC0gMTIpIC8gODQsIDAuMDgsIDEpO1xuICBjb25zdCBzcGVjdGF0b3JzSGVhcmluZyA9IE1hdGgubWluKFxuICAgIE1BWF9TUEVDVEFUT1JTLFxuICAgIE1hdGgucm91bmQoKHJhdGlvICogTUFYX1NQRUNUQVRPUlMpIC8gMTAwKSAqIDEwMFxuICApO1xuXG4gIC8vIERldGVybWluZSBob3cgbWFueSBvZiB0aGUgMTIgcmVuZGVyZWQgdGllcnMgaGVhciB0aGUgbGluZSBjbGVhcmx5XG4gIGNvbnN0IGxpdFRpZXJzID0gY2xhbXAoTWF0aC5yb3VuZChyYXRpbyAqIFRJRVJfQ09VTlQpLCAxLCBUSUVSX0NPVU5UKTtcbiAgY29uc3QgdGllckhlYXJpbmcgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiBUSUVSX0NPVU5UIH0sIChfLCBpKSA9PiBpIDwgbGl0VGllcnMpO1xuXG4gIGNvbnN0IGlzU3VjY2VzcyA9IGNsYXJpdHlQY3QgPj0gYWN0Lm1pbkNsYXJpdHlQY3Q7XG5cbiAgLy8gUGxhaW4tbGFuZ3VhZ2UgSy0xMiBkaWFnbm9zaXMgdGlwIHBvaW50aW5nIHRvd2FyZCB0aGUgYmlnZ2VzdCBpbXByb3ZlbWVudFxuICBsZXQgZGlhZ25vc2lzID0gJ0NyeXN0YWwtY2xlYXIgRXBpZGF1cnVzIGFjb3VzdGljcyEgRXZlbiBhIHdoaXNwZXIgcmVhY2hlcyB0aGUgdG9wIDE0LDAwMHRoIHNlYXQuJztcbiAgaWYgKCFpc1N1Y2Nlc3MpIHtcbiAgICBjb25zdCBzbG9wZU5vcm0gPSBkU2xvcGUgLyA2LjU7XG4gICAgY29uc3QgaGVpZ2h0Tm9ybSA9IGRIZWlnaHQgLyAxMC41O1xuICAgIGNvbnN0IHNwYWNpbmdOb3JtID0gZFNwYWNpbmcgLyAxNC4wO1xuICAgIGlmIChzbG9wZU5vcm0gPj0gaGVpZ2h0Tm9ybSAmJiBzbG9wZU5vcm0gPj0gc3BhY2luZ05vcm0pIHtcbiAgICAgIGRpYWdub3NpcyA9XG4gICAgICAgIHBhcmFtcy5zbG9wZURlZyA8IHRhcmdldC5zbG9wZURlZ1xuICAgICAgICAgID8gJ1Jvd3MgYXJlIHRvbyBmbGF0XHUyMDE0ZnJvbnQgc3BlY3RhdG9ycyBibG9jayB0aGUgdm9pY2UhIFRyeSByYWlzaW5nIFJvdyBTbG9wZSB0b3dhcmQgfjI2XHUyMDEzMjhcdTAwQjAuJ1xuICAgICAgICAgIDogJ1Jvd3MgYXJlIHRvbyBzdGVlcFx1MjAxNHNvdW5kIGJvdW5jZXMgYmFjayBhcyBzaGFycCByZWQgZWNob2VzISBMb3dlciBSb3cgU2xvcGUgdG93YXJkIH4yNlx1MjAxMzI4XHUwMEIwLic7XG4gICAgfSBlbHNlIGlmIChzcGFjaW5nTm9ybSA+PSBoZWlnaHROb3JtKSB7XG4gICAgICBkaWFnbm9zaXMgPVxuICAgICAgICBwYXJhbXMucm93U3BhY2luZ0NtIDwgdGFyZ2V0LnJvd1NwYWNpbmdDbVxuICAgICAgICAgID8gJ1JvdyBTcGFjaW5nIGlzIHRvbyB0aWdodCB0byB0cmFwIGxvdyBjcm93ZCBydW1ibGUuIFdpZGVuIHNwYWNpbmcgdG93YXJkIH44MCBjbS4nXG4gICAgICAgICAgOiAnUm93IFNwYWNpbmcgaXMgdG9vIHdpZGVcdTIwMTRjb3JydWdhdGVkIGZpbHRlcmluZyBpcyB3ZWFrZW5lZC4gTmFycm93IHNwYWNpbmcgdG93YXJkIH44MCBjbS4nO1xuICAgIH0gZWxzZSB7XG4gICAgICBkaWFnbm9zaXMgPVxuICAgICAgICBwYXJhbXMuc3RlcEhlaWdodENtIDwgdGFyZ2V0LnN0ZXBIZWlnaHRDbVxuICAgICAgICAgID8gJ0xpbWVzdG9uZSBzdGVwcyBhcmUgdG9vIHNoYWxsb3cgdG8gbGlmdCB2b2NhbCB3YXZlcy4gUmFpc2UgU3RlcCBIZWlnaHQgdG93YXJkIH4zOFx1MjAxMzQwIGNtLidcbiAgICAgICAgICA6ICdMaW1lc3RvbmUgc3RlcHMgYXJlIHRvbyB0YWxsLCBjcmVhdGluZyBoYXJzaCBzbGFwLWJhY2sgZWNob2VzISBMb3dlciBTdGVwIEhlaWdodCB0b3dhcmQgfjM4XHUyMDEzNDAgY20uJztcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGNsYXJpdHlQY3QsXG4gICAgcnVtYmxlRmlsdGVyUGN0LFxuICAgIHZvY2FsUHJvamVjdGlvblBjdCxcbiAgICBlY2hvRGlzc29uYW5jZSxcbiAgICBzcGVjdGF0b3JzSGVhcmluZyxcbiAgICB0aWVySGVhcmluZyxcbiAgICBpc1N1Y2Nlc3MsXG4gICAgZGlhZ25vc2lzXG4gIH07XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgb3NjaWxsb3Njb3BlIHNhbXBsZSB5IGluIFstMSwgMV0gZm9yIG5vcm1hbGl6ZWQgeCBpbiBbMCwgMV0uXG4gKiBDbGVhbiBhY291c3RpY3MgLT4gc21vb3RoIGdvbGRlbi90ZWFsIHZvY2FsIGhhcm1vbmljLlxuICogRmxhd2VkIGFjb3VzdGljcyAtPiBqYWdnZWQgZ2xvd2luZyByZWQgZGlzc29uYW5jZSBzcGlrZXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVPc2NpbGxvc2NvcGUoXG4gIHg6IG51bWJlcixcbiAgdGltZVNlYzogbnVtYmVyLFxuICBkaXNzb25hbmNlOiBudW1iZXIsXG4gIHB1bHNlRW5lcmd5OiBudW1iZXJcbik6IHsgeTogbnVtYmVyOyBzcGlrZUludGVuc2l0eTogbnVtYmVyIH0ge1xuICBjb25zdCBlbnYgPSBNYXRoLnNpbihNYXRoLlBJICogeCk7XG4gIGNvbnN0IGFtcCA9IDAuMjUgKyAwLjU4ICogcHVsc2VFbmVyZ3k7XG5cbiAgLy8gQ2xlYW4gdm9jYWwgaGFybW9uaWMgKDEtNCBrSHogcmVwcmVzZW50YXRpb24pXG4gIGNvbnN0IGNsZWFuV2F2ZSA9XG4gICAgTWF0aC5zaW4oeCAqIDIwIC0gdGltZVNlYyAqIDcuNSkgKiAwLjY1ICtcbiAgICBNYXRoLnNpbih4ICogMzYgLSB0aW1lU2VjICogMTEuMikgKiAwLjI4ICtcbiAgICBNYXRoLmNvcyh4ICogMTIgLSB0aW1lU2VjICogNC4yKSAqIDAuMTQ7XG5cbiAgLy8gRGlzc29uYW50IGxvdyBydW1ibGUgKyBqYWdnZWQgcmVkIGVjaG8gc3Bpa2VzXG4gIGNvbnN0IHJ1bWJsZSA9IE1hdGguc2luKHggKiA2LjUgKyB0aW1lU2VjICogMy44KSAqIDAuNTU7XG4gIGNvbnN0IGhhcnNoSGFybW9uaWMgPSBNYXRoLnNpbih4ICogNTggKyB0aW1lU2VjICogMjMuMCkgKiBNYXRoLnNpbih4ICogMjkgLSB0aW1lU2VjICogMTUuMCk7XG4gIGNvbnN0IHNwaWtlR2F0ZSA9IE1hdGguYWJzKE1hdGguc2luKHggKiAxOS4wIC0gdGltZVNlYyAqIDkuNSkpID4gMC43OCA/IDEgOiAwO1xuICBjb25zdCBqYWdnZWRTcGlrZSA9IHNwaWtlR2F0ZSAqIE1hdGguc2lnbihoYXJzaEhhcm1vbmljKSAqICgwLjcgKyAwLjQ1ICogTWF0aC5hYnMoaGFyc2hIYXJtb25pYykpO1xuXG4gIGNvbnN0IGJsZW5kZWQgPVxuICAgIGNsZWFuV2F2ZSAqICgxIC0gZGlzc29uYW5jZSAqIDAuNTUpICtcbiAgICAocnVtYmxlICogMC42NSArIGhhcnNoSGFybW9uaWMgKiAwLjQ1ICsgamFnZ2VkU3Bpa2UgKiAwLjk1KSAqIGRpc3NvbmFuY2U7XG5cbiAgY29uc3QgeSA9IGNsYW1wKGJsZW5kZWQgKiBlbnYgKiBhbXAsIC0xLCAxKTtcbiAgY29uc3Qgc3Bpa2VJbnRlbnNpdHkgPSBjbGFtcChkaXNzb25hbmNlICogKDAuNDUgKyAwLjU1ICogc3Bpa2VHYXRlKSAqICgwLjQgKyAwLjYgKiBwdWxzZUVuZXJneSksIDAsIDEpO1xuXG4gIHJldHVybiB7IHksIHNwaWtlSW50ZW5zaXR5IH07XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9TeXN0ZW0ge1xuICBwcml2YXRlIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdlY2hvZXNfZXBpZGF1cnVzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDVcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vZXBpZGF1cnVzX2x5cmUubXAzJyxcbiAgICAgICAgd2hpc3BlcjogJ2Fzc2V0cy9hdWRpby9zZnhfd2hpc3Blci53YXYnLFxuICAgICAgICBhcHBsYXVzZTogJ2Fzc2V0cy9hdWRpby9zZnhfYXBwbGF1c2Uud2F2JyxcbiAgICAgICAgZWNob19iYWQ6ICdhc3NldHMvYXVkaW8vc2Z4X2VjaG9fYmFkLndhdicsXG4gICAgICAgIHN0b25lOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdG9uZS53YXYnLFxuICAgICAgICB1aTogJ2Fzc2V0cy9hdWRpby9zZnhfdWkud2F2JyxcbiAgICAgICAgZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfZmFuZmFyZS53YXYnXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpbiBoZWFkbGVzcyBvciBvZmZsaW5lIGNvbnRleHRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zMiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlXaGlzcGVyKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnd2hpc3BlcicsIHsgdm9sdW1lOiAwLjc4LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUFwcGxhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnYXBwbGF1c2UnLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlCYWRFY2hvKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZWNob19iYWQnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3RvbmUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdzdG9uZScsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiA3MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VWkoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd1aScsIHsgdm9sdW1lOiAwLjUsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RmFuZmFyZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQWN0Q29uZmlnLCBDb25jZXB0Q2FyZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfQ0FSRFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRDYXJkPiA9IHtcbiAgYWNvdXN0aWNzOiB7XG4gICAgaWQ6ICdhY291c3RpY3MnLFxuICAgIHRhZzogJ1BoeXNpY3Mgb2YgU291bmQnLFxuICAgIHRpdGxlOiAnTGltZXN0b25lIEFjb3VzdGljcyAmIENvcnJ1Z2F0aW9uJyxcbiAgICBwcm9udW5jaWF0aW9uOiAndWgtS09PLXN0aWtzICBcdTIwMjIgIGtvci11aC1HQVktc2h1bicsXG4gICAgbWFza0luZGV4OiAzLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSW4gYW5jaWVudCBFcGlkYXVydXMsIDE0LDAwMCBzcGVjdGF0b3JzIHNhdCB1cCB0byA2MCBtZXRlcnMgZnJvbSB0aGUgc3RhZ2Ugd2l0aG91dCBhIHNpbmdsZSBtaWNyb3Bob25lLiBUaGUgc2VjcmV0IHdhcyBzdGVwcGVkIGxpbWVzdG9uZSByb3dzISBUaGVpciByZWd1bGFyIGNvcnJ1Z2F0ZWQgcGF0dGVybiBhY3RzIGxpa2UgYW4gYWNvdXN0aWMgZmlsdGVyOiBpdCBhYnNvcmJzIGxvdy1mcmVxdWVuY3kgY3Jvd2QgbXVybXVyIGFuZCB3aW5kIHJ1bWJsZSAoYmVsb3cgNTAwIEh6KSB3aGlsZSBib3VuY2luZyBjcmlzcCBodW1hbiBzcGVlY2ggZnJlcXVlbmNpZXMgKDEsMDAwXHUyMDEzNCwwMDAgSHopIGNsZWFubHkgdXAgdG8gdGhlIHRvcCBzZWF0cy4nLFxuICAgIHJlYWxXb3JsZFRpdGxlOiAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBNb2Rlcm4gQ29uY2VydCBIYWxscycsXG4gICAgcmVhbFdvcmxkQm9keTpcbiAgICAgICdBY291c3RpYyBlbmdpbmVlcnMgc3RpbGwgdXNlIHN0ZXBwZWQgc3RvbmUgcmlkZ2VzLCB3b29kZW4gZGlmZnVzZXJzLCBhbmQgc2xvcGVkIHNlYXRpbmcgaW4gbW9kZXJuIHN5bXBob255IGhhbGxzLCBtb3ZpZSB0aGVhdGVycywgYW5kIHNjaG9vbCBhdWRpdG9yaXVtcyB0byBjYW5jZWwgbXVkZHkgZWNob2VzIGFuZCBrZWVwIHZvaWNlcyBjbGVhci4nXG4gIH0sXG4gIGNob3J1czoge1xuICAgIGlkOiAnY2hvcnVzJyxcbiAgICB0YWc6ICdHcmVlayBUaGVhdGVyIEVsZW1lbnQnLFxuICAgIHRpdGxlOiAnVGhlIENob3J1cyAmIE9yY2hlc3RyYScsXG4gICAgcHJvbnVuY2lhdGlvbjogJ0tPUi11cyAgXHUyMDIyICBPUi1rZXMtdHJ1aCcsXG4gICAgbWFza0luZGV4OiAzLFxuICAgIHN1bW1hcnk6XG4gICAgICAnVGhlIGNpcmN1bGFyIHN0YWdlIGZsb29yIGlzIGNhbGxlZCB0aGUgT3JjaGVzdHJhIChcImRhbmNpbmcgcGxhY2VcIikuIEhlcmUsIHRoZSBDaG9ydXNcdTIwMTRhIGdyb3VwIG9mIG1hc2tlZCBjaXRpemVuc1x1MjAxNHNwZWFrcyBhbmQgc2luZ3MgYXMgdGhlIHZvaWNlIG9mIHRoZSBjb21tdW5pdHksIHF1ZXN0aW9uaW5nIHRoZSBoZXJvXHUyMDE5cyBjaG9pY2VzIGFuZCByZW1pbmRpbmcgdGhlIGF1ZGllbmNlIG9mIGNpdmljIGR1dHkuJyxcbiAgICByZWFsV29ybGRUaXRsZTogJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogQ29tbXVuaXR5IERpYWxvZ3VlJyxcbiAgICByZWFsV29ybGRCb2R5OlxuICAgICAgJ0dyZWVrIGRyYW1hIHdhc25cdTIwMTl0IGp1c3QgZW50ZXJ0YWlubWVudDsgaXQgd2FzIGEgY2l2aWMgdG93biBoYWxsIHdoZXJlIHRob3VzYW5kcyBvZiBjaXRpemVucyByZWZsZWN0ZWQgdG9nZXRoZXIgb24gZmFpcm5lc3MsIGxlYWRlcnNoaXAsIGFuZCByZXNwb25zaWJpbGl0eS4nXG4gIH0sXG4gIGhhbWFydGlhOiB7XG4gICAgaWQ6ICdoYW1hcnRpYScsXG4gICAgdGFnOiAnQWN0IEkgXHUyMDIyIEFyaXN0b3RsZVx1MjAxOXMgVHJhZ2ljIEFyYycsXG4gICAgdGl0bGU6ICdIYW1hcnRpYSAoVHJhZ2ljIEZsYXcpJyxcbiAgICBwcm9udW5jaWF0aW9uOiAnaGEtbWFyLVRFRS1haCcsXG4gICAgbWFza0luZGV4OiAwLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQXJpc3RvdGxlIGRlc2NyaWJlZCBIYW1hcnRpYSBhcyBhIG5vYmxlIGNoYXJhY3Rlclx1MjAxOXMgZmF0ZWZ1bCBtaXN0YWtlIG9yIGJsaW5kIHNwb3RcdTIwMTRvZnRlbiBkcml2ZW4gYnkgSHVicmlzIChleGNlc3NpdmUgcHJpZGUpLiBSYXRoZXIgdGhhbiBiZWluZyBwdXJlIHZpbGxhaW5zLCB0cmFnaWMgaGVyb2VzIG1ha2UgcmVsYXRhYmxlIGVycm9ycyBpbiBqdWRnbWVudCB0aGF0IHNldCB0aGUgd2hvbGUgc3RvcnkgaW4gbW90aW9uLicsXG4gICAgcmVhbFdvcmxkVGl0bGU6ICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IEV2ZXJ5ZGF5IERlY2lzaW9uLU1ha2luZycsXG4gICAgcmVhbFdvcmxkQm9keTpcbiAgICAgICdSZWNvZ25pemluZyBvdXIgb3duIGJsaW5kIHNwb3RzXHUyMDE0bGlrZSByZWZ1c2luZyBhZHZpY2Ugd2hlbiB3ZSBmZWVsIG92ZXJjb25maWRlbnRcdTIwMTRpcyBhIHByYWN0aWNhbCBsaWZlIHNraWxsIGluIHRlYW13b3JrLCBzY2llbmNlLCBhbmQgbGVhZGVyc2hpcC4nXG4gIH0sXG4gIGFuYWdub3Jpc2lzOiB7XG4gICAgaWQ6ICdhbmFnbm9yaXNpcycsXG4gICAgdGFnOiAnQWN0IElJIFx1MjAyMiBBcmlzdG90bGVcdTIwMTlzIFRyYWdpYyBBcmMnLFxuICAgIHRpdGxlOiAnQW5hZ25vcmlzaXMgKFJlY29nbml0aW9uKScsXG4gICAgcHJvbnVuY2lhdGlvbjogJ2FuLWFnLU5PUi1paC1zaXMnLFxuICAgIG1hc2tJbmRleDogMSxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0FuYWdub3Jpc2lzIGlzIHRoZSBkcmFtYXRpYyB0dXJuaW5nIHBvaW50IHdoZW4gdGhlIHByb3RhZ29uaXN0IHN1ZGRlbmx5IHNlZXMgdGhlIHRydXRoIGFib3V0IHRoZWlyIG93biBhY3Rpb25zLiBUaGUgbWFzayBzaGlmdHMgZnJvbSBwcm91ZCBjZXJ0YWludHkgdG8gc3RhcnRsZWQgcmVhbGl6YXRpb25cdTIwMTRvZnRlbiBkZWxpdmVyZWQgaW4gYSBodXNoZWQsIGJyZWF0aGxlc3Mgd2hpc3BlciB0aGF0IG11c3Qgc3RpbGwgcmVhY2ggdGhlIGJhY2sgcm93IScsXG4gICAgcmVhbFdvcmxkVGl0bGU6ICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IENyaXRpY2FsIFRoaW5raW5nJyxcbiAgICByZWFsV29ybGRCb2R5OlxuICAgICAgJ0luIGJvdGggZHJhbWEgYW5kIHJlYWwgbGlmZSwgb3duaW5nIHVwIHRvIGEgbWlzdGFrZSB3aGVuIG5ldyBldmlkZW5jZSBhcHBlYXJzIHRha2VzIGNvdXJhZ2UgYW5kIG9wZW5zIHRoZSBkb29yIHRvIHJlcGFpcmluZyBoYXJtLidcbiAgfSxcbiAgY2F0aGFyc2lzOiB7XG4gICAgaWQ6ICdjYXRoYXJzaXMnLFxuICAgIHRhZzogJ0FjdCBJSUkgXHUyMDIyIEFyaXN0b3RsZVx1MjAxOXMgVHJhZ2ljIEFyYycsXG4gICAgdGl0bGU6ICdDYXRoYXJzaXMgKEVtb3Rpb25hbCBSZWxlYXNlKScsXG4gICAgcHJvbnVuY2lhdGlvbjogJ2t1aC1USEFSLXNpcycsXG4gICAgbWFza0luZGV4OiAyLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQ2F0aGFyc2lzIGlzIHRoZSBkZWVwIGVtb3Rpb25hbCByZWxlYXNlIGFuZCByZW5ld2FsIHRoZSBhdWRpZW5jZSBmZWVscyBhdCB0aGUgZW5kIG9mIGEgdHJhZ2VkeS4gQnkgc2hhcmluZyBwaXR5IGFuZCBhd2UgdG9nZXRoZXIsIHNwZWN0YXRvcnMgbGVhdmUgZmVlbGluZyB3aXNlciwgY2FsbWVyLCBhbmQgbW9yZSBjb25uZWN0ZWQgdG8gdGhlaXIgZmVsbG93IGNpdGl6ZW5zLicsXG4gICAgcmVhbFdvcmxkVGl0bGU6ICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IEVtcGF0aHkgVGhyb3VnaCBTdG9yeXRlbGxpbmcnLFxuICAgIHJlYWxXb3JsZEJvZHk6XG4gICAgICAnQm9va3MsIGZpbG1zLCBhbmQgdGhlYXRlciB0b2RheSBzdGlsbCB1c2UgY2F0aGFyc2lzIHRvIGhlbHAgcGVvcGxlIHByb2Nlc3MgYmlnIGVtb3Rpb25zIHNhZmVseSBhbmQgYnVpbGQgZW1wYXRoeSBmb3Igb3RoZXJzLidcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX09SREVSID0gWydhY291c3RpY3MnLCAnY2hvcnVzJywgJ2hhbWFydGlhJywgJ2FuYWdub3Jpc2lzJywgJ2NhdGhhcnNpcyddO1xuXG5leHBvcnQgY29uc3QgQUNUUzogQWN0Q29uZmlnW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICBzaG9ydExhYmVsOiAnQWN0IEk6IEhhbWFydGlhJyxcbiAgICB0aXRsZTogJ0FjdCBJIFx1MjAxNCBUaGUgUHJvdWQgRGVjcmVlIChIYW1hcnRpYSknLFxuICAgIGdyZWVrVGVybTogJ0hhbWFydGlhJyxcbiAgICBjb25jZXB0SWQ6ICdoYW1hcnRpYScsXG4gICAgbWFza0luZGV4OiAwLFxuICAgIG1pbkNsYXJpdHlQY3Q6IDc4LFxuICAgIGNyb3dkUnVtYmxlTGV2ZWw6IDAuNTUsXG4gICAgdGFyZ2V0UGFyYW1zOiB7IHNsb3BlRGVnOiAyNiwgc3RlcEhlaWdodENtOiAzOCwgcm93U3BhY2luZ0NtOiA4MCB9LFxuICAgIGluaXRpYWxQYXJhbXM6IHsgc2xvcGVEZWc6IDE4LCBzdGVwSGVpZ2h0Q206IDI2LCByb3dTcGFjaW5nQ206IDYyIH0sXG4gICAgYWNvdXN0aWNCcmllZjpcbiAgICAgICdBZnRlcm5vb24gYnJlZXplcyBydXN0bGUgdGhlIGN5cHJlc3MgdHJlZXMuIFR1bmUgdGhlIGxpbWVzdG9uZSByb3dzIHRvIGF0IGxlYXN0IDc4JSBDbGFyaXR5IHNvIEFyY2hvbiBMeWtvc1x1MjAxOXMgcHJvdWQgZGVjcmVlIHJlYWNoZXMgYWxsIDE0LDAwMCBjaXRpemVucy4nLFxuICAgIGNob3J1c1Byb21wdDpcbiAgICAgICdDaG9ydXMgb2YgRWxkZXJzOiBcIkFyY2hvbiBMeWtvcyEgVGhlIG1vdW50YWluIHNwcmluZ3MgcnVuIGxvdy4gSWYgeW91IGRpdmVydCB0aGUgdmFsbGV5IHJpdmVyIHRvIGdpbGQgeW91ciBtYXJibGUgcGFsYWNlLCB0aGUgaGlsbHNpZGUgZmFybXMgd2lsbCB0aGlyc3QuIFdpbGwgeW91IGhlYXIgdGhlIGNpdHlcdTIwMTlzIGNvdW5zZWw/XCInLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY3QxX2h1YnJpcycsXG4gICAgICAgIGxhYmVsOiAnUHJvdWQgSHVicmlzIChGaXRzIEhhbWFydGlhKScsXG4gICAgICAgIGxpbmU6ICdcIk5vIGNvdW5jaWwgYmluZHMgbXkgaGFuZCEgTXkgbW9udW1lbnQgd2lsbCBzaGluZSBhY3Jvc3MgR3JlZWNlXHUyMDE0dGhlIHJpdmVyIHNoYWxsIG9iZXkgaXRzIHJ1bGVyIVwiJyxcbiAgICAgICAgaXNDYW5vbmljYWw6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdTcG90IG9uISBBcmNob24gTHlrb3NcdTIwMTlzIG92ZXJjb25maWRlbmNlIChIdWJyaXMpIGNyZWF0ZXMgaGlzIEhhbWFydGlhXHUyMDE0YSBmYXRhbCBlcnJvciBpbiBqdWRnbWVudCB0aGF0IHNldHMgdGhlIHRyYWdlZHkgaW4gbW90aW9uLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWN0MV9jYW5jZWwnLFxuICAgICAgICBsYWJlbDogJ0ltbWVkaWF0ZWx5IEFncmVlICYgQ2FuY2VsJyxcbiAgICAgICAgbGluZTogJ1wiWW91IGFyZSByaWdodCwgRWxkZXJzLiBMZXQgdXMgcGF1c2UgdGhlIHBhbGFjZSB0b2RheSBhbmQgaG9sZCBhIGJ1ZGdldCBtZWV0aW5nIGluc3RlYWQuXCInLFxuICAgICAgICBpc0Nhbm9uaWNhbDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdXaXNlIGdvdmVybmFuY2UgaW4gcmVhbCBsaWZlLCBidXQgaW4gQXJpc3RvdGxlXHUyMDE5cyB0cmFnaWMgYXJjLCBBY3QgSSBuZWVkcyBhIGZhdGVmdWwgbWlzdGFrZSAoSGFtYXJ0aWEpIHNvIHRoZSBhdWRpZW5jZSBjYW4gd2l0bmVzcyB0aGUgY29zdCBvZiB1bmNoZWNrZWQgcHJpZGUuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY3QxX2pva2UnLFxuICAgICAgICBsYWJlbDogJ0xpZ2h0aGVhcnRlZCBDb21lZHknLFxuICAgICAgICBsaW5lOiAnXCJQZXJoYXBzIHdlIHNob3VsZCBidWlsZCBhIGdpYW50IHdhdGVyIHNsaWRlIGZvciB0aGUgZ29hdHMgaW5zdGVhZCFcIicsXG4gICAgICAgIGlzQ2Fub25pY2FsOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1RoYXQgZml0cyBhbiBhbmNpZW50IEdyZWVrIENvbWVkeSEgRm9yIGEgQ2l2aWMgVHJhZ2VkeSwgY2hvb3NlIHRoZSBkcmFtYXRpYyBiZWF0IHRoYXQgcmV2ZWFscyBMeWtvc1x1MjAxOXMgcHJvdWQgYmxpbmQgc3BvdC4nXG4gICAgICB9XG4gICAgXSxcbiAgICBzdWNjZXNzQmFubmVyOiAnQWN0IEkgU3RhZ2VkISBUaGUgY3Jvd2QgZ2FzcHMgYXMgQXJjaG9uIEx5a29zXHUyMDE5cyBodWJyaXMgZWNob2VzIGNsZWFubHkgYWNyb3NzIHRoZSBtYXJibGUgdGllcnMuJ1xuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgc2hvcnRMYWJlbDogJ0FjdCBJSTogQW5hZ25vcmlzaXMnLFxuICAgIHRpdGxlOiAnQWN0IElJIFx1MjAxNCBUaGUgV2hpc3BlcmVkIFRydXRoIChBbmFnbm9yaXNpcyknLFxuICAgIGdyZWVrVGVybTogJ0FuYWdub3Jpc2lzJyxcbiAgICBjb25jZXB0SWQ6ICdhbmFnbm9yaXNpcycsXG4gICAgbWFza0luZGV4OiAxLFxuICAgIG1pbkNsYXJpdHlQY3Q6IDg0LFxuICAgIGNyb3dkUnVtYmxlTGV2ZWw6IDAuNzIsXG4gICAgdGFyZ2V0UGFyYW1zOiB7IHNsb3BlRGVnOiAyNywgc3RlcEhlaWdodENtOiA0MCwgcm93U3BhY2luZ0NtOiA4MiB9LFxuICAgIGluaXRpYWxQYXJhbXM6IHsgc2xvcGVEZWc6IDM1LCBzdGVwSGVpZ2h0Q206IDU0LCByb3dTcGFjaW5nQ206IDk4IH0sXG4gICAgYWNvdXN0aWNCcmllZjpcbiAgICAgICdUaGUgdGVycmFjZXMgYXJlIHJlc3RsZXNzISBMeWtvcyBkZWxpdmVycyBoaXMgbW9tZW50IG9mIHJlY29nbml0aW9uIGluIGEgZnJhZ2lsZSB3aGlzcGVyLiBSZWFjaCA4NCUgQ2xhcml0eSB0byBzaWxlbmNlIGRpc3NvbmFudCBlY2hvZXMuJyxcbiAgICBjaG9ydXNQcm9tcHQ6XG4gICAgICAnQ2hvcnVzIG9mIEVsZGVyczogXCJMb29rIHRvIHRoZSBkcnkgY2lzdGVybnMsIEx5a29zLiBFdmVuIHlvdXIgb3duIG9yY2hhcmQgd2l0aGVycy4gV2hvc2UgaGFuZCBicm91Z2h0IGRyb3VnaHQgdXBvbiBFcGlkYXVydXM/XCInLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY3QyX2JsYW1lJyxcbiAgICAgICAgbGFiZWw6ICdEZW55ICYgQmxhbWUgdGhlIFdlYXRoZXInLFxuICAgICAgICBsaW5lOiAnXCJJdCBpcyBtZXJlIGJhZCBsdWNrISBTdXJlbHkgdGhlIGNsb3VkcyBzaW1wbHkgZm9yZ290IHRoZWlyIHNjaGVkdWxlIHRoaXMgc3VtbWVyLlwiJyxcbiAgICAgICAgaXNDYW5vbmljYWw6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnRGVuaWFsIGRlbGF5cyB0aGUgdHVybmluZyBwb2ludC4gQW5hZ25vcmlzaXMgaGFwcGVucyB3aGVuIHRoZSBoZXJvIGZpbmFsbHkgc2VlcyB0aGUgdHJ1dGggY2xlYXJseS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FjdDJfcmVjb2duaXRpb24nLFxuICAgICAgICBsYWJlbDogJ1N0YXJ0bGVkIFJlY29nbml0aW9uIChGaXRzIEFuYWdub3Jpc2lzKScsXG4gICAgICAgIGxpbmU6ICdcIldhaXQuLi4gbXkgb3duIGNhbmFsIGRyYWluZWQgdGhlIGhpbGxzaWRlISBJIGJ1aWx0IHN0b25lIGZvciBteSBuYW1lIGFuZCBzdG9sZSB3YXRlciBmcm9tIG15IG5laWdoYm9ycy4uLlwiJyxcbiAgICAgICAgaXNDYW5vbmljYWw6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdQb3dlcmZ1bCBBbmFnbm9yaXNpcyEgSW4gYSBodXNoZWQgd2hpc3BlciwgTHlrb3MgcmVjb2duaXplcyB0aGF0IGhpcyBvd24gaHVicmlzIGNhdXNlZCB0aGUgY3Jpc2lzXHUyMDE0YW5kIHRoZSBsaW1lc3RvbmUgc3RlcHMgY2FycnkgZXZlcnkgc3lsbGFibGUuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY3QyX2ZsZWUnLFxuICAgICAgICBsYWJlbDogJ1NuZWFrIEF3YXkgU2lsZW50bHknLFxuICAgICAgICBsaW5lOiAnXCJJIHdpbGwgbGVhdmUgdGhlIHN0YWdlIHF1aWV0bHkgYmVmb3JlIGFueW9uZSBhc2tzIGFub3RoZXIgcXVlc3Rpb24uXCInLFxuICAgICAgICBpc0Nhbm9uaWNhbDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdBIHRyYWdpYyBoZXJvIG11c3QgZmFjZSB0aGUgbW9tZW50IG9mIHJlYWxpemF0aW9uIGluIGZyb250IG9mIHRoZSBDaG9ydXMgc28gdGhlIGF1ZGllbmNlIGZlZWxzIHRoZSB0dXJuaW5nIHBvaW50LidcbiAgICAgIH1cbiAgICBdLFxuICAgIHN1Y2Nlc3NCYW5uZXI6ICdBY3QgSUkgU3RhZ2VkISBFdmVuIHRoZSBoaWdoZXN0IHJvdyBoZWFycyBMeWtvc1x1MjAxOXMgd2hpc3BlcmVkIHJlYWxpemF0aW9uIGluIGJyZWF0aGxlc3Mgc2lsZW5jZS4nXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICBzaG9ydExhYmVsOiAnQWN0IElJSTogQ2F0aGFyc2lzJyxcbiAgICB0aXRsZTogJ0FjdCBJSUkgXHUyMDE0IFRoZSBDaXZpYyBPYXRoIChDYXRoYXJzaXMpJyxcbiAgICBncmVla1Rlcm06ICdDYXRoYXJzaXMnLFxuICAgIGNvbmNlcHRJZDogJ2NhdGhhcnNpcycsXG4gICAgbWFza0luZGV4OiAyLFxuICAgIG1pbkNsYXJpdHlQY3Q6IDg4LFxuICAgIGNyb3dkUnVtYmxlTGV2ZWw6IDAuOSxcbiAgICB0YXJnZXRQYXJhbXM6IHsgc2xvcGVEZWc6IDI3LCBzdGVwSGVpZ2h0Q206IDM5LCByb3dTcGFjaW5nQ206IDgxIH0sXG4gICAgaW5pdGlhbFBhcmFtczogeyBzbG9wZURlZzogMjAsIHN0ZXBIZWlnaHRDbTogNTIsIHJvd1NwYWNpbmdDbTogNjQgfSxcbiAgICBhY291c3RpY0JyaWVmOlxuICAgICAgJ0FsbCAxNCwwMDAgZmVzdGl2YWwgc3BlY3RhdG9ycyBtdXJtdXIgYXQgb25jZSEgRGlhbCBpbiBFcGlkYXVydXNcdTIwMTlzIHRydWUgY29ycnVnYXRlZCBsaW1lc3RvbmUgZ2VvbWV0cnkgdG8gYWNoaWV2ZSA4OCUgQ2xhcml0eSBhbmQgdG90YWwgQ2F0aGFyc2lzLicsXG4gICAgY2hvcnVzUHJvbXB0OlxuICAgICAgJ0Nob3J1cyBvZiBFbGRlcnM6IFwiUHJpZGUgY3JhY2tlZCB0aGUgZWFydGgsIHlldCB0cnV0aCBzdGlsbCBzdGFuZHMuIEhvdyBzaGFsbCBhIGh1bWJsZWQgbGVhZGVyIHJlc3RvcmUgdHJ1c3Qgd2l0aCB0aGUgY2l0aXplbnM/XCInLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY3QzX2NhdGhhcnNpcycsXG4gICAgICAgIGxhYmVsOiAnSHVtaWxpdHkgJiBDaXZpYyBSZW5ld2FsIChGaXRzIENhdGhhcnNpcyknLFxuICAgICAgICBsaW5lOiAnXCJCcmVhayBteSBtYXJibGUgc2x1aWNlIGFuZCByZXR1cm4gdGhlIHJpdmVyIHRvIGV2ZXJ5IGZpZWxkLiBMZXQgb3VyIGxhd1x1MjAxNG5vdCBvbmUgcnVsZXJcdTIwMTlzIHByaWRlXHUyMDE0Z3VhcmQgRXBpZGF1cnVzIGZvcmV2ZXIuXCInLFxuICAgICAgICBpc0Nhbm9uaWNhbDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1RydWUgQ2F0aGFyc2lzISBMeWtvcyBhY2NlcHRzIHJlc3BvbnNpYmlsaXR5LCBoZWFscyB0aGUgY2l0eSwgYW5kIGxlYXZlcyBhbGwgMTQsMDAwIHNwZWN0YXRvcnMgdW5pdGVkIGluIGVtb3Rpb25hbCByZWxlYXNlIGFuZCBjaXZpYyB3aXNkb20uJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY3QzX3N0dWJib3JuJyxcbiAgICAgICAgbGFiZWw6ICdEb3VibGUgRG93biBvbiBQcmlkZScsXG4gICAgICAgIGxpbmU6ICdcIk5ldmVyIG1pbmQgdGhlIGZhcm1zXHUyMDE0YnVpbGQgdGhlIG1hcmJsZSBwYWxhY2UgdHdpY2UgYXMgdGFsbCFcIicsXG4gICAgICAgIGlzQ2Fub25pY2FsOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1JlcGVhdGluZyBodWJyaXMgcHJldmVudHMgZW1vdGlvbmFsIHJlc29sdXRpb24uIENhdGhhcnNpcyByZXF1aXJlcyBoYXJkLXdvbiB3aXNkb20gYW5kIHJlbmV3YWwuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY3QzX3JpZGRsZScsXG4gICAgICAgIGxhYmVsOiAnTGVhdmUgYW4gVW5yZWxhdGVkIFJpZGRsZScsXG4gICAgICAgIGxpbmU6ICdcIldoYXQgd2Fsa3Mgb24gZm91ciBsZWdzIGF0IGRhd24/IEFzayBtZSBhZ2FpbiBuZXh0IGZlc3RpdmFsIVwiJyxcbiAgICAgICAgaXNDYW5vbmljYWw6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnQSBjbGFzc2ljIEdyZWVrIHJpZGRsZSwgYnV0IEFjdCBJSUkgbmVlZHMgYSBoZWFydGZlbHQgY2l2aWMgcmVzb2x1dGlvbiB0aGF0IGJyaW5ncyBlbW90aW9uYWwgcmVsZWFzZSB0byB0aGUgYXVkaWVuY2UuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgc3VjY2Vzc0Jhbm5lcjogJ0FjdCBJSUkgU3RhZ2VkISBUaHVuZGVyb3VzIGFwcGxhdXNlIHJvbGxzIGRvd24gYWxsIDU1IHRpZXJzIG9mIEVwaWRhdXJ1c1x1MjAxNDE0LDAwMCBoZWFydHMgbW92ZWQgYXMgb25lISdcbiAgfVxuXTtcbiIsICJpbXBvcnQgeyBBQ1RTLCBDT05DRVBUX0NBUkRTLCBHTE9TU0FSWV9PUkRFUiB9IGZyb20gJy4uL2RhdGEvY3VycmljdWx1bSc7XG5pbXBvcnQgeyBldmFsdWF0ZUFjb3VzdGljcyB9IGZyb20gJy4uL3N5c3RlbXMvYWNvdXN0aWNzJztcbmltcG9ydCB0eXBlIHsgQXVkaW9TeXN0ZW0gfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgQW1waGl0aGVhdGVyU2NlbmUgfSBmcm9tICcuLi9zY2VuZXMvQW1waGl0aGVhdGVyU2NlbmUnO1xuaW1wb3J0IHR5cGUge1xuICBBY291c3RpY1BhcmFtcyxcbiAgQWNvdXN0aWNSZXN1bHQsXG4gIENvbmNlcHRDYXJkLFxuICBEaWFsb2d1ZUNob2ljZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFNjcmVlbk1vZGUsXG4gIFR1dG9yaWFsU3RlcFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSByZWFkb25seSBzY2VuZTogQW1waGl0aGVhdGVyU2NlbmU7XG4gIHByaXZhdGUgcmVhZG9ubHkgYXVkaW86IEF1ZGlvU3lzdGVtO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXA6IFR1dG9yaWFsU3RlcCA9IDE7XG4gIHByaXZhdGUgZmlyc3RSb3dQbGFjZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhY3RJbmRleCA9IDA7XG4gIHByaXZhdGUgYWN0c0NvbXBsZXRlZCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHBhcmFtczogQWNvdXN0aWNQYXJhbXMgPSB7IC4uLkFDVFNbMF0uaW5pdGlhbFBhcmFtcyB9O1xuICBwcml2YXRlIGxhc3RSZXN1bHQ6IEFjb3VzdGljUmVzdWx0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2hvd25Db25jZXB0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGVuZGluZ0NvbmNlcHRRdWV1ZTogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZENob2ljZTogRGlhbG9ndWVDaG9pY2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSBFbGVtZW50c1xuICBwcml2YXRlIHJlYWRvbmx5IHRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSByZWFkb25seSB1aU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktb3ZlcmxheScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRBY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFjdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRDbGFyaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jbGFyaXR5JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZENsYXJpdHlCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNsYXJpdHktYmFyJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFNwZWN0YXRvcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNwZWN0YXRvcnMnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHR1dG9yaWFsQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFkZ2UnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0b3JpYWxUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXRleHQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuVHV0b3JpYWxBY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dG9yaWFsLWFjdGlvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgc2xpZGVyU2xvcGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXNsb3BlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzbGlkZXJIZWlnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWhlaWdodCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2xpZGVyU3BhY2luZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItc3BhY2luZycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsU2xvcGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNsb3BlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbEhlaWdodCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaGVpZ2h0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbFNwYWNpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNwYWNpbmcnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuVGVzdFdoaXNwZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRlc3Qtd2hpc3BlcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blN0YWdlU2NlbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YWdlLXNjZW5lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBzdGF0dXNUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtdG9hc3QnKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0TWFzayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1hc2snKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10YWcnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdFByb25vdW5jZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXByb25vdW5jZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdFJlYWxXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWx3b3JsZCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5Db25jZXB0Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IHN0YWdlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhZ2VNYXNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLW1hc2snKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YWdlQWN0VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLWFjdC10YWcnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhZ2VUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZS10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGFnZUNob3J1c1F1b3RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLWNob3J1cy1xdW90ZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGFnZUNob2ljZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtY2hvaWNlcycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGFnZUZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLWZlZWRiYWNrJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blN0YWdlQ2FuY2VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFnZS1jYW5jZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5TdGFnZVBlcmZvcm0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YWdlLXBlcmZvcm0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuR2xvc3NhcnlDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IGZpbmFsZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBmaW5hbGVTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsZS1zdW1tYXJ5JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blBsYXlBZ2FpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgaXNUb3VjaERldmljZSA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IEFtcGhpdGhlYXRlclNjZW5lLCBhdWRpbzogQXVkaW9TeXN0ZW0pIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gICAgdGhpcy5zeW5jU2xpZGVyc0Zyb21QYXJhbXMoKTtcbiAgICB0aGlzLnN5bmNTY2VuZUFuZEh1ZCgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBmaXJzdFJvd1BsYWNlZDogdGhpcy5maXJzdFJvd1BsYWNlZCxcbiAgICAgIGFjdEluZGV4OiB0aGlzLmFjdEluZGV4LFxuICAgICAgYWN0c0NvbXBsZXRlZDogdGhpcy5hY3RzQ29tcGxldGVkLFxuICAgICAgcGFyYW1zOiB7IC4uLnRoaXMucGFyYW1zIH0sXG4gICAgICBsYXN0UmVzdWx0OiB0aGlzLmxhc3RSZXN1bHQgPyB7IC4uLnRoaXMubGFzdFJlc3VsdCB9IDogbnVsbCxcbiAgICAgIGFjdGl2ZUNvbmNlcHRJZDogdGhpcy5hY3RpdmVDb25jZXB0SWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcm9sZTogJ0VwaWRhdXJ1cyBEcmFtYXR1cmcgJiBBcmNoaXRlY3QnLFxuICAgICAgICBjbGFyaXR5UGN0OiB0aGlzLmxhc3RSZXN1bHQgPyB0aGlzLmxhc3RSZXN1bHQuY2xhcml0eVBjdCA6IDAsXG4gICAgICAgIHNwZWN0YXRvcnNIZWFyaW5nOiB0aGlzLmxhc3RSZXN1bHQgPyB0aGlzLmxhc3RSZXN1bHQuc3BlY3RhdG9yc0hlYXJpbmcgOiAwXG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBwbGFjZUZpcnN0Um93KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZpcnN0Um93UGxhY2VkKSByZXR1cm47XG4gICAgdGhpcy5maXJzdFJvd1BsYWNlZCA9IHRydWU7XG4gICAgdGhpcy5hdWRpby5wbGF5U3RvbmUoKTtcbiAgICB0aGlzLnNjb3JlICs9IDEwMDtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1NjZW5lQW5kSHVkKCk7XG4gICAgdGhpcy5zaG93VG9hc3QoJ0xpbWVzdG9uZSB0aWVycyBwbGFjZWQhIE5vdyB0ZXN0IGEgd2hpc3BlcmVkIGxpbmUgZnJvbSB0aGUgb3JjaGVzdHJhLicsICdnb29kJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0QWNvdXN0aWNzKHBhcnRpYWw6IFBhcnRpYWw8QWNvdXN0aWNQYXJhbXM+KTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBwYXJ0aWFsLnNsb3BlRGVnID09PSAnbnVtYmVyJykgdGhpcy5wYXJhbXMuc2xvcGVEZWcgPSBwYXJ0aWFsLnNsb3BlRGVnO1xuICAgIGlmICh0eXBlb2YgcGFydGlhbC5zdGVwSGVpZ2h0Q20gPT09ICdudW1iZXInKSB0aGlzLnBhcmFtcy5zdGVwSGVpZ2h0Q20gPSBwYXJ0aWFsLnN0ZXBIZWlnaHRDbTtcbiAgICBpZiAodHlwZW9mIHBhcnRpYWwucm93U3BhY2luZ0NtID09PSAnbnVtYmVyJykgdGhpcy5wYXJhbXMucm93U3BhY2luZ0NtID0gcGFydGlhbC5yb3dTcGFjaW5nQ207XG4gICAgdGhpcy5zeW5jU2xpZGVyc0Zyb21QYXJhbXMoKTtcbiAgICB0aGlzLnN5bmNTY2VuZUFuZEh1ZCgpO1xuICB9XG5cbiAgcHVibGljIHRlc3RXaGlzcGVyKCk6IEFjb3VzdGljUmVzdWx0IHtcbiAgICBjb25zdCBhY3QgPSBBQ1RTW3RoaXMuYWN0SW5kZXhdO1xuICAgIGNvbnN0IHJlc3VsdCA9IGV2YWx1YXRlQWNvdXN0aWNzKHRoaXMucGFyYW1zLCBhY3QsIHRoaXMuZmlyc3RSb3dQbGFjZWQpO1xuICAgIHRoaXMubGFzdFJlc3VsdCA9IHJlc3VsdDtcblxuICAgIHRoaXMuYXVkaW8ucGxheVdoaXNwZXIoKTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJTb3VuZFdhdmUoXG4gICAgICByZXN1bHQsXG4gICAgICByZXN1bHQuaXNTdWNjZXNzXG4gICAgICAgID8gJ1wiSGVhciBtZSwgY2l0aXplbnMgb2YgRXBpZGF1cnVzLi4uXCInXG4gICAgICAgIDogJ1wiSGVhciBtZVx1MjAxNFttdWZmbGVkIGVjaG9dLi4uXCInXG4gICAgKTtcblxuICAgIGlmIChyZXN1bHQuaXNTdWNjZXNzKSB7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB0aGlzLmF1ZGlvLnBsYXlBcHBsYXVzZSgpLCAyMjApO1xuICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgIGAke3Jlc3VsdC5jbGFyaXR5UGN0fSUgQ2xhcml0eSEgJHtyZXN1bHQuc3BlY3RhdG9yc0hlYXJpbmcudG9Mb2NhbGVTdHJpbmcoKX0gc3BlY3RhdG9ycyBoZWFyIHRoZSB3aGlzcGVyIGNsZWFubHkuYCxcbiAgICAgICAgJ2dvb2QnXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB0aGlzLmF1ZGlvLnBsYXlCYWRFY2hvKCksIDE4MCk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgRGlzc29uYW50IEVjaG9lcyAoJHtyZXN1bHQuY2xhcml0eVBjdH0lKTogJHtyZXN1bHQuZGlhZ25vc2lzfWAsICdiYWQnKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgIHRoaXMucXVldWVDb25jZXB0KCdhY291c3RpY3MnKTtcbiAgICAgIHRoaXMuZmx1c2hDb25jZXB0UXVldWUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAzICYmIHJlc3VsdC5pc1N1Y2Nlc3MpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gJ2RvbmUnO1xuICAgICAgdGhpcy5zY29yZSArPSAyMDA7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnY2hvcnVzJyk7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdChhY3QuY29uY2VwdElkKTtcbiAgICAgIHRoaXMuZmx1c2hDb25jZXB0UXVldWUoKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNTY2VuZUFuZEh1ZCgpO1xuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc01vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuY2xvc2VDb25jZXB0TW9kYWwoKTtcbiAgICB0aGlzLnN0YWdlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdzY2VuZS1yZWFkeScsICgpID0+IHtcbiAgICAgIHRoaXMuc3luY1NjZW5lQW5kSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbigncmVxdWVzdC1wbGFjZS1maXJzdC1yb3cnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnBsYWNlRmlyc3RSb3coKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0b3JpYWxBY3Rpb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaSgpO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICAgIHRoaXMucGxhY2VGaXJzdFJvdygpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgICB0aGlzLnRlc3RXaGlzcGVyKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAzKSB7XG4gICAgICAgIC8vIEhlbHBmdWwgcXVpY2staGludCBudWRnZSB0b3dhcmQgRXBpZGF1cnVzIHN3ZWV0IHNwb3RcbiAgICAgICAgdGhpcy5zZXRBY291c3RpY3MoeyBzbG9wZURlZzogMjYsIHN0ZXBIZWlnaHRDbTogMzgsIHJvd1NwYWNpbmdDbTogODAgfSk7XG4gICAgICAgIHRoaXMudGVzdFdoaXNwZXIoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IG9uU2xpZGVyQ2hhbmdlID0gKCkgPT4ge1xuICAgICAgdGhpcy5wYXJhbXMuc2xvcGVEZWcgPSBOdW1iZXIodGhpcy5zbGlkZXJTbG9wZS52YWx1ZSk7XG4gICAgICB0aGlzLnBhcmFtcy5zdGVwSGVpZ2h0Q20gPSBOdW1iZXIodGhpcy5zbGlkZXJIZWlnaHQudmFsdWUpO1xuICAgICAgdGhpcy5wYXJhbXMucm93U3BhY2luZ0NtID0gTnVtYmVyKHRoaXMuc2xpZGVyU3BhY2luZy52YWx1ZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdG9uZSgpO1xuICAgICAgdGhpcy5zeW5jU2xpZGVyc0Zyb21QYXJhbXMoKTtcbiAgICAgIHRoaXMuc3luY1NjZW5lQW5kSHVkKCk7XG4gICAgfTtcblxuICAgIHRoaXMuc2xpZGVyU2xvcGUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBvblNsaWRlckNoYW5nZSk7XG4gICAgdGhpcy5zbGlkZXJIZWlnaHQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBvblNsaWRlckNoYW5nZSk7XG4gICAgdGhpcy5zbGlkZXJTcGFjaW5nLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0Jywgb25TbGlkZXJDaGFuZ2UpO1xuXG4gICAgdGhpcy5idG5UZXN0V2hpc3Blci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudGVzdFdoaXNwZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhZ2VTY2VuZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpKCk7XG4gICAgICB0aGlzLm9wZW5TdGFnZU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbmNlcHRDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpKCk7XG4gICAgICB0aGlzLmNsb3NlQ29uY2VwdE1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN0YWdlQ2FuY2VsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWkoKTtcbiAgICAgIHRoaXMuc3RhZ2VNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhZ2VQZXJmb3JtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wZXJmb3JtU3RhZ2VkU2NlbmUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaSgpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWkoKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWkoKTtcbiAgICAgIHRoaXMucmVzZXRHYW1lKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VWkoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY1NjZW5lQW5kSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmZpbmFsZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gJ2RvbmUnO1xuICAgIHRoaXMuZmlyc3RSb3dQbGFjZWQgPSB0cnVlO1xuICAgIHRoaXMuYWN0SW5kZXggPSAwO1xuICAgIHRoaXMuYWN0c0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5wYXJhbXMgPSB7IC4uLkFDVFNbMF0uaW5pdGlhbFBhcmFtcyB9O1xuICAgIHRoaXMubGFzdFJlc3VsdCA9IG51bGw7XG4gICAgdGhpcy5zeW5jU2xpZGVyc0Zyb21QYXJhbXMoKTtcbiAgICB0aGlzLnN5bmNTY2VuZUFuZEh1ZCgpO1xuICAgIHRoaXMuc2hvd1RvYXN0KCdOZXcgZmVzdGl2YWwgYmVndW4hIFR1bmUgQWN0IEkgYWNvdXN0aWNzIGFuZCBzdGFnZSBBcmNob24gTHlrb3NcdTIwMTlzIHRyYWdlZHkuJywgJ2dvb2QnKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblN0YWdlTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0ID0gQUNUU1t0aGlzLmFjdEluZGV4XTtcbiAgICBjb25zdCBjaGVjayA9IGV2YWx1YXRlQWNvdXN0aWNzKHRoaXMucGFyYW1zLCBhY3QsIHRoaXMuZmlyc3RSb3dQbGFjZWQpO1xuICAgIHRoaXMubGFzdFJlc3VsdCA9IGNoZWNrO1xuICAgIHRoaXMuc3luY1NjZW5lQW5kSHVkKCk7XG5cbiAgICBpZiAoIXRoaXMuZmlyc3RSb3dQbGFjZWQpIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdQbGFjZSB0aGUgbGltZXN0b25lIHRpZXJzIGZpcnN0IGJlZm9yZSBzdGFnaW5nIHRoZSBzY2VuZSEnLCAnYmFkJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCFjaGVjay5pc1N1Y2Nlc3MpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJhZEVjaG8oKTtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlclNvdW5kV2F2ZShjaGVjaywgJ1wiW0VjaG9lcyBkcm93biB0aGUgc3RhZ2UuLi5dXCInKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgTmVlZCAke2FjdC5taW5DbGFyaXR5UGN0fSUgQ2xhcml0eSB0byBzdGFnZSAke2FjdC5zaG9ydExhYmVsfSAoY3VycmVudGx5ICR7Y2hlY2suY2xhcml0eVBjdH0lKS4gJHtjaGVjay5kaWFnbm9zaXN9YCxcbiAgICAgICAgJ2JhZCdcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRW5zdXJlIHRoZSBwbGF5ZXIgaGFzIHNlZW4gdGhpcyBBY3QncyBBcmlzdG90ZWxpYW4gdGVybSBjYXJkXG4gICAgaWYgKCF0aGlzLnNob3duQ29uY2VwdHMuaGFzKGFjdC5jb25jZXB0SWQpKSB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdChhY3QuY29uY2VwdElkKTtcbiAgICAgIHRoaXMuZmx1c2hDb25jZXB0UXVldWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNlbGVjdGVkQ2hvaWNlID0gbnVsbDtcbiAgICB0aGlzLmJ0blN0YWdlUGVyZm9ybS5kaXNhYmxlZCA9IHRydWU7XG4gICAgdGhpcy5zdGFnZUZlZWRiYWNrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3RhZ2VNYXNrLnNyYyA9IGBhc3NldHMvc3ByaXRlcy9tYXNrXyR7YWN0Lm1hc2tJbmRleH0ucG5nYDtcbiAgICB0aGlzLnN0YWdlQWN0VGFnLnRleHRDb250ZW50ID0gYWN0LnNob3J0TGFiZWw7XG4gICAgdGhpcy5zdGFnZVRpdGxlLnRleHRDb250ZW50ID0gYWN0LnRpdGxlO1xuICAgIHRoaXMuc3RhZ2VDaG9ydXNRdW90ZS50ZXh0Q29udGVudCA9IGFjdC5jaG9ydXNQcm9tcHQ7XG5cbiAgICB0aGlzLnN0YWdlQ2hvaWNlcy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGNob2ljZSBvZiBhY3QuY2hvaWNlcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2UtYnRuJztcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2hvaWNlLWxhYmVsXCI+JHtjaG9pY2UubGFiZWx9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS1saW5lXCI+JHtjaG9pY2UubGluZX08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaSgpO1xuICAgICAgICB0aGlzLnNlbGVjdERpYWxvZ3VlQ2hvaWNlKGNob2ljZSwgYnRuKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zdGFnZUNob2ljZXMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YWdlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdERpYWxvZ3VlQ2hvaWNlKGNob2ljZTogRGlhbG9ndWVDaG9pY2UsIGJ1dHRvbkVsOiBIVE1MQnV0dG9uRWxlbWVudCk6IHZvaWQge1xuICAgIGNvbnN0IGFsbEJ0bnMgPSB0aGlzLnN0YWdlQ2hvaWNlcy5xdWVyeVNlbGVjdG9yQWxsKCcuY2hvaWNlLWJ0bicpO1xuICAgIGFsbEJ0bnMuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZC1nb29kJywgJ3NlbGVjdGVkLXdhcm4nKSk7XG5cbiAgICB0aGlzLnN0YWdlRmVlZGJhY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ2dvb2QnLCAnd2FybicpO1xuICAgIHRoaXMuc3RhZ2VGZWVkYmFjay50ZXh0Q29udGVudCA9IGNob2ljZS5mZWVkYmFjaztcblxuICAgIGlmIChjaG9pY2UuaXNDYW5vbmljYWwpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDaG9pY2UgPSBjaG9pY2U7XG4gICAgICBidXR0b25FbC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZC1nb29kJyk7XG4gICAgICB0aGlzLnN0YWdlRmVlZGJhY2suY2xhc3NMaXN0LmFkZCgnZ29vZCcpO1xuICAgICAgdGhpcy5idG5TdGFnZVBlcmZvcm0uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZWxlY3RlZENob2ljZSA9IG51bGw7XG4gICAgICBidXR0b25FbC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZC13YXJuJyk7XG4gICAgICB0aGlzLnN0YWdlRmVlZGJhY2suY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgICAgdGhpcy5idG5TdGFnZVBlcmZvcm0uZGlzYWJsZWQgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyZm9ybVN0YWdlZFNjZW5lKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zZWxlY3RlZENob2ljZSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdCA9IEFDVFNbdGhpcy5hY3RJbmRleF07XG4gICAgY29uc3QgcmVzdWx0ID0gZXZhbHVhdGVBY291c3RpY3ModGhpcy5wYXJhbXMsIGFjdCwgdGhpcy5maXJzdFJvd1BsYWNlZCk7XG4gICAgdGhpcy5sYXN0UmVzdWx0ID0gcmVzdWx0O1xuICAgIHRoaXMuc3RhZ2VNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIHRoaXMuc2NvcmUgKz0gMzAwICsgcmVzdWx0LmNsYXJpdHlQY3QgKiAzO1xuICAgIHRoaXMuYWN0c0NvbXBsZXRlZCArPSAxO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5RmFuZmFyZSgpO1xuICAgIHRoaXMuc2NlbmUudHJpZ2dlclNvdW5kV2F2ZShyZXN1bHQsIHRoaXMuc2VsZWN0ZWRDaG9pY2UubGluZSk7XG4gICAgdGhpcy5zaG93VG9hc3QoYWN0LnN1Y2Nlc3NCYW5uZXIsICdnb29kJyk7XG5cbiAgICBpZiAodGhpcy5hY3RJbmRleCA8IEFDVFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5hY3RJbmRleCArPSAxO1xuICAgICAgY29uc3QgbmV4dEFjdCA9IEFDVFNbdGhpcy5hY3RJbmRleF07XG4gICAgICB0aGlzLnBhcmFtcyA9IHsgLi4ubmV4dEFjdC5pbml0aWFsUGFyYW1zIH07XG4gICAgICB0aGlzLmxhc3RSZXN1bHQgPSBudWxsO1xuICAgICAgdGhpcy5zeW5jU2xpZGVyc0Zyb21QYXJhbXMoKTtcbiAgICAgIHRoaXMuc3luY1NjZW5lQW5kSHVkKCk7XG5cbiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQobmV4dEFjdC5jb25jZXB0SWQpO1xuICAgICAgICB0aGlzLmZsdXNoQ29uY2VwdFF1ZXVlKCk7XG4gICAgICB9LCAxNTAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zeW5jU2NlbmVBbmRIdWQoKTtcbiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdGhpcy5maW5hbGVTdW1tYXJ5LmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8cD5CcmF2bywgTWFzdGVyIERyYW1hdHVyZyEgWW91IHR1bmVkIHRoZSBzdGVwcGVkIGxpbWVzdG9uZSByb3dzIG9mIEVwaWRhdXJ1cyBzbyBhbGwgPHN0cm9uZz4xNCwwMDAgc3BlY3RhdG9yczwvc3Ryb25nPiBoZWFyZCBldmVyeSB3aGlzcGVyZWQgdHJ1dGhcdTIwMTRhbmQgZ3VpZGVkIEFyY2hvbiBMeWtvcyB0aHJvdWdoIGFsbCB0aHJlZSBwaWxsYXJzIG9mIEFyaXN0b3RsZVx1MjAxOXMgdHJhZ2ljIGFyYzo8L3A+XG4gICAgICAgICAgPHA+PHN0cm9uZz5BY3QgSSAoSGFtYXJ0aWEpPC9zdHJvbmc+IFx1MjE5MiA8c3Ryb25nPkFjdCBJSSAoQW5hZ25vcmlzaXMpPC9zdHJvbmc+IFx1MjE5MiA8c3Ryb25nPkFjdCBJSUkgKENhdGhhcnNpcyk8L3N0cm9uZz48L3A+XG4gICAgICAgICAgPHA+RmluYWwgTWFzdGVyeSBTY29yZTogPHN0cm9uZz4ke3RoaXMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX08L3N0cm9uZz48L3A+XG4gICAgICAgIGA7XG4gICAgICAgIHRoaXMuZmluYWxlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9LCAxNjAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHF1ZXVlQ29uY2VwdChpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2hvd25Db25jZXB0cy5oYXMoaWQpIHx8IHRoaXMucGVuZGluZ0NvbmNlcHRRdWV1ZS5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLnBlbmRpbmdDb25jZXB0UXVldWUucHVzaChpZCk7XG4gIH1cblxuICBwcml2YXRlIGZsdXNoQ29uY2VwdFF1ZXVlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHRJZCB8fCB0aGlzLnBlbmRpbmdDb25jZXB0UXVldWUubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgbmV4dElkID0gdGhpcy5wZW5kaW5nQ29uY2VwdFF1ZXVlLnNoaWZ0KCkhO1xuICAgIGNvbnN0IGNhcmQ6IENvbmNlcHRDYXJkIHwgdW5kZWZpbmVkID0gQ09OQ0VQVF9DQVJEU1tuZXh0SWRdO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zaG93bkNvbmNlcHRzLmFkZChuZXh0SWQpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbmV4dElkO1xuXG4gICAgdGhpcy5jb25jZXB0TWFzay5zcmMgPSBgYXNzZXRzL3Nwcml0ZXMvbWFza18ke2NhcmQubWFza0luZGV4fS5wbmdgO1xuICAgIHRoaXMuY29uY2VwdFRhZy50ZXh0Q29udGVudCA9IGNhcmQudGFnO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRQcm9ub3VuY2UudGV4dENvbnRlbnQgPSBjYXJkLnByb251bmNpYXRpb247XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGNhcmQuc3VtbWFyeTtcbiAgICB0aGlzLmNvbmNlcHRSZWFsV29ybGQuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtjYXJkLnJlYWxXb3JsZFRpdGxlfTwvc3Ryb25nPiR7Y2FyZC5yZWFsV29ybGRCb2R5fWA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlQ29uY2VwdE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbnVsbDtcbiAgICBpZiAodGhpcy5wZW5kaW5nQ29uY2VwdFF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuZmx1c2hDb25jZXB0UXVldWUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBHTE9TU0FSWV9PUkRFUikge1xuICAgICAgY29uc3QgYyA9IENPTkNFUFRfQ0FSRFNbaWRdO1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGg0PiR7Yy50aXRsZX0gPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTJweDtjb2xvcjojNmM3NTg1O2ZvbnQtZmFtaWx5OlZhcmVsYVJvdW5kLHNhbnMtc2VyaWZcIj4oJHtjLnByb251bmNpYXRpb259KTwvc3Bhbj48L2g0PlxuICAgICAgICA8cD4ke2Muc3VtbWFyeX08L3A+XG4gICAgICBgO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNTbGlkZXJzRnJvbVBhcmFtcygpOiB2b2lkIHtcbiAgICB0aGlzLnNsaWRlclNsb3BlLnZhbHVlID0gU3RyaW5nKHRoaXMucGFyYW1zLnNsb3BlRGVnKTtcbiAgICB0aGlzLnNsaWRlckhlaWdodC52YWx1ZSA9IFN0cmluZyh0aGlzLnBhcmFtcy5zdGVwSGVpZ2h0Q20pO1xuICAgIHRoaXMuc2xpZGVyU3BhY2luZy52YWx1ZSA9IFN0cmluZyh0aGlzLnBhcmFtcy5yb3dTcGFjaW5nQ20pO1xuXG4gICAgdGhpcy52YWxTbG9wZS50ZXh0Q29udGVudCA9IGAke3RoaXMucGFyYW1zLnNsb3BlRGVnfVx1MDBCMGA7XG4gICAgdGhpcy52YWxIZWlnaHQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnBhcmFtcy5zdGVwSGVpZ2h0Q219IGNtYDtcbiAgICB0aGlzLnZhbFNwYWNpbmcudGV4dENvbnRlbnQgPSBgJHt0aGlzLnBhcmFtcy5yb3dTcGFjaW5nQ219IGNtYDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1NjZW5lQW5kSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdCA9IEFDVFNbdGhpcy5hY3RJbmRleF07XG4gICAgY29uc3QgcHJldmlldyA9IHRoaXMubGFzdFJlc3VsdCA/PyBldmFsdWF0ZUFjb3VzdGljcyh0aGlzLnBhcmFtcywgYWN0LCB0aGlzLmZpcnN0Um93UGxhY2VkKTtcblxuICAgIGNvbnN0IGlzVGl0bGUgPSB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnNjZW5lLnNldEFjb3VzdGljU3RhdGUoXG4gICAgICBpc1RpdGxlID8geyBzbG9wZURlZzogMjcsIHN0ZXBIZWlnaHRDbTogMzksIHJvd1NwYWNpbmdDbTogODEgfSA6IHRoaXMucGFyYW1zLFxuICAgICAgaXNUaXRsZSA/IHRydWUgOiB0aGlzLmZpcnN0Um93UGxhY2VkLFxuICAgICAgdGhpcy5sYXN0UmVzdWx0LFxuICAgICAgYWN0Lm1hc2tJbmRleCxcbiAgICAgICFpc1RpdGxlXG4gICAgKTtcblxuICAgIHRoaXMuaHVkQWN0LnRleHRDb250ZW50ID0gdGhpcy50dXRvcmlhbFN0ZXAgIT09ICdkb25lJyA/ICdHdWlkZWQgVHV0b3JpYWwnIDogYWN0LnNob3J0TGFiZWw7XG5cbiAgICBjb25zdCBzaG93bkNsYXJpdHkgPSB0aGlzLmZpcnN0Um93UGxhY2VkID8gcHJldmlldy5jbGFyaXR5UGN0IDogMDtcbiAgICB0aGlzLmh1ZENsYXJpdHkudGV4dENvbnRlbnQgPSB0aGlzLmZpcnN0Um93UGxhY2VkID8gYCR7c2hvd25DbGFyaXR5fSVgIDogJy0tJSc7XG4gICAgdGhpcy5odWRDbGFyaXR5LmNsYXNzTmFtZSA9IGBodWQtdmFsdWUgJHtcbiAgICAgIHNob3duQ2xhcml0eSA+PSBhY3QubWluQ2xhcml0eVBjdCA/ICdnb29kJyA6IHNob3duQ2xhcml0eSA+PSA1NSA/ICd3YXJuJyA6ICdiYWQnXG4gICAgfWA7XG4gICAgdGhpcy5odWRDbGFyaXR5QmFyLnN0eWxlLndpZHRoID0gYCR7c2hvd25DbGFyaXR5fSVgO1xuXG4gICAgY29uc3QgbGlzdGVuZXJzID0gdGhpcy5maXJzdFJvd1BsYWNlZCA/IHByZXZpZXcuc3BlY3RhdG9yc0hlYXJpbmcgOiAwO1xuICAgIHRoaXMuaHVkU3BlY3RhdG9ycy50ZXh0Q29udGVudCA9IGAke2xpc3RlbmVycy50b0xvY2FsZVN0cmluZygpfSAvIDE0LDAwMGA7XG5cbiAgICAvLyBVcGRhdGUgaW50ZXJhY3RpdmUgdHV0b3JpYWwgYmFubmVyICYgb2JqZWN0aXZlIGd1aWRhbmNlXG4gICAgY29uc3QgdmVyYiA9IHRoaXMuaXNUb3VjaERldmljZSA/ICdUYXAnIDogJ0NsaWNrJztcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFkZ2UudGV4dENvbnRlbnQgPSAnU3RlcCAxIG9mIDMnO1xuICAgICAgdGhpcy50dXRvcmlhbFRleHQuaW5uZXJIVE1MID0gYDxzdHJvbmc+QnVpbGQgdGhlIEFtcGhpdGhlYXRlcjo8L3N0cm9uZz4gJHt2ZXJifSB0aGUgZ2xvd2luZyBsaW1lc3RvbmUgb3V0bGluZSBvbiB0aGUgaGlsbCAob3IgcHJlc3MgPGVtPlBsYWNlIFJvdzwvZW0+KSB0byBjYXJ2ZSB0aGUgZmlyc3Qgc3RlcHBlZCB0aWVycy5gO1xuICAgICAgdGhpcy5idG5UdXRvcmlhbEFjdGlvbi50ZXh0Q29udGVudCA9ICdQbGFjZSBSb3cnO1xuICAgICAgdGhpcy5idG5UdXRvcmlhbEFjdGlvbi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50dXRvcmlhbEJhZGdlLnRleHRDb250ZW50ID0gJ1N0ZXAgMiBvZiAzJztcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9IGA8c3Ryb25nPlRlc3QgU291bmQgV2F2ZXM6PC9zdHJvbmc+IFByZXNzIDxzdHJvbmc+VGVzdCBXaGlzcGVyPC9zdHJvbmc+IHRvIHNlbmQgYSBzb2Z0IHZvaWNlIGZyb20gdGhlIG9yY2hlc3RyYSBhbmQgd2F0Y2ggdGhlIFdhdmUgT3NjaWxsb3Njb3BlIWA7XG4gICAgICB0aGlzLmJ0blR1dG9yaWFsQWN0aW9uLnRleHRDb250ZW50ID0gJ1Rlc3QgV2hpc3Blcic7XG4gICAgICB0aGlzLmJ0blR1dG9yaWFsQWN0aW9uLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFkZ2UudGV4dENvbnRlbnQgPSAnU3RlcCAzIG9mIDMnO1xuICAgICAgdGhpcy50dXRvcmlhbFRleHQuaW5uZXJIVE1MID0gYDxzdHJvbmc+VHVuZSB0aGUgTGltZXN0b25lOjwvc3Ryb25nPiBBZGp1c3QgdGhlIDMgc2xpZGVycyBiZWxvdyB1bnRpbCByZWQgZWNobyBzcGlrZXMgdHVybiBpbnRvIHNtb290aCBnb2xkZW4tdGVhbCB3YXZlcyAoPHN0cm9uZz5cdTIyNjUgJHthY3QubWluQ2xhcml0eVBjdH0lIENsYXJpdHk8L3N0cm9uZz4pLCB0aGVuIHByZXNzIDxlbT5UZXN0IFdoaXNwZXI8L2VtPi5gO1xuICAgICAgdGhpcy5idG5UdXRvcmlhbEFjdGlvbi50ZXh0Q29udGVudCA9ICdBdXRvLVR1bmUgSGludCc7XG4gICAgICB0aGlzLmJ0blR1dG9yaWFsQWN0aW9uLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50dXRvcmlhbEJhZGdlLnRleHRDb250ZW50ID0gYWN0LnNob3J0TGFiZWw7XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dC5pbm5lckhUTUwgPSBgJHthY3QuYWNvdXN0aWNCcmllZn0gVGhlbiBwcmVzcyA8c3Ryb25nPlN0YWdlIFNjZW5lPC9zdHJvbmc+IGZvciB0aGUgQ2hvcnVzIHZzLiBQcm90YWdvbmlzdCBleGNoYW5nZSFgO1xuICAgICAgdGhpcy5idG5UdXRvcmlhbEFjdGlvbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBFbmFibGUvZGlzYWJsZSBjb250cm9scyBjbGVhbmx5XG4gICAgY29uc3Qgc2xpZGVyc0Rpc2FibGVkID0gIXRoaXMuZmlyc3RSb3dQbGFjZWQ7XG4gICAgdGhpcy5zbGlkZXJTbG9wZS5kaXNhYmxlZCA9IHNsaWRlcnNEaXNhYmxlZDtcbiAgICB0aGlzLnNsaWRlckhlaWdodC5kaXNhYmxlZCA9IHNsaWRlcnNEaXNhYmxlZDtcbiAgICB0aGlzLnNsaWRlclNwYWNpbmcuZGlzYWJsZWQgPSBzbGlkZXJzRGlzYWJsZWQ7XG4gICAgdGhpcy5idG5UZXN0V2hpc3Blci5kaXNhYmxlZCA9ICF0aGlzLmZpcnN0Um93UGxhY2VkO1xuICAgIHRoaXMuYnRuU3RhZ2VTY2VuZS5kaXNhYmxlZCA9IHRoaXMudHV0b3JpYWxTdGVwICE9PSAnZG9uZSc7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTb3VuZCBPZmYnIDogJ1NvdW5kIE9uJztcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywga2luZDogJ2dvb2QnIHwgJ2JhZCcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXR1c1RvYXN0LnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnN0YXR1c1RvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICd0b2FzdC1nb29kJywgJ3RvYXN0LWJhZCcpO1xuICAgIHRoaXMuc3RhdHVzVG9hc3QuY2xhc3NMaXN0LmFkZChraW5kID09PSAnZ29vZCcgPyAndG9hc3QtZ29vZCcgOiAndG9hc3QtYmFkJyk7XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuc3RhdHVzVG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRvYXN0VGltZW91dCA9IG51bGw7XG4gICAgfSwgMzYwMCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FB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YUFBRyxlQUFlO0FBQUEsUUFDcEIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFFRCxVQUFNLE1BQU0sSUFBSSxjQUFjLE9BQU8sS0FBSztBQUUxQyxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU8sSUFBSSxZQUFZO0FBQUEsTUFDekI7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxlQUFlLE9BQU87QUFBQSxNQUM5QjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGFBQUssTUFBTSxNQUFNLG1CQUFtQjtBQUFBLE1BQ3RDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxNQUFNLE9BQU8sbUJBQW1CO0FBQUEsTUFDdkM7QUFBQSxNQUNBLGdCQUFnQjtBQUNkLFlBQUksY0FBYztBQUFBLE1BQ3BCO0FBQUEsTUFDQSxhQUFhLFNBQVM7QUFDcEIsWUFBSSxhQUFhLE9BQU87QUFBQSxNQUMxQjtBQUFBLE1BQ0EsY0FBYztBQUNaLGVBQU8sSUFBSSxZQUFZO0FBQUEsTUFDekI7QUFBQSxNQUNBLGVBQWU7QUFDYixZQUFJLGFBQWE7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
