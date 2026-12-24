(() => {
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
  var MeijiAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "meiji_blueprints_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/meiji_bgm.mp3",
        stamp: "assets/audio/stamp.wav",
        coin: "assets/audio/coin_click.wav",
        telegraph: "assets/audio/telegraph.wav",
        alert: "assets/audio/alert_bell.wav",
        milestone: "assets/audio/milestone.wav"
      });
    }
    unlockAndStartBgm() {
      void this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, rate = 1) {
      this.manager.playSfx(key, { rate, jitter: 0.04 });
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var meijiAudio = new MeijiAudio();

  // src/panorama.ts
  var MeijiPanorama = class {
    canvas;
    ctx;
    images = {};
    loadedCount = 0;
    time = 0;
    trainProgress = 0.25;
    trainDir = 1;
    stampFlash = 0;
    callouts = [];
    puffs = [];
    width = 800;
    height = 240;
    dpr = 1;
    resizeObserver = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.loadAssets();
      this.setupResize();
    }
    loadAssets() {
      const manifest = {
        bg: "assets/backgrounds/meiji_bay.png",
        farm: "assets/sprites/farm_village.png",
        academy: "assets/sprites/academy.png",
        silk: "assets/sprites/silk_mill.png",
        locomotive: "assets/sprites/locomotive.png",
        shipyard: "assets/sprites/shipyard.png",
        gunboat: "assets/sprites/gunboat.png"
      };
      for (const [key, src] of Object.entries(manifest)) {
        const img = new Image();
        img.onload = () => {
          this.loadedCount += 1;
        };
        img.src = src;
        this.images[key] = img;
      }
    }
    setupResize() {
      const handleResize = () => {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = rect.width;
        this.height = rect.height;
        this.canvas.width = Math.round(rect.width * this.dpr);
        this.canvas.height = Math.round(rect.height * this.dpr);
      };
      handleResize();
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver = new ResizeObserver(handleResize);
        this.resizeObserver.observe(this.canvas);
      }
      window.addEventListener("resize", handleResize);
    }
    triggerTurnFeedback(deltas) {
      this.stampFlash = 1;
      const shown = deltas.slice(0, 4);
      shown.forEach((d, idx) => {
        this.callouts.push({
          text: d.label,
          positive: d.positive,
          x: this.width * (0.22 + idx * 0.19),
          y: this.height * 0.56 - idx % 2 * 18,
          age: 0,
          maxAge: 2.4
        });
      });
    }
    step(dt, state2) {
      this.time += dt;
      const railSpeed = 0.055 + state2.rail / 100 * 0.095;
      this.trainProgress += railSpeed * dt * this.trainDir;
      if (this.trainProgress > 0.72) {
        this.trainProgress = 0.72;
        this.trainDir = -1;
      } else if (this.trainProgress < 0.16) {
        this.trainProgress = 0.16;
        this.trainDir = 1;
      }
      if (Math.random() < dt * (2.5 + state2.silkQuality * 0.05)) {
        if (state2.silkQuality >= 15) {
          this.puffs.push({
            x: this.width * 0.482,
            y: this.height * 0.44,
            vx: 8 + Math.random() * 8,
            vy: -14 - Math.random() * 10,
            r: 4 + Math.random() * 4,
            age: 0,
            maxAge: 1.9
          });
        }
        if (state2.rail >= 14) {
          const tx = this.width * this.trainProgress + (this.trainDir > 0 ? 16 : -16);
          this.puffs.push({
            x: tx,
            y: this.height * 0.65,
            vx: -this.trainDir * 12,
            vy: -16 - Math.random() * 10,
            r: 3 + Math.random() * 3.5,
            age: 0,
            maxAge: 1.3
          });
        }
      }
      for (let i = this.puffs.length - 1; i >= 0; i--) {
        const p = this.puffs[i];
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += dt * 4.5;
        if (p.age >= p.maxAge) this.puffs.splice(i, 1);
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.age += dt;
        c.y -= dt * 16;
        if (c.age >= c.maxAge) this.callouts.splice(i, 1);
      }
      if (this.stampFlash > 0) {
        this.stampFlash = Math.max(0, this.stampFlash - dt * 1.4);
      }
    }
    render(state2) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const bg = this.images.bg;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        const imgAspect = bg.naturalWidth / bg.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (viewAspect > imgAspect) {
          drawW = w;
          drawH = w / imgAspect;
          oy = (h - drawH) * 0.55;
        } else {
          drawH = h;
          drawW = h * imgAspect;
          ox = (w - drawW) * 0.42;
        }
        ctx.drawImage(bg, ox, oy, drawW, drawH);
      } else {
        ctx.fillStyle = "#f2e8cf";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.strokeStyle = "rgba(26, 74, 122, 0.11)";
      ctx.lineWidth = 1;
      const step = 36;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      if (state2.rail >= 12) {
        this.drawTelegraphLine(ctx, w, h, state2.rail);
      }
      const farm = this.images.farm;
      if (farm && farm.complete && farm.naturalWidth > 0) {
        const fh = h * 0.34;
        const fw = fh * (farm.naturalWidth / farm.naturalHeight);
        ctx.save();
        ctx.globalAlpha = state2.foodStability < 35 ? 0.72 : 1;
        ctx.drawImage(farm, w * 0.03, h * 0.49, fw, fh);
        ctx.restore();
      }
      const academy = this.images.academy;
      if (academy && academy.complete && academy.naturalWidth > 0) {
        const scale = 0.65 + state2.literacy / 100 * 0.45;
        const ah = h * 0.44 * scale;
        const aw = ah * (academy.naturalWidth / academy.naturalHeight);
        const ax = w * 0.21;
        const ay = h * 0.77 - ah;
        ctx.save();
        ctx.globalAlpha = state2.literacy < 28 ? 0.62 : 1;
        ctx.drawImage(academy, ax, ay, aw, ah);
        if (state2.policies.centralizedAcademies) {
          ctx.strokeStyle = "rgba(196, 60, 43, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(ax + aw * 0.12, ay + ah * 0.42, aw * 0.76, ah * 0.56);
          ctx.setLineDash([]);
        }
        ctx.restore();
      }
      const silk = this.images.silk;
      if (silk && silk.complete && silk.naturalWidth > 0) {
        const scale = 0.62 + state2.silkQuality / 100 * 0.45;
        const sh = h * 0.36 * scale;
        const sw = sh * (silk.naturalWidth / silk.naturalHeight);
        const sx = w * 0.4;
        const sy = h * 0.78 - sh;
        ctx.save();
        ctx.globalAlpha = state2.silkQuality < 22 ? 0.58 : 1;
        ctx.drawImage(silk, sx, sy, sw, sh);
        ctx.restore();
      }
      if (state2.rail >= 12) {
        const trackY = h * 0.76;
        ctx.strokeStyle = "#162c48";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(w * 0.14, trackY);
        ctx.lineTo(w * 0.74, trackY);
        ctx.stroke();
        ctx.strokeStyle = "rgba(22, 44, 72, 0.45)";
        ctx.lineWidth = 1.5;
        for (let x = w * 0.15; x <= w * 0.73; x += 12) {
          ctx.beginPath();
          ctx.moveTo(x, trackY - 2);
          ctx.lineTo(x, trackY + 3);
          ctx.stroke();
        }
        const loco = this.images.locomotive;
        if (loco && loco.complete && loco.naturalWidth > 0) {
          const lh = h * 0.21;
          const lw = lh * (loco.naturalWidth / loco.naturalHeight);
          const lx = w * this.trainProgress;
          const ly = trackY - lh * 0.94 + Math.sin(this.time * 18) * 0.8;
          ctx.save();
          if (this.trainDir < 0) {
            ctx.translate(lx, ly);
            ctx.scale(-1, 1);
            ctx.drawImage(loco, -lw / 2, 0, lw, lh);
          } else {
            ctx.drawImage(loco, lx - lw / 2, ly, lw, lh);
          }
          ctx.restore();
        }
      }
      const shipyard = this.images.shipyard;
      if (shipyard && shipyard.complete && shipyard.naturalWidth > 0) {
        const scale = 0.6 + state2.shipyards / 100 * 0.46;
        const syh = h * 0.48 * scale;
        const syw = syh * (shipyard.naturalWidth / shipyard.naturalHeight);
        const sx = w * 0.63;
        const sy = h * 0.83 - syh;
        ctx.save();
        ctx.globalAlpha = state2.shipyards < 18 ? 0.55 : 1;
        ctx.drawImage(shipyard, sx, sy, syw, syh);
        ctx.restore();
      }
      const gunboat = this.images.gunboat;
      const showGunboat = state2.gunboatPressure > 0 || state2.sovereignty < 60;
      if (showGunboat && gunboat && gunboat.complete && gunboat.naturalWidth > 0) {
        const gh = h * 0.27;
        const gw = gh * (gunboat.naturalWidth / gunboat.naturalHeight);
        const bob = Math.sin(this.time * 2.1) * 2.2;
        const gx = w * 0.83 + Math.sin(this.time * 0.45) * 6;
        const gy = h * 0.54 + bob;
        ctx.save();
        ctx.globalAlpha = state2.gunboatPressure > 0 ? 0.96 : 0.7;
        ctx.drawImage(gunboat, gx, gy, gw, gh);
        ctx.restore();
      }
      for (const p of this.puffs) {
        const alpha = Math.max(0, 1 - p.age / p.maxAge) * 0.42;
        ctx.fillStyle = `rgba(245, 238, 219, ${alpha.toFixed(3)})`;
        ctx.strokeStyle = `rgba(22, 44, 72, ${(alpha * 0.6).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(245, 238, 219, 0.35)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        const wy = h * (0.81 + i * 0.045);
        const wx = w * (0.58 + i * 0.08) + Math.sin(this.time * 1.6 + i) * 12;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 24, wy - 3, wx + 48, wy);
        ctx.stroke();
      }
      ctx.font = '700 13px "SpaceMono", monospace';
      ctx.textAlign = "center";
      for (const c of this.callouts) {
        const alpha = Math.max(0, 1 - c.age / c.maxAge);
        ctx.save();
        ctx.globalAlpha = alpha;
        const tw = ctx.measureText(c.text).width + 16;
        ctx.fillStyle = c.positive ? "rgba(22, 44, 72, 0.9)" : "rgba(156, 43, 29, 0.92)";
        ctx.beginPath();
        ctx.roundRect(c.x - tw / 2, c.y - 13, tw, 22, 5);
        ctx.fill();
        ctx.fillStyle = "#fbf7ec";
        ctx.fillText(c.text, c.x, c.y + 2);
        ctx.restore();
      }
      if (this.stampFlash > 0) {
        ctx.save();
        ctx.globalAlpha = this.stampFlash * 0.85;
        const sx = w - 68;
        const sy = 44;
        ctx.translate(sx, sy);
        ctx.rotate(-0.12);
        ctx.strokeStyle = "#c43c2b";
        ctx.lineWidth = 3;
        ctx.fillStyle = "rgba(251, 247, 236, 0.92)";
        ctx.fillRect(-38, -18, 76, 36);
        ctx.strokeRect(-38, -18, 76, 36);
        ctx.fillStyle = "#c43c2b";
        ctx.font = '700 13px "Spectral", serif';
        ctx.textAlign = "center";
        ctx.fillText("ENACTED", 0, 5);
        ctx.restore();
      }
      ctx.restore();
    }
    drawTelegraphLine(ctx, w, h, rail) {
      const poleCount = Math.min(6, 2 + Math.floor(rail / 18));
      const startX = w * 0.16;
      const endX = w * 0.72;
      const baseY = h * 0.73;
      const poleH = h * 0.14;
      ctx.strokeStyle = "#162c48";
      ctx.lineWidth = 1.6;
      const tops = [];
      for (let i = 0; i < poleCount; i++) {
        const t = poleCount === 1 ? 0.5 : i / (poleCount - 1);
        const px = startX + (endX - startX) * t;
        const py = baseY - poleH;
        tops.push({ x: px, y: py });
        ctx.beginPath();
        ctx.moveTo(px, baseY);
        ctx.lineTo(px, py);
        ctx.moveTo(px - 6, py + 4);
        ctx.lineTo(px + 6, py + 4);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(22, 44, 72, 0.55)";
      ctx.lineWidth = 1;
      for (let i = 0; i < tops.length - 1; i++) {
        const a = tops[i];
        const b = tops[i + 1];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y + 4);
        ctx.quadraticCurveTo((a.x + b.x) / 2, a.y + 11, b.x, b.y + 4);
        ctx.stroke();
      }
      if (tops.length >= 2) {
        const sparkPos = this.time * 0.45 % 1;
        const sx = startX + (endX - startX) * sparkPos;
        const sy = baseY - poleH + 6 + Math.sin(sparkPos * Math.PI * (poleCount - 1)) * 4;
        ctx.fillStyle = "#f6c85f";
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    destroy() {
      this.resizeObserver?.disconnect();
    }
  };

  // src/data.ts
  var GLOSSARY = [
    {
      id: "sovereignty",
      term: "National Sovereignty",
      definition: "A country\u2019s right to govern itself, set its own laws and taxes, and stay independent without foreign powers forcing unfair treaties.",
      realWorld: "Meiji Japan modernized quickly so Western empires would treat it as an equal nation and end unequal trade treaties."
    },
    {
      id: "feudal_stipends",
      term: "Feudal Stipends",
      definition: "Fixed yearly rice or money salaries paid by the government to former samurai warriors from the old feudal system.",
      realWorld: "Early Meiji leaders paid out nearly a third of the national budget in stipends before replacing them with one-time bonds to fund schools and railways."
    },
    {
      id: "emergency_bonds",
      term: "Emergency Bonds & Debt Service",
      definition: "Government IOUs sold to borrow cash right away during a crisis. Debt service is the interest the government must pay every turn until the debt is manageable.",
      realWorld: "Countries still issue Treasury bonds today to fund emergencies or infrastructure\u2014but too much debt eats up future tax revenue in interest."
    },
    {
      id: "subsidies",
      term: "Farm Community Subsidies",
      definition: "Government financial support given to farming villages to keep food harvests steady, help with irrigation, and prevent rural hardship.",
      realWorld: "Stable food supplies keep families fed, lower social unrest, and protect the land taxes that fund a developing economy."
    },
    {
      id: "tariffs_shocks",
      term: "Tariffs & Trade Shocks",
      definition: "A tariff is a tax on imported goods. A trade shock is a sudden drop in export prices or foreign sanctions that shrinks a country\u2019s income overnight.",
      realWorld: "Because 19th-century unequal treaties capped Japan\u2019s tariffs, Japan had to rely on high-quality silk exports to earn foreign currency."
    },
    {
      id: "export_quality",
      term: "Export Silk Quality",
      definition: "Using mechanized silk-reeling mills and strict inspection so Japanese silk sells for top prices in world markets.",
      realWorld: "Raw silk became Japan\u2019s #1 export, earning the gold and foreign currency needed to buy steamships, steel, and factory machinery."
    },
    {
      id: "universal_literacy",
      term: "Universal Literacy & Centralized Academies",
      definition: "Teaching every child to read, write, and do math\u2014and running uniform national schools modeled on global science and engineering curricula.",
      realWorld: "A literate workforce learns new factory machines, telegraph codes, and engineering blueprints far faster."
    },
    {
      id: "rail_telegraph",
      term: "Rail & Telegraph Networks",
      definition: "Steam trains that move goods and people across provinces, paired with telegraph wires that send messages in minutes instead of weeks.",
      realWorld: "Faster transport and communication connect farms to ports and help governments collect taxes efficiently."
    },
    {
      id: "shipyards",
      term: "Modern Shipyards & Heavy Industry",
      definition: "Drydocks, cranes, and steelworks capable of building and repairing modern steamships and heavy machinery at home.",
      realWorld: "Domestic shipyards strengthened Japan\u2019s defense and merchant fleet, helping deter Western gunboat diplomacy."
    },
    {
      id: "reform_compromise",
      term: "Reform Compromise",
      definition: "Temporarily slowing down rapid changes to listen to traditional communities and calm political tension.",
      realWorld: "Rapid change can spark rebellions; leaders often balance speed of reform against keeping society united."
    },
    {
      id: "treasury",
      term: "State Treasury & Budget Ledger",
      definition: "The government\u2019s bank account. A budget ledger tracks all money coming in (taxes, exports) minus all money going out (schools, rails, interest).",
      realWorld: "Just like a household budget, spending more than you earn requires borrowing\u2014which adds interest costs later."
    }
  ];
  var CONCEPT_EXPLANATIONS = {
    feudal_stipends: {
      id: "feudal_stipends",
      title: "Abolishing Feudal Stipends",
      badge: "NEW SYSTEM",
      plainExplanation: "In 1868, the new Meiji government inherited huge yearly payments (stipends) to former samurai. Converting stipends into modest bonds frees \xA518M every turn for schools and railways\u2014but angers traditionalists, raising Social Unrest.",
      realWorldLink: "Real History: In the 1870s (Chitsuroku Shobun), Meiji leaders ended hereditary stipends so the state could afford nationwide modernization."
    },
    study_missions: {
      id: "study_missions",
      title: "Overseas Study Missions",
      badge: "HISTORICAL MILESTONE",
      plainExplanation: "Meiji reformers sent diplomats, engineers, and students across the United States and Europe to study public schools, factories, banking, and railways\u2014then adapted the best blueprints for Japan.",
      realWorldLink: "Real History: The Iwakura Mission (1871\u20131873) brought back ideas that shaped Japan\u2019s universal education and industrial policy."
    },
    centralized_academies: {
      id: "centralized_academies",
      title: "Centralized Academies Activated",
      badge: "POLICY GUIDE",
      plainExplanation: "Centralized Academies establish strict, uniform national schools modeled on Western science and engineering curricula. Your Literacy & Industry investments gain +35% efficiency, fast-tracking technical experts\u2014at the cost of +5 Social Unrest per turn from rapid cultural change.",
      realWorldLink: 'Real History: The 1872 Fundamental Code of Education aimed for "no community with an illiterate family, nor a family with an illiterate person."'
    },
    trade_shock: {
      id: "trade_shock",
      title: "Trade Shocks & Foreign Pressure",
      badge: "ECONOMIC ALERT",
      plainExplanation: "Global markets can swing suddenly! When a Trade Shock or Western Gunboat pressure hits, your silk export earnings drop or sovereignty is tested. You can weather the storm using Treasury reserves, Export Quality upgrades, or Emergency Bonds.",
      realWorldLink: "Real Economics: Export-driven economies keep cash reserves or diversify industry so one price drop does not bankrupt the nation."
    },
    emergency_bonds: {
      id: "emergency_bonds",
      title: "How Emergency Bonds & Debt Interest Work",
      badge: "FINANCE GUIDE",
      plainExplanation: "Issuing Emergency Bonds adds +\xA540M to your Treasury right now so you can survive a shock or finish a vital project. However, it adds \xA540M to National Debt, and you must pay 10% Debt Interest every turn. Keep Debt below \xA5220M to avoid sovereign default!",
      realWorldLink: "Real Finance: Borrowing can save an economy in an emergency, but compound interest shrinks future budgets if debt grows too large."
    },
    reform_compromise: {
      id: "reform_compromise",
      title: "Enacting a Reform Compromise",
      badge: "SOCIAL POLICY",
      plainExplanation: "When Social Unrest climbs above 60%, rebellion threatens your reforms. A Reform Compromise slows modernization gains by 25% for one turn to appease traditionalists and calm Unrest by -14%.",
      realWorldLink: "Real Governance: Lasting reform requires balancing ambitious progress with social stability so citizens do not revolt."
    },
    farm_subsidies: {
      id: "farm_subsidies",
      title: "Farm Community Subsidies",
      badge: "AGRICULTURE GUIDE",
      plainExplanation: "Spending \xA515M on Farm Community Subsidies supports rural villages with irrigation and seed banks. It boosts Food Stability (+12%), calms Unrest (-6%), and protects steady Land Tax revenue.",
      realWorldLink: "Real Economics: Industrializing nations still depend on healthy farms to feed growing factory cities and keep taxes reliable."
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "Welcome to 1868: The Meiji Challenge",
      text: "Western gunboats have arrived off Japan\u2019s coast. Over 15 two-year turns (1868\u20131898), guide Japan to rapid modernization\u2014reaching 70%+ Sovereignty while keeping Social Unrest under 100% and Debt under control.",
      hint: "Watch the live coastal panorama transform as you build!",
      highlightSelector: "#panorama-wrap"
    },
    {
      title: "Step 1: Allocate State Revenues",
      text: "Use the sliders or +/- buttons to divide your Treasury across 4 pillars: Universal Literacy, Rail & Telegraph, Modern Shipyards, and Export Silk Quality. Every yen spent builds real capacity on the map.",
      hint: "Try investing in Literacy and Silk Exports early for strong growth.",
      highlightSelector: "#panel-budget",
      mobileTab: "panel-budget"
    },
    {
      title: "Step 2: Balance Policy & Ledger",
      text: "Use Policy Tools when needed: Farm Subsidies protect food and taxes, Reform Compromises calm unrest, and Emergency Bonds borrow cash during trade shocks. Check the National Ledger to see Income vs. Expenses.",
      hint: "Tap any stat pill or Glossary anytime for plain definitions.",
      highlightSelector: "#panel-policy",
      mobileTab: "panel-policy"
    },
    {
      title: "Step 3: Enact Your 2-Year Plan!",
      text: 'When your budget looks balanced, press the vermilion "Enact 2-Year Plan \u2192" stamp button below to advance two years, collect revenues, and face Meiji-era historical events.',
      hint: 'Click "Got It!" or press Enact 2-Year Plan to begin!',
      highlightSelector: "#btn-enact"
    }
  ];
  function getScheduledOrDynamicEvent(state2) {
    if (state2.turn === 2) {
      return {
        id: "evt_stipends",
        year: state2.year,
        title: "The Feudal Stipend Dilemma",
        badge: "1870 \u2022 FISCAL REFORM",
        conceptId: "feudal_stipends",
        description: "Paying hereditary rice stipends to former samurai drains \xA518M from the Treasury every turn. Reformers propose replacing stipends with modest government bonds to unlock funds for schools and railroads.",
        historicalNote: "Historically, Japan commuted samurai stipends into interest-bearing bonds in the 1870s, freeing funds for modernization while sparking samurai discontent.",
        choices: [
          {
            id: "abolish_now",
            label: "Abolish Feudal Stipends Immediately",
            summary: "Saves \xA518M/turn permanently \u2022 +14% Social Unrest",
            effectText: "Feudal stipends abolished! State revenue freed (+\xA518M/turn), Unrest +14%.",
            apply: (s) => {
              s.stipendsAbolished = true;
              s.unrest = Math.min(100, s.unrest + 14);
              return "Feudal stipends abolished! You now save \xA518M every turn, though displaced samurai raised Unrest (+14%).";
            }
          },
          {
            id: "gradual_buyout",
            label: "Gradual Buyout with Compensation",
            summary: "Costs \xA520M now, saves \xA518M/turn \u2022 +5% Social Unrest",
            effectText: "Gradual buyout eased tensions (-\xA520M Treasury, Unrest +5%).",
            apply: (s) => {
              s.stipendsAbolished = true;
              s.treasury -= 20;
              s.unrest = Math.min(100, s.unrest + 5);
              return "A negotiated stipend buyout freed future budgets while keeping samurai unrest modest (+5%).";
            }
          }
        ]
      };
    }
    if (state2.turn === 3) {
      return {
        id: "evt_iwakura",
        year: state2.year,
        title: "Overseas Study Mission Returns",
        badge: "1872 \u2022 EDUCATION & INDUSTRY",
        conceptId: "study_missions",
        description: "Your study delegation returns from America and Europe with blueprints for uniform national schools, mechanized silk mills, and telegraph networks. You may now unlock Centralized Academies!",
        historicalNote: "The Iwakura Mission (1871\u20131873) convinced Meiji leaders that universal education and domestic industry were the foundations of national sovereignty.",
        choices: [
          {
            id: "adopt_academies",
            label: "Launch Centralized Academies Now",
            summary: "Unlocks & activates Centralized Academies \u2022 +8% Literacy, +4% Unrest",
            effectText: "Centralized Academies launched! Literacy +8%, Unrest +4%.",
            apply: (s) => {
              s.academiesUnlocked = true;
              s.policies.centralizedAcademies = true;
              s.literacy = Math.min(100, s.literacy + 8);
              s.unrest = Math.min(100, s.unrest + 4);
              return "Centralized Academies are now active! Technical experts will accelerate Literacy and Industry.";
            }
          },
          {
            id: "focus_silk_blueprints",
            label: "Prioritize Silk Mill Blueprints",
            summary: "Unlocks Academies (inactive) \u2022 +10% Export Silk Quality, +\xA512M",
            effectText: "French-style silk reeling blueprints adopted! Silk Quality +10%, +\xA512M.",
            apply: (s) => {
              s.academiesUnlocked = true;
              s.silkQuality = Math.min(100, s.silkQuality + 10);
              s.treasury += 12;
              return "Mechanized silk filature blueprints boosted Export Silk Quality (+10%) and trade income (+\xA512M).";
            }
          }
        ]
      };
    }
    if (state2.turn === 5) {
      return {
        id: "evt_silk_shock",
        year: state2.year,
        title: "Global Silk Price Shock!",
        badge: "1876 \u2022 TRADE SHOCK",
        isCrisis: true,
        conceptId: "trade_shock",
        description: "A European recession and competing silk suppliers have caused global silk prices to fall by 30% for the next two turns! Export revenues will tighten.",
        historicalNote: "Meiji Japan depended heavily on raw silk exports for foreign currency; strict quality inspection at mills like Tomioka helped Japanese silk outcompete rivals.",
        choices: [
          {
            id: "quality_inspection",
            label: "Enforce Strict Silk Quality Inspection",
            summary: "Costs \xA512M \u2022 +8% Silk Quality, softens price drop",
            effectText: "Quality standards protected buyers! Silk Quality +8%, milder market dip.",
            apply: (s) => {
              s.treasury -= 12;
              s.silkQuality = Math.min(100, s.silkQuality + 8);
              s.silkMarketMult = 0.85;
              return "Strict quality seals kept European buyers loyal despite the global slowdown.";
            }
          },
          {
            id: "absorb_shock",
            label: "Conserve Cash & Weather the Dip",
            summary: "No upfront cost \u2022 Silk export prices drop to 70% next turn",
            effectText: "Treasury conserved, but silk export prices dropped to 70%.",
            apply: (s) => {
              s.silkMarketMult = 0.7;
              return "You conserved cash; consider Emergency Bonds or Farm Subsidies if revenue tightens.";
            }
          }
        ]
      };
    }
    if (state2.turn === 7) {
      return {
        id: "evt_gunboat",
        year: state2.year,
        title: "Western Gunboat Diplomacy",
        badge: "1880 \u2022 SOVEREIGNTY TEST",
        isCrisis: true,
        conceptId: "trade_shock",
        description: "Foreign steam frigates anchor outside the harbor, demanding extended unequal tariff treaties. Strong domestic shipyards and literacy strengthen your diplomatic hand.",
        historicalNote: "Western powers used naval pressure to enforce unequal treaties until Japan proved its industrial, legal, and military modernization in the 1890s.",
        choices: [
          {
            id: "stand_firm",
            label: "Stand Firm & Showcase Domestic Shipyards",
            summary: state2.shipyards >= 35 ? "Shipyards \u2265 35%: +10% Sovereignty, +\xA510M confidence" : "Shipyards < 35%: Costs \xA518M diplomatic mobilization, +4% Sovereignty",
            effectText: "Diplomatic stand enacted.",
            apply: (s) => {
              s.gunboatPressure = 2;
              if (s.shipyards >= 35) {
                s.sovereignty = Math.min(100, s.sovereignty + 10);
                s.treasury += 10;
                return "Foreign envoys were impressed by your modern shipyards! Sovereignty rose +10%.";
              }
              s.treasury -= 18;
              s.sovereignty = Math.min(100, s.sovereignty + 4);
              return "Emergency coastal defenses deterred pressure (-\xA518M), gaining +4% Sovereignty. Invest in Shipyards!";
            }
          },
          {
            id: "trade_concession",
            label: "Sign Temporary Tariff Concession",
            summary: "Avoids immediate cost \u2022 -8% Sovereignty, +6% Unrest",
            effectText: "Concession signed: Sovereignty -8%, Unrest +6%.",
            apply: (s) => {
              s.gunboatPressure = 2;
              s.sovereignty = Math.max(0, s.sovereignty - 8);
              s.unrest = Math.min(100, s.unrest + 6);
              return "Temporary tariff concessions bought time, but hurt National Sovereignty (-8%).";
            }
          }
        ]
      };
    }
    if (state2.turn === 10) {
      return {
        id: "evt_uprising",
        year: state2.year,
        title: "Traditionalist & Rural Protests",
        badge: "1886 \u2022 SOCIAL DISRUPTION",
        isCrisis: true,
        description: "Rapid industrialization, land taxes, and Western customs have stirred protests in rural prefectures. How will your planning bureau respond?",
        historicalNote: "Japan\u2019s rapid transformation caused real hardship for farmers and former samurai, leading to the Satsuma Rebellion (1877) and Freedom and People\u2019s Rights debates.",
        choices: [
          {
            id: "rural_relief",
            label: "Fund Rural Grain Relief & Local Councils",
            summary: "Costs \xA520M \u2022 Unrest -16%, Food Stability +10%",
            effectText: "Relief calmed provinces! Unrest -16%, Food +10%.",
            apply: (s) => {
              s.treasury -= 20;
              s.unrest = Math.max(0, s.unrest - 16);
              s.foodStability = Math.min(100, s.foodStability + 10);
              return "Grain relief and local assemblies restored calm across the prefectures (-16% Unrest).";
            }
          },
          {
            id: "push_through",
            label: "Maintain Full Industrial Pace",
            summary: "No cost \u2022 +12% Unrest, +6% Rail & Industry",
            effectText: "Industrial pace held (+6% Rail), but Unrest rose +12%.",
            apply: (s) => {
              s.unrest = Math.min(100, s.unrest + 12);
              s.rail = Math.min(100, s.rail + 6);
              return "Projects stayed on schedule, but rural resentment pushed Unrest up (+12%).";
            }
          }
        ]
      };
    }
    if (state2.turn === 12) {
      return {
        id: "evt_treaty_talks",
        year: state2.year,
        title: "World Exposition & Treaty Revision",
        badge: "1890 \u2022 INDUSTRIAL MILESTONE",
        description: "Japanese silk, steam railways, and high literacy draw international acclaim! Western diplomats open talks to revise the unequal treaties.",
        historicalNote: "By 1894, Britain signed the Anglo-Japanese Treaty of Commerce and Navigation\u2014the first major step restoring Japan\u2019s full tariff and legal sovereignty.",
        choices: [
          {
            id: "host_showcase",
            label: "Showcase Silk & Engineering Blueprints",
            summary: "Costs \xA515M \u2022 Silk prices boom (+25%), +10% Sovereignty",
            effectText: "International acclaim! Silk boom (+25% prices) & Sovereignty +10%.",
            apply: (s) => {
              s.treasury -= 15;
              s.silkMarketMult = 1.25;
              s.sovereignty = Math.min(100, s.sovereignty + 10);
              return "Your industrial pavilion dazzled delegates! Export silk prices surged and Sovereignty climbed +10%.";
            }
          },
          {
            id: "pay_down_debt",
            label: "Direct Export Windfall to Debt Relief",
            summary: "Reduces National Debt by \xA525M \u2022 +5% Sovereignty",
            effectText: "Debt reduced by \xA525M and Sovereignty +5%.",
            apply: (s) => {
              s.debt = Math.max(0, s.debt - 25);
              s.sovereignty = Math.min(100, s.sovereignty + 5);
              return "Fiscal discipline impressed international banks, trimming \xA525M off National Debt.";
            }
          }
        ]
      };
    }
    if (state2.turn === 14) {
      return {
        id: "evt_final_push",
        year: state2.year,
        title: "Eve of the 20th Century",
        badge: "1894 \u2022 FINAL SPRINT",
        description: "Only two turns remain before 1898! Your rail lines link major ports and universal schools have graduated a new generation of engineers.",
        historicalNote: "Within a single 30-year generation, Japan transformed from an isolated feudal society into Asia\u2019s first industrialized nation.",
        choices: [
          {
            id: "national_rail_link",
            label: "Complete the Trunk Rail & Shipyard Line",
            summary: "Costs \xA516M \u2022 +8% Rail, +8% Shipyards, +6% Sovereignty",
            effectText: "Trunk line completed! Rail +8%, Shipyards +8%, Sovereignty +6%.",
            apply: (s) => {
              s.treasury -= 16;
              s.rail = Math.min(100, s.rail + 8);
              s.shipyards = Math.min(100, s.shipyards + 8);
              s.sovereignty = Math.min(100, s.sovereignty + 6);
              return "The trunk railway and ironclad shipyards stand ready for the new century!";
            }
          },
          {
            id: "civic_stability",
            label: "Invest in Civic Harmony & Debt Reduction",
            summary: "Unrest -10%, Debt -\xA515M, Food +8%",
            effectText: "Civic harmony strengthened! Unrest -10%, Debt -\xA515M.",
            apply: (s) => {
              s.unrest = Math.max(0, s.unrest - 10);
              s.debt = Math.max(0, s.debt - 15);
              s.foodStability = Math.min(100, s.foodStability + 8);
              return "Broad prosperity and lower debt set a stable foundation for 1898.";
            }
          }
        ]
      };
    }
    return null;
  }

  // src/simulation.ts
  var MAX_TURNS = 15;
  var START_YEAR = 1868;
  var EMERGENCY_BOND_AMOUNT = 40;
  var FARM_SUBSIDY_COST = 15;
  var FEUDAL_STIPEND_COST = 18;
  var DEBT_INTEREST_RATE = 0.1;
  function createInitialState(withTutorial = true) {
    const initialHistory = [
      {
        year: START_YEAR,
        turn: 1,
        gdpIndex: 100,
        silkExportRev: 14,
        sovereignty: 52,
        unrest: 24,
        literacy: 22
      }
    ];
    return {
      screen: "title",
      turn: 1,
      maxTurns: MAX_TURNS,
      year: START_YEAR,
      treasury: 80,
      debt: 0,
      literacy: 22,
      rail: 8,
      shipyards: 10,
      silkQuality: 20,
      foodStability: 65,
      unrest: 24,
      sovereignty: 52,
      gdpIndex: 100,
      silkMarketMult: 1,
      stipendsAbolished: false,
      academiesUnlocked: false,
      gunboatPressure: 1,
      allocation: {
        literacy: 15,
        rail: 15,
        shipyards: 10,
        silk: 15
      },
      policies: {
        emergencyBond: false,
        reformCompromise: false,
        farmSubsidy: false,
        centralizedAcademies: false
      },
      seenConcepts: {},
      history: initialHistory,
      lastTurnSummary: "Welcome to 1868. Allocate your initial state revenue to launch Japan\u2019s modernization.",
      lastDeltas: [],
      activeEvent: null,
      victory: false,
      endReason: "",
      score: 0,
      grade: "B",
      tutorialStep: withTutorial ? 0 : -1
    };
  }
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }
  function getTotalBudgetSpend(alloc) {
    return alloc.literacy + alloc.rail + alloc.shipyards + alloc.silk;
  }
  function computeProjectedLedger(state2) {
    const landTax = Math.round(24 + state2.foodStability * 0.24 + state2.rail * 0.14);
    const silkExportRev = Math.round(
      (10 + state2.silkQuality * 0.44 + state2.literacy * 0.08) * state2.silkMarketMult
    );
    const railTradeRev = Math.round(6 + state2.rail * 0.28 + state2.shipyards * 0.18 + state2.literacy * 0.1);
    const bondProceeds = state2.policies.emergencyBond ? EMERGENCY_BOND_AMOUNT : 0;
    const totalIncome = landTax + silkExportRev + railTradeRev + bondProceeds;
    const budgetSpend = getTotalBudgetSpend(state2.allocation);
    const subsidyCost = state2.policies.farmSubsidy ? FARM_SUBSIDY_COST : 0;
    const projectedDebt = state2.debt + (state2.policies.emergencyBond ? EMERGENCY_BOND_AMOUNT : 0);
    const debtInterest = Math.round(projectedDebt * DEBT_INTEREST_RATE);
    const feudalStipends = state2.stipendsAbolished ? 0 : FEUDAL_STIPEND_COST;
    const totalExpenses = budgetSpend + subsidyCost + debtInterest + feudalStipends;
    const netChange = totalIncome - totalExpenses;
    return {
      landTax,
      silkExportRev,
      railTradeRev,
      bondProceeds,
      totalIncome,
      budgetSpend,
      subsidyCost,
      debtInterest,
      feudalStipends,
      totalExpenses,
      netChange
    };
  }
  function setBudgetAllocation(state2, key, amount) {
    const clean = clamp(Math.round(amount / 5) * 5, 0, 60);
    state2.allocation[key] = clean;
  }
  function computeModernizationScore(state2) {
    const infraAvg = (state2.literacy + state2.rail + state2.shipyards + state2.silkQuality) / 4;
    const stabilityBonus = state2.foodStability * 0.35 + (100 - state2.unrest) * 0.45;
    const sovBonus = state2.sovereignty * 3.2;
    const gdpBonus = state2.gdpIndex * 1.1;
    const debtPenalty = state2.debt * 1.4;
    return Math.max(0, Math.round(infraAvg * 3.5 + stabilityBonus + sovBonus + gdpBonus - debtPenalty));
  }
  function computeGrade(state2) {
    if (!state2.victory) return "F";
    if (state2.score >= 860 && state2.sovereignty >= 85 && state2.unrest <= 45) return "S";
    if (state2.score >= 740 && state2.sovereignty >= 75) return "A";
    if (state2.score >= 610) return "B";
    return "C";
  }
  function advanceTurn(state2) {
    const ledger = computeProjectedLedger(state2);
    const deltas = [];
    if (state2.policies.emergencyBond) {
      state2.debt += EMERGENCY_BOND_AMOUNT;
      deltas.push({ label: `Bonds +\xA5${EMERGENCY_BOND_AMOUNT}M`, positive: true });
    }
    state2.treasury += ledger.netChange;
    if (!state2.policies.emergencyBond && state2.debt > 0 && state2.treasury >= 95) {
      const repay = Math.min(state2.debt, 15);
      state2.debt -= repay;
      state2.treasury -= repay;
      deltas.push({ label: `Debt Paid -\xA5${repay}M`, positive: true });
    }
    const paceMult = state2.policies.reformCompromise ? 0.75 : 1;
    const academyMult = state2.policies.centralizedAcademies ? 1.35 : 1;
    const literacySynergy = 1 + state2.literacy / 220;
    const litGain = Math.round(state2.allocation.literacy * 0.42 * academyMult * paceMult);
    const railGain = Math.round(state2.allocation.rail * 0.38 * literacySynergy * paceMult);
    const shipGain = Math.round(state2.allocation.shipyards * 0.36 * literacySynergy * academyMult * paceMult);
    const silkGain = Math.round(state2.allocation.silk * 0.4 * literacySynergy * paceMult);
    state2.literacy = clamp(state2.literacy + litGain, 0, 100);
    state2.rail = clamp(state2.rail + railGain, 0, 100);
    state2.shipyards = clamp(state2.shipyards + shipGain, 0, 100);
    state2.silkQuality = clamp(state2.silkQuality + silkGain, 0, 100);
    if (litGain > 0) deltas.push({ label: `Literacy +${litGain}%`, positive: true });
    if (railGain > 0) deltas.push({ label: `Rail +${railGain}%`, positive: true });
    if (shipGain > 0) deltas.push({ label: `Shipyards +${shipGain}%`, positive: true });
    if (silkGain > 0) deltas.push({ label: `Silk +${silkGain}%`, positive: true });
    let foodDelta = -4;
    if (state2.policies.farmSubsidy) {
      foodDelta += 14;
      deltas.push({ label: "Farm Aid +10% Food", positive: true });
    }
    if (state2.rail >= 40) foodDelta += 2;
    state2.foodStability = clamp(state2.foodStability + foodDelta, 0, 100);
    const totalSpeed = litGain + railGain + shipGain + silkGain;
    let unrestDelta = Math.round(totalSpeed * 0.22);
    if (state2.policies.centralizedAcademies) unrestDelta += 5;
    if (state2.foodStability < 45) unrestDelta += 9;
    else if (state2.foodStability >= 70) unrestDelta -= 4;
    if (state2.policies.farmSubsidy) unrestDelta -= 6;
    if (state2.policies.reformCompromise) {
      unrestDelta -= 14;
      deltas.push({ label: "Compromise -14% Unrest", positive: true });
    }
    state2.unrest = clamp(state2.unrest + unrestDelta, 0, 100);
    if (unrestDelta > 4) {
      deltas.push({ label: `Unrest +${unrestDelta}%`, positive: false });
    }
    let sovDelta = Math.round((shipGain * 0.34 + litGain * 0.22 + railGain * 0.16) * paceMult);
    if (state2.debt >= 120) sovDelta -= 4;
    if (state2.gunboatPressure > 0) {
      sovDelta -= 2;
      state2.gunboatPressure = Math.max(0, state2.gunboatPressure - 1);
    }
    if (state2.unrest >= 75) sovDelta -= 4;
    state2.sovereignty = clamp(state2.sovereignty + sovDelta, 0, 100);
    if (sovDelta !== 0) {
      deltas.push({
        label: `Sovereignty ${sovDelta > 0 ? "+" : ""}${sovDelta}%`,
        positive: sovDelta > 0
      });
    }
    const targetGdp = Math.round(
      90 + state2.literacy * 1.15 + state2.rail * 1.25 + state2.shipyards * 1.2 + state2.silkQuality * 1.05 + state2.foodStability * 0.35
    );
    state2.gdpIndex = Math.max(80, Math.round(state2.gdpIndex * 0.35 + targetGdp * 0.65));
    if (state2.silkMarketMult < 1) {
      state2.silkMarketMult = Math.min(1, +(state2.silkMarketMult + 0.12).toFixed(2));
    } else if (state2.silkMarketMult > 1) {
      state2.silkMarketMult = Math.max(1, +(state2.silkMarketMult - 0.1).toFixed(2));
    }
    state2.policies.emergencyBond = false;
    state2.policies.reformCompromise = false;
    state2.turn += 1;
    state2.year = START_YEAR + (state2.turn - 1) * 2;
    state2.score = computeModernizationScore(state2);
    state2.history.push({
      year: state2.year,
      turn: state2.turn,
      gdpIndex: state2.gdpIndex,
      silkExportRev: ledger.silkExportRev,
      sovereignty: state2.sovereignty,
      unrest: state2.unrest,
      literacy: state2.literacy
    });
    state2.lastDeltas = deltas;
    state2.lastTurnSummary = `Year ${state2.year}: Net Treasury ${ledger.netChange >= 0 ? "+" : ""}\xA5${ledger.netChange}M \u2022 GDP ${state2.gdpIndex} \u2022 Sovereignty ${state2.sovereignty}%.`;
    if (state2.unrest >= 100) {
      state2.screen = "gameover";
      state2.victory = false;
      state2.grade = "F";
      state2.endReason = "Social Unrest reached 100%, triggering a nationwide uprising that halted modernization. Try using Reform Compromises and Farm Subsidies when unrest climbs!";
      return { ledger, deltas, triggeredEvent: false };
    }
    if (state2.sovereignty <= 0) {
      state2.screen = "gameover";
      state2.victory = false;
      state2.grade = "F";
      state2.endReason = "National Sovereignty collapsed under foreign gunboat pressure and unequal treaties. Invest earlier in Shipyards, Literacy, and keep foreign debt manageable.";
      return { ledger, deltas, triggeredEvent: false };
    }
    if (state2.treasury < -80 || state2.debt >= 220) {
      state2.screen = "gameover";
      state2.victory = false;
      state2.grade = "F";
      state2.endReason = "Sovereign Default! Unchecked deficits and debt interest allowed foreign creditors to seize port customs. Balance Silk Exports and Taxes against spending.";
      return { ledger, deltas, triggeredEvent: false };
    }
    if (state2.turn > state2.maxTurns) {
      state2.year = 1898;
      state2.screen = "gameover";
      state2.victory = state2.sovereignty >= 70;
      state2.grade = computeGrade(state2);
      state2.endReason = state2.victory ? "Congratulations! In a single 30-year generation (1868\u20131898), Japan industrialized, achieved universal schooling, and preserved full National Sovereignty!" : `You reached 1898, but National Sovereignty (${state2.sovereignty}%) fell short of the 70% threshold needed to end unequal foreign treaties. Try investing more in Shipyards and Literacy!`;
      return { ledger, deltas, triggeredEvent: false };
    }
    const evt = getScheduledOrDynamicEvent(state2);
    if (evt) {
      state2.activeEvent = evt;
      return { ledger, deltas, triggeredEvent: true };
    }
    return { ledger, deltas, triggeredEvent: false };
  }

  // src/ui.ts
  var BUDGET_ITEMS = [
    {
      key: "literacy",
      title: "Universal Literacy & Academies",
      desc: "Public schools & Western curricula; fast-tracks engineers and boosts all industry.",
      glossary: "universal_literacy"
    },
    {
      key: "rail",
      title: "Rail & Telegraph Networks",
      desc: "Connects prefectures, speeds grain delivery, and expands tax collection.",
      glossary: "rail_telegraph"
    },
    {
      key: "shipyards",
      title: "Modern Shipyards & Heavy Industry",
      desc: "Builds ironclad steamships and steelworks to protect National Sovereignty.",
      glossary: "shipyards"
    },
    {
      key: "silk",
      title: "Export Silk Quality",
      desc: "Mechanized filature mills & grading; earns vital foreign currency.",
      glossary: "export_quality"
    }
  ];
  var MeijiUI = class {
    callbacks;
    highlightedEl = null;
    activeModalKind = "none";
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindStaticEvents();
    }
    bindStaticEvents() {
      document.getElementById("btn-start-tutorial")?.addEventListener("click", () => {
        meijiAudio.unlockAndStartBgm();
        meijiAudio.playSfx("stamp");
        this.callbacks.onStart(true);
      });
      document.getElementById("btn-start-free")?.addEventListener("click", () => {
        meijiAudio.unlockAndStartBgm();
        meijiAudio.playSfx("stamp");
        this.callbacks.onStart(false);
      });
      document.getElementById("btn-enact")?.addEventListener("click", () => {
        meijiAudio.unlockAndStartBgm();
        this.callbacks.onEnactTurn();
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        meijiAudio.unlockAndStartBgm();
        meijiAudio.playSfx("coin");
        this.openGlossary();
      });
      document.getElementById("btn-mute")?.addEventListener("click", () => {
        const muted = meijiAudio.toggleMute();
        const btn = document.getElementById("btn-mute");
        if (btn) btn.textContent = muted ? "\u266A Off" : "\u266A On";
      });
      document.getElementById("btn-restart")?.addEventListener("click", () => {
        meijiAudio.playSfx("coin");
        this.callbacks.onRestart();
      });
      document.querySelectorAll("#mobile-tabs .tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          meijiAudio.playSfx("coin", 1.08);
          const targetId = btn.dataset.tab;
          if (targetId) this.setMobileTab(targetId);
        });
      });
      document.querySelectorAll("[data-glossary]").forEach((el) => {
        el.addEventListener("click", () => {
          meijiAudio.unlockAndStartBgm();
          meijiAudio.playSfx("coin");
          const termId = el.dataset.glossary;
          this.openGlossary(termId);
        });
      });
      document.getElementById("modal-backdrop")?.addEventListener("click", (e) => {
        if (e.target === e.currentTarget && (this.activeModalKind === "glossary" || this.activeModalKind === "concept")) {
          this.closeModal();
        }
      });
    }
    setMobileTab(panelId) {
      document.querySelectorAll("#mobile-tabs .tab-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.tab === panelId);
      });
      document.querySelectorAll("#dashboard-deck .panel").forEach((p) => {
        p.classList.toggle("mobile-active", p.id === panelId);
      });
    }
    updateBestRecord(profile2) {
      const el = document.getElementById("title-best-record");
      if (!el) return;
      if (profile2.bestScore > 0) {
        el.textContent = `Best Modernization Record: ${profile2.bestScore} pts (Grade ${profile2.bestGrade}) \u2022 ${profile2.runsCompleted} Era${profile2.runsCompleted === 1 ? "" : "s"} Completed`;
      } else {
        el.textContent = "K\u201312 Interactive History & Economics Simulation \u2022 Mouse & Touch Ready";
      }
    }
    render(state2) {
      document.body.classList.toggle("screen-title", state2.screen === "title");
      const titleEl = document.getElementById("title-overlay");
      if (titleEl) {
        titleEl.classList.toggle("hidden", state2.screen !== "title");
      }
      const muteBtn = document.getElementById("btn-mute");
      if (muteBtn) muteBtn.textContent = meijiAudio.isMuted() ? "\u266A Off" : "\u266A On";
      const yearEl = document.getElementById("hud-year");
      const turnEl = document.getElementById("hud-turn");
      if (yearEl) yearEl.textContent = String(state2.year);
      if (turnEl) turnEl.textContent = `Turn ${Math.min(state2.turn, state2.maxTurns)} / ${state2.maxTurns}`;
      const valTreasury = document.getElementById("val-treasury");
      const valDebt = document.getElementById("val-debt");
      const valSov = document.getElementById("val-sovereignty");
      if (valTreasury) valTreasury.textContent = `${state2.treasury < 0 ? "-" : ""}\xA5${Math.abs(state2.treasury)}M`;
      if (valDebt) valDebt.textContent = `\xA5${state2.debt}M`;
      if (valSov) valSov.textContent = `${state2.sovereignty}%`;
      document.getElementById("kpi-treasury")?.classList.toggle("danger", state2.treasury < 0);
      document.getElementById("kpi-debt")?.classList.toggle("danger", state2.debt >= 120);
      const kpiSov = document.getElementById("kpi-sovereignty");
      if (kpiSov) {
        kpiSov.classList.toggle("danger", state2.sovereignty < 40);
        kpiSov.classList.toggle("good", state2.sovereignty >= 70);
      }
      this.setMetric("literacy", state2.literacy);
      this.setMetric("rail", state2.rail);
      this.setMetric("shipyards", state2.shipyards);
      this.setMetric("silk", state2.silkQuality);
      this.setMetric("food", state2.foodStability);
      this.setMetric("unrest", state2.unrest);
      const banner = document.getElementById("active-status-banner");
      if (banner) {
        let msg = "";
        if (state2.unrest >= 75) {
          msg = "\u26A0\uFE0F High Social Unrest! Enact a Reform Compromise or Farm Subsidies to prevent uprising.";
        } else if (state2.silkMarketMult < 0.95) {
          msg = `\u{1F4C9} Global Silk Trade Shock: Export prices at ${Math.round(state2.silkMarketMult * 100)}%. Emergency Bonds available.`;
        } else if (state2.silkMarketMult > 1.05) {
          msg = `\u{1F4C8} World Silk Boom! Export prices surging at ${Math.round(state2.silkMarketMult * 100)}%.`;
        } else if (state2.gunboatPressure > 0 && state2.turn > 1) {
          msg = "\u2693 Western Gunboats anchored offshore \u2014 build Shipyards & Sovereignty!";
        }
        banner.textContent = msg;
        banner.classList.toggle("visible", Boolean(msg) && state2.screen === "playing");
      }
      const ledger = computeProjectedLedger(state2);
      this.renderBudgetPanel(state2, ledger.netChange);
      this.renderPolicyPanel(state2);
      this.renderLedgerAndChart(state2, ledger);
      const summaryEl = document.getElementById("enact-summary");
      const projectedBalance = state2.treasury + ledger.netChange;
      if (summaryEl) {
        summaryEl.innerHTML = `Spend: <strong>\xA5${ledger.totalExpenses}M</strong> \u2022 Income: <strong>\xA5${ledger.totalIncome}M</strong> \u2022 End Treasury: <strong class="${projectedBalance < 0 ? "neg" : "pos"}">${projectedBalance < 0 ? "-" : ""}\xA5${Math.abs(projectedBalance)}M</strong>`;
      }
      const enactBtn = document.getElementById("btn-enact");
      if (enactBtn) {
        enactBtn.disabled = state2.screen !== "playing" || state2.activeEvent !== null;
        enactBtn.textContent = state2.turn >= state2.maxTurns ? "Enact Final 1898 Plan \u2192" : "Enact 2-Year Plan \u2192";
      }
      this.renderTutorial(state2);
    }
    setMetric(id, val) {
      const bar = document.getElementById(`bar-${id}`);
      const num = document.getElementById(`val-${id}`);
      if (bar) bar.style.width = `${Math.max(0, Math.min(100, val))}%`;
      if (num) num.textContent = `${val}%`;
    }
    renderBudgetPanel(state2, _netChange) {
      const container = document.getElementById("budget-list");
      const remPill = document.getElementById("budget-remaining-pill");
      if (!container) return;
      const spent = getTotalBudgetSpend(state2.allocation);
      if (remPill) {
        remPill.textContent = `Allocated: \xA5${spent}M`;
      }
      container.innerHTML = "";
      for (const item of BUDGET_ITEMS) {
        const val = state2.allocation[item.key];
        const row = document.createElement("div");
        row.className = "alloc-row";
        row.innerHTML = `
        <div class="alloc-top">
          <span class="alloc-name">${item.title}</span>
          <span class="alloc-amount">\xA5${val}M</span>
        </div>
        <div class="alloc-desc">${item.desc}</div>
        <div class="alloc-controls">
          <button class="step-btn" type="button" aria-label="Decrease ${item.title}">\u2212</button>
          <input class="alloc-slider" type="range" min="0" max="60" step="5" value="${val}" aria-label="${item.title} budget" />
          <button class="step-btn" type="button" aria-label="Increase ${item.title}">+</button>
        </div>
      `;
        const [decBtn, incBtn] = Array.from(row.querySelectorAll(".step-btn"));
        const slider = row.querySelector(".alloc-slider");
        decBtn?.addEventListener("click", () => {
          meijiAudio.unlockAndStartBgm();
          meijiAudio.playSfx("coin", 0.94);
          setBudgetAllocation(state2, item.key, state2.allocation[item.key] - 5);
          this.callbacks.onStateChanged();
        });
        incBtn?.addEventListener("click", () => {
          meijiAudio.unlockAndStartBgm();
          meijiAudio.playSfx("coin", 1.06);
          setBudgetAllocation(state2, item.key, state2.allocation[item.key] + 5);
          this.callbacks.onStateChanged();
        });
        slider?.addEventListener("input", () => {
          meijiAudio.unlockAndStartBgm();
          meijiAudio.playSfx("coin", 1);
          setBudgetAllocation(state2, item.key, Number(slider.value));
          this.callbacks.onStateChanged();
        });
        container.appendChild(row);
      }
    }
    renderPolicyPanel(state2) {
      const container = document.getElementById("policy-list");
      if (!container) return;
      const policies = [
        {
          id: "farmSubsidy",
          title: "Farm Community Subsidies",
          tag: state2.policies.farmSubsidy ? "ACTIVE (-\xA515M)" : `\xA5${FARM_SUBSIDY_COST}M / turn`,
          desc: "Secures rural harvests (+10% Food Stability), calms Unrest (-6%), and keeps Land Tax steady.",
          conceptId: "farm_subsidies"
        },
        {
          id: "reformCompromise",
          title: "Reform Compromise",
          tag: state2.policies.reformCompromise ? "ENACTED" : "1-Turn Relief",
          desc: "Temporarily slows modernization (-25% pace) to appease traditionalists and lower Unrest (-14%).",
          conceptId: "reform_compromise"
        },
        {
          id: "emergencyBond",
          title: "Issue Emergency Bonds",
          tag: state2.policies.emergencyBond ? `+\xA5${EMERGENCY_BOND_AMOUNT}M QUEUED` : `+\xA5${EMERGENCY_BOND_AMOUNT}M Cash`,
          desc: "Borrow emergency funds to weather trade shocks. Adds \xA540M Debt & 10% interest per turn.",
          conceptId: "emergency_bonds"
        },
        {
          id: "centralizedAcademies",
          title: "Centralized Academies",
          tag: !state2.academiesUnlocked ? "Unlocks 1872" : state2.policies.centralizedAcademies ? "ACTIVE" : "Available",
          desc: "Uniform Western-style national schools fast-track technical experts (+35% Literacy/Shipyard gain, +5% Unrest).",
          locked: !state2.academiesUnlocked,
          conceptId: "centralized_academies"
        }
      ];
      container.innerHTML = "";
      for (const p of policies) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `policy-card${state2.policies[p.id] ? " active" : ""}${p.locked ? " locked" : ""}`;
        card.disabled = Boolean(p.locked);
        card.innerHTML = `
        <div class="policy-top">
          <span class="policy-title">${p.title}</span>
          <span class="policy-tag">${p.tag}</span>
        </div>
        <div class="policy-desc">${p.desc}</div>
      `;
        card.addEventListener("click", () => {
          if (p.locked) return;
          meijiAudio.unlockAndStartBgm();
          const nextVal = !state2.policies[p.id];
          state2.policies[p.id] = nextVal;
          meijiAudio.playSfx(nextVal ? "telegraph" : "coin");
          this.callbacks.onStateChanged();
          if (nextVal && !state2.seenConcepts[p.conceptId]) {
            state2.seenConcepts[p.conceptId] = true;
            this.showConceptPopup(p.conceptId);
          }
        });
        container.appendChild(card);
      }
    }
    renderLedgerAndChart(state2, ledger) {
      const gdpBadge = document.getElementById("gdp-badge");
      if (gdpBadge) gdpBadge.textContent = `GDP: ${state2.gdpIndex}`;
      const table = document.getElementById("ledger-table");
      if (table) {
        table.innerHTML = `
        <tbody>
          <tr><td>Land Tax Revenue</td><td class="num pos">+\xA5${ledger.landTax}M</td></tr>
          <tr><td>Silk Export Revenue (${Math.round(state2.silkMarketMult * 100)}%)</td><td class="num pos">+\xA5${ledger.silkExportRev}M</td></tr>
          <tr><td>Rail &amp; Trade Duties</td><td class="num pos">+\xA5${ledger.railTradeRev}M</td></tr>
          ${ledger.bondProceeds > 0 ? `<tr><td>Emergency Bond Proceeds</td><td class="num pos">+\xA5${ledger.bondProceeds}M</td></tr>` : ""}
          <tr><td>4-Pillar Budget Allocation</td><td class="num neg">-\xA5${ledger.budgetSpend}M</td></tr>
          ${ledger.subsidyCost > 0 ? `<tr><td>Farm Community Subsidies</td><td class="num neg">-\xA5${ledger.subsidyCost}M</td></tr>` : ""}
          ${ledger.feudalStipends > 0 ? `<tr><td>Legacy Feudal Stipends</td><td class="num neg">-\xA5${ledger.feudalStipends}M</td></tr>` : ""}
          ${ledger.debtInterest > 0 ? `<tr><td>Debt Interest Service (10%)</td><td class="num neg">-\xA5${ledger.debtInterest}M</td></tr>` : ""}
          <tr class="total">
            <td>Projected Net Change</td>
            <td class="num ${ledger.netChange >= 0 ? "pos" : "neg"}">${ledger.netChange >= 0 ? "+" : "-"}\xA5${Math.abs(ledger.netChange)}M</td>
          </tr>
        </tbody>
      `;
      }
      const svg = document.getElementById("trend-svg");
      if (!svg) return;
      const pts = state2.history;
      const w = 280;
      const h = 88;
      const padX = 12;
      const padY = 10;
      const maxGdp = Math.max(220, ...pts.map((p) => p.gdpIndex));
      const maxSilk = Math.max(55, ...pts.map((p) => p.silkExportRev));
      const toX = (idx) => pts.length <= 1 ? padX : padX + idx / (pts.length - 1) * (w - padX * 2);
      const toY = (val, maxVal) => h - padY - Math.min(val, maxVal) / maxVal * (h - padY * 2);
      const gdpLine = pts.map((p, i) => `${toX(i).toFixed(1)},${toY(p.gdpIndex, maxGdp).toFixed(1)}`).join(" ");
      const silkLine = pts.map((p, i) => `${toX(i).toFixed(1)},${toY(p.silkExportRev, maxSilk).toFixed(1)}`).join(" ");
      const last = pts[pts.length - 1];
      const lastX = toX(pts.length - 1);
      svg.innerHTML = `
      <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="rgba(22,44,72,0.22)" stroke-width="1"/>
      <line x1="${padX}" y1="${h / 2}" x2="${w - padX}" y2="${h / 2}" stroke="rgba(22,44,72,0.12)" stroke-dasharray="3,3" stroke-width="1"/>
      ${pts.length > 1 ? `<polyline fill="none" stroke="#162c48" stroke-width="2.2" points="${gdpLine}" />` : ""}
      ${pts.length > 1 ? `<polyline fill="none" stroke="#c43c2b" stroke-width="2.0" stroke-dasharray="4,2" points="${silkLine}" />` : ""}
      <circle cx="${lastX}" cy="${toY(last.gdpIndex, maxGdp)}" r="3.5" fill="#162c48" />
      <circle cx="${lastX}" cy="${toY(last.silkExportRev, maxSilk)}" r="3.5" fill="#c43c2b" />
      <text x="${padX}" y="12" font-size="9" font-family="SpaceMono, monospace" fill="#4c5b6e">1868</text>
      <text x="${w - padX}" y="12" text-anchor="end" font-size="9" font-family="SpaceMono, monospace" fill="#4c5b6e">${last.year}</text>
    `;
    }
    renderTutorial(state2) {
      const dock = document.getElementById("tutorial-dock");
      if (!dock) return;
      this.clearHighlight();
      if (state2.screen !== "playing" || state2.tutorialStep < 0 || state2.tutorialStep >= TUTORIAL_STEPS.length || this.activeModalKind !== "none") {
        dock.classList.remove("open");
        return;
      }
      const step = TUTORIAL_STEPS[state2.tutorialStep];
      dock.classList.add("open");
      const tagEl = document.getElementById("tut-step-tag");
      const titleEl = document.getElementById("tut-title");
      const textEl = document.getElementById("tut-text");
      const hintEl = document.getElementById("tut-hint");
      const nextBtn = document.getElementById("btn-tut-next");
      const skipBtn = document.getElementById("btn-tut-skip");
      if (tagEl) tagEl.textContent = `GUIDED TUTORIAL ${state2.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
      if (titleEl) titleEl.textContent = step.title;
      if (textEl) textEl.textContent = step.text;
      if (hintEl) hintEl.textContent = step.hint;
      if (nextBtn) {
        nextBtn.textContent = state2.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Got It! Start Planning" : "Next \u2192";
        nextBtn.onclick = () => {
          meijiAudio.playSfx("coin", 1.1);
          if (state2.tutorialStep >= TUTORIAL_STEPS.length - 1) {
            state2.tutorialStep = -1;
          } else {
            state2.tutorialStep += 1;
          }
          this.callbacks.onStateChanged();
        };
      }
      if (skipBtn) {
        skipBtn.onclick = () => {
          meijiAudio.playSfx("coin");
          state2.tutorialStep = -1;
          this.callbacks.onStateChanged();
        };
      }
      if (step.mobileTab && window.innerWidth <= 920) {
        this.setMobileTab(step.mobileTab);
      }
      if (step.highlightSelector) {
        const target = document.querySelector(step.highlightSelector);
        if (target) {
          target.classList.add("highlight-pulse");
          this.highlightedEl = target;
        }
      }
    }
    clearHighlight() {
      if (this.highlightedEl) {
        this.highlightedEl.classList.remove("highlight-pulse");
        this.highlightedEl = null;
      }
    }
    showConceptPopup(conceptId, onDismiss) {
      const info = CONCEPT_EXPLANATIONS[conceptId];
      if (!info) return;
      this.activeModalKind = "concept";
      this.clearHighlight();
      document.getElementById("tutorial-dock")?.classList.remove("open");
      const title = document.getElementById("modal-title");
      const badge = document.getElementById("modal-badge");
      const body = document.getElementById("modal-body");
      const footer = document.getElementById("modal-footer");
      if (!title || !badge || !body || !footer) return;
      title.textContent = info.title;
      badge.textContent = info.badge;
      body.innerHTML = `
      <p>${info.plainExplanation}</p>
      <div class="callout-box">${info.realWorldLink}</div>
    `;
      footer.innerHTML = "";
      const okBtn = document.createElement("button");
      okBtn.type = "button";
      okBtn.className = "btn-primary";
      okBtn.textContent = "Understood";
      okBtn.addEventListener("click", () => {
        meijiAudio.playSfx("coin");
        this.closeModal();
        onDismiss?.();
      });
      footer.appendChild(okBtn);
      document.body.classList.add("modal-open");
      document.getElementById("modal-backdrop")?.classList.add("open");
    }
    showHistoricalEvent(event, state2, onResolved) {
      this.activeModalKind = "event";
      this.clearHighlight();
      document.getElementById("tutorial-dock")?.classList.remove("open");
      meijiAudio.playSfx(event.isCrisis ? "alert" : "telegraph");
      const title = document.getElementById("modal-title");
      const badge = document.getElementById("modal-badge");
      const body = document.getElementById("modal-body");
      const footer = document.getElementById("modal-footer");
      if (!title || !badge || !body || !footer) return;
      title.textContent = event.title;
      badge.textContent = event.badge;
      let conceptHtml = "";
      if (event.conceptId && !state2.seenConcepts[event.conceptId]) {
        state2.seenConcepts[event.conceptId] = true;
        const c = CONCEPT_EXPLANATIONS[event.conceptId];
        if (c) {
          conceptHtml = `<div class="callout-box"><strong>Quick Concept \u2014 ${c.title}:</strong> ${c.plainExplanation}</div>`;
        }
      }
      body.innerHTML = `
      <p>${event.description}</p>
      ${conceptHtml}
      <div class="callout-box" style="background:#f8f1df;border-left-color:var(--brass);">
        <strong>Historical Context:</strong> ${event.historicalNote}
      </div>
      <div class="choice-list" id="event-choices"></div>
    `;
      const choicesEl = body.querySelector("#event-choices");
      if (choicesEl) {
        for (const ch of event.choices) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "choice-btn";
          btn.innerHTML = `<strong>${ch.label}</strong><span>${ch.summary}</span>`;
          btn.addEventListener("click", () => {
            meijiAudio.playSfx("stamp");
            const outcome = ch.apply(state2);
            state2.activeEvent = null;
            this.closeModal();
            onResolved(outcome);
          });
          choicesEl.appendChild(btn);
        }
      }
      footer.innerHTML = '<span style="font-size:12px;color:var(--ink-muted);">Choose a policy response to continue.</span>';
      document.body.classList.add("modal-open");
      document.getElementById("modal-backdrop")?.classList.add("open");
    }
    openGlossary(focusTermId) {
      this.activeModalKind = "glossary";
      const title = document.getElementById("modal-title");
      const badge = document.getElementById("modal-badge");
      const body = document.getElementById("modal-body");
      const footer = document.getElementById("modal-footer");
      if (!title || !badge || !body || !footer) return;
      title.textContent = "Meiji Economics & History Glossary";
      badge.textContent = "K\u201312 GUIDE";
      const ordered = [...GLOSSARY];
      if (focusTermId) {
        ordered.sort((a, b) => a.id === focusTermId ? -1 : b.id === focusTermId ? 1 : 0);
      }
      body.innerHTML = ordered.map(
        (g) => `
      <div class="glossary-item" ${g.id === focusTermId ? 'style="background:#eef5fb;padding:8px;border-radius:6px;"' : ""}>
        <h4>${g.term}</h4>
        <p>${g.definition}</p>
        <p class="glossary-real">Real-World Connection: ${g.realWorld}</p>
      </div>
    `
      ).join("");
      footer.innerHTML = "";
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "btn-primary";
      closeBtn.textContent = "Close Glossary";
      closeBtn.addEventListener("click", () => {
        meijiAudio.playSfx("coin");
        this.closeModal();
      });
      footer.appendChild(closeBtn);
      document.body.classList.add("modal-open");
      document.getElementById("modal-backdrop")?.classList.add("open");
    }
    showFinalReport(state2) {
      this.activeModalKind = "report";
      this.clearHighlight();
      document.getElementById("tutorial-dock")?.classList.remove("open");
      meijiAudio.playSfx(state2.victory ? "milestone" : "alert");
      const title = document.getElementById("modal-title");
      const badge = document.getElementById("modal-badge");
      const body = document.getElementById("modal-body");
      const footer = document.getElementById("modal-footer");
      if (!title || !badge || !body || !footer) return;
      title.textContent = state2.victory ? `1898 Meiji Era Report \u2014 Grade ${state2.grade}` : `Modernization Halted (${state2.year})`;
      badge.textContent = state2.victory ? `SCORE: ${state2.score}` : "CRISIS REPORT";
      body.innerHTML = `
      <p><strong>${state2.endReason}</strong></p>
      <div class="report-grid">
        <div class="report-stat"><div class="lbl">National Sovereignty</div><div class="val">${state2.sovereignty}%</div></div>
        <div class="report-stat"><div class="lbl">GDP Index (1868 = 100)</div><div class="val">${state2.gdpIndex}</div></div>
        <div class="report-stat"><div class="lbl">Universal Literacy</div><div class="val">${state2.literacy}%</div></div>
        <div class="report-stat"><div class="lbl">Rail &amp; Shipyards</div><div class="val">${state2.rail}% / ${state2.shipyards}%</div></div>
        <div class="report-stat"><div class="lbl">Export Silk Quality</div><div class="val">${state2.silkQuality}%</div></div>
        <div class="report-stat"><div class="lbl">Treasury / Debt</div><div class="val">\xA5${state2.treasury}M / \xA5${state2.debt}M</div></div>
      </div>
      <div class="callout-box">
        <strong>Historical Comparison (1868\u20131898):</strong> In real history, Meiji Japan raised primary school attendance above 90%, built thousands of miles of railways and telegraphs, became the world\u2019s top raw silk exporter, and renegotiated unequal Western treaties by the 1890s\u2014showing how education, infrastructure, and fiscal discipline transform an economy in one generation.
      </div>
    `;
      footer.innerHTML = "";
      const replayBtn = document.createElement("button");
      replayBtn.type = "button";
      replayBtn.className = "btn-primary";
      replayBtn.textContent = "Plan Again (1868)";
      replayBtn.addEventListener("click", () => {
        meijiAudio.playSfx("stamp");
        this.closeModal();
        this.callbacks.onRestart();
      });
      footer.appendChild(replayBtn);
      document.body.classList.add("modal-open");
      document.getElementById("modal-backdrop")?.classList.add("open");
    }
    closeModal() {
      this.activeModalKind = "none";
      document.body.classList.remove("modal-open");
      document.getElementById("modal-backdrop")?.classList.remove("open");
    }
  };

  // src/main.ts
  var DEFAULT_PROFILE = {
    schemaVersion: 1,
    bestScore: 0,
    bestGrade: "C",
    runsCompleted: 0
  };
  var state = createInitialState(true);
  var profile = { ...DEFAULT_PROFILE };
  var panorama = null;
  var ui = null;
  var paused = false;
  var lastFrameMs = 0;
  function syncWindowHandle() {
    if (!window.game) return;
    window.game.state = {
      screen: state.screen,
      score: state.score,
      lives: Math.max(0, 100 - state.unrest),
      turn: state.turn,
      year: state.year,
      treasury: state.treasury,
      debt: state.debt,
      sovereignty: state.sovereignty,
      unrest: state.unrest,
      literacy: state.literacy,
      rail: state.rail,
      shipyards: state.shipyards,
      silkQuality: state.silkQuality,
      foodStability: state.foodStability,
      gdpIndex: state.gdpIndex,
      tutorialStep: state.tutorialStep,
      player: { x: state.turn, y: state.sovereignty }
    };
  }
  function renderAll() {
    syncWindowHandle();
    ui?.render(state);
    panorama?.render(state);
  }
  function startNewRun(withTutorial) {
    state = createInitialState(withTutorial);
    state.screen = "playing";
    ui?.closeModal();
    renderAll();
  }
  function handleEnactTurn() {
    if (state.screen !== "playing" || state.activeEvent !== null) return;
    if (state.tutorialStep >= 0) {
      state.tutorialStep = -1;
    }
    meijiAudio.playSfx("stamp");
    const result = advanceTurn(state);
    panorama?.triggerTurnFeedback(result.deltas);
    renderAll();
    const isGameOver = state.screen === "gameover";
    if (isGameOver) {
      if (state.victory && state.score > profile.bestScore) {
        profile.bestScore = state.score;
        profile.bestGrade = state.grade;
      }
      if (state.victory) {
        profile.runsCompleted += 1;
      }
      void saveState("meiji_profile_v1", profile);
      ui?.updateBestRecord(profile);
      ui?.showFinalReport(state);
      return;
    }
    if (result.triggeredEvent && state.activeEvent) {
      ui?.showHistoricalEvent(state.activeEvent, state, (outcome) => {
        state.lastTurnSummary = outcome;
        renderAll();
      });
    }
  }
  function registerWindowGame() {
    const handle = {
      state: {
        screen: state.screen,
        score: state.score,
        lives: 100 - state.unrest,
        turn: state.turn,
        year: state.year,
        treasury: state.treasury,
        debt: state.debt,
        sovereignty: state.sovereignty,
        unrest: state.unrest,
        literacy: state.literacy,
        rail: state.rail,
        shipyards: state.shipyards,
        silkQuality: state.silkQuality,
        foodStability: state.foodStability,
        gdpIndex: state.gdpIndex,
        tutorialStep: state.tutorialStep,
        player: { x: 1, y: 52 }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          panorama?.step(dt, state);
        }
        panorama?.render(state);
        syncWindowHandle();
      },
      pause() {
        paused = true;
      },
      resume() {
        paused = false;
      },
      start(withTutorial = false) {
        startNewRun(withTutorial);
      },
      enactTurn() {
        handleEnactTurn();
      },
      setAllocation(key, amount) {
        setBudgetAllocation(state, key, amount);
        renderAll();
      }
    };
    window.game = handle;
  }
  function animationLoop(nowMs) {
    const dt = lastFrameMs === 0 ? 1 / 60 : Math.min(0.05, (nowMs - lastFrameMs) / 1e3);
    lastFrameMs = nowMs;
    if (!paused && panorama) {
      panorama.step(dt, state);
      panorama.render(state);
    }
    requestAnimationFrame(animationLoop);
  }
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
    }
    void meijiAudio.init();
    const canvas = document.getElementById("panorama-canvas");
    if (canvas) {
      panorama = new MeijiPanorama(canvas);
    }
    ui = new MeijiUI({
      onStart: (withTutorial) => startNewRun(withTutorial),
      onEnactTurn: () => handleEnactTurn(),
      onRestart: () => startNewRun(false),
      onStateChanged: () => renderAll()
    });
    try {
      const loaded = await loadState("meiji_profile_v1", DEFAULT_PROFILE);
      if (loaded && typeof loaded === "object") {
        profile = {
          ...DEFAULT_PROFILE,
          bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
          bestGrade: typeof loaded.bestGrade === "string" ? loaded.bestGrade : "C",
          runsCompleted: Number.isFinite(loaded.runsCompleted) ? loaded.runsCompleted : 0
        };
      }
    } catch {
      profile = { ...DEFAULT_PROFILE };
    }
    ui.updateBestRecord(profile);
    registerAutoSave(() => ({ meiji_profile_v1: profile }), { intervalMs: 15e3 });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        ui?.closeModal();
      }
    });
    registerWindowGame();
    renderAll();
    requestAnimationFrame(animationLoop);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGFub3JhbWEudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9ICdzdGFtcCcgfCAnY29pbicgfCAndGVsZWdyYXBoJyB8ICdhbGVydCcgfCAnbWlsZXN0b25lJztcblxuY2xhc3MgTWVpamlBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ21laWppX2JsdWVwcmludHNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9tZWlqaV9iZ20ubXAzJyxcbiAgICAgIHN0YW1wOiAnYXNzZXRzL2F1ZGlvL3N0YW1wLndhdicsXG4gICAgICBjb2luOiAnYXNzZXRzL2F1ZGlvL2NvaW5fY2xpY2sud2F2JyxcbiAgICAgIHRlbGVncmFwaDogJ2Fzc2V0cy9hdWRpby90ZWxlZ3JhcGgud2F2JyxcbiAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL2FsZXJ0X2JlbGwud2F2JyxcbiAgICAgIG1pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9taWxlc3RvbmUud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5U2Z4KGtleTogU2Z4S2V5LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7IHJhdGUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBtZWlqaUF1ZGlvID0gbmV3IE1laWppQXVkaW8oKTtcbiIsICJpbXBvcnQgeyBHYW1lU3RhdGUsIFR1cm5EZWx0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRmxvYXRpbmdDYWxsb3V0IHtcbiAgdGV4dDogc3RyaW5nO1xuICBwb3NpdGl2ZTogYm9vbGVhbjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFB1ZmYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgbWF4QWdlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBNZWlqaVBhbm9yYW1hIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGltYWdlczogUmVjb3JkPHN0cmluZywgSFRNTEltYWdlRWxlbWVudD4gPSB7fTtcbiAgcHJpdmF0ZSBsb2FkZWRDb3VudCA9IDA7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgdHJhaW5Qcm9ncmVzcyA9IDAuMjU7XG4gIHByaXZhdGUgdHJhaW5EaXIgPSAxO1xuICBwcml2YXRlIHN0YW1wRmxhc2ggPSAwO1xuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuICBwcml2YXRlIHB1ZmZzOiBQdWZmW10gPSBbXTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDgwMDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSAyNDA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSByZXNpemVPYnNlcnZlcjogUmVzaXplT2JzZXJ2ZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5sb2FkQXNzZXRzKCk7XG4gICAgdGhpcy5zZXR1cFJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQXNzZXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG1hbmlmZXN0OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICAgICAgYmc6ICdhc3NldHMvYmFja2dyb3VuZHMvbWVpamlfYmF5LnBuZycsXG4gICAgICBmYXJtOiAnYXNzZXRzL3Nwcml0ZXMvZmFybV92aWxsYWdlLnBuZycsXG4gICAgICBhY2FkZW15OiAnYXNzZXRzL3Nwcml0ZXMvYWNhZGVteS5wbmcnLFxuICAgICAgc2lsazogJ2Fzc2V0cy9zcHJpdGVzL3NpbGtfbWlsbC5wbmcnLFxuICAgICAgbG9jb21vdGl2ZTogJ2Fzc2V0cy9zcHJpdGVzL2xvY29tb3RpdmUucG5nJyxcbiAgICAgIHNoaXB5YXJkOiAnYXNzZXRzL3Nwcml0ZXMvc2hpcHlhcmQucG5nJyxcbiAgICAgIGd1bmJvYXQ6ICdhc3NldHMvc3ByaXRlcy9ndW5ib2F0LnBuZycsXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgW2tleSwgc3JjXSBvZiBPYmplY3QuZW50cmllcyhtYW5pZmVzdCkpIHtcbiAgICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkZWRDb3VudCArPSAxO1xuICAgICAgfTtcbiAgICAgIGltZy5zcmMgPSBzcmM7XG4gICAgICB0aGlzLmltYWdlc1trZXldID0gaW1nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlUmVzaXplID0gKCkgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSByZXR1cm47XG4gICAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgICAgdGhpcy53aWR0aCA9IHJlY3Qud2lkdGg7XG4gICAgICB0aGlzLmhlaWdodCA9IHJlY3QuaGVpZ2h0O1xuICAgICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGggKiB0aGlzLmRwcik7XG4gICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHJlY3QuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIH07XG5cbiAgICBoYW5kbGVSZXNpemUoKTtcbiAgICBpZiAodHlwZW9mIFJlc2l6ZU9ic2VydmVyICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgdGhpcy5yZXNpemVPYnNlcnZlciA9IG5ldyBSZXNpemVPYnNlcnZlcihoYW5kbGVSZXNpemUpO1xuICAgICAgdGhpcy5yZXNpemVPYnNlcnZlci5vYnNlcnZlKHRoaXMuY2FudmFzKTtcbiAgICB9XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIGhhbmRsZVJlc2l6ZSk7XG4gIH1cblxuICB0cmlnZ2VyVHVybkZlZWRiYWNrKGRlbHRhczogVHVybkRlbHRhW10pOiB2b2lkIHtcbiAgICB0aGlzLnN0YW1wRmxhc2ggPSAxLjA7XG4gICAgY29uc3Qgc2hvd24gPSBkZWx0YXMuc2xpY2UoMCwgNCk7XG4gICAgc2hvd24uZm9yRWFjaCgoZCwgaWR4KSA9PiB7XG4gICAgICB0aGlzLmNhbGxvdXRzLnB1c2goe1xuICAgICAgICB0ZXh0OiBkLmxhYmVsLFxuICAgICAgICBwb3NpdGl2ZTogZC5wb3NpdGl2ZSxcbiAgICAgICAgeDogdGhpcy53aWR0aCAqICgwLjIyICsgaWR4ICogMC4xOSksXG4gICAgICAgIHk6IHRoaXMuaGVpZ2h0ICogMC41NiAtIChpZHggJSAyKSAqIDE4LFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIG1heEFnZTogMi40LFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIsIHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG5cbiAgICAvLyBNb3ZlIHN0ZWFtIGxvY29tb3RpdmUgYWxvbmcgY29hc3RhbCByYWlsd2F5IHdoZW4gcmFpbCA+PSAxMlxuICAgIGNvbnN0IHJhaWxTcGVlZCA9IDAuMDU1ICsgKHN0YXRlLnJhaWwgLyAxMDApICogMC4wOTU7XG4gICAgdGhpcy50cmFpblByb2dyZXNzICs9IHJhaWxTcGVlZCAqIGR0ICogdGhpcy50cmFpbkRpcjtcbiAgICBpZiAodGhpcy50cmFpblByb2dyZXNzID4gMC43Mikge1xuICAgICAgdGhpcy50cmFpblByb2dyZXNzID0gMC43MjtcbiAgICAgIHRoaXMudHJhaW5EaXIgPSAtMTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudHJhaW5Qcm9ncmVzcyA8IDAuMTYpIHtcbiAgICAgIHRoaXMudHJhaW5Qcm9ncmVzcyA9IDAuMTY7XG4gICAgICB0aGlzLnRyYWluRGlyID0gMTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBnZW50bGUgY2hpbW5leSAmIGxvY29tb3RpdmUgc3RlYW0gcHVmZnNcbiAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGR0ICogKDIuNSArIHN0YXRlLnNpbGtRdWFsaXR5ICogMC4wNSkpIHtcbiAgICAgIGlmIChzdGF0ZS5zaWxrUXVhbGl0eSA+PSAxNSkge1xuICAgICAgICB0aGlzLnB1ZmZzLnB1c2goe1xuICAgICAgICAgIHg6IHRoaXMud2lkdGggKiAwLjQ4MixcbiAgICAgICAgICB5OiB0aGlzLmhlaWdodCAqIDAuNDQsXG4gICAgICAgICAgdng6IDggKyBNYXRoLnJhbmRvbSgpICogOCxcbiAgICAgICAgICB2eTogLTE0IC0gTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICAgIHI6IDQgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgICAgICBhZ2U6IDAsXG4gICAgICAgICAgbWF4QWdlOiAxLjksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgaWYgKHN0YXRlLnJhaWwgPj0gMTQpIHtcbiAgICAgICAgY29uc3QgdHggPSB0aGlzLndpZHRoICogdGhpcy50cmFpblByb2dyZXNzICsgKHRoaXMudHJhaW5EaXIgPiAwID8gMTYgOiAtMTYpO1xuICAgICAgICB0aGlzLnB1ZmZzLnB1c2goe1xuICAgICAgICAgIHg6IHR4LFxuICAgICAgICAgIHk6IHRoaXMuaGVpZ2h0ICogMC42NSxcbiAgICAgICAgICB2eDogLXRoaXMudHJhaW5EaXIgKiAxMixcbiAgICAgICAgICB2eTogLTE2IC0gTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICAgIHI6IDMgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICBtYXhBZ2U6IDEuMyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHB1ZmZzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHVmZnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnB1ZmZzW2ldO1xuICAgICAgcC5hZ2UgKz0gZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuciArPSBkdCAqIDQuNTtcbiAgICAgIGlmIChwLmFnZSA+PSBwLm1heEFnZSkgdGhpcy5wdWZmcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNhbGxvdXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNhbGxvdXRzW2ldO1xuICAgICAgYy5hZ2UgKz0gZHQ7XG4gICAgICBjLnkgLT0gZHQgKiAxNjtcbiAgICAgIGlmIChjLmFnZSA+PSBjLm1heEFnZSkgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhbXBGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMuc3RhbXBGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuc3RhbXBGbGFzaCAtIGR0ICogMS40KTtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIChhc3BlY3QtcHJlc2VydmluZyBjb3ZlciBmaXQgb2YgbWVpamlfYmF5LnBuZylcbiAgICBjb25zdCBiZyA9IHRoaXMuaW1hZ2VzLmJnO1xuICAgIGlmIChiZyAmJiBiZy5jb21wbGV0ZSAmJiBiZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSBiZy5uYXR1cmFsV2lkdGggLyBiZy5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld0FzcGVjdCA9IHcgLyBoO1xuICAgICAgbGV0IGRyYXdXID0gdztcbiAgICAgIGxldCBkcmF3SCA9IGg7XG4gICAgICBsZXQgb3ggPSAwO1xuICAgICAgbGV0IG95ID0gMDtcbiAgICAgIGlmICh2aWV3QXNwZWN0ID4gaW1nQXNwZWN0KSB7XG4gICAgICAgIGRyYXdXID0gdztcbiAgICAgICAgZHJhd0ggPSB3IC8gaW1nQXNwZWN0O1xuICAgICAgICBveSA9IChoIC0gZHJhd0gpICogMC41NTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdIID0gaDtcbiAgICAgICAgZHJhd1cgPSBoICogaW1nQXNwZWN0O1xuICAgICAgICBveCA9ICh3IC0gZHJhd1cpICogMC40MjtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UoYmcsIG94LCBveSwgZHJhd1csIGRyYXdIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjJlOGNmJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBTdWJ0bGUgYXJjaGl0ZWN0dXJhbCBibHVlcHJpbnQgZ3JpZCAmIGRyYWZ0aW5nIGNvbXBhc3MgbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNiwgNzQsIDEyMiwgMC4xMSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IHN0ZXAgPSAzNjtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHc7IHggKz0gc3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgaDsgeSArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3LCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBUZWxlZ3JhcGggcG9sZXMgJiBwdWxzaW5nIGVsZWN0cmljIHNwYXJrIGFsb25nIGNvYXN0YWwgcmlkZ2UgKHNjYWxlcyB3aXRoIFJhaWwpXG4gICAgaWYgKHN0YXRlLnJhaWwgPj0gMTIpIHtcbiAgICAgIHRoaXMuZHJhd1RlbGVncmFwaExpbmUoY3R4LCB3LCBoLCBzdGF0ZS5yYWlsKTtcbiAgICB9XG5cbiAgICAvLyA0LiBGYXJtIFZpbGxhZ2Ugb24gbGVmdCBjb2FzdGFsIHRlcnJhY2UgKGFsd2F5cyB2aXNpYmxlLCBsdXNobmVzcyByZWZsZWN0cyBGb29kIFN0YWJpbGl0eSlcbiAgICBjb25zdCBmYXJtID0gdGhpcy5pbWFnZXMuZmFybTtcbiAgICBpZiAoZmFybSAmJiBmYXJtLmNvbXBsZXRlICYmIGZhcm0ubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgZmggPSBoICogMC4zNDtcbiAgICAgIGNvbnN0IGZ3ID0gZmggKiAoZmFybS5uYXR1cmFsV2lkdGggLyBmYXJtLm5hdHVyYWxIZWlnaHQpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHN0YXRlLmZvb2RTdGFiaWxpdHkgPCAzNSA/IDAuNzIgOiAxLjA7XG4gICAgICBjdHguZHJhd0ltYWdlKGZhcm0sIHcgKiAwLjAzLCBoICogMC40OSwgZncsIGZoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNS4gTWVpamkgU2Nob29saG91c2UgQWNhZGVteSAoYXBwZWFycy9ncm93cyB3aXRoIExpdGVyYWN5KVxuICAgIGNvbnN0IGFjYWRlbXkgPSB0aGlzLmltYWdlcy5hY2FkZW15O1xuICAgIGlmIChhY2FkZW15ICYmIGFjYWRlbXkuY29tcGxldGUgJiYgYWNhZGVteS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBzY2FsZSA9IDAuNjUgKyAoc3RhdGUubGl0ZXJhY3kgLyAxMDApICogMC40NTtcbiAgICAgIGNvbnN0IGFoID0gaCAqIDAuNDQgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGF3ID0gYWggKiAoYWNhZGVteS5uYXR1cmFsV2lkdGggLyBhY2FkZW15Lm5hdHVyYWxIZWlnaHQpO1xuICAgICAgY29uc3QgYXggPSB3ICogMC4yMTtcbiAgICAgIGNvbnN0IGF5ID0gaCAqIDAuNzcgLSBhaDtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBzdGF0ZS5saXRlcmFjeSA8IDI4ID8gMC42MiA6IDEuMDtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoYWNhZGVteSwgYXgsIGF5LCBhdywgYWgpO1xuICAgICAgLy8gQmx1ZXByaW50IGhpZ2hsaWdodCBhdXJhIGlmIENlbnRyYWxpemVkIEFjYWRlbWllcyBhY3RpdmVcbiAgICAgIGlmIChzdGF0ZS5wb2xpY2llcy5jZW50cmFsaXplZEFjYWRlbWllcykge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxOTYsIDYwLCA0MywgMC41NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICAgICAgY3R4LnN0cm9rZVJlY3QoYXggKyBhdyAqIDAuMTIsIGF5ICsgYWggKiAwLjQyLCBhdyAqIDAuNzYsIGFoICogMC41Nik7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDYuIE1lY2hhbml6ZWQgU2lsayBGaWxhdHVyZSBNaWxsIChncm93cyB3aXRoIFNpbGsgUXVhbGl0eSlcbiAgICBjb25zdCBzaWxrID0gdGhpcy5pbWFnZXMuc2lsaztcbiAgICBpZiAoc2lsayAmJiBzaWxrLmNvbXBsZXRlICYmIHNpbGsubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3Qgc2NhbGUgPSAwLjYyICsgKHN0YXRlLnNpbGtRdWFsaXR5IC8gMTAwKSAqIDAuNDU7XG4gICAgICBjb25zdCBzaCA9IGggKiAwLjM2ICogc2NhbGU7XG4gICAgICBjb25zdCBzdyA9IHNoICogKHNpbGsubmF0dXJhbFdpZHRoIC8gc2lsay5uYXR1cmFsSGVpZ2h0KTtcbiAgICAgIGNvbnN0IHN4ID0gdyAqIDAuNDA7XG4gICAgICBjb25zdCBzeSA9IGggKiAwLjc4IC0gc2g7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gc3RhdGUuc2lsa1F1YWxpdHkgPCAyMiA/IDAuNTggOiAxLjA7XG4gICAgICBjdHguZHJhd0ltYWdlKHNpbGssIHN4LCBzeSwgc3csIHNoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNy4gQ29hc3RhbCBSYWlsd2F5IFRyYWNrICYgTW92aW5nIFN0ZWFtIExvY29tb3RpdmVcbiAgICBpZiAoc3RhdGUucmFpbCA+PSAxMikge1xuICAgICAgY29uc3QgdHJhY2tZID0gaCAqIDAuNzY7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzE2MmM0OCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh3ICogMC4xNCwgdHJhY2tZKTtcbiAgICAgIGN0eC5saW5lVG8odyAqIDAuNzQsIHRyYWNrWSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENyb3NzdGllc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjIsIDQ0LCA3MiwgMC40NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGZvciAobGV0IHggPSB3ICogMC4xNTsgeCA8PSB3ICogMC43MzsgeCArPSAxMikge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oeCwgdHJhY2tZIC0gMik7XG4gICAgICAgIGN0eC5saW5lVG8oeCwgdHJhY2tZICsgMyk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbG9jbyA9IHRoaXMuaW1hZ2VzLmxvY29tb3RpdmU7XG4gICAgICBpZiAobG9jbyAmJiBsb2NvLmNvbXBsZXRlICYmIGxvY28ubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgICBjb25zdCBsaCA9IGggKiAwLjIxO1xuICAgICAgICBjb25zdCBsdyA9IGxoICogKGxvY28ubmF0dXJhbFdpZHRoIC8gbG9jby5uYXR1cmFsSGVpZ2h0KTtcbiAgICAgICAgY29uc3QgbHggPSB3ICogdGhpcy50cmFpblByb2dyZXNzO1xuICAgICAgICBjb25zdCBseSA9IHRyYWNrWSAtIGxoICogMC45NCArIE1hdGguc2luKHRoaXMudGltZSAqIDE4KSAqIDAuODtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgaWYgKHRoaXMudHJhaW5EaXIgPCAwKSB7XG4gICAgICAgICAgY3R4LnRyYW5zbGF0ZShseCwgbHkpO1xuICAgICAgICAgIGN0eC5zY2FsZSgtMSwgMSk7XG4gICAgICAgICAgY3R4LmRyYXdJbWFnZShsb2NvLCAtbHcgLyAyLCAwLCBsdywgbGgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGN0eC5kcmF3SW1hZ2UobG9jbywgbHggLSBsdyAvIDIsIGx5LCBsdywgbGgpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gTW9kZXJuIElyb25jbGFkIFNoaXB5YXJkIERyeWRvY2sgb24gaGFyYm9yIHJpZ2h0XG4gICAgY29uc3Qgc2hpcHlhcmQgPSB0aGlzLmltYWdlcy5zaGlweWFyZDtcbiAgICBpZiAoc2hpcHlhcmQgJiYgc2hpcHlhcmQuY29tcGxldGUgJiYgc2hpcHlhcmQubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3Qgc2NhbGUgPSAwLjYgKyAoc3RhdGUuc2hpcHlhcmRzIC8gMTAwKSAqIDAuNDY7XG4gICAgICBjb25zdCBzeWggPSBoICogMC40OCAqIHNjYWxlO1xuICAgICAgY29uc3Qgc3l3ID0gc3loICogKHNoaXB5YXJkLm5hdHVyYWxXaWR0aCAvIHNoaXB5YXJkLm5hdHVyYWxIZWlnaHQpO1xuICAgICAgY29uc3Qgc3ggPSB3ICogMC42MztcbiAgICAgIGNvbnN0IHN5ID0gaCAqIDAuODMgLSBzeWg7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gc3RhdGUuc2hpcHlhcmRzIDwgMTggPyAwLjU1IDogMS4wO1xuICAgICAgY3R4LmRyYXdJbWFnZShzaGlweWFyZCwgc3gsIHN5LCBzeXcsIHN5aCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDkuIFdlc3Rlcm4gR3VuYm9hdCBvbiByaWdodCBob3Jpem9uIHdoZW4gcHJlc3N1cmUgaXMgYWN0aXZlIG9yIFNvdmVyZWlnbnR5IDwgNjBcbiAgICBjb25zdCBndW5ib2F0ID0gdGhpcy5pbWFnZXMuZ3VuYm9hdDtcbiAgICBjb25zdCBzaG93R3VuYm9hdCA9IHN0YXRlLmd1bmJvYXRQcmVzc3VyZSA+IDAgfHwgc3RhdGUuc292ZXJlaWdudHkgPCA2MDtcbiAgICBpZiAoc2hvd0d1bmJvYXQgJiYgZ3VuYm9hdCAmJiBndW5ib2F0LmNvbXBsZXRlICYmIGd1bmJvYXQubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgZ2ggPSBoICogMC4yNztcbiAgICAgIGNvbnN0IGd3ID0gZ2ggKiAoZ3VuYm9hdC5uYXR1cmFsV2lkdGggLyBndW5ib2F0Lm5hdHVyYWxIZWlnaHQpO1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy50aW1lICogMi4xKSAqIDIuMjtcbiAgICAgIGNvbnN0IGd4ID0gdyAqIDAuODMgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjQ1KSAqIDY7XG4gICAgICBjb25zdCBneSA9IGggKiAwLjU0ICsgYm9iO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHN0YXRlLmd1bmJvYXRQcmVzc3VyZSA+IDAgPyAwLjk2IDogMC43O1xuICAgICAgY3R4LmRyYXdJbWFnZShndW5ib2F0LCBneCwgZ3ksIGd3LCBnaCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDEwLiBBbmltYXRlZCBTdGVhbSAmIEZhY3RvcnkgU21va2UgUHVmZnNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wdWZmcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcC5hZ2UgLyBwLm1heEFnZSkgKiAwLjQyO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI0NSwgMjM4LCAyMTksICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDIyLCA0NCwgNzIsICR7KGFscGhhICogMC42KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gMTEuIFN1YnRsZSBhbmltYXRlZCBzZWEgd2F2ZSByaXBwbGVzIGFsb25nIGJvdHRvbS1yaWdodFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMjM4LCAyMTksIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCB3eSA9IGggKiAoMC44MSArIGkgKiAwLjA0NSk7XG4gICAgICBjb25zdCB3eCA9IHcgKiAoMC41OCArIGkgKiAwLjA4KSArIE1hdGguc2luKHRoaXMudGltZSAqIDEuNiArIGkpICogMTI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHd4LCB3eSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh3eCArIDI0LCB3eSAtIDMsIHd4ICsgNDgsIHd5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyAxMi4gRmxvYXRpbmcgVHVybiBEZWx0YSBDYWxsb3V0c1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhbGxvdXRzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBjLmFnZSAvIGMubWF4QWdlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGMudGV4dCkud2lkdGggKyAxNjtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjLnBvc2l0aXZlID8gJ3JnYmEoMjIsIDQ0LCA3MiwgMC45KScgOiAncmdiYSgxNTYsIDQzLCAyOSwgMC45MiknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdChjLnggLSB0dyAvIDIsIGMueSAtIDEzLCB0dywgMjIsIDUpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiZjdlYyc7XG4gICAgICBjdHguZmlsbFRleHQoYy50ZXh0LCBjLngsIGMueSArIDIpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAxMy4gVmVybWlsaW9uIEhhbmtvIFN0YW1wIEZsYXNoIHdoZW4gdHVybiBpcyBlbmFjdGVkXG4gICAgaWYgKHRoaXMuc3RhbXBGbGFzaCA+IDApIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSB0aGlzLnN0YW1wRmxhc2ggKiAwLjg1O1xuICAgICAgY29uc3Qgc3ggPSB3IC0gNjg7XG4gICAgICBjb25zdCBzeSA9IDQ0O1xuICAgICAgY3R4LnRyYW5zbGF0ZShzeCwgc3kpO1xuICAgICAgY3R4LnJvdGF0ZSgtMC4xMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2M0M2MyYic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDI0NywgMjM2LCAwLjkyKSc7XG4gICAgICBjdHguZmlsbFJlY3QoLTM4LCAtMTgsIDc2LCAzNik7XG4gICAgICBjdHguc3Ryb2tlUmVjdCgtMzgsIC0xOCwgNzYsIDM2KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2M0M2MyYic7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTNweCBcIlNwZWN0cmFsXCIsIHNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnRU5BQ1RFRCcsIDAsIDUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGVsZWdyYXBoTGluZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHJhaWw6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBvbGVDb3VudCA9IE1hdGgubWluKDYsIDIgKyBNYXRoLmZsb29yKHJhaWwgLyAxOCkpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHcgKiAwLjE2O1xuICAgIGNvbnN0IGVuZFggPSB3ICogMC43MjtcbiAgICBjb25zdCBiYXNlWSA9IGggKiAwLjczO1xuICAgIGNvbnN0IHBvbGVIID0gaCAqIDAuMTQ7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzE2MmM0OCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcblxuICAgIGNvbnN0IHRvcHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBvbGVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gcG9sZUNvdW50ID09PSAxID8gMC41IDogaSAvIChwb2xlQ291bnQgLSAxKTtcbiAgICAgIGNvbnN0IHB4ID0gc3RhcnRYICsgKGVuZFggLSBzdGFydFgpICogdDtcbiAgICAgIGNvbnN0IHB5ID0gYmFzZVkgLSBwb2xlSDtcbiAgICAgIHRvcHMucHVzaCh7IHg6IHB4LCB5OiBweSB9KTtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhweCwgYmFzZVkpO1xuICAgICAgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgY3R4Lm1vdmVUbyhweCAtIDYsIHB5ICsgNCk7XG4gICAgICBjdHgubGluZVRvKHB4ICsgNiwgcHkgKyA0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBIYW5naW5nIHdpcmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMiwgNDQsIDcyLCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b3BzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHRvcHNbaV07XG4gICAgICBjb25zdCBiID0gdG9wc1tpICsgMV07XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGEueCwgYS55ICsgNCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygoYS54ICsgYi54KSAvIDIsIGEueSArIDExLCBiLngsIGIueSArIDQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIE1vdmluZyBnb2xkZW4gdGVsZWdyYXBoIHNwYXJrXG4gICAgaWYgKHRvcHMubGVuZ3RoID49IDIpIHtcbiAgICAgIGNvbnN0IHNwYXJrUG9zID0gKHRoaXMudGltZSAqIDAuNDUpICUgMTtcbiAgICAgIGNvbnN0IHN4ID0gc3RhcnRYICsgKGVuZFggLSBzdGFydFgpICogc3BhcmtQb3M7XG4gICAgICBjb25zdCBzeSA9IGJhc2VZIC0gcG9sZUggKyA2ICsgTWF0aC5zaW4oc3BhcmtQb3MgKiBNYXRoLlBJICogKHBvbGVDb3VudCAtIDEpKSAqIDQ7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmNmM4NWYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRoaXMucmVzaXplT2JzZXJ2ZXI/LmRpc2Nvbm5lY3QoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENvbmNlcHRFeHBsYW5hdGlvbiwgQ29uY2VwdElkLCBHYW1lU3RhdGUsIEdsb3NzYXJ5RW50cnksIEhpc3RvcmljYWxFdmVudCwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdzb3ZlcmVpZ250eScsXG4gICAgdGVybTogJ05hdGlvbmFsIFNvdmVyZWlnbnR5JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgY291bnRyeVx1MjAxOXMgcmlnaHQgdG8gZ292ZXJuIGl0c2VsZiwgc2V0IGl0cyBvd24gbGF3cyBhbmQgdGF4ZXMsIGFuZCBzdGF5IGluZGVwZW5kZW50IHdpdGhvdXQgZm9yZWlnbiBwb3dlcnMgZm9yY2luZyB1bmZhaXIgdHJlYXRpZXMuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnTWVpamkgSmFwYW4gbW9kZXJuaXplZCBxdWlja2x5IHNvIFdlc3Rlcm4gZW1waXJlcyB3b3VsZCB0cmVhdCBpdCBhcyBhbiBlcXVhbCBuYXRpb24gYW5kIGVuZCB1bmVxdWFsIHRyYWRlIHRyZWF0aWVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZldWRhbF9zdGlwZW5kcycsXG4gICAgdGVybTogJ0ZldWRhbCBTdGlwZW5kcycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdGaXhlZCB5ZWFybHkgcmljZSBvciBtb25leSBzYWxhcmllcyBwYWlkIGJ5IHRoZSBnb3Zlcm5tZW50IHRvIGZvcm1lciBzYW11cmFpIHdhcnJpb3JzIGZyb20gdGhlIG9sZCBmZXVkYWwgc3lzdGVtLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0Vhcmx5IE1laWppIGxlYWRlcnMgcGFpZCBvdXQgbmVhcmx5IGEgdGhpcmQgb2YgdGhlIG5hdGlvbmFsIGJ1ZGdldCBpbiBzdGlwZW5kcyBiZWZvcmUgcmVwbGFjaW5nIHRoZW0gd2l0aCBvbmUtdGltZSBib25kcyB0byBmdW5kIHNjaG9vbHMgYW5kIHJhaWx3YXlzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VtZXJnZW5jeV9ib25kcycsXG4gICAgdGVybTogJ0VtZXJnZW5jeSBCb25kcyAmIERlYnQgU2VydmljZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdHb3Zlcm5tZW50IElPVXMgc29sZCB0byBib3Jyb3cgY2FzaCByaWdodCBhd2F5IGR1cmluZyBhIGNyaXNpcy4gRGVidCBzZXJ2aWNlIGlzIHRoZSBpbnRlcmVzdCB0aGUgZ292ZXJubWVudCBtdXN0IHBheSBldmVyeSB0dXJuIHVudGlsIHRoZSBkZWJ0IGlzIG1hbmFnZWFibGUuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnQ291bnRyaWVzIHN0aWxsIGlzc3VlIFRyZWFzdXJ5IGJvbmRzIHRvZGF5IHRvIGZ1bmQgZW1lcmdlbmNpZXMgb3IgaW5mcmFzdHJ1Y3R1cmVcdTIwMTRidXQgdG9vIG11Y2ggZGVidCBlYXRzIHVwIGZ1dHVyZSB0YXggcmV2ZW51ZSBpbiBpbnRlcmVzdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdWJzaWRpZXMnLFxuICAgIHRlcm06ICdGYXJtIENvbW11bml0eSBTdWJzaWRpZXMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnR292ZXJubWVudCBmaW5hbmNpYWwgc3VwcG9ydCBnaXZlbiB0byBmYXJtaW5nIHZpbGxhZ2VzIHRvIGtlZXAgZm9vZCBoYXJ2ZXN0cyBzdGVhZHksIGhlbHAgd2l0aCBpcnJpZ2F0aW9uLCBhbmQgcHJldmVudCBydXJhbCBoYXJkc2hpcC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdTdGFibGUgZm9vZCBzdXBwbGllcyBrZWVwIGZhbWlsaWVzIGZlZCwgbG93ZXIgc29jaWFsIHVucmVzdCwgYW5kIHByb3RlY3QgdGhlIGxhbmQgdGF4ZXMgdGhhdCBmdW5kIGEgZGV2ZWxvcGluZyBlY29ub215LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RhcmlmZnNfc2hvY2tzJyxcbiAgICB0ZXJtOiAnVGFyaWZmcyAmIFRyYWRlIFNob2NrcycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHRhcmlmZiBpcyBhIHRheCBvbiBpbXBvcnRlZCBnb29kcy4gQSB0cmFkZSBzaG9jayBpcyBhIHN1ZGRlbiBkcm9wIGluIGV4cG9ydCBwcmljZXMgb3IgZm9yZWlnbiBzYW5jdGlvbnMgdGhhdCBzaHJpbmtzIGEgY291bnRyeVx1MjAxOXMgaW5jb21lIG92ZXJuaWdodC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdCZWNhdXNlIDE5dGgtY2VudHVyeSB1bmVxdWFsIHRyZWF0aWVzIGNhcHBlZCBKYXBhblx1MjAxOXMgdGFyaWZmcywgSmFwYW4gaGFkIHRvIHJlbHkgb24gaGlnaC1xdWFsaXR5IHNpbGsgZXhwb3J0cyB0byBlYXJuIGZvcmVpZ24gY3VycmVuY3kuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXhwb3J0X3F1YWxpdHknLFxuICAgIHRlcm06ICdFeHBvcnQgU2lsayBRdWFsaXR5JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1VzaW5nIG1lY2hhbml6ZWQgc2lsay1yZWVsaW5nIG1pbGxzIGFuZCBzdHJpY3QgaW5zcGVjdGlvbiBzbyBKYXBhbmVzZSBzaWxrIHNlbGxzIGZvciB0b3AgcHJpY2VzIGluIHdvcmxkIG1hcmtldHMuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnUmF3IHNpbGsgYmVjYW1lIEphcGFuXHUyMDE5cyAjMSBleHBvcnQsIGVhcm5pbmcgdGhlIGdvbGQgYW5kIGZvcmVpZ24gY3VycmVuY3kgbmVlZGVkIHRvIGJ1eSBzdGVhbXNoaXBzLCBzdGVlbCwgYW5kIGZhY3RvcnkgbWFjaGluZXJ5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3VuaXZlcnNhbF9saXRlcmFjeScsXG4gICAgdGVybTogJ1VuaXZlcnNhbCBMaXRlcmFjeSAmIENlbnRyYWxpemVkIEFjYWRlbWllcycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUZWFjaGluZyBldmVyeSBjaGlsZCB0byByZWFkLCB3cml0ZSwgYW5kIGRvIG1hdGhcdTIwMTRhbmQgcnVubmluZyB1bmlmb3JtIG5hdGlvbmFsIHNjaG9vbHMgbW9kZWxlZCBvbiBnbG9iYWwgc2NpZW5jZSBhbmQgZW5naW5lZXJpbmcgY3VycmljdWxhLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0EgbGl0ZXJhdGUgd29ya2ZvcmNlIGxlYXJucyBuZXcgZmFjdG9yeSBtYWNoaW5lcywgdGVsZWdyYXBoIGNvZGVzLCBhbmQgZW5naW5lZXJpbmcgYmx1ZXByaW50cyBmYXIgZmFzdGVyLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JhaWxfdGVsZWdyYXBoJyxcbiAgICB0ZXJtOiAnUmFpbCAmIFRlbGVncmFwaCBOZXR3b3JrcycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdTdGVhbSB0cmFpbnMgdGhhdCBtb3ZlIGdvb2RzIGFuZCBwZW9wbGUgYWNyb3NzIHByb3ZpbmNlcywgcGFpcmVkIHdpdGggdGVsZWdyYXBoIHdpcmVzIHRoYXQgc2VuZCBtZXNzYWdlcyBpbiBtaW51dGVzIGluc3RlYWQgb2Ygd2Vla3MuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnRmFzdGVyIHRyYW5zcG9ydCBhbmQgY29tbXVuaWNhdGlvbiBjb25uZWN0IGZhcm1zIHRvIHBvcnRzIGFuZCBoZWxwIGdvdmVybm1lbnRzIGNvbGxlY3QgdGF4ZXMgZWZmaWNpZW50bHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2hpcHlhcmRzJyxcbiAgICB0ZXJtOiAnTW9kZXJuIFNoaXB5YXJkcyAmIEhlYXZ5IEluZHVzdHJ5JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0RyeWRvY2tzLCBjcmFuZXMsIGFuZCBzdGVlbHdvcmtzIGNhcGFibGUgb2YgYnVpbGRpbmcgYW5kIHJlcGFpcmluZyBtb2Rlcm4gc3RlYW1zaGlwcyBhbmQgaGVhdnkgbWFjaGluZXJ5IGF0IGhvbWUuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnRG9tZXN0aWMgc2hpcHlhcmRzIHN0cmVuZ3RoZW5lZCBKYXBhblx1MjAxOXMgZGVmZW5zZSBhbmQgbWVyY2hhbnQgZmxlZXQsIGhlbHBpbmcgZGV0ZXIgV2VzdGVybiBndW5ib2F0IGRpcGxvbWFjeS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZWZvcm1fY29tcHJvbWlzZScsXG4gICAgdGVybTogJ1JlZm9ybSBDb21wcm9taXNlJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RlbXBvcmFyaWx5IHNsb3dpbmcgZG93biByYXBpZCBjaGFuZ2VzIHRvIGxpc3RlbiB0byB0cmFkaXRpb25hbCBjb21tdW5pdGllcyBhbmQgY2FsbSBwb2xpdGljYWwgdGVuc2lvbi4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdSYXBpZCBjaGFuZ2UgY2FuIHNwYXJrIHJlYmVsbGlvbnM7IGxlYWRlcnMgb2Z0ZW4gYmFsYW5jZSBzcGVlZCBvZiByZWZvcm0gYWdhaW5zdCBrZWVwaW5nIHNvY2lldHkgdW5pdGVkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RyZWFzdXJ5JyxcbiAgICB0ZXJtOiAnU3RhdGUgVHJlYXN1cnkgJiBCdWRnZXQgTGVkZ2VyJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RoZSBnb3Zlcm5tZW50XHUyMDE5cyBiYW5rIGFjY291bnQuIEEgYnVkZ2V0IGxlZGdlciB0cmFja3MgYWxsIG1vbmV5IGNvbWluZyBpbiAodGF4ZXMsIGV4cG9ydHMpIG1pbnVzIGFsbCBtb25leSBnb2luZyBvdXQgKHNjaG9vbHMsIHJhaWxzLCBpbnRlcmVzdCkuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnSnVzdCBsaWtlIGEgaG91c2Vob2xkIGJ1ZGdldCwgc3BlbmRpbmcgbW9yZSB0aGFuIHlvdSBlYXJuIHJlcXVpcmVzIGJvcnJvd2luZ1x1MjAxNHdoaWNoIGFkZHMgaW50ZXJlc3QgY29zdHMgbGF0ZXIuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX0VYUExBTkFUSU9OUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdEV4cGxhbmF0aW9uPiA9IHtcbiAgZmV1ZGFsX3N0aXBlbmRzOiB7XG4gICAgaWQ6ICdmZXVkYWxfc3RpcGVuZHMnLFxuICAgIHRpdGxlOiAnQWJvbGlzaGluZyBGZXVkYWwgU3RpcGVuZHMnLFxuICAgIGJhZGdlOiAnTkVXIFNZU1RFTScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdJbiAxODY4LCB0aGUgbmV3IE1laWppIGdvdmVybm1lbnQgaW5oZXJpdGVkIGh1Z2UgeWVhcmx5IHBheW1lbnRzIChzdGlwZW5kcykgdG8gZm9ybWVyIHNhbXVyYWkuIENvbnZlcnRpbmcgc3RpcGVuZHMgaW50byBtb2Rlc3QgYm9uZHMgZnJlZXMgXHUwMEE1MThNIGV2ZXJ5IHR1cm4gZm9yIHNjaG9vbHMgYW5kIHJhaWx3YXlzXHUyMDE0YnV0IGFuZ2VycyB0cmFkaXRpb25hbGlzdHMsIHJhaXNpbmcgU29jaWFsIFVucmVzdC4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbCBIaXN0b3J5OiBJbiB0aGUgMTg3MHMgKENoaXRzdXJva3UgU2hvYnVuKSwgTWVpamkgbGVhZGVycyBlbmRlZCBoZXJlZGl0YXJ5IHN0aXBlbmRzIHNvIHRoZSBzdGF0ZSBjb3VsZCBhZmZvcmQgbmF0aW9ud2lkZSBtb2Rlcm5pemF0aW9uLicsXG4gIH0sXG4gIHN0dWR5X21pc3Npb25zOiB7XG4gICAgaWQ6ICdzdHVkeV9taXNzaW9ucycsXG4gICAgdGl0bGU6ICdPdmVyc2VhcyBTdHVkeSBNaXNzaW9ucycsXG4gICAgYmFkZ2U6ICdISVNUT1JJQ0FMIE1JTEVTVE9ORScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdNZWlqaSByZWZvcm1lcnMgc2VudCBkaXBsb21hdHMsIGVuZ2luZWVycywgYW5kIHN0dWRlbnRzIGFjcm9zcyB0aGUgVW5pdGVkIFN0YXRlcyBhbmQgRXVyb3BlIHRvIHN0dWR5IHB1YmxpYyBzY2hvb2xzLCBmYWN0b3JpZXMsIGJhbmtpbmcsIGFuZCByYWlsd2F5c1x1MjAxNHRoZW4gYWRhcHRlZCB0aGUgYmVzdCBibHVlcHJpbnRzIGZvciBKYXBhbi4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbCBIaXN0b3J5OiBUaGUgSXdha3VyYSBNaXNzaW9uICgxODcxXHUyMDEzMTg3MykgYnJvdWdodCBiYWNrIGlkZWFzIHRoYXQgc2hhcGVkIEphcGFuXHUyMDE5cyB1bml2ZXJzYWwgZWR1Y2F0aW9uIGFuZCBpbmR1c3RyaWFsIHBvbGljeS4nLFxuICB9LFxuICBjZW50cmFsaXplZF9hY2FkZW1pZXM6IHtcbiAgICBpZDogJ2NlbnRyYWxpemVkX2FjYWRlbWllcycsXG4gICAgdGl0bGU6ICdDZW50cmFsaXplZCBBY2FkZW1pZXMgQWN0aXZhdGVkJyxcbiAgICBiYWRnZTogJ1BPTElDWSBHVUlERScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdDZW50cmFsaXplZCBBY2FkZW1pZXMgZXN0YWJsaXNoIHN0cmljdCwgdW5pZm9ybSBuYXRpb25hbCBzY2hvb2xzIG1vZGVsZWQgb24gV2VzdGVybiBzY2llbmNlIGFuZCBlbmdpbmVlcmluZyBjdXJyaWN1bGEuIFlvdXIgTGl0ZXJhY3kgJiBJbmR1c3RyeSBpbnZlc3RtZW50cyBnYWluICszNSUgZWZmaWNpZW5jeSwgZmFzdC10cmFja2luZyB0ZWNobmljYWwgZXhwZXJ0c1x1MjAxNGF0IHRoZSBjb3N0IG9mICs1IFNvY2lhbCBVbnJlc3QgcGVyIHR1cm4gZnJvbSByYXBpZCBjdWx0dXJhbCBjaGFuZ2UuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwgSGlzdG9yeTogVGhlIDE4NzIgRnVuZGFtZW50YWwgQ29kZSBvZiBFZHVjYXRpb24gYWltZWQgZm9yIFwibm8gY29tbXVuaXR5IHdpdGggYW4gaWxsaXRlcmF0ZSBmYW1pbHksIG5vciBhIGZhbWlseSB3aXRoIGFuIGlsbGl0ZXJhdGUgcGVyc29uLlwiJyxcbiAgfSxcbiAgdHJhZGVfc2hvY2s6IHtcbiAgICBpZDogJ3RyYWRlX3Nob2NrJyxcbiAgICB0aXRsZTogJ1RyYWRlIFNob2NrcyAmIEZvcmVpZ24gUHJlc3N1cmUnLFxuICAgIGJhZGdlOiAnRUNPTk9NSUMgQUxFUlQnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnR2xvYmFsIG1hcmtldHMgY2FuIHN3aW5nIHN1ZGRlbmx5ISBXaGVuIGEgVHJhZGUgU2hvY2sgb3IgV2VzdGVybiBHdW5ib2F0IHByZXNzdXJlIGhpdHMsIHlvdXIgc2lsayBleHBvcnQgZWFybmluZ3MgZHJvcCBvciBzb3ZlcmVpZ250eSBpcyB0ZXN0ZWQuIFlvdSBjYW4gd2VhdGhlciB0aGUgc3Rvcm0gdXNpbmcgVHJlYXN1cnkgcmVzZXJ2ZXMsIEV4cG9ydCBRdWFsaXR5IHVwZ3JhZGVzLCBvciBFbWVyZ2VuY3kgQm9uZHMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwgRWNvbm9taWNzOiBFeHBvcnQtZHJpdmVuIGVjb25vbWllcyBrZWVwIGNhc2ggcmVzZXJ2ZXMgb3IgZGl2ZXJzaWZ5IGluZHVzdHJ5IHNvIG9uZSBwcmljZSBkcm9wIGRvZXMgbm90IGJhbmtydXB0IHRoZSBuYXRpb24uJyxcbiAgfSxcbiAgZW1lcmdlbmN5X2JvbmRzOiB7XG4gICAgaWQ6ICdlbWVyZ2VuY3lfYm9uZHMnLFxuICAgIHRpdGxlOiAnSG93IEVtZXJnZW5jeSBCb25kcyAmIERlYnQgSW50ZXJlc3QgV29yaycsXG4gICAgYmFkZ2U6ICdGSU5BTkNFIEdVSURFJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0lzc3VpbmcgRW1lcmdlbmN5IEJvbmRzIGFkZHMgK1x1MDBBNTQwTSB0byB5b3VyIFRyZWFzdXJ5IHJpZ2h0IG5vdyBzbyB5b3UgY2FuIHN1cnZpdmUgYSBzaG9jayBvciBmaW5pc2ggYSB2aXRhbCBwcm9qZWN0LiBIb3dldmVyLCBpdCBhZGRzIFx1MDBBNTQwTSB0byBOYXRpb25hbCBEZWJ0LCBhbmQgeW91IG11c3QgcGF5IDEwJSBEZWJ0IEludGVyZXN0IGV2ZXJ5IHR1cm4uIEtlZXAgRGVidCBiZWxvdyBcdTAwQTUyMjBNIHRvIGF2b2lkIHNvdmVyZWlnbiBkZWZhdWx0IScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdSZWFsIEZpbmFuY2U6IEJvcnJvd2luZyBjYW4gc2F2ZSBhbiBlY29ub215IGluIGFuIGVtZXJnZW5jeSwgYnV0IGNvbXBvdW5kIGludGVyZXN0IHNocmlua3MgZnV0dXJlIGJ1ZGdldHMgaWYgZGVidCBncm93cyB0b28gbGFyZ2UuJyxcbiAgfSxcbiAgcmVmb3JtX2NvbXByb21pc2U6IHtcbiAgICBpZDogJ3JlZm9ybV9jb21wcm9taXNlJyxcbiAgICB0aXRsZTogJ0VuYWN0aW5nIGEgUmVmb3JtIENvbXByb21pc2UnLFxuICAgIGJhZGdlOiAnU09DSUFMIFBPTElDWScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdXaGVuIFNvY2lhbCBVbnJlc3QgY2xpbWJzIGFib3ZlIDYwJSwgcmViZWxsaW9uIHRocmVhdGVucyB5b3VyIHJlZm9ybXMuIEEgUmVmb3JtIENvbXByb21pc2Ugc2xvd3MgbW9kZXJuaXphdGlvbiBnYWlucyBieSAyNSUgZm9yIG9uZSB0dXJuIHRvIGFwcGVhc2UgdHJhZGl0aW9uYWxpc3RzIGFuZCBjYWxtIFVucmVzdCBieSAtMTQlLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdSZWFsIEdvdmVybmFuY2U6IExhc3RpbmcgcmVmb3JtIHJlcXVpcmVzIGJhbGFuY2luZyBhbWJpdGlvdXMgcHJvZ3Jlc3Mgd2l0aCBzb2NpYWwgc3RhYmlsaXR5IHNvIGNpdGl6ZW5zIGRvIG5vdCByZXZvbHQuJyxcbiAgfSxcbiAgZmFybV9zdWJzaWRpZXM6IHtcbiAgICBpZDogJ2Zhcm1fc3Vic2lkaWVzJyxcbiAgICB0aXRsZTogJ0Zhcm0gQ29tbXVuaXR5IFN1YnNpZGllcycsXG4gICAgYmFkZ2U6ICdBR1JJQ1VMVFVSRSBHVUlERScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdTcGVuZGluZyBcdTAwQTUxNU0gb24gRmFybSBDb21tdW5pdHkgU3Vic2lkaWVzIHN1cHBvcnRzIHJ1cmFsIHZpbGxhZ2VzIHdpdGggaXJyaWdhdGlvbiBhbmQgc2VlZCBiYW5rcy4gSXQgYm9vc3RzIEZvb2QgU3RhYmlsaXR5ICgrMTIlKSwgY2FsbXMgVW5yZXN0ICgtNiUpLCBhbmQgcHJvdGVjdHMgc3RlYWR5IExhbmQgVGF4IHJldmVudWUuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwgRWNvbm9taWNzOiBJbmR1c3RyaWFsaXppbmcgbmF0aW9ucyBzdGlsbCBkZXBlbmQgb24gaGVhbHRoeSBmYXJtcyB0byBmZWVkIGdyb3dpbmcgZmFjdG9yeSBjaXRpZXMgYW5kIGtlZXAgdGF4ZXMgcmVsaWFibGUuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICB0aXRsZTogJ1dlbGNvbWUgdG8gMTg2ODogVGhlIE1laWppIENoYWxsZW5nZScsXG4gICAgdGV4dDogJ1dlc3Rlcm4gZ3VuYm9hdHMgaGF2ZSBhcnJpdmVkIG9mZiBKYXBhblx1MjAxOXMgY29hc3QuIE92ZXIgMTUgdHdvLXllYXIgdHVybnMgKDE4NjhcdTIwMTMxODk4KSwgZ3VpZGUgSmFwYW4gdG8gcmFwaWQgbW9kZXJuaXphdGlvblx1MjAxNHJlYWNoaW5nIDcwJSsgU292ZXJlaWdudHkgd2hpbGUga2VlcGluZyBTb2NpYWwgVW5yZXN0IHVuZGVyIDEwMCUgYW5kIERlYnQgdW5kZXIgY29udHJvbC4nLFxuICAgIGhpbnQ6ICdXYXRjaCB0aGUgbGl2ZSBjb2FzdGFsIHBhbm9yYW1hIHRyYW5zZm9ybSBhcyB5b3UgYnVpbGQhJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNwYW5vcmFtYS13cmFwJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAxOiBBbGxvY2F0ZSBTdGF0ZSBSZXZlbnVlcycsXG4gICAgdGV4dDogJ1VzZSB0aGUgc2xpZGVycyBvciArLy0gYnV0dG9ucyB0byBkaXZpZGUgeW91ciBUcmVhc3VyeSBhY3Jvc3MgNCBwaWxsYXJzOiBVbml2ZXJzYWwgTGl0ZXJhY3ksIFJhaWwgJiBUZWxlZ3JhcGgsIE1vZGVybiBTaGlweWFyZHMsIGFuZCBFeHBvcnQgU2lsayBRdWFsaXR5LiBFdmVyeSB5ZW4gc3BlbnQgYnVpbGRzIHJlYWwgY2FwYWNpdHkgb24gdGhlIG1hcC4nLFxuICAgIGhpbnQ6ICdUcnkgaW52ZXN0aW5nIGluIExpdGVyYWN5IGFuZCBTaWxrIEV4cG9ydHMgZWFybHkgZm9yIHN0cm9uZyBncm93dGguJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNwYW5lbC1idWRnZXQnLFxuICAgIG1vYmlsZVRhYjogJ3BhbmVsLWJ1ZGdldCcsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1N0ZXAgMjogQmFsYW5jZSBQb2xpY3kgJiBMZWRnZXInLFxuICAgIHRleHQ6ICdVc2UgUG9saWN5IFRvb2xzIHdoZW4gbmVlZGVkOiBGYXJtIFN1YnNpZGllcyBwcm90ZWN0IGZvb2QgYW5kIHRheGVzLCBSZWZvcm0gQ29tcHJvbWlzZXMgY2FsbSB1bnJlc3QsIGFuZCBFbWVyZ2VuY3kgQm9uZHMgYm9ycm93IGNhc2ggZHVyaW5nIHRyYWRlIHNob2Nrcy4gQ2hlY2sgdGhlIE5hdGlvbmFsIExlZGdlciB0byBzZWUgSW5jb21lIHZzLiBFeHBlbnNlcy4nLFxuICAgIGhpbnQ6ICdUYXAgYW55IHN0YXQgcGlsbCBvciBHbG9zc2FyeSBhbnl0aW1lIGZvciBwbGFpbiBkZWZpbml0aW9ucy4nLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnI3BhbmVsLXBvbGljeScsXG4gICAgbW9iaWxlVGFiOiAncGFuZWwtcG9saWN5JyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAzOiBFbmFjdCBZb3VyIDItWWVhciBQbGFuIScsXG4gICAgdGV4dDogJ1doZW4geW91ciBidWRnZXQgbG9va3MgYmFsYW5jZWQsIHByZXNzIHRoZSB2ZXJtaWxpb24gXCJFbmFjdCAyLVllYXIgUGxhbiBcdTIxOTJcIiBzdGFtcCBidXR0b24gYmVsb3cgdG8gYWR2YW5jZSB0d28geWVhcnMsIGNvbGxlY3QgcmV2ZW51ZXMsIGFuZCBmYWNlIE1laWppLWVyYSBoaXN0b3JpY2FsIGV2ZW50cy4nLFxuICAgIGhpbnQ6ICdDbGljayBcIkdvdCBJdCFcIiBvciBwcmVzcyBFbmFjdCAyLVllYXIgUGxhbiB0byBiZWdpbiEnLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnI2J0bi1lbmFjdCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2NoZWR1bGVkT3JEeW5hbWljRXZlbnQoc3RhdGU6IEdhbWVTdGF0ZSk6IEhpc3RvcmljYWxFdmVudCB8IG51bGwge1xuICAvLyBUdXJuIDIgKDE4NzApOiBBYm9saXNoIEZldWRhbCBTdGlwZW5kc1xuICBpZiAoc3RhdGUudHVybiA9PT0gMikge1xuICAgIHJldHVybiB7XG4gICAgICBpZDogJ2V2dF9zdGlwZW5kcycsXG4gICAgICB5ZWFyOiBzdGF0ZS55ZWFyLFxuICAgICAgdGl0bGU6ICdUaGUgRmV1ZGFsIFN0aXBlbmQgRGlsZW1tYScsXG4gICAgICBiYWRnZTogJzE4NzAgXHUyMDIyIEZJU0NBTCBSRUZPUk0nLFxuICAgICAgY29uY2VwdElkOiAnZmV1ZGFsX3N0aXBlbmRzJyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnUGF5aW5nIGhlcmVkaXRhcnkgcmljZSBzdGlwZW5kcyB0byBmb3JtZXIgc2FtdXJhaSBkcmFpbnMgXHUwMEE1MThNIGZyb20gdGhlIFRyZWFzdXJ5IGV2ZXJ5IHR1cm4uIFJlZm9ybWVycyBwcm9wb3NlIHJlcGxhY2luZyBzdGlwZW5kcyB3aXRoIG1vZGVzdCBnb3Zlcm5tZW50IGJvbmRzIHRvIHVubG9jayBmdW5kcyBmb3Igc2Nob29scyBhbmQgcmFpbHJvYWRzLicsXG4gICAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICAgJ0hpc3RvcmljYWxseSwgSmFwYW4gY29tbXV0ZWQgc2FtdXJhaSBzdGlwZW5kcyBpbnRvIGludGVyZXN0LWJlYXJpbmcgYm9uZHMgaW4gdGhlIDE4NzBzLCBmcmVlaW5nIGZ1bmRzIGZvciBtb2Rlcm5pemF0aW9uIHdoaWxlIHNwYXJraW5nIHNhbXVyYWkgZGlzY29udGVudC4nLFxuICAgICAgY2hvaWNlczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdhYm9saXNoX25vdycsXG4gICAgICAgICAgbGFiZWw6ICdBYm9saXNoIEZldWRhbCBTdGlwZW5kcyBJbW1lZGlhdGVseScsXG4gICAgICAgICAgc3VtbWFyeTogJ1NhdmVzIFx1MDBBNTE4TS90dXJuIHBlcm1hbmVudGx5IFx1MjAyMiArMTQlIFNvY2lhbCBVbnJlc3QnLFxuICAgICAgICAgIGVmZmVjdFRleHQ6ICdGZXVkYWwgc3RpcGVuZHMgYWJvbGlzaGVkISBTdGF0ZSByZXZlbnVlIGZyZWVkICgrXHUwMEE1MThNL3R1cm4pLCBVbnJlc3QgKzE0JS4nLFxuICAgICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgICAgcy5zdGlwZW5kc0Fib2xpc2hlZCA9IHRydWU7XG4gICAgICAgICAgICBzLnVucmVzdCA9IE1hdGgubWluKDEwMCwgcy51bnJlc3QgKyAxNCk7XG4gICAgICAgICAgICByZXR1cm4gJ0ZldWRhbCBzdGlwZW5kcyBhYm9saXNoZWQhIFlvdSBub3cgc2F2ZSBcdTAwQTUxOE0gZXZlcnkgdHVybiwgdGhvdWdoIGRpc3BsYWNlZCBzYW11cmFpIHJhaXNlZCBVbnJlc3QgKCsxNCUpLic7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZ3JhZHVhbF9idXlvdXQnLFxuICAgICAgICAgIGxhYmVsOiAnR3JhZHVhbCBCdXlvdXQgd2l0aCBDb21wZW5zYXRpb24nLFxuICAgICAgICAgIHN1bW1hcnk6ICdDb3N0cyBcdTAwQTUyME0gbm93LCBzYXZlcyBcdTAwQTUxOE0vdHVybiBcdTIwMjIgKzUlIFNvY2lhbCBVbnJlc3QnLFxuICAgICAgICAgIGVmZmVjdFRleHQ6ICdHcmFkdWFsIGJ1eW91dCBlYXNlZCB0ZW5zaW9ucyAoLVx1MDBBNTIwTSBUcmVhc3VyeSwgVW5yZXN0ICs1JSkuJyxcbiAgICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICAgIHMuc3RpcGVuZHNBYm9saXNoZWQgPSB0cnVlO1xuICAgICAgICAgICAgcy50cmVhc3VyeSAtPSAyMDtcbiAgICAgICAgICAgIHMudW5yZXN0ID0gTWF0aC5taW4oMTAwLCBzLnVucmVzdCArIDUpO1xuICAgICAgICAgICAgcmV0dXJuICdBIG5lZ290aWF0ZWQgc3RpcGVuZCBidXlvdXQgZnJlZWQgZnV0dXJlIGJ1ZGdldHMgd2hpbGUga2VlcGluZyBzYW11cmFpIHVucmVzdCBtb2Rlc3QgKCs1JSkuJztcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgLy8gVHVybiAzICgxODcyKTogT3ZlcnNlYXMgU3R1ZHkgTWlzc2lvbiAmIENlbnRyYWxpemVkIEFjYWRlbWllcyB1bmxvY2tcbiAgaWYgKHN0YXRlLnR1cm4gPT09IDMpIHtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6ICdldnRfaXdha3VyYScsXG4gICAgICB5ZWFyOiBzdGF0ZS55ZWFyLFxuICAgICAgdGl0bGU6ICdPdmVyc2VhcyBTdHVkeSBNaXNzaW9uIFJldHVybnMnLFxuICAgICAgYmFkZ2U6ICcxODcyIFx1MjAyMiBFRFVDQVRJT04gJiBJTkRVU1RSWScsXG4gICAgICBjb25jZXB0SWQ6ICdzdHVkeV9taXNzaW9ucycsXG4gICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgJ1lvdXIgc3R1ZHkgZGVsZWdhdGlvbiByZXR1cm5zIGZyb20gQW1lcmljYSBhbmQgRXVyb3BlIHdpdGggYmx1ZXByaW50cyBmb3IgdW5pZm9ybSBuYXRpb25hbCBzY2hvb2xzLCBtZWNoYW5pemVkIHNpbGsgbWlsbHMsIGFuZCB0ZWxlZ3JhcGggbmV0d29ya3MuIFlvdSBtYXkgbm93IHVubG9jayBDZW50cmFsaXplZCBBY2FkZW1pZXMhJyxcbiAgICAgIGhpc3RvcmljYWxOb3RlOlxuICAgICAgICAnVGhlIEl3YWt1cmEgTWlzc2lvbiAoMTg3MVx1MjAxMzE4NzMpIGNvbnZpbmNlZCBNZWlqaSBsZWFkZXJzIHRoYXQgdW5pdmVyc2FsIGVkdWNhdGlvbiBhbmQgZG9tZXN0aWMgaW5kdXN0cnkgd2VyZSB0aGUgZm91bmRhdGlvbnMgb2YgbmF0aW9uYWwgc292ZXJlaWdudHkuJyxcbiAgICAgIGNob2ljZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYWRvcHRfYWNhZGVtaWVzJyxcbiAgICAgICAgICBsYWJlbDogJ0xhdW5jaCBDZW50cmFsaXplZCBBY2FkZW1pZXMgTm93JyxcbiAgICAgICAgICBzdW1tYXJ5OiAnVW5sb2NrcyAmIGFjdGl2YXRlcyBDZW50cmFsaXplZCBBY2FkZW1pZXMgXHUyMDIyICs4JSBMaXRlcmFjeSwgKzQlIFVucmVzdCcsXG4gICAgICAgICAgZWZmZWN0VGV4dDogJ0NlbnRyYWxpemVkIEFjYWRlbWllcyBsYXVuY2hlZCEgTGl0ZXJhY3kgKzglLCBVbnJlc3QgKzQlLicsXG4gICAgICAgICAgYXBwbHk6IChzKSA9PiB7XG4gICAgICAgICAgICBzLmFjYWRlbWllc1VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgIHMucG9saWNpZXMuY2VudHJhbGl6ZWRBY2FkZW1pZXMgPSB0cnVlO1xuICAgICAgICAgICAgcy5saXRlcmFjeSA9IE1hdGgubWluKDEwMCwgcy5saXRlcmFjeSArIDgpO1xuICAgICAgICAgICAgcy51bnJlc3QgPSBNYXRoLm1pbigxMDAsIHMudW5yZXN0ICsgNCk7XG4gICAgICAgICAgICByZXR1cm4gJ0NlbnRyYWxpemVkIEFjYWRlbWllcyBhcmUgbm93IGFjdGl2ZSEgVGVjaG5pY2FsIGV4cGVydHMgd2lsbCBhY2NlbGVyYXRlIExpdGVyYWN5IGFuZCBJbmR1c3RyeS4nO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2ZvY3VzX3NpbGtfYmx1ZXByaW50cycsXG4gICAgICAgICAgbGFiZWw6ICdQcmlvcml0aXplIFNpbGsgTWlsbCBCbHVlcHJpbnRzJyxcbiAgICAgICAgICBzdW1tYXJ5OiAnVW5sb2NrcyBBY2FkZW1pZXMgKGluYWN0aXZlKSBcdTIwMjIgKzEwJSBFeHBvcnQgU2lsayBRdWFsaXR5LCArXHUwMEE1MTJNJyxcbiAgICAgICAgICBlZmZlY3RUZXh0OiAnRnJlbmNoLXN0eWxlIHNpbGsgcmVlbGluZyBibHVlcHJpbnRzIGFkb3B0ZWQhIFNpbGsgUXVhbGl0eSArMTAlLCArXHUwMEE1MTJNLicsXG4gICAgICAgICAgYXBwbHk6IChzKSA9PiB7XG4gICAgICAgICAgICBzLmFjYWRlbWllc1VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgIHMuc2lsa1F1YWxpdHkgPSBNYXRoLm1pbigxMDAsIHMuc2lsa1F1YWxpdHkgKyAxMCk7XG4gICAgICAgICAgICBzLnRyZWFzdXJ5ICs9IDEyO1xuICAgICAgICAgICAgcmV0dXJuICdNZWNoYW5pemVkIHNpbGsgZmlsYXR1cmUgYmx1ZXByaW50cyBib29zdGVkIEV4cG9ydCBTaWxrIFF1YWxpdHkgKCsxMCUpIGFuZCB0cmFkZSBpbmNvbWUgKCtcdTAwQTUxMk0pLic7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfTtcbiAgfVxuXG4gIC8vIFR1cm4gNSAoMTg3Nik6IEZpcnN0IFRyYWRlIFNob2NrIC8gR2xvYmFsIFNpbGsgUHJpY2UgU3dpbmdcbiAgaWYgKHN0YXRlLnR1cm4gPT09IDUpIHtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6ICdldnRfc2lsa19zaG9jaycsXG4gICAgICB5ZWFyOiBzdGF0ZS55ZWFyLFxuICAgICAgdGl0bGU6ICdHbG9iYWwgU2lsayBQcmljZSBTaG9jayEnLFxuICAgICAgYmFkZ2U6ICcxODc2IFx1MjAyMiBUUkFERSBTSE9DSycsXG4gICAgICBpc0NyaXNpczogdHJ1ZSxcbiAgICAgIGNvbmNlcHRJZDogJ3RyYWRlX3Nob2NrJyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnQSBFdXJvcGVhbiByZWNlc3Npb24gYW5kIGNvbXBldGluZyBzaWxrIHN1cHBsaWVycyBoYXZlIGNhdXNlZCBnbG9iYWwgc2lsayBwcmljZXMgdG8gZmFsbCBieSAzMCUgZm9yIHRoZSBuZXh0IHR3byB0dXJucyEgRXhwb3J0IHJldmVudWVzIHdpbGwgdGlnaHRlbi4nLFxuICAgICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAgICdNZWlqaSBKYXBhbiBkZXBlbmRlZCBoZWF2aWx5IG9uIHJhdyBzaWxrIGV4cG9ydHMgZm9yIGZvcmVpZ24gY3VycmVuY3k7IHN0cmljdCBxdWFsaXR5IGluc3BlY3Rpb24gYXQgbWlsbHMgbGlrZSBUb21pb2thIGhlbHBlZCBKYXBhbmVzZSBzaWxrIG91dGNvbXBldGUgcml2YWxzLicsXG4gICAgICBjaG9pY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3F1YWxpdHlfaW5zcGVjdGlvbicsXG4gICAgICAgICAgbGFiZWw6ICdFbmZvcmNlIFN0cmljdCBTaWxrIFF1YWxpdHkgSW5zcGVjdGlvbicsXG4gICAgICAgICAgc3VtbWFyeTogJ0Nvc3RzIFx1MDBBNTEyTSBcdTIwMjIgKzglIFNpbGsgUXVhbGl0eSwgc29mdGVucyBwcmljZSBkcm9wJyxcbiAgICAgICAgICBlZmZlY3RUZXh0OiAnUXVhbGl0eSBzdGFuZGFyZHMgcHJvdGVjdGVkIGJ1eWVycyEgU2lsayBRdWFsaXR5ICs4JSwgbWlsZGVyIG1hcmtldCBkaXAuJyxcbiAgICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICAgIHMudHJlYXN1cnkgLT0gMTI7XG4gICAgICAgICAgICBzLnNpbGtRdWFsaXR5ID0gTWF0aC5taW4oMTAwLCBzLnNpbGtRdWFsaXR5ICsgOCk7XG4gICAgICAgICAgICBzLnNpbGtNYXJrZXRNdWx0ID0gMC44NTtcbiAgICAgICAgICAgIHJldHVybiAnU3RyaWN0IHF1YWxpdHkgc2VhbHMga2VwdCBFdXJvcGVhbiBidXllcnMgbG95YWwgZGVzcGl0ZSB0aGUgZ2xvYmFsIHNsb3dkb3duLic7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnYWJzb3JiX3Nob2NrJyxcbiAgICAgICAgICBsYWJlbDogJ0NvbnNlcnZlIENhc2ggJiBXZWF0aGVyIHRoZSBEaXAnLFxuICAgICAgICAgIHN1bW1hcnk6ICdObyB1cGZyb250IGNvc3QgXHUyMDIyIFNpbGsgZXhwb3J0IHByaWNlcyBkcm9wIHRvIDcwJSBuZXh0IHR1cm4nLFxuICAgICAgICAgIGVmZmVjdFRleHQ6ICdUcmVhc3VyeSBjb25zZXJ2ZWQsIGJ1dCBzaWxrIGV4cG9ydCBwcmljZXMgZHJvcHBlZCB0byA3MCUuJyxcbiAgICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICAgIHMuc2lsa01hcmtldE11bHQgPSAwLjc7XG4gICAgICAgICAgICByZXR1cm4gJ1lvdSBjb25zZXJ2ZWQgY2FzaDsgY29uc2lkZXIgRW1lcmdlbmN5IEJvbmRzIG9yIEZhcm0gU3Vic2lkaWVzIGlmIHJldmVudWUgdGlnaHRlbnMuJztcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgLy8gVHVybiA3ICgxODgwKTogV2VzdGVybiBHdW5ib2F0IERpcGxvbWFjeVxuICBpZiAoc3RhdGUudHVybiA9PT0gNykge1xuICAgIHJldHVybiB7XG4gICAgICBpZDogJ2V2dF9ndW5ib2F0JyxcbiAgICAgIHllYXI6IHN0YXRlLnllYXIsXG4gICAgICB0aXRsZTogJ1dlc3Rlcm4gR3VuYm9hdCBEaXBsb21hY3knLFxuICAgICAgYmFkZ2U6ICcxODgwIFx1MjAyMiBTT1ZFUkVJR05UWSBURVNUJyxcbiAgICAgIGlzQ3Jpc2lzOiB0cnVlLFxuICAgICAgY29uY2VwdElkOiAndHJhZGVfc2hvY2snLFxuICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICdGb3JlaWduIHN0ZWFtIGZyaWdhdGVzIGFuY2hvciBvdXRzaWRlIHRoZSBoYXJib3IsIGRlbWFuZGluZyBleHRlbmRlZCB1bmVxdWFsIHRhcmlmZiB0cmVhdGllcy4gU3Ryb25nIGRvbWVzdGljIHNoaXB5YXJkcyBhbmQgbGl0ZXJhY3kgc3RyZW5ndGhlbiB5b3VyIGRpcGxvbWF0aWMgaGFuZC4nLFxuICAgICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAgICdXZXN0ZXJuIHBvd2VycyB1c2VkIG5hdmFsIHByZXNzdXJlIHRvIGVuZm9yY2UgdW5lcXVhbCB0cmVhdGllcyB1bnRpbCBKYXBhbiBwcm92ZWQgaXRzIGluZHVzdHJpYWwsIGxlZ2FsLCBhbmQgbWlsaXRhcnkgbW9kZXJuaXphdGlvbiBpbiB0aGUgMTg5MHMuJyxcbiAgICAgIGNob2ljZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnc3RhbmRfZmlybScsXG4gICAgICAgICAgbGFiZWw6ICdTdGFuZCBGaXJtICYgU2hvd2Nhc2UgRG9tZXN0aWMgU2hpcHlhcmRzJyxcbiAgICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICAgc3RhdGUuc2hpcHlhcmRzID49IDM1XG4gICAgICAgICAgICAgID8gJ1NoaXB5YXJkcyBcdTIyNjUgMzUlOiArMTAlIFNvdmVyZWlnbnR5LCArXHUwMEE1MTBNIGNvbmZpZGVuY2UnXG4gICAgICAgICAgICAgIDogJ1NoaXB5YXJkcyA8IDM1JTogQ29zdHMgXHUwMEE1MThNIGRpcGxvbWF0aWMgbW9iaWxpemF0aW9uLCArNCUgU292ZXJlaWdudHknLFxuICAgICAgICAgIGVmZmVjdFRleHQ6ICdEaXBsb21hdGljIHN0YW5kIGVuYWN0ZWQuJyxcbiAgICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICAgIHMuZ3VuYm9hdFByZXNzdXJlID0gMjtcbiAgICAgICAgICAgIGlmIChzLnNoaXB5YXJkcyA+PSAzNSkge1xuICAgICAgICAgICAgICBzLnNvdmVyZWlnbnR5ID0gTWF0aC5taW4oMTAwLCBzLnNvdmVyZWlnbnR5ICsgMTApO1xuICAgICAgICAgICAgICBzLnRyZWFzdXJ5ICs9IDEwO1xuICAgICAgICAgICAgICByZXR1cm4gJ0ZvcmVpZ24gZW52b3lzIHdlcmUgaW1wcmVzc2VkIGJ5IHlvdXIgbW9kZXJuIHNoaXB5YXJkcyEgU292ZXJlaWdudHkgcm9zZSArMTAlLic7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzLnRyZWFzdXJ5IC09IDE4O1xuICAgICAgICAgICAgcy5zb3ZlcmVpZ250eSA9IE1hdGgubWluKDEwMCwgcy5zb3ZlcmVpZ250eSArIDQpO1xuICAgICAgICAgICAgcmV0dXJuICdFbWVyZ2VuY3kgY29hc3RhbCBkZWZlbnNlcyBkZXRlcnJlZCBwcmVzc3VyZSAoLVx1MDBBNTE4TSksIGdhaW5pbmcgKzQlIFNvdmVyZWlnbnR5LiBJbnZlc3QgaW4gU2hpcHlhcmRzISc7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAndHJhZGVfY29uY2Vzc2lvbicsXG4gICAgICAgICAgbGFiZWw6ICdTaWduIFRlbXBvcmFyeSBUYXJpZmYgQ29uY2Vzc2lvbicsXG4gICAgICAgICAgc3VtbWFyeTogJ0F2b2lkcyBpbW1lZGlhdGUgY29zdCBcdTIwMjIgLTglIFNvdmVyZWlnbnR5LCArNiUgVW5yZXN0JyxcbiAgICAgICAgICBlZmZlY3RUZXh0OiAnQ29uY2Vzc2lvbiBzaWduZWQ6IFNvdmVyZWlnbnR5IC04JSwgVW5yZXN0ICs2JS4nLFxuICAgICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgICAgcy5ndW5ib2F0UHJlc3N1cmUgPSAyO1xuICAgICAgICAgICAgcy5zb3ZlcmVpZ250eSA9IE1hdGgubWF4KDAsIHMuc292ZXJlaWdudHkgLSA4KTtcbiAgICAgICAgICAgIHMudW5yZXN0ID0gTWF0aC5taW4oMTAwLCBzLnVucmVzdCArIDYpO1xuICAgICAgICAgICAgcmV0dXJuICdUZW1wb3JhcnkgdGFyaWZmIGNvbmNlc3Npb25zIGJvdWdodCB0aW1lLCBidXQgaHVydCBOYXRpb25hbCBTb3ZlcmVpZ250eSAoLTglKS4nO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH07XG4gIH1cblxuICAvLyBUdXJuIDEwICgxODg2KTogVHJhZGl0aW9uYWxpc3QgVXByaXNpbmcgLyBSdXJhbCBUZW5zaW9uXG4gIGlmIChzdGF0ZS50dXJuID09PSAxMCkge1xuICAgIHJldHVybiB7XG4gICAgICBpZDogJ2V2dF91cHJpc2luZycsXG4gICAgICB5ZWFyOiBzdGF0ZS55ZWFyLFxuICAgICAgdGl0bGU6ICdUcmFkaXRpb25hbGlzdCAmIFJ1cmFsIFByb3Rlc3RzJyxcbiAgICAgIGJhZGdlOiAnMTg4NiBcdTIwMjIgU09DSUFMIERJU1JVUFRJT04nLFxuICAgICAgaXNDcmlzaXM6IHRydWUsXG4gICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgJ1JhcGlkIGluZHVzdHJpYWxpemF0aW9uLCBsYW5kIHRheGVzLCBhbmQgV2VzdGVybiBjdXN0b21zIGhhdmUgc3RpcnJlZCBwcm90ZXN0cyBpbiBydXJhbCBwcmVmZWN0dXJlcy4gSG93IHdpbGwgeW91ciBwbGFubmluZyBidXJlYXUgcmVzcG9uZD8nLFxuICAgICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAgICdKYXBhblx1MjAxOXMgcmFwaWQgdHJhbnNmb3JtYXRpb24gY2F1c2VkIHJlYWwgaGFyZHNoaXAgZm9yIGZhcm1lcnMgYW5kIGZvcm1lciBzYW11cmFpLCBsZWFkaW5nIHRvIHRoZSBTYXRzdW1hIFJlYmVsbGlvbiAoMTg3NykgYW5kIEZyZWVkb20gYW5kIFBlb3BsZVx1MjAxOXMgUmlnaHRzIGRlYmF0ZXMuJyxcbiAgICAgIGNob2ljZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncnVyYWxfcmVsaWVmJyxcbiAgICAgICAgICBsYWJlbDogJ0Z1bmQgUnVyYWwgR3JhaW4gUmVsaWVmICYgTG9jYWwgQ291bmNpbHMnLFxuICAgICAgICAgIHN1bW1hcnk6ICdDb3N0cyBcdTAwQTUyME0gXHUyMDIyIFVucmVzdCAtMTYlLCBGb29kIFN0YWJpbGl0eSArMTAlJyxcbiAgICAgICAgICBlZmZlY3RUZXh0OiAnUmVsaWVmIGNhbG1lZCBwcm92aW5jZXMhIFVucmVzdCAtMTYlLCBGb29kICsxMCUuJyxcbiAgICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICAgIHMudHJlYXN1cnkgLT0gMjA7XG4gICAgICAgICAgICBzLnVucmVzdCA9IE1hdGgubWF4KDAsIHMudW5yZXN0IC0gMTYpO1xuICAgICAgICAgICAgcy5mb29kU3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCBzLmZvb2RTdGFiaWxpdHkgKyAxMCk7XG4gICAgICAgICAgICByZXR1cm4gJ0dyYWluIHJlbGllZiBhbmQgbG9jYWwgYXNzZW1ibGllcyByZXN0b3JlZCBjYWxtIGFjcm9zcyB0aGUgcHJlZmVjdHVyZXMgKC0xNiUgVW5yZXN0KS4nO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3B1c2hfdGhyb3VnaCcsXG4gICAgICAgICAgbGFiZWw6ICdNYWludGFpbiBGdWxsIEluZHVzdHJpYWwgUGFjZScsXG4gICAgICAgICAgc3VtbWFyeTogJ05vIGNvc3QgXHUyMDIyICsxMiUgVW5yZXN0LCArNiUgUmFpbCAmIEluZHVzdHJ5JyxcbiAgICAgICAgICBlZmZlY3RUZXh0OiAnSW5kdXN0cmlhbCBwYWNlIGhlbGQgKCs2JSBSYWlsKSwgYnV0IFVucmVzdCByb3NlICsxMiUuJyxcbiAgICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICAgIHMudW5yZXN0ID0gTWF0aC5taW4oMTAwLCBzLnVucmVzdCArIDEyKTtcbiAgICAgICAgICAgIHMucmFpbCA9IE1hdGgubWluKDEwMCwgcy5yYWlsICsgNik7XG4gICAgICAgICAgICByZXR1cm4gJ1Byb2plY3RzIHN0YXllZCBvbiBzY2hlZHVsZSwgYnV0IHJ1cmFsIHJlc2VudG1lbnQgcHVzaGVkIFVucmVzdCB1cCAoKzEyJSkuJztcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgLy8gVHVybiAxMiAoMTg5MCk6IEdsb2JhbCBTaWxrIEJvb20gJiBUcmVhdHkgUmV2aXNpb24gVGFsa3NcbiAgaWYgKHN0YXRlLnR1cm4gPT09IDEyKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiAnZXZ0X3RyZWF0eV90YWxrcycsXG4gICAgICB5ZWFyOiBzdGF0ZS55ZWFyLFxuICAgICAgdGl0bGU6ICdXb3JsZCBFeHBvc2l0aW9uICYgVHJlYXR5IFJldmlzaW9uJyxcbiAgICAgIGJhZGdlOiAnMTg5MCBcdTIwMjIgSU5EVVNUUklBTCBNSUxFU1RPTkUnLFxuICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICdKYXBhbmVzZSBzaWxrLCBzdGVhbSByYWlsd2F5cywgYW5kIGhpZ2ggbGl0ZXJhY3kgZHJhdyBpbnRlcm5hdGlvbmFsIGFjY2xhaW0hIFdlc3Rlcm4gZGlwbG9tYXRzIG9wZW4gdGFsa3MgdG8gcmV2aXNlIHRoZSB1bmVxdWFsIHRyZWF0aWVzLicsXG4gICAgICBoaXN0b3JpY2FsTm90ZTpcbiAgICAgICAgJ0J5IDE4OTQsIEJyaXRhaW4gc2lnbmVkIHRoZSBBbmdsby1KYXBhbmVzZSBUcmVhdHkgb2YgQ29tbWVyY2UgYW5kIE5hdmlnYXRpb25cdTIwMTR0aGUgZmlyc3QgbWFqb3Igc3RlcCByZXN0b3JpbmcgSmFwYW5cdTIwMTlzIGZ1bGwgdGFyaWZmIGFuZCBsZWdhbCBzb3ZlcmVpZ250eS4nLFxuICAgICAgY2hvaWNlczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdob3N0X3Nob3djYXNlJyxcbiAgICAgICAgICBsYWJlbDogJ1Nob3djYXNlIFNpbGsgJiBFbmdpbmVlcmluZyBCbHVlcHJpbnRzJyxcbiAgICAgICAgICBzdW1tYXJ5OiAnQ29zdHMgXHUwMEE1MTVNIFx1MjAyMiBTaWxrIHByaWNlcyBib29tICgrMjUlKSwgKzEwJSBTb3ZlcmVpZ250eScsXG4gICAgICAgICAgZWZmZWN0VGV4dDogJ0ludGVybmF0aW9uYWwgYWNjbGFpbSEgU2lsayBib29tICgrMjUlIHByaWNlcykgJiBTb3ZlcmVpZ250eSArMTAlLicsXG4gICAgICAgICAgYXBwbHk6IChzKSA9PiB7XG4gICAgICAgICAgICBzLnRyZWFzdXJ5IC09IDE1O1xuICAgICAgICAgICAgcy5zaWxrTWFya2V0TXVsdCA9IDEuMjU7XG4gICAgICAgICAgICBzLnNvdmVyZWlnbnR5ID0gTWF0aC5taW4oMTAwLCBzLnNvdmVyZWlnbnR5ICsgMTApO1xuICAgICAgICAgICAgcmV0dXJuICdZb3VyIGluZHVzdHJpYWwgcGF2aWxpb24gZGF6emxlZCBkZWxlZ2F0ZXMhIEV4cG9ydCBzaWxrIHByaWNlcyBzdXJnZWQgYW5kIFNvdmVyZWlnbnR5IGNsaW1iZWQgKzEwJS4nO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3BheV9kb3duX2RlYnQnLFxuICAgICAgICAgIGxhYmVsOiAnRGlyZWN0IEV4cG9ydCBXaW5kZmFsbCB0byBEZWJ0IFJlbGllZicsXG4gICAgICAgICAgc3VtbWFyeTogJ1JlZHVjZXMgTmF0aW9uYWwgRGVidCBieSBcdTAwQTUyNU0gXHUyMDIyICs1JSBTb3ZlcmVpZ250eScsXG4gICAgICAgICAgZWZmZWN0VGV4dDogJ0RlYnQgcmVkdWNlZCBieSBcdTAwQTUyNU0gYW5kIFNvdmVyZWlnbnR5ICs1JS4nLFxuICAgICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgICAgcy5kZWJ0ID0gTWF0aC5tYXgoMCwgcy5kZWJ0IC0gMjUpO1xuICAgICAgICAgICAgcy5zb3ZlcmVpZ250eSA9IE1hdGgubWluKDEwMCwgcy5zb3ZlcmVpZ250eSArIDUpO1xuICAgICAgICAgICAgcmV0dXJuICdGaXNjYWwgZGlzY2lwbGluZSBpbXByZXNzZWQgaW50ZXJuYXRpb25hbCBiYW5rcywgdHJpbW1pbmcgXHUwMEE1MjVNIG9mZiBOYXRpb25hbCBEZWJ0Lic7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfTtcbiAgfVxuXG4gIC8vIFR1cm4gMTQgKDE4OTQpOiBGaW5hbCBJbmR1c3RyaWFsIFB1c2hcbiAgaWYgKHN0YXRlLnR1cm4gPT09IDE0KSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiAnZXZ0X2ZpbmFsX3B1c2gnLFxuICAgICAgeWVhcjogc3RhdGUueWVhcixcbiAgICAgIHRpdGxlOiAnRXZlIG9mIHRoZSAyMHRoIENlbnR1cnknLFxuICAgICAgYmFkZ2U6ICcxODk0IFx1MjAyMiBGSU5BTCBTUFJJTlQnLFxuICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICdPbmx5IHR3byB0dXJucyByZW1haW4gYmVmb3JlIDE4OTghIFlvdXIgcmFpbCBsaW5lcyBsaW5rIG1ham9yIHBvcnRzIGFuZCB1bml2ZXJzYWwgc2Nob29scyBoYXZlIGdyYWR1YXRlZCBhIG5ldyBnZW5lcmF0aW9uIG9mIGVuZ2luZWVycy4nLFxuICAgICAgaGlzdG9yaWNhbE5vdGU6XG4gICAgICAgICdXaXRoaW4gYSBzaW5nbGUgMzAteWVhciBnZW5lcmF0aW9uLCBKYXBhbiB0cmFuc2Zvcm1lZCBmcm9tIGFuIGlzb2xhdGVkIGZldWRhbCBzb2NpZXR5IGludG8gQXNpYVx1MjAxOXMgZmlyc3QgaW5kdXN0cmlhbGl6ZWQgbmF0aW9uLicsXG4gICAgICBjaG9pY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ25hdGlvbmFsX3JhaWxfbGluaycsXG4gICAgICAgICAgbGFiZWw6ICdDb21wbGV0ZSB0aGUgVHJ1bmsgUmFpbCAmIFNoaXB5YXJkIExpbmUnLFxuICAgICAgICAgIHN1bW1hcnk6ICdDb3N0cyBcdTAwQTUxNk0gXHUyMDIyICs4JSBSYWlsLCArOCUgU2hpcHlhcmRzLCArNiUgU292ZXJlaWdudHknLFxuICAgICAgICAgIGVmZmVjdFRleHQ6ICdUcnVuayBsaW5lIGNvbXBsZXRlZCEgUmFpbCArOCUsIFNoaXB5YXJkcyArOCUsIFNvdmVyZWlnbnR5ICs2JS4nLFxuICAgICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgICAgcy50cmVhc3VyeSAtPSAxNjtcbiAgICAgICAgICAgIHMucmFpbCA9IE1hdGgubWluKDEwMCwgcy5yYWlsICsgOCk7XG4gICAgICAgICAgICBzLnNoaXB5YXJkcyA9IE1hdGgubWluKDEwMCwgcy5zaGlweWFyZHMgKyA4KTtcbiAgICAgICAgICAgIHMuc292ZXJlaWdudHkgPSBNYXRoLm1pbigxMDAsIHMuc292ZXJlaWdudHkgKyA2KTtcbiAgICAgICAgICAgIHJldHVybiAnVGhlIHRydW5rIHJhaWx3YXkgYW5kIGlyb25jbGFkIHNoaXB5YXJkcyBzdGFuZCByZWFkeSBmb3IgdGhlIG5ldyBjZW50dXJ5ISc7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnY2l2aWNfc3RhYmlsaXR5JyxcbiAgICAgICAgICBsYWJlbDogJ0ludmVzdCBpbiBDaXZpYyBIYXJtb255ICYgRGVidCBSZWR1Y3Rpb24nLFxuICAgICAgICAgIHN1bW1hcnk6ICdVbnJlc3QgLTEwJSwgRGVidCAtXHUwMEE1MTVNLCBGb29kICs4JScsXG4gICAgICAgICAgZWZmZWN0VGV4dDogJ0NpdmljIGhhcm1vbnkgc3RyZW5ndGhlbmVkISBVbnJlc3QgLTEwJSwgRGVidCAtXHUwMEE1MTVNLicsXG4gICAgICAgICAgYXBwbHk6IChzKSA9PiB7XG4gICAgICAgICAgICBzLnVucmVzdCA9IE1hdGgubWF4KDAsIHMudW5yZXN0IC0gMTApO1xuICAgICAgICAgICAgcy5kZWJ0ID0gTWF0aC5tYXgoMCwgcy5kZWJ0IC0gMTUpO1xuICAgICAgICAgICAgcy5mb29kU3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCBzLmZvb2RTdGFiaWxpdHkgKyA4KTtcbiAgICAgICAgICAgIHJldHVybiAnQnJvYWQgcHJvc3Blcml0eSBhbmQgbG93ZXIgZGVidCBzZXQgYSBzdGFibGUgZm91bmRhdGlvbiBmb3IgMTg5OC4nO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH07XG4gIH1cblxuICByZXR1cm4gbnVsbDtcbn1cbiIsICJpbXBvcnQgeyBnZXRTY2hlZHVsZWRPckR5bmFtaWNFdmVudCB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBCdWRnZXRBbGxvY2F0aW9uLCBCdWRnZXRLZXksIEdhbWVTdGF0ZSwgTGVkZ2VyQnJlYWtkb3duLCBUdXJuRGVsdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1BWF9UVVJOUyA9IDE1OyAvLyAxODY4IHRvIDE4OTggKDIgeWVhcnMgcGVyIHR1cm4pXG5leHBvcnQgY29uc3QgU1RBUlRfWUVBUiA9IDE4Njg7XG5leHBvcnQgY29uc3QgRU1FUkdFTkNZX0JPTkRfQU1PVU5UID0gNDA7XG5leHBvcnQgY29uc3QgRkFSTV9TVUJTSURZX0NPU1QgPSAxNTtcbmV4cG9ydCBjb25zdCBGRVVEQUxfU1RJUEVORF9DT1NUID0gMTg7XG5leHBvcnQgY29uc3QgREVCVF9JTlRFUkVTVF9SQVRFID0gMC4xO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFN0YXRlKHdpdGhUdXRvcmlhbCA9IHRydWUpOiBHYW1lU3RhdGUge1xuICBjb25zdCBpbml0aWFsSGlzdG9yeSA9IFtcbiAgICB7XG4gICAgICB5ZWFyOiBTVEFSVF9ZRUFSLFxuICAgICAgdHVybjogMSxcbiAgICAgIGdkcEluZGV4OiAxMDAsXG4gICAgICBzaWxrRXhwb3J0UmV2OiAxNCxcbiAgICAgIHNvdmVyZWlnbnR5OiA1MixcbiAgICAgIHVucmVzdDogMjQsXG4gICAgICBsaXRlcmFjeTogMjIsXG4gICAgfSxcbiAgXTtcblxuICByZXR1cm4ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICB0dXJuOiAxLFxuICAgIG1heFR1cm5zOiBNQVhfVFVSTlMsXG4gICAgeWVhcjogU1RBUlRfWUVBUixcbiAgICB0cmVhc3VyeTogODAsXG4gICAgZGVidDogMCxcbiAgICBsaXRlcmFjeTogMjIsXG4gICAgcmFpbDogOCxcbiAgICBzaGlweWFyZHM6IDEwLFxuICAgIHNpbGtRdWFsaXR5OiAyMCxcbiAgICBmb29kU3RhYmlsaXR5OiA2NSxcbiAgICB1bnJlc3Q6IDI0LFxuICAgIHNvdmVyZWlnbnR5OiA1MixcbiAgICBnZHBJbmRleDogMTAwLFxuICAgIHNpbGtNYXJrZXRNdWx0OiAxLjAsXG4gICAgc3RpcGVuZHNBYm9saXNoZWQ6IGZhbHNlLFxuICAgIGFjYWRlbWllc1VubG9ja2VkOiBmYWxzZSxcbiAgICBndW5ib2F0UHJlc3N1cmU6IDEsXG4gICAgYWxsb2NhdGlvbjoge1xuICAgICAgbGl0ZXJhY3k6IDE1LFxuICAgICAgcmFpbDogMTUsXG4gICAgICBzaGlweWFyZHM6IDEwLFxuICAgICAgc2lsazogMTUsXG4gICAgfSxcbiAgICBwb2xpY2llczoge1xuICAgICAgZW1lcmdlbmN5Qm9uZDogZmFsc2UsXG4gICAgICByZWZvcm1Db21wcm9taXNlOiBmYWxzZSxcbiAgICAgIGZhcm1TdWJzaWR5OiBmYWxzZSxcbiAgICAgIGNlbnRyYWxpemVkQWNhZGVtaWVzOiBmYWxzZSxcbiAgICB9LFxuICAgIHNlZW5Db25jZXB0czoge30sXG4gICAgaGlzdG9yeTogaW5pdGlhbEhpc3RvcnksXG4gICAgbGFzdFR1cm5TdW1tYXJ5OiAnV2VsY29tZSB0byAxODY4LiBBbGxvY2F0ZSB5b3VyIGluaXRpYWwgc3RhdGUgcmV2ZW51ZSB0byBsYXVuY2ggSmFwYW5cdTIwMTlzIG1vZGVybml6YXRpb24uJyxcbiAgICBsYXN0RGVsdGFzOiBbXSxcbiAgICBhY3RpdmVFdmVudDogbnVsbCxcbiAgICB2aWN0b3J5OiBmYWxzZSxcbiAgICBlbmRSZWFzb246ICcnLFxuICAgIHNjb3JlOiAwLFxuICAgIGdyYWRlOiAnQicsXG4gICAgdHV0b3JpYWxTdGVwOiB3aXRoVHV0b3JpYWwgPyAwIDogLTEsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFtcCh2YWw6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2YWwpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRvdGFsQnVkZ2V0U3BlbmQoYWxsb2M6IEJ1ZGdldEFsbG9jYXRpb24pOiBudW1iZXIge1xuICByZXR1cm4gYWxsb2MubGl0ZXJhY3kgKyBhbGxvYy5yYWlsICsgYWxsb2Muc2hpcHlhcmRzICsgYWxsb2Muc2lsaztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVQcm9qZWN0ZWRMZWRnZXIoc3RhdGU6IEdhbWVTdGF0ZSk6IExlZGdlckJyZWFrZG93biB7XG4gIC8vIExhbmQgVGF4IGRlcGVuZHMgb24gRm9vZCBTdGFiaWxpdHkgKyBSYWlsIFRheCBDb2xsZWN0aW9uIGVmZmljaWVuY3lcbiAgY29uc3QgbGFuZFRheCA9IE1hdGgucm91bmQoMjQgKyBzdGF0ZS5mb29kU3RhYmlsaXR5ICogMC4yNCArIHN0YXRlLnJhaWwgKiAwLjE0KTtcbiAgLy8gU2lsayBFeHBvcnQgUmV2ZW51ZSBkZXBlbmRzIG9uIFNpbGsgUXVhbGl0eSAqIEdsb2JhbCBNYXJrZXQgTXVsdGlwbGllciArIExpdGVyYWN5IGJvbnVzXG4gIGNvbnN0IHNpbGtFeHBvcnRSZXYgPSBNYXRoLnJvdW5kKFxuICAgICgxMCArIHN0YXRlLnNpbGtRdWFsaXR5ICogMC40NCArIHN0YXRlLmxpdGVyYWN5ICogMC4wOCkgKiBzdGF0ZS5zaWxrTWFya2V0TXVsdFxuICApO1xuICAvLyBSYWlsICYgSW5kdXN0cmlhbCBUcmFkZSBEdXRpZXMgc2NhbGUgd2l0aCBSYWlsLCBTaGlweWFyZHMsIGFuZCBMaXRlcmFjeVxuICBjb25zdCByYWlsVHJhZGVSZXYgPSBNYXRoLnJvdW5kKDYgKyBzdGF0ZS5yYWlsICogMC4yOCArIHN0YXRlLnNoaXB5YXJkcyAqIDAuMTggKyBzdGF0ZS5saXRlcmFjeSAqIDAuMSk7XG4gIGNvbnN0IGJvbmRQcm9jZWVkcyA9IHN0YXRlLnBvbGljaWVzLmVtZXJnZW5jeUJvbmQgPyBFTUVSR0VOQ1lfQk9ORF9BTU9VTlQgOiAwO1xuXG4gIGNvbnN0IHRvdGFsSW5jb21lID0gbGFuZFRheCArIHNpbGtFeHBvcnRSZXYgKyByYWlsVHJhZGVSZXYgKyBib25kUHJvY2VlZHM7XG5cbiAgY29uc3QgYnVkZ2V0U3BlbmQgPSBnZXRUb3RhbEJ1ZGdldFNwZW5kKHN0YXRlLmFsbG9jYXRpb24pO1xuICBjb25zdCBzdWJzaWR5Q29zdCA9IHN0YXRlLnBvbGljaWVzLmZhcm1TdWJzaWR5ID8gRkFSTV9TVUJTSURZX0NPU1QgOiAwO1xuICBjb25zdCBwcm9qZWN0ZWREZWJ0ID0gc3RhdGUuZGVidCArIChzdGF0ZS5wb2xpY2llcy5lbWVyZ2VuY3lCb25kID8gRU1FUkdFTkNZX0JPTkRfQU1PVU5UIDogMCk7XG4gIGNvbnN0IGRlYnRJbnRlcmVzdCA9IE1hdGgucm91bmQocHJvamVjdGVkRGVidCAqIERFQlRfSU5URVJFU1RfUkFURSk7XG4gIGNvbnN0IGZldWRhbFN0aXBlbmRzID0gc3RhdGUuc3RpcGVuZHNBYm9saXNoZWQgPyAwIDogRkVVREFMX1NUSVBFTkRfQ09TVDtcblxuICBjb25zdCB0b3RhbEV4cGVuc2VzID0gYnVkZ2V0U3BlbmQgKyBzdWJzaWR5Q29zdCArIGRlYnRJbnRlcmVzdCArIGZldWRhbFN0aXBlbmRzO1xuICBjb25zdCBuZXRDaGFuZ2UgPSB0b3RhbEluY29tZSAtIHRvdGFsRXhwZW5zZXM7XG5cbiAgcmV0dXJuIHtcbiAgICBsYW5kVGF4LFxuICAgIHNpbGtFeHBvcnRSZXYsXG4gICAgcmFpbFRyYWRlUmV2LFxuICAgIGJvbmRQcm9jZWVkcyxcbiAgICB0b3RhbEluY29tZSxcbiAgICBidWRnZXRTcGVuZCxcbiAgICBzdWJzaWR5Q29zdCxcbiAgICBkZWJ0SW50ZXJlc3QsXG4gICAgZmV1ZGFsU3RpcGVuZHMsXG4gICAgdG90YWxFeHBlbnNlcyxcbiAgICBuZXRDaGFuZ2UsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRCdWRnZXRBbGxvY2F0aW9uKHN0YXRlOiBHYW1lU3RhdGUsIGtleTogQnVkZ2V0S2V5LCBhbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IGNsYW1wKE1hdGgucm91bmQoYW1vdW50IC8gNSkgKiA1LCAwLCA2MCk7XG4gIHN0YXRlLmFsbG9jYXRpb25ba2V5XSA9IGNsZWFuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZU1vZGVybml6YXRpb25TY29yZShzdGF0ZTogR2FtZVN0YXRlKTogbnVtYmVyIHtcbiAgY29uc3QgaW5mcmFBdmcgPSAoc3RhdGUubGl0ZXJhY3kgKyBzdGF0ZS5yYWlsICsgc3RhdGUuc2hpcHlhcmRzICsgc3RhdGUuc2lsa1F1YWxpdHkpIC8gNDtcbiAgY29uc3Qgc3RhYmlsaXR5Qm9udXMgPSAoc3RhdGUuZm9vZFN0YWJpbGl0eSAqIDAuMzUgKyAoMTAwIC0gc3RhdGUudW5yZXN0KSAqIDAuNDUpO1xuICBjb25zdCBzb3ZCb251cyA9IHN0YXRlLnNvdmVyZWlnbnR5ICogMy4yO1xuICBjb25zdCBnZHBCb251cyA9IHN0YXRlLmdkcEluZGV4ICogMS4xO1xuICBjb25zdCBkZWJ0UGVuYWx0eSA9IHN0YXRlLmRlYnQgKiAxLjQ7XG4gIHJldHVybiBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKGluZnJhQXZnICogMy41ICsgc3RhYmlsaXR5Qm9udXMgKyBzb3ZCb251cyArIGdkcEJvbnVzIC0gZGVidFBlbmFsdHkpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVHcmFkZShzdGF0ZTogR2FtZVN0YXRlKTogc3RyaW5nIHtcbiAgaWYgKCFzdGF0ZS52aWN0b3J5KSByZXR1cm4gJ0YnO1xuICBpZiAoc3RhdGUuc2NvcmUgPj0gODYwICYmIHN0YXRlLnNvdmVyZWlnbnR5ID49IDg1ICYmIHN0YXRlLnVucmVzdCA8PSA0NSkgcmV0dXJuICdTJztcbiAgaWYgKHN0YXRlLnNjb3JlID49IDc0MCAmJiBzdGF0ZS5zb3ZlcmVpZ250eSA+PSA3NSkgcmV0dXJuICdBJztcbiAgaWYgKHN0YXRlLnNjb3JlID49IDYxMCkgcmV0dXJuICdCJztcbiAgcmV0dXJuICdDJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFkdmFuY2VUdXJuKHN0YXRlOiBHYW1lU3RhdGUpOiB7XG4gIGxlZGdlcjogTGVkZ2VyQnJlYWtkb3duO1xuICBkZWx0YXM6IFR1cm5EZWx0YVtdO1xuICB0cmlnZ2VyZWRFdmVudDogYm9vbGVhbjtcbn0ge1xuICBjb25zdCBsZWRnZXIgPSBjb21wdXRlUHJvamVjdGVkTGVkZ2VyKHN0YXRlKTtcbiAgY29uc3QgZGVsdGFzOiBUdXJuRGVsdGFbXSA9IFtdO1xuXG4gIC8vIDEuIEFwcGx5IERlYnQgJiBUcmVhc3VyeVxuICBpZiAoc3RhdGUucG9saWNpZXMuZW1lcmdlbmN5Qm9uZCkge1xuICAgIHN0YXRlLmRlYnQgKz0gRU1FUkdFTkNZX0JPTkRfQU1PVU5UO1xuICAgIGRlbHRhcy5wdXNoKHsgbGFiZWw6IGBCb25kcyArXHUwMEE1JHtFTUVSR0VOQ1lfQk9ORF9BTU9VTlR9TWAsIHBvc2l0aXZlOiB0cnVlIH0pO1xuICB9XG4gIHN0YXRlLnRyZWFzdXJ5ICs9IGxlZGdlci5uZXRDaGFuZ2U7XG5cbiAgLy8gQXV0b21hdGljIG1vZGVzdCBkZWJ0IHJlcGF5bWVudCBpZiB0cmVhc3VyeSBpcyB2ZXJ5IGhlYWx0aHkgYW5kIHBsYXllciBpc24ndCBpc3N1aW5nIGJvbmRzXG4gIGlmICghc3RhdGUucG9saWNpZXMuZW1lcmdlbmN5Qm9uZCAmJiBzdGF0ZS5kZWJ0ID4gMCAmJiBzdGF0ZS50cmVhc3VyeSA+PSA5NSkge1xuICAgIGNvbnN0IHJlcGF5ID0gTWF0aC5taW4oc3RhdGUuZGVidCwgMTUpO1xuICAgIHN0YXRlLmRlYnQgLT0gcmVwYXk7XG4gICAgc3RhdGUudHJlYXN1cnkgLT0gcmVwYXk7XG4gICAgZGVsdGFzLnB1c2goeyBsYWJlbDogYERlYnQgUGFpZCAtXHUwMEE1JHtyZXBheX1NYCwgcG9zaXRpdmU6IHRydWUgfSk7XG4gIH1cblxuICAvLyAyLiBQYWNlICYgQWNhZGVteSBNdWx0aXBsaWVyc1xuICBjb25zdCBwYWNlTXVsdCA9IHN0YXRlLnBvbGljaWVzLnJlZm9ybUNvbXByb21pc2UgPyAwLjc1IDogMS4wO1xuICBjb25zdCBhY2FkZW15TXVsdCA9IHN0YXRlLnBvbGljaWVzLmNlbnRyYWxpemVkQWNhZGVtaWVzID8gMS4zNSA6IDEuMDtcbiAgY29uc3QgbGl0ZXJhY3lTeW5lcmd5ID0gMSArIHN0YXRlLmxpdGVyYWN5IC8gMjIwO1xuXG4gIC8vIDMuIEFwcGx5IDQgUGlsbGFyIEdhaW5zXG4gIGNvbnN0IGxpdEdhaW4gPSBNYXRoLnJvdW5kKChzdGF0ZS5hbGxvY2F0aW9uLmxpdGVyYWN5ICogMC40MikgKiBhY2FkZW15TXVsdCAqIHBhY2VNdWx0KTtcbiAgY29uc3QgcmFpbEdhaW4gPSBNYXRoLnJvdW5kKChzdGF0ZS5hbGxvY2F0aW9uLnJhaWwgKiAwLjM4KSAqIGxpdGVyYWN5U3luZXJneSAqIHBhY2VNdWx0KTtcbiAgY29uc3Qgc2hpcEdhaW4gPSBNYXRoLnJvdW5kKChzdGF0ZS5hbGxvY2F0aW9uLnNoaXB5YXJkcyAqIDAuMzYpICogbGl0ZXJhY3lTeW5lcmd5ICogYWNhZGVteU11bHQgKiBwYWNlTXVsdCk7XG4gIGNvbnN0IHNpbGtHYWluID0gTWF0aC5yb3VuZCgoc3RhdGUuYWxsb2NhdGlvbi5zaWxrICogMC40MCkgKiBsaXRlcmFjeVN5bmVyZ3kgKiBwYWNlTXVsdCk7XG5cbiAgc3RhdGUubGl0ZXJhY3kgPSBjbGFtcChzdGF0ZS5saXRlcmFjeSArIGxpdEdhaW4sIDAsIDEwMCk7XG4gIHN0YXRlLnJhaWwgPSBjbGFtcChzdGF0ZS5yYWlsICsgcmFpbEdhaW4sIDAsIDEwMCk7XG4gIHN0YXRlLnNoaXB5YXJkcyA9IGNsYW1wKHN0YXRlLnNoaXB5YXJkcyArIHNoaXBHYWluLCAwLCAxMDApO1xuICBzdGF0ZS5zaWxrUXVhbGl0eSA9IGNsYW1wKHN0YXRlLnNpbGtRdWFsaXR5ICsgc2lsa0dhaW4sIDAsIDEwMCk7XG5cbiAgaWYgKGxpdEdhaW4gPiAwKSBkZWx0YXMucHVzaCh7IGxhYmVsOiBgTGl0ZXJhY3kgKyR7bGl0R2Fpbn0lYCwgcG9zaXRpdmU6IHRydWUgfSk7XG4gIGlmIChyYWlsR2FpbiA+IDApIGRlbHRhcy5wdXNoKHsgbGFiZWw6IGBSYWlsICske3JhaWxHYWlufSVgLCBwb3NpdGl2ZTogdHJ1ZSB9KTtcbiAgaWYgKHNoaXBHYWluID4gMCkgZGVsdGFzLnB1c2goeyBsYWJlbDogYFNoaXB5YXJkcyArJHtzaGlwR2Fpbn0lYCwgcG9zaXRpdmU6IHRydWUgfSk7XG4gIGlmIChzaWxrR2FpbiA+IDApIGRlbHRhcy5wdXNoKHsgbGFiZWw6IGBTaWxrICske3NpbGtHYWlufSVgLCBwb3NpdGl2ZTogdHJ1ZSB9KTtcblxuICAvLyA0LiBGb29kIFN0YWJpbGl0eSAmIFVucmVzdCBEeW5hbWljc1xuICBsZXQgZm9vZERlbHRhID0gLTQ7IC8vIHVyYmFuaXppbmcgbGFib3IgZ2VudGx5IHByZXNzdXJlcyBydXJhbCBmYXJtcyB1bmxlc3Mgc3Vic2lkaXplZFxuICBpZiAoc3RhdGUucG9saWNpZXMuZmFybVN1YnNpZHkpIHtcbiAgICBmb29kRGVsdGEgKz0gMTQ7XG4gICAgZGVsdGFzLnB1c2goeyBsYWJlbDogJ0Zhcm0gQWlkICsxMCUgRm9vZCcsIHBvc2l0aXZlOiB0cnVlIH0pO1xuICB9XG4gIGlmIChzdGF0ZS5yYWlsID49IDQwKSBmb29kRGVsdGEgKz0gMjsgLy8gcmFpbCBkaXN0cmlidXRlcyBncmFpbiBmYXN0ZXJcbiAgc3RhdGUuZm9vZFN0YWJpbGl0eSA9IGNsYW1wKHN0YXRlLmZvb2RTdGFiaWxpdHkgKyBmb29kRGVsdGEsIDAsIDEwMCk7XG5cbiAgLy8gUmFwaWQgbW9kZXJuaXphdGlvbiBjYXVzZXMgY3VsdHVyYWwvc29jaWFsIGRpc3J1cHRpb25cbiAgY29uc3QgdG90YWxTcGVlZCA9IGxpdEdhaW4gKyByYWlsR2FpbiArIHNoaXBHYWluICsgc2lsa0dhaW47XG4gIGxldCB1bnJlc3REZWx0YSA9IE1hdGgucm91bmQodG90YWxTcGVlZCAqIDAuMjIpO1xuICBpZiAoc3RhdGUucG9saWNpZXMuY2VudHJhbGl6ZWRBY2FkZW1pZXMpIHVucmVzdERlbHRhICs9IDU7XG4gIGlmIChzdGF0ZS5mb29kU3RhYmlsaXR5IDwgNDUpIHVucmVzdERlbHRhICs9IDk7XG4gIGVsc2UgaWYgKHN0YXRlLmZvb2RTdGFiaWxpdHkgPj0gNzApIHVucmVzdERlbHRhIC09IDQ7XG5cbiAgaWYgKHN0YXRlLnBvbGljaWVzLmZhcm1TdWJzaWR5KSB1bnJlc3REZWx0YSAtPSA2O1xuICBpZiAoc3RhdGUucG9saWNpZXMucmVmb3JtQ29tcHJvbWlzZSkge1xuICAgIHVucmVzdERlbHRhIC09IDE0O1xuICAgIGRlbHRhcy5wdXNoKHsgbGFiZWw6ICdDb21wcm9taXNlIC0xNCUgVW5yZXN0JywgcG9zaXRpdmU6IHRydWUgfSk7XG4gIH1cblxuICBzdGF0ZS51bnJlc3QgPSBjbGFtcChzdGF0ZS51bnJlc3QgKyB1bnJlc3REZWx0YSwgMCwgMTAwKTtcbiAgaWYgKHVucmVzdERlbHRhID4gNCkge1xuICAgIGRlbHRhcy5wdXNoKHsgbGFiZWw6IGBVbnJlc3QgKyR7dW5yZXN0RGVsdGF9JWAsIHBvc2l0aXZlOiBmYWxzZSB9KTtcbiAgfVxuXG4gIC8vIDUuIFNvdmVyZWlnbnR5ICYgR0RQIEluZGV4XG4gIGxldCBzb3ZEZWx0YSA9IE1hdGgucm91bmQoKHNoaXBHYWluICogMC4zNCArIGxpdEdhaW4gKiAwLjIyICsgcmFpbEdhaW4gKiAwLjE2KSAqIHBhY2VNdWx0KTtcbiAgaWYgKHN0YXRlLmRlYnQgPj0gMTIwKSBzb3ZEZWx0YSAtPSA0O1xuICBpZiAoc3RhdGUuZ3VuYm9hdFByZXNzdXJlID4gMCkge1xuICAgIHNvdkRlbHRhIC09IDI7XG4gICAgc3RhdGUuZ3VuYm9hdFByZXNzdXJlID0gTWF0aC5tYXgoMCwgc3RhdGUuZ3VuYm9hdFByZXNzdXJlIC0gMSk7XG4gIH1cbiAgaWYgKHN0YXRlLnVucmVzdCA+PSA3NSkgc292RGVsdGEgLT0gNDtcbiAgc3RhdGUuc292ZXJlaWdudHkgPSBjbGFtcChzdGF0ZS5zb3ZlcmVpZ250eSArIHNvdkRlbHRhLCAwLCAxMDApO1xuXG4gIGlmIChzb3ZEZWx0YSAhPT0gMCkge1xuICAgIGRlbHRhcy5wdXNoKHtcbiAgICAgIGxhYmVsOiBgU292ZXJlaWdudHkgJHtzb3ZEZWx0YSA+IDAgPyAnKycgOiAnJ30ke3NvdkRlbHRhfSVgLFxuICAgICAgcG9zaXRpdmU6IHNvdkRlbHRhID4gMCxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEdEUCBJbmRleCByZWZsZWN0cyByZWFsIGluZHVzdHJpYWwgKyBlZHVjYXRpb25hbCArIGV4cG9ydCBvdXRwdXRcbiAgY29uc3QgdGFyZ2V0R2RwID0gTWF0aC5yb3VuZChcbiAgICA5MCArXG4gICAgICBzdGF0ZS5saXRlcmFjeSAqIDEuMTUgK1xuICAgICAgc3RhdGUucmFpbCAqIDEuMjUgK1xuICAgICAgc3RhdGUuc2hpcHlhcmRzICogMS4yICtcbiAgICAgIHN0YXRlLnNpbGtRdWFsaXR5ICogMS4wNSArXG4gICAgICBzdGF0ZS5mb29kU3RhYmlsaXR5ICogMC4zNVxuICApO1xuICBzdGF0ZS5nZHBJbmRleCA9IE1hdGgubWF4KDgwLCBNYXRoLnJvdW5kKHN0YXRlLmdkcEluZGV4ICogMC4zNSArIHRhcmdldEdkcCAqIDAuNjUpKTtcblxuICAvLyBNZWFuLXJldmVydCBnbG9iYWwgc2lsayBtYXJrZXQgbXVsdGlwbGllciBnZW50bHkgYmFjayB0b3dhcmQgMS4wXG4gIGlmIChzdGF0ZS5zaWxrTWFya2V0TXVsdCA8IDEuMCkge1xuICAgIHN0YXRlLnNpbGtNYXJrZXRNdWx0ID0gTWF0aC5taW4oMS4wLCArKHN0YXRlLnNpbGtNYXJrZXRNdWx0ICsgMC4xMikudG9GaXhlZCgyKSk7XG4gIH0gZWxzZSBpZiAoc3RhdGUuc2lsa01hcmtldE11bHQgPiAxLjApIHtcbiAgICBzdGF0ZS5zaWxrTWFya2V0TXVsdCA9IE1hdGgubWF4KDEuMCwgKyhzdGF0ZS5zaWxrTWFya2V0TXVsdCAtIDAuMSkudG9GaXhlZCgyKSk7XG4gIH1cblxuICAvLyBSZXNldCBzaW5nbGUtdHVybiBwb2xpY2llcyAoRW1lcmdlbmN5IEJvbmQgJiBSZWZvcm0gQ29tcHJvbWlzZSBhcmUgZW5hY3RlZCBwZXIgdHVybjsgRmFybSBTdWJzaWR5ICYgQWNhZGVtaWVzIHN0YXkgdG9nZ2xlZCEpXG4gIHN0YXRlLnBvbGljaWVzLmVtZXJnZW5jeUJvbmQgPSBmYWxzZTtcbiAgc3RhdGUucG9saWNpZXMucmVmb3JtQ29tcHJvbWlzZSA9IGZhbHNlO1xuXG4gIC8vIEFkdmFuY2UgY2xvY2tcbiAgc3RhdGUudHVybiArPSAxO1xuICBzdGF0ZS55ZWFyID0gU1RBUlRfWUVBUiArIChzdGF0ZS50dXJuIC0gMSkgKiAyO1xuICBzdGF0ZS5zY29yZSA9IGNvbXB1dGVNb2Rlcm5pemF0aW9uU2NvcmUoc3RhdGUpO1xuXG4gIHN0YXRlLmhpc3RvcnkucHVzaCh7XG4gICAgeWVhcjogc3RhdGUueWVhcixcbiAgICB0dXJuOiBzdGF0ZS50dXJuLFxuICAgIGdkcEluZGV4OiBzdGF0ZS5nZHBJbmRleCxcbiAgICBzaWxrRXhwb3J0UmV2OiBsZWRnZXIuc2lsa0V4cG9ydFJldixcbiAgICBzb3ZlcmVpZ250eTogc3RhdGUuc292ZXJlaWdudHksXG4gICAgdW5yZXN0OiBzdGF0ZS51bnJlc3QsXG4gICAgbGl0ZXJhY3k6IHN0YXRlLmxpdGVyYWN5LFxuICB9KTtcblxuICBzdGF0ZS5sYXN0RGVsdGFzID0gZGVsdGFzO1xuICBzdGF0ZS5sYXN0VHVyblN1bW1hcnkgPSBgWWVhciAke3N0YXRlLnllYXJ9OiBOZXQgVHJlYXN1cnkgJHtsZWRnZXIubmV0Q2hhbmdlID49IDAgPyAnKycgOiAnJ31cdTAwQTUke2xlZGdlci5uZXRDaGFuZ2V9TSBcdTIwMjIgR0RQICR7c3RhdGUuZ2RwSW5kZXh9IFx1MjAyMiBTb3ZlcmVpZ250eSAke3N0YXRlLnNvdmVyZWlnbnR5fSUuYDtcblxuICAvLyA2LiBDaGVjayBFYXJseSBMb3NzIENvbmRpdGlvbnNcbiAgaWYgKHN0YXRlLnVucmVzdCA+PSAxMDApIHtcbiAgICBzdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHN0YXRlLnZpY3RvcnkgPSBmYWxzZTtcbiAgICBzdGF0ZS5ncmFkZSA9ICdGJztcbiAgICBzdGF0ZS5lbmRSZWFzb24gPVxuICAgICAgJ1NvY2lhbCBVbnJlc3QgcmVhY2hlZCAxMDAlLCB0cmlnZ2VyaW5nIGEgbmF0aW9ud2lkZSB1cHJpc2luZyB0aGF0IGhhbHRlZCBtb2Rlcm5pemF0aW9uLiBUcnkgdXNpbmcgUmVmb3JtIENvbXByb21pc2VzIGFuZCBGYXJtIFN1YnNpZGllcyB3aGVuIHVucmVzdCBjbGltYnMhJztcbiAgICByZXR1cm4geyBsZWRnZXIsIGRlbHRhcywgdHJpZ2dlcmVkRXZlbnQ6IGZhbHNlIH07XG4gIH1cblxuICBpZiAoc3RhdGUuc292ZXJlaWdudHkgPD0gMCkge1xuICAgIHN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgc3RhdGUudmljdG9yeSA9IGZhbHNlO1xuICAgIHN0YXRlLmdyYWRlID0gJ0YnO1xuICAgIHN0YXRlLmVuZFJlYXNvbiA9XG4gICAgICAnTmF0aW9uYWwgU292ZXJlaWdudHkgY29sbGFwc2VkIHVuZGVyIGZvcmVpZ24gZ3VuYm9hdCBwcmVzc3VyZSBhbmQgdW5lcXVhbCB0cmVhdGllcy4gSW52ZXN0IGVhcmxpZXIgaW4gU2hpcHlhcmRzLCBMaXRlcmFjeSwgYW5kIGtlZXAgZm9yZWlnbiBkZWJ0IG1hbmFnZWFibGUuJztcbiAgICByZXR1cm4geyBsZWRnZXIsIGRlbHRhcywgdHJpZ2dlcmVkRXZlbnQ6IGZhbHNlIH07XG4gIH1cblxuICBpZiAoc3RhdGUudHJlYXN1cnkgPCAtODAgfHwgc3RhdGUuZGVidCA+PSAyMjApIHtcbiAgICBzdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHN0YXRlLnZpY3RvcnkgPSBmYWxzZTtcbiAgICBzdGF0ZS5ncmFkZSA9ICdGJztcbiAgICBzdGF0ZS5lbmRSZWFzb24gPVxuICAgICAgJ1NvdmVyZWlnbiBEZWZhdWx0ISBVbmNoZWNrZWQgZGVmaWNpdHMgYW5kIGRlYnQgaW50ZXJlc3QgYWxsb3dlZCBmb3JlaWduIGNyZWRpdG9ycyB0byBzZWl6ZSBwb3J0IGN1c3RvbXMuIEJhbGFuY2UgU2lsayBFeHBvcnRzIGFuZCBUYXhlcyBhZ2FpbnN0IHNwZW5kaW5nLic7XG4gICAgcmV0dXJuIHsgbGVkZ2VyLCBkZWx0YXMsIHRyaWdnZXJlZEV2ZW50OiBmYWxzZSB9O1xuICB9XG5cbiAgLy8gNy4gQ2hlY2sgMTg5OCBDb21wbGV0aW9uIChBZnRlciBUdXJuIDE1IGNvbXBsZXRlcyAtPiB0dXJuIGJlY29tZXMgMTYgLyB5ZWFyIDE4OTgpXG4gIGlmIChzdGF0ZS50dXJuID4gc3RhdGUubWF4VHVybnMpIHtcbiAgICBzdGF0ZS55ZWFyID0gMTg5ODtcbiAgICBzdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHN0YXRlLnZpY3RvcnkgPSBzdGF0ZS5zb3ZlcmVpZ250eSA+PSA3MDtcbiAgICBzdGF0ZS5ncmFkZSA9IGNvbXB1dGVHcmFkZShzdGF0ZSk7XG4gICAgc3RhdGUuZW5kUmVhc29uID0gc3RhdGUudmljdG9yeVxuICAgICAgPyAnQ29uZ3JhdHVsYXRpb25zISBJbiBhIHNpbmdsZSAzMC15ZWFyIGdlbmVyYXRpb24gKDE4NjhcdTIwMTMxODk4KSwgSmFwYW4gaW5kdXN0cmlhbGl6ZWQsIGFjaGlldmVkIHVuaXZlcnNhbCBzY2hvb2xpbmcsIGFuZCBwcmVzZXJ2ZWQgZnVsbCBOYXRpb25hbCBTb3ZlcmVpZ250eSEnXG4gICAgICA6IGBZb3UgcmVhY2hlZCAxODk4LCBidXQgTmF0aW9uYWwgU292ZXJlaWdudHkgKCR7c3RhdGUuc292ZXJlaWdudHl9JSkgZmVsbCBzaG9ydCBvZiB0aGUgNzAlIHRocmVzaG9sZCBuZWVkZWQgdG8gZW5kIHVuZXF1YWwgZm9yZWlnbiB0cmVhdGllcy4gVHJ5IGludmVzdGluZyBtb3JlIGluIFNoaXB5YXJkcyBhbmQgTGl0ZXJhY3khYDtcbiAgICByZXR1cm4geyBsZWRnZXIsIGRlbHRhcywgdHJpZ2dlcmVkRXZlbnQ6IGZhbHNlIH07XG4gIH1cblxuICAvLyA4LiBDaGVjayBIaXN0b3JpY2FsIEV2ZW50IC8gVHJhZGUgU2hvY2tcbiAgY29uc3QgZXZ0ID0gZ2V0U2NoZWR1bGVkT3JEeW5hbWljRXZlbnQoc3RhdGUpO1xuICBpZiAoZXZ0KSB7XG4gICAgc3RhdGUuYWN0aXZlRXZlbnQgPSBldnQ7XG4gICAgcmV0dXJuIHsgbGVkZ2VyLCBkZWx0YXMsIHRyaWdnZXJlZEV2ZW50OiB0cnVlIH07XG4gIH1cblxuICByZXR1cm4geyBsZWRnZXIsIGRlbHRhcywgdHJpZ2dlcmVkRXZlbnQ6IGZhbHNlIH07XG59XG4iLCAiaW1wb3J0IHsgbWVpamlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ09OQ0VQVF9FWFBMQU5BVElPTlMsIEdMT1NTQVJZLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQge1xuICBjb21wdXRlUHJvamVjdGVkTGVkZ2VyLFxuICBFTUVSR0VOQ1lfQk9ORF9BTU9VTlQsXG4gIEZBUk1fU1VCU0lEWV9DT1NULFxuICBnZXRUb3RhbEJ1ZGdldFNwZW5kLFxuICBzZXRCdWRnZXRBbGxvY2F0aW9uLFxufSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgQnVkZ2V0S2V5LCBDb25jZXB0SWQsIEdhbWVTdGF0ZSwgSGlzdG9yaWNhbEV2ZW50LCBTYXZlZFByb2ZpbGUgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKHdpdGhUdXRvcmlhbDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25FbmFjdFR1cm46ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbiAgb25TdGF0ZUNoYW5nZWQ6ICgpID0+IHZvaWQ7XG59XG5cbmNvbnN0IEJVREdFVF9JVEVNUzogQXJyYXk8e1xuICBrZXk6IEJ1ZGdldEtleTtcbiAgdGl0bGU6IHN0cmluZztcbiAgZGVzYzogc3RyaW5nO1xuICBnbG9zc2FyeTogc3RyaW5nO1xufT4gPSBbXG4gIHtcbiAgICBrZXk6ICdsaXRlcmFjeScsXG4gICAgdGl0bGU6ICdVbml2ZXJzYWwgTGl0ZXJhY3kgJiBBY2FkZW1pZXMnLFxuICAgIGRlc2M6ICdQdWJsaWMgc2Nob29scyAmIFdlc3Rlcm4gY3VycmljdWxhOyBmYXN0LXRyYWNrcyBlbmdpbmVlcnMgYW5kIGJvb3N0cyBhbGwgaW5kdXN0cnkuJyxcbiAgICBnbG9zc2FyeTogJ3VuaXZlcnNhbF9saXRlcmFjeScsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdyYWlsJyxcbiAgICB0aXRsZTogJ1JhaWwgJiBUZWxlZ3JhcGggTmV0d29ya3MnLFxuICAgIGRlc2M6ICdDb25uZWN0cyBwcmVmZWN0dXJlcywgc3BlZWRzIGdyYWluIGRlbGl2ZXJ5LCBhbmQgZXhwYW5kcyB0YXggY29sbGVjdGlvbi4nLFxuICAgIGdsb3NzYXJ5OiAncmFpbF90ZWxlZ3JhcGgnLFxuICB9LFxuICB7XG4gICAga2V5OiAnc2hpcHlhcmRzJyxcbiAgICB0aXRsZTogJ01vZGVybiBTaGlweWFyZHMgJiBIZWF2eSBJbmR1c3RyeScsXG4gICAgZGVzYzogJ0J1aWxkcyBpcm9uY2xhZCBzdGVhbXNoaXBzIGFuZCBzdGVlbHdvcmtzIHRvIHByb3RlY3QgTmF0aW9uYWwgU292ZXJlaWdudHkuJyxcbiAgICBnbG9zc2FyeTogJ3NoaXB5YXJkcycsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdzaWxrJyxcbiAgICB0aXRsZTogJ0V4cG9ydCBTaWxrIFF1YWxpdHknLFxuICAgIGRlc2M6ICdNZWNoYW5pemVkIGZpbGF0dXJlIG1pbGxzICYgZ3JhZGluZzsgZWFybnMgdml0YWwgZm9yZWlnbiBjdXJyZW5jeS4nLFxuICAgIGdsb3NzYXJ5OiAnZXhwb3J0X3F1YWxpdHknLFxuICB9LFxuXTtcblxuZXhwb3J0IGNsYXNzIE1laWppVUkge1xuICBwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3M7XG4gIHByaXZhdGUgaGlnaGxpZ2h0ZWRFbDogRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFjdGl2ZU1vZGFsS2luZDogJ25vbmUnIHwgJ2NvbmNlcHQnIHwgJ2V2ZW50JyB8ICdnbG9zc2FyeScgfCAncmVwb3J0JyA9ICdub25lJztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kU3RhdGljRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC10dXRvcmlhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG1laWppQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIG1laWppQXVkaW8ucGxheVNmeCgnc3RhbXAnKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWZyZWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBtZWlqaUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBtZWlqaUF1ZGlvLnBsYXlTZngoJ3N0YW1wJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5hY3QnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBtZWlqaUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkVuYWN0VHVybigpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG1laWppQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIG1laWppQXVkaW8ucGxheVNmeCgnY29pbicpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gbWVpamlBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKTtcbiAgICAgIGlmIChidG4pIGJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1MjY2QSBPZmYnIDogJ1x1MjY2QSBPbic7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBtZWlqaUF1ZGlvLnBsYXlTZngoJ2NvaW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydCgpO1xuICAgIH0pO1xuXG4gICAgLy8gTW9iaWxlIHRhYiBzd2l0Y2hlclxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjbW9iaWxlLXRhYnMgLnRhYi1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgbWVpamlBdWRpby5wbGF5U2Z4KCdjb2luJywgMS4wOCk7XG4gICAgICAgIGNvbnN0IHRhcmdldElkID0gYnRuLmRhdGFzZXQudGFiO1xuICAgICAgICBpZiAodGFyZ2V0SWQpIHRoaXMuc2V0TW9iaWxlVGFiKHRhcmdldElkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gTWV0cmljIHBpbGxzICYgS1BJIGNoaXBzIG9wZW4gcmVsZXZhbnQgZ2xvc3NhcnkgdGVybVxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1nbG9zc2FyeV0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIG1laWppQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgbWVpamlBdWRpby5wbGF5U2Z4KCdjb2luJyk7XG4gICAgICAgIGNvbnN0IHRlcm1JZCA9IGVsLmRhdGFzZXQuZ2xvc3Nhcnk7XG4gICAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KHRlcm1JZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIENsb3NlIG1vZGFsIG9uIGJhY2tkcm9wIGNsaWNrIChvbmx5IGZvciBnbG9zc2FyeS9jb25jZXB0LCBub3QgcmVxdWlyZWQgZXZlbnQgY2hvaWNlKVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IGUuY3VycmVudFRhcmdldCAmJiAodGhpcy5hY3RpdmVNb2RhbEtpbmQgPT09ICdnbG9zc2FyeScgfHwgdGhpcy5hY3RpdmVNb2RhbEtpbmQgPT09ICdjb25jZXB0JykpIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBzZXRNb2JpbGVUYWIocGFuZWxJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJyNtb2JpbGUtdGFicyAudGFiLWJ0bicpLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYi5kYXRhc2V0LnRhYiA9PT0gcGFuZWxJZCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJyNkYXNoYm9hcmQtZGVjayAucGFuZWwnKS5mb3JFYWNoKChwKSA9PiB7XG4gICAgICBwLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1hY3RpdmUnLCBwLmlkID09PSBwYW5lbElkKTtcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZUJlc3RSZWNvcmQocHJvZmlsZTogU2F2ZWRQcm9maWxlKTogdm9pZCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdC1yZWNvcmQnKTtcbiAgICBpZiAoIWVsKSByZXR1cm47XG4gICAgaWYgKHByb2ZpbGUuYmVzdFNjb3JlID4gMCkge1xuICAgICAgZWwudGV4dENvbnRlbnQgPSBgQmVzdCBNb2Rlcm5pemF0aW9uIFJlY29yZDogJHtwcm9maWxlLmJlc3RTY29yZX0gcHRzIChHcmFkZSAke3Byb2ZpbGUuYmVzdEdyYWRlfSkgXHUyMDIyICR7cHJvZmlsZS5ydW5zQ29tcGxldGVkfSBFcmEke3Byb2ZpbGUucnVuc0NvbXBsZXRlZCA9PT0gMSA/ICcnIDogJ3MnfSBDb21wbGV0ZWRgO1xuICAgIH0gZWxzZSB7XG4gICAgICBlbC50ZXh0Q29udGVudCA9ICdLXHUyMDEzMTIgSW50ZXJhY3RpdmUgSGlzdG9yeSAmIEVjb25vbWljcyBTaW11bGF0aW9uIFx1MjAyMiBNb3VzZSAmIFRvdWNoIFJlYWR5JztcbiAgICB9XG4gIH1cblxuICByZW5kZXIoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIC8vIFRpdGxlIG92ZXJsYXkgdmlzaWJpbGl0eSAmIGZ1bGwtYmxlZWQgcGFub3JhbWEgbW9kZVxuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnRvZ2dsZSgnc2NyZWVuLXRpdGxlJywgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICBjb25zdCB0aXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICBpZiAodGl0bGVFbCkge1xuICAgICAgdGl0bGVFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIH1cblxuICAgIC8vIE11dGUgYnV0dG9uIGljb24gc3luY1xuICAgIGNvbnN0IG11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKTtcbiAgICBpZiAobXV0ZUJ0bikgbXV0ZUJ0bi50ZXh0Q29udGVudCA9IG1laWppQXVkaW8uaXNNdXRlZCgpID8gJ1x1MjY2QSBPZmYnIDogJ1x1MjY2QSBPbic7XG5cbiAgICAvLyBUb3AgSFVEXG4gICAgY29uc3QgeWVhckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC15ZWFyJyk7XG4gICAgY29uc3QgdHVybkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10dXJuJyk7XG4gICAgaWYgKHllYXJFbCkgeWVhckVsLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnllYXIpO1xuICAgIGlmICh0dXJuRWwpIHR1cm5FbC50ZXh0Q29udGVudCA9IGBUdXJuICR7TWF0aC5taW4oc3RhdGUudHVybiwgc3RhdGUubWF4VHVybnMpfSAvICR7c3RhdGUubWF4VHVybnN9YDtcblxuICAgIGNvbnN0IHZhbFRyZWFzdXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC10cmVhc3VyeScpO1xuICAgIGNvbnN0IHZhbERlYnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWRlYnQnKTtcbiAgICBjb25zdCB2YWxTb3YgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNvdmVyZWlnbnR5Jyk7XG4gICAgaWYgKHZhbFRyZWFzdXJ5KSB2YWxUcmVhc3VyeS50ZXh0Q29udGVudCA9IGAke3N0YXRlLnRyZWFzdXJ5IDwgMCA/ICctJyA6ICcnfVx1MDBBNSR7TWF0aC5hYnMoc3RhdGUudHJlYXN1cnkpfU1gO1xuICAgIGlmICh2YWxEZWJ0KSB2YWxEZWJ0LnRleHRDb250ZW50ID0gYFx1MDBBNSR7c3RhdGUuZGVidH1NYDtcbiAgICBpZiAodmFsU292KSB2YWxTb3YudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zb3ZlcmVpZ250eX0lYDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdrcGktdHJlYXN1cnknKT8uY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgc3RhdGUudHJlYXN1cnkgPCAwKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna3BpLWRlYnQnKT8uY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgc3RhdGUuZGVidCA+PSAxMjApO1xuICAgIGNvbnN0IGtwaVNvdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdrcGktc292ZXJlaWdudHknKTtcbiAgICBpZiAoa3BpU292KSB7XG4gICAgICBrcGlTb3YuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgc3RhdGUuc292ZXJlaWdudHkgPCA0MCk7XG4gICAgICBrcGlTb3YuY2xhc3NMaXN0LnRvZ2dsZSgnZ29vZCcsIHN0YXRlLnNvdmVyZWlnbnR5ID49IDcwKTtcbiAgICB9XG5cbiAgICAvLyBQYW5vcmFtYSBNZXRyaWMgUmliYm9uXG4gICAgdGhpcy5zZXRNZXRyaWMoJ2xpdGVyYWN5Jywgc3RhdGUubGl0ZXJhY3kpO1xuICAgIHRoaXMuc2V0TWV0cmljKCdyYWlsJywgc3RhdGUucmFpbCk7XG4gICAgdGhpcy5zZXRNZXRyaWMoJ3NoaXB5YXJkcycsIHN0YXRlLnNoaXB5YXJkcyk7XG4gICAgdGhpcy5zZXRNZXRyaWMoJ3NpbGsnLCBzdGF0ZS5zaWxrUXVhbGl0eSk7XG4gICAgdGhpcy5zZXRNZXRyaWMoJ2Zvb2QnLCBzdGF0ZS5mb29kU3RhYmlsaXR5KTtcbiAgICB0aGlzLnNldE1ldHJpYygndW5yZXN0Jywgc3RhdGUudW5yZXN0KTtcblxuICAgIC8vIFN0YXR1cyBiYW5uZXIgKHdhcm5pbmdzIC8gbWFya2V0IHN3aW5ncylcbiAgICBjb25zdCBiYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0aXZlLXN0YXR1cy1iYW5uZXInKTtcbiAgICBpZiAoYmFubmVyKSB7XG4gICAgICBsZXQgbXNnID0gJyc7XG4gICAgICBpZiAoc3RhdGUudW5yZXN0ID49IDc1KSB7XG4gICAgICAgIG1zZyA9ICdcdTI2QTBcdUZFMEYgSGlnaCBTb2NpYWwgVW5yZXN0ISBFbmFjdCBhIFJlZm9ybSBDb21wcm9taXNlIG9yIEZhcm0gU3Vic2lkaWVzIHRvIHByZXZlbnQgdXByaXNpbmcuJztcbiAgICAgIH0gZWxzZSBpZiAoc3RhdGUuc2lsa01hcmtldE11bHQgPCAwLjk1KSB7XG4gICAgICAgIG1zZyA9IGBcdUQ4M0RcdURDQzkgR2xvYmFsIFNpbGsgVHJhZGUgU2hvY2s6IEV4cG9ydCBwcmljZXMgYXQgJHtNYXRoLnJvdW5kKHN0YXRlLnNpbGtNYXJrZXRNdWx0ICogMTAwKX0lLiBFbWVyZ2VuY3kgQm9uZHMgYXZhaWxhYmxlLmA7XG4gICAgICB9IGVsc2UgaWYgKHN0YXRlLnNpbGtNYXJrZXRNdWx0ID4gMS4wNSkge1xuICAgICAgICBtc2cgPSBgXHVEODNEXHVEQ0M4IFdvcmxkIFNpbGsgQm9vbSEgRXhwb3J0IHByaWNlcyBzdXJnaW5nIGF0ICR7TWF0aC5yb3VuZChzdGF0ZS5zaWxrTWFya2V0TXVsdCAqIDEwMCl9JS5gO1xuICAgICAgfSBlbHNlIGlmIChzdGF0ZS5ndW5ib2F0UHJlc3N1cmUgPiAwICYmIHN0YXRlLnR1cm4gPiAxKSB7XG4gICAgICAgIG1zZyA9ICdcdTI2OTMgV2VzdGVybiBHdW5ib2F0cyBhbmNob3JlZCBvZmZzaG9yZSBcdTIwMTQgYnVpbGQgU2hpcHlhcmRzICYgU292ZXJlaWdudHkhJztcbiAgICAgIH1cbiAgICAgIGJhbm5lci50ZXh0Q29udGVudCA9IG1zZztcbiAgICAgIGJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgQm9vbGVhbihtc2cpICYmIHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgQnVkZ2V0IFNsaWRlcnMsIFBvbGljaWVzLCBMZWRnZXIsIFRyZW5kIENoYXJ0XG4gICAgY29uc3QgbGVkZ2VyID0gY29tcHV0ZVByb2plY3RlZExlZGdlcihzdGF0ZSk7XG4gICAgdGhpcy5yZW5kZXJCdWRnZXRQYW5lbChzdGF0ZSwgbGVkZ2VyLm5ldENoYW5nZSk7XG4gICAgdGhpcy5yZW5kZXJQb2xpY3lQYW5lbChzdGF0ZSk7XG4gICAgdGhpcy5yZW5kZXJMZWRnZXJBbmRDaGFydChzdGF0ZSwgbGVkZ2VyKTtcblxuICAgIC8vIEJvdHRvbSBFbmFjdCBCYXJcbiAgICBjb25zdCBzdW1tYXJ5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5hY3Qtc3VtbWFyeScpO1xuICAgIGNvbnN0IHByb2plY3RlZEJhbGFuY2UgPSBzdGF0ZS50cmVhc3VyeSArIGxlZGdlci5uZXRDaGFuZ2U7XG4gICAgaWYgKHN1bW1hcnlFbCkge1xuICAgICAgc3VtbWFyeUVsLmlubmVySFRNTCA9IGBTcGVuZDogPHN0cm9uZz5cdTAwQTUke2xlZGdlci50b3RhbEV4cGVuc2VzfU08L3N0cm9uZz4gXHUyMDIyIEluY29tZTogPHN0cm9uZz5cdTAwQTUke2xlZGdlci50b3RhbEluY29tZX1NPC9zdHJvbmc+IFx1MjAyMiBFbmQgVHJlYXN1cnk6IDxzdHJvbmcgY2xhc3M9XCIke3Byb2plY3RlZEJhbGFuY2UgPCAwID8gJ25lZycgOiAncG9zJ31cIj4ke3Byb2plY3RlZEJhbGFuY2UgPCAwID8gJy0nIDogJyd9XHUwMEE1JHtNYXRoLmFicyhwcm9qZWN0ZWRCYWxhbmNlKX1NPC9zdHJvbmc+YDtcbiAgICB9XG5cbiAgICBjb25zdCBlbmFjdEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5hY3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKGVuYWN0QnRuKSB7XG4gICAgICBlbmFjdEJ0bi5kaXNhYmxlZCA9IHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLmFjdGl2ZUV2ZW50ICE9PSBudWxsO1xuICAgICAgZW5hY3RCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICBzdGF0ZS50dXJuID49IHN0YXRlLm1heFR1cm5zID8gJ0VuYWN0IEZpbmFsIDE4OTggUGxhbiBcdTIxOTInIDogJ0VuYWN0IDItWWVhciBQbGFuIFx1MjE5Mic7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIFR1dG9yaWFsIERvY2sgaWYgYWN0aXZlXG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbChzdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIHNldE1ldHJpYyhpZDogc3RyaW5nLCB2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBiYXItJHtpZH1gKTtcbiAgICBjb25zdCBudW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdmFsLSR7aWR9YCk7XG4gICAgaWYgKGJhcikgYmFyLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB2YWwpKX0lYDtcbiAgICBpZiAobnVtKSBudW0udGV4dENvbnRlbnQgPSBgJHt2YWx9JWA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJ1ZGdldFBhbmVsKHN0YXRlOiBHYW1lU3RhdGUsIF9uZXRDaGFuZ2U6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidWRnZXQtbGlzdCcpO1xuICAgIGNvbnN0IHJlbVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnVkZ2V0LXJlbWFpbmluZy1waWxsJyk7XG4gICAgaWYgKCFjb250YWluZXIpIHJldHVybjtcblxuICAgIGNvbnN0IHNwZW50ID0gZ2V0VG90YWxCdWRnZXRTcGVuZChzdGF0ZS5hbGxvY2F0aW9uKTtcbiAgICBpZiAocmVtUGlsbCkge1xuICAgICAgcmVtUGlsbC50ZXh0Q29udGVudCA9IGBBbGxvY2F0ZWQ6IFx1MDBBNSR7c3BlbnR9TWA7XG4gICAgfVxuXG4gICAgY29udGFpbmVyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBCVURHRVRfSVRFTVMpIHtcbiAgICAgIGNvbnN0IHZhbCA9IHN0YXRlLmFsbG9jYXRpb25baXRlbS5rZXldO1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ2FsbG9jLXJvdyc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiYWxsb2MtdG9wXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJhbGxvYy1uYW1lXCI+JHtpdGVtLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImFsbG9jLWFtb3VudFwiPlx1MDBBNSR7dmFsfU08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYWxsb2MtZGVzY1wiPiR7aXRlbS5kZXNjfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYWxsb2MtY29udHJvbHNcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3RlcC1idG5cIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIkRlY3JlYXNlICR7aXRlbS50aXRsZX1cIj5cdTIyMTI8L2J1dHRvbj5cbiAgICAgICAgICA8aW5wdXQgY2xhc3M9XCJhbGxvYy1zbGlkZXJcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiNjBcIiBzdGVwPVwiNVwiIHZhbHVlPVwiJHt2YWx9XCIgYXJpYS1sYWJlbD1cIiR7aXRlbS50aXRsZX0gYnVkZ2V0XCIgLz5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3RlcC1idG5cIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIkluY3JlYXNlICR7aXRlbS50aXRsZX1cIj4rPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY29uc3QgW2RlY0J0biwgaW5jQnRuXSA9IEFycmF5LmZyb20ocm93LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc3RlcC1idG4nKSk7XG4gICAgICBjb25zdCBzbGlkZXIgPSByb3cucXVlcnlTZWxlY3RvcjxIVE1MSW5wdXRFbGVtZW50PignLmFsbG9jLXNsaWRlcicpO1xuXG4gICAgICBkZWNCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBtZWlqaUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIG1laWppQXVkaW8ucGxheVNmeCgnY29pbicsIDAuOTQpO1xuICAgICAgICBzZXRCdWRnZXRBbGxvY2F0aW9uKHN0YXRlLCBpdGVtLmtleSwgc3RhdGUuYWxsb2NhdGlvbltpdGVtLmtleV0gLSA1KTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZWQoKTtcbiAgICAgIH0pO1xuXG4gICAgICBpbmNCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBtZWlqaUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIG1laWppQXVkaW8ucGxheVNmeCgnY29pbicsIDEuMDYpO1xuICAgICAgICBzZXRCdWRnZXRBbGxvY2F0aW9uKHN0YXRlLCBpdGVtLmtleSwgc3RhdGUuYWxsb2NhdGlvbltpdGVtLmtleV0gKyA1KTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZWQoKTtcbiAgICAgIH0pO1xuXG4gICAgICBzbGlkZXI/LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICBtZWlqaUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIG1laWppQXVkaW8ucGxheVNmeCgnY29pbicsIDEuMCk7XG4gICAgICAgIHNldEJ1ZGdldEFsbG9jYXRpb24oc3RhdGUsIGl0ZW0ua2V5LCBOdW1iZXIoc2xpZGVyLnZhbHVlKSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2VkKCk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQb2xpY3lQYW5lbChzdGF0ZTogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvbGljeS1saXN0Jyk7XG4gICAgaWYgKCFjb250YWluZXIpIHJldHVybjtcblxuICAgIGNvbnN0IHBvbGljaWVzOiBBcnJheTx7XG4gICAgICBpZDoga2V5b2YgR2FtZVN0YXRlWydwb2xpY2llcyddO1xuICAgICAgdGl0bGU6IHN0cmluZztcbiAgICAgIHRhZzogc3RyaW5nO1xuICAgICAgZGVzYzogc3RyaW5nO1xuICAgICAgbG9ja2VkPzogYm9vbGVhbjtcbiAgICAgIGNvbmNlcHRJZDogQ29uY2VwdElkO1xuICAgIH0+ID0gW1xuICAgICAge1xuICAgICAgICBpZDogJ2Zhcm1TdWJzaWR5JyxcbiAgICAgICAgdGl0bGU6ICdGYXJtIENvbW11bml0eSBTdWJzaWRpZXMnLFxuICAgICAgICB0YWc6IHN0YXRlLnBvbGljaWVzLmZhcm1TdWJzaWR5ID8gJ0FDVElWRSAoLVx1MDBBNTE1TSknIDogYFx1MDBBNSR7RkFSTV9TVUJTSURZX0NPU1R9TSAvIHR1cm5gLFxuICAgICAgICBkZXNjOiAnU2VjdXJlcyBydXJhbCBoYXJ2ZXN0cyAoKzEwJSBGb29kIFN0YWJpbGl0eSksIGNhbG1zIFVucmVzdCAoLTYlKSwgYW5kIGtlZXBzIExhbmQgVGF4IHN0ZWFkeS4nLFxuICAgICAgICBjb25jZXB0SWQ6ICdmYXJtX3N1YnNpZGllcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JlZm9ybUNvbXByb21pc2UnLFxuICAgICAgICB0aXRsZTogJ1JlZm9ybSBDb21wcm9taXNlJyxcbiAgICAgICAgdGFnOiBzdGF0ZS5wb2xpY2llcy5yZWZvcm1Db21wcm9taXNlID8gJ0VOQUNURUQnIDogJzEtVHVybiBSZWxpZWYnLFxuICAgICAgICBkZXNjOiAnVGVtcG9yYXJpbHkgc2xvd3MgbW9kZXJuaXphdGlvbiAoLTI1JSBwYWNlKSB0byBhcHBlYXNlIHRyYWRpdGlvbmFsaXN0cyBhbmQgbG93ZXIgVW5yZXN0ICgtMTQlKS4nLFxuICAgICAgICBjb25jZXB0SWQ6ICdyZWZvcm1fY29tcHJvbWlzZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VtZXJnZW5jeUJvbmQnLFxuICAgICAgICB0aXRsZTogJ0lzc3VlIEVtZXJnZW5jeSBCb25kcycsXG4gICAgICAgIHRhZzogc3RhdGUucG9saWNpZXMuZW1lcmdlbmN5Qm9uZCA/IGArXHUwMEE1JHtFTUVSR0VOQ1lfQk9ORF9BTU9VTlR9TSBRVUVVRURgIDogYCtcdTAwQTUke0VNRVJHRU5DWV9CT05EX0FNT1VOVH1NIENhc2hgLFxuICAgICAgICBkZXNjOiAnQm9ycm93IGVtZXJnZW5jeSBmdW5kcyB0byB3ZWF0aGVyIHRyYWRlIHNob2Nrcy4gQWRkcyBcdTAwQTU0ME0gRGVidCAmIDEwJSBpbnRlcmVzdCBwZXIgdHVybi4nLFxuICAgICAgICBjb25jZXB0SWQ6ICdlbWVyZ2VuY3lfYm9uZHMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjZW50cmFsaXplZEFjYWRlbWllcycsXG4gICAgICAgIHRpdGxlOiAnQ2VudHJhbGl6ZWQgQWNhZGVtaWVzJyxcbiAgICAgICAgdGFnOiAhc3RhdGUuYWNhZGVtaWVzVW5sb2NrZWRcbiAgICAgICAgICA/ICdVbmxvY2tzIDE4NzInXG4gICAgICAgICAgOiBzdGF0ZS5wb2xpY2llcy5jZW50cmFsaXplZEFjYWRlbWllc1xuICAgICAgICAgICAgPyAnQUNUSVZFJ1xuICAgICAgICAgICAgOiAnQXZhaWxhYmxlJyxcbiAgICAgICAgZGVzYzogJ1VuaWZvcm0gV2VzdGVybi1zdHlsZSBuYXRpb25hbCBzY2hvb2xzIGZhc3QtdHJhY2sgdGVjaG5pY2FsIGV4cGVydHMgKCszNSUgTGl0ZXJhY3kvU2hpcHlhcmQgZ2FpbiwgKzUlIFVucmVzdCkuJyxcbiAgICAgICAgbG9ja2VkOiAhc3RhdGUuYWNhZGVtaWVzVW5sb2NrZWQsXG4gICAgICAgIGNvbmNlcHRJZDogJ2NlbnRyYWxpemVkX2FjYWRlbWllcycsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICBjb250YWluZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBwIG9mIHBvbGljaWVzKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHBvbGljeS1jYXJkJHtzdGF0ZS5wb2xpY2llc1twLmlkXSA/ICcgYWN0aXZlJyA6ICcnfSR7cC5sb2NrZWQgPyAnIGxvY2tlZCcgOiAnJ31gO1xuICAgICAgY2FyZC5kaXNhYmxlZCA9IEJvb2xlYW4ocC5sb2NrZWQpO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJwb2xpY3ktdG9wXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJwb2xpY3ktdGl0bGVcIj4ke3AudGl0bGV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwicG9saWN5LXRhZ1wiPiR7cC50YWd9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBvbGljeS1kZXNjXCI+JHtwLmRlc2N9PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAocC5sb2NrZWQpIHJldHVybjtcbiAgICAgICAgbWVpamlBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBjb25zdCBuZXh0VmFsID0gIXN0YXRlLnBvbGljaWVzW3AuaWRdO1xuICAgICAgICBzdGF0ZS5wb2xpY2llc1twLmlkXSA9IG5leHRWYWw7XG4gICAgICAgIG1laWppQXVkaW8ucGxheVNmeChuZXh0VmFsID8gJ3RlbGVncmFwaCcgOiAnY29pbicpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlZCgpO1xuXG4gICAgICAgIC8vIFRyaWdnZXIgZmlyc3QtdGltZSBlZHVjYXRpb25hbCBleHBsYW5hdGlvbiBwb3AtdXAhXG4gICAgICAgIGlmIChuZXh0VmFsICYmICFzdGF0ZS5zZWVuQ29uY2VwdHNbcC5jb25jZXB0SWRdKSB7XG4gICAgICAgICAgc3RhdGUuc2VlbkNvbmNlcHRzW3AuY29uY2VwdElkXSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zaG93Q29uY2VwdFBvcHVwKHAuY29uY2VwdElkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxlZGdlckFuZENoYXJ0KHN0YXRlOiBHYW1lU3RhdGUsIGxlZGdlcjogUmV0dXJuVHlwZTx0eXBlb2YgY29tcHV0ZVByb2plY3RlZExlZGdlcj4pOiB2b2lkIHtcbiAgICBjb25zdCBnZHBCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnZHAtYmFkZ2UnKTtcbiAgICBpZiAoZ2RwQmFkZ2UpIGdkcEJhZGdlLnRleHRDb250ZW50ID0gYEdEUDogJHtzdGF0ZS5nZHBJbmRleH1gO1xuXG4gICAgY29uc3QgdGFibGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVkZ2VyLXRhYmxlJyk7XG4gICAgaWYgKHRhYmxlKSB7XG4gICAgICB0YWJsZS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDx0Ym9keT5cbiAgICAgICAgICA8dHI+PHRkPkxhbmQgVGF4IFJldmVudWU8L3RkPjx0ZCBjbGFzcz1cIm51bSBwb3NcIj4rXHUwMEE1JHtsZWRnZXIubGFuZFRheH1NPC90ZD48L3RyPlxuICAgICAgICAgIDx0cj48dGQ+U2lsayBFeHBvcnQgUmV2ZW51ZSAoJHtNYXRoLnJvdW5kKHN0YXRlLnNpbGtNYXJrZXRNdWx0ICogMTAwKX0lKTwvdGQ+PHRkIGNsYXNzPVwibnVtIHBvc1wiPitcdTAwQTUke2xlZGdlci5zaWxrRXhwb3J0UmV2fU08L3RkPjwvdHI+XG4gICAgICAgICAgPHRyPjx0ZD5SYWlsICZhbXA7IFRyYWRlIER1dGllczwvdGQ+PHRkIGNsYXNzPVwibnVtIHBvc1wiPitcdTAwQTUke2xlZGdlci5yYWlsVHJhZGVSZXZ9TTwvdGQ+PC90cj5cbiAgICAgICAgICAke2xlZGdlci5ib25kUHJvY2VlZHMgPiAwID8gYDx0cj48dGQ+RW1lcmdlbmN5IEJvbmQgUHJvY2VlZHM8L3RkPjx0ZCBjbGFzcz1cIm51bSBwb3NcIj4rXHUwMEE1JHtsZWRnZXIuYm9uZFByb2NlZWRzfU08L3RkPjwvdHI+YCA6ICcnfVxuICAgICAgICAgIDx0cj48dGQ+NC1QaWxsYXIgQnVkZ2V0IEFsbG9jYXRpb248L3RkPjx0ZCBjbGFzcz1cIm51bSBuZWdcIj4tXHUwMEE1JHtsZWRnZXIuYnVkZ2V0U3BlbmR9TTwvdGQ+PC90cj5cbiAgICAgICAgICAke2xlZGdlci5zdWJzaWR5Q29zdCA+IDAgPyBgPHRyPjx0ZD5GYXJtIENvbW11bml0eSBTdWJzaWRpZXM8L3RkPjx0ZCBjbGFzcz1cIm51bSBuZWdcIj4tXHUwMEE1JHtsZWRnZXIuc3Vic2lkeUNvc3R9TTwvdGQ+PC90cj5gIDogJyd9XG4gICAgICAgICAgJHtsZWRnZXIuZmV1ZGFsU3RpcGVuZHMgPiAwID8gYDx0cj48dGQ+TGVnYWN5IEZldWRhbCBTdGlwZW5kczwvdGQ+PHRkIGNsYXNzPVwibnVtIG5lZ1wiPi1cdTAwQTUke2xlZGdlci5mZXVkYWxTdGlwZW5kc31NPC90ZD48L3RyPmAgOiAnJ31cbiAgICAgICAgICAke2xlZGdlci5kZWJ0SW50ZXJlc3QgPiAwID8gYDx0cj48dGQ+RGVidCBJbnRlcmVzdCBTZXJ2aWNlICgxMCUpPC90ZD48dGQgY2xhc3M9XCJudW0gbmVnXCI+LVx1MDBBNSR7bGVkZ2VyLmRlYnRJbnRlcmVzdH1NPC90ZD48L3RyPmAgOiAnJ31cbiAgICAgICAgICA8dHIgY2xhc3M9XCJ0b3RhbFwiPlxuICAgICAgICAgICAgPHRkPlByb2plY3RlZCBOZXQgQ2hhbmdlPC90ZD5cbiAgICAgICAgICAgIDx0ZCBjbGFzcz1cIm51bSAke2xlZGdlci5uZXRDaGFuZ2UgPj0gMCA/ICdwb3MnIDogJ25lZyd9XCI+JHtsZWRnZXIubmV0Q2hhbmdlID49IDAgPyAnKycgOiAnLSd9XHUwMEE1JHtNYXRoLmFicyhsZWRnZXIubmV0Q2hhbmdlKX1NPC90ZD5cbiAgICAgICAgICA8L3RyPlxuICAgICAgICA8L3Rib2R5PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgU1ZHIFRyZW5kIENoYXJ0IChHRFAgSW5kZXggJiBTaWxrIEV4cG9ydCBSZXZlbnVlKVxuICAgIGNvbnN0IHN2ZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmVuZC1zdmcnKTtcbiAgICBpZiAoIXN2ZykgcmV0dXJuO1xuICAgIGNvbnN0IHB0cyA9IHN0YXRlLmhpc3Rvcnk7XG4gICAgY29uc3QgdyA9IDI4MDtcbiAgICBjb25zdCBoID0gODg7XG4gICAgY29uc3QgcGFkWCA9IDEyO1xuICAgIGNvbnN0IHBhZFkgPSAxMDtcblxuICAgIGNvbnN0IG1heEdkcCA9IE1hdGgubWF4KDIyMCwgLi4ucHRzLm1hcCgocCkgPT4gcC5nZHBJbmRleCkpO1xuICAgIGNvbnN0IG1heFNpbGsgPSBNYXRoLm1heCg1NSwgLi4ucHRzLm1hcCgocCkgPT4gcC5zaWxrRXhwb3J0UmV2KSk7XG5cbiAgICBjb25zdCB0b1ggPSAoaWR4OiBudW1iZXIpID0+XG4gICAgICBwdHMubGVuZ3RoIDw9IDEgPyBwYWRYIDogcGFkWCArIChpZHggLyAocHRzLmxlbmd0aCAtIDEpKSAqICh3IC0gcGFkWCAqIDIpO1xuICAgIGNvbnN0IHRvWSA9ICh2YWw6IG51bWJlciwgbWF4VmFsOiBudW1iZXIpID0+XG4gICAgICBoIC0gcGFkWSAtIChNYXRoLm1pbih2YWwsIG1heFZhbCkgLyBtYXhWYWwpICogKGggLSBwYWRZICogMik7XG5cbiAgICBjb25zdCBnZHBMaW5lID0gcHRzLm1hcCgocCwgaSkgPT4gYCR7dG9YKGkpLnRvRml4ZWQoMSl9LCR7dG9ZKHAuZ2RwSW5kZXgsIG1heEdkcCkudG9GaXhlZCgxKX1gKS5qb2luKCcgJyk7XG4gICAgY29uc3Qgc2lsa0xpbmUgPSBwdHMubWFwKChwLCBpKSA9PiBgJHt0b1goaSkudG9GaXhlZCgxKX0sJHt0b1kocC5zaWxrRXhwb3J0UmV2LCBtYXhTaWxrKS50b0ZpeGVkKDEpfWApLmpvaW4oJyAnKTtcblxuICAgIGNvbnN0IGxhc3QgPSBwdHNbcHRzLmxlbmd0aCAtIDFdO1xuICAgIGNvbnN0IGxhc3RYID0gdG9YKHB0cy5sZW5ndGggLSAxKTtcblxuICAgIHN2Zy5pbm5lckhUTUwgPSBgXG4gICAgICA8bGluZSB4MT1cIiR7cGFkWH1cIiB5MT1cIiR7aCAtIHBhZFl9XCIgeDI9XCIke3cgLSBwYWRYfVwiIHkyPVwiJHtoIC0gcGFkWX1cIiBzdHJva2U9XCJyZ2JhKDIyLDQ0LDcyLDAuMjIpXCIgc3Ryb2tlLXdpZHRoPVwiMVwiLz5cbiAgICAgIDxsaW5lIHgxPVwiJHtwYWRYfVwiIHkxPVwiJHtoIC8gMn1cIiB4Mj1cIiR7dyAtIHBhZFh9XCIgeTI9XCIke2ggLyAyfVwiIHN0cm9rZT1cInJnYmEoMjIsNDQsNzIsMC4xMilcIiBzdHJva2UtZGFzaGFycmF5PVwiMywzXCIgc3Ryb2tlLXdpZHRoPVwiMVwiLz5cbiAgICAgICR7cHRzLmxlbmd0aCA+IDEgPyBgPHBvbHlsaW5lIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzE2MmM0OFwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHBvaW50cz1cIiR7Z2RwTGluZX1cIiAvPmAgOiAnJ31cbiAgICAgICR7cHRzLmxlbmd0aCA+IDEgPyBgPHBvbHlsaW5lIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2M0M2MyYlwiIHN0cm9rZS13aWR0aD1cIjIuMFwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0LDJcIiBwb2ludHM9XCIke3NpbGtMaW5lfVwiIC8+YCA6ICcnfVxuICAgICAgPGNpcmNsZSBjeD1cIiR7bGFzdFh9XCIgY3k9XCIke3RvWShsYXN0LmdkcEluZGV4LCBtYXhHZHApfVwiIHI9XCIzLjVcIiBmaWxsPVwiIzE2MmM0OFwiIC8+XG4gICAgICA8Y2lyY2xlIGN4PVwiJHtsYXN0WH1cIiBjeT1cIiR7dG9ZKGxhc3Quc2lsa0V4cG9ydFJldiwgbWF4U2lsayl9XCIgcj1cIjMuNVwiIGZpbGw9XCIjYzQzYzJiXCIgLz5cbiAgICAgIDx0ZXh0IHg9XCIke3BhZFh9XCIgeT1cIjEyXCIgZm9udC1zaXplPVwiOVwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vLCBtb25vc3BhY2VcIiBmaWxsPVwiIzRjNWI2ZVwiPjE4Njg8L3RleHQ+XG4gICAgICA8dGV4dCB4PVwiJHt3IC0gcGFkWH1cIiB5PVwiMTJcIiB0ZXh0LWFuY2hvcj1cImVuZFwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LWZhbWlseT1cIlNwYWNlTW9ubywgbW9ub3NwYWNlXCIgZmlsbD1cIiM0YzViNmVcIj4ke2xhc3QueWVhcn08L3RleHQ+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWwoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGRvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtZG9jaycpO1xuICAgIGlmICghZG9jaykgcmV0dXJuO1xuXG4gICAgdGhpcy5jbGVhckhpZ2hsaWdodCgpO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnR1dG9yaWFsU3RlcCA8IDAgfHwgc3RhdGUudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCB8fCB0aGlzLmFjdGl2ZU1vZGFsS2luZCAhPT0gJ25vbmUnKSB7XG4gICAgICBkb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICBkb2NrLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcblxuICAgIGNvbnN0IHRhZ0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXRhZycpO1xuICAgIGNvbnN0IHRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRpdGxlJyk7XG4gICAgY29uc3QgdGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10ZXh0Jyk7XG4gICAgY29uc3QgaGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1oaW50Jyk7XG4gICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKTtcbiAgICBjb25zdCBza2lwQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpO1xuXG4gICAgaWYgKHRhZ0VsKSB0YWdFbC50ZXh0Q29udGVudCA9IGBHVUlERUQgVFVUT1JJQUwgJHtzdGF0ZS50dXRvcmlhbFN0ZXAgKyAxfSAvICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgaWYgKHRpdGxlRWwpIHRpdGxlRWwudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIGlmICh0ZXh0RWwpIHRleHRFbC50ZXh0Q29udGVudCA9IHN0ZXAudGV4dDtcbiAgICBpZiAoaGludEVsKSBoaW50RWwudGV4dENvbnRlbnQgPSBzdGVwLmhpbnQ7XG4gICAgaWYgKG5leHRCdG4pIHtcbiAgICAgIG5leHRCdG4udGV4dENvbnRlbnQgPSBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnR290IEl0ISBTdGFydCBQbGFubmluZycgOiAnTmV4dCBcdTIxOTInO1xuICAgICAgbmV4dEJ0bi5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgICBtZWlqaUF1ZGlvLnBsYXlTZngoJ2NvaW4nLCAxLjEpO1xuICAgICAgICBpZiAoc3RhdGUudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlZCgpO1xuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHNraXBCdG4pIHtcbiAgICAgIHNraXBCdG4ub25jbGljayA9ICgpID0+IHtcbiAgICAgICAgbWVpamlBdWRpby5wbGF5U2Z4KCdjb2luJyk7XG4gICAgICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlZCgpO1xuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAoc3RlcC5tb2JpbGVUYWIgJiYgd2luZG93LmlubmVyV2lkdGggPD0gOTIwKSB7XG4gICAgICB0aGlzLnNldE1vYmlsZVRhYihzdGVwLm1vYmlsZVRhYik7XG4gICAgfVxuXG4gICAgaWYgKHN0ZXAuaGlnaGxpZ2h0U2VsZWN0b3IpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3Ioc3RlcC5oaWdobGlnaHRTZWxlY3Rvcik7XG4gICAgICBpZiAodGFyZ2V0KSB7XG4gICAgICAgIHRhcmdldC5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQtcHVsc2UnKTtcbiAgICAgICAgdGhpcy5oaWdobGlnaHRlZEVsID0gdGFyZ2V0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJIaWdobGlnaHQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaGlnaGxpZ2h0ZWRFbCkge1xuICAgICAgdGhpcy5oaWdobGlnaHRlZEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodC1wdWxzZScpO1xuICAgICAgdGhpcy5oaWdobGlnaHRlZEVsID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBzaG93Q29uY2VwdFBvcHVwKGNvbmNlcHRJZDogQ29uY2VwdElkLCBvbkRpc21pc3M/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgY29uc3QgaW5mbyA9IENPTkNFUFRfRVhQTEFOQVRJT05TW2NvbmNlcHRJZF07XG4gICAgaWYgKCFpbmZvKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVNb2RhbEtpbmQgPSAnY29uY2VwdCc7XG4gICAgdGhpcy5jbGVhckhpZ2hsaWdodCgpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1kb2NrJyk/LmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcblxuICAgIGNvbnN0IHRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJyk7XG4gICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFkZ2UnKTtcbiAgICBjb25zdCBib2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJvZHknKTtcbiAgICBjb25zdCBmb290ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZm9vdGVyJyk7XG4gICAgaWYgKCF0aXRsZSB8fCAhYmFkZ2UgfHwgIWJvZHkgfHwgIWZvb3RlcikgcmV0dXJuO1xuXG4gICAgdGl0bGUudGV4dENvbnRlbnQgPSBpbmZvLnRpdGxlO1xuICAgIGJhZGdlLnRleHRDb250ZW50ID0gaW5mby5iYWRnZTtcbiAgICBib2R5LmlubmVySFRNTCA9IGBcbiAgICAgIDxwPiR7aW5mby5wbGFpbkV4cGxhbmF0aW9ufTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveFwiPiR7aW5mby5yZWFsV29ybGRMaW5rfTwvZGl2PlxuICAgIGA7XG4gICAgZm9vdGVyLmlubmVySFRNTCA9ICcnO1xuXG4gICAgY29uc3Qgb2tCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBva0J0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgb2tCdG4uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICBva0J0bi50ZXh0Q29udGVudCA9ICdVbmRlcnN0b29kJztcbiAgICBva0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG1laWppQXVkaW8ucGxheVNmeCgnY29pbicpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICBvbkRpc21pc3M/LigpO1xuICAgIH0pO1xuICAgIGZvb3Rlci5hcHBlbmRDaGlsZChva0J0bik7XG5cbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5hZGQoJ21vZGFsLW9wZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKT8uY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgc2hvd0hpc3RvcmljYWxFdmVudChldmVudDogSGlzdG9yaWNhbEV2ZW50LCBzdGF0ZTogR2FtZVN0YXRlLCBvblJlc29sdmVkOiAob3V0Y29tZTogc3RyaW5nKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbEtpbmQgPSAnZXZlbnQnO1xuICAgIHRoaXMuY2xlYXJIaWdobGlnaHQoKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtZG9jaycpPy5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG5cbiAgICBtZWlqaUF1ZGlvLnBsYXlTZngoZXZlbnQuaXNDcmlzaXMgPyAnYWxlcnQnIDogJ3RlbGVncmFwaCcpO1xuXG4gICAgY29uc3QgdGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKTtcbiAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWRnZScpO1xuICAgIGNvbnN0IGJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYm9keScpO1xuICAgIGNvbnN0IGZvb3RlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1mb290ZXInKTtcbiAgICBpZiAoIXRpdGxlIHx8ICFiYWRnZSB8fCAhYm9keSB8fCAhZm9vdGVyKSByZXR1cm47XG5cbiAgICB0aXRsZS50ZXh0Q29udGVudCA9IGV2ZW50LnRpdGxlO1xuICAgIGJhZGdlLnRleHRDb250ZW50ID0gZXZlbnQuYmFkZ2U7XG5cbiAgICBsZXQgY29uY2VwdEh0bWwgPSAnJztcbiAgICBpZiAoZXZlbnQuY29uY2VwdElkICYmICFzdGF0ZS5zZWVuQ29uY2VwdHNbZXZlbnQuY29uY2VwdElkXSkge1xuICAgICAgc3RhdGUuc2VlbkNvbmNlcHRzW2V2ZW50LmNvbmNlcHRJZF0gPSB0cnVlO1xuICAgICAgY29uc3QgYyA9IENPTkNFUFRfRVhQTEFOQVRJT05TW2V2ZW50LmNvbmNlcHRJZF07XG4gICAgICBpZiAoYykge1xuICAgICAgICBjb25jZXB0SHRtbCA9IGA8ZGl2IGNsYXNzPVwiY2FsbG91dC1ib3hcIj48c3Ryb25nPlF1aWNrIENvbmNlcHQgXHUyMDE0ICR7Yy50aXRsZX06PC9zdHJvbmc+ICR7Yy5wbGFpbkV4cGxhbmF0aW9ufTwvZGl2PmA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgYm9keS5pbm5lckhUTUwgPSBgXG4gICAgICA8cD4ke2V2ZW50LmRlc2NyaXB0aW9ufTwvcD5cbiAgICAgICR7Y29uY2VwdEh0bWx9XG4gICAgICA8ZGl2IGNsYXNzPVwiY2FsbG91dC1ib3hcIiBzdHlsZT1cImJhY2tncm91bmQ6I2Y4ZjFkZjtib3JkZXItbGVmdC1jb2xvcjp2YXIoLS1icmFzcyk7XCI+XG4gICAgICAgIDxzdHJvbmc+SGlzdG9yaWNhbCBDb250ZXh0Ojwvc3Ryb25nPiAke2V2ZW50Lmhpc3RvcmljYWxOb3RlfVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWxpc3RcIiBpZD1cImV2ZW50LWNob2ljZXNcIj48L2Rpdj5cbiAgICBgO1xuXG4gICAgY29uc3QgY2hvaWNlc0VsID0gYm9keS5xdWVyeVNlbGVjdG9yKCcjZXZlbnQtY2hvaWNlcycpO1xuICAgIGlmIChjaG9pY2VzRWwpIHtcbiAgICAgIGZvciAoY29uc3QgY2ggb2YgZXZlbnQuY2hvaWNlcykge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2UtYnRuJztcbiAgICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3Ryb25nPiR7Y2gubGFiZWx9PC9zdHJvbmc+PHNwYW4+JHtjaC5zdW1tYXJ5fTwvc3Bhbj5gO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgbWVpamlBdWRpby5wbGF5U2Z4KCdzdGFtcCcpO1xuICAgICAgICAgIGNvbnN0IG91dGNvbWUgPSBjaC5hcHBseShzdGF0ZSk7XG4gICAgICAgICAgc3RhdGUuYWN0aXZlRXZlbnQgPSBudWxsO1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgIG9uUmVzb2x2ZWQob3V0Y29tZSk7XG4gICAgICAgIH0pO1xuICAgICAgICBjaG9pY2VzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb290ZXIuaW5uZXJIVE1MID0gJzxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEycHg7Y29sb3I6dmFyKC0taW5rLW11dGVkKTtcIj5DaG9vc2UgYSBwb2xpY3kgcmVzcG9uc2UgdG8gY29udGludWUuPC9zcGFuPic7XG4gICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCdtb2RhbC1vcGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhY2tkcm9wJyk/LmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgfVxuXG4gIG9wZW5HbG9zc2FyeShmb2N1c1Rlcm1JZD86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWxLaW5kID0gJ2dsb3NzYXJ5JztcbiAgICBjb25zdCB0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpO1xuICAgIGNvbnN0IGJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhZGdlJyk7XG4gICAgY29uc3QgYm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5Jyk7XG4gICAgY29uc3QgZm9vdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWZvb3RlcicpO1xuICAgIGlmICghdGl0bGUgfHwgIWJhZGdlIHx8ICFib2R5IHx8ICFmb290ZXIpIHJldHVybjtcblxuICAgIHRpdGxlLnRleHRDb250ZW50ID0gJ01laWppIEVjb25vbWljcyAmIEhpc3RvcnkgR2xvc3NhcnknO1xuICAgIGJhZGdlLnRleHRDb250ZW50ID0gJ0tcdTIwMTMxMiBHVUlERSc7XG5cbiAgICBjb25zdCBvcmRlcmVkID0gWy4uLkdMT1NTQVJZXTtcbiAgICBpZiAoZm9jdXNUZXJtSWQpIHtcbiAgICAgIG9yZGVyZWQuc29ydCgoYSwgYikgPT4gKGEuaWQgPT09IGZvY3VzVGVybUlkID8gLTEgOiBiLmlkID09PSBmb2N1c1Rlcm1JZCA/IDEgOiAwKSk7XG4gICAgfVxuXG4gICAgYm9keS5pbm5lckhUTUwgPSBvcmRlcmVkXG4gICAgICAubWFwKFxuICAgICAgICAoZykgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIiAke2cuaWQgPT09IGZvY3VzVGVybUlkID8gJ3N0eWxlPVwiYmFja2dyb3VuZDojZWVmNWZiO3BhZGRpbmc6OHB4O2JvcmRlci1yYWRpdXM6NnB4O1wiJyA6ICcnfT5cbiAgICAgICAgPGg0PiR7Zy50ZXJtfTwvaDQ+XG4gICAgICAgIDxwPiR7Zy5kZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1yZWFsXCI+UmVhbC1Xb3JsZCBDb25uZWN0aW9uOiAke2cucmVhbFdvcmxkfTwvcD5cbiAgICAgIDwvZGl2PlxuICAgIGBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGZvb3Rlci5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBjbG9zZUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGNsb3NlQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBjbG9zZUJ0bi5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgIGNsb3NlQnRuLnRleHRDb250ZW50ID0gJ0Nsb3NlIEdsb3NzYXJ5JztcbiAgICBjbG9zZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG1laWppQXVkaW8ucGxheVNmeCgnY29pbicpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgZm9vdGVyLmFwcGVuZENoaWxkKGNsb3NlQnRuKTtcblxuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LmFkZCgnbW9kYWwtb3BlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpPy5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH1cblxuICBzaG93RmluYWxSZXBvcnQoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWxLaW5kID0gJ3JlcG9ydCc7XG4gICAgdGhpcy5jbGVhckhpZ2hsaWdodCgpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1kb2NrJyk/LmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcblxuICAgIG1laWppQXVkaW8ucGxheVNmeChzdGF0ZS52aWN0b3J5ID8gJ21pbGVzdG9uZScgOiAnYWxlcnQnKTtcblxuICAgIGNvbnN0IHRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJyk7XG4gICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFkZ2UnKTtcbiAgICBjb25zdCBib2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJvZHknKTtcbiAgICBjb25zdCBmb290ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZm9vdGVyJyk7XG4gICAgaWYgKCF0aXRsZSB8fCAhYmFkZ2UgfHwgIWJvZHkgfHwgIWZvb3RlcikgcmV0dXJuO1xuXG4gICAgdGl0bGUudGV4dENvbnRlbnQgPSBzdGF0ZS52aWN0b3J5XG4gICAgICA/IGAxODk4IE1laWppIEVyYSBSZXBvcnQgXHUyMDE0IEdyYWRlICR7c3RhdGUuZ3JhZGV9YFxuICAgICAgOiBgTW9kZXJuaXphdGlvbiBIYWx0ZWQgKCR7c3RhdGUueWVhcn0pYDtcbiAgICBiYWRnZS50ZXh0Q29udGVudCA9IHN0YXRlLnZpY3RvcnkgPyBgU0NPUkU6ICR7c3RhdGUuc2NvcmV9YCA6ICdDUklTSVMgUkVQT1JUJztcblxuICAgIGJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPHA+PHN0cm9uZz4ke3N0YXRlLmVuZFJlYXNvbn08L3N0cm9uZz48L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+PGRpdiBjbGFzcz1cImxibFwiPk5hdGlvbmFsIFNvdmVyZWlnbnR5PC9kaXY+PGRpdiBjbGFzcz1cInZhbFwiPiR7c3RhdGUuc292ZXJlaWdudHl9JTwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj48ZGl2IGNsYXNzPVwibGJsXCI+R0RQIEluZGV4ICgxODY4ID0gMTAwKTwvZGl2PjxkaXYgY2xhc3M9XCJ2YWxcIj4ke3N0YXRlLmdkcEluZGV4fTwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj48ZGl2IGNsYXNzPVwibGJsXCI+VW5pdmVyc2FsIExpdGVyYWN5PC9kaXY+PGRpdiBjbGFzcz1cInZhbFwiPiR7c3RhdGUubGl0ZXJhY3l9JTwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj48ZGl2IGNsYXNzPVwibGJsXCI+UmFpbCAmYW1wOyBTaGlweWFyZHM8L2Rpdj48ZGl2IGNsYXNzPVwidmFsXCI+JHtzdGF0ZS5yYWlsfSUgLyAke3N0YXRlLnNoaXB5YXJkc30lPC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPjxkaXYgY2xhc3M9XCJsYmxcIj5FeHBvcnQgU2lsayBRdWFsaXR5PC9kaXY+PGRpdiBjbGFzcz1cInZhbFwiPiR7c3RhdGUuc2lsa1F1YWxpdHl9JTwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj48ZGl2IGNsYXNzPVwibGJsXCI+VHJlYXN1cnkgLyBEZWJ0PC9kaXY+PGRpdiBjbGFzcz1cInZhbFwiPlx1MDBBNSR7c3RhdGUudHJlYXN1cnl9TSAvIFx1MDBBNSR7c3RhdGUuZGVidH1NPC9kaXY+PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveFwiPlxuICAgICAgICA8c3Ryb25nPkhpc3RvcmljYWwgQ29tcGFyaXNvbiAoMTg2OFx1MjAxMzE4OTgpOjwvc3Ryb25nPiBJbiByZWFsIGhpc3RvcnksIE1laWppIEphcGFuIHJhaXNlZCBwcmltYXJ5IHNjaG9vbCBhdHRlbmRhbmNlIGFib3ZlIDkwJSwgYnVpbHQgdGhvdXNhbmRzIG9mIG1pbGVzIG9mIHJhaWx3YXlzIGFuZCB0ZWxlZ3JhcGhzLCBiZWNhbWUgdGhlIHdvcmxkXHUyMDE5cyB0b3AgcmF3IHNpbGsgZXhwb3J0ZXIsIGFuZCByZW5lZ290aWF0ZWQgdW5lcXVhbCBXZXN0ZXJuIHRyZWF0aWVzIGJ5IHRoZSAxODkwc1x1MjAxNHNob3dpbmcgaG93IGVkdWNhdGlvbiwgaW5mcmFzdHJ1Y3R1cmUsIGFuZCBmaXNjYWwgZGlzY2lwbGluZSB0cmFuc2Zvcm0gYW4gZWNvbm9teSBpbiBvbmUgZ2VuZXJhdGlvbi5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBmb290ZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgcmVwbGF5QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgcmVwbGF5QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICByZXBsYXlCdG4uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICByZXBsYXlCdG4udGV4dENvbnRlbnQgPSAnUGxhbiBBZ2FpbiAoMTg2OCknO1xuICAgIHJlcGxheUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG1laWppQXVkaW8ucGxheVNmeCgnc3RhbXAnKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCk7XG4gICAgfSk7XG4gICAgZm9vdGVyLmFwcGVuZENoaWxkKHJlcGxheUJ0bik7XG5cbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5hZGQoJ21vZGFsLW9wZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKT8uY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsS2luZCA9ICdub25lJztcbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoJ21vZGFsLW9wZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKT8uY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IG1laWppQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IE1laWppUGFub3JhbWEgfSBmcm9tICcuL3Bhbm9yYW1hJztcbmltcG9ydCB7IGFkdmFuY2VUdXJuLCBjcmVhdGVJbml0aWFsU3RhdGUsIHNldEJ1ZGdldEFsbG9jYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgQnVkZ2V0S2V5LCBHYW1lSGFuZGxlLCBHYW1lU3RhdGUsIFNhdmVkUHJvZmlsZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTWVpamlVSSB9IGZyb20gJy4vdWknO1xuXG5jb25zdCBERUZBVUxUX1BST0ZJTEU6IFNhdmVkUHJvZmlsZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0R3JhZGU6ICdDJyxcbiAgcnVuc0NvbXBsZXRlZDogMCxcbn07XG5cbmxldCBzdGF0ZTogR2FtZVN0YXRlID0gY3JlYXRlSW5pdGlhbFN0YXRlKHRydWUpO1xubGV0IHByb2ZpbGU6IFNhdmVkUHJvZmlsZSA9IHsgLi4uREVGQVVMVF9QUk9GSUxFIH07XG5sZXQgcGFub3JhbWE6IE1laWppUGFub3JhbWEgfCBudWxsID0gbnVsbDtcbmxldCB1aTogTWVpamlVSSB8IG51bGwgPSBudWxsO1xubGV0IHBhdXNlZCA9IGZhbHNlO1xubGV0IGxhc3RGcmFtZU1zID0gMDtcblxuZnVuY3Rpb24gc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICBzY3JlZW46IHN0YXRlLnNjcmVlbixcbiAgICBzY29yZTogc3RhdGUuc2NvcmUsXG4gICAgbGl2ZXM6IE1hdGgubWF4KDAsIDEwMCAtIHN0YXRlLnVucmVzdCksXG4gICAgdHVybjogc3RhdGUudHVybixcbiAgICB5ZWFyOiBzdGF0ZS55ZWFyLFxuICAgIHRyZWFzdXJ5OiBzdGF0ZS50cmVhc3VyeSxcbiAgICBkZWJ0OiBzdGF0ZS5kZWJ0LFxuICAgIHNvdmVyZWlnbnR5OiBzdGF0ZS5zb3ZlcmVpZ250eSxcbiAgICB1bnJlc3Q6IHN0YXRlLnVucmVzdCxcbiAgICBsaXRlcmFjeTogc3RhdGUubGl0ZXJhY3ksXG4gICAgcmFpbDogc3RhdGUucmFpbCxcbiAgICBzaGlweWFyZHM6IHN0YXRlLnNoaXB5YXJkcyxcbiAgICBzaWxrUXVhbGl0eTogc3RhdGUuc2lsa1F1YWxpdHksXG4gICAgZm9vZFN0YWJpbGl0eTogc3RhdGUuZm9vZFN0YWJpbGl0eSxcbiAgICBnZHBJbmRleDogc3RhdGUuZ2RwSW5kZXgsXG4gICAgdHV0b3JpYWxTdGVwOiBzdGF0ZS50dXRvcmlhbFN0ZXAsXG4gICAgcGxheWVyOiB7IHg6IHN0YXRlLnR1cm4sIHk6IHN0YXRlLnNvdmVyZWlnbnR5IH0sXG4gIH07XG59XG5cbmZ1bmN0aW9uIHJlbmRlckFsbCgpOiB2b2lkIHtcbiAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICB1aT8ucmVuZGVyKHN0YXRlKTtcbiAgcGFub3JhbWE/LnJlbmRlcihzdGF0ZSk7XG59XG5cbmZ1bmN0aW9uIHN0YXJ0TmV3UnVuKHdpdGhUdXRvcmlhbDogYm9vbGVhbik6IHZvaWQge1xuICBzdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZSh3aXRoVHV0b3JpYWwpO1xuICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gIHVpPy5jbG9zZU1vZGFsKCk7XG4gIHJlbmRlckFsbCgpO1xufVxuXG5mdW5jdGlvbiBoYW5kbGVFbmFjdFR1cm4oKTogdm9pZCB7XG4gIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdGF0ZS5hY3RpdmVFdmVudCAhPT0gbnVsbCkgcmV0dXJuO1xuXG4gIC8vIERpc21pc3MgdHV0b3JpYWwgYXV0b21hdGljYWxseSBvbmNlIHBsYXllciBlbmFjdHMgVHVybiAxXG4gIGlmIChzdGF0ZS50dXRvcmlhbFN0ZXAgPj0gMCkge1xuICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA9IC0xO1xuICB9XG5cbiAgbWVpamlBdWRpby5wbGF5U2Z4KCdzdGFtcCcpO1xuICBjb25zdCByZXN1bHQgPSBhZHZhbmNlVHVybihzdGF0ZSk7XG4gIHBhbm9yYW1hPy50cmlnZ2VyVHVybkZlZWRiYWNrKHJlc3VsdC5kZWx0YXMpO1xuICByZW5kZXJBbGwoKTtcblxuICBjb25zdCBpc0dhbWVPdmVyID0gKHN0YXRlLnNjcmVlbiBhcyBzdHJpbmcpID09PSAnZ2FtZW92ZXInO1xuICBpZiAoaXNHYW1lT3Zlcikge1xuICAgIGlmIChzdGF0ZS52aWN0b3J5ICYmIHN0YXRlLnNjb3JlID4gcHJvZmlsZS5iZXN0U2NvcmUpIHtcbiAgICAgIHByb2ZpbGUuYmVzdFNjb3JlID0gc3RhdGUuc2NvcmU7XG4gICAgICBwcm9maWxlLmJlc3RHcmFkZSA9IHN0YXRlLmdyYWRlO1xuICAgIH1cbiAgICBpZiAoc3RhdGUudmljdG9yeSkge1xuICAgICAgcHJvZmlsZS5ydW5zQ29tcGxldGVkICs9IDE7XG4gICAgfVxuICAgIHZvaWQgc2F2ZVN0YXRlKCdtZWlqaV9wcm9maWxlX3YxJywgcHJvZmlsZSk7XG4gICAgdWk/LnVwZGF0ZUJlc3RSZWNvcmQocHJvZmlsZSk7XG4gICAgdWk/LnNob3dGaW5hbFJlcG9ydChzdGF0ZSk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKHJlc3VsdC50cmlnZ2VyZWRFdmVudCAmJiBzdGF0ZS5hY3RpdmVFdmVudCkge1xuICAgIHVpPy5zaG93SGlzdG9yaWNhbEV2ZW50KHN0YXRlLmFjdGl2ZUV2ZW50LCBzdGF0ZSwgKG91dGNvbWUpID0+IHtcbiAgICAgIHN0YXRlLmxhc3RUdXJuU3VtbWFyeSA9IG91dGNvbWU7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9KTtcbiAgfVxufVxuXG5mdW5jdGlvbiByZWdpc3RlcldpbmRvd0dhbWUoKTogdm9pZCB7XG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuOiBzdGF0ZS5zY3JlZW4sXG4gICAgICBzY29yZTogc3RhdGUuc2NvcmUsXG4gICAgICBsaXZlczogMTAwIC0gc3RhdGUudW5yZXN0LFxuICAgICAgdHVybjogc3RhdGUudHVybixcbiAgICAgIHllYXI6IHN0YXRlLnllYXIsXG4gICAgICB0cmVhc3VyeTogc3RhdGUudHJlYXN1cnksXG4gICAgICBkZWJ0OiBzdGF0ZS5kZWJ0LFxuICAgICAgc292ZXJlaWdudHk6IHN0YXRlLnNvdmVyZWlnbnR5LFxuICAgICAgdW5yZXN0OiBzdGF0ZS51bnJlc3QsXG4gICAgICBsaXRlcmFjeTogc3RhdGUubGl0ZXJhY3ksXG4gICAgICByYWlsOiBzdGF0ZS5yYWlsLFxuICAgICAgc2hpcHlhcmRzOiBzdGF0ZS5zaGlweWFyZHMsXG4gICAgICBzaWxrUXVhbGl0eTogc3RhdGUuc2lsa1F1YWxpdHksXG4gICAgICBmb29kU3RhYmlsaXR5OiBzdGF0ZS5mb29kU3RhYmlsaXR5LFxuICAgICAgZ2RwSW5kZXg6IHN0YXRlLmdkcEluZGV4LFxuICAgICAgdHV0b3JpYWxTdGVwOiBzdGF0ZS50dXRvcmlhbFN0ZXAsXG4gICAgICBwbGF5ZXI6IHsgeDogMSwgeTogNTIgfSxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHBhbm9yYW1hPy5zdGVwKGR0LCBzdGF0ZSk7XG4gICAgICB9XG4gICAgICBwYW5vcmFtYT8ucmVuZGVyKHN0YXRlKTtcbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgcGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIHBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnQod2l0aFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICAgIHN0YXJ0TmV3UnVuKHdpdGhUdXRvcmlhbCk7XG4gICAgfSxcbiAgICBlbmFjdFR1cm4oKTogdm9pZCB7XG4gICAgICBoYW5kbGVFbmFjdFR1cm4oKTtcbiAgICB9LFxuICAgIHNldEFsbG9jYXRpb24oa2V5OiBCdWRnZXRLZXksIGFtb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgICBzZXRCdWRnZXRBbGxvY2F0aW9uKHN0YXRlLCBrZXksIGFtb3VudCk7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxuZnVuY3Rpb24gYW5pbWF0aW9uTG9vcChub3dNczogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IGR0ID0gbGFzdEZyYW1lTXMgPT09IDAgPyAxIC8gNjAgOiBNYXRoLm1pbigwLjA1LCAobm93TXMgLSBsYXN0RnJhbWVNcykgLyAxMDAwKTtcbiAgbGFzdEZyYW1lTXMgPSBub3dNcztcblxuICBpZiAoIXBhdXNlZCAmJiBwYW5vcmFtYSkge1xuICAgIHBhbm9yYW1hLnN0ZXAoZHQsIHN0YXRlKTtcbiAgICBwYW5vcmFtYS5yZW5kZXIoc3RhdGUpO1xuICB9XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShhbmltYXRpb25Mb29wKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgdGV4dCByZW5kZXJzIGNsZWFubHlcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbZG9jdW1lbnQuZm9udHMucmVhZHksIG5ldyBQcm9taXNlKChyKSA9PiBzZXRUaW1lb3V0KHIsIDgwMCkpXSk7XG4gIH1cblxuICB2b2lkIG1laWppQXVkaW8uaW5pdCgpO1xuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5vcmFtYS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmIChjYW52YXMpIHtcbiAgICBwYW5vcmFtYSA9IG5ldyBNZWlqaVBhbm9yYW1hKGNhbnZhcyk7XG4gIH1cblxuICB1aSA9IG5ldyBNZWlqaVVJKHtcbiAgICBvblN0YXJ0OiAod2l0aFR1dG9yaWFsKSA9PiBzdGFydE5ld1J1bih3aXRoVHV0b3JpYWwpLFxuICAgIG9uRW5hY3RUdXJuOiAoKSA9PiBoYW5kbGVFbmFjdFR1cm4oKSxcbiAgICBvblJlc3RhcnQ6ICgpID0+IHN0YXJ0TmV3UnVuKGZhbHNlKSxcbiAgICBvblN0YXRlQ2hhbmdlZDogKCkgPT4gcmVuZGVyQWxsKCksXG4gIH0pO1xuXG4gIC8vIExvYWQgc2F2ZWQgcHJvZmlsZSBzYWZlbHlcbiAgdHJ5IHtcbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRQcm9maWxlPignbWVpamlfcHJvZmlsZV92MScsIERFRkFVTFRfUFJPRklMRSk7XG4gICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgcHJvZmlsZSA9IHtcbiAgICAgICAgLi4uREVGQVVMVF9QUk9GSUxFLFxuICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdFNjb3JlKSA/IGxvYWRlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgICBiZXN0R3JhZGU6IHR5cGVvZiBsb2FkZWQuYmVzdEdyYWRlID09PSAnc3RyaW5nJyA/IGxvYWRlZC5iZXN0R3JhZGUgOiAnQycsXG4gICAgICAgIHJ1bnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQucnVuc0NvbXBsZXRlZCkgPyBsb2FkZWQucnVuc0NvbXBsZXRlZCA6IDAsXG4gICAgICB9O1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgcHJvZmlsZSA9IHsgLi4uREVGQVVMVF9QUk9GSUxFIH07XG4gIH1cblxuICB1aS51cGRhdGVCZXN0UmVjb3JkKHByb2ZpbGUpO1xuICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IG1laWppX3Byb2ZpbGVfdjE6IHByb2ZpbGUgfSksIHsgaW50ZXJ2YWxNczogMTUwMDAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgY29udmVuaWVuY2UgKEVzYyBjbG9zZXMgR2xvc3NhcnkvQ29uY2VwdCBtb2RhbClcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIHVpPy5jbG9zZU1vZGFsKCk7XG4gICAgfVxuICB9KTtcblxuICByZWdpc3RlcldpbmRvd0dhbWUoKTtcbiAgcmVuZGVyQWxsKCk7XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShhbmlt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LGNBQWMsT0FBcUI7QUFDMUMsVUFBTSxLQUFLLGdCQUFnQixJQUFJLElBQUksS0FBSyxLQUFLLElBQUksT0FBTyxRQUFRLGVBQWUsR0FBSTtBQUNuRixrQkFBYztBQUVkLFFBQUksQ0FBQyxVQUFVLFVBQVU7QUFDdkIsZUFBUyxLQUFLLElBQUksS0FBSztBQUN2QixlQUFTLE9BQU8sS0FBSztBQUFBLElBQ3ZCO0FBQ0EsMEJBQXNCLGFBQWE7QUFBQSxFQUNyQztBQUVBLGlCQUFlLE9BQXNCO0FBRW5DLFFBQUksU0FBUyxPQUFPLE9BQU87QUFDekIsWUFBTSxRQUFRLEtBQUssQ0FBQyxTQUFTLE1BQU0sT0FBTyxJQUFJLFFBQVEsQ0FBQyxNQUFNLFdBQVcsR0FBRyxHQUFHLENBQUMsQ0FBQyxDQUFDO0FBQUEsSUFDbkY7QUFFQSxTQUFLLFdBQVcsS0FBSztBQUVyQixVQUFNLFNBQVMsU0FBUyxlQUFlLGlCQUFpQjtBQUN4RCxRQUFJLFFBQVE7QUFDVixpQkFBVyxJQUFJLGNBQWMsTUFBTTtBQUFBLElBQ3JDO0FBRUEsU0FBSyxJQUFJLFFBQVE7QUFBQSxNQUNmLFNBQVMsQ0FBQyxpQkFBaUIsWUFBWSxZQUFZO0FBQUEsTUFDbkQsYUFBYSxNQUFNLGdCQUFnQjtBQUFBLE1BQ25DLFdBQVcsTUFBTSxZQUFZLEtBQUs7QUFBQSxNQUNsQyxnQkFBZ0IsTUFBTSxVQUFVO0FBQUEsSUFDbEMsQ0FBQztBQUdELFFBQUk7QUFDRixZQUFNLFNBQVMsTUFBTSxVQUF3QixvQkFBb0IsZUFBZTtBQUNoRixVQUFJLFVBQVUsT0FBTyxXQUFXLFVBQVU7QUFDeEMsa0JBQVU7QUFBQSxVQUNSLEdBQUc7QUFBQSxVQUNILFdBQVcsT0FBTyxTQUFTLE9BQU8sU0FBUyxJQUFJLE9BQU8sWUFBWTtBQUFBLFVBQ2xFLFdBQVcsT0FBTyxPQUFPLGNBQWMsV0FBVyxPQUFPLFlBQVk7QUFBQSxVQUNyRSxlQUFlLE9BQU8sU0FBUyxPQUFPLGFBQWEsSUFBSSxPQUFPLGdCQUFnQjtBQUFBLFFBQ2hGO0FBQUEsTUFDRjtBQUFBLElBQ0YsUUFBUTtBQUNOLGdCQUFVLEVBQUUsR0FBRyxnQkFBZ0I7QUFBQSxJQUNqQztBQUVBLE9BQUcsaUJBQWlCLE9BQU87QUFDM0IscUJBQWlCLE9BQU8sRUFBRSxrQkFBa0IsUUFBUSxJQUFJLEVBQUUsWUFBWSxLQUFNLENBQUM7QUFHN0UsV0FBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsVUFBSSxFQUFFLFFBQVEsVUFBVTtBQUN0QixZQUFJLFdBQVc7QUFBQSxNQUNqQjtBQUFBLElBQ0YsQ0FBQztBQUVELHVCQUFtQjtBQUNuQixjQUFVO0FBQ1YsMEJBQXNCLGFBQWE7QUFBQSxFQUNyQztBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsic3RhdGUiLCAic3RhdGUiLCAic3RhdGUiLCAicHJvZmlsZSIsICJzdGF0ZSJdCn0K
