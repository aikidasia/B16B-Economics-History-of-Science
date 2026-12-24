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

  // src/data.ts
  var TUTORIAL_STEPS = [
    {
      title: "Welcome to the Central Statistics Bureau!",
      body: "You are the Chief Macroeconomic Analyst. Your mission is to keep the nation's three main dials\u2014Real GDP Growth, CPI Inflation, and Unemployment\u2014inside their green target zones across 12 quarters (3 years).",
      highlight: "dials",
      actionHint: "Green zones earn full Stability Points. Two or more red dials at quarter-end cost 1 Bureau Trust star!"
    },
    {
      title: "Central Bank & Fiscal Policy Levers",
      body: "Use the Interest Rate slider to cool overheating inflation (raise rates) or boost a slow economy (lower rates). Watch Money Supply carefully: printing money faster than factories can make real goods fuels inflation without creating real output!",
      highlight: "policy",
      actionHint: "Adjust Interest Rate, Money Supply, or Fiscal Stance before advancing each quarter."
    },
    {
      title: "CPI Shopping-Basket Weights",
      body: "The Consumer Price Index (CPI) tracks everyday household costs: Housing, Food, Energy, and Care. Adjust basket weights to see how price spikes affect measured inflation and separate Real GDP growth from Nominal price hikes.",
      highlight: "cpi",
      actionHint: "Real GDP = Nominal GDP \u2212 CPI Inflation. Try tweaking weights or clicking Official Basket."
    },
    {
      title: "Labor Market Desk & Targeted Remedies",
      body: "Every quarter, a worker case arrives. Classify whether the job loss is Frictional, Structural, or Cyclical\u2014then pick the matching remedy, including Regional Enterprise Zones with tax incentives for structural decline!",
      highlight: "labor",
      actionHint: "Solve the worker case each quarter for bonus points and lasting economic improvements."
    }
  ];
  var CONCEPT_POPUPS = {
    real_vs_nominal: {
      id: "real_vs_nominal",
      title: "Nominal GDP vs. Real GDP",
      badge: "Core Concept",
      summary: "Nominal GDP counts total dollars spent at today's prices. If prices double while factories make the exact same number of pizzas and bikes, Nominal GDP looks huge\u2014even though nothing extra was produced! Real GDP subtracts inflation so you see true production growth.",
      realWorld: "Think of a lemonade stand: if you sell 10 cups at $2 instead of $1, your revenue doubled\u2014but you didn't actually make more lemonade.",
      tip: "Watch both numbers under the Real GDP dial: Real GDP \u2248 Nominal GDP \u2212 CPI Inflation."
    },
    cpi_basket: {
      id: "cpi_basket",
      title: "The CPI Shopping Basket",
      badge: "Inflation Tool",
      summary: `To measure inflation fairly, economists track a typical family's "shopping basket" of Housing, Food, Energy, and Healthcare/Education. Because families spend more on Housing than on gas, Housing carries a larger weight in the official basket.`,
      realWorld: "The U.S. Bureau of Labor Statistics surveys thousands of households every year to update how much each category weighs in the CPI.",
      tip: "Keep your basket balanced near real household spending so your CPI readout stays accurate!"
    },
    printing_money: {
      id: "printing_money",
      title: "Why Printing Too Much Money Fuels Inflation",
      badge: "Monetary Policy",
      summary: 'When the Money Supply grows much faster than factories and workers can actually produce goods, "too many dollars chase too few goods." Stores raise prices instead of making more products, pushing CPI Inflation into the red overheating zone.',
      realWorld: "Historically, countries that printed money rapidly to cover bills saw grocery prices climb every week while workers' paychecks bought less.",
      tip: "Keep Money Supply Growth close to Real Production Capacity (~3\u20134%) unless fighting a deep slump."
    },
    interest_rates: {
      id: "interest_rates",
      title: "Interest Rate Hikes Cool Overheating",
      badge: "Central Bank",
      summary: "When the economy overheats and inflation climbs above 4%, raising the Central Bank Interest Rate makes loans for cars, homes, and business expansion pricier. Spending cools down, bringing inflation safely back toward the ~2% target.",
      realWorld: "Central banks like the Federal Reserve adjust interest rates eight times a year to balance steady prices with healthy employment.",
      tip: "Raise rates gently when CPI > 3.5%; lower rates when Unemployment > 6% and inflation is calm."
    },
    fiscal_spike: {
      id: "fiscal_spike",
      title: "Sudden Fiscal Stimulus Spending Spike!",
      badge: "Fiscal Policy",
      summary: "Lawmakers just passed a major spending package! Sudden fiscal stimulus injects billions into construction, paychecks, and orders\u2014boosting GDP and jobs fast, but also risking overheating inflation if factories are already near full capacity.",
      realWorld: "Large government infrastructure bills or stimulus checks can quickly lift a sluggish economy, or push a booming one into inflation.",
      tip: "Counter a sudden stimulus surge by raising Interest Rates or shifting Fiscal Stance back toward Balanced."
    },
    unemployment_types: {
      id: "unemployment_types",
      title: "Three Types of Unemployment",
      badge: "Labor Market",
      summary: "Not all unemployment has the same cause! Frictional happens naturally while people switch jobs. Structural happens when skills no longer match new technology or industries. Cyclical happens when a recession slows spending across the whole economy.",
      realWorld: "Even in a booming economy, unemployment rarely hits 0% because graduates and movers are always in the middle of finding their next role.",
      tip: "Match the remedy to the root cause\u2014stimulus alone cannot retrain a worker whose old industry vanished!"
    },
    enterprise_zones: {
      id: "enterprise_zones",
      title: "Regional Enterprise Zones",
      badge: "Structural Remedy",
      summary: "When a town loses its main factory or industry, workers face Structural unemployment. Establishing a Regional Enterprise Zone offers tax incentives and retraining grants to attract modern industries\u2014clean energy, logistics, or tech\u2014right to that region.",
      realWorld: "Cities revitalize former industrial districts using Enterprise Zones, combining local job training with business tax credits.",
      tip: "Each Regional Enterprise Zone you launch permanently lowers the economy's structural unemployment floor!"
    },
    recession_idle: {
      id: "recession_idle",
      title: "Recessions Waste Idle Factories & Talent",
      badge: "Business Cycle",
      summary: "During a recessionary dip, families and businesses cut back spending all at once. Factories sit half-empty and skilled workers face Cyclical layoffs\u2014wasting real talent and production that can never be recovered.",
      realWorld: "Lowering interest rates and using targeted fiscal stimulus help restart spending so businesses rehire workers sooner.",
      tip: "Lower Interest Rates and activate Targeted Stimulus during a credit crunch or recessionary dip!"
    }
  };
  var GLOSSARY_TERMS = [
    {
      term: "Real GDP Growth",
      category: "GDP & Output",
      definition: "The yearly percentage change in the actual volume of goods and services a country produces, after removing price inflation.",
      example: "Healthy economies typically aim for 2.0% to 3.5% Real GDP growth per year."
    },
    {
      term: "Nominal GDP",
      category: "GDP & Output",
      definition: "Total economic output measured in current dollars without subtracting inflation. It rises both when output grows and when prices rise.",
      example: "If Nominal GDP rises 6% while inflation is 4%, Real GDP only grew by 2%."
    },
    {
      term: "CPI Inflation",
      category: "Inflation & CPI",
      definition: "Consumer Price Index inflation measures how fast prices are rising for a typical household shopping basket of goods and services.",
      example: "Around 2% inflation is considered stable; above 4% is overheating, and below 0% is deflation."
    },
    {
      term: "CPI Shopping Basket",
      category: "Inflation & CPI",
      definition: "A weighted mix of everyday spending categories (Housing, Food, Energy, Healthcare/Education) used to calculate the official CPI.",
      example: "Housing usually makes up ~40% of a household budget, so rent spikes move CPI strongly."
    },
    {
      term: "Deflation",
      category: "Inflation & CPI",
      definition: "A sustained drop in overall prices (CPI below 0%). It sounds nice, but shoppers delay buying and businesses cut jobs when prices fall.",
      example: "If laptops get cheaper every week, shoppers wait\u2014causing factories to slow down."
    },
    {
      term: "Frictional Unemployment",
      category: "Labor & Jobs",
      definition: "Short-term unemployment while healthy workers search for a better fit, relocate, or graduate and enter the workforce.",
      example: "A nurse moving to a new city and interviewing at local clinics for three weeks."
    },
    {
      term: "Structural Unemployment",
      category: "Labor & Jobs",
      definition: "Long-term unemployment caused by a mismatch between workers' skills or location and the jobs modern employers need.",
      example: "Assembly-line workers whose plant closes after new robotics arrive in another region."
    },
    {
      term: "Cyclical Unemployment",
      category: "Labor & Jobs",
      definition: "Job losses caused by an economy-wide downturn (recession) when overall customer demand drops across many industries.",
      example: "Hotel staff and builders laid off because families pause vacations and home buying."
    },
    {
      term: "Natural Rate of Unemployment",
      category: "Labor & Jobs",
      definition: "The normal baseline rate (around 4%\u20135%) made up of Frictional and Structural unemployment when the economy is healthy.",
      example: "When Cyclical unemployment is 0%, the economy is at its Natural Rate."
    },
    {
      term: "Central Bank Interest Rate",
      category: "Policy Tools",
      definition: "The benchmark borrowing rate set by the Central Bank. Higher rates cool inflation; lower rates encourage borrowing, investment, and hiring.",
      example: "Raising rates makes mortgages and business loans pricier, slowing overheating demand."
    },
    {
      term: "Money Supply Growth",
      category: "Policy Tools",
      definition: "How quickly new money enters circulation. Printing money faster than real production expands drives up prices (inflation).",
      example: "Growing money by 10% when factories only make 3% more goods pushes prices up."
    },
    {
      term: "Regional Enterprise Zone",
      category: "Policy Tools",
      definition: "A designated economic zone offering tax incentives, infrastructure grants, and worker retraining to attract new industries to struggling regions.",
      example: "Turning a closed mill district into a clean-tech manufacturing and logistics hub."
    }
  ];
  var MACRO_EVENTS = [
    {
      quarter: 1,
      title: "Q1 Baseline: New Term Begins",
      headline: "Steady opening quarter. Review the three dials, inspect the CPI basket, and classify your first labor case.",
      category: "baseline",
      nominalShock: 0,
      demandShock: 0,
      cyclicalShock: 0,
      structuralShock: 0,
      sectorPriceChanges: { housing: 2.4, food: 2, energy: 1.8, care: 2.5 },
      conceptId: "real_vs_nominal"
    },
    {
      quarter: 2,
      title: "Grocery & Fuel Price Shift",
      headline: "A dry harvest pushes Food prices up while Energy dips. Check how CPI basket weights change measured inflation!",
      category: "supply",
      nominalShock: 0.3,
      demandShock: 0,
      cyclicalShock: 0,
      structuralShock: 0,
      sectorPriceChanges: { housing: 2.5, food: 6.2, energy: -1.5, care: 2.8 },
      conceptId: "cpi_basket"
    },
    {
      quarter: 3,
      title: "Regional Factory Automation Wave",
      headline: "Older plants in the River Valley automate assembly lines. Structural unemployment rises\u2014targeted regional remedies needed!",
      category: "structural",
      nominalShock: 0.1,
      demandShock: -0.2,
      cyclicalShock: 0.2,
      structuralShock: 0.7,
      sectorPriceChanges: { housing: 2.6, food: 2.4, energy: 2, care: 3 },
      conceptId: "enterprise_zones"
    },
    {
      quarter: 4,
      title: "Sudden Fiscal Stimulus Spending Spike!",
      headline: "Parliament passes an unexpected +4% infrastructure & rebate surge! Demand heats up fast\u2014watch CPI Inflation closely!",
      category: "fiscal",
      nominalShock: 2.2,
      demandShock: 2,
      cyclicalShock: -0.7,
      structuralShock: 0,
      sectorPriceChanges: { housing: 5.4, food: 4.5, energy: 5, care: 4.2 },
      conceptId: "fiscal_spike"
    },
    {
      quarter: 5,
      title: "Global Energy Supply Shock",
      headline: "Shipping delays send Energy prices surging +10.5%. Inflation jumps while factories slow down!",
      category: "supply",
      nominalShock: 0.5,
      demandShock: -0.9,
      cyclicalShock: 0.8,
      structuralShock: 0.1,
      sectorPriceChanges: { housing: 3.2, food: 4.8, energy: 10.5, care: 3.1 },
      conceptId: "interest_rates"
    },
    {
      quarter: 6,
      title: "Clean-Tech Productivity Boom",
      headline: "New solar grids and faster logistics expand real factory capacity. Healthy Real GDP growth without extra price spikes!",
      category: "boom",
      nominalShock: 0.9,
      demandShock: 0.8,
      cyclicalShock: -0.5,
      structuralShock: -0.2,
      sectorPriceChanges: { housing: 2.2, food: 1.8, energy: -2, care: 2.4 }
    },
    {
      quarter: 7,
      title: "Credit Crunch & Recessionary Dip",
      headline: "Banks tighten lending abruptly. Orders fall, idle factories sit quiet, and cyclical layoffs climb sharply!",
      category: "demand",
      nominalShock: -2.6,
      demandShock: -2.4,
      cyclicalShock: 2.1,
      structuralShock: 0.1,
      sectorPriceChanges: { housing: 0.5, food: 0.8, energy: -3.2, care: 1.6 },
      conceptId: "recession_idle"
    },
    {
      quarter: 8,
      title: "Recovery Momentum & Hiring",
      headline: "Consumer confidence rebounds as stores restock shelves. Keep stimulus measured so inflation does not overshoot!",
      category: "demand",
      nominalShock: 1,
      demandShock: 0.9,
      cyclicalShock: -0.8,
      structuralShock: 0,
      sectorPriceChanges: { housing: 3, food: 2.5, energy: 2.2, care: 2.8 }
    },
    {
      quarter: 9,
      title: "Urban Housing & Rent Surge",
      headline: "Fast city growth drives Housing costs up +7.4%. Because Housing has a large CPI weight, overall inflation feels the heat.",
      category: "supply",
      nominalShock: 1.2,
      demandShock: 0.7,
      cyclicalShock: -0.3,
      structuralShock: 0.2,
      sectorPriceChanges: { housing: 7.4, food: 2.6, energy: 2.5, care: 3.4 }
    },
    {
      quarter: 10,
      title: "Export Slowdown & Trade Chill",
      headline: "Overseas buyers cut orders for manufactured goods. Real GDP cools and factory shifts shrink.",
      category: "demand",
      nominalShock: -1.4,
      demandShock: -1.3,
      cyclicalShock: 1.1,
      structuralShock: 0.2,
      sectorPriceChanges: { housing: 1.8, food: 1.6, energy: 0.4, care: 2.2 }
    },
    {
      quarter: 11,
      title: "Pre-Election Fiscal Spending Surge",
      headline: "Another wave of sudden government grants hits the market! Balance Interest Rates and Fiscal Stance to prevent overheating.",
      category: "fiscal",
      nominalShock: 1.8,
      demandShock: 1.6,
      cyclicalShock: -0.6,
      structuralShock: 0,
      sectorPriceChanges: { housing: 4.8, food: 4, energy: 4.4, care: 3.8 }
    },
    {
      quarter: 12,
      title: "Final Quarter: Soft Landing Test",
      headline: "Final quarter of your 3-year term! Bring Real GDP, CPI Inflation, and Unemployment cleanly into the green target zones.",
      category: "baseline",
      nominalShock: 0.2,
      demandShock: 0.1,
      cyclicalShock: 0,
      structuralShock: 0,
      sectorPriceChanges: { housing: 2.4, food: 2.2, energy: 2, care: 2.5 }
    }
  ];
  var WORKER_CASES = [
    {
      id: "w1",
      name: "Maya Lin",
      role: "Junior Graphic Designer",
      location: "Metro Center",
      story: "Maya just graduated from college and turned down her first offer while interviewing for a better design role that fits her portfolio.",
      correctType: "frictional",
      correctRemedy: "job_portal",
      explanation: "Maya has in-demand skills and is simply transitioning between school and the right job\u2014classic Frictional unemployment!",
      realWorldTip: "Online job-matching portals and career counseling speed up job searches without distorting prices."
    },
    {
      id: "w2",
      name: "Carlos Vega",
      role: "Line Cook",
      location: "Harbor District",
      story: "Carlos relocated across the country to live near family and is spending three weeks applying to neighborhood restaurants that are actively hiring.",
      correctType: "frictional",
      correctRemedy: "job_portal",
      explanation: "Jobs are open and Carlos is qualified; he is just matching with a new local employer after moving (Frictional).",
      realWorldTip: "Fast licensing transfers and job boards help relocating workers get hired sooner."
    },
    {
      id: "w3",
      name: "Elena Brooks",
      role: "Assembly Machinist",
      location: "River Valley",
      story: "Elena worked 14 years at a regional appliance plant that permanently replaced manual presses with robotic arms. Local factories no longer hire manual operators.",
      correctType: "structural",
      correctRemedy: "enterprise_zone",
      explanation: "Automation permanently changed the skills needed in Elena's town\u2014that is Structural unemployment.",
      realWorldTip: "Retraining programs plus Regional Enterprise Zones with tax incentives bring new high-tech employers to the area."
    },
    {
      id: "w4",
      name: "Devon Patel",
      role: "Residential Carpenter",
      location: "Oakridge",
      story: "Devon's construction crew paused work because high borrowing costs and a nationwide slowdown made families postpone building new homes.",
      correctType: "cyclical",
      correctRemedy: "demand_boost",
      explanation: "Devon's skills are still needed, but an economy-wide spending slump slowed construction\u2014Cyclical unemployment.",
      realWorldTip: "Lower interest rates or targeted fiscal stimulus boost aggregate demand so builders get back to work."
    },
    {
      id: "w5",
      name: "Hannah Okafor",
      role: "Coal Logistics Clerk",
      location: "Pine Ridge",
      story: "As power utilities switch permanently from coal to solar and wind farms, Hannah's rail depot shut down and few other employers operate nearby.",
      correctType: "structural",
      correctRemedy: "enterprise_zone",
      explanation: "A permanent industry shift left Hannah's region without matching jobs\u2014classic Structural unemployment.",
      realWorldTip: "Regional Enterprise Zones attract clean-energy assembly and logistics firms while retraining local staff."
    },
    {
      id: "w6",
      name: "Liam Carter",
      role: "Tour Guide",
      location: "Bayview",
      story: "Liam was furloughed during a sharp credit crunch when families across the nation cut back on travel and weekend trips.",
      correctType: "cyclical",
      correctRemedy: "demand_boost",
      explanation: "Tourism slowed because of a broad business-cycle recession\u2014Cyclical unemployment.",
      realWorldTip: "Boosting aggregate demand restores household spending and brings service jobs back."
    },
    {
      id: "w7",
      name: "Priya Nair",
      role: "Pediatric Nurse",
      location: "Northside",
      story: "Priya left her hospital shift to seek a daytime clinic schedule and already has two promising interviews lined up next week.",
      correctType: "frictional",
      correctRemedy: "job_portal",
      explanation: "Priya is voluntarily switching to a better-fitting schedule in a field with plenty of openings (Frictional).",
      realWorldTip: "Efficient job-matching platforms keep frictional search time short."
    },
    {
      id: "w8",
      name: "Marcus Grant",
      role: "Print Typesetter",
      location: "Milltown",
      story: "Local newspapers moved fully online, closing the regional printing press where Marcus worked. He needs digital media skills and local employers.",
      correctType: "structural",
      correctRemedy: "enterprise_zone",
      explanation: "Digital technology permanently replaced print typesetting\u2014Structural unemployment.",
      realWorldTip: "Combining community-college retraining with Regional Enterprise Zone tax incentives revives former print towns."
    },
    {
      id: "w9",
      name: "Sofia Morales",
      role: "Auto Parts Welder",
      location: "Lakeshore",
      story: "Dealership orders dropped nationwide during a recessionary dip, so Sofia's factory temporarily cut the evening shift until car sales recover.",
      correctType: "cyclical",
      correctRemedy: "demand_boost",
      explanation: "Her factory is idle due to a temporary nationwide slump in car buying\u2014Cyclical unemployment.",
      realWorldTip: "Rate cuts make auto loans affordable again, restarting factory shifts."
    },
    {
      id: "w10",
      name: "Noah Kim",
      role: "Software QA Tester",
      location: "Tech Park",
      story: "Noah finished a six-month contract and is comparing offers from three growing startups using the Bureau's career portal.",
      correctType: "frictional",
      correctRemedy: "job_portal",
      explanation: "Noah is between contracts with active demand for his skills\u2014Frictional unemployment.",
      realWorldTip: "Healthy job-matching portals help skilled workers bridge short gaps quickly."
    },
    {
      id: "w11",
      name: "Tessa Gallagher",
      role: "Textile Mill Technician",
      location: "Cedar Falls",
      story: "Overseas competition and new synthetic fabrics permanently shuttered Cedar Falls' two textile mills. Local workers need new industries.",
      correctType: "structural",
      correctRemedy: "enterprise_zone",
      explanation: "The town's core industry disappeared permanently\u2014Structural unemployment.",
      realWorldTip: "Regional Enterprise Zones offer tax incentives to attract medical-device or green-manufacturing plants."
    },
    {
      id: "w12",
      name: "Jordan Ellis",
      role: "Event Caterer",
      location: "Capital City",
      story: "Companies paused conferences and banquets during an export slowdown, leaving Jordan's catering kitchen running at half capacity.",
      correctType: "cyclical",
      correctRemedy: "demand_boost",
      explanation: "When businesses temporarily tighten budgets during a downturn, event layoffs are Cyclical.",
      realWorldTip: "Stimulating aggregate demand revives business spending and rehires hospitality crews."
    }
  ];

  // src/gauges.ts
  var DIAL_SPECS = [
    {
      id: "gdp",
      title: "REAL GDP GROWTH",
      unit: "%",
      min: -6,
      max: 8,
      zones: [
        { from: -6, to: 0.8, status: "red" },
        { from: 0.8, to: 2, status: "amber" },
        { from: 2, to: 3.6, status: "green" },
        { from: 3.6, to: 5, status: "amber" },
        { from: 5, to: 8, status: "red" }
      ],
      ticks: [-6, -4, -2, 0, 2, 4, 6, 8]
    },
    {
      id: "cpi",
      title: "CPI INFLATION",
      unit: "%",
      min: -2,
      max: 10,
      zones: [
        { from: -2, to: 0.4, status: "red" },
        { from: 0.4, to: 1.4, status: "amber" },
        { from: 1.4, to: 2.7, status: "green" },
        { from: 2.7, to: 4, status: "amber" },
        { from: 4, to: 10, status: "red" }
      ],
      ticks: [-2, 0, 2, 4, 6, 8, 10]
    },
    {
      id: "unemp",
      title: "UNEMPLOYMENT",
      unit: "%",
      min: 2,
      max: 12,
      zones: [
        { from: 2, to: 2.8, status: "red" },
        { from: 2.8, to: 3.6, status: "amber" },
        { from: 3.6, to: 5.2, status: "green" },
        { from: 5.2, to: 7, status: "amber" },
        { from: 7, to: 12, status: "red" }
      ],
      ticks: [2, 4, 6, 8, 10, 12]
    }
  ];
  var STATUS_COLORS = {
    green: { main: "#10b981", glow: "rgba(16, 185, 129, 0.35)", pillBg: "rgba(16, 185, 129, 0.16)", label: "TARGET ZONE" },
    amber: { main: "#f59e0b", glow: "rgba(245, 158, 11, 0.35)", pillBg: "rgba(245, 158, 11, 0.16)", label: "CAUTION" },
    red: { main: "#f43f5e", glow: "rgba(244, 63, 94, 0.42)", pillBg: "rgba(244, 63, 94, 0.18)", label: "DANGER ZONE" }
  };
  var GaugeDeckRenderer = class {
    canvas;
    ctx;
    springs = {
      gdp: { value: 2.6, velocity: 0 },
      cpi: { value: 2.2, velocity: 0 },
      unemp: { value: 4.5, velocity: 0 }
    };
    time = 0;
    width = 900;
    height = 240;
    dpr = 1;
    constructor(canvas2) {
      this.canvas = canvas2;
      const context = canvas2.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D canvas context for GaugeDeckRenderer");
      }
      this.ctx = context;
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    snapTo(metrics) {
      this.springs.gdp.value = metrics.realGdp;
      this.springs.gdp.velocity = 0;
      this.springs.cpi.value = metrics.cpi;
      this.springs.cpi.velocity = 0;
      this.springs.unemp.value = metrics.unemployment;
      this.springs.unemp.velocity = 0;
    }
    step(dt, metrics, isTitleMode) {
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      const targetGdp = isTitleMode ? 2.7 + Math.sin(this.time * 0.9) * 0.9 : metrics.realGdp;
      const targetCpi = isTitleMode ? 2.1 + Math.sin(this.time * 0.7 + 1.4) * 0.8 : metrics.cpi;
      const targetUnemp = isTitleMode ? 4.4 + Math.cos(this.time * 0.8 + 0.5) * 0.6 : metrics.unemployment;
      this.updateSpring(this.springs.gdp, targetGdp, clampedDt);
      this.updateSpring(this.springs.cpi, targetCpi, clampedDt);
      this.updateSpring(this.springs.unemp, targetUnemp, clampedDt);
    }
    updateSpring(spring, target, dt) {
      const stiffness = 62;
      const damping = 11.5;
      const force = (target - spring.value) * stiffness;
      spring.velocity += (force - spring.velocity * damping) * dt;
      spring.value += spring.velocity * dt;
    }
    render(metrics, history, highlightDials) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const w = this.width;
      const h = this.height;
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, "#0d1628");
      bgGrad.addColorStop(1, "#14223b");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
      ctx.lineWidth = 1;
      const step = 28;
      for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      if (highlightDials) {
        const pulse = 0.45 + 0.35 * Math.sin(this.time * 4.5);
        ctx.strokeStyle = `rgba(16, 185, 129, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(3, 3, w - 6, h - 6);
      }
      const compact = w < 620 || h < 150;
      const padX = compact ? 8 : 18;
      const gap = compact ? 8 : 16;
      const cardW = (w - padX * 2 - gap * 2) / 3;
      const cardY = compact ? 5 : 10;
      const cardH = h - cardY * 2;
      const values = {
        gdp: this.springs.gdp.value,
        cpi: this.springs.cpi.value,
        unemp: this.springs.unemp.value
      };
      const statuses = {
        gdp: metrics.gdpStatus,
        cpi: metrics.cpiStatus,
        unemp: metrics.unempStatus
      };
      DIAL_SPECS.forEach((spec, idx) => {
        const x = padX + idx * (cardW + gap);
        this.drawDialCard(ctx, x, cardY, cardW, cardH, spec, values[spec.id], statuses[spec.id], metrics, history, compact);
      });
      ctx.restore();
    }
    drawDialCard(ctx, x, y, w, h, spec, animatedVal, status, metrics, history, compact) {
      const theme = STATUS_COLORS[status];
      ctx.save();
      this.roundRect(ctx, x, y, w, h, compact ? 10 : 14);
      const plateGrad = ctx.createLinearGradient(x, y, x, y + h);
      plateGrad.addColorStop(0, "#182844");
      plateGrad.addColorStop(1, "#101b30");
      ctx.fillStyle = plateGrad;
      ctx.fill();
      ctx.lineWidth = status === "red" ? 1.8 : 1.2;
      const pulse = status === "red" ? 0.55 + 0.35 * Math.sin(this.time * 5.2) : 0.35;
      ctx.strokeStyle = status === "red" ? `rgba(244, 63, 94, ${pulse.toFixed(2)})` : status === "amber" ? "rgba(245, 158, 11, 0.42)" : "rgba(16, 185, 129, 0.38)";
      ctx.stroke();
      const titleY = y + (compact ? 16 : 20);
      ctx.font = `700 ${compact ? 10 : 13}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "#e2e8f0";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(spec.title, x + w / 2, titleY);
      if (!compact && w > 210) {
        const pillW = 78;
        const pillH = 17;
        const px = x + w - pillW - 10;
        const py = y + 11;
        this.roundRect(ctx, px, py, pillW, pillH, 9);
        ctx.fillStyle = theme.pillBg;
        ctx.fill();
        ctx.fillStyle = theme.main;
        ctx.beginPath();
        ctx.arc(px + 9, py + pillH / 2, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 8.5px "Chakra Petch", sans-serif';
        ctx.textAlign = "left";
        ctx.fillText(status === "green" ? "TARGET" : status === "amber" ? "CAUTION" : "ALERT", px + 17, py + pillH / 2 + 0.5);
      } else {
        ctx.fillStyle = theme.main;
        ctx.beginPath();
        ctx.arc(x + w - 12, titleY, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      const cx = x + w / 2;
      const arcAreaTop = titleY + (compact ? 10 : 12);
      const footerH = compact ? 34 : 44;
      const availH = h - (arcAreaTop - y) - footerH;
      const radius = Math.max(26, Math.min(w * 0.36, availH * 0.64, 72));
      const cy = arcAreaTop + radius + 4;
      const startAngle = Math.PI * 0.82;
      const endAngle = Math.PI * 2.18;
      const sweep = endAngle - startAngle;
      const valToAngle = (v) => {
        const clamped = Math.max(spec.min, Math.min(spec.max, v));
        const t = (clamped - spec.min) / (spec.max - spec.min);
        return startAngle + t * sweep;
      };
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.94, startAngle - 0.08, endAngle + 0.08);
      ctx.strokeStyle = "rgba(7, 12, 22, 0.72)";
      ctx.lineWidth = compact ? 9 : 13;
      ctx.lineCap = "round";
      ctx.stroke();
      const arcWidth = compact ? 6.5 : 9.5;
      for (const z of spec.zones) {
        const a0 = valToAngle(z.from);
        const a1 = valToAngle(z.to);
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.94, a0, a1);
        ctx.strokeStyle = STATUS_COLORS[z.status].main;
        ctx.globalAlpha = z.status === "green" ? 0.92 : 0.65;
        ctx.lineWidth = arcWidth;
        ctx.lineCap = "butt";
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.font = `700 ${compact ? 7.5 : 9}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < spec.ticks.length; i++) {
        const tv = spec.ticks[i];
        const ang = valToAngle(tv);
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        const innerR = radius * 0.76;
        const outerR = radius * 0.87;
        ctx.beginPath();
        ctx.moveTo(cx + cos * innerR, cy + sin * innerR);
        ctx.lineTo(cx + cos * outerR, cy + sin * outerR);
        ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (!compact || i % 2 === 0 || i === spec.ticks.length - 1) {
          const labelR = radius * 0.62;
          ctx.fillStyle = "rgba(203, 213, 225, 0.78)";
          ctx.fillText(String(tv), cx + cos * labelR, cy + sin * labelR);
        }
      }
      const needleAng = valToAngle(animatedVal);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(needleAng);
      ctx.shadowColor = theme.glow;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.16, -2.4);
      ctx.lineTo(radius * 0.82, 0);
      ctx.lineTo(-radius * 0.16, 2.4);
      ctx.closePath();
      ctx.fillStyle = "#f8fafc";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(radius * 0.55, -1.2);
      ctx.lineTo(radius * 0.84, 0);
      ctx.lineTo(radius * 0.55, 1.2);
      ctx.closePath();
      ctx.fillStyle = theme.main;
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx, cy, compact ? 4.5 : 6.5, 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = theme.main;
      ctx.stroke();
      const displayVal = spec.id === "gdp" ? `${metrics.realGdp >= 0 ? "+" : ""}${metrics.realGdp.toFixed(1)}%` : spec.id === "cpi" ? `${metrics.cpi.toFixed(1)}%` : `${metrics.unemployment.toFixed(1)}%`;
      const readoutY = cy + radius * 0.56;
      const readoutW = compact ? 58 : 82;
      const readoutH = compact ? 18 : 24;
      this.roundRect(ctx, cx - readoutW / 2, readoutY - readoutH / 2, readoutW, readoutH, 6);
      ctx.fillStyle = "rgba(11, 19, 34, 0.9)";
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = `700 ${compact ? 13 : 18}px "Space Mono", monospace`;
      ctx.fillStyle = theme.main;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(displayVal, cx, readoutY + 0.5);
      if (h >= 135) {
        const subY = y + h - (compact ? 16 : 24);
        ctx.font = `600 ${compact ? 8.5 : 10.5}px "Varela Round", sans-serif`;
        ctx.fillStyle = "#cbd5e1";
        let subText = "";
        if (spec.id === "gdp") {
          subText = compact ? `Nom ${metrics.nominalGdp >= 0 ? "+" : ""}${metrics.nominalGdp.toFixed(1)}%` : `Nominal: ${metrics.nominalGdp >= 0 ? "+" : ""}${metrics.nominalGdp.toFixed(1)}%  \u2022  Target: 2.0\u20133.6%`;
        } else if (spec.id === "cpi") {
          subText = compact ? `Target ~2%` : `Target: ~2.0%  \u2022  Official: ${metrics.trueCpi.toFixed(1)}%`;
        } else {
          subText = compact ? `Nat ~4.5%` : `F:${metrics.frictionalRate.toFixed(1)}  S:${metrics.structuralRate.toFixed(1)}  C:${Math.max(0, metrics.cyclicalRate).toFixed(1)}%`;
        }
        ctx.fillText(subText, cx, subY);
      }
      if (history.length >= 2) {
        const spX = x + 16;
        const spW = w - 32;
        const spY = y + h - (compact ? 10 : 12);
        const spH = compact ? 6 : 8;
        ctx.beginPath();
        history.forEach((pt, i) => {
          const px = spX + i / Math.max(1, history.length - 1) * spW;
          const raw = spec.id === "gdp" ? pt.realGdp : spec.id === "cpi" ? pt.cpi : pt.unemployment;
          const norm = Math.max(0, Math.min(1, (raw - spec.min) / (spec.max - spec.min)));
          const py = spY + spH - norm * spH;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = theme.main;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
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

  // src/sim.ts
  var DEFAULT_CPI_SECTORS = [
    { id: "housing", label: "Housing & Rent", weight: 40, officialWeight: 40, priceChange: 2.4 },
    { id: "food", label: "Food & Groceries", weight: 22, officialWeight: 22, priceChange: 2 },
    { id: "energy", label: "Energy & Gas", weight: 16, officialWeight: 16, priceChange: 1.8 },
    { id: "care", label: "Health & Education", weight: 22, officialWeight: 22, priceChange: 2.5 }
  ];
  var FISCAL_STANCE_EFFECT = {
    austerity: { label: "Austerity (-2%)", demand: -1.3, inflation: -0.6, desc: "Cuts spending to cool prices" },
    balanced: { label: "Balanced (0%)", demand: 0, inflation: 0, desc: "Neutral government budget" },
    stimulus: { label: "Stimulus (+2%)", demand: 1.2, inflation: 0.5, desc: "Targeted jobs & demand boost" },
    surge: { label: "Surge (+4%)", demand: 2.3, inflation: 1.3, desc: "Emergency spending injection" }
  };
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function round1(v) {
    return Math.round(v * 10) / 10;
  }
  function getGdpStatus(realGdp) {
    if (realGdp >= 2 && realGdp <= 3.6) return "green";
    if (realGdp >= 0.8 && realGdp < 2 || realGdp > 3.6 && realGdp <= 5) return "amber";
    return "red";
  }
  function getCpiStatus(cpi) {
    if (cpi >= 1.4 && cpi <= 2.7) return "green";
    if (cpi >= 0.4 && cpi < 1.4 || cpi > 2.7 && cpi <= 4) return "amber";
    return "red";
  }
  function getUnempStatus(unemp) {
    if (unemp >= 3.6 && unemp <= 5.2) return "green";
    if (unemp >= 2.8 && unemp < 3.6 || unemp > 5.2 && unemp <= 7) return "amber";
    return "red";
  }
  var MacroSimulation = class {
    quarter = 1;
    maxQuarters = 12;
    score = 0;
    lives = 5;
    maxLives = 5;
    casesSolved = 0;
    policy = {
      interestRate: 3.5,
      moneyGrowth: 3,
      fiscalStance: "balanced"
    };
    sectors = DEFAULT_CPI_SECTORS.map((s) => ({ ...s }));
    // Internal underlying state
    nominalGdp = 4.9;
    realGdp = 2.6;
    baseInflation = 2.2;
    frictionalRate = 2.1;
    structuralRate = 2.2;
    cyclicalRate = 0.2;
    productionCapacity = 2.8;
    enterpriseZones = 0;
    history = [];
    constructor() {
      this.reset();
    }
    reset() {
      this.quarter = 1;
      this.score = 0;
      this.lives = 5;
      this.casesSolved = 0;
      this.policy = {
        interestRate: 3.5,
        moneyGrowth: 3,
        fiscalStance: "balanced"
      };
      this.sectors = DEFAULT_CPI_SECTORS.map((s) => ({ ...s }));
      this.nominalGdp = 4.9;
      this.realGdp = 2.6;
      this.baseInflation = 2.2;
      this.frictionalRate = 2.1;
      this.structuralRate = 2.2;
      this.cyclicalRate = 0.2;
      this.productionCapacity = 2.8;
      this.enterpriseZones = 0;
      this.applyEventSectors(this.getCurrentEvent());
      const m = this.getMetrics();
      this.history = [
        {
          quarter: 1,
          realGdp: m.realGdp,
          nominalGdp: m.nominalGdp,
          cpi: m.cpi,
          unemployment: m.unemployment
        }
      ];
    }
    getCurrentEvent() {
      const idx = clamp(this.quarter - 1, 0, MACRO_EVENTS.length - 1);
      return MACRO_EVENTS[idx];
    }
    applyEventSectors(ev) {
      for (const s of this.sectors) {
        s.priceChange = ev.sectorPriceChanges[s.id];
      }
    }
    setSectorWeight(id, newWeight) {
      const target = clamp(Math.round(newWeight), 5, 70);
      const current = this.sectors.find((s) => s.id === id);
      if (!current) return;
      const others = this.sectors.filter((s) => s.id !== id);
      const remaining = 100 - target;
      const othersSum = others.reduce((acc, s) => acc + s.weight, 0);
      current.weight = target;
      let allocated = 0;
      others.forEach((s, i) => {
        if (i === others.length - 1) {
          s.weight = Math.max(5, remaining - allocated);
        } else {
          const share = othersSum > 0 ? Math.round(s.weight / othersSum * remaining) : Math.round(remaining / others.length);
          s.weight = Math.max(5, share);
          allocated += s.weight;
        }
      });
      const total = this.sectors.reduce((acc, s) => acc + s.weight, 0);
      if (total !== 100) {
        const adjust = others[0];
        adjust.weight = clamp(adjust.weight + (100 - total), 5, 70);
      }
    }
    resetOfficialBasket() {
      for (const s of this.sectors) {
        s.weight = s.officialWeight;
      }
    }
    getBasketWeightedInflation(useOfficial = false) {
      let sum = 0;
      for (const s of this.sectors) {
        const w = useOfficial ? s.officialWeight : s.weight;
        sum += w / 100 * s.priceChange;
      }
      return sum;
    }
    getMetrics() {
      const basketCpi = this.getBasketWeightedInflation(false);
      const officialBasketCpi = this.getBasketWeightedInflation(true);
      const moneyExcess = Math.max(0, this.policy.moneyGrowth - (this.productionCapacity + 1.2)) * 0.25;
      const measuredCpi = clamp(round1(this.baseInflation * 0.55 + basketCpi * 0.45 + moneyExcess), -2, 10);
      const trueCpi = clamp(round1(this.baseInflation * 0.55 + officialBasketCpi * 0.45 + moneyExcess), -2, 10);
      const realGdp = clamp(round1(this.nominalGdp - measuredCpi), -6, 8);
      const unemployment = clamp(round1(this.frictionalRate + this.structuralRate + this.cyclicalRate), 2, 12);
      return {
        nominalGdp: round1(this.nominalGdp),
        realGdp,
        cpi: measuredCpi,
        trueCpi,
        unemployment,
        frictionalRate: round1(this.frictionalRate),
        structuralRate: round1(this.structuralRate),
        cyclicalRate: round1(this.cyclicalRate),
        productionCapacity: round1(this.productionCapacity),
        enterpriseZones: this.enterpriseZones,
        gdpStatus: getGdpStatus(realGdp),
        cpiStatus: getCpiStatus(measuredCpi),
        unempStatus: getUnempStatus(unemployment)
      };
    }
    applyWorkerRemedy(remedy, isCorrect) {
      if (!isCorrect) {
        return {
          points: 10,
          effectText: "Partial credit (+10 pts). Mismatched remedies have limited effect on the root cause."
        };
      }
      this.casesSolved += 1;
      if (remedy === "job_portal") {
        this.frictionalRate = clamp(this.frictionalRate - 0.18, 1.4, 3);
        this.score += 65;
        return {
          points: 65,
          effectText: "+65 pts! Job-Matching Portal lowered Frictional unemployment by 0.2%."
        };
      }
      if (remedy === "enterprise_zone") {
        this.enterpriseZones += 1;
        this.structuralRate = clamp(this.structuralRate - 0.35, 1.2, 4.5);
        this.productionCapacity = clamp(this.productionCapacity + 0.2, 2.2, 4.5);
        this.score += 75;
        return {
          points: 75,
          effectText: "+75 pts! Regional Enterprise Zone launched: Structural floor \u22120.35% & Real Capacity +0.2%!"
        };
      }
      this.cyclicalRate = clamp(this.cyclicalRate - 0.55, -0.5, 6);
      this.nominalGdp = clamp(this.nominalGdp + 0.4, -5, 14);
      this.score += 65;
      return {
        points: 65,
        effectText: "+65 pts! Aggregate Demand Boost rehired cyclical workers (\u22120.5% unemployment)."
      };
    }
    advanceQuarter() {
      const current = this.getMetrics();
      const statuses = [current.gdpStatus, current.cpiStatus, current.unempStatus];
      const greenCount = statuses.filter((s) => s === "green").length;
      const amberCount = statuses.filter((s) => s === "amber").length;
      const redCount = statuses.filter((s) => s === "red").length;
      const basketDrift = this.sectors.reduce((acc, s) => acc + Math.abs(s.weight - s.officialWeight), 0);
      const cpiAccuracyBonus = basketDrift <= 16 ? 25 : 0;
      const quarterPoints = greenCount * 100 + amberCount * 40 + cpiAccuracyBonus;
      this.score += quarterPoints;
      let trustLost = false;
      if (redCount >= 2) {
        this.lives = Math.max(0, this.lives - 1);
        trustLost = true;
      } else if (greenCount === 3 && this.lives < this.maxLives) {
        this.lives = Math.min(this.maxLives, this.lives + 1);
      }
      if (this.lives <= 0) {
        return {
          quarterPoints,
          redCount,
          greenCount,
          trustLost,
          ended: "gameover",
          summary: "Bureau Trust reached zero after sustained red-zone imbalances."
        };
      }
      if (this.quarter >= this.maxQuarters) {
        return {
          quarterPoints,
          redCount,
          greenCount,
          trustLost,
          ended: "victory",
          summary: "You completed all 12 quarters as Chief Macroeconomic Analyst!"
        };
      }
      this.quarter += 1;
      const ev = this.getCurrentEvent();
      this.applyEventSectors(ev);
      const fiscal = FISCAL_STANCE_EFFECT[this.policy.fiscalStance];
      const rateDelta = 3.5 - this.policy.interestRate;
      const excessMoney = Math.max(0, this.policy.moneyGrowth - this.productionCapacity);
      const moneyInflationPush = excessMoney * 0.42;
      const moneyDemandPush = Math.min(this.policy.moneyGrowth - 3, 2) * 0.18;
      const targetInflation = 2 + rateDelta * 0.35 + fiscal.inflation + moneyInflationPush + ev.demandShock * 0.35 + (this.cyclicalRate < 0 ? 0.5 : 0);
      this.baseInflation = clamp(this.baseInflation * 0.42 + targetInflation * 0.58, -2, 10.5);
      const realImpulse = this.productionCapacity + rateDelta * 0.42 + fiscal.demand * 0.65 + moneyDemandPush + ev.demandShock * 0.72 - Math.max(0, this.baseInflation - 4.2) * 0.25;
      const nextRealTarget = clamp(realImpulse, -5.5, 6.5);
      const nextMeasuredCpi = clamp(
        this.baseInflation * 0.55 + this.getBasketWeightedInflation(false) * 0.45,
        -2,
        10
      );
      const nextNominal = nextRealTarget + nextMeasuredCpi + ev.nominalShock * 0.15;
      this.nominalGdp = clamp(this.nominalGdp * 0.35 + nextNominal * 0.65, -4.5, 14.5);
      const outputGap = nextRealTarget - this.productionCapacity;
      this.cyclicalRate = clamp(
        this.cyclicalRate * 0.55 - outputGap * 0.42 + ev.cyclicalShock * 0.75,
        -0.6,
        6.5
      );
      this.structuralRate = clamp(this.structuralRate + ev.structuralShock * 0.65, 1.2, 4.8);
      this.frictionalRate = clamp(this.frictionalRate * 0.8 + 2 * 0.2, 1.4, 2.8);
      const nextMetrics = this.getMetrics();
      this.history.push({
        quarter: this.quarter,
        realGdp: nextMetrics.realGdp,
        nominalGdp: nextMetrics.nominalGdp,
        cpi: nextMetrics.cpi,
        unemployment: nextMetrics.unemployment
      });
      const summary = greenCount === 3 ? `All 3 dials balanced! +${quarterPoints} pts` : trustLost ? `Warning: ${redCount} dials in red zone (\u22121 Trust). +${quarterPoints} pts` : `Quarter closed: ${greenCount}/3 green dials. +${quarterPoints} pts`;
      return {
        quarterPoints,
        redCount,
        greenCount,
        trustLost,
        ended: "none",
        summary
      };
    }
  };

  // src/main.ts
  var HIGH_SCORE_KEY = "macro_dial_high_score";
  var audio = createAudio({
    bgmVolume: 0.24,
    sfxVolume: 0.65,
    muteStorageKey: "macro_dial_muted",
    defaultSfxMinGapMs: 45
  });
  var sim = new MacroSimulation();
  var canvas = document.getElementById("gauge-canvas");
  var renderer = new GaugeDeckRenderer(canvas);
  var screen = "title";
  var highScore = 0;
  var paused = false;
  var tutorialActive = false;
  var tutorialIndex = 0;
  var seenConcepts = /* @__PURE__ */ new Set();
  var audioReady = false;
  var audioUnlocked = false;
  var selectedUtype = null;
  var caseResolved = false;
  var hudQuarter = document.getElementById("hud-quarter");
  var hudScore = document.getElementById("hud-score");
  var hudTrust = document.getElementById("hud-trust");
  var eventBadge = document.getElementById("event-badge");
  var eventText = document.getElementById("event-text");
  var toastPill = document.getElementById("toast-pill");
  var sliderRate = document.getElementById("slider-rate");
  var valRate = document.getElementById("val-rate");
  var hintRate = document.getElementById("hint-rate");
  var sliderMoney = document.getElementById("slider-money");
  var valMoney = document.getElementById("val-money");
  var hintMoney = document.getElementById("hint-money");
  var valFiscal = document.getElementById("val-fiscal");
  var capacityTag = document.getElementById("capacity-tag");
  var fiscalButtons = Array.from(document.querySelectorAll("#fiscal-buttons .fiscal-btn"));
  var btnAdvance = document.getElementById("btn-advance");
  var eqReal = document.getElementById("eq-real");
  var eqNom = document.getElementById("eq-nom");
  var eqCpi = document.getElementById("eq-cpi");
  var sectorList = document.getElementById("sector-list");
  var btnResetCpi = document.getElementById("btn-reset-cpi");
  var zonesTag = document.getElementById("zones-tag");
  var workerNameEl = document.getElementById("worker-name");
  var workerLocEl = document.getElementById("worker-loc");
  var workerStoryEl = document.getElementById("worker-story");
  var utypeButtons = Array.from(document.querySelectorAll("#unemp-type-btns .choice-btn"));
  var remedyButtons = Array.from(document.querySelectorAll("#remedy-btns .remedy-btn"));
  var caseFeedback = document.getElementById("case-feedback");
  var overlayTitle = document.getElementById("overlay-title");
  var titleHighscore = document.getElementById("title-highscore");
  var btnStart = document.getElementById("btn-start");
  var tutorialBanner = document.getElementById("tutorial-banner");
  var tutStepPill = document.getElementById("tut-step-pill");
  var tutTitle = document.getElementById("tut-title");
  var tutBody = document.getElementById("tut-body");
  var btnTutPrev = document.getElementById("btn-tut-prev");
  var btnTutNext = document.getElementById("btn-tut-next");
  var btnTutSkip = document.getElementById("btn-tut-skip");
  var overlayConcept = document.getElementById("overlay-concept");
  var conceptBadge = document.getElementById("concept-badge");
  var conceptTitle = document.getElementById("concept-title");
  var conceptSummary = document.getElementById("concept-summary");
  var conceptRealworld = document.getElementById("concept-realworld");
  var conceptTip = document.getElementById("concept-tip");
  var btnConceptOk = document.getElementById("btn-concept-ok");
  var overlayGlossary = document.getElementById("overlay-glossary");
  var glossaryGrid = document.getElementById("glossary-grid");
  var btnGlossary = document.getElementById("btn-glossary");
  var btnGlossaryClose = document.getElementById("btn-glossary-close");
  var btnTutorial = document.getElementById("btn-tutorial");
  var btnMute = document.getElementById("btn-mute");
  var overlayEnd = document.getElementById("overlay-end");
  var endBadge = document.getElementById("end-badge");
  var endTitle = document.getElementById("end-title");
  var endSummary = document.getElementById("end-summary");
  var endScore = document.getElementById("end-score");
  var endCases = document.getElementById("end-cases");
  var endZones = document.getElementById("end-zones");
  var endGrade = document.getElementById("end-grade");
  var btnRestart = document.getElementById("btn-restart");
  var panelPolicy = document.getElementById("panel-policy");
  var panelCpi = document.getElementById("panel-cpi");
  var panelLabor = document.getElementById("panel-labor");
  var mobileTabBtns = Array.from(document.querySelectorAll(".mobile-tab-btn"));
  function getCurrentWorkerCase() {
    const idx = (sim.quarter - 1) % WORKER_CASES.length;
    return WORKER_CASES[idx];
  }
  function unlockAndStartAudio() {
    if (!audioUnlocked) {
      audioUnlocked = true;
      audio.unlock();
    }
    if (audioReady && !audio.isMuted()) {
      audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
    }
  }
  function playSfx(key) {
    if (!audioReady || audio.isMuted()) return;
    audio.playSfx(key);
  }
  function updateMuteButton() {
    btnMute.textContent = audio.isMuted() ? "Sound: OFF" : "Sound: ON";
  }
  function showToast(msg) {
    toastPill.textContent = msg;
  }
  function triggerConcept(conceptId) {
    if (seenConcepts.has(conceptId) || tutorialActive) return;
    const data = CONCEPT_POPUPS[conceptId];
    if (!data) return;
    seenConcepts.add(conceptId);
    conceptBadge.textContent = data.badge;
    conceptTitle.textContent = data.title;
    conceptSummary.textContent = data.summary;
    conceptRealworld.textContent = data.realWorld;
    conceptTip.textContent = data.tip;
    overlayConcept.classList.remove("hidden");
    playSfx("popup");
  }
  function clearTutorialHighlights() {
    panelPolicy.classList.remove("highlight-ring");
    panelCpi.classList.remove("highlight-ring");
    panelLabor.classList.remove("highlight-ring");
  }
  function renderTutorial() {
    clearTutorialHighlights();
    if (!tutorialActive) {
      tutorialBanner.classList.add("hidden");
      return;
    }
    const step = TUTORIAL_STEPS[tutorialIndex];
    tutStepPill.textContent = `GUIDE ${tutorialIndex + 1}/${TUTORIAL_STEPS.length}`;
    tutTitle.textContent = step.title;
    tutBody.textContent = `${step.body} ${step.actionHint}`;
    btnTutPrev.style.display = tutorialIndex === 0 ? "none" : "inline-flex";
    btnTutNext.textContent = tutorialIndex === TUTORIAL_STEPS.length - 1 ? "Done" : "Next \u2192";
    if (step.highlight === "policy") {
      panelPolicy.classList.add("highlight-ring");
      selectMobileTab("policy");
    } else if (step.highlight === "cpi") {
      panelCpi.classList.add("highlight-ring");
      selectMobileTab("cpi");
    } else if (step.highlight === "labor") {
      panelLabor.classList.add("highlight-ring");
      selectMobileTab("labor");
    }
    tutorialBanner.classList.remove("hidden");
  }
  function selectMobileTab(tab) {
    mobileTabBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });
    panelPolicy.classList.toggle("mobile-active", tab === "policy");
    panelCpi.classList.toggle("mobile-active", tab === "cpi");
    panelLabor.classList.toggle("mobile-active", tab === "labor");
  }
  function renderGlossary() {
    glossaryGrid.innerHTML = "";
    for (const item of GLOSSARY_TERMS) {
      const div = document.createElement("div");
      div.className = "glossary-item";
      div.innerHTML = `
      <span class="glossary-cat">${item.category}</span>
      <div class="glossary-term">${item.term}</div>
      <div class="glossary-def">${item.definition}</div>
      <div class="glossary-ex">Example: ${item.example}</div>
    `;
      glossaryGrid.appendChild(div);
    }
  }
  function renderCpiBasket() {
    const m = sim.getMetrics();
    eqReal.textContent = `${m.realGdp >= 0 ? "+" : ""}${m.realGdp.toFixed(1)}%`;
    eqNom.textContent = `${m.nominalGdp >= 0 ? "+" : ""}${m.nominalGdp.toFixed(1)}%`;
    eqCpi.textContent = `${m.cpi.toFixed(1)}%`;
    sectorList.innerHTML = "";
    for (const s of sim.sectors) {
      const row = document.createElement("div");
      row.className = "sector-item";
      const priceClass = s.priceChange >= 4 ? "hot" : s.priceChange <= 0.5 ? "cool" : "";
      const sign = s.priceChange >= 0 ? "+" : "";
      row.innerHTML = `
      <div class="sector-top">
        <span>${s.label}</span>
        <div class="sector-meta">
          <span class="price-chip ${priceClass}">Price ${sign}${s.priceChange.toFixed(1)}%</span>
          <strong>${s.weight}%</strong>
        </div>
      </div>
      <input type="range" min="5" max="70" step="1" value="${s.weight}" data-sector="${s.id}" aria-label="${s.label} weight">
    `;
      const input = row.querySelector("input");
      input.addEventListener("input", () => {
        unlockAndStartAudio();
        sim.setSectorWeight(s.id, Number(input.value));
        playSfx("slider");
        refreshUI();
        triggerConcept("cpi_basket");
      });
      sectorList.appendChild(row);
    }
  }
  function renderWorkerCase() {
    const wc = getCurrentWorkerCase();
    zonesTag.textContent = `Enterprise Zones: ${sim.enterpriseZones}`;
    workerNameEl.textContent = wc.name;
    workerLocEl.textContent = `${wc.role} \u2022 ${wc.location}`;
    workerStoryEl.textContent = wc.story;
    utypeButtons.forEach((btn) => {
      const ut = btn.dataset.utype;
      btn.disabled = caseResolved;
      btn.classList.remove("selected", "correct", "wrong");
      if (caseResolved) {
        if (ut === wc.correctType) btn.classList.add("correct");
        else if (ut === selectedUtype) btn.classList.add("wrong");
      } else if (ut === selectedUtype) {
        btn.classList.add("selected");
      }
    });
    remedyButtons.forEach((btn) => {
      const rem = btn.dataset.remedy;
      btn.disabled = caseResolved || selectedUtype === null;
      btn.classList.remove("correct", "wrong");
      if (caseResolved) {
        if (rem === wc.correctRemedy) btn.classList.add("correct");
      }
    });
    if (!caseResolved) {
      caseFeedback.style.display = "none";
    }
  }
  function refreshUI() {
    const m = sim.getMetrics();
    const yr = Math.ceil(sim.quarter / 4);
    const qInYr = (sim.quarter - 1) % 4 + 1;
    hudQuarter.textContent = `Y${yr} Q${qInYr} / ${sim.maxQuarters}`;
    hudScore.textContent = String(sim.score);
    hudTrust.textContent = "\u2605".repeat(sim.lives) + "\u2606".repeat(sim.maxLives - sim.lives);
    const ev = sim.getCurrentEvent();
    eventBadge.textContent = `Q${sim.quarter} \u2022 ${ev.category.toUpperCase()}`;
    eventBadge.className = "event-badge";
    if (ev.category === "fiscal" || ev.category === "supply") eventBadge.classList.add("warn");
    if (ev.category === "demand" && ev.demandShock < 0) eventBadge.classList.add("danger");
    eventText.innerHTML = `<strong>${ev.title}:</strong> ${ev.headline}`;
    capacityTag.textContent = `Capacity: ${m.productionCapacity.toFixed(1)}%`;
    sliderRate.value = String(sim.policy.interestRate);
    valRate.textContent = `${sim.policy.interestRate.toFixed(1)}%`;
    valRate.className = "val-readout" + (sim.policy.interestRate >= 6.5 ? " warn" : "");
    if (m.cpi > 3.5 && sim.policy.interestRate < 4.5) {
      hintRate.textContent = "Inflation is running hot \u2014 try raising Interest Rates to cool spending!";
      hintRate.className = "control-hint danger";
    } else if (m.unemployment > 6.5 && sim.policy.interestRate > 3) {
      hintRate.textContent = "Unemployment is high \u2014 lowering rates helps businesses borrow and hire.";
      hintRate.className = "control-hint danger";
    } else {
      hintRate.textContent = "Raise rates to cool inflation; lower rates to boost jobs & GDP.";
      hintRate.className = "control-hint";
    }
    sliderMoney.value = String(sim.policy.moneyGrowth);
    valMoney.textContent = `${sim.policy.moneyGrowth.toFixed(1)}%`;
    const excessMoney = sim.policy.moneyGrowth - (m.productionCapacity + 1.2);
    if (excessMoney > 0.5) {
      valMoney.className = "val-readout danger";
      hintMoney.textContent = "Warning: Printing money faster than real production fuels inflation!";
      hintMoney.className = "control-hint danger";
    } else {
      valMoney.className = "val-readout";
      hintMoney.textContent = "Balanced near real production capacity.";
      hintMoney.className = "control-hint";
    }
    valFiscal.textContent = FISCAL_STANCE_EFFECT[sim.policy.fiscalStance].label;
    fiscalButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fiscal === sim.policy.fiscalStance);
    });
    btnAdvance.textContent = sim.quarter === sim.maxQuarters ? "Finish Term & View Report \u2192" : `Advance to Q${sim.quarter + 1} \u2192`;
    renderCpiBasket();
    renderWorkerCase();
    syncWindowGameState();
  }
  function showEndModal(victory) {
    screen = victory ? "victory" : "gameover";
    if (sim.score > highScore) {
      highScore = sim.score;
      saveState(HIGH_SCORE_KEY, highScore).catch(() => {
      });
    }
    endBadge.textContent = victory ? "3-Year Term Complete" : "Bureau Confidence Lost";
    endTitle.textContent = victory ? "Chief Economist Report Card" : "Economic Crisis Debrief";
    endSummary.textContent = victory ? "Great work steering Real GDP, CPI Inflation, and Unemployment through real-world shocks!" : "Two or more dials stayed in the red danger zone too long. Try cooling inflation early with interest rates and matching labor remedies!";
    endScore.textContent = String(sim.score);
    endCases.textContent = `${sim.casesSolved}/${sim.maxQuarters}`;
    endZones.textContent = String(sim.enterpriseZones);
    const grade = !victory ? "Grade: C \u2014 Keep an eye on excess money printing and red-zone alerts!" : sim.score >= 3400 ? "Grade: S (Master Macroeconomic Analyst) \u2014 Textbook soft landing!" : sim.score >= 2600 ? "Grade: A (Senior Bureau Director) \u2014 Strong price & job stability!" : "Grade: B (Policy Analyst) \u2014 Solid stewardship through tricky shocks!";
    endGrade.textContent = grade;
    overlayEnd.classList.remove("hidden");
    playSfx(victory ? "victory" : "warning");
    syncWindowGameState();
  }
  function startNewGame(showGuide = false) {
    unlockAndStartAudio();
    sim.reset();
    selectedUtype = null;
    caseResolved = false;
    screen = "playing";
    seenConcepts = /* @__PURE__ */ new Set();
    document.body.classList.remove("screen-title");
    overlayTitle.classList.add("hidden");
    overlayEnd.classList.add("hidden");
    overlayConcept.classList.add("hidden");
    overlayGlossary.classList.add("hidden");
    showToast("Q1 Active");
    playSfx("advance");
    if (showGuide) {
      tutorialActive = true;
      tutorialIndex = 0;
      renderTutorial();
    } else {
      tutorialActive = false;
      renderTutorial();
    }
    renderer.resize();
    renderer.snapTo(sim.getMetrics());
    refreshUI();
  }
  function handleAdvanceQuarter() {
    if (screen !== "playing") return;
    unlockAndStartAudio();
    const result = sim.advanceQuarter();
    showToast(result.summary);
    if (result.ended === "victory") {
      refreshUI();
      showEndModal(true);
      return;
    }
    if (result.ended === "gameover") {
      refreshUI();
      showEndModal(false);
      return;
    }
    selectedUtype = null;
    caseResolved = false;
    playSfx(result.trustLost ? "warning" : result.greenCount === 3 ? "success" : "advance");
    refreshUI();
    const ev = sim.getCurrentEvent();
    if (ev.conceptId) {
      triggerConcept(ev.conceptId);
    }
  }
  btnStart.addEventListener("click", (e) => {
    e.stopPropagation();
    startNewGame(true);
  });
  overlayTitle.addEventListener("click", () => {
    if (screen === "title") startNewGame(true);
  });
  btnRestart.addEventListener("click", () => startNewGame(false));
  sliderRate.addEventListener("input", () => {
    unlockAndStartAudio();
    sim.policy.interestRate = Number(sliderRate.value);
    playSfx("slider");
    refreshUI();
    if (sim.policy.interestRate >= 6) {
      triggerConcept("interest_rates");
    }
  });
  sliderMoney.addEventListener("input", () => {
    unlockAndStartAudio();
    sim.policy.moneyGrowth = Number(sliderMoney.value);
    playSfx("slider");
    refreshUI();
    if (sim.policy.moneyGrowth >= 6.5) {
      triggerConcept("printing_money");
    }
  });
  fiscalButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      unlockAndStartAudio();
      sim.policy.fiscalStance = btn.dataset.fiscal;
      playSfx("click");
      refreshUI();
      if (sim.policy.fiscalStance === "surge") {
        triggerConcept("fiscal_spike");
      }
    });
  });
  btnResetCpi.addEventListener("click", () => {
    unlockAndStartAudio();
    sim.resetOfficialBasket();
    playSfx("click");
    showToast("Official CPI Basket restored");
    refreshUI();
  });
  utypeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (caseResolved) return;
      unlockAndStartAudio();
      selectedUtype = btn.dataset.utype;
      playSfx("click");
      renderWorkerCase();
      triggerConcept("unemployment_types");
    });
  });
  remedyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (caseResolved || !selectedUtype) return;
      unlockAndStartAudio();
      const chosenRemedy = btn.dataset.remedy;
      const wc = getCurrentWorkerCase();
      const isCorrect = selectedUtype === wc.correctType && chosenRemedy === wc.correctRemedy;
      caseResolved = true;
      const outcome = sim.applyWorkerRemedy(chosenRemedy, isCorrect);
      caseFeedback.style.display = "block";
      caseFeedback.className = isCorrect ? "case-feedback" : "case-feedback wrong";
      caseFeedback.innerHTML = `<strong>${isCorrect ? "Spot On!" : "Not Quite \u2014 "}</strong> ${wc.explanation} <br><em>${outcome.effectText}</em>`;
      showToast(isCorrect ? `Case Solved! +${outcome.points} pts` : "Case Reviewed (+10 pts)");
      playSfx(isCorrect ? "success" : "warning");
      refreshUI();
      if (chosenRemedy === "enterprise_zone" && isCorrect) {
        triggerConcept("enterprise_zones");
      }
    });
  });
  btnAdvance.addEventListener("click", handleAdvanceQuarter);
  btnTutPrev.addEventListener("click", () => {
    unlockAndStartAudio();
    tutorialIndex = Math.max(0, tutorialIndex - 1);
    playSfx("click");
    renderTutorial();
  });
  btnTutNext.addEventListener("click", () => {
    unlockAndStartAudio();
    playSfx("click");
    if (tutorialIndex < TUTORIAL_STEPS.length - 1) {
      tutorialIndex += 1;
      renderTutorial();
    } else {
      tutorialActive = false;
      renderTutorial();
      renderer.resize();
      showToast("Your turn! Adjust levers & advance Q1");
    }
  });
  btnTutSkip.addEventListener("click", () => {
    unlockAndStartAudio();
    tutorialActive = false;
    playSfx("click");
    renderTutorial();
    renderer.resize();
  });
  btnTutorial.addEventListener("click", () => {
    unlockAndStartAudio();
    if (screen === "title") {
      startNewGame(true);
      return;
    }
    tutorialActive = true;
    tutorialIndex = 0;
    playSfx("popup");
    renderTutorial();
    renderer.resize();
  });
  btnConceptOk.addEventListener("click", () => {
    overlayConcept.classList.add("hidden");
    playSfx("click");
  });
  btnGlossary.addEventListener("click", () => {
    unlockAndStartAudio();
    overlayGlossary.classList.remove("hidden");
    playSfx("popup");
  });
  btnGlossaryClose.addEventListener("click", () => {
    overlayGlossary.classList.add("hidden");
    playSfx("click");
  });
  btnMute.addEventListener("click", () => {
    unlockAndStartAudio();
    audio.toggleMute();
    updateMuteButton();
    if (!audio.isMuted() && audioReady) {
      audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 300 });
    }
  });
  mobileTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      unlockAndStartAudio();
      playSfx("click");
      selectMobileTab(btn.dataset.tab);
    });
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      overlayConcept.classList.add("hidden");
      overlayGlossary.classList.add("hidden");
      if (tutorialActive) {
        tutorialActive = false;
        renderTutorial();
        renderer.resize();
      }
      return;
    }
    if (screen === "title" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      startNewGame(true);
      return;
    }
    if (e.key === "g" || e.key === "G") {
      if (screen === "playing") {
        overlayGlossary.classList.toggle("hidden");
      }
      return;
    }
    if (e.key === "m" || e.key === "M") {
      audio.toggleMute();
      updateMuteButton();
      return;
    }
    if (screen !== "playing") return;
    const modalVisible = !overlayConcept.classList.contains("hidden") || !overlayGlossary.classList.contains("hidden");
    if (modalVisible) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        overlayConcept.classList.add("hidden");
        overlayGlossary.classList.add("hidden");
      }
      return;
    }
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      e.preventDefault();
      unlockAndStartAudio();
      sim.policy.interestRate = Math.min(10, Math.round((sim.policy.interestRate + 0.5) * 2) / 2);
      playSfx("slider");
      refreshUI();
    } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      e.preventDefault();
      unlockAndStartAudio();
      sim.policy.interestRate = Math.max(0, Math.round((sim.policy.interestRate - 0.5) * 2) / 2);
      playSfx("slider");
      refreshUI();
    } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      e.preventDefault();
      unlockAndStartAudio();
      sim.policy.moneyGrowth = Math.min(12, Math.round((sim.policy.moneyGrowth + 0.5) * 2) / 2);
      playSfx("slider");
      refreshUI();
    } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
      e.preventDefault();
      unlockAndStartAudio();
      sim.policy.moneyGrowth = Math.max(0, Math.round((sim.policy.moneyGrowth - 0.5) * 2) / 2);
      playSfx("slider");
      refreshUI();
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      handleAdvanceQuarter();
    }
  });
  window.addEventListener("resize", () => {
    renderer.resize();
    renderer.render(sim.getMetrics(), sim.history, tutorialActive && TUTORIAL_STEPS[tutorialIndex]?.highlight === "dials");
  });
  var gameState = {
    screen: "title",
    score: 0,
    highScore: 0,
    lives: 5,
    maxLives: 5,
    quarter: 1,
    maxQuarters: 12,
    metrics: sim.getMetrics(),
    policy: { ...sim.policy },
    player: {
      x: 0,
      y: 0,
      score: 0,
      trust: 5,
      casesSolved: 0,
      enterpriseZones: 0
    }
  };
  function syncWindowGameState() {
    const m = sim.getMetrics();
    gameState.screen = screen === "victory" ? "gameover" : screen;
    gameState.score = sim.score;
    gameState.highScore = Math.max(highScore, sim.score);
    gameState.lives = sim.lives;
    gameState.quarter = sim.quarter;
    gameState.metrics = m;
    gameState.policy = { ...sim.policy };
    gameState.player.score = sim.score;
    gameState.player.trust = sim.lives;
    gameState.player.casesSolved = sim.casesSolved;
    gameState.player.enterpriseZones = sim.enterpriseZones;
  }
  window.game = {
    state: gameState,
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      const m = sim.getMetrics();
      for (let i = 0; i < steps; i++) {
        renderer.step(dt, m, screen === "title");
      }
      renderer.render(m, sim.history, tutorialActive && TUTORIAL_STEPS[tutorialIndex]?.highlight === "dials");
      syncWindowGameState();
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    startGame() {
      startNewGame(false);
    },
    advanceQuarter() {
      handleAdvanceQuarter();
    }
  };
  var lastTime = performance.now();
  function loop(now) {
    const dt = Math.min((now - lastTime) / 1e3, 0.05);
    lastTime = now;
    if (!paused) {
      const m = sim.getMetrics();
      renderer.step(dt, m, screen === "title");
      renderer.render(m, sim.history, tutorialActive && TUTORIAL_STEPS[tutorialIndex]?.highlight === "dials");
    }
    requestAnimationFrame(loop);
  }
  async function init() {
    renderGlossary();
    updateMuteButton();
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    renderer.resize();
    refreshUI();
    try {
      const savedHigh = await loadState(HIGH_SCORE_KEY, 0);
      if (Number.isFinite(savedHigh) && savedHigh > 0) {
        highScore = savedHigh;
        titleHighscore.textContent = `Best Stability Score: ${highScore}`;
        syncWindowGameState();
      }
    } catch {
    }
    audio.load({
      bgm: "assets/audio/bureau_bgm.mp3",
      click: "assets/audio/sfx_click.wav",
      slider: "assets/audio/sfx_slider.wav",
      advance: "assets/audio/sfx_advance.wav",
      success: "assets/audio/sfx_success.wav",
      warning: "assets/audio/sfx_warning.wav",
      popup: "assets/audio/sfx_popup.wav",
      victory: "assets/audio/sfx_victory.wav"
    }).then(() => {
      audioReady = true;
      if (audioUnlocked && !audio.isMuted()) {
        audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
      }
    }).catch(() => {
    });
    requestAnimationFrame(loop);
  }
  init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9nYXVnZXMudHMiLCAiLi4vc3JjL3NpbS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IENvbmNlcHRQb3B1cCwgR2xvc3NhcnlUZXJtLCBNYWNyb0V2ZW50LCBUdXRvcmlhbFN0ZXAsIFdvcmtlckNhc2UgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHRpdGxlOiAnV2VsY29tZSB0byB0aGUgQ2VudHJhbCBTdGF0aXN0aWNzIEJ1cmVhdSEnLFxuICAgIGJvZHk6ICdZb3UgYXJlIHRoZSBDaGllZiBNYWNyb2Vjb25vbWljIEFuYWx5c3QuIFlvdXIgbWlzc2lvbiBpcyB0byBrZWVwIHRoZSBuYXRpb25cXCdzIHRocmVlIG1haW4gZGlhbHNcdTIwMTRSZWFsIEdEUCBHcm93dGgsIENQSSBJbmZsYXRpb24sIGFuZCBVbmVtcGxveW1lbnRcdTIwMTRpbnNpZGUgdGhlaXIgZ3JlZW4gdGFyZ2V0IHpvbmVzIGFjcm9zcyAxMiBxdWFydGVycyAoMyB5ZWFycykuJyxcbiAgICBoaWdobGlnaHQ6ICdkaWFscycsXG4gICAgYWN0aW9uSGludDogJ0dyZWVuIHpvbmVzIGVhcm4gZnVsbCBTdGFiaWxpdHkgUG9pbnRzLiBUd28gb3IgbW9yZSByZWQgZGlhbHMgYXQgcXVhcnRlci1lbmQgY29zdCAxIEJ1cmVhdSBUcnVzdCBzdGFyISdcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnQ2VudHJhbCBCYW5rICYgRmlzY2FsIFBvbGljeSBMZXZlcnMnLFxuICAgIGJvZHk6ICdVc2UgdGhlIEludGVyZXN0IFJhdGUgc2xpZGVyIHRvIGNvb2wgb3ZlcmhlYXRpbmcgaW5mbGF0aW9uIChyYWlzZSByYXRlcykgb3IgYm9vc3QgYSBzbG93IGVjb25vbXkgKGxvd2VyIHJhdGVzKS4gV2F0Y2ggTW9uZXkgU3VwcGx5IGNhcmVmdWxseTogcHJpbnRpbmcgbW9uZXkgZmFzdGVyIHRoYW4gZmFjdG9yaWVzIGNhbiBtYWtlIHJlYWwgZ29vZHMgZnVlbHMgaW5mbGF0aW9uIHdpdGhvdXQgY3JlYXRpbmcgcmVhbCBvdXRwdXQhJyxcbiAgICBoaWdobGlnaHQ6ICdwb2xpY3knLFxuICAgIGFjdGlvbkhpbnQ6ICdBZGp1c3QgSW50ZXJlc3QgUmF0ZSwgTW9uZXkgU3VwcGx5LCBvciBGaXNjYWwgU3RhbmNlIGJlZm9yZSBhZHZhbmNpbmcgZWFjaCBxdWFydGVyLidcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnQ1BJIFNob3BwaW5nLUJhc2tldCBXZWlnaHRzJyxcbiAgICBib2R5OiAnVGhlIENvbnN1bWVyIFByaWNlIEluZGV4IChDUEkpIHRyYWNrcyBldmVyeWRheSBob3VzZWhvbGQgY29zdHM6IEhvdXNpbmcsIEZvb2QsIEVuZXJneSwgYW5kIENhcmUuIEFkanVzdCBiYXNrZXQgd2VpZ2h0cyB0byBzZWUgaG93IHByaWNlIHNwaWtlcyBhZmZlY3QgbWVhc3VyZWQgaW5mbGF0aW9uIGFuZCBzZXBhcmF0ZSBSZWFsIEdEUCBncm93dGggZnJvbSBOb21pbmFsIHByaWNlIGhpa2VzLicsXG4gICAgaGlnaGxpZ2h0OiAnY3BpJyxcbiAgICBhY3Rpb25IaW50OiAnUmVhbCBHRFAgPSBOb21pbmFsIEdEUCBcdTIyMTIgQ1BJIEluZmxhdGlvbi4gVHJ5IHR3ZWFraW5nIHdlaWdodHMgb3IgY2xpY2tpbmcgT2ZmaWNpYWwgQmFza2V0LidcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnTGFib3IgTWFya2V0IERlc2sgJiBUYXJnZXRlZCBSZW1lZGllcycsXG4gICAgYm9keTogJ0V2ZXJ5IHF1YXJ0ZXIsIGEgd29ya2VyIGNhc2UgYXJyaXZlcy4gQ2xhc3NpZnkgd2hldGhlciB0aGUgam9iIGxvc3MgaXMgRnJpY3Rpb25hbCwgU3RydWN0dXJhbCwgb3IgQ3ljbGljYWxcdTIwMTR0aGVuIHBpY2sgdGhlIG1hdGNoaW5nIHJlbWVkeSwgaW5jbHVkaW5nIFJlZ2lvbmFsIEVudGVycHJpc2UgWm9uZXMgd2l0aCB0YXggaW5jZW50aXZlcyBmb3Igc3RydWN0dXJhbCBkZWNsaW5lIScsXG4gICAgaGlnaGxpZ2h0OiAnbGFib3InLFxuICAgIGFjdGlvbkhpbnQ6ICdTb2x2ZSB0aGUgd29ya2VyIGNhc2UgZWFjaCBxdWFydGVyIGZvciBib251cyBwb2ludHMgYW5kIGxhc3RpbmcgZWNvbm9taWMgaW1wcm92ZW1lbnRzLidcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfUE9QVVBTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0UG9wdXA+ID0ge1xuICByZWFsX3ZzX25vbWluYWw6IHtcbiAgICBpZDogJ3JlYWxfdnNfbm9taW5hbCcsXG4gICAgdGl0bGU6ICdOb21pbmFsIEdEUCB2cy4gUmVhbCBHRFAnLFxuICAgIGJhZGdlOiAnQ29yZSBDb25jZXB0JyxcbiAgICBzdW1tYXJ5OiAnTm9taW5hbCBHRFAgY291bnRzIHRvdGFsIGRvbGxhcnMgc3BlbnQgYXQgdG9kYXlcXCdzIHByaWNlcy4gSWYgcHJpY2VzIGRvdWJsZSB3aGlsZSBmYWN0b3JpZXMgbWFrZSB0aGUgZXhhY3Qgc2FtZSBudW1iZXIgb2YgcGl6emFzIGFuZCBiaWtlcywgTm9taW5hbCBHRFAgbG9va3MgaHVnZVx1MjAxNGV2ZW4gdGhvdWdoIG5vdGhpbmcgZXh0cmEgd2FzIHByb2R1Y2VkISBSZWFsIEdEUCBzdWJ0cmFjdHMgaW5mbGF0aW9uIHNvIHlvdSBzZWUgdHJ1ZSBwcm9kdWN0aW9uIGdyb3d0aC4nLFxuICAgIHJlYWxXb3JsZDogJ1RoaW5rIG9mIGEgbGVtb25hZGUgc3RhbmQ6IGlmIHlvdSBzZWxsIDEwIGN1cHMgYXQgJDIgaW5zdGVhZCBvZiAkMSwgeW91ciByZXZlbnVlIGRvdWJsZWRcdTIwMTRidXQgeW91IGRpZG5cXCd0IGFjdHVhbGx5IG1ha2UgbW9yZSBsZW1vbmFkZS4nLFxuICAgIHRpcDogJ1dhdGNoIGJvdGggbnVtYmVycyB1bmRlciB0aGUgUmVhbCBHRFAgZGlhbDogUmVhbCBHRFAgXHUyMjQ4IE5vbWluYWwgR0RQIFx1MjIxMiBDUEkgSW5mbGF0aW9uLidcbiAgfSxcbiAgY3BpX2Jhc2tldDoge1xuICAgIGlkOiAnY3BpX2Jhc2tldCcsXG4gICAgdGl0bGU6ICdUaGUgQ1BJIFNob3BwaW5nIEJhc2tldCcsXG4gICAgYmFkZ2U6ICdJbmZsYXRpb24gVG9vbCcsXG4gICAgc3VtbWFyeTogJ1RvIG1lYXN1cmUgaW5mbGF0aW9uIGZhaXJseSwgZWNvbm9taXN0cyB0cmFjayBhIHR5cGljYWwgZmFtaWx5XFwncyBcInNob3BwaW5nIGJhc2tldFwiIG9mIEhvdXNpbmcsIEZvb2QsIEVuZXJneSwgYW5kIEhlYWx0aGNhcmUvRWR1Y2F0aW9uLiBCZWNhdXNlIGZhbWlsaWVzIHNwZW5kIG1vcmUgb24gSG91c2luZyB0aGFuIG9uIGdhcywgSG91c2luZyBjYXJyaWVzIGEgbGFyZ2VyIHdlaWdodCBpbiB0aGUgb2ZmaWNpYWwgYmFza2V0LicsXG4gICAgcmVhbFdvcmxkOiAnVGhlIFUuUy4gQnVyZWF1IG9mIExhYm9yIFN0YXRpc3RpY3Mgc3VydmV5cyB0aG91c2FuZHMgb2YgaG91c2Vob2xkcyBldmVyeSB5ZWFyIHRvIHVwZGF0ZSBob3cgbXVjaCBlYWNoIGNhdGVnb3J5IHdlaWdocyBpbiB0aGUgQ1BJLicsXG4gICAgdGlwOiAnS2VlcCB5b3VyIGJhc2tldCBiYWxhbmNlZCBuZWFyIHJlYWwgaG91c2Vob2xkIHNwZW5kaW5nIHNvIHlvdXIgQ1BJIHJlYWRvdXQgc3RheXMgYWNjdXJhdGUhJ1xuICB9LFxuICBwcmludGluZ19tb25leToge1xuICAgIGlkOiAncHJpbnRpbmdfbW9uZXknLFxuICAgIHRpdGxlOiAnV2h5IFByaW50aW5nIFRvbyBNdWNoIE1vbmV5IEZ1ZWxzIEluZmxhdGlvbicsXG4gICAgYmFkZ2U6ICdNb25ldGFyeSBQb2xpY3knLFxuICAgIHN1bW1hcnk6ICdXaGVuIHRoZSBNb25leSBTdXBwbHkgZ3Jvd3MgbXVjaCBmYXN0ZXIgdGhhbiBmYWN0b3JpZXMgYW5kIHdvcmtlcnMgY2FuIGFjdHVhbGx5IHByb2R1Y2UgZ29vZHMsIFwidG9vIG1hbnkgZG9sbGFycyBjaGFzZSB0b28gZmV3IGdvb2RzLlwiIFN0b3JlcyByYWlzZSBwcmljZXMgaW5zdGVhZCBvZiBtYWtpbmcgbW9yZSBwcm9kdWN0cywgcHVzaGluZyBDUEkgSW5mbGF0aW9uIGludG8gdGhlIHJlZCBvdmVyaGVhdGluZyB6b25lLicsXG4gICAgcmVhbFdvcmxkOiAnSGlzdG9yaWNhbGx5LCBjb3VudHJpZXMgdGhhdCBwcmludGVkIG1vbmV5IHJhcGlkbHkgdG8gY292ZXIgYmlsbHMgc2F3IGdyb2NlcnkgcHJpY2VzIGNsaW1iIGV2ZXJ5IHdlZWsgd2hpbGUgd29ya2Vyc1xcJyBwYXljaGVja3MgYm91Z2h0IGxlc3MuJyxcbiAgICB0aXA6ICdLZWVwIE1vbmV5IFN1cHBseSBHcm93dGggY2xvc2UgdG8gUmVhbCBQcm9kdWN0aW9uIENhcGFjaXR5ICh+M1x1MjAxMzQlKSB1bmxlc3MgZmlnaHRpbmcgYSBkZWVwIHNsdW1wLidcbiAgfSxcbiAgaW50ZXJlc3RfcmF0ZXM6IHtcbiAgICBpZDogJ2ludGVyZXN0X3JhdGVzJyxcbiAgICB0aXRsZTogJ0ludGVyZXN0IFJhdGUgSGlrZXMgQ29vbCBPdmVyaGVhdGluZycsXG4gICAgYmFkZ2U6ICdDZW50cmFsIEJhbmsnLFxuICAgIHN1bW1hcnk6ICdXaGVuIHRoZSBlY29ub215IG92ZXJoZWF0cyBhbmQgaW5mbGF0aW9uIGNsaW1icyBhYm92ZSA0JSwgcmFpc2luZyB0aGUgQ2VudHJhbCBCYW5rIEludGVyZXN0IFJhdGUgbWFrZXMgbG9hbnMgZm9yIGNhcnMsIGhvbWVzLCBhbmQgYnVzaW5lc3MgZXhwYW5zaW9uIHByaWNpZXIuIFNwZW5kaW5nIGNvb2xzIGRvd24sIGJyaW5naW5nIGluZmxhdGlvbiBzYWZlbHkgYmFjayB0b3dhcmQgdGhlIH4yJSB0YXJnZXQuJyxcbiAgICByZWFsV29ybGQ6ICdDZW50cmFsIGJhbmtzIGxpa2UgdGhlIEZlZGVyYWwgUmVzZXJ2ZSBhZGp1c3QgaW50ZXJlc3QgcmF0ZXMgZWlnaHQgdGltZXMgYSB5ZWFyIHRvIGJhbGFuY2Ugc3RlYWR5IHByaWNlcyB3aXRoIGhlYWx0aHkgZW1wbG95bWVudC4nLFxuICAgIHRpcDogJ1JhaXNlIHJhdGVzIGdlbnRseSB3aGVuIENQSSA+IDMuNSU7IGxvd2VyIHJhdGVzIHdoZW4gVW5lbXBsb3ltZW50ID4gNiUgYW5kIGluZmxhdGlvbiBpcyBjYWxtLidcbiAgfSxcbiAgZmlzY2FsX3NwaWtlOiB7XG4gICAgaWQ6ICdmaXNjYWxfc3Bpa2UnLFxuICAgIHRpdGxlOiAnU3VkZGVuIEZpc2NhbCBTdGltdWx1cyBTcGVuZGluZyBTcGlrZSEnLFxuICAgIGJhZGdlOiAnRmlzY2FsIFBvbGljeScsXG4gICAgc3VtbWFyeTogJ0xhd21ha2VycyBqdXN0IHBhc3NlZCBhIG1ham9yIHNwZW5kaW5nIHBhY2thZ2UhIFN1ZGRlbiBmaXNjYWwgc3RpbXVsdXMgaW5qZWN0cyBiaWxsaW9ucyBpbnRvIGNvbnN0cnVjdGlvbiwgcGF5Y2hlY2tzLCBhbmQgb3JkZXJzXHUyMDE0Ym9vc3RpbmcgR0RQIGFuZCBqb2JzIGZhc3QsIGJ1dCBhbHNvIHJpc2tpbmcgb3ZlcmhlYXRpbmcgaW5mbGF0aW9uIGlmIGZhY3RvcmllcyBhcmUgYWxyZWFkeSBuZWFyIGZ1bGwgY2FwYWNpdHkuJyxcbiAgICByZWFsV29ybGQ6ICdMYXJnZSBnb3Zlcm5tZW50IGluZnJhc3RydWN0dXJlIGJpbGxzIG9yIHN0aW11bHVzIGNoZWNrcyBjYW4gcXVpY2tseSBsaWZ0IGEgc2x1Z2dpc2ggZWNvbm9teSwgb3IgcHVzaCBhIGJvb21pbmcgb25lIGludG8gaW5mbGF0aW9uLicsXG4gICAgdGlwOiAnQ291bnRlciBhIHN1ZGRlbiBzdGltdWx1cyBzdXJnZSBieSByYWlzaW5nIEludGVyZXN0IFJhdGVzIG9yIHNoaWZ0aW5nIEZpc2NhbCBTdGFuY2UgYmFjayB0b3dhcmQgQmFsYW5jZWQuJ1xuICB9LFxuICB1bmVtcGxveW1lbnRfdHlwZXM6IHtcbiAgICBpZDogJ3VuZW1wbG95bWVudF90eXBlcycsXG4gICAgdGl0bGU6ICdUaHJlZSBUeXBlcyBvZiBVbmVtcGxveW1lbnQnLFxuICAgIGJhZGdlOiAnTGFib3IgTWFya2V0JyxcbiAgICBzdW1tYXJ5OiAnTm90IGFsbCB1bmVtcGxveW1lbnQgaGFzIHRoZSBzYW1lIGNhdXNlISBGcmljdGlvbmFsIGhhcHBlbnMgbmF0dXJhbGx5IHdoaWxlIHBlb3BsZSBzd2l0Y2ggam9icy4gU3RydWN0dXJhbCBoYXBwZW5zIHdoZW4gc2tpbGxzIG5vIGxvbmdlciBtYXRjaCBuZXcgdGVjaG5vbG9neSBvciBpbmR1c3RyaWVzLiBDeWNsaWNhbCBoYXBwZW5zIHdoZW4gYSByZWNlc3Npb24gc2xvd3Mgc3BlbmRpbmcgYWNyb3NzIHRoZSB3aG9sZSBlY29ub215LicsXG4gICAgcmVhbFdvcmxkOiAnRXZlbiBpbiBhIGJvb21pbmcgZWNvbm9teSwgdW5lbXBsb3ltZW50IHJhcmVseSBoaXRzIDAlIGJlY2F1c2UgZ3JhZHVhdGVzIGFuZCBtb3ZlcnMgYXJlIGFsd2F5cyBpbiB0aGUgbWlkZGxlIG9mIGZpbmRpbmcgdGhlaXIgbmV4dCByb2xlLicsXG4gICAgdGlwOiAnTWF0Y2ggdGhlIHJlbWVkeSB0byB0aGUgcm9vdCBjYXVzZVx1MjAxNHN0aW11bHVzIGFsb25lIGNhbm5vdCByZXRyYWluIGEgd29ya2VyIHdob3NlIG9sZCBpbmR1c3RyeSB2YW5pc2hlZCEnXG4gIH0sXG4gIGVudGVycHJpc2Vfem9uZXM6IHtcbiAgICBpZDogJ2VudGVycHJpc2Vfem9uZXMnLFxuICAgIHRpdGxlOiAnUmVnaW9uYWwgRW50ZXJwcmlzZSBab25lcycsXG4gICAgYmFkZ2U6ICdTdHJ1Y3R1cmFsIFJlbWVkeScsXG4gICAgc3VtbWFyeTogJ1doZW4gYSB0b3duIGxvc2VzIGl0cyBtYWluIGZhY3Rvcnkgb3IgaW5kdXN0cnksIHdvcmtlcnMgZmFjZSBTdHJ1Y3R1cmFsIHVuZW1wbG95bWVudC4gRXN0YWJsaXNoaW5nIGEgUmVnaW9uYWwgRW50ZXJwcmlzZSBab25lIG9mZmVycyB0YXggaW5jZW50aXZlcyBhbmQgcmV0cmFpbmluZyBncmFudHMgdG8gYXR0cmFjdCBtb2Rlcm4gaW5kdXN0cmllc1x1MjAxNGNsZWFuIGVuZXJneSwgbG9naXN0aWNzLCBvciB0ZWNoXHUyMDE0cmlnaHQgdG8gdGhhdCByZWdpb24uJyxcbiAgICByZWFsV29ybGQ6ICdDaXRpZXMgcmV2aXRhbGl6ZSBmb3JtZXIgaW5kdXN0cmlhbCBkaXN0cmljdHMgdXNpbmcgRW50ZXJwcmlzZSBab25lcywgY29tYmluaW5nIGxvY2FsIGpvYiB0cmFpbmluZyB3aXRoIGJ1c2luZXNzIHRheCBjcmVkaXRzLicsXG4gICAgdGlwOiAnRWFjaCBSZWdpb25hbCBFbnRlcnByaXNlIFpvbmUgeW91IGxhdW5jaCBwZXJtYW5lbnRseSBsb3dlcnMgdGhlIGVjb25vbXlcXCdzIHN0cnVjdHVyYWwgdW5lbXBsb3ltZW50IGZsb29yISdcbiAgfSxcbiAgcmVjZXNzaW9uX2lkbGU6IHtcbiAgICBpZDogJ3JlY2Vzc2lvbl9pZGxlJyxcbiAgICB0aXRsZTogJ1JlY2Vzc2lvbnMgV2FzdGUgSWRsZSBGYWN0b3JpZXMgJiBUYWxlbnQnLFxuICAgIGJhZGdlOiAnQnVzaW5lc3MgQ3ljbGUnLFxuICAgIHN1bW1hcnk6ICdEdXJpbmcgYSByZWNlc3Npb25hcnkgZGlwLCBmYW1pbGllcyBhbmQgYnVzaW5lc3NlcyBjdXQgYmFjayBzcGVuZGluZyBhbGwgYXQgb25jZS4gRmFjdG9yaWVzIHNpdCBoYWxmLWVtcHR5IGFuZCBza2lsbGVkIHdvcmtlcnMgZmFjZSBDeWNsaWNhbCBsYXlvZmZzXHUyMDE0d2FzdGluZyByZWFsIHRhbGVudCBhbmQgcHJvZHVjdGlvbiB0aGF0IGNhbiBuZXZlciBiZSByZWNvdmVyZWQuJyxcbiAgICByZWFsV29ybGQ6ICdMb3dlcmluZyBpbnRlcmVzdCByYXRlcyBhbmQgdXNpbmcgdGFyZ2V0ZWQgZmlzY2FsIHN0aW11bHVzIGhlbHAgcmVzdGFydCBzcGVuZGluZyBzbyBidXNpbmVzc2VzIHJlaGlyZSB3b3JrZXJzIHNvb25lci4nLFxuICAgIHRpcDogJ0xvd2VyIEludGVyZXN0IFJhdGVzIGFuZCBhY3RpdmF0ZSBUYXJnZXRlZCBTdGltdWx1cyBkdXJpbmcgYSBjcmVkaXQgY3J1bmNoIG9yIHJlY2Vzc2lvbmFyeSBkaXAhJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEdsb3NzYXJ5VGVybVtdID0gW1xuICB7XG4gICAgdGVybTogJ1JlYWwgR0RQIEdyb3d0aCcsXG4gICAgY2F0ZWdvcnk6ICdHRFAgJiBPdXRwdXQnLFxuICAgIGRlZmluaXRpb246ICdUaGUgeWVhcmx5IHBlcmNlbnRhZ2UgY2hhbmdlIGluIHRoZSBhY3R1YWwgdm9sdW1lIG9mIGdvb2RzIGFuZCBzZXJ2aWNlcyBhIGNvdW50cnkgcHJvZHVjZXMsIGFmdGVyIHJlbW92aW5nIHByaWNlIGluZmxhdGlvbi4nLFxuICAgIGV4YW1wbGU6ICdIZWFsdGh5IGVjb25vbWllcyB0eXBpY2FsbHkgYWltIGZvciAyLjAlIHRvIDMuNSUgUmVhbCBHRFAgZ3Jvd3RoIHBlciB5ZWFyLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdOb21pbmFsIEdEUCcsXG4gICAgY2F0ZWdvcnk6ICdHRFAgJiBPdXRwdXQnLFxuICAgIGRlZmluaXRpb246ICdUb3RhbCBlY29ub21pYyBvdXRwdXQgbWVhc3VyZWQgaW4gY3VycmVudCBkb2xsYXJzIHdpdGhvdXQgc3VidHJhY3RpbmcgaW5mbGF0aW9uLiBJdCByaXNlcyBib3RoIHdoZW4gb3V0cHV0IGdyb3dzIGFuZCB3aGVuIHByaWNlcyByaXNlLicsXG4gICAgZXhhbXBsZTogJ0lmIE5vbWluYWwgR0RQIHJpc2VzIDYlIHdoaWxlIGluZmxhdGlvbiBpcyA0JSwgUmVhbCBHRFAgb25seSBncmV3IGJ5IDIlLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDUEkgSW5mbGF0aW9uJyxcbiAgICBjYXRlZ29yeTogJ0luZmxhdGlvbiAmIENQSScsXG4gICAgZGVmaW5pdGlvbjogJ0NvbnN1bWVyIFByaWNlIEluZGV4IGluZmxhdGlvbiBtZWFzdXJlcyBob3cgZmFzdCBwcmljZXMgYXJlIHJpc2luZyBmb3IgYSB0eXBpY2FsIGhvdXNlaG9sZCBzaG9wcGluZyBiYXNrZXQgb2YgZ29vZHMgYW5kIHNlcnZpY2VzLicsXG4gICAgZXhhbXBsZTogJ0Fyb3VuZCAyJSBpbmZsYXRpb24gaXMgY29uc2lkZXJlZCBzdGFibGU7IGFib3ZlIDQlIGlzIG92ZXJoZWF0aW5nLCBhbmQgYmVsb3cgMCUgaXMgZGVmbGF0aW9uLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDUEkgU2hvcHBpbmcgQmFza2V0JyxcbiAgICBjYXRlZ29yeTogJ0luZmxhdGlvbiAmIENQSScsXG4gICAgZGVmaW5pdGlvbjogJ0Egd2VpZ2h0ZWQgbWl4IG9mIGV2ZXJ5ZGF5IHNwZW5kaW5nIGNhdGVnb3JpZXMgKEhvdXNpbmcsIEZvb2QsIEVuZXJneSwgSGVhbHRoY2FyZS9FZHVjYXRpb24pIHVzZWQgdG8gY2FsY3VsYXRlIHRoZSBvZmZpY2lhbCBDUEkuJyxcbiAgICBleGFtcGxlOiAnSG91c2luZyB1c3VhbGx5IG1ha2VzIHVwIH40MCUgb2YgYSBob3VzZWhvbGQgYnVkZ2V0LCBzbyByZW50IHNwaWtlcyBtb3ZlIENQSSBzdHJvbmdseS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRGVmbGF0aW9uJyxcbiAgICBjYXRlZ29yeTogJ0luZmxhdGlvbiAmIENQSScsXG4gICAgZGVmaW5pdGlvbjogJ0Egc3VzdGFpbmVkIGRyb3AgaW4gb3ZlcmFsbCBwcmljZXMgKENQSSBiZWxvdyAwJSkuIEl0IHNvdW5kcyBuaWNlLCBidXQgc2hvcHBlcnMgZGVsYXkgYnV5aW5nIGFuZCBidXNpbmVzc2VzIGN1dCBqb2JzIHdoZW4gcHJpY2VzIGZhbGwuJyxcbiAgICBleGFtcGxlOiAnSWYgbGFwdG9wcyBnZXQgY2hlYXBlciBldmVyeSB3ZWVrLCBzaG9wcGVycyB3YWl0XHUyMDE0Y2F1c2luZyBmYWN0b3JpZXMgdG8gc2xvdyBkb3duLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdGcmljdGlvbmFsIFVuZW1wbG95bWVudCcsXG4gICAgY2F0ZWdvcnk6ICdMYWJvciAmIEpvYnMnLFxuICAgIGRlZmluaXRpb246ICdTaG9ydC10ZXJtIHVuZW1wbG95bWVudCB3aGlsZSBoZWFsdGh5IHdvcmtlcnMgc2VhcmNoIGZvciBhIGJldHRlciBmaXQsIHJlbG9jYXRlLCBvciBncmFkdWF0ZSBhbmQgZW50ZXIgdGhlIHdvcmtmb3JjZS4nLFxuICAgIGV4YW1wbGU6ICdBIG51cnNlIG1vdmluZyB0byBhIG5ldyBjaXR5IGFuZCBpbnRlcnZpZXdpbmcgYXQgbG9jYWwgY2xpbmljcyBmb3IgdGhyZWUgd2Vla3MuJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ1N0cnVjdHVyYWwgVW5lbXBsb3ltZW50JyxcbiAgICBjYXRlZ29yeTogJ0xhYm9yICYgSm9icycsXG4gICAgZGVmaW5pdGlvbjogJ0xvbmctdGVybSB1bmVtcGxveW1lbnQgY2F1c2VkIGJ5IGEgbWlzbWF0Y2ggYmV0d2VlbiB3b3JrZXJzXFwnIHNraWxscyBvciBsb2NhdGlvbiBhbmQgdGhlIGpvYnMgbW9kZXJuIGVtcGxveWVycyBuZWVkLicsXG4gICAgZXhhbXBsZTogJ0Fzc2VtYmx5LWxpbmUgd29ya2VycyB3aG9zZSBwbGFudCBjbG9zZXMgYWZ0ZXIgbmV3IHJvYm90aWNzIGFycml2ZSBpbiBhbm90aGVyIHJlZ2lvbi4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ3ljbGljYWwgVW5lbXBsb3ltZW50JyxcbiAgICBjYXRlZ29yeTogJ0xhYm9yICYgSm9icycsXG4gICAgZGVmaW5pdGlvbjogJ0pvYiBsb3NzZXMgY2F1c2VkIGJ5IGFuIGVjb25vbXktd2lkZSBkb3dudHVybiAocmVjZXNzaW9uKSB3aGVuIG92ZXJhbGwgY3VzdG9tZXIgZGVtYW5kIGRyb3BzIGFjcm9zcyBtYW55IGluZHVzdHJpZXMuJyxcbiAgICBleGFtcGxlOiAnSG90ZWwgc3RhZmYgYW5kIGJ1aWxkZXJzIGxhaWQgb2ZmIGJlY2F1c2UgZmFtaWxpZXMgcGF1c2UgdmFjYXRpb25zIGFuZCBob21lIGJ1eWluZy4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTmF0dXJhbCBSYXRlIG9mIFVuZW1wbG95bWVudCcsXG4gICAgY2F0ZWdvcnk6ICdMYWJvciAmIEpvYnMnLFxuICAgIGRlZmluaXRpb246ICdUaGUgbm9ybWFsIGJhc2VsaW5lIHJhdGUgKGFyb3VuZCA0JVx1MjAxMzUlKSBtYWRlIHVwIG9mIEZyaWN0aW9uYWwgYW5kIFN0cnVjdHVyYWwgdW5lbXBsb3ltZW50IHdoZW4gdGhlIGVjb25vbXkgaXMgaGVhbHRoeS4nLFxuICAgIGV4YW1wbGU6ICdXaGVuIEN5Y2xpY2FsIHVuZW1wbG95bWVudCBpcyAwJSwgdGhlIGVjb25vbXkgaXMgYXQgaXRzIE5hdHVyYWwgUmF0ZS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ2VudHJhbCBCYW5rIEludGVyZXN0IFJhdGUnLFxuICAgIGNhdGVnb3J5OiAnUG9saWN5IFRvb2xzJyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIGJlbmNobWFyayBib3Jyb3dpbmcgcmF0ZSBzZXQgYnkgdGhlIENlbnRyYWwgQmFuay4gSGlnaGVyIHJhdGVzIGNvb2wgaW5mbGF0aW9uOyBsb3dlciByYXRlcyBlbmNvdXJhZ2UgYm9ycm93aW5nLCBpbnZlc3RtZW50LCBhbmQgaGlyaW5nLicsXG4gICAgZXhhbXBsZTogJ1JhaXNpbmcgcmF0ZXMgbWFrZXMgbW9ydGdhZ2VzIGFuZCBidXNpbmVzcyBsb2FucyBwcmljaWVyLCBzbG93aW5nIG92ZXJoZWF0aW5nIGRlbWFuZC4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTW9uZXkgU3VwcGx5IEdyb3d0aCcsXG4gICAgY2F0ZWdvcnk6ICdQb2xpY3kgVG9vbHMnLFxuICAgIGRlZmluaXRpb246ICdIb3cgcXVpY2tseSBuZXcgbW9uZXkgZW50ZXJzIGNpcmN1bGF0aW9uLiBQcmludGluZyBtb25leSBmYXN0ZXIgdGhhbiByZWFsIHByb2R1Y3Rpb24gZXhwYW5kcyBkcml2ZXMgdXAgcHJpY2VzIChpbmZsYXRpb24pLicsXG4gICAgZXhhbXBsZTogJ0dyb3dpbmcgbW9uZXkgYnkgMTAlIHdoZW4gZmFjdG9yaWVzIG9ubHkgbWFrZSAzJSBtb3JlIGdvb2RzIHB1c2hlcyBwcmljZXMgdXAuJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ1JlZ2lvbmFsIEVudGVycHJpc2UgWm9uZScsXG4gICAgY2F0ZWdvcnk6ICdQb2xpY3kgVG9vbHMnLFxuICAgIGRlZmluaXRpb246ICdBIGRlc2lnbmF0ZWQgZWNvbm9taWMgem9uZSBvZmZlcmluZyB0YXggaW5jZW50aXZlcywgaW5mcmFzdHJ1Y3R1cmUgZ3JhbnRzLCBhbmQgd29ya2VyIHJldHJhaW5pbmcgdG8gYXR0cmFjdCBuZXcgaW5kdXN0cmllcyB0byBzdHJ1Z2dsaW5nIHJlZ2lvbnMuJyxcbiAgICBleGFtcGxlOiAnVHVybmluZyBhIGNsb3NlZCBtaWxsIGRpc3RyaWN0IGludG8gYSBjbGVhbi10ZWNoIG1hbnVmYWN0dXJpbmcgYW5kIGxvZ2lzdGljcyBodWIuJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgTUFDUk9fRVZFTlRTOiBNYWNyb0V2ZW50W10gPSBbXG4gIHtcbiAgICBxdWFydGVyOiAxLFxuICAgIHRpdGxlOiAnUTEgQmFzZWxpbmU6IE5ldyBUZXJtIEJlZ2lucycsXG4gICAgaGVhZGxpbmU6ICdTdGVhZHkgb3BlbmluZyBxdWFydGVyLiBSZXZpZXcgdGhlIHRocmVlIGRpYWxzLCBpbnNwZWN0IHRoZSBDUEkgYmFza2V0LCBhbmQgY2xhc3NpZnkgeW91ciBmaXJzdCBsYWJvciBjYXNlLicsXG4gICAgY2F0ZWdvcnk6ICdiYXNlbGluZScsXG4gICAgbm9taW5hbFNob2NrOiAwLjAsXG4gICAgZGVtYW5kU2hvY2s6IDAuMCxcbiAgICBjeWNsaWNhbFNob2NrOiAwLjAsXG4gICAgc3RydWN0dXJhbFNob2NrOiAwLjAsXG4gICAgc2VjdG9yUHJpY2VDaGFuZ2VzOiB7IGhvdXNpbmc6IDIuNCwgZm9vZDogMi4wLCBlbmVyZ3k6IDEuOCwgY2FyZTogMi41IH0sXG4gICAgY29uY2VwdElkOiAncmVhbF92c19ub21pbmFsJ1xuICB9LFxuICB7XG4gICAgcXVhcnRlcjogMixcbiAgICB0aXRsZTogJ0dyb2NlcnkgJiBGdWVsIFByaWNlIFNoaWZ0JyxcbiAgICBoZWFkbGluZTogJ0EgZHJ5IGhhcnZlc3QgcHVzaGVzIEZvb2QgcHJpY2VzIHVwIHdoaWxlIEVuZXJneSBkaXBzLiBDaGVjayBob3cgQ1BJIGJhc2tldCB3ZWlnaHRzIGNoYW5nZSBtZWFzdXJlZCBpbmZsYXRpb24hJyxcbiAgICBjYXRlZ29yeTogJ3N1cHBseScsXG4gICAgbm9taW5hbFNob2NrOiAwLjMsXG4gICAgZGVtYW5kU2hvY2s6IDAuMCxcbiAgICBjeWNsaWNhbFNob2NrOiAwLjAsXG4gICAgc3RydWN0dXJhbFNob2NrOiAwLjAsXG4gICAgc2VjdG9yUHJpY2VDaGFuZ2VzOiB7IGhvdXNpbmc6IDIuNSwgZm9vZDogNi4yLCBlbmVyZ3k6IC0xLjUsIGNhcmU6IDIuOCB9LFxuICAgIGNvbmNlcHRJZDogJ2NwaV9iYXNrZXQnXG4gIH0sXG4gIHtcbiAgICBxdWFydGVyOiAzLFxuICAgIHRpdGxlOiAnUmVnaW9uYWwgRmFjdG9yeSBBdXRvbWF0aW9uIFdhdmUnLFxuICAgIGhlYWRsaW5lOiAnT2xkZXIgcGxhbnRzIGluIHRoZSBSaXZlciBWYWxsZXkgYXV0b21hdGUgYXNzZW1ibHkgbGluZXMuIFN0cnVjdHVyYWwgdW5lbXBsb3ltZW50IHJpc2VzXHUyMDE0dGFyZ2V0ZWQgcmVnaW9uYWwgcmVtZWRpZXMgbmVlZGVkIScsXG4gICAgY2F0ZWdvcnk6ICdzdHJ1Y3R1cmFsJyxcbiAgICBub21pbmFsU2hvY2s6IDAuMSxcbiAgICBkZW1hbmRTaG9jazogLTAuMixcbiAgICBjeWNsaWNhbFNob2NrOiAwLjIsXG4gICAgc3RydWN0dXJhbFNob2NrOiAwLjcsXG4gICAgc2VjdG9yUHJpY2VDaGFuZ2VzOiB7IGhvdXNpbmc6IDIuNiwgZm9vZDogMi40LCBlbmVyZ3k6IDIuMCwgY2FyZTogMy4wIH0sXG4gICAgY29uY2VwdElkOiAnZW50ZXJwcmlzZV96b25lcydcbiAgfSxcbiAge1xuICAgIHF1YXJ0ZXI6IDQsXG4gICAgdGl0bGU6ICdTdWRkZW4gRmlzY2FsIFN0aW11bHVzIFNwZW5kaW5nIFNwaWtlIScsXG4gICAgaGVhZGxpbmU6ICdQYXJsaWFtZW50IHBhc3NlcyBhbiB1bmV4cGVjdGVkICs0JSBpbmZyYXN0cnVjdHVyZSAmIHJlYmF0ZSBzdXJnZSEgRGVtYW5kIGhlYXRzIHVwIGZhc3RcdTIwMTR3YXRjaCBDUEkgSW5mbGF0aW9uIGNsb3NlbHkhJyxcbiAgICBjYXRlZ29yeTogJ2Zpc2NhbCcsXG4gICAgbm9taW5hbFNob2NrOiAyLjIsXG4gICAgZGVtYW5kU2hvY2s6IDIuMCxcbiAgICBjeWNsaWNhbFNob2NrOiAtMC43LFxuICAgIHN0cnVjdHVyYWxTaG9jazogMC4wLFxuICAgIHNlY3RvclByaWNlQ2hhbmdlczogeyBob3VzaW5nOiA1LjQsIGZvb2Q6IDQuNSwgZW5lcmd5OiA1LjAsIGNhcmU6IDQuMiB9LFxuICAgIGNvbmNlcHRJZDogJ2Zpc2NhbF9zcGlrZSdcbiAgfSxcbiAge1xuICAgIHF1YXJ0ZXI6IDUsXG4gICAgdGl0bGU6ICdHbG9iYWwgRW5lcmd5IFN1cHBseSBTaG9jaycsXG4gICAgaGVhZGxpbmU6ICdTaGlwcGluZyBkZWxheXMgc2VuZCBFbmVyZ3kgcHJpY2VzIHN1cmdpbmcgKzEwLjUlLiBJbmZsYXRpb24ganVtcHMgd2hpbGUgZmFjdG9yaWVzIHNsb3cgZG93biEnLFxuICAgIGNhdGVnb3J5OiAnc3VwcGx5JyxcbiAgICBub21pbmFsU2hvY2s6IDAuNSxcbiAgICBkZW1hbmRTaG9jazogLTAuOSxcbiAgICBjeWNsaWNhbFNob2NrOiAwLjgsXG4gICAgc3RydWN0dXJhbFNob2NrOiAwLjEsXG4gICAgc2VjdG9yUHJpY2VDaGFuZ2VzOiB7IGhvdXNpbmc6IDMuMiwgZm9vZDogNC44LCBlbmVyZ3k6IDEwLjUsIGNhcmU6IDMuMSB9LFxuICAgIGNvbmNlcHRJZDogJ2ludGVyZXN0X3JhdGVzJ1xuICB9LFxuICB7XG4gICAgcXVhcnRlcjogNixcbiAgICB0aXRsZTogJ0NsZWFuLVRlY2ggUHJvZHVjdGl2aXR5IEJvb20nLFxuICAgIGhlYWRsaW5lOiAnTmV3IHNvbGFyIGdyaWRzIGFuZCBmYXN0ZXIgbG9naXN0aWNzIGV4cGFuZCByZWFsIGZhY3RvcnkgY2FwYWNpdHkuIEhlYWx0aHkgUmVhbCBHRFAgZ3Jvd3RoIHdpdGhvdXQgZXh0cmEgcHJpY2Ugc3Bpa2VzIScsXG4gICAgY2F0ZWdvcnk6ICdib29tJyxcbiAgICBub21pbmFsU2hvY2s6IDAuOSxcbiAgICBkZW1hbmRTaG9jazogMC44LFxuICAgIGN5Y2xpY2FsU2hvY2s6IC0wLjUsXG4gICAgc3RydWN0dXJhbFNob2NrOiAtMC4yLFxuICAgIHNlY3RvclByaWNlQ2hhbmdlczogeyBob3VzaW5nOiAyLjIsIGZvb2Q6IDEuOCwgZW5lcmd5OiAtMi4wLCBjYXJlOiAyLjQgfVxuICB9LFxuICB7XG4gICAgcXVhcnRlcjogNyxcbiAgICB0aXRsZTogJ0NyZWRpdCBDcnVuY2ggJiBSZWNlc3Npb25hcnkgRGlwJyxcbiAgICBoZWFkbGluZTogJ0JhbmtzIHRpZ2h0ZW4gbGVuZGluZyBhYnJ1cHRseS4gT3JkZXJzIGZhbGwsIGlkbGUgZmFjdG9yaWVzIHNpdCBxdWlldCwgYW5kIGN5Y2xpY2FsIGxheW9mZnMgY2xpbWIgc2hhcnBseSEnLFxuICAgIGNhdGVnb3J5OiAnZGVtYW5kJyxcbiAgICBub21pbmFsU2hvY2s6IC0yLjYsXG4gICAgZGVtYW5kU2hvY2s6IC0yLjQsXG4gICAgY3ljbGljYWxTaG9jazogMi4xLFxuICAgIHN0cnVjdHVyYWxTaG9jazogMC4xLFxuICAgIHNlY3RvclByaWNlQ2hhbmdlczogeyBob3VzaW5nOiAwLjUsIGZvb2Q6IDAuOCwgZW5lcmd5OiAtMy4yLCBjYXJlOiAxLjYgfSxcbiAgICBjb25jZXB0SWQ6ICdyZWNlc3Npb25faWRsZSdcbiAgfSxcbiAge1xuICAgIHF1YXJ0ZXI6IDgsXG4gICAgdGl0bGU6ICdSZWNvdmVyeSBNb21lbnR1bSAmIEhpcmluZycsXG4gICAgaGVhZGxpbmU6ICdDb25zdW1lciBjb25maWRlbmNlIHJlYm91bmRzIGFzIHN0b3JlcyByZXN0b2NrIHNoZWx2ZXMuIEtlZXAgc3RpbXVsdXMgbWVhc3VyZWQgc28gaW5mbGF0aW9uIGRvZXMgbm90IG92ZXJzaG9vdCEnLFxuICAgIGNhdGVnb3J5OiAnZGVtYW5kJyxcbiAgICBub21pbmFsU2hvY2s6IDEuMCxcbiAgICBkZW1hbmRTaG9jazogMC45LFxuICAgIGN5Y2xpY2FsU2hvY2s6IC0wLjgsXG4gICAgc3RydWN0dXJhbFNob2NrOiAwLjAsXG4gICAgc2VjdG9yUHJpY2VDaGFuZ2VzOiB7IGhvdXNpbmc6IDMuMCwgZm9vZDogMi41LCBlbmVyZ3k6IDIuMiwgY2FyZTogMi44IH1cbiAgfSxcbiAge1xuICAgIHF1YXJ0ZXI6IDksXG4gICAgdGl0bGU6ICdVcmJhbiBIb3VzaW5nICYgUmVudCBTdXJnZScsXG4gICAgaGVhZGxpbmU6ICdGYXN0IGNpdHkgZ3Jvd3RoIGRyaXZlcyBIb3VzaW5nIGNvc3RzIHVwICs3LjQlLiBCZWNhdXNlIEhvdXNpbmcgaGFzIGEgbGFyZ2UgQ1BJIHdlaWdodCwgb3ZlcmFsbCBpbmZsYXRpb24gZmVlbHMgdGhlIGhlYXQuJyxcbiAgICBjYXRlZ29yeTogJ3N1cHBseScsXG4gICAgbm9taW5hbFNob2NrOiAxLjIsXG4gICAgZGVtYW5kU2hvY2s6IDAuNyxcbiAgICBjeWNsaWNhbFNob2NrOiAtMC4zLFxuICAgIHN0cnVjdHVyYWxTaG9jazogMC4yLFxuICAgIHNlY3RvclByaWNlQ2hhbmdlczogeyBob3VzaW5nOiA3LjQsIGZvb2Q6IDIuNiwgZW5lcmd5OiAyLjUsIGNhcmU6IDMuNCB9XG4gIH0sXG4gIHtcbiAgICBxdWFydGVyOiAxMCxcbiAgICB0aXRsZTogJ0V4cG9ydCBTbG93ZG93biAmIFRyYWRlIENoaWxsJyxcbiAgICBoZWFkbGluZTogJ092ZXJzZWFzIGJ1eWVycyBjdXQgb3JkZXJzIGZvciBtYW51ZmFjdHVyZWQgZ29vZHMuIFJlYWwgR0RQIGNvb2xzIGFuZCBmYWN0b3J5IHNoaWZ0cyBzaHJpbmsuJyxcbiAgICBjYXRlZ29yeTogJ2RlbWFuZCcsXG4gICAgbm9taW5hbFNob2NrOiAtMS40LFxuICAgIGRlbWFuZFNob2NrOiAtMS4zLFxuICAgIGN5Y2xpY2FsU2hvY2s6IDEuMSxcbiAgICBzdHJ1Y3R1cmFsU2hvY2s6IDAuMixcbiAgICBzZWN0b3JQcmljZUNoYW5nZXM6IHsgaG91c2luZzogMS44LCBmb29kOiAxLjYsIGVuZXJneTogMC40LCBjYXJlOiAyLjIgfVxuICB9LFxuICB7XG4gICAgcXVhcnRlcjogMTEsXG4gICAgdGl0bGU6ICdQcmUtRWxlY3Rpb24gRmlzY2FsIFNwZW5kaW5nIFN1cmdlJyxcbiAgICBoZWFkbGluZTogJ0Fub3RoZXIgd2F2ZSBvZiBzdWRkZW4gZ292ZXJubWVudCBncmFudHMgaGl0cyB0aGUgbWFya2V0ISBCYWxhbmNlIEludGVyZXN0IFJhdGVzIGFuZCBGaXNjYWwgU3RhbmNlIHRvIHByZXZlbnQgb3ZlcmhlYXRpbmcuJyxcbiAgICBjYXRlZ29yeTogJ2Zpc2NhbCcsXG4gICAgbm9taW5hbFNob2NrOiAxLjgsXG4gICAgZGVtYW5kU2hvY2s6IDEuNixcbiAgICBjeWNsaWNhbFNob2NrOiAtMC42LFxuICAgIHN0cnVjdHVyYWxTaG9jazogMC4wLFxuICAgIHNlY3RvclByaWNlQ2hhbmdlczogeyBob3VzaW5nOiA0LjgsIGZvb2Q6IDQuMCwgZW5lcmd5OiA0LjQsIGNhcmU6IDMuOCB9XG4gIH0sXG4gIHtcbiAgICBxdWFydGVyOiAxMixcbiAgICB0aXRsZTogJ0ZpbmFsIFF1YXJ0ZXI6IFNvZnQgTGFuZGluZyBUZXN0JyxcbiAgICBoZWFkbGluZTogJ0ZpbmFsIHF1YXJ0ZXIgb2YgeW91ciAzLXllYXIgdGVybSEgQnJpbmcgUmVhbCBHRFAsIENQSSBJbmZsYXRpb24sIGFuZCBVbmVtcGxveW1lbnQgY2xlYW5seSBpbnRvIHRoZSBncmVlbiB0YXJnZXQgem9uZXMuJyxcbiAgICBjYXRlZ29yeTogJ2Jhc2VsaW5lJyxcbiAgICBub21pbmFsU2hvY2s6IDAuMixcbiAgICBkZW1hbmRTaG9jazogMC4xLFxuICAgIGN5Y2xpY2FsU2hvY2s6IDAuMCxcbiAgICBzdHJ1Y3R1cmFsU2hvY2s6IDAuMCxcbiAgICBzZWN0b3JQcmljZUNoYW5nZXM6IHsgaG91c2luZzogMi40LCBmb29kOiAyLjIsIGVuZXJneTogMi4wLCBjYXJlOiAyLjUgfVxuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgV09SS0VSX0NBU0VTOiBXb3JrZXJDYXNlW10gPSBbXG4gIHtcbiAgICBpZDogJ3cxJyxcbiAgICBuYW1lOiAnTWF5YSBMaW4nLFxuICAgIHJvbGU6ICdKdW5pb3IgR3JhcGhpYyBEZXNpZ25lcicsXG4gICAgbG9jYXRpb246ICdNZXRybyBDZW50ZXInLFxuICAgIHN0b3J5OiAnTWF5YSBqdXN0IGdyYWR1YXRlZCBmcm9tIGNvbGxlZ2UgYW5kIHR1cm5lZCBkb3duIGhlciBmaXJzdCBvZmZlciB3aGlsZSBpbnRlcnZpZXdpbmcgZm9yIGEgYmV0dGVyIGRlc2lnbiByb2xlIHRoYXQgZml0cyBoZXIgcG9ydGZvbGlvLicsXG4gICAgY29ycmVjdFR5cGU6ICdmcmljdGlvbmFsJyxcbiAgICBjb3JyZWN0UmVtZWR5OiAnam9iX3BvcnRhbCcsXG4gICAgZXhwbGFuYXRpb246ICdNYXlhIGhhcyBpbi1kZW1hbmQgc2tpbGxzIGFuZCBpcyBzaW1wbHkgdHJhbnNpdGlvbmluZyBiZXR3ZWVuIHNjaG9vbCBhbmQgdGhlIHJpZ2h0IGpvYlx1MjAxNGNsYXNzaWMgRnJpY3Rpb25hbCB1bmVtcGxveW1lbnQhJyxcbiAgICByZWFsV29ybGRUaXA6ICdPbmxpbmUgam9iLW1hdGNoaW5nIHBvcnRhbHMgYW5kIGNhcmVlciBjb3Vuc2VsaW5nIHNwZWVkIHVwIGpvYiBzZWFyY2hlcyB3aXRob3V0IGRpc3RvcnRpbmcgcHJpY2VzLidcbiAgfSxcbiAge1xuICAgIGlkOiAndzInLFxuICAgIG5hbWU6ICdDYXJsb3MgVmVnYScsXG4gICAgcm9sZTogJ0xpbmUgQ29vaycsXG4gICAgbG9jYXRpb246ICdIYXJib3IgRGlzdHJpY3QnLFxuICAgIHN0b3J5OiAnQ2FybG9zIHJlbG9jYXRlZCBhY3Jvc3MgdGhlIGNvdW50cnkgdG8gbGl2ZSBuZWFyIGZhbWlseSBhbmQgaXMgc3BlbmRpbmcgdGhyZWUgd2Vla3MgYXBwbHlpbmcgdG8gbmVpZ2hib3Job29kIHJlc3RhdXJhbnRzIHRoYXQgYXJlIGFjdGl2ZWx5IGhpcmluZy4nLFxuICAgIGNvcnJlY3RUeXBlOiAnZnJpY3Rpb25hbCcsXG4gICAgY29ycmVjdFJlbWVkeTogJ2pvYl9wb3J0YWwnLFxuICAgIGV4cGxhbmF0aW9uOiAnSm9icyBhcmUgb3BlbiBhbmQgQ2FybG9zIGlzIHF1YWxpZmllZDsgaGUgaXMganVzdCBtYXRjaGluZyB3aXRoIGEgbmV3IGxvY2FsIGVtcGxveWVyIGFmdGVyIG1vdmluZyAoRnJpY3Rpb25hbCkuJyxcbiAgICByZWFsV29ybGRUaXA6ICdGYXN0IGxpY2Vuc2luZyB0cmFuc2ZlcnMgYW5kIGpvYiBib2FyZHMgaGVscCByZWxvY2F0aW5nIHdvcmtlcnMgZ2V0IGhpcmVkIHNvb25lci4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3czJyxcbiAgICBuYW1lOiAnRWxlbmEgQnJvb2tzJyxcbiAgICByb2xlOiAnQXNzZW1ibHkgTWFjaGluaXN0JyxcbiAgICBsb2NhdGlvbjogJ1JpdmVyIFZhbGxleScsXG4gICAgc3Rvcnk6ICdFbGVuYSB3b3JrZWQgMTQgeWVhcnMgYXQgYSByZWdpb25hbCBhcHBsaWFuY2UgcGxhbnQgdGhhdCBwZXJtYW5lbnRseSByZXBsYWNlZCBtYW51YWwgcHJlc3NlcyB3aXRoIHJvYm90aWMgYXJtcy4gTG9jYWwgZmFjdG9yaWVzIG5vIGxvbmdlciBoaXJlIG1hbnVhbCBvcGVyYXRvcnMuJyxcbiAgICBjb3JyZWN0VHlwZTogJ3N0cnVjdHVyYWwnLFxuICAgIGNvcnJlY3RSZW1lZHk6ICdlbnRlcnByaXNlX3pvbmUnLFxuICAgIGV4cGxhbmF0aW9uOiAnQXV0b21hdGlvbiBwZXJtYW5lbnRseSBjaGFuZ2VkIHRoZSBza2lsbHMgbmVlZGVkIGluIEVsZW5hXFwncyB0b3duXHUyMDE0dGhhdCBpcyBTdHJ1Y3R1cmFsIHVuZW1wbG95bWVudC4nLFxuICAgIHJlYWxXb3JsZFRpcDogJ1JldHJhaW5pbmcgcHJvZ3JhbXMgcGx1cyBSZWdpb25hbCBFbnRlcnByaXNlIFpvbmVzIHdpdGggdGF4IGluY2VudGl2ZXMgYnJpbmcgbmV3IGhpZ2gtdGVjaCBlbXBsb3llcnMgdG8gdGhlIGFyZWEuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd3NCcsXG4gICAgbmFtZTogJ0Rldm9uIFBhdGVsJyxcbiAgICByb2xlOiAnUmVzaWRlbnRpYWwgQ2FycGVudGVyJyxcbiAgICBsb2NhdGlvbjogJ09ha3JpZGdlJyxcbiAgICBzdG9yeTogJ0Rldm9uXFwncyBjb25zdHJ1Y3Rpb24gY3JldyBwYXVzZWQgd29yayBiZWNhdXNlIGhpZ2ggYm9ycm93aW5nIGNvc3RzIGFuZCBhIG5hdGlvbndpZGUgc2xvd2Rvd24gbWFkZSBmYW1pbGllcyBwb3N0cG9uZSBidWlsZGluZyBuZXcgaG9tZXMuJyxcbiAgICBjb3JyZWN0VHlwZTogJ2N5Y2xpY2FsJyxcbiAgICBjb3JyZWN0UmVtZWR5OiAnZGVtYW5kX2Jvb3N0JyxcbiAgICBleHBsYW5hdGlvbjogJ0Rldm9uXFwncyBza2lsbHMgYXJlIHN0aWxsIG5lZWRlZCwgYnV0IGFuIGVjb25vbXktd2lkZSBzcGVuZGluZyBzbHVtcCBzbG93ZWQgY29uc3RydWN0aW9uXHUyMDE0Q3ljbGljYWwgdW5lbXBsb3ltZW50LicsXG4gICAgcmVhbFdvcmxkVGlwOiAnTG93ZXIgaW50ZXJlc3QgcmF0ZXMgb3IgdGFyZ2V0ZWQgZmlzY2FsIHN0aW11bHVzIGJvb3N0IGFnZ3JlZ2F0ZSBkZW1hbmQgc28gYnVpbGRlcnMgZ2V0IGJhY2sgdG8gd29yay4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3c1JyxcbiAgICBuYW1lOiAnSGFubmFoIE9rYWZvcicsXG4gICAgcm9sZTogJ0NvYWwgTG9naXN0aWNzIENsZXJrJyxcbiAgICBsb2NhdGlvbjogJ1BpbmUgUmlkZ2UnLFxuICAgIHN0b3J5OiAnQXMgcG93ZXIgdXRpbGl0aWVzIHN3aXRjaCBwZXJtYW5lbnRseSBmcm9tIGNvYWwgdG8gc29sYXIgYW5kIHdpbmQgZmFybXMsIEhhbm5haFxcJ3MgcmFpbCBkZXBvdCBzaHV0IGRvd24gYW5kIGZldyBvdGhlciBlbXBsb3llcnMgb3BlcmF0ZSBuZWFyYnkuJyxcbiAgICBjb3JyZWN0VHlwZTogJ3N0cnVjdHVyYWwnLFxuICAgIGNvcnJlY3RSZW1lZHk6ICdlbnRlcnByaXNlX3pvbmUnLFxuICAgIGV4cGxhbmF0aW9uOiAnQSBwZXJtYW5lbnQgaW5kdXN0cnkgc2hpZnQgbGVmdCBIYW5uYWhcXCdzIHJlZ2lvbiB3aXRob3V0IG1hdGNoaW5nIGpvYnNcdTIwMTRjbGFzc2ljIFN0cnVjdHVyYWwgdW5lbXBsb3ltZW50LicsXG4gICAgcmVhbFdvcmxkVGlwOiAnUmVnaW9uYWwgRW50ZXJwcmlzZSBab25lcyBhdHRyYWN0IGNsZWFuLWVuZXJneSBhc3NlbWJseSBhbmQgbG9naXN0aWNzIGZpcm1zIHdoaWxlIHJldHJhaW5pbmcgbG9jYWwgc3RhZmYuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd3NicsXG4gICAgbmFtZTogJ0xpYW0gQ2FydGVyJyxcbiAgICByb2xlOiAnVG91ciBHdWlkZScsXG4gICAgbG9jYXRpb246ICdCYXl2aWV3JyxcbiAgICBzdG9yeTogJ0xpYW0gd2FzIGZ1cmxvdWdoZWQgZHVyaW5nIGEgc2hhcnAgY3JlZGl0IGNydW5jaCB3aGVuIGZhbWlsaWVzIGFjcm9zcyB0aGUgbmF0aW9uIGN1dCBiYWNrIG9uIHRyYXZlbCBhbmQgd2Vla2VuZCB0cmlwcy4nLFxuICAgIGNvcnJlY3RUeXBlOiAnY3ljbGljYWwnLFxuICAgIGNvcnJlY3RSZW1lZHk6ICdkZW1hbmRfYm9vc3QnLFxuICAgIGV4cGxhbmF0aW9uOiAnVG91cmlzbSBzbG93ZWQgYmVjYXVzZSBvZiBhIGJyb2FkIGJ1c2luZXNzLWN5Y2xlIHJlY2Vzc2lvblx1MjAxNEN5Y2xpY2FsIHVuZW1wbG95bWVudC4nLFxuICAgIHJlYWxXb3JsZFRpcDogJ0Jvb3N0aW5nIGFnZ3JlZ2F0ZSBkZW1hbmQgcmVzdG9yZXMgaG91c2Vob2xkIHNwZW5kaW5nIGFuZCBicmluZ3Mgc2VydmljZSBqb2JzIGJhY2suJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd3NycsXG4gICAgbmFtZTogJ1ByaXlhIE5haXInLFxuICAgIHJvbGU6ICdQZWRpYXRyaWMgTnVyc2UnLFxuICAgIGxvY2F0aW9uOiAnTm9ydGhzaWRlJyxcbiAgICBzdG9yeTogJ1ByaXlhIGxlZnQgaGVyIGhvc3BpdGFsIHNoaWZ0IHRvIHNlZWsgYSBkYXl0aW1lIGNsaW5pYyBzY2hlZHVsZSBhbmQgYWxyZWFkeSBoYXMgdHdvIHByb21pc2luZyBpbnRlcnZpZXdzIGxpbmVkIHVwIG5leHQgd2Vlay4nLFxuICAgIGNvcnJlY3RUeXBlOiAnZnJpY3Rpb25hbCcsXG4gICAgY29ycmVjdFJlbWVkeTogJ2pvYl9wb3J0YWwnLFxuICAgIGV4cGxhbmF0aW9uOiAnUHJpeWEgaXMgdm9sdW50YXJpbHkgc3dpdGNoaW5nIHRvIGEgYmV0dGVyLWZpdHRpbmcgc2NoZWR1bGUgaW4gYSBmaWVsZCB3aXRoIHBsZW50eSBvZiBvcGVuaW5ncyAoRnJpY3Rpb25hbCkuJyxcbiAgICByZWFsV29ybGRUaXA6ICdFZmZpY2llbnQgam9iLW1hdGNoaW5nIHBsYXRmb3JtcyBrZWVwIGZyaWN0aW9uYWwgc2VhcmNoIHRpbWUgc2hvcnQuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd3OCcsXG4gICAgbmFtZTogJ01hcmN1cyBHcmFudCcsXG4gICAgcm9sZTogJ1ByaW50IFR5cGVzZXR0ZXInLFxuICAgIGxvY2F0aW9uOiAnTWlsbHRvd24nLFxuICAgIHN0b3J5OiAnTG9jYWwgbmV3c3BhcGVycyBtb3ZlZCBmdWxseSBvbmxpbmUsIGNsb3NpbmcgdGhlIHJlZ2lvbmFsIHByaW50aW5nIHByZXNzIHdoZXJlIE1hcmN1cyB3b3JrZWQuIEhlIG5lZWRzIGRpZ2l0YWwgbWVkaWEgc2tpbGxzIGFuZCBsb2NhbCBlbXBsb3llcnMuJyxcbiAgICBjb3JyZWN0VHlwZTogJ3N0cnVjdHVyYWwnLFxuICAgIGNvcnJlY3RSZW1lZHk6ICdlbnRlcnByaXNlX3pvbmUnLFxuICAgIGV4cGxhbmF0aW9uOiAnRGlnaXRhbCB0ZWNobm9sb2d5IHBlcm1hbmVudGx5IHJlcGxhY2VkIHByaW50IHR5cGVzZXR0aW5nXHUyMDE0U3RydWN0dXJhbCB1bmVtcGxveW1lbnQuJyxcbiAgICByZWFsV29ybGRUaXA6ICdDb21iaW5pbmcgY29tbXVuaXR5LWNvbGxlZ2UgcmV0cmFpbmluZyB3aXRoIFJlZ2lvbmFsIEVudGVycHJpc2UgWm9uZSB0YXggaW5jZW50aXZlcyByZXZpdmVzIGZvcm1lciBwcmludCB0b3ducy4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3c5JyxcbiAgICBuYW1lOiAnU29maWEgTW9yYWxlcycsXG4gICAgcm9sZTogJ0F1dG8gUGFydHMgV2VsZGVyJyxcbiAgICBsb2NhdGlvbjogJ0xha2VzaG9yZScsXG4gICAgc3Rvcnk6ICdEZWFsZXJzaGlwIG9yZGVycyBkcm9wcGVkIG5hdGlvbndpZGUgZHVyaW5nIGEgcmVjZXNzaW9uYXJ5IGRpcCwgc28gU29maWFcXCdzIGZhY3RvcnkgdGVtcG9yYXJpbHkgY3V0IHRoZSBldmVuaW5nIHNoaWZ0IHVudGlsIGNhciBzYWxlcyByZWNvdmVyLicsXG4gICAgY29ycmVjdFR5cGU6ICdjeWNsaWNhbCcsXG4gICAgY29ycmVjdFJlbWVkeTogJ2RlbWFuZF9ib29zdCcsXG4gICAgZXhwbGFuYXRpb246ICdIZXIgZmFjdG9yeSBpcyBpZGxlIGR1ZSB0byBhIHRlbXBvcmFyeSBuYXRpb253aWRlIHNsdW1wIGluIGNhciBidXlpbmdcdTIwMTRDeWNsaWNhbCB1bmVtcGxveW1lbnQuJyxcbiAgICByZWFsV29ybGRUaXA6ICdSYXRlIGN1dHMgbWFrZSBhdXRvIGxvYW5zIGFmZm9yZGFibGUgYWdhaW4sIHJlc3RhcnRpbmcgZmFjdG9yeSBzaGlmdHMuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd3MTAnLFxuICAgIG5hbWU6ICdOb2FoIEtpbScsXG4gICAgcm9sZTogJ1NvZnR3YXJlIFFBIFRlc3RlcicsXG4gICAgbG9jYXRpb246ICdUZWNoIFBhcmsnLFxuICAgIHN0b3J5OiAnTm9haCBmaW5pc2hlZCBhIHNpeC1tb250aCBjb250cmFjdCBhbmQgaXMgY29tcGFyaW5nIG9mZmVycyBmcm9tIHRocmVlIGdyb3dpbmcgc3RhcnR1cHMgdXNpbmcgdGhlIEJ1cmVhdVxcJ3MgY2FyZWVyIHBvcnRhbC4nLFxuICAgIGNvcnJlY3RUeXBlOiAnZnJpY3Rpb25hbCcsXG4gICAgY29ycmVjdFJlbWVkeTogJ2pvYl9wb3J0YWwnLFxuICAgIGV4cGxhbmF0aW9uOiAnTm9haCBpcyBiZXR3ZWVuIGNvbnRyYWN0cyB3aXRoIGFjdGl2ZSBkZW1hbmQgZm9yIGhpcyBza2lsbHNcdTIwMTRGcmljdGlvbmFsIHVuZW1wbG95bWVudC4nLFxuICAgIHJlYWxXb3JsZFRpcDogJ0hlYWx0aHkgam9iLW1hdGNoaW5nIHBvcnRhbHMgaGVscCBza2lsbGVkIHdvcmtlcnMgYnJpZGdlIHNob3J0IGdhcHMgcXVpY2tseS4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3cxMScsXG4gICAgbmFtZTogJ1Rlc3NhIEdhbGxhZ2hlcicsXG4gICAgcm9sZTogJ1RleHRpbGUgTWlsbCBUZWNobmljaWFuJyxcbiAgICBsb2NhdGlvbjogJ0NlZGFyIEZhbGxzJyxcbiAgICBzdG9yeTogJ092ZXJzZWFzIGNvbXBldGl0aW9uIGFuZCBuZXcgc3ludGhldGljIGZhYnJpY3MgcGVybWFuZW50bHkgc2h1dHRlcmVkIENlZGFyIEZhbGxzXFwnIHR3byB0ZXh0aWxlIG1pbGxzLiBMb2NhbCB3b3JrZXJzIG5lZWQgbmV3IGluZHVzdHJpZXMuJyxcbiAgICBjb3JyZWN0VHlwZTogJ3N0cnVjdHVyYWwnLFxuICAgIGNvcnJlY3RSZW1lZHk6ICdlbnRlcnByaXNlX3pvbmUnLFxuICAgIGV4cGxhbmF0aW9uOiAnVGhlIHRvd25cXCdzIGNvcmUgaW5kdXN0cnkgZGlzYXBwZWFyZWQgcGVybWFuZW50bHlcdTIwMTRTdHJ1Y3R1cmFsIHVuZW1wbG95bWVudC4nLFxuICAgIHJlYWxXb3JsZFRpcDogJ1JlZ2lvbmFsIEVudGVycHJpc2UgWm9uZXMgb2ZmZXIgdGF4IGluY2VudGl2ZXMgdG8gYXR0cmFjdCBtZWRpY2FsLWRldmljZSBvciBncmVlbi1tYW51ZmFjdHVyaW5nIHBsYW50cy4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3cxMicsXG4gICAgbmFtZTogJ0pvcmRhbiBFbGxpcycsXG4gICAgcm9sZTogJ0V2ZW50IENhdGVyZXInLFxuICAgIGxvY2F0aW9uOiAnQ2FwaXRhbCBDaXR5JyxcbiAgICBzdG9yeTogJ0NvbXBhbmllcyBwYXVzZWQgY29uZmVyZW5jZXMgYW5kIGJhbnF1ZXRzIGR1cmluZyBhbiBleHBvcnQgc2xvd2Rvd24sIGxlYXZpbmcgSm9yZGFuXFwncyBjYXRlcmluZyBraXRjaGVuIHJ1bm5pbmcgYXQgaGFsZiBjYXBhY2l0eS4nLFxuICAgIGNvcnJlY3RUeXBlOiAnY3ljbGljYWwnLFxuICAgIGNvcnJlY3RSZW1lZHk6ICdkZW1hbmRfYm9vc3QnLFxuICAgIGV4cGxhbmF0aW9uOiAnV2hlbiBidXNpbmVzc2VzIHRlbXBvcmFyaWx5IHRpZ2h0ZW4gYnVkZ2V0cyBkdXJpbmcgYSBkb3dudHVybiwgZXZlbnQgbGF5b2ZmcyBhcmUgQ3ljbGljYWwuJyxcbiAgICByZWFsV29ybGRUaXA6ICdTdGltdWxhdGluZyBhZ2dyZWdhdGUgZGVtYW5kIHJldml2ZXMgYnVzaW5lc3Mgc3BlbmRpbmcgYW5kIHJlaGlyZXMgaG9zcGl0YWxpdHkgY3Jld3MuJ1xuICB9XG5dO1xuIiwgImltcG9ydCB7IERpYWxTdGF0dXMsIEhpc3RvcnlQb2ludCwgTWFjcm9NZXRyaWNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBEaWFsU3BlYyB7XG4gIGlkOiAnZ2RwJyB8ICdjcGknIHwgJ3VuZW1wJztcbiAgdGl0bGU6IHN0cmluZztcbiAgdW5pdDogc3RyaW5nO1xuICBtaW46IG51bWJlcjtcbiAgbWF4OiBudW1iZXI7XG4gIHpvbmVzOiBBcnJheTx7IGZyb206IG51bWJlcjsgdG86IG51bWJlcjsgc3RhdHVzOiBEaWFsU3RhdHVzIH0+O1xuICB0aWNrczogbnVtYmVyW107XG59XG5cbmNvbnN0IERJQUxfU1BFQ1M6IERpYWxTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ2dkcCcsXG4gICAgdGl0bGU6ICdSRUFMIEdEUCBHUk9XVEgnLFxuICAgIHVuaXQ6ICclJyxcbiAgICBtaW46IC02LFxuICAgIG1heDogOCxcbiAgICB6b25lczogW1xuICAgICAgeyBmcm9tOiAtNiwgdG86IDAuOCwgc3RhdHVzOiAncmVkJyB9LFxuICAgICAgeyBmcm9tOiAwLjgsIHRvOiAyLjAsIHN0YXR1czogJ2FtYmVyJyB9LFxuICAgICAgeyBmcm9tOiAyLjAsIHRvOiAzLjYsIHN0YXR1czogJ2dyZWVuJyB9LFxuICAgICAgeyBmcm9tOiAzLjYsIHRvOiA1LjAsIHN0YXR1czogJ2FtYmVyJyB9LFxuICAgICAgeyBmcm9tOiA1LjAsIHRvOiA4LjAsIHN0YXR1czogJ3JlZCcgfVxuICAgIF0sXG4gICAgdGlja3M6IFstNiwgLTQsIC0yLCAwLCAyLCA0LCA2LCA4XVxuICB9LFxuICB7XG4gICAgaWQ6ICdjcGknLFxuICAgIHRpdGxlOiAnQ1BJIElORkxBVElPTicsXG4gICAgdW5pdDogJyUnLFxuICAgIG1pbjogLTIsXG4gICAgbWF4OiAxMCxcbiAgICB6b25lczogW1xuICAgICAgeyBmcm9tOiAtMiwgdG86IDAuNCwgc3RhdHVzOiAncmVkJyB9LFxuICAgICAgeyBmcm9tOiAwLjQsIHRvOiAxLjQsIHN0YXR1czogJ2FtYmVyJyB9LFxuICAgICAgeyBmcm9tOiAxLjQsIHRvOiAyLjcsIHN0YXR1czogJ2dyZWVuJyB9LFxuICAgICAgeyBmcm9tOiAyLjcsIHRvOiA0LjAsIHN0YXR1czogJ2FtYmVyJyB9LFxuICAgICAgeyBmcm9tOiA0LjAsIHRvOiAxMC4wLCBzdGF0dXM6ICdyZWQnIH1cbiAgICBdLFxuICAgIHRpY2tzOiBbLTIsIDAsIDIsIDQsIDYsIDgsIDEwXVxuICB9LFxuICB7XG4gICAgaWQ6ICd1bmVtcCcsXG4gICAgdGl0bGU6ICdVTkVNUExPWU1FTlQnLFxuICAgIHVuaXQ6ICclJyxcbiAgICBtaW46IDIsXG4gICAgbWF4OiAxMixcbiAgICB6b25lczogW1xuICAgICAgeyBmcm9tOiAyLjAsIHRvOiAyLjgsIHN0YXR1czogJ3JlZCcgfSxcbiAgICAgIHsgZnJvbTogMi44LCB0bzogMy42LCBzdGF0dXM6ICdhbWJlcicgfSxcbiAgICAgIHsgZnJvbTogMy42LCB0bzogNS4yLCBzdGF0dXM6ICdncmVlbicgfSxcbiAgICAgIHsgZnJvbTogNS4yLCB0bzogNy4wLCBzdGF0dXM6ICdhbWJlcicgfSxcbiAgICAgIHsgZnJvbTogNy4wLCB0bzogMTIuMCwgc3RhdHVzOiAncmVkJyB9XG4gICAgXSxcbiAgICB0aWNrczogWzIsIDQsIDYsIDgsIDEwLCAxMl1cbiAgfVxuXTtcblxuY29uc3QgU1RBVFVTX0NPTE9SUzogUmVjb3JkPERpYWxTdGF0dXMsIHsgbWFpbjogc3RyaW5nOyBnbG93OiBzdHJpbmc7IHBpbGxCZzogc3RyaW5nOyBsYWJlbDogc3RyaW5nIH0+ID0ge1xuICBncmVlbjogeyBtYWluOiAnIzEwYjk4MScsIGdsb3c6ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4zNSknLCBwaWxsQmc6ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4xNiknLCBsYWJlbDogJ1RBUkdFVCBaT05FJyB9LFxuICBhbWJlcjogeyBtYWluOiAnI2Y1OWUwYicsIGdsb3c6ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4zNSknLCBwaWxsQmc6ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4xNiknLCBsYWJlbDogJ0NBVVRJT04nIH0sXG4gIHJlZDogeyBtYWluOiAnI2Y0M2Y1ZScsIGdsb3c6ICdyZ2JhKDI0NCwgNjMsIDk0LCAwLjQyKScsIHBpbGxCZzogJ3JnYmEoMjQ0LCA2MywgOTQsIDAuMTgpJywgbGFiZWw6ICdEQU5HRVIgWk9ORScgfVxufTtcblxuaW50ZXJmYWNlIE5lZWRsZVNwcmluZyB7XG4gIHZhbHVlOiBudW1iZXI7XG4gIHZlbG9jaXR5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHYXVnZURlY2tSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBzcHJpbmdzOiBSZWNvcmQ8J2dkcCcgfCAnY3BpJyB8ICd1bmVtcCcsIE5lZWRsZVNwcmluZz4gPSB7XG4gICAgZ2RwOiB7IHZhbHVlOiAyLjYsIHZlbG9jaXR5OiAwIH0sXG4gICAgY3BpOiB7IHZhbHVlOiAyLjIsIHZlbG9jaXR5OiAwIH0sXG4gICAgdW5lbXA6IHsgdmFsdWU6IDQuNSwgdmVsb2NpdHk6IDAgfVxuICB9O1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHdpZHRoID0gOTAwO1xuICBwcml2YXRlIGhlaWdodCA9IDI0MDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjb250ZXh0ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjb250ZXh0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0IGZvciBHYXVnZURlY2tSZW5kZXJlcicpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSByZXR1cm47XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gcmVjdC53aWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHJlY3QuaGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBzbmFwVG8obWV0cmljczogTWFjcm9NZXRyaWNzKTogdm9pZCB7XG4gICAgdGhpcy5zcHJpbmdzLmdkcC52YWx1ZSA9IG1ldHJpY3MucmVhbEdkcDtcbiAgICB0aGlzLnNwcmluZ3MuZ2RwLnZlbG9jaXR5ID0gMDtcbiAgICB0aGlzLnNwcmluZ3MuY3BpLnZhbHVlID0gbWV0cmljcy5jcGk7XG4gICAgdGhpcy5zcHJpbmdzLmNwaS52ZWxvY2l0eSA9IDA7XG4gICAgdGhpcy5zcHJpbmdzLnVuZW1wLnZhbHVlID0gbWV0cmljcy51bmVtcGxveW1lbnQ7XG4gICAgdGhpcy5zcHJpbmdzLnVuZW1wLnZlbG9jaXR5ID0gMDtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlciwgbWV0cmljczogTWFjcm9NZXRyaWNzLCBpc1RpdGxlTW9kZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gR2VudGxlIGxpdmluZyBkZW1vIG1vdGlvbiBvbiB0aGUgdGl0bGUgc2NyZWVuIHNvIHRoZSBnYXVnZXMgZmVlbCBhbGl2ZSBiZWhpbmQgdGhlIHRpdGxlIGNhcmRcbiAgICBjb25zdCB0YXJnZXRHZHAgPSBpc1RpdGxlTW9kZSA/IDIuNyArIE1hdGguc2luKHRoaXMudGltZSAqIDAuOSkgKiAwLjkgOiBtZXRyaWNzLnJlYWxHZHA7XG4gICAgY29uc3QgdGFyZ2V0Q3BpID0gaXNUaXRsZU1vZGUgPyAyLjEgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjcgKyAxLjQpICogMC44IDogbWV0cmljcy5jcGk7XG4gICAgY29uc3QgdGFyZ2V0VW5lbXAgPSBpc1RpdGxlTW9kZSA/IDQuNCArIE1hdGguY29zKHRoaXMudGltZSAqIDAuOCArIDAuNSkgKiAwLjYgOiBtZXRyaWNzLnVuZW1wbG95bWVudDtcblxuICAgIHRoaXMudXBkYXRlU3ByaW5nKHRoaXMuc3ByaW5ncy5nZHAsIHRhcmdldEdkcCwgY2xhbXBlZER0KTtcbiAgICB0aGlzLnVwZGF0ZVNwcmluZyh0aGlzLnNwcmluZ3MuY3BpLCB0YXJnZXRDcGksIGNsYW1wZWREdCk7XG4gICAgdGhpcy51cGRhdGVTcHJpbmcodGhpcy5zcHJpbmdzLnVuZW1wLCB0YXJnZXRVbmVtcCwgY2xhbXBlZER0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3ByaW5nKHNwcmluZzogTmVlZGxlU3ByaW5nLCB0YXJnZXQ6IG51bWJlciwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0aWZmbmVzcyA9IDYyO1xuICAgIGNvbnN0IGRhbXBpbmcgPSAxMS41O1xuICAgIGNvbnN0IGZvcmNlID0gKHRhcmdldCAtIHNwcmluZy52YWx1ZSkgKiBzdGlmZm5lc3M7XG4gICAgc3ByaW5nLnZlbG9jaXR5ICs9IChmb3JjZSAtIHNwcmluZy52ZWxvY2l0eSAqIGRhbXBpbmcpICogZHQ7XG4gICAgc3ByaW5nLnZhbHVlICs9IHNwcmluZy52ZWxvY2l0eSAqIGR0O1xuICB9XG5cbiAgcmVuZGVyKG1ldHJpY3M6IE1hY3JvTWV0cmljcywgaGlzdG9yeTogSGlzdG9yeVBvaW50W10sIGhpZ2hsaWdodERpYWxzOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIERlZXAgc2xhdGUgYnVyZWF1IGluc3RydW1lbnQgZGVjayBiYWNrZHJvcFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCBoKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjMGQxNjI4Jyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzE0MjIzYicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZ0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIHByZWNpc2lvbiB0ZWxlbWV0cnkgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMDYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBzdGVwID0gMjg7XG4gICAgZm9yIChsZXQgeCA9IHN0ZXA7IHggPCB3OyB4ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIGgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gc3RlcDsgeSA8IGg7IHkgKz0gc3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gT3B0aW9uYWwgdHV0b3JpYWwgaGlnaGxpZ2h0IHB1bHNlXG4gICAgaWYgKGhpZ2hsaWdodERpYWxzKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNDUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy50aW1lICogNC41KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDE2LCAxODUsIDEyOSwgJHtwdWxzZS50b0ZpeGVkKDIpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlUmVjdCgzLCAzLCB3IC0gNiwgaCAtIDYpO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgNjIwIHx8IGggPCAxNTA7XG4gICAgY29uc3QgcGFkWCA9IGNvbXBhY3QgPyA4IDogMTg7XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDggOiAxNjtcbiAgICBjb25zdCBjYXJkVyA9ICh3IC0gcGFkWCAqIDIgLSBnYXAgKiAyKSAvIDM7XG4gICAgY29uc3QgY2FyZFkgPSBjb21wYWN0ID8gNSA6IDEwO1xuICAgIGNvbnN0IGNhcmRIID0gaCAtIGNhcmRZICogMjtcblxuICAgIGNvbnN0IHZhbHVlcyA9IHtcbiAgICAgIGdkcDogdGhpcy5zcHJpbmdzLmdkcC52YWx1ZSxcbiAgICAgIGNwaTogdGhpcy5zcHJpbmdzLmNwaS52YWx1ZSxcbiAgICAgIHVuZW1wOiB0aGlzLnNwcmluZ3MudW5lbXAudmFsdWVcbiAgICB9O1xuICAgIGNvbnN0IHN0YXR1c2VzOiBSZWNvcmQ8J2dkcCcgfCAnY3BpJyB8ICd1bmVtcCcsIERpYWxTdGF0dXM+ID0ge1xuICAgICAgZ2RwOiBtZXRyaWNzLmdkcFN0YXR1cyxcbiAgICAgIGNwaTogbWV0cmljcy5jcGlTdGF0dXMsXG4gICAgICB1bmVtcDogbWV0cmljcy51bmVtcFN0YXR1c1xuICAgIH07XG5cbiAgICBESUFMX1NQRUNTLmZvckVhY2goKHNwZWMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IHBhZFggKyBpZHggKiAoY2FyZFcgKyBnYXApO1xuICAgICAgdGhpcy5kcmF3RGlhbENhcmQoY3R4LCB4LCBjYXJkWSwgY2FyZFcsIGNhcmRILCBzcGVjLCB2YWx1ZXNbc3BlYy5pZF0sIHN0YXR1c2VzW3NwZWMuaWRdLCBtZXRyaWNzLCBoaXN0b3J5LCBjb21wYWN0KTtcbiAgICB9KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEaWFsQ2FyZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc3BlYzogRGlhbFNwZWMsXG4gICAgYW5pbWF0ZWRWYWw6IG51bWJlcixcbiAgICBzdGF0dXM6IERpYWxTdGF0dXMsXG4gICAgbWV0cmljczogTWFjcm9NZXRyaWNzLFxuICAgIGhpc3Rvcnk6IEhpc3RvcnlQb2ludFtdLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdGhlbWUgPSBTVEFUVVNfQ09MT1JTW3N0YXR1c107XG5cbiAgICAvLyBDYXJkIHBsYXRlIHdpdGggc3VidGxlIGJldmVsXG4gICAgY3R4LnNhdmUoKTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHksIHcsIGgsIGNvbXBhY3QgPyAxMCA6IDE0KTtcbiAgICBjb25zdCBwbGF0ZUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoeCwgeSwgeCwgeSArIGgpO1xuICAgIHBsYXRlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxODI4NDQnKTtcbiAgICBwbGF0ZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMTAxYjMwJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHBsYXRlR3JhZDtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3VidGxlIGdsb3dpbmcgYm9yZGVyIHJlZmxlY3RpbmcgZGlhbCBzdGF0dXNcbiAgICBjdHgubGluZVdpZHRoID0gc3RhdHVzID09PSAncmVkJyA/IDEuOCA6IDEuMjtcbiAgICBjb25zdCBwdWxzZSA9IHN0YXR1cyA9PT0gJ3JlZCcgPyAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDUuMikgOiAwLjM1O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICBzdGF0dXMgPT09ICdyZWQnXG4gICAgICAgID8gYHJnYmEoMjQ0LCA2MywgOTQsICR7cHVsc2UudG9GaXhlZCgyKX0pYFxuICAgICAgICA6IHN0YXR1cyA9PT0gJ2FtYmVyJ1xuICAgICAgICAgID8gJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjQyKSdcbiAgICAgICAgICA6ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4zOCknO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFRpdGxlICYgU3RhdHVzIExFRFxuICAgIGNvbnN0IHRpdGxlWSA9IHkgKyAoY29tcGFjdCA/IDE2IDogMjApO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDEzfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2UyZThmMCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoc3BlYy50aXRsZSwgeCArIHcgLyAyLCB0aXRsZVkpO1xuXG4gICAgLy8gU3RhdHVzIHBpbGwgdG9wLXJpZ2h0IChkZXNrdG9wKSBvciBMRUQgZG90IChjb21wYWN0KVxuICAgIGlmICghY29tcGFjdCAmJiB3ID4gMjEwKSB7XG4gICAgICBjb25zdCBwaWxsVyA9IDc4O1xuICAgICAgY29uc3QgcGlsbEggPSAxNztcbiAgICAgIGNvbnN0IHB4ID0geCArIHcgLSBwaWxsVyAtIDEwO1xuICAgICAgY29uc3QgcHkgPSB5ICsgMTE7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHB4LCBweSwgcGlsbFcsIHBpbGxILCA5KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSB0aGVtZS5waWxsQmc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoZW1lLm1haW47XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4ICsgOSwgcHkgKyBwaWxsSCAvIDIsIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5mb250ID0gJzcwMCA4LjVweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHguZmlsbFRleHQoc3RhdHVzID09PSAnZ3JlZW4nID8gJ1RBUkdFVCcgOiBzdGF0dXMgPT09ICdhbWJlcicgPyAnQ0FVVElPTicgOiAnQUxFUlQnLCBweCArIDE3LCBweSArIHBpbGxIIC8gMiArIDAuNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSB0aGVtZS5tYWluO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4ICsgdyAtIDEyLCB0aXRsZVksIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gR2F1Z2UgR2VvbWV0cnkgXHUyMDE0IGtlZXAgY2xlYW4gdmVydGljYWwgc2VwYXJhdGlvbiBiZXR3ZWVuIGFyYywgZGlnaXRhbCByZWFkb3V0LCBhbmQgc3ViLXJlYWRvdXRcbiAgICBjb25zdCBjeCA9IHggKyB3IC8gMjtcbiAgICBjb25zdCBhcmNBcmVhVG9wID0gdGl0bGVZICsgKGNvbXBhY3QgPyAxMCA6IDEyKTtcbiAgICBjb25zdCBmb290ZXJIID0gY29tcGFjdCA/IDM0IDogNDQ7XG4gICAgY29uc3QgYXZhaWxIID0gaCAtIChhcmNBcmVhVG9wIC0geSkgLSBmb290ZXJIO1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDI2LCBNYXRoLm1pbih3ICogMC4zNiwgYXZhaWxIICogMC42NCwgNzIpKTtcbiAgICBjb25zdCBjeSA9IGFyY0FyZWFUb3AgKyByYWRpdXMgKyA0O1xuXG4gICAgY29uc3Qgc3RhcnRBbmdsZSA9IE1hdGguUEkgKiAwLjgyOyAvLyB+MTQ4IGRlZ1xuICAgIGNvbnN0IGVuZEFuZ2xlID0gTWF0aC5QSSAqIDIuMTg7IC8vIH4zOTIgZGVnICgyNDQgZGVnIHRvdGFsIHN3ZWVwKVxuICAgIGNvbnN0IHN3ZWVwID0gZW5kQW5nbGUgLSBzdGFydEFuZ2xlO1xuICAgIGNvbnN0IHZhbFRvQW5nbGUgPSAodjogbnVtYmVyKTogbnVtYmVyID0+IHtcbiAgICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChzcGVjLm1pbiwgTWF0aC5taW4oc3BlYy5tYXgsIHYpKTtcbiAgICAgIGNvbnN0IHQgPSAoY2xhbXBlZCAtIHNwZWMubWluKSAvIChzcGVjLm1heCAtIHNwZWMubWluKTtcbiAgICAgIHJldHVybiBzdGFydEFuZ2xlICsgdCAqIHN3ZWVwO1xuICAgIH07XG5cbiAgICAvLyBEYXJrIHJlY2Vzc2VkIGdhdWdlIGZhY2VcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cyAqIDAuOTQsIHN0YXJ0QW5nbGUgLSAwLjA4LCBlbmRBbmdsZSArIDAuMDgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDcsIDEyLCAyMiwgMC43MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSBjb21wYWN0ID8gOSA6IDEzO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb2xvci1jb2RlZCB6b25lIGFyY3NcbiAgICBjb25zdCBhcmNXaWR0aCA9IGNvbXBhY3QgPyA2LjUgOiA5LjU7XG4gICAgZm9yIChjb25zdCB6IG9mIHNwZWMuem9uZXMpIHtcbiAgICAgIGNvbnN0IGEwID0gdmFsVG9BbmdsZSh6LmZyb20pO1xuICAgICAgY29uc3QgYTEgPSB2YWxUb0FuZ2xlKHoudG8pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cyAqIDAuOTQsIGEwLCBhMSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBTVEFUVVNfQ09MT1JTW3ouc3RhdHVzXS5tYWluO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gei5zdGF0dXMgPT09ICdncmVlbicgPyAwLjkyIDogMC42NTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBhcmNXaWR0aDtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ2J1dHQnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gVGljayBtYXJrcyAmIG51bWVyaWMgbGFiZWxzXG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDcuNSA6IDl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwZWMudGlja3MubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHR2ID0gc3BlYy50aWNrc1tpXTtcbiAgICAgIGNvbnN0IGFuZyA9IHZhbFRvQW5nbGUodHYpO1xuICAgICAgY29uc3QgY29zID0gTWF0aC5jb3MoYW5nKTtcbiAgICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKGFuZyk7XG4gICAgICBjb25zdCBpbm5lclIgPSByYWRpdXMgKiAwLjc2O1xuICAgICAgY29uc3Qgb3V0ZXJSID0gcmFkaXVzICogMC44NztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggKyBjb3MgKiBpbm5lclIsIGN5ICsgc2luICogaW5uZXJSKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBjb3MgKiBvdXRlclIsIGN5ICsgc2luICogb3V0ZXJSKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyNiwgMjMyLCAyNDAsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGlmICghY29tcGFjdCB8fCBpICUgMiA9PT0gMCB8fCBpID09PSBzcGVjLnRpY2tzLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgY29uc3QgbGFiZWxSID0gcmFkaXVzICogMC42MjtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIwMywgMjEzLCAyMjUsIDAuNzgpJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KFN0cmluZyh0diksIGN4ICsgY29zICogbGFiZWxSLCBjeSArIHNpbiAqIGxhYmVsUik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZWQgTmVlZGxlXG4gICAgY29uc3QgbmVlZGxlQW5nID0gdmFsVG9BbmdsZShhbmltYXRlZFZhbCk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZShuZWVkbGVBbmcpO1xuXG4gICAgLy8gU3VidGxlIG5lZWRsZSBnbG93XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gdGhlbWUuZ2xvdztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuXG4gICAgLy8gVGFwZXJlZCBuZWVkbGUgYm9keVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKC1yYWRpdXMgKiAwLjE2LCAtMi40KTtcbiAgICBjdHgubGluZVRvKHJhZGl1cyAqIDAuODIsIDApO1xuICAgIGN0eC5saW5lVG8oLXJhZGl1cyAqIDAuMTYsIDIuNCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEFjY2VudCB0aXBcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhyYWRpdXMgKiAwLjU1LCAtMS4yKTtcbiAgICBjdHgubGluZVRvKHJhZGl1cyAqIDAuODQsIDApO1xuICAgIGN0eC5saW5lVG8ocmFkaXVzICogMC41NSwgMS4yKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHRoZW1lLm1haW47XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ2VudGVyIGh1YiBjYXBcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIGNvbXBhY3QgPyA0LjUgOiA2LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwZjE3MmEnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdGhlbWUubWFpbjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBEaWdpdGFsIHByaW1hcnkgcmVhZG91dCB3aXRoIGRhcmsgcGxhdGUgcmlnaHQgYmVsb3cgaHViXG4gICAgY29uc3QgZGlzcGxheVZhbCA9XG4gICAgICBzcGVjLmlkID09PSAnZ2RwJ1xuICAgICAgICA/IGAke21ldHJpY3MucmVhbEdkcCA+PSAwID8gJysnIDogJyd9JHttZXRyaWNzLnJlYWxHZHAudG9GaXhlZCgxKX0lYFxuICAgICAgICA6IHNwZWMuaWQgPT09ICdjcGknXG4gICAgICAgICAgPyBgJHttZXRyaWNzLmNwaS50b0ZpeGVkKDEpfSVgXG4gICAgICAgICAgOiBgJHttZXRyaWNzLnVuZW1wbG95bWVudC50b0ZpeGVkKDEpfSVgO1xuXG4gICAgY29uc3QgcmVhZG91dFkgPSBjeSArIHJhZGl1cyAqIDAuNTY7XG4gICAgY29uc3QgcmVhZG91dFcgPSBjb21wYWN0ID8gNTggOiA4MjtcbiAgICBjb25zdCByZWFkb3V0SCA9IGNvbXBhY3QgPyAxOCA6IDI0O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgY3ggLSByZWFkb3V0VyAvIDIsIHJlYWRvdXRZIC0gcmVhZG91dEggLyAyLCByZWFkb3V0VywgcmVhZG91dEgsIDYpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMSwgMTksIDM0LCAwLjkpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTMgOiAxOH1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFN0eWxlID0gdGhlbWUubWFpbjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChkaXNwbGF5VmFsLCBjeCwgcmVhZG91dFkgKyAwLjUpO1xuXG4gICAgLy8gU3ViLXJlYWRvdXQgaW5mbyBsaW5lIGNsZWFubHkgYmVsb3cgdGhlIGdhdWdlIChoaWRkZW4gb24gdWx0cmEtc2hvcnQgbGFuZHNjYXBlIHBob25lIGJhcnMpXG4gICAgaWYgKGggPj0gMTM1KSB7XG4gICAgICBjb25zdCBzdWJZID0geSArIGggLSAoY29tcGFjdCA/IDE2IDogMjQpO1xuICAgICAgY3R4LmZvbnQgPSBgNjAwICR7Y29tcGFjdCA/IDguNSA6IDEwLjV9cHggXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNjYmQ1ZTEnO1xuICAgICAgbGV0IHN1YlRleHQgPSAnJztcbiAgICAgIGlmIChzcGVjLmlkID09PSAnZ2RwJykge1xuICAgICAgICBzdWJUZXh0ID0gY29tcGFjdFxuICAgICAgICAgID8gYE5vbSAke21ldHJpY3Mubm9taW5hbEdkcCA+PSAwID8gJysnIDogJyd9JHttZXRyaWNzLm5vbWluYWxHZHAudG9GaXhlZCgxKX0lYFxuICAgICAgICAgIDogYE5vbWluYWw6ICR7bWV0cmljcy5ub21pbmFsR2RwID49IDAgPyAnKycgOiAnJ30ke21ldHJpY3Mubm9taW5hbEdkcC50b0ZpeGVkKDEpfSUgIFx1MjAyMiAgVGFyZ2V0OiAyLjBcdTIwMTMzLjYlYDtcbiAgICAgIH0gZWxzZSBpZiAoc3BlYy5pZCA9PT0gJ2NwaScpIHtcbiAgICAgICAgc3ViVGV4dCA9IGNvbXBhY3RcbiAgICAgICAgICA/IGBUYXJnZXQgfjIlYFxuICAgICAgICAgIDogYFRhcmdldDogfjIuMCUgIFx1MjAyMiAgT2ZmaWNpYWw6ICR7bWV0cmljcy50cnVlQ3BpLnRvRml4ZWQoMSl9JWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdWJUZXh0ID0gY29tcGFjdFxuICAgICAgICAgID8gYE5hdCB+NC41JWBcbiAgICAgICAgICA6IGBGOiR7bWV0cmljcy5mcmljdGlvbmFsUmF0ZS50b0ZpeGVkKDEpfSAgUzoke21ldHJpY3Muc3RydWN0dXJhbFJhdGUudG9GaXhlZCgxKX0gIEM6JHtNYXRoLm1heCgwLCBtZXRyaWNzLmN5Y2xpY2FsUmF0ZSkudG9GaXhlZCgxKX0lYDtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsVGV4dChzdWJUZXh0LCBjeCwgc3ViWSk7XG4gICAgfVxuXG4gICAgLy8gTWluaSBzcGFya2xpbmUgaGlzdG9yeSBhbG9uZyBib3R0b20gc3RyaXBcbiAgICBpZiAoaGlzdG9yeS5sZW5ndGggPj0gMikge1xuICAgICAgY29uc3Qgc3BYID0geCArIDE2O1xuICAgICAgY29uc3Qgc3BXID0gdyAtIDMyO1xuICAgICAgY29uc3Qgc3BZID0geSArIGggLSAoY29tcGFjdCA/IDEwIDogMTIpO1xuICAgICAgY29uc3Qgc3BIID0gY29tcGFjdCA/IDYgOiA4O1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBoaXN0b3J5LmZvckVhY2goKHB0LCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IHB4ID0gc3BYICsgKGkgLyBNYXRoLm1heCgxLCBoaXN0b3J5Lmxlbmd0aCAtIDEpKSAqIHNwVztcbiAgICAgICAgY29uc3QgcmF3ID0gc3BlYy5pZCA9PT0gJ2dkcCcgPyBwdC5yZWFsR2RwIDogc3BlYy5pZCA9PT0gJ2NwaScgPyBwdC5jcGkgOiBwdC51bmVtcGxveW1lbnQ7XG4gICAgICAgIGNvbnN0IG5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAocmF3IC0gc3BlYy5taW4pIC8gKHNwZWMubWF4IC0gc3BlYy5taW4pKSk7XG4gICAgICAgIGNvbnN0IHB5ID0gc3BZICsgc3BIIC0gbm9ybSAqIHNwSDtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoZW1lLm1haW47XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjcyO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHI6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ3BpU2VjdG9yLFxuICBEaWFsU3RhdHVzLFxuICBGaXNjYWxTdGFuY2UsXG4gIEhpc3RvcnlQb2ludCxcbiAgTWFjcm9FdmVudCxcbiAgTWFjcm9NZXRyaWNzLFxuICBQb2xpY3lTdGF0ZSxcbiAgUmVtZWR5VHlwZVxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IE1BQ1JPX0VWRU5UUyB9IGZyb20gJy4vZGF0YSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX0NQSV9TRUNUT1JTOiBDcGlTZWN0b3JbXSA9IFtcbiAgeyBpZDogJ2hvdXNpbmcnLCBsYWJlbDogJ0hvdXNpbmcgJiBSZW50Jywgd2VpZ2h0OiA0MCwgb2ZmaWNpYWxXZWlnaHQ6IDQwLCBwcmljZUNoYW5nZTogMi40IH0sXG4gIHsgaWQ6ICdmb29kJywgbGFiZWw6ICdGb29kICYgR3JvY2VyaWVzJywgd2VpZ2h0OiAyMiwgb2ZmaWNpYWxXZWlnaHQ6IDIyLCBwcmljZUNoYW5nZTogMi4wIH0sXG4gIHsgaWQ6ICdlbmVyZ3knLCBsYWJlbDogJ0VuZXJneSAmIEdhcycsIHdlaWdodDogMTYsIG9mZmljaWFsV2VpZ2h0OiAxNiwgcHJpY2VDaGFuZ2U6IDEuOCB9LFxuICB7IGlkOiAnY2FyZScsIGxhYmVsOiAnSGVhbHRoICYgRWR1Y2F0aW9uJywgd2VpZ2h0OiAyMiwgb2ZmaWNpYWxXZWlnaHQ6IDIyLCBwcmljZUNoYW5nZTogMi41IH1cbl07XG5cbmV4cG9ydCBjb25zdCBGSVNDQUxfU1RBTkNFX0VGRkVDVDogUmVjb3JkPEZpc2NhbFN0YW5jZSwgeyBsYWJlbDogc3RyaW5nOyBkZW1hbmQ6IG51bWJlcjsgaW5mbGF0aW9uOiBudW1iZXI7IGRlc2M6IHN0cmluZyB9PiA9IHtcbiAgYXVzdGVyaXR5OiB7IGxhYmVsOiAnQXVzdGVyaXR5ICgtMiUpJywgZGVtYW5kOiAtMS4zLCBpbmZsYXRpb246IC0wLjYsIGRlc2M6ICdDdXRzIHNwZW5kaW5nIHRvIGNvb2wgcHJpY2VzJyB9LFxuICBiYWxhbmNlZDogeyBsYWJlbDogJ0JhbGFuY2VkICgwJSknLCBkZW1hbmQ6IDAuMCwgaW5mbGF0aW9uOiAwLjAsIGRlc2M6ICdOZXV0cmFsIGdvdmVybm1lbnQgYnVkZ2V0JyB9LFxuICBzdGltdWx1czogeyBsYWJlbDogJ1N0aW11bHVzICgrMiUpJywgZGVtYW5kOiAxLjIsIGluZmxhdGlvbjogMC41LCBkZXNjOiAnVGFyZ2V0ZWQgam9icyAmIGRlbWFuZCBib29zdCcgfSxcbiAgc3VyZ2U6IHsgbGFiZWw6ICdTdXJnZSAoKzQlKScsIGRlbWFuZDogMi4zLCBpbmZsYXRpb246IDEuMywgZGVzYzogJ0VtZXJnZW5jeSBzcGVuZGluZyBpbmplY3Rpb24nIH1cbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcm91bmQxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLnJvdW5kKHYgKiAxMCkgLyAxMDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEdkcFN0YXR1cyhyZWFsR2RwOiBudW1iZXIpOiBEaWFsU3RhdHVzIHtcbiAgaWYgKHJlYWxHZHAgPj0gMi4wICYmIHJlYWxHZHAgPD0gMy42KSByZXR1cm4gJ2dyZWVuJztcbiAgaWYgKChyZWFsR2RwID49IDAuOCAmJiByZWFsR2RwIDwgMi4wKSB8fCAocmVhbEdkcCA+IDMuNiAmJiByZWFsR2RwIDw9IDUuMCkpIHJldHVybiAnYW1iZXInO1xuICByZXR1cm4gJ3JlZCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDcGlTdGF0dXMoY3BpOiBudW1iZXIpOiBEaWFsU3RhdHVzIHtcbiAgaWYgKGNwaSA+PSAxLjQgJiYgY3BpIDw9IDIuNykgcmV0dXJuICdncmVlbic7XG4gIGlmICgoY3BpID49IDAuNCAmJiBjcGkgPCAxLjQpIHx8IChjcGkgPiAyLjcgJiYgY3BpIDw9IDQuMCkpIHJldHVybiAnYW1iZXInO1xuICByZXR1cm4gJ3JlZCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRVbmVtcFN0YXR1cyh1bmVtcDogbnVtYmVyKTogRGlhbFN0YXR1cyB7XG4gIGlmICh1bmVtcCA+PSAzLjYgJiYgdW5lbXAgPD0gNS4yKSByZXR1cm4gJ2dyZWVuJztcbiAgaWYgKCh1bmVtcCA+PSAyLjggJiYgdW5lbXAgPCAzLjYpIHx8ICh1bmVtcCA+IDUuMiAmJiB1bmVtcCA8PSA3LjApKSByZXR1cm4gJ2FtYmVyJztcbiAgcmV0dXJuICdyZWQnO1xufVxuXG5leHBvcnQgY2xhc3MgTWFjcm9TaW11bGF0aW9uIHtcbiAgcXVhcnRlciA9IDE7XG4gIG1heFF1YXJ0ZXJzID0gMTI7XG4gIHNjb3JlID0gMDtcbiAgbGl2ZXMgPSA1O1xuICBtYXhMaXZlcyA9IDU7XG4gIGNhc2VzU29sdmVkID0gMDtcblxuICBwb2xpY3k6IFBvbGljeVN0YXRlID0ge1xuICAgIGludGVyZXN0UmF0ZTogMy41LFxuICAgIG1vbmV5R3Jvd3RoOiAzLjAsXG4gICAgZmlzY2FsU3RhbmNlOiAnYmFsYW5jZWQnXG4gIH07XG5cbiAgc2VjdG9yczogQ3BpU2VjdG9yW10gPSBERUZBVUxUX0NQSV9TRUNUT1JTLm1hcChzID0+ICh7IC4uLnMgfSkpO1xuXG4gIC8vIEludGVybmFsIHVuZGVybHlpbmcgc3RhdGVcbiAgbm9taW5hbEdkcCA9IDQuOTtcbiAgcmVhbEdkcCA9IDIuNjtcbiAgYmFzZUluZmxhdGlvbiA9IDIuMjtcbiAgZnJpY3Rpb25hbFJhdGUgPSAyLjE7XG4gIHN0cnVjdHVyYWxSYXRlID0gMi4yO1xuICBjeWNsaWNhbFJhdGUgPSAwLjI7XG4gIHByb2R1Y3Rpb25DYXBhY2l0eSA9IDIuODtcbiAgZW50ZXJwcmlzZVpvbmVzID0gMDtcblxuICBoaXN0b3J5OiBIaXN0b3J5UG9pbnRbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMucmVzZXQoKTtcbiAgfVxuXG4gIHJlc2V0KCk6IHZvaWQge1xuICAgIHRoaXMucXVhcnRlciA9IDE7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDU7XG4gICAgdGhpcy5jYXNlc1NvbHZlZCA9IDA7XG4gICAgdGhpcy5wb2xpY3kgPSB7XG4gICAgICBpbnRlcmVzdFJhdGU6IDMuNSxcbiAgICAgIG1vbmV5R3Jvd3RoOiAzLjAsXG4gICAgICBmaXNjYWxTdGFuY2U6ICdiYWxhbmNlZCdcbiAgICB9O1xuICAgIHRoaXMuc2VjdG9ycyA9IERFRkFVTFRfQ1BJX1NFQ1RPUlMubWFwKHMgPT4gKHsgLi4ucyB9KSk7XG4gICAgdGhpcy5ub21pbmFsR2RwID0gNC45O1xuICAgIHRoaXMucmVhbEdkcCA9IDIuNjtcbiAgICB0aGlzLmJhc2VJbmZsYXRpb24gPSAyLjI7XG4gICAgdGhpcy5mcmljdGlvbmFsUmF0ZSA9IDIuMTtcbiAgICB0aGlzLnN0cnVjdHVyYWxSYXRlID0gMi4yO1xuICAgIHRoaXMuY3ljbGljYWxSYXRlID0gMC4yO1xuICAgIHRoaXMucHJvZHVjdGlvbkNhcGFjaXR5ID0gMi44O1xuICAgIHRoaXMuZW50ZXJwcmlzZVpvbmVzID0gMDtcbiAgICB0aGlzLmFwcGx5RXZlbnRTZWN0b3JzKHRoaXMuZ2V0Q3VycmVudEV2ZW50KCkpO1xuICAgIGNvbnN0IG0gPSB0aGlzLmdldE1ldHJpY3MoKTtcbiAgICB0aGlzLmhpc3RvcnkgPSBbXG4gICAgICB7XG4gICAgICAgIHF1YXJ0ZXI6IDEsXG4gICAgICAgIHJlYWxHZHA6IG0ucmVhbEdkcCxcbiAgICAgICAgbm9taW5hbEdkcDogbS5ub21pbmFsR2RwLFxuICAgICAgICBjcGk6IG0uY3BpLFxuICAgICAgICB1bmVtcGxveW1lbnQ6IG0udW5lbXBsb3ltZW50XG4gICAgICB9XG4gICAgXTtcbiAgfVxuXG4gIGdldEN1cnJlbnRFdmVudCgpOiBNYWNyb0V2ZW50IHtcbiAgICBjb25zdCBpZHggPSBjbGFtcCh0aGlzLnF1YXJ0ZXIgLSAxLCAwLCBNQUNST19FVkVOVFMubGVuZ3RoIC0gMSk7XG4gICAgcmV0dXJuIE1BQ1JPX0VWRU5UU1tpZHhdO1xuICB9XG5cbiAgYXBwbHlFdmVudFNlY3RvcnMoZXY6IE1hY3JvRXZlbnQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zZWN0b3JzKSB7XG4gICAgICBzLnByaWNlQ2hhbmdlID0gZXYuc2VjdG9yUHJpY2VDaGFuZ2VzW3MuaWRdO1xuICAgIH1cbiAgfVxuXG4gIHNldFNlY3RvcldlaWdodChpZDogQ3BpU2VjdG9yWydpZCddLCBuZXdXZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IGNsYW1wKE1hdGgucm91bmQobmV3V2VpZ2h0KSwgNSwgNzApO1xuICAgIGNvbnN0IGN1cnJlbnQgPSB0aGlzLnNlY3RvcnMuZmluZChzID0+IHMuaWQgPT09IGlkKTtcbiAgICBpZiAoIWN1cnJlbnQpIHJldHVybjtcbiAgICBjb25zdCBvdGhlcnMgPSB0aGlzLnNlY3RvcnMuZmlsdGVyKHMgPT4gcy5pZCAhPT0gaWQpO1xuICAgIGNvbnN0IHJlbWFpbmluZyA9IDEwMCAtIHRhcmdldDtcbiAgICBjb25zdCBvdGhlcnNTdW0gPSBvdGhlcnMucmVkdWNlKChhY2MsIHMpID0+IGFjYyArIHMud2VpZ2h0LCAwKTtcblxuICAgIGN1cnJlbnQud2VpZ2h0ID0gdGFyZ2V0O1xuICAgIGxldCBhbGxvY2F0ZWQgPSAwO1xuICAgIG90aGVycy5mb3JFYWNoKChzLCBpKSA9PiB7XG4gICAgICBpZiAoaSA9PT0gb3RoZXJzLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgcy53ZWlnaHQgPSBNYXRoLm1heCg1LCByZW1haW5pbmcgLSBhbGxvY2F0ZWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc2hhcmUgPSBvdGhlcnNTdW0gPiAwID8gTWF0aC5yb3VuZCgocy53ZWlnaHQgLyBvdGhlcnNTdW0pICogcmVtYWluaW5nKSA6IE1hdGgucm91bmQocmVtYWluaW5nIC8gb3RoZXJzLmxlbmd0aCk7XG4gICAgICAgIHMud2VpZ2h0ID0gTWF0aC5tYXgoNSwgc2hhcmUpO1xuICAgICAgICBhbGxvY2F0ZWQgKz0gcy53ZWlnaHQ7XG4gICAgICB9XG4gICAgfSk7XG4gICAgLy8gRW5zdXJlIGV4YWN0IHN1bSBvZiAxMDBcbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuc2VjdG9ycy5yZWR1Y2UoKGFjYywgcykgPT4gYWNjICsgcy53ZWlnaHQsIDApO1xuICAgIGlmICh0b3RhbCAhPT0gMTAwKSB7XG4gICAgICBjb25zdCBhZGp1c3QgPSBvdGhlcnNbMF07XG4gICAgICBhZGp1c3Qud2VpZ2h0ID0gY2xhbXAoYWRqdXN0LndlaWdodCArICgxMDAgLSB0b3RhbCksIDUsIDcwKTtcbiAgICB9XG4gIH1cblxuICByZXNldE9mZmljaWFsQmFza2V0KCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNlY3RvcnMpIHtcbiAgICAgIHMud2VpZ2h0ID0gcy5vZmZpY2lhbFdlaWdodDtcbiAgICB9XG4gIH1cblxuICBnZXRCYXNrZXRXZWlnaHRlZEluZmxhdGlvbih1c2VPZmZpY2lhbCA9IGZhbHNlKTogbnVtYmVyIHtcbiAgICBsZXQgc3VtID0gMDtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zZWN0b3JzKSB7XG4gICAgICBjb25zdCB3ID0gdXNlT2ZmaWNpYWwgPyBzLm9mZmljaWFsV2VpZ2h0IDogcy53ZWlnaHQ7XG4gICAgICBzdW0gKz0gKHcgLyAxMDApICogcy5wcmljZUNoYW5nZTtcbiAgICB9XG4gICAgcmV0dXJuIHN1bTtcbiAgfVxuXG4gIGdldE1ldHJpY3MoKTogTWFjcm9NZXRyaWNzIHtcbiAgICAvLyBDb21iaW5lIHVuZGVybHlpbmcgbW9uZXRhcnkvZGVtYW5kIGluZmxhdGlvbiB3aXRoIGN1cnJlbnQgQ1BJIGJhc2tldCB3ZWlnaHRlZCBzZWN0b3IgcHJpY2VzXG4gICAgY29uc3QgYmFza2V0Q3BpID0gdGhpcy5nZXRCYXNrZXRXZWlnaHRlZEluZmxhdGlvbihmYWxzZSk7XG4gICAgY29uc3Qgb2ZmaWNpYWxCYXNrZXRDcGkgPSB0aGlzLmdldEJhc2tldFdlaWdodGVkSW5mbGF0aW9uKHRydWUpO1xuXG4gICAgLy8gRXhjZXNzIG1vbmV5IHByaW50aW5nIGFib3ZlIHByb2R1Y3Rpb24gY2FwYWNpdHkgYWRkcyBpbW1lZGlhdGUgaW5mbGF0aW9uIHByZXNzdXJlIHByZXZpZXdcbiAgICBjb25zdCBtb25leUV4Y2VzcyA9IE1hdGgubWF4KDAsIHRoaXMucG9saWN5Lm1vbmV5R3Jvd3RoIC0gKHRoaXMucHJvZHVjdGlvbkNhcGFjaXR5ICsgMS4yKSkgKiAwLjI1O1xuICAgIGNvbnN0IG1lYXN1cmVkQ3BpID0gY2xhbXAocm91bmQxKHRoaXMuYmFzZUluZmxhdGlvbiAqIDAuNTUgKyBiYXNrZXRDcGkgKiAwLjQ1ICsgbW9uZXlFeGNlc3MpLCAtMi4wLCAxMC4wKTtcbiAgICBjb25zdCB0cnVlQ3BpID0gY2xhbXAocm91bmQxKHRoaXMuYmFzZUluZmxhdGlvbiAqIDAuNTUgKyBvZmZpY2lhbEJhc2tldENwaSAqIDAuNDUgKyBtb25leUV4Y2VzcyksIC0yLjAsIDEwLjApO1xuXG4gICAgLy8gUmVhbCBHRFAgPSBOb21pbmFsIEdEUCAtIE1lYXN1cmVkIENQSSAodGVhY2hpbmcgdGhlIGV4YWN0IEZpc2hlciAvIGRlZmxhdG9yIGludHVpdGlvbiEpXG4gICAgY29uc3QgcmVhbEdkcCA9IGNsYW1wKHJvdW5kMSh0aGlzLm5vbWluYWxHZHAgLSBtZWFzdXJlZENwaSksIC02LjAsIDguMCk7XG4gICAgY29uc3QgdW5lbXBsb3ltZW50ID0gY2xhbXAocm91bmQxKHRoaXMuZnJpY3Rpb25hbFJhdGUgKyB0aGlzLnN0cnVjdHVyYWxSYXRlICsgdGhpcy5jeWNsaWNhbFJhdGUpLCAyLjAsIDEyLjApO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIG5vbWluYWxHZHA6IHJvdW5kMSh0aGlzLm5vbWluYWxHZHApLFxuICAgICAgcmVhbEdkcCxcbiAgICAgIGNwaTogbWVhc3VyZWRDcGksXG4gICAgICB0cnVlQ3BpLFxuICAgICAgdW5lbXBsb3ltZW50LFxuICAgICAgZnJpY3Rpb25hbFJhdGU6IHJvdW5kMSh0aGlzLmZyaWN0aW9uYWxSYXRlKSxcbiAgICAgIHN0cnVjdHVyYWxSYXRlOiByb3VuZDEodGhpcy5zdHJ1Y3R1cmFsUmF0ZSksXG4gICAgICBjeWNsaWNhbFJhdGU6IHJvdW5kMSh0aGlzLmN5Y2xpY2FsUmF0ZSksXG4gICAgICBwcm9kdWN0aW9uQ2FwYWNpdHk6IHJvdW5kMSh0aGlzLnByb2R1Y3Rpb25DYXBhY2l0eSksXG4gICAgICBlbnRlcnByaXNlWm9uZXM6IHRoaXMuZW50ZXJwcmlzZVpvbmVzLFxuICAgICAgZ2RwU3RhdHVzOiBnZXRHZHBTdGF0dXMocmVhbEdkcCksXG4gICAgICBjcGlTdGF0dXM6IGdldENwaVN0YXR1cyhtZWFzdXJlZENwaSksXG4gICAgICB1bmVtcFN0YXR1czogZ2V0VW5lbXBTdGF0dXModW5lbXBsb3ltZW50KVxuICAgIH07XG4gIH1cblxuICBhcHBseVdvcmtlclJlbWVkeShyZW1lZHk6IFJlbWVkeVR5cGUsIGlzQ29ycmVjdDogYm9vbGVhbik6IHsgcG9pbnRzOiBudW1iZXI7IGVmZmVjdFRleHQ6IHN0cmluZyB9IHtcbiAgICBpZiAoIWlzQ29ycmVjdCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcG9pbnRzOiAxMCxcbiAgICAgICAgZWZmZWN0VGV4dDogJ1BhcnRpYWwgY3JlZGl0ICgrMTAgcHRzKS4gTWlzbWF0Y2hlZCByZW1lZGllcyBoYXZlIGxpbWl0ZWQgZWZmZWN0IG9uIHRoZSByb290IGNhdXNlLidcbiAgICAgIH07XG4gICAgfVxuICAgIHRoaXMuY2FzZXNTb2x2ZWQgKz0gMTtcbiAgICBpZiAocmVtZWR5ID09PSAnam9iX3BvcnRhbCcpIHtcbiAgICAgIHRoaXMuZnJpY3Rpb25hbFJhdGUgPSBjbGFtcCh0aGlzLmZyaWN0aW9uYWxSYXRlIC0gMC4xOCwgMS40LCAzLjApO1xuICAgICAgdGhpcy5zY29yZSArPSA2NTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHBvaW50czogNjUsXG4gICAgICAgIGVmZmVjdFRleHQ6ICcrNjUgcHRzISBKb2ItTWF0Y2hpbmcgUG9ydGFsIGxvd2VyZWQgRnJpY3Rpb25hbCB1bmVtcGxveW1lbnQgYnkgMC4yJS4nXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAocmVtZWR5ID09PSAnZW50ZXJwcmlzZV96b25lJykge1xuICAgICAgdGhpcy5lbnRlcnByaXNlWm9uZXMgKz0gMTtcbiAgICAgIHRoaXMuc3RydWN0dXJhbFJhdGUgPSBjbGFtcCh0aGlzLnN0cnVjdHVyYWxSYXRlIC0gMC4zNSwgMS4yLCA0LjUpO1xuICAgICAgdGhpcy5wcm9kdWN0aW9uQ2FwYWNpdHkgPSBjbGFtcCh0aGlzLnByb2R1Y3Rpb25DYXBhY2l0eSArIDAuMiwgMi4yLCA0LjUpO1xuICAgICAgdGhpcy5zY29yZSArPSA3NTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHBvaW50czogNzUsXG4gICAgICAgIGVmZmVjdFRleHQ6ICcrNzUgcHRzISBSZWdpb25hbCBFbnRlcnByaXNlIFpvbmUgbGF1bmNoZWQ6IFN0cnVjdHVyYWwgZmxvb3IgXHUyMjEyMC4zNSUgJiBSZWFsIENhcGFjaXR5ICswLjIlISdcbiAgICAgIH07XG4gICAgfVxuICAgIC8vIGRlbWFuZF9ib29zdFxuICAgIHRoaXMuY3ljbGljYWxSYXRlID0gY2xhbXAodGhpcy5jeWNsaWNhbFJhdGUgLSAwLjU1LCAtMC41LCA2LjApO1xuICAgIHRoaXMubm9taW5hbEdkcCA9IGNsYW1wKHRoaXMubm9taW5hbEdkcCArIDAuNCwgLTUuMCwgMTQuMCk7XG4gICAgdGhpcy5zY29yZSArPSA2NTtcbiAgICByZXR1cm4ge1xuICAgICAgcG9pbnRzOiA2NSxcbiAgICAgIGVmZmVjdFRleHQ6ICcrNjUgcHRzISBBZ2dyZWdhdGUgRGVtYW5kIEJvb3N0IHJlaGlyZWQgY3ljbGljYWwgd29ya2VycyAoXHUyMjEyMC41JSB1bmVtcGxveW1lbnQpLidcbiAgICB9O1xuICB9XG5cbiAgYWR2YW5jZVF1YXJ0ZXIoKToge1xuICAgIHF1YXJ0ZXJQb2ludHM6IG51bWJlcjtcbiAgICByZWRDb3VudDogbnVtYmVyO1xuICAgIGdyZWVuQ291bnQ6IG51bWJlcjtcbiAgICB0cnVzdExvc3Q6IGJvb2xlYW47XG4gICAgZW5kZWQ6ICdub25lJyB8ICd2aWN0b3J5JyB8ICdnYW1lb3Zlcic7XG4gICAgc3VtbWFyeTogc3RyaW5nO1xuICB9IHtcbiAgICAvLyAxLiBTY29yZSB0aGUgY3VycmVudCBxdWFydGVyJ3MgZW5kaW5nIGVxdWlsaWJyaXVtIGJlZm9yZSB0cmFuc2l0aW9uaW5nIHRvIG5leHQgcXVhcnRlclxuICAgIGNvbnN0IGN1cnJlbnQgPSB0aGlzLmdldE1ldHJpY3MoKTtcbiAgICBjb25zdCBzdGF0dXNlczogRGlhbFN0YXR1c1tdID0gW2N1cnJlbnQuZ2RwU3RhdHVzLCBjdXJyZW50LmNwaVN0YXR1cywgY3VycmVudC51bmVtcFN0YXR1c107XG4gICAgY29uc3QgZ3JlZW5Db3VudCA9IHN0YXR1c2VzLmZpbHRlcihzID0+IHMgPT09ICdncmVlbicpLmxlbmd0aDtcbiAgICBjb25zdCBhbWJlckNvdW50ID0gc3RhdHVzZXMuZmlsdGVyKHMgPT4gcyA9PT0gJ2FtYmVyJykubGVuZ3RoO1xuICAgIGNvbnN0IHJlZENvdW50ID0gc3RhdHVzZXMuZmlsdGVyKHMgPT4gcyA9PT0gJ3JlZCcpLmxlbmd0aDtcblxuICAgIC8vIEJvbnVzIGZvciBrZWVwaW5nIENQSSBiYXNrZXQgcmVhc29uYWJseSBjbG9zZSB0byByZWFsIGhvdXNlaG9sZCBzcGVuZGluZ1xuICAgIGNvbnN0IGJhc2tldERyaWZ0ID0gdGhpcy5zZWN0b3JzLnJlZHVjZSgoYWNjLCBzKSA9PiBhY2MgKyBNYXRoLmFicyhzLndlaWdodCAtIHMub2ZmaWNpYWxXZWlnaHQpLCAwKTtcbiAgICBjb25zdCBjcGlBY2N1cmFjeUJvbnVzID0gYmFza2V0RHJpZnQgPD0gMTYgPyAyNSA6IDA7XG5cbiAgICBjb25zdCBxdWFydGVyUG9pbnRzID0gZ3JlZW5Db3VudCAqIDEwMCArIGFtYmVyQ291bnQgKiA0MCArIGNwaUFjY3VyYWN5Qm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBxdWFydGVyUG9pbnRzO1xuXG4gICAgbGV0IHRydXN0TG9zdCA9IGZhbHNlO1xuICAgIGlmIChyZWRDb3VudCA+PSAyKSB7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgdHJ1c3RMb3N0ID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKGdyZWVuQ291bnQgPT09IDMgJiYgdGhpcy5saXZlcyA8IHRoaXMubWF4TGl2ZXMpIHtcbiAgICAgIC8vIFJld2FyZCBwZXJmZWN0aW9uIHdpdGggKzEgdHJ1c3QgcmVjb3ZlcnkhXG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5taW4odGhpcy5tYXhMaXZlcywgdGhpcy5saXZlcyArIDEpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHF1YXJ0ZXJQb2ludHMsXG4gICAgICAgIHJlZENvdW50LFxuICAgICAgICBncmVlbkNvdW50LFxuICAgICAgICB0cnVzdExvc3QsXG4gICAgICAgIGVuZGVkOiAnZ2FtZW92ZXInLFxuICAgICAgICBzdW1tYXJ5OiAnQnVyZWF1IFRydXN0IHJlYWNoZWQgemVybyBhZnRlciBzdXN0YWluZWQgcmVkLXpvbmUgaW1iYWxhbmNlcy4nXG4gICAgICB9O1xuICAgIH1cblxuICAgIGlmICh0aGlzLnF1YXJ0ZXIgPj0gdGhpcy5tYXhRdWFydGVycykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcXVhcnRlclBvaW50cyxcbiAgICAgICAgcmVkQ291bnQsXG4gICAgICAgIGdyZWVuQ291bnQsXG4gICAgICAgIHRydXN0TG9zdCxcbiAgICAgICAgZW5kZWQ6ICd2aWN0b3J5JyxcbiAgICAgICAgc3VtbWFyeTogJ1lvdSBjb21wbGV0ZWQgYWxsIDEyIHF1YXJ0ZXJzIGFzIENoaWVmIE1hY3JvZWNvbm9taWMgQW5hbHlzdCEnXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIDIuIEFkdmFuY2UgdG8gbmV4dCBxdWFydGVyIGFuZCBhcHBseSBwb2xpY3kgKyBuZXh0IGV2ZW50IHNob2NrXG4gICAgdGhpcy5xdWFydGVyICs9IDE7XG4gICAgY29uc3QgZXYgPSB0aGlzLmdldEN1cnJlbnRFdmVudCgpO1xuICAgIHRoaXMuYXBwbHlFdmVudFNlY3RvcnMoZXYpO1xuXG4gICAgY29uc3QgZmlzY2FsID0gRklTQ0FMX1NUQU5DRV9FRkZFQ1RbdGhpcy5wb2xpY3kuZmlzY2FsU3RhbmNlXTtcbiAgICAvLyBOZXV0cmFsIGludGVyZXN0IHJhdGUgaXMgfjMuNSUuIEhpZ2hlciByYXRlcyBjb29sIGRlbWFuZCAmIGluZmxhdGlvbjsgbG93ZXIgcmF0ZXMgc3RpbXVsYXRlLlxuICAgIGNvbnN0IHJhdGVEZWx0YSA9IDMuNSAtIHRoaXMucG9saWN5LmludGVyZXN0UmF0ZTsgLy8gcG9zaXRpdmUgPSBzdGltdWxhdGl2ZSwgbmVnYXRpdmUgPSBjb29saW5nXG5cbiAgICAvLyBFeGNlc3MgbW9uZXkgZ3Jvd3RoIGFib3ZlIHJlYWwgY2FwYWNpdHkgZHJpdmVzIHB1cmUgaW5mbGF0aW9uIChNViA9IFBZIGludHVpdGlvbilcbiAgICBjb25zdCBleGNlc3NNb25leSA9IE1hdGgubWF4KDAsIHRoaXMucG9saWN5Lm1vbmV5R3Jvd3RoIC0gdGhpcy5wcm9kdWN0aW9uQ2FwYWNpdHkpO1xuICAgIGNvbnN0IG1vbmV5SW5mbGF0aW9uUHVzaCA9IGV4Y2Vzc01vbmV5ICogMC40MjtcbiAgICBjb25zdCBtb25leURlbWFuZFB1c2ggPSBNYXRoLm1pbih0aGlzLnBvbGljeS5tb25leUdyb3d0aCAtIDMuMCwgMi4wKSAqIDAuMTg7XG5cbiAgICAvLyBDb21wdXRlIG5ldyBiYXNlIGluZmxhdGlvblxuICAgIGNvbnN0IHRhcmdldEluZmxhdGlvbiA9XG4gICAgICAyLjAgK1xuICAgICAgcmF0ZURlbHRhICogMC4zNSArXG4gICAgICBmaXNjYWwuaW5mbGF0aW9uICtcbiAgICAgIG1vbmV5SW5mbGF0aW9uUHVzaCArXG4gICAgICBldi5kZW1hbmRTaG9jayAqIDAuMzUgK1xuICAgICAgKHRoaXMuY3ljbGljYWxSYXRlIDwgMCA/IDAuNSA6IDApO1xuXG4gICAgdGhpcy5iYXNlSW5mbGF0aW9uID0gY2xhbXAodGhpcy5iYXNlSW5mbGF0aW9uICogMC40MiArIHRhcmdldEluZmxhdGlvbiAqIDAuNTgsIC0yLjAsIDEwLjUpO1xuXG4gICAgLy8gQ29tcHV0ZSByZWFsIG91dHB1dCBpbXB1bHNlIChjYXBwZWQgYnkgcHJvZHVjdGlvbiBjYXBhY2l0eSB3aGVuIG92ZXJoZWF0aW5nKVxuICAgIGNvbnN0IHJlYWxJbXB1bHNlID1cbiAgICAgIHRoaXMucHJvZHVjdGlvbkNhcGFjaXR5ICtcbiAgICAgIHJhdGVEZWx0YSAqIDAuNDIgK1xuICAgICAgZmlzY2FsLmRlbWFuZCAqIDAuNjUgK1xuICAgICAgbW9uZXlEZW1hbmRQdXNoICtcbiAgICAgIGV2LmRlbWFuZFNob2NrICogMC43MiAtXG4gICAgICBNYXRoLm1heCgwLCB0aGlzLmJhc2VJbmZsYXRpb24gLSA0LjIpICogMC4yNTsgLy8gaGlnaCBpbmZsYXRpb24gZXJvZGVzIHJlYWwgZ3Jvd3RoXG5cbiAgICBjb25zdCBuZXh0UmVhbFRhcmdldCA9IGNsYW1wKHJlYWxJbXB1bHNlLCAtNS41LCA2LjUpO1xuICAgIGNvbnN0IG5leHRNZWFzdXJlZENwaSA9IGNsYW1wKFxuICAgICAgdGhpcy5iYXNlSW5mbGF0aW9uICogMC41NSArIHRoaXMuZ2V0QmFza2V0V2VpZ2h0ZWRJbmZsYXRpb24oZmFsc2UpICogMC40NSxcbiAgICAgIC0yLjAsXG4gICAgICAxMC4wXG4gICAgKTtcblxuICAgIC8vIE5vbWluYWwgR0RQID0gUmVhbCBHRFAgKyBJbmZsYXRpb24gKHBsdXMgbm9taW5hbCBzaG9jaylcbiAgICBjb25zdCBuZXh0Tm9taW5hbCA9IG5leHRSZWFsVGFyZ2V0ICsgbmV4dE1lYXN1cmVkQ3BpICsgZXYubm9taW5hbFNob2NrICogMC4xNTtcbiAgICB0aGlzLm5vbWluYWxHZHAgPSBjbGFtcCh0aGlzLm5vbWluYWxHZHAgKiAwLjM1ICsgbmV4dE5vbWluYWwgKiAwLjY1LCAtNC41LCAxNC41KTtcblxuICAgIC8vIE9rdW4ncyBMYXcgaW50dWl0aW9uOiBSZWFsIEdEUCBhYm92ZSBjYXBhY2l0eSBsb3dlcnMgY3ljbGljYWwgdW5lbXBsb3ltZW50OyBiZWxvdyByYWlzZXMgaXRcbiAgICBjb25zdCBvdXRwdXRHYXAgPSBuZXh0UmVhbFRhcmdldCAtIHRoaXMucHJvZHVjdGlvbkNhcGFjaXR5O1xuICAgIHRoaXMuY3ljbGljYWxSYXRlID0gY2xhbXAoXG4gICAgICB0aGlzLmN5Y2xpY2FsUmF0ZSAqIDAuNTUgLSBvdXRwdXRHYXAgKiAwLjQyICsgZXYuY3ljbGljYWxTaG9jayAqIDAuNzUsXG4gICAgICAtMC42LFxuICAgICAgNi41XG4gICAgKTtcbiAgICB0aGlzLnN0cnVjdHVyYWxSYXRlID0gY2xhbXAodGhpcy5zdHJ1Y3R1cmFsUmF0ZSArIGV2LnN0cnVjdHVyYWxTaG9jayAqIDAuNjUsIDEuMiwgNC44KTtcbiAgICAvLyBGcmljdGlvbmFsIGdlbnRseSBtZWFuLXJldmVydHMgdG93YXJkIDIuMCVcbiAgICB0aGlzLmZyaWN0aW9uYWxSYXRlID0gY2xhbXAodGhpcy5mcmljdGlvbmFsUmF0ZSAqIDAuOCArIDIuMCAqIDAuMiwgMS40LCAyLjgpO1xuXG4gICAgY29uc3QgbmV4dE1ldHJpY3MgPSB0aGlzLmdldE1ldHJpY3MoKTtcbiAgICB0aGlzLmhpc3RvcnkucHVzaCh7XG4gICAgICBxdWFydGVyOiB0aGlzLnF1YXJ0ZXIsXG4gICAgICByZWFsR2RwOiBuZXh0TWV0cmljcy5yZWFsR2RwLFxuICAgICAgbm9taW5hbEdkcDogbmV4dE1ldHJpY3Mubm9taW5hbEdkcCxcbiAgICAgIGNwaTogbmV4dE1ldHJpY3MuY3BpLFxuICAgICAgdW5lbXBsb3ltZW50OiBuZXh0TWV0cmljcy51bmVtcGxveW1lbnRcbiAgICB9KTtcblxuICAgIGNvbnN0IHN1bW1hcnkgPVxuICAgICAgZ3JlZW5Db3VudCA9PT0gM1xuICAgICAgICA/IGBBbGwgMyBkaWFscyBiYWxhbmNlZCEgKyR7cXVhcnRlclBvaW50c30gcHRzYFxuICAgICAgICA6IHRydXN0TG9zdFxuICAgICAgICAgID8gYFdhcm5pbmc6ICR7cmVkQ291bnR9IGRpYWxzIGluIHJlZCB6b25lIChcdTIyMTIxIFRydXN0KS4gKyR7cXVhcnRlclBvaW50c30gcHRzYFxuICAgICAgICAgIDogYFF1YXJ0ZXIgY2xvc2VkOiAke2dyZWVuQ291bnR9LzMgZ3JlZW4gZGlhbHMuICske3F1YXJ0ZXJQb2ludHN9IHB0c2A7XG5cbiAgICByZXR1cm4ge1xuICAgICAgcXVhcnRlclBvaW50cyxcbiAgICAgIHJlZENvdW50LFxuICAgICAgZ3JlZW5Db3VudCxcbiAgICAgIHRydXN0TG9zdCxcbiAgICAgIGVuZGVkOiAnbm9uZScsXG4gICAgICBzdW1tYXJ5XG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ09OQ0VQVF9QT1BVUFMsIEdMT1NTQVJZX1RFUk1TLCBUVVRPUklBTF9TVEVQUywgV09SS0VSX0NBU0VTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IEdhdWdlRGVja1JlbmRlcmVyIH0gZnJvbSAnLi9nYXVnZXMnO1xuaW1wb3J0IHsgRklTQ0FMX1NUQU5DRV9FRkZFQ1QsIE1hY3JvU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltJztcbmltcG9ydCB7XG4gIENwaVNlY3RvcixcbiAgRmlzY2FsU3RhbmNlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUmVtZWR5VHlwZSxcbiAgU2NyZWVuTW9kZSxcbiAgVW5lbXBsb3ltZW50VHlwZSxcbiAgV29ya2VyQ2FzZVxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnbWFjcm9fZGlhbF9oaWdoX3Njb3JlJztcblxuY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gIGJnbVZvbHVtZTogMC4yNCxcbiAgc2Z4Vm9sdW1lOiAwLjY1LFxuICBtdXRlU3RvcmFnZUtleTogJ21hY3JvX2RpYWxfbXV0ZWQnLFxuICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1XG59KTtcblxuY29uc3Qgc2ltID0gbmV3IE1hY3JvU2ltdWxhdGlvbigpO1xuY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuY29uc3QgcmVuZGVyZXIgPSBuZXcgR2F1Z2VEZWNrUmVuZGVyZXIoY2FudmFzKTtcblxubGV0IHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG5sZXQgaGlnaFNjb3JlID0gMDtcbmxldCBwYXVzZWQgPSBmYWxzZTtcbmxldCB0dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xubGV0IHR1dG9yaWFsSW5kZXggPSAwO1xubGV0IHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xubGV0IGF1ZGlvUmVhZHkgPSBmYWxzZTtcbmxldCBhdWRpb1VubG9ja2VkID0gZmFsc2U7XG5cbi8vIEN1cnJlbnQgcXVhcnRlciBsYWJvciBkZXNrIHN0YXRlXG5sZXQgc2VsZWN0ZWRVdHlwZTogVW5lbXBsb3ltZW50VHlwZSB8IG51bGwgPSBudWxsO1xubGV0IGNhc2VSZXNvbHZlZCA9IGZhbHNlO1xuXG4vLyBET00gcmVmZXJlbmNlc1xuY29uc3QgaHVkUXVhcnRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcXVhcnRlcicpITtcbmNvbnN0IGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbmNvbnN0IGh1ZFRydXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10cnVzdCcpITtcbmNvbnN0IGV2ZW50QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtYmFkZ2UnKSE7XG5jb25zdCBldmVudFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtdGV4dCcpITtcbmNvbnN0IHRvYXN0UGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1waWxsJykhO1xuXG5jb25zdCBzbGlkZXJSYXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1yYXRlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbmNvbnN0IHZhbFJhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXJhdGUnKSE7XG5jb25zdCBoaW50UmF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXJhdGUnKSE7XG5jb25zdCBzbGlkZXJNb25leSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItbW9uZXknKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuY29uc3QgdmFsTW9uZXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLW1vbmV5JykhO1xuY29uc3QgaGludE1vbmV5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnQtbW9uZXknKSE7XG5jb25zdCB2YWxGaXNjYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWZpc2NhbCcpITtcbmNvbnN0IGNhcGFjaXR5VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcGFjaXR5LXRhZycpITtcbmNvbnN0IGZpc2NhbEJ1dHRvbnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjZmlzY2FsLWJ1dHRvbnMgLmZpc2NhbC1idG4nKSk7XG5jb25zdCBidG5BZHZhbmNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hZHZhbmNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbmNvbnN0IGVxUmVhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcS1yZWFsJykhO1xuY29uc3QgZXFOb20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtbm9tJykhO1xuY29uc3QgZXFDcGkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtY3BpJykhO1xuY29uc3Qgc2VjdG9yTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWN0b3ItbGlzdCcpITtcbmNvbnN0IGJ0blJlc2V0Q3BpID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldC1jcGknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuY29uc3Qgem9uZXNUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnem9uZXMtdGFnJykhO1xuY29uc3Qgd29ya2VyTmFtZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dvcmtlci1uYW1lJykhO1xuY29uc3Qgd29ya2VyTG9jRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya2VyLWxvYycpITtcbmNvbnN0IHdvcmtlclN0b3J5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya2VyLXN0b3J5JykhO1xuY29uc3QgdXR5cGVCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignI3VuZW1wLXR5cGUtYnRucyAuY2hvaWNlLWJ0bicpKTtcbmNvbnN0IHJlbWVkeUJ1dHRvbnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjcmVtZWR5LWJ0bnMgLnJlbWVkeS1idG4nKSk7XG5jb25zdCBjYXNlRmVlZGJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FzZS1mZWVkYmFjaycpITtcblxuY29uc3Qgb3ZlcmxheVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktdGl0bGUnKSE7XG5jb25zdCB0aXRsZUhpZ2hzY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1oaWdoc2NvcmUnKSE7XG5jb25zdCBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuY29uc3QgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuY29uc3QgdHV0U3RlcFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtcGlsbCcpITtcbmNvbnN0IHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbmNvbnN0IHR1dEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJvZHknKSE7XG5jb25zdCBidG5UdXRQcmV2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtcHJldicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0blR1dFNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbmNvbnN0IG92ZXJsYXlDb25jZXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktY29uY2VwdCcpITtcbmNvbnN0IGNvbmNlcHRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJhZGdlJykhO1xuY29uc3QgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG5jb25zdCBjb25jZXB0U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXN1bW1hcnknKSE7XG5jb25zdCBjb25jZXB0UmVhbHdvcmxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtcmVhbHdvcmxkJykhO1xuY29uc3QgY29uY2VwdFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpcCcpITtcbmNvbnN0IGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBvdmVybGF5R2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1nbG9zc2FyeScpITtcbmNvbnN0IGdsb3NzYXJ5R3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1ncmlkJykhO1xuY29uc3QgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5jb25zdCBidG5HbG9zc2FyeUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuVHV0b3JpYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dG9yaWFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5jb25zdCBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbmNvbnN0IG92ZXJsYXlFbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1lbmQnKSE7XG5jb25zdCBlbmRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYmFkZ2UnKSE7XG5jb25zdCBlbmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSE7XG5jb25zdCBlbmRTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdW1tYXJ5JykhO1xuY29uc3QgZW5kU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXNjb3JlJykhO1xuY29uc3QgZW5kQ2FzZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWNhc2VzJykhO1xuY29uc3QgZW5kWm9uZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXpvbmVzJykhO1xuY29uc3QgZW5kR3JhZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWdyYWRlJykhO1xuY29uc3QgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBwYW5lbFBvbGljeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1wb2xpY3knKSE7XG5jb25zdCBwYW5lbENwaSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1jcGknKSE7XG5jb25zdCBwYW5lbExhYm9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLWxhYm9yJykhO1xuY29uc3QgbW9iaWxlVGFiQnRucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tb2JpbGUtdGFiLWJ0bicpKTtcblxuZnVuY3Rpb24gZ2V0Q3VycmVudFdvcmtlckNhc2UoKTogV29ya2VyQ2FzZSB7XG4gIGNvbnN0IGlkeCA9IChzaW0ucXVhcnRlciAtIDEpICUgV09SS0VSX0NBU0VTLmxlbmd0aDtcbiAgcmV0dXJuIFdPUktFUl9DQVNFU1tpZHhdO1xufVxuXG5mdW5jdGlvbiB1bmxvY2tBbmRTdGFydEF1ZGlvKCk6IHZvaWQge1xuICBpZiAoIWF1ZGlvVW5sb2NrZWQpIHtcbiAgICBhdWRpb1VubG9ja2VkID0gdHJ1ZTtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgfVxuICBpZiAoYXVkaW9SZWFkeSAmJiAhYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjQsIGZhZGVNczogNjAwIH0pO1xuICB9XG59XG5cbmZ1bmN0aW9uIHBsYXlTZngoa2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgaWYgKCFhdWRpb1JlYWR5IHx8IGF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICBhdWRpby5wbGF5U2Z4KGtleSk7XG59XG5cbmZ1bmN0aW9uIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gIGJ0bk11dGUudGV4dENvbnRlbnQgPSBhdWRpby5pc011dGVkKCkgPyAnU291bmQ6IE9GRicgOiAnU291bmQ6IE9OJztcbn1cblxuZnVuY3Rpb24gc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gIHRvYXN0UGlsbC50ZXh0Q29udGVudCA9IG1zZztcbn1cblxuZnVuY3Rpb24gdHJpZ2dlckNvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgaWYgKHNlZW5Db25jZXB0cy5oYXMoY29uY2VwdElkKSB8fCB0dXRvcmlhbEFjdGl2ZSkgcmV0dXJuO1xuICBjb25zdCBkYXRhID0gQ09OQ0VQVF9QT1BVUFNbY29uY2VwdElkXTtcbiAgaWYgKCFkYXRhKSByZXR1cm47XG4gIHNlZW5Db25jZXB0cy5hZGQoY29uY2VwdElkKTtcbiAgY29uY2VwdEJhZGdlLnRleHRDb250ZW50ID0gZGF0YS5iYWRnZTtcbiAgY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gZGF0YS50aXRsZTtcbiAgY29uY2VwdFN1bW1hcnkudGV4dENvbnRlbnQgPSBkYXRhLnN1bW1hcnk7XG4gIGNvbmNlcHRSZWFsd29ybGQudGV4dENvbnRlbnQgPSBkYXRhLnJlYWxXb3JsZDtcbiAgY29uY2VwdFRpcC50ZXh0Q29udGVudCA9IGRhdGEudGlwO1xuICBvdmVybGF5Q29uY2VwdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgcGxheVNmeCgncG9wdXAnKTtcbn1cblxuZnVuY3Rpb24gY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gIHBhbmVsUG9saWN5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodC1yaW5nJyk7XG4gIHBhbmVsQ3BpLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodC1yaW5nJyk7XG4gIHBhbmVsTGFib3IuY2xhc3NMaXN0LnJlbW92ZSgnaGlnaGxpZ2h0LXJpbmcnKTtcbn1cblxuZnVuY3Rpb24gcmVuZGVyVHV0b3JpYWwoKTogdm9pZCB7XG4gIGNsZWFyVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gIGlmICghdHV0b3JpYWxBY3RpdmUpIHtcbiAgICB0dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICByZXR1cm47XG4gIH1cbiAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3R1dG9yaWFsSW5kZXhdO1xuICB0dXRTdGVwUGlsbC50ZXh0Q29udGVudCA9IGBHVUlERSAke3R1dG9yaWFsSW5kZXggKyAxfS8ke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICB0dXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gIHR1dEJvZHkudGV4dENvbnRlbnQgPSBgJHtzdGVwLmJvZHl9ICR7c3RlcC5hY3Rpb25IaW50fWA7XG4gIGJ0blR1dFByZXYuc3R5bGUuZGlzcGxheSA9IHR1dG9yaWFsSW5kZXggPT09IDAgPyAnbm9uZScgOiAnaW5saW5lLWZsZXgnO1xuICBidG5UdXROZXh0LnRleHRDb250ZW50ID0gdHV0b3JpYWxJbmRleCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdEb25lJyA6ICdOZXh0IFx1MjE5Mic7XG5cbiAgaWYgKHN0ZXAuaGlnaGxpZ2h0ID09PSAncG9saWN5Jykge1xuICAgIHBhbmVsUG9saWN5LmNsYXNzTGlzdC5hZGQoJ2hpZ2hsaWdodC1yaW5nJyk7XG4gICAgc2VsZWN0TW9iaWxlVGFiKCdwb2xpY3knKTtcbiAgfSBlbHNlIGlmIChzdGVwLmhpZ2hsaWdodCA9PT0gJ2NwaScpIHtcbiAgICBwYW5lbENwaS5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQtcmluZycpO1xuICAgIHNlbGVjdE1vYmlsZVRhYignY3BpJyk7XG4gIH0gZWxzZSBpZiAoc3RlcC5oaWdobGlnaHQgPT09ICdsYWJvcicpIHtcbiAgICBwYW5lbExhYm9yLmNsYXNzTGlzdC5hZGQoJ2hpZ2hsaWdodC1yaW5nJyk7XG4gICAgc2VsZWN0TW9iaWxlVGFiKCdsYWJvcicpO1xuICB9XG5cbiAgdHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG59XG5cbmZ1bmN0aW9uIHNlbGVjdE1vYmlsZVRhYih0YWI6ICdwb2xpY3knIHwgJ2NwaScgfCAnbGFib3InKTogdm9pZCB7XG4gIG1vYmlsZVRhYkJ0bnMuZm9yRWFjaChidG4gPT4ge1xuICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC50YWIgPT09IHRhYik7XG4gIH0pO1xuICBwYW5lbFBvbGljeS5jbGFzc0xpc3QudG9nZ2xlKCdtb2JpbGUtYWN0aXZlJywgdGFiID09PSAncG9saWN5Jyk7XG4gIHBhbmVsQ3BpLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1hY3RpdmUnLCB0YWIgPT09ICdjcGknKTtcbiAgcGFuZWxMYWJvci5jbGFzc0xpc3QudG9nZ2xlKCdtb2JpbGUtYWN0aXZlJywgdGFiID09PSAnbGFib3InKTtcbn1cblxuZnVuY3Rpb24gcmVuZGVyR2xvc3NhcnkoKTogdm9pZCB7XG4gIGdsb3NzYXJ5R3JpZC5pbm5lckhUTUwgPSAnJztcbiAgZm9yIChjb25zdCBpdGVtIG9mIEdMT1NTQVJZX1RFUk1TKSB7XG4gICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZGl2LmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICBkaXYuaW5uZXJIVE1MID0gYFxuICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS1jYXRcIj4ke2l0ZW0uY2F0ZWdvcnl9PC9zcGFuPlxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2l0ZW0udGVybX08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2l0ZW0uZGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1leFwiPkV4YW1wbGU6ICR7aXRlbS5leGFtcGxlfTwvZGl2PlxuICAgIGA7XG4gICAgZ2xvc3NhcnlHcmlkLmFwcGVuZENoaWxkKGRpdik7XG4gIH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyQ3BpQmFza2V0KCk6IHZvaWQge1xuICBjb25zdCBtID0gc2ltLmdldE1ldHJpY3MoKTtcbiAgZXFSZWFsLnRleHRDb250ZW50ID0gYCR7bS5yZWFsR2RwID49IDAgPyAnKycgOiAnJ30ke20ucmVhbEdkcC50b0ZpeGVkKDEpfSVgO1xuICBlcU5vbS50ZXh0Q29udGVudCA9IGAke20ubm9taW5hbEdkcCA+PSAwID8gJysnIDogJyd9JHttLm5vbWluYWxHZHAudG9GaXhlZCgxKX0lYDtcbiAgZXFDcGkudGV4dENvbnRlbnQgPSBgJHttLmNwaS50b0ZpeGVkKDEpfSVgO1xuXG4gIHNlY3Rvckxpc3QuaW5uZXJIVE1MID0gJyc7XG4gIGZvciAoY29uc3QgcyBvZiBzaW0uc2VjdG9ycykge1xuICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHJvdy5jbGFzc05hbWUgPSAnc2VjdG9yLWl0ZW0nO1xuICAgIGNvbnN0IHByaWNlQ2xhc3MgPSBzLnByaWNlQ2hhbmdlID49IDQuMCA/ICdob3QnIDogcy5wcmljZUNoYW5nZSA8PSAwLjUgPyAnY29vbCcgOiAnJztcbiAgICBjb25zdCBzaWduID0gcy5wcmljZUNoYW5nZSA+PSAwID8gJysnIDogJyc7XG4gICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzZWN0b3ItdG9wXCI+XG4gICAgICAgIDxzcGFuPiR7cy5sYWJlbH08L3NwYW4+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0b3ItbWV0YVwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwicHJpY2UtY2hpcCAke3ByaWNlQ2xhc3N9XCI+UHJpY2UgJHtzaWdufSR7cy5wcmljZUNoYW5nZS50b0ZpeGVkKDEpfSU8L3NwYW4+XG4gICAgICAgICAgPHN0cm9uZz4ke3Mud2VpZ2h0fSU8L3N0cm9uZz5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxpbnB1dCB0eXBlPVwicmFuZ2VcIiBtaW49XCI1XCIgbWF4PVwiNzBcIiBzdGVwPVwiMVwiIHZhbHVlPVwiJHtzLndlaWdodH1cIiBkYXRhLXNlY3Rvcj1cIiR7cy5pZH1cIiBhcmlhLWxhYmVsPVwiJHtzLmxhYmVsfSB3ZWlnaHRcIj5cbiAgICBgO1xuICAgIGNvbnN0IGlucHV0ID0gcm93LnF1ZXJ5U2VsZWN0b3IoJ2lucHV0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICBpbnB1dC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICAgIHNpbS5zZXRTZWN0b3JXZWlnaHQocy5pZCBhcyBDcGlTZWN0b3JbJ2lkJ10sIE51bWJlcihpbnB1dC52YWx1ZSkpO1xuICAgICAgcGxheVNmeCgnc2xpZGVyJyk7XG4gICAgICByZWZyZXNoVUkoKTtcbiAgICAgIHRyaWdnZXJDb25jZXB0KCdjcGlfYmFza2V0Jyk7XG4gICAgfSk7XG4gICAgc2VjdG9yTGlzdC5hcHBlbmRDaGlsZChyb3cpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHJlbmRlcldvcmtlckNhc2UoKTogdm9pZCB7XG4gIGNvbnN0IHdjID0gZ2V0Q3VycmVudFdvcmtlckNhc2UoKTtcbiAgem9uZXNUYWcudGV4dENvbnRlbnQgPSBgRW50ZXJwcmlzZSBab25lczogJHtzaW0uZW50ZXJwcmlzZVpvbmVzfWA7XG4gIHdvcmtlck5hbWVFbC50ZXh0Q29udGVudCA9IHdjLm5hbWU7XG4gIHdvcmtlckxvY0VsLnRleHRDb250ZW50ID0gYCR7d2Mucm9sZX0gXHUyMDIyICR7d2MubG9jYXRpb259YDtcbiAgd29ya2VyU3RvcnlFbC50ZXh0Q29udGVudCA9IHdjLnN0b3J5O1xuXG4gIHV0eXBlQnV0dG9ucy5mb3JFYWNoKGJ0biA9PiB7XG4gICAgY29uc3QgdXQgPSBidG4uZGF0YXNldC51dHlwZSBhcyBVbmVtcGxveW1lbnRUeXBlO1xuICAgIGJ0bi5kaXNhYmxlZCA9IGNhc2VSZXNvbHZlZDtcbiAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnLCAnY29ycmVjdCcsICd3cm9uZycpO1xuICAgIGlmIChjYXNlUmVzb2x2ZWQpIHtcbiAgICAgIGlmICh1dCA9PT0gd2MuY29ycmVjdFR5cGUpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICBlbHNlIGlmICh1dCA9PT0gc2VsZWN0ZWRVdHlwZSkgYnRuLmNsYXNzTGlzdC5hZGQoJ3dyb25nJyk7XG4gICAgfSBlbHNlIGlmICh1dCA9PT0gc2VsZWN0ZWRVdHlwZSkge1xuICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgfVxuICB9KTtcblxuICByZW1lZHlCdXR0b25zLmZvckVhY2goYnRuID0+IHtcbiAgICBjb25zdCByZW0gPSBidG4uZGF0YXNldC5yZW1lZHkgYXMgUmVtZWR5VHlwZTtcbiAgICBidG4uZGlzYWJsZWQgPSBjYXNlUmVzb2x2ZWQgfHwgc2VsZWN0ZWRVdHlwZSA9PT0gbnVsbDtcbiAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgnY29ycmVjdCcsICd3cm9uZycpO1xuICAgIGlmIChjYXNlUmVzb2x2ZWQpIHtcbiAgICAgIGlmIChyZW0gPT09IHdjLmNvcnJlY3RSZW1lZHkpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgfVxuICB9KTtcblxuICBpZiAoIWNhc2VSZXNvbHZlZCkge1xuICAgIGNhc2VGZWVkYmFjay5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICB9XG59XG5cbmZ1bmN0aW9uIHJlZnJlc2hVSSgpOiB2b2lkIHtcbiAgY29uc3QgbSA9IHNpbS5nZXRNZXRyaWNzKCk7XG4gIGNvbnN0IHlyID0gTWF0aC5jZWlsKHNpbS5xdWFydGVyIC8gNCk7XG4gIGNvbnN0IHFJbllyID0gKChzaW0ucXVhcnRlciAtIDEpICUgNCkgKyAxO1xuICBodWRRdWFydGVyLnRleHRDb250ZW50ID0gYFkke3lyfSBRJHtxSW5Zcn0gLyAke3NpbS5tYXhRdWFydGVyc31gO1xuICBodWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzaW0uc2NvcmUpO1xuICBodWRUcnVzdC50ZXh0Q29udGVudCA9ICdcdTI2MDUnLnJlcGVhdChzaW0ubGl2ZXMpICsgJ1x1MjYwNicucmVwZWF0KHNpbS5tYXhMaXZlcyAtIHNpbS5saXZlcyk7XG5cbiAgLy8gRXZlbnQgcmliYm9uXG4gIGNvbnN0IGV2ID0gc2ltLmdldEN1cnJlbnRFdmVudCgpO1xuICBldmVudEJhZGdlLnRleHRDb250ZW50ID0gYFEke3NpbS5xdWFydGVyfSBcdTIwMjIgJHtldi5jYXRlZ29yeS50b1VwcGVyQ2FzZSgpfWA7XG4gIGV2ZW50QmFkZ2UuY2xhc3NOYW1lID0gJ2V2ZW50LWJhZGdlJztcbiAgaWYgKGV2LmNhdGVnb3J5ID09PSAnZmlzY2FsJyB8fCBldi5jYXRlZ29yeSA9PT0gJ3N1cHBseScpIGV2ZW50QmFkZ2UuY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICBpZiAoZXYuY2F0ZWdvcnkgPT09ICdkZW1hbmQnICYmIGV2LmRlbWFuZFNob2NrIDwgMCkgZXZlbnRCYWRnZS5jbGFzc0xpc3QuYWRkKCdkYW5nZXInKTtcbiAgZXZlbnRUZXh0LmlubmVySFRNTCA9IGA8c3Ryb25nPiR7ZXYudGl0bGV9Ojwvc3Ryb25nPiAke2V2LmhlYWRsaW5lfWA7XG5cbiAgLy8gUG9saWN5IHBhbmVsIHJlYWRvdXRzXG4gIGNhcGFjaXR5VGFnLnRleHRDb250ZW50ID0gYENhcGFjaXR5OiAke20ucHJvZHVjdGlvbkNhcGFjaXR5LnRvRml4ZWQoMSl9JWA7XG4gIHNsaWRlclJhdGUudmFsdWUgPSBTdHJpbmcoc2ltLnBvbGljeS5pbnRlcmVzdFJhdGUpO1xuICB2YWxSYXRlLnRleHRDb250ZW50ID0gYCR7c2ltLnBvbGljeS5pbnRlcmVzdFJhdGUudG9GaXhlZCgxKX0lYDtcbiAgdmFsUmF0ZS5jbGFzc05hbWUgPSAndmFsLXJlYWRvdXQnICsgKHNpbS5wb2xpY3kuaW50ZXJlc3RSYXRlID49IDYuNSA/ICcgd2FybicgOiAnJyk7XG5cbiAgaWYgKG0uY3BpID4gMy41ICYmIHNpbS5wb2xpY3kuaW50ZXJlc3RSYXRlIDwgNC41KSB7XG4gICAgaGludFJhdGUudGV4dENvbnRlbnQgPSAnSW5mbGF0aW9uIGlzIHJ1bm5pbmcgaG90IFx1MjAxNCB0cnkgcmFpc2luZyBJbnRlcmVzdCBSYXRlcyB0byBjb29sIHNwZW5kaW5nISc7XG4gICAgaGludFJhdGUuY2xhc3NOYW1lID0gJ2NvbnRyb2wtaGludCBkYW5nZXInO1xuICB9IGVsc2UgaWYgKG0udW5lbXBsb3ltZW50ID4gNi41ICYmIHNpbS5wb2xpY3kuaW50ZXJlc3RSYXRlID4gMy4wKSB7XG4gICAgaGludFJhdGUudGV4dENvbnRlbnQgPSAnVW5lbXBsb3ltZW50IGlzIGhpZ2ggXHUyMDE0IGxvd2VyaW5nIHJhdGVzIGhlbHBzIGJ1c2luZXNzZXMgYm9ycm93IGFuZCBoaXJlLic7XG4gICAgaGludFJhdGUuY2xhc3NOYW1lID0gJ2NvbnRyb2wtaGludCBkYW5nZXInO1xuICB9IGVsc2Uge1xuICAgIGhpbnRSYXRlLnRleHRDb250ZW50ID0gJ1JhaXNlIHJhdGVzIHRvIGNvb2wgaW5mbGF0aW9uOyBsb3dlciByYXRlcyB0byBib29zdCBqb2JzICYgR0RQLic7XG4gICAgaGludFJhdGUuY2xhc3NOYW1lID0gJ2NvbnRyb2wtaGludCc7XG4gIH1cblxuICBzbGlkZXJNb25leS52YWx1ZSA9IFN0cmluZyhzaW0ucG9saWN5Lm1vbmV5R3Jvd3RoKTtcbiAgdmFsTW9uZXkudGV4dENvbnRlbnQgPSBgJHtzaW0ucG9saWN5Lm1vbmV5R3Jvd3RoLnRvRml4ZWQoMSl9JWA7XG4gIGNvbnN0IGV4Y2Vzc01vbmV5ID0gc2ltLnBvbGljeS5tb25leUdyb3d0aCAtIChtLnByb2R1Y3Rpb25DYXBhY2l0eSArIDEuMik7XG4gIGlmIChleGNlc3NNb25leSA+IDAuNSkge1xuICAgIHZhbE1vbmV5LmNsYXNzTmFtZSA9ICd2YWwtcmVhZG91dCBkYW5nZXInO1xuICAgIGhpbnRNb25leS50ZXh0Q29udGVudCA9ICdXYXJuaW5nOiBQcmludGluZyBtb25leSBmYXN0ZXIgdGhhbiByZWFsIHByb2R1Y3Rpb24gZnVlbHMgaW5mbGF0aW9uISc7XG4gICAgaGludE1vbmV5LmNsYXNzTmFtZSA9ICdjb250cm9sLWhpbnQgZGFuZ2VyJztcbiAgfSBlbHNlIHtcbiAgICB2YWxNb25leS5jbGFzc05hbWUgPSAndmFsLXJlYWRvdXQnO1xuICAgIGhpbnRNb25leS50ZXh0Q29udGVudCA9ICdCYWxhbmNlZCBuZWFyIHJlYWwgcHJvZHVjdGlvbiBjYXBhY2l0eS4nO1xuICAgIGhpbnRNb25leS5jbGFzc05hbWUgPSAnY29udHJvbC1oaW50JztcbiAgfVxuXG4gIHZhbEZpc2NhbC50ZXh0Q29udGVudCA9IEZJU0NBTF9TVEFOQ0VfRUZGRUNUW3NpbS5wb2xpY3kuZmlzY2FsU3RhbmNlXS5sYWJlbDtcbiAgZmlzY2FsQnV0dG9ucy5mb3JFYWNoKGJ0biA9PiB7XG4gICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0LmZpc2NhbCA9PT0gc2ltLnBvbGljeS5maXNjYWxTdGFuY2UpO1xuICB9KTtcblxuICBidG5BZHZhbmNlLnRleHRDb250ZW50ID0gc2ltLnF1YXJ0ZXIgPT09IHNpbS5tYXhRdWFydGVycyA/ICdGaW5pc2ggVGVybSAmIFZpZXcgUmVwb3J0IFx1MjE5MicgOiBgQWR2YW5jZSB0byBRJHtzaW0ucXVhcnRlciArIDF9IFx1MjE5MmA7XG5cbiAgcmVuZGVyQ3BpQmFza2V0KCk7XG4gIHJlbmRlcldvcmtlckNhc2UoKTtcbiAgc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xufVxuXG5mdW5jdGlvbiBzaG93RW5kTW9kYWwodmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICBzY3JlZW4gPSB2aWN0b3J5ID8gJ3ZpY3RvcnknIDogJ2dhbWVvdmVyJztcbiAgaWYgKHNpbS5zY29yZSA+IGhpZ2hTY29yZSkge1xuICAgIGhpZ2hTY29yZSA9IHNpbS5zY29yZTtcbiAgICBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIGhpZ2hTY29yZSkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgZW5kQmFkZ2UudGV4dENvbnRlbnQgPSB2aWN0b3J5ID8gJzMtWWVhciBUZXJtIENvbXBsZXRlJyA6ICdCdXJlYXUgQ29uZmlkZW5jZSBMb3N0JztcbiAgZW5kVGl0bGUudGV4dENvbnRlbnQgPSB2aWN0b3J5ID8gJ0NoaWVmIEVjb25vbWlzdCBSZXBvcnQgQ2FyZCcgOiAnRWNvbm9taWMgQ3Jpc2lzIERlYnJpZWYnO1xuICBlbmRTdW1tYXJ5LnRleHRDb250ZW50ID0gdmljdG9yeVxuICAgID8gJ0dyZWF0IHdvcmsgc3RlZXJpbmcgUmVhbCBHRFAsIENQSSBJbmZsYXRpb24sIGFuZCBVbmVtcGxveW1lbnQgdGhyb3VnaCByZWFsLXdvcmxkIHNob2NrcyEnXG4gICAgOiAnVHdvIG9yIG1vcmUgZGlhbHMgc3RheWVkIGluIHRoZSByZWQgZGFuZ2VyIHpvbmUgdG9vIGxvbmcuIFRyeSBjb29saW5nIGluZmxhdGlvbiBlYXJseSB3aXRoIGludGVyZXN0IHJhdGVzIGFuZCBtYXRjaGluZyBsYWJvciByZW1lZGllcyEnO1xuICBlbmRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzaW0uc2NvcmUpO1xuICBlbmRDYXNlcy50ZXh0Q29udGVudCA9IGAke3NpbS5jYXNlc1NvbHZlZH0vJHtzaW0ubWF4UXVhcnRlcnN9YDtcbiAgZW5kWm9uZXMudGV4dENvbnRlbnQgPSBTdHJpbmcoc2ltLmVudGVycHJpc2Vab25lcyk7XG5cbiAgY29uc3QgZ3JhZGUgPVxuICAgICF2aWN0b3J5XG4gICAgICA/ICdHcmFkZTogQyBcdTIwMTQgS2VlcCBhbiBleWUgb24gZXhjZXNzIG1vbmV5IHByaW50aW5nIGFuZCByZWQtem9uZSBhbGVydHMhJ1xuICAgICAgOiBzaW0uc2NvcmUgPj0gMzQwMFxuICAgICAgICA/ICdHcmFkZTogUyAoTWFzdGVyIE1hY3JvZWNvbm9taWMgQW5hbHlzdCkgXHUyMDE0IFRleHRib29rIHNvZnQgbGFuZGluZyEnXG4gICAgICAgIDogc2ltLnNjb3JlID49IDI2MDBcbiAgICAgICAgICA/ICdHcmFkZTogQSAoU2VuaW9yIEJ1cmVhdSBEaXJlY3RvcikgXHUyMDE0IFN0cm9uZyBwcmljZSAmIGpvYiBzdGFiaWxpdHkhJ1xuICAgICAgICAgIDogJ0dyYWRlOiBCIChQb2xpY3kgQW5hbHlzdCkgXHUyMDE0IFNvbGlkIHN0ZXdhcmRzaGlwIHRocm91Z2ggdHJpY2t5IHNob2NrcyEnO1xuICBlbmRHcmFkZS50ZXh0Q29udGVudCA9IGdyYWRlO1xuXG4gIG92ZXJsYXlFbmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIHBsYXlTZngodmljdG9yeSA/ICd2aWN0b3J5JyA6ICd3YXJuaW5nJyk7XG4gIHN5bmNXaW5kb3dHYW1lU3RhdGUoKTtcbn1cblxuZnVuY3Rpb24gc3RhcnROZXdHYW1lKHNob3dHdWlkZSA9IGZhbHNlKTogdm9pZCB7XG4gIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgc2ltLnJlc2V0KCk7XG4gIHNlbGVjdGVkVXR5cGUgPSBudWxsO1xuICBjYXNlUmVzb2x2ZWQgPSBmYWxzZTtcbiAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCdzY3JlZW4tdGl0bGUnKTtcbiAgb3ZlcmxheVRpdGxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICBvdmVybGF5RW5kLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICBvdmVybGF5Q29uY2VwdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgb3ZlcmxheUdsb3NzYXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICBzaG93VG9hc3QoJ1ExIEFjdGl2ZScpO1xuICBwbGF5U2Z4KCdhZHZhbmNlJyk7XG5cbiAgaWYgKHNob3dHdWlkZSkge1xuICAgIHR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICB0dXRvcmlhbEluZGV4ID0gMDtcbiAgICByZW5kZXJUdXRvcmlhbCgpO1xuICB9IGVsc2Uge1xuICAgIHR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgcmVuZGVyVHV0b3JpYWwoKTtcbiAgfVxuICByZW5kZXJlci5yZXNpemUoKTtcbiAgcmVuZGVyZXIuc25hcFRvKHNpbS5nZXRNZXRyaWNzKCkpO1xuICByZWZyZXNoVUkoKTtcbn1cblxuZnVuY3Rpb24gaGFuZGxlQWR2YW5jZVF1YXJ0ZXIoKTogdm9pZCB7XG4gIGlmIChzY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG5cbiAgY29uc3QgcmVzdWx0ID0gc2ltLmFkdmFuY2VRdWFydGVyKCk7XG4gIHNob3dUb2FzdChyZXN1bHQuc3VtbWFyeSk7XG5cbiAgaWYgKHJlc3VsdC5lbmRlZCA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgcmVmcmVzaFVJKCk7XG4gICAgc2hvd0VuZE1vZGFsKHRydWUpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAocmVzdWx0LmVuZGVkID09PSAnZ2FtZW92ZXInKSB7XG4gICAgcmVmcmVzaFVJKCk7XG4gICAgc2hvd0VuZE1vZGFsKGZhbHNlKTtcbiAgICByZXR1cm47XG4gIH1cblxuICAvLyBSZXNldCBsYWJvciBjYXNlIGZvciB0aGUgbmV3IHF1YXJ0ZXJcbiAgc2VsZWN0ZWRVdHlwZSA9IG51bGw7XG4gIGNhc2VSZXNvbHZlZCA9IGZhbHNlO1xuICBwbGF5U2Z4KHJlc3VsdC50cnVzdExvc3QgPyAnd2FybmluZycgOiByZXN1bHQuZ3JlZW5Db3VudCA9PT0gMyA/ICdzdWNjZXNzJyA6ICdhZHZhbmNlJyk7XG4gIHJlZnJlc2hVSSgpO1xuXG4gIC8vIEF1dG9tYXRpY2FsbHkgZXhwbGFpbiBuZXcgbWFjcm9lY29ub21pYyBjb25jZXB0cyBhcyBldmVudHMgaW50cm9kdWNlIHRoZW1cbiAgY29uc3QgZXYgPSBzaW0uZ2V0Q3VycmVudEV2ZW50KCk7XG4gIGlmIChldi5jb25jZXB0SWQpIHtcbiAgICB0cmlnZ2VyQ29uY2VwdChldi5jb25jZXB0SWQpO1xuICB9XG59XG5cbi8vIC0tLSBFVkVOVCBMSVNURU5FUlMgLS0tXG5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGUgPT4ge1xuICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICBzdGFydE5ld0dhbWUodHJ1ZSk7XG59KTtcbm92ZXJsYXlUaXRsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykgc3RhcnROZXdHYW1lKHRydWUpO1xufSk7XG5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc3RhcnROZXdHYW1lKGZhbHNlKSk7XG5cbnNsaWRlclJhdGUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgc2ltLnBvbGljeS5pbnRlcmVzdFJhdGUgPSBOdW1iZXIoc2xpZGVyUmF0ZS52YWx1ZSk7XG4gIHBsYXlTZngoJ3NsaWRlcicpO1xuICByZWZyZXNoVUkoKTtcbiAgaWYgKHNpbS5wb2xpY3kuaW50ZXJlc3RSYXRlID49IDYuMCkge1xuICAgIHRyaWdnZXJDb25jZXB0KCdpbnRlcmVzdF9yYXRlcycpO1xuICB9XG59KTtcblxuc2xpZGVyTW9uZXkuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgc2ltLnBvbGljeS5tb25leUdyb3d0aCA9IE51bWJlcihzbGlkZXJNb25leS52YWx1ZSk7XG4gIHBsYXlTZngoJ3NsaWRlcicpO1xuICByZWZyZXNoVUkoKTtcbiAgaWYgKHNpbS5wb2xpY3kubW9uZXlHcm93dGggPj0gNi41KSB7XG4gICAgdHJpZ2dlckNvbmNlcHQoJ3ByaW50aW5nX21vbmV5Jyk7XG4gIH1cbn0pO1xuXG5maXNjYWxCdXR0b25zLmZvckVhY2goYnRuID0+IHtcbiAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBzaW0ucG9saWN5LmZpc2NhbFN0YW5jZSA9IGJ0bi5kYXRhc2V0LmZpc2NhbCBhcyBGaXNjYWxTdGFuY2U7XG4gICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICByZWZyZXNoVUkoKTtcbiAgICBpZiAoc2ltLnBvbGljeS5maXNjYWxTdGFuY2UgPT09ICdzdXJnZScpIHtcbiAgICAgIHRyaWdnZXJDb25jZXB0KCdmaXNjYWxfc3Bpa2UnKTtcbiAgICB9XG4gIH0pO1xufSk7XG5cbmJ0blJlc2V0Q3BpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gIHNpbS5yZXNldE9mZmljaWFsQmFza2V0KCk7XG4gIHBsYXlTZngoJ2NsaWNrJyk7XG4gIHNob3dUb2FzdCgnT2ZmaWNpYWwgQ1BJIEJhc2tldCByZXN0b3JlZCcpO1xuICByZWZyZXNoVUkoKTtcbn0pO1xuXG51dHlwZUJ1dHRvbnMuZm9yRWFjaChidG4gPT4ge1xuICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgaWYgKGNhc2VSZXNvbHZlZCkgcmV0dXJuO1xuICAgIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBzZWxlY3RlZFV0eXBlID0gYnRuLmRhdGFzZXQudXR5cGUgYXMgVW5lbXBsb3ltZW50VHlwZTtcbiAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgIHJlbmRlcldvcmtlckNhc2UoKTtcbiAgICB0cmlnZ2VyQ29uY2VwdCgndW5lbXBsb3ltZW50X3R5cGVzJyk7XG4gIH0pO1xufSk7XG5cbnJlbWVkeUJ1dHRvbnMuZm9yRWFjaChidG4gPT4ge1xuICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgaWYgKGNhc2VSZXNvbHZlZCB8fCAhc2VsZWN0ZWRVdHlwZSkgcmV0dXJuO1xuICAgIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBjb25zdCBjaG9zZW5SZW1lZHkgPSBidG4uZGF0YXNldC5yZW1lZHkgYXMgUmVtZWR5VHlwZTtcbiAgICBjb25zdCB3YyA9IGdldEN1cnJlbnRXb3JrZXJDYXNlKCk7XG4gICAgY29uc3QgaXNDb3JyZWN0ID0gc2VsZWN0ZWRVdHlwZSA9PT0gd2MuY29ycmVjdFR5cGUgJiYgY2hvc2VuUmVtZWR5ID09PSB3Yy5jb3JyZWN0UmVtZWR5O1xuICAgIGNhc2VSZXNvbHZlZCA9IHRydWU7XG5cbiAgICBjb25zdCBvdXRjb21lID0gc2ltLmFwcGx5V29ya2VyUmVtZWR5KGNob3NlblJlbWVkeSwgaXNDb3JyZWN0KTtcbiAgICBjYXNlRmVlZGJhY2suc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgY2FzZUZlZWRiYWNrLmNsYXNzTmFtZSA9IGlzQ29ycmVjdCA/ICdjYXNlLWZlZWRiYWNrJyA6ICdjYXNlLWZlZWRiYWNrIHdyb25nJztcbiAgICBjYXNlRmVlZGJhY2suaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtpc0NvcnJlY3QgPyAnU3BvdCBPbiEnIDogJ05vdCBRdWl0ZSBcdTIwMTQgJ308L3N0cm9uZz4gJHt3Yy5leHBsYW5hdGlvbn0gPGJyPjxlbT4ke291dGNvbWUuZWZmZWN0VGV4dH08L2VtPmA7XG5cbiAgICBzaG93VG9hc3QoaXNDb3JyZWN0ID8gYENhc2UgU29sdmVkISArJHtvdXRjb21lLnBvaW50c30gcHRzYCA6ICdDYXNlIFJldmlld2VkICgrMTAgcHRzKScpO1xuICAgIHBsYXlTZngoaXNDb3JyZWN0ID8gJ3N1Y2Nlc3MnIDogJ3dhcm5pbmcnKTtcbiAgICByZWZyZXNoVUkoKTtcblxuICAgIGlmIChjaG9zZW5SZW1lZHkgPT09ICdlbnRlcnByaXNlX3pvbmUnICYmIGlzQ29ycmVjdCkge1xuICAgICAgdHJpZ2dlckNvbmNlcHQoJ2VudGVycHJpc2Vfem9uZXMnKTtcbiAgICB9XG4gIH0pO1xufSk7XG5cbmJ0bkFkdmFuY2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBoYW5kbGVBZHZhbmNlUXVhcnRlcik7XG5cbi8vIFR1dG9yaWFsIGNvbnRyb2xzXG5idG5UdXRQcmV2LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gIHR1dG9yaWFsSW5kZXggPSBNYXRoLm1heCgwLCB0dXRvcmlhbEluZGV4IC0gMSk7XG4gIHBsYXlTZngoJ2NsaWNrJyk7XG4gIHJlbmRlclR1dG9yaWFsKCk7XG59KTtcblxuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgdW5sb2NrQW5kU3RhcnRBdWRpbygpO1xuICBwbGF5U2Z4KCdjbGljaycpO1xuICBpZiAodHV0b3JpYWxJbmRleCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICB0dXRvcmlhbEluZGV4ICs9IDE7XG4gICAgcmVuZGVyVHV0b3JpYWwoKTtcbiAgfSBlbHNlIHtcbiAgICB0dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHJlbmRlclR1dG9yaWFsKCk7XG4gICAgcmVuZGVyZXIucmVzaXplKCk7XG4gICAgc2hvd1RvYXN0KCdZb3VyIHR1cm4hIEFkanVzdCBsZXZlcnMgJiBhZHZhbmNlIFExJyk7XG4gIH1cbn0pO1xuXG5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gIHR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gIHBsYXlTZngoJ2NsaWNrJyk7XG4gIHJlbmRlclR1dG9yaWFsKCk7XG4gIHJlbmRlcmVyLnJlc2l6ZSgpO1xufSk7XG5cbmJ0blR1dG9yaWFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gIGlmIChzY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICBzdGFydE5ld0dhbWUodHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIHR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgdHV0b3JpYWxJbmRleCA9IDA7XG4gIHBsYXlTZngoJ3BvcHVwJyk7XG4gIHJlbmRlclR1dG9yaWFsKCk7XG4gIHJlbmRlcmVyLnJlc2l6ZSgpO1xufSk7XG5cbmJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgb3ZlcmxheUNvbmNlcHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIHBsYXlTZngoJ2NsaWNrJyk7XG59KTtcblxuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgb3ZlcmxheUdsb3NzYXJ5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICBwbGF5U2Z4KCdwb3B1cCcpO1xufSk7XG5cbmJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIG92ZXJsYXlHbG9zc2FyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgcGxheVNmeCgnY2xpY2snKTtcbn0pO1xuXG5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgdXBkYXRlTXV0ZUJ1dHRvbigpO1xuICBpZiAoIWF1ZGlvLmlzTXV0ZWQoKSAmJiBhdWRpb1JlYWR5KSB7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjQsIGZhZGVNczogMzAwIH0pO1xuICB9XG59KTtcblxubW9iaWxlVGFiQnRucy5mb3JFYWNoKGJ0biA9PiB7XG4gIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICBzZWxlY3RNb2JpbGVUYWIoYnRuLmRhdGFzZXQudGFiIGFzICdwb2xpY3knIHwgJ2NwaScgfCAnbGFib3InKTtcbiAgfSk7XG59KTtcblxuLy8gS2V5Ym9hcmQgYWNjZXNzaWJpbGl0eSAmIHRhY3RpbGUgZGlhbCBjb250cm9sc1xud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBlID0+IHtcbiAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgIG92ZXJsYXlDb25jZXB0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIG92ZXJsYXlHbG9zc2FyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAodHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIHR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICByZW5kZXJUdXRvcmlhbCgpO1xuICAgICAgcmVuZGVyZXIucmVzaXplKCk7XG4gICAgfVxuICAgIHJldHVybjtcbiAgfVxuXG4gIGlmIChzY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIHN0YXJ0TmV3R2FtZSh0cnVlKTtcbiAgICByZXR1cm47XG4gIH1cblxuICBpZiAoZS5rZXkgPT09ICdnJyB8fCBlLmtleSA9PT0gJ0cnKSB7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBvdmVybGF5R2xvc3NhcnkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJyk7XG4gICAgfVxuICAgIHJldHVybjtcbiAgfVxuICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICByZXR1cm47XG4gIH1cblxuICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgY29uc3QgbW9kYWxWaXNpYmxlID1cbiAgICAhb3ZlcmxheUNvbmNlcHQuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fCAhb3ZlcmxheUdsb3NzYXJ5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gIGlmIChtb2RhbFZpc2libGUpIHtcbiAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgb3ZlcmxheUNvbmNlcHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBvdmVybGF5R2xvc3NhcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIEFycm93L1dBU0QgYWRqdXN0IEludGVyZXN0IFJhdGUgJiBNb25leSBTdXBwbHk7IFNwYWNlL0VudGVyIGFkdmFuY2VzIHF1YXJ0ZXJcbiAgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBzaW0ucG9saWN5LmludGVyZXN0UmF0ZSA9IE1hdGgubWluKDEwLCBNYXRoLnJvdW5kKChzaW0ucG9saWN5LmludGVyZXN0UmF0ZSArIDAuNSkgKiAyKSAvIDIpO1xuICAgIHBsYXlTZngoJ3NsaWRlcicpO1xuICAgIHJlZnJlc2hVSSgpO1xuICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgdW5sb2NrQW5kU3RhcnRBdWRpbygpO1xuICAgIHNpbS5wb2xpY3kuaW50ZXJlc3RSYXRlID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgoc2ltLnBvbGljeS5pbnRlcmVzdFJhdGUgLSAwLjUpICogMikgLyAyKTtcbiAgICBwbGF5U2Z4KCdzbGlkZXInKTtcbiAgICByZWZyZXNoVUkoKTtcbiAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gICAgc2ltLnBvbGljeS5tb25leUdyb3d0aCA9IE1hdGgubWluKDEyLCBNYXRoLnJvdW5kKChzaW0ucG9saWN5Lm1vbmV5R3Jvd3RoICsgMC41KSAqIDIpIC8gMik7XG4gICAgcGxheVNmeCgnc2xpZGVyJyk7XG4gICAgcmVmcmVzaFVJKCk7XG4gIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGUua2V5ID09PSAncycgfHwgZS5rZXkgPT09ICdTJykge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gICAgc2ltLnBvbGljeS5tb25leUdyb3d0aCA9IE1hdGgubWF4KDAsIE1hdGgucm91bmQoKHNpbS5wb2xpY3kubW9uZXlHcm93dGggLSAwLjUpICogMikgLyAyKTtcbiAgICBwbGF5U2Z4KCdzbGlkZXInKTtcbiAgICByZWZyZXNoVUkoKTtcbiAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGhhbmRsZUFkdmFuY2VRdWFydGVyKCk7XG4gIH1cbn0pO1xuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICByZW5kZXJlci5yZXNpemUoKTtcbiAgcmVuZGVyZXIucmVuZGVyKHNpbS5nZXRNZXRyaWNzKCksIHNpbS5oaXN0b3J5LCB0dXRvcmlhbEFjdGl2ZSAmJiBUVVRPUklBTF9TVEVQU1t0dXRvcmlhbEluZGV4XT8uaGlnaGxpZ2h0ID09PSAnZGlhbHMnKTtcbn0pO1xuXG4vLyAtLS0gV0lORE9XLkdBTUUgREVURVJNSU5JU1RJQyBIQU5ETEUgLS0tXG5jb25zdCBnYW1lU3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90ID0ge1xuICBzY3JlZW46ICd0aXRsZScsXG4gIHNjb3JlOiAwLFxuICBoaWdoU2NvcmU6IDAsXG4gIGxpdmVzOiA1LFxuICBtYXhMaXZlczogNSxcbiAgcXVhcnRlcjogMSxcbiAgbWF4UXVhcnRlcnM6IDEyLFxuICBtZXRyaWNzOiBzaW0uZ2V0TWV0cmljcygpLFxuICBwb2xpY3k6IHsgLi4uc2ltLnBvbGljeSB9LFxuICBwbGF5ZXI6IHtcbiAgICB4OiAwLFxuICAgIHk6IDAsXG4gICAgc2NvcmU6IDAsXG4gICAgdHJ1c3Q6IDUsXG4gICAgY2FzZXNTb2x2ZWQ6IDAsXG4gICAgZW50ZXJwcmlzZVpvbmVzOiAwXG4gIH1cbn07XG5cbmZ1bmN0aW9uIHN5bmNXaW5kb3dHYW1lU3RhdGUoKTogdm9pZCB7XG4gIGNvbnN0IG0gPSBzaW0uZ2V0TWV0cmljcygpO1xuICBnYW1lU3RhdGUuc2NyZWVuID0gc2NyZWVuID09PSAndmljdG9yeScgPyAnZ2FtZW92ZXInIDogc2NyZWVuO1xuICBnYW1lU3RhdGUuc2NvcmUgPSBzaW0uc2NvcmU7XG4gIGdhbWVTdGF0ZS5oaWdoU2NvcmUgPSBNYXRoLm1heChoaWdoU2NvcmUsIHNpbS5zY29yZSk7XG4gIGdhbWVTdGF0ZS5saXZlcyA9IHNpbS5saXZlcztcbiAgZ2FtZVN0YXRlLnF1YXJ0ZXIgPSBzaW0ucXVhcnRlcjtcbiAgZ2FtZVN0YXRlLm1ldHJpY3MgPSBtO1xuICBnYW1lU3RhdGUucG9saWN5ID0geyAuLi5zaW0ucG9saWN5IH07XG4gIGdhbWVTdGF0ZS5wbGF5ZXIuc2NvcmUgPSBzaW0uc2NvcmU7XG4gIGdhbWVTdGF0ZS5wbGF5ZXIudHJ1c3QgPSBzaW0ubGl2ZXM7XG4gIGdhbWVTdGF0ZS5wbGF5ZXIuY2FzZXNTb2x2ZWQgPSBzaW0uY2FzZXNTb2x2ZWQ7XG4gIGdhbWVTdGF0ZS5wbGF5ZXIuZW50ZXJwcmlzZVpvbmVzID0gc2ltLmVudGVycHJpc2Vab25lcztcbn1cblxud2luZG93LmdhbWUgPSB7XG4gIHN0YXRlOiBnYW1lU3RhdGUsXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgY29uc3QgbSA9IHNpbS5nZXRNZXRyaWNzKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICByZW5kZXJlci5zdGVwKGR0LCBtLCBzY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIH1cbiAgICByZW5kZXJlci5yZW5kZXIobSwgc2ltLmhpc3RvcnksIHR1dG9yaWFsQWN0aXZlICYmIFRVVE9SSUFMX1NURVBTW3R1dG9yaWFsSW5kZXhdPy5oaWdobGlnaHQgPT09ICdkaWFscycpO1xuICAgIHN5bmNXaW5kb3dHYW1lU3RhdGUoKTtcbiAgfSxcbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgcGF1c2VkID0gdHJ1ZTtcbiAgfSxcbiAgcmVzdW1lKCk6IHZvaWQge1xuICAgIHBhdXNlZCA9IGZhbHNlO1xuICB9LFxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgc3RhcnROZXdHYW1lKGZhbHNlKTtcbiAgfSxcbiAgYWR2YW5jZVF1YXJ0ZXIoKTogdm9pZCB7XG4gICAgaGFuZGxlQWR2YW5jZVF1YXJ0ZXIoKTtcbiAgfVxufTtcblxuLy8gLS0tIE1BSU4gQU5JTUFUSU9OIExPT1AgLS0tXG5sZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbmZ1bmN0aW9uIGxvb3Aobm93OiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gbGFzdFRpbWUpIC8gMTAwMCwgMC4wNSk7XG4gIGxhc3RUaW1lID0gbm93O1xuICBpZiAoIXBhdXNlZCkge1xuICAgIGNvbnN0IG0gPSBzaW0uZ2V0TWV0cmljcygpO1xuICAgIHJlbmRlcmVyLnN0ZXAoZHQsIG0sIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgcmVuZGVyZXIucmVuZGVyKG0sIHNpbS5oaXN0b3J5LCB0dXRvcmlhbEFjdGl2ZSAmJiBUVVRPUklBTF9TVEVQU1t0dXRvcmlhbEluZGV4XT8uaGlnaGxpZ2h0ID09PSAnZGlhbHMnKTtcbiAgfVxuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHJlbmRlckdsb3NzYXJ5KCk7XG4gIHVwZGF0ZU11dGVCdXR0b24oKTtcblxuICAvLyBXYWl0IGZvciBidW5kbGVkIE9GTCBmb250cyBiZWZvcmUgZmlyc3QgY3Jpc3AgY2FudmFzIGRyYXdcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG4gIHJlbmRlcmVyLnJlc2l6ZSgpO1xuICByZWZyZXNoVUkoKTtcblxuICAvLyBMb2FkIHBlcnNpc3RlbnQgaGlnaCBzY29yZVxuICB0cnkge1xuICAgIGNvbnN0IHNhdmVkSGlnaCA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKTtcbiAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHNhdmVkSGlnaCkgJiYgc2F2ZWRIaWdoID4gMCkge1xuICAgICAgaGlnaFNjb3JlID0gc2F2ZWRIaWdoO1xuICAgICAgdGl0bGVIaWdoc2NvcmUudGV4dENvbnRlbnQgPSBgQmVzdCBTdGFiaWxpdHkgU2NvcmU6ICR7aGlnaFNjb3JlfWA7XG4gICAgICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmUgc3RvcmFnZSBlcnJvcnNcbiAgfVxuXG4gIC8vIFByZWxvYWQgYXVkaW8gYXNzZXRzIGluIGJhY2tncm91bmRcbiAgYXVkaW9cbiAgICAubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYnVyZWF1X2JnbS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBzbGlkZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3NsaWRlci53YXYnLFxuICAgICAgYWR2YW5jZTogJ2Fzc2V0cy9hdWRpby9zZnhfYWR2YW5jZS53YXYnLFxuICAgICAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zZnhfc3VjY2Vzcy53YXYnLFxuICAgICAgd2FybmluZzogJ2Fzc2V0cy9hdWRpby9zZnhfd2FybmluZy53YXYnLFxuICAgICAgcG9wdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcHVwLndhdicsXG4gICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdidcbiAgICB9KVxuICAgIC50aGVuKCgpID0+IHtcbiAgICAgIGF1ZGlvUmVhZHkgPSB0cnVlO1xuICAgICAgaWYgKGF1ZGlvVW5sb2NrZWQgJiYgIWF1ZGlvLmlzTXV0ZWQoKSkge1xuICAgICAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSlcbiAgICAuY2F0Y2goKCkgPT4ge30pO1xuXG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbn1cblxuaW5pdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIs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O0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsSUFDaEI7QUFBQSxFQUNGOzs7QUNqYkEsTUFBTSxhQUF5QjtBQUFBLElBQzdCO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsTUFDTCxLQUFLO0FBQUEsTUFDTCxPQUFPO0FBQUEsUUFDTCxFQUFFLE1BQU0sSUFBSSxJQUFJLEtBQUssUUFBUSxNQUFNO0FBQUEsUUFDbkMsRUFBRSxNQUFNLEtBQUssSUFBSSxHQUFLLFFBQVEsUUFBUTtBQUFBLFFBQ3RDLEVBQUUsTUFBTSxHQUFLLElBQUksS0FBSyxRQUFRLFFBQVE7QUFBQSxRQUN0QyxFQUFFLE1BQU0sS0FBSyxJQUFJLEdBQUssUUFBUSxRQUFRO0FBQUEsUUFDdEMsRUFBRSxNQUFNLEdBQUssSUFBSSxHQUFLLFFBQVEsTUFBTTtBQUFBLE1BQ3RDO0FBQUEsTUFDQSxPQUFPLENBQUMsSUFBSSxJQUFJLElBQUksR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsSUFDbkM7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsTUFDTCxLQUFLO0FBQUEsTUFDTCxPQUFPO0FBQUEsUUFDTCxFQUFFLE1BQU0sSUFBSSxJQUFJLEtBQUssUUFBUSxNQUFNO0FBQUEsUUFDbkMsRUFBRSxNQUFNLEtBQUssSUFBSSxLQUFLLFFBQVEsUUFBUTtBQUFBLFFBQ3RDLEVBQUUsTUFBTSxLQUFLLElBQUksS0FBSyxRQUFRLFFBQVE7QUFBQSxRQUN0QyxFQUFFLE1BQU0sS0FBSyxJQUFJLEdBQUssUUFBUSxRQUFRO0FBQUEsUUFDdEMsRUFBRSxNQUFNLEdBQUssSUFBSSxJQUFNLFFBQVEsTUFBTTtBQUFBLE1BQ3ZDO0FBQUEsTUFDQSxPQUFPLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLElBQy9CO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sS0FBSztBQUFBLE1BQ0wsS0FBSztBQUFBLE1BQ0wsT0FBTztBQUFBLFFBQ0wsRUFBRSxNQUFNLEdBQUssSUFBSSxLQUFLLFFBQVEsTUFBTTtBQUFBLFFBQ3BDLEVBQUUsTUFBTSxLQUFLLElBQUksS0FBSyxRQUFRLFFBQVE7QUFBQSxRQUN0QyxFQUFFLE1BQU0sS0FBSyxJQUFJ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
