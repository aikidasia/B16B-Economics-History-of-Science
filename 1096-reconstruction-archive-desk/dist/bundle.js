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

  // src/audioManager.ts
  var AUDIO_MANIFEST = {
    bgm: "assets/audio/archive_bgm.mp3",
    paper_rustle: "assets/audio/paper_rustle.wav",
    stamp_seal: "assets/audio/stamp_seal.wav",
    stamp_reject: "assets/audio/stamp_reject.wav",
    chime_correct: "assets/audio/chime_correct.wav",
    buzz_mistake: "assets/audio/buzz_mistake.wav",
    coin_fund: "assets/audio/coin_fund.wav",
    era_fanfare: "assets/audio/era_fanfare.wav"
  };
  var ArchiveAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.65,
        muteStorageKey: "reconstruction_archive_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStartBgm() {
      try {
        await this.audio.unlock();
        if (!this.loaded) {
          this.loaded = true;
          await this.audio.load(AUDIO_MANIFEST);
        }
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 900 });
        }
      } catch {
      }
    }
    play(name) {
      try {
        this.audio.playSfx(name, { jitter: 0.04 });
      } catch {
      }
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/data/archiveData.ts
  var AMENDMENT_FOLDERS = [
    {
      id: "13th",
      shortLabel: "13th Amendment",
      title: "Abolition of Slavery",
      ratifiedYear: "1865",
      plainSummary: "Ended slavery across the entire United States and opened the door to freedom and community schools."
    },
    {
      id: "14th",
      shortLabel: "14th Amendment",
      title: "Birthright Citizenship & Equal Protection",
      ratifiedYear: "1868",
      plainSummary: "Made everyone born in the U.S. a full citizen and guaranteed equal protection under the law."
    },
    {
      id: "15th",
      shortLabel: "15th Amendment",
      title: "Voting Rights Protection",
      ratifiedYear: "1870",
      plainSummary: "Forbade denying a citizen the right to vote because of race, color, or past enslavement."
    }
  ];
  var ERAS = [
    {
      index: 0,
      title: "Era I: Foundations of Freedom",
      years: "1865\u20131868",
      introSummary: "After the Civil War, lawmakers and newly freed citizens began rewriting the U.S. Constitution to abolish slavery and guarantee equal citizenship.",
      completionTakeaway: "You authenticated the opening pillars of Reconstruction: abolishing slavery (13th Amendment) and enshrining Birthright Citizenship and Equal Protection (14th Amendment). Now invest your School Funding before advancing!"
    },
    {
      index: 1,
      title: "Era II: Civic Leadership & HBCUs",
      years: "1867\u20131877",
      introSummary: "With constitutional protections in place, Black Americans founded colleges, built statewide public schools, and won election to the U.S. Congress.",
      completionTakeaway: "Remarkable archiving! During this decade, Historically Black Colleges and Universities flourished and Black lawmakers helped reshape American democracy."
    },
    {
      index: 2,
      title: "Era III: Jim Crow & Civil Rights Legacy",
      years: "1877\u20131965",
      introSummary: "When federal protections retreated, Jim Crow laws tried to roll back Reconstruction gains\u2014yet the 14th and 15th Amendments became the legal bedrock for 20th-century Civil Rights victories.",
      completionTakeaway: "You traced the full arc of constitutional history\u2014from 1865 Freedmen\u2019s classrooms to the Supreme Court and the Voting Rights Act of 1965."
    }
  ];
  var GLOSSARY_TERMS = {
    ratification: {
      id: "ratification",
      term: "Ratification",
      shortDef: "The official approval of a constitutional amendment. In the U.S., three-fourths of all states must approve an amendment for it to become part of the Constitution.",
      whyItMatters: "Ratifying the 13th, 14th, and 15th Amendments turned promises of freedom into permanent supreme law."
    },
    freedmens_bureau: {
      id: "freedmens_bureau",
      term: "Freedmen's Bureau",
      shortDef: "A federal agency created in 1865 to help formerly enslaved people transition to freedom by supporting community schools, hospitals, and fair work contracts.",
      whyItMatters: "Working alongside Black communities who raised their own funds, it helped launch over 4,000 schools across the South."
    },
    birthright_citizenship: {
      id: "birthright_citizenship",
      term: "Birthright Citizenship",
      shortDef: "The constitutional rule in the 14th Amendment stating that anyone born or naturalized in the United States is automatically a full U.S. citizen.",
      whyItMatters: "It overturned earlier court rulings that denied citizenship to Black Americans and still protects every child born in the U.S. today."
    },
    equal_protection: {
      id: "equal_protection",
      term: "Equal Protection Clause",
      shortDef: "A key promise in the 14th Amendment requiring state governments to treat all people fairly and apply the laws equally to everyone.",
      whyItMatters: "Lawyers later used this exact clause in 1954 to prove that racially segregated public schools were unconstitutional."
    },
    hbcu: {
      id: "hbcu",
      term: "HBCUs (Historically Black Colleges & Universities)",
      shortDef: "Colleges and universities founded mainly during and right after Reconstruction to provide higher education when most existing colleges excluded Black students.",
      whyItMatters: "Schools like Howard, Fisk, and Morehouse trained generations of teachers, doctors, scientists, and Civil Rights attorneys."
    },
    suffrage: {
      id: "suffrage",
      term: "Suffrage (Right to Vote)",
      shortDef: "The legal right of citizens to cast ballots in elections and choose the leaders who write and enforce the laws.",
      whyItMatters: "Protected by the 15th Amendment, Black voters quickly elected hundreds of state lawmakers and the first Black U.S. Senators."
    },
    jim_crow: {
      id: "jim_crow",
      term: "Jim Crow Laws",
      shortDef: "State and local laws passed mainly between the 1880s and 1960s that enforced racial segregation and used unfair barriers like poll taxes to block Black citizens from voting.",
      whyItMatters: "Understanding Jim Crow shows why 20th-century Civil Rights leaders fought in courtrooms to enforce the 14th and 15th Amendments."
    }
  };
  var EVIDENCE_CARDS = [
    // ================= ERA 1: 1865–1868 =================
    {
      id: "card_13th_ratified",
      eraIndex: 0,
      docNumber: "DOC-1865-01",
      year: "Dec 6, 1865",
      category: "Constitutional Decree",
      title: "Abolition of Slavery Across the Union",
      quote: '"Neither slavery nor involuntary servitude... shall exist within the United States."',
      summary: "Georgia became the 27th state to approve this amendment, completing ratification and legally ending chattel slavery nationwide.",
      isForgery: false,
      correctAmendment: "13th",
      fundingReward: 100,
      resolutionNote: "Authenticated! The 13th Amendment permanently abolished slavery throughout the United States.",
      gentleHint: "Look closely at the quote: which Reconstruction Amendment abolished slavery across the entire country in 1865?",
      termIds: ["ratification"]
    },
    {
      id: "card_freedmens_schools",
      eraIndex: 0,
      docNumber: "DOC-1866-02",
      year: "1865\u20131869",
      category: "Education Ledger",
      title: "Freedmen\u2019s Community Schoolhouses Open",
      quote: '"In churches, barns, and newly built cabins, grandparents and children sit side by side learning to read."',
      summary: "Immediately after emancipation ended slavery, formerly enslaved families pooled savings and partnered with the Freedmen\u2019s Bureau to open thousands of schools.",
      isForgery: false,
      correctAmendment: "13th",
      fundingReward: 100,
      resolutionNote: "Authenticated! Emancipation under the 13th Amendment sparked one of the fastest grassroots literacy movements in history.",
      gentleHint: "This ledger describes the immediate wave of schools built right after emancipation ended slavery in 1865. Which Amendment ended slavery?",
      termIds: ["freedmens_bureau"]
    },
    {
      id: "card_14th_birthright",
      eraIndex: 0,
      docNumber: "DOC-1868-03",
      year: "July 9, 1868",
      category: "Constitutional Clause",
      title: "Birthright Citizenship Enshrined",
      quote: '"All persons born or naturalized in the United States... are citizens of the United States."',
      summary: "This landmark clause guaranteed that formerly enslaved people and everyone born on U.S. soil held full, undeniable citizenship.",
      isForgery: false,
      correctAmendment: "14th",
      fundingReward: 100,
      resolutionNote: "Authenticated! The 14th Amendment established Birthright Citizenship as a permanent constitutional right.",
      gentleHint: 'Notice the phrase "born or naturalized... are citizens." Which Amendment created Birthright Citizenship in 1868?',
      termIds: ["birthright_citizenship"]
    },
    {
      id: "card_forgery_1742",
      eraIndex: 0,
      docNumber: "DOC-1742-XX",
      year: "May 4, 1742",
      category: "Suspect Parchment",
      title: "Colonial Charter Declaring 14th Amendment Complete",
      quote: '"By royal decree in the year 1742, the 14th Amendment is hereby sealed for all thirteen colonies."',
      summary: "A weathered sheet claiming the 14th Amendment was passed by colonial governors more than a century before the Civil War.",
      isForgery: true,
      correctAmendment: null,
      fundingReward: 120,
      resolutionNote: "Forgery caught! The year 1742 was over 120 years before Reconstruction\u2014and before the U.S. Constitution even existed.",
      gentleHint: 'Check the date at the top right: 1742! Could a U.S. Reconstruction Amendment be ratified in 1742? Try "Flag Forgery".',
      termIds: []
    },
    {
      id: "card_14th_equal_protection",
      eraIndex: 0,
      docNumber: "DOC-1868-04",
      year: "July 9, 1868",
      category: "Constitutional Clause",
      title: "Equal Protection Under State Laws",
      quote: '"Nor shall any State... deny to any person within its jurisdiction the equal protection of the laws."',
      summary: "Designed to strike down unfair Black Codes, this clause requires every state to apply its laws fairly to all residents.",
      isForgery: false,
      correctAmendment: "14th",
      fundingReward: 110,
      resolutionNote: "Authenticated! The 14th Amendment\u2019s Equal Protection Clause remains one of the most cited guarantees in American law.",
      gentleHint: 'Look for the words "equal protection of the laws." Which Amendment guarantees Birthright Citizenship & Equal Protection?',
      termIds: ["equal_protection"]
    },
    // ================= ERA 2: 1867–1877 =================
    {
      id: "card_hbcu_founding",
      eraIndex: 1,
      docNumber: "DOC-1867-05",
      year: "1866\u20131867",
      category: "University Charter",
      title: "Founding of Howard, Fisk & Morehouse",
      quote: '"A university open to all scholars seeking training in law, medicine, and teaching."',
      summary: "Claiming their equal rights as citizens, communities and educators established Historically Black Colleges and Universities (HBCUs) that still thrive today.",
      isForgery: false,
      correctAmendment: "14th",
      fundingReward: 110,
      resolutionNote: "Authenticated! HBCUs expanded equal educational opportunity and later trained the legal minds behind the Civil Rights Movement.",
      gentleHint: "This charter focuses on equal citizenship and educational rights\u2014match it to the 14th Amendment (Equal Protection & Citizenship).",
      termIds: ["hbcu"]
    },
    {
      id: "card_15th_voting",
      eraIndex: 1,
      docNumber: "DOC-1870-06",
      year: "Feb 3, 1870",
      category: "Constitutional Decree",
      title: "Constitutional Right to Vote Protected",
      quote: '"The right of citizens of the United States to vote shall not be denied... on account of race, color, or previous condition of servitude."',
      summary: "Ratified in 1870, this amendment affirmed suffrage for Black men nationwide and protected their voice at the ballot box.",
      isForgery: false,
      correctAmendment: "15th",
      fundingReward: 110,
      resolutionNote: "Authenticated! The 15th Amendment wrote racial voting-rights protections directly into the Constitution.",
      gentleHint: 'Notice the focus on "the right of citizens... to vote." Which Amendment protects voting rights?',
      termIds: ["suffrage"]
    },
    {
      id: "card_congress_senators",
      eraIndex: 1,
      docNumber: "DOC-1870-07",
      year: "1870\u20131875",
      category: "Congressional Roll",
      title: "Hiram Revels & Blanche K. Bruce Enter the Senate",
      quote: '"Voters across Mississippi and the South elect the first Black Americans to serve in the U.S. Congress."',
      summary: "Backed by newly protected ballot access, Hiram Revels (1870), Blanche K. Bruce (1875), and 14 Black U.S. Representatives took office during Reconstruction.",
      isForgery: false,
      correctAmendment: "15th",
      fundingReward: 120,
      resolutionNote: "Authenticated! Ballot access under the 15th Amendment enabled Black voters to elect historic leaders to Congress and state legislatures.",
      gentleHint: "Elected representatives win office through citizen voting! Match this milestone to the Voting Rights Amendment.",
      termIds: ["suffrage"]
    },
    {
      id: "card_forgery_schools_banned",
      eraIndex: 1,
      docNumber: "DOC-1871-XX",
      year: "Oct 12, 1871",
      category: "Suspect Pamphlet",
      title: "Claim: 15th Amendment Closed All Public Schools",
      quote: '"Under the 15th Amendment, Reconstruction legislatures voted to abolish public schools across the South."',
      summary: "An unsigned leaflet claiming that Reconstruction lawmakers shut down public education in 1871.",
      isForgery: true,
      correctAmendment: null,
      fundingReward: 130,
      resolutionNote: "Forgery caught! The exact opposite happened: Reconstruction legislatures actually created the South\u2019s first statewide public school systems.",
      gentleHint: 'Wait\u2014did Reconstruction lawmakers abolish public schools? No! They built the South\u2019s first public school systems. Try "Flag Forgery".',
      termIds: []
    },
    {
      id: "card_civil_rights_1875",
      eraIndex: 1,
      docNumber: "DOC-1875-08",
      year: "Mar 1, 1875",
      category: "Federal Statute",
      title: "Civil Rights Act of 1875",
      quote: '"All persons within the jurisdiction of the United States shall be entitled to full and equal enjoyment of public accommodations."',
      summary: "Congress used its 14th Amendment authority to pass an early federal law protecting equal access to inns, transit, theaters, and jury service.",
      isForgery: false,
      correctAmendment: "14th",
      fundingReward: 120,
      resolutionNote: "Authenticated! Though weakened by courts in 1883, this law laid the blueprint for the Civil Rights Act of 1964.",
      gentleHint: 'This statute enforced "equal enjoyment" and fair treatment in public life\u2014rooted in which Amendment\u2019s Equal Protection Clause?',
      termIds: ["equal_protection"]
    },
    // ================= ERA 3: 1877–1965 =================
    {
      id: "card_jim_crow_poll_tax",
      eraIndex: 2,
      docNumber: "DOC-1890-09",
      year: "1890s",
      category: "Historical Case File",
      title: "Jim Crow Poll Taxes & Literacy Tests Challenge Ballots",
      quote: '"New state fees and unfair tests were designed to block Black citizens from casting votes."',
      summary: "After federal Reconstruction ended in 1877, Jim Crow laws attempted to undermine the 15th Amendment by placing unfair hurdles in front of Black voters.",
      isForgery: false,
      correctAmendment: "15th",
      fundingReward: 120,
      resolutionNote: "Authenticated! Filing this under the 15th Amendment shows how Jim Crow laws directly targeted constitutional voting rights.",
      gentleHint: "Poll taxes and unfair tests were aimed at blocking citizens from voting. Which Amendment protects voting rights?",
      termIds: ["jim_crow"]
    },
    {
      id: "card_howard_law_strategy",
      eraIndex: 2,
      docNumber: "DOC-1950-10",
      year: "1930s\u20131954",
      category: "Legal Brief",
      title: "HBCU-Trained Attorneys Challenge School Segregation",
      quote: '"Separate schools are never truly equal under the Constitution."',
      summary: "Charles Hamilton Houston, Thurgood Marshall, and Howard University Law School teams built courtroom cases using the 14th Amendment to dismantle Jim Crow.",
      isForgery: false,
      correctAmendment: "14th",
      fundingReward: 130,
      resolutionNote: "Authenticated! Howard University\u2014an HBCU founded during Reconstruction\u2014trained the legal pioneers who enforced the 14th Amendment.",
      gentleHint: 'These attorneys argued that segregated schools violated "equal" treatment under the law\u2014which Amendment contains the Equal Protection Clause?',
      termIds: ["hbcu", "equal_protection"]
    },
    {
      id: "card_brown_v_board",
      eraIndex: 2,
      docNumber: "DOC-1954-11",
      year: "May 17, 1954",
      category: "Supreme Court Ruling",
      title: "Brown v. Board of Education Strikes Down Segregation",
      quote: '"Separate educational facilities are inherently unequal... plaintiffs are deprived of the equal protection of the laws."',
      summary: "In a unanimous 9\u20130 decision, the U.S. Supreme Court ruled that racial segregation in public schools violates the 14th Amendment.",
      isForgery: false,
      correctAmendment: "14th",
      fundingReward: 140,
      resolutionNote: 'Authenticated! Eighty-six years after 1868, the 14th Amendment\u2019s Equal Protection Clause overturned "separate but equal" in public schools.',
      gentleHint: 'Look at the exact phrase from the ruling: "deprived of the equal protection of the laws." Which Amendment is that?',
      termIds: ["equal_protection"]
    },
    {
      id: "card_forgery_13th_repealed",
      eraIndex: 2,
      docNumber: "DOC-1920-XX",
      year: "Aug 2, 1920",
      category: "Suspect Memo",
      title: "Claim: 13th Amendment Repealed by State Vote",
      quote: '"Notice: A single state legislature has voted to cancel the 13th Amendment nationwide."',
      summary: "A dubious memo claiming that one state canceled the 13th Amendment in 1920.",
      isForgery: true,
      correctAmendment: null,
      fundingReward: 140,
      resolutionNote: "Forgery caught! A single state cannot repeal a U.S. Constitutional Amendment\u2014and the 13th Amendment has never been repealed.",
      gentleHint: "Can a single state cancel a U.S. Constitutional Amendment? And was the 13th Amendment ever repealed? Flag this Forgery!",
      termIds: ["ratification"]
    },
    {
      id: "card_voting_rights_1965",
      eraIndex: 2,
      docNumber: "DOC-1965-12",
      year: "Aug 6, 1965",
      category: "Federal Milestone",
      title: "Voting Rights Act Enforces the 15th Amendment",
      quote: '"An Act to enforce the fifteenth amendment to the Constitution of the United States."',
      summary: "Following marches in Selma and decades of organizing, Congress banned discriminatory literacy tests and restored federal enforcement of 15th Amendment ballot protections.",
      isForgery: false,
      correctAmendment: "15th",
      fundingReward: 150,
      resolutionNote: "Authenticated! The Voting Rights Act of 1965 fulfilled the promise written into the 15th Amendment nearly a century earlier.",
      gentleHint: "Read the opening line of the law itself: it was passed to enforce the voting protections of which Amendment?",
      termIds: ["suffrage", "jim_crow"]
    }
  ];
  var SCHOOL_PROJECTS = [
    {
      id: "school_freedmens_cabin",
      name: "Freedmen's Community Schoolhouse",
      locationYear: "Rural South \u2022 1865",
      cost: 150,
      shortDesc: "Supply primers, chalkboards, and desks for newly built community classrooms.",
      milestoneTitle: "Thousands of Classrooms Rise",
      milestoneStory: "By 1870, over 200,000 students of all ages were learning to read and write in Freedmen\u2019s schools\u2014many funded directly by Black families who saved dimes and dollars from their very first wages.",
      termId: "freedmens_bureau"
    },
    {
      id: "school_fisk",
      name: "Fisk University",
      locationYear: "Nashville, TN \u2022 1866",
      cost: 200,
      shortDesc: "Support classrooms and the student choir that toured to build Jubilee Hall.",
      milestoneTitle: "Fisk University & The Jubilee Singers",
      milestoneStory: "Opened in former Union hospital barracks, Fisk faced closure until its student choir\u2014the Fisk Jubilee Singers\u2014toured the U.S. and Europe, raising funds to build historic Jubilee Hall and introducing spirituals to the world.",
      termId: "hbcu"
    },
    {
      id: "school_howard",
      name: "Howard University & Law School",
      locationYear: "Washington, D.C. \u2022 1867",
      cost: 250,
      shortDesc: "Fund the nation\u2019s first predominantly Black law department and medical college.",
      milestoneTitle: "Training Constitutional Champions",
      milestoneStory: "Chartered by Congress in 1867, Howard University established a pioneering Law School in 1869. Decades later, its dean Charles Hamilton Houston and graduate Thurgood Marshall used the 14th Amendment to win Brown v. Board of Education.",
      termId: "equal_protection"
    },
    {
      id: "school_morehouse",
      name: "Morehouse College",
      locationYear: "Augusta / Atlanta, GA \u2022 1867",
      cost: 250,
      shortDesc: "Expand liberal arts seminars and civic leadership fellowships.",
      milestoneTitle: "Civic Leaders & Educators",
      milestoneStory: "Founded in the basement of Springfield Baptist Church in 1867 to educate teachers and ministers, Morehouse moved to Atlanta and educated generations of civic leaders, including Dr. Martin Luther King Jr.",
      termId: "hbcu"
    },
    {
      id: "school_teachers_institute",
      name: "Hampton & Tuskegee Teacher Institutes",
      locationYear: "VA & AL \u2022 1868\u20131881",
      cost: 300,
      shortDesc: "Train public school teachers and agricultural scientists for rural counties.",
      milestoneTitle: "A Generation of Teachers",
      milestoneStory: "Teacher-training institutes prepared thousands of educators who fanned out across rural Southern counties, helping raise Black literacy rates from under 20% in 1870 to over 55% by 1900."
    },
    {
      id: "school_civic_law_archive",
      name: "Constitutional Legacy Library",
      locationYear: "National Archive \u2022 1954\u20131965",
      cost: 350,
      shortDesc: "Preserve Reconstruction briefs that inspired 20th-century Civil Rights victories.",
      milestoneTitle: "From 1865 to the Modern Courtroom",
      milestoneStory: "Every time citizens cite Birthright Citizenship, Equal Protection, or the right to vote free from discrimination, they stand on the constitutional foundation forged during Reconstruction.",
      termId: "jim_crow"
    }
  ];

  // src/deskCanvas.ts
  var DeskCanvas = class {
    canvas;
    ctx;
    deskImg;
    deskLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    elapsed = 0;
    motes = [];
    particles = [];
    rings = [];
    resizeHandler;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("2D canvas context unavailable");
      }
      this.ctx = ctx;
      this.deskImg = new Image();
      this.deskImg.onload = () => {
        this.deskLoaded = true;
      };
      this.deskImg.src = "assets/backgrounds/walnut_desk.png";
      this.resizeHandler = () => this.resize();
      window.addEventListener("resize", this.resizeHandler);
      this.resize();
      this.seedMotes();
    }
    seedMotes() {
      this.motes = [];
      for (let i = 0; i < 34; i++) {
        this.motes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.35) * 10,
          vy: -4 - Math.random() * 10,
          r: 1.2 + Math.random() * 2.2,
          alpha: 0.16 + Math.random() * 0.32,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    triggerBurst(kind, xNorm = 0.36, yNorm = 0.56) {
      const cx = this.width * xNorm;
      const cy = this.height * yNorm;
      const palette = kind === "emerald" ? ["#42b886", "#ebcf83", "#248a62", "#f7e9c4"] : kind === "crimson" ? ["#d94b4b", "#ebcf83", "#9e2626"] : ["#f5d77f", "#c9a14a", "#42b886", "#fff4d2"];
      this.rings.push({
        x: cx,
        y: cy,
        radius: 14,
        maxRadius: kind === "gold" ? 140 : 105,
        life: 0,
        maxLife: 0.55,
        color: palette[0]
      });
      const count = kind === "gold" ? 28 : 20;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const speed = 70 + Math.random() * 170;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === "gold" ? 50 : 20),
          size: 3 + Math.random() * 4.5,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          color: palette[i % palette.length]
        });
      }
    }
    step(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.1);
      this.elapsed += clamped;
      for (const m of this.motes) {
        m.x += (m.vx + Math.sin(this.elapsed * 0.6 + m.phase) * 5) * clamped;
        m.y += m.vy * clamped;
        if (m.y < -10) {
          m.y = this.height + 10;
          m.x = Math.random() * this.width;
        }
        if (m.x < -10) m.x = this.width + 10;
        if (m.x > this.width + 10) m.x = -10;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clamped;
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vy += 120 * clamped;
        p.vx *= 0.97;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life += clamped;
        const t = Math.min(1, r.life / r.maxLife);
        r.radius = 14 + (r.maxRadius - 14) * (1 - (1 - t) * (1 - t));
        if (r.life >= r.maxLife) {
          this.rings.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      if (this.deskLoaded && this.deskImg.naturalWidth > 0) {
        const iw = this.deskImg.naturalWidth;
        const ih = this.deskImg.naturalHeight;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (w - dw) * 0.5;
        const dy = (h - dh) * 0.5;
        ctx.drawImage(this.deskImg, dx, dy, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#362113");
        grad.addColorStop(0.5, "#24150c");
        grad.addColorStop(1, "#170d07");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const pulse = 0.04 * Math.sin(this.elapsed * 0.9);
      const lamp = ctx.createRadialGradient(w * 0.22, h * 0.14, 10, w * 0.28, h * 0.24, Math.max(w, h) * 0.78);
      lamp.addColorStop(0, `rgba(255, 224, 152, ${0.18 + pulse})`);
      lamp.addColorStop(0.55, "rgba(20, 48, 34, 0.06)");
      lamp.addColorStop(1, "rgba(8, 5, 3, 0.42)");
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);
      for (const m of this.motes) {
        const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 1.4 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 217, 150, ${m.alpha * twinkle})`;
        ctx.fill();
      }
      for (const r of this.rings) {
        const alpha = Math.max(0, 1 - r.life / r.maxLife);
        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = alpha * 0.75;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    dispose() {
      window.removeEventListener("resize", this.resizeHandler);
    }
  };

  // src/main.ts
  var SAVE_KEY = "reconstruction_archive_save_v1";
  var HIGH_SCORE_KEY = "reconstruction_archive_high_score";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    cardIndex: 0,
    funding: 50,
    totalFundingEarned: 50,
    integrity: 100,
    score: 0,
    authenticatedCount: 0,
    forgeriesCaught: 0,
    mistakes: 0,
    tutorialDone: false,
    seenTerms: [],
    fundedSchools: [],
    filedByAmendment: {
      "13th": 0,
      "14th": 0,
      "15th": 0
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "Welcome, Constitutional Archivist!",
      body: "Your desk holds historical evidence from the Reconstruction era (1865\u20131877) and its Civil Rights legacy. Inspect each parchment document carefully\u2014watch the date, quote, and highlighted Civic Terms.",
      icon: "assets/sprites/seal_emerald.png"
    },
    {
      title: "Match Authentic Documents to an Amendment",
      body: "On the right tray, choose which Reconstruction Amendment folder matches the evidence: the 13th (Abolition of Slavery), 14th (Birthright Citizenship & Equal Protection), or 15th (Voting Rights).",
      icon: "assets/sprites/folder_amendment.png"
    },
    {
      title: "Stamp Authentic Papers \u2014 or Flag Forgeries!",
      body: 'Once you select the right folder, press "Apply Emerald Seal" to authenticate it and earn School Funding ($). If a document has an impossible date or false claim, press "Flag Forgery" instead!',
      icon: "assets/sprites/stamp_reject.png"
    },
    {
      title: "Fund Community Schools & HBCUs",
      body: 'Spend your earned School Funding in the "Schools & HBCUs" tab to build Freedmen\u2019s classrooms and historic universities like Howard, Fisk, and Morehouse\u2014unlocking milestone stories!',
      icon: "assets/sprites/school_emblem.png"
    }
  ];
  var ReconstructionArchiveGame = class {
    uiRoot;
    deskCanvas;
    audio;
    screen = "title";
    save = structuredClone(DEFAULT_SAVE);
    hasSavedRun = false;
    highScore = 0;
    selectedAmendment = null;
    activeTab = "folders";
    cardResolved = false;
    lastStampKind = "none";
    feedback = {
      kind: "info",
      text: "Select a Constitutional Amendment folder, then apply the Emerald Seal\u2014or Flag Forgery if the document is false."
    };
    tutorialStep = -1;
    // -1 = inactive, 0..3 = active step
    modal = { type: "none" };
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    lastGamepadButtons = [];
    gamepadCooldown = 0;
    unsubscribeAutoSave = null;
    constructor() {
      const canvas = document.getElementById("desk-canvas");
      const uiRoot = document.getElementById("ui-root");
      if (!canvas || !uiRoot) {
        throw new Error("Missing #desk-canvas or #ui-root");
      }
      this.uiRoot = uiRoot;
      this.deskCanvas = new DeskCanvas(canvas);
      this.audio = new ArchiveAudio();
      this.attachInputListeners();
      this.registerWindowHandle();
      this.hydrateSavedData();
      this.renderUI();
      this.startLoop();
    }
    async hydrateSavedData() {
      try {
        const [loaded, savedHigh] = await Promise.all([
          loadState(SAVE_KEY, null),
          loadState(HIGH_SCORE_KEY, 0)
        ]);
        this.highScore = Number.isFinite(savedHigh) ? savedHigh : 0;
        if (loaded && typeof loaded === "object" && Number.isFinite(loaded.cardIndex)) {
          const idx = Math.max(0, Math.min(EVIDENCE_CARDS.length - 1, loaded.cardIndex));
          const filed = loaded.filedByAmendment ?? DEFAULT_SAVE.filedByAmendment;
          this.save = {
            ...structuredClone(DEFAULT_SAVE),
            ...loaded,
            cardIndex: idx,
            funding: Number.isFinite(loaded.funding) ? loaded.funding : DEFAULT_SAVE.funding,
            totalFundingEarned: Number.isFinite(loaded.totalFundingEarned) ? loaded.totalFundingEarned : DEFAULT_SAVE.totalFundingEarned,
            integrity: Number.isFinite(loaded.integrity) ? loaded.integrity : 100,
            score: Number.isFinite(loaded.score) ? loaded.score : 0,
            authenticatedCount: Number.isFinite(loaded.authenticatedCount) ? loaded.authenticatedCount : 0,
            forgeriesCaught: Number.isFinite(loaded.forgeriesCaught) ? loaded.forgeriesCaught : 0,
            mistakes: Number.isFinite(loaded.mistakes) ? loaded.mistakes : 0,
            tutorialDone: Boolean(loaded.tutorialDone),
            seenTerms: Array.isArray(loaded.seenTerms) ? loaded.seenTerms : [],
            fundedSchools: Array.isArray(loaded.fundedSchools) ? loaded.fundedSchools : [],
            filedByAmendment: {
              "13th": Number.isFinite(filed["13th"]) ? filed["13th"] : 0,
              "14th": Number.isFinite(filed["14th"]) ? filed["14th"] : 0,
              "15th": Number.isFinite(filed["15th"]) ? filed["15th"] : 0
            }
          };
          this.hasSavedRun = this.save.cardIndex > 0 || this.save.authenticatedCount > 0;
          if (this.screen === "title") {
            this.renderUI();
          }
        }
      } catch {
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [HIGH_SCORE_KEY]: Math.max(this.highScore, this.save.score),
          [SAVE_KEY]: this.save
        }),
        { intervalMs: 1e4 }
      );
    }
    persistCheckpoint() {
      this.highScore = Math.max(this.highScore, this.save.score);
      void saveState(SAVE_KEY, this.save);
      void saveState(HIGH_SCORE_KEY, this.highScore);
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.deskCanvas.step(dt);
          }
          self.deskCanvas.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        }
      };
    }
    getSnapshot() {
      const currentCard = EVIDENCE_CARDS[Math.min(this.save.cardIndex, EVIDENCE_CARDS.length - 1)];
      return {
        screen: this.screen,
        score: this.save.score,
        lives: Math.max(1, Math.ceil(this.save.integrity / 20)),
        funding: this.save.funding,
        integrity: this.save.integrity,
        eraIndex: currentCard ? currentCard.eraIndex : 0,
        cardIndex: this.save.cardIndex,
        totalCards: EVIDENCE_CARDS.length,
        fundedSchoolsCount: this.save.fundedSchools.length,
        tutorialStep: this.tutorialStep,
        player: {
          selectedAmendment: this.selectedAmendment,
          activeTab: this.activeTab,
          authenticatedCount: this.save.authenticatedCount,
          forgeriesCaught: this.save.forgeriesCaught
        }
      };
    }
    startLoop() {
      const tick = (now) => {
        if (!this.lastTimestamp) this.lastTimestamp = now;
        const dt = Math.min(0.05, (now - this.lastTimestamp) / 1e3);
        this.lastTimestamp = now;
        if (!this.paused) {
          this.deskCanvas.step(dt);
          this.deskCanvas.render();
          this.pollGamepad(dt);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    attachInputListeners() {
      const unlockOnce = () => {
        void this.audio.unlockAndStartBgm();
      };
      window.addEventListener("pointerdown", unlockOnce, { passive: true });
      window.addEventListener("keydown", (e) => {
        unlockOnce();
        this.handleKeyDown(e);
      });
    }
    handleKeyDown(e) {
      if (e.key === "m" || e.key === "M") {
        this.audio.toggleMute();
        this.renderUI();
        return;
      }
      if (this.screen === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.startNewArchive();
        }
        return;
      }
      if (this.modal.type !== "none") {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.closeModal();
        }
        return;
      }
      if (this.tutorialStep >= 0) {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
          e.preventDefault();
          this.advanceTutorial();
        } else if (e.key === "Escape") {
          e.preventDefault();
          this.finishTutorial();
        }
        return;
      }
      if (this.screen !== "playing") return;
      if (e.key === "1") {
        this.selectAmendment("13th");
      } else if (e.key === "2") {
        this.selectAmendment("14th");
      } else if (e.key === "3") {
        this.selectAmendment("15th");
      } else if (e.key === "f" || e.key === "F") {
        if (!this.cardResolved) this.handleStampForgery();
      } else if (e.key === "g" || e.key === "G") {
        this.openGlossary();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (this.cardResolved) {
          this.nextCard();
        } else if (this.selectedAmendment) {
          this.handleStampAuthentic();
        }
      }
    }
    pollGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => {
        const curr = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.lastGamepadButtons[idx]);
        return curr && !prev;
      };
      if (this.screen === "title" && pressed(0)) {
        this.startNewArchive();
      } else if (this.modal.type !== "none" && (pressed(0) || pressed(1))) {
        this.closeModal();
      } else if (this.tutorialStep >= 0 && pressed(0)) {
        this.advanceTutorial();
      } else if (this.screen === "playing") {
        const order = ["13th", "14th", "15th"];
        if ((pressed(12) || pad.axes[1] < -0.6 && this.gamepadCooldown === 0) && !this.cardResolved) {
          const idx = this.selectedAmendment ? order.indexOf(this.selectedAmendment) : 1;
          this.selectAmendment(order[(idx + 2) % 3]);
          this.gamepadCooldown = 0.25;
        } else if ((pressed(13) || pad.axes[1] > 0.6 && this.gamepadCooldown === 0) && !this.cardResolved) {
          const idx = this.selectedAmendment ? order.indexOf(this.selectedAmendment) : -1;
          this.selectAmendment(order[(idx + 1) % 3]);
          this.gamepadCooldown = 0.25;
        } else if (pressed(0)) {
          if (this.cardResolved) this.nextCard();
          else if (this.selectedAmendment) this.handleStampAuthentic();
        } else if (pressed(1) && !this.cardResolved) {
          this.handleStampForgery();
        } else if (pressed(2)) {
          this.activeTab = this.activeTab === "folders" ? "schools" : "folders";
          this.renderUI();
        } else if (pressed(3)) {
          this.openGlossary();
        }
      }
      this.lastGamepadButtons = pad.buttons.map((b) => b.pressed);
    }
    // ================= GAMEPLAY ACTIONS =================
    startNewArchive() {
      void this.audio.unlockAndStartBgm();
      this.audio.play("paper_rustle");
      this.save = structuredClone(DEFAULT_SAVE);
      void deleteState(SAVE_KEY);
      this.screen = "playing";
      this.selectedAmendment = null;
      this.activeTab = "folders";
      this.cardResolved = false;
      this.lastStampKind = "none";
      this.modal = { type: "none" };
      this.feedback = {
        kind: "info",
        text: 'Inspect the document, choose the matching Amendment folder, and press "Apply Emerald Seal"\u2014or "Flag Forgery".'
      };
      this.tutorialStep = 0;
      this.renderUI();
    }
    continueSavedArchive() {
      void this.audio.unlockAndStartBgm();
      this.audio.play("paper_rustle");
      this.screen = "playing";
      this.selectedAmendment = null;
      this.activeTab = "folders";
      this.cardResolved = false;
      this.lastStampKind = "none";
      this.modal = { type: "none" };
      this.tutorialStep = this.save.tutorialDone ? -1 : 0;
      this.feedback = {
        kind: "info",
        text: "Welcome back! Inspect this document and match it to its Constitutional Amendment\u2014or flag a forgery."
      };
      if (this.tutorialStep === -1) {
        this.triggerUnseenTermPopupForCurrentCard();
      }
      this.renderUI();
    }
    advanceTutorial() {
      this.audio.play("paper_rustle");
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep += 1;
        if (this.tutorialStep === 3) {
          this.activeTab = "schools";
        } else {
          this.activeTab = "folders";
        }
        this.renderUI();
      } else {
        this.finishTutorial();
      }
    }
    finishTutorial() {
      this.tutorialStep = -1;
      this.activeTab = "folders";
      this.save.tutorialDone = true;
      this.persistCheckpoint();
      this.triggerUnseenTermPopupForCurrentCard();
      this.renderUI();
    }
    currentCard() {
      return EVIDENCE_CARDS[Math.min(this.save.cardIndex, EVIDENCE_CARDS.length - 1)];
    }
    triggerUnseenTermPopupForCurrentCard() {
      const card = this.currentCard();
      for (const termId of card.termIds) {
        if (!this.save.seenTerms.includes(termId) && GLOSSARY_TERMS[termId]) {
          this.save.seenTerms.push(termId);
          this.modal = { type: "term", termId };
          this.persistCheckpoint();
          return;
        }
      }
    }
    selectAmendment(id) {
      if (this.cardResolved) return;
      this.audio.play("paper_rustle");
      this.selectedAmendment = id;
      this.activeTab = "folders";
      this.renderUI();
    }
    handleStampAuthentic() {
      if (this.cardResolved || !this.selectedAmendment) return;
      const card = this.currentCard();
      if (!card.isForgery && card.correctAmendment === this.selectedAmendment) {
        this.cardResolved = true;
        this.lastStampKind = "emerald";
        this.save.funding += card.fundingReward;
        this.save.totalFundingEarned += card.fundingReward;
        this.save.score += card.fundingReward + Math.round(this.save.integrity * 0.5);
        this.save.authenticatedCount += 1;
        this.save.filedByAmendment[this.selectedAmendment] += 1;
        this.save.integrity = Math.min(100, this.save.integrity + 3);
        this.feedback = {
          kind: "correct",
          text: `${card.resolutionNote} (+$${card.fundingReward} School Funding)`
        };
        this.audio.play("stamp_seal");
        setTimeout(() => this.audio.play("chime_correct"), 110);
        this.deskCanvas.triggerBurst("emerald", 0.34, 0.56);
        navigator.vibrate?.(16);
        this.persistCheckpoint();
        this.renderUI();
      } else {
        this.save.mistakes += 1;
        this.save.integrity = Math.max(25, this.save.integrity - 8);
        this.audio.play("buzz_mistake");
        this.feedback = {
          kind: "mistake",
          text: `Archivist Hint: ${card.gentleHint}`
        };
        this.renderUI();
      }
    }
    handleStampForgery() {
      if (this.cardResolved) return;
      const card = this.currentCard();
      if (card.isForgery) {
        this.cardResolved = true;
        this.lastStampKind = "crimson";
        this.save.funding += card.fundingReward;
        this.save.totalFundingEarned += card.fundingReward;
        this.save.score += card.fundingReward + 40;
        this.save.forgeriesCaught += 1;
        this.save.integrity = Math.min(100, this.save.integrity + 4);
        this.feedback = {
          kind: "correct",
          text: `${card.resolutionNote} (+$${card.fundingReward} School Funding)`
        };
        this.audio.play("stamp_reject");
        setTimeout(() => this.audio.play("chime_correct"), 120);
        this.deskCanvas.triggerBurst("crimson", 0.34, 0.56);
        navigator.vibrate?.(16);
        this.persistCheckpoint();
        this.renderUI();
      } else {
        this.save.mistakes += 1;
        this.save.integrity = Math.max(25, this.save.integrity - 8);
        this.audio.play("buzz_mistake");
        this.feedback = {
          kind: "mistake",
          text: `Wait\u2014this document is authentic! ${card.gentleHint}`
        };
        this.renderUI();
      }
    }
    nextCard() {
      const prevEra = this.currentCard().eraIndex;
      this.save.cardIndex += 1;
      this.selectedAmendment = null;
      this.cardResolved = false;
      this.lastStampKind = "none";
      this.audio.play("paper_rustle");
      if (this.save.cardIndex >= EVIDENCE_CARDS.length) {
        this.screen = "gameover";
        this.audio.play("era_fanfare");
        this.deskCanvas.triggerBurst("gold", 0.5, 0.45);
        this.persistCheckpoint();
        this.renderUI();
        return;
      }
      const nextEra = this.currentCard().eraIndex;
      this.feedback = {
        kind: "info",
        text: "Inspect this new document, choose the matching Amendment folder, and stamp it\u2014or Flag Forgery."
      };
      if (nextEra > prevEra) {
        this.audio.play("era_fanfare");
        this.deskCanvas.triggerBurst("gold", 0.5, 0.45);
        this.modal = { type: "era_complete", completedEraIndex: prevEra };
      } else {
        this.triggerUnseenTermPopupForCurrentCard();
      }
      this.persistCheckpoint();
      this.renderUI();
    }
    fundSchool(schoolId) {
      const school = SCHOOL_PROJECTS.find((s) => s.id === schoolId);
      if (!school) return;
      if (this.save.fundedSchools.includes(schoolId)) return;
      if (this.save.funding < school.cost) return;
      this.save.funding -= school.cost;
      this.save.fundedSchools.push(schoolId);
      this.save.score += 180;
      if (school.termId && !this.save.seenTerms.includes(school.termId)) {
        this.save.seenTerms.push(school.termId);
      }
      this.audio.play("coin_fund");
      this.deskCanvas.triggerBurst("gold", 0.72, 0.5);
      navigator.vibrate?.(20);
      this.modal = { type: "milestone", school };
      this.persistCheckpoint();
      this.renderUI();
    }
    openTerm(termId) {
      if (!GLOSSARY_TERMS[termId]) return;
      if (!this.save.seenTerms.includes(termId)) {
        this.save.seenTerms.push(termId);
      }
      this.audio.play("paper_rustle");
      this.modal = { type: "term", termId };
      this.renderUI();
    }
    openGlossary() {
      this.audio.play("paper_rustle");
      this.modal = { type: "glossary" };
      this.renderUI();
    }
    closeModal() {
      const wasEraComplete = this.modal.type === "era_complete";
      this.modal = { type: "none" };
      if (wasEraComplete) {
        this.triggerUnseenTermPopupForCurrentCard();
      }
      this.renderUI();
    }
    canAffordAnySchool() {
      return SCHOOL_PROJECTS.some(
        (s) => !this.save.fundedSchools.includes(s.id) && this.save.funding >= s.cost
      );
    }
    // ================= RENDERING =================
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    renderUI() {
      if (this.screen === "title") {
        this.uiRoot.innerHTML = this.renderTitleHtml();
        this.bindTitleEvents();
        return;
      }
      if (this.screen === "gameover") {
        this.uiRoot.innerHTML = this.renderEndingHtml();
        this.bindEndingEvents();
        return;
      }
      if (this.tutorialStep >= 0) {
        this.uiRoot.innerHTML = this.renderTutorialDockHtml();
        this.bindPlayingEvents();
        return;
      }
      if (this.modal.type !== "none") {
        this.uiRoot.innerHTML = this.renderModalHtml();
        this.bindPlayingEvents();
        return;
      }
      this.uiRoot.innerHTML = `
      ${this.renderTopHudHtml()}
      <div class="desk-layout">
        ${this.renderDeskLeftHtml()}
        ${this.renderDeskRightHtml()}
      </div>
    `;
      this.bindPlayingEvents();
    }
    renderTitleHtml() {
      const continueBtn = this.hasSavedRun ? `<button class="btn btn-secondary" data-action="continue">Continue Saved Archive (Case ${this.save.cardIndex + 1}/${EVIDENCE_CARDS.length})</button>` : "";
      return `
      <div class="title-screen">
        <div class="title-card">
          <img class="title-seal" src="assets/sprites/seal_emerald.png" alt="Emerald Archivist Seal" />
          <div class="title-era-tag">1865 \u2013 1877 &amp; Constitutional Legacy</div>
          <h1>Reconstruction Archive Desk</h1>
          <p class="title-subtitle">
            Step up to the Courtroom Evidence Desk. Authenticate historic Reconstruction documents, spot forgeries, fund Freedmen\u2019s schools &amp; HBCUs, and trace how the 13th, 14th, and 15th Amendments shaped Civil Rights.
          </p>
          <div class="title-pillars">
            <div class="pillar-box">
              <strong>1. Match Amendments</strong>
              <span>File real milestones under the 13th, 14th, or 15th Amendment.</span>
            </div>
            <div class="pillar-box">
              <strong>2. Spot Forgeries</strong>
              <span>Catch impossible dates and false claims with gentle hints.</span>
            </div>
            <div class="pillar-box">
              <strong>3. Fund HBCUs</strong>
              <span>Invest earned funding in Freedmen\u2019s schools &amp; universities.</span>
            </div>
          </div>
          <div class="title-actions">
            <button class="btn btn-primary" data-action="start-new">Begin Archiving</button>
            ${continueBtn}
          </div>
        </div>
      </div>
    `;
    }
    renderTopHudHtml() {
      const card = this.currentCard();
      const era = ERAS[card.eraIndex];
      const muteLabel = this.audio.isMuted() ? "Audio: Off" : "Audio: On";
      return `
      <header class="top-hud interactive">
        <div class="hud-group">
          <div class="hud-era">
            <span class="hud-era-label">${this.escapeHtml(era.years)} \u2022 Case ${this.save.cardIndex + 1} of ${EVIDENCE_CARDS.length}</span>
            <span class="hud-era-title">${this.escapeHtml(era.title)}</span>
          </div>
        </div>
        <div class="hud-group">
          <div class="hud-stat" title="School & HBCU Funding">
            <span class="hud-stat-label">School Funds</span>
            <span class="hud-stat-val">$${this.save.funding}</span>
          </div>
          <div class="hud-stat" title="Archive Integrity">
            <span class="hud-stat-label">Integrity</span>
            <div class="integrity-bar">
              <div class="integrity-fill" style="width:${this.save.integrity}%"></div>
            </div>
            <span class="hud-stat-val">${this.save.integrity}%</span>
          </div>
          <button class="btn btn-hud" data-action="open-glossary">Glossary</button>
          <button class="btn btn-hud" data-action="toggle-mute">${muteLabel}</button>
        </div>
      </header>
    `;
    }
    renderDeskLeftHtml() {
      const card = this.currentCard();
      const isCardHighlighted = this.tutorialStep === 0 ? "highlight-ring" : "";
      const isBarHighlighted = this.tutorialStep === 2 ? "highlight-ring" : "";
      const termsHtml = card.termIds.length ? `
        <div class="doc-terms-row">
          <span class="terms-label">Civic Terms:</span>
          ${card.termIds.map((id) => {
        const t = GLOSSARY_TERMS[id];
        return t ? `<button class="term-chip" data-term-id="${t.id}">? ${this.escapeHtml(t.term)}</button>` : "";
      }).join("")}
        </div>
      ` : "";
      const stampImg = this.lastStampKind === "emerald" ? `<img class="card-stamp-overlay stamped" src="assets/sprites/seal_emerald.png" alt="Authenticated Emerald Seal" />` : this.lastStampKind === "crimson" ? `<img class="card-stamp-overlay stamped" src="assets/sprites/stamp_reject.png" alt="Forgery Flagged Seal" />` : "";
      const actionButtons = this.cardResolved ? `
        <button class="btn btn-primary" data-action="next-card">
          ${this.save.cardIndex + 1 >= EVIDENCE_CARDS.length ? "Complete Archive \u2192" : "Next Document \u2192"}
        </button>
      ` : `
        <button class="btn btn-primary" data-action="stamp-authentic" ${this.selectedAmendment ? "" : "disabled"}>
          <img class="stamp-icon" src="assets/sprites/seal_emerald.png" alt="" />
          ${this.selectedAmendment ? `Seal into ${this.selectedAmendment}` : "Select Amendment First"}
        </button>
        <button class="btn btn-danger" data-action="stamp-forgery">
          <img class="stamp-icon" src="assets/sprites/stamp_reject.png" alt="" />
          Flag Forgery
        </button>
      `;
      return `
      <section class="desk-left">
        <article class="evidence-card interactive ${isCardHighlighted}" data-role="evidence-card">
          <div class="card-header">
            <div>
              <span class="doc-tag">${this.escapeHtml(card.category)}</span>
              <h2 class="doc-title">${this.escapeHtml(card.title)}</h2>
            </div>
            <div class="doc-meta">
              <div class="doc-year">${this.escapeHtml(card.year)}</div>
              <div>${this.escapeHtml(card.docNumber)}</div>
            </div>
          </div>
          <blockquote class="doc-quote">${this.escapeHtml(card.quote)}</blockquote>
          <p class="doc-body">${this.escapeHtml(card.summary)}</p>
          <div class="doc-checklist">
            <div class="check-item">
              <strong>1. Verify Date</strong>
              <span>Does ${this.escapeHtml(card.year)} fit U.S. Reconstruction or Civil Rights?</span>
            </div>
            <div class="check-item">
              <strong>2. Check Claim</strong>
              <span>Does the statement match real constitutional history?</span>
            </div>
            <div class="check-item">
              <strong>3. Match or Flag</strong>
              <span>Pick 13th, 14th, or 15th\u2014or click Flag Forgery.</span>
            </div>
          </div>
          ${termsHtml}
          ${stampImg}
        </article>

        <div class="hint-banner interactive ${this.feedback.kind}">
          <span>${this.escapeHtml(this.feedback.text)}</span>
        </div>

        <div class="stamp-bar interactive ${isBarHighlighted}" data-role="stamp-bar">
          ${actionButtons}
        </div>
      </section>
    `;
    }
    renderDeskRightHtml() {
      const isFoldersHighlighted = this.tutorialStep === 1 ? "highlight-ring" : "";
      const isSchoolsTabHighlighted = this.tutorialStep === 3 ? "highlight-ring" : "";
      const affordableBadge = this.canAffordAnySchool() ? " \u2022 Ready!" : "";
      const contentHtml = this.activeTab === "folders" ? AMENDMENT_FOLDERS.map((folder, idx) => {
        const selected = this.selectedAmendment === folder.id ? "selected" : "";
        const count = this.save.filedByAmendment[folder.id];
        return `
              <button class="folder-card ${selected}" data-folder-id="${folder.id}">
                <img class="folder-thumb" src="assets/sprites/folder_amendment.png" alt="" />
                <div class="folder-info">
                  <div class="folder-title-row">
                    <span class="folder-name">[${idx + 1}] ${this.escapeHtml(folder.shortLabel)}</span>
                    <span class="folder-year">${this.escapeHtml(folder.ratifiedYear)}</span>
                  </div>
                  <p class="folder-desc"><strong>${this.escapeHtml(folder.title)}:</strong> ${this.escapeHtml(folder.plainSummary)}</p>
                  <div class="folder-count">Filed Documents: ${count}</div>
                </div>
              </button>
            `;
      }).join("") : SCHOOL_PROJECTS.map((school) => {
        const isFunded = this.save.fundedSchools.includes(school.id);
        const canAfford = this.save.funding >= school.cost;
        return `
              <div class="school-card ${isFunded ? "funded" : ""}">
                <div class="school-top">
                  <img class="school-emblem" src="assets/sprites/school_emblem.png" alt="" />
                  <div>
                    <div class="school-title">${this.escapeHtml(school.name)}</div>
                    <div class="school-meta">${this.escapeHtml(school.locationYear)}</div>
                  </div>
                </div>
                <p class="school-desc">${this.escapeHtml(school.shortDesc)}</p>
                <div class="school-footer">
                  <span class="school-cost">${isFunded ? "Funded & Open" : `Cost: $${school.cost}`}</span>
                  ${isFunded ? `<button class="btn btn-secondary btn-fund" data-view-milestone="${school.id}">Read Milestone</button>` : `<button class="btn btn-primary btn-fund" data-fund-school="${school.id}" ${canAfford ? "" : "disabled"}>${canAfford ? "Fund School" : `Need $${school.cost}`}</button>`}
                </div>
              </div>
            `;
      }).join("");
      return `
      <aside class="desk-right interactive">
        <div class="tray-tabs">
          <button class="tray-tab ${this.activeTab === "folders" ? "active" : ""}" data-tab="folders">
            Amendments (13\u201315)
          </button>
          <button class="tray-tab ${this.activeTab === "schools" ? "active" : ""} ${isSchoolsTabHighlighted}" data-tab="schools" data-role="schools-tab">
            Schools &amp; HBCUs (${this.save.fundedSchools.length}/${SCHOOL_PROJECTS.length})${affordableBadge}
          </button>
        </div>
        <div class="tray-content ${isFoldersHighlighted}" data-role="folders-tray">
          ${contentHtml}
        </div>
      </aside>
    `;
    }
    renderTutorialDockHtml() {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      const isLast = this.tutorialStep === TUTORIAL_STEPS.length - 1;
      return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card">
          <div class="tutorial-step-header">
            <span class="modal-kicker">Archivist Tutorial \u2022 Step ${this.tutorialStep + 1} of ${TUTORIAL_STEPS.length}</span>
            <button class="btn btn-secondary" style="min-height:36px;padding:4px 12px;font-size:13px;" data-action="skip-tutorial">Skip</button>
          </div>
          <div style="display:flex;align-items:center;gap:14px;margin:8px 0 10px;">
            <img src="${step.icon}" alt="" style="width:54px;height:54px;object-fit:contain;flex-shrink:0;" />
            <h2 style="margin:0;">${this.escapeHtml(step.title)}</h2>
          </div>
          <p>${this.escapeHtml(step.body)}</p>
          <div class="modal-actions">
            <button class="btn btn-primary" data-action="next-tutorial">${isLast ? "Start Archiving" : "Next Step \u2192"}</button>
          </div>
        </div>
      </div>
    `;
    }
    renderModalHtml() {
      if (this.modal.type === "term") {
        const term = GLOSSARY_TERMS[this.modal.termId];
        if (!term) return "";
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">Civic Concept Unlocked</div>
            <h2>${this.escapeHtml(term.term)}</h2>
            <p>${this.escapeHtml(term.shortDef)}</p>
            <div class="modal-callout">
              <strong>Why It Matters:</strong> ${this.escapeHtml(term.whyItMatters)}
            </div>
            <div class="modal-actions">
              <button class="btn btn-primary" data-action="close-modal">Got it</button>
            </div>
          </div>
        </div>
      `;
      }
      if (this.modal.type === "milestone") {
        const s = this.modal.school;
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:8px;">
              <img src="assets/sprites/school_emblem.png" alt="" style="width:58px;height:58px;object-fit:contain;" />
              <div>
                <div class="modal-kicker">School &amp; HBCU Milestone Funded!</div>
                <h2 style="margin:0;">${this.escapeHtml(s.milestoneTitle)}</h2>
              </div>
            </div>
            <p><strong>${this.escapeHtml(s.name)}</strong> (${this.escapeHtml(s.locationYear)})</p>
            <p>${this.escapeHtml(s.milestoneStory)}</p>
            <div class="modal-actions">
              <button class="btn btn-primary" data-action="close-modal">Back to Desk</button>
            </div>
          </div>
        </div>
      `;
      }
      if (this.modal.type === "era_complete") {
        const completed = ERAS[this.modal.completedEraIndex];
        const next = ERAS[this.modal.completedEraIndex + 1];
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">Era Complete \u2022 ${this.escapeHtml(completed.years)}</div>
            <h2>${this.escapeHtml(completed.title)}</h2>
            <p>${this.escapeHtml(completed.completionTakeaway)}</p>
            <div class="summary-stats">
              <div class="summary-box">
                <strong>$${this.save.funding}</strong>
                <span>Available Funds</span>
              </div>
              <div class="summary-box">
                <strong>${this.save.fundedSchools.length}/${SCHOOL_PROJECTS.length}</strong>
                <span>Schools Funded</span>
              </div>
              <div class="summary-box">
                <strong>${this.save.integrity}%</strong>
                <span>Integrity</span>
              </div>
            </div>
            ${next ? `<div class="modal-callout"><strong>Next Up \u2014 ${this.escapeHtml(next.title)} (${this.escapeHtml(next.years)}):</strong> ${this.escapeHtml(next.introSummary)}</div>` : ""}
            <div class="modal-actions">
              <button class="btn btn-secondary" data-action="open-schools-from-modal">Fund Schools ($${this.save.funding})</button>
              <button class="btn btn-primary" data-action="close-modal">Continue to Next Era \u2192</button>
            </div>
          </div>
        </div>
      `;
      }
      if (this.modal.type === "glossary") {
        const items = Object.values(GLOSSARY_TERMS).map((t) => {
          return `
            <div class="glossary-item">
              <strong>${this.escapeHtml(t.term)}</strong>
              <p>${this.escapeHtml(t.shortDef)}</p>
              <small>Why it matters: ${this.escapeHtml(t.whyItMatters)}</small>
            </div>
          `;
        }).join("");
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">Plain-Language Reference</div>
            <h2>Civic Archive Glossary</h2>
            <p>Click any highlighted term on a document card\u2014or check this guide anytime to review Reconstruction\u2019s legal vocabulary.</p>
            <div class="glossary-list">${items}</div>
            <div class="modal-actions">
              <button class="btn btn-secondary" data-action="replay-tutorial">Replay Tutorial</button>
              <button class="btn btn-primary" data-action="close-modal">Close Glossary</button>
            </div>
          </div>
        </div>
      `;
      }
      return "";
    }
    renderEndingHtml() {
      return `
      <div class="title-screen">
        <div class="title-card">
          <img class="title-seal" src="assets/sprites/seal_emerald.png" alt="Archive Complete Seal" />
          <div class="title-era-tag">Archive Certified \u2022 1865 \u2013 1965</div>
          <h1>Constitutional Legacy Preserved!</h1>
          <p class="title-subtitle">
            You authenticated Reconstruction\u2019s foundational documents, caught historical forgeries, funded Freedmen\u2019s schools &amp; HBCUs, and traced how the 13th, 14th, and 15th Amendments powered 20th-century Civil Rights victories.
          </p>
          <div class="summary-stats">
            <div class="summary-box">
              <strong>${this.save.score}</strong>
              <span>Archive Score</span>
            </div>
            <div class="summary-box">
              <strong>${this.save.authenticatedCount} / ${this.save.forgeriesCaught}</strong>
              <span>Sealed / Forgeries</span>
            </div>
            <div class="summary-box">
              <strong>${this.save.fundedSchools.length}/${SCHOOL_PROJECTS.length}</strong>
              <span>Schools Funded</span>
            </div>
          </div>
          <div class="modal-callout" style="text-align:left;">
            <strong>Enduring Takeaway:</strong> Reconstruction\u2019s 13th, 14th, and 15th Amendments wrote abolition, birthright citizenship, equal protection, and voting rights into the U.S. Constitution\u2014and the schools and HBCUs founded in that decade trained the leaders who made those promises real.
          </div>
          <div class="title-actions">
            <button class="btn btn-primary" data-action="play-again">Archive Again</button>
            <button class="btn btn-secondary" data-action="open-glossary-end">Review Civic Glossary</button>
          </div>
        </div>
      </div>
      ${this.modal.type !== "none" ? this.renderModalHtml() : ""}
    `;
    }
    // ================= EVENT BINDINGS =================
    bindTitleEvents() {
      this.uiRoot.querySelector('[data-action="start-new"]')?.addEventListener("click", () => {
        this.startNewArchive();
      });
      this.uiRoot.querySelector('[data-action="continue"]')?.addEventListener("click", () => {
        this.continueSavedArchive();
      });
    }
    bindEndingEvents() {
      this.uiRoot.querySelector('[data-action="play-again"]')?.addEventListener("click", () => {
        this.startNewArchive();
      });
      this.uiRoot.querySelector('[data-action="open-glossary-end"]')?.addEventListener("click", () => {
        this.openGlossary();
      });
      this.bindModalEvents();
    }
    bindPlayingEvents() {
      this.uiRoot.querySelector('[data-action="open-glossary"]')?.addEventListener("click", () => {
        this.openGlossary();
      });
      this.uiRoot.querySelector('[data-action="toggle-mute"]')?.addEventListener("click", () => {
        this.audio.toggleMute();
        this.renderUI();
      });
      this.uiRoot.querySelector('[data-action="stamp-authentic"]')?.addEventListener("click", () => {
        this.handleStampAuthentic();
      });
      this.uiRoot.querySelector('[data-action="stamp-forgery"]')?.addEventListener("click", () => {
        this.handleStampForgery();
      });
      this.uiRoot.querySelector('[data-action="next-card"]')?.addEventListener("click", () => {
        this.nextCard();
      });
      this.uiRoot.querySelectorAll("[data-folder-id]").forEach((el) => {
        el.addEventListener("click", () => {
          const id = el.dataset.folderId;
          this.selectAmendment(id);
        });
      });
      this.uiRoot.querySelectorAll("[data-tab]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.play("paper_rustle");
          this.activeTab = el.dataset.tab === "schools" ? "schools" : "folders";
          this.renderUI();
        });
      });
      this.uiRoot.querySelectorAll("[data-term-id]").forEach((el) => {
        el.addEventListener("click", () => {
          const id = el.dataset.termId;
          if (id) this.openTerm(id);
        });
      });
      this.uiRoot.querySelectorAll("[data-fund-school]").forEach((el) => {
        el.addEventListener("click", () => {
          const id = el.dataset.fundSchool;
          if (id) this.fundSchool(id);
        });
      });
      this.uiRoot.querySelectorAll("[data-view-milestone]").forEach((el) => {
        el.addEventListener("click", () => {
          const id = el.dataset.viewMilestone;
          const school = SCHOOL_PROJECTS.find((s) => s.id === id);
          if (school) {
            this.audio.play("paper_rustle");
            this.modal = { type: "milestone", school };
            this.renderUI();
          }
        });
      });
      this.uiRoot.querySelector('[data-action="next-tutorial"]')?.addEventListener("click", () => {
        this.advanceTutorial();
      });
      this.uiRoot.querySelector('[data-action="skip-tutorial"]')?.addEventListener("click", () => {
        this.finishTutorial();
      });
      this.bindModalEvents();
    }
    bindModalEvents() {
      this.uiRoot.querySelector('[data-action="close-modal"]')?.addEventListener("click", () => {
        this.closeModal();
      });
      this.uiRoot.querySelector('[data-action="open-schools-from-modal"]')?.addEventListener("click", () => {
        this.modal = { type: "none" };
        this.activeTab = "schools";
        this.renderUI();
      });
      this.uiRoot.querySelector('[data-action="replay-tutorial"]')?.addEventListener("click", () => {
        this.modal = { type: "none" };
        this.tutorialStep = 0;
        this.activeTab = "folders";
        this.renderUI();
      });
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
      this.deskCanvas.dispose();
      this.audio.dispose();
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    void document.fonts?.ready.then(() => {
      new ReconstructionArchiveGame();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpb01hbmFnZXIudHMiLCAiLi4vc3JjL2RhdGEvYXJjaGl2ZURhdGEudHMiLCAiLi4vc3JjL2Rlc2tDYW52YXMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ3BhcGVyX3J1c3RsZSdcbiAgfCAnc3RhbXBfc2VhbCdcbiAgfCAnc3RhbXBfcmVqZWN0J1xuICB8ICdjaGltZV9jb3JyZWN0J1xuICB8ICdidXp6X21pc3Rha2UnXG4gIHwgJ2NvaW5fZnVuZCdcbiAgfCAnZXJhX2ZhbmZhcmUnO1xuXG5jb25zdCBBVURJT19NQU5JRkVTVDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FyY2hpdmVfYmdtLm1wMycsXG4gIHBhcGVyX3J1c3RsZTogJ2Fzc2V0cy9hdWRpby9wYXBlcl9ydXN0bGUud2F2JyxcbiAgc3RhbXBfc2VhbDogJ2Fzc2V0cy9hdWRpby9zdGFtcF9zZWFsLndhdicsXG4gIHN0YW1wX3JlamVjdDogJ2Fzc2V0cy9hdWRpby9zdGFtcF9yZWplY3Qud2F2JyxcbiAgY2hpbWVfY29ycmVjdDogJ2Fzc2V0cy9hdWRpby9jaGltZV9jb3JyZWN0LndhdicsXG4gIGJ1enpfbWlzdGFrZTogJ2Fzc2V0cy9hdWRpby9idXp6X21pc3Rha2Uud2F2JyxcbiAgY29pbl9mdW5kOiAnYXNzZXRzL2F1ZGlvL2NvaW5fZnVuZC53YXYnLFxuICBlcmFfZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9lcmFfZmFuZmFyZS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEFyY2hpdmVBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncmVjb25zdHJ1Y3Rpb25fYXJjaGl2ZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZChBVURJT19NQU5JRkVTVCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBlcnJvcnMgaW4gcmVzdHJpY3RlZCBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lKTogdm9pZCB7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChuYW1lLCB7IGppdHRlcjogMC4wNCB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBub3QgeWV0IHVubG9ja2VkXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFtZW5kbWVudEZvbGRlckluZm8sXG4gIEVyYUluZm8sXG4gIEV2aWRlbmNlQ2FyZCxcbiAgR2xvc3NhcnlUZXJtLFxuICBTY2hvb2xQcm9qZWN0LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBTUVORE1FTlRfRk9MREVSUzogQW1lbmRtZW50Rm9sZGVySW5mb1tdID0gW1xuICB7XG4gICAgaWQ6ICcxM3RoJyxcbiAgICBzaG9ydExhYmVsOiAnMTN0aCBBbWVuZG1lbnQnLFxuICAgIHRpdGxlOiAnQWJvbGl0aW9uIG9mIFNsYXZlcnknLFxuICAgIHJhdGlmaWVkWWVhcjogJzE4NjUnLFxuICAgIHBsYWluU3VtbWFyeTogJ0VuZGVkIHNsYXZlcnkgYWNyb3NzIHRoZSBlbnRpcmUgVW5pdGVkIFN0YXRlcyBhbmQgb3BlbmVkIHRoZSBkb29yIHRvIGZyZWVkb20gYW5kIGNvbW11bml0eSBzY2hvb2xzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJzE0dGgnLFxuICAgIHNob3J0TGFiZWw6ICcxNHRoIEFtZW5kbWVudCcsXG4gICAgdGl0bGU6ICdCaXJ0aHJpZ2h0IENpdGl6ZW5zaGlwICYgRXF1YWwgUHJvdGVjdGlvbicsXG4gICAgcmF0aWZpZWRZZWFyOiAnMTg2OCcsXG4gICAgcGxhaW5TdW1tYXJ5OiAnTWFkZSBldmVyeW9uZSBib3JuIGluIHRoZSBVLlMuIGEgZnVsbCBjaXRpemVuIGFuZCBndWFyYW50ZWVkIGVxdWFsIHByb3RlY3Rpb24gdW5kZXIgdGhlIGxhdy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICcxNXRoJyxcbiAgICBzaG9ydExhYmVsOiAnMTV0aCBBbWVuZG1lbnQnLFxuICAgIHRpdGxlOiAnVm90aW5nIFJpZ2h0cyBQcm90ZWN0aW9uJyxcbiAgICByYXRpZmllZFllYXI6ICcxODcwJyxcbiAgICBwbGFpblN1bW1hcnk6ICdGb3JiYWRlIGRlbnlpbmcgYSBjaXRpemVuIHRoZSByaWdodCB0byB2b3RlIGJlY2F1c2Ugb2YgcmFjZSwgY29sb3IsIG9yIHBhc3QgZW5zbGF2ZW1lbnQuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFUkFTOiBFcmFJbmZvW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICB0aXRsZTogJ0VyYSBJOiBGb3VuZGF0aW9ucyBvZiBGcmVlZG9tJyxcbiAgICB5ZWFyczogJzE4NjVcdTIwMTMxODY4JyxcbiAgICBpbnRyb1N1bW1hcnk6XG4gICAgICAnQWZ0ZXIgdGhlIENpdmlsIFdhciwgbGF3bWFrZXJzIGFuZCBuZXdseSBmcmVlZCBjaXRpemVucyBiZWdhbiByZXdyaXRpbmcgdGhlIFUuUy4gQ29uc3RpdHV0aW9uIHRvIGFib2xpc2ggc2xhdmVyeSBhbmQgZ3VhcmFudGVlIGVxdWFsIGNpdGl6ZW5zaGlwLicsXG4gICAgY29tcGxldGlvblRha2Vhd2F5OlxuICAgICAgJ1lvdSBhdXRoZW50aWNhdGVkIHRoZSBvcGVuaW5nIHBpbGxhcnMgb2YgUmVjb25zdHJ1Y3Rpb246IGFib2xpc2hpbmcgc2xhdmVyeSAoMTN0aCBBbWVuZG1lbnQpIGFuZCBlbnNocmluaW5nIEJpcnRocmlnaHQgQ2l0aXplbnNoaXAgYW5kIEVxdWFsIFByb3RlY3Rpb24gKDE0dGggQW1lbmRtZW50KS4gTm93IGludmVzdCB5b3VyIFNjaG9vbCBGdW5kaW5nIGJlZm9yZSBhZHZhbmNpbmchJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIHRpdGxlOiAnRXJhIElJOiBDaXZpYyBMZWFkZXJzaGlwICYgSEJDVXMnLFxuICAgIHllYXJzOiAnMTg2N1x1MjAxMzE4NzcnLFxuICAgIGludHJvU3VtbWFyeTpcbiAgICAgICdXaXRoIGNvbnN0aXR1dGlvbmFsIHByb3RlY3Rpb25zIGluIHBsYWNlLCBCbGFjayBBbWVyaWNhbnMgZm91bmRlZCBjb2xsZWdlcywgYnVpbHQgc3RhdGV3aWRlIHB1YmxpYyBzY2hvb2xzLCBhbmQgd29uIGVsZWN0aW9uIHRvIHRoZSBVLlMuIENvbmdyZXNzLicsXG4gICAgY29tcGxldGlvblRha2Vhd2F5OlxuICAgICAgJ1JlbWFya2FibGUgYXJjaGl2aW5nISBEdXJpbmcgdGhpcyBkZWNhZGUsIEhpc3RvcmljYWxseSBCbGFjayBDb2xsZWdlcyBhbmQgVW5pdmVyc2l0aWVzIGZsb3VyaXNoZWQgYW5kIEJsYWNrIGxhd21ha2VycyBoZWxwZWQgcmVzaGFwZSBBbWVyaWNhbiBkZW1vY3JhY3kuJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnRXJhIElJSTogSmltIENyb3cgJiBDaXZpbCBSaWdodHMgTGVnYWN5JyxcbiAgICB5ZWFyczogJzE4NzdcdTIwMTMxOTY1JyxcbiAgICBpbnRyb1N1bW1hcnk6XG4gICAgICAnV2hlbiBmZWRlcmFsIHByb3RlY3Rpb25zIHJldHJlYXRlZCwgSmltIENyb3cgbGF3cyB0cmllZCB0byByb2xsIGJhY2sgUmVjb25zdHJ1Y3Rpb24gZ2FpbnNcdTIwMTR5ZXQgdGhlIDE0dGggYW5kIDE1dGggQW1lbmRtZW50cyBiZWNhbWUgdGhlIGxlZ2FsIGJlZHJvY2sgZm9yIDIwdGgtY2VudHVyeSBDaXZpbCBSaWdodHMgdmljdG9yaWVzLicsXG4gICAgY29tcGxldGlvblRha2Vhd2F5OlxuICAgICAgJ1lvdSB0cmFjZWQgdGhlIGZ1bGwgYXJjIG9mIGNvbnN0aXR1dGlvbmFsIGhpc3RvcnlcdTIwMTRmcm9tIDE4NjUgRnJlZWRtZW5cdTIwMTlzIGNsYXNzcm9vbXMgdG8gdGhlIFN1cHJlbWUgQ291cnQgYW5kIHRoZSBWb3RpbmcgUmlnaHRzIEFjdCBvZiAxOTY1LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IFJlY29yZDxzdHJpbmcsIEdsb3NzYXJ5VGVybT4gPSB7XG4gIHJhdGlmaWNhdGlvbjoge1xuICAgIGlkOiAncmF0aWZpY2F0aW9uJyxcbiAgICB0ZXJtOiAnUmF0aWZpY2F0aW9uJyxcbiAgICBzaG9ydERlZjpcbiAgICAgICdUaGUgb2ZmaWNpYWwgYXBwcm92YWwgb2YgYSBjb25zdGl0dXRpb25hbCBhbWVuZG1lbnQuIEluIHRoZSBVLlMuLCB0aHJlZS1mb3VydGhzIG9mIGFsbCBzdGF0ZXMgbXVzdCBhcHByb3ZlIGFuIGFtZW5kbWVudCBmb3IgaXQgdG8gYmVjb21lIHBhcnQgb2YgdGhlIENvbnN0aXR1dGlvbi4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdSYXRpZnlpbmcgdGhlIDEzdGgsIDE0dGgsIGFuZCAxNXRoIEFtZW5kbWVudHMgdHVybmVkIHByb21pc2VzIG9mIGZyZWVkb20gaW50byBwZXJtYW5lbnQgc3VwcmVtZSBsYXcuJyxcbiAgfSxcbiAgZnJlZWRtZW5zX2J1cmVhdToge1xuICAgIGlkOiAnZnJlZWRtZW5zX2J1cmVhdScsXG4gICAgdGVybTogXCJGcmVlZG1lbidzIEJ1cmVhdVwiLFxuICAgIHNob3J0RGVmOlxuICAgICAgJ0EgZmVkZXJhbCBhZ2VuY3kgY3JlYXRlZCBpbiAxODY1IHRvIGhlbHAgZm9ybWVybHkgZW5zbGF2ZWQgcGVvcGxlIHRyYW5zaXRpb24gdG8gZnJlZWRvbSBieSBzdXBwb3J0aW5nIGNvbW11bml0eSBzY2hvb2xzLCBob3NwaXRhbHMsIGFuZCBmYWlyIHdvcmsgY29udHJhY3RzLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ1dvcmtpbmcgYWxvbmdzaWRlIEJsYWNrIGNvbW11bml0aWVzIHdobyByYWlzZWQgdGhlaXIgb3duIGZ1bmRzLCBpdCBoZWxwZWQgbGF1bmNoIG92ZXIgNCwwMDAgc2Nob29scyBhY3Jvc3MgdGhlIFNvdXRoLicsXG4gIH0sXG4gIGJpcnRocmlnaHRfY2l0aXplbnNoaXA6IHtcbiAgICBpZDogJ2JpcnRocmlnaHRfY2l0aXplbnNoaXAnLFxuICAgIHRlcm06ICdCaXJ0aHJpZ2h0IENpdGl6ZW5zaGlwJyxcbiAgICBzaG9ydERlZjpcbiAgICAgICdUaGUgY29uc3RpdHV0aW9uYWwgcnVsZSBpbiB0aGUgMTR0aCBBbWVuZG1lbnQgc3RhdGluZyB0aGF0IGFueW9uZSBib3JuIG9yIG5hdHVyYWxpemVkIGluIHRoZSBVbml0ZWQgU3RhdGVzIGlzIGF1dG9tYXRpY2FsbHkgYSBmdWxsIFUuUy4gY2l0aXplbi4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdJdCBvdmVydHVybmVkIGVhcmxpZXIgY291cnQgcnVsaW5ncyB0aGF0IGRlbmllZCBjaXRpemVuc2hpcCB0byBCbGFjayBBbWVyaWNhbnMgYW5kIHN0aWxsIHByb3RlY3RzIGV2ZXJ5IGNoaWxkIGJvcm4gaW4gdGhlIFUuUy4gdG9kYXkuJyxcbiAgfSxcbiAgZXF1YWxfcHJvdGVjdGlvbjoge1xuICAgIGlkOiAnZXF1YWxfcHJvdGVjdGlvbicsXG4gICAgdGVybTogJ0VxdWFsIFByb3RlY3Rpb24gQ2xhdXNlJyxcbiAgICBzaG9ydERlZjpcbiAgICAgICdBIGtleSBwcm9taXNlIGluIHRoZSAxNHRoIEFtZW5kbWVudCByZXF1aXJpbmcgc3RhdGUgZ292ZXJubWVudHMgdG8gdHJlYXQgYWxsIHBlb3BsZSBmYWlybHkgYW5kIGFwcGx5IHRoZSBsYXdzIGVxdWFsbHkgdG8gZXZlcnlvbmUuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnTGF3eWVycyBsYXRlciB1c2VkIHRoaXMgZXhhY3QgY2xhdXNlIGluIDE5NTQgdG8gcHJvdmUgdGhhdCByYWNpYWxseSBzZWdyZWdhdGVkIHB1YmxpYyBzY2hvb2xzIHdlcmUgdW5jb25zdGl0dXRpb25hbC4nLFxuICB9LFxuICBoYmN1OiB7XG4gICAgaWQ6ICdoYmN1JyxcbiAgICB0ZXJtOiAnSEJDVXMgKEhpc3RvcmljYWxseSBCbGFjayBDb2xsZWdlcyAmIFVuaXZlcnNpdGllcyknLFxuICAgIHNob3J0RGVmOlxuICAgICAgJ0NvbGxlZ2VzIGFuZCB1bml2ZXJzaXRpZXMgZm91bmRlZCBtYWlubHkgZHVyaW5nIGFuZCByaWdodCBhZnRlciBSZWNvbnN0cnVjdGlvbiB0byBwcm92aWRlIGhpZ2hlciBlZHVjYXRpb24gd2hlbiBtb3N0IGV4aXN0aW5nIGNvbGxlZ2VzIGV4Y2x1ZGVkIEJsYWNrIHN0dWRlbnRzLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ1NjaG9vbHMgbGlrZSBIb3dhcmQsIEZpc2ssIGFuZCBNb3JlaG91c2UgdHJhaW5lZCBnZW5lcmF0aW9ucyBvZiB0ZWFjaGVycywgZG9jdG9ycywgc2NpZW50aXN0cywgYW5kIENpdmlsIFJpZ2h0cyBhdHRvcm5leXMuJyxcbiAgfSxcbiAgc3VmZnJhZ2U6IHtcbiAgICBpZDogJ3N1ZmZyYWdlJyxcbiAgICB0ZXJtOiAnU3VmZnJhZ2UgKFJpZ2h0IHRvIFZvdGUpJyxcbiAgICBzaG9ydERlZjpcbiAgICAgICdUaGUgbGVnYWwgcmlnaHQgb2YgY2l0aXplbnMgdG8gY2FzdCBiYWxsb3RzIGluIGVsZWN0aW9ucyBhbmQgY2hvb3NlIHRoZSBsZWFkZXJzIHdobyB3cml0ZSBhbmQgZW5mb3JjZSB0aGUgbGF3cy4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdQcm90ZWN0ZWQgYnkgdGhlIDE1dGggQW1lbmRtZW50LCBCbGFjayB2b3RlcnMgcXVpY2tseSBlbGVjdGVkIGh1bmRyZWRzIG9mIHN0YXRlIGxhd21ha2VycyBhbmQgdGhlIGZpcnN0IEJsYWNrIFUuUy4gU2VuYXRvcnMuJyxcbiAgfSxcbiAgamltX2Nyb3c6IHtcbiAgICBpZDogJ2ppbV9jcm93JyxcbiAgICB0ZXJtOiAnSmltIENyb3cgTGF3cycsXG4gICAgc2hvcnREZWY6XG4gICAgICAnU3RhdGUgYW5kIGxvY2FsIGxhd3MgcGFzc2VkIG1haW5seSBiZXR3ZWVuIHRoZSAxODgwcyBhbmQgMTk2MHMgdGhhdCBlbmZvcmNlZCByYWNpYWwgc2VncmVnYXRpb24gYW5kIHVzZWQgdW5mYWlyIGJhcnJpZXJzIGxpa2UgcG9sbCB0YXhlcyB0byBibG9jayBCbGFjayBjaXRpemVucyBmcm9tIHZvdGluZy4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdVbmRlcnN0YW5kaW5nIEppbSBDcm93IHNob3dzIHdoeSAyMHRoLWNlbnR1cnkgQ2l2aWwgUmlnaHRzIGxlYWRlcnMgZm91Z2h0IGluIGNvdXJ0cm9vbXMgdG8gZW5mb3JjZSB0aGUgMTR0aCBhbmQgMTV0aCBBbWVuZG1lbnRzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRVZJREVOQ0VfQ0FSRFM6IEV2aWRlbmNlQ2FyZFtdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PSBFUkEgMTogMTg2NVx1MjAxMzE4NjggPT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnY2FyZF8xM3RoX3JhdGlmaWVkJyxcbiAgICBlcmFJbmRleDogMCxcbiAgICBkb2NOdW1iZXI6ICdET0MtMTg2NS0wMScsXG4gICAgeWVhcjogJ0RlYyA2LCAxODY1JyxcbiAgICBjYXRlZ29yeTogJ0NvbnN0aXR1dGlvbmFsIERlY3JlZScsXG4gICAgdGl0bGU6ICdBYm9saXRpb24gb2YgU2xhdmVyeSBBY3Jvc3MgdGhlIFVuaW9uJyxcbiAgICBxdW90ZTogJ1wiTmVpdGhlciBzbGF2ZXJ5IG5vciBpbnZvbHVudGFyeSBzZXJ2aXR1ZGUuLi4gc2hhbGwgZXhpc3Qgd2l0aGluIHRoZSBVbml0ZWQgU3RhdGVzLlwiJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0dlb3JnaWEgYmVjYW1lIHRoZSAyN3RoIHN0YXRlIHRvIGFwcHJvdmUgdGhpcyBhbWVuZG1lbnQsIGNvbXBsZXRpbmcgcmF0aWZpY2F0aW9uIGFuZCBsZWdhbGx5IGVuZGluZyBjaGF0dGVsIHNsYXZlcnkgbmF0aW9ud2lkZS4nLFxuICAgIGlzRm9yZ2VyeTogZmFsc2UsXG4gICAgY29ycmVjdEFtZW5kbWVudDogJzEzdGgnLFxuICAgIGZ1bmRpbmdSZXdhcmQ6IDEwMCxcbiAgICByZXNvbHV0aW9uTm90ZTpcbiAgICAgICdBdXRoZW50aWNhdGVkISBUaGUgMTN0aCBBbWVuZG1lbnQgcGVybWFuZW50bHkgYWJvbGlzaGVkIHNsYXZlcnkgdGhyb3VnaG91dCB0aGUgVW5pdGVkIFN0YXRlcy4nLFxuICAgIGdlbnRsZUhpbnQ6XG4gICAgICAnTG9vayBjbG9zZWx5IGF0IHRoZSBxdW90ZTogd2hpY2ggUmVjb25zdHJ1Y3Rpb24gQW1lbmRtZW50IGFib2xpc2hlZCBzbGF2ZXJ5IGFjcm9zcyB0aGUgZW50aXJlIGNvdW50cnkgaW4gMTg2NT8nLFxuICAgIHRlcm1JZHM6IFsncmF0aWZpY2F0aW9uJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmRfZnJlZWRtZW5zX3NjaG9vbHMnLFxuICAgIGVyYUluZGV4OiAwLFxuICAgIGRvY051bWJlcjogJ0RPQy0xODY2LTAyJyxcbiAgICB5ZWFyOiAnMTg2NVx1MjAxMzE4NjknLFxuICAgIGNhdGVnb3J5OiAnRWR1Y2F0aW9uIExlZGdlcicsXG4gICAgdGl0bGU6ICdGcmVlZG1lblx1MjAxOXMgQ29tbXVuaXR5IFNjaG9vbGhvdXNlcyBPcGVuJyxcbiAgICBxdW90ZTogJ1wiSW4gY2h1cmNoZXMsIGJhcm5zLCBhbmQgbmV3bHkgYnVpbHQgY2FiaW5zLCBncmFuZHBhcmVudHMgYW5kIGNoaWxkcmVuIHNpdCBzaWRlIGJ5IHNpZGUgbGVhcm5pbmcgdG8gcmVhZC5cIicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdJbW1lZGlhdGVseSBhZnRlciBlbWFuY2lwYXRpb24gZW5kZWQgc2xhdmVyeSwgZm9ybWVybHkgZW5zbGF2ZWQgZmFtaWxpZXMgcG9vbGVkIHNhdmluZ3MgYW5kIHBhcnRuZXJlZCB3aXRoIHRoZSBGcmVlZG1lblx1MjAxOXMgQnVyZWF1IHRvIG9wZW4gdGhvdXNhbmRzIG9mIHNjaG9vbHMuJyxcbiAgICBpc0Zvcmdlcnk6IGZhbHNlLFxuICAgIGNvcnJlY3RBbWVuZG1lbnQ6ICcxM3RoJyxcbiAgICBmdW5kaW5nUmV3YXJkOiAxMDAsXG4gICAgcmVzb2x1dGlvbk5vdGU6XG4gICAgICAnQXV0aGVudGljYXRlZCEgRW1hbmNpcGF0aW9uIHVuZGVyIHRoZSAxM3RoIEFtZW5kbWVudCBzcGFya2VkIG9uZSBvZiB0aGUgZmFzdGVzdCBncmFzc3Jvb3RzIGxpdGVyYWN5IG1vdmVtZW50cyBpbiBoaXN0b3J5LicsXG4gICAgZ2VudGxlSGludDpcbiAgICAgICdUaGlzIGxlZGdlciBkZXNjcmliZXMgdGhlIGltbWVkaWF0ZSB3YXZlIG9mIHNjaG9vbHMgYnVpbHQgcmlnaHQgYWZ0ZXIgZW1hbmNpcGF0aW9uIGVuZGVkIHNsYXZlcnkgaW4gMTg2NS4gV2hpY2ggQW1lbmRtZW50IGVuZGVkIHNsYXZlcnk/JyxcbiAgICB0ZXJtSWRzOiBbJ2ZyZWVkbWVuc19idXJlYXUnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyZF8xNHRoX2JpcnRocmlnaHQnLFxuICAgIGVyYUluZGV4OiAwLFxuICAgIGRvY051bWJlcjogJ0RPQy0xODY4LTAzJyxcbiAgICB5ZWFyOiAnSnVseSA5LCAxODY4JyxcbiAgICBjYXRlZ29yeTogJ0NvbnN0aXR1dGlvbmFsIENsYXVzZScsXG4gICAgdGl0bGU6ICdCaXJ0aHJpZ2h0IENpdGl6ZW5zaGlwIEVuc2hyaW5lZCcsXG4gICAgcXVvdGU6ICdcIkFsbCBwZXJzb25zIGJvcm4gb3IgbmF0dXJhbGl6ZWQgaW4gdGhlIFVuaXRlZCBTdGF0ZXMuLi4gYXJlIGNpdGl6ZW5zIG9mIHRoZSBVbml0ZWQgU3RhdGVzLlwiJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1RoaXMgbGFuZG1hcmsgY2xhdXNlIGd1YXJhbnRlZWQgdGhhdCBmb3JtZXJseSBlbnNsYXZlZCBwZW9wbGUgYW5kIGV2ZXJ5b25lIGJvcm4gb24gVS5TLiBzb2lsIGhlbGQgZnVsbCwgdW5kZW5pYWJsZSBjaXRpemVuc2hpcC4nLFxuICAgIGlzRm9yZ2VyeTogZmFsc2UsXG4gICAgY29ycmVjdEFtZW5kbWVudDogJzE0dGgnLFxuICAgIGZ1bmRpbmdSZXdhcmQ6IDEwMCxcbiAgICByZXNvbHV0aW9uTm90ZTpcbiAgICAgICdBdXRoZW50aWNhdGVkISBUaGUgMTR0aCBBbWVuZG1lbnQgZXN0YWJsaXNoZWQgQmlydGhyaWdodCBDaXRpemVuc2hpcCBhcyBhIHBlcm1hbmVudCBjb25zdGl0dXRpb25hbCByaWdodC4nLFxuICAgIGdlbnRsZUhpbnQ6XG4gICAgICAnTm90aWNlIHRoZSBwaHJhc2UgXCJib3JuIG9yIG5hdHVyYWxpemVkLi4uIGFyZSBjaXRpemVucy5cIiBXaGljaCBBbWVuZG1lbnQgY3JlYXRlZCBCaXJ0aHJpZ2h0IENpdGl6ZW5zaGlwIGluIDE4Njg/JyxcbiAgICB0ZXJtSWRzOiBbJ2JpcnRocmlnaHRfY2l0aXplbnNoaXAnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyZF9mb3JnZXJ5XzE3NDInLFxuICAgIGVyYUluZGV4OiAwLFxuICAgIGRvY051bWJlcjogJ0RPQy0xNzQyLVhYJyxcbiAgICB5ZWFyOiAnTWF5IDQsIDE3NDInLFxuICAgIGNhdGVnb3J5OiAnU3VzcGVjdCBQYXJjaG1lbnQnLFxuICAgIHRpdGxlOiAnQ29sb25pYWwgQ2hhcnRlciBEZWNsYXJpbmcgMTR0aCBBbWVuZG1lbnQgQ29tcGxldGUnLFxuICAgIHF1b3RlOiAnXCJCeSByb3lhbCBkZWNyZWUgaW4gdGhlIHllYXIgMTc0MiwgdGhlIDE0dGggQW1lbmRtZW50IGlzIGhlcmVieSBzZWFsZWQgZm9yIGFsbCB0aGlydGVlbiBjb2xvbmllcy5cIicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdBIHdlYXRoZXJlZCBzaGVldCBjbGFpbWluZyB0aGUgMTR0aCBBbWVuZG1lbnQgd2FzIHBhc3NlZCBieSBjb2xvbmlhbCBnb3Zlcm5vcnMgbW9yZSB0aGFuIGEgY2VudHVyeSBiZWZvcmUgdGhlIENpdmlsIFdhci4nLFxuICAgIGlzRm9yZ2VyeTogdHJ1ZSxcbiAgICBjb3JyZWN0QW1lbmRtZW50OiBudWxsLFxuICAgIGZ1bmRpbmdSZXdhcmQ6IDEyMCxcbiAgICByZXNvbHV0aW9uTm90ZTpcbiAgICAgICdGb3JnZXJ5IGNhdWdodCEgVGhlIHllYXIgMTc0MiB3YXMgb3ZlciAxMjAgeWVhcnMgYmVmb3JlIFJlY29uc3RydWN0aW9uXHUyMDE0YW5kIGJlZm9yZSB0aGUgVS5TLiBDb25zdGl0dXRpb24gZXZlbiBleGlzdGVkLicsXG4gICAgZ2VudGxlSGludDpcbiAgICAgICdDaGVjayB0aGUgZGF0ZSBhdCB0aGUgdG9wIHJpZ2h0OiAxNzQyISBDb3VsZCBhIFUuUy4gUmVjb25zdHJ1Y3Rpb24gQW1lbmRtZW50IGJlIHJhdGlmaWVkIGluIDE3NDI/IFRyeSBcIkZsYWcgRm9yZ2VyeVwiLicsXG4gICAgdGVybUlkczogW10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmRfMTR0aF9lcXVhbF9wcm90ZWN0aW9uJyxcbiAgICBlcmFJbmRleDogMCxcbiAgICBkb2NOdW1iZXI6ICdET0MtMTg2OC0wNCcsXG4gICAgeWVhcjogJ0p1bHkgOSwgMTg2OCcsXG4gICAgY2F0ZWdvcnk6ICdDb25zdGl0dXRpb25hbCBDbGF1c2UnLFxuICAgIHRpdGxlOiAnRXF1YWwgUHJvdGVjdGlvbiBVbmRlciBTdGF0ZSBMYXdzJyxcbiAgICBxdW90ZTogJ1wiTm9yIHNoYWxsIGFueSBTdGF0ZS4uLiBkZW55IHRvIGFueSBwZXJzb24gd2l0aGluIGl0cyBqdXJpc2RpY3Rpb24gdGhlIGVxdWFsIHByb3RlY3Rpb24gb2YgdGhlIGxhd3MuXCInLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRGVzaWduZWQgdG8gc3RyaWtlIGRvd24gdW5mYWlyIEJsYWNrIENvZGVzLCB0aGlzIGNsYXVzZSByZXF1aXJlcyBldmVyeSBzdGF0ZSB0byBhcHBseSBpdHMgbGF3cyBmYWlybHkgdG8gYWxsIHJlc2lkZW50cy4nLFxuICAgIGlzRm9yZ2VyeTogZmFsc2UsXG4gICAgY29ycmVjdEFtZW5kbWVudDogJzE0dGgnLFxuICAgIGZ1bmRpbmdSZXdhcmQ6IDExMCxcbiAgICByZXNvbHV0aW9uTm90ZTpcbiAgICAgICdBdXRoZW50aWNhdGVkISBUaGUgMTR0aCBBbWVuZG1lbnRcdTIwMTlzIEVxdWFsIFByb3RlY3Rpb24gQ2xhdXNlIHJlbWFpbnMgb25lIG9mIHRoZSBtb3N0IGNpdGVkIGd1YXJhbnRlZXMgaW4gQW1lcmljYW4gbGF3LicsXG4gICAgZ2VudGxlSGludDpcbiAgICAgICdMb29rIGZvciB0aGUgd29yZHMgXCJlcXVhbCBwcm90ZWN0aW9uIG9mIHRoZSBsYXdzLlwiIFdoaWNoIEFtZW5kbWVudCBndWFyYW50ZWVzIEJpcnRocmlnaHQgQ2l0aXplbnNoaXAgJiBFcXVhbCBQcm90ZWN0aW9uPycsXG4gICAgdGVybUlkczogWydlcXVhbF9wcm90ZWN0aW9uJ10sXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gRVJBIDI6IDE4NjdcdTIwMTMxODc3ID09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2NhcmRfaGJjdV9mb3VuZGluZycsXG4gICAgZXJhSW5kZXg6IDEsXG4gICAgZG9jTnVtYmVyOiAnRE9DLTE4NjctMDUnLFxuICAgIHllYXI6ICcxODY2XHUyMDEzMTg2NycsXG4gICAgY2F0ZWdvcnk6ICdVbml2ZXJzaXR5IENoYXJ0ZXInLFxuICAgIHRpdGxlOiAnRm91bmRpbmcgb2YgSG93YXJkLCBGaXNrICYgTW9yZWhvdXNlJyxcbiAgICBxdW90ZTogJ1wiQSB1bml2ZXJzaXR5IG9wZW4gdG8gYWxsIHNjaG9sYXJzIHNlZWtpbmcgdHJhaW5pbmcgaW4gbGF3LCBtZWRpY2luZSwgYW5kIHRlYWNoaW5nLlwiJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0NsYWltaW5nIHRoZWlyIGVxdWFsIHJpZ2h0cyBhcyBjaXRpemVucywgY29tbXVuaXRpZXMgYW5kIGVkdWNhdG9ycyBlc3RhYmxpc2hlZCBIaXN0b3JpY2FsbHkgQmxhY2sgQ29sbGVnZXMgYW5kIFVuaXZlcnNpdGllcyAoSEJDVXMpIHRoYXQgc3RpbGwgdGhyaXZlIHRvZGF5LicsXG4gICAgaXNGb3JnZXJ5OiBmYWxzZSxcbiAgICBjb3JyZWN0QW1lbmRtZW50OiAnMTR0aCcsXG4gICAgZnVuZGluZ1Jld2FyZDogMTEwLFxuICAgIHJlc29sdXRpb25Ob3RlOlxuICAgICAgJ0F1dGhlbnRpY2F0ZWQhIEhCQ1VzIGV4cGFuZGVkIGVxdWFsIGVkdWNhdGlvbmFsIG9wcG9ydHVuaXR5IGFuZCBsYXRlciB0cmFpbmVkIHRoZSBsZWdhbCBtaW5kcyBiZWhpbmQgdGhlIENpdmlsIFJpZ2h0cyBNb3ZlbWVudC4nLFxuICAgIGdlbnRsZUhpbnQ6XG4gICAgICAnVGhpcyBjaGFydGVyIGZvY3VzZXMgb24gZXF1YWwgY2l0aXplbnNoaXAgYW5kIGVkdWNhdGlvbmFsIHJpZ2h0c1x1MjAxNG1hdGNoIGl0IHRvIHRoZSAxNHRoIEFtZW5kbWVudCAoRXF1YWwgUHJvdGVjdGlvbiAmIENpdGl6ZW5zaGlwKS4nLFxuICAgIHRlcm1JZHM6IFsnaGJjdSddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXJkXzE1dGhfdm90aW5nJyxcbiAgICBlcmFJbmRleDogMSxcbiAgICBkb2NOdW1iZXI6ICdET0MtMTg3MC0wNicsXG4gICAgeWVhcjogJ0ZlYiAzLCAxODcwJyxcbiAgICBjYXRlZ29yeTogJ0NvbnN0aXR1dGlvbmFsIERlY3JlZScsXG4gICAgdGl0bGU6ICdDb25zdGl0dXRpb25hbCBSaWdodCB0byBWb3RlIFByb3RlY3RlZCcsXG4gICAgcXVvdGU6ICdcIlRoZSByaWdodCBvZiBjaXRpemVucyBvZiB0aGUgVW5pdGVkIFN0YXRlcyB0byB2b3RlIHNoYWxsIG5vdCBiZSBkZW5pZWQuLi4gb24gYWNjb3VudCBvZiByYWNlLCBjb2xvciwgb3IgcHJldmlvdXMgY29uZGl0aW9uIG9mIHNlcnZpdHVkZS5cIicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdSYXRpZmllZCBpbiAxODcwLCB0aGlzIGFtZW5kbWVudCBhZmZpcm1lZCBzdWZmcmFnZSBmb3IgQmxhY2sgbWVuIG5hdGlvbndpZGUgYW5kIHByb3RlY3RlZCB0aGVpciB2b2ljZSBhdCB0aGUgYmFsbG90IGJveC4nLFxuICAgIGlzRm9yZ2VyeTogZmFsc2UsXG4gICAgY29ycmVjdEFtZW5kbWVudDogJzE1dGgnLFxuICAgIGZ1bmRpbmdSZXdhcmQ6IDExMCxcbiAgICByZXNvbHV0aW9uTm90ZTpcbiAgICAgICdBdXRoZW50aWNhdGVkISBUaGUgMTV0aCBBbWVuZG1lbnQgd3JvdGUgcmFjaWFsIHZvdGluZy1yaWdodHMgcHJvdGVjdGlvbnMgZGlyZWN0bHkgaW50byB0aGUgQ29uc3RpdHV0aW9uLicsXG4gICAgZ2VudGxlSGludDpcbiAgICAgICdOb3RpY2UgdGhlIGZvY3VzIG9uIFwidGhlIHJpZ2h0IG9mIGNpdGl6ZW5zLi4uIHRvIHZvdGUuXCIgV2hpY2ggQW1lbmRtZW50IHByb3RlY3RzIHZvdGluZyByaWdodHM/JyxcbiAgICB0ZXJtSWRzOiBbJ3N1ZmZyYWdlJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmRfY29uZ3Jlc3Nfc2VuYXRvcnMnLFxuICAgIGVyYUluZGV4OiAxLFxuICAgIGRvY051bWJlcjogJ0RPQy0xODcwLTA3JyxcbiAgICB5ZWFyOiAnMTg3MFx1MjAxMzE4NzUnLFxuICAgIGNhdGVnb3J5OiAnQ29uZ3Jlc3Npb25hbCBSb2xsJyxcbiAgICB0aXRsZTogJ0hpcmFtIFJldmVscyAmIEJsYW5jaGUgSy4gQnJ1Y2UgRW50ZXIgdGhlIFNlbmF0ZScsXG4gICAgcXVvdGU6ICdcIlZvdGVycyBhY3Jvc3MgTWlzc2lzc2lwcGkgYW5kIHRoZSBTb3V0aCBlbGVjdCB0aGUgZmlyc3QgQmxhY2sgQW1lcmljYW5zIHRvIHNlcnZlIGluIHRoZSBVLlMuIENvbmdyZXNzLlwiJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0JhY2tlZCBieSBuZXdseSBwcm90ZWN0ZWQgYmFsbG90IGFjY2VzcywgSGlyYW0gUmV2ZWxzICgxODcwKSwgQmxhbmNoZSBLLiBCcnVjZSAoMTg3NSksIGFuZCAxNCBCbGFjayBVLlMuIFJlcHJlc2VudGF0aXZlcyB0b29rIG9mZmljZSBkdXJpbmcgUmVjb25zdHJ1Y3Rpb24uJyxcbiAgICBpc0Zvcmdlcnk6IGZhbHNlLFxuICAgIGNvcnJlY3RBbWVuZG1lbnQ6ICcxNXRoJyxcbiAgICBmdW5kaW5nUmV3YXJkOiAxMjAsXG4gICAgcmVzb2x1dGlvbk5vdGU6XG4gICAgICAnQXV0aGVudGljYXRlZCEgQmFsbG90IGFjY2VzcyB1bmRlciB0aGUgMTV0aCBBbWVuZG1lbnQgZW5hYmxlZCBCbGFjayB2b3RlcnMgdG8gZWxlY3QgaGlzdG9yaWMgbGVhZGVycyB0byBDb25ncmVzcyBhbmQgc3RhdGUgbGVnaXNsYXR1cmVzLicsXG4gICAgZ2VudGxlSGludDpcbiAgICAgICdFbGVjdGVkIHJlcHJlc2VudGF0aXZlcyB3aW4gb2ZmaWNlIHRocm91Z2ggY2l0aXplbiB2b3RpbmchIE1hdGNoIHRoaXMgbWlsZXN0b25lIHRvIHRoZSBWb3RpbmcgUmlnaHRzIEFtZW5kbWVudC4nLFxuICAgIHRlcm1JZHM6IFsnc3VmZnJhZ2UnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyZF9mb3JnZXJ5X3NjaG9vbHNfYmFubmVkJyxcbiAgICBlcmFJbmRleDogMSxcbiAgICBkb2NOdW1iZXI6ICdET0MtMTg3MS1YWCcsXG4gICAgeWVhcjogJ09jdCAxMiwgMTg3MScsXG4gICAgY2F0ZWdvcnk6ICdTdXNwZWN0IFBhbXBobGV0JyxcbiAgICB0aXRsZTogJ0NsYWltOiAxNXRoIEFtZW5kbWVudCBDbG9zZWQgQWxsIFB1YmxpYyBTY2hvb2xzJyxcbiAgICBxdW90ZTogJ1wiVW5kZXIgdGhlIDE1dGggQW1lbmRtZW50LCBSZWNvbnN0cnVjdGlvbiBsZWdpc2xhdHVyZXMgdm90ZWQgdG8gYWJvbGlzaCBwdWJsaWMgc2Nob29scyBhY3Jvc3MgdGhlIFNvdXRoLlwiJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0FuIHVuc2lnbmVkIGxlYWZsZXQgY2xhaW1pbmcgdGhhdCBSZWNvbnN0cnVjdGlvbiBsYXdtYWtlcnMgc2h1dCBkb3duIHB1YmxpYyBlZHVjYXRpb24gaW4gMTg3MS4nLFxuICAgIGlzRm9yZ2VyeTogdHJ1ZSxcbiAgICBjb3JyZWN0QW1lbmRtZW50OiBudWxsLFxuICAgIGZ1bmRpbmdSZXdhcmQ6IDEzMCxcbiAgICByZXNvbHV0aW9uTm90ZTpcbiAgICAgICdGb3JnZXJ5IGNhdWdodCEgVGhlIGV4YWN0IG9wcG9zaXRlIGhhcHBlbmVkOiBSZWNvbnN0cnVjdGlvbiBsZWdpc2xhdHVyZXMgYWN0dWFsbHkgY3JlYXRlZCB0aGUgU291dGhcdTIwMTlzIGZpcnN0IHN0YXRld2lkZSBwdWJsaWMgc2Nob29sIHN5c3RlbXMuJyxcbiAgICBnZW50bGVIaW50OlxuICAgICAgJ1dhaXRcdTIwMTRkaWQgUmVjb25zdHJ1Y3Rpb24gbGF3bWFrZXJzIGFib2xpc2ggcHVibGljIHNjaG9vbHM/IE5vISBUaGV5IGJ1aWx0IHRoZSBTb3V0aFx1MjAxOXMgZmlyc3QgcHVibGljIHNjaG9vbCBzeXN0ZW1zLiBUcnkgXCJGbGFnIEZvcmdlcnlcIi4nLFxuICAgIHRlcm1JZHM6IFtdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXJkX2NpdmlsX3JpZ2h0c18xODc1JyxcbiAgICBlcmFJbmRleDogMSxcbiAgICBkb2NOdW1iZXI6ICdET0MtMTg3NS0wOCcsXG4gICAgeWVhcjogJ01hciAxLCAxODc1JyxcbiAgICBjYXRlZ29yeTogJ0ZlZGVyYWwgU3RhdHV0ZScsXG4gICAgdGl0bGU6ICdDaXZpbCBSaWdodHMgQWN0IG9mIDE4NzUnLFxuICAgIHF1b3RlOiAnXCJBbGwgcGVyc29ucyB3aXRoaW4gdGhlIGp1cmlzZGljdGlvbiBvZiB0aGUgVW5pdGVkIFN0YXRlcyBzaGFsbCBiZSBlbnRpdGxlZCB0byBmdWxsIGFuZCBlcXVhbCBlbmpveW1lbnQgb2YgcHVibGljIGFjY29tbW9kYXRpb25zLlwiJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0NvbmdyZXNzIHVzZWQgaXRzIDE0dGggQW1lbmRtZW50IGF1dGhvcml0eSB0byBwYXNzIGFuIGVhcmx5IGZlZGVyYWwgbGF3IHByb3RlY3RpbmcgZXF1YWwgYWNjZXNzIHRvIGlubnMsIHRyYW5zaXQsIHRoZWF0ZXJzLCBhbmQganVyeSBzZXJ2aWNlLicsXG4gICAgaXNGb3JnZXJ5OiBmYWxzZSxcbiAgICBjb3JyZWN0QW1lbmRtZW50OiAnMTR0aCcsXG4gICAgZnVuZGluZ1Jld2FyZDogMTIwLFxuICAgIHJlc29sdXRpb25Ob3RlOlxuICAgICAgJ0F1dGhlbnRpY2F0ZWQhIFRob3VnaCB3ZWFrZW5lZCBieSBjb3VydHMgaW4gMTg4MywgdGhpcyBsYXcgbGFpZCB0aGUgYmx1ZXByaW50IGZvciB0aGUgQ2l2aWwgUmlnaHRzIEFjdCBvZiAxOTY0LicsXG4gICAgZ2VudGxlSGludDpcbiAgICAgICdUaGlzIHN0YXR1dGUgZW5mb3JjZWQgXCJlcXVhbCBlbmpveW1lbnRcIiBhbmQgZmFpciB0cmVhdG1lbnQgaW4gcHVibGljIGxpZmVcdTIwMTRyb290ZWQgaW4gd2hpY2ggQW1lbmRtZW50XHUyMDE5cyBFcXVhbCBQcm90ZWN0aW9uIENsYXVzZT8nLFxuICAgIHRlcm1JZHM6IFsnZXF1YWxfcHJvdGVjdGlvbiddLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09IEVSQSAzOiAxODc3XHUyMDEzMTk2NSA9PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdjYXJkX2ppbV9jcm93X3BvbGxfdGF4JyxcbiAgICBlcmFJbmRleDogMixcbiAgICBkb2NOdW1iZXI6ICdET0MtMTg5MC0wOScsXG4gICAgeWVhcjogJzE4OTBzJyxcbiAgICBjYXRlZ29yeTogJ0hpc3RvcmljYWwgQ2FzZSBGaWxlJyxcbiAgICB0aXRsZTogJ0ppbSBDcm93IFBvbGwgVGF4ZXMgJiBMaXRlcmFjeSBUZXN0cyBDaGFsbGVuZ2UgQmFsbG90cycsXG4gICAgcXVvdGU6ICdcIk5ldyBzdGF0ZSBmZWVzIGFuZCB1bmZhaXIgdGVzdHMgd2VyZSBkZXNpZ25lZCB0byBibG9jayBCbGFjayBjaXRpemVucyBmcm9tIGNhc3Rpbmcgdm90ZXMuXCInLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQWZ0ZXIgZmVkZXJhbCBSZWNvbnN0cnVjdGlvbiBlbmRlZCBpbiAxODc3LCBKaW0gQ3JvdyBsYXdzIGF0dGVtcHRlZCB0byB1bmRlcm1pbmUgdGhlIDE1dGggQW1lbmRtZW50IGJ5IHBsYWNpbmcgdW5mYWlyIGh1cmRsZXMgaW4gZnJvbnQgb2YgQmxhY2sgdm90ZXJzLicsXG4gICAgaXNGb3JnZXJ5OiBmYWxzZSxcbiAgICBjb3JyZWN0QW1lbmRtZW50OiAnMTV0aCcsXG4gICAgZnVuZGluZ1Jld2FyZDogMTIwLFxuICAgIHJlc29sdXRpb25Ob3RlOlxuICAgICAgJ0F1dGhlbnRpY2F0ZWQhIEZpbGluZyB0aGlzIHVuZGVyIHRoZSAxNXRoIEFtZW5kbWVudCBzaG93cyBob3cgSmltIENyb3cgbGF3cyBkaXJlY3RseSB0YXJnZXRlZCBjb25zdGl0dXRpb25hbCB2b3RpbmcgcmlnaHRzLicsXG4gICAgZ2VudGxlSGludDpcbiAgICAgICdQb2xsIHRheGVzIGFuZCB1bmZhaXIgdGVzdHMgd2VyZSBhaW1lZCBhdCBibG9ja2luZyBjaXRpemVucyBmcm9tIHZvdGluZy4gV2hpY2ggQW1lbmRtZW50IHByb3RlY3RzIHZvdGluZyByaWdodHM/JyxcbiAgICB0ZXJtSWRzOiBbJ2ppbV9jcm93J10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmRfaG93YXJkX2xhd19zdHJhdGVneScsXG4gICAgZXJhSW5kZXg6IDIsXG4gICAgZG9jTnVtYmVyOiAnRE9DLTE5NTAtMTAnLFxuICAgIHllYXI6ICcxOTMwc1x1MjAxMzE5NTQnLFxuICAgIGNhdGVnb3J5OiAnTGVnYWwgQnJpZWYnLFxuICAgIHRpdGxlOiAnSEJDVS1UcmFpbmVkIEF0dG9ybmV5cyBDaGFsbGVuZ2UgU2Nob29sIFNlZ3JlZ2F0aW9uJyxcbiAgICBxdW90ZTogJ1wiU2VwYXJhdGUgc2Nob29scyBhcmUgbmV2ZXIgdHJ1bHkgZXF1YWwgdW5kZXIgdGhlIENvbnN0aXR1dGlvbi5cIicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdDaGFybGVzIEhhbWlsdG9uIEhvdXN0b24sIFRodXJnb29kIE1hcnNoYWxsLCBhbmQgSG93YXJkIFVuaXZlcnNpdHkgTGF3IFNjaG9vbCB0ZWFtcyBidWlsdCBjb3VydHJvb20gY2FzZXMgdXNpbmcgdGhlIDE0dGggQW1lbmRtZW50IHRvIGRpc21hbnRsZSBKaW0gQ3Jvdy4nLFxuICAgIGlzRm9yZ2VyeTogZmFsc2UsXG4gICAgY29ycmVjdEFtZW5kbWVudDogJzE0dGgnLFxuICAgIGZ1bmRpbmdSZXdhcmQ6IDEzMCxcbiAgICByZXNvbHV0aW9uTm90ZTpcbiAgICAgICdBdXRoZW50aWNhdGVkISBIb3dhcmQgVW5pdmVyc2l0eVx1MjAxNGFuIEhCQ1UgZm91bmRlZCBkdXJpbmcgUmVjb25zdHJ1Y3Rpb25cdTIwMTR0cmFpbmVkIHRoZSBsZWdhbCBwaW9uZWVycyB3aG8gZW5mb3JjZWQgdGhlIDE0dGggQW1lbmRtZW50LicsXG4gICAgZ2VudGxlSGludDpcbiAgICAgICdUaGVzZSBhdHRvcm5leXMgYXJndWVkIHRoYXQgc2VncmVnYXRlZCBzY2hvb2xzIHZpb2xhdGVkIFwiZXF1YWxcIiB0cmVhdG1lbnQgdW5kZXIgdGhlIGxhd1x1MjAxNHdoaWNoIEFtZW5kbWVudCBjb250YWlucyB0aGUgRXF1YWwgUHJvdGVjdGlvbiBDbGF1c2U/JyxcbiAgICB0ZXJtSWRzOiBbJ2hiY3UnLCAnZXF1YWxfcHJvdGVjdGlvbiddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXJkX2Jyb3duX3ZfYm9hcmQnLFxuICAgIGVyYUluZGV4OiAyLFxuICAgIGRvY051bWJlcjogJ0RPQy0xOTU0LTExJyxcbiAgICB5ZWFyOiAnTWF5IDE3LCAxOTU0JyxcbiAgICBjYXRlZ29yeTogJ1N1cHJlbWUgQ291cnQgUnVsaW5nJyxcbiAgICB0aXRsZTogJ0Jyb3duIHYuIEJvYXJkIG9mIEVkdWNhdGlvbiBTdHJpa2VzIERvd24gU2VncmVnYXRpb24nLFxuICAgIHF1b3RlOiAnXCJTZXBhcmF0ZSBlZHVjYXRpb25hbCBmYWNpbGl0aWVzIGFyZSBpbmhlcmVudGx5IHVuZXF1YWwuLi4gcGxhaW50aWZmcyBhcmUgZGVwcml2ZWQgb2YgdGhlIGVxdWFsIHByb3RlY3Rpb24gb2YgdGhlIGxhd3MuXCInLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSW4gYSB1bmFuaW1vdXMgOVx1MjAxMzAgZGVjaXNpb24sIHRoZSBVLlMuIFN1cHJlbWUgQ291cnQgcnVsZWQgdGhhdCByYWNpYWwgc2VncmVnYXRpb24gaW4gcHVibGljIHNjaG9vbHMgdmlvbGF0ZXMgdGhlIDE0dGggQW1lbmRtZW50LicsXG4gICAgaXNGb3JnZXJ5OiBmYWxzZSxcbiAgICBjb3JyZWN0QW1lbmRtZW50OiAnMTR0aCcsXG4gICAgZnVuZGluZ1Jld2FyZDogMTQwLFxuICAgIHJlc29sdXRpb25Ob3RlOlxuICAgICAgJ0F1dGhlbnRpY2F0ZWQhIEVpZ2h0eS1zaXggeWVhcnMgYWZ0ZXIgMTg2OCwgdGhlIDE0dGggQW1lbmRtZW50XHUyMDE5cyBFcXVhbCBQcm90ZWN0aW9uIENsYXVzZSBvdmVydHVybmVkIFwic2VwYXJhdGUgYnV0IGVxdWFsXCIgaW4gcHVibGljIHNjaG9vbHMuJyxcbiAgICBnZW50bGVIaW50OlxuICAgICAgJ0xvb2sgYXQgdGhlIGV4YWN0IHBocmFzZSBmcm9tIHRoZSBydWxpbmc6IFwiZGVwcml2ZWQgb2YgdGhlIGVxdWFsIHByb3RlY3Rpb24gb2YgdGhlIGxhd3MuXCIgV2hpY2ggQW1lbmRtZW50IGlzIHRoYXQ/JyxcbiAgICB0ZXJtSWRzOiBbJ2VxdWFsX3Byb3RlY3Rpb24nXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyZF9mb3JnZXJ5XzEzdGhfcmVwZWFsZWQnLFxuICAgIGVyYUluZGV4OiAyLFxuICAgIGRvY051bWJlcjogJ0RPQy0xOTIwLVhYJyxcbiAgICB5ZWFyOiAnQXVnIDIsIDE5MjAnLFxuICAgIGNhdGVnb3J5OiAnU3VzcGVjdCBNZW1vJyxcbiAgICB0aXRsZTogJ0NsYWltOiAxM3RoIEFtZW5kbWVudCBSZXBlYWxlZCBieSBTdGF0ZSBWb3RlJyxcbiAgICBxdW90ZTogJ1wiTm90aWNlOiBBIHNpbmdsZSBzdGF0ZSBsZWdpc2xhdHVyZSBoYXMgdm90ZWQgdG8gY2FuY2VsIHRoZSAxM3RoIEFtZW5kbWVudCBuYXRpb253aWRlLlwiJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgZHViaW91cyBtZW1vIGNsYWltaW5nIHRoYXQgb25lIHN0YXRlIGNhbmNlbGVkIHRoZSAxM3RoIEFtZW5kbWVudCBpbiAxOTIwLicsXG4gICAgaXNGb3JnZXJ5OiB0cnVlLFxuICAgIGNvcnJlY3RBbWVuZG1lbnQ6IG51bGwsXG4gICAgZnVuZGluZ1Jld2FyZDogMTQwLFxuICAgIHJlc29sdXRpb25Ob3RlOlxuICAgICAgJ0ZvcmdlcnkgY2F1Z2h0ISBBIHNpbmdsZSBzdGF0ZSBjYW5ub3QgcmVwZWFsIGEgVS5TLiBDb25zdGl0dXRpb25hbCBBbWVuZG1lbnRcdTIwMTRhbmQgdGhlIDEzdGggQW1lbmRtZW50IGhhcyBuZXZlciBiZWVuIHJlcGVhbGVkLicsXG4gICAgZ2VudGxlSGludDpcbiAgICAgICdDYW4gYSBzaW5nbGUgc3RhdGUgY2FuY2VsIGEgVS5TLiBDb25zdGl0dXRpb25hbCBBbWVuZG1lbnQ/IEFuZCB3YXMgdGhlIDEzdGggQW1lbmRtZW50IGV2ZXIgcmVwZWFsZWQ/IEZsYWcgdGhpcyBGb3JnZXJ5IScsXG4gICAgdGVybUlkczogWydyYXRpZmljYXRpb24nXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyZF92b3RpbmdfcmlnaHRzXzE5NjUnLFxuICAgIGVyYUluZGV4OiAyLFxuICAgIGRvY051bWJlcjogJ0RPQy0xOTY1LTEyJyxcbiAgICB5ZWFyOiAnQXVnIDYsIDE5NjUnLFxuICAgIGNhdGVnb3J5OiAnRmVkZXJhbCBNaWxlc3RvbmUnLFxuICAgIHRpdGxlOiAnVm90aW5nIFJpZ2h0cyBBY3QgRW5mb3JjZXMgdGhlIDE1dGggQW1lbmRtZW50JyxcbiAgICBxdW90ZTogJ1wiQW4gQWN0IHRvIGVuZm9yY2UgdGhlIGZpZnRlZW50aCBhbWVuZG1lbnQgdG8gdGhlIENvbnN0aXR1dGlvbiBvZiB0aGUgVW5pdGVkIFN0YXRlcy5cIicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdGb2xsb3dpbmcgbWFyY2hlcyBpbiBTZWxtYSBhbmQgZGVjYWRlcyBvZiBvcmdhbml6aW5nLCBDb25ncmVzcyBiYW5uZWQgZGlzY3JpbWluYXRvcnkgbGl0ZXJhY3kgdGVzdHMgYW5kIHJlc3RvcmVkIGZlZGVyYWwgZW5mb3JjZW1lbnQgb2YgMTV0aCBBbWVuZG1lbnQgYmFsbG90IHByb3RlY3Rpb25zLicsXG4gICAgaXNGb3JnZXJ5OiBmYWxzZSxcbiAgICBjb3JyZWN0QW1lbmRtZW50OiAnMTV0aCcsXG4gICAgZnVuZGluZ1Jld2FyZDogMTUwLFxuICAgIHJlc29sdXRpb25Ob3RlOlxuICAgICAgJ0F1dGhlbnRpY2F0ZWQhIFRoZSBWb3RpbmcgUmlnaHRzIEFjdCBvZiAxOTY1IGZ1bGZpbGxlZCB0aGUgcHJvbWlzZSB3cml0dGVuIGludG8gdGhlIDE1dGggQW1lbmRtZW50IG5lYXJseSBhIGNlbnR1cnkgZWFybGllci4nLFxuICAgIGdlbnRsZUhpbnQ6XG4gICAgICAnUmVhZCB0aGUgb3BlbmluZyBsaW5lIG9mIHRoZSBsYXcgaXRzZWxmOiBpdCB3YXMgcGFzc2VkIHRvIGVuZm9yY2UgdGhlIHZvdGluZyBwcm90ZWN0aW9ucyBvZiB3aGljaCBBbWVuZG1lbnQ/JyxcbiAgICB0ZXJtSWRzOiBbJ3N1ZmZyYWdlJywgJ2ppbV9jcm93J10sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU0NIT09MX1BST0pFQ1RTOiBTY2hvb2xQcm9qZWN0W10gPSBbXG4gIHtcbiAgICBpZDogJ3NjaG9vbF9mcmVlZG1lbnNfY2FiaW4nLFxuICAgIG5hbWU6IFwiRnJlZWRtZW4ncyBDb21tdW5pdHkgU2Nob29saG91c2VcIixcbiAgICBsb2NhdGlvblllYXI6ICdSdXJhbCBTb3V0aCBcdTIwMjIgMTg2NScsXG4gICAgY29zdDogMTUwLFxuICAgIHNob3J0RGVzYzogJ1N1cHBseSBwcmltZXJzLCBjaGFsa2JvYXJkcywgYW5kIGRlc2tzIGZvciBuZXdseSBidWlsdCBjb21tdW5pdHkgY2xhc3Nyb29tcy4nLFxuICAgIG1pbGVzdG9uZVRpdGxlOiAnVGhvdXNhbmRzIG9mIENsYXNzcm9vbXMgUmlzZScsXG4gICAgbWlsZXN0b25lU3Rvcnk6XG4gICAgICAnQnkgMTg3MCwgb3ZlciAyMDAsMDAwIHN0dWRlbnRzIG9mIGFsbCBhZ2VzIHdlcmUgbGVhcm5pbmcgdG8gcmVhZCBhbmQgd3JpdGUgaW4gRnJlZWRtZW5cdTIwMTlzIHNjaG9vbHNcdTIwMTRtYW55IGZ1bmRlZCBkaXJlY3RseSBieSBCbGFjayBmYW1pbGllcyB3aG8gc2F2ZWQgZGltZXMgYW5kIGRvbGxhcnMgZnJvbSB0aGVpciB2ZXJ5IGZpcnN0IHdhZ2VzLicsXG4gICAgdGVybUlkOiAnZnJlZWRtZW5zX2J1cmVhdScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjaG9vbF9maXNrJyxcbiAgICBuYW1lOiAnRmlzayBVbml2ZXJzaXR5JyxcbiAgICBsb2NhdGlvblllYXI6ICdOYXNodmlsbGUsIFROIFx1MjAyMiAxODY2JyxcbiAgICBjb3N0OiAyMDAsXG4gICAgc2hvcnREZXNjOiAnU3VwcG9ydCBjbGFzc3Jvb21zIGFuZCB0aGUgc3R1ZGVudCBjaG9pciB0aGF0IHRvdXJlZCB0byBidWlsZCBKdWJpbGVlIEhhbGwuJyxcbiAgICBtaWxlc3RvbmVUaXRsZTogJ0Zpc2sgVW5pdmVyc2l0eSAmIFRoZSBKdWJpbGVlIFNpbmdlcnMnLFxuICAgIG1pbGVzdG9uZVN0b3J5OlxuICAgICAgJ09wZW5lZCBpbiBmb3JtZXIgVW5pb24gaG9zcGl0YWwgYmFycmFja3MsIEZpc2sgZmFjZWQgY2xvc3VyZSB1bnRpbCBpdHMgc3R1ZGVudCBjaG9pclx1MjAxNHRoZSBGaXNrIEp1YmlsZWUgU2luZ2Vyc1x1MjAxNHRvdXJlZCB0aGUgVS5TLiBhbmQgRXVyb3BlLCByYWlzaW5nIGZ1bmRzIHRvIGJ1aWxkIGhpc3RvcmljIEp1YmlsZWUgSGFsbCBhbmQgaW50cm9kdWNpbmcgc3Bpcml0dWFscyB0byB0aGUgd29ybGQuJyxcbiAgICB0ZXJtSWQ6ICdoYmN1JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Nob29sX2hvd2FyZCcsXG4gICAgbmFtZTogJ0hvd2FyZCBVbml2ZXJzaXR5ICYgTGF3IFNjaG9vbCcsXG4gICAgbG9jYXRpb25ZZWFyOiAnV2FzaGluZ3RvbiwgRC5DLiBcdTIwMjIgMTg2NycsXG4gICAgY29zdDogMjUwLFxuICAgIHNob3J0RGVzYzogJ0Z1bmQgdGhlIG5hdGlvblx1MjAxOXMgZmlyc3QgcHJlZG9taW5hbnRseSBCbGFjayBsYXcgZGVwYXJ0bWVudCBhbmQgbWVkaWNhbCBjb2xsZWdlLicsXG4gICAgbWlsZXN0b25lVGl0bGU6ICdUcmFpbmluZyBDb25zdGl0dXRpb25hbCBDaGFtcGlvbnMnLFxuICAgIG1pbGVzdG9uZVN0b3J5OlxuICAgICAgJ0NoYXJ0ZXJlZCBieSBDb25ncmVzcyBpbiAxODY3LCBIb3dhcmQgVW5pdmVyc2l0eSBlc3RhYmxpc2hlZCBhIHBpb25lZXJpbmcgTGF3IFNjaG9vbCBpbiAxODY5LiBEZWNhZGVzIGxhdGVyLCBpdHMgZGVhbiBDaGFybGVzIEhhbWlsdG9uIEhvdXN0b24gYW5kIGdyYWR1YXRlIFRodXJnb29kIE1hcnNoYWxsIHVzZWQgdGhlIDE0dGggQW1lbmRtZW50IHRvIHdpbiBCcm93biB2LiBCb2FyZCBvZiBFZHVjYXRpb24uJyxcbiAgICB0ZXJtSWQ6ICdlcXVhbF9wcm90ZWN0aW9uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Nob29sX21vcmVob3VzZScsXG4gICAgbmFtZTogJ01vcmVob3VzZSBDb2xsZWdlJyxcbiAgICBsb2NhdGlvblllYXI6ICdBdWd1c3RhIC8gQXRsYW50YSwgR0EgXHUyMDIyIDE4NjcnLFxuICAgIGNvc3Q6IDI1MCxcbiAgICBzaG9ydERlc2M6ICdFeHBhbmQgbGliZXJhbCBhcnRzIHNlbWluYXJzIGFuZCBjaXZpYyBsZWFkZXJzaGlwIGZlbGxvd3NoaXBzLicsXG4gICAgbWlsZXN0b25lVGl0bGU6ICdDaXZpYyBMZWFkZXJzICYgRWR1Y2F0b3JzJyxcbiAgICBtaWxlc3RvbmVTdG9yeTpcbiAgICAgICdGb3VuZGVkIGluIHRoZSBiYXNlbWVudCBvZiBTcHJpbmdmaWVsZCBCYXB0aXN0IENodXJjaCBpbiAxODY3IHRvIGVkdWNhdGUgdGVhY2hlcnMgYW5kIG1pbmlzdGVycywgTW9yZWhvdXNlIG1vdmVkIHRvIEF0bGFudGEgYW5kIGVkdWNhdGVkIGdlbmVyYXRpb25zIG9mIGNpdmljIGxlYWRlcnMsIGluY2x1ZGluZyBEci4gTWFydGluIEx1dGhlciBLaW5nIEpyLicsXG4gICAgdGVybUlkOiAnaGJjdScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjaG9vbF90ZWFjaGVyc19pbnN0aXR1dGUnLFxuICAgIG5hbWU6ICdIYW1wdG9uICYgVHVza2VnZWUgVGVhY2hlciBJbnN0aXR1dGVzJyxcbiAgICBsb2NhdGlvblllYXI6ICdWQSAmIEFMIFx1MjAyMiAxODY4XHUyMDEzMTg4MScsXG4gICAgY29zdDogMzAwLFxuICAgIHNob3J0RGVzYzogJ1RyYWluIHB1YmxpYyBzY2hvb2wgdGVhY2hlcnMgYW5kIGFncmljdWx0dXJhbCBzY2llbnRpc3RzIGZvciBydXJhbCBjb3VudGllcy4nLFxuICAgIG1pbGVzdG9uZVRpdGxlOiAnQSBHZW5lcmF0aW9uIG9mIFRlYWNoZXJzJyxcbiAgICBtaWxlc3RvbmVTdG9yeTpcbiAgICAgICdUZWFjaGVyLXRyYWluaW5nIGluc3RpdHV0ZXMgcHJlcGFyZWQgdGhvdXNhbmRzIG9mIGVkdWNhdG9ycyB3aG8gZmFubmVkIG91dCBhY3Jvc3MgcnVyYWwgU291dGhlcm4gY291bnRpZXMsIGhlbHBpbmcgcmFpc2UgQmxhY2sgbGl0ZXJhY3kgcmF0ZXMgZnJvbSB1bmRlciAyMCUgaW4gMTg3MCB0byBvdmVyIDU1JSBieSAxOTAwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjaG9vbF9jaXZpY19sYXdfYXJjaGl2ZScsXG4gICAgbmFtZTogJ0NvbnN0aXR1dGlvbmFsIExlZ2FjeSBMaWJyYXJ5JyxcbiAgICBsb2NhdGlvblllYXI6ICdOYXRpb25hbCBBcmNoaXZlIFx1MjAyMiAxOTU0XHUyMDEzMTk2NScsXG4gICAgY29zdDogMzUwLFxuICAgIHNob3J0RGVzYzogJ1ByZXNlcnZlIFJlY29uc3RydWN0aW9uIGJyaWVmcyB0aGF0IGluc3BpcmVkIDIwdGgtY2VudHVyeSBDaXZpbCBSaWdodHMgdmljdG9yaWVzLicsXG4gICAgbWlsZXN0b25lVGl0bGU6ICdGcm9tIDE4NjUgdG8gdGhlIE1vZGVybiBDb3VydHJvb20nLFxuICAgIG1pbGVzdG9uZVN0b3J5OlxuICAgICAgJ0V2ZXJ5IHRpbWUgY2l0aXplbnMgY2l0ZSBCaXJ0aHJpZ2h0IENpdGl6ZW5zaGlwLCBFcXVhbCBQcm90ZWN0aW9uLCBvciB0aGUgcmlnaHQgdG8gdm90ZSBmcmVlIGZyb20gZGlzY3JpbWluYXRpb24sIHRoZXkgc3RhbmQgb24gdGhlIGNvbnN0aXR1dGlvbmFsIGZvdW5kYXRpb24gZm9yZ2VkIGR1cmluZyBSZWNvbnN0cnVjdGlvbi4nLFxuICAgIHRlcm1JZDogJ2ppbV9jcm93JyxcbiAgfSxcbl07XG4iLCAiaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIFNob2NrUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgRGVza0NhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBkZXNrSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGRlc2tMb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgbW90ZXM6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEJ1cnN0UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdzOiBTaG9ja1JpbmdbXSA9IFtdO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJzJEIGNhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5kZXNrSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5kZXNrSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuZGVza0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmRlc2tJbWcuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy93YWxudXRfZGVzay5wbmcnO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5yZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHRoaXMuc2VlZE1vdGVzKCk7XG4gIH1cblxuICBwcml2YXRlIHNlZWRNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNDsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy53aWR0aCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIHRoaXMuaGVpZ2h0LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjM1KSAqIDEwLFxuICAgICAgICB2eTogLTQgLSBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGFscGhhOiAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMzIsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQnVyc3Qoa2luZDogJ2VtZXJhbGQnIHwgJ2NyaW1zb24nIHwgJ2dvbGQnLCB4Tm9ybSA9IDAuMzYsIHlOb3JtID0gMC41Nik6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIHhOb3JtO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiB5Tm9ybTtcblxuICAgIGNvbnN0IHBhbGV0dGUgPVxuICAgICAga2luZCA9PT0gJ2VtZXJhbGQnXG4gICAgICAgID8gWycjNDJiODg2JywgJyNlYmNmODMnLCAnIzI0OGE2MicsICcjZjdlOWM0J11cbiAgICAgICAgOiBraW5kID09PSAnY3JpbXNvbidcbiAgICAgICAgICA/IFsnI2Q5NGI0YicsICcjZWJjZjgzJywgJyM5ZTI2MjYnXVxuICAgICAgICAgIDogWycjZjVkNzdmJywgJyNjOWExNGEnLCAnIzQyYjg4NicsICcjZmZmNGQyJ107XG5cbiAgICB0aGlzLnJpbmdzLnB1c2goe1xuICAgICAgeDogY3gsXG4gICAgICB5OiBjeSxcbiAgICAgIHJhZGl1czogMTQsXG4gICAgICBtYXhSYWRpdXM6IGtpbmQgPT09ICdnb2xkJyA/IDE0MCA6IDEwNSxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAwLjU1LFxuICAgICAgY29sb3I6IHBhbGV0dGVbMF0sXG4gICAgfSk7XG5cbiAgICBjb25zdCBjb3VudCA9IGtpbmQgPT09ICdnb2xkJyA/IDI4IDogMjA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgY29uc3Qgc3BlZWQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxNzA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogY3gsXG4gICAgICAgIHk6IGN5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIChraW5kID09PSAnZ29sZCcgPyA1MCA6IDIwKSxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgY29sb3I6IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkO1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSAobS52eCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNiArIG0ucGhhc2UpICogNSkgKiBjbGFtcGVkO1xuICAgICAgbS55ICs9IG0udnkgKiBjbGFtcGVkO1xuICAgICAgaWYgKG0ueSA8IC0xMCkge1xuICAgICAgICBtLnkgPSB0aGlzLmhlaWdodCArIDEwO1xuICAgICAgICBtLnggPSBNYXRoLnJhbmRvbSgpICogdGhpcy53aWR0aDtcbiAgICAgIH1cbiAgICAgIGlmIChtLnggPCAtMTApIG0ueCA9IHRoaXMud2lkdGggKyAxMDtcbiAgICAgIGlmIChtLnggPiB0aGlzLndpZHRoICsgMTApIG0ueCA9IC0xMDtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBjbGFtcGVkO1xuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkO1xuICAgICAgcC55ICs9IHAudnkgKiBjbGFtcGVkO1xuICAgICAgcC52eSArPSAxMjAgKiBjbGFtcGVkO1xuICAgICAgcC52eCAqPSAwLjk3O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpbmdzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaW5nc1tpXTtcbiAgICAgIHIubGlmZSArPSBjbGFtcGVkO1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHIubGlmZSAvIHIubWF4TGlmZSk7XG4gICAgICByLnJhZGl1cyA9IDE0ICsgKHIubWF4UmFkaXVzIC0gMTQpICogKDEgLSAoMSAtIHQpICogKDEgLSB0KSk7XG4gICAgICBpZiAoci5saWZlID49IHIubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBpZiAodGhpcy5kZXNrTG9hZGVkICYmIHRoaXMuZGVza0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpdyA9IHRoaXMuZGVza0ltZy5uYXR1cmFsV2lkdGg7XG4gICAgICBjb25zdCBpaCA9IHRoaXMuZGVza0ltZy5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gaXcsIGggLyBpaCk7XG4gICAgICBjb25zdCBkdyA9IGl3ICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IGloICogc2NhbGU7XG4gICAgICBjb25zdCBkeCA9ICh3IC0gZHcpICogMC41O1xuICAgICAgY29uc3QgZHkgPSAoaCAtIGRoKSAqIDAuNTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5kZXNrSW1nLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgdywgaCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzM2MjExMycpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCAnIzI0MTUwYycpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMxNzBkMDcnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIFdhcm0gYXJjaGl2YWwgYmFua2VyJ3MgbGFtcCBnbG93IGZyb20gdXBwZXItbGVmdFxuICAgIGNvbnN0IHB1bHNlID0gMC4wNCAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuOSk7XG4gICAgY29uc3QgbGFtcCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC4yMiwgaCAqIDAuMTQsIDEwLCB3ICogMC4yOCwgaCAqIDAuMjQsIE1hdGgubWF4KHcsIGgpICogMC43OCk7XG4gICAgbGFtcC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyMjQsIDE1MiwgJHswLjE4ICsgcHVsc2V9KWApO1xuICAgIGxhbXAuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDIwLCA0OCwgMzQsIDAuMDYpJyk7XG4gICAgbGFtcC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoOCwgNSwgMywgMC40MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGFtcDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBEcmlmdGluZyBnb2xkZW4gZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjQgKyBtLnBoYXNlKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobS54LCBtLnksIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI0NCwgMjE3LCAxNTAsICR7bS5hbHBoYSAqIHR3aW5rbGV9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFNob2Nrd2F2ZSByaW5ncyBmcm9tIHN0YW1wc1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpbmdzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSByLmxpZmUgLyByLm1heExpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoci54LCByLnksIHIucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGEgKiAwLjc1O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3BhcmtsZSBidXJzdCBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqICgwLjQgKyAwLjYgKiBhbHBoYSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgZGVsZXRlU3RhdGUsXG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEFyY2hpdmVBdWRpbyB9IGZyb20gJy4vYXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7XG4gIEFNRU5ETUVOVF9GT0xERVJTLFxuICBFUkFTLFxuICBFVklERU5DRV9DQVJEUyxcbiAgR0xPU1NBUllfVEVSTVMsXG4gIFNDSE9PTF9QUk9KRUNUUyxcbn0gZnJvbSAnLi9kYXRhL2FyY2hpdmVEYXRhJztcbmltcG9ydCB7IERlc2tDYW52YXMgfSBmcm9tICcuL2Rlc2tDYW52YXMnO1xuaW1wb3J0IHR5cGUge1xuICBBbWVuZG1lbnRJZCxcbiAgRXZpZGVuY2VDYXJkLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU2F2ZURhdGEsXG4gIFNjaG9vbFByb2plY3QsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdyZWNvbnN0cnVjdGlvbl9hcmNoaXZlX3NhdmVfdjEnO1xuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAncmVjb25zdHJ1Y3Rpb25fYXJjaGl2ZV9oaWdoX3Njb3JlJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY2FyZEluZGV4OiAwLFxuICBmdW5kaW5nOiA1MCxcbiAgdG90YWxGdW5kaW5nRWFybmVkOiA1MCxcbiAgaW50ZWdyaXR5OiAxMDAsXG4gIHNjb3JlOiAwLFxuICBhdXRoZW50aWNhdGVkQ291bnQ6IDAsXG4gIGZvcmdlcmllc0NhdWdodDogMCxcbiAgbWlzdGFrZXM6IDAsXG4gIHR1dG9yaWFsRG9uZTogZmFsc2UsXG4gIHNlZW5UZXJtczogW10sXG4gIGZ1bmRlZFNjaG9vbHM6IFtdLFxuICBmaWxlZEJ5QW1lbmRtZW50OiB7XG4gICAgJzEzdGgnOiAwLFxuICAgICcxNHRoJzogMCxcbiAgICAnMTV0aCc6IDAsXG4gIH0sXG59O1xuXG5pbnRlcmZhY2UgVHV0b3JpYWxTdGVwIHtcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICBpY29uOiBzdHJpbmc7XG59XG5cbmNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHRpdGxlOiAnV2VsY29tZSwgQ29uc3RpdHV0aW9uYWwgQXJjaGl2aXN0IScsXG4gICAgYm9keTogJ1lvdXIgZGVzayBob2xkcyBoaXN0b3JpY2FsIGV2aWRlbmNlIGZyb20gdGhlIFJlY29uc3RydWN0aW9uIGVyYSAoMTg2NVx1MjAxMzE4NzcpIGFuZCBpdHMgQ2l2aWwgUmlnaHRzIGxlZ2FjeS4gSW5zcGVjdCBlYWNoIHBhcmNobWVudCBkb2N1bWVudCBjYXJlZnVsbHlcdTIwMTR3YXRjaCB0aGUgZGF0ZSwgcXVvdGUsIGFuZCBoaWdobGlnaHRlZCBDaXZpYyBUZXJtcy4nLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9zZWFsX2VtZXJhbGQucG5nJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnTWF0Y2ggQXV0aGVudGljIERvY3VtZW50cyB0byBhbiBBbWVuZG1lbnQnLFxuICAgIGJvZHk6ICdPbiB0aGUgcmlnaHQgdHJheSwgY2hvb3NlIHdoaWNoIFJlY29uc3RydWN0aW9uIEFtZW5kbWVudCBmb2xkZXIgbWF0Y2hlcyB0aGUgZXZpZGVuY2U6IHRoZSAxM3RoIChBYm9saXRpb24gb2YgU2xhdmVyeSksIDE0dGggKEJpcnRocmlnaHQgQ2l0aXplbnNoaXAgJiBFcXVhbCBQcm90ZWN0aW9uKSwgb3IgMTV0aCAoVm90aW5nIFJpZ2h0cykuJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvZm9sZGVyX2FtZW5kbWVudC5wbmcnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdTdGFtcCBBdXRoZW50aWMgUGFwZXJzIFx1MjAxNCBvciBGbGFnIEZvcmdlcmllcyEnLFxuICAgIGJvZHk6ICdPbmNlIHlvdSBzZWxlY3QgdGhlIHJpZ2h0IGZvbGRlciwgcHJlc3MgXCJBcHBseSBFbWVyYWxkIFNlYWxcIiB0byBhdXRoZW50aWNhdGUgaXQgYW5kIGVhcm4gU2Nob29sIEZ1bmRpbmcgKCQpLiBJZiBhIGRvY3VtZW50IGhhcyBhbiBpbXBvc3NpYmxlIGRhdGUgb3IgZmFsc2UgY2xhaW0sIHByZXNzIFwiRmxhZyBGb3JnZXJ5XCIgaW5zdGVhZCEnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9zdGFtcF9yZWplY3QucG5nJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnRnVuZCBDb21tdW5pdHkgU2Nob29scyAmIEhCQ1VzJyxcbiAgICBib2R5OiAnU3BlbmQgeW91ciBlYXJuZWQgU2Nob29sIEZ1bmRpbmcgaW4gdGhlIFwiU2Nob29scyAmIEhCQ1VzXCIgdGFiIHRvIGJ1aWxkIEZyZWVkbWVuXHUyMDE5cyBjbGFzc3Jvb21zIGFuZCBoaXN0b3JpYyB1bml2ZXJzaXRpZXMgbGlrZSBIb3dhcmQsIEZpc2ssIGFuZCBNb3JlaG91c2VcdTIwMTR1bmxvY2tpbmcgbWlsZXN0b25lIHN0b3JpZXMhJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvc2Nob29sX2VtYmxlbS5wbmcnLFxuICB9LFxuXTtcblxudHlwZSBBY3RpdmVNb2RhbCA9XG4gIHwgeyB0eXBlOiAnbm9uZScgfVxuICB8IHsgdHlwZTogJ3Rlcm0nOyB0ZXJtSWQ6IHN0cmluZyB9XG4gIHwgeyB0eXBlOiAnZ2xvc3NhcnknIH1cbiAgfCB7IHR5cGU6ICdtaWxlc3RvbmUnOyBzY2hvb2w6IFNjaG9vbFByb2plY3QgfVxuICB8IHsgdHlwZTogJ2VyYV9jb21wbGV0ZSc7IGNvbXBsZXRlZEVyYUluZGV4OiBudW1iZXIgfTtcblxuY2xhc3MgUmVjb25zdHJ1Y3Rpb25BcmNoaXZlR2FtZSB7XG4gIHByaXZhdGUgdWlSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZXNrQ2FudmFzOiBEZXNrQ2FudmFzO1xuICBwcml2YXRlIGF1ZGlvOiBBcmNoaXZlQXVkaW87XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgaGFzU2F2ZWRSdW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRBbWVuZG1lbnQ6IEFtZW5kbWVudElkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlVGFiOiAnZm9sZGVycycgfCAnc2Nob29scycgPSAnZm9sZGVycyc7XG4gIHByaXZhdGUgY2FyZFJlc29sdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFN0YW1wS2luZDogJ25vbmUnIHwgJ2VtZXJhbGQnIHwgJ2NyaW1zb24nID0gJ25vbmUnO1xuICBwcml2YXRlIGZlZWRiYWNrOiB7IGtpbmQ6ICdpbmZvJyB8ICdjb3JyZWN0JyB8ICdtaXN0YWtlJzsgdGV4dDogc3RyaW5nIH0gPSB7XG4gICAga2luZDogJ2luZm8nLFxuICAgIHRleHQ6ICdTZWxlY3QgYSBDb25zdGl0dXRpb25hbCBBbWVuZG1lbnQgZm9sZGVyLCB0aGVuIGFwcGx5IHRoZSBFbWVyYWxkIFNlYWxcdTIwMTRvciBGbGFnIEZvcmdlcnkgaWYgdGhlIGRvY3VtZW50IGlzIGZhbHNlLicsXG4gIH07XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAtMTsgLy8gLTEgPSBpbmFjdGl2ZSwgMC4uMyA9IGFjdGl2ZSBzdGVwXG4gIHByaXZhdGUgbW9kYWw6IEFjdGl2ZU1vZGFsID0geyB0eXBlOiAnbm9uZScgfTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXNrLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgICBjb25zdCB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpO1xuICAgIGlmICghY2FudmFzIHx8ICF1aVJvb3QpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZGVzay1jYW52YXMgb3IgI3VpLXJvb3QnKTtcbiAgICB9XG4gICAgdGhpcy51aVJvb3QgPSB1aVJvb3Q7XG4gICAgdGhpcy5kZXNrQ2FudmFzID0gbmV3IERlc2tDYW52YXMoY2FudmFzKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEFyY2hpdmVBdWRpbygpO1xuXG4gICAgdGhpcy5hdHRhY2hJbnB1dExpc3RlbmVycygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmh5ZHJhdGVTYXZlZERhdGEoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmVkRGF0YSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgW2xvYWRlZCwgc2F2ZWRIaWdoXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgICAgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBsb2FkU3RhdGU8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCksXG4gICAgICBdKTtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHNhdmVkSGlnaCkgPyBzYXZlZEhpZ2ggOiAwO1xuXG4gICAgICBpZiAobG9hZGVkICYmIHR5cGVvZiBsb2FkZWQgPT09ICdvYmplY3QnICYmIE51bWJlci5pc0Zpbml0ZShsb2FkZWQuY2FyZEluZGV4KSkge1xuICAgICAgICBjb25zdCBpZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihFVklERU5DRV9DQVJEUy5sZW5ndGggLSAxLCBsb2FkZWQuY2FyZEluZGV4IGFzIG51bWJlcikpO1xuICAgICAgICBjb25zdCBmaWxlZCA9IGxvYWRlZC5maWxlZEJ5QW1lbmRtZW50ID8/IERFRkFVTFRfU0FWRS5maWxlZEJ5QW1lbmRtZW50O1xuICAgICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICAgIGNhcmRJbmRleDogaWR4LFxuICAgICAgICAgIGZ1bmRpbmc6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuZnVuZGluZykgPyAobG9hZGVkLmZ1bmRpbmcgYXMgbnVtYmVyKSA6IERFRkFVTFRfU0FWRS5mdW5kaW5nLFxuICAgICAgICAgIHRvdGFsRnVuZGluZ0Vhcm5lZDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC50b3RhbEZ1bmRpbmdFYXJuZWQpXG4gICAgICAgICAgICA/IChsb2FkZWQudG90YWxGdW5kaW5nRWFybmVkIGFzIG51bWJlcilcbiAgICAgICAgICAgIDogREVGQVVMVF9TQVZFLnRvdGFsRnVuZGluZ0Vhcm5lZCxcbiAgICAgICAgICBpbnRlZ3JpdHk6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuaW50ZWdyaXR5KSA/IChsb2FkZWQuaW50ZWdyaXR5IGFzIG51bWJlcikgOiAxMDAsXG4gICAgICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuc2NvcmUpID8gKGxvYWRlZC5zY29yZSBhcyBudW1iZXIpIDogMCxcbiAgICAgICAgICBhdXRoZW50aWNhdGVkQ291bnQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYXV0aGVudGljYXRlZENvdW50KSA/IChsb2FkZWQuYXV0aGVudGljYXRlZENvdW50IGFzIG51bWJlcikgOiAwLFxuICAgICAgICAgIGZvcmdlcmllc0NhdWdodDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5mb3JnZXJpZXNDYXVnaHQpID8gKGxvYWRlZC5mb3JnZXJpZXNDYXVnaHQgYXMgbnVtYmVyKSA6IDAsXG4gICAgICAgICAgbWlzdGFrZXM6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQubWlzdGFrZXMpID8gKGxvYWRlZC5taXN0YWtlcyBhcyBudW1iZXIpIDogMCxcbiAgICAgICAgICB0dXRvcmlhbERvbmU6IEJvb2xlYW4obG9hZGVkLnR1dG9yaWFsRG9uZSksXG4gICAgICAgICAgc2VlblRlcm1zOiBBcnJheS5pc0FycmF5KGxvYWRlZC5zZWVuVGVybXMpID8gbG9hZGVkLnNlZW5UZXJtcyA6IFtdLFxuICAgICAgICAgIGZ1bmRlZFNjaG9vbHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLmZ1bmRlZFNjaG9vbHMpID8gbG9hZGVkLmZ1bmRlZFNjaG9vbHMgOiBbXSxcbiAgICAgICAgICBmaWxlZEJ5QW1lbmRtZW50OiB7XG4gICAgICAgICAgICAnMTN0aCc6IE51bWJlci5pc0Zpbml0ZShmaWxlZFsnMTN0aCddKSA/IGZpbGVkWycxM3RoJ10gOiAwLFxuICAgICAgICAgICAgJzE0dGgnOiBOdW1iZXIuaXNGaW5pdGUoZmlsZWRbJzE0dGgnXSkgPyBmaWxlZFsnMTR0aCddIDogMCxcbiAgICAgICAgICAgICcxNXRoJzogTnVtYmVyLmlzRmluaXRlKGZpbGVkWycxNXRoJ10pID8gZmlsZWRbJzE1dGgnXSA6IDAsXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5oYXNTYXZlZFJ1biA9IHRoaXMuc2F2ZS5jYXJkSW5kZXggPiAwIHx8IHRoaXMuc2F2ZS5hdXRoZW50aWNhdGVkQ291bnQgPiAwO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIGdyYWNlZnVsbHkgdG8gZGVmYXVsdCBzdGF0ZVxuICAgIH1cblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBbSElHSF9TQ09SRV9LRVldOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zYXZlLnNjb3JlKSxcbiAgICAgICAgW1NBVkVfS0VZXTogdGhpcy5zYXZlLFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEwMDAwIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0Q2hlY2twb2ludCgpOiB2b2lkIHtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNhdmUuc2NvcmUpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKEhJR0hfU0NPUkVfS0VZLCB0aGlzLmhpZ2hTY29yZSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuZGVza0NhbnZhcy5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLmRlc2tDYW52YXMucmVuZGVyKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBjdXJyZW50Q2FyZCA9IEVWSURFTkNFX0NBUkRTW01hdGgubWluKHRoaXMuc2F2ZS5jYXJkSW5kZXgsIEVWSURFTkNFX0NBUkRTLmxlbmd0aCAtIDEpXTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNhdmUuc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHRoaXMuc2F2ZS5pbnRlZ3JpdHkgLyAyMCkpLFxuICAgICAgZnVuZGluZzogdGhpcy5zYXZlLmZ1bmRpbmcsXG4gICAgICBpbnRlZ3JpdHk6IHRoaXMuc2F2ZS5pbnRlZ3JpdHksXG4gICAgICBlcmFJbmRleDogY3VycmVudENhcmQgPyBjdXJyZW50Q2FyZC5lcmFJbmRleCA6IDAsXG4gICAgICBjYXJkSW5kZXg6IHRoaXMuc2F2ZS5jYXJkSW5kZXgsXG4gICAgICB0b3RhbENhcmRzOiBFVklERU5DRV9DQVJEUy5sZW5ndGgsXG4gICAgICBmdW5kZWRTY2hvb2xzQ291bnQ6IHRoaXMuc2F2ZS5mdW5kZWRTY2hvb2xzLmxlbmd0aCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc2VsZWN0ZWRBbWVuZG1lbnQ6IHRoaXMuc2VsZWN0ZWRBbWVuZG1lbnQsXG4gICAgICAgIGFjdGl2ZVRhYjogdGhpcy5hY3RpdmVUYWIsXG4gICAgICAgIGF1dGhlbnRpY2F0ZWRDb3VudDogdGhpcy5zYXZlLmF1dGhlbnRpY2F0ZWRDb3VudCxcbiAgICAgICAgZm9yZ2VyaWVzQ2F1Z2h0OiB0aGlzLnNhdmUuZm9yZ2VyaWVzQ2F1Z2h0LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmxhc3RUaW1lc3RhbXApIHRoaXMubGFzdFRpbWVzdGFtcCA9IG5vdztcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgKG5vdyAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwKTtcbiAgICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IG5vdztcblxuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmRlc2tDYW52YXMuc3RlcChkdCk7XG4gICAgICAgIHRoaXMuZGVza0NhbnZhcy5yZW5kZXIoKTtcbiAgICAgICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHByaXZhdGUgYXR0YWNoSW5wdXRMaXN0ZW5lcnMoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIHVubG9ja09uY2UoKTtcbiAgICAgIHRoaXMuaGFuZGxlS2V5RG93bihlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdBcmNoaXZlKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubW9kYWwudHlwZSAhPT0gJ25vbmUnKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnIHx8IGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPj0gMCkge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIHRoaXMuc2VsZWN0QW1lbmRtZW50KCcxM3RoJyk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICB0aGlzLnNlbGVjdEFtZW5kbWVudCgnMTR0aCcpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJykge1xuICAgICAgdGhpcy5zZWxlY3RBbWVuZG1lbnQoJzE1dGgnKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZicgfHwgZS5rZXkgPT09ICdGJykge1xuICAgICAgaWYgKCF0aGlzLmNhcmRSZXNvbHZlZCkgdGhpcy5oYW5kbGVTdGFtcEZvcmdlcnkoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZycgfHwgZS5rZXkgPT09ICdHJykge1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmICh0aGlzLmNhcmRSZXNvbHZlZCkge1xuICAgICAgICB0aGlzLm5leHRDYXJkKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRBbWVuZG1lbnQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTdGFtcEF1dGhlbnRpYygpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICAgIGNvbnN0IGN1cnIgPSBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgY29uc3QgcHJldiA9IEJvb2xlYW4odGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnNbaWR4XSk7XG4gICAgICByZXR1cm4gY3VyciAmJiAhcHJldjtcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIHByZXNzZWQoMCkpIHtcbiAgICAgIHRoaXMuc3RhcnROZXdBcmNoaXZlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1vZGFsLnR5cGUgIT09ICdub25lJyAmJiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDEpKSkge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA+PSAwICYmIHByZXNzZWQoMCkpIHtcbiAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBvcmRlcjogQW1lbmRtZW50SWRbXSA9IFsnMTN0aCcsICcxNHRoJywgJzE1dGgnXTtcbiAgICAgIGlmICgocHJlc3NlZCgxMikgfHwgKHBhZC5heGVzWzFdIDwgLTAuNiAmJiB0aGlzLmdhbWVwYWRDb29sZG93biA9PT0gMCkpICYmICF0aGlzLmNhcmRSZXNvbHZlZCkge1xuICAgICAgICBjb25zdCBpZHggPSB0aGlzLnNlbGVjdGVkQW1lbmRtZW50ID8gb3JkZXIuaW5kZXhPZih0aGlzLnNlbGVjdGVkQW1lbmRtZW50KSA6IDE7XG4gICAgICAgIHRoaXMuc2VsZWN0QW1lbmRtZW50KG9yZGVyWyhpZHggKyAyKSAlIDNdKTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI1O1xuICAgICAgfSBlbHNlIGlmICgocHJlc3NlZCgxMykgfHwgKHBhZC5heGVzWzFdID4gMC42ICYmIHRoaXMuZ2FtZXBhZENvb2xkb3duID09PSAwKSkgJiYgIXRoaXMuY2FyZFJlc29sdmVkKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHRoaXMuc2VsZWN0ZWRBbWVuZG1lbnQgPyBvcmRlci5pbmRleE9mKHRoaXMuc2VsZWN0ZWRBbWVuZG1lbnQpIDogLTE7XG4gICAgICAgIHRoaXMuc2VsZWN0QW1lbmRtZW50KG9yZGVyWyhpZHggKyAxKSAlIDNdKTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI1O1xuICAgICAgfSBlbHNlIGlmIChwcmVzc2VkKDApKSB7XG4gICAgICAgIGlmICh0aGlzLmNhcmRSZXNvbHZlZCkgdGhpcy5uZXh0Q2FyZCgpO1xuICAgICAgICBlbHNlIGlmICh0aGlzLnNlbGVjdGVkQW1lbmRtZW50KSB0aGlzLmhhbmRsZVN0YW1wQXV0aGVudGljKCk7XG4gICAgICB9IGVsc2UgaWYgKHByZXNzZWQoMSkgJiYgIXRoaXMuY2FyZFJlc29sdmVkKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU3RhbXBGb3JnZXJ5KCk7XG4gICAgICB9IGVsc2UgaWYgKHByZXNzZWQoMikpIHtcbiAgICAgICAgdGhpcy5hY3RpdmVUYWIgPSB0aGlzLmFjdGl2ZVRhYiA9PT0gJ2ZvbGRlcnMnID8gJ3NjaG9vbHMnIDogJ2ZvbGRlcnMnO1xuICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICB9IGVsc2UgaWYgKHByZXNzZWQoMykpIHtcbiAgICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmxhc3RHYW1lcGFkQnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gYi5wcmVzc2VkKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09IEdBTUVQTEFZIEFDVElPTlMgPT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIHN0YXJ0TmV3QXJjaGl2ZSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcGVyX3J1c3RsZScpO1xuICAgIHRoaXMuc2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIHZvaWQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2VsZWN0ZWRBbWVuZG1lbnQgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlVGFiID0gJ2ZvbGRlcnMnO1xuICAgIHRoaXMuY2FyZFJlc29sdmVkID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0U3RhbXBLaW5kID0gJ25vbmUnO1xuICAgIHRoaXMubW9kYWwgPSB7IHR5cGU6ICdub25lJyB9O1xuICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICBraW5kOiAnaW5mbycsXG4gICAgICB0ZXh0OiAnSW5zcGVjdCB0aGUgZG9jdW1lbnQsIGNob29zZSB0aGUgbWF0Y2hpbmcgQW1lbmRtZW50IGZvbGRlciwgYW5kIHByZXNzIFwiQXBwbHkgRW1lcmFsZCBTZWFsXCJcdTIwMTRvciBcIkZsYWcgRm9yZ2VyeVwiLicsXG4gICAgfTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb250aW51ZVNhdmVkQXJjaGl2ZSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcGVyX3J1c3RsZScpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2VsZWN0ZWRBbWVuZG1lbnQgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlVGFiID0gJ2ZvbGRlcnMnO1xuICAgIHRoaXMuY2FyZFJlc29sdmVkID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0U3RhbXBLaW5kID0gJ25vbmUnO1xuICAgIHRoaXMubW9kYWwgPSB7IHR5cGU6ICdub25lJyB9O1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gdGhpcy5zYXZlLnR1dG9yaWFsRG9uZSA/IC0xIDogMDtcbiAgICB0aGlzLmZlZWRiYWNrID0ge1xuICAgICAga2luZDogJ2luZm8nLFxuICAgICAgdGV4dDogJ1dlbGNvbWUgYmFjayEgSW5zcGVjdCB0aGlzIGRvY3VtZW50IGFuZCBtYXRjaCBpdCB0byBpdHMgQ29uc3RpdHV0aW9uYWwgQW1lbmRtZW50XHUyMDE0b3IgZmxhZyBhIGZvcmdlcnkuJyxcbiAgICB9O1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gLTEpIHtcbiAgICAgIHRoaXMudHJpZ2dlclVuc2VlblRlcm1Qb3B1cEZvckN1cnJlbnRDYXJkKCk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXJfcnVzdGxlJyk7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgICAgICB0aGlzLmFjdGl2ZVRhYiA9ICdzY2hvb2xzJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYWN0aXZlVGFiID0gJ2ZvbGRlcnMnO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgIHRoaXMuYWN0aXZlVGFiID0gJ2ZvbGRlcnMnO1xuICAgIHRoaXMuc2F2ZS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIHRoaXMucGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICB0aGlzLnRyaWdnZXJVbnNlZW5UZXJtUG9wdXBGb3JDdXJyZW50Q2FyZCgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudENhcmQoKTogRXZpZGVuY2VDYXJkIHtcbiAgICByZXR1cm4gRVZJREVOQ0VfQ0FSRFNbTWF0aC5taW4odGhpcy5zYXZlLmNhcmRJbmRleCwgRVZJREVOQ0VfQ0FSRFMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyVW5zZWVuVGVybVBvcHVwRm9yQ3VycmVudENhcmQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuY3VycmVudENhcmQoKTtcbiAgICBmb3IgKGNvbnN0IHRlcm1JZCBvZiBjYXJkLnRlcm1JZHMpIHtcbiAgICAgIGlmICghdGhpcy5zYXZlLnNlZW5UZXJtcy5pbmNsdWRlcyh0ZXJtSWQpICYmIEdMT1NTQVJZX1RFUk1TW3Rlcm1JZF0pIHtcbiAgICAgICAgdGhpcy5zYXZlLnNlZW5UZXJtcy5wdXNoKHRlcm1JZCk7XG4gICAgICAgIHRoaXMubW9kYWwgPSB7IHR5cGU6ICd0ZXJtJywgdGVybUlkIH07XG4gICAgICAgIHRoaXMucGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0QW1lbmRtZW50KGlkOiBBbWVuZG1lbnRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNhcmRSZXNvbHZlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXJfcnVzdGxlJyk7XG4gICAgdGhpcy5zZWxlY3RlZEFtZW5kbWVudCA9IGlkO1xuICAgIHRoaXMuYWN0aXZlVGFiID0gJ2ZvbGRlcnMnO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU3RhbXBBdXRoZW50aWMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY2FyZFJlc29sdmVkIHx8ICF0aGlzLnNlbGVjdGVkQW1lbmRtZW50KSByZXR1cm47XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuY3VycmVudENhcmQoKTtcblxuICAgIGlmICghY2FyZC5pc0ZvcmdlcnkgJiYgY2FyZC5jb3JyZWN0QW1lbmRtZW50ID09PSB0aGlzLnNlbGVjdGVkQW1lbmRtZW50KSB7XG4gICAgICAvLyBDb3JyZWN0IGF1dGhlbnRpY2F0aW9uIVxuICAgICAgdGhpcy5jYXJkUmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5sYXN0U3RhbXBLaW5kID0gJ2VtZXJhbGQnO1xuICAgICAgdGhpcy5zYXZlLmZ1bmRpbmcgKz0gY2FyZC5mdW5kaW5nUmV3YXJkO1xuICAgICAgdGhpcy5zYXZlLnRvdGFsRnVuZGluZ0Vhcm5lZCArPSBjYXJkLmZ1bmRpbmdSZXdhcmQ7XG4gICAgICB0aGlzLnNhdmUuc2NvcmUgKz0gY2FyZC5mdW5kaW5nUmV3YXJkICsgTWF0aC5yb3VuZCh0aGlzLnNhdmUuaW50ZWdyaXR5ICogMC41KTtcbiAgICAgIHRoaXMuc2F2ZS5hdXRoZW50aWNhdGVkQ291bnQgKz0gMTtcbiAgICAgIHRoaXMuc2F2ZS5maWxlZEJ5QW1lbmRtZW50W3RoaXMuc2VsZWN0ZWRBbWVuZG1lbnRdICs9IDE7XG4gICAgICB0aGlzLnNhdmUuaW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnNhdmUuaW50ZWdyaXR5ICsgMyk7XG5cbiAgICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgdGV4dDogYCR7Y2FyZC5yZXNvbHV0aW9uTm90ZX0gKCskJHtjYXJkLmZ1bmRpbmdSZXdhcmR9IFNjaG9vbCBGdW5kaW5nKWAsXG4gICAgICB9O1xuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N0YW1wX3NlYWwnKTtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4gdGhpcy5hdWRpby5wbGF5KCdjaGltZV9jb3JyZWN0JyksIDExMCk7XG4gICAgICB0aGlzLmRlc2tDYW52YXMudHJpZ2dlckJ1cnN0KCdlbWVyYWxkJywgMC4zNCwgMC41Nik7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE2KTtcbiAgICAgIHRoaXMucGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTWlzdGFrZSBcdTIwMTQgZ2VudGxlIGhpbnQhXG4gICAgICB0aGlzLnNhdmUubWlzdGFrZXMgKz0gMTtcbiAgICAgIHRoaXMuc2F2ZS5pbnRlZ3JpdHkgPSBNYXRoLm1heCgyNSwgdGhpcy5zYXZlLmludGVncml0eSAtIDgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdidXp6X21pc3Rha2UnKTtcbiAgICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICAgIGtpbmQ6ICdtaXN0YWtlJyxcbiAgICAgICAgdGV4dDogYEFyY2hpdmlzdCBIaW50OiAke2NhcmQuZ2VudGxlSGludH1gLFxuICAgICAgfTtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN0YW1wRm9yZ2VyeSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jYXJkUmVzb2x2ZWQpIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5jdXJyZW50Q2FyZCgpO1xuXG4gICAgaWYgKGNhcmQuaXNGb3JnZXJ5KSB7XG4gICAgICAvLyBGb3JnZXJ5IGNhdWdodCFcbiAgICAgIHRoaXMuY2FyZFJlc29sdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubGFzdFN0YW1wS2luZCA9ICdjcmltc29uJztcbiAgICAgIHRoaXMuc2F2ZS5mdW5kaW5nICs9IGNhcmQuZnVuZGluZ1Jld2FyZDtcbiAgICAgIHRoaXMuc2F2ZS50b3RhbEZ1bmRpbmdFYXJuZWQgKz0gY2FyZC5mdW5kaW5nUmV3YXJkO1xuICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IGNhcmQuZnVuZGluZ1Jld2FyZCArIDQwO1xuICAgICAgdGhpcy5zYXZlLmZvcmdlcmllc0NhdWdodCArPSAxO1xuICAgICAgdGhpcy5zYXZlLmludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5zYXZlLmludGVncml0eSArIDQpO1xuXG4gICAgICB0aGlzLmZlZWRiYWNrID0ge1xuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIHRleHQ6IGAke2NhcmQucmVzb2x1dGlvbk5vdGV9ICgrJCR7Y2FyZC5mdW5kaW5nUmV3YXJkfSBTY2hvb2wgRnVuZGluZylgLFxuICAgICAgfTtcblxuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdGFtcF9yZWplY3QnKTtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4gdGhpcy5hdWRpby5wbGF5KCdjaGltZV9jb3JyZWN0JyksIDEyMCk7XG4gICAgICB0aGlzLmRlc2tDYW52YXMudHJpZ2dlckJ1cnN0KCdjcmltc29uJywgMC4zNCwgMC41Nik7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE2KTtcbiAgICAgIHRoaXMucGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQXV0aGVudGljIGRvY3VtZW50IHdyb25nbHkgZmxhZ2dlZCBhcyBmb3JnZXJ5XG4gICAgICB0aGlzLnNhdmUubWlzdGFrZXMgKz0gMTtcbiAgICAgIHRoaXMuc2F2ZS5pbnRlZ3JpdHkgPSBNYXRoLm1heCgyNSwgdGhpcy5zYXZlLmludGVncml0eSAtIDgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdidXp6X21pc3Rha2UnKTtcbiAgICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICAgIGtpbmQ6ICdtaXN0YWtlJyxcbiAgICAgICAgdGV4dDogYFdhaXRcdTIwMTR0aGlzIGRvY3VtZW50IGlzIGF1dGhlbnRpYyEgJHtjYXJkLmdlbnRsZUhpbnR9YCxcbiAgICAgIH07XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBuZXh0Q2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2RXJhID0gdGhpcy5jdXJyZW50Q2FyZCgpLmVyYUluZGV4O1xuICAgIHRoaXMuc2F2ZS5jYXJkSW5kZXggKz0gMTtcbiAgICB0aGlzLnNlbGVjdGVkQW1lbmRtZW50ID0gbnVsbDtcbiAgICB0aGlzLmNhcmRSZXNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMubGFzdFN0YW1wS2luZCA9ICdub25lJztcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcGVyX3J1c3RsZScpO1xuXG4gICAgaWYgKHRoaXMuc2F2ZS5jYXJkSW5kZXggPj0gRVZJREVOQ0VfQ0FSRFMubGVuZ3RoKSB7XG4gICAgICAvLyBBcmNoaXZlIENvbXBsZXRlIVxuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcmFfZmFuZmFyZScpO1xuICAgICAgdGhpcy5kZXNrQ2FudmFzLnRyaWdnZXJCdXJzdCgnZ29sZCcsIDAuNSwgMC40NSk7XG4gICAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgbmV4dEVyYSA9IHRoaXMuY3VycmVudENhcmQoKS5lcmFJbmRleDtcbiAgICB0aGlzLmZlZWRiYWNrID0ge1xuICAgICAga2luZDogJ2luZm8nLFxuICAgICAgdGV4dDogJ0luc3BlY3QgdGhpcyBuZXcgZG9jdW1lbnQsIGNob29zZSB0aGUgbWF0Y2hpbmcgQW1lbmRtZW50IGZvbGRlciwgYW5kIHN0YW1wIGl0XHUyMDE0b3IgRmxhZyBGb3JnZXJ5LicsXG4gICAgfTtcblxuICAgIGlmIChuZXh0RXJhID4gcHJldkVyYSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcmFfZmFuZmFyZScpO1xuICAgICAgdGhpcy5kZXNrQ2FudmFzLnRyaWdnZXJCdXJzdCgnZ29sZCcsIDAuNSwgMC40NSk7XG4gICAgICB0aGlzLm1vZGFsID0geyB0eXBlOiAnZXJhX2NvbXBsZXRlJywgY29tcGxldGVkRXJhSW5kZXg6IHByZXZFcmEgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50cmlnZ2VyVW5zZWVuVGVybVBvcHVwRm9yQ3VycmVudENhcmQoKTtcbiAgICB9XG5cbiAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmdW5kU2Nob29sKHNjaG9vbElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBzY2hvb2wgPSBTQ0hPT0xfUFJPSkVDVFMuZmluZCgocykgPT4gcy5pZCA9PT0gc2Nob29sSWQpO1xuICAgIGlmICghc2Nob29sKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2F2ZS5mdW5kZWRTY2hvb2xzLmluY2x1ZGVzKHNjaG9vbElkKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNhdmUuZnVuZGluZyA8IHNjaG9vbC5jb3N0KSByZXR1cm47XG5cbiAgICB0aGlzLnNhdmUuZnVuZGluZyAtPSBzY2hvb2wuY29zdDtcbiAgICB0aGlzLnNhdmUuZnVuZGVkU2Nob29scy5wdXNoKHNjaG9vbElkKTtcbiAgICB0aGlzLnNhdmUuc2NvcmUgKz0gMTgwO1xuICAgIGlmIChzY2hvb2wudGVybUlkICYmICF0aGlzLnNhdmUuc2VlblRlcm1zLmluY2x1ZGVzKHNjaG9vbC50ZXJtSWQpKSB7XG4gICAgICB0aGlzLnNhdmUuc2VlblRlcm1zLnB1c2goc2Nob29sLnRlcm1JZCk7XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdjb2luX2Z1bmQnKTtcbiAgICB0aGlzLmRlc2tDYW52YXMudHJpZ2dlckJ1cnN0KCdnb2xkJywgMC43MiwgMC41KTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDIwKTtcbiAgICB0aGlzLm1vZGFsID0geyB0eXBlOiAnbWlsZXN0b25lJywgc2Nob29sIH07XG4gICAgdGhpcy5wZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblRlcm0odGVybUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIUdMT1NTQVJZX1RFUk1TW3Rlcm1JZF0pIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuVGVybXMuaW5jbHVkZXModGVybUlkKSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5UZXJtcy5wdXNoKHRlcm1JZCk7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXJfcnVzdGxlJyk7XG4gICAgdGhpcy5tb2RhbCA9IHsgdHlwZTogJ3Rlcm0nLCB0ZXJtSWQgfTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcGVyX3J1c3RsZScpO1xuICAgIHRoaXMubW9kYWwgPSB7IHR5cGU6ICdnbG9zc2FyeScgfTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3Qgd2FzRXJhQ29tcGxldGUgPSB0aGlzLm1vZGFsLnR5cGUgPT09ICdlcmFfY29tcGxldGUnO1xuICAgIHRoaXMubW9kYWwgPSB7IHR5cGU6ICdub25lJyB9O1xuICAgIGlmICh3YXNFcmFDb21wbGV0ZSkge1xuICAgICAgdGhpcy50cmlnZ2VyVW5zZWVuVGVybVBvcHVwRm9yQ3VycmVudENhcmQoKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjYW5BZmZvcmRBbnlTY2hvb2woKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIFNDSE9PTF9QUk9KRUNUUy5zb21lKFxuICAgICAgKHMpID0+ICF0aGlzLnNhdmUuZnVuZGVkU2Nob29scy5pbmNsdWRlcyhzLmlkKSAmJiB0aGlzLnNhdmUuZnVuZGluZyA+PSBzLmNvc3RcbiAgICApO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gUkVOREVSSU5HID09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RyXG4gICAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVUkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnVpUm9vdC5pbm5lckhUTUwgPSB0aGlzLnJlbmRlclRpdGxlSHRtbCgpO1xuICAgICAgdGhpcy5iaW5kVGl0bGVFdmVudHMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMudWlSb290LmlubmVySFRNTCA9IHRoaXMucmVuZGVyRW5kaW5nSHRtbCgpO1xuICAgICAgdGhpcy5iaW5kRW5kaW5nRXZlbnRzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID49IDApIHtcbiAgICAgIHRoaXMudWlSb290LmlubmVySFRNTCA9IHRoaXMucmVuZGVyVHV0b3JpYWxEb2NrSHRtbCgpO1xuICAgICAgdGhpcy5iaW5kUGxheWluZ0V2ZW50cygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLm1vZGFsLnR5cGUgIT09ICdub25lJykge1xuICAgICAgdGhpcy51aVJvb3QuaW5uZXJIVE1MID0gdGhpcy5yZW5kZXJNb2RhbEh0bWwoKTtcbiAgICAgIHRoaXMuYmluZFBsYXlpbmdFdmVudHMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnVpUm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICAke3RoaXMucmVuZGVyVG9wSHVkSHRtbCgpfVxuICAgICAgPGRpdiBjbGFzcz1cImRlc2stbGF5b3V0XCI+XG4gICAgICAgICR7dGhpcy5yZW5kZXJEZXNrTGVmdEh0bWwoKX1cbiAgICAgICAgJHt0aGlzLnJlbmRlckRlc2tSaWdodEh0bWwoKX1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmJpbmRQbGF5aW5nRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlSHRtbCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNvbnRpbnVlQnRuID0gdGhpcy5oYXNTYXZlZFJ1blxuICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCIgZGF0YS1hY3Rpb249XCJjb250aW51ZVwiPkNvbnRpbnVlIFNhdmVkIEFyY2hpdmUgKENhc2UgJHt0aGlzLnNhdmUuY2FyZEluZGV4ICsgMX0vJHtFVklERU5DRV9DQVJEUy5sZW5ndGh9KTwvYnV0dG9uPmBcbiAgICAgIDogJyc7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zY3JlZW5cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWNhcmRcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwidGl0bGUtc2VhbFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3NlYWxfZW1lcmFsZC5wbmdcIiBhbHQ9XCJFbWVyYWxkIEFyY2hpdmlzdCBTZWFsXCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtZXJhLXRhZ1wiPjE4NjUgXHUyMDEzIDE4NzcgJmFtcDsgQ29uc3RpdHV0aW9uYWwgTGVnYWN5PC9kaXY+XG4gICAgICAgICAgPGgxPlJlY29uc3RydWN0aW9uIEFyY2hpdmUgRGVzazwvaDE+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJ0aXRsZVwiPlxuICAgICAgICAgICAgU3RlcCB1cCB0byB0aGUgQ291cnRyb29tIEV2aWRlbmNlIERlc2suIEF1dGhlbnRpY2F0ZSBoaXN0b3JpYyBSZWNvbnN0cnVjdGlvbiBkb2N1bWVudHMsIHNwb3QgZm9yZ2VyaWVzLCBmdW5kIEZyZWVkbWVuXHUyMDE5cyBzY2hvb2xzICZhbXA7IEhCQ1VzLCBhbmQgdHJhY2UgaG93IHRoZSAxM3RoLCAxNHRoLCBhbmQgMTV0aCBBbWVuZG1lbnRzIHNoYXBlZCBDaXZpbCBSaWdodHMuXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsYXJzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWJveFwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPjEuIE1hdGNoIEFtZW5kbWVudHM8L3N0cm9uZz5cbiAgICAgICAgICAgICAgPHNwYW4+RmlsZSByZWFsIG1pbGVzdG9uZXMgdW5kZXIgdGhlIDEzdGgsIDE0dGgsIG9yIDE1dGggQW1lbmRtZW50Ljwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBpbGxhci1ib3hcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4yLiBTcG90IEZvcmdlcmllczwvc3Ryb25nPlxuICAgICAgICAgICAgICA8c3Bhbj5DYXRjaCBpbXBvc3NpYmxlIGRhdGVzIGFuZCBmYWxzZSBjbGFpbXMgd2l0aCBnZW50bGUgaGludHMuPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWJveFwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPjMuIEZ1bmQgSEJDVXM8L3N0cm9uZz5cbiAgICAgICAgICAgICAgPHNwYW4+SW52ZXN0IGVhcm5lZCBmdW5kaW5nIGluIEZyZWVkbWVuXHUyMDE5cyBzY2hvb2xzICZhbXA7IHVuaXZlcnNpdGllcy48L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwic3RhcnQtbmV3XCI+QmVnaW4gQXJjaGl2aW5nPC9idXR0b24+XG4gICAgICAgICAgICAke2NvbnRpbnVlQnRufVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRvcEh1ZEh0bWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5jdXJyZW50Q2FyZCgpO1xuICAgIGNvbnN0IGVyYSA9IEVSQVNbY2FyZC5lcmFJbmRleF07XG4gICAgY29uc3QgbXV0ZUxhYmVsID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnQXVkaW86IE9mZicgOiAnQXVkaW86IE9uJztcblxuICAgIHJldHVybiBgXG4gICAgICA8aGVhZGVyIGNsYXNzPVwidG9wLWh1ZCBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWdyb3VwXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1lcmFcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWVyYS1sYWJlbFwiPiR7dGhpcy5lc2NhcGVIdG1sKGVyYS55ZWFycyl9IFx1MjAyMiBDYXNlICR7dGhpcy5zYXZlLmNhcmRJbmRleCArIDF9IG9mICR7RVZJREVOQ0VfQ0FSRFMubGVuZ3RofTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWVyYS10aXRsZVwiPiR7dGhpcy5lc2NhcGVIdG1sKGVyYS50aXRsZSl9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtc3RhdFwiIHRpdGxlPVwiU2Nob29sICYgSEJDVSBGdW5kaW5nXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1zdGF0LWxhYmVsXCI+U2Nob29sIEZ1bmRzPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtc3RhdC12YWxcIj4kJHt0aGlzLnNhdmUuZnVuZGluZ308L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zdGF0XCIgdGl0bGU9XCJBcmNoaXZlIEludGVncml0eVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtc3RhdC1sYWJlbFwiPkludGVncml0eTwvc3Bhbj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJpbnRlZ3JpdHktYmFyXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJpbnRlZ3JpdHktZmlsbFwiIHN0eWxlPVwid2lkdGg6JHt0aGlzLnNhdmUuaW50ZWdyaXR5fSVcIj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtc3RhdC12YWxcIj4ke3RoaXMuc2F2ZS5pbnRlZ3JpdHl9JTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1odWRcIiBkYXRhLWFjdGlvbj1cIm9wZW4tZ2xvc3NhcnlcIj5HbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLWh1ZFwiIGRhdGEtYWN0aW9uPVwidG9nZ2xlLW11dGVcIj4ke211dGVMYWJlbH08L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2hlYWRlcj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEZXNrTGVmdEh0bWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5jdXJyZW50Q2FyZCgpO1xuICAgIGNvbnN0IGlzQ2FyZEhpZ2hsaWdodGVkID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgPyAnaGlnaGxpZ2h0LXJpbmcnIDogJyc7XG4gICAgY29uc3QgaXNCYXJIaWdobGlnaHRlZCA9IHRoaXMudHV0b3JpYWxTdGVwID09PSAyID8gJ2hpZ2hsaWdodC1yaW5nJyA6ICcnO1xuXG4gICAgY29uc3QgdGVybXNIdG1sID0gY2FyZC50ZXJtSWRzLmxlbmd0aFxuICAgICAgPyBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJkb2MtdGVybXMtcm93XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0ZXJtcy1sYWJlbFwiPkNpdmljIFRlcm1zOjwvc3Bhbj5cbiAgICAgICAgICAke2NhcmQudGVybUlkc1xuICAgICAgICAgICAgLm1hcCgoaWQpID0+IHtcbiAgICAgICAgICAgICAgY29uc3QgdCA9IEdMT1NTQVJZX1RFUk1TW2lkXTtcbiAgICAgICAgICAgICAgcmV0dXJuIHRcbiAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwidGVybS1jaGlwXCIgZGF0YS10ZXJtLWlkPVwiJHt0LmlkfVwiPj8gJHt0aGlzLmVzY2FwZUh0bWwodC50ZXJtKX08L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgOiAnJztcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYFxuICAgICAgOiAnJztcblxuICAgIGNvbnN0IHN0YW1wSW1nID1cbiAgICAgIHRoaXMubGFzdFN0YW1wS2luZCA9PT0gJ2VtZXJhbGQnXG4gICAgICAgID8gYDxpbWcgY2xhc3M9XCJjYXJkLXN0YW1wLW92ZXJsYXkgc3RhbXBlZFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3NlYWxfZW1lcmFsZC5wbmdcIiBhbHQ9XCJBdXRoZW50aWNhdGVkIEVtZXJhbGQgU2VhbFwiIC8+YFxuICAgICAgICA6IHRoaXMubGFzdFN0YW1wS2luZCA9PT0gJ2NyaW1zb24nXG4gICAgICAgICAgPyBgPGltZyBjbGFzcz1cImNhcmQtc3RhbXAtb3ZlcmxheSBzdGFtcGVkXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvc3RhbXBfcmVqZWN0LnBuZ1wiIGFsdD1cIkZvcmdlcnkgRmxhZ2dlZCBTZWFsXCIgLz5gXG4gICAgICAgICAgOiAnJztcblxuICAgIGNvbnN0IGFjdGlvbkJ1dHRvbnMgPSB0aGlzLmNhcmRSZXNvbHZlZFxuICAgICAgPyBgXG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cIm5leHQtY2FyZFwiPlxuICAgICAgICAgICR7dGhpcy5zYXZlLmNhcmRJbmRleCArIDEgPj0gRVZJREVOQ0VfQ0FSRFMubGVuZ3RoID8gJ0NvbXBsZXRlIEFyY2hpdmUgXHUyMTkyJyA6ICdOZXh0IERvY3VtZW50IFx1MjE5Mid9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYFxuICAgICAgOiBgXG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cInN0YW1wLWF1dGhlbnRpY1wiICR7dGhpcy5zZWxlY3RlZEFtZW5kbWVudCA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgPGltZyBjbGFzcz1cInN0YW1wLWljb25cIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9zZWFsX2VtZXJhbGQucG5nXCIgYWx0PVwiXCIgLz5cbiAgICAgICAgICAke3RoaXMuc2VsZWN0ZWRBbWVuZG1lbnQgPyBgU2VhbCBpbnRvICR7dGhpcy5zZWxlY3RlZEFtZW5kbWVudH1gIDogJ1NlbGVjdCBBbWVuZG1lbnQgRmlyc3QnfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tZGFuZ2VyXCIgZGF0YS1hY3Rpb249XCJzdGFtcC1mb3JnZXJ5XCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cInN0YW1wLWljb25cIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9zdGFtcF9yZWplY3QucG5nXCIgYWx0PVwiXCIgLz5cbiAgICAgICAgICBGbGFnIEZvcmdlcnlcbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwiZGVzay1sZWZ0XCI+XG4gICAgICAgIDxhcnRpY2xlIGNsYXNzPVwiZXZpZGVuY2UtY2FyZCBpbnRlcmFjdGl2ZSAke2lzQ2FyZEhpZ2hsaWdodGVkfVwiIGRhdGEtcm9sZT1cImV2aWRlbmNlLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1oZWFkZXJcIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZG9jLXRhZ1wiPiR7dGhpcy5lc2NhcGVIdG1sKGNhcmQuY2F0ZWdvcnkpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwiZG9jLXRpdGxlXCI+JHt0aGlzLmVzY2FwZUh0bWwoY2FyZC50aXRsZSl9PC9oMj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRvYy1tZXRhXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkb2MteWVhclwiPiR7dGhpcy5lc2NhcGVIdG1sKGNhcmQueWVhcil9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXY+JHt0aGlzLmVzY2FwZUh0bWwoY2FyZC5kb2NOdW1iZXIpfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJsb2NrcXVvdGUgY2xhc3M9XCJkb2MtcXVvdGVcIj4ke3RoaXMuZXNjYXBlSHRtbChjYXJkLnF1b3RlKX08L2Jsb2NrcXVvdGU+XG4gICAgICAgICAgPHAgY2xhc3M9XCJkb2MtYm9keVwiPiR7dGhpcy5lc2NhcGVIdG1sKGNhcmQuc3VtbWFyeSl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkb2MtY2hlY2tsaXN0XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hlY2staXRlbVwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPjEuIFZlcmlmeSBEYXRlPC9zdHJvbmc+XG4gICAgICAgICAgICAgIDxzcGFuPkRvZXMgJHt0aGlzLmVzY2FwZUh0bWwoY2FyZC55ZWFyKX0gZml0IFUuUy4gUmVjb25zdHJ1Y3Rpb24gb3IgQ2l2aWwgUmlnaHRzPzwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNoZWNrLWl0ZW1cIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4yLiBDaGVjayBDbGFpbTwvc3Ryb25nPlxuICAgICAgICAgICAgICA8c3Bhbj5Eb2VzIHRoZSBzdGF0ZW1lbnQgbWF0Y2ggcmVhbCBjb25zdGl0dXRpb25hbCBoaXN0b3J5Pzwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNoZWNrLWl0ZW1cIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4zLiBNYXRjaCBvciBGbGFnPC9zdHJvbmc+XG4gICAgICAgICAgICAgIDxzcGFuPlBpY2sgMTN0aCwgMTR0aCwgb3IgMTV0aFx1MjAxNG9yIGNsaWNrIEZsYWcgRm9yZ2VyeS48L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAke3Rlcm1zSHRtbH1cbiAgICAgICAgICAke3N0YW1wSW1nfVxuICAgICAgICA8L2FydGljbGU+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImhpbnQtYmFubmVyIGludGVyYWN0aXZlICR7dGhpcy5mZWVkYmFjay5raW5kfVwiPlxuICAgICAgICAgIDxzcGFuPiR7dGhpcy5lc2NhcGVIdG1sKHRoaXMuZmVlZGJhY2sudGV4dCl9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhbXAtYmFyIGludGVyYWN0aXZlICR7aXNCYXJIaWdobGlnaHRlZH1cIiBkYXRhLXJvbGU9XCJzdGFtcC1iYXJcIj5cbiAgICAgICAgICAke2FjdGlvbkJ1dHRvbnN9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9zZWN0aW9uPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRlc2tSaWdodEh0bWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCBpc0ZvbGRlcnNIaWdobGlnaHRlZCA9IHRoaXMudHV0b3JpYWxTdGVwID09PSAxID8gJ2hpZ2hsaWdodC1yaW5nJyA6ICcnO1xuICAgIGNvbnN0IGlzU2Nob29sc1RhYkhpZ2hsaWdodGVkID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IDMgPyAnaGlnaGxpZ2h0LXJpbmcnIDogJyc7XG4gICAgY29uc3QgYWZmb3JkYWJsZUJhZGdlID0gdGhpcy5jYW5BZmZvcmRBbnlTY2hvb2woKSA/ICcgXHUyMDIyIFJlYWR5IScgOiAnJztcblxuICAgIGNvbnN0IGNvbnRlbnRIdG1sID1cbiAgICAgIHRoaXMuYWN0aXZlVGFiID09PSAnZm9sZGVycydcbiAgICAgICAgPyBBTUVORE1FTlRfRk9MREVSUy5tYXAoKGZvbGRlciwgaWR4KSA9PiB7XG4gICAgICAgICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRBbWVuZG1lbnQgPT09IGZvbGRlci5pZCA/ICdzZWxlY3RlZCcgOiAnJztcbiAgICAgICAgICAgIGNvbnN0IGNvdW50ID0gdGhpcy5zYXZlLmZpbGVkQnlBbWVuZG1lbnRbZm9sZGVyLmlkXTtcbiAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJmb2xkZXItY2FyZCAke3NlbGVjdGVkfVwiIGRhdGEtZm9sZGVyLWlkPVwiJHtmb2xkZXIuaWR9XCI+XG4gICAgICAgICAgICAgICAgPGltZyBjbGFzcz1cImZvbGRlci10aHVtYlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ZvbGRlcl9hbWVuZG1lbnQucG5nXCIgYWx0PVwiXCIgLz5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZm9sZGVyLWluZm9cIj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJmb2xkZXItdGl0bGUtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZm9sZGVyLW5hbWVcIj5bJHtpZHggKyAxfV0gJHt0aGlzLmVzY2FwZUh0bWwoZm9sZGVyLnNob3J0TGFiZWwpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJmb2xkZXIteWVhclwiPiR7dGhpcy5lc2NhcGVIdG1sKGZvbGRlci5yYXRpZmllZFllYXIpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPHAgY2xhc3M9XCJmb2xkZXItZGVzY1wiPjxzdHJvbmc+JHt0aGlzLmVzY2FwZUh0bWwoZm9sZGVyLnRpdGxlKX06PC9zdHJvbmc+ICR7dGhpcy5lc2NhcGVIdG1sKGZvbGRlci5wbGFpblN1bW1hcnkpfTwvcD5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJmb2xkZXItY291bnRcIj5GaWxlZCBEb2N1bWVudHM6ICR7Y291bnR9PC9kaXY+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgYDtcbiAgICAgICAgICB9KS5qb2luKCcnKVxuICAgICAgICA6IFNDSE9PTF9QUk9KRUNUUy5tYXAoKHNjaG9vbCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgaXNGdW5kZWQgPSB0aGlzLnNhdmUuZnVuZGVkU2Nob29scy5pbmNsdWRlcyhzY2hvb2wuaWQpO1xuICAgICAgICAgICAgY29uc3QgY2FuQWZmb3JkID0gdGhpcy5zYXZlLmZ1bmRpbmcgPj0gc2Nob29sLmNvc3Q7XG4gICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2Nob29sLWNhcmQgJHtpc0Z1bmRlZCA/ICdmdW5kZWQnIDogJyd9XCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjaG9vbC10b3BcIj5cbiAgICAgICAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJzY2hvb2wtZW1ibGVtXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvc2Nob29sX2VtYmxlbS5wbmdcIiBhbHQ9XCJcIiAvPlxuICAgICAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjaG9vbC10aXRsZVwiPiR7dGhpcy5lc2NhcGVIdG1sKHNjaG9vbC5uYW1lKX08L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjaG9vbC1tZXRhXCI+JHt0aGlzLmVzY2FwZUh0bWwoc2Nob29sLmxvY2F0aW9uWWVhcil9PC9kaXY+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8cCBjbGFzcz1cInNjaG9vbC1kZXNjXCI+JHt0aGlzLmVzY2FwZUh0bWwoc2Nob29sLnNob3J0RGVzYyl9PC9wPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY2hvb2wtZm9vdGVyXCI+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNjaG9vbC1jb3N0XCI+JHtpc0Z1bmRlZCA/ICdGdW5kZWQgJiBPcGVuJyA6IGBDb3N0OiAkJHtzY2hvb2wuY29zdH1gfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgICAgIGlzRnVuZGVkXG4gICAgICAgICAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5IGJ0bi1mdW5kXCIgZGF0YS12aWV3LW1pbGVzdG9uZT1cIiR7c2Nob29sLmlkfVwiPlJlYWQgTWlsZXN0b25lPC9idXR0b24+YFxuICAgICAgICAgICAgICAgICAgICAgIDogYDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLWZ1bmRcIiBkYXRhLWZ1bmQtc2Nob29sPVwiJHtzY2hvb2wuaWR9XCIgJHtjYW5BZmZvcmQgPyAnJyA6ICdkaXNhYmxlZCd9PiR7Y2FuQWZmb3JkID8gJ0Z1bmQgU2Nob29sJyA6IGBOZWVkICQke3NjaG9vbC5jb3N0fWB9PC9idXR0b24+YFxuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIGA7XG4gICAgICAgICAgfSkuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGFzaWRlIGNsYXNzPVwiZGVzay1yaWdodCBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHJheS10YWJzXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInRyYXktdGFiICR7dGhpcy5hY3RpdmVUYWIgPT09ICdmb2xkZXJzJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS10YWI9XCJmb2xkZXJzXCI+XG4gICAgICAgICAgICBBbWVuZG1lbnRzICgxM1x1MjAxMzE1KVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0cmF5LXRhYiAke3RoaXMuYWN0aXZlVGFiID09PSAnc2Nob29scycgPyAnYWN0aXZlJyA6ICcnfSAke2lzU2Nob29sc1RhYkhpZ2hsaWdodGVkfVwiIGRhdGEtdGFiPVwic2Nob29sc1wiIGRhdGEtcm9sZT1cInNjaG9vbHMtdGFiXCI+XG4gICAgICAgICAgICBTY2hvb2xzICZhbXA7IEhCQ1VzICgke3RoaXMuc2F2ZS5mdW5kZWRTY2hvb2xzLmxlbmd0aH0vJHtTQ0hPT0xfUFJPSkVDVFMubGVuZ3RofSkke2FmZm9yZGFibGVCYWRnZX1cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0cmF5LWNvbnRlbnQgJHtpc0ZvbGRlcnNIaWdobGlnaHRlZH1cIiBkYXRhLXJvbGU9XCJmb2xkZXJzLXRyYXlcIj5cbiAgICAgICAgICAke2NvbnRlbnRIdG1sfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvYXNpZGU+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxEb2NrSHRtbCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDE7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIHJvbGU9XCJkaWFsb2dcIiBhcmlhLW1vZGFsPVwidHJ1ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1zdGVwLWhlYWRlclwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5BcmNoaXZpc3QgVHV0b3JpYWwgXHUyMDIyIFN0ZXAgJHt0aGlzLnR1dG9yaWFsU3RlcCArIDF9IG9mICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofTwvc3Bhbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNlY29uZGFyeVwiIHN0eWxlPVwibWluLWhlaWdodDozNnB4O3BhZGRpbmc6NHB4IDEycHg7Zm9udC1zaXplOjEzcHg7XCIgZGF0YS1hY3Rpb249XCJza2lwLXR1dG9yaWFsXCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxNHB4O21hcmdpbjo4cHggMCAxMHB4O1wiPlxuICAgICAgICAgICAgPGltZyBzcmM9XCIke3N0ZXAuaWNvbn1cIiBhbHQ9XCJcIiBzdHlsZT1cIndpZHRoOjU0cHg7aGVpZ2h0OjU0cHg7b2JqZWN0LWZpdDpjb250YWluO2ZsZXgtc2hyaW5rOjA7XCIgLz5cbiAgICAgICAgICAgIDxoMiBzdHlsZT1cIm1hcmdpbjowO1wiPiR7dGhpcy5lc2NhcGVIdG1sKHN0ZXAudGl0bGUpfTwvaDI+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHA+JHt0aGlzLmVzY2FwZUh0bWwoc3RlcC5ib2R5KX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cIm5leHQtdHV0b3JpYWxcIj4ke2lzTGFzdCA/ICdTdGFydCBBcmNoaXZpbmcnIDogJ05leHQgU3RlcCBcdTIxOTInfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1vZGFsSHRtbCgpOiBzdHJpbmcge1xuICAgIGlmICh0aGlzLm1vZGFsLnR5cGUgPT09ICd0ZXJtJykge1xuICAgICAgY29uc3QgdGVybSA9IEdMT1NTQVJZX1RFUk1TW3RoaXMubW9kYWwudGVybUlkXTtcbiAgICAgIGlmICghdGVybSkgcmV0dXJuICcnO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5DaXZpYyBDb25jZXB0IFVubG9ja2VkPC9kaXY+XG4gICAgICAgICAgICA8aDI+JHt0aGlzLmVzY2FwZUh0bWwodGVybS50ZXJtKX08L2gyPlxuICAgICAgICAgICAgPHA+JHt0aGlzLmVzY2FwZUh0bWwodGVybS5zaG9ydERlZil9PC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXRcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5XaHkgSXQgTWF0dGVyczo8L3N0cm9uZz4gJHt0aGlzLmVzY2FwZUh0bWwodGVybS53aHlJdE1hdHRlcnMpfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJjbG9zZS1tb2RhbFwiPkdvdCBpdDwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5tb2RhbC50eXBlID09PSAnbWlsZXN0b25lJykge1xuICAgICAgY29uc3QgcyA9IHRoaXMubW9kYWwuc2Nob29sO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxNHB4O21hcmdpbi1ib3R0b206OHB4O1wiPlxuICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3NjaG9vbF9lbWJsZW0ucG5nXCIgYWx0PVwiXCIgc3R5bGU9XCJ3aWR0aDo1OHB4O2hlaWdodDo1OHB4O29iamVjdC1maXQ6Y29udGFpbjtcIiAvPlxuICAgICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5TY2hvb2wgJmFtcDsgSEJDVSBNaWxlc3RvbmUgRnVuZGVkITwvZGl2PlxuICAgICAgICAgICAgICAgIDxoMiBzdHlsZT1cIm1hcmdpbjowO1wiPiR7dGhpcy5lc2NhcGVIdG1sKHMubWlsZXN0b25lVGl0bGUpfTwvaDI+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8cD48c3Ryb25nPiR7dGhpcy5lc2NhcGVIdG1sKHMubmFtZSl9PC9zdHJvbmc+ICgke3RoaXMuZXNjYXBlSHRtbChzLmxvY2F0aW9uWWVhcil9KTwvcD5cbiAgICAgICAgICAgIDxwPiR7dGhpcy5lc2NhcGVIdG1sKHMubWlsZXN0b25lU3RvcnkpfTwvcD5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cImNsb3NlLW1vZGFsXCI+QmFjayB0byBEZXNrPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGlmICh0aGlzLm1vZGFsLnR5cGUgPT09ICdlcmFfY29tcGxldGUnKSB7XG4gICAgICBjb25zdCBjb21wbGV0ZWQgPSBFUkFTW3RoaXMubW9kYWwuY29tcGxldGVkRXJhSW5kZXhdO1xuICAgICAgY29uc3QgbmV4dCA9IEVSQVNbdGhpcy5tb2RhbC5jb21wbGV0ZWRFcmFJbmRleCArIDFdO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5FcmEgQ29tcGxldGUgXHUyMDIyICR7dGhpcy5lc2NhcGVIdG1sKGNvbXBsZXRlZC55ZWFycyl9PC9kaXY+XG4gICAgICAgICAgICA8aDI+JHt0aGlzLmVzY2FwZUh0bWwoY29tcGxldGVkLnRpdGxlKX08L2gyPlxuICAgICAgICAgICAgPHA+JHt0aGlzLmVzY2FwZUh0bWwoY29tcGxldGVkLmNvbXBsZXRpb25UYWtlYXdheSl9PC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdHNcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktYm94XCI+XG4gICAgICAgICAgICAgICAgPHN0cm9uZz4kJHt0aGlzLnNhdmUuZnVuZGluZ308L3N0cm9uZz5cbiAgICAgICAgICAgICAgICA8c3Bhbj5BdmFpbGFibGUgRnVuZHM8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ib3hcIj5cbiAgICAgICAgICAgICAgICA8c3Ryb25nPiR7dGhpcy5zYXZlLmZ1bmRlZFNjaG9vbHMubGVuZ3RofS8ke1NDSE9PTF9QUk9KRUNUUy5sZW5ndGh9PC9zdHJvbmc+XG4gICAgICAgICAgICAgICAgPHNwYW4+U2Nob29scyBGdW5kZWQ8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ib3hcIj5cbiAgICAgICAgICAgICAgICA8c3Ryb25nPiR7dGhpcy5zYXZlLmludGVncml0eX0lPC9zdHJvbmc+XG4gICAgICAgICAgICAgICAgPHNwYW4+SW50ZWdyaXR5PC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgbmV4dFxuICAgICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJtb2RhbC1jYWxsb3V0XCI+PHN0cm9uZz5OZXh0IFVwIFx1MjAxNCAke3RoaXMuZXNjYXBlSHRtbChuZXh0LnRpdGxlKX0gKCR7dGhpcy5lc2NhcGVIdG1sKG5leHQueWVhcnMpfSk6PC9zdHJvbmc+ICR7dGhpcy5lc2NhcGVIdG1sKG5leHQuaW50cm9TdW1tYXJ5KX08L2Rpdj5gXG4gICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCIgZGF0YS1hY3Rpb249XCJvcGVuLXNjaG9vbHMtZnJvbS1tb2RhbFwiPkZ1bmQgU2Nob29scyAoJCR7dGhpcy5zYXZlLmZ1bmRpbmd9KTwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJjbG9zZS1tb2RhbFwiPkNvbnRpbnVlIHRvIE5leHQgRXJhIFx1MjE5MjwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5tb2RhbC50eXBlID09PSAnZ2xvc3NhcnknKSB7XG4gICAgICBjb25zdCBpdGVtcyA9IE9iamVjdC52YWx1ZXMoR0xPU1NBUllfVEVSTVMpXG4gICAgICAgIC5tYXAoKHQpID0+IHtcbiAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4ke3RoaXMuZXNjYXBlSHRtbCh0LnRlcm0pfTwvc3Ryb25nPlxuICAgICAgICAgICAgICA8cD4ke3RoaXMuZXNjYXBlSHRtbCh0LnNob3J0RGVmKX08L3A+XG4gICAgICAgICAgICAgIDxzbWFsbD5XaHkgaXQgbWF0dGVyczogJHt0aGlzLmVzY2FwZUh0bWwodC53aHlJdE1hdHRlcnMpfTwvc21hbGw+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICBgO1xuICAgICAgICB9KVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+UGxhaW4tTGFuZ3VhZ2UgUmVmZXJlbmNlPC9kaXY+XG4gICAgICAgICAgICA8aDI+Q2l2aWMgQXJjaGl2ZSBHbG9zc2FyeTwvaDI+XG4gICAgICAgICAgICA8cD5DbGljayBhbnkgaGlnaGxpZ2h0ZWQgdGVybSBvbiBhIGRvY3VtZW50IGNhcmRcdTIwMTRvciBjaGVjayB0aGlzIGd1aWRlIGFueXRpbWUgdG8gcmV2aWV3IFJlY29uc3RydWN0aW9uXHUyMDE5cyBsZWdhbCB2b2NhYnVsYXJ5LjwvcD5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1saXN0XCI+JHtpdGVtc308L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwicmVwbGF5LXR1dG9yaWFsXCI+UmVwbGF5IFR1dG9yaWFsPC9idXR0b24+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cImNsb3NlLW1vZGFsXCI+Q2xvc2UgR2xvc3Nhcnk8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgcmV0dXJuICcnO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbmRpbmdIdG1sKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zY3JlZW5cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWNhcmRcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwidGl0bGUtc2VhbFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3NlYWxfZW1lcmFsZC5wbmdcIiBhbHQ9XCJBcmNoaXZlIENvbXBsZXRlIFNlYWxcIiAvPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1lcmEtdGFnXCI+QXJjaGl2ZSBDZXJ0aWZpZWQgXHUyMDIyIDE4NjUgXHUyMDEzIDE5NjU8L2Rpdj5cbiAgICAgICAgICA8aDE+Q29uc3RpdHV0aW9uYWwgTGVnYWN5IFByZXNlcnZlZCE8L2gxPlxuICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3VidGl0bGVcIj5cbiAgICAgICAgICAgIFlvdSBhdXRoZW50aWNhdGVkIFJlY29uc3RydWN0aW9uXHUyMDE5cyBmb3VuZGF0aW9uYWwgZG9jdW1lbnRzLCBjYXVnaHQgaGlzdG9yaWNhbCBmb3JnZXJpZXMsIGZ1bmRlZCBGcmVlZG1lblx1MjAxOXMgc2Nob29scyAmYW1wOyBIQkNVcywgYW5kIHRyYWNlZCBob3cgdGhlIDEzdGgsIDE0dGgsIGFuZCAxNXRoIEFtZW5kbWVudHMgcG93ZXJlZCAyMHRoLWNlbnR1cnkgQ2l2aWwgUmlnaHRzIHZpY3Rvcmllcy5cbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdHNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWJveFwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPiR7dGhpcy5zYXZlLnNjb3JlfTwvc3Ryb25nPlxuICAgICAgICAgICAgICA8c3Bhbj5BcmNoaXZlIFNjb3JlPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ib3hcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4ke3RoaXMuc2F2ZS5hdXRoZW50aWNhdGVkQ291bnR9IC8gJHt0aGlzLnNhdmUuZm9yZ2VyaWVzQ2F1Z2h0fTwvc3Ryb25nPlxuICAgICAgICAgICAgICA8c3Bhbj5TZWFsZWQgLyBGb3JnZXJpZXM8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWJveFwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPiR7dGhpcy5zYXZlLmZ1bmRlZFNjaG9vbHMubGVuZ3RofS8ke1NDSE9PTF9QUk9KRUNUUy5sZW5ndGh9PC9zdHJvbmc+XG4gICAgICAgICAgICAgIDxzcGFuPlNjaG9vbHMgRnVuZGVkPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXRcIiBzdHlsZT1cInRleHQtYWxpZ246bGVmdDtcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+RW5kdXJpbmcgVGFrZWF3YXk6PC9zdHJvbmc+IFJlY29uc3RydWN0aW9uXHUyMDE5cyAxM3RoLCAxNHRoLCBhbmQgMTV0aCBBbWVuZG1lbnRzIHdyb3RlIGFib2xpdGlvbiwgYmlydGhyaWdodCBjaXRpemVuc2hpcCwgZXF1YWwgcHJvdGVjdGlvbiwgYW5kIHZvdGluZyByaWdodHMgaW50byB0aGUgVS5TLiBDb25zdGl0dXRpb25cdTIwMTRhbmQgdGhlIHNjaG9vbHMgYW5kIEhCQ1VzIGZvdW5kZWQgaW4gdGhhdCBkZWNhZGUgdHJhaW5lZCB0aGUgbGVhZGVycyB3aG8gbWFkZSB0aG9zZSBwcm9taXNlcyByZWFsLlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJwbGF5LWFnYWluXCI+QXJjaGl2ZSBBZ2FpbjwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCIgZGF0YS1hY3Rpb249XCJvcGVuLWdsb3NzYXJ5LWVuZFwiPlJldmlldyBDaXZpYyBHbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgJHt0aGlzLm1vZGFsLnR5cGUgIT09ICdub25lJyA/IHRoaXMucmVuZGVyTW9kYWxIdG1sKCkgOiAnJ31cbiAgICBgO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gRVZFTlQgQklORElOR1MgPT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGJpbmRUaXRsZUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJzdGFydC1uZXdcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0TmV3QXJjaGl2ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cImNvbnRpbnVlXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250aW51ZVNhdmVkQXJjaGl2ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRW5kaW5nRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cInBsYXktYWdhaW5cIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0TmV3QXJjaGl2ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cIm9wZW4tZ2xvc3NhcnktZW5kXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJpbmRNb2RhbEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUGxheWluZ0V2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJvcGVuLWdsb3NzYXJ5XCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJ0b2dnbGUtbXV0ZVwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cInN0YW1wLWF1dGhlbnRpY1wiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlU3RhbXBBdXRoZW50aWMoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJzdGFtcC1mb3JnZXJ5XCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVTdGFtcEZvcmdlcnkoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJuZXh0LWNhcmRcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm5leHRDYXJkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtZm9sZGVyLWlkXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBlbC5kYXRhc2V0LmZvbGRlcklkIGFzIEFtZW5kbWVudElkO1xuICAgICAgICB0aGlzLnNlbGVjdEFtZW5kbWVudChpZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS10YWJdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcGVyX3J1c3RsZScpO1xuICAgICAgICB0aGlzLmFjdGl2ZVRhYiA9IGVsLmRhdGFzZXQudGFiID09PSAnc2Nob29scycgPyAnc2Nob29scycgOiAnZm9sZGVycyc7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXRlcm0taWRdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGVsLmRhdGFzZXQudGVybUlkO1xuICAgICAgICBpZiAoaWQpIHRoaXMub3BlblRlcm0oaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtZnVuZC1zY2hvb2xdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGVsLmRhdGFzZXQuZnVuZFNjaG9vbDtcbiAgICAgICAgaWYgKGlkKSB0aGlzLmZ1bmRTY2hvb2woaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtdmlldy1taWxlc3RvbmVdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGVsLmRhdGFzZXQudmlld01pbGVzdG9uZTtcbiAgICAgICAgY29uc3Qgc2Nob29sID0gU0NIT09MX1BST0pFQ1RTLmZpbmQoKHMpID0+IHMuaWQgPT09IGlkKTtcbiAgICAgICAgaWYgKHNjaG9vbCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXJfcnVzdGxlJyk7XG4gICAgICAgICAgdGhpcy5tb2RhbCA9IHsgdHlwZTogJ21pbGVzdG9uZScsIHNjaG9vbCB9O1xuICAgICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJuZXh0LXR1dG9yaWFsXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJza2lwLXR1dG9yaWFsXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kTW9kYWxFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZE1vZGFsRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cImNsb3NlLW1vZGFsXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwib3Blbi1zY2hvb2xzLWZyb20tbW9kYWxcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsID0geyB0eXBlOiAnbm9uZScgfTtcbiAgICAgIHRoaXMuYWN0aXZlVGFiID0gJ3NjaG9vbHMnO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cInJlcGxheS10dXRvcmlhbFwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubW9kYWwgPSB7IHR5cGU6ICdub25lJyB9O1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy5hY3RpdmVUYWIgPSAnZm9sZGVycyc7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgIHRoaXMuZGVza0NhbnZhcy5kaXNwb3NlKCk7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cblxuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgdm9pZCBkb2N1bWVudC5mb250cz8ucmVhZHkudGhlbigoKSA9PiB7XG4gICAgbmV3IFJlY29uc3RydWN0aW9uQXJjaGl2ZUdhbWUoKTtcbiAgfSk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxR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
