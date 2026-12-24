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

  // ../tmp/pf-build-phaser-shim-cER5i0/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-cER5i0/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var MAP_W = 2048;
  var MAP_H = 1024;
  var MapScene = class extends import_phaser.default.Scene {
    sim;
    mapImg;
    routeGraphics;
    cityNodes = /* @__PURE__ */ new Map();
    routeBadges = /* @__PURE__ */ new Map();
    caravanSprites = /* @__PURE__ */ new Map();
    escortSprites = /* @__PURE__ */ new Map();
    banditSprites = /* @__PURE__ */ new Map();
    animOrigins = /* @__PURE__ */ new Map();
    isDragging = false;
    dragMoved = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartX = 0;
    camStartY = 0;
    pulseClock = 0;
    boundResize;
    boundSkirmish;
    boundDelivered;
    constructor() {
      super({ key: "MapScene" });
    }
    bindSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("imperial_map", "assets/backgrounds/imperial_map.png");
      this.load.image("city_ottoman", "assets/sprites/city_ottoman.png");
      this.load.image("city_safavid", "assets/sprites/city_safavid.png");
      this.load.image("city_mughal", "assets/sprites/city_mughal.png");
      this.load.image("wonder_mosque", "assets/sprites/wonder_mosque.png");
      this.load.image("wonder_caravanserai", "assets/sprites/wonder_caravanserai.png");
      this.load.image("wonder_garden", "assets/sprites/wonder_garden.png");
      this.load.image("caravan_idle", "assets/caravan_idle.png");
      this.load.image("musketeer_idle", "assets/musketeer_idle.png");
      this.load.image("bandit_idle", "assets/bandit_idle.png");
      const anims = ["caravan_walk", "musketeer_walk", "musketeer_fire", "bandit_walk"];
      for (const anim of anims) {
        this.load.pack(`${anim}_pack`, `assets/${anim}/pack.json`);
      }
      this.load.on("loaderror", () => {
      });
    }
    create() {
      this.isDragging = false;
      this.dragMoved = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.camStartX = 0;
      this.camStartY = 0;
      this.pulseClock = 0;
      this.cityNodes.clear();
      this.routeBadges.clear();
      this.caravanSprites.clear();
      this.escortSprites.clear();
      this.banditSprites.clear();
      this.animOrigins.clear();
      for (const anim of ["caravan_walk", "musketeer_walk", "musketeer_fire", "bandit_walk"]) {
        const data = this.cache.json.get(`${anim}__anims`);
        if (data?.origin && Array.isArray(data.origin) && data.origin.length === 2) {
          this.animOrigins.set(anim, [data.origin[0], data.origin[1]]);
        } else {
          this.animOrigins.set(anim, [0.5, 0.92]);
        }
      }
      this.cameras.main.setBounds(0, 0, MAP_W, MAP_H);
      this.cameras.main.setBackgroundColor("#0c1a33");
      this.mapImg = this.add.image(MAP_W / 2, MAP_H / 2, "imperial_map").setDepth(0);
      this.routeGraphics = this.add.graphics().setDepth(4);
      this.createCities();
      this.createRouteBadges();
      this.setupCameraInput();
      this.boundResize = () => this.fitCameraToViewport();
      this.scale.on("resize", this.boundResize);
      this.fitCameraToViewport();
      this.boundDelivered = (_routeId, provinceId, gold) => {
        const p = this.sim.provinces.find((x) => x.id === provinceId);
        if (p) {
          this.spawnFloatingText(p.nx * MAP_W, p.ny * MAP_H - 64, `+${gold}g`, "#f6d67a");
        }
      };
      this.boundSkirmish = (routeId, repelled, goldLost) => {
        const r = this.sim.routes.find((x) => x.id === routeId);
        if (!r) return;
        const pt = this.getRoutePoint(r, 0.5);
        this.spawnSkirmishFlash(pt.x, pt.y, repelled);
        this.spawnFloatingText(
          pt.x,
          pt.y - 46,
          repelled ? "Ambush Repelled!" : `-${goldLost}g Raided!`,
          repelled ? "#7ee3b8" : "#ff8c98"
        );
      };
      this.sim.on("caravanDelivered", this.boundDelivered);
      this.sim.on("skirmish", this.boundSkirmish);
      this.events.once("shutdown", () => {
        if (this.boundResize) this.scale.off("resize", this.boundResize);
        if (this.boundDelivered) this.sim.off("caravanDelivered", this.boundDelivered);
        if (this.boundSkirmish) this.sim.off("skirmish", this.boundSkirmish);
      });
    }
    fitCameraToViewport() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const zoomX = vw / MAP_W;
      const zoomY = vh / MAP_H;
      const isPortrait = vh > vw;
      const zoom = isPortrait ? Math.max(zoomY * 0.92, 0.56) : Math.max(zoomX, zoomY);
      cam.setZoom(zoom);
      cam.centerOn(MAP_W * 0.54, MAP_H * 0.49);
    }
    setupCameraInput() {
      this.input.on("pointerdown", (pointer) => {
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging || !pointer.isDown) return;
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.dragMoved = true;
        }
        if (this.dragMoved) {
          const cam = this.cameras.main;
          cam.scrollX = this.camStartX - dx / cam.zoom;
          cam.scrollY = this.camStartY - dy / cam.zoom;
        }
      });
      this.input.on("pointerup", () => {
        this.isDragging = false;
      });
      this.input.on(
        "wheel",
        (_p, _go, _dx, deltaY) => {
          const cam = this.cameras.main;
          const minZoom = Math.min(this.scale.width / MAP_W, this.scale.height / MAP_H);
          const nextZoom = import_phaser.default.Math.Clamp(cam.zoom - deltaY * 7e-4, Math.max(0.45, minZoom), 1.45);
          cam.setZoom(nextZoom);
        }
      );
    }
    createCities() {
      for (const p of this.sim.provinces) {
        const cx = p.nx * MAP_W;
        const cy = p.ny * MAP_H;
        const container = this.add.container(cx, cy).setDepth(12);
        const ring = this.add.graphics();
        const sprite = this.add.image(0, -4, p.spriteKey).setScale(0.48);
        const wonderIcon = this.add.image(56, -42, "wonder_mosque").setScale(0.28).setVisible(false);
        const plate = this.add.graphics();
        const nameText = this.add.text(0, 56, p.name, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "18px",
          fontStyle: "bold",
          color: "#f6ebd4",
          stroke: "#0c1a33",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5);
        const alertText = this.add.text(0, -68, "TAX REVOLT!", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#ffdfe2",
          backgroundColor: "#9e2a38",
          padding: { x: 8, y: 3 }
        }).setOrigin(0.5, 0.5).setVisible(false);
        const pw = nameText.width + 20;
        plate.fillStyle(1321035, 0.92);
        plate.lineStyle(2, 14263361, 0.9);
        plate.fillRoundedRect(-pw / 2, 42, pw, 28, 7);
        plate.strokeRoundedRect(-pw / 2, 42, pw, 28, 7);
        container.add([ring, sprite, wonderIcon, plate, nameText, alertText]);
        sprite.setInteractive({ useHandCursor: true });
        sprite.on("pointerup", () => {
          if (this.dragMoved || this.sim.screen !== "playing") return;
          this.sim.selectProvince(p.id);
        });
        this.cityNodes.set(p.id, {
          container,
          sprite,
          ring,
          wonderIcon,
          plate,
          nameText,
          alertText
        });
      }
    }
    createRouteBadges() {
      for (const r of this.sim.routes) {
        const pt = this.getRoutePoint(r, 0.5);
        const container = this.add.container(pt.x, pt.y).setDepth(15);
        const bg = this.add.graphics();
        const label = this.add.text(0, 0, "Road", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#f6ebd4"
        }).setOrigin(0.5, 0.5);
        container.add([bg, label]);
        const hitZone = this.add.zone(0, 0, 118, 34).setInteractive({ useHandCursor: true });
        hitZone.on("pointerup", () => {
          if (this.dragMoved || this.sim.screen !== "playing") return;
          this.sim.selectRoute(r.id);
        });
        container.add(hitZone);
        this.routeBadges.set(r.id, { container, bg, label });
      }
    }
    getProvincePos(id) {
      const p = this.sim.provinces.find((x) => x.id === id);
      if (!p) return { x: MAP_W / 2, y: MAP_H / 2 };
      return { x: p.nx * MAP_W, y: p.ny * MAP_H };
    }
    getRoutePoint(r, t) {
      const a = this.getProvincePos(r.fromId);
      const b = this.getProvincePos(r.toId);
      const ctrl = r.useMountainPass ? r.mountainCtrl : r.lowlandCtrl;
      const cx = ctrl.nx * MAP_W;
      const cy = ctrl.ny * MAP_H;
      const u = 1 - t;
      const x = u * u * a.x + 2 * u * t * cx + t * t * b.x;
      const y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
      const dx = 2 * u * (cx - a.x) + 2 * t * (b.x - cx);
      const dy = 2 * u * (cy - a.y) + 2 * t * (b.y - cy);
      return { x, y, dx, dy };
    }
    spawnFloatingText(x, y, text, color) {
      const txt = this.add.text(x, y, text, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color,
        stroke: "#0c1a33",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(40);
      this.tweens.add({
        targets: txt,
        y: y - 44,
        alpha: 0,
        duration: 1350,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    spawnSkirmishFlash(x, y, repelled) {
      const ring = this.add.circle(x, y, 14, repelled ? 3053939 : 13714774, 0.65).setDepth(35);
      this.tweens.add({
        targets: ring,
        scale: 3.4,
        alpha: 0,
        duration: 600,
        ease: "Quad.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    update(_time, delta) {
      const dt = delta / 1e3;
      this.pulseClock += dt;
      this.sim.step(dt);
      this.drawRoutes();
      this.updateCities();
      this.updateRouteBadges();
      this.updateMovingUnits();
    }
    drawRoutes() {
      const g = this.routeGraphics;
      g.clear();
      for (const r of this.sim.routes) {
        const isSelected = this.sim.selectedRouteId === r.id;
        const color = r.useMountainPass ? r.escortAssigned ? 3053939 : 14904143 : r.lowlandBlockaded ? 13714774 : 15911275;
        const width = isSelected ? 6 : 4;
        const steps = 22;
        g.lineStyle(width + 4, 793139, 0.45);
        g.beginPath();
        for (let i = 0; i <= steps; i++) {
          const pt = this.getRoutePoint(r, i / steps);
          if (i === 0) g.moveTo(pt.x, pt.y);
          else g.lineTo(pt.x, pt.y);
        }
        g.strokePath();
        g.lineStyle(width, color, isSelected ? 1 : 0.88);
        for (let i = 0; i < steps; i += 2) {
          const p1 = this.getRoutePoint(r, i / steps);
          const p2 = this.getRoutePoint(r, Math.min(1, (i + 1.25) / steps));
          g.beginPath();
          g.moveTo(p1.x, p1.y);
          g.lineTo(p2.x, p2.y);
          g.strokePath();
        }
      }
    }
    updateCities() {
      const pulse = 0.5 + 0.5 * Math.sin(this.pulseClock * 4.5);
      for (const p of this.sim.provinces) {
        const node = this.cityNodes.get(p.id);
        if (!node) continue;
        node.ring.clear();
        const selected = this.sim.selectedProvinceId === p.id;
        if (selected) {
          node.ring.lineStyle(4, 15911275, 0.95);
          node.ring.strokeCircle(0, -4, 62 + pulse * 5);
        } else if (p.revoltActive) {
          node.ring.lineStyle(4, 13714774, 0.7 + pulse * 0.3);
          node.ring.strokeCircle(0, -4, 60 + pulse * 6);
        } else if (p.unrest > 45) {
          node.ring.lineStyle(3, 14904143, 0.65);
          node.ring.strokeCircle(0, -4, 58);
        }
        node.alertText.setVisible(p.revoltActive);
        if (p.wonderBuilt) {
          if (node.wonderIcon.texture.key !== p.wonderBuilt) {
            node.wonderIcon.setTexture(p.wonderBuilt);
          }
          node.wonderIcon.setVisible(true);
        } else {
          node.wonderIcon.setVisible(false);
        }
      }
    }
    updateRouteBadges() {
      for (const r of this.sim.routes) {
        const badge = this.routeBadges.get(r.id);
        if (!badge) continue;
        const pt = this.getRoutePoint(r, 0.5);
        badge.container.setPosition(pt.x, pt.y);
        const isSelected = this.sim.selectedRouteId === r.id;
        let text = r.useMountainPass ? "Pass +60%" : "Lowland";
        if (r.lowlandBlockaded && !r.useMountainPass) text = "Blockaded!";
        if (r.escortAssigned) text += " \u2605";
        badge.label.setText(text);
        const w = Math.max(88, badge.label.width + 18);
        const h = 26;
        const fill = r.lowlandBlockaded && !r.useMountainPass ? 10365496 : r.useMountainPass ? r.escortAssigned ? 2060116 : 10369828 : 1321035;
        const border = isSelected ? 16777215 : 14263361;
        badge.bg.clear();
        badge.bg.fillStyle(fill, 0.92);
        badge.bg.lineStyle(isSelected ? 2.5 : 1.5, border, 0.95);
        badge.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
        badge.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 7);
      }
    }
    updateMovingUnits() {
      const activeCaravanIds = /* @__PURE__ */ new Set();
      for (const c of this.sim.caravans) {
        activeCaravanIds.add(c.id);
        const route = this.sim.routes.find((r) => r.id === c.routeId);
        if (!route) continue;
        const pt = this.getRoutePoint(route, c.progress);
        let sp = this.caravanSprites.get(c.id);
        if (!sp) {
          const hasAnim = this.anims.exists("caravan_walk");
          sp = this.add.sprite(pt.x, pt.y, hasAnim ? "caravan_walk__f000" : "caravan_idle").setDepth(20);
          if (hasAnim) {
            const orig = this.animOrigins.get("caravan_walk") ?? [0.5, 0.92];
            sp.setOrigin(orig[0], orig[1]).setScale(1).play("caravan_walk");
          } else {
            sp.setOrigin(0.5, 0.85).setScale(1);
          }
          this.caravanSprites.set(c.id, sp);
        }
        sp.setPosition(pt.x, pt.y);
        const travelDx = pt.dx * c.direction;
        sp.setFlipX(travelDx < 0);
      }
      for (const [id, sp] of this.caravanSprites.entries()) {
        if (!activeCaravanIds.has(id)) {
          sp.destroy();
          this.caravanSprites.delete(id);
        }
      }
      const activeEscortRoutes = /* @__PURE__ */ new Set();
      for (const e of this.sim.escorts) {
        activeEscortRoutes.add(e.routeId);
        const route = this.sim.routes.find((r) => r.id === e.routeId);
        if (!route) continue;
        const pt = this.getRoutePoint(route, e.progress);
        let sp = this.escortSprites.get(e.routeId);
        if (!sp) {
          const hasWalk = this.anims.exists("musketeer_walk");
          sp = this.add.sprite(pt.x, pt.y - 12, hasWalk ? "musketeer_walk__f000" : "musketeer_idle").setDepth(22);
          if (hasWalk) {
            const orig = this.animOrigins.get("musketeer_walk") ?? [0.5, 0.92];
            sp.setOrigin(orig[0], orig[1]).setScale(1).play("musketeer_walk");
          } else {
            sp.setOrigin(0.5, 0.85).setScale(1);
          }
          this.escortSprites.set(e.routeId, sp);
        }
        sp.setPosition(pt.x, pt.y - 12);
        const travelDx = pt.dx * e.direction;
        sp.setFlipX(travelDx < 0);
        if (e.firingTimer > 0 && this.anims.exists("musketeer_fire")) {
          if (sp.anims.currentAnim?.key !== "musketeer_fire") {
            const orig = this.animOrigins.get("musketeer_fire") ?? [0.5, 0.92];
            sp.setOrigin(orig[0], orig[1]).play("musketeer_fire");
          }
        } else if (this.anims.exists("musketeer_walk")) {
          if (sp.anims.currentAnim?.key !== "musketeer_walk") {
            const orig = this.animOrigins.get("musketeer_walk") ?? [0.5, 0.92];
            sp.setOrigin(orig[0], orig[1]).play("musketeer_walk");
          }
        }
      }
      for (const [routeId, sp] of this.escortSprites.entries()) {
        if (!activeEscortRoutes.has(routeId)) {
          sp.destroy();
          this.escortSprites.delete(routeId);
        }
      }
      for (const r of this.sim.routes) {
        let b = this.banditSprites.get(r.id);
        if (r.activeRaidTimer > 0) {
          const pt = this.getRoutePoint(r, 0.5);
          if (!b) {
            const hasAnim = this.anims.exists("bandit_walk");
            b = this.add.sprite(pt.x + 26, pt.y - 8, hasAnim ? "bandit_walk__f000" : "bandit_idle").setDepth(23);
            if (hasAnim) {
              const orig = this.animOrigins.get("bandit_walk") ?? [0.5, 0.92];
              b.setOrigin(orig[0], orig[1]).setScale(1).play("bandit_walk");
            } else {
              b.setOrigin(0.5, 0.85).setScale(1);
            }
            this.banditSprites.set(r.id, b);
          }
          b.setPosition(pt.x + 26, pt.y - 8);
          b.setVisible(true);
        } else if (b) {
          b.setVisible(false);
        }
      }
    }
  };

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

  // src/systems/AudioController.ts
  var AudioController = class {
    audio;
    loaded = false;
    startedBgm = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "ccc_audio_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm_court: "assets/audio/imperial_court_bgm.mp3",
          click: "assets/audio/sfx_click.wav",
          coin: "assets/audio/sfx_coin.wav",
          court: "assets/audio/sfx_court.wav",
          musket: "assets/audio/sfx_musket.wav",
          raid: "assets/audio/sfx_raid.wav",
          wonder: "assets/audio/sfx_wonder.wav",
          revolt: "assets/audio/sfx_revolt.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.startedBgm) {
        this.startedBgm = true;
        this.audio.playBgm("bgm_court", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.55,
        rate: opts?.rate ?? 1,
        jitter: 0.04
      });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted && !this.startedBgm) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/worldData.ts
  var SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
  function createInitialProvinces() {
    return [
      {
        id: "rumelia",
        name: "Rumelia & Adrianople",
        regionLabel: "Western Balkan Crossroads",
        tradition: "ottoman",
        spriteKey: "city_ottoman",
        nx: 0.25,
        ny: 0.27,
        communities: "Greek, Slavic, Jewish & Turkish artisans",
        taxPolicy: "zabt_fair",
        guildLevel: 1,
        courtLevel: 1,
        prosperity: 66,
        unrest: 14,
        revoltActive: false,
        wonderBuilt: null
      },
      {
        id: "anatolia",
        name: "Bursa & Anatolia",
        regionLabel: "Western Silk Heartland",
        tradition: "ottoman",
        spriteKey: "city_ottoman",
        nx: 0.4,
        ny: 0.43,
        communities: "Silk weavers, Armenian merchants & guild masters",
        taxPolicy: "moderate",
        guildLevel: 2,
        courtLevel: 1,
        prosperity: 72,
        unrest: 18,
        revoltActive: false,
        wonderBuilt: null
      },
      {
        id: "isfahan",
        name: "Isfahan & Plateau",
        regionLabel: "Central Highland Capital",
        tradition: "safavid",
        spriteKey: "city_safavid",
        nx: 0.54,
        ny: 0.54,
        communities: "Persian tilemakers, carpet guilds & caravan brokers",
        taxPolicy: "zabt_fair",
        guildLevel: 2,
        courtLevel: 2,
        prosperity: 75,
        unrest: 12,
        revoltActive: false,
        wonderBuilt: null
      },
      {
        id: "khorasan",
        name: "Khorasan Pass",
        regionLabel: "Northern Mountain Gateway",
        tradition: "safavid",
        spriteKey: "city_safavid",
        nx: 0.63,
        ny: 0.3,
        communities: "Highland herders, astronomers & silk couriers",
        taxPolicy: "moderate",
        guildLevel: 1,
        courtLevel: 1,
        prosperity: 60,
        unrest: 24,
        revoltActive: false,
        wonderBuilt: null
      },
      {
        id: "lahore",
        name: "Lahore & Punjab",
        regionLabel: "Eastern River Citadel",
        tradition: "mughal",
        spriteKey: "city_mughal",
        nx: 0.75,
        ny: 0.49,
        communities: "Punjabi farmers, scholars, Hindu & Muslim jurists",
        taxPolicy: "zabt_fair",
        guildLevel: 2,
        courtLevel: 2,
        prosperity: 74,
        unrest: 15,
        revoltActive: false,
        wonderBuilt: null
      },
      {
        id: "bengal",
        name: "Dhaka & Bengal",
        regionLabel: "Lush Eastern River Delta",
        tradition: "mughal",
        spriteKey: "city_mughal",
        nx: 0.86,
        ny: 0.68,
        communities: "Muslin weavers, spice traders & river boatmen",
        taxPolicy: "moderate",
        guildLevel: 2,
        courtLevel: 1,
        prosperity: 78,
        unrest: 16,
        revoltActive: false,
        wonderBuilt: null
      }
    ];
  }
  function createInitialRoutes() {
    return [
      {
        id: "route_balkan_silk",
        name: "Aegean-Anatolia Silk Road",
        fromId: "rumelia",
        toId: "anatolia",
        lowlandCtrl: { nx: 0.33, ny: 0.38 },
        mountainCtrl: { nx: 0.35, ny: 0.25 },
        useMountainPass: false,
        lowlandBlockaded: false,
        escortAssigned: false,
        baseValue: 38,
        banditRisk: 0.28,
        activeRaidTimer: 0
      },
      {
        id: "route_zagros_gate",
        name: "Anatolia-Isfahan Caravan Trail",
        fromId: "anatolia",
        toId: "isfahan",
        lowlandCtrl: { nx: 0.46, ny: 0.56 },
        mountainCtrl: { nx: 0.49, ny: 0.41 },
        useMountainPass: false,
        lowlandBlockaded: false,
        escortAssigned: true,
        baseValue: 48,
        banditRisk: 0.38,
        activeRaidTimer: 0
      },
      {
        id: "route_highland_loop",
        name: "Isfahan-Khorasan Turquoise Pass",
        fromId: "isfahan",
        toId: "khorasan",
        lowlandCtrl: { nx: 0.62, ny: 0.45 },
        mountainCtrl: { nx: 0.55, ny: 0.36 },
        useMountainPass: false,
        lowlandBlockaded: false,
        escortAssigned: false,
        baseValue: 44,
        banditRisk: 0.42,
        activeRaidTimer: 0
      },
      {
        id: "route_khyber_ridge",
        name: "Khorasan-Lahore Highland Way",
        fromId: "khorasan",
        toId: "lahore",
        lowlandCtrl: { nx: 0.72, ny: 0.37 },
        mountainCtrl: { nx: 0.67, ny: 0.44 },
        useMountainPass: false,
        lowlandBlockaded: false,
        escortAssigned: false,
        baseValue: 54,
        banditRisk: 0.48,
        activeRaidTimer: 0
      },
      {
        id: "route_indus_grand",
        name: "Isfahan-Lahore Grand Artery",
        fromId: "isfahan",
        toId: "lahore",
        lowlandCtrl: { nx: 0.65, ny: 0.6 },
        mountainCtrl: { nx: 0.65, ny: 0.48 },
        useMountainPass: false,
        lowlandBlockaded: false,
        escortAssigned: false,
        baseValue: 58,
        banditRisk: 0.44,
        activeRaidTimer: 0
      },
      {
        id: "route_bengal_delta",
        name: "Grand River Muslin Route",
        fromId: "lahore",
        toId: "bengal",
        lowlandCtrl: { nx: 0.8, ny: 0.62 },
        mountainCtrl: { nx: 0.84, ny: 0.52 },
        useMountainPass: false,
        lowlandBlockaded: false,
        escortAssigned: false,
        baseValue: 52,
        banditRisk: 0.32,
        activeRaidTimer: 0
      }
    ];
  }
  function createInitialWonders() {
    return [
      {
        id: "grand_mosque",
        name: "Grand Imperial Mosque & Madrasa",
        tradition: "ottoman",
        provinceId: "anatolia",
        spriteKey: "wonder_mosque",
        cost: 240,
        built: false,
        level: 0,
        summary: "A monumental domed sanctuary, library, and public soup kitchen inspired by grand Ottoman civic complexes.",
        effectText: "+12 Imperial Stability, +10 Public Trust, and lowers unrest across all provinces."
      },
      {
        id: "royal_caravanserai",
        name: "Royal Fortified Caravanserai",
        tradition: "safavid",
        provinceId: "isfahan",
        spriteKey: "wonder_caravanserai",
        cost: 260,
        built: false,
        level: 0,
        summary: "A walled roadside trade palace where merchants rest safely, store silk and spices, and exchange news.",
        effectText: "+30% Caravan Gold across the empire and cuts mountain bandit raid losses in half."
      },
      {
        id: "paradise_garden",
        name: "Marble Pavilion & Charbagh Garden",
        tradition: "mughal",
        provinceId: "lahore",
        spriteKey: "wonder_garden",
        cost: 280,
        built: false,
        level: 0,
        summary: "A luminous white marble monument surrounded by four-part paradise gardens celebrating artistic pluralism.",
        effectText: "+14 Trade Vitality, +12 Public Trust, and boosts seasonal Prosperity in every province."
      }
    ];
  }
  var CONCEPTS = {
    zabt: {
      id: "zabt",
      tag: "Taxation & Fair Budgets",
      title: "Zabt \u2014 Fair Land-Tax Surveys",
      plainExplanation: "In the Mughal Empire, officials measured actual farmland and average 10-year crop yields before setting a predictable cash tax called Zabt. Farmers knew exactly what they owed, so they could plan ahead and invest in better harvests.",
      realWorldLink: "Real-World Connection: Fair, transparent tax rules build trust and steady public budgets, just like modern property assessments and published tax brackets."
    },
    tax_farming: {
      id: "tax_farming",
      tag: "Economic Trade-Off",
      title: "Tax-Farming & Tax Revolts",
      plainExplanation: 'When an empire needs quick cash, rulers sometimes sell the right to collect taxes to private contractors ("tax farmers"). Those contractors often overcharge villagers to keep extra profit\u2014giving fast gold today, but triggering anger and tax revolts tomorrow.',
      realWorldLink: "Real-World Connection: Short-term revenue shortcuts without oversight can harm communities and cost much more to fix later."
    },
    guilds: {
      id: "guilds",
      tag: "Commerce & Craft",
      title: "Trade-Guild Vitality",
      plainExplanation: "Artisan and merchant guilds\u2014weavers, metalworkers, tilemakers, and spice brokers\u2014trained apprentices, kept quality high, and kept bazaars bustling. Investing in guilds grows provincial prosperity and increases the value of every caravan.",
      realWorldLink: "Real-World Connection: Supporting local workshops, trade schools, and small-business standards strengthens the whole economy."
    },
    sulh_i_kul: {
      id: "sulh_i_kul",
      tag: "Civic Pluralism",
      title: "Sulh-i Kul \u2014 Inclusive Civic Courts",
      plainExplanation: '"Sulh-i Kul" means "peace with all." Gunpowder empires governed dozens of languages and faiths. Funding inclusive civic courts where every community received fair hearings raised Public Trust and kept the empire peaceful for generations.',
      realWorldLink: "Real-World Connection: Equal protection under the law and fair mediation help diverse cities thrive together."
    },
    caravan_detour: {
      id: "caravan_detour",
      tag: "Trade Strategy & Risk",
      title: "Mountain Pass Caravan Detours",
      plainExplanation: "Lowland roads are safer, but sometimes customs blockades slow them down\u2014or you may want faster access to high-value mountain markets (+60% profit!). Rerouting caravans through mountain passes boosts gold, yet exposes supply trains to outlaw ambushes.",
      realWorldLink: "Real-World Connection: Supply-chain managers constantly weigh faster, higher-profit shipping routes against safety and insurance costs."
    },
    musketeers: {
      id: "musketeers",
      tag: "Gunpowder Centralization",
      title: "Imperial Musketeer Escort Patrols",
      plainExplanation: "Ottoman, Safavid, and Mughal rulers built salaried, disciplined matchlock musketeer corps paid directly by the central treasury. Assigning musketeer escorts to mountain passes deters bandits and protects vital trade caravans.",
      realWorldLink: "Real-World Connection: Reliable public infrastructure and trained security services make long-distance commerce safe for everyone."
    },
    wonders: {
      id: "wonders",
      tag: "Civic Architecture",
      title: "Architectural Wonders",
      plainExplanation: "Iconic works like grand mosques, fortified caravanserais, and marble charbagh gardens were more than monuments\u2014they housed schools, travelers, hospitals, and public gardens that united the empire in pride and prosperity.",
      realWorldLink: "Real-World Connection: Long-term public investments in libraries, transit hubs, and parks pay dividends for centuries."
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "step_welcome",
      badge: "Step 1/5",
      text: "Welcome, Grand Vizier! Click any city on the map (such as Bursa or Isfahan) to open its Province Governance panel."
    },
    {
      id: "step_zabt",
      badge: "Step 2/5",
      text: "Set a fair Zabt Land-Tax Survey, fund Trade Guilds, or upgrade Inclusive Civic Courts (Sulh-i Kul) to keep Unrest low and Stability high."
    },
    {
      id: "step_route",
      badge: "Step 3/5",
      text: "Click any glowing Trade Route badge between cities to inspect caravans. Try a Mountain Pass Detour for +60% caravan gold!"
    },
    {
      id: "step_escort",
      badge: "Step 4/5",
      text: "Mountain passes attract outlaws! Assign an Imperial Musketeer Escort Patrol to guard dangerous routes and repel bandit ambushes."
    },
    {
      id: "step_wonder",
      badge: "Step 5/5",
      text: 'Open "Wonders (0/3)" in the top bar to commission all 3 Architectural Wonders and reach 80% Imperial Stability for a Golden Age!'
    }
  ];

  // src/systems/Simulation.ts
  var SEASON_DURATION_SEC = 14;
  var ESCORT_RECRUIT_COST = 95;
  var ESCORT_UPKEEP_PER_SEASON = 12;
  var GUILD_UPGRADE_BASE = 85;
  var COURT_UPGRADE_BASE = 80;
  var Simulation = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    provinces = createInitialProvinces();
    routes = createInitialRoutes();
    wonders = createInitialWonders();
    caravans = [];
    escorts = [];
    seenConcepts = /* @__PURE__ */ new Set();
    tutorialStepIndex = 0;
    tutorialDone = false;
    selectedProvinceId = null;
    selectedRouteId = null;
    metrics = {
      gold: 420,
      stability: 74,
      tradeVitality: 65,
      publicTrust: 70,
      year: 1560,
      seasonIndex: 0,
      seasonProgress: 0,
      score: 0,
      caravansDelivered: 0,
      raidsRepelled: 0,
      wondersBuilt: 0
    };
    nextCaravanId = 1;
    eventCooldown = 12;
    rngSeed = 156042;
    constructor() {
      super();
      this.syncCaravansAndEscorts();
    }
    rand() {
      this.rngSeed = this.rngSeed * 1664525 + 1013904223 >>> 0;
      return this.rngSeed / 4294967296;
    }
    resetNewGame() {
      this.provinces = createInitialProvinces();
      this.routes = createInitialRoutes();
      this.wonders = createInitialWonders();
      this.caravans = [];
      this.escorts = [];
      this.seenConcepts.clear();
      this.tutorialStepIndex = 0;
      this.tutorialDone = false;
      this.selectedProvinceId = null;
      this.selectedRouteId = null;
      this.paused = false;
      this.eventCooldown = 10;
      this.metrics = {
        gold: 420,
        stability: 74,
        tradeVitality: 65,
        publicTrust: 70,
        year: 1560,
        seasonIndex: 0,
        seasonProgress: 0,
        score: 0,
        caravansDelivered: 0,
        raidsRepelled: 0,
        wondersBuilt: 0
      };
      this.syncCaravansAndEscorts();
      this.screen = "playing";
      this.emit("screenChanged", this.screen);
      this.emit("stateChanged");
    }
    hydrateFromSave(save) {
      this.provinces = createInitialProvinces();
      for (const sp of save.provinces) {
        const p = this.provinces.find((x) => x.id === sp.id);
        if (p) {
          p.taxPolicy = sp.taxPolicy;
          p.guildLevel = Math.max(1, Math.min(4, Math.round(sp.guildLevel || 1)));
          p.courtLevel = Math.max(1, Math.min(4, Math.round(sp.courtLevel || 1)));
          p.prosperity = Math.max(0, Math.min(100, Number(sp.prosperity) || 65));
          p.unrest = Math.max(0, Math.min(100, Number(sp.unrest) || 15));
          p.revoltActive = Boolean(sp.revoltActive);
          p.wonderBuilt = sp.wonderBuilt ?? null;
        }
      }
      this.routes = createInitialRoutes();
      for (const sr of save.routes) {
        const r = this.routes.find((x) => x.id === sr.id);
        if (r) {
          r.useMountainPass = Boolean(sr.useMountainPass);
          r.escortAssigned = Boolean(sr.escortAssigned);
          r.lowlandBlockaded = Boolean(sr.lowlandBlockaded);
        }
      }
      this.wonders = createInitialWonders();
      for (const sw of save.wonders) {
        const w = this.wonders.find((x) => x.id === sw.id);
        if (w) {
          w.built = Boolean(sw.built);
          w.level = Math.max(0, Math.min(2, Math.round(sw.level || 0)));
        }
      }
      this.seenConcepts = new Set(Array.isArray(save.seenConcepts) ? save.seenConcepts : []);
      this.tutorialDone = Boolean(save.tutorialDone);
      this.metrics = {
        ...this.metrics,
        ...save.metrics,
        gold: Number.isFinite(save.metrics?.gold) ? save.metrics.gold : 420,
        stability: Number.isFinite(save.metrics?.stability) ? save.metrics.stability : 74,
        tradeVitality: Number.isFinite(save.metrics?.tradeVitality) ? save.metrics.tradeVitality : 65,
        publicTrust: Number.isFinite(save.metrics?.publicTrust) ? save.metrics.publicTrust : 70
      };
      this.caravans = [];
      this.escorts = [];
      this.syncCaravansAndEscorts();
      this.screen = "playing";
      this.paused = false;
      this.emit("screenChanged", this.screen);
      this.emit("stateChanged");
    }
    buildSavePayload() {
      return {
        schemaVersion: 1,
        metrics: { ...this.metrics },
        provinces: this.provinces.map((p) => ({
          id: p.id,
          taxPolicy: p.taxPolicy,
          guildLevel: p.guildLevel,
          courtLevel: p.courtLevel,
          prosperity: Math.round(p.prosperity),
          unrest: Math.round(p.unrest),
          revoltActive: p.revoltActive,
          wonderBuilt: p.wonderBuilt
        })),
        routes: this.routes.map((r) => ({
          id: r.id,
          useMountainPass: r.useMountainPass,
          escortAssigned: r.escortAssigned,
          lowlandBlockaded: r.lowlandBlockaded
        })),
        wonders: this.wonders.map((w) => ({
          id: w.id,
          built: w.built,
          level: w.level
        })),
        seenConcepts: Array.from(this.seenConcepts),
        tutorialDone: this.tutorialDone
      };
    }
    syncCaravansAndEscorts() {
      for (let i = 0; i < this.routes.length; i++) {
        const route = this.routes[i];
        if (!this.caravans.some((c) => c.routeId === route.id)) {
          this.caravans.push({
            id: this.nextCaravanId++,
            routeId: route.id,
            progress: i * 0.19 % 1,
            direction: i % 2 === 0 ? 1 : -1,
            speed: 0.085 + i % 3 * 0.012,
            cargoGold: this.computeCaravanGold(route),
            underAttack: false
          });
        }
        const hasEscort = this.escorts.some((e) => e.routeId === route.id);
        if (route.escortAssigned && !hasEscort) {
          this.escorts.push({
            routeId: route.id,
            progress: 0.5,
            direction: 1,
            firingTimer: 0
          });
        } else if (!route.escortAssigned && hasEscort) {
          this.escorts = this.escorts.filter((e) => e.routeId !== route.id);
        }
      }
    }
    triggerConceptIfNew(id) {
      if (!this.seenConcepts.has(id)) {
        this.seenConcepts.add(id);
        this.emit("conceptTriggered", id);
      }
    }
    selectProvince(id) {
      this.selectedProvinceId = id;
      this.selectedRouteId = null;
      if (id) {
        this.emit("sfx", "click");
        if (!this.tutorialDone && this.tutorialStepIndex === 0) {
          this.tutorialStepIndex = 1;
        }
        this.triggerConceptIfNew("zabt");
      }
      this.emit("selectionChanged", this.selectedProvinceId, this.selectedRouteId);
      this.emit("stateChanged");
    }
    selectRoute(id) {
      this.selectedRouteId = id;
      this.selectedProvinceId = null;
      if (id) {
        this.emit("sfx", "click");
        if (!this.tutorialDone && this.tutorialStepIndex <= 2) {
          this.tutorialStepIndex = 3;
        }
        this.triggerConceptIfNew("caravan_detour");
      }
      this.emit("selectionChanged", this.selectedProvinceId, this.selectedRouteId);
      this.emit("stateChanged");
    }
    setTaxPolicy(provinceId, policy) {
      const p = this.provinces.find((x) => x.id === provinceId);
      if (!p || p.taxPolicy === policy) return;
      p.taxPolicy = policy;
      this.emit("sfx", "click");
      if (policy === "zabt_fair") {
        p.unrest = Math.max(0, p.unrest - 6);
        if (p.revoltActive && p.unrest < 45) {
          p.revoltActive = false;
        }
        this.emit("toast", `${p.name}: Fair Zabt land-tax survey enacted.`, "good");
        this.triggerConceptIfNew("zabt");
      } else if (policy === "tax_farming") {
        p.unrest = Math.min(100, p.unrest + 14);
        this.emit("toast", `${p.name}: Tax-farming raises fast gold but angers villagers!`, "warn");
        this.triggerConceptIfNew("tax_farming");
      } else {
        this.emit("toast", `${p.name}: Standard imperial levy set.`, "good");
      }
      if (!this.tutorialDone && this.tutorialStepIndex === 1) {
        this.tutorialStepIndex = 2;
      }
      this.emit("stateChanged");
    }
    getGuildUpgradeCost(p) {
      return GUILD_UPGRADE_BASE * p.guildLevel;
    }
    upgradeGuild(provinceId) {
      const p = this.provinces.find((x) => x.id === provinceId);
      if (!p || p.guildLevel >= 4) return false;
      const cost = this.getGuildUpgradeCost(p);
      if (this.metrics.gold < cost) {
        this.emit("toast", `Need ${cost}g to expand guilds in ${p.name}.`, "warn");
        return false;
      }
      this.metrics.gold -= cost;
      p.guildLevel += 1;
      p.prosperity = Math.min(100, p.prosperity + 8);
      this.metrics.tradeVitality = Math.min(100, this.metrics.tradeVitality + 5);
      this.metrics.score += 40;
      this.emit("sfx", "coin");
      this.emit("toast", `${p.name} artisan guilds reached Tier ${p.guildLevel}!`, "good");
      this.triggerConceptIfNew("guilds");
      if (!this.tutorialDone && this.tutorialStepIndex === 1) {
        this.tutorialStepIndex = 2;
      }
      this.emit("stateChanged");
      return true;
    }
    getCourtUpgradeCost(p) {
      return COURT_UPGRADE_BASE * p.courtLevel;
    }
    upgradeCourt(provinceId) {
      const p = this.provinces.find((x) => x.id === provinceId);
      if (!p || p.courtLevel >= 4) return false;
      const cost = this.getCourtUpgradeCost(p);
      if (this.metrics.gold < cost) {
        this.emit("toast", `Need ${cost}g to expand civic courts in ${p.name}.`, "warn");
        return false;
      }
      this.metrics.gold -= cost;
      p.courtLevel += 1;
      p.unrest = Math.max(0, p.unrest - 16);
      if (p.unrest < 45) p.revoltActive = false;
      this.metrics.publicTrust = Math.min(100, this.metrics.publicTrust + 6);
      this.metrics.stability = Math.min(100, this.metrics.stability + 4);
      this.metrics.score += 50;
      this.emit("sfx", "court");
      this.emit("toast", `${p.name} Inclusive Civic Court expanded (Sulh-i Kul)!`, "good");
      this.triggerConceptIfNew("sulh_i_kul");
      if (!this.tutorialDone && this.tutorialStepIndex === 1) {
        this.tutorialStepIndex = 2;
      }
      this.emit("stateChanged");
      return true;
    }
    toggleMountainDetour(routeId) {
      const r = this.routes.find((x) => x.id === routeId);
      if (!r) return;
      r.useMountainPass = !r.useMountainPass;
      this.emit("sfx", "click");
      if (r.useMountainPass) {
        this.emit(
          "toast",
          `${r.name}: Rerouted through Mountain Pass (+60% profit, watch for bandits!).`,
          "warn"
        );
        this.triggerConceptIfNew("caravan_detour");
      } else {
        this.emit("toast", `${r.name}: Returned to safer Lowland Imperial Road.`, "good");
      }
      if (!this.tutorialDone && this.tutorialStepIndex === 2) {
        this.tutorialStepIndex = 3;
      }
      this.emit("stateChanged");
    }
    getEscortCost() {
      return ESCORT_RECRUIT_COST;
    }
    toggleEscortPatrol(routeId) {
      const r = this.routes.find((x) => x.id === routeId);
      if (!r) return false;
      if (r.escortAssigned) {
        r.escortAssigned = false;
        this.syncCaravansAndEscorts();
        this.emit("sfx", "click");
        this.emit("toast", `Recalled Musketeer Escort from ${r.name}.`, "warn");
        this.emit("stateChanged");
        return true;
      }
      if (this.metrics.gold < ESCORT_RECRUIT_COST) {
        this.emit("toast", `Need ${ESCORT_RECRUIT_COST}g to recruit a Musketeer Escort Patrol.`, "warn");
        return false;
      }
      this.metrics.gold -= ESCORT_RECRUIT_COST;
      r.escortAssigned = true;
      this.metrics.score += 35;
      this.syncCaravansAndEscorts();
      this.emit("sfx", "musket");
      this.emit("toast", `Imperial Musketeer Escort deployed to ${r.name}!`, "good");
      this.triggerConceptIfNew("musketeers");
      if (!this.tutorialDone && this.tutorialStepIndex === 3) {
        this.tutorialStepIndex = 4;
      }
      this.emit("stateChanged");
      return true;
    }
    commissionWonder(wonderId) {
      const w = this.wonders.find((x) => x.id === wonderId);
      if (!w || w.built) return false;
      if (this.metrics.gold < w.cost) {
        this.emit("toast", `Need ${w.cost}g to commission ${w.name}.`, "warn");
        return false;
      }
      this.metrics.gold -= w.cost;
      w.built = true;
      w.level = 1;
      const prov = this.provinces.find((p) => p.id === w.provinceId);
      if (prov) {
        prov.wonderBuilt = w.spriteKey;
        prov.prosperity = Math.min(100, prov.prosperity + 12);
        prov.unrest = Math.max(0, prov.unrest - 15);
      }
      if (w.id === "grand_mosque") {
        this.metrics.stability = Math.min(100, this.metrics.stability + 12);
        this.metrics.publicTrust = Math.min(100, this.metrics.publicTrust + 10);
      } else if (w.id === "royal_caravanserai") {
        this.metrics.tradeVitality = Math.min(100, this.metrics.tradeVitality + 12);
      } else if (w.id === "paradise_garden") {
        this.metrics.tradeVitality = Math.min(100, this.metrics.tradeVitality + 14);
        this.metrics.publicTrust = Math.min(100, this.metrics.publicTrust + 12);
      }
      this.metrics.wondersBuilt = this.wonders.filter((x) => x.built).length;
      this.metrics.score += 250;
      this.emit("sfx", "wonder");
      this.emit("toast", `Wonder Completed: ${w.name}!`, "good");
      this.triggerConceptIfNew("wonders");
      this.tutorialDone = true;
      this.checkEndConditions();
      this.emit("stateChanged");
      return true;
    }
    computeCaravanGold(route) {
      const fromP = this.provinces.find((p) => p.id === route.fromId);
      const toP = this.provinces.find((p) => p.id === route.toId);
      const guildFactor = 1 + ((fromP?.guildLevel ?? 1) + (toP?.guildLevel ?? 1) - 2) * 0.16;
      const mountainBonus = route.useMountainPass ? 1.6 : 1;
      const blockadePenalty = !route.useMountainPass && route.lowlandBlockaded ? 0.55 : 1;
      const caravanseraiBonus = this.wonders.find((w) => w.id === "royal_caravanserai")?.built ? 1.3 : 1;
      return Math.round(route.baseValue * guildFactor * mountainBonus * blockadePenalty * caravanseraiBonus);
    }
    getSeasonName() {
      return SEASONS[this.metrics.seasonIndex % 4];
    }
    step(dt) {
      const clampedDt = Math.min(0.2, Math.max(0, dt));
      if (this.screen === "title") {
        this.stepAmbientCaravans(clampedDt);
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      this.stepCaravansAndEscorts(clampedDt);
      this.metrics.seasonProgress += clampedDt / SEASON_DURATION_SEC;
      if (this.metrics.seasonProgress >= 1) {
        this.metrics.seasonProgress -= 1;
        this.settleSeason();
      }
      this.eventCooldown -= clampedDt;
      if (this.eventCooldown <= 0) {
        this.eventCooldown = 22 + this.rand() * 14;
        this.triggerDynamicEvent();
      }
      this.checkEndConditions();
      this.emit("stateChanged");
    }
    stepAmbientCaravans(dt) {
      for (const c of this.caravans) {
        c.progress += c.direction * c.speed * 0.75 * dt;
        if (c.progress >= 1) {
          c.progress = 1;
          c.direction = -1;
        } else if (c.progress <= 0) {
          c.progress = 0;
          c.direction = 1;
        }
      }
      for (const e of this.escorts) {
        e.progress += e.direction * 0.065 * dt;
        if (e.progress >= 0.85) {
          e.progress = 0.85;
          e.direction = -1;
        } else if (e.progress <= 0.15) {
          e.progress = 0.15;
          e.direction = 1;
        }
      }
    }
    stepCaravansAndEscorts(dt) {
      for (const route of this.routes) {
        if (route.activeRaidTimer > 0) {
          route.activeRaidTimer = Math.max(0, route.activeRaidTimer - dt);
        }
      }
      for (const e of this.escorts) {
        if (e.firingTimer > 0) {
          e.firingTimer = Math.max(0, e.firingTimer - dt);
        }
        e.progress += e.direction * 0.095 * dt;
        if (e.progress >= 0.85) {
          e.progress = 0.85;
          e.direction = -1;
        } else if (e.progress <= 0.15) {
          e.progress = 0.15;
          e.direction = 1;
        }
      }
      for (const c of this.caravans) {
        const route = this.routes.find((r) => r.id === c.routeId);
        if (!route) continue;
        const prevProgress = c.progress;
        const speedMult = !route.useMountainPass && route.lowlandBlockaded ? 0.6 : 1;
        c.progress += c.direction * c.speed * speedMult * dt;
        const crossedMid = prevProgress < 0.5 && c.progress >= 0.5 || prevProgress > 0.5 && c.progress <= 0.5;
        if (crossedMid && route.useMountainPass) {
          const ambushRoll = this.rand();
          if (ambushRoll < route.banditRisk) {
            route.activeRaidTimer = 2.6;
            if (route.escortAssigned) {
              const escort = this.escorts.find((e) => e.routeId === route.id);
              if (escort) escort.firingTimer = 0.7;
              this.metrics.raidsRepelled += 1;
              this.metrics.score += 30;
              this.metrics.stability = Math.min(100, this.metrics.stability + 0.8);
              this.emit("sfx", "musket");
              this.emit("skirmish", route.id, true, 0);
              this.emit("toast", `Musketeer Escort repelled outlaws on ${route.name}!`, "good");
            } else {
              const hasCaravanserai = this.wonders.find((w) => w.id === "royal_caravanserai")?.built;
              const lossRatio = hasCaravanserai ? 0.25 : 0.52;
              const goldLost = Math.round(c.cargoGold * lossRatio);
              c.cargoGold = Math.max(10, c.cargoGold - goldLost);
              this.metrics.stability = Math.max(0, this.metrics.stability - 2.5);
              this.emit("sfx", "raid");
              this.emit("skirmish", route.id, false, goldLost);
              this.emit(
                "toast",
                `Bandit ambush on ${route.name}! Lost ${goldLost}g \u2014 assign a Musketeer Escort!`,
                "danger"
              );
              this.triggerConceptIfNew("musketeers");
            }
          }
        }
        if (c.progress >= 1 || c.progress <= 0) {
          const arrivedCityId = c.progress >= 1 ? route.toId : route.fromId;
          c.progress = c.progress >= 1 ? 1 : 0;
          c.direction = c.progress >= 1 ? -1 : 1;
          const earned = c.cargoGold;
          this.metrics.gold += earned;
          this.metrics.caravansDelivered += 1;
          this.metrics.score += Math.round(earned * 0.5);
          this.emit("caravanDelivered", route.id, arrivedCityId, earned);
          this.emit("sfx", "coin");
          c.cargoGold = this.computeCaravanGold(route);
        }
      }
    }
    settleSeason() {
      this.metrics.seasonIndex = (this.metrics.seasonIndex + 1) % 4;
      if (this.metrics.seasonIndex === 0) {
        this.metrics.year += 1;
      }
      const hasMosque = this.wonders.find((w) => w.id === "grand_mosque")?.built ?? false;
      const hasGarden = this.wonders.find((w) => w.id === "paradise_garden")?.built ?? false;
      let seasonTaxIncome = 0;
      let totalTrustDelta = 0;
      let totalStabilityDelta = 0;
      let revoltsCount = 0;
      for (const p of this.provinces) {
        const baseTax = 16 + p.prosperity * 0.22;
        if (p.taxPolicy === "zabt_fair") {
          seasonTaxIncome += Math.round(baseTax * 1);
          p.unrest = Math.max(0, p.unrest - (3.5 + p.courtLevel * 1.5));
          p.prosperity = Math.min(100, p.prosperity + 1.5 + (hasGarden ? 1.5 : 0));
          totalTrustDelta += 0.9;
        } else if (p.taxPolicy === "moderate") {
          seasonTaxIncome += Math.round(baseTax * 1.25);
          p.unrest = Math.max(0, Math.min(100, p.unrest + (2.5 - p.courtLevel * 1.4)));
          p.prosperity = Math.min(100, p.prosperity + (hasGarden ? 1.2 : 0.3));
        } else {
          seasonTaxIncome += Math.round(baseTax * 1.75);
          p.unrest = Math.min(100, p.unrest + Math.max(4, 13 - p.courtLevel * 2));
          p.prosperity = Math.max(20, p.prosperity - 3.5);
          totalTrustDelta -= 2.2;
        }
        if (hasMosque) {
          p.unrest = Math.max(0, p.unrest - 2.5);
        }
        if (p.unrest >= 72 && !p.revoltActive) {
          p.revoltActive = true;
          this.emit("sfx", "revolt");
          this.emit(
            "toast",
            `Tax Revolt in ${p.name}! Switch to Fair Zabt taxes or expand Civic Courts!`,
            "danger"
          );
          this.triggerConceptIfNew("tax_farming");
        } else if (p.revoltActive && p.unrest < 45) {
          p.revoltActive = false;
          this.emit("toast", `Order restored in ${p.name}!`, "good");
        }
        if (p.revoltActive) {
          revoltsCount += 1;
          seasonTaxIncome -= 18;
          totalStabilityDelta -= 4.5;
        } else if (p.courtLevel >= 2 && p.unrest < 25) {
          totalStabilityDelta += 0.9;
        }
      }
      const escortCount = this.routes.filter((r) => r.escortAssigned).length;
      const upkeep = escortCount * ESCORT_UPKEEP_PER_SEASON;
      const netSeasonGold = Math.max(-40, seasonTaxIncome - upkeep);
      this.metrics.gold = Math.max(0, this.metrics.gold + netSeasonGold);
      const avgProsperity = this.provinces.reduce((sum, p) => sum + p.prosperity, 0) / this.provinces.length;
      const avgGuild = this.provinces.reduce((sum, p) => sum + p.guildLevel, 0) / this.provinces.length;
      this.metrics.publicTrust = Math.max(0, Math.min(100, this.metrics.publicTrust + totalTrustDelta));
      this.metrics.tradeVitality = Math.max(
        15,
        Math.min(100, Math.round(avgProsperity * 0.65 + avgGuild * 10 + (hasGarden ? 8 : 0)))
      );
      this.metrics.stability = Math.max(
        0,
        Math.min(
          100,
          this.metrics.stability + totalStabilityDelta + (this.metrics.publicTrust >= 70 ? 1.2 : this.metrics.publicTrust < 40 ? -2 : 0)
        )
      );
      if (revoltsCount === 0) {
        this.emit(
          "toast",
          `${this.getSeasonName()} ${this.metrics.year}: Net Treasury ${netSeasonGold >= 0 ? "+" : ""}${netSeasonGold}g`,
          "good"
        );
      }
    }
    triggerDynamicEvent() {
      const blockaded = this.routes.find((r) => r.lowlandBlockaded);
      if (blockaded) {
        blockaded.lowlandBlockaded = false;
        this.emit("toast", `Lowland customs cleared on ${blockaded.name}.`, "good");
        return;
      }
      const candidates = this.routes.filter((r) => !r.useMountainPass);
      if (candidates.length > 0) {
        const target = candidates[Math.floor(this.rand() * candidates.length)];
        target.lowlandBlockaded = true;
        this.emit(
          "toast",
          `Customs delay on ${target.name}! Click the route to detour via Mountain Pass.`,
          "warn"
        );
      }
    }
    checkEndConditions() {
      if (this.screen !== "playing") return;
      if (this.metrics.stability <= 0) {
        this.screen = "gameover";
        this.emit("sfx", "revolt");
        this.emit("screenChanged", this.screen);
      } else if (this.metrics.wondersBuilt >= 3 && this.metrics.stability >= 80) {
        this.screen = "victory";
        this.emit("sfx", "wonder");
        this.emit("screenChanged", this.screen);
      }
    }
  };

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    sim;
    audio;
    onStartNew;
    onContinue;
    uiRoot = document.getElementById("ui-root");
    titleOverlay = document.getElementById("title-overlay");
    btnStartNew = document.getElementById("btn-start-new");
    btnContinue = document.getElementById("btn-continue-save");
    hudGold = document.getElementById("hud-gold");
    hudStability = document.getElementById("hud-stability");
    hudTrade = document.getElementById("hud-trade");
    hudTrust = document.getElementById("hud-trust");
    hudSeason = document.getElementById("hud-season");
    hudYear = document.getElementById("hud-year");
    btnWonders = document.getElementById("btn-wonders");
    btnCodex = document.getElementById("btn-codex");
    btnPause = document.getElementById("btn-pause");
    btnMute = document.getElementById("btn-mute");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepBadge = document.getElementById("tut-step-badge");
    tutStepBody = document.getElementById("tut-step-body");
    btnTutNext = document.getElementById("btn-tut-next");
    btnTutSkip = document.getElementById("btn-tut-skip");
    eventToast = document.getElementById("event-toast");
    inspectorPanel = document.getElementById("inspector-panel");
    conceptModal = document.getElementById("concept-modal");
    modalTag = document.getElementById("modal-tag");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalCallout = document.getElementById("modal-callout");
    modalFooter = document.getElementById("modal-footer");
    libraryModal = document.getElementById("library-modal");
    libModalTitle = document.getElementById("lib-modal-title");
    libModalContent = document.getElementById("lib-modal-content");
    btnLibClose = document.getElementById("btn-lib-close");
    tooltipBox = document.getElementById("tooltip-box");
    toastTimer = null;
    lastInspectorKey = "";
    constructor(sim, audio, callbacks) {
      this.sim = sim;
      this.audio = audio;
      this.onStartNew = callbacks.onStartNew;
      this.onContinue = callbacks.onContinue;
      this.bindControls();
      this.bindTooltips();
      this.bindSimEvents();
      this.syncMuteButton();
      this.render();
    }
    setHasSavedGame(hasSave) {
      this.btnContinue.style.display = hasSave ? "inline-flex" : "none";
    }
    bindControls() {
      this.btnStartNew.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.onStartNew();
      });
      this.btnContinue.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.onContinue();
      });
      this.btnWonders.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.openWondersModal();
      });
      this.btnCodex.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.openCodexModal();
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.paused = !this.sim.paused;
        this.render();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteButton();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.playSfx("click");
        if (this.sim.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
          this.sim.tutorialStepIndex += 1;
        } else {
          this.sim.tutorialDone = true;
        }
        this.render();
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.tutorialDone = true;
        this.render();
      });
      this.btnLibClose.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.libraryModal.classList.add("hidden");
      });
      this.libraryModal.addEventListener("click", (e) => {
        if (e.target === this.libraryModal) {
          this.libraryModal.classList.add("hidden");
        }
      });
    }
    bindTooltips() {
      const showTip = (el, x, y) => {
        const title = el.getAttribute("data-tip-title");
        const body = el.getAttribute("data-tip-body");
        if (!title || !body) return;
        this.tooltipBox.innerHTML = `<strong>${title}</strong>${body}`;
        this.tooltipBox.style.display = "block";
        const rect = this.tooltipBox.getBoundingClientRect();
        const left = Math.min(window.innerWidth - rect.width - 12, Math.max(12, x + 14));
        const top = Math.min(window.innerHeight - rect.height - 12, Math.max(12, y + 16));
        this.tooltipBox.style.left = `${left}px`;
        this.tooltipBox.style.top = `${top}px`;
      };
      const hideTip = () => {
        this.tooltipBox.style.display = "none";
      };
      document.addEventListener("pointerover", (e) => {
        const target = e.target?.closest("[data-tip-title]");
        if (target) showTip(target, e.clientX, e.clientY);
      });
      document.addEventListener("pointermove", (e) => {
        if (this.tooltipBox.style.display === "block") {
          const target = e.target?.closest("[data-tip-title]");
          if (target) showTip(target, e.clientX, e.clientY);
          else hideTip();
        }
      });
      document.addEventListener("pointerout", (e) => {
        const target = e.target?.closest("[data-tip-title]");
        if (target) hideTip();
      });
    }
    bindSimEvents() {
      this.sim.on("stateChanged", () => this.render());
      this.sim.on("selectionChanged", () => {
        this.lastInspectorKey = "";
        this.renderInspector();
      });
      this.sim.on("conceptTriggered", (id) => this.showConceptModal(id));
      this.sim.on("toast", (msg, kind) => this.showToast(msg, kind));
      this.sim.on("sfx", (key) => this.audio.playSfx(key));
      this.sim.on("screenChanged", (screen) => {
        if (screen === "playing") {
          this.titleOverlay.classList.add("hidden");
          this.uiRoot.classList.remove("title-hidden");
        } else if (screen === "title") {
          this.titleOverlay.classList.remove("hidden");
          this.uiRoot.classList.add("title-hidden");
        } else if (screen === "victory") {
          this.showEndModal(true);
        } else if (screen === "gameover") {
          this.showEndModal(false);
        }
        this.render();
      });
    }
    syncMuteButton() {
      this.btnMute.textContent = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
    }
    showToast(msg, kind) {
      this.eventToast.textContent = msg;
      this.eventToast.style.borderColor = kind === "danger" ? "#ff8c98" : kind === "warn" ? "#f2c96b" : "#6ad3ae";
      this.eventToast.classList.add("visible");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.eventToast.classList.remove("visible");
      }, 4200);
    }
    showConceptModal(id) {
      const entry = CONCEPTS[id];
      if (!entry) return;
      const wasPaused = this.sim.paused;
      this.sim.paused = true;
      this.modalTag.textContent = entry.tag;
      this.modalTitle.textContent = entry.title;
      this.modalBody.textContent = entry.plainExplanation;
      this.modalCallout.textContent = entry.realWorldLink;
      this.modalFooter.innerHTML = "";
      const okBtn = document.createElement("button");
      okBtn.className = "btn btn-primary";
      okBtn.textContent = "Got It \u2014 Continue Governing";
      okBtn.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.conceptModal.classList.add("hidden");
        this.sim.paused = wasPaused;
        this.render();
      });
      this.modalFooter.appendChild(okBtn);
      this.conceptModal.classList.remove("hidden");
    }
    showEndModal(victory) {
      this.modalTag.textContent = victory ? "Imperial Golden Age Achieved!" : "Imperial Crisis";
      this.modalTitle.textContent = victory ? "A Flourishing Cosmopolitan Empire" : "Imperial Stability Collapsed";
      this.modalBody.textContent = victory ? `Through fair Zabt land-tax surveys, lively artisan guilds, guarded mountain caravans, and inclusive Sulh-i Kul civic courts, your empire completed all 3 Architectural Wonders with ${Math.round(this.sim.metrics.stability)}% Stability!` : "Widespread unrest and unguarded trade routes fractured imperial stability. Try switching harsh tax-farming provinces to Fair Zabt surveys and funding Inclusive Civic Courts earlier.";
      this.modalCallout.textContent = `Final Score: ${this.sim.metrics.score} \u2022 Caravans Delivered: ${this.sim.metrics.caravansDelivered} \u2022 Outlaw Raids Repelled: ${this.sim.metrics.raidsRepelled}`;
      this.modalFooter.innerHTML = "";
      if (victory) {
        const keepBtn = document.createElement("button");
        keepBtn.className = "btn btn-emerald";
        keepBtn.textContent = "Continue Governing";
        keepBtn.addEventListener("click", () => {
          this.audio.playSfx("click");
          this.conceptModal.classList.add("hidden");
          this.sim.screen = "playing";
          this.render();
        });
        this.modalFooter.appendChild(keepBtn);
      }
      const restartBtn = document.createElement("button");
      restartBtn.className = "btn btn-primary";
      restartBtn.textContent = "Start New Reign";
      restartBtn.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.conceptModal.classList.add("hidden");
        this.onStartNew();
      });
      this.modalFooter.appendChild(restartBtn);
      this.conceptModal.classList.remove("hidden");
    }
    openWondersModal() {
      this.libModalTitle.textContent = "Imperial Architectural Wonders";
      this.libModalContent.innerHTML = "";
      const intro = document.createElement("p");
      intro.className = "modal-body";
      intro.style.fontSize = "14px";
      intro.textContent = "Commission iconic public monuments to unite your empire. Building all 3 wonders while maintaining 80%+ Imperial Stability ushers in a Golden Age!";
      this.libModalContent.appendChild(intro);
      for (const w of this.sim.wonders) {
        const card = document.createElement("div");
        card.className = "wonder-item";
        const canAfford = this.sim.metrics.gold >= w.cost;
        card.innerHTML = `
        <img src="assets/sprites/${w.spriteKey}.png" alt="${w.name}" />
        <div class="wonder-info">
          <h4>${w.name} ${w.built ? "&#x2705;" : ""}</h4>
          <p>${w.summary}</p>
          <p style="color:#1f6f54; font-weight:700; margin-bottom:6px;">${w.effectText}</p>
        </div>
      `;
        const btn = document.createElement("button");
        btn.className = w.built ? "btn btn-emerald btn-sm" : "btn btn-primary btn-sm";
        btn.textContent = w.built ? "Completed" : `Build (${w.cost}g)`;
        btn.disabled = w.built || !canAfford;
        btn.addEventListener("click", () => {
          if (this.sim.commissionWonder(w.id)) {
            this.openWondersModal();
          }
        });
        card.querySelector(".wonder-info").appendChild(btn);
        this.libModalContent.appendChild(card);
      }
      this.libraryModal.classList.remove("hidden");
    }
    openCodexModal() {
      this.libModalTitle.textContent = "Imperial Codex \u2014 Plain-Language Guide";
      this.libModalContent.innerHTML = "";
      for (const entry of Object.values(CONCEPTS)) {
        const block = document.createElement("div");
        block.className = "wonder-item";
        block.style.flexDirection = "column";
        block.style.alignItems = "flex-start";
        block.innerHTML = `
        <span class="modal-tag" style="margin-bottom:4px;">${entry.tag}</span>
        <h4 style="margin:0 0 4px; color:#14284b;">${entry.title}</h4>
        <p style="margin:0 0 6px; font-size:14px; color:#221a12;">${entry.plainExplanation}</p>
        <p style="margin:0; font-size:13px; color:#1f6f54; font-weight:700;">${entry.realWorldLink}</p>
      `;
        this.libModalContent.appendChild(block);
      }
      this.libraryModal.classList.remove("hidden");
    }
    render() {
      const m = this.sim.metrics;
      this.hudGold.textContent = `${Math.round(m.gold)}g`;
      const stab = Math.round(m.stability);
      this.hudStability.textContent = `${stab}%`;
      this.hudStability.className = `stat-value ${stab >= 65 ? "good" : stab >= 35 ? "warn" : "danger"}`;
      const trade = Math.round(m.tradeVitality);
      this.hudTrade.textContent = `${trade}%`;
      this.hudTrade.className = `stat-value ${trade >= 65 ? "good" : "warn"}`;
      const trust = Math.round(m.publicTrust);
      this.hudTrust.textContent = `${trust}%`;
      this.hudTrust.className = `stat-value ${trust >= 65 ? "good" : trust >= 40 ? "warn" : "danger"}`;
      this.hudSeason.textContent = this.sim.getSeasonName();
      this.hudYear.textContent = String(m.year);
      this.btnWonders.textContent = `Wonders (${m.wondersBuilt}/3)`;
      this.btnPause.textContent = this.sim.paused ? "Resume" : "Pause";
      this.btnPause.classList.toggle("active", this.sim.paused);
      if (this.sim.screen === "playing" && !this.sim.tutorialDone) {
        const step = TUTORIAL_STEPS[Math.min(this.sim.tutorialStepIndex, TUTORIAL_STEPS.length - 1)];
        this.tutStepBadge.textContent = step.badge;
        this.tutStepBody.textContent = step.text;
        this.btnTutNext.textContent = this.sim.tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? "Finish" : "Next";
        this.tutorialBanner.classList.remove("hidden");
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      this.renderInspector();
    }
    renderInspector() {
      if (this.sim.screen !== "playing") {
        this.inspectorPanel.classList.add("hidden");
        return;
      }
      if (this.sim.selectedProvinceId) {
        const p = this.sim.provinces.find((x) => x.id === this.sim.selectedProvinceId);
        if (p) {
          const key = `p:${p.id}:${p.taxPolicy}:${p.guildLevel}:${p.courtLevel}:${Math.round(p.prosperity)}:${Math.round(p.unrest)}:${p.revoltActive}:${Math.floor(this.sim.metrics.gold / 5)}`;
          if (key !== this.lastInspectorKey) {
            this.lastInspectorKey = key;
            this.renderProvinceInspector(p);
          }
          this.inspectorPanel.classList.remove("hidden");
          return;
        }
      }
      if (this.sim.selectedRouteId) {
        const r = this.sim.routes.find((x) => x.id === this.sim.selectedRouteId);
        if (r) {
          const key = `r:${r.id}:${r.useMountainPass}:${r.escortAssigned}:${r.lowlandBlockaded}:${Math.floor(this.sim.metrics.gold / 5)}`;
          if (key !== this.lastInspectorKey) {
            this.lastInspectorKey = key;
            this.renderRouteInspector(r);
          }
          this.inspectorPanel.classList.remove("hidden");
          return;
        }
      }
      this.inspectorPanel.classList.add("hidden");
    }
    renderProvinceInspector(p) {
      const guildCost = this.sim.getGuildUpgradeCost(p);
      const courtCost = this.sim.getCourtUpgradeCost(p);
      this.inspectorPanel.innerHTML = `
      <div class="inspector-header">
        <div>
          <h3 class="inspector-title">${p.name}</h3>
          <div class="inspector-sub">${p.regionLabel} &bull; ${p.communities}</div>
        </div>
        <button id="btn-close-inspector" class="close-btn" aria-label="Close">&times;</button>
      </div>
      <div class="meter-grid">
        <div class="mini-meter" data-tip-title="Province Prosperity" data-tip-body="Measures local harvests and bazaar wealth. Higher prosperity increases fair Zabt tax revenue.">
          <div class="mini-meter-label">Prosperity</div>
          <div class="mini-meter-val" style="color:#7ee3b8">${Math.round(p.prosperity)}%</div>
        </div>
        <div class="mini-meter" data-tip-title="Local Unrest" data-tip-body="If unrest reaches 72%, a Tax Revolt breaks out! Lower unrest using Fair Zabt taxes and Inclusive Civic Courts.">
          <div class="mini-meter-label">Unrest</div>
          <div class="mini-meter-val" style="color:${p.unrest > 50 ? "#ff8c98" : "#f2c96b"}">${Math.round(p.unrest)}%</div>
        </div>
        <div class="mini-meter" data-tip-title="Civic Status" data-tip-body="Shows whether the province is peaceful or currently experiencing a tax revolt.">
          <div class="mini-meter-label">Status</div>
          <div class="mini-meter-val" style="color:${p.revoltActive ? "#ff8c98" : "#7ee3b8"}">${p.revoltActive ? "Revolt!" : "Orderly"}</div>
        </div>
      </div>

      <div class="control-section">
        <div class="control-section-head">
          <span>1. Land-Tax Survey (Zabt vs. Tax-Farming)</span>
        </div>
        <div class="control-desc">Fair Zabt surveys earn steady gold and lower unrest. Tax-Farming yields quick gold but sparks revolts.</div>
        <div class="policy-row">
          <button class="policy-btn ${p.taxPolicy === "zabt_fair" ? "selected" : ""}" data-tax="zabt_fair" data-tip-title="Fair Zabt Survey" data-tip-body="Measured 10-year crop averages. Steady gold, lowers unrest, and grows prosperity.">Fair Zabt</button>
          <button class="policy-btn ${p.taxPolicy === "moderate" ? "selected" : ""}" data-tax="moderate" data-tip-title="Standard Levy" data-tip-body="Balanced imperial tax rate with +25% gold and mild unrest.">Standard</button>
          <button class="policy-btn danger ${p.taxPolicy === "tax_farming" ? "selected" : ""}" data-tax="tax_farming" data-tip-title="Tax-Farming" data-tip-body="Private contractors collect +75% fast gold, but sharply raise unrest and risk a Tax Revolt!">Tax-Farming</button>
        </div>
      </div>

      <div class="control-section">
        <div class="control-section-head">
          <span>2. Guilds &amp; Inclusive Civic Courts (Sulh-i Kul)</span>
        </div>
        <div class="action-row">
          <button id="btn-up-guild" class="btn btn-primary btn-sm" ${p.guildLevel >= 4 || this.sim.metrics.gold < guildCost ? "disabled" : ""} data-tip-title="Fund Trade Guilds" data-tip-body="Supports local weavers, merchants, and craftspeople to boost caravan profit and Trade Vitality.">
            ${p.guildLevel >= 4 ? "Guilds Max (T4)" : `Guilds T${p.guildLevel}\u2192T${p.guildLevel + 1} (${guildCost}g)`}
          </button>
          <button id="btn-up-court" class="btn btn-emerald btn-sm" ${p.courtLevel >= 4 || this.sim.metrics.gold < courtCost ? "disabled" : ""} data-tip-title="Inclusive Civic Courts (Sulh-i Kul)" data-tip-body="Funds fair multi-community courts that calm unrest, stop revolts, and raise Public Trust & Stability.">
            ${p.courtLevel >= 4 ? "Courts Max (T4)" : `Courts T${p.courtLevel}\u2192T${p.courtLevel + 1} (${courtCost}g)`}
          </button>
        </div>
      </div>
    `;
      this.inspectorPanel.querySelector("#btn-close-inspector")?.addEventListener("click", () => {
        this.sim.selectProvince(null);
      });
      this.inspectorPanel.querySelectorAll("[data-tax]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const policy = btn.getAttribute("data-tax");
          this.sim.setTaxPolicy(p.id, policy);
        });
      });
      this.inspectorPanel.querySelector("#btn-up-guild")?.addEventListener("click", () => {
        this.sim.upgradeGuild(p.id);
      });
      this.inspectorPanel.querySelector("#btn-up-court")?.addEventListener("click", () => {
        this.sim.upgradeCourt(p.id);
      });
    }
    renderRouteInspector(r) {
      const expectedGold = this.sim.computeCaravanGold(r);
      const escortCost = this.sim.getEscortCost();
      this.inspectorPanel.innerHTML = `
      <div class="inspector-header">
        <div>
          <h3 class="inspector-title">${r.name}</h3>
          <div class="inspector-sub">Caravan Value: ${expectedGold}g per trip ${r.lowlandBlockaded ? "\u2022 Lowland Customs Blockade!" : ""}</div>
        </div>
        <button id="btn-close-inspector" class="close-btn" aria-label="Close">&times;</button>
      </div>

      <div class="control-section">
        <div class="control-section-head">
          <span>Route Path: ${r.useMountainPass ? "Mountain Pass Detour" : "Lowland Imperial Road"}</span>
        </div>
        <div class="control-desc">
          ${r.useMountainPass ? "Caravans earn +60% gold through high mountain markets, but face outlaw ambushes unless guarded!" : r.lowlandBlockaded ? "Lowland customs delays are slowing caravans (-45% profit). Reroute through the Mountain Pass to bypass!" : "Safe, steady lowland road. Switch to the Mountain Pass Detour for +60% caravan profits."}
        </div>
        <div class="action-row">
          <button id="btn-toggle-detour" class="btn ${r.useMountainPass ? "btn-ghost" : "btn-primary"} btn-sm" data-tip-title="Reroute Caravan" data-tip-body="Switch between the safer Lowland Road and the high-profit Mountain Pass Detour.">
            ${r.useMountainPass ? "Return to Lowland Road" : "Reroute via Mountain Pass (+60%)"}
          </button>
        </div>
      </div>

      <div class="control-section">
        <div class="control-section-head">
          <span>Imperial Musketeer Escort Patrol</span>
        </div>
        <div class="control-desc">
          ${r.escortAssigned ? "Musketeer Patrol active! Outlaw ambushes on this route will be repelled (Upkeep: 12g/season)." : `Recruit a salaried Imperial Musketeer Escort (${escortCost}g, upkeep 12g/season) to guard mountain caravans.`}
        </div>
        <div class="action-row">
          <button id="btn-toggle-escort" class="btn ${r.escortAssigned ? "btn-ruby" : "btn-emerald"} btn-sm" ${!r.escortAssigned && this.sim.metrics.gold < escortCost ? "disabled" : ""} data-tip-title="Musketeer Escort Patrol" data-tip-body="Trained gunpowder escorts repel mountain bandits and protect your caravan gold.">
            ${r.escortAssigned ? "Recall Musketeer Escort" : `Assign Musketeer Escort (${escortCost}g)`}
          </button>
        </div>
      </div>
    `;
      this.inspectorPanel.querySelector("#btn-close-inspector")?.addEventListener("click", () => {
        this.sim.selectRoute(null);
      });
      this.inspectorPanel.querySelector("#btn-toggle-detour")?.addEventListener("click", () => {
        this.sim.toggleMountainDetour(r.id);
      });
      this.inspectorPanel.querySelector("#btn-toggle-escort")?.addEventListener("click", () => {
        this.sim.toggleEscortPatrol(r.id);
      });
    }
  };

  // src/main.ts
  var SAVE_KEY = "ccc_imperial_save_v1";
  async function bootstrap() {
    void document.fonts?.ready?.catch(() => {
    });
    const sim = new Simulation();
    const audio = new AudioController();
    void audio.preload();
    const mapScene = new MapScene();
    mapScene.bindSimulation(sim);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0c1a33",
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
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    let savedPayload = null;
    try {
      savedPayload = await loadState(SAVE_KEY, null);
    } catch {
      savedPayload = null;
    }
    const ui = new OverlayUI(sim, audio, {
      onStartNew: () => {
        void deleteState(SAVE_KEY);
        sim.resetNewGame();
      },
      onContinue: () => {
        if (savedPayload) {
          sim.hydrateFromSave(savedPayload);
        } else {
          sim.resetNewGame();
        }
      }
    });
    if (savedPayload && savedPayload.schemaVersion === 1) {
      ui.setHasSavedGame(true);
    }
    registerAutoSave(
      () => {
        if (sim.screen === "playing") {
          return { [SAVE_KEY]: sim.buildSavePayload() };
        }
        return void 0;
      },
      { intervalMs: 12e3 }
    );
    sim.on("screenChanged", () => {
      if (sim.screen === "playing") {
        void saveState(SAVE_KEY, sim.buildSavePayload());
      }
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        sim.paused = !sim.paused;
        ui.render();
      } else if (e.code === "Escape") {
        sim.selectProvince(null);
        sim.selectRoute(null);
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
      }
    });
    const handle = {
      get state() {
        const m = sim.metrics;
        return {
          screen: sim.screen,
          score: m.score,
          lives: Math.max(0, Math.round(m.stability)),
          gold: Math.round(m.gold),
          stability: Math.round(m.stability),
          tradeVitality: Math.round(m.tradeVitality),
          publicTrust: Math.round(m.publicTrust),
          wondersBuilt: m.wondersBuilt,
          selectedProvinceId: sim.selectedProvinceId,
          selectedRouteId: sim.selectedRouteId,
          player: { x: 1024, y: 512 }
        };
      },
      sim(seconds) {
        const stepDt = 1 / 30;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(stepDt, remaining);
          sim.step(dt);
          remaining -= dt;
        }
      },
      pause() {
        sim.paused = true;
        ui.render();
      },
      resume() {
        sim.paused = false;
        ui.render();
      },
      selectProvince(id) {
        sim.selectProvince(id);
      },
      selectRoute(id) {
        sim.selectRoute(id);
      },
      startGame() {
        sim.resetNewGame();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWNFUjVpMC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWFwU2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9BdWRpb0NvbnRyb2xsZXIudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZGF0YS93b3JsZERhdGEudHMiLCAiLi4vc3JjL3N5c3RlbXMvU2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkvT3ZlcmxheVVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBkZWxldGVTdGF0ZSwgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE1hcFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTWFwU2NlbmUnO1xuaW1wb3J0IHsgQXVkaW9Db250cm9sbGVyIH0gZnJvbSAnLi9zeXN0ZW1zL0F1ZGlvQ29udHJvbGxlcic7XG5pbXBvcnQgeyBTaW11bGF0aW9uIH0gZnJvbSAnLi9zeXN0ZW1zL1NpbXVsYXRpb24nO1xuaW1wb3J0IHsgT3ZlcmxheVVJIH0gZnJvbSAnLi91aS9PdmVybGF5VUknO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSwgU2F2ZVBheWxvYWQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnY2NjX2ltcGVyaWFsX3NhdmVfdjEnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEtpY2sgb2ZmIGZvbnQgcmVhZGluZXNzIHdpdGhvdXQgYmxvY2tpbmcgUGhhc2VyIHNjZW5lIHByZWxvYWRcbiAgdm9pZCBkb2N1bWVudC5mb250cz8ucmVhZHk/LmNhdGNoKCgpID0+IHt9KTtcblxuICBjb25zdCBzaW0gPSBuZXcgU2ltdWxhdGlvbigpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgbWFwU2NlbmUgPSBuZXcgTWFwU2NlbmUoKTtcbiAgbWFwU2NlbmUuYmluZFNpbXVsYXRpb24oc2ltKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBjMWEzMycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFttYXBTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBsZXQgc2F2ZWRQYXlsb2FkOiBTYXZlUGF5bG9hZCB8IG51bGwgPSBudWxsO1xuICB0cnkge1xuICAgIHNhdmVkUGF5bG9hZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlUGF5bG9hZCB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgfSBjYXRjaCB7XG4gICAgc2F2ZWRQYXlsb2FkID0gbnVsbDtcbiAgfVxuXG4gIGNvbnN0IHVpID0gbmV3IE92ZXJsYXlVSShzaW0sIGF1ZGlvLCB7XG4gICAgb25TdGFydE5ldzogKCkgPT4ge1xuICAgICAgdm9pZCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG4gICAgICBzaW0ucmVzZXROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBvbkNvbnRpbnVlOiAoKSA9PiB7XG4gICAgICBpZiAoc2F2ZWRQYXlsb2FkKSB7XG4gICAgICAgIHNpbS5oeWRyYXRlRnJvbVNhdmUoc2F2ZWRQYXlsb2FkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNpbS5yZXNldE5ld0dhbWUoKTtcbiAgICAgIH1cbiAgICB9LFxuICB9KTtcblxuICBpZiAoc2F2ZWRQYXlsb2FkICYmIHNhdmVkUGF5bG9hZC5zY2hlbWFWZXJzaW9uID09PSAxKSB7XG4gICAgdWkuc2V0SGFzU2F2ZWRHYW1lKHRydWUpO1xuICB9XG5cbiAgLy8gQXV0by1zYXZlIGFjdGl2ZSByZWlnbiBwZXJpb2RpY2FsbHkgYW5kIG9uIHRhYiBjbG9zZVxuICByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+IHtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgcmV0dXJuIHsgW1NBVkVfS0VZXTogc2ltLmJ1aWxkU2F2ZVBheWxvYWQoKSB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICB9LFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICApO1xuXG4gIHNpbS5vbignc2NyZWVuQ2hhbmdlZCcsICgpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgc2ltLmJ1aWxkU2F2ZVBheWxvYWQoKSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKFNwYWNlID0gcGF1c2UsIEVzYyA9IGNsb3NlIGluc3BlY3RvciwgTSA9IG11dGUpXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc2ltLnBhdXNlZCA9ICFzaW0ucGF1c2VkO1xuICAgICAgdWkucmVuZGVyKCk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdFc2NhcGUnKSB7XG4gICAgICBzaW0uc2VsZWN0UHJvdmluY2UobnVsbCk7XG4gICAgICBzaW0uc2VsZWN0Um91dGUobnVsbCk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBtID0gc2ltLm1ldHJpY3M7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBtLnNjb3JlLFxuICAgICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChtLnN0YWJpbGl0eSkpLFxuICAgICAgICBnb2xkOiBNYXRoLnJvdW5kKG0uZ29sZCksXG4gICAgICAgIHN0YWJpbGl0eTogTWF0aC5yb3VuZChtLnN0YWJpbGl0eSksXG4gICAgICAgIHRyYWRlVml0YWxpdHk6IE1hdGgucm91bmQobS50cmFkZVZpdGFsaXR5KSxcbiAgICAgICAgcHVibGljVHJ1c3Q6IE1hdGgucm91bmQobS5wdWJsaWNUcnVzdCksXG4gICAgICAgIHdvbmRlcnNCdWlsdDogbS53b25kZXJzQnVpbHQsXG4gICAgICAgIHNlbGVjdGVkUHJvdmluY2VJZDogc2ltLnNlbGVjdGVkUHJvdmluY2VJZCxcbiAgICAgICAgc2VsZWN0ZWRSb3V0ZUlkOiBzaW0uc2VsZWN0ZWRSb3V0ZUlkLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMTAyNCwgeTogNTEyIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcER0ID0gMSAvIDMwO1xuICAgICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgd2hpbGUgKHJlbWFpbmluZyA+IDApIHtcbiAgICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwRHQsIHJlbWFpbmluZyk7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHVpLnJlbmRlcigpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdWkucmVuZGVyKCk7XG4gICAgfSxcbiAgICBzZWxlY3RQcm92aW5jZShpZDogc3RyaW5nKSB7XG4gICAgICBzaW0uc2VsZWN0UHJvdmluY2UoaWQpO1xuICAgIH0sXG4gICAgc2VsZWN0Um91dGUoaWQ6IHN0cmluZykge1xuICAgICAgc2ltLnNlbGVjdFJvdXRlKGlkKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNpbS5yZXNldE5ld0dhbWUoKTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTaW11bGF0aW9uIH0gZnJvbSAnLi4vc3lzdGVtcy9TaW11bGF0aW9uJztcbmltcG9ydCB7IFByb3ZpbmNlLCBUcmFkZVJvdXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBNQVBfVyA9IDIwNDg7XG5jb25zdCBNQVBfSCA9IDEwMjQ7XG5cbmludGVyZmFjZSBSb3V0ZUJhZGdlTm9kZXMge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIENpdHlOb2RlcyB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgd29uZGVySWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwbGF0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBuYW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGFsZXJ0VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmV4cG9ydCBjbGFzcyBNYXBTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBtYXBJbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcm91dGVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjaXR5Tm9kZXMgPSBuZXcgTWFwPHN0cmluZywgQ2l0eU5vZGVzPigpO1xuICBwcml2YXRlIHJvdXRlQmFkZ2VzID0gbmV3IE1hcDxzdHJpbmcsIFJvdXRlQmFkZ2VOb2Rlcz4oKTtcbiAgcHJpdmF0ZSBjYXJhdmFuU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlPigpO1xuICBwcml2YXRlIGVzY29ydFNwcml0ZXMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZT4oKTtcbiAgcHJpdmF0ZSBiYW5kaXRTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU+KCk7XG4gIHByaXZhdGUgYW5pbU9yaWdpbnMgPSBuZXcgTWFwPHN0cmluZywgW251bWJlciwgbnVtYmVyXT4oKTtcblxuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFggPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0WSA9IDA7XG4gIHByaXZhdGUgcHVsc2VDbG9jayA9IDA7XG5cbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZT86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRTa2lybWlzaD86IChyb3V0ZUlkOiBzdHJpbmcsIHJlcGVsbGVkOiBib29sZWFuLCBnb2xkTG9zdDogbnVtYmVyKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kRGVsaXZlcmVkPzogKHJvdXRlSWQ6IHN0cmluZywgcHJvdmluY2VJZDogc3RyaW5nLCBnb2xkOiBudW1iZXIpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdNYXBTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZFNpbXVsYXRpb24oc2ltOiBTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICAvLyBMb2FkIGJhc2UgbWFwIGFuZCBzcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbXBlcmlhbF9tYXAnLCAnYXNzZXRzL2JhY2tncm91bmRzL2ltcGVyaWFsX21hcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NpdHlfb3R0b21hbicsICdhc3NldHMvc3ByaXRlcy9jaXR5X290dG9tYW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaXR5X3NhZmF2aWQnLCAnYXNzZXRzL3Nwcml0ZXMvY2l0eV9zYWZhdmlkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2l0eV9tdWdoYWwnLCAnYXNzZXRzL3Nwcml0ZXMvY2l0eV9tdWdoYWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b25kZXJfbW9zcXVlJywgJ2Fzc2V0cy9zcHJpdGVzL3dvbmRlcl9tb3NxdWUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b25kZXJfY2FyYXZhbnNlcmFpJywgJ2Fzc2V0cy9zcHJpdGVzL3dvbmRlcl9jYXJhdmFuc2VyYWkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b25kZXJfZ2FyZGVuJywgJ2Fzc2V0cy9zcHJpdGVzL3dvbmRlcl9nYXJkZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJhdmFuX2lkbGUnLCAnYXNzZXRzL2NhcmF2YW5faWRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ211c2tldGVlcl9pZGxlJywgJ2Fzc2V0cy9tdXNrZXRlZXJfaWRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhbmRpdF9pZGxlJywgJ2Fzc2V0cy9iYW5kaXRfaWRsZS5wbmcnKTtcblxuICAgIC8vIExvYWQgYW5pbWF0ZWQgc3ByaXRlIHBhY2tzIChncmFjZWZ1bGx5IGlnbm9yZWQgaWYgbWlzc2luZylcbiAgICBjb25zdCBhbmltcyA9IFsnY2FyYXZhbl93YWxrJywgJ211c2tldGVlcl93YWxrJywgJ211c2tldGVlcl9maXJlJywgJ2JhbmRpdF93YWxrJ107XG4gICAgZm9yIChjb25zdCBhbmltIG9mIGFuaW1zKSB7XG4gICAgICB0aGlzLmxvYWQucGFjayhgJHthbmltfV9wYWNrYCwgYGFzc2V0cy8ke2FuaW19L3BhY2suanNvbmApO1xuICAgIH1cbiAgICB0aGlzLmxvYWQub24oJ2xvYWRlcnJvcicsICgpID0+IHtcbiAgICAgIC8vIEZhbGwgYmFjayBzaWxlbnRseSB0byBzdGF0aWMgaWRsZSBzcHJpdGVzIGlmIGFuIGFuaW1hdGlvbiBwYWNrIGlzIHVuYXZhaWxhYmxlXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gMDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSAwO1xuICAgIHRoaXMuY2FtU3RhcnRYID0gMDtcbiAgICB0aGlzLmNhbVN0YXJ0WSA9IDA7XG4gICAgdGhpcy5wdWxzZUNsb2NrID0gMDtcblxuICAgIHRoaXMuY2l0eU5vZGVzLmNsZWFyKCk7XG4gICAgdGhpcy5yb3V0ZUJhZGdlcy5jbGVhcigpO1xuICAgIHRoaXMuY2FyYXZhblNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmVzY29ydFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmJhbmRpdFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmFuaW1PcmlnaW5zLmNsZWFyKCk7XG5cbiAgICAvLyBDYWNoZSBhbmltYXRpb24gb3JpZ2lucyBmcm9tIGFuaW1hdGlvbi5qc29uIG1hbmlmZXN0c1xuICAgIGZvciAoY29uc3QgYW5pbSBvZiBbJ2NhcmF2YW5fd2FsaycsICdtdXNrZXRlZXJfd2FsaycsICdtdXNrZXRlZXJfZmlyZScsICdiYW5kaXRfd2FsayddKSB7XG4gICAgICBjb25zdCBkYXRhID0gdGhpcy5jYWNoZS5qc29uLmdldChgJHthbmltfV9fYW5pbXNgKSBhcyB7IG9yaWdpbj86IFtudW1iZXIsIG51bWJlcl0gfSB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChkYXRhPy5vcmlnaW4gJiYgQXJyYXkuaXNBcnJheShkYXRhLm9yaWdpbikgJiYgZGF0YS5vcmlnaW4ubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHRoaXMuYW5pbU9yaWdpbnMuc2V0KGFuaW0sIFtkYXRhLm9yaWdpblswXSwgZGF0YS5vcmlnaW5bMV1dKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYW5pbU9yaWdpbnMuc2V0KGFuaW0sIFswLjUsIDAuOTJdKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgTUFQX1csIE1BUF9IKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwYzFhMzMnKTtcblxuICAgIHRoaXMubWFwSW1nID0gdGhpcy5hZGQuaW1hZ2UoTUFQX1cgLyAyLCBNQVBfSCAvIDIsICdpbXBlcmlhbF9tYXAnKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnJvdXRlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuXG4gICAgdGhpcy5jcmVhdGVDaXRpZXMoKTtcbiAgICB0aGlzLmNyZWF0ZVJvdXRlQmFkZ2VzKCk7XG4gICAgdGhpcy5zZXR1cENhbWVyYUlucHV0KCk7XG5cbiAgICB0aGlzLmJvdW5kUmVzaXplID0gKCkgPT4gdGhpcy5maXRDYW1lcmFUb1ZpZXdwb3J0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgdGhpcy5maXRDYW1lcmFUb1ZpZXdwb3J0KCk7XG5cbiAgICAvLyBIb29rIHNpbXVsYXRpb24gVkZYIGV2ZW50c1xuICAgIHRoaXMuYm91bmREZWxpdmVyZWQgPSAoX3JvdXRlSWQsIHByb3ZpbmNlSWQsIGdvbGQpID0+IHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNpbS5wcm92aW5jZXMuZmluZCgoeCkgPT4geC5pZCA9PT0gcHJvdmluY2VJZCk7XG4gICAgICBpZiAocCkge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHAubnggKiBNQVBfVywgcC5ueSAqIE1BUF9IIC0gNjQsIGArJHtnb2xkfWdgLCAnI2Y2ZDY3YScpO1xuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5ib3VuZFNraXJtaXNoID0gKHJvdXRlSWQsIHJlcGVsbGVkLCBnb2xkTG9zdCkgPT4ge1xuICAgICAgY29uc3QgciA9IHRoaXMuc2ltLnJvdXRlcy5maW5kKCh4KSA9PiB4LmlkID09PSByb3V0ZUlkKTtcbiAgICAgIGlmICghcikgcmV0dXJuO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmdldFJvdXRlUG9pbnQociwgMC41KTtcbiAgICAgIHRoaXMuc3Bhd25Ta2lybWlzaEZsYXNoKHB0LngsIHB0LnksIHJlcGVsbGVkKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHB0LngsXG4gICAgICAgIHB0LnkgLSA0NixcbiAgICAgICAgcmVwZWxsZWQgPyAnQW1idXNoIFJlcGVsbGVkIScgOiBgLSR7Z29sZExvc3R9ZyBSYWlkZWQhYCxcbiAgICAgICAgcmVwZWxsZWQgPyAnIzdlZTNiOCcgOiAnI2ZmOGM5OCdcbiAgICAgICk7XG4gICAgfTtcbiAgICB0aGlzLnNpbS5vbignY2FyYXZhbkRlbGl2ZXJlZCcsIHRoaXMuYm91bmREZWxpdmVyZWQpO1xuICAgIHRoaXMuc2ltLm9uKCdza2lybWlzaCcsIHRoaXMuYm91bmRTa2lybWlzaCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kUmVzaXplKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgICBpZiAodGhpcy5ib3VuZERlbGl2ZXJlZCkgdGhpcy5zaW0ub2ZmKCdjYXJhdmFuRGVsaXZlcmVkJywgdGhpcy5ib3VuZERlbGl2ZXJlZCk7XG4gICAgICBpZiAodGhpcy5ib3VuZFNraXJtaXNoKSB0aGlzLnNpbS5vZmYoJ3NraXJtaXNoJywgdGhpcy5ib3VuZFNraXJtaXNoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZml0Q2FtZXJhVG9WaWV3cG9ydCgpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gRml0IGZ1bGwgZW1waXJlIGNsZWFubHkgb24gbGFuZHNjYXBlOyBvbiBwb3J0cmFpdCBwaG9uZXMgem9vbSBjb21mb3J0YWJseSBzbyBjaXRpZXMgc3RheSBsYXJnZSAmIHBhbm5hYmxlXG4gICAgY29uc3Qgem9vbVggPSB2dyAvIE1BUF9XO1xuICAgIGNvbnN0IHpvb21ZID0gdmggLyBNQVBfSDtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdmggPiB2dztcbiAgICBjb25zdCB6b29tID0gaXNQb3J0cmFpdFxuICAgICAgPyBNYXRoLm1heCh6b29tWSAqIDAuOTIsIDAuNTYpXG4gICAgICA6IE1hdGgubWF4KHpvb21YLCB6b29tWSk7XG5cbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICBjYW0uY2VudGVyT24oTUFQX1cgKiAwLjU0LCBNQVBfSCAqIDAuNDkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cENhbWVyYUlucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgIHRoaXMuY2FtU3RhcnRYID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWDtcbiAgICAgIHRoaXMuY2FtU3RhcnRZID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZyB8fCAhcG9pbnRlci5pc0Rvd24pIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5kcmFnU3RhcnRYO1xuICAgICAgY29uc3QgZHkgPSBwb2ludGVyLnkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kcmFnTW92ZWQpIHtcbiAgICAgICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgICAgIGNhbS5zY3JvbGxYID0gdGhpcy5jYW1TdGFydFggLSBkeCAvIGNhbS56b29tO1xuICAgICAgICBjYW0uc2Nyb2xsWSA9IHRoaXMuY2FtU3RhcnRZIC0gZHkgLyBjYW0uem9vbTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICd3aGVlbCcsXG4gICAgICAoX3A6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfZ286IHVua25vd24sIF9keDogbnVtYmVyLCBkZWx0YVk6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICAgICAgY29uc3QgbWluWm9vbSA9IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggLyBNQVBfVywgdGhpcy5zY2FsZS5oZWlnaHQgLyBNQVBfSCk7XG4gICAgICAgIGNvbnN0IG5leHRab29tID0gUGhhc2VyLk1hdGguQ2xhbXAoY2FtLnpvb20gLSBkZWx0YVkgKiAwLjAwMDcsIE1hdGgubWF4KDAuNDUsIG1pblpvb20pLCAxLjQ1KTtcbiAgICAgICAgY2FtLnNldFpvb20obmV4dFpvb20pO1xuICAgICAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNpdGllcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zaW0ucHJvdmluY2VzKSB7XG4gICAgICBjb25zdCBjeCA9IHAubnggKiBNQVBfVztcbiAgICAgIGNvbnN0IGN5ID0gcC5ueSAqIE1BUF9IO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBjeSkuc2V0RGVwdGgoMTIpO1xuXG4gICAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC00LCBwLnNwcml0ZUtleSkuc2V0U2NhbGUoMC40OCk7XG5cbiAgICAgIGNvbnN0IHdvbmRlckljb24gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoNTYsIC00MiwgJ3dvbmRlcl9tb3NxdWUnKVxuICAgICAgICAuc2V0U2NhbGUoMC4yOClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBwbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBuYW1lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDU2LCBwLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y2ZWJkNCcsXG4gICAgICAgICAgc3Ryb2tlOiAnIzBjMWEzMycsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3QgYWxlcnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTY4LCAnVEFYIFJFVk9MVCEnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmRmZTInLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyM5ZTJhMzgnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIC8vIERyYXcgbmFtZXBsYXRlIGJhY2tpbmdcbiAgICAgIGNvbnN0IHB3ID0gbmFtZVRleHQud2lkdGggKyAyMDtcbiAgICAgIHBsYXRlLmZpbGxTdHlsZSgweDE0Mjg0YiwgMC45Mik7XG4gICAgICBwbGF0ZS5saW5lU3R5bGUoMiwgMHhkOWE0NDEsIDAuOSk7XG4gICAgICBwbGF0ZS5maWxsUm91bmRlZFJlY3QoLXB3IC8gMiwgNDIsIHB3LCAyOCwgNyk7XG4gICAgICBwbGF0ZS5zdHJva2VSb3VuZGVkUmVjdCgtcHcgLyAyLCA0MiwgcHcsIDI4LCA3KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmluZywgc3ByaXRlLCB3b25kZXJJY29uLCBwbGF0ZSwgbmFtZVRleHQsIGFsZXJ0VGV4dF0pO1xuXG4gICAgICBzcHJpdGUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgc3ByaXRlLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmRyYWdNb3ZlZCB8fCB0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RQcm92aW5jZShwLmlkKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmNpdHlOb2Rlcy5zZXQocC5pZCwge1xuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgcmluZyxcbiAgICAgICAgd29uZGVySWNvbixcbiAgICAgICAgcGxhdGUsXG4gICAgICAgIG5hbWVUZXh0LFxuICAgICAgICBhbGVydFRleHQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVJvdXRlQmFkZ2VzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnNpbS5yb3V0ZXMpIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRSb3V0ZVBvaW50KHIsIDAuNSk7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIocHQueCwgcHQueSkuc2V0RGVwdGgoMTUpO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnUm9hZCcsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y2ZWJkNCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgbGFiZWxdKTtcbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSgwLCAwLCAxMTgsIDM0KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5kcmFnTW92ZWQgfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0Um91dGUoci5pZCk7XG4gICAgICB9KTtcbiAgICAgIGNvbnRhaW5lci5hZGQoaGl0Wm9uZSk7XG5cbiAgICAgIHRoaXMucm91dGVCYWRnZXMuc2V0KHIuaWQsIHsgY29udGFpbmVyLCBiZywgbGFiZWwgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRQcm92aW5jZVBvcyhpZDogc3RyaW5nKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBwID0gdGhpcy5zaW0ucHJvdmluY2VzLmZpbmQoKHgpID0+IHguaWQgPT09IGlkKTtcbiAgICBpZiAoIXApIHJldHVybiB7IHg6IE1BUF9XIC8gMiwgeTogTUFQX0ggLyAyIH07XG4gICAgcmV0dXJuIHsgeDogcC5ueCAqIE1BUF9XLCB5OiBwLm55ICogTUFQX0ggfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Um91dGVQb2ludChyOiBUcmFkZVJvdXRlLCB0OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBkeDogbnVtYmVyOyBkeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldFByb3ZpbmNlUG9zKHIuZnJvbUlkKTtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRQcm92aW5jZVBvcyhyLnRvSWQpO1xuICAgIGNvbnN0IGN0cmwgPSByLnVzZU1vdW50YWluUGFzcyA/IHIubW91bnRhaW5DdHJsIDogci5sb3dsYW5kQ3RybDtcbiAgICBjb25zdCBjeCA9IGN0cmwubnggKiBNQVBfVztcbiAgICBjb25zdCBjeSA9IGN0cmwubnkgKiBNQVBfSDtcblxuICAgIGNvbnN0IHUgPSAxIC0gdDtcbiAgICBjb25zdCB4ID0gdSAqIHUgKiBhLnggKyAyICogdSAqIHQgKiBjeCArIHQgKiB0ICogYi54O1xuICAgIGNvbnN0IHkgPSB1ICogdSAqIGEueSArIDIgKiB1ICogdCAqIGN5ICsgdCAqIHQgKiBiLnk7XG4gICAgY29uc3QgZHggPSAyICogdSAqIChjeCAtIGEueCkgKyAyICogdCAqIChiLnggLSBjeCk7XG4gICAgY29uc3QgZHkgPSAyICogdSAqIChjeSAtIGEueSkgKyAyICogdCAqIChiLnkgLSBjeSk7XG4gICAgcmV0dXJuIHsgeCwgeSwgZHgsIGR5IH07XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMGMxYTMzJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNDApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0NCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDEzNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNraXJtaXNoRmxhc2goeDogbnVtYmVyLCB5OiBudW1iZXIsIHJlcGVsbGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAxNCwgcmVwZWxsZWQgPyAweDJlOTk3MyA6IDB4ZDE0NTU2LCAwLjY1KS5zZXREZXB0aCgzNSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICBzY2FsZTogMy40LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNjAwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gZGVsdGEgLyAxMDAwO1xuICAgIHRoaXMucHVsc2VDbG9jayArPSBkdDtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIHRoaXMuZHJhd1JvdXRlcygpO1xuICAgIHRoaXMudXBkYXRlQ2l0aWVzKCk7XG4gICAgdGhpcy51cGRhdGVSb3V0ZUJhZGdlcygpO1xuICAgIHRoaXMudXBkYXRlTW92aW5nVW5pdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JvdXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yb3V0ZUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnNpbS5yb3V0ZXMpIHtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNpbS5zZWxlY3RlZFJvdXRlSWQgPT09IHIuaWQ7XG4gICAgICBjb25zdCBjb2xvciA9IHIudXNlTW91bnRhaW5QYXNzXG4gICAgICAgID8gci5lc2NvcnRBc3NpZ25lZFxuICAgICAgICAgID8gMHgyZTk5NzNcbiAgICAgICAgICA6IDB4ZTM2YjRmXG4gICAgICAgIDogci5sb3dsYW5kQmxvY2thZGVkXG4gICAgICAgID8gMHhkMTQ1NTZcbiAgICAgICAgOiAweGYyYzk2YjtcblxuICAgICAgY29uc3Qgd2lkdGggPSBpc1NlbGVjdGVkID8gNiA6IDQ7XG4gICAgICBjb25zdCBzdGVwcyA9IDIyO1xuXG4gICAgICAvLyBEcmF3IHN1YnRsZSBkYXJrIGJhY2tpbmcgY3VydmUgZm9yIGNvbnRyYXN0IG92ZXIgcGFyY2htZW50IG1hcFxuICAgICAgZy5saW5lU3R5bGUod2lkdGggKyA0LCAweDBjMWEzMywgMC40NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0Um91dGVQb2ludChyLCBpIC8gc3RlcHMpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocHQueCwgcHQueSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8ocHQueCwgcHQueSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gRHJhdyBqZXdlbC10b25lZCBkYXNoZWQgcm91dGUgbGluZVxuICAgICAgZy5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBpc1NlbGVjdGVkID8gMSA6IDAuODgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSArPSAyKSB7XG4gICAgICAgIGNvbnN0IHAxID0gdGhpcy5nZXRSb3V0ZVBvaW50KHIsIGkgLyBzdGVwcyk7XG4gICAgICAgIGNvbnN0IHAyID0gdGhpcy5nZXRSb3V0ZVBvaW50KHIsIE1hdGgubWluKDEsIChpICsgMS4yNSkgLyBzdGVwcykpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgZy5saW5lVG8ocDIueCwgcDIueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2l0aWVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5wdWxzZUNsb2NrICogNC41KTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zaW0ucHJvdmluY2VzKSB7XG4gICAgICBjb25zdCBub2RlID0gdGhpcy5jaXR5Tm9kZXMuZ2V0KHAuaWQpO1xuICAgICAgaWYgKCFub2RlKSBjb250aW51ZTtcblxuICAgICAgbm9kZS5yaW5nLmNsZWFyKCk7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuc2ltLnNlbGVjdGVkUHJvdmluY2VJZCA9PT0gcC5pZDtcbiAgICAgIGlmIChzZWxlY3RlZCkge1xuICAgICAgICBub2RlLnJpbmcubGluZVN0eWxlKDQsIDB4ZjJjOTZiLCAwLjk1KTtcbiAgICAgICAgbm9kZS5yaW5nLnN0cm9rZUNpcmNsZSgwLCAtNCwgNjIgKyBwdWxzZSAqIDUpO1xuICAgICAgfSBlbHNlIGlmIChwLnJldm9sdEFjdGl2ZSkge1xuICAgICAgICBub2RlLnJpbmcubGluZVN0eWxlKDQsIDB4ZDE0NTU2LCAwLjcgKyBwdWxzZSAqIDAuMyk7XG4gICAgICAgIG5vZGUucmluZy5zdHJva2VDaXJjbGUoMCwgLTQsIDYwICsgcHVsc2UgKiA2KTtcbiAgICAgIH0gZWxzZSBpZiAocC51bnJlc3QgPiA0NSkge1xuICAgICAgICBub2RlLnJpbmcubGluZVN0eWxlKDMsIDB4ZTM2YjRmLCAwLjY1KTtcbiAgICAgICAgbm9kZS5yaW5nLnN0cm9rZUNpcmNsZSgwLCAtNCwgNTgpO1xuICAgICAgfVxuXG4gICAgICBub2RlLmFsZXJ0VGV4dC5zZXRWaXNpYmxlKHAucmV2b2x0QWN0aXZlKTtcblxuICAgICAgaWYgKHAud29uZGVyQnVpbHQpIHtcbiAgICAgICAgaWYgKG5vZGUud29uZGVySWNvbi50ZXh0dXJlLmtleSAhPT0gcC53b25kZXJCdWlsdCkge1xuICAgICAgICAgIG5vZGUud29uZGVySWNvbi5zZXRUZXh0dXJlKHAud29uZGVyQnVpbHQpO1xuICAgICAgICB9XG4gICAgICAgIG5vZGUud29uZGVySWNvbi5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbm9kZS53b25kZXJJY29uLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUm91dGVCYWRnZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMuc2ltLnJvdXRlcykge1xuICAgICAgY29uc3QgYmFkZ2UgPSB0aGlzLnJvdXRlQmFkZ2VzLmdldChyLmlkKTtcbiAgICAgIGlmICghYmFkZ2UpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmdldFJvdXRlUG9pbnQociwgMC41KTtcbiAgICAgIGJhZGdlLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwdC54LCBwdC55KTtcblxuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2ltLnNlbGVjdGVkUm91dGVJZCA9PT0gci5pZDtcbiAgICAgIGxldCB0ZXh0ID0gci51c2VNb3VudGFpblBhc3MgPyAnUGFzcyArNjAlJyA6ICdMb3dsYW5kJztcbiAgICAgIGlmIChyLmxvd2xhbmRCbG9ja2FkZWQgJiYgIXIudXNlTW91bnRhaW5QYXNzKSB0ZXh0ID0gJ0Jsb2NrYWRlZCEnO1xuICAgICAgaWYgKHIuZXNjb3J0QXNzaWduZWQpIHRleHQgKz0gJyBcdTI2MDUnO1xuICAgICAgYmFkZ2UubGFiZWwuc2V0VGV4dCh0ZXh0KTtcblxuICAgICAgY29uc3QgdyA9IE1hdGgubWF4KDg4LCBiYWRnZS5sYWJlbC53aWR0aCArIDE4KTtcbiAgICAgIGNvbnN0IGggPSAyNjtcbiAgICAgIGNvbnN0IGZpbGwgPSByLmxvd2xhbmRCbG9ja2FkZWQgJiYgIXIudXNlTW91bnRhaW5QYXNzXG4gICAgICAgID8gMHg5ZTJhMzhcbiAgICAgICAgOiByLnVzZU1vdW50YWluUGFzc1xuICAgICAgICA/IHIuZXNjb3J0QXNzaWduZWRcbiAgICAgICAgICA/IDB4MWY2ZjU0XG4gICAgICAgICAgOiAweDllM2IyNFxuICAgICAgICA6IDB4MTQyODRiO1xuICAgICAgY29uc3QgYm9yZGVyID0gaXNTZWxlY3RlZCA/IDB4ZmZmZmZmIDogMHhkOWE0NDE7XG5cbiAgICAgIGJhZGdlLmJnLmNsZWFyKCk7XG4gICAgICBiYWRnZS5iZy5maWxsU3R5bGUoZmlsbCwgMC45Mik7XG4gICAgICBiYWRnZS5iZy5saW5lU3R5bGUoaXNTZWxlY3RlZCA/IDIuNSA6IDEuNSwgYm9yZGVyLCAwLjk1KTtcbiAgICAgIGJhZGdlLmJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgNyk7XG4gICAgICBiYWRnZS5iZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgNyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNb3ZpbmdVbml0cygpOiB2b2lkIHtcbiAgICAvLyAxLiBDYXJhdmFuc1xuICAgIGNvbnN0IGFjdGl2ZUNhcmF2YW5JZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5zaW0uY2FyYXZhbnMpIHtcbiAgICAgIGFjdGl2ZUNhcmF2YW5JZHMuYWRkKGMuaWQpO1xuICAgICAgY29uc3Qgcm91dGUgPSB0aGlzLnNpbS5yb3V0ZXMuZmluZCgocikgPT4gci5pZCA9PT0gYy5yb3V0ZUlkKTtcbiAgICAgIGlmICghcm91dGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmdldFJvdXRlUG9pbnQocm91dGUsIGMucHJvZ3Jlc3MpO1xuICAgICAgbGV0IHNwID0gdGhpcy5jYXJhdmFuU3ByaXRlcy5nZXQoYy5pZCk7XG4gICAgICBpZiAoIXNwKSB7XG4gICAgICAgIGNvbnN0IGhhc0FuaW0gPSB0aGlzLmFuaW1zLmV4aXN0cygnY2FyYXZhbl93YWxrJyk7XG4gICAgICAgIHNwID0gdGhpcy5hZGQuc3ByaXRlKHB0LngsIHB0LnksIGhhc0FuaW0gPyAnY2FyYXZhbl93YWxrX19mMDAwJyA6ICdjYXJhdmFuX2lkbGUnKS5zZXREZXB0aCgyMCk7XG4gICAgICAgIGlmIChoYXNBbmltKSB7XG4gICAgICAgICAgY29uc3Qgb3JpZyA9IHRoaXMuYW5pbU9yaWdpbnMuZ2V0KCdjYXJhdmFuX3dhbGsnKSA/PyBbMC41LCAwLjkyXTtcbiAgICAgICAgICBzcC5zZXRPcmlnaW4ob3JpZ1swXSwgb3JpZ1sxXSkuc2V0U2NhbGUoMSkucGxheSgnY2FyYXZhbl93YWxrJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3Auc2V0T3JpZ2luKDAuNSwgMC44NSkuc2V0U2NhbGUoMSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYXJhdmFuU3ByaXRlcy5zZXQoYy5pZCwgc3ApO1xuICAgICAgfVxuICAgICAgc3Auc2V0UG9zaXRpb24ocHQueCwgcHQueSk7XG4gICAgICBjb25zdCB0cmF2ZWxEeCA9IHB0LmR4ICogYy5kaXJlY3Rpb247XG4gICAgICBzcC5zZXRGbGlwWCh0cmF2ZWxEeCA8IDApO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgW2lkLCBzcF0gb2YgdGhpcy5jYXJhdmFuU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlQ2FyYXZhbklkcy5oYXMoaWQpKSB7XG4gICAgICAgIHNwLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jYXJhdmFuU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIE11c2tldGVlciBFc2NvcnRzXG4gICAgY29uc3QgYWN0aXZlRXNjb3J0Um91dGVzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuc2ltLmVzY29ydHMpIHtcbiAgICAgIGFjdGl2ZUVzY29ydFJvdXRlcy5hZGQoZS5yb3V0ZUlkKTtcbiAgICAgIGNvbnN0IHJvdXRlID0gdGhpcy5zaW0ucm91dGVzLmZpbmQoKHIpID0+IHIuaWQgPT09IGUucm91dGVJZCk7XG4gICAgICBpZiAoIXJvdXRlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRSb3V0ZVBvaW50KHJvdXRlLCBlLnByb2dyZXNzKTtcbiAgICAgIGxldCBzcCA9IHRoaXMuZXNjb3J0U3ByaXRlcy5nZXQoZS5yb3V0ZUlkKTtcbiAgICAgIGlmICghc3ApIHtcbiAgICAgICAgY29uc3QgaGFzV2FsayA9IHRoaXMuYW5pbXMuZXhpc3RzKCdtdXNrZXRlZXJfd2FsaycpO1xuICAgICAgICBzcCA9IHRoaXMuYWRkLnNwcml0ZShwdC54LCBwdC55IC0gMTIsIGhhc1dhbGsgPyAnbXVza2V0ZWVyX3dhbGtfX2YwMDAnIDogJ211c2tldGVlcl9pZGxlJykuc2V0RGVwdGgoMjIpO1xuICAgICAgICBpZiAoaGFzV2Fsaykge1xuICAgICAgICAgIGNvbnN0IG9yaWcgPSB0aGlzLmFuaW1PcmlnaW5zLmdldCgnbXVza2V0ZWVyX3dhbGsnKSA/PyBbMC41LCAwLjkyXTtcbiAgICAgICAgICBzcC5zZXRPcmlnaW4ob3JpZ1swXSwgb3JpZ1sxXSkuc2V0U2NhbGUoMSkucGxheSgnbXVza2V0ZWVyX3dhbGsnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzcC5zZXRPcmlnaW4oMC41LCAwLjg1KS5zZXRTY2FsZSgxKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmVzY29ydFNwcml0ZXMuc2V0KGUucm91dGVJZCwgc3ApO1xuICAgICAgfVxuICAgICAgc3Auc2V0UG9zaXRpb24ocHQueCwgcHQueSAtIDEyKTtcbiAgICAgIGNvbnN0IHRyYXZlbER4ID0gcHQuZHggKiBlLmRpcmVjdGlvbjtcbiAgICAgIHNwLnNldEZsaXBYKHRyYXZlbER4IDwgMCk7XG5cbiAgICAgIGlmIChlLmZpcmluZ1RpbWVyID4gMCAmJiB0aGlzLmFuaW1zLmV4aXN0cygnbXVza2V0ZWVyX2ZpcmUnKSkge1xuICAgICAgICBpZiAoc3AuYW5pbXMuY3VycmVudEFuaW0/LmtleSAhPT0gJ211c2tldGVlcl9maXJlJykge1xuICAgICAgICAgIGNvbnN0IG9yaWcgPSB0aGlzLmFuaW1PcmlnaW5zLmdldCgnbXVza2V0ZWVyX2ZpcmUnKSA/PyBbMC41LCAwLjkyXTtcbiAgICAgICAgICBzcC5zZXRPcmlnaW4ob3JpZ1swXSwgb3JpZ1sxXSkucGxheSgnbXVza2V0ZWVyX2ZpcmUnKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLmFuaW1zLmV4aXN0cygnbXVza2V0ZWVyX3dhbGsnKSkge1xuICAgICAgICBpZiAoc3AuYW5pbXMuY3VycmVudEFuaW0/LmtleSAhPT0gJ211c2tldGVlcl93YWxrJykge1xuICAgICAgICAgIGNvbnN0IG9yaWcgPSB0aGlzLmFuaW1PcmlnaW5zLmdldCgnbXVza2V0ZWVyX3dhbGsnKSA/PyBbMC41LCAwLjkyXTtcbiAgICAgICAgICBzcC5zZXRPcmlnaW4ob3JpZ1swXSwgb3JpZ1sxXSkucGxheSgnbXVza2V0ZWVyX3dhbGsnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgW3JvdXRlSWQsIHNwXSBvZiB0aGlzLmVzY29ydFNwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUVzY29ydFJvdXRlcy5oYXMocm91dGVJZCkpIHtcbiAgICAgICAgc3AuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmVzY29ydFNwcml0ZXMuZGVsZXRlKHJvdXRlSWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIEJhbmRpdHMgYXBwZWFyaW5nIGR1cmluZyBtb3VudGFpbiBwYXNzIHJhaWRzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMuc2ltLnJvdXRlcykge1xuICAgICAgbGV0IGIgPSB0aGlzLmJhbmRpdFNwcml0ZXMuZ2V0KHIuaWQpO1xuICAgICAgaWYgKHIuYWN0aXZlUmFpZFRpbWVyID4gMCkge1xuICAgICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0Um91dGVQb2ludChyLCAwLjUpO1xuICAgICAgICBpZiAoIWIpIHtcbiAgICAgICAgICBjb25zdCBoYXNBbmltID0gdGhpcy5hbmltcy5leGlzdHMoJ2JhbmRpdF93YWxrJyk7XG4gICAgICAgICAgYiA9IHRoaXMuYWRkLnNwcml0ZShwdC54ICsgMjYsIHB0LnkgLSA4LCBoYXNBbmltID8gJ2JhbmRpdF93YWxrX19mMDAwJyA6ICdiYW5kaXRfaWRsZScpLnNldERlcHRoKDIzKTtcbiAgICAgICAgICBpZiAoaGFzQW5pbSkge1xuICAgICAgICAgICAgY29uc3Qgb3JpZyA9IHRoaXMuYW5pbU9yaWdpbnMuZ2V0KCdiYW5kaXRfd2FsaycpID8/IFswLjUsIDAuOTJdO1xuICAgICAgICAgICAgYi5zZXRPcmlnaW4ob3JpZ1swXSwgb3JpZ1sxXSkuc2V0U2NhbGUoMSkucGxheSgnYmFuZGl0X3dhbGsnKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgYi5zZXRPcmlnaW4oMC41LCAwLjg1KS5zZXRTY2FsZSgxKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5iYW5kaXRTcHJpdGVzLnNldChyLmlkLCBiKTtcbiAgICAgICAgfVxuICAgICAgICBiLnNldFBvc2l0aW9uKHB0LnggKyAyNiwgcHQueSAtIDgpO1xuICAgICAgICBiLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGIpIHtcbiAgICAgICAgYi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdjb2luJ1xuICB8ICdjb3VydCdcbiAgfCAnbXVza2V0J1xuICB8ICdyYWlkJ1xuICB8ICd3b25kZXInXG4gIHwgJ3Jldm9sdCc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhcnRlZEJnbSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NjY19hdWRpb19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ21fY291cnQ6ICdhc3NldHMvYXVkaW8vaW1wZXJpYWxfY291cnRfYmdtLm1wMycsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgICBjb2luOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb2luLndhdicsXG4gICAgICAgIGNvdXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9jb3VydC53YXYnLFxuICAgICAgICBtdXNrZXQ6ICdhc3NldHMvYXVkaW8vc2Z4X211c2tldC53YXYnLFxuICAgICAgICByYWlkOiAnYXNzZXRzL2F1ZGlvL3NmeF9yYWlkLndhdicsXG4gICAgICAgIHdvbmRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfd29uZGVyLndhdicsXG4gICAgICAgIHJldm9sdDogJ2Fzc2V0cy9hdWRpby9zZnhfcmV2b2x0LndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhaWwgZ3JhY2VmdWxseSBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuc3RhcnRlZEJnbSkge1xuICAgICAgdGhpcy5zdGFydGVkQmdtID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtX2NvdXJ0JywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNTUsXG4gICAgICByYXRlOiBvcHRzPy5yYXRlID8/IDEsXG4gICAgICBqaXR0ZXI6IDAuMDQsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuc3RhcnRlZEJnbSkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBDb25jZXB0RW50cnksIENvbmNlcHRJZCwgUHJvdmluY2UsIFRyYWRlUm91dGUsIFR1dG9yaWFsU3RlcCwgV29uZGVyRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0VBU09OUyA9IFsnU3ByaW5nJywgJ1N1bW1lcicsICdBdXR1bW4nLCAnV2ludGVyJ10gYXMgY29uc3Q7XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsUHJvdmluY2VzKCk6IFByb3ZpbmNlW10ge1xuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIGlkOiAncnVtZWxpYScsXG4gICAgICBuYW1lOiAnUnVtZWxpYSAmIEFkcmlhbm9wbGUnLFxuICAgICAgcmVnaW9uTGFiZWw6ICdXZXN0ZXJuIEJhbGthbiBDcm9zc3JvYWRzJyxcbiAgICAgIHRyYWRpdGlvbjogJ290dG9tYW4nLFxuICAgICAgc3ByaXRlS2V5OiAnY2l0eV9vdHRvbWFuJyxcbiAgICAgIG54OiAwLjI1LFxuICAgICAgbnk6IDAuMjcsXG4gICAgICBjb21tdW5pdGllczogJ0dyZWVrLCBTbGF2aWMsIEpld2lzaCAmIFR1cmtpc2ggYXJ0aXNhbnMnLFxuICAgICAgdGF4UG9saWN5OiAnemFidF9mYWlyJyxcbiAgICAgIGd1aWxkTGV2ZWw6IDEsXG4gICAgICBjb3VydExldmVsOiAxLFxuICAgICAgcHJvc3Blcml0eTogNjYsXG4gICAgICB1bnJlc3Q6IDE0LFxuICAgICAgcmV2b2x0QWN0aXZlOiBmYWxzZSxcbiAgICAgIHdvbmRlckJ1aWx0OiBudWxsLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdhbmF0b2xpYScsXG4gICAgICBuYW1lOiAnQnVyc2EgJiBBbmF0b2xpYScsXG4gICAgICByZWdpb25MYWJlbDogJ1dlc3Rlcm4gU2lsayBIZWFydGxhbmQnLFxuICAgICAgdHJhZGl0aW9uOiAnb3R0b21hbicsXG4gICAgICBzcHJpdGVLZXk6ICdjaXR5X290dG9tYW4nLFxuICAgICAgbng6IDAuNDAsXG4gICAgICBueTogMC40MyxcbiAgICAgIGNvbW11bml0aWVzOiAnU2lsayB3ZWF2ZXJzLCBBcm1lbmlhbiBtZXJjaGFudHMgJiBndWlsZCBtYXN0ZXJzJyxcbiAgICAgIHRheFBvbGljeTogJ21vZGVyYXRlJyxcbiAgICAgIGd1aWxkTGV2ZWw6IDIsXG4gICAgICBjb3VydExldmVsOiAxLFxuICAgICAgcHJvc3Blcml0eTogNzIsXG4gICAgICB1bnJlc3Q6IDE4LFxuICAgICAgcmV2b2x0QWN0aXZlOiBmYWxzZSxcbiAgICAgIHdvbmRlckJ1aWx0OiBudWxsLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdpc2ZhaGFuJyxcbiAgICAgIG5hbWU6ICdJc2ZhaGFuICYgUGxhdGVhdScsXG4gICAgICByZWdpb25MYWJlbDogJ0NlbnRyYWwgSGlnaGxhbmQgQ2FwaXRhbCcsXG4gICAgICB0cmFkaXRpb246ICdzYWZhdmlkJyxcbiAgICAgIHNwcml0ZUtleTogJ2NpdHlfc2FmYXZpZCcsXG4gICAgICBueDogMC41NCxcbiAgICAgIG55OiAwLjU0LFxuICAgICAgY29tbXVuaXRpZXM6ICdQZXJzaWFuIHRpbGVtYWtlcnMsIGNhcnBldCBndWlsZHMgJiBjYXJhdmFuIGJyb2tlcnMnLFxuICAgICAgdGF4UG9saWN5OiAnemFidF9mYWlyJyxcbiAgICAgIGd1aWxkTGV2ZWw6IDIsXG4gICAgICBjb3VydExldmVsOiAyLFxuICAgICAgcHJvc3Blcml0eTogNzUsXG4gICAgICB1bnJlc3Q6IDEyLFxuICAgICAgcmV2b2x0QWN0aXZlOiBmYWxzZSxcbiAgICAgIHdvbmRlckJ1aWx0OiBudWxsLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdraG9yYXNhbicsXG4gICAgICBuYW1lOiAnS2hvcmFzYW4gUGFzcycsXG4gICAgICByZWdpb25MYWJlbDogJ05vcnRoZXJuIE1vdW50YWluIEdhdGV3YXknLFxuICAgICAgdHJhZGl0aW9uOiAnc2FmYXZpZCcsXG4gICAgICBzcHJpdGVLZXk6ICdjaXR5X3NhZmF2aWQnLFxuICAgICAgbng6IDAuNjMsXG4gICAgICBueTogMC4zMCxcbiAgICAgIGNvbW11bml0aWVzOiAnSGlnaGxhbmQgaGVyZGVycywgYXN0cm9ub21lcnMgJiBzaWxrIGNvdXJpZXJzJyxcbiAgICAgIHRheFBvbGljeTogJ21vZGVyYXRlJyxcbiAgICAgIGd1aWxkTGV2ZWw6IDEsXG4gICAgICBjb3VydExldmVsOiAxLFxuICAgICAgcHJvc3Blcml0eTogNjAsXG4gICAgICB1bnJlc3Q6IDI0LFxuICAgICAgcmV2b2x0QWN0aXZlOiBmYWxzZSxcbiAgICAgIHdvbmRlckJ1aWx0OiBudWxsLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdsYWhvcmUnLFxuICAgICAgbmFtZTogJ0xhaG9yZSAmIFB1bmphYicsXG4gICAgICByZWdpb25MYWJlbDogJ0Vhc3Rlcm4gUml2ZXIgQ2l0YWRlbCcsXG4gICAgICB0cmFkaXRpb246ICdtdWdoYWwnLFxuICAgICAgc3ByaXRlS2V5OiAnY2l0eV9tdWdoYWwnLFxuICAgICAgbng6IDAuNzUsXG4gICAgICBueTogMC40OSxcbiAgICAgIGNvbW11bml0aWVzOiAnUHVuamFiaSBmYXJtZXJzLCBzY2hvbGFycywgSGluZHUgJiBNdXNsaW0ganVyaXN0cycsXG4gICAgICB0YXhQb2xpY3k6ICd6YWJ0X2ZhaXInLFxuICAgICAgZ3VpbGRMZXZlbDogMixcbiAgICAgIGNvdXJ0TGV2ZWw6IDIsXG4gICAgICBwcm9zcGVyaXR5OiA3NCxcbiAgICAgIHVucmVzdDogMTUsXG4gICAgICByZXZvbHRBY3RpdmU6IGZhbHNlLFxuICAgICAgd29uZGVyQnVpbHQ6IG51bGwsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2JlbmdhbCcsXG4gICAgICBuYW1lOiAnRGhha2EgJiBCZW5nYWwnLFxuICAgICAgcmVnaW9uTGFiZWw6ICdMdXNoIEVhc3Rlcm4gUml2ZXIgRGVsdGEnLFxuICAgICAgdHJhZGl0aW9uOiAnbXVnaGFsJyxcbiAgICAgIHNwcml0ZUtleTogJ2NpdHlfbXVnaGFsJyxcbiAgICAgIG54OiAwLjg2LFxuICAgICAgbnk6IDAuNjgsXG4gICAgICBjb21tdW5pdGllczogJ011c2xpbiB3ZWF2ZXJzLCBzcGljZSB0cmFkZXJzICYgcml2ZXIgYm9hdG1lbicsXG4gICAgICB0YXhQb2xpY3k6ICdtb2RlcmF0ZScsXG4gICAgICBndWlsZExldmVsOiAyLFxuICAgICAgY291cnRMZXZlbDogMSxcbiAgICAgIHByb3NwZXJpdHk6IDc4LFxuICAgICAgdW5yZXN0OiAxNixcbiAgICAgIHJldm9sdEFjdGl2ZTogZmFsc2UsXG4gICAgICB3b25kZXJCdWlsdDogbnVsbCxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFJvdXRlcygpOiBUcmFkZVJvdXRlW10ge1xuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIGlkOiAncm91dGVfYmFsa2FuX3NpbGsnLFxuICAgICAgbmFtZTogJ0FlZ2Vhbi1BbmF0b2xpYSBTaWxrIFJvYWQnLFxuICAgICAgZnJvbUlkOiAncnVtZWxpYScsXG4gICAgICB0b0lkOiAnYW5hdG9saWEnLFxuICAgICAgbG93bGFuZEN0cmw6IHsgbng6IDAuMzMsIG55OiAwLjM4IH0sXG4gICAgICBtb3VudGFpbkN0cmw6IHsgbng6IDAuMzUsIG55OiAwLjI1IH0sXG4gICAgICB1c2VNb3VudGFpblBhc3M6IGZhbHNlLFxuICAgICAgbG93bGFuZEJsb2NrYWRlZDogZmFsc2UsXG4gICAgICBlc2NvcnRBc3NpZ25lZDogZmFsc2UsXG4gICAgICBiYXNlVmFsdWU6IDM4LFxuICAgICAgYmFuZGl0UmlzazogMC4yOCxcbiAgICAgIGFjdGl2ZVJhaWRUaW1lcjogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncm91dGVfemFncm9zX2dhdGUnLFxuICAgICAgbmFtZTogJ0FuYXRvbGlhLUlzZmFoYW4gQ2FyYXZhbiBUcmFpbCcsXG4gICAgICBmcm9tSWQ6ICdhbmF0b2xpYScsXG4gICAgICB0b0lkOiAnaXNmYWhhbicsXG4gICAgICBsb3dsYW5kQ3RybDogeyBueDogMC40Niwgbnk6IDAuNTYgfSxcbiAgICAgIG1vdW50YWluQ3RybDogeyBueDogMC40OSwgbnk6IDAuNDEgfSxcbiAgICAgIHVzZU1vdW50YWluUGFzczogZmFsc2UsXG4gICAgICBsb3dsYW5kQmxvY2thZGVkOiBmYWxzZSxcbiAgICAgIGVzY29ydEFzc2lnbmVkOiB0cnVlLFxuICAgICAgYmFzZVZhbHVlOiA0OCxcbiAgICAgIGJhbmRpdFJpc2s6IDAuMzgsXG4gICAgICBhY3RpdmVSYWlkVGltZXI6IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3JvdXRlX2hpZ2hsYW5kX2xvb3AnLFxuICAgICAgbmFtZTogJ0lzZmFoYW4tS2hvcmFzYW4gVHVycXVvaXNlIFBhc3MnLFxuICAgICAgZnJvbUlkOiAnaXNmYWhhbicsXG4gICAgICB0b0lkOiAna2hvcmFzYW4nLFxuICAgICAgbG93bGFuZEN0cmw6IHsgbng6IDAuNjIsIG55OiAwLjQ1IH0sXG4gICAgICBtb3VudGFpbkN0cmw6IHsgbng6IDAuNTUsIG55OiAwLjM2IH0sXG4gICAgICB1c2VNb3VudGFpblBhc3M6IGZhbHNlLFxuICAgICAgbG93bGFuZEJsb2NrYWRlZDogZmFsc2UsXG4gICAgICBlc2NvcnRBc3NpZ25lZDogZmFsc2UsXG4gICAgICBiYXNlVmFsdWU6IDQ0LFxuICAgICAgYmFuZGl0UmlzazogMC40MixcbiAgICAgIGFjdGl2ZVJhaWRUaW1lcjogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncm91dGVfa2h5YmVyX3JpZGdlJyxcbiAgICAgIG5hbWU6ICdLaG9yYXNhbi1MYWhvcmUgSGlnaGxhbmQgV2F5JyxcbiAgICAgIGZyb21JZDogJ2tob3Jhc2FuJyxcbiAgICAgIHRvSWQ6ICdsYWhvcmUnLFxuICAgICAgbG93bGFuZEN0cmw6IHsgbng6IDAuNzIsIG55OiAwLjM3IH0sXG4gICAgICBtb3VudGFpbkN0cmw6IHsgbng6IDAuNjcsIG55OiAwLjQ0IH0sXG4gICAgICB1c2VNb3VudGFpblBhc3M6IGZhbHNlLFxuICAgICAgbG93bGFuZEJsb2NrYWRlZDogZmFsc2UsXG4gICAgICBlc2NvcnRBc3NpZ25lZDogZmFsc2UsXG4gICAgICBiYXNlVmFsdWU6IDU0LFxuICAgICAgYmFuZGl0UmlzazogMC40OCxcbiAgICAgIGFjdGl2ZVJhaWRUaW1lcjogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncm91dGVfaW5kdXNfZ3JhbmQnLFxuICAgICAgbmFtZTogJ0lzZmFoYW4tTGFob3JlIEdyYW5kIEFydGVyeScsXG4gICAgICBmcm9tSWQ6ICdpc2ZhaGFuJyxcbiAgICAgIHRvSWQ6ICdsYWhvcmUnLFxuICAgICAgbG93bGFuZEN0cmw6IHsgbng6IDAuNjUsIG55OiAwLjYwIH0sXG4gICAgICBtb3VudGFpbkN0cmw6IHsgbng6IDAuNjUsIG55OiAwLjQ4IH0sXG4gICAgICB1c2VNb3VudGFpblBhc3M6IGZhbHNlLFxuICAgICAgbG93bGFuZEJsb2NrYWRlZDogZmFsc2UsXG4gICAgICBlc2NvcnRBc3NpZ25lZDogZmFsc2UsXG4gICAgICBiYXNlVmFsdWU6IDU4LFxuICAgICAgYmFuZGl0UmlzazogMC40NCxcbiAgICAgIGFjdGl2ZVJhaWRUaW1lcjogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncm91dGVfYmVuZ2FsX2RlbHRhJyxcbiAgICAgIG5hbWU6ICdHcmFuZCBSaXZlciBNdXNsaW4gUm91dGUnLFxuICAgICAgZnJvbUlkOiAnbGFob3JlJyxcbiAgICAgIHRvSWQ6ICdiZW5nYWwnLFxuICAgICAgbG93bGFuZEN0cmw6IHsgbng6IDAuODAsIG55OiAwLjYyIH0sXG4gICAgICBtb3VudGFpbkN0cmw6IHsgbng6IDAuODQsIG55OiAwLjUyIH0sXG4gICAgICB1c2VNb3VudGFpblBhc3M6IGZhbHNlLFxuICAgICAgbG93bGFuZEJsb2NrYWRlZDogZmFsc2UsXG4gICAgICBlc2NvcnRBc3NpZ25lZDogZmFsc2UsXG4gICAgICBiYXNlVmFsdWU6IDUyLFxuICAgICAgYmFuZGl0UmlzazogMC4zMixcbiAgICAgIGFjdGl2ZVJhaWRUaW1lcjogMCxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFdvbmRlcnMoKTogV29uZGVyRGVmW10ge1xuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIGlkOiAnZ3JhbmRfbW9zcXVlJyxcbiAgICAgIG5hbWU6ICdHcmFuZCBJbXBlcmlhbCBNb3NxdWUgJiBNYWRyYXNhJyxcbiAgICAgIHRyYWRpdGlvbjogJ290dG9tYW4nLFxuICAgICAgcHJvdmluY2VJZDogJ2FuYXRvbGlhJyxcbiAgICAgIHNwcml0ZUtleTogJ3dvbmRlcl9tb3NxdWUnLFxuICAgICAgY29zdDogMjQwLFxuICAgICAgYnVpbHQ6IGZhbHNlLFxuICAgICAgbGV2ZWw6IDAsXG4gICAgICBzdW1tYXJ5OiAnQSBtb251bWVudGFsIGRvbWVkIHNhbmN0dWFyeSwgbGlicmFyeSwgYW5kIHB1YmxpYyBzb3VwIGtpdGNoZW4gaW5zcGlyZWQgYnkgZ3JhbmQgT3R0b21hbiBjaXZpYyBjb21wbGV4ZXMuJyxcbiAgICAgIGVmZmVjdFRleHQ6ICcrMTIgSW1wZXJpYWwgU3RhYmlsaXR5LCArMTAgUHVibGljIFRydXN0LCBhbmQgbG93ZXJzIHVucmVzdCBhY3Jvc3MgYWxsIHByb3ZpbmNlcy4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdyb3lhbF9jYXJhdmFuc2VyYWknLFxuICAgICAgbmFtZTogJ1JveWFsIEZvcnRpZmllZCBDYXJhdmFuc2VyYWknLFxuICAgICAgdHJhZGl0aW9uOiAnc2FmYXZpZCcsXG4gICAgICBwcm92aW5jZUlkOiAnaXNmYWhhbicsXG4gICAgICBzcHJpdGVLZXk6ICd3b25kZXJfY2FyYXZhbnNlcmFpJyxcbiAgICAgIGNvc3Q6IDI2MCxcbiAgICAgIGJ1aWx0OiBmYWxzZSxcbiAgICAgIGxldmVsOiAwLFxuICAgICAgc3VtbWFyeTogJ0Egd2FsbGVkIHJvYWRzaWRlIHRyYWRlIHBhbGFjZSB3aGVyZSBtZXJjaGFudHMgcmVzdCBzYWZlbHksIHN0b3JlIHNpbGsgYW5kIHNwaWNlcywgYW5kIGV4Y2hhbmdlIG5ld3MuJyxcbiAgICAgIGVmZmVjdFRleHQ6ICcrMzAlIENhcmF2YW4gR29sZCBhY3Jvc3MgdGhlIGVtcGlyZSBhbmQgY3V0cyBtb3VudGFpbiBiYW5kaXQgcmFpZCBsb3NzZXMgaW4gaGFsZi4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdwYXJhZGlzZV9nYXJkZW4nLFxuICAgICAgbmFtZTogJ01hcmJsZSBQYXZpbGlvbiAmIENoYXJiYWdoIEdhcmRlbicsXG4gICAgICB0cmFkaXRpb246ICdtdWdoYWwnLFxuICAgICAgcHJvdmluY2VJZDogJ2xhaG9yZScsXG4gICAgICBzcHJpdGVLZXk6ICd3b25kZXJfZ2FyZGVuJyxcbiAgICAgIGNvc3Q6IDI4MCxcbiAgICAgIGJ1aWx0OiBmYWxzZSxcbiAgICAgIGxldmVsOiAwLFxuICAgICAgc3VtbWFyeTogJ0EgbHVtaW5vdXMgd2hpdGUgbWFyYmxlIG1vbnVtZW50IHN1cnJvdW5kZWQgYnkgZm91ci1wYXJ0IHBhcmFkaXNlIGdhcmRlbnMgY2VsZWJyYXRpbmcgYXJ0aXN0aWMgcGx1cmFsaXNtLicsXG4gICAgICBlZmZlY3RUZXh0OiAnKzE0IFRyYWRlIFZpdGFsaXR5LCArMTIgUHVibGljIFRydXN0LCBhbmQgYm9vc3RzIHNlYXNvbmFsIFByb3NwZXJpdHkgaW4gZXZlcnkgcHJvdmluY2UuJyxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRFbnRyeT4gPSB7XG4gIHphYnQ6IHtcbiAgICBpZDogJ3phYnQnLFxuICAgIHRhZzogJ1RheGF0aW9uICYgRmFpciBCdWRnZXRzJyxcbiAgICB0aXRsZTogJ1phYnQgXHUyMDE0IEZhaXIgTGFuZC1UYXggU3VydmV5cycsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdJbiB0aGUgTXVnaGFsIEVtcGlyZSwgb2ZmaWNpYWxzIG1lYXN1cmVkIGFjdHVhbCBmYXJtbGFuZCBhbmQgYXZlcmFnZSAxMC15ZWFyIGNyb3AgeWllbGRzIGJlZm9yZSBzZXR0aW5nIGEgcHJlZGljdGFibGUgY2FzaCB0YXggY2FsbGVkIFphYnQuIEZhcm1lcnMga25ldyBleGFjdGx5IHdoYXQgdGhleSBvd2VkLCBzbyB0aGV5IGNvdWxkIHBsYW4gYWhlYWQgYW5kIGludmVzdCBpbiBiZXR0ZXIgaGFydmVzdHMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogRmFpciwgdHJhbnNwYXJlbnQgdGF4IHJ1bGVzIGJ1aWxkIHRydXN0IGFuZCBzdGVhZHkgcHVibGljIGJ1ZGdldHMsIGp1c3QgbGlrZSBtb2Rlcm4gcHJvcGVydHkgYXNzZXNzbWVudHMgYW5kIHB1Ymxpc2hlZCB0YXggYnJhY2tldHMuJyxcbiAgfSxcbiAgdGF4X2Zhcm1pbmc6IHtcbiAgICBpZDogJ3RheF9mYXJtaW5nJyxcbiAgICB0YWc6ICdFY29ub21pYyBUcmFkZS1PZmYnLFxuICAgIHRpdGxlOiAnVGF4LUZhcm1pbmcgJiBUYXggUmV2b2x0cycsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdXaGVuIGFuIGVtcGlyZSBuZWVkcyBxdWljayBjYXNoLCBydWxlcnMgc29tZXRpbWVzIHNlbGwgdGhlIHJpZ2h0IHRvIGNvbGxlY3QgdGF4ZXMgdG8gcHJpdmF0ZSBjb250cmFjdG9ycyAoXCJ0YXggZmFybWVyc1wiKS4gVGhvc2UgY29udHJhY3RvcnMgb2Z0ZW4gb3ZlcmNoYXJnZSB2aWxsYWdlcnMgdG8ga2VlcCBleHRyYSBwcm9maXRcdTIwMTRnaXZpbmcgZmFzdCBnb2xkIHRvZGF5LCBidXQgdHJpZ2dlcmluZyBhbmdlciBhbmQgdGF4IHJldm9sdHMgdG9tb3Jyb3cuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogU2hvcnQtdGVybSByZXZlbnVlIHNob3J0Y3V0cyB3aXRob3V0IG92ZXJzaWdodCBjYW4gaGFybSBjb21tdW5pdGllcyBhbmQgY29zdCBtdWNoIG1vcmUgdG8gZml4IGxhdGVyLicsXG4gIH0sXG4gIGd1aWxkczoge1xuICAgIGlkOiAnZ3VpbGRzJyxcbiAgICB0YWc6ICdDb21tZXJjZSAmIENyYWZ0JyxcbiAgICB0aXRsZTogJ1RyYWRlLUd1aWxkIFZpdGFsaXR5JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0FydGlzYW4gYW5kIG1lcmNoYW50IGd1aWxkc1x1MjAxNHdlYXZlcnMsIG1ldGFsd29ya2VycywgdGlsZW1ha2VycywgYW5kIHNwaWNlIGJyb2tlcnNcdTIwMTR0cmFpbmVkIGFwcHJlbnRpY2VzLCBrZXB0IHF1YWxpdHkgaGlnaCwgYW5kIGtlcHQgYmF6YWFycyBidXN0bGluZy4gSW52ZXN0aW5nIGluIGd1aWxkcyBncm93cyBwcm92aW5jaWFsIHByb3NwZXJpdHkgYW5kIGluY3JlYXNlcyB0aGUgdmFsdWUgb2YgZXZlcnkgY2FyYXZhbi4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBTdXBwb3J0aW5nIGxvY2FsIHdvcmtzaG9wcywgdHJhZGUgc2Nob29scywgYW5kIHNtYWxsLWJ1c2luZXNzIHN0YW5kYXJkcyBzdHJlbmd0aGVucyB0aGUgd2hvbGUgZWNvbm9teS4nLFxuICB9LFxuICBzdWxoX2lfa3VsOiB7XG4gICAgaWQ6ICdzdWxoX2lfa3VsJyxcbiAgICB0YWc6ICdDaXZpYyBQbHVyYWxpc20nLFxuICAgIHRpdGxlOiAnU3VsaC1pIEt1bCBcdTIwMTQgSW5jbHVzaXZlIENpdmljIENvdXJ0cycsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdcIlN1bGgtaSBLdWxcIiBtZWFucyBcInBlYWNlIHdpdGggYWxsLlwiIEd1bnBvd2RlciBlbXBpcmVzIGdvdmVybmVkIGRvemVucyBvZiBsYW5ndWFnZXMgYW5kIGZhaXRocy4gRnVuZGluZyBpbmNsdXNpdmUgY2l2aWMgY291cnRzIHdoZXJlIGV2ZXJ5IGNvbW11bml0eSByZWNlaXZlZCBmYWlyIGhlYXJpbmdzIHJhaXNlZCBQdWJsaWMgVHJ1c3QgYW5kIGtlcHQgdGhlIGVtcGlyZSBwZWFjZWZ1bCBmb3IgZ2VuZXJhdGlvbnMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogRXF1YWwgcHJvdGVjdGlvbiB1bmRlciB0aGUgbGF3IGFuZCBmYWlyIG1lZGlhdGlvbiBoZWxwIGRpdmVyc2UgY2l0aWVzIHRocml2ZSB0b2dldGhlci4nLFxuICB9LFxuICBjYXJhdmFuX2RldG91cjoge1xuICAgIGlkOiAnY2FyYXZhbl9kZXRvdXInLFxuICAgIHRhZzogJ1RyYWRlIFN0cmF0ZWd5ICYgUmlzaycsXG4gICAgdGl0bGU6ICdNb3VudGFpbiBQYXNzIENhcmF2YW4gRGV0b3VycycsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdMb3dsYW5kIHJvYWRzIGFyZSBzYWZlciwgYnV0IHNvbWV0aW1lcyBjdXN0b21zIGJsb2NrYWRlcyBzbG93IHRoZW0gZG93blx1MjAxNG9yIHlvdSBtYXkgd2FudCBmYXN0ZXIgYWNjZXNzIHRvIGhpZ2gtdmFsdWUgbW91bnRhaW4gbWFya2V0cyAoKzYwJSBwcm9maXQhKS4gUmVyb3V0aW5nIGNhcmF2YW5zIHRocm91Z2ggbW91bnRhaW4gcGFzc2VzIGJvb3N0cyBnb2xkLCB5ZXQgZXhwb3NlcyBzdXBwbHkgdHJhaW5zIHRvIG91dGxhdyBhbWJ1c2hlcy4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBTdXBwbHktY2hhaW4gbWFuYWdlcnMgY29uc3RhbnRseSB3ZWlnaCBmYXN0ZXIsIGhpZ2hlci1wcm9maXQgc2hpcHBpbmcgcm91dGVzIGFnYWluc3Qgc2FmZXR5IGFuZCBpbnN1cmFuY2UgY29zdHMuJyxcbiAgfSxcbiAgbXVza2V0ZWVyczoge1xuICAgIGlkOiAnbXVza2V0ZWVycycsXG4gICAgdGFnOiAnR3VucG93ZGVyIENlbnRyYWxpemF0aW9uJyxcbiAgICB0aXRsZTogJ0ltcGVyaWFsIE11c2tldGVlciBFc2NvcnQgUGF0cm9scycsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdPdHRvbWFuLCBTYWZhdmlkLCBhbmQgTXVnaGFsIHJ1bGVycyBidWlsdCBzYWxhcmllZCwgZGlzY2lwbGluZWQgbWF0Y2hsb2NrIG11c2tldGVlciBjb3JwcyBwYWlkIGRpcmVjdGx5IGJ5IHRoZSBjZW50cmFsIHRyZWFzdXJ5LiBBc3NpZ25pbmcgbXVza2V0ZWVyIGVzY29ydHMgdG8gbW91bnRhaW4gcGFzc2VzIGRldGVycyBiYW5kaXRzIGFuZCBwcm90ZWN0cyB2aXRhbCB0cmFkZSBjYXJhdmFucy4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBSZWxpYWJsZSBwdWJsaWMgaW5mcmFzdHJ1Y3R1cmUgYW5kIHRyYWluZWQgc2VjdXJpdHkgc2VydmljZXMgbWFrZSBsb25nLWRpc3RhbmNlIGNvbW1lcmNlIHNhZmUgZm9yIGV2ZXJ5b25lLicsXG4gIH0sXG4gIHdvbmRlcnM6IHtcbiAgICBpZDogJ3dvbmRlcnMnLFxuICAgIHRhZzogJ0NpdmljIEFyY2hpdGVjdHVyZScsXG4gICAgdGl0bGU6ICdBcmNoaXRlY3R1cmFsIFdvbmRlcnMnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnSWNvbmljIHdvcmtzIGxpa2UgZ3JhbmQgbW9zcXVlcywgZm9ydGlmaWVkIGNhcmF2YW5zZXJhaXMsIGFuZCBtYXJibGUgY2hhcmJhZ2ggZ2FyZGVucyB3ZXJlIG1vcmUgdGhhbiBtb251bWVudHNcdTIwMTR0aGV5IGhvdXNlZCBzY2hvb2xzLCB0cmF2ZWxlcnMsIGhvc3BpdGFscywgYW5kIHB1YmxpYyBnYXJkZW5zIHRoYXQgdW5pdGVkIHRoZSBlbXBpcmUgaW4gcHJpZGUgYW5kIHByb3NwZXJpdHkuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogTG9uZy10ZXJtIHB1YmxpYyBpbnZlc3RtZW50cyBpbiBsaWJyYXJpZXMsIHRyYW5zaXQgaHVicywgYW5kIHBhcmtzIHBheSBkaXZpZGVuZHMgZm9yIGNlbnR1cmllcy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAnc3RlcF93ZWxjb21lJyxcbiAgICBiYWRnZTogJ1N0ZXAgMS81JyxcbiAgICB0ZXh0OiAnV2VsY29tZSwgR3JhbmQgVml6aWVyISBDbGljayBhbnkgY2l0eSBvbiB0aGUgbWFwIChzdWNoIGFzIEJ1cnNhIG9yIElzZmFoYW4pIHRvIG9wZW4gaXRzIFByb3ZpbmNlIEdvdmVybmFuY2UgcGFuZWwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3RlcF96YWJ0JyxcbiAgICBiYWRnZTogJ1N0ZXAgMi81JyxcbiAgICB0ZXh0OiAnU2V0IGEgZmFpciBaYWJ0IExhbmQtVGF4IFN1cnZleSwgZnVuZCBUcmFkZSBHdWlsZHMsIG9yIHVwZ3JhZGUgSW5jbHVzaXZlIENpdmljIENvdXJ0cyAoU3VsaC1pIEt1bCkgdG8ga2VlcCBVbnJlc3QgbG93IGFuZCBTdGFiaWxpdHkgaGlnaC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdGVwX3JvdXRlJyxcbiAgICBiYWRnZTogJ1N0ZXAgMy81JyxcbiAgICB0ZXh0OiAnQ2xpY2sgYW55IGdsb3dpbmcgVHJhZGUgUm91dGUgYmFkZ2UgYmV0d2VlbiBjaXRpZXMgdG8gaW5zcGVjdCBjYXJhdmFucy4gVHJ5IGEgTW91bnRhaW4gUGFzcyBEZXRvdXIgZm9yICs2MCUgY2FyYXZhbiBnb2xkIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0ZXBfZXNjb3J0JyxcbiAgICBiYWRnZTogJ1N0ZXAgNC81JyxcbiAgICB0ZXh0OiAnTW91bnRhaW4gcGFzc2VzIGF0dHJhY3Qgb3V0bGF3cyEgQXNzaWduIGFuIEltcGVyaWFsIE11c2tldGVlciBFc2NvcnQgUGF0cm9sIHRvIGd1YXJkIGRhbmdlcm91cyByb3V0ZXMgYW5kIHJlcGVsIGJhbmRpdCBhbWJ1c2hlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdGVwX3dvbmRlcicsXG4gICAgYmFkZ2U6ICdTdGVwIDUvNScsXG4gICAgdGV4dDogJ09wZW4gXCJXb25kZXJzICgwLzMpXCIgaW4gdGhlIHRvcCBiYXIgdG8gY29tbWlzc2lvbiBhbGwgMyBBcmNoaXRlY3R1cmFsIFdvbmRlcnMgYW5kIHJlYWNoIDgwJSBJbXBlcmlhbCBTdGFiaWxpdHkgZm9yIGEgR29sZGVuIEFnZSEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQ2FyYXZhbkVudGl0eSxcbiAgQ29uY2VwdElkLFxuICBFc2NvcnRFbnRpdHksXG4gIFByb3ZpbmNlLFxuICBTYXZlUGF5bG9hZCxcbiAgU2NyZWVuTW9kZSxcbiAgU2ltTWV0cmljcyxcbiAgVGF4UG9saWN5LFxuICBUcmFkZVJvdXRlLFxuICBXb25kZXJEZWYsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIGNyZWF0ZUluaXRpYWxQcm92aW5jZXMsXG4gIGNyZWF0ZUluaXRpYWxSb3V0ZXMsXG4gIGNyZWF0ZUluaXRpYWxXb25kZXJzLFxuICBTRUFTT05TLFxufSBmcm9tICcuLi9kYXRhL3dvcmxkRGF0YSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgc3RhdGVDaGFuZ2VkOiAoKSA9PiB2b2lkO1xuICBjb25jZXB0VHJpZ2dlcmVkOiAoY29uY2VwdElkOiBDb25jZXB0SWQpID0+IHZvaWQ7XG4gIHRvYXN0OiAobWVzc2FnZTogc3RyaW5nLCBraW5kOiAnZ29vZCcgfCAnd2FybicgfCAnZGFuZ2VyJykgPT4gdm9pZDtcbiAgc2Z4OiAoa2V5OiAnY2xpY2snIHwgJ2NvaW4nIHwgJ2NvdXJ0JyB8ICdtdXNrZXQnIHwgJ3JhaWQnIHwgJ3dvbmRlcicgfCAncmV2b2x0JykgPT4gdm9pZDtcbiAgY2FyYXZhbkRlbGl2ZXJlZDogKHJvdXRlSWQ6IHN0cmluZywgcHJvdmluY2VJZDogc3RyaW5nLCBnb2xkOiBudW1iZXIpID0+IHZvaWQ7XG4gIHNraXJtaXNoOiAocm91dGVJZDogc3RyaW5nLCByZXBlbGxlZDogYm9vbGVhbiwgZ29sZExvc3Q6IG51bWJlcikgPT4gdm9pZDtcbiAgc2NyZWVuQ2hhbmdlZDogKHNjcmVlbjogU2NyZWVuTW9kZSkgPT4gdm9pZDtcbiAgc2VsZWN0aW9uQ2hhbmdlZDogKHByb3ZpbmNlSWQ6IHN0cmluZyB8IG51bGwsIHJvdXRlSWQ6IHN0cmluZyB8IG51bGwpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFNFQVNPTl9EVVJBVElPTl9TRUMgPSAxNDtcbmNvbnN0IEVTQ09SVF9SRUNSVUlUX0NPU1QgPSA5NTtcbmNvbnN0IEVTQ09SVF9VUEtFRVBfUEVSX1NFQVNPTiA9IDEyO1xuY29uc3QgR1VJTERfVVBHUkFERV9CQVNFID0gODU7XG5jb25zdCBDT1VSVF9VUEdSQURFX0JBU0UgPSA4MDtcblxuZXhwb3J0IGNsYXNzIFNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBwcm92aW5jZXM6IFByb3ZpbmNlW10gPSBjcmVhdGVJbml0aWFsUHJvdmluY2VzKCk7XG4gIHB1YmxpYyByb3V0ZXM6IFRyYWRlUm91dGVbXSA9IGNyZWF0ZUluaXRpYWxSb3V0ZXMoKTtcbiAgcHVibGljIHdvbmRlcnM6IFdvbmRlckRlZltdID0gY3JlYXRlSW5pdGlhbFdvbmRlcnMoKTtcbiAgcHVibGljIGNhcmF2YW5zOiBDYXJhdmFuRW50aXR5W10gPSBbXTtcbiAgcHVibGljIGVzY29ydHM6IEVzY29ydEVudGl0eVtdID0gW107XG4gIHB1YmxpYyBzZWVuQ29uY2VwdHM6IFNldDxDb25jZXB0SWQ+ID0gbmV3IFNldCgpO1xuICBwdWJsaWMgdHV0b3JpYWxTdGVwSW5kZXggPSAwO1xuICBwdWJsaWMgdHV0b3JpYWxEb25lID0gZmFsc2U7XG5cbiAgcHVibGljIHNlbGVjdGVkUHJvdmluY2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBzZWxlY3RlZFJvdXRlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBtZXRyaWNzOiBTaW1NZXRyaWNzID0ge1xuICAgIGdvbGQ6IDQyMCxcbiAgICBzdGFiaWxpdHk6IDc0LFxuICAgIHRyYWRlVml0YWxpdHk6IDY1LFxuICAgIHB1YmxpY1RydXN0OiA3MCxcbiAgICB5ZWFyOiAxNTYwLFxuICAgIHNlYXNvbkluZGV4OiAwLFxuICAgIHNlYXNvblByb2dyZXNzOiAwLFxuICAgIHNjb3JlOiAwLFxuICAgIGNhcmF2YW5zRGVsaXZlcmVkOiAwLFxuICAgIHJhaWRzUmVwZWxsZWQ6IDAsXG4gICAgd29uZGVyc0J1aWx0OiAwLFxuICB9O1xuXG4gIHByaXZhdGUgbmV4dENhcmF2YW5JZCA9IDE7XG4gIHByaXZhdGUgZXZlbnRDb29sZG93biA9IDEyO1xuICBwcml2YXRlIHJuZ1NlZWQgPSAxNTYwNDI7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnN5bmNDYXJhdmFuc0FuZEVzY29ydHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIC8vIERldGVybWluaXN0aWMgTENHIHNvIHdpbmRvdy5nYW1lLnNpbSgpIGlzIHJlcGVhdGFibGVcbiAgICB0aGlzLnJuZ1NlZWQgPSAodGhpcy5ybmdTZWVkICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiB0aGlzLnJuZ1NlZWQgLyA0Mjk0OTY3Mjk2O1xuICB9XG5cbiAgcHVibGljIHJlc2V0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnByb3ZpbmNlcyA9IGNyZWF0ZUluaXRpYWxQcm92aW5jZXMoKTtcbiAgICB0aGlzLnJvdXRlcyA9IGNyZWF0ZUluaXRpYWxSb3V0ZXMoKTtcbiAgICB0aGlzLndvbmRlcnMgPSBjcmVhdGVJbml0aWFsV29uZGVycygpO1xuICAgIHRoaXMuY2FyYXZhbnMgPSBbXTtcbiAgICB0aGlzLmVzY29ydHMgPSBbXTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5jbGVhcigpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAwO1xuICAgIHRoaXMudHV0b3JpYWxEb25lID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZFByb3ZpbmNlSWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRSb3V0ZUlkID0gbnVsbDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZXZlbnRDb29sZG93biA9IDEwO1xuICAgIHRoaXMubWV0cmljcyA9IHtcbiAgICAgIGdvbGQ6IDQyMCxcbiAgICAgIHN0YWJpbGl0eTogNzQsXG4gICAgICB0cmFkZVZpdGFsaXR5OiA2NSxcbiAgICAgIHB1YmxpY1RydXN0OiA3MCxcbiAgICAgIHllYXI6IDE1NjAsXG4gICAgICBzZWFzb25JbmRleDogMCxcbiAgICAgIHNlYXNvblByb2dyZXNzOiAwLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBjYXJhdmFuc0RlbGl2ZXJlZDogMCxcbiAgICAgIHJhaWRzUmVwZWxsZWQ6IDAsXG4gICAgICB3b25kZXJzQnVpbHQ6IDAsXG4gICAgfTtcbiAgICB0aGlzLnN5bmNDYXJhdmFuc0FuZEVzY29ydHMoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmVtaXQoJ3NjcmVlbkNoYW5nZWQnLCB0aGlzLnNjcmVlbik7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBoeWRyYXRlRnJvbVNhdmUoc2F2ZTogU2F2ZVBheWxvYWQpOiB2b2lkIHtcbiAgICB0aGlzLnByb3ZpbmNlcyA9IGNyZWF0ZUluaXRpYWxQcm92aW5jZXMoKTtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHNhdmUucHJvdmluY2VzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wcm92aW5jZXMuZmluZCgoeCkgPT4geC5pZCA9PT0gc3AuaWQpO1xuICAgICAgaWYgKHApIHtcbiAgICAgICAgcC50YXhQb2xpY3kgPSBzcC50YXhQb2xpY3k7XG4gICAgICAgIHAuZ3VpbGRMZXZlbCA9IE1hdGgubWF4KDEsIE1hdGgubWluKDQsIE1hdGgucm91bmQoc3AuZ3VpbGRMZXZlbCB8fCAxKSkpO1xuICAgICAgICBwLmNvdXJ0TGV2ZWwgPSBNYXRoLm1heCgxLCBNYXRoLm1pbig0LCBNYXRoLnJvdW5kKHNwLmNvdXJ0TGV2ZWwgfHwgMSkpKTtcbiAgICAgICAgcC5wcm9zcGVyaXR5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBOdW1iZXIoc3AucHJvc3Blcml0eSkgfHwgNjUpKTtcbiAgICAgICAgcC51bnJlc3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE51bWJlcihzcC51bnJlc3QpIHx8IDE1KSk7XG4gICAgICAgIHAucmV2b2x0QWN0aXZlID0gQm9vbGVhbihzcC5yZXZvbHRBY3RpdmUpO1xuICAgICAgICBwLndvbmRlckJ1aWx0ID0gc3Aud29uZGVyQnVpbHQgPz8gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5yb3V0ZXMgPSBjcmVhdGVJbml0aWFsUm91dGVzKCk7XG4gICAgZm9yIChjb25zdCBzciBvZiBzYXZlLnJvdXRlcykge1xuICAgICAgY29uc3QgciA9IHRoaXMucm91dGVzLmZpbmQoKHgpID0+IHguaWQgPT09IHNyLmlkKTtcbiAgICAgIGlmIChyKSB7XG4gICAgICAgIHIudXNlTW91bnRhaW5QYXNzID0gQm9vbGVhbihzci51c2VNb3VudGFpblBhc3MpO1xuICAgICAgICByLmVzY29ydEFzc2lnbmVkID0gQm9vbGVhbihzci5lc2NvcnRBc3NpZ25lZCk7XG4gICAgICAgIHIubG93bGFuZEJsb2NrYWRlZCA9IEJvb2xlYW4oc3IubG93bGFuZEJsb2NrYWRlZCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMud29uZGVycyA9IGNyZWF0ZUluaXRpYWxXb25kZXJzKCk7XG4gICAgZm9yIChjb25zdCBzdyBvZiBzYXZlLndvbmRlcnMpIHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLndvbmRlcnMuZmluZCgoeCkgPT4geC5pZCA9PT0gc3cuaWQpO1xuICAgICAgaWYgKHcpIHtcbiAgICAgICAgdy5idWlsdCA9IEJvb2xlYW4oc3cuYnVpbHQpO1xuICAgICAgICB3LmxldmVsID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMiwgTWF0aC5yb3VuZChzdy5sZXZlbCB8fCAwKSkpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnNlZW5Db25jZXB0cyA9IG5ldyBTZXQoQXJyYXkuaXNBcnJheShzYXZlLnNlZW5Db25jZXB0cykgPyBzYXZlLnNlZW5Db25jZXB0cyA6IFtdKTtcbiAgICB0aGlzLnR1dG9yaWFsRG9uZSA9IEJvb2xlYW4oc2F2ZS50dXRvcmlhbERvbmUpO1xuICAgIHRoaXMubWV0cmljcyA9IHtcbiAgICAgIC4uLnRoaXMubWV0cmljcyxcbiAgICAgIC4uLnNhdmUubWV0cmljcyxcbiAgICAgIGdvbGQ6IE51bWJlci5pc0Zpbml0ZShzYXZlLm1ldHJpY3M/LmdvbGQpID8gc2F2ZS5tZXRyaWNzLmdvbGQgOiA0MjAsXG4gICAgICBzdGFiaWxpdHk6IE51bWJlci5pc0Zpbml0ZShzYXZlLm1ldHJpY3M/LnN0YWJpbGl0eSkgPyBzYXZlLm1ldHJpY3Muc3RhYmlsaXR5IDogNzQsXG4gICAgICB0cmFkZVZpdGFsaXR5OiBOdW1iZXIuaXNGaW5pdGUoc2F2ZS5tZXRyaWNzPy50cmFkZVZpdGFsaXR5KSA/IHNhdmUubWV0cmljcy50cmFkZVZpdGFsaXR5IDogNjUsXG4gICAgICBwdWJsaWNUcnVzdDogTnVtYmVyLmlzRmluaXRlKHNhdmUubWV0cmljcz8ucHVibGljVHJ1c3QpID8gc2F2ZS5tZXRyaWNzLnB1YmxpY1RydXN0IDogNzAsXG4gICAgfTtcbiAgICB0aGlzLmNhcmF2YW5zID0gW107XG4gICAgdGhpcy5lc2NvcnRzID0gW107XG4gICAgdGhpcy5zeW5jQ2FyYXZhbnNBbmRFc2NvcnRzKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVtaXQoJ3NjcmVlbkNoYW5nZWQnLCB0aGlzLnNjcmVlbik7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBidWlsZFNhdmVQYXlsb2FkKCk6IFNhdmVQYXlsb2FkIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIG1ldHJpY3M6IHsgLi4udGhpcy5tZXRyaWNzIH0sXG4gICAgICBwcm92aW5jZXM6IHRoaXMucHJvdmluY2VzLm1hcCgocCkgPT4gKHtcbiAgICAgICAgaWQ6IHAuaWQsXG4gICAgICAgIHRheFBvbGljeTogcC50YXhQb2xpY3ksXG4gICAgICAgIGd1aWxkTGV2ZWw6IHAuZ3VpbGRMZXZlbCxcbiAgICAgICAgY291cnRMZXZlbDogcC5jb3VydExldmVsLFxuICAgICAgICBwcm9zcGVyaXR5OiBNYXRoLnJvdW5kKHAucHJvc3Blcml0eSksXG4gICAgICAgIHVucmVzdDogTWF0aC5yb3VuZChwLnVucmVzdCksXG4gICAgICAgIHJldm9sdEFjdGl2ZTogcC5yZXZvbHRBY3RpdmUsXG4gICAgICAgIHdvbmRlckJ1aWx0OiBwLndvbmRlckJ1aWx0LFxuICAgICAgfSkpLFxuICAgICAgcm91dGVzOiB0aGlzLnJvdXRlcy5tYXAoKHIpID0+ICh7XG4gICAgICAgIGlkOiByLmlkLFxuICAgICAgICB1c2VNb3VudGFpblBhc3M6IHIudXNlTW91bnRhaW5QYXNzLFxuICAgICAgICBlc2NvcnRBc3NpZ25lZDogci5lc2NvcnRBc3NpZ25lZCxcbiAgICAgICAgbG93bGFuZEJsb2NrYWRlZDogci5sb3dsYW5kQmxvY2thZGVkLFxuICAgICAgfSkpLFxuICAgICAgd29uZGVyczogdGhpcy53b25kZXJzLm1hcCgodykgPT4gKHtcbiAgICAgICAgaWQ6IHcuaWQsXG4gICAgICAgIGJ1aWx0OiB3LmJ1aWx0LFxuICAgICAgICBsZXZlbDogdy5sZXZlbCxcbiAgICAgIH0pKSxcbiAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuZnJvbSh0aGlzLnNlZW5Db25jZXB0cyksXG4gICAgICB0dXRvcmlhbERvbmU6IHRoaXMudHV0b3JpYWxEb25lLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNDYXJhdmFuc0FuZEVzY29ydHMoKTogdm9pZCB7XG4gICAgLy8gRW5zdXJlIGVhY2ggcm91dGUgaGFzIG9uZSBhY3RpdmUgY2FyYXZhblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5yb3V0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHJvdXRlID0gdGhpcy5yb3V0ZXNbaV07XG4gICAgICBpZiAoIXRoaXMuY2FyYXZhbnMuc29tZSgoYykgPT4gYy5yb3V0ZUlkID09PSByb3V0ZS5pZCkpIHtcbiAgICAgICAgdGhpcy5jYXJhdmFucy5wdXNoKHtcbiAgICAgICAgICBpZDogdGhpcy5uZXh0Q2FyYXZhbklkKyssXG4gICAgICAgICAgcm91dGVJZDogcm91dGUuaWQsXG4gICAgICAgICAgcHJvZ3Jlc3M6IChpICogMC4xOSkgJSAxLFxuICAgICAgICAgIGRpcmVjdGlvbjogaSAlIDIgPT09IDAgPyAxIDogLTEsXG4gICAgICAgICAgc3BlZWQ6IDAuMDg1ICsgKGkgJSAzKSAqIDAuMDEyLFxuICAgICAgICAgIGNhcmdvR29sZDogdGhpcy5jb21wdXRlQ2FyYXZhbkdvbGQocm91dGUpLFxuICAgICAgICAgIHVuZGVyQXR0YWNrOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBjb25zdCBoYXNFc2NvcnQgPSB0aGlzLmVzY29ydHMuc29tZSgoZSkgPT4gZS5yb3V0ZUlkID09PSByb3V0ZS5pZCk7XG4gICAgICBpZiAocm91dGUuZXNjb3J0QXNzaWduZWQgJiYgIWhhc0VzY29ydCkge1xuICAgICAgICB0aGlzLmVzY29ydHMucHVzaCh7XG4gICAgICAgICAgcm91dGVJZDogcm91dGUuaWQsXG4gICAgICAgICAgcHJvZ3Jlc3M6IDAuNSxcbiAgICAgICAgICBkaXJlY3Rpb246IDEsXG4gICAgICAgICAgZmlyaW5nVGltZXI6IDAsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIGlmICghcm91dGUuZXNjb3J0QXNzaWduZWQgJiYgaGFzRXNjb3J0KSB7XG4gICAgICAgIHRoaXMuZXNjb3J0cyA9IHRoaXMuZXNjb3J0cy5maWx0ZXIoKGUpID0+IGUucm91dGVJZCAhPT0gcm91dGUuaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ29uY2VwdElmTmV3KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2VlbkNvbmNlcHRzLmhhcyhpZCkpIHtcbiAgICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChpZCk7XG4gICAgICB0aGlzLmVtaXQoJ2NvbmNlcHRUcmlnZ2VyZWQnLCBpZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdFByb3ZpbmNlKGlkOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFByb3ZpbmNlSWQgPSBpZDtcbiAgICB0aGlzLnNlbGVjdGVkUm91dGVJZCA9IG51bGw7XG4gICAgaWYgKGlkKSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgICAgaWYgKCF0aGlzLnR1dG9yaWFsRG9uZSAmJiB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSAwKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAxO1xuICAgICAgfVxuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCd6YWJ0Jyk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2VsZWN0aW9uQ2hhbmdlZCcsIHRoaXMuc2VsZWN0ZWRQcm92aW5jZUlkLCB0aGlzLnNlbGVjdGVkUm91dGVJZCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RSb3V0ZShpZDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRSb3V0ZUlkID0gaWQ7XG4gICAgdGhpcy5zZWxlY3RlZFByb3ZpbmNlSWQgPSBudWxsO1xuICAgIGlmIChpZCkge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICAgIGlmICghdGhpcy50dXRvcmlhbERvbmUgJiYgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA8PSAyKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAzO1xuICAgICAgfVxuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCdjYXJhdmFuX2RldG91cicpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3NlbGVjdGlvbkNoYW5nZWQnLCB0aGlzLnNlbGVjdGVkUHJvdmluY2VJZCwgdGhpcy5zZWxlY3RlZFJvdXRlSWQpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGF4UG9saWN5KHByb3ZpbmNlSWQ6IHN0cmluZywgcG9saWN5OiBUYXhQb2xpY3kpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gdGhpcy5wcm92aW5jZXMuZmluZCgoeCkgPT4geC5pZCA9PT0gcHJvdmluY2VJZCk7XG4gICAgaWYgKCFwIHx8IHAudGF4UG9saWN5ID09PSBwb2xpY3kpIHJldHVybjtcbiAgICBwLnRheFBvbGljeSA9IHBvbGljeTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuXG4gICAgaWYgKHBvbGljeSA9PT0gJ3phYnRfZmFpcicpIHtcbiAgICAgIHAudW5yZXN0ID0gTWF0aC5tYXgoMCwgcC51bnJlc3QgLSA2KTtcbiAgICAgIGlmIChwLnJldm9sdEFjdGl2ZSAmJiBwLnVucmVzdCA8IDQ1KSB7XG4gICAgICAgIHAucmV2b2x0QWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYCR7cC5uYW1lfTogRmFpciBaYWJ0IGxhbmQtdGF4IHN1cnZleSBlbmFjdGVkLmAsICdnb29kJyk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ3phYnQnKTtcbiAgICB9IGVsc2UgaWYgKHBvbGljeSA9PT0gJ3RheF9mYXJtaW5nJykge1xuICAgICAgcC51bnJlc3QgPSBNYXRoLm1pbigxMDAsIHAudW5yZXN0ICsgMTQpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGAke3AubmFtZX06IFRheC1mYXJtaW5nIHJhaXNlcyBmYXN0IGdvbGQgYnV0IGFuZ2VycyB2aWxsYWdlcnMhYCwgJ3dhcm4nKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZk5ldygndGF4X2Zhcm1pbmcnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGAke3AubmFtZX06IFN0YW5kYXJkIGltcGVyaWFsIGxldnkgc2V0LmAsICdnb29kJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50dXRvcmlhbERvbmUgJiYgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IDI7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0R3VpbGRVcGdyYWRlQ29zdChwOiBQcm92aW5jZSk6IG51bWJlciB7XG4gICAgcmV0dXJuIEdVSUxEX1VQR1JBREVfQkFTRSAqIHAuZ3VpbGRMZXZlbDtcbiAgfVxuXG4gIHB1YmxpYyB1cGdyYWRlR3VpbGQocHJvdmluY2VJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcCA9IHRoaXMucHJvdmluY2VzLmZpbmQoKHgpID0+IHguaWQgPT09IHByb3ZpbmNlSWQpO1xuICAgIGlmICghcCB8fCBwLmd1aWxkTGV2ZWwgPj0gNCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSB0aGlzLmdldEd1aWxkVXBncmFkZUNvc3QocCk7XG4gICAgaWYgKHRoaXMubWV0cmljcy5nb2xkIDwgY29zdCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBOZWVkICR7Y29zdH1nIHRvIGV4cGFuZCBndWlsZHMgaW4gJHtwLm5hbWV9LmAsICd3YXJuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMubWV0cmljcy5nb2xkIC09IGNvc3Q7XG4gICAgcC5ndWlsZExldmVsICs9IDE7XG4gICAgcC5wcm9zcGVyaXR5ID0gTWF0aC5taW4oMTAwLCBwLnByb3NwZXJpdHkgKyA4KTtcbiAgICB0aGlzLm1ldHJpY3MudHJhZGVWaXRhbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5tZXRyaWNzLnRyYWRlVml0YWxpdHkgKyA1KTtcbiAgICB0aGlzLm1ldHJpY3Muc2NvcmUgKz0gNDA7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY29pbicpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgJHtwLm5hbWV9IGFydGlzYW4gZ3VpbGRzIHJlYWNoZWQgVGllciAke3AuZ3VpbGRMZXZlbH0hYCwgJ2dvb2QnKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ2d1aWxkcycpO1xuICAgIGlmICghdGhpcy50dXRvcmlhbERvbmUgJiYgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IDI7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q291cnRVcGdyYWRlQ29zdChwOiBQcm92aW5jZSk6IG51bWJlciB7XG4gICAgcmV0dXJuIENPVVJUX1VQR1JBREVfQkFTRSAqIHAuY291cnRMZXZlbDtcbiAgfVxuXG4gIHB1YmxpYyB1cGdyYWRlQ291cnQocHJvdmluY2VJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcCA9IHRoaXMucHJvdmluY2VzLmZpbmQoKHgpID0+IHguaWQgPT09IHByb3ZpbmNlSWQpO1xuICAgIGlmICghcCB8fCBwLmNvdXJ0TGV2ZWwgPj0gNCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSB0aGlzLmdldENvdXJ0VXBncmFkZUNvc3QocCk7XG4gICAgaWYgKHRoaXMubWV0cmljcy5nb2xkIDwgY29zdCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBOZWVkICR7Y29zdH1nIHRvIGV4cGFuZCBjaXZpYyBjb3VydHMgaW4gJHtwLm5hbWV9LmAsICd3YXJuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMubWV0cmljcy5nb2xkIC09IGNvc3Q7XG4gICAgcC5jb3VydExldmVsICs9IDE7XG4gICAgcC51bnJlc3QgPSBNYXRoLm1heCgwLCBwLnVucmVzdCAtIDE2KTtcbiAgICBpZiAocC51bnJlc3QgPCA0NSkgcC5yZXZvbHRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLm1ldHJpY3MucHVibGljVHJ1c3QgPSBNYXRoLm1pbigxMDAsIHRoaXMubWV0cmljcy5wdWJsaWNUcnVzdCArIDYpO1xuICAgIHRoaXMubWV0cmljcy5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMubWV0cmljcy5zdGFiaWxpdHkgKyA0KTtcbiAgICB0aGlzLm1ldHJpY3Muc2NvcmUgKz0gNTA7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY291cnQnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYCR7cC5uYW1lfSBJbmNsdXNpdmUgQ2l2aWMgQ291cnQgZXhwYW5kZWQgKFN1bGgtaSBLdWwpIWAsICdnb29kJyk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCdzdWxoX2lfa3VsJyk7XG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsRG9uZSAmJiB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMjtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNb3VudGFpbkRldG91cihyb3V0ZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5yb3V0ZXMuZmluZCgoeCkgPT4geC5pZCA9PT0gcm91dGVJZCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgci51c2VNb3VudGFpblBhc3MgPSAhci51c2VNb3VudGFpblBhc3M7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICBpZiAoci51c2VNb3VudGFpblBhc3MpIHtcbiAgICAgIHRoaXMuZW1pdChcbiAgICAgICAgJ3RvYXN0JyxcbiAgICAgICAgYCR7ci5uYW1lfTogUmVyb3V0ZWQgdGhyb3VnaCBNb3VudGFpbiBQYXNzICgrNjAlIHByb2ZpdCwgd2F0Y2ggZm9yIGJhbmRpdHMhKS5gLFxuICAgICAgICAnd2FybidcbiAgICAgICk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ2NhcmF2YW5fZGV0b3VyJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgJHtyLm5hbWV9OiBSZXR1cm5lZCB0byBzYWZlciBMb3dsYW5kIEltcGVyaWFsIFJvYWQuYCwgJ2dvb2QnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsRG9uZSAmJiB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMztcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRFc2NvcnRDb3N0KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIEVTQ09SVF9SRUNSVUlUX0NPU1Q7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlRXNjb3J0UGF0cm9sKHJvdXRlSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHIgPSB0aGlzLnJvdXRlcy5maW5kKCh4KSA9PiB4LmlkID09PSByb3V0ZUlkKTtcbiAgICBpZiAoIXIpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoci5lc2NvcnRBc3NpZ25lZCkge1xuICAgICAgci5lc2NvcnRBc3NpZ25lZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zeW5jQ2FyYXZhbnNBbmRFc2NvcnRzKCk7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBSZWNhbGxlZCBNdXNrZXRlZXIgRXNjb3J0IGZyb20gJHtyLm5hbWV9LmAsICd3YXJuJyk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIGlmICh0aGlzLm1ldHJpY3MuZ29sZCA8IEVTQ09SVF9SRUNSVUlUX0NPU1QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCAke0VTQ09SVF9SRUNSVUlUX0NPU1R9ZyB0byByZWNydWl0IGEgTXVza2V0ZWVyIEVzY29ydCBQYXRyb2wuYCwgJ3dhcm4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5tZXRyaWNzLmdvbGQgLT0gRVNDT1JUX1JFQ1JVSVRfQ09TVDtcbiAgICByLmVzY29ydEFzc2lnbmVkID0gdHJ1ZTtcbiAgICB0aGlzLm1ldHJpY3Muc2NvcmUgKz0gMzU7XG4gICAgdGhpcy5zeW5jQ2FyYXZhbnNBbmRFc2NvcnRzKCk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnbXVza2V0Jyk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBJbXBlcmlhbCBNdXNrZXRlZXIgRXNjb3J0IGRlcGxveWVkIHRvICR7ci5uYW1lfSFgLCAnZ29vZCcpO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZk5ldygnbXVza2V0ZWVycycpO1xuICAgIGlmICghdGhpcy50dXRvcmlhbERvbmUgJiYgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9PT0gMykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IDQ7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY29tbWlzc2lvbldvbmRlcih3b25kZXJJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdyA9IHRoaXMud29uZGVycy5maW5kKCh4KSA9PiB4LmlkID09PSB3b25kZXJJZCk7XG4gICAgaWYgKCF3IHx8IHcuYnVpbHQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5tZXRyaWNzLmdvbGQgPCB3LmNvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCAke3cuY29zdH1nIHRvIGNvbW1pc3Npb24gJHt3Lm5hbWV9LmAsICd3YXJuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMubWV0cmljcy5nb2xkIC09IHcuY29zdDtcbiAgICB3LmJ1aWx0ID0gdHJ1ZTtcbiAgICB3LmxldmVsID0gMTtcbiAgICBjb25zdCBwcm92ID0gdGhpcy5wcm92aW5jZXMuZmluZCgocCkgPT4gcC5pZCA9PT0gdy5wcm92aW5jZUlkKTtcbiAgICBpZiAocHJvdikge1xuICAgICAgcHJvdi53b25kZXJCdWlsdCA9IHcuc3ByaXRlS2V5O1xuICAgICAgcHJvdi5wcm9zcGVyaXR5ID0gTWF0aC5taW4oMTAwLCBwcm92LnByb3NwZXJpdHkgKyAxMik7XG4gICAgICBwcm92LnVucmVzdCA9IE1hdGgubWF4KDAsIHByb3YudW5yZXN0IC0gMTUpO1xuICAgIH1cbiAgICBpZiAody5pZCA9PT0gJ2dyYW5kX21vc3F1ZScpIHtcbiAgICAgIHRoaXMubWV0cmljcy5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMubWV0cmljcy5zdGFiaWxpdHkgKyAxMik7XG4gICAgICB0aGlzLm1ldHJpY3MucHVibGljVHJ1c3QgPSBNYXRoLm1pbigxMDAsIHRoaXMubWV0cmljcy5wdWJsaWNUcnVzdCArIDEwKTtcbiAgICB9IGVsc2UgaWYgKHcuaWQgPT09ICdyb3lhbF9jYXJhdmFuc2VyYWknKSB7XG4gICAgICB0aGlzLm1ldHJpY3MudHJhZGVWaXRhbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5tZXRyaWNzLnRyYWRlVml0YWxpdHkgKyAxMik7XG4gICAgfSBlbHNlIGlmICh3LmlkID09PSAncGFyYWRpc2VfZ2FyZGVuJykge1xuICAgICAgdGhpcy5tZXRyaWNzLnRyYWRlVml0YWxpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMubWV0cmljcy50cmFkZVZpdGFsaXR5ICsgMTQpO1xuICAgICAgdGhpcy5tZXRyaWNzLnB1YmxpY1RydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLm1ldHJpY3MucHVibGljVHJ1c3QgKyAxMik7XG4gICAgfVxuXG4gICAgdGhpcy5tZXRyaWNzLndvbmRlcnNCdWlsdCA9IHRoaXMud29uZGVycy5maWx0ZXIoKHgpID0+IHguYnVpbHQpLmxlbmd0aDtcbiAgICB0aGlzLm1ldHJpY3Muc2NvcmUgKz0gMjUwO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3dvbmRlcicpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgV29uZGVyIENvbXBsZXRlZDogJHt3Lm5hbWV9IWAsICdnb29kJyk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCd3b25kZXJzJyk7XG4gICAgdGhpcy50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIHRoaXMuY2hlY2tFbmRDb25kaXRpb25zKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjb21wdXRlQ2FyYXZhbkdvbGQocm91dGU6IFRyYWRlUm91dGUpOiBudW1iZXIge1xuICAgIGNvbnN0IGZyb21QID0gdGhpcy5wcm92aW5jZXMuZmluZCgocCkgPT4gcC5pZCA9PT0gcm91dGUuZnJvbUlkKTtcbiAgICBjb25zdCB0b1AgPSB0aGlzLnByb3ZpbmNlcy5maW5kKChwKSA9PiBwLmlkID09PSByb3V0ZS50b0lkKTtcbiAgICBjb25zdCBndWlsZEZhY3RvciA9IDEgKyAoKChmcm9tUD8uZ3VpbGRMZXZlbCA/PyAxKSArICh0b1A/Lmd1aWxkTGV2ZWwgPz8gMSkpIC0gMikgKiAwLjE2O1xuICAgIGNvbnN0IG1vdW50YWluQm9udXMgPSByb3V0ZS51c2VNb3VudGFpblBhc3MgPyAxLjYgOiAxLjA7XG4gICAgY29uc3QgYmxvY2thZGVQZW5hbHR5ID0gIXJvdXRlLnVzZU1vdW50YWluUGFzcyAmJiByb3V0ZS5sb3dsYW5kQmxvY2thZGVkID8gMC41NSA6IDEuMDtcbiAgICBjb25zdCBjYXJhdmFuc2VyYWlCb251cyA9IHRoaXMud29uZGVycy5maW5kKCh3KSA9PiB3LmlkID09PSAncm95YWxfY2FyYXZhbnNlcmFpJyk/LmJ1aWx0ID8gMS4zIDogMS4wO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKHJvdXRlLmJhc2VWYWx1ZSAqIGd1aWxkRmFjdG9yICogbW91bnRhaW5Cb251cyAqIGJsb2NrYWRlUGVuYWx0eSAqIGNhcmF2YW5zZXJhaUJvbnVzKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTZWFzb25OYW1lKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIFNFQVNPTlNbdGhpcy5tZXRyaWNzLnNlYXNvbkluZGV4ICUgNF07XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQWxsb3cgYW5pbWF0ZWQgY2FyYXZhbnMgdG8gdHJhdmVsIGV2ZW4gb24gdGhlIHRpdGxlIHNjcmVlbiBmb3IgYSBsaXZlIHdvcmxkIGJhY2tkcm9wIVxuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMiwgTWF0aC5tYXgoMCwgZHQpKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc3RlcEFtYmllbnRDYXJhdmFucyhjbGFtcGVkRHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zdGVwQ2FyYXZhbnNBbmRFc2NvcnRzKGNsYW1wZWREdCk7XG5cbiAgICAvLyBTZWFzb24gcHJvZ3Jlc3Npb25cbiAgICB0aGlzLm1ldHJpY3Muc2Vhc29uUHJvZ3Jlc3MgKz0gY2xhbXBlZER0IC8gU0VBU09OX0RVUkFUSU9OX1NFQztcbiAgICBpZiAodGhpcy5tZXRyaWNzLnNlYXNvblByb2dyZXNzID49IDEpIHtcbiAgICAgIHRoaXMubWV0cmljcy5zZWFzb25Qcm9ncmVzcyAtPSAxO1xuICAgICAgdGhpcy5zZXR0bGVTZWFzb24oKTtcbiAgICB9XG5cbiAgICAvLyBQZXJpb2RpYyBkeW5hbWljIGV2ZW50cyAoYmxvY2thZGVzIC8gY291cnQgcGV0aXRpb25zKVxuICAgIHRoaXMuZXZlbnRDb29sZG93biAtPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMuZXZlbnRDb29sZG93biA8PSAwKSB7XG4gICAgICB0aGlzLmV2ZW50Q29vbGRvd24gPSAyMiArIHRoaXMucmFuZCgpICogMTQ7XG4gICAgICB0aGlzLnRyaWdnZXJEeW5hbWljRXZlbnQoKTtcbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrRW5kQ29uZGl0aW9ucygpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBBbWJpZW50Q2FyYXZhbnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmF2YW5zKSB7XG4gICAgICBjLnByb2dyZXNzICs9IGMuZGlyZWN0aW9uICogYy5zcGVlZCAqIDAuNzUgKiBkdDtcbiAgICAgIGlmIChjLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgYy5wcm9ncmVzcyA9IDE7XG4gICAgICAgIGMuZGlyZWN0aW9uID0gLTE7XG4gICAgICB9IGVsc2UgaWYgKGMucHJvZ3Jlc3MgPD0gMCkge1xuICAgICAgICBjLnByb2dyZXNzID0gMDtcbiAgICAgICAgYy5kaXJlY3Rpb24gPSAxO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lc2NvcnRzKSB7XG4gICAgICBlLnByb2dyZXNzICs9IGUuZGlyZWN0aW9uICogMC4wNjUgKiBkdDtcbiAgICAgIGlmIChlLnByb2dyZXNzID49IDAuODUpIHtcbiAgICAgICAgZS5wcm9ncmVzcyA9IDAuODU7XG4gICAgICAgIGUuZGlyZWN0aW9uID0gLTE7XG4gICAgICB9IGVsc2UgaWYgKGUucHJvZ3Jlc3MgPD0gMC4xNSkge1xuICAgICAgICBlLnByb2dyZXNzID0gMC4xNTtcbiAgICAgICAgZS5kaXJlY3Rpb24gPSAxO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcENhcmF2YW5zQW5kRXNjb3J0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByb3V0ZSBvZiB0aGlzLnJvdXRlcykge1xuICAgICAgaWYgKHJvdXRlLmFjdGl2ZVJhaWRUaW1lciA+IDApIHtcbiAgICAgICAgcm91dGUuYWN0aXZlUmFpZFRpbWVyID0gTWF0aC5tYXgoMCwgcm91dGUuYWN0aXZlUmFpZFRpbWVyIC0gZHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVzY29ydHMpIHtcbiAgICAgIGlmIChlLmZpcmluZ1RpbWVyID4gMCkge1xuICAgICAgICBlLmZpcmluZ1RpbWVyID0gTWF0aC5tYXgoMCwgZS5maXJpbmdUaW1lciAtIGR0KTtcbiAgICAgIH1cbiAgICAgIGUucHJvZ3Jlc3MgKz0gZS5kaXJlY3Rpb24gKiAwLjA5NSAqIGR0O1xuICAgICAgaWYgKGUucHJvZ3Jlc3MgPj0gMC44NSkge1xuICAgICAgICBlLnByb2dyZXNzID0gMC44NTtcbiAgICAgICAgZS5kaXJlY3Rpb24gPSAtMTtcbiAgICAgIH0gZWxzZSBpZiAoZS5wcm9ncmVzcyA8PSAwLjE1KSB7XG4gICAgICAgIGUucHJvZ3Jlc3MgPSAwLjE1O1xuICAgICAgICBlLmRpcmVjdGlvbiA9IDE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyYXZhbnMpIHtcbiAgICAgIGNvbnN0IHJvdXRlID0gdGhpcy5yb3V0ZXMuZmluZCgocikgPT4gci5pZCA9PT0gYy5yb3V0ZUlkKTtcbiAgICAgIGlmICghcm91dGUpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBwcmV2UHJvZ3Jlc3MgPSBjLnByb2dyZXNzO1xuICAgICAgY29uc3Qgc3BlZWRNdWx0ID0gIXJvdXRlLnVzZU1vdW50YWluUGFzcyAmJiByb3V0ZS5sb3dsYW5kQmxvY2thZGVkID8gMC42IDogMS4wO1xuICAgICAgYy5wcm9ncmVzcyArPSBjLmRpcmVjdGlvbiAqIGMuc3BlZWQgKiBzcGVlZE11bHQgKiBkdDtcblxuICAgICAgLy8gTWlkcG9pbnQgYmFuZGl0IGFtYnVzaCBjaGVjayBvbiBNb3VudGFpbiBQYXNzIVxuICAgICAgY29uc3QgY3Jvc3NlZE1pZCA9XG4gICAgICAgIChwcmV2UHJvZ3Jlc3MgPCAwLjUgJiYgYy5wcm9ncmVzcyA+PSAwLjUpIHx8XG4gICAgICAgIChwcmV2UHJvZ3Jlc3MgPiAwLjUgJiYgYy5wcm9ncmVzcyA8PSAwLjUpO1xuXG4gICAgICBpZiAoY3Jvc3NlZE1pZCAmJiByb3V0ZS51c2VNb3VudGFpblBhc3MpIHtcbiAgICAgICAgY29uc3QgYW1idXNoUm9sbCA9IHRoaXMucmFuZCgpO1xuICAgICAgICBpZiAoYW1idXNoUm9sbCA8IHJvdXRlLmJhbmRpdFJpc2spIHtcbiAgICAgICAgICByb3V0ZS5hY3RpdmVSYWlkVGltZXIgPSAyLjY7XG4gICAgICAgICAgaWYgKHJvdXRlLmVzY29ydEFzc2lnbmVkKSB7XG4gICAgICAgICAgICBjb25zdCBlc2NvcnQgPSB0aGlzLmVzY29ydHMuZmluZCgoZSkgPT4gZS5yb3V0ZUlkID09PSByb3V0ZS5pZCk7XG4gICAgICAgICAgICBpZiAoZXNjb3J0KSBlc2NvcnQuZmlyaW5nVGltZXIgPSAwLjc7XG4gICAgICAgICAgICB0aGlzLm1ldHJpY3MucmFpZHNSZXBlbGxlZCArPSAxO1xuICAgICAgICAgICAgdGhpcy5tZXRyaWNzLnNjb3JlICs9IDMwO1xuICAgICAgICAgICAgdGhpcy5tZXRyaWNzLnN0YWJpbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5tZXRyaWNzLnN0YWJpbGl0eSArIDAuOCk7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdtdXNrZXQnKTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnc2tpcm1pc2gnLCByb3V0ZS5pZCwgdHJ1ZSwgMCk7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYE11c2tldGVlciBFc2NvcnQgcmVwZWxsZWQgb3V0bGF3cyBvbiAke3JvdXRlLm5hbWV9IWAsICdnb29kJyk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNvbnN0IGhhc0NhcmF2YW5zZXJhaSA9IHRoaXMud29uZGVycy5maW5kKCh3KSA9PiB3LmlkID09PSAncm95YWxfY2FyYXZhbnNlcmFpJyk/LmJ1aWx0O1xuICAgICAgICAgICAgY29uc3QgbG9zc1JhdGlvID0gaGFzQ2FyYXZhbnNlcmFpID8gMC4yNSA6IDAuNTI7XG4gICAgICAgICAgICBjb25zdCBnb2xkTG9zdCA9IE1hdGgucm91bmQoYy5jYXJnb0dvbGQgKiBsb3NzUmF0aW8pO1xuICAgICAgICAgICAgYy5jYXJnb0dvbGQgPSBNYXRoLm1heCgxMCwgYy5jYXJnb0dvbGQgLSBnb2xkTG9zdCk7XG4gICAgICAgICAgICB0aGlzLm1ldHJpY3Muc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5tZXRyaWNzLnN0YWJpbGl0eSAtIDIuNSk7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdyYWlkJyk7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3NraXJtaXNoJywgcm91dGUuaWQsIGZhbHNlLCBnb2xkTG9zdCk7XG4gICAgICAgICAgICB0aGlzLmVtaXQoXG4gICAgICAgICAgICAgICd0b2FzdCcsXG4gICAgICAgICAgICAgIGBCYW5kaXQgYW1idXNoIG9uICR7cm91dGUubmFtZX0hIExvc3QgJHtnb2xkTG9zdH1nIFx1MjAxNCBhc3NpZ24gYSBNdXNrZXRlZXIgRXNjb3J0IWAsXG4gICAgICAgICAgICAgICdkYW5nZXInXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCdtdXNrZXRlZXJzJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENhcmF2YW4gYXJyaXZhbFxuICAgICAgaWYgKGMucHJvZ3Jlc3MgPj0gMSB8fCBjLnByb2dyZXNzIDw9IDApIHtcbiAgICAgICAgY29uc3QgYXJyaXZlZENpdHlJZCA9IGMucHJvZ3Jlc3MgPj0gMSA/IHJvdXRlLnRvSWQgOiByb3V0ZS5mcm9tSWQ7XG4gICAgICAgIGMucHJvZ3Jlc3MgPSBjLnByb2dyZXNzID49IDEgPyAxIDogMDtcbiAgICAgICAgYy5kaXJlY3Rpb24gPSBjLnByb2dyZXNzID49IDEgPyAtMSA6IDE7XG5cbiAgICAgICAgY29uc3QgZWFybmVkID0gYy5jYXJnb0dvbGQ7XG4gICAgICAgIHRoaXMubWV0cmljcy5nb2xkICs9IGVhcm5lZDtcbiAgICAgICAgdGhpcy5tZXRyaWNzLmNhcmF2YW5zRGVsaXZlcmVkICs9IDE7XG4gICAgICAgIHRoaXMubWV0cmljcy5zY29yZSArPSBNYXRoLnJvdW5kKGVhcm5lZCAqIDAuNSk7XG4gICAgICAgIHRoaXMuZW1pdCgnY2FyYXZhbkRlbGl2ZXJlZCcsIHJvdXRlLmlkLCBhcnJpdmVkQ2l0eUlkLCBlYXJuZWQpO1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjb2luJyk7XG5cbiAgICAgICAgLy8gUmVsb2FkIGNhcmdvIGZvciByZXR1cm4gdHJpcFxuICAgICAgICBjLmNhcmdvR29sZCA9IHRoaXMuY29tcHV0ZUNhcmF2YW5Hb2xkKHJvdXRlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHRsZVNlYXNvbigpOiB2b2lkIHtcbiAgICB0aGlzLm1ldHJpY3Muc2Vhc29uSW5kZXggPSAodGhpcy5tZXRyaWNzLnNlYXNvbkluZGV4ICsgMSkgJSA0O1xuICAgIGlmICh0aGlzLm1ldHJpY3Muc2Vhc29uSW5kZXggPT09IDApIHtcbiAgICAgIHRoaXMubWV0cmljcy55ZWFyICs9IDE7XG4gICAgfVxuXG4gICAgY29uc3QgaGFzTW9zcXVlID0gdGhpcy53b25kZXJzLmZpbmQoKHcpID0+IHcuaWQgPT09ICdncmFuZF9tb3NxdWUnKT8uYnVpbHQgPz8gZmFsc2U7XG4gICAgY29uc3QgaGFzR2FyZGVuID0gdGhpcy53b25kZXJzLmZpbmQoKHcpID0+IHcuaWQgPT09ICdwYXJhZGlzZV9nYXJkZW4nKT8uYnVpbHQgPz8gZmFsc2U7XG5cbiAgICBsZXQgc2Vhc29uVGF4SW5jb21lID0gMDtcbiAgICBsZXQgdG90YWxUcnVzdERlbHRhID0gMDtcbiAgICBsZXQgdG90YWxTdGFiaWxpdHlEZWx0YSA9IDA7XG4gICAgbGV0IHJldm9sdHNDb3VudCA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm92aW5jZXMpIHtcbiAgICAgIGNvbnN0IGJhc2VUYXggPSAxNiArIHAucHJvc3Blcml0eSAqIDAuMjI7XG4gICAgICBpZiAocC50YXhQb2xpY3kgPT09ICd6YWJ0X2ZhaXInKSB7XG4gICAgICAgIHNlYXNvblRheEluY29tZSArPSBNYXRoLnJvdW5kKGJhc2VUYXggKiAxLjApO1xuICAgICAgICBwLnVucmVzdCA9IE1hdGgubWF4KDAsIHAudW5yZXN0IC0gKDMuNSArIHAuY291cnRMZXZlbCAqIDEuNSkpO1xuICAgICAgICBwLnByb3NwZXJpdHkgPSBNYXRoLm1pbigxMDAsIHAucHJvc3Blcml0eSArIDEuNSArIChoYXNHYXJkZW4gPyAxLjUgOiAwKSk7XG4gICAgICAgIHRvdGFsVHJ1c3REZWx0YSArPSAwLjk7XG4gICAgICB9IGVsc2UgaWYgKHAudGF4UG9saWN5ID09PSAnbW9kZXJhdGUnKSB7XG4gICAgICAgIHNlYXNvblRheEluY29tZSArPSBNYXRoLnJvdW5kKGJhc2VUYXggKiAxLjI1KTtcbiAgICAgICAgcC51bnJlc3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHAudW5yZXN0ICsgKDIuNSAtIHAuY291cnRMZXZlbCAqIDEuNCkpKTtcbiAgICAgICAgcC5wcm9zcGVyaXR5ID0gTWF0aC5taW4oMTAwLCBwLnByb3NwZXJpdHkgKyAoaGFzR2FyZGVuID8gMS4yIDogMC4zKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyB0YXhfZmFybWluZ1xuICAgICAgICBzZWFzb25UYXhJbmNvbWUgKz0gTWF0aC5yb3VuZChiYXNlVGF4ICogMS43NSk7XG4gICAgICAgIHAudW5yZXN0ID0gTWF0aC5taW4oMTAwLCBwLnVucmVzdCArIE1hdGgubWF4KDQsIDEzIC0gcC5jb3VydExldmVsICogMikpO1xuICAgICAgICBwLnByb3NwZXJpdHkgPSBNYXRoLm1heCgyMCwgcC5wcm9zcGVyaXR5IC0gMy41KTtcbiAgICAgICAgdG90YWxUcnVzdERlbHRhIC09IDIuMjtcbiAgICAgIH1cblxuICAgICAgaWYgKGhhc01vc3F1ZSkge1xuICAgICAgICBwLnVucmVzdCA9IE1hdGgubWF4KDAsIHAudW5yZXN0IC0gMi41KTtcbiAgICAgIH1cblxuICAgICAgLy8gUmV2b2x0IGNoZWNrXG4gICAgICBpZiAocC51bnJlc3QgPj0gNzIgJiYgIXAucmV2b2x0QWN0aXZlKSB7XG4gICAgICAgIHAucmV2b2x0QWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAncmV2b2x0Jyk7XG4gICAgICAgIHRoaXMuZW1pdChcbiAgICAgICAgICAndG9hc3QnLFxuICAgICAgICAgIGBUYXggUmV2b2x0IGluICR7cC5uYW1lfSEgU3dpdGNoIHRvIEZhaXIgWmFidCB0YXhlcyBvciBleHBhbmQgQ2l2aWMgQ291cnRzIWAsXG4gICAgICAgICAgJ2RhbmdlcidcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCd0YXhfZmFybWluZycpO1xuICAgICAgfSBlbHNlIGlmIChwLnJldm9sdEFjdGl2ZSAmJiBwLnVucmVzdCA8IDQ1KSB7XG4gICAgICAgIHAucmV2b2x0QWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgT3JkZXIgcmVzdG9yZWQgaW4gJHtwLm5hbWV9IWAsICdnb29kJyk7XG4gICAgICB9XG5cbiAgICAgIGlmIChwLnJldm9sdEFjdGl2ZSkge1xuICAgICAgICByZXZvbHRzQ291bnQgKz0gMTtcbiAgICAgICAgc2Vhc29uVGF4SW5jb21lIC09IDE4O1xuICAgICAgICB0b3RhbFN0YWJpbGl0eURlbHRhIC09IDQuNTtcbiAgICAgIH0gZWxzZSBpZiAocC5jb3VydExldmVsID49IDIgJiYgcC51bnJlc3QgPCAyNSkge1xuICAgICAgICB0b3RhbFN0YWJpbGl0eURlbHRhICs9IDAuOTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFc2NvcnQgJiBjb3VydCB1cGtlZXBcbiAgICBjb25zdCBlc2NvcnRDb3VudCA9IHRoaXMucm91dGVzLmZpbHRlcigocikgPT4gci5lc2NvcnRBc3NpZ25lZCkubGVuZ3RoO1xuICAgIGNvbnN0IHVwa2VlcCA9IGVzY29ydENvdW50ICogRVNDT1JUX1VQS0VFUF9QRVJfU0VBU09OO1xuICAgIGNvbnN0IG5ldFNlYXNvbkdvbGQgPSBNYXRoLm1heCgtNDAsIHNlYXNvblRheEluY29tZSAtIHVwa2VlcCk7XG4gICAgdGhpcy5tZXRyaWNzLmdvbGQgPSBNYXRoLm1heCgwLCB0aGlzLm1ldHJpY3MuZ29sZCArIG5ldFNlYXNvbkdvbGQpO1xuXG4gICAgY29uc3QgYXZnUHJvc3Blcml0eSA9XG4gICAgICB0aGlzLnByb3ZpbmNlcy5yZWR1Y2UoKHN1bSwgcCkgPT4gc3VtICsgcC5wcm9zcGVyaXR5LCAwKSAvIHRoaXMucHJvdmluY2VzLmxlbmd0aDtcbiAgICBjb25zdCBhdmdHdWlsZCA9XG4gICAgICB0aGlzLnByb3ZpbmNlcy5yZWR1Y2UoKHN1bSwgcCkgPT4gc3VtICsgcC5ndWlsZExldmVsLCAwKSAvIHRoaXMucHJvdmluY2VzLmxlbmd0aDtcblxuICAgIHRoaXMubWV0cmljcy5wdWJsaWNUcnVzdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy5tZXRyaWNzLnB1YmxpY1RydXN0ICsgdG90YWxUcnVzdERlbHRhKSk7XG4gICAgdGhpcy5tZXRyaWNzLnRyYWRlVml0YWxpdHkgPSBNYXRoLm1heChcbiAgICAgIDE1LFxuICAgICAgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKGF2Z1Byb3NwZXJpdHkgKiAwLjY1ICsgYXZnR3VpbGQgKiAxMCArIChoYXNHYXJkZW4gPyA4IDogMCkpKVxuICAgICk7XG4gICAgdGhpcy5tZXRyaWNzLnN0YWJpbGl0eSA9IE1hdGgubWF4KFxuICAgICAgMCxcbiAgICAgIE1hdGgubWluKFxuICAgICAgICAxMDAsXG4gICAgICAgIHRoaXMubWV0cmljcy5zdGFiaWxpdHkgK1xuICAgICAgICAgIHRvdGFsU3RhYmlsaXR5RGVsdGEgK1xuICAgICAgICAgICh0aGlzLm1ldHJpY3MucHVibGljVHJ1c3QgPj0gNzAgPyAxLjIgOiB0aGlzLm1ldHJpY3MucHVibGljVHJ1c3QgPCA0MCA/IC0yLjAgOiAwKVxuICAgICAgKVxuICAgICk7XG5cbiAgICBpZiAocmV2b2x0c0NvdW50ID09PSAwKSB7XG4gICAgICB0aGlzLmVtaXQoXG4gICAgICAgICd0b2FzdCcsXG4gICAgICAgIGAke3RoaXMuZ2V0U2Vhc29uTmFtZSgpfSAke3RoaXMubWV0cmljcy55ZWFyfTogTmV0IFRyZWFzdXJ5ICR7bmV0U2Vhc29uR29sZCA+PSAwID8gJysnIDogJyd9JHtuZXRTZWFzb25Hb2xkfWdgLFxuICAgICAgICAnZ29vZCdcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRHluYW1pY0V2ZW50KCk6IHZvaWQge1xuICAgIC8vIFRvZ2dsZSBhIGxvd2xhbmQgY3VzdG9tcyBibG9ja2FkZSBvbiBvbmUgcm91dGUgdG8gZW5jb3VyYWdlIG1vdW50YWluIHBhc3MgZGV0b3Vyc1xuICAgIGNvbnN0IGJsb2NrYWRlZCA9IHRoaXMucm91dGVzLmZpbmQoKHIpID0+IHIubG93bGFuZEJsb2NrYWRlZCk7XG4gICAgaWYgKGJsb2NrYWRlZCkge1xuICAgICAgYmxvY2thZGVkLmxvd2xhbmRCbG9ja2FkZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTG93bGFuZCBjdXN0b21zIGNsZWFyZWQgb24gJHtibG9ja2FkZWQubmFtZX0uYCwgJ2dvb2QnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgY2FuZGlkYXRlcyA9IHRoaXMucm91dGVzLmZpbHRlcigocikgPT4gIXIudXNlTW91bnRhaW5QYXNzKTtcbiAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBjYW5kaWRhdGVzW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgICAgdGFyZ2V0Lmxvd2xhbmRCbG9ja2FkZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KFxuICAgICAgICAndG9hc3QnLFxuICAgICAgICBgQ3VzdG9tcyBkZWxheSBvbiAke3RhcmdldC5uYW1lfSEgQ2xpY2sgdGhlIHJvdXRlIHRvIGRldG91ciB2aWEgTW91bnRhaW4gUGFzcy5gLFxuICAgICAgICAnd2FybidcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0VuZENvbmRpdGlvbnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5tZXRyaWNzLnN0YWJpbGl0eSA8PSAwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdyZXZvbHQnKTtcbiAgICAgIHRoaXMuZW1pdCgnc2NyZWVuQ2hhbmdlZCcsIHRoaXMuc2NyZWVuKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubWV0cmljcy53b25kZXJzQnVpbHQgPj0gMyAmJiB0aGlzLm1ldHJpY3Muc3RhYmlsaXR5ID49IDgwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3dvbmRlcicpO1xuICAgICAgdGhpcy5lbWl0KCdzY3JlZW5DaGFuZ2VkJywgdGhpcy5zY3JlZW4pO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENPTkNFUFRTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvd29ybGREYXRhJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4uL3N5c3RlbXMvQXVkaW9Db250cm9sbGVyJztcbmltcG9ydCB7IFNpbXVsYXRpb24gfSBmcm9tICcuLi9zeXN0ZW1zL1NpbXVsYXRpb24nO1xuaW1wb3J0IHsgQ29uY2VwdElkLCBQcm92aW5jZSwgVGF4UG9saWN5LCBUcmFkZVJvdXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgT3ZlcmxheVVJIHtcbiAgcHJpdmF0ZSBzaW06IFNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBvblN0YXJ0TmV3OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uQ29udGludWU6ICgpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBidG5TdGFydE5ldyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtbmV3JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlLXNhdmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZEdvbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdvbGQnKSE7XG4gIHByaXZhdGUgaHVkU3RhYmlsaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFiaWxpdHknKSE7XG4gIHByaXZhdGUgaHVkVHJhZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRyYWRlJykhO1xuICBwcml2YXRlIGh1ZFRydXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10cnVzdCcpITtcbiAgcHJpdmF0ZSBodWRTZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlYXNvbicpITtcbiAgcHJpdmF0ZSBodWRZZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC15ZWFyJykhO1xuXG4gIHByaXZhdGUgYnRuV29uZGVycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4td29uZGVycycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvZGV4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb2RleCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgcHJpdmF0ZSB0dXRTdGVwQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtYmFkZ2UnKSE7XG4gIHByaXZhdGUgdHV0U3RlcEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtYm9keScpITtcbiAgcHJpdmF0ZSBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dFNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBldmVudFRvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LXRvYXN0JykhO1xuICBwcml2YXRlIGluc3BlY3RvclBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1wYW5lbCcpITtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJykhO1xuICBwcml2YXRlIG1vZGFsVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRhZycpITtcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhO1xuICBwcml2YXRlIG1vZGFsQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykhO1xuICBwcml2YXRlIG1vZGFsQ2FsbG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jYWxsb3V0JykhO1xuICBwcml2YXRlIG1vZGFsRm9vdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWZvb3RlcicpITtcblxuICBwcml2YXRlIGxpYnJhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaWJyYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGxpYk1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGliLW1vZGFsLXRpdGxlJykhO1xuICBwcml2YXRlIGxpYk1vZGFsQ29udGVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaWItbW9kYWwtY29udGVudCcpITtcbiAgcHJpdmF0ZSBidG5MaWJDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGliLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b29sdGlwQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2x0aXAtYm94JykhO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RJbnNwZWN0b3JLZXkgPSAnJztcblxuICBjb25zdHJ1Y3RvcihcbiAgICBzaW06IFNpbXVsYXRpb24sXG4gICAgYXVkaW86IEF1ZGlvQ29udHJvbGxlcixcbiAgICBjYWxsYmFja3M6IHsgb25TdGFydE5ldzogKCkgPT4gdm9pZDsgb25Db250aW51ZTogKCkgPT4gdm9pZCB9XG4gICkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLm9uU3RhcnROZXcgPSBjYWxsYmFja3Mub25TdGFydE5ldztcbiAgICB0aGlzLm9uQ29udGludWUgPSBjYWxsYmFja3Mub25Db250aW51ZTtcblxuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kVG9vbHRpcHMoKTtcbiAgICB0aGlzLmJpbmRTaW1FdmVudHMoKTtcbiAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIYXNTYXZlZEdhbWUoaGFzU2F2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuQ29udGludWUuc3R5bGUuZGlzcGxheSA9IGhhc1NhdmUgPyAnaW5saW5lLWZsZXgnIDogJ25vbmUnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydE5ldy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub25TdGFydE5ldygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub25Db250aW51ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Xb25kZXJzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuV29uZGVyc01vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvZGV4LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuQ29kZXhNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9ICF0aGlzLnNpbS5wYXVzZWQ7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBpZiAodGhpcy5zaW0udHV0b3JpYWxTdGVwSW5kZXggPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMuc2ltLnR1dG9yaWFsU3RlcEluZGV4ICs9IDE7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNpbS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0U2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5MaWJDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMubGlicmFyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5saWJyYXJ5TW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmxpYnJhcnlNb2RhbCkge1xuICAgICAgICB0aGlzLmxpYnJhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFRvb2x0aXBzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNob3dUaXAgPSAoZWw6IEhUTUxFbGVtZW50LCB4OiBudW1iZXIsIHk6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgdGl0bGUgPSBlbC5nZXRBdHRyaWJ1dGUoJ2RhdGEtdGlwLXRpdGxlJyk7XG4gICAgICBjb25zdCBib2R5ID0gZWwuZ2V0QXR0cmlidXRlKCdkYXRhLXRpcC1ib2R5Jyk7XG4gICAgICBpZiAoIXRpdGxlIHx8ICFib2R5KSByZXR1cm47XG4gICAgICB0aGlzLnRvb2x0aXBCb3guaW5uZXJIVE1MID0gYDxzdHJvbmc+JHt0aXRsZX08L3N0cm9uZz4ke2JvZHl9YDtcbiAgICAgIHRoaXMudG9vbHRpcEJveC5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLnRvb2x0aXBCb3guZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBsZWZ0ID0gTWF0aC5taW4od2luZG93LmlubmVyV2lkdGggLSByZWN0LndpZHRoIC0gMTIsIE1hdGgubWF4KDEyLCB4ICsgMTQpKTtcbiAgICAgIGNvbnN0IHRvcCA9IE1hdGgubWluKHdpbmRvdy5pbm5lckhlaWdodCAtIHJlY3QuaGVpZ2h0IC0gMTIsIE1hdGgubWF4KDEyLCB5ICsgMTYpKTtcbiAgICAgIHRoaXMudG9vbHRpcEJveC5zdHlsZS5sZWZ0ID0gYCR7bGVmdH1weGA7XG4gICAgICB0aGlzLnRvb2x0aXBCb3guc3R5bGUudG9wID0gYCR7dG9wfXB4YDtcbiAgICB9O1xuXG4gICAgY29uc3QgaGlkZVRpcCA9ICgpID0+IHtcbiAgICAgIHRoaXMudG9vbHRpcEJveC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIH07XG5cbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyb3ZlcicsIChlKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXQgPSAoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQgfCBudWxsKT8uY2xvc2VzdCgnW2RhdGEtdGlwLXRpdGxlXScpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmICh0YXJnZXQpIHNob3dUaXAodGFyZ2V0LCBlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMudG9vbHRpcEJveC5zdHlsZS5kaXNwbGF5ID09PSAnYmxvY2snKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IChlLnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGwpPy5jbG9zZXN0KCdbZGF0YS10aXAtdGl0bGVdJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgICBpZiAodGFyZ2V0KSBzaG93VGlwKHRhcmdldCwgZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgICBlbHNlIGhpZGVUaXAoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyb3V0JywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IChlLnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGwpPy5jbG9zZXN0KCdbZGF0YS10aXAtdGl0bGVdJyk7XG4gICAgICBpZiAodGFyZ2V0KSBoaWRlVGlwKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHRoaXMucmVuZGVyKCkpO1xuICAgIHRoaXMuc2ltLm9uKCdzZWxlY3Rpb25DaGFuZ2VkJywgKCkgPT4ge1xuICAgICAgdGhpcy5sYXN0SW5zcGVjdG9yS2V5ID0gJyc7XG4gICAgICB0aGlzLnJlbmRlckluc3BlY3RvcigpO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdjb25jZXB0VHJpZ2dlcmVkJywgKGlkKSA9PiB0aGlzLnNob3dDb25jZXB0TW9kYWwoaWQpKTtcbiAgICB0aGlzLnNpbS5vbigndG9hc3QnLCAobXNnLCBraW5kKSA9PiB0aGlzLnNob3dUb2FzdChtc2csIGtpbmQpKTtcbiAgICB0aGlzLnNpbS5vbignc2Z4JywgKGtleSkgPT4gdGhpcy5hdWRpby5wbGF5U2Z4KGtleSkpO1xuICAgIHRoaXMuc2ltLm9uKCdzY3JlZW5DaGFuZ2VkJywgKHNjcmVlbikgPT4ge1xuICAgICAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCd0aXRsZS1oaWRkZW4nKTtcbiAgICAgIH0gZWxzZSBpZiAoc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QuYWRkKCd0aXRsZS1oaWRkZW4nKTtcbiAgICAgIH0gZWxzZSBpZiAoc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdGhpcy5zaG93RW5kTW9kYWwodHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKHNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnNob3dFbmRNb2RhbChmYWxzZSk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcsIGtpbmQ6ICdnb29kJyB8ICd3YXJuJyB8ICdkYW5nZXInKTogdm9pZCB7XG4gICAgdGhpcy5ldmVudFRvYXN0LnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuZXZlbnRUb2FzdC5zdHlsZS5ib3JkZXJDb2xvciA9XG4gICAgICBraW5kID09PSAnZGFuZ2VyJyA/ICcjZmY4Yzk4JyA6IGtpbmQgPT09ICd3YXJuJyA/ICcjZjJjOTZiJyA6ICcjNmFkM2FlJztcbiAgICB0aGlzLmV2ZW50VG9hc3QuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50VG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDQyMDApO1xuICB9XG5cbiAgcHVibGljIHNob3dDb25jZXB0TW9kYWwoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbaWRdO1xuICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICBjb25zdCB3YXNQYXVzZWQgPSB0aGlzLnNpbS5wYXVzZWQ7XG4gICAgdGhpcy5zaW0ucGF1c2VkID0gdHJ1ZTtcblxuICAgIHRoaXMubW9kYWxUYWcudGV4dENvbnRlbnQgPSBlbnRyeS50YWc7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gZW50cnkudGl0bGU7XG4gICAgdGhpcy5tb2RhbEJvZHkudGV4dENvbnRlbnQgPSBlbnRyeS5wbGFpbkV4cGxhbmF0aW9uO1xuICAgIHRoaXMubW9kYWxDYWxsb3V0LnRleHRDb250ZW50ID0gZW50cnkucmVhbFdvcmxkTGluaztcbiAgICB0aGlzLm1vZGFsRm9vdGVyLmlubmVySFRNTCA9ICcnO1xuXG4gICAgY29uc3Qgb2tCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBva0J0bi5jbGFzc05hbWUgPSAnYnRuIGJ0bi1wcmltYXJ5JztcbiAgICBva0J0bi50ZXh0Q29udGVudCA9ICdHb3QgSXQgXHUyMDE0IENvbnRpbnVlIEdvdmVybmluZyc7XG4gICAgb2tCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IHdhc1BhdXNlZDtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbEZvb3Rlci5hcHBlbmRDaGlsZChva0J0bik7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dFbmRNb2RhbCh2aWN0b3J5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFRhZy50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyAnSW1wZXJpYWwgR29sZGVuIEFnZSBBY2hpZXZlZCEnIDogJ0ltcGVyaWFsIENyaXNpcyc7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gdmljdG9yeVxuICAgICAgPyAnQSBGbG91cmlzaGluZyBDb3Ntb3BvbGl0YW4gRW1waXJlJ1xuICAgICAgOiAnSW1wZXJpYWwgU3RhYmlsaXR5IENvbGxhcHNlZCc7XG4gICAgdGhpcy5tb2RhbEJvZHkudGV4dENvbnRlbnQgPSB2aWN0b3J5XG4gICAgICA/IGBUaHJvdWdoIGZhaXIgWmFidCBsYW5kLXRheCBzdXJ2ZXlzLCBsaXZlbHkgYXJ0aXNhbiBndWlsZHMsIGd1YXJkZWQgbW91bnRhaW4gY2FyYXZhbnMsIGFuZCBpbmNsdXNpdmUgU3VsaC1pIEt1bCBjaXZpYyBjb3VydHMsIHlvdXIgZW1waXJlIGNvbXBsZXRlZCBhbGwgMyBBcmNoaXRlY3R1cmFsIFdvbmRlcnMgd2l0aCAke01hdGgucm91bmQodGhpcy5zaW0ubWV0cmljcy5zdGFiaWxpdHkpfSUgU3RhYmlsaXR5IWBcbiAgICAgIDogJ1dpZGVzcHJlYWQgdW5yZXN0IGFuZCB1bmd1YXJkZWQgdHJhZGUgcm91dGVzIGZyYWN0dXJlZCBpbXBlcmlhbCBzdGFiaWxpdHkuIFRyeSBzd2l0Y2hpbmcgaGFyc2ggdGF4LWZhcm1pbmcgcHJvdmluY2VzIHRvIEZhaXIgWmFidCBzdXJ2ZXlzIGFuZCBmdW5kaW5nIEluY2x1c2l2ZSBDaXZpYyBDb3VydHMgZWFybGllci4nO1xuICAgIHRoaXMubW9kYWxDYWxsb3V0LnRleHRDb250ZW50ID0gYEZpbmFsIFNjb3JlOiAke3RoaXMuc2ltLm1ldHJpY3Muc2NvcmV9IFx1MjAyMiBDYXJhdmFucyBEZWxpdmVyZWQ6ICR7dGhpcy5zaW0ubWV0cmljcy5jYXJhdmFuc0RlbGl2ZXJlZH0gXHUyMDIyIE91dGxhdyBSYWlkcyBSZXBlbGxlZDogJHt0aGlzLnNpbS5tZXRyaWNzLnJhaWRzUmVwZWxsZWR9YDtcbiAgICB0aGlzLm1vZGFsRm9vdGVyLmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKHZpY3RvcnkpIHtcbiAgICAgIGNvbnN0IGtlZXBCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGtlZXBCdG4uY2xhc3NOYW1lID0gJ2J0biBidG4tZW1lcmFsZCc7XG4gICAgICBrZWVwQnRuLnRleHRDb250ZW50ID0gJ0NvbnRpbnVlIEdvdmVybmluZyc7XG4gICAgICBrZWVwQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMubW9kYWxGb290ZXIuYXBwZW5kQ2hpbGQoa2VlcEJ0bik7XG4gICAgfVxuXG4gICAgY29uc3QgcmVzdGFydEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIHJlc3RhcnRCdG4uY2xhc3NOYW1lID0gJ2J0biBidG4tcHJpbWFyeSc7XG4gICAgcmVzdGFydEJ0bi50ZXh0Q29udGVudCA9ICdTdGFydCBOZXcgUmVpZ24nO1xuICAgIHJlc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMub25TdGFydE5ldygpO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxGb290ZXIuYXBwZW5kQ2hpbGQocmVzdGFydEJ0bik7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Xb25kZXJzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5saWJNb2RhbFRpdGxlLnRleHRDb250ZW50ID0gJ0ltcGVyaWFsIEFyY2hpdGVjdHVyYWwgV29uZGVycyc7XG4gICAgdGhpcy5saWJNb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBjb25zdCBpbnRybyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTtcbiAgICBpbnRyby5jbGFzc05hbWUgPSAnbW9kYWwtYm9keSc7XG4gICAgaW50cm8uc3R5bGUuZm9udFNpemUgPSAnMTRweCc7XG4gICAgaW50cm8udGV4dENvbnRlbnQgPVxuICAgICAgJ0NvbW1pc3Npb24gaWNvbmljIHB1YmxpYyBtb251bWVudHMgdG8gdW5pdGUgeW91ciBlbXBpcmUuIEJ1aWxkaW5nIGFsbCAzIHdvbmRlcnMgd2hpbGUgbWFpbnRhaW5pbmcgODAlKyBJbXBlcmlhbCBTdGFiaWxpdHkgdXNoZXJzIGluIGEgR29sZGVuIEFnZSEnO1xuICAgIHRoaXMubGliTW9kYWxDb250ZW50LmFwcGVuZENoaWxkKGludHJvKTtcblxuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLnNpbS53b25kZXJzKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICd3b25kZXItaXRlbSc7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSB0aGlzLnNpbS5tZXRyaWNzLmdvbGQgPj0gdy5jb3N0O1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvJHt3LnNwcml0ZUtleX0ucG5nXCIgYWx0PVwiJHt3Lm5hbWV9XCIgLz5cbiAgICAgICAgPGRpdiBjbGFzcz1cIndvbmRlci1pbmZvXCI+XG4gICAgICAgICAgPGg0PiR7dy5uYW1lfSAke3cuYnVpbHQgPyAnJiN4MjcwNTsnIDogJyd9PC9oND5cbiAgICAgICAgICA8cD4ke3cuc3VtbWFyeX08L3A+XG4gICAgICAgICAgPHAgc3R5bGU9XCJjb2xvcjojMWY2ZjU0OyBmb250LXdlaWdodDo3MDA7IG1hcmdpbi1ib3R0b206NnB4O1wiPiR7dy5lZmZlY3RUZXh0fTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gdy5idWlsdCA/ICdidG4gYnRuLWVtZXJhbGQgYnRuLXNtJyA6ICdidG4gYnRuLXByaW1hcnkgYnRuLXNtJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHcuYnVpbHQgPyAnQ29tcGxldGVkJyA6IGBCdWlsZCAoJHt3LmNvc3R9ZylgO1xuICAgICAgYnRuLmRpc2FibGVkID0gdy5idWlsdCB8fCAhY2FuQWZmb3JkO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zaW0uY29tbWlzc2lvbldvbmRlcih3LmlkKSkge1xuICAgICAgICAgIHRoaXMub3BlbldvbmRlcnNNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGNhcmQucXVlcnlTZWxlY3RvcignLndvbmRlci1pbmZvJykhLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLmxpYk1vZGFsQ29udGVudC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLmxpYnJhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNvZGV4TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5saWJNb2RhbFRpdGxlLnRleHRDb250ZW50ID0gJ0ltcGVyaWFsIENvZGV4IFx1MjAxNCBQbGFpbi1MYW5ndWFnZSBHdWlkZSc7XG4gICAgdGhpcy5saWJNb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBPYmplY3QudmFsdWVzKENPTkNFUFRTKSkge1xuICAgICAgY29uc3QgYmxvY2sgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGJsb2NrLmNsYXNzTmFtZSA9ICd3b25kZXItaXRlbSc7XG4gICAgICBibG9jay5zdHlsZS5mbGV4RGlyZWN0aW9uID0gJ2NvbHVtbic7XG4gICAgICBibG9jay5zdHlsZS5hbGlnbkl0ZW1zID0gJ2ZsZXgtc3RhcnQnO1xuICAgICAgYmxvY2suaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cIm1vZGFsLXRhZ1wiIHN0eWxlPVwibWFyZ2luLWJvdHRvbTo0cHg7XCI+JHtlbnRyeS50YWd9PC9zcGFuPlxuICAgICAgICA8aDQgc3R5bGU9XCJtYXJnaW46MCAwIDRweDsgY29sb3I6IzE0Mjg0YjtcIj4ke2VudHJ5LnRpdGxlfTwvaDQ+XG4gICAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjAgMCA2cHg7IGZvbnQtc2l6ZToxNHB4OyBjb2xvcjojMjIxYTEyO1wiPiR7ZW50cnkucGxhaW5FeHBsYW5hdGlvbn08L3A+XG4gICAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjA7IGZvbnQtc2l6ZToxM3B4OyBjb2xvcjojMWY2ZjU0OyBmb250LXdlaWdodDo3MDA7XCI+JHtlbnRyeS5yZWFsV29ybGRMaW5rfTwvcD5cbiAgICAgIGA7XG4gICAgICB0aGlzLmxpYk1vZGFsQ29udGVudC5hcHBlbmRDaGlsZChibG9jayk7XG4gICAgfVxuICAgIHRoaXMubGlicmFyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gdGhpcy5zaW0ubWV0cmljcztcbiAgICB0aGlzLmh1ZEdvbGQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKG0uZ29sZCl9Z2A7XG5cbiAgICBjb25zdCBzdGFiID0gTWF0aC5yb3VuZChtLnN0YWJpbGl0eSk7XG4gICAgdGhpcy5odWRTdGFiaWxpdHkudGV4dENvbnRlbnQgPSBgJHtzdGFifSVgO1xuICAgIHRoaXMuaHVkU3RhYmlsaXR5LmNsYXNzTmFtZSA9IGBzdGF0LXZhbHVlICR7c3RhYiA+PSA2NSA/ICdnb29kJyA6IHN0YWIgPj0gMzUgPyAnd2FybicgOiAnZGFuZ2VyJ31gO1xuXG4gICAgY29uc3QgdHJhZGUgPSBNYXRoLnJvdW5kKG0udHJhZGVWaXRhbGl0eSk7XG4gICAgdGhpcy5odWRUcmFkZS50ZXh0Q29udGVudCA9IGAke3RyYWRlfSVgO1xuICAgIHRoaXMuaHVkVHJhZGUuY2xhc3NOYW1lID0gYHN0YXQtdmFsdWUgJHt0cmFkZSA+PSA2NSA/ICdnb29kJyA6ICd3YXJuJ31gO1xuXG4gICAgY29uc3QgdHJ1c3QgPSBNYXRoLnJvdW5kKG0ucHVibGljVHJ1c3QpO1xuICAgIHRoaXMuaHVkVHJ1c3QudGV4dENvbnRlbnQgPSBgJHt0cnVzdH0lYDtcbiAgICB0aGlzLmh1ZFRydXN0LmNsYXNzTmFtZSA9IGBzdGF0LXZhbHVlICR7dHJ1c3QgPj0gNjUgPyAnZ29vZCcgOiB0cnVzdCA+PSA0MCA/ICd3YXJuJyA6ICdkYW5nZXInfWA7XG5cbiAgICB0aGlzLmh1ZFNlYXNvbi50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmdldFNlYXNvbk5hbWUoKTtcbiAgICB0aGlzLmh1ZFllYXIudGV4dENvbnRlbnQgPSBTdHJpbmcobS55ZWFyKTtcblxuICAgIHRoaXMuYnRuV29uZGVycy50ZXh0Q29udGVudCA9IGBXb25kZXJzICgke20ud29uZGVyc0J1aWx0fS8zKWA7XG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHRoaXMuc2ltLnBhdXNlZCA/ICdSZXN1bWUnIDogJ1BhdXNlJztcbiAgICB0aGlzLmJ0blBhdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLnBhdXNlZCk7XG5cbiAgICAvLyBUdXRvcmlhbCBiYW5uZXJcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLnR1dG9yaWFsRG9uZSkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW01hdGgubWluKHRoaXMuc2ltLnR1dG9yaWFsU3RlcEluZGV4LCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKV07XG4gICAgICB0aGlzLnR1dFN0ZXBCYWRnZS50ZXh0Q29udGVudCA9IHN0ZXAuYmFkZ2U7XG4gICAgICB0aGlzLnR1dFN0ZXBCb2R5LnRleHRDb250ZW50ID0gc3RlcC50ZXh0O1xuICAgICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5zaW0udHV0b3JpYWxTdGVwSW5kZXggPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnRmluaXNoJyA6ICdOZXh0JztcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJJbnNwZWN0b3IoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySW5zcGVjdG9yKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5pbnNwZWN0b3JQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaW0uc2VsZWN0ZWRQcm92aW5jZUlkKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zaW0ucHJvdmluY2VzLmZpbmQoKHgpID0+IHguaWQgPT09IHRoaXMuc2ltLnNlbGVjdGVkUHJvdmluY2VJZCk7XG4gICAgICBpZiAocCkge1xuICAgICAgICBjb25zdCBrZXkgPSBgcDoke3AuaWR9OiR7cC50YXhQb2xpY3l9OiR7cC5ndWlsZExldmVsfToke3AuY291cnRMZXZlbH06JHtNYXRoLnJvdW5kKHAucHJvc3Blcml0eSl9OiR7TWF0aC5yb3VuZChwLnVucmVzdCl9OiR7cC5yZXZvbHRBY3RpdmV9OiR7TWF0aC5mbG9vcih0aGlzLnNpbS5tZXRyaWNzLmdvbGQgLyA1KX1gO1xuICAgICAgICBpZiAoa2V5ICE9PSB0aGlzLmxhc3RJbnNwZWN0b3JLZXkpIHtcbiAgICAgICAgICB0aGlzLmxhc3RJbnNwZWN0b3JLZXkgPSBrZXk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJQcm92aW5jZUluc3BlY3RvcihwKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmluc3BlY3RvclBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltLnNlbGVjdGVkUm91dGVJZCkge1xuICAgICAgY29uc3QgciA9IHRoaXMuc2ltLnJvdXRlcy5maW5kKCh4KSA9PiB4LmlkID09PSB0aGlzLnNpbS5zZWxlY3RlZFJvdXRlSWQpO1xuICAgICAgaWYgKHIpIHtcbiAgICAgICAgY29uc3Qga2V5ID0gYHI6JHtyLmlkfToke3IudXNlTW91bnRhaW5QYXNzfToke3IuZXNjb3J0QXNzaWduZWR9OiR7ci5sb3dsYW5kQmxvY2thZGVkfToke01hdGguZmxvb3IodGhpcy5zaW0ubWV0cmljcy5nb2xkIC8gNSl9YDtcbiAgICAgICAgaWYgKGtleSAhPT0gdGhpcy5sYXN0SW5zcGVjdG9yS2V5KSB7XG4gICAgICAgICAgdGhpcy5sYXN0SW5zcGVjdG9yS2V5ID0ga2V5O1xuICAgICAgICAgIHRoaXMucmVuZGVyUm91dGVJbnNwZWN0b3Iocik7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5pbnNwZWN0b3JQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuaW5zcGVjdG9yUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclByb3ZpbmNlSW5zcGVjdG9yKHA6IFByb3ZpbmNlKTogdm9pZCB7XG4gICAgY29uc3QgZ3VpbGRDb3N0ID0gdGhpcy5zaW0uZ2V0R3VpbGRVcGdyYWRlQ29zdChwKTtcbiAgICBjb25zdCBjb3VydENvc3QgPSB0aGlzLnNpbS5nZXRDb3VydFVwZ3JhZGVDb3N0KHApO1xuXG4gICAgdGhpcy5pbnNwZWN0b3JQYW5lbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLWhlYWRlclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxoMyBjbGFzcz1cImluc3BlY3Rvci10aXRsZVwiPiR7cC5uYW1lfTwvaDM+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImluc3BlY3Rvci1zdWJcIj4ke3AucmVnaW9uTGFiZWx9ICZidWxsOyAke3AuY29tbXVuaXRpZXN9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNsb3NlLWluc3BlY3RvclwiIGNsYXNzPVwiY2xvc2UtYnRuXCIgYXJpYS1sYWJlbD1cIkNsb3NlXCI+JnRpbWVzOzwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItZ3JpZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1tZXRlclwiIGRhdGEtdGlwLXRpdGxlPVwiUHJvdmluY2UgUHJvc3Blcml0eVwiIGRhdGEtdGlwLWJvZHk9XCJNZWFzdXJlcyBsb2NhbCBoYXJ2ZXN0cyBhbmQgYmF6YWFyIHdlYWx0aC4gSGlnaGVyIHByb3NwZXJpdHkgaW5jcmVhc2VzIGZhaXIgWmFidCB0YXggcmV2ZW51ZS5cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1tZXRlci1sYWJlbFwiPlByb3NwZXJpdHk8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1tZXRlci12YWxcIiBzdHlsZT1cImNvbG9yOiM3ZWUzYjhcIj4ke01hdGgucm91bmQocC5wcm9zcGVyaXR5KX0lPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1tZXRlclwiIGRhdGEtdGlwLXRpdGxlPVwiTG9jYWwgVW5yZXN0XCIgZGF0YS10aXAtYm9keT1cIklmIHVucmVzdCByZWFjaGVzIDcyJSwgYSBUYXggUmV2b2x0IGJyZWFrcyBvdXQhIExvd2VyIHVucmVzdCB1c2luZyBGYWlyIFphYnQgdGF4ZXMgYW5kIEluY2x1c2l2ZSBDaXZpYyBDb3VydHMuXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1pbmktbWV0ZXItbGFiZWxcIj5VbnJlc3Q8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1tZXRlci12YWxcIiBzdHlsZT1cImNvbG9yOiR7cC51bnJlc3QgPiA1MCA/ICcjZmY4Yzk4JyA6ICcjZjJjOTZiJ31cIj4ke01hdGgucm91bmQocC51bnJlc3QpfSU8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtaW5pLW1ldGVyXCIgZGF0YS10aXAtdGl0bGU9XCJDaXZpYyBTdGF0dXNcIiBkYXRhLXRpcC1ib2R5PVwiU2hvd3Mgd2hldGhlciB0aGUgcHJvdmluY2UgaXMgcGVhY2VmdWwgb3IgY3VycmVudGx5IGV4cGVyaWVuY2luZyBhIHRheCByZXZvbHQuXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1pbmktbWV0ZXItbGFiZWxcIj5TdGF0dXM8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1tZXRlci12YWxcIiBzdHlsZT1cImNvbG9yOiR7cC5yZXZvbHRBY3RpdmUgPyAnI2ZmOGM5OCcgOiAnIzdlZTNiOCd9XCI+JHtwLnJldm9sdEFjdGl2ZSA/ICdSZXZvbHQhJyA6ICdPcmRlcmx5J308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtc2VjdGlvblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJvbC1zZWN0aW9uLWhlYWRcIj5cbiAgICAgICAgICA8c3Bhbj4xLiBMYW5kLVRheCBTdXJ2ZXkgKFphYnQgdnMuIFRheC1GYXJtaW5nKTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLWRlc2NcIj5GYWlyIFphYnQgc3VydmV5cyBlYXJuIHN0ZWFkeSBnb2xkIGFuZCBsb3dlciB1bnJlc3QuIFRheC1GYXJtaW5nIHlpZWxkcyBxdWljayBnb2xkIGJ1dCBzcGFya3MgcmV2b2x0cy48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBvbGljeS1yb3dcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicG9saWN5LWJ0biAke3AudGF4UG9saWN5ID09PSAnemFidF9mYWlyJyA/ICdzZWxlY3RlZCcgOiAnJ31cIiBkYXRhLXRheD1cInphYnRfZmFpclwiIGRhdGEtdGlwLXRpdGxlPVwiRmFpciBaYWJ0IFN1cnZleVwiIGRhdGEtdGlwLWJvZHk9XCJNZWFzdXJlZCAxMC15ZWFyIGNyb3AgYXZlcmFnZXMuIFN0ZWFkeSBnb2xkLCBsb3dlcnMgdW5yZXN0LCBhbmQgZ3Jvd3MgcHJvc3Blcml0eS5cIj5GYWlyIFphYnQ8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicG9saWN5LWJ0biAke3AudGF4UG9saWN5ID09PSAnbW9kZXJhdGUnID8gJ3NlbGVjdGVkJyA6ICcnfVwiIGRhdGEtdGF4PVwibW9kZXJhdGVcIiBkYXRhLXRpcC10aXRsZT1cIlN0YW5kYXJkIExldnlcIiBkYXRhLXRpcC1ib2R5PVwiQmFsYW5jZWQgaW1wZXJpYWwgdGF4IHJhdGUgd2l0aCArMjUlIGdvbGQgYW5kIG1pbGQgdW5yZXN0LlwiPlN0YW5kYXJkPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInBvbGljeS1idG4gZGFuZ2VyICR7cC50YXhQb2xpY3kgPT09ICd0YXhfZmFybWluZycgPyAnc2VsZWN0ZWQnIDogJyd9XCIgZGF0YS10YXg9XCJ0YXhfZmFybWluZ1wiIGRhdGEtdGlwLXRpdGxlPVwiVGF4LUZhcm1pbmdcIiBkYXRhLXRpcC1ib2R5PVwiUHJpdmF0ZSBjb250cmFjdG9ycyBjb2xsZWN0ICs3NSUgZmFzdCBnb2xkLCBidXQgc2hhcnBseSByYWlzZSB1bnJlc3QgYW5kIHJpc2sgYSBUYXggUmV2b2x0IVwiPlRheC1GYXJtaW5nPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLXNlY3Rpb25cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtc2VjdGlvbi1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4+Mi4gR3VpbGRzICZhbXA7IEluY2x1c2l2ZSBDaXZpYyBDb3VydHMgKFN1bGgtaSBLdWwpPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImFjdGlvbi1yb3dcIj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXVwLWd1aWxkXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLXNtXCIgJHtwLmd1aWxkTGV2ZWwgPj0gNCB8fCB0aGlzLnNpbS5tZXRyaWNzLmdvbGQgPCBndWlsZENvc3QgPyAnZGlzYWJsZWQnIDogJyd9IGRhdGEtdGlwLXRpdGxlPVwiRnVuZCBUcmFkZSBHdWlsZHNcIiBkYXRhLXRpcC1ib2R5PVwiU3VwcG9ydHMgbG9jYWwgd2VhdmVycywgbWVyY2hhbnRzLCBhbmQgY3JhZnRzcGVvcGxlIHRvIGJvb3N0IGNhcmF2YW4gcHJvZml0IGFuZCBUcmFkZSBWaXRhbGl0eS5cIj5cbiAgICAgICAgICAgICR7cC5ndWlsZExldmVsID49IDQgPyAnR3VpbGRzIE1heCAoVDQpJyA6IGBHdWlsZHMgVCR7cC5ndWlsZExldmVsfVx1MjE5MlQke3AuZ3VpbGRMZXZlbCArIDF9ICgke2d1aWxkQ29zdH1nKWB9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi11cC1jb3VydFwiIGNsYXNzPVwiYnRuIGJ0bi1lbWVyYWxkIGJ0bi1zbVwiICR7cC5jb3VydExldmVsID49IDQgfHwgdGhpcy5zaW0ubWV0cmljcy5nb2xkIDwgY291cnRDb3N0ID8gJ2Rpc2FibGVkJyA6ICcnfSBkYXRhLXRpcC10aXRsZT1cIkluY2x1c2l2ZSBDaXZpYyBDb3VydHMgKFN1bGgtaSBLdWwpXCIgZGF0YS10aXAtYm9keT1cIkZ1bmRzIGZhaXIgbXVsdGktY29tbXVuaXR5IGNvdXJ0cyB0aGF0IGNhbG0gdW5yZXN0LCBzdG9wIHJldm9sdHMsIGFuZCByYWlzZSBQdWJsaWMgVHJ1c3QgJiBTdGFiaWxpdHkuXCI+XG4gICAgICAgICAgICAke3AuY291cnRMZXZlbCA+PSA0ID8gJ0NvdXJ0cyBNYXggKFQ0KScgOiBgQ291cnRzIFQke3AuY291cnRMZXZlbH1cdTIxOTJUJHtwLmNvdXJ0TGV2ZWwgKyAxfSAoJHtjb3VydENvc3R9ZylgfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmluc3BlY3RvclBhbmVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4tY2xvc2UtaW5zcGVjdG9yJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2VsZWN0UHJvdmluY2UobnVsbCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnNwZWN0b3JQYW5lbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdGF4XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBwb2xpY3kgPSBidG4uZ2V0QXR0cmlidXRlKCdkYXRhLXRheCcpIGFzIFRheFBvbGljeTtcbiAgICAgICAgdGhpcy5zaW0uc2V0VGF4UG9saWN5KHAuaWQsIHBvbGljeSk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgICB0aGlzLmluc3BlY3RvclBhbmVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4tdXAtZ3VpbGQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS51cGdyYWRlR3VpbGQocC5pZCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnNwZWN0b3JQYW5lbC5xdWVyeVNlbGVjdG9yKCcjYnRuLXVwLWNvdXJ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0udXBncmFkZUNvdXJ0KHAuaWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSb3V0ZUluc3BlY3RvcihyOiBUcmFkZVJvdXRlKTogdm9pZCB7XG4gICAgY29uc3QgZXhwZWN0ZWRHb2xkID0gdGhpcy5zaW0uY29tcHV0ZUNhcmF2YW5Hb2xkKHIpO1xuICAgIGNvbnN0IGVzY29ydENvc3QgPSB0aGlzLnNpbS5nZXRFc2NvcnRDb3N0KCk7XG5cbiAgICB0aGlzLmluc3BlY3RvclBhbmVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJpbnNwZWN0b3ItaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGgzIGNsYXNzPVwiaW5zcGVjdG9yLXRpdGxlXCI+JHtyLm5hbWV9PC9oMz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLXN1YlwiPkNhcmF2YW4gVmFsdWU6ICR7ZXhwZWN0ZWRHb2xkfWcgcGVyIHRyaXAgJHtyLmxvd2xhbmRCbG9ja2FkZWQgPyAnXHUyMDIyIExvd2xhbmQgQ3VzdG9tcyBCbG9ja2FkZSEnIDogJyd9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNsb3NlLWluc3BlY3RvclwiIGNsYXNzPVwiY2xvc2UtYnRuXCIgYXJpYS1sYWJlbD1cIkNsb3NlXCI+JnRpbWVzOzwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLXNlY3Rpb25cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtc2VjdGlvbi1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4+Um91dGUgUGF0aDogJHtyLnVzZU1vdW50YWluUGFzcyA/ICdNb3VudGFpbiBQYXNzIERldG91cicgOiAnTG93bGFuZCBJbXBlcmlhbCBSb2FkJ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJvbC1kZXNjXCI+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHIudXNlTW91bnRhaW5QYXNzXG4gICAgICAgICAgICAgID8gJ0NhcmF2YW5zIGVhcm4gKzYwJSBnb2xkIHRocm91Z2ggaGlnaCBtb3VudGFpbiBtYXJrZXRzLCBidXQgZmFjZSBvdXRsYXcgYW1idXNoZXMgdW5sZXNzIGd1YXJkZWQhJ1xuICAgICAgICAgICAgICA6IHIubG93bGFuZEJsb2NrYWRlZFxuICAgICAgICAgICAgICA/ICdMb3dsYW5kIGN1c3RvbXMgZGVsYXlzIGFyZSBzbG93aW5nIGNhcmF2YW5zICgtNDUlIHByb2ZpdCkuIFJlcm91dGUgdGhyb3VnaCB0aGUgTW91bnRhaW4gUGFzcyB0byBieXBhc3MhJ1xuICAgICAgICAgICAgICA6ICdTYWZlLCBzdGVhZHkgbG93bGFuZCByb2FkLiBTd2l0Y2ggdG8gdGhlIE1vdW50YWluIFBhc3MgRGV0b3VyIGZvciArNjAlIGNhcmF2YW4gcHJvZml0cy4nXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImFjdGlvbi1yb3dcIj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXRvZ2dsZS1kZXRvdXJcIiBjbGFzcz1cImJ0biAke3IudXNlTW91bnRhaW5QYXNzID8gJ2J0bi1naG9zdCcgOiAnYnRuLXByaW1hcnknfSBidG4tc21cIiBkYXRhLXRpcC10aXRsZT1cIlJlcm91dGUgQ2FyYXZhblwiIGRhdGEtdGlwLWJvZHk9XCJTd2l0Y2ggYmV0d2VlbiB0aGUgc2FmZXIgTG93bGFuZCBSb2FkIGFuZCB0aGUgaGlnaC1wcm9maXQgTW91bnRhaW4gUGFzcyBEZXRvdXIuXCI+XG4gICAgICAgICAgICAke3IudXNlTW91bnRhaW5QYXNzID8gJ1JldHVybiB0byBMb3dsYW5kIFJvYWQnIDogJ1Jlcm91dGUgdmlhIE1vdW50YWluIFBhc3MgKCs2MCUpJ31cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtc2VjdGlvblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJvbC1zZWN0aW9uLWhlYWRcIj5cbiAgICAgICAgICA8c3Bhbj5JbXBlcmlhbCBNdXNrZXRlZXIgRXNjb3J0IFBhdHJvbDwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLWRlc2NcIj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgci5lc2NvcnRBc3NpZ25lZFxuICAgICAgICAgICAgICA/ICdNdXNrZXRlZXIgUGF0cm9sIGFjdGl2ZSEgT3V0bGF3IGFtYnVzaGVzIG9uIHRoaXMgcm91dGUgd2lsbCBiZSByZXBlbGxlZCAoVXBrZWVwOiAxMmcvc2Vhc29uKS4nXG4gICAgICAgICAgICAgIDogYFJlY3J1aXQgYSBzYWxhcmllZCBJbXBlcmlhbCBNdXNrZXRlZXIgRXNjb3J0ICgke2VzY29ydENvc3R9ZywgdXBrZWVwIDEyZy9zZWFzb24pIHRvIGd1YXJkIG1vdW50YWluIGNhcmF2YW5zLmBcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYWN0aW9uLXJvd1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdG9nZ2xlLWVzY29ydFwiIGNsYXNzPVwiYnRuICR7ci5lc2NvcnRBc3NpZ25lZCA/ICdidG4tcnVieScgOiAnYnRuLWVtZXJhbGQnfSBidG4tc21cIiAkeyFyLmVzY29ydEFzc2lnbmVkICYmIHRoaXMuc2ltLm1ldHJpY3MuZ29sZCA8IGVzY29ydENvc3QgPyAnZGlzYWJsZWQnIDogJyd9IGRhdGEtdGlwLXRpdGxlPVwiTXVza2V0ZWVyIEVzY29ydCBQYXRyb2xcIiBkYXRhLXRpcC1ib2R5PVwiVHJhaW5lZCBndW5wb3dkZXIgZXNjb3J0cyByZXBlbCBtb3VudGFpbiBiYW5kaXRzIGFuZCBwcm90ZWN0IHlvdXIgY2FyYXZhbiBnb2xkLlwiPlxuICAgICAgICAgICAgJHtyLmVzY29ydEFzc2lnbmVkID8gJ1JlY2FsbCBNdXNrZXRlZXIgRXNjb3J0JyA6IGBBc3NpZ24gTXVza2V0ZWVyIEVzY29ydCAoJHtlc2NvcnRDb3N0fWcpYH1cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5pbnNwZWN0b3JQYW5lbC5xdWVyeVNlbGVjdG9yKCcjYnRuLWNsb3NlLWluc3BlY3RvcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNlbGVjdFJvdXRlKG51bGwpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5zcGVjdG9yUGFuZWwucXVlcnlTZWxlY3RvcignI2J0bi10b2dnbGUtZGV0b3VyJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0udG9nZ2xlTW91bnRhaW5EZXRvdXIoci5pZCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnNwZWN0b3JQYW5lbC5xdWVyeVNlbGVjdG9yKCcjYnRuLXRvZ2dsZS1lc2NvcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS50b2dnbGVFc2NvcnRQYXRyb2woci5pZCk7XG4gICAgfSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlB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LElBQUksS0FBSztBQUFBLFFBQ2xDLGNBQWMsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDbkMsaUJBQWlCO0FBQUEsUUFDakIsa0JBQWtCO0FBQUEsUUFDbEIsZ0JBQWdCO0FBQUEsUUFDaEIsV0FBVztBQUFBLFFBQ1gsWUFBWTtBQUFBLFFBQ1osaUJBQWlCO0FBQUEsTUFDbkI7QUFBQSxNQUNBO0FBQUEsUUFDRSxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixNQUFNO0FBQUEsUUFDTixhQUFhLEVBQUUsSUFBSSxNQUFNLElBQUksS0FBSztBQUFBLFFBQ2xDLGNBQWMsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDbkMsaUJBQWlCO0FBQUEsUUFDakIsa0JBQWtCO0FBQUEsUUFDbEIsZ0JBQWdCO0FBQUEsUUFDaEIsV0FBVztBQUFBLFFBQ1gsWUFBWTtBQUFBLFFBQ1osaUJBQWlCO0FBQUEsTUFDbkI7QUFBQSxNQUNBO0FBQUEsUUFDRSxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixNQUFNO0FBQUEsUUFDTixhQUFhLEVBQUUsSUFBSSxNQUFNLElBQUksS0FBSztBQUFBLFFBQ2xDLGNBQWMsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDbkMsaUJBQWlCO0FBQUEsUUFDakIsa0JBQWtCO0FBQUEsUUFDbEIsZ0JBQWdCO0FBQUEsUUFDaEIsV0FBVztBQUFBLFFBQ1gsWUFBWTtBQUFBLFFBQ1osaUJBQWlCO0FBQUEsTUFDbkI7QUFBQSxNQUNBO0FBQUEsUUFDRSxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixNQUFNO0FBQUEsUUFDTixhQUFhLEVBQUUsSUFBSSxNQUFNLElBQUksSUFBSztBQUFBLFFBQ2xDLGNBQWMsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDbkMsaUJBQWlCO0FBQUEsUUFDakIsa0JBQWtCO0FBQUEsUUFDbEIsZ0JBQWdCO0FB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QVksR0FBRztBQUNwQixnQkFBTSxLQUFLLEtBQUssSUFBSSxRQUFRLFNBQVM7QUFDckMsY0FBSSxLQUFLLEVBQUU7QUFDWCx1QkFBYTtBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTO0FBQ2IsV0FBRyxPQUFPO0FBQUEsTUFDWjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUNiLFdBQUcsT0FBTztBQUFBLE1BQ1o7QUFBQSxNQUNBLGVBQWUsSUFBWTtBQUN6QixZQUFJLGVBQWUsRUFBRTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxZQUFZLElBQVk7QUFDdEIsWUFBSSxZQUFZLEVBQUU7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksYUFBYTtBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUNBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
