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
  var TRACKS = {
    bgm_lofi: "assets/audio/bgm_lofi.mp3",
    card_pickup: "assets/audio/card_pickup.wav",
    card_drop: "assets/audio/card_drop.wav",
    correct_chime: "assets/audio/correct_chime.wav",
    deep_work_chime: "assets/audio/deep_work_chime.wav",
    wrong_buzz: "assets/audio/wrong_buzz.wav",
    coffee_sip: "assets/audio/coffee_sip.wav",
    day_complete: "assets/audio/day_complete.wav",
    launch_fanfare: "assets/audio/launch_fanfare.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "deep_work_matrix_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async initAndUnlock() {
      this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm_lofi", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    play(name) {
      this.audio.unlock();
      if (!this.loaded) {
        void this.initAndUnlock();
        return;
      }
      this.audio.playSfx(name, { volume: 0.65, jitter: 0.04 });
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var sound = new SoundController();

  // src/canvasFx.ts
  var PASTEL_CONFETTI = ["#E57A7A", "#5BB88A", "#EBB85E", "#8F82CF", "#6FB7D8", "#F29F67"];
  var DeskCanvasFX = class {
    bgCanvas;
    bgCtx;
    fxCanvas;
    fxCtx;
    bgImg;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    motes = [];
    particles = [];
    badges = [];
    constructor(bgCanvas, fxCanvas) {
      this.bgCanvas = bgCanvas;
      this.fxCanvas = fxCanvas;
      const bgCtx = bgCanvas.getContext("2d");
      const fxCtx = fxCanvas.getContext("2d");
      if (!bgCtx || !fxCtx) {
        throw new Error("Could not initialize 2D canvas contexts");
      }
      this.bgCtx = bgCtx;
      this.fxCtx = fxCtx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImg.src = "assets/backgrounds/desk_bg.png";
      this.resize();
      this.seedMotes();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      for (const [canvas, ctx] of [
        [this.bgCanvas, this.bgCtx],
        [this.fxCanvas, this.fxCtx]
      ]) {
        canvas.width = Math.floor(this.width * this.dpr);
        canvas.height = Math.floor(this.height * this.dpr);
        canvas.style.width = `${this.width}px`;
        canvas.style.height = `${this.height}px`;
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }
    seedMotes() {
      this.motes = [];
      for (let i = 0; i < 22; i++) {
        this.motes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1.5 + Math.random() * 2.5,
          vx: 4 + Math.random() * 6,
          vy: -2.5 + Math.random() * 5,
          alpha: 0.16 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    spawnConfetti(x, y, count = 26) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.45;
        const speed = 75 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 70,
          size: 5 + Math.random() * 6,
          color: PASTEL_CONFETTI[i % PASTEL_CONFETTI.length],
          alpha: 1,
          life: 0,
          maxLife: 0.85 + Math.random() * 0.55,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 8,
          shape: i % 3 === 0 ? "circle" : "rect"
        });
      }
    }
    spawnSteam(x, y, count = 14) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 38,
          y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 20,
          vy: -42 - Math.random() * 52,
          size: 12 + Math.random() * 14,
          color: "#FFFDF8",
          alpha: 0.78,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.5,
          rot: 0,
          vrot: 0,
          shape: "steam"
        });
      }
    }
    spawnFloatingBadge(x, y, text, color, bg = "#FFFDF9") {
      this.badges.push({
        x: Math.max(100, Math.min(this.width - 100, x)),
        y: Math.max(64, Math.min(this.height - 44, y)),
        vy: -52,
        text,
        color,
        bg,
        life: 0,
        maxLife: 1.45
      });
    }
    update(dt) {
      const safeDt = Math.min(0.05, Math.max(0, dt));
      this.time += safeDt;
      for (const m of this.motes) {
        m.x += m.vx * safeDt;
        m.y += (m.vy + Math.sin(this.time * 1.1 + m.phase) * 4) * safeDt;
        if (m.x > this.width + 10) m.x = -10;
        if (m.y < -10) m.y = this.height + 10;
        if (m.y > this.height + 10) m.y = -10;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += safeDt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        if (p.shape === "steam") {
          p.x += (p.vx + Math.sin(this.time * 5 + i) * 14) * safeDt;
          p.y += p.vy * safeDt;
          p.size += 12 * safeDt;
        } else {
          p.vy += 320 * safeDt;
          p.x += p.vx * safeDt;
          p.y += p.vy * safeDt;
          p.rot += p.vrot * safeDt;
        }
        p.alpha = 1 - p.life / p.maxLife;
      }
      for (let i = this.badges.length - 1; i >= 0; i--) {
        const b = this.badges[i];
        b.life += safeDt;
        if (b.life >= b.maxLife) {
          this.badges.splice(i, 1);
          continue;
        }
        b.y += b.vy * safeDt;
        b.vy *= 0.96;
      }
    }
    render() {
      const bctx = this.bgCtx;
      bctx.clearRect(0, 0, this.width, this.height);
      bctx.fillStyle = "#F7EFE2";
      bctx.fillRect(0, 0, this.width, this.height);
      if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
        const imgRatio = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewRatio = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let ox = 0;
        let oy = 0;
        if (viewRatio > imgRatio) {
          drawH = this.width / imgRatio;
          oy = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgRatio;
          ox = (this.width - drawW) * 0.5;
        }
        bctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
      }
      const grad = bctx.createLinearGradient(0, 0, this.width * 0.7, this.height * 0.6);
      const pulse = 0.04 + Math.sin(this.time * 0.7) * 0.02;
      grad.addColorStop(0, `rgba(255, 249, 232, ${pulse + 0.04})`);
      grad.addColorStop(0.5, "rgba(255, 249, 232, 0)");
      grad.addColorStop(1, "rgba(218, 200, 178, 0.06)");
      bctx.fillStyle = grad;
      bctx.fillRect(0, 0, this.width, this.height);
      for (const m of this.motes) {
        bctx.beginPath();
        bctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        bctx.fillStyle = `rgba(255, 250, 235, ${m.alpha})`;
        bctx.fill();
      }
      const fctx = this.fxCtx;
      fctx.clearRect(0, 0, this.width, this.height);
      for (const p of this.particles) {
        fctx.save();
        fctx.globalAlpha = Math.max(0, p.alpha);
        fctx.translate(p.x, p.y);
        fctx.rotate(p.rot);
        fctx.fillStyle = p.color;
        if (p.shape === "circle" || p.shape === "steam") {
          fctx.beginPath();
          fctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          fctx.fill();
        } else {
          fctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        }
        fctx.restore();
      }
      for (const b of this.badges) {
        const alpha = b.life > b.maxLife * 0.68 ? 1 - (b.life - b.maxLife * 0.68) / (b.maxLife * 0.32) : 1;
        fctx.save();
        fctx.globalAlpha = Math.max(0, alpha);
        fctx.font = '700 15px "VarelaRound", sans-serif';
        const tw = fctx.measureText(b.text).width;
        const pw = tw + 26;
        const ph = 32;
        const rx = b.x - pw * 0.5;
        const ry = b.y - ph * 0.5;
        fctx.shadowColor = "rgba(72, 58, 44, 0.16)";
        fctx.shadowBlur = 10;
        fctx.shadowOffsetY = 3;
        fctx.fillStyle = b.bg;
        fctx.strokeStyle = b.color;
        fctx.lineWidth = 2.2;
        fctx.beginPath();
        fctx.roundRect(rx, ry, pw, ph, 16);
        fctx.fill();
        fctx.stroke();
        fctx.shadowBlur = 0;
        fctx.fillStyle = b.color;
        fctx.textAlign = "center";
        fctx.textBaseline = "middle";
        fctx.fillText(b.text, b.x, b.y + 1);
        fctx.restore();
      }
    }
  };

  // src/data.ts
  var QUADRANT_LIST = [
    {
      id: "do_now",
      title: "Do Now",
      badge: "Urgent + Important",
      shortcut: "1",
      shortDesc: "Handle real deadlines & crises right away.",
      tooltip: "Quadrant 1 (Do Now): Tasks that truly matter AND have a real deadline right now \u2014 like fixing a broken demo or hitting a launch milestone today.",
      accent: "#D96B6B",
      bg: "#FFF1F0",
      border: "#F2B8B5"
    },
    {
      id: "schedule",
      title: "Schedule Deep Work",
      badge: "Not Urgent + Important",
      shortcut: "2",
      shortDesc: "Guard 1\u20132hr focus blocks on your weekly calendar!",
      tooltip: "Quadrant 2 (Schedule Deep Work): High-impact work that builds your flagship launch! Slotting these here guards calendar blocks, fills the Launch Meter, and unlocks Calm Coffee Breaks.",
      accent: "#4F9A76",
      bg: "#EEF8F2",
      border: "#A9D9BE"
    },
    {
      id: "delegate",
      title: "Delegate",
      badge: "Urgent + Not Important",
      shortcut: "3",
      shortDesc: "Pass quick logistics or routine errands to a teammate.",
      tooltip: "Quadrant 3 (Delegate): Time-sensitive errands that someone else can handle just as well \u2014 like supply orders, room bookings, or routine formatting.",
      accent: "#C98A3A",
      bg: "#FFF8EB",
      border: "#F0CFA0"
    },
    {
      id: "decline",
      title: "Politely Decline",
      badge: "Not Urgent + Not Important",
      shortcut: "4",
      shortDesc: "Say no kindly to noisy pings & time-wasters.",
      tooltip: 'Quadrant 4 (Politely Decline): Distractions, optional meetings, and noisy "quick" chats that feel busy but starve your real goals. Say no gracefully to protect your clock!',
      accent: "#7E72B5",
      bg: "#F4F1FC",
      border: "#C9BFE8"
    }
  ];
  var QUADRANT_BY_ID = {
    do_now: QUADRANT_LIST[0],
    schedule: QUADRANT_LIST[1],
    delegate: QUADRANT_LIST[2],
    decline: QUADRANT_LIST[3]
  };
  var DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  var DAY_FULL_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  var DAY_THEMES = [
    "Eisenhower Priority Matrix",
    "Guarding Deep-Work Blocks",
    "Parkinson's Law & Time-Boxing",
    "Saying No Gracefully",
    "Flagship Launch Sprint"
  ];
  var METER_TOOLTIPS = {
    launch: "Flagship Launch Meter: Reach 100% by Friday 5:00 PM to ship on time! Guarding Deep Work blocks fills this meter fastest.",
    energy: "Energy Bar: Your calm focus fuel. Wrongly chasing noisy pings drains extra energy and risks burnout. Use Calm Coffee Breaks to refill!",
    clock: "Office Clock: Runs from 9:00 AM to 5:00 PM each day. Sorting trivial pings into Do Now or Schedule wastes huge chunks of your afternoon!",
    coffee: "Calm Coffee Break: Unlocked every 2 Deep Work blocks you guard! Click or press C to take a mindful breather and restore +28 Energy.",
    calendar: "Weekly Deep-Work Calendar: Shows the protected focus blocks you guarded from Monday to Friday."
  };
  var CONCEPTS = {
    eisenhower_matrix: {
      id: "eisenhower_matrix",
      badge: "Skill 1 \xB7 Priority Matrix",
      title: "The Eisenhower Matrix",
      body: "Not everything that pings loudly is actually important! The Eisenhower Matrix helps you sort every request by two simple questions: Is it Urgent (needs action right now)? And is it Important (moves your big goal forward)?",
      takeAway: 'Guard "Not Urgent + Important" Deep Work blocks \u2014 that is where big launches actually get built!',
      example: "Urgent + Important \u2192 Do Now \xB7 Not Urgent + Important \u2192 Schedule Deep Work",
      buttonLabel: "Start Monday!"
    },
    deep_work_blocks: {
      id: "deep_work_blocks",
      badge: "Skill 2 \xB7 Deep Focus",
      title: "Guarding Deep-Work Blocks",
      body: "Switching between tiny pings breaks your concentration. When you schedule uninterrupted 1-to-2-hour Deep Work blocks on your calendar, you finish high-impact work faster and with less stress.",
      takeAway: "Every 2 Deep Work blocks you guard unlocks a Calm Coffee Break to restore your Energy!",
      example: 'Tip: Hover or tap any "?" badge if you ever want a reminder.',
      buttonLabel: "Guard Tuesday!"
    },
    coffee_break: {
      id: "coffee_break",
      badge: "Reward Unlocked \u2615",
      title: "Calm Coffee Break Ready!",
      body: "Great focus work! Because you guarded your Deep Work blocks instead of chasing noise, you earned a Calm Coffee Break.",
      takeAway: "Click the glowing Coffee Mug (or press C) whenever your Energy dips to restore +28 Energy!",
      buttonLabel: "Awesome, Got It!"
    },
    parkinsons_law: {
      id: "parkinsons_law",
      badge: "Skill 3 \xB7 Parkinson's Law",
      title: "Watch Out for Parkinson's Law!",
      body: `Parkinson's Law says: "Work expands to fill the time available for its completion." A "quick" chat or open-ended task without a time limit will quietly swallow your whole afternoon!`,
      takeAway: 'Watch out for "quick" 45-minute pings! Decline noisy chats and time-box important work on your calendar.',
      example: "A 15-minute update with no agenda often stretches into a 60-minute detour.",
      buttonLabel: "Tackle Wednesday!"
    },
    saying_no: {
      id: "saying_no",
      badge: "Skill 4 \xB7 Boundaries",
      title: "Saying No Gracefully",
      body: 'Saying "no" to optional meetings or low-impact favors does not mean being rude! Saying no kindly and clearly shows respect for both your time and your teammates.',
      takeAway: "Try the formula: Thank them + State your focus priority + Offer a helpful alternative.",
      example: `"Thanks for thinking of me! I am heads-down on Friday's launch, so I'll skip this sync and read the notes."`,
      buttonLabel: "Practice on Thursday!"
    },
    launch_sprint: {
      id: "launch_sprint",
      badge: "Skill 5 \xB7 Launch Day",
      title: "Friday Flagship Launch Sprint",
      body: "It is Launch Day! Last-minute requests will fly into your inbox. Stay calm: fix real urgent blockers in Do Now, protect final polish in Schedule Deep Work, delegate logistics, and decline scope creep.",
      takeAway: "Reach 100% on the Flagship Launch Meter before 5:00 PM with Energy left to ship in style!",
      buttonLabel: "Let\u2019s Ship It!"
    }
  };
  var TUTORIAL_CARDS = [
    {
      id: "tut_1",
      day: -1,
      title: "Fix broken sign-up button on live demo",
      sender: "Lead Dev \xB7 9:05 AM",
      tag: "Live Bug",
      durationLabel: "35m",
      correctQuadrant: "do_now",
      whyCorrect: "Spot on! A live bug before a demo is both Urgent and Important \u2014 Do Now.",
      whyWrong: "This is a real live bug blocking testers right now! Place it in Do Now.",
      launchValue: 0,
      energyCost: 8,
      normalMinutes: 35,
      penaltyMinutes: 45
    },
    {
      id: "tut_2",
      day: -1,
      title: "Draft flagship launch roadmap",
      sender: "Product Planner \xB7 9:15 AM",
      tag: "Deep Work",
      durationLabel: "2hr block",
      correctQuadrant: "schedule",
      whyCorrect: "Yes! Roadmaps need quiet thinking time \u2014 Schedule Deep Work guards your calendar!",
      whyWrong: "Planning the roadmap is super Important, not a 5-minute emergency. Put it in Schedule Deep Work!",
      launchValue: 0,
      energyCost: 8,
      normalMinutes: 20,
      penaltyMinutes: 50,
      calendarTitle: "Launch Roadmap",
      calendarHours: 2
    },
    {
      id: "tut_3",
      day: -1,
      title: "Order sticky notes & snacks for launch room",
      sender: "Office Ops \xB7 9:22 AM",
      tag: "Logistics",
      durationLabel: "25m",
      correctQuadrant: "delegate",
      whyCorrect: "Smart move! Supply orders are urgent logistics that a teammate can easily handle.",
      whyWrong: "Snacks are needed soon, but they do not require your deep focus. Send this to Delegate!",
      launchValue: 0,
      energyCost: 5,
      normalMinutes: 15,
      penaltyMinutes: 45
    },
    {
      id: "tut_4",
      day: -1,
      title: 'Reply to "quick" 45-min chat about desk plants',
      sender: "Random Chat Ping \xB7 9:30 AM",
      tag: "Noisy Ping",
      durationLabel: "45m trap!",
      correctQuadrant: "decline",
      whyCorrect: "Nice boundary! Politely declining noisy pings saves your clock and energy.",
      whyWrong: 'Careful! That "quick" chat is neither urgent nor important. Move it to Politely Decline!',
      politeReply: `"Love the plant chat! Heads-down on launch right now\u2014let's catch up at lunch!"`,
      isTrivialPing: true,
      launchValue: 0,
      energyCost: 4,
      normalMinutes: 10,
      penaltyMinutes: 65
    }
  ];
  var TUTORIAL_STEPS = [
    {
      cardId: "tut_1",
      targetQuadrant: "do_now",
      mentorLine: `Welcome! I'm Coach Maya. Let's do a quick dry run! First: a live bug is urgent AND important. Drag or tap it into "Do Now"!`
    },
    {
      cardId: "tut_2",
      targetQuadrant: "schedule",
      mentorLine: 'Great! Next: drafting the roadmap is high-impact work that needs quiet focus. Slot it into "Schedule Deep Work"!'
    },
    {
      cardId: "tut_3",
      targetQuadrant: "delegate",
      mentorLine: 'Nice! Ordering supplies is needed soon, but a teammate can handle it. Pass it to "Delegate"!'
    },
    {
      cardId: "tut_4",
      targetQuadrant: "decline",
      mentorLine: 'Last dry-run card! This "quick" chat ping is a sneaky time trap. Send it to "Politely Decline"!'
    }
  ];
  var WEEK_CARDS = [
    // ================= MONDAY (Day 0) — 5 cards =================
    {
      id: "mon_1",
      day: 0,
      title: "Draft flagship launch roadmap",
      sender: "Project Lead \xB7 9:05 AM",
      tag: "Strategy",
      durationLabel: "2hr block",
      correctQuadrant: "schedule",
      whyCorrect: "Guarded a 2hr Monday Deep Work block for the roadmap!",
      whyWrong: "Roadmaps need dedicated focus time, not rushed multitasking. Schedule Deep Work!",
      launchValue: 10,
      energyCost: 10,
      normalMinutes: 25,
      penaltyMinutes: 65,
      calendarTitle: "Launch Roadmap",
      calendarHours: 2
    },
    {
      id: "mon_2",
      day: 0,
      title: "Approve today's school-demo permission form",
      sender: "Admin Desk \xB7 9:30 AM",
      tag: "Due Today",
      durationLabel: "30m",
      correctQuadrant: "do_now",
      whyCorrect: "Handled a real same-day deadline cleanly!",
      whyWrong: "This form is due today and blocks the whole demo\u2014it belongs in Do Now.",
      launchValue: 4,
      energyCost: 9,
      normalMinutes: 40,
      penaltyMinutes: 65
    },
    {
      id: "mon_3",
      day: 0,
      title: "Urgent typo on internal snack memo",
      sender: "Breakroom Thread \xB7 10:10 AM",
      tag: "Minor Ping",
      durationLabel: "35m trap",
      correctQuadrant: "delegate",
      whyCorrect: "Delegated! A teammate can fix a quick memo typo while you stay focused.",
      whyWrong: "Jumping on a minor memo typo interrupts your flow and eats clock time!",
      isTrivialPing: true,
      launchValue: 2,
      energyCost: 5,
      normalMinutes: 15,
      penaltyMinutes: 65
    },
    {
      id: "mon_4",
      day: 0,
      title: "Schedule 2hr prototype wireframe block",
      sender: "Design Plan \xB7 11:00 AM",
      tag: "Deep Work",
      durationLabel: "2hr block",
      correctQuadrant: "schedule",
      whyCorrect: "Awesome! Guarding prototype time pushes the Flagship Launch forward!",
      whyWrong: "Prototyping requires uninterrupted focus\u2014put it in Schedule Deep Work!",
      launchValue: 10,
      energyCost: 10,
      normalMinutes: 25,
      penaltyMinutes: 65,
      calendarTitle: "Prototype Design",
      calendarHours: 2
    },
    {
      id: "mon_5",
      day: 0,
      title: 'Join optional "New Mug Colors" poll chat',
      sender: "Lounge Channel \xB7 1:15 PM",
      tag: "Distraction",
      durationLabel: "40m trap",
      correctQuadrant: "decline",
      whyCorrect: "Protected your afternoon from a noisy chat thread!",
      whyWrong: 'That "quick" poll chat wasted an hour of your afternoon clock!',
      politeReply: '"Cute colors! Skipping this thread so I can wrap our launch plan."',
      isTrivialPing: true,
      launchValue: 2,
      energyCost: 4,
      normalMinutes: 12,
      penaltyMinutes: 70
    },
    // ================= TUESDAY (Day 1) — 5 cards =================
    {
      id: "tue_1",
      day: 1,
      title: "Build core interactive launch feature",
      sender: "Milestone Board \xB7 9:10 AM",
      tag: "Deep Work",
      durationLabel: "2hr block",
      correctQuadrant: "schedule",
      whyCorrect: "Deep focus locked in! Core feature progress jumped!",
      whyWrong: "Core building needs a protected calendar block\u2014Schedule Deep Work!",
      launchValue: 11,
      energyCost: 11,
      normalMinutes: 25,
      penaltyMinutes: 65,
      calendarTitle: "Core Feature Build",
      calendarHours: 2
    },
    {
      id: "tue_2",
      day: 1,
      title: "Delegate launch-day badge printing",
      sender: "Event Crew \xB7 9:45 AM",
      tag: "Logistics",
      durationLabel: "20m",
      correctQuadrant: "delegate",
      whyCorrect: "Great handoff! Event Crew is happy to handle badge printing.",
      whyWrong: "Badge printing is urgent logistics someone else can run\u2014Delegate it!",
      launchValue: 2,
      energyCost: 5,
      normalMinutes: 15,
      penaltyMinutes: 60
    },
    {
      id: "tue_3",
      day: 1,
      title: 'Reply to "quick" 45-min chat ping on fonts',
      sender: "Side Channel \xB7 11:20 AM",
      tag: "Noisy Ping",
      durationLabel: "45m trap",
      correctQuadrant: "decline",
      whyCorrect: 'Dodged a classic 45-minute "quick" ping trap!',
      whyWrong: 'Ouch! That "quick" chat stretched into a 75-minute distraction!',
      politeReply: `"Let's keep our current font for Friday's launch and revisit next month!"`,
      isTrivialPing: true,
      launchValue: 2,
      energyCost: 4,
      normalMinutes: 12,
      penaltyMinutes: 75
    },
    {
      id: "tue_4",
      day: 1,
      title: "Fix broken audio file before partner preview",
      sender: "QA Alert \xB7 1:05 PM",
      tag: "Urgent Fix",
      durationLabel: "35m",
      correctQuadrant: "do_now",
      whyCorrect: "Crisp save! Fixing a live preview blocker right away keeps trust high.",
      whyWrong: "The partner preview is today\u2014this urgent blocker needs Do Now!",
      launchValue: 5,
      energyCost: 10,
      normalMinutes: 45,
      penaltyMinutes: 65
    },
    {
      id: "tue_5",
      day: 1,
      title: "Write clear user onboarding guide",
      sender: "Docs Plan \xB7 2:10 PM",
      tag: "Deep Work",
      durationLabel: "1.5hr block",
      correctQuadrant: "schedule",
      whyCorrect: "Guarded writing time! Clear guides make launches shine.",
      whyWrong: "Good writing takes quiet focus\u2014slot it into Schedule Deep Work!",
      launchValue: 10,
      energyCost: 10,
      normalMinutes: 25,
      penaltyMinutes: 65,
      calendarTitle: "Onboarding Guide",
      calendarHours: 1.5
    },
    // ================= WEDNESDAY (Day 2 — Parkinson's Law) — 5 cards =================
    {
      id: "wed_1",
      day: 2,
      title: "Time-box 90m usability test & fixes",
      sender: "Research Plan \xB7 9:00 AM",
      tag: "Time-Boxed",
      durationLabel: "1.5hr block",
      correctQuadrant: "schedule",
      whyCorrect: "Beat Parkinson's Law! A crisp 90m time-box keeps testing sharp.",
      whyWrong: "Usability testing is high-impact Deep Work\u2014guard a time-boxed slot!",
      launchValue: 10,
      energyCost: 10,
      normalMinutes: 25,
      penaltyMinutes: 65,
      calendarTitle: "Usability Test",
      calendarHours: 1.5
    },
    {
      id: "wed_2",
      day: 2,
      title: 'Open-ended "brainstorm anything" 1hr call',
      sender: "No-Agenda Invite \xB7 10:15 AM",
      tag: "No Agenda",
      durationLabel: "60m trap",
      correctQuadrant: "decline",
      whyCorrect: "Parkinson's Law averted! No-agenda calls expand to eat whole afternoons.",
      whyWrong: "Without an agenda, that call stretched for over an hour and drained your energy!",
      politeReply: `"Happy to share ideas async once there's a 3-bullet agenda\u2014heads-down on launch!"`,
      isTrivialPing: true,
      launchValue: 2,
      energyCost: 4,
      normalMinutes: 12,
      penaltyMinutes: 75
    },
    {
      id: "wed_3",
      day: 2,
      title: "Book demo room projector & mic check",
      sender: "AV Support \xB7 11:30 AM",
      tag: "Logistics",
      durationLabel: "25m",
      correctQuadrant: "delegate",
      whyCorrect: "Delegated cleanly to AV Support\u2014saves your focus for core work!",
      whyWrong: "AV booking is urgent logistics that AV Support can handle\u2014Delegate it!",
      launchValue: 2,
      energyCost: 5,
      normalMinutes: 15,
      penaltyMinutes: 60
    },
    {
      id: "wed_4",
      day: 2,
      title: "Resolve data-save crash reported by testers",
      sender: "Bug Tracker \xB7 1:00 PM",
      tag: "Critical",
      durationLabel: "40m",
      correctQuadrant: "do_now",
      whyCorrect: "Critical crash squashed right away\u2014that is true Quadrant 1 work!",
      whyWrong: "A save crash is both Urgent and Important\u2014handle it in Do Now!",
      launchValue: 5,
      energyCost: 11,
      normalMinutes: 45,
      penaltyMinutes: 70
    },
    {
      id: "wed_5",
      day: 2,
      title: "Polish flagship launch slide deck (45m cap)",
      sender: "Presentation \xB7 2:20 PM",
      tag: "Deep Work",
      durationLabel: "1hr block",
      correctQuadrant: "schedule",
      whyCorrect: "Time-boxed deck polish on the calendar! No endless tweaking.",
      whyWrong: "Polishing the launch deck is Important\u2014give it a clean Schedule Deep Work slot!",
      launchValue: 9,
      energyCost: 9,
      normalMinutes: 25,
      penaltyMinutes: 65,
      calendarTitle: "Launch Deck Polish",
      calendarHours: 1
    },
    // ================= THURSDAY (Day 3 — Saying No Gracefully) — 5 cards =================
    {
      id: "thu_1",
      day: 3,
      title: "Politely decline optional cross-team coffee sync",
      sender: "Calendar Invite \xB7 9:15 AM",
      tag: "Optional",
      durationLabel: "45m trap",
      correctQuadrant: "decline",
      whyCorrect: 'Graceful "no" sent! Your teammates respect clear boundaries.',
      whyWrong: "Saying yes to optional syncs during launch week steals precious focus time!",
      politeReply: `"Thanks for inviting me! I'm guarding focus time for Friday's launch\u2014catch you next week!"`,
      isTrivialPing: true,
      launchValue: 2,
      energyCost: 4,
      normalMinutes: 12,
      penaltyMinutes: 75
    },
    {
      id: "thu_2",
      day: 3,
      title: "Run full end-to-end launch rehearsal",
      sender: "Launch Checklist \xB7 10:00 AM",
      tag: "Deep Work",
      durationLabel: "2hr block",
      correctQuadrant: "schedule",
      whyCorrect: "Rehearsal block locked in! Smooth rehearsals prevent Friday panic.",
      whyWrong: "A full rehearsal needs quiet, focused time\u2014Schedule Deep Work!",
      launchValue: 11,
      energyCost: 10,
      normalMinutes: 25,
      penaltyMinutes: 65,
      calendarTitle: "Launch Rehearsal",
      calendarHours: 2
    },
    {
      id: "thu_3",
      day: 3,
      title: "Send finalized schedule to student volunteers",
      sender: "Coordinator \xB7 11:30 AM",
      tag: "Routine",
      durationLabel: "20m",
      correctQuadrant: "delegate",
      whyCorrect: "Smooth delegation! The coordinator can share the finalized schedule.",
      whyWrong: "Sending out routine copies is a classic Delegate task!",
      launchValue: 2,
      energyCost: 5,
      normalMinutes: 15,
      penaltyMinutes: 60
    },
    {
      id: "thu_4",
      day: 3,
      title: 'Review surprise "nice-to-have" extra mascot idea',
      sender: "Idea Thread \xB7 1:10 PM",
      tag: "Scope Creep",
      durationLabel: "50m trap",
      correctQuadrant: "decline",
      whyCorrect: "Saved the launch from last-minute scope creep with a kind note!",
      whyWrong: "Chasing extra scope-creep ideas the day before launch drains your clock!",
      politeReply: `"Fun idea! Let's save it for Version 2 so Friday's launch ships smoothly on time."`,
      isTrivialPing: true,
      launchValue: 2,
      energyCost: 4,
      normalMinutes: 12,
      penaltyMinutes: 75
    },
    {
      id: "thu_5",
      day: 3,
      title: "Sign off on final safety & privacy checklist",
      sender: "School Review \xB7 2:15 PM",
      tag: "Due Today",
      durationLabel: "30m",
      correctQuadrant: "do_now",
      whyCorrect: "Cleared the official sign-off right on time!",
      whyWrong: "Launch cannot go live without this today\u2014it belongs in Do Now!",
      launchValue: 5,
      energyCost: 9,
      normalMinutes: 40,
      penaltyMinutes: 65
    },
    // ================= FRIDAY (Day 4 — Launch Day Sprint) — 5 cards =================
    {
      id: "fri_1",
      day: 4,
      title: "Final 90m polish & launch checklist lock",
      sender: "Launch Lead \xB7 9:05 AM",
      tag: "Deep Work",
      durationLabel: "1.5hr block",
      correctQuadrant: "schedule",
      whyCorrect: "Final deep-focus block secured! The Flagship Launch is almost ready!",
      whyWrong: "Give your final polish a protected Deep Work block on Friday's calendar!",
      launchValue: 11,
      energyCost: 10,
      normalMinutes: 25,
      penaltyMinutes: 65,
      calendarTitle: "Final Polish Lock",
      calendarHours: 1.5
    },
    {
      id: "fri_2",
      day: 4,
      title: "Patch last-minute mobile button overlap",
      sender: "Launch QA \xB7 10:20 AM",
      tag: "Urgent Fix",
      durationLabel: "35m",
      correctQuadrant: "do_now",
      whyCorrect: "Fixed cleanly before liftoff! Calm under pressure.",
      whyWrong: "A launch-day UI bug is Urgent + Important \u2014 Do Now!",
      launchValue: 5,
      energyCost: 10,
      normalMinutes: 45,
      penaltyMinutes: 65
    },
    {
      id: "fri_3",
      day: 4,
      title: "Set up welcome table & QR flyers",
      sender: "Launch Crew \xB7 11:30 AM",
      tag: "Logistics",
      durationLabel: "25m",
      correctQuadrant: "delegate",
      whyCorrect: "Launch Crew has the table covered while you steer liftoff!",
      whyWrong: "Table setup is urgent event logistics\u2014Delegate it to the crew!",
      launchValue: 2,
      energyCost: 5,
      normalMinutes: 15,
      penaltyMinutes: 60
    },
    {
      id: "fri_4",
      day: 4,
      title: `Answer "quick" chat about next quarter's logo`,
      sender: "Random Ping \xB7 12:45 PM",
      tag: "Noisy Ping",
      durationLabel: "45m trap",
      correctQuadrant: "decline",
      whyCorrect: "Not today! You protected Launch Day with a polite reply.",
      whyWrong: "Next quarter's logo is NOT for Launch Day\u2014that ping stole precious minutes!",
      politeReply: `"Shipping our flagship launch right now\u2014let's chat logo ideas Monday!"`,
      isTrivialPing: true,
      launchValue: 2,
      energyCost: 4,
      normalMinutes: 12,
      penaltyMinutes: 75
    },
    {
      id: "fri_5",
      day: 4,
      title: "Press the Flagship Launch publish & debrief",
      sender: "Mission Control \xB7 2:00 PM",
      tag: "Launch!",
      durationLabel: "30m",
      correctQuadrant: "do_now",
      whyCorrect: "LIFTOFF! You shipped the Flagship Launch calmly and on time!",
      whyWrong: "It is launch time! Publishing the Flagship Launch is Urgent + Important \u2014 Do Now!",
      launchValue: 6,
      energyCost: 8,
      normalMinutes: 35,
      penaltyMinutes: 60
    }
  ];

  // src/storage.ts
  var PROFILE_KEY = "deep_work_matrix_profile";
  var DEFAULT_PROFILE = {
    schemaVersion: 1,
    bestScore: 0,
    weeksShipped: 0,
    tutorialCompleted: false
  };
  async function loadProfile() {
    const raw = await loadState(PROFILE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_PROFILE };
    }
    return {
      schemaVersion: 1,
      bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
      weeksShipped: Number.isFinite(raw.weeksShipped) ? Number(raw.weeksShipped) : 0,
      tutorialCompleted: Boolean(raw.tutorialCompleted)
    };
  }
  async function saveProfile(profile) {
    await saveState(PROFILE_KEY, {
      schemaVersion: 1,
      bestScore: Math.max(0, Math.round(profile.bestScore)),
      weeksShipped: Math.max(0, Math.round(profile.weeksShipped)),
      tutorialCompleted: Boolean(profile.tutorialCompleted)
    });
  }

  // src/main.ts
  var MAX_CLOCK_MINUTES = 480;
  var MAX_ENERGY = 100;
  var MAX_COFFEE_CHARGES = 3;
  var COFFEE_REFILL = 28;
  var LAUNCH_TARGET = 100;
  function formatClock(minutesFromNine) {
    const clamped = Math.max(0, Math.min(600, Math.round(minutesFromNine)));
    const totalMinutes = 9 * 60 + clamped;
    const h24 = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const period = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 > 12 ? h24 - 12 : h24 === 0 ? 12 : h24;
    return `${h12}:${mins.toString().padStart(2, "0")} ${period}`;
  }
  var DeepWorkMatrixGame = class {
    fx;
    profile = { ...DEFAULT_PROFILE };
    // Core state
    screen = "title";
    paused = false;
    dayIndex = 0;
    // 0..4 (Mon..Fri)
    clockMinutes = 0;
    energy = MAX_ENERGY;
    launchProgress = 0;
    score = 0;
    coffeeCharges = 0;
    deepWorkTotal = 0;
    deepWorkTowardsCoffee = 0;
    politeDeclines = 0;
    correctSorts = 0;
    wrongSorts = 0;
    endReason = null;
    // Tutorial & concepts
    tutorialStep = 0;
    shownConcepts = /* @__PURE__ */ new Set();
    activeModalCallback = null;
    modalOpen = false;
    // Cards & calendar
    inboxCards = [];
    selectedCardId = null;
    sortedToday = {
      do_now: [],
      schedule: [],
      delegate: [],
      decline: []
    };
    calendarBlocks = [];
    // Pointer drag state
    draggingCardId = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    hoveredQuadrant = null;
    // Animation loop
    rafId = 0;
    lastTs = 0;
    // DOM refs
    hudBar = document.getElementById("hud-bar");
    plannerBoard = document.getElementById("planner-board");
    titleOverlay = document.getElementById("title-overlay");
    modalOverlay = document.getElementById("modal-overlay");
    tooltipEl = document.getElementById("tooltip-popover");
    dragGhost = document.getElementById("drag-ghost");
    hudDayPill = document.getElementById("hud-day-pill");
    hudDayTitle = document.getElementById("hud-day-title");
    hudScoreLabel = document.getElementById("hud-score-label");
    launchValue = document.getElementById("launch-value");
    launchFill = document.getElementById("launch-fill");
    energyValue = document.getElementById("energy-value");
    energyFill = document.getElementById("energy-fill");
    clockCard = document.getElementById("clock-card");
    clockValue = document.getElementById("clock-value");
    clockFill = document.getElementById("clock-fill");
    coffeeBtn = document.getElementById("coffee-btn");
    coffeeCount = document.getElementById("coffee-count");
    muteBtn = document.getElementById("mute-btn");
    guideBtn = document.getElementById("guide-btn");
    inboxCount = document.getElementById("inbox-count");
    controlHint = document.getElementById("control-hint");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepNum = document.getElementById("tut-step-num");
    tutLine = document.getElementById("tut-line");
    inboxList = document.getElementById("inbox-list");
    quadrantGrid = document.getElementById("quadrant-grid");
    calendarGrid = document.getElementById("calendar-grid");
    feedbackBox = document.getElementById("feedback-box");
    feedbackLabel = document.getElementById("feedback-label");
    feedbackText = document.getElementById("feedback-text");
    profileStats = document.getElementById("profile-stats");
    statBestScore = document.getElementById("stat-best-score");
    statWeeks = document.getElementById("stat-weeks");
    startBtn = document.getElementById("start-btn");
    skipTutBtn = document.getElementById("skip-tut-btn");
    modalAvatar = document.getElementById("modal-avatar");
    modalBadge = document.getElementById("modal-badge");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalTakeaway = document.getElementById("modal-takeaway");
    modalExample = document.getElementById("modal-example");
    modalStatsGrid = document.getElementById("modal-stats-grid");
    modalPrimaryBtn = document.getElementById("modal-primary-btn");
    modalSecondaryBtn = document.getElementById("modal-secondary-btn");
    constructor() {
      const bgCanvas = document.getElementById("bg-canvas");
      const fxCanvas = document.getElementById("fx-canvas");
      this.fx = new DeskCanvasFX(bgCanvas, fxCanvas);
      this.buildQuadrantSlots();
      this.bindEvents();
      this.updateDeviceHint();
      this.exposeWindowHandle();
      void this.hydrateProfile();
      this.lastTs = performance.now();
      this.loop(this.lastTs);
    }
    async hydrateProfile() {
      this.profile = await loadProfile();
      if (this.profile.bestScore > 0 || this.profile.weeksShipped > 0) {
        this.statBestScore.textContent = `Best Score: ${this.profile.bestScore}`;
        this.statWeeks.textContent = `Weeks Shipped: ${this.profile.weeksShipped}`;
        this.profileStats.classList.remove("hidden");
      }
      if (this.profile.tutorialCompleted) {
        this.startBtn.textContent = "Start New Week";
        this.skipTutBtn.textContent = "Replay Guided Dry Run";
      }
    }
    updateDeviceHint() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlHint.textContent = isCoarse ? "Drag a card or tap a card, then tap a quadrant" : "Drag a card or click a quadrant (Keys 1\u20134)";
    }
    buildQuadrantSlots() {
      this.quadrantGrid.innerHTML = "";
      for (const q of QUADRANT_LIST) {
        const slot = document.createElement("div");
        slot.className = "quadrant-slot";
        slot.dataset.quadrant = q.id;
        slot.style.setProperty("--q-accent", q.accent);
        slot.style.setProperty("--q-bg", q.bg);
        slot.style.setProperty("--q-border", q.border);
        slot.setAttribute("role", "button");
        slot.setAttribute("tabindex", "0");
        slot.setAttribute("aria-label", `${q.title}: ${q.badge}`);
        slot.innerHTML = `
        <div class="q-header">
          <div class="q-title-wrap">
            <span class="q-badge">${q.badge}</span>
            <div class="q-title">${q.title}</div>
          </div>
          <div class="q-controls">
            <span class="q-key">${q.shortcut}</span>
            <button type="button" class="tip-btn" data-quadrant-tip="${q.id}" aria-label="${q.title} info">?</button>
          </div>
        </div>
        <div class="q-desc">${q.shortDesc}</div>
        <div class="q-chips" id="chips-${q.id}"></div>
      `;
        slot.addEventListener("click", (e) => {
          const target = e.target;
          if (target.closest(".tip-btn")) return;
          if (this.modalOpen || this.screen !== "playing" && this.screen !== "tutorial") return;
          if (this.selectedCardId) {
            const rect = slot.getBoundingClientRect();
            this.sortCard(this.selectedCardId, q.id, rect.left + rect.width * 0.5, rect.top + rect.height * 0.45);
          }
        });
        this.quadrantGrid.appendChild(slot);
      }
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.fx.resize();
        this.updateDeviceHint();
        this.hideTooltip();
      });
      this.startBtn.addEventListener("click", () => {
        void sound.initAndUnlock();
        sound.play("ui_click");
        const skip = this.profile.tutorialCompleted;
        this.startWeek(skip);
      });
      this.skipTutBtn.addEventListener("click", () => {
        void sound.initAndUnlock();
        sound.play("ui_click");
        const skip = !this.profile.tutorialCompleted;
        this.startWeek(skip);
      });
      this.coffeeBtn.addEventListener("click", () => {
        void sound.initAndUnlock();
        this.useCoffeeBreak();
      });
      this.muteBtn.addEventListener("click", () => {
        void sound.initAndUnlock();
        const muted = sound.toggleMute();
        this.updateMuteIcon(muted);
        if (!muted) sound.play("ui_click");
        this.syncPublicState();
      });
      this.guideBtn.addEventListener("click", () => {
        void sound.initAndUnlock();
        sound.play("ui_click");
        this.showConceptModal({
          id: "quick_guide",
          badge: "Planner Quick Guide",
          title: "How to Master the Matrix",
          body: 'Drag or tap each inbox card into the right Eisenhower Quadrant. Guarding "Schedule Deep Work" blocks fills your Flagship Launch Meter and earns Calm Coffee Breaks (+28 Energy)!',
          takeAway: 'Watch out for noisy "quick" pings \u2014 putting them in Do Now or Schedule wastes your Office Clock!',
          example: "Shortcuts: Keys 1\u20134 sort the selected card \xB7 Press C for a Calm Coffee Break \xB7 Press M to mute.",
          buttonLabel: "Back to Planner"
        });
      });
      this.modalPrimaryBtn.addEventListener("click", () => {
        void sound.initAndUnlock();
        sound.play("ui_click");
        this.dismissModal();
      });
      window.addEventListener("keydown", (e) => {
        if (this.modalOpen) {
          if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
            e.preventDefault();
            sound.play("ui_click");
            this.dismissModal();
          }
          return;
        }
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            void sound.initAndUnlock();
            sound.play("ui_click");
            this.startWeek(this.profile.tutorialCompleted);
          }
          return;
        }
        if (e.key === "m" || e.key === "M") {
          const muted = sound.toggleMute();
          this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
          this.syncPublicState();
          return;
        }
        if (this.screen !== "playing" && this.screen !== "tutorial") return;
        const keyMap = {
          "1": "do_now",
          "2": "schedule",
          "3": "delegate",
          "4": "decline"
        };
        if (keyMap[e.key] && this.selectedCardId) {
          e.preventDefault();
          const qId = keyMap[e.key];
          const slot = this.quadrantGrid.querySelector(`[data-quadrant="${qId}"]`);
          const rect = slot?.getBoundingClientRect();
          this.sortCard(
            this.selectedCardId,
            qId,
            rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5,
            rect ? rect.top + rect.height * 0.45 : window.innerHeight * 0.5
          );
        } else if (e.key === "c" || e.key === "C") {
          e.preventDefault();
          this.useCoffeeBreak();
        }
      });
      window.addEventListener("pointermove", (e) => this.onPointerMove(e));
      window.addEventListener("pointerup", (e) => this.onPointerUp(e));
      window.addEventListener("pointercancel", () => this.cancelDrag());
      document.addEventListener("pointerover", (e) => {
        const target = e.target;
        const tipTrigger = target.closest("[data-tooltip-key], [data-quadrant-tip]");
        if (!tipTrigger) return;
        if (e.pointerType === "touch") return;
        this.showTooltipFor(tipTrigger);
      });
      document.addEventListener("pointerout", (e) => {
        const target = e.target;
        if (target.closest("[data-tooltip-key], [data-quadrant-tip]")) {
          this.hideTooltip();
        }
      });
      document.addEventListener("click", (e) => {
        const target = e.target;
        const btn = target.closest(".tip-btn");
        if (btn) {
          e.stopPropagation();
          sound.play("ui_click");
          this.showTooltipFor(btn);
        } else {
          this.hideTooltip();
        }
      });
    }
    showTooltipFor(el) {
      const meterKey = el.dataset.tooltipKey;
      const quadKey = el.dataset.quadrantTip;
      const text = meterKey ? METER_TOOLTIPS[meterKey] : quadKey ? QUADRANT_BY_ID[quadKey].tooltip : "";
      if (!text) return;
      this.tooltipEl.textContent = text;
      this.tooltipEl.classList.remove("hidden");
      const rect = el.getBoundingClientRect();
      const tipRect = this.tooltipEl.getBoundingClientRect();
      let left = rect.left + rect.width * 0.5 - tipRect.width * 0.5;
      let top = rect.bottom + 10;
      if (left < 12) left = 12;
      if (left + tipRect.width > window.innerWidth - 12) {
        left = window.innerWidth - tipRect.width - 12;
      }
      if (top + tipRect.height > window.innerHeight - 12) {
        top = rect.top - tipRect.height - 10;
      }
      this.tooltipEl.style.left = `${Math.round(left)}px`;
      this.tooltipEl.style.top = `${Math.round(Math.max(12, top))}px`;
    }
    hideTooltip() {
      this.tooltipEl.classList.add("hidden");
    }
    // ================= GAME FLOW =================
    startWeek(skipTutorial = false) {
      this.titleOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.plannerBoard.classList.remove("hidden");
      this.score = 0;
      this.dayIndex = 0;
      this.clockMinutes = 0;
      this.energy = MAX_ENERGY;
      this.launchProgress = 0;
      this.coffeeCharges = 0;
      this.deepWorkTotal = 0;
      this.deepWorkTowardsCoffee = 0;
      this.politeDeclines = 0;
      this.correctSorts = 0;
      this.wrongSorts = 0;
      this.endReason = null;
      this.calendarBlocks = [];
      this.shownConcepts.clear();
      if (skipTutorial) {
        this.startDay(0, true);
      } else {
        this.startTutorial();
      }
    }
    startTutorial() {
      this.screen = "tutorial";
      this.tutorialStep = 0;
      this.clockMinutes = 0;
      this.energy = MAX_ENERGY;
      this.launchProgress = 0;
      this.clearSortedToday();
      this.inboxCards = [...TUTORIAL_CARDS];
      this.selectedCardId = this.inboxCards[0]?.id ?? null;
      this.setFeedback(
        "Coach Maya",
        "Try sorting these 4 warm-up emails! Follow the glowing quadrant highlight.",
        "neutral"
      );
      this.renderAll();
    }
    startDay(dayIdx, showConcept = true) {
      this.screen = "playing";
      this.dayIndex = dayIdx;
      this.clockMinutes = 0;
      this.clearSortedToday();
      this.inboxCards = WEEK_CARDS.filter((c) => c.day === dayIdx);
      this.selectedCardId = this.inboxCards[0]?.id ?? null;
      this.setFeedback(
        "Coach Maya",
        `${DAY_FULL_NAMES[dayIdx]}: ${DAY_THEMES[dayIdx]}. Guard your Deep Work blocks!`,
        "neutral"
      );
      this.renderAll();
      if (showConcept) {
        const conceptKeys = [
          "eisenhower_matrix",
          "deep_work_blocks",
          "parkinsons_law",
          "saying_no",
          "launch_sprint"
        ];
        const key = conceptKeys[dayIdx];
        if (key && !this.shownConcepts.has(key)) {
          this.shownConcepts.add(key);
          this.showConceptModal(CONCEPTS[key]);
        }
      }
    }
    retryCurrentDay() {
      this.energy = Math.max(60, this.energy + 35);
      this.clockMinutes = 0;
      const removedBlocks = this.calendarBlocks.filter((b) => b.dayIndex === this.dayIndex);
      this.calendarBlocks = this.calendarBlocks.filter((b) => b.dayIndex !== this.dayIndex);
      this.launchProgress = Math.max(0, this.launchProgress - removedBlocks.length * 10);
      this.endReason = null;
      this.startDay(this.dayIndex, false);
    }
    clearSortedToday() {
      this.sortedToday = {
        do_now: [],
        schedule: [],
        delegate: [],
        decline: []
      };
    }
    // ================= CARD TRIAGE LOGIC =================
    sortCard(cardId, quadrant, fxX = window.innerWidth * 0.5, fxY = window.innerHeight * 0.45) {
      if (this.screen !== "playing" && this.screen !== "tutorial") return false;
      const idx = this.inboxCards.findIndex((c) => c.id === cardId);
      if (idx === -1) return false;
      const card = this.inboxCards[idx];
      if (this.screen === "tutorial") {
        const step = TUTORIAL_STEPS[this.tutorialStep];
        if (step && (card.id !== step.cardId || quadrant !== step.targetQuadrant)) {
          sound.play("wrong_buzz");
          this.shakeQuadrant(quadrant);
          this.setFeedback("Coach Maya", card.whyWrong, "warn");
          this.fx.spawnFloatingBadge(fxX, fxY, "Try the glowing box!", "#C95A5A", "#FFF1F0");
          return false;
        }
        sound.play(quadrant === "schedule" ? "deep_work_chime" : "correct_chime");
        this.inboxCards.splice(idx, 1);
        this.sortedToday[quadrant].push(card);
        this.fx.spawnConfetti(fxX, fxY, 18);
        this.fx.spawnFloatingBadge(fxX, fxY, "Great Sort!", "#3C8E68", "#EEF8F2");
        this.setFeedback("Coach Maya", card.whyCorrect, "good");
        this.tutorialStep += 1;
        this.selectedCardId = this.inboxCards[0]?.id ?? null;
        this.renderAll();
        if (this.tutorialStep >= TUTORIAL_STEPS.length) {
          this.profile.tutorialCompleted = true;
          void saveProfile(this.profile);
          sound.play("day_complete");
          this.showConceptModal(
            {
              id: "dry_run_complete",
              badge: "Dry Run Complete \u{1F389}",
              title: "You\u2019re Ready for Monday!",
              body: "Awesome job! You just sorted your first email batch using the Eisenhower Matrix. Now let\u2019s tackle Monday through Friday and reach 100% on the Flagship Launch Meter!",
              takeAway: 'Remember: Guard "Schedule Deep Work" blocks to fill the Launch Meter and unlock Calm Coffee Breaks!',
              buttonLabel: "Begin Monday!"
            },
            () => this.startDay(0, true)
          );
        }
        return true;
      }
      const isCorrect = card.correctQuadrant === quadrant;
      this.inboxCards.splice(idx, 1);
      this.sortedToday[quadrant].push(card);
      this.selectedCardId = this.inboxCards[0]?.id ?? null;
      if (isCorrect) {
        this.correctSorts += 1;
        this.clockMinutes += card.normalMinutes;
        this.energy = Math.max(0, this.energy - card.energyCost);
        this.score += quadrant === "schedule" ? 150 : 100;
        if (card.launchValue > 0) {
          this.launchProgress = Math.min(LAUNCH_TARGET, this.launchProgress + card.launchValue);
        }
        if (quadrant === "schedule") {
          sound.play("deep_work_chime");
          this.deepWorkTotal += 1;
          this.deepWorkTowardsCoffee += 1;
          this.calendarBlocks.push({
            id: `blk_${card.id}_${Date.now()}`,
            dayIndex: this.dayIndex,
            title: card.calendarTitle ?? card.title,
            hours: card.calendarHours ?? 1.5,
            cardId: card.id
          });
          this.fx.spawnConfetti(fxX, fxY, 24);
          this.fx.spawnFloatingBadge(fxX, fxY, `+${card.launchValue}% Launch!`, "#357E5C", "#EEF8F2");
          if (this.deepWorkTowardsCoffee >= 2) {
            this.deepWorkTowardsCoffee = 0;
            if (this.coffeeCharges < MAX_COFFEE_CHARGES) {
              this.coffeeCharges += 1;
              const cRect = this.coffeeBtn.getBoundingClientRect();
              this.fx.spawnSteam(cRect.left + cRect.width * 0.5, cRect.top, 12);
              if (!this.shownConcepts.has("coffee_break")) {
                this.shownConcepts.add("coffee_break");
                this.showConceptModal(CONCEPTS.coffee_break);
              }
            }
          }
        } else {
          sound.play("correct_chime");
          if (quadrant === "decline") {
            this.politeDeclines += 1;
          }
          this.fx.spawnFloatingBadge(
            fxX,
            fxY,
            quadrant === "decline" ? "Time Saved! \u2728" : `+${card.launchValue}% Launch`,
            QUADRANT_BY_ID[quadrant].accent,
            QUADRANT_BY_ID[quadrant].bg
          );
        }
        const praise = card.politeReply ? `${card.whyCorrect} Reply sent: ${card.politeReply}` : card.whyCorrect;
        this.setFeedback("Coach Maya", praise, "good");
      } else {
        this.wrongSorts += 1;
        sound.play("wrong_buzz");
        this.shakeQuadrant(quadrant);
        const wastedOnNoise = card.isTrivialPing && (quadrant === "do_now" || quadrant === "schedule");
        const clockJump = wastedOnNoise ? card.penaltyMinutes : Math.round(card.penaltyMinutes * 0.78);
        const extraEnergyDrain = wastedOnNoise ? 18 : 13;
        this.clockMinutes += clockJump;
        this.energy = Math.max(0, this.energy - extraEnergyDrain);
        this.score = Math.max(0, this.score - 25);
        this.fx.spawnFloatingBadge(
          fxX,
          fxY,
          `+${clockJump}m Clock \xB7 -${extraEnergyDrain} Energy`,
          "#C95252",
          "#FFF1F0"
        );
        this.setFeedback("Coach Maya", card.whyWrong, "warn");
      }
      this.renderAll();
      this.checkRoundTransitions();
      return isCorrect;
    }
    useCoffeeBreak() {
      if (this.coffeeCharges <= 0 || this.energy >= MAX_ENERGY) return false;
      if (this.screen !== "playing") return false;
      this.coffeeCharges -= 1;
      const before = this.energy;
      this.energy = Math.min(MAX_ENERGY, this.energy + COFFEE_REFILL);
      const gained = this.energy - before;
      this.score += 30;
      sound.play("coffee_sip");
      const rect = this.coffeeBtn.getBoundingClientRect();
      this.fx.spawnSteam(rect.left + rect.width * 0.5, rect.top + 8, 16);
      this.fx.spawnFloatingBadge(
        rect.left + rect.width * 0.5,
        rect.bottom + 24,
        `+${gained} Energy \u2615`,
        "#9B6321",
        "#FFF6E8"
      );
      this.setFeedback(
        "Calm Coffee Break \u2615",
        `Deep breath! Restored +${gained} Energy so you stay calm and focused.`,
        "good"
      );
      this.renderAll();
      return true;
    }
    checkRoundTransitions() {
      if (this.energy <= 0) {
        this.triggerGameOver("burnout");
        return;
      }
      if (this.clockMinutes > MAX_CLOCK_MINUTES && this.inboxCards.length > 0) {
        this.triggerGameOver("deadline");
        return;
      }
      if (this.inboxCards.length === 0) {
        if (this.dayIndex < 4) {
          this.screen = "day_summary";
          sound.play("day_complete");
          const nextDay = this.dayIndex + 1;
          const blocksToday = this.calendarBlocks.filter((b) => b.dayIndex === this.dayIndex).length;
          const energyBefore = this.energy;
          this.energy = Math.min(MAX_ENERGY, this.energy + 15);
          const rested = this.energy - energyBefore;
          this.renderAll();
          this.showConceptModal(
            {
              id: `day_done_${this.dayIndex}`,
              badge: `${DAY_FULL_NAMES[this.dayIndex]} Complete \u2728`,
              title: `Great Work on ${DAY_FULL_NAMES[this.dayIndex]}!`,
              body: `You wrapped up at ${formatClock(this.clockMinutes)} with ${blocksToday} Deep Work block${blocksToday === 1 ? "" : "s"} guarded on your calendar. Flagship Launch is now at ${this.launchProgress}%!`,
              takeAway: `Good night's rest restored +${rested} Energy. Ready for ${DAY_FULL_NAMES[nextDay]}?`,
              buttonLabel: `Start ${DAY_FULL_NAMES[nextDay]}`
            },
            () => this.startDay(nextDay, true)
          );
        } else {
          if (this.launchProgress >= 85) {
            this.launchProgress = 100;
            this.triggerGameOver("launched");
          } else {
            this.triggerGameOver("incomplete");
          }
        }
      }
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.endReason = reason;
      this.renderAll();
      const isWin = reason === "launched";
      if (isWin) {
        sound.play("launch_fanfare");
        this.fx.spawnConfetti(window.innerWidth * 0.3, window.innerHeight * 0.35, 36);
        this.fx.spawnConfetti(window.innerWidth * 0.7, window.innerHeight * 0.35, 36);
        this.score += this.energy * 3 + this.deepWorkTotal * 40;
        this.profile.weeksShipped += 1;
      } else {
        sound.play("wrong_buzz");
      }
      if (this.score > this.profile.bestScore) {
        this.profile.bestScore = this.score;
      }
      void saveProfile(this.profile);
      const modalMap = {
        launched: {
          badge: "Flagship Launch Shipped! \u{1F680}",
          title: "Calm, Focused & On Time!",
          body: "You protected your Monday\u2013Friday Deep Work calendar, dodged noisy time traps, and shipped the Flagship Launch before 5:00 PM without burning out!",
          takeAway: "Real-world skill unlocked: Guarding Quadrant 2 Deep Work is the secret to finishing big projects calmly."
        },
        burnout: {
          badge: "Energy Depleted \xB7 Friendly Debrief",
          title: "Whoa \u2014 Burnout Alert!",
          body: "Your Energy Bar ran dry! Chasing noisy pings drains energy fast. Try delegating logistics, politely declining distractions, and clicking your Calm Coffee Breaks!",
          takeAway: "Tip: Every 2 Deep Work blocks you guard unlocks a Calm Coffee Break (+28 Energy)."
        },
        deadline: {
          badge: "5:00 PM Passed \xB7 Friendly Debrief",
          title: "The Office Clock Ran Out!",
          body: `It hit 5:00 PM with urgent work still in your inbox. Trivial "quick" chats and misplaced tasks jump the clock forward fast\u2014just like Parkinson's Law warns!`,
          takeAway: "Tip: Put noisy chats in Politely Decline and logistics in Delegate to save hours each day."
        },
        incomplete: {
          badge: "Friday Wrapped \xB7 Almost There!",
          title: "Launch Needed More Deep Work",
          body: `You made it to Friday, but your Flagship Launch Meter reached ${this.launchProgress}%. Try guarding more Schedule Deep Work blocks earlier in the week!`,
          takeAway: "Tip: High-impact planning, building, and rehearsal tasks belong in Schedule Deep Work."
        }
      };
      const copy = modalMap[reason];
      this.modalAvatar.src = isWin ? "assets/sprites/rocket_badge.png" : "assets/sprites/mentor_portrait.png";
      this.modalBadge.textContent = copy.badge;
      this.modalTitle.textContent = copy.title;
      this.modalBody.textContent = copy.body;
      this.modalTakeaway.textContent = copy.takeAway;
      this.modalExample.classList.add("hidden");
      this.modalStatsGrid.innerHTML = `
      <div class="stat-tile"><div class="stat-tile-val">${this.score}</div><div class="stat-tile-lbl">Focus Score</div></div>
      <div class="stat-tile"><div class="stat-tile-val">${this.launchProgress}%</div><div class="stat-tile-lbl">Launch Meter</div></div>
      <div class="stat-tile"><div class="stat-tile-val">${this.deepWorkTotal}</div><div class="stat-tile-lbl">Deep Work Blocks</div></div>
      <div class="stat-tile"><div class="stat-tile-val">${this.politeDeclines}</div><div class="stat-tile-lbl">Polite Declines</div></div>
    `;
      this.modalStatsGrid.classList.remove("hidden");
      this.modalPrimaryBtn.textContent = isWin ? "Play Another Week" : `Retry ${DAY_FULL_NAMES[this.dayIndex]}`;
      this.activeModalCallback = isWin ? () => this.startWeek(true) : () => this.retryCurrentDay();
      if (!isWin) {
        this.modalSecondaryBtn.textContent = "Restart Monday";
        this.modalSecondaryBtn.classList.remove("hidden");
        this.modalSecondaryBtn.onclick = () => {
          sound.play("ui_click");
          this.modalOpen = false;
          this.modalOverlay.classList.add("hidden");
          this.startWeek(true);
        };
      } else {
        this.modalSecondaryBtn.classList.add("hidden");
      }
      this.modalOpen = true;
      this.modalOverlay.classList.remove("hidden");
      this.syncPublicState();
    }
    showConceptModal(modal, onClose) {
      this.modalAvatar.src = modal.id === "coffee_break" ? "assets/sprites/coffee_mug.png" : modal.id === "launch_sprint" ? "assets/sprites/rocket_badge.png" : "assets/sprites/mentor_portrait.png";
      this.modalBadge.textContent = modal.badge;
      this.modalTitle.textContent = modal.title;
      this.modalBody.textContent = modal.body;
      this.modalTakeaway.textContent = modal.takeAway;
      if (modal.example) {
        this.modalExample.textContent = modal.example;
        this.modalExample.classList.remove("hidden");
      } else {
        this.modalExample.classList.add("hidden");
      }
      this.modalStatsGrid.classList.add("hidden");
      this.modalSecondaryBtn.classList.add("hidden");
      this.modalPrimaryBtn.textContent = modal.buttonLabel;
      this.activeModalCallback = onClose ?? null;
      this.modalOpen = true;
      this.modalOverlay.classList.remove("hidden");
    }
    dismissModal() {
      if (!this.modalOpen) return;
      this.modalOpen = false;
      this.modalOverlay.classList.add("hidden");
      const cb = this.activeModalCallback;
      this.activeModalCallback = null;
      if (cb) cb();
      this.syncPublicState();
    }
    // ================= POINTER DRAG & DROP =================
    startCardPointerDown(e, card, cardEl) {
      if (this.modalOpen || this.screen !== "playing" && this.screen !== "tutorial") return;
      void sound.initAndUnlock();
      this.selectedCardId = card.id;
      this.draggingCardId = card.id;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragMoved = false;
      cardEl.classList.add("selected");
      this.renderInboxSelectionOnly();
    }
    onPointerMove(e) {
      if (!this.draggingCardId) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
        sound.play("card_pickup");
        const card = this.inboxCards.find((c) => c.id === this.draggingCardId);
        if (card) {
          this.dragGhost.innerHTML = `
          <div class="task-meta-row">
            <span class="task-tag">${card.tag}</span>
            <span class="task-duration">${card.durationLabel}</span>
          </div>
          <div class="task-title">${card.title}</div>
          <div class="task-sender">${card.sender}</div>
        `;
          this.dragGhost.classList.remove("hidden");
        }
        const el = this.inboxList.querySelector(`[data-card-id="${this.draggingCardId}"]`);
        el?.classList.add("dragging");
      }
      if (this.dragMoved) {
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
        this.updateHoveredQuadrant(e.clientX, e.clientY);
      }
    }
    onPointerUp(e) {
      if (!this.draggingCardId) return;
      const cardId = this.draggingCardId;
      const wasDrag = this.dragMoved;
      const targetQ = this.hoveredQuadrant;
      this.cancelDrag();
      if (wasDrag && targetQ) {
        sound.play("card_drop");
        this.sortCard(cardId, targetQ, e.clientX, e.clientY);
      }
    }
    cancelDrag() {
      if (this.draggingCardId) {
        const el = this.inboxList.querySelector(`[data-card-id="${this.draggingCardId}"]`);
        el?.classList.remove("dragging");
      }
      this.draggingCardId = null;
      this.dragMoved = false;
      this.dragGhost.classList.add("hidden");
      this.setHoveredQuadrant(null);
    }
    updateHoveredQuadrant(x, y) {
      let found = null;
      const slots = this.quadrantGrid.querySelectorAll(".quadrant-slot");
      slots.forEach((slot) => {
        const r = slot.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
          found = slot.dataset.quadrant;
        }
      });
      this.setHoveredQuadrant(found);
    }
    setHoveredQuadrant(qId) {
      if (this.hoveredQuadrant === qId) return;
      this.hoveredQuadrant = qId;
      const slots = this.quadrantGrid.querySelectorAll(".quadrant-slot");
      slots.forEach((slot) => {
        const id = slot.dataset.quadrant;
        slot.classList.toggle("drop-hover", id === qId);
      });
    }
    shakeQuadrant(qId) {
      const slot = this.quadrantGrid.querySelector(`[data-quadrant="${qId}"]`);
      if (!slot) return;
      slot.classList.remove("shake");
      void slot.offsetWidth;
      slot.classList.add("shake");
    }
    setFeedback(label, text, mood) {
      this.feedbackLabel.textContent = label;
      this.feedbackText.textContent = text;
      this.feedbackBox.classList.remove("good", "warn");
      if (mood !== "neutral") this.feedbackBox.classList.add(mood);
    }
    // ================= RENDERING =================
    renderAll() {
      this.renderHud();
      this.renderInbox();
      this.renderQuadrants();
      this.renderCalendar();
      this.syncPublicState();
    }
    renderHud() {
      if (this.screen === "tutorial") {
        this.hudDayPill.textContent = "DRY RUN";
        this.hudDayPill.classList.add("is-tutorial");
        this.hudDayTitle.textContent = "Guided Tutorial \xB7 First Email Batch";
      } else {
        this.hudDayPill.textContent = DAY_NAMES[this.dayIndex].toUpperCase();
        this.hudDayPill.classList.remove("is-tutorial");
        this.hudDayTitle.textContent = DAY_THEMES[this.dayIndex];
      }
      this.hudScoreLabel.textContent = `Focus Score: ${this.score}`;
      this.launchValue.textContent = `${this.launchProgress}%`;
      this.launchFill.style.width = `${Math.min(100, this.launchProgress)}%`;
      this.energyValue.textContent = `${this.energy}`;
      this.energyFill.style.width = `${Math.max(0, Math.min(100, this.energy))}%`;
      this.energyFill.classList.toggle("low", this.energy <= 35);
      this.clockValue.textContent = formatClock(this.clockMinutes);
      const clockPct = Math.min(100, this.clockMinutes / MAX_CLOCK_MINUTES * 100);
      this.clockFill.style.width = `${clockPct}%`;
      this.clockCard.classList.toggle("clock-warn", this.clockMinutes >= 360);
      this.coffeeCount.textContent = `${this.coffeeCharges}`;
      const canDrink = this.coffeeCharges > 0 && this.energy < MAX_ENERGY && this.screen === "playing";
      this.coffeeBtn.disabled = !canDrink;
      this.coffeeBtn.classList.toggle("ready", canDrink);
    }
    renderInboxSelectionOnly() {
      const cards = this.inboxList.querySelectorAll(".task-card");
      cards.forEach((el) => {
        const id = el.dataset.cardId;
        el.classList.toggle("selected", id === this.selectedCardId);
      });
    }
    renderInbox() {
      this.inboxCount.textContent = `${this.inboxCards.length} left`;
      if (this.screen === "tutorial" && this.tutorialStep < TUTORIAL_STEPS.length) {
        this.tutorialBanner.classList.remove("hidden");
        this.tutStepNum.textContent = `${this.tutorialStep + 1}/${TUTORIAL_STEPS.length}`;
        this.tutLine.textContent = TUTORIAL_STEPS[this.tutorialStep].mentorLine;
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      this.inboxList.innerHTML = "";
      if (this.inboxCards.length === 0) {
        const empty = document.createElement("div");
        empty.className = "inbox-empty";
        empty.textContent = "Inbox Zero! All tasks triaged.";
        this.inboxList.appendChild(empty);
        return;
      }
      for (const card of this.inboxCards) {
        const el = document.createElement("div");
        el.className = `task-card${card.id === this.selectedCardId ? " selected" : ""}`;
        el.dataset.cardId = card.id;
        el.innerHTML = `
        <div class="task-meta-row">
          <span class="task-tag">${card.tag}</span>
          <span class="task-duration">${card.durationLabel}</span>
        </div>
        <div class="task-title">${card.title}</div>
        <div class="task-sender">${card.sender}</div>
      `;
        el.addEventListener("pointerdown", (e) => this.startCardPointerDown(e, card, el));
        this.inboxList.appendChild(el);
      }
    }
    renderQuadrants() {
      const targetQ = this.screen === "tutorial" && this.tutorialStep < TUTORIAL_STEPS.length ? TUTORIAL_STEPS[this.tutorialStep].targetQuadrant : null;
      for (const q of QUADRANT_LIST) {
        const slot = this.quadrantGrid.querySelector(`[data-quadrant="${q.id}"]`);
        slot?.classList.toggle("tutorial-target", targetQ === q.id);
        const chipWrap = document.getElementById(`chips-${q.id}`);
        if (!chipWrap) continue;
        chipWrap.innerHTML = "";
        for (const item of this.sortedToday[q.id]) {
          const chip = document.createElement("div");
          chip.className = "q-chip";
          chip.textContent = item.title;
          chipWrap.appendChild(chip);
        }
      }
    }
    updateMuteIcon(muted) {
      const onIcon = document.getElementById("mute-icon-on");
      const offIcon = document.getElementById("mute-icon-off");
      onIcon?.classList.toggle("hidden", muted);
      offIcon?.classList.toggle("hidden", !muted);
    }
    renderCalendar() {
      this.calendarGrid.innerHTML = "";
      for (let d = 0; d < 5; d++) {
        const col = document.createElement("div");
        col.className = `cal-day-col${this.screen !== "tutorial" && d === this.dayIndex ? " active-day" : this.screen !== "tutorial" && d < this.dayIndex ? " done-day" : ""}`;
        const head = document.createElement("div");
        head.className = "cal-day-head";
        head.textContent = DAY_NAMES[d];
        col.appendChild(head);
        const wrap = document.createElement("div");
        wrap.className = "cal-blocks-wrap";
        const blocks = this.calendarBlocks.filter((b) => b.dayIndex === d);
        if (blocks.length === 0) {
          const empty = document.createElement("span");
          empty.className = "cal-empty-slot";
          empty.textContent = d === this.dayIndex && this.screen === "playing" ? "Open focus slot" : "\u2014";
          wrap.appendChild(empty);
        } else {
          for (const blk of blocks) {
            const bEl = document.createElement("div");
            bEl.className = "cal-block";
            bEl.innerHTML = `${blk.title}<span class="cal-block-hrs">${blk.hours}h</span>`;
            wrap.appendChild(bEl);
          }
        }
        col.appendChild(wrap);
        this.calendarGrid.appendChild(col);
      }
    }
    // ================= LOOP & PUBLIC HANDLE =================
    loop = (ts) => {
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      if (!this.paused) {
        this.fx.update(dt);
        this.fx.render();
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    buildPublicState() {
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.max(0, Math.ceil(this.energy / 25)),
        dayIndex: this.dayIndex,
        dayName: this.screen === "tutorial" ? "Dry Run" : DAY_FULL_NAMES[this.dayIndex],
        clockMinutes: this.clockMinutes,
        energy: this.energy,
        launchProgress: this.launchProgress,
        coffeeCharges: this.coffeeCharges,
        deepWorkCount: this.deepWorkTotal,
        remainingCards: this.inboxCards.length,
        tutorialStep: this.tutorialStep,
        muted: sound.isMuted(),
        endReason: this.endReason,
        player: {
          selectedCardId: this.selectedCardId,
          energy: this.energy,
          coffeeCharges: this.coffeeCharges
        }
      };
    }
    syncPublicState() {
      if (window.game) {
        window.game.state = this.buildPublicState();
      }
    }
    exposeWindowHandle() {
      window.game = {
        state: this.buildPublicState(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.fx.update(stepDt);
          }
          this.fx.render();
          this.syncPublicState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startWeek: (skipTutorial = false) => this.startWeek(skipTutorial),
        sortCard: (cardId, quadrant) => this.sortCard(cardId, quadrant),
        useCoffeeBreak: () => this.useCoffeeBreak(),
        dismissModal: () => this.dismissModal()
      };
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    void document.fonts?.ready.finally(() => {
      new DeepWorkMatrixGame();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FudmFzRngudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NhcmRfcGlja3VwJ1xuICB8ICdjYXJkX2Ryb3AnXG4gIHwgJ2NvcnJlY3RfY2hpbWUnXG4gIHwgJ2RlZXBfd29ya19jaGltZSdcbiAgfCAnd3JvbmdfYnV6eidcbiAgfCAnY29mZmVlX3NpcCdcbiAgfCAnZGF5X2NvbXBsZXRlJ1xuICB8ICdsYXVuY2hfZmFuZmFyZSdcbiAgfCAndWlfY2xpY2snO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbV9sb2ZpOiAnYXNzZXRzL2F1ZGlvL2JnbV9sb2ZpLm1wMycsXG4gIGNhcmRfcGlja3VwOiAnYXNzZXRzL2F1ZGlvL2NhcmRfcGlja3VwLndhdicsXG4gIGNhcmRfZHJvcDogJ2Fzc2V0cy9hdWRpby9jYXJkX2Ryb3Aud2F2JyxcbiAgY29ycmVjdF9jaGltZTogJ2Fzc2V0cy9hdWRpby9jb3JyZWN0X2NoaW1lLndhdicsXG4gIGRlZXBfd29ya19jaGltZTogJ2Fzc2V0cy9hdWRpby9kZWVwX3dvcmtfY2hpbWUud2F2JyxcbiAgd3JvbmdfYnV6ejogJ2Fzc2V0cy9hdWRpby93cm9uZ19idXp6LndhdicsXG4gIGNvZmZlZV9zaXA6ICdhc3NldHMvYXVkaW8vY29mZmVlX3NpcC53YXYnLFxuICBkYXlfY29tcGxldGU6ICdhc3NldHMvYXVkaW8vZGF5X2NvbXBsZXRlLndhdicsXG4gIGxhdW5jaF9mYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL2xhdW5jaF9mYW5mYXJlLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG59O1xuXG5jbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2RlZXBfd29ya19tYXRyaXhfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXRBbmRVbmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoVFJBQ0tTKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbV9sb2ZpJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkobmFtZTogU2Z4TmFtZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdm9pZCB0aGlzLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KG5hbWUsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuIiwgImludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICByb3Q6IG51bWJlcjtcbiAgdnJvdDogbnVtYmVyO1xuICBzaGFwZTogJ3JlY3QnIHwgJ2NpcmNsZScgfCAnc3RlYW0nO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdCYWRnZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB0ZXh0OiBzdHJpbmc7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGJnOiBzdHJpbmc7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5jb25zdCBQQVNURUxfQ09ORkVUVEkgPSBbJyNFNTdBN0EnLCAnIzVCQjg4QScsICcjRUJCODVFJywgJyM4RjgyQ0YnLCAnIzZGQjdEOCcsICcjRjI5RjY3J107XG5cbmV4cG9ydCBjbGFzcyBEZXNrQ2FudmFzRlgge1xuICBwcml2YXRlIGJnQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ0N0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGZ4Q2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBmeEN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgYmFkZ2VzOiBGbG9hdGluZ0JhZGdlW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihiZ0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIGZ4Q2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuYmdDYW52YXMgPSBiZ0NhbnZhcztcbiAgICB0aGlzLmZ4Q2FudmFzID0gZnhDYW52YXM7XG4gICAgY29uc3QgYmdDdHggPSBiZ0NhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGNvbnN0IGZ4Q3R4ID0gZnhDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWJnQ3R4IHx8ICFmeEN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dHMnKTtcbiAgICB9XG4gICAgdGhpcy5iZ0N0eCA9IGJnQ3R4O1xuICAgIHRoaXMuZnhDdHggPSBmeEN0eDtcblxuICAgIHRoaXMuYmdJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdMb2FkZWQgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iZ0ltZy5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL2Rlc2tfYmcucG5nJztcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5zZWVkTW90ZXMoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgd2luZG93LmlubmVySGVpZ2h0KTtcblxuICAgIGZvciAoY29uc3QgW2NhbnZhcywgY3R4XSBvZiBbXG4gICAgICBbdGhpcy5iZ0NhbnZhcywgdGhpcy5iZ0N0eF0sXG4gICAgICBbdGhpcy5meENhbnZhcywgdGhpcy5meEN0eF0sXG4gICAgXSBhcyBjb25zdCkge1xuICAgICAgY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgICAgY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgICBjYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICAgIGNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgICBjdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZWVkTW90ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjI7IGkrKykge1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMud2lkdGgsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiB0aGlzLmhlaWdodCxcbiAgICAgICAgcjogMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgdng6IDQgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgdnk6IC0yLjUgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgICAgYWxwaGE6IDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC4yMixcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHNwYXduQ29uZmV0dGkoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50ID0gMjYpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDU7XG4gICAgICBjb25zdCBzcGVlZCA9IDc1ICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDcwLFxuICAgICAgICBzaXplOiA1ICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIGNvbG9yOiBQQVNURUxfQ09ORkVUVElbaSAlIFBBU1RFTF9DT05GRVRUSS5sZW5ndGhdLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC44NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdnJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgICAgc2hhcGU6IGkgJSAzID09PSAwID8gJ2NpcmNsZScgOiAncmVjdCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzcGF3blN0ZWFtKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudCA9IDE0KTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM4LFxuICAgICAgICB5OiB5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCxcbiAgICAgICAgdnk6IC00MiAtIE1hdGgucmFuZG9tKCkgKiA1MixcbiAgICAgICAgc2l6ZTogMTIgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIGNvbG9yOiAnI0ZGRkRGOCcsXG4gICAgICAgIGFscGhhOiAwLjc4LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjkgKyBNYXRoLnJhbmRvbSgpICogMC41LFxuICAgICAgICByb3Q6IDAsXG4gICAgICAgIHZyb3Q6IDAsXG4gICAgICAgIHNoYXBlOiAnc3RlYW0nLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgc3Bhd25GbG9hdGluZ0JhZGdlKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcsIGJnID0gJyNGRkZERjknKTogdm9pZCB7XG4gICAgdGhpcy5iYWRnZXMucHVzaCh7XG4gICAgICB4OiBNYXRoLm1heCgxMDAsIE1hdGgubWluKHRoaXMud2lkdGggLSAxMDAsIHgpKSxcbiAgICAgIHk6IE1hdGgubWF4KDY0LCBNYXRoLm1pbih0aGlzLmhlaWdodCAtIDQ0LCB5KSksXG4gICAgICB2eTogLTUyLFxuICAgICAgdGV4dCxcbiAgICAgIGNvbG9yLFxuICAgICAgYmcsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS40NSxcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgZHQpKTtcbiAgICB0aGlzLnRpbWUgKz0gc2FmZUR0O1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogc2FmZUR0O1xuICAgICAgbS55ICs9IChtLnZ5ICsgTWF0aC5zaW4odGhpcy50aW1lICogMS4xICsgbS5waGFzZSkgKiA0KSAqIHNhZmVEdDtcbiAgICAgIGlmIChtLnggPiB0aGlzLndpZHRoICsgMTApIG0ueCA9IC0xMDtcbiAgICAgIGlmIChtLnkgPCAtMTApIG0ueSA9IHRoaXMuaGVpZ2h0ICsgMTA7XG4gICAgICBpZiAobS55ID4gdGhpcy5oZWlnaHQgKyAxMCkgbS55ID0gLTEwO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IHNhZmVEdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpZiAocC5zaGFwZSA9PT0gJ3N0ZWFtJykge1xuICAgICAgICBwLnggKz0gKHAudnggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiA1ICsgaSkgKiAxNCkgKiBzYWZlRHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogc2FmZUR0O1xuICAgICAgICBwLnNpemUgKz0gMTIgKiBzYWZlRHQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLnZ5ICs9IDMyMCAqIHNhZmVEdDtcbiAgICAgICAgcC54ICs9IHAudnggKiBzYWZlRHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogc2FmZUR0O1xuICAgICAgICBwLnJvdCArPSBwLnZyb3QgKiBzYWZlRHQ7XG4gICAgICB9XG4gICAgICBwLmFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5iYWRnZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJhZGdlc1tpXTtcbiAgICAgIGIubGlmZSArPSBzYWZlRHQ7XG4gICAgICBpZiAoYi5saWZlID49IGIubWF4TGlmZSkge1xuICAgICAgICB0aGlzLmJhZGdlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgYi55ICs9IGIudnkgKiBzYWZlRHQ7XG4gICAgICBiLnZ5ICo9IDAuOTY7XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIC8vIDEuIEJhY2tncm91bmQgZGVzayBjYW52YXNcbiAgICBjb25zdCBiY3R4ID0gdGhpcy5iZ0N0eDtcbiAgICBiY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgYmN0eC5maWxsU3R5bGUgPSAnI0Y3RUZFMic7XG4gICAgYmN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ0xvYWRlZCAmJiB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3UmF0aW8gPSB0aGlzLndpZHRoIC8gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHJhd1cgPSB0aGlzLndpZHRoO1xuICAgICAgbGV0IGRyYXdIID0gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgb3ggPSAwO1xuICAgICAgbGV0IG95ID0gMDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkcmF3SCA9IHRoaXMud2lkdGggLyBpbWdSYXRpbztcbiAgICAgICAgb3kgPSAodGhpcy5oZWlnaHQgLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IHRoaXMuaGVpZ2h0ICogaW1nUmF0aW87XG4gICAgICAgIG94ID0gKHRoaXMud2lkdGggLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBiY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1nLCBveCwgb3ksIGRyYXdXLCBkcmF3SCk7XG4gICAgfVxuXG4gICAgY29uc3QgZ3JhZCA9IGJjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgdGhpcy53aWR0aCAqIDAuNywgdGhpcy5oZWlnaHQgKiAwLjYpO1xuICAgIGNvbnN0IHB1bHNlID0gMC4wNCArIE1hdGguc2luKHRoaXMudGltZSAqIDAuNykgKiAwLjAyO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NSwgMjQ5LCAyMzIsICR7cHVsc2UgKyAwLjA0fSlgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDI1NSwgMjQ5LCAyMzIsIDApJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjE4LCAyMDAsIDE3OCwgMC4wNiknKTtcbiAgICBiY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgYmN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgYmN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGJjdHguYXJjKG0ueCwgbS55LCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGJjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyNTAsIDIzNSwgJHttLmFscGhhfSlgO1xuICAgICAgYmN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gRm9yZWdyb3VuZCBGWCBjYW52YXMgKGNvbmZldHRpLCBzdGVhbSwgZmxvYXRpbmcgYmFkZ2VzKVxuICAgIGNvbnN0IGZjdHggPSB0aGlzLmZ4Q3R4O1xuICAgIGZjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgZmN0eC5zYXZlKCk7XG4gICAgICBmY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgcC5hbHBoYSk7XG4gICAgICBmY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBmY3R4LnJvdGF0ZShwLnJvdCk7XG4gICAgICBmY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBpZiAocC5zaGFwZSA9PT0gJ2NpcmNsZScgfHwgcC5zaGFwZSA9PT0gJ3N0ZWFtJykge1xuICAgICAgICBmY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBmY3R4LmFyYygwLCAwLCBwLnNpemUgKiAwLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgZmN0eC5maWxsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmY3R4LmZpbGxSZWN0KC1wLnNpemUgKiAwLjUsIC1wLnNpemUgKiAwLjMsIHAuc2l6ZSwgcC5zaXplICogMC42KTtcbiAgICAgIH1cbiAgICAgIGZjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJhZGdlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBiLmxpZmUgPiBiLm1heExpZmUgKiAwLjY4ID8gMSAtIChiLmxpZmUgLSBiLm1heExpZmUgKiAwLjY4KSAvIChiLm1heExpZmUgKiAwLjMyKSA6IDE7XG4gICAgICBmY3R4LnNhdmUoKTtcbiAgICAgIGZjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBhbHBoYSk7XG4gICAgICBmY3R4LmZvbnQgPSAnNzAwIDE1cHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGNvbnN0IHR3ID0gZmN0eC5tZWFzdXJlVGV4dChiLnRleHQpLndpZHRoO1xuICAgICAgY29uc3QgcHcgPSB0dyArIDI2O1xuICAgICAgY29uc3QgcGggPSAzMjtcbiAgICAgIGNvbnN0IHJ4ID0gYi54IC0gcHcgKiAwLjU7XG4gICAgICBjb25zdCByeSA9IGIueSAtIHBoICogMC41O1xuXG4gICAgICBmY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoNzIsIDU4LCA0NCwgMC4xNiknO1xuICAgICAgZmN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICBmY3R4LnNoYWRvd09mZnNldFkgPSAzO1xuICAgICAgZmN0eC5maWxsU3R5bGUgPSBiLmJnO1xuICAgICAgZmN0eC5zdHJva2VTdHlsZSA9IGIuY29sb3I7XG4gICAgICBmY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGZjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmY3R4LnJvdW5kUmVjdChyeCwgcnksIHB3LCBwaCwgMTYpO1xuICAgICAgZmN0eC5maWxsKCk7XG4gICAgICBmY3R4LnN0cm9rZSgpO1xuXG4gICAgICBmY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgZmN0eC5maWxsU3R5bGUgPSBiLmNvbG9yO1xuICAgICAgZmN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGZjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBmY3R4LmZpbGxUZXh0KGIudGV4dCwgYi54LCBiLnkgKyAxKTtcbiAgICAgIGZjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdE1vZGFsLCBRdWFkcmFudElkLCBUYXNrQ2FyZCwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUXVhZHJhbnRNZXRhIHtcbiAgaWQ6IFF1YWRyYW50SWQ7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGJhZGdlOiBzdHJpbmc7XG4gIHNob3J0Y3V0OiBzdHJpbmc7XG4gIHNob3J0RGVzYzogc3RyaW5nO1xuICB0b29sdGlwOiBzdHJpbmc7XG4gIGFjY2VudDogc3RyaW5nO1xuICBiZzogc3RyaW5nO1xuICBib3JkZXI6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFFVQURSQU5UX0xJU1Q6IFF1YWRyYW50TWV0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdkb19ub3cnLFxuICAgIHRpdGxlOiAnRG8gTm93JyxcbiAgICBiYWRnZTogJ1VyZ2VudCArIEltcG9ydGFudCcsXG4gICAgc2hvcnRjdXQ6ICcxJyxcbiAgICBzaG9ydERlc2M6ICdIYW5kbGUgcmVhbCBkZWFkbGluZXMgJiBjcmlzZXMgcmlnaHQgYXdheS4nLFxuICAgIHRvb2x0aXA6XG4gICAgICAnUXVhZHJhbnQgMSAoRG8gTm93KTogVGFza3MgdGhhdCB0cnVseSBtYXR0ZXIgQU5EIGhhdmUgYSByZWFsIGRlYWRsaW5lIHJpZ2h0IG5vdyBcdTIwMTQgbGlrZSBmaXhpbmcgYSBicm9rZW4gZGVtbyBvciBoaXR0aW5nIGEgbGF1bmNoIG1pbGVzdG9uZSB0b2RheS4nLFxuICAgIGFjY2VudDogJyNEOTZCNkInLFxuICAgIGJnOiAnI0ZGRjFGMCcsXG4gICAgYm9yZGVyOiAnI0YyQjhCNScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjaGVkdWxlJyxcbiAgICB0aXRsZTogJ1NjaGVkdWxlIERlZXAgV29yaycsXG4gICAgYmFkZ2U6ICdOb3QgVXJnZW50ICsgSW1wb3J0YW50JyxcbiAgICBzaG9ydGN1dDogJzInLFxuICAgIHNob3J0RGVzYzogJ0d1YXJkIDFcdTIwMTMyaHIgZm9jdXMgYmxvY2tzIG9uIHlvdXIgd2Vla2x5IGNhbGVuZGFyIScsXG4gICAgdG9vbHRpcDpcbiAgICAgICdRdWFkcmFudCAyIChTY2hlZHVsZSBEZWVwIFdvcmspOiBIaWdoLWltcGFjdCB3b3JrIHRoYXQgYnVpbGRzIHlvdXIgZmxhZ3NoaXAgbGF1bmNoISBTbG90dGluZyB0aGVzZSBoZXJlIGd1YXJkcyBjYWxlbmRhciBibG9ja3MsIGZpbGxzIHRoZSBMYXVuY2ggTWV0ZXIsIGFuZCB1bmxvY2tzIENhbG0gQ29mZmVlIEJyZWFrcy4nLFxuICAgIGFjY2VudDogJyM0RjlBNzYnLFxuICAgIGJnOiAnI0VFRjhGMicsXG4gICAgYm9yZGVyOiAnI0E5RDlCRScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlbGVnYXRlJyxcbiAgICB0aXRsZTogJ0RlbGVnYXRlJyxcbiAgICBiYWRnZTogJ1VyZ2VudCArIE5vdCBJbXBvcnRhbnQnLFxuICAgIHNob3J0Y3V0OiAnMycsXG4gICAgc2hvcnREZXNjOiAnUGFzcyBxdWljayBsb2dpc3RpY3Mgb3Igcm91dGluZSBlcnJhbmRzIHRvIGEgdGVhbW1hdGUuJyxcbiAgICB0b29sdGlwOlxuICAgICAgJ1F1YWRyYW50IDMgKERlbGVnYXRlKTogVGltZS1zZW5zaXRpdmUgZXJyYW5kcyB0aGF0IHNvbWVvbmUgZWxzZSBjYW4gaGFuZGxlIGp1c3QgYXMgd2VsbCBcdTIwMTQgbGlrZSBzdXBwbHkgb3JkZXJzLCByb29tIGJvb2tpbmdzLCBvciByb3V0aW5lIGZvcm1hdHRpbmcuJyxcbiAgICBhY2NlbnQ6ICcjQzk4QTNBJyxcbiAgICBiZzogJyNGRkY4RUInLFxuICAgIGJvcmRlcjogJyNGMENGQTAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWNsaW5lJyxcbiAgICB0aXRsZTogJ1BvbGl0ZWx5IERlY2xpbmUnLFxuICAgIGJhZGdlOiAnTm90IFVyZ2VudCArIE5vdCBJbXBvcnRhbnQnLFxuICAgIHNob3J0Y3V0OiAnNCcsXG4gICAgc2hvcnREZXNjOiAnU2F5IG5vIGtpbmRseSB0byBub2lzeSBwaW5ncyAmIHRpbWUtd2FzdGVycy4nLFxuICAgIHRvb2x0aXA6XG4gICAgICAnUXVhZHJhbnQgNCAoUG9saXRlbHkgRGVjbGluZSk6IERpc3RyYWN0aW9ucywgb3B0aW9uYWwgbWVldGluZ3MsIGFuZCBub2lzeSBcInF1aWNrXCIgY2hhdHMgdGhhdCBmZWVsIGJ1c3kgYnV0IHN0YXJ2ZSB5b3VyIHJlYWwgZ29hbHMuIFNheSBubyBncmFjZWZ1bGx5IHRvIHByb3RlY3QgeW91ciBjbG9jayEnLFxuICAgIGFjY2VudDogJyM3RTcyQjUnLFxuICAgIGJnOiAnI0Y0RjFGQycsXG4gICAgYm9yZGVyOiAnI0M5QkZFOCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUVVBRFJBTlRfQllfSUQ6IFJlY29yZDxRdWFkcmFudElkLCBRdWFkcmFudE1ldGE+ID0ge1xuICBkb19ub3c6IFFVQURSQU5UX0xJU1RbMF0sXG4gIHNjaGVkdWxlOiBRVUFEUkFOVF9MSVNUWzFdLFxuICBkZWxlZ2F0ZTogUVVBRFJBTlRfTElTVFsyXSxcbiAgZGVjbGluZTogUVVBRFJBTlRfTElTVFszXSxcbn07XG5cbmV4cG9ydCBjb25zdCBEQVlfTkFNRVMgPSBbJ01vbicsICdUdWUnLCAnV2VkJywgJ1RodScsICdGcmknXSBhcyBjb25zdDtcbmV4cG9ydCBjb25zdCBEQVlfRlVMTF9OQU1FUyA9IFsnTW9uZGF5JywgJ1R1ZXNkYXknLCAnV2VkbmVzZGF5JywgJ1RodXJzZGF5JywgJ0ZyaWRheSddIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgREFZX1RIRU1FUyA9IFtcbiAgJ0Vpc2VuaG93ZXIgUHJpb3JpdHkgTWF0cml4JyxcbiAgJ0d1YXJkaW5nIERlZXAtV29yayBCbG9ja3MnLFxuICBcIlBhcmtpbnNvbidzIExhdyAmIFRpbWUtQm94aW5nXCIsXG4gICdTYXlpbmcgTm8gR3JhY2VmdWxseScsXG4gICdGbGFnc2hpcCBMYXVuY2ggU3ByaW50Jyxcbl0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBNRVRFUl9UT09MVElQUyA9IHtcbiAgbGF1bmNoOlxuICAgICdGbGFnc2hpcCBMYXVuY2ggTWV0ZXI6IFJlYWNoIDEwMCUgYnkgRnJpZGF5IDU6MDAgUE0gdG8gc2hpcCBvbiB0aW1lISBHdWFyZGluZyBEZWVwIFdvcmsgYmxvY2tzIGZpbGxzIHRoaXMgbWV0ZXIgZmFzdGVzdC4nLFxuICBlbmVyZ3k6XG4gICAgJ0VuZXJneSBCYXI6IFlvdXIgY2FsbSBmb2N1cyBmdWVsLiBXcm9uZ2x5IGNoYXNpbmcgbm9pc3kgcGluZ3MgZHJhaW5zIGV4dHJhIGVuZXJneSBhbmQgcmlza3MgYnVybm91dC4gVXNlIENhbG0gQ29mZmVlIEJyZWFrcyB0byByZWZpbGwhJyxcbiAgY2xvY2s6XG4gICAgJ09mZmljZSBDbG9jazogUnVucyBmcm9tIDk6MDAgQU0gdG8gNTowMCBQTSBlYWNoIGRheS4gU29ydGluZyB0cml2aWFsIHBpbmdzIGludG8gRG8gTm93IG9yIFNjaGVkdWxlIHdhc3RlcyBodWdlIGNodW5rcyBvZiB5b3VyIGFmdGVybm9vbiEnLFxuICBjb2ZmZWU6XG4gICAgJ0NhbG0gQ29mZmVlIEJyZWFrOiBVbmxvY2tlZCBldmVyeSAyIERlZXAgV29yayBibG9ja3MgeW91IGd1YXJkISBDbGljayBvciBwcmVzcyBDIHRvIHRha2UgYSBtaW5kZnVsIGJyZWF0aGVyIGFuZCByZXN0b3JlICsyOCBFbmVyZ3kuJyxcbiAgY2FsZW5kYXI6XG4gICAgJ1dlZWtseSBEZWVwLVdvcmsgQ2FsZW5kYXI6IFNob3dzIHRoZSBwcm90ZWN0ZWQgZm9jdXMgYmxvY2tzIHlvdSBndWFyZGVkIGZyb20gTW9uZGF5IHRvIEZyaWRheS4nLFxufTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0TW9kYWw+ID0ge1xuICBlaXNlbmhvd2VyX21hdHJpeDoge1xuICAgIGlkOiAnZWlzZW5ob3dlcl9tYXRyaXgnLFxuICAgIGJhZGdlOiAnU2tpbGwgMSBcdTAwQjcgUHJpb3JpdHkgTWF0cml4JyxcbiAgICB0aXRsZTogJ1RoZSBFaXNlbmhvd2VyIE1hdHJpeCcsXG4gICAgYm9keTogJ05vdCBldmVyeXRoaW5nIHRoYXQgcGluZ3MgbG91ZGx5IGlzIGFjdHVhbGx5IGltcG9ydGFudCEgVGhlIEVpc2VuaG93ZXIgTWF0cml4IGhlbHBzIHlvdSBzb3J0IGV2ZXJ5IHJlcXVlc3QgYnkgdHdvIHNpbXBsZSBxdWVzdGlvbnM6IElzIGl0IFVyZ2VudCAobmVlZHMgYWN0aW9uIHJpZ2h0IG5vdyk/IEFuZCBpcyBpdCBJbXBvcnRhbnQgKG1vdmVzIHlvdXIgYmlnIGdvYWwgZm9yd2FyZCk/JyxcbiAgICB0YWtlQXdheTogJ0d1YXJkIFwiTm90IFVyZ2VudCArIEltcG9ydGFudFwiIERlZXAgV29yayBibG9ja3MgXHUyMDE0IHRoYXQgaXMgd2hlcmUgYmlnIGxhdW5jaGVzIGFjdHVhbGx5IGdldCBidWlsdCEnLFxuICAgIGV4YW1wbGU6ICdVcmdlbnQgKyBJbXBvcnRhbnQgXHUyMTkyIERvIE5vdyBcdTAwQjcgTm90IFVyZ2VudCArIEltcG9ydGFudCBcdTIxOTIgU2NoZWR1bGUgRGVlcCBXb3JrJyxcbiAgICBidXR0b25MYWJlbDogJ1N0YXJ0IE1vbmRheSEnLFxuICB9LFxuICBkZWVwX3dvcmtfYmxvY2tzOiB7XG4gICAgaWQ6ICdkZWVwX3dvcmtfYmxvY2tzJyxcbiAgICBiYWRnZTogJ1NraWxsIDIgXHUwMEI3IERlZXAgRm9jdXMnLFxuICAgIHRpdGxlOiAnR3VhcmRpbmcgRGVlcC1Xb3JrIEJsb2NrcycsXG4gICAgYm9keTogJ1N3aXRjaGluZyBiZXR3ZWVuIHRpbnkgcGluZ3MgYnJlYWtzIHlvdXIgY29uY2VudHJhdGlvbi4gV2hlbiB5b3Ugc2NoZWR1bGUgdW5pbnRlcnJ1cHRlZCAxLXRvLTItaG91ciBEZWVwIFdvcmsgYmxvY2tzIG9uIHlvdXIgY2FsZW5kYXIsIHlvdSBmaW5pc2ggaGlnaC1pbXBhY3Qgd29yayBmYXN0ZXIgYW5kIHdpdGggbGVzcyBzdHJlc3MuJyxcbiAgICB0YWtlQXdheTogJ0V2ZXJ5IDIgRGVlcCBXb3JrIGJsb2NrcyB5b3UgZ3VhcmQgdW5sb2NrcyBhIENhbG0gQ29mZmVlIEJyZWFrIHRvIHJlc3RvcmUgeW91ciBFbmVyZ3khJyxcbiAgICBleGFtcGxlOiAnVGlwOiBIb3ZlciBvciB0YXAgYW55IFwiP1wiIGJhZGdlIGlmIHlvdSBldmVyIHdhbnQgYSByZW1pbmRlci4nLFxuICAgIGJ1dHRvbkxhYmVsOiAnR3VhcmQgVHVlc2RheSEnLFxuICB9LFxuICBjb2ZmZWVfYnJlYWs6IHtcbiAgICBpZDogJ2NvZmZlZV9icmVhaycsXG4gICAgYmFkZ2U6ICdSZXdhcmQgVW5sb2NrZWQgXHUyNjE1JyxcbiAgICB0aXRsZTogJ0NhbG0gQ29mZmVlIEJyZWFrIFJlYWR5IScsXG4gICAgYm9keTogJ0dyZWF0IGZvY3VzIHdvcmshIEJlY2F1c2UgeW91IGd1YXJkZWQgeW91ciBEZWVwIFdvcmsgYmxvY2tzIGluc3RlYWQgb2YgY2hhc2luZyBub2lzZSwgeW91IGVhcm5lZCBhIENhbG0gQ29mZmVlIEJyZWFrLicsXG4gICAgdGFrZUF3YXk6ICdDbGljayB0aGUgZ2xvd2luZyBDb2ZmZWUgTXVnIChvciBwcmVzcyBDKSB3aGVuZXZlciB5b3VyIEVuZXJneSBkaXBzIHRvIHJlc3RvcmUgKzI4IEVuZXJneSEnLFxuICAgIGJ1dHRvbkxhYmVsOiAnQXdlc29tZSwgR290IEl0IScsXG4gIH0sXG4gIHBhcmtpbnNvbnNfbGF3OiB7XG4gICAgaWQ6ICdwYXJraW5zb25zX2xhdycsXG4gICAgYmFkZ2U6IFwiU2tpbGwgMyBcdTAwQjcgUGFya2luc29uJ3MgTGF3XCIsXG4gICAgdGl0bGU6IFwiV2F0Y2ggT3V0IGZvciBQYXJraW5zb24ncyBMYXchXCIsXG4gICAgYm9keTogXCJQYXJraW5zb24ncyBMYXcgc2F5czogXFxcIldvcmsgZXhwYW5kcyB0byBmaWxsIHRoZSB0aW1lIGF2YWlsYWJsZSBmb3IgaXRzIGNvbXBsZXRpb24uXFxcIiBBIFxcXCJxdWlja1xcXCIgY2hhdCBvciBvcGVuLWVuZGVkIHRhc2sgd2l0aG91dCBhIHRpbWUgbGltaXQgd2lsbCBxdWlldGx5IHN3YWxsb3cgeW91ciB3aG9sZSBhZnRlcm5vb24hXCIsXG4gICAgdGFrZUF3YXk6ICdXYXRjaCBvdXQgZm9yIFwicXVpY2tcIiA0NS1taW51dGUgcGluZ3MhIERlY2xpbmUgbm9pc3kgY2hhdHMgYW5kIHRpbWUtYm94IGltcG9ydGFudCB3b3JrIG9uIHlvdXIgY2FsZW5kYXIuJyxcbiAgICBleGFtcGxlOiAnQSAxNS1taW51dGUgdXBkYXRlIHdpdGggbm8gYWdlbmRhIG9mdGVuIHN0cmV0Y2hlcyBpbnRvIGEgNjAtbWludXRlIGRldG91ci4nLFxuICAgIGJ1dHRvbkxhYmVsOiAnVGFja2xlIFdlZG5lc2RheSEnLFxuICB9LFxuICBzYXlpbmdfbm86IHtcbiAgICBpZDogJ3NheWluZ19ubycsXG4gICAgYmFkZ2U6ICdTa2lsbCA0IFx1MDBCNyBCb3VuZGFyaWVzJyxcbiAgICB0aXRsZTogJ1NheWluZyBObyBHcmFjZWZ1bGx5JyxcbiAgICBib2R5OiAnU2F5aW5nIFwibm9cIiB0byBvcHRpb25hbCBtZWV0aW5ncyBvciBsb3ctaW1wYWN0IGZhdm9ycyBkb2VzIG5vdCBtZWFuIGJlaW5nIHJ1ZGUhIFNheWluZyBubyBraW5kbHkgYW5kIGNsZWFybHkgc2hvd3MgcmVzcGVjdCBmb3IgYm90aCB5b3VyIHRpbWUgYW5kIHlvdXIgdGVhbW1hdGVzLicsXG4gICAgdGFrZUF3YXk6ICdUcnkgdGhlIGZvcm11bGE6IFRoYW5rIHRoZW0gKyBTdGF0ZSB5b3VyIGZvY3VzIHByaW9yaXR5ICsgT2ZmZXIgYSBoZWxwZnVsIGFsdGVybmF0aXZlLicsXG4gICAgZXhhbXBsZTogJ1wiVGhhbmtzIGZvciB0aGlua2luZyBvZiBtZSEgSSBhbSBoZWFkcy1kb3duIG9uIEZyaWRheVxcJ3MgbGF1bmNoLCBzbyBJXFwnbGwgc2tpcCB0aGlzIHN5bmMgYW5kIHJlYWQgdGhlIG5vdGVzLlwiJyxcbiAgICBidXR0b25MYWJlbDogJ1ByYWN0aWNlIG9uIFRodXJzZGF5IScsXG4gIH0sXG4gIGxhdW5jaF9zcHJpbnQ6IHtcbiAgICBpZDogJ2xhdW5jaF9zcHJpbnQnLFxuICAgIGJhZGdlOiAnU2tpbGwgNSBcdTAwQjcgTGF1bmNoIERheScsXG4gICAgdGl0bGU6ICdGcmlkYXkgRmxhZ3NoaXAgTGF1bmNoIFNwcmludCcsXG4gICAgYm9keTogJ0l0IGlzIExhdW5jaCBEYXkhIExhc3QtbWludXRlIHJlcXVlc3RzIHdpbGwgZmx5IGludG8geW91ciBpbmJveC4gU3RheSBjYWxtOiBmaXggcmVhbCB1cmdlbnQgYmxvY2tlcnMgaW4gRG8gTm93LCBwcm90ZWN0IGZpbmFsIHBvbGlzaCBpbiBTY2hlZHVsZSBEZWVwIFdvcmssIGRlbGVnYXRlIGxvZ2lzdGljcywgYW5kIGRlY2xpbmUgc2NvcGUgY3JlZXAuJyxcbiAgICB0YWtlQXdheTogJ1JlYWNoIDEwMCUgb24gdGhlIEZsYWdzaGlwIExhdW5jaCBNZXRlciBiZWZvcmUgNTowMCBQTSB3aXRoIEVuZXJneSBsZWZ0IHRvIHNoaXAgaW4gc3R5bGUhJyxcbiAgICBidXR0b25MYWJlbDogJ0xldFx1MjAxOXMgU2hpcCBJdCEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX0NBUkRTOiBUYXNrQ2FyZFtdID0gW1xuICB7XG4gICAgaWQ6ICd0dXRfMScsXG4gICAgZGF5OiAtMSxcbiAgICB0aXRsZTogJ0ZpeCBicm9rZW4gc2lnbi11cCBidXR0b24gb24gbGl2ZSBkZW1vJyxcbiAgICBzZW5kZXI6ICdMZWFkIERldiBcdTAwQjcgOTowNSBBTScsXG4gICAgdGFnOiAnTGl2ZSBCdWcnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICczNW0nLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ2RvX25vdycsXG4gICAgd2h5Q29ycmVjdDogJ1Nwb3Qgb24hIEEgbGl2ZSBidWcgYmVmb3JlIGEgZGVtbyBpcyBib3RoIFVyZ2VudCBhbmQgSW1wb3J0YW50IFx1MjAxNCBEbyBOb3cuJyxcbiAgICB3aHlXcm9uZzogJ1RoaXMgaXMgYSByZWFsIGxpdmUgYnVnIGJsb2NraW5nIHRlc3RlcnMgcmlnaHQgbm93ISBQbGFjZSBpdCBpbiBEbyBOb3cuJyxcbiAgICBsYXVuY2hWYWx1ZTogMCxcbiAgICBlbmVyZ3lDb3N0OiA4LFxuICAgIG5vcm1hbE1pbnV0ZXM6IDM1LFxuICAgIHBlbmFsdHlNaW51dGVzOiA0NSxcbiAgfSxcbiAge1xuICAgIGlkOiAndHV0XzInLFxuICAgIGRheTogLTEsXG4gICAgdGl0bGU6ICdEcmFmdCBmbGFnc2hpcCBsYXVuY2ggcm9hZG1hcCcsXG4gICAgc2VuZGVyOiAnUHJvZHVjdCBQbGFubmVyIFx1MDBCNyA5OjE1IEFNJyxcbiAgICB0YWc6ICdEZWVwIFdvcmsnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICcyaHIgYmxvY2snLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ3NjaGVkdWxlJyxcbiAgICB3aHlDb3JyZWN0OiAnWWVzISBSb2FkbWFwcyBuZWVkIHF1aWV0IHRoaW5raW5nIHRpbWUgXHUyMDE0IFNjaGVkdWxlIERlZXAgV29yayBndWFyZHMgeW91ciBjYWxlbmRhciEnLFxuICAgIHdoeVdyb25nOiAnUGxhbm5pbmcgdGhlIHJvYWRtYXAgaXMgc3VwZXIgSW1wb3J0YW50LCBub3QgYSA1LW1pbnV0ZSBlbWVyZ2VuY3kuIFB1dCBpdCBpbiBTY2hlZHVsZSBEZWVwIFdvcmshJyxcbiAgICBsYXVuY2hWYWx1ZTogMCxcbiAgICBlbmVyZ3lDb3N0OiA4LFxuICAgIG5vcm1hbE1pbnV0ZXM6IDIwLFxuICAgIHBlbmFsdHlNaW51dGVzOiA1MCxcbiAgICBjYWxlbmRhclRpdGxlOiAnTGF1bmNoIFJvYWRtYXAnLFxuICAgIGNhbGVuZGFySG91cnM6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF8zJyxcbiAgICBkYXk6IC0xLFxuICAgIHRpdGxlOiAnT3JkZXIgc3RpY2t5IG5vdGVzICYgc25hY2tzIGZvciBsYXVuY2ggcm9vbScsXG4gICAgc2VuZGVyOiAnT2ZmaWNlIE9wcyBcdTAwQjcgOToyMiBBTScsXG4gICAgdGFnOiAnTG9naXN0aWNzJyxcbiAgICBkdXJhdGlvbkxhYmVsOiAnMjVtJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdkZWxlZ2F0ZScsXG4gICAgd2h5Q29ycmVjdDogJ1NtYXJ0IG1vdmUhIFN1cHBseSBvcmRlcnMgYXJlIHVyZ2VudCBsb2dpc3RpY3MgdGhhdCBhIHRlYW1tYXRlIGNhbiBlYXNpbHkgaGFuZGxlLicsXG4gICAgd2h5V3Jvbmc6ICdTbmFja3MgYXJlIG5lZWRlZCBzb29uLCBidXQgdGhleSBkbyBub3QgcmVxdWlyZSB5b3VyIGRlZXAgZm9jdXMuIFNlbmQgdGhpcyB0byBEZWxlZ2F0ZSEnLFxuICAgIGxhdW5jaFZhbHVlOiAwLFxuICAgIGVuZXJneUNvc3Q6IDUsXG4gICAgbm9ybWFsTWludXRlczogMTUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDQ1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfNCcsXG4gICAgZGF5OiAtMSxcbiAgICB0aXRsZTogJ1JlcGx5IHRvIFwicXVpY2tcIiA0NS1taW4gY2hhdCBhYm91dCBkZXNrIHBsYW50cycsXG4gICAgc2VuZGVyOiAnUmFuZG9tIENoYXQgUGluZyBcdTAwQjcgOTozMCBBTScsXG4gICAgdGFnOiAnTm9pc3kgUGluZycsXG4gICAgZHVyYXRpb25MYWJlbDogJzQ1bSB0cmFwIScsXG4gICAgY29ycmVjdFF1YWRyYW50OiAnZGVjbGluZScsXG4gICAgd2h5Q29ycmVjdDogJ05pY2UgYm91bmRhcnkhIFBvbGl0ZWx5IGRlY2xpbmluZyBub2lzeSBwaW5ncyBzYXZlcyB5b3VyIGNsb2NrIGFuZCBlbmVyZ3kuJyxcbiAgICB3aHlXcm9uZzogJ0NhcmVmdWwhIFRoYXQgXCJxdWlja1wiIGNoYXQgaXMgbmVpdGhlciB1cmdlbnQgbm9yIGltcG9ydGFudC4gTW92ZSBpdCB0byBQb2xpdGVseSBEZWNsaW5lIScsXG4gICAgcG9saXRlUmVwbHk6ICdcIkxvdmUgdGhlIHBsYW50IGNoYXQhIEhlYWRzLWRvd24gb24gbGF1bmNoIHJpZ2h0IG5vd1x1MjAxNGxldFxcJ3MgY2F0Y2ggdXAgYXQgbHVuY2ghXCInLFxuICAgIGlzVHJpdmlhbFBpbmc6IHRydWUsXG4gICAgbGF1bmNoVmFsdWU6IDAsXG4gICAgZW5lcmd5Q29zdDogNCxcbiAgICBub3JtYWxNaW51dGVzOiAxMCxcbiAgICBwZW5hbHR5TWludXRlczogNjUsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgY2FyZElkOiAndHV0XzEnLFxuICAgIHRhcmdldFF1YWRyYW50OiAnZG9fbm93JyxcbiAgICBtZW50b3JMaW5lOlxuICAgICAgJ1dlbGNvbWUhIElcXCdtIENvYWNoIE1heWEuIExldFxcJ3MgZG8gYSBxdWljayBkcnkgcnVuISBGaXJzdDogYSBsaXZlIGJ1ZyBpcyB1cmdlbnQgQU5EIGltcG9ydGFudC4gRHJhZyBvciB0YXAgaXQgaW50byBcIkRvIE5vd1wiIScsXG4gIH0sXG4gIHtcbiAgICBjYXJkSWQ6ICd0dXRfMicsXG4gICAgdGFyZ2V0UXVhZHJhbnQ6ICdzY2hlZHVsZScsXG4gICAgbWVudG9yTGluZTpcbiAgICAgICdHcmVhdCEgTmV4dDogZHJhZnRpbmcgdGhlIHJvYWRtYXAgaXMgaGlnaC1pbXBhY3Qgd29yayB0aGF0IG5lZWRzIHF1aWV0IGZvY3VzLiBTbG90IGl0IGludG8gXCJTY2hlZHVsZSBEZWVwIFdvcmtcIiEnLFxuICB9LFxuICB7XG4gICAgY2FyZElkOiAndHV0XzMnLFxuICAgIHRhcmdldFF1YWRyYW50OiAnZGVsZWdhdGUnLFxuICAgIG1lbnRvckxpbmU6XG4gICAgICAnTmljZSEgT3JkZXJpbmcgc3VwcGxpZXMgaXMgbmVlZGVkIHNvb24sIGJ1dCBhIHRlYW1tYXRlIGNhbiBoYW5kbGUgaXQuIFBhc3MgaXQgdG8gXCJEZWxlZ2F0ZVwiIScsXG4gIH0sXG4gIHtcbiAgICBjYXJkSWQ6ICd0dXRfNCcsXG4gICAgdGFyZ2V0UXVhZHJhbnQ6ICdkZWNsaW5lJyxcbiAgICBtZW50b3JMaW5lOlxuICAgICAgJ0xhc3QgZHJ5LXJ1biBjYXJkISBUaGlzIFwicXVpY2tcIiBjaGF0IHBpbmcgaXMgYSBzbmVha3kgdGltZSB0cmFwLiBTZW5kIGl0IHRvIFwiUG9saXRlbHkgRGVjbGluZVwiIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgV0VFS19DQVJEUzogVGFza0NhcmRbXSA9IFtcbiAgLy8gPT09PT09PT09PT09PT09PT0gTU9OREFZIChEYXkgMCkgXHUyMDE0IDUgY2FyZHMgPT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnbW9uXzEnLFxuICAgIGRheTogMCxcbiAgICB0aXRsZTogJ0RyYWZ0IGZsYWdzaGlwIGxhdW5jaCByb2FkbWFwJyxcbiAgICBzZW5kZXI6ICdQcm9qZWN0IExlYWQgXHUwMEI3IDk6MDUgQU0nLFxuICAgIHRhZzogJ1N0cmF0ZWd5JyxcbiAgICBkdXJhdGlvbkxhYmVsOiAnMmhyIGJsb2NrJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdzY2hlZHVsZScsXG4gICAgd2h5Q29ycmVjdDogJ0d1YXJkZWQgYSAyaHIgTW9uZGF5IERlZXAgV29yayBibG9jayBmb3IgdGhlIHJvYWRtYXAhJyxcbiAgICB3aHlXcm9uZzogJ1JvYWRtYXBzIG5lZWQgZGVkaWNhdGVkIGZvY3VzIHRpbWUsIG5vdCBydXNoZWQgbXVsdGl0YXNraW5nLiBTY2hlZHVsZSBEZWVwIFdvcmshJyxcbiAgICBsYXVuY2hWYWx1ZTogMTAsXG4gICAgZW5lcmd5Q29zdDogMTAsXG4gICAgbm9ybWFsTWludXRlczogMjUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDY1LFxuICAgIGNhbGVuZGFyVGl0bGU6ICdMYXVuY2ggUm9hZG1hcCcsXG4gICAgY2FsZW5kYXJIb3VyczogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnbW9uXzInLFxuICAgIGRheTogMCxcbiAgICB0aXRsZTogJ0FwcHJvdmUgdG9kYXlcXCdzIHNjaG9vbC1kZW1vIHBlcm1pc3Npb24gZm9ybScsXG4gICAgc2VuZGVyOiAnQWRtaW4gRGVzayBcdTAwQjcgOTozMCBBTScsXG4gICAgdGFnOiAnRHVlIFRvZGF5JyxcbiAgICBkdXJhdGlvbkxhYmVsOiAnMzBtJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdkb19ub3cnLFxuICAgIHdoeUNvcnJlY3Q6ICdIYW5kbGVkIGEgcmVhbCBzYW1lLWRheSBkZWFkbGluZSBjbGVhbmx5IScsXG4gICAgd2h5V3Jvbmc6ICdUaGlzIGZvcm0gaXMgZHVlIHRvZGF5IGFuZCBibG9ja3MgdGhlIHdob2xlIGRlbW9cdTIwMTRpdCBiZWxvbmdzIGluIERvIE5vdy4nLFxuICAgIGxhdW5jaFZhbHVlOiA0LFxuICAgIGVuZXJneUNvc3Q6IDksXG4gICAgbm9ybWFsTWludXRlczogNDAsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDY1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtb25fMycsXG4gICAgZGF5OiAwLFxuICAgIHRpdGxlOiAnVXJnZW50IHR5cG8gb24gaW50ZXJuYWwgc25hY2sgbWVtbycsXG4gICAgc2VuZGVyOiAnQnJlYWtyb29tIFRocmVhZCBcdTAwQjcgMTA6MTAgQU0nLFxuICAgIHRhZzogJ01pbm9yIFBpbmcnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICczNW0gdHJhcCcsXG4gICAgY29ycmVjdFF1YWRyYW50OiAnZGVsZWdhdGUnLFxuICAgIHdoeUNvcnJlY3Q6ICdEZWxlZ2F0ZWQhIEEgdGVhbW1hdGUgY2FuIGZpeCBhIHF1aWNrIG1lbW8gdHlwbyB3aGlsZSB5b3Ugc3RheSBmb2N1c2VkLicsXG4gICAgd2h5V3Jvbmc6ICdKdW1waW5nIG9uIGEgbWlub3IgbWVtbyB0eXBvIGludGVycnVwdHMgeW91ciBmbG93IGFuZCBlYXRzIGNsb2NrIHRpbWUhJyxcbiAgICBpc1RyaXZpYWxQaW5nOiB0cnVlLFxuICAgIGxhdW5jaFZhbHVlOiAyLFxuICAgIGVuZXJneUNvc3Q6IDUsXG4gICAgbm9ybWFsTWludXRlczogMTUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDY1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtb25fNCcsXG4gICAgZGF5OiAwLFxuICAgIHRpdGxlOiAnU2NoZWR1bGUgMmhyIHByb3RvdHlwZSB3aXJlZnJhbWUgYmxvY2snLFxuICAgIHNlbmRlcjogJ0Rlc2lnbiBQbGFuIFx1MDBCNyAxMTowMCBBTScsXG4gICAgdGFnOiAnRGVlcCBXb3JrJyxcbiAgICBkdXJhdGlvbkxhYmVsOiAnMmhyIGJsb2NrJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdzY2hlZHVsZScsXG4gICAgd2h5Q29ycmVjdDogJ0F3ZXNvbWUhIEd1YXJkaW5nIHByb3RvdHlwZSB0aW1lIHB1c2hlcyB0aGUgRmxhZ3NoaXAgTGF1bmNoIGZvcndhcmQhJyxcbiAgICB3aHlXcm9uZzogJ1Byb3RvdHlwaW5nIHJlcXVpcmVzIHVuaW50ZXJydXB0ZWQgZm9jdXNcdTIwMTRwdXQgaXQgaW4gU2NoZWR1bGUgRGVlcCBXb3JrIScsXG4gICAgbGF1bmNoVmFsdWU6IDEwLFxuICAgIGVuZXJneUNvc3Q6IDEwLFxuICAgIG5vcm1hbE1pbnV0ZXM6IDI1LFxuICAgIHBlbmFsdHlNaW51dGVzOiA2NSxcbiAgICBjYWxlbmRhclRpdGxlOiAnUHJvdG90eXBlIERlc2lnbicsXG4gICAgY2FsZW5kYXJIb3VyczogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnbW9uXzUnLFxuICAgIGRheTogMCxcbiAgICB0aXRsZTogJ0pvaW4gb3B0aW9uYWwgXCJOZXcgTXVnIENvbG9yc1wiIHBvbGwgY2hhdCcsXG4gICAgc2VuZGVyOiAnTG91bmdlIENoYW5uZWwgXHUwMEI3IDE6MTUgUE0nLFxuICAgIHRhZzogJ0Rpc3RyYWN0aW9uJyxcbiAgICBkdXJhdGlvbkxhYmVsOiAnNDBtIHRyYXAnLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ2RlY2xpbmUnLFxuICAgIHdoeUNvcnJlY3Q6ICdQcm90ZWN0ZWQgeW91ciBhZnRlcm5vb24gZnJvbSBhIG5vaXN5IGNoYXQgdGhyZWFkIScsXG4gICAgd2h5V3Jvbmc6ICdUaGF0IFwicXVpY2tcIiBwb2xsIGNoYXQgd2FzdGVkIGFuIGhvdXIgb2YgeW91ciBhZnRlcm5vb24gY2xvY2shJyxcbiAgICBwb2xpdGVSZXBseTogJ1wiQ3V0ZSBjb2xvcnMhIFNraXBwaW5nIHRoaXMgdGhyZWFkIHNvIEkgY2FuIHdyYXAgb3VyIGxhdW5jaCBwbGFuLlwiJyxcbiAgICBpc1RyaXZpYWxQaW5nOiB0cnVlLFxuICAgIGxhdW5jaFZhbHVlOiAyLFxuICAgIGVuZXJneUNvc3Q6IDQsXG4gICAgbm9ybWFsTWludXRlczogMTIsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDcwLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09IFRVRVNEQVkgKERheSAxKSBcdTIwMTQgNSBjYXJkcyA9PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICd0dWVfMScsXG4gICAgZGF5OiAxLFxuICAgIHRpdGxlOiAnQnVpbGQgY29yZSBpbnRlcmFjdGl2ZSBsYXVuY2ggZmVhdHVyZScsXG4gICAgc2VuZGVyOiAnTWlsZXN0b25lIEJvYXJkIFx1MDBCNyA5OjEwIEFNJyxcbiAgICB0YWc6ICdEZWVwIFdvcmsnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICcyaHIgYmxvY2snLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ3NjaGVkdWxlJyxcbiAgICB3aHlDb3JyZWN0OiAnRGVlcCBmb2N1cyBsb2NrZWQgaW4hIENvcmUgZmVhdHVyZSBwcm9ncmVzcyBqdW1wZWQhJyxcbiAgICB3aHlXcm9uZzogJ0NvcmUgYnVpbGRpbmcgbmVlZHMgYSBwcm90ZWN0ZWQgY2FsZW5kYXIgYmxvY2tcdTIwMTRTY2hlZHVsZSBEZWVwIFdvcmshJyxcbiAgICBsYXVuY2hWYWx1ZTogMTEsXG4gICAgZW5lcmd5Q29zdDogMTEsXG4gICAgbm9ybWFsTWludXRlczogMjUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDY1LFxuICAgIGNhbGVuZGFyVGl0bGU6ICdDb3JlIEZlYXR1cmUgQnVpbGQnLFxuICAgIGNhbGVuZGFySG91cnM6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1ZV8yJyxcbiAgICBkYXk6IDEsXG4gICAgdGl0bGU6ICdEZWxlZ2F0ZSBsYXVuY2gtZGF5IGJhZGdlIHByaW50aW5nJyxcbiAgICBzZW5kZXI6ICdFdmVudCBDcmV3IFx1MDBCNyA5OjQ1IEFNJyxcbiAgICB0YWc6ICdMb2dpc3RpY3MnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICcyMG0nLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ2RlbGVnYXRlJyxcbiAgICB3aHlDb3JyZWN0OiAnR3JlYXQgaGFuZG9mZiEgRXZlbnQgQ3JldyBpcyBoYXBweSB0byBoYW5kbGUgYmFkZ2UgcHJpbnRpbmcuJyxcbiAgICB3aHlXcm9uZzogJ0JhZGdlIHByaW50aW5nIGlzIHVyZ2VudCBsb2dpc3RpY3Mgc29tZW9uZSBlbHNlIGNhbiBydW5cdTIwMTREZWxlZ2F0ZSBpdCEnLFxuICAgIGxhdW5jaFZhbHVlOiAyLFxuICAgIGVuZXJneUNvc3Q6IDUsXG4gICAgbm9ybWFsTWludXRlczogMTUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDYwLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dWVfMycsXG4gICAgZGF5OiAxLFxuICAgIHRpdGxlOiAnUmVwbHkgdG8gXCJxdWlja1wiIDQ1LW1pbiBjaGF0IHBpbmcgb24gZm9udHMnLFxuICAgIHNlbmRlcjogJ1NpZGUgQ2hhbm5lbCBcdTAwQjcgMTE6MjAgQU0nLFxuICAgIHRhZzogJ05vaXN5IFBpbmcnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICc0NW0gdHJhcCcsXG4gICAgY29ycmVjdFF1YWRyYW50OiAnZGVjbGluZScsXG4gICAgd2h5Q29ycmVjdDogJ0RvZGdlZCBhIGNsYXNzaWMgNDUtbWludXRlIFwicXVpY2tcIiBwaW5nIHRyYXAhJyxcbiAgICB3aHlXcm9uZzogJ091Y2ghIFRoYXQgXCJxdWlja1wiIGNoYXQgc3RyZXRjaGVkIGludG8gYSA3NS1taW51dGUgZGlzdHJhY3Rpb24hJyxcbiAgICBwb2xpdGVSZXBseTogJ1wiTGV0XFwncyBrZWVwIG91ciBjdXJyZW50IGZvbnQgZm9yIEZyaWRheVxcJ3MgbGF1bmNoIGFuZCByZXZpc2l0IG5leHQgbW9udGghXCInLFxuICAgIGlzVHJpdmlhbFBpbmc6IHRydWUsXG4gICAgbGF1bmNoVmFsdWU6IDIsXG4gICAgZW5lcmd5Q29zdDogNCxcbiAgICBub3JtYWxNaW51dGVzOiAxMixcbiAgICBwZW5hbHR5TWludXRlczogNzUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1ZV80JyxcbiAgICBkYXk6IDEsXG4gICAgdGl0bGU6ICdGaXggYnJva2VuIGF1ZGlvIGZpbGUgYmVmb3JlIHBhcnRuZXIgcHJldmlldycsXG4gICAgc2VuZGVyOiAnUUEgQWxlcnQgXHUwMEI3IDE6MDUgUE0nLFxuICAgIHRhZzogJ1VyZ2VudCBGaXgnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICczNW0nLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ2RvX25vdycsXG4gICAgd2h5Q29ycmVjdDogJ0NyaXNwIHNhdmUhIEZpeGluZyBhIGxpdmUgcHJldmlldyBibG9ja2VyIHJpZ2h0IGF3YXkga2VlcHMgdHJ1c3QgaGlnaC4nLFxuICAgIHdoeVdyb25nOiAnVGhlIHBhcnRuZXIgcHJldmlldyBpcyB0b2RheVx1MjAxNHRoaXMgdXJnZW50IGJsb2NrZXIgbmVlZHMgRG8gTm93IScsXG4gICAgbGF1bmNoVmFsdWU6IDUsXG4gICAgZW5lcmd5Q29zdDogMTAsXG4gICAgbm9ybWFsTWludXRlczogNDUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDY1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dWVfNScsXG4gICAgZGF5OiAxLFxuICAgIHRpdGxlOiAnV3JpdGUgY2xlYXIgdXNlciBvbmJvYXJkaW5nIGd1aWRlJyxcbiAgICBzZW5kZXI6ICdEb2NzIFBsYW4gXHUwMEI3IDI6MTAgUE0nLFxuICAgIHRhZzogJ0RlZXAgV29yaycsXG4gICAgZHVyYXRpb25MYWJlbDogJzEuNWhyIGJsb2NrJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdzY2hlZHVsZScsXG4gICAgd2h5Q29ycmVjdDogJ0d1YXJkZWQgd3JpdGluZyB0aW1lISBDbGVhciBndWlkZXMgbWFrZSBsYXVuY2hlcyBzaGluZS4nLFxuICAgIHdoeVdyb25nOiAnR29vZCB3cml0aW5nIHRha2VzIHF1aWV0IGZvY3VzXHUyMDE0c2xvdCBpdCBpbnRvIFNjaGVkdWxlIERlZXAgV29yayEnLFxuICAgIGxhdW5jaFZhbHVlOiAxMCxcbiAgICBlbmVyZ3lDb3N0OiAxMCxcbiAgICBub3JtYWxNaW51dGVzOiAyNSxcbiAgICBwZW5hbHR5TWludXRlczogNjUsXG4gICAgY2FsZW5kYXJUaXRsZTogJ09uYm9hcmRpbmcgR3VpZGUnLFxuICAgIGNhbGVuZGFySG91cnM6IDEuNSxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PSBXRURORVNEQVkgKERheSAyIFx1MjAxNCBQYXJraW5zb24ncyBMYXcpIFx1MjAxNCA1IGNhcmRzID09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ3dlZF8xJyxcbiAgICBkYXk6IDIsXG4gICAgdGl0bGU6ICdUaW1lLWJveCA5MG0gdXNhYmlsaXR5IHRlc3QgJiBmaXhlcycsXG4gICAgc2VuZGVyOiAnUmVzZWFyY2ggUGxhbiBcdTAwQjcgOTowMCBBTScsXG4gICAgdGFnOiAnVGltZS1Cb3hlZCcsXG4gICAgZHVyYXRpb25MYWJlbDogJzEuNWhyIGJsb2NrJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdzY2hlZHVsZScsXG4gICAgd2h5Q29ycmVjdDogXCJCZWF0IFBhcmtpbnNvbidzIExhdyEgQSBjcmlzcCA5MG0gdGltZS1ib3gga2VlcHMgdGVzdGluZyBzaGFycC5cIixcbiAgICB3aHlXcm9uZzogJ1VzYWJpbGl0eSB0ZXN0aW5nIGlzIGhpZ2gtaW1wYWN0IERlZXAgV29ya1x1MjAxNGd1YXJkIGEgdGltZS1ib3hlZCBzbG90IScsXG4gICAgbGF1bmNoVmFsdWU6IDEwLFxuICAgIGVuZXJneUNvc3Q6IDEwLFxuICAgIG5vcm1hbE1pbnV0ZXM6IDI1LFxuICAgIHBlbmFsdHlNaW51dGVzOiA2NSxcbiAgICBjYWxlbmRhclRpdGxlOiAnVXNhYmlsaXR5IFRlc3QnLFxuICAgIGNhbGVuZGFySG91cnM6IDEuNSxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2VkXzInLFxuICAgIGRheTogMixcbiAgICB0aXRsZTogJ09wZW4tZW5kZWQgXCJicmFpbnN0b3JtIGFueXRoaW5nXCIgMWhyIGNhbGwnLFxuICAgIHNlbmRlcjogJ05vLUFnZW5kYSBJbnZpdGUgXHUwMEI3IDEwOjE1IEFNJyxcbiAgICB0YWc6ICdObyBBZ2VuZGEnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICc2MG0gdHJhcCcsXG4gICAgY29ycmVjdFF1YWRyYW50OiAnZGVjbGluZScsXG4gICAgd2h5Q29ycmVjdDogXCJQYXJraW5zb24ncyBMYXcgYXZlcnRlZCEgTm8tYWdlbmRhIGNhbGxzIGV4cGFuZCB0byBlYXQgd2hvbGUgYWZ0ZXJub29ucy5cIixcbiAgICB3aHlXcm9uZzogJ1dpdGhvdXQgYW4gYWdlbmRhLCB0aGF0IGNhbGwgc3RyZXRjaGVkIGZvciBvdmVyIGFuIGhvdXIgYW5kIGRyYWluZWQgeW91ciBlbmVyZ3khJyxcbiAgICBwb2xpdGVSZXBseTogJ1wiSGFwcHkgdG8gc2hhcmUgaWRlYXMgYXN5bmMgb25jZSB0aGVyZVxcJ3MgYSAzLWJ1bGxldCBhZ2VuZGFcdTIwMTRoZWFkcy1kb3duIG9uIGxhdW5jaCFcIicsXG4gICAgaXNUcml2aWFsUGluZzogdHJ1ZSxcbiAgICBsYXVuY2hWYWx1ZTogMixcbiAgICBlbmVyZ3lDb3N0OiA0LFxuICAgIG5vcm1hbE1pbnV0ZXM6IDEyLFxuICAgIHBlbmFsdHlNaW51dGVzOiA3NSxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2VkXzMnLFxuICAgIGRheTogMixcbiAgICB0aXRsZTogJ0Jvb2sgZGVtbyByb29tIHByb2plY3RvciAmIG1pYyBjaGVjaycsXG4gICAgc2VuZGVyOiAnQVYgU3VwcG9ydCBcdTAwQjcgMTE6MzAgQU0nLFxuICAgIHRhZzogJ0xvZ2lzdGljcycsXG4gICAgZHVyYXRpb25MYWJlbDogJzI1bScsXG4gICAgY29ycmVjdFF1YWRyYW50OiAnZGVsZWdhdGUnLFxuICAgIHdoeUNvcnJlY3Q6ICdEZWxlZ2F0ZWQgY2xlYW5seSB0byBBViBTdXBwb3J0XHUyMDE0c2F2ZXMgeW91ciBmb2N1cyBmb3IgY29yZSB3b3JrIScsXG4gICAgd2h5V3Jvbmc6ICdBViBib29raW5nIGlzIHVyZ2VudCBsb2dpc3RpY3MgdGhhdCBBViBTdXBwb3J0IGNhbiBoYW5kbGVcdTIwMTREZWxlZ2F0ZSBpdCEnLFxuICAgIGxhdW5jaFZhbHVlOiAyLFxuICAgIGVuZXJneUNvc3Q6IDUsXG4gICAgbm9ybWFsTWludXRlczogMTUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDYwLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3ZWRfNCcsXG4gICAgZGF5OiAyLFxuICAgIHRpdGxlOiAnUmVzb2x2ZSBkYXRhLXNhdmUgY3Jhc2ggcmVwb3J0ZWQgYnkgdGVzdGVycycsXG4gICAgc2VuZGVyOiAnQnVnIFRyYWNrZXIgXHUwMEI3IDE6MDAgUE0nLFxuICAgIHRhZzogJ0NyaXRpY2FsJyxcbiAgICBkdXJhdGlvbkxhYmVsOiAnNDBtJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdkb19ub3cnLFxuICAgIHdoeUNvcnJlY3Q6ICdDcml0aWNhbCBjcmFzaCBzcXVhc2hlZCByaWdodCBhd2F5XHUyMDE0dGhhdCBpcyB0cnVlIFF1YWRyYW50IDEgd29yayEnLFxuICAgIHdoeVdyb25nOiAnQSBzYXZlIGNyYXNoIGlzIGJvdGggVXJnZW50IGFuZCBJbXBvcnRhbnRcdTIwMTRoYW5kbGUgaXQgaW4gRG8gTm93IScsXG4gICAgbGF1bmNoVmFsdWU6IDUsXG4gICAgZW5lcmd5Q29zdDogMTEsXG4gICAgbm9ybWFsTWludXRlczogNDUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDcwLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3ZWRfNScsXG4gICAgZGF5OiAyLFxuICAgIHRpdGxlOiAnUG9saXNoIGZsYWdzaGlwIGxhdW5jaCBzbGlkZSBkZWNrICg0NW0gY2FwKScsXG4gICAgc2VuZGVyOiAnUHJlc2VudGF0aW9uIFx1MDBCNyAyOjIwIFBNJyxcbiAgICB0YWc6ICdEZWVwIFdvcmsnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICcxaHIgYmxvY2snLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ3NjaGVkdWxlJyxcbiAgICB3aHlDb3JyZWN0OiAnVGltZS1ib3hlZCBkZWNrIHBvbGlzaCBvbiB0aGUgY2FsZW5kYXIhIE5vIGVuZGxlc3MgdHdlYWtpbmcuJyxcbiAgICB3aHlXcm9uZzogJ1BvbGlzaGluZyB0aGUgbGF1bmNoIGRlY2sgaXMgSW1wb3J0YW50XHUyMDE0Z2l2ZSBpdCBhIGNsZWFuIFNjaGVkdWxlIERlZXAgV29yayBzbG90IScsXG4gICAgbGF1bmNoVmFsdWU6IDksXG4gICAgZW5lcmd5Q29zdDogOSxcbiAgICBub3JtYWxNaW51dGVzOiAyNSxcbiAgICBwZW5hbHR5TWludXRlczogNjUsXG4gICAgY2FsZW5kYXJUaXRsZTogJ0xhdW5jaCBEZWNrIFBvbGlzaCcsXG4gICAgY2FsZW5kYXJIb3VyczogMSxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PSBUSFVSU0RBWSAoRGF5IDMgXHUyMDE0IFNheWluZyBObyBHcmFjZWZ1bGx5KSBcdTIwMTQgNSBjYXJkcyA9PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICd0aHVfMScsXG4gICAgZGF5OiAzLFxuICAgIHRpdGxlOiAnUG9saXRlbHkgZGVjbGluZSBvcHRpb25hbCBjcm9zcy10ZWFtIGNvZmZlZSBzeW5jJyxcbiAgICBzZW5kZXI6ICdDYWxlbmRhciBJbnZpdGUgXHUwMEI3IDk6MTUgQU0nLFxuICAgIHRhZzogJ09wdGlvbmFsJyxcbiAgICBkdXJhdGlvbkxhYmVsOiAnNDVtIHRyYXAnLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ2RlY2xpbmUnLFxuICAgIHdoeUNvcnJlY3Q6ICdHcmFjZWZ1bCBcIm5vXCIgc2VudCEgWW91ciB0ZWFtbWF0ZXMgcmVzcGVjdCBjbGVhciBib3VuZGFyaWVzLicsXG4gICAgd2h5V3Jvbmc6ICdTYXlpbmcgeWVzIHRvIG9wdGlvbmFsIHN5bmNzIGR1cmluZyBsYXVuY2ggd2VlayBzdGVhbHMgcHJlY2lvdXMgZm9jdXMgdGltZSEnLFxuICAgIHBvbGl0ZVJlcGx5OiAnXCJUaGFua3MgZm9yIGludml0aW5nIG1lISBJXFwnbSBndWFyZGluZyBmb2N1cyB0aW1lIGZvciBGcmlkYXlcXCdzIGxhdW5jaFx1MjAxNGNhdGNoIHlvdSBuZXh0IHdlZWshXCInLFxuICAgIGlzVHJpdmlhbFBpbmc6IHRydWUsXG4gICAgbGF1bmNoVmFsdWU6IDIsXG4gICAgZW5lcmd5Q29zdDogNCxcbiAgICBub3JtYWxNaW51dGVzOiAxMixcbiAgICBwZW5hbHR5TWludXRlczogNzUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RodV8yJyxcbiAgICBkYXk6IDMsXG4gICAgdGl0bGU6ICdSdW4gZnVsbCBlbmQtdG8tZW5kIGxhdW5jaCByZWhlYXJzYWwnLFxuICAgIHNlbmRlcjogJ0xhdW5jaCBDaGVja2xpc3QgXHUwMEI3IDEwOjAwIEFNJyxcbiAgICB0YWc6ICdEZWVwIFdvcmsnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICcyaHIgYmxvY2snLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ3NjaGVkdWxlJyxcbiAgICB3aHlDb3JyZWN0OiAnUmVoZWFyc2FsIGJsb2NrIGxvY2tlZCBpbiEgU21vb3RoIHJlaGVhcnNhbHMgcHJldmVudCBGcmlkYXkgcGFuaWMuJyxcbiAgICB3aHlXcm9uZzogJ0EgZnVsbCByZWhlYXJzYWwgbmVlZHMgcXVpZXQsIGZvY3VzZWQgdGltZVx1MjAxNFNjaGVkdWxlIERlZXAgV29yayEnLFxuICAgIGxhdW5jaFZhbHVlOiAxMSxcbiAgICBlbmVyZ3lDb3N0OiAxMCxcbiAgICBub3JtYWxNaW51dGVzOiAyNSxcbiAgICBwZW5hbHR5TWludXRlczogNjUsXG4gICAgY2FsZW5kYXJUaXRsZTogJ0xhdW5jaCBSZWhlYXJzYWwnLFxuICAgIGNhbGVuZGFySG91cnM6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RodV8zJyxcbiAgICBkYXk6IDMsXG4gICAgdGl0bGU6ICdTZW5kIGZpbmFsaXplZCBzY2hlZHVsZSB0byBzdHVkZW50IHZvbHVudGVlcnMnLFxuICAgIHNlbmRlcjogJ0Nvb3JkaW5hdG9yIFx1MDBCNyAxMTozMCBBTScsXG4gICAgdGFnOiAnUm91dGluZScsXG4gICAgZHVyYXRpb25MYWJlbDogJzIwbScsXG4gICAgY29ycmVjdFF1YWRyYW50OiAnZGVsZWdhdGUnLFxuICAgIHdoeUNvcnJlY3Q6ICdTbW9vdGggZGVsZWdhdGlvbiEgVGhlIGNvb3JkaW5hdG9yIGNhbiBzaGFyZSB0aGUgZmluYWxpemVkIHNjaGVkdWxlLicsXG4gICAgd2h5V3Jvbmc6ICdTZW5kaW5nIG91dCByb3V0aW5lIGNvcGllcyBpcyBhIGNsYXNzaWMgRGVsZWdhdGUgdGFzayEnLFxuICAgIGxhdW5jaFZhbHVlOiAyLFxuICAgIGVuZXJneUNvc3Q6IDUsXG4gICAgbm9ybWFsTWludXRlczogMTUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDYwLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aHVfNCcsXG4gICAgZGF5OiAzLFxuICAgIHRpdGxlOiAnUmV2aWV3IHN1cnByaXNlIFwibmljZS10by1oYXZlXCIgZXh0cmEgbWFzY290IGlkZWEnLFxuICAgIHNlbmRlcjogJ0lkZWEgVGhyZWFkIFx1MDBCNyAxOjEwIFBNJyxcbiAgICB0YWc6ICdTY29wZSBDcmVlcCcsXG4gICAgZHVyYXRpb25MYWJlbDogJzUwbSB0cmFwJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdkZWNsaW5lJyxcbiAgICB3aHlDb3JyZWN0OiAnU2F2ZWQgdGhlIGxhdW5jaCBmcm9tIGxhc3QtbWludXRlIHNjb3BlIGNyZWVwIHdpdGggYSBraW5kIG5vdGUhJyxcbiAgICB3aHlXcm9uZzogJ0NoYXNpbmcgZXh0cmEgc2NvcGUtY3JlZXAgaWRlYXMgdGhlIGRheSBiZWZvcmUgbGF1bmNoIGRyYWlucyB5b3VyIGNsb2NrIScsXG4gICAgcG9saXRlUmVwbHk6ICdcIkZ1biBpZGVhISBMZXRcXCdzIHNhdmUgaXQgZm9yIFZlcnNpb24gMiBzbyBGcmlkYXlcXCdzIGxhdW5jaCBzaGlwcyBzbW9vdGhseSBvbiB0aW1lLlwiJyxcbiAgICBpc1RyaXZpYWxQaW5nOiB0cnVlLFxuICAgIGxhdW5jaFZhbHVlOiAyLFxuICAgIGVuZXJneUNvc3Q6IDQsXG4gICAgbm9ybWFsTWludXRlczogMTIsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDc1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aHVfNScsXG4gICAgZGF5OiAzLFxuICAgIHRpdGxlOiAnU2lnbiBvZmYgb24gZmluYWwgc2FmZXR5ICYgcHJpdmFjeSBjaGVja2xpc3QnLFxuICAgIHNlbmRlcjogJ1NjaG9vbCBSZXZpZXcgXHUwMEI3IDI6MTUgUE0nLFxuICAgIHRhZzogJ0R1ZSBUb2RheScsXG4gICAgZHVyYXRpb25MYWJlbDogJzMwbScsXG4gICAgY29ycmVjdFF1YWRyYW50OiAnZG9fbm93JyxcbiAgICB3aHlDb3JyZWN0OiAnQ2xlYXJlZCB0aGUgb2ZmaWNpYWwgc2lnbi1vZmYgcmlnaHQgb24gdGltZSEnLFxuICAgIHdoeVdyb25nOiAnTGF1bmNoIGNhbm5vdCBnbyBsaXZlIHdpdGhvdXQgdGhpcyB0b2RheVx1MjAxNGl0IGJlbG9uZ3MgaW4gRG8gTm93IScsXG4gICAgbGF1bmNoVmFsdWU6IDUsXG4gICAgZW5lcmd5Q29zdDogOSxcbiAgICBub3JtYWxNaW51dGVzOiA0MCxcbiAgICBwZW5hbHR5TWludXRlczogNjUsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gRlJJREFZIChEYXkgNCBcdTIwMTQgTGF1bmNoIERheSBTcHJpbnQpIFx1MjAxNCA1IGNhcmRzID09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2ZyaV8xJyxcbiAgICBkYXk6IDQsXG4gICAgdGl0bGU6ICdGaW5hbCA5MG0gcG9saXNoICYgbGF1bmNoIGNoZWNrbGlzdCBsb2NrJyxcbiAgICBzZW5kZXI6ICdMYXVuY2ggTGVhZCBcdTAwQjcgOTowNSBBTScsXG4gICAgdGFnOiAnRGVlcCBXb3JrJyxcbiAgICBkdXJhdGlvbkxhYmVsOiAnMS41aHIgYmxvY2snLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ3NjaGVkdWxlJyxcbiAgICB3aHlDb3JyZWN0OiAnRmluYWwgZGVlcC1mb2N1cyBibG9jayBzZWN1cmVkISBUaGUgRmxhZ3NoaXAgTGF1bmNoIGlzIGFsbW9zdCByZWFkeSEnLFxuICAgIHdoeVdyb25nOiAnR2l2ZSB5b3VyIGZpbmFsIHBvbGlzaCBhIHByb3RlY3RlZCBEZWVwIFdvcmsgYmxvY2sgb24gRnJpZGF5XFwncyBjYWxlbmRhciEnLFxuICAgIGxhdW5jaFZhbHVlOiAxMSxcbiAgICBlbmVyZ3lDb3N0OiAxMCxcbiAgICBub3JtYWxNaW51dGVzOiAyNSxcbiAgICBwZW5hbHR5TWludXRlczogNjUsXG4gICAgY2FsZW5kYXJUaXRsZTogJ0ZpbmFsIFBvbGlzaCBMb2NrJyxcbiAgICBjYWxlbmRhckhvdXJzOiAxLjUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZyaV8yJyxcbiAgICBkYXk6IDQsXG4gICAgdGl0bGU6ICdQYXRjaCBsYXN0LW1pbnV0ZSBtb2JpbGUgYnV0dG9uIG92ZXJsYXAnLFxuICAgIHNlbmRlcjogJ0xhdW5jaCBRQSBcdTAwQjcgMTA6MjAgQU0nLFxuICAgIHRhZzogJ1VyZ2VudCBGaXgnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICczNW0nLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ2RvX25vdycsXG4gICAgd2h5Q29ycmVjdDogJ0ZpeGVkIGNsZWFubHkgYmVmb3JlIGxpZnRvZmYhIENhbG0gdW5kZXIgcHJlc3N1cmUuJyxcbiAgICB3aHlXcm9uZzogJ0EgbGF1bmNoLWRheSBVSSBidWcgaXMgVXJnZW50ICsgSW1wb3J0YW50IFx1MjAxNCBEbyBOb3chJyxcbiAgICBsYXVuY2hWYWx1ZTogNSxcbiAgICBlbmVyZ3lDb3N0OiAxMCxcbiAgICBub3JtYWxNaW51dGVzOiA0NSxcbiAgICBwZW5hbHR5TWludXRlczogNjUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZyaV8zJyxcbiAgICBkYXk6IDQsXG4gICAgdGl0bGU6ICdTZXQgdXAgd2VsY29tZSB0YWJsZSAmIFFSIGZseWVycycsXG4gICAgc2VuZGVyOiAnTGF1bmNoIENyZXcgXHUwMEI3IDExOjMwIEFNJyxcbiAgICB0YWc6ICdMb2dpc3RpY3MnLFxuICAgIGR1cmF0aW9uTGFiZWw6ICcyNW0nLFxuICAgIGNvcnJlY3RRdWFkcmFudDogJ2RlbGVnYXRlJyxcbiAgICB3aHlDb3JyZWN0OiAnTGF1bmNoIENyZXcgaGFzIHRoZSB0YWJsZSBjb3ZlcmVkIHdoaWxlIHlvdSBzdGVlciBsaWZ0b2ZmIScsXG4gICAgd2h5V3Jvbmc6ICdUYWJsZSBzZXR1cCBpcyB1cmdlbnQgZXZlbnQgbG9naXN0aWNzXHUyMDE0RGVsZWdhdGUgaXQgdG8gdGhlIGNyZXchJyxcbiAgICBsYXVuY2hWYWx1ZTogMixcbiAgICBlbmVyZ3lDb3N0OiA1LFxuICAgIG5vcm1hbE1pbnV0ZXM6IDE1LFxuICAgIHBlbmFsdHlNaW51dGVzOiA2MCxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnJpXzQnLFxuICAgIGRheTogNCxcbiAgICB0aXRsZTogJ0Fuc3dlciBcInF1aWNrXCIgY2hhdCBhYm91dCBuZXh0IHF1YXJ0ZXJcXCdzIGxvZ28nLFxuICAgIHNlbmRlcjogJ1JhbmRvbSBQaW5nIFx1MDBCNyAxMjo0NSBQTScsXG4gICAgdGFnOiAnTm9pc3kgUGluZycsXG4gICAgZHVyYXRpb25MYWJlbDogJzQ1bSB0cmFwJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdkZWNsaW5lJyxcbiAgICB3aHlDb3JyZWN0OiAnTm90IHRvZGF5ISBZb3UgcHJvdGVjdGVkIExhdW5jaCBEYXkgd2l0aCBhIHBvbGl0ZSByZXBseS4nLFxuICAgIHdoeVdyb25nOiAnTmV4dCBxdWFydGVyXFwncyBsb2dvIGlzIE5PVCBmb3IgTGF1bmNoIERheVx1MjAxNHRoYXQgcGluZyBzdG9sZSBwcmVjaW91cyBtaW51dGVzIScsXG4gICAgcG9saXRlUmVwbHk6ICdcIlNoaXBwaW5nIG91ciBmbGFnc2hpcCBsYXVuY2ggcmlnaHQgbm93XHUyMDE0bGV0XFwncyBjaGF0IGxvZ28gaWRlYXMgTW9uZGF5IVwiJyxcbiAgICBpc1RyaXZpYWxQaW5nOiB0cnVlLFxuICAgIGxhdW5jaFZhbHVlOiAyLFxuICAgIGVuZXJneUNvc3Q6IDQsXG4gICAgbm9ybWFsTWludXRlczogMTIsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDc1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdmcmlfNScsXG4gICAgZGF5OiA0LFxuICAgIHRpdGxlOiAnUHJlc3MgdGhlIEZsYWdzaGlwIExhdW5jaCBwdWJsaXNoICYgZGVicmllZicsXG4gICAgc2VuZGVyOiAnTWlzc2lvbiBDb250cm9sIFx1MDBCNyAyOjAwIFBNJyxcbiAgICB0YWc6ICdMYXVuY2ghJyxcbiAgICBkdXJhdGlvbkxhYmVsOiAnMzBtJyxcbiAgICBjb3JyZWN0UXVhZHJhbnQ6ICdkb19ub3cnLFxuICAgIHdoeUNvcnJlY3Q6ICdMSUZUT0ZGISBZb3Ugc2hpcHBlZCB0aGUgRmxhZ3NoaXAgTGF1bmNoIGNhbG1seSBhbmQgb24gdGltZSEnLFxuICAgIHdoeVdyb25nOiAnSXQgaXMgbGF1bmNoIHRpbWUhIFB1Ymxpc2hpbmcgdGhlIEZsYWdzaGlwIExhdW5jaCBpcyBVcmdlbnQgKyBJbXBvcnRhbnQgXHUyMDE0IERvIE5vdyEnLFxuICAgIGxhdW5jaFZhbHVlOiA2LFxuICAgIGVuZXJneUNvc3Q6IDgsXG4gICAgbm9ybWFsTWludXRlczogMzUsXG4gICAgcGVuYWx0eU1pbnV0ZXM6IDYwLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlUHJvZmlsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBQUk9GSUxFX0tFWSA9ICdkZWVwX3dvcmtfbWF0cml4X3Byb2ZpbGUnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9QUk9GSUxFOiBTYXZlUHJvZmlsZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICB3ZWVrc1NoaXBwZWQ6IDAsXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZmlsZSgpOiBQcm9taXNlPFNhdmVQcm9maWxlPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVQcm9maWxlPiB8IG51bGw+KFBST0ZJTEVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1BST0ZJTEUgfTtcbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTY29yZSkgPyBOdW1iZXIocmF3LmJlc3RTY29yZSkgOiAwLFxuICAgIHdlZWtzU2hpcHBlZDogTnVtYmVyLmlzRmluaXRlKHJhdy53ZWVrc1NoaXBwZWQpID8gTnVtYmVyKHJhdy53ZWVrc1NoaXBwZWQpIDogMCxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihyYXcudHV0b3JpYWxDb21wbGV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2ZpbGUocHJvZmlsZTogU2F2ZVByb2ZpbGUpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlKFBST0ZJTEVfS0VZLCB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBiZXN0U2NvcmU6IE1hdGgubWF4KDAsIE1hdGgucm91bmQocHJvZmlsZS5iZXN0U2NvcmUpKSxcbiAgICB3ZWVrc1NoaXBwZWQ6IE1hdGgubWF4KDAsIE1hdGgucm91bmQocHJvZmlsZS53ZWVrc1NoaXBwZWQpKSxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihwcm9maWxlLnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgfSk7XG59XG4iLCAiaW1wb3J0IHsgc291bmQgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERlc2tDYW52YXNGWCB9IGZyb20gJy4vY2FudmFzRngnO1xuaW1wb3J0IHtcbiAgQ09OQ0VQVFMsXG4gIERBWV9GVUxMX05BTUVTLFxuICBEQVlfTkFNRVMsXG4gIERBWV9USEVNRVMsXG4gIE1FVEVSX1RPT0xUSVBTLFxuICBRVUFEUkFOVF9CWV9JRCxcbiAgUVVBRFJBTlRfTElTVCxcbiAgVFVUT1JJQUxfQ0FSRFMsXG4gIFRVVE9SSUFMX1NURVBTLFxuICBXRUVLX0NBUkRTLFxufSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgREVGQVVMVF9QUk9GSUxFLCBsb2FkUHJvZmlsZSwgc2F2ZVByb2ZpbGUgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUge1xuICBDYWxlbmRhckJsb2NrLFxuICBDb25jZXB0TW9kYWwsXG4gIEVuZFJlYXNvbixcbiAgR2FtZVB1YmxpY1N0YXRlLFxuICBRdWFkcmFudElkLFxuICBTYXZlUHJvZmlsZSxcbiAgU2NyZWVuU3RhdGUsXG4gIFRhc2tDYXJkLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgTUFYX0NMT0NLX01JTlVURVMgPSA0ODA7IC8vIDk6MDAgQU0gdG8gNTowMCBQTSAoOCBob3VycyA9IDQ4MCBtaW5zKVxuY29uc3QgTUFYX0VORVJHWSA9IDEwMDtcbmNvbnN0IE1BWF9DT0ZGRUVfQ0hBUkdFUyA9IDM7XG5jb25zdCBDT0ZGRUVfUkVGSUxMID0gMjg7XG5jb25zdCBMQVVOQ0hfVEFSR0VUID0gMTAwO1xuXG5mdW5jdGlvbiBmb3JtYXRDbG9jayhtaW51dGVzRnJvbU5pbmU6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig2MDAsIE1hdGgucm91bmQobWludXRlc0Zyb21OaW5lKSkpO1xuICBjb25zdCB0b3RhbE1pbnV0ZXMgPSA5ICogNjAgKyBjbGFtcGVkO1xuICBjb25zdCBoMjQgPSBNYXRoLmZsb29yKHRvdGFsTWludXRlcyAvIDYwKTtcbiAgY29uc3QgbWlucyA9IHRvdGFsTWludXRlcyAlIDYwO1xuICBjb25zdCBwZXJpb2QgPSBoMjQgPj0gMTIgPyAnUE0nIDogJ0FNJztcbiAgY29uc3QgaDEyID0gaDI0ID4gMTIgPyBoMjQgLSAxMiA6IGgyNCA9PT0gMCA/IDEyIDogaDI0O1xuICByZXR1cm4gYCR7aDEyfToke21pbnMudG9TdHJpbmcoKS5wYWRTdGFydCgyLCAnMCcpfSAke3BlcmlvZH1gO1xufVxuXG5jbGFzcyBEZWVwV29ya01hdHJpeEdhbWUge1xuICBwcml2YXRlIGZ4OiBEZXNrQ2FudmFzRlg7XG4gIHByaXZhdGUgcHJvZmlsZTogU2F2ZVByb2ZpbGUgPSB7IC4uLkRFRkFVTFRfUFJPRklMRSB9O1xuXG4gIC8vIENvcmUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkYXlJbmRleCA9IDA7IC8vIDAuLjQgKE1vbi4uRnJpKVxuICBwcml2YXRlIGNsb2NrTWludXRlcyA9IDA7XG4gIHByaXZhdGUgZW5lcmd5ID0gTUFYX0VORVJHWTtcbiAgcHJpdmF0ZSBsYXVuY2hQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGNvZmZlZUNoYXJnZXMgPSAwO1xuICBwcml2YXRlIGRlZXBXb3JrVG90YWwgPSAwO1xuICBwcml2YXRlIGRlZXBXb3JrVG93YXJkc0NvZmZlZSA9IDA7XG4gIHByaXZhdGUgcG9saXRlRGVjbGluZXMgPSAwO1xuICBwcml2YXRlIGNvcnJlY3RTb3J0cyA9IDA7XG4gIHByaXZhdGUgd3JvbmdTb3J0cyA9IDA7XG4gIHByaXZhdGUgZW5kUmVhc29uOiBFbmRSZWFzb24gfCBudWxsID0gbnVsbDtcblxuICAvLyBUdXRvcmlhbCAmIGNvbmNlcHRzXG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDtcbiAgcHJpdmF0ZSBzaG93bkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgYWN0aXZlTW9kYWxDYWxsYmFjazogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG5cbiAgLy8gQ2FyZHMgJiBjYWxlbmRhclxuICBwcml2YXRlIGluYm94Q2FyZHM6IFRhc2tDYXJkW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZENhcmRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc29ydGVkVG9kYXk6IFJlY29yZDxRdWFkcmFudElkLCBUYXNrQ2FyZFtdPiA9IHtcbiAgICBkb19ub3c6IFtdLFxuICAgIHNjaGVkdWxlOiBbXSxcbiAgICBkZWxlZ2F0ZTogW10sXG4gICAgZGVjbGluZTogW10sXG4gIH07XG4gIHByaXZhdGUgY2FsZW5kYXJCbG9ja3M6IENhbGVuZGFyQmxvY2tbXSA9IFtdO1xuXG4gIC8vIFBvaW50ZXIgZHJhZyBzdGF0ZVxuICBwcml2YXRlIGRyYWdnaW5nQ2FyZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBob3ZlcmVkUXVhZHJhbnQ6IFF1YWRyYW50SWQgfCBudWxsID0gbnVsbDtcblxuICAvLyBBbmltYXRpb24gbG9vcFxuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuXG4gIC8vIERPTSByZWZzXG4gIHByaXZhdGUgaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbGFubmVyQm9hcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhbm5lci1ib2FyZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b29sdGlwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbHRpcC1wb3BvdmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZHJhZ0dob3N0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYWctZ2hvc3QnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZERheVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRheS1waWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRGF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRheS10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlLWxhYmVsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGF1bmNoVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGF1bmNoLXZhbHVlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGF1bmNoRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYXVuY2gtZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZXJneVZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZXJneS12YWx1ZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZXJneUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5lcmd5LWZpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbG9ja0NhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xvY2stY2FyZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsb2NrVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xvY2stdmFsdWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbG9ja0ZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xvY2stZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvZmZlZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2ZmZWUtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY29mZmVlQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29mZmVlLWNvdW50JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGd1aWRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaW5ib3hDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbmJveC1jb3VudCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtaGludCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFN0ZXBOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtbnVtJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0TGluZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbGluZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGluYm94TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbmJveC1saXN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcXVhZHJhbnRHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3F1YWRyYW50LWdyaWQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYWxlbmRhckdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsZW5kYXItZ3JpZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJveCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stbGFiZWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcHJvZmlsZVN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb2ZpbGUtc3RhdHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0QmVzdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYmVzdC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRXZWVrcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXdlZWtzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2tpcFR1dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdza2lwLXR1dC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsQXZhdGFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWF2YXRhcicpIGFzIEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYm9keScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsVGFrZWF3YXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGFrZWF3YXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEV4YW1wbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZXhhbXBsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsU3RhdHNHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN0YXRzLWdyaWQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFByaW1hcnlCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcHJpbWFyeS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFNlY29uZGFyeUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1zZWNvbmRhcnktYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgYmdDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmctY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3QgZnhDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZngtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5meCA9IG5ldyBEZXNrQ2FudmFzRlgoYmdDYW52YXMsIGZ4Q2FudmFzKTtcblxuICAgIHRoaXMuYnVpbGRRdWFkcmFudFNsb3RzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VIaW50KCk7XG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVByb2ZpbGUoKTtcblxuICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5sb29wKHRoaXMubGFzdFRzKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVByb2ZpbGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5wcm9maWxlID0gYXdhaXQgbG9hZFByb2ZpbGUoKTtcbiAgICBpZiAodGhpcy5wcm9maWxlLmJlc3RTY29yZSA+IDAgfHwgdGhpcy5wcm9maWxlLndlZWtzU2hpcHBlZCA+IDApIHtcbiAgICAgIHRoaXMuc3RhdEJlc3RTY29yZS50ZXh0Q29udGVudCA9IGBCZXN0IFNjb3JlOiAke3RoaXMucHJvZmlsZS5iZXN0U2NvcmV9YDtcbiAgICAgIHRoaXMuc3RhdFdlZWtzLnRleHRDb250ZW50ID0gYFdlZWtzIFNoaXBwZWQ6ICR7dGhpcy5wcm9maWxlLndlZWtzU2hpcHBlZH1gO1xuICAgICAgdGhpcy5wcm9maWxlU3RhdHMuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLnByb2ZpbGUudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSAnU3RhcnQgTmV3IFdlZWsnO1xuICAgICAgdGhpcy5za2lwVHV0QnRuLnRleHRDb250ZW50ID0gJ1JlcGxheSBHdWlkZWQgRHJ5IFJ1bic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VIaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuY29udHJvbEhpbnQudGV4dENvbnRlbnQgPSBpc0NvYXJzZVxuICAgICAgPyAnRHJhZyBhIGNhcmQgb3IgdGFwIGEgY2FyZCwgdGhlbiB0YXAgYSBxdWFkcmFudCdcbiAgICAgIDogJ0RyYWcgYSBjYXJkIG9yIGNsaWNrIGEgcXVhZHJhbnQgKEtleXMgMVx1MjAxMzQpJztcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRRdWFkcmFudFNsb3RzKCk6IHZvaWQge1xuICAgIHRoaXMucXVhZHJhbnRHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcSBvZiBRVUFEUkFOVF9MSVNUKSB7XG4gICAgICBjb25zdCBzbG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzbG90LmNsYXNzTmFtZSA9ICdxdWFkcmFudC1zbG90JztcbiAgICAgIHNsb3QuZGF0YXNldC5xdWFkcmFudCA9IHEuaWQ7XG4gICAgICBzbG90LnN0eWxlLnNldFByb3BlcnR5KCctLXEtYWNjZW50JywgcS5hY2NlbnQpO1xuICAgICAgc2xvdC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1xLWJnJywgcS5iZyk7XG4gICAgICBzbG90LnN0eWxlLnNldFByb3BlcnR5KCctLXEtYm9yZGVyJywgcS5ib3JkZXIpO1xuICAgICAgc2xvdC5zZXRBdHRyaWJ1dGUoJ3JvbGUnLCAnYnV0dG9uJyk7XG4gICAgICBzbG90LnNldEF0dHJpYnV0ZSgndGFiaW5kZXgnLCAnMCcpO1xuICAgICAgc2xvdC5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBgJHtxLnRpdGxlfTogJHtxLmJhZGdlfWApO1xuXG4gICAgICBzbG90LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInEtaGVhZGVyXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInEtdGl0bGUtd3JhcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJxLWJhZGdlXCI+JHtxLmJhZGdlfTwvc3Bhbj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJxLXRpdGxlXCI+JHtxLnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJxLWNvbnRyb2xzXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInEta2V5XCI+JHtxLnNob3J0Y3V0fTwvc3Bhbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwidGlwLWJ0blwiIGRhdGEtcXVhZHJhbnQtdGlwPVwiJHtxLmlkfVwiIGFyaWEtbGFiZWw9XCIke3EudGl0bGV9IGluZm9cIj4/PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicS1kZXNjXCI+JHtxLnNob3J0RGVzY308L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInEtY2hpcHNcIiBpZD1cImNoaXBzLSR7cS5pZH1cIj48L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIHNsb3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudDtcbiAgICAgICAgaWYgKHRhcmdldC5jbG9zZXN0KCcudGlwLWJ0bicpKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLm1vZGFsT3BlbiB8fCAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyAmJiB0aGlzLnNjcmVlbiAhPT0gJ3R1dG9yaWFsJykpIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDYXJkSWQpIHtcbiAgICAgICAgICBjb25zdCByZWN0ID0gc2xvdC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgICB0aGlzLnNvcnRDYXJkKHRoaXMuc2VsZWN0ZWRDYXJkSWQsIHEuaWQsIHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUsIHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjQ1KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucXVhZHJhbnRHcmlkLmFwcGVuZENoaWxkKHNsb3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5meC5yZXNpemUoKTtcbiAgICAgIHRoaXMudXBkYXRlRGV2aWNlSGludCgpO1xuICAgICAgdGhpcy5oaWRlVG9vbHRpcCgpO1xuICAgIH0pO1xuXG4gICAgLy8gVGl0bGUgYnV0dG9uc1xuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHNvdW5kLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIHNvdW5kLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICBjb25zdCBza2lwID0gdGhpcy5wcm9maWxlLnR1dG9yaWFsQ29tcGxldGVkO1xuICAgICAgdGhpcy5zdGFydFdlZWsoc2tpcCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNraXBUdXRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHNvdW5kLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIHNvdW5kLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICBjb25zdCBza2lwID0gIXRoaXMucHJvZmlsZS50dXRvcmlhbENvbXBsZXRlZDtcbiAgICAgIHRoaXMuc3RhcnRXZWVrKHNraXApO1xuICAgIH0pO1xuXG4gICAgLy8gSFVEIGJ1dHRvbnNcbiAgICB0aGlzLmNvZmZlZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgc291bmQuaW5pdEFuZFVubG9jaygpO1xuICAgICAgdGhpcy51c2VDb2ZmZWVCcmVhaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBzb3VuZC5pbml0QW5kVW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24obXV0ZWQpO1xuICAgICAgaWYgKCFtdXRlZCkgc291bmQucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmd1aWRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBzb3VuZC5pbml0QW5kVW5sb2NrKCk7XG4gICAgICBzb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zaG93Q29uY2VwdE1vZGFsKHtcbiAgICAgICAgaWQ6ICdxdWlja19ndWlkZScsXG4gICAgICAgIGJhZGdlOiAnUGxhbm5lciBRdWljayBHdWlkZScsXG4gICAgICAgIHRpdGxlOiAnSG93IHRvIE1hc3RlciB0aGUgTWF0cml4JyxcbiAgICAgICAgYm9keTogJ0RyYWcgb3IgdGFwIGVhY2ggaW5ib3ggY2FyZCBpbnRvIHRoZSByaWdodCBFaXNlbmhvd2VyIFF1YWRyYW50LiBHdWFyZGluZyBcIlNjaGVkdWxlIERlZXAgV29ya1wiIGJsb2NrcyBmaWxscyB5b3VyIEZsYWdzaGlwIExhdW5jaCBNZXRlciBhbmQgZWFybnMgQ2FsbSBDb2ZmZWUgQnJlYWtzICgrMjggRW5lcmd5KSEnLFxuICAgICAgICB0YWtlQXdheTogJ1dhdGNoIG91dCBmb3Igbm9pc3kgXCJxdWlja1wiIHBpbmdzIFx1MjAxNCBwdXR0aW5nIHRoZW0gaW4gRG8gTm93IG9yIFNjaGVkdWxlIHdhc3RlcyB5b3VyIE9mZmljZSBDbG9jayEnLFxuICAgICAgICBleGFtcGxlOiAnU2hvcnRjdXRzOiBLZXlzIDFcdTIwMTM0IHNvcnQgdGhlIHNlbGVjdGVkIGNhcmQgXHUwMEI3IFByZXNzIEMgZm9yIGEgQ2FsbSBDb2ZmZWUgQnJlYWsgXHUwMEI3IFByZXNzIE0gdG8gbXV0ZS4nLFxuICAgICAgICBidXR0b25MYWJlbDogJ0JhY2sgdG8gUGxhbm5lcicsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIE1vZGFsIHByaW1hcnkgYnV0dG9uXG4gICAgdGhpcy5tb2RhbFByaW1hcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHNvdW5kLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIHNvdW5kLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmRpc21pc3NNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMubW9kYWxPcGVuKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBzb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICAgIHRoaXMuZGlzbWlzc01vZGFsKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdm9pZCBzb3VuZC5pbml0QW5kVW5sb2NrKCk7XG4gICAgICAgICAgc291bmQucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0V2Vlayh0aGlzLnByb2ZpbGUudHV0b3JpYWxDb21wbGV0ZWQpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgICAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnICYmIHRoaXMuc2NyZWVuICE9PSAndHV0b3JpYWwnKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGtleU1hcDogUmVjb3JkPHN0cmluZywgUXVhZHJhbnRJZD4gPSB7XG4gICAgICAgICcxJzogJ2RvX25vdycsXG4gICAgICAgICcyJzogJ3NjaGVkdWxlJyxcbiAgICAgICAgJzMnOiAnZGVsZWdhdGUnLFxuICAgICAgICAnNCc6ICdkZWNsaW5lJyxcbiAgICAgIH07XG4gICAgICBpZiAoa2V5TWFwW2Uua2V5XSAmJiB0aGlzLnNlbGVjdGVkQ2FyZElkKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgY29uc3QgcUlkID0ga2V5TWFwW2Uua2V5XTtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMucXVhZHJhbnRHcmlkLnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXF1YWRyYW50PVwiJHtxSWR9XCJdYCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgICBjb25zdCByZWN0ID0gc2xvdD8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIHRoaXMuc29ydENhcmQoXG4gICAgICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZCxcbiAgICAgICAgICBxSWQsXG4gICAgICAgICAgcmVjdCA/IHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUgOiB3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSxcbiAgICAgICAgICByZWN0ID8gcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNDUgOiB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjUsXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnYycgfHwgZS5rZXkgPT09ICdDJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudXNlQ29mZmVlQnJlYWsoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIG1vdmUgLyB1cCBmb3Igc21vb3RoIGRyYWctYW5kLWRyb3BcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4gdGhpcy5vblBvaW50ZXJNb3ZlKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGUpID0+IHRoaXMub25Qb2ludGVyVXAoZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgKCkgPT4gdGhpcy5jYW5jZWxEcmFnKCkpO1xuXG4gICAgLy8gVG9vbHRpcHMgKGhvdmVyICsgdGFwIG9uIGA/YCBidXR0b25zKVxuICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJvdmVyJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50O1xuICAgICAgY29uc3QgdGlwVHJpZ2dlciA9IHRhcmdldC5jbG9zZXN0KCdbZGF0YS10b29sdGlwLWtleV0sIFtkYXRhLXF1YWRyYW50LXRpcF0nKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoIXRpcFRyaWdnZXIpIHJldHVybjtcbiAgICAgIGlmIChlLnBvaW50ZXJUeXBlID09PSAndG91Y2gnKSByZXR1cm47XG4gICAgICB0aGlzLnNob3dUb29sdGlwRm9yKHRpcFRyaWdnZXIpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm91dCcsIChlKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGlmICh0YXJnZXQuY2xvc2VzdCgnW2RhdGEtdG9vbHRpcC1rZXldLCBbZGF0YS1xdWFkcmFudC10aXBdJykpIHtcbiAgICAgICAgdGhpcy5oaWRlVG9vbHRpcCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBjb25zdCBidG4gPSB0YXJnZXQuY2xvc2VzdCgnLnRpcC1idG4nKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoYnRuKSB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHNvdW5kLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2hvd1Rvb2x0aXBGb3IoYnRuKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaGlkZVRvb2x0aXAoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1Rvb2x0aXBGb3IoZWw6IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgY29uc3QgbWV0ZXJLZXkgPSBlbC5kYXRhc2V0LnRvb2x0aXBLZXkgYXMga2V5b2YgdHlwZW9mIE1FVEVSX1RPT0xUSVBTIHwgdW5kZWZpbmVkO1xuICAgIGNvbnN0IHF1YWRLZXkgPSBlbC5kYXRhc2V0LnF1YWRyYW50VGlwIGFzIFF1YWRyYW50SWQgfCB1bmRlZmluZWQ7XG4gICAgY29uc3QgdGV4dCA9IG1ldGVyS2V5ID8gTUVURVJfVE9PTFRJUFNbbWV0ZXJLZXldIDogcXVhZEtleSA/IFFVQURSQU5UX0JZX0lEW3F1YWRLZXldLnRvb2x0aXAgOiAnJztcbiAgICBpZiAoIXRleHQpIHJldHVybjtcblxuICAgIHRoaXMudG9vbHRpcEVsLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLnRvb2x0aXBFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IHJlY3QgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB0aXBSZWN0ID0gdGhpcy50b29sdGlwRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgbGV0IGxlZnQgPSByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41IC0gdGlwUmVjdC53aWR0aCAqIDAuNTtcbiAgICBsZXQgdG9wID0gcmVjdC5ib3R0b20gKyAxMDtcblxuICAgIGlmIChsZWZ0IDwgMTIpIGxlZnQgPSAxMjtcbiAgICBpZiAobGVmdCArIHRpcFJlY3Qud2lkdGggPiB3aW5kb3cuaW5uZXJXaWR0aCAtIDEyKSB7XG4gICAgICBsZWZ0ID0gd2luZG93LmlubmVyV2lkdGggLSB0aXBSZWN0LndpZHRoIC0gMTI7XG4gICAgfVxuICAgIGlmICh0b3AgKyB0aXBSZWN0LmhlaWdodCA+IHdpbmRvdy5pbm5lckhlaWdodCAtIDEyKSB7XG4gICAgICB0b3AgPSByZWN0LnRvcCAtIHRpcFJlY3QuaGVpZ2h0IC0gMTA7XG4gICAgfVxuXG4gICAgdGhpcy50b29sdGlwRWwuc3R5bGUubGVmdCA9IGAke01hdGgucm91bmQobGVmdCl9cHhgO1xuICAgIHRoaXMudG9vbHRpcEVsLnN0eWxlLnRvcCA9IGAke01hdGgucm91bmQoTWF0aC5tYXgoMTIsIHRvcCkpfXB4YDtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZVRvb2x0aXAoKTogdm9pZCB7XG4gICAgdGhpcy50b29sdGlwRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PSBHQU1FIEZMT1cgPT09PT09PT09PT09PT09PT1cbiAgcHVibGljIHN0YXJ0V2Vlayhza2lwVHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucGxhbm5lckJvYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5kYXlJbmRleCA9IDA7XG4gICAgdGhpcy5jbG9ja01pbnV0ZXMgPSAwO1xuICAgIHRoaXMuZW5lcmd5ID0gTUFYX0VORVJHWTtcbiAgICB0aGlzLmxhdW5jaFByb2dyZXNzID0gMDtcbiAgICB0aGlzLmNvZmZlZUNoYXJnZXMgPSAwO1xuICAgIHRoaXMuZGVlcFdvcmtUb3RhbCA9IDA7XG4gICAgdGhpcy5kZWVwV29ya1Rvd2FyZHNDb2ZmZWUgPSAwO1xuICAgIHRoaXMucG9saXRlRGVjbGluZXMgPSAwO1xuICAgIHRoaXMuY29ycmVjdFNvcnRzID0gMDtcbiAgICB0aGlzLndyb25nU29ydHMgPSAwO1xuICAgIHRoaXMuZW5kUmVhc29uID0gbnVsbDtcbiAgICB0aGlzLmNhbGVuZGFyQmxvY2tzID0gW107XG4gICAgdGhpcy5zaG93bkNvbmNlcHRzLmNsZWFyKCk7XG5cbiAgICBpZiAoc2tpcFR1dG9yaWFsKSB7XG4gICAgICB0aGlzLnN0YXJ0RGF5KDAsIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXJ0VHV0b3JpYWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0VHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndHV0b3JpYWwnO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLmNsb2NrTWludXRlcyA9IDA7XG4gICAgdGhpcy5lbmVyZ3kgPSBNQVhfRU5FUkdZO1xuICAgIHRoaXMubGF1bmNoUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuY2xlYXJTb3J0ZWRUb2RheSgpO1xuICAgIHRoaXMuaW5ib3hDYXJkcyA9IFsuLi5UVVRPUklBTF9DQVJEU107XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IHRoaXMuaW5ib3hDYXJkc1swXT8uaWQgPz8gbnVsbDtcblxuICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAnQ29hY2ggTWF5YScsXG4gICAgICAnVHJ5IHNvcnRpbmcgdGhlc2UgNCB3YXJtLXVwIGVtYWlscyEgRm9sbG93IHRoZSBnbG93aW5nIHF1YWRyYW50IGhpZ2hsaWdodC4nLFxuICAgICAgJ25ldXRyYWwnLFxuICAgICk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnREYXkoZGF5SWR4OiBudW1iZXIsIHNob3dDb25jZXB0ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZGF5SW5kZXggPSBkYXlJZHg7XG4gICAgdGhpcy5jbG9ja01pbnV0ZXMgPSAwO1xuICAgIHRoaXMuY2xlYXJTb3J0ZWRUb2RheSgpO1xuICAgIHRoaXMuaW5ib3hDYXJkcyA9IFdFRUtfQ0FSRFMuZmlsdGVyKChjKSA9PiBjLmRheSA9PT0gZGF5SWR4KTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gdGhpcy5pbmJveENhcmRzWzBdPy5pZCA/PyBudWxsO1xuXG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICdDb2FjaCBNYXlhJyxcbiAgICAgIGAke0RBWV9GVUxMX05BTUVTW2RheUlkeF19OiAke0RBWV9USEVNRVNbZGF5SWR4XX0uIEd1YXJkIHlvdXIgRGVlcCBXb3JrIGJsb2NrcyFgLFxuICAgICAgJ25ldXRyYWwnLFxuICAgICk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcblxuICAgIGlmIChzaG93Q29uY2VwdCkge1xuICAgICAgY29uc3QgY29uY2VwdEtleXMgPSBbXG4gICAgICAgICdlaXNlbmhvd2VyX21hdHJpeCcsXG4gICAgICAgICdkZWVwX3dvcmtfYmxvY2tzJyxcbiAgICAgICAgJ3BhcmtpbnNvbnNfbGF3JyxcbiAgICAgICAgJ3NheWluZ19ubycsXG4gICAgICAgICdsYXVuY2hfc3ByaW50JyxcbiAgICAgIF07XG4gICAgICBjb25zdCBrZXkgPSBjb25jZXB0S2V5c1tkYXlJZHhdO1xuICAgICAgaWYgKGtleSAmJiAhdGhpcy5zaG93bkNvbmNlcHRzLmhhcyhrZXkpKSB7XG4gICAgICAgIHRoaXMuc2hvd25Db25jZXB0cy5hZGQoa2V5KTtcbiAgICAgICAgdGhpcy5zaG93Q29uY2VwdE1vZGFsKENPTkNFUFRTW2tleV0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmV0cnlDdXJyZW50RGF5KCk6IHZvaWQge1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoNjAsIHRoaXMuZW5lcmd5ICsgMzUpO1xuICAgIHRoaXMuY2xvY2tNaW51dGVzID0gMDtcbiAgICAvLyBSZW1vdmUgY2FsZW5kYXIgYmxvY2tzIGFkZGVkIG9uIHRoZSByZXRyaWVkIGRheSBzbyBwbGF5ZXIgY2FuIHJlLWVhcm4gdGhlbSBmYWlybHlcbiAgICBjb25zdCByZW1vdmVkQmxvY2tzID0gdGhpcy5jYWxlbmRhckJsb2Nrcy5maWx0ZXIoKGIpID0+IGIuZGF5SW5kZXggPT09IHRoaXMuZGF5SW5kZXgpO1xuICAgIHRoaXMuY2FsZW5kYXJCbG9ja3MgPSB0aGlzLmNhbGVuZGFyQmxvY2tzLmZpbHRlcigoYikgPT4gYi5kYXlJbmRleCAhPT0gdGhpcy5kYXlJbmRleCk7XG4gICAgdGhpcy5sYXVuY2hQcm9ncmVzcyA9IE1hdGgubWF4KDAsIHRoaXMubGF1bmNoUHJvZ3Jlc3MgLSByZW1vdmVkQmxvY2tzLmxlbmd0aCAqIDEwKTtcbiAgICB0aGlzLmVuZFJlYXNvbiA9IG51bGw7XG4gICAgdGhpcy5zdGFydERheSh0aGlzLmRheUluZGV4LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyU29ydGVkVG9kYXkoKTogdm9pZCB7XG4gICAgdGhpcy5zb3J0ZWRUb2RheSA9IHtcbiAgICAgIGRvX25vdzogW10sXG4gICAgICBzY2hlZHVsZTogW10sXG4gICAgICBkZWxlZ2F0ZTogW10sXG4gICAgICBkZWNsaW5lOiBbXSxcbiAgICB9O1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gQ0FSRCBUUklBR0UgTE9HSUMgPT09PT09PT09PT09PT09PT1cbiAgcHVibGljIHNvcnRDYXJkKFxuICAgIGNhcmRJZDogc3RyaW5nLFxuICAgIHF1YWRyYW50OiBRdWFkcmFudElkLFxuICAgIGZ4WCA9IHdpbmRvdy5pbm5lcldpZHRoICogMC41LFxuICAgIGZ4WSA9IHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNDUsXG4gICk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnICYmIHRoaXMuc2NyZWVuICE9PSAndHV0b3JpYWwnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5pbmJveENhcmRzLmZpbmRJbmRleCgoYykgPT4gYy5pZCA9PT0gY2FyZElkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmluYm94Q2FyZHNbaWR4XTtcblxuICAgIC8vIFR1dG9yaWFsIGd1aWRlZCB2YWxpZGF0aW9uXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndHV0b3JpYWwnKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBdO1xuICAgICAgaWYgKHN0ZXAgJiYgKGNhcmQuaWQgIT09IHN0ZXAuY2FyZElkIHx8IHF1YWRyYW50ICE9PSBzdGVwLnRhcmdldFF1YWRyYW50KSkge1xuICAgICAgICBzb3VuZC5wbGF5KCd3cm9uZ19idXp6Jyk7XG4gICAgICAgIHRoaXMuc2hha2VRdWFkcmFudChxdWFkcmFudCk7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soJ0NvYWNoIE1heWEnLCBjYXJkLndoeVdyb25nLCAnd2FybicpO1xuICAgICAgICB0aGlzLmZ4LnNwYXduRmxvYXRpbmdCYWRnZShmeFgsIGZ4WSwgJ1RyeSB0aGUgZ2xvd2luZyBib3ghJywgJyNDOTVBNUEnLCAnI0ZGRjFGMCcpO1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIHNvdW5kLnBsYXkocXVhZHJhbnQgPT09ICdzY2hlZHVsZScgPyAnZGVlcF93b3JrX2NoaW1lJyA6ICdjb3JyZWN0X2NoaW1lJyk7XG4gICAgICB0aGlzLmluYm94Q2FyZHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICB0aGlzLnNvcnRlZFRvZGF5W3F1YWRyYW50XS5wdXNoKGNhcmQpO1xuICAgICAgdGhpcy5meC5zcGF3bkNvbmZldHRpKGZ4WCwgZnhZLCAxOCk7XG4gICAgICB0aGlzLmZ4LnNwYXduRmxvYXRpbmdCYWRnZShmeFgsIGZ4WSwgJ0dyZWF0IFNvcnQhJywgJyMzQzhFNjgnLCAnI0VFRjhGMicpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjaygnQ29hY2ggTWF5YScsIGNhcmQud2h5Q29ycmVjdCwgJ2dvb2QnKTtcblxuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSB0aGlzLmluYm94Q2FyZHNbMF0/LmlkID8/IG51bGw7XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuXG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMucHJvZmlsZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgIHZvaWQgc2F2ZVByb2ZpbGUodGhpcy5wcm9maWxlKTtcbiAgICAgICAgc291bmQucGxheSgnZGF5X2NvbXBsZXRlJyk7XG4gICAgICAgIHRoaXMuc2hvd0NvbmNlcHRNb2RhbChcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2RyeV9ydW5fY29tcGxldGUnLFxuICAgICAgICAgICAgYmFkZ2U6ICdEcnkgUnVuIENvbXBsZXRlIFx1RDgzQ1x1REY4OScsXG4gICAgICAgICAgICB0aXRsZTogJ1lvdVx1MjAxOXJlIFJlYWR5IGZvciBNb25kYXkhJyxcbiAgICAgICAgICAgIGJvZHk6ICdBd2Vzb21lIGpvYiEgWW91IGp1c3Qgc29ydGVkIHlvdXIgZmlyc3QgZW1haWwgYmF0Y2ggdXNpbmcgdGhlIEVpc2VuaG93ZXIgTWF0cml4LiBOb3cgbGV0XHUyMDE5cyB0YWNrbGUgTW9uZGF5IHRocm91Z2ggRnJpZGF5IGFuZCByZWFjaCAxMDAlIG9uIHRoZSBGbGFnc2hpcCBMYXVuY2ggTWV0ZXIhJyxcbiAgICAgICAgICAgIHRha2VBd2F5OiAnUmVtZW1iZXI6IEd1YXJkIFwiU2NoZWR1bGUgRGVlcCBXb3JrXCIgYmxvY2tzIHRvIGZpbGwgdGhlIExhdW5jaCBNZXRlciBhbmQgdW5sb2NrIENhbG0gQ29mZmVlIEJyZWFrcyEnLFxuICAgICAgICAgICAgYnV0dG9uTGFiZWw6ICdCZWdpbiBNb25kYXkhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgICgpID0+IHRoaXMuc3RhcnREYXkoMCwgdHJ1ZSksXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBOb3JtYWwgTW9uZGF5XHUyMDEzRnJpZGF5IGdhbWVwbGF5XG4gICAgY29uc3QgaXNDb3JyZWN0ID0gY2FyZC5jb3JyZWN0UXVhZHJhbnQgPT09IHF1YWRyYW50O1xuICAgIHRoaXMuaW5ib3hDYXJkcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLnNvcnRlZFRvZGF5W3F1YWRyYW50XS5wdXNoKGNhcmQpO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSB0aGlzLmluYm94Q2FyZHNbMF0/LmlkID8/IG51bGw7XG5cbiAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLmNvcnJlY3RTb3J0cyArPSAxO1xuICAgICAgdGhpcy5jbG9ja01pbnV0ZXMgKz0gY2FyZC5ub3JtYWxNaW51dGVzO1xuICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLmVuZXJneSAtIGNhcmQuZW5lcmd5Q29zdCk7XG4gICAgICB0aGlzLnNjb3JlICs9IHF1YWRyYW50ID09PSAnc2NoZWR1bGUnID8gMTUwIDogMTAwO1xuXG4gICAgICBpZiAoY2FyZC5sYXVuY2hWYWx1ZSA+IDApIHtcbiAgICAgICAgdGhpcy5sYXVuY2hQcm9ncmVzcyA9IE1hdGgubWluKExBVU5DSF9UQVJHRVQsIHRoaXMubGF1bmNoUHJvZ3Jlc3MgKyBjYXJkLmxhdW5jaFZhbHVlKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHF1YWRyYW50ID09PSAnc2NoZWR1bGUnKSB7XG4gICAgICAgIHNvdW5kLnBsYXkoJ2RlZXBfd29ya19jaGltZScpO1xuICAgICAgICB0aGlzLmRlZXBXb3JrVG90YWwgKz0gMTtcbiAgICAgICAgdGhpcy5kZWVwV29ya1Rvd2FyZHNDb2ZmZWUgKz0gMTtcbiAgICAgICAgdGhpcy5jYWxlbmRhckJsb2Nrcy5wdXNoKHtcbiAgICAgICAgICBpZDogYGJsa18ke2NhcmQuaWR9XyR7RGF0ZS5ub3coKX1gLFxuICAgICAgICAgIGRheUluZGV4OiB0aGlzLmRheUluZGV4LFxuICAgICAgICAgIHRpdGxlOiBjYXJkLmNhbGVuZGFyVGl0bGUgPz8gY2FyZC50aXRsZSxcbiAgICAgICAgICBob3VyczogY2FyZC5jYWxlbmRhckhvdXJzID8/IDEuNSxcbiAgICAgICAgICBjYXJkSWQ6IGNhcmQuaWQsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmZ4LnNwYXduQ29uZmV0dGkoZnhYLCBmeFksIDI0KTtcbiAgICAgICAgdGhpcy5meC5zcGF3bkZsb2F0aW5nQmFkZ2UoZnhYLCBmeFksIGArJHtjYXJkLmxhdW5jaFZhbHVlfSUgTGF1bmNoIWAsICcjMzU3RTVDJywgJyNFRUY4RjInKTtcblxuICAgICAgICBpZiAodGhpcy5kZWVwV29ya1Rvd2FyZHNDb2ZmZWUgPj0gMikge1xuICAgICAgICAgIHRoaXMuZGVlcFdvcmtUb3dhcmRzQ29mZmVlID0gMDtcbiAgICAgICAgICBpZiAodGhpcy5jb2ZmZWVDaGFyZ2VzIDwgTUFYX0NPRkZFRV9DSEFSR0VTKSB7XG4gICAgICAgICAgICB0aGlzLmNvZmZlZUNoYXJnZXMgKz0gMTtcbiAgICAgICAgICAgIGNvbnN0IGNSZWN0ID0gdGhpcy5jb2ZmZWVCdG4uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgICAgICB0aGlzLmZ4LnNwYXduU3RlYW0oY1JlY3QubGVmdCArIGNSZWN0LndpZHRoICogMC41LCBjUmVjdC50b3AsIDEyKTtcbiAgICAgICAgICAgIGlmICghdGhpcy5zaG93bkNvbmNlcHRzLmhhcygnY29mZmVlX2JyZWFrJykpIHtcbiAgICAgICAgICAgICAgdGhpcy5zaG93bkNvbmNlcHRzLmFkZCgnY29mZmVlX2JyZWFrJyk7XG4gICAgICAgICAgICAgIHRoaXMuc2hvd0NvbmNlcHRNb2RhbChDT05DRVBUUy5jb2ZmZWVfYnJlYWspO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQucGxheSgnY29ycmVjdF9jaGltZScpO1xuICAgICAgICBpZiAocXVhZHJhbnQgPT09ICdkZWNsaW5lJykge1xuICAgICAgICAgIHRoaXMucG9saXRlRGVjbGluZXMgKz0gMTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmZ4LnNwYXduRmxvYXRpbmdCYWRnZShcbiAgICAgICAgICBmeFgsXG4gICAgICAgICAgZnhZLFxuICAgICAgICAgIHF1YWRyYW50ID09PSAnZGVjbGluZScgPyAnVGltZSBTYXZlZCEgXHUyNzI4JyA6IGArJHtjYXJkLmxhdW5jaFZhbHVlfSUgTGF1bmNoYCxcbiAgICAgICAgICBRVUFEUkFOVF9CWV9JRFtxdWFkcmFudF0uYWNjZW50LFxuICAgICAgICAgIFFVQURSQU5UX0JZX0lEW3F1YWRyYW50XS5iZyxcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcHJhaXNlID0gY2FyZC5wb2xpdGVSZXBseVxuICAgICAgICA/IGAke2NhcmQud2h5Q29ycmVjdH0gUmVwbHkgc2VudDogJHtjYXJkLnBvbGl0ZVJlcGx5fWBcbiAgICAgICAgOiBjYXJkLndoeUNvcnJlY3Q7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdDb2FjaCBNYXlhJywgcHJhaXNlLCAnZ29vZCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXcm9uZyB0cmlhZ2UgXHUyMDE0IHBlbmFsaXplIE9mZmljZSBDbG9jayAmIEVuZXJneSFcbiAgICAgIHRoaXMud3JvbmdTb3J0cyArPSAxO1xuICAgICAgc291bmQucGxheSgnd3JvbmdfYnV6eicpO1xuICAgICAgdGhpcy5zaGFrZVF1YWRyYW50KHF1YWRyYW50KTtcblxuICAgICAgY29uc3Qgd2FzdGVkT25Ob2lzZSA9XG4gICAgICAgIGNhcmQuaXNUcml2aWFsUGluZyAmJiAocXVhZHJhbnQgPT09ICdkb19ub3cnIHx8IHF1YWRyYW50ID09PSAnc2NoZWR1bGUnKTtcbiAgICAgIGNvbnN0IGNsb2NrSnVtcCA9IHdhc3RlZE9uTm9pc2UgPyBjYXJkLnBlbmFsdHlNaW51dGVzIDogTWF0aC5yb3VuZChjYXJkLnBlbmFsdHlNaW51dGVzICogMC43OCk7XG4gICAgICBjb25zdCBleHRyYUVuZXJneURyYWluID0gd2FzdGVkT25Ob2lzZSA/IDE4IDogMTM7XG5cbiAgICAgIHRoaXMuY2xvY2tNaW51dGVzICs9IGNsb2NrSnVtcDtcbiAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSBleHRyYUVuZXJneURyYWluKTtcbiAgICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlIC0gMjUpO1xuXG4gICAgICB0aGlzLmZ4LnNwYXduRmxvYXRpbmdCYWRnZShcbiAgICAgICAgZnhYLFxuICAgICAgICBmeFksXG4gICAgICAgIGArJHtjbG9ja0p1bXB9bSBDbG9jayBcdTAwQjcgLSR7ZXh0cmFFbmVyZ3lEcmFpbn0gRW5lcmd5YCxcbiAgICAgICAgJyNDOTUyNTInLFxuICAgICAgICAnI0ZGRjFGMCcsXG4gICAgICApO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjaygnQ29hY2ggTWF5YScsIGNhcmQud2h5V3JvbmcsICd3YXJuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB0aGlzLmNoZWNrUm91bmRUcmFuc2l0aW9ucygpO1xuICAgIHJldHVybiBpc0NvcnJlY3Q7XG4gIH1cblxuICBwdWJsaWMgdXNlQ29mZmVlQnJlYWsoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuY29mZmVlQ2hhcmdlcyA8PSAwIHx8IHRoaXMuZW5lcmd5ID49IE1BWF9FTkVSR1kpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5jb2ZmZWVDaGFyZ2VzIC09IDE7XG4gICAgY29uc3QgYmVmb3JlID0gdGhpcy5lbmVyZ3k7XG4gICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbihNQVhfRU5FUkdZLCB0aGlzLmVuZXJneSArIENPRkZFRV9SRUZJTEwpO1xuICAgIGNvbnN0IGdhaW5lZCA9IHRoaXMuZW5lcmd5IC0gYmVmb3JlO1xuICAgIHRoaXMuc2NvcmUgKz0gMzA7XG5cbiAgICBzb3VuZC5wbGF5KCdjb2ZmZWVfc2lwJyk7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY29mZmVlQnRuLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMuZnguc3Bhd25TdGVhbShyZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41LCByZWN0LnRvcCArIDgsIDE2KTtcbiAgICB0aGlzLmZ4LnNwYXduRmxvYXRpbmdCYWRnZShcbiAgICAgIHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUsXG4gICAgICByZWN0LmJvdHRvbSArIDI0LFxuICAgICAgYCske2dhaW5lZH0gRW5lcmd5IFx1MjYxNWAsXG4gICAgICAnIzlCNjMyMScsXG4gICAgICAnI0ZGRjZFOCcsXG4gICAgKTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgJ0NhbG0gQ29mZmVlIEJyZWFrIFx1MjYxNScsXG4gICAgICBgRGVlcCBicmVhdGghIFJlc3RvcmVkICske2dhaW5lZH0gRW5lcmd5IHNvIHlvdSBzdGF5IGNhbG0gYW5kIGZvY3VzZWQuYCxcbiAgICAgICdnb29kJyxcbiAgICApO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrUm91bmRUcmFuc2l0aW9ucygpOiB2b2lkIHtcbiAgICAvLyAxLiBCdXJub3V0IGNoZWNrXG4gICAgaWYgKHRoaXMuZW5lcmd5IDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdidXJub3V0Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gT2ZmaWNlIENsb2NrIHBhc3NlZCA1OjAwIFBNIGRlYWRsaW5lIHdpdGggdGFza3Mgc3RpbGwgcmVtYWluaW5nXG4gICAgaWYgKHRoaXMuY2xvY2tNaW51dGVzID4gTUFYX0NMT0NLX01JTlVURVMgJiYgdGhpcy5pbmJveENhcmRzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdkZWFkbGluZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDMuIEFsbCB0YXNrcyBmb3IgdGhlIGRheSBjb21wbGV0ZWQhXG4gICAgaWYgKHRoaXMuaW5ib3hDYXJkcy5sZW5ndGggPT09IDApIHtcbiAgICAgIGlmICh0aGlzLmRheUluZGV4IDwgNCkge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdkYXlfc3VtbWFyeSc7XG4gICAgICAgIHNvdW5kLnBsYXkoJ2RheV9jb21wbGV0ZScpO1xuICAgICAgICBjb25zdCBuZXh0RGF5ID0gdGhpcy5kYXlJbmRleCArIDE7XG4gICAgICAgIGNvbnN0IGJsb2Nrc1RvZGF5ID0gdGhpcy5jYWxlbmRhckJsb2Nrcy5maWx0ZXIoKGIpID0+IGIuZGF5SW5kZXggPT09IHRoaXMuZGF5SW5kZXgpLmxlbmd0aDtcbiAgICAgICAgY29uc3QgZW5lcmd5QmVmb3JlID0gdGhpcy5lbmVyZ3k7XG4gICAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oTUFYX0VORVJHWSwgdGhpcy5lbmVyZ3kgKyAxNSk7XG4gICAgICAgIGNvbnN0IHJlc3RlZCA9IHRoaXMuZW5lcmd5IC0gZW5lcmd5QmVmb3JlO1xuXG4gICAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgICAgIHRoaXMuc2hvd0NvbmNlcHRNb2RhbChcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogYGRheV9kb25lXyR7dGhpcy5kYXlJbmRleH1gLFxuICAgICAgICAgICAgYmFkZ2U6IGAke0RBWV9GVUxMX05BTUVTW3RoaXMuZGF5SW5kZXhdfSBDb21wbGV0ZSBcdTI3MjhgLFxuICAgICAgICAgICAgdGl0bGU6IGBHcmVhdCBXb3JrIG9uICR7REFZX0ZVTExfTkFNRVNbdGhpcy5kYXlJbmRleF19IWAsXG4gICAgICAgICAgICBib2R5OiBgWW91IHdyYXBwZWQgdXAgYXQgJHtmb3JtYXRDbG9jayh0aGlzLmNsb2NrTWludXRlcyl9IHdpdGggJHtibG9ja3NUb2RheX0gRGVlcCBXb3JrIGJsb2NrJHtibG9ja3NUb2RheSA9PT0gMSA/ICcnIDogJ3MnfSBndWFyZGVkIG9uIHlvdXIgY2FsZW5kYXIuIEZsYWdzaGlwIExhdW5jaCBpcyBub3cgYXQgJHt0aGlzLmxhdW5jaFByb2dyZXNzfSUhYCxcbiAgICAgICAgICAgIHRha2VBd2F5OiBgR29vZCBuaWdodCdzIHJlc3QgcmVzdG9yZWQgKyR7cmVzdGVkfSBFbmVyZ3kuIFJlYWR5IGZvciAke0RBWV9GVUxMX05BTUVTW25leHREYXldfT9gLFxuICAgICAgICAgICAgYnV0dG9uTGFiZWw6IGBTdGFydCAke0RBWV9GVUxMX05BTUVTW25leHREYXldfWAsXG4gICAgICAgICAgfSxcbiAgICAgICAgICAoKSA9PiB0aGlzLnN0YXJ0RGF5KG5leHREYXksIHRydWUpLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmluaXNoZWQgRnJpZGF5IVxuICAgICAgICBpZiAodGhpcy5sYXVuY2hQcm9ncmVzcyA+PSA4NSkge1xuICAgICAgICAgIHRoaXMubGF1bmNoUHJvZ3Jlc3MgPSAxMDA7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ2xhdW5jaGVkJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ2luY29tcGxldGUnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKHJlYXNvbjogRW5kUmVhc29uKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZW5kUmVhc29uID0gcmVhc29uO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG5cbiAgICBjb25zdCBpc1dpbiA9IHJlYXNvbiA9PT0gJ2xhdW5jaGVkJztcbiAgICBpZiAoaXNXaW4pIHtcbiAgICAgIHNvdW5kLnBsYXkoJ2xhdW5jaF9mYW5mYXJlJyk7XG4gICAgICB0aGlzLmZ4LnNwYXduQ29uZmV0dGkod2luZG93LmlubmVyV2lkdGggKiAwLjMsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuMzUsIDM2KTtcbiAgICAgIHRoaXMuZnguc3Bhd25Db25mZXR0aSh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNywgd2luZG93LmlubmVySGVpZ2h0ICogMC4zNSwgMzYpO1xuICAgICAgdGhpcy5zY29yZSArPSB0aGlzLmVuZXJneSAqIDMgKyB0aGlzLmRlZXBXb3JrVG90YWwgKiA0MDtcbiAgICAgIHRoaXMucHJvZmlsZS53ZWVrc1NoaXBwZWQgKz0gMTtcbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQucGxheSgnd3JvbmdfYnV6eicpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5wcm9maWxlLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5wcm9maWxlLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuICAgIHZvaWQgc2F2ZVByb2ZpbGUodGhpcy5wcm9maWxlKTtcblxuICAgIGNvbnN0IG1vZGFsTWFwOiBSZWNvcmQ8RW5kUmVhc29uLCB7IGJhZGdlOiBzdHJpbmc7IHRpdGxlOiBzdHJpbmc7IGJvZHk6IHN0cmluZzsgdGFrZUF3YXk6IHN0cmluZyB9PiA9IHtcbiAgICAgIGxhdW5jaGVkOiB7XG4gICAgICAgIGJhZGdlOiAnRmxhZ3NoaXAgTGF1bmNoIFNoaXBwZWQhIFx1RDgzRFx1REU4MCcsXG4gICAgICAgIHRpdGxlOiAnQ2FsbSwgRm9jdXNlZCAmIE9uIFRpbWUhJyxcbiAgICAgICAgYm9keTogJ1lvdSBwcm90ZWN0ZWQgeW91ciBNb25kYXlcdTIwMTNGcmlkYXkgRGVlcCBXb3JrIGNhbGVuZGFyLCBkb2RnZWQgbm9pc3kgdGltZSB0cmFwcywgYW5kIHNoaXBwZWQgdGhlIEZsYWdzaGlwIExhdW5jaCBiZWZvcmUgNTowMCBQTSB3aXRob3V0IGJ1cm5pbmcgb3V0IScsXG4gICAgICAgIHRha2VBd2F5OiAnUmVhbC13b3JsZCBza2lsbCB1bmxvY2tlZDogR3VhcmRpbmcgUXVhZHJhbnQgMiBEZWVwIFdvcmsgaXMgdGhlIHNlY3JldCB0byBmaW5pc2hpbmcgYmlnIHByb2plY3RzIGNhbG1seS4nLFxuICAgICAgfSxcbiAgICAgIGJ1cm5vdXQ6IHtcbiAgICAgICAgYmFkZ2U6ICdFbmVyZ3kgRGVwbGV0ZWQgXHUwMEI3IEZyaWVuZGx5IERlYnJpZWYnLFxuICAgICAgICB0aXRsZTogJ1dob2EgXHUyMDE0IEJ1cm5vdXQgQWxlcnQhJyxcbiAgICAgICAgYm9keTogJ1lvdXIgRW5lcmd5IEJhciByYW4gZHJ5ISBDaGFzaW5nIG5vaXN5IHBpbmdzIGRyYWlucyBlbmVyZ3kgZmFzdC4gVHJ5IGRlbGVnYXRpbmcgbG9naXN0aWNzLCBwb2xpdGVseSBkZWNsaW5pbmcgZGlzdHJhY3Rpb25zLCBhbmQgY2xpY2tpbmcgeW91ciBDYWxtIENvZmZlZSBCcmVha3MhJyxcbiAgICAgICAgdGFrZUF3YXk6ICdUaXA6IEV2ZXJ5IDIgRGVlcCBXb3JrIGJsb2NrcyB5b3UgZ3VhcmQgdW5sb2NrcyBhIENhbG0gQ29mZmVlIEJyZWFrICgrMjggRW5lcmd5KS4nLFxuICAgICAgfSxcbiAgICAgIGRlYWRsaW5lOiB7XG4gICAgICAgIGJhZGdlOiAnNTowMCBQTSBQYXNzZWQgXHUwMEI3IEZyaWVuZGx5IERlYnJpZWYnLFxuICAgICAgICB0aXRsZTogJ1RoZSBPZmZpY2UgQ2xvY2sgUmFuIE91dCEnLFxuICAgICAgICBib2R5OiAnSXQgaGl0IDU6MDAgUE0gd2l0aCB1cmdlbnQgd29yayBzdGlsbCBpbiB5b3VyIGluYm94LiBUcml2aWFsIFwicXVpY2tcIiBjaGF0cyBhbmQgbWlzcGxhY2VkIHRhc2tzIGp1bXAgdGhlIGNsb2NrIGZvcndhcmQgZmFzdFx1MjAxNGp1c3QgbGlrZSBQYXJraW5zb25cXCdzIExhdyB3YXJucyEnLFxuICAgICAgICB0YWtlQXdheTogJ1RpcDogUHV0IG5vaXN5IGNoYXRzIGluIFBvbGl0ZWx5IERlY2xpbmUgYW5kIGxvZ2lzdGljcyBpbiBEZWxlZ2F0ZSB0byBzYXZlIGhvdXJzIGVhY2ggZGF5LicsXG4gICAgICB9LFxuICAgICAgaW5jb21wbGV0ZToge1xuICAgICAgICBiYWRnZTogJ0ZyaWRheSBXcmFwcGVkIFx1MDBCNyBBbG1vc3QgVGhlcmUhJyxcbiAgICAgICAgdGl0bGU6ICdMYXVuY2ggTmVlZGVkIE1vcmUgRGVlcCBXb3JrJyxcbiAgICAgICAgYm9keTogYFlvdSBtYWRlIGl0IHRvIEZyaWRheSwgYnV0IHlvdXIgRmxhZ3NoaXAgTGF1bmNoIE1ldGVyIHJlYWNoZWQgJHt0aGlzLmxhdW5jaFByb2dyZXNzfSUuIFRyeSBndWFyZGluZyBtb3JlIFNjaGVkdWxlIERlZXAgV29yayBibG9ja3MgZWFybGllciBpbiB0aGUgd2VlayFgLFxuICAgICAgICB0YWtlQXdheTogJ1RpcDogSGlnaC1pbXBhY3QgcGxhbm5pbmcsIGJ1aWxkaW5nLCBhbmQgcmVoZWFyc2FsIHRhc2tzIGJlbG9uZyBpbiBTY2hlZHVsZSBEZWVwIFdvcmsuJyxcbiAgICAgIH0sXG4gICAgfTtcblxuICAgIGNvbnN0IGNvcHkgPSBtb2RhbE1hcFtyZWFzb25dO1xuICAgIHRoaXMubW9kYWxBdmF0YXIuc3JjID0gaXNXaW5cbiAgICAgID8gJ2Fzc2V0cy9zcHJpdGVzL3JvY2tldF9iYWRnZS5wbmcnXG4gICAgICA6ICdhc3NldHMvc3ByaXRlcy9tZW50b3JfcG9ydHJhaXQucG5nJztcbiAgICB0aGlzLm1vZGFsQmFkZ2UudGV4dENvbnRlbnQgPSBjb3B5LmJhZGdlO1xuICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IGNvcHkudGl0bGU7XG4gICAgdGhpcy5tb2RhbEJvZHkudGV4dENvbnRlbnQgPSBjb3B5LmJvZHk7XG4gICAgdGhpcy5tb2RhbFRha2Vhd2F5LnRleHRDb250ZW50ID0gY29weS50YWtlQXdheTtcbiAgICB0aGlzLm1vZGFsRXhhbXBsZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIHRoaXMubW9kYWxTdGF0c0dyaWQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtdmFsXCI+JHt0aGlzLnNjb3JlfTwvZGl2PjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGJsXCI+Rm9jdXMgU2NvcmU8L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLXZhbFwiPiR7dGhpcy5sYXVuY2hQcm9ncmVzc30lPC9kaXY+PGRpdiBjbGFzcz1cInN0YXQtdGlsZS1sYmxcIj5MYXVuY2ggTWV0ZXI8L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48ZGl2IGNsYXNzPVwic3RhdC10aWxlLXZhbFwiPiR7dGhpcy5kZWVwV29ya1RvdGFsfTwvZGl2PjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGJsXCI+RGVlcCBXb3JrIEJsb2NrczwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtdmFsXCI+JHt0aGlzLnBvbGl0ZURlY2xpbmVzfTwvZGl2PjxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGJsXCI+UG9saXRlIERlY2xpbmVzPC9kaXY+PC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsU3RhdHNHcmlkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5tb2RhbFByaW1hcnlCdG4udGV4dENvbnRlbnQgPSBpc1dpbiA/ICdQbGF5IEFub3RoZXIgV2VlaycgOiBgUmV0cnkgJHtEQVlfRlVMTF9OQU1FU1t0aGlzLmRheUluZGV4XX1gO1xuICAgIHRoaXMuYWN0aXZlTW9kYWxDYWxsYmFjayA9IGlzV2luID8gKCkgPT4gdGhpcy5zdGFydFdlZWsodHJ1ZSkgOiAoKSA9PiB0aGlzLnJldHJ5Q3VycmVudERheSgpO1xuXG4gICAgaWYgKCFpc1dpbikge1xuICAgICAgdGhpcy5tb2RhbFNlY29uZGFyeUJ0bi50ZXh0Q29udGVudCA9ICdSZXN0YXJ0IE1vbmRheSc7XG4gICAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbFNlY29uZGFyeUJ0bi5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgICBzb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgICAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zdGFydFdlZWsodHJ1ZSk7XG4gICAgICB9O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q29uY2VwdE1vZGFsKG1vZGFsOiBDb25jZXB0TW9kYWwsIG9uQ2xvc2U/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEF2YXRhci5zcmMgPVxuICAgICAgbW9kYWwuaWQgPT09ICdjb2ZmZWVfYnJlYWsnXG4gICAgICAgID8gJ2Fzc2V0cy9zcHJpdGVzL2NvZmZlZV9tdWcucG5nJ1xuICAgICAgICA6IG1vZGFsLmlkID09PSAnbGF1bmNoX3NwcmludCdcbiAgICAgICAgICA/ICdhc3NldHMvc3ByaXRlcy9yb2NrZXRfYmFkZ2UucG5nJ1xuICAgICAgICAgIDogJ2Fzc2V0cy9zcHJpdGVzL21lbnRvcl9wb3J0cmFpdC5wbmcnO1xuICAgIHRoaXMubW9kYWxCYWRnZS50ZXh0Q29udGVudCA9IG1vZGFsLmJhZGdlO1xuICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IG1vZGFsLnRpdGxlO1xuICAgIHRoaXMubW9kYWxCb2R5LnRleHRDb250ZW50ID0gbW9kYWwuYm9keTtcbiAgICB0aGlzLm1vZGFsVGFrZWF3YXkudGV4dENvbnRlbnQgPSBtb2RhbC50YWtlQXdheTtcblxuICAgIGlmIChtb2RhbC5leGFtcGxlKSB7XG4gICAgICB0aGlzLm1vZGFsRXhhbXBsZS50ZXh0Q29udGVudCA9IG1vZGFsLmV4YW1wbGU7XG4gICAgICB0aGlzLm1vZGFsRXhhbXBsZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RhbEV4YW1wbGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbFN0YXRzR3JpZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLnRleHRDb250ZW50ID0gbW9kYWwuYnV0dG9uTGFiZWw7XG4gICAgdGhpcy5hY3RpdmVNb2RhbENhbGxiYWNrID0gb25DbG9zZSA/PyBudWxsO1xuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzTW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgY29uc3QgY2IgPSB0aGlzLmFjdGl2ZU1vZGFsQ2FsbGJhY2s7XG4gICAgdGhpcy5hY3RpdmVNb2RhbENhbGxiYWNrID0gbnVsbDtcbiAgICBpZiAoY2IpIGNiKCk7XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09IFBPSU5URVIgRFJBRyAmIERST1AgPT09PT09PT09PT09PT09PT1cbiAgcHJpdmF0ZSBzdGFydENhcmRQb2ludGVyRG93bihlOiBQb2ludGVyRXZlbnQsIGNhcmQ6IFRhc2tDYXJkLCBjYXJkRWw6IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kYWxPcGVuIHx8ICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnICYmIHRoaXMuc2NyZWVuICE9PSAndHV0b3JpYWwnKSkgcmV0dXJuO1xuICAgIHZvaWQgc291bmQuaW5pdEFuZFVubG9jaygpO1xuXG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IGNhcmQuaWQ7XG4gICAgdGhpcy5kcmFnZ2luZ0NhcmRJZCA9IGNhcmQuaWQ7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gZS5jbGllbnRYO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IGUuY2xpZW50WTtcbiAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuXG4gICAgY2FyZEVsLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgdGhpcy5yZW5kZXJJbmJveFNlbGVjdGlvbk9ubHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZShlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmdDYXJkSWQpIHJldHVybjtcbiAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXJ0WTtcblxuICAgIGlmICghdGhpcy5kcmFnTW92ZWQgJiYgTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgc291bmQucGxheSgnY2FyZF9waWNrdXAnKTtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmluYm94Q2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5kcmFnZ2luZ0NhcmRJZCk7XG4gICAgICBpZiAoY2FyZCkge1xuICAgICAgICB0aGlzLmRyYWdHaG9zdC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRhc2stbWV0YS1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFzay10YWdcIj4ke2NhcmQudGFnfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFzay1kdXJhdGlvblwiPiR7Y2FyZC5kdXJhdGlvbkxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGFzay10aXRsZVwiPiR7Y2FyZC50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGFzay1zZW5kZXJcIj4ke2NhcmQuc2VuZGVyfTwvZGl2PlxuICAgICAgICBgO1xuICAgICAgICB0aGlzLmRyYWdHaG9zdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGVsID0gdGhpcy5pbmJveExpc3QucXVlcnlTZWxlY3RvcihgW2RhdGEtY2FyZC1pZD1cIiR7dGhpcy5kcmFnZ2luZ0NhcmRJZH1cIl1gKTtcbiAgICAgIGVsPy5jbGFzc0xpc3QuYWRkKCdkcmFnZ2luZycpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUubGVmdCA9IGAke2UuY2xpZW50WH1weGA7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS50b3AgPSBgJHtlLmNsaWVudFl9cHhgO1xuICAgICAgdGhpcy51cGRhdGVIb3ZlcmVkUXVhZHJhbnQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nQ2FyZElkKSByZXR1cm47XG4gICAgY29uc3QgY2FyZElkID0gdGhpcy5kcmFnZ2luZ0NhcmRJZDtcbiAgICBjb25zdCB3YXNEcmFnID0gdGhpcy5kcmFnTW92ZWQ7XG4gICAgY29uc3QgdGFyZ2V0USA9IHRoaXMuaG92ZXJlZFF1YWRyYW50O1xuXG4gICAgdGhpcy5jYW5jZWxEcmFnKCk7XG5cbiAgICBpZiAod2FzRHJhZyAmJiB0YXJnZXRRKSB7XG4gICAgICBzb3VuZC5wbGF5KCdjYXJkX2Ryb3AnKTtcbiAgICAgIHRoaXMuc29ydENhcmQoY2FyZElkLCB0YXJnZXRRLCBlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjYW5jZWxEcmFnKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRyYWdnaW5nQ2FyZElkKSB7XG4gICAgICBjb25zdCBlbCA9IHRoaXMuaW5ib3hMaXN0LnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLWNhcmQtaWQ9XCIke3RoaXMuZHJhZ2dpbmdDYXJkSWR9XCJdYCk7XG4gICAgICBlbD8uY2xhc3NMaXN0LnJlbW92ZSgnZHJhZ2dpbmcnKTtcbiAgICB9XG4gICAgdGhpcy5kcmFnZ2luZ0NhcmRJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdHaG9zdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNldEhvdmVyZWRRdWFkcmFudChudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSG92ZXJlZFF1YWRyYW50KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGZvdW5kOiBRdWFkcmFudElkIHwgbnVsbCA9IG51bGw7XG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLnF1YWRyYW50R3JpZC5xdWVyeVNlbGVjdG9yQWxsKCcucXVhZHJhbnQtc2xvdCcpO1xuICAgIHNsb3RzLmZvckVhY2goKHNsb3QpID0+IHtcbiAgICAgIGNvbnN0IHIgPSBzbG90LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHggPj0gci5sZWZ0ICYmIHggPD0gci5yaWdodCAmJiB5ID49IHIudG9wICYmIHkgPD0gci5ib3R0b20pIHtcbiAgICAgICAgZm91bmQgPSAoc2xvdCBhcyBIVE1MRWxlbWVudCkuZGF0YXNldC5xdWFkcmFudCBhcyBRdWFkcmFudElkO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuc2V0SG92ZXJlZFF1YWRyYW50KGZvdW5kKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0SG92ZXJlZFF1YWRyYW50KHFJZDogUXVhZHJhbnRJZCB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5ob3ZlcmVkUXVhZHJhbnQgPT09IHFJZCkgcmV0dXJuO1xuICAgIHRoaXMuaG92ZXJlZFF1YWRyYW50ID0gcUlkO1xuICAgIGNvbnN0IHNsb3RzID0gdGhpcy5xdWFkcmFudEdyaWQucXVlcnlTZWxlY3RvckFsbCgnLnF1YWRyYW50LXNsb3QnKTtcbiAgICBzbG90cy5mb3JFYWNoKChzbG90KSA9PiB7XG4gICAgICBjb25zdCBpZCA9IChzbG90IGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LnF1YWRyYW50O1xuICAgICAgc2xvdC5jbGFzc0xpc3QudG9nZ2xlKCdkcm9wLWhvdmVyJywgaWQgPT09IHFJZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNoYWtlUXVhZHJhbnQocUlkOiBRdWFkcmFudElkKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMucXVhZHJhbnRHcmlkLnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXF1YWRyYW50PVwiJHtxSWR9XCJdYCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmICghc2xvdCkgcmV0dXJuO1xuICAgIHNsb3QuY2xhc3NMaXN0LnJlbW92ZSgnc2hha2UnKTtcbiAgICB2b2lkIHNsb3Qub2Zmc2V0V2lkdGg7XG4gICAgc2xvdC5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRGZWVkYmFjayhsYWJlbDogc3RyaW5nLCB0ZXh0OiBzdHJpbmcsIG1vb2Q6ICduZXV0cmFsJyB8ICdnb29kJyB8ICd3YXJuJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tMYWJlbC50ZXh0Q29udGVudCA9IGxhYmVsO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmZlZWRiYWNrQm94LmNsYXNzTGlzdC5yZW1vdmUoJ2dvb2QnLCAnd2FybicpO1xuICAgIGlmIChtb29kICE9PSAnbmV1dHJhbCcpIHRoaXMuZmVlZGJhY2tCb3guY2xhc3NMaXN0LmFkZChtb29kKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09IFJFTkRFUklORyA9PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlbmRlckFsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMucmVuZGVySW5ib3goKTtcbiAgICB0aGlzLnJlbmRlclF1YWRyYW50cygpO1xuICAgIHRoaXMucmVuZGVyQ2FsZW5kYXIoKTtcbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIdWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndHV0b3JpYWwnKSB7XG4gICAgICB0aGlzLmh1ZERheVBpbGwudGV4dENvbnRlbnQgPSAnRFJZIFJVTic7XG4gICAgICB0aGlzLmh1ZERheVBpbGwuY2xhc3NMaXN0LmFkZCgnaXMtdHV0b3JpYWwnKTtcbiAgICAgIHRoaXMuaHVkRGF5VGl0bGUudGV4dENvbnRlbnQgPSAnR3VpZGVkIFR1dG9yaWFsIFx1MDBCNyBGaXJzdCBFbWFpbCBCYXRjaCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkRGF5UGlsbC50ZXh0Q29udGVudCA9IERBWV9OQU1FU1t0aGlzLmRheUluZGV4XS50b1VwcGVyQ2FzZSgpO1xuICAgICAgdGhpcy5odWREYXlQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLXR1dG9yaWFsJyk7XG4gICAgICB0aGlzLmh1ZERheVRpdGxlLnRleHRDb250ZW50ID0gREFZX1RIRU1FU1t0aGlzLmRheUluZGV4XTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZFNjb3JlTGFiZWwudGV4dENvbnRlbnQgPSBgRm9jdXMgU2NvcmU6ICR7dGhpcy5zY29yZX1gO1xuXG4gICAgdGhpcy5sYXVuY2hWYWx1ZS50ZXh0Q29udGVudCA9IGAke3RoaXMubGF1bmNoUHJvZ3Jlc3N9JWA7XG4gICAgdGhpcy5sYXVuY2hGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCB0aGlzLmxhdW5jaFByb2dyZXNzKX0lYDtcblxuICAgIHRoaXMuZW5lcmd5VmFsdWUudGV4dENvbnRlbnQgPSBgJHt0aGlzLmVuZXJneX1gO1xuICAgIHRoaXMuZW5lcmd5RmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy5lbmVyZ3kpKX0lYDtcbiAgICB0aGlzLmVuZXJneUZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnbG93JywgdGhpcy5lbmVyZ3kgPD0gMzUpO1xuXG4gICAgdGhpcy5jbG9ja1ZhbHVlLnRleHRDb250ZW50ID0gZm9ybWF0Q2xvY2sodGhpcy5jbG9ja01pbnV0ZXMpO1xuICAgIGNvbnN0IGNsb2NrUGN0ID0gTWF0aC5taW4oMTAwLCAodGhpcy5jbG9ja01pbnV0ZXMgLyBNQVhfQ0xPQ0tfTUlOVVRFUykgKiAxMDApO1xuICAgIHRoaXMuY2xvY2tGaWxsLnN0eWxlLndpZHRoID0gYCR7Y2xvY2tQY3R9JWA7XG4gICAgdGhpcy5jbG9ja0NhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnY2xvY2std2FybicsIHRoaXMuY2xvY2tNaW51dGVzID49IDM2MCk7XG5cbiAgICB0aGlzLmNvZmZlZUNvdW50LnRleHRDb250ZW50ID0gYCR7dGhpcy5jb2ZmZWVDaGFyZ2VzfWA7XG4gICAgY29uc3QgY2FuRHJpbmsgPSB0aGlzLmNvZmZlZUNoYXJnZXMgPiAwICYmIHRoaXMuZW5lcmd5IDwgTUFYX0VORVJHWSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuY29mZmVlQnRuLmRpc2FibGVkID0gIWNhbkRyaW5rO1xuICAgIHRoaXMuY29mZmVlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgY2FuRHJpbmspO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJJbmJveFNlbGVjdGlvbk9ubHkoKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZHMgPSB0aGlzLmluYm94TGlzdC5xdWVyeVNlbGVjdG9yQWxsKCcudGFzay1jYXJkJyk7XG4gICAgY2FyZHMuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IGlkID0gKGVsIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LmNhcmRJZDtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgaWQgPT09IHRoaXMuc2VsZWN0ZWRDYXJkSWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJJbmJveCgpOiB2b2lkIHtcbiAgICB0aGlzLmluYm94Q291bnQudGV4dENvbnRlbnQgPSBgJHt0aGlzLmluYm94Q2FyZHMubGVuZ3RofSBsZWZ0YDtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3R1dG9yaWFsJyAmJiB0aGlzLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudHV0U3RlcE51bS50ZXh0Q29udGVudCA9IGAke3RoaXMudHV0b3JpYWxTdGVwICsgMX0vJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICAgIHRoaXMudHV0TGluZS50ZXh0Q29udGVudCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXS5tZW50b3JMaW5lO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMuaW5ib3hMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGlmICh0aGlzLmluYm94Q2FyZHMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBlbXB0eSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZW1wdHkuY2xhc3NOYW1lID0gJ2luYm94LWVtcHR5JztcbiAgICAgIGVtcHR5LnRleHRDb250ZW50ID0gJ0luYm94IFplcm8hIEFsbCB0YXNrcyB0cmlhZ2VkLic7XG4gICAgICB0aGlzLmluYm94TGlzdC5hcHBlbmRDaGlsZChlbXB0eSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjYXJkIG9mIHRoaXMuaW5ib3hDYXJkcykge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGVsLmNsYXNzTmFtZSA9IGB0YXNrLWNhcmQke2NhcmQuaWQgPT09IHRoaXMuc2VsZWN0ZWRDYXJkSWQgPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBlbC5kYXRhc2V0LmNhcmRJZCA9IGNhcmQuaWQ7XG4gICAgICBlbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0YXNrLW1ldGEtcm93XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YXNrLXRhZ1wiPiR7Y2FyZC50YWd9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFzay1kdXJhdGlvblwiPiR7Y2FyZC5kdXJhdGlvbkxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0YXNrLXRpdGxlXCI+JHtjYXJkLnRpdGxlfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGFzay1zZW5kZXJcIj4ke2NhcmQuc2VuZGVyfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHRoaXMuc3RhcnRDYXJkUG9pbnRlckRvd24oZSwgY2FyZCwgZWwpKTtcbiAgICAgIHRoaXMuaW5ib3hMaXN0LmFwcGVuZENoaWxkKGVsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclF1YWRyYW50cygpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXRRID1cbiAgICAgIHRoaXMuc2NyZWVuID09PSAndHV0b3JpYWwnICYmIHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoXG4gICAgICAgID8gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBdLnRhcmdldFF1YWRyYW50XG4gICAgICAgIDogbnVsbDtcblxuICAgIGZvciAoY29uc3QgcSBvZiBRVUFEUkFOVF9MSVNUKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5xdWFkcmFudEdyaWQucXVlcnlTZWxlY3RvcihgW2RhdGEtcXVhZHJhbnQ9XCIke3EuaWR9XCJdYCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgc2xvdD8uY2xhc3NMaXN0LnRvZ2dsZSgndHV0b3JpYWwtdGFyZ2V0JywgdGFyZ2V0USA9PT0gcS5pZCk7XG5cbiAgICAgIGNvbnN0IGNoaXBXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGNoaXBzLSR7cS5pZH1gKTtcbiAgICAgIGlmICghY2hpcFdyYXApIGNvbnRpbnVlO1xuICAgICAgY2hpcFdyYXAuaW5uZXJIVE1MID0gJyc7XG4gICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgdGhpcy5zb3J0ZWRUb2RheVtxLmlkXSkge1xuICAgICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGNoaXAuY2xhc3NOYW1lID0gJ3EtY2hpcCc7XG4gICAgICAgIGNoaXAudGV4dENvbnRlbnQgPSBpdGVtLnRpdGxlO1xuICAgICAgICBjaGlwV3JhcC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVJY29uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgb25JY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtaWNvbi1vbicpO1xuICAgIGNvbnN0IG9mZkljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1pY29uLW9mZicpO1xuICAgIG9uSWNvbj8uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgbXV0ZWQpO1xuICAgIG9mZkljb24/LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFtdXRlZCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNhbGVuZGFyKCk6IHZvaWQge1xuICAgIHRoaXMuY2FsZW5kYXJHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAobGV0IGQgPSAwOyBkIDwgNTsgZCsrKSB7XG4gICAgICBjb25zdCBjb2wgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNvbC5jbGFzc05hbWUgPSBgY2FsLWRheS1jb2wke1xuICAgICAgICB0aGlzLnNjcmVlbiAhPT0gJ3R1dG9yaWFsJyAmJiBkID09PSB0aGlzLmRheUluZGV4XG4gICAgICAgICAgPyAnIGFjdGl2ZS1kYXknXG4gICAgICAgICAgOiB0aGlzLnNjcmVlbiAhPT0gJ3R1dG9yaWFsJyAmJiBkIDwgdGhpcy5kYXlJbmRleFxuICAgICAgICAgICAgPyAnIGRvbmUtZGF5J1xuICAgICAgICAgICAgOiAnJ1xuICAgICAgfWA7XG4gICAgICBjb25zdCBoZWFkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoZWFkLmNsYXNzTmFtZSA9ICdjYWwtZGF5LWhlYWQnO1xuICAgICAgaGVhZC50ZXh0Q29udGVudCA9IERBWV9OQU1FU1tkXTtcbiAgICAgIGNvbC5hcHBlbmRDaGlsZChoZWFkKTtcblxuICAgICAgY29uc3Qgd3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgd3JhcC5jbGFzc05hbWUgPSAnY2FsLWJsb2Nrcy13cmFwJztcblxuICAgICAgY29uc3QgYmxvY2tzID0gdGhpcy5jYWxlbmRhckJsb2Nrcy5maWx0ZXIoKGIpID0+IGIuZGF5SW5kZXggPT09IGQpO1xuICAgICAgaWYgKGJsb2Nrcy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgY29uc3QgZW1wdHkgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGVtcHR5LmNsYXNzTmFtZSA9ICdjYWwtZW1wdHktc2xvdCc7XG4gICAgICAgIGVtcHR5LnRleHRDb250ZW50ID0gZCA9PT0gdGhpcy5kYXlJbmRleCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gJ09wZW4gZm9jdXMgc2xvdCcgOiAnXHUyMDE0JztcbiAgICAgICAgd3JhcC5hcHBlbmRDaGlsZChlbXB0eSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmb3IgKGNvbnN0IGJsayBvZiBibG9ja3MpIHtcbiAgICAgICAgICBjb25zdCBiRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgICBiRWwuY2xhc3NOYW1lID0gJ2NhbC1ibG9jayc7XG4gICAgICAgICAgYkVsLmlubmVySFRNTCA9IGAke2Jsay50aXRsZX08c3BhbiBjbGFzcz1cImNhbC1ibG9jay1ocnNcIj4ke2Jsay5ob3Vyc31oPC9zcGFuPmA7XG4gICAgICAgICAgd3JhcC5hcHBlbmRDaGlsZChiRWwpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjb2wuYXBwZW5kQ2hpbGQod3JhcCk7XG4gICAgICB0aGlzLmNhbGVuZGFyR3JpZC5hcHBlbmRDaGlsZChjb2wpO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09IExPT1AgJiBQVUJMSUMgSEFORExFID09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgbG9vcCA9ICh0czogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLmZ4LnVwZGF0ZShkdCk7XG4gICAgICB0aGlzLmZ4LnJlbmRlcigpO1xuICAgIH1cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBidWlsZFB1YmxpY1N0YXRlKCk6IEdhbWVQdWJsaWNTdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy5lbmVyZ3kgLyAyNSkpLFxuICAgICAgZGF5SW5kZXg6IHRoaXMuZGF5SW5kZXgsXG4gICAgICBkYXlOYW1lOiB0aGlzLnNjcmVlbiA9PT0gJ3R1dG9yaWFsJyA/ICdEcnkgUnVuJyA6IERBWV9GVUxMX05BTUVTW3RoaXMuZGF5SW5kZXhdLFxuICAgICAgY2xvY2tNaW51dGVzOiB0aGlzLmNsb2NrTWludXRlcyxcbiAgICAgIGVuZXJneTogdGhpcy5lbmVyZ3ksXG4gICAgICBsYXVuY2hQcm9ncmVzczogdGhpcy5sYXVuY2hQcm9ncmVzcyxcbiAgICAgIGNvZmZlZUNoYXJnZXM6IHRoaXMuY29mZmVlQ2hhcmdlcyxcbiAgICAgIGRlZXBXb3JrQ291bnQ6IHRoaXMuZGVlcFdvcmtUb3RhbCxcbiAgICAgIHJlbWFpbmluZ0NhcmRzOiB0aGlzLmluYm94Q2FyZHMubGVuZ3RoLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIG11dGVkOiBzb3VuZC5pc011dGVkKCksXG4gICAgICBlbmRSZWFzb246IHRoaXMuZW5kUmVhc29uLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHNlbGVjdGVkQ2FyZElkOiB0aGlzLnNlbGVjdGVkQ2FyZElkLFxuICAgICAgICBlbmVyZ3k6IHRoaXMuZW5lcmd5LFxuICAgICAgICBjb2ZmZWVDaGFyZ2VzOiB0aGlzLmNvZmZlZUNoYXJnZXMsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNQdWJsaWNTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFB1YmxpY1N0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFB1YmxpY1N0YXRlKCksXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuZngudXBkYXRlKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5meC5yZW5kZXIoKTtcbiAgICAgICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRXZWVrOiAoc2tpcFR1dG9yaWFsID0gZmFsc2UpID0+IHRoaXMuc3RhcnRXZWVrKHNraXBUdXRvcmlhbCksXG4gICAgICBzb3J0Q2FyZDogKGNhcmRJZDogc3RyaW5nLCBxdWFkcmFudDogUXVhZHJhbnRJZCkgPT4gdGhpcy5zb3J0Q2FyZChjYXJkSWQsIHF1YWRyYW50KSxcbiAgICAgIHVzZUNvZmZlZUJyZWFrOiAoKSA9PiB0aGlzLnVzZUNvZmZlZUJyZWFrKCksXG4gICAgICBkaXNtaXNzTW9kYWw6ICgpID0+IHRoaXMuZGlzbWlzc01vZGFsKCksXG4gICAgfTtcbiAgfVxufVxuXG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICB2b2lkIGRvY3VtZW50LmZvbnRzPy5yZWFkeS5maW5hbGx5KCgpID0+IHtcbiAgICBuZXcgRGVlcFdvcmtNYXRyaXhHYW1lKCk7XG4gIH0pO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FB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
