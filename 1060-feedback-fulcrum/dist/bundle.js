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

  // src/canvas/StudioCanvas.ts
  var StudioCanvas = class {
    canvas;
    ctx;
    hudScaleCanvas = null;
    hudScaleCtx = null;
    bgImage;
    bgReady = false;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    // Balance scale spring-damper state
    safety = 50;
    quality = 50;
    beamAngle = 0;
    // radians: negative = left heavy (safety), positive = right heavy (quality)
    beamVel = 0;
    harmonyGlow = 0;
    showHeroScale = true;
    motes = [];
    confetti = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D canvas context");
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/backgrounds/studio_bg.png";
      this.initMotes();
      this.resize();
    }
    attachHudScaleCanvas(el) {
      this.hudScaleCanvas = el;
      this.hudScaleCtx = el ? el.getContext("2d") : null;
    }
    setMetrics(safety, quality, showHeroScale) {
      this.safety = Math.max(0, Math.min(100, safety));
      this.quality = Math.max(0, Math.min(100, quality));
      this.showHeroScale = showHeroScale;
    }
    triggerConfetti(burstCount = 54) {
      const colors = ["#E8A838", "#4F8A7B", "#DF6E51", "#F7D070", "#FAF3E6", "#74B49B"];
      const cx = this.width * 0.5;
      const cy = this.height * 0.36;
      for (let i = 0; i < burstCount; i++) {
        const angle = Math.PI * 2 * i / burstCount + (Math.random() - 0.5) * 0.4;
        const speed = 110 + Math.random() * 260;
        this.confetti.push({
          x: cx + (Math.random() - 0.5) * 80,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 130,
          size: 5 + Math.random() * 6,
          color: colors[i % colors.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 8,
          life: 0,
          maxLife: 1.8 + Math.random() * 1.1
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    initMotes() {
      this.motes = [];
      for (let i = 0; i < 24; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.8 + Math.random() * 2.8,
          vx: -4e-3 - Math.random() * 8e-3,
          vy: -3e-3 + Math.random() * 6e-3,
          alpha: 0.16 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    step(dt) {
      const safeDt = Math.min(0.05, Math.max(1e-3, dt));
      this.time += safeDt;
      const diff = (this.quality - this.safety) / 100;
      const idleSway = Math.sin(this.time * 1.4) * 0.016;
      const targetAngle = Math.max(-0.32, Math.min(0.32, diff * 0.45)) + idleSway;
      const stiffness = 28;
      const damping = 5.4;
      const accel = (targetAngle - this.beamAngle) * stiffness - this.beamVel * damping;
      this.beamVel += accel * safeDt;
      this.beamAngle += this.beamVel * safeDt;
      const isBalancedHigh = Math.abs(this.safety - this.quality) <= 14 && this.safety >= 72 && this.quality >= 72;
      const targetGlow = isBalancedHigh ? 1 : 0;
      this.harmonyGlow += (targetGlow - this.harmonyGlow) * Math.min(1, safeDt * 4);
      for (const m of this.motes) {
        m.x += m.vx * safeDt;
        m.y += m.vy * safeDt;
        if (m.x < -0.04) m.x = 1.04;
        if (m.y < -0.04) m.y = 1.04;
        if (m.y > 1.04) m.y = -0.04;
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const p = this.confetti[i];
        p.life += safeDt;
        if (p.life >= p.maxLife) {
          this.confetti.splice(i, 1);
          continue;
        }
        p.vy += 320 * safeDt;
        p.vx *= 0.99;
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.rotation += p.vRot * safeDt;
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#F7EFE2";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgReady) {
        const imgW = this.bgImage.naturalWidth || 2048;
        const imgH = this.bgImage.naturalHeight || 1024;
        const scale = Math.max(this.width / imgW, this.height / imgH);
        const dw = imgW * scale;
        const dh = imgH * scale;
        const dx = (this.width - dw) * 0.5;
        const dy = (this.height - dh) * 0.5;
        ctx.drawImage(this.bgImage, dx, dy, dw, dh);
      }
      const wash = ctx.createLinearGradient(0, 0, 0, this.height);
      wash.addColorStop(0, "rgba(252, 246, 236, 0.34)");
      wash.addColorStop(0.55, "rgba(250, 241, 226, 0.42)");
      wash.addColorStop(1, "rgba(244, 232, 212, 0.52)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, this.width, this.height);
      for (const m of this.motes) {
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase);
        ctx.fillStyle = `rgba(255, 243, 206, ${m.alpha * pulse})`;
        ctx.beginPath();
        ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.showHeroScale) {
        const scaleSize = Math.min(this.width * 0.42, this.height * 0.32, 240);
        const cx = this.width * 0.5;
        const cy = this.height * 0.24;
        this.drawBalanceScale(ctx, cx, cy, scaleSize, true);
      }
      for (const p of this.confetti) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.32, p.size, p.size * 0.64);
        ctx.restore();
      }
      ctx.restore();
      this.renderHudScale();
    }
    renderHudScale() {
      if (!this.hudScaleCanvas || !this.hudScaleCtx) return;
      const rect = this.hudScaleCanvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const targetW = Math.round(rect.width * this.dpr);
      const targetH = Math.round(rect.height * this.dpr);
      if (this.hudScaleCanvas.width !== targetW || this.hudScaleCanvas.height !== targetH) {
        this.hudScaleCanvas.width = targetW;
        this.hudScaleCanvas.height = targetH;
      }
      const ctx = this.hudScaleCtx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, rect.width, rect.height);
      this.drawBalanceScale(
        ctx,
        rect.width * 0.5,
        rect.height * 0.54,
        Math.min(rect.width * 0.88, rect.height * 1.45),
        false
      );
      ctx.restore();
    }
    drawBalanceScale(ctx, cx, cy, size, isHero) {
      const beamHalf = size * 0.42;
      const pillarH = size * 0.38;
      const baseY = cy + pillarH * 0.65;
      const pivotY = cy - pillarH * 0.25;
      ctx.save();
      if (this.harmonyGlow > 0.04) {
        const glowR = size * (isHero ? 0.55 : 0.48);
        const grad = ctx.createRadialGradient(cx, pivotY, 4, cx, pivotY, glowR);
        grad.addColorStop(0, `rgba(242, 186, 72, ${0.38 * this.harmonyGlow})`);
        grad.addColorStop(1, "rgba(242, 186, 72, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, pivotY, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
      const baseW = size * 0.34;
      const baseH = Math.max(7, size * 0.085);
      ctx.fillStyle = "#6B442A";
      ctx.strokeStyle = "#3D2719";
      ctx.lineWidth = isHero ? 2 : 1.5;
      this.roundRect(ctx, cx - baseW * 0.5, baseY - baseH * 0.5, baseW, baseH, baseH * 0.4);
      ctx.fill();
      ctx.stroke();
      const pillarW = Math.max(5, size * 0.055);
      const pillarGrad = ctx.createLinearGradient(cx - pillarW, pivotY, cx + pillarW, pivotY);
      pillarGrad.addColorStop(0, "#C58F32");
      pillarGrad.addColorStop(0.5, "#F6D47A");
      pillarGrad.addColorStop(1, "#B37A24");
      ctx.fillStyle = pillarGrad;
      ctx.fillRect(cx - pillarW * 0.5, pivotY, pillarW, baseY - pivotY - baseH * 0.45);
      ctx.strokeRect(cx - pillarW * 0.5, pivotY, pillarW, baseY - pivotY - baseH * 0.45);
      const cos = Math.cos(this.beamAngle);
      const sin = Math.sin(this.beamAngle);
      const lx = cx - beamHalf * cos;
      const ly = pivotY - beamHalf * sin;
      const rx = cx + beamHalf * cos;
      const ry = pivotY + beamHalf * sin;
      ctx.strokeStyle = "#3D2719";
      ctx.lineWidth = isHero ? 7 : 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.stroke();
      ctx.strokeStyle = "#E8B347";
      ctx.lineWidth = isHero ? 4 : 3;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.stroke();
      const drop = size * 0.24;
      const panW = size * 0.24;
      this.drawPan(ctx, lx, ly, drop, panW, "#4F8A7B", isHero);
      this.drawPan(ctx, rx, ry, drop, panW, "#DF8B36", isHero);
      const jewelR = Math.max(6, size * 0.068);
      ctx.fillStyle = this.harmonyGlow > 0.35 ? "#FFE082" : "#F4C152";
      ctx.strokeStyle = "#3D2719";
      ctx.lineWidth = isHero ? 2 : 1.5;
      ctx.beginPath();
      ctx.arc(cx, pivotY, jewelR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawPan(ctx, ax, ay, drop, panW, accent, isHero) {
      const py = ay + drop;
      ctx.strokeStyle = "rgba(61, 39, 25, 0.72)";
      ctx.lineWidth = isHero ? 1.5 : 1.1;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - panW * 0.42, py);
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + panW * 0.42, py);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.strokeStyle = "#3D2719";
      ctx.lineWidth = isHero ? 1.8 : 1.3;
      ctx.beginPath();
      ctx.arc(ax, py, panW * 0.45, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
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

  // src/game/AudioController.ts
  var AudioController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.55,
        muteStorageKey: "feedback_fulcrum_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_studio.mp3",
        select: "assets/audio/sfx_select.wav",
        good: "assets/audio/sfx_good.wav",
        warn: "assets/audio/sfx_warn.wav",
        popup: "assets/audio/sfx_popup.wav",
        step: "assets/audio/sfx_step.wav",
        trophy: "assets/audio/sfx_trophy.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 900 });
      }
    }
    playSfx(key) {
      this.audio.unlock();
      this.audio.playSfx(key, { jitter: 0.03 });
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (!next && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/curriculum.ts
  var GLOSSARY_ENTRIES = [
    {
      id: "sbi",
      term: "SBI Model (Situation\u2013Behavior\u2013Impact)",
      shortTag: "3-Step Feedback",
      definition: "A clear, blame-free way to share feedback in 3 parts: When/Where it happened (Situation), What you observed (Behavior), and How it affected the team or project (Impact).",
      example: `"In today's robotics check-in (S), the sensor test wasn't run yet (B), so we don't know if the bot will stop before Friday's demo (I)."`
    },
    {
      id: "psych_safety",
      term: "Psychological Safety",
      shortTag: "Trust Gauge",
      definition: "Feeling safe to speak up, admit mistakes, and ask for help on a team without worrying about being embarrassed or blamed.",
      example: "When teammates feel safe, they share blockers early instead of hiding them."
    },
    {
      id: "project_quality",
      term: "Project Quality",
      shortTag: "Clarity Gauge",
      definition: "How clear, complete, and dependable your team's shared work is \u2014 from robot code and science slides to event posters.",
      example: "Honest, specific feedback helps teams fix real problems fast so the final project shines."
    },
    {
      id: "open_ended",
      term: "Open-Ended Question",
      shortTag: "Coaching Tool",
      definition: 'A curious question starting with "What..." or "How..." that invites your teammate to think and co-create a solution, instead of a "Yes/No" or blaming "Why did you...?" question.',
      example: '"What support would make it easiest to test the sensor together before tomorrow?"'
    },
    {
      id: "care_challenge",
      term: "Care Personally + Challenge Directly",
      shortTag: "The Balance Point",
      definition: "The sweet spot of high-trust leadership: showing you genuinely care about your teammate as a person while still being honest and clear about the work.",
      example: "Both Psychological Safety and Project Quality rise together when you stay on the fulcrum!"
    },
    {
      id: "polite_silence",
      term: "Polite Silence",
      shortTag: "Too Vague",
      definition: `Staying quiet or saying "No worries, it's fine!" to avoid an awkward moment. It feels nice for a second, but leaves problems unfixed and teammates guessing.`,
      example: `Saying "Don't stress about the slides!" when the presentation is due tomorrow morning.`
    },
    {
      id: "harsh_attack",
      term: "Harsh Attack",
      shortTag: "Too Blaming",
      definition: `Judging someone's personality or blaming them ("You're always careless!"). It hurts Psychological Safety and makes people defensive instead of helpful.`,
      example: 'Saying "You never pull your weight" instead of describing one specific task.'
    }
  ];
  var CONCEPT_POPUPS = {
    fulcrum_intro: {
      id: "fulcrum_intro",
      badge: "Core Principle",
      title: "Balance Care + Clarity on the Fulcrum",
      summary: "Great team leaders keep two things in balance: Psychological Safety (feeling respected and safe) and Project Quality (doing great work together).",
      bullets: [
        {
          label: "Harsh Attack",
          text: "Pushes hard without care \u2014 hurts trust and makes teammates shut down."
        },
        {
          label: "Polite Silence",
          text: "Stays vague to avoid awkwardness \u2014 feels polite, but lets mistakes slide."
        },
        {
          label: "Balanced Feedback",
          text: "Cares personally AND challenges directly \u2014 both gauges rise together!"
        }
      ],
      buttonLabel: "Got It \u2014 Let's Practice!"
    },
    sbi_model: {
      id: "sbi_model",
      badge: "New Tool Unlocked",
      title: "Meet the SBI Feedback Model",
      summary: "Instead of guessing or blaming, build your feedback in 3 simple, plain-language steps:",
      bullets: [
        {
          label: "S \u2014 Situation",
          text: `Name the exact time and place (e.g. "At yesterday's robotics build...").`
        },
        {
          label: "B \u2014 Behavior",
          text: "Describe only what you saw or heard \u2014 facts, never labels or insults."
        },
        {
          label: "I \u2014 Impact",
          text: "Share how it affected the team or project so everyone sees why it matters."
        }
      ],
      buttonLabel: "Start Level 1"
    },
    open_ended: {
      id: "open_ended",
      badge: "Workflow & Coaching",
      title: "Open-Ended Questions in Shared Docs",
      summary: "In real school and studio projects, feedback often starts inside a shared doc comment. Pair clear SBI facts with an Open-Ended Question so your teammate helps build the fix.",
      bullets: [
        {
          label: `Avoid "Why didn't you...?"`,
          text: '"Why" questions can sound like an interrogation and trigger defensiveness.'
        },
        {
          label: 'Ask "What..." or "How..."',
          text: 'Example: "How can we split the final charts so it feels doable tonight?"'
        },
        {
          label: "Shared Doc Workflow",
          text: "Watch the live Shared Doc Comment card update as your feedback turns tension into a clear action plan!"
        }
      ],
      buttonLabel: "Start Level 2"
    },
    mediation: {
      id: "mediation",
      badge: "Advanced Leadership",
      title: "Mediating a Creative Disagreement",
      summary: "When two teammates clash over creative ideas, a high-trust leader doesn't pick a favorite. You use neutral SBI + bridging questions to help them align on a shared goal.",
      bullets: [
        {
          label: "Stay Neutral",
          text: "Describe what happened in the meeting without blaming either teammate."
        },
        {
          label: "Name the Shared Goal",
          text: "Remind everyone what the whole team wants to achieve together."
        },
        {
          label: "Team Retro Note",
          text: "Capture the final agreement on the live Team Retro board so both voices are honored."
        }
      ],
      buttonLabel: "Start Level 3"
    }
  };
  var TUTORIAL_TRY_CARDS = [
    {
      id: "tut_harsh",
      label: "Harsh Attack",
      quote: `"Maya, you're so disorganized \u2014 you always forget to test your code!"`,
      tone: "harsh",
      safety: 22,
      quality: 54,
      mayaExpression: 0,
      resultTitle: "Scale Tilts Hard \u2014 Trust Drops!",
      resultText: 'Labeling Maya as "disorganized" makes her feel attacked. Psychological Safety crashes, so she shuts down instead of fixing the bug.'
    },
    {
      id: "tut_vague",
      label: "Polite Silence",
      quote: `"Oh, don't worry about the robot sensor at all, I'm sure it'll be fine!"`,
      tone: "vague",
      safety: 64,
      quality: 26,
      mayaExpression: 1,
      resultTitle: "Scale Tilts Left \u2014 Quality Drops!",
      resultText: "Hiding the problem avoids awkwardness right now, but the robot might fail at Friday's demo \u2014 and Maya never learns what was needed."
    },
    {
      id: "tut_balanced",
      label: "Balanced SBI + Question",
      quote: `"In today's lab (S), the distance sensor wasn't tested yet (B), so we're unsure if the bot stops on time (I). What would help us test it together?"`,
      tone: "balanced",
      safety: 86,
      quality: 86,
      mayaExpression: 2,
      resultTitle: "Perfect Fulcrum Balance!",
      resultText: "You cared personally AND challenged directly! Both Psychological Safety and Project Quality rise together, and Maya feels ready to team up."
    }
  ];
  var LEVELS = [
    {
      id: 1,
      code: "LEVEL 1",
      title: "Robotics Club Check-In",
      setting: "After-School Robotics Lab \u2022 2 Days Before Demo",
      skillFocus: "SBI Model Basics + Team Standup Board",
      conceptPopupId: "sbi_model",
      startSafety: 48,
      startQuality: 46,
      workflow: {
        toolType: "standup_board",
        title: "Robotics Standup Board",
        subtitle: "Sprint: Regional Demo Bot",
        items: [
          { label: "Chassis Assembly", status: "Done", tone: "good" },
          { label: "Sensor Stop Test (Maya)", status: "Blocked / Unchecked", tone: "warn" },
          { label: "Demo Run-Through", status: "Waiting", tone: "neutral" }
        ]
      },
      trophyTitle: "SBI Builder Trophy",
      trophyTakeaway: "You transformed a tense check-in into a crisp Situation\u2013Behavior\u2013Impact statement and invited Maya to co-create the fix!",
      rounds: [
        {
          id: "l1_r1",
          stepBadge: "Step 1 of 3 \u2022 Situation & Behavior",
          promptTitle: "Transform this vague/harsh draft into clear facts (S + B):",
          vagueDraftLabel: "Rough First Thought",
          vagueDraftText: `"You've been slacking on the robot sensor all week."`,
          speaker: "maya",
          speakerName: "Maya",
          speakerRole: "Robotics Programmer",
          speakerLine: '"Hey... I know I got quiet in standup. The sensor code was acting weird, so I just moved on to something else."',
          initialExpression: 0,
          options: [
            {
              id: "l1_r1_balanced",
              text: `"During today's standup check-in (S), I noticed the sensor stop test stayed unchecked on our board (B)."`,
              tone: "balanced",
              styleLabel: "Clear Situation + Behavior",
              safetyDelta: 18,
              qualityDelta: 18,
              teammateReply: `"Yeah, that's fair. Seeing it on the board like that makes sense \u2014 I didn't realize it was holding things up."`,
              teammateExpression: 1,
              coachTip: "Great! You named the exact moment (Situation) and what you observed (Behavior) with zero blame.",
              sbiSnippet: {
                part: "S",
                text: "In today's standup, the sensor stop test stayed unchecked on the board."
              },
              workflowPatch: [
                { label: "Chassis Assembly", status: "Done", tone: "good" },
                { label: "Sensor Stop Test (Maya)", status: "Reviewing Together", tone: "neutral" },
                { label: "Demo Run-Through", status: "Waiting", tone: "neutral" }
              ]
            },
            {
              id: "l1_r1_harsh",
              text: `"You always bail whenever the code gets hard, Maya. That's not being a team player."`,
              tone: "harsh",
              styleLabel: "Harsh Attack",
              safetyDelta: -16,
              qualityDelta: 4,
              teammateReply: `"I'm not bailing! I stayed late yesterday fixing the wheel motor. Never mind, I'll just work alone."`,
              teammateExpression: 0,
              coachTip: 'Words like "always" attack character instead of naming one specific behavior. Try focusing on the exact fact!'
            },
            {
              id: "l1_r1_vague",
              text: '"No worries at all! Coding is tricky, just get to it whenever you feel like it."',
              tone: "vague",
              styleLabel: "Polite Silence",
              safetyDelta: 4,
              qualityDelta: -14,
              teammateReply: `"Oh, okay! I guess it's not urgent then \u2014 I'll look at it next week."`,
              teammateExpression: 1,
              coachTip: "Polite silence feels friendly, but leaves Maya thinking the test isn't urgent before Friday's demo."
            }
          ]
        },
        {
          id: "l1_r2",
          stepBadge: "Step 2 of 3 \u2022 Impact",
          promptTitle: "Explain the Impact (I) clearly so Maya sees why it matters:",
          vagueDraftLabel: "Rough First Thought",
          vagueDraftText: `"It's going to ruin everything for all of us."`,
          speaker: "maya",
          speakerName: "Maya",
          speakerRole: "Robotics Programmer",
          speakerLine: '"I figured the drive team could still practice turns even without the distance sensor tested, right?"',
          initialExpression: 1,
          options: [
            {
              id: "l1_r2_vague",
              text: `"Yeah, maybe! Let's just hope the bot doesn't bump anything on Friday."`,
              tone: "vague",
              styleLabel: "Polite Silence",
              safetyDelta: 2,
              qualityDelta: -14,
              teammateReply: '"Cool, fingers crossed then!"',
              teammateExpression: 1,
              coachTip: "Hoping for the best hides the real impact on the team's safety and demo score."
            },
            {
              id: "l1_r2_balanced",
              text: `"Without that test, the drive team can't practice safe braking, so we risk losing demo points on Friday (I)."`,
              tone: "balanced",
              styleLabel: "Clear Impact",
              safetyDelta: 17,
              qualityDelta: 18,
              teammateReply: `"Oh! I didn't connect that to the braking drills. I definitely want the drive team to feel ready."`,
              teammateExpression: 1,
              coachTip: "Spot on! Connecting the behavior to the team's shared goal builds clarity without making it personal.",
              sbiSnippet: {
                part: "I",
                text: "Without it, the drive team can't practice safe braking before Friday's demo."
              },
              workflowPatch: [
                { label: "Chassis Assembly", status: "Done", tone: "good" },
                { label: "Sensor Stop Test (Maya)", status: "Priority Agreed", tone: "good" },
                { label: "Demo Run-Through", status: "Scheduled", tone: "neutral" }
              ]
            },
            {
              id: "l1_r2_harsh",
              text: `"If we lose at the demo, everyone will know it was because your sensor wasn't ready."`,
              tone: "harsh",
              styleLabel: "Harsh Attack",
              safetyDelta: -16,
              qualityDelta: 3,
              teammateReply: `"Wow, okay... I didn't realize I was the only person responsible for the whole demo."`,
              teammateExpression: 0,
              coachTip: "Threatening blame makes teammates anxious instead of focused on solving the problem together."
            }
          ]
        },
        {
          id: "l1_r3",
          stepBadge: "Step 3 of 3 \u2022 Open-Ended Question",
          promptTitle: "Ask an Open-Ended Question to help Maya find her own solution:",
          vagueDraftLabel: "Rough First Thought",
          vagueDraftText: `"Just give me the laptop and I'll fix it myself."`,
          speaker: "maya",
          speakerName: "Maya",
          speakerRole: "Robotics Programmer",
          speakerLine: '"I really do want to get it working, I just kept getting stuck on the calibration loop."',
          initialExpression: 1,
          options: [
            {
              id: "l1_r3_harsh",
              text: `"Why didn't you ask for help two days ago instead of sitting on it?"`,
              tone: "harsh",
              styleLabel: 'Blaming "Why" Question',
              safetyDelta: -12,
              qualityDelta: 4,
              teammateReply: `"I didn't want to look clueless in front of the club... sorry."`,
              teammateExpression: 0,
              coachTip: `Starting with "Why didn't you..." looks backward at fault. Forward-looking "What/How" questions invite solutions!`
            },
            {
              id: "l1_r3_vague",
              text: '"Can you just promise to finish it tonight?"',
              tone: "vague",
              styleLabel: "Closed Yes/No Question",
              safetyDelta: -4,
              qualityDelta: -6,
              teammateReply: `"Uh... I guess? Even though I'm still stuck on the calibration bug."`,
              teammateExpression: 0,
              coachTip: `A yes/no question doesn't uncover what's blocking Maya. Try an open-ended "What" or "How" question!`
            },
            {
              id: "l1_r3_balanced",
              text: '"What part of the calibration loop feels trickiest, and how could we pair up for 15 minutes to unblock it?"',
              tone: "balanced",
              styleLabel: "Open-Ended Coaching",
              safetyDelta: 17,
              qualityDelta: 18,
              teammateReply: '"That would help so much! If you watch the sensor readout while I tweak the threshold, we can finish before lab ends!"',
              teammateExpression: 2,
              coachTip: "Awesome leadership! Open-ended coaching helps teammates own the solution while feeling supported.",
              sbiSnippet: {
                part: "Q",
                text: "What part feels trickiest, and how could we pair up for 15 minutes to unblock it?"
              },
              workflowPatch: [
                { label: "Chassis Assembly", status: "Done", tone: "good" },
                { label: "Sensor Stop Test (Maya)", status: "Paired & Tested!", tone: "good" },
                { label: "Demo Run-Through", status: "Ready for Friday!", tone: "good" }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 2,
      code: "LEVEL 2",
      title: "Science Fair Shared Doc Review",
      setting: "Group Study Table \u2022 Shared Slide Deck Due Tomorrow",
      skillFocus: "De-Escalating Defensiveness + Shared Doc Comments",
      conceptPopupId: "open_ended",
      startSafety: 46,
      startQuality: 44,
      workflow: {
        toolType: "doc_comment",
        title: "Shared Deck: Solar_Water_Filter.deck",
        subtitle: "Comment on Slide 4 \u2014 Results Graph",
        items: [
          { label: "Slide 4 Draft", status: "Missing Data Chart", tone: "warn" },
          { label: "Comment Thread", status: "Unresolved Flag", tone: "warn" },
          { label: "Speaker Notes", status: "Pending", tone: "neutral" }
        ]
      },
      trophyTitle: "Clarity Coach Trophy",
      trophyTakeaway: "You turned a stressful missed deadline in a shared doc into a calm SBI check-in and helped Leo build a realistic plan!",
      rounds: [
        {
          id: "l2_r1",
          stepBadge: "Step 1 of 3 \u2022 Objective Situation & Behavior",
          promptTitle: "Leo feels defensive after missing a deadline. Ground the feedback in SBI facts:",
          vagueDraftLabel: "Harsh Doc Comment Draft",
          vagueDraftText: '"Slide 4 is a mess. Did you even read the rubric?"',
          speaker: "leo",
          speakerName: "Leo",
          speakerRole: "Science Fair Partner",
          speakerLine: `"Look, I've had two quizzes and band practice. I threw bullet notes on Slide 4 \u2014 I guess I'm just terrible at science slides."`,
          initialExpression: 0,
          options: [
            {
              id: "l2_r1_harsh",
              text: '"Everyone is busy, Leo. Leaving half-done bullet notes at the last minute is super unfair to us."',
              tone: "harsh",
              styleLabel: "Harsh Attack",
              safetyDelta: -16,
              qualityDelta: 4,
              teammateReply: '"Fine, take my name off the slide then. I was trying to keep up."',
              teammateExpression: 0,
              coachTip: "When someone is already stressed, piling on guilt shuts down problem-solving. Separate the person from the slide!"
            },
            {
              id: "l2_r1_balanced",
              text: `"I know this week has been packed. On Slide 4 in our shared deck today (S), there are rough bullets but the test graph isn't added yet (B)."`,
              tone: "balanced",
              styleLabel: "Care + Clear S & B",
              safetyDelta: 18,
              qualityDelta: 18,
              teammateReply: `"Thanks for understanding the crazy week. Yeah, I haven't turned the lab table into a chart yet."`,
              teammateExpression: 1,
              coachTip: "Brilliant! Acknowledging his busy week shows personal care, while naming Slide 4's missing chart keeps it crystal clear.",
              sbiSnippet: {
                part: "S",
                text: "On Slide 4 in our shared deck today, rough bullets are up but the test graph isn't added yet."
              },
              workflowPatch: [
                { label: "Slide 4 Draft", status: "Chart Identified", tone: "neutral" },
                { label: "Comment Thread", status: "Constructive SBI", tone: "good" },
                { label: "Speaker Notes", status: "Pending", tone: "neutral" }
              ]
            },
            {
              id: "l2_r1_vague",
              text: `"Don't say you're terrible! The bullets look totally fine, we'll wing it tomorrow."`,
              tone: "vague",
              styleLabel: "Polite Silence",
              safetyDelta: 6,
              qualityDelta: -15,
              teammateReply: `"Really? Phew, okay, I'll close the doc then!"`,
              teammateExpression: 2,
              coachTip: "Reassuring Leo is kind, but skipping the missing data chart hurts the whole group's Science Fair rubric score."
            }
          ]
        },
        {
          id: "l2_r2",
          stepBadge: "Step 2 of 3 \u2022 Shared Impact",
          promptTitle: "Share the Impact (I) on the presentation without blaming Leo:",
          vagueDraftLabel: "Rough First Thought",
          vagueDraftText: '"The judges are going to fail our whole table."',
          speaker: "leo",
          speakerName: "Leo",
          speakerRole: "Science Fair Partner",
          speakerLine: '"Do we really need a full graph? I wrote the three filtration numbers in the bullets already."',
          initialExpression: 1,
          options: [
            {
              id: "l2_r2_balanced",
              text: '"Judges scan the visuals first \u2014 without the comparison chart, they might miss how much cleaner our water filter got (I)."',
              tone: "balanced",
              styleLabel: "Clear Project Impact",
              safetyDelta: 18,
              qualityDelta: 19,
              teammateReply: '"Ooh, good point. Our filter jumped from 40% to 92% clarity \u2014 a bar chart would actually make that pop!"',
              teammateExpression: 1,
              coachTip: "Nicely framed! You showed how the chart highlights the team's real achievement, turning feedback into motivation.",
              sbiSnippet: {
                part: "I",
                text: "Without the comparison chart, judges might miss how much cleaner our filter got."
              },
              workflowPatch: [
                { label: "Slide 4 Draft", status: "Bar Chart Planned", tone: "good" },
                { label: "Comment Thread", status: "Aligned on Goal", tone: "good" },
                { label: "Speaker Notes", status: "In Progress", tone: "neutral" }
              ]
            },
            {
              id: "l2_r2_vague",
              text: '"I mean, the bullets are okay-ish, maybe just add a sticker or something?"',
              tone: "vague",
              styleLabel: "Polite Silence",
              safetyDelta: 2,
              qualityDelta: -12,
              teammateReply: `"Haha, alright, I'll drop a water-drop clipart on it."`,
              teammateExpression: 1,
              coachTip: "Softening the standard to avoid pushback leaves the project weaker than what Leo is capable of."
            },
            {
              id: "l2_r2_harsh",
              text: '"Obviously we need a graph! Nobody wants to read boring text walls."',
              tone: "harsh",
              styleLabel: "Harsh Attack",
              safetyDelta: -14,
              qualityDelta: 4,
              teammateReply: `"Okay, sorry my notes are boring... I'll just copy-paste something."`,
              teammateExpression: 0,
              coachTip: `Calling a teammate's draft "boring" stings and lowers Psychological Safety.`
            }
          ]
        },
        {
          id: "l2_r3",
          stepBadge: "Step 3 of 3 \u2022 Open-Ended Coaching",
          promptTitle: "Ask an Open-Ended Question to help Leo own the next step in the shared doc:",
          vagueDraftLabel: "Rough First Thought",
          vagueDraftText: '"Just finish it by 8 PM, okay?"',
          speaker: "leo",
          speakerName: "Leo",
          speakerRole: "Science Fair Partner",
          speakerLine: `"I get why the chart matters now. I'm just not sure how to format it cleanly before band rehearsal."`,
          initialExpression: 1,
          options: [
            {
              id: "l2_r3_vague",
              text: '"Do you think you can finish it before band?"',
              tone: "vague",
              styleLabel: "Closed Yes/No Question",
              safetyDelta: -2,
              qualityDelta: -6,
              teammateReply: `"Probably not... I'm still stuck on the spreadsheet tool."`,
              teammateExpression: 0,
              coachTip: `Yes/no questions don't unlock creative ways to collaborate. Try asking "How..." or "What..."!`
            },
            {
              id: "l2_r3_harsh",
              text: `"Why didn't you tell us earlier that you didn't know how to make charts?"`,
              tone: "harsh",
              styleLabel: 'Blaming "Why" Question',
              safetyDelta: -14,
              qualityDelta: 2,
              teammateReply: `"Because I didn't want to sound slow..."`,
              teammateExpression: 0,
              coachTip: `Looking backward with "Why didn't you..." creates shame instead of momentum.`
            },
            {
              id: "l2_r3_balanced",
              text: '"How would you like to tackle it \u2014 would starting a quick chart template together right now make the rest easy to finish?"',
              tone: "balanced",
              styleLabel: "Open-Ended Coaching",
              safetyDelta: 18,
              qualityDelta: 19,
              teammateReply: '"Yes! If we set up the two axes together in 5 minutes, I can plug in all the data and add speaker notes right after!"',
              teammateExpression: 2,
              coachTip: "Masterful! You gave Leo ownership and a concrete starting ramp, raising both trust and quality.",
              sbiSnippet: {
                part: "Q",
                text: "How would you like to tackle it \u2014 would starting a quick chart template together help?"
              },
              workflowPatch: [
                { label: "Slide 4 Draft", status: "Chart Complete!", tone: "good" },
                { label: "Comment Thread", status: "Resolved \u2713", tone: "good" },
                { label: "Speaker Notes", status: "Ready for Fair!", tone: "good" }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 3,
      code: "LEVEL 3",
      title: "Mediating a Creative Disagreement",
      setting: "Student Media & Showcase Studio \u2022 Team Planning",
      skillFocus: "Neutral SBI Mediation + Team Retro Agreement",
      conceptPopupId: "mediation",
      startSafety: 44,
      startQuality: 46,
      workflow: {
        toolType: "team_retro",
        title: "Team Retro & Decision Note",
        subtitle: "Event: Spring Student Showcase",
        items: [
          { label: "Visual Poster Theme (Zoe)", status: "Minimalist Warm Ink", tone: "neutral" },
          { label: "Stage Lighting Mood (Leo)", status: "Bold Neon Sync", tone: "neutral" },
          { label: "Team Alignment", status: "Clashing Ideas", tone: "warn" }
        ]
      },
      trophyTitle: "Master Fulcrum Leader Trophy",
      trophyTakeaway: "You mediated a real creative clash without taking sides \u2014 using neutral SBI and bridging questions so Zoe & Leo created a stronger vision together!",
      rounds: [
        {
          id: "l3_r1",
          stepBadge: "Step 1 of 3 \u2022 Neutral Situation & Behavior",
          promptTitle: "Zoe and Leo are talking over each other. Name what's happening without taking sides:",
          vagueDraftLabel: "One-Sided Draft",
          vagueDraftText: '"Zoe, stop being so stubborn and let Leo do the lights."',
          speaker: "zoe",
          speakerName: "Zoe",
          speakerRole: "Design Lead",
          speakerLine: `"Leo keeps cutting me off! If we blast neon lights on stage, it'll clash completely with our warm showcase posters!"`,
          initialExpression: 0,
          secondarySpeaker: {
            id: "leo",
            name: "Leo",
            role: "Stage & Audio Lead",
            initialExpression: 0,
            line: `"And Zoe won't even listen! A quiet poster vibe will put the audience to sleep!"`
          },
          options: [
            {
              id: "l3_r1_balanced",
              text: `"In the last five minutes of planning (S), both of you started interrupting each other to defend your styles (B). Let's pause and hear each goal."`,
              tone: "balanced",
              styleLabel: "Neutral SBI Reset",
              safetyDelta: 19,
              qualityDelta: 18,
              teammateReply: '"Okay... yeah, I did cut in too fast. I just care a lot about making the showcase look cohesive."',
              teammateExpression: 1,
              secondaryExpression: 1,
              coachTip: "Excellent mediation! Naming the shared behavior neutrally cools the room without making either teammate the villain.",
              sbiSnippet: {
                part: "S",
                text: "In the last five minutes, both teammates interrupted each other while defending their creative styles."
              },
              workflowPatch: [
                { label: "Visual Poster Theme (Zoe)", status: "Goal: Cohesive Look", tone: "good" },
                { label: "Stage Lighting Mood (Leo)", status: "Goal: High Energy", tone: "good" },
                { label: "Team Alignment", status: "Listening Mode", tone: "neutral" }
              ]
            },
            {
              id: "l3_r1_harsh",
              text: `"Both of you are acting immature. Stop arguing right now or I'm deciding the whole theme myself!"`,
              tone: "harsh",
              styleLabel: "Harsh Takeover",
              safetyDelta: -18,
              qualityDelta: 2,
              teammateReply: '"Whatever, do it yourself then." (Both Zoe and Leo cross their arms and go silent.)',
              teammateExpression: 0,
              secondaryExpression: 0,
              coachTip: 'Shutting teammates down with labels ("immature") kills Psychological Safety and loses both of their best ideas.'
            },
            {
              id: "l3_r1_vague",
              text: `"Haha, creative sparks! Just work it out later, I'm sure both ideas are awesome."`,
              tone: "vague",
              styleLabel: "Polite Avoidance",
              safetyDelta: -4,
              qualityDelta: -14,
              teammateReply: `"No, we need an answer today or I can't print the posters!"`,
              teammateExpression: 0,
              secondaryExpression: 0,
              coachTip: "Walking away from a real disagreement leaves tension simmering and stalls the project."
            }
          ]
        },
        {
          id: "l3_r2",
          stepBadge: "Step 2 of 3 \u2022 Shared Team Impact",
          promptTitle: "Connect the stalemate to the shared Impact (I) on the Showcase Event:",
          vagueDraftLabel: "Rough First Thought",
          vagueDraftText: `"You two are wasting everyone's time."`,
          speaker: "zoe",
          speakerName: "Zoe",
          speakerRole: "Design Lead",
          speakerLine: '"I want people to recognize our showcase identity the moment they walk in \u2014 and Leo wants the crowd energized."',
          initialExpression: 1,
          secondarySpeaker: {
            id: "leo",
            name: "Leo",
            role: "Stage & Audio Lead",
            initialExpression: 1
          },
          options: [
            {
              id: "l3_r2_vague",
              text: '"Maybe we just flip a coin so nobody feels bad?"',
              tone: "vague",
              styleLabel: "Polite Shortcut",
              safetyDelta: -4,
              qualityDelta: -12,
              teammateReply: '"A coin flip means one of us gets totally ignored..."',
              teammateExpression: 0,
              secondaryExpression: 0,
              coachTip: "Coin flips create a winner and a loser instead of blending the team's strengths!"
            },
            {
              id: "l3_r2_harsh",
              text: `"If you don't compromise in two minutes, the whole showcase is going to look messy."`,
              tone: "harsh",
              styleLabel: "Harsh Pressure",
              safetyDelta: -14,
              qualityDelta: 4,
              teammateReply: `"That's not fair \u2014 we're trying to figure it out!"`,
              teammateExpression: 0,
              secondaryExpression: 0,
              coachTip: "Ultimatums add stress instead of clarity. Focus on the shared audience experience!"
            },
            {
              id: "l3_r2_balanced",
              text: '"When design and lighting pull in opposite directions, guests feel confused and we miss the print deadline \u2014 whereas uniting both gives the show energy AND polish (I)."',
              tone: "balanced",
              styleLabel: "Shared Goal Impact",
              safetyDelta: 19,
              qualityDelta: 18,
              teammateReply: `"Honestly, energy plus polish is exactly what we both want! We're on the same side."`,
              teammateExpression: 2,
              secondaryExpression: 2,
              coachTip: 'Spot on! Highlighting the shared audience impact turns "me vs. you" into "us vs. the creative puzzle."',
              sbiSnippet: {
                part: "I",
                text: "Pulling apart stalls printing, while uniting warmth + energy gives guests an unforgettable show."
              },
              workflowPatch: [
                { label: "Visual Poster Theme (Zoe)", status: "Warm + Bold Accent", tone: "good" },
                { label: "Stage Lighting Mood (Leo)", status: "Amber + Coral Pulse", tone: "good" },
                { label: "Team Alignment", status: "Shared Vision!", tone: "good" }
              ]
            }
          ]
        },
        {
          id: "l3_r3",
          stepBadge: "Step 3 of 3 \u2022 Bridging Open-Ended Question",
          promptTitle: "Ask a bridging Open-Ended Question so Zoe & Leo co-create the final Team Retro decision:",
          vagueDraftLabel: "Rough First Thought",
          vagueDraftText: '"Can you both just agree to use orange?"',
          speaker: "zoe",
          speakerName: "Zoe",
          speakerRole: "Design Lead",
          speakerLine: '"Wait \u2014 what if we use warm amber and coral spotlights during the upbeat music cues? That matches my poster palette!"',
          initialExpression: 2,
          secondarySpeaker: {
            id: "leo",
            name: "Leo",
            role: "Stage & Audio Lead",
            initialExpression: 1,
            line: '"Ooh, warm amber + electric coral pulses! That actually looks way cooler than random neon."'
          },
          options: [
            {
              id: "l3_r3_harsh",
              text: `"See? Why couldn't you two just think of that ten minutes ago?"`,
              tone: "harsh",
              styleLabel: "Sarcastic Jab",
              safetyDelta: -15,
              qualityDelta: 2,
              teammateReply: '"Ouch... kind of kills the excitement."',
              teammateExpression: 0,
              secondaryExpression: 0,
              coachTip: `Never undercut a breakthrough with a sarcastic "why couldn't you earlier?" Celebrate and lock in the plan!`
            },
            {
              id: "l3_r3_balanced",
              text: '"Love that blend! What next step should we write on our Team Retro note so you can test the lighting + poster colors together?"',
              tone: "balanced",
              styleLabel: "Bridging Open-Ended Question",
              safetyDelta: 18,
              qualityDelta: 18,
              teammateReply: `"Let's put a 10-minute color test after school tomorrow on the Retro board \u2014 we're going to crush this showcase!"`,
              teammateExpression: 2,
              secondaryExpression: 2,
              coachTip: "Phenomenal! Your bridging question turned a creative clash into a real, shared action item with maximum trust and quality!",
              sbiSnippet: {
                part: "Q",
                text: "What next step should we write on our Team Retro note to test the colors together?"
              },
              workflowPatch: [
                { label: "Visual Poster Theme (Zoe)", status: "Approved \u2713", tone: "good" },
                { label: "Stage Lighting Mood (Leo)", status: "Amber + Coral Sync \u2713", tone: "good" },
                { label: "Team Alignment", status: "Retro Locked In \u2605", tone: "good" }
              ]
            },
            {
              id: "l3_r3_vague",
              text: '"Cool, sounds good. Are we done?"',
              tone: "vague",
              styleLabel: "Rushed Wrap-Up",
              safetyDelta: 2,
              qualityDelta: -8,
              teammateReply: `"Wait \u2014 who's bringing the color swatches tomorrow?"`,
              teammateExpression: 1,
              secondaryExpression: 1,
              coachTip: "Ending too quickly skips the concrete next step! A quick open-ended check-in locks in ownership."
            }
          ]
        }
      ]
    }
  ];

  // src/game/GameEngine.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    tutorialDone: false,
    unlockedLevels: [1],
    completedLevels: [],
    seenConcepts: [],
    bestScore: 0,
    trophiesEarned: []
  };
  var GameEngine = class extends eventemitter3_default {
    screen = "title";
    score = 0;
    levelId = 1;
    roundIndex = 0;
    safety = 50;
    quality = 50;
    paused = false;
    // Interactive tutorial state
    tutorialStep = 0;
    // 0 = welcome/rules, 1 = interactive fulcrum try-it, 2 = SBI preview
    tutorialTriedIds = /* @__PURE__ */ new Set();
    activeTutorialCard = null;
    // Active scenario state
    currentExpression = 0;
    secondaryExpression = 0;
    currentWorkflowItems = [];
    sbiParts = [];
    roundFeedback = null;
    // Overlays
    activeConcept = null;
    milestoneBanner = null;
    glossaryOpen = false;
    muted = false;
    // Persisted progress
    save = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    async init() {
      const raw = await loadState("feedback_fulcrum_save", DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          unlockedLevels: Array.isArray(raw.unlockedLevels) && raw.unlockedLevels.length > 0 ? raw.unlockedLevels.filter((n) => Number.isFinite(n)) : [1],
          completedLevels: Array.isArray(raw.completedLevels) ? raw.completedLevels.filter((n) => Number.isFinite(n)) : [],
          seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
          trophiesEarned: Array.isArray(raw.trophiesEarned) ? raw.trophiesEarned.filter((n) => Number.isFinite(n)) : [],
          bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0
        };
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          feedback_fulcrum_save: this.save
        }),
        { intervalMs: 12e3 }
      );
      this.emit("change");
    }
    dispose() {
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
    persist() {
      this.save.bestScore = Math.max(this.save.bestScore, this.score);
      void saveState("feedback_fulcrum_save", this.save);
    }
    getCurrentLevel() {
      return LEVELS.find((l) => l.id === this.levelId) ?? LEVELS[0];
    }
    getCurrentRound() {
      const level = this.getCurrentLevel();
      return level.rounds[Math.min(this.roundIndex, level.rounds.length - 1)];
    }
    startFromTitle() {
      this.emit("sfx", "select");
      if (!this.save.tutorialDone) {
        this.startTutorial();
      } else {
        this.openLevelSelect();
      }
    }
    startTutorial() {
      this.screen = "tutorial";
      this.tutorialStep = 0;
      this.tutorialTriedIds.clear();
      this.activeTutorialCard = null;
      this.safety = 50;
      this.quality = 50;
      this.currentExpression = 1;
      this.milestoneBanner = null;
      this.glossaryOpen = false;
      this.activeConcept = "fulcrum_intro";
      this.emit("sfx", "popup");
      this.emit("change");
    }
    tryTutorialCard(cardId) {
      const card = TUTORIAL_TRY_CARDS.find((c) => c.id === cardId);
      if (!card) return;
      this.activeTutorialCard = card;
      this.tutorialTriedIds.add(cardId);
      this.safety = card.safety;
      this.quality = card.quality;
      this.currentExpression = card.mayaExpression;
      if (card.tone === "balanced") {
        this.emit("sfx", "good");
        this.emit("celebrate", 24);
      } else {
        this.emit("sfx", "warn");
      }
      this.emit("change");
    }
    nextTutorialStep() {
      this.emit("sfx", "step");
      if (this.tutorialStep < 2) {
        this.tutorialStep += 1;
        if (this.tutorialStep === 2) {
          this.safety = 86;
          this.quality = 86;
          this.currentExpression = 2;
        }
        this.emit("change");
      } else {
        this.save.tutorialDone = true;
        this.persist();
        this.startLevel(1);
      }
    }
    openLevelSelect() {
      this.screen = "level_select";
      this.activeConcept = null;
      this.milestoneBanner = null;
      this.roundFeedback = null;
      this.glossaryOpen = false;
      this.emit("sfx", "select");
      this.emit("change");
    }
    startLevel(levelId) {
      const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
      this.levelId = level.id;
      this.roundIndex = 0;
      this.screen = "playing";
      this.safety = level.startSafety;
      this.quality = level.startQuality;
      this.sbiParts = [];
      this.roundFeedback = null;
      this.milestoneBanner = null;
      this.glossaryOpen = false;
      this.currentWorkflowItems = level.workflow.items.map((item) => ({ ...item }));
      const firstRound = level.rounds[0];
      this.currentExpression = firstRound.initialExpression;
      this.secondaryExpression = firstRound.secondarySpeaker?.initialExpression ?? 0;
      this.activeConcept = level.conceptPopupId;
      if (!this.save.seenConcepts.includes(level.conceptPopupId)) {
        this.save.seenConcepts.push(level.conceptPopupId);
        this.persist();
      }
      this.emit("sfx", "popup");
      this.emit("change");
    }
    dismissConcept() {
      if (!this.activeConcept) return;
      this.activeConcept = null;
      this.emit("sfx", "select");
      this.emit("change");
    }
    openConceptGuide() {
      if (this.screen === "tutorial") {
        this.activeConcept = "fulcrum_intro";
      } else {
        this.activeConcept = this.getCurrentLevel().conceptPopupId;
      }
      this.emit("sfx", "popup");
      this.emit("change");
    }
    toggleGlossary(open) {
      this.glossaryOpen = open ?? !this.glossaryOpen;
      this.emit("sfx", "select");
      this.emit("change");
    }
    selectOption(index) {
      if (this.screen !== "playing" || this.activeConcept || this.milestoneBanner || this.roundFeedback) {
        return;
      }
      const round = this.getCurrentRound();
      const option = round.options[index];
      if (!option) return;
      const prevSafety = this.safety;
      const prevQuality = this.quality;
      this.safety = Math.max(5, Math.min(100, prevSafety + option.safetyDelta));
      this.quality = Math.max(5, Math.min(100, prevQuality + option.qualityDelta));
      this.currentExpression = option.teammateExpression;
      if (option.secondaryExpression !== void 0) {
        this.secondaryExpression = option.secondaryExpression;
      }
      if (option.tone === "balanced") {
        this.score += 150 + Math.round((this.safety + this.quality) * 0.5);
        if (option.sbiSnippet) {
          this.sbiParts.push(option.sbiSnippet);
        }
        if (option.workflowPatch) {
          this.currentWorkflowItems = option.workflowPatch.map((i) => ({ ...i }));
        }
        this.emit("sfx", "good");
        if (this.safety >= 80 && this.quality >= 80) {
          this.emit("celebrate", 22);
        }
      } else {
        this.emit("sfx", "warn");
      }
      this.roundFeedback = {
        option,
        canRetry: option.tone !== "balanced"
      };
      this.persist();
      this.emit("change");
    }
    retryRound() {
      if (!this.roundFeedback) return;
      const option = this.roundFeedback.option;
      this.safety = Math.max(5, Math.min(100, this.safety - option.safetyDelta));
      this.quality = Math.max(5, Math.min(100, this.quality - option.qualityDelta));
      const round = this.getCurrentRound();
      this.currentExpression = round.initialExpression;
      this.secondaryExpression = round.secondarySpeaker?.initialExpression ?? 0;
      this.roundFeedback = null;
      this.emit("sfx", "select");
      this.emit("change");
    }
    advanceRound() {
      if (!this.roundFeedback) return;
      const level = this.getCurrentLevel();
      this.roundFeedback = null;
      if (this.roundIndex + 1 < level.rounds.length) {
        this.roundIndex += 1;
        const nextRound = level.rounds[this.roundIndex];
        this.currentExpression = nextRound.initialExpression;
        this.secondaryExpression = nextRound.secondarySpeaker?.initialExpression ?? 0;
        this.emit("sfx", "step");
        this.emit("change");
        return;
      }
      if (!this.save.completedLevels.includes(level.id)) {
        this.save.completedLevels.push(level.id);
      }
      if (!this.save.trophiesEarned.includes(level.id)) {
        this.save.trophiesEarned.push(level.id);
      }
      const nextLevelId = level.id + 1;
      if (LEVELS.some((l) => l.id === nextLevelId) && !this.save.unlockedLevels.includes(nextLevelId)) {
        this.save.unlockedLevels.push(nextLevelId);
      }
      const isGrandVictory = level.id === LEVELS[LEVELS.length - 1].id;
      this.milestoneBanner = {
        levelId: level.id,
        trophyTitle: level.trophyTitle,
        subtitle: isGrandVictory ? "All 3 Leadership Scenarios Mastered!" : `Level ${level.id} Mastered \u2022 Level ${nextLevelId} Unlocked!`,
        takeaway: level.trophyTakeaway,
        safety: this.safety,
        quality: this.quality,
        score: this.score,
        isGrandVictory
      };
      this.persist();
      this.emit("sfx", "trophy");
      this.emit("celebrate", 68);
      this.emit("change");
    }
    dismissMilestone(goNext = true) {
      if (!this.milestoneBanner) return;
      const finishedId = this.milestoneBanner.levelId;
      const isGrand = this.milestoneBanner.isGrandVictory;
      this.milestoneBanner = null;
      if (goNext && !isGrand) {
        const nextId = finishedId + 1;
        if (LEVELS.some((l) => l.id === nextId)) {
          this.startLevel(nextId);
          return;
        }
      }
      if (isGrand && goNext) {
        this.screen = "victory";
        this.emit("sfx", "trophy");
        this.emit("celebrate", 60);
        this.emit("change");
        return;
      }
      this.openLevelSelect();
    }
    getConceptData() {
      return this.activeConcept ? CONCEPT_POPUPS[this.activeConcept] : null;
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        levelId: this.levelId,
        roundIndex: this.roundIndex,
        safety: this.safety,
        quality: this.quality,
        tutorialStep: this.tutorialStep,
        tutorialDone: this.save.tutorialDone,
        unlockedLevels: [...this.save.unlockedLevels],
        completedLevels: [...this.save.completedLevels],
        trophiesEarned: [...this.save.trophiesEarned],
        activeConcept: this.activeConcept,
        showingMilestone: Boolean(this.milestoneBanner),
        glossaryOpen: this.glossaryOpen,
        muted: this.muted,
        paused: this.paused,
        lives: 3,
        player: { x: this.safety, y: this.quality }
      };
    }
  };

  // src/ui/StudioUI.ts
  var PORTRAIT_SHEET = {
    maya: "assets/sprites/maya_sheet_4x1.png",
    leo: "assets/sprites/leo_sheet_4x1.png",
    zoe: "assets/sprites/zoe_sheet_4x1.png"
  };
  var EXPRESSION_BG_X = {
    0: "0%",
    1: "33.3333%",
    2: "66.6667%"
  };
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var StudioUI = class {
    root;
    engine;
    canvas;
    onToggleMute;
    onFirstGesture;
    constructor(root, engine, canvas, onToggleMute, onFirstGesture) {
      this.root = root;
      this.engine = engine;
      this.canvas = canvas;
      this.onToggleMute = onToggleMute;
      this.onFirstGesture = onFirstGesture;
      this.root.addEventListener("click", (e) => {
        this.onFirstGesture();
        const target = e.target.closest("[data-action]");
        if (!target) return;
        this.handleAction(target.dataset.action || "", target.dataset.value || "");
      });
    }
    handleAction(action, value) {
      switch (action) {
        case "start-game":
          this.engine.startFromTitle();
          break;
        case "start-tutorial":
          this.engine.startTutorial();
          break;
        case "try-tutorial":
          this.engine.tryTutorialCard(value);
          break;
        case "next-tutorial":
          this.engine.nextTutorialStep();
          break;
        case "open-levels":
          this.engine.openLevelSelect();
          break;
        case "start-level":
          this.engine.startLevel(Number(value));
          break;
        case "select-option":
          this.engine.selectOption(Number(value));
          break;
        case "retry-round":
          this.engine.retryRound();
          break;
        case "advance-round":
          this.engine.advanceRound();
          break;
        case "dismiss-concept":
          this.engine.dismissConcept();
          break;
        case "open-concept":
          this.engine.openConceptGuide();
          break;
        case "toggle-glossary":
          this.engine.toggleGlossary();
          break;
        case "close-glossary":
          this.engine.toggleGlossary(false);
          break;
        case "milestone-next":
          this.engine.dismissMilestone(true);
          break;
        case "milestone-levels":
          this.engine.dismissMilestone(false);
          break;
        case "toggle-mute":
          this.onToggleMute();
          break;
        default:
          break;
      }
    }
    render() {
      const e = this.engine;
      const isHeroScreen = e.screen === "title" || e.screen === "victory";
      this.canvas.setMetrics(e.safety, e.quality, isHeroScreen);
      let mainHtml = "";
      if (e.screen === "title") {
        mainHtml = this.renderTitleScreen();
      } else if (e.screen === "tutorial") {
        mainHtml = this.renderTutorialScreen();
      } else if (e.screen === "playing") {
        mainHtml = this.renderPlayingScreen();
      } else if (e.screen === "level_select") {
        mainHtml = this.renderLevelSelectScreen();
      } else if (e.screen === "victory") {
        mainHtml = this.renderVictoryScreen();
      }
      const conceptHtml = this.renderConceptModal();
      const milestoneHtml = this.renderMilestoneModal();
      const glossaryHtml = this.renderGlossaryModal();
      this.root.innerHTML = `
      <div class="studio-shell">
        ${e.screen !== "title" ? this.renderTopBar() : this.renderTitleTopControls()}
        <main class="studio-main ${e.screen === "title" ? "studio-main--title" : ""}">
          ${mainHtml}
        </main>
        ${conceptHtml}
        ${milestoneHtml}
        ${glossaryHtml}
      </div>
    `;
      const hudScaleEl = this.root.querySelector("#hud-fulcrum-canvas");
      this.canvas.attachHudScaleCanvas(hudScaleEl);
    }
    renderTitleTopControls() {
      const muted = this.engine.muted;
      return `
      <header class="title-corner-bar">
        <button class="pill-btn" data-action="toggle-glossary" aria-label="Open plain-language glossary">
          Glossary
        </button>
        <button class="pill-btn" data-action="toggle-mute" aria-label="Toggle sound">
          ${muted ? "Sound: Off" : "Sound: On"}
        </button>
      </header>
    `;
    }
    renderTopBar() {
      const e = this.engine;
      const showGauges = e.screen === "playing" || e.screen === "tutorial";
      const balanceState = Math.abs(e.safety - e.quality) <= 14 && e.safety >= 72 && e.quality >= 72 ? "High-Trust Balance!" : e.safety < e.quality - 14 ? "Tilted: Too Harsh" : e.quality < e.safety - 14 ? "Tilted: Too Vague" : "Finding Balance";
      return `
      <header class="hud-topbar">
        <div class="hud-brand-group">
          <button class="pill-btn pill-btn--soft" data-action="open-levels">
            Levels
          </button>
          <span class="hud-score-chip">Score: <strong>${e.score}</strong></span>
        </div>

        ${showGauges ? `
          <div class="hud-fulcrum-bar" aria-label="Trust and Clarity Gauges">
            <div class="gauge-col gauge-col--safety">
              <div class="gauge-header">
                <span class="gauge-name">Psychological Safety</span>
                <span class="gauge-val">${e.safety}%</span>
              </div>
              <div class="gauge-track">
                <div class="gauge-fill gauge-fill--safety" style="width:${e.safety}%"></div>
              </div>
            </div>

            <div class="hud-scale-center" title="${balanceState}">
              <canvas id="hud-fulcrum-canvas" class="hud-scale-canvas" width="96" height="58"></canvas>
              <span class="hud-scale-status">${balanceState}</span>
            </div>

            <div class="gauge-col gauge-col--quality">
              <div class="gauge-header">
                <span class="gauge-name">Project Quality</span>
                <span class="gauge-val">${e.quality}%</span>
              </div>
              <div class="gauge-track">
                <div class="gauge-fill gauge-fill--quality" style="width:${e.quality}%"></div>
              </div>
            </div>
          </div>
        ` : `<div class="hud-title-center">Feedback Fulcrum</div>`}

        <div class="hud-actions-group">
          ${showGauges ? `<button class="pill-btn pill-btn--soft" data-action="open-concept">Guide</button>` : ""}
          <button class="pill-btn pill-btn--soft" data-action="toggle-glossary">Glossary</button>
          <button class="pill-btn pill-btn--soft" data-action="toggle-mute">
            ${e.muted ? "Muted" : "Sound"}
          </button>
        </div>
      </header>
    `;
    }
    renderTitleScreen() {
      const hasProgress = this.engine.save.tutorialDone;
      return `
      <section class="title-card">
        <span class="eyebrow-tag">K\u201312 Teamwork &amp; Leadership Studio</span>
        <h1 class="game-title">Feedback Fulcrum</h1>
        <p class="title-subtitle">
          Care personally. Challenge directly. Transform vague or tense moments into clear
          <strong>Situation\u2013Behavior\u2013Impact (SBI)</strong> feedback so your whole team thrives.
        </p>

        <div class="title-pillars">
          <div class="pillar-chip pillar-chip--safety">
            <span class="pillar-dot"></span>
            <span>Psychological Safety</span>
          </div>
          <div class="pillar-chip pillar-chip--quality">
            <span class="pillar-dot"></span>
            <span>Project Quality</span>
          </div>
          <div class="pillar-chip pillar-chip--trophy">
            <span class="pillar-dot"></span>
            <span>${this.engine.save.trophiesEarned.length}/3 Trust Trophies</span>
          </div>
        </div>

        <div class="title-cta-row">
          <button class="primary-btn primary-btn--lg" data-action="start-game" id="start-btn">
            ${hasProgress ? "Continue Studio" : "Start Interactive Tutorial"}
          </button>
          ${hasProgress ? `<button class="secondary-btn" data-action="start-tutorial">Replay Tutorial</button>` : ""}
        </div>
      </section>
    `;
    }
    renderTutorialScreen() {
      const step = this.engine.tutorialStep;
      const activeCard = this.engine.activeTutorialCard;
      const triedBalanced = this.engine.tutorialTriedIds.has("tut_balanced");
      if (step === 0) {
        return `
        <section class="studio-card tutorial-card">
          <div class="card-top-meta">
            <span class="step-pill">Interactive Tutorial \u2022 Step 1 of 3</span>
            <span class="hint-text">Plain-language leadership basics</span>
          </div>
          <div class="dialogue-row">
            ${this.renderPortrait("maya", 1, "Maya", "Robotics Club")}
            <div class="speech-bubble">
              <p class="speech-text">
                "Welcome to the Studio! Great teammates avoid both <strong>Harsh Attacks</strong>
                and <strong>Polite Silence</strong>. Watch the Balance Scale up top \u2014 your goal is
                to raise <strong>Psychological Safety</strong> and <strong>Project Quality</strong> together!"
              </p>
            </div>
          </div>
          <div class="tutorial-legend-grid">
            <div class="legend-box legend-box--safety">
              <strong>Psychological Safety</strong>
              <p>Teammates feel respected and safe to speak up, admit mistakes, and ask for help.</p>
            </div>
            <div class="legend-box legend-box--quality">
              <strong>Project Quality</strong>
              <p>The team's robot, slides, or showcase work is clear, tested, and ready to shine.</p>
            </div>
          </div>
          <div class="card-footer-actions">
            <button class="primary-btn" data-action="next-tutorial">
              Try the Balance Scale \u2192
            </button>
          </div>
        </section>
      `;
      }
      if (step === 1) {
        return `
        <section class="studio-card tutorial-card">
          <div class="card-top-meta">
            <span class="step-pill">Interactive Tutorial \u2022 Step 2 of 3</span>
            <span class="hint-text">Tap each card to watch the fulcrum react!</span>
          </div>
          <h2 class="section-heading">Test 3 Ways to Reply to Maya</h2>
          <p class="section-sub">
            Maya forgot to test the robot's stop sensor before Friday's demo. Tap the cards below to see how each reply moves the scale:
          </p>

          <div class="dialogue-row dialogue-row--compact">
            ${this.renderPortrait("maya", this.engine.currentExpression, "Maya", "Robotics Club")}
            <div class="speech-bubble ${activeCard ? `speech-bubble--${activeCard.tone}` : ""}">
              ${activeCard ? `
                    <strong class="bubble-result-title">${escapeHtml(activeCard.resultTitle)}</strong>
                    <p class="speech-text">${escapeHtml(activeCard.resultText)}</p>
                  ` : `<p class="speech-text">"Tap any reply card below to test how it feels \u2014 and try the Balanced SBI card to level the fulcrum!"</p>`}
            </div>
          </div>

          <div class="choice-grid">
            ${TUTORIAL_TRY_CARDS.map((card) => {
          const selected = activeCard?.id === card.id;
          const tried = this.engine.tutorialTriedIds.has(card.id);
          return `
                <button
                  class="choice-card ${selected ? "choice-card--selected" : ""} ${tried ? `choice-card--tried-${card.tone}` : ""}"
                  data-action="try-tutorial"
                  data-value="${card.id}"
                >
                  <span class="choice-kicker">${escapeHtml(card.label)}</span>
                  <span class="choice-quote">${escapeHtml(card.quote)}</span>
                </button>
              `;
        }).join("")}
          </div>

          <div class="card-footer-actions">
            <button
              class="primary-btn"
              data-action="next-tutorial"
              ${!triedBalanced ? "" : ""}
            >
              ${triedBalanced ? "Awesome! Learn SBI + Questions \u2192" : "Continue to SBI Preview \u2192"}
            </button>
          </div>
        </section>
      `;
      }
      return `
      <section class="studio-card tutorial-card">
        <div class="card-top-meta">
          <span class="step-pill">Interactive Tutorial \u2022 Step 3 of 3</span>
          <span class="hint-text">Your 4-part leadership toolkit</span>
        </div>
        <h2 class="section-heading">How Every Conversation Works</h2>
        <div class="sbi-roadmap">
          <div class="sbi-pill-card">
            <span class="sbi-letter">S</span>
            <div><strong>Situation</strong><p>Name when &amp; where it happened.</p></div>
          </div>
          <div class="sbi-pill-card">
            <span class="sbi-letter">B</span>
            <div><strong>Behavior</strong><p>Describe only clear, observable facts.</p></div>
          </div>
          <div class="sbi-pill-card">
            <span class="sbi-letter">I</span>
            <div><strong>Impact</strong><p>Explain how it affects the team or project.</p></div>
          </div>
          <div class="sbi-pill-card sbi-pill-card--q">
            <span class="sbi-letter">?</span>
            <div><strong>Open-Ended Question</strong><p>Ask "What..." or "How..." to solve it together.</p></div>
          </div>
        </div>
        <div class="card-footer-actions">
          <button class="primary-btn primary-btn--lg" data-action="next-tutorial">
            Enter Level 1: Robotics Club \u2192
          </button>
        </div>
      </section>
    `;
    }
    renderPlayingScreen() {
      const e = this.engine;
      const level = e.getCurrentLevel();
      const round = e.getCurrentRound();
      const feedback = e.roundFeedback;
      const workflowIcon = level.workflow.toolType === "standup_board" ? "\u{1F4CB}" : level.workflow.toolType === "doc_comment" ? "\u{1F4C4}" : "\u{1F9ED}";
      return `
      <section class="play-layout">
        <div class="play-primary-col">
          <div class="studio-card scenario-card">
            <div class="card-top-meta">
              <span class="step-pill">${escapeHtml(level.code)} \u2022 ${escapeHtml(round.stepBadge)}</span>
              <span class="hint-text">${escapeHtml(level.setting)}</span>
            </div>

            <div class="dialogue-row ${round.secondarySpeaker ? "dialogue-row--dual" : ""}">
              ${this.renderPortrait(
        round.speaker,
        e.currentExpression,
        round.speakerName,
        round.speakerRole
      )}

              <div class="speech-bubble ${feedback ? `speech-bubble--${feedback.option.tone}` : ""}">
                ${feedback ? `
                      <div class="feedback-badge-row">
                        <span class="tone-badge tone-badge--${feedback.option.tone}">
                          ${escapeHtml(feedback.option.styleLabel)}
                        </span>
                        <span class="delta-chip ${feedback.option.safetyDelta >= 0 ? "delta-up" : "delta-down"}">
                          Safety ${feedback.option.safetyDelta >= 0 ? "+" : ""}${feedback.option.safetyDelta}
                        </span>
                        <span class="delta-chip ${feedback.option.qualityDelta >= 0 ? "delta-up" : "delta-down"}">
                          Quality ${feedback.option.qualityDelta >= 0 ? "+" : ""}${feedback.option.qualityDelta}
                        </span>
                      </div>
                      <p class="speech-text">${escapeHtml(feedback.option.teammateReply)}</p>
                      <p class="coach-tip"><strong>Coach Note:</strong> ${escapeHtml(feedback.option.coachTip)}</p>
                    ` : `
                      <p class="speech-text">${escapeHtml(round.speakerLine)}</p>
                      ${round.secondarySpeaker?.line ? `<p class="speech-text speech-text--secondary"><strong>${escapeHtml(round.secondarySpeaker.name)}:</strong> ${escapeHtml(round.secondarySpeaker.line)}</p>` : ""}
                    `}
              </div>

              ${round.secondarySpeaker ? this.renderPortrait(
        round.secondarySpeaker.id,
        e.secondaryExpression,
        round.secondarySpeaker.name,
        round.secondarySpeaker.role
      ) : ""}
            </div>

            ${!feedback ? `
                  <div class="transform-prompt-box">
                    <div class="rough-draft-strip">
                      <span class="draft-label">${escapeHtml(round.vagueDraftLabel)}:</span>
                      <span class="draft-strike">${escapeHtml(round.vagueDraftText)}</span>
                    </div>
                    <h2 class="prompt-heading">${escapeHtml(round.promptTitle)}</h2>
                  </div>

                  <div class="choice-grid">
                    ${round.options.map(
        (opt, idx) => `
                          <button
                            class="choice-card"
                            data-action="select-option"
                            data-value="${idx}"
                          >
                            <span class="choice-index">${idx + 1}</span>
                            <span class="choice-quote">${escapeHtml(opt.text)}</span>
                          </button>
                        `
      ).join("")}
                  </div>
                ` : `
                  <div class="card-footer-actions">
                    ${feedback.canRetry ? `<button class="secondary-btn" data-action="retry-round">\u21BA Try a Balanced Reply</button>` : ""}
                    <button class="primary-btn" data-action="advance-round">
                      ${e.roundIndex + 1 < level.rounds.length ? "Next Step \u2192" : "Complete Level & Claim Trophy \u2605"}
                    </button>
                  </div>
                `}
          </div>
        </div>

        <aside class="play-side-col">
          <div class="studio-card workflow-card">
            <div class="workflow-header">
              <span class="workflow-icon" aria-hidden="true">${workflowIcon}</span>
              <div>
                <h3 class="workflow-title">${escapeHtml(level.workflow.title)}</h3>
                <p class="workflow-sub">${escapeHtml(level.workflow.subtitle)}</p>
              </div>
            </div>
            <ul class="workflow-list">
              ${e.currentWorkflowItems.map(
        (item) => `
                    <li class="workflow-item workflow-item--${item.tone}">
                      <span class="wf-label">${escapeHtml(item.label)}</span>
                      <span class="wf-status">${escapeHtml(item.status)}</span>
                    </li>
                  `
      ).join("")}
            </ul>
          </div>

          <div class="studio-card sbi-builder-card">
            <h3 class="workflow-title">Your Live SBI Feedback</h3>
            <p class="workflow-sub">Builds automatically as you choose balanced cards:</p>
            ${e.sbiParts.length === 0 ? `<p class="sbi-empty">Choose a clear Situation + Behavior card to start building your statement.</p>` : `
                  <ul class="sbi-live-list">
                    ${e.sbiParts.map(
        (p) => `
                          <li class="sbi-live-item">
                            <span class="sbi-mini-tag sbi-mini-tag--${p.part}">${p.part === "Q" ? "?" : p.part}</span>
                            <span>${escapeHtml(p.text)}</span>
                          </li>
                        `
      ).join("")}
                  </ul>
                `}
          </div>
        </aside>
      </section>
    `;
    }
    renderLevelSelectScreen() {
      const e = this.engine;
      return `
      <section class="studio-card level-select-card">
        <div class="card-top-meta">
          <span class="step-pill">Leadership Scenarios</span>
          <span class="hint-text">Trophies Earned: ${e.save.trophiesEarned.length} / ${LEVELS.length}</span>
        </div>
        <h2 class="section-heading">Choose a Studio Scenario</h2>
        <div class="level-grid">
          ${LEVELS.map((lvl) => {
        const unlocked = e.save.unlockedLevels.includes(lvl.id);
        const completed = e.save.completedLevels.includes(lvl.id);
        return `
              <div class="level-tile ${unlocked ? "" : "level-tile--locked"}">
                <div class="level-tile-top">
                  <span class="step-pill">${escapeHtml(lvl.code)}</span>
                  ${completed ? `<span class="completed-badge">\u2605 Mastered</span>` : unlocked ? `<span class="open-badge">Unlocked</span>` : `<span class="locked-badge">Locked</span>`}
                </div>
                <h3 class="level-tile-title">${escapeHtml(lvl.title)}</h3>
                <p class="level-tile-setting">${escapeHtml(lvl.setting)}</p>
                <p class="level-tile-focus"><strong>Focus:</strong> ${escapeHtml(lvl.skillFocus)}</p>
                <button
                  class="${unlocked ? "primary-btn" : "secondary-btn"}"
                  data-action="start-level"
                  data-value="${lvl.id}"
                  ${unlocked ? "" : "disabled"}
                >
                  ${completed ? "Replay Level" : unlocked ? "Play Scenario" : `Complete Level ${lvl.id - 1} First`}
                </button>
              </div>
            `;
      }).join("")}
        </div>
        <div class="card-footer-actions">
          <button class="secondary-btn" data-action="start-tutorial">Replay Interactive Tutorial</button>
        </div>
      </section>
    `;
    }
    renderVictoryScreen() {
      const e = this.engine;
      return `
      <section class="studio-card victory-card">
        <div class="trophy-glow-wrap">
          <div class="trophy-rays"></div>
          <img src="assets/sprites/trust_trophy.png" alt="Glowing Golden Trust Trophy" class="trophy-img" />
        </div>
        <span class="eyebrow-tag">Studio Mastery Achieved</span>
        <h1 class="game-title game-title--sm">High-Trust Team Leader!</h1>
        <p class="title-subtitle">
          You mastered clear <strong>Situation\u2013Behavior\u2013Impact</strong> feedback,
          <strong>Open-Ended Questions</strong>, and <strong>Creative Mediation</strong> \u2014 helping
          your teammates grow with both Psychological Safety and Project Quality!
        </p>
        <div class="milestone-stats-row">
          <div class="stat-pill"><span>Final Score</span><strong>${e.score}</strong></div>
          <div class="stat-pill"><span>Trust Trophies</span><strong>${e.save.trophiesEarned.length} / 3</strong></div>
          <div class="stat-pill"><span>Best Score</span><strong>${e.save.bestScore}</strong></div>
        </div>
        <div class="title-cta-row">
          <button class="primary-btn primary-btn--lg" data-action="open-levels">
            Replay Any Scenario
          </button>
          <button class="secondary-btn" data-action="toggle-glossary">
            Review Leadership Glossary
          </button>
        </div>
      </section>
    `;
    }
    renderConceptModal() {
      const concept = this.engine.getConceptData();
      if (!concept) return "";
      return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(concept.title)}">
        <div class="modal-card concept-modal">
          <span class="step-pill">${escapeHtml(concept.badge)}</span>
          <h2 class="modal-title">${escapeHtml(concept.title)}</h2>
          <p class="modal-summary">${escapeHtml(concept.summary)}</p>
          <ul class="concept-bullets">
            ${concept.bullets.map(
        (b) => `
                  <li>
                    <strong>${escapeHtml(b.label)}:</strong>
                    <span>${escapeHtml(b.text)}</span>
                  </li>
                `
      ).join("")}
          </ul>
          <div class="modal-actions">
            <button class="primary-btn primary-btn--lg" data-action="dismiss-concept">
              ${escapeHtml(concept.buttonLabel)}
            </button>
          </div>
        </div>
      </div>
    `;
    }
    renderMilestoneModal() {
      const m = this.engine.milestoneBanner;
      if (!m) return "";
      return `
      <div class="modal-backdrop modal-backdrop--warm" role="dialog" aria-modal="true" aria-label="${escapeHtml(m.trophyTitle)}">
        <div class="modal-card milestone-modal">
          <div class="milestone-ribbon">MILESTONE UNLOCKED</div>
          <div class="trophy-glow-wrap">
            <div class="trophy-rays"></div>
            <img src="assets/sprites/trust_trophy.png" alt="Glowing Golden Trust Trophy" class="trophy-img" />
          </div>
          <h2 class="modal-title">${escapeHtml(m.trophyTitle)}</h2>
          <p class="milestone-sub">${escapeHtml(m.subtitle)}</p>
          <p class="modal-summary">${escapeHtml(m.takeaway)}</p>

          <div class="milestone-stats-row">
            <div class="stat-pill stat-pill--safety">
              <span>Psychological Safety</span>
              <strong>${m.safety}%</strong>
            </div>
            <div class="stat-pill stat-pill--quality">
              <span>Project Quality</span>
              <strong>${m.quality}%</strong>
            </div>
            <div class="stat-pill">
              <span>Total Score</span>
              <strong>${m.score}</strong>
            </div>
          </div>

          <div class="modal-actions">
            <button class="primary-btn primary-btn--lg" data-action="milestone-next">
              ${m.isGrandVictory ? "View Final Mastery Showcase \u2605" : `Advance to Level ${m.levelId + 1} \u2192`}
            </button>
            <button class="secondary-btn" data-action="milestone-levels">
              All Levels
            </button>
          </div>
        </div>
      </div>
    `;
    }
    renderGlossaryModal() {
      if (!this.engine.glossaryOpen) return "";
      return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Plain-Language Leadership Glossary">
        <div class="modal-card glossary-modal">
          <div class="glossary-header">
            <div>
              <span class="step-pill">For Students &amp; Parents</span>
              <h2 class="modal-title">Plain-Language Leadership Glossary</h2>
            </div>
            <button class="pill-btn" data-action="close-glossary" aria-label="Close glossary">Close \u2715</button>
          </div>
          <div class="glossary-scroll">
            ${GLOSSARY_ENTRIES.map(
        (entry) => `
                <article class="glossary-item">
                  <div class="glossary-item-top">
                    <h3>${escapeHtml(entry.term)}</h3>
                    <span class="glossary-tag">${escapeHtml(entry.shortTag)}</span>
                  </div>
                  <p class="glossary-def">${escapeHtml(entry.definition)}</p>
                  <p class="glossary-ex"><em>Example:</em> ${escapeHtml(entry.example)}</p>
                </article>
              `
      ).join("")}
          </div>
        </div>
      </div>
    `;
    }
    renderPortrait(id, expr, name, role) {
      return `
      <div class="portrait-wrap">
        <div class="portrait-frame" role="img" aria-label="${escapeHtml(name)}">
          <div
            class="portrait-sprite"
            style="background-image:url('${PORTRAIT_SHEET[id]}');background-position:${EXPRESSION_BG_X[expr]} 0%;"
          ></div>
        </div>
        <div class="portrait-caption">
          <strong>${escapeHtml(name)}</strong>
          <span>${escapeHtml(role)}</span>
        </div>
      </div>
    `;
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const canvasEl = document.getElementById("studio-canvas");
    const uiRoot = document.getElementById("ui-root");
    if (!canvasEl || !uiRoot) {
      throw new Error("Missing #studio-canvas or #ui-root");
    }
    const studioCanvas = new StudioCanvas(canvasEl);
    const audio = new AudioController();
    const engine = new GameEngine();
    let audioUnlocked = false;
    const handleFirstGesture = () => {
      if (!audioUnlocked) {
        audioUnlocked = true;
        audio.unlockAndStartBgm();
      }
    };
    const handleToggleMute = () => {
      handleFirstGesture();
      engine.muted = audio.toggleMute();
      engine.emit("change");
    };
    const ui = new StudioUI(uiRoot, engine, studioCanvas, handleToggleMute, handleFirstGesture);
    engine.on("change", () => {
      ui.render();
    });
    engine.on("sfx", (key) => {
      audio.playSfx(key);
    });
    engine.on("celebrate", (count) => {
      studioCanvas.triggerConfetti(count ?? 54);
    });
    void audio.preload();
    await engine.init();
    engine.muted = audio.isMuted();
    ui.render();
    const onKeyDown = (e) => {
      handleFirstGesture();
      if (e.key === "m" || e.key === "M") {
        handleToggleMute();
        return;
      }
      if (e.key === "Escape" && engine.glossaryOpen) {
        engine.toggleGlossary(false);
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        if (engine.activeConcept) {
          e.preventDefault();
          engine.dismissConcept();
          return;
        }
        if (engine.milestoneBanner) {
          e.preventDefault();
          engine.dismissMilestone(true);
          return;
        }
        if (engine.screen === "title") {
          e.preventDefault();
          engine.startFromTitle();
          return;
        }
        if (engine.screen === "playing" && engine.roundFeedback) {
          e.preventDefault();
          engine.advanceRound();
          return;
        }
      }
      if (engine.screen === "playing" && !engine.activeConcept && !engine.milestoneBanner && !engine.roundFeedback) {
        if (e.key === "1") engine.selectOption(0);
        else if (e.key === "2") engine.selectOption(1);
        else if (e.key === "3") engine.selectOption(2);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const onResize = () => {
      studioCanvas.resize();
    };
    window.addEventListener("resize", onResize);
    let lastTime = performance.now();
    let rafId = 0;
    const tick = (now) => {
      const dt = (now - lastTime) / 1e3;
      lastTime = now;
      if (!engine.paused) {
        studioCanvas.step(dt);
      }
      studioCanvas.render();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    const handle = {
      get state() {
        return engine.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          studioCanvas.step(dt);
        }
        studioCanvas.render();
      },
      pause() {
        engine.paused = true;
      },
      resume() {
        engine.paused = false;
        lastTime = performance.now();
      },
      startTutorial() {
        engine.startTutorial();
      },
      startLevel(levelId) {
        engine.startLevel(levelId);
      },
      dismissConcept() {
        engine.dismissConcept();
      },
      selectOption(index) {
        engine.selectOption(index);
      },
      advanceRound() {
        engine.advanceRound();
      },
      retryRound() {
        engine.retryRound();
      },
      dismissMilestone() {
        engine.dismissMilestone(true);
      }
    };
    window.game = handle;
    window.addEventListener("beforeunload", () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      engine.dispose();
      audio.dispose();
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uL3NyYy9jYW52YXMvU3R1ZGlvQ2FudmFzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvZ2FtZS9BdWRpb0NvbnRyb2xsZXIudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZGF0YS9jdXJyaWN1bHVtLnRzIiwgIi4uL3NyYy9nYW1lL0dhbWVFbmdpbmUudHMiLCAiLi4vc3JjL3VpL1N0dWRpb1VJLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIENvbmZldHRpUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICByb3RhdGlvbjogbnVtYmVyO1xuICB2Um90OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3R1ZGlvQ2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGh1ZFNjYWxlQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1ZFNjYWxlQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgYmdSZWFkeSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuXG4gIC8vIEJhbGFuY2Ugc2NhbGUgc3ByaW5nLWRhbXBlciBzdGF0ZVxuICBwcml2YXRlIHNhZmV0eSA9IDUwO1xuICBwcml2YXRlIHF1YWxpdHkgPSA1MDtcbiAgcHJpdmF0ZSBiZWFtQW5nbGUgPSAwOyAvLyByYWRpYW5zOiBuZWdhdGl2ZSA9IGxlZnQgaGVhdnkgKHNhZmV0eSksIHBvc2l0aXZlID0gcmlnaHQgaGVhdnkgKHF1YWxpdHkpXG4gIHByaXZhdGUgYmVhbVZlbCA9IDA7XG4gIHByaXZhdGUgaGFybW9ueUdsb3cgPSAwO1xuICBwcml2YXRlIHNob3dIZXJvU2NhbGUgPSB0cnVlO1xuXG4gIHByaXZhdGUgbW90ZXM6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBjb25mZXR0aTogQ29uZmV0dGlQYXJ0aWNsZVtdID0gW107XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ1JlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWFnZS5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL3N0dWRpb19iZy5wbmcnO1xuXG4gICAgdGhpcy5pbml0TW90ZXMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIGF0dGFjaEh1ZFNjYWxlQ2FudmFzKGVsOiBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjYWxlQ2FudmFzID0gZWw7XG4gICAgdGhpcy5odWRTY2FsZUN0eCA9IGVsID8gZWwuZ2V0Q29udGV4dCgnMmQnKSA6IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc2V0TWV0cmljcyhzYWZldHk6IG51bWJlciwgcXVhbGl0eTogbnVtYmVyLCBzaG93SGVyb1NjYWxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zYWZldHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHNhZmV0eSkpO1xuICAgIHRoaXMucXVhbGl0eSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcXVhbGl0eSkpO1xuICAgIHRoaXMuc2hvd0hlcm9TY2FsZSA9IHNob3dIZXJvU2NhbGU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNvbmZldHRpKGJ1cnN0Q291bnQgPSA1NCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsnI0U4QTgzOCcsICcjNEY4QTdCJywgJyNERjZFNTEnLCAnI0Y3RDA3MCcsICcjRkFGM0U2JywgJyM3NEI0OUInXTtcbiAgICBjb25zdCBjeCA9IHRoaXMud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLmhlaWdodCAqIDAuMzY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidXJzdENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBidXJzdENvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40O1xuICAgICAgY29uc3Qgc3BlZWQgPSAxMTAgKyBNYXRoLnJhbmRvbSgpICogMjYwO1xuICAgICAgdGhpcy5jb25mZXR0aS5wdXNoKHtcbiAgICAgICAgeDogY3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4MCxcbiAgICAgICAgeTogY3kgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAxMzAsXG4gICAgICAgIHNpemU6IDUgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgY29sb3I6IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICAgIHJvdGF0aW9uOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAxLjEsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gIH1cblxuICBwcml2YXRlIGluaXRNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMi44LFxuICAgICAgICB2eDogLTAuMDA0IC0gTWF0aC5yYW5kb20oKSAqIDAuMDA4LFxuICAgICAgICB2eTogLTAuMDAzICsgTWF0aC5yYW5kb20oKSAqIDAuMDA2LFxuICAgICAgICBhbHBoYTogMC4xNiArIE1hdGgucmFuZG9tKCkgKiAwLjI4LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCBkdCkpO1xuICAgIHRoaXMudGltZSArPSBzYWZlRHQ7XG5cbiAgICAvLyBUYXJnZXQgdGlsdDogZGlmZmVyZW5jZSBiZXR3ZWVuIHF1YWxpdHkgKHJpZ2h0KSBhbmQgc2FmZXR5IChsZWZ0KVxuICAgIGNvbnN0IGRpZmYgPSAodGhpcy5xdWFsaXR5IC0gdGhpcy5zYWZldHkpIC8gMTAwO1xuICAgIGNvbnN0IGlkbGVTd2F5ID0gTWF0aC5zaW4odGhpcy50aW1lICogMS40KSAqIDAuMDE2O1xuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gTWF0aC5tYXgoLTAuMzIsIE1hdGgubWluKDAuMzIsIGRpZmYgKiAwLjQ1KSkgKyBpZGxlU3dheTtcblxuICAgIC8vIFNwcmluZy1kYW1wZXIgcGh5c2ljc1xuICAgIGNvbnN0IHN0aWZmbmVzcyA9IDI4O1xuICAgIGNvbnN0IGRhbXBpbmcgPSA1LjQ7XG4gICAgY29uc3QgYWNjZWwgPSAodGFyZ2V0QW5nbGUgLSB0aGlzLmJlYW1BbmdsZSkgKiBzdGlmZm5lc3MgLSB0aGlzLmJlYW1WZWwgKiBkYW1waW5nO1xuICAgIHRoaXMuYmVhbVZlbCArPSBhY2NlbCAqIHNhZmVEdDtcbiAgICB0aGlzLmJlYW1BbmdsZSArPSB0aGlzLmJlYW1WZWwgKiBzYWZlRHQ7XG5cbiAgICBjb25zdCBpc0JhbGFuY2VkSGlnaCA9XG4gICAgICBNYXRoLmFicyh0aGlzLnNhZmV0eSAtIHRoaXMucXVhbGl0eSkgPD0gMTQgJiYgdGhpcy5zYWZldHkgPj0gNzIgJiYgdGhpcy5xdWFsaXR5ID49IDcyO1xuICAgIGNvbnN0IHRhcmdldEdsb3cgPSBpc0JhbGFuY2VkSGlnaCA/IDEgOiAwO1xuICAgIHRoaXMuaGFybW9ueUdsb3cgKz0gKHRhcmdldEdsb3cgLSB0aGlzLmhhcm1vbnlHbG93KSAqIE1hdGgubWluKDEsIHNhZmVEdCAqIDQpO1xuXG4gICAgLy8gVXBkYXRlIGFtYmllbnQgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBzYWZlRHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIHNhZmVEdDtcbiAgICAgIGlmIChtLnggPCAtMC4wNCkgbS54ID0gMS4wNDtcbiAgICAgIGlmIChtLnkgPCAtMC4wNCkgbS55ID0gMS4wNDtcbiAgICAgIGlmIChtLnkgPiAxLjA0KSBtLnkgPSAtMC4wNDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY29uZmV0dGlcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb25mZXR0aS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuY29uZmV0dGlbaV07XG4gICAgICBwLmxpZmUgKz0gc2FmZUR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52eSArPSAzMjAgKiBzYWZlRHQ7XG4gICAgICBwLnZ4ICo9IDAuOTk7XG4gICAgICBwLnggKz0gcC52eCAqIHNhZmVEdDtcbiAgICAgIHAueSArPSBwLnZ5ICogc2FmZUR0O1xuICAgICAgcC5yb3RhdGlvbiArPSBwLnZSb3QgKiBzYWZlRHQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgLy8gV2FybSBmYWxsYmFjayBmaWxsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRjdFRkUyJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gRHJhdyBzdHVkaW8gYmFja2dyb3VuZCB3aXRoIGNvdmVyIHNjYWxpbmdcbiAgICBpZiAodGhpcy5iZ1JlYWR5KSB7XG4gICAgICBjb25zdCBpbWdXID0gdGhpcy5iZ0ltYWdlLm5hdHVyYWxXaWR0aCB8fCAyMDQ4O1xuICAgICAgY29uc3QgaW1nSCA9IHRoaXMuYmdJbWFnZS5uYXR1cmFsSGVpZ2h0IHx8IDEwMjQ7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHRoaXMud2lkdGggLyBpbWdXLCB0aGlzLmhlaWdodCAvIGltZ0gpO1xuICAgICAgY29uc3QgZHcgPSBpbWdXICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IGltZ0ggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKHRoaXMud2lkdGggLSBkdykgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9ICh0aGlzLmhlaWdodCAtIGRoKSAqIDAuNTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgfVxuXG4gICAgLy8gU29mdCBzdW5saXQgY3JlYW0gd2FzaCBzbyBkaWFsb2d1ZSBjYXJkcyByZW1haW4gY2FsbSBhbmQgbGVnaWJsZVxuICAgIGNvbnN0IHdhc2ggPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgdGhpcy5oZWlnaHQpO1xuICAgIHdhc2guYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1MiwgMjQ2LCAyMzYsIDAuMzQpJyk7XG4gICAgd2FzaC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjUwLCAyNDEsIDIyNiwgMC40MiknKTtcbiAgICB3YXNoLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDQsIDIzMiwgMjEyLCAwLjUyKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB3YXNoO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBBbWJpZW50IHN1bmxpdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy50aW1lICogMS44ICsgbS5waGFzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyNDMsIDIwNiwgJHttLmFscGhhICogcHVsc2V9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHRoaXMud2lkdGgsIG0ueSAqIHRoaXMuaGVpZ2h0LCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gT3B0aW9uYWwgc2N1bHB0dXJhbCBoZXJvIEJhbGFuY2UgU2NhbGUgb24gdGl0bGUvdmljdG9yeSBzY3JlZW5zXG4gICAgaWYgKHRoaXMuc2hvd0hlcm9TY2FsZSkge1xuICAgICAgY29uc3Qgc2NhbGVTaXplID0gTWF0aC5taW4odGhpcy53aWR0aCAqIDAuNDIsIHRoaXMuaGVpZ2h0ICogMC4zMiwgMjQwKTtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjI0O1xuICAgICAgdGhpcy5kcmF3QmFsYW5jZVNjYWxlKGN0eCwgY3gsIGN5LCBzY2FsZVNpemUsIHRydWUpO1xuICAgIH1cblxuICAgIC8vIENlbGVicmF0aW9uIGNvbmZldHRpXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuY29uZmV0dGkpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90YXRpb24pO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5maWxsUmVjdCgtcC5zaXplICogMC41LCAtcC5zaXplICogMC4zMiwgcC5zaXplLCBwLnNpemUgKiAwLjY0KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEFsc28gcmVuZGVyIHRoZSBjcmlzcCBIVUQgZnVsY3J1bSBzY2FsZSBpZiBtb3VudGVkXG4gICAgdGhpcy5yZW5kZXJIdWRTY2FsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIdWRTY2FsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaHVkU2NhbGVDYW52YXMgfHwgIXRoaXMuaHVkU2NhbGVDdHgpIHJldHVybjtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5odWRTY2FsZUNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8IDEwIHx8IHJlY3QuaGVpZ2h0IDwgMTApIHJldHVybjtcblxuICAgIGNvbnN0IHRhcmdldFcgPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGggKiB0aGlzLmRwcik7XG4gICAgY29uc3QgdGFyZ2V0SCA9IE1hdGgucm91bmQocmVjdC5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgaWYgKHRoaXMuaHVkU2NhbGVDYW52YXMud2lkdGggIT09IHRhcmdldFcgfHwgdGhpcy5odWRTY2FsZUNhbnZhcy5oZWlnaHQgIT09IHRhcmdldEgpIHtcbiAgICAgIHRoaXMuaHVkU2NhbGVDYW52YXMud2lkdGggPSB0YXJnZXRXO1xuICAgICAgdGhpcy5odWRTY2FsZUNhbnZhcy5oZWlnaHQgPSB0YXJnZXRIO1xuICAgIH1cblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuaHVkU2NhbGVDdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHJlY3Qud2lkdGgsIHJlY3QuaGVpZ2h0KTtcbiAgICB0aGlzLmRyYXdCYWxhbmNlU2NhbGUoXG4gICAgICBjdHgsXG4gICAgICByZWN0LndpZHRoICogMC41LFxuICAgICAgcmVjdC5oZWlnaHQgKiAwLjU0LFxuICAgICAgTWF0aC5taW4ocmVjdC53aWR0aCAqIDAuODgsIHJlY3QuaGVpZ2h0ICogMS40NSksXG4gICAgICBmYWxzZSxcbiAgICApO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWxhbmNlU2NhbGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHNpemU6IG51bWJlcixcbiAgICBpc0hlcm86IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJlYW1IYWxmID0gc2l6ZSAqIDAuNDI7XG4gICAgY29uc3QgcGlsbGFySCA9IHNpemUgKiAwLjM4O1xuICAgIGNvbnN0IGJhc2VZID0gY3kgKyBwaWxsYXJIICogMC42NTtcbiAgICBjb25zdCBwaXZvdFkgPSBjeSAtIHBpbGxhckggKiAwLjI1O1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIEdvbGRlbiBoYXJtb255IGdsb3cgd2hlbiBib3RoIGdhdWdlcyBhcmUgaGlnaCBhbmQgYmFsYW5jZWRcbiAgICBpZiAodGhpcy5oYXJtb255R2xvdyA+IDAuMDQpIHtcbiAgICAgIGNvbnN0IGdsb3dSID0gc2l6ZSAqIChpc0hlcm8gPyAwLjU1IDogMC40OCk7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBwaXZvdFksIDQsIGN4LCBwaXZvdFksIGdsb3dSKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI0MiwgMTg2LCA3MiwgJHswLjM4ICogdGhpcy5oYXJtb255R2xvd30pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDIsIDE4NiwgNzIsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIHBpdm90WSwgZ2xvd1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gV2FsbnV0IHdvb2QgYmFzZVxuICAgIGNvbnN0IGJhc2VXID0gc2l6ZSAqIDAuMzQ7XG4gICAgY29uc3QgYmFzZUggPSBNYXRoLm1heCg3LCBzaXplICogMC4wODUpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzZCNDQyQSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzRDI3MTknO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0hlcm8gPyAyIDogMS41O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgY3ggLSBiYXNlVyAqIDAuNSwgYmFzZVkgLSBiYXNlSCAqIDAuNSwgYmFzZVcsIGJhc2VILCBiYXNlSCAqIDAuNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDZW50cmFsIGJyYXNzIHBpbGxhclxuICAgIGNvbnN0IHBpbGxhclcgPSBNYXRoLm1heCg1LCBzaXplICogMC4wNTUpO1xuICAgIGNvbnN0IHBpbGxhckdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY3ggLSBwaWxsYXJXLCBwaXZvdFksIGN4ICsgcGlsbGFyVywgcGl2b3RZKTtcbiAgICBwaWxsYXJHcmFkLmFkZENvbG9yU3RvcCgwLCAnI0M1OEYzMicpO1xuICAgIHBpbGxhckdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJyNGNkQ0N0EnKTtcbiAgICBwaWxsYXJHcmFkLmFkZENvbG9yU3RvcCgxLCAnI0IzN0EyNCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBwaWxsYXJHcmFkO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHBpbGxhclcgKiAwLjUsIHBpdm90WSwgcGlsbGFyVywgYmFzZVkgLSBwaXZvdFkgLSBiYXNlSCAqIDAuNDUpO1xuICAgIGN0eC5zdHJva2VSZWN0KGN4IC0gcGlsbGFyVyAqIDAuNSwgcGl2b3RZLCBwaWxsYXJXLCBiYXNlWSAtIHBpdm90WSAtIGJhc2VIICogMC40NSk7XG5cbiAgICAvLyBUaWx0aW5nIGJlYW0gZW5kcG9pbnRzXG4gICAgY29uc3QgY29zID0gTWF0aC5jb3ModGhpcy5iZWFtQW5nbGUpO1xuICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKHRoaXMuYmVhbUFuZ2xlKTtcbiAgICBjb25zdCBseCA9IGN4IC0gYmVhbUhhbGYgKiBjb3M7XG4gICAgY29uc3QgbHkgPSBwaXZvdFkgLSBiZWFtSGFsZiAqIHNpbjtcbiAgICBjb25zdCByeCA9IGN4ICsgYmVhbUhhbGYgKiBjb3M7XG4gICAgY29uc3QgcnkgPSBwaXZvdFkgKyBiZWFtSGFsZiAqIHNpbjtcblxuICAgIC8vIEJlYW0gYmFyXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzRDI3MTknO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0hlcm8gPyA3IDogNTtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obHgsIGx5KTtcbiAgICBjdHgubGluZVRvKHJ4LCByeSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNFOEIzNDcnO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0hlcm8gPyA0IDogMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhseCwgbHkpO1xuICAgIGN0eC5saW5lVG8ocngsIHJ5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBIYW5naW5nIHBhbnNcbiAgICBjb25zdCBkcm9wID0gc2l6ZSAqIDAuMjQ7XG4gICAgY29uc3QgcGFuVyA9IHNpemUgKiAwLjI0O1xuICAgIHRoaXMuZHJhd1BhbihjdHgsIGx4LCBseSwgZHJvcCwgcGFuVywgJyM0RjhBN0InLCBpc0hlcm8pOyAvLyBMZWZ0OiBQc3ljaG9sb2dpY2FsIFNhZmV0eSAoU2FnZSBUZWFsKVxuICAgIHRoaXMuZHJhd1BhbihjdHgsIHJ4LCByeSwgZHJvcCwgcGFuVywgJyNERjhCMzYnLCBpc0hlcm8pOyAvLyBSaWdodDogUHJvamVjdCBRdWFsaXR5IChBbWJlciBHb2xkKVxuXG4gICAgLy8gRnVsY3J1bSBwaXZvdCBzdGFyIGpld2VsXG4gICAgY29uc3QgamV3ZWxSID0gTWF0aC5tYXgoNiwgc2l6ZSAqIDAuMDY4KTtcbiAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5oYXJtb255R2xvdyA+IDAuMzUgPyAnI0ZGRTA4MicgOiAnI0Y0QzE1Mic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzRDI3MTknO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0hlcm8gPyAyIDogMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBwaXZvdFksIGpld2VsUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBheDogbnVtYmVyLFxuICAgIGF5OiBudW1iZXIsXG4gICAgZHJvcDogbnVtYmVyLFxuICAgIHBhblc6IG51bWJlcixcbiAgICBhY2NlbnQ6IHN0cmluZyxcbiAgICBpc0hlcm86IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB5ID0gYXkgKyBkcm9wO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDYxLCAzOSwgMjUsIDAuNzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gaXNIZXJvID8gMS41IDogMS4xO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGF4LCBheSk7XG4gICAgY3R4LmxpbmVUbyhheCAtIHBhblcgKiAwLjQyLCBweSk7XG4gICAgY3R4Lm1vdmVUbyhheCwgYXkpO1xuICAgIGN0eC5saW5lVG8oYXggKyBwYW5XICogMC40MiwgcHkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzRDI3MTknO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0hlcm8gPyAxLjggOiAxLjM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoYXgsIHB5LCBwYW5XICogMC40NSwgMCwgTWF0aC5QSSwgZmFsc2UpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPSAnc2VsZWN0JyB8ICdnb29kJyB8ICd3YXJuJyB8ICdwb3B1cCcgfCAnc3RlcCcgfCAndHJvcGh5JztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZmVlZGJhY2tfZnVsY3J1bV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3N0dWRpby5tcDMnLFxuICAgICAgc2VsZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9zZWxlY3Qud2F2JyxcbiAgICAgIGdvb2Q6ICdhc3NldHMvYXVkaW8vc2Z4X2dvb2Qud2F2JyxcbiAgICAgIHdhcm46ICdhc3NldHMvYXVkaW8vc2Z4X3dhcm4ud2F2JyxcbiAgICAgIHBvcHVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3B1cC53YXYnLFxuICAgICAgc3RlcDogJ2Fzc2V0cy9hdWRpby9zZnhfc3RlcC53YXYnLFxuICAgICAgdHJvcGh5OiAnYXNzZXRzL2F1ZGlvL3NmeF90cm9waHkud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXkpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRJZCxcbiAgQ29uY2VwdFBvcHVwRGF0YSxcbiAgR2xvc3NhcnlFbnRyeSxcbiAgTGV2ZWxEYXRhLFxuICBUdXRvcmlhbFRyeUNhcmQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAnc2JpJyxcbiAgICB0ZXJtOiAnU0JJIE1vZGVsIChTaXR1YXRpb25cdTIwMTNCZWhhdmlvclx1MjAxM0ltcGFjdCknLFxuICAgIHNob3J0VGFnOiAnMy1TdGVwIEZlZWRiYWNrJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgY2xlYXIsIGJsYW1lLWZyZWUgd2F5IHRvIHNoYXJlIGZlZWRiYWNrIGluIDMgcGFydHM6IFdoZW4vV2hlcmUgaXQgaGFwcGVuZWQgKFNpdHVhdGlvbiksIFdoYXQgeW91IG9ic2VydmVkIChCZWhhdmlvciksIGFuZCBIb3cgaXQgYWZmZWN0ZWQgdGhlIHRlYW0gb3IgcHJvamVjdCAoSW1wYWN0KS4nLFxuICAgIGV4YW1wbGU6XG4gICAgICAnXCJJbiB0b2RheVxcJ3Mgcm9ib3RpY3MgY2hlY2staW4gKFMpLCB0aGUgc2Vuc29yIHRlc3Qgd2FzblxcJ3QgcnVuIHlldCAoQiksIHNvIHdlIGRvblxcJ3Qga25vdyBpZiB0aGUgYm90IHdpbGwgc3RvcCBiZWZvcmUgRnJpZGF5XFwncyBkZW1vIChJKS5cIicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BzeWNoX3NhZmV0eScsXG4gICAgdGVybTogJ1BzeWNob2xvZ2ljYWwgU2FmZXR5JyxcbiAgICBzaG9ydFRhZzogJ1RydXN0IEdhdWdlJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0ZlZWxpbmcgc2FmZSB0byBzcGVhayB1cCwgYWRtaXQgbWlzdGFrZXMsIGFuZCBhc2sgZm9yIGhlbHAgb24gYSB0ZWFtIHdpdGhvdXQgd29ycnlpbmcgYWJvdXQgYmVpbmcgZW1iYXJyYXNzZWQgb3IgYmxhbWVkLicsXG4gICAgZXhhbXBsZTpcbiAgICAgICdXaGVuIHRlYW1tYXRlcyBmZWVsIHNhZmUsIHRoZXkgc2hhcmUgYmxvY2tlcnMgZWFybHkgaW5zdGVhZCBvZiBoaWRpbmcgdGhlbS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwcm9qZWN0X3F1YWxpdHknLFxuICAgIHRlcm06ICdQcm9qZWN0IFF1YWxpdHknLFxuICAgIHNob3J0VGFnOiAnQ2xhcml0eSBHYXVnZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdIb3cgY2xlYXIsIGNvbXBsZXRlLCBhbmQgZGVwZW5kYWJsZSB5b3VyIHRlYW1cXCdzIHNoYXJlZCB3b3JrIGlzIFx1MjAxNCBmcm9tIHJvYm90IGNvZGUgYW5kIHNjaWVuY2Ugc2xpZGVzIHRvIGV2ZW50IHBvc3RlcnMuJyxcbiAgICBleGFtcGxlOlxuICAgICAgJ0hvbmVzdCwgc3BlY2lmaWMgZmVlZGJhY2sgaGVscHMgdGVhbXMgZml4IHJlYWwgcHJvYmxlbXMgZmFzdCBzbyB0aGUgZmluYWwgcHJvamVjdCBzaGluZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3Blbl9lbmRlZCcsXG4gICAgdGVybTogJ09wZW4tRW5kZWQgUXVlc3Rpb24nLFxuICAgIHNob3J0VGFnOiAnQ29hY2hpbmcgVG9vbCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIGN1cmlvdXMgcXVlc3Rpb24gc3RhcnRpbmcgd2l0aCBcIldoYXQuLi5cIiBvciBcIkhvdy4uLlwiIHRoYXQgaW52aXRlcyB5b3VyIHRlYW1tYXRlIHRvIHRoaW5rIGFuZCBjby1jcmVhdGUgYSBzb2x1dGlvbiwgaW5zdGVhZCBvZiBhIFwiWWVzL05vXCIgb3IgYmxhbWluZyBcIldoeSBkaWQgeW91Li4uP1wiIHF1ZXN0aW9uLicsXG4gICAgZXhhbXBsZTpcbiAgICAgICdcIldoYXQgc3VwcG9ydCB3b3VsZCBtYWtlIGl0IGVhc2llc3QgdG8gdGVzdCB0aGUgc2Vuc29yIHRvZ2V0aGVyIGJlZm9yZSB0b21vcnJvdz9cIicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmVfY2hhbGxlbmdlJyxcbiAgICB0ZXJtOiAnQ2FyZSBQZXJzb25hbGx5ICsgQ2hhbGxlbmdlIERpcmVjdGx5JyxcbiAgICBzaG9ydFRhZzogJ1RoZSBCYWxhbmNlIFBvaW50JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RoZSBzd2VldCBzcG90IG9mIGhpZ2gtdHJ1c3QgbGVhZGVyc2hpcDogc2hvd2luZyB5b3UgZ2VudWluZWx5IGNhcmUgYWJvdXQgeW91ciB0ZWFtbWF0ZSBhcyBhIHBlcnNvbiB3aGlsZSBzdGlsbCBiZWluZyBob25lc3QgYW5kIGNsZWFyIGFib3V0IHRoZSB3b3JrLicsXG4gICAgZXhhbXBsZTpcbiAgICAgICdCb3RoIFBzeWNob2xvZ2ljYWwgU2FmZXR5IGFuZCBQcm9qZWN0IFF1YWxpdHkgcmlzZSB0b2dldGhlciB3aGVuIHlvdSBzdGF5IG9uIHRoZSBmdWxjcnVtIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BvbGl0ZV9zaWxlbmNlJyxcbiAgICB0ZXJtOiAnUG9saXRlIFNpbGVuY2UnLFxuICAgIHNob3J0VGFnOiAnVG9vIFZhZ3VlJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1N0YXlpbmcgcXVpZXQgb3Igc2F5aW5nIFwiTm8gd29ycmllcywgaXRcXCdzIGZpbmUhXCIgdG8gYXZvaWQgYW4gYXdrd2FyZCBtb21lbnQuIEl0IGZlZWxzIG5pY2UgZm9yIGEgc2Vjb25kLCBidXQgbGVhdmVzIHByb2JsZW1zIHVuZml4ZWQgYW5kIHRlYW1tYXRlcyBndWVzc2luZy4nLFxuICAgIGV4YW1wbGU6XG4gICAgICAnU2F5aW5nIFwiRG9uXFwndCBzdHJlc3MgYWJvdXQgdGhlIHNsaWRlcyFcIiB3aGVuIHRoZSBwcmVzZW50YXRpb24gaXMgZHVlIHRvbW9ycm93IG1vcm5pbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGFyc2hfYXR0YWNrJyxcbiAgICB0ZXJtOiAnSGFyc2ggQXR0YWNrJyxcbiAgICBzaG9ydFRhZzogJ1RvbyBCbGFtaW5nJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0p1ZGdpbmcgc29tZW9uZVxcJ3MgcGVyc29uYWxpdHkgb3IgYmxhbWluZyB0aGVtIChcIllvdVxcJ3JlIGFsd2F5cyBjYXJlbGVzcyFcIikuIEl0IGh1cnRzIFBzeWNob2xvZ2ljYWwgU2FmZXR5IGFuZCBtYWtlcyBwZW9wbGUgZGVmZW5zaXZlIGluc3RlYWQgb2YgaGVscGZ1bC4nLFxuICAgIGV4YW1wbGU6XG4gICAgICAnU2F5aW5nIFwiWW91IG5ldmVyIHB1bGwgeW91ciB3ZWlnaHRcIiBpbnN0ZWFkIG9mIGRlc2NyaWJpbmcgb25lIHNwZWNpZmljIHRhc2suJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdFBvcHVwRGF0YT4gPSB7XG4gIGZ1bGNydW1faW50cm86IHtcbiAgICBpZDogJ2Z1bGNydW1faW50cm8nLFxuICAgIGJhZGdlOiAnQ29yZSBQcmluY2lwbGUnLFxuICAgIHRpdGxlOiAnQmFsYW5jZSBDYXJlICsgQ2xhcml0eSBvbiB0aGUgRnVsY3J1bScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdHcmVhdCB0ZWFtIGxlYWRlcnMga2VlcCB0d28gdGhpbmdzIGluIGJhbGFuY2U6IFBzeWNob2xvZ2ljYWwgU2FmZXR5IChmZWVsaW5nIHJlc3BlY3RlZCBhbmQgc2FmZSkgYW5kIFByb2plY3QgUXVhbGl0eSAoZG9pbmcgZ3JlYXQgd29yayB0b2dldGhlcikuJyxcbiAgICBidWxsZXRzOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnSGFyc2ggQXR0YWNrJyxcbiAgICAgICAgdGV4dDogJ1B1c2hlcyBoYXJkIHdpdGhvdXQgY2FyZSBcdTIwMTQgaHVydHMgdHJ1c3QgYW5kIG1ha2VzIHRlYW1tYXRlcyBzaHV0IGRvd24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnUG9saXRlIFNpbGVuY2UnLFxuICAgICAgICB0ZXh0OiAnU3RheXMgdmFndWUgdG8gYXZvaWQgYXdrd2FyZG5lc3MgXHUyMDE0IGZlZWxzIHBvbGl0ZSwgYnV0IGxldHMgbWlzdGFrZXMgc2xpZGUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQmFsYW5jZWQgRmVlZGJhY2snLFxuICAgICAgICB0ZXh0OiAnQ2FyZXMgcGVyc29uYWxseSBBTkQgY2hhbGxlbmdlcyBkaXJlY3RseSBcdTIwMTQgYm90aCBnYXVnZXMgcmlzZSB0b2dldGhlciEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJ1dHRvbkxhYmVsOiAnR290IEl0IFx1MjAxNCBMZXRcXCdzIFByYWN0aWNlIScsXG4gIH0sXG4gIHNiaV9tb2RlbDoge1xuICAgIGlkOiAnc2JpX21vZGVsJyxcbiAgICBiYWRnZTogJ05ldyBUb29sIFVubG9ja2VkJyxcbiAgICB0aXRsZTogJ01lZXQgdGhlIFNCSSBGZWVkYmFjayBNb2RlbCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdJbnN0ZWFkIG9mIGd1ZXNzaW5nIG9yIGJsYW1pbmcsIGJ1aWxkIHlvdXIgZmVlZGJhY2sgaW4gMyBzaW1wbGUsIHBsYWluLWxhbmd1YWdlIHN0ZXBzOicsXG4gICAgYnVsbGV0czogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ1MgXHUyMDE0IFNpdHVhdGlvbicsXG4gICAgICAgIHRleHQ6ICdOYW1lIHRoZSBleGFjdCB0aW1lIGFuZCBwbGFjZSAoZS5nLiBcIkF0IHllc3RlcmRheVxcJ3Mgcm9ib3RpY3MgYnVpbGQuLi5cIikuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQiBcdTIwMTQgQmVoYXZpb3InLFxuICAgICAgICB0ZXh0OiAnRGVzY3JpYmUgb25seSB3aGF0IHlvdSBzYXcgb3IgaGVhcmQgXHUyMDE0IGZhY3RzLCBuZXZlciBsYWJlbHMgb3IgaW5zdWx0cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdJIFx1MjAxNCBJbXBhY3QnLFxuICAgICAgICB0ZXh0OiAnU2hhcmUgaG93IGl0IGFmZmVjdGVkIHRoZSB0ZWFtIG9yIHByb2plY3Qgc28gZXZlcnlvbmUgc2VlcyB3aHkgaXQgbWF0dGVycy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJ1dHRvbkxhYmVsOiAnU3RhcnQgTGV2ZWwgMScsXG4gIH0sXG4gIG9wZW5fZW5kZWQ6IHtcbiAgICBpZDogJ29wZW5fZW5kZWQnLFxuICAgIGJhZGdlOiAnV29ya2Zsb3cgJiBDb2FjaGluZycsXG4gICAgdGl0bGU6ICdPcGVuLUVuZGVkIFF1ZXN0aW9ucyBpbiBTaGFyZWQgRG9jcycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdJbiByZWFsIHNjaG9vbCBhbmQgc3R1ZGlvIHByb2plY3RzLCBmZWVkYmFjayBvZnRlbiBzdGFydHMgaW5zaWRlIGEgc2hhcmVkIGRvYyBjb21tZW50LiBQYWlyIGNsZWFyIFNCSSBmYWN0cyB3aXRoIGFuIE9wZW4tRW5kZWQgUXVlc3Rpb24gc28geW91ciB0ZWFtbWF0ZSBoZWxwcyBidWlsZCB0aGUgZml4LicsXG4gICAgYnVsbGV0czogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ0F2b2lkIFwiV2h5IGRpZG5cXCd0IHlvdS4uLj9cIicsXG4gICAgICAgIHRleHQ6ICdcIldoeVwiIHF1ZXN0aW9ucyBjYW4gc291bmQgbGlrZSBhbiBpbnRlcnJvZ2F0aW9uIGFuZCB0cmlnZ2VyIGRlZmVuc2l2ZW5lc3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQXNrIFwiV2hhdC4uLlwiIG9yIFwiSG93Li4uXCInLFxuICAgICAgICB0ZXh0OiAnRXhhbXBsZTogXCJIb3cgY2FuIHdlIHNwbGl0IHRoZSBmaW5hbCBjaGFydHMgc28gaXQgZmVlbHMgZG9hYmxlIHRvbmlnaHQ/XCInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdTaGFyZWQgRG9jIFdvcmtmbG93JyxcbiAgICAgICAgdGV4dDogJ1dhdGNoIHRoZSBsaXZlIFNoYXJlZCBEb2MgQ29tbWVudCBjYXJkIHVwZGF0ZSBhcyB5b3VyIGZlZWRiYWNrIHR1cm5zIHRlbnNpb24gaW50byBhIGNsZWFyIGFjdGlvbiBwbGFuIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgYnV0dG9uTGFiZWw6ICdTdGFydCBMZXZlbCAyJyxcbiAgfSxcbiAgbWVkaWF0aW9uOiB7XG4gICAgaWQ6ICdtZWRpYXRpb24nLFxuICAgIGJhZGdlOiAnQWR2YW5jZWQgTGVhZGVyc2hpcCcsXG4gICAgdGl0bGU6ICdNZWRpYXRpbmcgYSBDcmVhdGl2ZSBEaXNhZ3JlZW1lbnQnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2hlbiB0d28gdGVhbW1hdGVzIGNsYXNoIG92ZXIgY3JlYXRpdmUgaWRlYXMsIGEgaGlnaC10cnVzdCBsZWFkZXIgZG9lc25cXCd0IHBpY2sgYSBmYXZvcml0ZS4gWW91IHVzZSBuZXV0cmFsIFNCSSArIGJyaWRnaW5nIHF1ZXN0aW9ucyB0byBoZWxwIHRoZW0gYWxpZ24gb24gYSBzaGFyZWQgZ29hbC4nLFxuICAgIGJ1bGxldHM6IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdTdGF5IE5ldXRyYWwnLFxuICAgICAgICB0ZXh0OiAnRGVzY3JpYmUgd2hhdCBoYXBwZW5lZCBpbiB0aGUgbWVldGluZyB3aXRob3V0IGJsYW1pbmcgZWl0aGVyIHRlYW1tYXRlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ05hbWUgdGhlIFNoYXJlZCBHb2FsJyxcbiAgICAgICAgdGV4dDogJ1JlbWluZCBldmVyeW9uZSB3aGF0IHRoZSB3aG9sZSB0ZWFtIHdhbnRzIHRvIGFjaGlldmUgdG9nZXRoZXIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnVGVhbSBSZXRybyBOb3RlJyxcbiAgICAgICAgdGV4dDogJ0NhcHR1cmUgdGhlIGZpbmFsIGFncmVlbWVudCBvbiB0aGUgbGl2ZSBUZWFtIFJldHJvIGJvYXJkIHNvIGJvdGggdm9pY2VzIGFyZSBob25vcmVkLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgYnV0dG9uTGFiZWw6ICdTdGFydCBMZXZlbCAzJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9UUllfQ0FSRFM6IFR1dG9yaWFsVHJ5Q2FyZFtdID0gW1xuICB7XG4gICAgaWQ6ICd0dXRfaGFyc2gnLFxuICAgIGxhYmVsOiAnSGFyc2ggQXR0YWNrJyxcbiAgICBxdW90ZTogJ1wiTWF5YSwgeW91XFwncmUgc28gZGlzb3JnYW5pemVkIFx1MjAxNCB5b3UgYWx3YXlzIGZvcmdldCB0byB0ZXN0IHlvdXIgY29kZSFcIicsXG4gICAgdG9uZTogJ2hhcnNoJyxcbiAgICBzYWZldHk6IDIyLFxuICAgIHF1YWxpdHk6IDU0LFxuICAgIG1heWFFeHByZXNzaW9uOiAwLFxuICAgIHJlc3VsdFRpdGxlOiAnU2NhbGUgVGlsdHMgSGFyZCBcdTIwMTQgVHJ1c3QgRHJvcHMhJyxcbiAgICByZXN1bHRUZXh0OlxuICAgICAgJ0xhYmVsaW5nIE1heWEgYXMgXCJkaXNvcmdhbml6ZWRcIiBtYWtlcyBoZXIgZmVlbCBhdHRhY2tlZC4gUHN5Y2hvbG9naWNhbCBTYWZldHkgY3Jhc2hlcywgc28gc2hlIHNodXRzIGRvd24gaW5zdGVhZCBvZiBmaXhpbmcgdGhlIGJ1Zy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfdmFndWUnLFxuICAgIGxhYmVsOiAnUG9saXRlIFNpbGVuY2UnLFxuICAgIHF1b3RlOiAnXCJPaCwgZG9uXFwndCB3b3JyeSBhYm91dCB0aGUgcm9ib3Qgc2Vuc29yIGF0IGFsbCwgSVxcJ20gc3VyZSBpdFxcJ2xsIGJlIGZpbmUhXCInLFxuICAgIHRvbmU6ICd2YWd1ZScsXG4gICAgc2FmZXR5OiA2NCxcbiAgICBxdWFsaXR5OiAyNixcbiAgICBtYXlhRXhwcmVzc2lvbjogMSxcbiAgICByZXN1bHRUaXRsZTogJ1NjYWxlIFRpbHRzIExlZnQgXHUyMDE0IFF1YWxpdHkgRHJvcHMhJyxcbiAgICByZXN1bHRUZXh0OlxuICAgICAgJ0hpZGluZyB0aGUgcHJvYmxlbSBhdm9pZHMgYXdrd2FyZG5lc3MgcmlnaHQgbm93LCBidXQgdGhlIHJvYm90IG1pZ2h0IGZhaWwgYXQgRnJpZGF5XFwncyBkZW1vIFx1MjAxNCBhbmQgTWF5YSBuZXZlciBsZWFybnMgd2hhdCB3YXMgbmVlZGVkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF9iYWxhbmNlZCcsXG4gICAgbGFiZWw6ICdCYWxhbmNlZCBTQkkgKyBRdWVzdGlvbicsXG4gICAgcXVvdGU6XG4gICAgICAnXCJJbiB0b2RheVxcJ3MgbGFiIChTKSwgdGhlIGRpc3RhbmNlIHNlbnNvciB3YXNuXFwndCB0ZXN0ZWQgeWV0IChCKSwgc28gd2VcXCdyZSB1bnN1cmUgaWYgdGhlIGJvdCBzdG9wcyBvbiB0aW1lIChJKS4gV2hhdCB3b3VsZCBoZWxwIHVzIHRlc3QgaXQgdG9nZXRoZXI/XCInLFxuICAgIHRvbmU6ICdiYWxhbmNlZCcsXG4gICAgc2FmZXR5OiA4NixcbiAgICBxdWFsaXR5OiA4NixcbiAgICBtYXlhRXhwcmVzc2lvbjogMixcbiAgICByZXN1bHRUaXRsZTogJ1BlcmZlY3QgRnVsY3J1bSBCYWxhbmNlIScsXG4gICAgcmVzdWx0VGV4dDpcbiAgICAgICdZb3UgY2FyZWQgcGVyc29uYWxseSBBTkQgY2hhbGxlbmdlZCBkaXJlY3RseSEgQm90aCBQc3ljaG9sb2dpY2FsIFNhZmV0eSBhbmQgUHJvamVjdCBRdWFsaXR5IHJpc2UgdG9nZXRoZXIsIGFuZCBNYXlhIGZlZWxzIHJlYWR5IHRvIHRlYW0gdXAuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGF0YVtdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgY29kZTogJ0xFVkVMIDEnLFxuICAgIHRpdGxlOiAnUm9ib3RpY3MgQ2x1YiBDaGVjay1JbicsXG4gICAgc2V0dGluZzogJ0FmdGVyLVNjaG9vbCBSb2JvdGljcyBMYWIgXHUyMDIyIDIgRGF5cyBCZWZvcmUgRGVtbycsXG4gICAgc2tpbGxGb2N1czogJ1NCSSBNb2RlbCBCYXNpY3MgKyBUZWFtIFN0YW5kdXAgQm9hcmQnLFxuICAgIGNvbmNlcHRQb3B1cElkOiAnc2JpX21vZGVsJyxcbiAgICBzdGFydFNhZmV0eTogNDgsXG4gICAgc3RhcnRRdWFsaXR5OiA0NixcbiAgICB3b3JrZmxvdzoge1xuICAgICAgdG9vbFR5cGU6ICdzdGFuZHVwX2JvYXJkJyxcbiAgICAgIHRpdGxlOiAnUm9ib3RpY3MgU3RhbmR1cCBCb2FyZCcsXG4gICAgICBzdWJ0aXRsZTogJ1NwcmludDogUmVnaW9uYWwgRGVtbyBCb3QnLFxuICAgICAgaXRlbXM6IFtcbiAgICAgICAgeyBsYWJlbDogJ0NoYXNzaXMgQXNzZW1ibHknLCBzdGF0dXM6ICdEb25lJywgdG9uZTogJ2dvb2QnIH0sXG4gICAgICAgIHsgbGFiZWw6ICdTZW5zb3IgU3RvcCBUZXN0IChNYXlhKScsIHN0YXR1czogJ0Jsb2NrZWQgLyBVbmNoZWNrZWQnLCB0b25lOiAnd2FybicgfSxcbiAgICAgICAgeyBsYWJlbDogJ0RlbW8gUnVuLVRocm91Z2gnLCBzdGF0dXM6ICdXYWl0aW5nJywgdG9uZTogJ25ldXRyYWwnIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgdHJvcGh5VGl0bGU6ICdTQkkgQnVpbGRlciBUcm9waHknLFxuICAgIHRyb3BoeVRha2Vhd2F5OlxuICAgICAgJ1lvdSB0cmFuc2Zvcm1lZCBhIHRlbnNlIGNoZWNrLWluIGludG8gYSBjcmlzcCBTaXR1YXRpb25cdTIwMTNCZWhhdmlvclx1MjAxM0ltcGFjdCBzdGF0ZW1lbnQgYW5kIGludml0ZWQgTWF5YSB0byBjby1jcmVhdGUgdGhlIGZpeCEnLFxuICAgIHJvdW5kczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2wxX3IxJyxcbiAgICAgICAgc3RlcEJhZGdlOiAnU3RlcCAxIG9mIDMgXHUyMDIyIFNpdHVhdGlvbiAmIEJlaGF2aW9yJyxcbiAgICAgICAgcHJvbXB0VGl0bGU6ICdUcmFuc2Zvcm0gdGhpcyB2YWd1ZS9oYXJzaCBkcmFmdCBpbnRvIGNsZWFyIGZhY3RzIChTICsgQik6JyxcbiAgICAgICAgdmFndWVEcmFmdExhYmVsOiAnUm91Z2ggRmlyc3QgVGhvdWdodCcsXG4gICAgICAgIHZhZ3VlRHJhZnRUZXh0OiAnXCJZb3VcXCd2ZSBiZWVuIHNsYWNraW5nIG9uIHRoZSByb2JvdCBzZW5zb3IgYWxsIHdlZWsuXCInLFxuICAgICAgICBzcGVha2VyOiAnbWF5YScsXG4gICAgICAgIHNwZWFrZXJOYW1lOiAnTWF5YScsXG4gICAgICAgIHNwZWFrZXJSb2xlOiAnUm9ib3RpY3MgUHJvZ3JhbW1lcicsXG4gICAgICAgIHNwZWFrZXJMaW5lOlxuICAgICAgICAgICdcIkhleS4uLiBJIGtub3cgSSBnb3QgcXVpZXQgaW4gc3RhbmR1cC4gVGhlIHNlbnNvciBjb2RlIHdhcyBhY3Rpbmcgd2VpcmQsIHNvIEkganVzdCBtb3ZlZCBvbiB0byBzb21ldGhpbmcgZWxzZS5cIicsXG4gICAgICAgIGluaXRpYWxFeHByZXNzaW9uOiAwLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsMV9yMV9iYWxhbmNlZCcsXG4gICAgICAgICAgICB0ZXh0OiAnXCJEdXJpbmcgdG9kYXlcXCdzIHN0YW5kdXAgY2hlY2staW4gKFMpLCBJIG5vdGljZWQgdGhlIHNlbnNvciBzdG9wIHRlc3Qgc3RheWVkIHVuY2hlY2tlZCBvbiBvdXIgYm9hcmQgKEIpLlwiJyxcbiAgICAgICAgICAgIHRvbmU6ICdiYWxhbmNlZCcsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnQ2xlYXIgU2l0dWF0aW9uICsgQmVoYXZpb3InLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IDE4LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAxOCxcbiAgICAgICAgICAgIHRlYW1tYXRlUmVwbHk6XG4gICAgICAgICAgICAgICdcIlllYWgsIHRoYXRcXCdzIGZhaXIuIFNlZWluZyBpdCBvbiB0aGUgYm9hcmQgbGlrZSB0aGF0IG1ha2VzIHNlbnNlIFx1MjAxNCBJIGRpZG5cXCd0IHJlYWxpemUgaXQgd2FzIGhvbGRpbmcgdGhpbmdzIHVwLlwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMSxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnR3JlYXQhIFlvdSBuYW1lZCB0aGUgZXhhY3QgbW9tZW50IChTaXR1YXRpb24pIGFuZCB3aGF0IHlvdSBvYnNlcnZlZCAoQmVoYXZpb3IpIHdpdGggemVybyBibGFtZS4nLFxuICAgICAgICAgICAgc2JpU25pcHBldDoge1xuICAgICAgICAgICAgICBwYXJ0OiAnUycsXG4gICAgICAgICAgICAgIHRleHQ6ICdJbiB0b2RheVxcJ3Mgc3RhbmR1cCwgdGhlIHNlbnNvciBzdG9wIHRlc3Qgc3RheWVkIHVuY2hlY2tlZCBvbiB0aGUgYm9hcmQuJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB3b3JrZmxvd1BhdGNoOiBbXG4gICAgICAgICAgICAgIHsgbGFiZWw6ICdDaGFzc2lzIEFzc2VtYmx5Jywgc3RhdHVzOiAnRG9uZScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgICB7IGxhYmVsOiAnU2Vuc29yIFN0b3AgVGVzdCAoTWF5YSknLCBzdGF0dXM6ICdSZXZpZXdpbmcgVG9nZXRoZXInLCB0b25lOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgICAgICAgeyBsYWJlbDogJ0RlbW8gUnVuLVRocm91Z2gnLCBzdGF0dXM6ICdXYWl0aW5nJywgdG9uZTogJ25ldXRyYWwnIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsMV9yMV9oYXJzaCcsXG4gICAgICAgICAgICB0ZXh0OiAnXCJZb3UgYWx3YXlzIGJhaWwgd2hlbmV2ZXIgdGhlIGNvZGUgZ2V0cyBoYXJkLCBNYXlhLiBUaGF0XFwncyBub3QgYmVpbmcgYSB0ZWFtIHBsYXllci5cIicsXG4gICAgICAgICAgICB0b25lOiAnaGFyc2gnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ0hhcnNoIEF0dGFjaycsXG4gICAgICAgICAgICBzYWZldHlEZWx0YTogLTE2LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiA0LFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiSVxcJ20gbm90IGJhaWxpbmchIEkgc3RheWVkIGxhdGUgeWVzdGVyZGF5IGZpeGluZyB0aGUgd2hlZWwgbW90b3IuIE5ldmVyIG1pbmQsIElcXCdsbCBqdXN0IHdvcmsgYWxvbmUuXCInLFxuICAgICAgICAgICAgdGVhbW1hdGVFeHByZXNzaW9uOiAwLFxuICAgICAgICAgICAgY29hY2hUaXA6XG4gICAgICAgICAgICAgICdXb3JkcyBsaWtlIFwiYWx3YXlzXCIgYXR0YWNrIGNoYXJhY3RlciBpbnN0ZWFkIG9mIG5hbWluZyBvbmUgc3BlY2lmaWMgYmVoYXZpb3IuIFRyeSBmb2N1c2luZyBvbiB0aGUgZXhhY3QgZmFjdCEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsMV9yMV92YWd1ZScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJObyB3b3JyaWVzIGF0IGFsbCEgQ29kaW5nIGlzIHRyaWNreSwganVzdCBnZXQgdG8gaXQgd2hlbmV2ZXIgeW91IGZlZWwgbGlrZSBpdC5cIicsXG4gICAgICAgICAgICB0b25lOiAndmFndWUnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ1BvbGl0ZSBTaWxlbmNlJyxcbiAgICAgICAgICAgIHNhZmV0eURlbHRhOiA0LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAtMTQsXG4gICAgICAgICAgICB0ZWFtbWF0ZVJlcGx5OlxuICAgICAgICAgICAgICAnXCJPaCwgb2theSEgSSBndWVzcyBpdFxcJ3Mgbm90IHVyZ2VudCB0aGVuIFx1MjAxNCBJXFwnbGwgbG9vayBhdCBpdCBuZXh0IHdlZWsuXCInLFxuICAgICAgICAgICAgdGVhbW1hdGVFeHByZXNzaW9uOiAxLFxuICAgICAgICAgICAgY29hY2hUaXA6XG4gICAgICAgICAgICAgICdQb2xpdGUgc2lsZW5jZSBmZWVscyBmcmllbmRseSwgYnV0IGxlYXZlcyBNYXlhIHRoaW5raW5nIHRoZSB0ZXN0IGlzblxcJ3QgdXJnZW50IGJlZm9yZSBGcmlkYXlcXCdzIGRlbW8uJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMV9yMicsXG4gICAgICAgIHN0ZXBCYWRnZTogJ1N0ZXAgMiBvZiAzIFx1MjAyMiBJbXBhY3QnLFxuICAgICAgICBwcm9tcHRUaXRsZTogJ0V4cGxhaW4gdGhlIEltcGFjdCAoSSkgY2xlYXJseSBzbyBNYXlhIHNlZXMgd2h5IGl0IG1hdHRlcnM6JyxcbiAgICAgICAgdmFndWVEcmFmdExhYmVsOiAnUm91Z2ggRmlyc3QgVGhvdWdodCcsXG4gICAgICAgIHZhZ3VlRHJhZnRUZXh0OiAnXCJJdFxcJ3MgZ29pbmcgdG8gcnVpbiBldmVyeXRoaW5nIGZvciBhbGwgb2YgdXMuXCInLFxuICAgICAgICBzcGVha2VyOiAnbWF5YScsXG4gICAgICAgIHNwZWFrZXJOYW1lOiAnTWF5YScsXG4gICAgICAgIHNwZWFrZXJSb2xlOiAnUm9ib3RpY3MgUHJvZ3JhbW1lcicsXG4gICAgICAgIHNwZWFrZXJMaW5lOlxuICAgICAgICAgICdcIkkgZmlndXJlZCB0aGUgZHJpdmUgdGVhbSBjb3VsZCBzdGlsbCBwcmFjdGljZSB0dXJucyBldmVuIHdpdGhvdXQgdGhlIGRpc3RhbmNlIHNlbnNvciB0ZXN0ZWQsIHJpZ2h0P1wiJyxcbiAgICAgICAgaW5pdGlhbEV4cHJlc3Npb246IDEsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wxX3IyX3ZhZ3VlJyxcbiAgICAgICAgICAgIHRleHQ6ICdcIlllYWgsIG1heWJlISBMZXRcXCdzIGp1c3QgaG9wZSB0aGUgYm90IGRvZXNuXFwndCBidW1wIGFueXRoaW5nIG9uIEZyaWRheS5cIicsXG4gICAgICAgICAgICB0b25lOiAndmFndWUnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ1BvbGl0ZSBTaWxlbmNlJyxcbiAgICAgICAgICAgIHNhZmV0eURlbHRhOiAyLFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAtMTQsXG4gICAgICAgICAgICB0ZWFtbWF0ZVJlcGx5OlxuICAgICAgICAgICAgICAnXCJDb29sLCBmaW5nZXJzIGNyb3NzZWQgdGhlbiFcIicsXG4gICAgICAgICAgICB0ZWFtbWF0ZUV4cHJlc3Npb246IDEsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ0hvcGluZyBmb3IgdGhlIGJlc3QgaGlkZXMgdGhlIHJlYWwgaW1wYWN0IG9uIHRoZSB0ZWFtXFwncyBzYWZldHkgYW5kIGRlbW8gc2NvcmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDFfcjJfYmFsYW5jZWQnLFxuICAgICAgICAgICAgdGV4dDogJ1wiV2l0aG91dCB0aGF0IHRlc3QsIHRoZSBkcml2ZSB0ZWFtIGNhblxcJ3QgcHJhY3RpY2Ugc2FmZSBicmFraW5nLCBzbyB3ZSByaXNrIGxvc2luZyBkZW1vIHBvaW50cyBvbiBGcmlkYXkgKEkpLlwiJyxcbiAgICAgICAgICAgIHRvbmU6ICdiYWxhbmNlZCcsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnQ2xlYXIgSW1wYWN0JyxcbiAgICAgICAgICAgIHNhZmV0eURlbHRhOiAxNyxcbiAgICAgICAgICAgIHF1YWxpdHlEZWx0YTogMTgsXG4gICAgICAgICAgICB0ZWFtbWF0ZVJlcGx5OlxuICAgICAgICAgICAgICAnXCJPaCEgSSBkaWRuXFwndCBjb25uZWN0IHRoYXQgdG8gdGhlIGJyYWtpbmcgZHJpbGxzLiBJIGRlZmluaXRlbHkgd2FudCB0aGUgZHJpdmUgdGVhbSB0byBmZWVsIHJlYWR5LlwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMSxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnU3BvdCBvbiEgQ29ubmVjdGluZyB0aGUgYmVoYXZpb3IgdG8gdGhlIHRlYW1cXCdzIHNoYXJlZCBnb2FsIGJ1aWxkcyBjbGFyaXR5IHdpdGhvdXQgbWFraW5nIGl0IHBlcnNvbmFsLicsXG4gICAgICAgICAgICBzYmlTbmlwcGV0OiB7XG4gICAgICAgICAgICAgIHBhcnQ6ICdJJyxcbiAgICAgICAgICAgICAgdGV4dDogJ1dpdGhvdXQgaXQsIHRoZSBkcml2ZSB0ZWFtIGNhblxcJ3QgcHJhY3RpY2Ugc2FmZSBicmFraW5nIGJlZm9yZSBGcmlkYXlcXCdzIGRlbW8uJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB3b3JrZmxvd1BhdGNoOiBbXG4gICAgICAgICAgICAgIHsgbGFiZWw6ICdDaGFzc2lzIEFzc2VtYmx5Jywgc3RhdHVzOiAnRG9uZScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgICB7IGxhYmVsOiAnU2Vuc29yIFN0b3AgVGVzdCAoTWF5YSknLCBzdGF0dXM6ICdQcmlvcml0eSBBZ3JlZWQnLCB0b25lOiAnZ29vZCcgfSxcbiAgICAgICAgICAgICAgeyBsYWJlbDogJ0RlbW8gUnVuLVRocm91Z2gnLCBzdGF0dXM6ICdTY2hlZHVsZWQnLCB0b25lOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wxX3IyX2hhcnNoJyxcbiAgICAgICAgICAgIHRleHQ6ICdcIklmIHdlIGxvc2UgYXQgdGhlIGRlbW8sIGV2ZXJ5b25lIHdpbGwga25vdyBpdCB3YXMgYmVjYXVzZSB5b3VyIHNlbnNvciB3YXNuXFwndCByZWFkeS5cIicsXG4gICAgICAgICAgICB0b25lOiAnaGFyc2gnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ0hhcnNoIEF0dGFjaycsXG4gICAgICAgICAgICBzYWZldHlEZWx0YTogLTE2LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAzLFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiV293LCBva2F5Li4uIEkgZGlkblxcJ3QgcmVhbGl6ZSBJIHdhcyB0aGUgb25seSBwZXJzb24gcmVzcG9uc2libGUgZm9yIHRoZSB3aG9sZSBkZW1vLlwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMCxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnVGhyZWF0ZW5pbmcgYmxhbWUgbWFrZXMgdGVhbW1hdGVzIGFueGlvdXMgaW5zdGVhZCBvZiBmb2N1c2VkIG9uIHNvbHZpbmcgdGhlIHByb2JsZW0gdG9nZXRoZXIuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMV9yMycsXG4gICAgICAgIHN0ZXBCYWRnZTogJ1N0ZXAgMyBvZiAzIFx1MjAyMiBPcGVuLUVuZGVkIFF1ZXN0aW9uJyxcbiAgICAgICAgcHJvbXB0VGl0bGU6ICdBc2sgYW4gT3Blbi1FbmRlZCBRdWVzdGlvbiB0byBoZWxwIE1heWEgZmluZCBoZXIgb3duIHNvbHV0aW9uOicsXG4gICAgICAgIHZhZ3VlRHJhZnRMYWJlbDogJ1JvdWdoIEZpcnN0IFRob3VnaHQnLFxuICAgICAgICB2YWd1ZURyYWZ0VGV4dDogJ1wiSnVzdCBnaXZlIG1lIHRoZSBsYXB0b3AgYW5kIElcXCdsbCBmaXggaXQgbXlzZWxmLlwiJyxcbiAgICAgICAgc3BlYWtlcjogJ21heWEnLFxuICAgICAgICBzcGVha2VyTmFtZTogJ01heWEnLFxuICAgICAgICBzcGVha2VyUm9sZTogJ1JvYm90aWNzIFByb2dyYW1tZXInLFxuICAgICAgICBzcGVha2VyTGluZTpcbiAgICAgICAgICAnXCJJIHJlYWxseSBkbyB3YW50IHRvIGdldCBpdCB3b3JraW5nLCBJIGp1c3Qga2VwdCBnZXR0aW5nIHN0dWNrIG9uIHRoZSBjYWxpYnJhdGlvbiBsb29wLlwiJyxcbiAgICAgICAgaW5pdGlhbEV4cHJlc3Npb246IDEsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wxX3IzX2hhcnNoJyxcbiAgICAgICAgICAgIHRleHQ6ICdcIldoeSBkaWRuXFwndCB5b3UgYXNrIGZvciBoZWxwIHR3byBkYXlzIGFnbyBpbnN0ZWFkIG9mIHNpdHRpbmcgb24gaXQ/XCInLFxuICAgICAgICAgICAgdG9uZTogJ2hhcnNoJyxcbiAgICAgICAgICAgIHN0eWxlTGFiZWw6ICdCbGFtaW5nIFwiV2h5XCIgUXVlc3Rpb24nLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IC0xMixcbiAgICAgICAgICAgIHF1YWxpdHlEZWx0YTogNCxcbiAgICAgICAgICAgIHRlYW1tYXRlUmVwbHk6XG4gICAgICAgICAgICAgICdcIkkgZGlkblxcJ3Qgd2FudCB0byBsb29rIGNsdWVsZXNzIGluIGZyb250IG9mIHRoZSBjbHViLi4uIHNvcnJ5LlwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMCxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnU3RhcnRpbmcgd2l0aCBcIldoeSBkaWRuXFwndCB5b3UuLi5cIiBsb29rcyBiYWNrd2FyZCBhdCBmYXVsdC4gRm9yd2FyZC1sb29raW5nIFwiV2hhdC9Ib3dcIiBxdWVzdGlvbnMgaW52aXRlIHNvbHV0aW9ucyEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsMV9yM192YWd1ZScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJDYW4geW91IGp1c3QgcHJvbWlzZSB0byBmaW5pc2ggaXQgdG9uaWdodD9cIicsXG4gICAgICAgICAgICB0b25lOiAndmFndWUnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ0Nsb3NlZCBZZXMvTm8gUXVlc3Rpb24nLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IC00LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAtNixcbiAgICAgICAgICAgIHRlYW1tYXRlUmVwbHk6XG4gICAgICAgICAgICAgICdcIlVoLi4uIEkgZ3Vlc3M/IEV2ZW4gdGhvdWdoIElcXCdtIHN0aWxsIHN0dWNrIG9uIHRoZSBjYWxpYnJhdGlvbiBidWcuXCInLFxuICAgICAgICAgICAgdGVhbW1hdGVFeHByZXNzaW9uOiAwLFxuICAgICAgICAgICAgY29hY2hUaXA6XG4gICAgICAgICAgICAgICdBIHllcy9ubyBxdWVzdGlvbiBkb2VzblxcJ3QgdW5jb3ZlciB3aGF0XFwncyBibG9ja2luZyBNYXlhLiBUcnkgYW4gb3Blbi1lbmRlZCBcIldoYXRcIiBvciBcIkhvd1wiIHF1ZXN0aW9uIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wxX3IzX2JhbGFuY2VkJyxcbiAgICAgICAgICAgIHRleHQ6ICdcIldoYXQgcGFydCBvZiB0aGUgY2FsaWJyYXRpb24gbG9vcCBmZWVscyB0cmlja2llc3QsIGFuZCBob3cgY291bGQgd2UgcGFpciB1cCBmb3IgMTUgbWludXRlcyB0byB1bmJsb2NrIGl0P1wiJyxcbiAgICAgICAgICAgIHRvbmU6ICdiYWxhbmNlZCcsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnT3Blbi1FbmRlZCBDb2FjaGluZycsXG4gICAgICAgICAgICBzYWZldHlEZWx0YTogMTcsXG4gICAgICAgICAgICBxdWFsaXR5RGVsdGE6IDE4LFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiVGhhdCB3b3VsZCBoZWxwIHNvIG11Y2ghIElmIHlvdSB3YXRjaCB0aGUgc2Vuc29yIHJlYWRvdXQgd2hpbGUgSSB0d2VhayB0aGUgdGhyZXNob2xkLCB3ZSBjYW4gZmluaXNoIGJlZm9yZSBsYWIgZW5kcyFcIicsXG4gICAgICAgICAgICB0ZWFtbWF0ZUV4cHJlc3Npb246IDIsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ0F3ZXNvbWUgbGVhZGVyc2hpcCEgT3Blbi1lbmRlZCBjb2FjaGluZyBoZWxwcyB0ZWFtbWF0ZXMgb3duIHRoZSBzb2x1dGlvbiB3aGlsZSBmZWVsaW5nIHN1cHBvcnRlZC4nLFxuICAgICAgICAgICAgc2JpU25pcHBldDoge1xuICAgICAgICAgICAgICBwYXJ0OiAnUScsXG4gICAgICAgICAgICAgIHRleHQ6ICdXaGF0IHBhcnQgZmVlbHMgdHJpY2tpZXN0LCBhbmQgaG93IGNvdWxkIHdlIHBhaXIgdXAgZm9yIDE1IG1pbnV0ZXMgdG8gdW5ibG9jayBpdD8nLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHdvcmtmbG93UGF0Y2g6IFtcbiAgICAgICAgICAgICAgeyBsYWJlbDogJ0NoYXNzaXMgQXNzZW1ibHknLCBzdGF0dXM6ICdEb25lJywgdG9uZTogJ2dvb2QnIH0sXG4gICAgICAgICAgICAgIHsgbGFiZWw6ICdTZW5zb3IgU3RvcCBUZXN0IChNYXlhKScsIHN0YXR1czogJ1BhaXJlZCAmIFRlc3RlZCEnLCB0b25lOiAnZ29vZCcgfSxcbiAgICAgICAgICAgICAgeyBsYWJlbDogJ0RlbW8gUnVuLVRocm91Z2gnLCBzdGF0dXM6ICdSZWFkeSBmb3IgRnJpZGF5IScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZTogJ0xFVkVMIDInLFxuICAgIHRpdGxlOiAnU2NpZW5jZSBGYWlyIFNoYXJlZCBEb2MgUmV2aWV3JyxcbiAgICBzZXR0aW5nOiAnR3JvdXAgU3R1ZHkgVGFibGUgXHUyMDIyIFNoYXJlZCBTbGlkZSBEZWNrIER1ZSBUb21vcnJvdycsXG4gICAgc2tpbGxGb2N1czogJ0RlLUVzY2FsYXRpbmcgRGVmZW5zaXZlbmVzcyArIFNoYXJlZCBEb2MgQ29tbWVudHMnLFxuICAgIGNvbmNlcHRQb3B1cElkOiAnb3Blbl9lbmRlZCcsXG4gICAgc3RhcnRTYWZldHk6IDQ2LFxuICAgIHN0YXJ0UXVhbGl0eTogNDQsXG4gICAgd29ya2Zsb3c6IHtcbiAgICAgIHRvb2xUeXBlOiAnZG9jX2NvbW1lbnQnLFxuICAgICAgdGl0bGU6ICdTaGFyZWQgRGVjazogU29sYXJfV2F0ZXJfRmlsdGVyLmRlY2snLFxuICAgICAgc3VidGl0bGU6ICdDb21tZW50IG9uIFNsaWRlIDQgXHUyMDE0IFJlc3VsdHMgR3JhcGgnLFxuICAgICAgaXRlbXM6IFtcbiAgICAgICAgeyBsYWJlbDogJ1NsaWRlIDQgRHJhZnQnLCBzdGF0dXM6ICdNaXNzaW5nIERhdGEgQ2hhcnQnLCB0b25lOiAnd2FybicgfSxcbiAgICAgICAgeyBsYWJlbDogJ0NvbW1lbnQgVGhyZWFkJywgc3RhdHVzOiAnVW5yZXNvbHZlZCBGbGFnJywgdG9uZTogJ3dhcm4nIH0sXG4gICAgICAgIHsgbGFiZWw6ICdTcGVha2VyIE5vdGVzJywgc3RhdHVzOiAnUGVuZGluZycsIHRvbmU6ICduZXV0cmFsJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIHRyb3BoeVRpdGxlOiAnQ2xhcml0eSBDb2FjaCBUcm9waHknLFxuICAgIHRyb3BoeVRha2Vhd2F5OlxuICAgICAgJ1lvdSB0dXJuZWQgYSBzdHJlc3NmdWwgbWlzc2VkIGRlYWRsaW5lIGluIGEgc2hhcmVkIGRvYyBpbnRvIGEgY2FsbSBTQkkgY2hlY2staW4gYW5kIGhlbHBlZCBMZW8gYnVpbGQgYSByZWFsaXN0aWMgcGxhbiEnLFxuICAgIHJvdW5kczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2wyX3IxJyxcbiAgICAgICAgc3RlcEJhZGdlOiAnU3RlcCAxIG9mIDMgXHUyMDIyIE9iamVjdGl2ZSBTaXR1YXRpb24gJiBCZWhhdmlvcicsXG4gICAgICAgIHByb21wdFRpdGxlOiAnTGVvIGZlZWxzIGRlZmVuc2l2ZSBhZnRlciBtaXNzaW5nIGEgZGVhZGxpbmUuIEdyb3VuZCB0aGUgZmVlZGJhY2sgaW4gU0JJIGZhY3RzOicsXG4gICAgICAgIHZhZ3VlRHJhZnRMYWJlbDogJ0hhcnNoIERvYyBDb21tZW50IERyYWZ0JyxcbiAgICAgICAgdmFndWVEcmFmdFRleHQ6ICdcIlNsaWRlIDQgaXMgYSBtZXNzLiBEaWQgeW91IGV2ZW4gcmVhZCB0aGUgcnVicmljP1wiJyxcbiAgICAgICAgc3BlYWtlcjogJ2xlbycsXG4gICAgICAgIHNwZWFrZXJOYW1lOiAnTGVvJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdTY2llbmNlIEZhaXIgUGFydG5lcicsXG4gICAgICAgIHNwZWFrZXJMaW5lOlxuICAgICAgICAgICdcIkxvb2ssIElcXCd2ZSBoYWQgdHdvIHF1aXp6ZXMgYW5kIGJhbmQgcHJhY3RpY2UuIEkgdGhyZXcgYnVsbGV0IG5vdGVzIG9uIFNsaWRlIDQgXHUyMDE0IEkgZ3Vlc3MgSVxcJ20ganVzdCB0ZXJyaWJsZSBhdCBzY2llbmNlIHNsaWRlcy5cIicsXG4gICAgICAgIGluaXRpYWxFeHByZXNzaW9uOiAwLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsMl9yMV9oYXJzaCcsXG4gICAgICAgICAgICB0ZXh0OiAnXCJFdmVyeW9uZSBpcyBidXN5LCBMZW8uIExlYXZpbmcgaGFsZi1kb25lIGJ1bGxldCBub3RlcyBhdCB0aGUgbGFzdCBtaW51dGUgaXMgc3VwZXIgdW5mYWlyIHRvIHVzLlwiJyxcbiAgICAgICAgICAgIHRvbmU6ICdoYXJzaCcsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnSGFyc2ggQXR0YWNrJyxcbiAgICAgICAgICAgIHNhZmV0eURlbHRhOiAtMTYsXG4gICAgICAgICAgICBxdWFsaXR5RGVsdGE6IDQsXG4gICAgICAgICAgICB0ZWFtbWF0ZVJlcGx5OlxuICAgICAgICAgICAgICAnXCJGaW5lLCB0YWtlIG15IG5hbWUgb2ZmIHRoZSBzbGlkZSB0aGVuLiBJIHdhcyB0cnlpbmcgdG8ga2VlcCB1cC5cIicsXG4gICAgICAgICAgICB0ZWFtbWF0ZUV4cHJlc3Npb246IDAsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ1doZW4gc29tZW9uZSBpcyBhbHJlYWR5IHN0cmVzc2VkLCBwaWxpbmcgb24gZ3VpbHQgc2h1dHMgZG93biBwcm9ibGVtLXNvbHZpbmcuIFNlcGFyYXRlIHRoZSBwZXJzb24gZnJvbSB0aGUgc2xpZGUhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDJfcjFfYmFsYW5jZWQnLFxuICAgICAgICAgICAgdGV4dDogJ1wiSSBrbm93IHRoaXMgd2VlayBoYXMgYmVlbiBwYWNrZWQuIE9uIFNsaWRlIDQgaW4gb3VyIHNoYXJlZCBkZWNrIHRvZGF5IChTKSwgdGhlcmUgYXJlIHJvdWdoIGJ1bGxldHMgYnV0IHRoZSB0ZXN0IGdyYXBoIGlzblxcJ3QgYWRkZWQgeWV0IChCKS5cIicsXG4gICAgICAgICAgICB0b25lOiAnYmFsYW5jZWQnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ0NhcmUgKyBDbGVhciBTICYgQicsXG4gICAgICAgICAgICBzYWZldHlEZWx0YTogMTgsXG4gICAgICAgICAgICBxdWFsaXR5RGVsdGE6IDE4LFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiVGhhbmtzIGZvciB1bmRlcnN0YW5kaW5nIHRoZSBjcmF6eSB3ZWVrLiBZZWFoLCBJIGhhdmVuXFwndCB0dXJuZWQgdGhlIGxhYiB0YWJsZSBpbnRvIGEgY2hhcnQgeWV0LlwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMSxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnQnJpbGxpYW50ISBBY2tub3dsZWRnaW5nIGhpcyBidXN5IHdlZWsgc2hvd3MgcGVyc29uYWwgY2FyZSwgd2hpbGUgbmFtaW5nIFNsaWRlIDRcXCdzIG1pc3NpbmcgY2hhcnQga2VlcHMgaXQgY3J5c3RhbCBjbGVhci4nLFxuICAgICAgICAgICAgc2JpU25pcHBldDoge1xuICAgICAgICAgICAgICBwYXJ0OiAnUycsXG4gICAgICAgICAgICAgIHRleHQ6ICdPbiBTbGlkZSA0IGluIG91ciBzaGFyZWQgZGVjayB0b2RheSwgcm91Z2ggYnVsbGV0cyBhcmUgdXAgYnV0IHRoZSB0ZXN0IGdyYXBoIGlzblxcJ3QgYWRkZWQgeWV0LicsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgd29ya2Zsb3dQYXRjaDogW1xuICAgICAgICAgICAgICB7IGxhYmVsOiAnU2xpZGUgNCBEcmFmdCcsIHN0YXR1czogJ0NoYXJ0IElkZW50aWZpZWQnLCB0b25lOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgICAgICAgeyBsYWJlbDogJ0NvbW1lbnQgVGhyZWFkJywgc3RhdHVzOiAnQ29uc3RydWN0aXZlIFNCSScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgICB7IGxhYmVsOiAnU3BlYWtlciBOb3RlcycsIHN0YXR1czogJ1BlbmRpbmcnLCB0b25lOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wyX3IxX3ZhZ3VlJyxcbiAgICAgICAgICAgIHRleHQ6ICdcIkRvblxcJ3Qgc2F5IHlvdVxcJ3JlIHRlcnJpYmxlISBUaGUgYnVsbGV0cyBsb29rIHRvdGFsbHkgZmluZSwgd2VcXCdsbCB3aW5nIGl0IHRvbW9ycm93LlwiJyxcbiAgICAgICAgICAgIHRvbmU6ICd2YWd1ZScsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnUG9saXRlIFNpbGVuY2UnLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IDYsXG4gICAgICAgICAgICBxdWFsaXR5RGVsdGE6IC0xNSxcbiAgICAgICAgICAgIHRlYW1tYXRlUmVwbHk6XG4gICAgICAgICAgICAgICdcIlJlYWxseT8gUGhldywgb2theSwgSVxcJ2xsIGNsb3NlIHRoZSBkb2MgdGhlbiFcIicsXG4gICAgICAgICAgICB0ZWFtbWF0ZUV4cHJlc3Npb246IDIsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ1JlYXNzdXJpbmcgTGVvIGlzIGtpbmQsIGJ1dCBza2lwcGluZyB0aGUgbWlzc2luZyBkYXRhIGNoYXJ0IGh1cnRzIHRoZSB3aG9sZSBncm91cFxcJ3MgU2NpZW5jZSBGYWlyIHJ1YnJpYyBzY29yZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wyX3IyJyxcbiAgICAgICAgc3RlcEJhZGdlOiAnU3RlcCAyIG9mIDMgXHUyMDIyIFNoYXJlZCBJbXBhY3QnLFxuICAgICAgICBwcm9tcHRUaXRsZTogJ1NoYXJlIHRoZSBJbXBhY3QgKEkpIG9uIHRoZSBwcmVzZW50YXRpb24gd2l0aG91dCBibGFtaW5nIExlbzonLFxuICAgICAgICB2YWd1ZURyYWZ0TGFiZWw6ICdSb3VnaCBGaXJzdCBUaG91Z2h0JyxcbiAgICAgICAgdmFndWVEcmFmdFRleHQ6ICdcIlRoZSBqdWRnZXMgYXJlIGdvaW5nIHRvIGZhaWwgb3VyIHdob2xlIHRhYmxlLlwiJyxcbiAgICAgICAgc3BlYWtlcjogJ2xlbycsXG4gICAgICAgIHNwZWFrZXJOYW1lOiAnTGVvJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdTY2llbmNlIEZhaXIgUGFydG5lcicsXG4gICAgICAgIHNwZWFrZXJMaW5lOlxuICAgICAgICAgICdcIkRvIHdlIHJlYWxseSBuZWVkIGEgZnVsbCBncmFwaD8gSSB3cm90ZSB0aGUgdGhyZWUgZmlsdHJhdGlvbiBudW1iZXJzIGluIHRoZSBidWxsZXRzIGFscmVhZHkuXCInLFxuICAgICAgICBpbml0aWFsRXhwcmVzc2lvbjogMSxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDJfcjJfYmFsYW5jZWQnLFxuICAgICAgICAgICAgdGV4dDogJ1wiSnVkZ2VzIHNjYW4gdGhlIHZpc3VhbHMgZmlyc3QgXHUyMDE0IHdpdGhvdXQgdGhlIGNvbXBhcmlzb24gY2hhcnQsIHRoZXkgbWlnaHQgbWlzcyBob3cgbXVjaCBjbGVhbmVyIG91ciB3YXRlciBmaWx0ZXIgZ290IChJKS5cIicsXG4gICAgICAgICAgICB0b25lOiAnYmFsYW5jZWQnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ0NsZWFyIFByb2plY3QgSW1wYWN0JyxcbiAgICAgICAgICAgIHNhZmV0eURlbHRhOiAxOCxcbiAgICAgICAgICAgIHF1YWxpdHlEZWx0YTogMTksXG4gICAgICAgICAgICB0ZWFtbWF0ZVJlcGx5OlxuICAgICAgICAgICAgICAnXCJPb2gsIGdvb2QgcG9pbnQuIE91ciBmaWx0ZXIganVtcGVkIGZyb20gNDAlIHRvIDkyJSBjbGFyaXR5IFx1MjAxNCBhIGJhciBjaGFydCB3b3VsZCBhY3R1YWxseSBtYWtlIHRoYXQgcG9wIVwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMSxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnTmljZWx5IGZyYW1lZCEgWW91IHNob3dlZCBob3cgdGhlIGNoYXJ0IGhpZ2hsaWdodHMgdGhlIHRlYW1cXCdzIHJlYWwgYWNoaWV2ZW1lbnQsIHR1cm5pbmcgZmVlZGJhY2sgaW50byBtb3RpdmF0aW9uLicsXG4gICAgICAgICAgICBzYmlTbmlwcGV0OiB7XG4gICAgICAgICAgICAgIHBhcnQ6ICdJJyxcbiAgICAgICAgICAgICAgdGV4dDogJ1dpdGhvdXQgdGhlIGNvbXBhcmlzb24gY2hhcnQsIGp1ZGdlcyBtaWdodCBtaXNzIGhvdyBtdWNoIGNsZWFuZXIgb3VyIGZpbHRlciBnb3QuJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB3b3JrZmxvd1BhdGNoOiBbXG4gICAgICAgICAgICAgIHsgbGFiZWw6ICdTbGlkZSA0IERyYWZ0Jywgc3RhdHVzOiAnQmFyIENoYXJ0IFBsYW5uZWQnLCB0b25lOiAnZ29vZCcgfSxcbiAgICAgICAgICAgICAgeyBsYWJlbDogJ0NvbW1lbnQgVGhyZWFkJywgc3RhdHVzOiAnQWxpZ25lZCBvbiBHb2FsJywgdG9uZTogJ2dvb2QnIH0sXG4gICAgICAgICAgICAgIHsgbGFiZWw6ICdTcGVha2VyIE5vdGVzJywgc3RhdHVzOiAnSW4gUHJvZ3Jlc3MnLCB0b25lOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wyX3IyX3ZhZ3VlJyxcbiAgICAgICAgICAgIHRleHQ6ICdcIkkgbWVhbiwgdGhlIGJ1bGxldHMgYXJlIG9rYXktaXNoLCBtYXliZSBqdXN0IGFkZCBhIHN0aWNrZXIgb3Igc29tZXRoaW5nP1wiJyxcbiAgICAgICAgICAgIHRvbmU6ICd2YWd1ZScsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnUG9saXRlIFNpbGVuY2UnLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IDIsXG4gICAgICAgICAgICBxdWFsaXR5RGVsdGE6IC0xMixcbiAgICAgICAgICAgIHRlYW1tYXRlUmVwbHk6XG4gICAgICAgICAgICAgICdcIkhhaGEsIGFscmlnaHQsIElcXCdsbCBkcm9wIGEgd2F0ZXItZHJvcCBjbGlwYXJ0IG9uIGl0LlwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMSxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnU29mdGVuaW5nIHRoZSBzdGFuZGFyZCB0byBhdm9pZCBwdXNoYmFjayBsZWF2ZXMgdGhlIHByb2plY3Qgd2Vha2VyIHRoYW4gd2hhdCBMZW8gaXMgY2FwYWJsZSBvZi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsMl9yMl9oYXJzaCcsXG4gICAgICAgICAgICB0ZXh0OiAnXCJPYnZpb3VzbHkgd2UgbmVlZCBhIGdyYXBoISBOb2JvZHkgd2FudHMgdG8gcmVhZCBib3JpbmcgdGV4dCB3YWxscy5cIicsXG4gICAgICAgICAgICB0b25lOiAnaGFyc2gnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ0hhcnNoIEF0dGFjaycsXG4gICAgICAgICAgICBzYWZldHlEZWx0YTogLTE0LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiA0LFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiT2theSwgc29ycnkgbXkgbm90ZXMgYXJlIGJvcmluZy4uLiBJXFwnbGwganVzdCBjb3B5LXBhc3RlIHNvbWV0aGluZy5cIicsXG4gICAgICAgICAgICB0ZWFtbWF0ZUV4cHJlc3Npb246IDAsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ0NhbGxpbmcgYSB0ZWFtbWF0ZVxcJ3MgZHJhZnQgXCJib3JpbmdcIiBzdGluZ3MgYW5kIGxvd2VycyBQc3ljaG9sb2dpY2FsIFNhZmV0eS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wyX3IzJyxcbiAgICAgICAgc3RlcEJhZGdlOiAnU3RlcCAzIG9mIDMgXHUyMDIyIE9wZW4tRW5kZWQgQ29hY2hpbmcnLFxuICAgICAgICBwcm9tcHRUaXRsZTogJ0FzayBhbiBPcGVuLUVuZGVkIFF1ZXN0aW9uIHRvIGhlbHAgTGVvIG93biB0aGUgbmV4dCBzdGVwIGluIHRoZSBzaGFyZWQgZG9jOicsXG4gICAgICAgIHZhZ3VlRHJhZnRMYWJlbDogJ1JvdWdoIEZpcnN0IFRob3VnaHQnLFxuICAgICAgICB2YWd1ZURyYWZ0VGV4dDogJ1wiSnVzdCBmaW5pc2ggaXQgYnkgOCBQTSwgb2theT9cIicsXG4gICAgICAgIHNwZWFrZXI6ICdsZW8nLFxuICAgICAgICBzcGVha2VyTmFtZTogJ0xlbycsXG4gICAgICAgIHNwZWFrZXJSb2xlOiAnU2NpZW5jZSBGYWlyIFBhcnRuZXInLFxuICAgICAgICBzcGVha2VyTGluZTpcbiAgICAgICAgICAnXCJJIGdldCB3aHkgdGhlIGNoYXJ0IG1hdHRlcnMgbm93LiBJXFwnbSBqdXN0IG5vdCBzdXJlIGhvdyB0byBmb3JtYXQgaXQgY2xlYW5seSBiZWZvcmUgYmFuZCByZWhlYXJzYWwuXCInLFxuICAgICAgICBpbml0aWFsRXhwcmVzc2lvbjogMSxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDJfcjNfdmFndWUnLFxuICAgICAgICAgICAgdGV4dDogJ1wiRG8geW91IHRoaW5rIHlvdSBjYW4gZmluaXNoIGl0IGJlZm9yZSBiYW5kP1wiJyxcbiAgICAgICAgICAgIHRvbmU6ICd2YWd1ZScsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnQ2xvc2VkIFllcy9ObyBRdWVzdGlvbicsXG4gICAgICAgICAgICBzYWZldHlEZWx0YTogLTIsXG4gICAgICAgICAgICBxdWFsaXR5RGVsdGE6IC02LFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiUHJvYmFibHkgbm90Li4uIElcXCdtIHN0aWxsIHN0dWNrIG9uIHRoZSBzcHJlYWRzaGVldCB0b29sLlwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMCxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnWWVzL25vIHF1ZXN0aW9ucyBkb25cXCd0IHVubG9jayBjcmVhdGl2ZSB3YXlzIHRvIGNvbGxhYm9yYXRlLiBUcnkgYXNraW5nIFwiSG93Li4uXCIgb3IgXCJXaGF0Li4uXCIhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDJfcjNfaGFyc2gnLFxuICAgICAgICAgICAgdGV4dDogJ1wiV2h5IGRpZG5cXCd0IHlvdSB0ZWxsIHVzIGVhcmxpZXIgdGhhdCB5b3UgZGlkblxcJ3Qga25vdyBob3cgdG8gbWFrZSBjaGFydHM/XCInLFxuICAgICAgICAgICAgdG9uZTogJ2hhcnNoJyxcbiAgICAgICAgICAgIHN0eWxlTGFiZWw6ICdCbGFtaW5nIFwiV2h5XCIgUXVlc3Rpb24nLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IC0xNCxcbiAgICAgICAgICAgIHF1YWxpdHlEZWx0YTogMixcbiAgICAgICAgICAgIHRlYW1tYXRlUmVwbHk6XG4gICAgICAgICAgICAgICdcIkJlY2F1c2UgSSBkaWRuXFwndCB3YW50IHRvIHNvdW5kIHNsb3cuLi5cIicsXG4gICAgICAgICAgICB0ZWFtbWF0ZUV4cHJlc3Npb246IDAsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ0xvb2tpbmcgYmFja3dhcmQgd2l0aCBcIldoeSBkaWRuXFwndCB5b3UuLi5cIiBjcmVhdGVzIHNoYW1lIGluc3RlYWQgb2YgbW9tZW50dW0uJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDJfcjNfYmFsYW5jZWQnLFxuICAgICAgICAgICAgdGV4dDogJ1wiSG93IHdvdWxkIHlvdSBsaWtlIHRvIHRhY2tsZSBpdCBcdTIwMTQgd291bGQgc3RhcnRpbmcgYSBxdWljayBjaGFydCB0ZW1wbGF0ZSB0b2dldGhlciByaWdodCBub3cgbWFrZSB0aGUgcmVzdCBlYXN5IHRvIGZpbmlzaD9cIicsXG4gICAgICAgICAgICB0b25lOiAnYmFsYW5jZWQnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ09wZW4tRW5kZWQgQ29hY2hpbmcnLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IDE4LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAxOSxcbiAgICAgICAgICAgIHRlYW1tYXRlUmVwbHk6XG4gICAgICAgICAgICAgICdcIlllcyEgSWYgd2Ugc2V0IHVwIHRoZSB0d28gYXhlcyB0b2dldGhlciBpbiA1IG1pbnV0ZXMsIEkgY2FuIHBsdWcgaW4gYWxsIHRoZSBkYXRhIGFuZCBhZGQgc3BlYWtlciBub3RlcyByaWdodCBhZnRlciFcIicsXG4gICAgICAgICAgICB0ZWFtbWF0ZUV4cHJlc3Npb246IDIsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ01hc3RlcmZ1bCEgWW91IGdhdmUgTGVvIG93bmVyc2hpcCBhbmQgYSBjb25jcmV0ZSBzdGFydGluZyByYW1wLCByYWlzaW5nIGJvdGggdHJ1c3QgYW5kIHF1YWxpdHkuJyxcbiAgICAgICAgICAgIHNiaVNuaXBwZXQ6IHtcbiAgICAgICAgICAgICAgcGFydDogJ1EnLFxuICAgICAgICAgICAgICB0ZXh0OiAnSG93IHdvdWxkIHlvdSBsaWtlIHRvIHRhY2tsZSBpdCBcdTIwMTQgd291bGQgc3RhcnRpbmcgYSBxdWljayBjaGFydCB0ZW1wbGF0ZSB0b2dldGhlciBoZWxwPycsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgd29ya2Zsb3dQYXRjaDogW1xuICAgICAgICAgICAgICB7IGxhYmVsOiAnU2xpZGUgNCBEcmFmdCcsIHN0YXR1czogJ0NoYXJ0IENvbXBsZXRlIScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgICB7IGxhYmVsOiAnQ29tbWVudCBUaHJlYWQnLCBzdGF0dXM6ICdSZXNvbHZlZCBcdTI3MTMnLCB0b25lOiAnZ29vZCcgfSxcbiAgICAgICAgICAgICAgeyBsYWJlbDogJ1NwZWFrZXIgTm90ZXMnLCBzdGF0dXM6ICdSZWFkeSBmb3IgRmFpciEnLCB0b25lOiAnZ29vZCcgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIGNvZGU6ICdMRVZFTCAzJyxcbiAgICB0aXRsZTogJ01lZGlhdGluZyBhIENyZWF0aXZlIERpc2FncmVlbWVudCcsXG4gICAgc2V0dGluZzogJ1N0dWRlbnQgTWVkaWEgJiBTaG93Y2FzZSBTdHVkaW8gXHUyMDIyIFRlYW0gUGxhbm5pbmcnLFxuICAgIHNraWxsRm9jdXM6ICdOZXV0cmFsIFNCSSBNZWRpYXRpb24gKyBUZWFtIFJldHJvIEFncmVlbWVudCcsXG4gICAgY29uY2VwdFBvcHVwSWQ6ICdtZWRpYXRpb24nLFxuICAgIHN0YXJ0U2FmZXR5OiA0NCxcbiAgICBzdGFydFF1YWxpdHk6IDQ2LFxuICAgIHdvcmtmbG93OiB7XG4gICAgICB0b29sVHlwZTogJ3RlYW1fcmV0cm8nLFxuICAgICAgdGl0bGU6ICdUZWFtIFJldHJvICYgRGVjaXNpb24gTm90ZScsXG4gICAgICBzdWJ0aXRsZTogJ0V2ZW50OiBTcHJpbmcgU3R1ZGVudCBTaG93Y2FzZScsXG4gICAgICBpdGVtczogW1xuICAgICAgICB7IGxhYmVsOiAnVmlzdWFsIFBvc3RlciBUaGVtZSAoWm9lKScsIHN0YXR1czogJ01pbmltYWxpc3QgV2FybSBJbmsnLCB0b25lOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgeyBsYWJlbDogJ1N0YWdlIExpZ2h0aW5nIE1vb2QgKExlbyknLCBzdGF0dXM6ICdCb2xkIE5lb24gU3luYycsIHRvbmU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGxhYmVsOiAnVGVhbSBBbGlnbm1lbnQnLCBzdGF0dXM6ICdDbGFzaGluZyBJZGVhcycsIHRvbmU6ICd3YXJuJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIHRyb3BoeVRpdGxlOiAnTWFzdGVyIEZ1bGNydW0gTGVhZGVyIFRyb3BoeScsXG4gICAgdHJvcGh5VGFrZWF3YXk6XG4gICAgICAnWW91IG1lZGlhdGVkIGEgcmVhbCBjcmVhdGl2ZSBjbGFzaCB3aXRob3V0IHRha2luZyBzaWRlcyBcdTIwMTQgdXNpbmcgbmV1dHJhbCBTQkkgYW5kIGJyaWRnaW5nIHF1ZXN0aW9ucyBzbyBab2UgJiBMZW8gY3JlYXRlZCBhIHN0cm9uZ2VyIHZpc2lvbiB0b2dldGhlciEnLFxuICAgIHJvdW5kczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2wzX3IxJyxcbiAgICAgICAgc3RlcEJhZGdlOiAnU3RlcCAxIG9mIDMgXHUyMDIyIE5ldXRyYWwgU2l0dWF0aW9uICYgQmVoYXZpb3InLFxuICAgICAgICBwcm9tcHRUaXRsZTogJ1pvZSBhbmQgTGVvIGFyZSB0YWxraW5nIG92ZXIgZWFjaCBvdGhlci4gTmFtZSB3aGF0XFwncyBoYXBwZW5pbmcgd2l0aG91dCB0YWtpbmcgc2lkZXM6JyxcbiAgICAgICAgdmFndWVEcmFmdExhYmVsOiAnT25lLVNpZGVkIERyYWZ0JyxcbiAgICAgICAgdmFndWVEcmFmdFRleHQ6ICdcIlpvZSwgc3RvcCBiZWluZyBzbyBzdHViYm9ybiBhbmQgbGV0IExlbyBkbyB0aGUgbGlnaHRzLlwiJyxcbiAgICAgICAgc3BlYWtlcjogJ3pvZScsXG4gICAgICAgIHNwZWFrZXJOYW1lOiAnWm9lJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdEZXNpZ24gTGVhZCcsXG4gICAgICAgIHNwZWFrZXJMaW5lOlxuICAgICAgICAgICdcIkxlbyBrZWVwcyBjdXR0aW5nIG1lIG9mZiEgSWYgd2UgYmxhc3QgbmVvbiBsaWdodHMgb24gc3RhZ2UsIGl0XFwnbGwgY2xhc2ggY29tcGxldGVseSB3aXRoIG91ciB3YXJtIHNob3djYXNlIHBvc3RlcnMhXCInLFxuICAgICAgICBpbml0aWFsRXhwcmVzc2lvbjogMCxcbiAgICAgICAgc2Vjb25kYXJ5U3BlYWtlcjoge1xuICAgICAgICAgIGlkOiAnbGVvJyxcbiAgICAgICAgICBuYW1lOiAnTGVvJyxcbiAgICAgICAgICByb2xlOiAnU3RhZ2UgJiBBdWRpbyBMZWFkJyxcbiAgICAgICAgICBpbml0aWFsRXhwcmVzc2lvbjogMCxcbiAgICAgICAgICBsaW5lOiAnXCJBbmQgWm9lIHdvblxcJ3QgZXZlbiBsaXN0ZW4hIEEgcXVpZXQgcG9zdGVyIHZpYmUgd2lsbCBwdXQgdGhlIGF1ZGllbmNlIHRvIHNsZWVwIVwiJyxcbiAgICAgICAgfSxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDNfcjFfYmFsYW5jZWQnLFxuICAgICAgICAgICAgdGV4dDogJ1wiSW4gdGhlIGxhc3QgZml2ZSBtaW51dGVzIG9mIHBsYW5uaW5nIChTKSwgYm90aCBvZiB5b3Ugc3RhcnRlZCBpbnRlcnJ1cHRpbmcgZWFjaCBvdGhlciB0byBkZWZlbmQgeW91ciBzdHlsZXMgKEIpLiBMZXRcXCdzIHBhdXNlIGFuZCBoZWFyIGVhY2ggZ29hbC5cIicsXG4gICAgICAgICAgICB0b25lOiAnYmFsYW5jZWQnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ05ldXRyYWwgU0JJIFJlc2V0JyxcbiAgICAgICAgICAgIHNhZmV0eURlbHRhOiAxOSxcbiAgICAgICAgICAgIHF1YWxpdHlEZWx0YTogMTgsXG4gICAgICAgICAgICB0ZWFtbWF0ZVJlcGx5OlxuICAgICAgICAgICAgICAnXCJPa2F5Li4uIHllYWgsIEkgZGlkIGN1dCBpbiB0b28gZmFzdC4gSSBqdXN0IGNhcmUgYSBsb3QgYWJvdXQgbWFraW5nIHRoZSBzaG93Y2FzZSBsb29rIGNvaGVzaXZlLlwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMSxcbiAgICAgICAgICAgIHNlY29uZGFyeUV4cHJlc3Npb246IDEsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ0V4Y2VsbGVudCBtZWRpYXRpb24hIE5hbWluZyB0aGUgc2hhcmVkIGJlaGF2aW9yIG5ldXRyYWxseSBjb29scyB0aGUgcm9vbSB3aXRob3V0IG1ha2luZyBlaXRoZXIgdGVhbW1hdGUgdGhlIHZpbGxhaW4uJyxcbiAgICAgICAgICAgIHNiaVNuaXBwZXQ6IHtcbiAgICAgICAgICAgICAgcGFydDogJ1MnLFxuICAgICAgICAgICAgICB0ZXh0OiAnSW4gdGhlIGxhc3QgZml2ZSBtaW51dGVzLCBib3RoIHRlYW1tYXRlcyBpbnRlcnJ1cHRlZCBlYWNoIG90aGVyIHdoaWxlIGRlZmVuZGluZyB0aGVpciBjcmVhdGl2ZSBzdHlsZXMuJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB3b3JrZmxvd1BhdGNoOiBbXG4gICAgICAgICAgICAgIHsgbGFiZWw6ICdWaXN1YWwgUG9zdGVyIFRoZW1lIChab2UpJywgc3RhdHVzOiAnR29hbDogQ29oZXNpdmUgTG9vaycsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgICB7IGxhYmVsOiAnU3RhZ2UgTGlnaHRpbmcgTW9vZCAoTGVvKScsIHN0YXR1czogJ0dvYWw6IEhpZ2ggRW5lcmd5JywgdG9uZTogJ2dvb2QnIH0sXG4gICAgICAgICAgICAgIHsgbGFiZWw6ICdUZWFtIEFsaWdubWVudCcsIHN0YXR1czogJ0xpc3RlbmluZyBNb2RlJywgdG9uZTogJ25ldXRyYWwnIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsM19yMV9oYXJzaCcsXG4gICAgICAgICAgICB0ZXh0OiAnXCJCb3RoIG9mIHlvdSBhcmUgYWN0aW5nIGltbWF0dXJlLiBTdG9wIGFyZ3VpbmcgcmlnaHQgbm93IG9yIElcXCdtIGRlY2lkaW5nIHRoZSB3aG9sZSB0aGVtZSBteXNlbGYhXCInLFxuICAgICAgICAgICAgdG9uZTogJ2hhcnNoJyxcbiAgICAgICAgICAgIHN0eWxlTGFiZWw6ICdIYXJzaCBUYWtlb3ZlcicsXG4gICAgICAgICAgICBzYWZldHlEZWx0YTogLTE4LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAyLFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiV2hhdGV2ZXIsIGRvIGl0IHlvdXJzZWxmIHRoZW4uXCIgKEJvdGggWm9lIGFuZCBMZW8gY3Jvc3MgdGhlaXIgYXJtcyBhbmQgZ28gc2lsZW50LiknLFxuICAgICAgICAgICAgdGVhbW1hdGVFeHByZXNzaW9uOiAwLFxuICAgICAgICAgICAgc2Vjb25kYXJ5RXhwcmVzc2lvbjogMCxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnU2h1dHRpbmcgdGVhbW1hdGVzIGRvd24gd2l0aCBsYWJlbHMgKFwiaW1tYXR1cmVcIikga2lsbHMgUHN5Y2hvbG9naWNhbCBTYWZldHkgYW5kIGxvc2VzIGJvdGggb2YgdGhlaXIgYmVzdCBpZGVhcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsM19yMV92YWd1ZScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJIYWhhLCBjcmVhdGl2ZSBzcGFya3MhIEp1c3Qgd29yayBpdCBvdXQgbGF0ZXIsIElcXCdtIHN1cmUgYm90aCBpZGVhcyBhcmUgYXdlc29tZS5cIicsXG4gICAgICAgICAgICB0b25lOiAndmFndWUnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ1BvbGl0ZSBBdm9pZGFuY2UnLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IC00LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAtMTQsXG4gICAgICAgICAgICB0ZWFtbWF0ZVJlcGx5OlxuICAgICAgICAgICAgICAnXCJObywgd2UgbmVlZCBhbiBhbnN3ZXIgdG9kYXkgb3IgSSBjYW5cXCd0IHByaW50IHRoZSBwb3N0ZXJzIVwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMCxcbiAgICAgICAgICAgIHNlY29uZGFyeUV4cHJlc3Npb246IDAsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ1dhbGtpbmcgYXdheSBmcm9tIGEgcmVhbCBkaXNhZ3JlZW1lbnQgbGVhdmVzIHRlbnNpb24gc2ltbWVyaW5nIGFuZCBzdGFsbHMgdGhlIHByb2plY3QuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsM19yMicsXG4gICAgICAgIHN0ZXBCYWRnZTogJ1N0ZXAgMiBvZiAzIFx1MjAyMiBTaGFyZWQgVGVhbSBJbXBhY3QnLFxuICAgICAgICBwcm9tcHRUaXRsZTogJ0Nvbm5lY3QgdGhlIHN0YWxlbWF0ZSB0byB0aGUgc2hhcmVkIEltcGFjdCAoSSkgb24gdGhlIFNob3djYXNlIEV2ZW50OicsXG4gICAgICAgIHZhZ3VlRHJhZnRMYWJlbDogJ1JvdWdoIEZpcnN0IFRob3VnaHQnLFxuICAgICAgICB2YWd1ZURyYWZ0VGV4dDogJ1wiWW91IHR3byBhcmUgd2FzdGluZyBldmVyeW9uZVxcJ3MgdGltZS5cIicsXG4gICAgICAgIHNwZWFrZXI6ICd6b2UnLFxuICAgICAgICBzcGVha2VyTmFtZTogJ1pvZScsXG4gICAgICAgIHNwZWFrZXJSb2xlOiAnRGVzaWduIExlYWQnLFxuICAgICAgICBzcGVha2VyTGluZTpcbiAgICAgICAgICAnXCJJIHdhbnQgcGVvcGxlIHRvIHJlY29nbml6ZSBvdXIgc2hvd2Nhc2UgaWRlbnRpdHkgdGhlIG1vbWVudCB0aGV5IHdhbGsgaW4gXHUyMDE0IGFuZCBMZW8gd2FudHMgdGhlIGNyb3dkIGVuZXJnaXplZC5cIicsXG4gICAgICAgIGluaXRpYWxFeHByZXNzaW9uOiAxLFxuICAgICAgICBzZWNvbmRhcnlTcGVha2VyOiB7XG4gICAgICAgICAgaWQ6ICdsZW8nLFxuICAgICAgICAgIG5hbWU6ICdMZW8nLFxuICAgICAgICAgIHJvbGU6ICdTdGFnZSAmIEF1ZGlvIExlYWQnLFxuICAgICAgICAgIGluaXRpYWxFeHByZXNzaW9uOiAxLFxuICAgICAgICB9LFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsM19yMl92YWd1ZScsXG4gICAgICAgICAgICB0ZXh0OiAnXCJNYXliZSB3ZSBqdXN0IGZsaXAgYSBjb2luIHNvIG5vYm9keSBmZWVscyBiYWQ/XCInLFxuICAgICAgICAgICAgdG9uZTogJ3ZhZ3VlJyxcbiAgICAgICAgICAgIHN0eWxlTGFiZWw6ICdQb2xpdGUgU2hvcnRjdXQnLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IC00LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAtMTIsXG4gICAgICAgICAgICB0ZWFtbWF0ZVJlcGx5OlxuICAgICAgICAgICAgICAnXCJBIGNvaW4gZmxpcCBtZWFucyBvbmUgb2YgdXMgZ2V0cyB0b3RhbGx5IGlnbm9yZWQuLi5cIicsXG4gICAgICAgICAgICB0ZWFtbWF0ZUV4cHJlc3Npb246IDAsXG4gICAgICAgICAgICBzZWNvbmRhcnlFeHByZXNzaW9uOiAwLFxuICAgICAgICAgICAgY29hY2hUaXA6XG4gICAgICAgICAgICAgICdDb2luIGZsaXBzIGNyZWF0ZSBhIHdpbm5lciBhbmQgYSBsb3NlciBpbnN0ZWFkIG9mIGJsZW5kaW5nIHRoZSB0ZWFtXFwncyBzdHJlbmd0aHMhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDNfcjJfaGFyc2gnLFxuICAgICAgICAgICAgdGV4dDogJ1wiSWYgeW91IGRvblxcJ3QgY29tcHJvbWlzZSBpbiB0d28gbWludXRlcywgdGhlIHdob2xlIHNob3djYXNlIGlzIGdvaW5nIHRvIGxvb2sgbWVzc3kuXCInLFxuICAgICAgICAgICAgdG9uZTogJ2hhcnNoJyxcbiAgICAgICAgICAgIHN0eWxlTGFiZWw6ICdIYXJzaCBQcmVzc3VyZScsXG4gICAgICAgICAgICBzYWZldHlEZWx0YTogLTE0LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiA0LFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiVGhhdFxcJ3Mgbm90IGZhaXIgXHUyMDE0IHdlXFwncmUgdHJ5aW5nIHRvIGZpZ3VyZSBpdCBvdXQhXCInLFxuICAgICAgICAgICAgdGVhbW1hdGVFeHByZXNzaW9uOiAwLFxuICAgICAgICAgICAgc2Vjb25kYXJ5RXhwcmVzc2lvbjogMCxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnVWx0aW1hdHVtcyBhZGQgc3RyZXNzIGluc3RlYWQgb2YgY2xhcml0eS4gRm9jdXMgb24gdGhlIHNoYXJlZCBhdWRpZW5jZSBleHBlcmllbmNlIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wzX3IyX2JhbGFuY2VkJyxcbiAgICAgICAgICAgIHRleHQ6ICdcIldoZW4gZGVzaWduIGFuZCBsaWdodGluZyBwdWxsIGluIG9wcG9zaXRlIGRpcmVjdGlvbnMsIGd1ZXN0cyBmZWVsIGNvbmZ1c2VkIGFuZCB3ZSBtaXNzIHRoZSBwcmludCBkZWFkbGluZSBcdTIwMTQgd2hlcmVhcyB1bml0aW5nIGJvdGggZ2l2ZXMgdGhlIHNob3cgZW5lcmd5IEFORCBwb2xpc2ggKEkpLlwiJyxcbiAgICAgICAgICAgIHRvbmU6ICdiYWxhbmNlZCcsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnU2hhcmVkIEdvYWwgSW1wYWN0JyxcbiAgICAgICAgICAgIHNhZmV0eURlbHRhOiAxOSxcbiAgICAgICAgICAgIHF1YWxpdHlEZWx0YTogMTgsXG4gICAgICAgICAgICB0ZWFtbWF0ZVJlcGx5OlxuICAgICAgICAgICAgICAnXCJIb25lc3RseSwgZW5lcmd5IHBsdXMgcG9saXNoIGlzIGV4YWN0bHkgd2hhdCB3ZSBib3RoIHdhbnQhIFdlXFwncmUgb24gdGhlIHNhbWUgc2lkZS5cIicsXG4gICAgICAgICAgICB0ZWFtbWF0ZUV4cHJlc3Npb246IDIsXG4gICAgICAgICAgICBzZWNvbmRhcnlFeHByZXNzaW9uOiAyLFxuICAgICAgICAgICAgY29hY2hUaXA6XG4gICAgICAgICAgICAgICdTcG90IG9uISBIaWdobGlnaHRpbmcgdGhlIHNoYXJlZCBhdWRpZW5jZSBpbXBhY3QgdHVybnMgXCJtZSB2cy4geW91XCIgaW50byBcInVzIHZzLiB0aGUgY3JlYXRpdmUgcHV6emxlLlwiJyxcbiAgICAgICAgICAgIHNiaVNuaXBwZXQ6IHtcbiAgICAgICAgICAgICAgcGFydDogJ0knLFxuICAgICAgICAgICAgICB0ZXh0OiAnUHVsbGluZyBhcGFydCBzdGFsbHMgcHJpbnRpbmcsIHdoaWxlIHVuaXRpbmcgd2FybXRoICsgZW5lcmd5IGdpdmVzIGd1ZXN0cyBhbiB1bmZvcmdldHRhYmxlIHNob3cuJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB3b3JrZmxvd1BhdGNoOiBbXG4gICAgICAgICAgICAgIHsgbGFiZWw6ICdWaXN1YWwgUG9zdGVyIFRoZW1lIChab2UpJywgc3RhdHVzOiAnV2FybSArIEJvbGQgQWNjZW50JywgdG9uZTogJ2dvb2QnIH0sXG4gICAgICAgICAgICAgIHsgbGFiZWw6ICdTdGFnZSBMaWdodGluZyBNb29kIChMZW8pJywgc3RhdHVzOiAnQW1iZXIgKyBDb3JhbCBQdWxzZScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgICB7IGxhYmVsOiAnVGVhbSBBbGlnbm1lbnQnLCBzdGF0dXM6ICdTaGFyZWQgVmlzaW9uIScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsM19yMycsXG4gICAgICAgIHN0ZXBCYWRnZTogJ1N0ZXAgMyBvZiAzIFx1MjAyMiBCcmlkZ2luZyBPcGVuLUVuZGVkIFF1ZXN0aW9uJyxcbiAgICAgICAgcHJvbXB0VGl0bGU6ICdBc2sgYSBicmlkZ2luZyBPcGVuLUVuZGVkIFF1ZXN0aW9uIHNvIFpvZSAmIExlbyBjby1jcmVhdGUgdGhlIGZpbmFsIFRlYW0gUmV0cm8gZGVjaXNpb246JyxcbiAgICAgICAgdmFndWVEcmFmdExhYmVsOiAnUm91Z2ggRmlyc3QgVGhvdWdodCcsXG4gICAgICAgIHZhZ3VlRHJhZnRUZXh0OiAnXCJDYW4geW91IGJvdGgganVzdCBhZ3JlZSB0byB1c2Ugb3JhbmdlP1wiJyxcbiAgICAgICAgc3BlYWtlcjogJ3pvZScsXG4gICAgICAgIHNwZWFrZXJOYW1lOiAnWm9lJyxcbiAgICAgICAgc3BlYWtlclJvbGU6ICdEZXNpZ24gTGVhZCcsXG4gICAgICAgIHNwZWFrZXJMaW5lOlxuICAgICAgICAgICdcIldhaXQgXHUyMDE0IHdoYXQgaWYgd2UgdXNlIHdhcm0gYW1iZXIgYW5kIGNvcmFsIHNwb3RsaWdodHMgZHVyaW5nIHRoZSB1cGJlYXQgbXVzaWMgY3Vlcz8gVGhhdCBtYXRjaGVzIG15IHBvc3RlciBwYWxldHRlIVwiJyxcbiAgICAgICAgaW5pdGlhbEV4cHJlc3Npb246IDIsXG4gICAgICAgIHNlY29uZGFyeVNwZWFrZXI6IHtcbiAgICAgICAgICBpZDogJ2xlbycsXG4gICAgICAgICAgbmFtZTogJ0xlbycsXG4gICAgICAgICAgcm9sZTogJ1N0YWdlICYgQXVkaW8gTGVhZCcsXG4gICAgICAgICAgaW5pdGlhbEV4cHJlc3Npb246IDEsXG4gICAgICAgICAgbGluZTogJ1wiT29oLCB3YXJtIGFtYmVyICsgZWxlY3RyaWMgY29yYWwgcHVsc2VzISBUaGF0IGFjdHVhbGx5IGxvb2tzIHdheSBjb29sZXIgdGhhbiByYW5kb20gbmVvbi5cIicsXG4gICAgICAgIH0sXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wzX3IzX2hhcnNoJyxcbiAgICAgICAgICAgIHRleHQ6ICdcIlNlZT8gV2h5IGNvdWxkblxcJ3QgeW91IHR3byBqdXN0IHRoaW5rIG9mIHRoYXQgdGVuIG1pbnV0ZXMgYWdvP1wiJyxcbiAgICAgICAgICAgIHRvbmU6ICdoYXJzaCcsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnU2FyY2FzdGljIEphYicsXG4gICAgICAgICAgICBzYWZldHlEZWx0YTogLTE1LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAyLFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiT3VjaC4uLiBraW5kIG9mIGtpbGxzIHRoZSBleGNpdGVtZW50LlwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMCxcbiAgICAgICAgICAgIHNlY29uZGFyeUV4cHJlc3Npb246IDAsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ05ldmVyIHVuZGVyY3V0IGEgYnJlYWt0aHJvdWdoIHdpdGggYSBzYXJjYXN0aWMgXCJ3aHkgY291bGRuXFwndCB5b3UgZWFybGllcj9cIiBDZWxlYnJhdGUgYW5kIGxvY2sgaW4gdGhlIHBsYW4hJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDNfcjNfYmFsYW5jZWQnLFxuICAgICAgICAgICAgdGV4dDogJ1wiTG92ZSB0aGF0IGJsZW5kISBXaGF0IG5leHQgc3RlcCBzaG91bGQgd2Ugd3JpdGUgb24gb3VyIFRlYW0gUmV0cm8gbm90ZSBzbyB5b3UgY2FuIHRlc3QgdGhlIGxpZ2h0aW5nICsgcG9zdGVyIGNvbG9ycyB0b2dldGhlcj9cIicsXG4gICAgICAgICAgICB0b25lOiAnYmFsYW5jZWQnLFxuICAgICAgICAgICAgc3R5bGVMYWJlbDogJ0JyaWRnaW5nIE9wZW4tRW5kZWQgUXVlc3Rpb24nLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IDE4LFxuICAgICAgICAgICAgcXVhbGl0eURlbHRhOiAxOCxcbiAgICAgICAgICAgIHRlYW1tYXRlUmVwbHk6XG4gICAgICAgICAgICAgICdcIkxldFxcJ3MgcHV0IGEgMTAtbWludXRlIGNvbG9yIHRlc3QgYWZ0ZXIgc2Nob29sIHRvbW9ycm93IG9uIHRoZSBSZXRybyBib2FyZCBcdTIwMTQgd2VcXCdyZSBnb2luZyB0byBjcnVzaCB0aGlzIHNob3djYXNlIVwiJyxcbiAgICAgICAgICAgIHRlYW1tYXRlRXhwcmVzc2lvbjogMixcbiAgICAgICAgICAgIHNlY29uZGFyeUV4cHJlc3Npb246IDIsXG4gICAgICAgICAgICBjb2FjaFRpcDpcbiAgICAgICAgICAgICAgJ1BoZW5vbWVuYWwhIFlvdXIgYnJpZGdpbmcgcXVlc3Rpb24gdHVybmVkIGEgY3JlYXRpdmUgY2xhc2ggaW50byBhIHJlYWwsIHNoYXJlZCBhY3Rpb24gaXRlbSB3aXRoIG1heGltdW0gdHJ1c3QgYW5kIHF1YWxpdHkhJyxcbiAgICAgICAgICAgIHNiaVNuaXBwZXQ6IHtcbiAgICAgICAgICAgICAgcGFydDogJ1EnLFxuICAgICAgICAgICAgICB0ZXh0OiAnV2hhdCBuZXh0IHN0ZXAgc2hvdWxkIHdlIHdyaXRlIG9uIG91ciBUZWFtIFJldHJvIG5vdGUgdG8gdGVzdCB0aGUgY29sb3JzIHRvZ2V0aGVyPycsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgd29ya2Zsb3dQYXRjaDogW1xuICAgICAgICAgICAgICB7IGxhYmVsOiAnVmlzdWFsIFBvc3RlciBUaGVtZSAoWm9lKScsIHN0YXR1czogJ0FwcHJvdmVkIFx1MjcxMycsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgICB7IGxhYmVsOiAnU3RhZ2UgTGlnaHRpbmcgTW9vZCAoTGVvKScsIHN0YXR1czogJ0FtYmVyICsgQ29yYWwgU3luYyBcdTI3MTMnLCB0b25lOiAnZ29vZCcgfSxcbiAgICAgICAgICAgICAgeyBsYWJlbDogJ1RlYW0gQWxpZ25tZW50Jywgc3RhdHVzOiAnUmV0cm8gTG9ja2VkIEluIFx1MjYwNScsIHRvbmU6ICdnb29kJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDNfcjNfdmFndWUnLFxuICAgICAgICAgICAgdGV4dDogJ1wiQ29vbCwgc291bmRzIGdvb2QuIEFyZSB3ZSBkb25lP1wiJyxcbiAgICAgICAgICAgIHRvbmU6ICd2YWd1ZScsXG4gICAgICAgICAgICBzdHlsZUxhYmVsOiAnUnVzaGVkIFdyYXAtVXAnLFxuICAgICAgICAgICAgc2FmZXR5RGVsdGE6IDIsXG4gICAgICAgICAgICBxdWFsaXR5RGVsdGE6IC04LFxuICAgICAgICAgICAgdGVhbW1hdGVSZXBseTpcbiAgICAgICAgICAgICAgJ1wiV2FpdCBcdTIwMTQgd2hvXFwncyBicmluZ2luZyB0aGUgY29sb3Igc3dhdGNoZXMgdG9tb3Jyb3c/XCInLFxuICAgICAgICAgICAgdGVhbW1hdGVFeHByZXNzaW9uOiAxLFxuICAgICAgICAgICAgc2Vjb25kYXJ5RXhwcmVzc2lvbjogMSxcbiAgICAgICAgICAgIGNvYWNoVGlwOlxuICAgICAgICAgICAgICAnRW5kaW5nIHRvbyBxdWlja2x5IHNraXBzIHRoZSBjb25jcmV0ZSBuZXh0IHN0ZXAhIEEgcXVpY2sgb3Blbi1lbmRlZCBjaGVjay1pbiBsb2NrcyBpbiBvd25lcnNoaXAuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIENPTkNFUFRfUE9QVVBTLFxuICBMRVZFTFMsXG4gIFRVVE9SSUFMX1RSWV9DQVJEUyxcbn0gZnJvbSAnLi4vZGF0YS9jdXJyaWN1bHVtJztcbmltcG9ydCB0eXBlIHtcbiAgQWN0aXZlUm91bmRGZWVkYmFjayxcbiAgQ29uY2VwdElkLFxuICBFeHByZXNzaW9uSW5kZXgsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMZXZlbERhdGEsXG4gIE1pbGVzdG9uZUJhbm5lckRhdGEsXG4gIFJvdW5kRGF0YSxcbiAgU2F2ZURhdGEsXG4gIFNiaUJ1aWxkZXJQYXJ0LFxuICBTY3JlZW5JZCxcbiAgVHV0b3JpYWxUcnlDYXJkLFxuICBXb3JrZmxvd0NhcmRJdGVtLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFNmeEtleSB9IGZyb20gJy4vQXVkaW9Db250cm9sbGVyJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdHV0b3JpYWxEb25lOiBmYWxzZSxcbiAgdW5sb2NrZWRMZXZlbHM6IFsxXSxcbiAgY29tcGxldGVkTGV2ZWxzOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgYmVzdFNjb3JlOiAwLFxuICB0cm9waGllc0Vhcm5lZDogW10sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIEVuZ2luZUV2ZW50cyB7XG4gIGNoYW5nZTogKCkgPT4gdm9pZDtcbiAgc2Z4OiAoa2V5OiBTZnhLZXkpID0+IHZvaWQ7XG4gIGNlbGVicmF0ZTogKGNvdW50PzogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZUVuZ2luZSBleHRlbmRzIEV2ZW50RW1pdHRlcjxFbmdpbmVFdmVudHM+IHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuSWQgPSAndGl0bGUnO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgbGV2ZWxJZCA9IDE7XG4gIHB1YmxpYyByb3VuZEluZGV4ID0gMDtcbiAgcHVibGljIHNhZmV0eSA9IDUwO1xuICBwdWJsaWMgcXVhbGl0eSA9IDUwO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gSW50ZXJhY3RpdmUgdHV0b3JpYWwgc3RhdGVcbiAgcHVibGljIHR1dG9yaWFsU3RlcCA9IDA7IC8vIDAgPSB3ZWxjb21lL3J1bGVzLCAxID0gaW50ZXJhY3RpdmUgZnVsY3J1bSB0cnktaXQsIDIgPSBTQkkgcHJldmlld1xuICBwdWJsaWMgdHV0b3JpYWxUcmllZElkczogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG4gIHB1YmxpYyBhY3RpdmVUdXRvcmlhbENhcmQ6IFR1dG9yaWFsVHJ5Q2FyZCB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEFjdGl2ZSBzY2VuYXJpbyBzdGF0ZVxuICBwdWJsaWMgY3VycmVudEV4cHJlc3Npb246IEV4cHJlc3Npb25JbmRleCA9IDA7XG4gIHB1YmxpYyBzZWNvbmRhcnlFeHByZXNzaW9uOiBFeHByZXNzaW9uSW5kZXggPSAwO1xuICBwdWJsaWMgY3VycmVudFdvcmtmbG93SXRlbXM6IFdvcmtmbG93Q2FyZEl0ZW1bXSA9IFtdO1xuICBwdWJsaWMgc2JpUGFydHM6IFNiaUJ1aWxkZXJQYXJ0W10gPSBbXTtcbiAgcHVibGljIHJvdW5kRmVlZGJhY2s6IEFjdGl2ZVJvdW5kRmVlZGJhY2sgfCBudWxsID0gbnVsbDtcblxuICAvLyBPdmVybGF5c1xuICBwdWJsaWMgYWN0aXZlQ29uY2VwdDogQ29uY2VwdElkIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBtaWxlc3RvbmVCYW5uZXI6IE1pbGVzdG9uZUJhbm5lckRhdGEgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICBwdWJsaWMgbXV0ZWQgPSBmYWxzZTtcblxuICAvLyBQZXJzaXN0ZWQgcHJvZ3Jlc3NcbiAgcHVibGljIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PignZmVlZGJhY2tfZnVsY3J1bV9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgICAuLi5yYXcsXG4gICAgICAgIHVubG9ja2VkTGV2ZWxzOiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZExldmVscykgJiYgcmF3LnVubG9ja2VkTGV2ZWxzLmxlbmd0aCA+IDBcbiAgICAgICAgICA/IHJhdy51bmxvY2tlZExldmVscy5maWx0ZXIoKG4pID0+IE51bWJlci5pc0Zpbml0ZShuKSlcbiAgICAgICAgICA6IFsxXSxcbiAgICAgICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRMZXZlbHMpXG4gICAgICAgICAgPyByYXcuY29tcGxldGVkTGV2ZWxzLmZpbHRlcigobikgPT4gTnVtYmVyLmlzRmluaXRlKG4pKVxuICAgICAgICAgIDogW10sXG4gICAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyYXcuc2VlbkNvbmNlcHRzKSA/IHJhdy5zZWVuQ29uY2VwdHMgOiBbXSxcbiAgICAgICAgdHJvcGhpZXNFYXJuZWQ6IEFycmF5LmlzQXJyYXkocmF3LnRyb3BoaWVzRWFybmVkKVxuICAgICAgICAgID8gcmF3LnRyb3BoaWVzRWFybmVkLmZpbHRlcigobikgPT4gTnVtYmVyLmlzRmluaXRlKG4pKVxuICAgICAgICAgIDogW10sXG4gICAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U2NvcmUpID8gTnVtYmVyKHJhdy5iZXN0U2NvcmUpIDogMCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIGZlZWRiYWNrX2Z1bGNydW1fc2F2ZTogdGhpcy5zYXZlLFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICAgKTtcblxuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKSB7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0KCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnZmVlZGJhY2tfZnVsY3J1bV9zYXZlJywgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50TGV2ZWwoKTogTGV2ZWxEYXRhIHtcbiAgICByZXR1cm4gTEVWRUxTLmZpbmQoKGwpID0+IGwuaWQgPT09IHRoaXMubGV2ZWxJZCkgPz8gTEVWRUxTWzBdO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRSb3VuZCgpOiBSb3VuZERhdGEge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICByZXR1cm4gbGV2ZWwucm91bmRzW01hdGgubWluKHRoaXMucm91bmRJbmRleCwgbGV2ZWwucm91bmRzLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEZyb21UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzZWxlY3QnKTtcbiAgICBpZiAoIXRoaXMuc2F2ZS50dXRvcmlhbERvbmUpIHtcbiAgICAgIHRoaXMuc3RhcnRUdXRvcmlhbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm9wZW5MZXZlbFNlbGVjdCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3R1dG9yaWFsJztcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy50dXRvcmlhbFRyaWVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5hY3RpdmVUdXRvcmlhbENhcmQgPSBudWxsO1xuICAgIHRoaXMuc2FmZXR5ID0gNTA7XG4gICAgdGhpcy5xdWFsaXR5ID0gNTA7XG4gICAgdGhpcy5jdXJyZW50RXhwcmVzc2lvbiA9IDE7XG4gICAgdGhpcy5taWxlc3RvbmVCYW5uZXIgPSBudWxsO1xuICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gJ2Z1bGNydW1faW50cm8nO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3BvcHVwJyk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyB0cnlUdXRvcmlhbENhcmQoY2FyZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkID0gVFVUT1JJQUxfVFJZX0NBUkRTLmZpbmQoKGMpID0+IGMuaWQgPT09IGNhcmRJZCk7XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVUdXRvcmlhbENhcmQgPSBjYXJkO1xuICAgIHRoaXMudHV0b3JpYWxUcmllZElkcy5hZGQoY2FyZElkKTtcbiAgICB0aGlzLnNhZmV0eSA9IGNhcmQuc2FmZXR5O1xuICAgIHRoaXMucXVhbGl0eSA9IGNhcmQucXVhbGl0eTtcbiAgICB0aGlzLmN1cnJlbnRFeHByZXNzaW9uID0gY2FyZC5tYXlhRXhwcmVzc2lvbjtcblxuICAgIGlmIChjYXJkLnRvbmUgPT09ICdiYWxhbmNlZCcpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2dvb2QnKTtcbiAgICAgIHRoaXMuZW1pdCgnY2VsZWJyYXRlJywgMjQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICd3YXJuJyk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgbmV4dFR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzdGVwJyk7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgMikge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgICB0aGlzLnNhZmV0eSA9IDg2O1xuICAgICAgICB0aGlzLnF1YWxpdHkgPSA4NjtcbiAgICAgICAgdGhpcy5jdXJyZW50RXhwcmVzc2lvbiA9IDI7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNhdmUudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICAgIHRoaXMucGVyc2lzdCgpO1xuICAgICAgdGhpcy5zdGFydExldmVsKDEpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvcGVuTGV2ZWxTZWxlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnbGV2ZWxfc2VsZWN0JztcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgIHRoaXMubWlsZXN0b25lQmFubmVyID0gbnVsbDtcbiAgICB0aGlzLnJvdW5kRmVlZGJhY2sgPSBudWxsO1xuICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2VsZWN0Jyk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydExldmVsKGxldmVsSWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTLmZpbmQoKGwpID0+IGwuaWQgPT09IGxldmVsSWQpID8/IExFVkVMU1swXTtcbiAgICB0aGlzLmxldmVsSWQgPSBsZXZlbC5pZDtcbiAgICB0aGlzLnJvdW5kSW5kZXggPSAwO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2FmZXR5ID0gbGV2ZWwuc3RhcnRTYWZldHk7XG4gICAgdGhpcy5xdWFsaXR5ID0gbGV2ZWwuc3RhcnRRdWFsaXR5O1xuICAgIHRoaXMuc2JpUGFydHMgPSBbXTtcbiAgICB0aGlzLnJvdW5kRmVlZGJhY2sgPSBudWxsO1xuICAgIHRoaXMubWlsZXN0b25lQmFubmVyID0gbnVsbDtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuY3VycmVudFdvcmtmbG93SXRlbXMgPSBsZXZlbC53b3JrZmxvdy5pdGVtcy5tYXAoKGl0ZW0pID0+ICh7IC4uLml0ZW0gfSkpO1xuXG4gICAgY29uc3QgZmlyc3RSb3VuZCA9IGxldmVsLnJvdW5kc1swXTtcbiAgICB0aGlzLmN1cnJlbnRFeHByZXNzaW9uID0gZmlyc3RSb3VuZC5pbml0aWFsRXhwcmVzc2lvbjtcbiAgICB0aGlzLnNlY29uZGFyeUV4cHJlc3Npb24gPSBmaXJzdFJvdW5kLnNlY29uZGFyeVNwZWFrZXI/LmluaXRpYWxFeHByZXNzaW9uID8/IDA7XG5cbiAgICAvLyBBdXRvbWF0aWNhbGx5IHRyaWdnZXIgY29uY2VwdCBwb3B1cCBmb3IgdGhpcyBsZXZlbCdzIG5ldyBzeXN0ZW0vcnVsZVxuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IGxldmVsLmNvbmNlcHRQb3B1cElkO1xuICAgIGlmICghdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhsZXZlbC5jb25jZXB0UG9wdXBJZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChsZXZlbC5jb25jZXB0UG9wdXBJZCk7XG4gICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzZngnLCAncG9wdXAnKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NDb25jZXB0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0KSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzZWxlY3QnKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHVibGljIG9wZW5Db25jZXB0R3VpZGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndHV0b3JpYWwnKSB7XG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSAnZnVsY3J1bV9pbnRybyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCkuY29uY2VwdFBvcHVwSWQ7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3BvcHVwJyk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVHbG9zc2FyeShvcGVuPzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gb3BlbiA/PyAhdGhpcy5nbG9zc2FyeU9wZW47XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2VsZWN0Jyk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RPcHRpb24oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlQ29uY2VwdCB8fCB0aGlzLm1pbGVzdG9uZUJhbm5lciB8fCB0aGlzLnJvdW5kRmVlZGJhY2spIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgcm91bmQgPSB0aGlzLmdldEN1cnJlbnRSb3VuZCgpO1xuICAgIGNvbnN0IG9wdGlvbiA9IHJvdW5kLm9wdGlvbnNbaW5kZXhdO1xuICAgIGlmICghb3B0aW9uKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmV2U2FmZXR5ID0gdGhpcy5zYWZldHk7XG4gICAgY29uc3QgcHJldlF1YWxpdHkgPSB0aGlzLnF1YWxpdHk7XG4gICAgdGhpcy5zYWZldHkgPSBNYXRoLm1heCg1LCBNYXRoLm1pbigxMDAsIHByZXZTYWZldHkgKyBvcHRpb24uc2FmZXR5RGVsdGEpKTtcbiAgICB0aGlzLnF1YWxpdHkgPSBNYXRoLm1heCg1LCBNYXRoLm1pbigxMDAsIHByZXZRdWFsaXR5ICsgb3B0aW9uLnF1YWxpdHlEZWx0YSkpO1xuICAgIHRoaXMuY3VycmVudEV4cHJlc3Npb24gPSBvcHRpb24udGVhbW1hdGVFeHByZXNzaW9uO1xuICAgIGlmIChvcHRpb24uc2Vjb25kYXJ5RXhwcmVzc2lvbiAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICB0aGlzLnNlY29uZGFyeUV4cHJlc3Npb24gPSBvcHRpb24uc2Vjb25kYXJ5RXhwcmVzc2lvbjtcbiAgICB9XG5cbiAgICBpZiAob3B0aW9uLnRvbmUgPT09ICdiYWxhbmNlZCcpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwICsgTWF0aC5yb3VuZCgodGhpcy5zYWZldHkgKyB0aGlzLnF1YWxpdHkpICogMC41KTtcbiAgICAgIGlmIChvcHRpb24uc2JpU25pcHBldCkge1xuICAgICAgICB0aGlzLnNiaVBhcnRzLnB1c2gob3B0aW9uLnNiaVNuaXBwZXQpO1xuICAgICAgfVxuICAgICAgaWYgKG9wdGlvbi53b3JrZmxvd1BhdGNoKSB7XG4gICAgICAgIHRoaXMuY3VycmVudFdvcmtmbG93SXRlbXMgPSBvcHRpb24ud29ya2Zsb3dQYXRjaC5tYXAoKGkpID0+ICh7IC4uLmkgfSkpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZ29vZCcpO1xuICAgICAgaWYgKHRoaXMuc2FmZXR5ID49IDgwICYmIHRoaXMucXVhbGl0eSA+PSA4MCkge1xuICAgICAgICB0aGlzLmVtaXQoJ2NlbGVicmF0ZScsIDIyKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnd2FybicpO1xuICAgIH1cblxuICAgIHRoaXMucm91bmRGZWVkYmFjayA9IHtcbiAgICAgIG9wdGlvbixcbiAgICAgIGNhblJldHJ5OiBvcHRpb24udG9uZSAhPT0gJ2JhbGFuY2VkJyxcbiAgICB9O1xuICAgIHRoaXMucGVyc2lzdCgpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgcmV0cnlSb3VuZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucm91bmRGZWVkYmFjaykgcmV0dXJuO1xuICAgIGNvbnN0IG9wdGlvbiA9IHRoaXMucm91bmRGZWVkYmFjay5vcHRpb247XG4gICAgLy8gUmVzdG9yZSBnYXVnZXMgdG8gcHJlLW1pc3Rha2UgdmFsdWVzIHNvIHRoZSBwbGF5ZXIgY2FuIGNsZWFubHkgdHJ5IHRoZSBiYWxhbmNlZCBhcHByb2FjaFxuICAgIHRoaXMuc2FmZXR5ID0gTWF0aC5tYXgoNSwgTWF0aC5taW4oMTAwLCB0aGlzLnNhZmV0eSAtIG9wdGlvbi5zYWZldHlEZWx0YSkpO1xuICAgIHRoaXMucXVhbGl0eSA9IE1hdGgubWF4KDUsIE1hdGgubWluKDEwMCwgdGhpcy5xdWFsaXR5IC0gb3B0aW9uLnF1YWxpdHlEZWx0YSkpO1xuICAgIGNvbnN0IHJvdW5kID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICB0aGlzLmN1cnJlbnRFeHByZXNzaW9uID0gcm91bmQuaW5pdGlhbEV4cHJlc3Npb247XG4gICAgdGhpcy5zZWNvbmRhcnlFeHByZXNzaW9uID0gcm91bmQuc2Vjb25kYXJ5U3BlYWtlcj8uaW5pdGlhbEV4cHJlc3Npb24gPz8gMDtcbiAgICB0aGlzLnJvdW5kRmVlZGJhY2sgPSBudWxsO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NlbGVjdCcpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVJvdW5kKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yb3VuZEZlZWRiYWNrKSByZXR1cm47XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMucm91bmRGZWVkYmFjayA9IG51bGw7XG5cbiAgICBpZiAodGhpcy5yb3VuZEluZGV4ICsgMSA8IGxldmVsLnJvdW5kcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMucm91bmRJbmRleCArPSAxO1xuICAgICAgY29uc3QgbmV4dFJvdW5kID0gbGV2ZWwucm91bmRzW3RoaXMucm91bmRJbmRleF07XG4gICAgICB0aGlzLmN1cnJlbnRFeHByZXNzaW9uID0gbmV4dFJvdW5kLmluaXRpYWxFeHByZXNzaW9uO1xuICAgICAgdGhpcy5zZWNvbmRhcnlFeHByZXNzaW9uID0gbmV4dFJvdW5kLnNlY29uZGFyeVNwZWFrZXI/LmluaXRpYWxFeHByZXNzaW9uID8/IDA7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdzdGVwJyk7XG4gICAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIExldmVsIGNvbXBsZXRlISBVbmxvY2sgbmV4dCBsZXZlbCAmIGF3YXJkIFRydXN0IFRyb3BoeSBtaWxlc3RvbmUgYmFubmVyXG4gICAgaWYgKCF0aGlzLnNhdmUuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGxldmVsLmlkKSkge1xuICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZExldmVscy5wdXNoKGxldmVsLmlkKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnNhdmUudHJvcGhpZXNFYXJuZWQuaW5jbHVkZXMobGV2ZWwuaWQpKSB7XG4gICAgICB0aGlzLnNhdmUudHJvcGhpZXNFYXJuZWQucHVzaChsZXZlbC5pZCk7XG4gICAgfVxuICAgIGNvbnN0IG5leHRMZXZlbElkID0gbGV2ZWwuaWQgKyAxO1xuICAgIGlmIChcbiAgICAgIExFVkVMUy5zb21lKChsKSA9PiBsLmlkID09PSBuZXh0TGV2ZWxJZCkgJiZcbiAgICAgICF0aGlzLnNhdmUudW5sb2NrZWRMZXZlbHMuaW5jbHVkZXMobmV4dExldmVsSWQpXG4gICAgKSB7XG4gICAgICB0aGlzLnNhdmUudW5sb2NrZWRMZXZlbHMucHVzaChuZXh0TGV2ZWxJZCk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNHcmFuZFZpY3RvcnkgPSBsZXZlbC5pZCA9PT0gTEVWRUxTW0xFVkVMUy5sZW5ndGggLSAxXS5pZDtcbiAgICB0aGlzLm1pbGVzdG9uZUJhbm5lciA9IHtcbiAgICAgIGxldmVsSWQ6IGxldmVsLmlkLFxuICAgICAgdHJvcGh5VGl0bGU6IGxldmVsLnRyb3BoeVRpdGxlLFxuICAgICAgc3VidGl0bGU6IGlzR3JhbmRWaWN0b3J5XG4gICAgICAgID8gJ0FsbCAzIExlYWRlcnNoaXAgU2NlbmFyaW9zIE1hc3RlcmVkISdcbiAgICAgICAgOiBgTGV2ZWwgJHtsZXZlbC5pZH0gTWFzdGVyZWQgXHUyMDIyIExldmVsICR7bmV4dExldmVsSWR9IFVubG9ja2VkIWAsXG4gICAgICB0YWtlYXdheTogbGV2ZWwudHJvcGh5VGFrZWF3YXksXG4gICAgICBzYWZldHk6IHRoaXMuc2FmZXR5LFxuICAgICAgcXVhbGl0eTogdGhpcy5xdWFsaXR5LFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBpc0dyYW5kVmljdG9yeSxcbiAgICB9O1xuICAgIHRoaXMucGVyc2lzdCgpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3Ryb3BoeScpO1xuICAgIHRoaXMuZW1pdCgnY2VsZWJyYXRlJywgNjgpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc01pbGVzdG9uZShnb05leHQgPSB0cnVlKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm1pbGVzdG9uZUJhbm5lcikgcmV0dXJuO1xuICAgIGNvbnN0IGZpbmlzaGVkSWQgPSB0aGlzLm1pbGVzdG9uZUJhbm5lci5sZXZlbElkO1xuICAgIGNvbnN0IGlzR3JhbmQgPSB0aGlzLm1pbGVzdG9uZUJhbm5lci5pc0dyYW5kVmljdG9yeTtcbiAgICB0aGlzLm1pbGVzdG9uZUJhbm5lciA9IG51bGw7XG5cbiAgICBpZiAoZ29OZXh0ICYmICFpc0dyYW5kKSB7XG4gICAgICBjb25zdCBuZXh0SWQgPSBmaW5pc2hlZElkICsgMTtcbiAgICAgIGlmIChMRVZFTFMuc29tZSgobCkgPT4gbC5pZCA9PT0gbmV4dElkKSkge1xuICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwobmV4dElkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChpc0dyYW5kICYmIGdvTmV4dCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICd0cm9waHknKTtcbiAgICAgIHRoaXMuZW1pdCgnY2VsZWJyYXRlJywgNjApO1xuICAgICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm9wZW5MZXZlbFNlbGVjdCgpO1xuICB9XG5cbiAgcHVibGljIGdldENvbmNlcHREYXRhKCkge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZUNvbmNlcHQgPyBDT05DRVBUX1BPUFVQU1t0aGlzLmFjdGl2ZUNvbmNlcHRdIDogbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGV2ZWxJZDogdGhpcy5sZXZlbElkLFxuICAgICAgcm91bmRJbmRleDogdGhpcy5yb3VuZEluZGV4LFxuICAgICAgc2FmZXR5OiB0aGlzLnNhZmV0eSxcbiAgICAgIHF1YWxpdHk6IHRoaXMucXVhbGl0eSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICB0dXRvcmlhbERvbmU6IHRoaXMuc2F2ZS50dXRvcmlhbERvbmUsXG4gICAgICB1bmxvY2tlZExldmVsczogWy4uLnRoaXMuc2F2ZS51bmxvY2tlZExldmVsc10sXG4gICAgICBjb21wbGV0ZWRMZXZlbHM6IFsuLi50aGlzLnNhdmUuY29tcGxldGVkTGV2ZWxzXSxcbiAgICAgIHRyb3BoaWVzRWFybmVkOiBbLi4udGhpcy5zYXZlLnRyb3BoaWVzRWFybmVkXSxcbiAgICAgIGFjdGl2ZUNvbmNlcHQ6IHRoaXMuYWN0aXZlQ29uY2VwdCxcbiAgICAgIHNob3dpbmdNaWxlc3RvbmU6IEJvb2xlYW4odGhpcy5taWxlc3RvbmVCYW5uZXIpLFxuICAgICAgZ2xvc3NhcnlPcGVuOiB0aGlzLmdsb3NzYXJ5T3BlbixcbiAgICAgIG11dGVkOiB0aGlzLm11dGVkLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGxheWVyOiB7IHg6IHRoaXMuc2FmZXR5LCB5OiB0aGlzLnF1YWxpdHkgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgR0xPU1NBUllfRU5UUklFUywgTEVWRUxTLCBUVVRPUklBTF9UUllfQ0FSRFMgfSBmcm9tICcuLi9kYXRhL2N1cnJpY3VsdW0nO1xuaW1wb3J0IHR5cGUgeyBDaGFyYWN0ZXJJZCwgRXhwcmVzc2lvbkluZGV4IH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBHYW1lRW5naW5lIH0gZnJvbSAnLi4vZ2FtZS9HYW1lRW5naW5lJztcbmltcG9ydCB0eXBlIHsgU3R1ZGlvQ2FudmFzIH0gZnJvbSAnLi4vY2FudmFzL1N0dWRpb0NhbnZhcyc7XG5cbmNvbnN0IFBPUlRSQUlUX1NIRUVUOiBSZWNvcmQ8Q2hhcmFjdGVySWQsIHN0cmluZz4gPSB7XG4gIG1heWE6ICdhc3NldHMvc3ByaXRlcy9tYXlhX3NoZWV0XzR4MS5wbmcnLFxuICBsZW86ICdhc3NldHMvc3ByaXRlcy9sZW9fc2hlZXRfNHgxLnBuZycsXG4gIHpvZTogJ2Fzc2V0cy9zcHJpdGVzL3pvZV9zaGVldF80eDEucG5nJyxcbn07XG5cbmNvbnN0IEVYUFJFU1NJT05fQkdfWDogUmVjb3JkPEV4cHJlc3Npb25JbmRleCwgc3RyaW5nPiA9IHtcbiAgMDogJzAlJyxcbiAgMTogJzMzLjMzMzMlJyxcbiAgMjogJzY2LjY2NjclJyxcbn07XG5cbmZ1bmN0aW9uIGVzY2FwZUh0bWwodGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAucmVwbGFjZSgvPi9nLCAnJmd0OycpXG4gICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbn1cblxuZXhwb3J0IGNsYXNzIFN0dWRpb1VJIHtcbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmdpbmU6IEdhbWVFbmdpbmU7XG4gIHByaXZhdGUgY2FudmFzOiBTdHVkaW9DYW52YXM7XG4gIHByaXZhdGUgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uRmlyc3RHZXN0dXJlOiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHJvb3Q6IEhUTUxFbGVtZW50LFxuICAgIGVuZ2luZTogR2FtZUVuZ2luZSxcbiAgICBjYW52YXM6IFN0dWRpb0NhbnZhcyxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQsXG4gICAgb25GaXJzdEdlc3R1cmU6ICgpID0+IHZvaWQsXG4gICkge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgdGhpcy5vblRvZ2dsZU11dGUgPSBvblRvZ2dsZU11dGU7XG4gICAgdGhpcy5vbkZpcnN0R2VzdHVyZSA9IG9uRmlyc3RHZXN0dXJlO1xuXG4gICAgdGhpcy5yb290LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIHRoaXMub25GaXJzdEdlc3R1cmUoKTtcbiAgICAgIGNvbnN0IHRhcmdldCA9IChlLnRhcmdldCBhcyBIVE1MRWxlbWVudCkuY2xvc2VzdDxIVE1MRWxlbWVudD4oJ1tkYXRhLWFjdGlvbl0nKTtcbiAgICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgICB0aGlzLmhhbmRsZUFjdGlvbih0YXJnZXQuZGF0YXNldC5hY3Rpb24gfHwgJycsIHRhcmdldC5kYXRhc2V0LnZhbHVlIHx8ICcnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQWN0aW9uKGFjdGlvbjogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogdm9pZCB7XG4gICAgc3dpdGNoIChhY3Rpb24pIHtcbiAgICAgIGNhc2UgJ3N0YXJ0LWdhbWUnOlxuICAgICAgICB0aGlzLmVuZ2luZS5zdGFydEZyb21UaXRsZSgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3N0YXJ0LXR1dG9yaWFsJzpcbiAgICAgICAgdGhpcy5lbmdpbmUuc3RhcnRUdXRvcmlhbCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3RyeS10dXRvcmlhbCc6XG4gICAgICAgIHRoaXMuZW5naW5lLnRyeVR1dG9yaWFsQ2FyZCh2YWx1ZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnbmV4dC10dXRvcmlhbCc6XG4gICAgICAgIHRoaXMuZW5naW5lLm5leHRUdXRvcmlhbFN0ZXAoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdvcGVuLWxldmVscyc6XG4gICAgICAgIHRoaXMuZW5naW5lLm9wZW5MZXZlbFNlbGVjdCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3N0YXJ0LWxldmVsJzpcbiAgICAgICAgdGhpcy5lbmdpbmUuc3RhcnRMZXZlbChOdW1iZXIodmFsdWUpKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdzZWxlY3Qtb3B0aW9uJzpcbiAgICAgICAgdGhpcy5lbmdpbmUuc2VsZWN0T3B0aW9uKE51bWJlcih2YWx1ZSkpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3JldHJ5LXJvdW5kJzpcbiAgICAgICAgdGhpcy5lbmdpbmUucmV0cnlSb3VuZCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2FkdmFuY2Utcm91bmQnOlxuICAgICAgICB0aGlzLmVuZ2luZS5hZHZhbmNlUm91bmQoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdkaXNtaXNzLWNvbmNlcHQnOlxuICAgICAgICB0aGlzLmVuZ2luZS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ29wZW4tY29uY2VwdCc6XG4gICAgICAgIHRoaXMuZW5naW5lLm9wZW5Db25jZXB0R3VpZGUoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd0b2dnbGUtZ2xvc3NhcnknOlxuICAgICAgICB0aGlzLmVuZ2luZS50b2dnbGVHbG9zc2FyeSgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2Nsb3NlLWdsb3NzYXJ5JzpcbiAgICAgICAgdGhpcy5lbmdpbmUudG9nZ2xlR2xvc3NhcnkoZmFsc2UpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21pbGVzdG9uZS1uZXh0JzpcbiAgICAgICAgdGhpcy5lbmdpbmUuZGlzbWlzc01pbGVzdG9uZSh0cnVlKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdtaWxlc3RvbmUtbGV2ZWxzJzpcbiAgICAgICAgdGhpcy5lbmdpbmUuZGlzbWlzc01pbGVzdG9uZShmYWxzZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndG9nZ2xlLW11dGUnOlxuICAgICAgICB0aGlzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgZSA9IHRoaXMuZW5naW5lO1xuICAgIGNvbnN0IGlzSGVyb1NjcmVlbiA9IGUuc2NyZWVuID09PSAndGl0bGUnIHx8IGUuc2NyZWVuID09PSAndmljdG9yeSc7XG4gICAgdGhpcy5jYW52YXMuc2V0TWV0cmljcyhlLnNhZmV0eSwgZS5xdWFsaXR5LCBpc0hlcm9TY3JlZW4pO1xuXG4gICAgbGV0IG1haW5IdG1sID0gJyc7XG4gICAgaWYgKGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBtYWluSHRtbCA9IHRoaXMucmVuZGVyVGl0bGVTY3JlZW4oKTtcbiAgICB9IGVsc2UgaWYgKGUuc2NyZWVuID09PSAndHV0b3JpYWwnKSB7XG4gICAgICBtYWluSHRtbCA9IHRoaXMucmVuZGVyVHV0b3JpYWxTY3JlZW4oKTtcbiAgICB9IGVsc2UgaWYgKGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIG1haW5IdG1sID0gdGhpcy5yZW5kZXJQbGF5aW5nU2NyZWVuKCk7XG4gICAgfSBlbHNlIGlmIChlLnNjcmVlbiA9PT0gJ2xldmVsX3NlbGVjdCcpIHtcbiAgICAgIG1haW5IdG1sID0gdGhpcy5yZW5kZXJMZXZlbFNlbGVjdFNjcmVlbigpO1xuICAgIH0gZWxzZSBpZiAoZS5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgbWFpbkh0bWwgPSB0aGlzLnJlbmRlclZpY3RvcnlTY3JlZW4oKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb25jZXB0SHRtbCA9IHRoaXMucmVuZGVyQ29uY2VwdE1vZGFsKCk7XG4gICAgY29uc3QgbWlsZXN0b25lSHRtbCA9IHRoaXMucmVuZGVyTWlsZXN0b25lTW9kYWwoKTtcbiAgICBjb25zdCBnbG9zc2FyeUh0bWwgPSB0aGlzLnJlbmRlckdsb3NzYXJ5TW9kYWwoKTtcblxuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3R1ZGlvLXNoZWxsXCI+XG4gICAgICAgICR7ZS5zY3JlZW4gIT09ICd0aXRsZScgPyB0aGlzLnJlbmRlclRvcEJhcigpIDogdGhpcy5yZW5kZXJUaXRsZVRvcENvbnRyb2xzKCl9XG4gICAgICAgIDxtYWluIGNsYXNzPVwic3R1ZGlvLW1haW4gJHtlLnNjcmVlbiA9PT0gJ3RpdGxlJyA/ICdzdHVkaW8tbWFpbi0tdGl0bGUnIDogJyd9XCI+XG4gICAgICAgICAgJHttYWluSHRtbH1cbiAgICAgICAgPC9tYWluPlxuICAgICAgICAke2NvbmNlcHRIdG1sfVxuICAgICAgICAke21pbGVzdG9uZUh0bWx9XG4gICAgICAgICR7Z2xvc3NhcnlIdG1sfVxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIC8vIFJlLWF0dGFjaCB0aGUgbGl2ZSBIVUQgQmFsYW5jZSBTY2FsZSBtaW5pLWNhbnZhcyB3aGVuIHByZXNlbnRcbiAgICBjb25zdCBodWRTY2FsZUVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTENhbnZhc0VsZW1lbnQ+KCcjaHVkLWZ1bGNydW0tY2FudmFzJyk7XG4gICAgdGhpcy5jYW52YXMuYXR0YWNoSHVkU2NhbGVDYW52YXMoaHVkU2NhbGVFbCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlVG9wQ29udHJvbHMoKTogc3RyaW5nIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuZW5naW5lLm11dGVkO1xuICAgIHJldHVybiBgXG4gICAgICA8aGVhZGVyIGNsYXNzPVwidGl0bGUtY29ybmVyLWJhclwiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwicGlsbC1idG5cIiBkYXRhLWFjdGlvbj1cInRvZ2dsZS1nbG9zc2FyeVwiIGFyaWEtbGFiZWw9XCJPcGVuIHBsYWluLWxhbmd1YWdlIGdsb3NzYXJ5XCI+XG4gICAgICAgICAgR2xvc3NhcnlcbiAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJwaWxsLWJ0blwiIGRhdGEtYWN0aW9uPVwidG9nZ2xlLW11dGVcIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIHNvdW5kXCI+XG4gICAgICAgICAgJHttdXRlZCA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvaGVhZGVyPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRvcEJhcigpOiBzdHJpbmcge1xuICAgIGNvbnN0IGUgPSB0aGlzLmVuZ2luZTtcbiAgICBjb25zdCBzaG93R2F1Z2VzID0gZS5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCBlLnNjcmVlbiA9PT0gJ3R1dG9yaWFsJztcbiAgICBjb25zdCBiYWxhbmNlU3RhdGUgPVxuICAgICAgTWF0aC5hYnMoZS5zYWZldHkgLSBlLnF1YWxpdHkpIDw9IDE0ICYmIGUuc2FmZXR5ID49IDcyICYmIGUucXVhbGl0eSA+PSA3MlxuICAgICAgICA/ICdIaWdoLVRydXN0IEJhbGFuY2UhJ1xuICAgICAgICA6IGUuc2FmZXR5IDwgZS5xdWFsaXR5IC0gMTRcbiAgICAgICAgICA/ICdUaWx0ZWQ6IFRvbyBIYXJzaCdcbiAgICAgICAgICA6IGUucXVhbGl0eSA8IGUuc2FmZXR5IC0gMTRcbiAgICAgICAgICAgID8gJ1RpbHRlZDogVG9vIFZhZ3VlJ1xuICAgICAgICAgICAgOiAnRmluZGluZyBCYWxhbmNlJztcblxuICAgIHJldHVybiBgXG4gICAgICA8aGVhZGVyIGNsYXNzPVwiaHVkLXRvcGJhclwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWJyYW5kLWdyb3VwXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInBpbGwtYnRuIHBpbGwtYnRuLS1zb2Z0XCIgZGF0YS1hY3Rpb249XCJvcGVuLWxldmVsc1wiPlxuICAgICAgICAgICAgTGV2ZWxzXG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtc2NvcmUtY2hpcFwiPlNjb3JlOiA8c3Ryb25nPiR7ZS5zY29yZX08L3N0cm9uZz48L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgICR7XG4gICAgICAgICAgc2hvd0dhdWdlc1xuICAgICAgICAgICAgPyBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1mdWxjcnVtLWJhclwiIGFyaWEtbGFiZWw9XCJUcnVzdCBhbmQgQ2xhcml0eSBHYXVnZXNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS1jb2wgZ2F1Z2UtY29sLS1zYWZldHlcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLWhlYWRlclwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F1Z2UtbmFtZVwiPlBzeWNob2xvZ2ljYWwgU2FmZXR5PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F1Z2UtdmFsXCI+JHtlLnNhZmV0eX0lPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLXRyYWNrXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLWZpbGwgZ2F1Z2UtZmlsbC0tc2FmZXR5XCIgc3R5bGU9XCJ3aWR0aDoke2Uuc2FmZXR5fSVcIj48L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zY2FsZS1jZW50ZXJcIiB0aXRsZT1cIiR7YmFsYW5jZVN0YXRlfVwiPlxuICAgICAgICAgICAgICA8Y2FudmFzIGlkPVwiaHVkLWZ1bGNydW0tY2FudmFzXCIgY2xhc3M9XCJodWQtc2NhbGUtY2FudmFzXCIgd2lkdGg9XCI5NlwiIGhlaWdodD1cIjU4XCI+PC9jYW52YXM+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXNjYWxlLXN0YXR1c1wiPiR7YmFsYW5jZVN0YXRlfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtY29sIGdhdWdlLWNvbC0tcXVhbGl0eVwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJnYXVnZS1uYW1lXCI+UHJvamVjdCBRdWFsaXR5PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F1Z2UtdmFsXCI+JHtlLnF1YWxpdHl9JTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS10cmFja1wiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS1maWxsIGdhdWdlLWZpbGwtLXF1YWxpdHlcIiBzdHlsZT1cIndpZHRoOiR7ZS5xdWFsaXR5fSVcIj48L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYFxuICAgICAgICAgICAgOiBgPGRpdiBjbGFzcz1cImh1ZC10aXRsZS1jZW50ZXJcIj5GZWVkYmFjayBGdWxjcnVtPC9kaXY+YFxuICAgICAgICB9XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1hY3Rpb25zLWdyb3VwXCI+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHNob3dHYXVnZXNcbiAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cInBpbGwtYnRuIHBpbGwtYnRuLS1zb2Z0XCIgZGF0YS1hY3Rpb249XCJvcGVuLWNvbmNlcHRcIj5HdWlkZTwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicGlsbC1idG4gcGlsbC1idG4tLXNvZnRcIiBkYXRhLWFjdGlvbj1cInRvZ2dsZS1nbG9zc2FyeVwiPkdsb3NzYXJ5PC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInBpbGwtYnRuIHBpbGwtYnRuLS1zb2Z0XCIgZGF0YS1hY3Rpb249XCJ0b2dnbGUtbXV0ZVwiPlxuICAgICAgICAgICAgJHtlLm11dGVkID8gJ011dGVkJyA6ICdTb3VuZCd9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9oZWFkZXI+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVTY3JlZW4oKTogc3RyaW5nIHtcbiAgICBjb25zdCBoYXNQcm9ncmVzcyA9IHRoaXMuZW5naW5lLnNhdmUudHV0b3JpYWxEb25lO1xuICAgIHJldHVybiBgXG4gICAgICA8c2VjdGlvbiBjbGFzcz1cInRpdGxlLWNhcmRcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJleWVicm93LXRhZ1wiPktcdTIwMTMxMiBUZWFtd29yayAmYW1wOyBMZWFkZXJzaGlwIFN0dWRpbzwvc3Bhbj5cbiAgICAgICAgPGgxIGNsYXNzPVwiZ2FtZS10aXRsZVwiPkZlZWRiYWNrIEZ1bGNydW08L2gxPlxuICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YnRpdGxlXCI+XG4gICAgICAgICAgQ2FyZSBwZXJzb25hbGx5LiBDaGFsbGVuZ2UgZGlyZWN0bHkuIFRyYW5zZm9ybSB2YWd1ZSBvciB0ZW5zZSBtb21lbnRzIGludG8gY2xlYXJcbiAgICAgICAgICA8c3Ryb25nPlNpdHVhdGlvblx1MjAxM0JlaGF2aW9yXHUyMDEzSW1wYWN0IChTQkkpPC9zdHJvbmc+IGZlZWRiYWNrIHNvIHlvdXIgd2hvbGUgdGVhbSB0aHJpdmVzLlxuICAgICAgICA8L3A+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBpbGxhcnNcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWNoaXAgcGlsbGFyLWNoaXAtLXNhZmV0eVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsYXItZG90XCI+PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+UHN5Y2hvbG9naWNhbCBTYWZldHk8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBpbGxhci1jaGlwIHBpbGxhci1jaGlwLS1xdWFsaXR5XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBpbGxhci1kb3RcIj48L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5Qcm9qZWN0IFF1YWxpdHk8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBpbGxhci1jaGlwIHBpbGxhci1jaGlwLS10cm9waHlcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbGFyLWRvdFwiPjwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuPiR7dGhpcy5lbmdpbmUuc2F2ZS50cm9waGllc0Vhcm5lZC5sZW5ndGh9LzMgVHJ1c3QgVHJvcGhpZXM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1jdGEtcm93XCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktYnRuIHByaW1hcnktYnRuLS1sZ1wiIGRhdGEtYWN0aW9uPVwic3RhcnQtZ2FtZVwiIGlkPVwic3RhcnQtYnRuXCI+XG4gICAgICAgICAgICAke2hhc1Byb2dyZXNzID8gJ0NvbnRpbnVlIFN0dWRpbycgOiAnU3RhcnQgSW50ZXJhY3RpdmUgVHV0b3JpYWwnfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBoYXNQcm9ncmVzc1xuICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWJ0blwiIGRhdGEtYWN0aW9uPVwic3RhcnQtdHV0b3JpYWxcIj5SZXBsYXkgVHV0b3JpYWw8L2J1dHRvbj5gXG4gICAgICAgICAgICAgIDogJydcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9zZWN0aW9uPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsU2NyZWVuKCk6IHN0cmluZyB7XG4gICAgY29uc3Qgc3RlcCA9IHRoaXMuZW5naW5lLnR1dG9yaWFsU3RlcDtcbiAgICBjb25zdCBhY3RpdmVDYXJkID0gdGhpcy5lbmdpbmUuYWN0aXZlVHV0b3JpYWxDYXJkO1xuICAgIGNvbnN0IHRyaWVkQmFsYW5jZWQgPSB0aGlzLmVuZ2luZS50dXRvcmlhbFRyaWVkSWRzLmhhcygndHV0X2JhbGFuY2VkJyk7XG5cbiAgICBpZiAoc3RlcCA9PT0gMCkge1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJzdHVkaW8tY2FyZCB0dXRvcmlhbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtdG9wLW1ldGFcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RlcC1waWxsXCI+SW50ZXJhY3RpdmUgVHV0b3JpYWwgXHUyMDIyIFN0ZXAgMSBvZiAzPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJoaW50LXRleHRcIj5QbGFpbi1sYW5ndWFnZSBsZWFkZXJzaGlwIGJhc2ljczwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbG9ndWUtcm93XCI+XG4gICAgICAgICAgICAke3RoaXMucmVuZGVyUG9ydHJhaXQoJ21heWEnLCAxLCAnTWF5YScsICdSb2JvdGljcyBDbHViJyl9XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlZWNoLWJ1YmJsZVwiPlxuICAgICAgICAgICAgICA8cCBjbGFzcz1cInNwZWVjaC10ZXh0XCI+XG4gICAgICAgICAgICAgICAgXCJXZWxjb21lIHRvIHRoZSBTdHVkaW8hIEdyZWF0IHRlYW1tYXRlcyBhdm9pZCBib3RoIDxzdHJvbmc+SGFyc2ggQXR0YWNrczwvc3Ryb25nPlxuICAgICAgICAgICAgICAgIGFuZCA8c3Ryb25nPlBvbGl0ZSBTaWxlbmNlPC9zdHJvbmc+LiBXYXRjaCB0aGUgQmFsYW5jZSBTY2FsZSB1cCB0b3AgXHUyMDE0IHlvdXIgZ29hbCBpc1xuICAgICAgICAgICAgICAgIHRvIHJhaXNlIDxzdHJvbmc+UHN5Y2hvbG9naWNhbCBTYWZldHk8L3N0cm9uZz4gYW5kIDxzdHJvbmc+UHJvamVjdCBRdWFsaXR5PC9zdHJvbmc+IHRvZ2V0aGVyIVwiXG4gICAgICAgICAgICAgIDwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1sZWdlbmQtZ3JpZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1ib3ggbGVnZW5kLWJveC0tc2FmZXR5XCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+UHN5Y2hvbG9naWNhbCBTYWZldHk8L3N0cm9uZz5cbiAgICAgICAgICAgICAgPHA+VGVhbW1hdGVzIGZlZWwgcmVzcGVjdGVkIGFuZCBzYWZlIHRvIHNwZWFrIHVwLCBhZG1pdCBtaXN0YWtlcywgYW5kIGFzayBmb3IgaGVscC48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdlbmQtYm94IGxlZ2VuZC1ib3gtLXF1YWxpdHlcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5Qcm9qZWN0IFF1YWxpdHk8L3N0cm9uZz5cbiAgICAgICAgICAgICAgPHA+VGhlIHRlYW0ncyByb2JvdCwgc2xpZGVzLCBvciBzaG93Y2FzZSB3b3JrIGlzIGNsZWFyLCB0ZXN0ZWQsIGFuZCByZWFkeSB0byBzaGluZS48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1mb290ZXItYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktYnRuXCIgZGF0YS1hY3Rpb249XCJuZXh0LXR1dG9yaWFsXCI+XG4gICAgICAgICAgICAgIFRyeSB0aGUgQmFsYW5jZSBTY2FsZSBcdTIxOTJcbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L3NlY3Rpb24+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGlmIChzdGVwID09PSAxKSB7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8c2VjdGlvbiBjbGFzcz1cInN0dWRpby1jYXJkIHR1dG9yaWFsLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC10b3AtbWV0YVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGVwLXBpbGxcIj5JbnRlcmFjdGl2ZSBUdXRvcmlhbCBcdTIwMjIgU3RlcCAyIG9mIDM8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImhpbnQtdGV4dFwiPlRhcCBlYWNoIGNhcmQgdG8gd2F0Y2ggdGhlIGZ1bGNydW0gcmVhY3QhPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cInNlY3Rpb24taGVhZGluZ1wiPlRlc3QgMyBXYXlzIHRvIFJlcGx5IHRvIE1heWE8L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwic2VjdGlvbi1zdWJcIj5cbiAgICAgICAgICAgIE1heWEgZm9yZ290IHRvIHRlc3QgdGhlIHJvYm90J3Mgc3RvcCBzZW5zb3IgYmVmb3JlIEZyaWRheSdzIGRlbW8uIFRhcCB0aGUgY2FyZHMgYmVsb3cgdG8gc2VlIGhvdyBlYWNoIHJlcGx5IG1vdmVzIHRoZSBzY2FsZTpcbiAgICAgICAgICA8L3A+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbG9ndWUtcm93IGRpYWxvZ3VlLXJvdy0tY29tcGFjdFwiPlxuICAgICAgICAgICAgJHt0aGlzLnJlbmRlclBvcnRyYWl0KCdtYXlhJywgdGhpcy5lbmdpbmUuY3VycmVudEV4cHJlc3Npb24sICdNYXlhJywgJ1JvYm90aWNzIENsdWInKX1cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVlY2gtYnViYmxlICR7YWN0aXZlQ2FyZCA/IGBzcGVlY2gtYnViYmxlLS0ke2FjdGl2ZUNhcmQudG9uZX1gIDogJyd9XCI+XG4gICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgYWN0aXZlQ2FyZFxuICAgICAgICAgICAgICAgICAgPyBgXG4gICAgICAgICAgICAgICAgICAgIDxzdHJvbmcgY2xhc3M9XCJidWJibGUtcmVzdWx0LXRpdGxlXCI+JHtlc2NhcGVIdG1sKGFjdGl2ZUNhcmQucmVzdWx0VGl0bGUpfTwvc3Ryb25nPlxuICAgICAgICAgICAgICAgICAgICA8cCBjbGFzcz1cInNwZWVjaC10ZXh0XCI+JHtlc2NhcGVIdG1sKGFjdGl2ZUNhcmQucmVzdWx0VGV4dCl9PC9wPlxuICAgICAgICAgICAgICAgICAgYFxuICAgICAgICAgICAgICAgICAgOiBgPHAgY2xhc3M9XCJzcGVlY2gtdGV4dFwiPlwiVGFwIGFueSByZXBseSBjYXJkIGJlbG93IHRvIHRlc3QgaG93IGl0IGZlZWxzIFx1MjAxNCBhbmQgdHJ5IHRoZSBCYWxhbmNlZCBTQkkgY2FyZCB0byBsZXZlbCB0aGUgZnVsY3J1bSFcIjwvcD5gXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1ncmlkXCI+XG4gICAgICAgICAgICAke1RVVE9SSUFMX1RSWV9DQVJEUy5tYXAoKGNhcmQpID0+IHtcbiAgICAgICAgICAgICAgY29uc3Qgc2VsZWN0ZWQgPSBhY3RpdmVDYXJkPy5pZCA9PT0gY2FyZC5pZDtcbiAgICAgICAgICAgICAgY29uc3QgdHJpZWQgPSB0aGlzLmVuZ2luZS50dXRvcmlhbFRyaWVkSWRzLmhhcyhjYXJkLmlkKTtcbiAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICBjbGFzcz1cImNob2ljZS1jYXJkICR7c2VsZWN0ZWQgPyAnY2hvaWNlLWNhcmQtLXNlbGVjdGVkJyA6ICcnfSAke3RyaWVkID8gYGNob2ljZS1jYXJkLS10cmllZC0ke2NhcmQudG9uZX1gIDogJyd9XCJcbiAgICAgICAgICAgICAgICAgIGRhdGEtYWN0aW9uPVwidHJ5LXR1dG9yaWFsXCJcbiAgICAgICAgICAgICAgICAgIGRhdGEtdmFsdWU9XCIke2NhcmQuaWR9XCJcbiAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS1raWNrZXJcIj4ke2VzY2FwZUh0bWwoY2FyZC5sYWJlbCl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtcXVvdGVcIj4ke2VzY2FwZUh0bWwoY2FyZC5xdW90ZSl9PC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgfSkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1mb290ZXItYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICBjbGFzcz1cInByaW1hcnktYnRuXCJcbiAgICAgICAgICAgICAgZGF0YS1hY3Rpb249XCJuZXh0LXR1dG9yaWFsXCJcbiAgICAgICAgICAgICAgJHshdHJpZWRCYWxhbmNlZCA/ICcnIDogJyd9XG4gICAgICAgICAgICA+XG4gICAgICAgICAgICAgICR7dHJpZWRCYWxhbmNlZCA/ICdBd2Vzb21lISBMZWFybiBTQkkgKyBRdWVzdGlvbnMgXHUyMTkyJyA6ICdDb250aW51ZSB0byBTQkkgUHJldmlldyBcdTIxOTInfVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvc2VjdGlvbj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwic3R1ZGlvLWNhcmQgdHV0b3JpYWwtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC10b3AtbWV0YVwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RlcC1waWxsXCI+SW50ZXJhY3RpdmUgVHV0b3JpYWwgXHUyMDIyIFN0ZXAgMyBvZiAzPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaGludC10ZXh0XCI+WW91ciA0LXBhcnQgbGVhZGVyc2hpcCB0b29sa2l0PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGgyIGNsYXNzPVwic2VjdGlvbi1oZWFkaW5nXCI+SG93IEV2ZXJ5IENvbnZlcnNhdGlvbiBXb3JrczwvaDI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzYmktcm9hZG1hcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzYmktcGlsbC1jYXJkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNiaS1sZXR0ZXJcIj5TPC9zcGFuPlxuICAgICAgICAgICAgPGRpdj48c3Ryb25nPlNpdHVhdGlvbjwvc3Ryb25nPjxwPk5hbWUgd2hlbiAmYW1wOyB3aGVyZSBpdCBoYXBwZW5lZC48L3A+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNiaS1waWxsLWNhcmRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2JpLWxldHRlclwiPkI8L3NwYW4+XG4gICAgICAgICAgICA8ZGl2PjxzdHJvbmc+QmVoYXZpb3I8L3N0cm9uZz48cD5EZXNjcmliZSBvbmx5IGNsZWFyLCBvYnNlcnZhYmxlIGZhY3RzLjwvcD48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2JpLXBpbGwtY2FyZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzYmktbGV0dGVyXCI+STwvc3Bhbj5cbiAgICAgICAgICAgIDxkaXY+PHN0cm9uZz5JbXBhY3Q8L3N0cm9uZz48cD5FeHBsYWluIGhvdyBpdCBhZmZlY3RzIHRoZSB0ZWFtIG9yIHByb2plY3QuPC9wPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzYmktcGlsbC1jYXJkIHNiaS1waWxsLWNhcmQtLXFcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2JpLWxldHRlclwiPj88L3NwYW4+XG4gICAgICAgICAgICA8ZGl2PjxzdHJvbmc+T3Blbi1FbmRlZCBRdWVzdGlvbjwvc3Ryb25nPjxwPkFzayBcIldoYXQuLi5cIiBvciBcIkhvdy4uLlwiIHRvIHNvbHZlIGl0IHRvZ2V0aGVyLjwvcD48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWZvb3Rlci1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktYnRuIHByaW1hcnktYnRuLS1sZ1wiIGRhdGEtYWN0aW9uPVwibmV4dC10dXRvcmlhbFwiPlxuICAgICAgICAgICAgRW50ZXIgTGV2ZWwgMTogUm9ib3RpY3MgQ2x1YiBcdTIxOTJcbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L3NlY3Rpb24+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGxheWluZ1NjcmVlbigpOiBzdHJpbmcge1xuICAgIGNvbnN0IGUgPSB0aGlzLmVuZ2luZTtcbiAgICBjb25zdCBsZXZlbCA9IGUuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3Qgcm91bmQgPSBlLmdldEN1cnJlbnRSb3VuZCgpO1xuICAgIGNvbnN0IGZlZWRiYWNrID0gZS5yb3VuZEZlZWRiYWNrO1xuXG4gICAgY29uc3Qgd29ya2Zsb3dJY29uID1cbiAgICAgIGxldmVsLndvcmtmbG93LnRvb2xUeXBlID09PSAnc3RhbmR1cF9ib2FyZCdcbiAgICAgICAgPyAnXHVEODNEXHVEQ0NCJ1xuICAgICAgICA6IGxldmVsLndvcmtmbG93LnRvb2xUeXBlID09PSAnZG9jX2NvbW1lbnQnXG4gICAgICAgICAgPyAnXHVEODNEXHVEQ0M0J1xuICAgICAgICAgIDogJ1x1RDgzRVx1RERFRCc7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPHNlY3Rpb24gY2xhc3M9XCJwbGF5LWxheW91dFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGxheS1wcmltYXJ5LWNvbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdHVkaW8tY2FyZCBzY2VuYXJpby1jYXJkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC10b3AtbWV0YVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtcGlsbFwiPiR7ZXNjYXBlSHRtbChsZXZlbC5jb2RlKX0gXHUyMDIyICR7ZXNjYXBlSHRtbChyb3VuZC5zdGVwQmFkZ2UpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJoaW50LXRleHRcIj4ke2VzY2FwZUh0bWwobGV2ZWwuc2V0dGluZyl9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsb2d1ZS1yb3cgJHtyb3VuZC5zZWNvbmRhcnlTcGVha2VyID8gJ2RpYWxvZ3VlLXJvdy0tZHVhbCcgOiAnJ31cIj5cbiAgICAgICAgICAgICAgJHt0aGlzLnJlbmRlclBvcnRyYWl0KFxuICAgICAgICAgICAgICAgIHJvdW5kLnNwZWFrZXIsXG4gICAgICAgICAgICAgICAgZS5jdXJyZW50RXhwcmVzc2lvbixcbiAgICAgICAgICAgICAgICByb3VuZC5zcGVha2VyTmFtZSxcbiAgICAgICAgICAgICAgICByb3VuZC5zcGVha2VyUm9sZSxcbiAgICAgICAgICAgICAgKX1cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlZWNoLWJ1YmJsZSAke2ZlZWRiYWNrID8gYHNwZWVjaC1idWJibGUtLSR7ZmVlZGJhY2sub3B0aW9uLnRvbmV9YCA6ICcnfVwiPlxuICAgICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgICBmZWVkYmFja1xuICAgICAgICAgICAgICAgICAgICA/IGBcbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmVlZGJhY2stYmFkZ2Utcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRvbmUtYmFkZ2UgdG9uZS1iYWRnZS0tJHtmZWVkYmFjay5vcHRpb24udG9uZX1cIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgJHtlc2NhcGVIdG1sKGZlZWRiYWNrLm9wdGlvbi5zdHlsZUxhYmVsKX1cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGVsdGEtY2hpcCAke2ZlZWRiYWNrLm9wdGlvbi5zYWZldHlEZWx0YSA+PSAwID8gJ2RlbHRhLXVwJyA6ICdkZWx0YS1kb3duJ31cIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgU2FmZXR5ICR7ZmVlZGJhY2sub3B0aW9uLnNhZmV0eURlbHRhID49IDAgPyAnKycgOiAnJ30ke2ZlZWRiYWNrLm9wdGlvbi5zYWZldHlEZWx0YX1cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGVsdGEtY2hpcCAke2ZlZWRiYWNrLm9wdGlvbi5xdWFsaXR5RGVsdGEgPj0gMCA/ICdkZWx0YS11cCcgOiAnZGVsdGEtZG93bid9XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIFF1YWxpdHkgJHtmZWVkYmFjay5vcHRpb24ucXVhbGl0eURlbHRhID49IDAgPyAnKycgOiAnJ30ke2ZlZWRiYWNrLm9wdGlvbi5xdWFsaXR5RGVsdGF9XG4gICAgICAgICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3M9XCJzcGVlY2gtdGV4dFwiPiR7ZXNjYXBlSHRtbChmZWVkYmFjay5vcHRpb24udGVhbW1hdGVSZXBseSl9PC9wPlxuICAgICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwiY29hY2gtdGlwXCI+PHN0cm9uZz5Db2FjaCBOb3RlOjwvc3Ryb25nPiAke2VzY2FwZUh0bWwoZmVlZGJhY2sub3B0aW9uLmNvYWNoVGlwKX08L3A+XG4gICAgICAgICAgICAgICAgICAgIGBcbiAgICAgICAgICAgICAgICAgICAgOiBgXG4gICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3M9XCJzcGVlY2gtdGV4dFwiPiR7ZXNjYXBlSHRtbChyb3VuZC5zcGVha2VyTGluZSl9PC9wPlxuICAgICAgICAgICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgICAgICAgICByb3VuZC5zZWNvbmRhcnlTcGVha2VyPy5saW5lXG4gICAgICAgICAgICAgICAgICAgICAgICAgID8gYDxwIGNsYXNzPVwic3BlZWNoLXRleHQgc3BlZWNoLXRleHQtLXNlY29uZGFyeVwiPjxzdHJvbmc+JHtlc2NhcGVIdG1sKHJvdW5kLnNlY29uZGFyeVNwZWFrZXIubmFtZSl9Ojwvc3Ryb25nPiAke2VzY2FwZUh0bWwocm91bmQuc2Vjb25kYXJ5U3BlYWtlci5saW5lKX08L3A+YFxuICAgICAgICAgICAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICBgXG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgIHJvdW5kLnNlY29uZGFyeVNwZWFrZXJcbiAgICAgICAgICAgICAgICAgID8gdGhpcy5yZW5kZXJQb3J0cmFpdChcbiAgICAgICAgICAgICAgICAgICAgICByb3VuZC5zZWNvbmRhcnlTcGVha2VyLmlkLFxuICAgICAgICAgICAgICAgICAgICAgIGUuc2Vjb25kYXJ5RXhwcmVzc2lvbixcbiAgICAgICAgICAgICAgICAgICAgICByb3VuZC5zZWNvbmRhcnlTcGVha2VyLm5hbWUsXG4gICAgICAgICAgICAgICAgICAgICAgcm91bmQuc2Vjb25kYXJ5U3BlYWtlci5yb2xlLFxuICAgICAgICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICAke1xuICAgICAgICAgICAgICAhZmVlZGJhY2tcbiAgICAgICAgICAgICAgICA/IGBcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0cmFuc2Zvcm0tcHJvbXB0LWJveFwiPlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicm91Z2gtZHJhZnQtc3RyaXBcIj5cbiAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImRyYWZ0LWxhYmVsXCI+JHtlc2NhcGVIdG1sKHJvdW5kLnZhZ3VlRHJhZnRMYWJlbCl9Ojwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImRyYWZ0LXN0cmlrZVwiPiR7ZXNjYXBlSHRtbChyb3VuZC52YWd1ZURyYWZ0VGV4dCl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPGgyIGNsYXNzPVwicHJvbXB0LWhlYWRpbmdcIj4ke2VzY2FwZUh0bWwocm91bmQucHJvbXB0VGl0bGUpfTwvaDI+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1ncmlkXCI+XG4gICAgICAgICAgICAgICAgICAgICR7cm91bmQub3B0aW9uc1xuICAgICAgICAgICAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICAgICAgICAgICAob3B0LCBpZHgpID0+IGBcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzPVwiY2hvaWNlLWNhcmRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGRhdGEtYWN0aW9uPVwic2VsZWN0LW9wdGlvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgZGF0YS12YWx1ZT1cIiR7aWR4fVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS1pbmRleFwiPiR7aWR4ICsgMX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtcXVvdGVcIj4ke2VzY2FwZUh0bWwob3B0LnRleHQpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICBgLFxuICAgICAgICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICBgXG4gICAgICAgICAgICAgICAgOiBgXG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1mb290ZXItYWN0aW9uc1wiPlxuICAgICAgICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgICAgICAgIGZlZWRiYWNrLmNhblJldHJ5XG4gICAgICAgICAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWJ0blwiIGRhdGEtYWN0aW9uPVwicmV0cnktcm91bmRcIj5cdTIxQkEgVHJ5IGEgQmFsYW5jZWQgUmVwbHk8L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktYnRuXCIgZGF0YS1hY3Rpb249XCJhZHZhbmNlLXJvdW5kXCI+XG4gICAgICAgICAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGUucm91bmRJbmRleCArIDEgPCBsZXZlbC5yb3VuZHMubGVuZ3RoXG4gICAgICAgICAgICAgICAgICAgICAgICAgID8gJ05leHQgU3RlcCBcdTIxOTInXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDogJ0NvbXBsZXRlIExldmVsICYgQ2xhaW0gVHJvcGh5IFx1MjYwNSdcbiAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgYFxuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8YXNpZGUgY2xhc3M9XCJwbGF5LXNpZGUtY29sXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0dWRpby1jYXJkIHdvcmtmbG93LWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3b3JrZmxvdy1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ3b3JrZmxvdy1pY29uXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+JHt3b3JrZmxvd0ljb259PC9zcGFuPlxuICAgICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICAgIDxoMyBjbGFzcz1cIndvcmtmbG93LXRpdGxlXCI+JHtlc2NhcGVIdG1sKGxldmVsLndvcmtmbG93LnRpdGxlKX08L2gzPlxuICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwid29ya2Zsb3ctc3ViXCI+JHtlc2NhcGVIdG1sKGxldmVsLndvcmtmbG93LnN1YnRpdGxlKX08L3A+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8dWwgY2xhc3M9XCJ3b3JrZmxvdy1saXN0XCI+XG4gICAgICAgICAgICAgICR7ZS5jdXJyZW50V29ya2Zsb3dJdGVtc1xuICAgICAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICAgICAoaXRlbSkgPT4gYFxuICAgICAgICAgICAgICAgICAgICA8bGkgY2xhc3M9XCJ3b3JrZmxvdy1pdGVtIHdvcmtmbG93LWl0ZW0tLSR7aXRlbS50b25lfVwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwid2YtbGFiZWxcIj4ke2VzY2FwZUh0bWwoaXRlbS5sYWJlbCl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwid2Ytc3RhdHVzXCI+JHtlc2NhcGVIdG1sKGl0ZW0uc3RhdHVzKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDwvbGk+XG4gICAgICAgICAgICAgICAgICBgLFxuICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICA8L3VsPlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0dWRpby1jYXJkIHNiaS1idWlsZGVyLWNhcmRcIj5cbiAgICAgICAgICAgIDxoMyBjbGFzcz1cIndvcmtmbG93LXRpdGxlXCI+WW91ciBMaXZlIFNCSSBGZWVkYmFjazwvaDM+XG4gICAgICAgICAgICA8cCBjbGFzcz1cIndvcmtmbG93LXN1YlwiPkJ1aWxkcyBhdXRvbWF0aWNhbGx5IGFzIHlvdSBjaG9vc2UgYmFsYW5jZWQgY2FyZHM6PC9wPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgZS5zYmlQYXJ0cy5sZW5ndGggPT09IDBcbiAgICAgICAgICAgICAgICA/IGA8cCBjbGFzcz1cInNiaS1lbXB0eVwiPkNob29zZSBhIGNsZWFyIFNpdHVhdGlvbiArIEJlaGF2aW9yIGNhcmQgdG8gc3RhcnQgYnVpbGRpbmcgeW91ciBzdGF0ZW1lbnQuPC9wPmBcbiAgICAgICAgICAgICAgICA6IGBcbiAgICAgICAgICAgICAgICAgIDx1bCBjbGFzcz1cInNiaS1saXZlLWxpc3RcIj5cbiAgICAgICAgICAgICAgICAgICAgJHtlLnNiaVBhcnRzXG4gICAgICAgICAgICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgICAgICAgICAgIChwKSA9PiBgXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxsaSBjbGFzcz1cInNiaS1saXZlLWl0ZW1cIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNiaS1taW5pLXRhZyBzYmktbWluaS10YWctLSR7cC5wYXJ0fVwiPiR7cC5wYXJ0ID09PSAnUScgPyAnPycgOiBwLnBhcnR9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPiR7ZXNjYXBlSHRtbChwLnRleHQpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9saT5cbiAgICAgICAgICAgICAgICAgICAgICAgIGAsXG4gICAgICAgICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICAgICAgICAgIDwvdWw+XG4gICAgICAgICAgICAgICAgYFxuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2FzaWRlPlxuICAgICAgPC9zZWN0aW9uPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxldmVsU2VsZWN0U2NyZWVuKCk6IHN0cmluZyB7XG4gICAgY29uc3QgZSA9IHRoaXMuZW5naW5lO1xuICAgIHJldHVybiBgXG4gICAgICA8c2VjdGlvbiBjbGFzcz1cInN0dWRpby1jYXJkIGxldmVsLXNlbGVjdC1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcC1tZXRhXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGVwLXBpbGxcIj5MZWFkZXJzaGlwIFNjZW5hcmlvczwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImhpbnQtdGV4dFwiPlRyb3BoaWVzIEVhcm5lZDogJHtlLnNhdmUudHJvcGhpZXNFYXJuZWQubGVuZ3RofSAvICR7TEVWRUxTLmxlbmd0aH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8aDIgY2xhc3M9XCJzZWN0aW9uLWhlYWRpbmdcIj5DaG9vc2UgYSBTdHVkaW8gU2NlbmFyaW88L2gyPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtZ3JpZFwiPlxuICAgICAgICAgICR7TEVWRUxTLm1hcCgobHZsKSA9PiB7XG4gICAgICAgICAgICBjb25zdCB1bmxvY2tlZCA9IGUuc2F2ZS51bmxvY2tlZExldmVscy5pbmNsdWRlcyhsdmwuaWQpO1xuICAgICAgICAgICAgY29uc3QgY29tcGxldGVkID0gZS5zYXZlLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyhsdmwuaWQpO1xuICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxldmVsLXRpbGUgJHt1bmxvY2tlZCA/ICcnIDogJ2xldmVsLXRpbGUtLWxvY2tlZCd9XCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxldmVsLXRpbGUtdG9wXCI+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtcGlsbFwiPiR7ZXNjYXBlSHRtbChsdmwuY29kZSl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICAgICAgY29tcGxldGVkXG4gICAgICAgICAgICAgICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJjb21wbGV0ZWQtYmFkZ2VcIj5cdTI2MDUgTWFzdGVyZWQ8L3NwYW4+YFxuICAgICAgICAgICAgICAgICAgICAgIDogdW5sb2NrZWRcbiAgICAgICAgICAgICAgICAgICAgICAgID8gYDxzcGFuIGNsYXNzPVwib3Blbi1iYWRnZVwiPlVubG9ja2VkPC9zcGFuPmBcbiAgICAgICAgICAgICAgICAgICAgICAgIDogYDxzcGFuIGNsYXNzPVwibG9ja2VkLWJhZGdlXCI+TG9ja2VkPC9zcGFuPmBcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8aDMgY2xhc3M9XCJsZXZlbC10aWxlLXRpdGxlXCI+JHtlc2NhcGVIdG1sKGx2bC50aXRsZSl9PC9oMz5cbiAgICAgICAgICAgICAgICA8cCBjbGFzcz1cImxldmVsLXRpbGUtc2V0dGluZ1wiPiR7ZXNjYXBlSHRtbChsdmwuc2V0dGluZyl9PC9wPlxuICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwibGV2ZWwtdGlsZS1mb2N1c1wiPjxzdHJvbmc+Rm9jdXM6PC9zdHJvbmc+ICR7ZXNjYXBlSHRtbChsdmwuc2tpbGxGb2N1cyl9PC9wPlxuICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgIGNsYXNzPVwiJHt1bmxvY2tlZCA/ICdwcmltYXJ5LWJ0bicgOiAnc2Vjb25kYXJ5LWJ0bid9XCJcbiAgICAgICAgICAgICAgICAgIGRhdGEtYWN0aW9uPVwic3RhcnQtbGV2ZWxcIlxuICAgICAgICAgICAgICAgICAgZGF0YS12YWx1ZT1cIiR7bHZsLmlkfVwiXG4gICAgICAgICAgICAgICAgICAke3VubG9ja2VkID8gJycgOiAnZGlzYWJsZWQnfVxuICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICR7Y29tcGxldGVkID8gJ1JlcGxheSBMZXZlbCcgOiB1bmxvY2tlZCA/ICdQbGF5IFNjZW5hcmlvJyA6IGBDb21wbGV0ZSBMZXZlbCAke2x2bC5pZCAtIDF9IEZpcnN0YH1cbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICBgO1xuICAgICAgICAgIH0pLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtZm9vdGVyLWFjdGlvbnNcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWJ0blwiIGRhdGEtYWN0aW9uPVwic3RhcnQtdHV0b3JpYWxcIj5SZXBsYXkgSW50ZXJhY3RpdmUgVHV0b3JpYWw8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L3NlY3Rpb24+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVmljdG9yeVNjcmVlbigpOiBzdHJpbmcge1xuICAgIGNvbnN0IGUgPSB0aGlzLmVuZ2luZTtcbiAgICByZXR1cm4gYFxuICAgICAgPHNlY3Rpb24gY2xhc3M9XCJzdHVkaW8tY2FyZCB2aWN0b3J5LWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRyb3BoeS1nbG93LXdyYXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHJvcGh5LXJheXNcIj48L2Rpdj5cbiAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3RydXN0X3Ryb3BoeS5wbmdcIiBhbHQ9XCJHbG93aW5nIEdvbGRlbiBUcnVzdCBUcm9waHlcIiBjbGFzcz1cInRyb3BoeS1pbWdcIiAvPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJleWVicm93LXRhZ1wiPlN0dWRpbyBNYXN0ZXJ5IEFjaGlldmVkPC9zcGFuPlxuICAgICAgICA8aDEgY2xhc3M9XCJnYW1lLXRpdGxlIGdhbWUtdGl0bGUtLXNtXCI+SGlnaC1UcnVzdCBUZWFtIExlYWRlciE8L2gxPlxuICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YnRpdGxlXCI+XG4gICAgICAgICAgWW91IG1hc3RlcmVkIGNsZWFyIDxzdHJvbmc+U2l0dWF0aW9uXHUyMDEzQmVoYXZpb3JcdTIwMTNJbXBhY3Q8L3N0cm9uZz4gZmVlZGJhY2ssXG4gICAgICAgICAgPHN0cm9uZz5PcGVuLUVuZGVkIFF1ZXN0aW9uczwvc3Ryb25nPiwgYW5kIDxzdHJvbmc+Q3JlYXRpdmUgTWVkaWF0aW9uPC9zdHJvbmc+IFx1MjAxNCBoZWxwaW5nXG4gICAgICAgICAgeW91ciB0ZWFtbWF0ZXMgZ3JvdyB3aXRoIGJvdGggUHN5Y2hvbG9naWNhbCBTYWZldHkgYW5kIFByb2plY3QgUXVhbGl0eSFcbiAgICAgICAgPC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWlsZXN0b25lLXN0YXRzLXJvd1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3Bhbj5GaW5hbCBTY29yZTwvc3Bhbj48c3Ryb25nPiR7ZS5zY29yZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+VHJ1c3QgVHJvcGhpZXM8L3NwYW4+PHN0cm9uZz4ke2Uuc2F2ZS50cm9waGllc0Vhcm5lZC5sZW5ndGh9IC8gMzwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3Bhbj5CZXN0IFNjb3JlPC9zcGFuPjxzdHJvbmc+JHtlLnNhdmUuYmVzdFNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWN0YS1yb3dcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG4gcHJpbWFyeS1idG4tLWxnXCIgZGF0YS1hY3Rpb249XCJvcGVuLWxldmVsc1wiPlxuICAgICAgICAgICAgUmVwbGF5IEFueSBTY2VuYXJpb1xuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzZWNvbmRhcnktYnRuXCIgZGF0YS1hY3Rpb249XCJ0b2dnbGUtZ2xvc3NhcnlcIj5cbiAgICAgICAgICAgIFJldmlldyBMZWFkZXJzaGlwIEdsb3NzYXJ5XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9zZWN0aW9uPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvbmNlcHRNb2RhbCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNvbmNlcHQgPSB0aGlzLmVuZ2luZS5nZXRDb25jZXB0RGF0YSgpO1xuICAgIGlmICghY29uY2VwdCkgcmV0dXJuICcnO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIHJvbGU9XCJkaWFsb2dcIiBhcmlhLW1vZGFsPVwidHJ1ZVwiIGFyaWEtbGFiZWw9XCIke2VzY2FwZUh0bWwoY29uY2VwdC50aXRsZSl9XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGNvbmNlcHQtbW9kYWxcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtcGlsbFwiPiR7ZXNjYXBlSHRtbChjb25jZXB0LmJhZGdlKX08L3NwYW4+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2VzY2FwZUh0bWwoY29uY2VwdC50aXRsZSl9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLXN1bW1hcnlcIj4ke2VzY2FwZUh0bWwoY29uY2VwdC5zdW1tYXJ5KX08L3A+XG4gICAgICAgICAgPHVsIGNsYXNzPVwiY29uY2VwdC1idWxsZXRzXCI+XG4gICAgICAgICAgICAke2NvbmNlcHQuYnVsbGV0c1xuICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgIChiKSA9PiBgXG4gICAgICAgICAgICAgICAgICA8bGk+XG4gICAgICAgICAgICAgICAgICAgIDxzdHJvbmc+JHtlc2NhcGVIdG1sKGIubGFiZWwpfTo8L3N0cm9uZz5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4+JHtlc2NhcGVIdG1sKGIudGV4dCl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPC9saT5cbiAgICAgICAgICAgICAgICBgLFxuICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L3VsPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG4gcHJpbWFyeS1idG4tLWxnXCIgZGF0YS1hY3Rpb249XCJkaXNtaXNzLWNvbmNlcHRcIj5cbiAgICAgICAgICAgICAgJHtlc2NhcGVIdG1sKGNvbmNlcHQuYnV0dG9uTGFiZWwpfVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWlsZXN0b25lTW9kYWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCBtID0gdGhpcy5lbmdpbmUubWlsZXN0b25lQmFubmVyO1xuICAgIGlmICghbSkgcmV0dXJuICcnO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcCBtb2RhbC1iYWNrZHJvcC0td2FybVwiIHJvbGU9XCJkaWFsb2dcIiBhcmlhLW1vZGFsPVwidHJ1ZVwiIGFyaWEtbGFiZWw9XCIke2VzY2FwZUh0bWwobS50cm9waHlUaXRsZSl9XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIG1pbGVzdG9uZS1tb2RhbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaWxlc3RvbmUtcmliYm9uXCI+TUlMRVNUT05FIFVOTE9DS0VEPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRyb3BoeS1nbG93LXdyYXBcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0cm9waHktcmF5c1wiPjwvZGl2PlxuICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy90cnVzdF90cm9waHkucG5nXCIgYWx0PVwiR2xvd2luZyBHb2xkZW4gVHJ1c3QgVHJvcGh5XCIgY2xhc3M9XCJ0cm9waHktaW1nXCIgLz5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7ZXNjYXBlSHRtbChtLnRyb3BoeVRpdGxlKX08L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwibWlsZXN0b25lLXN1YlwiPiR7ZXNjYXBlSHRtbChtLnN1YnRpdGxlKX08L3A+XG4gICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1zdW1tYXJ5XCI+JHtlc2NhcGVIdG1sKG0udGFrZWF3YXkpfTwvcD5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaWxlc3RvbmUtc3RhdHMtcm93XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsIHN0YXQtcGlsbC0tc2FmZXR5XCI+XG4gICAgICAgICAgICAgIDxzcGFuPlBzeWNob2xvZ2ljYWwgU2FmZXR5PC9zcGFuPlxuICAgICAgICAgICAgICA8c3Ryb25nPiR7bS5zYWZldHl9JTwvc3Ryb25nPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsIHN0YXQtcGlsbC0tcXVhbGl0eVwiPlxuICAgICAgICAgICAgICA8c3Bhbj5Qcm9qZWN0IFF1YWxpdHk8L3NwYW4+XG4gICAgICAgICAgICAgIDxzdHJvbmc+JHttLnF1YWxpdHl9JTwvc3Ryb25nPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+XG4gICAgICAgICAgICAgIDxzcGFuPlRvdGFsIFNjb3JlPC9zcGFuPlxuICAgICAgICAgICAgICA8c3Ryb25nPiR7bS5zY29yZX08L3N0cm9uZz5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWJ0biBwcmltYXJ5LWJ0bi0tbGdcIiBkYXRhLWFjdGlvbj1cIm1pbGVzdG9uZS1uZXh0XCI+XG4gICAgICAgICAgICAgICR7bS5pc0dyYW5kVmljdG9yeSA/ICdWaWV3IEZpbmFsIE1hc3RlcnkgU2hvd2Nhc2UgXHUyNjA1JyA6IGBBZHZhbmNlIHRvIExldmVsICR7bS5sZXZlbElkICsgMX0gXHUyMTkyYH1cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNlY29uZGFyeS1idG5cIiBkYXRhLWFjdGlvbj1cIm1pbGVzdG9uZS1sZXZlbHNcIj5cbiAgICAgICAgICAgICAgQWxsIExldmVsc1xuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2xvc3NhcnlNb2RhbCgpOiBzdHJpbmcge1xuICAgIGlmICghdGhpcy5lbmdpbmUuZ2xvc3NhcnlPcGVuKSByZXR1cm4gJyc7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIHJvbGU9XCJkaWFsb2dcIiBhcmlhLW1vZGFsPVwidHJ1ZVwiIGFyaWEtbGFiZWw9XCJQbGFpbi1MYW5ndWFnZSBMZWFkZXJzaGlwIEdsb3NzYXJ5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGdsb3NzYXJ5LW1vZGFsXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGVwLXBpbGxcIj5Gb3IgU3R1ZGVudHMgJmFtcDsgUGFyZW50czwvc3Bhbj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5QbGFpbi1MYW5ndWFnZSBMZWFkZXJzaGlwIEdsb3NzYXJ5PC9oMj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInBpbGwtYnRuXCIgZGF0YS1hY3Rpb249XCJjbG9zZS1nbG9zc2FyeVwiIGFyaWEtbGFiZWw9XCJDbG9zZSBnbG9zc2FyeVwiPkNsb3NlIFx1MjcxNTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1zY3JvbGxcIj5cbiAgICAgICAgICAgICR7R0xPU1NBUllfRU5UUklFUy5tYXAoXG4gICAgICAgICAgICAgIChlbnRyeSkgPT4gYFxuICAgICAgICAgICAgICAgIDxhcnRpY2xlIGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW0tdG9wXCI+XG4gICAgICAgICAgICAgICAgICAgIDxoMz4ke2VzY2FwZUh0bWwoZW50cnkudGVybSl9PC9oMz5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS10YWdcIj4ke2VzY2FwZUh0bWwoZW50cnkuc2hvcnRUYWcpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2VzY2FwZUh0bWwoZW50cnkuZGVmaW5pdGlvbil9PC9wPlxuICAgICAgICAgICAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1leFwiPjxlbT5FeGFtcGxlOjwvZW0+ICR7ZXNjYXBlSHRtbChlbnRyeS5leGFtcGxlKX08L3A+XG4gICAgICAgICAgICAgICAgPC9hcnRpY2xlPlxuICAgICAgICAgICAgICBgLFxuICAgICAgICAgICAgKS5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQb3J0cmFpdChcbiAgICBpZDogQ2hhcmFjdGVySWQsXG4gICAgZXhwcjogRXhwcmVzc2lvbkluZGV4LFxuICAgIG5hbWU6IHN0cmluZyxcbiAgICByb2xlOiBzdHJpbmcsXG4gICk6IHN0cmluZyB7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJwb3J0cmFpdC13cmFwXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwb3J0cmFpdC1mcmFtZVwiIHJvbGU9XCJpbWdcIiBhcmlhLWxhYmVsPVwiJHtlc2NhcGVIdG1sKG5hbWUpfVwiPlxuICAgICAgICAgIDxkaXZcbiAgICAgICAgICAgIGNsYXNzPVwicG9ydHJhaXQtc3ByaXRlXCJcbiAgICAgICAgICAgIHN0eWxlPVwiYmFja2dyb3VuZC1pbWFnZTp1cmwoJyR7UE9SVFJBSVRfU0hFRVRbaWRdfScpO2JhY2tncm91bmQtcG9zaXRpb246JHtFWFBSRVNTSU9OX0JHX1hbZXhwcl19IDAlO1wiXG4gICAgICAgICAgPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBvcnRyYWl0LWNhcHRpb25cIj5cbiAgICAgICAgICA8c3Ryb25nPiR7ZXNjYXBlSHRtbChuYW1lKX08L3N0cm9uZz5cbiAgICAgICAgICA8c3Bhbj4ke2VzY2FwZUh0bWwocm9sZSl9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTdHVkaW9DYW52YXMgfSBmcm9tICcuL2NhbnZhcy9TdHVkaW9DYW52YXMnO1xuaW1wb3J0IHsgQXVkaW9Db250cm9sbGVyIH0gZnJvbSAnLi9nYW1lL0F1ZGlvQ29udHJvbGxlcic7XG5pbXBvcnQgeyBHYW1lRW5naW5lIH0gZnJvbSAnLi9nYW1lL0dhbWVFbmdpbmUnO1xuaW1wb3J0IHsgU3R1ZGlvVUkgfSBmcm9tICcuL3VpL1N0dWRpb1VJJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgY2FudmFzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3R1ZGlvLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcbiAgaWYgKCFjYW52YXNFbCB8fCAhdWlSb290KSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNzdHVkaW8tY2FudmFzIG9yICN1aS1yb290Jyk7XG4gIH1cblxuICBjb25zdCBzdHVkaW9DYW52YXMgPSBuZXcgU3R1ZGlvQ2FudmFzKGNhbnZhc0VsKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKCk7XG4gIGNvbnN0IGVuZ2luZSA9IG5ldyBHYW1lRW5naW5lKCk7XG5cbiAgbGV0IGF1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgY29uc3QgaGFuZGxlRmlyc3RHZXN0dXJlID0gKCkgPT4ge1xuICAgIGlmICghYXVkaW9VbmxvY2tlZCkge1xuICAgICAgYXVkaW9VbmxvY2tlZCA9IHRydWU7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBoYW5kbGVUb2dnbGVNdXRlID0gKCkgPT4ge1xuICAgIGhhbmRsZUZpcnN0R2VzdHVyZSgpO1xuICAgIGVuZ2luZS5tdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBlbmdpbmUuZW1pdCgnY2hhbmdlJyk7XG4gIH07XG5cbiAgY29uc3QgdWkgPSBuZXcgU3R1ZGlvVUkodWlSb290LCBlbmdpbmUsIHN0dWRpb0NhbnZhcywgaGFuZGxlVG9nZ2xlTXV0ZSwgaGFuZGxlRmlyc3RHZXN0dXJlKTtcblxuICBlbmdpbmUub24oJ2NoYW5nZScsICgpID0+IHtcbiAgICB1aS5yZW5kZXIoKTtcbiAgfSk7XG5cbiAgZW5naW5lLm9uKCdzZngnLCAoa2V5KSA9PiB7XG4gICAgYXVkaW8ucGxheVNmeChrZXkpO1xuICB9KTtcblxuICBlbmdpbmUub24oJ2NlbGVicmF0ZScsIChjb3VudCkgPT4ge1xuICAgIHN0dWRpb0NhbnZhcy50cmlnZ2VyQ29uZmV0dGkoY291bnQgPz8gNTQpO1xuICB9KTtcblxuICAvLyBTdGFydCBwcmVsb2FkaW5nIGF1ZGlvIGluIHRoZSBiYWNrZ3JvdW5kXG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuICBhd2FpdCBlbmdpbmUuaW5pdCgpO1xuICBlbmdpbmUubXV0ZWQgPSBhdWRpby5pc011dGVkKCk7XG4gIHVpLnJlbmRlcigpO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZGVza3RvcCBhY2Nlc3NpYmlsaXR5XG4gIGNvbnN0IG9uS2V5RG93biA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgaGFuZGxlRmlyc3RHZXN0dXJlKCk7XG4gICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgaGFuZGxlVG9nZ2xlTXV0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnICYmIGVuZ2luZS5nbG9zc2FyeU9wZW4pIHtcbiAgICAgIGVuZ2luZS50b2dnbGVHbG9zc2FyeShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICBpZiAoZW5naW5lLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBlbmdpbmUuZGlzbWlzc0NvbmNlcHQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGVuZ2luZS5taWxlc3RvbmVCYW5uZXIpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBlbmdpbmUuZGlzbWlzc01pbGVzdG9uZSh0cnVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGVuZ2luZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBlbmdpbmUuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGVuZ2luZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBlbmdpbmUucm91bmRGZWVkYmFjaykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGVuZ2luZS5hZHZhbmNlUm91bmQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoZW5naW5lLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFlbmdpbmUuYWN0aXZlQ29uY2VwdCAmJiAhZW5naW5lLm1pbGVzdG9uZUJhbm5lciAmJiAhZW5naW5lLnJvdW5kRmVlZGJhY2spIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSBlbmdpbmUuc2VsZWN0T3B0aW9uKDApO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgZW5naW5lLnNlbGVjdE9wdGlvbigxKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIGVuZ2luZS5zZWxlY3RPcHRpb24oMik7XG4gICAgfVxuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uS2V5RG93bik7XG5cbiAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiB7XG4gICAgc3R1ZGlvQ2FudmFzLnJlc2l6ZSgpO1xuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgb25SZXNpemUpO1xuXG4gIC8vIE1haW4gYW5pbWF0aW9uIGxvb3BcbiAgbGV0IGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGxldCByYWZJZCA9IDA7XG5cbiAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDA7XG4gICAgbGFzdFRpbWUgPSBub3c7XG4gICAgaWYgKCFlbmdpbmUucGF1c2VkKSB7XG4gICAgICBzdHVkaW9DYW52YXMuc3RlcChkdCk7XG4gICAgfVxuICAgIHN0dWRpb0NhbnZhcy5yZW5kZXIoKTtcbiAgICByYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfTtcbiAgcmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGVuZ2luZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHN0dWRpb0NhbnZhcy5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHN0dWRpb0NhbnZhcy5yZW5kZXIoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZW5naW5lLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBlbmdpbmUucGF1c2VkID0gZmFsc2U7XG4gICAgICBsYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIH0sXG4gICAgc3RhcnRUdXRvcmlhbCgpIHtcbiAgICAgIGVuZ2luZS5zdGFydFR1dG9yaWFsKCk7XG4gICAgfSxcbiAgICBzdGFydExldmVsKGxldmVsSWQ6IG51bWJlcikge1xuICAgICAgZW5naW5lLnN0YXJ0TGV2ZWwobGV2ZWxJZCk7XG4gICAgfSxcbiAgICBkaXNtaXNzQ29uY2VwdCgpIHtcbiAgICAgIGVuZ2luZS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH0sXG4gICAgc2VsZWN0T3B0aW9uKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIGVuZ2luZS5zZWxlY3RPcHRpb24oaW5kZXgpO1xuICAgIH0sXG4gICAgYWR2YW5jZVJvdW5kKCkge1xuICAgICAgZW5naW5lLmFkdmFuY2VSb3VuZCgpO1xuICAgIH0sXG4gICAgcmV0cnlSb3VuZCgpIHtcbiAgICAgIGVuZ2luZS5yZXRyeVJvdW5kKCk7XG4gICAgfSxcbiAgICBkaXNtaXNzTWlsZXN0b25lKCkge1xuICAgICAgZW5naW5lLmRpc21pc3NNaWxlc3RvbmUodHJ1ZSk7XG4gICAgfSxcbiAgfTtcbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZShyYWZJZCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbktleURvd24pO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgZW5naW5lLmRpc3Bvc2UoKTtcbiAgICBhdWRpby5kaXNwb3NlKCk7XG4gIH0pO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFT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
