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

  // src/canvasVfx.ts
  var AtlasCanvasRenderer = class {
    bgCanvas;
    bgCtx;
    vfxCanvas;
    vfxCtx;
    bgImg;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    elapsed = 0;
    paused = false;
    motes = [];
    sparks = [];
    chains = [];
    frictionFlash = 0;
    constructor(bgCanvas, vfxCanvas) {
      this.bgCanvas = bgCanvas;
      const bCtx = bgCanvas.getContext("2d");
      if (!bCtx) throw new Error("Could not initialize atlas background 2D context");
      this.bgCtx = bCtx;
      this.vfxCanvas = vfxCanvas;
      const vCtx = vfxCanvas.getContext("2d");
      if (!vCtx) throw new Error("Could not initialize atlas VFX 2D context");
      this.vfxCtx = vCtx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImg.src = "assets/backgrounds/atlas_table.png";
      this.resize();
      this.initMotes();
    }
    resize() {
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const c of [this.bgCanvas, this.vfxCanvas]) {
        c.width = Math.round(this.width * this.dpr);
        c.height = Math.round(this.height * this.dpr);
        c.style.width = `${this.width}px`;
        c.style.height = `${this.height}px`;
      }
      this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.vfxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    initMotes() {
      this.motes = [];
      const count = 34;
      for (let i = 0; i < count; i++) {
        this.motes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 8,
          vy: -4 - Math.random() * 10,
          r: 1.2 + Math.random() * 2.2,
          alpha: 0.16 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    setChains(chains) {
      this.chains = chains;
    }
    setPaused(p) {
      this.paused = p;
    }
    spawnHarmonyBurst(points) {
      for (const pt of points) {
        for (let i = 0; i < 16; i++) {
          const angle = Math.PI * 2 * i / 16 + Math.random() * 0.35;
          const speed = 35 + Math.random() * 95;
          this.sparks.push({
            x: pt.x,
            y: pt.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0.9 + Math.random() * 0.45,
            maxLife: 1.35,
            color: i % 2 === 0 ? "#ffe79e" : "#e7b84a",
            size: 2.2 + Math.random() * 2.6
          });
        }
      }
    }
    spawnFrictionBurst(points) {
      this.frictionFlash = 0.65;
      for (const pt of points) {
        for (let i = 0; i < 12; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 40 + Math.random() * 85;
          this.sparks.push({
            x: pt.x,
            y: pt.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0.55 + Math.random() * 0.3,
            maxLife: 0.85,
            color: i % 2 === 0 ? "#ff8b78" : "#e05a47",
            size: 2 + Math.random() * 2.4
          });
        }
      }
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      this.elapsed += clampedDt;
      if (this.frictionFlash > 0) {
        this.frictionFlash = Math.max(0, this.frictionFlash - clampedDt * 1.4);
      }
      for (const m of this.motes) {
        m.x += m.vx * clampedDt;
        m.y += m.vy * clampedDt;
        if (m.y < -10) {
          m.y = this.height + 10;
          m.x = Math.random() * this.width;
        }
        if (m.x < -10) m.x = this.width + 10;
        if (m.x > this.width + 10) m.x = -10;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= clampedDt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.vx *= 0.94;
        s.vy *= 0.94;
      }
    }
    render() {
      this.renderBackground();
      this.renderVfx();
    }
    renderBackground() {
      const ctx = this.bgCtx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
        const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let offsetX = 0;
        let offsetY = 0;
        if (viewAspect > imgAspect) {
          drawH = w / imgAspect;
          offsetY = (h - drawH) * 0.5;
        } else {
          drawW = h * imgAspect;
          offsetX = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImg, offsetX, offsetY, drawW, drawH);
        ctx.fillStyle = "rgba(10, 16, 28, 0.42)";
        ctx.fillRect(0, 0, w, h);
      } else {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
        grad.addColorStop(0, "#1a2740");
        grad.addColorStop(1, "#0d1422");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.save();
      ctx.translate(w * 0.5, h * 0.54);
      ctx.rotate(this.elapsed * 0.02);
      ctx.strokeStyle = "rgba(231, 184, 74, 0.08)";
      ctx.lineWidth = 1;
      const baseR = Math.min(w, h) * 0.34;
      ctx.beginPath();
      ctx.arc(0, 0, baseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([6, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      for (const m of this.motes) {
        const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 2.1 + m.phase);
        ctx.fillStyle = `rgba(247, 214, 134, ${(m.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    renderVfx() {
      const ctx = this.vfxCtx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      for (const chain of this.chains) {
        if (chain.points.length < 2) continue;
        this.drawChain(ctx, chain);
      }
      for (const s of this.sparks) {
        const t = Math.max(0, s.life / s.maxLife);
        ctx.save();
        ctx.globalAlpha = t;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.5 + 0.5 * t), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (this.frictionFlash > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(224, 90, 71, ${(this.frictionFlash * 0.55).toFixed(3)})`;
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.restore();
      }
    }
    drawChain(ctx, chain) {
      const pts = chain.points;
      const isLocked = chain.style === "locked";
      const isFriction = chain.style === "friction";
      const outerColor = isFriction ? "rgba(224, 90, 71, 0.82)" : isLocked ? "rgba(231, 184, 74, 0.92)" : "rgba(244, 200, 92, 0.72)";
      const coreColor = isFriction ? "#ffd1c9" : isLocked ? "#fff3c4" : "#ffe28a";
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const sx = a.rightX;
        const sy = a.y;
        const ex = b.leftX;
        const ey = b.y;
        const cpx = (sx + ex) * 0.5;
        const cpy = (sy + ey) * 0.5 + (isLocked ? -8 : -12);
        ctx.strokeStyle = outerColor;
        ctx.lineWidth = isLocked ? 5.5 : 4;
        ctx.shadowColor = isFriction ? "#e05a47" : "#f4c44e";
        ctx.shadowBlur = isLocked ? 16 : 10;
        if (!isLocked && !isFriction) {
          ctx.setLineDash([7, 5]);
          ctx.lineDashOffset = -this.elapsed * 26;
        } else {
          ctx.setLineDash([]);
        }
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cpx, cpy, ex, ey);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.setLineDash([]);
        ctx.strokeStyle = coreColor;
        ctx.lineWidth = isLocked ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cpx, cpy, ex, ey);
        ctx.stroke();
        if (isLocked) {
          const pulseT = (this.elapsed * 0.65 + i * 0.28) % 1;
          const inv = 1 - pulseT;
          const px = inv * inv * sx + 2 * inv * pulseT * cpx + pulseT * pulseT * ex;
          const py = inv * inv * sy + 2 * inv * pulseT * cpy + pulseT * pulseT * ey;
          ctx.fillStyle = "#fff9df";
          ctx.shadowColor = "#ffe28a";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const drawPin = (px, py) => {
        ctx.shadowColor = isFriction ? "#e05a47" : "#f4c44e";
        ctx.shadowBlur = 10;
        ctx.fillStyle = isFriction ? "#e05a47" : "#e7b84a";
        ctx.beginPath();
        ctx.arc(px, py, isLocked ? 5.2 : 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fff8dc";
        ctx.beginPath();
        ctx.arc(px, py, 2.1, 0, Math.PI * 2);
        ctx.fill();
      };
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        if (i > 0) drawPin(pt.leftX, pt.y);
        if (i < pts.length - 1) drawPin(pt.rightX, pt.y);
      }
      ctx.restore();
    }
  };

  // src/data.ts
  var ERAS = [
    {
      id: "print",
      name: "Printing Press",
      shortName: "Print",
      span: "c. 1440s\u20131550",
      color: "#c44a3c",
      icon: "assets/sprites/era_print.png"
    },
    {
      id: "science",
      name: "Scientific Revolution",
      shortName: "Science",
      span: "c. 1540s\u20131700",
      color: "#3a7bb8",
      icon: "assets/sprites/era_science.png"
    },
    {
      id: "steam",
      name: "Industrial Steam Age",
      shortName: "Steam",
      span: "c. 1760s\u20131870s",
      color: "#c9862c",
      icon: "assets/sprites/era_steam.png"
    },
    {
      id: "digital",
      name: "Modern Digital Era",
      shortName: "Digital",
      span: "c. 1970s\u2013Present",
      color: "#27947d",
      icon: "assets/sprites/era_digital.png"
    }
  ];
  var VOCABULARY = {
    diffusion: {
      term: "diffusion",
      plainDefinition: "How quickly a new invention, tool, or idea spreads from its birthplace to everyday people.",
      realWorldExample: "Real-world example: Smartphones diffused to billions of people in under 15 years, while early printing took about 50 years to cross Europe."
    },
    literacy: {
      term: "literacy",
      plainDefinition: "The ability to read, write, and evaluate information thoughtfully\u2014including books, charts, and online media.",
      realWorldExample: "Real-world example: Checking whether a viral news post cites reliable evidence is modern media literacy."
    },
    empiricism: {
      term: "empiricism",
      plainDefinition: "Learning by direct observation, measurement, and repeatable experiments rather than guessing or relying only on old authority.",
      realWorldExample: "Real-world example: Testing which paper airplane wing shape flies farthest and recording the distances."
    },
    automation: {
      term: "automation",
      plainDefinition: "Using machines, engines, or software to perform tasks that human workers used to do by hand.",
      realWorldExample: "Real-world example: Power looms weaving cloth automatically, or software sorting warehouse packages."
    },
    backlash: {
      term: "backlash",
      plainDefinition: "Strong public pushback or protest from people who feel threatened, left behind, or harmed by rapid change.",
      realWorldExample: "Real-world example: Skilled artisans protesting new machines that suddenly cut their wages or jobs."
    },
    "civic institution": {
      term: "civic institution",
      plainDefinition: "A shared public system, law, or organization\u2014like public schools, libraries, courts, or safety boards\u2014that helps society stay fair and stable.",
      realWorldExample: "Real-world example: Public libraries give every student free access to books and computers regardless of family income."
    },
    "peer review": {
      term: "peer review",
      plainDefinition: "Having independent experts check a claim or experiment before it is published so errors and bias get caught early.",
      realWorldExample: "Real-world example: Medical researchers sharing data with outside labs before approving a new treatment."
    },
    guild: {
      term: "guild",
      plainDefinition: "A historic association of skilled craftspeople who trained apprentices, set quality rules, and protected their trade.",
      realWorldExample: "Real-world example: Medieval book-copying scribes belonged to guilds that controlled how manuscripts were made."
    },
    standardization: {
      term: "standardization",
      plainDefinition: "Agreeing on shared measurements, parts, or rules so tools and systems work together smoothly everywhere.",
      realWorldExample: "Real-world example: Standard railway track widths and USB-C cables let different makers connect seamlessly."
    },
    algorithm: {
      term: "algorithm",
      plainDefinition: "A step-by-step set of rules a computer follows to sort, recommend, or decide what appears on your screen.",
      realWorldExample: "Real-world example: A video app deciding which clip to play next based on what keeps viewers watching."
    },
    monopoly: {
      term: "monopoly",
      plainDefinition: "When one company or group controls almost an entire market, leaving consumers and workers with few alternatives.",
      realWorldExample: "Real-world example: When a single railroad or digital platform sets fees with no real competitors."
    }
  };
  var MATRIX_ROWS = [
    {
      id: "causal_drivers",
      index: 0,
      title: "Causal Drivers",
      shortSubtitle: "What sparked the leap?",
      thesisPrompt: "Link the breakthrough in each era that dramatically lowered the cost of copying ideas or scaling human work.",
      harmonySummary: "Every revolution begins when a new tool collapses the cost of repeating a vital task\u2014whether printing words, testing nature, powering machines, or transmitting data.",
      cardsByEra: {
        print: [
          {
            id: "cd_print_match",
            eraId: "print",
            title: "Movable Metal Type",
            description: "Reusable metal letters let workshops print hundreds of sheets a day, boosting {literacy} and {diffusion}.",
            isMatch: true,
            impactHint: "Slashes book cost by ~80%"
          },
          {
            id: "cd_print_decoy",
            eraId: "print",
            title: "Royal Wax Seals",
            description: "Ornate wax stamps proved a letter came from a ruler, keeping official documents rare and tightly guarded.",
            isMatch: false,
            impactHint: "Restricts copying to palaces",
            mismatchReason: "Wax seals verified rarity rather than lowering the cost of making copies for everyday readers.",
            debateSpeakerA: {
              role: "Master Scribe",
              quote: "Rare, hand-sealed scrolls protect accuracy! Cheap copies will flood the town with errors."
            },
            debateSpeakerB: {
              role: "Town Printer",
              quote: "Only movable metal type makes books affordable enough for students and merchants to own."
            },
            debateResolutions: [
              {
                title: "Focus on Cost-Cutting Replication",
                description: "Acknowledge that the Printing Press revolutionized history by making copies fast and affordable.",
                clue: "Look for the tool in the Printing Press column that multiplies pages rapidly.",
                trustDelta: 4
              },
              {
                title: "Keep Seals for Ceremonies Only",
                description: "Separate legal authentication from mass publishing so both stay clear.",
                clue: "Movable Metal Type is the true cost-cutting causal driver here.",
                trustDelta: 3
              }
            ]
          }
        ],
        science: [
          {
            id: "cd_science_decoy",
            eraId: "science",
            title: "Secret Alchemical Ciphers",
            description: "Private coded notebooks hid mystical recipes so rival scholars could never repeat the work.",
            isMatch: false,
            impactHint: "Blocks repeatable testing",
            mismatchReason: "Secrecy kept knowledge locked away; the Scientific Revolution surged because experiments became open and repeatable.",
            debateSpeakerA: {
              role: "Secret Alchemist",
              quote: "Why share hard-won formulas with strangers when coded journals protect my prestige?"
            },
            debateSpeakerB: {
              role: "Natural Philosopher",
              quote: "Without open measurements and repeatable tests, nobody can verify what is actually true!"
            },
            debateResolutions: [
              {
                title: "Champion Open Repeatable Tests",
                description: "Agree that shared tools and observable evidence drove the scientific leap.",
                clue: "In Scientific Revolution, pick the card featuring shared instruments and empiricism.",
                trustDelta: 4
              },
              {
                title: "Publish Clear Lab Notebooks",
                description: "Require scholars to record measurements clearly so others can test them.",
                clue: 'Choose "Shared Instruments & Method" to match the cross-era pattern.',
                trustDelta: 3
              }
            ]
          },
          {
            id: "cd_science_match",
            eraId: "science",
            title: "Shared Instruments & Method",
            description: "Telescopes, barometers, and {empiricism} let scholars test nature and replicate results anywhere.",
            isMatch: true,
            impactHint: "Turns discovery into a repeatable system"
          }
        ],
        steam: [
          {
            id: "cd_steam_match",
            eraId: "steam",
            title: "Coal-Powered Steam Engines",
            description: "Converting coal heat into steady rotary power drove {automation} in mills far from river rapids.",
            isMatch: true,
            impactHint: "Scales mechanical power anywhere"
          },
          {
            id: "cd_steam_decoy",
            eraId: "steam",
            title: "Seasonal Windmill Tolls",
            description: "Local wooden windmills depended on calm or gusty weather and ground grain for one village at a time.",
            isMatch: false,
            impactHint: "Limited by weather & location",
            mismatchReason: "Weather-bound windmills existed for centuries; steam engines broke geographic limits by supplying power on demand.",
            debateSpeakerA: {
              role: "Parish Mill Warden",
              quote: "Our village windmill has served generations without coal smoke or iron boilers!"
            },
            debateSpeakerB: {
              role: "Steam Engineer",
              quote: "Wind stops when skies go calm\u2014coal-fired steam runs pumps and looms day and night."
            },
            debateResolutions: [
              {
                title: "Identify On-Demand Power",
                description: "Recognize that reliable rotary steam power is what scaled industrial production.",
                clue: 'Select "Coal-Powered Steam Engines" in the Industrial Steam Age column.',
                trustDelta: 4
              },
              {
                title: "Compare Output & Reliability",
                description: "Track how steady fuel energy multiplied output compared to seasonal wind.",
                clue: "Match the energy breakthrough that freed workshops from weather.",
                trustDelta: 3
              }
            ]
          }
        ],
        digital: [
          {
            id: "cd_digital_decoy",
            eraId: "digital",
            title: "Locked Filing Cabinets",
            description: "Steel paper-archive rooms kept records in one building where only on-site clerks could read them.",
            isMatch: false,
            impactHint: "Slow physical retrieval",
            mismatchReason: "Paper filing rooms kept data stationary; microchips and packet networks collapsed the cost of copying information globally.",
            debateSpeakerA: {
              role: "Paper Archivist",
              quote: "Physical folders never crash and stay safe behind a brass lock and key."
            },
            debateSpeakerB: {
              role: "Network Architect",
              quote: "Digital packets let a classroom across the world read the same library in milliseconds."
            },
            debateResolutions: [
              {
                title: "Trace Digital Cost Collapse",
                description: "Confirm that silicon chips and global networks drove the digital leap.",
                clue: 'Choose "Microchips & Packet Networks" in the Modern Digital Era column.',
                trustDelta: 4
              },
              {
                title: "Bridge Archives & Networks",
                description: "Digitize records so communities keep reliability while gaining instant sharing.",
                clue: "Look for the card about silicon circuits and global fiber cables.",
                trustDelta: 3
              }
            ]
          },
          {
            id: "cd_digital_match",
            eraId: "digital",
            title: "Microchips & Packet Networks",
            description: "Silicon circuits and global cables run {algorithm} code and copy data worldwide for pennies.",
            isMatch: true,
            impactHint: "Near-zero cost to copy data"
          }
        ]
      },
      stabilizationTitle: "Stabilize Knowledge Access",
      stabilizationPrompt: "Your first cross-era pattern is locked! Now apply a real-world civic policy to keep newly affordable tools open and trustworthy.",
      policies: [
        {
          id: "pol_row1_open",
          title: "Public Reading Rooms & Open Charters",
          description: "Fund community access points so students and workers\u2014not just wealthy patrons\u2014can learn the new tools.",
          realWorldLink: "Real-World Parallel: Public libraries and school broadband grants.",
          literacyDelta: 14,
          laborDelta: 6,
          trustDelta: 10,
          insightBonus: 120,
          isRecommended: true
        },
        {
          id: "pol_row1_guild",
          title: "Strict License Fees on Workshops",
          description: "Charge steep permits for every new press, lab, or server to slow down disruption.",
          realWorldLink: "Real-World Parallel: Heavy licensing barriers that slow small innovators.",
          literacyDelta: 4,
          laborDelta: 10,
          trustDelta: -4,
          insightBonus: 80,
          isRecommended: false
        }
      ],
      rewardBuff: {
        id: "archival_lens",
        name: "Archival Lens",
        shortDesc: "+25% Insight on locks",
        wizardExplanation: "Stabilizing an institution earns permanent Research Buffs! Your new Archival Lens boosts Insight points by +25% on all future pattern locks."
      }
    },
    {
      id: "speed_diffusion",
      index: 1,
      title: "Speed of Diffusion",
      shortSubtitle: "How fast did it spread?",
      thesisPrompt: "Link how each revolution accelerated {diffusion}\u2014jumping from isolated elites to wide public networks faster than before.",
      harmonySummary: "Each era compressed distance and time: decades by print trade routes, weeks by science journals, hours by rail and telegraph, and seconds by digital networks.",
      cardsByEra: {
        print: [
          {
            id: "sd_print_match",
            eraId: "print",
            title: "Decades Along Trade Routes",
            description: "Within 50 years, workshops opened across 200+ towns, spreading books in everyday spoken languages.",
            isMatch: true,
            impactHint: "200+ towns in 50 years"
          },
          {
            id: "sd_print_decoy",
            eraId: "print",
            title: "Chained Abbey Volumes",
            description: "Hand-copied Latin books stayed chained to quiet monastery desks for centuries.",
            isMatch: false,
            impactHint: "Stagnant circulation",
            mismatchReason: "Chained manuscripts describe the slow pre-print world, not the rapid trade-route diffusion of printed books.",
            debateSpeakerA: {
              role: "Abbey Librarian",
              quote: "Chaining rare volumes keeps them safe from theft for generations."
            },
            debateSpeakerB: {
              role: "Book Peddler",
              quote: "Printed pamphlets travel down river markets in weeks\u2014ordinary families can finally read!"
            },
            debateResolutions: [
              {
                title: "Track Active Trade Diffusion",
                description: "Compare how printed books jumped from city to city along commercial routes.",
                clue: 'Pick "Decades Along Trade Routes" in the Printing Press column.',
                trustDelta: 4
              },
              {
                title: "Support Vernacular Reading",
                description: "Note how printing in everyday languages sped up literacy across towns.",
                clue: "Choose the card showing 200+ towns adopting presses.",
                trustDelta: 3
              }
            ]
          }
        ],
        science: [
          {
            id: "sd_science_match",
            eraId: "science",
            title: "Printed Journals & Letters",
            description: "Academy journals and {peer review} letters shared new star charts and lab notes across borders in weeks.",
            isMatch: true,
            impactHint: "Cross-border updates in weeks"
          },
          {
            id: "sd_science_decoy",
            eraId: "science",
            title: "Unverified Tavern Rumors",
            description: "Word-of-mouth tales drifted from harbor to harbor with no measurements or diagrams.",
            isMatch: false,
            impactHint: "Distorted & slow",
            mismatchReason: "Rumors distorted facts; printed scientific journals and letter networks sped up accurate diffusion.",
            debateSpeakerA: {
              role: "Harbor Storyteller",
              quote: "Everyone loves a dramatic tale\u2014who needs tedious charts and diagrams?"
            },
            debateSpeakerB: {
              role: "Journal Editor",
              quote: "Published diagrams let distant labs check the exact same numbers within a month."
            },
            debateResolutions: [
              {
                title: "Value Published Evidence",
                description: "Recognize that shared journals turned isolated scholars into a fast network.",
                clue: 'Select "Printed Journals & Letters" in the Scientific Revolution column.',
                trustDelta: 4
              },
              {
                title: "Encourage Peer Verification",
                description: "Pair fast sharing with careful review so speed does not spread errors.",
                clue: "Look for the card mentioning academy journals and peer review.",
                trustDelta: 3
              }
            ]
          }
        ],
        steam: [
          {
            id: "sd_steam_decoy",
            eraId: "steam",
            title: "Muddy Seasonal Cart Tracks",
            description: "Horse-drawn wagons bogged down in winter rain, keeping goods trapped inside nearby counties.",
            isMatch: false,
            impactHint: "Blocked by rain & mud",
            mismatchReason: "Muddy cart roads were the old bottleneck that steam railways and telegraphs overcame.",
            debateSpeakerA: {
              role: "Turnpike Collector",
              quote: "Wooden wagons have carried our wool for ages\u2014why lay iron rails through farmland?"
            },
            debateSpeakerB: {
              role: "Rail Dispatcher",
              quote: "Steam locomotives and telegraph wires link ports to inland factories in hours, rain or shine!"
            },
            debateResolutions: [
              {
                title: "Recognize Rail & Wire Speed",
                description: "Connect how iron rail networks and telegraphs compressed national travel.",
                clue: 'Choose "Railways & Telegraph Wires" in the Industrial Steam Age column.',
                trustDelta: 4
              },
              {
                title: "Plan Shared Rail Schedules",
                description: "Standardized timetables turned regional towns into one connected economy.",
                clue: "Pick the card highlighting rail lines and standardization.",
                trustDelta: 3
              }
            ]
          },
          {
            id: "sd_steam_match",
            eraId: "steam",
            title: "Railways & Telegraph Wires",
            description: "Iron rails, {standardization}, and telegraph signals moved goods and market news in hours.",
            isMatch: true,
            impactHint: "National reach in hours"
          }
        ],
        digital: [
          {
            id: "sd_digital_match",
            eraId: "digital",
            title: "Instant Viral Broadcast",
            description: "Smartphones and {algorithm} feeds carry lessons, software, and breaking news to billions in seconds.",
            isMatch: true,
            impactHint: "Global reach in seconds"
          },
          {
            id: "sd_digital_decoy",
            eraId: "digital",
            title: "Annual Print Almanacs",
            description: "Once-a-year reference books updated slowly and arrived by postal carriage.",
            isMatch: false,
            impactHint: "1-year lag time",
            mismatchReason: "Annual almanacs move on a yearly cycle; digital networks diffuse updates in seconds.",
            debateSpeakerA: {
              role: "Almanac Publisher",
              quote: "Once a year is plenty\u2014constant updates just overwhelm readers!"
            },
            debateSpeakerB: {
              role: "Civic Technologist",
              quote: "Instant feeds share emergency alerts and lessons worldwide in seconds, though we must manage accuracy."
            },
            debateResolutions: [
              {
                title: "Compare Speed & Safeguards",
                description: "Acknowledge instant digital reach while noting why fact-checking matters more than ever.",
                clue: 'Select "Instant Viral Broadcast" in the Modern Digital Era column.',
                trustDelta: 4
              },
              {
                title: "Track Network Velocity",
                description: "Notice the cascade: decades \u2192 weeks \u2192 hours \u2192 seconds.",
                clue: "Choose the card describing global reach in seconds.",
                trustDelta: 3
              }
            ]
          }
        ]
      },
      stabilizationTitle: "Stabilize Rapid Information Flow",
      stabilizationPrompt: "Faster diffusion spreads both breakthroughs and rumors. Pick a civic tool to keep high-speed networks reliable.",
      policies: [
        {
          id: "pol_row2_peer",
          title: "Independent Fact-Check & Peer Standards",
          description: "Support transparent source citations, open {peer review}, and clear labels for verified research.",
          realWorldLink: "Real-World Parallel: Academic peer review and community fact-checking desks.",
          literacyDelta: 12,
          laborDelta: 6,
          trustDelta: 14,
          insightBonus: 140,
          isRecommended: true
        },
        {
          id: "pol_row2_unfiltered",
          title: "Speed-First Engagement Boost",
          description: "Reward the fastest-spreading posts without checking accuracy, driving clicks but straining trust.",
          realWorldLink: "Real-World Parallel: Unmoderated viral feeds that prioritize outrage.",
          literacyDelta: 6,
          laborDelta: 4,
          trustDelta: -8,
          insightBonus: 90,
          isRecommended: false
        }
      ],
      rewardBuff: {
        id: "pattern_compass",
        name: "Pattern Compass",
        shortDesc: "Unlocks 1-click Hint & -50% friction loss",
        wizardExplanation: 'You unlocked the Pattern Compass! You can now tap "Pattern Compass" once per row to spotlight a verified card, and friction debates cost half as much Civic Trust.'
      }
    },
    {
      id: "winners_losers",
      index: 2,
      title: "Winners & Losers",
      shortSubtitle: "Who gained & who faced disruption?",
      thesisPrompt: "Link the recurring social tension: new innovators and consumers rise while displaced trades organize {backlash}.",
      harmonySummary: "No major revolution lifts everyone evenly at first. Recognizing who loses livelihoods explains why public backlash happens\u2014and why fair transition policies matter.",
      cardsByEra: {
        print: [
          {
            id: "wl_print_decoy",
            eraId: "print",
            title: "Zero Complaints from Scribes",
            description: "Hand-copying workshops smoothly doubled their wages with no friction or protests.",
            isMatch: false,
            impactHint: "Ignores real job disruption",
            mismatchReason: "Many traditional hand-copyists lost work as presses spread, sparking real guild protests.",
            debateSpeakerA: {
              role: "Guild Scribe",
              quote: "My apprentices spent seven years mastering calligraphy\u2014now a press undercuts us overnight!"
            },
            debateSpeakerB: {
              role: "Historian",
              quote: "History is clearer when we study both the new readers who won and the craftspeople who struggled."
            },
            debateResolutions: [
              {
                title: "Acknowledge Both Sides",
                description: "Record both the rise of town printers and the real anxiety of displaced scribes.",
                clue: 'Select "Printers Rise, Scribes Protest" in the Printing Press column.',
                trustDelta: 4
              },
              {
                title: "Study Guild Transitions",
                description: "Notice how some scribes retrained as editors and bookbinders after early protests.",
                clue: "Pick the card that mentions guild scribes and backlash.",
                trustDelta: 3
              }
            ]
          },
          {
            id: "wl_print_match",
            eraId: "print",
            title: "Printers Rise, Scribes Protest",
            description: "Type-founders and town readers thrived, while hand-copying {guild} scribes organized {backlash}.",
            isMatch: true,
            impactHint: "New readers vs. displaced scribes"
          }
        ],
        science: [
          {
            id: "wl_science_match",
            eraId: "science",
            title: "Experimenters vs. Old Authority",
            description: "Lens makers and navigators gained influence, provoking {backlash} from guardians of ancient dogma.",
            isMatch: true,
            impactHint: "Empirical evidence challenges dogma"
          },
          {
            id: "wl_science_decoy",
            eraId: "science",
            title: "Instant Unanimous Agreement",
            description: "Every council immediately retired old star charts without a single debate or objection.",
            isMatch: false,
            impactHint: "Erases historical debates",
            mismatchReason: "New astronomical and medical evidence triggered intense public debates with entrenched institutions.",
            debateSpeakerA: {
              role: "Traditional Dean",
              quote: "These classical texts have anchored our curriculum for a thousand years\u2014do not overturn them lightly!"
            },
            debateSpeakerB: {
              role: "Observatory Scholar",
              quote: "Look through the telescope yourself! Real measurements force us to update old assumptions."
            },
            debateResolutions: [
              {
                title: "Document the Institutional Clash",
                description: "Show how empirical findings challenged established authorities before gaining acceptance.",
                clue: 'Choose "Experimenters vs. Old Authority" in the Scientific Revolution column.',
                trustDelta: 4
              },
              {
                title: "Encourage Open Demonstration",
                description: "Public experiments helped turn heated backlash into shared curiosity.",
                clue: "Pick the card mentioning lens makers, navigators, and backlash.",
                trustDelta: 3
              }
            ]
          }
        ],
        steam: [
          {
            id: "wl_steam_match",
            eraId: "steam",
            title: "Mill Owners vs. Hand Weavers",
            description: "Factory investors scaled cheap cloth while displaced weavers protested harsh {automation} and long shifts.",
            isMatch: true,
            impactHint: "Cheap goods vs. artisan hardship"
          },
          {
            id: "wl_steam_decoy",
            eraId: "steam",
            title: "Short Leisurely Mill Shifts",
            description: "Early steam factories immediately offered four-hour days and generous pensions to every weaver.",
            isMatch: false,
            impactHint: "Historically inaccurate",
            mismatchReason: "Early industrial mills had grueling hours and low pay until workers and reformers won labor protections.",
            debateSpeakerA: {
              role: "Textile Weaver",
              quote: "Power looms produce cloth ten times faster, leaving our cottage families unable to pay rent."
            },
            debateSpeakerB: {
              role: "Mill Owner",
              quote: "Affordable cloth helps families afford warm coats\u2014but we must address worker conditions."
            },
            debateResolutions: [
              {
                title: "Face the Labor Tension",
                description: "Recognize that industrial productivity came with painful displacement for hand-weavers.",
                clue: 'Select "Mill Owners vs. Hand Weavers" in the Industrial Steam Age column.',
                trustDelta: 4
              },
              {
                title: "Connect Backlash to Reform",
                description: "Understanding worker protests explains why labor laws came next.",
                clue: "Choose the card about displaced weavers protesting harsh automation.",
                trustDelta: 3
              }
            ]
          }
        ],
        digital: [
          {
            id: "wl_digital_decoy",
            eraId: "digital",
            title: "Zero Change to Local Trades",
            description: "Local print newspapers and neighborhood video shops kept record sales with no disruption.",
            isMatch: false,
            impactHint: "Overlooks platform disruption",
            mismatchReason: "Digital platforms reshaped advertising, retail, and routine office jobs just as earlier revolutions reshaped older trades.",
            debateSpeakerA: {
              role: "Local Editor",
              quote: "Online platforms captured our ad revenue\u2014how does a small town keep local journalism alive?"
            },
            debateSpeakerB: {
              role: "Software Builder",
              quote: "Global apps created millions of new remote jobs, but we need fair rules so local communities thrive too."
            },
            debateResolutions: [
              {
                title: "Compare Platform Tradeoffs",
                description: "Spot both the boom in digital creators and the strain on local media and routine jobs.",
                clue: 'Select "Platforms Scale, Local Trades Shift" in the Modern Digital Era column.',
                trustDelta: 4
              },
              {
                title: "Address Market Concentration",
                description: "Watch how digital monopolies echo earlier industrial trusts.",
                clue: "Pick the card mentioning software builders, automation, and local trades.",
                trustDelta: 3
              }
            ]
          },
          {
            id: "wl_digital_match",
            eraId: "digital",
            title: "Platforms Scale, Local Trades Shift",
            description: "Software creators and remote learners boomed while local print shops and routine roles faced {automation} and {monopoly} pressure.",
            isMatch: true,
            impactHint: "Global scale vs. local disruption"
          }
        ]
      },
      stabilizationTitle: "Stabilize Disrupted Workers",
      stabilizationPrompt: "Backlash grows when workers feel abandoned. Choose a real-world policy workflow to help communities adapt fairly.",
      policies: [
        {
          id: "pol_row3_retrain",
          title: "Public Retraining & Safety Compacts",
          description: "Create paid apprenticeships, night schools, and fair workplace safety codes so displaced workers transition into new roles.",
          realWorldLink: "Real-World Parallel: Community college retraining grants & workplace safety boards.",
          literacyDelta: 10,
          laborDelta: 18,
          trustDelta: 12,
          insightBonus: 160,
          isRecommended: true
        },
        {
          id: "pol_row3_ignore",
          title: "Hands-Off Market Shock",
          description: "Leave displaced families to fend for themselves while maximizing short-term output.",
          realWorldLink: "Real-World Parallel: Unbuffered layoffs that deepen community distrust.",
          literacyDelta: 2,
          laborDelta: -10,
          trustDelta: -6,
          insightBonus: 95,
          isRecommended: false
        }
      ],
      rewardBuff: {
        id: "civic_foresight",
        name: "Civic Foresight",
        shortDesc: "+50% Meter gains & Impact Previews",
        wizardExplanation: "You unlocked Civic Foresight! Every future civic reform grants +50% stronger meter boosts, and evidence cards now reveal their real-world impact preview."
      }
    },
    {
      id: "institutional_reforms",
      index: 3,
      title: "Institutional Reforms",
      shortSubtitle: "What civic rules stabilized society?",
      thesisPrompt: "Link the lasting {civic institution} each era built to turn disruption into broad public trust and shared opportunity.",
      harmonySummary: "Technology alone never guarantees progress. Each revolution only became broadly beneficial once communities built civic institutions\u2014libraries, peer review, labor & school laws, and digital rights.",
      cardsByEra: {
        print: [
          {
            id: "ir_print_match",
            eraId: "print",
            title: "Public Libraries & Copyright",
            description: "Towns built public lending libraries, local schools, and author copyright as a lasting {civic institution}.",
            isMatch: true,
            impactHint: "Shared access + creator rights"
          },
          {
            id: "ir_print_decoy",
            eraId: "print",
            title: "Permanent Ban on Metal Type",
            description: "Cities outlawed printing presses forever and ordered all printed books destroyed.",
            isMatch: false,
            impactHint: "Suppresses innovation",
            mismatchReason: "Bans could not stop printing; lasting stability came from libraries, schools, and fair publishing laws.",
            debateSpeakerA: {
              role: "Censor Official",
              quote: "Outlawing every press is the only way to keep public peace!"
            },
            debateSpeakerB: {
              role: "Town Councilor",
              quote: "Bans drive pamphlets underground. Public libraries and clear copyright rules build real civic trust."
            },
            debateResolutions: [
              {
                title: "Build Constructive Guardrails",
                description: "Choose public education and fair author rights over total bans.",
                clue: 'Select "Public Libraries & Copyright" in the Printing Press column.',
                trustDelta: 4
              },
              {
                title: "Expand Civic Literacy",
                description: "Libraries turned printing into a foundation for informed citizens.",
                clue: "Pick the card about public lending libraries and copyright.",
                trustDelta: 3
              }
            ]
          }
        ],
        science: [
          {
            id: "ir_science_decoy",
            eraId: "science",
            title: "Private Royal Astrology",
            description: "Courts replaced public observatories with secret fortune-telling advisors.",
            isMatch: false,
            impactHint: "Abandons public verification",
            mismatchReason: "The Scientific Revolution stabilized through chartered academies and open peer review, not secret fortune-telling.",
            debateSpeakerA: {
              role: "Court Astrologer",
              quote: "Why let the public inspect our charts when private predictions flatter rulers?"
            },
            debateSpeakerB: {
              role: "Academy Fellow",
              quote: "Open societies and peer review let anyone verify facts and build safer bridges and medicine."
            },
            debateResolutions: [
              {
                title: "Uphold Open Academies",
                description: "Chartered scientific societies made evidence a shared public asset.",
                clue: 'Select "Open Academies & Peer Review" in the Scientific Revolution column.',
                trustDelta: 4
              },
              {
                title: "Institutionalize Verification",
                description: "Peer review protects society from biased or unverified claims.",
                clue: "Pick the card mentioning chartered science societies and peer review.",
                trustDelta: 3
              }
            ]
          },
          {
            id: "ir_science_match",
            eraId: "science",
            title: "Open Academies & Peer Review",
            description: "Chartered science societies built {peer review}, shared measurements, and public lectures.",
            isMatch: true,
            impactHint: "Trustworthy open science"
          }
        ],
        steam: [
          {
            id: "ir_steam_match",
            eraId: "steam",
            title: "Labor Laws & Public Schools",
            description: "Communities won child-labor bans, factory safety boards, unions, and free public K\u201312 schooling.",
            isMatch: true,
            impactHint: "Protects families & educates youth"
          },
          {
            id: "ir_steam_decoy",
            eraId: "steam",
            title: "Abolish Safety Inspections",
            description: "Lawmakers closed public classrooms and removed all limits on dangerous mill work.",
            isMatch: false,
            impactHint: "Deepens social crisis",
            mismatchReason: "Removing safeguards worsened unrest; industrial societies stabilized by building labor standards and public schools.",
            debateSpeakerA: {
              role: "Unregulated Speculator",
              quote: "Safety inspections and classrooms cost money\u2014let factories run without rules!"
            },
            debateSpeakerB: {
              role: "Civic Reformer",
              quote: "Healthy, educated citizens build a stronger economy than exhausted child laborers ever could."
            },
            debateResolutions: [
              {
                title: "Invest in Schools & Safety",
                description: "Recognize public schools and labor laws as the stabilizing pillars of the Steam Age.",
                clue: 'Select "Labor Laws & Public Schools" in the Industrial Steam Age column.',
                trustDelta: 4
              },
              {
                title: "Protect Long-Term Stability",
                description: "Fair standards raised living conditions across entire nations.",
                clue: "Pick the card with child-labor bans and free public schooling.",
                trustDelta: 3
              }
            ]
          }
        ],
        digital: [
          {
            id: "ir_digital_match",
            eraId: "digital",
            title: "Data Privacy & Digital Literacy",
            description: "Societies build student privacy laws, {algorithm} audits, and K\u201312 media {literacy} programs.",
            isMatch: true,
            impactHint: "Empowering digital citizens"
          },
          {
            id: "ir_digital_decoy",
            eraId: "digital",
            title: "Zero Online Safeguards",
            description: "Nations ended all consumer privacy protections and cut computer education from schools.",
            isMatch: false,
            impactHint: "Leaves citizens vulnerable",
            mismatchReason: "Just like earlier eras needed libraries and safety laws, the digital era needs privacy rules and digital literacy.",
            debateSpeakerA: {
              role: "Data Broker",
              quote: "Collecting every click with no rules is easier for business\u2014why bother teaching privacy?"
            },
            debateSpeakerB: {
              role: "Civic Educator",
              quote: "Just like public schools answered the Steam Age, digital literacy and privacy laws protect today\u2019s families."
            },
            debateResolutions: [
              {
                title: "Modernize Civic Guardrails",
                description: "Connect historical reforms directly to today\u2019s privacy and media-literacy institutions.",
                clue: 'Select "Data Privacy & Digital Literacy" in the Modern Digital Era column.',
                trustDelta: 4
              },
              {
                title: "Empower Students & Parents",
                description: "Transparent algorithms and strong digital literacy build lasting public trust.",
                clue: "Pick the card about student privacy laws and K\u201312 media literacy.",
                trustDelta: 3
              }
            ]
          }
        ]
      },
      stabilizationTitle: "Ratify the Global Civic Atlas",
      stabilizationPrompt: "All four historical patterns are linked! Choose the guiding principle for your final Macro-Historian Charter.",
      policies: [
        {
          id: "pol_row4_commons",
          title: "Open Knowledge & Shared Opportunity Charter",
          description: "Pair every major technological leap with free public learning, fair worker transitions, and transparent civic oversight.",
          realWorldLink: "Real-World Parallel: Modern K\u201312 STEM + civics curricula and open public data standards.",
          literacyDelta: 18,
          laborDelta: 16,
          trustDelta: 18,
          insightBonus: 220,
          isRecommended: true
        },
        {
          id: "pol_row4_cautious",
          title: "Incremental Regional Pilots",
          description: "Test new civic institutions town by town, measuring literacy and trust before scaling nationally.",
          realWorldLink: "Real-World Parallel: Municipal broadband and local citizen-assembly trials.",
          literacyDelta: 12,
          laborDelta: 12,
          trustDelta: 14,
          insightBonus: 180,
          isRecommended: false
        }
      ],
      rewardBuff: {
        id: "open_commons",
        name: "Open Knowledge Commons",
        shortDesc: "Grand Macro-Historian Mastery",
        wizardExplanation: "You have mapped all four world-transforming eras side by side and stabilized their civic institutions!"
      }
    }
  ];
  var TUTORIAL_STEPS = [
    {
      kicker: "Welcome, Macro-Historian (1 / 3)",
      title: "Four Revolutions, Side by Side",
      body: "This interactive atlas compares four world-changing eras across four rows: Causal Drivers, Speed of Diffusion, Winners & Losers, and Institutional Reforms. Your goal is to uncover the recurring pattern that connects all four columns in each row."
    },
    {
      kicker: "How to Link Patterns (2 / 3)",
      title: "Select 1 Card Per Era & Lock the Gold Line",
      body: "In the active row, pick one historical card in each of the 4 era columns. Glowing gold connection lines will arc between your selections. Tap any dotted-underlined word like {diffusion} or {empiricism} anytime for a plain-English definition!"
    },
    {
      kicker: "Debates, Meters & Research Buffs (3 / 3)",
      title: "Resolve Friction & Stabilize Institutions",
      body: "When all 4 cards match the historical pattern, the row locks in harmony and unlocks a Civic Policy choice that raises Literacy, Labor Stability, and Civic Trust\u2014plus a permanent Research Buff. If cards conflict, a brief Public Debate lets you resolve the tension and learn why!"
    }
  ];

  // src/main.ts
  var SAVE_KEY = "atlas_revolutions_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    activeRowIndex: 0,
    lockedRows: [],
    selectedByRow: {},
    buffs: [],
    meters: { literacy: 40, labor: 45, trust: 45 },
    score: 0,
    frictionCount: 0,
    tutorialDone: false,
    seenWizards: [],
    highScore: 0
  };
  function clampMeter(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function renderRichText(text) {
    const escaped = escapeHtml(text);
    return escaped.replace(/\{([^}]+)\}/g, (_match, rawTerm) => {
      const key = rawTerm.toLowerCase();
      if (!VOCABULARY[key]) return rawTerm;
      return `<span class="vocab-term" tabindex="0" role="button" data-vocab="${escapeHtml(key)}">${escapeHtml(rawTerm)}</span>`;
    });
  }
  var AtlasOfRevolutionsGame = class {
    renderer;
    audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: "atlas_revolutions_mute"
    });
    audioLoaded = false;
    audioUnlocked = false;
    screen = "title";
    state = structuredClone(DEFAULT_SAVE);
    mobileFocusedEra = "print";
    focusedEraIndex = 0;
    tutorialStepIndex = -1;
    hintedCardIds = /* @__PURE__ */ new Set();
    hintUsedRows = /* @__PURE__ */ new Set();
    frictionCardIds = /* @__PURE__ */ new Set();
    paused = false;
    rafId = 0;
    lastTs = 0;
    toastTimer = null;
    unsubscribeAutoSave = null;
    // DOM refs
    uiRoot = document.getElementById("ui-root");
    titleScreen = document.getElementById("title-screen");
    btnStart = document.getElementById("btn-start");
    btnContinue = document.getElementById("btn-continue");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialKicker = document.getElementById("tutorial-kicker");
    tutorialText = document.getElementById("tutorial-text");
    btnTutSkip = document.getElementById("btn-tut-skip");
    btnTutNext = document.getElementById("btn-tut-next");
    hudRowPill = document.getElementById("hud-row-pill");
    hudScore = document.getElementById("hud-score");
    valLiteracy = document.getElementById("val-literacy");
    barLiteracy = document.getElementById("bar-literacy");
    valLabor = document.getElementById("val-labor");
    barLabor = document.getElementById("bar-labor");
    valTrust = document.getElementById("val-trust");
    barTrust = document.getElementById("bar-trust");
    thesisTag = document.getElementById("thesis-tag");
    thesisPrompt = document.getElementById("thesis-prompt");
    buffPills = document.getElementById("buff-pills");
    btnHint = document.getElementById("btn-hint");
    btnVerify = document.getElementById("btn-verify");
    btnGlossary = document.getElementById("btn-glossary");
    btnTutorial = document.getElementById("btn-tutorial");
    btnMute = document.getElementById("btn-mute");
    mobileEraTabs = document.getElementById("mobile-era-tabs");
    matrixScroll = document.getElementById("matrix-scroll");
    matrixGrid = document.getElementById("matrix-grid");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    modalKicker = document.getElementById("modal-kicker");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalExtra = document.getElementById("modal-extra");
    modalFooter = document.getElementById("modal-footer");
    vocabPopover = document.getElementById("vocab-popover");
    vocabPopWord = document.getElementById("vocab-pop-word");
    vocabPopDef = document.getElementById("vocab-pop-def");
    vocabPopExample = document.getElementById("vocab-pop-example");
    vocabPopClose = document.getElementById("vocab-pop-close");
    toastBanner = document.getElementById("toast-banner");
    constructor() {
      const bgCanvas = document.getElementById("atlas-canvas");
      const vfxCanvas = document.getElementById("vfx-canvas");
      this.renderer = new AtlasCanvasRenderer(bgCanvas, vfxCanvas);
      this.bindEvents();
      this.registerWindowHandle();
      this.initAsync();
      this.startLoop();
    }
    async initAsync() {
      try {
        await document.fonts.ready;
      } catch {
      }
      const loaded = await loadState(SAVE_KEY, {});
      if (loaded && typeof loaded === "object" && Array.isArray(loaded.lockedRows)) {
        this.state = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          meters: {
            literacy: clampMeter(loaded.meters?.literacy ?? DEFAULT_SAVE.meters.literacy),
            labor: clampMeter(loaded.meters?.labor ?? DEFAULT_SAVE.meters.labor),
            trust: clampMeter(loaded.meters?.trust ?? DEFAULT_SAVE.meters.trust)
          },
          activeRowIndex: Math.max(
            0,
            Math.min(MATRIX_ROWS.length - 1, Number(loaded.activeRowIndex) || 0)
          ),
          score: Number.isFinite(loaded.score) ? Number(loaded.score) : 0,
          highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0
        };
        if (this.state.lockedRows.length > 0 && this.state.lockedRows.length < MATRIX_ROWS.length) {
          this.btnContinue.style.display = "inline-flex";
        }
      }
      this.updateMuteLabel();
      this.renderAll();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({ [SAVE_KEY]: this.state }),
        { intervalMs: 12e3 }
      );
    }
    async ensureAudioReady() {
      if (!this.audioUnlocked) {
        this.audioUnlocked = true;
        try {
          await this.audio.unlock();
        } catch {
        }
      }
      if (!this.audioLoaded) {
        this.audioLoaded = true;
        await this.audio.load({
          bgm: "assets/audio/atlas_ambient.mp3",
          select: "assets/audio/sfx_select.wav",
          harmony: "assets/audio/sfx_link_harmony.wav",
          friction: "assets/audio/sfx_friction.wav",
          stabilize: "assets/audio/sfx_stabilize.wav",
          page: "assets/audio/sfx_page.wav",
          victory: "assets/audio/sfx_victory.wav"
        });
        if (!this.audio.isMuted()) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
        }
      }
    }
    playSfx(key) {
      if (!this.audioLoaded || this.audio.isMuted()) return;
      this.audio.playSfx(key, { minGapMs: 50 });
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.renderer.resize();
        this.recomputeChains();
      });
      this.matrixScroll.addEventListener("scroll", () => {
        this.recomputeChains();
        this.hideVocabPopover();
      });
      this.btnStart.addEventListener("click", () => {
        void this.startNewGame();
      });
      this.btnContinue.addEventListener("click", () => {
        void this.continueGame();
      });
      this.btnVerify.addEventListener("click", () => {
        void this.ensureAudioReady();
        this.verifyActiveRow();
      });
      this.btnHint.addEventListener("click", () => {
        void this.ensureAudioReady();
        this.usePatternCompass();
      });
      this.btnGlossary.addEventListener("click", () => {
        void this.ensureAudioReady();
        this.playSfx("page");
        this.openGlossaryModal();
      });
      this.btnTutorial.addEventListener("click", () => {
        void this.ensureAudioReady();
        this.playSfx("page");
        this.openTutorialStep(0);
      });
      this.btnMute.addEventListener("click", () => {
        void this.ensureAudioReady().then(() => {
          this.audio.toggleMute();
          if (!this.audio.isMuted()) {
            this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 300 });
          }
          this.updateMuteLabel();
        });
      });
      this.btnTutSkip.addEventListener("click", () => {
        void this.ensureAudioReady();
        this.playSfx("select");
        this.closeTutorialBanner();
      });
      this.btnTutNext.addEventListener("click", () => {
        void this.ensureAudioReady();
        this.playSfx("select");
        if (this.tutorialStepIndex >= TUTORIAL_STEPS.length - 1) {
          this.closeTutorialBanner();
          this.showToast("Select 1 card in each of the 4 era columns!");
        } else {
          this.openTutorialStep(this.tutorialStepIndex + 1);
        }
      });
      this.vocabPopClose.addEventListener("click", () => this.hideVocabPopover());
      document.addEventListener("click", (ev) => {
        const target = ev.target;
        if (!target) return;
        const vocabEl = target.closest(".vocab-term");
        if (vocabEl) {
          ev.stopPropagation();
          void this.ensureAudioReady();
          this.playSfx("page");
          const key = vocabEl.dataset.vocab;
          if (key) this.showVocabPopover(key, vocabEl);
          return;
        }
        if (!target.closest("#vocab-popover")) {
          this.hideVocabPopover();
        }
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape") {
          if (!this.vocabPopover.classList.contains("hidden")) {
            this.hideVocabPopover();
          }
          return;
        }
        if (this.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          void this.startNewGame();
          return;
        }
        if (this.screen !== "playing" || !this.modalBackdrop.classList.contains("hidden")) {
          return;
        }
        const row = this.getActiveRow();
        if (this.isRowLocked(row.id)) return;
        if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
          ev.preventDefault();
          this.focusedEraIndex = (this.focusedEraIndex + 1) % ERAS.length;
          this.mobileFocusedEra = ERAS[this.focusedEraIndex].id;
          const cards = row.cardsByEra[this.mobileFocusedEra];
          if (!this.state.selectedByRow[row.id]?.[this.mobileFocusedEra] && cards[0]) {
            this.selectCard(row.id, this.mobileFocusedEra, cards[0].id);
          } else {
            this.renderAll();
          }
        } else if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
          ev.preventDefault();
          this.focusedEraIndex = (this.focusedEraIndex + ERAS.length - 1) % ERAS.length;
          this.mobileFocusedEra = ERAS[this.focusedEraIndex].id;
          const cards = row.cardsByEra[this.mobileFocusedEra];
          if (!this.state.selectedByRow[row.id]?.[this.mobileFocusedEra] && cards[0]) {
            this.selectCard(row.id, this.mobileFocusedEra, cards[0].id);
          } else {
            this.renderAll();
          }
        } else if (ev.key === "ArrowUp" || ev.key === "ArrowDown" || ev.key === "w" || ev.key === "W" || ev.key === "s" || ev.key === "S" || ev.key === " ") {
          ev.preventDefault();
          const eraId = ERAS[this.focusedEraIndex].id;
          const cards = row.cardsByEra[eraId];
          const currentId = this.state.selectedByRow[row.id]?.[eraId];
          const idx = cards.findIndex((c) => c.id === currentId);
          const nextCard = cards[(idx + 1) % cards.length];
          if (nextCard) {
            this.selectCard(row.id, eraId, nextCard.id);
          }
        } else if (ev.key === "Enter") {
          const picks = this.state.selectedByRow[row.id] || {};
          if (ERAS.every((e) => Boolean(picks[e.id]))) {
            ev.preventDefault();
            this.verifyActiveRow();
          }
        }
      });
      window.addEventListener("beforeunload", () => {
        if (this.unsubscribeAutoSave) this.unsubscribeAutoSave();
      });
    }
    async startNewGame() {
      await this.ensureAudioReady();
      this.playSfx("select");
      const preservedHigh = Math.max(this.state.highScore, this.state.score);
      this.state = {
        ...structuredClone(DEFAULT_SAVE),
        highScore: preservedHigh
      };
      this.hintedCardIds.clear();
      this.hintUsedRows.clear();
      this.frictionCardIds.clear();
      this.mobileFocusedEra = "print";
      this.focusedEraIndex = 0;
      await deleteState(SAVE_KEY);
      this.screen = "playing";
      this.titleScreen.classList.add("hidden");
      this.uiRoot.classList.remove("ui-hidden");
      this.renderAll();
      this.openTutorialStep(0);
    }
    async continueGame() {
      await this.ensureAudioReady();
      this.playSfx("select");
      this.screen = "playing";
      this.titleScreen.classList.add("hidden");
      this.uiRoot.classList.remove("ui-hidden");
      this.renderAll();
      this.showToast("Welcome back, Macro-Historian!");
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Muted" : "Sound On";
    }
    getActiveRow() {
      return MATRIX_ROWS[Math.min(this.state.activeRowIndex, MATRIX_ROWS.length - 1)];
    }
    isRowLocked(rowId) {
      return this.state.lockedRows.includes(rowId);
    }
    renderAll() {
      this.renderHud();
      this.renderThesisBar();
      this.renderMobileEraTabs();
      this.renderMatrix();
      this.syncWindowGameState();
      requestAnimationFrame(() => this.recomputeChains());
    }
    renderHud() {
      const lockedCount = this.state.lockedRows.length;
      const displayRow = Math.min(lockedCount + 1, MATRIX_ROWS.length);
      this.hudRowPill.textContent = lockedCount >= MATRIX_ROWS.length ? "Atlas Complete" : `Row ${displayRow} / ${MATRIX_ROWS.length}`;
      this.hudScore.textContent = `Insight: ${this.state.score}`;
      this.valLiteracy.textContent = `${this.state.meters.literacy}%`;
      this.barLiteracy.style.width = `${this.state.meters.literacy}%`;
      this.valLabor.textContent = `${this.state.meters.labor}%`;
      this.barLabor.style.width = `${this.state.meters.labor}%`;
      this.valTrust.textContent = `${this.state.meters.trust}%`;
      this.barTrust.style.width = `${this.state.meters.trust}%`;
    }
    renderThesisBar() {
      const row = this.getActiveRow();
      const allLocked = this.state.lockedRows.length >= MATRIX_ROWS.length;
      if (allLocked) {
        this.thesisTag.textContent = "Atlas Synthesis Complete";
        this.thesisPrompt.innerHTML = "All four comparative revolutions are linked in glowing harmony! Review your matrix or start a fresh investigation.";
        this.btnVerify.textContent = "View Atlas Report";
        this.btnVerify.disabled = false;
        this.btnVerify.onclick = () => this.openVictoryModal();
        this.btnHint.style.display = "none";
      } else {
        this.thesisTag.textContent = `Comparative Lens ${row.index + 1} \u2014 ${row.title}`;
        this.thesisPrompt.innerHTML = renderRichText(row.thesisPrompt);
        const picks = this.state.selectedByRow[row.id] || {};
        const pickCount = ERAS.filter((e) => Boolean(picks[e.id])).length;
        this.btnVerify.textContent = pickCount === 4 ? "Lock Pattern Link (4/4)" : `Lock Pattern (${pickCount}/4)`;
        this.btnVerify.disabled = pickCount < 4;
        this.btnVerify.onclick = null;
        const hasCompass = this.state.buffs.includes("pattern_compass");
        if (hasCompass && !this.hintUsedRows.has(row.id)) {
          this.btnHint.style.display = "inline-flex";
        } else {
          this.btnHint.style.display = "none";
        }
      }
      this.buffPills.innerHTML = "";
      for (const r of MATRIX_ROWS) {
        if (this.state.buffs.includes(r.rewardBuff.id)) {
          const pill = document.createElement("span");
          pill.className = "buff-pill";
          pill.textContent = `\u2605 ${r.rewardBuff.name}`;
          pill.title = r.rewardBuff.shortDesc;
          this.buffPills.appendChild(pill);
        }
      }
    }
    renderMobileEraTabs() {
      const row = this.getActiveRow();
      const picks = this.state.selectedByRow[row.id] || {};
      this.mobileEraTabs.innerHTML = "";
      for (const era of ERAS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "era-tab-btn";
        if (this.mobileFocusedEra === era.id) btn.classList.add("active");
        if (picks[era.id] || this.isRowLocked(row.id)) btn.classList.add("has-pick");
        btn.textContent = era.shortName;
        btn.addEventListener("click", () => {
          void this.ensureAudioReady();
          this.playSfx("select");
          this.mobileFocusedEra = era.id;
          this.renderAll();
        });
        this.mobileEraTabs.appendChild(btn);
      }
    }
    renderMatrix() {
      this.matrixGrid.innerHTML = "";
      const corner = document.createElement("div");
      corner.className = "matrix-corner";
      corner.innerHTML = "<span>Comparative<br/>Lens</span>";
      this.matrixGrid.appendChild(corner);
      for (const era of ERAS) {
        const hdr = document.createElement("div");
        hdr.className = "era-header";
        hdr.dataset.era = era.id;
        if (this.mobileFocusedEra === era.id) hdr.classList.add("mobile-focused");
        hdr.innerHTML = `
        <img src="${era.icon}" alt="${escapeHtml(era.name)}" />
        <div class="era-header-info">
          <div class="era-header-name">${escapeHtml(era.name)}</div>
          <div class="era-header-span">${escapeHtml(era.span)}</div>
        </div>
      `;
        this.matrixGrid.appendChild(hdr);
      }
      const hasForesight = this.state.buffs.includes("civic_foresight");
      for (const row of MATRIX_ROWS) {
        const locked = this.isRowLocked(row.id);
        const isActive = !locked && row.index === this.state.activeRowIndex;
        const isUpcoming = !locked && row.index > this.state.activeRowIndex;
        const rowLabel = document.createElement("div");
        rowLabel.className = "row-label";
        if (isActive) rowLabel.classList.add("is-active");
        if (locked) rowLabel.classList.add("is-locked");
        rowLabel.innerHTML = `
        <div>
          <div class="row-num">Row ${row.index + 1}</div>
          <div class="row-name">${escapeHtml(row.title)}</div>
        </div>
        <div class="row-status">${locked ? "\u2605 Locked" : isActive ? "\u25CF Active" : "Upcoming"}</div>
      `;
        this.matrixGrid.appendChild(rowLabel);
        for (const era of ERAS) {
          const cell = document.createElement("div");
          cell.className = "matrix-cell";
          cell.dataset.row = row.id;
          cell.dataset.era = era.id;
          if (this.mobileFocusedEra === era.id) cell.classList.add("mobile-focused");
          if (isActive) cell.classList.add("is-active-row");
          if (locked) cell.classList.add("is-locked-row");
          const cards = row.cardsByEra[era.id];
          if (locked) {
            const matchedCard = cards.find((c) => c.isMatch) || cards[0];
            const el = this.createCardElement(row, matchedCard, true, false, hasForesight);
            cell.appendChild(el);
          } else if (isActive) {
            const pickedId = this.state.selectedByRow[row.id]?.[era.id];
            for (const card of cards) {
              const selected = pickedId === card.id;
              const el = this.createCardElement(row, card, false, selected, hasForesight);
              cell.appendChild(el);
            }
          } else if (isUpcoming) {
            const placeholder = document.createElement("div");
            placeholder.className = "upcoming-card";
            placeholder.textContent = `Unlocks after Row ${row.index}`;
            cell.appendChild(placeholder);
          }
          this.matrixGrid.appendChild(cell);
        }
      }
    }
    createCardElement(row, card, isLocked, isSelected, showImpactPreview) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "evidence-card";
      btn.dataset.cardId = card.id;
      btn.dataset.rowId = row.id;
      btn.dataset.eraId = card.eraId;
      if (isLocked) btn.classList.add("locked-card");
      if (isSelected) btn.classList.add("selected");
      if (this.hintedCardIds.has(card.id)) btn.classList.add("hinted");
      if (this.frictionCardIds.has(card.id)) btn.classList.add("friction");
      const badgeText = isLocked ? "Linked" : isSelected ? "Selected" : this.hintedCardIds.has(card.id) ? "Compass Clue" : "";
      btn.innerHTML = `
      <div class="card-title">
        <span>${escapeHtml(card.title)}</span>
        ${badgeText ? `<span class="card-badge">${badgeText}</span>` : ""}
      </div>
      <div class="card-desc">${renderRichText(card.description)}</div>
      ${showImpactPreview && !isLocked ? `<div class="card-preview-impact">Impact: ${escapeHtml(card.impactHint)}</div>` : ""}
    `;
      if (!isLocked) {
        btn.addEventListener("click", (ev) => {
          const target = ev.target;
          if (target?.closest(".vocab-term")) return;
          void this.ensureAudioReady();
          this.selectCard(row.id, card.eraId, card.id);
        });
      }
      return btn;
    }
    selectCard(rowId, eraId, cardId) {
      this.playSfx("select");
      this.frictionCardIds.clear();
      if (!this.state.selectedByRow[rowId]) {
        this.state.selectedByRow[rowId] = {};
      }
      this.state.selectedByRow[rowId][eraId] = cardId;
      this.renderAll();
      if (window.innerWidth <= 700) {
        const picks = this.state.selectedByRow[rowId] || {};
        const nextEra = ERAS.find((e) => !picks[e.id]);
        if (nextEra) {
          this.mobileFocusedEra = nextEra.id;
          this.renderAll();
        }
      }
    }
    usePatternCompass() {
      const row = this.getActiveRow();
      if (this.hintUsedRows.has(row.id)) return;
      const picks = this.state.selectedByRow[row.id] || {};
      for (const era of ERAS) {
        const matchCard = row.cardsByEra[era.id].find((c) => c.isMatch);
        if (matchCard && picks[era.id] !== matchCard.id) {
          this.hintUsedRows.add(row.id);
          this.hintedCardIds.add(matchCard.id);
          this.selectCard(row.id, era.id, matchCard.id);
          this.playSfx("stabilize");
          this.showToast(`Pattern Compass spotlighted: "${matchCard.title}"`);
          return;
        }
      }
      this.showToast("All four selected cards already align\u2014click Lock Pattern Link!");
    }
    verifyActiveRow() {
      const row = this.getActiveRow();
      const picks = this.state.selectedByRow[row.id] || {};
      const selectedCards = [];
      for (const era of ERAS) {
        const id = picks[era.id];
        const found = row.cardsByEra[era.id].find((c) => c.id === id);
        if (!found) return;
        selectedCards.push(found);
      }
      const mismatched = selectedCards.filter((c) => !c.isMatch);
      if (mismatched.length === 0) {
        this.handleRowHarmony(row);
      } else {
        this.handleRowFriction(row, mismatched);
      }
    }
    handleRowHarmony(row) {
      this.playSfx("harmony");
      if (!this.state.lockedRows.includes(row.id)) {
        this.state.lockedRows.push(row.id);
      }
      const insightMult = this.state.buffs.includes("archival_lens") ? 1.25 : 1;
      const meterMult = this.state.buffs.includes("civic_foresight") ? 1.5 : 1;
      const earnedInsight = Math.round(200 * insightMult);
      this.state.score += earnedInsight;
      this.state.highScore = Math.max(this.state.highScore, this.state.score);
      this.state.meters.literacy = clampMeter(this.state.meters.literacy + 6 * meterMult);
      this.state.meters.labor = clampMeter(this.state.meters.labor + 5 * meterMult);
      this.state.meters.trust = clampMeter(this.state.meters.trust + 6 * meterMult);
      this.renderAll();
      const pts = this.getRowAnchorPoints(row.id);
      this.renderer.spawnHarmonyBurst(pts);
      this.showToast(`Pattern Locked! +${earnedInsight} Insight`);
      void saveState(SAVE_KEY, this.state);
      setTimeout(() => {
        this.openStabilizationModal(row);
      }, 450);
    }
    handleRowFriction(row, mismatched) {
      this.playSfx("friction");
      this.state.frictionCount += 1;
      const trustPenalty = this.state.buffs.includes("pattern_compass") ? 3 : 6;
      this.state.meters.trust = clampMeter(this.state.meters.trust - trustPenalty);
      this.frictionCardIds.clear();
      for (const m of mismatched) {
        this.frictionCardIds.add(m.id);
      }
      this.renderAll();
      const pts = this.getRowAnchorPoints(row.id);
      this.renderer.spawnFrictionBurst(pts);
      this.recomputeChains(true);
      const leadMismatch = mismatched[0];
      setTimeout(() => {
        this.openDebateModal(leadMismatch, mismatched.length);
      }, 320);
    }
    openDebateModal(card, totalMismatches) {
      const firstTime = !this.state.seenWizards.includes("debate_intro");
      if (firstTime) {
        this.state.seenWizards.push("debate_intro");
      }
      this.modalCard.classList.add("debate-card");
      this.modalKicker.textContent = firstTime ? "New System: Historical Friction & Public Debate" : "Historical Friction \u2014 Public Debate";
      this.modalTitle.textContent = `Conflict in "${card.title}"`;
      const introNote = firstTime ? '<p style="margin-bottom:8px; color:#ffe28a;"><strong>How Friction Works:</strong> Linking a conflicting policy or mismatched driver sparks a real-world historical debate. Resolve the tension below to restore Civic Trust and get a clue!</p>' : "";
      this.modalBody.innerHTML = `${introNote}<p>${escapeHtml(
        card.mismatchReason || "This historical card conflicts with the recurring cross-era pattern."
      )}</p>${totalMismatches > 1 ? `<p style="margin-top:6px; font-size:13px; color:#ffb9ad;">Note: ${totalMismatches} columns currently conflict with the pattern.</p>` : ""}`;
      const voicesHtml = card.debateSpeakerA && card.debateSpeakerB ? `
      <div class="debate-voices">
        <div class="voice-box">
          <div class="voice-speaker">${escapeHtml(card.debateSpeakerA.role)}</div>
          <div class="voice-quote">\u201C${escapeHtml(card.debateSpeakerA.quote)}\u201D</div>
        </div>
        <div class="voice-box">
          <div class="voice-speaker">${escapeHtml(card.debateSpeakerB.role)}</div>
          <div class="voice-quote">\u201C${escapeHtml(card.debateSpeakerB.quote)}\u201D</div>
        </div>
      </div>` : "";
      this.modalExtra.innerHTML = `${voicesHtml}<div class="policy-choices" id="debate-choices"></div>`;
      const choicesBox = this.modalExtra.querySelector("#debate-choices");
      const resolutions = card.debateResolutions || [
        {
          title: "Re-examine the Historical Pattern",
          description: "Step back and compare how all four eras solved the same core challenge.",
          clue: "Try selecting the alternate card in this era column.",
          trustDelta: 3
        }
      ];
      for (const res of resolutions) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "policy-btn";
        btn.innerHTML = `
        <div class="policy-btn-title">${escapeHtml(res.title)}</div>
        <div class="policy-btn-desc">${escapeHtml(res.description)}</div>
        <div class="policy-btn-meta">Restores +${res.trustDelta}% Civic Trust & reveals clue</div>
      `;
        btn.addEventListener("click", () => {
          this.playSfx("select");
          this.state.meters.trust = clampMeter(this.state.meters.trust + res.trustDelta);
          this.closeModal();
          this.renderAll();
          this.showToast(`Clue: ${res.clue}`);
        });
        choicesBox.appendChild(btn);
      }
      this.modalFooter.innerHTML = "";
      this.openModal();
    }
    openStabilizationModal(row) {
      const firstTime = !this.state.seenWizards.includes("policy_intro");
      if (firstTime) {
        this.state.seenWizards.push("policy_intro");
      }
      this.modalCard.classList.remove("debate-card");
      this.modalKicker.textContent = firstTime ? "New System: Civic Policy Workbench & Research Buffs" : `Row ${row.index + 1} Locked \u2014 Institutional Stabilization`;
      this.modalTitle.textContent = row.stabilizationTitle;
      const wizardTip = firstTime ? '<p style="margin-bottom:8px; color:#ffe28a;"><strong>Real-World Connection:</strong> After uncovering a pattern, macro-historians test how civic policies stabilize disrupted communities. Your choice updates Literacy, Labor Stability, and Civic Trust\u2014and unlocks a permanent Research Buff!</p>' : "";
      this.modalBody.innerHTML = `
      ${wizardTip}
      <p style="margin-bottom:8px;">${renderRichText(row.harmonySummary)}</p>
      <p>${renderRichText(row.stabilizationPrompt)}</p>
    `;
      this.modalExtra.innerHTML = '<div class="policy-choices" id="policy-choices"></div>';
      const box = this.modalExtra.querySelector("#policy-choices");
      for (const pol of row.policies) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "policy-btn";
        const fmt = (n, label) => `${n >= 0 ? "+" : ""}${n}% ${label}`;
        btn.innerHTML = `
        <div class="policy-btn-title">${escapeHtml(pol.title)}</div>
        <div class="policy-btn-desc">${renderRichText(pol.description)}</div>
        <div class="policy-btn-desc" style="margin-top:4px; color:#c8d8e8; font-size:12.5px;">${escapeHtml(pol.realWorldLink)}</div>
        <div class="policy-btn-meta">${fmt(pol.literacyDelta, "Literacy")} \xB7 ${fmt(pol.laborDelta, "Labor")} \xB7 ${fmt(pol.trustDelta, "Civic Trust")} \xB7 +${pol.insightBonus} Insight</div>
      `;
        btn.addEventListener("click", () => {
          this.applyPolicy(row, pol);
        });
        box.appendChild(btn);
      }
      this.modalFooter.innerHTML = "";
      this.openModal();
    }
    applyPolicy(row, pol) {
      this.playSfx("stabilize");
      const meterMult = this.state.buffs.includes("civic_foresight") ? 1.5 : 1;
      this.state.meters.literacy = clampMeter(
        this.state.meters.literacy + pol.literacyDelta * meterMult
      );
      this.state.meters.labor = clampMeter(
        this.state.meters.labor + pol.laborDelta * meterMult
      );
      this.state.meters.trust = clampMeter(
        this.state.meters.trust + pol.trustDelta * meterMult
      );
      this.state.score += pol.insightBonus;
      this.state.highScore = Math.max(this.state.highScore, this.state.score);
      const newBuff = row.rewardBuff;
      const isNewBuff = !this.state.buffs.includes(newBuff.id);
      if (isNewBuff) {
        this.state.buffs.push(newBuff.id);
      }
      if (this.state.activeRowIndex < MATRIX_ROWS.length - 1) {
        this.state.activeRowIndex += 1;
      }
      void saveState(SAVE_KEY, this.state);
      this.closeModal();
      this.renderAll();
      if (this.state.lockedRows.length >= MATRIX_ROWS.length) {
        this.screen = "gameover";
        this.playSfx("victory");
        this.syncWindowGameState();
        setTimeout(() => this.openVictoryModal(), 360);
      } else if (isNewBuff) {
        this.openBuffWizardModal(newBuff);
      }
    }
    openBuffWizardModal(buff) {
      this.modalCard.classList.remove("debate-card");
      this.modalKicker.textContent = "Permanent Research Buff Unlocked";
      this.modalTitle.textContent = `\u2605 ${buff.name}`;
      this.modalBody.innerHTML = `<p>${escapeHtml(buff.wizardExplanation)}</p>`;
      this.modalExtra.innerHTML = "";
      this.modalFooter.innerHTML = "";
      const okBtn = document.createElement("button");
      okBtn.type = "button";
      okBtn.className = "btn-primary";
      okBtn.textContent = `Continue to Row ${this.state.activeRowIndex + 1}`;
      okBtn.addEventListener("click", () => {
        this.playSfx("select");
        this.closeModal();
      });
      this.modalFooter.appendChild(okBtn);
      this.openModal();
    }
    openTutorialStep(stepIndex) {
      const step = TUTORIAL_STEPS[stepIndex];
      if (!step) return;
      this.tutorialStepIndex = stepIndex;
      this.tutorialKicker.textContent = `${step.kicker} \u2014 ${step.title}`;
      this.tutorialText.innerHTML = renderRichText(step.body);
      const isLast = stepIndex >= TUTORIAL_STEPS.length - 1;
      this.btnTutNext.textContent = isLast ? "Got It!" : "Next Tip";
      this.tutorialBanner.classList.remove("hidden");
      requestAnimationFrame(() => this.recomputeChains());
    }
    closeTutorialBanner() {
      this.tutorialStepIndex = -1;
      this.state.tutorialDone = true;
      this.tutorialBanner.classList.add("hidden");
      void saveState(SAVE_KEY, this.state);
      requestAnimationFrame(() => this.recomputeChains());
    }
    openGlossaryModal() {
      this.modalCard.classList.remove("debate-card");
      this.modalKicker.textContent = "Accessible K\u201312 Vocabulary Reference";
      this.modalTitle.textContent = "Macro-History Glossary";
      this.modalBody.innerHTML = "<p>Plain-English definitions of key historical and civic concepts used across all four revolutions.</p>";
      const items = Object.values(VOCABULARY).map(
        (v) => `
      <div class="glossary-item">
        <h4>${escapeHtml(v.term)}</h4>
        <p>${escapeHtml(v.plainDefinition)}</p>
        <p style="margin-top:4px; color:#9ed9c5; font-size:12px;">${escapeHtml(v.realWorldExample)}</p>
      </div>`
      ).join("");
      this.modalExtra.innerHTML = `<div class="glossary-grid">${items}</div>`;
      this.modalFooter.innerHTML = "";
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "btn-primary";
      closeBtn.textContent = "Return to Atlas";
      closeBtn.addEventListener("click", () => {
        this.playSfx("select");
        this.closeModal();
      });
      this.modalFooter.appendChild(closeBtn);
      this.openModal();
    }
    openVictoryModal() {
      const avgMeter = Math.round(
        (this.state.meters.literacy + this.state.meters.labor + this.state.meters.trust) / 3
      );
      const rank = avgMeter >= 82 ? "Grand Macro-Historian" : avgMeter >= 68 ? "Senior Comparative Scholar" : "Civic Cartographer";
      this.modalCard.classList.remove("debate-card");
      this.modalKicker.textContent = "Comparative Atlas Completed";
      this.modalTitle.textContent = `Rank: ${rank}`;
      this.modalBody.innerHTML = `
      <p style="margin-bottom:10px;">
        You linked all four recurring patterns across the <strong>Printing Press</strong>,
        <strong>Scientific Revolution</strong>, <strong>Industrial Steam Age</strong>, and
        <strong>Modern Digital Era</strong>!
      </p>
      <p>
        <strong>Core Lesson:</strong> Every technological leap lowers costs and accelerates diffusion,
        creating both new opportunities and real backlash. Lasting progress happens when communities
        build fair civic institutions\u2014libraries, peer review, public schools, labor laws, and digital rights.
      </p>
    `;
      this.modalExtra.innerHTML = `
      <div class="debate-voices">
        <div class="voice-box">
          <div class="voice-speaker">Final Insight Score</div>
          <div class="voice-quote" style="font-style:normal; font-size:20px; font-weight:700; color:#ffe28a;">${this.state.score} pts</div>
        </div>
        <div class="voice-box">
          <div class="voice-speaker">Civic Impact Summary</div>
          <div class="voice-quote" style="font-style:normal;">
            Literacy: ${this.state.meters.literacy}% \xB7 Labor: ${this.state.meters.labor}% \xB7 Trust: ${this.state.meters.trust}%
          </div>
        </div>
      </div>
    `;
      this.modalFooter.innerHTML = "";
      const reviewBtn = document.createElement("button");
      reviewBtn.type = "button";
      reviewBtn.className = "btn-secondary";
      reviewBtn.textContent = "Inspect Completed Atlas";
      reviewBtn.addEventListener("click", () => {
        this.playSfx("select");
        this.closeModal();
      });
      this.modalFooter.appendChild(reviewBtn);
      const replayBtn = document.createElement("button");
      replayBtn.type = "button";
      replayBtn.className = "btn-primary";
      replayBtn.textContent = "New Investigation";
      replayBtn.addEventListener("click", () => {
        void this.startNewGame();
      });
      this.modalFooter.appendChild(replayBtn);
      this.openModal();
    }
    openModal() {
      this.hideVocabPopover();
      this.uiRoot.classList.add("ui-hidden");
      this.renderer.setChains([]);
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
      if (this.screen !== "title") {
        this.uiRoot.classList.remove("ui-hidden");
        requestAnimationFrame(() => this.recomputeChains());
      }
    }
    showVocabPopover(termKey, anchorEl) {
      const entry = VOCABULARY[termKey];
      if (!entry) return;
      this.vocabPopWord.textContent = entry.term;
      this.vocabPopDef.textContent = entry.plainDefinition;
      this.vocabPopExample.textContent = entry.realWorldExample;
      this.vocabPopover.classList.remove("hidden");
      const rect = anchorEl.getBoundingClientRect();
      const popW = Math.min(340, window.innerWidth * 0.9);
      const popH = this.vocabPopover.offsetHeight || 150;
      const left = Math.max(
        12,
        Math.min(window.innerWidth - popW - 12, rect.left + rect.width * 0.5 - popW * 0.5)
      );
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow > popH + 16 ? rect.bottom + 8 : Math.max(12, rect.top - popH - 8);
      this.vocabPopover.style.left = `${left}px`;
      this.vocabPopover.style.top = `${top}px`;
    }
    hideVocabPopover() {
      this.vocabPopover.classList.add("hidden");
    }
    showToast(msg) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
      }, 3400);
    }
    getRowAnchorPoints(rowId) {
      const pts = [];
      const scrollRect = this.matrixScroll.getBoundingClientRect();
      const isLocked = this.isRowLocked(rowId);
      for (const era of ERAS) {
        let cardEl = null;
        if (isLocked) {
          cardEl = this.matrixGrid.querySelector(
            `.evidence-card.locked-card[data-row-id="${rowId}"][data-era-id="${era.id}"]`
          );
        } else {
          const pickedId = this.state.selectedByRow[rowId]?.[era.id];
          if (pickedId) {
            cardEl = this.matrixGrid.querySelector(
              `.evidence-card[data-card-id="${pickedId}"]`
            );
          }
        }
        if (!cardEl) continue;
        const r = cardEl.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.bottom < scrollRect.top || r.top > scrollRect.bottom) continue;
        pts.push({
          x: r.left + r.width * 0.5,
          y: r.top + r.height * 0.5,
          leftX: r.left + 2,
          rightX: r.right - 2,
          color: era.color
        });
      }
      return pts;
    }
    recomputeChains(isFriction = false) {
      if (this.screen === "title" || window.innerWidth <= 700) {
        this.renderer.setChains([]);
        return;
      }
      const chains = [];
      for (const row of MATRIX_ROWS) {
        const pts = this.getRowAnchorPoints(row.id);
        if (pts.length < 2) continue;
        const locked = this.isRowLocked(row.id);
        chains.push({
          points: pts,
          style: locked ? "locked" : isFriction && row.index === this.state.activeRowIndex ? "friction" : "preview"
        });
      }
      this.renderer.setChains(chains);
    }
    startLoop() {
      this.lastTs = performance.now();
      const tick = (now) => {
        const dt = (now - this.lastTs) / 1e3;
        this.lastTs = now;
        if (!this.paused) {
          this.renderer.step(dt);
          this.renderer.render();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    getActiveSelectionCount() {
      const row = this.getActiveRow();
      const picks = this.state.selectedByRow[row.id] || {};
      return ERAS.filter((e) => Boolean(picks[e.id])).length;
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: this.state.score,
          lives: 3,
          player: {
            activeRowIndex: this.state.activeRowIndex,
            lockedCount: this.state.lockedRows.length,
            selectedCount: this.getActiveSelectionCount(),
            focusedEra: ERAS[this.focusedEraIndex].id,
            meters: { ...this.state.meters },
            buffs: [...this.state.buffs]
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.renderer.step(dt);
          }
          this.renderer.render();
        },
        pause: () => {
          this.paused = true;
          this.renderer.setPaused(true);
        },
        resume: () => {
          this.paused = false;
          this.renderer.setPaused(false);
        }
      };
    }
    syncWindowGameState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.score = this.state.score;
      window.game.state.player = {
        activeRowIndex: this.state.activeRowIndex,
        lockedCount: this.state.lockedRows.length,
        selectedCount: this.getActiveSelectionCount(),
        focusedEra: ERAS[this.focusedEraIndex].id,
        meters: { ...this.state.meters },
        buffs: [...this.state.buffs]
      };
    }
  };
  new AtlasOfRevolutionsGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9jYW52YXNWZngudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJleHBvcnQgaW50ZXJmYWNlIExpbmtOb2RlUG9pbnQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgbGVmdFg6IG51bWJlcjtcbiAgcmlnaHRYOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTGlua0NoYWluIHtcbiAgcG9pbnRzOiBMaW5rTm9kZVBvaW50W107XG4gIHN0eWxlOiAncHJldmlldycgfCAnbG9ja2VkJyB8ICdmcmljdGlvbic7XG59XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBBdGxhc0NhbnZhc1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBiZ0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgYmdDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB2ZnhDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHZmeEN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBtb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgY2hhaW5zOiBMaW5rQ2hhaW5bXSA9IFtdO1xuICBwcml2YXRlIGZyaWN0aW9uRmxhc2ggPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGJnQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgdmZ4Q2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuYmdDYW52YXMgPSBiZ0NhbnZhcztcbiAgICBjb25zdCBiQ3R4ID0gYmdDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWJDdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgYXRsYXMgYmFja2dyb3VuZCAyRCBjb250ZXh0Jyk7XG4gICAgdGhpcy5iZ0N0eCA9IGJDdHg7XG5cbiAgICB0aGlzLnZmeENhbnZhcyA9IHZmeENhbnZhcztcbiAgICBjb25zdCB2Q3R4ID0gdmZ4Q2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCF2Q3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIGF0bGFzIFZGWCAyRCBjb250ZXh0Jyk7XG4gICAgdGhpcy52ZnhDdHggPSB2Q3R4O1xuXG4gICAgdGhpcy5iZ0ltZyA9IG5ldyBJbWFnZSgpO1xuICAgIHRoaXMuYmdJbWcub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1nLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvYXRsYXNfdGFibGUucG5nJztcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5pbml0TW90ZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcblxuICAgIGZvciAoY29uc3QgYyBvZiBbdGhpcy5iZ0NhbnZhcywgdGhpcy52ZnhDYW52YXNdKSB7XG4gICAgICBjLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgICAgYy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgICAgYy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgICAgYy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgfVxuICAgIHRoaXMuYmdDdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gICAgdGhpcy52ZnhDdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgY29uc3QgY291bnQgPSAzNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgICB2eTogLTQgLSBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGFscGhhOiAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0Q2hhaW5zKGNoYWluczogTGlua0NoYWluW10pOiB2b2lkIHtcbiAgICB0aGlzLmNoYWlucyA9IGNoYWlucztcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3bkhhcm1vbnlCdXJzdChwb2ludHM6IExpbmtOb2RlUG9pbnRbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcHQgb2YgcG9pbnRzKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMzU7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gMzUgKyBNYXRoLnJhbmRvbSgpICogOTU7XG4gICAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICAgIHg6IHB0LngsXG4gICAgICAgICAgeTogcHQueSxcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICAgIGxpZmU6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICAgIG1heExpZmU6IDEuMzUsXG4gICAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gJyNmZmU3OWUnIDogJyNlN2I4NGEnLFxuICAgICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjYsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzcGF3bkZyaWN0aW9uQnVyc3QocG9pbnRzOiBMaW5rTm9kZVBvaW50W10pOiB2b2lkIHtcbiAgICB0aGlzLmZyaWN0aW9uRmxhc2ggPSAwLjY1O1xuICAgIGZvciAoY29uc3QgcHQgb2YgcG9pbnRzKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gNDAgKyBNYXRoLnJhbmRvbSgpICogODU7XG4gICAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICAgIHg6IHB0LngsXG4gICAgICAgICAgeTogcHQueSxcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICAgIGxpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC4zLFxuICAgICAgICAgIG1heExpZmU6IDAuODUsXG4gICAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gJyNmZjhiNzgnIDogJyNlMDVhNDcnLFxuICAgICAgICAgIHNpemU6IDIuMCArIE1hdGgucmFuZG9tKCkgKiAyLjQsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGNsYW1wZWREdDtcblxuICAgIGlmICh0aGlzLmZyaWN0aW9uRmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLmZyaWN0aW9uRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmZyaWN0aW9uRmxhc2ggLSBjbGFtcGVkRHQgKiAxLjQpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIGNsYW1wZWREdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogY2xhbXBlZER0O1xuICAgICAgaWYgKG0ueSA8IC0xMCkge1xuICAgICAgICBtLnkgPSB0aGlzLmhlaWdodCArIDEwO1xuICAgICAgICBtLnggPSBNYXRoLnJhbmRvbSgpICogdGhpcy53aWR0aDtcbiAgICAgIH1cbiAgICAgIGlmIChtLnggPCAtMTApIG0ueCA9IHRoaXMud2lkdGggKyAxMDtcbiAgICAgIGlmIChtLnggPiB0aGlzLndpZHRoICsgMTApIG0ueCA9IC0xMDtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMueCArPSBzLnZ4ICogY2xhbXBlZER0O1xuICAgICAgcy55ICs9IHMudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBzLnZ4ICo9IDAuOTQ7XG4gICAgICBzLnZ5ICo9IDAuOTQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlckJhY2tncm91bmQoKTtcbiAgICB0aGlzLnJlbmRlclZmeCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCYWNrZ3JvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYmdDdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGlmICh0aGlzLmJnTG9hZGVkICYmIHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgaW1nQXNwZWN0ID0gdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdyAvIGg7XG4gICAgICBsZXQgZHJhd1cgPSB3O1xuICAgICAgbGV0IGRyYXdIID0gaDtcbiAgICAgIGxldCBvZmZzZXRYID0gMDtcbiAgICAgIGxldCBvZmZzZXRZID0gMDtcbiAgICAgIGlmICh2aWV3QXNwZWN0ID4gaW1nQXNwZWN0KSB7XG4gICAgICAgIGRyYXdIID0gdyAvIGltZ0FzcGVjdDtcbiAgICAgICAgb2Zmc2V0WSA9IChoIC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd1cgPSBoICogaW1nQXNwZWN0O1xuICAgICAgICBvZmZzZXRYID0gKHcgLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWcsIG9mZnNldFgsIG9mZnNldFksIGRyYXdXLCBkcmF3SCk7XG4gICAgICAvLyBTb2Z0IGF0bW9zcGhlcmljIGRhcmsgd2FzaCB0byBlbnN1cmUgY3Jpc3AgVUkgbGVnaWJpbGl0eVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEwLCAxNiwgMjgsIDAuNDIpJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC40NSwgNDAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43NSk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzFhMjc0MCcpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwZDE0MjInKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBhbmltYXRlZCBhc3Ryb2xhYmUgY29tcGFzcyByaW5nc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSh3ICogMC41LCBoICogMC41NCk7XG4gICAgY3R4LnJvdGF0ZSh0aGlzLmVsYXBzZWQgKiAwLjAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMzEsIDE4NCwgNzQsIDAuMDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBiYXNlUiA9IE1hdGgubWluKHcsIGgpICogMC4zNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBiYXNlUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgMTBdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBiYXNlUiAqIDEuMjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRmxvYXRpbmcgd2FybSBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSArIG0ucGhhc2UpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI0NywgMjE0LCAxMzQsICR7KG0uYWxwaGEgKiB0d2lua2xlKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLngsIG0ueSwgbS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVmZ4KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMudmZ4Q3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRHJhdyBnbG93aW5nIGNvbm5lY3Rpb24gbGluZXMgYmV0d2VlbiBzZWxlY3RlZCBvciBsb2NrZWQgZXJhIGNhcmRzXG4gICAgZm9yIChjb25zdCBjaGFpbiBvZiB0aGlzLmNoYWlucykge1xuICAgICAgaWYgKGNoYWluLnBvaW50cy5sZW5ndGggPCAyKSBjb250aW51ZTtcbiAgICAgIHRoaXMuZHJhd0NoYWluKGN0eCwgY2hhaW4pO1xuICAgIH1cblxuICAgIC8vIERyYXcgc3BhcmsgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSB0O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBzLmNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54LCBzLnksIHMuc2l6ZSAqICgwLjUgKyAwLjUgKiB0KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQnJpZWYgc3VidGxlIGVkZ2UgcHVsc2Ugb24gZnJpY3Rpb24gZXZlbnRcbiAgICBpZiAodGhpcy5mcmljdGlvbkZsYXNoID4gMCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDIyNCwgOTAsIDcxLCAkeyh0aGlzLmZyaWN0aW9uRmxhc2ggKiAwLjU1KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDg7XG4gICAgICBjdHguc3Ryb2tlUmVjdCg0LCA0LCB3IC0gOCwgaCAtIDgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDaGFpbihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY2hhaW46IExpbmtDaGFpbik6IHZvaWQge1xuICAgIGNvbnN0IHB0cyA9IGNoYWluLnBvaW50cztcbiAgICBjb25zdCBpc0xvY2tlZCA9IGNoYWluLnN0eWxlID09PSAnbG9ja2VkJztcbiAgICBjb25zdCBpc0ZyaWN0aW9uID0gY2hhaW4uc3R5bGUgPT09ICdmcmljdGlvbic7XG5cbiAgICBjb25zdCBvdXRlckNvbG9yID0gaXNGcmljdGlvblxuICAgICAgPyAncmdiYSgyMjQsIDkwLCA3MSwgMC44MiknXG4gICAgICA6IGlzTG9ja2VkXG4gICAgICAgID8gJ3JnYmEoMjMxLCAxODQsIDc0LCAwLjkyKSdcbiAgICAgICAgOiAncmdiYSgyNDQsIDIwMCwgOTIsIDAuNzIpJztcbiAgICBjb25zdCBjb3JlQ29sb3IgPSBpc0ZyaWN0aW9uXG4gICAgICA/ICcjZmZkMWM5J1xuICAgICAgOiBpc0xvY2tlZFxuICAgICAgICA/ICcjZmZmM2M0J1xuICAgICAgICA6ICcjZmZlMjhhJztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBwdHNbaV07XG4gICAgICBjb25zdCBiID0gcHRzW2kgKyAxXTtcbiAgICAgIGNvbnN0IHN4ID0gYS5yaWdodFg7XG4gICAgICBjb25zdCBzeSA9IGEueTtcbiAgICAgIGNvbnN0IGV4ID0gYi5sZWZ0WDtcbiAgICAgIGNvbnN0IGV5ID0gYi55O1xuICAgICAgY29uc3QgY3B4ID0gKHN4ICsgZXgpICogMC41O1xuICAgICAgY29uc3QgY3B5ID0gKHN5ICsgZXkpICogMC41ICsgKGlzTG9ja2VkID8gLTggOiAtMTIpO1xuXG4gICAgICAvLyBPdXRlciBnb2xkZW4gZ2xvd1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gb3V0ZXJDb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0xvY2tlZCA/IDUuNSA6IDQ7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBpc0ZyaWN0aW9uID8gJyNlMDVhNDcnIDogJyNmNGM0NGUnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSBpc0xvY2tlZCA/IDE2IDogMTA7XG4gICAgICBpZiAoIWlzTG9ja2VkICYmICFpc0ZyaWN0aW9uKSB7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNywgNV0pO1xuICAgICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGhpcy5lbGFwc2VkICogMjY7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgfVxuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHN4LCBzeSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjcHgsIGNweSwgZXgsIGV5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gSW5uZXIgYnJpZ2h0IGNvcmVcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb3JlQ29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNMb2NrZWQgPyAyIDogMS41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzeCwgc3kpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3B4LCBjcHksIGV4LCBleSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFRyYXZlbGluZyBnb2xkZW4gbGlnaHQgcHVsc2UgYWxvbmcgbG9ja2VkIGNoYWluc1xuICAgICAgaWYgKGlzTG9ja2VkKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlVCA9ICh0aGlzLmVsYXBzZWQgKiAwLjY1ICsgaSAqIDAuMjgpICUgMTtcbiAgICAgICAgY29uc3QgaW52ID0gMSAtIHB1bHNlVDtcbiAgICAgICAgY29uc3QgcHggPSBpbnYgKiBpbnYgKiBzeCArIDIgKiBpbnYgKiBwdWxzZVQgKiBjcHggKyBwdWxzZVQgKiBwdWxzZVQgKiBleDtcbiAgICAgICAgY29uc3QgcHkgPSBpbnYgKiBpbnYgKiBzeSArIDIgKiBpbnYgKiBwdWxzZVQgKiBjcHkgKyBwdWxzZVQgKiBwdWxzZVQgKiBleTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmOWRmJztcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmZmUyOGEnO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCAzLjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBbmNob3Igbm9kZSBtZWRhbGxpb25zIGF0IGVhY2ggbGlua2VkIGNhcmQgZWRnZVxuICAgIGNvbnN0IGRyYXdQaW4gPSAocHg6IG51bWJlciwgcHk6IG51bWJlcikgPT4ge1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gaXNGcmljdGlvbiA/ICcjZTA1YTQ3JyA6ICcjZjRjNDRlJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNGcmljdGlvbiA/ICcjZTA1YTQ3JyA6ICcjZTdiODRhJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBpc0xvY2tlZCA/IDUuMiA6IDQuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmOGRjJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCAyLjEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwdCA9IHB0c1tpXTtcbiAgICAgIGlmIChpID4gMCkgZHJhd1BpbihwdC5sZWZ0WCwgcHQueSk7XG4gICAgICBpZiAoaSA8IHB0cy5sZW5ndGggLSAxKSBkcmF3UGluKHB0LnJpZ2h0WCwgcHQueSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRXJhRGVmLCBNYXRyaXhSb3dEZWYsIFZvY2FiRW50cnkgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEVSQVM6IEVyYURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdwcmludCcsXG4gICAgbmFtZTogJ1ByaW50aW5nIFByZXNzJyxcbiAgICBzaG9ydE5hbWU6ICdQcmludCcsXG4gICAgc3BhbjogJ2MuIDE0NDBzXHUyMDEzMTU1MCcsXG4gICAgY29sb3I6ICcjYzQ0YTNjJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvZXJhX3ByaW50LnBuZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjaWVuY2UnLFxuICAgIG5hbWU6ICdTY2llbnRpZmljIFJldm9sdXRpb24nLFxuICAgIHNob3J0TmFtZTogJ1NjaWVuY2UnLFxuICAgIHNwYW46ICdjLiAxNTQwc1x1MjAxMzE3MDAnLFxuICAgIGNvbG9yOiAnIzNhN2JiOCcsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2VyYV9zY2llbmNlLnBuZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0ZWFtJyxcbiAgICBuYW1lOiAnSW5kdXN0cmlhbCBTdGVhbSBBZ2UnLFxuICAgIHNob3J0TmFtZTogJ1N0ZWFtJyxcbiAgICBzcGFuOiAnYy4gMTc2MHNcdTIwMTMxODcwcycsXG4gICAgY29sb3I6ICcjYzk4NjJjJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvZXJhX3N0ZWFtLnBuZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RpZ2l0YWwnLFxuICAgIG5hbWU6ICdNb2Rlcm4gRGlnaXRhbCBFcmEnLFxuICAgIHNob3J0TmFtZTogJ0RpZ2l0YWwnLFxuICAgIHNwYW46ICdjLiAxOTcwc1x1MjAxM1ByZXNlbnQnLFxuICAgIGNvbG9yOiAnIzI3OTQ3ZCcsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2VyYV9kaWdpdGFsLnBuZycsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVk9DQUJVTEFSWTogUmVjb3JkPHN0cmluZywgVm9jYWJFbnRyeT4gPSB7XG4gIGRpZmZ1c2lvbjoge1xuICAgIHRlcm06ICdkaWZmdXNpb24nLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdIb3cgcXVpY2tseSBhIG5ldyBpbnZlbnRpb24sIHRvb2wsIG9yIGlkZWEgc3ByZWFkcyBmcm9tIGl0cyBiaXJ0aHBsYWNlIHRvIGV2ZXJ5ZGF5IHBlb3BsZS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUmVhbC13b3JsZCBleGFtcGxlOiBTbWFydHBob25lcyBkaWZmdXNlZCB0byBiaWxsaW9ucyBvZiBwZW9wbGUgaW4gdW5kZXIgMTUgeWVhcnMsIHdoaWxlIGVhcmx5IHByaW50aW5nIHRvb2sgYWJvdXQgNTAgeWVhcnMgdG8gY3Jvc3MgRXVyb3BlLicsXG4gIH0sXG4gIGxpdGVyYWN5OiB7XG4gICAgdGVybTogJ2xpdGVyYWN5JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnVGhlIGFiaWxpdHkgdG8gcmVhZCwgd3JpdGUsIGFuZCBldmFsdWF0ZSBpbmZvcm1hdGlvbiB0aG91Z2h0ZnVsbHlcdTIwMTRpbmNsdWRpbmcgYm9va3MsIGNoYXJ0cywgYW5kIG9ubGluZSBtZWRpYS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUmVhbC13b3JsZCBleGFtcGxlOiBDaGVja2luZyB3aGV0aGVyIGEgdmlyYWwgbmV3cyBwb3N0IGNpdGVzIHJlbGlhYmxlIGV2aWRlbmNlIGlzIG1vZGVybiBtZWRpYSBsaXRlcmFjeS4nLFxuICB9LFxuICBlbXBpcmljaXNtOiB7XG4gICAgdGVybTogJ2VtcGlyaWNpc20nLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdMZWFybmluZyBieSBkaXJlY3Qgb2JzZXJ2YXRpb24sIG1lYXN1cmVtZW50LCBhbmQgcmVwZWF0YWJsZSBleHBlcmltZW50cyByYXRoZXIgdGhhbiBndWVzc2luZyBvciByZWx5aW5nIG9ubHkgb24gb2xkIGF1dGhvcml0eS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUmVhbC13b3JsZCBleGFtcGxlOiBUZXN0aW5nIHdoaWNoIHBhcGVyIGFpcnBsYW5lIHdpbmcgc2hhcGUgZmxpZXMgZmFydGhlc3QgYW5kIHJlY29yZGluZyB0aGUgZGlzdGFuY2VzLicsXG4gIH0sXG4gIGF1dG9tYXRpb246IHtcbiAgICB0ZXJtOiAnYXV0b21hdGlvbicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1VzaW5nIG1hY2hpbmVzLCBlbmdpbmVzLCBvciBzb2Z0d2FyZSB0byBwZXJmb3JtIHRhc2tzIHRoYXQgaHVtYW4gd29ya2VycyB1c2VkIHRvIGRvIGJ5IGhhbmQuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtd29ybGQgZXhhbXBsZTogUG93ZXIgbG9vbXMgd2VhdmluZyBjbG90aCBhdXRvbWF0aWNhbGx5LCBvciBzb2Z0d2FyZSBzb3J0aW5nIHdhcmVob3VzZSBwYWNrYWdlcy4nLFxuICB9LFxuICBiYWNrbGFzaDoge1xuICAgIHRlcm06ICdiYWNrbGFzaCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1N0cm9uZyBwdWJsaWMgcHVzaGJhY2sgb3IgcHJvdGVzdCBmcm9tIHBlb3BsZSB3aG8gZmVlbCB0aHJlYXRlbmVkLCBsZWZ0IGJlaGluZCwgb3IgaGFybWVkIGJ5IHJhcGlkIGNoYW5nZS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUmVhbC13b3JsZCBleGFtcGxlOiBTa2lsbGVkIGFydGlzYW5zIHByb3Rlc3RpbmcgbmV3IG1hY2hpbmVzIHRoYXQgc3VkZGVubHkgY3V0IHRoZWlyIHdhZ2VzIG9yIGpvYnMuJyxcbiAgfSxcbiAgJ2NpdmljIGluc3RpdHV0aW9uJzoge1xuICAgIHRlcm06ICdjaXZpYyBpbnN0aXR1dGlvbicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0Egc2hhcmVkIHB1YmxpYyBzeXN0ZW0sIGxhdywgb3Igb3JnYW5pemF0aW9uXHUyMDE0bGlrZSBwdWJsaWMgc2Nob29scywgbGlicmFyaWVzLCBjb3VydHMsIG9yIHNhZmV0eSBib2FyZHNcdTIwMTR0aGF0IGhlbHBzIHNvY2lldHkgc3RheSBmYWlyIGFuZCBzdGFibGUuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtd29ybGQgZXhhbXBsZTogUHVibGljIGxpYnJhcmllcyBnaXZlIGV2ZXJ5IHN0dWRlbnQgZnJlZSBhY2Nlc3MgdG8gYm9va3MgYW5kIGNvbXB1dGVycyByZWdhcmRsZXNzIG9mIGZhbWlseSBpbmNvbWUuJyxcbiAgfSxcbiAgJ3BlZXIgcmV2aWV3Jzoge1xuICAgIHRlcm06ICdwZWVyIHJldmlldycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0hhdmluZyBpbmRlcGVuZGVudCBleHBlcnRzIGNoZWNrIGEgY2xhaW0gb3IgZXhwZXJpbWVudCBiZWZvcmUgaXQgaXMgcHVibGlzaGVkIHNvIGVycm9ycyBhbmQgYmlhcyBnZXQgY2F1Z2h0IGVhcmx5LicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdSZWFsLXdvcmxkIGV4YW1wbGU6IE1lZGljYWwgcmVzZWFyY2hlcnMgc2hhcmluZyBkYXRhIHdpdGggb3V0c2lkZSBsYWJzIGJlZm9yZSBhcHByb3ZpbmcgYSBuZXcgdHJlYXRtZW50LicsXG4gIH0sXG4gIGd1aWxkOiB7XG4gICAgdGVybTogJ2d1aWxkJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBoaXN0b3JpYyBhc3NvY2lhdGlvbiBvZiBza2lsbGVkIGNyYWZ0c3Blb3BsZSB3aG8gdHJhaW5lZCBhcHByZW50aWNlcywgc2V0IHF1YWxpdHkgcnVsZXMsIGFuZCBwcm90ZWN0ZWQgdGhlaXIgdHJhZGUuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtd29ybGQgZXhhbXBsZTogTWVkaWV2YWwgYm9vay1jb3B5aW5nIHNjcmliZXMgYmVsb25nZWQgdG8gZ3VpbGRzIHRoYXQgY29udHJvbGxlZCBob3cgbWFudXNjcmlwdHMgd2VyZSBtYWRlLicsXG4gIH0sXG4gIHN0YW5kYXJkaXphdGlvbjoge1xuICAgIHRlcm06ICdzdGFuZGFyZGl6YXRpb24nLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBZ3JlZWluZyBvbiBzaGFyZWQgbWVhc3VyZW1lbnRzLCBwYXJ0cywgb3IgcnVsZXMgc28gdG9vbHMgYW5kIHN5c3RlbXMgd29yayB0b2dldGhlciBzbW9vdGhseSBldmVyeXdoZXJlLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdSZWFsLXdvcmxkIGV4YW1wbGU6IFN0YW5kYXJkIHJhaWx3YXkgdHJhY2sgd2lkdGhzIGFuZCBVU0ItQyBjYWJsZXMgbGV0IGRpZmZlcmVudCBtYWtlcnMgY29ubmVjdCBzZWFtbGVzc2x5LicsXG4gIH0sXG4gIGFsZ29yaXRobToge1xuICAgIHRlcm06ICdhbGdvcml0aG0nLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIHN0ZXAtYnktc3RlcCBzZXQgb2YgcnVsZXMgYSBjb21wdXRlciBmb2xsb3dzIHRvIHNvcnQsIHJlY29tbWVuZCwgb3IgZGVjaWRlIHdoYXQgYXBwZWFycyBvbiB5b3VyIHNjcmVlbi4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUmVhbC13b3JsZCBleGFtcGxlOiBBIHZpZGVvIGFwcCBkZWNpZGluZyB3aGljaCBjbGlwIHRvIHBsYXkgbmV4dCBiYXNlZCBvbiB3aGF0IGtlZXBzIHZpZXdlcnMgd2F0Y2hpbmcuJyxcbiAgfSxcbiAgbW9ub3BvbHk6IHtcbiAgICB0ZXJtOiAnbW9ub3BvbHknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIG9uZSBjb21wYW55IG9yIGdyb3VwIGNvbnRyb2xzIGFsbW9zdCBhbiBlbnRpcmUgbWFya2V0LCBsZWF2aW5nIGNvbnN1bWVycyBhbmQgd29ya2VycyB3aXRoIGZldyBhbHRlcm5hdGl2ZXMuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtd29ybGQgZXhhbXBsZTogV2hlbiBhIHNpbmdsZSByYWlscm9hZCBvciBkaWdpdGFsIHBsYXRmb3JtIHNldHMgZmVlcyB3aXRoIG5vIHJlYWwgY29tcGV0aXRvcnMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBNQVRSSVhfUk9XUzogTWF0cml4Um93RGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2NhdXNhbF9kcml2ZXJzJyxcbiAgICBpbmRleDogMCxcbiAgICB0aXRsZTogJ0NhdXNhbCBEcml2ZXJzJyxcbiAgICBzaG9ydFN1YnRpdGxlOiAnV2hhdCBzcGFya2VkIHRoZSBsZWFwPycsXG4gICAgdGhlc2lzUHJvbXB0OlxuICAgICAgJ0xpbmsgdGhlIGJyZWFrdGhyb3VnaCBpbiBlYWNoIGVyYSB0aGF0IGRyYW1hdGljYWxseSBsb3dlcmVkIHRoZSBjb3N0IG9mIGNvcHlpbmcgaWRlYXMgb3Igc2NhbGluZyBodW1hbiB3b3JrLicsXG4gICAgaGFybW9ueVN1bW1hcnk6XG4gICAgICAnRXZlcnkgcmV2b2x1dGlvbiBiZWdpbnMgd2hlbiBhIG5ldyB0b29sIGNvbGxhcHNlcyB0aGUgY29zdCBvZiByZXBlYXRpbmcgYSB2aXRhbCB0YXNrXHUyMDE0d2hldGhlciBwcmludGluZyB3b3JkcywgdGVzdGluZyBuYXR1cmUsIHBvd2VyaW5nIG1hY2hpbmVzLCBvciB0cmFuc21pdHRpbmcgZGF0YS4nLFxuICAgIGNhcmRzQnlFcmE6IHtcbiAgICAgIHByaW50OiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2NkX3ByaW50X21hdGNoJyxcbiAgICAgICAgICBlcmFJZDogJ3ByaW50JyxcbiAgICAgICAgICB0aXRsZTogJ01vdmFibGUgTWV0YWwgVHlwZScsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnUmV1c2FibGUgbWV0YWwgbGV0dGVycyBsZXQgd29ya3Nob3BzIHByaW50IGh1bmRyZWRzIG9mIHNoZWV0cyBhIGRheSwgYm9vc3Rpbmcge2xpdGVyYWN5fSBhbmQge2RpZmZ1c2lvbn0uJyxcbiAgICAgICAgICBpc01hdGNoOiB0cnVlLFxuICAgICAgICAgIGltcGFjdEhpbnQ6ICdTbGFzaGVzIGJvb2sgY29zdCBieSB+ODAlJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnY2RfcHJpbnRfZGVjb3knLFxuICAgICAgICAgIGVyYUlkOiAncHJpbnQnLFxuICAgICAgICAgIHRpdGxlOiAnUm95YWwgV2F4IFNlYWxzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdPcm5hdGUgd2F4IHN0YW1wcyBwcm92ZWQgYSBsZXR0ZXIgY2FtZSBmcm9tIGEgcnVsZXIsIGtlZXBpbmcgb2ZmaWNpYWwgZG9jdW1lbnRzIHJhcmUgYW5kIHRpZ2h0bHkgZ3VhcmRlZC4nLFxuICAgICAgICAgIGlzTWF0Y2g6IGZhbHNlLFxuICAgICAgICAgIGltcGFjdEhpbnQ6ICdSZXN0cmljdHMgY29weWluZyB0byBwYWxhY2VzJyxcbiAgICAgICAgICBtaXNtYXRjaFJlYXNvbjpcbiAgICAgICAgICAgICdXYXggc2VhbHMgdmVyaWZpZWQgcmFyaXR5IHJhdGhlciB0aGFuIGxvd2VyaW5nIHRoZSBjb3N0IG9mIG1ha2luZyBjb3BpZXMgZm9yIGV2ZXJ5ZGF5IHJlYWRlcnMuJyxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQToge1xuICAgICAgICAgICAgcm9sZTogJ01hc3RlciBTY3JpYmUnLFxuICAgICAgICAgICAgcXVvdGU6ICdSYXJlLCBoYW5kLXNlYWxlZCBzY3JvbGxzIHByb3RlY3QgYWNjdXJhY3khIENoZWFwIGNvcGllcyB3aWxsIGZsb29kIHRoZSB0b3duIHdpdGggZXJyb3JzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQjoge1xuICAgICAgICAgICAgcm9sZTogJ1Rvd24gUHJpbnRlcicsXG4gICAgICAgICAgICBxdW90ZTogJ09ubHkgbW92YWJsZSBtZXRhbCB0eXBlIG1ha2VzIGJvb2tzIGFmZm9yZGFibGUgZW5vdWdoIGZvciBzdHVkZW50cyBhbmQgbWVyY2hhbnRzIHRvIG93bi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlUmVzb2x1dGlvbnM6IFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdGb2N1cyBvbiBDb3N0LUN1dHRpbmcgUmVwbGljYXRpb24nLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0Fja25vd2xlZGdlIHRoYXQgdGhlIFByaW50aW5nIFByZXNzIHJldm9sdXRpb25pemVkIGhpc3RvcnkgYnkgbWFraW5nIGNvcGllcyBmYXN0IGFuZCBhZmZvcmRhYmxlLicsXG4gICAgICAgICAgICAgIGNsdWU6ICdMb29rIGZvciB0aGUgdG9vbCBpbiB0aGUgUHJpbnRpbmcgUHJlc3MgY29sdW1uIHRoYXQgbXVsdGlwbGllcyBwYWdlcyByYXBpZGx5LicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDQsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ0tlZXAgU2VhbHMgZm9yIENlcmVtb25pZXMgT25seScsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnU2VwYXJhdGUgbGVnYWwgYXV0aGVudGljYXRpb24gZnJvbSBtYXNzIHB1Ymxpc2hpbmcgc28gYm90aCBzdGF5IGNsZWFyLicsXG4gICAgICAgICAgICAgIGNsdWU6ICdNb3ZhYmxlIE1ldGFsIFR5cGUgaXMgdGhlIHRydWUgY29zdC1jdXR0aW5nIGNhdXNhbCBkcml2ZXIgaGVyZS4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiAzLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIHNjaWVuY2U6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnY2Rfc2NpZW5jZV9kZWNveScsXG4gICAgICAgICAgZXJhSWQ6ICdzY2llbmNlJyxcbiAgICAgICAgICB0aXRsZTogJ1NlY3JldCBBbGNoZW1pY2FsIENpcGhlcnMnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgJ1ByaXZhdGUgY29kZWQgbm90ZWJvb2tzIGhpZCBteXN0aWNhbCByZWNpcGVzIHNvIHJpdmFsIHNjaG9sYXJzIGNvdWxkIG5ldmVyIHJlcGVhdCB0aGUgd29yay4nLFxuICAgICAgICAgIGlzTWF0Y2g6IGZhbHNlLFxuICAgICAgICAgIGltcGFjdEhpbnQ6ICdCbG9ja3MgcmVwZWF0YWJsZSB0ZXN0aW5nJyxcbiAgICAgICAgICBtaXNtYXRjaFJlYXNvbjpcbiAgICAgICAgICAgICdTZWNyZWN5IGtlcHQga25vd2xlZGdlIGxvY2tlZCBhd2F5OyB0aGUgU2NpZW50aWZpYyBSZXZvbHV0aW9uIHN1cmdlZCBiZWNhdXNlIGV4cGVyaW1lbnRzIGJlY2FtZSBvcGVuIGFuZCByZXBlYXRhYmxlLicsXG4gICAgICAgICAgZGViYXRlU3BlYWtlckE6IHtcbiAgICAgICAgICAgIHJvbGU6ICdTZWNyZXQgQWxjaGVtaXN0JyxcbiAgICAgICAgICAgIHF1b3RlOiAnV2h5IHNoYXJlIGhhcmQtd29uIGZvcm11bGFzIHdpdGggc3RyYW5nZXJzIHdoZW4gY29kZWQgam91cm5hbHMgcHJvdGVjdCBteSBwcmVzdGlnZT8nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlU3BlYWtlckI6IHtcbiAgICAgICAgICAgIHJvbGU6ICdOYXR1cmFsIFBoaWxvc29waGVyJyxcbiAgICAgICAgICAgIHF1b3RlOiAnV2l0aG91dCBvcGVuIG1lYXN1cmVtZW50cyBhbmQgcmVwZWF0YWJsZSB0ZXN0cywgbm9ib2R5IGNhbiB2ZXJpZnkgd2hhdCBpcyBhY3R1YWxseSB0cnVlIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ0NoYW1waW9uIE9wZW4gUmVwZWF0YWJsZSBUZXN0cycsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQWdyZWUgdGhhdCBzaGFyZWQgdG9vbHMgYW5kIG9ic2VydmFibGUgZXZpZGVuY2UgZHJvdmUgdGhlIHNjaWVudGlmaWMgbGVhcC4nLFxuICAgICAgICAgICAgICBjbHVlOiAnSW4gU2NpZW50aWZpYyBSZXZvbHV0aW9uLCBwaWNrIHRoZSBjYXJkIGZlYXR1cmluZyBzaGFyZWQgaW5zdHJ1bWVudHMgYW5kIGVtcGlyaWNpc20uJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogNCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRpdGxlOiAnUHVibGlzaCBDbGVhciBMYWIgTm90ZWJvb2tzJyxcbiAgICAgICAgICAgICAgZGVzY3JpcHRpb246ICdSZXF1aXJlIHNjaG9sYXJzIHRvIHJlY29yZCBtZWFzdXJlbWVudHMgY2xlYXJseSBzbyBvdGhlcnMgY2FuIHRlc3QgdGhlbS4nLFxuICAgICAgICAgICAgICBjbHVlOiAnQ2hvb3NlIFwiU2hhcmVkIEluc3RydW1lbnRzICYgTWV0aG9kXCIgdG8gbWF0Y2ggdGhlIGNyb3NzLWVyYSBwYXR0ZXJuLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDMsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2NkX3NjaWVuY2VfbWF0Y2gnLFxuICAgICAgICAgIGVyYUlkOiAnc2NpZW5jZScsXG4gICAgICAgICAgdGl0bGU6ICdTaGFyZWQgSW5zdHJ1bWVudHMgJiBNZXRob2QnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgJ1RlbGVzY29wZXMsIGJhcm9tZXRlcnMsIGFuZCB7ZW1waXJpY2lzbX0gbGV0IHNjaG9sYXJzIHRlc3QgbmF0dXJlIGFuZCByZXBsaWNhdGUgcmVzdWx0cyBhbnl3aGVyZS4nLFxuICAgICAgICAgIGlzTWF0Y2g6IHRydWUsXG4gICAgICAgICAgaW1wYWN0SGludDogJ1R1cm5zIGRpc2NvdmVyeSBpbnRvIGEgcmVwZWF0YWJsZSBzeXN0ZW0nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIHN0ZWFtOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2NkX3N0ZWFtX21hdGNoJyxcbiAgICAgICAgICBlcmFJZDogJ3N0ZWFtJyxcbiAgICAgICAgICB0aXRsZTogJ0NvYWwtUG93ZXJlZCBTdGVhbSBFbmdpbmVzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdDb252ZXJ0aW5nIGNvYWwgaGVhdCBpbnRvIHN0ZWFkeSByb3RhcnkgcG93ZXIgZHJvdmUge2F1dG9tYXRpb259IGluIG1pbGxzIGZhciBmcm9tIHJpdmVyIHJhcGlkcy4nLFxuICAgICAgICAgIGlzTWF0Y2g6IHRydWUsXG4gICAgICAgICAgaW1wYWN0SGludDogJ1NjYWxlcyBtZWNoYW5pY2FsIHBvd2VyIGFueXdoZXJlJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnY2Rfc3RlYW1fZGVjb3knLFxuICAgICAgICAgIGVyYUlkOiAnc3RlYW0nLFxuICAgICAgICAgIHRpdGxlOiAnU2Vhc29uYWwgV2luZG1pbGwgVG9sbHMnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgJ0xvY2FsIHdvb2RlbiB3aW5kbWlsbHMgZGVwZW5kZWQgb24gY2FsbSBvciBndXN0eSB3ZWF0aGVyIGFuZCBncm91bmQgZ3JhaW4gZm9yIG9uZSB2aWxsYWdlIGF0IGEgdGltZS4nLFxuICAgICAgICAgIGlzTWF0Y2g6IGZhbHNlLFxuICAgICAgICAgIGltcGFjdEhpbnQ6ICdMaW1pdGVkIGJ5IHdlYXRoZXIgJiBsb2NhdGlvbicsXG4gICAgICAgICAgbWlzbWF0Y2hSZWFzb246XG4gICAgICAgICAgICAnV2VhdGhlci1ib3VuZCB3aW5kbWlsbHMgZXhpc3RlZCBmb3IgY2VudHVyaWVzOyBzdGVhbSBlbmdpbmVzIGJyb2tlIGdlb2dyYXBoaWMgbGltaXRzIGJ5IHN1cHBseWluZyBwb3dlciBvbiBkZW1hbmQuJyxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQToge1xuICAgICAgICAgICAgcm9sZTogJ1BhcmlzaCBNaWxsIFdhcmRlbicsXG4gICAgICAgICAgICBxdW90ZTogJ091ciB2aWxsYWdlIHdpbmRtaWxsIGhhcyBzZXJ2ZWQgZ2VuZXJhdGlvbnMgd2l0aG91dCBjb2FsIHNtb2tlIG9yIGlyb24gYm9pbGVycyEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlU3BlYWtlckI6IHtcbiAgICAgICAgICAgIHJvbGU6ICdTdGVhbSBFbmdpbmVlcicsXG4gICAgICAgICAgICBxdW90ZTogJ1dpbmQgc3RvcHMgd2hlbiBza2llcyBnbyBjYWxtXHUyMDE0Y29hbC1maXJlZCBzdGVhbSBydW5zIHB1bXBzIGFuZCBsb29tcyBkYXkgYW5kIG5pZ2h0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ0lkZW50aWZ5IE9uLURlbWFuZCBQb3dlcicsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnUmVjb2duaXplIHRoYXQgcmVsaWFibGUgcm90YXJ5IHN0ZWFtIHBvd2VyIGlzIHdoYXQgc2NhbGVkIGluZHVzdHJpYWwgcHJvZHVjdGlvbi4nLFxuICAgICAgICAgICAgICBjbHVlOiAnU2VsZWN0IFwiQ29hbC1Qb3dlcmVkIFN0ZWFtIEVuZ2luZXNcIiBpbiB0aGUgSW5kdXN0cmlhbCBTdGVhbSBBZ2UgY29sdW1uLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDQsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ0NvbXBhcmUgT3V0cHV0ICYgUmVsaWFiaWxpdHknLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1RyYWNrIGhvdyBzdGVhZHkgZnVlbCBlbmVyZ3kgbXVsdGlwbGllZCBvdXRwdXQgY29tcGFyZWQgdG8gc2Vhc29uYWwgd2luZC4nLFxuICAgICAgICAgICAgICBjbHVlOiAnTWF0Y2ggdGhlIGVuZXJneSBicmVha3Rocm91Z2ggdGhhdCBmcmVlZCB3b3Jrc2hvcHMgZnJvbSB3ZWF0aGVyLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDMsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgZGlnaXRhbDogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdjZF9kaWdpdGFsX2RlY295JyxcbiAgICAgICAgICBlcmFJZDogJ2RpZ2l0YWwnLFxuICAgICAgICAgIHRpdGxlOiAnTG9ja2VkIEZpbGluZyBDYWJpbmV0cycsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnU3RlZWwgcGFwZXItYXJjaGl2ZSByb29tcyBrZXB0IHJlY29yZHMgaW4gb25lIGJ1aWxkaW5nIHdoZXJlIG9ubHkgb24tc2l0ZSBjbGVya3MgY291bGQgcmVhZCB0aGVtLicsXG4gICAgICAgICAgaXNNYXRjaDogZmFsc2UsXG4gICAgICAgICAgaW1wYWN0SGludDogJ1Nsb3cgcGh5c2ljYWwgcmV0cmlldmFsJyxcbiAgICAgICAgICBtaXNtYXRjaFJlYXNvbjpcbiAgICAgICAgICAgICdQYXBlciBmaWxpbmcgcm9vbXMga2VwdCBkYXRhIHN0YXRpb25hcnk7IG1pY3JvY2hpcHMgYW5kIHBhY2tldCBuZXR3b3JrcyBjb2xsYXBzZWQgdGhlIGNvc3Qgb2YgY29weWluZyBpbmZvcm1hdGlvbiBnbG9iYWxseS4nLFxuICAgICAgICAgIGRlYmF0ZVNwZWFrZXJBOiB7XG4gICAgICAgICAgICByb2xlOiAnUGFwZXIgQXJjaGl2aXN0JyxcbiAgICAgICAgICAgIHF1b3RlOiAnUGh5c2ljYWwgZm9sZGVycyBuZXZlciBjcmFzaCBhbmQgc3RheSBzYWZlIGJlaGluZCBhIGJyYXNzIGxvY2sgYW5kIGtleS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlU3BlYWtlckI6IHtcbiAgICAgICAgICAgIHJvbGU6ICdOZXR3b3JrIEFyY2hpdGVjdCcsXG4gICAgICAgICAgICBxdW90ZTogJ0RpZ2l0YWwgcGFja2V0cyBsZXQgYSBjbGFzc3Jvb20gYWNyb3NzIHRoZSB3b3JsZCByZWFkIHRoZSBzYW1lIGxpYnJhcnkgaW4gbWlsbGlzZWNvbmRzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ1RyYWNlIERpZ2l0YWwgQ29zdCBDb2xsYXBzZScsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQ29uZmlybSB0aGF0IHNpbGljb24gY2hpcHMgYW5kIGdsb2JhbCBuZXR3b3JrcyBkcm92ZSB0aGUgZGlnaXRhbCBsZWFwLicsXG4gICAgICAgICAgICAgIGNsdWU6ICdDaG9vc2UgXCJNaWNyb2NoaXBzICYgUGFja2V0IE5ldHdvcmtzXCIgaW4gdGhlIE1vZGVybiBEaWdpdGFsIEVyYSBjb2x1bW4uJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogNCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRpdGxlOiAnQnJpZGdlIEFyY2hpdmVzICYgTmV0d29ya3MnLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0RpZ2l0aXplIHJlY29yZHMgc28gY29tbXVuaXRpZXMga2VlcCByZWxpYWJpbGl0eSB3aGlsZSBnYWluaW5nIGluc3RhbnQgc2hhcmluZy4nLFxuICAgICAgICAgICAgICBjbHVlOiAnTG9vayBmb3IgdGhlIGNhcmQgYWJvdXQgc2lsaWNvbiBjaXJjdWl0cyBhbmQgZ2xvYmFsIGZpYmVyIGNhYmxlcy4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiAzLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdjZF9kaWdpdGFsX21hdGNoJyxcbiAgICAgICAgICBlcmFJZDogJ2RpZ2l0YWwnLFxuICAgICAgICAgIHRpdGxlOiAnTWljcm9jaGlwcyAmIFBhY2tldCBOZXR3b3JrcycsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnU2lsaWNvbiBjaXJjdWl0cyBhbmQgZ2xvYmFsIGNhYmxlcyBydW4ge2FsZ29yaXRobX0gY29kZSBhbmQgY29weSBkYXRhIHdvcmxkd2lkZSBmb3IgcGVubmllcy4nLFxuICAgICAgICAgIGlzTWF0Y2g6IHRydWUsXG4gICAgICAgICAgaW1wYWN0SGludDogJ05lYXItemVybyBjb3N0IHRvIGNvcHkgZGF0YScsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgc3RhYmlsaXphdGlvblRpdGxlOiAnU3RhYmlsaXplIEtub3dsZWRnZSBBY2Nlc3MnLFxuICAgIHN0YWJpbGl6YXRpb25Qcm9tcHQ6XG4gICAgICAnWW91ciBmaXJzdCBjcm9zcy1lcmEgcGF0dGVybiBpcyBsb2NrZWQhIE5vdyBhcHBseSBhIHJlYWwtd29ybGQgY2l2aWMgcG9saWN5IHRvIGtlZXAgbmV3bHkgYWZmb3JkYWJsZSB0b29scyBvcGVuIGFuZCB0cnVzdHdvcnRoeS4nLFxuICAgIHBvbGljaWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncG9sX3JvdzFfb3BlbicsXG4gICAgICAgIHRpdGxlOiAnUHVibGljIFJlYWRpbmcgUm9vbXMgJiBPcGVuIENoYXJ0ZXJzJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0Z1bmQgY29tbXVuaXR5IGFjY2VzcyBwb2ludHMgc28gc3R1ZGVudHMgYW5kIHdvcmtlcnNcdTIwMTRub3QganVzdCB3ZWFsdGh5IHBhdHJvbnNcdTIwMTRjYW4gbGVhcm4gdGhlIG5ldyB0b29scy4nLFxuICAgICAgICByZWFsV29ybGRMaW5rOiAnUmVhbC1Xb3JsZCBQYXJhbGxlbDogUHVibGljIGxpYnJhcmllcyBhbmQgc2Nob29sIGJyb2FkYmFuZCBncmFudHMuJyxcbiAgICAgICAgbGl0ZXJhY3lEZWx0YTogMTQsXG4gICAgICAgIGxhYm9yRGVsdGE6IDYsXG4gICAgICAgIHRydXN0RGVsdGE6IDEwLFxuICAgICAgICBpbnNpZ2h0Qm9udXM6IDEyMCxcbiAgICAgICAgaXNSZWNvbW1lbmRlZDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncG9sX3JvdzFfZ3VpbGQnLFxuICAgICAgICB0aXRsZTogJ1N0cmljdCBMaWNlbnNlIEZlZXMgb24gV29ya3Nob3BzJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0NoYXJnZSBzdGVlcCBwZXJtaXRzIGZvciBldmVyeSBuZXcgcHJlc3MsIGxhYiwgb3Igc2VydmVyIHRvIHNsb3cgZG93biBkaXNydXB0aW9uLicsXG4gICAgICAgIHJlYWxXb3JsZExpbms6ICdSZWFsLVdvcmxkIFBhcmFsbGVsOiBIZWF2eSBsaWNlbnNpbmcgYmFycmllcnMgdGhhdCBzbG93IHNtYWxsIGlubm92YXRvcnMuJyxcbiAgICAgICAgbGl0ZXJhY3lEZWx0YTogNCxcbiAgICAgICAgbGFib3JEZWx0YTogMTAsXG4gICAgICAgIHRydXN0RGVsdGE6IC00LFxuICAgICAgICBpbnNpZ2h0Qm9udXM6IDgwLFxuICAgICAgICBpc1JlY29tbWVuZGVkOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICByZXdhcmRCdWZmOiB7XG4gICAgICBpZDogJ2FyY2hpdmFsX2xlbnMnLFxuICAgICAgbmFtZTogJ0FyY2hpdmFsIExlbnMnLFxuICAgICAgc2hvcnREZXNjOiAnKzI1JSBJbnNpZ2h0IG9uIGxvY2tzJyxcbiAgICAgIHdpemFyZEV4cGxhbmF0aW9uOlxuICAgICAgICAnU3RhYmlsaXppbmcgYW4gaW5zdGl0dXRpb24gZWFybnMgcGVybWFuZW50IFJlc2VhcmNoIEJ1ZmZzISBZb3VyIG5ldyBBcmNoaXZhbCBMZW5zIGJvb3N0cyBJbnNpZ2h0IHBvaW50cyBieSArMjUlIG9uIGFsbCBmdXR1cmUgcGF0dGVybiBsb2Nrcy4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NwZWVkX2RpZmZ1c2lvbicsXG4gICAgaW5kZXg6IDEsXG4gICAgdGl0bGU6ICdTcGVlZCBvZiBEaWZmdXNpb24nLFxuICAgIHNob3J0U3VidGl0bGU6ICdIb3cgZmFzdCBkaWQgaXQgc3ByZWFkPycsXG4gICAgdGhlc2lzUHJvbXB0OlxuICAgICAgJ0xpbmsgaG93IGVhY2ggcmV2b2x1dGlvbiBhY2NlbGVyYXRlZCB7ZGlmZnVzaW9ufVx1MjAxNGp1bXBpbmcgZnJvbSBpc29sYXRlZCBlbGl0ZXMgdG8gd2lkZSBwdWJsaWMgbmV0d29ya3MgZmFzdGVyIHRoYW4gYmVmb3JlLicsXG4gICAgaGFybW9ueVN1bW1hcnk6XG4gICAgICAnRWFjaCBlcmEgY29tcHJlc3NlZCBkaXN0YW5jZSBhbmQgdGltZTogZGVjYWRlcyBieSBwcmludCB0cmFkZSByb3V0ZXMsIHdlZWtzIGJ5IHNjaWVuY2Ugam91cm5hbHMsIGhvdXJzIGJ5IHJhaWwgYW5kIHRlbGVncmFwaCwgYW5kIHNlY29uZHMgYnkgZGlnaXRhbCBuZXR3b3Jrcy4nLFxuICAgIGNhcmRzQnlFcmE6IHtcbiAgICAgIHByaW50OiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NkX3ByaW50X21hdGNoJyxcbiAgICAgICAgICBlcmFJZDogJ3ByaW50JyxcbiAgICAgICAgICB0aXRsZTogJ0RlY2FkZXMgQWxvbmcgVHJhZGUgUm91dGVzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdXaXRoaW4gNTAgeWVhcnMsIHdvcmtzaG9wcyBvcGVuZWQgYWNyb3NzIDIwMCsgdG93bnMsIHNwcmVhZGluZyBib29rcyBpbiBldmVyeWRheSBzcG9rZW4gbGFuZ3VhZ2VzLicsXG4gICAgICAgICAgaXNNYXRjaDogdHJ1ZSxcbiAgICAgICAgICBpbXBhY3RIaW50OiAnMjAwKyB0b3ducyBpbiA1MCB5ZWFycycsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NkX3ByaW50X2RlY295JyxcbiAgICAgICAgICBlcmFJZDogJ3ByaW50JyxcbiAgICAgICAgICB0aXRsZTogJ0NoYWluZWQgQWJiZXkgVm9sdW1lcycsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnSGFuZC1jb3BpZWQgTGF0aW4gYm9va3Mgc3RheWVkIGNoYWluZWQgdG8gcXVpZXQgbW9uYXN0ZXJ5IGRlc2tzIGZvciBjZW50dXJpZXMuJyxcbiAgICAgICAgICBpc01hdGNoOiBmYWxzZSxcbiAgICAgICAgICBpbXBhY3RIaW50OiAnU3RhZ25hbnQgY2lyY3VsYXRpb24nLFxuICAgICAgICAgIG1pc21hdGNoUmVhc29uOlxuICAgICAgICAgICAgJ0NoYWluZWQgbWFudXNjcmlwdHMgZGVzY3JpYmUgdGhlIHNsb3cgcHJlLXByaW50IHdvcmxkLCBub3QgdGhlIHJhcGlkIHRyYWRlLXJvdXRlIGRpZmZ1c2lvbiBvZiBwcmludGVkIGJvb2tzLicsXG4gICAgICAgICAgZGViYXRlU3BlYWtlckE6IHtcbiAgICAgICAgICAgIHJvbGU6ICdBYmJleSBMaWJyYXJpYW4nLFxuICAgICAgICAgICAgcXVvdGU6ICdDaGFpbmluZyByYXJlIHZvbHVtZXMga2VlcHMgdGhlbSBzYWZlIGZyb20gdGhlZnQgZm9yIGdlbmVyYXRpb25zLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQjoge1xuICAgICAgICAgICAgcm9sZTogJ0Jvb2sgUGVkZGxlcicsXG4gICAgICAgICAgICBxdW90ZTogJ1ByaW50ZWQgcGFtcGhsZXRzIHRyYXZlbCBkb3duIHJpdmVyIG1hcmtldHMgaW4gd2Vla3NcdTIwMTRvcmRpbmFyeSBmYW1pbGllcyBjYW4gZmluYWxseSByZWFkIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ1RyYWNrIEFjdGl2ZSBUcmFkZSBEaWZmdXNpb24nLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0NvbXBhcmUgaG93IHByaW50ZWQgYm9va3MganVtcGVkIGZyb20gY2l0eSB0byBjaXR5IGFsb25nIGNvbW1lcmNpYWwgcm91dGVzLicsXG4gICAgICAgICAgICAgIGNsdWU6ICdQaWNrIFwiRGVjYWRlcyBBbG9uZyBUcmFkZSBSb3V0ZXNcIiBpbiB0aGUgUHJpbnRpbmcgUHJlc3MgY29sdW1uLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDQsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ1N1cHBvcnQgVmVybmFjdWxhciBSZWFkaW5nJyxcbiAgICAgICAgICAgICAgZGVzY3JpcHRpb246ICdOb3RlIGhvdyBwcmludGluZyBpbiBldmVyeWRheSBsYW5ndWFnZXMgc3BlZCB1cCBsaXRlcmFjeSBhY3Jvc3MgdG93bnMuJyxcbiAgICAgICAgICAgICAgY2x1ZTogJ0Nob29zZSB0aGUgY2FyZCBzaG93aW5nIDIwMCsgdG93bnMgYWRvcHRpbmcgcHJlc3Nlcy4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiAzLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIHNjaWVuY2U6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnc2Rfc2NpZW5jZV9tYXRjaCcsXG4gICAgICAgICAgZXJhSWQ6ICdzY2llbmNlJyxcbiAgICAgICAgICB0aXRsZTogJ1ByaW50ZWQgSm91cm5hbHMgJiBMZXR0ZXJzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdBY2FkZW15IGpvdXJuYWxzIGFuZCB7cGVlciByZXZpZXd9IGxldHRlcnMgc2hhcmVkIG5ldyBzdGFyIGNoYXJ0cyBhbmQgbGFiIG5vdGVzIGFjcm9zcyBib3JkZXJzIGluIHdlZWtzLicsXG4gICAgICAgICAgaXNNYXRjaDogdHJ1ZSxcbiAgICAgICAgICBpbXBhY3RIaW50OiAnQ3Jvc3MtYm9yZGVyIHVwZGF0ZXMgaW4gd2Vla3MnLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzZF9zY2llbmNlX2RlY295JyxcbiAgICAgICAgICBlcmFJZDogJ3NjaWVuY2UnLFxuICAgICAgICAgIHRpdGxlOiAnVW52ZXJpZmllZCBUYXZlcm4gUnVtb3JzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdXb3JkLW9mLW1vdXRoIHRhbGVzIGRyaWZ0ZWQgZnJvbSBoYXJib3IgdG8gaGFyYm9yIHdpdGggbm8gbWVhc3VyZW1lbnRzIG9yIGRpYWdyYW1zLicsXG4gICAgICAgICAgaXNNYXRjaDogZmFsc2UsXG4gICAgICAgICAgaW1wYWN0SGludDogJ0Rpc3RvcnRlZCAmIHNsb3cnLFxuICAgICAgICAgIG1pc21hdGNoUmVhc29uOlxuICAgICAgICAgICAgJ1J1bW9ycyBkaXN0b3J0ZWQgZmFjdHM7IHByaW50ZWQgc2NpZW50aWZpYyBqb3VybmFscyBhbmQgbGV0dGVyIG5ldHdvcmtzIHNwZWQgdXAgYWNjdXJhdGUgZGlmZnVzaW9uLicsXG4gICAgICAgICAgZGViYXRlU3BlYWtlckE6IHtcbiAgICAgICAgICAgIHJvbGU6ICdIYXJib3IgU3Rvcnl0ZWxsZXInLFxuICAgICAgICAgICAgcXVvdGU6ICdFdmVyeW9uZSBsb3ZlcyBhIGRyYW1hdGljIHRhbGVcdTIwMTR3aG8gbmVlZHMgdGVkaW91cyBjaGFydHMgYW5kIGRpYWdyYW1zPycsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQjoge1xuICAgICAgICAgICAgcm9sZTogJ0pvdXJuYWwgRWRpdG9yJyxcbiAgICAgICAgICAgIHF1b3RlOiAnUHVibGlzaGVkIGRpYWdyYW1zIGxldCBkaXN0YW50IGxhYnMgY2hlY2sgdGhlIGV4YWN0IHNhbWUgbnVtYmVycyB3aXRoaW4gYSBtb250aC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlUmVzb2x1dGlvbnM6IFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdWYWx1ZSBQdWJsaXNoZWQgRXZpZGVuY2UnLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1JlY29nbml6ZSB0aGF0IHNoYXJlZCBqb3VybmFscyB0dXJuZWQgaXNvbGF0ZWQgc2Nob2xhcnMgaW50byBhIGZhc3QgbmV0d29yay4nLFxuICAgICAgICAgICAgICBjbHVlOiAnU2VsZWN0IFwiUHJpbnRlZCBKb3VybmFscyAmIExldHRlcnNcIiBpbiB0aGUgU2NpZW50aWZpYyBSZXZvbHV0aW9uIGNvbHVtbi4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiA0LFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdFbmNvdXJhZ2UgUGVlciBWZXJpZmljYXRpb24nLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1BhaXIgZmFzdCBzaGFyaW5nIHdpdGggY2FyZWZ1bCByZXZpZXcgc28gc3BlZWQgZG9lcyBub3Qgc3ByZWFkIGVycm9ycy4nLFxuICAgICAgICAgICAgICBjbHVlOiAnTG9vayBmb3IgdGhlIGNhcmQgbWVudGlvbmluZyBhY2FkZW15IGpvdXJuYWxzIGFuZCBwZWVyIHJldmlldy4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiAzLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIHN0ZWFtOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NkX3N0ZWFtX2RlY295JyxcbiAgICAgICAgICBlcmFJZDogJ3N0ZWFtJyxcbiAgICAgICAgICB0aXRsZTogJ011ZGR5IFNlYXNvbmFsIENhcnQgVHJhY2tzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdIb3JzZS1kcmF3biB3YWdvbnMgYm9nZ2VkIGRvd24gaW4gd2ludGVyIHJhaW4sIGtlZXBpbmcgZ29vZHMgdHJhcHBlZCBpbnNpZGUgbmVhcmJ5IGNvdW50aWVzLicsXG4gICAgICAgICAgaXNNYXRjaDogZmFsc2UsXG4gICAgICAgICAgaW1wYWN0SGludDogJ0Jsb2NrZWQgYnkgcmFpbiAmIG11ZCcsXG4gICAgICAgICAgbWlzbWF0Y2hSZWFzb246XG4gICAgICAgICAgICAnTXVkZHkgY2FydCByb2FkcyB3ZXJlIHRoZSBvbGQgYm90dGxlbmVjayB0aGF0IHN0ZWFtIHJhaWx3YXlzIGFuZCB0ZWxlZ3JhcGhzIG92ZXJjYW1lLicsXG4gICAgICAgICAgZGViYXRlU3BlYWtlckE6IHtcbiAgICAgICAgICAgIHJvbGU6ICdUdXJucGlrZSBDb2xsZWN0b3InLFxuICAgICAgICAgICAgcXVvdGU6ICdXb29kZW4gd2Fnb25zIGhhdmUgY2FycmllZCBvdXIgd29vbCBmb3IgYWdlc1x1MjAxNHdoeSBsYXkgaXJvbiByYWlscyB0aHJvdWdoIGZhcm1sYW5kPycsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQjoge1xuICAgICAgICAgICAgcm9sZTogJ1JhaWwgRGlzcGF0Y2hlcicsXG4gICAgICAgICAgICBxdW90ZTogJ1N0ZWFtIGxvY29tb3RpdmVzIGFuZCB0ZWxlZ3JhcGggd2lyZXMgbGluayBwb3J0cyB0byBpbmxhbmQgZmFjdG9yaWVzIGluIGhvdXJzLCByYWluIG9yIHNoaW5lIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ1JlY29nbml6ZSBSYWlsICYgV2lyZSBTcGVlZCcsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQ29ubmVjdCBob3cgaXJvbiByYWlsIG5ldHdvcmtzIGFuZCB0ZWxlZ3JhcGhzIGNvbXByZXNzZWQgbmF0aW9uYWwgdHJhdmVsLicsXG4gICAgICAgICAgICAgIGNsdWU6ICdDaG9vc2UgXCJSYWlsd2F5cyAmIFRlbGVncmFwaCBXaXJlc1wiIGluIHRoZSBJbmR1c3RyaWFsIFN0ZWFtIEFnZSBjb2x1bW4uJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogNCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRpdGxlOiAnUGxhbiBTaGFyZWQgUmFpbCBTY2hlZHVsZXMnLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1N0YW5kYXJkaXplZCB0aW1ldGFibGVzIHR1cm5lZCByZWdpb25hbCB0b3ducyBpbnRvIG9uZSBjb25uZWN0ZWQgZWNvbm9teS4nLFxuICAgICAgICAgICAgICBjbHVlOiAnUGljayB0aGUgY2FyZCBoaWdobGlnaHRpbmcgcmFpbCBsaW5lcyBhbmQgc3RhbmRhcmRpemF0aW9uLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDMsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NkX3N0ZWFtX21hdGNoJyxcbiAgICAgICAgICBlcmFJZDogJ3N0ZWFtJyxcbiAgICAgICAgICB0aXRsZTogJ1JhaWx3YXlzICYgVGVsZWdyYXBoIFdpcmVzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdJcm9uIHJhaWxzLCB7c3RhbmRhcmRpemF0aW9ufSwgYW5kIHRlbGVncmFwaCBzaWduYWxzIG1vdmVkIGdvb2RzIGFuZCBtYXJrZXQgbmV3cyBpbiBob3Vycy4nLFxuICAgICAgICAgIGlzTWF0Y2g6IHRydWUsXG4gICAgICAgICAgaW1wYWN0SGludDogJ05hdGlvbmFsIHJlYWNoIGluIGhvdXJzJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgICBkaWdpdGFsOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NkX2RpZ2l0YWxfbWF0Y2gnLFxuICAgICAgICAgIGVyYUlkOiAnZGlnaXRhbCcsXG4gICAgICAgICAgdGl0bGU6ICdJbnN0YW50IFZpcmFsIEJyb2FkY2FzdCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnU21hcnRwaG9uZXMgYW5kIHthbGdvcml0aG19IGZlZWRzIGNhcnJ5IGxlc3NvbnMsIHNvZnR3YXJlLCBhbmQgYnJlYWtpbmcgbmV3cyB0byBiaWxsaW9ucyBpbiBzZWNvbmRzLicsXG4gICAgICAgICAgaXNNYXRjaDogdHJ1ZSxcbiAgICAgICAgICBpbXBhY3RIaW50OiAnR2xvYmFsIHJlYWNoIGluIHNlY29uZHMnLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzZF9kaWdpdGFsX2RlY295JyxcbiAgICAgICAgICBlcmFJZDogJ2RpZ2l0YWwnLFxuICAgICAgICAgIHRpdGxlOiAnQW5udWFsIFByaW50IEFsbWFuYWNzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdPbmNlLWEteWVhciByZWZlcmVuY2UgYm9va3MgdXBkYXRlZCBzbG93bHkgYW5kIGFycml2ZWQgYnkgcG9zdGFsIGNhcnJpYWdlLicsXG4gICAgICAgICAgaXNNYXRjaDogZmFsc2UsXG4gICAgICAgICAgaW1wYWN0SGludDogJzEteWVhciBsYWcgdGltZScsXG4gICAgICAgICAgbWlzbWF0Y2hSZWFzb246XG4gICAgICAgICAgICAnQW5udWFsIGFsbWFuYWNzIG1vdmUgb24gYSB5ZWFybHkgY3ljbGU7IGRpZ2l0YWwgbmV0d29ya3MgZGlmZnVzZSB1cGRhdGVzIGluIHNlY29uZHMuJyxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQToge1xuICAgICAgICAgICAgcm9sZTogJ0FsbWFuYWMgUHVibGlzaGVyJyxcbiAgICAgICAgICAgIHF1b3RlOiAnT25jZSBhIHllYXIgaXMgcGxlbnR5XHUyMDE0Y29uc3RhbnQgdXBkYXRlcyBqdXN0IG92ZXJ3aGVsbSByZWFkZXJzIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQjoge1xuICAgICAgICAgICAgcm9sZTogJ0NpdmljIFRlY2hub2xvZ2lzdCcsXG4gICAgICAgICAgICBxdW90ZTogJ0luc3RhbnQgZmVlZHMgc2hhcmUgZW1lcmdlbmN5IGFsZXJ0cyBhbmQgbGVzc29ucyB3b3JsZHdpZGUgaW4gc2Vjb25kcywgdGhvdWdoIHdlIG11c3QgbWFuYWdlIGFjY3VyYWN5LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ0NvbXBhcmUgU3BlZWQgJiBTYWZlZ3VhcmRzJyxcbiAgICAgICAgICAgICAgZGVzY3JpcHRpb246ICdBY2tub3dsZWRnZSBpbnN0YW50IGRpZ2l0YWwgcmVhY2ggd2hpbGUgbm90aW5nIHdoeSBmYWN0LWNoZWNraW5nIG1hdHRlcnMgbW9yZSB0aGFuIGV2ZXIuJyxcbiAgICAgICAgICAgICAgY2x1ZTogJ1NlbGVjdCBcIkluc3RhbnQgVmlyYWwgQnJvYWRjYXN0XCIgaW4gdGhlIE1vZGVybiBEaWdpdGFsIEVyYSBjb2x1bW4uJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogNCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRpdGxlOiAnVHJhY2sgTmV0d29yayBWZWxvY2l0eScsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnTm90aWNlIHRoZSBjYXNjYWRlOiBkZWNhZGVzIFx1MjE5MiB3ZWVrcyBcdTIxOTIgaG91cnMgXHUyMTkyIHNlY29uZHMuJyxcbiAgICAgICAgICAgICAgY2x1ZTogJ0Nob29zZSB0aGUgY2FyZCBkZXNjcmliaW5nIGdsb2JhbCByZWFjaCBpbiBzZWNvbmRzLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDMsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgc3RhYmlsaXphdGlvblRpdGxlOiAnU3RhYmlsaXplIFJhcGlkIEluZm9ybWF0aW9uIEZsb3cnLFxuICAgIHN0YWJpbGl6YXRpb25Qcm9tcHQ6XG4gICAgICAnRmFzdGVyIGRpZmZ1c2lvbiBzcHJlYWRzIGJvdGggYnJlYWt0aHJvdWdocyBhbmQgcnVtb3JzLiBQaWNrIGEgY2l2aWMgdG9vbCB0byBrZWVwIGhpZ2gtc3BlZWQgbmV0d29ya3MgcmVsaWFibGUuJyxcbiAgICBwb2xpY2llczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BvbF9yb3cyX3BlZXInLFxuICAgICAgICB0aXRsZTogJ0luZGVwZW5kZW50IEZhY3QtQ2hlY2sgJiBQZWVyIFN0YW5kYXJkcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdTdXBwb3J0IHRyYW5zcGFyZW50IHNvdXJjZSBjaXRhdGlvbnMsIG9wZW4ge3BlZXIgcmV2aWV3fSwgYW5kIGNsZWFyIGxhYmVscyBmb3IgdmVyaWZpZWQgcmVzZWFyY2guJyxcbiAgICAgICAgcmVhbFdvcmxkTGluazogJ1JlYWwtV29ybGQgUGFyYWxsZWw6IEFjYWRlbWljIHBlZXIgcmV2aWV3IGFuZCBjb21tdW5pdHkgZmFjdC1jaGVja2luZyBkZXNrcy4nLFxuICAgICAgICBsaXRlcmFjeURlbHRhOiAxMixcbiAgICAgICAgbGFib3JEZWx0YTogNixcbiAgICAgICAgdHJ1c3REZWx0YTogMTQsXG4gICAgICAgIGluc2lnaHRCb251czogMTQwLFxuICAgICAgICBpc1JlY29tbWVuZGVkOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwb2xfcm93Ml91bmZpbHRlcmVkJyxcbiAgICAgICAgdGl0bGU6ICdTcGVlZC1GaXJzdCBFbmdhZ2VtZW50IEJvb3N0JyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ1Jld2FyZCB0aGUgZmFzdGVzdC1zcHJlYWRpbmcgcG9zdHMgd2l0aG91dCBjaGVja2luZyBhY2N1cmFjeSwgZHJpdmluZyBjbGlja3MgYnV0IHN0cmFpbmluZyB0cnVzdC4nLFxuICAgICAgICByZWFsV29ybGRMaW5rOiAnUmVhbC1Xb3JsZCBQYXJhbGxlbDogVW5tb2RlcmF0ZWQgdmlyYWwgZmVlZHMgdGhhdCBwcmlvcml0aXplIG91dHJhZ2UuJyxcbiAgICAgICAgbGl0ZXJhY3lEZWx0YTogNixcbiAgICAgICAgbGFib3JEZWx0YTogNCxcbiAgICAgICAgdHJ1c3REZWx0YTogLTgsXG4gICAgICAgIGluc2lnaHRCb251czogOTAsXG4gICAgICAgIGlzUmVjb21tZW5kZWQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJld2FyZEJ1ZmY6IHtcbiAgICAgIGlkOiAncGF0dGVybl9jb21wYXNzJyxcbiAgICAgIG5hbWU6ICdQYXR0ZXJuIENvbXBhc3MnLFxuICAgICAgc2hvcnREZXNjOiAnVW5sb2NrcyAxLWNsaWNrIEhpbnQgJiAtNTAlIGZyaWN0aW9uIGxvc3MnLFxuICAgICAgd2l6YXJkRXhwbGFuYXRpb246XG4gICAgICAgICdZb3UgdW5sb2NrZWQgdGhlIFBhdHRlcm4gQ29tcGFzcyEgWW91IGNhbiBub3cgdGFwIFwiUGF0dGVybiBDb21wYXNzXCIgb25jZSBwZXIgcm93IHRvIHNwb3RsaWdodCBhIHZlcmlmaWVkIGNhcmQsIGFuZCBmcmljdGlvbiBkZWJhdGVzIGNvc3QgaGFsZiBhcyBtdWNoIENpdmljIFRydXN0LicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2lubmVyc19sb3NlcnMnLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnV2lubmVycyAmIExvc2VycycsXG4gICAgc2hvcnRTdWJ0aXRsZTogJ1dobyBnYWluZWQgJiB3aG8gZmFjZWQgZGlzcnVwdGlvbj8nLFxuICAgIHRoZXNpc1Byb21wdDpcbiAgICAgICdMaW5rIHRoZSByZWN1cnJpbmcgc29jaWFsIHRlbnNpb246IG5ldyBpbm5vdmF0b3JzIGFuZCBjb25zdW1lcnMgcmlzZSB3aGlsZSBkaXNwbGFjZWQgdHJhZGVzIG9yZ2FuaXplIHtiYWNrbGFzaH0uJyxcbiAgICBoYXJtb255U3VtbWFyeTpcbiAgICAgICdObyBtYWpvciByZXZvbHV0aW9uIGxpZnRzIGV2ZXJ5b25lIGV2ZW5seSBhdCBmaXJzdC4gUmVjb2duaXppbmcgd2hvIGxvc2VzIGxpdmVsaWhvb2RzIGV4cGxhaW5zIHdoeSBwdWJsaWMgYmFja2xhc2ggaGFwcGVuc1x1MjAxNGFuZCB3aHkgZmFpciB0cmFuc2l0aW9uIHBvbGljaWVzIG1hdHRlci4nLFxuICAgIGNhcmRzQnlFcmE6IHtcbiAgICAgIHByaW50OiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3dsX3ByaW50X2RlY295JyxcbiAgICAgICAgICBlcmFJZDogJ3ByaW50JyxcbiAgICAgICAgICB0aXRsZTogJ1plcm8gQ29tcGxhaW50cyBmcm9tIFNjcmliZXMnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgJ0hhbmQtY29weWluZyB3b3Jrc2hvcHMgc21vb3RobHkgZG91YmxlZCB0aGVpciB3YWdlcyB3aXRoIG5vIGZyaWN0aW9uIG9yIHByb3Rlc3RzLicsXG4gICAgICAgICAgaXNNYXRjaDogZmFsc2UsXG4gICAgICAgICAgaW1wYWN0SGludDogJ0lnbm9yZXMgcmVhbCBqb2IgZGlzcnVwdGlvbicsXG4gICAgICAgICAgbWlzbWF0Y2hSZWFzb246XG4gICAgICAgICAgICAnTWFueSB0cmFkaXRpb25hbCBoYW5kLWNvcHlpc3RzIGxvc3Qgd29yayBhcyBwcmVzc2VzIHNwcmVhZCwgc3BhcmtpbmcgcmVhbCBndWlsZCBwcm90ZXN0cy4nLFxuICAgICAgICAgIGRlYmF0ZVNwZWFrZXJBOiB7XG4gICAgICAgICAgICByb2xlOiAnR3VpbGQgU2NyaWJlJyxcbiAgICAgICAgICAgIHF1b3RlOiAnTXkgYXBwcmVudGljZXMgc3BlbnQgc2V2ZW4geWVhcnMgbWFzdGVyaW5nIGNhbGxpZ3JhcGh5XHUyMDE0bm93IGEgcHJlc3MgdW5kZXJjdXRzIHVzIG92ZXJuaWdodCEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlU3BlYWtlckI6IHtcbiAgICAgICAgICAgIHJvbGU6ICdIaXN0b3JpYW4nLFxuICAgICAgICAgICAgcXVvdGU6ICdIaXN0b3J5IGlzIGNsZWFyZXIgd2hlbiB3ZSBzdHVkeSBib3RoIHRoZSBuZXcgcmVhZGVycyB3aG8gd29uIGFuZCB0aGUgY3JhZnRzcGVvcGxlIHdobyBzdHJ1Z2dsZWQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIGRlYmF0ZVJlc29sdXRpb25zOiBbXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRpdGxlOiAnQWNrbm93bGVkZ2UgQm90aCBTaWRlcycsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnUmVjb3JkIGJvdGggdGhlIHJpc2Ugb2YgdG93biBwcmludGVycyBhbmQgdGhlIHJlYWwgYW54aWV0eSBvZiBkaXNwbGFjZWQgc2NyaWJlcy4nLFxuICAgICAgICAgICAgICBjbHVlOiAnU2VsZWN0IFwiUHJpbnRlcnMgUmlzZSwgU2NyaWJlcyBQcm90ZXN0XCIgaW4gdGhlIFByaW50aW5nIFByZXNzIGNvbHVtbi4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiA0LFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdTdHVkeSBHdWlsZCBUcmFuc2l0aW9ucycsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnTm90aWNlIGhvdyBzb21lIHNjcmliZXMgcmV0cmFpbmVkIGFzIGVkaXRvcnMgYW5kIGJvb2tiaW5kZXJzIGFmdGVyIGVhcmx5IHByb3Rlc3RzLicsXG4gICAgICAgICAgICAgIGNsdWU6ICdQaWNrIHRoZSBjYXJkIHRoYXQgbWVudGlvbnMgZ3VpbGQgc2NyaWJlcyBhbmQgYmFja2xhc2guJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogMyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgXSxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnd2xfcHJpbnRfbWF0Y2gnLFxuICAgICAgICAgIGVyYUlkOiAncHJpbnQnLFxuICAgICAgICAgIHRpdGxlOiAnUHJpbnRlcnMgUmlzZSwgU2NyaWJlcyBQcm90ZXN0JyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdUeXBlLWZvdW5kZXJzIGFuZCB0b3duIHJlYWRlcnMgdGhyaXZlZCwgd2hpbGUgaGFuZC1jb3B5aW5nIHtndWlsZH0gc2NyaWJlcyBvcmdhbml6ZWQge2JhY2tsYXNofS4nLFxuICAgICAgICAgIGlzTWF0Y2g6IHRydWUsXG4gICAgICAgICAgaW1wYWN0SGludDogJ05ldyByZWFkZXJzIHZzLiBkaXNwbGFjZWQgc2NyaWJlcycsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgc2NpZW5jZTogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICd3bF9zY2llbmNlX21hdGNoJyxcbiAgICAgICAgICBlcmFJZDogJ3NjaWVuY2UnLFxuICAgICAgICAgIHRpdGxlOiAnRXhwZXJpbWVudGVycyB2cy4gT2xkIEF1dGhvcml0eScsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnTGVucyBtYWtlcnMgYW5kIG5hdmlnYXRvcnMgZ2FpbmVkIGluZmx1ZW5jZSwgcHJvdm9raW5nIHtiYWNrbGFzaH0gZnJvbSBndWFyZGlhbnMgb2YgYW5jaWVudCBkb2dtYS4nLFxuICAgICAgICAgIGlzTWF0Y2g6IHRydWUsXG4gICAgICAgICAgaW1wYWN0SGludDogJ0VtcGlyaWNhbCBldmlkZW5jZSBjaGFsbGVuZ2VzIGRvZ21hJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnd2xfc2NpZW5jZV9kZWNveScsXG4gICAgICAgICAgZXJhSWQ6ICdzY2llbmNlJyxcbiAgICAgICAgICB0aXRsZTogJ0luc3RhbnQgVW5hbmltb3VzIEFncmVlbWVudCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnRXZlcnkgY291bmNpbCBpbW1lZGlhdGVseSByZXRpcmVkIG9sZCBzdGFyIGNoYXJ0cyB3aXRob3V0IGEgc2luZ2xlIGRlYmF0ZSBvciBvYmplY3Rpb24uJyxcbiAgICAgICAgICBpc01hdGNoOiBmYWxzZSxcbiAgICAgICAgICBpbXBhY3RIaW50OiAnRXJhc2VzIGhpc3RvcmljYWwgZGViYXRlcycsXG4gICAgICAgICAgbWlzbWF0Y2hSZWFzb246XG4gICAgICAgICAgICAnTmV3IGFzdHJvbm9taWNhbCBhbmQgbWVkaWNhbCBldmlkZW5jZSB0cmlnZ2VyZWQgaW50ZW5zZSBwdWJsaWMgZGViYXRlcyB3aXRoIGVudHJlbmNoZWQgaW5zdGl0dXRpb25zLicsXG4gICAgICAgICAgZGViYXRlU3BlYWtlckE6IHtcbiAgICAgICAgICAgIHJvbGU6ICdUcmFkaXRpb25hbCBEZWFuJyxcbiAgICAgICAgICAgIHF1b3RlOiAnVGhlc2UgY2xhc3NpY2FsIHRleHRzIGhhdmUgYW5jaG9yZWQgb3VyIGN1cnJpY3VsdW0gZm9yIGEgdGhvdXNhbmQgeWVhcnNcdTIwMTRkbyBub3Qgb3ZlcnR1cm4gdGhlbSBsaWdodGx5IScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQjoge1xuICAgICAgICAgICAgcm9sZTogJ09ic2VydmF0b3J5IFNjaG9sYXInLFxuICAgICAgICAgICAgcXVvdGU6ICdMb29rIHRocm91Z2ggdGhlIHRlbGVzY29wZSB5b3Vyc2VsZiEgUmVhbCBtZWFzdXJlbWVudHMgZm9yY2UgdXMgdG8gdXBkYXRlIG9sZCBhc3N1bXB0aW9ucy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlUmVzb2x1dGlvbnM6IFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdEb2N1bWVudCB0aGUgSW5zdGl0dXRpb25hbCBDbGFzaCcsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnU2hvdyBob3cgZW1waXJpY2FsIGZpbmRpbmdzIGNoYWxsZW5nZWQgZXN0YWJsaXNoZWQgYXV0aG9yaXRpZXMgYmVmb3JlIGdhaW5pbmcgYWNjZXB0YW5jZS4nLFxuICAgICAgICAgICAgICBjbHVlOiAnQ2hvb3NlIFwiRXhwZXJpbWVudGVycyB2cy4gT2xkIEF1dGhvcml0eVwiIGluIHRoZSBTY2llbnRpZmljIFJldm9sdXRpb24gY29sdW1uLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDQsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ0VuY291cmFnZSBPcGVuIERlbW9uc3RyYXRpb24nLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1B1YmxpYyBleHBlcmltZW50cyBoZWxwZWQgdHVybiBoZWF0ZWQgYmFja2xhc2ggaW50byBzaGFyZWQgY3VyaW9zaXR5LicsXG4gICAgICAgICAgICAgIGNsdWU6ICdQaWNrIHRoZSBjYXJkIG1lbnRpb25pbmcgbGVucyBtYWtlcnMsIG5hdmlnYXRvcnMsIGFuZCBiYWNrbGFzaC4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiAzLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIHN0ZWFtOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3dsX3N0ZWFtX21hdGNoJyxcbiAgICAgICAgICBlcmFJZDogJ3N0ZWFtJyxcbiAgICAgICAgICB0aXRsZTogJ01pbGwgT3duZXJzIHZzLiBIYW5kIFdlYXZlcnMnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgJ0ZhY3RvcnkgaW52ZXN0b3JzIHNjYWxlZCBjaGVhcCBjbG90aCB3aGlsZSBkaXNwbGFjZWQgd2VhdmVycyBwcm90ZXN0ZWQgaGFyc2gge2F1dG9tYXRpb259IGFuZCBsb25nIHNoaWZ0cy4nLFxuICAgICAgICAgIGlzTWF0Y2g6IHRydWUsXG4gICAgICAgICAgaW1wYWN0SGludDogJ0NoZWFwIGdvb2RzIHZzLiBhcnRpc2FuIGhhcmRzaGlwJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnd2xfc3RlYW1fZGVjb3knLFxuICAgICAgICAgIGVyYUlkOiAnc3RlYW0nLFxuICAgICAgICAgIHRpdGxlOiAnU2hvcnQgTGVpc3VyZWx5IE1pbGwgU2hpZnRzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdFYXJseSBzdGVhbSBmYWN0b3JpZXMgaW1tZWRpYXRlbHkgb2ZmZXJlZCBmb3VyLWhvdXIgZGF5cyBhbmQgZ2VuZXJvdXMgcGVuc2lvbnMgdG8gZXZlcnkgd2VhdmVyLicsXG4gICAgICAgICAgaXNNYXRjaDogZmFsc2UsXG4gICAgICAgICAgaW1wYWN0SGludDogJ0hpc3RvcmljYWxseSBpbmFjY3VyYXRlJyxcbiAgICAgICAgICBtaXNtYXRjaFJlYXNvbjpcbiAgICAgICAgICAgICdFYXJseSBpbmR1c3RyaWFsIG1pbGxzIGhhZCBncnVlbGluZyBob3VycyBhbmQgbG93IHBheSB1bnRpbCB3b3JrZXJzIGFuZCByZWZvcm1lcnMgd29uIGxhYm9yIHByb3RlY3Rpb25zLicsXG4gICAgICAgICAgZGViYXRlU3BlYWtlckE6IHtcbiAgICAgICAgICAgIHJvbGU6ICdUZXh0aWxlIFdlYXZlcicsXG4gICAgICAgICAgICBxdW90ZTogJ1Bvd2VyIGxvb21zIHByb2R1Y2UgY2xvdGggdGVuIHRpbWVzIGZhc3RlciwgbGVhdmluZyBvdXIgY290dGFnZSBmYW1pbGllcyB1bmFibGUgdG8gcGF5IHJlbnQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIGRlYmF0ZVNwZWFrZXJCOiB7XG4gICAgICAgICAgICByb2xlOiAnTWlsbCBPd25lcicsXG4gICAgICAgICAgICBxdW90ZTogJ0FmZm9yZGFibGUgY2xvdGggaGVscHMgZmFtaWxpZXMgYWZmb3JkIHdhcm0gY29hdHNcdTIwMTRidXQgd2UgbXVzdCBhZGRyZXNzIHdvcmtlciBjb25kaXRpb25zLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ0ZhY2UgdGhlIExhYm9yIFRlbnNpb24nLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1JlY29nbml6ZSB0aGF0IGluZHVzdHJpYWwgcHJvZHVjdGl2aXR5IGNhbWUgd2l0aCBwYWluZnVsIGRpc3BsYWNlbWVudCBmb3IgaGFuZC13ZWF2ZXJzLicsXG4gICAgICAgICAgICAgIGNsdWU6ICdTZWxlY3QgXCJNaWxsIE93bmVycyB2cy4gSGFuZCBXZWF2ZXJzXCIgaW4gdGhlIEluZHVzdHJpYWwgU3RlYW0gQWdlIGNvbHVtbi4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiA0LFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdDb25uZWN0IEJhY2tsYXNoIHRvIFJlZm9ybScsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnVW5kZXJzdGFuZGluZyB3b3JrZXIgcHJvdGVzdHMgZXhwbGFpbnMgd2h5IGxhYm9yIGxhd3MgY2FtZSBuZXh0LicsXG4gICAgICAgICAgICAgIGNsdWU6ICdDaG9vc2UgdGhlIGNhcmQgYWJvdXQgZGlzcGxhY2VkIHdlYXZlcnMgcHJvdGVzdGluZyBoYXJzaCBhdXRvbWF0aW9uLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDMsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgZGlnaXRhbDogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICd3bF9kaWdpdGFsX2RlY295JyxcbiAgICAgICAgICBlcmFJZDogJ2RpZ2l0YWwnLFxuICAgICAgICAgIHRpdGxlOiAnWmVybyBDaGFuZ2UgdG8gTG9jYWwgVHJhZGVzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdMb2NhbCBwcmludCBuZXdzcGFwZXJzIGFuZCBuZWlnaGJvcmhvb2QgdmlkZW8gc2hvcHMga2VwdCByZWNvcmQgc2FsZXMgd2l0aCBubyBkaXNydXB0aW9uLicsXG4gICAgICAgICAgaXNNYXRjaDogZmFsc2UsXG4gICAgICAgICAgaW1wYWN0SGludDogJ092ZXJsb29rcyBwbGF0Zm9ybSBkaXNydXB0aW9uJyxcbiAgICAgICAgICBtaXNtYXRjaFJlYXNvbjpcbiAgICAgICAgICAgICdEaWdpdGFsIHBsYXRmb3JtcyByZXNoYXBlZCBhZHZlcnRpc2luZywgcmV0YWlsLCBhbmQgcm91dGluZSBvZmZpY2Ugam9icyBqdXN0IGFzIGVhcmxpZXIgcmV2b2x1dGlvbnMgcmVzaGFwZWQgb2xkZXIgdHJhZGVzLicsXG4gICAgICAgICAgZGViYXRlU3BlYWtlckE6IHtcbiAgICAgICAgICAgIHJvbGU6ICdMb2NhbCBFZGl0b3InLFxuICAgICAgICAgICAgcXVvdGU6ICdPbmxpbmUgcGxhdGZvcm1zIGNhcHR1cmVkIG91ciBhZCByZXZlbnVlXHUyMDE0aG93IGRvZXMgYSBzbWFsbCB0b3duIGtlZXAgbG9jYWwgam91cm5hbGlzbSBhbGl2ZT8nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlU3BlYWtlckI6IHtcbiAgICAgICAgICAgIHJvbGU6ICdTb2Z0d2FyZSBCdWlsZGVyJyxcbiAgICAgICAgICAgIHF1b3RlOiAnR2xvYmFsIGFwcHMgY3JlYXRlZCBtaWxsaW9ucyBvZiBuZXcgcmVtb3RlIGpvYnMsIGJ1dCB3ZSBuZWVkIGZhaXIgcnVsZXMgc28gbG9jYWwgY29tbXVuaXRpZXMgdGhyaXZlIHRvby4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlUmVzb2x1dGlvbnM6IFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdDb21wYXJlIFBsYXRmb3JtIFRyYWRlb2ZmcycsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnU3BvdCBib3RoIHRoZSBib29tIGluIGRpZ2l0YWwgY3JlYXRvcnMgYW5kIHRoZSBzdHJhaW4gb24gbG9jYWwgbWVkaWEgYW5kIHJvdXRpbmUgam9icy4nLFxuICAgICAgICAgICAgICBjbHVlOiAnU2VsZWN0IFwiUGxhdGZvcm1zIFNjYWxlLCBMb2NhbCBUcmFkZXMgU2hpZnRcIiBpbiB0aGUgTW9kZXJuIERpZ2l0YWwgRXJhIGNvbHVtbi4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiA0LFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdBZGRyZXNzIE1hcmtldCBDb25jZW50cmF0aW9uJyxcbiAgICAgICAgICAgICAgZGVzY3JpcHRpb246ICdXYXRjaCBob3cgZGlnaXRhbCBtb25vcG9saWVzIGVjaG8gZWFybGllciBpbmR1c3RyaWFsIHRydXN0cy4nLFxuICAgICAgICAgICAgICBjbHVlOiAnUGljayB0aGUgY2FyZCBtZW50aW9uaW5nIHNvZnR3YXJlIGJ1aWxkZXJzLCBhdXRvbWF0aW9uLCBhbmQgbG9jYWwgdHJhZGVzLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDMsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3dsX2RpZ2l0YWxfbWF0Y2gnLFxuICAgICAgICAgIGVyYUlkOiAnZGlnaXRhbCcsXG4gICAgICAgICAgdGl0bGU6ICdQbGF0Zm9ybXMgU2NhbGUsIExvY2FsIFRyYWRlcyBTaGlmdCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnU29mdHdhcmUgY3JlYXRvcnMgYW5kIHJlbW90ZSBsZWFybmVycyBib29tZWQgd2hpbGUgbG9jYWwgcHJpbnQgc2hvcHMgYW5kIHJvdXRpbmUgcm9sZXMgZmFjZWQge2F1dG9tYXRpb259IGFuZCB7bW9ub3BvbHl9IHByZXNzdXJlLicsXG4gICAgICAgICAgaXNNYXRjaDogdHJ1ZSxcbiAgICAgICAgICBpbXBhY3RIaW50OiAnR2xvYmFsIHNjYWxlIHZzLiBsb2NhbCBkaXNydXB0aW9uJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBzdGFiaWxpemF0aW9uVGl0bGU6ICdTdGFiaWxpemUgRGlzcnVwdGVkIFdvcmtlcnMnLFxuICAgIHN0YWJpbGl6YXRpb25Qcm9tcHQ6XG4gICAgICAnQmFja2xhc2ggZ3Jvd3Mgd2hlbiB3b3JrZXJzIGZlZWwgYWJhbmRvbmVkLiBDaG9vc2UgYSByZWFsLXdvcmxkIHBvbGljeSB3b3JrZmxvdyB0byBoZWxwIGNvbW11bml0aWVzIGFkYXB0IGZhaXJseS4nLFxuICAgIHBvbGljaWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncG9sX3JvdzNfcmV0cmFpbicsXG4gICAgICAgIHRpdGxlOiAnUHVibGljIFJldHJhaW5pbmcgJiBTYWZldHkgQ29tcGFjdHMnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnQ3JlYXRlIHBhaWQgYXBwcmVudGljZXNoaXBzLCBuaWdodCBzY2hvb2xzLCBhbmQgZmFpciB3b3JrcGxhY2Ugc2FmZXR5IGNvZGVzIHNvIGRpc3BsYWNlZCB3b3JrZXJzIHRyYW5zaXRpb24gaW50byBuZXcgcm9sZXMuJyxcbiAgICAgICAgcmVhbFdvcmxkTGluazogJ1JlYWwtV29ybGQgUGFyYWxsZWw6IENvbW11bml0eSBjb2xsZWdlIHJldHJhaW5pbmcgZ3JhbnRzICYgd29ya3BsYWNlIHNhZmV0eSBib2FyZHMuJyxcbiAgICAgICAgbGl0ZXJhY3lEZWx0YTogMTAsXG4gICAgICAgIGxhYm9yRGVsdGE6IDE4LFxuICAgICAgICB0cnVzdERlbHRhOiAxMixcbiAgICAgICAgaW5zaWdodEJvbnVzOiAxNjAsXG4gICAgICAgIGlzUmVjb21tZW5kZWQ6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BvbF9yb3czX2lnbm9yZScsXG4gICAgICAgIHRpdGxlOiAnSGFuZHMtT2ZmIE1hcmtldCBTaG9jaycsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdMZWF2ZSBkaXNwbGFjZWQgZmFtaWxpZXMgdG8gZmVuZCBmb3IgdGhlbXNlbHZlcyB3aGlsZSBtYXhpbWl6aW5nIHNob3J0LXRlcm0gb3V0cHV0LicsXG4gICAgICAgIHJlYWxXb3JsZExpbms6ICdSZWFsLVdvcmxkIFBhcmFsbGVsOiBVbmJ1ZmZlcmVkIGxheW9mZnMgdGhhdCBkZWVwZW4gY29tbXVuaXR5IGRpc3RydXN0LicsXG4gICAgICAgIGxpdGVyYWN5RGVsdGE6IDIsXG4gICAgICAgIGxhYm9yRGVsdGE6IC0xMCxcbiAgICAgICAgdHJ1c3REZWx0YTogLTYsXG4gICAgICAgIGluc2lnaHRCb251czogOTUsXG4gICAgICAgIGlzUmVjb21tZW5kZWQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJld2FyZEJ1ZmY6IHtcbiAgICAgIGlkOiAnY2l2aWNfZm9yZXNpZ2h0JyxcbiAgICAgIG5hbWU6ICdDaXZpYyBGb3Jlc2lnaHQnLFxuICAgICAgc2hvcnREZXNjOiAnKzUwJSBNZXRlciBnYWlucyAmIEltcGFjdCBQcmV2aWV3cycsXG4gICAgICB3aXphcmRFeHBsYW5hdGlvbjpcbiAgICAgICAgJ1lvdSB1bmxvY2tlZCBDaXZpYyBGb3Jlc2lnaHQhIEV2ZXJ5IGZ1dHVyZSBjaXZpYyByZWZvcm0gZ3JhbnRzICs1MCUgc3Ryb25nZXIgbWV0ZXIgYm9vc3RzLCBhbmQgZXZpZGVuY2UgY2FyZHMgbm93IHJldmVhbCB0aGVpciByZWFsLXdvcmxkIGltcGFjdCBwcmV2aWV3LicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW5zdGl0dXRpb25hbF9yZWZvcm1zJyxcbiAgICBpbmRleDogMyxcbiAgICB0aXRsZTogJ0luc3RpdHV0aW9uYWwgUmVmb3JtcycsXG4gICAgc2hvcnRTdWJ0aXRsZTogJ1doYXQgY2l2aWMgcnVsZXMgc3RhYmlsaXplZCBzb2NpZXR5PycsXG4gICAgdGhlc2lzUHJvbXB0OlxuICAgICAgJ0xpbmsgdGhlIGxhc3Rpbmcge2NpdmljIGluc3RpdHV0aW9ufSBlYWNoIGVyYSBidWlsdCB0byB0dXJuIGRpc3J1cHRpb24gaW50byBicm9hZCBwdWJsaWMgdHJ1c3QgYW5kIHNoYXJlZCBvcHBvcnR1bml0eS4nLFxuICAgIGhhcm1vbnlTdW1tYXJ5OlxuICAgICAgJ1RlY2hub2xvZ3kgYWxvbmUgbmV2ZXIgZ3VhcmFudGVlcyBwcm9ncmVzcy4gRWFjaCByZXZvbHV0aW9uIG9ubHkgYmVjYW1lIGJyb2FkbHkgYmVuZWZpY2lhbCBvbmNlIGNvbW11bml0aWVzIGJ1aWx0IGNpdmljIGluc3RpdHV0aW9uc1x1MjAxNGxpYnJhcmllcywgcGVlciByZXZpZXcsIGxhYm9yICYgc2Nob29sIGxhd3MsIGFuZCBkaWdpdGFsIHJpZ2h0cy4nLFxuICAgIGNhcmRzQnlFcmE6IHtcbiAgICAgIHByaW50OiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2lyX3ByaW50X21hdGNoJyxcbiAgICAgICAgICBlcmFJZDogJ3ByaW50JyxcbiAgICAgICAgICB0aXRsZTogJ1B1YmxpYyBMaWJyYXJpZXMgJiBDb3B5cmlnaHQnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgJ1Rvd25zIGJ1aWx0IHB1YmxpYyBsZW5kaW5nIGxpYnJhcmllcywgbG9jYWwgc2Nob29scywgYW5kIGF1dGhvciBjb3B5cmlnaHQgYXMgYSBsYXN0aW5nIHtjaXZpYyBpbnN0aXR1dGlvbn0uJyxcbiAgICAgICAgICBpc01hdGNoOiB0cnVlLFxuICAgICAgICAgIGltcGFjdEhpbnQ6ICdTaGFyZWQgYWNjZXNzICsgY3JlYXRvciByaWdodHMnLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdpcl9wcmludF9kZWNveScsXG4gICAgICAgICAgZXJhSWQ6ICdwcmludCcsXG4gICAgICAgICAgdGl0bGU6ICdQZXJtYW5lbnQgQmFuIG9uIE1ldGFsIFR5cGUnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgJ0NpdGllcyBvdXRsYXdlZCBwcmludGluZyBwcmVzc2VzIGZvcmV2ZXIgYW5kIG9yZGVyZWQgYWxsIHByaW50ZWQgYm9va3MgZGVzdHJveWVkLicsXG4gICAgICAgICAgaXNNYXRjaDogZmFsc2UsXG4gICAgICAgICAgaW1wYWN0SGludDogJ1N1cHByZXNzZXMgaW5ub3ZhdGlvbicsXG4gICAgICAgICAgbWlzbWF0Y2hSZWFzb246XG4gICAgICAgICAgICAnQmFucyBjb3VsZCBub3Qgc3RvcCBwcmludGluZzsgbGFzdGluZyBzdGFiaWxpdHkgY2FtZSBmcm9tIGxpYnJhcmllcywgc2Nob29scywgYW5kIGZhaXIgcHVibGlzaGluZyBsYXdzLicsXG4gICAgICAgICAgZGViYXRlU3BlYWtlckE6IHtcbiAgICAgICAgICAgIHJvbGU6ICdDZW5zb3IgT2ZmaWNpYWwnLFxuICAgICAgICAgICAgcXVvdGU6ICdPdXRsYXdpbmcgZXZlcnkgcHJlc3MgaXMgdGhlIG9ubHkgd2F5IHRvIGtlZXAgcHVibGljIHBlYWNlIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQjoge1xuICAgICAgICAgICAgcm9sZTogJ1Rvd24gQ291bmNpbG9yJyxcbiAgICAgICAgICAgIHF1b3RlOiAnQmFucyBkcml2ZSBwYW1waGxldHMgdW5kZXJncm91bmQuIFB1YmxpYyBsaWJyYXJpZXMgYW5kIGNsZWFyIGNvcHlyaWdodCBydWxlcyBidWlsZCByZWFsIGNpdmljIHRydXN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ0J1aWxkIENvbnN0cnVjdGl2ZSBHdWFyZHJhaWxzJyxcbiAgICAgICAgICAgICAgZGVzY3JpcHRpb246ICdDaG9vc2UgcHVibGljIGVkdWNhdGlvbiBhbmQgZmFpciBhdXRob3IgcmlnaHRzIG92ZXIgdG90YWwgYmFucy4nLFxuICAgICAgICAgICAgICBjbHVlOiAnU2VsZWN0IFwiUHVibGljIExpYnJhcmllcyAmIENvcHlyaWdodFwiIGluIHRoZSBQcmludGluZyBQcmVzcyBjb2x1bW4uJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogNCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRpdGxlOiAnRXhwYW5kIENpdmljIExpdGVyYWN5JyxcbiAgICAgICAgICAgICAgZGVzY3JpcHRpb246ICdMaWJyYXJpZXMgdHVybmVkIHByaW50aW5nIGludG8gYSBmb3VuZGF0aW9uIGZvciBpbmZvcm1lZCBjaXRpemVucy4nLFxuICAgICAgICAgICAgICBjbHVlOiAnUGljayB0aGUgY2FyZCBhYm91dCBwdWJsaWMgbGVuZGluZyBsaWJyYXJpZXMgYW5kIGNvcHlyaWdodC4nLFxuICAgICAgICAgICAgICB0cnVzdERlbHRhOiAzLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIHNjaWVuY2U6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnaXJfc2NpZW5jZV9kZWNveScsXG4gICAgICAgICAgZXJhSWQ6ICdzY2llbmNlJyxcbiAgICAgICAgICB0aXRsZTogJ1ByaXZhdGUgUm95YWwgQXN0cm9sb2d5JyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdDb3VydHMgcmVwbGFjZWQgcHVibGljIG9ic2VydmF0b3JpZXMgd2l0aCBzZWNyZXQgZm9ydHVuZS10ZWxsaW5nIGFkdmlzb3JzLicsXG4gICAgICAgICAgaXNNYXRjaDogZmFsc2UsXG4gICAgICAgICAgaW1wYWN0SGludDogJ0FiYW5kb25zIHB1YmxpYyB2ZXJpZmljYXRpb24nLFxuICAgICAgICAgIG1pc21hdGNoUmVhc29uOlxuICAgICAgICAgICAgJ1RoZSBTY2llbnRpZmljIFJldm9sdXRpb24gc3RhYmlsaXplZCB0aHJvdWdoIGNoYXJ0ZXJlZCBhY2FkZW1pZXMgYW5kIG9wZW4gcGVlciByZXZpZXcsIG5vdCBzZWNyZXQgZm9ydHVuZS10ZWxsaW5nLicsXG4gICAgICAgICAgZGViYXRlU3BlYWtlckE6IHtcbiAgICAgICAgICAgIHJvbGU6ICdDb3VydCBBc3Ryb2xvZ2VyJyxcbiAgICAgICAgICAgIHF1b3RlOiAnV2h5IGxldCB0aGUgcHVibGljIGluc3BlY3Qgb3VyIGNoYXJ0cyB3aGVuIHByaXZhdGUgcHJlZGljdGlvbnMgZmxhdHRlciBydWxlcnM/JyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIGRlYmF0ZVNwZWFrZXJCOiB7XG4gICAgICAgICAgICByb2xlOiAnQWNhZGVteSBGZWxsb3cnLFxuICAgICAgICAgICAgcXVvdGU6ICdPcGVuIHNvY2lldGllcyBhbmQgcGVlciByZXZpZXcgbGV0IGFueW9uZSB2ZXJpZnkgZmFjdHMgYW5kIGJ1aWxkIHNhZmVyIGJyaWRnZXMgYW5kIG1lZGljaW5lLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ1VwaG9sZCBPcGVuIEFjYWRlbWllcycsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQ2hhcnRlcmVkIHNjaWVudGlmaWMgc29jaWV0aWVzIG1hZGUgZXZpZGVuY2UgYSBzaGFyZWQgcHVibGljIGFzc2V0LicsXG4gICAgICAgICAgICAgIGNsdWU6ICdTZWxlY3QgXCJPcGVuIEFjYWRlbWllcyAmIFBlZXIgUmV2aWV3XCIgaW4gdGhlIFNjaWVudGlmaWMgUmV2b2x1dGlvbiBjb2x1bW4uJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogNCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRpdGxlOiAnSW5zdGl0dXRpb25hbGl6ZSBWZXJpZmljYXRpb24nLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1BlZXIgcmV2aWV3IHByb3RlY3RzIHNvY2lldHkgZnJvbSBiaWFzZWQgb3IgdW52ZXJpZmllZCBjbGFpbXMuJyxcbiAgICAgICAgICAgICAgY2x1ZTogJ1BpY2sgdGhlIGNhcmQgbWVudGlvbmluZyBjaGFydGVyZWQgc2NpZW5jZSBzb2NpZXRpZXMgYW5kIHBlZXIgcmV2aWV3LicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDMsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2lyX3NjaWVuY2VfbWF0Y2gnLFxuICAgICAgICAgIGVyYUlkOiAnc2NpZW5jZScsXG4gICAgICAgICAgdGl0bGU6ICdPcGVuIEFjYWRlbWllcyAmIFBlZXIgUmV2aWV3JyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdDaGFydGVyZWQgc2NpZW5jZSBzb2NpZXRpZXMgYnVpbHQge3BlZXIgcmV2aWV3fSwgc2hhcmVkIG1lYXN1cmVtZW50cywgYW5kIHB1YmxpYyBsZWN0dXJlcy4nLFxuICAgICAgICAgIGlzTWF0Y2g6IHRydWUsXG4gICAgICAgICAgaW1wYWN0SGludDogJ1RydXN0d29ydGh5IG9wZW4gc2NpZW5jZScsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgc3RlYW06IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnaXJfc3RlYW1fbWF0Y2gnLFxuICAgICAgICAgIGVyYUlkOiAnc3RlYW0nLFxuICAgICAgICAgIHRpdGxlOiAnTGFib3IgTGF3cyAmIFB1YmxpYyBTY2hvb2xzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdDb21tdW5pdGllcyB3b24gY2hpbGQtbGFib3IgYmFucywgZmFjdG9yeSBzYWZldHkgYm9hcmRzLCB1bmlvbnMsIGFuZCBmcmVlIHB1YmxpYyBLXHUyMDEzMTIgc2Nob29saW5nLicsXG4gICAgICAgICAgaXNNYXRjaDogdHJ1ZSxcbiAgICAgICAgICBpbXBhY3RIaW50OiAnUHJvdGVjdHMgZmFtaWxpZXMgJiBlZHVjYXRlcyB5b3V0aCcsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2lyX3N0ZWFtX2RlY295JyxcbiAgICAgICAgICBlcmFJZDogJ3N0ZWFtJyxcbiAgICAgICAgICB0aXRsZTogJ0Fib2xpc2ggU2FmZXR5IEluc3BlY3Rpb25zJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdMYXdtYWtlcnMgY2xvc2VkIHB1YmxpYyBjbGFzc3Jvb21zIGFuZCByZW1vdmVkIGFsbCBsaW1pdHMgb24gZGFuZ2Vyb3VzIG1pbGwgd29yay4nLFxuICAgICAgICAgIGlzTWF0Y2g6IGZhbHNlLFxuICAgICAgICAgIGltcGFjdEhpbnQ6ICdEZWVwZW5zIHNvY2lhbCBjcmlzaXMnLFxuICAgICAgICAgIG1pc21hdGNoUmVhc29uOlxuICAgICAgICAgICAgJ1JlbW92aW5nIHNhZmVndWFyZHMgd29yc2VuZWQgdW5yZXN0OyBpbmR1c3RyaWFsIHNvY2lldGllcyBzdGFiaWxpemVkIGJ5IGJ1aWxkaW5nIGxhYm9yIHN0YW5kYXJkcyBhbmQgcHVibGljIHNjaG9vbHMuJyxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQToge1xuICAgICAgICAgICAgcm9sZTogJ1VucmVndWxhdGVkIFNwZWN1bGF0b3InLFxuICAgICAgICAgICAgcXVvdGU6ICdTYWZldHkgaW5zcGVjdGlvbnMgYW5kIGNsYXNzcm9vbXMgY29zdCBtb25leVx1MjAxNGxldCBmYWN0b3JpZXMgcnVuIHdpdGhvdXQgcnVsZXMhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIGRlYmF0ZVNwZWFrZXJCOiB7XG4gICAgICAgICAgICByb2xlOiAnQ2l2aWMgUmVmb3JtZXInLFxuICAgICAgICAgICAgcXVvdGU6ICdIZWFsdGh5LCBlZHVjYXRlZCBjaXRpemVucyBidWlsZCBhIHN0cm9uZ2VyIGVjb25vbXkgdGhhbiBleGhhdXN0ZWQgY2hpbGQgbGFib3JlcnMgZXZlciBjb3VsZC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgZGViYXRlUmVzb2x1dGlvbnM6IFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdGl0bGU6ICdJbnZlc3QgaW4gU2Nob29scyAmIFNhZmV0eScsXG4gICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnUmVjb2duaXplIHB1YmxpYyBzY2hvb2xzIGFuZCBsYWJvciBsYXdzIGFzIHRoZSBzdGFiaWxpemluZyBwaWxsYXJzIG9mIHRoZSBTdGVhbSBBZ2UuJyxcbiAgICAgICAgICAgICAgY2x1ZTogJ1NlbGVjdCBcIkxhYm9yIExhd3MgJiBQdWJsaWMgU2Nob29sc1wiIGluIHRoZSBJbmR1c3RyaWFsIFN0ZWFtIEFnZSBjb2x1bW4uJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogNCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRpdGxlOiAnUHJvdGVjdCBMb25nLVRlcm0gU3RhYmlsaXR5JyxcbiAgICAgICAgICAgICAgZGVzY3JpcHRpb246ICdGYWlyIHN0YW5kYXJkcyByYWlzZWQgbGl2aW5nIGNvbmRpdGlvbnMgYWNyb3NzIGVudGlyZSBuYXRpb25zLicsXG4gICAgICAgICAgICAgIGNsdWU6ICdQaWNrIHRoZSBjYXJkIHdpdGggY2hpbGQtbGFib3IgYmFucyBhbmQgZnJlZSBwdWJsaWMgc2Nob29saW5nLicsXG4gICAgICAgICAgICAgIHRydXN0RGVsdGE6IDMsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgZGlnaXRhbDogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdpcl9kaWdpdGFsX21hdGNoJyxcbiAgICAgICAgICBlcmFJZDogJ2RpZ2l0YWwnLFxuICAgICAgICAgIHRpdGxlOiAnRGF0YSBQcml2YWN5ICYgRGlnaXRhbCBMaXRlcmFjeScsXG4gICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAnU29jaWV0aWVzIGJ1aWxkIHN0dWRlbnQgcHJpdmFjeSBsYXdzLCB7YWxnb3JpdGhtfSBhdWRpdHMsIGFuZCBLXHUyMDEzMTIgbWVkaWEge2xpdGVyYWN5fSBwcm9ncmFtcy4nLFxuICAgICAgICAgIGlzTWF0Y2g6IHRydWUsXG4gICAgICAgICAgaW1wYWN0SGludDogJ0VtcG93ZXJpbmcgZGlnaXRhbCBjaXRpemVucycsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2lyX2RpZ2l0YWxfZGVjb3knLFxuICAgICAgICAgIGVyYUlkOiAnZGlnaXRhbCcsXG4gICAgICAgICAgdGl0bGU6ICdaZXJvIE9ubGluZSBTYWZlZ3VhcmRzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICdOYXRpb25zIGVuZGVkIGFsbCBjb25zdW1lciBwcml2YWN5IHByb3RlY3Rpb25zIGFuZCBjdXQgY29tcHV0ZXIgZWR1Y2F0aW9uIGZyb20gc2Nob29scy4nLFxuICAgICAgICAgIGlzTWF0Y2g6IGZhbHNlLFxuICAgICAgICAgIGltcGFjdEhpbnQ6ICdMZWF2ZXMgY2l0aXplbnMgdnVsbmVyYWJsZScsXG4gICAgICAgICAgbWlzbWF0Y2hSZWFzb246XG4gICAgICAgICAgICAnSnVzdCBsaWtlIGVhcmxpZXIgZXJhcyBuZWVkZWQgbGlicmFyaWVzIGFuZCBzYWZldHkgbGF3cywgdGhlIGRpZ2l0YWwgZXJhIG5lZWRzIHByaXZhY3kgcnVsZXMgYW5kIGRpZ2l0YWwgbGl0ZXJhY3kuJyxcbiAgICAgICAgICBkZWJhdGVTcGVha2VyQToge1xuICAgICAgICAgICAgcm9sZTogJ0RhdGEgQnJva2VyJyxcbiAgICAgICAgICAgIHF1b3RlOiAnQ29sbGVjdGluZyBldmVyeSBjbGljayB3aXRoIG5vIHJ1bGVzIGlzIGVhc2llciBmb3IgYnVzaW5lc3NcdTIwMTR3aHkgYm90aGVyIHRlYWNoaW5nIHByaXZhY3k/JyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIGRlYmF0ZVNwZWFrZXJCOiB7XG4gICAgICAgICAgICByb2xlOiAnQ2l2aWMgRWR1Y2F0b3InLFxuICAgICAgICAgICAgcXVvdGU6ICdKdXN0IGxpa2UgcHVibGljIHNjaG9vbHMgYW5zd2VyZWQgdGhlIFN0ZWFtIEFnZSwgZGlnaXRhbCBsaXRlcmFjeSBhbmQgcHJpdmFjeSBsYXdzIHByb3RlY3QgdG9kYXlcdTIwMTlzIGZhbWlsaWVzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBkZWJhdGVSZXNvbHV0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB0aXRsZTogJ01vZGVybml6ZSBDaXZpYyBHdWFyZHJhaWxzJyxcbiAgICAgICAgICAgICAgZGVzY3JpcHRpb246ICdDb25uZWN0IGhpc3RvcmljYWwgcmVmb3JtcyBkaXJlY3RseSB0byB0b2RheVx1MjAxOXMgcHJpdmFjeSBhbmQgbWVkaWEtbGl0ZXJhY3kgaW5zdGl0dXRpb25zLicsXG4gICAgICAgICAgICAgIGNsdWU6ICdTZWxlY3QgXCJEYXRhIFByaXZhY3kgJiBEaWdpdGFsIExpdGVyYWN5XCIgaW4gdGhlIE1vZGVybiBEaWdpdGFsIEVyYSBjb2x1bW4uJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogNCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHRpdGxlOiAnRW1wb3dlciBTdHVkZW50cyAmIFBhcmVudHMnLFxuICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1RyYW5zcGFyZW50IGFsZ29yaXRobXMgYW5kIHN0cm9uZyBkaWdpdGFsIGxpdGVyYWN5IGJ1aWxkIGxhc3RpbmcgcHVibGljIHRydXN0LicsXG4gICAgICAgICAgICAgIGNsdWU6ICdQaWNrIHRoZSBjYXJkIGFib3V0IHN0dWRlbnQgcHJpdmFjeSBsYXdzIGFuZCBLXHUyMDEzMTIgbWVkaWEgbGl0ZXJhY3kuJyxcbiAgICAgICAgICAgICAgdHJ1c3REZWx0YTogMyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgXSxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBzdGFiaWxpemF0aW9uVGl0bGU6ICdSYXRpZnkgdGhlIEdsb2JhbCBDaXZpYyBBdGxhcycsXG4gICAgc3RhYmlsaXphdGlvblByb21wdDpcbiAgICAgICdBbGwgZm91ciBoaXN0b3JpY2FsIHBhdHRlcm5zIGFyZSBsaW5rZWQhIENob29zZSB0aGUgZ3VpZGluZyBwcmluY2lwbGUgZm9yIHlvdXIgZmluYWwgTWFjcm8tSGlzdG9yaWFuIENoYXJ0ZXIuJyxcbiAgICBwb2xpY2llczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BvbF9yb3c0X2NvbW1vbnMnLFxuICAgICAgICB0aXRsZTogJ09wZW4gS25vd2xlZGdlICYgU2hhcmVkIE9wcG9ydHVuaXR5IENoYXJ0ZXInLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnUGFpciBldmVyeSBtYWpvciB0ZWNobm9sb2dpY2FsIGxlYXAgd2l0aCBmcmVlIHB1YmxpYyBsZWFybmluZywgZmFpciB3b3JrZXIgdHJhbnNpdGlvbnMsIGFuZCB0cmFuc3BhcmVudCBjaXZpYyBvdmVyc2lnaHQuJyxcbiAgICAgICAgcmVhbFdvcmxkTGluazogJ1JlYWwtV29ybGQgUGFyYWxsZWw6IE1vZGVybiBLXHUyMDEzMTIgU1RFTSArIGNpdmljcyBjdXJyaWN1bGEgYW5kIG9wZW4gcHVibGljIGRhdGEgc3RhbmRhcmRzLicsXG4gICAgICAgIGxpdGVyYWN5RGVsdGE6IDE4LFxuICAgICAgICBsYWJvckRlbHRhOiAxNixcbiAgICAgICAgdHJ1c3REZWx0YTogMTgsXG4gICAgICAgIGluc2lnaHRCb251czogMjIwLFxuICAgICAgICBpc1JlY29tbWVuZGVkOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwb2xfcm93NF9jYXV0aW91cycsXG4gICAgICAgIHRpdGxlOiAnSW5jcmVtZW50YWwgUmVnaW9uYWwgUGlsb3RzJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ1Rlc3QgbmV3IGNpdmljIGluc3RpdHV0aW9ucyB0b3duIGJ5IHRvd24sIG1lYXN1cmluZyBsaXRlcmFjeSBhbmQgdHJ1c3QgYmVmb3JlIHNjYWxpbmcgbmF0aW9uYWxseS4nLFxuICAgICAgICByZWFsV29ybGRMaW5rOiAnUmVhbC1Xb3JsZCBQYXJhbGxlbDogTXVuaWNpcGFsIGJyb2FkYmFuZCBhbmQgbG9jYWwgY2l0aXplbi1hc3NlbWJseSB0cmlhbHMuJyxcbiAgICAgICAgbGl0ZXJhY3lEZWx0YTogMTIsXG4gICAgICAgIGxhYm9yRGVsdGE6IDEyLFxuICAgICAgICB0cnVzdERlbHRhOiAxNCxcbiAgICAgICAgaW5zaWdodEJvbnVzOiAxODAsXG4gICAgICAgIGlzUmVjb21tZW5kZWQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJld2FyZEJ1ZmY6IHtcbiAgICAgIGlkOiAnb3Blbl9jb21tb25zJyxcbiAgICAgIG5hbWU6ICdPcGVuIEtub3dsZWRnZSBDb21tb25zJyxcbiAgICAgIHNob3J0RGVzYzogJ0dyYW5kIE1hY3JvLUhpc3RvcmlhbiBNYXN0ZXJ5JyxcbiAgICAgIHdpemFyZEV4cGxhbmF0aW9uOlxuICAgICAgICAnWW91IGhhdmUgbWFwcGVkIGFsbCBmb3VyIHdvcmxkLXRyYW5zZm9ybWluZyBlcmFzIHNpZGUgYnkgc2lkZSBhbmQgc3RhYmlsaXplZCB0aGVpciBjaXZpYyBpbnN0aXR1dGlvbnMhJyxcbiAgICB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTID0gW1xuICB7XG4gICAga2lja2VyOiAnV2VsY29tZSwgTWFjcm8tSGlzdG9yaWFuICgxIC8gMyknLFxuICAgIHRpdGxlOiAnRm91ciBSZXZvbHV0aW9ucywgU2lkZSBieSBTaWRlJyxcbiAgICBib2R5OiAnVGhpcyBpbnRlcmFjdGl2ZSBhdGxhcyBjb21wYXJlcyBmb3VyIHdvcmxkLWNoYW5naW5nIGVyYXMgYWNyb3NzIGZvdXIgcm93czogQ2F1c2FsIERyaXZlcnMsIFNwZWVkIG9mIERpZmZ1c2lvbiwgV2lubmVycyAmIExvc2VycywgYW5kIEluc3RpdHV0aW9uYWwgUmVmb3Jtcy4gWW91ciBnb2FsIGlzIHRvIHVuY292ZXIgdGhlIHJlY3VycmluZyBwYXR0ZXJuIHRoYXQgY29ubmVjdHMgYWxsIGZvdXIgY29sdW1ucyBpbiBlYWNoIHJvdy4nLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnSG93IHRvIExpbmsgUGF0dGVybnMgKDIgLyAzKScsXG4gICAgdGl0bGU6ICdTZWxlY3QgMSBDYXJkIFBlciBFcmEgJiBMb2NrIHRoZSBHb2xkIExpbmUnLFxuICAgIGJvZHk6ICdJbiB0aGUgYWN0aXZlIHJvdywgcGljayBvbmUgaGlzdG9yaWNhbCBjYXJkIGluIGVhY2ggb2YgdGhlIDQgZXJhIGNvbHVtbnMuIEdsb3dpbmcgZ29sZCBjb25uZWN0aW9uIGxpbmVzIHdpbGwgYXJjIGJldHdlZW4geW91ciBzZWxlY3Rpb25zLiBUYXAgYW55IGRvdHRlZC11bmRlcmxpbmVkIHdvcmQgbGlrZSB7ZGlmZnVzaW9ufSBvciB7ZW1waXJpY2lzbX0gYW55dGltZSBmb3IgYSBwbGFpbi1FbmdsaXNoIGRlZmluaXRpb24hJyxcbiAgfSxcbiAge1xuICAgIGtpY2tlcjogJ0RlYmF0ZXMsIE1ldGVycyAmIFJlc2VhcmNoIEJ1ZmZzICgzIC8gMyknLFxuICAgIHRpdGxlOiAnUmVzb2x2ZSBGcmljdGlvbiAmIFN0YWJpbGl6ZSBJbnN0aXR1dGlvbnMnLFxuICAgIGJvZHk6ICdXaGVuIGFsbCA0IGNhcmRzIG1hdGNoIHRoZSBoaXN0b3JpY2FsIHBhdHRlcm4sIHRoZSByb3cgbG9ja3MgaW4gaGFybW9ueSBhbmQgdW5sb2NrcyBhIENpdmljIFBvbGljeSBjaG9pY2UgdGhhdCByYWlzZXMgTGl0ZXJhY3ksIExhYm9yIFN0YWJpbGl0eSwgYW5kIENpdmljIFRydXN0XHUyMDE0cGx1cyBhIHBlcm1hbmVudCBSZXNlYXJjaCBCdWZmLiBJZiBjYXJkcyBjb25mbGljdCwgYSBicmllZiBQdWJsaWMgRGViYXRlIGxldHMgeW91IHJlc29sdmUgdGhlIHRlbnNpb24gYW5kIGxlYXJuIHdoeSEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHtcbiAgZGVsZXRlU3RhdGUsXG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEF0bGFzQ2FudmFzUmVuZGVyZXIsIHR5cGUgTGlua0NoYWluLCB0eXBlIExpbmtOb2RlUG9pbnQgfSBmcm9tICcuL2NhbnZhc1ZmeCc7XG5pbXBvcnQgeyBFUkFTLCBNQVRSSVhfUk9XUywgVFVUT1JJQUxfU1RFUFMsIFZPQ0FCVUxBUlkgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBFcmFJZCxcbiAgRXZpZGVuY2VDYXJkLFxuICBNYXRyaXhSb3dEZWYsXG4gIFBvbGljeU9wdGlvbixcbiAgUmVzZWFyY2hCdWZmLFxuICBSb3dJZCxcbiAgU2F2ZWRBdGxhc1N0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYXRsYXNfcmV2b2x1dGlvbnNfc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZWRBdGxhc1N0YXRlID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBhY3RpdmVSb3dJbmRleDogMCxcbiAgbG9ja2VkUm93czogW10sXG4gIHNlbGVjdGVkQnlSb3c6IHt9LFxuICBidWZmczogW10sXG4gIG1ldGVyczogeyBsaXRlcmFjeTogNDAsIGxhYm9yOiA0NSwgdHJ1c3Q6IDQ1IH0sXG4gIHNjb3JlOiAwLFxuICBmcmljdGlvbkNvdW50OiAwLFxuICB0dXRvcmlhbERvbmU6IGZhbHNlLFxuICBzZWVuV2l6YXJkczogW10sXG4gIGhpZ2hTY29yZTogMCxcbn07XG5cbmZ1bmN0aW9uIGNsYW1wTWV0ZXIodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCh2KSkpO1xufVxuXG5mdW5jdGlvbiBlc2NhcGVIdG1sKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiB0ZXh0XG4gICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAucmVwbGFjZSgvPC9nLCAnJmx0OycpXG4gICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgIC5yZXBsYWNlKC9cIi9nLCAnJnF1b3Q7Jyk7XG59XG5cbmZ1bmN0aW9uIHJlbmRlclJpY2hUZXh0KHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IGVzY2FwZWQgPSBlc2NhcGVIdG1sKHRleHQpO1xuICByZXR1cm4gZXNjYXBlZC5yZXBsYWNlKC9cXHsoW159XSspXFx9L2csIChfbWF0Y2gsIHJhd1Rlcm06IHN0cmluZykgPT4ge1xuICAgIGNvbnN0IGtleSA9IHJhd1Rlcm0udG9Mb3dlckNhc2UoKTtcbiAgICBpZiAoIVZPQ0FCVUxBUllba2V5XSkgcmV0dXJuIHJhd1Rlcm07XG4gICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiB0YWJpbmRleD1cIjBcIiByb2xlPVwiYnV0dG9uXCIgZGF0YS12b2NhYj1cIiR7ZXNjYXBlSHRtbChrZXkpfVwiPiR7ZXNjYXBlSHRtbChyYXdUZXJtKX08L3NwYW4+YDtcbiAgfSk7XG59XG5cbmNsYXNzIEF0bGFzT2ZSZXZvbHV0aW9uc0dhbWUge1xuICBwcml2YXRlIHJlbmRlcmVyOiBBdGxhc0NhbnZhc1JlbmRlcmVyO1xuICBwcml2YXRlIGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdhdGxhc19yZXZvbHV0aW9uc19tdXRlJyxcbiAgfSk7XG4gIHByaXZhdGUgYXVkaW9Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhdWRpb1VubG9ja2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzdGF0ZTogU2F2ZWRBdGxhc1N0YXRlID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgbW9iaWxlRm9jdXNlZEVyYTogRXJhSWQgPSAncHJpbnQnO1xuICBwcml2YXRlIGZvY3VzZWRFcmFJbmRleCA9IDA7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwSW5kZXggPSAtMTtcbiAgcHJpdmF0ZSBoaW50ZWRDYXJkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgaGludFVzZWRSb3dzID0gbmV3IFNldDxSb3dJZD4oKTtcbiAgcHJpdmF0ZSBmcmljdGlvbkNhcmRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRzID0gMDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwta2lja2VyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXRTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm93UGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm93LXBpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxMaXRlcmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbGl0ZXJhY3knKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJMaXRlcmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItbGl0ZXJhY3knKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxMYWJvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbGFib3InKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJMYWJvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItbGFib3InKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxUcnVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdHJ1c3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJUcnVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItdHJ1c3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aGVzaXNUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGhlc2lzLXRhZycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRoZXNpc1Byb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aGVzaXMtcHJvbXB0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnVmZlBpbGxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J1ZmYtcGlsbHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVmVyaWZ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12ZXJpZnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXRvcmlhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9iaWxlRXJhVGFicyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2JpbGUtZXJhLXRhYnMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYXRyaXhTY3JvbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWF0cml4LXNjcm9sbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1hdHJpeEdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWF0cml4LWdyaWQnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FyZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWtpY2tlcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYm9keScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsRXh0cmEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZXh0cmEnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEZvb3RlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1mb290ZXInKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHZvY2FiUG9wb3ZlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2NhYi1wb3BvdmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdm9jYWJQb3BXb3JkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZvY2FiLXBvcC13b3JkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdm9jYWJQb3BEZWYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm9jYWItcG9wLWRlZicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZvY2FiUG9wRXhhbXBsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2NhYi1wb3AtZXhhbXBsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZvY2FiUG9wQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm9jYWItcG9wLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgYmdDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXRsYXMtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3QgdmZ4Q2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZmeC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IEF0bGFzQ2FudmFzUmVuZGVyZXIoYmdDYW52YXMsIHZmeENhbnZhcyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5pbml0QXN5bmMoKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBpbml0QXN5bmMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGZvbnQgcmVhZGluZXNzIGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG5cbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlZEF0bGFzU3RhdGU+PihTQVZFX0tFWSwge30pO1xuICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcgJiYgQXJyYXkuaXNBcnJheShsb2FkZWQubG9ja2VkUm93cykpIHtcbiAgICAgIHRoaXMuc3RhdGUgPSB7XG4gICAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgICAuLi5sb2FkZWQsXG4gICAgICAgIG1ldGVyczoge1xuICAgICAgICAgIGxpdGVyYWN5OiBjbGFtcE1ldGVyKGxvYWRlZC5tZXRlcnM/LmxpdGVyYWN5ID8/IERFRkFVTFRfU0FWRS5tZXRlcnMubGl0ZXJhY3kpLFxuICAgICAgICAgIGxhYm9yOiBjbGFtcE1ldGVyKGxvYWRlZC5tZXRlcnM/LmxhYm9yID8/IERFRkFVTFRfU0FWRS5tZXRlcnMubGFib3IpLFxuICAgICAgICAgIHRydXN0OiBjbGFtcE1ldGVyKGxvYWRlZC5tZXRlcnM/LnRydXN0ID8/IERFRkFVTFRfU0FWRS5tZXRlcnMudHJ1c3QpLFxuICAgICAgICB9LFxuICAgICAgICBhY3RpdmVSb3dJbmRleDogTWF0aC5tYXgoXG4gICAgICAgICAgMCxcbiAgICAgICAgICBNYXRoLm1pbihNQVRSSVhfUk9XUy5sZW5ndGggLSAxLCBOdW1iZXIobG9hZGVkLmFjdGl2ZVJvd0luZGV4KSB8fCAwKVxuICAgICAgICApLFxuICAgICAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5zY29yZSkgPyBOdW1iZXIobG9hZGVkLnNjb3JlKSA6IDAsXG4gICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoU2NvcmUpID8gTnVtYmVyKGxvYWRlZC5oaWdoU2NvcmUpIDogMCxcbiAgICAgIH07XG4gICAgICBpZiAodGhpcy5zdGF0ZS5sb2NrZWRSb3dzLmxlbmd0aCA+IDAgJiYgdGhpcy5zdGF0ZS5sb2NrZWRSb3dzLmxlbmd0aCA8IE1BVFJJWF9ST1dTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmJ0bkNvbnRpbnVlLnN0eWxlLmRpc3BsYXkgPSAnaW5saW5lLWZsZXgnO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiB0aGlzLnN0YXRlIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgZW5zdXJlQXVkaW9SZWFkeSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuYXVkaW9VbmxvY2tlZCkge1xuICAgICAgdGhpcy5hdWRpb1VubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIHVubG9jayBlcnJvcnMgb24gcmVzdHJpY3RlZCBkZXZpY2VzXG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy5hdWRpb0xvYWRlZCkge1xuICAgICAgdGhpcy5hdWRpb0xvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYXRsYXNfYW1iaWVudC5tcDMnLFxuICAgICAgICBzZWxlY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X3NlbGVjdC53YXYnLFxuICAgICAgICBoYXJtb255OiAnYXNzZXRzL2F1ZGlvL3NmeF9saW5rX2hhcm1vbnkud2F2JyxcbiAgICAgICAgZnJpY3Rpb246ICdhc3NldHMvYXVkaW8vc2Z4X2ZyaWN0aW9uLndhdicsXG4gICAgICAgIHN0YWJpbGl6ZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhYmlsaXplLndhdicsXG4gICAgICAgIHBhZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X3BhZ2Uud2F2JyxcbiAgICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICAgICAgfSk7XG4gICAgICBpZiAoIXRoaXMuYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeChrZXk6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hdWRpb0xvYWRlZCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgbWluR2FwTXM6IDUwIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgICAgdGhpcy5yZWNvbXB1dGVDaGFpbnMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubWF0cml4U2Nyb2xsLmFkZEV2ZW50TGlzdGVuZXIoJ3Njcm9sbCcsICgpID0+IHtcbiAgICAgIHRoaXMucmVjb21wdXRlQ2hhaW5zKCk7XG4gICAgICB0aGlzLmhpZGVWb2NhYlBvcG92ZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmNvbnRpbnVlR2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WZXJpZnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgdGhpcy52ZXJpZnlBY3RpdmVSb3coKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGludC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5lbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICB0aGlzLnVzZVBhdHRlcm5Db21wYXNzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHRoaXMucGxheVNmeCgncGFnZScpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnlNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRvcmlhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5lbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICB0aGlzLnBsYXlTZngoJ3BhZ2UnKTtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsU3RlcCgwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5lbnN1cmVBdWRpb1JlYWR5KCkudGhlbigoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICBpZiAoIXRoaXMuYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiAzMDAgfSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHRoaXMucGxheVNmeCgnc2VsZWN0Jyk7XG4gICAgICB0aGlzLmNsb3NlVHV0b3JpYWxCYW5uZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5lbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICB0aGlzLnBsYXlTZngoJ3NlbGVjdCcpO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLmNsb3NlVHV0b3JpYWxCYW5uZXIoKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ1NlbGVjdCAxIGNhcmQgaW4gZWFjaCBvZiB0aGUgNCBlcmEgY29sdW1ucyEnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMub3BlblR1dG9yaWFsU3RlcCh0aGlzLnR1dG9yaWFsU3RlcEluZGV4ICsgMSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnZvY2FiUG9wQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhpZGVWb2NhYlBvcG92ZXIoKSk7XG5cbiAgICAvLyBEZWxlZ2F0ZWQgY2xpY2sgaGFuZGxlciBmb3IgaW5saW5lIHZvY2FidWxhcnkgdGVybXNcbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZXYudGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgICBjb25zdCB2b2NhYkVsID0gdGFyZ2V0LmNsb3Nlc3QoJy52b2NhYi10ZXJtJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHZvY2FiRWwpIHtcbiAgICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHZvaWQgdGhpcy5lbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICAgIHRoaXMucGxheVNmeCgncGFnZScpO1xuICAgICAgICBjb25zdCBrZXkgPSB2b2NhYkVsLmRhdGFzZXQudm9jYWI7XG4gICAgICAgIGlmIChrZXkpIHRoaXMuc2hvd1ZvY2FiUG9wb3ZlcihrZXksIHZvY2FiRWwpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoIXRhcmdldC5jbG9zZXN0KCcjdm9jYWItcG9wb3ZlcicpKSB7XG4gICAgICAgIHRoaXMuaGlkZVZvY2FiUG9wb3ZlcigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIChBcnJvd3MvV0FTRCBzZWxlY3QgYWNyb3NzIGVyYXMgJiBjYXJkczsgU3BhY2UvRW50ZXIgYWN0aXZhdGVzOyBFc2NhcGUgY2xvc2VzIHBvcG92ZXIpXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICAgIGlmIChldi5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICghdGhpcy52b2NhYlBvcG92ZXIuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIHRoaXMuaGlkZVZvY2FiUG9wb3ZlcigpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSkge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB2b2lkIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJvdyA9IHRoaXMuZ2V0QWN0aXZlUm93KCk7XG4gICAgICBpZiAodGhpcy5pc1Jvd0xvY2tlZChyb3cuaWQpKSByZXR1cm47XG5cbiAgICAgIGlmIChldi5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBldi5rZXkgPT09ICdkJyB8fCBldi5rZXkgPT09ICdEJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmZvY3VzZWRFcmFJbmRleCA9ICh0aGlzLmZvY3VzZWRFcmFJbmRleCArIDEpICUgRVJBUy5sZW5ndGg7XG4gICAgICAgIHRoaXMubW9iaWxlRm9jdXNlZEVyYSA9IEVSQVNbdGhpcy5mb2N1c2VkRXJhSW5kZXhdLmlkO1xuICAgICAgICBjb25zdCBjYXJkcyA9IHJvdy5jYXJkc0J5RXJhW3RoaXMubW9iaWxlRm9jdXNlZEVyYV07XG4gICAgICAgIGlmICghdGhpcy5zdGF0ZS5zZWxlY3RlZEJ5Um93W3Jvdy5pZF0/Llt0aGlzLm1vYmlsZUZvY3VzZWRFcmFdICYmIGNhcmRzWzBdKSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RDYXJkKHJvdy5pZCwgdGhpcy5tb2JpbGVGb2N1c2VkRXJhLCBjYXJkc1swXS5pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGV2LmtleSA9PT0gJ2EnIHx8IGV2LmtleSA9PT0gJ0EnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZm9jdXNlZEVyYUluZGV4ID0gKHRoaXMuZm9jdXNlZEVyYUluZGV4ICsgRVJBUy5sZW5ndGggLSAxKSAlIEVSQVMubGVuZ3RoO1xuICAgICAgICB0aGlzLm1vYmlsZUZvY3VzZWRFcmEgPSBFUkFTW3RoaXMuZm9jdXNlZEVyYUluZGV4XS5pZDtcbiAgICAgICAgY29uc3QgY2FyZHMgPSByb3cuY2FyZHNCeUVyYVt0aGlzLm1vYmlsZUZvY3VzZWRFcmFdO1xuICAgICAgICBpZiAoIXRoaXMuc3RhdGUuc2VsZWN0ZWRCeVJvd1tyb3cuaWRdPy5bdGhpcy5tb2JpbGVGb2N1c2VkRXJhXSAmJiBjYXJkc1swXSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0Q2FyZChyb3cuaWQsIHRoaXMubW9iaWxlRm9jdXNlZEVyYSwgY2FyZHNbMF0uaWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIGV2LmtleSA9PT0gJ0Fycm93VXAnIHx8XG4gICAgICAgIGV2LmtleSA9PT0gJ0Fycm93RG93bicgfHxcbiAgICAgICAgZXYua2V5ID09PSAndycgfHxcbiAgICAgICAgZXYua2V5ID09PSAnVycgfHxcbiAgICAgICAgZXYua2V5ID09PSAncycgfHxcbiAgICAgICAgZXYua2V5ID09PSAnUycgfHxcbiAgICAgICAgZXYua2V5ID09PSAnICdcbiAgICAgICkge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBjb25zdCBlcmFJZCA9IEVSQVNbdGhpcy5mb2N1c2VkRXJhSW5kZXhdLmlkO1xuICAgICAgICBjb25zdCBjYXJkcyA9IHJvdy5jYXJkc0J5RXJhW2VyYUlkXTtcbiAgICAgICAgY29uc3QgY3VycmVudElkID0gdGhpcy5zdGF0ZS5zZWxlY3RlZEJ5Um93W3Jvdy5pZF0/LltlcmFJZF07XG4gICAgICAgIGNvbnN0IGlkeCA9IGNhcmRzLmZpbmRJbmRleCgoYykgPT4gYy5pZCA9PT0gY3VycmVudElkKTtcbiAgICAgICAgY29uc3QgbmV4dENhcmQgPSBjYXJkc1soaWR4ICsgMSkgJSBjYXJkcy5sZW5ndGhdO1xuICAgICAgICBpZiAobmV4dENhcmQpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdENhcmQocm93LmlkLCBlcmFJZCwgbmV4dENhcmQuaWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBjb25zdCBwaWNrcyA9IHRoaXMuc3RhdGUuc2VsZWN0ZWRCeVJvd1tyb3cuaWRdIHx8IHt9O1xuICAgICAgICBpZiAoRVJBUy5ldmVyeSgoZSkgPT4gQm9vbGVhbihwaWNrc1tlLmlkXSkpKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnZlcmlmeUFjdGl2ZVJvdygpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignYmVmb3JldW5sb2FkJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHN0YXJ0TmV3R2FtZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCB0aGlzLmVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICB0aGlzLnBsYXlTZngoJ3NlbGVjdCcpO1xuICAgIGNvbnN0IHByZXNlcnZlZEhpZ2ggPSBNYXRoLm1heCh0aGlzLnN0YXRlLmhpZ2hTY29yZSwgdGhpcy5zdGF0ZS5zY29yZSk7XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgaGlnaFNjb3JlOiBwcmVzZXJ2ZWRIaWdoLFxuICAgIH07XG4gICAgdGhpcy5oaW50ZWRDYXJkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5oaW50VXNlZFJvd3MuY2xlYXIoKTtcbiAgICB0aGlzLmZyaWN0aW9uQ2FyZElkcy5jbGVhcigpO1xuICAgIHRoaXMubW9iaWxlRm9jdXNlZEVyYSA9ICdwcmludCc7XG4gICAgdGhpcy5mb2N1c2VkRXJhSW5kZXggPSAwO1xuICAgIGF3YWl0IGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgndWktaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcblxuICAgIC8vIExhdW5jaCBub24tb3ZlcmxhcHBpbmcgaW50ZXJhY3RpdmUgaW50cm9kdWN0b3J5IHR1dG9yaWFsIGRvY2tcbiAgICB0aGlzLm9wZW5UdXRvcmlhbFN0ZXAoMCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGNvbnRpbnVlR2FtZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCB0aGlzLmVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICB0aGlzLnBsYXlTZngoJ3NlbGVjdCcpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgndWktaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB0aGlzLnNob3dUb2FzdCgnV2VsY29tZSBiYWNrLCBNYWNyby1IaXN0b3JpYW4hJyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVSb3coKTogTWF0cml4Um93RGVmIHtcbiAgICByZXR1cm4gTUFUUklYX1JPV1NbTWF0aC5taW4odGhpcy5zdGF0ZS5hY3RpdmVSb3dJbmRleCwgTUFUUklYX1JPV1MubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBpc1Jvd0xvY2tlZChyb3dJZDogUm93SWQpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zdGF0ZS5sb2NrZWRSb3dzLmluY2x1ZGVzKHJvd0lkKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWxsKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgdGhpcy5yZW5kZXJUaGVzaXNCYXIoKTtcbiAgICB0aGlzLnJlbmRlck1vYmlsZUVyYVRhYnMoKTtcbiAgICB0aGlzLnJlbmRlck1hdHJpeCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnJlY29tcHV0ZUNoYWlucygpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGxvY2tlZENvdW50ID0gdGhpcy5zdGF0ZS5sb2NrZWRSb3dzLmxlbmd0aDtcbiAgICBjb25zdCBkaXNwbGF5Um93ID0gTWF0aC5taW4obG9ja2VkQ291bnQgKyAxLCBNQVRSSVhfUk9XUy5sZW5ndGgpO1xuICAgIHRoaXMuaHVkUm93UGlsbC50ZXh0Q29udGVudCA9XG4gICAgICBsb2NrZWRDb3VudCA+PSBNQVRSSVhfUk9XUy5sZW5ndGhcbiAgICAgICAgPyAnQXRsYXMgQ29tcGxldGUnXG4gICAgICAgIDogYFJvdyAke2Rpc3BsYXlSb3d9IC8gJHtNQVRSSVhfUk9XUy5sZW5ndGh9YDtcblxuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgSW5zaWdodDogJHt0aGlzLnN0YXRlLnNjb3JlfWA7XG5cbiAgICB0aGlzLnZhbExpdGVyYWN5LnRleHRDb250ZW50ID0gYCR7dGhpcy5zdGF0ZS5tZXRlcnMubGl0ZXJhY3l9JWA7XG4gICAgdGhpcy5iYXJMaXRlcmFjeS5zdHlsZS53aWR0aCA9IGAke3RoaXMuc3RhdGUubWV0ZXJzLmxpdGVyYWN5fSVgO1xuICAgIHRoaXMudmFsTGFib3IudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0YXRlLm1ldGVycy5sYWJvcn0lYDtcbiAgICB0aGlzLmJhckxhYm9yLnN0eWxlLndpZHRoID0gYCR7dGhpcy5zdGF0ZS5tZXRlcnMubGFib3J9JWA7XG4gICAgdGhpcy52YWxUcnVzdC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RhdGUubWV0ZXJzLnRydXN0fSVgO1xuICAgIHRoaXMuYmFyVHJ1c3Quc3R5bGUud2lkdGggPSBgJHt0aGlzLnN0YXRlLm1ldGVycy50cnVzdH0lYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGhlc2lzQmFyKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvdyA9IHRoaXMuZ2V0QWN0aXZlUm93KCk7XG4gICAgY29uc3QgYWxsTG9ja2VkID0gdGhpcy5zdGF0ZS5sb2NrZWRSb3dzLmxlbmd0aCA+PSBNQVRSSVhfUk9XUy5sZW5ndGg7XG5cbiAgICBpZiAoYWxsTG9ja2VkKSB7XG4gICAgICB0aGlzLnRoZXNpc1RhZy50ZXh0Q29udGVudCA9ICdBdGxhcyBTeW50aGVzaXMgQ29tcGxldGUnO1xuICAgICAgdGhpcy50aGVzaXNQcm9tcHQuaW5uZXJIVE1MID1cbiAgICAgICAgJ0FsbCBmb3VyIGNvbXBhcmF0aXZlIHJldm9sdXRpb25zIGFyZSBsaW5rZWQgaW4gZ2xvd2luZyBoYXJtb255ISBSZXZpZXcgeW91ciBtYXRyaXggb3Igc3RhcnQgYSBmcmVzaCBpbnZlc3RpZ2F0aW9uLic7XG4gICAgICB0aGlzLmJ0blZlcmlmeS50ZXh0Q29udGVudCA9ICdWaWV3IEF0bGFzIFJlcG9ydCc7XG4gICAgICB0aGlzLmJ0blZlcmlmeS5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5idG5WZXJpZnkub25jbGljayA9ICgpID0+IHRoaXMub3BlblZpY3RvcnlNb2RhbCgpO1xuICAgICAgdGhpcy5idG5IaW50LnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGhlc2lzVGFnLnRleHRDb250ZW50ID0gYENvbXBhcmF0aXZlIExlbnMgJHtyb3cuaW5kZXggKyAxfSBcdTIwMTQgJHtyb3cudGl0bGV9YDtcbiAgICAgIHRoaXMudGhlc2lzUHJvbXB0LmlubmVySFRNTCA9IHJlbmRlclJpY2hUZXh0KHJvdy50aGVzaXNQcm9tcHQpO1xuXG4gICAgICBjb25zdCBwaWNrcyA9IHRoaXMuc3RhdGUuc2VsZWN0ZWRCeVJvd1tyb3cuaWRdIHx8IHt9O1xuICAgICAgY29uc3QgcGlja0NvdW50ID0gRVJBUy5maWx0ZXIoKGUpID0+IEJvb2xlYW4ocGlja3NbZS5pZF0pKS5sZW5ndGg7XG4gICAgICB0aGlzLmJ0blZlcmlmeS50ZXh0Q29udGVudCA9XG4gICAgICAgIHBpY2tDb3VudCA9PT0gNCA/ICdMb2NrIFBhdHRlcm4gTGluayAoNC80KScgOiBgTG9jayBQYXR0ZXJuICgke3BpY2tDb3VudH0vNClgO1xuICAgICAgdGhpcy5idG5WZXJpZnkuZGlzYWJsZWQgPSBwaWNrQ291bnQgPCA0O1xuICAgICAgdGhpcy5idG5WZXJpZnkub25jbGljayA9IG51bGw7IC8vIEhhbmRsZWQgYnkgbWFpbiBsaXN0ZW5lclxuXG4gICAgICBjb25zdCBoYXNDb21wYXNzID0gdGhpcy5zdGF0ZS5idWZmcy5pbmNsdWRlcygncGF0dGVybl9jb21wYXNzJyk7XG4gICAgICBpZiAoaGFzQ29tcGFzcyAmJiAhdGhpcy5oaW50VXNlZFJvd3MuaGFzKHJvdy5pZCkpIHtcbiAgICAgICAgdGhpcy5idG5IaW50LnN0eWxlLmRpc3BsYXkgPSAnaW5saW5lLWZsZXgnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5idG5IaW50LnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIHBlcm1hbmVudCByZXNlYXJjaCBidWZmc1xuICAgIHRoaXMuYnVmZlBpbGxzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgciBvZiBNQVRSSVhfUk9XUykge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuYnVmZnMuaW5jbHVkZXMoci5yZXdhcmRCdWZmLmlkKSkge1xuICAgICAgICBjb25zdCBwaWxsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBwaWxsLmNsYXNzTmFtZSA9ICdidWZmLXBpbGwnO1xuICAgICAgICBwaWxsLnRleHRDb250ZW50ID0gYFx1MjYwNSAke3IucmV3YXJkQnVmZi5uYW1lfWA7XG4gICAgICAgIHBpbGwudGl0bGUgPSByLnJld2FyZEJ1ZmYuc2hvcnREZXNjO1xuICAgICAgICB0aGlzLmJ1ZmZQaWxscy5hcHBlbmRDaGlsZChwaWxsKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1vYmlsZUVyYVRhYnMoKTogdm9pZCB7XG4gICAgY29uc3Qgcm93ID0gdGhpcy5nZXRBY3RpdmVSb3coKTtcbiAgICBjb25zdCBwaWNrcyA9IHRoaXMuc3RhdGUuc2VsZWN0ZWRCeVJvd1tyb3cuaWRdIHx8IHt9O1xuICAgIHRoaXMubW9iaWxlRXJhVGFicy5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgZXJhIG9mIEVSQVMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZXJhLXRhYi1idG4nO1xuICAgICAgaWYgKHRoaXMubW9iaWxlRm9jdXNlZEVyYSA9PT0gZXJhLmlkKSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAocGlja3NbZXJhLmlkXSB8fCB0aGlzLmlzUm93TG9ja2VkKHJvdy5pZCkpIGJ0bi5jbGFzc0xpc3QuYWRkKCdoYXMtcGljaycpO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gZXJhLnNob3J0TmFtZTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdzZWxlY3QnKTtcbiAgICAgICAgdGhpcy5tb2JpbGVGb2N1c2VkRXJhID0gZXJhLmlkO1xuICAgICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLm1vYmlsZUVyYVRhYnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1hdHJpeCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hdHJpeEdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICAvLyBUb3AtbGVmdCBjb3JuZXJcbiAgICBjb25zdCBjb3JuZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBjb3JuZXIuY2xhc3NOYW1lID0gJ21hdHJpeC1jb3JuZXInO1xuICAgIGNvcm5lci5pbm5lckhUTUwgPSAnPHNwYW4+Q29tcGFyYXRpdmU8YnIvPkxlbnM8L3NwYW4+JztcbiAgICB0aGlzLm1hdHJpeEdyaWQuYXBwZW5kQ2hpbGQoY29ybmVyKTtcblxuICAgIC8vIDQgRXJhIENvbHVtbiBIZWFkZXJzXG4gICAgZm9yIChjb25zdCBlcmEgb2YgRVJBUykge1xuICAgICAgY29uc3QgaGRyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoZHIuY2xhc3NOYW1lID0gJ2VyYS1oZWFkZXInO1xuICAgICAgaGRyLmRhdGFzZXQuZXJhID0gZXJhLmlkO1xuICAgICAgaWYgKHRoaXMubW9iaWxlRm9jdXNlZEVyYSA9PT0gZXJhLmlkKSBoZHIuY2xhc3NMaXN0LmFkZCgnbW9iaWxlLWZvY3VzZWQnKTtcbiAgICAgIGhkci5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxpbWcgc3JjPVwiJHtlcmEuaWNvbn1cIiBhbHQ9XCIke2VzY2FwZUh0bWwoZXJhLm5hbWUpfVwiIC8+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlcmEtaGVhZGVyLWluZm9cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXJhLWhlYWRlci1uYW1lXCI+JHtlc2NhcGVIdG1sKGVyYS5uYW1lKX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXJhLWhlYWRlci1zcGFuXCI+JHtlc2NhcGVIdG1sKGVyYS5zcGFuKX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5tYXRyaXhHcmlkLmFwcGVuZENoaWxkKGhkcik7XG4gICAgfVxuXG4gICAgY29uc3QgaGFzRm9yZXNpZ2h0ID0gdGhpcy5zdGF0ZS5idWZmcy5pbmNsdWRlcygnY2l2aWNfZm9yZXNpZ2h0Jyk7XG5cbiAgICAvLyA0IENvbXBhcmF0aXZlIFJvd3NcbiAgICBmb3IgKGNvbnN0IHJvdyBvZiBNQVRSSVhfUk9XUykge1xuICAgICAgY29uc3QgbG9ja2VkID0gdGhpcy5pc1Jvd0xvY2tlZChyb3cuaWQpO1xuICAgICAgY29uc3QgaXNBY3RpdmUgPSAhbG9ja2VkICYmIHJvdy5pbmRleCA9PT0gdGhpcy5zdGF0ZS5hY3RpdmVSb3dJbmRleDtcbiAgICAgIGNvbnN0IGlzVXBjb21pbmcgPSAhbG9ja2VkICYmIHJvdy5pbmRleCA+IHRoaXMuc3RhdGUuYWN0aXZlUm93SW5kZXg7XG5cbiAgICAgIC8vIFJvdyBMYWJlbCBDZWxsXG4gICAgICBjb25zdCByb3dMYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93TGFiZWwuY2xhc3NOYW1lID0gJ3Jvdy1sYWJlbCc7XG4gICAgICBpZiAoaXNBY3RpdmUpIHJvd0xhYmVsLmNsYXNzTGlzdC5hZGQoJ2lzLWFjdGl2ZScpO1xuICAgICAgaWYgKGxvY2tlZCkgcm93TGFiZWwuY2xhc3NMaXN0LmFkZCgnaXMtbG9ja2VkJyk7XG4gICAgICByb3dMYWJlbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJvdy1udW1cIj5Sb3cgJHtyb3cuaW5kZXggKyAxfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyb3ctbmFtZVwiPiR7ZXNjYXBlSHRtbChyb3cudGl0bGUpfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJvdy1zdGF0dXNcIj4ke1xuICAgICAgICAgIGxvY2tlZCA/ICdcdTI2MDUgTG9ja2VkJyA6IGlzQWN0aXZlID8gJ1x1MjVDRiBBY3RpdmUnIDogJ1VwY29taW5nJ1xuICAgICAgICB9PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5tYXRyaXhHcmlkLmFwcGVuZENoaWxkKHJvd0xhYmVsKTtcblxuICAgICAgLy8gNCBFcmEgQ2VsbHMgZm9yIHRoaXMgcm93XG4gICAgICBmb3IgKGNvbnN0IGVyYSBvZiBFUkFTKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgY2VsbC5jbGFzc05hbWUgPSAnbWF0cml4LWNlbGwnO1xuICAgICAgICBjZWxsLmRhdGFzZXQucm93ID0gcm93LmlkO1xuICAgICAgICBjZWxsLmRhdGFzZXQuZXJhID0gZXJhLmlkO1xuICAgICAgICBpZiAodGhpcy5tb2JpbGVGb2N1c2VkRXJhID09PSBlcmEuaWQpIGNlbGwuY2xhc3NMaXN0LmFkZCgnbW9iaWxlLWZvY3VzZWQnKTtcbiAgICAgICAgaWYgKGlzQWN0aXZlKSBjZWxsLmNsYXNzTGlzdC5hZGQoJ2lzLWFjdGl2ZS1yb3cnKTtcbiAgICAgICAgaWYgKGxvY2tlZCkgY2VsbC5jbGFzc0xpc3QuYWRkKCdpcy1sb2NrZWQtcm93Jyk7XG5cbiAgICAgICAgY29uc3QgY2FyZHMgPSByb3cuY2FyZHNCeUVyYVtlcmEuaWRdO1xuICAgICAgICBpZiAobG9ja2VkKSB7XG4gICAgICAgICAgY29uc3QgbWF0Y2hlZENhcmQgPSBjYXJkcy5maW5kKChjKSA9PiBjLmlzTWF0Y2gpIHx8IGNhcmRzWzBdO1xuICAgICAgICAgIGNvbnN0IGVsID0gdGhpcy5jcmVhdGVDYXJkRWxlbWVudChyb3csIG1hdGNoZWRDYXJkLCB0cnVlLCBmYWxzZSwgaGFzRm9yZXNpZ2h0KTtcbiAgICAgICAgICBjZWxsLmFwcGVuZENoaWxkKGVsKTtcbiAgICAgICAgfSBlbHNlIGlmIChpc0FjdGl2ZSkge1xuICAgICAgICAgIGNvbnN0IHBpY2tlZElkID0gdGhpcy5zdGF0ZS5zZWxlY3RlZEJ5Um93W3Jvdy5pZF0/LltlcmEuaWRdO1xuICAgICAgICAgIGZvciAoY29uc3QgY2FyZCBvZiBjYXJkcykge1xuICAgICAgICAgICAgY29uc3Qgc2VsZWN0ZWQgPSBwaWNrZWRJZCA9PT0gY2FyZC5pZDtcbiAgICAgICAgICAgIGNvbnN0IGVsID0gdGhpcy5jcmVhdGVDYXJkRWxlbWVudChyb3csIGNhcmQsIGZhbHNlLCBzZWxlY3RlZCwgaGFzRm9yZXNpZ2h0KTtcbiAgICAgICAgICAgIGNlbGwuYXBwZW5kQ2hpbGQoZWwpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChpc1VwY29taW5nKSB7XG4gICAgICAgICAgY29uc3QgcGxhY2Vob2xkZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgICBwbGFjZWhvbGRlci5jbGFzc05hbWUgPSAndXBjb21pbmctY2FyZCc7XG4gICAgICAgICAgcGxhY2Vob2xkZXIudGV4dENvbnRlbnQgPSBgVW5sb2NrcyBhZnRlciBSb3cgJHtyb3cuaW5kZXh9YDtcbiAgICAgICAgICBjZWxsLmFwcGVuZENoaWxkKHBsYWNlaG9sZGVyKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMubWF0cml4R3JpZC5hcHBlbmRDaGlsZChjZWxsKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNhcmRFbGVtZW50KFxuICAgIHJvdzogTWF0cml4Um93RGVmLFxuICAgIGNhcmQ6IEV2aWRlbmNlQ2FyZCxcbiAgICBpc0xvY2tlZDogYm9vbGVhbixcbiAgICBpc1NlbGVjdGVkOiBib29sZWFuLFxuICAgIHNob3dJbXBhY3RQcmV2aWV3OiBib29sZWFuXG4gICk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgIGJ0bi5jbGFzc05hbWUgPSAnZXZpZGVuY2UtY2FyZCc7XG4gICAgYnRuLmRhdGFzZXQuY2FyZElkID0gY2FyZC5pZDtcbiAgICBidG4uZGF0YXNldC5yb3dJZCA9IHJvdy5pZDtcbiAgICBidG4uZGF0YXNldC5lcmFJZCA9IGNhcmQuZXJhSWQ7XG5cbiAgICBpZiAoaXNMb2NrZWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdsb2NrZWQtY2FyZCcpO1xuICAgIGlmIChpc1NlbGVjdGVkKSBidG4uY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICBpZiAodGhpcy5oaW50ZWRDYXJkSWRzLmhhcyhjYXJkLmlkKSkgYnRuLmNsYXNzTGlzdC5hZGQoJ2hpbnRlZCcpO1xuICAgIGlmICh0aGlzLmZyaWN0aW9uQ2FyZElkcy5oYXMoY2FyZC5pZCkpIGJ0bi5jbGFzc0xpc3QuYWRkKCdmcmljdGlvbicpO1xuXG4gICAgY29uc3QgYmFkZ2VUZXh0ID0gaXNMb2NrZWRcbiAgICAgID8gJ0xpbmtlZCdcbiAgICAgIDogaXNTZWxlY3RlZFxuICAgICAgICA/ICdTZWxlY3RlZCdcbiAgICAgICAgOiB0aGlzLmhpbnRlZENhcmRJZHMuaGFzKGNhcmQuaWQpXG4gICAgICAgICAgPyAnQ29tcGFzcyBDbHVlJ1xuICAgICAgICAgIDogJyc7XG5cbiAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImNhcmQtdGl0bGVcIj5cbiAgICAgICAgPHNwYW4+JHtlc2NhcGVIdG1sKGNhcmQudGl0bGUpfTwvc3Bhbj5cbiAgICAgICAgJHtiYWRnZVRleHQgPyBgPHNwYW4gY2xhc3M9XCJjYXJkLWJhZGdlXCI+JHtiYWRnZVRleHR9PC9zcGFuPmAgOiAnJ31cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNhcmQtZGVzY1wiPiR7cmVuZGVyUmljaFRleHQoY2FyZC5kZXNjcmlwdGlvbil9PC9kaXY+XG4gICAgICAke1xuICAgICAgICBzaG93SW1wYWN0UHJldmlldyAmJiAhaXNMb2NrZWRcbiAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiY2FyZC1wcmV2aWV3LWltcGFjdFwiPkltcGFjdDogJHtlc2NhcGVIdG1sKGNhcmQuaW1wYWN0SGludCl9PC9kaXY+YFxuICAgICAgICAgIDogJydcbiAgICAgIH1cbiAgICBgO1xuXG4gICAgaWYgKCFpc0xvY2tlZCkge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGV2KSA9PiB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IGV2LnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICAgIGlmICh0YXJnZXQ/LmNsb3Nlc3QoJy52b2NhYi10ZXJtJykpIHJldHVybjtcbiAgICAgICAgdm9pZCB0aGlzLmVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgICAgdGhpcy5zZWxlY3RDYXJkKHJvdy5pZCwgY2FyZC5lcmFJZCwgY2FyZC5pZCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICByZXR1cm4gYnRuO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RDYXJkKHJvd0lkOiBSb3dJZCwgZXJhSWQ6IEVyYUlkLCBjYXJkSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnc2VsZWN0Jyk7XG4gICAgdGhpcy5mcmljdGlvbkNhcmRJZHMuY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuc3RhdGUuc2VsZWN0ZWRCeVJvd1tyb3dJZF0pIHtcbiAgICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRCeVJvd1tyb3dJZF0gPSB7fTtcbiAgICB9XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZEJ5Um93W3Jvd0lkXSFbZXJhSWRdID0gY2FyZElkO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG5cbiAgICAvLyBPbiBwb3J0cmFpdCBtb2JpbGUsIGdlbnRseSBndWlkZSB0byBuZXh0IHVuc2VsZWN0ZWQgZXJhXG4gICAgaWYgKHdpbmRvdy5pbm5lcldpZHRoIDw9IDcwMCkge1xuICAgICAgY29uc3QgcGlja3MgPSB0aGlzLnN0YXRlLnNlbGVjdGVkQnlSb3dbcm93SWRdIHx8IHt9O1xuICAgICAgY29uc3QgbmV4dEVyYSA9IEVSQVMuZmluZCgoZSkgPT4gIXBpY2tzW2UuaWRdKTtcbiAgICAgIGlmIChuZXh0RXJhKSB7XG4gICAgICAgIHRoaXMubW9iaWxlRm9jdXNlZEVyYSA9IG5leHRFcmEuaWQ7XG4gICAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1c2VQYXR0ZXJuQ29tcGFzcygpOiB2b2lkIHtcbiAgICBjb25zdCByb3cgPSB0aGlzLmdldEFjdGl2ZVJvdygpO1xuICAgIGlmICh0aGlzLmhpbnRVc2VkUm93cy5oYXMocm93LmlkKSkgcmV0dXJuO1xuICAgIGNvbnN0IHBpY2tzID0gdGhpcy5zdGF0ZS5zZWxlY3RlZEJ5Um93W3Jvdy5pZF0gfHwge307XG4gICAgLy8gRmluZCBhbiBlcmEgdGhhdCBpc24ndCBhbHJlYWR5IHBpY2tpbmcgaXRzIG1hdGNoaW5nIGNhcmRcbiAgICBmb3IgKGNvbnN0IGVyYSBvZiBFUkFTKSB7XG4gICAgICBjb25zdCBtYXRjaENhcmQgPSByb3cuY2FyZHNCeUVyYVtlcmEuaWRdLmZpbmQoKGMpID0+IGMuaXNNYXRjaCk7XG4gICAgICBpZiAobWF0Y2hDYXJkICYmIHBpY2tzW2VyYS5pZF0gIT09IG1hdGNoQ2FyZC5pZCkge1xuICAgICAgICB0aGlzLmhpbnRVc2VkUm93cy5hZGQocm93LmlkKTtcbiAgICAgICAgdGhpcy5oaW50ZWRDYXJkSWRzLmFkZChtYXRjaENhcmQuaWQpO1xuICAgICAgICB0aGlzLnNlbGVjdENhcmQocm93LmlkLCBlcmEuaWQsIG1hdGNoQ2FyZC5pZCk7XG4gICAgICAgIHRoaXMucGxheVNmeCgnc3RhYmlsaXplJyk7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KGBQYXR0ZXJuIENvbXBhc3Mgc3BvdGxpZ2h0ZWQ6IFwiJHttYXRjaENhcmQudGl0bGV9XCJgKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnNob3dUb2FzdCgnQWxsIGZvdXIgc2VsZWN0ZWQgY2FyZHMgYWxyZWFkeSBhbGlnblx1MjAxNGNsaWNrIExvY2sgUGF0dGVybiBMaW5rIScpO1xuICB9XG5cbiAgcHJpdmF0ZSB2ZXJpZnlBY3RpdmVSb3coKTogdm9pZCB7XG4gICAgY29uc3Qgcm93ID0gdGhpcy5nZXRBY3RpdmVSb3coKTtcbiAgICBjb25zdCBwaWNrcyA9IHRoaXMuc3RhdGUuc2VsZWN0ZWRCeVJvd1tyb3cuaWRdIHx8IHt9O1xuICAgIGNvbnN0IHNlbGVjdGVkQ2FyZHM6IEV2aWRlbmNlQ2FyZFtdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGVyYSBvZiBFUkFTKSB7XG4gICAgICBjb25zdCBpZCA9IHBpY2tzW2VyYS5pZF07XG4gICAgICBjb25zdCBmb3VuZCA9IHJvdy5jYXJkc0J5RXJhW2VyYS5pZF0uZmluZCgoYykgPT4gYy5pZCA9PT0gaWQpO1xuICAgICAgaWYgKCFmb3VuZCkgcmV0dXJuO1xuICAgICAgc2VsZWN0ZWRDYXJkcy5wdXNoKGZvdW5kKTtcbiAgICB9XG5cbiAgICBjb25zdCBtaXNtYXRjaGVkID0gc2VsZWN0ZWRDYXJkcy5maWx0ZXIoKGMpID0+ICFjLmlzTWF0Y2gpO1xuICAgIGlmIChtaXNtYXRjaGVkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5oYW5kbGVSb3dIYXJtb255KHJvdyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFuZGxlUm93RnJpY3Rpb24ocm93LCBtaXNtYXRjaGVkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJvd0hhcm1vbnkocm93OiBNYXRyaXhSb3dEZWYpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ2hhcm1vbnknKTtcbiAgICBpZiAoIXRoaXMuc3RhdGUubG9ja2VkUm93cy5pbmNsdWRlcyhyb3cuaWQpKSB7XG4gICAgICB0aGlzLnN0YXRlLmxvY2tlZFJvd3MucHVzaChyb3cuaWQpO1xuICAgIH1cblxuICAgIGNvbnN0IGluc2lnaHRNdWx0ID0gdGhpcy5zdGF0ZS5idWZmcy5pbmNsdWRlcygnYXJjaGl2YWxfbGVucycpID8gMS4yNSA6IDEuMDtcbiAgICBjb25zdCBtZXRlck11bHQgPSB0aGlzLnN0YXRlLmJ1ZmZzLmluY2x1ZGVzKCdjaXZpY19mb3Jlc2lnaHQnKSA/IDEuNSA6IDEuMDtcblxuICAgIGNvbnN0IGVhcm5lZEluc2lnaHQgPSBNYXRoLnJvdW5kKDIwMCAqIGluc2lnaHRNdWx0KTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlICs9IGVhcm5lZEluc2lnaHQ7XG4gICAgdGhpcy5zdGF0ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnN0YXRlLmhpZ2hTY29yZSwgdGhpcy5zdGF0ZS5zY29yZSk7XG5cbiAgICB0aGlzLnN0YXRlLm1ldGVycy5saXRlcmFjeSA9IGNsYW1wTWV0ZXIodGhpcy5zdGF0ZS5tZXRlcnMubGl0ZXJhY3kgKyA2ICogbWV0ZXJNdWx0KTtcbiAgICB0aGlzLnN0YXRlLm1ldGVycy5sYWJvciA9IGNsYW1wTWV0ZXIodGhpcy5zdGF0ZS5tZXRlcnMubGFib3IgKyA1ICogbWV0ZXJNdWx0KTtcbiAgICB0aGlzLnN0YXRlLm1ldGVycy50cnVzdCA9IGNsYW1wTWV0ZXIodGhpcy5zdGF0ZS5tZXRlcnMudHJ1c3QgKyA2ICogbWV0ZXJNdWx0KTtcblxuICAgIHRoaXMucmVuZGVyQWxsKCk7XG5cbiAgICAvLyBCdXJzdCBnb2xkZW4gc3BhcmtzIGFjcm9zcyB0aGUgNCBsb2NrZWQgbm9kZXNcbiAgICBjb25zdCBwdHMgPSB0aGlzLmdldFJvd0FuY2hvclBvaW50cyhyb3cuaWQpO1xuICAgIHRoaXMucmVuZGVyZXIuc3Bhd25IYXJtb255QnVyc3QocHRzKTtcbiAgICB0aGlzLnNob3dUb2FzdChgUGF0dGVybiBMb2NrZWQhICske2Vhcm5lZEluc2lnaHR9IEluc2lnaHRgKTtcblxuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnN0YXRlKTtcblxuICAgIC8vIE9wZW4gSW5zdGl0dXRpb25hbCBTdGFiaWxpemF0aW9uIFBvbGljeSBtb2RhbCAod2l0aCBhdXRvbWF0aWMgd2l6YXJkIGludHJvIGlmIGZpcnN0IHRpbWUpXG4gICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLm9wZW5TdGFiaWxpemF0aW9uTW9kYWwocm93KTtcbiAgICB9LCA0NTApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSb3dGcmljdGlvbihyb3c6IE1hdHJpeFJvd0RlZiwgbWlzbWF0Y2hlZDogRXZpZGVuY2VDYXJkW10pOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ2ZyaWN0aW9uJyk7XG4gICAgdGhpcy5zdGF0ZS5mcmljdGlvbkNvdW50ICs9IDE7XG4gICAgY29uc3QgdHJ1c3RQZW5hbHR5ID0gdGhpcy5zdGF0ZS5idWZmcy5pbmNsdWRlcygncGF0dGVybl9jb21wYXNzJykgPyAzIDogNjtcbiAgICB0aGlzLnN0YXRlLm1ldGVycy50cnVzdCA9IGNsYW1wTWV0ZXIodGhpcy5zdGF0ZS5tZXRlcnMudHJ1c3QgLSB0cnVzdFBlbmFsdHkpO1xuXG4gICAgdGhpcy5mcmljdGlvbkNhcmRJZHMuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgbWlzbWF0Y2hlZCkge1xuICAgICAgdGhpcy5mcmljdGlvbkNhcmRJZHMuYWRkKG0uaWQpO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuXG4gICAgY29uc3QgcHRzID0gdGhpcy5nZXRSb3dBbmNob3JQb2ludHMocm93LmlkKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNwYXduRnJpY3Rpb25CdXJzdChwdHMpO1xuICAgIHRoaXMucmVjb21wdXRlQ2hhaW5zKHRydWUpO1xuXG4gICAgLy8gRm9jdXMgdGhlIGZpcnN0IG1pc21hdGNoZWQgY2FyZCBpbiBhIFB1YmxpYyBEZWJhdGUgZXZlbnRcbiAgICBjb25zdCBsZWFkTWlzbWF0Y2ggPSBtaXNtYXRjaGVkWzBdO1xuICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuRGViYXRlTW9kYWwobGVhZE1pc21hdGNoLCBtaXNtYXRjaGVkLmxlbmd0aCk7XG4gICAgfSwgMzIwKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkRlYmF0ZU1vZGFsKGNhcmQ6IEV2aWRlbmNlQ2FyZCwgdG90YWxNaXNtYXRjaGVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmaXJzdFRpbWUgPSAhdGhpcy5zdGF0ZS5zZWVuV2l6YXJkcy5pbmNsdWRlcygnZGViYXRlX2ludHJvJyk7XG4gICAgaWYgKGZpcnN0VGltZSkge1xuICAgICAgdGhpcy5zdGF0ZS5zZWVuV2l6YXJkcy5wdXNoKCdkZWJhdGVfaW50cm8nKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdkZWJhdGUtY2FyZCcpO1xuICAgIHRoaXMubW9kYWxLaWNrZXIudGV4dENvbnRlbnQgPSBmaXJzdFRpbWVcbiAgICAgID8gJ05ldyBTeXN0ZW06IEhpc3RvcmljYWwgRnJpY3Rpb24gJiBQdWJsaWMgRGViYXRlJ1xuICAgICAgOiAnSGlzdG9yaWNhbCBGcmljdGlvbiBcdTIwMTQgUHVibGljIERlYmF0ZSc7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gYENvbmZsaWN0IGluIFwiJHtjYXJkLnRpdGxlfVwiYDtcblxuICAgIGNvbnN0IGludHJvTm90ZSA9IGZpcnN0VGltZVxuICAgICAgPyAnPHAgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjhweDsgY29sb3I6I2ZmZTI4YTtcIj48c3Ryb25nPkhvdyBGcmljdGlvbiBXb3Jrczo8L3N0cm9uZz4gTGlua2luZyBhIGNvbmZsaWN0aW5nIHBvbGljeSBvciBtaXNtYXRjaGVkIGRyaXZlciBzcGFya3MgYSByZWFsLXdvcmxkIGhpc3RvcmljYWwgZGViYXRlLiBSZXNvbHZlIHRoZSB0ZW5zaW9uIGJlbG93IHRvIHJlc3RvcmUgQ2l2aWMgVHJ1c3QgYW5kIGdldCBhIGNsdWUhPC9wPidcbiAgICAgIDogJyc7XG5cbiAgICB0aGlzLm1vZGFsQm9keS5pbm5lckhUTUwgPSBgJHtpbnRyb05vdGV9PHA+JHtlc2NhcGVIdG1sKFxuICAgICAgY2FyZC5taXNtYXRjaFJlYXNvbiB8fCAnVGhpcyBoaXN0b3JpY2FsIGNhcmQgY29uZmxpY3RzIHdpdGggdGhlIHJlY3VycmluZyBjcm9zcy1lcmEgcGF0dGVybi4nXG4gICAgKX08L3A+JHtcbiAgICAgIHRvdGFsTWlzbWF0Y2hlcyA+IDFcbiAgICAgICAgPyBgPHAgc3R5bGU9XCJtYXJnaW4tdG9wOjZweDsgZm9udC1zaXplOjEzcHg7IGNvbG9yOiNmZmI5YWQ7XCI+Tm90ZTogJHt0b3RhbE1pc21hdGNoZXN9IGNvbHVtbnMgY3VycmVudGx5IGNvbmZsaWN0IHdpdGggdGhlIHBhdHRlcm4uPC9wPmBcbiAgICAgICAgOiAnJ1xuICAgIH1gO1xuXG4gICAgY29uc3Qgdm9pY2VzSHRtbCA9XG4gICAgICBjYXJkLmRlYmF0ZVNwZWFrZXJBICYmIGNhcmQuZGViYXRlU3BlYWtlckJcbiAgICAgICAgPyBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZGViYXRlLXZvaWNlc1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidm9pY2UtYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInZvaWNlLXNwZWFrZXJcIj4ke2VzY2FwZUh0bWwoY2FyZC5kZWJhdGVTcGVha2VyQS5yb2xlKX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidm9pY2UtcXVvdGVcIj5cdTIwMUMke2VzY2FwZUh0bWwoY2FyZC5kZWJhdGVTcGVha2VyQS5xdW90ZSl9XHUyMDFEPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidm9pY2UtYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInZvaWNlLXNwZWFrZXJcIj4ke2VzY2FwZUh0bWwoY2FyZC5kZWJhdGVTcGVha2VyQi5yb2xlKX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidm9pY2UtcXVvdGVcIj5cdTIwMUMke2VzY2FwZUh0bWwoY2FyZC5kZWJhdGVTcGVha2VyQi5xdW90ZSl9XHUyMDFEPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+YFxuICAgICAgICA6ICcnO1xuXG4gICAgdGhpcy5tb2RhbEV4dHJhLmlubmVySFRNTCA9IGAke3ZvaWNlc0h0bWx9PGRpdiBjbGFzcz1cInBvbGljeS1jaG9pY2VzXCIgaWQ9XCJkZWJhdGUtY2hvaWNlc1wiPjwvZGl2PmA7XG4gICAgY29uc3QgY2hvaWNlc0JveCA9IHRoaXMubW9kYWxFeHRyYS5xdWVyeVNlbGVjdG9yKCcjZGViYXRlLWNob2ljZXMnKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIGNvbnN0IHJlc29sdXRpb25zID0gY2FyZC5kZWJhdGVSZXNvbHV0aW9ucyB8fCBbXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnUmUtZXhhbWluZSB0aGUgSGlzdG9yaWNhbCBQYXR0ZXJuJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdTdGVwIGJhY2sgYW5kIGNvbXBhcmUgaG93IGFsbCBmb3VyIGVyYXMgc29sdmVkIHRoZSBzYW1lIGNvcmUgY2hhbGxlbmdlLicsXG4gICAgICAgIGNsdWU6ICdUcnkgc2VsZWN0aW5nIHRoZSBhbHRlcm5hdGUgY2FyZCBpbiB0aGlzIGVyYSBjb2x1bW4uJyxcbiAgICAgICAgdHJ1c3REZWx0YTogMyxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgcmVzIG9mIHJlc29sdXRpb25zKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3BvbGljeS1idG4nO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInBvbGljeS1idG4tdGl0bGVcIj4ke2VzY2FwZUh0bWwocmVzLnRpdGxlKX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBvbGljeS1idG4tZGVzY1wiPiR7ZXNjYXBlSHRtbChyZXMuZGVzY3JpcHRpb24pfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LWJ0bi1tZXRhXCI+UmVzdG9yZXMgKyR7cmVzLnRydXN0RGVsdGF9JSBDaXZpYyBUcnVzdCAmIHJldmVhbHMgY2x1ZTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdzZWxlY3QnKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5tZXRlcnMudHJ1c3QgPSBjbGFtcE1ldGVyKHRoaXMuc3RhdGUubWV0ZXJzLnRydXN0ICsgcmVzLnRydXN0RGVsdGEpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoYENsdWU6ICR7cmVzLmNsdWV9YCk7XG4gICAgICB9KTtcbiAgICAgIGNob2ljZXNCb3guYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsRm9vdGVyLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMub3Blbk1vZGFsKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5TdGFiaWxpemF0aW9uTW9kYWwocm93OiBNYXRyaXhSb3dEZWYpOiB2b2lkIHtcbiAgICBjb25zdCBmaXJzdFRpbWUgPSAhdGhpcy5zdGF0ZS5zZWVuV2l6YXJkcy5pbmNsdWRlcygncG9saWN5X2ludHJvJyk7XG4gICAgaWYgKGZpcnN0VGltZSkge1xuICAgICAgdGhpcy5zdGF0ZS5zZWVuV2l6YXJkcy5wdXNoKCdwb2xpY3lfaW50cm8nKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdkZWJhdGUtY2FyZCcpO1xuICAgIHRoaXMubW9kYWxLaWNrZXIudGV4dENvbnRlbnQgPSBmaXJzdFRpbWVcbiAgICAgID8gJ05ldyBTeXN0ZW06IENpdmljIFBvbGljeSBXb3JrYmVuY2ggJiBSZXNlYXJjaCBCdWZmcydcbiAgICAgIDogYFJvdyAke3Jvdy5pbmRleCArIDF9IExvY2tlZCBcdTIwMTQgSW5zdGl0dXRpb25hbCBTdGFiaWxpemF0aW9uYDtcbiAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSByb3cuc3RhYmlsaXphdGlvblRpdGxlO1xuXG4gICAgY29uc3Qgd2l6YXJkVGlwID0gZmlyc3RUaW1lXG4gICAgICA/ICc8cCBzdHlsZT1cIm1hcmdpbi1ib3R0b206OHB4OyBjb2xvcjojZmZlMjhhO1wiPjxzdHJvbmc+UmVhbC1Xb3JsZCBDb25uZWN0aW9uOjwvc3Ryb25nPiBBZnRlciB1bmNvdmVyaW5nIGEgcGF0dGVybiwgbWFjcm8taGlzdG9yaWFucyB0ZXN0IGhvdyBjaXZpYyBwb2xpY2llcyBzdGFiaWxpemUgZGlzcnVwdGVkIGNvbW11bml0aWVzLiBZb3VyIGNob2ljZSB1cGRhdGVzIExpdGVyYWN5LCBMYWJvciBTdGFiaWxpdHksIGFuZCBDaXZpYyBUcnVzdFx1MjAxNGFuZCB1bmxvY2tzIGEgcGVybWFuZW50IFJlc2VhcmNoIEJ1ZmYhPC9wPidcbiAgICAgIDogJyc7XG5cbiAgICB0aGlzLm1vZGFsQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAke3dpemFyZFRpcH1cbiAgICAgIDxwIHN0eWxlPVwibWFyZ2luLWJvdHRvbTo4cHg7XCI+JHtyZW5kZXJSaWNoVGV4dChyb3cuaGFybW9ueVN1bW1hcnkpfTwvcD5cbiAgICAgIDxwPiR7cmVuZGVyUmljaFRleHQocm93LnN0YWJpbGl6YXRpb25Qcm9tcHQpfTwvcD5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbEV4dHJhLmlubmVySFRNTCA9ICc8ZGl2IGNsYXNzPVwicG9saWN5LWNob2ljZXNcIiBpZD1cInBvbGljeS1jaG9pY2VzXCI+PC9kaXY+JztcbiAgICBjb25zdCBib3ggPSB0aGlzLm1vZGFsRXh0cmEucXVlcnlTZWxlY3RvcignI3BvbGljeS1jaG9pY2VzJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICBmb3IgKGNvbnN0IHBvbCBvZiByb3cucG9saWNpZXMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAncG9saWN5LWJ0bic7XG4gICAgICBjb25zdCBmbXQgPSAobjogbnVtYmVyLCBsYWJlbDogc3RyaW5nKSA9PlxuICAgICAgICBgJHtuID49IDAgPyAnKycgOiAnJ30ke259JSAke2xhYmVsfWA7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LWJ0bi10aXRsZVwiPiR7ZXNjYXBlSHRtbChwb2wudGl0bGUpfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LWJ0bi1kZXNjXCI+JHtyZW5kZXJSaWNoVGV4dChwb2wuZGVzY3JpcHRpb24pfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LWJ0bi1kZXNjXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjRweDsgY29sb3I6I2M4ZDhlODsgZm9udC1zaXplOjEyLjVweDtcIj4ke2VzY2FwZUh0bWwocG9sLnJlYWxXb3JsZExpbmspfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LWJ0bi1tZXRhXCI+JHtmbXQocG9sLmxpdGVyYWN5RGVsdGEsICdMaXRlcmFjeScpfSBcdTAwQjcgJHtmbXQocG9sLmxhYm9yRGVsdGEsICdMYWJvcicpfSBcdTAwQjcgJHtmbXQocG9sLnRydXN0RGVsdGEsICdDaXZpYyBUcnVzdCcpfSBcdTAwQjcgKyR7cG9sLmluc2lnaHRCb251c30gSW5zaWdodDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hcHBseVBvbGljeShyb3csIHBvbCk7XG4gICAgICB9KTtcbiAgICAgIGJveC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxGb290ZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5vcGVuTW9kYWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlQb2xpY3kocm93OiBNYXRyaXhSb3dEZWYsIHBvbDogUG9saWN5T3B0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzdGFiaWxpemUnKTtcbiAgICBjb25zdCBtZXRlck11bHQgPSB0aGlzLnN0YXRlLmJ1ZmZzLmluY2x1ZGVzKCdjaXZpY19mb3Jlc2lnaHQnKSA/IDEuNSA6IDEuMDtcblxuICAgIHRoaXMuc3RhdGUubWV0ZXJzLmxpdGVyYWN5ID0gY2xhbXBNZXRlcihcbiAgICAgIHRoaXMuc3RhdGUubWV0ZXJzLmxpdGVyYWN5ICsgcG9sLmxpdGVyYWN5RGVsdGEgKiBtZXRlck11bHRcbiAgICApO1xuICAgIHRoaXMuc3RhdGUubWV0ZXJzLmxhYm9yID0gY2xhbXBNZXRlcihcbiAgICAgIHRoaXMuc3RhdGUubWV0ZXJzLmxhYm9yICsgcG9sLmxhYm9yRGVsdGEgKiBtZXRlck11bHRcbiAgICApO1xuICAgIHRoaXMuc3RhdGUubWV0ZXJzLnRydXN0ID0gY2xhbXBNZXRlcihcbiAgICAgIHRoaXMuc3RhdGUubWV0ZXJzLnRydXN0ICsgcG9sLnRydXN0RGVsdGEgKiBtZXRlck11bHRcbiAgICApO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gcG9sLmluc2lnaHRCb251cztcbiAgICB0aGlzLnN0YXRlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc3RhdGUuaGlnaFNjb3JlLCB0aGlzLnN0YXRlLnNjb3JlKTtcblxuICAgIGNvbnN0IG5ld0J1ZmY6IFJlc2VhcmNoQnVmZiA9IHJvdy5yZXdhcmRCdWZmO1xuICAgIGNvbnN0IGlzTmV3QnVmZiA9ICF0aGlzLnN0YXRlLmJ1ZmZzLmluY2x1ZGVzKG5ld0J1ZmYuaWQpO1xuICAgIGlmIChpc05ld0J1ZmYpIHtcbiAgICAgIHRoaXMuc3RhdGUuYnVmZnMucHVzaChuZXdCdWZmLmlkKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5hY3RpdmVSb3dJbmRleCA8IE1BVFJJWF9ST1dTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuc3RhdGUuYWN0aXZlUm93SW5kZXggKz0gMTtcbiAgICB9XG5cbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcblxuICAgIGlmICh0aGlzLnN0YXRlLmxvY2tlZFJvd3MubGVuZ3RoID49IE1BVFJJWF9ST1dTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5wbGF5U2Z4KCd2aWN0b3J5Jyk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dHYW1lU3RhdGUoKTtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4gdGhpcy5vcGVuVmljdG9yeU1vZGFsKCksIDM2MCk7XG4gICAgfSBlbHNlIGlmIChpc05ld0J1ZmYpIHtcbiAgICAgIHRoaXMub3BlbkJ1ZmZXaXphcmRNb2RhbChuZXdCdWZmKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9wZW5CdWZmV2l6YXJkTW9kYWwoYnVmZjogUmVzZWFyY2hCdWZmKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuY2xhc3NMaXN0LnJlbW92ZSgnZGViYXRlLWNhcmQnKTtcbiAgICB0aGlzLm1vZGFsS2lja2VyLnRleHRDb250ZW50ID0gJ1Blcm1hbmVudCBSZXNlYXJjaCBCdWZmIFVubG9ja2VkJztcbiAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBgXHUyNjA1ICR7YnVmZi5uYW1lfWA7XG4gICAgdGhpcy5tb2RhbEJvZHkuaW5uZXJIVE1MID0gYDxwPiR7ZXNjYXBlSHRtbChidWZmLndpemFyZEV4cGxhbmF0aW9uKX08L3A+YDtcbiAgICB0aGlzLm1vZGFsRXh0cmEuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5tb2RhbEZvb3Rlci5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IG9rQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgb2tCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIG9rQnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgb2tCdG4udGV4dENvbnRlbnQgPSBgQ29udGludWUgdG8gUm93ICR7dGhpcy5zdGF0ZS5hY3RpdmVSb3dJbmRleCArIDF9YDtcbiAgICBva0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheVNmeCgnc2VsZWN0Jyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsRm9vdGVyLmFwcGVuZENoaWxkKG9rQnRuKTtcbiAgICB0aGlzLm9wZW5Nb2RhbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVHV0b3JpYWxTdGVwKHN0ZXBJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3N0ZXBJbmRleF07XG4gICAgaWYgKCFzdGVwKSByZXR1cm47XG5cbiAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gc3RlcEluZGV4O1xuICAgIHRoaXMudHV0b3JpYWxLaWNrZXIudGV4dENvbnRlbnQgPSBgJHtzdGVwLmtpY2tlcn0gXHUyMDE0ICR7c3RlcC50aXRsZX1gO1xuICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9IHJlbmRlclJpY2hUZXh0KHN0ZXAuYm9keSk7XG4gICAgY29uc3QgaXNMYXN0ID0gc3RlcEluZGV4ID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDE7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gaXNMYXN0ID8gJ0dvdCBJdCEnIDogJ05leHQgVGlwJztcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnJlY29tcHV0ZUNoYWlucygpKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VUdXRvcmlhbEJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gLTE7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc3RhdGUpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnJlY29tcHV0ZUNoYWlucygpKTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuY2xhc3NMaXN0LnJlbW92ZSgnZGViYXRlLWNhcmQnKTtcbiAgICB0aGlzLm1vZGFsS2lja2VyLnRleHRDb250ZW50ID0gJ0FjY2Vzc2libGUgS1x1MjAxMzEyIFZvY2FidWxhcnkgUmVmZXJlbmNlJztcbiAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSAnTWFjcm8tSGlzdG9yeSBHbG9zc2FyeSc7XG4gICAgdGhpcy5tb2RhbEJvZHkuaW5uZXJIVE1MID1cbiAgICAgICc8cD5QbGFpbi1FbmdsaXNoIGRlZmluaXRpb25zIG9mIGtleSBoaXN0b3JpY2FsIGFuZCBjaXZpYyBjb25jZXB0cyB1c2VkIGFjcm9zcyBhbGwgZm91ciByZXZvbHV0aW9ucy48L3A+JztcblxuICAgIGNvbnN0IGl0ZW1zID0gT2JqZWN0LnZhbHVlcyhWT0NBQlVMQVJZKVxuICAgICAgLm1hcChcbiAgICAgICAgKHYpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgIDxoND4ke2VzY2FwZUh0bWwodi50ZXJtKX08L2g0PlxuICAgICAgICA8cD4ke2VzY2FwZUh0bWwodi5wbGFpbkRlZmluaXRpb24pfTwvcD5cbiAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW4tdG9wOjRweDsgY29sb3I6IzllZDljNTsgZm9udC1zaXplOjEycHg7XCI+JHtlc2NhcGVIdG1sKHYucmVhbFdvcmxkRXhhbXBsZSl9PC9wPlxuICAgICAgPC9kaXY+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5tb2RhbEV4dHJhLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZ3JpZFwiPiR7aXRlbXN9PC9kaXY+YDtcbiAgICB0aGlzLm1vZGFsRm9vdGVyLmlubmVySFRNTCA9ICcnO1xuXG4gICAgY29uc3QgY2xvc2VCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBjbG9zZUJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgY2xvc2VCdG4uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICBjbG9zZUJ0bi50ZXh0Q29udGVudCA9ICdSZXR1cm4gdG8gQXRsYXMnO1xuICAgIGNsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdzZWxlY3QnKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxGb290ZXIuYXBwZW5kQ2hpbGQoY2xvc2VCdG4pO1xuICAgIHRoaXMub3Blbk1vZGFsKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5WaWN0b3J5TW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgYXZnTWV0ZXIgPSBNYXRoLnJvdW5kKFxuICAgICAgKHRoaXMuc3RhdGUubWV0ZXJzLmxpdGVyYWN5ICsgdGhpcy5zdGF0ZS5tZXRlcnMubGFib3IgKyB0aGlzLnN0YXRlLm1ldGVycy50cnVzdCkgLyAzXG4gICAgKTtcbiAgICBjb25zdCByYW5rID1cbiAgICAgIGF2Z01ldGVyID49IDgyXG4gICAgICAgID8gJ0dyYW5kIE1hY3JvLUhpc3RvcmlhbidcbiAgICAgICAgOiBhdmdNZXRlciA+PSA2OFxuICAgICAgICAgID8gJ1NlbmlvciBDb21wYXJhdGl2ZSBTY2hvbGFyJ1xuICAgICAgICAgIDogJ0NpdmljIENhcnRvZ3JhcGhlcic7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdkZWJhdGUtY2FyZCcpO1xuICAgIHRoaXMubW9kYWxLaWNrZXIudGV4dENvbnRlbnQgPSAnQ29tcGFyYXRpdmUgQXRsYXMgQ29tcGxldGVkJztcbiAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBgUmFuazogJHtyYW5rfWA7XG4gICAgdGhpcy5tb2RhbEJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPHAgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjEwcHg7XCI+XG4gICAgICAgIFlvdSBsaW5rZWQgYWxsIGZvdXIgcmVjdXJyaW5nIHBhdHRlcm5zIGFjcm9zcyB0aGUgPHN0cm9uZz5QcmludGluZyBQcmVzczwvc3Ryb25nPixcbiAgICAgICAgPHN0cm9uZz5TY2llbnRpZmljIFJldm9sdXRpb248L3N0cm9uZz4sIDxzdHJvbmc+SW5kdXN0cmlhbCBTdGVhbSBBZ2U8L3N0cm9uZz4sIGFuZFxuICAgICAgICA8c3Ryb25nPk1vZGVybiBEaWdpdGFsIEVyYTwvc3Ryb25nPiFcbiAgICAgIDwvcD5cbiAgICAgIDxwPlxuICAgICAgICA8c3Ryb25nPkNvcmUgTGVzc29uOjwvc3Ryb25nPiBFdmVyeSB0ZWNobm9sb2dpY2FsIGxlYXAgbG93ZXJzIGNvc3RzIGFuZCBhY2NlbGVyYXRlcyBkaWZmdXNpb24sXG4gICAgICAgIGNyZWF0aW5nIGJvdGggbmV3IG9wcG9ydHVuaXRpZXMgYW5kIHJlYWwgYmFja2xhc2guIExhc3RpbmcgcHJvZ3Jlc3MgaGFwcGVucyB3aGVuIGNvbW11bml0aWVzXG4gICAgICAgIGJ1aWxkIGZhaXIgY2l2aWMgaW5zdGl0dXRpb25zXHUyMDE0bGlicmFyaWVzLCBwZWVyIHJldmlldywgcHVibGljIHNjaG9vbHMsIGxhYm9yIGxhd3MsIGFuZCBkaWdpdGFsIHJpZ2h0cy5cbiAgICAgIDwvcD5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbEV4dHJhLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJkZWJhdGUtdm9pY2VzXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2b2ljZS1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidm9pY2Utc3BlYWtlclwiPkZpbmFsIEluc2lnaHQgU2NvcmU8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidm9pY2UtcXVvdGVcIiBzdHlsZT1cImZvbnQtc3R5bGU6bm9ybWFsOyBmb250LXNpemU6MjBweDsgZm9udC13ZWlnaHQ6NzAwOyBjb2xvcjojZmZlMjhhO1wiPiR7dGhpcy5zdGF0ZS5zY29yZX0gcHRzPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidm9pY2UtYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInZvaWNlLXNwZWFrZXJcIj5DaXZpYyBJbXBhY3QgU3VtbWFyeTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2b2ljZS1xdW90ZVwiIHN0eWxlPVwiZm9udC1zdHlsZTpub3JtYWw7XCI+XG4gICAgICAgICAgICBMaXRlcmFjeTogJHt0aGlzLnN0YXRlLm1ldGVycy5saXRlcmFjeX0lIFx1MDBCNyBMYWJvcjogJHt0aGlzLnN0YXRlLm1ldGVycy5sYWJvcn0lIFx1MDBCNyBUcnVzdDogJHt0aGlzLnN0YXRlLm1ldGVycy50cnVzdH0lXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxGb290ZXIuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBjb25zdCByZXZpZXdCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICByZXZpZXdCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIHJldmlld0J0bi5jbGFzc05hbWUgPSAnYnRuLXNlY29uZGFyeSc7XG4gICAgcmV2aWV3QnRuLnRleHRDb250ZW50ID0gJ0luc3BlY3QgQ29tcGxldGVkIEF0bGFzJztcbiAgICByZXZpZXdCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlTZngoJ3NlbGVjdCcpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbEZvb3Rlci5hcHBlbmRDaGlsZChyZXZpZXdCdG4pO1xuXG4gICAgY29uc3QgcmVwbGF5QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgcmVwbGF5QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICByZXBsYXlCdG4uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICByZXBsYXlCdG4udGV4dENvbnRlbnQgPSAnTmV3IEludmVzdGlnYXRpb24nO1xuICAgIHJlcGxheUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsRm9vdGVyLmFwcGVuZENoaWxkKHJlcGxheUJ0bik7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5oaWRlVm9jYWJQb3BvdmVyKCk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LmFkZCgndWktaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRDaGFpbnMoW10pO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCd1aS1oaWRkZW4nKTtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnJlY29tcHV0ZUNoYWlucygpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dWb2NhYlBvcG92ZXIodGVybUtleTogc3RyaW5nLCBhbmNob3JFbDogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBjb25zdCBlbnRyeSA9IFZPQ0FCVUxBUllbdGVybUtleV07XG4gICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuXG4gICAgdGhpcy52b2NhYlBvcFdvcmQudGV4dENvbnRlbnQgPSBlbnRyeS50ZXJtO1xuICAgIHRoaXMudm9jYWJQb3BEZWYudGV4dENvbnRlbnQgPSBlbnRyeS5wbGFpbkRlZmluaXRpb247XG4gICAgdGhpcy52b2NhYlBvcEV4YW1wbGUudGV4dENvbnRlbnQgPSBlbnRyeS5yZWFsV29ybGRFeGFtcGxlO1xuICAgIHRoaXMudm9jYWJQb3BvdmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgcmVjdCA9IGFuY2hvckVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHBvcFcgPSBNYXRoLm1pbigzNDAsIHdpbmRvdy5pbm5lcldpZHRoICogMC45KTtcbiAgICBjb25zdCBwb3BIID0gdGhpcy52b2NhYlBvcG92ZXIub2Zmc2V0SGVpZ2h0IHx8IDE1MDtcbiAgICBjb25zdCBsZWZ0ID0gTWF0aC5tYXgoXG4gICAgICAxMixcbiAgICAgIE1hdGgubWluKHdpbmRvdy5pbm5lcldpZHRoIC0gcG9wVyAtIDEyLCByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41IC0gcG9wVyAqIDAuNSlcbiAgICApO1xuICAgIGNvbnN0IHNwYWNlQmVsb3cgPSB3aW5kb3cuaW5uZXJIZWlnaHQgLSByZWN0LmJvdHRvbTtcbiAgICBjb25zdCB0b3AgPVxuICAgICAgc3BhY2VCZWxvdyA+IHBvcEggKyAxNlxuICAgICAgICA/IHJlY3QuYm90dG9tICsgOFxuICAgICAgICA6IE1hdGgubWF4KDEyLCByZWN0LnRvcCAtIHBvcEggLSA4KTtcblxuICAgIHRoaXMudm9jYWJQb3BvdmVyLnN0eWxlLmxlZnQgPSBgJHtsZWZ0fXB4YDtcbiAgICB0aGlzLnZvY2FiUG9wb3Zlci5zdHlsZS50b3AgPSBgJHt0b3B9cHhgO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlVm9jYWJQb3BvdmVyKCk6IHZvaWQge1xuICAgIHRoaXMudm9jYWJQb3BvdmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSwgMzQwMCk7XG4gIH1cblxuICBwcml2YXRlIGdldFJvd0FuY2hvclBvaW50cyhyb3dJZDogUm93SWQpOiBMaW5rTm9kZVBvaW50W10ge1xuICAgIGNvbnN0IHB0czogTGlua05vZGVQb2ludFtdID0gW107XG4gICAgY29uc3Qgc2Nyb2xsUmVjdCA9IHRoaXMubWF0cml4U2Nyb2xsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGlzTG9ja2VkID0gdGhpcy5pc1Jvd0xvY2tlZChyb3dJZCk7XG5cbiAgICBmb3IgKGNvbnN0IGVyYSBvZiBFUkFTKSB7XG4gICAgICBsZXQgY2FyZEVsOiBIVE1MRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICAgICAgaWYgKGlzTG9ja2VkKSB7XG4gICAgICAgIGNhcmRFbCA9IHRoaXMubWF0cml4R3JpZC5xdWVyeVNlbGVjdG9yKFxuICAgICAgICAgIGAuZXZpZGVuY2UtY2FyZC5sb2NrZWQtY2FyZFtkYXRhLXJvdy1pZD1cIiR7cm93SWR9XCJdW2RhdGEtZXJhLWlkPVwiJHtlcmEuaWR9XCJdYFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcGlja2VkSWQgPSB0aGlzLnN0YXRlLnNlbGVjdGVkQnlSb3dbcm93SWRdPy5bZXJhLmlkXTtcbiAgICAgICAgaWYgKHBpY2tlZElkKSB7XG4gICAgICAgICAgY2FyZEVsID0gdGhpcy5tYXRyaXhHcmlkLnF1ZXJ5U2VsZWN0b3IoXG4gICAgICAgICAgICBgLmV2aWRlbmNlLWNhcmRbZGF0YS1jYXJkLWlkPVwiJHtwaWNrZWRJZH1cIl1gXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKCFjYXJkRWwpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgciA9IGNhcmRFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmIChyLndpZHRoID09PSAwIHx8IHIuaGVpZ2h0ID09PSAwKSBjb250aW51ZTtcbiAgICAgIC8vIE9ubHkgZHJhdyBsaW5lcyBmb3IgY2FyZHMgY3VycmVudGx5IHZpc2libGUgaW5zaWRlIHRoZSBzY3JvbGwgYXJlYVxuICAgICAgaWYgKHIuYm90dG9tIDwgc2Nyb2xsUmVjdC50b3AgfHwgci50b3AgPiBzY3JvbGxSZWN0LmJvdHRvbSkgY29udGludWU7XG4gICAgICBwdHMucHVzaCh7XG4gICAgICAgIHg6IHIubGVmdCArIHIud2lkdGggKiAwLjUsXG4gICAgICAgIHk6IHIudG9wICsgci5oZWlnaHQgKiAwLjUsXG4gICAgICAgIGxlZnRYOiByLmxlZnQgKyAyLFxuICAgICAgICByaWdodFg6IHIucmlnaHQgLSAyLFxuICAgICAgICBjb2xvcjogZXJhLmNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHJldHVybiBwdHM7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUNoYWlucyhpc0ZyaWN0aW9uID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgd2luZG93LmlubmVyV2lkdGggPD0gNzAwKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNldENoYWlucyhbXSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgY2hhaW5zOiBMaW5rQ2hhaW5bXSA9IFtdO1xuICAgIGZvciAoY29uc3Qgcm93IG9mIE1BVFJJWF9ST1dTKSB7XG4gICAgICBjb25zdCBwdHMgPSB0aGlzLmdldFJvd0FuY2hvclBvaW50cyhyb3cuaWQpO1xuICAgICAgaWYgKHB0cy5sZW5ndGggPCAyKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGxvY2tlZCA9IHRoaXMuaXNSb3dMb2NrZWQocm93LmlkKTtcbiAgICAgIGNoYWlucy5wdXNoKHtcbiAgICAgICAgcG9pbnRzOiBwdHMsXG4gICAgICAgIHN0eWxlOiBsb2NrZWRcbiAgICAgICAgICA/ICdsb2NrZWQnXG4gICAgICAgICAgOiBpc0ZyaWN0aW9uICYmIHJvdy5pbmRleCA9PT0gdGhpcy5zdGF0ZS5hY3RpdmVSb3dJbmRleFxuICAgICAgICAgICAgPyAnZnJpY3Rpb24nXG4gICAgICAgICAgICA6ICdwcmV2aWV3JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlcmVyLnNldENoYWlucyhjaGFpbnMpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IChub3cgLSB0aGlzLmxhc3RUcykgLyAxMDAwO1xuICAgICAgdGhpcy5sYXN0VHMgPSBub3c7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc3RlcChkdCk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWN0aXZlU2VsZWN0aW9uQ291bnQoKTogbnVtYmVyIHtcbiAgICBjb25zdCByb3cgPSB0aGlzLmdldEFjdGl2ZVJvdygpO1xuICAgIGNvbnN0IHBpY2tzID0gdGhpcy5zdGF0ZS5zZWxlY3RlZEJ5Um93W3Jvdy5pZF0gfHwge307XG4gICAgcmV0dXJuIEVSQVMuZmlsdGVyKChlKSA9PiBCb29sZWFuKHBpY2tzW2UuaWRdKSkubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLnN0YXRlLnNjb3JlLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgYWN0aXZlUm93SW5kZXg6IHRoaXMuc3RhdGUuYWN0aXZlUm93SW5kZXgsXG4gICAgICAgICAgbG9ja2VkQ291bnQ6IHRoaXMuc3RhdGUubG9ja2VkUm93cy5sZW5ndGgsXG4gICAgICAgICAgc2VsZWN0ZWRDb3VudDogdGhpcy5nZXRBY3RpdmVTZWxlY3Rpb25Db3VudCgpLFxuICAgICAgICAgIGZvY3VzZWRFcmE6IEVSQVNbdGhpcy5mb2N1c2VkRXJhSW5kZXhdLmlkLFxuICAgICAgICAgIG1ldGVyczogeyAuLi50aGlzLnN0YXRlLm1ldGVycyB9LFxuICAgICAgICAgIGJ1ZmZzOiBbLi4udGhpcy5zdGF0ZS5idWZmc10sXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMucmVuZGVyZXIuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dHYW1lU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zdGF0ZS5zY29yZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSB7XG4gICAgICBhY3RpdmVSb3dJbmRleDogdGhpcy5zdGF0ZS5hY3RpdmVSb3dJbmRleCxcbiAgICAgIGxvY2tlZENvdW50OiB0aGlzLnN0YXRlLmxvY2tlZFJvd3MubGVuZ3RoLFxuICAgICAgc2VsZWN0ZWRDb3VudDogdGhpcy5nZXRBY3RpdmVTZWxlY3Rpb25Db3VudCgpLFxuICAgICAgZm9jdXNlZEVyYTogRVJBU1t0aGlzLmZvY3VzZWRFcmFJbmRleF0uaWQsXG4gICAgICBtZXRlcnM6IHsgLi4udGhpcy5zdGF0ZS5tZXRlcnMgfSxcbiAgICAgIGJ1ZmZzOiBbLi4udGhpcy5zdGF0ZS5idWZmc10sXG4gICAgfTtcbiAgfVxufVxuXG5uZXcgQXRsYXNPZlJldm9sdXRpb25zR2FtZSgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0Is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SixPQUFPO0FBQUEsWUFDUCxPQUFPO0FBQUEsWUFDUCxhQUNFO0FBQUEsWUFDRixTQUFTO0FBQUEsWUFDVCxZQUFZO0FBQUEsWUFDWixnQkFDRTtBQUFBLFlBQ0YsZ0JBQWdCO0FBQUEsY0FDZCxNQUFNO0FBQUEsY0FDTixPQUFPO0FBQUEsWUFDVDtBQUFBLFlBQ0EsZ0JBQWdCO0FBQUEsY0FDZCxNQUFNO0FBQUEsY0FDTixPQUFPO0FBQUEsWUFDVDtBQUFBLFlBQ0EsbUJBQW1CO0FBQUEsY0FDakI7QUFBQSxnQkFDRSxPQUFPO0FBQUEsZ0JBQ1AsYUFBYTtBQUFBLGdCQUNiLE1BQU07QUFBQSxnQkFDTixZQUFZO0FBQUEsY0FDZDtBQUFBLGNBQ0E7QUFBQSxnQkFDRSxPQUFPO0FBQUEsZ0JBQ1AsYUFBYTtBQUFBLGdCQUNiLE1BQU07QUFBQSxnQkFDTixZQUFZO0FBQUEsY0FDZDtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBQUEsVUFDQTtBQUFBLFlBQ0UsSUFBSTtBQUFBLFlBQ0osT0FBTztBQUFBLFlBQ1AsT0FBTztBQUFBLFlBQ1AsYUFDRTtBQUFBLFlBQ0YsU0FBUztBQUFBLFlBQ1QsWUFBWTtBQUFBLFVBQ2Q7QUFBQSxRQUNGO0FBQUEsUUFDQSxPQUFPO0FBQUEsVUFDTDtBQUFBLFlBQ0UsSUFBSTtBQUFBLFlBQ0osT0FBTztBQUFBLFlBQ1AsT0FBTztBQUFBLFlBQ1AsYUFDRTtBQUFBLFlBQ0YsU0FBUztBQUFBLFlBQ1QsWUFBWTtBQUFBLFVBQ2Q7QUFBQSxVQUNBO0FBQUEsWUFDRSxJQUFJO0FBQUEsWUFDSixPQUFPO0FBQUEsWUFDUCxPQUFPO0FBQUEsWUFDUCxhQUNFO0FBQUEsWUFDRixTQUFTO0FBQUEsWUFDVCxZQUFZO0FBQUEsWUFDWixnQkFDRTtBQUFBLFlBQ0YsZ0JBQWdCO0FBQUEsY0FDZCxNQUFNO0FBQUEsY0FDTixPQUFPO0FBQUEsWUFDVDtBQUFBLFlBQ0EsZ0JBQWdCO0FBQUEsY0FDZCxNQUFNO0FBQUEsY0FDTixPQUFPO0FBQUEsWUFDVDtBQUFBLFlBQ0EsbUJBQW1CO0FBQUEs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
