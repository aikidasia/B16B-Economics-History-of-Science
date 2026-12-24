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
        const loaded2 = [];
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
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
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
        return { loaded: loaded2, failed };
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
  var audio = createAudio({
    bgmVolume: 0.28,
    sfxVolume: 0.65,
    muteStorageKey: "pitch_arc_studio_muted",
    defaultSfxMinGapMs: 45
  });
  var loaded = false;
  var bgmStarted = false;
  async function initAudio() {
    if (loaded) return;
    loaded = true;
    await audio.load({
      bgm: "assets/audio/studio_bgm.mp3",
      snap: "assets/audio/sfx_snap.wav",
      snip: "assets/audio/sfx_snip.wav",
      chime: "assets/audio/sfx_chime.wav",
      dip: "assets/audio/sfx_dip.wav",
      click: "assets/audio/sfx_click.wav",
      applause: "assets/audio/sfx_applause.wav",
      radar: "assets/audio/sfx_radar.wav"
    });
  }
  function unlockAndStartBgm() {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }
  function playSfx(key, opts) {
    audio.unlock();
    audio.playSfx(key, opts);
  }
  function toggleMute() {
    audio.unlock();
    return audio.toggleMute();
  }
  function isMuted() {
    return audio.isMuted();
  }

  // src/scenarios.ts
  var TUTORIAL_STEPS = [
    {
      kicker: "Welcome to Pitch Arc Studio (1 of 3)",
      title: "Why Stories Beat Data Dumps",
      body: "Imagine stepping onto a stage for 3 minutes to ask your town for support. If you start by reading a wall of spreadsheets, people tune out fast! Instead, great speakers open with a real human story, build tension, prove their idea works, and finish with one clear ask.",
      vocabTerm: 'What is a "Pitch"?',
      vocabDefinition: "A short, focused talk (here, 3 minutes) that explains a real problem, shows your solution, and asks an audience to support a next step."
    },
    {
      kicker: "Your 3-Step Studio Workflow (2 of 3)",
      title: "Plan, Trim, and Take the Stage",
      body: "You will build your pitch in three hands-on stations: (1) Sequence 6 story beats on the Engagement Curve, (2) Trim cluttered 80-word slides into crisp single-insight visuals, and (3) Answer 3 tough audience questions on stage with calm honesty.",
      vocabTerm: 'What is a "Data Dump"?',
      vocabDefinition: "Throwing too many raw numbers and paragraphs at listeners before they care about the human problem\u2014causing audience attention to drop."
    },
    {
      kicker: "Your Final Scoreboard (3 of 3)",
      title: "Build Real Executive Presence",
      body: "After Q&A, the Coordinate Radar Plotter scores your pitch across 5 real-world communication skills: Story Arc, Visual Clarity, Metric Credibility, Poise & Honesty, and Clear Ask. Ready to craft a talk the room will remember?",
      vocabTerm: 'What is "Executive Presence"?',
      vocabDefinition: "Calm, clear, honest confidence\u2014explaining ideas simply and staying steady even when someone asks a tough question."
    }
  ];
  var CONCEPT_GUIDES = {
    phase1_beats: {
      id: "phase1_beats",
      kicker: "Phase 1 \u2022 Slide Sorter",
      title: "The Engagement Curve",
      body: 'Your 6 pitch cards are currently scrambled into a sleepy "Data Dump" order. Tap two cards to swap them (or use the \u25C0 \u25B6 buttons) so the Engagement Curve climbs smoothly from a relatable human hook to a clear closing ask.',
      vocabTerm: "Problem\u2013Tension\u2013Solution Arc",
      vocabDefinition: "A classic story shape: introduce a relatable person, show the real problem and why it hurts (tension), reveal your solution and proof, then make your ask."
    },
    phase2_slides: {
      id: "phase2_slides",
      kicker: "Phase 2 \u2022 Visual Slides",
      title: "Slide-Trimming Studio",
      body: "Audiences cannot listen to you and read an 80-word paragraph at the same time! Tap filler sentences to snip them out (keep the core insight!), then choose a clean single-insight visual so even the back row gets the point in 3 seconds.",
      vocabTerm: "Single-Insight Slide",
      vocabDefinition: "A slide designed around ONE clear takeaway\u2014under 25 words\u2014paired with a bold number or simple graphic instead of a crowded wall of text."
    },
    phase3_qa: {
      id: "phase3_qa",
      kicker: "Phase 3 \u2022 Auditorium Stage",
      title: "Handling Tough Q&A",
      body: "Your 3-minute pitch landed! Now three community panelists have tough, realistic questions. Pick the response that stays calm, honest, and grounded\u2014avoid getting defensive, bluffing, or rambling through technical jargon.",
      vocabTerm: "Grounded & Non-Defensive Q&A",
      vocabDefinition: "Acknowledging a tough question respectfully, explaining how you got your numbers honestly, and admitting limits while sharing your next test."
    },
    phase4_results: {
      id: "phase4_results",
      kicker: "Phase 4 \u2022 Coaching Debrief",
      title: "Executive Presence Radar Plotter",
      body: "Your Coordinate Radar Plotter maps all 5 pitch skills onto one star chart. A wider, balanced shape means your story, visuals, and poise worked together. Check your coaching tip below, then replay or try a new scenario!",
      vocabTerm: "Pilot Program Ask",
      vocabDefinition: "A small, low-risk trial run (like 6 weeks with 200 riders) that lets a city or school test your idea and measure real results before spending big."
    }
  };
  var SCENARIOS = [
    {
      id: "commutecalm",
      name: "CommuteCalm",
      shortTag: "Featured \u2022 Commuter Relief",
      hookMetric: "42 min/day lost",
      askSummary: "6-Week Pilot ($15k / 200 riders)",
      description: "Help overwhelmed bus & train commuters recover 42 lost minutes every day with a 6-week neighborhood pilot program.",
      beats: [
        {
          id: "cc_hook",
          role: "hook",
          title: "Relatable Hook",
          durationSec: 25,
          summary: "Meet Maya, standing in the rain after missing her second bus transfer by 90 seconds.",
          idealIndex: 0
        },
        {
          id: "cc_problem",
          role: "problem",
          title: "The 42-Minute Problem",
          durationSec: 35,
          summary: "Local riders lose 42 minutes every weekday to unpredictable transfers\u2014170+ hours a year.",
          idealIndex: 1
        },
        {
          id: "cc_tension",
          role: "tension",
          title: "Rising Tension",
          durationSec: 30,
          summary: "Those 42 minutes mean missed family dinners, stressed students, and docked shift pay.",
          idealIndex: 2
        },
        {
          id: "cc_solution",
          role: "solution",
          title: "Crisp Solution",
          durationSec: 35,
          summary: "CommuteCalm pairs live bus GPS with simple transfer alerts via app or free SMS text.",
          idealIndex: 3
        },
        {
          id: "cc_proof",
          role: "proof",
          title: "Verified Proof",
          durationSec: 25,
          summary: "In a 2-week test with 40 neighborhood riders, missed transfers dropped by 31%.",
          idealIndex: 4
        },
        {
          id: "cc_ask",
          role: "ask",
          title: "Pilot Program Ask",
          durationSec: 30,
          summary: "Approve a 6-week, 200-rider neighborhood pilot backed by a $15,000 community grant.",
          idealIndex: 5
        }
      ],
      // Intentionally scrambled "Data Dump" order to teach the Engagement Curve!
      initialOrder: ["cc_proof", "cc_ask", "cc_solution", "cc_problem", "cc_tension", "cc_hook"],
      slides: [
        {
          id: "cc_slide_1",
          slideNumber: 1,
          kicker: "Slide 1 of 3 \u2022 The Problem",
          headline: "The Daily 42-Minute Commute Drain",
          targetMaxWords: 22,
          chunks: [
            {
              id: "c1_a",
              text: "Local commuters lose 42 minutes every weekday waiting on missed bus-to-train transfers.",
              isCore: true,
              reason: "Core verified metric in plain language."
            },
            {
              id: "c1_b",
              text: "According to our comprehensive multi-modal urban mobility assessment framework conducted across regional corridors, systemic latency variances occur.",
              isCore: false,
              reason: "Heavy corporate jargon that puts listeners to sleep."
            },
            {
              id: "c1_c",
              text: "That adds up to over 170 lost hours every year\u2014nearly a full month of family evenings.",
              isCore: true,
              reason: "Makes the 42-minute stat relatable to parents and students."
            },
            {
              id: "c1_d",
              text: "Furthermore, historical municipal transit schedules from 2014 through 2023 indicate recurring seasonal fluctuations across twelve distinct route zones.",
              isCore: false,
              reason: "Extra background trivia\u2014save it for Q&A if asked."
            },
            {
              id: "c1_e",
              text: "In addition, riders often check three separate websites and still cannot tell whether to walk or wait at the stop.",
              isCore: false,
              reason: "Better spoken aloud as part of your story than written on the slide."
            }
          ],
          visuals: [
            {
              id: "paragraph",
              label: "Dense Paragraph",
              subtitle: "Wall of text",
              clarityBonus: 4,
              previewStat: "82 Words",
              previewDetail: "Hard to read from the back row\u2014audience stops listening to read."
            },
            {
              id: "table",
              label: "12-Row Data Table",
              subtitle: "Tiny numbers",
              clarityBonus: 16,
              previewStat: "12 Routes \xD7 6 Cols",
              previewDetail: "Crowded spreadsheet\u2014viewers squint instead of feeling the problem."
            },
            {
              id: "callout",
              label: "Single-Insight Stat",
              subtitle: "Big 42-min visual",
              clarityBonus: 38,
              previewStat: "42 MIN / DAY LOST",
              previewDetail: "170+ hours/year lost to missed transfers \u2022 Instant back-row clarity."
            }
          ]
        },
        {
          id: "cc_slide_2",
          slideNumber: 2,
          kicker: "Slide 2 of 3 \u2022 Verified Proof",
          headline: "Real Results From Our 2-Week Test",
          targetMaxWords: 22,
          chunks: [
            {
              id: "c2_a",
              text: "In our 2-week test with 40 local riders, CommuteCalm cut missed transfers by 31%.",
              isCore: true,
              reason: "Specific, verified proof from a real test group."
            },
            {
              id: "c2_b",
              text: "Our backend cloud microservice ingests GTFS-RT telemetry feeds every 4.2 seconds using asynchronous pub-sub worker queues.",
              isCore: false,
              reason: "Overly technical jargon\u2014does not help a community board decide."
            },
            {
              id: "c2_c",
              text: "Riders received simple alerts by app or free SMS text 5 minutes before each transfer.",
              isCore: true,
              reason: "Shows how simple and accessible the solution is."
            },
            {
              id: "c2_d",
              text: "We also designed seventeen future roadmap features including gamified commuter badges, social leaderboards, and podcast integrations.",
              isCore: false,
              reason: "Distracting wishlist clutter\u2014stay focused on what works today."
            },
            {
              id: "c2_e",
              text: "Participants filled out a fourteen-page feedback packet covering font sizes, battery usage, and color preferences.",
              isCore: false,
              reason: "Unnecessary detail that dilutes your main proof."
            }
          ],
          visuals: [
            {
              id: "paragraph",
              label: "Dense Paragraph",
              subtitle: "Wall of text",
              clarityBonus: 4,
              previewStat: "78 Words",
              previewDetail: "Buries the 31% improvement inside technical filler."
            },
            {
              id: "table",
              label: "Raw Test Log",
              subtitle: "40 rider rows",
              clarityBonus: 16,
              previewStat: "40-Row Log",
              previewDetail: "Too granular\u2014listeners cannot spot the big takeaway fast."
            },
            {
              id: "callout",
              label: "Before / After Bar",
              subtitle: "31% fewer misses",
              clarityBonus: 38,
              previewStat: "\u221231% MISSED TRANSFERS",
              previewDetail: "40 riders \u2022 2-week trial \u2022 Works on app + free SMS text."
            }
          ]
        },
        {
          id: "cc_slide_3",
          slideNumber: 3,
          kicker: "Slide 3 of 3 \u2022 The Ask",
          headline: "Our 6-Week Neighborhood Pilot Ask",
          targetMaxWords: 22,
          chunks: [
            {
              id: "c3_a",
              text: "We are asking for a $15,000 grant to run a 6-week pilot for 200 neighborhood commuters.",
              isCore: true,
              reason: "Crystal-clear ask with exact scope, timeline, and budget."
            },
            {
              id: "c3_b",
              text: "This funding will help us eventually revolutionize regional transportation ecosystems and disrupt legacy transit paradigms nationwide.",
              isCore: false,
              reason: "Empty buzzwords\u2014audiences trust grounded goals, not hype."
            },
            {
              id: "c3_c",
              text: "Goal: save each rider 20+ minutes daily and report open, verified results to the board.",
              isCore: true,
              reason: "Shows accountability and a measurable success target."
            },
            {
              id: "c3_d",
              text: "Included in our appendix are line-item vendor invoices, office supply estimates, and potential Phase 4 expansion plans for 2029.",
              isCore: false,
              reason: "Keep appendix details off the main ask slide."
            },
            {
              id: "c3_e",
              text: "We would also love to chat sometime about maybe partnering with local coffee shops for commuter coupons if possible.",
              isCore: false,
              reason: "Weak, unfocused side-request that muddies your main ask."
            }
          ],
          visuals: [
            {
              id: "paragraph",
              label: "Dense Paragraph",
              subtitle: "Wall of text",
              clarityBonus: 4,
              previewStat: "80 Words",
              previewDetail: "The board cannot even tell what you are asking for!"
            },
            {
              id: "table",
              label: "20-Line Budget",
              subtitle: "Tiny receipts",
              clarityBonus: 16,
              previewStat: "20 Line Items",
              previewDetail: "Too microscopic for a closing ask slide."
            },
            {
              id: "callout",
              label: "3-Pill Pilot Ask",
              subtitle: "$15k \u2022 6 Wks \u2022 200 Riders",
              clarityBonus: 38,
              previewStat: "$15K \u2022 6 WEEKS \u2022 200 RIDERS",
              previewDetail: "Clear goal: save 20+ min/day with transparent board report."
            }
          ]
        }
      ],
      questions: [
        {
          id: "cc_q1",
          panelistIndex: 0,
          panelistName: "Elena Vance",
          panelistRole: "Community Grant Director",
          topicTag: "Budget & Pilot Scope",
          question: "Fifteen thousand dollars is real neighborhood money. Why should we fund a 200-rider pilot right now instead of waiting another year?",
          responses: [
            {
              id: "cc_q1_grounded",
              style: "grounded",
              text: "That is a fair question. We kept the pilot tight at 6 weeks and $15,000\u2014covering SMS costs and bus-stop outreach\u2014so you can see verified time-saved data before ever considering a larger rollout.",
              poisePoints: 98,
              credibilityPoints: 95,
              askPoints: 100,
              audienceReaction: "Panelists nod warmly\u2014clear, low-risk pilot logic!",
              coachNote: "Great poise! You validated her concern, explained exactly where the money goes, and framed the pilot as a smart, low-risk test."
            },
            {
              id: "cc_q1_defensive",
              style: "defensive",
              text: "Honestly, $15,000 is tiny compared to what the city wastes every month. If you wait a year, commuters will just stay angry and we will take our app to another town.",
              poisePoints: 30,
              credibilityPoints: 45,
              askPoints: 35,
              audienceReaction: "Awkward silence\u2014panelists lean back defensively.",
              coachNote: "Watch out! Criticizing the board or threatening to leave breaks trust immediately. Stay collaborative even under budget pressure."
            },
            {
              id: "cc_q1_datadump",
              style: "datadump",
              text: "Well, if you look at amortization row 14, SMS gateway API rates are $0.0079 per segment multiplied by 1.4 segments times 30 weekdays plus cloud egress fees of 11.4%...",
              poisePoints: 58,
              credibilityPoints: 65,
              askPoints: 50,
              audienceReaction: "Eyes glaze over as the room loses the big picture.",
              coachNote: "Too deep in the weeds! Summarize the budget cleanly in 1\u20132 sentences, and offer to share the full spreadsheet afterward."
            }
          ]
        },
        {
          id: "cc_q2",
          panelistIndex: 1,
          panelistName: "Marcus Reid",
          panelistRole: "Transit Operations Lead",
          topicTag: "Metric Credibility",
          question: "Forty-two minutes lost every day sounds high to me. Where did that number actually come from, and could it be exaggerated?",
          responses: [
            {
              id: "cc_q2_grounded",
              style: "grounded",
              text: "I appreciate you checking that. We timed 120 weekday trips across Routes 14 and 22 with volunteer riders\u201442 minutes was the average round-trip delay, though off-peak routes are lower around 18 minutes.",
              poisePoints: 96,
              credibilityPoints: 100,
              askPoints: 92,
              audienceReaction: "Marcus smiles and jots a check mark on his pad!",
              coachNote: "Textbook credibility! Sharing your exact measurement method\u2014and honestly noting where the number is lower\u2014makes people trust you."
            },
            {
              id: "cc_q2_defensive",
              style: "defensive",
              text: "It is definitely not exaggerated\u2014everyone knows the buses are terrible. In fact, it is probably closer to an hour if you ask most riders!",
              poisePoints: 32,
              credibilityPoints: 25,
              askPoints: 45,
              audienceReaction: "Marcus frowns\u2014guessing higher hurts your credibility.",
              coachNote: "Never inflate a number on the spot! When questioned on data, explain your real source calmly instead of exaggerating."
            },
            {
              id: "cc_q2_datadump",
              style: "datadump",
              text: "We ran a two-tailed standard deviation regression with p-value 0.041 across bimodal rush-hour histograms and normalized the interquartile outlier variance...",
              poisePoints: 55,
              credibilityPoints: 62,
              askPoints: 55,
              audienceReaction: "The audience looks confused by the heavy statistics jargon.",
              coachNote: "Plain language wins! Explain how you measured the 42 minutes in everyday words anyone in the room can verify."
            }
          ]
        },
        {
          id: "cc_q3",
          panelistIndex: 2,
          panelistName: "Priya Nair",
          panelistRole: "Neighborhood Parent Advocate",
          topicTag: "Adoption & Access",
          question: "Many parents and older neighbors do not have fancy smartphones or unlimited data. How do we know people will actually use CommuteCalm?",
          responses: [
            {
              id: "cc_q3_grounded",
              style: "grounded",
              text: "Great point\u2014that was our biggest lesson in our 40-rider test. That is why every alert works by plain text message with no app required, and we will sign riders up in person at bus stops.",
              poisePoints: 98,
              credibilityPoints: 96,
              askPoints: 96,
              audienceReaction: "Warm applause from the parent section!",
              coachNote: "Empathetic and practical! You showed that you listened to real riders and built an accessible path (plain SMS + in-person help)."
            },
            {
              id: "cc_q3_defensive",
              style: "defensive",
              text: "Almost everybody has a smartphone nowadays. If someone does not want to download an app, they probably are not our target user anyway.",
              poisePoints: 28,
              credibilityPoints: 40,
              askPoints: 32,
              audienceReaction: "A disappointed murmur ripples through the audience.",
              coachNote: "Dismissing community needs signals poor executive presence. Great founders design for real-world barriers."
            },
            {
              id: "cc_q3_datadump",
              style: "datadump",
              text: "Our cross-platform progressive web architecture supports ES2022 polyfills, 4G LTE fallback caching, and WCAG 2.1 AA contrast ratios across 14 viewport breakpoints...",
              poisePoints: 54,
              credibilityPoints: 58,
              askPoints: 52,
              audienceReaction: "Priya blinks\u2014she still does not know if her neighbor can use it.",
              coachNote: 'Answer the human question first ("Does it work without a smartphone? Yes\u2014plain text message!"), not the tech stack.'
            }
          ]
        }
      ]
    },
    // Scenario 2: Replay / Try Another Scenario
    {
      id: "lunchbox",
      name: "LunchBox Loop",
      shortTag: "Bonus \u2022 School Cafeteria",
      hookMetric: "18 min lost in line",
      askSummary: "4-Week 2-School Pilot ($6.5k)",
      description: "Cut 18-minute cafeteria lunch lines and 30% wasted meals with a 4-week, 2-school fast-lane pre-order pilot.",
      beats: [
        {
          id: "lb_hook",
          role: "hook",
          title: "Relatable Hook",
          durationSec: 25,
          summary: "Meet Leo, holding a cold tray with only 7 minutes left before the 5th-period bell rings.",
          idealIndex: 0
        },
        {
          id: "lb_problem",
          role: "problem",
          title: "The 18-Minute Line",
          durationSec: 35,
          summary: "Students lose 18 minutes of a 30-minute lunch waiting in line\u2014and 30% of fresh trays go untouched.",
          idealIndex: 1
        },
        {
          id: "lb_tension",
          role: "tension",
          title: "Rising Tension",
          durationSec: 30,
          summary: "Hungry students rush back to class unfocused, while kitchens throw out hundreds of meals weekly.",
          idealIndex: 2
        },
        {
          id: "lb_solution",
          role: "solution",
          title: "Crisp Solution",
          durationSec: 35,
          summary: "LunchBox Loop lets students tap their meal choice at homeroom for a 30-second express shelf pickup.",
          idealIndex: 3
        },
        {
          id: "lb_proof",
          role: "proof",
          title: "Verified Proof",
          durationSec: 25,
          summary: "A 1-week trial with 60 seventh-graders cut wait times to 4 minutes and halved tray waste.",
          idealIndex: 4
        },
        {
          id: "lb_ask",
          role: "ask",
          title: "Pilot Program Ask",
          durationSec: 30,
          summary: "Approve a 4-week pilot across 2 middle schools for $6,500 to fund express shelves and tablets.",
          idealIndex: 5
        }
      ],
      initialOrder: ["lb_ask", "lb_proof", "lb_tension", "lb_solution", "lb_hook", "lb_problem"],
      slides: [
        {
          id: "lb_slide_1",
          slideNumber: 1,
          kicker: "Slide 1 of 3 \u2022 The Problem",
          headline: "18 Minutes Waiting, 7 Minutes Eating",
          targetMaxWords: 34,
          chunks: [
            {
              id: "l1_a",
              text: "Students spend 18 minutes of a 30-minute lunch waiting in line\u2014leaving barely 7 minutes to eat.",
              isCore: true,
              reason: "Clear, vivid human problem with exact numbers."
            },
            {
              id: "l1_b",
              text: "District-wide nutritional throughput diagnostics reveal queuing bottlenecks correlated with legacy point-of-sale keypad latency.",
              isCore: false,
              reason: 'Clunky jargon\u2014say "slow lunch lines" instead.'
            },
            {
              id: "l1_c",
              text: "Because kitchens must guess demand, 30% of prepared meals end up wasted every week.",
              isCore: true,
              reason: "Connects student pain to school food waste."
            },
            {
              id: "l1_d",
              text: "Historically, cafeteria floor plans constructed in the 1990s were designed for smaller enrollment cohorts across three staggered bell periods.",
              isCore: false,
              reason: "Background history that crowds the slide."
            },
            {
              id: "l1_e",
              text: "Furthermore, students often drop napkins or forget their PIN numbers while chatting with friends near the milk cooler.",
              isCore: false,
              reason: "Small anecdote\u2014tell it aloud if needed, keep it off the slide."
            }
          ],
          visuals: [
            {
              id: "paragraph",
              label: "Dense Paragraph",
              subtitle: "Wall of text",
              clarityBonus: 4,
              previewStat: "79 Words",
              previewDetail: "Principals stop listening while trying to read every line."
            },
            {
              id: "table",
              label: "Cafeteria Log",
              subtitle: "Tiny timestamps",
              clarityBonus: 16,
              previewStat: "15-Row Timing Table",
              previewDetail: "Too dense to scan in 3 seconds."
            },
            {
              id: "callout",
              label: "Single-Insight Stat",
              subtitle: "18 Min Lost + 30% Waste",
              clarityBonus: 38,
              previewStat: "18 MIN LOST \u2022 30% WASTE",
              previewDetail: "Only 7 minutes left to eat \u2022 Clean back-row impact."
            }
          ]
        },
        {
          id: "lb_slide_2",
          slideNumber: 2,
          kicker: "Slide 2 of 3 \u2022 Verified Proof",
          headline: "1-Week Student Trial Results",
          targetMaxWords: 34,
          chunks: [
            {
              id: "l2_a",
              text: "In a 1-week test with 60 students, average wait time fell from 18 minutes to 4 minutes.",
              isCore: true,
              reason: "Concrete before-and-after proof."
            },
            {
              id: "l2_b",
              text: "Kitchen staff knew exact meal counts by 9:00 AM, cutting leftover tray waste by 48%.",
              isCore: true,
              reason: "Proves value for both students and school staff."
            },
            {
              id: "l2_c",
              text: "The homeroom kiosk tablet synchronizes over TLS 1.3 encrypted REST endpoints to a containerized SQL ledger.",
              isCore: false,
              reason: "Technical jargon that distracts from the school benefit."
            },
            {
              id: "l2_d",
              text: "Later next year we could also build an allergy recipe blog, parent merch store, and school garden tracker.",
              isCore: false,
              reason: "Unrelated future ideas cluttering your proof slide."
            }
          ],
          visuals: [
            {
              id: "paragraph",
              label: "Dense Paragraph",
              subtitle: "Wall of text",
              clarityBonus: 4,
              previewStat: "74 Words",
              previewDetail: "Hides the 18\u21924 minute win in a paragraph."
            },
            {
              id: "table",
              label: "Daily Tally Sheet",
              subtitle: "Raw meal counts",
              clarityBonus: 16,
              previewStat: "5 Days \xD7 10 Items",
              previewDetail: "Hard to read from the audience."
            },
            {
              id: "callout",
              label: "Before / After Bar",
              subtitle: "18m \u2192 4m Wait",
              clarityBonus: 38,
              previewStat: "18 MIN \u2192 4 MIN WAIT",
              previewDetail: "48% less tray waste \u2022 Tested with 60 seventh-graders."
            }
          ]
        },
        {
          id: "lb_slide_3",
          slideNumber: 3,
          kicker: "Slide 3 of 3 \u2022 The Ask",
          headline: "Our 4-Week Two-School Pilot Ask",
          targetMaxWords: 34,
          chunks: [
            {
              id: "l3_a",
              text: "We ask for $6,500 to run a 4-week LunchBox Loop pilot across 2 local middle schools.",
              isCore: true,
              reason: "Specific, achievable pilot ask."
            },
            {
              id: "l3_b",
              text: "Funds cover insulated pickup shelves and homeroom check-in tablets\u2014saving $1,200/month in food waste.",
              isCore: true,
              reason: "Ties the cost directly to practical items and real savings."
            },
            {
              id: "l3_c",
              text: "Together we will transform K-12 culinary synergy and pioneer next-generation cafeteria innovation.",
              isCore: false,
              reason: "Empty buzzwords\u2014cut them!"
            },
            {
              id: "l3_d",
              text: "Attached in our 30-page binder are warranty manuals, cleaning schedules, and district procurement codes.",
              isCore: false,
              reason: "Keep appendix paperwork off the closing slide."
            }
          ],
          visuals: [
            {
              id: "paragraph",
              label: "Dense Paragraph",
              subtitle: "Wall of text",
              clarityBonus: 4,
              previewStat: "75 Words",
              previewDetail: "Audience cannot quickly see the budget or timeline."
            },
            {
              id: "table",
              label: "Vendor Quotes",
              subtitle: "Tiny price list",
              clarityBonus: 16,
              previewStat: "18 Hardware SKUs",
              previewDetail: "Too detailed for a 3-minute pitch."
            },
            {
              id: "callout",
              label: "3-Pill Pilot Ask",
              subtitle: "$6.5k \u2022 4 Wks \u2022 2 Schools",
              clarityBonus: 38,
              previewStat: "$6.5K \u2022 4 WEEKS \u2022 2 SCHOOLS",
              previewDetail: "Express shelves + tablets \u2022 Measurable waste savings."
            }
          ]
        }
      ],
      questions: [
        {
          id: "lb_q1",
          panelistIndex: 0,
          panelistName: "Elena Vance",
          panelistRole: "District Budget Director",
          topicTag: "Budget & Pilot Scope",
          question: "Why do we need $6,500 for hardware when we could just print paper lunch slips for free?",
          responses: [
            {
              id: "lb_q1_grounded",
              style: "grounded",
              text: "Great question! We actually tested paper slips on Day 1, and sorting 300 slips took kitchen staff 45 extra minutes. The tablets tally totals instantly, and we can start with just 2 schools to prove the savings.",
              poisePoints: 98,
              credibilityPoints: 96,
              askPoints: 100,
              audienceReaction: "Elena nods\u2014real-world testing beats guesswork!",
              coachNote: "Brilliant answer! Showing you already tested the cheaper option and learned from it builds huge executive credibility."
            },
            {
              id: "lb_q1_defensive",
              style: "defensive",
              text: "Paper slips are totally outdated and nobody uses paper anymore. You cannot expect modern results with 1980s tools!",
              poisePoints: 30,
              credibilityPoints: 42,
              askPoints: 35,
              audienceReaction: "Tense silence\u2014dismissing a fair budget question backfires.",
              coachNote: "Never mock a panelist\u2019s suggestion. Explain calmly what happens in practice instead."
            },
            {
              id: "lb_q1_datadump",
              style: "datadump",
              text: "Paper costs $0.008 per sheet plus toner depreciation of $0.032 per page across 180 instructional days times 1,400 students...",
              poisePoints: 56,
              credibilityPoints: 62,
              askPoints: 50,
              audienceReaction: "Listeners lose focus during the rapid math monologue.",
              coachNote: "Lead with the human time saved for kitchen staff, not fractional cent math."
            }
          ]
        },
        {
          id: "lb_q2",
          panelistIndex: 1,
          panelistName: "Marcus Reid",
          panelistRole: "School Nutrition Lead",
          topicTag: "Metric Credibility",
          question: "You said tray waste dropped by 48% in your trial. Was that measured by weight, or just a rough guess?",
          responses: [
            {
              id: "lb_q2_grounded",
              style: "grounded",
              text: "Honest answer: we counted untouched full trays returned to the dish window before and after\u2014not exact ounce weights yet. In the 4-week pilot, we will weigh waste bins daily with your kitchen team.",
              poisePoints: 98,
              credibilityPoints: 100,
              askPoints: 94,
              audienceReaction: "Marcus grins\u2014he loves honest science and teamwork!",
              coachNote: "Gold-standard honesty! Admitting the limit of an early test and proposing a better measurement builds deep trust."
            },
            {
              id: "lb_q2_defensive",
              style: "defensive",
              text: "Oh, it was definitely exact! We tracked every single crumb and I guarantee you will see at least 60% savings next month.",
              poisePoints: 26,
              credibilityPoints: 20,
              askPoints: 38,
              audienceReaction: "Marcus raises an eyebrow\u2014over-promising sounds like a bluff.",
              coachNote: "Never bluff about how you measured data. Experienced panelists spot exaggeration right away."
            },
            {
              id: "lb_q2_datadump",
              style: "datadump",
              text: "Our volumetric tray-discard ratio utilized a five-day moving average normalized against caloric menu distribution curves...",
              poisePoints: 52,
              credibilityPoints: 60,
              askPoints: 54,
              audienceReaction: "Confused looks\u2014jargon makes a simple answer sound evasive.",
              coachNote: 'Keep it plain and direct: "We counted untouched trays, and next we will weigh the bins."'
            }
          ]
        },
        {
          id: "lb_q3",
          panelistIndex: 2,
          panelistName: "Priya Nair",
          panelistRole: "Parent Council Chair",
          topicTag: "Adoption & Access",
          question: "What happens if a student forgets to pre-order in homeroom or arrives late to school? Will they still get lunch?",
          responses: [
            {
              id: "lb_q3_grounded",
              style: "grounded",
              text: "100% yes\u2014no student ever misses lunch. The regular line stays open for walk-ups and late arrivals, while express shelves simply take half the crowd out of that line so everyone moves faster.",
              poisePoints: 98,
              credibilityPoints: 96,
              askPoints: 96,
              audienceReaction: "Parents applaud\u2014thoughtful, student-first design!",
              coachNote: "Direct, reassuring, and crystal clear! You answered the core worry in the very first sentence."
            },
            {
              id: "lb_q3_defensive",
              style: "defensive",
              text: "Students just need to be responsible and remember during homeroom. If we keep making exceptions, the system will never work.",
              poisePoints: 25,
              credibilityPoints: 40,
              askPoints: 30,
              audienceReaction: "Parents shake their heads\u2014too rigid for real middle schools.",
              coachNote: "Always show empathy for edge cases. Rigid answers make audiences worry your plan will fail in real life."
            },
            {
              id: "lb_q3_datadump",
              style: "datadump",
              text: "Our attendance API webhook reconciles tardy flags at 9:17 AM and recalculates buffer inventory elasticity coefficients...",
              poisePoints: 54,
              credibilityPoints: 60,
              askPoints: 52,
              audienceReaction: "Priya still looks unsure whether a late kid gets fed.",
              coachNote: 'Start with the human answer ("Yes, the regular line stays open for everyone!") before any technical details.'
            }
          ]
        }
      ]
    }
  ];

  // src/scoring.ts
  function countWords(text) {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }
  function evaluateEngagementCurve(beats, orderedIds) {
    const beatMap = new Map(beats.map((b) => [b.id, b]));
    const ordered = orderedIds.map((id) => beatMap.get(id)).filter((b) => Boolean(b));
    const indexOfRole = (role) => ordered.findIndex((b) => b.role === role);
    const hookIdx = indexOfRole("hook");
    const problemIdx = indexOfRole("problem");
    const tensionIdx = indexOfRole("tension");
    const solutionIdx = indexOfRole("solution");
    const proofIdx = indexOfRole("proof");
    const askIdx = indexOfRole("ask");
    let runningTime = 0;
    let hasDataDumpDip = false;
    const points = [];
    const idealCurve = [72, 80, 90, 86, 92, 96];
    ordered.forEach((beat, idx) => {
      runningTime += beat.durationSec;
      const dist = Math.abs(idx - beat.idealIndex);
      let engagement = idealCurve[idx] ?? 75;
      let status = "good";
      let tag = "Strong Beat";
      if (beat.role === "hook") {
        if (idx === 0) {
          engagement = 78;
          status = "good";
          tag = "Hooked!";
        } else if (idx === 1) {
          engagement = 68;
          status = "warn";
          tag = "Late Hook";
        } else {
          engagement = 44;
          status = "dip";
          tag = "Buried Story";
        }
      } else if (beat.role === "problem") {
        if (idx === 1 || idx === 0 && hookIdx === 1) {
          engagement = 84;
          status = "good";
          tag = "Clear Stakes";
        } else if (idx > solutionIdx && solutionIdx !== -1) {
          engagement = 42;
          status = "dip";
          tag = "Out of Order";
        } else {
          engagement = Math.max(48, 80 - dist * 12);
          status = dist <= 1 ? "good" : "warn";
          tag = dist <= 1 ? "Clear Stakes" : "Delayed Problem";
        }
      } else if (beat.role === "tension") {
        if (idx === 2) {
          engagement = 92;
          status = "good";
          tag = "Peak Tension!";
        } else if (idx < problemIdx) {
          engagement = 52;
          status = "warn";
          tag = "Missing Context";
        } else if (idx > solutionIdx && solutionIdx !== -1) {
          engagement = 45;
          status = "dip";
          tag = "Tension Too Late";
        } else {
          engagement = Math.max(54, 88 - dist * 12);
          status = dist <= 1 ? "good" : "warn";
          tag = dist <= 1 ? "Rising Tension" : "Shifted Tension";
        }
      } else if (beat.role === "solution") {
        if (idx === 3) {
          engagement = 88;
          status = "good";
          tag = "Aha! Moment";
        } else if (idx < problemIdx) {
          engagement = 38;
          status = "dip";
          tag = "No Problem Yet!";
          hasDataDumpDip = true;
        } else {
          engagement = Math.max(50, 86 - dist * 11);
          status = dist <= 1 ? "good" : "warn";
          tag = dist <= 1 ? "Crisp Solution" : "Early/Late Reveal";
        }
      } else if (beat.role === "proof") {
        if (idx <= 1 || hookIdx !== -1 && idx < hookIdx) {
          engagement = 32;
          status = "dip";
          tag = "Data Dump Dip!";
          hasDataDumpDip = true;
        } else if (idx === 4) {
          engagement = 94;
          status = "good";
          tag = "Verified Proof!";
        } else if (idx === 3 || idx === 5) {
          engagement = 78;
          status = "warn";
          tag = "Solid Proof";
        } else {
          engagement = 48;
          status = "dip";
          tag = "Data Dump Dip!";
          hasDataDumpDip = true;
        }
      } else if (beat.role === "ask") {
        if (idx === ordered.length - 1) {
          engagement = 97;
          status = "good";
          tag = "Clear Ask!";
        } else if (idx <= 2) {
          engagement = 30;
          status = "dip";
          tag = "Premature Ask!";
        } else {
          engagement = 62;
          status = "warn";
          tag = "Finish With Ask";
        }
      }
      points.push({
        beatId: beat.id,
        title: beat.title,
        timeSec: runningTime,
        engagement: Math.round(engagement),
        status,
        tag
      });
    });
    let score = 100;
    ordered.forEach((beat, idx) => {
      const dist = Math.abs(idx - beat.idealIndex);
      score -= dist * 7;
    });
    if (hasDataDumpDip) score -= 12;
    if (askIdx !== ordered.length - 1) score -= 10;
    if (hookIdx === 0 && problemIdx === 1 && tensionIdx === 2) score += 6;
    if (solutionIdx === 3 && proofIdx === 4 && askIdx === 5) score += 6;
    const storyArcScore = Math.max(20, Math.min(100, Math.round(score)));
    const askPlacementScore = askIdx === ordered.length - 1 ? 100 : askIdx === ordered.length - 2 ? 74 : 42;
    let headlineFeedback = "Keep tuning! Start with a relatable human story before metrics.";
    if (storyArcScore >= 92) {
      headlineFeedback = "Standing-ovation arc! Relatable hook, rising tension, verified proof, and a crisp closing ask.";
    } else if (storyArcScore >= 78) {
      headlineFeedback = "Strong flow! Fine-tune 1 or 2 beats to maximize audience excitement.";
    } else if (hasDataDumpDip) {
      headlineFeedback = "Data Dump Dip detected! Move Proof/Solution after the human Hook and Problem.";
    } else if (askIdx !== ordered.length - 1) {
      headlineFeedback = "Tip: Save your Pilot Program Ask for the final beat once the room is convinced!";
    }
    return {
      points,
      totalDurationSec: runningTime,
      storyArcScore,
      askPlacementScore,
      hasDataDumpDip,
      headlineFeedback
    };
  }
  function evaluateSlide(slide, keptChunkIds, selectedVisualId) {
    const activeChunks = slide.chunks.filter((c) => keptChunkIds.has(c.id));
    const wordCount = activeChunks.reduce((sum, c) => sum + countWords(c.text), 0);
    const coreChunks = slide.chunks.filter((c) => c.isCore);
    const clutterChunks = slide.chunks.filter((c) => !c.isCore);
    const coreKept = coreChunks.filter((c) => keptChunkIds.has(c.id)).length;
    const clutterRemoved = clutterChunks.filter((c) => !keptChunkIds.has(c.id)).length;
    const coreKeptPct = coreChunks.length > 0 ? Math.round(coreKept / coreChunks.length * 100) : 100;
    const clutterRemovedPct = clutterChunks.length > 0 ? Math.round(clutterRemoved / clutterChunks.length * 100) : 100;
    const missingCore = coreKept < coreChunks.length;
    const visual = slide.visuals.find((v) => v.id === selectedVisualId) ?? slide.visuals[0];
    const clutterPts = clutterRemovedPct / 100 * 42;
    const corePts = coreKeptPct / 100 * 20;
    const visualPts = Math.min(38, visual.clarityBonus);
    let raw = clutterPts + corePts + visualPts;
    if (missingCore) raw = Math.min(raw, 62);
    if (wordCount > slide.targetMaxWords + 25) raw -= 10;
    const clarityScore = Math.max(12, Math.min(100, Math.round(raw)));
    let feedback = "Tap clutter sentences to snip them out, then pick a clean visual.";
    if (missingCore) {
      feedback = "Oops! You trimmed a core insight\u2014tap it again to restore your key fact.";
    } else if (clarityScore >= 92) {
      feedback = "Crystal clear! Viewers in the back row can read this slide in 3 seconds.";
    } else if (selectedVisualId !== "callout" && clutterRemovedPct >= 75) {
      feedback = "Great text trim! Now switch the visual layout to a crisp single-insight callout.";
    } else if (clutterRemovedPct < 75) {
      feedback = `Still ${wordCount} words\u2014snip more filler jargon to get under ${slide.targetMaxWords} words.`;
    }
    return {
      wordCount,
      clutterRemovedPct,
      coreKeptPct,
      missingCore,
      clarityScore,
      feedback
    };
  }
  function computeRadarScores(params) {
    const { curveEval, slideEvals, qaResponses } = params;
    const storyArc = curveEval.storyArcScore;
    const visualClarity = slideEvals.length > 0 ? Math.round(slideEvals.reduce((s, e) => s + e.clarityScore, 0) / slideEvals.length) : 50;
    const coreAvg = slideEvals.length > 0 ? slideEvals.reduce((s, e) => s + e.coreKeptPct, 0) / slideEvals.length : 70;
    const qaCredAvg = qaResponses.length > 0 ? qaResponses.reduce((s, r) => s + r.credibilityPoints, 0) / qaResponses.length : 60;
    const metricCredibility = Math.round(coreAvg * 0.35 + qaCredAvg * 0.65);
    const poiseHonesty = qaResponses.length > 0 ? Math.round(qaResponses.reduce((s, r) => s + r.poisePoints, 0) / qaResponses.length) : 60;
    const qaAskAvg = qaResponses.length > 0 ? qaResponses.reduce((s, r) => s + r.askPoints, 0) / qaResponses.length : 60;
    const clearAsk = Math.round(curveEval.askPlacementScore * 0.45 + qaAskAvg * 0.55);
    const overall = Math.round(
      (storyArc + visualClarity + metricCredibility + poiseHonesty + clearAsk) / 5
    );
    let grade = "C";
    let gradeLabel = "Needs Rehearsal";
    if (overall >= 90) {
      grade = "S";
      gradeLabel = "Standing Ovation";
    } else if (overall >= 80) {
      grade = "A";
      gradeLabel = "Boardroom Ready";
    } else if (overall >= 65) {
      grade = "B";
      gradeLabel = "Rising Speaker";
    }
    const axes = [
      {
        label: "Story Arc",
        val: storyArc,
        tip: "Open with a relatable human story before sharing numbers, and build tension before revealing your solution."
      },
      {
        label: "Visual Clarity",
        val: visualClarity,
        tip: "Keep each slide under 25 words with one big takeaway visual so listeners watch you instead of reading paragraphs."
      },
      {
        label: "Metric Credibility",
        val: metricCredibility,
        tip: "Always keep your verified stat on screen and explain honestly where your numbers came from."
      },
      {
        label: "Poise & Honesty",
        val: poiseHonesty,
        tip: "When challenged in Q&A, pause calmly, validate the question, and admit limits instead of bluffing."
      },
      {
        label: "Clear Ask",
        val: clearAsk,
        tip: "Save your specific pilot ask for the final slide and tie the budget directly to measurable results."
      }
    ];
    axes.sort((a, b) => a.val - b.val);
    const weakest = axes[0];
    return {
      storyArc,
      visualClarity,
      metricCredibility,
      poiseHonesty,
      clearAsk,
      overall,
      grade,
      gradeLabel,
      lowestAxisLabel: weakest.label,
      coachingTip: overall >= 92 ? "Masterful executive presence! Try the second scenario to test your skills on a brand-new pitch." : `Focus next on ${weakest.label}: ${weakest.tip}`
    };
  }

  // src/stageRenderer.ts
  var StageBackdropRenderer = class {
    canvas;
    ctx;
    bgImg;
    bgReady = false;
    motes = [];
    time = 0;
    phase = "title";
    width = 1280;
    height = 720;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D context for stage canvas");
      this.ctx = ctx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgReady = true;
      };
      this.bgImg.src = "assets/backgrounds/auditorium_stage.png";
      for (let i = 0; i < 36; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 2.4,
          vx: (Math.random() - 0.5) * 0.012,
          vy: -8e-3 - Math.random() * 0.015,
          alpha: 0.2 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.resize();
    }
    setPhase(phase) {
      this.phase = phase;
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    }
    update(dt) {
      this.time += dt;
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#0b1120");
      grad.addColorStop(1, "#111c33");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      if (this.bgReady && this.bgImg.naturalWidth > 0) {
        const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let drawX = 0;
        let drawY = 0;
        if (viewAspect > imgAspect) {
          drawH = w / imgAspect;
          drawY = (h - drawH) * 0.42;
        } else {
          drawW = h * imgAspect;
          drawX = (w - drawW) * 0.5;
        }
        ctx.globalAlpha = this.phase === "phase3_qa" || this.phase === "title" ? 0.85 : 0.45;
        ctx.drawImage(this.bgImg, drawX, drawY, drawW, drawH);
        ctx.globalAlpha = 1;
      }
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.12, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, "rgba(11, 17, 32, 0.18)");
      vig.addColorStop(1, "rgba(7, 11, 22, 0.78)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      const sway = Math.sin(this.time * 0.55) * w * 0.04;
      const drawBeam = (originX, targetX, color) => {
        const beamGrad = ctx.createLinearGradient(originX, 0, targetX, h * 0.88);
        beamGrad.addColorStop(0, color);
        beamGrad.addColorStop(1, "rgba(245, 176, 65, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(originX - 24, 0);
        ctx.lineTo(originX + 24, 0);
        ctx.lineTo(targetX + w * 0.16, h * 0.92);
        ctx.lineTo(targetX - w * 0.16, h * 0.92);
        ctx.closePath();
        ctx.fill();
      };
      const beamAlpha = this.phase === "phase3_qa" || this.phase === "title" ? 0.15 : 0.08;
      drawBeam(w * 0.24, w * 0.44 + sway, `rgba(252, 211, 77, ${beamAlpha})`);
      drawBeam(w * 0.76, w * 0.56 - sway, `rgba(245, 176, 65, ${beamAlpha})`);
      for (const m of this.motes) {
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase);
        ctx.fillStyle = `rgba(253, 224, 71, ${(m.alpha * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };
  function drawEngagementCurve(canvas, evalResult, animTime) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width;
    const h = rect.height;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    const padL = 44;
    const padR = 26;
    const padT = 26;
    const padB = 30;
    const plotW = Math.max(40, w - padL - padR);
    const plotH = Math.max(40, h - padT - padB);
    ctx.font = "700 11px ChakraPetch, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const pct of [25, 50, 75, 100]) {
      const y = padT + plotH * (1 - pct / 100);
      ctx.strokeStyle = pct === 50 ? "rgba(251, 113, 133, 0.25)" : "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      ctx.setLineDash(pct === 50 ? [4, 4] : []);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = pct === 50 ? "rgba(251, 113, 133, 0.75)" : "rgba(148, 163, 184, 0.65)";
      ctx.fillText(`${pct}%`, padL - 7, y);
    }
    const dipY = padT + plotH * 0.72;
    ctx.fillStyle = "rgba(251, 113, 133, 0.06)";
    ctx.fillRect(padL, padT + plotH * 0.5, plotW, plotH * 0.5);
    ctx.font = "700 10px ChakraPetch, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(251, 113, 133, 0.55)";
    ctx.fillText("SLEEPY ZONE (<50%)", padL + 8, dipY + 12);
    const pts = evalResult.points;
    if (pts.length === 0) {
      ctx.restore();
      return;
    }
    const coords = pts.map((p, i) => {
      const t = pts.length === 1 ? 0.5 : i / (pts.length - 1);
      const x = padL + t * plotW;
      const y = padT + plotH * (1 - Math.max(8, Math.min(100, p.engagement)) / 100);
      return { x, y, point: p };
    });
    const traceCurve = () => {
      ctx.beginPath();
      ctx.moveTo(coords[0].x, coords[0].y);
      for (let i = 0; i < coords.length - 1; i++) {
        const curr = coords[i];
        const next = coords[i + 1];
        const midX = (curr.x + next.x) * 0.5;
        ctx.bezierCurveTo(midX, curr.y, midX, next.y, next.x, next.y);
      }
    };
    traceCurve();
    ctx.lineTo(coords[coords.length - 1].x, padT + plotH);
    ctx.lineTo(coords[0].x, padT + plotH);
    ctx.closePath();
    const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    if (evalResult.hasDataDumpDip) {
      areaGrad.addColorStop(0, "rgba(245, 176, 65, 0.28)");
      areaGrad.addColorStop(1, "rgba(251, 113, 133, 0.04)");
    } else {
      areaGrad.addColorStop(0, "rgba(52, 211, 153, 0.32)");
      areaGrad.addColorStop(1, "rgba(56, 189, 248, 0.03)");
    }
    ctx.fillStyle = areaGrad;
    ctx.fill();
    traceCurve();
    ctx.strokeStyle = evalResult.hasDataDumpDip ? "#f5b041" : "#34d399";
    ctx.lineWidth = 3;
    ctx.stroke();
    const pulse = 1 + 0.14 * Math.sin(animTime * 4);
    coords.forEach(({ x, y, point }, idx) => {
      const color = point.status === "good" ? "#34d399" : point.status === "warn" ? "#fcd34d" : "#fb7185";
      ctx.fillStyle = point.status === "good" ? "rgba(52, 211, 153, 0.24)" : point.status === "warn" ? "rgba(252, 211, 77, 0.24)" : "rgba(251, 113, 133, 0.28)";
      ctx.beginPath();
      ctx.arc(x, y, 9 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0b1120";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (w >= 460) {
        const labelY = y < padT + 26 ? y + 18 : y - 14;
        ctx.font = "700 10px ChakraPetch, sans-serif";
        ctx.textAlign = idx === 0 ? "left" : idx === coords.length - 1 ? "right" : "center";
        ctx.fillStyle = color;
        ctx.fillText(point.tag, x, labelY);
      }
      const mins = Math.floor(point.timeSec / 60);
      const secs = String(point.timeSec % 60).padStart(2, "0");
      ctx.font = "700 11px ChakraPetch, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(w >= 460 ? `#${idx + 1} (${mins}:${secs})` : `#${idx + 1}`, x, h - 10);
    });
    ctx.restore();
  }
  function drawRadarPlotter(canvas, scores, revealProgress) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width;
    const h = rect.height;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.52;
    const maxR = Math.min(w * 0.25, h * 0.31);
    const compact = w < 380;
    const axes = [
      { label: "Story Arc", val: scores.storyArc },
      { label: compact ? "Clarity" : "Visual Clarity", val: scores.visualClarity },
      { label: "Credibility", val: scores.metricCredibility },
      { label: compact ? "Poise" : "Poise & Honesty", val: scores.poiseHonesty },
      { label: "Clear Ask", val: scores.clearAsk }
    ];
    const count = axes.length;
    const angleFor = (i) => -Math.PI / 2 + i * Math.PI * 2 / count;
    for (let ring = 1; ring <= 5; ring++) {
      const r = maxR * ring / 5;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const a = angleFor(i);
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = ring === 5 ? "rgba(56, 189, 248, 0.45)" : "rgba(148, 163, 184, 0.2)";
      ctx.lineWidth = ring === 5 ? 1.5 : 1;
      ctx.stroke();
      if (ring % 2 === 0 || ring === 5) {
        ctx.font = "700 10px ChakraPetch, sans-serif";
        ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
        ctx.textAlign = "left";
        ctx.fillText(`${ring * 20}`, cx + 4, cy - r + 10);
      }
    }
    for (let i = 0; i < count; i++) {
      const a = angleFor(i);
      const ex = cx + Math.cos(a) * maxR;
      const ey = cy + Math.sin(a) * maxR;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 1;
      ctx.stroke();
      const lx = cx + Math.cos(a) * (maxR + 18);
      const ly = cy + Math.sin(a) * (maxR + 18);
      ctx.font = "700 11px ChakraPetch, sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = Math.abs(Math.cos(a)) < 0.2 ? "center" : Math.cos(a) > 0 ? "left" : "right";
      ctx.textBaseline = "middle";
      ctx.fillText(axes[i].label, lx, ly - 6);
      ctx.font = "700 11px ChakraPetch, sans-serif";
      ctx.fillStyle = "#fcd34d";
      ctx.fillText(`${axes[i].val}`, lx, ly + 8);
    }
    const ease = 1 - Math.pow(1 - Math.min(1, Math.max(0, revealProgress)), 3);
    const polyPts = axes.map((ax, i) => {
      const a = angleFor(i);
      const r = ax.val / 100 * maxR * ease;
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    });
    ctx.beginPath();
    polyPts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    const polyGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR);
    polyGrad.addColorStop(0, "rgba(56, 189, 248, 0.25)");
    polyGrad.addColorStop(1, "rgba(245, 176, 65, 0.45)");
    ctx.fillStyle = polyGrad;
    ctx.fill();
    ctx.strokeStyle = "#fcd34d";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    polyPts.forEach((p) => {
      ctx.fillStyle = "#fcd34d";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0b1120";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    ctx.restore();
  }

  // src/main.ts
  var STORAGE_KEY = "pitch_arc_studio_save_v1";
  var PitchArcStudioApp = class {
    appEl;
    backdrop;
    phase = "title";
    scenarioIndex = 0;
    tutorialStep = 0;
    // Phase 1 state
    beatOrder = [];
    selectedBeatIndex = null;
    // Phase 2 state
    slideIndex = 0;
    keptChunksBySlide = /* @__PURE__ */ new Map();
    visualBySlide = /* @__PURE__ */ new Map();
    // Phase 3 state
    qaIndex = 0;
    shuffledResponseOrder = /* @__PURE__ */ new Map();
    chosenResponses = [];
    activeQaFeedback = null;
    // Phase 4 state
    finalRadar = null;
    radarReveal = 0;
    // Concept guide modal state
    activeConceptModal = null;
    seenConcepts = /* @__PURE__ */ new Set();
    // Saved lifetime records
    saved = {
      bestScores: {},
      completedScenarios: [],
      tutorialSeen: false
    };
    // Loop state
    paused = false;
    animTime = 0;
    lastTs = 0;
    rafId = 0;
    curveCanvas = null;
    radarCanvas = null;
    constructor() {
      const appEl = document.getElementById("app");
      const stageCanvas = document.getElementById("stage-canvas");
      if (!appEl || !stageCanvas) {
        throw new Error("Missing #app or #stage-canvas in index.html");
      }
      this.appEl = appEl;
      this.backdrop = new StageBackdropRenderer(stageCanvas);
      this.resetScenarioRun(0);
      this.registerWindowGame();
      this.bindGlobalEvents();
      this.bootstrap();
    }
    get scenario() {
      return SCENARIOS[this.scenarioIndex] ?? SCENARIOS[0];
    }
    async bootstrap() {
      void initAudio();
      this.saved = await loadState(STORAGE_KEY, {
        bestScores: {},
        completedScenarios: [],
        tutorialSeen: false
      });
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      this.renderUI();
      this.lastTs = performance.now();
      this.loop(this.lastTs);
    }
    bindGlobalEvents() {
      window.addEventListener("resize", () => {
        this.backdrop.resize();
        this.redrawInlineCanvases();
      });
      window.addEventListener(
        "pointerdown",
        () => {
          unlockAndStartBgm();
        },
        { once: true }
      );
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.activeConceptModal) {
          this.activeConceptModal = null;
          this.renderUI();
        }
      });
    }
    resetScenarioRun(index) {
      this.scenarioIndex = index;
      const sc = this.scenario;
      this.beatOrder = [...sc.initialOrder];
      this.selectedBeatIndex = null;
      this.slideIndex = 0;
      this.keptChunksBySlide.clear();
      this.visualBySlide.clear();
      for (const slide of sc.slides) {
        this.keptChunksBySlide.set(slide.id, new Set(slide.chunks.map((c) => c.id)));
        this.visualBySlide.set(slide.id, "paragraph");
      }
      this.qaIndex = 0;
      this.chosenResponses = [];
      this.activeQaFeedback = null;
      this.shuffledResponseOrder.clear();
      for (let qi = 0; qi < sc.questions.length; qi++) {
        const q = sc.questions[qi];
        const rotated = [...q.responses];
        const shift = (qi + 1) % rotated.length;
        const ordered = [...rotated.slice(shift), ...rotated.slice(0, shift)];
        this.shuffledResponseOrder.set(q.id, ordered);
      }
      this.finalRadar = null;
      this.radarReveal = 0;
    }
    setPhase(next, showConceptIfNew = true) {
      this.phase = next;
      this.backdrop.setPhase(next);
      this.activeConceptModal = null;
      if (showConceptIfNew && CONCEPT_GUIDES[next] && !this.seenConcepts.has(next)) {
        this.seenConcepts.add(next);
        this.activeConceptModal = CONCEPT_GUIDES[next];
      }
      if (next === "phase4_results") {
        this.finalizeResults();
      }
      this.syncWindowState();
      this.renderUI();
    }
    finalizeResults() {
      const sc = this.scenario;
      const curveEval = evaluateEngagementCurve(sc.beats, this.beatOrder);
      const slideEvals = sc.slides.map(
        (s) => evaluateSlide(
          s,
          this.keptChunksBySlide.get(s.id) ?? /* @__PURE__ */ new Set(),
          this.visualBySlide.get(s.id) ?? "paragraph"
        )
      );
      this.finalRadar = computeRadarScores({
        curveEval,
        slideEvals,
        qaResponses: this.chosenResponses
      });
      this.radarReveal = 0.05;
      playSfx("radar");
      const prevBest = this.saved.bestScores[sc.id] ?? 0;
      if (this.finalRadar.overall > prevBest) {
        this.saved.bestScores[sc.id] = this.finalRadar.overall;
      }
      if (!this.saved.completedScenarios.includes(sc.id)) {
        this.saved.completedScenarios.push(sc.id);
      }
      void saveState(STORAGE_KEY, this.saved);
    }
    syncWindowState() {
      if (!window.game) return;
      const sc = this.scenario;
      const curveEval = evaluateEngagementCurve(sc.beats, this.beatOrder);
      const currentSlide = sc.slides[this.slideIndex] ?? sc.slides[0];
      const slideEval = evaluateSlide(
        currentSlide,
        this.keptChunksBySlide.get(currentSlide.id) ?? /* @__PURE__ */ new Set(),
        this.visualBySlide.get(currentSlide.id) ?? "paragraph"
      );
      const screen = this.phase === "title" ? "title" : this.phase === "phase4_results" ? "gameover" : "playing";
      window.game.state = {
        screen,
        phase: this.phase,
        scenarioId: sc.id,
        score: this.finalRadar ? this.finalRadar.overall : curveEval.storyArcScore,
        lives: 3,
        player: {
          storyArc: curveEval.storyArcScore,
          visualClarity: slideEval.clarityScore,
          qaIndex: this.qaIndex,
          slideIndex: this.slideIndex
        }
      };
    }
    registerWindowGame() {
      window.game = {
        state: {
          screen: "title",
          phase: "title",
          scenarioId: this.scenario.id,
          score: 0,
          lives: 3,
          player: {
            storyArc: 0,
            visualClarity: 0,
            qaIndex: 0,
            slideIndex: 0
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.backdrop.render();
          this.redrawInlineCanvases();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        jumpToPhase: (p) => {
          this.seenConcepts.add(p);
          this.setPhase(p, false);
        }
      };
      this.syncWindowState();
    }
    step(dt) {
      const clamped = Math.min(0.1, Math.max(0, dt));
      this.animTime += clamped;
      this.backdrop.update(clamped);
      if (this.phase === "phase4_results" && this.radarReveal < 1) {
        this.radarReveal = Math.min(1, this.radarReveal + clamped * 1.35);
      }
    }
    loop = (ts) => {
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      if (!this.paused) {
        this.step(dt);
        this.backdrop.render();
        this.redrawInlineCanvases();
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    redrawInlineCanvases() {
      if (this.phase === "phase1_beats" && this.curveCanvas) {
        const curveEval = evaluateEngagementCurve(this.scenario.beats, this.beatOrder);
        drawEngagementCurve(this.curveCanvas, curveEval, this.animTime);
      }
      if (this.phase === "phase4_results" && this.radarCanvas && this.finalRadar) {
        drawRadarPlotter(this.radarCanvas, this.finalRadar, this.radarReveal);
      }
    }
    renderUI() {
      this.curveCanvas = null;
      this.radarCanvas = null;
      let html = "";
      if (this.phase !== "title") {
        html += this.renderHudBar();
      }
      html += '<div class="workspace">';
      if (this.phase === "title") {
        html += this.renderTitleScreen();
      } else if (this.phase === "tutorial") {
        html += this.renderTutorialScreen();
      } else if (this.phase === "phase1_beats") {
        html += this.renderPhase1Beats();
      } else if (this.phase === "phase2_slides") {
        html += this.renderPhase2Slides();
      } else if (this.phase === "phase3_qa") {
        html += this.renderPhase3QA();
      } else if (this.phase === "phase4_results") {
        html += this.renderPhase4Results();
      }
      html += "</div>";
      if (this.activeConceptModal) {
        html += this.renderConceptModal(this.activeConceptModal);
      }
      this.appEl.innerHTML = html;
      this.curveCanvas = document.getElementById("curve-canvas");
      this.radarCanvas = document.getElementById("radar-canvas");
      this.attachEventListeners();
      this.syncWindowState();
      this.redrawInlineCanvases();
    }
    renderHudBar() {
      const phases = [
        { id: "phase1_beats", label: "1. Story Arc" },
        { id: "phase2_slides", label: "2. Trim Slides" },
        { id: "phase3_qa", label: "3. Stage Q&A" },
        { id: "phase4_results", label: "4. Radar" }
      ];
      const order = ["tutorial", "phase1_beats", "phase2_slides", "phase3_qa", "phase4_results"];
      const currIdx = order.indexOf(this.phase);
      const pills = phases.map((p) => {
        const idx = order.indexOf(p.id);
        const cls = idx === currIdx ? "active" : idx < currIdx ? "done" : "";
        return `<span class="phase-pill ${cls}">${p.label}</span>`;
      }).join("");
      const hasConcept = Boolean(CONCEPT_GUIDES[this.phase]);
      return `
      <header class="hud-bar interactive">
        <div class="hud-brand">
          <span class="hud-logo-dot"></span>
          <span class="hud-title">PITCH ARC STUDIO</span>
        </div>
        <div class="phase-pills">${pills}</div>
        <div class="hud-actions">
          ${hasConcept ? `<button class="icon-btn" data-action="open-concept" title="Concept Guide">? Guide</button>` : ""}
          <button class="icon-btn" data-action="toggle-mute" title="Toggle Audio">${isMuted() ? "Muted" : "Sound On"}</button>
          <button class="icon-btn" data-action="go-home" title="Main Menu">Menu</button>
        </div>
      </header>
    `;
    }
    renderTitleScreen() {
      const scenarioCards = SCENARIOS.map((sc, idx) => {
        const selected = idx === this.scenarioIndex ? "selected" : "";
        const best = this.saved.bestScores[sc.id];
        return `
        <button class="scenario-card ${selected}" data-action="pick-scenario" data-idx="${idx}">
          <div class="scenario-card-title">${sc.name}</div>
          <div class="scenario-card-desc">${sc.hookMetric} \u2022 ${sc.askSummary}</div>
          ${best ? `<div class="scenario-best">Best Radar: ${best}/100</div>` : ""}
        </button>
      `;
      }).join("");
      return `
      <section class="title-screen interactive">
        <div>
          <div class="title-badge">3-Minute Storytelling & Executive Presence</div>
          <h1 class="title-heading">PITCH ARC STUDIO</h1>
          <p class="title-subtitle">
            Data dumps put rooms to sleep. Shape a relatable story arc, trim cluttered 80-word slides, and handle tough auditorium Q&amp;A with calm honesty.
          </p>

          <div class="scenario-picker">
            <div class="scenario-label">Choose Your Pitch Scenario</div>
            <div class="scenario-grid">${scenarioCards}</div>
          </div>

          <div class="title-cta-row">
            <button class="btn btn-primary" data-action="start-tutorial">Start Pitch Studio</button>
            <button class="btn btn-secondary" data-action="skip-to-phase1">Skip Tutorial</button>
            <button class="icon-btn" data-action="toggle-mute">${isMuted() ? "Muted" : "Sound On"}</button>
          </div>
        </div>

        <div class="title-hero-frame">
          <img class="title-hero-img" src="assets/sprites/founder_presenter.png" alt="Founder Presenter" />
          <div class="title-stat-strip">
            <span class="mini-chip"><strong>3:00</strong> Pitch Clock</span>
            <span class="mini-chip"><strong>5-Axis</strong> Radar Score</span>
          </div>
        </div>
      </section>
    `;
    }
    renderTutorialScreen() {
      const step = TUTORIAL_STEPS[this.tutorialStep] ?? TUTORIAL_STEPS[0];
      const dots = TUTORIAL_STEPS.map(
        (_, i) => `<span class="step-dot ${i === this.tutorialStep ? "active" : ""}"></span>`
      ).join("");
      const isLast = this.tutorialStep === TUTORIAL_STEPS.length - 1;
      return `
      <div class="modal-backdrop">
        <div class="modal-card interactive">
          <div class="modal-header">
            <div class="modal-avatar">
              <img src="assets/sprites/founder_presenter.png" alt="Coach" />
            </div>
            <div>
              <div class="modal-kicker">${step.kicker}</div>
              <h2 class="modal-title">${step.title}</h2>
            </div>
          </div>
          <div class="modal-body">${step.body}</div>
          <div class="vocab-box">
            <strong>${step.vocabTerm}:</strong> ${step.vocabDefinition}
          </div>
          <div class="modal-footer">
            <div class="step-dots">${dots}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-ghost" data-action="skip-to-phase1">Skip</button>
              ${this.tutorialStep > 0 ? `<button class="btn btn-secondary" data-action="tut-prev">Back</button>` : ""}
              <button class="btn btn-primary" data-action="${isLast ? "skip-to-phase1" : "tut-next"}">
                ${isLast ? `Start ${this.scenario.name} \u2192` : "Next \u2192"}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    }
    renderPhase1Beats() {
      const sc = this.scenario;
      const evalRes = evaluateEngagementCurve(sc.beats, this.beatOrder);
      const beatMap = new Map(sc.beats.map((b) => [b.id, b]));
      const mins = Math.floor(evalRes.totalDurationSec / 60);
      const secs = String(evalRes.totalDurationSec % 60).padStart(2, "0");
      const arcClass = evalRes.storyArcScore >= 85 ? "good" : evalRes.storyArcScore >= 60 ? "warn" : "bad";
      const cards = this.beatOrder.map((id, idx) => {
        const beat = beatMap.get(id);
        const pt = evalRes.points[idx];
        if (!beat || !pt) return "";
        const selected = this.selectedBeatIndex === idx ? "selected" : "";
        const statusCls = `status-${pt.status}`;
        return `
          <div class="beat-card ${statusCls} ${selected}" data-action="select-beat" data-idx="${idx}" draggable="true" data-drag-idx="${idx}">
            <div>
              <div class="beat-top">
                <span class="beat-slot-num">Beat #${idx + 1}</span>
                <span class="beat-time">0:${String(beat.durationSec).padStart(2, "0")}</span>
              </div>
              <div class="beat-name">${beat.title}</div>
              <div class="beat-desc">${beat.summary}</div>
            </div>
            <div class="beat-footer">
              <span class="beat-tag ${pt.status}">${pt.tag}</span>
              <div class="nudge-btns">
                <button class="nudge-btn" data-action="move-beat" data-idx="${idx}" data-dir="-1" ${idx === 0 ? "disabled" : ""} title="Move Earlier">\u25C0</button>
                <button class="nudge-btn" data-action="move-beat" data-idx="${idx}" data-dir="1" ${idx === this.beatOrder.length - 1 ? "disabled" : ""} title="Move Later">\u25B6</button>
              </div>
            </div>
          </div>
        `;
      }).join("");
      return `
      <div class="studio-panel interactive">
        <div class="panel-card">
          <div class="section-header">
            <div>
              <h2 class="section-title">Engagement Curve \u2014 ${sc.name}</h2>
              <p class="section-sub">${evalRes.headlineFeedback}</p>
            </div>
            <div class="metrics-row" style="margin-top:0;">
              <span class="metric-pill ${arcClass}">Story Arc: ${evalRes.storyArcScore}/100</span>
              <span class="metric-pill">Pitch Clock: ${mins}:${secs} / 3:00</span>
            </div>
          </div>
          <div class="curve-box">
            <canvas id="curve-canvas"></canvas>
          </div>
        </div>

        <div class="panel-card">
          <div class="section-header">
            <div>
              <h3 class="section-title" style="font-size:17px;">Slide Sorter (Tap 2 Cards to Swap, or Use \u25C0 \u25B6)</h3>
            </div>
            <button class="btn btn-primary" data-action="finish-phase1">
              Lock Arc \u2192 Trim Slides
            </button>
          </div>
          <div class="beat-grid">${cards}</div>
        </div>
      </div>
    `;
    }
    renderPhase2Slides() {
      const sc = this.scenario;
      const slide = sc.slides[this.slideIndex] ?? sc.slides[0];
      const keptSet = this.keptChunksBySlide.get(slide.id) ?? /* @__PURE__ */ new Set();
      const visualId = this.visualBySlide.get(slide.id) ?? "paragraph";
      const evalRes = evaluateSlide(slide, keptSet, visualId);
      const selectedVisual = slide.visuals.find((v) => v.id === visualId) ?? slide.visuals[0];
      const scoreColor = evalRes.clarityScore >= 85 ? "#34d399" : evalRes.clarityScore >= 60 ? "#fcd34d" : "#fb7185";
      const wordClass = evalRes.wordCount <= slide.targetMaxWords && !evalRes.missingCore ? "good" : evalRes.wordCount <= slide.targetMaxWords + 15 ? "warn" : "bad";
      const chunkHtml = slide.chunks.map((chunk) => {
        const isKept = keptSet.has(chunk.id);
        const coreWarning = !isKept && chunk.isCore ? "core-warning" : "";
        const badge = isKept ? "Snip \u2702" : chunk.isCore ? "Core Cut! Restore" : "Trimmed \u2713";
        return `
          <button class="chunk-btn ${isKept ? "" : "trimmed"} ${coreWarning}" data-action="toggle-chunk" data-chunk-id="${chunk.id}">
            <span>${chunk.text}</span>
            <span class="chunk-badge">${badge}</span>
          </button>
        `;
      }).join("");
      const visualHtml = slide.visuals.map((v) => {
        const sel = v.id === visualId ? "selected" : "";
        return `
          <button class="visual-opt ${sel}" data-action="pick-visual" data-visual-id="${v.id}">
            <span class="visual-opt-title">${v.label}</span>
            <span class="visual-opt-sub">${v.subtitle}</span>
          </button>
        `;
      }).join("");
      const activeTextPreview = slide.chunks.filter((c) => keptSet.has(c.id)).map((c) => c.text).join(" ");
      const isLastSlide = this.slideIndex === sc.slides.length - 1;
      return `
      <div class="studio-panel interactive">
        <div class="panel-card">
          <div class="section-header">
            <div>
              <h2 class="section-title">Slide-Trimming Studio (${slide.slideNumber} of ${sc.slides.length})</h2>
              <p class="section-sub">${evalRes.feedback}</p>
            </div>
            <div class="metrics-row" style="margin-top:0;">
              <span class="metric-pill ${wordClass}">Words: ${evalRes.wordCount} (Target \u2264 ${slide.targetMaxWords})</span>
              <span class="metric-pill ${evalRes.clarityScore >= 85 ? "good" : "warn"}">Clarity: ${evalRes.clarityScore}%</span>
            </div>
          </div>

          <div class="trim-layout">
            <div>
              <div class="scenario-label" style="margin-bottom:6px;">1. Tap Clutter Sentences to Snip Them Out</div>
              <div class="chunk-list">${chunkHtml}</div>

              <div class="scenario-label" style="margin-top:12px;">2. Pick a Back-Row Visual Layout</div>
              <div class="visual-picker">${visualHtml}</div>
            </div>

            <div>
              <div class="scenario-label" style="margin-bottom:6px;">Live Auditorium Screen Preview</div>
              <div class="slide-preview-screen">
                <div class="slide-preview-kicker">${slide.kicker}</div>
                <h3 class="slide-preview-headline">${slide.headline}</h3>
                ${visualId === "callout" ? `<div class="slide-hero-stat">${selectedVisual.previewStat}</div>` : `<div class="mini-chip" style="align-self:flex-start;">Layout: <strong>${selectedVisual.previewStat}</strong></div>`}
                <div class="slide-preview-body">
                  ${activeTextPreview || "<em>Slide is empty\u2014tap a core insight on the left to restore it!</em>"}
                </div>
              </div>

              <div style="margin-top:12px;">
                <div style="display:flex; justify-content:space-between; font-family:var(--font-display); font-size:13px; margin-bottom:5px;">
                  <span>Visual Clarity Meter</span>
                  <span style="color:${scoreColor};">${evalRes.clarityScore}/100</span>
                </div>
                <div class="meter-track">
                  <div class="meter-fill" style="width:${evalRes.clarityScore}%; background:${scoreColor};"></div>
                </div>
              </div>

              <div class="action-footer" style="margin-top:14px;">
                ${this.slideIndex > 0 ? `<button class="btn btn-secondary" data-action="prev-slide">\u2190 Prev Slide</button>` : `<span></span>`}
                <button class="btn btn-primary" data-action="${isLastSlide ? "finish-phase2" : "next-slide"}">
                  ${isLastSlide ? "Step Onto Stage \u2192" : "Next Slide \u2192"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    }
    renderPhase3QA() {
      const sc = this.scenario;
      const q = sc.questions[this.qaIndex] ?? sc.questions[0];
      const options = this.shuffledResponseOrder.get(q.id) ?? q.responses;
      const isLastQ = this.qaIndex === sc.questions.length - 1;
      const choicesHtml = options.map((opt) => {
        let cls = "";
        if (this.activeQaFeedback) {
          if (opt.id === this.activeQaFeedback.id) {
            cls = opt.style === "grounded" ? "chosen-good" : "chosen-bad";
          }
        }
        return `
          <button class="qa-choice ${cls}" data-action="choose-qa" data-resp-id="${opt.id}" ${this.activeQaFeedback ? "disabled" : ""}>
            "${opt.text}"
          </button>
        `;
      }).join("");
      return `
      <div class="studio-panel interactive">
        <div class="panel-card">
          <div class="section-header">
            <div>
              <h2 class="section-title">Auditorium Stage \u2014 Tough Q&amp;A (${this.qaIndex + 1} of ${sc.questions.length})</h2>
              <p class="section-sub">Your 3:00 pitch is complete! Stay calm, honest, and grounded as panelists challenge your plan.</p>
            </div>
            <span class="metric-pill warn">Topic: ${q.topicTag}</span>
          </div>

          <div class="qa-layout">
            <div class="stage-cast-card">
              <div class="panelist-frame">
                <img src="assets/sprites/panelist_${q.panelistIndex}.png" alt="${q.panelistName}" />
              </div>
              <div>
                <div class="panelist-name">${q.panelistName}</div>
                <div class="panelist-role">${q.panelistRole}</div>
              </div>
              <div class="question-bubble">"${q.question}"</div>
            </div>

            <div>
              <div class="scenario-label" style="margin-bottom:8px;">Choose Your Stage Response</div>
              <div class="qa-options">${choicesHtml}</div>

              ${this.activeQaFeedback ? `
                <div class="qa-feedback">
                  <div style="font-family:var(--font-display); color:${this.activeQaFeedback.style === "grounded" ? "var(--accent-emerald)" : "var(--accent-gold)"}; margin-bottom:4px;">
                    ${this.activeQaFeedback.audienceReaction}
                  </div>
                  <div style="color:var(--text-muted);">${this.activeQaFeedback.coachNote}</div>
                  <div style="margin-top:10px; display:flex; justify-content:flex-end;">
                    <button class="btn btn-primary" data-action="next-qa">
                      ${isLastQ ? "View Radar Score \u2192" : "Next Question \u2192"}
                    </button>
                  </div>
                </div>
              ` : ""}
            </div>
          </div>
        </div>
      </div>
    `;
    }
    renderPhase4Results() {
      const sc = this.scenario;
      const r = this.finalRadar;
      if (!r) return "";
      const otherIdx = (this.scenarioIndex + 1) % SCENARIOS.length;
      const otherScenario = SCENARIOS[otherIdx];
      const axisRows = [
        { label: "Story Arc", val: r.storyArc },
        { label: "Visual Clarity", val: r.visualClarity },
        { label: "Metric Credibility", val: r.metricCredibility },
        { label: "Poise & Honesty", val: r.poiseHonesty },
        { label: "Clear Ask", val: r.clearAsk }
      ].map(
        (ax) => `
      <div class="axis-row">
        <span style="min-width:132px; font-family:var(--font-display);">${ax.label}</span>
        <div class="axis-bar-bg"><div class="axis-bar-fg" style="width:${ax.val}%;"></div></div>
        <span style="min-width:34px; text-align:right; font-family:var(--font-display); color:var(--accent-gold);">${ax.val}</span>
      </div>
    `
      ).join("");
      return `
      <div class="studio-panel interactive">
        <div class="panel-card">
          <div class="section-header">
            <div>
              <h2 class="section-title">Executive Presence Radar \u2014 ${sc.name}</h2>
              <p class="section-sub">Your 5-axis pitch performance plotted on the Coordinate Radar.</p>
            </div>
            <span class="metric-pill good">Overall Score: ${r.overall}/100</span>
          </div>

          <div class="results-layout">
            <div class="radar-wrap">
              <canvas id="radar-canvas"></canvas>
            </div>

            <div>
              <div class="grade-banner">
                <div class="grade-letter">${r.grade}</div>
                <div>
                  <div style="font-family:var(--font-display); font-size:20px; color:var(--text-main);">${r.gradeLabel}</div>
                  <div style="font-size:13px; color:var(--text-muted);">Best on ${sc.name}: ${this.saved.bestScores[sc.id] ?? r.overall}/100</div>
                </div>
              </div>

              <div class="axis-list">${axisRows}</div>

              <div class="coach-tip-box">
                <strong style="font-family:var(--font-display); color:var(--accent-teal);">Coach Next Step:</strong>
                ${r.coachingTip}
              </div>

              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                <button class="btn btn-secondary" data-action="replay-same">Replay ${sc.name}</button>
                <button class="btn btn-primary" data-action="play-other" data-idx="${otherIdx}">
                  Try ${otherScenario.name} \u2192
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    }
    renderConceptModal(guide) {
      return `
      <div class="modal-backdrop" data-action="close-concept-backdrop">
        <div class="modal-card interactive">
          <div class="modal-header">
            <div class="modal-avatar">
              <img src="assets/sprites/founder_presenter.png" alt="Pitch Coach" />
            </div>
            <div>
              <div class="modal-kicker">${guide.kicker}</div>
              <h2 class="modal-title">${guide.title}</h2>
            </div>
          </div>
          <div class="modal-body">${guide.body}</div>
          <div class="vocab-box">
            <strong>${guide.vocabTerm}:</strong> ${guide.vocabDefinition}
          </div>
          <div class="modal-footer" style="justify-content:flex-end;">
            <button class="btn btn-primary" data-action="close-concept">Got It!</button>
          </div>
        </div>
      </div>
    `;
    }
    attachEventListeners() {
      let draggedIdx = null;
      this.appEl.querySelectorAll("[data-drag-idx]").forEach((el) => {
        el.addEventListener("dragstart", () => {
          draggedIdx = Number(el.dataset.dragIdx);
        });
        el.addEventListener("dragover", (e) => {
          e.preventDefault();
        });
        el.addEventListener("drop", (e) => {
          e.preventDefault();
          const targetIdx = Number(el.dataset.dragIdx);
          if (draggedIdx !== null && draggedIdx !== targetIdx) {
            this.swapBeats(draggedIdx, targetIdx);
          }
          draggedIdx = null;
        });
      });
      this.appEl.onclick = (e) => {
        const target = e.target?.closest("[data-action]");
        if (!target) return;
        unlockAndStartBgm();
        const action = target.dataset.action;
        if (!action) return;
        if (action === "toggle-mute") {
          toggleMute();
          this.renderUI();
          return;
        }
        if (action === "go-home") {
          playSfx("click");
          this.setPhase("title", false);
          return;
        }
        if (action === "open-concept") {
          playSfx("click");
          const guide = CONCEPT_GUIDES[this.phase];
          if (guide) {
            this.activeConceptModal = guide;
            this.renderUI();
          }
          return;
        }
        if (action === "close-concept") {
          playSfx("click");
          this.activeConceptModal = null;
          this.renderUI();
          return;
        }
        if (action === "close-concept-backdrop" && e.target === target) {
          playSfx("click");
          this.activeConceptModal = null;
          this.renderUI();
          return;
        }
        if (action === "pick-scenario") {
          playSfx("click");
          const idx = Number(target.dataset.idx ?? 0);
          this.resetScenarioRun(idx);
          this.renderUI();
          return;
        }
        if (action === "start-tutorial") {
          playSfx("chime");
          this.resetScenarioRun(this.scenarioIndex);
          this.tutorialStep = 0;
          this.setPhase("tutorial", false);
          return;
        }
        if (action === "tut-prev") {
          playSfx("click");
          this.tutorialStep = Math.max(0, this.tutorialStep - 1);
          this.renderUI();
          return;
        }
        if (action === "tut-next") {
          playSfx("click");
          this.tutorialStep = Math.min(TUTORIAL_STEPS.length - 1, this.tutorialStep + 1);
          this.renderUI();
          return;
        }
        if (action === "skip-to-phase1") {
          playSfx("chime");
          this.saved.tutorialSeen = true;
          void saveState(STORAGE_KEY, this.saved);
          if (this.phase === "title") {
            this.resetScenarioRun(this.scenarioIndex);
          }
          this.setPhase("phase1_beats", true);
          return;
        }
        if (action === "move-beat") {
          e.stopPropagation();
          const idx = Number(target.dataset.idx ?? 0);
          const dir = Number(target.dataset.dir ?? 0);
          const nextIdx = idx + dir;
          if (nextIdx >= 0 && nextIdx < this.beatOrder.length) {
            this.swapBeats(idx, nextIdx);
          }
          return;
        }
        if (action === "select-beat") {
          const idx = Number(target.dataset.idx ?? 0);
          if (this.selectedBeatIndex === null) {
            this.selectedBeatIndex = idx;
            playSfx("click");
            this.renderUI();
          } else if (this.selectedBeatIndex === idx) {
            this.selectedBeatIndex = null;
            playSfx("click");
            this.renderUI();
          } else {
            this.swapBeats(this.selectedBeatIndex, idx);
          }
          return;
        }
        if (action === "finish-phase1") {
          playSfx("chime");
          this.slideIndex = 0;
          this.setPhase("phase2_slides", true);
          return;
        }
        if (action === "toggle-chunk") {
          const chunkId = target.dataset.chunkId;
          if (!chunkId) return;
          const slide = this.scenario.slides[this.slideIndex];
          const kept = this.keptChunksBySlide.get(slide.id);
          if (!kept) return;
          const chunk = slide.chunks.find((c) => c.id === chunkId);
          if (kept.has(chunkId)) {
            kept.delete(chunkId);
            playSfx(chunk?.isCore ? "dip" : "snip");
          } else {
            kept.add(chunkId);
            playSfx("snap");
          }
          this.renderUI();
          return;
        }
        if (action === "pick-visual") {
          const vid = target.dataset.visualId;
          if (!vid) return;
          const slide = this.scenario.slides[this.slideIndex];
          this.visualBySlide.set(slide.id, vid);
          playSfx(vid === "callout" ? "chime" : "click");
          this.renderUI();
          return;
        }
        if (action === "prev-slide") {
          playSfx("click");
          this.slideIndex = Math.max(0, this.slideIndex - 1);
          this.renderUI();
          return;
        }
        if (action === "next-slide") {
          playSfx("snap");
          this.slideIndex = Math.min(this.scenario.slides.length - 1, this.slideIndex + 1);
          this.renderUI();
          return;
        }
        if (action === "finish-phase2") {
          playSfx("chime");
          this.qaIndex = 0;
          this.chosenResponses = [];
          this.activeQaFeedback = null;
          this.setPhase("phase3_qa", true);
          return;
        }
        if (action === "choose-qa") {
          if (this.activeQaFeedback) return;
          const respId = target.dataset.respId;
          const q = this.scenario.questions[this.qaIndex];
          const resp = q.responses.find((r) => r.id === respId);
          if (!resp) return;
          this.activeQaFeedback = resp;
          this.chosenResponses.push(resp);
          playSfx(resp.style === "grounded" ? "applause" : "dip");
          this.renderUI();
          return;
        }
        if (action === "next-qa") {
          playSfx("click");
          this.activeQaFeedback = null;
          if (this.qaIndex < this.scenario.questions.length - 1) {
            this.qaIndex++;
            this.renderUI();
          } else {
            this.setPhase("phase4_results", true);
          }
          return;
        }
        if (action === "replay-same") {
          playSfx("chime");
          this.resetScenarioRun(this.scenarioIndex);
          this.setPhase("phase1_beats", false);
          return;
        }
        if (action === "play-other") {
          playSfx("chime");
          const idx = Number(target.dataset.idx ?? 0);
          this.resetScenarioRun(idx);
          this.setPhase("phase1_beats", false);
          return;
        }
      };
    }
    swapBeats(a, b) {
      const tmp = this.beatOrder[a];
      this.beatOrder[a] = this.beatOrder[b];
      this.beatOrder[b] = tmp;
      this.selectedBeatIndex = null;
      const evalRes = evaluateEngagementCurve(this.scenario.beats, this.beatOrder);
      playSfx(evalRes.hasDataDumpDip ? "dip" : evalRes.storyArcScore >= 90 ? "chime" : "snap");
      this.renderUI();
    }
  };
  new PitchArcStudioApp();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmFyaW9zLnRzIiwgIi4uL3NyYy9zY29yaW5nLnRzIiwgIi4uL3NyYy9zdGFnZVJlbmRlcmVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gIGJnbVZvbHVtZTogMC4yOCxcbiAgc2Z4Vm9sdW1lOiAwLjY1LFxuICBtdXRlU3RvcmFnZUtleTogJ3BpdGNoX2FyY19zdHVkaW9fbXV0ZWQnLFxuICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxufSk7XG5cbmxldCBsb2FkZWQgPSBmYWxzZTtcbmxldCBiZ21TdGFydGVkID0gZmFsc2U7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBpbml0QXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChsb2FkZWQpIHJldHVybjtcbiAgbG9hZGVkID0gdHJ1ZTtcbiAgYXdhaXQgYXVkaW8ubG9hZCh7XG4gICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3N0dWRpb19iZ20ubXAzJyxcbiAgICBzbmFwOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbmFwLndhdicsXG4gICAgc25pcDogJ2Fzc2V0cy9hdWRpby9zZnhfc25pcC53YXYnLFxuICAgIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGltZS53YXYnLFxuICAgIGRpcDogJ2Fzc2V0cy9hdWRpby9zZnhfZGlwLndhdicsXG4gICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgYXBwbGF1c2U6ICdhc3NldHMvYXVkaW8vc2Z4X2FwcGxhdXNlLndhdicsXG4gICAgcmFkYXI6ICdhc3NldHMvYXVkaW8vc2Z4X3JhZGFyLndhdicsXG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBpZiAoIWJnbVN0YXJ0ZWQpIHtcbiAgICBiZ21TdGFydGVkID0gdHJ1ZTtcbiAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBsYXlTZngoXG4gIGtleTogJ3NuYXAnIHwgJ3NuaXAnIHwgJ2NoaW1lJyB8ICdkaXAnIHwgJ2NsaWNrJyB8ICdhcHBsYXVzZScgfCAncmFkYXInLFxuICBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXIgfVxuKTogdm9pZCB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBhdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgcmV0dXJuIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gIHJldHVybiBhdWRpby5pc011dGVkKCk7XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0R3VpZGUsIFNjZW5hcmlvIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHV0b3JpYWxTdGVwIHtcbiAga2lja2VyOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGJvZHk6IHN0cmluZztcbiAgdm9jYWJUZXJtOiBzdHJpbmc7XG4gIHZvY2FiRGVmaW5pdGlvbjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAga2lja2VyOiAnV2VsY29tZSB0byBQaXRjaCBBcmMgU3R1ZGlvICgxIG9mIDMpJyxcbiAgICB0aXRsZTogJ1doeSBTdG9yaWVzIEJlYXQgRGF0YSBEdW1wcycsXG4gICAgYm9keTogJ0ltYWdpbmUgc3RlcHBpbmcgb250byBhIHN0YWdlIGZvciAzIG1pbnV0ZXMgdG8gYXNrIHlvdXIgdG93biBmb3Igc3VwcG9ydC4gSWYgeW91IHN0YXJ0IGJ5IHJlYWRpbmcgYSB3YWxsIG9mIHNwcmVhZHNoZWV0cywgcGVvcGxlIHR1bmUgb3V0IGZhc3QhIEluc3RlYWQsIGdyZWF0IHNwZWFrZXJzIG9wZW4gd2l0aCBhIHJlYWwgaHVtYW4gc3RvcnksIGJ1aWxkIHRlbnNpb24sIHByb3ZlIHRoZWlyIGlkZWEgd29ya3MsIGFuZCBmaW5pc2ggd2l0aCBvbmUgY2xlYXIgYXNrLicsXG4gICAgdm9jYWJUZXJtOiAnV2hhdCBpcyBhIFwiUGl0Y2hcIj8nLFxuICAgIHZvY2FiRGVmaW5pdGlvbjpcbiAgICAgICdBIHNob3J0LCBmb2N1c2VkIHRhbGsgKGhlcmUsIDMgbWludXRlcykgdGhhdCBleHBsYWlucyBhIHJlYWwgcHJvYmxlbSwgc2hvd3MgeW91ciBzb2x1dGlvbiwgYW5kIGFza3MgYW4gYXVkaWVuY2UgdG8gc3VwcG9ydCBhIG5leHQgc3RlcC4nLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnWW91ciAzLVN0ZXAgU3R1ZGlvIFdvcmtmbG93ICgyIG9mIDMpJyxcbiAgICB0aXRsZTogJ1BsYW4sIFRyaW0sIGFuZCBUYWtlIHRoZSBTdGFnZScsXG4gICAgYm9keTogJ1lvdSB3aWxsIGJ1aWxkIHlvdXIgcGl0Y2ggaW4gdGhyZWUgaGFuZHMtb24gc3RhdGlvbnM6ICgxKSBTZXF1ZW5jZSA2IHN0b3J5IGJlYXRzIG9uIHRoZSBFbmdhZ2VtZW50IEN1cnZlLCAoMikgVHJpbSBjbHV0dGVyZWQgODAtd29yZCBzbGlkZXMgaW50byBjcmlzcCBzaW5nbGUtaW5zaWdodCB2aXN1YWxzLCBhbmQgKDMpIEFuc3dlciAzIHRvdWdoIGF1ZGllbmNlIHF1ZXN0aW9ucyBvbiBzdGFnZSB3aXRoIGNhbG0gaG9uZXN0eS4nLFxuICAgIHZvY2FiVGVybTogJ1doYXQgaXMgYSBcIkRhdGEgRHVtcFwiPycsXG4gICAgdm9jYWJEZWZpbml0aW9uOlxuICAgICAgJ1Rocm93aW5nIHRvbyBtYW55IHJhdyBudW1iZXJzIGFuZCBwYXJhZ3JhcGhzIGF0IGxpc3RlbmVycyBiZWZvcmUgdGhleSBjYXJlIGFib3V0IHRoZSBodW1hbiBwcm9ibGVtXHUyMDE0Y2F1c2luZyBhdWRpZW5jZSBhdHRlbnRpb24gdG8gZHJvcC4nLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnWW91ciBGaW5hbCBTY29yZWJvYXJkICgzIG9mIDMpJyxcbiAgICB0aXRsZTogJ0J1aWxkIFJlYWwgRXhlY3V0aXZlIFByZXNlbmNlJyxcbiAgICBib2R5OiAnQWZ0ZXIgUSZBLCB0aGUgQ29vcmRpbmF0ZSBSYWRhciBQbG90dGVyIHNjb3JlcyB5b3VyIHBpdGNoIGFjcm9zcyA1IHJlYWwtd29ybGQgY29tbXVuaWNhdGlvbiBza2lsbHM6IFN0b3J5IEFyYywgVmlzdWFsIENsYXJpdHksIE1ldHJpYyBDcmVkaWJpbGl0eSwgUG9pc2UgJiBIb25lc3R5LCBhbmQgQ2xlYXIgQXNrLiBSZWFkeSB0byBjcmFmdCBhIHRhbGsgdGhlIHJvb20gd2lsbCByZW1lbWJlcj8nLFxuICAgIHZvY2FiVGVybTogJ1doYXQgaXMgXCJFeGVjdXRpdmUgUHJlc2VuY2VcIj8nLFxuICAgIHZvY2FiRGVmaW5pdGlvbjpcbiAgICAgICdDYWxtLCBjbGVhciwgaG9uZXN0IGNvbmZpZGVuY2VcdTIwMTRleHBsYWluaW5nIGlkZWFzIHNpbXBseSBhbmQgc3RheWluZyBzdGVhZHkgZXZlbiB3aGVuIHNvbWVvbmUgYXNrcyBhIHRvdWdoIHF1ZXN0aW9uLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9HVUlERVM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRHdWlkZT4gPSB7XG4gIHBoYXNlMV9iZWF0czoge1xuICAgIGlkOiAncGhhc2UxX2JlYXRzJyxcbiAgICBraWNrZXI6ICdQaGFzZSAxIFx1MjAyMiBTbGlkZSBTb3J0ZXInLFxuICAgIHRpdGxlOiAnVGhlIEVuZ2FnZW1lbnQgQ3VydmUnLFxuICAgIGJvZHk6ICdZb3VyIDYgcGl0Y2ggY2FyZHMgYXJlIGN1cnJlbnRseSBzY3JhbWJsZWQgaW50byBhIHNsZWVweSBcIkRhdGEgRHVtcFwiIG9yZGVyLiBUYXAgdHdvIGNhcmRzIHRvIHN3YXAgdGhlbSAob3IgdXNlIHRoZSBcdTI1QzAgXHUyNUI2IGJ1dHRvbnMpIHNvIHRoZSBFbmdhZ2VtZW50IEN1cnZlIGNsaW1icyBzbW9vdGhseSBmcm9tIGEgcmVsYXRhYmxlIGh1bWFuIGhvb2sgdG8gYSBjbGVhciBjbG9zaW5nIGFzay4nLFxuICAgIHZvY2FiVGVybTogJ1Byb2JsZW1cdTIwMTNUZW5zaW9uXHUyMDEzU29sdXRpb24gQXJjJyxcbiAgICB2b2NhYkRlZmluaXRpb246XG4gICAgICAnQSBjbGFzc2ljIHN0b3J5IHNoYXBlOiBpbnRyb2R1Y2UgYSByZWxhdGFibGUgcGVyc29uLCBzaG93IHRoZSByZWFsIHByb2JsZW0gYW5kIHdoeSBpdCBodXJ0cyAodGVuc2lvbiksIHJldmVhbCB5b3VyIHNvbHV0aW9uIGFuZCBwcm9vZiwgdGhlbiBtYWtlIHlvdXIgYXNrLicsXG4gIH0sXG4gIHBoYXNlMl9zbGlkZXM6IHtcbiAgICBpZDogJ3BoYXNlMl9zbGlkZXMnLFxuICAgIGtpY2tlcjogJ1BoYXNlIDIgXHUyMDIyIFZpc3VhbCBTbGlkZXMnLFxuICAgIHRpdGxlOiAnU2xpZGUtVHJpbW1pbmcgU3R1ZGlvJyxcbiAgICBib2R5OiAnQXVkaWVuY2VzIGNhbm5vdCBsaXN0ZW4gdG8geW91IGFuZCByZWFkIGFuIDgwLXdvcmQgcGFyYWdyYXBoIGF0IHRoZSBzYW1lIHRpbWUhIFRhcCBmaWxsZXIgc2VudGVuY2VzIHRvIHNuaXAgdGhlbSBvdXQgKGtlZXAgdGhlIGNvcmUgaW5zaWdodCEpLCB0aGVuIGNob29zZSBhIGNsZWFuIHNpbmdsZS1pbnNpZ2h0IHZpc3VhbCBzbyBldmVuIHRoZSBiYWNrIHJvdyBnZXRzIHRoZSBwb2ludCBpbiAzIHNlY29uZHMuJyxcbiAgICB2b2NhYlRlcm06ICdTaW5nbGUtSW5zaWdodCBTbGlkZScsXG4gICAgdm9jYWJEZWZpbml0aW9uOlxuICAgICAgJ0Egc2xpZGUgZGVzaWduZWQgYXJvdW5kIE9ORSBjbGVhciB0YWtlYXdheVx1MjAxNHVuZGVyIDI1IHdvcmRzXHUyMDE0cGFpcmVkIHdpdGggYSBib2xkIG51bWJlciBvciBzaW1wbGUgZ3JhcGhpYyBpbnN0ZWFkIG9mIGEgY3Jvd2RlZCB3YWxsIG9mIHRleHQuJyxcbiAgfSxcbiAgcGhhc2UzX3FhOiB7XG4gICAgaWQ6ICdwaGFzZTNfcWEnLFxuICAgIGtpY2tlcjogJ1BoYXNlIDMgXHUyMDIyIEF1ZGl0b3JpdW0gU3RhZ2UnLFxuICAgIHRpdGxlOiAnSGFuZGxpbmcgVG91Z2ggUSZBJyxcbiAgICBib2R5OiAnWW91ciAzLW1pbnV0ZSBwaXRjaCBsYW5kZWQhIE5vdyB0aHJlZSBjb21tdW5pdHkgcGFuZWxpc3RzIGhhdmUgdG91Z2gsIHJlYWxpc3RpYyBxdWVzdGlvbnMuIFBpY2sgdGhlIHJlc3BvbnNlIHRoYXQgc3RheXMgY2FsbSwgaG9uZXN0LCBhbmQgZ3JvdW5kZWRcdTIwMTRhdm9pZCBnZXR0aW5nIGRlZmVuc2l2ZSwgYmx1ZmZpbmcsIG9yIHJhbWJsaW5nIHRocm91Z2ggdGVjaG5pY2FsIGphcmdvbi4nLFxuICAgIHZvY2FiVGVybTogJ0dyb3VuZGVkICYgTm9uLURlZmVuc2l2ZSBRJkEnLFxuICAgIHZvY2FiRGVmaW5pdGlvbjpcbiAgICAgICdBY2tub3dsZWRnaW5nIGEgdG91Z2ggcXVlc3Rpb24gcmVzcGVjdGZ1bGx5LCBleHBsYWluaW5nIGhvdyB5b3UgZ290IHlvdXIgbnVtYmVycyBob25lc3RseSwgYW5kIGFkbWl0dGluZyBsaW1pdHMgd2hpbGUgc2hhcmluZyB5b3VyIG5leHQgdGVzdC4nLFxuICB9LFxuICBwaGFzZTRfcmVzdWx0czoge1xuICAgIGlkOiAncGhhc2U0X3Jlc3VsdHMnLFxuICAgIGtpY2tlcjogJ1BoYXNlIDQgXHUyMDIyIENvYWNoaW5nIERlYnJpZWYnLFxuICAgIHRpdGxlOiAnRXhlY3V0aXZlIFByZXNlbmNlIFJhZGFyIFBsb3R0ZXInLFxuICAgIGJvZHk6ICdZb3VyIENvb3JkaW5hdGUgUmFkYXIgUGxvdHRlciBtYXBzIGFsbCA1IHBpdGNoIHNraWxscyBvbnRvIG9uZSBzdGFyIGNoYXJ0LiBBIHdpZGVyLCBiYWxhbmNlZCBzaGFwZSBtZWFucyB5b3VyIHN0b3J5LCB2aXN1YWxzLCBhbmQgcG9pc2Ugd29ya2VkIHRvZ2V0aGVyLiBDaGVjayB5b3VyIGNvYWNoaW5nIHRpcCBiZWxvdywgdGhlbiByZXBsYXkgb3IgdHJ5IGEgbmV3IHNjZW5hcmlvIScsXG4gICAgdm9jYWJUZXJtOiAnUGlsb3QgUHJvZ3JhbSBBc2snLFxuICAgIHZvY2FiRGVmaW5pdGlvbjpcbiAgICAgICdBIHNtYWxsLCBsb3ctcmlzayB0cmlhbCBydW4gKGxpa2UgNiB3ZWVrcyB3aXRoIDIwMCByaWRlcnMpIHRoYXQgbGV0cyBhIGNpdHkgb3Igc2Nob29sIHRlc3QgeW91ciBpZGVhIGFuZCBtZWFzdXJlIHJlYWwgcmVzdWx0cyBiZWZvcmUgc3BlbmRpbmcgYmlnLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU0NFTkFSSU9TOiBTY2VuYXJpb1tdID0gW1xuICB7XG4gICAgaWQ6ICdjb21tdXRlY2FsbScsXG4gICAgbmFtZTogJ0NvbW11dGVDYWxtJyxcbiAgICBzaG9ydFRhZzogJ0ZlYXR1cmVkIFx1MjAyMiBDb21tdXRlciBSZWxpZWYnLFxuICAgIGhvb2tNZXRyaWM6ICc0MiBtaW4vZGF5IGxvc3QnLFxuICAgIGFza1N1bW1hcnk6ICc2LVdlZWsgUGlsb3QgKCQxNWsgLyAyMDAgcmlkZXJzKScsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnSGVscCBvdmVyd2hlbG1lZCBidXMgJiB0cmFpbiBjb21tdXRlcnMgcmVjb3ZlciA0MiBsb3N0IG1pbnV0ZXMgZXZlcnkgZGF5IHdpdGggYSA2LXdlZWsgbmVpZ2hib3Job29kIHBpbG90IHByb2dyYW0uJyxcbiAgICBiZWF0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NjX2hvb2snLFxuICAgICAgICByb2xlOiAnaG9vaycsXG4gICAgICAgIHRpdGxlOiAnUmVsYXRhYmxlIEhvb2snLFxuICAgICAgICBkdXJhdGlvblNlYzogMjUsXG4gICAgICAgIHN1bW1hcnk6ICdNZWV0IE1heWEsIHN0YW5kaW5nIGluIHRoZSByYWluIGFmdGVyIG1pc3NpbmcgaGVyIHNlY29uZCBidXMgdHJhbnNmZXIgYnkgOTAgc2Vjb25kcy4nLFxuICAgICAgICBpZGVhbEluZGV4OiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjY19wcm9ibGVtJyxcbiAgICAgICAgcm9sZTogJ3Byb2JsZW0nLFxuICAgICAgICB0aXRsZTogJ1RoZSA0Mi1NaW51dGUgUHJvYmxlbScsXG4gICAgICAgIGR1cmF0aW9uU2VjOiAzNSxcbiAgICAgICAgc3VtbWFyeTogJ0xvY2FsIHJpZGVycyBsb3NlIDQyIG1pbnV0ZXMgZXZlcnkgd2Vla2RheSB0byB1bnByZWRpY3RhYmxlIHRyYW5zZmVyc1x1MjAxNDE3MCsgaG91cnMgYSB5ZWFyLicsXG4gICAgICAgIGlkZWFsSW5kZXg6IDEsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NjX3RlbnNpb24nLFxuICAgICAgICByb2xlOiAndGVuc2lvbicsXG4gICAgICAgIHRpdGxlOiAnUmlzaW5nIFRlbnNpb24nLFxuICAgICAgICBkdXJhdGlvblNlYzogMzAsXG4gICAgICAgIHN1bW1hcnk6ICdUaG9zZSA0MiBtaW51dGVzIG1lYW4gbWlzc2VkIGZhbWlseSBkaW5uZXJzLCBzdHJlc3NlZCBzdHVkZW50cywgYW5kIGRvY2tlZCBzaGlmdCBwYXkuJyxcbiAgICAgICAgaWRlYWxJbmRleDogMixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2Nfc29sdXRpb24nLFxuICAgICAgICByb2xlOiAnc29sdXRpb24nLFxuICAgICAgICB0aXRsZTogJ0NyaXNwIFNvbHV0aW9uJyxcbiAgICAgICAgZHVyYXRpb25TZWM6IDM1LFxuICAgICAgICBzdW1tYXJ5OiAnQ29tbXV0ZUNhbG0gcGFpcnMgbGl2ZSBidXMgR1BTIHdpdGggc2ltcGxlIHRyYW5zZmVyIGFsZXJ0cyB2aWEgYXBwIG9yIGZyZWUgU01TIHRleHQuJyxcbiAgICAgICAgaWRlYWxJbmRleDogMyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2NfcHJvb2YnLFxuICAgICAgICByb2xlOiAncHJvb2YnLFxuICAgICAgICB0aXRsZTogJ1ZlcmlmaWVkIFByb29mJyxcbiAgICAgICAgZHVyYXRpb25TZWM6IDI1LFxuICAgICAgICBzdW1tYXJ5OiAnSW4gYSAyLXdlZWsgdGVzdCB3aXRoIDQwIG5laWdoYm9yaG9vZCByaWRlcnMsIG1pc3NlZCB0cmFuc2ZlcnMgZHJvcHBlZCBieSAzMSUuJyxcbiAgICAgICAgaWRlYWxJbmRleDogNCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2NfYXNrJyxcbiAgICAgICAgcm9sZTogJ2FzaycsXG4gICAgICAgIHRpdGxlOiAnUGlsb3QgUHJvZ3JhbSBBc2snLFxuICAgICAgICBkdXJhdGlvblNlYzogMzAsXG4gICAgICAgIHN1bW1hcnk6ICdBcHByb3ZlIGEgNi13ZWVrLCAyMDAtcmlkZXIgbmVpZ2hib3Job29kIHBpbG90IGJhY2tlZCBieSBhICQxNSwwMDAgY29tbXVuaXR5IGdyYW50LicsXG4gICAgICAgIGlkZWFsSW5kZXg6IDUsXG4gICAgICB9LFxuICAgIF0sXG4gICAgLy8gSW50ZW50aW9uYWxseSBzY3JhbWJsZWQgXCJEYXRhIER1bXBcIiBvcmRlciB0byB0ZWFjaCB0aGUgRW5nYWdlbWVudCBDdXJ2ZSFcbiAgICBpbml0aWFsT3JkZXI6IFsnY2NfcHJvb2YnLCAnY2NfYXNrJywgJ2NjX3NvbHV0aW9uJywgJ2NjX3Byb2JsZW0nLCAnY2NfdGVuc2lvbicsICdjY19ob29rJ10sXG4gICAgc2xpZGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2Nfc2xpZGVfMScsXG4gICAgICAgIHNsaWRlTnVtYmVyOiAxLFxuICAgICAgICBraWNrZXI6ICdTbGlkZSAxIG9mIDMgXHUyMDIyIFRoZSBQcm9ibGVtJyxcbiAgICAgICAgaGVhZGxpbmU6ICdUaGUgRGFpbHkgNDItTWludXRlIENvbW11dGUgRHJhaW4nLFxuICAgICAgICB0YXJnZXRNYXhXb3JkczogMjIsXG4gICAgICAgIGNodW5rczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYzFfYScsXG4gICAgICAgICAgICB0ZXh0OiAnTG9jYWwgY29tbXV0ZXJzIGxvc2UgNDIgbWludXRlcyBldmVyeSB3ZWVrZGF5IHdhaXRpbmcgb24gbWlzc2VkIGJ1cy10by10cmFpbiB0cmFuc2ZlcnMuJyxcbiAgICAgICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ0NvcmUgdmVyaWZpZWQgbWV0cmljIGluIHBsYWluIGxhbmd1YWdlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2MxX2InLFxuICAgICAgICAgICAgdGV4dDogJ0FjY29yZGluZyB0byBvdXIgY29tcHJlaGVuc2l2ZSBtdWx0aS1tb2RhbCB1cmJhbiBtb2JpbGl0eSBhc3Nlc3NtZW50IGZyYW1ld29yayBjb25kdWN0ZWQgYWNyb3NzIHJlZ2lvbmFsIGNvcnJpZG9ycywgc3lzdGVtaWMgbGF0ZW5jeSB2YXJpYW5jZXMgb2NjdXIuJyxcbiAgICAgICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgICAgICByZWFzb246ICdIZWF2eSBjb3Jwb3JhdGUgamFyZ29uIHRoYXQgcHV0cyBsaXN0ZW5lcnMgdG8gc2xlZXAuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYzFfYycsXG4gICAgICAgICAgICB0ZXh0OiAnVGhhdCBhZGRzIHVwIHRvIG92ZXIgMTcwIGxvc3QgaG91cnMgZXZlcnkgeWVhclx1MjAxNG5lYXJseSBhIGZ1bGwgbW9udGggb2YgZmFtaWx5IGV2ZW5pbmdzLicsXG4gICAgICAgICAgICBpc0NvcmU6IHRydWUsXG4gICAgICAgICAgICByZWFzb246ICdNYWtlcyB0aGUgNDItbWludXRlIHN0YXQgcmVsYXRhYmxlIHRvIHBhcmVudHMgYW5kIHN0dWRlbnRzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2MxX2QnLFxuICAgICAgICAgICAgdGV4dDogJ0Z1cnRoZXJtb3JlLCBoaXN0b3JpY2FsIG11bmljaXBhbCB0cmFuc2l0IHNjaGVkdWxlcyBmcm9tIDIwMTQgdGhyb3VnaCAyMDIzIGluZGljYXRlIHJlY3VycmluZyBzZWFzb25hbCBmbHVjdHVhdGlvbnMgYWNyb3NzIHR3ZWx2ZSBkaXN0aW5jdCByb3V0ZSB6b25lcy4nLFxuICAgICAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ0V4dHJhIGJhY2tncm91bmQgdHJpdmlhXHUyMDE0c2F2ZSBpdCBmb3IgUSZBIGlmIGFza2VkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2MxX2UnLFxuICAgICAgICAgICAgdGV4dDogJ0luIGFkZGl0aW9uLCByaWRlcnMgb2Z0ZW4gY2hlY2sgdGhyZWUgc2VwYXJhdGUgd2Vic2l0ZXMgYW5kIHN0aWxsIGNhbm5vdCB0ZWxsIHdoZXRoZXIgdG8gd2FsayBvciB3YWl0IGF0IHRoZSBzdG9wLicsXG4gICAgICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICAgICAgcmVhc29uOiAnQmV0dGVyIHNwb2tlbiBhbG91ZCBhcyBwYXJ0IG9mIHlvdXIgc3RvcnkgdGhhbiB3cml0dGVuIG9uIHRoZSBzbGlkZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHZpc3VhbHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BhcmFncmFwaCcsXG4gICAgICAgICAgICBsYWJlbDogJ0RlbnNlIFBhcmFncmFwaCcsXG4gICAgICAgICAgICBzdWJ0aXRsZTogJ1dhbGwgb2YgdGV4dCcsXG4gICAgICAgICAgICBjbGFyaXR5Qm9udXM6IDQsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJzgyIFdvcmRzJyxcbiAgICAgICAgICAgIHByZXZpZXdEZXRhaWw6ICdIYXJkIHRvIHJlYWQgZnJvbSB0aGUgYmFjayByb3dcdTIwMTRhdWRpZW5jZSBzdG9wcyBsaXN0ZW5pbmcgdG8gcmVhZC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0YWJsZScsXG4gICAgICAgICAgICBsYWJlbDogJzEyLVJvdyBEYXRhIFRhYmxlJyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnVGlueSBudW1iZXJzJyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogMTYsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJzEyIFJvdXRlcyBcdTAwRDcgNiBDb2xzJyxcbiAgICAgICAgICAgIHByZXZpZXdEZXRhaWw6ICdDcm93ZGVkIHNwcmVhZHNoZWV0XHUyMDE0dmlld2VycyBzcXVpbnQgaW5zdGVhZCBvZiBmZWVsaW5nIHRoZSBwcm9ibGVtLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NhbGxvdXQnLFxuICAgICAgICAgICAgbGFiZWw6ICdTaW5nbGUtSW5zaWdodCBTdGF0JyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnQmlnIDQyLW1pbiB2aXN1YWwnLFxuICAgICAgICAgICAgY2xhcml0eUJvbnVzOiAzOCxcbiAgICAgICAgICAgIHByZXZpZXdTdGF0OiAnNDIgTUlOIC8gREFZIExPU1QnLFxuICAgICAgICAgICAgcHJldmlld0RldGFpbDogJzE3MCsgaG91cnMveWVhciBsb3N0IHRvIG1pc3NlZCB0cmFuc2ZlcnMgXHUyMDIyIEluc3RhbnQgYmFjay1yb3cgY2xhcml0eS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NjX3NsaWRlXzInLFxuICAgICAgICBzbGlkZU51bWJlcjogMixcbiAgICAgICAga2lja2VyOiAnU2xpZGUgMiBvZiAzIFx1MjAyMiBWZXJpZmllZCBQcm9vZicsXG4gICAgICAgIGhlYWRsaW5lOiAnUmVhbCBSZXN1bHRzIEZyb20gT3VyIDItV2VlayBUZXN0JyxcbiAgICAgICAgdGFyZ2V0TWF4V29yZHM6IDIyLFxuICAgICAgICBjaHVua3M6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2MyX2EnLFxuICAgICAgICAgICAgdGV4dDogJ0luIG91ciAyLXdlZWsgdGVzdCB3aXRoIDQwIGxvY2FsIHJpZGVycywgQ29tbXV0ZUNhbG0gY3V0IG1pc3NlZCB0cmFuc2ZlcnMgYnkgMzElLicsXG4gICAgICAgICAgICBpc0NvcmU6IHRydWUsXG4gICAgICAgICAgICByZWFzb246ICdTcGVjaWZpYywgdmVyaWZpZWQgcHJvb2YgZnJvbSBhIHJlYWwgdGVzdCBncm91cC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjMl9iJyxcbiAgICAgICAgICAgIHRleHQ6ICdPdXIgYmFja2VuZCBjbG91ZCBtaWNyb3NlcnZpY2UgaW5nZXN0cyBHVEZTLVJUIHRlbGVtZXRyeSBmZWVkcyBldmVyeSA0LjIgc2Vjb25kcyB1c2luZyBhc3luY2hyb25vdXMgcHViLXN1YiB3b3JrZXIgcXVldWVzLicsXG4gICAgICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICAgICAgcmVhc29uOiAnT3Zlcmx5IHRlY2huaWNhbCBqYXJnb25cdTIwMTRkb2VzIG5vdCBoZWxwIGEgY29tbXVuaXR5IGJvYXJkIGRlY2lkZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjMl9jJyxcbiAgICAgICAgICAgIHRleHQ6ICdSaWRlcnMgcmVjZWl2ZWQgc2ltcGxlIGFsZXJ0cyBieSBhcHAgb3IgZnJlZSBTTVMgdGV4dCA1IG1pbnV0ZXMgYmVmb3JlIGVhY2ggdHJhbnNmZXIuJyxcbiAgICAgICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ1Nob3dzIGhvdyBzaW1wbGUgYW5kIGFjY2Vzc2libGUgdGhlIHNvbHV0aW9uIGlzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2MyX2QnLFxuICAgICAgICAgICAgdGV4dDogJ1dlIGFsc28gZGVzaWduZWQgc2V2ZW50ZWVuIGZ1dHVyZSByb2FkbWFwIGZlYXR1cmVzIGluY2x1ZGluZyBnYW1pZmllZCBjb21tdXRlciBiYWRnZXMsIHNvY2lhbCBsZWFkZXJib2FyZHMsIGFuZCBwb2RjYXN0IGludGVncmF0aW9ucy4nLFxuICAgICAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ0Rpc3RyYWN0aW5nIHdpc2hsaXN0IGNsdXR0ZXJcdTIwMTRzdGF5IGZvY3VzZWQgb24gd2hhdCB3b3JrcyB0b2RheS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjMl9lJyxcbiAgICAgICAgICAgIHRleHQ6ICdQYXJ0aWNpcGFudHMgZmlsbGVkIG91dCBhIGZvdXJ0ZWVuLXBhZ2UgZmVlZGJhY2sgcGFja2V0IGNvdmVyaW5nIGZvbnQgc2l6ZXMsIGJhdHRlcnkgdXNhZ2UsIGFuZCBjb2xvciBwcmVmZXJlbmNlcy4nLFxuICAgICAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ1VubmVjZXNzYXJ5IGRldGFpbCB0aGF0IGRpbHV0ZXMgeW91ciBtYWluIHByb29mLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgdmlzdWFsczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncGFyYWdyYXBoJyxcbiAgICAgICAgICAgIGxhYmVsOiAnRGVuc2UgUGFyYWdyYXBoJyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnV2FsbCBvZiB0ZXh0JyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogNCxcbiAgICAgICAgICAgIHByZXZpZXdTdGF0OiAnNzggV29yZHMnLFxuICAgICAgICAgICAgcHJldmlld0RldGFpbDogJ0J1cmllcyB0aGUgMzElIGltcHJvdmVtZW50IGluc2lkZSB0ZWNobmljYWwgZmlsbGVyLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3RhYmxlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnUmF3IFRlc3QgTG9nJyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnNDAgcmlkZXIgcm93cycsXG4gICAgICAgICAgICBjbGFyaXR5Qm9udXM6IDE2LFxuICAgICAgICAgICAgcHJldmlld1N0YXQ6ICc0MC1Sb3cgTG9nJyxcbiAgICAgICAgICAgIHByZXZpZXdEZXRhaWw6ICdUb28gZ3JhbnVsYXJcdTIwMTRsaXN0ZW5lcnMgY2Fubm90IHNwb3QgdGhlIGJpZyB0YWtlYXdheSBmYXN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NhbGxvdXQnLFxuICAgICAgICAgICAgbGFiZWw6ICdCZWZvcmUgLyBBZnRlciBCYXInLFxuICAgICAgICAgICAgc3VidGl0bGU6ICczMSUgZmV3ZXIgbWlzc2VzJyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogMzgsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJ1x1MjIxMjMxJSBNSVNTRUQgVFJBTlNGRVJTJyxcbiAgICAgICAgICAgIHByZXZpZXdEZXRhaWw6ICc0MCByaWRlcnMgXHUyMDIyIDItd2VlayB0cmlhbCBcdTIwMjIgV29ya3Mgb24gYXBwICsgZnJlZSBTTVMgdGV4dC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NjX3NsaWRlXzMnLFxuICAgICAgICBzbGlkZU51bWJlcjogMyxcbiAgICAgICAga2lja2VyOiAnU2xpZGUgMyBvZiAzIFx1MjAyMiBUaGUgQXNrJyxcbiAgICAgICAgaGVhZGxpbmU6ICdPdXIgNi1XZWVrIE5laWdoYm9yaG9vZCBQaWxvdCBBc2snLFxuICAgICAgICB0YXJnZXRNYXhXb3JkczogMjIsXG4gICAgICAgIGNodW5rczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYzNfYScsXG4gICAgICAgICAgICB0ZXh0OiAnV2UgYXJlIGFza2luZyBmb3IgYSAkMTUsMDAwIGdyYW50IHRvIHJ1biBhIDYtd2VlayBwaWxvdCBmb3IgMjAwIG5laWdoYm9yaG9vZCBjb21tdXRlcnMuJyxcbiAgICAgICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ0NyeXN0YWwtY2xlYXIgYXNrIHdpdGggZXhhY3Qgc2NvcGUsIHRpbWVsaW5lLCBhbmQgYnVkZ2V0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2MzX2InLFxuICAgICAgICAgICAgdGV4dDogJ1RoaXMgZnVuZGluZyB3aWxsIGhlbHAgdXMgZXZlbnR1YWxseSByZXZvbHV0aW9uaXplIHJlZ2lvbmFsIHRyYW5zcG9ydGF0aW9uIGVjb3N5c3RlbXMgYW5kIGRpc3J1cHQgbGVnYWN5IHRyYW5zaXQgcGFyYWRpZ21zIG5hdGlvbndpZGUuJyxcbiAgICAgICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgICAgICByZWFzb246ICdFbXB0eSBidXp6d29yZHNcdTIwMTRhdWRpZW5jZXMgdHJ1c3QgZ3JvdW5kZWQgZ29hbHMsIG5vdCBoeXBlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2MzX2MnLFxuICAgICAgICAgICAgdGV4dDogJ0dvYWw6IHNhdmUgZWFjaCByaWRlciAyMCsgbWludXRlcyBkYWlseSBhbmQgcmVwb3J0IG9wZW4sIHZlcmlmaWVkIHJlc3VsdHMgdG8gdGhlIGJvYXJkLicsXG4gICAgICAgICAgICBpc0NvcmU6IHRydWUsXG4gICAgICAgICAgICByZWFzb246ICdTaG93cyBhY2NvdW50YWJpbGl0eSBhbmQgYSBtZWFzdXJhYmxlIHN1Y2Nlc3MgdGFyZ2V0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2MzX2QnLFxuICAgICAgICAgICAgdGV4dDogJ0luY2x1ZGVkIGluIG91ciBhcHBlbmRpeCBhcmUgbGluZS1pdGVtIHZlbmRvciBpbnZvaWNlcywgb2ZmaWNlIHN1cHBseSBlc3RpbWF0ZXMsIGFuZCBwb3RlbnRpYWwgUGhhc2UgNCBleHBhbnNpb24gcGxhbnMgZm9yIDIwMjkuJyxcbiAgICAgICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgICAgICByZWFzb246ICdLZWVwIGFwcGVuZGl4IGRldGFpbHMgb2ZmIHRoZSBtYWluIGFzayBzbGlkZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjM19lJyxcbiAgICAgICAgICAgIHRleHQ6ICdXZSB3b3VsZCBhbHNvIGxvdmUgdG8gY2hhdCBzb21ldGltZSBhYm91dCBtYXliZSBwYXJ0bmVyaW5nIHdpdGggbG9jYWwgY29mZmVlIHNob3BzIGZvciBjb21tdXRlciBjb3Vwb25zIGlmIHBvc3NpYmxlLicsXG4gICAgICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICAgICAgcmVhc29uOiAnV2VhaywgdW5mb2N1c2VkIHNpZGUtcmVxdWVzdCB0aGF0IG11ZGRpZXMgeW91ciBtYWluIGFzay4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHZpc3VhbHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BhcmFncmFwaCcsXG4gICAgICAgICAgICBsYWJlbDogJ0RlbnNlIFBhcmFncmFwaCcsXG4gICAgICAgICAgICBzdWJ0aXRsZTogJ1dhbGwgb2YgdGV4dCcsXG4gICAgICAgICAgICBjbGFyaXR5Qm9udXM6IDQsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJzgwIFdvcmRzJyxcbiAgICAgICAgICAgIHByZXZpZXdEZXRhaWw6ICdUaGUgYm9hcmQgY2Fubm90IGV2ZW4gdGVsbCB3aGF0IHlvdSBhcmUgYXNraW5nIGZvciEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0YWJsZScsXG4gICAgICAgICAgICBsYWJlbDogJzIwLUxpbmUgQnVkZ2V0JyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnVGlueSByZWNlaXB0cycsXG4gICAgICAgICAgICBjbGFyaXR5Qm9udXM6IDE2LFxuICAgICAgICAgICAgcHJldmlld1N0YXQ6ICcyMCBMaW5lIEl0ZW1zJyxcbiAgICAgICAgICAgIHByZXZpZXdEZXRhaWw6ICdUb28gbWljcm9zY29waWMgZm9yIGEgY2xvc2luZyBhc2sgc2xpZGUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY2FsbG91dCcsXG4gICAgICAgICAgICBsYWJlbDogJzMtUGlsbCBQaWxvdCBBc2snLFxuICAgICAgICAgICAgc3VidGl0bGU6ICckMTVrIFx1MjAyMiA2IFdrcyBcdTIwMjIgMjAwIFJpZGVycycsXG4gICAgICAgICAgICBjbGFyaXR5Qm9udXM6IDM4LFxuICAgICAgICAgICAgcHJldmlld1N0YXQ6ICckMTVLIFx1MjAyMiA2IFdFRUtTIFx1MjAyMiAyMDAgUklERVJTJyxcbiAgICAgICAgICAgIHByZXZpZXdEZXRhaWw6ICdDbGVhciBnb2FsOiBzYXZlIDIwKyBtaW4vZGF5IHdpdGggdHJhbnNwYXJlbnQgYm9hcmQgcmVwb3J0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBxdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjY19xMScsXG4gICAgICAgIHBhbmVsaXN0SW5kZXg6IDAsXG4gICAgICAgIHBhbmVsaXN0TmFtZTogJ0VsZW5hIFZhbmNlJyxcbiAgICAgICAgcGFuZWxpc3RSb2xlOiAnQ29tbXVuaXR5IEdyYW50IERpcmVjdG9yJyxcbiAgICAgICAgdG9waWNUYWc6ICdCdWRnZXQgJiBQaWxvdCBTY29wZScsXG4gICAgICAgIHF1ZXN0aW9uOlxuICAgICAgICAgICdGaWZ0ZWVuIHRob3VzYW5kIGRvbGxhcnMgaXMgcmVhbCBuZWlnaGJvcmhvb2QgbW9uZXkuIFdoeSBzaG91bGQgd2UgZnVuZCBhIDIwMC1yaWRlciBwaWxvdCByaWdodCBub3cgaW5zdGVhZCBvZiB3YWl0aW5nIGFub3RoZXIgeWVhcj8nLFxuICAgICAgICByZXNwb25zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NjX3ExX2dyb3VuZGVkJyxcbiAgICAgICAgICAgIHN0eWxlOiAnZ3JvdW5kZWQnLFxuICAgICAgICAgICAgdGV4dDogJ1RoYXQgaXMgYSBmYWlyIHF1ZXN0aW9uLiBXZSBrZXB0IHRoZSBwaWxvdCB0aWdodCBhdCA2IHdlZWtzIGFuZCAkMTUsMDAwXHUyMDE0Y292ZXJpbmcgU01TIGNvc3RzIGFuZCBidXMtc3RvcCBvdXRyZWFjaFx1MjAxNHNvIHlvdSBjYW4gc2VlIHZlcmlmaWVkIHRpbWUtc2F2ZWQgZGF0YSBiZWZvcmUgZXZlciBjb25zaWRlcmluZyBhIGxhcmdlciByb2xsb3V0LicsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogOTgsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogOTUsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDEwMCxcbiAgICAgICAgICAgIGF1ZGllbmNlUmVhY3Rpb246ICdQYW5lbGlzdHMgbm9kIHdhcm1seVx1MjAxNGNsZWFyLCBsb3ctcmlzayBwaWxvdCBsb2dpYyEnLFxuICAgICAgICAgICAgY29hY2hOb3RlOlxuICAgICAgICAgICAgICAnR3JlYXQgcG9pc2UhIFlvdSB2YWxpZGF0ZWQgaGVyIGNvbmNlcm4sIGV4cGxhaW5lZCBleGFjdGx5IHdoZXJlIHRoZSBtb25leSBnb2VzLCBhbmQgZnJhbWVkIHRoZSBwaWxvdCBhcyBhIHNtYXJ0LCBsb3ctcmlzayB0ZXN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NjX3ExX2RlZmVuc2l2ZScsXG4gICAgICAgICAgICBzdHlsZTogJ2RlZmVuc2l2ZScsXG4gICAgICAgICAgICB0ZXh0OiAnSG9uZXN0bHksICQxNSwwMDAgaXMgdGlueSBjb21wYXJlZCB0byB3aGF0IHRoZSBjaXR5IHdhc3RlcyBldmVyeSBtb250aC4gSWYgeW91IHdhaXQgYSB5ZWFyLCBjb21tdXRlcnMgd2lsbCBqdXN0IHN0YXkgYW5ncnkgYW5kIHdlIHdpbGwgdGFrZSBvdXIgYXBwIHRvIGFub3RoZXIgdG93bi4nLFxuICAgICAgICAgICAgcG9pc2VQb2ludHM6IDMwLFxuICAgICAgICAgICAgY3JlZGliaWxpdHlQb2ludHM6IDQ1LFxuICAgICAgICAgICAgYXNrUG9pbnRzOiAzNSxcbiAgICAgICAgICAgIGF1ZGllbmNlUmVhY3Rpb246ICdBd2t3YXJkIHNpbGVuY2VcdTIwMTRwYW5lbGlzdHMgbGVhbiBiYWNrIGRlZmVuc2l2ZWx5LicsXG4gICAgICAgICAgICBjb2FjaE5vdGU6XG4gICAgICAgICAgICAgICdXYXRjaCBvdXQhIENyaXRpY2l6aW5nIHRoZSBib2FyZCBvciB0aHJlYXRlbmluZyB0byBsZWF2ZSBicmVha3MgdHJ1c3QgaW1tZWRpYXRlbHkuIFN0YXkgY29sbGFib3JhdGl2ZSBldmVuIHVuZGVyIGJ1ZGdldCBwcmVzc3VyZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjY19xMV9kYXRhZHVtcCcsXG4gICAgICAgICAgICBzdHlsZTogJ2RhdGFkdW1wJyxcbiAgICAgICAgICAgIHRleHQ6ICdXZWxsLCBpZiB5b3UgbG9vayBhdCBhbW9ydGl6YXRpb24gcm93IDE0LCBTTVMgZ2F0ZXdheSBBUEkgcmF0ZXMgYXJlICQwLjAwNzkgcGVyIHNlZ21lbnQgbXVsdGlwbGllZCBieSAxLjQgc2VnbWVudHMgdGltZXMgMzAgd2Vla2RheXMgcGx1cyBjbG91ZCBlZ3Jlc3MgZmVlcyBvZiAxMS40JS4uLicsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogNTgsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogNjUsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDUwLFxuICAgICAgICAgICAgYXVkaWVuY2VSZWFjdGlvbjogJ0V5ZXMgZ2xhemUgb3ZlciBhcyB0aGUgcm9vbSBsb3NlcyB0aGUgYmlnIHBpY3R1cmUuJyxcbiAgICAgICAgICAgIGNvYWNoTm90ZTpcbiAgICAgICAgICAgICAgJ1RvbyBkZWVwIGluIHRoZSB3ZWVkcyEgU3VtbWFyaXplIHRoZSBidWRnZXQgY2xlYW5seSBpbiAxXHUyMDEzMiBzZW50ZW5jZXMsIGFuZCBvZmZlciB0byBzaGFyZSB0aGUgZnVsbCBzcHJlYWRzaGVldCBhZnRlcndhcmQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjY19xMicsXG4gICAgICAgIHBhbmVsaXN0SW5kZXg6IDEsXG4gICAgICAgIHBhbmVsaXN0TmFtZTogJ01hcmN1cyBSZWlkJyxcbiAgICAgICAgcGFuZWxpc3RSb2xlOiAnVHJhbnNpdCBPcGVyYXRpb25zIExlYWQnLFxuICAgICAgICB0b3BpY1RhZzogJ01ldHJpYyBDcmVkaWJpbGl0eScsXG4gICAgICAgIHF1ZXN0aW9uOlxuICAgICAgICAgICdGb3J0eS10d28gbWludXRlcyBsb3N0IGV2ZXJ5IGRheSBzb3VuZHMgaGlnaCB0byBtZS4gV2hlcmUgZGlkIHRoYXQgbnVtYmVyIGFjdHVhbGx5IGNvbWUgZnJvbSwgYW5kIGNvdWxkIGl0IGJlIGV4YWdnZXJhdGVkPycsXG4gICAgICAgIHJlc3BvbnNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY2NfcTJfZ3JvdW5kZWQnLFxuICAgICAgICAgICAgc3R5bGU6ICdncm91bmRlZCcsXG4gICAgICAgICAgICB0ZXh0OiAnSSBhcHByZWNpYXRlIHlvdSBjaGVja2luZyB0aGF0LiBXZSB0aW1lZCAxMjAgd2Vla2RheSB0cmlwcyBhY3Jvc3MgUm91dGVzIDE0IGFuZCAyMiB3aXRoIHZvbHVudGVlciByaWRlcnNcdTIwMTQ0MiBtaW51dGVzIHdhcyB0aGUgYXZlcmFnZSByb3VuZC10cmlwIGRlbGF5LCB0aG91Z2ggb2ZmLXBlYWsgcm91dGVzIGFyZSBsb3dlciBhcm91bmQgMTggbWludXRlcy4nLFxuICAgICAgICAgICAgcG9pc2VQb2ludHM6IDk2LFxuICAgICAgICAgICAgY3JlZGliaWxpdHlQb2ludHM6IDEwMCxcbiAgICAgICAgICAgIGFza1BvaW50czogOTIsXG4gICAgICAgICAgICBhdWRpZW5jZVJlYWN0aW9uOiAnTWFyY3VzIHNtaWxlcyBhbmQgam90cyBhIGNoZWNrIG1hcmsgb24gaGlzIHBhZCEnLFxuICAgICAgICAgICAgY29hY2hOb3RlOlxuICAgICAgICAgICAgICAnVGV4dGJvb2sgY3JlZGliaWxpdHkhIFNoYXJpbmcgeW91ciBleGFjdCBtZWFzdXJlbWVudCBtZXRob2RcdTIwMTRhbmQgaG9uZXN0bHkgbm90aW5nIHdoZXJlIHRoZSBudW1iZXIgaXMgbG93ZXJcdTIwMTRtYWtlcyBwZW9wbGUgdHJ1c3QgeW91LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NjX3EyX2RlZmVuc2l2ZScsXG4gICAgICAgICAgICBzdHlsZTogJ2RlZmVuc2l2ZScsXG4gICAgICAgICAgICB0ZXh0OiAnSXQgaXMgZGVmaW5pdGVseSBub3QgZXhhZ2dlcmF0ZWRcdTIwMTRldmVyeW9uZSBrbm93cyB0aGUgYnVzZXMgYXJlIHRlcnJpYmxlLiBJbiBmYWN0LCBpdCBpcyBwcm9iYWJseSBjbG9zZXIgdG8gYW4gaG91ciBpZiB5b3UgYXNrIG1vc3QgcmlkZXJzIScsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogMzIsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogMjUsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDQ1LFxuICAgICAgICAgICAgYXVkaWVuY2VSZWFjdGlvbjogJ01hcmN1cyBmcm93bnNcdTIwMTRndWVzc2luZyBoaWdoZXIgaHVydHMgeW91ciBjcmVkaWJpbGl0eS4nLFxuICAgICAgICAgICAgY29hY2hOb3RlOlxuICAgICAgICAgICAgICAnTmV2ZXIgaW5mbGF0ZSBhIG51bWJlciBvbiB0aGUgc3BvdCEgV2hlbiBxdWVzdGlvbmVkIG9uIGRhdGEsIGV4cGxhaW4geW91ciByZWFsIHNvdXJjZSBjYWxtbHkgaW5zdGVhZCBvZiBleGFnZ2VyYXRpbmcuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY2NfcTJfZGF0YWR1bXAnLFxuICAgICAgICAgICAgc3R5bGU6ICdkYXRhZHVtcCcsXG4gICAgICAgICAgICB0ZXh0OiAnV2UgcmFuIGEgdHdvLXRhaWxlZCBzdGFuZGFyZCBkZXZpYXRpb24gcmVncmVzc2lvbiB3aXRoIHAtdmFsdWUgMC4wNDEgYWNyb3NzIGJpbW9kYWwgcnVzaC1ob3VyIGhpc3RvZ3JhbXMgYW5kIG5vcm1hbGl6ZWQgdGhlIGludGVycXVhcnRpbGUgb3V0bGllciB2YXJpYW5jZS4uLicsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogNTUsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogNjIsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDU1LFxuICAgICAgICAgICAgYXVkaWVuY2VSZWFjdGlvbjogJ1RoZSBhdWRpZW5jZSBsb29rcyBjb25mdXNlZCBieSB0aGUgaGVhdnkgc3RhdGlzdGljcyBqYXJnb24uJyxcbiAgICAgICAgICAgIGNvYWNoTm90ZTpcbiAgICAgICAgICAgICAgJ1BsYWluIGxhbmd1YWdlIHdpbnMhIEV4cGxhaW4gaG93IHlvdSBtZWFzdXJlZCB0aGUgNDIgbWludXRlcyBpbiBldmVyeWRheSB3b3JkcyBhbnlvbmUgaW4gdGhlIHJvb20gY2FuIHZlcmlmeS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NjX3EzJyxcbiAgICAgICAgcGFuZWxpc3RJbmRleDogMixcbiAgICAgICAgcGFuZWxpc3ROYW1lOiAnUHJpeWEgTmFpcicsXG4gICAgICAgIHBhbmVsaXN0Um9sZTogJ05laWdoYm9yaG9vZCBQYXJlbnQgQWR2b2NhdGUnLFxuICAgICAgICB0b3BpY1RhZzogJ0Fkb3B0aW9uICYgQWNjZXNzJyxcbiAgICAgICAgcXVlc3Rpb246XG4gICAgICAgICAgJ01hbnkgcGFyZW50cyBhbmQgb2xkZXIgbmVpZ2hib3JzIGRvIG5vdCBoYXZlIGZhbmN5IHNtYXJ0cGhvbmVzIG9yIHVubGltaXRlZCBkYXRhLiBIb3cgZG8gd2Uga25vdyBwZW9wbGUgd2lsbCBhY3R1YWxseSB1c2UgQ29tbXV0ZUNhbG0/JyxcbiAgICAgICAgcmVzcG9uc2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjY19xM19ncm91bmRlZCcsXG4gICAgICAgICAgICBzdHlsZTogJ2dyb3VuZGVkJyxcbiAgICAgICAgICAgIHRleHQ6ICdHcmVhdCBwb2ludFx1MjAxNHRoYXQgd2FzIG91ciBiaWdnZXN0IGxlc3NvbiBpbiBvdXIgNDAtcmlkZXIgdGVzdC4gVGhhdCBpcyB3aHkgZXZlcnkgYWxlcnQgd29ya3MgYnkgcGxhaW4gdGV4dCBtZXNzYWdlIHdpdGggbm8gYXBwIHJlcXVpcmVkLCBhbmQgd2Ugd2lsbCBzaWduIHJpZGVycyB1cCBpbiBwZXJzb24gYXQgYnVzIHN0b3BzLicsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogOTgsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogOTYsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDk2LFxuICAgICAgICAgICAgYXVkaWVuY2VSZWFjdGlvbjogJ1dhcm0gYXBwbGF1c2UgZnJvbSB0aGUgcGFyZW50IHNlY3Rpb24hJyxcbiAgICAgICAgICAgIGNvYWNoTm90ZTpcbiAgICAgICAgICAgICAgJ0VtcGF0aGV0aWMgYW5kIHByYWN0aWNhbCEgWW91IHNob3dlZCB0aGF0IHlvdSBsaXN0ZW5lZCB0byByZWFsIHJpZGVycyBhbmQgYnVpbHQgYW4gYWNjZXNzaWJsZSBwYXRoIChwbGFpbiBTTVMgKyBpbi1wZXJzb24gaGVscCkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY2NfcTNfZGVmZW5zaXZlJyxcbiAgICAgICAgICAgIHN0eWxlOiAnZGVmZW5zaXZlJyxcbiAgICAgICAgICAgIHRleHQ6ICdBbG1vc3QgZXZlcnlib2R5IGhhcyBhIHNtYXJ0cGhvbmUgbm93YWRheXMuIElmIHNvbWVvbmUgZG9lcyBub3Qgd2FudCB0byBkb3dubG9hZCBhbiBhcHAsIHRoZXkgcHJvYmFibHkgYXJlIG5vdCBvdXIgdGFyZ2V0IHVzZXIgYW55d2F5LicsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogMjgsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogNDAsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDMyLFxuICAgICAgICAgICAgYXVkaWVuY2VSZWFjdGlvbjogJ0EgZGlzYXBwb2ludGVkIG11cm11ciByaXBwbGVzIHRocm91Z2ggdGhlIGF1ZGllbmNlLicsXG4gICAgICAgICAgICBjb2FjaE5vdGU6XG4gICAgICAgICAgICAgICdEaXNtaXNzaW5nIGNvbW11bml0eSBuZWVkcyBzaWduYWxzIHBvb3IgZXhlY3V0aXZlIHByZXNlbmNlLiBHcmVhdCBmb3VuZGVycyBkZXNpZ24gZm9yIHJlYWwtd29ybGQgYmFycmllcnMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY2NfcTNfZGF0YWR1bXAnLFxuICAgICAgICAgICAgc3R5bGU6ICdkYXRhZHVtcCcsXG4gICAgICAgICAgICB0ZXh0OiAnT3VyIGNyb3NzLXBsYXRmb3JtIHByb2dyZXNzaXZlIHdlYiBhcmNoaXRlY3R1cmUgc3VwcG9ydHMgRVMyMDIyIHBvbHlmaWxscywgNEcgTFRFIGZhbGxiYWNrIGNhY2hpbmcsIGFuZCBXQ0FHIDIuMSBBQSBjb250cmFzdCByYXRpb3MgYWNyb3NzIDE0IHZpZXdwb3J0IGJyZWFrcG9pbnRzLi4uJyxcbiAgICAgICAgICAgIHBvaXNlUG9pbnRzOiA1NCxcbiAgICAgICAgICAgIGNyZWRpYmlsaXR5UG9pbnRzOiA1OCxcbiAgICAgICAgICAgIGFza1BvaW50czogNTIsXG4gICAgICAgICAgICBhdWRpZW5jZVJlYWN0aW9uOiAnUHJpeWEgYmxpbmtzXHUyMDE0c2hlIHN0aWxsIGRvZXMgbm90IGtub3cgaWYgaGVyIG5laWdoYm9yIGNhbiB1c2UgaXQuJyxcbiAgICAgICAgICAgIGNvYWNoTm90ZTpcbiAgICAgICAgICAgICAgJ0Fuc3dlciB0aGUgaHVtYW4gcXVlc3Rpb24gZmlyc3QgKFwiRG9lcyBpdCB3b3JrIHdpdGhvdXQgYSBzbWFydHBob25lPyBZZXNcdTIwMTRwbGFpbiB0ZXh0IG1lc3NhZ2UhXCIpLCBub3QgdGhlIHRlY2ggc3RhY2suJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIFNjZW5hcmlvIDI6IFJlcGxheSAvIFRyeSBBbm90aGVyIFNjZW5hcmlvXG4gIHtcbiAgICBpZDogJ2x1bmNoYm94JyxcbiAgICBuYW1lOiAnTHVuY2hCb3ggTG9vcCcsXG4gICAgc2hvcnRUYWc6ICdCb251cyBcdTIwMjIgU2Nob29sIENhZmV0ZXJpYScsXG4gICAgaG9va01ldHJpYzogJzE4IG1pbiBsb3N0IGluIGxpbmUnLFxuICAgIGFza1N1bW1hcnk6ICc0LVdlZWsgMi1TY2hvb2wgUGlsb3QgKCQ2LjVrKScsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQ3V0IDE4LW1pbnV0ZSBjYWZldGVyaWEgbHVuY2ggbGluZXMgYW5kIDMwJSB3YXN0ZWQgbWVhbHMgd2l0aCBhIDQtd2VlaywgMi1zY2hvb2wgZmFzdC1sYW5lIHByZS1vcmRlciBwaWxvdC4nLFxuICAgIGJlYXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGJfaG9vaycsXG4gICAgICAgIHJvbGU6ICdob29rJyxcbiAgICAgICAgdGl0bGU6ICdSZWxhdGFibGUgSG9vaycsXG4gICAgICAgIGR1cmF0aW9uU2VjOiAyNSxcbiAgICAgICAgc3VtbWFyeTogJ01lZXQgTGVvLCBob2xkaW5nIGEgY29sZCB0cmF5IHdpdGggb25seSA3IG1pbnV0ZXMgbGVmdCBiZWZvcmUgdGhlIDV0aC1wZXJpb2QgYmVsbCByaW5ncy4nLFxuICAgICAgICBpZGVhbEluZGV4OiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsYl9wcm9ibGVtJyxcbiAgICAgICAgcm9sZTogJ3Byb2JsZW0nLFxuICAgICAgICB0aXRsZTogJ1RoZSAxOC1NaW51dGUgTGluZScsXG4gICAgICAgIGR1cmF0aW9uU2VjOiAzNSxcbiAgICAgICAgc3VtbWFyeTogJ1N0dWRlbnRzIGxvc2UgMTggbWludXRlcyBvZiBhIDMwLW1pbnV0ZSBsdW5jaCB3YWl0aW5nIGluIGxpbmVcdTIwMTRhbmQgMzAlIG9mIGZyZXNoIHRyYXlzIGdvIHVudG91Y2hlZC4nLFxuICAgICAgICBpZGVhbEluZGV4OiAxLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsYl90ZW5zaW9uJyxcbiAgICAgICAgcm9sZTogJ3RlbnNpb24nLFxuICAgICAgICB0aXRsZTogJ1Jpc2luZyBUZW5zaW9uJyxcbiAgICAgICAgZHVyYXRpb25TZWM6IDMwLFxuICAgICAgICBzdW1tYXJ5OiAnSHVuZ3J5IHN0dWRlbnRzIHJ1c2ggYmFjayB0byBjbGFzcyB1bmZvY3VzZWQsIHdoaWxlIGtpdGNoZW5zIHRocm93IG91dCBodW5kcmVkcyBvZiBtZWFscyB3ZWVrbHkuJyxcbiAgICAgICAgaWRlYWxJbmRleDogMixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGJfc29sdXRpb24nLFxuICAgICAgICByb2xlOiAnc29sdXRpb24nLFxuICAgICAgICB0aXRsZTogJ0NyaXNwIFNvbHV0aW9uJyxcbiAgICAgICAgZHVyYXRpb25TZWM6IDM1LFxuICAgICAgICBzdW1tYXJ5OiAnTHVuY2hCb3ggTG9vcCBsZXRzIHN0dWRlbnRzIHRhcCB0aGVpciBtZWFsIGNob2ljZSBhdCBob21lcm9vbSBmb3IgYSAzMC1zZWNvbmQgZXhwcmVzcyBzaGVsZiBwaWNrdXAuJyxcbiAgICAgICAgaWRlYWxJbmRleDogMyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGJfcHJvb2YnLFxuICAgICAgICByb2xlOiAncHJvb2YnLFxuICAgICAgICB0aXRsZTogJ1ZlcmlmaWVkIFByb29mJyxcbiAgICAgICAgZHVyYXRpb25TZWM6IDI1LFxuICAgICAgICBzdW1tYXJ5OiAnQSAxLXdlZWsgdHJpYWwgd2l0aCA2MCBzZXZlbnRoLWdyYWRlcnMgY3V0IHdhaXQgdGltZXMgdG8gNCBtaW51dGVzIGFuZCBoYWx2ZWQgdHJheSB3YXN0ZS4nLFxuICAgICAgICBpZGVhbEluZGV4OiA0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsYl9hc2snLFxuICAgICAgICByb2xlOiAnYXNrJyxcbiAgICAgICAgdGl0bGU6ICdQaWxvdCBQcm9ncmFtIEFzaycsXG4gICAgICAgIGR1cmF0aW9uU2VjOiAzMCxcbiAgICAgICAgc3VtbWFyeTogJ0FwcHJvdmUgYSA0LXdlZWsgcGlsb3QgYWNyb3NzIDIgbWlkZGxlIHNjaG9vbHMgZm9yICQ2LDUwMCB0byBmdW5kIGV4cHJlc3Mgc2hlbHZlcyBhbmQgdGFibGV0cy4nLFxuICAgICAgICBpZGVhbEluZGV4OiA1LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGluaXRpYWxPcmRlcjogWydsYl9hc2snLCAnbGJfcHJvb2YnLCAnbGJfdGVuc2lvbicsICdsYl9zb2x1dGlvbicsICdsYl9ob29rJywgJ2xiX3Byb2JsZW0nXSxcbiAgICBzbGlkZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsYl9zbGlkZV8xJyxcbiAgICAgICAgc2xpZGVOdW1iZXI6IDEsXG4gICAgICAgIGtpY2tlcjogJ1NsaWRlIDEgb2YgMyBcdTIwMjIgVGhlIFByb2JsZW0nLFxuICAgICAgICBoZWFkbGluZTogJzE4IE1pbnV0ZXMgV2FpdGluZywgNyBNaW51dGVzIEVhdGluZycsXG4gICAgICAgIHRhcmdldE1heFdvcmRzOiAzNCxcbiAgICAgICAgY2h1bmtzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsMV9hJyxcbiAgICAgICAgICAgIHRleHQ6ICdTdHVkZW50cyBzcGVuZCAxOCBtaW51dGVzIG9mIGEgMzAtbWludXRlIGx1bmNoIHdhaXRpbmcgaW4gbGluZVx1MjAxNGxlYXZpbmcgYmFyZWx5IDcgbWludXRlcyB0byBlYXQuJyxcbiAgICAgICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ0NsZWFyLCB2aXZpZCBodW1hbiBwcm9ibGVtIHdpdGggZXhhY3QgbnVtYmVycy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsMV9iJyxcbiAgICAgICAgICAgIHRleHQ6ICdEaXN0cmljdC13aWRlIG51dHJpdGlvbmFsIHRocm91Z2hwdXQgZGlhZ25vc3RpY3MgcmV2ZWFsIHF1ZXVpbmcgYm90dGxlbmVja3MgY29ycmVsYXRlZCB3aXRoIGxlZ2FjeSBwb2ludC1vZi1zYWxlIGtleXBhZCBsYXRlbmN5LicsXG4gICAgICAgICAgICBpc0NvcmU6IGZhbHNlLFxuICAgICAgICAgICAgcmVhc29uOiAnQ2x1bmt5IGphcmdvblx1MjAxNHNheSBcInNsb3cgbHVuY2ggbGluZXNcIiBpbnN0ZWFkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wxX2MnLFxuICAgICAgICAgICAgdGV4dDogJ0JlY2F1c2Uga2l0Y2hlbnMgbXVzdCBndWVzcyBkZW1hbmQsIDMwJSBvZiBwcmVwYXJlZCBtZWFscyBlbmQgdXAgd2FzdGVkIGV2ZXJ5IHdlZWsuJyxcbiAgICAgICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ0Nvbm5lY3RzIHN0dWRlbnQgcGFpbiB0byBzY2hvb2wgZm9vZCB3YXN0ZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsMV9kJyxcbiAgICAgICAgICAgIHRleHQ6ICdIaXN0b3JpY2FsbHksIGNhZmV0ZXJpYSBmbG9vciBwbGFucyBjb25zdHJ1Y3RlZCBpbiB0aGUgMTk5MHMgd2VyZSBkZXNpZ25lZCBmb3Igc21hbGxlciBlbnJvbGxtZW50IGNvaG9ydHMgYWNyb3NzIHRocmVlIHN0YWdnZXJlZCBiZWxsIHBlcmlvZHMuJyxcbiAgICAgICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgICAgICByZWFzb246ICdCYWNrZ3JvdW5kIGhpc3RvcnkgdGhhdCBjcm93ZHMgdGhlIHNsaWRlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wxX2UnLFxuICAgICAgICAgICAgdGV4dDogJ0Z1cnRoZXJtb3JlLCBzdHVkZW50cyBvZnRlbiBkcm9wIG5hcGtpbnMgb3IgZm9yZ2V0IHRoZWlyIFBJTiBudW1iZXJzIHdoaWxlIGNoYXR0aW5nIHdpdGggZnJpZW5kcyBuZWFyIHRoZSBtaWxrIGNvb2xlci4nLFxuICAgICAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ1NtYWxsIGFuZWNkb3RlXHUyMDE0dGVsbCBpdCBhbG91ZCBpZiBuZWVkZWQsIGtlZXAgaXQgb2ZmIHRoZSBzbGlkZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHZpc3VhbHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BhcmFncmFwaCcsXG4gICAgICAgICAgICBsYWJlbDogJ0RlbnNlIFBhcmFncmFwaCcsXG4gICAgICAgICAgICBzdWJ0aXRsZTogJ1dhbGwgb2YgdGV4dCcsXG4gICAgICAgICAgICBjbGFyaXR5Qm9udXM6IDQsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJzc5IFdvcmRzJyxcbiAgICAgICAgICAgIHByZXZpZXdEZXRhaWw6ICdQcmluY2lwYWxzIHN0b3AgbGlzdGVuaW5nIHdoaWxlIHRyeWluZyB0byByZWFkIGV2ZXJ5IGxpbmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndGFibGUnLFxuICAgICAgICAgICAgbGFiZWw6ICdDYWZldGVyaWEgTG9nJyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnVGlueSB0aW1lc3RhbXBzJyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogMTYsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJzE1LVJvdyBUaW1pbmcgVGFibGUnLFxuICAgICAgICAgICAgcHJldmlld0RldGFpbDogJ1RvbyBkZW5zZSB0byBzY2FuIGluIDMgc2Vjb25kcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjYWxsb3V0JyxcbiAgICAgICAgICAgIGxhYmVsOiAnU2luZ2xlLUluc2lnaHQgU3RhdCcsXG4gICAgICAgICAgICBzdWJ0aXRsZTogJzE4IE1pbiBMb3N0ICsgMzAlIFdhc3RlJyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogMzgsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJzE4IE1JTiBMT1NUIFx1MjAyMiAzMCUgV0FTVEUnLFxuICAgICAgICAgICAgcHJldmlld0RldGFpbDogJ09ubHkgNyBtaW51dGVzIGxlZnQgdG8gZWF0IFx1MjAyMiBDbGVhbiBiYWNrLXJvdyBpbXBhY3QuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsYl9zbGlkZV8yJyxcbiAgICAgICAgc2xpZGVOdW1iZXI6IDIsXG4gICAgICAgIGtpY2tlcjogJ1NsaWRlIDIgb2YgMyBcdTIwMjIgVmVyaWZpZWQgUHJvb2YnLFxuICAgICAgICBoZWFkbGluZTogJzEtV2VlayBTdHVkZW50IFRyaWFsIFJlc3VsdHMnLFxuICAgICAgICB0YXJnZXRNYXhXb3JkczogMzQsXG4gICAgICAgIGNodW5rczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDJfYScsXG4gICAgICAgICAgICB0ZXh0OiAnSW4gYSAxLXdlZWsgdGVzdCB3aXRoIDYwIHN0dWRlbnRzLCBhdmVyYWdlIHdhaXQgdGltZSBmZWxsIGZyb20gMTggbWludXRlcyB0byA0IG1pbnV0ZXMuJyxcbiAgICAgICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ0NvbmNyZXRlIGJlZm9yZS1hbmQtYWZ0ZXIgcHJvb2YuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDJfYicsXG4gICAgICAgICAgICB0ZXh0OiAnS2l0Y2hlbiBzdGFmZiBrbmV3IGV4YWN0IG1lYWwgY291bnRzIGJ5IDk6MDAgQU0sIGN1dHRpbmcgbGVmdG92ZXIgdHJheSB3YXN0ZSBieSA0OCUuJyxcbiAgICAgICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ1Byb3ZlcyB2YWx1ZSBmb3IgYm90aCBzdHVkZW50cyBhbmQgc2Nob29sIHN0YWZmLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wyX2MnLFxuICAgICAgICAgICAgdGV4dDogJ1RoZSBob21lcm9vbSBraW9zayB0YWJsZXQgc3luY2hyb25pemVzIG92ZXIgVExTIDEuMyBlbmNyeXB0ZWQgUkVTVCBlbmRwb2ludHMgdG8gYSBjb250YWluZXJpemVkIFNRTCBsZWRnZXIuJyxcbiAgICAgICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgICAgICByZWFzb246ICdUZWNobmljYWwgamFyZ29uIHRoYXQgZGlzdHJhY3RzIGZyb20gdGhlIHNjaG9vbCBiZW5lZml0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wyX2QnLFxuICAgICAgICAgICAgdGV4dDogJ0xhdGVyIG5leHQgeWVhciB3ZSBjb3VsZCBhbHNvIGJ1aWxkIGFuIGFsbGVyZ3kgcmVjaXBlIGJsb2csIHBhcmVudCBtZXJjaCBzdG9yZSwgYW5kIHNjaG9vbCBnYXJkZW4gdHJhY2tlci4nLFxuICAgICAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ1VucmVsYXRlZCBmdXR1cmUgaWRlYXMgY2x1dHRlcmluZyB5b3VyIHByb29mIHNsaWRlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgdmlzdWFsczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncGFyYWdyYXBoJyxcbiAgICAgICAgICAgIGxhYmVsOiAnRGVuc2UgUGFyYWdyYXBoJyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnV2FsbCBvZiB0ZXh0JyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogNCxcbiAgICAgICAgICAgIHByZXZpZXdTdGF0OiAnNzQgV29yZHMnLFxuICAgICAgICAgICAgcHJldmlld0RldGFpbDogJ0hpZGVzIHRoZSAxOFx1MjE5MjQgbWludXRlIHdpbiBpbiBhIHBhcmFncmFwaC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0YWJsZScsXG4gICAgICAgICAgICBsYWJlbDogJ0RhaWx5IFRhbGx5IFNoZWV0JyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnUmF3IG1lYWwgY291bnRzJyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogMTYsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJzUgRGF5cyBcdTAwRDcgMTAgSXRlbXMnLFxuICAgICAgICAgICAgcHJldmlld0RldGFpbDogJ0hhcmQgdG8gcmVhZCBmcm9tIHRoZSBhdWRpZW5jZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjYWxsb3V0JyxcbiAgICAgICAgICAgIGxhYmVsOiAnQmVmb3JlIC8gQWZ0ZXIgQmFyJyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnMThtIFx1MjE5MiA0bSBXYWl0JyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogMzgsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJzE4IE1JTiBcdTIxOTIgNCBNSU4gV0FJVCcsXG4gICAgICAgICAgICBwcmV2aWV3RGV0YWlsOiAnNDglIGxlc3MgdHJheSB3YXN0ZSBcdTIwMjIgVGVzdGVkIHdpdGggNjAgc2V2ZW50aC1ncmFkZXJzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGJfc2xpZGVfMycsXG4gICAgICAgIHNsaWRlTnVtYmVyOiAzLFxuICAgICAgICBraWNrZXI6ICdTbGlkZSAzIG9mIDMgXHUyMDIyIFRoZSBBc2snLFxuICAgICAgICBoZWFkbGluZTogJ091ciA0LVdlZWsgVHdvLVNjaG9vbCBQaWxvdCBBc2snLFxuICAgICAgICB0YXJnZXRNYXhXb3JkczogMzQsXG4gICAgICAgIGNodW5rczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDNfYScsXG4gICAgICAgICAgICB0ZXh0OiAnV2UgYXNrIGZvciAkNiw1MDAgdG8gcnVuIGEgNC13ZWVrIEx1bmNoQm94IExvb3AgcGlsb3QgYWNyb3NzIDIgbG9jYWwgbWlkZGxlIHNjaG9vbHMuJyxcbiAgICAgICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ1NwZWNpZmljLCBhY2hpZXZhYmxlIHBpbG90IGFzay4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsM19iJyxcbiAgICAgICAgICAgIHRleHQ6ICdGdW5kcyBjb3ZlciBpbnN1bGF0ZWQgcGlja3VwIHNoZWx2ZXMgYW5kIGhvbWVyb29tIGNoZWNrLWluIHRhYmxldHNcdTIwMTRzYXZpbmcgJDEsMjAwL21vbnRoIGluIGZvb2Qgd2FzdGUuJyxcbiAgICAgICAgICAgIGlzQ29yZTogdHJ1ZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ1RpZXMgdGhlIGNvc3QgZGlyZWN0bHkgdG8gcHJhY3RpY2FsIGl0ZW1zIGFuZCByZWFsIHNhdmluZ3MuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbDNfYycsXG4gICAgICAgICAgICB0ZXh0OiAnVG9nZXRoZXIgd2Ugd2lsbCB0cmFuc2Zvcm0gSy0xMiBjdWxpbmFyeSBzeW5lcmd5IGFuZCBwaW9uZWVyIG5leHQtZ2VuZXJhdGlvbiBjYWZldGVyaWEgaW5ub3ZhdGlvbi4nLFxuICAgICAgICAgICAgaXNDb3JlOiBmYWxzZSxcbiAgICAgICAgICAgIHJlYXNvbjogJ0VtcHR5IGJ1enp3b3Jkc1x1MjAxNGN1dCB0aGVtIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2wzX2QnLFxuICAgICAgICAgICAgdGV4dDogJ0F0dGFjaGVkIGluIG91ciAzMC1wYWdlIGJpbmRlciBhcmUgd2FycmFudHkgbWFudWFscywgY2xlYW5pbmcgc2NoZWR1bGVzLCBhbmQgZGlzdHJpY3QgcHJvY3VyZW1lbnQgY29kZXMuJyxcbiAgICAgICAgICAgIGlzQ29yZTogZmFsc2UsXG4gICAgICAgICAgICByZWFzb246ICdLZWVwIGFwcGVuZGl4IHBhcGVyd29yayBvZmYgdGhlIGNsb3Npbmcgc2xpZGUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICB2aXN1YWxzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwYXJhZ3JhcGgnLFxuICAgICAgICAgICAgbGFiZWw6ICdEZW5zZSBQYXJhZ3JhcGgnLFxuICAgICAgICAgICAgc3VidGl0bGU6ICdXYWxsIG9mIHRleHQnLFxuICAgICAgICAgICAgY2xhcml0eUJvbnVzOiA0LFxuICAgICAgICAgICAgcHJldmlld1N0YXQ6ICc3NSBXb3JkcycsXG4gICAgICAgICAgICBwcmV2aWV3RGV0YWlsOiAnQXVkaWVuY2UgY2Fubm90IHF1aWNrbHkgc2VlIHRoZSBidWRnZXQgb3IgdGltZWxpbmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndGFibGUnLFxuICAgICAgICAgICAgbGFiZWw6ICdWZW5kb3IgUXVvdGVzJyxcbiAgICAgICAgICAgIHN1YnRpdGxlOiAnVGlueSBwcmljZSBsaXN0JyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogMTYsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJzE4IEhhcmR3YXJlIFNLVXMnLFxuICAgICAgICAgICAgcHJldmlld0RldGFpbDogJ1RvbyBkZXRhaWxlZCBmb3IgYSAzLW1pbnV0ZSBwaXRjaC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjYWxsb3V0JyxcbiAgICAgICAgICAgIGxhYmVsOiAnMy1QaWxsIFBpbG90IEFzaycsXG4gICAgICAgICAgICBzdWJ0aXRsZTogJyQ2LjVrIFx1MjAyMiA0IFdrcyBcdTIwMjIgMiBTY2hvb2xzJyxcbiAgICAgICAgICAgIGNsYXJpdHlCb251czogMzgsXG4gICAgICAgICAgICBwcmV2aWV3U3RhdDogJyQ2LjVLIFx1MjAyMiA0IFdFRUtTIFx1MjAyMiAyIFNDSE9PTFMnLFxuICAgICAgICAgICAgcHJldmlld0RldGFpbDogJ0V4cHJlc3Mgc2hlbHZlcyArIHRhYmxldHMgXHUyMDIyIE1lYXN1cmFibGUgd2FzdGUgc2F2aW5ncy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgcXVlc3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGJfcTEnLFxuICAgICAgICBwYW5lbGlzdEluZGV4OiAwLFxuICAgICAgICBwYW5lbGlzdE5hbWU6ICdFbGVuYSBWYW5jZScsXG4gICAgICAgIHBhbmVsaXN0Um9sZTogJ0Rpc3RyaWN0IEJ1ZGdldCBEaXJlY3RvcicsXG4gICAgICAgIHRvcGljVGFnOiAnQnVkZ2V0ICYgUGlsb3QgU2NvcGUnLFxuICAgICAgICBxdWVzdGlvbjpcbiAgICAgICAgICAnV2h5IGRvIHdlIG5lZWQgJDYsNTAwIGZvciBoYXJkd2FyZSB3aGVuIHdlIGNvdWxkIGp1c3QgcHJpbnQgcGFwZXIgbHVuY2ggc2xpcHMgZm9yIGZyZWU/JyxcbiAgICAgICAgcmVzcG9uc2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsYl9xMV9ncm91bmRlZCcsXG4gICAgICAgICAgICBzdHlsZTogJ2dyb3VuZGVkJyxcbiAgICAgICAgICAgIHRleHQ6ICdHcmVhdCBxdWVzdGlvbiEgV2UgYWN0dWFsbHkgdGVzdGVkIHBhcGVyIHNsaXBzIG9uIERheSAxLCBhbmQgc29ydGluZyAzMDAgc2xpcHMgdG9vayBraXRjaGVuIHN0YWZmIDQ1IGV4dHJhIG1pbnV0ZXMuIFRoZSB0YWJsZXRzIHRhbGx5IHRvdGFscyBpbnN0YW50bHksIGFuZCB3ZSBjYW4gc3RhcnQgd2l0aCBqdXN0IDIgc2Nob29scyB0byBwcm92ZSB0aGUgc2F2aW5ncy4nLFxuICAgICAgICAgICAgcG9pc2VQb2ludHM6IDk4LFxuICAgICAgICAgICAgY3JlZGliaWxpdHlQb2ludHM6IDk2LFxuICAgICAgICAgICAgYXNrUG9pbnRzOiAxMDAsXG4gICAgICAgICAgICBhdWRpZW5jZVJlYWN0aW9uOiAnRWxlbmEgbm9kc1x1MjAxNHJlYWwtd29ybGQgdGVzdGluZyBiZWF0cyBndWVzc3dvcmshJyxcbiAgICAgICAgICAgIGNvYWNoTm90ZTpcbiAgICAgICAgICAgICAgJ0JyaWxsaWFudCBhbnN3ZXIhIFNob3dpbmcgeW91IGFscmVhZHkgdGVzdGVkIHRoZSBjaGVhcGVyIG9wdGlvbiBhbmQgbGVhcm5lZCBmcm9tIGl0IGJ1aWxkcyBodWdlIGV4ZWN1dGl2ZSBjcmVkaWJpbGl0eS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsYl9xMV9kZWZlbnNpdmUnLFxuICAgICAgICAgICAgc3R5bGU6ICdkZWZlbnNpdmUnLFxuICAgICAgICAgICAgdGV4dDogJ1BhcGVyIHNsaXBzIGFyZSB0b3RhbGx5IG91dGRhdGVkIGFuZCBub2JvZHkgdXNlcyBwYXBlciBhbnltb3JlLiBZb3UgY2Fubm90IGV4cGVjdCBtb2Rlcm4gcmVzdWx0cyB3aXRoIDE5ODBzIHRvb2xzIScsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogMzAsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogNDIsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDM1LFxuICAgICAgICAgICAgYXVkaWVuY2VSZWFjdGlvbjogJ1RlbnNlIHNpbGVuY2VcdTIwMTRkaXNtaXNzaW5nIGEgZmFpciBidWRnZXQgcXVlc3Rpb24gYmFja2ZpcmVzLicsXG4gICAgICAgICAgICBjb2FjaE5vdGU6XG4gICAgICAgICAgICAgICdOZXZlciBtb2NrIGEgcGFuZWxpc3RcdTIwMTlzIHN1Z2dlc3Rpb24uIEV4cGxhaW4gY2FsbWx5IHdoYXQgaGFwcGVucyBpbiBwcmFjdGljZSBpbnN0ZWFkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2xiX3ExX2RhdGFkdW1wJyxcbiAgICAgICAgICAgIHN0eWxlOiAnZGF0YWR1bXAnLFxuICAgICAgICAgICAgdGV4dDogJ1BhcGVyIGNvc3RzICQwLjAwOCBwZXIgc2hlZXQgcGx1cyB0b25lciBkZXByZWNpYXRpb24gb2YgJDAuMDMyIHBlciBwYWdlIGFjcm9zcyAxODAgaW5zdHJ1Y3Rpb25hbCBkYXlzIHRpbWVzIDEsNDAwIHN0dWRlbnRzLi4uJyxcbiAgICAgICAgICAgIHBvaXNlUG9pbnRzOiA1NixcbiAgICAgICAgICAgIGNyZWRpYmlsaXR5UG9pbnRzOiA2MixcbiAgICAgICAgICAgIGFza1BvaW50czogNTAsXG4gICAgICAgICAgICBhdWRpZW5jZVJlYWN0aW9uOiAnTGlzdGVuZXJzIGxvc2UgZm9jdXMgZHVyaW5nIHRoZSByYXBpZCBtYXRoIG1vbm9sb2d1ZS4nLFxuICAgICAgICAgICAgY29hY2hOb3RlOlxuICAgICAgICAgICAgICAnTGVhZCB3aXRoIHRoZSBodW1hbiB0aW1lIHNhdmVkIGZvciBraXRjaGVuIHN0YWZmLCBub3QgZnJhY3Rpb25hbCBjZW50IG1hdGguJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsYl9xMicsXG4gICAgICAgIHBhbmVsaXN0SW5kZXg6IDEsXG4gICAgICAgIHBhbmVsaXN0TmFtZTogJ01hcmN1cyBSZWlkJyxcbiAgICAgICAgcGFuZWxpc3RSb2xlOiAnU2Nob29sIE51dHJpdGlvbiBMZWFkJyxcbiAgICAgICAgdG9waWNUYWc6ICdNZXRyaWMgQ3JlZGliaWxpdHknLFxuICAgICAgICBxdWVzdGlvbjpcbiAgICAgICAgICAnWW91IHNhaWQgdHJheSB3YXN0ZSBkcm9wcGVkIGJ5IDQ4JSBpbiB5b3VyIHRyaWFsLiBXYXMgdGhhdCBtZWFzdXJlZCBieSB3ZWlnaHQsIG9yIGp1c3QgYSByb3VnaCBndWVzcz8nLFxuICAgICAgICByZXNwb25zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2xiX3EyX2dyb3VuZGVkJyxcbiAgICAgICAgICAgIHN0eWxlOiAnZ3JvdW5kZWQnLFxuICAgICAgICAgICAgdGV4dDogJ0hvbmVzdCBhbnN3ZXI6IHdlIGNvdW50ZWQgdW50b3VjaGVkIGZ1bGwgdHJheXMgcmV0dXJuZWQgdG8gdGhlIGRpc2ggd2luZG93IGJlZm9yZSBhbmQgYWZ0ZXJcdTIwMTRub3QgZXhhY3Qgb3VuY2Ugd2VpZ2h0cyB5ZXQuIEluIHRoZSA0LXdlZWsgcGlsb3QsIHdlIHdpbGwgd2VpZ2ggd2FzdGUgYmlucyBkYWlseSB3aXRoIHlvdXIga2l0Y2hlbiB0ZWFtLicsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogOTgsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogMTAwLFxuICAgICAgICAgICAgYXNrUG9pbnRzOiA5NCxcbiAgICAgICAgICAgIGF1ZGllbmNlUmVhY3Rpb246ICdNYXJjdXMgZ3JpbnNcdTIwMTRoZSBsb3ZlcyBob25lc3Qgc2NpZW5jZSBhbmQgdGVhbXdvcmshJyxcbiAgICAgICAgICAgIGNvYWNoTm90ZTpcbiAgICAgICAgICAgICAgJ0dvbGQtc3RhbmRhcmQgaG9uZXN0eSEgQWRtaXR0aW5nIHRoZSBsaW1pdCBvZiBhbiBlYXJseSB0ZXN0IGFuZCBwcm9wb3NpbmcgYSBiZXR0ZXIgbWVhc3VyZW1lbnQgYnVpbGRzIGRlZXAgdHJ1c3QuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbGJfcTJfZGVmZW5zaXZlJyxcbiAgICAgICAgICAgIHN0eWxlOiAnZGVmZW5zaXZlJyxcbiAgICAgICAgICAgIHRleHQ6ICdPaCwgaXQgd2FzIGRlZmluaXRlbHkgZXhhY3QhIFdlIHRyYWNrZWQgZXZlcnkgc2luZ2xlIGNydW1iIGFuZCBJIGd1YXJhbnRlZSB5b3Ugd2lsbCBzZWUgYXQgbGVhc3QgNjAlIHNhdmluZ3MgbmV4dCBtb250aC4nLFxuICAgICAgICAgICAgcG9pc2VQb2ludHM6IDI2LFxuICAgICAgICAgICAgY3JlZGliaWxpdHlQb2ludHM6IDIwLFxuICAgICAgICAgICAgYXNrUG9pbnRzOiAzOCxcbiAgICAgICAgICAgIGF1ZGllbmNlUmVhY3Rpb246ICdNYXJjdXMgcmFpc2VzIGFuIGV5ZWJyb3dcdTIwMTRvdmVyLXByb21pc2luZyBzb3VuZHMgbGlrZSBhIGJsdWZmLicsXG4gICAgICAgICAgICBjb2FjaE5vdGU6XG4gICAgICAgICAgICAgICdOZXZlciBibHVmZiBhYm91dCBob3cgeW91IG1lYXN1cmVkIGRhdGEuIEV4cGVyaWVuY2VkIHBhbmVsaXN0cyBzcG90IGV4YWdnZXJhdGlvbiByaWdodCBhd2F5LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2xiX3EyX2RhdGFkdW1wJyxcbiAgICAgICAgICAgIHN0eWxlOiAnZGF0YWR1bXAnLFxuICAgICAgICAgICAgdGV4dDogJ091ciB2b2x1bWV0cmljIHRyYXktZGlzY2FyZCByYXRpbyB1dGlsaXplZCBhIGZpdmUtZGF5IG1vdmluZyBhdmVyYWdlIG5vcm1hbGl6ZWQgYWdhaW5zdCBjYWxvcmljIG1lbnUgZGlzdHJpYnV0aW9uIGN1cnZlcy4uLicsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogNTIsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogNjAsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDU0LFxuICAgICAgICAgICAgYXVkaWVuY2VSZWFjdGlvbjogJ0NvbmZ1c2VkIGxvb2tzXHUyMDE0amFyZ29uIG1ha2VzIGEgc2ltcGxlIGFuc3dlciBzb3VuZCBldmFzaXZlLicsXG4gICAgICAgICAgICBjb2FjaE5vdGU6XG4gICAgICAgICAgICAgICdLZWVwIGl0IHBsYWluIGFuZCBkaXJlY3Q6IFwiV2UgY291bnRlZCB1bnRvdWNoZWQgdHJheXMsIGFuZCBuZXh0IHdlIHdpbGwgd2VpZ2ggdGhlIGJpbnMuXCInLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xiX3EzJyxcbiAgICAgICAgcGFuZWxpc3RJbmRleDogMixcbiAgICAgICAgcGFuZWxpc3ROYW1lOiAnUHJpeWEgTmFpcicsXG4gICAgICAgIHBhbmVsaXN0Um9sZTogJ1BhcmVudCBDb3VuY2lsIENoYWlyJyxcbiAgICAgICAgdG9waWNUYWc6ICdBZG9wdGlvbiAmIEFjY2VzcycsXG4gICAgICAgIHF1ZXN0aW9uOlxuICAgICAgICAgICdXaGF0IGhhcHBlbnMgaWYgYSBzdHVkZW50IGZvcmdldHMgdG8gcHJlLW9yZGVyIGluIGhvbWVyb29tIG9yIGFycml2ZXMgbGF0ZSB0byBzY2hvb2w/IFdpbGwgdGhleSBzdGlsbCBnZXQgbHVuY2g/JyxcbiAgICAgICAgcmVzcG9uc2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdsYl9xM19ncm91bmRlZCcsXG4gICAgICAgICAgICBzdHlsZTogJ2dyb3VuZGVkJyxcbiAgICAgICAgICAgIHRleHQ6ICcxMDAlIHllc1x1MjAxNG5vIHN0dWRlbnQgZXZlciBtaXNzZXMgbHVuY2guIFRoZSByZWd1bGFyIGxpbmUgc3RheXMgb3BlbiBmb3Igd2Fsay11cHMgYW5kIGxhdGUgYXJyaXZhbHMsIHdoaWxlIGV4cHJlc3Mgc2hlbHZlcyBzaW1wbHkgdGFrZSBoYWxmIHRoZSBjcm93ZCBvdXQgb2YgdGhhdCBsaW5lIHNvIGV2ZXJ5b25lIG1vdmVzIGZhc3Rlci4nLFxuICAgICAgICAgICAgcG9pc2VQb2ludHM6IDk4LFxuICAgICAgICAgICAgY3JlZGliaWxpdHlQb2ludHM6IDk2LFxuICAgICAgICAgICAgYXNrUG9pbnRzOiA5NixcbiAgICAgICAgICAgIGF1ZGllbmNlUmVhY3Rpb246ICdQYXJlbnRzIGFwcGxhdWRcdTIwMTR0aG91Z2h0ZnVsLCBzdHVkZW50LWZpcnN0IGRlc2lnbiEnLFxuICAgICAgICAgICAgY29hY2hOb3RlOlxuICAgICAgICAgICAgICAnRGlyZWN0LCByZWFzc3VyaW5nLCBhbmQgY3J5c3RhbCBjbGVhciEgWW91IGFuc3dlcmVkIHRoZSBjb3JlIHdvcnJ5IGluIHRoZSB2ZXJ5IGZpcnN0IHNlbnRlbmNlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2xiX3EzX2RlZmVuc2l2ZScsXG4gICAgICAgICAgICBzdHlsZTogJ2RlZmVuc2l2ZScsXG4gICAgICAgICAgICB0ZXh0OiAnU3R1ZGVudHMganVzdCBuZWVkIHRvIGJlIHJlc3BvbnNpYmxlIGFuZCByZW1lbWJlciBkdXJpbmcgaG9tZXJvb20uIElmIHdlIGtlZXAgbWFraW5nIGV4Y2VwdGlvbnMsIHRoZSBzeXN0ZW0gd2lsbCBuZXZlciB3b3JrLicsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogMjUsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogNDAsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDMwLFxuICAgICAgICAgICAgYXVkaWVuY2VSZWFjdGlvbjogJ1BhcmVudHMgc2hha2UgdGhlaXIgaGVhZHNcdTIwMTR0b28gcmlnaWQgZm9yIHJlYWwgbWlkZGxlIHNjaG9vbHMuJyxcbiAgICAgICAgICAgIGNvYWNoTm90ZTpcbiAgICAgICAgICAgICAgJ0Fsd2F5cyBzaG93IGVtcGF0aHkgZm9yIGVkZ2UgY2FzZXMuIFJpZ2lkIGFuc3dlcnMgbWFrZSBhdWRpZW5jZXMgd29ycnkgeW91ciBwbGFuIHdpbGwgZmFpbCBpbiByZWFsIGxpZmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbGJfcTNfZGF0YWR1bXAnLFxuICAgICAgICAgICAgc3R5bGU6ICdkYXRhZHVtcCcsXG4gICAgICAgICAgICB0ZXh0OiAnT3VyIGF0dGVuZGFuY2UgQVBJIHdlYmhvb2sgcmVjb25jaWxlcyB0YXJkeSBmbGFncyBhdCA5OjE3IEFNIGFuZCByZWNhbGN1bGF0ZXMgYnVmZmVyIGludmVudG9yeSBlbGFzdGljaXR5IGNvZWZmaWNpZW50cy4uLicsXG4gICAgICAgICAgICBwb2lzZVBvaW50czogNTQsXG4gICAgICAgICAgICBjcmVkaWJpbGl0eVBvaW50czogNjAsXG4gICAgICAgICAgICBhc2tQb2ludHM6IDUyLFxuICAgICAgICAgICAgYXVkaWVuY2VSZWFjdGlvbjogJ1ByaXlhIHN0aWxsIGxvb2tzIHVuc3VyZSB3aGV0aGVyIGEgbGF0ZSBraWQgZ2V0cyBmZWQuJyxcbiAgICAgICAgICAgIGNvYWNoTm90ZTpcbiAgICAgICAgICAgICAgJ1N0YXJ0IHdpdGggdGhlIGh1bWFuIGFuc3dlciAoXCJZZXMsIHRoZSByZWd1bGFyIGxpbmUgc3RheXMgb3BlbiBmb3IgZXZlcnlvbmUhXCIpIGJlZm9yZSBhbnkgdGVjaG5pY2FsIGRldGFpbHMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7XG4gIEN1cnZlRXZhbHVhdGlvbixcbiAgQ3VydmVQb2ludCxcbiAgUGl0Y2hCZWF0LFxuICBRQVJlc3BvbnNlLFxuICBSYWRhclNjb3JlcyxcbiAgU2xpZGVFdmFsdWF0aW9uLFxuICBTbGlkZUV4ZXJjaXNlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGNvdW50V29yZHModGV4dDogc3RyaW5nKTogbnVtYmVyIHtcbiAgY29uc3QgdHJpbW1lZCA9IHRleHQudHJpbSgpO1xuICBpZiAoIXRyaW1tZWQpIHJldHVybiAwO1xuICByZXR1cm4gdHJpbW1lZC5zcGxpdCgvXFxzKy8pLmxlbmd0aDtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgYSA2LWJlYXQgcGl0Y2ggc2VxdWVuY2UgYWxvbmcgYW4gRW5nYWdlbWVudCBDdXJ2ZS5cbiAqIFJld2FyZHMgUHJvYmxlbS1UZW5zaW9uLVNvbHV0aW9uLVByb29mLUFzayBwYWNpbmcgYW5kIHBlbmFsaXplc1xuICogZWFybHkgZGF0YSBkdW1wcyBvciBwcmVtYXR1cmUgYXNrcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlRW5nYWdlbWVudEN1cnZlKFxuICBiZWF0czogUGl0Y2hCZWF0W10sXG4gIG9yZGVyZWRJZHM6IHN0cmluZ1tdXG4pOiBDdXJ2ZUV2YWx1YXRpb24ge1xuICBjb25zdCBiZWF0TWFwID0gbmV3IE1hcChiZWF0cy5tYXAoKGIpID0+IFtiLmlkLCBiXSkpO1xuICBjb25zdCBvcmRlcmVkID0gb3JkZXJlZElkc1xuICAgIC5tYXAoKGlkKSA9PiBiZWF0TWFwLmdldChpZCkpXG4gICAgLmZpbHRlcigoYik6IGIgaXMgUGl0Y2hCZWF0ID0+IEJvb2xlYW4oYikpO1xuXG4gIGNvbnN0IGluZGV4T2ZSb2xlID0gKHJvbGU6IFBpdGNoQmVhdFsncm9sZSddKTogbnVtYmVyID0+XG4gICAgb3JkZXJlZC5maW5kSW5kZXgoKGIpID0+IGIucm9sZSA9PT0gcm9sZSk7XG5cbiAgY29uc3QgaG9va0lkeCA9IGluZGV4T2ZSb2xlKCdob29rJyk7XG4gIGNvbnN0IHByb2JsZW1JZHggPSBpbmRleE9mUm9sZSgncHJvYmxlbScpO1xuICBjb25zdCB0ZW5zaW9uSWR4ID0gaW5kZXhPZlJvbGUoJ3RlbnNpb24nKTtcbiAgY29uc3Qgc29sdXRpb25JZHggPSBpbmRleE9mUm9sZSgnc29sdXRpb24nKTtcbiAgY29uc3QgcHJvb2ZJZHggPSBpbmRleE9mUm9sZSgncHJvb2YnKTtcbiAgY29uc3QgYXNrSWR4ID0gaW5kZXhPZlJvbGUoJ2FzaycpO1xuXG4gIGxldCBydW5uaW5nVGltZSA9IDA7XG4gIGxldCBoYXNEYXRhRHVtcERpcCA9IGZhbHNlO1xuICBjb25zdCBwb2ludHM6IEN1cnZlUG9pbnRbXSA9IFtdO1xuXG4gIC8vIElkZWFsIHRhcmdldCBlbmdhZ2VtZW50IGN1cnZlIHNoYXBlIGFjcm9zcyA2IGJlYXRzXG4gIGNvbnN0IGlkZWFsQ3VydmUgPSBbNzIsIDgwLCA5MCwgODYsIDkyLCA5Nl07XG5cbiAgb3JkZXJlZC5mb3JFYWNoKChiZWF0LCBpZHgpID0+IHtcbiAgICBydW5uaW5nVGltZSArPSBiZWF0LmR1cmF0aW9uU2VjO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyhpZHggLSBiZWF0LmlkZWFsSW5kZXgpO1xuXG4gICAgbGV0IGVuZ2FnZW1lbnQgPSBpZGVhbEN1cnZlW2lkeF0gPz8gNzU7XG4gICAgbGV0IHN0YXR1czogJ2dvb2QnIHwgJ3dhcm4nIHwgJ2RpcCcgPSAnZ29vZCc7XG4gICAgbGV0IHRhZyA9ICdTdHJvbmcgQmVhdCc7XG5cbiAgICBpZiAoYmVhdC5yb2xlID09PSAnaG9vaycpIHtcbiAgICAgIGlmIChpZHggPT09IDApIHtcbiAgICAgICAgZW5nYWdlbWVudCA9IDc4O1xuICAgICAgICBzdGF0dXMgPSAnZ29vZCc7XG4gICAgICAgIHRhZyA9ICdIb29rZWQhJztcbiAgICAgIH0gZWxzZSBpZiAoaWR4ID09PSAxKSB7XG4gICAgICAgIGVuZ2FnZW1lbnQgPSA2ODtcbiAgICAgICAgc3RhdHVzID0gJ3dhcm4nO1xuICAgICAgICB0YWcgPSAnTGF0ZSBIb29rJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVuZ2FnZW1lbnQgPSA0NDtcbiAgICAgICAgc3RhdHVzID0gJ2RpcCc7XG4gICAgICAgIHRhZyA9ICdCdXJpZWQgU3RvcnknO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYmVhdC5yb2xlID09PSAncHJvYmxlbScpIHtcbiAgICAgIGlmIChpZHggPT09IDEgfHwgKGlkeCA9PT0gMCAmJiBob29rSWR4ID09PSAxKSkge1xuICAgICAgICBlbmdhZ2VtZW50ID0gODQ7XG4gICAgICAgIHN0YXR1cyA9ICdnb29kJztcbiAgICAgICAgdGFnID0gJ0NsZWFyIFN0YWtlcyc7XG4gICAgICB9IGVsc2UgaWYgKGlkeCA+IHNvbHV0aW9uSWR4ICYmIHNvbHV0aW9uSWR4ICE9PSAtMSkge1xuICAgICAgICBlbmdhZ2VtZW50ID0gNDI7XG4gICAgICAgIHN0YXR1cyA9ICdkaXAnO1xuICAgICAgICB0YWcgPSAnT3V0IG9mIE9yZGVyJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVuZ2FnZW1lbnQgPSBNYXRoLm1heCg0OCwgODAgLSBkaXN0ICogMTIpO1xuICAgICAgICBzdGF0dXMgPSBkaXN0IDw9IDEgPyAnZ29vZCcgOiAnd2Fybic7XG4gICAgICAgIHRhZyA9IGRpc3QgPD0gMSA/ICdDbGVhciBTdGFrZXMnIDogJ0RlbGF5ZWQgUHJvYmxlbSc7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChiZWF0LnJvbGUgPT09ICd0ZW5zaW9uJykge1xuICAgICAgaWYgKGlkeCA9PT0gMikge1xuICAgICAgICBlbmdhZ2VtZW50ID0gOTI7XG4gICAgICAgIHN0YXR1cyA9ICdnb29kJztcbiAgICAgICAgdGFnID0gJ1BlYWsgVGVuc2lvbiEnO1xuICAgICAgfSBlbHNlIGlmIChpZHggPCBwcm9ibGVtSWR4KSB7XG4gICAgICAgIGVuZ2FnZW1lbnQgPSA1MjtcbiAgICAgICAgc3RhdHVzID0gJ3dhcm4nO1xuICAgICAgICB0YWcgPSAnTWlzc2luZyBDb250ZXh0JztcbiAgICAgIH0gZWxzZSBpZiAoaWR4ID4gc29sdXRpb25JZHggJiYgc29sdXRpb25JZHggIT09IC0xKSB7XG4gICAgICAgIGVuZ2FnZW1lbnQgPSA0NTtcbiAgICAgICAgc3RhdHVzID0gJ2RpcCc7XG4gICAgICAgIHRhZyA9ICdUZW5zaW9uIFRvbyBMYXRlJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVuZ2FnZW1lbnQgPSBNYXRoLm1heCg1NCwgODggLSBkaXN0ICogMTIpO1xuICAgICAgICBzdGF0dXMgPSBkaXN0IDw9IDEgPyAnZ29vZCcgOiAnd2Fybic7XG4gICAgICAgIHRhZyA9IGRpc3QgPD0gMSA/ICdSaXNpbmcgVGVuc2lvbicgOiAnU2hpZnRlZCBUZW5zaW9uJztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGJlYXQucm9sZSA9PT0gJ3NvbHV0aW9uJykge1xuICAgICAgaWYgKGlkeCA9PT0gMykge1xuICAgICAgICBlbmdhZ2VtZW50ID0gODg7XG4gICAgICAgIHN0YXR1cyA9ICdnb29kJztcbiAgICAgICAgdGFnID0gJ0FoYSEgTW9tZW50JztcbiAgICAgIH0gZWxzZSBpZiAoaWR4IDwgcHJvYmxlbUlkeCkge1xuICAgICAgICBlbmdhZ2VtZW50ID0gMzg7XG4gICAgICAgIHN0YXR1cyA9ICdkaXAnO1xuICAgICAgICB0YWcgPSAnTm8gUHJvYmxlbSBZZXQhJztcbiAgICAgICAgaGFzRGF0YUR1bXBEaXAgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZW5nYWdlbWVudCA9IE1hdGgubWF4KDUwLCA4NiAtIGRpc3QgKiAxMSk7XG4gICAgICAgIHN0YXR1cyA9IGRpc3QgPD0gMSA/ICdnb29kJyA6ICd3YXJuJztcbiAgICAgICAgdGFnID0gZGlzdCA8PSAxID8gJ0NyaXNwIFNvbHV0aW9uJyA6ICdFYXJseS9MYXRlIFJldmVhbCc7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChiZWF0LnJvbGUgPT09ICdwcm9vZicpIHtcbiAgICAgIGlmIChpZHggPD0gMSB8fCAoaG9va0lkeCAhPT0gLTEgJiYgaWR4IDwgaG9va0lkeCkpIHtcbiAgICAgICAgZW5nYWdlbWVudCA9IDMyO1xuICAgICAgICBzdGF0dXMgPSAnZGlwJztcbiAgICAgICAgdGFnID0gJ0RhdGEgRHVtcCBEaXAhJztcbiAgICAgICAgaGFzRGF0YUR1bXBEaXAgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChpZHggPT09IDQpIHtcbiAgICAgICAgZW5nYWdlbWVudCA9IDk0O1xuICAgICAgICBzdGF0dXMgPSAnZ29vZCc7XG4gICAgICAgIHRhZyA9ICdWZXJpZmllZCBQcm9vZiEnO1xuICAgICAgfSBlbHNlIGlmIChpZHggPT09IDMgfHwgaWR4ID09PSA1KSB7XG4gICAgICAgIGVuZ2FnZW1lbnQgPSA3ODtcbiAgICAgICAgc3RhdHVzID0gJ3dhcm4nO1xuICAgICAgICB0YWcgPSAnU29saWQgUHJvb2YnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZW5nYWdlbWVudCA9IDQ4O1xuICAgICAgICBzdGF0dXMgPSAnZGlwJztcbiAgICAgICAgdGFnID0gJ0RhdGEgRHVtcCBEaXAhJztcbiAgICAgICAgaGFzRGF0YUR1bXBEaXAgPSB0cnVlO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYmVhdC5yb2xlID09PSAnYXNrJykge1xuICAgICAgaWYgKGlkeCA9PT0gb3JkZXJlZC5sZW5ndGggLSAxKSB7XG4gICAgICAgIGVuZ2FnZW1lbnQgPSA5NztcbiAgICAgICAgc3RhdHVzID0gJ2dvb2QnO1xuICAgICAgICB0YWcgPSAnQ2xlYXIgQXNrISc7XG4gICAgICB9IGVsc2UgaWYgKGlkeCA8PSAyKSB7XG4gICAgICAgIGVuZ2FnZW1lbnQgPSAzMDtcbiAgICAgICAgc3RhdHVzID0gJ2RpcCc7XG4gICAgICAgIHRhZyA9ICdQcmVtYXR1cmUgQXNrISc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlbmdhZ2VtZW50ID0gNjI7XG4gICAgICAgIHN0YXR1cyA9ICd3YXJuJztcbiAgICAgICAgdGFnID0gJ0ZpbmlzaCBXaXRoIEFzayc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcG9pbnRzLnB1c2goe1xuICAgICAgYmVhdElkOiBiZWF0LmlkLFxuICAgICAgdGl0bGU6IGJlYXQudGl0bGUsXG4gICAgICB0aW1lU2VjOiBydW5uaW5nVGltZSxcbiAgICAgIGVuZ2FnZW1lbnQ6IE1hdGgucm91bmQoZW5nYWdlbWVudCksXG4gICAgICBzdGF0dXMsXG4gICAgICB0YWcsXG4gICAgfSk7XG4gIH0pO1xuXG4gIC8vIENvbXB1dGUgU3RvcnkgQXJjIHNjb3JlIGZyb20gcG9zaXRpb25hbCBhY2N1cmFjeSArIG5hcnJhdGl2ZSBydWxlc1xuICBsZXQgc2NvcmUgPSAxMDA7XG4gIG9yZGVyZWQuZm9yRWFjaCgoYmVhdCwgaWR4KSA9PiB7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKGlkeCAtIGJlYXQuaWRlYWxJbmRleCk7XG4gICAgc2NvcmUgLT0gZGlzdCAqIDc7XG4gIH0pO1xuICBpZiAoaGFzRGF0YUR1bXBEaXApIHNjb3JlIC09IDEyO1xuICBpZiAoYXNrSWR4ICE9PSBvcmRlcmVkLmxlbmd0aCAtIDEpIHNjb3JlIC09IDEwO1xuICBpZiAoaG9va0lkeCA9PT0gMCAmJiBwcm9ibGVtSWR4ID09PSAxICYmIHRlbnNpb25JZHggPT09IDIpIHNjb3JlICs9IDY7XG4gIGlmIChzb2x1dGlvbklkeCA9PT0gMyAmJiBwcm9vZklkeCA9PT0gNCAmJiBhc2tJZHggPT09IDUpIHNjb3JlICs9IDY7XG5cbiAgY29uc3Qgc3RvcnlBcmNTY29yZSA9IE1hdGgubWF4KDIwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc2NvcmUpKSk7XG4gIGNvbnN0IGFza1BsYWNlbWVudFNjb3JlID1cbiAgICBhc2tJZHggPT09IG9yZGVyZWQubGVuZ3RoIC0gMSA/IDEwMCA6IGFza0lkeCA9PT0gb3JkZXJlZC5sZW5ndGggLSAyID8gNzQgOiA0MjtcblxuICBsZXQgaGVhZGxpbmVGZWVkYmFjayA9ICdLZWVwIHR1bmluZyEgU3RhcnQgd2l0aCBhIHJlbGF0YWJsZSBodW1hbiBzdG9yeSBiZWZvcmUgbWV0cmljcy4nO1xuICBpZiAoc3RvcnlBcmNTY29yZSA+PSA5Mikge1xuICAgIGhlYWRsaW5lRmVlZGJhY2sgPSAnU3RhbmRpbmctb3ZhdGlvbiBhcmMhIFJlbGF0YWJsZSBob29rLCByaXNpbmcgdGVuc2lvbiwgdmVyaWZpZWQgcHJvb2YsIGFuZCBhIGNyaXNwIGNsb3NpbmcgYXNrLic7XG4gIH0gZWxzZSBpZiAoc3RvcnlBcmNTY29yZSA+PSA3OCkge1xuICAgIGhlYWRsaW5lRmVlZGJhY2sgPSAnU3Ryb25nIGZsb3chIEZpbmUtdHVuZSAxIG9yIDIgYmVhdHMgdG8gbWF4aW1pemUgYXVkaWVuY2UgZXhjaXRlbWVudC4nO1xuICB9IGVsc2UgaWYgKGhhc0RhdGFEdW1wRGlwKSB7XG4gICAgaGVhZGxpbmVGZWVkYmFjayA9ICdEYXRhIER1bXAgRGlwIGRldGVjdGVkISBNb3ZlIFByb29mL1NvbHV0aW9uIGFmdGVyIHRoZSBodW1hbiBIb29rIGFuZCBQcm9ibGVtLic7XG4gIH0gZWxzZSBpZiAoYXNrSWR4ICE9PSBvcmRlcmVkLmxlbmd0aCAtIDEpIHtcbiAgICBoZWFkbGluZUZlZWRiYWNrID0gJ1RpcDogU2F2ZSB5b3VyIFBpbG90IFByb2dyYW0gQXNrIGZvciB0aGUgZmluYWwgYmVhdCBvbmNlIHRoZSByb29tIGlzIGNvbnZpbmNlZCEnO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBwb2ludHMsXG4gICAgdG90YWxEdXJhdGlvblNlYzogcnVubmluZ1RpbWUsXG4gICAgc3RvcnlBcmNTY29yZSxcbiAgICBhc2tQbGFjZW1lbnRTY29yZSxcbiAgICBoYXNEYXRhRHVtcERpcCxcbiAgICBoZWFkbGluZUZlZWRiYWNrLFxuICB9O1xufVxuXG4vKipcbiAqIEV2YWx1YXRlcyBhIHNpbmdsZSBzbGlkZSBpbiB0aGUgU2xpZGUtVHJpbW1pbmcgU3R1ZGlvLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVTbGlkZShcbiAgc2xpZGU6IFNsaWRlRXhlcmNpc2UsXG4gIGtlcHRDaHVua0lkczogU2V0PHN0cmluZz4sXG4gIHNlbGVjdGVkVmlzdWFsSWQ6ICdwYXJhZ3JhcGgnIHwgJ3RhYmxlJyB8ICdjYWxsb3V0J1xuKTogU2xpZGVFdmFsdWF0aW9uIHtcbiAgY29uc3QgYWN0aXZlQ2h1bmtzID0gc2xpZGUuY2h1bmtzLmZpbHRlcigoYykgPT4ga2VwdENodW5rSWRzLmhhcyhjLmlkKSk7XG4gIGNvbnN0IHdvcmRDb3VudCA9IGFjdGl2ZUNodW5rcy5yZWR1Y2UoKHN1bSwgYykgPT4gc3VtICsgY291bnRXb3JkcyhjLnRleHQpLCAwKTtcblxuICBjb25zdCBjb3JlQ2h1bmtzID0gc2xpZGUuY2h1bmtzLmZpbHRlcigoYykgPT4gYy5pc0NvcmUpO1xuICBjb25zdCBjbHV0dGVyQ2h1bmtzID0gc2xpZGUuY2h1bmtzLmZpbHRlcigoYykgPT4gIWMuaXNDb3JlKTtcblxuICBjb25zdCBjb3JlS2VwdCA9IGNvcmVDaHVua3MuZmlsdGVyKChjKSA9PiBrZXB0Q2h1bmtJZHMuaGFzKGMuaWQpKS5sZW5ndGg7XG4gIGNvbnN0IGNsdXR0ZXJSZW1vdmVkID0gY2x1dHRlckNodW5rcy5maWx0ZXIoKGMpID0+ICFrZXB0Q2h1bmtJZHMuaGFzKGMuaWQpKS5sZW5ndGg7XG5cbiAgY29uc3QgY29yZUtlcHRQY3QgPSBjb3JlQ2h1bmtzLmxlbmd0aCA+IDAgPyBNYXRoLnJvdW5kKChjb3JlS2VwdCAvIGNvcmVDaHVua3MubGVuZ3RoKSAqIDEwMCkgOiAxMDA7XG4gIGNvbnN0IGNsdXR0ZXJSZW1vdmVkUGN0ID1cbiAgICBjbHV0dGVyQ2h1bmtzLmxlbmd0aCA+IDAgPyBNYXRoLnJvdW5kKChjbHV0dGVyUmVtb3ZlZCAvIGNsdXR0ZXJDaHVua3MubGVuZ3RoKSAqIDEwMCkgOiAxMDA7XG4gIGNvbnN0IG1pc3NpbmdDb3JlID0gY29yZUtlcHQgPCBjb3JlQ2h1bmtzLmxlbmd0aDtcblxuICBjb25zdCB2aXN1YWwgPSBzbGlkZS52aXN1YWxzLmZpbmQoKHYpID0+IHYuaWQgPT09IHNlbGVjdGVkVmlzdWFsSWQpID8/IHNsaWRlLnZpc3VhbHNbMF07XG5cbiAgLy8gU2NvcmUgYnJlYWtkb3duOlxuICAvLyAtIENsdXR0ZXIgcmVtb3ZlZDogdXAgdG8gNDIgcHRzXG4gIC8vIC0gQ29yZSBpbnNpZ2h0IGtlcHQ6IHVwIHRvIDIwIHB0cyAoaGVhdnkgcGVuYWx0eSBpZiBtaXNzaW5nIGNvcmUgaW5zaWdodClcbiAgLy8gLSBWaXN1YWwgY2hvaWNlOiB1cCB0byAzOCBwdHMgKGNhbGxvdXQgPSAzOCwgdGFibGUgPSAxNiwgcGFyYWdyYXBoID0gNClcbiAgY29uc3QgY2x1dHRlclB0cyA9IChjbHV0dGVyUmVtb3ZlZFBjdCAvIDEwMCkgKiA0MjtcbiAgY29uc3QgY29yZVB0cyA9IChjb3JlS2VwdFBjdCAvIDEwMCkgKiAyMDtcbiAgY29uc3QgdmlzdWFsUHRzID0gTWF0aC5taW4oMzgsIHZpc3VhbC5jbGFyaXR5Qm9udXMpO1xuXG4gIGxldCByYXcgPSBjbHV0dGVyUHRzICsgY29yZVB0cyArIHZpc3VhbFB0cztcbiAgaWYgKG1pc3NpbmdDb3JlKSByYXcgPSBNYXRoLm1pbihyYXcsIDYyKTtcbiAgaWYgKHdvcmRDb3VudCA+IHNsaWRlLnRhcmdldE1heFdvcmRzICsgMjUpIHJhdyAtPSAxMDtcblxuICBjb25zdCBjbGFyaXR5U2NvcmUgPSBNYXRoLm1heCgxMiwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHJhdykpKTtcblxuICBsZXQgZmVlZGJhY2sgPSAnVGFwIGNsdXR0ZXIgc2VudGVuY2VzIHRvIHNuaXAgdGhlbSBvdXQsIHRoZW4gcGljayBhIGNsZWFuIHZpc3VhbC4nO1xuICBpZiAobWlzc2luZ0NvcmUpIHtcbiAgICBmZWVkYmFjayA9ICdPb3BzISBZb3UgdHJpbW1lZCBhIGNvcmUgaW5zaWdodFx1MjAxNHRhcCBpdCBhZ2FpbiB0byByZXN0b3JlIHlvdXIga2V5IGZhY3QuJztcbiAgfSBlbHNlIGlmIChjbGFyaXR5U2NvcmUgPj0gOTIpIHtcbiAgICBmZWVkYmFjayA9ICdDcnlzdGFsIGNsZWFyISBWaWV3ZXJzIGluIHRoZSBiYWNrIHJvdyBjYW4gcmVhZCB0aGlzIHNsaWRlIGluIDMgc2Vjb25kcy4nO1xuICB9IGVsc2UgaWYgKHNlbGVjdGVkVmlzdWFsSWQgIT09ICdjYWxsb3V0JyAmJiBjbHV0dGVyUmVtb3ZlZFBjdCA+PSA3NSkge1xuICAgIGZlZWRiYWNrID0gJ0dyZWF0IHRleHQgdHJpbSEgTm93IHN3aXRjaCB0aGUgdmlzdWFsIGxheW91dCB0byBhIGNyaXNwIHNpbmdsZS1pbnNpZ2h0IGNhbGxvdXQuJztcbiAgfSBlbHNlIGlmIChjbHV0dGVyUmVtb3ZlZFBjdCA8IDc1KSB7XG4gICAgZmVlZGJhY2sgPSBgU3RpbGwgJHt3b3JkQ291bnR9IHdvcmRzXHUyMDE0c25pcCBtb3JlIGZpbGxlciBqYXJnb24gdG8gZ2V0IHVuZGVyICR7c2xpZGUudGFyZ2V0TWF4V29yZHN9IHdvcmRzLmA7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHdvcmRDb3VudCxcbiAgICBjbHV0dGVyUmVtb3ZlZFBjdCxcbiAgICBjb3JlS2VwdFBjdCxcbiAgICBtaXNzaW5nQ29yZSxcbiAgICBjbGFyaXR5U2NvcmUsXG4gICAgZmVlZGJhY2ssXG4gIH07XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgZmluYWwgNS1heGlzIEV4ZWN1dGl2ZSBQcmVzZW5jZSBSYWRhciBQbG90dGVyIHNjb3Jlcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVSYWRhclNjb3JlcyhwYXJhbXM6IHtcbiAgY3VydmVFdmFsOiBDdXJ2ZUV2YWx1YXRpb247XG4gIHNsaWRlRXZhbHM6IFNsaWRlRXZhbHVhdGlvbltdO1xuICBxYVJlc3BvbnNlczogUUFSZXNwb25zZVtdO1xufSk6IFJhZGFyU2NvcmVzIHtcbiAgY29uc3QgeyBjdXJ2ZUV2YWwsIHNsaWRlRXZhbHMsIHFhUmVzcG9uc2VzIH0gPSBwYXJhbXM7XG5cbiAgY29uc3Qgc3RvcnlBcmMgPSBjdXJ2ZUV2YWwuc3RvcnlBcmNTY29yZTtcblxuICBjb25zdCB2aXN1YWxDbGFyaXR5ID1cbiAgICBzbGlkZUV2YWxzLmxlbmd0aCA+IDBcbiAgICAgID8gTWF0aC5yb3VuZChzbGlkZUV2YWxzLnJlZHVjZSgocywgZSkgPT4gcyArIGUuY2xhcml0eVNjb3JlLCAwKSAvIHNsaWRlRXZhbHMubGVuZ3RoKVxuICAgICAgOiA1MDtcblxuICBjb25zdCBjb3JlQXZnID1cbiAgICBzbGlkZUV2YWxzLmxlbmd0aCA+IDBcbiAgICAgID8gc2xpZGVFdmFscy5yZWR1Y2UoKHMsIGUpID0+IHMgKyBlLmNvcmVLZXB0UGN0LCAwKSAvIHNsaWRlRXZhbHMubGVuZ3RoXG4gICAgICA6IDcwO1xuXG4gIGNvbnN0IHFhQ3JlZEF2ZyA9XG4gICAgcWFSZXNwb25zZXMubGVuZ3RoID4gMFxuICAgICAgPyBxYVJlc3BvbnNlcy5yZWR1Y2UoKHMsIHIpID0+IHMgKyByLmNyZWRpYmlsaXR5UG9pbnRzLCAwKSAvIHFhUmVzcG9uc2VzLmxlbmd0aFxuICAgICAgOiA2MDtcblxuICBjb25zdCBtZXRyaWNDcmVkaWJpbGl0eSA9IE1hdGgucm91bmQoY29yZUF2ZyAqIDAuMzUgKyBxYUNyZWRBdmcgKiAwLjY1KTtcblxuICBjb25zdCBwb2lzZUhvbmVzdHkgPVxuICAgIHFhUmVzcG9uc2VzLmxlbmd0aCA+IDBcbiAgICAgID8gTWF0aC5yb3VuZChxYVJlc3BvbnNlcy5yZWR1Y2UoKHMsIHIpID0+IHMgKyByLnBvaXNlUG9pbnRzLCAwKSAvIHFhUmVzcG9uc2VzLmxlbmd0aClcbiAgICAgIDogNjA7XG5cbiAgY29uc3QgcWFBc2tBdmcgPVxuICAgIHFhUmVzcG9uc2VzLmxlbmd0aCA+IDBcbiAgICAgID8gcWFSZXNwb25zZXMucmVkdWNlKChzLCByKSA9PiBzICsgci5hc2tQb2ludHMsIDApIC8gcWFSZXNwb25zZXMubGVuZ3RoXG4gICAgICA6IDYwO1xuXG4gIGNvbnN0IGNsZWFyQXNrID0gTWF0aC5yb3VuZChjdXJ2ZUV2YWwuYXNrUGxhY2VtZW50U2NvcmUgKiAwLjQ1ICsgcWFBc2tBdmcgKiAwLjU1KTtcblxuICBjb25zdCBvdmVyYWxsID0gTWF0aC5yb3VuZChcbiAgICAoc3RvcnlBcmMgKyB2aXN1YWxDbGFyaXR5ICsgbWV0cmljQ3JlZGliaWxpdHkgKyBwb2lzZUhvbmVzdHkgKyBjbGVhckFzaykgLyA1XG4gICk7XG5cbiAgbGV0IGdyYWRlOiAnUycgfCAnQScgfCAnQicgfCAnQycgPSAnQyc7XG4gIGxldCBncmFkZUxhYmVsID0gJ05lZWRzIFJlaGVhcnNhbCc7XG4gIGlmIChvdmVyYWxsID49IDkwKSB7XG4gICAgZ3JhZGUgPSAnUyc7XG4gICAgZ3JhZGVMYWJlbCA9ICdTdGFuZGluZyBPdmF0aW9uJztcbiAgfSBlbHNlIGlmIChvdmVyYWxsID49IDgwKSB7XG4gICAgZ3JhZGUgPSAnQSc7XG4gICAgZ3JhZGVMYWJlbCA9ICdCb2FyZHJvb20gUmVhZHknO1xuICB9IGVsc2UgaWYgKG92ZXJhbGwgPj0gNjUpIHtcbiAgICBncmFkZSA9ICdCJztcbiAgICBncmFkZUxhYmVsID0gJ1Jpc2luZyBTcGVha2VyJztcbiAgfVxuXG4gIGNvbnN0IGF4ZXMgPSBbXG4gICAge1xuICAgICAgbGFiZWw6ICdTdG9yeSBBcmMnLFxuICAgICAgdmFsOiBzdG9yeUFyYyxcbiAgICAgIHRpcDogJ09wZW4gd2l0aCBhIHJlbGF0YWJsZSBodW1hbiBzdG9yeSBiZWZvcmUgc2hhcmluZyBudW1iZXJzLCBhbmQgYnVpbGQgdGVuc2lvbiBiZWZvcmUgcmV2ZWFsaW5nIHlvdXIgc29sdXRpb24uJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGxhYmVsOiAnVmlzdWFsIENsYXJpdHknLFxuICAgICAgdmFsOiB2aXN1YWxDbGFyaXR5LFxuICAgICAgdGlwOiAnS2VlcCBlYWNoIHNsaWRlIHVuZGVyIDI1IHdvcmRzIHdpdGggb25lIGJpZyB0YWtlYXdheSB2aXN1YWwgc28gbGlzdGVuZXJzIHdhdGNoIHlvdSBpbnN0ZWFkIG9mIHJlYWRpbmcgcGFyYWdyYXBocy4nLFxuICAgIH0sXG4gICAge1xuICAgICAgbGFiZWw6ICdNZXRyaWMgQ3JlZGliaWxpdHknLFxuICAgICAgdmFsOiBtZXRyaWNDcmVkaWJpbGl0eSxcbiAgICAgIHRpcDogJ0Fsd2F5cyBrZWVwIHlvdXIgdmVyaWZpZWQgc3RhdCBvbiBzY3JlZW4gYW5kIGV4cGxhaW4gaG9uZXN0bHkgd2hlcmUgeW91ciBudW1iZXJzIGNhbWUgZnJvbS4nLFxuICAgIH0sXG4gICAge1xuICAgICAgbGFiZWw6ICdQb2lzZSAmIEhvbmVzdHknLFxuICAgICAgdmFsOiBwb2lzZUhvbmVzdHksXG4gICAgICB0aXA6ICdXaGVuIGNoYWxsZW5nZWQgaW4gUSZBLCBwYXVzZSBjYWxtbHksIHZhbGlkYXRlIHRoZSBxdWVzdGlvbiwgYW5kIGFkbWl0IGxpbWl0cyBpbnN0ZWFkIG9mIGJsdWZmaW5nLicsXG4gICAgfSxcbiAgICB7XG4gICAgICBsYWJlbDogJ0NsZWFyIEFzaycsXG4gICAgICB2YWw6IGNsZWFyQXNrLFxuICAgICAgdGlwOiAnU2F2ZSB5b3VyIHNwZWNpZmljIHBpbG90IGFzayBmb3IgdGhlIGZpbmFsIHNsaWRlIGFuZCB0aWUgdGhlIGJ1ZGdldCBkaXJlY3RseSB0byBtZWFzdXJhYmxlIHJlc3VsdHMuJyxcbiAgICB9LFxuICBdO1xuXG4gIGF4ZXMuc29ydCgoYSwgYikgPT4gYS52YWwgLSBiLnZhbCk7XG4gIGNvbnN0IHdlYWtlc3QgPSBheGVzWzBdO1xuXG4gIHJldHVybiB7XG4gICAgc3RvcnlBcmMsXG4gICAgdmlzdWFsQ2xhcml0eSxcbiAgICBtZXRyaWNDcmVkaWJpbGl0eSxcbiAgICBwb2lzZUhvbmVzdHksXG4gICAgY2xlYXJBc2ssXG4gICAgb3ZlcmFsbCxcbiAgICBncmFkZSxcbiAgICBncmFkZUxhYmVsLFxuICAgIGxvd2VzdEF4aXNMYWJlbDogd2Vha2VzdC5sYWJlbCxcbiAgICBjb2FjaGluZ1RpcDpcbiAgICAgIG92ZXJhbGwgPj0gOTJcbiAgICAgICAgPyAnTWFzdGVyZnVsIGV4ZWN1dGl2ZSBwcmVzZW5jZSEgVHJ5IHRoZSBzZWNvbmQgc2NlbmFyaW8gdG8gdGVzdCB5b3VyIHNraWxscyBvbiBhIGJyYW5kLW5ldyBwaXRjaC4nXG4gICAgICAgIDogYEZvY3VzIG5leHQgb24gJHt3ZWFrZXN0LmxhYmVsfTogJHt3ZWFrZXN0LnRpcH1gLFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHsgQ3VydmVFdmFsdWF0aW9uLCBHYW1lUGhhc2UsIFJhZGFyU2NvcmVzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTdGFnZUJhY2tkcm9wUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgYmdSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgcGhhc2U6IEdhbWVQaGFzZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0IGZvciBzdGFnZSBjYW52YXMnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMuYmdJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1nLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvYXVkaXRvcml1bV9zdGFnZS5wbmcnO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi40LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wMTIsXG4gICAgICAgIHZ5OiAtMC4wMDggLSBNYXRoLnJhbmRvbSgpICogMC4wMTUsXG4gICAgICAgIGFscGhhOiAwLjIgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGhhc2UocGhhc2U6IEdhbWVQaGFzZSk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSBwaGFzZTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcikpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcikpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS55ICs9IG0udnkgKiBkdDtcbiAgICAgIGlmIChtLnkgPCAtMC4wNSkge1xuICAgICAgICBtLnkgPSAxLjA1O1xuICAgICAgICBtLnggPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgfVxuICAgICAgaWYgKG0ueCA8IC0wLjA1KSBtLnggPSAxLjA1O1xuICAgICAgaWYgKG0ueCA+IDEuMDUpIG0ueCA9IC0wLjA1O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyBCYXNlIGRlZXAgaW5kaWdvIGJhY2tkcm9wXG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCBoKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzBiMTEyMCcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMTExYzMzJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gQ292ZXItZml0IGdlbmVyYXRlZCBhdWRpdG9yaXVtIHN0YWdlIGlsbHVzdHJhdGlvblxuICAgIGlmICh0aGlzLmJnUmVhZHkgJiYgdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCAvIHRoaXMuYmdJbWcubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdBc3BlY3QgPSB3IC8gaDtcbiAgICAgIGxldCBkcmF3VyA9IHc7XG4gICAgICBsZXQgZHJhd0ggPSBoO1xuICAgICAgbGV0IGRyYXdYID0gMDtcbiAgICAgIGxldCBkcmF3WSA9IDA7XG4gICAgICBpZiAodmlld0FzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgICBkcmF3SCA9IHcgLyBpbWdBc3BlY3Q7XG4gICAgICAgIGRyYXdZID0gKGggLSBkcmF3SCkgKiAwLjQyO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd1cgPSBoICogaW1nQXNwZWN0O1xuICAgICAgICBkcmF3WCA9ICh3IC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gdGhpcy5waGFzZSA9PT0gJ3BoYXNlM19xYScgfHwgdGhpcy5waGFzZSA9PT0gJ3RpdGxlJyA/IDAuODUgOiAwLjQ1O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1nLCBkcmF3WCwgZHJhd1ksIGRyYXdXLCBkcmF3SCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBkYXJrIHJlYWRhYmlsaXR5IHZpZ25ldHRlXG4gICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjQyLCB3ICogMC4xMiwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjc4KTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDExLCAxNywgMzIsIDAuMTgpJyk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgxLCAncmdiYSg3LCAxMSwgMjIsIDAuNzgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHZpZztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBBbmltYXRlZCB3YXJtIGFtYmVyLWdvbGQgYXVkaXRvcml1bSBzcG90bGlnaHRzXG4gICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRoaXMudGltZSAqIDAuNTUpICogdyAqIDAuMDQ7XG4gICAgY29uc3QgZHJhd0JlYW0gPSAob3JpZ2luWDogbnVtYmVyLCB0YXJnZXRYOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpID0+IHtcbiAgICAgIGNvbnN0IGJlYW1HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KG9yaWdpblgsIDAsIHRhcmdldFgsIGggKiAwLjg4KTtcbiAgICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgwLCBjb2xvcik7XG4gICAgICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ1LCAxNzYsIDY1LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGJlYW1HcmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhvcmlnaW5YIC0gMjQsIDApO1xuICAgICAgY3R4LmxpbmVUbyhvcmlnaW5YICsgMjQsIDApO1xuICAgICAgY3R4LmxpbmVUbyh0YXJnZXRYICsgdyAqIDAuMTYsIGggKiAwLjkyKTtcbiAgICAgIGN0eC5saW5lVG8odGFyZ2V0WCAtIHcgKiAwLjE2LCBoICogMC45Mik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH07XG5cbiAgICBjb25zdCBiZWFtQWxwaGEgPSB0aGlzLnBoYXNlID09PSAncGhhc2UzX3FhJyB8fCB0aGlzLnBoYXNlID09PSAndGl0bGUnID8gMC4xNSA6IDAuMDg7XG4gICAgZHJhd0JlYW0odyAqIDAuMjQsIHcgKiAwLjQ0ICsgc3dheSwgYHJnYmEoMjUyLCAyMTEsIDc3LCAke2JlYW1BbHBoYX0pYCk7XG4gICAgZHJhd0JlYW0odyAqIDAuNzYsIHcgKiAwLjU2IC0gc3dheSwgYHJnYmEoMjQ1LCAxNzYsIDY1LCAke2JlYW1BbHBoYX0pYCk7XG5cbiAgICAvLyBGbG9hdGluZyBzcG90bGlnaHQgZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy50aW1lICogMS44ICsgbS5waGFzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjUzLCAyMjQsIDcxLCAkeyhtLmFscGhhICogcHVsc2UpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHcsIG0ueSAqIGgsIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG5cbi8qKlxuICogRHJhd3MgdGhlIGludGVyYWN0aXZlIFBoYXNlIDEgRW5nYWdlbWVudCBDdXJ2ZSBvbiBpdHMgZGVkaWNhdGVkIGNhbnZhcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRyYXdFbmdhZ2VtZW50Q3VydmUoXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIGV2YWxSZXN1bHQ6IEN1cnZlRXZhbHVhdGlvbixcbiAgYW5pbVRpbWU6IG51bWJlclxuKTogdm9pZCB7XG4gIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gIGlmIChyZWN0LndpZHRoIDwgMTAgfHwgcmVjdC5oZWlnaHQgPCAxMCkgcmV0dXJuO1xuXG4gIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICBjb25zdCB3ID0gcmVjdC53aWR0aDtcbiAgY29uc3QgaCA9IHJlY3QuaGVpZ2h0O1xuICBpZiAoY2FudmFzLndpZHRoICE9PSBNYXRoLmZsb29yKHcgKiBkcHIpIHx8IGNhbnZhcy5oZWlnaHQgIT09IE1hdGguZmxvb3IoaCAqIGRwcikpIHtcbiAgICBjYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHcgKiBkcHIpO1xuICAgIGNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKGggKiBkcHIpO1xuICB9XG5cbiAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gIGlmICghY3R4KSByZXR1cm47XG5cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnNjYWxlKGRwciwgZHByKTtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICBjb25zdCBwYWRMID0gNDQ7XG4gIGNvbnN0IHBhZFIgPSAyNjtcbiAgY29uc3QgcGFkVCA9IDI2O1xuICBjb25zdCBwYWRCID0gMzA7XG4gIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoNDAsIHcgLSBwYWRMIC0gcGFkUik7XG4gIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoNDAsIGggLSBwYWRUIC0gcGFkQik7XG5cbiAgLy8gU3VidGxlIGhvcml6b250YWwgZ3JpZCBsaW5lcyAmIFktYXhpcyBsYWJlbHNcbiAgY3R4LmZvbnQgPSAnNzAwIDExcHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICBmb3IgKGNvbnN0IHBjdCBvZiBbMjUsIDUwLCA3NSwgMTAwXSkge1xuICAgIGNvbnN0IHkgPSBwYWRUICsgcGxvdEggKiAoMSAtIHBjdCAvIDEwMCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcGN0ID09PSA1MCA/ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuMjUpJyA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc2V0TGluZURhc2gocGN0ID09PSA1MCA/IFs0LCA0XSA6IFtdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWRMLCB5KTtcbiAgICBjdHgubGluZVRvKHcgLSBwYWRSLCB5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBwY3QgPT09IDUwID8gJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC43NSknIDogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC42NSknO1xuICAgIGN0eC5maWxsVGV4dChgJHtwY3R9JWAsIHBhZEwgLSA3LCB5KTtcbiAgfVxuXG4gIC8vIERhbmdlciB6b25lIGxhYmVsIGZvciBEYXRhIER1bXAgRGlwXG4gIGNvbnN0IGRpcFkgPSBwYWRUICsgcGxvdEggKiAwLjcyO1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC4wNiknO1xuICBjdHguZmlsbFJlY3QocGFkTCwgcGFkVCArIHBsb3RIICogMC41LCBwbG90VywgcGxvdEggKiAwLjUpO1xuICBjdHguZm9udCA9ICc3MDAgMTBweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDExMywgMTMzLCAwLjU1KSc7XG4gIGN0eC5maWxsVGV4dCgnU0xFRVBZIFpPTkUgKDw1MCUpJywgcGFkTCArIDgsIGRpcFkgKyAxMik7XG5cbiAgY29uc3QgcHRzID0gZXZhbFJlc3VsdC5wb2ludHM7XG4gIGlmIChwdHMubGVuZ3RoID09PSAwKSB7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgICByZXR1cm47XG4gIH1cblxuICBjb25zdCBjb29yZHMgPSBwdHMubWFwKChwLCBpKSA9PiB7XG4gICAgY29uc3QgdCA9IHB0cy5sZW5ndGggPT09IDEgPyAwLjUgOiBpIC8gKHB0cy5sZW5ndGggLSAxKTtcbiAgICBjb25zdCB4ID0gcGFkTCArIHQgKiBwbG90VztcbiAgICBjb25zdCB5ID0gcGFkVCArIHBsb3RIICogKDEgLSBNYXRoLm1heCg4LCBNYXRoLm1pbigxMDAsIHAuZW5nYWdlbWVudCkpIC8gMTAwKTtcbiAgICByZXR1cm4geyB4LCB5LCBwb2ludDogcCB9O1xuICB9KTtcblxuICAvLyBTbW9vdGggY3VydmUgcGF0aCBoZWxwZXJcbiAgY29uc3QgdHJhY2VDdXJ2ZSA9ICgpID0+IHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjb29yZHNbMF0ueCwgY29vcmRzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY29vcmRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgY3VyciA9IGNvb3Jkc1tpXTtcbiAgICAgIGNvbnN0IG5leHQgPSBjb29yZHNbaSArIDFdO1xuICAgICAgY29uc3QgbWlkWCA9IChjdXJyLnggKyBuZXh0LngpICogMC41O1xuICAgICAgY3R4LmJlemllckN1cnZlVG8obWlkWCwgY3Vyci55LCBtaWRYLCBuZXh0LnksIG5leHQueCwgbmV4dC55KTtcbiAgICB9XG4gIH07XG5cbiAgLy8gR3JhZGllbnQgYXJlYSBmaWxsIHVuZGVyIGN1cnZlXG4gIHRyYWNlQ3VydmUoKTtcbiAgY3R4LmxpbmVUbyhjb29yZHNbY29vcmRzLmxlbmd0aCAtIDFdLngsIHBhZFQgKyBwbG90SCk7XG4gIGN0eC5saW5lVG8oY29vcmRzWzBdLngsIHBhZFQgKyBwbG90SCk7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbiAgY29uc3QgYXJlYUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgcGFkVCwgMCwgcGFkVCArIHBsb3RIKTtcbiAgaWYgKGV2YWxSZXN1bHQuaGFzRGF0YUR1bXBEaXApIHtcbiAgICBhcmVhR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ1LCAxNzYsIDY1LCAwLjI4KScpO1xuICAgIGFyZWFHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTEsIDExMywgMTMzLCAwLjA0KScpO1xuICB9IGVsc2Uge1xuICAgIGFyZWFHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1MiwgMjExLCAxNTMsIDAuMzIpJyk7XG4gICAgYXJlYUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wMyknKTtcbiAgfVxuICBjdHguZmlsbFN0eWxlID0gYXJlYUdyYWQ7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gTWFpbiBjdXJ2ZSBzdHJva2VcbiAgdHJhY2VDdXJ2ZSgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBldmFsUmVzdWx0Lmhhc0RhdGFEdW1wRGlwID8gJyNmNWIwNDEnIDogJyMzNGQzOTknO1xuICBjdHgubGluZVdpZHRoID0gMztcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIERyYXcgYmVhdCBub2RlcyAmIHRpbWUgdGlja3NcbiAgY29uc3QgcHVsc2UgPSAxICsgMC4xNCAqIE1hdGguc2luKGFuaW1UaW1lICogNCk7XG4gIGNvb3Jkcy5mb3JFYWNoKCh7IHgsIHksIHBvaW50IH0sIGlkeCkgPT4ge1xuICAgIGNvbnN0IGNvbG9yID1cbiAgICAgIHBvaW50LnN0YXR1cyA9PT0gJ2dvb2QnXG4gICAgICAgID8gJyMzNGQzOTknXG4gICAgICAgIDogcG9pbnQuc3RhdHVzID09PSAnd2FybidcbiAgICAgICAgPyAnI2ZjZDM0ZCdcbiAgICAgICAgOiAnI2ZiNzE4NSc7XG5cbiAgICAvLyBPdXRlciBnbG93XG4gICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICBwb2ludC5zdGF0dXMgPT09ICdnb29kJ1xuICAgICAgICA/ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC4yNCknXG4gICAgICAgIDogcG9pbnQuc3RhdHVzID09PSAnd2FybidcbiAgICAgICAgPyAncmdiYSgyNTIsIDIxMSwgNzcsIDAuMjQpJ1xuICAgICAgICA6ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuMjgpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCA5ICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gSW5uZXIgZG90XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHgsIHksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMGIxMTIwJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENhbGxvdXQgYmFkZ2UgYWJvdmUgb3IgYmVsb3cgbm9kZSAoc2tpcCBvbiB2ZXJ5IG5hcnJvdyBwb3J0cmFpdCBjYW52YXNlcyB0byBhdm9pZCBvdmVybGFwKVxuICAgIGlmICh3ID49IDQ2MCkge1xuICAgICAgY29uc3QgbGFiZWxZID0geSA8IHBhZFQgKyAyNiA/IHkgKyAxOCA6IHkgLSAxNDtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSBpZHggPT09IDAgPyAnbGVmdCcgOiBpZHggPT09IGNvb3Jkcy5sZW5ndGggLSAxID8gJ3JpZ2h0JyA6ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LmZpbGxUZXh0KHBvaW50LnRhZywgeCwgbGFiZWxZKTtcbiAgICB9XG5cbiAgICAvLyBYLWF4aXMgYmVhdCBzbG90ICYgdGltZVxuICAgIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKHBvaW50LnRpbWVTZWMgLyA2MCk7XG4gICAgY29uc3Qgc2VjcyA9IFN0cmluZyhwb2ludC50aW1lU2VjICUgNjApLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgIGN0eC5maWxsVGV4dCh3ID49IDQ2MCA/IGAjJHtpZHggKyAxfSAoJHttaW5zfToke3NlY3N9KWAgOiBgIyR7aWR4ICsgMX1gLCB4LCBoIC0gMTApO1xuICB9KTtcblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG4vKipcbiAqIERyYXdzIHRoZSA1LUF4aXMgRXhlY3V0aXZlIFByZXNlbmNlIENvb3JkaW5hdGUgUmFkYXIgUGxvdHRlciBvbiBjYW52YXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkcmF3UmFkYXJQbG90dGVyKFxuICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICBzY29yZXM6IFJhZGFyU2NvcmVzLFxuICByZXZlYWxQcm9ncmVzczogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgaWYgKHJlY3Qud2lkdGggPCAxMCB8fCByZWN0LmhlaWdodCA8IDEwKSByZXR1cm47XG5cbiAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gIGNvbnN0IHcgPSByZWN0LndpZHRoO1xuICBjb25zdCBoID0gcmVjdC5oZWlnaHQ7XG4gIGlmIChjYW52YXMud2lkdGggIT09IE1hdGguZmxvb3IodyAqIGRwcikgfHwgY2FudmFzLmhlaWdodCAhPT0gTWF0aC5mbG9vcihoICogZHByKSkge1xuICAgIGNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodyAqIGRwcik7XG4gICAgY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IoaCAqIGRwcik7XG4gIH1cblxuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybjtcblxuICBjdHguc2F2ZSgpO1xuICBjdHguc2NhbGUoZHByLCBkcHIpO1xuICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgY29uc3QgY3kgPSBoICogMC41MjtcbiAgY29uc3QgbWF4UiA9IE1hdGgubWluKHcgKiAwLjI1LCBoICogMC4zMSk7XG5cbiAgY29uc3QgY29tcGFjdCA9IHcgPCAzODA7XG4gIGNvbnN0IGF4ZXMgPSBbXG4gICAgeyBsYWJlbDogJ1N0b3J5IEFyYycsIHZhbDogc2NvcmVzLnN0b3J5QXJjIH0sXG4gICAgeyBsYWJlbDogY29tcGFjdCA/ICdDbGFyaXR5JyA6ICdWaXN1YWwgQ2xhcml0eScsIHZhbDogc2NvcmVzLnZpc3VhbENsYXJpdHkgfSxcbiAgICB7IGxhYmVsOiAnQ3JlZGliaWxpdHknLCB2YWw6IHNjb3Jlcy5tZXRyaWNDcmVkaWJpbGl0eSB9LFxuICAgIHsgbGFiZWw6IGNvbXBhY3QgPyAnUG9pc2UnIDogJ1BvaXNlICYgSG9uZXN0eScsIHZhbDogc2NvcmVzLnBvaXNlSG9uZXN0eSB9LFxuICAgIHsgbGFiZWw6ICdDbGVhciBBc2snLCB2YWw6IHNjb3Jlcy5jbGVhckFzayB9LFxuICBdO1xuXG4gIGNvbnN0IGNvdW50ID0gYXhlcy5sZW5ndGg7XG4gIGNvbnN0IGFuZ2xlRm9yID0gKGk6IG51bWJlcikgPT4gLU1hdGguUEkgLyAyICsgKGkgKiBNYXRoLlBJICogMikgLyBjb3VudDtcblxuICAvLyBDb25jZW50cmljIHBlbnRhZ29uIGNvb3JkaW5hdGUgcmluZ3MgKDIwLCA0MCwgNjAsIDgwLCAxMDApXG4gIGZvciAobGV0IHJpbmcgPSAxOyByaW5nIDw9IDU7IHJpbmcrKykge1xuICAgIGNvbnN0IHIgPSAobWF4UiAqIHJpbmcpIC8gNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gYW5nbGVGb3IoaSk7XG4gICAgICBjb25zdCBweCA9IGN4ICsgTWF0aC5jb3MoYSkgKiByO1xuICAgICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKGEpICogcjtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJpbmcgPT09IDUgPyAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNDUpJyA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSByaW5nID09PSA1ID8gMS41IDogMTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBOdW1lcmljIHJpbmcgdGljayBvbiB0b3AgYXhpc1xuICAgIGlmIChyaW5nICUgMiA9PT0gMCB8fCByaW5nID09PSA1KSB7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC42NSknO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC5maWxsVGV4dChgJHtyaW5nICogMjB9YCwgY3ggKyA0LCBjeSAtIHIgKyAxMCk7XG4gICAgfVxuICB9XG5cbiAgLy8gQXhpcyBzcG9rZXMgJiBsYWJlbHNcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgY29uc3QgYSA9IGFuZ2xlRm9yKGkpO1xuICAgIGNvbnN0IGV4ID0gY3ggKyBNYXRoLmNvcyhhKSAqIG1heFI7XG4gICAgY29uc3QgZXkgPSBjeSArIE1hdGguc2luKGEpICogbWF4UjtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgY3R4LmxpbmVUbyhleCwgZXkpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBseCA9IGN4ICsgTWF0aC5jb3MoYSkgKiAobWF4UiArIDE4KTtcbiAgICBjb25zdCBseSA9IGN5ICsgTWF0aC5zaW4oYSkgKiAobWF4UiArIDE4KTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhmYWZjJztcbiAgICBjdHgudGV4dEFsaWduID0gTWF0aC5hYnMoTWF0aC5jb3MoYSkpIDwgMC4yID8gJ2NlbnRlcicgOiBNYXRoLmNvcyhhKSA+IDAgPyAnbGVmdCcgOiAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoYXhlc1tpXS5sYWJlbCwgbHgsIGx5IC0gNik7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmNkMzRkJztcbiAgICBjdHguZmlsbFRleHQoYCR7YXhlc1tpXS52YWx9YCwgbHgsIGx5ICsgOCk7XG4gIH1cblxuICAvLyBBbmltYXRlZCBzY29yZSBwb2x5Z29uXG4gIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHJldmVhbFByb2dyZXNzKSksIDMpO1xuICBjb25zdCBwb2x5UHRzID0gYXhlcy5tYXAoKGF4LCBpKSA9PiB7XG4gICAgY29uc3QgYSA9IGFuZ2xlRm9yKGkpO1xuICAgIGNvbnN0IHIgPSAoYXgudmFsIC8gMTAwKSAqIG1heFIgKiBlYXNlO1xuICAgIHJldHVybiB7IHg6IGN4ICsgTWF0aC5jb3MoYSkgKiByLCB5OiBjeSArIE1hdGguc2luKGEpICogciB9O1xuICB9KTtcblxuICBjdHguYmVnaW5QYXRoKCk7XG4gIHBvbHlQdHMuZm9yRWFjaCgocCwgaSkgPT4ge1xuICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHAueCwgcC55KTtcbiAgICBlbHNlIGN0eC5saW5lVG8ocC54LCBwLnkpO1xuICB9KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gIGNvbnN0IHBvbHlHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgNCwgY3gsIGN5LCBtYXhSKTtcbiAgcG9seUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yNSknKTtcbiAgcG9seUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0NSwgMTc2LCA2NSwgMC40NSknKTtcbiAgY3R4LmZpbGxTdHlsZSA9IHBvbHlHcmFkO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZjZDM0ZCc7XG4gIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBWZXJ0ZXggbWFya2Vyc1xuICBwb2x5UHRzLmZvckVhY2goKHApID0+IHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmY2QzNGQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHAueCwgcC55LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMGIxMTIwJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfSk7XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgaW5pdEF1ZGlvLCBpc011dGVkLCBwbGF5U2Z4LCB0b2dnbGVNdXRlLCB1bmxvY2tBbmRTdGFydEJnbSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ09OQ0VQVF9HVUlERVMsIFNDRU5BUklPUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL3NjZW5hcmlvcyc7XG5pbXBvcnQgeyBjb21wdXRlUmFkYXJTY29yZXMsIGV2YWx1YXRlRW5nYWdlbWVudEN1cnZlLCBldmFsdWF0ZVNsaWRlIH0gZnJvbSAnLi9zY29yaW5nJztcbmltcG9ydCB7IGRyYXdFbmdhZ2VtZW50Q3VydmUsIGRyYXdSYWRhclBsb3R0ZXIsIFN0YWdlQmFja2Ryb3BSZW5kZXJlciB9IGZyb20gJy4vc3RhZ2VSZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRHdWlkZSxcbiAgR2FtZVBoYXNlLFxuICBRQVJlc3BvbnNlLFxuICBSYWRhclNjb3JlcyxcbiAgU2F2ZWRQcm9ncmVzcyxcbiAgU2NlbmFyaW8sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdwaXRjaF9hcmNfc3R1ZGlvX3NhdmVfdjEnO1xuXG5jbGFzcyBQaXRjaEFyY1N0dWRpb0FwcCB7XG4gIHByaXZhdGUgYXBwRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhY2tkcm9wOiBTdGFnZUJhY2tkcm9wUmVuZGVyZXI7XG5cbiAgcHJpdmF0ZSBwaGFzZTogR2FtZVBoYXNlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY2VuYXJpb0luZGV4ID0gMDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwO1xuXG4gIC8vIFBoYXNlIDEgc3RhdGVcbiAgcHJpdmF0ZSBiZWF0T3JkZXI6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRCZWF0SW5kZXg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFBoYXNlIDIgc3RhdGVcbiAgcHJpdmF0ZSBzbGlkZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBrZXB0Q2h1bmtzQnlTbGlkZTogTWFwPHN0cmluZywgU2V0PHN0cmluZz4+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHZpc3VhbEJ5U2xpZGU6IE1hcDxzdHJpbmcsICdwYXJhZ3JhcGgnIHwgJ3RhYmxlJyB8ICdjYWxsb3V0Jz4gPSBuZXcgTWFwKCk7XG5cbiAgLy8gUGhhc2UgMyBzdGF0ZVxuICBwcml2YXRlIHFhSW5kZXggPSAwO1xuICBwcml2YXRlIHNodWZmbGVkUmVzcG9uc2VPcmRlcjogTWFwPHN0cmluZywgUUFSZXNwb25zZVtdPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBjaG9zZW5SZXNwb25zZXM6IFFBUmVzcG9uc2VbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZVFhRmVlZGJhY2s6IFFBUmVzcG9uc2UgfCBudWxsID0gbnVsbDtcblxuICAvLyBQaGFzZSA0IHN0YXRlXG4gIHByaXZhdGUgZmluYWxSYWRhcjogUmFkYXJTY29yZXMgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByYWRhclJldmVhbCA9IDA7XG5cbiAgLy8gQ29uY2VwdCBndWlkZSBtb2RhbCBzdGF0ZVxuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHRNb2RhbDogQ29uY2VwdEd1aWRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcblxuICAvLyBTYXZlZCBsaWZldGltZSByZWNvcmRzXG4gIHByaXZhdGUgc2F2ZWQ6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gICAgYmVzdFNjb3Jlczoge30sXG4gICAgY29tcGxldGVkU2NlbmFyaW9zOiBbXSxcbiAgICB0dXRvcmlhbFNlZW46IGZhbHNlLFxuICB9O1xuXG4gIC8vIExvb3Agc3RhdGVcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdFRzID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgY3VydmVDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmFkYXJDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgYXBwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXBwJyk7XG4gICAgY29uc3Qgc3RhZ2VDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgIGlmICghYXBwRWwgfHwgIXN0YWdlQ2FudmFzKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI2FwcCBvciAjc3RhZ2UtY2FudmFzIGluIGluZGV4Lmh0bWwnKTtcbiAgICB9XG4gICAgdGhpcy5hcHBFbCA9IGFwcEVsO1xuICAgIHRoaXMuYmFja2Ryb3AgPSBuZXcgU3RhZ2VCYWNrZHJvcFJlbmRlcmVyKHN0YWdlQ2FudmFzKTtcblxuICAgIHRoaXMucmVzZXRTY2VuYXJpb1J1bigwKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93R2FtZSgpO1xuICAgIHRoaXMuYmluZEdsb2JhbEV2ZW50cygpO1xuICAgIHRoaXMuYm9vdHN0cmFwKCk7XG4gIH1cblxuICBwcml2YXRlIGdldCBzY2VuYXJpbygpOiBTY2VuYXJpbyB7XG4gICAgcmV0dXJuIFNDRU5BUklPU1t0aGlzLnNjZW5hcmlvSW5kZXhdID8/IFNDRU5BUklPU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHZvaWQgaW5pdEF1ZGlvKCk7XG4gICAgdGhpcy5zYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPihTVE9SQUdFX0tFWSwge1xuICAgICAgYmVzdFNjb3Jlczoge30sXG4gICAgICBjb21wbGV0ZWRTY2VuYXJpb3M6IFtdLFxuICAgICAgdHV0b3JpYWxTZWVuOiBmYWxzZSxcbiAgICB9KTtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5sb29wKHRoaXMubGFzdFRzKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEdsb2JhbEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5iYWNrZHJvcC5yZXNpemUoKTtcbiAgICAgIHRoaXMucmVkcmF3SW5saW5lQ2FudmFzZXMoKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgJ3BvaW50ZXJkb3duJyxcbiAgICAgICgpID0+IHtcbiAgICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIH0sXG4gICAgICB7IG9uY2U6IHRydWUgfVxuICAgICk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnICYmIHRoaXMuYWN0aXZlQ29uY2VwdE1vZGFsKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdE1vZGFsID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldFNjZW5hcmlvUnVuKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5hcmlvSW5kZXggPSBpbmRleDtcbiAgICBjb25zdCBzYyA9IHRoaXMuc2NlbmFyaW87XG5cbiAgICB0aGlzLmJlYXRPcmRlciA9IFsuLi5zYy5pbml0aWFsT3JkZXJdO1xuICAgIHRoaXMuc2VsZWN0ZWRCZWF0SW5kZXggPSBudWxsO1xuXG4gICAgdGhpcy5zbGlkZUluZGV4ID0gMDtcbiAgICB0aGlzLmtlcHRDaHVua3NCeVNsaWRlLmNsZWFyKCk7XG4gICAgdGhpcy52aXN1YWxCeVNsaWRlLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBzbGlkZSBvZiBzYy5zbGlkZXMpIHtcbiAgICAgIHRoaXMua2VwdENodW5rc0J5U2xpZGUuc2V0KHNsaWRlLmlkLCBuZXcgU2V0KHNsaWRlLmNodW5rcy5tYXAoKGMpID0+IGMuaWQpKSk7XG4gICAgICB0aGlzLnZpc3VhbEJ5U2xpZGUuc2V0KHNsaWRlLmlkLCAncGFyYWdyYXBoJyk7XG4gICAgfVxuXG4gICAgdGhpcy5xYUluZGV4ID0gMDtcbiAgICB0aGlzLmNob3NlblJlc3BvbnNlcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlUWFGZWVkYmFjayA9IG51bGw7XG4gICAgdGhpcy5zaHVmZmxlZFJlc3BvbnNlT3JkZXIuY2xlYXIoKTtcbiAgICBmb3IgKGxldCBxaSA9IDA7IHFpIDwgc2MucXVlc3Rpb25zLmxlbmd0aDsgcWkrKykge1xuICAgICAgY29uc3QgcSA9IHNjLnF1ZXN0aW9uc1txaV07XG4gICAgICAvLyBEZXRlcm1pbmlzdGljIHZhcmllZCByb3RhdGlvbiBzbyBncm91bmRlZCBpcyBub3QgYWx3YXlzIG9wdGlvbiAjMVxuICAgICAgY29uc3Qgcm90YXRlZCA9IFsuLi5xLnJlc3BvbnNlc107XG4gICAgICBjb25zdCBzaGlmdCA9IChxaSArIDEpICUgcm90YXRlZC5sZW5ndGg7XG4gICAgICBjb25zdCBvcmRlcmVkID0gWy4uLnJvdGF0ZWQuc2xpY2Uoc2hpZnQpLCAuLi5yb3RhdGVkLnNsaWNlKDAsIHNoaWZ0KV07XG4gICAgICB0aGlzLnNodWZmbGVkUmVzcG9uc2VPcmRlci5zZXQocS5pZCwgb3JkZXJlZCk7XG4gICAgfVxuXG4gICAgdGhpcy5maW5hbFJhZGFyID0gbnVsbDtcbiAgICB0aGlzLnJhZGFyUmV2ZWFsID0gMDtcbiAgfVxuXG4gIHByaXZhdGUgc2V0UGhhc2UobmV4dDogR2FtZVBoYXNlLCBzaG93Q29uY2VwdElmTmV3ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSBuZXh0O1xuICAgIHRoaXMuYmFja2Ryb3Auc2V0UGhhc2UobmV4dCk7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0TW9kYWwgPSBudWxsO1xuXG4gICAgaWYgKHNob3dDb25jZXB0SWZOZXcgJiYgQ09OQ0VQVF9HVUlERVNbbmV4dF0gJiYgIXRoaXMuc2VlbkNvbmNlcHRzLmhhcyhuZXh0KSkge1xuICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKG5leHQpO1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0TW9kYWwgPSBDT05DRVBUX0dVSURFU1tuZXh0XTtcbiAgICB9XG5cbiAgICBpZiAobmV4dCA9PT0gJ3BoYXNlNF9yZXN1bHRzJykge1xuICAgICAgdGhpcy5maW5hbGl6ZVJlc3VsdHMoKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluYWxpemVSZXN1bHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjID0gdGhpcy5zY2VuYXJpbztcbiAgICBjb25zdCBjdXJ2ZUV2YWwgPSBldmFsdWF0ZUVuZ2FnZW1lbnRDdXJ2ZShzYy5iZWF0cywgdGhpcy5iZWF0T3JkZXIpO1xuICAgIGNvbnN0IHNsaWRlRXZhbHMgPSBzYy5zbGlkZXMubWFwKChzKSA9PlxuICAgICAgZXZhbHVhdGVTbGlkZShcbiAgICAgICAgcyxcbiAgICAgICAgdGhpcy5rZXB0Q2h1bmtzQnlTbGlkZS5nZXQocy5pZCkgPz8gbmV3IFNldCgpLFxuICAgICAgICB0aGlzLnZpc3VhbEJ5U2xpZGUuZ2V0KHMuaWQpID8/ICdwYXJhZ3JhcGgnXG4gICAgICApXG4gICAgKTtcbiAgICB0aGlzLmZpbmFsUmFkYXIgPSBjb21wdXRlUmFkYXJTY29yZXMoe1xuICAgICAgY3VydmVFdmFsLFxuICAgICAgc2xpZGVFdmFscyxcbiAgICAgIHFhUmVzcG9uc2VzOiB0aGlzLmNob3NlblJlc3BvbnNlcyxcbiAgICB9KTtcbiAgICB0aGlzLnJhZGFyUmV2ZWFsID0gMC4wNTtcbiAgICBwbGF5U2Z4KCdyYWRhcicpO1xuXG4gICAgLy8gU2F2ZSBsaWZldGltZSBiZXN0IHNjb3JlXG4gICAgY29uc3QgcHJldkJlc3QgPSB0aGlzLnNhdmVkLmJlc3RTY29yZXNbc2MuaWRdID8/IDA7XG4gICAgaWYgKHRoaXMuZmluYWxSYWRhci5vdmVyYWxsID4gcHJldkJlc3QpIHtcbiAgICAgIHRoaXMuc2F2ZWQuYmVzdFNjb3Jlc1tzYy5pZF0gPSB0aGlzLmZpbmFsUmFkYXIub3ZlcmFsbDtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnNhdmVkLmNvbXBsZXRlZFNjZW5hcmlvcy5pbmNsdWRlcyhzYy5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZWQuY29tcGxldGVkU2NlbmFyaW9zLnB1c2goc2MuaWQpO1xuICAgIH1cbiAgICB2b2lkIHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgdGhpcy5zYXZlZCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3Qgc2MgPSB0aGlzLnNjZW5hcmlvO1xuICAgIGNvbnN0IGN1cnZlRXZhbCA9IGV2YWx1YXRlRW5nYWdlbWVudEN1cnZlKHNjLmJlYXRzLCB0aGlzLmJlYXRPcmRlcik7XG4gICAgY29uc3QgY3VycmVudFNsaWRlID0gc2Muc2xpZGVzW3RoaXMuc2xpZGVJbmRleF0gPz8gc2Muc2xpZGVzWzBdO1xuICAgIGNvbnN0IHNsaWRlRXZhbCA9IGV2YWx1YXRlU2xpZGUoXG4gICAgICBjdXJyZW50U2xpZGUsXG4gICAgICB0aGlzLmtlcHRDaHVua3NCeVNsaWRlLmdldChjdXJyZW50U2xpZGUuaWQpID8/IG5ldyBTZXQoKSxcbiAgICAgIHRoaXMudmlzdWFsQnlTbGlkZS5nZXQoY3VycmVudFNsaWRlLmlkKSA/PyAncGFyYWdyYXBoJ1xuICAgICk7XG5cbiAgICBjb25zdCBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICd0aXRsZSdcbiAgICAgICAgPyAndGl0bGUnXG4gICAgICAgIDogdGhpcy5waGFzZSA9PT0gJ3BoYXNlNF9yZXN1bHRzJ1xuICAgICAgICA/ICdnYW1lb3ZlcidcbiAgICAgICAgOiAncGxheWluZyc7XG5cbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc2NlbmFyaW9JZDogc2MuaWQsXG4gICAgICBzY29yZTogdGhpcy5maW5hbFJhZGFyID8gdGhpcy5maW5hbFJhZGFyLm92ZXJhbGwgOiBjdXJ2ZUV2YWwuc3RvcnlBcmNTY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHN0b3J5QXJjOiBjdXJ2ZUV2YWwuc3RvcnlBcmNTY29yZSxcbiAgICAgICAgdmlzdWFsQ2xhcml0eTogc2xpZGVFdmFsLmNsYXJpdHlTY29yZSxcbiAgICAgICAgcWFJbmRleDogdGhpcy5xYUluZGV4LFxuICAgICAgICBzbGlkZUluZGV4OiB0aGlzLnNsaWRlSW5kZXgsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93R2FtZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgICAgcGhhc2U6ICd0aXRsZScsXG4gICAgICAgIHNjZW5hcmlvSWQ6IHRoaXMuc2NlbmFyaW8uaWQsXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgc3RvcnlBcmM6IDAsXG4gICAgICAgICAgdmlzdWFsQ2xhcml0eTogMCxcbiAgICAgICAgICBxYUluZGV4OiAwLFxuICAgICAgICAgIHNsaWRlSW5kZXg6IDAsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5iYWNrZHJvcC5yZW5kZXIoKTtcbiAgICAgICAgdGhpcy5yZWRyYXdJbmxpbmVDYW52YXNlcygpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBqdW1wVG9QaGFzZTogKHA6IEdhbWVQaGFzZSkgPT4ge1xuICAgICAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQocCk7XG4gICAgICAgIHRoaXMuc2V0UGhhc2UocCwgZmFsc2UpO1xuICAgICAgfSxcbiAgICB9O1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy5hbmltVGltZSArPSBjbGFtcGVkO1xuICAgIHRoaXMuYmFja2Ryb3AudXBkYXRlKGNsYW1wZWQpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncGhhc2U0X3Jlc3VsdHMnICYmIHRoaXMucmFkYXJSZXZlYWwgPCAxKSB7XG4gICAgICB0aGlzLnJhZGFyUmV2ZWFsID0gTWF0aC5taW4oMSwgdGhpcy5yYWRhclJldmVhbCArIGNsYW1wZWQgKiAxLjM1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAodHM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdFRzID0gdHM7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgdGhpcy5iYWNrZHJvcC5yZW5kZXIoKTtcbiAgICAgIHRoaXMucmVkcmF3SW5saW5lQ2FudmFzZXMoKTtcbiAgICB9XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSByZWRyYXdJbmxpbmVDYW52YXNlcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BoYXNlMV9iZWF0cycgJiYgdGhpcy5jdXJ2ZUNhbnZhcykge1xuICAgICAgY29uc3QgY3VydmVFdmFsID0gZXZhbHVhdGVFbmdhZ2VtZW50Q3VydmUodGhpcy5zY2VuYXJpby5iZWF0cywgdGhpcy5iZWF0T3JkZXIpO1xuICAgICAgZHJhd0VuZ2FnZW1lbnRDdXJ2ZSh0aGlzLmN1cnZlQ2FudmFzLCBjdXJ2ZUV2YWwsIHRoaXMuYW5pbVRpbWUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BoYXNlNF9yZXN1bHRzJyAmJiB0aGlzLnJhZGFyQ2FudmFzICYmIHRoaXMuZmluYWxSYWRhcikge1xuICAgICAgZHJhd1JhZGFyUGxvdHRlcih0aGlzLnJhZGFyQ2FudmFzLCB0aGlzLmZpbmFsUmFkYXIsIHRoaXMucmFkYXJSZXZlYWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVUkoKTogdm9pZCB7XG4gICAgdGhpcy5jdXJ2ZUNhbnZhcyA9IG51bGw7XG4gICAgdGhpcy5yYWRhckNhbnZhcyA9IG51bGw7XG5cbiAgICBsZXQgaHRtbCA9ICcnO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICd0aXRsZScpIHtcbiAgICAgIGh0bWwgKz0gdGhpcy5yZW5kZXJIdWRCYXIoKTtcbiAgICB9XG5cbiAgICBodG1sICs9ICc8ZGl2IGNsYXNzPVwid29ya3NwYWNlXCI+JztcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgaHRtbCArPSB0aGlzLnJlbmRlclRpdGxlU2NyZWVuKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndHV0b3JpYWwnKSB7XG4gICAgICBodG1sICs9IHRoaXMucmVuZGVyVHV0b3JpYWxTY3JlZW4oKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdwaGFzZTFfYmVhdHMnKSB7XG4gICAgICBodG1sICs9IHRoaXMucmVuZGVyUGhhc2UxQmVhdHMoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdwaGFzZTJfc2xpZGVzJykge1xuICAgICAgaHRtbCArPSB0aGlzLnJlbmRlclBoYXNlMlNsaWRlcygpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3BoYXNlM19xYScpIHtcbiAgICAgIGh0bWwgKz0gdGhpcy5yZW5kZXJQaGFzZTNRQSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3BoYXNlNF9yZXN1bHRzJykge1xuICAgICAgaHRtbCArPSB0aGlzLnJlbmRlclBoYXNlNFJlc3VsdHMoKTtcbiAgICB9XG4gICAgaHRtbCArPSAnPC9kaXY+JztcblxuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHRNb2RhbCkge1xuICAgICAgaHRtbCArPSB0aGlzLnJlbmRlckNvbmNlcHRNb2RhbCh0aGlzLmFjdGl2ZUNvbmNlcHRNb2RhbCk7XG4gICAgfVxuXG4gICAgdGhpcy5hcHBFbC5pbm5lckhUTUwgPSBodG1sO1xuXG4gICAgLy8gQmluZCBpbmxpbmUgY2FudmFzIHJlZmVyZW5jZXNcbiAgICB0aGlzLmN1cnZlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N1cnZlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgICB0aGlzLnJhZGFyQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGFyLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcblxuICAgIHRoaXMuYXR0YWNoRXZlbnRMaXN0ZW5lcnMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIHRoaXMucmVkcmF3SW5saW5lQ2FudmFzZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkQmFyKCk6IHN0cmluZyB7XG4gICAgY29uc3QgcGhhc2VzOiB7IGlkOiBHYW1lUGhhc2U7IGxhYmVsOiBzdHJpbmcgfVtdID0gW1xuICAgICAgeyBpZDogJ3BoYXNlMV9iZWF0cycsIGxhYmVsOiAnMS4gU3RvcnkgQXJjJyB9LFxuICAgICAgeyBpZDogJ3BoYXNlMl9zbGlkZXMnLCBsYWJlbDogJzIuIFRyaW0gU2xpZGVzJyB9LFxuICAgICAgeyBpZDogJ3BoYXNlM19xYScsIGxhYmVsOiAnMy4gU3RhZ2UgUSZBJyB9LFxuICAgICAgeyBpZDogJ3BoYXNlNF9yZXN1bHRzJywgbGFiZWw6ICc0LiBSYWRhcicgfSxcbiAgICBdO1xuICAgIGNvbnN0IG9yZGVyID0gWyd0dXRvcmlhbCcsICdwaGFzZTFfYmVhdHMnLCAncGhhc2UyX3NsaWRlcycsICdwaGFzZTNfcWEnLCAncGhhc2U0X3Jlc3VsdHMnXTtcbiAgICBjb25zdCBjdXJySWR4ID0gb3JkZXIuaW5kZXhPZih0aGlzLnBoYXNlKTtcblxuICAgIGNvbnN0IHBpbGxzID0gcGhhc2VzXG4gICAgICAubWFwKChwKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkeCA9IG9yZGVyLmluZGV4T2YocC5pZCk7XG4gICAgICAgIGNvbnN0IGNscyA9IGlkeCA9PT0gY3VycklkeCA/ICdhY3RpdmUnIDogaWR4IDwgY3VycklkeCA/ICdkb25lJyA6ICcnO1xuICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwicGhhc2UtcGlsbCAke2Nsc31cIj4ke3AubGFiZWx9PC9zcGFuPmA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgY29uc3QgaGFzQ29uY2VwdCA9IEJvb2xlYW4oQ09OQ0VQVF9HVUlERVNbdGhpcy5waGFzZV0pO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxoZWFkZXIgY2xhc3M9XCJodWQtYmFyIGludGVyYWN0aXZlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtYnJhbmRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1sb2dvLWRvdFwiPjwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC10aXRsZVwiPlBJVENIIEFSQyBTVFVESU88L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGhhc2UtcGlsbHNcIj4ke3BpbGxzfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWFjdGlvbnNcIj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgaGFzQ29uY2VwdFxuICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLWFjdGlvbj1cIm9wZW4tY29uY2VwdFwiIHRpdGxlPVwiQ29uY2VwdCBHdWlkZVwiPj8gR3VpZGU8L2J1dHRvbj5gXG4gICAgICAgICAgICAgIDogJydcbiAgICAgICAgICB9XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImljb24tYnRuXCIgZGF0YS1hY3Rpb249XCJ0b2dnbGUtbXV0ZVwiIHRpdGxlPVwiVG9nZ2xlIEF1ZGlvXCI+JHtcbiAgICAgICAgICAgIGlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQgT24nXG4gICAgICAgICAgfTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGRhdGEtYWN0aW9uPVwiZ28taG9tZVwiIHRpdGxlPVwiTWFpbiBNZW51XCI+TWVudTwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvaGVhZGVyPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlU2NyZWVuKCk6IHN0cmluZyB7XG4gICAgY29uc3Qgc2NlbmFyaW9DYXJkcyA9IFNDRU5BUklPUy5tYXAoKHNjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gaWR4ID09PSB0aGlzLnNjZW5hcmlvSW5kZXggPyAnc2VsZWN0ZWQnIDogJyc7XG4gICAgICBjb25zdCBiZXN0ID0gdGhpcy5zYXZlZC5iZXN0U2NvcmVzW3NjLmlkXTtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJzY2VuYXJpby1jYXJkICR7c2VsZWN0ZWR9XCIgZGF0YS1hY3Rpb249XCJwaWNrLXNjZW5hcmlvXCIgZGF0YS1pZHg9XCIke2lkeH1cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NlbmFyaW8tY2FyZC10aXRsZVwiPiR7c2MubmFtZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NlbmFyaW8tY2FyZC1kZXNjXCI+JHtzYy5ob29rTWV0cmljfSBcdTIwMjIgJHtzYy5hc2tTdW1tYXJ5fTwvZGl2PlxuICAgICAgICAgICR7YmVzdCA/IGA8ZGl2IGNsYXNzPVwic2NlbmFyaW8tYmVzdFwiPkJlc3QgUmFkYXI6ICR7YmVzdH0vMTAwPC9kaXY+YCA6ICcnfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPHNlY3Rpb24gY2xhc3M9XCJ0aXRsZS1zY3JlZW4gaW50ZXJhY3RpdmVcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYmFkZ2VcIj4zLU1pbnV0ZSBTdG9yeXRlbGxpbmcgJiBFeGVjdXRpdmUgUHJlc2VuY2U8L2Rpdj5cbiAgICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+UElUQ0ggQVJDIFNUVURJTzwvaDE+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJ0aXRsZVwiPlxuICAgICAgICAgICAgRGF0YSBkdW1wcyBwdXQgcm9vbXMgdG8gc2xlZXAuIFNoYXBlIGEgcmVsYXRhYmxlIHN0b3J5IGFyYywgdHJpbSBjbHV0dGVyZWQgODAtd29yZCBzbGlkZXMsIGFuZCBoYW5kbGUgdG91Z2ggYXVkaXRvcml1bSBRJmFtcDtBIHdpdGggY2FsbSBob25lc3R5LlxuICAgICAgICAgIDwvcD5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY2VuYXJpby1waWNrZXJcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY2VuYXJpby1sYWJlbFwiPkNob29zZSBZb3VyIFBpdGNoIFNjZW5hcmlvPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NlbmFyaW8tZ3JpZFwiPiR7c2NlbmFyaW9DYXJkc308L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1jdGEtcm93XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJzdGFydC10dXRvcmlhbFwiPlN0YXJ0IFBpdGNoIFN0dWRpbzwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCIgZGF0YS1hY3Rpb249XCJza2lwLXRvLXBoYXNlMVwiPlNraXAgVHV0b3JpYWw8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGRhdGEtYWN0aW9uPVwidG9nZ2xlLW11dGVcIj4ke1xuICAgICAgICAgICAgICBpc011dGVkKCkgPyAnTXV0ZWQnIDogJ1NvdW5kIE9uJ1xuICAgICAgICAgICAgfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtaGVyby1mcmFtZVwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJ0aXRsZS1oZXJvLWltZ1wiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ZvdW5kZXJfcHJlc2VudGVyLnBuZ1wiIGFsdD1cIkZvdW5kZXIgUHJlc2VudGVyXCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtc3RhdC1zdHJpcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLWNoaXBcIj48c3Ryb25nPjM6MDA8L3N0cm9uZz4gUGl0Y2ggQ2xvY2s8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmktY2hpcFwiPjxzdHJvbmc+NS1BeGlzPC9zdHJvbmc+IFJhZGFyIFNjb3JlPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvc2VjdGlvbj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFNjcmVlbigpOiBzdHJpbmcge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF0gPz8gVFVUT1JJQUxfU1RFUFNbMF07XG4gICAgY29uc3QgZG90cyA9IFRVVE9SSUFMX1NURVBTLm1hcChcbiAgICAgIChfLCBpKSA9PiBgPHNwYW4gY2xhc3M9XCJzdGVwLWRvdCAke2kgPT09IHRoaXMudHV0b3JpYWxTdGVwID8gJ2FjdGl2ZScgOiAnJ31cIj48L3NwYW4+YFxuICAgICkuam9pbignJyk7XG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDE7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGludGVyYWN0aXZlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWF2YXRhclwiPlxuICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ZvdW5kZXJfcHJlc2VudGVyLnBuZ1wiIGFsdD1cIkNvYWNoXCIgLz5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPiR7c3RlcC5raWNrZXJ9PC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtzdGVwLnRpdGxlfTwvaDI+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPiR7c3RlcC5ib2R5fTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2b2NhYi1ib3hcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+JHtzdGVwLnZvY2FiVGVybX06PC9zdHJvbmc+ICR7c3RlcC52b2NhYkRlZmluaXRpb259XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0ZXAtZG90c1wiPiR7ZG90c308L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGdhcDo4cHg7IGZsZXgtd3JhcDp3cmFwO1wiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1naG9zdFwiIGRhdGEtYWN0aW9uPVwic2tpcC10by1waGFzZTFcIj5Ta2lwPC9idXR0b24+XG4gICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPiAwXG4gICAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnlcIiBkYXRhLWFjdGlvbj1cInR1dC1wcmV2XCI+QmFjazwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCIke2lzTGFzdCA/ICdza2lwLXRvLXBoYXNlMScgOiAndHV0LW5leHQnfVwiPlxuICAgICAgICAgICAgICAgICR7aXNMYXN0ID8gYFN0YXJ0ICR7dGhpcy5zY2VuYXJpby5uYW1lfSBcdTIxOTJgIDogJ05leHQgXHUyMTkyJ31cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaGFzZTFCZWF0cygpOiBzdHJpbmcge1xuICAgIGNvbnN0IHNjID0gdGhpcy5zY2VuYXJpbztcbiAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVFbmdhZ2VtZW50Q3VydmUoc2MuYmVhdHMsIHRoaXMuYmVhdE9yZGVyKTtcbiAgICBjb25zdCBiZWF0TWFwID0gbmV3IE1hcChzYy5iZWF0cy5tYXAoKGIpID0+IFtiLmlkLCBiXSkpO1xuICAgIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKGV2YWxSZXMudG90YWxEdXJhdGlvblNlYyAvIDYwKTtcbiAgICBjb25zdCBzZWNzID0gU3RyaW5nKGV2YWxSZXMudG90YWxEdXJhdGlvblNlYyAlIDYwKS5wYWRTdGFydCgyLCAnMCcpO1xuXG4gICAgY29uc3QgYXJjQ2xhc3MgPVxuICAgICAgZXZhbFJlcy5zdG9yeUFyY1Njb3JlID49IDg1ID8gJ2dvb2QnIDogZXZhbFJlcy5zdG9yeUFyY1Njb3JlID49IDYwID8gJ3dhcm4nIDogJ2JhZCc7XG5cbiAgICBjb25zdCBjYXJkcyA9IHRoaXMuYmVhdE9yZGVyXG4gICAgICAubWFwKChpZCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGJlYXQgPSBiZWF0TWFwLmdldChpZCk7XG4gICAgICAgIGNvbnN0IHB0ID0gZXZhbFJlcy5wb2ludHNbaWR4XTtcbiAgICAgICAgaWYgKCFiZWF0IHx8ICFwdCkgcmV0dXJuICcnO1xuICAgICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRCZWF0SW5kZXggPT09IGlkeCA/ICdzZWxlY3RlZCcgOiAnJztcbiAgICAgICAgY29uc3Qgc3RhdHVzQ2xzID0gYHN0YXR1cy0ke3B0LnN0YXR1c31gO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJiZWF0LWNhcmQgJHtzdGF0dXNDbHN9ICR7c2VsZWN0ZWR9XCIgZGF0YS1hY3Rpb249XCJzZWxlY3QtYmVhdFwiIGRhdGEtaWR4PVwiJHtpZHh9XCIgZHJhZ2dhYmxlPVwidHJ1ZVwiIGRhdGEtZHJhZy1pZHg9XCIke2lkeH1cIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiZWF0LXRvcFwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmVhdC1zbG90LW51bVwiPkJlYXQgIyR7aWR4ICsgMX08L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJiZWF0LXRpbWVcIj4wOiR7U3RyaW5nKGJlYXQuZHVyYXRpb25TZWMpLnBhZFN0YXJ0KDIsICcwJyl9PC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJlYXQtbmFtZVwiPiR7YmVhdC50aXRsZX08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJlYXQtZGVzY1wiPiR7YmVhdC5zdW1tYXJ5fTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmVhdC1mb290ZXJcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJiZWF0LXRhZyAke3B0LnN0YXR1c31cIj4ke3B0LnRhZ308L3NwYW4+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJudWRnZS1idG5zXCI+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm51ZGdlLWJ0blwiIGRhdGEtYWN0aW9uPVwibW92ZS1iZWF0XCIgZGF0YS1pZHg9XCIke2lkeH1cIiBkYXRhLWRpcj1cIi0xXCIgJHtcbiAgICAgICAgICAgICAgICAgIGlkeCA9PT0gMCA/ICdkaXNhYmxlZCcgOiAnJ1xuICAgICAgICAgICAgICAgIH0gdGl0bGU9XCJNb3ZlIEVhcmxpZXJcIj5cdTI1QzA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnVkZ2UtYnRuXCIgZGF0YS1hY3Rpb249XCJtb3ZlLWJlYXRcIiBkYXRhLWlkeD1cIiR7aWR4fVwiIGRhdGEtZGlyPVwiMVwiICR7XG4gICAgICAgICAgICAgICAgICBpZHggPT09IHRoaXMuYmVhdE9yZGVyLmxlbmd0aCAtIDEgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICAgICAgICB9IHRpdGxlPVwiTW92ZSBMYXRlclwiPlx1MjVCNjwvYnV0dG9uPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3R1ZGlvLXBhbmVsIGludGVyYWN0aXZlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24taGVhZGVyXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8aDIgY2xhc3M9XCJzZWN0aW9uLXRpdGxlXCI+RW5nYWdlbWVudCBDdXJ2ZSBcdTIwMTQgJHtzYy5uYW1lfTwvaDI+XG4gICAgICAgICAgICAgIDxwIGNsYXNzPVwic2VjdGlvbi1zdWJcIj4ke2V2YWxSZXMuaGVhZGxpbmVGZWVkYmFja308L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWNzLXJvd1wiIHN0eWxlPVwibWFyZ2luLXRvcDowO1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy1waWxsICR7YXJjQ2xhc3N9XCI+U3RvcnkgQXJjOiAke2V2YWxSZXMuc3RvcnlBcmNTY29yZX0vMTAwPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy1waWxsXCI+UGl0Y2ggQ2xvY2s6ICR7bWluc306JHtzZWNzfSAvIDM6MDA8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3VydmUtYm94XCI+XG4gICAgICAgICAgICA8Y2FudmFzIGlkPVwiY3VydmUtY2FudmFzXCI+PC9jYW52YXM+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24taGVhZGVyXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8aDMgY2xhc3M9XCJzZWN0aW9uLXRpdGxlXCIgc3R5bGU9XCJmb250LXNpemU6MTdweDtcIj5TbGlkZSBTb3J0ZXIgKFRhcCAyIENhcmRzIHRvIFN3YXAsIG9yIFVzZSBcdTI1QzAgXHUyNUI2KTwvaDM+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cImZpbmlzaC1waGFzZTFcIj5cbiAgICAgICAgICAgICAgTG9jayBBcmMgXHUyMTkyIFRyaW0gU2xpZGVzXG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmVhdC1ncmlkXCI+JHtjYXJkc308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaGFzZTJTbGlkZXMoKTogc3RyaW5nIHtcbiAgICBjb25zdCBzYyA9IHRoaXMuc2NlbmFyaW87XG4gICAgY29uc3Qgc2xpZGUgPSBzYy5zbGlkZXNbdGhpcy5zbGlkZUluZGV4XSA/PyBzYy5zbGlkZXNbMF07XG4gICAgY29uc3Qga2VwdFNldCA9IHRoaXMua2VwdENodW5rc0J5U2xpZGUuZ2V0KHNsaWRlLmlkKSA/PyBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBjb25zdCB2aXN1YWxJZCA9IHRoaXMudmlzdWFsQnlTbGlkZS5nZXQoc2xpZGUuaWQpID8/ICdwYXJhZ3JhcGgnO1xuICAgIGNvbnN0IGV2YWxSZXMgPSBldmFsdWF0ZVNsaWRlKHNsaWRlLCBrZXB0U2V0LCB2aXN1YWxJZCk7XG4gICAgY29uc3Qgc2VsZWN0ZWRWaXN1YWwgPSBzbGlkZS52aXN1YWxzLmZpbmQoKHYpID0+IHYuaWQgPT09IHZpc3VhbElkKSA/PyBzbGlkZS52aXN1YWxzWzBdO1xuXG4gICAgY29uc3Qgc2NvcmVDb2xvciA9XG4gICAgICBldmFsUmVzLmNsYXJpdHlTY29yZSA+PSA4NSA/ICcjMzRkMzk5JyA6IGV2YWxSZXMuY2xhcml0eVNjb3JlID49IDYwID8gJyNmY2QzNGQnIDogJyNmYjcxODUnO1xuICAgIGNvbnN0IHdvcmRDbGFzcyA9XG4gICAgICBldmFsUmVzLndvcmRDb3VudCA8PSBzbGlkZS50YXJnZXRNYXhXb3JkcyAmJiAhZXZhbFJlcy5taXNzaW5nQ29yZVxuICAgICAgICA/ICdnb29kJ1xuICAgICAgICA6IGV2YWxSZXMud29yZENvdW50IDw9IHNsaWRlLnRhcmdldE1heFdvcmRzICsgMTVcbiAgICAgICAgPyAnd2FybidcbiAgICAgICAgOiAnYmFkJztcblxuICAgIGNvbnN0IGNodW5rSHRtbCA9IHNsaWRlLmNodW5rc1xuICAgICAgLm1hcCgoY2h1bmspID0+IHtcbiAgICAgICAgY29uc3QgaXNLZXB0ID0ga2VwdFNldC5oYXMoY2h1bmsuaWQpO1xuICAgICAgICBjb25zdCBjb3JlV2FybmluZyA9ICFpc0tlcHQgJiYgY2h1bmsuaXNDb3JlID8gJ2NvcmUtd2FybmluZycgOiAnJztcbiAgICAgICAgY29uc3QgYmFkZ2UgPSBpc0tlcHRcbiAgICAgICAgICA/ICdTbmlwIFx1MjcwMidcbiAgICAgICAgICA6IGNodW5rLmlzQ29yZVxuICAgICAgICAgID8gJ0NvcmUgQ3V0ISBSZXN0b3JlJ1xuICAgICAgICAgIDogJ1RyaW1tZWQgXHUyNzEzJztcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2h1bmstYnRuICR7aXNLZXB0ID8gJycgOiAndHJpbW1lZCd9ICR7Y29yZVdhcm5pbmd9XCIgZGF0YS1hY3Rpb249XCJ0b2dnbGUtY2h1bmtcIiBkYXRhLWNodW5rLWlkPVwiJHtjaHVuay5pZH1cIj5cbiAgICAgICAgICAgIDxzcGFuPiR7Y2h1bmsudGV4dH08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNodW5rLWJhZGdlXCI+JHtiYWRnZX08L3NwYW4+XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgY29uc3QgdmlzdWFsSHRtbCA9IHNsaWRlLnZpc3VhbHNcbiAgICAgIC5tYXAoKHYpID0+IHtcbiAgICAgICAgY29uc3Qgc2VsID0gdi5pZCA9PT0gdmlzdWFsSWQgPyAnc2VsZWN0ZWQnIDogJyc7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInZpc3VhbC1vcHQgJHtzZWx9XCIgZGF0YS1hY3Rpb249XCJwaWNrLXZpc3VhbFwiIGRhdGEtdmlzdWFsLWlkPVwiJHt2LmlkfVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ2aXN1YWwtb3B0LXRpdGxlXCI+JHt2LmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidmlzdWFsLW9wdC1zdWJcIj4ke3Yuc3VidGl0bGV9PC9zcGFuPlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IGFjdGl2ZVRleHRQcmV2aWV3ID0gc2xpZGUuY2h1bmtzXG4gICAgICAuZmlsdGVyKChjKSA9PiBrZXB0U2V0LmhhcyhjLmlkKSlcbiAgICAgIC5tYXAoKGMpID0+IGMudGV4dClcbiAgICAgIC5qb2luKCcgJyk7XG5cbiAgICBjb25zdCBpc0xhc3RTbGlkZSA9IHRoaXMuc2xpZGVJbmRleCA9PT0gc2Muc2xpZGVzLmxlbmd0aCAtIDE7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0dWRpby1wYW5lbCBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0aW9uLWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwic2VjdGlvbi10aXRsZVwiPlNsaWRlLVRyaW1taW5nIFN0dWRpbyAoJHtzbGlkZS5zbGlkZU51bWJlcn0gb2YgJHtzYy5zbGlkZXMubGVuZ3RofSk8L2gyPlxuICAgICAgICAgICAgICA8cCBjbGFzcz1cInNlY3Rpb24tc3ViXCI+JHtldmFsUmVzLmZlZWRiYWNrfTwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpY3Mtcm93XCIgc3R5bGU9XCJtYXJnaW4tdG9wOjA7XCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLXBpbGwgJHt3b3JkQ2xhc3N9XCI+V29yZHM6ICR7ZXZhbFJlcy53b3JkQ291bnR9IChUYXJnZXQgXHUyMjY0ICR7c2xpZGUudGFyZ2V0TWF4V29yZHN9KTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtcGlsbCAke2V2YWxSZXMuY2xhcml0eVNjb3JlID49IDg1ID8gJ2dvb2QnIDogJ3dhcm4nfVwiPkNsYXJpdHk6ICR7ZXZhbFJlcy5jbGFyaXR5U2NvcmV9JTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRyaW0tbGF5b3V0XCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NlbmFyaW8tbGFiZWxcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206NnB4O1wiPjEuIFRhcCBDbHV0dGVyIFNlbnRlbmNlcyB0byBTbmlwIFRoZW0gT3V0PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaHVuay1saXN0XCI+JHtjaHVua0h0bWx9PC9kaXY+XG5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjZW5hcmlvLWxhYmVsXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjEycHg7XCI+Mi4gUGljayBhIEJhY2stUm93IFZpc3VhbCBMYXlvdXQ8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInZpc3VhbC1waWNrZXJcIj4ke3Zpc3VhbEh0bWx9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjZW5hcmlvLWxhYmVsXCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjZweDtcIj5MaXZlIEF1ZGl0b3JpdW0gU2NyZWVuIFByZXZpZXc8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlLXByZXZpZXctc2NyZWVuXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlLXByZXZpZXcta2lja2VyXCI+JHtzbGlkZS5raWNrZXJ9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGgzIGNsYXNzPVwic2xpZGUtcHJldmlldy1oZWFkbGluZVwiPiR7c2xpZGUuaGVhZGxpbmV9PC9oMz5cbiAgICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgICAgdmlzdWFsSWQgPT09ICdjYWxsb3V0J1xuICAgICAgICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwic2xpZGUtaGVyby1zdGF0XCI+JHtzZWxlY3RlZFZpc3VhbC5wcmV2aWV3U3RhdH08L2Rpdj5gXG4gICAgICAgICAgICAgICAgICAgIDogYDxkaXYgY2xhc3M9XCJtaW5pLWNoaXBcIiBzdHlsZT1cImFsaWduLXNlbGY6ZmxleC1zdGFydDtcIj5MYXlvdXQ6IDxzdHJvbmc+JHtzZWxlY3RlZFZpc3VhbC5wcmV2aWV3U3RhdH08L3N0cm9uZz48L2Rpdj5gXG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZS1wcmV2aWV3LWJvZHlcIj5cbiAgICAgICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgICAgIGFjdGl2ZVRleHRQcmV2aWV3IHx8XG4gICAgICAgICAgICAgICAgICAgICc8ZW0+U2xpZGUgaXMgZW1wdHlcdTIwMTR0YXAgYSBjb3JlIGluc2lnaHQgb24gdGhlIGxlZnQgdG8gcmVzdG9yZSBpdCE8L2VtPidcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6MTJweDtcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjsgZm9udC1mYW1pbHk6dmFyKC0tZm9udC1kaXNwbGF5KTsgZm9udC1zaXplOjEzcHg7IG1hcmdpbi1ib3R0b206NXB4O1wiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4+VmlzdWFsIENsYXJpdHkgTWV0ZXI8L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBzdHlsZT1cImNvbG9yOiR7c2NvcmVDb2xvcn07XCI+JHtldmFsUmVzLmNsYXJpdHlTY29yZX0vMTAwPC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci10cmFja1wiPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7ZXZhbFJlcy5jbGFyaXR5U2NvcmV9JTsgYmFja2dyb3VuZDoke3Njb3JlQ29sb3J9O1wiPjwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYWN0aW9uLWZvb3RlclwiIHN0eWxlPVwibWFyZ2luLXRvcDoxNHB4O1wiPlxuICAgICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgICB0aGlzLnNsaWRlSW5kZXggPiAwXG4gICAgICAgICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwicHJldi1zbGlkZVwiPlx1MjE5MCBQcmV2IFNsaWRlPC9idXR0b24+YFxuICAgICAgICAgICAgICAgICAgICA6IGA8c3Bhbj48L3NwYW4+YFxuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCIke2lzTGFzdFNsaWRlID8gJ2ZpbmlzaC1waGFzZTInIDogJ25leHQtc2xpZGUnfVwiPlxuICAgICAgICAgICAgICAgICAgJHtpc0xhc3RTbGlkZSA/ICdTdGVwIE9udG8gU3RhZ2UgXHUyMTkyJyA6ICdOZXh0IFNsaWRlIFx1MjE5Mid9XG4gICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGhhc2UzUUEoKTogc3RyaW5nIHtcbiAgICBjb25zdCBzYyA9IHRoaXMuc2NlbmFyaW87XG4gICAgY29uc3QgcSA9IHNjLnF1ZXN0aW9uc1t0aGlzLnFhSW5kZXhdID8/IHNjLnF1ZXN0aW9uc1swXTtcbiAgICBjb25zdCBvcHRpb25zID0gdGhpcy5zaHVmZmxlZFJlc3BvbnNlT3JkZXIuZ2V0KHEuaWQpID8/IHEucmVzcG9uc2VzO1xuICAgIGNvbnN0IGlzTGFzdFEgPSB0aGlzLnFhSW5kZXggPT09IHNjLnF1ZXN0aW9ucy5sZW5ndGggLSAxO1xuXG4gICAgY29uc3QgY2hvaWNlc0h0bWwgPSBvcHRpb25zXG4gICAgICAubWFwKChvcHQpID0+IHtcbiAgICAgICAgbGV0IGNscyA9ICcnO1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVRYUZlZWRiYWNrKSB7XG4gICAgICAgICAgaWYgKG9wdC5pZCA9PT0gdGhpcy5hY3RpdmVRYUZlZWRiYWNrLmlkKSB7XG4gICAgICAgICAgICBjbHMgPSBvcHQuc3R5bGUgPT09ICdncm91bmRlZCcgPyAnY2hvc2VuLWdvb2QnIDogJ2Nob3Nlbi1iYWQnO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJxYS1jaG9pY2UgJHtjbHN9XCIgZGF0YS1hY3Rpb249XCJjaG9vc2UtcWFcIiBkYXRhLXJlc3AtaWQ9XCIke29wdC5pZH1cIiAke1xuICAgICAgICAgICAgdGhpcy5hY3RpdmVRYUZlZWRiYWNrID8gJ2Rpc2FibGVkJyA6ICcnXG4gICAgICAgICAgfT5cbiAgICAgICAgICAgIFwiJHtvcHQudGV4dH1cIlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3R1ZGlvLXBhbmVsIGludGVyYWN0aXZlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24taGVhZGVyXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8aDIgY2xhc3M9XCJzZWN0aW9uLXRpdGxlXCI+QXVkaXRvcml1bSBTdGFnZSBcdTIwMTQgVG91Z2ggUSZhbXA7QSAoJHt0aGlzLnFhSW5kZXggKyAxfSBvZiAke3NjLnF1ZXN0aW9ucy5sZW5ndGh9KTwvaDI+XG4gICAgICAgICAgICAgIDxwIGNsYXNzPVwic2VjdGlvbi1zdWJcIj5Zb3VyIDM6MDAgcGl0Y2ggaXMgY29tcGxldGUhIFN0YXkgY2FsbSwgaG9uZXN0LCBhbmQgZ3JvdW5kZWQgYXMgcGFuZWxpc3RzIGNoYWxsZW5nZSB5b3VyIHBsYW4uPC9wPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy1waWxsIHdhcm5cIj5Ub3BpYzogJHtxLnRvcGljVGFnfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJxYS1sYXlvdXRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGFnZS1jYXN0LWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsaXN0LWZyYW1lXCI+XG4gICAgICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9wYW5lbGlzdF8ke3EucGFuZWxpc3RJbmRleH0ucG5nXCIgYWx0PVwiJHtxLnBhbmVsaXN0TmFtZX1cIiAvPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWxpc3QtbmFtZVwiPiR7cS5wYW5lbGlzdE5hbWV9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsaXN0LXJvbGVcIj4ke3EucGFuZWxpc3RSb2xlfTwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInF1ZXN0aW9uLWJ1YmJsZVwiPlwiJHtxLnF1ZXN0aW9ufVwiPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjZW5hcmlvLWxhYmVsXCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjhweDtcIj5DaG9vc2UgWW91ciBTdGFnZSBSZXNwb25zZTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicWEtb3B0aW9uc1wiPiR7Y2hvaWNlc0h0bWx9PC9kaXY+XG5cbiAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICB0aGlzLmFjdGl2ZVFhRmVlZGJhY2tcbiAgICAgICAgICAgICAgICAgID8gYFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJxYS1mZWVkYmFja1wiPlxuICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtZmFtaWx5OnZhcigtLWZvbnQtZGlzcGxheSk7IGNvbG9yOiR7XG4gICAgICAgICAgICAgICAgICAgIHRoaXMuYWN0aXZlUWFGZWVkYmFjay5zdHlsZSA9PT0gJ2dyb3VuZGVkJ1xuICAgICAgICAgICAgICAgICAgICAgID8gJ3ZhcigtLWFjY2VudC1lbWVyYWxkKSdcbiAgICAgICAgICAgICAgICAgICAgICA6ICd2YXIoLS1hY2NlbnQtZ29sZCknXG4gICAgICAgICAgICAgICAgICB9OyBtYXJnaW4tYm90dG9tOjRweDtcIj5cbiAgICAgICAgICAgICAgICAgICAgJHt0aGlzLmFjdGl2ZVFhRmVlZGJhY2suYXVkaWVuY2VSZWFjdGlvbn1cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImNvbG9yOnZhcigtLXRleHQtbXV0ZWQpO1wiPiR7dGhpcy5hY3RpdmVRYUZlZWRiYWNrLmNvYWNoTm90ZX08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjEwcHg7IGRpc3BsYXk6ZmxleDsganVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJuZXh0LXFhXCI+XG4gICAgICAgICAgICAgICAgICAgICAgJHtpc0xhc3RRID8gJ1ZpZXcgUmFkYXIgU2NvcmUgXHUyMTkyJyA6ICdOZXh0IFF1ZXN0aW9uIFx1MjE5Mid9XG4gICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIGBcbiAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGhhc2U0UmVzdWx0cygpOiBzdHJpbmcge1xuICAgIGNvbnN0IHNjID0gdGhpcy5zY2VuYXJpbztcbiAgICBjb25zdCByID0gdGhpcy5maW5hbFJhZGFyO1xuICAgIGlmICghcikgcmV0dXJuICcnO1xuXG4gICAgY29uc3Qgb3RoZXJJZHggPSAodGhpcy5zY2VuYXJpb0luZGV4ICsgMSkgJSBTQ0VOQVJJT1MubGVuZ3RoO1xuICAgIGNvbnN0IG90aGVyU2NlbmFyaW8gPSBTQ0VOQVJJT1Nbb3RoZXJJZHhdO1xuXG4gICAgY29uc3QgYXhpc1Jvd3MgPSBbXG4gICAgICB7IGxhYmVsOiAnU3RvcnkgQXJjJywgdmFsOiByLnN0b3J5QXJjIH0sXG4gICAgICB7IGxhYmVsOiAnVmlzdWFsIENsYXJpdHknLCB2YWw6IHIudmlzdWFsQ2xhcml0eSB9LFxuICAgICAgeyBsYWJlbDogJ01ldHJpYyBDcmVkaWJpbGl0eScsIHZhbDogci5tZXRyaWNDcmVkaWJpbGl0eSB9LFxuICAgICAgeyBsYWJlbDogJ1BvaXNlICYgSG9uZXN0eScsIHZhbDogci5wb2lzZUhvbmVzdHkgfSxcbiAgICAgIHsgbGFiZWw6ICdDbGVhciBBc2snLCB2YWw6IHIuY2xlYXJBc2sgfSxcbiAgICBdXG4gICAgICAubWFwKFxuICAgICAgICAoYXgpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJheGlzLXJvd1wiPlxuICAgICAgICA8c3BhbiBzdHlsZT1cIm1pbi13aWR0aDoxMzJweDsgZm9udC1mYW1pbHk6dmFyKC0tZm9udC1kaXNwbGF5KTtcIj4ke2F4LmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImF4aXMtYmFyLWJnXCI+PGRpdiBjbGFzcz1cImF4aXMtYmFyLWZnXCIgc3R5bGU9XCJ3aWR0aDoke2F4LnZhbH0lO1wiPjwvZGl2PjwvZGl2PlxuICAgICAgICA8c3BhbiBzdHlsZT1cIm1pbi13aWR0aDozNHB4OyB0ZXh0LWFsaWduOnJpZ2h0OyBmb250LWZhbWlseTp2YXIoLS1mb250LWRpc3BsYXkpOyBjb2xvcjp2YXIoLS1hY2NlbnQtZ29sZCk7XCI+JHtheC52YWx9PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgYFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdHVkaW8tcGFuZWwgaW50ZXJhY3RpdmVcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdGlvbi1oZWFkZXJcIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cInNlY3Rpb24tdGl0bGVcIj5FeGVjdXRpdmUgUHJlc2VuY2UgUmFkYXIgXHUyMDE0ICR7c2MubmFtZX08L2gyPlxuICAgICAgICAgICAgICA8cCBjbGFzcz1cInNlY3Rpb24tc3ViXCI+WW91ciA1LWF4aXMgcGl0Y2ggcGVyZm9ybWFuY2UgcGxvdHRlZCBvbiB0aGUgQ29vcmRpbmF0ZSBSYWRhci48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLXBpbGwgZ29vZFwiPk92ZXJhbGwgU2NvcmU6ICR7ci5vdmVyYWxsfS8xMDA8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVzdWx0cy1sYXlvdXRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyYWRhci13cmFwXCI+XG4gICAgICAgICAgICAgIDxjYW52YXMgaWQ9XCJyYWRhci1jYW52YXNcIj48L2NhbnZhcz5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3JhZGUtYmFubmVyXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdyYWRlLWxldHRlclwiPiR7ci5ncmFkZX08L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtZmFtaWx5OnZhcigtLWZvbnQtZGlzcGxheSk7IGZvbnQtc2l6ZToyMHB4OyBjb2xvcjp2YXIoLS10ZXh0LW1haW4pO1wiPiR7ci5ncmFkZUxhYmVsfTwvZGl2PlxuICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4OyBjb2xvcjp2YXIoLS10ZXh0LW11dGVkKTtcIj5CZXN0IG9uICR7c2MubmFtZX06ICR7XG4gICAgICAgICAgICAgICAgICAgIHRoaXMuc2F2ZWQuYmVzdFNjb3Jlc1tzYy5pZF0gPz8gci5vdmVyYWxsXG4gICAgICAgICAgICAgICAgICB9LzEwMDwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYXhpcy1saXN0XCI+JHtheGlzUm93c308L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29hY2gtdGlwLWJveFwiPlxuICAgICAgICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJmb250LWZhbWlseTp2YXIoLS1mb250LWRpc3BsYXkpOyBjb2xvcjp2YXIoLS1hY2NlbnQtdGVhbCk7XCI+Q29hY2ggTmV4dCBTdGVwOjwvc3Ryb25nPlxuICAgICAgICAgICAgICAgICR7ci5jb2FjaGluZ1RpcH1cbiAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZ2FwOjEwcHg7IGZsZXgtd3JhcDp3cmFwO1wiPlxuICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwicmVwbGF5LXNhbWVcIj5SZXBsYXkgJHtzYy5uYW1lfTwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cInBsYXktb3RoZXJcIiBkYXRhLWlkeD1cIiR7b3RoZXJJZHh9XCI+XG4gICAgICAgICAgICAgICAgICBUcnkgJHtvdGhlclNjZW5hcmlvLm5hbWV9IFx1MjE5MlxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvbmNlcHRNb2RhbChndWlkZTogQ29uY2VwdEd1aWRlKTogc3RyaW5nIHtcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCIgZGF0YS1hY3Rpb249XCJjbG9zZS1jb25jZXB0LWJhY2tkcm9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGludGVyYWN0aXZlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWF2YXRhclwiPlxuICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ZvdW5kZXJfcHJlc2VudGVyLnBuZ1wiIGFsdD1cIlBpdGNoIENvYWNoXCIgLz5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPiR7Z3VpZGUua2lja2VyfTwvZGl2PlxuICAgICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7Z3VpZGUudGl0bGV9PC9oMj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtndWlkZS5ib2R5fTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2b2NhYi1ib3hcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+JHtndWlkZS52b2NhYlRlcm19Ojwvc3Ryb25nPiAke2d1aWRlLnZvY2FiRGVmaW5pdGlvbn1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCIgc3R5bGU9XCJqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJjbG9zZS1jb25jZXB0XCI+R290IEl0ITwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIGF0dGFjaEV2ZW50TGlzdGVuZXJzKCk6IHZvaWQge1xuICAgIC8vIERyYWctYW5kLWRyb3Agc3VwcG9ydCBmb3IgQmVhdCBTZXF1ZW5jZXIgb24gZGVza3RvcFxuICAgIGxldCBkcmFnZ2VkSWR4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICB0aGlzLmFwcEVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1kcmFnLWlkeF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ3N0YXJ0JywgKCkgPT4ge1xuICAgICAgICBkcmFnZ2VkSWR4ID0gTnVtYmVyKGVsLmRhdGFzZXQuZHJhZ0lkeCk7XG4gICAgICB9KTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdvdmVyJywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdkcm9wJywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBjb25zdCB0YXJnZXRJZHggPSBOdW1iZXIoZWwuZGF0YXNldC5kcmFnSWR4KTtcbiAgICAgICAgaWYgKGRyYWdnZWRJZHggIT09IG51bGwgJiYgZHJhZ2dlZElkeCAhPT0gdGFyZ2V0SWR4KSB7XG4gICAgICAgICAgdGhpcy5zd2FwQmVhdHMoZHJhZ2dlZElkeCwgdGFyZ2V0SWR4KTtcbiAgICAgICAgfVxuICAgICAgICBkcmFnZ2VkSWR4ID0gbnVsbDtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xpY2sgLyB0YXAgZGVsZWdhdGlvblxuICAgIHRoaXMuYXBwRWwub25jbGljayA9IChlOiBNb3VzZUV2ZW50KSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXQgPSAoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQgfCBudWxsKT8uY2xvc2VzdDxIVE1MRWxlbWVudD4oJ1tkYXRhLWFjdGlvbl0nKTtcbiAgICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgICBjb25zdCBhY3Rpb24gPSB0YXJnZXQuZGF0YXNldC5hY3Rpb247XG4gICAgICBpZiAoIWFjdGlvbikgcmV0dXJuO1xuXG4gICAgICBpZiAoYWN0aW9uID09PSAndG9nZ2xlLW11dGUnKSB7XG4gICAgICAgIHRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChhY3Rpb24gPT09ICdnby1ob21lJykge1xuICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNldFBoYXNlKCd0aXRsZScsIGZhbHNlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAnb3Blbi1jb25jZXB0Jykge1xuICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICBjb25zdCBndWlkZSA9IENPTkNFUFRfR1VJREVTW3RoaXMucGhhc2VdO1xuICAgICAgICBpZiAoZ3VpZGUpIHtcbiAgICAgICAgICB0aGlzLmFjdGl2ZUNvbmNlcHRNb2RhbCA9IGd1aWRlO1xuICAgICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChhY3Rpb24gPT09ICdjbG9zZS1jb25jZXB0Jykge1xuICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmFjdGl2ZUNvbmNlcHRNb2RhbCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAnY2xvc2UtY29uY2VwdC1iYWNrZHJvcCcgJiYgZS50YXJnZXQgPT09IHRhcmdldCkge1xuICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmFjdGl2ZUNvbmNlcHRNb2RhbCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAncGljay1zY2VuYXJpbycpIHtcbiAgICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKHRhcmdldC5kYXRhc2V0LmlkeCA/PyAwKTtcbiAgICAgICAgdGhpcy5yZXNldFNjZW5hcmlvUnVuKGlkeCk7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAnc3RhcnQtdHV0b3JpYWwnKSB7XG4gICAgICAgIHBsYXlTZngoJ2NoaW1lJyk7XG4gICAgICAgIHRoaXMucmVzZXRTY2VuYXJpb1J1bih0aGlzLnNjZW5hcmlvSW5kZXgpO1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICAgIHRoaXMuc2V0UGhhc2UoJ3R1dG9yaWFsJywgZmFsc2UpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChhY3Rpb24gPT09ICd0dXQtcHJldicpIHtcbiAgICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBNYXRoLm1heCgwLCB0aGlzLnR1dG9yaWFsU3RlcCAtIDEpO1xuICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGFjdGlvbiA9PT0gJ3R1dC1uZXh0Jykge1xuICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IE1hdGgubWluKFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEsIHRoaXMudHV0b3JpYWxTdGVwICsgMSk7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAnc2tpcC10by1waGFzZTEnKSB7XG4gICAgICAgIHBsYXlTZngoJ2NoaW1lJyk7XG4gICAgICAgIHRoaXMuc2F2ZWQudHV0b3JpYWxTZWVuID0gdHJ1ZTtcbiAgICAgICAgdm9pZCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHRoaXMuc2F2ZWQpO1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMucmVzZXRTY2VuYXJpb1J1bih0aGlzLnNjZW5hcmlvSW5kZXgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2V0UGhhc2UoJ3BoYXNlMV9iZWF0cycsIHRydWUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChhY3Rpb24gPT09ICdtb3ZlLWJlYXQnKSB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcih0YXJnZXQuZGF0YXNldC5pZHggPz8gMCk7XG4gICAgICAgIGNvbnN0IGRpciA9IE51bWJlcih0YXJnZXQuZGF0YXNldC5kaXIgPz8gMCk7XG4gICAgICAgIGNvbnN0IG5leHRJZHggPSBpZHggKyBkaXI7XG4gICAgICAgIGlmIChuZXh0SWR4ID49IDAgJiYgbmV4dElkeCA8IHRoaXMuYmVhdE9yZGVyLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMuc3dhcEJlYXRzKGlkeCwgbmV4dElkeCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAnc2VsZWN0LWJlYXQnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcih0YXJnZXQuZGF0YXNldC5pZHggPz8gMCk7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkQmVhdEluZGV4ID09PSBudWxsKSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZEJlYXRJbmRleCA9IGlkeDtcbiAgICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNlbGVjdGVkQmVhdEluZGV4ID09PSBpZHgpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQmVhdEluZGV4ID0gbnVsbDtcbiAgICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnN3YXBCZWF0cyh0aGlzLnNlbGVjdGVkQmVhdEluZGV4LCBpZHgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGFjdGlvbiA9PT0gJ2ZpbmlzaC1waGFzZTEnKSB7XG4gICAgICAgIHBsYXlTZngoJ2NoaW1lJyk7XG4gICAgICAgIHRoaXMuc2xpZGVJbmRleCA9IDA7XG4gICAgICAgIHRoaXMuc2V0UGhhc2UoJ3BoYXNlMl9zbGlkZXMnLCB0cnVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAndG9nZ2xlLWNodW5rJykge1xuICAgICAgICBjb25zdCBjaHVua0lkID0gdGFyZ2V0LmRhdGFzZXQuY2h1bmtJZDtcbiAgICAgICAgaWYgKCFjaHVua0lkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNsaWRlID0gdGhpcy5zY2VuYXJpby5zbGlkZXNbdGhpcy5zbGlkZUluZGV4XTtcbiAgICAgICAgY29uc3Qga2VwdCA9IHRoaXMua2VwdENodW5rc0J5U2xpZGUuZ2V0KHNsaWRlLmlkKTtcbiAgICAgICAgaWYgKCFrZXB0KSByZXR1cm47XG4gICAgICAgIGNvbnN0IGNodW5rID0gc2xpZGUuY2h1bmtzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNodW5rSWQpO1xuICAgICAgICBpZiAoa2VwdC5oYXMoY2h1bmtJZCkpIHtcbiAgICAgICAgICBrZXB0LmRlbGV0ZShjaHVua0lkKTtcbiAgICAgICAgICBwbGF5U2Z4KGNodW5rPy5pc0NvcmUgPyAnZGlwJyA6ICdzbmlwJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAga2VwdC5hZGQoY2h1bmtJZCk7XG4gICAgICAgICAgcGxheVNmeCgnc25hcCcpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAncGljay12aXN1YWwnKSB7XG4gICAgICAgIGNvbnN0IHZpZCA9IHRhcmdldC5kYXRhc2V0LnZpc3VhbElkIGFzICdwYXJhZ3JhcGgnIHwgJ3RhYmxlJyB8ICdjYWxsb3V0JyB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKCF2aWQpIHJldHVybjtcbiAgICAgICAgY29uc3Qgc2xpZGUgPSB0aGlzLnNjZW5hcmlvLnNsaWRlc1t0aGlzLnNsaWRlSW5kZXhdO1xuICAgICAgICB0aGlzLnZpc3VhbEJ5U2xpZGUuc2V0KHNsaWRlLmlkLCB2aWQpO1xuICAgICAgICBwbGF5U2Z4KHZpZCA9PT0gJ2NhbGxvdXQnID8gJ2NoaW1lJyA6ICdjbGljaycpO1xuICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGFjdGlvbiA9PT0gJ3ByZXYtc2xpZGUnKSB7XG4gICAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2xpZGVJbmRleCA9IE1hdGgubWF4KDAsIHRoaXMuc2xpZGVJbmRleCAtIDEpO1xuICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGFjdGlvbiA9PT0gJ25leHQtc2xpZGUnKSB7XG4gICAgICAgIHBsYXlTZngoJ3NuYXAnKTtcbiAgICAgICAgdGhpcy5zbGlkZUluZGV4ID0gTWF0aC5taW4odGhpcy5zY2VuYXJpby5zbGlkZXMubGVuZ3RoIC0gMSwgdGhpcy5zbGlkZUluZGV4ICsgMSk7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAnZmluaXNoLXBoYXNlMicpIHtcbiAgICAgICAgcGxheVNmeCgnY2hpbWUnKTtcbiAgICAgICAgdGhpcy5xYUluZGV4ID0gMDtcbiAgICAgICAgdGhpcy5jaG9zZW5SZXNwb25zZXMgPSBbXTtcbiAgICAgICAgdGhpcy5hY3RpdmVRYUZlZWRiYWNrID0gbnVsbDtcbiAgICAgICAgdGhpcy5zZXRQaGFzZSgncGhhc2UzX3FhJywgdHJ1ZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGFjdGlvbiA9PT0gJ2Nob29zZS1xYScpIHtcbiAgICAgICAgaWYgKHRoaXMuYWN0aXZlUWFGZWVkYmFjaykgcmV0dXJuO1xuICAgICAgICBjb25zdCByZXNwSWQgPSB0YXJnZXQuZGF0YXNldC5yZXNwSWQ7XG4gICAgICAgIGNvbnN0IHEgPSB0aGlzLnNjZW5hcmlvLnF1ZXN0aW9uc1t0aGlzLnFhSW5kZXhdO1xuICAgICAgICBjb25zdCByZXNwID0gcS5yZXNwb25zZXMuZmluZCgocikgPT4gci5pZCA9PT0gcmVzcElkKTtcbiAgICAgICAgaWYgKCFyZXNwKSByZXR1cm47XG4gICAgICAgIHRoaXMuYWN0aXZlUWFGZWVkYmFjayA9IHJlc3A7XG4gICAgICAgIHRoaXMuY2hvc2VuUmVzcG9uc2VzLnB1c2gocmVzcCk7XG4gICAgICAgIHBsYXlTZngocmVzcC5zdHlsZSA9PT0gJ2dyb3VuZGVkJyA/ICdhcHBsYXVzZScgOiAnZGlwJyk7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAnbmV4dC1xYScpIHtcbiAgICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5hY3RpdmVRYUZlZWRiYWNrID0gbnVsbDtcbiAgICAgICAgaWYgKHRoaXMucWFJbmRleCA8IHRoaXMuc2NlbmFyaW8ucXVlc3Rpb25zLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgICB0aGlzLnFhSW5kZXgrKztcbiAgICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZXRQaGFzZSgncGhhc2U0X3Jlc3VsdHMnLCB0cnVlKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChhY3Rpb24gPT09ICdyZXBsYXktc2FtZScpIHtcbiAgICAgICAgcGxheVNmeCgnY2hpbWUnKTtcbiAgICAgICAgdGhpcy5yZXNldFNjZW5hcmlvUnVuKHRoaXMuc2NlbmFyaW9JbmRleCk7XG4gICAgICAgIHRoaXMuc2V0UGhhc2UoJ3BoYXNlMV9iZWF0cycsIGZhbHNlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoYWN0aW9uID09PSAncGxheS1vdGhlcicpIHtcbiAgICAgICAgcGxheVNmeCgnY2hpbWUnKTtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKHRhcmdldC5kYXRhc2V0LmlkeCA/PyAwKTtcbiAgICAgICAgdGhpcy5yZXNldFNjZW5hcmlvUnVuKGlkeCk7XG4gICAgICAgIHRoaXMuc2V0UGhhc2UoJ3BoYXNlMV9iZWF0cycsIGZhbHNlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN3YXBCZWF0cyhhOiBudW1iZXIsIGI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRtcCA9IHRoaXMuYmVhdE9yZGVyW2FdO1xuICAgIHRoaXMuYmVhdE9yZGVyW2FdID0gdGhpcy5iZWF0T3JkZXJbYl07XG4gICAgdGhpcy5iZWF0T3JkZXJbYl0gPSB0bXA7XG4gICAgdGhpcy5zZWxlY3RlZEJlYXRJbmRleCA9IG51bGw7XG5cbiAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVFbmdhZ2VtZW50Q3VydmUodGhpcy5zY2VuYXJpby5iZWF0cywgdGhpcy5iZWF0T3JkZXIpO1xuICAgIHBsYXlTZngoZXZhbFJlcy5oYXNEYXRhRHVtcERpcCA/ICdkaXAnIDogZXZhbFJlcy5zdG9yeUFyY1Njb3JlID49IDkwID8gJ2NoaW1lJyA6ICdzbmFwJyk7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG59XG5cbm5ldyBQaXRjaEFyY1N0dWRpb0FwcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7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LFlBQ1Y7QUFBQSxVQUNGO0FBQUEsVUFDQSxTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osT0FBTztBQUFBLGNBQ1AsVUFBVTtBQUFBLGNBQ1YsY0FBYztBQUFBLGNBQ2QsYUFBYTtBQUFBLGNBQ2IsZUFBZTtBQUFBLFlBQ2pCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osT0FBTztBQUFBLGNBQ1AsVUFBVTtBQUFBLGNBQ1YsY0FBYztBQUFBLGNBQ2QsYUFBYTtBQUFBLGNBQ2IsZUFBZTtBQUFBLFlBQ2pCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osT0FBTztBQUFBLGNBQ1AsVUFBVTtBQUFBLGNBQ1YsY0FBYztBQUFBLGNBQ2QsYUFBYTtBQUFBLGNBQ2IsZUFBZTtBQUFBLFlBQ2pCO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixVQUFVO0FBQUEsVUFDVixnQkFBZ0I7QUFBQSxVQUNoQixRQUFRO0FBQUEsWUFDTjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sUUFBUTtBQUFBLGNBQ1IsUUFBUTtBQUFBLFlBQ1Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixRQUFRO0FBQUEsY0FDUixRQUFRO0FBQUEsWUFDVjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFFBQVE7QUFBQSxjQUNSLFFBQVE7QUFBQSxZQUNWO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sUUFBUTtBQUFBLGNBQ1IsUUFBUTtBQUFBLFlBQ1Y7QUFBQSxVQUNGO0FBQUEsVUFDQSxTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osT0FBTztBQUFBLGNBQ1AsVUFBVTtBQUFBLGNBQ1YsY0FBYztBQUFBLGNBQ2QsYUFBYTtBQUFBLGNBQ2IsZUFBZTtBQUFBLFlBQ2pCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osT0FBTztBQUFBLGNBQ1AsVUFBVTtBQUFBLGNBQ1YsY0FBYztBQUFBLGNBQ2QsYUFBYTtBQUFBLGNBQ2IsZUFBZTtBQUFBLFlBQ2pCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osT0FBTztBQUFBLGNBQ1AsVUFBVTtBQUFBLGNBQ1YsY0FBYztBQUFBLGNBQ2QsYUFBYTtBQUFBLGNBQ2IsZUFBZTtBQUFBLFlBQ2pCO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixVQUFVO0FBQUEsVUFDVixnQkFBZ0I7QUFBQSxVQUNoQixRQUFRO0FBQUEsWUFDTjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sUUFBUTtBQUFBLGNBQ1IsUUFBUTtBQUFBLFlBQ1Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixRQUFRO0FBQUEsY0FDUixRQUFRO0FBQUEsWUFDVjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFFBQVE7QUFBQSxjQUNSLFFBQVE7QUFBQSxZQUNWO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sUUFBUTtBQUFBLGNBQ1IsUUFBUTtBQUFBLFlBQ1Y7QUFBQSxVQUNGO0FBQUEsVUFDQSxTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osT0FBTztBQUFBLGNBQ1AsVUFBVTtBQUFBLGNBQ1YsY0FBYztBQUFBLGNBQ2QsYUFBYTtBQUFBLGNBQ2IsZUFBZTtBQUFBLFlBQ2pCO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osT0FBTztBQUFBLGNBQ1AsVUFBVTtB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
