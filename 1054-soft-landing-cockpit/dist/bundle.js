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
  var CockpitAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "soft_landing_cockpit_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async initAndUnlock() {
      this.manager.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        await this.manager.load({
          bgm: "assets/audio/treasury_bgm.mp3"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 700 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.unlock();
      const next = this.manager.toggleMute();
      if (!next && !this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 400 });
      }
      return next;
    }
    /** Crisp brass dial detent click */
    playClick(pitch = 1) {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(190 * pitch, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    /** Dignified brass chime + soft mechanical tick for advancing a quarter */
    playQuarterAdvance() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [392, 493.88, 587.33];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.35);
      });
    }
    /** Subtle low warning pulse for inflation spikes / economic shocks */
    playWarning() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 620;
        const t = now + i * 0.18;
        osc.frequency.setValueAtTime(220 - i * 25, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.15);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.17);
      }
    }
    /** Warm wooden gavel + resolving chord for Bipartisan Compromise */
    playGavel() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const knock = ctx.createOscillator();
      const kGain = ctx.createGain();
      knock.type = "triangle";
      knock.frequency.setValueAtTime(175, now);
      knock.frequency.exponentialRampToValueAtTime(68, now + 0.08);
      kGain.gain.setValueAtTime(0.32, now);
      kGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      knock.connect(kGain);
      kGain.connect(out);
      knock.start(now);
      knock.stop(now + 0.1);
      [329.63, 493.88].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + 0.07);
        gain.gain.setValueAtTime(0.14, now + 0.07);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.45);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + 0.07);
        osc.stop(now + 0.48);
      });
    }
    /** Warm triumphant chord for Soft Landing victory */
    playSoftLanding() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const chord = [261.63, 329.63, 392, 523.25];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.75);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.8);
      });
    }
  };

  // src/data.ts
  var TUTORIAL_STEPS = [
    {
      id: "welcome",
      advisor: "central_bank",
      title: "Welcome, Dual Governor!",
      body: 'You lead both the Central Bank and the National Treasury for 12 quarters (3 years). Your mission is a "Soft Landing": keep Inflation near 2% and Unemployment near 4\u20135% so the brass balance scale stays level.',
      tip: "Watch the live Balance Scale and the Aggregate Demand (AD) chart in the center\u2014they react in real time as you move your levers!",
      highlightSelector: null
    },
    {
      id: "inflation_alert",
      advisor: "central_bank",
      title: "Alert: Mild Inflation Spike!",
      body: "Notice the pulsing red border! Inflation just jumped to 4.6%\u2014well above our 2% target. When prices rise too fast, families lose buying power and Public Satisfaction drops.",
      tip: "Plain English: Inflation is the speed at which everyday prices (groceries, rent, gas) climb over time.",
      highlightSelector: "#card-inflation"
    },
    {
      id: "two_levers",
      advisor: "treasury",
      title: "Two Policy Levers, Two Speeds",
      body: "On the right, the Central Bank Interest Rate acts FAST to cool or boost borrowing and prices. On the left, Parliament\u2019s Taxes & Infrastructure Spending have a 1-quarter POLICY LAG and change the National Debt.",
      tip: "Tip: To cool a 4.6% inflation spike right away, try nudging the Interest Rate up slightly (e.g., 4.25%\u20134.75%) or trimming spending.",
      highlightSelector: "#panel-monetary"
    },
    {
      id: "advance",
      advisor: "treasury",
      title: "Make Your First Move!",
      body: 'Adjust your dials to see the dashed "Projected AD" curve shift on the chart. When you like your plan, click "Advance Quarter" to simulate the next 3 months. You can tap any gauge or "?" anytime for the Glossary.',
      tip: "Warning: If Public Satisfaction falls below 45% (or inflation stays very high), a Cabinet Shuffle can freeze one of your levers!",
      highlightSelector: "#btn-advance"
    }
  ];
  var SHOCK_EVENTS = {
    1: {
      id: "opening_inflation",
      quarter: 1,
      title: "Unexpected Mild Inflation Spike",
      badge: "INFLATION SPIKE",
      severity: "alert",
      tickerText: "Opening Shock: Pent-up consumer spending pushed Inflation to 4.6%. Cool demand gently!",
      adDelta: 0,
      srasDelta: 0,
      inflationPulse: 0,
      unemploymentPulse: 0,
      advisor: "central_bank",
      briefing: "Prices have jumped to 4.6% due to pent-up demand across the economy.",
      termTitle: "Inflation & Soft Landing",
      termDef: 'Inflation measures how fast everyday prices rise. A "Soft Landing" means slowing inflation back to ~2% without pushing unemployment into a painful recession.',
      advice: "Try raising the Interest Rate modestly to cool borrowing quickly, while watching Unemployment so it stays near 4\u20135%."
    },
    3: {
      id: "demand_boom",
      quarter: 3,
      title: "Consumer Confidence Boom (Demand Shock)",
      badge: "DEMAND SHOCK",
      severity: "warn",
      tickerText: "Q3 Demand Shock: Household & business spending surged\u2014Aggregate Demand shifted right!",
      adDelta: 0.65,
      srasDelta: 0,
      inflationPulse: 0.9,
      unemploymentPulse: -0.35,
      advisor: "treasury",
      briefing: "Exciting news\u2014or too much of a good thing? Consumers and companies are spending heavily all at once, pushing Aggregate Demand (AD) to the right!",
      termTitle: "Positive Demand Shock & Policy Lag",
      termDef: "A Demand Shock is a sudden surge (or drop) in total spending. Remember Policy Lag: fiscal tax or budget changes you made last quarter are only landing in the economy right now!",
      advice: "Use higher interest rates (fast) or slightly higher taxes/lower spending (slower, helps pay down debt) to keep prices from overheating."
    },
    5: {
      id: "oil_supply_shock",
      quarter: 5,
      title: "Global Oil-Supply Shock!",
      badge: "OIL SUPPLY SHOCK",
      severity: "alert",
      tickerText: "Q5 Oil-Supply Shock: Energy costs jumped! SRAS shifted left\u2014raising prices AND hurting jobs.",
      adDelta: 0,
      srasDelta: -0.85,
      inflationPulse: 1.35,
      unemploymentPulse: 0.65,
      advisor: "central_bank",
      briefing: "A disruption in global energy shipping just sent oil and electricity prices soaring. Notice how the Short-Run Aggregate Supply (SRAS) curve shifted LEFT!",
      termTitle: "Supply Shock & Stagflation Risk",
      termDef: "A Supply Shock makes it more expensive for businesses to produce goods. It pushes Inflation UP and Unemployment UP at the same time\u2014a dangerous mix called Stagflation.",
      advice: "This is the toughest test in economics! Don\u2019t slam the brakes too hard or unemployment will spike; coordinate careful interest-rate nudges with targeted fiscal support."
    },
    8: {
      id: "export_recession",
      quarter: 8,
      title: "Global Export Slowdown (Recession Threat)",
      badge: "RECESSION RISK",
      severity: "warn",
      tickerText: "Q8 Negative Demand Shock: Overseas orders dropped\u2014AD shifted left, threatening job losses!",
      adDelta: -0.8,
      srasDelta: 0.15,
      inflationPulse: -0.75,
      unemploymentPulse: 0.85,
      advisor: "treasury",
      briefing: "Trading partners overseas are buying fewer goods, causing factories to slow down. Aggregate Demand (AD) just shifted LEFT, pushing unemployment higher.",
      termTitle: "Recession & Stimulus Coordination",
      termDef: "A Recession happens when total spending falls and businesses lay off workers. Policymakers fight recessions by cutting interest rates (Monetary) and boosting infrastructure spending or cutting taxes (Fiscal).",
      advice: "Cut the Interest Rate for immediate relief and consider targeted Infrastructure Spending\u2014just keep an eye on your National Debt!"
    },
    10: {
      id: "supply_recovery",
      quarter: 10,
      title: "Energy Markets Stabilize \u2014 Final Approach",
      badge: "FINAL APPROACH",
      severity: "calm",
      tickerText: "Q10 Recovery: Oil prices eased and SRAS is healing. Guide the economy smoothly into Q12!",
      adDelta: 0.15,
      srasDelta: 0.55,
      inflationPulse: -0.55,
      unemploymentPulse: -0.35,
      advisor: "central_bank",
      briefing: "Energy supply chains are finally normalizing, shifting SRAS back toward full capacity. You have 3 quarters left to land smoothly in the green Soft Landing zone!",
      termTitle: "Achieving a Soft Landing",
      termDef: "A Soft Landing occurs when inflation returns calmly near 2% while unemployment remains healthy (4\u20135%), avoiding both runaway prices and deep recession.",
      advice: "Fine-tune your levers gently\u2014avoid big sudden swings now so policy lags don\u2019t overshoot Q12!"
    }
  };
  var COMPROMISE_DEALS = [
    {
      id: "bipartisan_accord",
      title: "Emergency Bipartisan Accord",
      description: "Pass a joint relief & transparency package that immediately restores committee consensus and reassures voters.",
      tradeoffLabel: "Unlocks Lever Now \u2022 +9% Satisfaction \u2022 +3.2% National Debt",
      debtDelta: 3.2,
      satisfactionDelta: 9,
      inflationDelta: 0.15
    },
    {
      id: "independent_charter",
      title: "Credibility & Price-Stability Charter",
      description: "Sign a strict commitment to long-term price stability, calming market inflation fears without borrowing extra money.",
      tradeoffLabel: "Unlocks Lever Now \u2022 \u22120.45% Inflation \u2022 \u22124% Satisfaction",
      debtDelta: 0,
      satisfactionDelta: -4,
      inflationDelta: -0.45
    }
  ];
  var GLOSSARY_ENTRIES = [
    {
      id: "inflation",
      term: "Inflation (Target ~2%)",
      definition: "How fast the average prices of everyday goods\u2014like groceries, gas, and rent\u2014are rising each year.",
      example: "If inflation is 5%, a $100 grocery cart costs $105 next year, shrinking your family\u2019s buying power."
    },
    {
      id: "unemployment",
      term: "Unemployment Rate (Target 4\u20135%)",
      definition: 'The percentage of people actively looking for work who cannot find a job. Around 4\u20135% is considered healthy "full employment".',
      example: "When factories slow down during a recession, unemployment rises as fewer workers are hired."
    },
    {
      id: "soft_landing",
      term: "Soft Landing",
      definition: "Cooling down high inflation back toward 2% without crashing the economy into high unemployment or a recession.",
      example: "Like landing an airplane smoothly on a runway instead of stalling or overshooting!"
    },
    {
      id: "monetary_policy",
      term: "Monetary Policy (Central Bank)",
      definition: "Actions by the Central Bank\u2014mainly raising or lowering interest rates\u2014to influence borrowing, spending, and inflation quickly.",
      example: "Higher interest rates make car loans and mortgages pricier, which cools spending and slows inflation fast."
    },
    {
      id: "fiscal_policy",
      term: "Fiscal Policy (Parliament)",
      definition: "Government budget choices about Tax Rates and Infrastructure Spending (roads, schools, energy grids).",
      example: "Building new bridges creates jobs and boosts demand, but costs money that can increase the National Debt."
    },
    {
      id: "policy_lag",
      term: "Policy Lag",
      definition: "The delay between deciding a policy and feeling its full effect in the economy. Fiscal budgets take longer to pass and build than interest-rate changes.",
      example: "In this cockpit, 75% of your Tax and Spending changes arrive one quarter later\u2014plan ahead!"
    },
    {
      id: "debt",
      term: "National Debt (% of GDP)",
      definition: "The total money the government has borrowed over time compared to the size of the whole economy (GDP).",
      example: "Spending more than taxes collect creates a deficit, adding to National Debt. Keep it manageable!"
    },
    {
      id: "satisfaction",
      term: "Public Satisfaction & Cabinet Shuffles",
      definition: "How confident families and workers feel about the economy. Prolonged high inflation or job losses hurt satisfaction.",
      example: "If Satisfaction drops below 45%, a Cabinet Shuffle can temporarily freeze one policy lever until you wait it out or strike a Bipartisan Compromise."
    },
    {
      id: "ad_as",
      term: "Aggregate Demand (AD) & Supply (SRAS)",
      definition: "AD is total spending across the entire country; SRAS is total goods and services businesses can produce at current costs.",
      example: "Where AD and SRAS cross sets both national output (jobs) and the price level (inflation)."
    },
    {
      id: "supply_shock",
      term: "Supply Shock & Stagflation",
      definition: "A sudden jump in production costs (like an oil crisis) that shifts SRAS left\u2014causing higher prices AND higher unemployment at the same time (Stagflation).",
      example: "When fuel gets expensive, shipping every item costs more while businesses also trim hiring."
    }
  ];

  // src/simulation.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function round1(v) {
    return Math.round(v * 10) / 10;
  }
  function createInitialState(bestScore = 0) {
    const opening = SHOCK_EVENTS[1];
    const initialSnapshot = {
      quarter: 1,
      inflation: 4.6,
      unemployment: 4.2,
      satisfaction: 68,
      debtGdp: 62,
      interestRate: 3.5,
      taxRate: 25,
      infraSpending: 200,
      adShift: 0.65,
      srasShift: 0,
      shockTitle: opening.title
    };
    return {
      screen: "title",
      quarter: 1,
      maxQuarters: 12,
      inflation: 4.6,
      prevInflation: 3.2,
      unemployment: 4.2,
      prevUnemployment: 4.3,
      satisfaction: 68,
      prevSatisfaction: 72,
      debtGdp: 62,
      prevDebtGdp: 61.6,
      interestRate: 3.5,
      taxRate: 25,
      infraSpending: 200,
      adShift: 0.65,
      srasShift: 0,
      pendingFiscalImpulse: 0,
      pendingRateLag: 0,
      highInflationStreak: 1,
      frozenLever: "none",
      freezeQuartersLeft: 0,
      shufflesTriggered: 0,
      compromisesMade: 0,
      activeShockId: opening.id,
      activeTickerBadge: opening.badge,
      activeTickerSeverity: opening.severity,
      activeTickerText: opening.tickerText,
      seenConcepts: [],
      tutorialActive: false,
      tutorialStep: 0,
      history: [initialSnapshot],
      score: 65,
      bestScore,
      paused: false
    };
  }
  function computeFiscalImpulse(taxRate, infraSpending) {
    const taxComponent = (25 - taxRate) * 0.045;
    const spendComponent = (infraSpending - 200) * 42e-4;
    return taxComponent + spendComponent;
  }
  function computeMonetaryImpulse(interestRate) {
    return (3 - interestRate) * 0.24;
  }
  function computeProjectedAD(state) {
    const monetaryNow = computeMonetaryImpulse(state.interestRate) * 0.72 + state.pendingRateLag;
    const fiscalImmediate = computeFiscalImpulse(state.taxRate, state.infraSpending) * 0.28;
    const fiscalArriving = state.pendingFiscalImpulse;
    const meanRevert = -state.adShift * 0.22;
    return clamp(state.adShift + meanRevert + monetaryNow + fiscalImmediate + fiscalArriving, -2.2, 2.2);
  }
  function computeBalanceTilt(state) {
    const inflationPressure = Math.max(0, state.inflation - 2.2) * 0.115 - Math.max(0, 1.4 - state.inflation) * 0.06;
    const recessionPressure = Math.max(0, state.unemployment - 4.6) * 0.135;
    const rawTilt = inflationPressure - recessionPressure;
    return clamp(rawTilt, -0.36, 0.36);
  }
  function getBalanceStatusLabel(state) {
    const infOk = state.inflation >= 1.3 && state.inflation <= 3;
    const unempOk = state.unemployment >= 3.5 && state.unemployment <= 5.5;
    if (infOk && unempOk) {
      return { label: "Soft Landing Zone", tone: "good" };
    }
    if (state.inflation > 3.6 && state.unemployment > 5.8) {
      return { label: "Stagflation Risk", tone: "bad" };
    }
    if (state.inflation > 3) {
      return { label: "Overheating", tone: state.inflation >= 4.2 ? "bad" : "warn" };
    }
    if (state.unemployment > 5.5) {
      return { label: "Recession Risk", tone: state.unemployment >= 6.8 ? "bad" : "warn" };
    }
    return { label: "Cooling Slightly", tone: "warn" };
  }
  function advanceQuarter(state) {
    if (state.screen !== "playing") {
      return { newShock: null, shuffleTriggered: false, shuffleTarget: null, finished: false };
    }
    state.prevInflation = state.inflation;
    state.prevUnemployment = state.unemployment;
    state.prevSatisfaction = state.satisfaction;
    state.prevDebtGdp = state.debtGdp;
    const nextQuarter = state.quarter + 1;
    const shock = SHOCK_EVENTS[nextQuarter] ?? null;
    const monTotal = computeMonetaryImpulse(state.interestRate);
    const monNow = monTotal * 0.72 + state.pendingRateLag;
    const nextRateLag = monTotal * 0.28;
    const fiscTotal = computeFiscalImpulse(state.taxRate, state.infraSpending);
    const fiscNow = fiscTotal * 0.28 + state.pendingFiscalImpulse;
    const nextFiscalLag = fiscTotal * 0.72;
    const adNaturalDecay = -state.adShift * 0.22;
    const srasNaturalHeal = -state.srasShift * 0.14;
    const shockAd = shock ? shock.adDelta : 0;
    const shockSras = shock ? shock.srasDelta : 0;
    state.adShift = clamp(state.adShift + adNaturalDecay + monNow + fiscNow + shockAd, -2.2, 2.2);
    state.srasShift = clamp(state.srasShift + srasNaturalHeal + shockSras, -1.8, 1.4);
    state.pendingFiscalImpulse = nextFiscalLag;
    state.pendingRateLag = nextRateLag;
    const targetInf = 2 + state.adShift * 1.85 - state.srasShift * 1.45;
    const shockInfPulse = shock ? shock.inflationPulse * 0.45 : 0;
    state.inflation = round1(clamp(state.inflation * 0.46 + targetInf * 0.54 + shockInfPulse, -0.5, 11.5));
    const targetUnemp = 4.4 - state.adShift * 1.45 - state.srasShift * 1.15;
    const shockUnempPulse = shock ? shock.unemploymentPulse * 0.45 : 0;
    state.unemployment = round1(clamp(state.unemployment * 0.48 + targetUnemp * 0.52 + shockUnempPulse, 2.2, 12.5));
    const primaryDeficit = (state.infraSpending - 200) * 0.011 + (25 - state.taxRate) * 0.14;
    const debtService = Math.max(0, state.interestRate - 3) * 0.12;
    const growthRelief = state.unemployment < 4.8 ? -0.25 : 0.2;
    state.debtGdp = round1(clamp(state.debtGdp + primaryDeficit + debtService + growthRelief, 35, 130));
    const infPain = Math.max(0, state.inflation - 3) * 3.8 + Math.max(0, 0.8 - state.inflation) * 2.5;
    const unempPain = Math.max(0, state.unemployment - 5.2) * 4.5;
    const debtPain = Math.max(0, state.debtGdp - 85) * 0.4;
    const softBonus = state.inflation >= 1.3 && state.inflation <= 3 && state.unemployment >= 3.5 && state.unemployment <= 5.5 ? 6.5 : 1.5;
    state.satisfaction = Math.round(clamp(state.satisfaction + softBonus - infPain - unempPain - debtPain, 10, 100));
    if (state.inflation >= 4.7) {
      state.highInflationStreak += 1;
    } else {
      state.highInflationStreak = 0;
    }
    let shuffleTriggered = false;
    let shuffleTarget = null;
    if (state.freezeQuartersLeft > 0) {
      state.freezeQuartersLeft -= 1;
      if (state.freezeQuartersLeft <= 0) {
        state.frozenLever = "none";
      }
    } else if (nextQuarter <= state.maxQuarters && (state.satisfaction < 45 || state.highInflationStreak >= 2)) {
      shuffleTarget = state.highInflationStreak >= 2 && state.shufflesTriggered % 2 === 1 ? "monetary" : "fiscal";
      state.frozenLever = shuffleTarget;
      state.freezeQuartersLeft = 2;
      state.shufflesTriggered += 1;
      state.highInflationStreak = 0;
      shuffleTriggered = true;
    }
    state.quarter = nextQuarter;
    if (shock) {
      state.activeShockId = shock.id;
      state.activeTickerBadge = shock.badge;
      state.activeTickerSeverity = shock.severity;
      state.activeTickerText = shock.tickerText;
    } else {
      const status = getBalanceStatusLabel(state);
      state.activeShockId = "steady";
      state.activeTickerBadge = status.tone === "good" ? "ON TARGET" : status.tone === "bad" ? "WARNING" : "WATCH";
      state.activeTickerSeverity = status.tone === "good" ? "calm" : status.tone === "bad" ? "alert" : "warn";
      state.activeTickerText = status.tone === "good" ? `Q${state.quarter}: Economy inside the Soft Landing zone! Stay steady and watch policy lags.` : state.inflation > 3.5 ? `Q${state.quarter}: Inflation at ${state.inflation.toFixed(1)}% is squeezing family budgets\u2014cool demand carefully.` : state.unemployment > 5.5 ? `Q${state.quarter}: Unemployment rose to ${state.unemployment.toFixed(1)}%\u2014consider supporting jobs and demand.` : `Q${state.quarter}: Markets adjusting to recent policy shifts. Coordinate Fiscal & Monetary levers.`;
    }
    state.history.push({
      quarter: state.quarter,
      inflation: state.inflation,
      unemployment: state.unemployment,
      satisfaction: state.satisfaction,
      debtGdp: state.debtGdp,
      interestRate: state.interestRate,
      taxRate: state.taxRate,
      infraSpending: state.infraSpending,
      adShift: state.adShift,
      srasShift: state.srasShift,
      shockTitle: shock ? shock.title : "Policy Adjustment"
    });
    state.score = computeRunningScore(state);
    const finished = state.quarter >= state.maxQuarters;
    if (finished) {
      state.screen = "gameover";
      if (state.score > state.bestScore) {
        state.bestScore = state.score;
      }
    }
    return {
      newShock: shock,
      shuffleTriggered,
      shuffleTarget,
      finished
    };
  }
  function applyCompromise(state, dealId) {
    const deal = COMPROMISE_DEALS.find((d) => d.id === dealId);
    if (!deal || state.frozenLever === "none") return false;
    state.frozenLever = "none";
    state.freezeQuartersLeft = 0;
    state.compromisesMade += 1;
    state.debtGdp = round1(clamp(state.debtGdp + deal.debtDelta, 35, 130));
    state.satisfaction = Math.round(clamp(state.satisfaction + deal.satisfactionDelta, 10, 100));
    state.inflation = round1(clamp(state.inflation + deal.inflationDelta, -0.5, 11.5));
    state.activeTickerBadge = "COMPROMISE";
    state.activeTickerSeverity = "calm";
    state.activeTickerText = `${deal.title} signed! Policy levers unlocked immediately.`;
    return true;
  }
  function computeRunningScore(state) {
    if (state.history.length === 0) return 0;
    let total = 0;
    for (const snap of state.history) {
      const infErr = Math.abs(snap.inflation - 2);
      const unempErr = Math.abs(snap.unemployment - 4.5);
      const qScore = Math.max(0, 100 - infErr * 15 - unempErr * 14);
      total += qScore;
    }
    const avgCore = total / state.history.length;
    const satBonus = (state.satisfaction - 50) * 0.25;
    const debtPenalty = Math.max(0, state.debtGdp - 80) * 0.55;
    return Math.round(clamp(avgCore + satBonus - debtPenalty, 0, 100));
  }
  function evaluateFinalOutcome(state) {
    const score = computeRunningScore(state);
    const avgInflation = round1(
      state.history.reduce((acc, s) => acc + s.inflation, 0) / Math.max(1, state.history.length)
    );
    const avgUnemployment = round1(
      state.history.reduce((acc, s) => acc + s.unemployment, 0) / Math.max(1, state.history.length)
    );
    const finalInf = state.inflation;
    const finalUnemp = state.unemployment;
    let outcomeTitle = "Near Soft Landing";
    let summary = "";
    if (finalInf >= 1.2 && finalInf <= 3.1 && finalUnemp >= 3.4 && finalUnemp <= 5.6 && state.satisfaction >= 52) {
      outcomeTitle = "Soft Landing Achieved!";
      summary = `Masterful stewardship! You landed Quarter 12 with ${finalInf.toFixed(1)}% inflation and ${finalUnemp.toFixed(1)}% unemployment while keeping public trust at ${state.satisfaction}%.`;
    } else if (finalInf > 3.8 && finalUnemp > 5.8) {
      outcomeTitle = "Stagflation Trap";
      summary = `Both prices (${finalInf.toFixed(1)}%) and joblessness (${finalUnemp.toFixed(1)}%) remained elevated after the supply shock. Balancing supply shocks requires steady, coordinated nudges.`;
    } else if (finalInf > 3.6) {
      outcomeTitle = "Overheated Economy";
      summary = `Employment stayed strong, but inflation finished high at ${finalInf.toFixed(1)}%. Earlier interest-rate hikes or tighter budgets could have cooled demand sooner.`;
    } else if (finalUnemp > 5.8) {
      outcomeTitle = "Recession Landing";
      summary = `You tamed inflation (${finalInf.toFixed(1)}%), but unemployment climbed to ${finalUnemp.toFixed(1)}%. Easing interest rates earlier or adding targeted infrastructure stimulus would have protected more jobs.`;
    } else {
      outcomeTitle = "Bumpy Landing \u2014 Almost There";
      summary = `You steered through major demand and oil shocks to finish at ${finalInf.toFixed(1)}% inflation and ${finalUnemp.toFixed(1)}% unemployment. Fine-tuning policy lags can push you into a textbook Soft Landing!`;
    }
    let grade = "D";
    if (score >= 90) grade = "S";
    else if (score >= 80) grade = "A";
    else if (score >= 68) grade = "B";
    else if (score >= 55) grade = "C";
    const debtNote = state.debtGdp > 82 ? `National Debt climbed to ${state.debtGdp.toFixed(1)}% of GDP\u2014leaning slightly more on Monetary interest rates during booms saves fiscal room for recessions.` : `You kept National Debt disciplined at ${state.debtGdp.toFixed(1)}% of GDP while coordinating Parliament's budget with the Central Bank's rate dial.`;
    const shuffleNote = state.shufflesTriggered > 0 ? ` You navigated ${state.shufflesTriggered} Cabinet Shuffle(s) and signed ${state.compromisesMade} Bipartisan Compromise(s).` : " You kept Public Satisfaction steady enough to avoid any Cabinet Shuffle freezes!";
    return {
      score,
      grade,
      outcomeTitle,
      summary,
      coordinationLesson: debtNote + shuffleNote,
      avgInflation,
      avgUnemployment,
      finalDebt: state.debtGdp,
      finalSatisfaction: state.satisfaction
    };
  }

  // src/renderer.ts
  var CockpitRenderer = class {
    canvas;
    ctx;
    bgImg;
    pedestalImg;
    bgReady = false;
    pedestalReady = false;
    width = 1280;
    height = 720;
    dpr = 1;
    // Spring-damped balance scale physics
    beamAngle = 0.22;
    beamVel = 0;
    animTime = 0;
    smoothAd = 0.65;
    smoothSras = 0;
    motes = [];
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = context;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgReady = true;
      };
      this.bgImg.src = "assets/backgrounds/treasury_cockpit.png";
      this.pedestalImg = new Image();
      this.pedestalImg.onload = () => {
        this.pedestalReady = true;
      };
      this.pedestalImg.src = "assets/sprites/scale_pedestal.png";
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 8e-3,
          alpha: 0.15 + Math.random() * 0.32
        });
      }
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, rect.width || window.innerWidth);
      this.height = Math.max(240, rect.height || window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    impulseScale(deltaVel) {
      this.beamVel += deltaVel;
    }
    step(dt, state) {
      const clampedDt = Math.min(dt, 0.05);
      this.animTime += clampedDt;
      const targetAngle = state.screen === "title" ? Math.sin(this.animTime * 0.7) * 0.14 : computeBalanceTilt(state);
      const stiffness = 26;
      const damping = 5.4;
      const force = (targetAngle - this.beamAngle) * stiffness - this.beamVel * damping;
      this.beamVel += force * clampedDt;
      this.beamAngle += this.beamVel * clampedDt;
      const lerpRate = Math.min(1, clampedDt * 6);
      this.smoothAd += (state.adShift - this.smoothAd) * lerpRate;
      this.smoothSras += (state.srasShift - this.smoothSras) * lerpRate;
      for (const m of this.motes) {
        m.x += m.vx * clampedDt;
        m.y += m.vy * clampedDt;
        if (m.y < -0.02) {
          m.y = 1.02;
          m.x = Math.random();
        }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }
    }
    render(state, stageRect) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackground(ctx);
      this.drawDustMotes(ctx);
      const stageW = Math.max(260, stageRect.right - stageRect.left);
      const stageH = Math.max(120, stageRect.bottom - stageRect.top);
      const isPortrait = stageW < 620 && stageH > stageW * 0.78;
      if (isPortrait) {
        const scaleBox = {
          x: stageRect.left + 8,
          y: stageRect.top + 4,
          w: stageW - 16,
          h: stageH * 0.52
        };
        const chartBox = {
          x: stageRect.left + 8,
          y: stageRect.top + stageH * 0.54,
          w: stageW - 16,
          h: stageH * 0.44
        };
        this.drawBalanceScale(ctx, scaleBox, state);
        this.drawAdAsChart(ctx, chartBox, state);
      } else {
        const padX = Math.min(28, stageW * 0.03);
        const innerW = stageW - padX * 2;
        const gap = Math.min(22, innerW * 0.03);
        const scaleW = innerW * 0.54;
        const chartW = innerW - scaleW - gap;
        const padY = Math.min(12, stageH * 0.05);
        const scaleBox = {
          x: stageRect.left + padX,
          y: stageRect.top + padY,
          w: scaleW,
          h: stageH - padY * 2
        };
        const chartBox = {
          x: scaleBox.x + scaleW + gap,
          y: stageRect.top + padY,
          w: chartW,
          h: stageH - padY * 2
        };
        this.drawBalanceScale(ctx, scaleBox, state);
        this.drawAdAsChart(ctx, chartBox, state);
      }
      ctx.restore();
    }
    drawBackground(ctx) {
      const w = this.width;
      const h = this.height;
      if (this.bgReady) {
        const imgAspect = this.bgImg.width / this.bgImg.height;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let drawX = 0;
        let drawY = 0;
        if (viewAspect > imgAspect) {
          drawH = w / imgAspect;
          drawY = (h - drawH) * 0.5;
        } else {
          drawW = h * imgAspect;
          drawX = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImg, drawX, drawY, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "#0c1726");
        grad.addColorStop(1, "#08101b");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      vig.addColorStop(0, "rgba(9, 18, 30, 0.25)");
      vig.addColorStop(1, "rgba(6, 12, 22, 0.68)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
    drawDustMotes(ctx) {
      ctx.save();
      for (const m of this.motes) {
        ctx.beginPath();
        ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 200, 120, ${m.alpha})`;
        ctx.fill();
      }
      ctx.restore();
    }
    drawBalanceScale(ctx, box, state) {
      ctx.save();
      this.roundRect(ctx, box.x, box.y, box.w, box.h, 14);
      ctx.fillStyle = "rgba(10, 19, 32, 0.58)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(212, 166, 74, 0.35)";
      ctx.stroke();
      const cx = box.x + box.w * 0.5;
      const baseBottomY = box.y + box.h - 14;
      const compact = box.h < 200;
      ctx.font = `700 ${compact ? 11 : 13}px "SpaceMono", monospace`;
      ctx.fillStyle = "#e7c271";
      ctx.textAlign = "center";
      ctx.fillText("ECONOMIC BALANCE FULCRUM", cx, box.y + (compact ? 16 : 22));
      const pivotY = box.y + box.h * (compact ? 0.38 : 0.36);
      const pedestalHeight = Math.max(70, baseBottomY - pivotY + 26);
      if (this.pedestalReady) {
        const srcY = 185;
        const srcH = 327;
        const srcW = 128;
        const scale = pedestalHeight / srcH;
        const drawW = srcW * scale;
        const drawH = pedestalHeight;
        ctx.drawImage(
          this.pedestalImg,
          0,
          srcY,
          srcW,
          srcH,
          cx - drawW * 0.5,
          baseBottomY - drawH,
          drawW,
          drawH
        );
      } else {
        ctx.fillStyle = "#b98c35";
        ctx.fillRect(cx - 8, pivotY, 16, baseBottomY - pivotY);
      }
      const arcR = Math.min(box.w * 0.16, box.h * 0.24, 58);
      ctx.save();
      ctx.translate(cx, pivotY);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, arcR, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.strokeStyle = "rgba(223, 77, 77, 0.55)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, arcR, -Math.PI * 0.68, -Math.PI * 0.32);
      ctx.strokeStyle = "rgba(226, 150, 50, 0.78)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, arcR, -Math.PI * 0.58, -Math.PI * 0.42);
      ctx.strokeStyle = "#2ea375";
      ctx.stroke();
      const needleAngle = -Math.PI * 0.5 + this.beamAngle * 1.45;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(needleAngle) * (arcR + 7), Math.sin(needleAngle) * (arcR + 7));
      ctx.strokeStyle = "#f8e09e";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
      const halfBeam = Math.min(box.w * 0.34, 170);
      const cosA = Math.cos(this.beamAngle);
      const sinA = Math.sin(this.beamAngle);
      const leftX = cx - halfBeam * cosA;
      const leftY = pivotY - halfBeam * sinA;
      const rightX = cx + halfBeam * cosA;
      const rightY = pivotY + halfBeam * sinA;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(leftX, leftY + 3);
      ctx.lineTo(rightX, rightY + 3);
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.stroke();
      const beamGrad = ctx.createLinearGradient(leftX, leftY - 6, leftX, leftY + 6);
      beamGrad.addColorStop(0, "#f7dd97");
      beamGrad.addColorStop(0.5, "#c9963a");
      beamGrad.addColorStop(1, "#8c621c");
      ctx.beginPath();
      ctx.moveTo(leftX, leftY);
      ctx.lineTo(rightX, rightY);
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, pivotY, 9, 0, Math.PI * 2);
      ctx.fillStyle = "#f3d485";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#0d1828";
      ctx.stroke();
      ctx.restore();
      const chainLen = Math.min(box.h * 0.32, 86);
      const panW = Math.min(box.w * 0.24, 96);
      const jobPressure = Math.max(0, (state.unemployment - 3.5) / 5);
      const infPressure = Math.max(0, (state.inflation - 1) / 5.5);
      this.drawHangingPan(
        ctx,
        leftX,
        leftY,
        chainLen,
        panW,
        "JOBS / GROWTH",
        `${state.unemployment.toFixed(1)}% Unemp.`,
        jobPressure,
        state.unemployment > 5.5 ? "#df4d4d" : "#57b8d4",
        compact
      );
      this.drawHangingPan(
        ctx,
        rightX,
        rightY,
        chainLen,
        panW,
        "INFLATION",
        `${state.inflation.toFixed(1)}% Prices`,
        infPressure,
        state.inflation >= 3.5 ? "#df4d4d" : state.inflation > 2.8 ? "#e29632" : "#2ea375",
        compact
      );
      ctx.restore();
    }
    drawHangingPan(ctx, anchorX, anchorY, chainLen, panW, title, sublabel, weightFactor, accentColor, compact) {
      const panY = anchorY + chainLen;
      const halfW = panW * 0.5;
      ctx.strokeStyle = "rgba(231, 194, 113, 0.78)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(anchorX - halfW * 0.85, panY);
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(anchorX + halfW * 0.85, panY);
      ctx.stroke();
      const stackCount = Math.max(1, Math.min(5, Math.round(1 + weightFactor * 4)));
      for (let i = 0; i < stackCount; i++) {
        const bw = panW * (0.58 - i * 0.05);
        const bh = compact ? 5 : 7;
        const by = panY - (i + 1) * (bh + 1.5);
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = 0.85;
        this.roundRect(ctx, anchorX - bw * 0.5, by, bw, bh, 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(13, 24, 40, 0.65)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      const panGrad = ctx.createLinearGradient(anchorX - halfW, panY, anchorX + halfW, panY + 12);
      panGrad.addColorStop(0, "#9c7124");
      panGrad.addColorStop(0.5, "#f2d07e");
      panGrad.addColorStop(1, "#8c621c");
      ctx.beginPath();
      ctx.moveTo(anchorX - halfW, panY);
      ctx.quadraticCurveTo(anchorX, panY + (compact ? 14 : 18), anchorX + halfW, panY);
      ctx.closePath();
      ctx.fillStyle = panGrad;
      ctx.fill();
      ctx.strokeStyle = "#f8e09e";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.font = `700 ${compact ? 10 : 11}px "SpaceMono", monospace`;
      ctx.fillStyle = "#f6f1e4";
      ctx.fillText(title, anchorX, panY + (compact ? 22 : 28));
      ctx.font = `400 ${compact ? 10 : 11}px "SpaceMono", monospace`;
      ctx.fillStyle = accentColor;
      ctx.fillText(sublabel, anchorX, panY + (compact ? 33 : 42));
    }
    drawAdAsChart(ctx, box, state) {
      ctx.save();
      this.roundRect(ctx, box.x, box.y, box.w, box.h, 14);
      ctx.fillStyle = "rgba(10, 19, 32, 0.72)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(212, 166, 74, 0.42)";
      ctx.stroke();
      const compact = box.h < 185 || box.w < 250;
      const padL = compact ? 32 : 44;
      const padR = 14;
      const padT = compact ? 26 : 34;
      const padB = compact ? 24 : 30;
      const plotX = box.x + padL;
      const plotY = box.y + padT;
      const plotW = Math.max(80, box.w - padL - padR);
      const plotH = Math.max(60, box.h - padT - padB);
      ctx.font = `700 ${compact ? 10 : 13}px "SpaceMono", monospace`;
      ctx.fillStyle = "#e7c271";
      ctx.textAlign = "left";
      ctx.fillText(box.w < 250 ? "AD / AS CURVES" : "AGGREGATE DEMAND & SUPPLY", box.x + 12, box.y + (compact ? 16 : 22));
      ctx.strokeStyle = "rgba(246, 241, 228, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const gy = plotY + plotH * i / 4;
        ctx.beginPath();
        ctx.moveTo(plotX, gy);
        ctx.lineTo(plotX + plotW, gy);
        ctx.stroke();
        const gx = plotX + plotW * i / 4;
        ctx.beginPath();
        ctx.moveTo(gx, plotY);
        ctx.lineTo(gx, plotY + plotH);
        ctx.stroke();
      }
      const toPx = (nx) => plotX + (nx + 2.6) / 5.2 * plotW;
      const toPy = (ny) => plotY + plotH - (ny + 2.6) / 5.2 * plotH;
      const zoneLeft = toPx(-0.48);
      const zoneRight = toPx(0.48);
      const zoneTop = toPy(0.52);
      const zoneBottom = toPy(-0.45);
      ctx.fillStyle = "rgba(46, 163, 117, 0.17)";
      ctx.fillRect(zoneLeft, zoneTop, zoneRight - zoneLeft, zoneBottom - zoneTop);
      ctx.strokeStyle = "rgba(46, 163, 117, 0.6)";
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(zoneLeft, zoneTop, zoneRight - zoneLeft, zoneBottom - zoneTop);
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(246, 241, 228, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(plotX, plotY);
      ctx.lineTo(plotX, plotY + plotH);
      ctx.lineTo(plotX + plotW, plotY + plotH);
      ctx.stroke();
      ctx.font = `400 ${compact ? 9 : 10}px "SpaceMono", monospace`;
      ctx.fillStyle = "#c8c1b0";
      ctx.textAlign = "center";
      ctx.fillText("Real GDP (Output & Jobs) \u2192", plotX + plotW * 0.5, box.y + box.h - (compact ? 6 : 9));
      ctx.save();
      ctx.translate(box.x + (compact ? 12 : 14), plotY + plotH * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Prices (Inflation) \u2192", 0, 0);
      ctx.restore();
      const lrasX = toPx(0);
      ctx.strokeStyle = "rgba(231, 194, 113, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(lrasX, plotY + 4);
      ctx.lineTo(lrasX, plotY + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#e7c271";
      ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
      ctx.textAlign = "center";
      ctx.fillText("LRAS", lrasX, plotY + 12);
      ctx.save();
      ctx.beginPath();
      ctx.rect(plotX, plotY, plotW, plotH);
      ctx.clip();
      const sras = this.smoothSras;
      const srasColor = sras < -0.3 ? "#df4d4d" : "#e7c271";
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const nx = -2.4 + i / 32 * 4.8;
        const dx = nx - sras;
        const ny = 0.75 * dx + 0.07 * dx * Math.abs(dx);
        const px = toPx(nx);
        const py = toPy(ny);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = srasColor;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      const projAd = computeProjectedAD(state);
      if (state.screen === "playing" && Math.abs(projAd - this.smoothAd) > 0.05) {
        ctx.beginPath();
        for (let i = 0; i <= 32; i++) {
          const nx = -2.4 + i / 32 * 4.8;
          const ny = -0.82 * (nx - projAd);
          const px = toPx(nx);
          const py = toPy(ny);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = "rgba(130, 232, 192, 0.75)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const ad = this.smoothAd;
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const nx = -2.4 + i / 32 * 4.8;
        const ny = -0.82 * (nx - ad);
        const px = toPx(nx);
        const py = toPy(ny);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "#57b8d4";
      ctx.lineWidth = 2.8;
      ctx.stroke();
      const eqX = (0.82 * ad + 0.75 * sras) / 1.57;
      const eqY = -0.82 * (eqX - ad);
      const epx = toPx(eqX);
      const epy = toPy(eqY);
      const pulse = 8 + Math.sin(this.animTime * 4) * 2.5;
      ctx.beginPath();
      ctx.arc(epx, epy, pulse, 0, Math.PI * 2);
      ctx.fillStyle = state.inflation >= 3.5 ? "rgba(223, 77, 77, 0.3)" : "rgba(46, 163, 117, 0.32)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(epx, epy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#f6f1e4";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = state.inflation >= 3.5 ? "#df4d4d" : "#2ea375";
      ctx.stroke();
      ctx.font = `700 ${compact ? 10 : 11}px "SpaceMono", monospace`;
      ctx.fillStyle = "#57b8d4";
      ctx.textAlign = "left";
      ctx.fillText("AD", Math.min(plotX + plotW - 24, toPx(ad + 1.35)), Math.min(plotY + plotH - 8, toPy(-1.1)));
      ctx.fillStyle = srasColor;
      ctx.fillText("SRAS", Math.min(plotX + plotW - 36, toPx(sras + 1.35)), Math.max(plotY + 14, toPy(1.05)));
      ctx.restore();
      if (!compact) {
        ctx.font = `400 10px "SpaceMono", monospace`;
        ctx.textAlign = "right";
        ctx.fillStyle = "#8df0c4";
        ctx.fillText("--- Projected AD", box.x + box.w - 14, box.y + 21);
      }
      ctx.restore();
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

  // src/ui.ts
  var CockpitUI = class {
    callbacks;
    hudLayer = document.getElementById("hud-layer");
    warningFrame = document.getElementById("warning-frame");
    stageSpacer = document.getElementById("stage-spacer");
    // Title
    titleOverlay = document.getElementById("title-overlay");
    titleBestScore = document.getElementById("title-best-score");
    // Top HUD
    hudQuarter = document.getElementById("hud-quarter");
    cardInflation = document.getElementById("card-inflation");
    cardUnemployment = document.getElementById("card-unemployment");
    cardSatisfaction = document.getElementById("card-satisfaction");
    cardDebt = document.getElementById("card-debt");
    valInflation = document.getElementById("val-inflation");
    deltaInflation = document.getElementById("delta-inflation");
    barInflation = document.getElementById("bar-inflation");
    valUnemployment = document.getElementById("val-unemployment");
    deltaUnemployment = document.getElementById("delta-unemployment");
    barUnemployment = document.getElementById("bar-unemployment");
    valSatisfaction = document.getElementById("val-satisfaction");
    deltaSatisfaction = document.getElementById("delta-satisfaction");
    barSatisfaction = document.getElementById("bar-satisfaction");
    valDebt = document.getElementById("val-debt");
    deltaDebt = document.getElementById("delta-debt");
    barDebt = document.getElementById("bar-debt");
    muteGlyph = document.getElementById("mute-glyph");
    muteLabel = document.getElementById("mute-label");
    // Ticker
    tickerBadge = document.getElementById("ticker-badge");
    tickerText = document.getElementById("ticker-text");
    // Levers
    sliderTax = document.getElementById("slider-tax");
    readoutTax = document.getElementById("readout-tax");
    sliderSpending = document.getElementById("slider-spending");
    readoutSpending = document.getElementById("readout-spending");
    fiscalPipeline = document.getElementById("fiscal-pipeline");
    sliderRate = document.getElementById("slider-rate");
    readoutRate = document.getElementById("readout-rate");
    monetaryStance = document.getElementById("monetary-stance");
    btnAdvanceSub = document.getElementById("btn-advance-sub");
    balanceStatusText = document.getElementById("balance-status-text");
    // Freezes
    freezeFiscal = document.getElementById("freeze-fiscal");
    freezeFiscalQ = document.getElementById("freeze-fiscal-q");
    freezeMonetary = document.getElementById("freeze-monetary");
    freezeMonetaryQ = document.getElementById("freeze-monetary-q");
    // Tutorial
    tutorialCard = document.getElementById("tutorial-backdrop");
    tutPortrait = document.getElementById("tut-portrait");
    tutStepBadge = document.getElementById("tut-step-badge");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutTip = document.getElementById("tut-tip");
    btnTutPrev = document.getElementById("btn-tut-prev");
    btnTutNext = document.getElementById("btn-tut-next");
    // Concept Wizard Modal
    conceptModal = document.getElementById("concept-modal");
    conceptPortrait = document.getElementById("concept-portrait");
    conceptKicker = document.getElementById("concept-kicker");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptTermTitle = document.getElementById("concept-term-title");
    conceptTermDef = document.getElementById("concept-term-def");
    conceptAdvice = document.getElementById("concept-advice");
    // Compromise Modal
    compromiseModal = document.getElementById("compromise-modal");
    dealList = document.getElementById("deal-list");
    // Glossary Modal
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    // Game Over Modal
    gameoverModal = document.getElementById("gameover-modal");
    goOutcome = document.getElementById("go-outcome");
    goGrade = document.getElementById("go-grade");
    goScore = document.getElementById("go-score");
    goSummary = document.getElementById("go-summary");
    goStatsGrid = document.getElementById("go-stats-grid");
    goSparkline = document.getElementById("go-sparkline");
    goLessons = document.getElementById("go-lessons");
    highlightedEl = null;
    currentState = null;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
      this.renderGlossaryList();
    }
    bindEvents() {
      document.getElementById("btn-start")?.addEventListener("click", () => this.callbacks.onStart());
      document.getElementById("btn-advance")?.addEventListener("click", () => this.callbacks.onAdvanceQuarter());
      document.getElementById("btn-mute")?.addEventListener("click", () => this.callbacks.onToggleMute());
      document.getElementById("btn-play-again")?.addEventListener("click", () => this.callbacks.onPlayAgain());
      this.sliderTax.addEventListener("input", () => {
        this.callbacks.onLeverChange("tax", Number(this.sliderTax.value));
      });
      document.getElementById("btn-tax-down")?.addEventListener("click", () => {
        this.callbacks.onLeverChange("tax", Math.max(15, Number(this.sliderTax.value) - 1));
      });
      document.getElementById("btn-tax-up")?.addEventListener("click", () => {
        this.callbacks.onLeverChange("tax", Math.min(45, Number(this.sliderTax.value) + 1));
      });
      this.sliderSpending.addEventListener("input", () => {
        this.callbacks.onLeverChange("spending", Number(this.sliderSpending.value));
      });
      document.getElementById("btn-spend-down")?.addEventListener("click", () => {
        this.callbacks.onLeverChange("spending", Math.max(100, Number(this.sliderSpending.value) - 10));
      });
      document.getElementById("btn-spend-up")?.addEventListener("click", () => {
        this.callbacks.onLeverChange("spending", Math.min(400, Number(this.sliderSpending.value) + 10));
      });
      this.sliderRate.addEventListener("input", () => {
        this.callbacks.onLeverChange("rate", Number(this.sliderRate.value));
      });
      document.getElementById("btn-rate-down")?.addEventListener("click", () => {
        const next = Math.max(0.5, Math.round((Number(this.sliderRate.value) - 0.5) * 4) / 4);
        this.callbacks.onLeverChange("rate", next);
      });
      document.getElementById("btn-rate-up")?.addEventListener("click", () => {
        const next = Math.min(10, Math.round((Number(this.sliderRate.value) + 0.5) * 4) / 4);
        this.callbacks.onLeverChange("rate", next);
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => this.openGlossary());
      document.getElementById("btn-glossary-close")?.addEventListener("click", () => {
        this.glossaryModal.classList.add("hidden");
      });
      document.querySelectorAll("[data-glossary]").forEach((el) => {
        el.addEventListener("click", () => {
          const termId = el.getAttribute("data-glossary") ?? void 0;
          this.openGlossary(termId);
        });
      });
      document.getElementById("btn-tut-skip")?.addEventListener("click", () => {
        this.clearHighlight();
        this.callbacks.onTutorialDone();
      });
      this.btnTutPrev.addEventListener("click", () => {
        if (!this.currentState) return;
        this.callbacks.onTutorialStepChange(Math.max(0, this.currentState.tutorialStep - 1));
      });
      this.btnTutNext.addEventListener("click", () => {
        if (!this.currentState) return;
        if (this.currentState.tutorialStep >= TUTORIAL_STEPS.length - 1) {
          this.clearHighlight();
          this.callbacks.onTutorialDone();
        } else {
          this.callbacks.onTutorialStepChange(this.currentState.tutorialStep + 1);
        }
      });
      document.getElementById("btn-concept-close")?.addEventListener("click", () => {
        this.conceptModal.classList.add("hidden");
      });
      document.getElementById("btn-compromise-fiscal")?.addEventListener("click", () => this.openCompromiseModal());
      document.getElementById("btn-compromise-monetary")?.addEventListener("click", () => this.openCompromiseModal());
      document.getElementById("btn-compromise-cancel")?.addEventListener("click", () => {
        this.compromiseModal.classList.add("hidden");
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.glossaryModal.classList.add("hidden");
          this.compromiseModal.classList.add("hidden");
          this.conceptModal.classList.add("hidden");
        } else if (e.key === "m" || e.key === "M") {
          this.callbacks.onToggleMute();
        } else if ((e.key === "Enter" || e.key === " ") && this.currentState?.screen === "playing") {
          const anyModalOpen = !this.conceptModal.classList.contains("hidden") || !this.compromiseModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden") || !this.tutorialCard.classList.contains("hidden");
          if (!anyModalOpen && document.activeElement?.tagName !== "BUTTON") {
            e.preventDefault();
            this.callbacks.onAdvanceQuarter();
          }
        }
      });
    }
    getStageRect() {
      if (this.hudLayer.classList.contains("hidden")) {
        return { top: 40, bottom: window.innerHeight - 40, left: 20, right: window.innerWidth - 20 };
      }
      const r = this.stageSpacer.getBoundingClientRect();
      if (r.height < 60) {
        return { top: 90, bottom: window.innerHeight - 160, left: 16, right: window.innerWidth - 16 };
      }
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    }
    updateMuteButton(muted) {
      this.muteGlyph.textContent = muted ? "\u2715" : "\u266A";
      this.muteLabel.textContent = muted ? "Muted" : "Audio";
    }
    sync(state) {
      this.currentState = state;
      const isTitle = state.screen === "title";
      const isPlaying = state.screen === "playing";
      const isOver = state.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudLayer.classList.toggle("hidden", isTitle);
      this.gameoverModal.classList.toggle("hidden", !isOver);
      if (isTitle) {
        this.titleBestScore.textContent = state.bestScore > 0 ? `Best Stewardship Score: ${state.bestScore} / 100` : "";
        this.warningFrame.classList.remove("active");
        this.tutorialCard.classList.add("hidden");
        this.clearHighlight();
        return;
      }
      const inflationAlert = state.inflation >= 3.5;
      this.warningFrame.classList.toggle("active", isPlaying && inflationAlert);
      this.cardInflation.classList.toggle("alert-pulse", inflationAlert);
      this.hudQuarter.textContent = `Q${state.quarter} / ${state.maxQuarters}`;
      this.btnAdvanceSub.textContent = state.quarter < state.maxQuarters ? `Simulate Q${state.quarter} \u2192 Q${state.quarter + 1}` : "Final Review";
      this.valInflation.textContent = `${state.inflation.toFixed(1)}%`;
      const infDiff = state.inflation - state.prevInflation;
      this.deltaInflation.textContent = state.quarter === 1 ? "SPIKE" : `${infDiff >= 0 ? "+" : ""}${infDiff.toFixed(1)}%`;
      this.deltaInflation.className = `metric-delta ${state.inflation >= 3.5 ? "bad" : state.inflation <= 2.8 && state.inflation >= 1.3 ? "good" : "warn"}`;
      this.barInflation.style.width = `${Math.min(100, Math.max(4, state.inflation / 8 * 100))}%`;
      this.barInflation.style.backgroundColor = state.inflation >= 3.5 ? "#df4d4d" : state.inflation <= 2.8 && state.inflation >= 1.3 ? "#2ea375" : "#e29632";
      this.valUnemployment.textContent = `${state.unemployment.toFixed(1)}%`;
      const unDiff = state.unemployment - state.prevUnemployment;
      this.deltaUnemployment.textContent = `${unDiff >= 0 ? "+" : ""}${unDiff.toFixed(1)}%`;
      this.deltaUnemployment.className = `metric-delta ${state.unemployment > 5.8 ? "bad" : state.unemployment <= 5.2 && state.unemployment >= 3.5 ? "good" : "warn"}`;
      this.barUnemployment.style.width = `${Math.min(100, Math.max(6, state.unemployment / 10 * 100))}%`;
      this.barUnemployment.style.backgroundColor = state.unemployment > 5.8 ? "#df4d4d" : state.unemployment <= 5.2 ? "#57b8d4" : "#e29632";
      this.cardUnemployment.classList.toggle("status-good", state.unemployment >= 3.5 && state.unemployment <= 5.2);
      this.cardUnemployment.classList.toggle("status-warn", state.unemployment > 5.5);
      this.valSatisfaction.textContent = `${state.satisfaction}%`;
      const satDiff = state.satisfaction - state.prevSatisfaction;
      this.deltaSatisfaction.textContent = `${satDiff >= 0 ? "+" : ""}${satDiff}%`;
      this.deltaSatisfaction.className = `metric-delta ${state.satisfaction < 48 ? "bad" : state.satisfaction >= 65 ? "good" : "warn"}`;
      this.barSatisfaction.style.width = `${state.satisfaction}%`;
      this.barSatisfaction.style.backgroundColor = state.satisfaction < 48 ? "#df4d4d" : state.satisfaction >= 65 ? "#2ea375" : "#e29632";
      this.cardSatisfaction.classList.toggle("alert-pulse", state.satisfaction < 46);
      this.valDebt.textContent = `${state.debtGdp.toFixed(1)}%`;
      const debtDiff = state.debtGdp - state.prevDebtGdp;
      this.deltaDebt.textContent = `${debtDiff >= 0 ? "+" : ""}${debtDiff.toFixed(1)}%`;
      this.deltaDebt.className = `metric-delta ${state.debtGdp > 85 ? "bad" : state.debtGdp <= 72 ? "good" : "warn"}`;
      this.barDebt.style.width = `${Math.min(100, Math.max(10, state.debtGdp / 120 * 100))}%`;
      this.barDebt.style.backgroundColor = state.debtGdp > 85 ? "#df4d4d" : "#d4a64a";
      this.tickerBadge.textContent = state.activeTickerBadge;
      this.tickerBadge.className = `ticker-badge ${state.activeTickerSeverity}`;
      this.tickerText.textContent = state.activeTickerText;
      this.sliderTax.value = String(state.taxRate);
      this.readoutTax.textContent = `${state.taxRate}%`;
      this.sliderSpending.value = String(state.infraSpending);
      this.readoutSpending.textContent = `$${state.infraSpending}B`;
      const lagVal = state.pendingFiscalImpulse;
      this.fiscalPipeline.textContent = Math.abs(lagVal) < 0.04 ? "Lag Queue: Neutral" : lagVal > 0 ? `Lag Queue: +Stimulus` : `Lag Queue: \u2212Cooling`;
      this.sliderRate.value = String(state.interestRate);
      this.readoutRate.textContent = `${state.interestRate.toFixed(2)}%`;
      this.monetaryStance.textContent = state.interestRate > 3.75 ? "Tightening (Cooling)" : state.interestRate < 2.5 ? "Stimulating (Easy)" : "Neutral Stance";
      const status = getBalanceStatusLabel(state);
      this.balanceStatusText.textContent = status.label;
      this.balanceStatusText.style.color = status.tone === "good" ? "#8df0c4" : status.tone === "bad" ? "#ff9c9c" : "#ffd38c";
      this.freezeFiscal.classList.toggle("hidden", state.frozenLever !== "fiscal");
      this.freezeFiscalQ.textContent = String(state.freezeQuartersLeft);
      this.freezeMonetary.classList.toggle("hidden", state.frozenLever !== "monetary");
      this.freezeMonetaryQ.textContent = String(state.freezeQuartersLeft);
      this.syncTutorial(state);
      if (isOver) {
        this.renderGameOver(state);
      }
    }
    syncTutorial(state) {
      if (!state.tutorialActive || state.screen !== "playing") {
        this.tutorialCard.classList.add("hidden");
        this.clearHighlight();
        return;
      }
      const step = TUTORIAL_STEPS[state.tutorialStep];
      if (!step) {
        this.tutorialCard.classList.add("hidden");
        this.clearHighlight();
        return;
      }
      this.tutorialCard.classList.remove("hidden");
      this.tutPortrait.src = step.advisor === "central_bank" ? "assets/sprites/advisor_central_bank.png" : "assets/sprites/advisor_treasury.png";
      this.tutPortrait.classList.toggle("is-treasury", step.advisor === "treasury");
      this.tutStepBadge.textContent = `TUTORIAL ${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutTip.textContent = step.tip;
      this.btnTutPrev.classList.toggle("hidden", state.tutorialStep === 0);
      this.btnTutNext.textContent = state.tutorialStep >= TUTORIAL_STEPS.length - 1 ? "Start Steering!" : "Next Step";
      this.clearHighlight();
      if (step.highlightSelector) {
        const target = document.querySelector(step.highlightSelector);
        if (target) {
          target.classList.add("tut-highlight");
          this.highlightedEl = target;
        }
      }
    }
    clearHighlight() {
      if (this.highlightedEl) {
        this.highlightedEl.classList.remove("tut-highlight");
        this.highlightedEl = null;
      }
    }
    showShockConcept(shock) {
      this.conceptPortrait.src = shock.advisor === "central_bank" ? "assets/sprites/advisor_central_bank.png" : "assets/sprites/advisor_treasury.png";
      this.conceptPortrait.classList.toggle("is-treasury", shock.advisor === "treasury");
      this.conceptKicker.textContent = `ECONOMIC BRIEFING \u2022 QUARTER ${shock.quarter}`;
      this.conceptTitle.textContent = shock.title;
      this.conceptBody.textContent = shock.briefing;
      this.conceptTermTitle.textContent = `Key Concept: ${shock.termTitle}`;
      this.conceptTermDef.textContent = shock.termDef;
      this.conceptAdvice.textContent = `Advisor Tip: ${shock.advice}`;
      this.conceptModal.classList.remove("hidden");
    }
    showShuffleConcept(target) {
      this.conceptPortrait.src = target === "monetary" ? "assets/sprites/advisor_central_bank.png" : "assets/sprites/advisor_treasury.png";
      this.conceptPortrait.classList.toggle("is-treasury", target === "fiscal");
      this.conceptKicker.textContent = "CABINET SHUFFLE ALERT";
      this.conceptTitle.textContent = target === "fiscal" ? "Parliament Budget Deadlock!" : "Central Bank Board Review!";
      this.conceptBody.textContent = "Low public satisfaction or prolonged high inflation has shaken confidence in leadership! One of your policy levers is temporarily frozen for 2 quarters.";
      this.conceptTermTitle.textContent = "Key Concept: Policy Independence & Compromise";
      this.conceptTermDef.textContent = 'In real life, when economic pain drags on, lawmakers and central bankers face intense political pressure. You can either manage with your remaining lever for 2 quarters, or click "Negotiate Compromise" to strike a bipartisan deal with a clear trade-off.';
      this.conceptAdvice.textContent = 'Advisor Tip: Click "Negotiate Compromise" on the locked panel if you need that lever immediately!';
      this.conceptModal.classList.remove("hidden");
    }
    openCompromiseModal() {
      this.dealList.innerHTML = "";
      for (const deal of COMPROMISE_DEALS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "deal-btn";
        btn.innerHTML = `
        <div class="deal-name">${deal.title}</div>
        <div class="deal-desc">${deal.description}</div>
        <div class="deal-tradeoff">${deal.tradeoffLabel}</div>
      `;
        btn.addEventListener("click", () => {
          this.compromiseModal.classList.add("hidden");
          this.callbacks.onCompromiseSelect(deal.id);
        });
        this.dealList.appendChild(btn);
      }
      this.compromiseModal.classList.remove("hidden");
    }
    renderGlossaryList() {
      this.glossaryList.innerHTML = "";
      for (const entry of GLOSSARY_ENTRIES) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.dataset.termId = entry.id;
        div.innerHTML = `
        <div class="glossary-term">${entry.term}</div>
        <p class="glossary-def">${entry.definition}</p>
        <p class="glossary-example">Real-world example: ${entry.example}</p>
      `;
        this.glossaryList.appendChild(div);
      }
    }
    openGlossary(focusTermId) {
      this.glossaryModal.classList.remove("hidden");
      let focusedEl = null;
      this.glossaryList.querySelectorAll(".glossary-item").forEach((node) => {
        const el = node;
        const match = focusTermId && el.dataset.termId === focusTermId;
        el.classList.toggle("focused", Boolean(match));
        if (match) focusedEl = el;
      });
      if (focusedEl) {
        focusedEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    renderGameOver(state) {
      const evalRes = evaluateFinalOutcome(state);
      this.goOutcome.textContent = evalRes.outcomeTitle;
      this.goGrade.textContent = evalRes.grade;
      this.goScore.textContent = `${evalRes.score} / 100`;
      this.goSummary.textContent = evalRes.summary;
      this.goLessons.textContent = evalRes.coordinationLesson;
      this.goStatsGrid.innerHTML = `
      <div class="go-stat"><span class="go-stat-lbl">Final Inflation</span><span class="go-stat-val">${state.inflation.toFixed(1)}%</span></div>
      <div class="go-stat"><span class="go-stat-lbl">Final Unemp.</span><span class="go-stat-val">${state.unemployment.toFixed(1)}%</span></div>
      <div class="go-stat"><span class="go-stat-lbl">Satisfaction</span><span class="go-stat-val">${state.satisfaction}%</span></div>
      <div class="go-stat"><span class="go-stat-lbl">National Debt</span><span class="go-stat-val">${state.debtGdp.toFixed(1)}%</span></div>
    `;
      this.renderSparkline(state);
    }
    renderSparkline(state) {
      const w = 560;
      const h = 120;
      const padX = 24;
      const padY = 14;
      const maxVal = 10;
      const n = Math.max(2, state.history.length);
      const xOf = (idx) => padX + idx / (n - 1) * (w - padX * 2);
      const yOf = (val) => h - padY - Math.min(maxVal, Math.max(0, val)) / maxVal * (h - padY * 2);
      const infPts = state.history.map((s, i) => `${xOf(i).toFixed(1)},${yOf(s.inflation).toFixed(1)}`).join(" ");
      const unPts = state.history.map((s, i) => `${xOf(i).toFixed(1)},${yOf(s.unemployment).toFixed(1)}`).join(" ");
      const targetInfY = yOf(2);
      const targetUnY = yOf(4.5);
      this.goSparkline.innerHTML = `
      <line x1="${padX}" y1="${targetInfY}" x2="${w - padX}" y2="${targetInfY}" stroke="rgba(226,150,50,0.35)" stroke-dasharray="4 4" />
      <line x1="${padX}" y1="${targetUnY}" x2="${w - padX}" y2="${targetUnY}" stroke="rgba(87,184,212,0.35)" stroke-dasharray="4 4" />
      <polyline fill="none" stroke="#e29632" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${infPts}" />
      <polyline fill="none" stroke="#57b8d4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${unPts}" />
      <text x="${w - padX}" y="${targetInfY - 4}" fill="#e29632" font-size="10" font-family="SpaceMono" text-anchor="end">2% Inf Target</text>
      <text x="${w - padX}" y="${targetUnY - 4}" fill="#57b8d4" font-size="10" font-family="SpaceMono" text-anchor="end">4.5% Unemp Target</text>
    `;
    }
  };

  // src/main.ts
  var SAVE_KEY = "soft_landing_cockpit_best_v1";
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const savedBest = await loadState(SAVE_KEY, 0);
    let state = createInitialState(savedBest);
    const canvas = document.getElementById("cockpit-canvas");
    const renderer = new CockpitRenderer(canvas);
    const audio = new CockpitAudio();
    const handleStart = () => {
      void audio.initAndUnlock();
      audio.playQuarterAdvance();
      state = createInitialState(state.bestScore);
      state.screen = "playing";
      state.tutorialActive = true;
      state.tutorialStep = 0;
      renderer.impulseScale(0.35);
      ui.sync(state);
    };
    const handleAdvance = () => {
      if (state.screen !== "playing") return;
      void audio.initAndUnlock();
      const res = advanceQuarter(state);
      renderer.impulseScale((state.inflation - state.prevInflation) * 0.25);
      if (res.finished) {
        if (state.score >= 78) audio.playSoftLanding();
        else audio.playQuarterAdvance();
        void saveState(SAVE_KEY, state.bestScore);
      } else if (res.newShock || res.shuffleTriggered || state.inflation >= 4.2) {
        audio.playWarning();
      } else {
        audio.playQuarterAdvance();
      }
      ui.sync(state);
      if (!res.finished) {
        if (res.shuffleTriggered && res.shuffleTarget && !state.seenConcepts.includes("cabinet_shuffle")) {
          state.seenConcepts.push("cabinet_shuffle");
          ui.showShuffleConcept(res.shuffleTarget);
        } else if (res.newShock && !state.seenConcepts.includes(res.newShock.id)) {
          state.seenConcepts.push(res.newShock.id);
          ui.showShockConcept(res.newShock);
        }
      }
    };
    const ui = new CockpitUI({
      onStart: handleStart,
      onAdvanceQuarter: handleAdvance,
      onLeverChange: (kind, value) => {
        if (state.screen !== "playing") return;
        void audio.initAndUnlock();
        if (kind === "tax" && state.frozenLever !== "fiscal") {
          state.taxRate = value;
          audio.playClick(0.95);
          renderer.impulseScale(-0.04);
        } else if (kind === "spending" && state.frozenLever !== "fiscal") {
          state.infraSpending = value;
          audio.playClick(1.05);
          renderer.impulseScale(0.04);
        } else if (kind === "rate" && state.frozenLever !== "monetary") {
          state.interestRate = value;
          audio.playClick(1.15);
          renderer.impulseScale(-0.05);
        }
        ui.sync(state);
      },
      onCompromiseSelect: (dealId) => {
        void audio.initAndUnlock();
        if (applyCompromise(state, dealId)) {
          audio.playGavel();
          renderer.impulseScale(-0.18);
          ui.sync(state);
        }
      },
      onToggleMute: () => {
        const muted = audio.toggleMute();
        ui.updateMuteButton(muted);
      },
      onPlayAgain: () => {
        void audio.initAndUnlock();
        audio.playQuarterAdvance();
        state = createInitialState(state.bestScore);
        state.screen = "playing";
        state.tutorialActive = false;
        renderer.impulseScale(0.25);
        ui.sync(state);
      },
      onTutorialDone: () => {
        audio.playClick(1.1);
        state.tutorialActive = false;
        ui.sync(state);
      },
      onTutorialStepChange: (step) => {
        audio.playClick(1.05);
        state.tutorialStep = step;
        ui.sync(state);
      }
    });
    ui.updateMuteButton(audio.isMuted());
    ui.sync(state);
    const onResize = () => {
      renderer.resize();
    };
    window.addEventListener("resize", onResize);
    let lastTs = performance.now();
    const frame = (ts) => {
      const dt = Math.max(0, (ts - lastTs) / 1e3);
      lastTs = ts;
      if (!state.paused) {
        renderer.step(dt, state);
      }
      renderer.render(state, ui.getStageRect());
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    window.game = {
      get state() {
        return {
          screen: state.screen,
          score: state.score,
          lives: Math.max(0, state.maxQuarters - state.quarter + 1),
          quarter: state.quarter,
          player: {
            inflation: state.inflation,
            unemployment: state.unemployment,
            satisfaction: state.satisfaction,
            debtGdp: state.debtGdp,
            interestRate: state.interestRate,
            taxRate: state.taxRate,
            infraSpending: state.infraSpending,
            frozenLever: state.frozenLever
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          renderer.step(dt, state);
        }
        renderer.render(state, ui.getStageRect());
      },
      pause() {
        state.paused = true;
      },
      resume() {
        state.paused = false;
      },
      advanceQuarter() {
        handleAdvance();
      },
      startGame() {
        handleStart();
      },
      skipTutorial() {
        state.tutorialActive = false;
        ui.sync(state);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBDb2NrcGl0QXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzb2Z0X2xhbmRpbmdfY29ja3BpdF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdEFuZFVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vdHJlYXN1cnlfYmdtLm1wMycsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNzAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgLyoqIENyaXNwIGJyYXNzIGRpYWwgZGV0ZW50IGNsaWNrICovXG4gIHBsYXlDbGljayhwaXRjaCA9IDEuMCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwICogcGl0Y2gsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE5MCAqIHBpdGNoLCBub3cgKyAwLjA0NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1NSk7XG4gIH1cblxuICAvKiogRGlnbmlmaWVkIGJyYXNzIGNoaW1lICsgc29mdCBtZWNoYW5pY2FsIHRpY2sgZm9yIGFkdmFuY2luZyBhIHF1YXJ0ZXIgKi9cbiAgcGxheVF1YXJ0ZXJBZHZhbmNlKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzM5Mi4wLCA0OTMuODgsIDU4Ny4zM107IC8vIEc0IC0gQjQgLSBENSBjaGFtYmVyIGNoaW1lXG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA1NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjM1KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBTdWJ0bGUgbG93IHdhcm5pbmcgcHVsc2UgZm9yIGluZmxhdGlvbiBzcGlrZXMgLyBlY29ub21pYyBzaG9ja3MgKi9cbiAgcGxheVdhcm5pbmcoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDYyMDtcblxuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjE4O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMjAgLSBpICogMjUsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE1LCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTUpO1xuXG4gICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjE3KTtcbiAgICB9XG4gIH1cblxuICAvKiogV2FybSB3b29kZW4gZ2F2ZWwgKyByZXNvbHZpbmcgY2hvcmQgZm9yIEJpcGFydGlzYW4gQ29tcHJvbWlzZSAqL1xuICBwbGF5R2F2ZWwoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgLy8gV29vZCBrbm9ja1xuICAgIGNvbnN0IGtub2NrID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBrR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAga25vY2sudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAga25vY2suZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE3NSwgbm93KTtcbiAgICBrbm9jay5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg2OCwgbm93ICsgMC4wOCk7XG4gICAga0dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjMyLCBub3cpO1xuICAgIGtHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG4gICAga25vY2suY29ubmVjdChrR2Fpbik7XG4gICAga0dhaW4uY29ubmVjdChvdXQpO1xuICAgIGtub2NrLnN0YXJ0KG5vdyk7XG4gICAga25vY2suc3RvcChub3cgKyAwLjEpO1xuXG4gICAgLy8gUmVzb2x2aW5nIGJyYXNzIGZpZnRoXG4gICAgWzMyOS42MywgNDkzLjg4XS5mb3JFYWNoKChmcmVxKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93ICsgMC4wNyk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgMC4wNyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC40NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIDAuMDcpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC40OCk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogV2FybSB0cml1bXBoYW50IGNob3JkIGZvciBTb2Z0IExhbmRpbmcgdmljdG9yeSAqL1xuICBwbGF5U29mdExhbmRpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgY2hvcmQgPSBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA1MjMuMjVdOyAvLyBDIG1ham9yIDctaXNoIHdhcm0gZmFuZmFyZVxuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyAwLjAzKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC43NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuOCk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb21wcm9taXNlRGVhbCwgR2xvc3NhcnlFbnRyeSwgU2hvY2tFdmVudCwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ3dlbGNvbWUnLFxuICAgIGFkdmlzb3I6ICdjZW50cmFsX2JhbmsnLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgRHVhbCBHb3Zlcm5vciEnLFxuICAgIGJvZHk6ICdZb3UgbGVhZCBib3RoIHRoZSBDZW50cmFsIEJhbmsgYW5kIHRoZSBOYXRpb25hbCBUcmVhc3VyeSBmb3IgMTIgcXVhcnRlcnMgKDMgeWVhcnMpLiBZb3VyIG1pc3Npb24gaXMgYSBcIlNvZnQgTGFuZGluZ1wiOiBrZWVwIEluZmxhdGlvbiBuZWFyIDIlIGFuZCBVbmVtcGxveW1lbnQgbmVhciA0XHUyMDEzNSUgc28gdGhlIGJyYXNzIGJhbGFuY2Ugc2NhbGUgc3RheXMgbGV2ZWwuJyxcbiAgICB0aXA6ICdXYXRjaCB0aGUgbGl2ZSBCYWxhbmNlIFNjYWxlIGFuZCB0aGUgQWdncmVnYXRlIERlbWFuZCAoQUQpIGNoYXJ0IGluIHRoZSBjZW50ZXJcdTIwMTR0aGV5IHJlYWN0IGluIHJlYWwgdGltZSBhcyB5b3UgbW92ZSB5b3VyIGxldmVycyEnLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiBudWxsLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmZsYXRpb25fYWxlcnQnLFxuICAgIGFkdmlzb3I6ICdjZW50cmFsX2JhbmsnLFxuICAgIHRpdGxlOiAnQWxlcnQ6IE1pbGQgSW5mbGF0aW9uIFNwaWtlIScsXG4gICAgYm9keTogJ05vdGljZSB0aGUgcHVsc2luZyByZWQgYm9yZGVyISBJbmZsYXRpb24ganVzdCBqdW1wZWQgdG8gNC42JVx1MjAxNHdlbGwgYWJvdmUgb3VyIDIlIHRhcmdldC4gV2hlbiBwcmljZXMgcmlzZSB0b28gZmFzdCwgZmFtaWxpZXMgbG9zZSBidXlpbmcgcG93ZXIgYW5kIFB1YmxpYyBTYXRpc2ZhY3Rpb24gZHJvcHMuJyxcbiAgICB0aXA6ICdQbGFpbiBFbmdsaXNoOiBJbmZsYXRpb24gaXMgdGhlIHNwZWVkIGF0IHdoaWNoIGV2ZXJ5ZGF5IHByaWNlcyAoZ3JvY2VyaWVzLCByZW50LCBnYXMpIGNsaW1iIG92ZXIgdGltZS4nLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnI2NhcmQtaW5mbGF0aW9uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHdvX2xldmVycycsXG4gICAgYWR2aXNvcjogJ3RyZWFzdXJ5JyxcbiAgICB0aXRsZTogJ1R3byBQb2xpY3kgTGV2ZXJzLCBUd28gU3BlZWRzJyxcbiAgICBib2R5OiAnT24gdGhlIHJpZ2h0LCB0aGUgQ2VudHJhbCBCYW5rIEludGVyZXN0IFJhdGUgYWN0cyBGQVNUIHRvIGNvb2wgb3IgYm9vc3QgYm9ycm93aW5nIGFuZCBwcmljZXMuIE9uIHRoZSBsZWZ0LCBQYXJsaWFtZW50XHUyMDE5cyBUYXhlcyAmIEluZnJhc3RydWN0dXJlIFNwZW5kaW5nIGhhdmUgYSAxLXF1YXJ0ZXIgUE9MSUNZIExBRyBhbmQgY2hhbmdlIHRoZSBOYXRpb25hbCBEZWJ0LicsXG4gICAgdGlwOiAnVGlwOiBUbyBjb29sIGEgNC42JSBpbmZsYXRpb24gc3Bpa2UgcmlnaHQgYXdheSwgdHJ5IG51ZGdpbmcgdGhlIEludGVyZXN0IFJhdGUgdXAgc2xpZ2h0bHkgKGUuZy4sIDQuMjUlXHUyMDEzNC43NSUpIG9yIHRyaW1taW5nIHNwZW5kaW5nLicsXG4gICAgaGlnaGxpZ2h0U2VsZWN0b3I6ICcjcGFuZWwtbW9uZXRhcnknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZHZhbmNlJyxcbiAgICBhZHZpc29yOiAndHJlYXN1cnknLFxuICAgIHRpdGxlOiAnTWFrZSBZb3VyIEZpcnN0IE1vdmUhJyxcbiAgICBib2R5OiAnQWRqdXN0IHlvdXIgZGlhbHMgdG8gc2VlIHRoZSBkYXNoZWQgXCJQcm9qZWN0ZWQgQURcIiBjdXJ2ZSBzaGlmdCBvbiB0aGUgY2hhcnQuIFdoZW4geW91IGxpa2UgeW91ciBwbGFuLCBjbGljayBcIkFkdmFuY2UgUXVhcnRlclwiIHRvIHNpbXVsYXRlIHRoZSBuZXh0IDMgbW9udGhzLiBZb3UgY2FuIHRhcCBhbnkgZ2F1Z2Ugb3IgXCI/XCIgYW55dGltZSBmb3IgdGhlIEdsb3NzYXJ5LicsXG4gICAgdGlwOiAnV2FybmluZzogSWYgUHVibGljIFNhdGlzZmFjdGlvbiBmYWxscyBiZWxvdyA0NSUgKG9yIGluZmxhdGlvbiBzdGF5cyB2ZXJ5IGhpZ2gpLCBhIENhYmluZXQgU2h1ZmZsZSBjYW4gZnJlZXplIG9uZSBvZiB5b3VyIGxldmVycyEnLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnI2J0bi1hZHZhbmNlJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTSE9DS19FVkVOVFM6IFJlY29yZDxudW1iZXIsIFNob2NrRXZlbnQ+ID0ge1xuICAxOiB7XG4gICAgaWQ6ICdvcGVuaW5nX2luZmxhdGlvbicsXG4gICAgcXVhcnRlcjogMSxcbiAgICB0aXRsZTogJ1VuZXhwZWN0ZWQgTWlsZCBJbmZsYXRpb24gU3Bpa2UnLFxuICAgIGJhZGdlOiAnSU5GTEFUSU9OIFNQSUtFJyxcbiAgICBzZXZlcml0eTogJ2FsZXJ0JyxcbiAgICB0aWNrZXJUZXh0OiAnT3BlbmluZyBTaG9jazogUGVudC11cCBjb25zdW1lciBzcGVuZGluZyBwdXNoZWQgSW5mbGF0aW9uIHRvIDQuNiUuIENvb2wgZGVtYW5kIGdlbnRseSEnLFxuICAgIGFkRGVsdGE6IDAsXG4gICAgc3Jhc0RlbHRhOiAwLFxuICAgIGluZmxhdGlvblB1bHNlOiAwLFxuICAgIHVuZW1wbG95bWVudFB1bHNlOiAwLFxuICAgIGFkdmlzb3I6ICdjZW50cmFsX2JhbmsnLFxuICAgIGJyaWVmaW5nOiAnUHJpY2VzIGhhdmUganVtcGVkIHRvIDQuNiUgZHVlIHRvIHBlbnQtdXAgZGVtYW5kIGFjcm9zcyB0aGUgZWNvbm9teS4nLFxuICAgIHRlcm1UaXRsZTogJ0luZmxhdGlvbiAmIFNvZnQgTGFuZGluZycsXG4gICAgdGVybURlZjogJ0luZmxhdGlvbiBtZWFzdXJlcyBob3cgZmFzdCBldmVyeWRheSBwcmljZXMgcmlzZS4gQSBcIlNvZnQgTGFuZGluZ1wiIG1lYW5zIHNsb3dpbmcgaW5mbGF0aW9uIGJhY2sgdG8gfjIlIHdpdGhvdXQgcHVzaGluZyB1bmVtcGxveW1lbnQgaW50byBhIHBhaW5mdWwgcmVjZXNzaW9uLicsXG4gICAgYWR2aWNlOiAnVHJ5IHJhaXNpbmcgdGhlIEludGVyZXN0IFJhdGUgbW9kZXN0bHkgdG8gY29vbCBib3Jyb3dpbmcgcXVpY2tseSwgd2hpbGUgd2F0Y2hpbmcgVW5lbXBsb3ltZW50IHNvIGl0IHN0YXlzIG5lYXIgNFx1MjAxMzUlLicsXG4gIH0sXG4gIDM6IHtcbiAgICBpZDogJ2RlbWFuZF9ib29tJyxcbiAgICBxdWFydGVyOiAzLFxuICAgIHRpdGxlOiAnQ29uc3VtZXIgQ29uZmlkZW5jZSBCb29tIChEZW1hbmQgU2hvY2spJyxcbiAgICBiYWRnZTogJ0RFTUFORCBTSE9DSycsXG4gICAgc2V2ZXJpdHk6ICd3YXJuJyxcbiAgICB0aWNrZXJUZXh0OiAnUTMgRGVtYW5kIFNob2NrOiBIb3VzZWhvbGQgJiBidXNpbmVzcyBzcGVuZGluZyBzdXJnZWRcdTIwMTRBZ2dyZWdhdGUgRGVtYW5kIHNoaWZ0ZWQgcmlnaHQhJyxcbiAgICBhZERlbHRhOiAwLjY1LFxuICAgIHNyYXNEZWx0YTogMCxcbiAgICBpbmZsYXRpb25QdWxzZTogMC45LFxuICAgIHVuZW1wbG95bWVudFB1bHNlOiAtMC4zNSxcbiAgICBhZHZpc29yOiAndHJlYXN1cnknLFxuICAgIGJyaWVmaW5nOiAnRXhjaXRpbmcgbmV3c1x1MjAxNG9yIHRvbyBtdWNoIG9mIGEgZ29vZCB0aGluZz8gQ29uc3VtZXJzIGFuZCBjb21wYW5pZXMgYXJlIHNwZW5kaW5nIGhlYXZpbHkgYWxsIGF0IG9uY2UsIHB1c2hpbmcgQWdncmVnYXRlIERlbWFuZCAoQUQpIHRvIHRoZSByaWdodCEnLFxuICAgIHRlcm1UaXRsZTogJ1Bvc2l0aXZlIERlbWFuZCBTaG9jayAmIFBvbGljeSBMYWcnLFxuICAgIHRlcm1EZWY6ICdBIERlbWFuZCBTaG9jayBpcyBhIHN1ZGRlbiBzdXJnZSAob3IgZHJvcCkgaW4gdG90YWwgc3BlbmRpbmcuIFJlbWVtYmVyIFBvbGljeSBMYWc6IGZpc2NhbCB0YXggb3IgYnVkZ2V0IGNoYW5nZXMgeW91IG1hZGUgbGFzdCBxdWFydGVyIGFyZSBvbmx5IGxhbmRpbmcgaW4gdGhlIGVjb25vbXkgcmlnaHQgbm93IScsXG4gICAgYWR2aWNlOiAnVXNlIGhpZ2hlciBpbnRlcmVzdCByYXRlcyAoZmFzdCkgb3Igc2xpZ2h0bHkgaGlnaGVyIHRheGVzL2xvd2VyIHNwZW5kaW5nIChzbG93ZXIsIGhlbHBzIHBheSBkb3duIGRlYnQpIHRvIGtlZXAgcHJpY2VzIGZyb20gb3ZlcmhlYXRpbmcuJyxcbiAgfSxcbiAgNToge1xuICAgIGlkOiAnb2lsX3N1cHBseV9zaG9jaycsXG4gICAgcXVhcnRlcjogNSxcbiAgICB0aXRsZTogJ0dsb2JhbCBPaWwtU3VwcGx5IFNob2NrIScsXG4gICAgYmFkZ2U6ICdPSUwgU1VQUExZIFNIT0NLJyxcbiAgICBzZXZlcml0eTogJ2FsZXJ0JyxcbiAgICB0aWNrZXJUZXh0OiAnUTUgT2lsLVN1cHBseSBTaG9jazogRW5lcmd5IGNvc3RzIGp1bXBlZCEgU1JBUyBzaGlmdGVkIGxlZnRcdTIwMTRyYWlzaW5nIHByaWNlcyBBTkQgaHVydGluZyBqb2JzLicsXG4gICAgYWREZWx0YTogMCxcbiAgICBzcmFzRGVsdGE6IC0wLjg1LFxuICAgIGluZmxhdGlvblB1bHNlOiAxLjM1LFxuICAgIHVuZW1wbG95bWVudFB1bHNlOiAwLjY1LFxuICAgIGFkdmlzb3I6ICdjZW50cmFsX2JhbmsnLFxuICAgIGJyaWVmaW5nOiAnQSBkaXNydXB0aW9uIGluIGdsb2JhbCBlbmVyZ3kgc2hpcHBpbmcganVzdCBzZW50IG9pbCBhbmQgZWxlY3RyaWNpdHkgcHJpY2VzIHNvYXJpbmcuIE5vdGljZSBob3cgdGhlIFNob3J0LVJ1biBBZ2dyZWdhdGUgU3VwcGx5IChTUkFTKSBjdXJ2ZSBzaGlmdGVkIExFRlQhJyxcbiAgICB0ZXJtVGl0bGU6ICdTdXBwbHkgU2hvY2sgJiBTdGFnZmxhdGlvbiBSaXNrJyxcbiAgICB0ZXJtRGVmOiAnQSBTdXBwbHkgU2hvY2sgbWFrZXMgaXQgbW9yZSBleHBlbnNpdmUgZm9yIGJ1c2luZXNzZXMgdG8gcHJvZHVjZSBnb29kcy4gSXQgcHVzaGVzIEluZmxhdGlvbiBVUCBhbmQgVW5lbXBsb3ltZW50IFVQIGF0IHRoZSBzYW1lIHRpbWVcdTIwMTRhIGRhbmdlcm91cyBtaXggY2FsbGVkIFN0YWdmbGF0aW9uLicsXG4gICAgYWR2aWNlOiAnVGhpcyBpcyB0aGUgdG91Z2hlc3QgdGVzdCBpbiBlY29ub21pY3MhIERvblx1MjAxOXQgc2xhbSB0aGUgYnJha2VzIHRvbyBoYXJkIG9yIHVuZW1wbG95bWVudCB3aWxsIHNwaWtlOyBjb29yZGluYXRlIGNhcmVmdWwgaW50ZXJlc3QtcmF0ZSBudWRnZXMgd2l0aCB0YXJnZXRlZCBmaXNjYWwgc3VwcG9ydC4nLFxuICB9LFxuICA4OiB7XG4gICAgaWQ6ICdleHBvcnRfcmVjZXNzaW9uJyxcbiAgICBxdWFydGVyOiA4LFxuICAgIHRpdGxlOiAnR2xvYmFsIEV4cG9ydCBTbG93ZG93biAoUmVjZXNzaW9uIFRocmVhdCknLFxuICAgIGJhZGdlOiAnUkVDRVNTSU9OIFJJU0snLFxuICAgIHNldmVyaXR5OiAnd2FybicsXG4gICAgdGlja2VyVGV4dDogJ1E4IE5lZ2F0aXZlIERlbWFuZCBTaG9jazogT3ZlcnNlYXMgb3JkZXJzIGRyb3BwZWRcdTIwMTRBRCBzaGlmdGVkIGxlZnQsIHRocmVhdGVuaW5nIGpvYiBsb3NzZXMhJyxcbiAgICBhZERlbHRhOiAtMC44LFxuICAgIHNyYXNEZWx0YTogMC4xNSxcbiAgICBpbmZsYXRpb25QdWxzZTogLTAuNzUsXG4gICAgdW5lbXBsb3ltZW50UHVsc2U6IDAuODUsXG4gICAgYWR2aXNvcjogJ3RyZWFzdXJ5JyxcbiAgICBicmllZmluZzogJ1RyYWRpbmcgcGFydG5lcnMgb3ZlcnNlYXMgYXJlIGJ1eWluZyBmZXdlciBnb29kcywgY2F1c2luZyBmYWN0b3JpZXMgdG8gc2xvdyBkb3duLiBBZ2dyZWdhdGUgRGVtYW5kIChBRCkganVzdCBzaGlmdGVkIExFRlQsIHB1c2hpbmcgdW5lbXBsb3ltZW50IGhpZ2hlci4nLFxuICAgIHRlcm1UaXRsZTogJ1JlY2Vzc2lvbiAmIFN0aW11bHVzIENvb3JkaW5hdGlvbicsXG4gICAgdGVybURlZjogJ0EgUmVjZXNzaW9uIGhhcHBlbnMgd2hlbiB0b3RhbCBzcGVuZGluZyBmYWxscyBhbmQgYnVzaW5lc3NlcyBsYXkgb2ZmIHdvcmtlcnMuIFBvbGljeW1ha2VycyBmaWdodCByZWNlc3Npb25zIGJ5IGN1dHRpbmcgaW50ZXJlc3QgcmF0ZXMgKE1vbmV0YXJ5KSBhbmQgYm9vc3RpbmcgaW5mcmFzdHJ1Y3R1cmUgc3BlbmRpbmcgb3IgY3V0dGluZyB0YXhlcyAoRmlzY2FsKS4nLFxuICAgIGFkdmljZTogJ0N1dCB0aGUgSW50ZXJlc3QgUmF0ZSBmb3IgaW1tZWRpYXRlIHJlbGllZiBhbmQgY29uc2lkZXIgdGFyZ2V0ZWQgSW5mcmFzdHJ1Y3R1cmUgU3BlbmRpbmdcdTIwMTRqdXN0IGtlZXAgYW4gZXllIG9uIHlvdXIgTmF0aW9uYWwgRGVidCEnLFxuICB9LFxuICAxMDoge1xuICAgIGlkOiAnc3VwcGx5X3JlY292ZXJ5JyxcbiAgICBxdWFydGVyOiAxMCxcbiAgICB0aXRsZTogJ0VuZXJneSBNYXJrZXRzIFN0YWJpbGl6ZSBcdTIwMTQgRmluYWwgQXBwcm9hY2gnLFxuICAgIGJhZGdlOiAnRklOQUwgQVBQUk9BQ0gnLFxuICAgIHNldmVyaXR5OiAnY2FsbScsXG4gICAgdGlja2VyVGV4dDogJ1ExMCBSZWNvdmVyeTogT2lsIHByaWNlcyBlYXNlZCBhbmQgU1JBUyBpcyBoZWFsaW5nLiBHdWlkZSB0aGUgZWNvbm9teSBzbW9vdGhseSBpbnRvIFExMiEnLFxuICAgIGFkRGVsdGE6IDAuMTUsXG4gICAgc3Jhc0RlbHRhOiAwLjU1LFxuICAgIGluZmxhdGlvblB1bHNlOiAtMC41NSxcbiAgICB1bmVtcGxveW1lbnRQdWxzZTogLTAuMzUsXG4gICAgYWR2aXNvcjogJ2NlbnRyYWxfYmFuaycsXG4gICAgYnJpZWZpbmc6ICdFbmVyZ3kgc3VwcGx5IGNoYWlucyBhcmUgZmluYWxseSBub3JtYWxpemluZywgc2hpZnRpbmcgU1JBUyBiYWNrIHRvd2FyZCBmdWxsIGNhcGFjaXR5LiBZb3UgaGF2ZSAzIHF1YXJ0ZXJzIGxlZnQgdG8gbGFuZCBzbW9vdGhseSBpbiB0aGUgZ3JlZW4gU29mdCBMYW5kaW5nIHpvbmUhJyxcbiAgICB0ZXJtVGl0bGU6ICdBY2hpZXZpbmcgYSBTb2Z0IExhbmRpbmcnLFxuICAgIHRlcm1EZWY6ICdBIFNvZnQgTGFuZGluZyBvY2N1cnMgd2hlbiBpbmZsYXRpb24gcmV0dXJucyBjYWxtbHkgbmVhciAyJSB3aGlsZSB1bmVtcGxveW1lbnQgcmVtYWlucyBoZWFsdGh5ICg0XHUyMDEzNSUpLCBhdm9pZGluZyBib3RoIHJ1bmF3YXkgcHJpY2VzIGFuZCBkZWVwIHJlY2Vzc2lvbi4nLFxuICAgIGFkdmljZTogJ0ZpbmUtdHVuZSB5b3VyIGxldmVycyBnZW50bHlcdTIwMTRhdm9pZCBiaWcgc3VkZGVuIHN3aW5ncyBub3cgc28gcG9saWN5IGxhZ3MgZG9uXHUyMDE5dCBvdmVyc2hvb3QgUTEyIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ09NUFJPTUlTRV9ERUFMUzogQ29tcHJvbWlzZURlYWxbXSA9IFtcbiAge1xuICAgIGlkOiAnYmlwYXJ0aXNhbl9hY2NvcmQnLFxuICAgIHRpdGxlOiAnRW1lcmdlbmN5IEJpcGFydGlzYW4gQWNjb3JkJyxcbiAgICBkZXNjcmlwdGlvbjogJ1Bhc3MgYSBqb2ludCByZWxpZWYgJiB0cmFuc3BhcmVuY3kgcGFja2FnZSB0aGF0IGltbWVkaWF0ZWx5IHJlc3RvcmVzIGNvbW1pdHRlZSBjb25zZW5zdXMgYW5kIHJlYXNzdXJlcyB2b3RlcnMuJyxcbiAgICB0cmFkZW9mZkxhYmVsOiAnVW5sb2NrcyBMZXZlciBOb3cgXHUyMDIyICs5JSBTYXRpc2ZhY3Rpb24gXHUyMDIyICszLjIlIE5hdGlvbmFsIERlYnQnLFxuICAgIGRlYnREZWx0YTogMy4yLFxuICAgIHNhdGlzZmFjdGlvbkRlbHRhOiA5LFxuICAgIGluZmxhdGlvbkRlbHRhOiAwLjE1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmRlcGVuZGVudF9jaGFydGVyJyxcbiAgICB0aXRsZTogJ0NyZWRpYmlsaXR5ICYgUHJpY2UtU3RhYmlsaXR5IENoYXJ0ZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnU2lnbiBhIHN0cmljdCBjb21taXRtZW50IHRvIGxvbmctdGVybSBwcmljZSBzdGFiaWxpdHksIGNhbG1pbmcgbWFya2V0IGluZmxhdGlvbiBmZWFycyB3aXRob3V0IGJvcnJvd2luZyBleHRyYSBtb25leS4nLFxuICAgIHRyYWRlb2ZmTGFiZWw6ICdVbmxvY2tzIExldmVyIE5vdyBcdTIwMjIgXHUyMjEyMC40NSUgSW5mbGF0aW9uIFx1MjAyMiBcdTIyMTI0JSBTYXRpc2ZhY3Rpb24nLFxuICAgIGRlYnREZWx0YTogMCxcbiAgICBzYXRpc2ZhY3Rpb25EZWx0YTogLTQsXG4gICAgaW5mbGF0aW9uRGVsdGE6IC0wLjQ1LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAnaW5mbGF0aW9uJyxcbiAgICB0ZXJtOiAnSW5mbGF0aW9uIChUYXJnZXQgfjIlKScsXG4gICAgZGVmaW5pdGlvbjogJ0hvdyBmYXN0IHRoZSBhdmVyYWdlIHByaWNlcyBvZiBldmVyeWRheSBnb29kc1x1MjAxNGxpa2UgZ3JvY2VyaWVzLCBnYXMsIGFuZCByZW50XHUyMDE0YXJlIHJpc2luZyBlYWNoIHllYXIuJyxcbiAgICBleGFtcGxlOiAnSWYgaW5mbGF0aW9uIGlzIDUlLCBhICQxMDAgZ3JvY2VyeSBjYXJ0IGNvc3RzICQxMDUgbmV4dCB5ZWFyLCBzaHJpbmtpbmcgeW91ciBmYW1pbHlcdTIwMTlzIGJ1eWluZyBwb3dlci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd1bmVtcGxveW1lbnQnLFxuICAgIHRlcm06ICdVbmVtcGxveW1lbnQgUmF0ZSAoVGFyZ2V0IDRcdTIwMTM1JSknLFxuICAgIGRlZmluaXRpb246ICdUaGUgcGVyY2VudGFnZSBvZiBwZW9wbGUgYWN0aXZlbHkgbG9va2luZyBmb3Igd29yayB3aG8gY2Fubm90IGZpbmQgYSBqb2IuIEFyb3VuZCA0XHUyMDEzNSUgaXMgY29uc2lkZXJlZCBoZWFsdGh5IFwiZnVsbCBlbXBsb3ltZW50XCIuJyxcbiAgICBleGFtcGxlOiAnV2hlbiBmYWN0b3JpZXMgc2xvdyBkb3duIGR1cmluZyBhIHJlY2Vzc2lvbiwgdW5lbXBsb3ltZW50IHJpc2VzIGFzIGZld2VyIHdvcmtlcnMgYXJlIGhpcmVkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvZnRfbGFuZGluZycsXG4gICAgdGVybTogJ1NvZnQgTGFuZGluZycsXG4gICAgZGVmaW5pdGlvbjogJ0Nvb2xpbmcgZG93biBoaWdoIGluZmxhdGlvbiBiYWNrIHRvd2FyZCAyJSB3aXRob3V0IGNyYXNoaW5nIHRoZSBlY29ub215IGludG8gaGlnaCB1bmVtcGxveW1lbnQgb3IgYSByZWNlc3Npb24uJyxcbiAgICBleGFtcGxlOiAnTGlrZSBsYW5kaW5nIGFuIGFpcnBsYW5lIHNtb290aGx5IG9uIGEgcnVud2F5IGluc3RlYWQgb2Ygc3RhbGxpbmcgb3Igb3ZlcnNob290aW5nIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vbmV0YXJ5X3BvbGljeScsXG4gICAgdGVybTogJ01vbmV0YXJ5IFBvbGljeSAoQ2VudHJhbCBCYW5rKScsXG4gICAgZGVmaW5pdGlvbjogJ0FjdGlvbnMgYnkgdGhlIENlbnRyYWwgQmFua1x1MjAxNG1haW5seSByYWlzaW5nIG9yIGxvd2VyaW5nIGludGVyZXN0IHJhdGVzXHUyMDE0dG8gaW5mbHVlbmNlIGJvcnJvd2luZywgc3BlbmRpbmcsIGFuZCBpbmZsYXRpb24gcXVpY2tseS4nLFxuICAgIGV4YW1wbGU6ICdIaWdoZXIgaW50ZXJlc3QgcmF0ZXMgbWFrZSBjYXIgbG9hbnMgYW5kIG1vcnRnYWdlcyBwcmljaWVyLCB3aGljaCBjb29scyBzcGVuZGluZyBhbmQgc2xvd3MgaW5mbGF0aW9uIGZhc3QuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmlzY2FsX3BvbGljeScsXG4gICAgdGVybTogJ0Zpc2NhbCBQb2xpY3kgKFBhcmxpYW1lbnQpJyxcbiAgICBkZWZpbml0aW9uOiAnR292ZXJubWVudCBidWRnZXQgY2hvaWNlcyBhYm91dCBUYXggUmF0ZXMgYW5kIEluZnJhc3RydWN0dXJlIFNwZW5kaW5nIChyb2Fkcywgc2Nob29scywgZW5lcmd5IGdyaWRzKS4nLFxuICAgIGV4YW1wbGU6ICdCdWlsZGluZyBuZXcgYnJpZGdlcyBjcmVhdGVzIGpvYnMgYW5kIGJvb3N0cyBkZW1hbmQsIGJ1dCBjb3N0cyBtb25leSB0aGF0IGNhbiBpbmNyZWFzZSB0aGUgTmF0aW9uYWwgRGVidC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwb2xpY3lfbGFnJyxcbiAgICB0ZXJtOiAnUG9saWN5IExhZycsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSBkZWxheSBiZXR3ZWVuIGRlY2lkaW5nIGEgcG9saWN5IGFuZCBmZWVsaW5nIGl0cyBmdWxsIGVmZmVjdCBpbiB0aGUgZWNvbm9teS4gRmlzY2FsIGJ1ZGdldHMgdGFrZSBsb25nZXIgdG8gcGFzcyBhbmQgYnVpbGQgdGhhbiBpbnRlcmVzdC1yYXRlIGNoYW5nZXMuJyxcbiAgICBleGFtcGxlOiAnSW4gdGhpcyBjb2NrcGl0LCA3NSUgb2YgeW91ciBUYXggYW5kIFNwZW5kaW5nIGNoYW5nZXMgYXJyaXZlIG9uZSBxdWFydGVyIGxhdGVyXHUyMDE0cGxhbiBhaGVhZCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWJ0JyxcbiAgICB0ZXJtOiAnTmF0aW9uYWwgRGVidCAoJSBvZiBHRFApJyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIHRvdGFsIG1vbmV5IHRoZSBnb3Zlcm5tZW50IGhhcyBib3Jyb3dlZCBvdmVyIHRpbWUgY29tcGFyZWQgdG8gdGhlIHNpemUgb2YgdGhlIHdob2xlIGVjb25vbXkgKEdEUCkuJyxcbiAgICBleGFtcGxlOiAnU3BlbmRpbmcgbW9yZSB0aGFuIHRheGVzIGNvbGxlY3QgY3JlYXRlcyBhIGRlZmljaXQsIGFkZGluZyB0byBOYXRpb25hbCBEZWJ0LiBLZWVwIGl0IG1hbmFnZWFibGUhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2F0aXNmYWN0aW9uJyxcbiAgICB0ZXJtOiAnUHVibGljIFNhdGlzZmFjdGlvbiAmIENhYmluZXQgU2h1ZmZsZXMnLFxuICAgIGRlZmluaXRpb246ICdIb3cgY29uZmlkZW50IGZhbWlsaWVzIGFuZCB3b3JrZXJzIGZlZWwgYWJvdXQgdGhlIGVjb25vbXkuIFByb2xvbmdlZCBoaWdoIGluZmxhdGlvbiBvciBqb2IgbG9zc2VzIGh1cnQgc2F0aXNmYWN0aW9uLicsXG4gICAgZXhhbXBsZTogJ0lmIFNhdGlzZmFjdGlvbiBkcm9wcyBiZWxvdyA0NSUsIGEgQ2FiaW5ldCBTaHVmZmxlIGNhbiB0ZW1wb3JhcmlseSBmcmVlemUgb25lIHBvbGljeSBsZXZlciB1bnRpbCB5b3Ugd2FpdCBpdCBvdXQgb3Igc3RyaWtlIGEgQmlwYXJ0aXNhbiBDb21wcm9taXNlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FkX2FzJyxcbiAgICB0ZXJtOiAnQWdncmVnYXRlIERlbWFuZCAoQUQpICYgU3VwcGx5IChTUkFTKScsXG4gICAgZGVmaW5pdGlvbjogJ0FEIGlzIHRvdGFsIHNwZW5kaW5nIGFjcm9zcyB0aGUgZW50aXJlIGNvdW50cnk7IFNSQVMgaXMgdG90YWwgZ29vZHMgYW5kIHNlcnZpY2VzIGJ1c2luZXNzZXMgY2FuIHByb2R1Y2UgYXQgY3VycmVudCBjb3N0cy4nLFxuICAgIGV4YW1wbGU6ICdXaGVyZSBBRCBhbmQgU1JBUyBjcm9zcyBzZXRzIGJvdGggbmF0aW9uYWwgb3V0cHV0IChqb2JzKSBhbmQgdGhlIHByaWNlIGxldmVsIChpbmZsYXRpb24pLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N1cHBseV9zaG9jaycsXG4gICAgdGVybTogJ1N1cHBseSBTaG9jayAmIFN0YWdmbGF0aW9uJyxcbiAgICBkZWZpbml0aW9uOiAnQSBzdWRkZW4ganVtcCBpbiBwcm9kdWN0aW9uIGNvc3RzIChsaWtlIGFuIG9pbCBjcmlzaXMpIHRoYXQgc2hpZnRzIFNSQVMgbGVmdFx1MjAxNGNhdXNpbmcgaGlnaGVyIHByaWNlcyBBTkQgaGlnaGVyIHVuZW1wbG95bWVudCBhdCB0aGUgc2FtZSB0aW1lIChTdGFnZmxhdGlvbikuJyxcbiAgICBleGFtcGxlOiAnV2hlbiBmdWVsIGdldHMgZXhwZW5zaXZlLCBzaGlwcGluZyBldmVyeSBpdGVtIGNvc3RzIG1vcmUgd2hpbGUgYnVzaW5lc3NlcyBhbHNvIHRyaW0gaGlyaW5nLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IENPTVBST01JU0VfREVBTFMsIFNIT0NLX0VWRU5UUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBFY29ub215U3RhdGUsIEV2YWx1YXRpb25SZXN1bHQsIFF1YXJ0ZXJTbmFwc2hvdCwgU2hvY2tFdmVudCB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5mdW5jdGlvbiByb3VuZDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgucm91bmQodiAqIDEwKSAvIDEwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFN0YXRlKGJlc3RTY29yZSA9IDApOiBFY29ub215U3RhdGUge1xuICBjb25zdCBvcGVuaW5nID0gU0hPQ0tfRVZFTlRTWzFdO1xuICBjb25zdCBpbml0aWFsU25hcHNob3Q6IFF1YXJ0ZXJTbmFwc2hvdCA9IHtcbiAgICBxdWFydGVyOiAxLFxuICAgIGluZmxhdGlvbjogNC42LFxuICAgIHVuZW1wbG95bWVudDogNC4yLFxuICAgIHNhdGlzZmFjdGlvbjogNjgsXG4gICAgZGVidEdkcDogNjIuMCxcbiAgICBpbnRlcmVzdFJhdGU6IDMuNSxcbiAgICB0YXhSYXRlOiAyNSxcbiAgICBpbmZyYVNwZW5kaW5nOiAyMDAsXG4gICAgYWRTaGlmdDogMC42NSxcbiAgICBzcmFzU2hpZnQ6IDAuMCxcbiAgICBzaG9ja1RpdGxlOiBvcGVuaW5nLnRpdGxlLFxuICB9O1xuXG4gIHJldHVybiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHF1YXJ0ZXI6IDEsXG4gICAgbWF4UXVhcnRlcnM6IDEyLFxuICAgIGluZmxhdGlvbjogNC42LFxuICAgIHByZXZJbmZsYXRpb246IDMuMixcbiAgICB1bmVtcGxveW1lbnQ6IDQuMixcbiAgICBwcmV2VW5lbXBsb3ltZW50OiA0LjMsXG4gICAgc2F0aXNmYWN0aW9uOiA2OCxcbiAgICBwcmV2U2F0aXNmYWN0aW9uOiA3MixcbiAgICBkZWJ0R2RwOiA2Mi4wLFxuICAgIHByZXZEZWJ0R2RwOiA2MS42LFxuXG4gICAgaW50ZXJlc3RSYXRlOiAzLjUsXG4gICAgdGF4UmF0ZTogMjUsXG4gICAgaW5mcmFTcGVuZGluZzogMjAwLFxuXG4gICAgYWRTaGlmdDogMC42NSxcbiAgICBzcmFzU2hpZnQ6IDAuMCxcbiAgICBwZW5kaW5nRmlzY2FsSW1wdWxzZTogMCxcbiAgICBwZW5kaW5nUmF0ZUxhZzogMCxcblxuICAgIGhpZ2hJbmZsYXRpb25TdHJlYWs6IDEsXG4gICAgZnJvemVuTGV2ZXI6ICdub25lJyxcbiAgICBmcmVlemVRdWFydGVyc0xlZnQ6IDAsXG4gICAgc2h1ZmZsZXNUcmlnZ2VyZWQ6IDAsXG4gICAgY29tcHJvbWlzZXNNYWRlOiAwLFxuXG4gICAgYWN0aXZlU2hvY2tJZDogb3BlbmluZy5pZCxcbiAgICBhY3RpdmVUaWNrZXJCYWRnZTogb3BlbmluZy5iYWRnZSxcbiAgICBhY3RpdmVUaWNrZXJTZXZlcml0eTogb3BlbmluZy5zZXZlcml0eSxcbiAgICBhY3RpdmVUaWNrZXJUZXh0OiBvcGVuaW5nLnRpY2tlclRleHQsXG4gICAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgICB0dXRvcmlhbEFjdGl2ZTogZmFsc2UsXG4gICAgdHV0b3JpYWxTdGVwOiAwLFxuXG4gICAgaGlzdG9yeTogW2luaXRpYWxTbmFwc2hvdF0sXG4gICAgc2NvcmU6IDY1LFxuICAgIGJlc3RTY29yZSxcbiAgICBwYXVzZWQ6IGZhbHNlLFxuICB9O1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHRoZSBpbW1lZGlhdGUgZmlzY2FsIHN0YW5jZSBpbXB1bHNlIGZyb20gY3VycmVudCBUYXggUmF0ZSBhbmQgSW5mcmFzdHJ1Y3R1cmUgU3BlbmRpbmcuXG4gKiBQb3NpdGl2ZSA9IGV4cGFuc2lvbmFyeSAoc2hpZnRzIEFEIHJpZ2h0LCBpbmNyZWFzZXMgZGVidCkuXG4gKiBOZWdhdGl2ZSA9IGNvbnRyYWN0aW9uYXJ5IChzaGlmdHMgQUQgbGVmdCwgbG93ZXJzIGRlZmljaXQpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUZpc2NhbEltcHVsc2UodGF4UmF0ZTogbnVtYmVyLCBpbmZyYVNwZW5kaW5nOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCB0YXhDb21wb25lbnQgPSAoMjUgLSB0YXhSYXRlKSAqIDAuMDQ1OyAgICAgICAvLyAxJSB0YXggY3V0ID0+ICswLjA0NSBBRCBpbXB1bHNlXG4gIGNvbnN0IHNwZW5kQ29tcG9uZW50ID0gKGluZnJhU3BlbmRpbmcgLSAyMDApICogMC4wMDQyOyAvLyArJDEwMEIgPT4gKzAuNDIgQUQgaW1wdWxzZVxuICByZXR1cm4gdGF4Q29tcG9uZW50ICsgc3BlbmRDb21wb25lbnQ7XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgbW9uZXRhcnkgc3RhbmNlIGltcHVsc2UgZnJvbSBQb2xpY3kgSW50ZXJlc3QgUmF0ZS5cbiAqIE5ldXRyYWwgcmVhbCByYXRlIGlzIH4zLjAlLiBBYm92ZSAzLjAlIGNvb2xzIEFEOyBiZWxvdyAzLjAlIHN0aW11bGF0ZXMgQUQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTW9uZXRhcnlJbXB1bHNlKGludGVyZXN0UmF0ZTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuICgzLjAgLSBpbnRlcmVzdFJhdGUpICogMC4yNDtcbn1cblxuLyoqXG4gKiBMaXZlIHByZXZpZXcgb2Ygd2hlcmUgQUQgd2lsbCBzaGlmdCBuZXh0IHF1YXJ0ZXIgZ2l2ZW4gdGhlIHBsYXllcidzIGN1cnJlbnQgZGlhbCBzZXR0aW5ncy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVQcm9qZWN0ZWRBRChzdGF0ZTogRWNvbm9teVN0YXRlKTogbnVtYmVyIHtcbiAgY29uc3QgbW9uZXRhcnlOb3cgPSBjb21wdXRlTW9uZXRhcnlJbXB1bHNlKHN0YXRlLmludGVyZXN0UmF0ZSkgKiAwLjcyICsgc3RhdGUucGVuZGluZ1JhdGVMYWc7XG4gIGNvbnN0IGZpc2NhbEltbWVkaWF0ZSA9IGNvbXB1dGVGaXNjYWxJbXB1bHNlKHN0YXRlLnRheFJhdGUsIHN0YXRlLmluZnJhU3BlbmRpbmcpICogMC4yODtcbiAgY29uc3QgZmlzY2FsQXJyaXZpbmcgPSBzdGF0ZS5wZW5kaW5nRmlzY2FsSW1wdWxzZTtcbiAgY29uc3QgbWVhblJldmVydCA9IC1zdGF0ZS5hZFNoaWZ0ICogMC4yMjtcbiAgcmV0dXJuIGNsYW1wKHN0YXRlLmFkU2hpZnQgKyBtZWFuUmV2ZXJ0ICsgbW9uZXRhcnlOb3cgKyBmaXNjYWxJbW1lZGlhdGUgKyBmaXNjYWxBcnJpdmluZywgLTIuMiwgMi4yKTtcbn1cblxuLyoqXG4gKiBCYWxhbmNlIHNjYWxlIHRhcmdldCB0aWx0IGluIHJhZGlhbnM6XG4gKiBQb3NpdGl2ZSAoK3JpZ2h0KTogSW5mbGF0aW9uIC8gb3ZlcmhlYXRpbmcgZG9taW5hdGVzXG4gKiBOZWdhdGl2ZSAoLWxlZnQpOiBVbmVtcGxveW1lbnQgLyByZWNlc3Npb24gZG9taW5hdGVzXG4gKiBOZWFyIDA6IFNvZnQgTGFuZGluZyBiYWxhbmNlIVxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUJhbGFuY2VUaWx0KHN0YXRlOiBFY29ub215U3RhdGUpOiBudW1iZXIge1xuICBjb25zdCBpbmZsYXRpb25QcmVzc3VyZSA9IE1hdGgubWF4KDAsIHN0YXRlLmluZmxhdGlvbiAtIDIuMikgKiAwLjExNSAtIE1hdGgubWF4KDAsIDEuNCAtIHN0YXRlLmluZmxhdGlvbikgKiAwLjA2O1xuICBjb25zdCByZWNlc3Npb25QcmVzc3VyZSA9IE1hdGgubWF4KDAsIHN0YXRlLnVuZW1wbG95bWVudCAtIDQuNikgKiAwLjEzNTtcbiAgY29uc3QgcmF3VGlsdCA9IGluZmxhdGlvblByZXNzdXJlIC0gcmVjZXNzaW9uUHJlc3N1cmU7XG4gIHJldHVybiBjbGFtcChyYXdUaWx0LCAtMC4zNiwgMC4zNik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRCYWxhbmNlU3RhdHVzTGFiZWwoc3RhdGU6IEVjb25vbXlTdGF0ZSk6IHsgbGFiZWw6IHN0cmluZzsgdG9uZTogJ2dvb2QnIHwgJ3dhcm4nIHwgJ2JhZCcgfSB7XG4gIGNvbnN0IGluZk9rID0gc3RhdGUuaW5mbGF0aW9uID49IDEuMyAmJiBzdGF0ZS5pbmZsYXRpb24gPD0gMy4wO1xuICBjb25zdCB1bmVtcE9rID0gc3RhdGUudW5lbXBsb3ltZW50ID49IDMuNSAmJiBzdGF0ZS51bmVtcGxveW1lbnQgPD0gNS41O1xuICBpZiAoaW5mT2sgJiYgdW5lbXBPaykge1xuICAgIHJldHVybiB7IGxhYmVsOiAnU29mdCBMYW5kaW5nIFpvbmUnLCB0b25lOiAnZ29vZCcgfTtcbiAgfVxuICBpZiAoc3RhdGUuaW5mbGF0aW9uID4gMy42ICYmIHN0YXRlLnVuZW1wbG95bWVudCA+IDUuOCkge1xuICAgIHJldHVybiB7IGxhYmVsOiAnU3RhZ2ZsYXRpb24gUmlzaycsIHRvbmU6ICdiYWQnIH07XG4gIH1cbiAgaWYgKHN0YXRlLmluZmxhdGlvbiA+IDMuMCkge1xuICAgIHJldHVybiB7IGxhYmVsOiAnT3ZlcmhlYXRpbmcnLCB0b25lOiBzdGF0ZS5pbmZsYXRpb24gPj0gNC4yID8gJ2JhZCcgOiAnd2FybicgfTtcbiAgfVxuICBpZiAoc3RhdGUudW5lbXBsb3ltZW50ID4gNS41KSB7XG4gICAgcmV0dXJuIHsgbGFiZWw6ICdSZWNlc3Npb24gUmlzaycsIHRvbmU6IHN0YXRlLnVuZW1wbG95bWVudCA+PSA2LjggPyAnYmFkJyA6ICd3YXJuJyB9O1xuICB9XG4gIHJldHVybiB7IGxhYmVsOiAnQ29vbGluZyBTbGlnaHRseScsIHRvbmU6ICd3YXJuJyB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEFkdmFuY2VSZXN1bHQge1xuICBuZXdTaG9jazogU2hvY2tFdmVudCB8IG51bGw7XG4gIHNodWZmbGVUcmlnZ2VyZWQ6IGJvb2xlYW47XG4gIHNodWZmbGVUYXJnZXQ6ICdmaXNjYWwnIHwgJ21vbmV0YXJ5JyB8IG51bGw7XG4gIGZpbmlzaGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYWR2YW5jZVF1YXJ0ZXIoc3RhdGU6IEVjb25vbXlTdGF0ZSk6IEFkdmFuY2VSZXN1bHQge1xuICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICByZXR1cm4geyBuZXdTaG9jazogbnVsbCwgc2h1ZmZsZVRyaWdnZXJlZDogZmFsc2UsIHNodWZmbGVUYXJnZXQ6IG51bGwsIGZpbmlzaGVkOiBmYWxzZSB9O1xuICB9XG5cbiAgc3RhdGUucHJldkluZmxhdGlvbiA9IHN0YXRlLmluZmxhdGlvbjtcbiAgc3RhdGUucHJldlVuZW1wbG95bWVudCA9IHN0YXRlLnVuZW1wbG95bWVudDtcbiAgc3RhdGUucHJldlNhdGlzZmFjdGlvbiA9IHN0YXRlLnNhdGlzZmFjdGlvbjtcbiAgc3RhdGUucHJldkRlYnRHZHAgPSBzdGF0ZS5kZWJ0R2RwO1xuXG4gIGNvbnN0IG5leHRRdWFydGVyID0gc3RhdGUucXVhcnRlciArIDE7XG4gIGNvbnN0IHNob2NrOiBTaG9ja0V2ZW50IHwgbnVsbCA9IFNIT0NLX0VWRU5UU1tuZXh0UXVhcnRlcl0gPz8gbnVsbDtcblxuICAvLyAxLiBQb2xpY3kgaW1wdWxzZXMgKE1vbmV0YXJ5IGZhc3Q6IDcyJSBub3cgKyAyOCUgbmV4dDsgRmlzY2FsIGxhZ2dlZDogMjglIG5vdyArIDcyJSBuZXh0KVxuICBjb25zdCBtb25Ub3RhbCA9IGNvbXB1dGVNb25ldGFyeUltcHVsc2Uoc3RhdGUuaW50ZXJlc3RSYXRlKTtcbiAgY29uc3QgbW9uTm93ID0gbW9uVG90YWwgKiAwLjcyICsgc3RhdGUucGVuZGluZ1JhdGVMYWc7XG4gIGNvbnN0IG5leHRSYXRlTGFnID0gbW9uVG90YWwgKiAwLjI4O1xuXG4gIGNvbnN0IGZpc2NUb3RhbCA9IGNvbXB1dGVGaXNjYWxJbXB1bHNlKHN0YXRlLnRheFJhdGUsIHN0YXRlLmluZnJhU3BlbmRpbmcpO1xuICBjb25zdCBmaXNjTm93ID0gZmlzY1RvdGFsICogMC4yOCArIHN0YXRlLnBlbmRpbmdGaXNjYWxJbXB1bHNlO1xuICBjb25zdCBuZXh0RmlzY2FsTGFnID0gZmlzY1RvdGFsICogMC43MjtcblxuICAvLyAyLiBTaGlmdCBBZ2dyZWdhdGUgRGVtYW5kIChBRCkgJiBTaG9ydC1SdW4gQWdncmVnYXRlIFN1cHBseSAoU1JBUylcbiAgY29uc3QgYWROYXR1cmFsRGVjYXkgPSAtc3RhdGUuYWRTaGlmdCAqIDAuMjI7XG4gIGNvbnN0IHNyYXNOYXR1cmFsSGVhbCA9IC1zdGF0ZS5zcmFzU2hpZnQgKiAwLjE0O1xuICBjb25zdCBzaG9ja0FkID0gc2hvY2sgPyBzaG9jay5hZERlbHRhIDogMDtcbiAgY29uc3Qgc2hvY2tTcmFzID0gc2hvY2sgPyBzaG9jay5zcmFzRGVsdGEgOiAwO1xuXG4gIHN0YXRlLmFkU2hpZnQgPSBjbGFtcChzdGF0ZS5hZFNoaWZ0ICsgYWROYXR1cmFsRGVjYXkgKyBtb25Ob3cgKyBmaXNjTm93ICsgc2hvY2tBZCwgLTIuMiwgMi4yKTtcbiAgc3RhdGUuc3Jhc1NoaWZ0ID0gY2xhbXAoc3RhdGUuc3Jhc1NoaWZ0ICsgc3Jhc05hdHVyYWxIZWFsICsgc2hvY2tTcmFzLCAtMS44LCAxLjQpO1xuICBzdGF0ZS5wZW5kaW5nRmlzY2FsSW1wdWxzZSA9IG5leHRGaXNjYWxMYWc7XG4gIHN0YXRlLnBlbmRpbmdSYXRlTGFnID0gbmV4dFJhdGVMYWc7XG5cbiAgLy8gMy4gRGVyaXZlIGVxdWlsaWJyaXVtIEluZmxhdGlvbiAmIFVuZW1wbG95bWVudFxuICAvLyBUYXJnZXQgaW5mbGF0aW9uID0gMi4wJTsgQUQgPiAwIHB1c2hlcyBpbmZsYXRpb24gdXAsIFNSQVMgPCAwIChvaWwgc2hvY2spIHB1c2hlcyBpbmZsYXRpb24gdXBcbiAgY29uc3QgdGFyZ2V0SW5mID0gMi4wICsgc3RhdGUuYWRTaGlmdCAqIDEuODUgLSBzdGF0ZS5zcmFzU2hpZnQgKiAxLjQ1O1xuICBjb25zdCBzaG9ja0luZlB1bHNlID0gc2hvY2sgPyBzaG9jay5pbmZsYXRpb25QdWxzZSAqIDAuNDUgOiAwO1xuICBzdGF0ZS5pbmZsYXRpb24gPSByb3VuZDEoY2xhbXAoc3RhdGUuaW5mbGF0aW9uICogMC40NiArIHRhcmdldEluZiAqIDAuNTQgKyBzaG9ja0luZlB1bHNlLCAtMC41LCAxMS41KSk7XG5cbiAgLy8gVGFyZ2V0IHVuZW1wbG95bWVudCA9IDQuNCU7IEFEID4gMCBsb3dlcnMgdW5lbXBsb3ltZW50LCBTUkFTIDwgMCByYWlzZXMgdW5lbXBsb3ltZW50XG4gIGNvbnN0IHRhcmdldFVuZW1wID0gNC40IC0gc3RhdGUuYWRTaGlmdCAqIDEuNDUgLSBzdGF0ZS5zcmFzU2hpZnQgKiAxLjE1O1xuICBjb25zdCBzaG9ja1VuZW1wUHVsc2UgPSBzaG9jayA/IHNob2NrLnVuZW1wbG95bWVudFB1bHNlICogMC40NSA6IDA7XG4gIHN0YXRlLnVuZW1wbG95bWVudCA9IHJvdW5kMShjbGFtcChzdGF0ZS51bmVtcGxveW1lbnQgKiAwLjQ4ICsgdGFyZ2V0VW5lbXAgKiAwLjUyICsgc2hvY2tVbmVtcFB1bHNlLCAyLjIsIDEyLjUpKTtcblxuICAvLyA0LiBOYXRpb25hbCBEZWJ0ICglIG9mIEdEUClcbiAgLy8gSGlnaGVyIHNwZW5kaW5nICYgbG93ZXIgdGF4ZXMgd2lkZW4gdGhlIHF1YXJ0ZXJseSBkZWZpY2l0OyBoaWdoZXIgaW50ZXJlc3QgcmF0ZXMgYWRkIG1pbGQgZGVidCBzZXJ2aWNlXG4gIGNvbnN0IHByaW1hcnlEZWZpY2l0ID0gKHN0YXRlLmluZnJhU3BlbmRpbmcgLSAyMDApICogMC4wMTEgKyAoMjUgLSBzdGF0ZS50YXhSYXRlKSAqIDAuMTQ7XG4gIGNvbnN0IGRlYnRTZXJ2aWNlID0gTWF0aC5tYXgoMCwgc3RhdGUuaW50ZXJlc3RSYXRlIC0gMy4wKSAqIDAuMTI7XG4gIGNvbnN0IGdyb3d0aFJlbGllZiA9IHN0YXRlLnVuZW1wbG95bWVudCA8IDQuOCA/IC0wLjI1IDogMC4yO1xuICBzdGF0ZS5kZWJ0R2RwID0gcm91bmQxKGNsYW1wKHN0YXRlLmRlYnRHZHAgKyBwcmltYXJ5RGVmaWNpdCArIGRlYnRTZXJ2aWNlICsgZ3Jvd3RoUmVsaWVmLCAzNSwgMTMwKSk7XG5cbiAgLy8gNS4gUHVibGljIFNhdGlzZmFjdGlvbiAoMC0xMDAlKVxuICBjb25zdCBpbmZQYWluID0gTWF0aC5tYXgoMCwgc3RhdGUuaW5mbGF0aW9uIC0gMy4wKSAqIDMuOCArIE1hdGgubWF4KDAsIDAuOCAtIHN0YXRlLmluZmxhdGlvbikgKiAyLjU7XG4gIGNvbnN0IHVuZW1wUGFpbiA9IE1hdGgubWF4KDAsIHN0YXRlLnVuZW1wbG95bWVudCAtIDUuMikgKiA0LjU7XG4gIGNvbnN0IGRlYnRQYWluID0gTWF0aC5tYXgoMCwgc3RhdGUuZGVidEdkcCAtIDg1KSAqIDAuNDtcbiAgY29uc3Qgc29mdEJvbnVzID1cbiAgICBzdGF0ZS5pbmZsYXRpb24gPj0gMS4zICYmIHN0YXRlLmluZmxhdGlvbiA8PSAzLjAgJiYgc3RhdGUudW5lbXBsb3ltZW50ID49IDMuNSAmJiBzdGF0ZS51bmVtcGxveW1lbnQgPD0gNS41XG4gICAgICA/IDYuNVxuICAgICAgOiAxLjU7XG4gIHN0YXRlLnNhdGlzZmFjdGlvbiA9IE1hdGgucm91bmQoY2xhbXAoc3RhdGUuc2F0aXNmYWN0aW9uICsgc29mdEJvbnVzIC0gaW5mUGFpbiAtIHVuZW1wUGFpbiAtIGRlYnRQYWluLCAxMCwgMTAwKSk7XG5cbiAgLy8gNi4gVHJhY2sgaGlnaCBpbmZsYXRpb24gc3RyZWFrICYgaGFuZGxlIENhYmluZXQgU2h1ZmZsZSBmcmVlemUgY291bnRkb3duXG4gIGlmIChzdGF0ZS5pbmZsYXRpb24gPj0gNC43KSB7XG4gICAgc3RhdGUuaGlnaEluZmxhdGlvblN0cmVhayArPSAxO1xuICB9IGVsc2Uge1xuICAgIHN0YXRlLmhpZ2hJbmZsYXRpb25TdHJlYWsgPSAwO1xuICB9XG5cbiAgbGV0IHNodWZmbGVUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgbGV0IHNodWZmbGVUYXJnZXQ6ICdmaXNjYWwnIHwgJ21vbmV0YXJ5JyB8IG51bGwgPSBudWxsO1xuXG4gIGlmIChzdGF0ZS5mcmVlemVRdWFydGVyc0xlZnQgPiAwKSB7XG4gICAgc3RhdGUuZnJlZXplUXVhcnRlcnNMZWZ0IC09IDE7XG4gICAgaWYgKHN0YXRlLmZyZWV6ZVF1YXJ0ZXJzTGVmdCA8PSAwKSB7XG4gICAgICBzdGF0ZS5mcm96ZW5MZXZlciA9ICdub25lJztcbiAgICB9XG4gIH0gZWxzZSBpZiAobmV4dFF1YXJ0ZXIgPD0gc3RhdGUubWF4UXVhcnRlcnMgJiYgKHN0YXRlLnNhdGlzZmFjdGlvbiA8IDQ1IHx8IHN0YXRlLmhpZ2hJbmZsYXRpb25TdHJlYWsgPj0gMikpIHtcbiAgICAvLyBUcmlnZ2VyIENhYmluZXQgU2h1ZmZsZSBmcmVlemUhXG4gICAgc2h1ZmZsZVRhcmdldCA9IHN0YXRlLmhpZ2hJbmZsYXRpb25TdHJlYWsgPj0gMiAmJiBzdGF0ZS5zaHVmZmxlc1RyaWdnZXJlZCAlIDIgPT09IDEgPyAnbW9uZXRhcnknIDogJ2Zpc2NhbCc7XG4gICAgc3RhdGUuZnJvemVuTGV2ZXIgPSBzaHVmZmxlVGFyZ2V0O1xuICAgIHN0YXRlLmZyZWV6ZVF1YXJ0ZXJzTGVmdCA9IDI7XG4gICAgc3RhdGUuc2h1ZmZsZXNUcmlnZ2VyZWQgKz0gMTtcbiAgICBzdGF0ZS5oaWdoSW5mbGF0aW9uU3RyZWFrID0gMDtcbiAgICBzaHVmZmxlVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgfVxuXG4gIC8vIDcuIFVwZGF0ZSBxdWFydGVyICYgdGlja2VyXG4gIHN0YXRlLnF1YXJ0ZXIgPSBuZXh0UXVhcnRlcjtcbiAgaWYgKHNob2NrKSB7XG4gICAgc3RhdGUuYWN0aXZlU2hvY2tJZCA9IHNob2NrLmlkO1xuICAgIHN0YXRlLmFjdGl2ZVRpY2tlckJhZGdlID0gc2hvY2suYmFkZ2U7XG4gICAgc3RhdGUuYWN0aXZlVGlja2VyU2V2ZXJpdHkgPSBzaG9jay5zZXZlcml0eTtcbiAgICBzdGF0ZS5hY3RpdmVUaWNrZXJUZXh0ID0gc2hvY2sudGlja2VyVGV4dDtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBzdGF0dXMgPSBnZXRCYWxhbmNlU3RhdHVzTGFiZWwoc3RhdGUpO1xuICAgIHN0YXRlLmFjdGl2ZVNob2NrSWQgPSAnc3RlYWR5JztcbiAgICBzdGF0ZS5hY3RpdmVUaWNrZXJCYWRnZSA9IHN0YXR1cy50b25lID09PSAnZ29vZCcgPyAnT04gVEFSR0VUJyA6IHN0YXR1cy50b25lID09PSAnYmFkJyA/ICdXQVJOSU5HJyA6ICdXQVRDSCc7XG4gICAgc3RhdGUuYWN0aXZlVGlja2VyU2V2ZXJpdHkgPSBzdGF0dXMudG9uZSA9PT0gJ2dvb2QnID8gJ2NhbG0nIDogc3RhdHVzLnRvbmUgPT09ICdiYWQnID8gJ2FsZXJ0JyA6ICd3YXJuJztcbiAgICBzdGF0ZS5hY3RpdmVUaWNrZXJUZXh0ID1cbiAgICAgIHN0YXR1cy50b25lID09PSAnZ29vZCdcbiAgICAgICAgPyBgUSR7c3RhdGUucXVhcnRlcn06IEVjb25vbXkgaW5zaWRlIHRoZSBTb2Z0IExhbmRpbmcgem9uZSEgU3RheSBzdGVhZHkgYW5kIHdhdGNoIHBvbGljeSBsYWdzLmBcbiAgICAgICAgOiBzdGF0ZS5pbmZsYXRpb24gPiAzLjVcbiAgICAgICAgICA/IGBRJHtzdGF0ZS5xdWFydGVyfTogSW5mbGF0aW9uIGF0ICR7c3RhdGUuaW5mbGF0aW9uLnRvRml4ZWQoMSl9JSBpcyBzcXVlZXppbmcgZmFtaWx5IGJ1ZGdldHNcdTIwMTRjb29sIGRlbWFuZCBjYXJlZnVsbHkuYFxuICAgICAgICAgIDogc3RhdGUudW5lbXBsb3ltZW50ID4gNS41XG4gICAgICAgICAgICA/IGBRJHtzdGF0ZS5xdWFydGVyfTogVW5lbXBsb3ltZW50IHJvc2UgdG8gJHtzdGF0ZS51bmVtcGxveW1lbnQudG9GaXhlZCgxKX0lXHUyMDE0Y29uc2lkZXIgc3VwcG9ydGluZyBqb2JzIGFuZCBkZW1hbmQuYFxuICAgICAgICAgICAgOiBgUSR7c3RhdGUucXVhcnRlcn06IE1hcmtldHMgYWRqdXN0aW5nIHRvIHJlY2VudCBwb2xpY3kgc2hpZnRzLiBDb29yZGluYXRlIEZpc2NhbCAmIE1vbmV0YXJ5IGxldmVycy5gO1xuICB9XG5cbiAgLy8gOC4gUmVjb3JkIHNuYXBzaG90ICYgcnVubmluZyBzY29yZVxuICBzdGF0ZS5oaXN0b3J5LnB1c2goe1xuICAgIHF1YXJ0ZXI6IHN0YXRlLnF1YXJ0ZXIsXG4gICAgaW5mbGF0aW9uOiBzdGF0ZS5pbmZsYXRpb24sXG4gICAgdW5lbXBsb3ltZW50OiBzdGF0ZS51bmVtcGxveW1lbnQsXG4gICAgc2F0aXNmYWN0aW9uOiBzdGF0ZS5zYXRpc2ZhY3Rpb24sXG4gICAgZGVidEdkcDogc3RhdGUuZGVidEdkcCxcbiAgICBpbnRlcmVzdFJhdGU6IHN0YXRlLmludGVyZXN0UmF0ZSxcbiAgICB0YXhSYXRlOiBzdGF0ZS50YXhSYXRlLFxuICAgIGluZnJhU3BlbmRpbmc6IHN0YXRlLmluZnJhU3BlbmRpbmcsXG4gICAgYWRTaGlmdDogc3RhdGUuYWRTaGlmdCxcbiAgICBzcmFzU2hpZnQ6IHN0YXRlLnNyYXNTaGlmdCxcbiAgICBzaG9ja1RpdGxlOiBzaG9jayA/IHNob2NrLnRpdGxlIDogJ1BvbGljeSBBZGp1c3RtZW50JyxcbiAgfSk7XG5cbiAgc3RhdGUuc2NvcmUgPSBjb21wdXRlUnVubmluZ1Njb3JlKHN0YXRlKTtcblxuICBjb25zdCBmaW5pc2hlZCA9IHN0YXRlLnF1YXJ0ZXIgPj0gc3RhdGUubWF4UXVhcnRlcnM7XG4gIGlmIChmaW5pc2hlZCkge1xuICAgIHN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgaWYgKHN0YXRlLnNjb3JlID4gc3RhdGUuYmVzdFNjb3JlKSB7XG4gICAgICBzdGF0ZS5iZXN0U2NvcmUgPSBzdGF0ZS5zY29yZTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG5ld1Nob2NrOiBzaG9jayxcbiAgICBzaHVmZmxlVHJpZ2dlcmVkLFxuICAgIHNodWZmbGVUYXJnZXQsXG4gICAgZmluaXNoZWQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhcHBseUNvbXByb21pc2Uoc3RhdGU6IEVjb25vbXlTdGF0ZSwgZGVhbElkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgY29uc3QgZGVhbCA9IENPTVBST01JU0VfREVBTFMuZmluZCgoZCkgPT4gZC5pZCA9PT0gZGVhbElkKTtcbiAgaWYgKCFkZWFsIHx8IHN0YXRlLmZyb3plbkxldmVyID09PSAnbm9uZScpIHJldHVybiBmYWxzZTtcblxuICBzdGF0ZS5mcm96ZW5MZXZlciA9ICdub25lJztcbiAgc3RhdGUuZnJlZXplUXVhcnRlcnNMZWZ0ID0gMDtcbiAgc3RhdGUuY29tcHJvbWlzZXNNYWRlICs9IDE7XG4gIHN0YXRlLmRlYnRHZHAgPSByb3VuZDEoY2xhbXAoc3RhdGUuZGVidEdkcCArIGRlYWwuZGVidERlbHRhLCAzNSwgMTMwKSk7XG4gIHN0YXRlLnNhdGlzZmFjdGlvbiA9IE1hdGgucm91bmQoY2xhbXAoc3RhdGUuc2F0aXNmYWN0aW9uICsgZGVhbC5zYXRpc2ZhY3Rpb25EZWx0YSwgMTAsIDEwMCkpO1xuICBzdGF0ZS5pbmZsYXRpb24gPSByb3VuZDEoY2xhbXAoc3RhdGUuaW5mbGF0aW9uICsgZGVhbC5pbmZsYXRpb25EZWx0YSwgLTAuNSwgMTEuNSkpO1xuICBzdGF0ZS5hY3RpdmVUaWNrZXJCYWRnZSA9ICdDT01QUk9NSVNFJztcbiAgc3RhdGUuYWN0aXZlVGlja2VyU2V2ZXJpdHkgPSAnY2FsbSc7XG4gIHN0YXRlLmFjdGl2ZVRpY2tlclRleHQgPSBgJHtkZWFsLnRpdGxlfSBzaWduZWQhIFBvbGljeSBsZXZlcnMgdW5sb2NrZWQgaW1tZWRpYXRlbHkuYDtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUnVubmluZ1Njb3JlKHN0YXRlOiBFY29ub215U3RhdGUpOiBudW1iZXIge1xuICBpZiAoc3RhdGUuaGlzdG9yeS5sZW5ndGggPT09IDApIHJldHVybiAwO1xuICBsZXQgdG90YWwgPSAwO1xuICBmb3IgKGNvbnN0IHNuYXAgb2Ygc3RhdGUuaGlzdG9yeSkge1xuICAgIGNvbnN0IGluZkVyciA9IE1hdGguYWJzKHNuYXAuaW5mbGF0aW9uIC0gMi4wKTtcbiAgICBjb25zdCB1bmVtcEVyciA9IE1hdGguYWJzKHNuYXAudW5lbXBsb3ltZW50IC0gNC41KTtcbiAgICBjb25zdCBxU2NvcmUgPSBNYXRoLm1heCgwLCAxMDAgLSBpbmZFcnIgKiAxNSAtIHVuZW1wRXJyICogMTQpO1xuICAgIHRvdGFsICs9IHFTY29yZTtcbiAgfVxuICBjb25zdCBhdmdDb3JlID0gdG90YWwgLyBzdGF0ZS5oaXN0b3J5Lmxlbmd0aDtcbiAgY29uc3Qgc2F0Qm9udXMgPSAoc3RhdGUuc2F0aXNmYWN0aW9uIC0gNTApICogMC4yNTtcbiAgY29uc3QgZGVidFBlbmFsdHkgPSBNYXRoLm1heCgwLCBzdGF0ZS5kZWJ0R2RwIC0gODApICogMC41NTtcbiAgcmV0dXJuIE1hdGgucm91bmQoY2xhbXAoYXZnQ29yZSArIHNhdEJvbnVzIC0gZGVidFBlbmFsdHksIDAsIDEwMCkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVGaW5hbE91dGNvbWUoc3RhdGU6IEVjb25vbXlTdGF0ZSk6IEV2YWx1YXRpb25SZXN1bHQge1xuICBjb25zdCBzY29yZSA9IGNvbXB1dGVSdW5uaW5nU2NvcmUoc3RhdGUpO1xuICBjb25zdCBhdmdJbmZsYXRpb24gPSByb3VuZDEoXG4gICAgc3RhdGUuaGlzdG9yeS5yZWR1Y2UoKGFjYywgcykgPT4gYWNjICsgcy5pbmZsYXRpb24sIDApIC8gTWF0aC5tYXgoMSwgc3RhdGUuaGlzdG9yeS5sZW5ndGgpLFxuICApO1xuICBjb25zdCBhdmdVbmVtcGxveW1lbnQgPSByb3VuZDEoXG4gICAgc3RhdGUuaGlzdG9yeS5yZWR1Y2UoKGFjYywgcykgPT4gYWNjICsgcy51bmVtcGxveW1lbnQsIDApIC8gTWF0aC5tYXgoMSwgc3RhdGUuaGlzdG9yeS5sZW5ndGgpLFxuICApO1xuXG4gIGNvbnN0IGZpbmFsSW5mID0gc3RhdGUuaW5mbGF0aW9uO1xuICBjb25zdCBmaW5hbFVuZW1wID0gc3RhdGUudW5lbXBsb3ltZW50O1xuXG4gIGxldCBvdXRjb21lVGl0bGUgPSAnTmVhciBTb2Z0IExhbmRpbmcnO1xuICBsZXQgc3VtbWFyeSA9ICcnO1xuXG4gIGlmIChmaW5hbEluZiA+PSAxLjIgJiYgZmluYWxJbmYgPD0gMy4xICYmIGZpbmFsVW5lbXAgPj0gMy40ICYmIGZpbmFsVW5lbXAgPD0gNS42ICYmIHN0YXRlLnNhdGlzZmFjdGlvbiA+PSA1Mikge1xuICAgIG91dGNvbWVUaXRsZSA9ICdTb2Z0IExhbmRpbmcgQWNoaWV2ZWQhJztcbiAgICBzdW1tYXJ5ID0gYE1hc3RlcmZ1bCBzdGV3YXJkc2hpcCEgWW91IGxhbmRlZCBRdWFydGVyIDEyIHdpdGggJHtmaW5hbEluZi50b0ZpeGVkKDEpfSUgaW5mbGF0aW9uIGFuZCAke2ZpbmFsVW5lbXAudG9GaXhlZCgxKX0lIHVuZW1wbG95bWVudCB3aGlsZSBrZWVwaW5nIHB1YmxpYyB0cnVzdCBhdCAke3N0YXRlLnNhdGlzZmFjdGlvbn0lLmA7XG4gIH0gZWxzZSBpZiAoZmluYWxJbmYgPiAzLjggJiYgZmluYWxVbmVtcCA+IDUuOCkge1xuICAgIG91dGNvbWVUaXRsZSA9ICdTdGFnZmxhdGlvbiBUcmFwJztcbiAgICBzdW1tYXJ5ID0gYEJvdGggcHJpY2VzICgke2ZpbmFsSW5mLnRvRml4ZWQoMSl9JSkgYW5kIGpvYmxlc3NuZXNzICgke2ZpbmFsVW5lbXAudG9GaXhlZCgxKX0lKSByZW1haW5lZCBlbGV2YXRlZCBhZnRlciB0aGUgc3VwcGx5IHNob2NrLiBCYWxhbmNpbmcgc3VwcGx5IHNob2NrcyByZXF1aXJlcyBzdGVhZHksIGNvb3JkaW5hdGVkIG51ZGdlcy5gO1xuICB9IGVsc2UgaWYgKGZpbmFsSW5mID4gMy42KSB7XG4gICAgb3V0Y29tZVRpdGxlID0gJ092ZXJoZWF0ZWQgRWNvbm9teSc7XG4gICAgc3VtbWFyeSA9IGBFbXBsb3ltZW50IHN0YXllZCBzdHJvbmcsIGJ1dCBpbmZsYXRpb24gZmluaXNoZWQgaGlnaCBhdCAke2ZpbmFsSW5mLnRvRml4ZWQoMSl9JS4gRWFybGllciBpbnRlcmVzdC1yYXRlIGhpa2VzIG9yIHRpZ2h0ZXIgYnVkZ2V0cyBjb3VsZCBoYXZlIGNvb2xlZCBkZW1hbmQgc29vbmVyLmA7XG4gIH0gZWxzZSBpZiAoZmluYWxVbmVtcCA+IDUuOCkge1xuICAgIG91dGNvbWVUaXRsZSA9ICdSZWNlc3Npb24gTGFuZGluZyc7XG4gICAgc3VtbWFyeSA9IGBZb3UgdGFtZWQgaW5mbGF0aW9uICgke2ZpbmFsSW5mLnRvRml4ZWQoMSl9JSksIGJ1dCB1bmVtcGxveW1lbnQgY2xpbWJlZCB0byAke2ZpbmFsVW5lbXAudG9GaXhlZCgxKX0lLiBFYXNpbmcgaW50ZXJlc3QgcmF0ZXMgZWFybGllciBvciBhZGRpbmcgdGFyZ2V0ZWQgaW5mcmFzdHJ1Y3R1cmUgc3RpbXVsdXMgd291bGQgaGF2ZSBwcm90ZWN0ZWQgbW9yZSBqb2JzLmA7XG4gIH0gZWxzZSB7XG4gICAgb3V0Y29tZVRpdGxlID0gJ0J1bXB5IExhbmRpbmcgXHUyMDE0IEFsbW9zdCBUaGVyZSc7XG4gICAgc3VtbWFyeSA9IGBZb3Ugc3RlZXJlZCB0aHJvdWdoIG1ham9yIGRlbWFuZCBhbmQgb2lsIHNob2NrcyB0byBmaW5pc2ggYXQgJHtmaW5hbEluZi50b0ZpeGVkKDEpfSUgaW5mbGF0aW9uIGFuZCAke2ZpbmFsVW5lbXAudG9GaXhlZCgxKX0lIHVuZW1wbG95bWVudC4gRmluZS10dW5pbmcgcG9saWN5IGxhZ3MgY2FuIHB1c2ggeW91IGludG8gYSB0ZXh0Ym9vayBTb2Z0IExhbmRpbmchYDtcbiAgfVxuXG4gIGxldCBncmFkZTogRXZhbHVhdGlvblJlc3VsdFsnZ3JhZGUnXSA9ICdEJztcbiAgaWYgKHNjb3JlID49IDkwKSBncmFkZSA9ICdTJztcbiAgZWxzZSBpZiAoc2NvcmUgPj0gODApIGdyYWRlID0gJ0EnO1xuICBlbHNlIGlmIChzY29yZSA+PSA2OCkgZ3JhZGUgPSAnQic7XG4gIGVsc2UgaWYgKHNjb3JlID49IDU1KSBncmFkZSA9ICdDJztcblxuICBjb25zdCBkZWJ0Tm90ZSA9XG4gICAgc3RhdGUuZGVidEdkcCA+IDgyXG4gICAgICA/IGBOYXRpb25hbCBEZWJ0IGNsaW1iZWQgdG8gJHtzdGF0ZS5kZWJ0R2RwLnRvRml4ZWQoMSl9JSBvZiBHRFBcdTIwMTRsZWFuaW5nIHNsaWdodGx5IG1vcmUgb24gTW9uZXRhcnkgaW50ZXJlc3QgcmF0ZXMgZHVyaW5nIGJvb21zIHNhdmVzIGZpc2NhbCByb29tIGZvciByZWNlc3Npb25zLmBcbiAgICAgIDogYFlvdSBrZXB0IE5hdGlvbmFsIERlYnQgZGlzY2lwbGluZWQgYXQgJHtzdGF0ZS5kZWJ0R2RwLnRvRml4ZWQoMSl9JSBvZiBHRFAgd2hpbGUgY29vcmRpbmF0aW5nIFBhcmxpYW1lbnQncyBidWRnZXQgd2l0aCB0aGUgQ2VudHJhbCBCYW5rJ3MgcmF0ZSBkaWFsLmA7XG5cbiAgY29uc3Qgc2h1ZmZsZU5vdGUgPVxuICAgIHN0YXRlLnNodWZmbGVzVHJpZ2dlcmVkID4gMFxuICAgICAgPyBgIFlvdSBuYXZpZ2F0ZWQgJHtzdGF0ZS5zaHVmZmxlc1RyaWdnZXJlZH0gQ2FiaW5ldCBTaHVmZmxlKHMpIGFuZCBzaWduZWQgJHtzdGF0ZS5jb21wcm9taXNlc01hZGV9IEJpcGFydGlzYW4gQ29tcHJvbWlzZShzKS5gXG4gICAgICA6ICcgWW91IGtlcHQgUHVibGljIFNhdGlzZmFjdGlvbiBzdGVhZHkgZW5vdWdoIHRvIGF2b2lkIGFueSBDYWJpbmV0IFNodWZmbGUgZnJlZXplcyEnO1xuXG4gIHJldHVybiB7XG4gICAgc2NvcmUsXG4gICAgZ3JhZGUsXG4gICAgb3V0Y29tZVRpdGxlLFxuICAgIHN1bW1hcnksXG4gICAgY29vcmRpbmF0aW9uTGVzc29uOiBkZWJ0Tm90ZSArIHNodWZmbGVOb3RlLFxuICAgIGF2Z0luZmxhdGlvbixcbiAgICBhdmdVbmVtcGxveW1lbnQsXG4gICAgZmluYWxEZWJ0OiBzdGF0ZS5kZWJ0R2RwLFxuICAgIGZpbmFsU2F0aXNmYWN0aW9uOiBzdGF0ZS5zYXRpc2ZhY3Rpb24sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY29tcHV0ZUJhbGFuY2VUaWx0LCBjb21wdXRlUHJvamVjdGVkQUQgfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgRWNvbm9teVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDb2NrcGl0UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgcGVkZXN0YWxJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgYmdSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHBlZGVzdGFsUmVhZHkgPSBmYWxzZTtcblxuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICAvLyBTcHJpbmctZGFtcGVkIGJhbGFuY2Ugc2NhbGUgcGh5c2ljc1xuICBwcml2YXRlIGJlYW1BbmdsZSA9IDAuMjI7XG4gIHByaXZhdGUgYmVhbVZlbCA9IDA7XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuICBwcml2YXRlIHNtb290aEFkID0gMC42NTtcbiAgcHJpdmF0ZSBzbW9vdGhTcmFzID0gMC4wO1xuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjb250ZXh0O1xuXG4gICAgdGhpcy5iZ0ltZyA9IG5ldyBJbWFnZSgpO1xuICAgIHRoaXMuYmdJbWcub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ1JlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWcuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90cmVhc3VyeV9jb2NrcGl0LnBuZyc7XG5cbiAgICB0aGlzLnBlZGVzdGFsSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5wZWRlc3RhbEltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnBlZGVzdGFsUmVhZHkgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5wZWRlc3RhbEltZy5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvc2NhbGVfcGVkZXN0YWwucG5nJztcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcjogMSArIE1hdGgucmFuZG9tKCkgKiAyLjEsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwOCxcbiAgICAgICAgdnk6IC0wLjAwNCAtIE1hdGgucmFuZG9tKCkgKiAwLjAwOCxcbiAgICAgICAgYWxwaGE6IDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC4zMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHJlY3Qud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCByZWN0LmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgfVxuXG4gIGltcHVsc2VTY2FsZShkZWx0YVZlbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZWFtVmVsICs9IGRlbHRhVmVsO1xuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyLCBzdGF0ZTogRWNvbm9teVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gU3ByaW5nLWRhbXBlciBmb3IgYmFsYW5jZSBzY2FsZSBiZWFtXG4gICAgY29uc3QgdGFyZ2V0QW5nbGUgPVxuICAgICAgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnXG4gICAgICAgID8gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDAuNykgKiAwLjE0XG4gICAgICAgIDogY29tcHV0ZUJhbGFuY2VUaWx0KHN0YXRlKTtcbiAgICBjb25zdCBzdGlmZm5lc3MgPSAyNjtcbiAgICBjb25zdCBkYW1waW5nID0gNS40O1xuICAgIGNvbnN0IGZvcmNlID0gKHRhcmdldEFuZ2xlIC0gdGhpcy5iZWFtQW5nbGUpICogc3RpZmZuZXNzIC0gdGhpcy5iZWFtVmVsICogZGFtcGluZztcbiAgICB0aGlzLmJlYW1WZWwgKz0gZm9yY2UgKiBjbGFtcGVkRHQ7XG4gICAgdGhpcy5iZWFtQW5nbGUgKz0gdGhpcy5iZWFtVmVsICogY2xhbXBlZER0O1xuXG4gICAgLy8gU21vb3RoIEFEL1NSQVMgdHJhbnNpdGlvbnNcbiAgICBjb25zdCBsZXJwUmF0ZSA9IE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDYpO1xuICAgIHRoaXMuc21vb3RoQWQgKz0gKHN0YXRlLmFkU2hpZnQgLSB0aGlzLnNtb290aEFkKSAqIGxlcnBSYXRlO1xuICAgIHRoaXMuc21vb3RoU3JhcyArPSAoc3RhdGUuc3Jhc1NoaWZ0IC0gdGhpcy5zbW9vdGhTcmFzKSAqIGxlcnBSYXRlO1xuXG4gICAgLy8gRHJpZnQgd2FybSB0cmVhc3VyeSBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogY2xhbXBlZER0O1xuICAgICAgbS55ICs9IG0udnkgKiBjbGFtcGVkRHQ7XG4gICAgICBpZiAobS55IDwgLTAuMDIpIHtcbiAgICAgICAgbS55ID0gMS4wMjtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICAgIGlmIChtLnggPCAtMC4wMikgbS54ID0gMS4wMjtcbiAgICAgIGlmIChtLnggPiAxLjAyKSBtLnggPSAtMC4wMjtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoc3RhdGU6IEVjb25vbXlTdGF0ZSwgc3RhZ2VSZWN0OiB7IHRvcDogbnVtYmVyOyBib3R0b206IG51bWJlcjsgbGVmdDogbnVtYmVyOyByaWdodDogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5kcmF3QmFja2dyb3VuZChjdHgpO1xuICAgIHRoaXMuZHJhd0R1c3RNb3RlcyhjdHgpO1xuXG4gICAgY29uc3Qgc3RhZ2VXID0gTWF0aC5tYXgoMjYwLCBzdGFnZVJlY3QucmlnaHQgLSBzdGFnZVJlY3QubGVmdCk7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMTIwLCBzdGFnZVJlY3QuYm90dG9tIC0gc3RhZ2VSZWN0LnRvcCk7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHN0YWdlVyA8IDYyMCAmJiBzdGFnZUggPiBzdGFnZVcgKiAwLjc4O1xuXG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIFN0YWNrIEJhbGFuY2UgU2NhbGUgb24gdG9wLCBBRC9BUyBjaGFydCBiZWxvdyBvbiBwb3J0cmFpdCBwaG9uZXNcbiAgICAgIGNvbnN0IHNjYWxlQm94ID0ge1xuICAgICAgICB4OiBzdGFnZVJlY3QubGVmdCArIDgsXG4gICAgICAgIHk6IHN0YWdlUmVjdC50b3AgKyA0LFxuICAgICAgICB3OiBzdGFnZVcgLSAxNixcbiAgICAgICAgaDogc3RhZ2VIICogMC41MixcbiAgICAgIH07XG4gICAgICBjb25zdCBjaGFydEJveCA9IHtcbiAgICAgICAgeDogc3RhZ2VSZWN0LmxlZnQgKyA4LFxuICAgICAgICB5OiBzdGFnZVJlY3QudG9wICsgc3RhZ2VIICogMC41NCxcbiAgICAgICAgdzogc3RhZ2VXIC0gMTYsXG4gICAgICAgIGg6IHN0YWdlSCAqIDAuNDQsXG4gICAgICB9O1xuICAgICAgdGhpcy5kcmF3QmFsYW5jZVNjYWxlKGN0eCwgc2NhbGVCb3gsIHN0YXRlKTtcbiAgICAgIHRoaXMuZHJhd0FkQXNDaGFydChjdHgsIGNoYXJ0Qm94LCBzdGF0ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNpZGUtYnktc2lkZTogQ2VudHJhbCBCYWxhbmNlIFNjYWxlIChsZWZ0IDUzJSkgKyBMaXZlIEFEL0FTIEN1cnZlIENoYXJ0IChyaWdodCA0NSUpXG4gICAgICBjb25zdCBwYWRYID0gTWF0aC5taW4oMjgsIHN0YWdlVyAqIDAuMDMpO1xuICAgICAgY29uc3QgaW5uZXJXID0gc3RhZ2VXIC0gcGFkWCAqIDI7XG4gICAgICBjb25zdCBnYXAgPSBNYXRoLm1pbigyMiwgaW5uZXJXICogMC4wMyk7XG4gICAgICBjb25zdCBzY2FsZVcgPSBpbm5lclcgKiAwLjU0O1xuICAgICAgY29uc3QgY2hhcnRXID0gaW5uZXJXIC0gc2NhbGVXIC0gZ2FwO1xuICAgICAgY29uc3QgcGFkWSA9IE1hdGgubWluKDEyLCBzdGFnZUggKiAwLjA1KTtcblxuICAgICAgY29uc3Qgc2NhbGVCb3ggPSB7XG4gICAgICAgIHg6IHN0YWdlUmVjdC5sZWZ0ICsgcGFkWCxcbiAgICAgICAgeTogc3RhZ2VSZWN0LnRvcCArIHBhZFksXG4gICAgICAgIHc6IHNjYWxlVyxcbiAgICAgICAgaDogc3RhZ2VIIC0gcGFkWSAqIDIsXG4gICAgICB9O1xuICAgICAgY29uc3QgY2hhcnRCb3ggPSB7XG4gICAgICAgIHg6IHNjYWxlQm94LnggKyBzY2FsZVcgKyBnYXAsXG4gICAgICAgIHk6IHN0YWdlUmVjdC50b3AgKyBwYWRZLFxuICAgICAgICB3OiBjaGFydFcsXG4gICAgICAgIGg6IHN0YWdlSCAtIHBhZFkgKiAyLFxuICAgICAgfTtcblxuICAgICAgdGhpcy5kcmF3QmFsYW5jZVNjYWxlKGN0eCwgc2NhbGVCb3gsIHN0YXRlKTtcbiAgICAgIHRoaXMuZHJhd0FkQXNDaGFydChjdHgsIGNoYXJ0Qm94LCBzdGF0ZSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tncm91bmQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBpZiAodGhpcy5iZ1JlYWR5KSB7XG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSB0aGlzLmJnSW1nLndpZHRoIC8gdGhpcy5iZ0ltZy5oZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdyAvIGg7XG4gICAgICBsZXQgZHJhd1cgPSB3O1xuICAgICAgbGV0IGRyYXdIID0gaDtcbiAgICAgIGxldCBkcmF3WCA9IDA7XG4gICAgICBsZXQgZHJhd1kgPSAwO1xuICAgICAgaWYgKHZpZXdBc3BlY3QgPiBpbWdBc3BlY3QpIHtcbiAgICAgICAgZHJhd0ggPSB3IC8gaW1nQXNwZWN0O1xuICAgICAgICBkcmF3WSA9IChoIC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd1cgPSBoICogaW1nQXNwZWN0O1xuICAgICAgICBkcmF3WCA9ICh3IC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1nLCBkcmF3WCwgZHJhd1ksIGRyYXdXLCBkcmF3SCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzBjMTcyNicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwODEwMWInKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIERpZ25pZmllZCByYWRpYWwgdmlnbmV0dGUgdG8ga2VlcCBjZW50ZXIgZ2F1Z2VzIGNyaXNwXG4gICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjQ1LCBNYXRoLm1pbih3LCBoKSAqIDAuMTgsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgwLCAncmdiYSg5LCAxOCwgMzAsIDAuMjUpJyk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgxLCAncmdiYSg2LCAxMiwgMjIsIDAuNjgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHZpZztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEdXN0TW90ZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHRoaXMud2lkdGgsIG0ueSAqIHRoaXMuaGVpZ2h0LCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMzUsIDIwMCwgMTIwLCAke20uYWxwaGF9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFsYW5jZVNjYWxlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGJveDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSxcbiAgICBzdGF0ZTogRWNvbm9teVN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gU3VidGxlIGNvY2twaXQgcGxhdGUgYmVoaW5kIGJhbGFuY2Ugc2NhbGVcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJveC54LCBib3gueSwgYm94LncsIGJveC5oLCAxNCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEwLCAxOSwgMzIsIDAuNTgpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjEyLCAxNjYsIDc0LCAwLjM1KSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY29uc3QgY3ggPSBib3gueCArIGJveC53ICogMC41O1xuICAgIGNvbnN0IGJhc2VCb3R0b21ZID0gYm94LnkgKyBib3guaCAtIDE0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBib3guaCA8IDIwMDtcblxuICAgIC8vIEhlYWRlciBsYWJlbFxuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTdjMjcxJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdFQ09OT01JQyBCQUxBTkNFIEZVTENSVU0nLCBjeCwgYm94LnkgKyAoY29tcGFjdCA/IDE2IDogMjIpKTtcblxuICAgIC8vIEZ1bGNydW0gcGl2b3QgcG9pbnRcbiAgICBjb25zdCBwaXZvdFkgPSBib3gueSArIGJveC5oICogKGNvbXBhY3QgPyAwLjM4IDogMC4zNik7XG4gICAgY29uc3QgcGVkZXN0YWxIZWlnaHQgPSBNYXRoLm1heCg3MCwgYmFzZUJvdHRvbVkgLSBwaXZvdFkgKyAyNik7XG5cbiAgICAvLyBEcmF3IGdlbmVyYXRlZCBicmFzcyBwZWRlc3RhbCBzcHJpdGUgYW5jaG9yZWQgY2xlYW5seSB0byBiYXNlQm90dG9tWVxuICAgIGlmICh0aGlzLnBlZGVzdGFsUmVhZHkpIHtcbiAgICAgIC8vIFBlZGVzdGFsIG9wYXF1ZSBhcnQgc2l0cyBpbiB5MD0xODkuLjUwOCAoMzE5cHggdGFsbCkgb2YgdGhlIDEyOHg1MTIgY2FudmFzOyBtZWRhbGxpb24gY2VudGVyIGF0IHk9MjIwXG4gICAgICBjb25zdCBzcmNZID0gMTg1O1xuICAgICAgY29uc3Qgc3JjSCA9IDMyNztcbiAgICAgIGNvbnN0IHNyY1cgPSAxMjg7XG4gICAgICBjb25zdCBzY2FsZSA9IHBlZGVzdGFsSGVpZ2h0IC8gc3JjSDtcbiAgICAgIGNvbnN0IGRyYXdXID0gc3JjVyAqIHNjYWxlO1xuICAgICAgY29uc3QgZHJhd0ggPSBwZWRlc3RhbEhlaWdodDtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICAgIHRoaXMucGVkZXN0YWxJbWcsXG4gICAgICAgIDAsXG4gICAgICAgIHNyY1ksXG4gICAgICAgIHNyY1csXG4gICAgICAgIHNyY0gsXG4gICAgICAgIGN4IC0gZHJhd1cgKiAwLjUsXG4gICAgICAgIGJhc2VCb3R0b21ZIC0gZHJhd0gsXG4gICAgICAgIGRyYXdXLFxuICAgICAgICBkcmF3SCxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2I5OGMzNSc7XG4gICAgICBjdHguZmlsbFJlY3QoY3ggLSA4LCBwaXZvdFksIDE2LCBiYXNlQm90dG9tWSAtIHBpdm90WSk7XG4gICAgfVxuXG4gICAgLy8gU29mdC1MYW5kaW5nIEFyYyBHYXVnZSBiZWhpbmQgZnVsY3J1bSB0b3BcbiAgICBjb25zdCBhcmNSID0gTWF0aC5taW4oYm94LncgKiAwLjE2LCBib3guaCAqIDAuMjQsIDU4KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIHBpdm90WSk7XG4gICAgLy8gQ3JpbXNvbi9hbWJlciBvdXRlciBhcmNzXG4gICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgYXJjUiwgLU1hdGguUEkgKiAwLjg1LCAtTWF0aC5QSSAqIDAuMTUpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyMywgNzcsIDc3LCAwLjU1KSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQW1iZXIgbWlkIGJhbmRcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBhcmNSLCAtTWF0aC5QSSAqIDAuNjgsIC1NYXRoLlBJICogMC4zMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI2LCAxNTAsIDUwLCAwLjc4KSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRW1lcmFsZCBjZW50ZXIgU29mdCBMYW5kaW5nIHN3ZWV0IHNwb3RcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBhcmNSLCAtTWF0aC5QSSAqIDAuNTgsIC1NYXRoLlBJICogMC40Mik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyZWEzNzUnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFBvaW50ZXIgbmVlZGxlIGF0dGFjaGVkIHRvIGJlYW0gYW5nbGVcbiAgICBjb25zdCBuZWVkbGVBbmdsZSA9IC1NYXRoLlBJICogMC41ICsgdGhpcy5iZWFtQW5nbGUgKiAxLjQ1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgIGN0eC5saW5lVG8oTWF0aC5jb3MobmVlZGxlQW5nbGUpICogKGFyY1IgKyA3KSwgTWF0aC5zaW4obmVlZGxlQW5nbGUpICogKGFyY1IgKyA3KSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmOGUwOWUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBUaWx0aW5nIEJyYXNzIEJlYW1cbiAgICBjb25zdCBoYWxmQmVhbSA9IE1hdGgubWluKGJveC53ICogMC4zNCwgMTcwKTtcbiAgICBjb25zdCBjb3NBID0gTWF0aC5jb3ModGhpcy5iZWFtQW5nbGUpO1xuICAgIGNvbnN0IHNpbkEgPSBNYXRoLnNpbih0aGlzLmJlYW1BbmdsZSk7XG4gICAgY29uc3QgbGVmdFggPSBjeCAtIGhhbGZCZWFtICogY29zQTtcbiAgICBjb25zdCBsZWZ0WSA9IHBpdm90WSAtIGhhbGZCZWFtICogc2luQTtcbiAgICBjb25zdCByaWdodFggPSBjeCArIGhhbGZCZWFtICogY29zQTtcbiAgICBjb25zdCByaWdodFkgPSBwaXZvdFkgKyBoYWxmQmVhbSAqIHNpbkE7XG5cbiAgICAvLyBCZWFtIHNoYWRvd1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obGVmdFgsIGxlZnRZICsgMyk7XG4gICAgY3R4LmxpbmVUbyhyaWdodFgsIHJpZ2h0WSArIDMpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDAsMCwwLDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTA7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEJydXNoZWQgYnJhc3MgYmVhbVxuICAgIGNvbnN0IGJlYW1HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGxlZnRYLCBsZWZ0WSAtIDYsIGxlZnRYLCBsZWZ0WSArIDYpO1xuICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgwLCAnI2Y3ZGQ5NycpO1xuICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgwLjUsICcjYzk5NjNhJyk7XG4gICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjOGM2MjFjJyk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obGVmdFgsIGxlZnRZKTtcbiAgICBjdHgubGluZVRvKHJpZ2h0WCwgcmlnaHRZKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBiZWFtR3JhZDtcbiAgICBjdHgubGluZVdpZHRoID0gODtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ2VudGVyIGJyYXNzIHBpdm90IGpld2VsXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIHBpdm90WSwgOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2YzZDQ4NSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzBkMTgyOCc7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBIYW5naW5nIFBhbnMgKExlZnQgPSBFbXBsb3ltZW50L1JlY2Vzc2lvbiBQcmVzc3VyZSwgUmlnaHQgPSBJbmZsYXRpb24vT3ZlcmhlYXRpbmcgUHJlc3N1cmUpXG4gICAgY29uc3QgY2hhaW5MZW4gPSBNYXRoLm1pbihib3guaCAqIDAuMzIsIDg2KTtcbiAgICBjb25zdCBwYW5XID0gTWF0aC5taW4oYm94LncgKiAwLjI0LCA5Nik7XG5cbiAgICBjb25zdCBqb2JQcmVzc3VyZSA9IE1hdGgubWF4KDAsIChzdGF0ZS51bmVtcGxveW1lbnQgLSAzLjUpIC8gNS4wKTtcbiAgICBjb25zdCBpbmZQcmVzc3VyZSA9IE1hdGgubWF4KDAsIChzdGF0ZS5pbmZsYXRpb24gLSAxLjApIC8gNS41KTtcblxuICAgIHRoaXMuZHJhd0hhbmdpbmdQYW4oXG4gICAgICBjdHgsXG4gICAgICBsZWZ0WCxcbiAgICAgIGxlZnRZLFxuICAgICAgY2hhaW5MZW4sXG4gICAgICBwYW5XLFxuICAgICAgJ0pPQlMgLyBHUk9XVEgnLFxuICAgICAgYCR7c3RhdGUudW5lbXBsb3ltZW50LnRvRml4ZWQoMSl9JSBVbmVtcC5gLFxuICAgICAgam9iUHJlc3N1cmUsXG4gICAgICBzdGF0ZS51bmVtcGxveW1lbnQgPiA1LjUgPyAnI2RmNGQ0ZCcgOiAnIzU3YjhkNCcsXG4gICAgICBjb21wYWN0LFxuICAgICk7XG5cbiAgICB0aGlzLmRyYXdIYW5naW5nUGFuKFxuICAgICAgY3R4LFxuICAgICAgcmlnaHRYLFxuICAgICAgcmlnaHRZLFxuICAgICAgY2hhaW5MZW4sXG4gICAgICBwYW5XLFxuICAgICAgJ0lORkxBVElPTicsXG4gICAgICBgJHtzdGF0ZS5pbmZsYXRpb24udG9GaXhlZCgxKX0lIFByaWNlc2AsXG4gICAgICBpbmZQcmVzc3VyZSxcbiAgICAgIHN0YXRlLmluZmxhdGlvbiA+PSAzLjUgPyAnI2RmNGQ0ZCcgOiBzdGF0ZS5pbmZsYXRpb24gPiAyLjggPyAnI2UyOTYzMicgOiAnIzJlYTM3NScsXG4gICAgICBjb21wYWN0LFxuICAgICk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGFuZ2luZ1BhbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBhbmNob3JYOiBudW1iZXIsXG4gICAgYW5jaG9yWTogbnVtYmVyLFxuICAgIGNoYWluTGVuOiBudW1iZXIsXG4gICAgcGFuVzogbnVtYmVyLFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgc3VibGFiZWw6IHN0cmluZyxcbiAgICB3ZWlnaHRGYWN0b3I6IG51bWJlcixcbiAgICBhY2NlbnRDb2xvcjogc3RyaW5nLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHBhblkgPSBhbmNob3JZICsgY2hhaW5MZW47XG4gICAgY29uc3QgaGFsZlcgPSBwYW5XICogMC41O1xuXG4gICAgLy8gQnJhc3MgY2hhaW5zXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMxLCAxOTQsIDExMywgMC43OCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oYW5jaG9yWCwgYW5jaG9yWSk7XG4gICAgY3R4LmxpbmVUbyhhbmNob3JYIC0gaGFsZlcgKiAwLjg1LCBwYW5ZKTtcbiAgICBjdHgubW92ZVRvKGFuY2hvclgsIGFuY2hvclkpO1xuICAgIGN0eC5saW5lVG8oYW5jaG9yWCArIGhhbGZXICogMC44NSwgcGFuWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gV2VpZ2h0IGNvaW5zL2Jsb2NrcyByZXN0aW5nIGluIHBhbiBwcm9wb3J0aW9uYWwgdG8gcHJlc3N1cmVcbiAgICBjb25zdCBzdGFja0NvdW50ID0gTWF0aC5tYXgoMSwgTWF0aC5taW4oNSwgTWF0aC5yb3VuZCgxICsgd2VpZ2h0RmFjdG9yICogNCkpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0YWNrQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYncgPSBwYW5XICogKDAuNTggLSBpICogMC4wNSk7XG4gICAgICBjb25zdCBiaCA9IGNvbXBhY3QgPyA1IDogNztcbiAgICAgIGNvbnN0IGJ5ID0gcGFuWSAtIChpICsgMSkgKiAoYmggKyAxLjUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGFjY2VudENvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC44NTtcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYW5jaG9yWCAtIGJ3ICogMC41LCBieSwgYncsIGJoLCAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMsIDI0LCA0MCwgMC42NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQnJhc3MgYm93bFxuICAgIGNvbnN0IHBhbkdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoYW5jaG9yWCAtIGhhbGZXLCBwYW5ZLCBhbmNob3JYICsgaGFsZlcsIHBhblkgKyAxMik7XG4gICAgcGFuR3JhZC5hZGRDb2xvclN0b3AoMCwgJyM5YzcxMjQnKTtcbiAgICBwYW5HcmFkLmFkZENvbG9yU3RvcCgwLjUsICcjZjJkMDdlJyk7XG4gICAgcGFuR3JhZC5hZGRDb2xvclN0b3AoMSwgJyM4YzYyMWMnKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhhbmNob3JYIC0gaGFsZlcsIHBhblkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGFuY2hvclgsIHBhblkgKyAoY29tcGFjdCA/IDE0IDogMTgpLCBhbmNob3JYICsgaGFsZlcsIHBhblkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gcGFuR3JhZDtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjhlMDllJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIExhYmVsIGJlbG93IHBhblxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAgOiAxMX1weCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y2ZjFlNCc7XG4gICAgY3R4LmZpbGxUZXh0KHRpdGxlLCBhbmNob3JYLCBwYW5ZICsgKGNvbXBhY3QgPyAyMiA6IDI4KSk7XG4gICAgY3R4LmZvbnQgPSBgNDAwICR7Y29tcGFjdCA/IDEwIDogMTF9cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFN0eWxlID0gYWNjZW50Q29sb3I7XG4gICAgY3R4LmZpbGxUZXh0KHN1YmxhYmVsLCBhbmNob3JYLCBwYW5ZICsgKGNvbXBhY3QgPyAzMyA6IDQyKSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBZEFzQ2hhcnQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYm94OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9LFxuICAgIHN0YXRlOiBFY29ub215U3RhdGUsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBDaGFydCBiYWNrZHJvcCBwbGF0ZVxuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYm94LngsIGJveC55LCBib3gudywgYm94LmgsIDE0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDE5LCAzMiwgMC43MiknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMTIsIDE2NiwgNzQsIDAuNDIpJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gYm94LmggPCAxODUgfHwgYm94LncgPCAyNTA7XG4gICAgY29uc3QgcGFkTCA9IGNvbXBhY3QgPyAzMiA6IDQ0O1xuICAgIGNvbnN0IHBhZFIgPSAxNDtcbiAgICBjb25zdCBwYWRUID0gY29tcGFjdCA/IDI2IDogMzQ7XG4gICAgY29uc3QgcGFkQiA9IGNvbXBhY3QgPyAyNCA6IDMwO1xuXG4gICAgY29uc3QgcGxvdFggPSBib3gueCArIHBhZEw7XG4gICAgY29uc3QgcGxvdFkgPSBib3gueSArIHBhZFQ7XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCg4MCwgYm94LncgLSBwYWRMIC0gcGFkUik7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCg2MCwgYm94LmggLSBwYWRUIC0gcGFkQik7XG5cbiAgICAvLyBDaGFydCBIZWFkZXJcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAgOiAxM31weCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2U3YzI3MSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoYm94LncgPCAyNTAgPyAnQUQgLyBBUyBDVVJWRVMnIDogJ0FHR1JFR0FURSBERU1BTkQgJiBTVVBQTFknLCBib3gueCArIDEyLCBib3gueSArIChjb21wYWN0ID8gMTYgOiAyMikpO1xuXG4gICAgLy8gU3VidGxlIGdyaWRsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NiwgMjQxLCAyMjgsIDAuMDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGd5ID0gcGxvdFkgKyAocGxvdEggKiBpKSAvIDQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBsb3RYLCBneSk7XG4gICAgICBjdHgubGluZVRvKHBsb3RYICsgcGxvdFcsIGd5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY29uc3QgZ3ggPSBwbG90WCArIChwbG90VyAqIGkpIC8gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZ3gsIHBsb3RZKTtcbiAgICAgIGN0eC5saW5lVG8oZ3gsIHBsb3RZICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEhlbHBlcjogbm9ybWFsaXplZCBlY29ub215IGNvb3JkaW5hdGVzIHggaW4gWy0yLjUuLjIuNV0gKEdEUCBvdXRwdXQpLCB5IGluIFstMi41Li4yLjVdIChQcmljZSBsZXZlbClcbiAgICBjb25zdCB0b1B4ID0gKG54OiBudW1iZXIpID0+IHBsb3RYICsgKChueCArIDIuNikgLyA1LjIpICogcGxvdFc7XG4gICAgY29uc3QgdG9QeSA9IChueTogbnVtYmVyKSA9PiBwbG90WSArIHBsb3RIIC0gKChueSArIDIuNikgLyA1LjIpICogcGxvdEg7XG5cbiAgICAvLyBFbWVyYWxkIFNvZnQtTGFuZGluZyBUYXJnZXQgQm94IGNlbnRlcmVkIGF0ICgwLCAwKVxuICAgIGNvbnN0IHpvbmVMZWZ0ID0gdG9QeCgtMC40OCk7XG4gICAgY29uc3Qgem9uZVJpZ2h0ID0gdG9QeCgwLjQ4KTtcbiAgICBjb25zdCB6b25lVG9wID0gdG9QeSgwLjUyKTtcbiAgICBjb25zdCB6b25lQm90dG9tID0gdG9QeSgtMC40NSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQ2LCAxNjMsIDExNywgMC4xNyknO1xuICAgIGN0eC5maWxsUmVjdCh6b25lTGVmdCwgem9uZVRvcCwgem9uZVJpZ2h0IC0gem9uZUxlZnQsIHpvbmVCb3R0b20gLSB6b25lVG9wKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0NiwgMTYzLCAxMTcsIDAuNiknO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgIGN0eC5zdHJva2VSZWN0KHpvbmVMZWZ0LCB6b25lVG9wLCB6b25lUmlnaHQgLSB6b25lTGVmdCwgem9uZUJvdHRvbSAtIHpvbmVUb3ApO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBBeGVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ2LCAyNDEsIDIyOCwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGxvdFgsIHBsb3RZKTtcbiAgICBjdHgubGluZVRvKHBsb3RYLCBwbG90WSArIHBsb3RIKTtcbiAgICBjdHgubGluZVRvKHBsb3RYICsgcGxvdFcsIHBsb3RZICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEF4aXMgTGFiZWxzXG4gICAgY3R4LmZvbnQgPSBgNDAwICR7Y29tcGFjdCA/IDkgOiAxMH1weCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2M4YzFiMCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnUmVhbCBHRFAgKE91dHB1dCAmIEpvYnMpIFx1MjE5MicsIHBsb3RYICsgcGxvdFcgKiAwLjUsIGJveC55ICsgYm94LmggLSAoY29tcGFjdCA/IDYgOiA5KSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoYm94LnggKyAoY29tcGFjdCA/IDEyIDogMTQpLCBwbG90WSArIHBsb3RIICogMC41KTtcbiAgICBjdHgucm90YXRlKC1NYXRoLlBJIC8gMik7XG4gICAgY3R4LmZpbGxUZXh0KCdQcmljZXMgKEluZmxhdGlvbikgXHUyMTkyJywgMCwgMCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFZlcnRpY2FsIExSQVMgKEZ1bGwgRW1wbG95bWVudCBhdCB4ID0gMClcbiAgICBjb25zdCBscmFzWCA9IHRvUHgoMCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMxLCAxOTQsIDExMywgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obHJhc1gsIHBsb3RZICsgNCk7XG4gICAgY3R4LmxpbmVUbyhscmFzWCwgcGxvdFkgKyBwbG90SCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTdjMjcxJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gOSA6IDEwfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnTFJBUycsIGxyYXNYLCBwbG90WSArIDEyKTtcblxuICAgIC8vIENsaXAgY3VydmVzIHRvIHBsb3QgYXJlYVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yZWN0KHBsb3RYLCBwbG90WSwgcGxvdFcsIHBsb3RIKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gU21vb3RoIFNSQVMgY3VydmU6IHkgPSAwLjcyICogKHggLSBzcmFzU2hpZnQpICsgMC4wOCAqICh4IC0gc3Jhc1NoaWZ0KV4yXG4gICAgY29uc3Qgc3JhcyA9IHRoaXMuc21vb3RoU3JhcztcbiAgICBjb25zdCBzcmFzQ29sb3IgPSBzcmFzIDwgLTAuMyA/ICcjZGY0ZDRkJyA6ICcjZTdjMjcxJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMzI7IGkrKykge1xuICAgICAgY29uc3QgbnggPSAtMi40ICsgKGkgLyAzMikgKiA0Ljg7XG4gICAgICBjb25zdCBkeCA9IG54IC0gc3JhcztcbiAgICAgIGNvbnN0IG55ID0gMC43NSAqIGR4ICsgMC4wNyAqIGR4ICogTWF0aC5hYnMoZHgpO1xuICAgICAgY29uc3QgcHggPSB0b1B4KG54KTtcbiAgICAgIGNvbnN0IHB5ID0gdG9QeShueSk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHNyYXNDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFByb2plY3RlZCBBRCAoZGFzaGVkIHByZXZpZXcgYmFzZWQgb24gY3VycmVudCBzbGlkZXJzISlcbiAgICBjb25zdCBwcm9qQWQgPSBjb21wdXRlUHJvamVjdGVkQUQoc3RhdGUpO1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBNYXRoLmFicyhwcm9qQWQgLSB0aGlzLnNtb290aEFkKSA+IDAuMDUpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDMyOyBpKyspIHtcbiAgICAgICAgY29uc3QgbnggPSAtMi40ICsgKGkgLyAzMikgKiA0Ljg7XG4gICAgICAgIGNvbnN0IG55ID0gLTAuODIgKiAobnggLSBwcm9qQWQpO1xuICAgICAgICBjb25zdCBweCA9IHRvUHgobngpO1xuICAgICAgICBjb25zdCBweSA9IHRvUHkobnkpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgMjMyLCAxOTIsIDAuNzUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA1XSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cblxuICAgIC8vIEN1cnJlbnQgQUQgY3VydmU6IHkgPSAtMC44MiAqICh4IC0gYWRTaGlmdClcbiAgICBjb25zdCBhZCA9IHRoaXMuc21vb3RoQWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDMyOyBpKyspIHtcbiAgICAgIGNvbnN0IG54ID0gLTIuNCArIChpIC8gMzIpICogNC44O1xuICAgICAgY29uc3QgbnkgPSAtMC44MiAqIChueCAtIGFkKTtcbiAgICAgIGNvbnN0IHB4ID0gdG9QeChueCk7XG4gICAgICBjb25zdCBweSA9IHRvUHkobnkpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzU3YjhkNCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBFcXVpbGlicml1bSBpbnRlcnNlY3Rpb246IDAuNzUqKHggLSBzcmFzKSA9IC0wLjgyKih4IC0gYWQpID0+IHggPSAoMC44MiphZCArIDAuNzUqc3JhcykgLyAxLjU3XG4gICAgY29uc3QgZXFYID0gKDAuODIgKiBhZCArIDAuNzUgKiBzcmFzKSAvIDEuNTc7XG4gICAgY29uc3QgZXFZID0gLTAuODIgKiAoZXFYIC0gYWQpO1xuICAgIGNvbnN0IGVweCA9IHRvUHgoZXFYKTtcbiAgICBjb25zdCBlcHkgPSB0b1B5KGVxWSk7XG5cbiAgICAvLyBQdWxzaW5nIGVxdWlsaWJyaXVtIGhhbG9cbiAgICBjb25zdCBwdWxzZSA9IDggKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNCkgKiAyLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZXB4LCBlcHksIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLmluZmxhdGlvbiA+PSAzLjUgPyAncmdiYSgyMjMsIDc3LCA3NywgMC4zKScgOiAncmdiYSg0NiwgMTYzLCAxMTcsIDAuMzIpJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZXB4LCBlcHksIDUuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y2ZjFlNCc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdGF0ZS5pbmZsYXRpb24gPj0gMy41ID8gJyNkZjRkNGQnIDogJyMyZWEzNzUnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEN1cnZlIHRhZ3NcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAgOiAxMX1weCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzU3YjhkNCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ0FEJywgTWF0aC5taW4ocGxvdFggKyBwbG90VyAtIDI0LCB0b1B4KGFkICsgMS4zNSkpLCBNYXRoLm1pbihwbG90WSArIHBsb3RIIC0gOCwgdG9QeSgtMS4xKSkpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IHNyYXNDb2xvcjtcbiAgICBjdHguZmlsbFRleHQoJ1NSQVMnLCBNYXRoLm1pbihwbG90WCArIHBsb3RXIC0gMzYsIHRvUHgoc3JhcyArIDEuMzUpKSwgTWF0aC5tYXgocGxvdFkgKyAxNCwgdG9QeSgxLjA1KSkpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTsgLy8gZW5kIGNsaXBcblxuICAgIC8vIExlZ2VuZCBpbiB0b3AtcmlnaHQgb2YgY2hhcnRcbiAgICBpZiAoIWNvbXBhY3QpIHtcbiAgICAgIGN0eC5mb250ID0gYDQwMCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzhkZjBjNCc7XG4gICAgICBjdHguZmlsbFRleHQoJy0tLSBQcm9qZWN0ZWQgQUQnLCBib3gueCArIGJveC53IC0gMTQsIGJveC55ICsgMjEpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgeDogbnVtYmVyLCB5OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyLCByOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENPTVBST01JU0VfREVBTFMsIEdMT1NTQVJZX0VOVFJJRVMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IGV2YWx1YXRlRmluYWxPdXRjb21lLCBnZXRCYWxhbmNlU3RhdHVzTGFiZWwgfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgRWNvbm9teVN0YXRlLCBTaG9ja0V2ZW50IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvbkFkdmFuY2VRdWFydGVyOiAoKSA9PiB2b2lkO1xuICBvbkxldmVyQ2hhbmdlOiAoa2luZDogJ3RheCcgfCAnc3BlbmRpbmcnIHwgJ3JhdGUnLCB2YWx1ZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNvbXByb21pc2VTZWxlY3Q6IChkZWFsSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblBsYXlBZ2FpbjogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbERvbmU6ICgpID0+IHZvaWQ7XG4gIG9uVHV0b3JpYWxTdGVwQ2hhbmdlOiAoc3RlcDogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQ29ja3BpdFVJIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFVJQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd2FybmluZ0ZyYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dhcm5pbmctZnJhbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFnZVNwYWNlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZS1zcGFjZXInKSBhcyBIVE1MRWxlbWVudDtcblxuICAvLyBUaXRsZVxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVCZXN0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIC8vIFRvcCBIVURcbiAgcHJpdmF0ZSBodWRRdWFydGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1xdWFydGVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FyZEluZmxhdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLWluZmxhdGlvbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhcmRVbmVtcGxveW1lbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC11bmVtcGxveW1lbnQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXJkU2F0aXNmYWN0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtc2F0aXNmYWN0aW9uJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FyZERlYnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1kZWJ0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2YWxJbmZsYXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWluZmxhdGlvbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlbHRhSW5mbGF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlbHRhLWluZmxhdGlvbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhckluZmxhdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItaW5mbGF0aW9uJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2YWxVbmVtcGxveW1lbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXVuZW1wbG95bWVudCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlbHRhVW5lbXBsb3ltZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlbHRhLXVuZW1wbG95bWVudCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhclVuZW1wbG95bWVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItdW5lbXBsb3ltZW50JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2YWxTYXRpc2ZhY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNhdGlzZmFjdGlvbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlbHRhU2F0aXNmYWN0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlbHRhLXNhdGlzZmFjdGlvbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhclNhdGlzZmFjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItc2F0aXNmYWN0aW9uJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2YWxEZWJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1kZWJ0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVsdGFEZWJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlbHRhLWRlYnQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJEZWJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1kZWJ0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtdXRlR2x5cGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1nbHlwaCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWxhYmVsJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgLy8gVGlja2VyXG4gIHByaXZhdGUgdGlja2VyQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGlja2VyLWJhZGdlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGlja2VyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWNrZXItdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIC8vIExldmVyc1xuICBwcml2YXRlIHNsaWRlclRheCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItdGF4JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb3V0VGF4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtdGF4JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyU3BlbmRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXNwZW5kaW5nJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb3V0U3BlbmRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1zcGVuZGluZycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpc2NhbFBpcGVsaW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Zpc2NhbC1waXBlbGluZScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc2xpZGVyUmF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItcmF0ZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG91dFJhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1yYXRlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9uZXRhcnlTdGFuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9uZXRhcnktc3RhbmNlJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5BZHZhbmNlU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hZHZhbmNlLXN1YicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhbGFuY2VTdGF0dXNUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhbGFuY2Utc3RhdHVzLXRleHQnKSBhcyBIVE1MRWxlbWVudDtcblxuICAvLyBGcmVlemVzXG4gIHByaXZhdGUgZnJlZXplRmlzY2FsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZyZWV6ZS1maXNjYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmcmVlemVGaXNjYWxRID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZyZWV6ZS1maXNjYWwtcScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZyZWV6ZU1vbmV0YXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZyZWV6ZS1tb25ldGFyeScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZyZWV6ZU1vbmV0YXJ5USA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcmVlemUtbW9uZXRhcnktcScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIC8vIFR1dG9yaWFsXG4gIHByaXZhdGUgdHV0b3JpYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhY2tkcm9wJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0UG9ydHJhaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXBvcnRyYWl0JykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRTdGVwQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0VGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXAnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXRQcmV2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtcHJldicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gQ29uY2VwdCBXaXphcmQgTW9kYWxcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRQb3J0cmFpdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXBvcnRyYWl0JykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0S2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQta2lja2VyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGVybVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGVybS10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUZXJtRGVmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGVybS1kZWYnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0QWR2aWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYWR2aWNlJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgLy8gQ29tcHJvbWlzZSBNb2RhbFxuICBwcml2YXRlIGNvbXByb21pc2VNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wcm9taXNlLW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVhbExpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVhbC1saXN0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgLy8gR2xvc3NhcnkgTW9kYWxcbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSBhcyBIVE1MRWxlbWVudDtcblxuICAvLyBHYW1lIE92ZXIgTW9kYWxcbiAgcHJpdmF0ZSBnYW1lb3Zlck1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29PdXRjb21lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLW91dGNvbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb0dyYWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWdyYWRlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdvU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zdW1tYXJ5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29TdGF0c0dyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc3RhdHMtZ3JpZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdvU3BhcmtsaW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNwYXJrbGluZScpIGFzIHVua25vd24gYXMgU1ZHU1ZHRWxlbWVudDtcbiAgcHJpdmF0ZSBnb0xlc3NvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tbGVzc29ucycpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaGlnaGxpZ2h0ZWRFbDogRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGN1cnJlbnRTdGF0ZTogRWNvbm9teVN0YXRlIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyR2xvc3NhcnlMaXN0KCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hZHZhbmNlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25BZHZhbmNlUXVhcnRlcigpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25QbGF5QWdhaW4oKSk7XG5cbiAgICAvLyBUYXggc2xpZGVyICYgc3RlcHBlcnNcbiAgICB0aGlzLnNsaWRlclRheC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGV2ZXJDaGFuZ2UoJ3RheCcsIE51bWJlcih0aGlzLnNsaWRlclRheC52YWx1ZSkpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGF4LWRvd24nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkxldmVyQ2hhbmdlKCd0YXgnLCBNYXRoLm1heCgxNSwgTnVtYmVyKHRoaXMuc2xpZGVyVGF4LnZhbHVlKSAtIDEpKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRheC11cCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGV2ZXJDaGFuZ2UoJ3RheCcsIE1hdGgubWluKDQ1LCBOdW1iZXIodGhpcy5zbGlkZXJUYXgudmFsdWUpICsgMSkpO1xuICAgIH0pO1xuXG4gICAgLy8gSW5mcmFzdHJ1Y3R1cmUgc3BlbmRpbmcgc2xpZGVyICYgc3RlcHBlcnNcbiAgICB0aGlzLnNsaWRlclNwZW5kaW5nLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25MZXZlckNoYW5nZSgnc3BlbmRpbmcnLCBOdW1iZXIodGhpcy5zbGlkZXJTcGVuZGluZy52YWx1ZSkpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlbmQtZG93bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGV2ZXJDaGFuZ2UoJ3NwZW5kaW5nJywgTWF0aC5tYXgoMTAwLCBOdW1iZXIodGhpcy5zbGlkZXJTcGVuZGluZy52YWx1ZSkgLSAxMCkpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlbmQtdXAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkxldmVyQ2hhbmdlKCdzcGVuZGluZycsIE1hdGgubWluKDQwMCwgTnVtYmVyKHRoaXMuc2xpZGVyU3BlbmRpbmcudmFsdWUpICsgMTApKTtcbiAgICB9KTtcblxuICAgIC8vIEludGVyZXN0IHJhdGUgc2xpZGVyICYgc3RlcHBlcnNcbiAgICB0aGlzLnNsaWRlclJhdGUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkxldmVyQ2hhbmdlKCdyYXRlJywgTnVtYmVyKHRoaXMuc2xpZGVyUmF0ZS52YWx1ZSkpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmF0ZS1kb3duJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAuNSwgTWF0aC5yb3VuZCgoTnVtYmVyKHRoaXMuc2xpZGVyUmF0ZS52YWx1ZSkgLSAwLjUpICogNCkgLyA0KTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGV2ZXJDaGFuZ2UoJ3JhdGUnLCBuZXh0KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJhdGUtdXAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gTWF0aC5taW4oMTAuMCwgTWF0aC5yb3VuZCgoTnVtYmVyKHRoaXMuc2xpZGVyUmF0ZS52YWx1ZSkgKyAwLjUpICogNCkgLyA0KTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGV2ZXJDaGFuZ2UoJ3JhdGUnLCBuZXh0KTtcbiAgICB9KTtcblxuICAgIC8vIEdsb3NzYXJ5IHRyaWdnZXJzXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3Blbkdsb3NzYXJ5KCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtZ2xvc3NhcnldJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB0ZXJtSWQgPSBlbC5nZXRBdHRyaWJ1dGUoJ2RhdGEtZ2xvc3NhcnknKSA/PyB1bmRlZmluZWQ7XG4gICAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KHRlcm1JZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFR1dG9yaWFsIG5hdmlnYXRpb25cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbGVhckhpZ2hsaWdodCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25UdXRvcmlhbERvbmUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blR1dFByZXYuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuY3VycmVudFN0YXRlKSByZXR1cm47XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblR1dG9yaWFsU3RlcENoYW5nZShNYXRoLm1heCgwLCB0aGlzLmN1cnJlbnRTdGF0ZS50dXRvcmlhbFN0ZXAgLSAxKSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5UdXROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmN1cnJlbnRTdGF0ZSkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuY3VycmVudFN0YXRlLnR1dG9yaWFsU3RlcCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMuY2xlYXJIaWdobGlnaHQoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25UdXRvcmlhbERvbmUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVHV0b3JpYWxTdGVwQ2hhbmdlKHRoaXMuY3VycmVudFN0YXRlLnR1dG9yaWFsU3RlcCArIDEpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ29uY2VwdCBNb2RhbCBjbG9zZVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gQ29tcHJvbWlzZSBNb2RhbCBvcGVuIC8gY2xvc2VcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbXByb21pc2UtZmlzY2FsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuQ29tcHJvbWlzZU1vZGFsKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29tcHJvbWlzZS1tb25ldGFyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3BlbkNvbXByb21pc2VNb2RhbCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbXByb21pc2UtY2FuY2VsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb21wcm9taXNlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5jb21wcm9taXNlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSAmJiB0aGlzLmN1cnJlbnRTdGF0ZT8uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29uc3QgYW55TW9kYWxPcGVuID1cbiAgICAgICAgICAhdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgICAgICF0aGlzLmNvbXByb21pc2VNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAgICAgIXRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAgICAgIXRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gICAgICAgIGlmICghYW55TW9kYWxPcGVuICYmIGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQ/LnRhZ05hbWUgIT09ICdCVVRUT04nKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQWR2YW5jZVF1YXJ0ZXIoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZ2V0U3RhZ2VSZWN0KCk6IHsgdG9wOiBudW1iZXI7IGJvdHRvbTogbnVtYmVyOyBsZWZ0OiBudW1iZXI7IHJpZ2h0OiBudW1iZXIgfSB7XG4gICAgaWYgKHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgcmV0dXJuIHsgdG9wOiA0MCwgYm90dG9tOiB3aW5kb3cuaW5uZXJIZWlnaHQgLSA0MCwgbGVmdDogMjAsIHJpZ2h0OiB3aW5kb3cuaW5uZXJXaWR0aCAtIDIwIH07XG4gICAgfVxuICAgIGNvbnN0IHIgPSB0aGlzLnN0YWdlU3BhY2VyLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyLmhlaWdodCA8IDYwKSB7XG4gICAgICByZXR1cm4geyB0b3A6IDkwLCBib3R0b206IHdpbmRvdy5pbm5lckhlaWdodCAtIDE2MCwgbGVmdDogMTYsIHJpZ2h0OiB3aW5kb3cuaW5uZXJXaWR0aCAtIDE2IH07XG4gICAgfVxuICAgIHJldHVybiB7IHRvcDogci50b3AsIGJvdHRvbTogci5ib3R0b20sIGxlZnQ6IHIubGVmdCwgcmlnaHQ6IHIucmlnaHQgfTtcbiAgfVxuXG4gIHVwZGF0ZU11dGVCdXR0b24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVHbHlwaC50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1MjcxNScgOiAnXHUyNjZBJztcbiAgICB0aGlzLm11dGVMYWJlbC50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdBdWRpbyc7XG4gIH1cblxuICBzeW5jKHN0YXRlOiBFY29ub215U3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTdGF0ZSA9IHN0YXRlO1xuXG4gICAgLy8gU2NyZWVuIHZpc2liaWxpdHlcbiAgICBjb25zdCBpc1RpdGxlID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzT3ZlciA9IHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuZ2FtZW92ZXJNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNPdmVyKTtcblxuICAgIGlmIChpc1RpdGxlKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFNjb3JlLnRleHRDb250ZW50ID0gc3RhdGUuYmVzdFNjb3JlID4gMCA/IGBCZXN0IFN0ZXdhcmRzaGlwIFNjb3JlOiAke3N0YXRlLmJlc3RTY29yZX0gLyAxMDBgIDogJyc7XG4gICAgICB0aGlzLndhcm5pbmdGcmFtZS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jbGVhckhpZ2hsaWdodCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFB1bHNpbmcgd2FybmluZyBib3JkZXIgd2hlbiBJbmZsYXRpb24gPj0gMy41JSBvciBhY3RpdmUgZnJlZXplXG4gICAgY29uc3QgaW5mbGF0aW9uQWxlcnQgPSBzdGF0ZS5pbmZsYXRpb24gPj0gMy41O1xuICAgIHRoaXMud2FybmluZ0ZyYW1lLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlzUGxheWluZyAmJiBpbmZsYXRpb25BbGVydCk7XG4gICAgdGhpcy5jYXJkSW5mbGF0aW9uLmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0LXB1bHNlJywgaW5mbGF0aW9uQWxlcnQpO1xuXG4gICAgLy8gUXVhcnRlciBpbmRpY2F0b3JcbiAgICB0aGlzLmh1ZFF1YXJ0ZXIudGV4dENvbnRlbnQgPSBgUSR7c3RhdGUucXVhcnRlcn0gLyAke3N0YXRlLm1heFF1YXJ0ZXJzfWA7XG4gICAgdGhpcy5idG5BZHZhbmNlU3ViLnRleHRDb250ZW50ID1cbiAgICAgIHN0YXRlLnF1YXJ0ZXIgPCBzdGF0ZS5tYXhRdWFydGVycyA/IGBTaW11bGF0ZSBRJHtzdGF0ZS5xdWFydGVyfSBcdTIxOTIgUSR7c3RhdGUucXVhcnRlciArIDF9YCA6ICdGaW5hbCBSZXZpZXcnO1xuXG4gICAgLy8gTWV0cmljIDE6IEluZmxhdGlvblxuICAgIHRoaXMudmFsSW5mbGF0aW9uLnRleHRDb250ZW50ID0gYCR7c3RhdGUuaW5mbGF0aW9uLnRvRml4ZWQoMSl9JWA7XG4gICAgY29uc3QgaW5mRGlmZiA9IHN0YXRlLmluZmxhdGlvbiAtIHN0YXRlLnByZXZJbmZsYXRpb247XG4gICAgdGhpcy5kZWx0YUluZmxhdGlvbi50ZXh0Q29udGVudCA9IHN0YXRlLnF1YXJ0ZXIgPT09IDEgPyAnU1BJS0UnIDogYCR7aW5mRGlmZiA+PSAwID8gJysnIDogJyd9JHtpbmZEaWZmLnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5kZWx0YUluZmxhdGlvbi5jbGFzc05hbWUgPSBgbWV0cmljLWRlbHRhICR7c3RhdGUuaW5mbGF0aW9uID49IDMuNSA/ICdiYWQnIDogc3RhdGUuaW5mbGF0aW9uIDw9IDIuOCAmJiBzdGF0ZS5pbmZsYXRpb24gPj0gMS4zID8gJ2dvb2QnIDogJ3dhcm4nfWA7XG4gICAgdGhpcy5iYXJJbmZsYXRpb24uc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIE1hdGgubWF4KDQsIChzdGF0ZS5pbmZsYXRpb24gLyA4KSAqIDEwMCkpfSVgO1xuICAgIHRoaXMuYmFySW5mbGF0aW9uLnN0eWxlLmJhY2tncm91bmRDb2xvciA9IHN0YXRlLmluZmxhdGlvbiA+PSAzLjUgPyAnI2RmNGQ0ZCcgOiBzdGF0ZS5pbmZsYXRpb24gPD0gMi44ICYmIHN0YXRlLmluZmxhdGlvbiA+PSAxLjMgPyAnIzJlYTM3NScgOiAnI2UyOTYzMic7XG5cbiAgICAvLyBNZXRyaWMgMjogVW5lbXBsb3ltZW50XG4gICAgdGhpcy52YWxVbmVtcGxveW1lbnQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS51bmVtcGxveW1lbnQudG9GaXhlZCgxKX0lYDtcbiAgICBjb25zdCB1bkRpZmYgPSBzdGF0ZS51bmVtcGxveW1lbnQgLSBzdGF0ZS5wcmV2VW5lbXBsb3ltZW50O1xuICAgIHRoaXMuZGVsdGFVbmVtcGxveW1lbnQudGV4dENvbnRlbnQgPSBgJHt1bkRpZmYgPj0gMCA/ICcrJyA6ICcnfSR7dW5EaWZmLnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5kZWx0YVVuZW1wbG95bWVudC5jbGFzc05hbWUgPSBgbWV0cmljLWRlbHRhICR7c3RhdGUudW5lbXBsb3ltZW50ID4gNS44ID8gJ2JhZCcgOiBzdGF0ZS51bmVtcGxveW1lbnQgPD0gNS4yICYmIHN0YXRlLnVuZW1wbG95bWVudCA+PSAzLjUgPyAnZ29vZCcgOiAnd2Fybid9YDtcbiAgICB0aGlzLmJhclVuZW1wbG95bWVudC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgTWF0aC5tYXgoNiwgKHN0YXRlLnVuZW1wbG95bWVudCAvIDEwKSAqIDEwMCkpfSVgO1xuICAgIHRoaXMuYmFyVW5lbXBsb3ltZW50LnN0eWxlLmJhY2tncm91bmRDb2xvciA9IHN0YXRlLnVuZW1wbG95bWVudCA+IDUuOCA/ICcjZGY0ZDRkJyA6IHN0YXRlLnVuZW1wbG95bWVudCA8PSA1LjIgPyAnIzU3YjhkNCcgOiAnI2UyOTYzMic7XG4gICAgdGhpcy5jYXJkVW5lbXBsb3ltZW50LmNsYXNzTGlzdC50b2dnbGUoJ3N0YXR1cy1nb29kJywgc3RhdGUudW5lbXBsb3ltZW50ID49IDMuNSAmJiBzdGF0ZS51bmVtcGxveW1lbnQgPD0gNS4yKTtcbiAgICB0aGlzLmNhcmRVbmVtcGxveW1lbnQuY2xhc3NMaXN0LnRvZ2dsZSgnc3RhdHVzLXdhcm4nLCBzdGF0ZS51bmVtcGxveW1lbnQgPiA1LjUpO1xuXG4gICAgLy8gTWV0cmljIDM6IFB1YmxpYyBTYXRpc2ZhY3Rpb25cbiAgICB0aGlzLnZhbFNhdGlzZmFjdGlvbi50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNhdGlzZmFjdGlvbn0lYDtcbiAgICBjb25zdCBzYXREaWZmID0gc3RhdGUuc2F0aXNmYWN0aW9uIC0gc3RhdGUucHJldlNhdGlzZmFjdGlvbjtcbiAgICB0aGlzLmRlbHRhU2F0aXNmYWN0aW9uLnRleHRDb250ZW50ID0gYCR7c2F0RGlmZiA+PSAwID8gJysnIDogJyd9JHtzYXREaWZmfSVgO1xuICAgIHRoaXMuZGVsdGFTYXRpc2ZhY3Rpb24uY2xhc3NOYW1lID0gYG1ldHJpYy1kZWx0YSAke3N0YXRlLnNhdGlzZmFjdGlvbiA8IDQ4ID8gJ2JhZCcgOiBzdGF0ZS5zYXRpc2ZhY3Rpb24gPj0gNjUgPyAnZ29vZCcgOiAnd2Fybid9YDtcbiAgICB0aGlzLmJhclNhdGlzZmFjdGlvbi5zdHlsZS53aWR0aCA9IGAke3N0YXRlLnNhdGlzZmFjdGlvbn0lYDtcbiAgICB0aGlzLmJhclNhdGlzZmFjdGlvbi5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSBzdGF0ZS5zYXRpc2ZhY3Rpb24gPCA0OCA/ICcjZGY0ZDRkJyA6IHN0YXRlLnNhdGlzZmFjdGlvbiA+PSA2NSA/ICcjMmVhMzc1JyA6ICcjZTI5NjMyJztcbiAgICB0aGlzLmNhcmRTYXRpc2ZhY3Rpb24uY2xhc3NMaXN0LnRvZ2dsZSgnYWxlcnQtcHVsc2UnLCBzdGF0ZS5zYXRpc2ZhY3Rpb24gPCA0Nik7XG5cbiAgICAvLyBNZXRyaWMgNDogTmF0aW9uYWwgRGVidFxuICAgIHRoaXMudmFsRGVidC50ZXh0Q29udGVudCA9IGAke3N0YXRlLmRlYnRHZHAudG9GaXhlZCgxKX0lYDtcbiAgICBjb25zdCBkZWJ0RGlmZiA9IHN0YXRlLmRlYnRHZHAgLSBzdGF0ZS5wcmV2RGVidEdkcDtcbiAgICB0aGlzLmRlbHRhRGVidC50ZXh0Q29udGVudCA9IGAke2RlYnREaWZmID49IDAgPyAnKycgOiAnJ30ke2RlYnREaWZmLnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5kZWx0YURlYnQuY2xhc3NOYW1lID0gYG1ldHJpYy1kZWx0YSAke3N0YXRlLmRlYnRHZHAgPiA4NSA/ICdiYWQnIDogc3RhdGUuZGVidEdkcCA8PSA3MiA/ICdnb29kJyA6ICd3YXJuJ31gO1xuICAgIHRoaXMuYmFyRGVidC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgTWF0aC5tYXgoMTAsIChzdGF0ZS5kZWJ0R2RwIC8gMTIwKSAqIDEwMCkpfSVgO1xuICAgIHRoaXMuYmFyRGVidC5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSBzdGF0ZS5kZWJ0R2RwID4gODUgPyAnI2RmNGQ0ZCcgOiAnI2Q0YTY0YSc7XG5cbiAgICAvLyBUaWNrZXJcbiAgICB0aGlzLnRpY2tlckJhZGdlLnRleHRDb250ZW50ID0gc3RhdGUuYWN0aXZlVGlja2VyQmFkZ2U7XG4gICAgdGhpcy50aWNrZXJCYWRnZS5jbGFzc05hbWUgPSBgdGlja2VyLWJhZGdlICR7c3RhdGUuYWN0aXZlVGlja2VyU2V2ZXJpdHl9YDtcbiAgICB0aGlzLnRpY2tlclRleHQudGV4dENvbnRlbnQgPSBzdGF0ZS5hY3RpdmVUaWNrZXJUZXh0O1xuXG4gICAgLy8gUG9saWN5IExldmVyc1xuICAgIHRoaXMuc2xpZGVyVGF4LnZhbHVlID0gU3RyaW5nKHN0YXRlLnRheFJhdGUpO1xuICAgIHRoaXMucmVhZG91dFRheC50ZXh0Q29udGVudCA9IGAke3N0YXRlLnRheFJhdGV9JWA7XG5cbiAgICB0aGlzLnNsaWRlclNwZW5kaW5nLnZhbHVlID0gU3RyaW5nKHN0YXRlLmluZnJhU3BlbmRpbmcpO1xuICAgIHRoaXMucmVhZG91dFNwZW5kaW5nLnRleHRDb250ZW50ID0gYCQke3N0YXRlLmluZnJhU3BlbmRpbmd9QmA7XG5cbiAgICBjb25zdCBsYWdWYWwgPSBzdGF0ZS5wZW5kaW5nRmlzY2FsSW1wdWxzZTtcbiAgICB0aGlzLmZpc2NhbFBpcGVsaW5lLnRleHRDb250ZW50ID1cbiAgICAgIE1hdGguYWJzKGxhZ1ZhbCkgPCAwLjA0XG4gICAgICAgID8gJ0xhZyBRdWV1ZTogTmV1dHJhbCdcbiAgICAgICAgOiBsYWdWYWwgPiAwXG4gICAgICAgICAgPyBgTGFnIFF1ZXVlOiArU3RpbXVsdXNgXG4gICAgICAgICAgOiBgTGFnIFF1ZXVlOiBcdTIyMTJDb29saW5nYDtcblxuICAgIHRoaXMuc2xpZGVyUmF0ZS52YWx1ZSA9IFN0cmluZyhzdGF0ZS5pbnRlcmVzdFJhdGUpO1xuICAgIHRoaXMucmVhZG91dFJhdGUudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5pbnRlcmVzdFJhdGUudG9GaXhlZCgyKX0lYDtcbiAgICB0aGlzLm1vbmV0YXJ5U3RhbmNlLnRleHRDb250ZW50ID1cbiAgICAgIHN0YXRlLmludGVyZXN0UmF0ZSA+IDMuNzVcbiAgICAgICAgPyAnVGlnaHRlbmluZyAoQ29vbGluZyknXG4gICAgICAgIDogc3RhdGUuaW50ZXJlc3RSYXRlIDwgMi41XG4gICAgICAgICAgPyAnU3RpbXVsYXRpbmcgKEVhc3kpJ1xuICAgICAgICAgIDogJ05ldXRyYWwgU3RhbmNlJztcblxuICAgIC8vIEJhbGFuY2UgU3RhdHVzIFBpbGxcbiAgICBjb25zdCBzdGF0dXMgPSBnZXRCYWxhbmNlU3RhdHVzTGFiZWwoc3RhdGUpO1xuICAgIHRoaXMuYmFsYW5jZVN0YXR1c1RleHQudGV4dENvbnRlbnQgPSBzdGF0dXMubGFiZWw7XG4gICAgdGhpcy5iYWxhbmNlU3RhdHVzVGV4dC5zdHlsZS5jb2xvciA9XG4gICAgICBzdGF0dXMudG9uZSA9PT0gJ2dvb2QnID8gJyM4ZGYwYzQnIDogc3RhdHVzLnRvbmUgPT09ICdiYWQnID8gJyNmZjljOWMnIDogJyNmZmQzOGMnO1xuXG4gICAgLy8gQ2FiaW5ldCBTaHVmZmxlIEZyZWV6ZXNcbiAgICB0aGlzLmZyZWV6ZUZpc2NhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5mcm96ZW5MZXZlciAhPT0gJ2Zpc2NhbCcpO1xuICAgIHRoaXMuZnJlZXplRmlzY2FsUS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5mcmVlemVRdWFydGVyc0xlZnQpO1xuICAgIHRoaXMuZnJlZXplTW9uZXRhcnkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuZnJvemVuTGV2ZXIgIT09ICdtb25ldGFyeScpO1xuICAgIHRoaXMuZnJlZXplTW9uZXRhcnlRLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLmZyZWV6ZVF1YXJ0ZXJzTGVmdCk7XG5cbiAgICAvLyBUdXRvcmlhbCBDYXJkXG4gICAgdGhpcy5zeW5jVHV0b3JpYWwoc3RhdGUpO1xuXG4gICAgLy8gRmluYWwgRXZhbHVhdGlvbiBNb2RhbFxuICAgIGlmIChpc092ZXIpIHtcbiAgICAgIHRoaXMucmVuZGVyR2FtZU92ZXIoc3RhdGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1R1dG9yaWFsKHN0YXRlOiBFY29ub215U3RhdGUpOiB2b2lkIHtcbiAgICBpZiAoIXN0YXRlLnR1dG9yaWFsQWN0aXZlIHx8IHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2xlYXJIaWdobGlnaHQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICBpZiAoIXN0ZXApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jbGVhckhpZ2hsaWdodCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0UG9ydHJhaXQuc3JjID1cbiAgICAgIHN0ZXAuYWR2aXNvciA9PT0gJ2NlbnRyYWxfYmFuaydcbiAgICAgICAgPyAnYXNzZXRzL3Nwcml0ZXMvYWR2aXNvcl9jZW50cmFsX2JhbmsucG5nJ1xuICAgICAgICA6ICdhc3NldHMvc3ByaXRlcy9hZHZpc29yX3RyZWFzdXJ5LnBuZyc7XG4gICAgdGhpcy50dXRQb3J0cmFpdC5jbGFzc0xpc3QudG9nZ2xlKCdpcy10cmVhc3VyeScsIHN0ZXAuYWR2aXNvciA9PT0gJ3RyZWFzdXJ5Jyk7XG4gICAgdGhpcy50dXRTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBgVFVUT1JJQUwgJHtzdGF0ZS50dXRvcmlhbFN0ZXAgKyAxfSAvICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMudHV0VGlwLnRleHRDb250ZW50ID0gc3RlcC50aXA7XG5cbiAgICB0aGlzLmJ0blR1dFByZXYuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUudHV0b3JpYWxTdGVwID09PSAwKTtcbiAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPVxuICAgICAgc3RhdGUudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnU3RhcnQgU3RlZXJpbmchJyA6ICdOZXh0IFN0ZXAnO1xuXG4gICAgdGhpcy5jbGVhckhpZ2hsaWdodCgpO1xuICAgIGlmIChzdGVwLmhpZ2hsaWdodFNlbGVjdG9yKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKHN0ZXAuaGlnaGxpZ2h0U2VsZWN0b3IpO1xuICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICB0YXJnZXQuY2xhc3NMaXN0LmFkZCgndHV0LWhpZ2hsaWdodCcpO1xuICAgICAgICB0aGlzLmhpZ2hsaWdodGVkRWwgPSB0YXJnZXQ7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckhpZ2hsaWdodCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5oaWdobGlnaHRlZEVsKSB7XG4gICAgICB0aGlzLmhpZ2hsaWdodGVkRWwuY2xhc3NMaXN0LnJlbW92ZSgndHV0LWhpZ2hsaWdodCcpO1xuICAgICAgdGhpcy5oaWdobGlnaHRlZEVsID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBzaG93U2hvY2tDb25jZXB0KHNob2NrOiBTaG9ja0V2ZW50KTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0UG9ydHJhaXQuc3JjID1cbiAgICAgIHNob2NrLmFkdmlzb3IgPT09ICdjZW50cmFsX2JhbmsnXG4gICAgICAgID8gJ2Fzc2V0cy9zcHJpdGVzL2Fkdmlzb3JfY2VudHJhbF9iYW5rLnBuZydcbiAgICAgICAgOiAnYXNzZXRzL3Nwcml0ZXMvYWR2aXNvcl90cmVhc3VyeS5wbmcnO1xuICAgIHRoaXMuY29uY2VwdFBvcnRyYWl0LmNsYXNzTGlzdC50b2dnbGUoJ2lzLXRyZWFzdXJ5Jywgc2hvY2suYWR2aXNvciA9PT0gJ3RyZWFzdXJ5Jyk7XG4gICAgdGhpcy5jb25jZXB0S2lja2VyLnRleHRDb250ZW50ID0gYEVDT05PTUlDIEJSSUVGSU5HIFx1MjAyMiBRVUFSVEVSICR7c2hvY2sucXVhcnRlcn1gO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gc2hvY2sudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IHNob2NrLmJyaWVmaW5nO1xuICAgIHRoaXMuY29uY2VwdFRlcm1UaXRsZS50ZXh0Q29udGVudCA9IGBLZXkgQ29uY2VwdDogJHtzaG9jay50ZXJtVGl0bGV9YDtcbiAgICB0aGlzLmNvbmNlcHRUZXJtRGVmLnRleHRDb250ZW50ID0gc2hvY2sudGVybURlZjtcbiAgICB0aGlzLmNvbmNlcHRBZHZpY2UudGV4dENvbnRlbnQgPSBgQWR2aXNvciBUaXA6ICR7c2hvY2suYWR2aWNlfWA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93U2h1ZmZsZUNvbmNlcHQodGFyZ2V0OiAnZmlzY2FsJyB8ICdtb25ldGFyeScpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRQb3J0cmFpdC5zcmMgPVxuICAgICAgdGFyZ2V0ID09PSAnbW9uZXRhcnknXG4gICAgICAgID8gJ2Fzc2V0cy9zcHJpdGVzL2Fkdmlzb3JfY2VudHJhbF9iYW5rLnBuZydcbiAgICAgICAgOiAnYXNzZXRzL3Nwcml0ZXMvYWR2aXNvcl90cmVhc3VyeS5wbmcnO1xuICAgIHRoaXMuY29uY2VwdFBvcnRyYWl0LmNsYXNzTGlzdC50b2dnbGUoJ2lzLXRyZWFzdXJ5JywgdGFyZ2V0ID09PSAnZmlzY2FsJyk7XG4gICAgdGhpcy5jb25jZXB0S2lja2VyLnRleHRDb250ZW50ID0gJ0NBQklORVQgU0hVRkZMRSBBTEVSVCc7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgdGFyZ2V0ID09PSAnZmlzY2FsJyA/ICdQYXJsaWFtZW50IEJ1ZGdldCBEZWFkbG9jayEnIDogJ0NlbnRyYWwgQmFuayBCb2FyZCBSZXZpZXchJztcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID1cbiAgICAgICdMb3cgcHVibGljIHNhdGlzZmFjdGlvbiBvciBwcm9sb25nZWQgaGlnaCBpbmZsYXRpb24gaGFzIHNoYWtlbiBjb25maWRlbmNlIGluIGxlYWRlcnNoaXAhIE9uZSBvZiB5b3VyIHBvbGljeSBsZXZlcnMgaXMgdGVtcG9yYXJpbHkgZnJvemVuIGZvciAyIHF1YXJ0ZXJzLic7XG4gICAgdGhpcy5jb25jZXB0VGVybVRpdGxlLnRleHRDb250ZW50ID0gJ0tleSBDb25jZXB0OiBQb2xpY3kgSW5kZXBlbmRlbmNlICYgQ29tcHJvbWlzZSc7XG4gICAgdGhpcy5jb25jZXB0VGVybURlZi50ZXh0Q29udGVudCA9XG4gICAgICAnSW4gcmVhbCBsaWZlLCB3aGVuIGVjb25vbWljIHBhaW4gZHJhZ3Mgb24sIGxhd21ha2VycyBhbmQgY2VudHJhbCBiYW5rZXJzIGZhY2UgaW50ZW5zZSBwb2xpdGljYWwgcHJlc3N1cmUuIFlvdSBjYW4gZWl0aGVyIG1hbmFnZSB3aXRoIHlvdXIgcmVtYWluaW5nIGxldmVyIGZvciAyIHF1YXJ0ZXJzLCBvciBjbGljayBcIk5lZ290aWF0ZSBDb21wcm9taXNlXCIgdG8gc3RyaWtlIGEgYmlwYXJ0aXNhbiBkZWFsIHdpdGggYSBjbGVhciB0cmFkZS1vZmYuJztcbiAgICB0aGlzLmNvbmNlcHRBZHZpY2UudGV4dENvbnRlbnQgPVxuICAgICAgJ0Fkdmlzb3IgVGlwOiBDbGljayBcIk5lZ290aWF0ZSBDb21wcm9taXNlXCIgb24gdGhlIGxvY2tlZCBwYW5lbCBpZiB5b3UgbmVlZCB0aGF0IGxldmVyIGltbWVkaWF0ZWx5ISc7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db21wcm9taXNlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5kZWFsTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGRlYWwgb2YgQ09NUFJPTUlTRV9ERUFMUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdkZWFsLWJ0bic7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGVhbC1uYW1lXCI+JHtkZWFsLnRpdGxlfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGVhbC1kZXNjXCI+JHtkZWFsLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGVhbC10cmFkZW9mZlwiPiR7ZGVhbC50cmFkZW9mZkxhYmVsfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jb21wcm9taXNlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ29tcHJvbWlzZVNlbGVjdChkZWFsLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kZWFsTGlzdC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgICB0aGlzLmNvbXByb21pc2VNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2xvc3NhcnlMaXN0KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgR0xPU1NBUllfRU5UUklFUykge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgZGl2LmRhdGFzZXQudGVybUlkID0gZW50cnkuaWQ7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7ZW50cnkudGVybX08L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2VudHJ5LmRlZmluaXRpb259PC9wPlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWV4YW1wbGVcIj5SZWFsLXdvcmxkIGV4YW1wbGU6ICR7ZW50cnkuZXhhbXBsZX08L3A+XG4gICAgICBgO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gIH1cblxuICBvcGVuR2xvc3NhcnkoZm9jdXNUZXJtSWQ/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgbGV0IGZvY3VzZWRFbDogSFRNTEVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5xdWVyeVNlbGVjdG9yQWxsKCcuZ2xvc3NhcnktaXRlbScpLmZvckVhY2goKG5vZGUpID0+IHtcbiAgICAgIGNvbnN0IGVsID0gbm9kZSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGNvbnN0IG1hdGNoID0gZm9jdXNUZXJtSWQgJiYgZWwuZGF0YXNldC50ZXJtSWQgPT09IGZvY3VzVGVybUlkO1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnZm9jdXNlZCcsIEJvb2xlYW4obWF0Y2gpKTtcbiAgICAgIGlmIChtYXRjaCkgZm9jdXNlZEVsID0gZWw7XG4gICAgfSk7XG4gICAgaWYgKGZvY3VzZWRFbCkge1xuICAgICAgKGZvY3VzZWRFbCBhcyBIVE1MRWxlbWVudCkuc2Nyb2xsSW50b1ZpZXcoeyBiZWhhdmlvcjogJ3Ntb290aCcsIGJsb2NrOiAnY2VudGVyJyB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdhbWVPdmVyKHN0YXRlOiBFY29ub215U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVGaW5hbE91dGNvbWUoc3RhdGUpO1xuICAgIHRoaXMuZ29PdXRjb21lLnRleHRDb250ZW50ID0gZXZhbFJlcy5vdXRjb21lVGl0bGU7XG4gICAgdGhpcy5nb0dyYWRlLnRleHRDb250ZW50ID0gZXZhbFJlcy5ncmFkZTtcbiAgICB0aGlzLmdvU2NvcmUudGV4dENvbnRlbnQgPSBgJHtldmFsUmVzLnNjb3JlfSAvIDEwMGA7XG4gICAgdGhpcy5nb1N1bW1hcnkudGV4dENvbnRlbnQgPSBldmFsUmVzLnN1bW1hcnk7XG4gICAgdGhpcy5nb0xlc3NvbnMudGV4dENvbnRlbnQgPSBldmFsUmVzLmNvb3JkaW5hdGlvbkxlc3NvbjtcblxuICAgIHRoaXMuZ29TdGF0c0dyaWQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImdvLXN0YXRcIj48c3BhbiBjbGFzcz1cImdvLXN0YXQtbGJsXCI+RmluYWwgSW5mbGF0aW9uPC9zcGFuPjxzcGFuIGNsYXNzPVwiZ28tc3RhdC12YWxcIj4ke3N0YXRlLmluZmxhdGlvbi50b0ZpeGVkKDEpfSU8L3NwYW4+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ28tc3RhdFwiPjxzcGFuIGNsYXNzPVwiZ28tc3RhdC1sYmxcIj5GaW5hbCBVbmVtcC48L3NwYW4+PHNwYW4gY2xhc3M9XCJnby1zdGF0LXZhbFwiPiR7c3RhdGUudW5lbXBsb3ltZW50LnRvRml4ZWQoMSl9JTwvc3Bhbj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJnby1zdGF0XCI+PHNwYW4gY2xhc3M9XCJnby1zdGF0LWxibFwiPlNhdGlzZmFjdGlvbjwvc3Bhbj48c3BhbiBjbGFzcz1cImdvLXN0YXQtdmFsXCI+JHtzdGF0ZS5zYXRpc2ZhY3Rpb259JTwvc3Bhbj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJnby1zdGF0XCI+PHNwYW4gY2xhc3M9XCJnby1zdGF0LWxibFwiPk5hdGlvbmFsIERlYnQ8L3NwYW4+PHNwYW4gY2xhc3M9XCJnby1zdGF0LXZhbFwiPiR7c3RhdGUuZGVidEdkcC50b0ZpeGVkKDEpfSU8L3NwYW4+PC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMucmVuZGVyU3BhcmtsaW5lKHN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3BhcmtsaW5lKHN0YXRlOiBFY29ub215U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gNTYwO1xuICAgIGNvbnN0IGggPSAxMjA7XG4gICAgY29uc3QgcGFkWCA9IDI0O1xuICAgIGNvbnN0IHBhZFkgPSAxNDtcbiAgICBjb25zdCBtYXhWYWwgPSAxMDtcbiAgICBjb25zdCBuID0gTWF0aC5tYXgoMiwgc3RhdGUuaGlzdG9yeS5sZW5ndGgpO1xuXG4gICAgY29uc3QgeE9mID0gKGlkeDogbnVtYmVyKSA9PiBwYWRYICsgKGlkeCAvIChuIC0gMSkpICogKHcgLSBwYWRYICogMik7XG4gICAgY29uc3QgeU9mID0gKHZhbDogbnVtYmVyKSA9PiBoIC0gcGFkWSAtIChNYXRoLm1pbihtYXhWYWwsIE1hdGgubWF4KDAsIHZhbCkpIC8gbWF4VmFsKSAqIChoIC0gcGFkWSAqIDIpO1xuXG4gICAgY29uc3QgaW5mUHRzID0gc3RhdGUuaGlzdG9yeS5tYXAoKHMsIGkpID0+IGAke3hPZihpKS50b0ZpeGVkKDEpfSwke3lPZihzLmluZmxhdGlvbikudG9GaXhlZCgxKX1gKS5qb2luKCcgJyk7XG4gICAgY29uc3QgdW5QdHMgPSBzdGF0ZS5oaXN0b3J5Lm1hcCgocywgaSkgPT4gYCR7eE9mKGkpLnRvRml4ZWQoMSl9LCR7eU9mKHMudW5lbXBsb3ltZW50KS50b0ZpeGVkKDEpfWApLmpvaW4oJyAnKTtcblxuICAgIGNvbnN0IHRhcmdldEluZlkgPSB5T2YoMi4wKTtcbiAgICBjb25zdCB0YXJnZXRVblkgPSB5T2YoNC41KTtcblxuICAgIHRoaXMuZ29TcGFya2xpbmUuaW5uZXJIVE1MID0gYFxuICAgICAgPGxpbmUgeDE9XCIke3BhZFh9XCIgeTE9XCIke3RhcmdldEluZll9XCIgeDI9XCIke3cgLSBwYWRYfVwiIHkyPVwiJHt0YXJnZXRJbmZZfVwiIHN0cm9rZT1cInJnYmEoMjI2LDE1MCw1MCwwLjM1KVwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDRcIiAvPlxuICAgICAgPGxpbmUgeDE9XCIke3BhZFh9XCIgeTE9XCIke3RhcmdldFVuWX1cIiB4Mj1cIiR7dyAtIHBhZFh9XCIgeTI9XCIke3RhcmdldFVuWX1cIiBzdHJva2U9XCJyZ2JhKDg3LDE4NCwyMTIsMC4zNSlcIiBzdHJva2UtZGFzaGFycmF5PVwiNCA0XCIgLz5cbiAgICAgIDxwb2x5bGluZSBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNlMjk2MzJcIiBzdHJva2Utd2lkdGg9XCIzXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCIgcG9pbnRzPVwiJHtpbmZQdHN9XCIgLz5cbiAgICAgIDxwb2x5bGluZSBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM1N2I4ZDRcIiBzdHJva2Utd2lkdGg9XCIzXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCIgcG9pbnRzPVwiJHt1blB0c31cIiAvPlxuICAgICAgPHRleHQgeD1cIiR7dyAtIHBhZFh9XCIgeT1cIiR7dGFyZ2V0SW5mWSAtIDR9XCIgZmlsbD1cIiNlMjk2MzJcIiBmb250LXNpemU9XCIxMFwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vXCIgdGV4dC1hbmNob3I9XCJlbmRcIj4yJSBJbmYgVGFyZ2V0PC90ZXh0PlxuICAgICAgPHRleHQgeD1cIiR7dyAtIHBhZFh9XCIgeT1cIiR7dGFyZ2V0VW5ZIC0gNH1cIiBmaWxsPVwiIzU3YjhkNFwiIGZvbnQtc2l6ZT1cIjEwXCIgZm9udC1mYW1pbHk9XCJTcGFjZU1vbm9cIiB0ZXh0LWFuY2hvcj1cImVuZFwiPjQuNSUgVW5lbXAgVGFyZ2V0PC90ZXh0PlxuICAgIGA7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ29ja3BpdEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDb2NrcGl0UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IGFkdmFuY2VRdWFydGVyLCBhcHBseUNvbXByb21pc2UsIGNyZWF0ZUluaXRpYWxTdGF0ZSB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBFY29ub215U3RhdGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IENvY2twaXRVSSB9IGZyb20gJy4vdWknO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdzb2Z0X2xhbmRpbmdfY29ja3BpdF9iZXN0X3YxJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIGJlZm9yZSBmaXJzdCBjYW52YXMgZHJhd1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBncmFjZWZ1bGx5IGlmIGZvbnRzIEFQSSByZWplY3RzXG4gIH1cblxuICBjb25zdCBzYXZlZEJlc3QgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihTQVZFX0tFWSwgMCk7XG4gIGxldCBzdGF0ZTogRWNvbm9teVN0YXRlID0gY3JlYXRlSW5pdGlhbFN0YXRlKHNhdmVkQmVzdCk7XG5cbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvY2twaXQtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IENvY2twaXRSZW5kZXJlcihjYW52YXMpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBDb2NrcGl0QXVkaW8oKTtcblxuICBjb25zdCBoYW5kbGVTdGFydCA9ICgpOiB2b2lkID0+IHtcbiAgICB2b2lkIGF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICBhdWRpby5wbGF5UXVhcnRlckFkdmFuY2UoKTtcbiAgICBzdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZShzdGF0ZS5iZXN0U2NvcmUpO1xuICAgIHN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICBzdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgc3RhdGUudHV0b3JpYWxTdGVwID0gMDtcbiAgICByZW5kZXJlci5pbXB1bHNlU2NhbGUoMC4zNSk7XG4gICAgdWkuc3luYyhzdGF0ZSk7XG4gIH07XG5cbiAgY29uc3QgaGFuZGxlQWR2YW5jZSA9ICgpOiB2b2lkID0+IHtcbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB2b2lkIGF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICBjb25zdCByZXMgPSBhZHZhbmNlUXVhcnRlcihzdGF0ZSk7XG5cbiAgICAvLyBWaXN1YWwgJiBhdWRpbyBmZWVkYmFja1xuICAgIHJlbmRlcmVyLmltcHVsc2VTY2FsZSgoc3RhdGUuaW5mbGF0aW9uIC0gc3RhdGUucHJldkluZmxhdGlvbikgKiAwLjI1KTtcbiAgICBpZiAocmVzLmZpbmlzaGVkKSB7XG4gICAgICBpZiAoc3RhdGUuc2NvcmUgPj0gNzgpIGF1ZGlvLnBsYXlTb2Z0TGFuZGluZygpO1xuICAgICAgZWxzZSBhdWRpby5wbGF5UXVhcnRlckFkdmFuY2UoKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBzdGF0ZS5iZXN0U2NvcmUpO1xuICAgIH0gZWxzZSBpZiAocmVzLm5ld1Nob2NrIHx8IHJlcy5zaHVmZmxlVHJpZ2dlcmVkIHx8IHN0YXRlLmluZmxhdGlvbiA+PSA0LjIpIHtcbiAgICAgIGF1ZGlvLnBsYXlXYXJuaW5nKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGF1ZGlvLnBsYXlRdWFydGVyQWR2YW5jZSgpO1xuICAgIH1cblxuICAgIHVpLnN5bmMoc3RhdGUpO1xuXG4gICAgLy8gVHJpZ2dlciBqdXN0LWluLXRpbWUgY29uY2VwdCBwb3AtdXBzIGZvciBuZXcgc2hvY2tzIG9yIGZpcnN0IGNhYmluZXQgc2h1ZmZsZVxuICAgIGlmICghcmVzLmZpbmlzaGVkKSB7XG4gICAgICBpZiAocmVzLnNodWZmbGVUcmlnZ2VyZWQgJiYgcmVzLnNodWZmbGVUYXJnZXQgJiYgIXN0YXRlLnNlZW5Db25jZXB0cy5pbmNsdWRlcygnY2FiaW5ldF9zaHVmZmxlJykpIHtcbiAgICAgICAgc3RhdGUuc2VlbkNvbmNlcHRzLnB1c2goJ2NhYmluZXRfc2h1ZmZsZScpO1xuICAgICAgICB1aS5zaG93U2h1ZmZsZUNvbmNlcHQocmVzLnNodWZmbGVUYXJnZXQpO1xuICAgICAgfSBlbHNlIGlmIChyZXMubmV3U2hvY2sgJiYgIXN0YXRlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhyZXMubmV3U2hvY2suaWQpKSB7XG4gICAgICAgIHN0YXRlLnNlZW5Db25jZXB0cy5wdXNoKHJlcy5uZXdTaG9jay5pZCk7XG4gICAgICAgIHVpLnNob3dTaG9ja0NvbmNlcHQocmVzLm5ld1Nob2NrKTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgY29uc3QgdWkgPSBuZXcgQ29ja3BpdFVJKHtcbiAgICBvblN0YXJ0OiBoYW5kbGVTdGFydCxcbiAgICBvbkFkdmFuY2VRdWFydGVyOiBoYW5kbGVBZHZhbmNlLFxuICAgIG9uTGV2ZXJDaGFuZ2U6IChraW5kLCB2YWx1ZSkgPT4ge1xuICAgICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB2b2lkIGF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIGlmIChraW5kID09PSAndGF4JyAmJiBzdGF0ZS5mcm96ZW5MZXZlciAhPT0gJ2Zpc2NhbCcpIHtcbiAgICAgICAgc3RhdGUudGF4UmF0ZSA9IHZhbHVlO1xuICAgICAgICBhdWRpby5wbGF5Q2xpY2soMC45NSk7XG4gICAgICAgIHJlbmRlcmVyLmltcHVsc2VTY2FsZSgtMC4wNCk7XG4gICAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdzcGVuZGluZycgJiYgc3RhdGUuZnJvemVuTGV2ZXIgIT09ICdmaXNjYWwnKSB7XG4gICAgICAgIHN0YXRlLmluZnJhU3BlbmRpbmcgPSB2YWx1ZTtcbiAgICAgICAgYXVkaW8ucGxheUNsaWNrKDEuMDUpO1xuICAgICAgICByZW5kZXJlci5pbXB1bHNlU2NhbGUoMC4wNCk7XG4gICAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdyYXRlJyAmJiBzdGF0ZS5mcm96ZW5MZXZlciAhPT0gJ21vbmV0YXJ5Jykge1xuICAgICAgICBzdGF0ZS5pbnRlcmVzdFJhdGUgPSB2YWx1ZTtcbiAgICAgICAgYXVkaW8ucGxheUNsaWNrKDEuMTUpO1xuICAgICAgICByZW5kZXJlci5pbXB1bHNlU2NhbGUoLTAuMDUpO1xuICAgICAgfVxuICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgfSxcbiAgICBvbkNvbXByb21pc2VTZWxlY3Q6IChkZWFsSWQpID0+IHtcbiAgICAgIHZvaWQgYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgaWYgKGFwcGx5Q29tcHJvbWlzZShzdGF0ZSwgZGVhbElkKSkge1xuICAgICAgICBhdWRpby5wbGF5R2F2ZWwoKTtcbiAgICAgICAgcmVuZGVyZXIuaW1wdWxzZVNjYWxlKC0wLjE4KTtcbiAgICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkudXBkYXRlTXV0ZUJ1dHRvbihtdXRlZCk7XG4gICAgfSxcbiAgICBvblBsYXlBZ2FpbjogKCkgPT4ge1xuICAgICAgdm9pZCBhdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICBhdWRpby5wbGF5UXVhcnRlckFkdmFuY2UoKTtcbiAgICAgIHN0YXRlID0gY3JlYXRlSW5pdGlhbFN0YXRlKHN0YXRlLmJlc3RTY29yZSk7XG4gICAgICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBzdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgcmVuZGVyZXIuaW1wdWxzZVNjYWxlKDAuMjUpO1xuICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgfSxcbiAgICBvblR1dG9yaWFsRG9uZTogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUNsaWNrKDEuMSk7XG4gICAgICBzdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgfSxcbiAgICBvblR1dG9yaWFsU3RlcENoYW5nZTogKHN0ZXApID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygxLjA1KTtcbiAgICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA9IHN0ZXA7XG4gICAgICB1aS5zeW5jKHN0YXRlKTtcbiAgICB9LFxuICB9KTtcblxuICB1aS51cGRhdGVNdXRlQnV0dG9uKGF1ZGlvLmlzTXV0ZWQoKSk7XG4gIHVpLnN5bmMoc3RhdGUpO1xuXG4gIC8vIFJlc2l6ZSBoYW5kbGluZ1xuICBjb25zdCBvblJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICByZW5kZXJlci5yZXNpemUoKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAvLyBNYWluIGFuaW1hdGlvbiBsb29wXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgZnJhbWUgPSAodHM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5tYXgoMCwgKHRzIC0gbGFzdFRzKSAvIDEwMDApO1xuICAgIGxhc3RUcyA9IHRzO1xuICAgIGlmICghc3RhdGUucGF1c2VkKSB7XG4gICAgICByZW5kZXJlci5zdGVwKGR0LCBzdGF0ZSk7XG4gICAgfVxuICAgIHJlbmRlcmVyLnJlbmRlcihzdGF0ZSwgdWkuZ2V0U3RhZ2VSZWN0KCkpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyBwbGF5dGVzdCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc3RhdGUuc2NyZWVuLFxuICAgICAgICBzY29yZTogc3RhdGUuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBzdGF0ZS5tYXhRdWFydGVycyAtIHN0YXRlLnF1YXJ0ZXIgKyAxKSxcbiAgICAgICAgcXVhcnRlcjogc3RhdGUucXVhcnRlcixcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgaW5mbGF0aW9uOiBzdGF0ZS5pbmZsYXRpb24sXG4gICAgICAgICAgdW5lbXBsb3ltZW50OiBzdGF0ZS51bmVtcGxveW1lbnQsXG4gICAgICAgICAgc2F0aXNmYWN0aW9uOiBzdGF0ZS5zYXRpc2ZhY3Rpb24sXG4gICAgICAgICAgZGVidEdkcDogc3RhdGUuZGVidEdkcCxcbiAgICAgICAgICBpbnRlcmVzdFJhdGU6IHN0YXRlLmludGVyZXN0UmF0ZSxcbiAgICAgICAgICB0YXhSYXRlOiBzdGF0ZS50YXhSYXRlLFxuICAgICAgICAgIGluZnJhU3BlbmRpbmc6IHN0YXRlLmluZnJhU3BlbmRpbmcsXG4gICAgICAgICAgZnJvemVuTGV2ZXI6IHN0YXRlLmZyb3plbkxldmVyLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHJlbmRlcmVyLnN0ZXAoZHQsIHN0YXRlKTtcbiAgICAgIH1cbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzdGF0ZSwgdWkuZ2V0U3RhZ2VSZWN0KCkpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBhZHZhbmNlUXVhcnRlcigpIHtcbiAgICAgIGhhbmRsZUFkdmFuY2UoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGhhbmRsZVN0YXJ0KCk7XG4gICAgfSxcbiAgICBza2lwVHV0b3JpYWwoKSB7XG4gICAgICBzdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdWkuc3luYyhzdGF0ZSk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hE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
