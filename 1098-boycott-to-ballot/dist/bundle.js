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

  // src/audio.ts
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "boycott_to_ballot_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/bgm_underscore.mp3",
          paper: "assets/audio/sfx_paper.wav",
          stamp: "assets/audio/sfx_stamp.wav",
          dispatch: "assets/audio/sfx_dispatch.wav",
          milestone: "assets/audio/sfx_milestone.wav",
          click: "assets/audio/sfx_click.wav",
          alert: "assets/audio/sfx_alert.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key) {
      this.audio.unlock();
      this.audio.playSfx(key, { jitter: 0.04 });
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/data/content.ts
  var CONCEPTS = {
    carpool_grid: {
      id: "carpool_grid",
      term: "Carpool Dispatch Grid",
      eraTag: "PHASE I \u2022 MONTGOMERY (1955)",
      plainDefinition: "A neighborhood ride-sharing network organized by volunteers so people could get to work, school, and errands without riding segregated city buses.",
      whyItMattered: "More than 40,000 residents stayed off the buses for 381 days. Without scheduled pickup hubs and volunteer drivers, families could not have sustained the boycott.",
      realWorldTool: "Dispatch Manifest: Real organizers ran over 40 pickup stations with written schedules, driver rosters, and central dispatch phone lines."
    },
    gas_rationing: {
      id: "gas_rationing",
      term: "Gas Rationing & Logistics",
      eraTag: "PHASE I \u2022 SUPPLY MANAGEMENT",
      plainDefinition: "Carefully planning how much fuel and vehicle wear to use each day so essential routes stay covered even when money, tires, or gas supplies run tight.",
      whyItMattered: "When local insurers canceled carpool policies and fuel costs climbed, communities pooled donations and organized fuel co-ops to keep cars rolling.",
      realWorldTool: "Community Supply Ledger: Tracking gas rations, driver stamina, and backup routes mirrors real-world emergency and nonprofit logistics."
    },
    community_meetings: {
      id: "community_meetings",
      term: "Community Meetings & Morale",
      eraTag: "PHASE I \u2022 CIVIC SOLIDARITY",
      plainDefinition: "Twice-weekly neighborhood gatherings in local churches and halls where residents shared updates, sang together, raised funds, and recruited new volunteer drivers.",
      whyItMattered: "Long civic campaigns are exhausting. Regular meetings kept neighbors informed, discouraged rumors, and lifted community morale during setbacks.",
      realWorldTool: "Town Hall Agenda: Scheduling a Community Meeting at Holt Street Hall restores Morale (+18) and recruits +1 permanent Volunteer Driver."
    },
    nonviolent_discipline: {
      id: "nonviolent_discipline",
      term: "Nonviolent Discipline",
      eraTag: "PHASE II \u2022 SIT-IN WORKSHOPS (1960)",
      plainDefinition: "A deliberate, trained strategy of peaceful protest where participants practice staying calm, respectful, and unified even when facing insults or hostility.",
      whyItMattered: "Nonviolent discipline was not passive\u2014it took intense preparation. Students held roleplay workshops beforehand so their message stayed focused on fairness and justice.",
      realWorldTool: "Nonviolent Discipline Checklist: Clear ground rules, trained observers, and backup shifts kept sit-ins safe, peaceful, and persuasive to the wider public."
    },
    coalition_building: {
      id: "coalition_building",
      term: "Coalition Building",
      eraTag: "PHASE II \u2022 BROAD CIVIC ALLIANCE",
      plainDefinition: "Bringing different groups together\u2014students, families, faith leaders, local businesses, and national observers\u2014to work toward a shared civic goal.",
      whyItMattered: "Local protests gained national momentum when economic boycotts, peaceful marches, and diverse community allies united around clear constitutional rights.",
      realWorldTool: "Coalition Charter: Aligning diverse community partners multiplies public support and creates durable pressure for national lawmakers."
    },
    legal_precedent: {
      id: "legal_precedent",
      term: "Legal Precedent",
      eraTag: "PHASE III \u2022 COURTS TO CONGRESS (1954\u20131965)",
      plainDefinition: "A court decision that sets an official rule or example that judges use when deciding similar future cases.",
      whyItMattered: "Civil rights attorneys built a step-by-step legal chain: winning earlier cases like Brown v. Board of Education gave courts the legal foundation to strike down bus segregation and back federal laws.",
      realWorldTool: "Legal Precedent Chain: Linking court rulings to Constitutional Amendments (14th & 15th) and grassroots evidence unlocked the 1964 Civil Rights Act and 1965 Voting Rights Act."
    }
  };
  var MONTGOMERY_HUBS = [
    {
      id: "oak_park",
      name: "Oak Park",
      neighborhood: "East Side Hub",
      nx: 0.54,
      ny: 0.34
    },
    {
      id: "centennial_hill",
      name: "Centennial Hill",
      neighborhood: "South-Central Hub",
      nx: 0.45,
      ny: 0.72
    },
    {
      id: "west_side",
      name: "West Side",
      neighborhood: "West Neighborhood Hub",
      nx: 0.16,
      ny: 0.56
    },
    {
      id: "holt_street",
      name: "Holt Street Hall",
      neighborhood: "Community Meeting Hub",
      nx: 0.25,
      ny: 0.27,
      isMeetingHall: true
    }
  ];
  var DOWNTOWN_DEST = {
    id: "downtown",
    name: "Downtown Square",
    nx: 0.35,
    ny: 0.48
  };
  var BOYCOTT_DAYS = [
    {
      dayNumber: 1,
      dateLabel: "DEC 5, 1955",
      headline: "First Morning of the Bus Boycott",
      eventSummary: "Empty buses roll past downtown stops. Volunteers have organized station wagons and family sedans at four pickup hubs. Cover as many commuters as you can!",
      demands: {
        oak_park: 16,
        centennial_hill: 14,
        west_side: 12,
        holt_street: 10
      },
      gasBonus: 0,
      conceptTrigger: "carpool_grid"
    },
    {
      dayNumber: 45,
      dateLabel: "JAN 19, 1956",
      headline: "Winter Rain & Tightening Gas Supplies",
      eventSummary: "Heavy rain increases demand at Oak Park and West Side, while local stations restrict credit. Watch your Gas Supply carefully\u2014use the Gas Co-op if needed.",
      demands: {
        oak_park: 24,
        centennial_hill: 16,
        west_side: 22,
        holt_street: 12
      },
      gasBonus: 0,
      conceptTrigger: "gas_rationing"
    },
    {
      dayNumber: 120,
      dateLabel: "APR 3, 1956",
      headline: "Insurance Canceled \u2014 Community Rally Needed",
      eventSummary: "City pressure leads local insurers to cancel carpool policies. Scheduling a Community Meeting at Holt Street Hall will lift Morale and recruit a new volunteer driver!",
      demands: {
        oak_park: 20,
        centennial_hill: 24,
        west_side: 18,
        holt_street: 14
      },
      gasBonus: 1,
      conceptTrigger: "community_meetings"
    },
    {
      dayNumber: 240,
      dateLabel: "AUG 1, 1956",
      headline: "August Heat Wave \u2014 Peak Commuter Load",
      eventSummary: "Summer heat tests every volunteer driver. Prioritize the busiest hubs so neighborhood coverage stays above 70% while keeping enough fuel for the final stretch.",
      demands: {
        oak_park: 26,
        centennial_hill: 22,
        west_side: 24,
        holt_street: 16
      },
      gasBonus: 1
    },
    {
      dayNumber: 381,
      dateLabel: "DEC 20, 1956",
      headline: "Day 381 \u2014 Federal Court Mandate Arrives",
      eventSummary: "The federal ruling in Browder v. Gayle has reached city hall! Complete one final disciplined dispatch shift to close out the 381-day boycott in triumph.",
      demands: {
        oak_park: 20,
        centennial_hill: 20,
        west_side: 18,
        holt_street: 14
      },
      gasBonus: 2
    }
  ];
  var SITIN_STAGES = [
    {
      id: "workshop",
      stepNumber: 1,
      yearLabel: "FEB 1960",
      title: "Youth Nonviolent Roleplay Workshop",
      location: "Community Training Basement",
      briefing: "College and high school students want to challenge segregated lunch counters tomorrow. Before anyone takes a seat, how should organizers prepare the team?",
      checklist: [
        "Practice staying calm under verbal provocation",
        "Assign trained legal observers & backup shifts",
        "Agree on a clear, shared code of conduct"
      ],
      conceptTrigger: "nonviolent_discipline",
      choices: [
        {
          id: "roleplay_drills",
          title: "Run Structured Roleplay & De-escalation Drills",
          description: "Volunteers take turns practicing calm posture, quiet dignity, and buddy-system check-ins before entering the public counter.",
          toolTag: "Tool: Training Workshop",
          supportDelta: 14,
          coalitionDelta: 12,
          disciplineDelta: 20,
          feedbackTitle: "Disciplined Foundation Built",
          feedbackBody: "In real 1960 workshops, students practiced for weeks so no one was caught off guard. Their calm poise earned immediate respect from journalists and citizens.",
          isOptimal: true
        },
        {
          id: "rush_immediate",
          title: "Skip Training and Go Directly to the Counter",
          description: "Head downtown right away to surprise store managers, relying on each student to improvise in the moment.",
          toolTag: "Risk: Unprepared Team",
          supportDelta: 4,
          coalitionDelta: -6,
          disciplineDelta: -10,
          feedbackTitle: "Improvisation Raised Risks",
          feedbackBody: "Without shared ground rules or backup shifts, confusion made it harder to keep the group safe and unified. Organizers quickly paused to hold proper workshops.",
          isOptimal: false
        },
        {
          id: "flyers_only",
          title: "Distribute Pamphlets Without Direct Training",
          description: "Hand out printed guidelines at the door but skip hands-on roleplay practice to save time.",
          toolTag: "Tool: Printed Handout",
          supportDelta: 8,
          coalitionDelta: 5,
          disciplineDelta: 8,
          feedbackTitle: "Helpful Rules, Partial Readiness",
          feedbackBody: "Written rules helped clarify goals, though live practice was still needed to prepare students for tense real-world moments.",
          isOptimal: false
        }
      ]
    },
    {
      id: "lunch_counter",
      stepNumber: 2,
      yearLabel: "SPRING 1960",
      title: "Downtown Lunch Counter Sit-In",
      location: "Main Street Department Store",
      briefing: "Students sit politely at the counter and ask for service. A heckling crowd gathers behind them and store managers threaten to close the counter. What is the strongest tactical move?",
      checklist: [
        "Maintain calm silence and study textbooks",
        "Rotate fresh student shifts on schedule",
        "Document events accurately for local press"
      ],
      choices: [
        {
          id: "calm_rotation",
          title: "Hold Calm Composure & Rotate Trained Shifts",
          description: "Students stay courteous, read study notes, and swap shifts cleanly while observers keep accurate notes for reporters.",
          toolTag: "Tool: Shift Roster & Press Log",
          supportDelta: 16,
          coalitionDelta: 15,
          disciplineDelta: 18,
          feedbackTitle: "Moral Clarity Won Public Sympathy",
          feedbackBody: "Photographs of poised, well-prepared students contrasted sharply with hostility. Within months, dozens of cities agreed to desegregate downtown counters.",
          isOptimal: true
        },
        {
          id: "argue_back",
          title: "Debate Hecklers Loudly at the Counter",
          description: "Encourage students to argue back so onlookers hear every point of frustration immediately.",
          toolTag: "Risk: Escalation",
          supportDelta: -4,
          coalitionDelta: -8,
          disciplineDelta: -12,
          feedbackTitle: "Escalation Clouded the Message",
          feedbackBody: "Shouting matches gave critics an excuse to portray the sit-in as disorderly. Returning to calm discipline helped refocus attention on equal rights.",
          isOptimal: false
        },
        {
          id: "quiet_withdrawal",
          title: "End the Sit-In Early and Wait for Next Month",
          description: "Leave before reporters arrive to avoid any confrontation at all.",
          toolTag: "Caution: Lost Momentum",
          supportDelta: 4,
          coalitionDelta: 4,
          disciplineDelta: 6,
          feedbackTitle: "Safe, But Momentum Slowed",
          feedbackBody: "Safety mattered deeply, yet consistent, scheduled presence was what persuaded store owners to negotiate fair service.",
          isOptimal: false
        }
      ]
    },
    {
      id: "coalition_march",
      stepNumber: 3,
      yearLabel: "1961\u20131963",
      title: "Economic Boycott & Broad Civic Coalition",
      location: "Regional Organizing Council",
      briefing: "Local sit-ins have sparked national attention. Now organizers want to turn neighborhood courage into lasting federal civil rights laws. How do you broaden the movement?",
      checklist: [
        "Unite youth organizers, clergy, labor & families",
        "Pair peaceful marches with economic boycotts",
        "Present clear constitutional demands to lawmakers"
      ],
      conceptTrigger: "coalition_building",
      choices: [
        {
          id: "broad_coalition",
          title: "Form a Multi-Group Moral & Economic Coalition",
          description: "Coordinate downtown consumer boycotts with faith leaders, student networks, and peaceful civic marches calling for federal legislation.",
          toolTag: "Tool: Coalition Charter",
          supportDelta: 18,
          coalitionDelta: 22,
          disciplineDelta: 16,
          feedbackTitle: "National Coalition Achieved!",
          feedbackBody: "By combining disciplined marches, consumer boycotts, and broad community alliances, organizers placed equal rights squarely on Congress\u2019s agenda.",
          isOptimal: true
        },
        {
          id: "single_group",
          title: "Keep Organizing Limited to One Campus Club",
          description: "Avoid coordinating with outside community groups so decisions stay fast and small.",
          toolTag: "Limit: Narrow Reach",
          supportDelta: 6,
          coalitionDelta: 4,
          disciplineDelta: 8,
          feedbackTitle: "Dedicated, Yet Too Small Alone",
          feedbackBody: "Student energy was vital, but passing national legislation required families, workers, faith groups, and legal teams pulling together.",
          isOptimal: false
        },
        {
          id: "petitions_only",
          title: "Mail Private Letters Without Public Marches",
          description: "Send quiet letters to city officials without organizing public demonstrations or economic pressure.",
          toolTag: "Tool: Written Petition",
          supportDelta: 8,
          coalitionDelta: 8,
          disciplineDelta: 10,
          feedbackTitle: "Respectful, Slow Impact",
          feedbackBody: "Petitions built a written record, yet pairing them with visible, peaceful public coalitions proved essential to winning national reform.",
          isOptimal: false
        }
      ]
    }
  ];
  var LEGAL_PRECEDENTS = [
    {
      id: "brown_1954",
      year: "1954",
      title: "Brown v. Board of Education",
      summary: 'Supreme Court ruled that "separate but equal" public schools are unconstitutional.'
    },
    {
      id: "browder_1956",
      year: "1956",
      title: "Browder v. Gayle",
      summary: "Federal courts struck down Alabama\u2019s segregated city bus laws after the Montgomery Boycott."
    },
    {
      id: "smith_1944",
      year: "1944",
      title: "Smith v. Allwright",
      summary: "Supreme Court banned whites-only primary elections that shut Black citizens out of voting."
    }
  ];
  var CONSTITUTIONAL_CLAUSES = [
    {
      id: "clause_14th_equal",
      tag: "14TH AMENDMENT",
      title: "Equal Protection & Grassroots Evidence",
      summary: "Guarantees every citizen equal protection under the law\u2014proving segregation harms schools and opportunity."
    },
    {
      id: "clause_commerce_coalition",
      tag: "COMMERCE + COALITION",
      title: "Interstate Commerce & Public Boycotts",
      summary: "Empowers Congress to bar segregation in public transit, restaurants, and businesses serving the public."
    },
    {
      id: "clause_15th_voting",
      tag: "15TH AMENDMENT",
      title: "Right to Vote & Civic Marches",
      summary: "Forbids denying the ballot because of race\u2014backed by peaceful marches exposing unfair voting barriers."
    }
  ];
  var LEGISLATION_ITEMS = [
    {
      id: "cra_1964_equal",
      year: "1964",
      title: "Civil Rights Act \u2014 Schools & Employment",
      summary: "Enforced school desegregation (Title IV) and outlawed workplace discrimination (Title VII)."
    },
    {
      id: "cra_1964_public",
      year: "1964",
      title: "Civil Rights Act \u2014 Public Accommodations",
      summary: "Outlawed segregation in hotels, lunch counters, theaters, and public facilities nationwide (Title II)."
    },
    {
      id: "vra_1965",
      year: "1965",
      title: "1965 Voting Rights Act",
      summary: "Banned discriminatory literacy tests and authorized federal oversight to protect ballot access."
    }
  ];
  var LEGAL_CHAINS = [
    {
      id: "chain_brown_cra",
      precedentId: "brown_1954",
      clauseId: "clause_14th_equal",
      legislationId: "cra_1964_equal",
      explanation: 'Brown v. Board of Education used the 14th Amendment\u2019s Equal Protection Clause to overturn "separate but equal," laying the constitutional groundwork for the 1964 Civil Rights Act\u2019s school and workplace protections.'
    },
    {
      id: "chain_browder_public",
      precedentId: "browder_1956",
      clauseId: "clause_commerce_coalition",
      legislationId: "cra_1964_public",
      explanation: "Browder v. Gayle extended desegregation from schools to Montgomery\u2019s public buses; combined with sit-ins and Congress\u2019s Commerce Clause power, it led directly to Title II of the 1964 Civil Rights Act."
    },
    {
      id: "chain_smith_vra",
      precedentId: "smith_1944",
      clauseId: "clause_15th_voting",
      legislationId: "vra_1965",
      explanation: "Smith v. Allwright enforced the 15th Amendment against whites-only primaries, and decades of grassroots voter drives and marches culminated in the landmark 1965 Voting Rights Act."
    }
  ];

  // src/canvas/BoardRenderer.ts
  var BoardRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    images = {};
    loadedImages = {};
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.preloadImages();
      this.resize();
    }
    preloadImages() {
      const manifest = {
        titleMural: "assets/backgrounds/title_mural.png",
        mapBg: "assets/backgrounds/montgomery_map_bg.png",
        sedan: "assets/sprites/carpool_sedan.png",
        church: "assets/sprites/hub_church.png",
        seal: "assets/sprites/courthouse_seal.png"
      };
      for (const [key, src] of Object.entries(manifest)) {
        const img = new Image();
        img.onload = () => {
          this.loadedImages[key] = true;
        };
        img.src = src;
        this.images[key] = img;
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, Math.floor(rect.width || window.innerWidth));
      this.height = Math.max(240, Math.floor(rect.height || window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    getMapViewport() {
      const ws = document.getElementById("workspace");
      const panel = document.getElementById("side-panel");
      if (ws) {
        const wr = ws.getBoundingClientRect();
        if (wr.width > 0 && wr.height > 0) {
          const panelVisible = panel && !panel.classList.contains("hidden");
          if (panelVisible) {
            const pr = panel.getBoundingClientRect();
            const stacked = pr.width > wr.width * 0.85;
            if (stacked) {
              return {
                x: wr.left,
                y: wr.top,
                w: Math.max(200, wr.width),
                h: Math.max(120, pr.top - wr.top - 8)
              };
            }
            return {
              x: wr.left,
              y: wr.top,
              w: Math.max(200, pr.left - wr.left - 10),
              h: Math.max(140, wr.height)
            };
          }
          return { x: wr.left, y: wr.top, w: wr.width, h: wr.height };
        }
      }
      const isPortrait = this.width <= 720;
      const topPad = isPortrait ? 92 : 68;
      const rightReserve = isPortrait ? 12 : Math.min(372, this.width * 0.44);
      const bottomReserve = isPortrait ? this.height * 0.48 : 16;
      return {
        x: 12,
        y: topPad,
        w: Math.max(220, this.width - rightReserve - 18),
        h: Math.max(160, this.height - topPad - bottomReserve)
      };
    }
    hubToScreen(nx, ny) {
      const vp = this.getMapViewport();
      const u = (nx - 0.08) / 0.56;
      const v = (ny - 0.16) / 0.68;
      return {
        x: vp.x + Math.max(0.08, Math.min(0.92, u)) * vp.w,
        y: vp.y + Math.max(0.12, Math.min(0.88, v)) * vp.h
      };
    }
    hitTestHub(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const hitRadius = this.width <= 860 ? 40 : 46;
      for (const hub of MONTGOMERY_HUBS) {
        const pos = this.hubToScreen(hub.nx, hub.ny);
        const dx = x - pos.x;
        const dy = y - pos.y;
        if (dx * dx + dy * dy <= hitRadius * hitRadius) {
          return hub;
        }
      }
      return null;
    }
    render(snap) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.fillStyle = "#F4ECD8";
      ctx.fillRect(0, 0, this.width, this.height);
      if (snap.screen === "title") {
        this.renderTitleBackdrop(snap.time);
        return;
      }
      if (snap.phase === 1) {
        this.renderPhase1Map(snap);
      } else if (snap.phase === 2) {
        this.renderPhase2Stage(snap);
      } else {
        this.renderPhase3Backdrop(snap);
      }
      this.renderPaperFrame();
    }
    renderTitleBackdrop(time) {
      const ctx = this.ctx;
      if (this.loadedImages.titleMural) {
        this.drawCoverImage(this.images.titleMural, 0, 0, this.width, this.height, 0.92);
      }
      const ribbonY = this.height - 46;
      ctx.fillStyle = "rgba(31, 35, 38, 0.85)";
      ctx.fillRect(0, ribbonY, this.width, 46);
      ctx.strokeStyle = "#B6862C";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, ribbonY);
      ctx.lineTo(this.width, ribbonY);
      ctx.stroke();
      if (this.loadedImages.sedan) {
        const carW = 68;
        const carH = 34;
        const travel = time * 52 % (this.width + 120) - 60;
        ctx.drawImage(this.images.sedan, travel, ribbonY + 6, carW, carH);
      }
    }
    renderPhase1Map(snap) {
      const ctx = this.ctx;
      const vp = this.getMapViewport();
      if (this.loadedImages.mapBg) {
        this.drawCoverImage(this.images.mapBg, 0, 0, this.width, this.height, 0.88);
      }
      ctx.save();
      ctx.fillStyle = "rgba(244, 236, 216, 0.24)";
      ctx.fillRect(vp.x, vp.y, vp.w, vp.h);
      ctx.strokeStyle = "#1F2326";
      ctx.lineWidth = 2;
      ctx.strokeRect(vp.x, vp.y, vp.w, vp.h);
      if (vp.h >= 300 && vp.w >= 460) {
        ctx.fillStyle = "rgba(250, 245, 232, 0.92)";
        ctx.fillRect(vp.x + 10, vp.y + 10, Math.min(272, vp.w - 20), 42);
        ctx.strokeStyle = "#1F2326";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(vp.x + 10, vp.y + 10, Math.min(272, vp.w - 20), 42);
        ctx.fillStyle = "#23535B";
        ctx.font = "700 10px SpaceMono, monospace";
        ctx.fillText("MONTGOMERY DISPATCH GRID \u2022 1955\u201356", vp.x + 18, vp.y + 25);
        ctx.fillStyle = "#1F2326";
        ctx.font = "700 13px Spectral, Georgia, serif";
        ctx.fillText("Tap any hub to assign volunteer cars", vp.x + 18, vp.y + 43);
      }
      const downtown = this.hubToScreen(DOWNTOWN_DEST.nx, DOWNTOWN_DEST.ny);
      for (const hub of MONTGOMERY_HUBS) {
        const pos = this.hubToScreen(hub.nx, hub.ny);
        const assigned = snap.assignments[hub.id] || 0;
        const demand = snap.dayDemands[hub.id] || 0;
        const covered = assigned * 12 >= demand && demand > 0;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        const midX = (pos.x + downtown.x) * 0.5;
        const midY = (pos.y + downtown.y) * 0.5 - 14;
        ctx.quadraticCurveTo(midX, midY, downtown.x, downtown.y);
        ctx.setLineDash(assigned > 0 ? [10, 6] : [5, 7]);
        ctx.lineDashOffset = assigned > 0 ? -snap.time * 28 : 0;
        ctx.lineWidth = assigned > 0 ? 4 : 2.2;
        ctx.strokeStyle = covered ? "#2C7A4B" : assigned > 0 ? "#23535B" : "rgba(31, 35, 38, 0.45)";
        ctx.stroke();
        ctx.restore();
      }
      for (const car of snap.cars) {
        const hub = MONTGOMERY_HUBS.find((h) => h.id === car.hubId);
        if (!hub) continue;
        const start = this.hubToScreen(hub.nx, hub.ny);
        const end = downtown;
        const t = car.progress;
        const midX = (start.x + end.x) * 0.5;
        const midY = (start.y + end.y) * 0.5 - 14 + car.laneOffset;
        const inv = 1 - t;
        const cx = inv * inv * start.x + 2 * inv * t * midX + t * t * end.x;
        const cy = inv * inv * start.y + 2 * inv * t * midY + t * t * end.y;
        const tx = 2 * inv * (midX - start.x) + 2 * t * (end.x - midX);
        const ty = 2 * inv * (midY - start.y) + 2 * t * (end.y - midY);
        const angle = Math.atan2(ty, tx) + (car.direction < 0 ? Math.PI : 0);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        if (this.loadedImages.sedan) {
          ctx.drawImage(this.images.sedan, -22, -11, 44, 22);
        } else {
          ctx.fillStyle = "#23535B";
          ctx.fillRect(-14, -7, 28, 14);
        }
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = "#1F2326";
      ctx.beginPath();
      ctx.arc(downtown.x, downtown.y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#B6862C";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#FAF5E8";
      ctx.font = "700 10px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("WORK", downtown.x, downtown.y + 3);
      this.drawMapPill(downtown.x, downtown.y + 32, "DOWNTOWN SQUARE", "#1F2326", "#FAF5E8");
      ctx.restore();
      for (const hub of MONTGOMERY_HUBS) {
        const pos = this.hubToScreen(hub.nx, hub.ny);
        const assigned = snap.assignments[hub.id] || 0;
        const demand = snap.dayDemands[hub.id] || 0;
        const covered = assigned * 12 >= demand && demand > 0;
        const isHighlighted = snap.highlightedHubId === hub.id;
        const isHovered = snap.hoveredHubId === hub.id;
        if (isHighlighted || isHovered) {
          const pulse = 1 + Math.sin(snap.time * 5) * 0.14;
          ctx.save();
          ctx.strokeStyle = isHighlighted ? "#B6862C" : "#23535B";
          ctx.lineWidth = isHighlighted ? 4 : 2.5;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 30 * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = covered ? "#E7F4EC" : "#FAF5E8";
        ctx.strokeStyle = covered ? "#2C7A4B" : assigned > 0 ? "#23535B" : "#9B2C2C";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (hub.isMeetingHall && this.loadedImages.church) {
          ctx.drawImage(this.images.church, pos.x - 16, pos.y - 18, 32, 32);
        } else if (this.loadedImages.sedan) {
          ctx.drawImage(this.images.sedan, pos.x - 17, pos.y - 9, 34, 17);
        } else {
          ctx.fillStyle = "#1F2326";
          ctx.font = "700 11px SpaceMono, monospace";
          ctx.textAlign = "center";
          ctx.fillText("HUB", pos.x, pos.y + 4);
        }
        ctx.fillStyle = assigned > 0 ? "#23535B" : "#9B2C2C";
        ctx.beginPath();
        ctx.arc(pos.x + 18, pos.y - 17, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#FAF5E8";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#FAF5E8";
        ctx.font = "700 11px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${assigned}`, pos.x + 18, pos.y - 13);
        const label = `${hub.name.toUpperCase()} (${demand})`;
        this.drawMapPill(
          pos.x,
          pos.y + 36,
          label,
          covered ? "#2C7A4B" : "#FAF5E8",
          covered ? "#FAF5E8" : "#1F2326"
        );
        if (hub.isMeetingHall && snap.meetingScheduled) {
          this.drawMapPill(pos.x, pos.y - 34, "MEETING SET", "#B6862C", "#FFFDF7");
        }
        ctx.restore();
      }
      for (const n of snap.notices) {
        const pos = this.hubToScreen(n.nx, n.ny);
        const t = n.age / n.duration;
        const alpha = Math.max(0, 1 - t);
        ctx.save();
        ctx.globalAlpha = alpha;
        this.drawMapPill(pos.x, pos.y - 38 - t * 34, n.text, n.color, "#FAF5E8");
        ctx.restore();
      }
      ctx.restore();
    }
    renderPhase2Stage(snap) {
      const ctx = this.ctx;
      const isNarrow = this.width <= 860;
      const stageW = isNarrow ? this.width - 24 : this.width - Math.min(390, this.width * 0.45);
      const stageH = isNarrow ? this.height * 0.38 : this.height - 96;
      const sx = 14;
      const sy = isNarrow ? 88 : 74;
      if (this.loadedImages.mapBg) {
        this.drawCoverImage(this.images.mapBg, 0, 0, this.width, this.height, 0.22);
      }
      ctx.save();
      ctx.fillStyle = "rgba(250, 245, 232, 0.88)";
      ctx.fillRect(sx, sy, stageW, stageH);
      ctx.strokeStyle = "#1F2326";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, stageW, stageH);
      ctx.fillStyle = "#9B2C2C";
      ctx.font = "700 11px SpaceMono, monospace";
      ctx.fillText("PHASE II \u2022 NONVIOLENT STRATEGIC DISCIPLINE PATHWAY (1960\u20131963)", sx + 16, sy + 26);
      ctx.fillStyle = "#1F2326";
      ctx.font = "700 20px Spectral, Georgia, serif";
      ctx.fillText("From Youth Workshops to National Coalition", sx + 16, sy + 52);
      const nodeY = sy + stageH * 0.52;
      const padX = Math.max(54, stageW * 0.16);
      const stepSpan = (stageW - padX * 2) / 2;
      ctx.strokeStyle = "#1F2326";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx + padX, nodeY);
      ctx.lineTo(sx + padX + stepSpan * 2, nodeY);
      ctx.stroke();
      const progX = sx + padX + stepSpan * Math.min(2, snap.sitInIndex);
      ctx.strokeStyle = "#B6862C";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx + padX, nodeY);
      ctx.lineTo(progX, nodeY);
      ctx.stroke();
      SITIN_STAGES.forEach((stage, idx) => {
        const nx = sx + padX + stepSpan * idx;
        const done = idx < snap.sitInIndex;
        const current = idx === snap.sitInIndex;
        if (current) {
          const pulse = 1 + Math.sin(snap.time * 4) * 0.1;
          ctx.strokeStyle = "#B6862C";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(nx, nodeY, 34 * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = done ? "#2C7A4B" : current ? "#23535B" : "#E6DAC0";
        ctx.strokeStyle = "#1F2326";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(nx, nodeY, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = done || current ? "#FAF5E8" : "#1F2326";
        ctx.font = "700 14px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(done ? "\u2713" : `0${idx + 1}`, nx, nodeY + 5);
        ctx.fillStyle = "#1F2326";
        ctx.font = "700 12px Spectral, Georgia, serif";
        const shortTitle = idx === 0 ? "Roleplay Workshop" : idx === 1 ? "Lunch Counter Sit-In" : "Coalition & March";
        ctx.fillText(shortTitle, nx, nodeY + 46);
        ctx.fillStyle = "#4A4F54";
        ctx.font = "700 10px SpaceMono, monospace";
        ctx.fillText(stage.yearLabel, nx, nodeY + 62);
      });
      if (stageH > 220) {
        const barY = sy + stageH - 54;
        const barW = Math.min(200, (stageW - 60) / 3);
        const metrics = [
          { label: "PUBLIC SUPPORT", val: snap.publicSupport, col: "#23535B" },
          { label: "MORAL COALITION", val: snap.moralCoalition, col: "#B6862C" },
          { label: "DISCIPLINE", val: snap.disciplineScore, col: "#2C7A4B" }
        ];
        metrics.forEach((m, i) => {
          const bx = sx + 16 + i * (barW + 14);
          ctx.textAlign = "left";
          ctx.fillStyle = "#1F2326";
          ctx.font = "700 10px SpaceMono, monospace";
          ctx.fillText(`${m.label}: ${m.val}%`, bx, barY);
          ctx.fillStyle = "#E6DAC0";
          ctx.fillRect(bx, barY + 6, barW, 12);
          ctx.fillStyle = m.col;
          ctx.fillRect(bx, barY + 6, barW * Math.max(0, Math.min(100, m.val)) / 100, 12);
          ctx.strokeStyle = "#1F2326";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, barY + 6, barW, 12);
        });
      }
      ctx.restore();
    }
    renderPhase3Backdrop(snap) {
      const ctx = this.ctx;
      if (this.loadedImages.titleMural) {
        this.drawCoverImage(this.images.titleMural, 0, 0, this.width, this.height, 0.2);
      }
      if (this.loadedImages.seal) {
        const size = Math.min(this.width, this.height) * 0.42;
        ctx.save();
        ctx.globalAlpha = 0.14;
        ctx.drawImage(
          this.images.seal,
          (this.width - size) * 0.5,
          (this.height - size) * 0.5,
          size,
          size
        );
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = "rgba(182, 134, 44, 0.16)";
      ctx.lineWidth = 1;
      const step = 48;
      for (let x = 0; x < this.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }
      for (let y = 0; y < this.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
        ctx.stroke();
      }
      if (snap.linkedChainCount > 0) {
        ctx.fillStyle = "rgba(44, 122, 75, 0.08)";
        ctx.fillRect(0, 0, this.width, this.height);
      }
      ctx.restore();
    }
    renderPaperFrame() {
      const ctx = this.ctx;
      ctx.save();
      ctx.strokeStyle = "rgba(31, 35, 38, 0.25)";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, this.width - 6, this.height - 6);
      ctx.restore();
    }
    drawMapPill(cx, cy, text, bg, fg) {
      const ctx = this.ctx;
      ctx.save();
      ctx.font = "700 10.5px SpaceMono, monospace";
      const w = ctx.measureText(text).width + 14;
      const h = 20;
      ctx.fillStyle = bg;
      ctx.strokeStyle = "#1F2326";
      ctx.lineWidth = 1.5;
      ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
      ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, cx, cy + 0.5);
      ctx.restore();
    }
    drawCoverImage(img, x, y, w, h, alpha) {
      const ctx = this.ctx;
      const iw = img.naturalWidth || 1;
      const ih = img.naturalHeight || 1;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = x + (w - dw) * 0.5;
      const dy = y + (h - dh) * 0.5;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    }
  };

  // src/game/GameController.ts
  var SAVE_KEY = "boycott_to_ballot_run_v1";
  var HIGH_SCORE_KEY = "boycott_to_ballot_high_score";
  var COMMUTERS_PER_CAR = 12;
  var GameController = class {
    canvas;
    renderer;
    sound;
    // DOM elements
    titleScreen = document.getElementById("title-screen");
    topHud = document.getElementById("top-hud");
    timelinePills = document.getElementById("timeline-pills");
    statStrip = document.getElementById("stat-strip");
    sidePanel = document.getElementById("side-panel");
    legalBoardUi = document.getElementById("legal-board-ui");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutTag = document.getElementById("tut-tag");
    tutText = document.getElementById("tut-text");
    btnTutNext = document.getElementById("btn-tut-next");
    btnStart = document.getElementById("btn-start");
    btnContinue = document.getElementById("btn-continue");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    btnRestartHud = document.getElementById("btn-restart-hud");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalKicker = document.getElementById("modal-kicker");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalFooter = document.getElementById("modal-footer");
    // Game state
    screen = "title";
    phase = 1;
    dayIndex = 0;
    gas = 9;
    morale = 80;
    totalDrivers = 4;
    assignments = {};
    meetingScheduled = false;
    daysCoveredTotal = 0;
    daysMissedStreak = 0;
    sitInIndex = 0;
    publicSupport = 52;
    moralCoalition = 48;
    disciplineScore = 60;
    selectedPrecedentId = null;
    selectedClauseId = null;
    selectedLegislationId = null;
    linkedChainIds = [];
    score = 0;
    highScore = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    tutorialStep = 0;
    // 0=off, 1..3 active tutorial steps
    tutorialDone = false;
    // Animation & runtime
    time = 0;
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    hoveredHubId = null;
    dispatchingAnim = 0;
    cars = [];
    notices = [];
    nextNoticeId = 1;
    modalQueue = [];
    modalOpen = false;
    savedRun = null;
    unsubscribeAutoSave = null;
    constructor(canvas) {
      this.canvas = canvas;
      this.renderer = new BoardRenderer(canvas);
      this.sound = new SoundController();
      this.bindEvents();
      this.registerWindowHandle();
    }
    async init() {
      await this.sound.init();
      this.updateMuteLabel();
      try {
        const savedHigh = await loadState(HIGH_SCORE_KEY, 0);
        this.highScore = Number.isFinite(savedHigh) ? savedHigh : 0;
        const saved = await loadState(SAVE_KEY, null);
        if (saved && typeof saved === "object" && saved.schemaVersion === 1) {
          this.savedRun = saved;
          this.btnContinue.classList.remove("hidden");
        }
      } catch {
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => {
          if (this.screen !== "playing") return {};
          return {
            [HIGH_SCORE_KEY]: Math.max(this.highScore, this.score),
            [SAVE_KEY]: this.buildSaveSnapshot()
          };
        },
        { intervalMs: 12e3 }
      );
      this.startLoop();
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        phase: this.phase,
        dayIndex: this.dayIndex,
        gas: this.gas,
        morale: this.morale,
        totalDrivers: this.totalDrivers,
        publicSupport: this.publicSupport,
        moralCoalition: this.moralCoalition,
        disciplineScore: this.disciplineScore,
        score: this.score,
        sitInIndex: this.sitInIndex,
        linkedChainIds: [...this.linkedChainIds],
        seenConcepts: Array.from(this.seenConcepts),
        tutorialDone: this.tutorialDone,
        daysCoveredTotal: this.daysCoveredTotal,
        daysMissedStreak: this.daysMissedStreak
      };
    }
    persistCheckpoint() {
      this.highScore = Math.max(this.highScore, this.score);
      void saveState(HIGH_SCORE_KEY, this.highScore);
      if (this.screen === "playing") {
        void saveState(SAVE_KEY, this.buildSaveSnapshot());
      }
    }
    registerWindowHandle() {
      const controller = this;
      const handle = {
        get state() {
          return {
            screen: controller.screen,
            phase: controller.phase,
            score: controller.score,
            lives: Math.max(0, 2 - controller.daysMissedStreak),
            gas: controller.gas,
            morale: controller.morale,
            totalDrivers: controller.totalDrivers,
            dayIndex: controller.dayIndex,
            sitInIndex: controller.sitInIndex,
            linkedCount: controller.linkedChainIds.length,
            publicSupport: controller.publicSupport,
            moralCoalition: controller.moralCoalition,
            tutorialStep: controller.tutorialStep,
            modalOpen: controller.modalOpen,
            player: {
              phase: controller.phase,
              driversAssigned: controller.getAssignedDriverCount(),
              meetingScheduled: controller.meetingScheduled
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            controller.step(dt);
          }
          controller.renderFrame();
        },
        pause() {
          controller.paused = true;
        },
        resume() {
          controller.paused = false;
        }
      };
      window.game = handle;
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      this.btnStart.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("stamp");
        this.startNewGame();
      });
      this.btnContinue.addEventListener("click", () => {
        if (!this.savedRun) return;
        this.sound.unlockAndStartBgm();
        this.sound.play("paper");
        this.restoreSavedGame(this.savedRun);
      });
      this.btnGlossary.addEventListener("click", () => {
        this.sound.play("paper");
        this.openGlossaryModal();
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteLabel();
      });
      this.btnRestartHud.addEventListener("click", () => {
        this.sound.play("click");
        this.showModal({
          kicker: "CONFIRM RESTART",
          title: "Restart Chronicle from 1955?",
          bodyHtml: "<p>Starting over resets your current carpool dispatch, sit-in coalition, and legal strategy progress back to Day 1 in Montgomery.</p>",
          buttons: [
            {
              label: "Cancel",
              onClick: () => this.closeModal()
            },
            {
              label: "Restart Now",
              variant: "crimson",
              onClick: () => {
                this.closeModal();
                this.startNewGame();
              }
            }
          ]
        });
      });
      this.btnTutNext.addEventListener("click", () => {
        this.sound.play("click");
        this.advanceTutorial(true);
      });
      this.canvas.addEventListener("pointermove", (ev) => {
        if (this.screen !== "playing" || this.phase !== 1 || this.modalOpen) {
          this.hoveredHubId = null;
          this.canvas.style.cursor = "default";
          return;
        }
        const hit = this.renderer.hitTestHub(ev.clientX, ev.clientY);
        this.hoveredHubId = hit ? hit.id : null;
        this.canvas.style.cursor = hit ? "pointer" : "default";
      });
      this.canvas.addEventListener("pointerdown", (ev) => {
        this.sound.unlockAndStartBgm();
        if (this.screen !== "playing" || this.phase !== 1 || this.modalOpen) return;
        const hit = this.renderer.hitTestHub(ev.clientX, ev.clientY);
        if (hit) {
          this.adjustHubDriver(hit.id, 1);
        }
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "m" || ev.key === "M") {
          this.sound.toggleMute();
          this.updateMuteLabel();
          return;
        }
        if (this.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          this.sound.unlockAndStartBgm();
          this.sound.play("stamp");
          this.startNewGame();
          return;
        }
        if (this.modalOpen && (ev.key === "Enter" || ev.key === "Escape")) {
          const firstBtn = this.modalFooter.querySelector("button");
          if (firstBtn) firstBtn.click();
          return;
        }
        if (this.screen === "playing" && this.phase === 1 && !this.modalOpen) {
          if (ev.key === "1") this.adjustHubDriver("oak_park", 1);
          if (ev.key === "2") this.adjustHubDriver("centennial_hill", 1);
          if (ev.key === "3") this.adjustHubDriver("west_side", 1);
          if (ev.key === "4") this.adjustHubDriver("holt_street", 1);
          if (ev.key === "Enter") this.dispatchDay();
        }
      });
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.sound.isMuted() ? "Sound: Off" : "Sound: On";
    }
    startNewGame() {
      void deleteState(SAVE_KEY);
      this.savedRun = null;
      this.btnContinue.classList.add("hidden");
      this.screen = "playing";
      this.phase = 1;
      this.dayIndex = 0;
      this.gas = 9;
      this.morale = 82;
      this.totalDrivers = 4;
      this.assignments = {};
      this.meetingScheduled = false;
      this.daysCoveredTotal = 0;
      this.daysMissedStreak = 0;
      this.sitInIndex = 0;
      this.publicSupport = 52;
      this.moralCoalition = 48;
      this.disciplineScore = 60;
      this.selectedPrecedentId = null;
      this.selectedClauseId = null;
      this.selectedLegislationId = null;
      this.linkedChainIds = [];
      this.score = 0;
      this.seenConcepts.clear();
      this.tutorialDone = false;
      this.tutorialStep = 1;
      this.modalQueue = [];
      this.closeModal();
      this.titleScreen.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.rebuildCars();
      this.renderAllUI();
      this.persistCheckpoint();
    }
    restoreSavedGame(save) {
      this.screen = "playing";
      this.phase = save.phase;
      this.dayIndex = Math.max(0, Math.min(BOYCOTT_DAYS.length - 1, save.dayIndex));
      this.gas = Math.max(0, save.gas);
      this.morale = Math.max(10, Math.min(100, save.morale));
      this.totalDrivers = Math.max(3, save.totalDrivers);
      this.publicSupport = save.publicSupport;
      this.moralCoalition = save.moralCoalition;
      this.disciplineScore = save.disciplineScore;
      this.score = save.score;
      this.sitInIndex = Math.max(0, Math.min(SITIN_STAGES.length - 1, save.sitInIndex));
      this.linkedChainIds = Array.isArray(save.linkedChainIds) ? [...save.linkedChainIds] : [];
      this.seenConcepts = new Set(save.seenConcepts || []);
      this.tutorialDone = Boolean(save.tutorialDone);
      this.tutorialStep = this.tutorialDone ? 0 : 1;
      this.daysCoveredTotal = save.daysCoveredTotal || 0;
      this.daysMissedStreak = save.daysMissedStreak || 0;
      this.assignments = {};
      this.meetingScheduled = false;
      this.titleScreen.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.rebuildCars();
      this.renderAllUI();
    }
    getAssignedDriverCount() {
      let total = this.meetingScheduled ? 1 : 0;
      for (const v of Object.values(this.assignments)) {
        total += v;
      }
      return total;
    }
    getRemainingDrivers() {
      return Math.max(0, this.totalDrivers - this.getAssignedDriverCount());
    }
    getPlannedGasCost() {
      let cars = 0;
      for (const v of Object.values(this.assignments)) {
        cars += v;
      }
      return cars;
    }
    adjustHubDriver(hubId, delta) {
      if (this.phase !== 1 || this.screen !== "playing") return;
      const current = this.assignments[hubId] || 0;
      if (delta > 0) {
        if (this.getRemainingDrivers() <= 0) {
          this.sound.play("alert");
          this.spawnNotice("NO DRIVERS LEFT", hubId, "#9B2C2C");
          return;
        }
        if (this.getPlannedGasCost() + 1 > this.gas) {
          this.sound.play("alert");
          this.spawnNotice("LOW GAS \u2014 USE CO-OP", hubId, "#9B2C2C");
          return;
        }
        if (current >= 2) {
          this.sound.play("click");
          return;
        }
        this.assignments[hubId] = current + 1;
        this.sound.play("dispatch");
        this.spawnNotice("+1 CARPOOL ASSIGNED", hubId, "#23535B");
        if (this.tutorialStep === 1 && hubId === "oak_park") {
          this.advanceTutorial(false);
          this.triggerConceptIfNew("carpool_grid");
        } else if (this.tutorialStep === 1) {
          this.triggerConceptIfNew("carpool_grid");
        }
      } else if (delta < 0 && current > 0) {
        this.assignments[hubId] = current - 1;
        this.sound.play("click");
      }
      this.rebuildCars();
      this.renderAllUI();
    }
    toggleMeeting() {
      if (this.phase !== 1 || this.screen !== "playing") return;
      if (this.meetingScheduled) {
        this.meetingScheduled = false;
        this.sound.play("click");
      } else {
        if (this.getRemainingDrivers() <= 0) {
          this.sound.play("alert");
          this.spawnNotice("NEED 1 FREE DRIVER", "holt_street", "#9B2C2C");
          return;
        }
        this.meetingScheduled = true;
        this.sound.play("paper");
        this.spawnNotice("MEETING SCHEDULED", "holt_street", "#B6862C");
        this.triggerConceptIfNew("community_meetings");
      }
      this.renderAllUI();
    }
    runGasCoop() {
      if (this.phase !== 1 || this.screen !== "playing") return;
      if (this.morale < 12) {
        this.sound.play("alert");
        return;
      }
      this.morale = Math.max(5, this.morale - 10);
      this.gas += 3;
      this.sound.play("stamp");
      this.spawnNotice("+3 GAS CO-OP", "holt_street", "#B6862C");
      this.triggerConceptIfNew("gas_rationing");
      this.renderAllUI();
    }
    dispatchDay() {
      if (this.phase !== 1 || this.screen !== "playing") return;
      const day = BOYCOTT_DAYS[this.dayIndex];
      const gasSpent = this.getPlannedGasCost();
      if (gasSpent === 0 && !this.meetingScheduled) {
        this.sound.play("alert");
        this.spawnNotice("ASSIGN AT LEAST 1 CAR", "oak_park", "#9B2C2C");
        return;
      }
      if (this.tutorialStep > 0) {
        this.tutorialStep = 0;
        this.tutorialDone = true;
      }
      let totalDemand = 0;
      let totalCovered = 0;
      for (const hub of MONTGOMERY_HUBS) {
        const demand = day.demands[hub.id] || 0;
        const assigned = this.assignments[hub.id] || 0;
        totalDemand += demand;
        totalCovered += Math.min(demand, assigned * COMMUTERS_PER_CAR);
      }
      const coveragePct = totalDemand > 0 ? Math.round(totalCovered / totalDemand * 100) : 100;
      this.gas = Math.max(0, this.gas - gasSpent + 2 + day.gasBonus);
      let moraleDelta = 0;
      let meetingNote = "";
      if (coveragePct >= 75) {
        moraleDelta += 8;
        this.daysMissedStreak = 0;
        this.daysCoveredTotal += 1;
        this.score += 120 + coveragePct;
      } else if (coveragePct >= 50) {
        moraleDelta -= 4;
        this.daysMissedStreak = 0;
        this.daysCoveredTotal += 1;
        this.score += 70 + Math.round(coveragePct * 0.5);
      } else {
        moraleDelta -= 18;
        this.daysMissedStreak += 1;
        this.score += 20;
      }
      if (this.meetingScheduled) {
        moraleDelta += 18;
        this.totalDrivers = Math.min(7, this.totalDrivers + 1);
        meetingNote = '<div class="modal-callout"><strong>Holt Street Community Meeting</strong>Neighbors rallied together! Morale rose by +18 and 1 new Volunteer Driver joined your dispatch roster.</div>';
      }
      this.morale = Math.max(0, Math.min(100, this.morale + moraleDelta));
      this.dispatchingAnim = 1;
      this.sound.play(coveragePct >= 50 ? "milestone" : "alert");
      this.assignments = {};
      this.meetingScheduled = false;
      this.rebuildCars();
      if (this.morale <= 0 || this.daysMissedStreak >= 2) {
        this.triggerGameOver(
          this.morale <= 0 ? "Community Morale dropped to 0%. Regular Community Meetings at Holt Street Hall help keep neighbors encouraged during long boycotts." : "Too many commuters were left stranded two shifts in a row. Try spreading volunteer cars across the busiest hubs and using the Gas Co-op when fuel runs low."
        );
        return;
      }
      const isLastDay = this.dayIndex >= BOYCOTT_DAYS.length - 1;
      const summaryHtml = `
      <div class="summary-grid">
        <div class="summary-stat"><div class="s-label">Commuters Covered</div><div class="s-val">${coveragePct}%</div></div>
        <div class="summary-stat"><div class="s-label">Morale Change</div><div class="s-val">${moraleDelta >= 0 ? "+" : ""}${moraleDelta}%</div></div>
        <div class="summary-stat"><div class="s-label">Gas Remaining</div><div class="s-val">${this.gas}</div></div>
        <div class="summary-stat"><div class="s-label">Active Drivers</div><div class="s-val">${this.totalDrivers}</div></div>
      </div>
      <p>${coveragePct >= 75 ? "Strong neighborhood coordination! Residents reached work on time and proved the boycott could hold steady." : coveragePct >= 50 ? "Steady effort\u2014most commuters reached downtown, though a few neighborhoods needed extra rides." : "Many riders had to walk long miles today. Keep coverage above 50% on the next shift to protect boycott momentum."}</p>
      ${meetingNote}
    `;
      this.showModal({
        kicker: `DAY ${day.dayNumber} DISPATCH REPORT \u2022 ${day.dateLabel}`,
        title: isLastDay ? "381 Days Complete \u2014 Buses Integrated!" : `${day.headline}`,
        bodyHtml: summaryHtml,
        buttons: [
          {
            label: isLastDay ? "Advance to Phase II (1960)" : "Next Milestone Day",
            variant: "primary",
            onClick: () => {
              this.closeModal();
              if (isLastDay) {
                this.enterPhase2();
              } else {
                this.dayIndex += 1;
                const nextDay = BOYCOTT_DAYS[this.dayIndex];
                this.renderAllUI();
                this.persistCheckpoint();
                if (nextDay.conceptTrigger) {
                  this.triggerConceptIfNew(nextDay.conceptTrigger);
                }
              }
            }
          }
        ]
      });
      this.renderAllUI();
    }
    enterPhase2() {
      this.phase = 2;
      this.sitInIndex = 0;
      this.score += 250;
      this.sound.play("milestone");
      this.renderAllUI();
      this.persistCheckpoint();
      this.triggerConceptIfNew("nonviolent_discipline");
    }
    chooseSitInOption(choice) {
      if (this.phase !== 2 || this.screen !== "playing") return;
      this.publicSupport = Math.max(10, Math.min(100, this.publicSupport + choice.supportDelta));
      this.moralCoalition = Math.max(10, Math.min(100, this.moralCoalition + choice.coalitionDelta));
      this.disciplineScore = Math.max(10, Math.min(100, this.disciplineScore + choice.disciplineDelta));
      this.score += choice.isOptimal ? 220 : 110;
      this.sound.play(choice.isOptimal ? "stamp" : "paper");
      const isLastStage = this.sitInIndex >= SITIN_STAGES.length - 1;
      const bodyHtml = `
      <div class="summary-grid">
        <div class="summary-stat"><div class="s-label">Public Support</div><div class="s-val">${choice.supportDelta >= 0 ? "+" : ""}${choice.supportDelta}%</div></div>
        <div class="summary-stat"><div class="s-label">Moral Coalition</div><div class="s-val">${choice.coalitionDelta >= 0 ? "+" : ""}${choice.coalitionDelta}%</div></div>
      </div>
      <p>${choice.feedbackBody}</p>
      <div class="modal-callout"><strong>Chronicler\u2019s Note</strong>Nonviolent campaigns relied on preparation, clear roles, and calm dignity to build broad public trust.</div>
    `;
      this.showModal({
        kicker: `PHASE II OUTCOME \u2022 ${choice.toolTag.toUpperCase()}`,
        title: choice.feedbackTitle,
        bodyHtml,
        buttons: [
          {
            label: isLastStage ? "Advance to Phase III (Courts to Congress)" : "Next Strategic Step",
            variant: "primary",
            onClick: () => {
              this.closeModal();
              if (isLastStage) {
                this.enterPhase3();
              } else {
                this.sitInIndex += 1;
                const nextStage = SITIN_STAGES[this.sitInIndex];
                this.renderAllUI();
                this.persistCheckpoint();
                if (nextStage.conceptTrigger) {
                  this.triggerConceptIfNew(nextStage.conceptTrigger);
                }
              }
            }
          }
        ]
      });
      this.renderAllUI();
    }
    enterPhase3() {
      this.phase = 3;
      this.selectedPrecedentId = null;
      this.selectedClauseId = null;
      this.selectedLegislationId = null;
      this.score += 250;
      this.sound.play("milestone");
      this.renderAllUI();
      this.persistCheckpoint();
      this.triggerConceptIfNew("legal_precedent");
    }
    selectLegalItem(col, id) {
      if (this.phase !== 3 || this.screen !== "playing") return;
      if (this.isLegalItemLinked(col, id)) return;
      this.sound.play("paper");
      if (col === "precedent") {
        this.selectedPrecedentId = this.selectedPrecedentId === id ? null : id;
      } else if (col === "clause") {
        this.selectedClauseId = this.selectedClauseId === id ? null : id;
      } else {
        this.selectedLegislationId = this.selectedLegislationId === id ? null : id;
      }
      this.renderAllUI();
    }
    isLegalItemLinked(col, id) {
      for (const chainId of this.linkedChainIds) {
        const chain = LEGAL_CHAINS.find((c) => c.id === chainId);
        if (!chain) continue;
        if (col === "precedent" && chain.precedentId === id) return true;
        if (col === "clause" && chain.clauseId === id) return true;
        if (col === "legislation" && chain.legislationId === id) return true;
      }
      return false;
    }
    attemptLegalLink() {
      if (!this.selectedPrecedentId || !this.selectedClauseId || !this.selectedLegislationId) {
        this.sound.play("alert");
        return;
      }
      const match = LEGAL_CHAINS.find(
        (c) => c.precedentId === this.selectedPrecedentId && c.clauseId === this.selectedClauseId && c.legislationId === this.selectedLegislationId
      );
      if (match) {
        this.linkedChainIds.push(match.id);
        this.selectedPrecedentId = null;
        this.selectedClauseId = null;
        this.selectedLegislationId = null;
        this.score += 300;
        this.sound.play("milestone");
        const allDone = this.linkedChainIds.length >= LEGAL_CHAINS.length;
        this.showModal({
          kicker: "PRECEDENT LINKED \u2022 LEGAL CHAIN VERIFIED",
          title: allDone ? "Historic Arc Complete (1955\u20131965)!" : "Constitutional Bridge Verified!",
          bodyHtml: `
          <p>${match.explanation}</p>
          <div class="modal-callout"><strong>Real-World Civic Lesson</strong>Court rulings, Constitutional Amendments, and grassroots marches worked together to transform local courage into federal law.</div>
        `,
          buttons: [
            {
              label: allDone ? "View Victory Chronicle" : "Continue Linking",
              variant: "primary",
              onClick: () => {
                this.closeModal();
                if (allDone) {
                  this.triggerVictory();
                } else {
                  this.renderAllUI();
                  this.persistCheckpoint();
                }
              }
            }
          ]
        });
        this.renderAllUI();
      } else {
        this.sound.play("alert");
        this.score = Math.max(0, this.score - 25);
        this.showModal({
          kicker: "CHECK THE LEGAL CHAIN",
          title: "Not Quite a Match \u2014 Try Another Link",
          bodyHtml: `
          <p>Look closely at what each court case addressed:</p>
          <ul>
            <li><strong>Brown v. Board (1954)</strong> used the <strong>14th Amendment</strong> to challenge school & workplace inequality.</li>
            <li><strong>Browder v. Gayle (1956)</strong> ended segregated public transit and helped inspire the <strong>Public Accommodations</strong> protections.</li>
            <li><strong>Smith v. Allwright (1944)</strong> used the <strong>15th Amendment</strong> to protect voting rights, culminating in the <strong>1965 Voting Rights Act</strong>.</li>
          </ul>
        `,
          buttons: [
            {
              label: "Adjust Selection",
              variant: "brass",
              onClick: () => this.closeModal()
            }
          ]
        });
      }
    }
    triggerVictory() {
      this.screen = "victory";
      this.highScore = Math.max(this.highScore, this.score);
      void saveState(HIGH_SCORE_KEY, this.highScore);
      void deleteState(SAVE_KEY);
      this.sound.play("milestone");
      this.renderAllUI();
      const rank = this.score >= 2100 ? "Gold Civic Chronicler" : this.score >= 1600 ? "Silver Civic Chronicler" : "Bronze Civic Chronicler";
      this.showModal({
        kicker: "1955\u20131965 CHRONICLE COMPLETE",
        title: `Victory: ${rank}`,
        bodyHtml: `
        <p>You guided the movement from neighborhood carpool manifests in Montgomery through disciplined youth sit-ins to the 1964 Civil Rights Act and 1965 Voting Rights Act.</p>
        <div class="summary-grid">
          <div class="summary-stat"><div class="s-label">Final Score</div><div class="s-val">${this.score}</div></div>
          <div class="summary-stat"><div class="s-label">Best Score</div><div class="s-val">${this.highScore}</div></div>
          <div class="summary-stat"><div class="s-label">Moral Coalition</div><div class="s-val">${this.moralCoalition}%</div></div>
          <div class="summary-stat"><div class="s-label">Legal Chains</div><div class="s-val">${this.linkedChainIds.length}/3</div></div>
        </div>
        <div class="modal-callout"><strong>For Students & Families</strong>Every major breakthrough depended on everyday people organizing logistics, practicing calm discipline, and using constitutional law together.</div>
      `,
        buttons: [
          {
            label: "Review Glossary",
            onClick: () => {
              this.closeModal();
              this.openGlossaryModal();
            }
          },
          {
            label: "Play Again",
            variant: "primary",
            onClick: () => {
              this.closeModal();
              this.startNewGame();
            }
          }
        ]
      });
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      void deleteState(SAVE_KEY);
      this.sound.play("alert");
      this.renderAllUI();
      this.showModal({
        kicker: "CAMPAIGN STALLED \u2022 1955\u20131956",
        title: "The Carpool Network Needs Reorganization",
        bodyHtml: `
        <p>${reason}</p>
        <div class="modal-callout"><strong>Organizing Tip</strong>Balance your volunteer drivers across the highest-demand hubs, trade a little Morale at the Gas Co-op before fuel hits zero, and schedule a Community Meeting at Holt Street Hall to recruit extra drivers!</div>
      `,
        buttons: [
          {
            label: "Restart Chronicle",
            variant: "primary",
            onClick: () => {
              this.closeModal();
              this.startNewGame();
            }
          }
        ]
      });
    }
    triggerConceptIfNew(id) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      const note = CONCEPTS[id];
      this.sound.play("paper");
      this.showModal({
        kicker: `FIELD NOTE UNLOCKED \u2022 ${note.eraTag}`,
        title: note.term,
        bodyHtml: `
        <p><strong>Plain-Language Meaning:</strong> ${note.plainDefinition}</p>
        <p><strong>Why It Mattered:</strong> ${note.whyItMattered}</p>
        <div class="modal-callout"><strong>Real-World Civic Tool</strong>${note.realWorldTool}</div>
      `,
        buttons: [
          {
            label: "Got It \u2014 Continue",
            variant: "primary",
            onClick: () => this.closeModal()
          }
        ]
      });
    }
    openGlossaryModal() {
      const items = Object.values(CONCEPTS).map((c) => {
        const unlocked = this.seenConcepts.has(c.id);
        return `
          <div class="glossary-item">
            <div style="font-family: SpaceMono, monospace; font-size: 10.5px; color: var(--teal);">${c.eraTag} ${unlocked ? "\u2022 UNLOCKED" : "\u2022 PREVIEW"}</div>
            <div style="font-weight: 700; font-size: 16px; margin: 2px 0;">${c.term}</div>
            <div style="font-size: 14px; color: var(--ink-muted);">${c.plainDefinition}</div>
          </div>
        `;
      }).join("");
      this.showModal({
        kicker: "K\u201312 & FAMILY REFERENCE",
        title: "Chronicler\u2019s Civic Glossary",
        bodyHtml: items,
        buttons: [
          {
            label: "Close Glossary",
            variant: "primary",
            onClick: () => this.closeModal()
          }
        ]
      });
    }
    advanceTutorial(fromButton) {
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        if (fromButton) {
          this.triggerConceptIfNew("carpool_grid");
        }
      } else if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      } else {
        this.tutorialStep = 0;
        this.tutorialDone = true;
      }
      this.renderAllUI();
    }
    showModal(spec) {
      if (this.modalOpen) {
        this.modalQueue.push(spec);
        return;
      }
      this.presentModal(spec);
    }
    presentModal(spec) {
      this.modalOpen = true;
      this.modalKicker.textContent = spec.kicker;
      this.modalTitle.textContent = spec.title;
      this.modalBody.innerHTML = spec.bodyHtml;
      this.modalFooter.innerHTML = "";
      for (const b of spec.buttons) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn ${b.variant && b.variant !== "default" ? `btn-${b.variant}` : ""}`;
        btn.textContent = b.label;
        btn.addEventListener("click", () => {
          this.sound.play("click");
          b.onClick();
        });
        this.modalFooter.appendChild(btn);
      }
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      this.modalOpen = false;
      this.modalBackdrop.classList.add("hidden");
      if (this.modalQueue.length > 0) {
        const next = this.modalQueue.shift();
        this.presentModal(next);
      }
    }
    spawnNotice(text, hubId, color) {
      const hub = MONTGOMERY_HUBS.find((h) => h.id === hubId) || MONTGOMERY_HUBS[0];
      this.notices.push({
        id: this.nextNoticeId++,
        text,
        nx: hub.nx,
        ny: hub.ny,
        color,
        age: 0,
        duration: 1.5
      });
    }
    rebuildCars() {
      const nextCars = [];
      for (const hub of MONTGOMERY_HUBS) {
        const count = this.assignments[hub.id] || 0;
        for (let i = 0; i < count; i++) {
          nextCars.push({
            hubId: hub.id,
            progress: (i * 0.45 + 0.12) % 1,
            direction: i % 2 === 0 ? 1 : -1,
            speed: 0.22 + i * 0.05,
            laneOffset: i === 0 ? -6 : 8
          });
        }
      }
      this.cars = nextCars;
    }
    renderAllUI() {
      if (this.screen === "title") {
        this.topHud.classList.add("hidden");
        this.sidePanel.classList.add("hidden");
        this.legalBoardUi.classList.add("hidden");
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.renderTopHud();
      this.renderTutorialBanner();
      if (this.phase === 1) {
        this.legalBoardUi.classList.add("hidden");
        this.sidePanel.classList.remove("hidden");
        this.sidePanel.classList.remove("wide-panel");
        this.renderPhase1Panel();
      } else if (this.phase === 2) {
        this.legalBoardUi.classList.add("hidden");
        this.sidePanel.classList.remove("hidden");
        this.sidePanel.classList.remove("wide-panel");
        this.renderPhase2Panel();
      } else {
        this.sidePanel.classList.add("hidden");
        this.legalBoardUi.classList.remove("hidden");
        this.renderPhase3Board();
      }
    }
    renderTopHud() {
      const phases = [
        { id: 1, label: "I. 1955 Carpool" },
        { id: 2, label: "II. 1960 Sit-Ins" },
        { id: 3, label: "III. 1964\u201365 Laws" }
      ];
      this.timelinePills.innerHTML = phases.map((p) => {
        const cls = p.id === this.phase ? "active" : p.id < this.phase ? "done" : "";
        return `<span class="era-pill ${cls}">${p.id < this.phase ? "\u2713 " : ""}${p.label}</span>`;
      }).join("");
      if (this.phase === 1) {
        const day = BOYCOTT_DAYS[this.dayIndex];
        const gasWarn = this.gas <= 2 ? "warn" : "";
        const moraleWarn = this.morale <= 35 ? "warn" : "";
        this.statStrip.innerHTML = `
        <div class="stat-badge"><span class="label">Day</span><span class="val">${day.dayNumber}/381</span></div>
        <div class="stat-badge ${gasWarn}"><span class="label">Gas</span><span class="val">${this.gas}</span></div>
        <div class="stat-badge ${moraleWarn}"><span class="label">Morale</span><span class="val">${this.morale}%</span></div>
        <div class="stat-badge"><span class="label">Drivers</span><span class="val">${this.getRemainingDrivers()}/${this.totalDrivers}</span></div>
        <div class="stat-badge"><span class="label">Score</span><span class="val">${this.score}</span></div>
      `;
      } else if (this.phase === 2) {
        this.statStrip.innerHTML = `
        <div class="stat-badge"><span class="label">Step</span><span class="val">${this.sitInIndex + 1}/3</span></div>
        <div class="stat-badge"><span class="label">Support</span><span class="val">${this.publicSupport}%</span></div>
        <div class="stat-badge"><span class="label">Coalition</span><span class="val">${this.moralCoalition}%</span></div>
        <div class="stat-badge"><span class="label">Score</span><span class="val">${this.score}</span></div>
      `;
      } else {
        this.statStrip.innerHTML = `
        <div class="stat-badge"><span class="label">Linked Chains</span><span class="val">${this.linkedChainIds.length}/3</span></div>
        <div class="stat-badge"><span class="label">Coalition</span><span class="val">${this.moralCoalition}%</span></div>
        <div class="stat-badge"><span class="label">Score</span><span class="val">${this.score}</span></div>
      `;
      }
    }
    renderTutorialBanner() {
      if (this.phase !== 1 || this.tutorialStep === 0 || this.screen !== "playing") {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      const verb = isTouch ? "Tap" : "Click";
      if (this.tutorialStep === 1) {
        this.tutTag.textContent = "TUTORIAL \u2022 STEP 1 OF 3";
        this.tutText.textContent = `Welcome, Chronicler! ${verb} Oak Park on the map (or press +1 Car) to assign your first volunteer carpool driver.`;
        this.btnTutNext.textContent = "Next Tip";
      } else if (this.tutorialStep === 2) {
        this.tutTag.textContent = "TUTORIAL \u2022 STEP 2 OF 3";
        this.tutText.textContent = `Great! Each car covers ${COMMUTERS_PER_CAR} commuters and uses 1 Gas. Assign drivers to other hubs, or schedule a Holt Street Meeting to boost Morale.`;
        this.btnTutNext.textContent = "Next Tip";
      } else {
        this.tutTag.textContent = "TUTORIAL \u2022 STEP 3 OF 3";
        this.tutText.textContent = `When your routes are ready, press "Dispatch Day" in the Manifest to run the shift and advance toward Day 381!`;
        this.btnTutNext.textContent = "Got It";
      }
    }
    renderPhase1Panel() {
      const day = BOYCOTT_DAYS[this.dayIndex];
      const gasCost = this.getPlannedGasCost();
      const hubRowsHtml = MONTGOMERY_HUBS.map((hub) => {
        const demand = day.demands[hub.id] || 0;
        const assigned = this.assignments[hub.id] || 0;
        const covered = Math.min(demand, assigned * COMMUTERS_PER_CAR);
        const pct = demand > 0 ? Math.round(covered / demand * 100) : 100;
        const isTutTarget = this.tutorialStep === 1 && hub.id === "oak_park";
        return `
        <div class="hub-card ${isTutTarget ? "highlighted" : ""}">
          <div class="hub-card-top">
            <span class="hub-name">${hub.name}</span>
            <span class="hub-meta">${covered}/${demand} riders (${pct}%)</span>
          </div>
          <div class="hub-controls">
            <div class="coverage-bar">
              <div class="coverage-fill ${pct >= 100 ? "full" : ""}" style="width: ${pct}%"></div>
            </div>
            <button class="btn btn-sm" data-hub-dec="${hub.id}" ${assigned <= 0 ? "disabled" : ""}>-1</button>
            <button class="btn btn-sm btn-primary" data-hub-inc="${hub.id}" ${assigned >= 2 || this.getRemainingDrivers() <= 0 || gasCost + 1 > this.gas ? "disabled" : ""}>+1 Car</button>
          </div>
        </div>
      `;
      }).join("");
      this.sidePanel.innerHTML = `
      <div class="panel-header">
        <div>
          <div class="kicker">DISPATCH MANIFEST \u2022 ${day.dateLabel}</div>
          <h2>Day ${day.dayNumber}: ${day.headline}</h2>
        </div>
      </div>
      <div class="panel-body">
        <div class="event-dispatch">
          <strong>Daily Dispatch Bulletin</strong>
          ${day.eventSummary}
        </div>
        ${hubRowsHtml}
        <div class="hub-card">
          <div class="hub-card-top">
            <span class="hub-name">Holt Street Community Meeting</span>
            <span class="hub-meta">1 Driver \u2022 +18 Morale & +1 Driver</span>
          </div>
          <div class="hub-controls">
            <span class="hub-meta">${this.meetingScheduled ? "Scheduled for tonight" : "Boosts morale & recruits volunteers"}</span>
            <button id="btn-meeting" class="btn btn-sm ${this.meetingScheduled ? "btn-brass" : ""}" type="button">
              ${this.meetingScheduled ? "Cancel" : "Schedule"}
            </button>
          </div>
        </div>
      </div>
      <div class="panel-footer">
        <button id="btn-gas-coop" class="btn btn-sm" type="button" title="Trade 10% Morale for +3 Gas" ${this.morale < 12 ? "disabled" : ""}>
          Gas Co-op (+3)
        </button>
        <button id="btn-dispatch" class="btn btn-brass" type="button">
          Dispatch Day (-${gasCost} Gas)
        </button>
      </div>
    `;
      this.sidePanel.querySelectorAll("[data-hub-inc]").forEach((btn) => {
        btn.addEventListener("click", () => this.adjustHubDriver(btn.dataset.hubInc, 1));
      });
      this.sidePanel.querySelectorAll("[data-hub-dec]").forEach((btn) => {
        btn.addEventListener("click", () => this.adjustHubDriver(btn.dataset.hubDec, -1));
      });
      const btnMeeting = this.sidePanel.querySelector("#btn-meeting");
      btnMeeting?.addEventListener("click", () => this.toggleMeeting());
      const btnGasCoop = this.sidePanel.querySelector("#btn-gas-coop");
      btnGasCoop?.addEventListener("click", () => this.runGasCoop());
      const btnDispatch = this.sidePanel.querySelector("#btn-dispatch");
      btnDispatch?.addEventListener("click", () => this.dispatchDay());
    }
    renderPhase2Panel() {
      const stage = SITIN_STAGES[this.sitInIndex];
      const checklistHtml = stage.checklist.map((item) => `<li style="margin-bottom: 3px;">\u2713 ${item}</li>`).join("");
      const choicesHtml = stage.choices.map(
        (ch) => `
          <button class="choice-card" type="button" data-choice-id="${ch.id}">
            <div class="choice-title">${ch.title}</div>
            <div class="choice-desc">${ch.description}</div>
            <div class="choice-tags">
              <span class="tag-chip">${ch.toolTag}</span>
            </div>
          </button>
        `
      ).join("");
      this.sidePanel.innerHTML = `
      <div class="panel-header">
        <div>
          <div class="kicker">STEP ${stage.stepNumber} OF 3 \u2022 ${stage.yearLabel}</div>
          <h2>${stage.title}</h2>
        </div>
      </div>
      <div class="panel-body">
        <div class="event-dispatch">
          <strong>${stage.location}</strong>
          ${stage.briefing}
        </div>
        <div class="hub-card">
          <div class="hub-meta" style="color: var(--teal); font-weight: 700;">NONVIOLENT DISCIPLINE CHECKLIST</div>
          <ul style="margin: 4px 0 0 0; padding-left: 16px; font-size: 13px; line-height: 1.35;">
            ${checklistHtml}
          </ul>
        </div>
        ${choicesHtml}
      </div>
    `;
      this.sidePanel.querySelectorAll("[data-choice-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ch = stage.choices.find((c) => c.id === btn.dataset.choiceId);
          if (ch) this.chooseSitInOption(ch);
        });
      });
    }
    renderPhase3Board() {
      const canLink = Boolean(
        this.selectedPrecedentId && this.selectedClauseId && this.selectedLegislationId
      );
      const col1 = LEGAL_PRECEDENTS.map((item) => {
        const linked = this.isLegalItemLinked("precedent", item.id);
        const selected = this.selectedPrecedentId === item.id;
        return `
        <button class="legal-card ${linked ? "linked" : selected ? "selected" : ""}" type="button" data-col="precedent" data-id="${item.id}" ${linked ? "disabled" : ""}>
          <div class="legal-card-year">${linked ? "\u2713 LINKED \u2022 " : ""}${item.year} COURT RULING</div>
          <div class="legal-card-title">${item.title}</div>
          <div class="legal-card-sub">${item.summary}</div>
        </button>
      `;
      }).join("");
      const col2 = CONSTITUTIONAL_CLAUSES.map((item) => {
        const linked = this.isLegalItemLinked("clause", item.id);
        const selected = this.selectedClauseId === item.id;
        return `
        <button class="legal-card ${linked ? "linked" : selected ? "selected" : ""}" type="button" data-col="clause" data-id="${item.id}" ${linked ? "disabled" : ""}>
          <div class="legal-card-year">${linked ? "\u2713 LINKED \u2022 " : ""}${item.tag}</div>
          <div class="legal-card-title">${item.title}</div>
          <div class="legal-card-sub">${item.summary}</div>
        </button>
      `;
      }).join("");
      const col3 = LEGISLATION_ITEMS.map((item) => {
        const linked = this.isLegalItemLinked("legislation", item.id);
        const selected = this.selectedLegislationId === item.id;
        return `
        <button class="legal-card ${linked ? "linked" : selected ? "selected" : ""}" type="button" data-col="legislation" data-id="${item.id}" ${linked ? "disabled" : ""}>
          <div class="legal-card-year">${linked ? "\u2713 LINKED \u2022 " : ""}${item.year} FEDERAL LAW</div>
          <div class="legal-card-title">${item.title}</div>
          <div class="legal-card-sub">${item.summary}</div>
        </button>
      `;
      }).join("");
      this.legalBoardUi.innerHTML = `
      <div class="panel-header">
        <div>
          <div class="kicker">PHASE III \u2022 LEGAL-TO-LEGISLATIVE STRATEGY BOARD (1954\u20131965)</div>
          <h2>Link Court Precedents \u2192 Constitutional Clauses \u2192 Historic Laws</h2>
        </div>
        <span class="era-pill active">${this.linkedChainIds.length} / 3 Linked</span>
      </div>
      <div class="legal-grid">
        <div class="legal-col">
          <div class="legal-col-title">1. Court Precedent</div>
          ${col1}
        </div>
        <div class="legal-col">
          <div class="legal-col-title">2. Constitutional Bridge</div>
          ${col2}
        </div>
        <div class="legal-col">
          <div class="legal-col-title">3. Legislative Breakthrough</div>
          ${col3}
        </div>
      </div>
      <div class="panel-footer">
        <span style="font-size: 13.5px; color: var(--ink-muted);">
          Select one card from each column, then verify the constitutional chain.
        </span>
        <button id="btn-verify-link" class="btn btn-brass" type="button" ${canLink ? "" : "disabled"}>
          Verify Legal Chain
        </button>
      </div>
    `;
      this.legalBoardUi.querySelectorAll("[data-col]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const col = btn.dataset.col;
          this.selectLegalItem(col, btn.dataset.id);
        });
      });
      const btnVerify = this.legalBoardUi.querySelector("#btn-verify-link");
      btnVerify?.addEventListener("click", () => this.attemptLegalLink());
    }
    startLoop() {
      this.lastTimestamp = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1e3));
        this.lastTimestamp = now;
        if (!this.paused) {
          this.step(dt);
        }
        this.renderFrame();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    step(dt) {
      this.time += dt;
      if (this.dispatchingAnim > 0) {
        this.dispatchingAnim = Math.max(0, this.dispatchingAnim - dt);
      }
      for (const car of this.cars) {
        car.progress += car.speed * car.direction * dt;
        if (car.progress >= 1) {
          car.progress = 1;
          car.direction = -1;
        } else if (car.progress <= 0) {
          car.progress = 0;
          car.direction = 1;
        }
      }
      for (let i = this.notices.length - 1; i >= 0; i--) {
        this.notices[i].age += dt;
        if (this.notices[i].age >= this.notices[i].duration) {
          this.notices.splice(i, 1);
        }
      }
    }
    renderFrame() {
      const day = BOYCOTT_DAYS[this.dayIndex] || BOYCOTT_DAYS[0];
      this.renderer.render({
        screen: this.screen,
        phase: this.phase,
        time: this.time,
        dayDemands: day.demands,
        assignments: this.assignments,
        meetingScheduled: this.meetingScheduled,
        highlightedHubId: this.tutorialStep === 1 ? "oak_park" : null,
        hoveredHubId: this.hoveredHubId,
        dispatchingAnim: this.dispatchingAnim,
        cars: this.cars,
        notices: this.notices,
        sitInIndex: this.sitInIndex,
        publicSupport: this.publicSupport,
        moralCoalition: this.moralCoalition,
        disciplineScore: this.disciplineScore,
        linkedChainCount: this.linkedChainIds.length
      });
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
      this.sound.dispose();
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    } catch {
    }
    const canvas = document.getElementById("game-canvas");
    if (!canvas) {
      throw new Error("Missing #game-canvas element");
    }
    const controller = new GameController(canvas);
    await controller.init();
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9jb250ZW50LnRzIiwgIi4uL3NyYy9jYW52YXMvQm9hcmRSZW5kZXJlci50cyIsICIuLi9zcmMvZ2FtZS9HYW1lQ29udHJvbGxlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPSAncGFwZXInIHwgJ3N0YW1wJyB8ICdkaXNwYXRjaCcgfCAnbWlsZXN0b25lJyB8ICdjbGljaycgfCAnYWxlcnQnO1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdib3ljb3R0X3RvX2JhbGxvdF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fdW5kZXJzY29yZS5tcDMnLFxuICAgICAgICBwYXBlcjogJ2Fzc2V0cy9hdWRpby9zZnhfcGFwZXIud2F2JyxcbiAgICAgICAgc3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wLndhdicsXG4gICAgICAgIGRpc3BhdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9kaXNwYXRjaC53YXYnLFxuICAgICAgICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vc2Z4X21pbGVzdG9uZS53YXYnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpZiBhdWRpbyBkZWNvZGUgZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXkpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEJveWNvdHREYXlDb25maWcsXG4gIENsYXVzZUl0ZW0sXG4gIENvbmNlcHRJZCxcbiAgQ29uY2VwdE5vdGUsXG4gIEh1YkNvbmZpZyxcbiAgTGVnYWxDaGFpblNvbHV0aW9uLFxuICBMZWdhbFByZWNlZGVudEl0ZW0sXG4gIExlZ2lzbGF0aW9uSXRlbSxcbiAgU2l0SW5TdGFnZUNvbmZpZyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHROb3RlPiA9IHtcbiAgY2FycG9vbF9ncmlkOiB7XG4gICAgaWQ6ICdjYXJwb29sX2dyaWQnLFxuICAgIHRlcm06ICdDYXJwb29sIERpc3BhdGNoIEdyaWQnLFxuICAgIGVyYVRhZzogJ1BIQVNFIEkgXHUyMDIyIE1PTlRHT01FUlkgKDE5NTUpJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBuZWlnaGJvcmhvb2QgcmlkZS1zaGFyaW5nIG5ldHdvcmsgb3JnYW5pemVkIGJ5IHZvbHVudGVlcnMgc28gcGVvcGxlIGNvdWxkIGdldCB0byB3b3JrLCBzY2hvb2wsIGFuZCBlcnJhbmRzIHdpdGhvdXQgcmlkaW5nIHNlZ3JlZ2F0ZWQgY2l0eSBidXNlcy4nLFxuICAgIHdoeUl0TWF0dGVyZWQ6XG4gICAgICAnTW9yZSB0aGFuIDQwLDAwMCByZXNpZGVudHMgc3RheWVkIG9mZiB0aGUgYnVzZXMgZm9yIDM4MSBkYXlzLiBXaXRob3V0IHNjaGVkdWxlZCBwaWNrdXAgaHVicyBhbmQgdm9sdW50ZWVyIGRyaXZlcnMsIGZhbWlsaWVzIGNvdWxkIG5vdCBoYXZlIHN1c3RhaW5lZCB0aGUgYm95Y290dC4nLFxuICAgIHJlYWxXb3JsZFRvb2w6XG4gICAgICAnRGlzcGF0Y2ggTWFuaWZlc3Q6IFJlYWwgb3JnYW5pemVycyByYW4gb3ZlciA0MCBwaWNrdXAgc3RhdGlvbnMgd2l0aCB3cml0dGVuIHNjaGVkdWxlcywgZHJpdmVyIHJvc3RlcnMsIGFuZCBjZW50cmFsIGRpc3BhdGNoIHBob25lIGxpbmVzLicsXG4gIH0sXG4gIGdhc19yYXRpb25pbmc6IHtcbiAgICBpZDogJ2dhc19yYXRpb25pbmcnLFxuICAgIHRlcm06ICdHYXMgUmF0aW9uaW5nICYgTG9naXN0aWNzJyxcbiAgICBlcmFUYWc6ICdQSEFTRSBJIFx1MjAyMiBTVVBQTFkgTUFOQUdFTUVOVCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0NhcmVmdWxseSBwbGFubmluZyBob3cgbXVjaCBmdWVsIGFuZCB2ZWhpY2xlIHdlYXIgdG8gdXNlIGVhY2ggZGF5IHNvIGVzc2VudGlhbCByb3V0ZXMgc3RheSBjb3ZlcmVkIGV2ZW4gd2hlbiBtb25leSwgdGlyZXMsIG9yIGdhcyBzdXBwbGllcyBydW4gdGlnaHQuJyxcbiAgICB3aHlJdE1hdHRlcmVkOlxuICAgICAgJ1doZW4gbG9jYWwgaW5zdXJlcnMgY2FuY2VsZWQgY2FycG9vbCBwb2xpY2llcyBhbmQgZnVlbCBjb3N0cyBjbGltYmVkLCBjb21tdW5pdGllcyBwb29sZWQgZG9uYXRpb25zIGFuZCBvcmdhbml6ZWQgZnVlbCBjby1vcHMgdG8ga2VlcCBjYXJzIHJvbGxpbmcuJyxcbiAgICByZWFsV29ybGRUb29sOlxuICAgICAgJ0NvbW11bml0eSBTdXBwbHkgTGVkZ2VyOiBUcmFja2luZyBnYXMgcmF0aW9ucywgZHJpdmVyIHN0YW1pbmEsIGFuZCBiYWNrdXAgcm91dGVzIG1pcnJvcnMgcmVhbC13b3JsZCBlbWVyZ2VuY3kgYW5kIG5vbnByb2ZpdCBsb2dpc3RpY3MuJyxcbiAgfSxcbiAgY29tbXVuaXR5X21lZXRpbmdzOiB7XG4gICAgaWQ6ICdjb21tdW5pdHlfbWVldGluZ3MnLFxuICAgIHRlcm06ICdDb21tdW5pdHkgTWVldGluZ3MgJiBNb3JhbGUnLFxuICAgIGVyYVRhZzogJ1BIQVNFIEkgXHUyMDIyIENJVklDIFNPTElEQVJJVFknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUd2ljZS13ZWVrbHkgbmVpZ2hib3Job29kIGdhdGhlcmluZ3MgaW4gbG9jYWwgY2h1cmNoZXMgYW5kIGhhbGxzIHdoZXJlIHJlc2lkZW50cyBzaGFyZWQgdXBkYXRlcywgc2FuZyB0b2dldGhlciwgcmFpc2VkIGZ1bmRzLCBhbmQgcmVjcnVpdGVkIG5ldyB2b2x1bnRlZXIgZHJpdmVycy4nLFxuICAgIHdoeUl0TWF0dGVyZWQ6XG4gICAgICAnTG9uZyBjaXZpYyBjYW1wYWlnbnMgYXJlIGV4aGF1c3RpbmcuIFJlZ3VsYXIgbWVldGluZ3Mga2VwdCBuZWlnaGJvcnMgaW5mb3JtZWQsIGRpc2NvdXJhZ2VkIHJ1bW9ycywgYW5kIGxpZnRlZCBjb21tdW5pdHkgbW9yYWxlIGR1cmluZyBzZXRiYWNrcy4nLFxuICAgIHJlYWxXb3JsZFRvb2w6XG4gICAgICAnVG93biBIYWxsIEFnZW5kYTogU2NoZWR1bGluZyBhIENvbW11bml0eSBNZWV0aW5nIGF0IEhvbHQgU3RyZWV0IEhhbGwgcmVzdG9yZXMgTW9yYWxlICgrMTgpIGFuZCByZWNydWl0cyArMSBwZXJtYW5lbnQgVm9sdW50ZWVyIERyaXZlci4nLFxuICB9LFxuICBub252aW9sZW50X2Rpc2NpcGxpbmU6IHtcbiAgICBpZDogJ25vbnZpb2xlbnRfZGlzY2lwbGluZScsXG4gICAgdGVybTogJ05vbnZpb2xlbnQgRGlzY2lwbGluZScsXG4gICAgZXJhVGFnOiAnUEhBU0UgSUkgXHUyMDIyIFNJVC1JTiBXT1JLU0hPUFMgKDE5NjApJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBkZWxpYmVyYXRlLCB0cmFpbmVkIHN0cmF0ZWd5IG9mIHBlYWNlZnVsIHByb3Rlc3Qgd2hlcmUgcGFydGljaXBhbnRzIHByYWN0aWNlIHN0YXlpbmcgY2FsbSwgcmVzcGVjdGZ1bCwgYW5kIHVuaWZpZWQgZXZlbiB3aGVuIGZhY2luZyBpbnN1bHRzIG9yIGhvc3RpbGl0eS4nLFxuICAgIHdoeUl0TWF0dGVyZWQ6XG4gICAgICAnTm9udmlvbGVudCBkaXNjaXBsaW5lIHdhcyBub3QgcGFzc2l2ZVx1MjAxNGl0IHRvb2sgaW50ZW5zZSBwcmVwYXJhdGlvbi4gU3R1ZGVudHMgaGVsZCByb2xlcGxheSB3b3Jrc2hvcHMgYmVmb3JlaGFuZCBzbyB0aGVpciBtZXNzYWdlIHN0YXllZCBmb2N1c2VkIG9uIGZhaXJuZXNzIGFuZCBqdXN0aWNlLicsXG4gICAgcmVhbFdvcmxkVG9vbDpcbiAgICAgICdOb252aW9sZW50IERpc2NpcGxpbmUgQ2hlY2tsaXN0OiBDbGVhciBncm91bmQgcnVsZXMsIHRyYWluZWQgb2JzZXJ2ZXJzLCBhbmQgYmFja3VwIHNoaWZ0cyBrZXB0IHNpdC1pbnMgc2FmZSwgcGVhY2VmdWwsIGFuZCBwZXJzdWFzaXZlIHRvIHRoZSB3aWRlciBwdWJsaWMuJyxcbiAgfSxcbiAgY29hbGl0aW9uX2J1aWxkaW5nOiB7XG4gICAgaWQ6ICdjb2FsaXRpb25fYnVpbGRpbmcnLFxuICAgIHRlcm06ICdDb2FsaXRpb24gQnVpbGRpbmcnLFxuICAgIGVyYVRhZzogJ1BIQVNFIElJIFx1MjAyMiBCUk9BRCBDSVZJQyBBTExJQU5DRScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0JyaW5naW5nIGRpZmZlcmVudCBncm91cHMgdG9nZXRoZXJcdTIwMTRzdHVkZW50cywgZmFtaWxpZXMsIGZhaXRoIGxlYWRlcnMsIGxvY2FsIGJ1c2luZXNzZXMsIGFuZCBuYXRpb25hbCBvYnNlcnZlcnNcdTIwMTR0byB3b3JrIHRvd2FyZCBhIHNoYXJlZCBjaXZpYyBnb2FsLicsXG4gICAgd2h5SXRNYXR0ZXJlZDpcbiAgICAgICdMb2NhbCBwcm90ZXN0cyBnYWluZWQgbmF0aW9uYWwgbW9tZW50dW0gd2hlbiBlY29ub21pYyBib3ljb3R0cywgcGVhY2VmdWwgbWFyY2hlcywgYW5kIGRpdmVyc2UgY29tbXVuaXR5IGFsbGllcyB1bml0ZWQgYXJvdW5kIGNsZWFyIGNvbnN0aXR1dGlvbmFsIHJpZ2h0cy4nLFxuICAgIHJlYWxXb3JsZFRvb2w6XG4gICAgICAnQ29hbGl0aW9uIENoYXJ0ZXI6IEFsaWduaW5nIGRpdmVyc2UgY29tbXVuaXR5IHBhcnRuZXJzIG11bHRpcGxpZXMgcHVibGljIHN1cHBvcnQgYW5kIGNyZWF0ZXMgZHVyYWJsZSBwcmVzc3VyZSBmb3IgbmF0aW9uYWwgbGF3bWFrZXJzLicsXG4gIH0sXG4gIGxlZ2FsX3ByZWNlZGVudDoge1xuICAgIGlkOiAnbGVnYWxfcHJlY2VkZW50JyxcbiAgICB0ZXJtOiAnTGVnYWwgUHJlY2VkZW50JyxcbiAgICBlcmFUYWc6ICdQSEFTRSBJSUkgXHUyMDIyIENPVVJUUyBUTyBDT05HUkVTUyAoMTk1NFx1MjAxMzE5NjUpJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBjb3VydCBkZWNpc2lvbiB0aGF0IHNldHMgYW4gb2ZmaWNpYWwgcnVsZSBvciBleGFtcGxlIHRoYXQganVkZ2VzIHVzZSB3aGVuIGRlY2lkaW5nIHNpbWlsYXIgZnV0dXJlIGNhc2VzLicsXG4gICAgd2h5SXRNYXR0ZXJlZDpcbiAgICAgICdDaXZpbCByaWdodHMgYXR0b3JuZXlzIGJ1aWx0IGEgc3RlcC1ieS1zdGVwIGxlZ2FsIGNoYWluOiB3aW5uaW5nIGVhcmxpZXIgY2FzZXMgbGlrZSBCcm93biB2LiBCb2FyZCBvZiBFZHVjYXRpb24gZ2F2ZSBjb3VydHMgdGhlIGxlZ2FsIGZvdW5kYXRpb24gdG8gc3RyaWtlIGRvd24gYnVzIHNlZ3JlZ2F0aW9uIGFuZCBiYWNrIGZlZGVyYWwgbGF3cy4nLFxuICAgIHJlYWxXb3JsZFRvb2w6XG4gICAgICAnTGVnYWwgUHJlY2VkZW50IENoYWluOiBMaW5raW5nIGNvdXJ0IHJ1bGluZ3MgdG8gQ29uc3RpdHV0aW9uYWwgQW1lbmRtZW50cyAoMTR0aCAmIDE1dGgpIGFuZCBncmFzc3Jvb3RzIGV2aWRlbmNlIHVubG9ja2VkIHRoZSAxOTY0IENpdmlsIFJpZ2h0cyBBY3QgYW5kIDE5NjUgVm90aW5nIFJpZ2h0cyBBY3QuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBNT05UR09NRVJZX0hVQlM6IEh1YkNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdvYWtfcGFyaycsXG4gICAgbmFtZTogJ09hayBQYXJrJyxcbiAgICBuZWlnaGJvcmhvb2Q6ICdFYXN0IFNpZGUgSHViJyxcbiAgICBueDogMC41NCxcbiAgICBueTogMC4zNCxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VudGVubmlhbF9oaWxsJyxcbiAgICBuYW1lOiAnQ2VudGVubmlhbCBIaWxsJyxcbiAgICBuZWlnaGJvcmhvb2Q6ICdTb3V0aC1DZW50cmFsIEh1YicsXG4gICAgbng6IDAuNDUsXG4gICAgbnk6IDAuNzIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dlc3Rfc2lkZScsXG4gICAgbmFtZTogJ1dlc3QgU2lkZScsXG4gICAgbmVpZ2hib3Job29kOiAnV2VzdCBOZWlnaGJvcmhvb2QgSHViJyxcbiAgICBueDogMC4xNixcbiAgICBueTogMC41NixcbiAgfSxcbiAge1xuICAgIGlkOiAnaG9sdF9zdHJlZXQnLFxuICAgIG5hbWU6ICdIb2x0IFN0cmVldCBIYWxsJyxcbiAgICBuZWlnaGJvcmhvb2Q6ICdDb21tdW5pdHkgTWVldGluZyBIdWInLFxuICAgIG54OiAwLjI1LFxuICAgIG55OiAwLjI3LFxuICAgIGlzTWVldGluZ0hhbGw6IHRydWUsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRE9XTlRPV05fREVTVCA9IHtcbiAgaWQ6ICdkb3dudG93bicsXG4gIG5hbWU6ICdEb3dudG93biBTcXVhcmUnLFxuICBueDogMC4zNSxcbiAgbnk6IDAuNDgsXG59O1xuXG5leHBvcnQgY29uc3QgQk9ZQ09UVF9EQVlTOiBCb3ljb3R0RGF5Q29uZmlnW10gPSBbXG4gIHtcbiAgICBkYXlOdW1iZXI6IDEsXG4gICAgZGF0ZUxhYmVsOiAnREVDIDUsIDE5NTUnLFxuICAgIGhlYWRsaW5lOiAnRmlyc3QgTW9ybmluZyBvZiB0aGUgQnVzIEJveWNvdHQnLFxuICAgIGV2ZW50U3VtbWFyeTpcbiAgICAgICdFbXB0eSBidXNlcyByb2xsIHBhc3QgZG93bnRvd24gc3RvcHMuIFZvbHVudGVlcnMgaGF2ZSBvcmdhbml6ZWQgc3RhdGlvbiB3YWdvbnMgYW5kIGZhbWlseSBzZWRhbnMgYXQgZm91ciBwaWNrdXAgaHVicy4gQ292ZXIgYXMgbWFueSBjb21tdXRlcnMgYXMgeW91IGNhbiEnLFxuICAgIGRlbWFuZHM6IHtcbiAgICAgIG9ha19wYXJrOiAxNixcbiAgICAgIGNlbnRlbm5pYWxfaGlsbDogMTQsXG4gICAgICB3ZXN0X3NpZGU6IDEyLFxuICAgICAgaG9sdF9zdHJlZXQ6IDEwLFxuICAgIH0sXG4gICAgZ2FzQm9udXM6IDAsXG4gICAgY29uY2VwdFRyaWdnZXI6ICdjYXJwb29sX2dyaWQnLFxuICB9LFxuICB7XG4gICAgZGF5TnVtYmVyOiA0NSxcbiAgICBkYXRlTGFiZWw6ICdKQU4gMTksIDE5NTYnLFxuICAgIGhlYWRsaW5lOiAnV2ludGVyIFJhaW4gJiBUaWdodGVuaW5nIEdhcyBTdXBwbGllcycsXG4gICAgZXZlbnRTdW1tYXJ5OlxuICAgICAgJ0hlYXZ5IHJhaW4gaW5jcmVhc2VzIGRlbWFuZCBhdCBPYWsgUGFyayBhbmQgV2VzdCBTaWRlLCB3aGlsZSBsb2NhbCBzdGF0aW9ucyByZXN0cmljdCBjcmVkaXQuIFdhdGNoIHlvdXIgR2FzIFN1cHBseSBjYXJlZnVsbHlcdTIwMTR1c2UgdGhlIEdhcyBDby1vcCBpZiBuZWVkZWQuJyxcbiAgICBkZW1hbmRzOiB7XG4gICAgICBvYWtfcGFyazogMjQsXG4gICAgICBjZW50ZW5uaWFsX2hpbGw6IDE2LFxuICAgICAgd2VzdF9zaWRlOiAyMixcbiAgICAgIGhvbHRfc3RyZWV0OiAxMixcbiAgICB9LFxuICAgIGdhc0JvbnVzOiAwLFxuICAgIGNvbmNlcHRUcmlnZ2VyOiAnZ2FzX3JhdGlvbmluZycsXG4gIH0sXG4gIHtcbiAgICBkYXlOdW1iZXI6IDEyMCxcbiAgICBkYXRlTGFiZWw6ICdBUFIgMywgMTk1NicsXG4gICAgaGVhZGxpbmU6ICdJbnN1cmFuY2UgQ2FuY2VsZWQgXHUyMDE0IENvbW11bml0eSBSYWxseSBOZWVkZWQnLFxuICAgIGV2ZW50U3VtbWFyeTpcbiAgICAgICdDaXR5IHByZXNzdXJlIGxlYWRzIGxvY2FsIGluc3VyZXJzIHRvIGNhbmNlbCBjYXJwb29sIHBvbGljaWVzLiBTY2hlZHVsaW5nIGEgQ29tbXVuaXR5IE1lZXRpbmcgYXQgSG9sdCBTdHJlZXQgSGFsbCB3aWxsIGxpZnQgTW9yYWxlIGFuZCByZWNydWl0IGEgbmV3IHZvbHVudGVlciBkcml2ZXIhJyxcbiAgICBkZW1hbmRzOiB7XG4gICAgICBvYWtfcGFyazogMjAsXG4gICAgICBjZW50ZW5uaWFsX2hpbGw6IDI0LFxuICAgICAgd2VzdF9zaWRlOiAxOCxcbiAgICAgIGhvbHRfc3RyZWV0OiAxNCxcbiAgICB9LFxuICAgIGdhc0JvbnVzOiAxLFxuICAgIGNvbmNlcHRUcmlnZ2VyOiAnY29tbXVuaXR5X21lZXRpbmdzJyxcbiAgfSxcbiAge1xuICAgIGRheU51bWJlcjogMjQwLFxuICAgIGRhdGVMYWJlbDogJ0FVRyAxLCAxOTU2JyxcbiAgICBoZWFkbGluZTogJ0F1Z3VzdCBIZWF0IFdhdmUgXHUyMDE0IFBlYWsgQ29tbXV0ZXIgTG9hZCcsXG4gICAgZXZlbnRTdW1tYXJ5OlxuICAgICAgJ1N1bW1lciBoZWF0IHRlc3RzIGV2ZXJ5IHZvbHVudGVlciBkcml2ZXIuIFByaW9yaXRpemUgdGhlIGJ1c2llc3QgaHVicyBzbyBuZWlnaGJvcmhvb2QgY292ZXJhZ2Ugc3RheXMgYWJvdmUgNzAlIHdoaWxlIGtlZXBpbmcgZW5vdWdoIGZ1ZWwgZm9yIHRoZSBmaW5hbCBzdHJldGNoLicsXG4gICAgZGVtYW5kczoge1xuICAgICAgb2FrX3Bhcms6IDI2LFxuICAgICAgY2VudGVubmlhbF9oaWxsOiAyMixcbiAgICAgIHdlc3Rfc2lkZTogMjQsXG4gICAgICBob2x0X3N0cmVldDogMTYsXG4gICAgfSxcbiAgICBnYXNCb251czogMSxcbiAgfSxcbiAge1xuICAgIGRheU51bWJlcjogMzgxLFxuICAgIGRhdGVMYWJlbDogJ0RFQyAyMCwgMTk1NicsXG4gICAgaGVhZGxpbmU6ICdEYXkgMzgxIFx1MjAxNCBGZWRlcmFsIENvdXJ0IE1hbmRhdGUgQXJyaXZlcycsXG4gICAgZXZlbnRTdW1tYXJ5OlxuICAgICAgJ1RoZSBmZWRlcmFsIHJ1bGluZyBpbiBCcm93ZGVyIHYuIEdheWxlIGhhcyByZWFjaGVkIGNpdHkgaGFsbCEgQ29tcGxldGUgb25lIGZpbmFsIGRpc2NpcGxpbmVkIGRpc3BhdGNoIHNoaWZ0IHRvIGNsb3NlIG91dCB0aGUgMzgxLWRheSBib3ljb3R0IGluIHRyaXVtcGguJyxcbiAgICBkZW1hbmRzOiB7XG4gICAgICBvYWtfcGFyazogMjAsXG4gICAgICBjZW50ZW5uaWFsX2hpbGw6IDIwLFxuICAgICAgd2VzdF9zaWRlOiAxOCxcbiAgICAgIGhvbHRfc3RyZWV0OiAxNCxcbiAgICB9LFxuICAgIGdhc0JvbnVzOiAyLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNJVElOX1NUQUdFUzogU2l0SW5TdGFnZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICd3b3Jrc2hvcCcsXG4gICAgc3RlcE51bWJlcjogMSxcbiAgICB5ZWFyTGFiZWw6ICdGRUIgMTk2MCcsXG4gICAgdGl0bGU6ICdZb3V0aCBOb252aW9sZW50IFJvbGVwbGF5IFdvcmtzaG9wJyxcbiAgICBsb2NhdGlvbjogJ0NvbW11bml0eSBUcmFpbmluZyBCYXNlbWVudCcsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnQ29sbGVnZSBhbmQgaGlnaCBzY2hvb2wgc3R1ZGVudHMgd2FudCB0byBjaGFsbGVuZ2Ugc2VncmVnYXRlZCBsdW5jaCBjb3VudGVycyB0b21vcnJvdy4gQmVmb3JlIGFueW9uZSB0YWtlcyBhIHNlYXQsIGhvdyBzaG91bGQgb3JnYW5pemVycyBwcmVwYXJlIHRoZSB0ZWFtPycsXG4gICAgY2hlY2tsaXN0OiBbXG4gICAgICAnUHJhY3RpY2Ugc3RheWluZyBjYWxtIHVuZGVyIHZlcmJhbCBwcm92b2NhdGlvbicsXG4gICAgICAnQXNzaWduIHRyYWluZWQgbGVnYWwgb2JzZXJ2ZXJzICYgYmFja3VwIHNoaWZ0cycsXG4gICAgICAnQWdyZWUgb24gYSBjbGVhciwgc2hhcmVkIGNvZGUgb2YgY29uZHVjdCcsXG4gICAgXSxcbiAgICBjb25jZXB0VHJpZ2dlcjogJ25vbnZpb2xlbnRfZGlzY2lwbGluZScsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3JvbGVwbGF5X2RyaWxscycsXG4gICAgICAgIHRpdGxlOiAnUnVuIFN0cnVjdHVyZWQgUm9sZXBsYXkgJiBEZS1lc2NhbGF0aW9uIERyaWxscycsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdWb2x1bnRlZXJzIHRha2UgdHVybnMgcHJhY3RpY2luZyBjYWxtIHBvc3R1cmUsIHF1aWV0IGRpZ25pdHksIGFuZCBidWRkeS1zeXN0ZW0gY2hlY2staW5zIGJlZm9yZSBlbnRlcmluZyB0aGUgcHVibGljIGNvdW50ZXIuJyxcbiAgICAgICAgdG9vbFRhZzogJ1Rvb2w6IFRyYWluaW5nIFdvcmtzaG9wJyxcbiAgICAgICAgc3VwcG9ydERlbHRhOiAxNCxcbiAgICAgICAgY29hbGl0aW9uRGVsdGE6IDEyLFxuICAgICAgICBkaXNjaXBsaW5lRGVsdGE6IDIwLFxuICAgICAgICBmZWVkYmFja1RpdGxlOiAnRGlzY2lwbGluZWQgRm91bmRhdGlvbiBCdWlsdCcsXG4gICAgICAgIGZlZWRiYWNrQm9keTpcbiAgICAgICAgICAnSW4gcmVhbCAxOTYwIHdvcmtzaG9wcywgc3R1ZGVudHMgcHJhY3RpY2VkIGZvciB3ZWVrcyBzbyBubyBvbmUgd2FzIGNhdWdodCBvZmYgZ3VhcmQuIFRoZWlyIGNhbG0gcG9pc2UgZWFybmVkIGltbWVkaWF0ZSByZXNwZWN0IGZyb20gam91cm5hbGlzdHMgYW5kIGNpdGl6ZW5zLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncnVzaF9pbW1lZGlhdGUnLFxuICAgICAgICB0aXRsZTogJ1NraXAgVHJhaW5pbmcgYW5kIEdvIERpcmVjdGx5IHRvIHRoZSBDb3VudGVyJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0hlYWQgZG93bnRvd24gcmlnaHQgYXdheSB0byBzdXJwcmlzZSBzdG9yZSBtYW5hZ2VycywgcmVseWluZyBvbiBlYWNoIHN0dWRlbnQgdG8gaW1wcm92aXNlIGluIHRoZSBtb21lbnQuJyxcbiAgICAgICAgdG9vbFRhZzogJ1Jpc2s6IFVucHJlcGFyZWQgVGVhbScsXG4gICAgICAgIHN1cHBvcnREZWx0YTogNCxcbiAgICAgICAgY29hbGl0aW9uRGVsdGE6IC02LFxuICAgICAgICBkaXNjaXBsaW5lRGVsdGE6IC0xMCxcbiAgICAgICAgZmVlZGJhY2tUaXRsZTogJ0ltcHJvdmlzYXRpb24gUmFpc2VkIFJpc2tzJyxcbiAgICAgICAgZmVlZGJhY2tCb2R5OlxuICAgICAgICAgICdXaXRob3V0IHNoYXJlZCBncm91bmQgcnVsZXMgb3IgYmFja3VwIHNoaWZ0cywgY29uZnVzaW9uIG1hZGUgaXQgaGFyZGVyIHRvIGtlZXAgdGhlIGdyb3VwIHNhZmUgYW5kIHVuaWZpZWQuIE9yZ2FuaXplcnMgcXVpY2tseSBwYXVzZWQgdG8gaG9sZCBwcm9wZXIgd29ya3Nob3BzLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZseWVyc19vbmx5JyxcbiAgICAgICAgdGl0bGU6ICdEaXN0cmlidXRlIFBhbXBobGV0cyBXaXRob3V0IERpcmVjdCBUcmFpbmluZycsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdIYW5kIG91dCBwcmludGVkIGd1aWRlbGluZXMgYXQgdGhlIGRvb3IgYnV0IHNraXAgaGFuZHMtb24gcm9sZXBsYXkgcHJhY3RpY2UgdG8gc2F2ZSB0aW1lLicsXG4gICAgICAgIHRvb2xUYWc6ICdUb29sOiBQcmludGVkIEhhbmRvdXQnLFxuICAgICAgICBzdXBwb3J0RGVsdGE6IDgsXG4gICAgICAgIGNvYWxpdGlvbkRlbHRhOiA1LFxuICAgICAgICBkaXNjaXBsaW5lRGVsdGE6IDgsXG4gICAgICAgIGZlZWRiYWNrVGl0bGU6ICdIZWxwZnVsIFJ1bGVzLCBQYXJ0aWFsIFJlYWRpbmVzcycsXG4gICAgICAgIGZlZWRiYWNrQm9keTpcbiAgICAgICAgICAnV3JpdHRlbiBydWxlcyBoZWxwZWQgY2xhcmlmeSBnb2FscywgdGhvdWdoIGxpdmUgcHJhY3RpY2Ugd2FzIHN0aWxsIG5lZWRlZCB0byBwcmVwYXJlIHN0dWRlbnRzIGZvciB0ZW5zZSByZWFsLXdvcmxkIG1vbWVudHMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbHVuY2hfY291bnRlcicsXG4gICAgc3RlcE51bWJlcjogMixcbiAgICB5ZWFyTGFiZWw6ICdTUFJJTkcgMTk2MCcsXG4gICAgdGl0bGU6ICdEb3dudG93biBMdW5jaCBDb3VudGVyIFNpdC1JbicsXG4gICAgbG9jYXRpb246ICdNYWluIFN0cmVldCBEZXBhcnRtZW50IFN0b3JlJyxcbiAgICBicmllZmluZzpcbiAgICAgICdTdHVkZW50cyBzaXQgcG9saXRlbHkgYXQgdGhlIGNvdW50ZXIgYW5kIGFzayBmb3Igc2VydmljZS4gQSBoZWNrbGluZyBjcm93ZCBnYXRoZXJzIGJlaGluZCB0aGVtIGFuZCBzdG9yZSBtYW5hZ2VycyB0aHJlYXRlbiB0byBjbG9zZSB0aGUgY291bnRlci4gV2hhdCBpcyB0aGUgc3Ryb25nZXN0IHRhY3RpY2FsIG1vdmU/JyxcbiAgICBjaGVja2xpc3Q6IFtcbiAgICAgICdNYWludGFpbiBjYWxtIHNpbGVuY2UgYW5kIHN0dWR5IHRleHRib29rcycsXG4gICAgICAnUm90YXRlIGZyZXNoIHN0dWRlbnQgc2hpZnRzIG9uIHNjaGVkdWxlJyxcbiAgICAgICdEb2N1bWVudCBldmVudHMgYWNjdXJhdGVseSBmb3IgbG9jYWwgcHJlc3MnLFxuICAgIF0sXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NhbG1fcm90YXRpb24nLFxuICAgICAgICB0aXRsZTogJ0hvbGQgQ2FsbSBDb21wb3N1cmUgJiBSb3RhdGUgVHJhaW5lZCBTaGlmdHMnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnU3R1ZGVudHMgc3RheSBjb3VydGVvdXMsIHJlYWQgc3R1ZHkgbm90ZXMsIGFuZCBzd2FwIHNoaWZ0cyBjbGVhbmx5IHdoaWxlIG9ic2VydmVycyBrZWVwIGFjY3VyYXRlIG5vdGVzIGZvciByZXBvcnRlcnMuJyxcbiAgICAgICAgdG9vbFRhZzogJ1Rvb2w6IFNoaWZ0IFJvc3RlciAmIFByZXNzIExvZycsXG4gICAgICAgIHN1cHBvcnREZWx0YTogMTYsXG4gICAgICAgIGNvYWxpdGlvbkRlbHRhOiAxNSxcbiAgICAgICAgZGlzY2lwbGluZURlbHRhOiAxOCxcbiAgICAgICAgZmVlZGJhY2tUaXRsZTogJ01vcmFsIENsYXJpdHkgV29uIFB1YmxpYyBTeW1wYXRoeScsXG4gICAgICAgIGZlZWRiYWNrQm9keTpcbiAgICAgICAgICAnUGhvdG9ncmFwaHMgb2YgcG9pc2VkLCB3ZWxsLXByZXBhcmVkIHN0dWRlbnRzIGNvbnRyYXN0ZWQgc2hhcnBseSB3aXRoIGhvc3RpbGl0eS4gV2l0aGluIG1vbnRocywgZG96ZW5zIG9mIGNpdGllcyBhZ3JlZWQgdG8gZGVzZWdyZWdhdGUgZG93bnRvd24gY291bnRlcnMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhcmd1ZV9iYWNrJyxcbiAgICAgICAgdGl0bGU6ICdEZWJhdGUgSGVja2xlcnMgTG91ZGx5IGF0IHRoZSBDb3VudGVyJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0VuY291cmFnZSBzdHVkZW50cyB0byBhcmd1ZSBiYWNrIHNvIG9ubG9va2VycyBoZWFyIGV2ZXJ5IHBvaW50IG9mIGZydXN0cmF0aW9uIGltbWVkaWF0ZWx5LicsXG4gICAgICAgIHRvb2xUYWc6ICdSaXNrOiBFc2NhbGF0aW9uJyxcbiAgICAgICAgc3VwcG9ydERlbHRhOiAtNCxcbiAgICAgICAgY29hbGl0aW9uRGVsdGE6IC04LFxuICAgICAgICBkaXNjaXBsaW5lRGVsdGE6IC0xMixcbiAgICAgICAgZmVlZGJhY2tUaXRsZTogJ0VzY2FsYXRpb24gQ2xvdWRlZCB0aGUgTWVzc2FnZScsXG4gICAgICAgIGZlZWRiYWNrQm9keTpcbiAgICAgICAgICAnU2hvdXRpbmcgbWF0Y2hlcyBnYXZlIGNyaXRpY3MgYW4gZXhjdXNlIHRvIHBvcnRyYXkgdGhlIHNpdC1pbiBhcyBkaXNvcmRlcmx5LiBSZXR1cm5pbmcgdG8gY2FsbSBkaXNjaXBsaW5lIGhlbHBlZCByZWZvY3VzIGF0dGVudGlvbiBvbiBlcXVhbCByaWdodHMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncXVpZXRfd2l0aGRyYXdhbCcsXG4gICAgICAgIHRpdGxlOiAnRW5kIHRoZSBTaXQtSW4gRWFybHkgYW5kIFdhaXQgZm9yIE5leHQgTW9udGgnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnTGVhdmUgYmVmb3JlIHJlcG9ydGVycyBhcnJpdmUgdG8gYXZvaWQgYW55IGNvbmZyb250YXRpb24gYXQgYWxsLicsXG4gICAgICAgIHRvb2xUYWc6ICdDYXV0aW9uOiBMb3N0IE1vbWVudHVtJyxcbiAgICAgICAgc3VwcG9ydERlbHRhOiA0LFxuICAgICAgICBjb2FsaXRpb25EZWx0YTogNCxcbiAgICAgICAgZGlzY2lwbGluZURlbHRhOiA2LFxuICAgICAgICBmZWVkYmFja1RpdGxlOiAnU2FmZSwgQnV0IE1vbWVudHVtIFNsb3dlZCcsXG4gICAgICAgIGZlZWRiYWNrQm9keTpcbiAgICAgICAgICAnU2FmZXR5IG1hdHRlcmVkIGRlZXBseSwgeWV0IGNvbnNpc3RlbnQsIHNjaGVkdWxlZCBwcmVzZW5jZSB3YXMgd2hhdCBwZXJzdWFkZWQgc3RvcmUgb3duZXJzIHRvIG5lZ290aWF0ZSBmYWlyIHNlcnZpY2UuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29hbGl0aW9uX21hcmNoJyxcbiAgICBzdGVwTnVtYmVyOiAzLFxuICAgIHllYXJMYWJlbDogJzE5NjFcdTIwMTMxOTYzJyxcbiAgICB0aXRsZTogJ0Vjb25vbWljIEJveWNvdHQgJiBCcm9hZCBDaXZpYyBDb2FsaXRpb24nLFxuICAgIGxvY2F0aW9uOiAnUmVnaW9uYWwgT3JnYW5pemluZyBDb3VuY2lsJyxcbiAgICBicmllZmluZzpcbiAgICAgICdMb2NhbCBzaXQtaW5zIGhhdmUgc3BhcmtlZCBuYXRpb25hbCBhdHRlbnRpb24uIE5vdyBvcmdhbml6ZXJzIHdhbnQgdG8gdHVybiBuZWlnaGJvcmhvb2QgY291cmFnZSBpbnRvIGxhc3RpbmcgZmVkZXJhbCBjaXZpbCByaWdodHMgbGF3cy4gSG93IGRvIHlvdSBicm9hZGVuIHRoZSBtb3ZlbWVudD8nLFxuICAgIGNoZWNrbGlzdDogW1xuICAgICAgJ1VuaXRlIHlvdXRoIG9yZ2FuaXplcnMsIGNsZXJneSwgbGFib3IgJiBmYW1pbGllcycsXG4gICAgICAnUGFpciBwZWFjZWZ1bCBtYXJjaGVzIHdpdGggZWNvbm9taWMgYm95Y290dHMnLFxuICAgICAgJ1ByZXNlbnQgY2xlYXIgY29uc3RpdHV0aW9uYWwgZGVtYW5kcyB0byBsYXdtYWtlcnMnLFxuICAgIF0sXG4gICAgY29uY2VwdFRyaWdnZXI6ICdjb2FsaXRpb25fYnVpbGRpbmcnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdicm9hZF9jb2FsaXRpb24nLFxuICAgICAgICB0aXRsZTogJ0Zvcm0gYSBNdWx0aS1Hcm91cCBNb3JhbCAmIEVjb25vbWljIENvYWxpdGlvbicsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdDb29yZGluYXRlIGRvd250b3duIGNvbnN1bWVyIGJveWNvdHRzIHdpdGggZmFpdGggbGVhZGVycywgc3R1ZGVudCBuZXR3b3JrcywgYW5kIHBlYWNlZnVsIGNpdmljIG1hcmNoZXMgY2FsbGluZyBmb3IgZmVkZXJhbCBsZWdpc2xhdGlvbi4nLFxuICAgICAgICB0b29sVGFnOiAnVG9vbDogQ29hbGl0aW9uIENoYXJ0ZXInLFxuICAgICAgICBzdXBwb3J0RGVsdGE6IDE4LFxuICAgICAgICBjb2FsaXRpb25EZWx0YTogMjIsXG4gICAgICAgIGRpc2NpcGxpbmVEZWx0YTogMTYsXG4gICAgICAgIGZlZWRiYWNrVGl0bGU6ICdOYXRpb25hbCBDb2FsaXRpb24gQWNoaWV2ZWQhJyxcbiAgICAgICAgZmVlZGJhY2tCb2R5OlxuICAgICAgICAgICdCeSBjb21iaW5pbmcgZGlzY2lwbGluZWQgbWFyY2hlcywgY29uc3VtZXIgYm95Y290dHMsIGFuZCBicm9hZCBjb21tdW5pdHkgYWxsaWFuY2VzLCBvcmdhbml6ZXJzIHBsYWNlZCBlcXVhbCByaWdodHMgc3F1YXJlbHkgb24gQ29uZ3Jlc3NcdTIwMTlzIGFnZW5kYS4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NpbmdsZV9ncm91cCcsXG4gICAgICAgIHRpdGxlOiAnS2VlcCBPcmdhbml6aW5nIExpbWl0ZWQgdG8gT25lIENhbXB1cyBDbHViJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0F2b2lkIGNvb3JkaW5hdGluZyB3aXRoIG91dHNpZGUgY29tbXVuaXR5IGdyb3VwcyBzbyBkZWNpc2lvbnMgc3RheSBmYXN0IGFuZCBzbWFsbC4nLFxuICAgICAgICB0b29sVGFnOiAnTGltaXQ6IE5hcnJvdyBSZWFjaCcsXG4gICAgICAgIHN1cHBvcnREZWx0YTogNixcbiAgICAgICAgY29hbGl0aW9uRGVsdGE6IDQsXG4gICAgICAgIGRpc2NpcGxpbmVEZWx0YTogOCxcbiAgICAgICAgZmVlZGJhY2tUaXRsZTogJ0RlZGljYXRlZCwgWWV0IFRvbyBTbWFsbCBBbG9uZScsXG4gICAgICAgIGZlZWRiYWNrQm9keTpcbiAgICAgICAgICAnU3R1ZGVudCBlbmVyZ3kgd2FzIHZpdGFsLCBidXQgcGFzc2luZyBuYXRpb25hbCBsZWdpc2xhdGlvbiByZXF1aXJlZCBmYW1pbGllcywgd29ya2VycywgZmFpdGggZ3JvdXBzLCBhbmQgbGVnYWwgdGVhbXMgcHVsbGluZyB0b2dldGhlci4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwZXRpdGlvbnNfb25seScsXG4gICAgICAgIHRpdGxlOiAnTWFpbCBQcml2YXRlIExldHRlcnMgV2l0aG91dCBQdWJsaWMgTWFyY2hlcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdTZW5kIHF1aWV0IGxldHRlcnMgdG8gY2l0eSBvZmZpY2lhbHMgd2l0aG91dCBvcmdhbml6aW5nIHB1YmxpYyBkZW1vbnN0cmF0aW9ucyBvciBlY29ub21pYyBwcmVzc3VyZS4nLFxuICAgICAgICB0b29sVGFnOiAnVG9vbDogV3JpdHRlbiBQZXRpdGlvbicsXG4gICAgICAgIHN1cHBvcnREZWx0YTogOCxcbiAgICAgICAgY29hbGl0aW9uRGVsdGE6IDgsXG4gICAgICAgIGRpc2NpcGxpbmVEZWx0YTogMTAsXG4gICAgICAgIGZlZWRiYWNrVGl0bGU6ICdSZXNwZWN0ZnVsLCBTbG93IEltcGFjdCcsXG4gICAgICAgIGZlZWRiYWNrQm9keTpcbiAgICAgICAgICAnUGV0aXRpb25zIGJ1aWx0IGEgd3JpdHRlbiByZWNvcmQsIHlldCBwYWlyaW5nIHRoZW0gd2l0aCB2aXNpYmxlLCBwZWFjZWZ1bCBwdWJsaWMgY29hbGl0aW9ucyBwcm92ZWQgZXNzZW50aWFsIHRvIHdpbm5pbmcgbmF0aW9uYWwgcmVmb3JtLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTEVHQUxfUFJFQ0VERU5UUzogTGVnYWxQcmVjZWRlbnRJdGVtW10gPSBbXG4gIHtcbiAgICBpZDogJ2Jyb3duXzE5NTQnLFxuICAgIHllYXI6ICcxOTU0JyxcbiAgICB0aXRsZTogJ0Jyb3duIHYuIEJvYXJkIG9mIEVkdWNhdGlvbicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdTdXByZW1lIENvdXJ0IHJ1bGVkIHRoYXQgXCJzZXBhcmF0ZSBidXQgZXF1YWxcIiBwdWJsaWMgc2Nob29scyBhcmUgdW5jb25zdGl0dXRpb25hbC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdicm93ZGVyXzE5NTYnLFxuICAgIHllYXI6ICcxOTU2JyxcbiAgICB0aXRsZTogJ0Jyb3dkZXIgdi4gR2F5bGUnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRmVkZXJhbCBjb3VydHMgc3RydWNrIGRvd24gQWxhYmFtYVx1MjAxOXMgc2VncmVnYXRlZCBjaXR5IGJ1cyBsYXdzIGFmdGVyIHRoZSBNb250Z29tZXJ5IEJveWNvdHQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc21pdGhfMTk0NCcsXG4gICAgeWVhcjogJzE5NDQnLFxuICAgIHRpdGxlOiAnU21pdGggdi4gQWxsd3JpZ2h0JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1N1cHJlbWUgQ291cnQgYmFubmVkIHdoaXRlcy1vbmx5IHByaW1hcnkgZWxlY3Rpb25zIHRoYXQgc2h1dCBCbGFjayBjaXRpemVucyBvdXQgb2Ygdm90aW5nLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OU1RJVFVUSU9OQUxfQ0xBVVNFUzogQ2xhdXNlSXRlbVtdID0gW1xuICB7XG4gICAgaWQ6ICdjbGF1c2VfMTR0aF9lcXVhbCcsXG4gICAgdGFnOiAnMTRUSCBBTUVORE1FTlQnLFxuICAgIHRpdGxlOiAnRXF1YWwgUHJvdGVjdGlvbiAmIEdyYXNzcm9vdHMgRXZpZGVuY2UnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnR3VhcmFudGVlcyBldmVyeSBjaXRpemVuIGVxdWFsIHByb3RlY3Rpb24gdW5kZXIgdGhlIGxhd1x1MjAxNHByb3Zpbmcgc2VncmVnYXRpb24gaGFybXMgc2Nob29scyBhbmQgb3Bwb3J0dW5pdHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2xhdXNlX2NvbW1lcmNlX2NvYWxpdGlvbicsXG4gICAgdGFnOiAnQ09NTUVSQ0UgKyBDT0FMSVRJT04nLFxuICAgIHRpdGxlOiAnSW50ZXJzdGF0ZSBDb21tZXJjZSAmIFB1YmxpYyBCb3ljb3R0cycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdFbXBvd2VycyBDb25ncmVzcyB0byBiYXIgc2VncmVnYXRpb24gaW4gcHVibGljIHRyYW5zaXQsIHJlc3RhdXJhbnRzLCBhbmQgYnVzaW5lc3NlcyBzZXJ2aW5nIHRoZSBwdWJsaWMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2xhdXNlXzE1dGhfdm90aW5nJyxcbiAgICB0YWc6ICcxNVRIIEFNRU5ETUVOVCcsXG4gICAgdGl0bGU6ICdSaWdodCB0byBWb3RlICYgQ2l2aWMgTWFyY2hlcycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdGb3JiaWRzIGRlbnlpbmcgdGhlIGJhbGxvdCBiZWNhdXNlIG9mIHJhY2VcdTIwMTRiYWNrZWQgYnkgcGVhY2VmdWwgbWFyY2hlcyBleHBvc2luZyB1bmZhaXIgdm90aW5nIGJhcnJpZXJzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTEVHSVNMQVRJT05fSVRFTVM6IExlZ2lzbGF0aW9uSXRlbVtdID0gW1xuICB7XG4gICAgaWQ6ICdjcmFfMTk2NF9lcXVhbCcsXG4gICAgeWVhcjogJzE5NjQnLFxuICAgIHRpdGxlOiAnQ2l2aWwgUmlnaHRzIEFjdCBcdTIwMTQgU2Nob29scyAmIEVtcGxveW1lbnQnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRW5mb3JjZWQgc2Nob29sIGRlc2VncmVnYXRpb24gKFRpdGxlIElWKSBhbmQgb3V0bGF3ZWQgd29ya3BsYWNlIGRpc2NyaW1pbmF0aW9uIChUaXRsZSBWSUkpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyYV8xOTY0X3B1YmxpYycsXG4gICAgeWVhcjogJzE5NjQnLFxuICAgIHRpdGxlOiAnQ2l2aWwgUmlnaHRzIEFjdCBcdTIwMTQgUHVibGljIEFjY29tbW9kYXRpb25zJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ091dGxhd2VkIHNlZ3JlZ2F0aW9uIGluIGhvdGVscywgbHVuY2ggY291bnRlcnMsIHRoZWF0ZXJzLCBhbmQgcHVibGljIGZhY2lsaXRpZXMgbmF0aW9ud2lkZSAoVGl0bGUgSUkpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZyYV8xOTY1JyxcbiAgICB5ZWFyOiAnMTk2NScsXG4gICAgdGl0bGU6ICcxOTY1IFZvdGluZyBSaWdodHMgQWN0JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0Jhbm5lZCBkaXNjcmltaW5hdG9yeSBsaXRlcmFjeSB0ZXN0cyBhbmQgYXV0aG9yaXplZCBmZWRlcmFsIG92ZXJzaWdodCB0byBwcm90ZWN0IGJhbGxvdCBhY2Nlc3MuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBMRUdBTF9DSEFJTlM6IExlZ2FsQ2hhaW5Tb2x1dGlvbltdID0gW1xuICB7XG4gICAgaWQ6ICdjaGFpbl9icm93bl9jcmEnLFxuICAgIHByZWNlZGVudElkOiAnYnJvd25fMTk1NCcsXG4gICAgY2xhdXNlSWQ6ICdjbGF1c2VfMTR0aF9lcXVhbCcsXG4gICAgbGVnaXNsYXRpb25JZDogJ2NyYV8xOTY0X2VxdWFsJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdCcm93biB2LiBCb2FyZCBvZiBFZHVjYXRpb24gdXNlZCB0aGUgMTR0aCBBbWVuZG1lbnRcdTIwMTlzIEVxdWFsIFByb3RlY3Rpb24gQ2xhdXNlIHRvIG92ZXJ0dXJuIFwic2VwYXJhdGUgYnV0IGVxdWFsLFwiIGxheWluZyB0aGUgY29uc3RpdHV0aW9uYWwgZ3JvdW5kd29yayBmb3IgdGhlIDE5NjQgQ2l2aWwgUmlnaHRzIEFjdFx1MjAxOXMgc2Nob29sIGFuZCB3b3JrcGxhY2UgcHJvdGVjdGlvbnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hhaW5fYnJvd2Rlcl9wdWJsaWMnLFxuICAgIHByZWNlZGVudElkOiAnYnJvd2Rlcl8xOTU2JyxcbiAgICBjbGF1c2VJZDogJ2NsYXVzZV9jb21tZXJjZV9jb2FsaXRpb24nLFxuICAgIGxlZ2lzbGF0aW9uSWQ6ICdjcmFfMTk2NF9wdWJsaWMnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0Jyb3dkZXIgdi4gR2F5bGUgZXh0ZW5kZWQgZGVzZWdyZWdhdGlvbiBmcm9tIHNjaG9vbHMgdG8gTW9udGdvbWVyeVx1MjAxOXMgcHVibGljIGJ1c2VzOyBjb21iaW5lZCB3aXRoIHNpdC1pbnMgYW5kIENvbmdyZXNzXHUyMDE5cyBDb21tZXJjZSBDbGF1c2UgcG93ZXIsIGl0IGxlZCBkaXJlY3RseSB0byBUaXRsZSBJSSBvZiB0aGUgMTk2NCBDaXZpbCBSaWdodHMgQWN0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NoYWluX3NtaXRoX3ZyYScsXG4gICAgcHJlY2VkZW50SWQ6ICdzbWl0aF8xOTQ0JyxcbiAgICBjbGF1c2VJZDogJ2NsYXVzZV8xNXRoX3ZvdGluZycsXG4gICAgbGVnaXNsYXRpb25JZDogJ3ZyYV8xOTY1JyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdTbWl0aCB2LiBBbGx3cmlnaHQgZW5mb3JjZWQgdGhlIDE1dGggQW1lbmRtZW50IGFnYWluc3Qgd2hpdGVzLW9ubHkgcHJpbWFyaWVzLCBhbmQgZGVjYWRlcyBvZiBncmFzc3Jvb3RzIHZvdGVyIGRyaXZlcyBhbmQgbWFyY2hlcyBjdWxtaW5hdGVkIGluIHRoZSBsYW5kbWFyayAxOTY1IFZvdGluZyBSaWdodHMgQWN0LicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7XG4gIERPV05UT1dOX0RFU1QsXG4gIE1PTlRHT01FUllfSFVCUyxcbiAgU0lUSU5fU1RBR0VTLFxufSBmcm9tICcuLi9kYXRhL2NvbnRlbnQnO1xuaW1wb3J0IHtcbiAgQWN0aXZlQ2FyQW5pbWF0aW9uLFxuICBGbG9hdGluZ05vdGljZSxcbiAgSHViQ29uZmlnLFxuICBQaGFzZUlkLFxuICBTY3JlZW5TdGF0ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJlbmRlclNuYXBzaG90IHtcbiAgc2NyZWVuOiBTY3JlZW5TdGF0ZTtcbiAgcGhhc2U6IFBoYXNlSWQ7XG4gIHRpbWU6IG51bWJlcjtcbiAgZGF5RGVtYW5kczogUmVjb3JkPHN0cmluZywgbnVtYmVyPjtcbiAgYXNzaWdubWVudHM6IFJlY29yZDxzdHJpbmcsIG51bWJlcj47XG4gIG1lZXRpbmdTY2hlZHVsZWQ6IGJvb2xlYW47XG4gIGhpZ2hsaWdodGVkSHViSWQ6IHN0cmluZyB8IG51bGw7XG4gIGhvdmVyZWRIdWJJZDogc3RyaW5nIHwgbnVsbDtcbiAgZGlzcGF0Y2hpbmdBbmltOiBudW1iZXI7IC8vIDAgd2hlbiBpZGxlLCA+MCBkdXJpbmcgc2hpZnQgZGlzcGF0Y2ggd2F2ZVxuICBjYXJzOiBBY3RpdmVDYXJBbmltYXRpb25bXTtcbiAgbm90aWNlczogRmxvYXRpbmdOb3RpY2VbXTtcbiAgc2l0SW5JbmRleDogbnVtYmVyO1xuICBwdWJsaWNTdXBwb3J0OiBudW1iZXI7XG4gIG1vcmFsQ29hbGl0aW9uOiBudW1iZXI7XG4gIGRpc2NpcGxpbmVTY29yZTogbnVtYmVyO1xuICBsaW5rZWRDaGFpbkNvdW50OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBCb2FyZFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIGltYWdlczogUmVjb3JkPHN0cmluZywgSFRNTEltYWdlRWxlbWVudD4gPSB7fTtcbiAgcHJpdmF0ZSBsb2FkZWRJbWFnZXM6IFJlY29yZDxzdHJpbmcsIGJvb2xlYW4+ID0ge307XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMucHJlbG9hZEltYWdlcygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRJbWFnZXMoKTogdm9pZCB7XG4gICAgY29uc3QgbWFuaWZlc3Q6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gICAgICB0aXRsZU11cmFsOiAnYXNzZXRzL2JhY2tncm91bmRzL3RpdGxlX211cmFsLnBuZycsXG4gICAgICBtYXBCZzogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9tb250Z29tZXJ5X21hcF9iZy5wbmcnLFxuICAgICAgc2VkYW46ICdhc3NldHMvc3ByaXRlcy9jYXJwb29sX3NlZGFuLnBuZycsXG4gICAgICBjaHVyY2g6ICdhc3NldHMvc3ByaXRlcy9odWJfY2h1cmNoLnBuZycsXG4gICAgICBzZWFsOiAnYXNzZXRzL3Nwcml0ZXMvY291cnRob3VzZV9zZWFsLnBuZycsXG4gICAgfTtcbiAgICBmb3IgKGNvbnN0IFtrZXksIHNyY10gb2YgT2JqZWN0LmVudHJpZXMobWFuaWZlc3QpKSB7XG4gICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICAgIHRoaXMubG9hZGVkSW1hZ2VzW2tleV0gPSB0cnVlO1xuICAgICAgfTtcbiAgICAgIGltZy5zcmMgPSBzcmM7XG4gICAgICB0aGlzLmltYWdlc1trZXldID0gaW1nO1xuICAgIH1cbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgTWF0aC5mbG9vcihyZWN0LndpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoKSk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0KSk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgZ2V0TWFwVmlld3BvcnQoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSB7XG4gICAgY29uc3Qgd3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya3NwYWNlJyk7XG4gICAgY29uc3QgcGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2lkZS1wYW5lbCcpO1xuICAgIGlmICh3cykge1xuICAgICAgY29uc3Qgd3IgPSB3cy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmICh3ci53aWR0aCA+IDAgJiYgd3IuaGVpZ2h0ID4gMCkge1xuICAgICAgICBjb25zdCBwYW5lbFZpc2libGUgPSBwYW5lbCAmJiAhcGFuZWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICAgICAgaWYgKHBhbmVsVmlzaWJsZSkge1xuICAgICAgICAgIGNvbnN0IHByID0gcGFuZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgICAgY29uc3Qgc3RhY2tlZCA9IHByLndpZHRoID4gd3Iud2lkdGggKiAwLjg1O1xuICAgICAgICAgIGlmIChzdGFja2VkKSB7XG4gICAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgICB4OiB3ci5sZWZ0LFxuICAgICAgICAgICAgICB5OiB3ci50b3AsXG4gICAgICAgICAgICAgIHc6IE1hdGgubWF4KDIwMCwgd3Iud2lkdGgpLFxuICAgICAgICAgICAgICBoOiBNYXRoLm1heCgxMjAsIHByLnRvcCAtIHdyLnRvcCAtIDgpLFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgIHg6IHdyLmxlZnQsXG4gICAgICAgICAgICB5OiB3ci50b3AsXG4gICAgICAgICAgICB3OiBNYXRoLm1heCgyMDAsIHByLmxlZnQgLSB3ci5sZWZ0IC0gMTApLFxuICAgICAgICAgICAgaDogTWF0aC5tYXgoMTQwLCB3ci5oZWlnaHQpLFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHsgeDogd3IubGVmdCwgeTogd3IudG9wLCB3OiB3ci53aWR0aCwgaDogd3IuaGVpZ2h0IH07XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB0aGlzLndpZHRoIDw9IDcyMDtcbiAgICBjb25zdCB0b3BQYWQgPSBpc1BvcnRyYWl0ID8gOTIgOiA2ODtcbiAgICBjb25zdCByaWdodFJlc2VydmUgPSBpc1BvcnRyYWl0ID8gMTIgOiBNYXRoLm1pbigzNzIsIHRoaXMud2lkdGggKiAwLjQ0KTtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gaXNQb3J0cmFpdCA/IHRoaXMuaGVpZ2h0ICogMC40OCA6IDE2O1xuICAgIHJldHVybiB7XG4gICAgICB4OiAxMixcbiAgICAgIHk6IHRvcFBhZCxcbiAgICAgIHc6IE1hdGgubWF4KDIyMCwgdGhpcy53aWR0aCAtIHJpZ2h0UmVzZXJ2ZSAtIDE4KSxcbiAgICAgIGg6IE1hdGgubWF4KDE2MCwgdGhpcy5oZWlnaHQgLSB0b3BQYWQgLSBib3R0b21SZXNlcnZlKSxcbiAgICB9O1xuICB9XG5cbiAgaHViVG9TY3JlZW4obng6IG51bWJlciwgbnk6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgdnAgPSB0aGlzLmdldE1hcFZpZXdwb3J0KCk7XG4gICAgLy8gUmVtYXAgbm9ybWFsaXplZCBjb29yZGluYXRlcyAoMC4xMi4uMC42MCwgMC4yMi4uMC43OCkgY2xlYW5seSBpbnNpZGUgdGhlIGFjdGl2ZSBtYXAgZnJhbWVcbiAgICBjb25zdCB1ID0gKG54IC0gMC4wOCkgLyAwLjU2O1xuICAgIGNvbnN0IHYgPSAobnkgLSAwLjE2KSAvIDAuNjg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHZwLnggKyBNYXRoLm1heCgwLjA4LCBNYXRoLm1pbigwLjkyLCB1KSkgKiB2cC53LFxuICAgICAgeTogdnAueSArIE1hdGgubWF4KDAuMTIsIE1hdGgubWluKDAuODgsIHYpKSAqIHZwLmgsXG4gICAgfTtcbiAgfVxuXG4gIGhpdFRlc3RIdWIoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiBIdWJDb25maWcgfCBudWxsIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeCA9IGNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3QgeSA9IGNsaWVudFkgLSByZWN0LnRvcDtcbiAgICBjb25zdCBoaXRSYWRpdXMgPSB0aGlzLndpZHRoIDw9IDg2MCA/IDQwIDogNDY7XG4gICAgZm9yIChjb25zdCBodWIgb2YgTU9OVEdPTUVSWV9IVUJTKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmh1YlRvU2NyZWVuKGh1Yi5ueCwgaHViLm55KTtcbiAgICAgIGNvbnN0IGR4ID0geCAtIHBvcy54O1xuICAgICAgY29uc3QgZHkgPSB5IC0gcG9zLnk7XG4gICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gaGl0UmFkaXVzICogaGl0UmFkaXVzKSB7XG4gICAgICAgIHJldHVybiBodWI7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcmVuZGVyKHNuYXA6IFJlbmRlclNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBCYXNlIHdhcm0gbmV3c3ByaW50IHBhcmNobWVudCBmaWxsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRjRFQ0Q4JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlbmRlclRpdGxlQmFja2Ryb3Aoc25hcC50aW1lKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5waGFzZSA9PT0gMSkge1xuICAgICAgdGhpcy5yZW5kZXJQaGFzZTFNYXAoc25hcCk7XG4gICAgfSBlbHNlIGlmIChzbmFwLnBoYXNlID09PSAyKSB7XG4gICAgICB0aGlzLnJlbmRlclBoYXNlMlN0YWdlKHNuYXApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlclBoYXNlM0JhY2tkcm9wKHNuYXApO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyUGFwZXJGcmFtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZUJhY2tkcm9wKHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGlmICh0aGlzLmxvYWRlZEltYWdlcy50aXRsZU11cmFsKSB7XG4gICAgICB0aGlzLmRyYXdDb3ZlckltYWdlKHRoaXMuaW1hZ2VzLnRpdGxlTXVyYWwsIDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0LCAwLjkyKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBtaWQtY2VudHVyeSBhcmNoaXZhbCB0aW1lbGluZSByaWJib24gYXQgYm90dG9tXG4gICAgY29uc3QgcmliYm9uWSA9IHRoaXMuaGVpZ2h0IC0gNDY7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDMxLCAzNSwgMzgsIDAuODUpJztcbiAgICBjdHguZmlsbFJlY3QoMCwgcmliYm9uWSwgdGhpcy53aWR0aCwgNDYpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjQjY4NjJDJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCByaWJib25ZKTtcbiAgICBjdHgubGluZVRvKHRoaXMud2lkdGgsIHJpYmJvblkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE1vdmluZyB2aW50YWdlIGNhcnBvb2wgc2VkYW4gYWxvbmcgdGhlIHRpbWVsaW5lIHJvYWRcbiAgICBpZiAodGhpcy5sb2FkZWRJbWFnZXMuc2VkYW4pIHtcbiAgICAgIGNvbnN0IGNhclcgPSA2ODtcbiAgICAgIGNvbnN0IGNhckggPSAzNDtcbiAgICAgIGNvbnN0IHRyYXZlbCA9ICgodGltZSAqIDUyKSAlICh0aGlzLndpZHRoICsgMTIwKSkgLSA2MDtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5pbWFnZXMuc2VkYW4sIHRyYXZlbCwgcmliYm9uWSArIDYsIGNhclcsIGNhckgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGhhc2UxTWFwKHNuYXA6IFJlbmRlclNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdnAgPSB0aGlzLmdldE1hcFZpZXdwb3J0KCk7XG5cbiAgICAvLyBEcmF3IHZpbnRhZ2UgTW9udGdvbWVyeSBtYXAgYmFja2dyb3VuZCBhY3Jvc3Mgdmlld3BvcnRcbiAgICBpZiAodGhpcy5sb2FkZWRJbWFnZXMubWFwQmcpIHtcbiAgICAgIHRoaXMuZHJhd0NvdmVySW1hZ2UodGhpcy5pbWFnZXMubWFwQmcsIDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0LCAwLjg4KTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgZWRpdG9yaWFsIHZpZ25ldHRlIGFyb3VuZCB0aGUgYWN0aXZlIG1hcCBhcmVhXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ0LCAyMzYsIDIxNiwgMC4yNCknO1xuICAgIGN0eC5maWxsUmVjdCh2cC54LCB2cC55LCB2cC53LCB2cC5oKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFGMjMyNic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVJlY3QodnAueCwgdnAueSwgdnAudywgdnAuaCk7XG5cbiAgICAvLyBFZGl0b3JpYWwgY2FydG9ncmFwaGljIGhlYWRlciBiYWRnZSBpbnNpZGUgbWFwIChkZXNrdG9wIC8gc3BhY2lvdXMgdmlld3BvcnRzIG9ubHkpXG4gICAgaWYgKHZwLmggPj0gMzAwICYmIHZwLncgPj0gNDYwKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjUwLCAyNDUsIDIzMiwgMC45MiknO1xuICAgICAgY3R4LmZpbGxSZWN0KHZwLnggKyAxMCwgdnAueSArIDEwLCBNYXRoLm1pbigyNzIsIHZwLncgLSAyMCksIDQyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUYyMzI2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc3Ryb2tlUmVjdCh2cC54ICsgMTAsIHZwLnkgKyAxMCwgTWF0aC5taW4oMjcyLCB2cC53IC0gMjApLCA0Mik7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzIzNTM1Qic7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFRleHQoJ01PTlRHT01FUlkgRElTUEFUQ0ggR1JJRCBcdTIwMjIgMTk1NVx1MjAxMzU2JywgdnAueCArIDE4LCB2cC55ICsgMjUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMUYyMzI2JztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgICBjdHguZmlsbFRleHQoJ1RhcCBhbnkgaHViIHRvIGFzc2lnbiB2b2x1bnRlZXIgY2FycycsIHZwLnggKyAxOCwgdnAueSArIDQzKTtcbiAgICB9XG5cbiAgICBjb25zdCBkb3dudG93biA9IHRoaXMuaHViVG9TY3JlZW4oRE9XTlRPV05fREVTVC5ueCwgRE9XTlRPV05fREVTVC5ueSk7XG5cbiAgICAvLyBEcmF3IGRhc2hlZCBjaGFyY29hbC9icmFzcyByb3V0ZXMgZnJvbSBlYWNoIGh1YiB0byBEb3dudG93biBTcXVhcmVcbiAgICBmb3IgKGNvbnN0IGh1YiBvZiBNT05UR09NRVJZX0hVQlMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuaHViVG9TY3JlZW4oaHViLm54LCBodWIubnkpO1xuICAgICAgY29uc3QgYXNzaWduZWQgPSBzbmFwLmFzc2lnbm1lbnRzW2h1Yi5pZF0gfHwgMDtcbiAgICAgIGNvbnN0IGRlbWFuZCA9IHNuYXAuZGF5RGVtYW5kc1todWIuaWRdIHx8IDA7XG4gICAgICBjb25zdCBjb3ZlcmVkID0gYXNzaWduZWQgKiAxMiA+PSBkZW1hbmQgJiYgZGVtYW5kID4gMDtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocG9zLngsIHBvcy55KTtcbiAgICAgIGNvbnN0IG1pZFggPSAocG9zLnggKyBkb3dudG93bi54KSAqIDAuNTtcbiAgICAgIGNvbnN0IG1pZFkgPSAocG9zLnkgKyBkb3dudG93bi55KSAqIDAuNSAtIDE0O1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8obWlkWCwgbWlkWSwgZG93bnRvd24ueCwgZG93bnRvd24ueSk7XG5cbiAgICAgIGN0eC5zZXRMaW5lRGFzaChhc3NpZ25lZCA+IDAgPyBbMTAsIDZdIDogWzUsIDddKTtcbiAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IGFzc2lnbmVkID4gMCA/IC1zbmFwLnRpbWUgKiAyOCA6IDA7XG4gICAgICBjdHgubGluZVdpZHRoID0gYXNzaWduZWQgPiAwID8gNCA6IDIuMjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvdmVyZWQgPyAnIzJDN0E0QicgOiBhc3NpZ25lZCA+IDAgPyAnIzIzNTM1QicgOiAncmdiYSgzMSwgMzUsIDM4LCAwLjQ1KSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgYW5pbWF0ZWQgY2FycG9vbCBzZWRhbnMgYWxvbmcgYXNzaWduZWQgcm91dGVzXG4gICAgZm9yIChjb25zdCBjYXIgb2Ygc25hcC5jYXJzKSB7XG4gICAgICBjb25zdCBodWIgPSBNT05UR09NRVJZX0hVQlMuZmluZCgoaCkgPT4gaC5pZCA9PT0gY2FyLmh1YklkKTtcbiAgICAgIGlmICghaHViKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5odWJUb1NjcmVlbihodWIubngsIGh1Yi5ueSk7XG4gICAgICBjb25zdCBlbmQgPSBkb3dudG93bjtcbiAgICAgIGNvbnN0IHQgPSBjYXIucHJvZ3Jlc3M7XG4gICAgICBjb25zdCBtaWRYID0gKHN0YXJ0LnggKyBlbmQueCkgKiAwLjU7XG4gICAgICBjb25zdCBtaWRZID0gKHN0YXJ0LnkgKyBlbmQueSkgKiAwLjUgLSAxNCArIGNhci5sYW5lT2Zmc2V0O1xuXG4gICAgICAvLyBRdWFkcmF0aWMgQmV6aWVyIHBvaW50ICYgdGFuZ2VudFxuICAgICAgY29uc3QgaW52ID0gMSAtIHQ7XG4gICAgICBjb25zdCBjeCA9IGludiAqIGludiAqIHN0YXJ0LnggKyAyICogaW52ICogdCAqIG1pZFggKyB0ICogdCAqIGVuZC54O1xuICAgICAgY29uc3QgY3kgPSBpbnYgKiBpbnYgKiBzdGFydC55ICsgMiAqIGludiAqIHQgKiBtaWRZICsgdCAqIHQgKiBlbmQueTtcbiAgICAgIGNvbnN0IHR4ID0gMiAqIGludiAqIChtaWRYIC0gc3RhcnQueCkgKyAyICogdCAqIChlbmQueCAtIG1pZFgpO1xuICAgICAgY29uc3QgdHkgPSAyICogaW52ICogKG1pZFkgLSBzdGFydC55KSArIDIgKiB0ICogKGVuZC55IC0gbWlkWSk7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIodHksIHR4KSArIChjYXIuZGlyZWN0aW9uIDwgMCA/IE1hdGguUEkgOiAwKTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICAgIGN0eC5yb3RhdGUoYW5nbGUpO1xuICAgICAgaWYgKHRoaXMubG9hZGVkSW1hZ2VzLnNlZGFuKSB7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5pbWFnZXMuc2VkYW4sIC0yMiwgLTExLCA0NCwgMjIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMjM1MzVCJztcbiAgICAgICAgY3R4LmZpbGxSZWN0KC0xNCwgLTcsIDI4LCAxNCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgRG93bnRvd24gU3F1YXJlIGNlbnRyYWwgZGVzdGluYXRpb24gbWFya2VyXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxRjIzMjYnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGRvd250b3duLngsIGRvd250b3duLnksIDIwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0I2ODYyQyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkFGNUU4JztcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnV09SSycsIGRvd250b3duLngsIGRvd250b3duLnkgKyAzKTtcblxuICAgIC8vIERvd250b3duIGxhYmVsIHBpbGxcbiAgICB0aGlzLmRyYXdNYXBQaWxsKGRvd250b3duLngsIGRvd250b3duLnkgKyAzMiwgJ0RPV05UT1dOIFNRVUFSRScsICcjMUYyMzI2JywgJyNGQUY1RTgnKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRHJhdyBlYWNoIG5laWdoYm9yaG9vZCBwaWNrdXAgaHViXG4gICAgZm9yIChjb25zdCBodWIgb2YgTU9OVEdPTUVSWV9IVUJTKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmh1YlRvU2NyZWVuKGh1Yi5ueCwgaHViLm55KTtcbiAgICAgIGNvbnN0IGFzc2lnbmVkID0gc25hcC5hc3NpZ25tZW50c1todWIuaWRdIHx8IDA7XG4gICAgICBjb25zdCBkZW1hbmQgPSBzbmFwLmRheURlbWFuZHNbaHViLmlkXSB8fCAwO1xuICAgICAgY29uc3QgY292ZXJlZCA9IGFzc2lnbmVkICogMTIgPj0gZGVtYW5kICYmIGRlbWFuZCA+IDA7XG4gICAgICBjb25zdCBpc0hpZ2hsaWdodGVkID0gc25hcC5oaWdobGlnaHRlZEh1YklkID09PSBodWIuaWQ7XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSBzbmFwLmhvdmVyZWRIdWJJZCA9PT0gaHViLmlkO1xuXG4gICAgICAvLyBQdWxzaW5nIGJyYXNzIHR1dG9yaWFsIC8gZm9jdXMgcmluZ1xuICAgICAgaWYgKGlzSGlnaGxpZ2h0ZWQgfHwgaXNIb3ZlcmVkKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHNuYXAudGltZSAqIDUpICogMC4xNDtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNIaWdobGlnaHRlZCA/ICcjQjY4NjJDJyA6ICcjMjM1MzVCJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzSGlnaGxpZ2h0ZWQgPyA0IDogMi41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCAzMCAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gSHViIGNpcmNsZSBwbGF0ZVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb3ZlcmVkID8gJyNFN0Y0RUMnIDogJyNGQUY1RTgnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY292ZXJlZCA/ICcjMkM3QTRCJyA6IGFzc2lnbmVkID4gMCA/ICcjMjM1MzVCJyA6ICcjOUIyQzJDJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIDI0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBJY29uIGluc2lkZSBodWJcbiAgICAgIGlmIChodWIuaXNNZWV0aW5nSGFsbCAmJiB0aGlzLmxvYWRlZEltYWdlcy5jaHVyY2gpIHtcbiAgICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmltYWdlcy5jaHVyY2gsIHBvcy54IC0gMTYsIHBvcy55IC0gMTgsIDMyLCAzMik7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubG9hZGVkSW1hZ2VzLnNlZGFuKSB7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5pbWFnZXMuc2VkYW4sIHBvcy54IC0gMTcsIHBvcy55IC0gOSwgMzQsIDE3KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzFGMjMyNic7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHguZmlsbFRleHQoJ0hVQicsIHBvcy54LCBwb3MueSArIDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBBc3NpZ25lZCBjb3VudCBiYWRnZSBvbiB0b3AtcmlnaHQgb2YgaHViXG4gICAgICBjdHguZmlsbFN0eWxlID0gYXNzaWduZWQgPiAwID8gJyMyMzUzNUInIDogJyM5QjJDMkMnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwb3MueCArIDE4LCBwb3MueSAtIDE3LCAxMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkFGNUU4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGQUY1RTgnO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke2Fzc2lnbmVkfWAsIHBvcy54ICsgMTgsIHBvcy55IC0gMTMpO1xuXG4gICAgICAvLyBIdWIgbmFtZSArIGNvbW11dGVyIGRlbWFuZCBwaWxsIGJlbG93XG4gICAgICBjb25zdCBsYWJlbCA9IGAke2h1Yi5uYW1lLnRvVXBwZXJDYXNlKCl9ICgke2RlbWFuZH0pYDtcbiAgICAgIHRoaXMuZHJhd01hcFBpbGwoXG4gICAgICAgIHBvcy54LFxuICAgICAgICBwb3MueSArIDM2LFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgY292ZXJlZCA/ICcjMkM3QTRCJyA6ICcjRkFGNUU4JyxcbiAgICAgICAgY292ZXJlZCA/ICcjRkFGNUU4JyA6ICcjMUYyMzI2J1xuICAgICAgKTtcblxuICAgICAgaWYgKGh1Yi5pc01lZXRpbmdIYWxsICYmIHNuYXAubWVldGluZ1NjaGVkdWxlZCkge1xuICAgICAgICB0aGlzLmRyYXdNYXBQaWxsKHBvcy54LCBwb3MueSAtIDM0LCAnTUVFVElORyBTRVQnLCAnI0I2ODYyQycsICcjRkZGREY3Jyk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEZsb2F0aW5nIGNpdmljIGZlZWRiYWNrIG5vdGljZXNcbiAgICBmb3IgKGNvbnN0IG4gb2Ygc25hcC5ub3RpY2VzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmh1YlRvU2NyZWVuKG4ubngsIG4ubnkpO1xuICAgICAgY29uc3QgdCA9IG4uYWdlIC8gbi5kdXJhdGlvbjtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHQpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgdGhpcy5kcmF3TWFwUGlsbChwb3MueCwgcG9zLnkgLSAzOCAtIHQgKiAzNCwgbi50ZXh0LCBuLmNvbG9yLCAnI0ZBRjVFOCcpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaGFzZTJTdGFnZShzbmFwOiBSZW5kZXJTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IGlzTmFycm93ID0gdGhpcy53aWR0aCA8PSA4NjA7XG4gICAgY29uc3Qgc3RhZ2VXID0gaXNOYXJyb3cgPyB0aGlzLndpZHRoIC0gMjQgOiB0aGlzLndpZHRoIC0gTWF0aC5taW4oMzkwLCB0aGlzLndpZHRoICogMC40NSk7XG4gICAgY29uc3Qgc3RhZ2VIID0gaXNOYXJyb3cgPyB0aGlzLmhlaWdodCAqIDAuMzggOiB0aGlzLmhlaWdodCAtIDk2O1xuICAgIGNvbnN0IHN4ID0gMTQ7XG4gICAgY29uc3Qgc3kgPSBpc05hcnJvdyA/IDg4IDogNzQ7XG5cbiAgICAvLyBTdWJ0bGUgdmludGFnZSBtYXAgdGV4dHVyZSBiZWhpbmQgdGhlIHN0cmF0ZWd5IGRpYWdyYW1cbiAgICBpZiAodGhpcy5sb2FkZWRJbWFnZXMubWFwQmcpIHtcbiAgICAgIHRoaXMuZHJhd0NvdmVySW1hZ2UodGhpcy5pbWFnZXMubWFwQmcsIDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0LCAwLjIyKTtcbiAgICB9XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTAsIDI0NSwgMjMyLCAwLjg4KSc7XG4gICAgY3R4LmZpbGxSZWN0KHN4LCBzeSwgc3RhZ2VXLCBzdGFnZUgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUYyMzI2JztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlUmVjdChzeCwgc3ksIHN0YWdlVywgc3RhZ2VIKTtcblxuICAgIC8vIEVkaXRvcmlhbCB0aXRsZSBpbnNpZGUgc3RhZ2VcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5QjJDMkMnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQoJ1BIQVNFIElJIFx1MjAyMiBOT05WSU9MRU5UIFNUUkFURUdJQyBESVNDSVBMSU5FIFBBVEhXQVkgKDE5NjBcdTIwMTMxOTYzKScsIHN4ICsgMTYsIHN5ICsgMjYpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMUYyMzI2JztcbiAgICBjdHguZm9udCA9ICc3MDAgMjBweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dCgnRnJvbSBZb3V0aCBXb3Jrc2hvcHMgdG8gTmF0aW9uYWwgQ29hbGl0aW9uJywgc3ggKyAxNiwgc3kgKyA1Mik7XG5cbiAgICAvLyBEcmF3IDMgY29ubmVjdGVkIHRpbWVsaW5lIG5vZGVzXG4gICAgY29uc3Qgbm9kZVkgPSBzeSArIHN0YWdlSCAqIDAuNTI7XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDU0LCBzdGFnZVcgKiAwLjE2KTtcbiAgICBjb25zdCBzdGVwU3BhbiA9IChzdGFnZVcgLSBwYWRYICogMikgLyAyO1xuXG4gICAgLy8gQ29ubmVjdGluZyBicmFzcy9pbmsgdHJhY2sgbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUYyMzI2JztcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhzeCArIHBhZFgsIG5vZGVZKTtcbiAgICBjdHgubGluZVRvKHN4ICsgcGFkWCArIHN0ZXBTcGFuICogMiwgbm9kZVkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEFuaW1hdGVkIHByb2dyZXNzIGluayBmaWxsXG4gICAgY29uc3QgcHJvZ1ggPSBzeCArIHBhZFggKyBzdGVwU3BhbiAqIE1hdGgubWluKDIsIHNuYXAuc2l0SW5JbmRleCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNCNjg2MkMnO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHN4ICsgcGFkWCwgbm9kZVkpO1xuICAgIGN0eC5saW5lVG8ocHJvZ1gsIG5vZGVZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBTSVRJTl9TVEFHRVMuZm9yRWFjaCgoc3RhZ2UsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgbnggPSBzeCArIHBhZFggKyBzdGVwU3BhbiAqIGlkeDtcbiAgICAgIGNvbnN0IGRvbmUgPSBpZHggPCBzbmFwLnNpdEluSW5kZXg7XG4gICAgICBjb25zdCBjdXJyZW50ID0gaWR4ID09PSBzbmFwLnNpdEluSW5kZXg7XG5cbiAgICAgIGlmIChjdXJyZW50KSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHNuYXAudGltZSAqIDQpICogMC4xO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0I2ODYyQyc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMobngsIG5vZGVZLCAzNCAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGRvbmUgPyAnIzJDN0E0QicgOiBjdXJyZW50ID8gJyMyMzUzNUInIDogJyNFNkRBQzAnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxRjIzMjYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobngsIG5vZGVZLCAyNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGRvbmUgfHwgY3VycmVudCA/ICcjRkFGNUU4JyA6ICcjMUYyMzI2JztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxNHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChkb25lID8gJ1x1MjcxMycgOiBgMCR7aWR4ICsgMX1gLCBueCwgbm9kZVkgKyA1KTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMUYyMzI2JztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgICBjb25zdCBzaG9ydFRpdGxlID0gaWR4ID09PSAwID8gJ1JvbGVwbGF5IFdvcmtzaG9wJyA6IGlkeCA9PT0gMSA/ICdMdW5jaCBDb3VudGVyIFNpdC1JbicgOiAnQ29hbGl0aW9uICYgTWFyY2gnO1xuICAgICAgY3R4LmZpbGxUZXh0KHNob3J0VGl0bGUsIG54LCBub2RlWSArIDQ2KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzRBNEY1NCc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFRleHQoc3RhZ2UueWVhckxhYmVsLCBueCwgbm9kZVkgKyA2Mik7XG4gICAgfSk7XG5cbiAgICAvLyBCb3R0b20gY29hbGl0aW9uIG1ldGVycyBpbnNpZGUgc3RhZ2VcbiAgICBpZiAoc3RhZ2VIID4gMjIwKSB7XG4gICAgICBjb25zdCBiYXJZID0gc3kgKyBzdGFnZUggLSA1NDtcbiAgICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigyMDAsIChzdGFnZVcgLSA2MCkgLyAzKTtcbiAgICAgIGNvbnN0IG1ldHJpY3MgPSBbXG4gICAgICAgIHsgbGFiZWw6ICdQVUJMSUMgU1VQUE9SVCcsIHZhbDogc25hcC5wdWJsaWNTdXBwb3J0LCBjb2w6ICcjMjM1MzVCJyB9LFxuICAgICAgICB7IGxhYmVsOiAnTU9SQUwgQ09BTElUSU9OJywgdmFsOiBzbmFwLm1vcmFsQ29hbGl0aW9uLCBjb2w6ICcjQjY4NjJDJyB9LFxuICAgICAgICB7IGxhYmVsOiAnRElTQ0lQTElORScsIHZhbDogc25hcC5kaXNjaXBsaW5lU2NvcmUsIGNvbDogJyMyQzdBNEInIH0sXG4gICAgICBdO1xuICAgICAgbWV0cmljcy5mb3JFYWNoKChtLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IGJ4ID0gc3ggKyAxNiArIGkgKiAoYmFyVyArIDE0KTtcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMUYyMzI2JztcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHguZmlsbFRleHQoYCR7bS5sYWJlbH06ICR7bS52YWx9JWAsIGJ4LCBiYXJZKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRTZEQUMwJztcbiAgICAgICAgY3R4LmZpbGxSZWN0KGJ4LCBiYXJZICsgNiwgYmFyVywgMTIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gbS5jb2w7XG4gICAgICAgIGN0eC5maWxsUmVjdChieCwgYmFyWSArIDYsIChiYXJXICogTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBtLnZhbCkpKSAvIDEwMCwgMTIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFGMjMyNic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KGJ4LCBiYXJZICsgNiwgYmFyVywgMTIpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGhhc2UzQmFja2Ryb3Aoc25hcDogUmVuZGVyU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBpZiAodGhpcy5sb2FkZWRJbWFnZXMudGl0bGVNdXJhbCkge1xuICAgICAgdGhpcy5kcmF3Q292ZXJJbWFnZSh0aGlzLmltYWdlcy50aXRsZU11cmFsLCAwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCwgMC4yKTtcbiAgICB9XG5cbiAgICAvLyBEaWduaWZpZWQgd2F0ZXJtYXJrIGNvdXJ0aG91c2Ugc2VhbCBjZW50ZXJlZCBiZWhpbmQgdGhlIExlZ2FsIEJvYXJkXG4gICAgaWYgKHRoaXMubG9hZGVkSW1hZ2VzLnNlYWwpIHtcbiAgICAgIGNvbnN0IHNpemUgPSBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjQyO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMTQ7XG4gICAgICBjdHguZHJhd0ltYWdlKFxuICAgICAgICB0aGlzLmltYWdlcy5zZWFsLFxuICAgICAgICAodGhpcy53aWR0aCAtIHNpemUpICogMC41LFxuICAgICAgICAodGhpcy5oZWlnaHQgLSBzaXplKSAqIDAuNSxcbiAgICAgICAgc2l6ZSxcbiAgICAgICAgc2l6ZVxuICAgICAgKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGFuaW1hdGVkIGFyY2hpdmFsIGdvbGQgZ3JpZCBsaW5lc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTgyLCAxMzQsIDQ0LCAwLjE2KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3Qgc3RlcCA9IDQ4O1xuICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy53aWR0aDsgeCArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCB0aGlzLmhlaWdodCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgdGhpcy5oZWlnaHQ7IHkgKz0gc3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odGhpcy53aWR0aCwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gUHJvZ3Jlc3Mgc2VhbCBzdGFtcCBwdWxzZSB3aGVuIGNoYWlucyBhcmUgbGlua2VkXG4gICAgaWYgKHNuYXAubGlua2VkQ2hhaW5Db3VudCA+IDApIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0NCwgMTIyLCA3NSwgMC4wOCknO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGFwZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDMxLCAzNSwgMzgsIDAuMjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICBjdHguc3Ryb2tlUmVjdCgzLCAzLCB0aGlzLndpZHRoIC0gNiwgdGhpcy5oZWlnaHQgLSA2KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWFwUGlsbChcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGJnOiBzdHJpbmcsXG4gICAgZmc6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMC41cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHcgPSBjdHgubWVhc3VyZVRleHQodGV4dCkud2lkdGggKyAxNDtcbiAgICBjb25zdCBoID0gMjA7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUYyMzI2JztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHcgLyAyLCBjeSAtIGggLyAyLCB3LCBoKTtcbiAgICBjdHguc3Ryb2tlUmVjdChjeCAtIHcgLyAyLCBjeSAtIGggLyAyLCB3LCBoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZmc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgY3gsIGN5ICsgMC41KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q292ZXJJbWFnZShcbiAgICBpbWc6IEhUTUxJbWFnZUVsZW1lbnQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgaXcgPSBpbWcubmF0dXJhbFdpZHRoIHx8IDE7XG4gICAgY29uc3QgaWggPSBpbWcubmF0dXJhbEhlaWdodCB8fCAxO1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIGl3LCBoIC8gaWgpO1xuICAgIGNvbnN0IGR3ID0gaXcgKiBzY2FsZTtcbiAgICBjb25zdCBkaCA9IGloICogc2NhbGU7XG4gICAgY29uc3QgZHggPSB4ICsgKHcgLSBkdykgKiAwLjU7XG4gICAgY29uc3QgZHkgPSB5ICsgKGggLSBkaCkgKiAwLjU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICBjdHguZHJhd0ltYWdlKGltZywgZHgsIGR5LCBkdywgZGgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBkZWxldGVTdGF0ZSxcbiAgbG9hZFN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlU3RhdGUsXG59IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQm9hcmRSZW5kZXJlciB9IGZyb20gJy4uL2NhbnZhcy9Cb2FyZFJlbmRlcmVyJztcbmltcG9ydCB7XG4gIEJPWUNPVFRfREFZUyxcbiAgQ09OQ0VQVFMsXG4gIENPTlNUSVRVVElPTkFMX0NMQVVTRVMsXG4gIExFR0FMX0NIQUlOUyxcbiAgTEVHQUxfUFJFQ0VERU5UUyxcbiAgTEVHSVNMQVRJT05fSVRFTVMsXG4gIE1PTlRHT01FUllfSFVCUyxcbiAgU0lUSU5fU1RBR0VTLFxufSBmcm9tICcuLi9kYXRhL2NvbnRlbnQnO1xuaW1wb3J0IHtcbiAgQWN0aXZlQ2FyQW5pbWF0aW9uLFxuICBDb25jZXB0SWQsXG4gIEZsb2F0aW5nTm90aWNlLFxuICBHYW1lSGFuZGxlLFxuICBHYW1lUnVudGltZVN0YXRlLFxuICBQaGFzZUlkLFxuICBTYXZlZFByb2dyZXNzLFxuICBTY3JlZW5TdGF0ZSxcbiAgU2l0SW5DaG9pY2UsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYm95Y290dF90b19iYWxsb3RfcnVuX3YxJztcbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ2JveWNvdHRfdG9fYmFsbG90X2hpZ2hfc2NvcmUnO1xuY29uc3QgQ09NTVVURVJTX1BFUl9DQVIgPSAxMjtcblxuaW50ZXJmYWNlIE1vZGFsU3BlYyB7XG4gIGtpY2tlcjogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5SHRtbDogc3RyaW5nO1xuICBidXR0b25zOiBBcnJheTx7XG4gICAgbGFiZWw6IHN0cmluZztcbiAgICB2YXJpYW50PzogJ3ByaW1hcnknIHwgJ2JyYXNzJyB8ICdjcmltc29uJyB8ICdkZWZhdWx0JztcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkO1xuICB9Pjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBCb2FyZFJlbmRlcmVyO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZENvbnRyb2xsZXI7XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aW1lbGluZVBpbGxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsaW5lLXBpbGxzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdFN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc3RyaXAnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzaWRlUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2lkZS1wYW5lbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxlZ2FsQm9hcmRVaSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWdhbC1ib2FyZC11aScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGFnJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnRIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQtaHVkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWtpY2tlcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYm9keScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsRm9vdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWZvb3RlcicpIGFzIEhUTUxFbGVtZW50O1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwaGFzZTogUGhhc2VJZCA9IDE7XG4gIHByaXZhdGUgZGF5SW5kZXggPSAwO1xuICBwcml2YXRlIGdhcyA9IDk7XG4gIHByaXZhdGUgbW9yYWxlID0gODA7XG4gIHByaXZhdGUgdG90YWxEcml2ZXJzID0gNDtcbiAgcHJpdmF0ZSBhc3NpZ25tZW50czogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICBwcml2YXRlIG1lZXRpbmdTY2hlZHVsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkYXlzQ292ZXJlZFRvdGFsID0gMDtcbiAgcHJpdmF0ZSBkYXlzTWlzc2VkU3RyZWFrID0gMDtcblxuICBwcml2YXRlIHNpdEluSW5kZXggPSAwO1xuICBwcml2YXRlIHB1YmxpY1N1cHBvcnQgPSA1MjtcbiAgcHJpdmF0ZSBtb3JhbENvYWxpdGlvbiA9IDQ4O1xuICBwcml2YXRlIGRpc2NpcGxpbmVTY29yZSA9IDYwO1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRQcmVjZWRlbnRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRDbGF1c2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRMZWdpc2xhdGlvbklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsaW5rZWRDaGFpbklkczogc3RyaW5nW10gPSBbXTtcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8Q29uY2VwdElkPigpO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7IC8vIDA9b2ZmLCAxLi4zIGFjdGl2ZSB0dXRvcmlhbCBzdGVwc1xuICBwcml2YXRlIHR1dG9yaWFsRG9uZSA9IGZhbHNlO1xuXG4gIC8vIEFuaW1hdGlvbiAmIHJ1bnRpbWVcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG4gIHByaXZhdGUgaG92ZXJlZEh1YklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkaXNwYXRjaGluZ0FuaW0gPSAwO1xuICBwcml2YXRlIGNhcnM6IEFjdGl2ZUNhckFuaW1hdGlvbltdID0gW107XG4gIHByaXZhdGUgbm90aWNlczogRmxvYXRpbmdOb3RpY2VbXSA9IFtdO1xuICBwcml2YXRlIG5leHROb3RpY2VJZCA9IDE7XG4gIHByaXZhdGUgbW9kYWxRdWV1ZTogTW9kYWxTcGVjW10gPSBbXTtcbiAgcHJpdmF0ZSBtb2RhbE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBzYXZlZFJ1bjogU2F2ZWRQcm9ncmVzcyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IEJvYXJkUmVuZGVyZXIoY2FudmFzKTtcbiAgICB0aGlzLnNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5zb3VuZC5pbml0KCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZEhpZ2ggPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCk7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShzYXZlZEhpZ2gpID8gc2F2ZWRIaWdoIDogMDtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3MgfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gICAgICBpZiAoc2F2ZWQgJiYgdHlwZW9mIHNhdmVkID09PSAnb2JqZWN0JyAmJiBzYXZlZC5zY2hlbWFWZXJzaW9uID09PSAxKSB7XG4gICAgICAgIHRoaXMuc2F2ZWRSdW4gPSBzYXZlZDtcbiAgICAgICAgdGhpcy5idG5Db250aW51ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGVycm9yc1xuICAgIH1cblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4ge307XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgW0hJR0hfU0NPUkVfS0VZXTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICAgIFtTQVZFX0tFWV06IHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuXG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlU25hcHNob3QoKTogU2F2ZWRQcm9ncmVzcyB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIGRheUluZGV4OiB0aGlzLmRheUluZGV4LFxuICAgICAgZ2FzOiB0aGlzLmdhcyxcbiAgICAgIG1vcmFsZTogdGhpcy5tb3JhbGUsXG4gICAgICB0b3RhbERyaXZlcnM6IHRoaXMudG90YWxEcml2ZXJzLFxuICAgICAgcHVibGljU3VwcG9ydDogdGhpcy5wdWJsaWNTdXBwb3J0LFxuICAgICAgbW9yYWxDb2FsaXRpb246IHRoaXMubW9yYWxDb2FsaXRpb24sXG4gICAgICBkaXNjaXBsaW5lU2NvcmU6IHRoaXMuZGlzY2lwbGluZVNjb3JlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzaXRJbkluZGV4OiB0aGlzLnNpdEluSW5kZXgsXG4gICAgICBsaW5rZWRDaGFpbklkczogWy4uLnRoaXMubGlua2VkQ2hhaW5JZHNdLFxuICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5mcm9tKHRoaXMuc2VlbkNvbmNlcHRzKSxcbiAgICAgIHR1dG9yaWFsRG9uZTogdGhpcy50dXRvcmlhbERvbmUsXG4gICAgICBkYXlzQ292ZXJlZFRvdGFsOiB0aGlzLmRheXNDb3ZlcmVkVG90YWwsXG4gICAgICBkYXlzTWlzc2VkU3RyZWFrOiB0aGlzLmRheXNNaXNzZWRTdHJlYWssXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdENoZWNrcG9pbnQoKTogdm9pZCB7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIHRoaXMuaGlnaFNjb3JlKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjb250cm9sbGVyID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVJ1bnRpbWVTdGF0ZSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBjb250cm9sbGVyLnNjcmVlbixcbiAgICAgICAgICBwaGFzZTogY29udHJvbGxlci5waGFzZSxcbiAgICAgICAgICBzY29yZTogY29udHJvbGxlci5zY29yZSxcbiAgICAgICAgICBsaXZlczogTWF0aC5tYXgoMCwgMiAtIGNvbnRyb2xsZXIuZGF5c01pc3NlZFN0cmVhayksXG4gICAgICAgICAgZ2FzOiBjb250cm9sbGVyLmdhcyxcbiAgICAgICAgICBtb3JhbGU6IGNvbnRyb2xsZXIubW9yYWxlLFxuICAgICAgICAgIHRvdGFsRHJpdmVyczogY29udHJvbGxlci50b3RhbERyaXZlcnMsXG4gICAgICAgICAgZGF5SW5kZXg6IGNvbnRyb2xsZXIuZGF5SW5kZXgsXG4gICAgICAgICAgc2l0SW5JbmRleDogY29udHJvbGxlci5zaXRJbkluZGV4LFxuICAgICAgICAgIGxpbmtlZENvdW50OiBjb250cm9sbGVyLmxpbmtlZENoYWluSWRzLmxlbmd0aCxcbiAgICAgICAgICBwdWJsaWNTdXBwb3J0OiBjb250cm9sbGVyLnB1YmxpY1N1cHBvcnQsXG4gICAgICAgICAgbW9yYWxDb2FsaXRpb246IGNvbnRyb2xsZXIubW9yYWxDb2FsaXRpb24sXG4gICAgICAgICAgdHV0b3JpYWxTdGVwOiBjb250cm9sbGVyLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgICBtb2RhbE9wZW46IGNvbnRyb2xsZXIubW9kYWxPcGVuLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgcGhhc2U6IGNvbnRyb2xsZXIucGhhc2UsXG4gICAgICAgICAgICBkcml2ZXJzQXNzaWduZWQ6IGNvbnRyb2xsZXIuZ2V0QXNzaWduZWREcml2ZXJDb3VudCgpLFxuICAgICAgICAgICAgbWVldGluZ1NjaGVkdWxlZDogY29udHJvbGxlci5tZWV0aW5nU2NoZWR1bGVkLFxuICAgICAgICAgIH0sXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIGNvbnRyb2xsZXIuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgY29udHJvbGxlci5yZW5kZXJGcmFtZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBjb250cm9sbGVyLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBjb250cm9sbGVyLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpKTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3N0YW1wJyk7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zYXZlZFJ1bikgcmV0dXJuO1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdwYXBlcicpO1xuICAgICAgdGhpcy5yZXN0b3JlU2F2ZWRHYW1lKHRoaXMuc2F2ZWRSdW4pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgncGFwZXInKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdGFydEh1ZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2hvd01vZGFsKHtcbiAgICAgICAga2lja2VyOiAnQ09ORklSTSBSRVNUQVJUJyxcbiAgICAgICAgdGl0bGU6ICdSZXN0YXJ0IENocm9uaWNsZSBmcm9tIDE5NTU/JyxcbiAgICAgICAgYm9keUh0bWw6XG4gICAgICAgICAgJzxwPlN0YXJ0aW5nIG92ZXIgcmVzZXRzIHlvdXIgY3VycmVudCBjYXJwb29sIGRpc3BhdGNoLCBzaXQtaW4gY29hbGl0aW9uLCBhbmQgbGVnYWwgc3RyYXRlZ3kgcHJvZ3Jlc3MgYmFjayB0byBEYXkgMSBpbiBNb250Z29tZXJ5LjwvcD4nLFxuICAgICAgICBidXR0b25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgbGFiZWw6ICdDYW5jZWwnLFxuICAgICAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCksXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBsYWJlbDogJ1Jlc3RhcnQgTm93JyxcbiAgICAgICAgICAgIHZhcmlhbnQ6ICdjcmltc29uJyxcbiAgICAgICAgICAgIG9uQ2xpY2s6ICgpID0+IHtcbiAgICAgICAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgICAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsKHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2FudmFzIGRpcmVjdCBpbnRlcmFjdGlvbiBmb3IgTW9udGdvbWVyeSBNYXAgaHVic1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGV2KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAxIHx8IHRoaXMubW9kYWxPcGVuKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZEh1YklkID0gbnVsbDtcbiAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2RlZmF1bHQnO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RIdWIoZXYuY2xpZW50WCwgZXYuY2xpZW50WSk7XG4gICAgICB0aGlzLmhvdmVyZWRIdWJJZCA9IGhpdCA/IGhpdC5pZCA6IG51bGw7XG4gICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSBoaXQgPyAncG9pbnRlcicgOiAnZGVmYXVsdCc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gMSB8fCB0aGlzLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0SHViKGV2LmNsaWVudFgsIGV2LmNsaWVudFkpO1xuICAgICAgaWYgKGhpdCkge1xuICAgICAgICB0aGlzLmFkanVzdEh1YkRyaXZlcihoaXQuaWQsIDEpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICAgIGlmIChldi5rZXkgPT09ICdtJyB8fCBldi5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCdzdGFtcCcpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5tb2RhbE9wZW4gJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICdFc2NhcGUnKSkge1xuICAgICAgICBjb25zdCBmaXJzdEJ0biA9IHRoaXMubW9kYWxGb290ZXIucXVlcnlTZWxlY3RvcignYnV0dG9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgICAgICBpZiAoZmlyc3RCdG4pIGZpcnN0QnRuLmNsaWNrKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09IDEgJiYgIXRoaXMubW9kYWxPcGVuKSB7XG4gICAgICAgIGlmIChldi5rZXkgPT09ICcxJykgdGhpcy5hZGp1c3RIdWJEcml2ZXIoJ29ha19wYXJrJywgMSk7XG4gICAgICAgIGlmIChldi5rZXkgPT09ICcyJykgdGhpcy5hZGp1c3RIdWJEcml2ZXIoJ2NlbnRlbm5pYWxfaGlsbCcsIDEpO1xuICAgICAgICBpZiAoZXYua2V5ID09PSAnMycpIHRoaXMuYWRqdXN0SHViRHJpdmVyKCd3ZXN0X3NpZGUnLCAxKTtcbiAgICAgICAgaWYgKGV2LmtleSA9PT0gJzQnKSB0aGlzLmFkanVzdEh1YkRyaXZlcignaG9sdF9zdHJlZXQnLCAxKTtcbiAgICAgICAgaWYgKGV2LmtleSA9PT0gJ0VudGVyJykgdGhpcy5kaXNwYXRjaERheSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHZvaWQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xuICAgIHRoaXMuc2F2ZWRSdW4gPSBudWxsO1xuICAgIHRoaXMuYnRuQ29udGludWUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBoYXNlID0gMTtcbiAgICB0aGlzLmRheUluZGV4ID0gMDtcbiAgICB0aGlzLmdhcyA9IDk7XG4gICAgdGhpcy5tb3JhbGUgPSA4MjtcbiAgICB0aGlzLnRvdGFsRHJpdmVycyA9IDQ7XG4gICAgdGhpcy5hc3NpZ25tZW50cyA9IHt9O1xuICAgIHRoaXMubWVldGluZ1NjaGVkdWxlZCA9IGZhbHNlO1xuICAgIHRoaXMuZGF5c0NvdmVyZWRUb3RhbCA9IDA7XG4gICAgdGhpcy5kYXlzTWlzc2VkU3RyZWFrID0gMDtcblxuICAgIHRoaXMuc2l0SW5JbmRleCA9IDA7XG4gICAgdGhpcy5wdWJsaWNTdXBwb3J0ID0gNTI7XG4gICAgdGhpcy5tb3JhbENvYWxpdGlvbiA9IDQ4O1xuICAgIHRoaXMuZGlzY2lwbGluZVNjb3JlID0gNjA7XG5cbiAgICB0aGlzLnNlbGVjdGVkUHJlY2VkZW50SWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZExlZ2lzbGF0aW9uSWQgPSBudWxsO1xuICAgIHRoaXMubGlua2VkQ2hhaW5JZHMgPSBbXTtcblxuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgdGhpcy50dXRvcmlhbERvbmUgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgdGhpcy5tb2RhbFF1ZXVlID0gW107XG4gICAgdGhpcy5jbG9zZU1vZGFsKCk7XG5cbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5yZWJ1aWxkQ2FycygpO1xuICAgIHRoaXMucmVuZGVyQWxsVUkoKTtcbiAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG4gIH1cblxuICBwcml2YXRlIHJlc3RvcmVTYXZlZEdhbWUoc2F2ZTogU2F2ZWRQcm9ncmVzcyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGhhc2UgPSBzYXZlLnBoYXNlO1xuICAgIHRoaXMuZGF5SW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihCT1lDT1RUX0RBWVMubGVuZ3RoIC0gMSwgc2F2ZS5kYXlJbmRleCkpO1xuICAgIHRoaXMuZ2FzID0gTWF0aC5tYXgoMCwgc2F2ZS5nYXMpO1xuICAgIHRoaXMubW9yYWxlID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDEwMCwgc2F2ZS5tb3JhbGUpKTtcbiAgICB0aGlzLnRvdGFsRHJpdmVycyA9IE1hdGgubWF4KDMsIHNhdmUudG90YWxEcml2ZXJzKTtcbiAgICB0aGlzLnB1YmxpY1N1cHBvcnQgPSBzYXZlLnB1YmxpY1N1cHBvcnQ7XG4gICAgdGhpcy5tb3JhbENvYWxpdGlvbiA9IHNhdmUubW9yYWxDb2FsaXRpb247XG4gICAgdGhpcy5kaXNjaXBsaW5lU2NvcmUgPSBzYXZlLmRpc2NpcGxpbmVTY29yZTtcbiAgICB0aGlzLnNjb3JlID0gc2F2ZS5zY29yZTtcbiAgICB0aGlzLnNpdEluSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTSVRJTl9TVEFHRVMubGVuZ3RoIC0gMSwgc2F2ZS5zaXRJbkluZGV4KSk7XG4gICAgdGhpcy5saW5rZWRDaGFpbklkcyA9IEFycmF5LmlzQXJyYXkoc2F2ZS5saW5rZWRDaGFpbklkcykgPyBbLi4uc2F2ZS5saW5rZWRDaGFpbklkc10gOiBbXTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cyA9IG5ldyBTZXQoc2F2ZS5zZWVuQ29uY2VwdHMgfHwgW10pO1xuICAgIHRoaXMudHV0b3JpYWxEb25lID0gQm9vbGVhbihzYXZlLnR1dG9yaWFsRG9uZSk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSB0aGlzLnR1dG9yaWFsRG9uZSA/IDAgOiAxO1xuICAgIHRoaXMuZGF5c0NvdmVyZWRUb3RhbCA9IHNhdmUuZGF5c0NvdmVyZWRUb3RhbCB8fCAwO1xuICAgIHRoaXMuZGF5c01pc3NlZFN0cmVhayA9IHNhdmUuZGF5c01pc3NlZFN0cmVhayB8fCAwO1xuICAgIHRoaXMuYXNzaWdubWVudHMgPSB7fTtcbiAgICB0aGlzLm1lZXRpbmdTY2hlZHVsZWQgPSBmYWxzZTtcblxuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnJlYnVpbGRDYXJzKCk7XG4gICAgdGhpcy5yZW5kZXJBbGxVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBc3NpZ25lZERyaXZlckNvdW50KCk6IG51bWJlciB7XG4gICAgbGV0IHRvdGFsID0gdGhpcy5tZWV0aW5nU2NoZWR1bGVkID8gMSA6IDA7XG4gICAgZm9yIChjb25zdCB2IG9mIE9iamVjdC52YWx1ZXModGhpcy5hc3NpZ25tZW50cykpIHtcbiAgICAgIHRvdGFsICs9IHY7XG4gICAgfVxuICAgIHJldHVybiB0b3RhbDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UmVtYWluaW5nRHJpdmVycygpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLCB0aGlzLnRvdGFsRHJpdmVycyAtIHRoaXMuZ2V0QXNzaWduZWREcml2ZXJDb3VudCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UGxhbm5lZEdhc0Nvc3QoKTogbnVtYmVyIHtcbiAgICBsZXQgY2FycyA9IDA7XG4gICAgZm9yIChjb25zdCB2IG9mIE9iamVjdC52YWx1ZXModGhpcy5hc3NpZ25tZW50cykpIHtcbiAgICAgIGNhcnMgKz0gdjtcbiAgICB9XG4gICAgcmV0dXJuIGNhcnM7XG4gIH1cblxuICBwcml2YXRlIGFkanVzdEh1YkRyaXZlcihodWJJZDogc3RyaW5nLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09IDEgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGN1cnJlbnQgPSB0aGlzLmFzc2lnbm1lbnRzW2h1YklkXSB8fCAwO1xuXG4gICAgaWYgKGRlbHRhID4gMCkge1xuICAgICAgaWYgKHRoaXMuZ2V0UmVtYWluaW5nRHJpdmVycygpIDw9IDApIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCdhbGVydCcpO1xuICAgICAgICB0aGlzLnNwYXduTm90aWNlKCdOTyBEUklWRVJTIExFRlQnLCBodWJJZCwgJyM5QjJDMkMnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZ2V0UGxhbm5lZEdhc0Nvc3QoKSArIDEgPiB0aGlzLmdhcykge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ2FsZXJ0Jyk7XG4gICAgICAgIHRoaXMuc3Bhd25Ob3RpY2UoJ0xPVyBHQVMgXHUyMDE0IFVTRSBDTy1PUCcsIGh1YklkLCAnIzlCMkMyQycpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3VycmVudCA+PSAyKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5hc3NpZ25tZW50c1todWJJZF0gPSBjdXJyZW50ICsgMTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnZGlzcGF0Y2gnKTtcbiAgICAgIHRoaXMuc3Bhd25Ob3RpY2UoJysxIENBUlBPT0wgQVNTSUdORUQnLCBodWJJZCwgJyMyMzUzNUInKTtcblxuICAgICAgLy8gQWR2YW5jZSBpbnRlcmFjdGl2ZSB0dXRvcmlhbCB3aGVuIGZpcnN0IGNhciBpcyBhc3NpZ25lZCB0byBPYWsgUGFya1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIGh1YklkID09PSAnb2FrX3BhcmsnKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsKGZhbHNlKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCdjYXJwb29sX2dyaWQnKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCdjYXJwb29sX2dyaWQnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGRlbHRhIDwgMCAmJiBjdXJyZW50ID4gMCkge1xuICAgICAgdGhpcy5hc3NpZ25tZW50c1todWJJZF0gPSBjdXJyZW50IC0gMTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlYnVpbGRDYXJzKCk7XG4gICAgdGhpcy5yZW5kZXJBbGxVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNZWV0aW5nKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAxIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5tZWV0aW5nU2NoZWR1bGVkKSB7XG4gICAgICB0aGlzLm1lZXRpbmdTY2hlZHVsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRoaXMuZ2V0UmVtYWluaW5nRHJpdmVycygpIDw9IDApIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCdhbGVydCcpO1xuICAgICAgICB0aGlzLnNwYXduTm90aWNlKCdORUVEIDEgRlJFRSBEUklWRVInLCAnaG9sdF9zdHJlZXQnLCAnIzlCMkMyQycpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLm1lZXRpbmdTY2hlZHVsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdwYXBlcicpO1xuICAgICAgdGhpcy5zcGF3bk5vdGljZSgnTUVFVElORyBTQ0hFRFVMRUQnLCAnaG9sdF9zdHJlZXQnLCAnI0I2ODYyQycpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCdjb21tdW5pdHlfbWVldGluZ3MnKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJBbGxVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBydW5HYXNDb29wKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAxIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5tb3JhbGUgPCAxMikge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdhbGVydCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLm1vcmFsZSA9IE1hdGgubWF4KDUsIHRoaXMubW9yYWxlIC0gMTApO1xuICAgIHRoaXMuZ2FzICs9IDM7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCdzdGFtcCcpO1xuICAgIHRoaXMuc3Bhd25Ob3RpY2UoJyszIEdBUyBDTy1PUCcsICdob2x0X3N0cmVldCcsICcjQjY4NjJDJyk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCdnYXNfcmF0aW9uaW5nJyk7XG4gICAgdGhpcy5yZW5kZXJBbGxVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkaXNwYXRjaERheSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gMSB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgZGF5ID0gQk9ZQ09UVF9EQVlTW3RoaXMuZGF5SW5kZXhdO1xuICAgIGNvbnN0IGdhc1NwZW50ID0gdGhpcy5nZXRQbGFubmVkR2FzQ29zdCgpO1xuXG4gICAgaWYgKGdhc1NwZW50ID09PSAwICYmICF0aGlzLm1lZXRpbmdTY2hlZHVsZWQpIHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnYWxlcnQnKTtcbiAgICAgIHRoaXMuc3Bhd25Ob3RpY2UoJ0FTU0lHTiBBVCBMRUFTVCAxIENBUicsICdvYWtfcGFyaycsICcjOUIyQzJDJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ29tcGxldGUgdHV0b3JpYWwgb24gZmlyc3QgZGlzcGF0Y2hcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPiAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gQ2FsY3VsYXRlIGNvbW11dGVyIGNvdmVyYWdlXG4gICAgbGV0IHRvdGFsRGVtYW5kID0gMDtcbiAgICBsZXQgdG90YWxDb3ZlcmVkID0gMDtcbiAgICBmb3IgKGNvbnN0IGh1YiBvZiBNT05UR09NRVJZX0hVQlMpIHtcbiAgICAgIGNvbnN0IGRlbWFuZCA9IGRheS5kZW1hbmRzW2h1Yi5pZF0gfHwgMDtcbiAgICAgIGNvbnN0IGFzc2lnbmVkID0gdGhpcy5hc3NpZ25tZW50c1todWIuaWRdIHx8IDA7XG4gICAgICB0b3RhbERlbWFuZCArPSBkZW1hbmQ7XG4gICAgICB0b3RhbENvdmVyZWQgKz0gTWF0aC5taW4oZGVtYW5kLCBhc3NpZ25lZCAqIENPTU1VVEVSU19QRVJfQ0FSKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb3ZlcmFnZVBjdCA9IHRvdGFsRGVtYW5kID4gMCA/IE1hdGgucm91bmQoKHRvdGFsQ292ZXJlZCAvIHRvdGFsRGVtYW5kKSAqIDEwMCkgOiAxMDA7XG5cbiAgICAvLyBBcHBseSByZXNvdXJjZSB1cGRhdGVzXG4gICAgdGhpcy5nYXMgPSBNYXRoLm1heCgwLCB0aGlzLmdhcyAtIGdhc1NwZW50ICsgMiArIGRheS5nYXNCb251cyk7XG4gICAgbGV0IG1vcmFsZURlbHRhID0gMDtcbiAgICBsZXQgbWVldGluZ05vdGUgPSAnJztcblxuICAgIGlmIChjb3ZlcmFnZVBjdCA+PSA3NSkge1xuICAgICAgbW9yYWxlRGVsdGEgKz0gODtcbiAgICAgIHRoaXMuZGF5c01pc3NlZFN0cmVhayA9IDA7XG4gICAgICB0aGlzLmRheXNDb3ZlcmVkVG90YWwgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTIwICsgY292ZXJhZ2VQY3Q7XG4gICAgfSBlbHNlIGlmIChjb3ZlcmFnZVBjdCA+PSA1MCkge1xuICAgICAgbW9yYWxlRGVsdGEgLT0gNDtcbiAgICAgIHRoaXMuZGF5c01pc3NlZFN0cmVhayA9IDA7XG4gICAgICB0aGlzLmRheXNDb3ZlcmVkVG90YWwgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNzAgKyBNYXRoLnJvdW5kKGNvdmVyYWdlUGN0ICogMC41KTtcbiAgICB9IGVsc2Uge1xuICAgICAgbW9yYWxlRGVsdGEgLT0gMTg7XG4gICAgICB0aGlzLmRheXNNaXNzZWRTdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubWVldGluZ1NjaGVkdWxlZCkge1xuICAgICAgbW9yYWxlRGVsdGEgKz0gMTg7XG4gICAgICB0aGlzLnRvdGFsRHJpdmVycyA9IE1hdGgubWluKDcsIHRoaXMudG90YWxEcml2ZXJzICsgMSk7XG4gICAgICBtZWV0aW5nTm90ZSA9XG4gICAgICAgICc8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPjxzdHJvbmc+SG9sdCBTdHJlZXQgQ29tbXVuaXR5IE1lZXRpbmc8L3N0cm9uZz5OZWlnaGJvcnMgcmFsbGllZCB0b2dldGhlciEgTW9yYWxlIHJvc2UgYnkgKzE4IGFuZCAxIG5ldyBWb2x1bnRlZXIgRHJpdmVyIGpvaW5lZCB5b3VyIGRpc3BhdGNoIHJvc3Rlci48L2Rpdj4nO1xuICAgIH1cblxuICAgIHRoaXMubW9yYWxlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0aGlzLm1vcmFsZSArIG1vcmFsZURlbHRhKSk7XG4gICAgdGhpcy5kaXNwYXRjaGluZ0FuaW0gPSAxLjA7XG4gICAgdGhpcy5zb3VuZC5wbGF5KGNvdmVyYWdlUGN0ID49IDUwID8gJ21pbGVzdG9uZScgOiAnYWxlcnQnKTtcblxuICAgIC8vIENsZWFyIGRhaWx5IHBsYW5cbiAgICB0aGlzLmFzc2lnbm1lbnRzID0ge307XG4gICAgdGhpcy5tZWV0aW5nU2NoZWR1bGVkID0gZmFsc2U7XG4gICAgdGhpcy5yZWJ1aWxkQ2FycygpO1xuXG4gICAgLy8gQ2hlY2sgZmFpbHVyZSBjb25kaXRpb25zXG4gICAgaWYgKHRoaXMubW9yYWxlIDw9IDAgfHwgdGhpcy5kYXlzTWlzc2VkU3RyZWFrID49IDIpIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKFxuICAgICAgICB0aGlzLm1vcmFsZSA8PSAwXG4gICAgICAgICAgPyAnQ29tbXVuaXR5IE1vcmFsZSBkcm9wcGVkIHRvIDAlLiBSZWd1bGFyIENvbW11bml0eSBNZWV0aW5ncyBhdCBIb2x0IFN0cmVldCBIYWxsIGhlbHAga2VlcCBuZWlnaGJvcnMgZW5jb3VyYWdlZCBkdXJpbmcgbG9uZyBib3ljb3R0cy4nXG4gICAgICAgICAgOiAnVG9vIG1hbnkgY29tbXV0ZXJzIHdlcmUgbGVmdCBzdHJhbmRlZCB0d28gc2hpZnRzIGluIGEgcm93LiBUcnkgc3ByZWFkaW5nIHZvbHVudGVlciBjYXJzIGFjcm9zcyB0aGUgYnVzaWVzdCBodWJzIGFuZCB1c2luZyB0aGUgR2FzIENvLW9wIHdoZW4gZnVlbCBydW5zIGxvdy4nXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGlzTGFzdERheSA9IHRoaXMuZGF5SW5kZXggPj0gQk9ZQ09UVF9EQVlTLmxlbmd0aCAtIDE7XG4gICAgY29uc3Qgc3VtbWFyeUh0bWwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ncmlkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj48ZGl2IGNsYXNzPVwicy1sYWJlbFwiPkNvbW11dGVycyBDb3ZlcmVkPC9kaXY+PGRpdiBjbGFzcz1cInMtdmFsXCI+JHtjb3ZlcmFnZVBjdH0lPC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj48ZGl2IGNsYXNzPVwicy1sYWJlbFwiPk1vcmFsZSBDaGFuZ2U8L2Rpdj48ZGl2IGNsYXNzPVwicy12YWxcIj4ke21vcmFsZURlbHRhID49IDAgPyAnKycgOiAnJ30ke21vcmFsZURlbHRhfSU8L2Rpdj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxkaXYgY2xhc3M9XCJzLWxhYmVsXCI+R2FzIFJlbWFpbmluZzwvZGl2PjxkaXYgY2xhc3M9XCJzLXZhbFwiPiR7dGhpcy5nYXN9PC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj48ZGl2IGNsYXNzPVwicy1sYWJlbFwiPkFjdGl2ZSBEcml2ZXJzPC9kaXY+PGRpdiBjbGFzcz1cInMtdmFsXCI+JHt0aGlzLnRvdGFsRHJpdmVyc308L2Rpdj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHA+JHtcbiAgICAgICAgY292ZXJhZ2VQY3QgPj0gNzVcbiAgICAgICAgICA/ICdTdHJvbmcgbmVpZ2hib3Job29kIGNvb3JkaW5hdGlvbiEgUmVzaWRlbnRzIHJlYWNoZWQgd29yayBvbiB0aW1lIGFuZCBwcm92ZWQgdGhlIGJveWNvdHQgY291bGQgaG9sZCBzdGVhZHkuJ1xuICAgICAgICAgIDogY292ZXJhZ2VQY3QgPj0gNTBcbiAgICAgICAgICAgID8gJ1N0ZWFkeSBlZmZvcnRcdTIwMTRtb3N0IGNvbW11dGVycyByZWFjaGVkIGRvd250b3duLCB0aG91Z2ggYSBmZXcgbmVpZ2hib3Job29kcyBuZWVkZWQgZXh0cmEgcmlkZXMuJ1xuICAgICAgICAgICAgOiAnTWFueSByaWRlcnMgaGFkIHRvIHdhbGsgbG9uZyBtaWxlcyB0b2RheS4gS2VlcCBjb3ZlcmFnZSBhYm92ZSA1MCUgb24gdGhlIG5leHQgc2hpZnQgdG8gcHJvdGVjdCBib3ljb3R0IG1vbWVudHVtLidcbiAgICAgIH08L3A+XG4gICAgICAke21lZXRpbmdOb3RlfVxuICAgIGA7XG5cbiAgICB0aGlzLnNob3dNb2RhbCh7XG4gICAgICBraWNrZXI6IGBEQVkgJHtkYXkuZGF5TnVtYmVyfSBESVNQQVRDSCBSRVBPUlQgXHUyMDIyICR7ZGF5LmRhdGVMYWJlbH1gLFxuICAgICAgdGl0bGU6IGlzTGFzdERheSA/ICczODEgRGF5cyBDb21wbGV0ZSBcdTIwMTQgQnVzZXMgSW50ZWdyYXRlZCEnIDogYCR7ZGF5LmhlYWRsaW5lfWAsXG4gICAgICBib2R5SHRtbDogc3VtbWFyeUh0bWwsXG4gICAgICBidXR0b25zOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBsYWJlbDogaXNMYXN0RGF5ID8gJ0FkdmFuY2UgdG8gUGhhc2UgSUkgKDE5NjApJyA6ICdOZXh0IE1pbGVzdG9uZSBEYXknLFxuICAgICAgICAgIHZhcmlhbnQ6ICdwcmltYXJ5JyxcbiAgICAgICAgICBvbkNsaWNrOiAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgICAgIGlmIChpc0xhc3REYXkpIHtcbiAgICAgICAgICAgICAgdGhpcy5lbnRlclBoYXNlMigpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgdGhpcy5kYXlJbmRleCArPSAxO1xuICAgICAgICAgICAgICBjb25zdCBuZXh0RGF5ID0gQk9ZQ09UVF9EQVlTW3RoaXMuZGF5SW5kZXhdO1xuICAgICAgICAgICAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG4gICAgICAgICAgICAgIHRoaXMucGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICAgICAgICAgICAgaWYgKG5leHREYXkuY29uY2VwdFRyaWdnZXIpIHtcbiAgICAgICAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcobmV4dERheS5jb25jZXB0VHJpZ2dlcik7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9KTtcblxuICAgIHRoaXMucmVuZGVyQWxsVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJQaGFzZTIoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9IDI7XG4gICAgdGhpcy5zaXRJbkluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlICs9IDI1MDtcbiAgICB0aGlzLnNvdW5kLnBsYXkoJ21pbGVzdG9uZScpO1xuICAgIHRoaXMucmVuZGVyQWxsVUkoKTtcbiAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCdub252aW9sZW50X2Rpc2NpcGxpbmUnKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hvb3NlU2l0SW5PcHRpb24oY2hvaWNlOiBTaXRJbkNob2ljZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAyIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnB1YmxpY1N1cHBvcnQgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oMTAwLCB0aGlzLnB1YmxpY1N1cHBvcnQgKyBjaG9pY2Uuc3VwcG9ydERlbHRhKSk7XG4gICAgdGhpcy5tb3JhbENvYWxpdGlvbiA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMDAsIHRoaXMubW9yYWxDb2FsaXRpb24gKyBjaG9pY2UuY29hbGl0aW9uRGVsdGEpKTtcbiAgICB0aGlzLmRpc2NpcGxpbmVTY29yZSA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMDAsIHRoaXMuZGlzY2lwbGluZVNjb3JlICsgY2hvaWNlLmRpc2NpcGxpbmVEZWx0YSkpO1xuICAgIHRoaXMuc2NvcmUgKz0gY2hvaWNlLmlzT3B0aW1hbCA/IDIyMCA6IDExMDtcbiAgICB0aGlzLnNvdW5kLnBsYXkoY2hvaWNlLmlzT3B0aW1hbCA/ICdzdGFtcCcgOiAncGFwZXInKTtcblxuICAgIGNvbnN0IGlzTGFzdFN0YWdlID0gdGhpcy5zaXRJbkluZGV4ID49IFNJVElOX1NUQUdFUy5sZW5ndGggLSAxO1xuICAgIGNvbnN0IGJvZHlIdG1sID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktZ3JpZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+PGRpdiBjbGFzcz1cInMtbGFiZWxcIj5QdWJsaWMgU3VwcG9ydDwvZGl2PjxkaXYgY2xhc3M9XCJzLXZhbFwiPiR7Y2hvaWNlLnN1cHBvcnREZWx0YSA+PSAwID8gJysnIDogJyd9JHtjaG9pY2Uuc3VwcG9ydERlbHRhfSU8L2Rpdj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxkaXYgY2xhc3M9XCJzLWxhYmVsXCI+TW9yYWwgQ29hbGl0aW9uPC9kaXY+PGRpdiBjbGFzcz1cInMtdmFsXCI+JHtjaG9pY2UuY29hbGl0aW9uRGVsdGEgPj0gMCA/ICcrJyA6ICcnfSR7Y2hvaWNlLmNvYWxpdGlvbkRlbHRhfSU8L2Rpdj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHA+JHtjaG9pY2UuZmVlZGJhY2tCb2R5fTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYWxsb3V0XCI+PHN0cm9uZz5DaHJvbmljbGVyXHUyMDE5cyBOb3RlPC9zdHJvbmc+Tm9udmlvbGVudCBjYW1wYWlnbnMgcmVsaWVkIG9uIHByZXBhcmF0aW9uLCBjbGVhciByb2xlcywgYW5kIGNhbG0gZGlnbml0eSB0byBidWlsZCBicm9hZCBwdWJsaWMgdHJ1c3QuPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuc2hvd01vZGFsKHtcbiAgICAgIGtpY2tlcjogYFBIQVNFIElJIE9VVENPTUUgXHUyMDIyICR7Y2hvaWNlLnRvb2xUYWcudG9VcHBlckNhc2UoKX1gLFxuICAgICAgdGl0bGU6IGNob2ljZS5mZWVkYmFja1RpdGxlLFxuICAgICAgYm9keUh0bWwsXG4gICAgICBidXR0b25zOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBsYWJlbDogaXNMYXN0U3RhZ2UgPyAnQWR2YW5jZSB0byBQaGFzZSBJSUkgKENvdXJ0cyB0byBDb25ncmVzcyknIDogJ05leHQgU3RyYXRlZ2ljIFN0ZXAnLFxuICAgICAgICAgIHZhcmlhbnQ6ICdwcmltYXJ5JyxcbiAgICAgICAgICBvbkNsaWNrOiAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgICAgIGlmIChpc0xhc3RTdGFnZSkge1xuICAgICAgICAgICAgICB0aGlzLmVudGVyUGhhc2UzKCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICB0aGlzLnNpdEluSW5kZXggKz0gMTtcbiAgICAgICAgICAgICAgY29uc3QgbmV4dFN0YWdlID0gU0lUSU5fU1RBR0VTW3RoaXMuc2l0SW5JbmRleF07XG4gICAgICAgICAgICAgIHRoaXMucmVuZGVyQWxsVUkoKTtcbiAgICAgICAgICAgICAgdGhpcy5wZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgICAgICAgICAgICBpZiAobmV4dFN0YWdlLmNvbmNlcHRUcmlnZ2VyKSB7XG4gICAgICAgICAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KG5leHRTdGFnZS5jb25jZXB0VHJpZ2dlcik7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9KTtcbiAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG4gIH1cblxuICBwcml2YXRlIGVudGVyUGhhc2UzKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAzO1xuICAgIHRoaXMuc2VsZWN0ZWRQcmVjZWRlbnRJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZENsYXVzZUlkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkTGVnaXNsYXRpb25JZCA9IG51bGw7XG4gICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCdtaWxlc3RvbmUnKTtcbiAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG4gICAgdGhpcy5wZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZk5ldygnbGVnYWxfcHJlY2VkZW50Jyk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdExlZ2FsSXRlbShjb2w6ICdwcmVjZWRlbnQnIHwgJ2NsYXVzZScgfCAnbGVnaXNsYXRpb24nLCBpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09IDMgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmlzTGVnYWxJdGVtTGlua2VkKGNvbCwgaWQpKSByZXR1cm47XG5cbiAgICB0aGlzLnNvdW5kLnBsYXkoJ3BhcGVyJyk7XG4gICAgaWYgKGNvbCA9PT0gJ3ByZWNlZGVudCcpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRQcmVjZWRlbnRJZCA9IHRoaXMuc2VsZWN0ZWRQcmVjZWRlbnRJZCA9PT0gaWQgPyBudWxsIDogaWQ7XG4gICAgfSBlbHNlIGlmIChjb2wgPT09ICdjbGF1c2UnKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgPSB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgPT09IGlkID8gbnVsbCA6IGlkO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlbGVjdGVkTGVnaXNsYXRpb25JZCA9IHRoaXMuc2VsZWN0ZWRMZWdpc2xhdGlvbklkID09PSBpZCA/IG51bGwgOiBpZDtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJBbGxVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpc0xlZ2FsSXRlbUxpbmtlZChjb2w6ICdwcmVjZWRlbnQnIHwgJ2NsYXVzZScgfCAnbGVnaXNsYXRpb24nLCBpZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgZm9yIChjb25zdCBjaGFpbklkIG9mIHRoaXMubGlua2VkQ2hhaW5JZHMpIHtcbiAgICAgIGNvbnN0IGNoYWluID0gTEVHQUxfQ0hBSU5TLmZpbmQoKGMpID0+IGMuaWQgPT09IGNoYWluSWQpO1xuICAgICAgaWYgKCFjaGFpbikgY29udGludWU7XG4gICAgICBpZiAoY29sID09PSAncHJlY2VkZW50JyAmJiBjaGFpbi5wcmVjZWRlbnRJZCA9PT0gaWQpIHJldHVybiB0cnVlO1xuICAgICAgaWYgKGNvbCA9PT0gJ2NsYXVzZScgJiYgY2hhaW4uY2xhdXNlSWQgPT09IGlkKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGlmIChjb2wgPT09ICdsZWdpc2xhdGlvbicgJiYgY2hhaW4ubGVnaXNsYXRpb25JZCA9PT0gaWQpIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRMZWdhbExpbmsoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkUHJlY2VkZW50SWQgfHwgIXRoaXMuc2VsZWN0ZWRDbGF1c2VJZCB8fCAhdGhpcy5zZWxlY3RlZExlZ2lzbGF0aW9uSWQpIHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnYWxlcnQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtYXRjaCA9IExFR0FMX0NIQUlOUy5maW5kKFxuICAgICAgKGMpID0+XG4gICAgICAgIGMucHJlY2VkZW50SWQgPT09IHRoaXMuc2VsZWN0ZWRQcmVjZWRlbnRJZCAmJlxuICAgICAgICBjLmNsYXVzZUlkID09PSB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgJiZcbiAgICAgICAgYy5sZWdpc2xhdGlvbklkID09PSB0aGlzLnNlbGVjdGVkTGVnaXNsYXRpb25JZFxuICAgICk7XG5cbiAgICBpZiAobWF0Y2gpIHtcbiAgICAgIHRoaXMubGlua2VkQ2hhaW5JZHMucHVzaChtYXRjaC5pZCk7XG4gICAgICB0aGlzLnNlbGVjdGVkUHJlY2VkZW50SWQgPSBudWxsO1xuICAgICAgdGhpcy5zZWxlY3RlZENsYXVzZUlkID0gbnVsbDtcbiAgICAgIHRoaXMuc2VsZWN0ZWRMZWdpc2xhdGlvbklkID0gbnVsbDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMzAwO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdtaWxlc3RvbmUnKTtcblxuICAgICAgY29uc3QgYWxsRG9uZSA9IHRoaXMubGlua2VkQ2hhaW5JZHMubGVuZ3RoID49IExFR0FMX0NIQUlOUy5sZW5ndGg7XG4gICAgICB0aGlzLnNob3dNb2RhbCh7XG4gICAgICAgIGtpY2tlcjogJ1BSRUNFREVOVCBMSU5LRUQgXHUyMDIyIExFR0FMIENIQUlOIFZFUklGSUVEJyxcbiAgICAgICAgdGl0bGU6IGFsbERvbmUgPyAnSGlzdG9yaWMgQXJjIENvbXBsZXRlICgxOTU1XHUyMDEzMTk2NSkhJyA6ICdDb25zdGl0dXRpb25hbCBCcmlkZ2UgVmVyaWZpZWQhJyxcbiAgICAgICAgYm9keUh0bWw6IGBcbiAgICAgICAgICA8cD4ke21hdGNoLmV4cGxhbmF0aW9ufTwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPjxzdHJvbmc+UmVhbC1Xb3JsZCBDaXZpYyBMZXNzb248L3N0cm9uZz5Db3VydCBydWxpbmdzLCBDb25zdGl0dXRpb25hbCBBbWVuZG1lbnRzLCBhbmQgZ3Jhc3Nyb290cyBtYXJjaGVzIHdvcmtlZCB0b2dldGhlciB0byB0cmFuc2Zvcm0gbG9jYWwgY291cmFnZSBpbnRvIGZlZGVyYWwgbGF3LjwvZGl2PlxuICAgICAgICBgLFxuICAgICAgICBidXR0b25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgbGFiZWw6IGFsbERvbmUgPyAnVmlldyBWaWN0b3J5IENocm9uaWNsZScgOiAnQ29udGludWUgTGlua2luZycsXG4gICAgICAgICAgICB2YXJpYW50OiAncHJpbWFyeScsXG4gICAgICAgICAgICBvbkNsaWNrOiAoKSA9PiB7XG4gICAgICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgICAgICBpZiAoYWxsRG9uZSkge1xuICAgICAgICAgICAgICAgIHRoaXMudHJpZ2dlclZpY3RvcnkoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG4gICAgICAgICAgICAgICAgdGhpcy5wZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9KTtcbiAgICAgIHRoaXMucmVuZGVyQWxsVUkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdhbGVydCcpO1xuICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSAyNSk7XG4gICAgICB0aGlzLnNob3dNb2RhbCh7XG4gICAgICAgIGtpY2tlcjogJ0NIRUNLIFRIRSBMRUdBTCBDSEFJTicsXG4gICAgICAgIHRpdGxlOiAnTm90IFF1aXRlIGEgTWF0Y2ggXHUyMDE0IFRyeSBBbm90aGVyIExpbmsnLFxuICAgICAgICBib2R5SHRtbDogYFxuICAgICAgICAgIDxwPkxvb2sgY2xvc2VseSBhdCB3aGF0IGVhY2ggY291cnQgY2FzZSBhZGRyZXNzZWQ6PC9wPlxuICAgICAgICAgIDx1bD5cbiAgICAgICAgICAgIDxsaT48c3Ryb25nPkJyb3duIHYuIEJvYXJkICgxOTU0KTwvc3Ryb25nPiB1c2VkIHRoZSA8c3Ryb25nPjE0dGggQW1lbmRtZW50PC9zdHJvbmc+IHRvIGNoYWxsZW5nZSBzY2hvb2wgJiB3b3JrcGxhY2UgaW5lcXVhbGl0eS48L2xpPlxuICAgICAgICAgICAgPGxpPjxzdHJvbmc+QnJvd2RlciB2LiBHYXlsZSAoMTk1Nik8L3N0cm9uZz4gZW5kZWQgc2VncmVnYXRlZCBwdWJsaWMgdHJhbnNpdCBhbmQgaGVscGVkIGluc3BpcmUgdGhlIDxzdHJvbmc+UHVibGljIEFjY29tbW9kYXRpb25zPC9zdHJvbmc+IHByb3RlY3Rpb25zLjwvbGk+XG4gICAgICAgICAgICA8bGk+PHN0cm9uZz5TbWl0aCB2LiBBbGx3cmlnaHQgKDE5NDQpPC9zdHJvbmc+IHVzZWQgdGhlIDxzdHJvbmc+MTV0aCBBbWVuZG1lbnQ8L3N0cm9uZz4gdG8gcHJvdGVjdCB2b3RpbmcgcmlnaHRzLCBjdWxtaW5hdGluZyBpbiB0aGUgPHN0cm9uZz4xOTY1IFZvdGluZyBSaWdodHMgQWN0PC9zdHJvbmc+LjwvbGk+XG4gICAgICAgICAgPC91bD5cbiAgICAgICAgYCxcbiAgICAgICAgYnV0dG9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGxhYmVsOiAnQWRqdXN0IFNlbGVjdGlvbicsXG4gICAgICAgICAgICB2YXJpYW50OiAnYnJhc3MnLFxuICAgICAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCksXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIHRoaXMuaGlnaFNjb3JlKTtcbiAgICB2b2lkIGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICB0aGlzLnNvdW5kLnBsYXkoJ21pbGVzdG9uZScpO1xuICAgIHRoaXMucmVuZGVyQWxsVUkoKTtcblxuICAgIGNvbnN0IHJhbmsgPVxuICAgICAgdGhpcy5zY29yZSA+PSAyMTAwXG4gICAgICAgID8gJ0dvbGQgQ2l2aWMgQ2hyb25pY2xlcidcbiAgICAgICAgOiB0aGlzLnNjb3JlID49IDE2MDBcbiAgICAgICAgICA/ICdTaWx2ZXIgQ2l2aWMgQ2hyb25pY2xlcidcbiAgICAgICAgICA6ICdCcm9uemUgQ2l2aWMgQ2hyb25pY2xlcic7XG5cbiAgICB0aGlzLnNob3dNb2RhbCh7XG4gICAgICBraWNrZXI6ICcxOTU1XHUyMDEzMTk2NSBDSFJPTklDTEUgQ09NUExFVEUnLFxuICAgICAgdGl0bGU6IGBWaWN0b3J5OiAke3Jhbmt9YCxcbiAgICAgIGJvZHlIdG1sOiBgXG4gICAgICAgIDxwPllvdSBndWlkZWQgdGhlIG1vdmVtZW50IGZyb20gbmVpZ2hib3Job29kIGNhcnBvb2wgbWFuaWZlc3RzIGluIE1vbnRnb21lcnkgdGhyb3VnaCBkaXNjaXBsaW5lZCB5b3V0aCBzaXQtaW5zIHRvIHRoZSAxOTY0IENpdmlsIFJpZ2h0cyBBY3QgYW5kIDE5NjUgVm90aW5nIFJpZ2h0cyBBY3QuPC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ncmlkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxkaXYgY2xhc3M9XCJzLWxhYmVsXCI+RmluYWwgU2NvcmU8L2Rpdj48ZGl2IGNsYXNzPVwicy12YWxcIj4ke3RoaXMuc2NvcmV9PC9kaXY+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxkaXYgY2xhc3M9XCJzLWxhYmVsXCI+QmVzdCBTY29yZTwvZGl2PjxkaXYgY2xhc3M9XCJzLXZhbFwiPiR7dGhpcy5oaWdoU2NvcmV9PC9kaXY+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxkaXYgY2xhc3M9XCJzLWxhYmVsXCI+TW9yYWwgQ29hbGl0aW9uPC9kaXY+PGRpdiBjbGFzcz1cInMtdmFsXCI+JHt0aGlzLm1vcmFsQ29hbGl0aW9ufSU8L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+PGRpdiBjbGFzcz1cInMtbGFiZWxcIj5MZWdhbCBDaGFpbnM8L2Rpdj48ZGl2IGNsYXNzPVwicy12YWxcIj4ke3RoaXMubGlua2VkQ2hhaW5JZHMubGVuZ3RofS8zPC9kaXY+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPjxzdHJvbmc+Rm9yIFN0dWRlbnRzICYgRmFtaWxpZXM8L3N0cm9uZz5FdmVyeSBtYWpvciBicmVha3Rocm91Z2ggZGVwZW5kZWQgb24gZXZlcnlkYXkgcGVvcGxlIG9yZ2FuaXppbmcgbG9naXN0aWNzLCBwcmFjdGljaW5nIGNhbG0gZGlzY2lwbGluZSwgYW5kIHVzaW5nIGNvbnN0aXR1dGlvbmFsIGxhdyB0b2dldGhlci48L2Rpdj5cbiAgICAgIGAsXG4gICAgICBidXR0b25zOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBsYWJlbDogJ1JldmlldyBHbG9zc2FyeScsXG4gICAgICAgICAgb25DbGljazogKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKCk7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGxhYmVsOiAnUGxheSBBZ2FpbicsXG4gICAgICAgICAgdmFyaWFudDogJ3ByaW1hcnknLFxuICAgICAgICAgIG9uQ2xpY2s6ICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHZvaWQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xuICAgIHRoaXMuc291bmQucGxheSgnYWxlcnQnKTtcbiAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG5cbiAgICB0aGlzLnNob3dNb2RhbCh7XG4gICAgICBraWNrZXI6ICdDQU1QQUlHTiBTVEFMTEVEIFx1MjAyMiAxOTU1XHUyMDEzMTk1NicsXG4gICAgICB0aXRsZTogJ1RoZSBDYXJwb29sIE5ldHdvcmsgTmVlZHMgUmVvcmdhbml6YXRpb24nLFxuICAgICAgYm9keUh0bWw6IGBcbiAgICAgICAgPHA+JHtyZWFzb259PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPjxzdHJvbmc+T3JnYW5pemluZyBUaXA8L3N0cm9uZz5CYWxhbmNlIHlvdXIgdm9sdW50ZWVyIGRyaXZlcnMgYWNyb3NzIHRoZSBoaWdoZXN0LWRlbWFuZCBodWJzLCB0cmFkZSBhIGxpdHRsZSBNb3JhbGUgYXQgdGhlIEdhcyBDby1vcCBiZWZvcmUgZnVlbCBoaXRzIHplcm8sIGFuZCBzY2hlZHVsZSBhIENvbW11bml0eSBNZWV0aW5nIGF0IEhvbHQgU3RyZWV0IEhhbGwgdG8gcmVjcnVpdCBleHRyYSBkcml2ZXJzITwvZGl2PlxuICAgICAgYCxcbiAgICAgIGJ1dHRvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGxhYmVsOiAnUmVzdGFydCBDaHJvbmljbGUnLFxuICAgICAgICAgIHZhcmlhbnQ6ICdwcmltYXJ5JyxcbiAgICAgICAgICBvbkNsaWNrOiAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0SWZOZXcoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Db25jZXB0cy5oYXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGlkKTtcbiAgICBjb25zdCBub3RlID0gQ09OQ0VQVFNbaWRdO1xuICAgIHRoaXMuc291bmQucGxheSgncGFwZXInKTtcbiAgICB0aGlzLnNob3dNb2RhbCh7XG4gICAgICBraWNrZXI6IGBGSUVMRCBOT1RFIFVOTE9DS0VEIFx1MjAyMiAke25vdGUuZXJhVGFnfWAsXG4gICAgICB0aXRsZTogbm90ZS50ZXJtLFxuICAgICAgYm9keUh0bWw6IGBcbiAgICAgICAgPHA+PHN0cm9uZz5QbGFpbi1MYW5ndWFnZSBNZWFuaW5nOjwvc3Ryb25nPiAke25vdGUucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPHA+PHN0cm9uZz5XaHkgSXQgTWF0dGVyZWQ6PC9zdHJvbmc+ICR7bm90ZS53aHlJdE1hdHRlcmVkfTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXRcIj48c3Ryb25nPlJlYWwtV29ybGQgQ2l2aWMgVG9vbDwvc3Ryb25nPiR7bm90ZS5yZWFsV29ybGRUb29sfTwvZGl2PlxuICAgICAgYCxcbiAgICAgIGJ1dHRvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGxhYmVsOiAnR290IEl0IFx1MjAxNCBDb250aW51ZScsXG4gICAgICAgICAgdmFyaWFudDogJ3ByaW1hcnknLFxuICAgICAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5TW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbXMgPSBPYmplY3QudmFsdWVzKENPTkNFUFRTKVxuICAgICAgLm1hcCgoYykgPT4ge1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhjLmlkKTtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtZmFtaWx5OiBTcGFjZU1vbm8sIG1vbm9zcGFjZTsgZm9udC1zaXplOiAxMC41cHg7IGNvbG9yOiB2YXIoLS10ZWFsKTtcIj4ke2MuZXJhVGFnfSAke3VubG9ja2VkID8gJ1x1MjAyMiBVTkxPQ0tFRCcgOiAnXHUyMDIyIFBSRVZJRVcnfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtd2VpZ2h0OiA3MDA7IGZvbnQtc2l6ZTogMTZweDsgbWFyZ2luOiAycHggMDtcIj4ke2MudGVybX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6IDE0cHg7IGNvbG9yOiB2YXIoLS1pbmstbXV0ZWQpO1wiPiR7Yy5wbGFpbkRlZmluaXRpb259PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5zaG93TW9kYWwoe1xuICAgICAga2lja2VyOiAnS1x1MjAxMzEyICYgRkFNSUxZIFJFRkVSRU5DRScsXG4gICAgICB0aXRsZTogJ0Nocm9uaWNsZXJcdTIwMTlzIENpdmljIEdsb3NzYXJ5JyxcbiAgICAgIGJvZHlIdG1sOiBpdGVtcyxcbiAgICAgIGJ1dHRvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGxhYmVsOiAnQ2xvc2UgR2xvc3NhcnknLFxuICAgICAgICAgIHZhcmlhbnQ6ICdwcmltYXJ5JyxcbiAgICAgICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbChmcm9tQnV0dG9uOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICBpZiAoZnJvbUJ1dHRvbikge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ2NhcnBvb2xfZ3JpZCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckFsbFVJKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dNb2RhbChzcGVjOiBNb2RhbFNwZWMpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RhbE9wZW4pIHtcbiAgICAgIHRoaXMubW9kYWxRdWV1ZS5wdXNoKHNwZWMpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnByZXNlbnRNb2RhbChzcGVjKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJlc2VudE1vZGFsKHNwZWM6IE1vZGFsU3BlYyk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLm1vZGFsS2lja2VyLnRleHRDb250ZW50ID0gc3BlYy5raWNrZXI7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gc3BlYy50aXRsZTtcbiAgICB0aGlzLm1vZGFsQm9keS5pbm5lckhUTUwgPSBzcGVjLmJvZHlIdG1sO1xuICAgIHRoaXMubW9kYWxGb290ZXIuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGIgb2Ygc3BlYy5idXR0b25zKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGJ0biAke2IudmFyaWFudCAmJiBiLnZhcmlhbnQgIT09ICdkZWZhdWx0JyA/IGBidG4tJHtiLnZhcmlhbnR9YCA6ICcnfWA7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBiLmxhYmVsO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIGIub25DbGljaygpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLm1vZGFsRm9vdGVyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLm1vZGFsUXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMubW9kYWxRdWV1ZS5zaGlmdCgpITtcbiAgICAgIHRoaXMucHJlc2VudE1vZGFsKG5leHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Ob3RpY2UodGV4dDogc3RyaW5nLCBodWJJZDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgaHViID0gTU9OVEdPTUVSWV9IVUJTLmZpbmQoKGgpID0+IGguaWQgPT09IGh1YklkKSB8fCBNT05UR09NRVJZX0hVQlNbMF07XG4gICAgdGhpcy5ub3RpY2VzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dE5vdGljZUlkKyssXG4gICAgICB0ZXh0LFxuICAgICAgbng6IGh1Yi5ueCxcbiAgICAgIG55OiBodWIubnksXG4gICAgICBjb2xvcixcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uOiAxLjUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRDYXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRDYXJzOiBBY3RpdmVDYXJBbmltYXRpb25bXSA9IFtdO1xuICAgIGZvciAoY29uc3QgaHViIG9mIE1PTlRHT01FUllfSFVCUykge1xuICAgICAgY29uc3QgY291bnQgPSB0aGlzLmFzc2lnbm1lbnRzW2h1Yi5pZF0gfHwgMDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICBuZXh0Q2Fycy5wdXNoKHtcbiAgICAgICAgICBodWJJZDogaHViLmlkLFxuICAgICAgICAgIHByb2dyZXNzOiAoaSAqIDAuNDUgKyAwLjEyKSAlIDEsXG4gICAgICAgICAgZGlyZWN0aW9uOiBpICUgMiA9PT0gMCA/IDEgOiAtMSxcbiAgICAgICAgICBzcGVlZDogMC4yMiArIGkgKiAwLjA1LFxuICAgICAgICAgIGxhbmVPZmZzZXQ6IGkgPT09IDAgPyAtNiA6IDgsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmNhcnMgPSBuZXh0Q2FycztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWxsVUkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2lkZVBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5sZWdhbEJvYXJkVWkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyVG9wSHVkKCk7XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbEJhbm5lcigpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09IDEpIHtcbiAgICAgIHRoaXMubGVnYWxCb2FyZFVpLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaWRlUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpZGVQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCd3aWRlLXBhbmVsJyk7XG4gICAgICB0aGlzLnJlbmRlclBoYXNlMVBhbmVsKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAyKSB7XG4gICAgICB0aGlzLmxlZ2FsQm9hcmRVaS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2lkZVBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaWRlUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnd2lkZS1wYW5lbCcpO1xuICAgICAgdGhpcy5yZW5kZXJQaGFzZTJQYW5lbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNpZGVQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubGVnYWxCb2FyZFVpLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZW5kZXJQaGFzZTNCb2FyZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVG9wSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBoYXNlczogQXJyYXk8eyBpZDogUGhhc2VJZDsgbGFiZWw6IHN0cmluZyB9PiA9IFtcbiAgICAgIHsgaWQ6IDEsIGxhYmVsOiAnSS4gMTk1NSBDYXJwb29sJyB9LFxuICAgICAgeyBpZDogMiwgbGFiZWw6ICdJSS4gMTk2MCBTaXQtSW5zJyB9LFxuICAgICAgeyBpZDogMywgbGFiZWw6ICdJSUkuIDE5NjRcdTIwMTM2NSBMYXdzJyB9LFxuICAgIF07XG4gICAgdGhpcy50aW1lbGluZVBpbGxzLmlubmVySFRNTCA9IHBoYXNlc1xuICAgICAgLm1hcCgocCkgPT4ge1xuICAgICAgICBjb25zdCBjbHMgPSBwLmlkID09PSB0aGlzLnBoYXNlID8gJ2FjdGl2ZScgOiBwLmlkIDwgdGhpcy5waGFzZSA/ICdkb25lJyA6ICcnO1xuICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwiZXJhLXBpbGwgJHtjbHN9XCI+JHtwLmlkIDwgdGhpcy5waGFzZSA/ICdcdTI3MTMgJyA6ICcnfSR7cC5sYWJlbH08L3NwYW4+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gMSkge1xuICAgICAgY29uc3QgZGF5ID0gQk9ZQ09UVF9EQVlTW3RoaXMuZGF5SW5kZXhdO1xuICAgICAgY29uc3QgZ2FzV2FybiA9IHRoaXMuZ2FzIDw9IDIgPyAnd2FybicgOiAnJztcbiAgICAgIGNvbnN0IG1vcmFsZVdhcm4gPSB0aGlzLm1vcmFsZSA8PSAzNSA/ICd3YXJuJyA6ICcnO1xuICAgICAgdGhpcy5zdGF0U3RyaXAuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1iYWRnZVwiPjxzcGFuIGNsYXNzPVwibGFiZWxcIj5EYXk8L3NwYW4+PHNwYW4gY2xhc3M9XCJ2YWxcIj4ke2RheS5kYXlOdW1iZXJ9LzM4MTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYmFkZ2UgJHtnYXNXYXJufVwiPjxzcGFuIGNsYXNzPVwibGFiZWxcIj5HYXM8L3NwYW4+PHNwYW4gY2xhc3M9XCJ2YWxcIj4ke3RoaXMuZ2FzfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYmFkZ2UgJHttb3JhbGVXYXJufVwiPjxzcGFuIGNsYXNzPVwibGFiZWxcIj5Nb3JhbGU8L3NwYW4+PHNwYW4gY2xhc3M9XCJ2YWxcIj4ke3RoaXMubW9yYWxlfSU8L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJhZGdlXCI+PHNwYW4gY2xhc3M9XCJsYWJlbFwiPkRyaXZlcnM8L3NwYW4+PHNwYW4gY2xhc3M9XCJ2YWxcIj4ke3RoaXMuZ2V0UmVtYWluaW5nRHJpdmVycygpfS8ke3RoaXMudG90YWxEcml2ZXJzfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYmFkZ2VcIj48c3BhbiBjbGFzcz1cImxhYmVsXCI+U2NvcmU8L3NwYW4+PHNwYW4gY2xhc3M9XCJ2YWxcIj4ke3RoaXMuc2NvcmV9PC9zcGFuPjwvZGl2PlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09IDIpIHtcbiAgICAgIHRoaXMuc3RhdFN0cmlwLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYmFkZ2VcIj48c3BhbiBjbGFzcz1cImxhYmVsXCI+U3RlcDwvc3Bhbj48c3BhbiBjbGFzcz1cInZhbFwiPiR7dGhpcy5zaXRJbkluZGV4ICsgMX0vMzwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYmFkZ2VcIj48c3BhbiBjbGFzcz1cImxhYmVsXCI+U3VwcG9ydDwvc3Bhbj48c3BhbiBjbGFzcz1cInZhbFwiPiR7dGhpcy5wdWJsaWNTdXBwb3J0fSU8L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJhZGdlXCI+PHNwYW4gY2xhc3M9XCJsYWJlbFwiPkNvYWxpdGlvbjwvc3Bhbj48c3BhbiBjbGFzcz1cInZhbFwiPiR7dGhpcy5tb3JhbENvYWxpdGlvbn0lPC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1iYWRnZVwiPjxzcGFuIGNsYXNzPVwibGFiZWxcIj5TY29yZTwvc3Bhbj48c3BhbiBjbGFzcz1cInZhbFwiPiR7dGhpcy5zY29yZX08L3NwYW4+PC9kaXY+XG4gICAgICBgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRTdHJpcC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJhZGdlXCI+PHNwYW4gY2xhc3M9XCJsYWJlbFwiPkxpbmtlZCBDaGFpbnM8L3NwYW4+PHNwYW4gY2xhc3M9XCJ2YWxcIj4ke3RoaXMubGlua2VkQ2hhaW5JZHMubGVuZ3RofS8zPC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1iYWRnZVwiPjxzcGFuIGNsYXNzPVwibGFiZWxcIj5Db2FsaXRpb248L3NwYW4+PHNwYW4gY2xhc3M9XCJ2YWxcIj4ke3RoaXMubW9yYWxDb2FsaXRpb259JTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYmFkZ2VcIj48c3BhbiBjbGFzcz1cImxhYmVsXCI+U2NvcmU8L3NwYW4+PHNwYW4gY2xhc3M9XCJ2YWxcIj4ke3RoaXMuc2NvcmV9PC9zcGFuPjwvZGl2PlxuICAgICAgYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsQmFubmVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAxIHx8IHRoaXMudHV0b3JpYWxTdGVwID09PSAwIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgdmVyYiA9IGlzVG91Y2ggPyAnVGFwJyA6ICdDbGljayc7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMudHV0VGFnLnRleHRDb250ZW50ID0gJ1RVVE9SSUFMIFx1MjAyMiBTVEVQIDEgT0YgMyc7XG4gICAgICB0aGlzLnR1dFRleHQudGV4dENvbnRlbnQgPSBgV2VsY29tZSwgQ2hyb25pY2xlciEgJHt2ZXJifSBPYWsgUGFyayBvbiB0aGUgbWFwIChvciBwcmVzcyArMSBDYXIpIHRvIGFzc2lnbiB5b3VyIGZpcnN0IHZvbHVudGVlciBjYXJwb29sIGRyaXZlci5gO1xuICAgICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gJ05leHQgVGlwJztcbiAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dFRhZy50ZXh0Q29udGVudCA9ICdUVVRPUklBTCBcdTIwMjIgU1RFUCAyIE9GIDMnO1xuICAgICAgdGhpcy50dXRUZXh0LnRleHRDb250ZW50ID0gYEdyZWF0ISBFYWNoIGNhciBjb3ZlcnMgJHtDT01NVVRFUlNfUEVSX0NBUn0gY29tbXV0ZXJzIGFuZCB1c2VzIDEgR2FzLiBBc3NpZ24gZHJpdmVycyB0byBvdGhlciBodWJzLCBvciBzY2hlZHVsZSBhIEhvbHQgU3RyZWV0IE1lZXRpbmcgdG8gYm9vc3QgTW9yYWxlLmA7XG4gICAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPSAnTmV4dCBUaXAnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dFRhZy50ZXh0Q29udGVudCA9ICdUVVRPUklBTCBcdTIwMjIgU1RFUCAzIE9GIDMnO1xuICAgICAgdGhpcy50dXRUZXh0LnRleHRDb250ZW50ID0gYFdoZW4geW91ciByb3V0ZXMgYXJlIHJlYWR5LCBwcmVzcyBcIkRpc3BhdGNoIERheVwiIGluIHRoZSBNYW5pZmVzdCB0byBydW4gdGhlIHNoaWZ0IGFuZCBhZHZhbmNlIHRvd2FyZCBEYXkgMzgxIWA7XG4gICAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPSAnR290IEl0JztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBoYXNlMVBhbmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IGRheSA9IEJPWUNPVFRfREFZU1t0aGlzLmRheUluZGV4XTtcbiAgICBjb25zdCBnYXNDb3N0ID0gdGhpcy5nZXRQbGFubmVkR2FzQ29zdCgpO1xuXG4gICAgY29uc3QgaHViUm93c0h0bWwgPSBNT05UR09NRVJZX0hVQlMubWFwKChodWIpID0+IHtcbiAgICAgIGNvbnN0IGRlbWFuZCA9IGRheS5kZW1hbmRzW2h1Yi5pZF0gfHwgMDtcbiAgICAgIGNvbnN0IGFzc2lnbmVkID0gdGhpcy5hc3NpZ25tZW50c1todWIuaWRdIHx8IDA7XG4gICAgICBjb25zdCBjb3ZlcmVkID0gTWF0aC5taW4oZGVtYW5kLCBhc3NpZ25lZCAqIENPTU1VVEVSU19QRVJfQ0FSKTtcbiAgICAgIGNvbnN0IHBjdCA9IGRlbWFuZCA+IDAgPyBNYXRoLnJvdW5kKChjb3ZlcmVkIC8gZGVtYW5kKSAqIDEwMCkgOiAxMDA7XG4gICAgICBjb25zdCBpc1R1dFRhcmdldCA9IHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIGh1Yi5pZCA9PT0gJ29ha19wYXJrJztcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWItY2FyZCAke2lzVHV0VGFyZ2V0ID8gJ2hpZ2hsaWdodGVkJyA6ICcnfVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWItY2FyZC10b3BcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHViLW5hbWVcIj4ke2h1Yi5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHViLW1ldGFcIj4ke2NvdmVyZWR9LyR7ZGVtYW5kfSByaWRlcnMgKCR7cGN0fSUpPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWItY29udHJvbHNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb3ZlcmFnZS1iYXJcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvdmVyYWdlLWZpbGwgJHtwY3QgPj0gMTAwID8gJ2Z1bGwnIDogJyd9XCIgc3R5bGU9XCJ3aWR0aDogJHtwY3R9JVwiPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zbVwiIGRhdGEtaHViLWRlYz1cIiR7aHViLmlkfVwiICR7YXNzaWduZWQgPD0gMCA/ICdkaXNhYmxlZCcgOiAnJ30+LTE8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNtIGJ0bi1wcmltYXJ5XCIgZGF0YS1odWItaW5jPVwiJHtodWIuaWR9XCIgJHthc3NpZ25lZCA+PSAyIHx8IHRoaXMuZ2V0UmVtYWluaW5nRHJpdmVycygpIDw9IDAgfHwgZ2FzQ29zdCArIDEgPiB0aGlzLmdhcyA/ICdkaXNhYmxlZCcgOiAnJ30+KzEgQ2FyPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMuc2lkZVBhbmVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwia2lja2VyXCI+RElTUEFUQ0ggTUFOSUZFU1QgXHUyMDIyICR7ZGF5LmRhdGVMYWJlbH08L2Rpdj5cbiAgICAgICAgICA8aDI+RGF5ICR7ZGF5LmRheU51bWJlcn06ICR7ZGF5LmhlYWRsaW5lfTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtYm9keVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXZlbnQtZGlzcGF0Y2hcIj5cbiAgICAgICAgICA8c3Ryb25nPkRhaWx5IERpc3BhdGNoIEJ1bGxldGluPC9zdHJvbmc+XG4gICAgICAgICAgJHtkYXkuZXZlbnRTdW1tYXJ5fVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgJHtodWJSb3dzSHRtbH1cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1Yi1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1Yi1jYXJkLXRvcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWItbmFtZVwiPkhvbHQgU3RyZWV0IENvbW11bml0eSBNZWV0aW5nPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWItbWV0YVwiPjEgRHJpdmVyIFx1MjAyMiArMTggTW9yYWxlICYgKzEgRHJpdmVyPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWItY29udHJvbHNcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHViLW1ldGFcIj4ke3RoaXMubWVldGluZ1NjaGVkdWxlZCA/ICdTY2hlZHVsZWQgZm9yIHRvbmlnaHQnIDogJ0Jvb3N0cyBtb3JhbGUgJiByZWNydWl0cyB2b2x1bnRlZXJzJ308L3NwYW4+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW1lZXRpbmdcIiBjbGFzcz1cImJ0biBidG4tc20gJHt0aGlzLm1lZXRpbmdTY2hlZHVsZWQgPyAnYnRuLWJyYXNzJyA6ICcnfVwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgICAgJHt0aGlzLm1lZXRpbmdTY2hlZHVsZWQgPyAnQ2FuY2VsJyA6ICdTY2hlZHVsZSd9XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1nYXMtY29vcFwiIGNsYXNzPVwiYnRuIGJ0bi1zbVwiIHR5cGU9XCJidXR0b25cIiB0aXRsZT1cIlRyYWRlIDEwJSBNb3JhbGUgZm9yICszIEdhc1wiICR7dGhpcy5tb3JhbGUgPCAxMiA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgR2FzIENvLW9wICgrMylcbiAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tZGlzcGF0Y2hcIiBjbGFzcz1cImJ0biBidG4tYnJhc3NcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgRGlzcGF0Y2ggRGF5ICgtJHtnYXNDb3N0fSBHYXMpXG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuc2lkZVBhbmVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1odWItaW5jXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hZGp1c3RIdWJEcml2ZXIoYnRuLmRhdGFzZXQuaHViSW5jISwgMSkpO1xuICAgIH0pO1xuICAgIHRoaXMuc2lkZVBhbmVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1odWItZGVjXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hZGp1c3RIdWJEcml2ZXIoYnRuLmRhdGFzZXQuaHViRGVjISwgLTEpKTtcbiAgICB9KTtcbiAgICBjb25zdCBidG5NZWV0aW5nID0gdGhpcy5zaWRlUGFuZWwucXVlcnlTZWxlY3RvcignI2J0bi1tZWV0aW5nJyk7XG4gICAgYnRuTWVldGluZz8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnRvZ2dsZU1lZXRpbmcoKSk7XG4gICAgY29uc3QgYnRuR2FzQ29vcCA9IHRoaXMuc2lkZVBhbmVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4tZ2FzLWNvb3AnKTtcbiAgICBidG5HYXNDb29wPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMucnVuR2FzQ29vcCgpKTtcbiAgICBjb25zdCBidG5EaXNwYXRjaCA9IHRoaXMuc2lkZVBhbmVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4tZGlzcGF0Y2gnKTtcbiAgICBidG5EaXNwYXRjaD8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmRpc3BhdGNoRGF5KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaGFzZTJQYW5lbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZSA9IFNJVElOX1NUQUdFU1t0aGlzLnNpdEluSW5kZXhdO1xuICAgIGNvbnN0IGNoZWNrbGlzdEh0bWwgPSBzdGFnZS5jaGVja2xpc3RcbiAgICAgIC5tYXAoKGl0ZW0pID0+IGA8bGkgc3R5bGU9XCJtYXJnaW4tYm90dG9tOiAzcHg7XCI+XHUyNzEzICR7aXRlbX08L2xpPmApXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBjaG9pY2VzSHRtbCA9IHN0YWdlLmNob2ljZXNcbiAgICAgIC5tYXAoXG4gICAgICAgIChjaCkgPT4gYFxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJjaG9pY2UtY2FyZFwiIHR5cGU9XCJidXR0b25cIiBkYXRhLWNob2ljZS1pZD1cIiR7Y2guaWR9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLXRpdGxlXCI+JHtjaC50aXRsZX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZGVzY1wiPiR7Y2guZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLXRhZ3NcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWctY2hpcFwiPiR7Y2gudG9vbFRhZ308L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgYFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5zaWRlUGFuZWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWhlYWRlclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJraWNrZXJcIj5TVEVQICR7c3RhZ2Uuc3RlcE51bWJlcn0gT0YgMyBcdTIwMjIgJHtzdGFnZS55ZWFyTGFiZWx9PC9kaXY+XG4gICAgICAgICAgPGgyPiR7c3RhZ2UudGl0bGV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1ib2R5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJldmVudC1kaXNwYXRjaFwiPlxuICAgICAgICAgIDxzdHJvbmc+JHtzdGFnZS5sb2NhdGlvbn08L3N0cm9uZz5cbiAgICAgICAgICAke3N0YWdlLmJyaWVmaW5nfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1Yi1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1Yi1tZXRhXCIgc3R5bGU9XCJjb2xvcjogdmFyKC0tdGVhbCk7IGZvbnQtd2VpZ2h0OiA3MDA7XCI+Tk9OVklPTEVOVCBESVNDSVBMSU5FIENIRUNLTElTVDwvZGl2PlxuICAgICAgICAgIDx1bCBzdHlsZT1cIm1hcmdpbjogNHB4IDAgMCAwOyBwYWRkaW5nLWxlZnQ6IDE2cHg7IGZvbnQtc2l6ZTogMTNweDsgbGluZS1oZWlnaHQ6IDEuMzU7XCI+XG4gICAgICAgICAgICAke2NoZWNrbGlzdEh0bWx9XG4gICAgICAgICAgPC91bD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7Y2hvaWNlc0h0bWx9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5zaWRlUGFuZWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWNob2ljZS1pZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgY2ggPSBzdGFnZS5jaG9pY2VzLmZpbmQoKGMpID0+IGMuaWQgPT09IGJ0bi5kYXRhc2V0LmNob2ljZUlkKTtcbiAgICAgICAgaWYgKGNoKSB0aGlzLmNob29zZVNpdEluT3B0aW9uKGNoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaGFzZTNCb2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjYW5MaW5rID0gQm9vbGVhbihcbiAgICAgIHRoaXMuc2VsZWN0ZWRQcmVjZWRlbnRJZCAmJiB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgJiYgdGhpcy5zZWxlY3RlZExlZ2lzbGF0aW9uSWRcbiAgICApO1xuXG4gICAgY29uc3QgY29sMSA9IExFR0FMX1BSRUNFREVOVFMubWFwKChpdGVtKSA9PiB7XG4gICAgICBjb25zdCBsaW5rZWQgPSB0aGlzLmlzTGVnYWxJdGVtTGlua2VkKCdwcmVjZWRlbnQnLCBpdGVtLmlkKTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFByZWNlZGVudElkID09PSBpdGVtLmlkO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImxlZ2FsLWNhcmQgJHtsaW5rZWQgPyAnbGlua2VkJyA6IHNlbGVjdGVkID8gJ3NlbGVjdGVkJyA6ICcnfVwiIHR5cGU9XCJidXR0b25cIiBkYXRhLWNvbD1cInByZWNlZGVudFwiIGRhdGEtaWQ9XCIke2l0ZW0uaWR9XCIgJHtsaW5rZWQgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdhbC1jYXJkLXllYXJcIj4ke2xpbmtlZCA/ICdcdTI3MTMgTElOS0VEIFx1MjAyMiAnIDogJyd9JHtpdGVtLnllYXJ9IENPVVJUIFJVTElORzwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdhbC1jYXJkLXRpdGxlXCI+JHtpdGVtLnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdhbC1jYXJkLXN1YlwiPiR7aXRlbS5zdW1tYXJ5fTwvZGl2PlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICBjb25zdCBjb2wyID0gQ09OU1RJVFVUSU9OQUxfQ0xBVVNFUy5tYXAoKGl0ZW0pID0+IHtcbiAgICAgIGNvbnN0IGxpbmtlZCA9IHRoaXMuaXNMZWdhbEl0ZW1MaW5rZWQoJ2NsYXVzZScsIGl0ZW0uaWQpO1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgPT09IGl0ZW0uaWQ7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwibGVnYWwtY2FyZCAke2xpbmtlZCA/ICdsaW5rZWQnIDogc2VsZWN0ZWQgPyAnc2VsZWN0ZWQnIDogJyd9XCIgdHlwZT1cImJ1dHRvblwiIGRhdGEtY29sPVwiY2xhdXNlXCIgZGF0YS1pZD1cIiR7aXRlbS5pZH1cIiAke2xpbmtlZCA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2FsLWNhcmQteWVhclwiPiR7bGlua2VkID8gJ1x1MjcxMyBMSU5LRUQgXHUyMDIyICcgOiAnJ30ke2l0ZW0udGFnfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdhbC1jYXJkLXRpdGxlXCI+JHtpdGVtLnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdhbC1jYXJkLXN1YlwiPiR7aXRlbS5zdW1tYXJ5fTwvZGl2PlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICBjb25zdCBjb2wzID0gTEVHSVNMQVRJT05fSVRFTVMubWFwKChpdGVtKSA9PiB7XG4gICAgICBjb25zdCBsaW5rZWQgPSB0aGlzLmlzTGVnYWxJdGVtTGlua2VkKCdsZWdpc2xhdGlvbicsIGl0ZW0uaWQpO1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkTGVnaXNsYXRpb25JZCA9PT0gaXRlbS5pZDtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJsZWdhbC1jYXJkICR7bGlua2VkID8gJ2xpbmtlZCcgOiBzZWxlY3RlZCA/ICdzZWxlY3RlZCcgOiAnJ31cIiB0eXBlPVwiYnV0dG9uXCIgZGF0YS1jb2w9XCJsZWdpc2xhdGlvblwiIGRhdGEtaWQ9XCIke2l0ZW0uaWR9XCIgJHtsaW5rZWQgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdhbC1jYXJkLXllYXJcIj4ke2xpbmtlZCA/ICdcdTI3MTMgTElOS0VEIFx1MjAyMiAnIDogJyd9JHtpdGVtLnllYXJ9IEZFREVSQUwgTEFXPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2FsLWNhcmQtdGl0bGVcIj4ke2l0ZW0udGl0bGV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2FsLWNhcmQtc3ViXCI+JHtpdGVtLnN1bW1hcnl9PC9kaXY+XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMubGVnYWxCb2FyZFVpLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwia2lja2VyXCI+UEhBU0UgSUlJIFx1MjAyMiBMRUdBTC1UTy1MRUdJU0xBVElWRSBTVFJBVEVHWSBCT0FSRCAoMTk1NFx1MjAxMzE5NjUpPC9kaXY+XG4gICAgICAgICAgPGgyPkxpbmsgQ291cnQgUHJlY2VkZW50cyBcdTIxOTIgQ29uc3RpdHV0aW9uYWwgQ2xhdXNlcyBcdTIxOTIgSGlzdG9yaWMgTGF3czwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cImVyYS1waWxsIGFjdGl2ZVwiPiR7dGhpcy5saW5rZWRDaGFpbklkcy5sZW5ndGh9IC8gMyBMaW5rZWQ8L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJsZWdhbC1ncmlkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZWdhbC1jb2xcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGVnYWwtY29sLXRpdGxlXCI+MS4gQ291cnQgUHJlY2VkZW50PC9kaXY+XG4gICAgICAgICAgJHtjb2wxfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2FsLWNvbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdhbC1jb2wtdGl0bGVcIj4yLiBDb25zdGl0dXRpb25hbCBCcmlkZ2U8L2Rpdj5cbiAgICAgICAgICAke2NvbDJ9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGVnYWwtY29sXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2FsLWNvbC10aXRsZVwiPjMuIExlZ2lzbGF0aXZlIEJyZWFrdGhyb3VnaDwvZGl2PlxuICAgICAgICAgICR7Y29sM31cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1mb290ZXJcIj5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6IDEzLjVweDsgY29sb3I6IHZhcigtLWluay1tdXRlZCk7XCI+XG4gICAgICAgICAgU2VsZWN0IG9uZSBjYXJkIGZyb20gZWFjaCBjb2x1bW4sIHRoZW4gdmVyaWZ5IHRoZSBjb25zdGl0dXRpb25hbCBjaGFpbi5cbiAgICAgICAgPC9zcGFuPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXZlcmlmeS1saW5rXCIgY2xhc3M9XCJidG4gYnRuLWJyYXNzXCIgdHlwZT1cImJ1dHRvblwiICR7Y2FuTGluayA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgVmVyaWZ5IExlZ2FsIENoYWluXG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubGVnYWxCb2FyZFVpLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jb2xdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNvbCA9IGJ0bi5kYXRhc2V0LmNvbCBhcyAncHJlY2VkZW50JyB8ICdjbGF1c2UnIHwgJ2xlZ2lzbGF0aW9uJztcbiAgICAgICAgdGhpcy5zZWxlY3RMZWdhbEl0ZW0oY29sLCBidG4uZGF0YXNldC5pZCEpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgY29uc3QgYnRuVmVyaWZ5ID0gdGhpcy5sZWdhbEJvYXJkVWkucXVlcnlTZWxlY3RvcignI2J0bi12ZXJpZnktbGluaycpO1xuICAgIGJ0blZlcmlmeT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmF0dGVtcHRMZWdhbExpbmsoKSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIChub3cgLSB0aGlzLmxhc3RUaW1lc3RhbXApIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0VGltZXN0YW1wID0gbm93O1xuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICBpZiAodGhpcy5kaXNwYXRjaGluZ0FuaW0gPiAwKSB7XG4gICAgICB0aGlzLmRpc3BhdGNoaW5nQW5pbSA9IE1hdGgubWF4KDAsIHRoaXMuZGlzcGF0Y2hpbmdBbmltIC0gZHQpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgY2FyIG9mIHRoaXMuY2Fycykge1xuICAgICAgY2FyLnByb2dyZXNzICs9IGNhci5zcGVlZCAqIGNhci5kaXJlY3Rpb24gKiBkdDtcbiAgICAgIGlmIChjYXIucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBjYXIucHJvZ3Jlc3MgPSAxO1xuICAgICAgICBjYXIuZGlyZWN0aW9uID0gLTE7XG4gICAgICB9IGVsc2UgaWYgKGNhci5wcm9ncmVzcyA8PSAwKSB7XG4gICAgICAgIGNhci5wcm9ncmVzcyA9IDA7XG4gICAgICAgIGNhci5kaXJlY3Rpb24gPSAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLm5vdGljZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMubm90aWNlc1tpXS5hZ2UgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5ub3RpY2VzW2ldLmFnZSA+PSB0aGlzLm5vdGljZXNbaV0uZHVyYXRpb24pIHtcbiAgICAgICAgdGhpcy5ub3RpY2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IGRheSA9IEJPWUNPVFRfREFZU1t0aGlzLmRheUluZGV4XSB8fCBCT1lDT1RUX0RBWVNbMF07XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoe1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgZGF5RGVtYW5kczogZGF5LmRlbWFuZHMsXG4gICAgICBhc3NpZ25tZW50czogdGhpcy5hc3NpZ25tZW50cyxcbiAgICAgIG1lZXRpbmdTY2hlZHVsZWQ6IHRoaXMubWVldGluZ1NjaGVkdWxlZCxcbiAgICAgIGhpZ2hsaWdodGVkSHViSWQ6IHRoaXMudHV0b3JpYWxTdGVwID09PSAxID8gJ29ha19wYXJrJyA6IG51bGwsXG4gICAgICBob3ZlcmVkSHViSWQ6IHRoaXMuaG92ZXJlZEh1YklkLFxuICAgICAgZGlzcGF0Y2hpbmdBbmltOiB0aGlzLmRpc3BhdGNoaW5nQW5pbSxcbiAgICAgIGNhcnM6IHRoaXMuY2FycyxcbiAgICAgIG5vdGljZXM6IHRoaXMubm90aWNlcyxcbiAgICAgIHNpdEluSW5kZXg6IHRoaXMuc2l0SW5JbmRleCxcbiAgICAgIHB1YmxpY1N1cHBvcnQ6IHRoaXMucHVibGljU3VwcG9ydCxcbiAgICAgIG1vcmFsQ29hbGl0aW9uOiB0aGlzLm1vcmFsQ29hbGl0aW9uLFxuICAgICAgZGlzY2lwbGluZVNjb3JlOiB0aGlzLmRpc2NpcGxpbmVTY29yZSxcbiAgICAgIGxpbmtlZENoYWluQ291bnQ6IHRoaXMubGlua2VkQ2hhaW5JZHMubGVuZ3RoLFxuICAgIH0pO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgIHRoaXMuc291bmQuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgR2FtZUNvbnRyb2xsZXIgfSBmcm9tICcuL2dhbWUvR2FtZUNvbnRyb2xsZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gIH1cblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmICghY2FudmFzKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNnYW1lLWNhbnZhcyBlbGVtZW50Jyk7XG4gIH1cblxuICBjb25zdCBjb250cm9sbGVyID0gbmV3IEdhbWVDb250cm9sbGVyKGNhbnZhcyk7XG4gIGF3YWl0IGNvbnRyb2xsZXIuaW5pdCgpO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdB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
