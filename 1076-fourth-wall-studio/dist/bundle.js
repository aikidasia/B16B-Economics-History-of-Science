// src/main.ts
import * as THREE3 from "three";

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
var GLOSSARY = {
  lighting_gels: {
    id: "lighting_gels",
    term: "Lighting Gels",
    shortTag: "Stage Lighting",
    plainDefinition: "Thin colored filters placed in front of stage spotlights to change the emotional mood. Warm amber feels cozy and lifelike; cool white or cyan feels sharp, clinical, and analytical.",
    realWorldLink: "Film, photography, and even classroom or home lighting use warm vs. cool light to shape how people feel."
  },
  fourth_wall: {
    id: "fourth_wall",
    term: "The Fourth Wall (Stanislavski)",
    shortTag: "Realism",
    plainDefinition: "The imaginary invisible wall between the actors and the audience. In Stanislavski\u2019s Realism, actors stay completely in character and never look at the crowd so viewers feel immersed in a real moment.",
    realWorldLink: "Helps build deep empathy\u2014putting yourself in someone else\u2019s shoes to understand their feelings."
  },
  alienation: {
    id: "alienation",
    term: "Alienation (Verfremdungseffekt)",
    shortTag: "Brecht \u2022 Epic Theater",
    plainDefinition: "A technique created by Bertolt Brecht that intentionally reminds the audience they are watching a play\u2014using visible light rigs, minimalist sets, and giant signs\u2014so viewers stay alert and think critically.",
    realWorldLink: "Builds media literacy\u2014stepping back from emotional storytelling to question facts, systems, and fairness."
  },
  blocking: {
    id: "blocking",
    term: "Actor Blocking & Direct Address",
    shortTag: "Staging",
    plainDefinition: "Where actors stand, move, and face on stage. Facing each other keeps the Fourth Wall closed; turning to face the audience (Direct Address) breaks the wall to ask viewers a question directly.",
    realWorldLink: "Body language and eye contact change how persuasive or personal a conversation feels in real life."
  },
  placards: {
    id: "placards",
    term: "Placards & Projected Stats",
    shortTag: "Brecht \u2022 Epic Theater",
    plainDefinition: "Signs, titles, or giant projected real-world facts displayed above the actors. Instead of letting the audience get lost in drama, placards highlight the bigger social issue behind the story.",
    realWorldLink: "Similar to documentaries, infographics, and civic presentations that combine human stories with real data."
  }
};
var TUTORIAL_STEPS = [
  {
    id: "lighting_test",
    title: "Step 1: Lighting Mood Test",
    instruction: "Drag the Warm or Cool spotlight slider to see how lighting gels change the mood on stage.",
    conceptId: "lighting_gels",
    highlightTarget: "lighting-section"
  },
  {
    id: "set_toggle",
    title: "Step 2: Realism vs. Brechtian Set",
    instruction: "Switch between Realistic Set and Minimalist + Placards (or toggle Projected Stats) to compare styles.",
    conceptId: "alienation",
    highlightTarget: "stage-section"
  },
  {
    id: "actor_blocking",
    title: "Step 3: Blocking & Direct Address",
    instruction: "Tap an actor on stage or click Face Partner / Direct Address to control the invisible Fourth Wall.",
    conceptId: "blocking",
    highlightTarget: "blocking-section"
  },
  {
    id: "run_scene",
    title: "Step 4: Direct & Test!",
    instruction: "Match the Scenario Target above, then press Run Scene to watch the performance and read audience reactions.",
    conceptId: "fourth_wall",
    highlightTarget: "run-scene-btn"
  }
];
var SCENARIOS = [
  {
    id: "arts_budget_realism",
    index: 0,
    title: "Scene 1: The School Arts Budget",
    subtitle: "Build emotional empathy behind the invisible Fourth Wall",
    targetPhilosophy: "stanislavski",
    brief: "Maya (Drama Club) and Leo (Student Treasurer) debate cutting the theater budget for new laptops. Direct this in Stanislavski Realism so the audience feels their personal stakes.",
    realWorldSkill: "Empathy & Active Listening",
    realWorldNote: "Realism helps an audience step inside another person\u2019s shoes and feel why an issue matters personally.",
    projectedStatHeadline: "62% OF SCHOOLS CUT ARTS FIRST",
    projectedStatSubline: "WHEN ANNUAL BUDGETS TIGHTEN",
    easelPlacardText: "SCENE 1: BUDGET CUTS",
    activeActors: ["maya", "leo"],
    actorRoles: {
      maya: "Maya \u2022 Drama Club",
      leo: "Leo \u2022 Treasurer",
      jordan: "Jordan \u2022 Reporter"
    },
    realismScript: [
      {
        actorId: "maya",
        text: "Leo, if you cut the drama fund, thirty kids lose the only place they feel heard.",
        gesture: "appeal"
      },
      {
        actorId: "leo",
        text: "I hear you, Maya\u2014truly. Half our science classes are sharing broken laptops.",
        gesture: "talk"
      },
      {
        actorId: "maya",
        text: "We spent all semester building this show. Don\u2019t turn off our stage lights.",
        gesture: "appeal"
      }
    ],
    brechtScript: [
      {
        actorId: "maya",
        text: "Notice how we are arguing over crumbs while the district budget stays offstage!",
        gesture: "point"
      },
      {
        actorId: "leo",
        text: "Ask yourself, audience: why must students choose between laptops and art?",
        gesture: "appeal"
      },
      {
        actorId: "maya",
        text: "Don\u2019t just feel sorry for us\u2014look at the chart above and decide what needs to change.",
        gesture: "point"
      }
    ],
    initialConfig: {
      warmLight: 45,
      coolLight: 55,
      warmGel: "#ffad5c",
      coolGel: "#8cc9ff",
      setMode: "minimalist",
      visibleRig: true,
      projectedStats: false,
      blockingSpread: "spread"
    }
  },
  {
    id: "arts_budget_brecht",
    index: 1,
    title: "Scene 2: Arts Budget \u2014 Brecht Remix",
    subtitle: "Break the Fourth Wall so viewers question the system",
    targetPhilosophy: "brecht",
    brief: "Same debate\u2014new philosophy! Use Brecht\u2019s Epic Theater: crisp cool light, visible light rigs, minimalist placards, giant projected statistics, and Direct Address to the audience.",
    realWorldSkill: "Critical Thinking & Media Literacy",
    realWorldNote: "Stepping back from pure emotion lets us spot hidden rules, budgets, and policies behind everyday conflicts.",
    projectedStatHeadline: "62% OF SCHOOLS CUT ARTS FIRST",
    projectedStatSubline: "YET ARTS STUDENTS SHOW +18% ENGAGEMENT",
    easelPlacardText: "WHO SETS THE BUDGET?",
    activeActors: ["maya", "leo"],
    actorRoles: {
      maya: "Maya \u2022 Drama Club",
      leo: "Leo \u2022 Treasurer",
      jordan: "Jordan \u2022 Reporter"
    },
    realismScript: [
      {
        actorId: "maya",
        text: "It just hurts seeing our rehearsal room treated like an extra luxury.",
        gesture: "appeal"
      },
      {
        actorId: "leo",
        text: "I stayed up till midnight trying to balance the spreadsheet, Maya.",
        gesture: "talk"
      },
      {
        actorId: "maya",
        text: "Maybe we can talk to the principal together before Friday\u2019s vote.",
        gesture: "appeal"
      }
    ],
    brechtScript: [
      {
        actorId: "maya",
        text: "Stop and look at the lights above us\u2014this isn\u2019t a cozy drama, it\u2019s a public choice.",
        gesture: "point"
      },
      {
        actorId: "leo",
        text: "Audience: if a school must cut art or tech, is the problem the students\u2014or the funding?",
        gesture: "appeal"
      },
      {
        actorId: "maya",
        text: "Read the stat above our heads. What would you propose at the next school board meeting?",
        gesture: "point"
      }
    ],
    initialConfig: {
      warmLight: 80,
      coolLight: 20,
      warmGel: "#ffad5c",
      coolGel: "#8cc9ff",
      setMode: "realism",
      visibleRig: false,
      projectedStats: false,
      blockingSpread: "intimate"
    }
  },
  {
    id: "park_bench_brecht",
    index: 2,
    title: "Scene 3: The Neighborhood Park",
    subtitle: "Use Epic Theater to spark community civic action",
    targetPhilosophy: "brecht",
    brief: "Three neighbors (Maya, Leo, and Jordan) face a plan to replace their free pocket park with paid parking. Stage a bold Brechtian showcase with facts, exposed rigs, and direct audience appeal.",
    realWorldSkill: "Civic Advocacy & Data Storytelling",
    realWorldNote: "Combining clear public data with direct questions invites neighbors to become active problem-solvers.",
    projectedStatHeadline: "1 IN 3 KIDS LACK A WALKABLE PARK",
    projectedStatSubline: "GREEN SPACES COOL STREETS BY UP TO 7\xB0F",
    easelPlacardText: "PUBLIC SPACE VS. PROFIT",
    activeActors: ["maya", "leo", "jordan"],
    actorRoles: {
      maya: "Maya \u2022 Student",
      leo: "Leo \u2022 Shop Owner",
      jordan: "Jordan \u2022 City Planner"
    },
    realismScript: [
      {
        actorId: "maya",
        text: "My little brother learned to ride his bike on that grass path.",
        gesture: "appeal"
      },
      {
        actorId: "leo",
        text: "My customers circle the block for twenty minutes looking for a spot.",
        gesture: "talk"
      },
      {
        actorId: "jordan",
        text: "We only have one lot left on Oak Street, and everyone wants something different.",
        gesture: "talk"
      }
    ],
    brechtScript: [
      {
        actorId: "jordan",
        text: "Welcome to Oak Street! Watch closely\u2014every neighbor has a valid need, and a price tag.",
        gesture: "appeal"
      },
      {
        actorId: "maya",
        text: "Check the projection: one in three kids has no safe park nearby. Should play cost money?",
        gesture: "point"
      },
      {
        actorId: "leo",
        text: "Audience, don\u2019t pick a villain\u2014design a better city! Could shared transit save the park?",
        gesture: "appeal"
      }
    ],
    initialConfig: {
      warmLight: 75,
      coolLight: 25,
      warmGel: "#ffad5c",
      coolGel: "#9be2ff",
      setMode: "realism",
      visibleRig: false,
      projectedStats: false,
      blockingSpread: "intimate"
    }
  },
  {
    id: "viral_rumor_dual",
    index: 3,
    title: "Scene 4: The Viral Rumor (Dual Contrast)",
    subtitle: "Direct Act A (Realism) then Act B (Epic Theater) side-by-side!",
    targetPhilosophy: "stanislavski",
    isDualAct: true,
    dualActPhase: "A",
    brief: "A misleading clip about a classmate goes viral. First, direct Act A in Stanislavski Realism to show the human hurt\u2014then you\u2019ll immediately restage Act B in Brechtian style to expose how algorithms spread rumors.",
    realWorldSkill: "Digital Citizenship & Perspective",
    realWorldNote: "Great communicators know when to zoom in for human empathy (Realism) and when to zoom out to question media systems (Epic Theater).",
    projectedStatHeadline: "FALSE POSTS SPREAD 6X FASTER",
    projectedStatSubline: "OUTRAGE CLICKS DRIVE VIRAL FEEDS",
    easelPlacardText: "ACT B: WHO AMPLIFIED IT?",
    activeActors: ["maya", "leo", "jordan"],
    actorRoles: {
      maya: "Maya \u2022 Target of Rumor",
      leo: "Leo \u2022 Reposter",
      jordan: "Jordan \u2022 Moderator"
    },
    realismScript: [
      {
        actorId: "maya",
        text: "Everyone stared at me in the hallway today, Leo. You didn\u2019t even ask if it was true.",
        gesture: "appeal"
      },
      {
        actorId: "leo",
        text: "I thought it was just a joke post\u2026 I didn\u2019t think two hundred people would share it.",
        gesture: "talk"
      },
      {
        actorId: "jordan",
        text: "It\u2019s already in three group chats. We need to fix this right now.",
        gesture: "appeal"
      }
    ],
    brechtScript: [
      {
        actorId: "jordan",
        text: "Freeze the scene! Look above us\u2014why did a fake clip beat the truth by six to one?",
        gesture: "point"
      },
      {
        actorId: "maya",
        text: "You felt my hurt in Act A. Now step back: who profits when you hit Share without checking?",
        gesture: "appeal"
      },
      {
        actorId: "leo",
        text: "Audience, your thumb is a spotlight too. Pause, verify, and break the viral loop!",
        gesture: "point"
      }
    ],
    initialConfig: {
      warmLight: 50,
      coolLight: 50,
      warmGel: "#ffad5c",
      coolGel: "#8cc9ff",
      setMode: "realism",
      visibleRig: false,
      projectedStats: false,
      blockingSpread: "balanced"
    }
  }
];
function evaluateStaging(config, target, scenario) {
  const activeActors = config.actors.filter((a) => a.active);
  const directCount = activeActors.filter((a) => a.facing === "audience").length;
  const partnerCount = activeActors.length - directCount;
  const directRatio = activeActors.length > 0 ? directCount / activeActors.length : 0;
  let lightingScore = 0;
  if (target === "stanislavski") {
    const warmFit = Math.min(1, config.warmLight / 70);
    const coolPenalty = Math.max(0, (config.coolLight - 40) / 60);
    lightingScore = Math.round(Math.max(15, Math.min(100, (warmFit * 0.78 + (1 - coolPenalty) * 0.22) * 100)));
  } else {
    const coolFit = Math.min(1, config.coolLight / 70);
    const starkBonus = config.warmLight <= 45 ? 1 : Math.max(0.25, 1 - (config.warmLight - 45) / 70);
    lightingScore = Math.round(Math.max(15, Math.min(100, (coolFit * 0.75 + starkBonus * 0.25) * 100)));
  }
  let setScore = 0;
  if (target === "stanislavski") {
    if (config.setMode === "realism") setScore += 50;
    if (!config.visibleRig) setScore += 25;
    if (!config.projectedStats) setScore += 25;
  } else {
    if (config.setMode === "minimalist") setScore += 40;
    if (config.visibleRig) setScore += 30;
    if (config.projectedStats) setScore += 30;
  }
  let blockingScore = 0;
  if (target === "stanislavski") {
    const facingPts = Math.round((1 - directRatio) * 75);
    const spreadPts = config.blockingSpread === "intimate" ? 25 : config.blockingSpread === "balanced" ? 18 : 8;
    blockingScore = facingPts + spreadPts;
  } else {
    const facingPts = Math.round(directRatio * 75);
    const spreadPts = config.blockingSpread === "spread" ? 25 : config.blockingSpread === "balanced" ? 18 : 8;
    blockingScore = facingPts + spreadPts;
  }
  const totalScore = Math.round(lightingScore * 0.34 + setScore * 0.34 + blockingScore * 0.32);
  const matchedTarget = totalScore >= 72;
  const realismIndex = (config.warmLight > config.coolLight ? 1 : 0) + (config.setMode === "realism" ? 1 : 0) + (!config.projectedStats ? 1 : 0) + (partnerCount >= directCount ? 1 : 0);
  const dominantStyle = realismIndex >= 2 ? "stanislavski" : "brecht";
  const tips = [];
  if (target === "stanislavski") {
    if (lightingScore < 75) tips.push("Raise the Warm spotlight gel and dial back the Cool light for natural emotional warmth.");
    if (config.setMode !== "realism") tips.push("Switch to the Realistic Set so the room feels lived-in and believable.");
    if (config.visibleRig || config.projectedStats) tips.push("Hide the Overhead Light Rig and Projected Stats so nothing breaks the Fourth Wall.");
    if (directCount > 0) tips.push("Turn all actors to Face Partner so they stay immersed in character.");
  } else {
    if (lightingScore < 75) tips.push("Boost the Cool spotlight for crisp, analytical Brechtian clarity.");
    if (config.setMode !== "minimalist") tips.push("Switch to Minimalist + Placards so the audience focuses on ideas, not cozy furniture.");
    if (!config.visibleRig) tips.push("Expose the Visible Light Rig to remind viewers they are in a theater.");
    if (!config.projectedStats) tips.push("Turn on Projected Stats to display real-world social facts above the actors.");
    if (directCount < activeActors.length) tips.push("Set actors to Direct Address so they speak straight to the audience!");
  }
  if (tips.length === 0) {
    tips.push(
      target === "stanislavski" ? "Masterful Fourth Wall craft! Every cue pulled the audience deeper into the characters\u2019 shoes." : "Sharp Epic Theater directing! Your staging turned passive viewers into active thinkers."
    );
  }
  const headline = matchedTarget ? target === "stanislavski" ? "Standing Ovation \u2014 Deep Realism!" : "Electric Debate \u2014 Pure Brecht!" : "Mixed Opening Night \u2014 Almost There!";
  const summary = matchedTarget ? target === "stanislavski" ? `Your warm pools of light, realistic set, and natural blocking sealed the Fourth Wall. Viewers felt every word of "${scenario.title}".` : `Your stark lighting, exposed rig, projected statistics, and direct address broke the illusion and sparked real critical discussion!` : `Your staging blended both philosophies. Check the feedback bars below to tune lighting, set, or blocking closer to ${target === "stanislavski" ? "Stanislavski Realism" : "Brechtian Epic Theater"}.`;
  const reviews = [];
  if (target === "stanislavski") {
    reviews.push({
      handle: "@DramaKid_Sam",
      displayName: "Sam R.",
      roleTag: "8th Grade Theater Fan",
      avatarColor: "#c9564e",
      avatarInitials: "SR",
      sentiment: lightingScore >= 75 ? "positive" : "mixed",
      text: lightingScore >= 75 ? "That warm amber spotlight made it feel like I was eavesdropping on a real room! Total goosebumps." : "The cool clinical lighting felt a little like a science lab\u2014I wanted warmer light to feel the characters\u2019 emotions.",
      likes: lightingScore >= 75 ? 48 : 14,
      tag: lightingScore >= 75 ? "#WarmRealism" : "#LightingMood"
    });
    reviews.push({
      handle: "@Parent_Elena",
      displayName: "Elena M.",
      roleTag: "Parent in Row 3",
      avatarColor: "#4c8c78",
      avatarInitials: "EM",
      sentiment: !config.projectedStats && config.setMode === "realism" ? "positive" : "critical",
      text: !config.projectedStats && config.setMode === "realism" ? "The table, lamp, and natural conversation had me completely immersed. My kid and I talked about empathy the whole drive home!" : config.projectedStats ? "Whoa\u2014I was totally absorbed in the story until that giant projected stat popped up above their heads! It broke the spell!" : "The bare minimalist crates felt more like an experiment than a real school room.",
      likes: !config.projectedStats && config.setMode === "realism" ? 62 : 19,
      tag: !config.projectedStats ? "#FourthWallIntact" : "#SpellBroken"
    });
    reviews.push({
      handle: "@StageCritic_Mo",
      displayName: "Mo Chen",
      roleTag: "Youth Arts Blogger",
      avatarColor: "#d49a3a",
      avatarInitials: "MC",
      sentiment: directCount === 0 ? "positive" : "mixed",
      text: directCount === 0 ? "Text-book Stanislavski blocking! Keeping the actors locked in eye contact made every pause feel painfully real." : "When an actor suddenly turned and stared right at the audience, it shattered the invisible Fourth Wall!",
      likes: directCount === 0 ? 54 : 21,
      tag: directCount === 0 ? "#Stanislavski" : "#DirectAddressAlert"
    });
  } else {
    reviews.push({
      handle: "@CivicTeen_Zoe",
      displayName: "Zoe K.",
      roleTag: "Student Council Rep",
      avatarColor: "#3b82b8",
      avatarInitials: "ZK",
      sentiment: config.projectedStats ? "positive" : "critical",
      text: config.projectedStats ? `Seeing "${scenario.projectedStatHeadline}" projected giant above the actors hit hard! Now I want to research our real city budget.` : "The dialogue was interesting, but adding a giant projected social statistic above the actors would really connect it to real life!",
      likes: config.projectedStats ? 71 : 18,
      tag: config.projectedStats ? "#FactsOnStage" : "#NeedsPlacards"
    });
    reviews.push({
      handle: "@TechCrew_Kai",
      displayName: "Kai T.",
      roleTag: "Lighting Designer",
      avatarColor: "#7a63b8",
      avatarInitials: "KT",
      sentiment: config.visibleRig && lightingScore >= 75 ? "positive" : "mixed",
      text: config.visibleRig && lightingScore >= 75 ? "Love seeing the bare overhead light rig and crisp cool beams! Brecht would cheer\u2014no hiding how the theater magic works." : !config.visibleRig ? "For Epic Theater, try lowering/exposing the overhead light rig so the audience remembers they\u2019re in a theater!" : "The lighting felt a bit too cozy and warm\u2014crank up the Cool spotlight for that sharp Brechtian edge.",
      likes: config.visibleRig && lightingScore >= 75 ? 59 : 16,
      tag: "#VisibleRig"
    });
    reviews.push({
      handle: "@Parent_Marcus",
      displayName: "Marcus D.",
      roleTag: "Community Parent",
      avatarColor: "#2d9387",
      avatarInitials: "MD",
      sentiment: directCount === activeActors.length ? "positive" : "mixed",
      text: directCount === activeActors.length ? "When the actors turned straight toward us and asked what WE would vote for, the whole row started debating! Pure Alienation effect." : "Have the actors turn toward the audience (Direct Address) so we feel challenged to think, not just watch quietly!",
      likes: directCount === activeActors.length ? 64 : 22,
      tag: "#EpicTheater"
    });
  }
  return {
    totalScore,
    lightingScore,
    setScore,
    blockingScore,
    dominantStyle,
    matchedTarget,
    headline,
    summary,
    tips,
    reviews
  };
}

// src/stageScene.ts
import * as THREE2 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/BVH.js
import { Box3 as Box33 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/Constants.js
var CENTER = 0;
var AVERAGE = 1;
var SAH = 2;
var CONTAINED = 2;
var PRIMITIVE_INTERSECT_COST = 1.25;
var TRAVERSAL_COST = 1;
var BYTES_PER_NODE = 6 * 4 + 4 + 4;
var UINT32_PER_NODE = BYTES_PER_NODE / 4;
var IS_LEAFNODE_FLAG = 65535;
var LEAFNODE_MASK_32 = IS_LEAFNODE_FLAG << 16;
var FLOAT32_EPSILON = Math.pow(2, -24);
var SKIP_GENERATION = /* @__PURE__ */ Symbol("SKIP_GENERATION");
var DEFAULT_OPTIONS = {
  strategy: CENTER,
  maxDepth: 40,
  targetLeafSize: 10,
  useSharedArrayBuffer: false,
  setBoundingBox: true,
  onProgress: null,
  indirect: false,
  verbose: true,
  range: null,
  [SKIP_GENERATION]: false
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/ArrayBoxUtilities.js
function arrayToBox(nodeIndex32, array, target) {
  target.min.x = array[nodeIndex32];
  target.min.y = array[nodeIndex32 + 1];
  target.min.z = array[nodeIndex32 + 2];
  target.max.x = array[nodeIndex32 + 3];
  target.max.y = array[nodeIndex32 + 4];
  target.max.z = array[nodeIndex32 + 5];
  return target;
}
function getLongestEdgeIndex(bounds) {
  let splitDimIdx = -1;
  let splitDist = -Infinity;
  for (let i = 0; i < 3; i++) {
    const dist = bounds[i + 3] - bounds[i];
    if (dist > splitDist) {
      splitDist = dist;
      splitDimIdx = i;
    }
  }
  return splitDimIdx;
}
function expandByPrimitiveBounds(startIndex, primitiveBounds, bounds) {
  for (let d = 0; d < 3; d++) {
    const tCenter = primitiveBounds[startIndex + 2 * d];
    const tHalf = primitiveBounds[startIndex + 2 * d + 1];
    const tMin = tCenter - tHalf;
    const tMax = tCenter + tHalf;
    if (tMin < bounds[d]) {
      bounds[d] = tMin;
    }
    if (tMax > bounds[d + 3]) {
      bounds[d + 3] = tMax;
    }
  }
}
function computeSurfaceArea(bounds) {
  const d0 = bounds[3] - bounds[0];
  const d1 = bounds[4] - bounds[1];
  const d2 = bounds[5] - bounds[2];
  return 2 * (d0 * d1 + d1 * d2 + d2 * d0);
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/nodeBufferUtils.js
function IS_LEAF(n16, uint16Array) {
  return uint16Array[n16 + 15] === IS_LEAFNODE_FLAG;
}
function OFFSET(n32, uint32Array) {
  return uint32Array[n32 + 6];
}
function COUNT(n16, uint16Array) {
  return uint16Array[n16 + 14];
}
function LEFT_NODE(n32) {
  return n32 + UINT32_PER_NODE;
}
function RIGHT_NODE(n32, uint32Array) {
  const relativeOffset = uint32Array[n32 + 6];
  return n32 + relativeOffset * UINT32_PER_NODE;
}
function SPLIT_AXIS(n32, uint32Array) {
  return uint32Array[n32 + 7];
}
function BOUNDING_DATA_INDEX(n32) {
  return n32;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/computeBoundsUtils.js
function getBounds(primitiveBounds, offset, count, target, centroidTarget) {
  let minx = Infinity;
  let miny = Infinity;
  let minz = Infinity;
  let maxx = -Infinity;
  let maxy = -Infinity;
  let maxz = -Infinity;
  let cminx = Infinity;
  let cminy = Infinity;
  let cminz = Infinity;
  let cmaxx = -Infinity;
  let cmaxy = -Infinity;
  let cmaxz = -Infinity;
  const boundsOffset = primitiveBounds.offset || 0;
  for (let i = (offset - boundsOffset) * 6, end = (offset + count - boundsOffset) * 6; i < end; i += 6) {
    const cx = primitiveBounds[i + 0];
    const hx = primitiveBounds[i + 1];
    const lx = cx - hx;
    const rx = cx + hx;
    if (lx < minx) minx = lx;
    if (rx > maxx) maxx = rx;
    if (cx < cminx) cminx = cx;
    if (cx > cmaxx) cmaxx = cx;
    const cy = primitiveBounds[i + 2];
    const hy = primitiveBounds[i + 3];
    const ly = cy - hy;
    const ry = cy + hy;
    if (ly < miny) miny = ly;
    if (ry > maxy) maxy = ry;
    if (cy < cminy) cminy = cy;
    if (cy > cmaxy) cmaxy = cy;
    const cz = primitiveBounds[i + 4];
    const hz = primitiveBounds[i + 5];
    const lz = cz - hz;
    const rz = cz + hz;
    if (lz < minz) minz = lz;
    if (rz > maxz) maxz = rz;
    if (cz < cminz) cminz = cz;
    if (cz > cmaxz) cmaxz = cz;
  }
  target[0] = minx;
  target[1] = miny;
  target[2] = minz;
  target[3] = maxx;
  target[4] = maxy;
  target[5] = maxz;
  centroidTarget[0] = cminx;
  centroidTarget[1] = cminy;
  centroidTarget[2] = cminz;
  centroidTarget[3] = cmaxx;
  centroidTarget[4] = cmaxy;
  centroidTarget[5] = cmaxz;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/splitUtils.js
var BIN_COUNT = 8;
var SWEEP_COUNT = 8;
var binCounts = /* @__PURE__ */ new Int32Array(BIN_COUNT);
var binBounds = /* @__PURE__ */ new Float32Array(BIN_COUNT * 6);
var binRightBounds = /* @__PURE__ */ new Float32Array(BIN_COUNT * 6);
var leftBounds = /* @__PURE__ */ new Float32Array(6);
var rightBounds = /* @__PURE__ */ new Float32Array(6);
var sweepOrder = /* @__PURE__ */ new Int32Array(SWEEP_COUNT);
var sweepRightBounds = /* @__PURE__ */ new Float32Array(SWEEP_COUNT * 6);
function expandBoundsAt(startIndex, primitiveBounds, bounds, offset) {
  for (let d = 0; d < 3; d++) {
    const center = primitiveBounds[startIndex + 2 * d];
    const half = primitiveBounds[startIndex + 2 * d + 1];
    const min = center - half;
    const max = center + half;
    if (min < bounds[offset + d]) bounds[offset + d] = min;
    if (max > bounds[offset + d + 3]) bounds[offset + d + 3] = max;
  }
}
function computeSurfaceAreaAt(array, offset) {
  const d0 = array[offset + 3] - array[offset];
  const d1 = array[offset + 4] - array[offset + 1];
  const d2 = array[offset + 5] - array[offset + 2];
  return 2 * (d0 * d1 + d1 * d2 + d2 * d0);
}
function getOptimalSplit(nodeBoundingData, centroidBoundingData, primitiveBounds, offset, count, strategy) {
  let axis = -1;
  let pos = 0;
  if (strategy === CENTER) {
    axis = getLongestEdgeIndex(centroidBoundingData);
    if (axis !== -1) {
      pos = (centroidBoundingData[axis] + centroidBoundingData[axis + 3]) / 2;
    }
  } else if (strategy === AVERAGE) {
    axis = getLongestEdgeIndex(nodeBoundingData);
    if (axis !== -1) {
      pos = getAverage(primitiveBounds, offset, count, axis);
    }
  } else if (strategy === SAH) {
    const rootSurfaceArea = computeSurfaceArea(nodeBoundingData);
    let bestCost = PRIMITIVE_INTERSECT_COST * count;
    const boundsOffset = primitiveBounds.offset || 0;
    const cStart = (offset - boundsOffset) * 6;
    const cEnd = (offset + count - boundsOffset) * 6;
    for (let a = 0; a < 3; a++) {
      const axisLeft = centroidBoundingData[a];
      const axisRight = centroidBoundingData[a + 3];
      const axisLength = axisRight - axisLeft;
      const binWidth = axisLength / BIN_COUNT;
      if (count < SWEEP_COUNT) {
        for (let i = 0; i < count; i++) {
          const c = cStart + i * 6;
          const center = primitiveBounds[c + 2 * a];
          let j = i;
          while (j > 0 && primitiveBounds[sweepOrder[j - 1] + 2 * a] > center) {
            sweepOrder[j] = sweepOrder[j - 1];
            j--;
          }
          sweepOrder[j] = c;
        }
        for (let d = 0; d < 3; d++) {
          leftBounds[d] = Infinity;
          leftBounds[d + 3] = -Infinity;
          rightBounds[d] = Infinity;
          rightBounds[d + 3] = -Infinity;
        }
        for (let i = count - 1; i >= 0; i--) {
          expandByPrimitiveBounds(sweepOrder[i], primitiveBounds, rightBounds);
          sweepRightBounds.set(rightBounds, i * 6);
        }
        for (let i = 0; i < count - 1; i++) {
          expandByPrimitiveBounds(sweepOrder[i], primitiveBounds, leftBounds);
          const candidate = primitiveBounds[sweepOrder[i + 1] + 2 * a];
          if (primitiveBounds[sweepOrder[i] + 2 * a] === candidate) {
            continue;
          }
          const leftCount = i + 1;
          const rightCount = count - leftCount;
          const leftProb = computeSurfaceArea(leftBounds) / rootSurfaceArea;
          const rightProb = computeSurfaceAreaAt(sweepRightBounds, leftCount * 6) / rootSurfaceArea;
          const cost = TRAVERSAL_COST + PRIMITIVE_INTERSECT_COST * (leftProb * leftCount + rightProb * rightCount);
          if (cost < bestCost) {
            axis = a;
            bestCost = cost;
            pos = candidate;
          }
        }
      } else {
        for (let i = 0; i < BIN_COUNT; i++) {
          binCounts[i] = 0;
          for (let d = 0; d < 3; d++) {
            binBounds[i * 6 + d] = Infinity;
            binBounds[i * 6 + d + 3] = -Infinity;
          }
        }
        for (let c = cStart; c < cEnd; c += 6) {
          const triCenter = primitiveBounds[c + 2 * a];
          const relativeCenter = triCenter - axisLeft;
          let binIndex = ~~(relativeCenter / binWidth);
          if (binIndex >= BIN_COUNT) binIndex = BIN_COUNT - 1;
          binCounts[binIndex]++;
          expandBoundsAt(c, primitiveBounds, binBounds, binIndex * 6);
        }
        const last = (BIN_COUNT - 1) * 6;
        for (let d = 0; d < 6; d++) {
          binRightBounds[last + d] = binBounds[last + d];
        }
        for (let i = BIN_COUNT - 2; i >= 0; i--) {
          const o = i * 6;
          const next = o + 6;
          for (let d = 0; d < 3; d++) {
            binRightBounds[o + d] = Math.min(binBounds[o + d], binRightBounds[next + d]);
            binRightBounds[o + d + 3] = Math.max(binBounds[o + d + 3], binRightBounds[next + d + 3]);
          }
        }
        let leftCount = 0;
        for (let i = 0; i < BIN_COUNT - 1; i++) {
          const o = i * 6;
          const binCount = binCounts[i];
          if (binCount !== 0) {
            for (let d = 0; d < 3; d++) {
              if (leftCount === 0) {
                leftBounds[d] = binBounds[o + d];
                leftBounds[d + 3] = binBounds[o + d + 3];
              } else {
                leftBounds[d] = Math.min(leftBounds[d], binBounds[o + d]);
                leftBounds[d + 3] = Math.max(leftBounds[d + 3], binBounds[o + d + 3]);
              }
            }
          }
          leftCount += binCount;
          let leftProb = 0;
          let rightProb = 0;
          if (leftCount !== 0) {
            leftProb = computeSurfaceArea(leftBounds) / rootSurfaceArea;
          }
          const rightCount = count - leftCount;
          if (rightCount !== 0) {
            rightProb = computeSurfaceAreaAt(binRightBounds, o + 6) / rootSurfaceArea;
          }
          const cost = TRAVERSAL_COST + PRIMITIVE_INTERSECT_COST * (leftProb * leftCount + rightProb * rightCount);
          if (cost < bestCost) {
            axis = a;
            bestCost = cost;
            pos = axisLeft + binWidth + i * binWidth;
          }
        }
      }
    }
  } else {
    console.warn(`BVH: Invalid build strategy value ${strategy} used.`);
  }
  return { axis, pos };
}
function getAverage(primitiveBounds, offset, count, axis) {
  let avg = 0;
  const boundsOffset = primitiveBounds.offset;
  for (let i = offset, end = offset + count; i < end; i++) {
    avg += primitiveBounds[(i - boundsOffset) * 6 + axis * 2];
  }
  return avg / count;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/sortUtils.js
function partition(buffer, stride, primitiveBounds, offset, count, split) {
  let left = offset;
  let right = offset + count - 1;
  const pos = split.pos;
  const axisOffset = split.axis * 2;
  const boundsOffset = primitiveBounds.offset || 0;
  while (true) {
    while (left <= right && primitiveBounds[(left - boundsOffset) * 6 + axisOffset] < pos) {
      left++;
    }
    while (left <= right && primitiveBounds[(right - boundsOffset) * 6 + axisOffset] >= pos) {
      right--;
    }
    if (left < right) {
      for (let i = 0; i < stride; i++) {
        let t0 = buffer[left * stride + i];
        buffer[left * stride + i] = buffer[right * stride + i];
        buffer[right * stride + i] = t0;
      }
      for (let i = 0; i < 6; i++) {
        const l = left - boundsOffset;
        const r = right - boundsOffset;
        const tb = primitiveBounds[l * 6 + i];
        primitiveBounds[l * 6 + i] = primitiveBounds[r * 6 + i];
        primitiveBounds[r * 6 + i] = tb;
      }
      left++;
      right--;
    } else {
      return left;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/buildTree.js
var MAX_POINTER = Math.pow(2, 32);
var _nodeBounds = /* @__PURE__ */ new Float32Array(6);
var _centroidBounds = /* @__PURE__ */ new Float32Array(6);
function buildTree(bvh, primitiveBounds, offset, count, options, loadRange) {
  const {
    maxDepth,
    verbose,
    targetLeafSize,
    _strictLeafSize = Infinity,
    strategy,
    onProgress,
    useSharedArrayBuffer = false
  } = options;
  const partitionBuffer = bvh.primitiveBuffer;
  const partitionStride = bvh.primitiveBufferStride;
  const BufferConstructor = useSharedArrayBuffer ? SharedArrayBuffer : ArrayBuffer;
  const buffer = new BufferConstructor(BYTES_PER_NODE * Math.max(1, 2 * Math.ceil(count) - 1));
  const float32Array = new Float32Array(buffer);
  const uint32Array = new Uint32Array(buffer);
  const uint16Array = new Uint16Array(buffer);
  let nodeCount = 0;
  let reachedMaxDepth = false;
  getBounds(primitiveBounds, offset, count, _nodeBounds, _centroidBounds);
  splitNode(offset, count, 0);
  return buffer.slice(0, nodeCount * BYTES_PER_NODE);
  function triggerProgress(primitivesProcessed) {
    if (onProgress) {
      onProgress((primitivesProcessed - loadRange.offset) / loadRange.count);
    }
  }
  function writeLeaf(node32, offset2, count2) {
    const node16 = node32 * 2;
    uint32Array[node32 + 6] = offset2;
    uint16Array[node16 + 14] = count2;
    uint16Array[node16 + 15] = IS_LEAFNODE_FLAG;
    triggerProgress(offset2 + count2);
  }
  function splitNode(offset2, count2, depth) {
    const nodeIndex = nodeCount++;
    const node32 = nodeIndex * UINT32_PER_NODE;
    float32Array.set(_nodeBounds, node32);
    if (!reachedMaxDepth && depth >= maxDepth) {
      reachedMaxDepth = true;
      if (verbose) {
        console.warn(`BVH: Max depth of ${maxDepth} reached when generating BVH. Consider increasing maxDepth.`);
      }
    }
    const mustSplit = count2 > _strictLeafSize;
    if (count2 <= targetLeafSize && !mustSplit || depth >= maxDepth) {
      writeLeaf(node32, offset2, count2);
      return;
    }
    const split = getOptimalSplit(_nodeBounds, _centroidBounds, primitiveBounds, offset2, count2, strategy);
    let splitOffset = split.axis === -1 ? -1 : partition(partitionBuffer, partitionStride, primitiveBounds, offset2, count2, split);
    if (split.axis === -1 || splitOffset === offset2 || splitOffset === offset2 + count2) {
      if (!mustSplit) {
        writeLeaf(node32, offset2, count2);
        return;
      }
      split.axis = Math.max(0, getLongestEdgeIndex(_nodeBounds));
      splitOffset = offset2 + Math.max(1, Math.floor(count2 / 2));
    }
    uint32Array[node32 + 7] = split.axis;
    const leftCount = splitOffset - offset2;
    getBounds(primitiveBounds, offset2, leftCount, _nodeBounds, _centroidBounds);
    splitNode(offset2, leftCount, depth + 1);
    const relativeRightIndex = nodeCount - nodeIndex;
    if (relativeRightIndex > MAX_POINTER) {
      throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");
    }
    uint32Array[node32 + 6] = relativeRightIndex;
    const rightCount = count2 - leftCount;
    getBounds(primitiveBounds, splitOffset, rightCount, _nodeBounds, _centroidBounds);
    splitNode(splitOffset, rightCount, depth + 1);
  }
}
function buildPackedTree(bvh, options) {
  const rootRanges = bvh.getRootRanges(options.range);
  const firstRange = rootRanges[0];
  const lastRange = rootRanges[rootRanges.length - 1];
  const fullRange = {
    offset: firstRange.offset,
    count: lastRange.offset + lastRange.count - firstRange.offset
  };
  const primitiveBounds = new Float32Array(6 * fullRange.count);
  primitiveBounds.offset = fullRange.offset;
  bvh.computePrimitiveBounds(fullRange.offset, fullRange.count, primitiveBounds);
  bvh._roots = rootRanges.map((range) => {
    return buildTree(bvh, primitiveBounds, range.offset, range.count, options, fullRange);
  });
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/shapecast.js
import { Box3 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/PrimitivePool.js
var PrimitivePool = class {
  constructor(getNewPrimitive) {
    this._getNewPrimitive = getNewPrimitive;
    this._primitives = [];
  }
  getPrimitive() {
    const primitives = this._primitives;
    if (primitives.length === 0) {
      return this._getNewPrimitive();
    } else {
      return primitives.pop();
    }
  }
  releasePrimitive(primitive) {
    this._primitives.push(primitive);
  }
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/BufferStack.js
var _BufferStack = class {
  constructor() {
    this.float32Array = null;
    this.uint16Array = null;
    this.uint32Array = null;
    const stack = [];
    let prevBuffer = null;
    this.setBuffer = (buffer) => {
      if (prevBuffer) {
        stack.push(prevBuffer);
      }
      prevBuffer = buffer;
      this.float32Array = new Float32Array(buffer);
      this.uint16Array = new Uint16Array(buffer);
      this.uint32Array = new Uint32Array(buffer);
    };
    this.clearBuffer = () => {
      prevBuffer = null;
      this.float32Array = null;
      this.uint16Array = null;
      this.uint32Array = null;
      if (stack.length !== 0) {
        this.setBuffer(stack.pop());
      }
    };
  }
};
var BufferStack = /* @__PURE__ */ new _BufferStack();

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/shapecast.js
var _box1;
var _box2;
var boxStack = [];
var boxPool = /* @__PURE__ */ new PrimitivePool(() => new Box3());
function shapecast(bvh, root, intersectsBounds, intersectsRange, boundsTraverseOrder, nodeOffset) {
  _box1 = boxPool.getPrimitive();
  _box2 = boxPool.getPrimitive();
  boxStack.push(_box1, _box2);
  BufferStack.setBuffer(bvh._roots[root]);
  const result = shapecastTraverse(0, bvh.geometry, intersectsBounds, intersectsRange, boundsTraverseOrder, nodeOffset);
  BufferStack.clearBuffer();
  boxPool.releasePrimitive(_box1);
  boxPool.releasePrimitive(_box2);
  boxStack.pop();
  boxStack.pop();
  const length = boxStack.length;
  if (length > 0) {
    _box2 = boxStack[length - 1];
    _box1 = boxStack[length - 2];
  }
  return result;
}
function shapecastTraverse(nodeIndex32, geometry, intersectsBoundsFunc, intersectsRangeFunc, nodeScoreFunc = null, nodeIndexOffset = 0, depth = 0) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    arrayToBox(BOUNDING_DATA_INDEX(nodeIndex32), float32Array, _box1);
    return intersectsRangeFunc(offset, count, false, depth, nodeIndexOffset + nodeIndex32 / UINT32_PER_NODE, _box1);
  } else {
    let getLeftOffset = function(nodeIndex322) {
      const { uint16Array: uint16Array2, uint32Array: uint32Array2 } = BufferStack;
      let nodeIndex162 = nodeIndex322 * 2;
      while (!IS_LEAF(nodeIndex162, uint16Array2)) {
        nodeIndex322 = LEFT_NODE(nodeIndex322);
        nodeIndex162 = nodeIndex322 * 2;
      }
      return OFFSET(nodeIndex322, uint32Array2);
    }, getRightEndOffset = function(nodeIndex322) {
      const { uint16Array: uint16Array2, uint32Array: uint32Array2 } = BufferStack;
      let nodeIndex162 = nodeIndex322 * 2;
      while (!IS_LEAF(nodeIndex162, uint16Array2)) {
        nodeIndex322 = RIGHT_NODE(nodeIndex322, uint32Array2);
        nodeIndex162 = nodeIndex322 * 2;
      }
      return OFFSET(nodeIndex322, uint32Array2) + COUNT(nodeIndex162, uint16Array2);
    };
    const left = LEFT_NODE(nodeIndex32);
    const right = RIGHT_NODE(nodeIndex32, uint32Array);
    let c1 = left;
    let c2 = right;
    let score1, score2;
    let box1, box2;
    if (nodeScoreFunc) {
      box1 = _box1;
      box2 = _box2;
      arrayToBox(BOUNDING_DATA_INDEX(c1), float32Array, box1);
      arrayToBox(BOUNDING_DATA_INDEX(c2), float32Array, box2);
      score1 = nodeScoreFunc(box1);
      score2 = nodeScoreFunc(box2);
      if (score2 < score1) {
        c1 = right;
        c2 = left;
        const temp5 = score1;
        score1 = score2;
        score2 = temp5;
        box1 = box2;
      }
    }
    if (!box1) {
      box1 = _box1;
      arrayToBox(BOUNDING_DATA_INDEX(c1), float32Array, box1);
    }
    const isC1Leaf = IS_LEAF(c1 * 2, uint16Array);
    const c1Intersection = intersectsBoundsFunc(box1, isC1Leaf, score1, depth + 1, nodeIndexOffset + c1 / UINT32_PER_NODE);
    let c1StopTraversal;
    if (c1Intersection === CONTAINED) {
      const offset = getLeftOffset(c1);
      const end = getRightEndOffset(c1);
      const count = end - offset;
      c1StopTraversal = intersectsRangeFunc(offset, count, true, depth + 1, nodeIndexOffset + c1 / UINT32_PER_NODE, box1);
    } else {
      c1StopTraversal = c1Intersection && shapecastTraverse(
        c1,
        geometry,
        intersectsBoundsFunc,
        intersectsRangeFunc,
        nodeScoreFunc,
        nodeIndexOffset,
        depth + 1
      );
    }
    if (c1StopTraversal) return true;
    box2 = _box2;
    arrayToBox(BOUNDING_DATA_INDEX(c2), float32Array, box2);
    const isC2Leaf = IS_LEAF(c2 * 2, uint16Array);
    const c2Intersection = intersectsBoundsFunc(box2, isC2Leaf, score2, depth + 1, nodeIndexOffset + c2 / UINT32_PER_NODE);
    let c2StopTraversal;
    if (c2Intersection === CONTAINED) {
      const offset = getLeftOffset(c2);
      const end = getRightEndOffset(c2);
      const count = end - offset;
      c2StopTraversal = intersectsRangeFunc(offset, count, true, depth + 1, nodeIndexOffset + c2 / UINT32_PER_NODE, box2);
    } else {
      c2StopTraversal = c2Intersection && shapecastTraverse(
        c2,
        geometry,
        intersectsBoundsFunc,
        intersectsRangeFunc,
        nodeScoreFunc,
        nodeIndexOffset,
        depth + 1
      );
    }
    if (c2StopTraversal) return true;
    return false;
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/bvhcast.js
import { Box3 as Box32, Matrix4 } from "three";
var _bufferStack1 = /* @__PURE__ */ new BufferStack.constructor();
var _bufferStack2 = /* @__PURE__ */ new BufferStack.constructor();
var _boxPool = /* @__PURE__ */ new PrimitivePool(() => new Box32());
var _leftBox1 = /* @__PURE__ */ new Box32();
var _rightBox1 = /* @__PURE__ */ new Box32();
var _leftBox2 = /* @__PURE__ */ new Box32();
var _rightBox2 = /* @__PURE__ */ new Box32();
var _active = false;
function bvhcast(bvh, otherBvh, matrixToLocal, intersectsRanges) {
  if (_active) {
    throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");
  }
  _active = true;
  const roots = bvh._roots;
  const otherRoots = otherBvh._roots;
  let result;
  let nodeOffset1 = 0;
  let nodeOffset2 = 0;
  const invMat = new Matrix4().copy(matrixToLocal).invert();
  for (let i = 0, il = roots.length; i < il; i++) {
    _bufferStack1.setBuffer(roots[i]);
    nodeOffset2 = 0;
    const localBox = _boxPool.getPrimitive();
    arrayToBox(BOUNDING_DATA_INDEX(0), _bufferStack1.float32Array, localBox);
    localBox.applyMatrix4(invMat);
    for (let j = 0, jl = otherRoots.length; j < jl; j++) {
      _bufferStack2.setBuffer(otherRoots[j]);
      result = _traverse(
        0,
        0,
        matrixToLocal,
        invMat,
        intersectsRanges,
        nodeOffset1,
        nodeOffset2,
        0,
        0,
        localBox
      );
      _bufferStack2.clearBuffer();
      nodeOffset2 += otherRoots[j].byteLength / BYTES_PER_NODE;
      if (result) {
        break;
      }
    }
    _boxPool.releasePrimitive(localBox);
    _bufferStack1.clearBuffer();
    nodeOffset1 += roots[i].byteLength / BYTES_PER_NODE;
    if (result) {
      break;
    }
  }
  _active = false;
  return result;
}
function _traverse(node1Index32, node2Index32, matrix2to1, matrix1to2, intersectsRangesFunc, node1IndexOffset = 0, node2IndexOffset = 0, depth1 = 0, depth2 = 0, currBox = null, reversed = false) {
  let bufferStack1, bufferStack2;
  if (reversed) {
    bufferStack1 = _bufferStack2;
    bufferStack2 = _bufferStack1;
  } else {
    bufferStack1 = _bufferStack1;
    bufferStack2 = _bufferStack2;
  }
  const float32Array1 = bufferStack1.float32Array, uint32Array1 = bufferStack1.uint32Array, uint16Array1 = bufferStack1.uint16Array, float32Array2 = bufferStack2.float32Array, uint32Array2 = bufferStack2.uint32Array, uint16Array2 = bufferStack2.uint16Array;
  const node1Index16 = node1Index32 * 2;
  const node2Index16 = node2Index32 * 2;
  const isLeaf1 = IS_LEAF(node1Index16, uint16Array1);
  const isLeaf2 = IS_LEAF(node2Index16, uint16Array2);
  let result = false;
  if (isLeaf2 && isLeaf1) {
    if (reversed) {
      result = intersectsRangesFunc(
        OFFSET(node2Index32, uint32Array2),
        COUNT(node2Index32 * 2, uint16Array2),
        OFFSET(node1Index32, uint32Array1),
        COUNT(node1Index32 * 2, uint16Array1),
        depth2,
        node2IndexOffset + node2Index32 / UINT32_PER_NODE,
        depth1,
        node1IndexOffset + node1Index32 / UINT32_PER_NODE
      );
    } else {
      result = intersectsRangesFunc(
        OFFSET(node1Index32, uint32Array1),
        COUNT(node1Index32 * 2, uint16Array1),
        OFFSET(node2Index32, uint32Array2),
        COUNT(node2Index32 * 2, uint16Array2),
        depth1,
        node1IndexOffset + node1Index32 / UINT32_PER_NODE,
        depth2,
        node2IndexOffset + node2Index32 / UINT32_PER_NODE
      );
    }
  } else if (isLeaf2) {
    const newBox = _boxPool.getPrimitive();
    arrayToBox(BOUNDING_DATA_INDEX(node2Index32), float32Array2, newBox);
    newBox.applyMatrix4(matrix2to1);
    const cl1 = LEFT_NODE(node1Index32);
    const cr1 = RIGHT_NODE(node1Index32, uint32Array1);
    arrayToBox(BOUNDING_DATA_INDEX(cl1), float32Array1, _leftBox1);
    arrayToBox(BOUNDING_DATA_INDEX(cr1), float32Array1, _rightBox1);
    const intersectCl1 = newBox.intersectsBox(_leftBox1);
    const intersectCr1 = newBox.intersectsBox(_rightBox1);
    result = intersectCl1 && _traverse(
      node2Index32,
      cl1,
      matrix1to2,
      matrix2to1,
      intersectsRangesFunc,
      node2IndexOffset,
      node1IndexOffset,
      depth2,
      depth1 + 1,
      newBox,
      !reversed
    ) || intersectCr1 && _traverse(
      node2Index32,
      cr1,
      matrix1to2,
      matrix2to1,
      intersectsRangesFunc,
      node2IndexOffset,
      node1IndexOffset,
      depth2,
      depth1 + 1,
      newBox,
      !reversed
    );
    _boxPool.releasePrimitive(newBox);
  } else {
    const cl2 = LEFT_NODE(node2Index32);
    const cr2 = RIGHT_NODE(node2Index32, uint32Array2);
    arrayToBox(BOUNDING_DATA_INDEX(cl2), float32Array2, _leftBox2);
    arrayToBox(BOUNDING_DATA_INDEX(cr2), float32Array2, _rightBox2);
    const leftIntersects = currBox.intersectsBox(_leftBox2);
    const rightIntersects = currBox.intersectsBox(_rightBox2);
    if (leftIntersects && rightIntersects) {
      result = _traverse(
        node1Index32,
        cl2,
        matrix2to1,
        matrix1to2,
        intersectsRangesFunc,
        node1IndexOffset,
        node2IndexOffset,
        depth1,
        depth2 + 1,
        currBox,
        reversed
      ) || _traverse(
        node1Index32,
        cr2,
        matrix2to1,
        matrix1to2,
        intersectsRangesFunc,
        node1IndexOffset,
        node2IndexOffset,
        depth1,
        depth2 + 1,
        currBox,
        reversed
      );
    } else if (leftIntersects) {
      if (isLeaf1) {
        result = _traverse(
          node1Index32,
          cl2,
          matrix2to1,
          matrix1to2,
          intersectsRangesFunc,
          node1IndexOffset,
          node2IndexOffset,
          depth1,
          depth2 + 1,
          currBox,
          reversed
        );
      } else {
        const newBox = _boxPool.getPrimitive();
        newBox.copy(_leftBox2).applyMatrix4(matrix2to1);
        const cl1 = LEFT_NODE(node1Index32);
        const cr1 = RIGHT_NODE(node1Index32, uint32Array1);
        arrayToBox(BOUNDING_DATA_INDEX(cl1), float32Array1, _leftBox1);
        arrayToBox(BOUNDING_DATA_INDEX(cr1), float32Array1, _rightBox1);
        const intersectCl1 = newBox.intersectsBox(_leftBox1);
        const intersectCr1 = newBox.intersectsBox(_rightBox1);
        result = intersectCl1 && _traverse(
          cl2,
          cl1,
          matrix1to2,
          matrix2to1,
          intersectsRangesFunc,
          node2IndexOffset,
          node1IndexOffset,
          depth2,
          depth1 + 1,
          newBox,
          !reversed
        ) || intersectCr1 && _traverse(
          cl2,
          cr1,
          matrix1to2,
          matrix2to1,
          intersectsRangesFunc,
          node2IndexOffset,
          node1IndexOffset,
          depth2,
          depth1 + 1,
          newBox,
          !reversed
        );
        _boxPool.releasePrimitive(newBox);
      }
    } else if (rightIntersects) {
      if (isLeaf1) {
        result = _traverse(
          node1Index32,
          cr2,
          matrix2to1,
          matrix1to2,
          intersectsRangesFunc,
          node1IndexOffset,
          node2IndexOffset,
          depth1,
          depth2 + 1,
          currBox,
          reversed
        );
      } else {
        const newBox = _boxPool.getPrimitive();
        newBox.copy(_rightBox2).applyMatrix4(matrix2to1);
        const cl1 = LEFT_NODE(node1Index32);
        const cr1 = RIGHT_NODE(node1Index32, uint32Array1);
        arrayToBox(BOUNDING_DATA_INDEX(cl1), float32Array1, _leftBox1);
        arrayToBox(BOUNDING_DATA_INDEX(cr1), float32Array1, _rightBox1);
        const intersectCl1 = newBox.intersectsBox(_leftBox1);
        const intersectCr1 = newBox.intersectsBox(_rightBox1);
        result = intersectCl1 && _traverse(
          cr2,
          cl1,
          matrix1to2,
          matrix2to1,
          intersectsRangesFunc,
          node2IndexOffset,
          node1IndexOffset,
          depth2,
          depth1 + 1,
          newBox,
          !reversed
        ) || intersectCr1 && _traverse(
          cr2,
          cr1,
          matrix1to2,
          matrix2to1,
          intersectsRangesFunc,
          node2IndexOffset,
          node1IndexOffset,
          depth2,
          depth1 + 1,
          newBox,
          !reversed
        );
        _boxPool.releasePrimitive(newBox);
      }
    }
  }
  return result;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/BVHTraversalHelper.js
var BVHTraversalHelper = new class {
  constructor() {
    let buffer = null;
    let uint32Array = null;
    let uint16Array = null;
    let traversing = false;
    this.root = null;
    this.buffer = null;
    this.uint32Array = null;
    this.uint16Array = null;
    this.setBVH = (bvh, root) => {
      if (traversing) {
        throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");
      }
      this.root = root;
      this.buffer = buffer = bvh._roots[root];
      this.uint16Array = uint16Array = new Uint16Array(buffer);
      this.uint32Array = uint32Array = new Uint32Array(buffer);
    };
    this.reset = () => {
      this.root = null;
      this.buffer = buffer = null;
      this.uint16Array = uint16Array = null;
      this.uint32Array = uint32Array = null;
    };
    this.getRangeStart = (node32Index) => {
      let node16Index = node32Index * 2;
      while (!IS_LEAF(node16Index, uint16Array)) {
        node32Index = LEFT_NODE(node32Index);
        node16Index = node32Index * 2;
      }
      return OFFSET(node32Index, uint32Array);
    };
    this.getRangeEnd = (node32Index) => {
      let node16Index = node32Index * 2;
      while (!IS_LEAF(node16Index, uint16Array)) {
        node32Index = RIGHT_NODE(node32Index, uint32Array);
        node16Index = node32Index * 2;
      }
      return OFFSET(node32Index, uint32Array) + COUNT(node16Index, uint16Array);
    };
    const walk = (callback, node32Index, depth) => {
      const node16Index = node32Index * 2;
      const isLeaf = IS_LEAF(node16Index, uint16Array);
      const stopTraversal = callback(depth, isLeaf, node32Index);
      if (!stopTraversal && !isLeaf) {
        const left = LEFT_NODE(node32Index);
        const right = RIGHT_NODE(node32Index, uint32Array);
        walk(callback, left, depth + 1);
        walk(callback, right, depth + 1);
      }
    };
    this.traverseBuffer = (callback) => {
      if (traversing) {
        throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");
      }
      traversing = true;
      try {
        walk(callback, 0, 0);
      } finally {
        traversing = false;
      }
    };
    this.traverse = (callback) => {
      this.traverseBuffer((depth, isLeaf, node32Index) => {
        if (isLeaf) {
          const node16Index = node32Index * 2;
          const offset = uint32Array[node32Index + 6];
          const count = uint16Array[node16Index + 14];
          return callback(depth, isLeaf, new Float32Array(buffer, node32Index * 4, 6), offset, count);
        } else {
          const splitAxis = SPLIT_AXIS(node32Index, uint32Array);
          return callback(depth, isLeaf, new Float32Array(buffer, node32Index * 4, 6), splitAxis);
        }
      });
    };
  }
}();

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/BVH.js
var _tempBox = /* @__PURE__ */ new Box33();
var _tempBuffer = /* @__PURE__ */ new Float32Array(6);
var BVH = class {
  constructor() {
    this._roots = null;
    this.primitiveBuffer = null;
    this.primitiveBufferStride = null;
  }
  init(options) {
    options = {
      ...DEFAULT_OPTIONS,
      ...options
    };
    if ("maxLeafSize" in options) {
      console.warn('BVH: "maxLeafSize" option has been deprecated. Use "targetLeafSize", instead.');
      options = {
        ...options,
        targetLeafSize: options.maxLeafSize
      };
    }
    buildPackedTree(this, options);
  }
  getRootRanges() {
    throw new Error("BVH: getRootRanges() not implemented");
  }
  // write the i-th primitive bounds in a 6-value min / max format to the buffer
  // starting at the given "writeOffset"
  writePrimitiveBounds() {
    throw new Error("BVH: writePrimitiveBounds() not implemented");
  }
  // writes the union bounds of all primitives in the given range in a min / max format
  // to the buffer
  writePrimitiveRangeBounds(offset, count, targetBuffer, baseIndex) {
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
    for (let i = offset, end = offset + count; i < end; i++) {
      this.writePrimitiveBounds(i, _tempBuffer, 0);
      const [lx, ly, lz, rx, ry, rz] = _tempBuffer;
      if (lx < minX) minX = lx;
      if (rx > maxX) maxX = rx;
      if (ly < minY) minY = ly;
      if (ry > maxY) maxY = ry;
      if (lz < minZ) minZ = lz;
      if (rz > maxZ) maxZ = rz;
    }
    targetBuffer[baseIndex + 0] = minX;
    targetBuffer[baseIndex + 1] = minY;
    targetBuffer[baseIndex + 2] = minZ;
    targetBuffer[baseIndex + 3] = maxX;
    targetBuffer[baseIndex + 4] = maxY;
    targetBuffer[baseIndex + 5] = maxZ;
    return targetBuffer;
  }
  computePrimitiveBounds(offset, count, targetBuffer) {
    const boundsOffset = targetBuffer.offset || 0;
    for (let i = offset, end = offset + count; i < end; i++) {
      this.writePrimitiveBounds(i, _tempBuffer, 0);
      const [lx, ly, lz, rx, ry, rz] = _tempBuffer;
      const cx = (lx + rx) / 2;
      const cy = (ly + ry) / 2;
      const cz = (lz + rz) / 2;
      const hx = (rx - lx) / 2;
      const hy = (ry - ly) / 2;
      const hz = (rz - lz) / 2;
      const baseIndex = (i - boundsOffset) * 6;
      targetBuffer[baseIndex + 0] = cx;
      targetBuffer[baseIndex + 1] = hx + (Math.abs(cx) + hx) * FLOAT32_EPSILON;
      targetBuffer[baseIndex + 2] = cy;
      targetBuffer[baseIndex + 3] = hy + (Math.abs(cy) + hy) * FLOAT32_EPSILON;
      targetBuffer[baseIndex + 4] = cz;
      targetBuffer[baseIndex + 5] = hz + (Math.abs(cz) + hz) * FLOAT32_EPSILON;
    }
    return targetBuffer;
  }
  /**
   * Adjusts all primitive offsets stored in the BVH leaf nodes by the given value. Useful when
   * geometry buffers have been shifted or compacted (e.g. when merging geometries).
   * @param {number} offset
   */
  shiftPrimitiveOffsets(offset) {
    const indirectBuffer = this._indirectBuffer;
    if (indirectBuffer) {
      for (let i = 0, l = indirectBuffer.length; i < l; i++) {
        indirectBuffer[i] += offset;
      }
    } else {
      const roots = this._roots;
      for (let rootIndex = 0; rootIndex < roots.length; rootIndex++) {
        const root = roots[rootIndex];
        const uint32Array = new Uint32Array(root);
        const uint16Array = new Uint16Array(root);
        const totalNodes = root.byteLength / BYTES_PER_NODE;
        for (let node = 0; node < totalNodes; node++) {
          const node32Index = UINT32_PER_NODE * node;
          const node16Index = 2 * node32Index;
          if (IS_LEAF(node16Index, uint16Array)) {
            uint32Array[node32Index + 6] += offset;
          }
        }
      }
    }
  }
  /**
   * Traverses all nodes of the BVH, invoking a callback for each node.
   *
   * For leaf nodes the callback receives `( depth, isLeaf, boundingData, offset, count )`.
   * For internal nodes it receives `( depth, isLeaf, boundingData, splitAxis )` and may
   * return `true` to stop descending into that node's children.
   *
   * @param {Function} callback
   * @param {number} [rootIndex=0]
   */
  traverse(callback, rootIndex = 0) {
    BVHTraversalHelper.setBVH(this, rootIndex);
    BVHTraversalHelper.traverse(callback);
    BVHTraversalHelper.reset();
  }
  /**
   * Refits all BVH node bounds to reflect the current primitive positions. Faster than
   * rebuilding the BVH but produces a less optimal tree after large vertex deformations.
   */
  refit() {
    const roots = this._roots;
    for (let rootIndex = 0, rootCount = roots.length; rootIndex < rootCount; rootIndex++) {
      const buffer = roots[rootIndex];
      const uint32Array = new Uint32Array(buffer);
      const uint16Array = new Uint16Array(buffer);
      const float32Array = new Float32Array(buffer);
      const totalNodes = buffer.byteLength / BYTES_PER_NODE;
      for (let nodeIndex = totalNodes - 1; nodeIndex >= 0; nodeIndex--) {
        const nodeIndex32 = nodeIndex * UINT32_PER_NODE;
        const nodeIndex16 = nodeIndex32 * 2;
        const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
        if (isLeaf) {
          const offset = OFFSET(nodeIndex32, uint32Array);
          const count = COUNT(nodeIndex16, uint16Array);
          this.writePrimitiveRangeBounds(offset, count, _tempBuffer, 0);
          float32Array.set(_tempBuffer, nodeIndex32);
        } else {
          const left = LEFT_NODE(nodeIndex32);
          const right = RIGHT_NODE(nodeIndex32, uint32Array);
          for (let i = 0; i < 3; i++) {
            const leftMin = float32Array[left + i];
            const leftMax = float32Array[left + i + 3];
            const rightMin = float32Array[right + i];
            const rightMax = float32Array[right + i + 3];
            float32Array[nodeIndex32 + i] = leftMin < rightMin ? leftMin : rightMin;
            float32Array[nodeIndex32 + i + 3] = leftMax > rightMax ? leftMax : rightMax;
          }
        }
      }
    }
  }
  /**
   * Computes the axis-aligned bounding box of all primitives in the BVH.
   * @param {Box3} target - Target box to write the result into.
   * @returns {Box3}
   */
  getBoundingBox(target) {
    target.makeEmpty();
    const roots = this._roots;
    roots.forEach((buffer) => {
      arrayToBox(0, new Float32Array(buffer), _tempBox);
      target.union(_tempBox);
    });
    return target;
  }
  /**
   * A generalized traversal function for performing spatial queries against the BVH. Returns
   * `true` as soon as a primitive has been reported as intersected. The tree is traversed
   * depth-first; `boundsTraverseOrder` controls which child is visited first. Returning
   * `CONTAINED` from `intersectsBounds` skips further child traversal and intersects all
   * primitives in that subtree immediately.
   *
   * @param {Object} callbacks
   * @param {IntersectsBoundsCallback} callbacks.intersectsBounds
   * @param {IntersectsRangeCallback} [callbacks.intersectsRange]
   * @param {BoundsTraverseOrderCallback} [callbacks.boundsTraverseOrder]
   * @returns {boolean}
   */
  // TODO: see if we can get rid of "iterateFunc" here as well as the primitive so the function
  // API aligns with the "shapecast" implementation
  shapecast(callbacks) {
    let {
      boundsTraverseOrder,
      intersectsBounds,
      intersectsRange,
      intersectsPrimitive,
      scratchPrimitive,
      iterate
    } = callbacks;
    if (intersectsRange && intersectsPrimitive) {
      const originalIntersectsRange = intersectsRange;
      intersectsRange = (offset, count, contained, depth, nodeIndex) => {
        if (!originalIntersectsRange(offset, count, contained, depth, nodeIndex)) {
          return iterate(offset, count, this, intersectsPrimitive, contained, depth, scratchPrimitive);
        }
        return true;
      };
    } else if (!intersectsRange) {
      if (intersectsPrimitive) {
        intersectsRange = (offset, count, contained, depth) => {
          return iterate(offset, count, this, intersectsPrimitive, contained, depth, scratchPrimitive);
        };
      } else {
        intersectsRange = (offset, count, contained) => {
          return contained;
        };
      }
    }
    let result = false;
    let nodeOffset = 0;
    const roots = this._roots;
    for (let i = 0, l = roots.length; i < l; i++) {
      const root = roots[i];
      result = shapecast(this, i, intersectsBounds, intersectsRange, boundsTraverseOrder, nodeOffset);
      if (result) {
        break;
      }
      nodeOffset += root.byteLength / BYTES_PER_NODE;
    }
    return result;
  }
  /**
   * Simultaneously traverses two BVH structures to find intersecting primitive pairs. Returns
   * `true` as soon as any intersection is reported. Both trees are traversed depth-first with
   * alternating descent. `matrixToLocal` transforms `otherBvh` into the local space of this BVH.
   *
   * @param {BVH} otherBvh
   * @param {Matrix4} matrixToLocal
   * @param {Object} callbacks
   * @param {IntersectsRangesCallback} callbacks.intersectsRanges
   * @returns {boolean}
   */
  bvhcast(otherBvh, matrixToLocal, callbacks) {
    let { intersectsRanges } = callbacks;
    return bvhcast(this, otherBvh, matrixToLocal, intersectsRanges);
  }
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/GeometryBVH.js
import { Box3 as Box34 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/BufferUtils.js
function isSharedArrayBufferSupported() {
  return typeof SharedArrayBuffer !== "undefined";
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/geometryUtils.js
import { BufferAttribute } from "three";
function getVertexCount(geo) {
  return geo.index ? geo.index.count : geo.attributes.position.count;
}
function getTriCount(geo) {
  return getVertexCount(geo) / 3;
}
function getIndexArray(vertexCount, BufferConstructor = ArrayBuffer) {
  if (vertexCount > 65535) {
    return new Uint32Array(new BufferConstructor(4 * vertexCount));
  } else {
    return new Uint16Array(new BufferConstructor(2 * vertexCount));
  }
}
function ensureIndex(geo, options) {
  if (!geo.index) {
    const vertexCount = geo.attributes.position.count;
    const BufferConstructor = options.useSharedArrayBuffer ? SharedArrayBuffer : ArrayBuffer;
    const index = getIndexArray(vertexCount, BufferConstructor);
    geo.setIndex(new BufferAttribute(index, 1));
    for (let i = 0; i < vertexCount; i++) {
      index[i] = i;
    }
  }
}
function getFullPrimitiveRange(geo, range, stride) {
  const primitiveCount = getVertexCount(geo) / stride;
  const drawRange = range ? range : geo.drawRange;
  const start = drawRange.start / stride;
  const end = (drawRange.start + drawRange.count) / stride;
  const offset = Math.max(0, start);
  const count = Math.min(primitiveCount, end) - offset;
  return {
    offset: Math.floor(offset),
    count: Math.floor(count)
  };
}
function getPrimitiveGroupRanges(geo, stride) {
  return geo.groups.map((group) => ({
    offset: group.start / stride,
    count: group.count / stride
  }));
}
function getRootPrimitiveRanges(geo, range, stride) {
  const drawRange = getFullPrimitiveRange(geo, range, stride);
  const primitiveRanges = getPrimitiveGroupRanges(geo, stride);
  if (!primitiveRanges.length) {
    return [drawRange];
  }
  const ranges = [];
  const drawRangeStart = drawRange.offset;
  const drawRangeEnd = drawRange.offset + drawRange.count;
  const primitiveCount = getVertexCount(geo) / stride;
  const events = [];
  for (const group of primitiveRanges) {
    const { offset, count } = group;
    const groupStart = offset;
    const groupCount = isFinite(count) ? count : primitiveCount - offset;
    const groupEnd = offset + groupCount;
    if (groupStart < drawRangeEnd && groupEnd > drawRangeStart) {
      events.push({ pos: Math.max(drawRangeStart, groupStart), isStart: true });
      events.push({ pos: Math.min(drawRangeEnd, groupEnd), isStart: false });
    }
  }
  events.sort((a, b) => {
    if (a.pos !== b.pos) {
      return a.pos - b.pos;
    } else {
      return a.type === "end" ? -1 : 1;
    }
  });
  let activeGroups = 0;
  let lastPos = null;
  for (const event of events) {
    const newPos = event.pos;
    if (activeGroups !== 0 && newPos !== lastPos) {
      ranges.push({
        offset: lastPos,
        count: newPos - lastPos
      });
    }
    activeGroups += event.isStart ? 1 : -1;
    lastPos = newPos;
  }
  return ranges;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/GeometryBVH.js
function generateIndirectBuffer(ranges, useSharedArrayBuffer) {
  const lastRange = ranges[ranges.length - 1];
  const useUint32 = lastRange.offset + lastRange.count > 2 ** 16;
  const length = ranges.reduce((acc, val) => acc + val.count, 0);
  const byteCount = useUint32 ? 4 : 2;
  const buffer = useSharedArrayBuffer ? new SharedArrayBuffer(length * byteCount) : new ArrayBuffer(length * byteCount);
  const indirectBuffer = useUint32 ? new Uint32Array(buffer) : new Uint16Array(buffer);
  let index = 0;
  for (let r = 0; r < ranges.length; r++) {
    const { offset, count } = ranges[r];
    for (let i = 0; i < count; i++) {
      indirectBuffer[index + i] = offset + i;
    }
    index += count;
  }
  return indirectBuffer;
}
var GeometryBVH = class extends BVH {
  /**
   * Whether the BVH was built in indirect mode.
   * @type {boolean}
   * @readonly
   */
  get indirect() {
    return !!this._indirectBuffer;
  }
  get primitiveStride() {
    return null;
  }
  get primitiveBufferStride() {
    return this.indirect ? 1 : this.primitiveStride;
  }
  set primitiveBufferStride(v) {
  }
  get primitiveBuffer() {
    return this.indirect ? this._indirectBuffer : this.geometry.index.array;
  }
  set primitiveBuffer(v) {
  }
  constructor(geometry, options = {}) {
    if (!geometry.isBufferGeometry) {
      throw new Error("BVH: Only BufferGeometries are supported.");
    } else if (geometry.index && geometry.index.isInterleavedBufferAttribute) {
      throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.");
    }
    if (options.useSharedArrayBuffer && !isSharedArrayBufferSupported()) {
      throw new Error("BVH: SharedArrayBuffer is not available.");
    }
    super();
    this.geometry = geometry;
    this.resolvePrimitiveIndex = options.indirect ? (i) => this._indirectBuffer[i] : (i) => i;
    this.primitiveBuffer = null;
    this.primitiveBufferStride = null;
    this._indirectBuffer = null;
    options = {
      ...DEFAULT_OPTIONS,
      ...options
    };
    if (!options[SKIP_GENERATION]) {
      this.init(options);
    }
  }
  init(options) {
    const { geometry, primitiveStride } = this;
    if (options.indirect) {
      const ranges = getRootPrimitiveRanges(geometry, options.range, primitiveStride);
      const indirectBuffer = generateIndirectBuffer(ranges, options.useSharedArrayBuffer);
      this._indirectBuffer = indirectBuffer;
    } else {
      ensureIndex(geometry, options);
    }
    super.init(options);
    if (!geometry.boundingBox && options.setBoundingBox) {
      geometry.boundingBox = this.getBoundingBox(new Box34());
    }
  }
  // Abstract methods to be implemented by subclasses
  getRootRanges(range) {
    if (this.indirect) {
      return [{ offset: 0, count: this._indirectBuffer.length }];
    } else {
      return getRootPrimitiveRanges(this.geometry, range, this.primitiveStride);
    }
  }
  raycastObject3D() {
    throw new Error("BVH: raycastObject3D() not implemented");
  }
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/MeshBVH.js
import { BufferAttribute as BufferAttribute2, FrontSide, Ray, Vector3 as Vector310, Matrix4 as Matrix47 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/OrientedBox.js
import { Vector3 as Vector34, Matrix4 as Matrix42, Line3 as Line33 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/SeparatingAxisBounds.js
import { Vector3 } from "three";
var SeparatingAxisBounds = class {
  constructor() {
    this.min = Infinity;
    this.max = -Infinity;
  }
  setFromPointsField(points, field) {
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0, l = points.length; i < l; i++) {
      const p = points[i];
      const val = p[field];
      min = val < min ? val : min;
      max = val > max ? val : max;
    }
    this.min = min;
    this.max = max;
  }
  setFromPoints(axis, points) {
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0, l = points.length; i < l; i++) {
      const p = points[i];
      const val = axis.dot(p);
      min = val < min ? val : min;
      max = val > max ? val : max;
    }
    this.min = min;
    this.max = max;
  }
  isSeparated(other) {
    return this.min > other.max || other.min > this.max;
  }
};
SeparatingAxisBounds.prototype.setFromBox = /* @__PURE__ */ (function() {
  const p = /* @__PURE__ */ new Vector3();
  return function setFromBox(axis, box) {
    const boxMin = box.min;
    const boxMax = box.max;
    let min = Infinity;
    let max = -Infinity;
    for (let x = 0; x <= 1; x++) {
      for (let y = 0; y <= 1; y++) {
        for (let z = 0; z <= 1; z++) {
          p.x = boxMin.x * x + boxMax.x * (1 - x);
          p.y = boxMin.y * y + boxMax.y * (1 - y);
          p.z = boxMin.z * z + boxMax.z * (1 - z);
          const val = axis.dot(p);
          min = Math.min(val, min);
          max = Math.max(val, max);
        }
      }
    }
    this.min = min;
    this.max = max;
  };
})();

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/ExtendedTriangle.js
import { Triangle, Vector3 as Vector33, Vector2 as Vector22, Line3 as Line32, Plane as Plane2 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/MathUtilities.js
import { Vector3 as Vector32, Vector2, Plane, Line3 } from "three";
var closestPointLineToLine = /* @__PURE__ */ (function() {
  const dir1 = /* @__PURE__ */ new Vector32();
  const dir2 = /* @__PURE__ */ new Vector32();
  const v02 = /* @__PURE__ */ new Vector32();
  return function closestPointLineToLine2(l1, l2, result) {
    const v0 = l1.start;
    const v10 = dir1;
    const v2 = l2.start;
    const v32 = dir2;
    v02.subVectors(v0, v2);
    dir1.subVectors(l1.end, l1.start);
    dir2.subVectors(l2.end, l2.start);
    const d0232 = v02.dot(v32);
    const d3210 = v32.dot(v10);
    const d3232 = v32.dot(v32);
    const d0210 = v02.dot(v10);
    const d1010 = v10.dot(v10);
    const denom = d1010 * d3232 - d3210 * d3210;
    let d, d2;
    if (denom !== 0) {
      d = (d0232 * d3210 - d0210 * d3232) / denom;
    } else {
      d = 0;
    }
    d2 = (d0232 + d * d3210) / d3232;
    result.x = d;
    result.y = d2;
  };
})();
var closestPointsSegmentToSegment = /* @__PURE__ */ (function() {
  const paramResult = /* @__PURE__ */ new Vector2();
  const temp14 = /* @__PURE__ */ new Vector32();
  const temp23 = /* @__PURE__ */ new Vector32();
  return function closestPointsSegmentToSegment2(l1, l2, target1, target2) {
    closestPointLineToLine(l1, l2, paramResult);
    let d = paramResult.x;
    let d2 = paramResult.y;
    if (d >= 0 && d <= 1 && d2 >= 0 && d2 <= 1) {
      l1.at(d, target1);
      l2.at(d2, target2);
      return;
    } else if (d >= 0 && d <= 1) {
      if (d2 < 0) {
        l2.at(0, target2);
      } else {
        l2.at(1, target2);
      }
      l1.closestPointToPoint(target2, true, target1);
      return;
    } else if (d2 >= 0 && d2 <= 1) {
      if (d < 0) {
        l1.at(0, target1);
      } else {
        l1.at(1, target1);
      }
      l2.closestPointToPoint(target1, true, target2);
      return;
    } else {
      let p;
      if (d < 0) {
        p = l1.start;
      } else {
        p = l1.end;
      }
      let p2;
      if (d2 < 0) {
        p2 = l2.start;
      } else {
        p2 = l2.end;
      }
      const closestPoint = temp14;
      const closestPoint2 = temp23;
      l1.closestPointToPoint(p2, true, temp14);
      l2.closestPointToPoint(p, true, temp23);
      if (closestPoint.distanceToSquared(p2) <= closestPoint2.distanceToSquared(p)) {
        target1.copy(closestPoint);
        target2.copy(p2);
        return;
      } else {
        target1.copy(p);
        target2.copy(closestPoint2);
        return;
      }
    }
  };
})();
var sphereIntersectTriangle = /* @__PURE__ */ (function() {
  const closestPointTemp = /* @__PURE__ */ new Vector32();
  const projectedPointTemp = /* @__PURE__ */ new Vector32();
  const planeTemp = /* @__PURE__ */ new Plane();
  const lineTemp = /* @__PURE__ */ new Line3();
  return function sphereIntersectTriangle2(sphere, triangle4) {
    const { radius, center } = sphere;
    const { a, b, c } = triangle4;
    lineTemp.start = a;
    lineTemp.end = b;
    const closestPoint1 = lineTemp.closestPointToPoint(center, true, closestPointTemp);
    if (closestPoint1.distanceTo(center) <= radius) return true;
    lineTemp.start = a;
    lineTemp.end = c;
    const closestPoint2 = lineTemp.closestPointToPoint(center, true, closestPointTemp);
    if (closestPoint2.distanceTo(center) <= radius) return true;
    lineTemp.start = b;
    lineTemp.end = c;
    const closestPoint3 = lineTemp.closestPointToPoint(center, true, closestPointTemp);
    if (closestPoint3.distanceTo(center) <= radius) return true;
    const plane = triangle4.getPlane(planeTemp);
    const dp = Math.abs(plane.distanceToPoint(center));
    if (dp <= radius) {
      const pp = plane.projectPoint(center, projectedPointTemp);
      const cp = triangle4.containsPoint(pp);
      if (cp) return true;
    }
    return false;
  };
})();

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/ExtendedTriangle.js
var componentKeys = ["x", "y", "z"];
var ZERO_EPSILON = 1e-15;
var ZERO_EPSILON_SQR = ZERO_EPSILON * ZERO_EPSILON;
function isNearZero(value) {
  return Math.abs(value) < ZERO_EPSILON;
}
var ExtendedTriangle = class extends Triangle {
  constructor(...args) {
    super(...args);
    this.isExtendedTriangle = true;
    this.satAxes = new Array(4).fill().map(() => new Vector33());
    this.satBounds = new Array(4).fill().map(() => new SeparatingAxisBounds());
    this.points = [this.a, this.b, this.c];
    this.plane = new Plane2();
    this.isDegenerateIntoSegment = false;
    this.isDegenerateIntoPoint = false;
    this.degenerateSegment = new Line32();
    this.needsUpdate = true;
  }
  /**
   * Returns whether the triangle intersects the given sphere.
   * @param {Sphere} sphere
   * @returns {boolean}
   */
  intersectsSphere(sphere) {
    return sphereIntersectTriangle(sphere, this);
  }
  update() {
    const a = this.a;
    const b = this.b;
    const c = this.c;
    const points = this.points;
    const satAxes = this.satAxes;
    const satBounds = this.satBounds;
    const axis0 = satAxes[0];
    const sab0 = satBounds[0];
    this.getNormal(axis0);
    sab0.setFromPoints(axis0, points);
    const axis1 = satAxes[1];
    const sab1 = satBounds[1];
    axis1.subVectors(a, b);
    sab1.setFromPoints(axis1, points);
    const axis2 = satAxes[2];
    const sab2 = satBounds[2];
    axis2.subVectors(b, c);
    sab2.setFromPoints(axis2, points);
    const axis3 = satAxes[3];
    const sab3 = satBounds[3];
    axis3.subVectors(c, a);
    sab3.setFromPoints(axis3, points);
    const lengthAB = axis1.length();
    const lengthBC = axis2.length();
    const lengthCA = axis3.length();
    this.isDegenerateIntoPoint = false;
    this.isDegenerateIntoSegment = false;
    if (lengthAB < ZERO_EPSILON) {
      if (lengthBC < ZERO_EPSILON || lengthCA < ZERO_EPSILON) {
        this.isDegenerateIntoPoint = true;
      } else {
        this.isDegenerateIntoSegment = true;
        this.degenerateSegment.start.copy(a);
        this.degenerateSegment.end.copy(c);
      }
    } else if (lengthBC < ZERO_EPSILON) {
      if (lengthCA < ZERO_EPSILON) {
        this.isDegenerateIntoPoint = true;
      } else {
        this.isDegenerateIntoSegment = true;
        this.degenerateSegment.start.copy(b);
        this.degenerateSegment.end.copy(a);
      }
    } else if (lengthCA < ZERO_EPSILON) {
      this.isDegenerateIntoSegment = true;
      this.degenerateSegment.start.copy(c);
      this.degenerateSegment.end.copy(b);
    }
    this.plane.setFromNormalAndCoplanarPoint(axis0, a);
    this.needsUpdate = false;
  }
};
ExtendedTriangle.prototype.closestPointToSegment = /* @__PURE__ */ (function() {
  const point1 = /* @__PURE__ */ new Vector33();
  const point2 = /* @__PURE__ */ new Vector33();
  const edge = /* @__PURE__ */ new Line32();
  return function distanceToSegment(segment, target1 = null, target2 = null) {
    if (this.needsUpdate) {
      this.update();
    }
    const { start, end } = segment;
    const points = this.points;
    let distSq;
    let closestDistanceSq = Infinity;
    const startDist = this.plane.distanceToPoint(start);
    const endDist = this.plane.distanceToPoint(end);
    if (startDist * endDist < 0 && this.plane.intersectLine(segment, point1) !== null && this.containsPoint(point1)) {
      if (target1) target1.copy(point1);
      if (target2) target2.copy(point1);
      return 0;
    }
    for (let i = 0; i < 3; i++) {
      const nexti = (i + 1) % 3;
      edge.start.copy(points[i]);
      edge.end.copy(points[nexti]);
      closestPointsSegmentToSegment(edge, segment, point1, point2);
      distSq = point1.distanceToSquared(point2);
      if (distSq < closestDistanceSq) {
        closestDistanceSq = distSq;
        if (target1) target1.copy(point1);
        if (target2) target2.copy(point2);
      }
    }
    this.closestPointToPoint(start, point1);
    distSq = start.distanceToSquared(point1);
    if (distSq < closestDistanceSq) {
      closestDistanceSq = distSq;
      if (target1) target1.copy(point1);
      if (target2) target2.copy(start);
    }
    this.closestPointToPoint(end, point1);
    distSq = end.distanceToSquared(point1);
    if (distSq < closestDistanceSq) {
      closestDistanceSq = distSq;
      if (target1) target1.copy(point1);
      if (target2) target2.copy(end);
    }
    return Math.sqrt(closestDistanceSq);
  };
})();
ExtendedTriangle.prototype.intersectsTriangle = /* @__PURE__ */ (function() {
  const saTri2 = /* @__PURE__ */ new ExtendedTriangle();
  const cachedSatBounds = /* @__PURE__ */ new SeparatingAxisBounds();
  const cachedSatBounds2 = /* @__PURE__ */ new SeparatingAxisBounds();
  const tmpVec = /* @__PURE__ */ new Vector33();
  const dir1 = /* @__PURE__ */ new Vector33();
  const dir2 = /* @__PURE__ */ new Vector33();
  const tempDir = /* @__PURE__ */ new Vector33();
  const edge1 = /* @__PURE__ */ new Line32();
  const edge2 = /* @__PURE__ */ new Line32();
  const tempPoint = /* @__PURE__ */ new Vector33();
  const bounds1 = /* @__PURE__ */ new Vector22();
  const bounds2 = /* @__PURE__ */ new Vector22();
  function coplanarIntersectsTriangle(self, other, target, suppressLog) {
    const planeNormal = tmpVec;
    if (!self.isDegenerateIntoPoint && !self.isDegenerateIntoSegment) {
      planeNormal.copy(self.plane.normal);
    } else {
      planeNormal.copy(other.plane.normal);
    }
    const satBounds1 = self.satBounds;
    const satAxes1 = self.satAxes;
    for (let i = 1; i < 4; i++) {
      const sb = satBounds1[i];
      const sa = satAxes1[i];
      cachedSatBounds.setFromPoints(sa, other.points);
      if (sb.isSeparated(cachedSatBounds)) return false;
      tempDir.copy(planeNormal).cross(sa);
      cachedSatBounds.setFromPoints(tempDir, self.points);
      cachedSatBounds2.setFromPoints(tempDir, other.points);
      if (cachedSatBounds.isSeparated(cachedSatBounds2)) return false;
    }
    const satBounds2 = other.satBounds;
    const satAxes2 = other.satAxes;
    for (let i = 1; i < 4; i++) {
      const sb = satBounds2[i];
      const sa = satAxes2[i];
      cachedSatBounds.setFromPoints(sa, self.points);
      if (sb.isSeparated(cachedSatBounds)) return false;
      tempDir.crossVectors(planeNormal, sa);
      cachedSatBounds.setFromPoints(tempDir, self.points);
      cachedSatBounds2.setFromPoints(tempDir, other.points);
      if (cachedSatBounds.isSeparated(cachedSatBounds2)) return false;
    }
    if (target) {
      if (!suppressLog) {
        console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0.");
      }
      target.start.set(0, 0, 0);
      target.end.set(0, 0, 0);
    }
    return true;
  }
  function findSingleBounds(a, b, c, aProj, bProj, cProj, aDist, bDist, cDist, bounds, edge) {
    let t = aDist / (aDist - bDist);
    bounds.x = aProj + (bProj - aProj) * t;
    edge.start.subVectors(b, a).multiplyScalar(t).add(a);
    t = aDist / (aDist - cDist);
    bounds.y = aProj + (cProj - aProj) * t;
    edge.end.subVectors(c, a).multiplyScalar(t).add(a);
  }
  function findIntersectionLineBounds(self, aProj, bProj, cProj, abDist, acDist, aDist, bDist, cDist, bounds, edge) {
    if (abDist > 0) {
      findSingleBounds(self.c, self.a, self.b, cProj, aProj, bProj, cDist, aDist, bDist, bounds, edge);
    } else if (acDist > 0) {
      findSingleBounds(self.b, self.a, self.c, bProj, aProj, cProj, bDist, aDist, cDist, bounds, edge);
    } else if (bDist * cDist > 0 || aDist != 0) {
      findSingleBounds(self.a, self.b, self.c, aProj, bProj, cProj, aDist, bDist, cDist, bounds, edge);
    } else if (bDist != 0) {
      findSingleBounds(self.b, self.a, self.c, bProj, aProj, cProj, bDist, aDist, cDist, bounds, edge);
    } else if (cDist != 0) {
      findSingleBounds(self.c, self.a, self.b, cProj, aProj, bProj, cDist, aDist, bDist, bounds, edge);
    } else {
      return true;
    }
    return false;
  }
  function intersectTriangleSegment(triangle4, degenerateTriangle, target, suppressLog) {
    const segment = degenerateTriangle.degenerateSegment;
    const startDist = triangle4.plane.distanceToPoint(segment.start);
    const endDist = triangle4.plane.distanceToPoint(segment.end);
    if (isNearZero(startDist)) {
      if (isNearZero(endDist)) {
        return coplanarIntersectsTriangle(triangle4, degenerateTriangle, target, suppressLog);
      } else {
        if (target) {
          target.start.copy(segment.start);
          target.end.copy(segment.start);
        }
        return triangle4.containsPoint(segment.start);
      }
    } else if (isNearZero(endDist)) {
      if (target) {
        target.start.copy(segment.end);
        target.end.copy(segment.end);
      }
      return triangle4.containsPoint(segment.end);
    } else {
      if (triangle4.plane.intersectLine(segment, tmpVec) != null) {
        if (target) {
          target.start.copy(tmpVec);
          target.end.copy(tmpVec);
        }
        return triangle4.containsPoint(tmpVec);
      } else {
        return false;
      }
    }
  }
  function intersectTrianglePoint(triangle4, degenerateTriangle, target) {
    const point = degenerateTriangle.a;
    if (isNearZero(triangle4.plane.distanceToPoint(point)) && triangle4.containsPoint(point)) {
      if (target) {
        target.start.copy(point);
        target.end.copy(point);
      }
      return true;
    } else {
      return false;
    }
  }
  function intersectSegmentPoint(segmentTri, pointTri, target) {
    const segment = segmentTri.degenerateSegment;
    const point = pointTri.a;
    segment.closestPointToPoint(point, true, tmpVec);
    if (point.distanceToSquared(tmpVec) < ZERO_EPSILON_SQR) {
      if (target) {
        target.start.copy(point);
        target.end.copy(point);
      }
      return true;
    } else {
      return false;
    }
  }
  function handleDegenerateCases(self, other, target, suppressLog) {
    if (self.isDegenerateIntoSegment) {
      if (other.isDegenerateIntoSegment) {
        const segment1 = self.degenerateSegment;
        const segment2 = other.degenerateSegment;
        const delta1 = dir1;
        const delta2 = dir2;
        segment1.delta(delta1);
        segment2.delta(delta2);
        const startDelta = tmpVec.subVectors(segment2.start, segment1.start);
        const denom = delta1.x * delta2.y - delta1.y * delta2.x;
        if (isNearZero(denom)) {
          return false;
        }
        const t = (startDelta.x * delta2.y - startDelta.y * delta2.x) / denom;
        const u = -(delta1.x * startDelta.y - delta1.y * startDelta.x) / denom;
        if (t < 0 || t > 1 || u < 0 || u > 1) {
          return false;
        }
        const z1 = segment1.start.z + delta1.z * t;
        const z2 = segment2.start.z + delta2.z * u;
        if (isNearZero(z1 - z2)) {
          if (target) {
            target.start.copy(segment1.start).addScaledVector(delta1, t);
            target.end.copy(segment1.start).addScaledVector(delta1, t);
          }
          return true;
        } else {
          return false;
        }
      } else if (other.isDegenerateIntoPoint) {
        return intersectSegmentPoint(self, other, target);
      } else {
        return intersectTriangleSegment(other, self, target, suppressLog);
      }
    } else if (self.isDegenerateIntoPoint) {
      if (other.isDegenerateIntoPoint) {
        if (other.a.distanceToSquared(self.a) < ZERO_EPSILON_SQR) {
          if (target) {
            target.start.copy(self.a);
            target.end.copy(self.a);
          }
          return true;
        } else {
          return false;
        }
      } else if (other.isDegenerateIntoSegment) {
        return intersectSegmentPoint(other, self, target);
      } else {
        return intersectTrianglePoint(other, self, target);
      }
    } else {
      if (other.isDegenerateIntoPoint) {
        return intersectTrianglePoint(self, other, target);
      } else if (other.isDegenerateIntoSegment) {
        return intersectTriangleSegment(self, other, target, suppressLog);
      }
    }
  }
  return function intersectsTriangle(other, target = null, suppressLog = false) {
    if (this.needsUpdate) {
      this.update();
    }
    if (!other.isExtendedTriangle) {
      saTri2.copy(other);
      saTri2.update();
      other = saTri2;
    } else if (other.needsUpdate) {
      other.update();
    }
    const res = handleDegenerateCases(this, other, target, suppressLog);
    if (res !== void 0) {
      return res;
    }
    const plane1 = this.plane;
    const plane2 = other.plane;
    let a1Dist = plane2.distanceToPoint(this.a);
    let b1Dist = plane2.distanceToPoint(this.b);
    let c1Dist = plane2.distanceToPoint(this.c);
    if (isNearZero(a1Dist))
      a1Dist = 0;
    if (isNearZero(b1Dist))
      b1Dist = 0;
    if (isNearZero(c1Dist))
      c1Dist = 0;
    const a1b1Dist = a1Dist * b1Dist;
    const a1c1Dist = a1Dist * c1Dist;
    if (a1b1Dist > 0 && a1c1Dist > 0) {
      return false;
    }
    let a2Dist = plane1.distanceToPoint(other.a);
    let b2Dist = plane1.distanceToPoint(other.b);
    let c2Dist = plane1.distanceToPoint(other.c);
    if (isNearZero(a2Dist))
      a2Dist = 0;
    if (isNearZero(b2Dist))
      b2Dist = 0;
    if (isNearZero(c2Dist))
      c2Dist = 0;
    const a2b2Dist = a2Dist * b2Dist;
    const a2c2Dist = a2Dist * c2Dist;
    if (a2b2Dist > 0 && a2c2Dist > 0) {
      return false;
    }
    dir1.copy(plane1.normal);
    dir2.copy(plane2.normal);
    const intersectionLine = dir1.cross(dir2);
    let componentIndex = 0;
    let maxComponent = Math.abs(intersectionLine.x);
    const comp1 = Math.abs(intersectionLine.y);
    if (comp1 > maxComponent) {
      maxComponent = comp1;
      componentIndex = 1;
    }
    const comp2 = Math.abs(intersectionLine.z);
    if (comp2 > maxComponent) {
      componentIndex = 2;
    }
    const key = componentKeys[componentIndex];
    const a1Proj = this.a[key];
    const b1Proj = this.b[key];
    const c1Proj = this.c[key];
    const a2Proj = other.a[key];
    const b2Proj = other.b[key];
    const c2Proj = other.c[key];
    if (findIntersectionLineBounds(this, a1Proj, b1Proj, c1Proj, a1b1Dist, a1c1Dist, a1Dist, b1Dist, c1Dist, bounds1, edge1)) {
      return coplanarIntersectsTriangle(this, other, target, suppressLog);
    }
    if (findIntersectionLineBounds(other, a2Proj, b2Proj, c2Proj, a2b2Dist, a2c2Dist, a2Dist, b2Dist, c2Dist, bounds2, edge2)) {
      return coplanarIntersectsTriangle(this, other, target, suppressLog);
    }
    if (bounds1.y < bounds1.x) {
      const tmp = bounds1.y;
      bounds1.y = bounds1.x;
      bounds1.x = tmp;
      tempPoint.copy(edge1.start);
      edge1.start.copy(edge1.end);
      edge1.end.copy(tempPoint);
    }
    if (bounds2.y < bounds2.x) {
      const tmp = bounds2.y;
      bounds2.y = bounds2.x;
      bounds2.x = tmp;
      tempPoint.copy(edge2.start);
      edge2.start.copy(edge2.end);
      edge2.end.copy(tempPoint);
    }
    if (bounds1.y < bounds2.x || bounds2.y < bounds1.x) {
      return false;
    }
    if (target) {
      if (bounds2.x > bounds1.x) {
        target.start.copy(edge2.start);
      } else {
        target.start.copy(edge1.start);
      }
      if (bounds2.y < bounds1.y) {
        target.end.copy(edge2.end);
      } else {
        target.end.copy(edge1.end);
      }
    }
    return true;
  };
})();
ExtendedTriangle.prototype.distanceToPoint = /* @__PURE__ */ (function() {
  const target = /* @__PURE__ */ new Vector33();
  return function distanceToPoint(point) {
    this.closestPointToPoint(point, target);
    return point.distanceTo(target);
  };
})();
ExtendedTriangle.prototype.distanceToTriangle = /* @__PURE__ */ (function() {
  const point = /* @__PURE__ */ new Vector33();
  const point2 = /* @__PURE__ */ new Vector33();
  const cornerFields = ["a", "b", "c"];
  const line1 = /* @__PURE__ */ new Line32();
  const line2 = /* @__PURE__ */ new Line32();
  return function distanceToTriangle(other, target1 = null, target2 = null) {
    const lineTarget = target1 || target2 ? line1 : null;
    if (this.intersectsTriangle(other, lineTarget, true)) {
      if (target1 || target2) {
        if (target1) lineTarget.getCenter(target1);
        if (target2) lineTarget.getCenter(target2);
      }
      return 0;
    }
    let closestDistanceSq = Infinity;
    for (let i = 0; i < 3; i++) {
      let dist;
      const field = cornerFields[i];
      const otherVec = other[field];
      this.closestPointToPoint(otherVec, point);
      dist = otherVec.distanceToSquared(point);
      if (dist < closestDistanceSq) {
        closestDistanceSq = dist;
        if (target1) target1.copy(point);
        if (target2) target2.copy(otherVec);
      }
      const thisVec = this[field];
      other.closestPointToPoint(thisVec, point);
      dist = thisVec.distanceToSquared(point);
      if (dist < closestDistanceSq) {
        closestDistanceSq = dist;
        if (target1) target1.copy(thisVec);
        if (target2) target2.copy(point);
      }
    }
    for (let i = 0; i < 3; i++) {
      const f11 = cornerFields[i];
      const f12 = cornerFields[(i + 1) % 3];
      line1.set(this[f11], this[f12]);
      for (let i2 = 0; i2 < 3; i2++) {
        const f21 = cornerFields[i2];
        const f22 = cornerFields[(i2 + 1) % 3];
        line2.set(other[f21], other[f22]);
        closestPointsSegmentToSegment(line1, line2, point, point2);
        const dist = point.distanceToSquared(point2);
        if (dist < closestDistanceSq) {
          closestDistanceSq = dist;
          if (target1) target1.copy(point);
          if (target2) target2.copy(point2);
        }
      }
    }
    return Math.sqrt(closestDistanceSq);
  };
})();

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/OrientedBox.js
var OrientedBox = class {
  constructor(min, max, matrix) {
    this.isOrientedBox = true;
    this.min = new Vector34();
    this.max = new Vector34();
    this.matrix = new Matrix42();
    this.invMatrix = new Matrix42();
    this.points = new Array(8).fill().map(() => new Vector34());
    this.satAxes = new Array(3).fill().map(() => new Vector34());
    this.satBounds = new Array(3).fill().map(() => new SeparatingAxisBounds());
    this.alignedSatBounds = new Array(3).fill().map(() => new SeparatingAxisBounds());
    this.needsUpdate = false;
    if (min) this.min.copy(min);
    if (max) this.max.copy(max);
    if (matrix) this.matrix.copy(matrix);
  }
  /**
   * Sets the oriented box parameters.
   * @param {Vector3} min
   * @param {Vector3} max
   * @param {Matrix4} matrix
   */
  set(min, max, matrix) {
    this.min.copy(min);
    this.max.copy(max);
    this.matrix.copy(matrix);
    this.needsUpdate = true;
  }
  copy(other) {
    this.min.copy(other.min);
    this.max.copy(other.max);
    this.matrix.copy(other.matrix);
    this.needsUpdate = true;
  }
};
OrientedBox.prototype.update = /* @__PURE__ */ (function() {
  return function update() {
    const matrix = this.matrix;
    const min = this.min;
    const max = this.max;
    const points = this.points;
    for (let x = 0; x <= 1; x++) {
      for (let y = 0; y <= 1; y++) {
        for (let z = 0; z <= 1; z++) {
          const i = (1 << 0) * x | (1 << 1) * y | (1 << 2) * z;
          const v = points[i];
          v.x = x ? max.x : min.x;
          v.y = y ? max.y : min.y;
          v.z = z ? max.z : min.z;
          v.applyMatrix4(matrix);
        }
      }
    }
    const satBounds = this.satBounds;
    const satAxes = this.satAxes;
    const minVec = points[0];
    for (let i = 0; i < 3; i++) {
      const axis = satAxes[i];
      const sb = satBounds[i];
      const index = 1 << i;
      const pi = points[index];
      axis.subVectors(minVec, pi);
      sb.setFromPoints(axis, points);
    }
    const alignedSatBounds = this.alignedSatBounds;
    alignedSatBounds[0].setFromPointsField(points, "x");
    alignedSatBounds[1].setFromPointsField(points, "y");
    alignedSatBounds[2].setFromPointsField(points, "z");
    this.invMatrix.copy(this.matrix).invert();
    this.needsUpdate = false;
  };
})();
OrientedBox.prototype.intersectsBox = /* @__PURE__ */ (function() {
  const aabbBounds = /* @__PURE__ */ new SeparatingAxisBounds();
  return function intersectsBox(box) {
    if (this.needsUpdate) {
      this.update();
    }
    const min = box.min;
    const max = box.max;
    const satBounds = this.satBounds;
    const satAxes = this.satAxes;
    const alignedSatBounds = this.alignedSatBounds;
    aabbBounds.min = min.x;
    aabbBounds.max = max.x;
    if (alignedSatBounds[0].isSeparated(aabbBounds)) return false;
    aabbBounds.min = min.y;
    aabbBounds.max = max.y;
    if (alignedSatBounds[1].isSeparated(aabbBounds)) return false;
    aabbBounds.min = min.z;
    aabbBounds.max = max.z;
    if (alignedSatBounds[2].isSeparated(aabbBounds)) return false;
    for (let i = 0; i < 3; i++) {
      const axis = satAxes[i];
      const sb = satBounds[i];
      aabbBounds.setFromBox(axis, box);
      if (sb.isSeparated(aabbBounds)) return false;
    }
    return true;
  };
})();
OrientedBox.prototype.intersectsTriangle = /* @__PURE__ */ (function() {
  const saTri = /* @__PURE__ */ new ExtendedTriangle();
  const pointsArr = /* @__PURE__ */ new Array(3);
  const cachedSatBounds = /* @__PURE__ */ new SeparatingAxisBounds();
  const cachedSatBounds2 = /* @__PURE__ */ new SeparatingAxisBounds();
  const cachedAxis = /* @__PURE__ */ new Vector34();
  return function intersectsTriangle(triangle4) {
    if (this.needsUpdate) {
      this.update();
    }
    if (!triangle4.isExtendedTriangle) {
      saTri.copy(triangle4);
      saTri.update();
      triangle4 = saTri;
    } else if (triangle4.needsUpdate) {
      triangle4.update();
    }
    const satBounds = this.satBounds;
    const satAxes = this.satAxes;
    pointsArr[0] = triangle4.a;
    pointsArr[1] = triangle4.b;
    pointsArr[2] = triangle4.c;
    for (let i = 0; i < 3; i++) {
      const sb = satBounds[i];
      const sa = satAxes[i];
      cachedSatBounds.setFromPoints(sa, pointsArr);
      if (sb.isSeparated(cachedSatBounds)) return false;
    }
    const triSatBounds = triangle4.satBounds;
    const triSatAxes = triangle4.satAxes;
    const points = this.points;
    for (let i = 0; i < 3; i++) {
      const sb = triSatBounds[i];
      const sa = triSatAxes[i];
      cachedSatBounds.setFromPoints(sa, points);
      if (sb.isSeparated(cachedSatBounds)) return false;
    }
    for (let i = 0; i < 3; i++) {
      const sa1 = satAxes[i];
      for (let i2 = 0; i2 < 4; i2++) {
        const sa2 = triSatAxes[i2];
        cachedAxis.crossVectors(sa1, sa2);
        cachedSatBounds.setFromPoints(cachedAxis, pointsArr);
        cachedSatBounds2.setFromPoints(cachedAxis, points);
        if (cachedSatBounds.isSeparated(cachedSatBounds2)) return false;
      }
    }
    return true;
  };
})();
OrientedBox.prototype.closestPointToPoint = /* @__PURE__ */ (function() {
  return function closestPointToPoint2(point, target1) {
    if (this.needsUpdate) {
      this.update();
    }
    target1.copy(point).applyMatrix4(this.invMatrix).clamp(this.min, this.max).applyMatrix4(this.matrix);
    return target1;
  };
})();
OrientedBox.prototype.distanceToPoint = (function() {
  const target = new Vector34();
  return function distanceToPoint(point) {
    this.closestPointToPoint(point, target);
    return point.distanceTo(target);
  };
})();
OrientedBox.prototype.distanceToBox = /* @__PURE__ */ (function() {
  const xyzFields = ["x", "y", "z"];
  const segments1 = /* @__PURE__ */ new Array(12).fill().map(() => new Line33());
  const segments2 = /* @__PURE__ */ new Array(12).fill().map(() => new Line33());
  const point1 = /* @__PURE__ */ new Vector34();
  const point2 = /* @__PURE__ */ new Vector34();
  return function distanceToBox(box, threshold = 0, target1 = null, target2 = null) {
    if (this.needsUpdate) {
      this.update();
    }
    if (this.intersectsBox(box)) {
      if (target1 || target2) {
        box.getCenter(point2);
        this.closestPointToPoint(point2, point1);
        box.closestPointToPoint(point1, point2);
        if (target1) target1.copy(point1);
        if (target2) target2.copy(point2);
      }
      return 0;
    }
    const threshold2 = threshold * threshold;
    const min = box.min;
    const max = box.max;
    const points = this.points;
    let closestDistanceSq = Infinity;
    for (let i = 0; i < 8; i++) {
      const p = points[i];
      point2.copy(p).clamp(min, max);
      const dist = p.distanceToSquared(point2);
      if (dist < closestDistanceSq) {
        closestDistanceSq = dist;
        if (target1) target1.copy(p);
        if (target2) target2.copy(point2);
        if (dist < threshold2) return Math.sqrt(dist);
      }
    }
    let count = 0;
    for (let i = 0; i < 3; i++) {
      for (let i1 = 0; i1 <= 1; i1++) {
        for (let i2 = 0; i2 <= 1; i2++) {
          const nextIndex = (i + 1) % 3;
          const nextIndex2 = (i + 2) % 3;
          const index = i1 << nextIndex | i2 << nextIndex2;
          const index2 = 1 << i | i1 << nextIndex | i2 << nextIndex2;
          const p1 = points[index];
          const p2 = points[index2];
          const line1 = segments1[count];
          line1.set(p1, p2);
          const f1 = xyzFields[i];
          const f2 = xyzFields[nextIndex];
          const f3 = xyzFields[nextIndex2];
          const line2 = segments2[count];
          const start = line2.start;
          const end = line2.end;
          start[f1] = min[f1];
          start[f2] = i1 ? min[f2] : max[f2];
          start[f3] = i2 ? min[f3] : max[f3];
          end[f1] = max[f1];
          end[f2] = i1 ? min[f2] : max[f2];
          end[f3] = i2 ? min[f3] : max[f3];
          count++;
        }
      }
    }
    for (let x = 0; x <= 1; x++) {
      for (let y = 0; y <= 1; y++) {
        for (let z = 0; z <= 1; z++) {
          point2.x = x ? max.x : min.x;
          point2.y = y ? max.y : min.y;
          point2.z = z ? max.z : min.z;
          this.closestPointToPoint(point2, point1);
          const dist = point2.distanceToSquared(point1);
          if (dist < closestDistanceSq) {
            closestDistanceSq = dist;
            if (target1) target1.copy(point1);
            if (target2) target2.copy(point2);
            if (dist < threshold2) return Math.sqrt(dist);
          }
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      const l1 = segments1[i];
      for (let i2 = 0; i2 < 12; i2++) {
        const l2 = segments2[i2];
        closestPointsSegmentToSegment(l1, l2, point1, point2);
        const dist = point1.distanceToSquared(point2);
        if (dist < closestDistanceSq) {
          closestDistanceSq = dist;
          if (target1) target1.copy(point1);
          if (target2) target2.copy(point2);
          if (dist < threshold2) return Math.sqrt(dist);
        }
      }
    }
    return Math.sqrt(closestDistanceSq);
  };
})();

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/ExtendedTrianglePool.js
var ExtendedTrianglePoolBase = class extends PrimitivePool {
  constructor() {
    super(() => new ExtendedTriangle());
  }
};
var ExtendedTrianglePool = /* @__PURE__ */ new ExtendedTrianglePoolBase();

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/closestPointToPoint.js
import { Vector3 as Vector35 } from "three";
var temp = /* @__PURE__ */ new Vector35();
var temp1 = /* @__PURE__ */ new Vector35();
function closestPointToPoint(bvh, point, target = {}, minThreshold = 0, maxThreshold = Infinity) {
  const minThresholdSq = minThreshold * minThreshold;
  const maxThresholdSq = maxThreshold * maxThreshold;
  let closestDistanceSq = Infinity;
  let closestDistanceTriIndex = null;
  bvh.shapecast(
    {
      boundsTraverseOrder: (box) => {
        temp.copy(point).clamp(box.min, box.max);
        return temp.distanceToSquared(point);
      },
      intersectsBounds: (box, isLeaf, score) => {
        return score < closestDistanceSq && score < maxThresholdSq;
      },
      intersectsTriangle: (tri, triIndex) => {
        tri.closestPointToPoint(point, temp);
        const distSq = point.distanceToSquared(temp);
        if (distSq < closestDistanceSq) {
          temp1.copy(temp);
          closestDistanceSq = distSq;
          closestDistanceTriIndex = triIndex;
        }
        if (distSq < minThresholdSq) {
          return true;
        } else {
          return false;
        }
      }
    }
  );
  if (closestDistanceSq === Infinity) return null;
  const closestDistance = Math.sqrt(closestDistanceSq);
  if (!target.point) target.point = temp1.clone();
  else target.point.copy(temp1);
  target.distance = closestDistance, target.faceIndex = closestDistanceTriIndex;
  return target;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/ThreeRayIntersectUtilities.js
import { Vector3 as Vector36, Vector2 as Vector23, Triangle as Triangle2, DoubleSide, BackSide, REVISION } from "three";
var IS_GT_REVISION_169 = parseInt(REVISION) >= 169;
var IS_LT_REVISION_161 = parseInt(REVISION) <= 161;
var _vA = /* @__PURE__ */ new Vector36();
var _vB = /* @__PURE__ */ new Vector36();
var _vC = /* @__PURE__ */ new Vector36();
var _uvA = /* @__PURE__ */ new Vector23();
var _uvB = /* @__PURE__ */ new Vector23();
var _uvC = /* @__PURE__ */ new Vector23();
var _normalA = /* @__PURE__ */ new Vector36();
var _normalB = /* @__PURE__ */ new Vector36();
var _normalC = /* @__PURE__ */ new Vector36();
var _intersectionPoint = /* @__PURE__ */ new Vector36();
function checkIntersection(ray, pA, pB, pC, point, side, near, far) {
  let intersect;
  if (side === BackSide) {
    intersect = ray.intersectTriangle(pC, pB, pA, true, point);
  } else {
    intersect = ray.intersectTriangle(pA, pB, pC, side !== DoubleSide, point);
  }
  if (intersect === null) return null;
  const distance = ray.origin.distanceTo(point);
  if (distance < near || distance > far) return null;
  return {
    distance,
    point: point.clone()
  };
}
function checkBufferGeometryIntersection(ray, position, normal, uv, uv1, a, b, c, side, near, far) {
  _vA.fromBufferAttribute(position, a);
  _vB.fromBufferAttribute(position, b);
  _vC.fromBufferAttribute(position, c);
  const intersection = checkIntersection(ray, _vA, _vB, _vC, _intersectionPoint, side, near, far);
  if (intersection) {
    if (uv) {
      _uvA.fromBufferAttribute(uv, a);
      _uvB.fromBufferAttribute(uv, b);
      _uvC.fromBufferAttribute(uv, c);
      intersection.uv = new Vector23();
      const res = Triangle2.getInterpolation(_intersectionPoint, _vA, _vB, _vC, _uvA, _uvB, _uvC, intersection.uv);
      if (!IS_GT_REVISION_169) {
        intersection.uv = res;
      }
    }
    if (uv1) {
      _uvA.fromBufferAttribute(uv1, a);
      _uvB.fromBufferAttribute(uv1, b);
      _uvC.fromBufferAttribute(uv1, c);
      intersection.uv1 = new Vector23();
      const res = Triangle2.getInterpolation(_intersectionPoint, _vA, _vB, _vC, _uvA, _uvB, _uvC, intersection.uv1);
      if (!IS_GT_REVISION_169) {
        intersection.uv1 = res;
      }
      if (IS_LT_REVISION_161) {
        intersection.uv2 = intersection.uv1;
      }
    }
    if (normal) {
      _normalA.fromBufferAttribute(normal, a);
      _normalB.fromBufferAttribute(normal, b);
      _normalC.fromBufferAttribute(normal, c);
      intersection.normal = new Vector36();
      const res = Triangle2.getInterpolation(_intersectionPoint, _vA, _vB, _vC, _normalA, _normalB, _normalC, intersection.normal);
      if (intersection.normal.dot(ray.direction) > 0) {
        intersection.normal.multiplyScalar(-1);
      }
      if (!IS_GT_REVISION_169) {
        intersection.normal = res;
      }
    }
    const face = {
      a,
      b,
      c,
      normal: new Vector36(),
      materialIndex: 0
    };
    Triangle2.getNormal(_vA, _vB, _vC, face.normal);
    intersection.face = face;
    intersection.faceIndex = a;
    if (IS_GT_REVISION_169) {
      const barycoord = new Vector36();
      Triangle2.getBarycoord(_intersectionPoint, _vA, _vB, _vC, barycoord);
      intersection.barycoord = barycoord;
    }
  }
  return intersection;
}
function getSide(materialOrSide) {
  return materialOrSide && materialOrSide.isMaterial ? materialOrSide.side : materialOrSide;
}
function intersectTri(geometry, materialOrSide, ray, tri, intersections, near, far) {
  const triOffset = tri * 3;
  let a = triOffset + 0;
  let b = triOffset + 1;
  let c = triOffset + 2;
  const { index, groups } = geometry;
  if (geometry.index) {
    a = index.getX(a);
    b = index.getX(b);
    c = index.getX(c);
  }
  const { position, normal, uv, uv1 } = geometry.attributes;
  if (Array.isArray(materialOrSide)) {
    const firstIndex = tri * 3;
    for (let i = 0, l = groups.length; i < l; i++) {
      const { start, count, materialIndex } = groups[i];
      if (firstIndex >= start && firstIndex < start + count) {
        const side = getSide(materialOrSide[materialIndex]);
        const intersection = checkBufferGeometryIntersection(ray, position, normal, uv, uv1, a, b, c, side, near, far);
        if (intersection) {
          intersection.faceIndex = tri;
          intersection.face.materialIndex = materialIndex;
          if (intersections) {
            intersections.push(intersection);
          } else {
            return intersection;
          }
        }
      }
    }
  } else {
    const side = getSide(materialOrSide);
    const intersection = checkBufferGeometryIntersection(ray, position, normal, uv, uv1, a, b, c, side, near, far);
    if (intersection) {
      intersection.faceIndex = tri;
      intersection.face.materialIndex = 0;
      if (intersections) {
        intersections.push(intersection);
      } else {
        return intersection;
      }
    }
  }
  return null;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/TriangleUtilities.js
import { Vector2 as Vector24, Vector3 as Vector37, Triangle as Triangle3 } from "three";
function setTriangle(tri, i, index, pos) {
  const ta = tri.a;
  const tb = tri.b;
  const tc = tri.c;
  let i0 = i;
  let i1 = i + 1;
  let i2 = i + 2;
  if (index) {
    i0 = index.getX(i0);
    i1 = index.getX(i1);
    i2 = index.getX(i2);
  }
  ta.x = pos.getX(i0);
  ta.y = pos.getY(i0);
  ta.z = pos.getZ(i0);
  tb.x = pos.getX(i1);
  tb.y = pos.getY(i1);
  tb.z = pos.getZ(i1);
  tc.x = pos.getX(i2);
  tc.y = pos.getY(i2);
  tc.z = pos.getZ(i2);
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/iterationUtils.generated.js
function intersectTris(bvh, materialOrSide, ray, offset, count, intersections, near, far) {
  const { geometry, _indirectBuffer } = bvh;
  for (let i = offset, end = offset + count; i < end; i++) {
    intersectTri(geometry, materialOrSide, ray, i, intersections, near, far);
  }
}
function intersectClosestTri(bvh, materialOrSide, ray, offset, count, near, far) {
  const { geometry, _indirectBuffer } = bvh;
  let dist = Infinity;
  let res = null;
  for (let i = offset, end = offset + count; i < end; i++) {
    let intersection;
    intersection = intersectTri(geometry, materialOrSide, ray, i, null, near, far);
    if (intersection && intersection.distance < dist) {
      res = intersection;
      dist = intersection.distance;
    }
  }
  return res;
}
function iterateOverTriangles(offset, count, bvh, intersectsTriangleFunc, contained, depth, triangle4) {
  const { geometry } = bvh;
  const { index } = geometry;
  const pos = geometry.attributes.position;
  for (let i = offset, l = count + offset; i < l; i++) {
    let tri;
    tri = i;
    setTriangle(triangle4, tri * 3, index, pos);
    triangle4.needsUpdate = true;
    if (intersectsTriangleFunc(triangle4, tri, contained, depth)) {
      return true;
    }
  }
  return false;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/refit.generated.js
function refit(bvh, nodeIndices = null) {
  if (nodeIndices && Array.isArray(nodeIndices)) {
    nodeIndices = new Set(nodeIndices);
  }
  const geometry = bvh.geometry;
  const indexArr = geometry.index ? geometry.index.array : null;
  const posAttr = geometry.attributes.position;
  let buffer, uint32Array, uint16Array, float32Array;
  let byteOffset = 0;
  const roots = bvh._roots;
  for (let i = 0, l = roots.length; i < l; i++) {
    buffer = roots[i];
    uint32Array = new Uint32Array(buffer);
    uint16Array = new Uint16Array(buffer);
    float32Array = new Float32Array(buffer);
    _traverse2(0, byteOffset);
    byteOffset += buffer.byteLength;
  }
  function _traverse2(nodeIndex32, byteOffset2, force = false) {
    const nodeIndex16 = nodeIndex32 * 2;
    if (IS_LEAF(nodeIndex16, uint16Array)) {
      const offset = OFFSET(nodeIndex32, uint32Array);
      const count = COUNT(nodeIndex16, uint16Array);
      let minx = Infinity;
      let miny = Infinity;
      let minz = Infinity;
      let maxx = -Infinity;
      let maxy = -Infinity;
      let maxz = -Infinity;
      for (let i = 3 * offset, l = 3 * (offset + count); i < l; i++) {
        let index = indexArr[i];
        const x = posAttr.getX(index);
        const y = posAttr.getY(index);
        const z = posAttr.getZ(index);
        if (x < minx) minx = x;
        if (x > maxx) maxx = x;
        if (y < miny) miny = y;
        if (y > maxy) maxy = y;
        if (z < minz) minz = z;
        if (z > maxz) maxz = z;
      }
      if (float32Array[nodeIndex32 + 0] !== minx || float32Array[nodeIndex32 + 1] !== miny || float32Array[nodeIndex32 + 2] !== minz || float32Array[nodeIndex32 + 3] !== maxx || float32Array[nodeIndex32 + 4] !== maxy || float32Array[nodeIndex32 + 5] !== maxz) {
        float32Array[nodeIndex32 + 0] = minx;
        float32Array[nodeIndex32 + 1] = miny;
        float32Array[nodeIndex32 + 2] = minz;
        float32Array[nodeIndex32 + 3] = maxx;
        float32Array[nodeIndex32 + 4] = maxy;
        float32Array[nodeIndex32 + 5] = maxz;
        return true;
      } else {
        return false;
      }
    } else {
      const left = LEFT_NODE(nodeIndex32);
      const right = RIGHT_NODE(nodeIndex32, uint32Array);
      let forceChildren = force;
      let includesLeft = false;
      let includesRight = false;
      if (nodeIndices) {
        if (!forceChildren) {
          const leftNodeId = left / UINT32_PER_NODE + byteOffset2 / BYTES_PER_NODE;
          const rightNodeId = right / UINT32_PER_NODE + byteOffset2 / BYTES_PER_NODE;
          includesLeft = nodeIndices.has(leftNodeId);
          includesRight = nodeIndices.has(rightNodeId);
          forceChildren = !includesLeft && !includesRight;
        }
      } else {
        includesLeft = true;
        includesRight = true;
      }
      const traverseLeft = forceChildren || includesLeft;
      const traverseRight = forceChildren || includesRight;
      let leftChange = false;
      if (traverseLeft) {
        leftChange = _traverse2(left, byteOffset2, forceChildren);
      }
      let rightChange = false;
      if (traverseRight) {
        rightChange = _traverse2(right, byteOffset2, forceChildren);
      }
      const didChange = leftChange || rightChange;
      if (didChange) {
        for (let i = 0; i < 3; i++) {
          const left_i = left + i;
          const right_i = right + i;
          const minLeftValue = float32Array[left_i];
          const maxLeftValue = float32Array[left_i + 3];
          const minRightValue = float32Array[right_i];
          const maxRightValue = float32Array[right_i + 3];
          float32Array[nodeIndex32 + i] = minLeftValue < minRightValue ? minLeftValue : minRightValue;
          float32Array[nodeIndex32 + i + 3] = maxLeftValue > maxRightValue ? maxLeftValue : maxRightValue;
        }
      }
      return didChange;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/intersectUtils.js
function intersectsNodeBounds(nodeIndex32, array, ray, near, far) {
  let tmin, tmax, tymin, tymax, tzmin, tzmax;
  const invdirx = 1 / ray.direction.x, invdiry = 1 / ray.direction.y, invdirz = 1 / ray.direction.z;
  const ox = ray.origin.x;
  const oy = ray.origin.y;
  const oz = ray.origin.z;
  let minx = array[nodeIndex32];
  let maxx = array[nodeIndex32 + 3];
  let miny = array[nodeIndex32 + 1];
  let maxy = array[nodeIndex32 + 3 + 1];
  let minz = array[nodeIndex32 + 2];
  let maxz = array[nodeIndex32 + 3 + 2];
  if (invdirx >= 0) {
    tmin = (minx - ox) * invdirx;
    tmax = (maxx - ox) * invdirx;
  } else {
    tmin = (maxx - ox) * invdirx;
    tmax = (minx - ox) * invdirx;
  }
  if (invdiry >= 0) {
    tymin = (miny - oy) * invdiry;
    tymax = (maxy - oy) * invdiry;
  } else {
    tymin = (maxy - oy) * invdiry;
    tymax = (miny - oy) * invdiry;
  }
  if (tmin > tymax || tymin > tmax) return false;
  if (tymin > tmin || isNaN(tmin)) tmin = tymin;
  if (tymax < tmax || isNaN(tmax)) tmax = tymax;
  if (invdirz >= 0) {
    tzmin = (minz - oz) * invdirz;
    tzmax = (maxz - oz) * invdirz;
  } else {
    tzmin = (maxz - oz) * invdirz;
    tzmax = (minz - oz) * invdirz;
  }
  if (tmin > tzmax || tzmin > tmax) return false;
  if (tzmin > tmin || tmin !== tmin) tmin = tzmin;
  if (tzmax < tmax || tmax !== tmax) tmax = tzmax;
  return tmin <= far && tmax >= near;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/iterationUtils_indirect.generated.js
function intersectTris_indirect(bvh, materialOrSide, ray, offset, count, intersections, near, far) {
  const { geometry, _indirectBuffer } = bvh;
  for (let i = offset, end = offset + count; i < end; i++) {
    let vi = _indirectBuffer ? _indirectBuffer[i] : i;
    intersectTri(geometry, materialOrSide, ray, vi, intersections, near, far);
  }
}
function intersectClosestTri_indirect(bvh, materialOrSide, ray, offset, count, near, far) {
  const { geometry, _indirectBuffer } = bvh;
  let dist = Infinity;
  let res = null;
  for (let i = offset, end = offset + count; i < end; i++) {
    let intersection;
    intersection = intersectTri(geometry, materialOrSide, ray, _indirectBuffer ? _indirectBuffer[i] : i, null, near, far);
    if (intersection && intersection.distance < dist) {
      res = intersection;
      dist = intersection.distance;
    }
  }
  return res;
}
function iterateOverTriangles_indirect(offset, count, bvh, intersectsTriangleFunc, contained, depth, triangle4) {
  const { geometry } = bvh;
  const { index } = geometry;
  const pos = geometry.attributes.position;
  for (let i = offset, l = count + offset; i < l; i++) {
    let tri;
    tri = bvh.resolveTriangleIndex(i);
    setTriangle(triangle4, tri * 3, index, pos);
    triangle4.needsUpdate = true;
    if (intersectsTriangleFunc(triangle4, tri, contained, depth)) {
      return true;
    }
  }
  return false;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/raycast.generated.js
function raycast(bvh, root, materialOrSide, ray, intersects, near, far) {
  BufferStack.setBuffer(bvh._roots[root]);
  if (intersectsNodeBounds(0, BufferStack.float32Array, ray, near, far)) {
    _raycast(0, bvh, materialOrSide, ray, intersects, near, far);
  }
  BufferStack.clearBuffer();
}
function _raycast(nodeIndex32, bvh, materialOrSide, ray, intersects, near, far) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  const nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    intersectTris(bvh, materialOrSide, ray, offset, count, intersects, near, far);
  } else {
    const leftIndex = LEFT_NODE(nodeIndex32);
    if (intersectsNodeBounds(leftIndex, float32Array, ray, near, far)) {
      _raycast(leftIndex, bvh, materialOrSide, ray, intersects, near, far);
    }
    const rightIndex = RIGHT_NODE(nodeIndex32, uint32Array);
    if (intersectsNodeBounds(rightIndex, float32Array, ray, near, far)) {
      _raycast(rightIndex, bvh, materialOrSide, ray, intersects, near, far);
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/raycastFirst.generated.js
var _xyzFields = ["x", "y", "z"];
function raycastFirst(bvh, root, materialOrSide, ray, near, far) {
  BufferStack.setBuffer(bvh._roots[root]);
  let result = null;
  if (intersectsNodeBounds(0, BufferStack.float32Array, ray, near, far)) {
    result = _raycastFirst(0, bvh, materialOrSide, ray, near, far);
  }
  BufferStack.clearBuffer();
  return result;
}
function _raycastFirst(nodeIndex32, bvh, materialOrSide, ray, near, far) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    return intersectClosestTri(bvh, materialOrSide, ray, offset, count, near, far);
  } else {
    const splitAxis = SPLIT_AXIS(nodeIndex32, uint32Array);
    const xyzAxis = _xyzFields[splitAxis];
    const rayDir = ray.direction[xyzAxis];
    const leftToRight = rayDir >= 0;
    let c1, c2;
    if (leftToRight) {
      c1 = LEFT_NODE(nodeIndex32);
      c2 = RIGHT_NODE(nodeIndex32, uint32Array);
    } else {
      c1 = RIGHT_NODE(nodeIndex32, uint32Array);
      c2 = LEFT_NODE(nodeIndex32);
    }
    const c1Intersection = intersectsNodeBounds(c1, float32Array, ray, near, far);
    const c1Result = c1Intersection ? _raycastFirst(c1, bvh, materialOrSide, ray, near, far) : null;
    if (c1Result) {
      const point = c1Result.point[xyzAxis];
      const isOutside = leftToRight ? point <= float32Array[c2 + splitAxis] : (
        // min bounding data
        point >= float32Array[c2 + splitAxis + 3]
      );
      if (isOutside) {
        return c1Result;
      }
    }
    const c2Intersection = intersectsNodeBounds(c2, float32Array, ray, near, far);
    const c2Result = c2Intersection ? _raycastFirst(c2, bvh, materialOrSide, ray, near, far) : null;
    if (c1Result && c2Result) {
      return c1Result.distance <= c2Result.distance ? c1Result : c2Result;
    } else {
      return c1Result || c2Result || null;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/intersectsGeometry.generated.js
import { Box3 as Box35, Matrix4 as Matrix43 } from "three";
var boundingBox = /* @__PURE__ */ new Box35();
var triangle = /* @__PURE__ */ new ExtendedTriangle();
var triangle2 = /* @__PURE__ */ new ExtendedTriangle();
var invertedMat = /* @__PURE__ */ new Matrix43();
var obb = /* @__PURE__ */ new OrientedBox();
var obb2 = /* @__PURE__ */ new OrientedBox();
function intersectsGeometry(bvh, root, otherGeometry, geometryToBvh) {
  BufferStack.setBuffer(bvh._roots[root]);
  const result = _intersectsGeometry(0, bvh, otherGeometry, geometryToBvh);
  BufferStack.clearBuffer();
  return result;
}
function _intersectsGeometry(nodeIndex32, bvh, otherGeometry, geometryToBvh, cachedObb = null) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  if (cachedObb === null) {
    if (!otherGeometry.boundingBox) {
      otherGeometry.computeBoundingBox();
    }
    obb.set(otherGeometry.boundingBox.min, otherGeometry.boundingBox.max, geometryToBvh);
    cachedObb = obb;
  }
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const thisGeometry = bvh.geometry;
    const thisIndex = thisGeometry.index;
    const thisPos = thisGeometry.attributes.position;
    const otherIndex = otherGeometry.index;
    const otherPos = otherGeometry.attributes.position;
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    invertedMat.copy(geometryToBvh).invert();
    if (otherGeometry.boundsTree) {
      arrayToBox(BOUNDING_DATA_INDEX(nodeIndex32), float32Array, obb2);
      obb2.matrix.copy(invertedMat);
      obb2.needsUpdate = true;
      const res = otherGeometry.boundsTree.shapecast({
        intersectsBounds: (box) => obb2.intersectsBox(box),
        intersectsTriangle: (tri) => {
          tri.a.applyMatrix4(geometryToBvh);
          tri.b.applyMatrix4(geometryToBvh);
          tri.c.applyMatrix4(geometryToBvh);
          tri.needsUpdate = true;
          for (let i = offset * 3, l = (count + offset) * 3; i < l; i += 3) {
            setTriangle(triangle2, i, thisIndex, thisPos);
            triangle2.needsUpdate = true;
            if (tri.intersectsTriangle(triangle2)) {
              return true;
            }
          }
          return false;
        }
      });
      return res;
    } else {
      const otherTriangleCount = getTriCount(otherGeometry);
      for (let i = offset * 3, l = (count + offset) * 3; i < l; i += 3) {
        setTriangle(triangle, i, thisIndex, thisPos);
        triangle.a.applyMatrix4(invertedMat);
        triangle.b.applyMatrix4(invertedMat);
        triangle.c.applyMatrix4(invertedMat);
        triangle.needsUpdate = true;
        for (let i2 = 0, l2 = otherTriangleCount * 3; i2 < l2; i2 += 3) {
          setTriangle(triangle2, i2, otherIndex, otherPos);
          triangle2.needsUpdate = true;
          if (triangle.intersectsTriangle(triangle2)) {
            return true;
          }
        }
      }
    }
  } else {
    const left = LEFT_NODE(nodeIndex32);
    const right = RIGHT_NODE(nodeIndex32, uint32Array);
    arrayToBox(BOUNDING_DATA_INDEX(left), float32Array, boundingBox);
    const leftIntersection = cachedObb.intersectsBox(boundingBox) && _intersectsGeometry(left, bvh, otherGeometry, geometryToBvh, cachedObb);
    if (leftIntersection) return true;
    arrayToBox(BOUNDING_DATA_INDEX(right), float32Array, boundingBox);
    const rightIntersection = cachedObb.intersectsBox(boundingBox) && _intersectsGeometry(right, bvh, otherGeometry, geometryToBvh, cachedObb);
    if (rightIntersection) return true;
    return false;
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/closestPointToGeometry.generated.js
import { Matrix4 as Matrix44, Vector3 as Vector38 } from "three";
var tempMatrix = /* @__PURE__ */ new Matrix44();
var obb3 = /* @__PURE__ */ new OrientedBox();
var obb22 = /* @__PURE__ */ new OrientedBox();
var temp12 = /* @__PURE__ */ new Vector38();
var temp2 = /* @__PURE__ */ new Vector38();
var temp3 = /* @__PURE__ */ new Vector38();
var temp4 = /* @__PURE__ */ new Vector38();
function closestPointToGeometry(bvh, otherGeometry, geometryToBvh, target1 = {}, target2 = {}, minThreshold = 0, maxThreshold = Infinity) {
  if (!otherGeometry.boundingBox) {
    otherGeometry.computeBoundingBox();
  }
  obb3.set(otherGeometry.boundingBox.min, otherGeometry.boundingBox.max, geometryToBvh);
  obb3.needsUpdate = true;
  const geometry = bvh.geometry;
  const pos = geometry.attributes.position;
  const index = geometry.index;
  const otherPos = otherGeometry.attributes.position;
  const otherIndex = otherGeometry.index;
  const triangle4 = ExtendedTrianglePool.getPrimitive();
  const triangle23 = ExtendedTrianglePool.getPrimitive();
  let tempTarget1 = temp12;
  let tempTargetDest1 = temp2;
  let tempTarget2 = null;
  let tempTargetDest2 = null;
  if (target2) {
    tempTarget2 = temp3;
    tempTargetDest2 = temp4;
  }
  let closestDistance = Infinity;
  let closestDistanceTriIndex = null;
  let closestDistanceOtherTriIndex = null;
  tempMatrix.copy(geometryToBvh).invert();
  obb22.matrix.copy(tempMatrix);
  bvh.shapecast(
    {
      boundsTraverseOrder: (box) => {
        return obb3.distanceToBox(box);
      },
      intersectsBounds: (box, isLeaf, score) => {
        if (score < closestDistance && score < maxThreshold) {
          if (isLeaf) {
            obb22.min.copy(box.min);
            obb22.max.copy(box.max);
            obb22.needsUpdate = true;
          }
          return true;
        }
        return false;
      },
      intersectsRange: (offset, count) => {
        if (otherGeometry.boundsTree) {
          const otherBvh = otherGeometry.boundsTree;
          return otherBvh.shapecast({
            boundsTraverseOrder: (box) => {
              return obb22.distanceToBox(box);
            },
            intersectsBounds: (box, isLeaf, score) => {
              return score < closestDistance && score < maxThreshold;
            },
            intersectsRange: (otherOffset, otherCount) => {
              for (let i2 = otherOffset, l2 = otherOffset + otherCount; i2 < l2; i2++) {
                setTriangle(triangle23, 3 * i2, otherIndex, otherPos);
                triangle23.a.applyMatrix4(geometryToBvh);
                triangle23.b.applyMatrix4(geometryToBvh);
                triangle23.c.applyMatrix4(geometryToBvh);
                triangle23.needsUpdate = true;
                for (let i = offset, l = offset + count; i < l; i++) {
                  setTriangle(triangle4, 3 * i, index, pos);
                  triangle4.needsUpdate = true;
                  const dist = triangle4.distanceToTriangle(triangle23, tempTarget1, tempTarget2);
                  if (dist < closestDistance) {
                    tempTargetDest1.copy(tempTarget1);
                    if (tempTargetDest2) {
                      tempTargetDest2.copy(tempTarget2);
                    }
                    closestDistance = dist;
                    closestDistanceTriIndex = i;
                    closestDistanceOtherTriIndex = i2;
                  }
                  if (dist < minThreshold) {
                    return true;
                  }
                }
              }
            }
          });
        } else {
          const triCount = getTriCount(otherGeometry);
          for (let i2 = 0, l2 = triCount; i2 < l2; i2++) {
            setTriangle(triangle23, 3 * i2, otherIndex, otherPos);
            triangle23.a.applyMatrix4(geometryToBvh);
            triangle23.b.applyMatrix4(geometryToBvh);
            triangle23.c.applyMatrix4(geometryToBvh);
            triangle23.needsUpdate = true;
            for (let i = offset, l = offset + count; i < l; i++) {
              setTriangle(triangle4, 3 * i, index, pos);
              triangle4.needsUpdate = true;
              const dist = triangle4.distanceToTriangle(triangle23, tempTarget1, tempTarget2);
              if (dist < closestDistance) {
                tempTargetDest1.copy(tempTarget1);
                if (tempTargetDest2) {
                  tempTargetDest2.copy(tempTarget2);
                }
                closestDistance = dist;
                closestDistanceTriIndex = i;
                closestDistanceOtherTriIndex = i2;
              }
              if (dist < minThreshold) {
                return true;
              }
            }
          }
        }
      }
    }
  );
  ExtendedTrianglePool.releasePrimitive(triangle4);
  ExtendedTrianglePool.releasePrimitive(triangle23);
  if (closestDistance === Infinity) {
    return null;
  }
  if (!target1.point) {
    target1.point = tempTargetDest1.clone();
  } else {
    target1.point.copy(tempTargetDest1);
  }
  target1.distance = closestDistance, target1.faceIndex = closestDistanceTriIndex;
  if (target2) {
    if (!target2.point) target2.point = tempTargetDest2.clone();
    else target2.point.copy(tempTargetDest2);
    target2.point.applyMatrix4(tempMatrix);
    tempTargetDest1.applyMatrix4(tempMatrix);
    target2.distance = tempTargetDest1.sub(target2.point).length();
    target2.faceIndex = closestDistanceOtherTriIndex;
  }
  return target1;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/refit_indirect.generated.js
function refit_indirect(bvh, nodeIndices = null) {
  if (nodeIndices && Array.isArray(nodeIndices)) {
    nodeIndices = new Set(nodeIndices);
  }
  const geometry = bvh.geometry;
  const indexArr = geometry.index ? geometry.index.array : null;
  const posAttr = geometry.attributes.position;
  let buffer, uint32Array, uint16Array, float32Array;
  let byteOffset = 0;
  const roots = bvh._roots;
  for (let i = 0, l = roots.length; i < l; i++) {
    buffer = roots[i];
    uint32Array = new Uint32Array(buffer);
    uint16Array = new Uint16Array(buffer);
    float32Array = new Float32Array(buffer);
    _traverse2(0, byteOffset);
    byteOffset += buffer.byteLength;
  }
  function _traverse2(nodeIndex32, byteOffset2, force = false) {
    const nodeIndex16 = nodeIndex32 * 2;
    if (IS_LEAF(nodeIndex16, uint16Array)) {
      const offset = OFFSET(nodeIndex32, uint32Array);
      const count = COUNT(nodeIndex16, uint16Array);
      let minx = Infinity;
      let miny = Infinity;
      let minz = Infinity;
      let maxx = -Infinity;
      let maxy = -Infinity;
      let maxz = -Infinity;
      for (let i = offset, l = offset + count; i < l; i++) {
        const t = 3 * bvh.resolveTriangleIndex(i);
        for (let j = 0; j < 3; j++) {
          let index = t + j;
          index = indexArr ? indexArr[index] : index;
          const x = posAttr.getX(index);
          const y = posAttr.getY(index);
          const z = posAttr.getZ(index);
          if (x < minx) minx = x;
          if (x > maxx) maxx = x;
          if (y < miny) miny = y;
          if (y > maxy) maxy = y;
          if (z < minz) minz = z;
          if (z > maxz) maxz = z;
        }
      }
      if (float32Array[nodeIndex32 + 0] !== minx || float32Array[nodeIndex32 + 1] !== miny || float32Array[nodeIndex32 + 2] !== minz || float32Array[nodeIndex32 + 3] !== maxx || float32Array[nodeIndex32 + 4] !== maxy || float32Array[nodeIndex32 + 5] !== maxz) {
        float32Array[nodeIndex32 + 0] = minx;
        float32Array[nodeIndex32 + 1] = miny;
        float32Array[nodeIndex32 + 2] = minz;
        float32Array[nodeIndex32 + 3] = maxx;
        float32Array[nodeIndex32 + 4] = maxy;
        float32Array[nodeIndex32 + 5] = maxz;
        return true;
      } else {
        return false;
      }
    } else {
      const left = LEFT_NODE(nodeIndex32);
      const right = RIGHT_NODE(nodeIndex32, uint32Array);
      let forceChildren = force;
      let includesLeft = false;
      let includesRight = false;
      if (nodeIndices) {
        if (!forceChildren) {
          const leftNodeId = left / UINT32_PER_NODE + byteOffset2 / BYTES_PER_NODE;
          const rightNodeId = right / UINT32_PER_NODE + byteOffset2 / BYTES_PER_NODE;
          includesLeft = nodeIndices.has(leftNodeId);
          includesRight = nodeIndices.has(rightNodeId);
          forceChildren = !includesLeft && !includesRight;
        }
      } else {
        includesLeft = true;
        includesRight = true;
      }
      const traverseLeft = forceChildren || includesLeft;
      const traverseRight = forceChildren || includesRight;
      let leftChange = false;
      if (traverseLeft) {
        leftChange = _traverse2(left, byteOffset2, forceChildren);
      }
      let rightChange = false;
      if (traverseRight) {
        rightChange = _traverse2(right, byteOffset2, forceChildren);
      }
      const didChange = leftChange || rightChange;
      if (didChange) {
        for (let i = 0; i < 3; i++) {
          const left_i = left + i;
          const right_i = right + i;
          const minLeftValue = float32Array[left_i];
          const maxLeftValue = float32Array[left_i + 3];
          const minRightValue = float32Array[right_i];
          const maxRightValue = float32Array[right_i + 3];
          float32Array[nodeIndex32 + i] = minLeftValue < minRightValue ? minLeftValue : minRightValue;
          float32Array[nodeIndex32 + i + 3] = maxLeftValue > maxRightValue ? maxLeftValue : maxRightValue;
        }
      }
      return didChange;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/raycast_indirect.generated.js
function raycast_indirect(bvh, root, materialOrSide, ray, intersects, near, far) {
  BufferStack.setBuffer(bvh._roots[root]);
  if (intersectsNodeBounds(0, BufferStack.float32Array, ray, near, far)) {
    _raycast2(0, bvh, materialOrSide, ray, intersects, near, far);
  }
  BufferStack.clearBuffer();
}
function _raycast2(nodeIndex32, bvh, materialOrSide, ray, intersects, near, far) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  const nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    intersectTris_indirect(bvh, materialOrSide, ray, offset, count, intersects, near, far);
  } else {
    const leftIndex = LEFT_NODE(nodeIndex32);
    if (intersectsNodeBounds(leftIndex, float32Array, ray, near, far)) {
      _raycast2(leftIndex, bvh, materialOrSide, ray, intersects, near, far);
    }
    const rightIndex = RIGHT_NODE(nodeIndex32, uint32Array);
    if (intersectsNodeBounds(rightIndex, float32Array, ray, near, far)) {
      _raycast2(rightIndex, bvh, materialOrSide, ray, intersects, near, far);
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/raycastFirst_indirect.generated.js
var _xyzFields2 = ["x", "y", "z"];
function raycastFirst_indirect(bvh, root, materialOrSide, ray, near, far) {
  BufferStack.setBuffer(bvh._roots[root]);
  let result = null;
  if (intersectsNodeBounds(0, BufferStack.float32Array, ray, near, far)) {
    result = _raycastFirst2(0, bvh, materialOrSide, ray, near, far);
  }
  BufferStack.clearBuffer();
  return result;
}
function _raycastFirst2(nodeIndex32, bvh, materialOrSide, ray, near, far) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    return intersectClosestTri_indirect(bvh, materialOrSide, ray, offset, count, near, far);
  } else {
    const splitAxis = SPLIT_AXIS(nodeIndex32, uint32Array);
    const xyzAxis = _xyzFields2[splitAxis];
    const rayDir = ray.direction[xyzAxis];
    const leftToRight = rayDir >= 0;
    let c1, c2;
    if (leftToRight) {
      c1 = LEFT_NODE(nodeIndex32);
      c2 = RIGHT_NODE(nodeIndex32, uint32Array);
    } else {
      c1 = RIGHT_NODE(nodeIndex32, uint32Array);
      c2 = LEFT_NODE(nodeIndex32);
    }
    const c1Intersection = intersectsNodeBounds(c1, float32Array, ray, near, far);
    const c1Result = c1Intersection ? _raycastFirst2(c1, bvh, materialOrSide, ray, near, far) : null;
    if (c1Result) {
      const point = c1Result.point[xyzAxis];
      const isOutside = leftToRight ? point <= float32Array[c2 + splitAxis] : (
        // min bounding data
        point >= float32Array[c2 + splitAxis + 3]
      );
      if (isOutside) {
        return c1Result;
      }
    }
    const c2Intersection = intersectsNodeBounds(c2, float32Array, ray, near, far);
    const c2Result = c2Intersection ? _raycastFirst2(c2, bvh, materialOrSide, ray, near, far) : null;
    if (c1Result && c2Result) {
      return c1Result.distance <= c2Result.distance ? c1Result : c2Result;
    } else {
      return c1Result || c2Result || null;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/intersectsGeometry_indirect.generated.js
import { Box3 as Box36, Matrix4 as Matrix45 } from "three";
var boundingBox2 = /* @__PURE__ */ new Box36();
var triangle3 = /* @__PURE__ */ new ExtendedTriangle();
var triangle22 = /* @__PURE__ */ new ExtendedTriangle();
var invertedMat2 = /* @__PURE__ */ new Matrix45();
var obb4 = /* @__PURE__ */ new OrientedBox();
var obb23 = /* @__PURE__ */ new OrientedBox();
function intersectsGeometry_indirect(bvh, root, otherGeometry, geometryToBvh) {
  BufferStack.setBuffer(bvh._roots[root]);
  const result = _intersectsGeometry2(0, bvh, otherGeometry, geometryToBvh);
  BufferStack.clearBuffer();
  return result;
}
function _intersectsGeometry2(nodeIndex32, bvh, otherGeometry, geometryToBvh, cachedObb = null) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  if (cachedObb === null) {
    if (!otherGeometry.boundingBox) {
      otherGeometry.computeBoundingBox();
    }
    obb4.set(otherGeometry.boundingBox.min, otherGeometry.boundingBox.max, geometryToBvh);
    cachedObb = obb4;
  }
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const thisGeometry = bvh.geometry;
    const thisIndex = thisGeometry.index;
    const thisPos = thisGeometry.attributes.position;
    const otherIndex = otherGeometry.index;
    const otherPos = otherGeometry.attributes.position;
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    invertedMat2.copy(geometryToBvh).invert();
    if (otherGeometry.boundsTree) {
      arrayToBox(BOUNDING_DATA_INDEX(nodeIndex32), float32Array, obb23);
      obb23.matrix.copy(invertedMat2);
      obb23.needsUpdate = true;
      const res = otherGeometry.boundsTree.shapecast({
        intersectsBounds: (box) => obb23.intersectsBox(box),
        intersectsTriangle: (tri) => {
          tri.a.applyMatrix4(geometryToBvh);
          tri.b.applyMatrix4(geometryToBvh);
          tri.c.applyMatrix4(geometryToBvh);
          tri.needsUpdate = true;
          for (let i = offset, l = count + offset; i < l; i++) {
            setTriangle(triangle22, 3 * bvh.resolveTriangleIndex(i), thisIndex, thisPos);
            triangle22.needsUpdate = true;
            if (tri.intersectsTriangle(triangle22)) {
              return true;
            }
          }
          return false;
        }
      });
      return res;
    } else {
      const otherTriangleCount = getTriCount(otherGeometry);
      for (let i = offset, l = count + offset; i < l; i++) {
        const ti = bvh.resolveTriangleIndex(i);
        setTriangle(triangle3, 3 * ti, thisIndex, thisPos);
        triangle3.a.applyMatrix4(invertedMat2);
        triangle3.b.applyMatrix4(invertedMat2);
        triangle3.c.applyMatrix4(invertedMat2);
        triangle3.needsUpdate = true;
        for (let i2 = 0, l2 = otherTriangleCount * 3; i2 < l2; i2 += 3) {
          setTriangle(triangle22, i2, otherIndex, otherPos);
          triangle22.needsUpdate = true;
          if (triangle3.intersectsTriangle(triangle22)) {
            return true;
          }
        }
      }
    }
  } else {
    const left = LEFT_NODE(nodeIndex32);
    const right = RIGHT_NODE(nodeIndex32, uint32Array);
    arrayToBox(BOUNDING_DATA_INDEX(left), float32Array, boundingBox2);
    const leftIntersection = cachedObb.intersectsBox(boundingBox2) && _intersectsGeometry2(left, bvh, otherGeometry, geometryToBvh, cachedObb);
    if (leftIntersection) return true;
    arrayToBox(BOUNDING_DATA_INDEX(right), float32Array, boundingBox2);
    const rightIntersection = cachedObb.intersectsBox(boundingBox2) && _intersectsGeometry2(right, bvh, otherGeometry, geometryToBvh, cachedObb);
    if (rightIntersection) return true;
    return false;
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/closestPointToGeometry_indirect.generated.js
import { Matrix4 as Matrix46, Vector3 as Vector39 } from "three";
var tempMatrix2 = /* @__PURE__ */ new Matrix46();
var obb5 = /* @__PURE__ */ new OrientedBox();
var obb24 = /* @__PURE__ */ new OrientedBox();
var temp13 = /* @__PURE__ */ new Vector39();
var temp22 = /* @__PURE__ */ new Vector39();
var temp32 = /* @__PURE__ */ new Vector39();
var temp42 = /* @__PURE__ */ new Vector39();
function closestPointToGeometry_indirect(bvh, otherGeometry, geometryToBvh, target1 = {}, target2 = {}, minThreshold = 0, maxThreshold = Infinity) {
  if (!otherGeometry.boundingBox) {
    otherGeometry.computeBoundingBox();
  }
  obb5.set(otherGeometry.boundingBox.min, otherGeometry.boundingBox.max, geometryToBvh);
  obb5.needsUpdate = true;
  const geometry = bvh.geometry;
  const pos = geometry.attributes.position;
  const index = geometry.index;
  const otherPos = otherGeometry.attributes.position;
  const otherIndex = otherGeometry.index;
  const triangle4 = ExtendedTrianglePool.getPrimitive();
  const triangle23 = ExtendedTrianglePool.getPrimitive();
  let tempTarget1 = temp13;
  let tempTargetDest1 = temp22;
  let tempTarget2 = null;
  let tempTargetDest2 = null;
  if (target2) {
    tempTarget2 = temp32;
    tempTargetDest2 = temp42;
  }
  let closestDistance = Infinity;
  let closestDistanceTriIndex = null;
  let closestDistanceOtherTriIndex = null;
  tempMatrix2.copy(geometryToBvh).invert();
  obb24.matrix.copy(tempMatrix2);
  bvh.shapecast(
    {
      boundsTraverseOrder: (box) => {
        return obb5.distanceToBox(box);
      },
      intersectsBounds: (box, isLeaf, score) => {
        if (score < closestDistance && score < maxThreshold) {
          if (isLeaf) {
            obb24.min.copy(box.min);
            obb24.max.copy(box.max);
            obb24.needsUpdate = true;
          }
          return true;
        }
        return false;
      },
      intersectsRange: (offset, count) => {
        if (otherGeometry.boundsTree) {
          const otherBvh = otherGeometry.boundsTree;
          return otherBvh.shapecast({
            boundsTraverseOrder: (box) => {
              return obb24.distanceToBox(box);
            },
            intersectsBounds: (box, isLeaf, score) => {
              return score < closestDistance && score < maxThreshold;
            },
            intersectsRange: (otherOffset, otherCount) => {
              for (let i2 = otherOffset, l2 = otherOffset + otherCount; i2 < l2; i2++) {
                const ti2 = otherBvh.resolveTriangleIndex(i2);
                setTriangle(triangle23, 3 * ti2, otherIndex, otherPos);
                triangle23.a.applyMatrix4(geometryToBvh);
                triangle23.b.applyMatrix4(geometryToBvh);
                triangle23.c.applyMatrix4(geometryToBvh);
                triangle23.needsUpdate = true;
                for (let i = offset, l = offset + count; i < l; i++) {
                  const ti = bvh.resolveTriangleIndex(i);
                  setTriangle(triangle4, 3 * ti, index, pos);
                  triangle4.needsUpdate = true;
                  const dist = triangle4.distanceToTriangle(triangle23, tempTarget1, tempTarget2);
                  if (dist < closestDistance) {
                    tempTargetDest1.copy(tempTarget1);
                    if (tempTargetDest2) {
                      tempTargetDest2.copy(tempTarget2);
                    }
                    closestDistance = dist;
                    closestDistanceTriIndex = i;
                    closestDistanceOtherTriIndex = i2;
                  }
                  if (dist < minThreshold) {
                    return true;
                  }
                }
              }
            }
          });
        } else {
          const triCount = getTriCount(otherGeometry);
          for (let i2 = 0, l2 = triCount; i2 < l2; i2++) {
            setTriangle(triangle23, 3 * i2, otherIndex, otherPos);
            triangle23.a.applyMatrix4(geometryToBvh);
            triangle23.b.applyMatrix4(geometryToBvh);
            triangle23.c.applyMatrix4(geometryToBvh);
            triangle23.needsUpdate = true;
            for (let i = offset, l = offset + count; i < l; i++) {
              const ti = bvh.resolveTriangleIndex(i);
              setTriangle(triangle4, 3 * ti, index, pos);
              triangle4.needsUpdate = true;
              const dist = triangle4.distanceToTriangle(triangle23, tempTarget1, tempTarget2);
              if (dist < closestDistance) {
                tempTargetDest1.copy(tempTarget1);
                if (tempTargetDest2) {
                  tempTargetDest2.copy(tempTarget2);
                }
                closestDistance = dist;
                closestDistanceTriIndex = i;
                closestDistanceOtherTriIndex = i2;
              }
              if (dist < minThreshold) {
                return true;
              }
            }
          }
        }
      }
    }
  );
  ExtendedTrianglePool.releasePrimitive(triangle4);
  ExtendedTrianglePool.releasePrimitive(triangle23);
  if (closestDistance === Infinity) {
    return null;
  }
  if (!target1.point) {
    target1.point = tempTargetDest1.clone();
  } else {
    target1.point.copy(tempTargetDest1);
  }
  target1.distance = closestDistance, target1.faceIndex = closestDistanceTriIndex;
  if (target2) {
    if (!target2.point) target2.point = tempTargetDest2.clone();
    else target2.point.copy(tempTargetDest2);
    target2.point.applyMatrix4(tempMatrix2);
    tempTargetDest1.applyMatrix4(tempMatrix2);
    target2.distance = tempTargetDest1.sub(target2.point).length();
    target2.faceIndex = closestDistanceOtherTriIndex;
  }
  return target1;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/GeometryRayIntersectUtilities.js
function convertRaycastIntersect(hit, object, raycaster) {
  if (hit === null) {
    return null;
  }
  hit.point.applyMatrix4(object.matrixWorld);
  hit.distance = hit.point.distanceTo(raycaster.ray.origin);
  hit.object = object;
  return hit;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/MeshBVH.js
var _obb = /* @__PURE__ */ new OrientedBox();
var _ray = /* @__PURE__ */ new Ray();
var _direction = /* @__PURE__ */ new Vector310();
var _inverseMatrix = /* @__PURE__ */ new Matrix47();
var _worldScale = /* @__PURE__ */ new Vector310();
var _getters = ["getX", "getY", "getZ"];
var MeshBVH = class _MeshBVH extends GeometryBVH {
  /**
   * Generates a representation of the complete bounds tree and the geometry index buffer which
   * can be used to recreate a bounds tree using the `deserialize` function. The `serialize` and
   * `deserialize` functions can be used to generate a MeshBVH asynchronously in a background web
   * worker to prevent the main thread from stuttering. The BVH roots buffer stored in the
   * serialized representation are the same as the ones used by the original BVH so they should
   * not be modified. If `SharedArrayBuffers` are used then the same BVH memory can be used for
   * multiple BVH in multiple WebWorkers.
   *
   * @static
   * @param {MeshBVH} bvh - The BVH to serialize.
   * @param {Object} [options]
   * @param {boolean} [options.cloneBuffers=true] - If `true`, the index and BVH root buffers
   *   are cloned so the serialized data is independent of the live BVH.
   * @returns {SerializedBVH}
   */
  static serialize(bvh, options = {}) {
    options = {
      cloneBuffers: true,
      ...options
    };
    const geometry = bvh.geometry;
    const rootData = bvh._roots;
    const indirectBuffer = bvh._indirectBuffer;
    const indexAttribute = geometry.getIndex();
    const result = {
      version: 1,
      roots: null,
      index: null,
      indirectBuffer: null
    };
    if (options.cloneBuffers) {
      result.roots = rootData.map((root) => root.slice());
      result.index = indexAttribute ? indexAttribute.array.slice() : null;
      result.indirectBuffer = indirectBuffer ? indirectBuffer.slice() : null;
    } else {
      result.roots = rootData;
      result.index = indexAttribute ? indexAttribute.array : null;
      result.indirectBuffer = indirectBuffer;
    }
    return result;
  }
  /**
   * Returns a new MeshBVH instance from the serialized data. `geometry` is the geometry used
   * to generate the original BVH `data` was derived from. The root buffers stored in `data`
   * are set directly on the new BVH so the memory is shared.
   *
   * @static
   * @param {SerializedBVH} data - Serialized BVH data.
   * @param {BufferGeometry} geometry - The geometry the BVH was originally built from.
   * @param {Object} [options]
   * @param {boolean} [options.setIndex=true] - If `true`, sets `geometry.index` from the
   *   serialized index buffer (creating one if none exists).
   * @returns {MeshBVH}
   */
  static deserialize(data, geometry, options = {}) {
    options = {
      setIndex: true,
      indirect: Boolean(data.indirectBuffer),
      ...options
    };
    const { index, roots, indirectBuffer } = data;
    if (!data.version) {
      console.warn(
        "MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."
      );
      fixupVersion0(roots);
    }
    const bvh = new _MeshBVH(geometry, { ...options, [SKIP_GENERATION]: true });
    bvh._roots = roots;
    bvh._indirectBuffer = indirectBuffer || null;
    if (options.setIndex) {
      const indexAttribute = geometry.getIndex();
      if (indexAttribute === null) {
        const newIndex = new BufferAttribute2(data.index, 1, false);
        geometry.setIndex(newIndex);
      } else if (indexAttribute.array !== index) {
        indexAttribute.array.set(index);
        indexAttribute.needsUpdate = true;
      }
    }
    return bvh;
    function fixupVersion0(roots2) {
      for (let rootIndex = 0; rootIndex < roots2.length; rootIndex++) {
        const root = roots2[rootIndex];
        const uint32Array = new Uint32Array(root);
        const uint16Array = new Uint16Array(root);
        for (let node = 0, l = root.byteLength / BYTES_PER_NODE; node < l; node++) {
          const node32Index = UINT32_PER_NODE * node;
          const node16Index = 2 * node32Index;
          if (!IS_LEAF(node16Index, uint16Array)) {
            uint32Array[node32Index + 6] = uint32Array[node32Index + 6] / UINT32_PER_NODE - node;
          }
        }
      }
    }
  }
  get primitiveStride() {
    return 3;
  }
  /**
   * Helper function for use when `indirect` is set to true. This function takes a triangle
   * index in the BVH layout and returns the associated triangle index in the geometry index
   * buffer or position attribute.
   * @type {function(number): number}
   * @readonly
   */
  get resolveTriangleIndex() {
    return this.resolvePrimitiveIndex;
  }
  constructor(geometry, options = {}) {
    if (options.maxLeafTris) {
      console.warn('MeshBVH: "maxLeafTris" option has been deprecated. Use "targetLeafSize", instead.');
      options = {
        ...options,
        targetLeafSize: options.maxLeafTris
      };
    }
    super(geometry, options);
  }
  /**
   * Adjusts all triangle offsets stored in the BVH by the given offset. This is useful when the
   * triangle data has been compacted or shifted in the geometry buffers (e.g. in `BatchedMesh`
   * when geometries are compacted using the 'optimize' function or constructing a 'merged' BVH).
   * This function only adjusts the BVH to point to different triangles in the geometry. The
   * geometry's index buffer and/or position attributes must be updated separately to match.
   *
   * @param {number} offset
   * @returns {void}
   */
  // implement abstract methods from BVH base class
  shiftTriangleOffsets(offset) {
    return super.shiftPrimitiveOffsets(offset);
  }
  // write primitive bounds to the buffer - used only for validateBounds at the moment
  writePrimitiveBounds(i, targetBuffer, baseIndex) {
    const geometry = this.geometry;
    const indirectBuffer = this._indirectBuffer;
    const posAttr = geometry.attributes.position;
    const index = geometry.index ? geometry.index.array : null;
    const tri = indirectBuffer ? indirectBuffer[i] : i;
    const tri3 = tri * 3;
    let ai = tri3 + 0;
    let bi = tri3 + 1;
    let ci = tri3 + 2;
    if (index) {
      ai = index[ai];
      bi = index[bi];
      ci = index[ci];
    }
    for (let el = 0; el < 3; el++) {
      const a = posAttr[_getters[el]](ai);
      const b = posAttr[_getters[el]](bi);
      const c = posAttr[_getters[el]](ci);
      let min = a;
      if (b < min) min = b;
      if (c < min) min = c;
      let max = a;
      if (b > max) max = b;
      if (c > max) max = c;
      targetBuffer[baseIndex + el] = min;
      targetBuffer[baseIndex + el + 3] = max;
    }
    return targetBuffer;
  }
  // precomputes the bounding box for each triangle; required for quickly calculating tree splits.
  // result is an array of size count * 6 where triangle i maps to a
  // [x_center, x_delta, y_center, y_delta, z_center, z_delta] tuple starting at index (i - offset) * 6,
  // representing the center and half-extent in each dimension of triangle i
  computePrimitiveBounds(offset, count, targetBuffer) {
    const geometry = this.geometry;
    const indirectBuffer = this._indirectBuffer;
    const posAttr = geometry.attributes.position;
    const index = geometry.index ? geometry.index.array : null;
    const normalized = posAttr.normalized;
    if (offset < 0 || count + offset - targetBuffer.offset > targetBuffer.length / 6) {
      throw new Error("MeshBVH: compute triangle bounds range is invalid.");
    }
    const posArr = posAttr.array;
    const bufferOffset = posAttr.offset || 0;
    let stride = 3;
    if (posAttr.isInterleavedBufferAttribute) {
      stride = posAttr.data.stride;
    }
    const getters = ["getX", "getY", "getZ"];
    const writeOffset = targetBuffer.offset;
    for (let i = offset, l = offset + count; i < l; i++) {
      const tri = indirectBuffer ? indirectBuffer[i] : i;
      const tri3 = tri * 3;
      const boundsIndexOffset = (i - writeOffset) * 6;
      let ai = tri3 + 0;
      let bi = tri3 + 1;
      let ci = tri3 + 2;
      if (index) {
        ai = index[ai];
        bi = index[bi];
        ci = index[ci];
      }
      if (!normalized) {
        ai = ai * stride + bufferOffset;
        bi = bi * stride + bufferOffset;
        ci = ci * stride + bufferOffset;
      }
      for (let el = 0; el < 3; el++) {
        let a, b, c;
        if (normalized) {
          a = posAttr[getters[el]](ai);
          b = posAttr[getters[el]](bi);
          c = posAttr[getters[el]](ci);
        } else {
          a = posArr[ai + el];
          b = posArr[bi + el];
          c = posArr[ci + el];
        }
        let min = a;
        if (b < min) min = b;
        if (c < min) min = c;
        let max = a;
        if (b > max) max = b;
        if (c > max) max = c;
        const halfExtents = (max - min) / 2;
        const el2 = el * 2;
        targetBuffer[boundsIndexOffset + el2 + 0] = min + halfExtents;
        targetBuffer[boundsIndexOffset + el2 + 1] = halfExtents + (Math.abs(min) + halfExtents) * FLOAT32_EPSILON;
      }
    }
    return targetBuffer;
  }
  /**
   * A convenience function for performing a raycast based on a mesh. Results are formed like
   * three.js raycast results in world frame.
   *
   * @param {Object3D} object
   * @param {Raycaster} raycaster
   * @param {Array<Intersection>} [intersects=[]]
   * @returns {Array<Intersection>}
   */
  raycastObject3D(object, raycaster, intersects = []) {
    const { material } = object;
    if (material === void 0) {
      return;
    }
    _inverseMatrix.copy(object.matrixWorld).invert();
    _ray.copy(raycaster.ray).applyMatrix4(_inverseMatrix);
    _worldScale.setFromMatrixScale(object.matrixWorld);
    _direction.copy(_ray.direction).multiply(_worldScale);
    const scaleFactor = _direction.length();
    const near = raycaster.near / scaleFactor;
    const far = raycaster.far / scaleFactor;
    if (raycaster.firstHitOnly === true) {
      let hit = this.raycastFirst(_ray, material, near, far);
      hit = convertRaycastIntersect(hit, object, raycaster);
      if (hit) {
        intersects.push(hit);
      }
    } else {
      const hits = this.raycast(_ray, material, near, far);
      for (let i = 0, l = hits.length; i < l; i++) {
        const hit = convertRaycastIntersect(hits[i], object, raycaster);
        if (hit) {
          intersects.push(hit);
        }
      }
    }
    return intersects;
  }
  /**
   * Refit the node bounds to the current triangle positions. This is quicker than regenerating
   * a new BVH but will not be optimal after significant changes to the vertices. `nodeIndices`
   * is a set of node indices (provided by the `shapecast` function) that need to be refit
   * including all internal nodes.
   *
   * @param {Set<number>|Array<number>|null} [nodeIndices=null]
   */
  refit(nodeIndices = null) {
    const refitFunc = this.indirect ? refit_indirect : refit;
    return refitFunc(this, nodeIndices);
  }
  /* Core Cast Functions */
  /**
   * Returns all raycast triangle hits in unsorted order. It is expected that `ray` is in the
   * frame of the BVH already. Likewise the returned results are also provided in the local
   * frame of the BVH. The `side` identifier is used to determine the side to check when
   * raycasting or a material with the given side field can be passed. If an array of materials
   * is provided then it is expected that the geometry has groups and the appropriate material
   * side is used per group.
   *
   * Note that unlike three.js' Raycaster results the points and distances in the intersections
   * returned from this function are relative to the local frame of the MeshBVH. When using the
   * `acceleratedRaycast` function as an override for `Mesh.raycast` they are transformed into
   * world space to be consistent with three's results.
   *
   * @param {Ray} ray
   * @param {number|Material|Array<Material>} [materialOrSide=FrontSide]
   * @param {number} [near=0]
   * @param {number} [far=Infinity]
   * @returns {Array<Intersection>}
   */
  raycast(ray, materialOrSide = FrontSide, near = 0, far = Infinity) {
    const roots = this._roots;
    const intersects = [];
    const raycastFunc = this.indirect ? raycast_indirect : raycast;
    for (let i = 0, l = roots.length; i < l; i++) {
      raycastFunc(this, i, materialOrSide, ray, intersects, near, far);
    }
    return intersects;
  }
  /**
   * Returns the first raycast hit in the model. This is typically much faster than returning
   * all hits. See `raycast` for information on the side and material options as well as the
   * frame of the returned intersections.
   *
   * @param {Ray} ray
   * @param {number|Material|Array<Material>} [materialOrSide=FrontSide]
   * @param {number} [near=0]
   * @param {number} [far=Infinity]
   * @returns {Intersection|null}
   */
  raycastFirst(ray, materialOrSide = FrontSide, near = 0, far = Infinity) {
    const roots = this._roots;
    let closestResult = null;
    const raycastFirstFunc = this.indirect ? raycastFirst_indirect : raycastFirst;
    for (let i = 0, l = roots.length; i < l; i++) {
      const result = raycastFirstFunc(this, i, materialOrSide, ray, near, far);
      if (result != null && (closestResult == null || result.distance < closestResult.distance)) {
        closestResult = result;
      }
    }
    return closestResult;
  }
  /**
   * Returns whether or not the mesh intersects the given geometry.
   *
   * The `geometryToBvh` parameter is the transform of the geometry in the BVH's local frame.
   *
   * Performance improves considerably if the provided geometry also has a `boundsTree`.
   *
   * @param {BufferGeometry} otherGeometry
   * @param {Matrix4} geometryToBvh - Transform of `otherGeometry` into the local space of
   *   this BVH.
   * @returns {boolean}
   */
  intersectsGeometry(otherGeometry, geomToMesh) {
    let result = false;
    const roots = this._roots;
    const intersectsGeometryFunc = this.indirect ? intersectsGeometry_indirect : intersectsGeometry;
    for (let i = 0, l = roots.length; i < l; i++) {
      result = intersectsGeometryFunc(this, i, otherGeometry, geomToMesh);
      if (result) {
        break;
      }
    }
    return result;
  }
  /**
   * A generalized cast function that can be used to implement intersection logic for custom
   * shapes. This is used internally for `intersectsBox`, `intersectsSphere`, and more. The
   * function returns as soon as a triangle has been reported as intersected and returns `true`
   * if a triangle has been intersected.
   *
   * @param {Object} callbacks
   * @param {IntersectsBoundsCallback} callbacks.intersectsBounds
   * @param {IntersectsTriangleCallback} [callbacks.intersectsTriangle]
   * @param {IntersectsRangeCallback} [callbacks.intersectsRange]
   * @param {BoundsTraverseOrderCallback} [callbacks.boundsTraverseOrder]
   * @returns {boolean}
   */
  shapecast(callbacks) {
    const triangle4 = ExtendedTrianglePool.getPrimitive();
    const result = super.shapecast(
      {
        ...callbacks,
        intersectsPrimitive: callbacks.intersectsTriangle,
        scratchPrimitive: triangle4,
        // TODO: is the performance significant enough for the added complexity here?
        // can we just use one function?
        iterate: this.indirect ? iterateOverTriangles_indirect : iterateOverTriangles
      }
    );
    ExtendedTrianglePool.releasePrimitive(triangle4);
    return result;
  }
  /**
   * A generalized cast function that traverses two BVH structures simultaneously to perform
   * intersection tests between them. This is used internally by `intersectsGeometry`. The
   * function returns `true` as soon as a triangle pair has been reported as intersected by
   * the callbacks.
   *
   * `matrixToLocal` is a Matrix4 that transforms `otherBvh` into the local space of this BVH.
   * The other BVH's triangles are transformed by this matrix before intersection tests.
   *
   * @param {MeshBVH} otherBvh
   * @param {Matrix4} matrixToLocal - Transforms `otherBvh` into the local space of this BVH.
   * @param {Object} callbacks
   * @param {IntersectsRangesCallback} [callbacks.intersectsRanges]
   * @param {IntersectsTrianglesCallback} [callbacks.intersectsTriangles]
   * @returns {boolean}
   */
  bvhcast(otherBvh, matrixToLocal, callbacks) {
    let {
      intersectsRanges,
      intersectsTriangles
    } = callbacks;
    const triangle1 = ExtendedTrianglePool.getPrimitive();
    const indexAttr1 = this.geometry.index;
    const positionAttr1 = this.geometry.attributes.position;
    const assignTriangle1 = this.indirect ? (i1) => {
      const ti = this.resolveTriangleIndex(i1);
      setTriangle(triangle1, ti * 3, indexAttr1, positionAttr1);
    } : (i1) => {
      setTriangle(triangle1, i1 * 3, indexAttr1, positionAttr1);
    };
    const triangle23 = ExtendedTrianglePool.getPrimitive();
    const indexAttr2 = otherBvh.geometry.index;
    const positionAttr2 = otherBvh.geometry.attributes.position;
    const assignTriangle2 = otherBvh.indirect ? (i2) => {
      const ti2 = otherBvh.resolveTriangleIndex(i2);
      setTriangle(triangle23, ti2 * 3, indexAttr2, positionAttr2);
    } : (i2) => {
      setTriangle(triangle23, i2 * 3, indexAttr2, positionAttr2);
    };
    if (intersectsTriangles) {
      if (!(otherBvh instanceof _MeshBVH)) {
        throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');
      }
      const iterateOverDoubleTriangles = (offset1, count1, offset2, count2, depth1, nodeIndex1, depth2, nodeIndex2) => {
        for (let i2 = offset2, l2 = offset2 + count2; i2 < l2; i2++) {
          assignTriangle2(i2);
          triangle23.a.applyMatrix4(matrixToLocal);
          triangle23.b.applyMatrix4(matrixToLocal);
          triangle23.c.applyMatrix4(matrixToLocal);
          triangle23.needsUpdate = true;
          for (let i1 = offset1, l1 = offset1 + count1; i1 < l1; i1++) {
            assignTriangle1(i1);
            triangle1.needsUpdate = true;
            if (intersectsTriangles(triangle1, triangle23, i1, i2, depth1, nodeIndex1, depth2, nodeIndex2)) {
              return true;
            }
          }
        }
        return false;
      };
      if (intersectsRanges) {
        const originalIntersectsRanges = intersectsRanges;
        intersectsRanges = function(offset1, count1, offset2, count2, depth1, nodeIndex1, depth2, nodeIndex2) {
          if (!originalIntersectsRanges(offset1, count1, offset2, count2, depth1, nodeIndex1, depth2, nodeIndex2)) {
            return iterateOverDoubleTriangles(offset1, count1, offset2, count2, depth1, nodeIndex1, depth2, nodeIndex2);
          }
          return true;
        };
      } else {
        intersectsRanges = iterateOverDoubleTriangles;
      }
    }
    return super.bvhcast(otherBvh, matrixToLocal, { intersectsRanges });
  }
  /* Derived Cast Functions */
  /**
   * Returns whether or not the mesh intersects the given box.
   *
   * The `boxToBvh` parameter is the transform of the box in the meshes frame.
   *
   * @param {Box3} box
   * @param {Matrix4} boxToBvh - Transform of the box in the local space of this BVH.
   * @returns {boolean}
   */
  intersectsBox(box, boxToMesh) {
    _obb.set(box.min, box.max, boxToMesh);
    _obb.needsUpdate = true;
    return this.shapecast(
      {
        intersectsBounds: (box2) => _obb.intersectsBox(box2),
        intersectsTriangle: (tri) => _obb.intersectsTriangle(tri)
      }
    );
  }
  /**
   * Returns whether or not the mesh intersects the given sphere.
   *
   * @param {Sphere} sphere
   * @returns {boolean}
   */
  intersectsSphere(sphere) {
    return this.shapecast(
      {
        intersectsBounds: (box) => sphere.intersectsBox(box),
        intersectsTriangle: (tri) => tri.intersectsSphere(sphere)
      }
    );
  }
  /**
   * Computes the closest distance from the geometry to the mesh and puts the closest point on
   * the mesh in `target1` (in the frame of the BVH) and the closest point on the other
   * geometry in `target2` (in the geometry frame). If `target1` is not provided a new Object
   * is created and returned from the function.
   *
   * The `geometryToBvh` parameter is the transform of the geometry in the BVH's local frame.
   *
   * If a point is found that is closer than `minThreshold` then the function will return that
   * result early. Any triangles or points outside of `maxThreshold` are ignored. If no point
   * is found within the min / max thresholds then `null` is returned and the target objects
   * are not modified.
   *
   * The returned faceIndex in `target1` and `target2` can be used with the standalone function
   * `getTriangleHitPointInfo` to obtain more information like UV coordinates, triangle normal
   * and materialIndex.
   *
   * @note This function can be very slow if `geometry` does not have a `geometry.boundsTree`
   * computed.
   *
   * @param {BufferGeometry} otherGeometry
   * @param {Matrix4} geometryToBvh - Transform of `otherGeometry` into the local space of
   *   this BVH.
   * @param {HitPointInfo} [target1={}]
   * @param {HitPointInfo} [target2={}]
   * @param {number} [minThreshold=0]
   * @param {number} [maxThreshold=Infinity]
   * @returns {HitPointInfo|null}
   */
  closestPointToGeometry(otherGeometry, geometryToBvh, target1 = {}, target2 = {}, minThreshold = 0, maxThreshold = Infinity) {
    const closestPointToGeometryFunc = this.indirect ? closestPointToGeometry_indirect : closestPointToGeometry;
    return closestPointToGeometryFunc(
      this,
      otherGeometry,
      geometryToBvh,
      target1,
      target2,
      minThreshold,
      maxThreshold
    );
  }
  /**
   * Computes the closest distance from the point to the mesh and gives additional information
   * in `target`. The target can be left undefined to default to a new object which is
   * ultimately returned by the function.
   *
   * If a point is found that is closer than `minThreshold` then the function will return that
   * result early. Any triangles or points outside of `maxThreshold` are ignored. If no point
   * is found within the min / max thresholds then `null` is returned and the `target` object
   * is not modified.
   *
   * The returned faceIndex can be used with the standalone function `getTriangleHitPointInfo`
   * to obtain more information like UV coordinates, triangle normal and materialIndex.
   *
   * @param {Vector3} point
   * @param {HitPointInfo} [target={}]
   * @param {number} [minThreshold=0]
   * @param {number} [maxThreshold=Infinity]
   * @returns {HitPointInfo|null}
   */
  closestPointToPoint(point, target = {}, minThreshold = 0, maxThreshold = Infinity) {
    return closestPointToPoint(
      this,
      point,
      target,
      minThreshold,
      maxThreshold
    );
  }
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/ExtensionUtilities.js
import { Mesh, Points, Line, LineLoop, LineSegments, Sphere, BatchedMesh, REVISION as REVISION2 } from "three";
var IS_REVISION_166 = parseInt(REVISION2) >= 166;
var _raycastFunctions = {
  "Mesh": Mesh.prototype.raycast,
  "Line": Line.prototype.raycast,
  "LineSegments": LineSegments.prototype.raycast,
  "LineLoop": LineLoop.prototype.raycast,
  "Points": Points.prototype.raycast,
  "BatchedMesh": BatchedMesh.prototype.raycast
};
var _mesh = /* @__PURE__ */ new Mesh();
var _batchIntersects = [];
function acceleratedRaycast(raycaster, intersects) {
  if (this.isBatchedMesh) {
    acceleratedBatchedMeshRaycast.call(this, raycaster, intersects);
  } else {
    const { geometry } = this;
    if (geometry.boundsTree) {
      geometry.boundsTree.raycastObject3D(this, raycaster, intersects);
    } else {
      let raycastFunction;
      if (this instanceof Mesh) {
        raycastFunction = _raycastFunctions.Mesh;
      } else if (this instanceof LineSegments) {
        raycastFunction = _raycastFunctions.LineSegments;
      } else if (this instanceof LineLoop) {
        raycastFunction = _raycastFunctions.LineLoop;
      } else if (this instanceof Line) {
        raycastFunction = _raycastFunctions.Line;
      } else if (this instanceof Points) {
        raycastFunction = _raycastFunctions.Points;
      } else {
        throw new Error("BVH: Fallback raycast function not found.");
      }
      raycastFunction.call(this, raycaster, intersects);
    }
  }
}
function acceleratedBatchedMeshRaycast(raycaster, intersects) {
  if (this.boundsTrees) {
    const boundsTrees = this.boundsTrees;
    const drawInfo = this._drawInfo || this._instanceInfo;
    const drawRanges = this._drawRanges || this._geometryInfo;
    const matrixWorld = this.matrixWorld;
    _mesh.material = this.material;
    _mesh.geometry = this.geometry;
    const oldBoundsTree = _mesh.geometry.boundsTree;
    const oldDrawRange = _mesh.geometry.drawRange;
    if (_mesh.geometry.boundingSphere === null) {
      _mesh.geometry.boundingSphere = new Sphere();
    }
    for (let i = 0, l = drawInfo.length; i < l; i++) {
      if (!this.getVisibleAt(i)) {
        continue;
      }
      const geometryId = drawInfo[i].geometryIndex;
      _mesh.geometry.boundsTree = boundsTrees[geometryId];
      this.getMatrixAt(i, _mesh.matrixWorld).premultiply(matrixWorld);
      if (!_mesh.geometry.boundsTree) {
        this.getBoundingBoxAt(geometryId, _mesh.geometry.boundingBox);
        this.getBoundingSphereAt(geometryId, _mesh.geometry.boundingSphere);
        const drawRange = drawRanges[geometryId];
        _mesh.geometry.setDrawRange(drawRange.start, drawRange.count);
      }
      _mesh.raycast(raycaster, _batchIntersects);
      for (let j = 0, l2 = _batchIntersects.length; j < l2; j++) {
        const intersect = _batchIntersects[j];
        intersect.object = this;
        intersect.batchId = i;
        intersects.push(intersect);
      }
      _batchIntersects.length = 0;
    }
    _mesh.geometry.boundsTree = oldBoundsTree;
    _mesh.geometry.drawRange = oldDrawRange;
    _mesh.material = null;
    _mesh.geometry = null;
  } else {
    _raycastFunctions.BatchedMesh.call(this, raycaster, intersects);
  }
}
function computeBoundsTree(options = {}) {
  const { type = MeshBVH } = options;
  this.boundsTree = new type(this, options);
  return this.boundsTree;
}
function disposeBoundsTree() {
  this.boundsTree = null;
}

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  composer,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  const prevTarget = renderer.getRenderTarget();
  const usesOffscreenPass = composer !== void 0 && composer.passes.filter((pass) => pass.enabled).length > 1;
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    if (usesOffscreenPass && composer) {
      renderer.setRenderTarget(composer.readBuffer);
    }
    await renderer.compileAsync(scene, camera);
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/stageScene.ts
THREE2.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE2.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE2.Mesh.prototype.raycast = acceleratedRaycast;
var StageScene = class {
  canvas;
  renderer;
  scene;
  camera;
  controls;
  stageFloorHitMesh;
  actors = /* @__PURE__ */ new Map();
  realismPropsGroup = new THREE2.Group();
  brechtPropsGroup = new THREE2.Group();
  lightRigGroup = new THREE2.Group();
  curtainLeft;
  curtainRight;
  // Constant lights (intensity-driven only, <= 2 SpotLights for mobile GPU budget)
  hemiLight;
  dirLight;
  warmSpot;
  coolSpot;
  // Volumetric beams & floor pools
  warmBeamMat;
  coolBeamMat;
  warmPoolMat;
  coolPoolMat;
  rigLensMaterials = [];
  // Fourth wall & Brechtian projections
  fourthWallMesh;
  fourthWallCanvas;
  fourthWallTex;
  fourthWallBroken = false;
  projectionGroup = new THREE2.Group();
  projectionCanvas;
  projectionTex;
  easelPlacardCanvas;
  easelPlacardTex;
  easelPlacardMesh;
  // Camera transitions & animation state
  desiredCamPos = new THREE2.Vector3(0, 6.2, 8.2);
  desiredTarget = new THREE2.Vector3(0, 0.85, -0.1);
  lerpingCamera = false;
  elapsed = 0;
  speakingActorId = null;
  speakingGesture = "talk";
  isTitleOrbit = true;
  raycaster = new THREE2.Raycaster();
  pointer = new THREE2.Vector2();
  pointerDownPos = { x: 0, y: 0 };
  onActorSelect;
  onStageFloorTap;
  currentConfig = null;
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.onActorSelect = callbacks.onActorSelect;
    this.onStageFloorTap = callbacks.onStageFloorTap;
    this.renderer = new THREE2.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
    this.renderer.toneMapping = THREE2.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE2.PCFShadowMap;
    this.scene = new THREE2.Scene();
    this.scene.background = new THREE2.Color("#10131a");
    this.scene.fog = new THREE2.Fog("#10131a", 14, 30);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    this.camera = new THREE2.PerspectiveCamera(42, w / Math.max(h, 1), 0.1, 60);
    this.camera.position.copy(this.desiredCamPos);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.copy(this.desiredTarget);
    this.controls.minDistance = 5.2;
    this.controls.maxDistance = 14.5;
    this.controls.minPolarAngle = 0.35;
    this.controls.maxPolarAngle = Math.PI * 0.44;
    this.controls.minAzimuthAngle = -Math.PI * 0.38;
    this.controls.maxAzimuthAngle = Math.PI * 0.38;
    this.controls.enablePan = false;
    this.controls.addEventListener("start", () => {
      this.lerpingCamera = false;
    });
    this.renderer.setSize(w, h, false);
    this.setupLights();
    this.buildBlackboxTheater();
    this.bindPointerEvents();
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
  setupLights() {
    this.hemiLight = new THREE2.HemisphereLight("#fff2e0", "#253048", 1.15);
    this.scene.add(this.hemiLight);
    this.dirLight = new THREE2.DirectionalLight("#f8f4ec", 1.25);
    this.dirLight.position.set(2.5, 9.5, 5);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 22;
    const d = 6.5;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -5e-4;
    this.scene.add(this.dirLight);
    this.warmSpot = new THREE2.SpotLight("#ffad5c", 55, 16, Math.PI * 0.25, 0.55, 1.5);
    this.warmSpot.position.set(-2.2, 4.4, 2);
    this.warmSpot.target.position.set(-0.35, 0, -0.1);
    this.scene.add(this.warmSpot, this.warmSpot.target);
    this.coolSpot = new THREE2.SpotLight("#8cc9ff", 35, 16, Math.PI * 0.25, 0.55, 1.5);
    this.coolSpot.position.set(2.2, 4.4, 2);
    this.coolSpot.target.position.set(0.35, 0, -0.1);
    this.scene.add(this.coolSpot, this.coolSpot.target);
  }
  buildBlackboxTheater() {
    const studioFloor = new THREE2.Mesh(
      new THREE2.PlaneGeometry(36, 36),
      new THREE2.MeshStandardMaterial({ color: "#141821", roughness: 0.92 })
    );
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.y = -0.56;
    studioFloor.receiveShadow = true;
    this.scene.add(studioFloor);
    const texLoader = new THREE2.TextureLoader();
    const woodTex = texLoader.load("assets/textures/stage_wood.png");
    woodTex.colorSpace = THREE2.SRGBColorSpace;
    woodTex.wrapS = THREE2.RepeatWrapping;
    woodTex.wrapT = THREE2.RepeatWrapping;
    woodTex.repeat.set(2.4, 1.8);
    const stageDeckGeo = new THREE2.BoxGeometry(8.2, 0.55, 5.6);
    const stageDeckMat = new THREE2.MeshStandardMaterial({
      map: woodTex,
      color: "#cfd4dc",
      roughness: 0.68,
      metalness: 0.06
    });
    const stageDeck = new THREE2.Mesh(stageDeckGeo, stageDeckMat);
    stageDeck.position.set(0, -0.275, 0);
    stageDeck.receiveShadow = true;
    this.scene.add(stageDeck);
    const trimMat = new THREE2.MeshStandardMaterial({
      color: "#1e222d",
      roughness: 0.45,
      metalness: 0.3
    });
    const apronFront = new THREE2.Mesh(new THREE2.BoxGeometry(8.36, 0.14, 0.12), trimMat);
    apronFront.position.set(0, -0.05, 2.82);
    this.scene.add(apronFront);
    const gridTex = this.createBlockingGridTexture();
    const gridMesh = new THREE2.Mesh(
      new THREE2.PlaneGeometry(8, 5.4),
      new THREE2.MeshBasicMaterial({
        map: gridTex,
        transparent: true,
        opacity: 0.82,
        depthWrite: false
      })
    );
    gridMesh.rotation.x = -Math.PI / 2;
    gridMesh.position.y = 5e-3;
    this.scene.add(gridMesh);
    this.stageFloorHitMesh = gridMesh;
    const backWallMat = new THREE2.MeshStandardMaterial({
      color: "#1a1f2b",
      roughness: 0.88
    });
    const backWall = new THREE2.Mesh(new THREE2.BoxGeometry(8.4, 4.4, 0.2), backWallMat);
    backWall.position.set(0, 1.95, -2.9);
    backWall.receiveShadow = true;
    this.scene.add(backWall);
    const prosceniumHeader = new THREE2.Mesh(new THREE2.BoxGeometry(8.6, 0.38, 0.36), trimMat);
    prosceniumHeader.position.set(0, 4.25, 2.75);
    this.scene.add(prosceniumHeader);
    const pillarL = new THREE2.Mesh(new THREE2.BoxGeometry(0.28, 4.7, 0.32), trimMat);
    pillarL.position.set(-4.18, 2.05, 2.75);
    const pillarR = pillarL.clone();
    pillarR.position.x = 4.18;
    this.scene.add(pillarL, pillarR);
    const curtainMat = new THREE2.MeshStandardMaterial({
      color: "#6e1c28",
      roughness: 0.85
    });
    this.curtainLeft = new THREE2.Mesh(new THREE2.BoxGeometry(1.15, 4.15, 0.14), curtainMat);
    this.curtainLeft.position.set(-3.45, 2.08, 2.52);
    this.curtainRight = new THREE2.Mesh(new THREE2.BoxGeometry(1.15, 4.15, 0.14), curtainMat);
    this.curtainRight.position.set(3.45, 2.08, 2.52);
    this.scene.add(this.curtainLeft, this.curtainRight);
    const seatMat = new THREE2.MeshStandardMaterial({ color: "#4d1b26", roughness: 0.78 });
    const riserMat = new THREE2.MeshStandardMaterial({ color: "#1b1f29", roughness: 0.85 });
    for (let row = 0; row < 2; row++) {
      const z = 3.9 + row * 0.95;
      const yBase = -0.52 + row * 0.12;
      const riser = new THREE2.Mesh(new THREE2.BoxGeometry(7.2, 0.16, 0.82), riserMat);
      riser.position.set(0, yBase, z);
      this.scene.add(riser);
      for (let col = -3; col <= 3; col++) {
        const seat = new THREE2.Mesh(new THREE2.BoxGeometry(0.56, 0.44, 0.42), seatMat);
        seat.position.set(col * 0.88, yBase + 0.28, z + 0.08);
        this.scene.add(seat);
      }
    }
    const beamGeo = new THREE2.ConeGeometry(2.15, 4.8, 28, 1, true);
    beamGeo.translate(0, -2.4, 0);
    const beamAlphaTex = this.createBeamGradientTexture();
    this.warmBeamMat = new THREE2.MeshBasicMaterial({
      color: "#ffad5c",
      alphaMap: beamAlphaTex,
      transparent: true,
      opacity: 0.24,
      blending: THREE2.AdditiveBlending,
      side: THREE2.DoubleSide,
      depthWrite: false
    });
    const warmBeam = new THREE2.Mesh(beamGeo, this.warmBeamMat);
    warmBeam.position.set(-2.2, 4.3, 2);
    warmBeam.lookAt(-0.35, 0, -0.1);
    warmBeam.rotateX(-Math.PI / 2);
    this.scene.add(warmBeam);
    this.coolBeamMat = new THREE2.MeshBasicMaterial({
      color: "#8cc9ff",
      alphaMap: beamAlphaTex,
      transparent: true,
      opacity: 0.2,
      blending: THREE2.AdditiveBlending,
      side: THREE2.DoubleSide,
      depthWrite: false
    });
    const coolBeam = new THREE2.Mesh(beamGeo, this.coolBeamMat);
    coolBeam.position.set(2.2, 4.3, 2);
    coolBeam.lookAt(0.35, 0, -0.1);
    coolBeam.rotateX(-Math.PI / 2);
    this.scene.add(coolBeam);
    const poolTex = this.createLightPoolTexture();
    const poolGeo = new THREE2.PlaneGeometry(4.6, 4.6);
    this.warmPoolMat = new THREE2.MeshBasicMaterial({
      map: poolTex,
      color: "#ffad5c",
      transparent: true,
      opacity: 0.45,
      blending: THREE2.AdditiveBlending,
      depthWrite: false
    });
    const warmPool = new THREE2.Mesh(poolGeo, this.warmPoolMat);
    warmPool.rotation.x = -Math.PI / 2;
    warmPool.position.set(-0.55, 9e-3, 0);
    this.scene.add(warmPool);
    this.coolPoolMat = new THREE2.MeshBasicMaterial({
      map: poolTex,
      color: "#8cc9ff",
      transparent: true,
      opacity: 0.3,
      blending: THREE2.AdditiveBlending,
      depthWrite: false
    });
    const coolPool = new THREE2.Mesh(poolGeo, this.coolPoolMat);
    coolPool.rotation.x = -Math.PI / 2;
    coolPool.position.set(0.55, 0.011, 0);
    this.scene.add(coolPool);
    const trussMat = new THREE2.MeshStandardMaterial({
      color: "#8d96a6",
      roughness: 0.35,
      metalness: 0.78
    });
    const barFront = new THREE2.Mesh(new THREE2.BoxGeometry(6.8, 0.08, 0.08), trussMat);
    barFront.position.set(0, 0, 0.18);
    const barBack = barFront.clone();
    barBack.position.z = -0.18;
    this.lightRigGroup.add(barFront, barBack);
    for (let x = -3; x <= 3; x += 1) {
      const strut = new THREE2.Mesh(new THREE2.BoxGeometry(0.06, 0.06, 0.38), trussMat);
      strut.position.set(x, 0, 0);
      this.lightRigGroup.add(strut);
    }
    this.lightRigGroup.position.set(0, 4.9, 1.35);
    this.scene.add(this.lightRigGroup);
    this.fourthWallCanvas = document.createElement("canvas");
    this.fourthWallCanvas.width = 1024;
    this.fourthWallCanvas.height = 128;
    this.fourthWallTex = new THREE2.CanvasTexture(this.fourthWallCanvas);
    this.fourthWallTex.colorSpace = THREE2.SRGBColorSpace;
    this.renderFourthWallTexture(false);
    this.fourthWallMesh = new THREE2.Mesh(
      new THREE2.PlaneGeometry(7.4, 0.56),
      new THREE2.MeshBasicMaterial({
        map: this.fourthWallTex,
        transparent: true,
        opacity: 0.85,
        side: THREE2.DoubleSide,
        depthWrite: false
      })
    );
    this.fourthWallMesh.position.set(0, 0.28, 2.74);
    this.scene.add(this.fourthWallMesh);
    this.projectionCanvas = document.createElement("canvas");
    this.projectionCanvas.width = 1024;
    this.projectionCanvas.height = 288;
    this.projectionTex = new THREE2.CanvasTexture(this.projectionCanvas);
    this.projectionTex.colorSpace = THREE2.SRGBColorSpace;
    this.renderProjectionBanner("62% OF SCHOOLS CUT ARTS FIRST", "WHEN ANNUAL BUDGETS TIGHTEN");
    const bannerFrame = new THREE2.Mesh(
      new THREE2.BoxGeometry(5.6, 1.56, 0.08),
      new THREE2.MeshStandardMaterial({ color: "#1c2330", roughness: 0.5, metalness: 0.4 })
    );
    const bannerScreen = new THREE2.Mesh(
      new THREE2.PlaneGeometry(5.4, 1.4),
      new THREE2.MeshBasicMaterial({ map: this.projectionTex })
    );
    bannerScreen.position.z = 0.05;
    this.projectionGroup.add(bannerFrame, bannerScreen);
    this.projectionGroup.position.set(0, 5.2, -2.55);
    this.scene.add(this.projectionGroup);
    this.scene.add(this.realismPropsGroup);
    this.scene.add(this.brechtPropsGroup);
    this.easelPlacardCanvas = document.createElement("canvas");
    this.easelPlacardCanvas.width = 512;
    this.easelPlacardCanvas.height = 320;
    this.easelPlacardTex = new THREE2.CanvasTexture(this.easelPlacardCanvas);
    this.easelPlacardTex.colorSpace = THREE2.SRGBColorSpace;
    this.renderEaselPlacard("SCENE 1: BUDGET CUTS");
    this.easelPlacardMesh = new THREE2.Mesh(
      new THREE2.PlaneGeometry(0.72, 0.46),
      new THREE2.MeshBasicMaterial({ map: this.easelPlacardTex })
    );
    this.easelPlacardMesh.position.set(-1.75, 1.32, -0.595);
    this.brechtPropsGroup.add(this.easelPlacardMesh);
  }
  async loadAssets() {
    const loader = new GLTFLoader();
    const [mayaGltf, leoGltf, jordanGltf, realismGltf, brechtGltf, rigGltf] = await Promise.all([
      loader.loadAsync("assets/models/actor_maya.glb"),
      loader.loadAsync("assets/models/actor_leo.glb"),
      loader.loadAsync("assets/models/actor_jordan.glb"),
      loader.loadAsync("assets/models/props_realism.glb"),
      loader.loadAsync("assets/models/props_brecht.glb"),
      loader.loadAsync("assets/models/spotlight_rig.glb")
    ]);
    const enableShadows = (obj) => {
      obj.traverse((child) => {
        if (child instanceof THREE2.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    };
    enableShadows(realismGltf.scene);
    this.realismPropsGroup.add(realismGltf.scene);
    enableShadows(brechtGltf.scene);
    this.brechtPropsGroup.add(brechtGltf.scene);
    const canPositions = [-2.4, -0.85, 0.85, 2.4];
    for (let i = 0; i < canPositions.length; i++) {
      const can = rigGltf.scene.clone(true);
      can.position.set(canPositions[i], -0.45, 0.14);
      can.rotation.x = 0.52;
      this.lightRigGroup.add(can);
      const lensMat = new THREE2.MeshStandardMaterial({
        color: i < 2 ? "#ffbd73" : "#a8dcff",
        emissive: i < 2 ? "#ffaa44" : "#66ccff",
        emissiveIntensity: 1.4,
        roughness: 0.2
      });
      this.rigLensMaterials.push(lensMat);
      const lens = new THREE2.Mesh(new THREE2.CircleGeometry(0.11, 14), lensMat);
      lens.position.set(canPositions[i], -0.37, 0.34);
      lens.rotation.x = 0.52;
      this.lightRigGroup.add(lens);
    }
    const actorEntries = [
      { id: "maya", gltf: mayaGltf, ringColor: "#e8686f" },
      { id: "leo", gltf: leoGltf, ringColor: "#f2b84b" },
      { id: "jordan", gltf: jordanGltf, ringColor: "#4bc6c9" }
    ];
    for (const entry of actorEntries) {
      const root = new THREE2.Group();
      const model = entry.gltf.scene;
      enableShadows(model);
      root.add(model);
      const head = model.getObjectByName("Head") ?? null;
      const armL = model.getObjectByName("ArmL") ?? null;
      const armR = model.getObjectByName("ArmR") ?? null;
      const ring = new THREE2.Mesh(
        new THREE2.RingGeometry(0.42, 0.52, 28),
        new THREE2.MeshBasicMaterial({
          color: entry.ringColor,
          transparent: true,
          opacity: 0.85,
          side: THREE2.DoubleSide,
          depthWrite: false
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.025;
      root.add(ring);
      const hitCylinder = new THREE2.Mesh(
        new THREE2.CylinderGeometry(0.45, 0.45, 1.55, 12),
        new THREE2.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hitCylinder.position.y = 0.78;
      hitCylinder.userData.actorId = entry.id;
      root.add(hitCylinder);
      this.scene.add(root);
      this.actors.set(entry.id, {
        id: entry.id,
        root,
        model,
        head,
        armL,
        armR,
        ring,
        hitCylinder,
        targetPos: new THREE2.Vector3(),
        targetRotY: 0
      });
    }
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera
    });
  }
  applyConfig(config, scenario, immediate = false) {
    this.currentConfig = config;
    const warmColor = new THREE2.Color(config.warmGel);
    const coolColor = new THREE2.Color(config.coolGel);
    this.warmSpot.color.copy(warmColor);
    this.coolSpot.color.copy(coolColor);
    this.warmSpot.intensity = config.warmLight / 100 * 92;
    this.coolSpot.intensity = config.coolLight / 100 * 92;
    const warmRatio = config.warmLight / Math.max(1, config.warmLight + config.coolLight);
    this.hemiLight.color.set("#cce6ff").lerp(new THREE2.Color("#ffe8c8"), warmRatio);
    this.hemiLight.intensity = 0.95 + (config.visibleRig ? 0.55 : 0.12);
    this.dirLight.intensity = config.visibleRig ? 1.65 : 1.25;
    this.warmBeamMat.color.copy(warmColor);
    this.warmBeamMat.opacity = config.warmLight / 100 * 0.24;
    this.coolBeamMat.color.copy(coolColor);
    this.coolBeamMat.opacity = config.coolLight / 100 * 0.24;
    this.warmPoolMat.color.copy(warmColor);
    this.warmPoolMat.opacity = config.warmLight / 100 * 0.55;
    this.coolPoolMat.color.copy(coolColor);
    this.coolPoolMat.opacity = config.coolLight / 100 * 0.55;
    this.rigLensMaterials.forEach((m, idx) => {
      const col = idx < 2 ? warmColor : coolColor;
      const lvl = idx < 2 ? config.warmLight / 100 : config.coolLight / 100;
      m.color.copy(col);
      m.emissive.copy(col);
      m.emissiveIntensity = 0.25 + lvl * 2.2;
    });
    this.realismPropsGroup.visible = config.setMode === "realism";
    this.brechtPropsGroup.visible = config.setMode === "minimalist";
    this.renderProjectionBanner(scenario.projectedStatHeadline, scenario.projectedStatSubline);
    this.renderEaselPlacard(scenario.easelPlacardText);
    const activeActors = config.actors.filter((a) => a.active);
    const anyDirect = activeActors.some((a) => a.facing === "audience");
    const broken = anyDirect || config.projectedStats || config.visibleRig;
    if (broken !== this.fourthWallBroken) {
      this.fourthWallBroken = broken;
      this.renderFourthWallTexture(broken);
    }
    for (const actorState of config.actors) {
      const vis = this.actors.get(actorState.id);
      if (!vis) continue;
      vis.root.visible = actorState.active;
      vis.targetPos.set(actorState.x, 0, actorState.z);
      vis.targetRotY = this.computeActorYaw(actorState, activeActors);
      const isSelected = actorState.id === config.selectedActorId;
      vis.ring.material.opacity = isSelected ? 0.92 : 0.28;
      vis.ring.scale.setScalar(isSelected ? 1.12 : 0.88);
      if (immediate) {
        vis.root.position.copy(vis.targetPos);
        vis.root.rotation.y = vis.targetRotY;
      }
    }
    if (immediate) {
      this.lightRigGroup.position.y = config.visibleRig ? 3.85 : 5.15;
      this.projectionGroup.position.y = config.projectedStats ? 2.55 : 5.6;
      const curtainX = config.visibleRig ? 3.92 : 3.45;
      this.curtainLeft.position.x = -curtainX;
      this.curtainRight.position.x = curtainX;
    }
  }
  computeActorYaw(actor, activeActors) {
    if (actor.facing === "audience") {
      return 0;
    }
    const others = activeActors.filter((o) => o.id !== actor.id);
    if (others.length === 0) return 0;
    let cx = 0;
    let cz = 0;
    for (const o of others) {
      cx += o.x;
      cz += o.z;
    }
    cx /= others.length;
    cz /= others.length;
    return Math.atan2(cx - actor.x, cz - actor.z);
  }
  setTitleOrbit(active) {
    this.isTitleOrbit = active;
    if (!active) {
      this.setCameraPreset("director");
    }
  }
  setCameraPreset(preset) {
    this.lerpingCamera = true;
    if (preset === "director") {
      this.desiredCamPos.set(0, 5.4, 9.5);
      this.desiredTarget.set(0, 1.15, -0.2);
    } else if (preset === "audience") {
      this.desiredCamPos.set(0, 2.35, 7.6);
      this.desiredTarget.set(0, 1.35, -0.4);
    } else {
      this.desiredCamPos.set(0, 10.6, 2.6);
      this.desiredTarget.set(0, 0.2, 0);
    }
  }
  setSpeakingActor(actorId, gesture = "talk") {
    this.speakingActorId = actorId;
    this.speakingGesture = gesture;
  }
  getActorScreenPosition(actorId) {
    const vis = this.actors.get(actorId);
    if (!vis || !vis.root.visible) return { x: 0, y: 0, visible: false };
    const worldPos = vis.root.position.clone().add(new THREE2.Vector3(0, 1.72, 0));
    worldPos.project(this.camera);
    const x = (worldPos.x * 0.5 + 0.5) * this.canvas.clientWidth;
    const y = (-worldPos.y * 0.5 + 0.5) * this.canvas.clientHeight;
    return { x, y, visible: worldPos.z < 1 };
  }
  update(dt) {
    this.elapsed += dt;
    const k = Math.min(1, dt * 8);
    if (this.isTitleOrbit) {
      const angle = Math.sin(this.elapsed * 0.24) * 0.36;
      this.camera.position.set(Math.sin(angle) * 8.4, 5.4, Math.cos(angle) * 8.4);
      this.camera.lookAt(0, 1, -0.15);
    } else {
      if (this.lerpingCamera) {
        this.camera.position.lerp(this.desiredCamPos, Math.min(1, dt * 4.5));
        this.controls.target.lerp(this.desiredTarget, Math.min(1, dt * 4.5));
        if (this.camera.position.distanceTo(this.desiredCamPos) < 0.04) {
          this.lerpingCamera = false;
        }
      }
      this.controls.update();
    }
    if (this.currentConfig) {
      const targetRigY = this.currentConfig.visibleRig ? 3.85 : 5.15;
      this.lightRigGroup.position.y += (targetRigY - this.lightRigGroup.position.y) * k;
      const targetProjY = this.currentConfig.projectedStats ? 2.55 : 5.6;
      this.projectionGroup.position.y += (targetProjY - this.projectionGroup.position.y) * k;
      const targetCurtainX = this.currentConfig.visibleRig ? 3.92 : 3.45;
      this.curtainLeft.position.x += (-targetCurtainX - this.curtainLeft.position.x) * k;
      this.curtainRight.position.x += (targetCurtainX - this.curtainRight.position.x) * k;
    }
    for (const vis of this.actors.values()) {
      if (!vis.root.visible) continue;
      vis.root.position.lerp(vis.targetPos, k);
      let diff = vis.targetRotY - vis.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      vis.root.rotation.y += diff * k;
      const isSpeaking = this.speakingActorId === vis.id;
      const idleBreath = Math.sin(this.elapsed * 2.2 + vis.id.length) * 0.025;
      if (vis.head) {
        if (isSpeaking) {
          vis.head.rotation.x = Math.sin(this.elapsed * 9.5) * 0.12;
          vis.head.rotation.y = Math.sin(this.elapsed * 4.2) * 0.14;
        } else {
          vis.head.rotation.x += (idleBreath - vis.head.rotation.x) * k;
          vis.head.rotation.y += (0 - vis.head.rotation.y) * k;
        }
      }
      if (vis.armL && vis.armR) {
        if (isSpeaking) {
          const amp = this.speakingGesture === "point" ? 0.95 : this.speakingGesture === "appeal" ? 0.72 : 0.42;
          vis.armR.rotation.x = -amp + Math.sin(this.elapsed * 7.5) * 0.18;
          vis.armL.rotation.x = this.speakingGesture === "appeal" ? -0.65 + Math.cos(this.elapsed * 6.5) * 0.15 : -0.22 + Math.sin(this.elapsed * 5) * 0.1;
        } else {
          vis.armL.rotation.x += (idleBreath * 0.8 - vis.armL.rotation.x) * k;
          vis.armR.rotation.x += (-idleBreath * 0.8 - vis.armR.rotation.x) * k;
        }
      }
    }
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  resize() {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
  bindPointerEvents() {
    this.canvas.addEventListener("pointerdown", (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    this.canvas.addEventListener("pointerup", (e) => {
      if (this.isTitleOrbit) return;
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (dx * dx + dy * dy > 64) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = (e.clientX - rect.left) / rect.width * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const actorHits = Array.from(this.actors.values()).filter((a) => a.root.visible).map((a) => a.hitCylinder);
      const hitActor = this.raycaster.intersectObjects(actorHits, false);
      if (hitActor.length > 0) {
        const actorId = hitActor[0].object.userData.actorId;
        this.onActorSelect?.(actorId);
        return;
      }
      const hitFloor = this.raycaster.intersectObject(this.stageFloorHitMesh, false);
      if (hitFloor.length > 0) {
        const pt = hitFloor[0].point;
        const clampedX = Math.max(-3.1, Math.min(3.1, pt.x));
        const clampedZ = Math.max(-1.9, Math.min(2.1, pt.z));
        this.onStageFloorTap?.(clampedX, clampedZ);
      }
    });
  }
  createBlockingGridTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 700;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.13)";
    ctx.lineWidth = 2;
    for (let x = 64; x < c.width; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, c.height - 24);
      ctx.stroke();
    }
    for (let y = 70; y < c.height; y += 112) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(c.width - 24, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(245, 185, 86, 0.45)";
    ctx.lineWidth = 4;
    const cx = c.width / 2;
    const cy = c.height / 2;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 18);
    ctx.lineTo(cx + 18, cy + 18);
    ctx.moveTo(cx + 18, cy - 18);
    ctx.lineTo(cx - 18, cy + 18);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("UPSTAGE", cx, 42);
    ctx.fillText("DOWNSTAGE (AUDIENCE SIDE)", cx, c.height - 22);
    ctx.textAlign = "left";
    ctx.fillText("STAGE RIGHT", 36, cy + 6);
    ctx.textAlign = "right";
    ctx.fillText("STAGE LEFT", c.width - 36, cy + 6);
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    return tex;
  }
  createBeamGradientTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.55)");
    grad.addColorStop(0.78, "rgba(255,255,255,0.16)");
    grad.addColorStop(1, "rgba(255,255,255,0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 256);
    return new THREE2.CanvasTexture(c);
  }
  createLightPoolTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.38)");
    grad.addColorStop(1, "rgba(255,255,255,0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    return tex;
  }
  renderFourthWallTexture(broken) {
    const ctx = this.fourthWallCanvas.getContext("2d");
    const w = this.fourthWallCanvas.width;
    const h = this.fourthWallCanvas.height;
    ctx.clearRect(0, 0, w, h);
    if (!broken) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "rgba(245, 178, 86, 0.04)");
      grad.addColorStop(1, "rgba(245, 178, 86, 0.24)");
      ctx.fillStyle = grad;
      ctx.fillRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = "rgba(245, 186, 98, 0.72)";
      ctx.lineWidth = 5;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = "rgba(255, 224, 172, 0.92)";
      ctx.font = "bold 30px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("INVISIBLE FOURTH WALL \u2022 INTACT (REALISM)", w / 2, h / 2 + 11);
    } else {
      ctx.strokeStyle = "rgba(92, 214, 255, 0.82)";
      ctx.lineWidth = 5;
      ctx.setLineDash([28, 18]);
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(130, 226, 255, 0.95)";
      ctx.font = "bold 30px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("FOURTH WALL BROKEN \u2022 EPIC THEATER", w / 2, h / 2 + 11);
    }
    this.fourthWallTex.needsUpdate = true;
  }
  renderProjectionBanner(headline, subline) {
    const ctx = this.projectionCanvas.getContext("2d");
    const w = this.projectionCanvas.width;
    const h = this.projectionCanvas.height;
    ctx.fillStyle = "#111824";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#54d2ff";
    ctx.fillRect(0, 0, w, 16);
    ctx.fillStyle = "#f5a642";
    ctx.fillRect(0, h - 14, w, 14);
    ctx.fillStyle = "#54d2ff";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PROJECTED SOCIAL FACT \u2022 EPIC THEATER", w / 2, 66);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 52px sans-serif";
    ctx.fillText(headline, w / 2, 158, w - 72);
    ctx.fillStyle = "#ffd185";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(subline, w / 2, 226, w - 72);
    this.projectionTex.needsUpdate = true;
  }
  renderEaselPlacard(text) {
    const ctx = this.easelPlacardCanvas.getContext("2d");
    const w = this.easelPlacardCanvas.width;
    const h = this.easelPlacardCanvas.height;
    ctx.fillStyle = "#f4efe2";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#1a1e26";
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = "#141821";
    ctx.font = "bold 42px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PLACARD", w / 2, 95);
    ctx.fillStyle = "#b83227";
    ctx.font = "bold 38px sans-serif";
    ctx.fillText(text, w / 2, 196, w - 64);
    this.easelPlacardTex.needsUpdate = true;
  }
};

// src/ui.ts
var StudioUI = class {
  cb;
  drawerOpen = false;
  seenConcepts = /* @__PURE__ */ new Set();
  // Cached DOM references
  titleOverlay;
  startBtn;
  hudRoot;
  scenarioBadge;
  targetPill;
  briefText;
  consolePanel;
  consoleToggleBtn;
  warmSlider;
  coolSlider;
  warmValEl;
  coolValEl;
  setRealismBtn;
  setMinimalBtn;
  rigToggleBtn;
  statsToggleBtn;
  actorTabsEl;
  facingPartnerBtn;
  facingAudienceBtn;
  runSceneBtn;
  tutorialCard;
  tutorialStepBadge;
  tutorialTitle;
  tutorialText;
  conceptToast;
  conceptTag;
  conceptTitle;
  conceptDef;
  conceptRealWorld;
  perfOverlay;
  perfProgressFill;
  perfStyleTag;
  speechBubble;
  speechSpeaker;
  speechText;
  reviewModal;
  reviewHeadline;
  reviewScoreBadge;
  reviewSummary;
  reviewBarsEl;
  reviewSkillEl;
  reviewFeedEl;
  reviewNextBtn;
  glossaryModal;
  glossaryListEl;
  completeModal;
  completeScoreEl;
  muteBtn;
  constructor(callbacks) {
    this.cb = callbacks;
    this.titleOverlay = this.el("title-overlay");
    this.startBtn = this.el("start-studio-btn");
    this.hudRoot = this.el("hud-root");
    this.scenarioBadge = this.el("scenario-badge");
    this.targetPill = this.el("target-pill");
    this.briefText = this.el("brief-text");
    this.consolePanel = this.el("director-console");
    this.consoleToggleBtn = this.el("console-toggle-btn");
    this.warmSlider = this.el("warm-slider");
    this.coolSlider = this.el("cool-slider");
    this.warmValEl = this.el("warm-val");
    this.coolValEl = this.el("cool-val");
    this.setRealismBtn = this.el("set-realism-btn");
    this.setMinimalBtn = this.el("set-minimal-btn");
    this.rigToggleBtn = this.el("rig-toggle-btn");
    this.statsToggleBtn = this.el("stats-toggle-btn");
    this.actorTabsEl = this.el("actor-tabs");
    this.facingPartnerBtn = this.el("facing-partner-btn");
    this.facingAudienceBtn = this.el("facing-audience-btn");
    this.runSceneBtn = this.el("run-scene-btn");
    this.tutorialCard = this.el("tutorial-card");
    this.tutorialStepBadge = this.el("tutorial-step-badge");
    this.tutorialTitle = this.el("tutorial-title");
    this.tutorialText = this.el("tutorial-text");
    this.conceptToast = this.el("concept-toast");
    this.conceptTag = this.el("concept-tag");
    this.conceptTitle = this.el("concept-title");
    this.conceptDef = this.el("concept-def");
    this.conceptRealWorld = this.el("concept-realworld");
    this.perfOverlay = this.el("performance-overlay");
    this.perfProgressFill = this.el("perf-progress-fill");
    this.perfStyleTag = this.el("perf-style-tag");
    this.speechBubble = this.el("speech-bubble");
    this.speechSpeaker = this.el("speech-speaker");
    this.speechText = this.el("speech-text");
    this.reviewModal = this.el("review-modal");
    this.reviewHeadline = this.el("review-headline");
    this.reviewScoreBadge = this.el("review-score-badge");
    this.reviewSummary = this.el("review-summary");
    this.reviewBarsEl = this.el("review-bars");
    this.reviewSkillEl = this.el("review-skill");
    this.reviewFeedEl = this.el("review-feed");
    this.reviewNextBtn = this.el("review-next-btn");
    this.glossaryModal = this.el("glossary-modal");
    this.glossaryListEl = this.el("glossary-list");
    this.completeModal = this.el("complete-modal");
    this.completeScoreEl = this.el("complete-score");
    this.muteBtn = this.el("mute-btn");
    this.populateGlossary();
    this.bindEvents();
  }
  el(id) {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing UI element #${id}`);
    return node;
  }
  setReady(ready) {
    this.startBtn.dataset.gate = ready ? "ready" : "loading";
    this.startBtn.disabled = !ready;
    this.startBtn.textContent = ready ? "Enter Studio" : "Preparing Stage\u2026";
  }
  bindEvents() {
    this.startBtn.addEventListener("click", () => this.cb.onStartStudio());
    this.warmSlider.addEventListener("input", () => {
      this.cb.onWarmLightChange(Number(this.warmSlider.value));
    });
    this.coolSlider.addEventListener("input", () => {
      this.cb.onCoolLightChange(Number(this.coolSlider.value));
    });
    document.querySelectorAll("[data-gel-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.dataset.gelPreset;
        this.cb.onGelPreset(preset);
      });
    });
    this.setRealismBtn.addEventListener("click", () => this.cb.onSetModeChange("realism"));
    this.setMinimalBtn.addEventListener("click", () => this.cb.onSetModeChange("minimalist"));
    this.rigToggleBtn.addEventListener("click", () => {
      const next = this.rigToggleBtn.getAttribute("aria-pressed") !== "true";
      this.cb.onVisibleRigToggle(next);
    });
    this.statsToggleBtn.addEventListener("click", () => {
      const next = this.statsToggleBtn.getAttribute("aria-pressed") !== "true";
      this.cb.onProjectedStatsToggle(next);
    });
    this.facingPartnerBtn.addEventListener("click", () => this.cb.onActorFacingChange("partner"));
    this.facingAudienceBtn.addEventListener("click", () => this.cb.onActorFacingChange("audience"));
    this.el("all-partner-btn").addEventListener("click", () => this.cb.onAllActorsFacing("partner"));
    this.el("all-audience-btn").addEventListener("click", () => this.cb.onAllActorsFacing("audience"));
    document.querySelectorAll("[data-spread]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.cb.onBlockingSpreadChange(btn.dataset.spread);
      });
    });
    this.runSceneBtn.addEventListener("click", () => this.cb.onRunScene());
    this.el("skip-perf-btn").addEventListener("click", () => this.cb.onSkipPerformance());
    this.reviewNextBtn.addEventListener("click", () => this.cb.onNextScenario());
    this.el("review-retry-btn").addEventListener("click", () => this.cb.onRetryScenario());
    this.muteBtn.addEventListener("click", () => this.cb.onToggleMute());
    this.el("glossary-btn").addEventListener("click", () => this.toggleGlossary(true));
    this.el("glossary-close-btn").addEventListener("click", () => this.toggleGlossary(false));
    document.querySelectorAll("[data-cam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.dataset.cam;
        document.querySelectorAll("[data-cam]").forEach(
          (b) => b.classList.toggle("active", b === btn)
        );
        this.cb.onCameraPreset(preset);
      });
    });
    this.el("tutorial-skip-btn").addEventListener("click", () => this.cb.onSkipTutorial());
    this.el("concept-close-btn").addEventListener("click", () => {
      this.conceptToast.classList.add("hidden");
    });
    this.consoleToggleBtn.addEventListener("click", () => {
      this.drawerOpen = !this.drawerOpen;
      this.consolePanel.classList.toggle("drawer-open", this.drawerOpen);
      this.consoleToggleBtn.textContent = this.drawerOpen ? "Hide Controls" : "Stage Controls";
    });
    this.el("replay-all-btn").addEventListener("click", () => this.cb.onReplayAll());
    this.el("enter-sandbox-btn").addEventListener("click", () => this.cb.onEnterSandbox());
  }
  showTitle(visible) {
    this.titleOverlay.classList.toggle("hidden", !visible);
    this.hudRoot.classList.toggle("hidden", visible);
  }
  syncState(config, scenario, totalScenarios, effectiveTarget, dualActPhase, sandboxMode) {
    const phaseLabel = dualActPhase ? ` \u2022 Act ${dualActPhase}` : "";
    this.scenarioBadge.textContent = sandboxMode ? "Free Sandbox Studio" : `Scene ${scenario.index + 1}/${totalScenarios}${phaseLabel}`;
    const isRealism = effectiveTarget === "stanislavski";
    this.targetPill.textContent = sandboxMode ? "Mode: Experiment Freely" : isRealism ? "Target: Stanislavski (Realism)" : "Target: Brecht (Epic Theater)";
    this.targetPill.classList.toggle("pill-warm", isRealism && !sandboxMode);
    this.targetPill.classList.toggle("pill-cool", !isRealism && !sandboxMode);
    this.briefText.textContent = dualActPhase === "B" ? "Act B Remix! Restage the same rumor scene using Brechtian Epic Theater (cool light, visible rig, projected stats, direct address) to expose viral algorithms." : scenario.brief;
    this.warmSlider.value = String(config.warmLight);
    this.coolSlider.value = String(config.coolLight);
    this.warmValEl.textContent = `${config.warmLight}%`;
    this.coolValEl.textContent = `${config.coolLight}%`;
    this.setRealismBtn.classList.toggle("active", config.setMode === "realism");
    this.setMinimalBtn.classList.toggle("active", config.setMode === "minimalist");
    this.rigToggleBtn.setAttribute("aria-pressed", String(config.visibleRig));
    this.rigToggleBtn.classList.toggle("active", config.visibleRig);
    this.rigToggleBtn.textContent = config.visibleRig ? "Light Rig: Exposed" : "Light Rig: Hidden";
    this.statsToggleBtn.setAttribute("aria-pressed", String(config.projectedStats));
    this.statsToggleBtn.classList.toggle("active", config.projectedStats);
    this.statsToggleBtn.textContent = config.projectedStats ? "Projected Stats: ON" : "Projected Stats: OFF";
    this.actorTabsEl.innerHTML = "";
    for (const actor of config.actors) {
      if (!actor.active) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `actor-tab ${actor.id === config.selectedActorId ? "active" : ""}`;
      btn.textContent = actor.name;
      btn.addEventListener("click", () => this.cb.onSelectActor(actor.id));
      this.actorTabsEl.appendChild(btn);
    }
    const selected = config.actors.find((a) => a.id === config.selectedActorId);
    if (selected) {
      this.facingPartnerBtn.classList.toggle("active", selected.facing === "partner");
      this.facingAudienceBtn.classList.toggle("active", selected.facing === "audience");
    }
    document.querySelectorAll("[data-spread]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.spread === config.blockingSpread);
    });
  }
  updateTutorial(stepIndex, active) {
    document.querySelectorAll(".tutorial-highlight").forEach(
      (n) => n.classList.remove("tutorial-highlight")
    );
    if (!active || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialCard.classList.add("hidden");
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutorialCard.classList.remove("hidden");
    this.tutorialStepBadge.textContent = `GUIDE ${stepIndex + 1}/${TUTORIAL_STEPS.length}`;
    this.tutorialTitle.textContent = step.title;
    this.tutorialText.textContent = step.instruction;
    const target = document.getElementById(step.highlightTarget);
    if (target) target.classList.add("tutorial-highlight");
  }
  triggerConceptPopup(conceptId, force = false) {
    if (!force && this.seenConcepts.has(conceptId)) return;
    const term = GLOSSARY[conceptId];
    if (!term) return;
    this.seenConcepts.add(conceptId);
    this.conceptTag.textContent = term.shortTag;
    this.conceptTitle.textContent = term.term;
    this.conceptDef.textContent = term.plainDefinition;
    this.conceptRealWorld.textContent = `Real-World Link: ${term.realWorldLink}`;
    this.conceptToast.classList.remove("hidden");
  }
  setPerformanceMode(active, styleLabel = "") {
    this.perfOverlay.classList.toggle("hidden", !active);
    this.consolePanel.classList.toggle("hidden", active);
    this.consoleToggleBtn.classList.toggle("hidden", active);
    this.briefText.classList.toggle("hidden", active);
    if (active) {
      this.conceptToast.classList.add("hidden");
      this.perfStyleTag.textContent = styleLabel;
    } else {
      this.speechBubble.classList.add("hidden");
    }
  }
  updatePerformanceOverlay(progress01, speakerName, lineText, screenPos) {
    this.perfProgressFill.style.width = `${Math.round(progress01 * 100)}%`;
    if (speakerName && lineText && screenPos && screenPos.visible) {
      this.speechBubble.classList.remove("hidden");
      this.speechSpeaker.textContent = speakerName;
      this.speechText.textContent = lineText;
      const clampedX = Math.max(150, Math.min(window.innerWidth - 150, screenPos.x));
      const clampedY = Math.max(96, Math.min(window.innerHeight - 130, screenPos.y));
      this.speechBubble.style.left = `${clampedX}px`;
      this.speechBubble.style.top = `${clampedY}px`;
    } else {
      this.speechBubble.classList.add("hidden");
    }
  }
  showReviewModal(result, scenario, nextLabel) {
    this.reviewModal.classList.remove("hidden");
    this.reviewHeadline.textContent = result.headline;
    this.reviewScoreBadge.textContent = `${result.totalScore}% Match`;
    this.reviewScoreBadge.className = `score-badge ${result.matchedTarget ? "score-pass" : "score-mixed"}`;
    this.reviewSummary.textContent = result.summary;
    const bars = [
      { label: "Lighting Mood", val: result.lightingScore },
      { label: "Set & Placards", val: result.setScore },
      { label: "Actor Blocking", val: result.blockingScore }
    ];
    this.reviewBarsEl.innerHTML = bars.map(
      (b) => `
        <div class="metric-row">
          <div class="metric-head"><span>${b.label}</span><span>${b.val}%</span></div>
          <div class="metric-track"><div class="metric-fill" style="width:${b.val}%"></div></div>
        </div>`
    ).join("");
    this.reviewSkillEl.innerHTML = `
      <strong>Real-World Skill \u2022 ${scenario.realWorldSkill}:</strong>
      <span>${scenario.realWorldNote}</span>
      <div class="tip-line">\u{1F4A1} Director Tip: ${result.tips[0]}</div>
    `;
    this.reviewFeedEl.innerHTML = result.reviews.map(
      (post) => `
        <article class="feed-card sentiment-${post.sentiment}">
          <div class="feed-head">
            <div class="feed-avatar" style="background:${post.avatarColor}">${post.avatarInitials}</div>
            <div class="feed-meta">
              <div class="feed-name">${post.displayName} <span class="feed-handle">${post.handle}</span></div>
              <div class="feed-role">${post.roleTag}</div>
            </div>
            <span class="feed-tag">${post.tag}</span>
          </div>
          <p class="feed-body">${post.text}</p>
          <div class="feed-foot">\u2665 ${post.likes} likes \u2022 Live Audience Feed</div>
        </article>`
    ).join("");
    this.reviewNextBtn.textContent = nextLabel;
  }
  hideReviewModal() {
    this.reviewModal.classList.add("hidden");
  }
  showCompleteModal(averageScore) {
    this.completeScoreEl.textContent = `${averageScore}%`;
    this.completeModal.classList.remove("hidden");
  }
  hideCompleteModal() {
    this.completeModal.classList.add("hidden");
  }
  setMuted(muted) {
    this.muteBtn.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
  }
  toggleGlossary(open) {
    this.glossaryModal.classList.toggle("hidden", !open);
  }
  populateGlossary() {
    this.glossaryListEl.innerHTML = Object.values(GLOSSARY).map(
      (item) => `
        <div class="glossary-item">
          <div class="glossary-head">
            <h4>${item.term}</h4>
            <span class="glossary-tag">${item.shortTag}</span>
          </div>
          <p>${item.plainDefinition}</p>
          <p class="glossary-real"><strong>In Real Life:</strong> ${item.realWorldLink}</p>
        </div>`
    ).join("");
  }
};

// src/main.ts
var FourthWallStudio = class {
  stage;
  ui;
  audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: "fourth_wall_studio_muted"
  });
  screen = "title";
  paused = false;
  scenarioIndex = 0;
  dualActPhase = null;
  sandboxMode = false;
  totalScoreAccum = 0;
  completedScenarios = 0;
  lastScore = 0;
  tutorialActive = true;
  tutorialStep = 0;
  // Performance playback state
  perfElapsed = 0;
  perfDuration = 5.6;
  perfLines = [];
  perfActiveLineIdx = -1;
  config = this.createDefaultConfig();
  timer = new THREE3.Timer();
  rafId = 0;
  constructor() {
    const canvas = document.getElementById("stage-canvas");
    this.stage = new StageScene(canvas, {
      onActorSelect: (id) => this.handleActorSelect(id),
      onStageFloorTap: (x, z) => this.handleStageFloorTap(x, z)
    });
    this.ui = new StudioUI({
      onStartStudio: () => this.startStudio(),
      onWarmLightChange: (v) => this.setWarmLight(v),
      onCoolLightChange: (v) => this.setCoolLight(v),
      onGelPreset: (p) => this.applyGelPreset(p),
      onSetModeChange: (m) => this.setSetMode(m),
      onVisibleRigToggle: (v) => this.setVisibleRig(v),
      onProjectedStatsToggle: (v) => this.setProjectedStats(v),
      onSelectActor: (id) => this.handleActorSelect(id),
      onActorFacingChange: (f) => this.setSelectedActorFacing(f),
      onAllActorsFacing: (f) => this.setAllActorsFacing(f),
      onBlockingSpreadChange: (s) => this.setBlockingSpread(s),
      onRunScene: () => this.runScene(),
      onSkipPerformance: () => this.finishPerformance(),
      onNextScenario: () => this.nextScenario(),
      onRetryScenario: () => this.retryScenario(),
      onToggleMute: () => this.toggleMute(),
      onCameraPreset: (p) => this.setCameraPreset(p),
      onSkipTutorial: () => this.skipTutorial(),
      onReplayAll: () => this.replayAll(),
      onEnterSandbox: () => this.enterSandbox()
    });
    this.ui.setReady(false);
    this.ui.setMuted(this.audio.isMuted());
    window.addEventListener("resize", () => this.stage.resize());
    this.registerWindowHandle();
    this.boot();
  }
  async boot() {
    await this.audio.load({
      bgm: "assets/audio/bgm_studio.mp3",
      click: "assets/audio/sfx_click.wav",
      gel: "assets/audio/sfx_gel.wav",
      placard: "assets/audio/sfx_placard.wav",
      blocking: "assets/audio/sfx_blocking.wav",
      curtain: "assets/audio/sfx_curtain.wav",
      applause: "assets/audio/sfx_applause.wav",
      chime: "assets/audio/sfx_chime.wav",
      complete: "assets/audio/sfx_complete.wav"
    });
    await this.stage.loadAssets();
    this.loadScenario(0, true);
    this.stage.setTitleOrbit(true);
    this.ui.setReady(true);
    this.timer.reset();
    const loop = (time) => {
      this.rafId = requestAnimationFrame(loop);
      this.timer.update(time);
      const dt = Math.min(this.timer.getDelta(), 0.05);
      if (!this.paused) {
        this.step(dt);
      }
      this.stage.render();
    };
    this.rafId = requestAnimationFrame(loop);
  }
  createDefaultConfig() {
    return {
      warmLight: 70,
      coolLight: 35,
      warmGel: "#ffad5c",
      coolGel: "#8cc9ff",
      setMode: "realism",
      visibleRig: false,
      projectedStats: false,
      blockingSpread: "balanced",
      selectedActorId: "maya",
      actors: [
        { id: "maya", name: "Maya", role: "Drama Club", active: true, x: -1.1, z: 0.35, facing: "partner" },
        { id: "leo", name: "Leo", role: "Treasurer", active: true, x: 1.1, z: 0.35, facing: "partner" },
        { id: "jordan", name: "Jordan", role: "Planner", active: false, x: 0, z: -0.9, facing: "partner" }
      ]
    };
  }
  currentScenario() {
    return SCENARIOS[this.scenarioIndex] ?? SCENARIOS[0];
  }
  effectiveTarget() {
    const sc = this.currentScenario();
    if (sc.isDualAct && this.dualActPhase === "B") return "brecht";
    return sc.targetPhilosophy;
  }
  loadScenario(index, immediate = false) {
    this.scenarioIndex = Math.max(0, Math.min(SCENARIOS.length - 1, index));
    const sc = this.currentScenario();
    this.dualActPhase = sc.isDualAct ? "A" : null;
    this.config = {
      ...this.createDefaultConfig(),
      ...sc.initialConfig,
      actors: this.createDefaultConfig().actors.map((a) => ({
        ...a,
        active: sc.activeActors.includes(a.id),
        role: sc.actorRoles[a.id],
        facing: sc.targetPhilosophy === "stanislavski" ? "audience" : "partner"
      }))
    };
    this.applySpreadPositions(this.config.blockingSpread);
    this.config.selectedActorId = sc.activeActors[0];
    this.stage.applyConfig(this.config, sc, immediate);
    this.syncUI();
  }
  applySpreadPositions(spread) {
    const active = this.config.actors.filter((a) => a.active);
    if (active.length === 2) {
      const dx = spread === "intimate" ? 0.85 : spread === "balanced" ? 1.35 : 2.1;
      const z = spread === "spread" ? 1.1 : 0.45;
      active[0].x = -dx;
      active[0].z = z;
      active[1].x = dx;
      active[1].z = z;
    } else if (active.length === 3) {
      const dx = spread === "intimate" ? 1 : spread === "balanced" ? 1.55 : 2.25;
      const zFront = spread === "spread" ? 1.25 : 0.65;
      const zBack = spread === "spread" ? 0.45 : -0.75;
      active[0].x = -dx;
      active[0].z = zFront;
      active[1].x = dx;
      active[1].z = zFront;
      active[2].x = 0;
      active[2].z = zBack;
    }
  }
  syncUI() {
    const sc = this.currentScenario();
    this.ui.syncState(
      this.config,
      sc,
      SCENARIOS.length,
      this.effectiveTarget(),
      this.dualActPhase,
      this.sandboxMode
    );
    this.ui.updateTutorial(this.tutorialStep, this.tutorialActive && this.screen === "playing");
    this.refreshWindowState();
  }
  startStudio() {
    this.audio.unlock();
    this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
    this.audio.playSfx("curtain");
    this.screen = "playing";
    this.stage.setTitleOrbit(false);
    this.ui.showTitle(false);
    this.syncUI();
    if (this.tutorialActive) {
      this.ui.triggerConceptPopup("lighting_gels");
    }
  }
  advanceTutorialIf(stepId) {
    if (!this.tutorialActive) return;
    const expectedSteps = ["lighting_test", "set_toggle", "actor_blocking", "run_scene"];
    if (expectedSteps[this.tutorialStep] === stepId) {
      this.tutorialStep++;
      this.audio.playSfx("chime");
      if (this.tutorialStep === 1) this.ui.triggerConceptPopup("alienation");
      if (this.tutorialStep === 2) this.ui.triggerConceptPopup("blocking");
      if (this.tutorialStep === 3) this.ui.triggerConceptPopup("fourth_wall");
      if (this.tutorialStep >= expectedSteps.length) {
        this.tutorialActive = false;
      }
      this.ui.updateTutorial(this.tutorialStep, this.tutorialActive && this.screen === "playing");
    }
  }
  setWarmLight(val) {
    this.config.warmLight = Math.max(0, Math.min(100, val));
    this.audio.playSfx("click", { minGapMs: 80, volume: 0.35 });
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf("lighting_test");
    this.syncUI();
  }
  setCoolLight(val) {
    this.config.coolLight = Math.max(0, Math.min(100, val));
    this.audio.playSfx("click", { minGapMs: 80, volume: 0.35 });
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf("lighting_test");
    this.syncUI();
  }
  applyGelPreset(preset) {
    this.audio.playSfx("gel");
    if (preset === "warm") {
      this.config.warmLight = 88;
      this.config.coolLight = 18;
      this.config.warmGel = "#ffa447";
    } else if (preset === "natural") {
      this.config.warmLight = 72;
      this.config.coolLight = 34;
      this.config.warmGel = "#ffbc6e";
    } else if (preset === "stark") {
      this.config.warmLight = 28;
      this.config.coolLight = 88;
      this.config.coolGel = "#e6f3ff";
    } else {
      this.config.warmLight = 16;
      this.config.coolLight = 94;
      this.config.coolGel = "#6fd0ff";
    }
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf("lighting_test");
    this.syncUI();
  }
  setSetMode(mode) {
    this.config.setMode = mode;
    this.audio.playSfx("placard");
    this.stage.applyConfig(this.config, this.currentScenario());
    this.ui.triggerConceptPopup(mode === "minimalist" ? "alienation" : "fourth_wall");
    this.advanceTutorialIf("set_toggle");
    this.syncUI();
  }
  setVisibleRig(val) {
    this.config.visibleRig = val;
    this.audio.playSfx("placard");
    this.stage.applyConfig(this.config, this.currentScenario());
    if (val) this.ui.triggerConceptPopup("alienation");
    this.advanceTutorialIf("set_toggle");
    this.syncUI();
  }
  setProjectedStats(val) {
    this.config.projectedStats = val;
    this.audio.playSfx("placard");
    this.stage.applyConfig(this.config, this.currentScenario());
    if (val) this.ui.triggerConceptPopup("placards");
    this.advanceTutorialIf("set_toggle");
    this.syncUI();
  }
  handleActorSelect(id) {
    if (this.screen !== "playing") return;
    this.config.selectedActorId = id;
    this.audio.playSfx("click");
    this.stage.applyConfig(this.config, this.currentScenario());
    this.syncUI();
  }
  handleStageFloorTap(x, z) {
    if (this.screen !== "playing") return;
    const actor = this.config.actors.find((a) => a.id === this.config.selectedActorId);
    if (!actor || !actor.active) return;
    actor.x = Number(x.toFixed(2));
    actor.z = Number(z.toFixed(2));
    this.audio.playSfx("blocking");
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf("actor_blocking");
    this.syncUI();
  }
  setSelectedActorFacing(facing) {
    const actor = this.config.actors.find((a) => a.id === this.config.selectedActorId);
    if (!actor) return;
    actor.facing = facing;
    this.audio.playSfx("blocking");
    this.stage.applyConfig(this.config, this.currentScenario());
    this.ui.triggerConceptPopup("blocking");
    this.advanceTutorialIf("actor_blocking");
    this.syncUI();
  }
  setAllActorsFacing(facing) {
    for (const a of this.config.actors) {
      if (a.active) a.facing = facing;
    }
    this.audio.playSfx("blocking");
    this.stage.applyConfig(this.config, this.currentScenario());
    this.ui.triggerConceptPopup("blocking");
    this.advanceTutorialIf("actor_blocking");
    this.syncUI();
  }
  setBlockingSpread(spread) {
    this.config.blockingSpread = spread;
    this.applySpreadPositions(spread);
    this.audio.playSfx("blocking");
    this.stage.applyConfig(this.config, this.currentScenario());
    this.advanceTutorialIf("actor_blocking");
    this.syncUI();
  }
  runScene() {
    if (this.screen !== "playing") return;
    this.advanceTutorialIf("run_scene");
    this.audio.playSfx("curtain");
    const sc = this.currentScenario();
    const evalPreview = evaluateStaging(this.config, this.effectiveTarget(), sc);
    this.perfLines = evalPreview.dominantStyle === "brecht" ? sc.brechtScript : sc.realismScript;
    this.perfElapsed = 0;
    this.perfDuration = Math.max(4.5, this.perfLines.length * 1.9);
    this.perfActiveLineIdx = -1;
    this.screen = "performing";
    this.stage.setCameraPreset("audience");
    const styleLabel = evalPreview.dominantStyle === "brecht" ? "LIVE PERFORMANCE \u2022 EPIC THEATER STYLE" : "LIVE PERFORMANCE \u2022 STANISLAVSKI REALISM";
    this.ui.setPerformanceMode(true, styleLabel);
    this.ui.updateTutorial(this.tutorialStep, false);
    this.refreshWindowState();
  }
  finishPerformance() {
    if (this.screen !== "performing") return;
    this.stage.setSpeakingActor(null);
    this.ui.setPerformanceMode(false);
    this.stage.setCameraPreset("director");
    const sc = this.currentScenario();
    const target = this.effectiveTarget();
    const result = evaluateStaging(this.config, target, sc);
    this.lastScore = result.totalScore;
    if (!this.sandboxMode) {
      this.totalScoreAccum += result.totalScore;
      this.completedScenarios++;
    }
    this.screen = "review";
    this.audio.playSfx(result.matchedTarget ? "applause" : "chime");
    let nextLabel = "Next Scenario \u2192";
    if (this.sandboxMode) {
      nextLabel = "Back to Sandbox";
    } else if (sc.isDualAct && this.dualActPhase === "A") {
      nextLabel = "Direct Act B (Brecht) \u2192";
    } else if (this.scenarioIndex >= SCENARIOS.length - 1) {
      nextLabel = "View Opening Night Review \u2192";
    }
    this.ui.showReviewModal(result, sc, nextLabel);
    this.refreshWindowState();
  }
  nextScenario() {
    this.ui.hideReviewModal();
    this.audio.playSfx("click");
    if (this.sandboxMode) {
      this.screen = "playing";
      this.syncUI();
      return;
    }
    const sc = this.currentScenario();
    if (sc.isDualAct && this.dualActPhase === "A") {
      this.dualActPhase = "B";
      this.screen = "playing";
      this.syncUI();
      return;
    }
    if (this.scenarioIndex < SCENARIOS.length - 1) {
      this.screen = "playing";
      this.loadScenario(this.scenarioIndex + 1);
      return;
    }
    this.screen = "gameover";
    this.audio.playSfx("complete");
    const avg = Math.round(this.totalScoreAccum / Math.max(1, this.completedScenarios));
    this.ui.showCompleteModal(avg);
    this.refreshWindowState();
  }
  retryScenario() {
    this.ui.hideReviewModal();
    this.audio.playSfx("click");
    this.screen = "playing";
    this.syncUI();
  }
  replayAll() {
    this.ui.hideCompleteModal();
    this.audio.playSfx("curtain");
    this.sandboxMode = false;
    this.totalScoreAccum = 0;
    this.completedScenarios = 0;
    this.tutorialActive = false;
    this.screen = "playing";
    this.loadScenario(0);
  }
  enterSandbox() {
    this.ui.hideCompleteModal();
    this.audio.playSfx("click");
    this.sandboxMode = true;
    this.tutorialActive = false;
    this.screen = "playing";
    this.syncUI();
  }
  toggleMute() {
    this.audio.toggleMute();
    this.ui.setMuted(this.audio.isMuted());
  }
  setCameraPreset(preset) {
    this.audio.playSfx("click");
    this.stage.setCameraPreset(preset);
  }
  skipTutorial() {
    this.tutorialActive = false;
    this.audio.playSfx("click");
    this.ui.updateTutorial(this.tutorialStep, false);
    this.refreshWindowState();
  }
  applyPreset(style) {
    if (style === "stanislavski") {
      this.config.warmLight = 88;
      this.config.coolLight = 18;
      this.config.setMode = "realism";
      this.config.visibleRig = false;
      this.config.projectedStats = false;
      this.config.blockingSpread = "intimate";
      for (const a of this.config.actors) a.facing = "partner";
    } else {
      this.config.warmLight = 20;
      this.config.coolLight = 92;
      this.config.setMode = "minimalist";
      this.config.visibleRig = true;
      this.config.projectedStats = true;
      this.config.blockingSpread = "spread";
      for (const a of this.config.actors) a.facing = "audience";
    }
    this.applySpreadPositions(this.config.blockingSpread);
    this.stage.applyConfig(this.config, this.currentScenario());
    this.syncUI();
  }
  step(dt) {
    this.stage.update(dt);
    if (this.screen === "performing") {
      this.perfElapsed += dt;
      const progress = Math.min(1, this.perfElapsed / this.perfDuration);
      const lineIdx = Math.min(
        this.perfLines.length - 1,
        Math.floor(progress * this.perfLines.length)
      );
      const line = this.perfLines[lineIdx];
      if (line && lineIdx !== this.perfActiveLineIdx) {
        this.perfActiveLineIdx = lineIdx;
        this.stage.setSpeakingActor(line.actorId, line.gesture);
        this.audio.playSfx("click", { volume: 0.25 });
      }
      if (line) {
        const actor = this.config.actors.find((a) => a.id === line.actorId);
        const pos = this.stage.getActorScreenPosition(line.actorId);
        this.ui.updatePerformanceOverlay(
          progress,
          actor ? `${actor.name} (${actor.role.split("\u2022")[1]?.trim() || actor.role})` : line.actorId,
          line.text,
          pos
        );
      }
      if (this.perfElapsed >= this.perfDuration) {
        this.finishPerformance();
      }
    }
  }
  buildStateSnapshot() {
    const active = this.config.actors.filter((a) => a.active);
    return {
      screen: this.screen,
      score: this.totalScoreAccum,
      lives: 3,
      scenarioIndex: this.scenarioIndex,
      scenarioCount: SCENARIOS.length,
      targetPhilosophy: this.effectiveTarget(),
      tutorialStep: this.tutorialStep,
      tutorialActive: this.tutorialActive,
      dualActPhase: this.dualActPhase,
      lastScore: this.lastScore,
      completedScenarios: this.completedScenarios,
      player: {
        warmLight: this.config.warmLight,
        coolLight: this.config.coolLight,
        setMode: this.config.setMode,
        visibleRig: this.config.visibleRig,
        projectedStats: this.config.projectedStats,
        directAddressCount: active.filter((a) => a.facing === "audience").length
      }
    };
  }
  refreshWindowState() {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }
  registerWindowHandle() {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.refreshWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startStudio: () => this.startStudio(),
      runScene: () => this.runScene(),
      applyPreset: (style) => this.applyPreset(style),
      nextScenario: () => this.nextScenario()
    };
  }
};
new FourthWallStudio();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9zdGFnZVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvQlZILmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvQ29uc3RhbnRzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL3V0aWxzL0FycmF5Qm94VXRpbGl0aWVzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvYnVpbGQvY29tcHV0ZUJvdW5kc1V0aWxzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvYnVpbGQvc3BsaXRVdGlscy5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2J1aWxkL3NvcnRVdGlscy5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2J1aWxkL2J1aWxkVHJlZS5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3Qvc2hhcGVjYXN0LmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL3V0aWxzL1ByaW1pdGl2ZVBvb2wuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS91dGlscy9CdWZmZXJTdGFjay5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvYnZoY2FzdC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL0JWSFRyYXZlcnNhbEhlbHBlci5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL0dlb21ldHJ5QlZILmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL3V0aWxzL0J1ZmZlclV0aWxzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvYnVpbGQvZ2VvbWV0cnlVdGlscy5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL01lc2hCVkguanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvbWF0aC9PcmllbnRlZEJveC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9tYXRoL1NlcGFyYXRpbmdBeGlzQm91bmRzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL21hdGgvRXh0ZW5kZWRUcmlhbmdsZS5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9tYXRoL01hdGhVdGlsaXRpZXMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvdXRpbHMvRXh0ZW5kZWRUcmlhbmdsZVBvb2wuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9jYXN0L2Nsb3Nlc3RQb2ludFRvUG9pbnQuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvdXRpbHMvVGhyZWVSYXlJbnRlcnNlY3RVdGlsaXRpZXMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvdXRpbHMvVHJpYW5nbGVVdGlsaXRpZXMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS91dGlscy9pdGVyYXRpb25VdGlscy5nZW5lcmF0ZWQuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9jYXN0L3JlZml0LmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL3V0aWxzL2ludGVyc2VjdFV0aWxzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvdXRpbHMvaXRlcmF0aW9uVXRpbHNfaW5kaXJlY3QuZ2VuZXJhdGVkLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvY2FzdC9yYXljYXN0LmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvcmF5Y2FzdEZpcnN0LmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvaW50ZXJzZWN0c0dlb21ldHJ5LmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvY2xvc2VzdFBvaW50VG9HZW9tZXRyeS5nZW5lcmF0ZWQuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9jYXN0L3JlZml0X2luZGlyZWN0LmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvcmF5Y2FzdF9pbmRpcmVjdC5nZW5lcmF0ZWQuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9jYXN0L3JheWNhc3RGaXJzdF9pbmRpcmVjdC5nZW5lcmF0ZWQuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9jYXN0L2ludGVyc2VjdHNHZW9tZXRyeV9pbmRpcmVjdC5nZW5lcmF0ZWQuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9jYXN0L2Nsb3Nlc3RQb2ludFRvR2VvbWV0cnlfaW5kaXJlY3QuZ2VuZXJhdGVkLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL3V0aWxzL0dlb21ldHJ5UmF5SW50ZXJzZWN0VXRpbGl0aWVzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL3V0aWxzL0V4dGVuc2lvblV0aWxpdGllcy5qcyIsICIuLi9zcmMvc2hhZGVyV2FybXVwLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IGV2YWx1YXRlU3RhZ2luZywgU0NFTkFSSU9TIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IFN0YWdlU2NlbmUgfSBmcm9tICcuL3N0YWdlU2NlbmUnO1xuaW1wb3J0IHsgU3R1ZGlvVUkgfSBmcm9tICcuL3VpJztcbmltcG9ydCB0eXBlIHtcbiAgQWN0b3JTdGF0ZSxcbiAgQmxvY2tpbmdTcHJlYWQsXG4gIENhbWVyYVByZXNldCxcbiAgRGlhbG9ndWVMaW5lLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGhpbG9zb3BoeSxcbiAgU2NyZWVuU3RhdGUsXG4gIFN0YWdlQ29uZmlnLFxufSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgRm91cnRoV2FsbFN0dWRpbyB7XG4gIHByaXZhdGUgc3RhZ2U6IFN0YWdlU2NlbmU7XG4gIHByaXZhdGUgdWk6IFN0dWRpb1VJO1xuICBwcml2YXRlIGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdmb3VydGhfd2FsbF9zdHVkaW9fbXV0ZWQnLFxuICB9KTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjZW5hcmlvSW5kZXggPSAwO1xuICBwcml2YXRlIGR1YWxBY3RQaGFzZTogJ0EnIHwgJ0InIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2FuZGJveE1vZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0b3RhbFNjb3JlQWNjdW0gPSAwO1xuICBwcml2YXRlIGNvbXBsZXRlZFNjZW5hcmlvcyA9IDA7XG4gIHByaXZhdGUgbGFzdFNjb3JlID0gMDtcblxuICBwcml2YXRlIHR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwO1xuXG4gIC8vIFBlcmZvcm1hbmNlIHBsYXliYWNrIHN0YXRlXG4gIHByaXZhdGUgcGVyZkVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHBlcmZEdXJhdGlvbiA9IDUuNjtcbiAgcHJpdmF0ZSBwZXJmTGluZXM6IERpYWxvZ3VlTGluZVtdID0gW107XG4gIHByaXZhdGUgcGVyZkFjdGl2ZUxpbmVJZHggPSAtMTtcblxuICBwcml2YXRlIGNvbmZpZzogU3RhZ2VDb25maWcgPSB0aGlzLmNyZWF0ZURlZmF1bHRDb25maWcoKTtcbiAgcHJpdmF0ZSB0aW1lciA9IG5ldyBUSFJFRS5UaW1lcigpO1xuICBwcml2YXRlIHJhZklkID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5zdGFnZSA9IG5ldyBTdGFnZVNjZW5lKGNhbnZhcywge1xuICAgICAgb25BY3RvclNlbGVjdDogKGlkKSA9PiB0aGlzLmhhbmRsZUFjdG9yU2VsZWN0KGlkKSxcbiAgICAgIG9uU3RhZ2VGbG9vclRhcDogKHgsIHopID0+IHRoaXMuaGFuZGxlU3RhZ2VGbG9vclRhcCh4LCB6KSxcbiAgICB9KTtcblxuICAgIHRoaXMudWkgPSBuZXcgU3R1ZGlvVUkoe1xuICAgICAgb25TdGFydFN0dWRpbzogKCkgPT4gdGhpcy5zdGFydFN0dWRpbygpLFxuICAgICAgb25XYXJtTGlnaHRDaGFuZ2U6ICh2KSA9PiB0aGlzLnNldFdhcm1MaWdodCh2KSxcbiAgICAgIG9uQ29vbExpZ2h0Q2hhbmdlOiAodikgPT4gdGhpcy5zZXRDb29sTGlnaHQodiksXG4gICAgICBvbkdlbFByZXNldDogKHApID0+IHRoaXMuYXBwbHlHZWxQcmVzZXQocCksXG4gICAgICBvblNldE1vZGVDaGFuZ2U6IChtKSA9PiB0aGlzLnNldFNldE1vZGUobSksXG4gICAgICBvblZpc2libGVSaWdUb2dnbGU6ICh2KSA9PiB0aGlzLnNldFZpc2libGVSaWcodiksXG4gICAgICBvblByb2plY3RlZFN0YXRzVG9nZ2xlOiAodikgPT4gdGhpcy5zZXRQcm9qZWN0ZWRTdGF0cyh2KSxcbiAgICAgIG9uU2VsZWN0QWN0b3I6IChpZCkgPT4gdGhpcy5oYW5kbGVBY3RvclNlbGVjdChpZCksXG4gICAgICBvbkFjdG9yRmFjaW5nQ2hhbmdlOiAoZikgPT4gdGhpcy5zZXRTZWxlY3RlZEFjdG9yRmFjaW5nKGYpLFxuICAgICAgb25BbGxBY3RvcnNGYWNpbmc6IChmKSA9PiB0aGlzLnNldEFsbEFjdG9yc0ZhY2luZyhmKSxcbiAgICAgIG9uQmxvY2tpbmdTcHJlYWRDaGFuZ2U6IChzKSA9PiB0aGlzLnNldEJsb2NraW5nU3ByZWFkKHMpLFxuICAgICAgb25SdW5TY2VuZTogKCkgPT4gdGhpcy5ydW5TY2VuZSgpLFxuICAgICAgb25Ta2lwUGVyZm9ybWFuY2U6ICgpID0+IHRoaXMuZmluaXNoUGVyZm9ybWFuY2UoKSxcbiAgICAgIG9uTmV4dFNjZW5hcmlvOiAoKSA9PiB0aGlzLm5leHRTY2VuYXJpbygpLFxuICAgICAgb25SZXRyeVNjZW5hcmlvOiAoKSA9PiB0aGlzLnJldHJ5U2NlbmFyaW8oKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy50b2dnbGVNdXRlKCksXG4gICAgICBvbkNhbWVyYVByZXNldDogKHApID0+IHRoaXMuc2V0Q2FtZXJhUHJlc2V0KHApLFxuICAgICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHRoaXMuc2tpcFR1dG9yaWFsKCksXG4gICAgICBvblJlcGxheUFsbDogKCkgPT4gdGhpcy5yZXBsYXlBbGwoKSxcbiAgICAgIG9uRW50ZXJTYW5kYm94OiAoKSA9PiB0aGlzLmVudGVyU2FuZGJveCgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy51aS5zZXRSZWFkeShmYWxzZSk7XG4gICAgdGhpcy51aS5zZXRNdXRlZCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5zdGFnZS5yZXNpemUoKSk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuYm9vdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3N0dWRpby5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBnZWw6ICdhc3NldHMvYXVkaW8vc2Z4X2dlbC53YXYnLFxuICAgICAgcGxhY2FyZDogJ2Fzc2V0cy9hdWRpby9zZnhfcGxhY2FyZC53YXYnLFxuICAgICAgYmxvY2tpbmc6ICdhc3NldHMvYXVkaW8vc2Z4X2Jsb2NraW5nLndhdicsXG4gICAgICBjdXJ0YWluOiAnYXNzZXRzL2F1ZGlvL3NmeF9jdXJ0YWluLndhdicsXG4gICAgICBhcHBsYXVzZTogJ2Fzc2V0cy9hdWRpby9zZnhfYXBwbGF1c2Uud2F2JyxcbiAgICAgIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGltZS53YXYnLFxuICAgICAgY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2Z4X2NvbXBsZXRlLndhdicsXG4gICAgfSk7XG5cbiAgICBhd2FpdCB0aGlzLnN0YWdlLmxvYWRBc3NldHMoKTtcbiAgICB0aGlzLmxvYWRTY2VuYXJpbygwLCB0cnVlKTtcbiAgICB0aGlzLnN0YWdlLnNldFRpdGxlT3JiaXQodHJ1ZSk7XG4gICAgdGhpcy51aS5zZXRSZWFkeSh0cnVlKTtcblxuICAgIHRoaXMudGltZXIucmVzZXQoKTtcbiAgICBjb25zdCBsb29wID0gKHRpbWU6IG51bWJlcikgPT4ge1xuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiAgICAgIHRoaXMudGltZXIudXBkYXRlKHRpbWUpO1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbih0aGlzLnRpbWVyLmdldERlbHRhKCksIDAuMDUpO1xuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zdGFnZS5yZW5kZXIoKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZURlZmF1bHRDb25maWcoKTogU3RhZ2VDb25maWcge1xuICAgIHJldHVybiB7XG4gICAgICB3YXJtTGlnaHQ6IDcwLFxuICAgICAgY29vbExpZ2h0OiAzNSxcbiAgICAgIHdhcm1HZWw6ICcjZmZhZDVjJyxcbiAgICAgIGNvb2xHZWw6ICcjOGNjOWZmJyxcbiAgICAgIHNldE1vZGU6ICdyZWFsaXNtJyxcbiAgICAgIHZpc2libGVSaWc6IGZhbHNlLFxuICAgICAgcHJvamVjdGVkU3RhdHM6IGZhbHNlLFxuICAgICAgYmxvY2tpbmdTcHJlYWQ6ICdiYWxhbmNlZCcsXG4gICAgICBzZWxlY3RlZEFjdG9ySWQ6ICdtYXlhJyxcbiAgICAgIGFjdG9yczogW1xuICAgICAgICB7IGlkOiAnbWF5YScsIG5hbWU6ICdNYXlhJywgcm9sZTogJ0RyYW1hIENsdWInLCBhY3RpdmU6IHRydWUsIHg6IC0xLjEsIHo6IDAuMzUsIGZhY2luZzogJ3BhcnRuZXInIH0sXG4gICAgICAgIHsgaWQ6ICdsZW8nLCBuYW1lOiAnTGVvJywgcm9sZTogJ1RyZWFzdXJlcicsIGFjdGl2ZTogdHJ1ZSwgeDogMS4xLCB6OiAwLjM1LCBmYWNpbmc6ICdwYXJ0bmVyJyB9LFxuICAgICAgICB7IGlkOiAnam9yZGFuJywgbmFtZTogJ0pvcmRhbicsIHJvbGU6ICdQbGFubmVyJywgYWN0aXZlOiBmYWxzZSwgeDogMC4wLCB6OiAtMC45LCBmYWNpbmc6ICdwYXJ0bmVyJyB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjdXJyZW50U2NlbmFyaW8oKSB7XG4gICAgcmV0dXJuIFNDRU5BUklPU1t0aGlzLnNjZW5hcmlvSW5kZXhdID8/IFNDRU5BUklPU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgZWZmZWN0aXZlVGFyZ2V0KCk6IFBoaWxvc29waHkge1xuICAgIGNvbnN0IHNjID0gdGhpcy5jdXJyZW50U2NlbmFyaW8oKTtcbiAgICBpZiAoc2MuaXNEdWFsQWN0ICYmIHRoaXMuZHVhbEFjdFBoYXNlID09PSAnQicpIHJldHVybiAnYnJlY2h0JztcbiAgICByZXR1cm4gc2MudGFyZ2V0UGhpbG9zb3BoeTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFNjZW5hcmlvKGluZGV4OiBudW1iZXIsIGltbWVkaWF0ZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuYXJpb0luZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oU0NFTkFSSU9TLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3Qgc2MgPSB0aGlzLmN1cnJlbnRTY2VuYXJpbygpO1xuICAgIHRoaXMuZHVhbEFjdFBoYXNlID0gc2MuaXNEdWFsQWN0ID8gJ0EnIDogbnVsbDtcblxuICAgIHRoaXMuY29uZmlnID0ge1xuICAgICAgLi4udGhpcy5jcmVhdGVEZWZhdWx0Q29uZmlnKCksXG4gICAgICAuLi5zYy5pbml0aWFsQ29uZmlnLFxuICAgICAgYWN0b3JzOiB0aGlzLmNyZWF0ZURlZmF1bHRDb25maWcoKS5hY3RvcnMubWFwKChhKSA9PiAoe1xuICAgICAgICAuLi5hLFxuICAgICAgICBhY3RpdmU6IHNjLmFjdGl2ZUFjdG9ycy5pbmNsdWRlcyhhLmlkKSxcbiAgICAgICAgcm9sZTogc2MuYWN0b3JSb2xlc1thLmlkXSxcbiAgICAgICAgZmFjaW5nOiBzYy50YXJnZXRQaGlsb3NvcGh5ID09PSAnc3RhbmlzbGF2c2tpJyA/ICdhdWRpZW5jZScgOiAncGFydG5lcicsXG4gICAgICB9KSksXG4gICAgfTtcbiAgICB0aGlzLmFwcGx5U3ByZWFkUG9zaXRpb25zKHRoaXMuY29uZmlnLmJsb2NraW5nU3ByZWFkKTtcbiAgICB0aGlzLmNvbmZpZy5zZWxlY3RlZEFjdG9ySWQgPSBzYy5hY3RpdmVBY3RvcnNbMF07XG5cbiAgICB0aGlzLnN0YWdlLmFwcGx5Q29uZmlnKHRoaXMuY29uZmlnLCBzYywgaW1tZWRpYXRlKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVNwcmVhZFBvc2l0aW9ucyhzcHJlYWQ6IEJsb2NraW5nU3ByZWFkKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5jb25maWcuYWN0b3JzLmZpbHRlcigoYSkgPT4gYS5hY3RpdmUpO1xuICAgIGlmIChhY3RpdmUubGVuZ3RoID09PSAyKSB7XG4gICAgICBjb25zdCBkeCA9IHNwcmVhZCA9PT0gJ2ludGltYXRlJyA/IDAuODUgOiBzcHJlYWQgPT09ICdiYWxhbmNlZCcgPyAxLjM1IDogMi4xO1xuICAgICAgY29uc3QgeiA9IHNwcmVhZCA9PT0gJ3NwcmVhZCcgPyAxLjEgOiAwLjQ1O1xuICAgICAgYWN0aXZlWzBdLnggPSAtZHg7XG4gICAgICBhY3RpdmVbMF0ueiA9IHo7XG4gICAgICBhY3RpdmVbMV0ueCA9IGR4O1xuICAgICAgYWN0aXZlWzFdLnogPSB6O1xuICAgIH0gZWxzZSBpZiAoYWN0aXZlLmxlbmd0aCA9PT0gMykge1xuICAgICAgY29uc3QgZHggPSBzcHJlYWQgPT09ICdpbnRpbWF0ZScgPyAxLjAgOiBzcHJlYWQgPT09ICdiYWxhbmNlZCcgPyAxLjU1IDogMi4yNTtcbiAgICAgIGNvbnN0IHpGcm9udCA9IHNwcmVhZCA9PT0gJ3NwcmVhZCcgPyAxLjI1IDogMC42NTtcbiAgICAgIGNvbnN0IHpCYWNrID0gc3ByZWFkID09PSAnc3ByZWFkJyA/IDAuNDUgOiAtMC43NTtcbiAgICAgIGFjdGl2ZVswXS54ID0gLWR4O1xuICAgICAgYWN0aXZlWzBdLnogPSB6RnJvbnQ7XG4gICAgICBhY3RpdmVbMV0ueCA9IGR4O1xuICAgICAgYWN0aXZlWzFdLnogPSB6RnJvbnQ7XG4gICAgICBhY3RpdmVbMl0ueCA9IDA7XG4gICAgICBhY3RpdmVbMl0ueiA9IHpCYWNrO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1VJKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjID0gdGhpcy5jdXJyZW50U2NlbmFyaW8oKTtcbiAgICB0aGlzLnVpLnN5bmNTdGF0ZShcbiAgICAgIHRoaXMuY29uZmlnLFxuICAgICAgc2MsXG4gICAgICBTQ0VOQVJJT1MubGVuZ3RoLFxuICAgICAgdGhpcy5lZmZlY3RpdmVUYXJnZXQoKSxcbiAgICAgIHRoaXMuZHVhbEFjdFBoYXNlLFxuICAgICAgdGhpcy5zYW5kYm94TW9kZVxuICAgICk7XG4gICAgdGhpcy51aS51cGRhdGVUdXRvcmlhbCh0aGlzLnR1dG9yaWFsU3RlcCwgdGhpcy50dXRvcmlhbEFjdGl2ZSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnJlZnJlc2hXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U3R1ZGlvKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjdXJ0YWluJyk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YWdlLnNldFRpdGxlT3JiaXQoZmFsc2UpO1xuICAgIHRoaXMudWkuc2hvd1RpdGxlKGZhbHNlKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIHRoaXMudWkudHJpZ2dlckNvbmNlcHRQb3B1cCgnbGlnaHRpbmdfZ2VscycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVR1dG9yaWFsSWYoc3RlcElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBjb25zdCBleHBlY3RlZFN0ZXBzID0gWydsaWdodGluZ190ZXN0JywgJ3NldF90b2dnbGUnLCAnYWN0b3JfYmxvY2tpbmcnLCAncnVuX3NjZW5lJ107XG4gICAgaWYgKGV4cGVjdGVkU3RlcHNbdGhpcy50dXRvcmlhbFN0ZXBdID09PSBzdGVwSWQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwKys7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJyk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHRoaXMudWkudHJpZ2dlckNvbmNlcHRQb3B1cCgnYWxpZW5hdGlvbicpO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB0aGlzLnVpLnRyaWdnZXJDb25jZXB0UG9wdXAoJ2Jsb2NraW5nJyk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHRoaXMudWkudHJpZ2dlckNvbmNlcHRQb3B1cCgnZm91cnRoX3dhbGwnKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA+PSBleHBlY3RlZFN0ZXBzLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKHRoaXMudHV0b3JpYWxTdGVwLCB0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0V2FybUxpZ2h0KHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jb25maWcud2FybUxpZ2h0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB2YWwpKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyBtaW5HYXBNczogODAsIHZvbHVtZTogMC4zNSB9KTtcbiAgICB0aGlzLnN0YWdlLmFwcGx5Q29uZmlnKHRoaXMuY29uZmlnLCB0aGlzLmN1cnJlbnRTY2VuYXJpbygpKTtcbiAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbElmKCdsaWdodGluZ190ZXN0Jyk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0Q29vbExpZ2h0KHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jb25maWcuY29vbExpZ2h0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB2YWwpKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyBtaW5HYXBNczogODAsIHZvbHVtZTogMC4zNSB9KTtcbiAgICB0aGlzLnN0YWdlLmFwcGx5Q29uZmlnKHRoaXMuY29uZmlnLCB0aGlzLmN1cnJlbnRTY2VuYXJpbygpKTtcbiAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbElmKCdsaWdodGluZ190ZXN0Jyk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlHZWxQcmVzZXQocHJlc2V0OiAnd2FybScgfCAnbmF0dXJhbCcgfCAnc3RhcmsnIHwgJ2Nvb2wnKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdnZWwnKTtcbiAgICBpZiAocHJlc2V0ID09PSAnd2FybScpIHtcbiAgICAgIHRoaXMuY29uZmlnLndhcm1MaWdodCA9IDg4O1xuICAgICAgdGhpcy5jb25maWcuY29vbExpZ2h0ID0gMTg7XG4gICAgICB0aGlzLmNvbmZpZy53YXJtR2VsID0gJyNmZmE0NDcnO1xuICAgIH0gZWxzZSBpZiAocHJlc2V0ID09PSAnbmF0dXJhbCcpIHtcbiAgICAgIHRoaXMuY29uZmlnLndhcm1MaWdodCA9IDcyO1xuICAgICAgdGhpcy5jb25maWcuY29vbExpZ2h0ID0gMzQ7XG4gICAgICB0aGlzLmNvbmZpZy53YXJtR2VsID0gJyNmZmJjNmUnO1xuICAgIH0gZWxzZSBpZiAocHJlc2V0ID09PSAnc3RhcmsnKSB7XG4gICAgICB0aGlzLmNvbmZpZy53YXJtTGlnaHQgPSAyODtcbiAgICAgIHRoaXMuY29uZmlnLmNvb2xMaWdodCA9IDg4O1xuICAgICAgdGhpcy5jb25maWcuY29vbEdlbCA9ICcjZTZmM2ZmJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25maWcud2FybUxpZ2h0ID0gMTY7XG4gICAgICB0aGlzLmNvbmZpZy5jb29sTGlnaHQgPSA5NDtcbiAgICAgIHRoaXMuY29uZmlnLmNvb2xHZWwgPSAnIzZmZDBmZic7XG4gICAgfVxuICAgIHRoaXMuc3RhZ2UuYXBwbHlDb25maWcodGhpcy5jb25maWcsIHRoaXMuY3VycmVudFNjZW5hcmlvKCkpO1xuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsSWYoJ2xpZ2h0aW5nX3Rlc3QnKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTZXRNb2RlKG1vZGU6ICdyZWFsaXNtJyB8ICdtaW5pbWFsaXN0Jyk6IHZvaWQge1xuICAgIHRoaXMuY29uZmlnLnNldE1vZGUgPSBtb2RlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGxhY2FyZCcpO1xuICAgIHRoaXMuc3RhZ2UuYXBwbHlDb25maWcodGhpcy5jb25maWcsIHRoaXMuY3VycmVudFNjZW5hcmlvKCkpO1xuICAgIHRoaXMudWkudHJpZ2dlckNvbmNlcHRQb3B1cChtb2RlID09PSAnbWluaW1hbGlzdCcgPyAnYWxpZW5hdGlvbicgOiAnZm91cnRoX3dhbGwnKTtcbiAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbElmKCdzZXRfdG9nZ2xlJyk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0VmlzaWJsZVJpZyh2YWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNvbmZpZy52aXNpYmxlUmlnID0gdmFsO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGxhY2FyZCcpO1xuICAgIHRoaXMuc3RhZ2UuYXBwbHlDb25maWcodGhpcy5jb25maWcsIHRoaXMuY3VycmVudFNjZW5hcmlvKCkpO1xuICAgIGlmICh2YWwpIHRoaXMudWkudHJpZ2dlckNvbmNlcHRQb3B1cCgnYWxpZW5hdGlvbicpO1xuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsSWYoJ3NldF90b2dnbGUnKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRQcm9qZWN0ZWRTdGF0cyh2YWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNvbmZpZy5wcm9qZWN0ZWRTdGF0cyA9IHZhbDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BsYWNhcmQnKTtcbiAgICB0aGlzLnN0YWdlLmFwcGx5Q29uZmlnKHRoaXMuY29uZmlnLCB0aGlzLmN1cnJlbnRTY2VuYXJpbygpKTtcbiAgICBpZiAodmFsKSB0aGlzLnVpLnRyaWdnZXJDb25jZXB0UG9wdXAoJ3BsYWNhcmRzJyk7XG4gICAgdGhpcy5hZHZhbmNlVHV0b3JpYWxJZignc2V0X3RvZ2dsZScpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUFjdG9yU2VsZWN0KGlkOiAnbWF5YScgfCAnbGVvJyB8ICdqb3JkYW4nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmNvbmZpZy5zZWxlY3RlZEFjdG9ySWQgPSBpZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zdGFnZS5hcHBseUNvbmZpZyh0aGlzLmNvbmZpZywgdGhpcy5jdXJyZW50U2NlbmFyaW8oKSk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU3RhZ2VGbG9vclRhcCh4OiBudW1iZXIsIHo6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgYWN0b3IgPSB0aGlzLmNvbmZpZy5hY3RvcnMuZmluZCgoYSkgPT4gYS5pZCA9PT0gdGhpcy5jb25maWcuc2VsZWN0ZWRBY3RvcklkKTtcbiAgICBpZiAoIWFjdG9yIHx8ICFhY3Rvci5hY3RpdmUpIHJldHVybjtcbiAgICBhY3Rvci54ID0gTnVtYmVyKHgudG9GaXhlZCgyKSk7XG4gICAgYWN0b3IueiA9IE51bWJlcih6LnRvRml4ZWQoMikpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYmxvY2tpbmcnKTtcbiAgICB0aGlzLnN0YWdlLmFwcGx5Q29uZmlnKHRoaXMuY29uZmlnLCB0aGlzLmN1cnJlbnRTY2VuYXJpbygpKTtcbiAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbElmKCdhY3Rvcl9ibG9ja2luZycpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHNldFNlbGVjdGVkQWN0b3JGYWNpbmcoZmFjaW5nOiAncGFydG5lcicgfCAnYXVkaWVuY2UnKTogdm9pZCB7XG4gICAgY29uc3QgYWN0b3IgPSB0aGlzLmNvbmZpZy5hY3RvcnMuZmluZCgoYSkgPT4gYS5pZCA9PT0gdGhpcy5jb25maWcuc2VsZWN0ZWRBY3RvcklkKTtcbiAgICBpZiAoIWFjdG9yKSByZXR1cm47XG4gICAgYWN0b3IuZmFjaW5nID0gZmFjaW5nO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYmxvY2tpbmcnKTtcbiAgICB0aGlzLnN0YWdlLmFwcGx5Q29uZmlnKHRoaXMuY29uZmlnLCB0aGlzLmN1cnJlbnRTY2VuYXJpbygpKTtcbiAgICB0aGlzLnVpLnRyaWdnZXJDb25jZXB0UG9wdXAoJ2Jsb2NraW5nJyk7XG4gICAgdGhpcy5hZHZhbmNlVHV0b3JpYWxJZignYWN0b3JfYmxvY2tpbmcnKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRBbGxBY3RvcnNGYWNpbmcoZmFjaW5nOiAncGFydG5lcicgfCAnYXVkaWVuY2UnKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMuY29uZmlnLmFjdG9ycykge1xuICAgICAgaWYgKGEuYWN0aXZlKSBhLmZhY2luZyA9IGZhY2luZztcbiAgICB9XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdibG9ja2luZycpO1xuICAgIHRoaXMuc3RhZ2UuYXBwbHlDb25maWcodGhpcy5jb25maWcsIHRoaXMuY3VycmVudFNjZW5hcmlvKCkpO1xuICAgIHRoaXMudWkudHJpZ2dlckNvbmNlcHRQb3B1cCgnYmxvY2tpbmcnKTtcbiAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbElmKCdhY3Rvcl9ibG9ja2luZycpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHNldEJsb2NraW5nU3ByZWFkKHNwcmVhZDogQmxvY2tpbmdTcHJlYWQpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmZpZy5ibG9ja2luZ1NwcmVhZCA9IHNwcmVhZDtcbiAgICB0aGlzLmFwcGx5U3ByZWFkUG9zaXRpb25zKHNwcmVhZCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdibG9ja2luZycpO1xuICAgIHRoaXMuc3RhZ2UuYXBwbHlDb25maWcodGhpcy5jb25maWcsIHRoaXMuY3VycmVudFNjZW5hcmlvKCkpO1xuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsSWYoJ2FjdG9yX2Jsb2NraW5nJyk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBydW5TY2VuZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsSWYoJ3J1bl9zY2VuZScpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY3VydGFpbicpO1xuXG4gICAgY29uc3Qgc2MgPSB0aGlzLmN1cnJlbnRTY2VuYXJpbygpO1xuICAgIGNvbnN0IGV2YWxQcmV2aWV3ID0gZXZhbHVhdGVTdGFnaW5nKHRoaXMuY29uZmlnLCB0aGlzLmVmZmVjdGl2ZVRhcmdldCgpLCBzYyk7XG4gICAgdGhpcy5wZXJmTGluZXMgPVxuICAgICAgZXZhbFByZXZpZXcuZG9taW5hbnRTdHlsZSA9PT0gJ2JyZWNodCcgPyBzYy5icmVjaHRTY3JpcHQgOiBzYy5yZWFsaXNtU2NyaXB0O1xuICAgIHRoaXMucGVyZkVsYXBzZWQgPSAwO1xuICAgIHRoaXMucGVyZkR1cmF0aW9uID0gTWF0aC5tYXgoNC41LCB0aGlzLnBlcmZMaW5lcy5sZW5ndGggKiAxLjkpO1xuICAgIHRoaXMucGVyZkFjdGl2ZUxpbmVJZHggPSAtMTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BlcmZvcm1pbmcnO1xuICAgIHRoaXMuc3RhZ2Uuc2V0Q2FtZXJhUHJlc2V0KCdhdWRpZW5jZScpO1xuICAgIGNvbnN0IHN0eWxlTGFiZWwgPVxuICAgICAgZXZhbFByZXZpZXcuZG9taW5hbnRTdHlsZSA9PT0gJ2JyZWNodCdcbiAgICAgICAgPyAnTElWRSBQRVJGT1JNQU5DRSBcdTIwMjIgRVBJQyBUSEVBVEVSIFNUWUxFJ1xuICAgICAgICA6ICdMSVZFIFBFUkZPUk1BTkNFIFx1MjAyMiBTVEFOSVNMQVZTS0kgUkVBTElTTSc7XG4gICAgdGhpcy51aS5zZXRQZXJmb3JtYW5jZU1vZGUodHJ1ZSwgc3R5bGVMYWJlbCk7XG4gICAgdGhpcy51aS51cGRhdGVUdXRvcmlhbCh0aGlzLnR1dG9yaWFsU3RlcCwgZmFsc2UpO1xuICAgIHRoaXMucmVmcmVzaFdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFBlcmZvcm1hbmNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BlcmZvcm1pbmcnKSByZXR1cm47XG4gICAgdGhpcy5zdGFnZS5zZXRTcGVha2luZ0FjdG9yKG51bGwpO1xuICAgIHRoaXMudWkuc2V0UGVyZm9ybWFuY2VNb2RlKGZhbHNlKTtcbiAgICB0aGlzLnN0YWdlLnNldENhbWVyYVByZXNldCgnZGlyZWN0b3InKTtcblxuICAgIGNvbnN0IHNjID0gdGhpcy5jdXJyZW50U2NlbmFyaW8oKTtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmVmZmVjdGl2ZVRhcmdldCgpO1xuICAgIGNvbnN0IHJlc3VsdCA9IGV2YWx1YXRlU3RhZ2luZyh0aGlzLmNvbmZpZywgdGFyZ2V0LCBzYyk7XG4gICAgdGhpcy5sYXN0U2NvcmUgPSByZXN1bHQudG90YWxTY29yZTtcbiAgICBpZiAoIXRoaXMuc2FuZGJveE1vZGUpIHtcbiAgICAgIHRoaXMudG90YWxTY29yZUFjY3VtICs9IHJlc3VsdC50b3RhbFNjb3JlO1xuICAgICAgdGhpcy5jb21wbGV0ZWRTY2VuYXJpb3MrKztcbiAgICB9XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdyZXZpZXcnO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChyZXN1bHQubWF0Y2hlZFRhcmdldCA/ICdhcHBsYXVzZScgOiAnY2hpbWUnKTtcblxuICAgIGxldCBuZXh0TGFiZWwgPSAnTmV4dCBTY2VuYXJpbyBcdTIxOTInO1xuICAgIGlmICh0aGlzLnNhbmRib3hNb2RlKSB7XG4gICAgICBuZXh0TGFiZWwgPSAnQmFjayB0byBTYW5kYm94JztcbiAgICB9IGVsc2UgaWYgKHNjLmlzRHVhbEFjdCAmJiB0aGlzLmR1YWxBY3RQaGFzZSA9PT0gJ0EnKSB7XG4gICAgICBuZXh0TGFiZWwgPSAnRGlyZWN0IEFjdCBCIChCcmVjaHQpIFx1MjE5Mic7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjZW5hcmlvSW5kZXggPj0gU0NFTkFSSU9TLmxlbmd0aCAtIDEpIHtcbiAgICAgIG5leHRMYWJlbCA9ICdWaWV3IE9wZW5pbmcgTmlnaHQgUmV2aWV3IFx1MjE5Mic7XG4gICAgfVxuXG4gICAgdGhpcy51aS5zaG93UmV2aWV3TW9kYWwocmVzdWx0LCBzYywgbmV4dExhYmVsKTtcbiAgICB0aGlzLnJlZnJlc2hXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIG5leHRTY2VuYXJpbygpOiB2b2lkIHtcbiAgICB0aGlzLnVpLmhpZGVSZXZpZXdNb2RhbCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcblxuICAgIGlmICh0aGlzLnNhbmRib3hNb2RlKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2MgPSB0aGlzLmN1cnJlbnRTY2VuYXJpbygpO1xuICAgIGlmIChzYy5pc0R1YWxBY3QgJiYgdGhpcy5kdWFsQWN0UGhhc2UgPT09ICdBJykge1xuICAgICAgdGhpcy5kdWFsQWN0UGhhc2UgPSAnQic7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NlbmFyaW9JbmRleCA8IFNDRU5BUklPUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMubG9hZFNjZW5hcmlvKHRoaXMuc2NlbmFyaW9JbmRleCArIDEpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENvbXBsZXRlZCBhbGwgNCBzY2VuYXJpb3MhXG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY29tcGxldGUnKTtcbiAgICBjb25zdCBhdmcgPSBNYXRoLnJvdW5kKHRoaXMudG90YWxTY29yZUFjY3VtIC8gTWF0aC5tYXgoMSwgdGhpcy5jb21wbGV0ZWRTY2VuYXJpb3MpKTtcbiAgICB0aGlzLnVpLnNob3dDb21wbGV0ZU1vZGFsKGF2Zyk7XG4gICAgdGhpcy5yZWZyZXNoV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0cnlTY2VuYXJpbygpOiB2b2lkIHtcbiAgICB0aGlzLnVpLmhpZGVSZXZpZXdNb2RhbCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXBsYXlBbGwoKTogdm9pZCB7XG4gICAgdGhpcy51aS5oaWRlQ29tcGxldGVNb2RhbCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY3VydGFpbicpO1xuICAgIHRoaXMuc2FuZGJveE1vZGUgPSBmYWxzZTtcbiAgICB0aGlzLnRvdGFsU2NvcmVBY2N1bSA9IDA7XG4gICAgdGhpcy5jb21wbGV0ZWRTY2VuYXJpb3MgPSAwO1xuICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxvYWRTY2VuYXJpbygwKTtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJTYW5kYm94KCk6IHZvaWQge1xuICAgIHRoaXMudWkuaGlkZUNvbXBsZXRlTW9kYWwoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zYW5kYm94TW9kZSA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy51aS5zZXRNdXRlZCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gIH1cblxuICBwcml2YXRlIHNldENhbWVyYVByZXNldChwcmVzZXQ6IENhbWVyYVByZXNldCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLnN0YWdlLnNldENhbWVyYVByZXNldChwcmVzZXQpO1xuICB9XG5cbiAgcHJpdmF0ZSBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKHRoaXMudHV0b3JpYWxTdGVwLCBmYWxzZSk7XG4gICAgdGhpcy5yZWZyZXNoV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhcHBseVByZXNldChzdHlsZTogUGhpbG9zb3BoeSk6IHZvaWQge1xuICAgIGlmIChzdHlsZSA9PT0gJ3N0YW5pc2xhdnNraScpIHtcbiAgICAgIHRoaXMuY29uZmlnLndhcm1MaWdodCA9IDg4O1xuICAgICAgdGhpcy5jb25maWcuY29vbExpZ2h0ID0gMTg7XG4gICAgICB0aGlzLmNvbmZpZy5zZXRNb2RlID0gJ3JlYWxpc20nO1xuICAgICAgdGhpcy5jb25maWcudmlzaWJsZVJpZyA9IGZhbHNlO1xuICAgICAgdGhpcy5jb25maWcucHJvamVjdGVkU3RhdHMgPSBmYWxzZTtcbiAgICAgIHRoaXMuY29uZmlnLmJsb2NraW5nU3ByZWFkID0gJ2ludGltYXRlJztcbiAgICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmNvbmZpZy5hY3RvcnMpIGEuZmFjaW5nID0gJ3BhcnRuZXInO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbmZpZy53YXJtTGlnaHQgPSAyMDtcbiAgICAgIHRoaXMuY29uZmlnLmNvb2xMaWdodCA9IDkyO1xuICAgICAgdGhpcy5jb25maWcuc2V0TW9kZSA9ICdtaW5pbWFsaXN0JztcbiAgICAgIHRoaXMuY29uZmlnLnZpc2libGVSaWcgPSB0cnVlO1xuICAgICAgdGhpcy5jb25maWcucHJvamVjdGVkU3RhdHMgPSB0cnVlO1xuICAgICAgdGhpcy5jb25maWcuYmxvY2tpbmdTcHJlYWQgPSAnc3ByZWFkJztcbiAgICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmNvbmZpZy5hY3RvcnMpIGEuZmFjaW5nID0gJ2F1ZGllbmNlJztcbiAgICB9XG4gICAgdGhpcy5hcHBseVNwcmVhZFBvc2l0aW9ucyh0aGlzLmNvbmZpZy5ibG9ja2luZ1NwcmVhZCk7XG4gICAgdGhpcy5zdGFnZS5hcHBseUNvbmZpZyh0aGlzLmNvbmZpZywgdGhpcy5jdXJyZW50U2NlbmFyaW8oKSk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZS51cGRhdGUoZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGVyZm9ybWluZycpIHtcbiAgICAgIHRoaXMucGVyZkVsYXBzZWQgKz0gZHQ7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMucGVyZkVsYXBzZWQgLyB0aGlzLnBlcmZEdXJhdGlvbik7XG4gICAgICBjb25zdCBsaW5lSWR4ID0gTWF0aC5taW4oXG4gICAgICAgIHRoaXMucGVyZkxpbmVzLmxlbmd0aCAtIDEsXG4gICAgICAgIE1hdGguZmxvb3IocHJvZ3Jlc3MgKiB0aGlzLnBlcmZMaW5lcy5sZW5ndGgpXG4gICAgICApO1xuICAgICAgY29uc3QgbGluZSA9IHRoaXMucGVyZkxpbmVzW2xpbmVJZHhdO1xuICAgICAgaWYgKGxpbmUgJiYgbGluZUlkeCAhPT0gdGhpcy5wZXJmQWN0aXZlTGluZUlkeCkge1xuICAgICAgICB0aGlzLnBlcmZBY3RpdmVMaW5lSWR4ID0gbGluZUlkeDtcbiAgICAgICAgdGhpcy5zdGFnZS5zZXRTcGVha2luZ0FjdG9yKGxpbmUuYWN0b3JJZCwgbGluZS5nZXN0dXJlKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjI1IH0pO1xuICAgICAgfVxuICAgICAgaWYgKGxpbmUpIHtcbiAgICAgICAgY29uc3QgYWN0b3IgPSB0aGlzLmNvbmZpZy5hY3RvcnMuZmluZCgoYSkgPT4gYS5pZCA9PT0gbGluZS5hY3RvcklkKTtcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5zdGFnZS5nZXRBY3RvclNjcmVlblBvc2l0aW9uKGxpbmUuYWN0b3JJZCk7XG4gICAgICAgIHRoaXMudWkudXBkYXRlUGVyZm9ybWFuY2VPdmVybGF5KFxuICAgICAgICAgIHByb2dyZXNzLFxuICAgICAgICAgIGFjdG9yID8gYCR7YWN0b3IubmFtZX0gKCR7YWN0b3Iucm9sZS5zcGxpdCgnXHUyMDIyJylbMV0/LnRyaW0oKSB8fCBhY3Rvci5yb2xlfSlgIDogbGluZS5hY3RvcklkLFxuICAgICAgICAgIGxpbmUudGV4dCxcbiAgICAgICAgICBwb3NcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnBlcmZFbGFwc2VkID49IHRoaXMucGVyZkR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuZmluaXNoUGVyZm9ybWFuY2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5jb25maWcuYWN0b3JzLmZpbHRlcigoYSkgPT4gYS5hY3RpdmUpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMudG90YWxTY29yZUFjY3VtLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBzY2VuYXJpb0luZGV4OiB0aGlzLnNjZW5hcmlvSW5kZXgsXG4gICAgICBzY2VuYXJpb0NvdW50OiBTQ0VOQVJJT1MubGVuZ3RoLFxuICAgICAgdGFyZ2V0UGhpbG9zb3BoeTogdGhpcy5lZmZlY3RpdmVUYXJnZXQoKSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICB0dXRvcmlhbEFjdGl2ZTogdGhpcy50dXRvcmlhbEFjdGl2ZSxcbiAgICAgIGR1YWxBY3RQaGFzZTogdGhpcy5kdWFsQWN0UGhhc2UsXG4gICAgICBsYXN0U2NvcmU6IHRoaXMubGFzdFNjb3JlLFxuICAgICAgY29tcGxldGVkU2NlbmFyaW9zOiB0aGlzLmNvbXBsZXRlZFNjZW5hcmlvcyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB3YXJtTGlnaHQ6IHRoaXMuY29uZmlnLndhcm1MaWdodCxcbiAgICAgICAgY29vbExpZ2h0OiB0aGlzLmNvbmZpZy5jb29sTGlnaHQsXG4gICAgICAgIHNldE1vZGU6IHRoaXMuY29uZmlnLnNldE1vZGUsXG4gICAgICAgIHZpc2libGVSaWc6IHRoaXMuY29uZmlnLnZpc2libGVSaWcsXG4gICAgICAgIHByb2plY3RlZFN0YXRzOiB0aGlzLmNvbmZpZy5wcm9qZWN0ZWRTdGF0cyxcbiAgICAgICAgZGlyZWN0QWRkcmVzc0NvdW50OiBhY3RpdmUuZmlsdGVyKChhKSA9PiBhLmZhY2luZyA9PT0gJ2F1ZGllbmNlJykubGVuZ3RoLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuYnVpbGRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZWZyZXNoV2luZG93U3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRTdHVkaW86ICgpID0+IHRoaXMuc3RhcnRTdHVkaW8oKSxcbiAgICAgIHJ1blNjZW5lOiAoKSA9PiB0aGlzLnJ1blNjZW5lKCksXG4gICAgICBhcHBseVByZXNldDogKHN0eWxlOiBQaGlsb3NvcGh5KSA9PiB0aGlzLmFwcGx5UHJlc2V0KHN0eWxlKSxcbiAgICAgIG5leHRTY2VuYXJpbzogKCkgPT4gdGhpcy5uZXh0U2NlbmFyaW8oKSxcbiAgICB9O1xuICB9XG59XG5cbm5ldyBGb3VydGhXYWxsU3R1ZGlvKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgRXZhbHVhdGlvblJlc3VsdCxcbiAgR2xvc3NhcnlUZXJtLFxuICBQaGlsb3NvcGh5LFxuICBSZXZpZXdQb3N0LFxuICBTY2VuYXJpbyxcbiAgU3RhZ2VDb25maWcsXG4gIFR1dG9yaWFsU3RlcCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogUmVjb3JkPHN0cmluZywgR2xvc3NhcnlUZXJtPiA9IHtcbiAgbGlnaHRpbmdfZ2Vsczoge1xuICAgIGlkOiAnbGlnaHRpbmdfZ2VscycsXG4gICAgdGVybTogJ0xpZ2h0aW5nIEdlbHMnLFxuICAgIHNob3J0VGFnOiAnU3RhZ2UgTGlnaHRpbmcnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGluIGNvbG9yZWQgZmlsdGVycyBwbGFjZWQgaW4gZnJvbnQgb2Ygc3RhZ2Ugc3BvdGxpZ2h0cyB0byBjaGFuZ2UgdGhlIGVtb3Rpb25hbCBtb29kLiBXYXJtIGFtYmVyIGZlZWxzIGNvenkgYW5kIGxpZmVsaWtlOyBjb29sIHdoaXRlIG9yIGN5YW4gZmVlbHMgc2hhcnAsIGNsaW5pY2FsLCBhbmQgYW5hbHl0aWNhbC4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnRmlsbSwgcGhvdG9ncmFwaHksIGFuZCBldmVuIGNsYXNzcm9vbSBvciBob21lIGxpZ2h0aW5nIHVzZSB3YXJtIHZzLiBjb29sIGxpZ2h0IHRvIHNoYXBlIGhvdyBwZW9wbGUgZmVlbC4nLFxuICB9LFxuICBmb3VydGhfd2FsbDoge1xuICAgIGlkOiAnZm91cnRoX3dhbGwnLFxuICAgIHRlcm06ICdUaGUgRm91cnRoIFdhbGwgKFN0YW5pc2xhdnNraSknLFxuICAgIHNob3J0VGFnOiAnUmVhbGlzbScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1RoZSBpbWFnaW5hcnkgaW52aXNpYmxlIHdhbGwgYmV0d2VlbiB0aGUgYWN0b3JzIGFuZCB0aGUgYXVkaWVuY2UuIEluIFN0YW5pc2xhdnNraVx1MjAxOXMgUmVhbGlzbSwgYWN0b3JzIHN0YXkgY29tcGxldGVseSBpbiBjaGFyYWN0ZXIgYW5kIG5ldmVyIGxvb2sgYXQgdGhlIGNyb3dkIHNvIHZpZXdlcnMgZmVlbCBpbW1lcnNlZCBpbiBhIHJlYWwgbW9tZW50LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdIZWxwcyBidWlsZCBkZWVwIGVtcGF0aHlcdTIwMTRwdXR0aW5nIHlvdXJzZWxmIGluIHNvbWVvbmUgZWxzZVx1MjAxOXMgc2hvZXMgdG8gdW5kZXJzdGFuZCB0aGVpciBmZWVsaW5ncy4nLFxuICB9LFxuICBhbGllbmF0aW9uOiB7XG4gICAgaWQ6ICdhbGllbmF0aW9uJyxcbiAgICB0ZXJtOiAnQWxpZW5hdGlvbiAoVmVyZnJlbWR1bmdzZWZmZWt0KScsXG4gICAgc2hvcnRUYWc6ICdCcmVjaHQgXHUyMDIyIEVwaWMgVGhlYXRlcicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgdGVjaG5pcXVlIGNyZWF0ZWQgYnkgQmVydG9sdCBCcmVjaHQgdGhhdCBpbnRlbnRpb25hbGx5IHJlbWluZHMgdGhlIGF1ZGllbmNlIHRoZXkgYXJlIHdhdGNoaW5nIGEgcGxheVx1MjAxNHVzaW5nIHZpc2libGUgbGlnaHQgcmlncywgbWluaW1hbGlzdCBzZXRzLCBhbmQgZ2lhbnQgc2lnbnNcdTIwMTRzbyB2aWV3ZXJzIHN0YXkgYWxlcnQgYW5kIHRoaW5rIGNyaXRpY2FsbHkuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0J1aWxkcyBtZWRpYSBsaXRlcmFjeVx1MjAxNHN0ZXBwaW5nIGJhY2sgZnJvbSBlbW90aW9uYWwgc3Rvcnl0ZWxsaW5nIHRvIHF1ZXN0aW9uIGZhY3RzLCBzeXN0ZW1zLCBhbmQgZmFpcm5lc3MuJyxcbiAgfSxcbiAgYmxvY2tpbmc6IHtcbiAgICBpZDogJ2Jsb2NraW5nJyxcbiAgICB0ZXJtOiAnQWN0b3IgQmxvY2tpbmcgJiBEaXJlY3QgQWRkcmVzcycsXG4gICAgc2hvcnRUYWc6ICdTdGFnaW5nJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnV2hlcmUgYWN0b3JzIHN0YW5kLCBtb3ZlLCBhbmQgZmFjZSBvbiBzdGFnZS4gRmFjaW5nIGVhY2ggb3RoZXIga2VlcHMgdGhlIEZvdXJ0aCBXYWxsIGNsb3NlZDsgdHVybmluZyB0byBmYWNlIHRoZSBhdWRpZW5jZSAoRGlyZWN0IEFkZHJlc3MpIGJyZWFrcyB0aGUgd2FsbCB0byBhc2sgdmlld2VycyBhIHF1ZXN0aW9uIGRpcmVjdGx5LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdCb2R5IGxhbmd1YWdlIGFuZCBleWUgY29udGFjdCBjaGFuZ2UgaG93IHBlcnN1YXNpdmUgb3IgcGVyc29uYWwgYSBjb252ZXJzYXRpb24gZmVlbHMgaW4gcmVhbCBsaWZlLicsXG4gIH0sXG4gIHBsYWNhcmRzOiB7XG4gICAgaWQ6ICdwbGFjYXJkcycsXG4gICAgdGVybTogJ1BsYWNhcmRzICYgUHJvamVjdGVkIFN0YXRzJyxcbiAgICBzaG9ydFRhZzogJ0JyZWNodCBcdTIwMjIgRXBpYyBUaGVhdGVyJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnU2lnbnMsIHRpdGxlcywgb3IgZ2lhbnQgcHJvamVjdGVkIHJlYWwtd29ybGQgZmFjdHMgZGlzcGxheWVkIGFib3ZlIHRoZSBhY3RvcnMuIEluc3RlYWQgb2YgbGV0dGluZyB0aGUgYXVkaWVuY2UgZ2V0IGxvc3QgaW4gZHJhbWEsIHBsYWNhcmRzIGhpZ2hsaWdodCB0aGUgYmlnZ2VyIHNvY2lhbCBpc3N1ZSBiZWhpbmQgdGhlIHN0b3J5LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdTaW1pbGFyIHRvIGRvY3VtZW50YXJpZXMsIGluZm9ncmFwaGljcywgYW5kIGNpdmljIHByZXNlbnRhdGlvbnMgdGhhdCBjb21iaW5lIGh1bWFuIHN0b3JpZXMgd2l0aCByZWFsIGRhdGEuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ2xpZ2h0aW5nX3Rlc3QnLFxuICAgIHRpdGxlOiAnU3RlcCAxOiBMaWdodGluZyBNb29kIFRlc3QnLFxuICAgIGluc3RydWN0aW9uOlxuICAgICAgJ0RyYWcgdGhlIFdhcm0gb3IgQ29vbCBzcG90bGlnaHQgc2xpZGVyIHRvIHNlZSBob3cgbGlnaHRpbmcgZ2VscyBjaGFuZ2UgdGhlIG1vb2Qgb24gc3RhZ2UuJyxcbiAgICBjb25jZXB0SWQ6ICdsaWdodGluZ19nZWxzJyxcbiAgICBoaWdobGlnaHRUYXJnZXQ6ICdsaWdodGluZy1zZWN0aW9uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2V0X3RvZ2dsZScsXG4gICAgdGl0bGU6ICdTdGVwIDI6IFJlYWxpc20gdnMuIEJyZWNodGlhbiBTZXQnLFxuICAgIGluc3RydWN0aW9uOlxuICAgICAgJ1N3aXRjaCBiZXR3ZWVuIFJlYWxpc3RpYyBTZXQgYW5kIE1pbmltYWxpc3QgKyBQbGFjYXJkcyAob3IgdG9nZ2xlIFByb2plY3RlZCBTdGF0cykgdG8gY29tcGFyZSBzdHlsZXMuJyxcbiAgICBjb25jZXB0SWQ6ICdhbGllbmF0aW9uJyxcbiAgICBoaWdobGlnaHRUYXJnZXQ6ICdzdGFnZS1zZWN0aW9uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWN0b3JfYmxvY2tpbmcnLFxuICAgIHRpdGxlOiAnU3RlcCAzOiBCbG9ja2luZyAmIERpcmVjdCBBZGRyZXNzJyxcbiAgICBpbnN0cnVjdGlvbjpcbiAgICAgICdUYXAgYW4gYWN0b3Igb24gc3RhZ2Ugb3IgY2xpY2sgRmFjZSBQYXJ0bmVyIC8gRGlyZWN0IEFkZHJlc3MgdG8gY29udHJvbCB0aGUgaW52aXNpYmxlIEZvdXJ0aCBXYWxsLicsXG4gICAgY29uY2VwdElkOiAnYmxvY2tpbmcnLFxuICAgIGhpZ2hsaWdodFRhcmdldDogJ2Jsb2NraW5nLXNlY3Rpb24nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdydW5fc2NlbmUnLFxuICAgIHRpdGxlOiAnU3RlcCA0OiBEaXJlY3QgJiBUZXN0IScsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnTWF0Y2ggdGhlIFNjZW5hcmlvIFRhcmdldCBhYm92ZSwgdGhlbiBwcmVzcyBSdW4gU2NlbmUgdG8gd2F0Y2ggdGhlIHBlcmZvcm1hbmNlIGFuZCByZWFkIGF1ZGllbmNlIHJlYWN0aW9ucy4nLFxuICAgIGNvbmNlcHRJZDogJ2ZvdXJ0aF93YWxsJyxcbiAgICBoaWdobGlnaHRUYXJnZXQ6ICdydW4tc2NlbmUtYnRuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTQ0VOQVJJT1M6IFNjZW5hcmlvW10gPSBbXG4gIHtcbiAgICBpZDogJ2FydHNfYnVkZ2V0X3JlYWxpc20nLFxuICAgIGluZGV4OiAwLFxuICAgIHRpdGxlOiAnU2NlbmUgMTogVGhlIFNjaG9vbCBBcnRzIEJ1ZGdldCcsXG4gICAgc3VidGl0bGU6ICdCdWlsZCBlbW90aW9uYWwgZW1wYXRoeSBiZWhpbmQgdGhlIGludmlzaWJsZSBGb3VydGggV2FsbCcsXG4gICAgdGFyZ2V0UGhpbG9zb3BoeTogJ3N0YW5pc2xhdnNraScsXG4gICAgYnJpZWY6XG4gICAgICAnTWF5YSAoRHJhbWEgQ2x1YikgYW5kIExlbyAoU3R1ZGVudCBUcmVhc3VyZXIpIGRlYmF0ZSBjdXR0aW5nIHRoZSB0aGVhdGVyIGJ1ZGdldCBmb3IgbmV3IGxhcHRvcHMuIERpcmVjdCB0aGlzIGluIFN0YW5pc2xhdnNraSBSZWFsaXNtIHNvIHRoZSBhdWRpZW5jZSBmZWVscyB0aGVpciBwZXJzb25hbCBzdGFrZXMuJyxcbiAgICByZWFsV29ybGRTa2lsbDogJ0VtcGF0aHkgJiBBY3RpdmUgTGlzdGVuaW5nJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1JlYWxpc20gaGVscHMgYW4gYXVkaWVuY2Ugc3RlcCBpbnNpZGUgYW5vdGhlciBwZXJzb25cdTIwMTlzIHNob2VzIGFuZCBmZWVsIHdoeSBhbiBpc3N1ZSBtYXR0ZXJzIHBlcnNvbmFsbHkuJyxcbiAgICBwcm9qZWN0ZWRTdGF0SGVhZGxpbmU6ICc2MiUgT0YgU0NIT09MUyBDVVQgQVJUUyBGSVJTVCcsXG4gICAgcHJvamVjdGVkU3RhdFN1YmxpbmU6ICdXSEVOIEFOTlVBTCBCVURHRVRTIFRJR0hURU4nLFxuICAgIGVhc2VsUGxhY2FyZFRleHQ6ICdTQ0VORSAxOiBCVURHRVQgQ1VUUycsXG4gICAgYWN0aXZlQWN0b3JzOiBbJ21heWEnLCAnbGVvJ10sXG4gICAgYWN0b3JSb2xlczoge1xuICAgICAgbWF5YTogJ01heWEgXHUyMDIyIERyYW1hIENsdWInLFxuICAgICAgbGVvOiAnTGVvIFx1MjAyMiBUcmVhc3VyZXInLFxuICAgICAgam9yZGFuOiAnSm9yZGFuIFx1MjAyMiBSZXBvcnRlcicsXG4gICAgfSxcbiAgICByZWFsaXNtU2NyaXB0OiBbXG4gICAgICB7XG4gICAgICAgIGFjdG9ySWQ6ICdtYXlhJyxcbiAgICAgICAgdGV4dDogJ0xlbywgaWYgeW91IGN1dCB0aGUgZHJhbWEgZnVuZCwgdGhpcnR5IGtpZHMgbG9zZSB0aGUgb25seSBwbGFjZSB0aGV5IGZlZWwgaGVhcmQuJyxcbiAgICAgICAgZ2VzdHVyZTogJ2FwcGVhbCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBhY3RvcklkOiAnbGVvJyxcbiAgICAgICAgdGV4dDogJ0kgaGVhciB5b3UsIE1heWFcdTIwMTR0cnVseS4gSGFsZiBvdXIgc2NpZW5jZSBjbGFzc2VzIGFyZSBzaGFyaW5nIGJyb2tlbiBsYXB0b3BzLicsXG4gICAgICAgIGdlc3R1cmU6ICd0YWxrJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGFjdG9ySWQ6ICdtYXlhJyxcbiAgICAgICAgdGV4dDogJ1dlIHNwZW50IGFsbCBzZW1lc3RlciBidWlsZGluZyB0aGlzIHNob3cuIERvblx1MjAxOXQgdHVybiBvZmYgb3VyIHN0YWdlIGxpZ2h0cy4nLFxuICAgICAgICBnZXN0dXJlOiAnYXBwZWFsJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBicmVjaHRTY3JpcHQ6IFtcbiAgICAgIHtcbiAgICAgICAgYWN0b3JJZDogJ21heWEnLFxuICAgICAgICB0ZXh0OiAnTm90aWNlIGhvdyB3ZSBhcmUgYXJndWluZyBvdmVyIGNydW1icyB3aGlsZSB0aGUgZGlzdHJpY3QgYnVkZ2V0IHN0YXlzIG9mZnN0YWdlIScsXG4gICAgICAgIGdlc3R1cmU6ICdwb2ludCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBhY3RvcklkOiAnbGVvJyxcbiAgICAgICAgdGV4dDogJ0FzayB5b3Vyc2VsZiwgYXVkaWVuY2U6IHdoeSBtdXN0IHN0dWRlbnRzIGNob29zZSBiZXR3ZWVuIGxhcHRvcHMgYW5kIGFydD8nLFxuICAgICAgICBnZXN0dXJlOiAnYXBwZWFsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGFjdG9ySWQ6ICdtYXlhJyxcbiAgICAgICAgdGV4dDogJ0Rvblx1MjAxOXQganVzdCBmZWVsIHNvcnJ5IGZvciB1c1x1MjAxNGxvb2sgYXQgdGhlIGNoYXJ0IGFib3ZlIGFuZCBkZWNpZGUgd2hhdCBuZWVkcyB0byBjaGFuZ2UuJyxcbiAgICAgICAgZ2VzdHVyZTogJ3BvaW50JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsQ29uZmlnOiB7XG4gICAgICB3YXJtTGlnaHQ6IDQ1LFxuICAgICAgY29vbExpZ2h0OiA1NSxcbiAgICAgIHdhcm1HZWw6ICcjZmZhZDVjJyxcbiAgICAgIGNvb2xHZWw6ICcjOGNjOWZmJyxcbiAgICAgIHNldE1vZGU6ICdtaW5pbWFsaXN0JyxcbiAgICAgIHZpc2libGVSaWc6IHRydWUsXG4gICAgICBwcm9qZWN0ZWRTdGF0czogZmFsc2UsXG4gICAgICBibG9ja2luZ1NwcmVhZDogJ3NwcmVhZCcsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXJ0c19idWRnZXRfYnJlY2h0JyxcbiAgICBpbmRleDogMSxcbiAgICB0aXRsZTogJ1NjZW5lIDI6IEFydHMgQnVkZ2V0IFx1MjAxNCBCcmVjaHQgUmVtaXgnLFxuICAgIHN1YnRpdGxlOiAnQnJlYWsgdGhlIEZvdXJ0aCBXYWxsIHNvIHZpZXdlcnMgcXVlc3Rpb24gdGhlIHN5c3RlbScsXG4gICAgdGFyZ2V0UGhpbG9zb3BoeTogJ2JyZWNodCcsXG4gICAgYnJpZWY6XG4gICAgICAnU2FtZSBkZWJhdGVcdTIwMTRuZXcgcGhpbG9zb3BoeSEgVXNlIEJyZWNodFx1MjAxOXMgRXBpYyBUaGVhdGVyOiBjcmlzcCBjb29sIGxpZ2h0LCB2aXNpYmxlIGxpZ2h0IHJpZ3MsIG1pbmltYWxpc3QgcGxhY2FyZHMsIGdpYW50IHByb2plY3RlZCBzdGF0aXN0aWNzLCBhbmQgRGlyZWN0IEFkZHJlc3MgdG8gdGhlIGF1ZGllbmNlLicsXG4gICAgcmVhbFdvcmxkU2tpbGw6ICdDcml0aWNhbCBUaGlua2luZyAmIE1lZGlhIExpdGVyYWN5JyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1N0ZXBwaW5nIGJhY2sgZnJvbSBwdXJlIGVtb3Rpb24gbGV0cyB1cyBzcG90IGhpZGRlbiBydWxlcywgYnVkZ2V0cywgYW5kIHBvbGljaWVzIGJlaGluZCBldmVyeWRheSBjb25mbGljdHMuJyxcbiAgICBwcm9qZWN0ZWRTdGF0SGVhZGxpbmU6ICc2MiUgT0YgU0NIT09MUyBDVVQgQVJUUyBGSVJTVCcsXG4gICAgcHJvamVjdGVkU3RhdFN1YmxpbmU6ICdZRVQgQVJUUyBTVFVERU5UUyBTSE9XICsxOCUgRU5HQUdFTUVOVCcsXG4gICAgZWFzZWxQbGFjYXJkVGV4dDogJ1dITyBTRVRTIFRIRSBCVURHRVQ/JyxcbiAgICBhY3RpdmVBY3RvcnM6IFsnbWF5YScsICdsZW8nXSxcbiAgICBhY3RvclJvbGVzOiB7XG4gICAgICBtYXlhOiAnTWF5YSBcdTIwMjIgRHJhbWEgQ2x1YicsXG4gICAgICBsZW86ICdMZW8gXHUyMDIyIFRyZWFzdXJlcicsXG4gICAgICBqb3JkYW46ICdKb3JkYW4gXHUyMDIyIFJlcG9ydGVyJyxcbiAgICB9LFxuICAgIHJlYWxpc21TY3JpcHQ6IFtcbiAgICAgIHtcbiAgICAgICAgYWN0b3JJZDogJ21heWEnLFxuICAgICAgICB0ZXh0OiAnSXQganVzdCBodXJ0cyBzZWVpbmcgb3VyIHJlaGVhcnNhbCByb29tIHRyZWF0ZWQgbGlrZSBhbiBleHRyYSBsdXh1cnkuJyxcbiAgICAgICAgZ2VzdHVyZTogJ2FwcGVhbCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBhY3RvcklkOiAnbGVvJyxcbiAgICAgICAgdGV4dDogJ0kgc3RheWVkIHVwIHRpbGwgbWlkbmlnaHQgdHJ5aW5nIHRvIGJhbGFuY2UgdGhlIHNwcmVhZHNoZWV0LCBNYXlhLicsXG4gICAgICAgIGdlc3R1cmU6ICd0YWxrJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGFjdG9ySWQ6ICdtYXlhJyxcbiAgICAgICAgdGV4dDogJ01heWJlIHdlIGNhbiB0YWxrIHRvIHRoZSBwcmluY2lwYWwgdG9nZXRoZXIgYmVmb3JlIEZyaWRheVx1MjAxOXMgdm90ZS4nLFxuICAgICAgICBnZXN0dXJlOiAnYXBwZWFsJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBicmVjaHRTY3JpcHQ6IFtcbiAgICAgIHtcbiAgICAgICAgYWN0b3JJZDogJ21heWEnLFxuICAgICAgICB0ZXh0OiAnU3RvcCBhbmQgbG9vayBhdCB0aGUgbGlnaHRzIGFib3ZlIHVzXHUyMDE0dGhpcyBpc25cdTIwMTl0IGEgY296eSBkcmFtYSwgaXRcdTIwMTlzIGEgcHVibGljIGNob2ljZS4nLFxuICAgICAgICBnZXN0dXJlOiAncG9pbnQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgYWN0b3JJZDogJ2xlbycsXG4gICAgICAgIHRleHQ6ICdBdWRpZW5jZTogaWYgYSBzY2hvb2wgbXVzdCBjdXQgYXJ0IG9yIHRlY2gsIGlzIHRoZSBwcm9ibGVtIHRoZSBzdHVkZW50c1x1MjAxNG9yIHRoZSBmdW5kaW5nPycsXG4gICAgICAgIGdlc3R1cmU6ICdhcHBlYWwnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgYWN0b3JJZDogJ21heWEnLFxuICAgICAgICB0ZXh0OiAnUmVhZCB0aGUgc3RhdCBhYm92ZSBvdXIgaGVhZHMuIFdoYXQgd291bGQgeW91IHByb3Bvc2UgYXQgdGhlIG5leHQgc2Nob29sIGJvYXJkIG1lZXRpbmc/JyxcbiAgICAgICAgZ2VzdHVyZTogJ3BvaW50JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsQ29uZmlnOiB7XG4gICAgICB3YXJtTGlnaHQ6IDgwLFxuICAgICAgY29vbExpZ2h0OiAyMCxcbiAgICAgIHdhcm1HZWw6ICcjZmZhZDVjJyxcbiAgICAgIGNvb2xHZWw6ICcjOGNjOWZmJyxcbiAgICAgIHNldE1vZGU6ICdyZWFsaXNtJyxcbiAgICAgIHZpc2libGVSaWc6IGZhbHNlLFxuICAgICAgcHJvamVjdGVkU3RhdHM6IGZhbHNlLFxuICAgICAgYmxvY2tpbmdTcHJlYWQ6ICdpbnRpbWF0ZScsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAncGFya19iZW5jaF9icmVjaHQnLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnU2NlbmUgMzogVGhlIE5laWdoYm9yaG9vZCBQYXJrJyxcbiAgICBzdWJ0aXRsZTogJ1VzZSBFcGljIFRoZWF0ZXIgdG8gc3BhcmsgY29tbXVuaXR5IGNpdmljIGFjdGlvbicsXG4gICAgdGFyZ2V0UGhpbG9zb3BoeTogJ2JyZWNodCcsXG4gICAgYnJpZWY6XG4gICAgICAnVGhyZWUgbmVpZ2hib3JzIChNYXlhLCBMZW8sIGFuZCBKb3JkYW4pIGZhY2UgYSBwbGFuIHRvIHJlcGxhY2UgdGhlaXIgZnJlZSBwb2NrZXQgcGFyayB3aXRoIHBhaWQgcGFya2luZy4gU3RhZ2UgYSBib2xkIEJyZWNodGlhbiBzaG93Y2FzZSB3aXRoIGZhY3RzLCBleHBvc2VkIHJpZ3MsIGFuZCBkaXJlY3QgYXVkaWVuY2UgYXBwZWFsLicsXG4gICAgcmVhbFdvcmxkU2tpbGw6ICdDaXZpYyBBZHZvY2FjeSAmIERhdGEgU3Rvcnl0ZWxsaW5nJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0NvbWJpbmluZyBjbGVhciBwdWJsaWMgZGF0YSB3aXRoIGRpcmVjdCBxdWVzdGlvbnMgaW52aXRlcyBuZWlnaGJvcnMgdG8gYmVjb21lIGFjdGl2ZSBwcm9ibGVtLXNvbHZlcnMuJyxcbiAgICBwcm9qZWN0ZWRTdGF0SGVhZGxpbmU6ICcxIElOIDMgS0lEUyBMQUNLIEEgV0FMS0FCTEUgUEFSSycsXG4gICAgcHJvamVjdGVkU3RhdFN1YmxpbmU6ICdHUkVFTiBTUEFDRVMgQ09PTCBTVFJFRVRTIEJZIFVQIFRPIDdcdTAwQjBGJyxcbiAgICBlYXNlbFBsYWNhcmRUZXh0OiAnUFVCTElDIFNQQUNFIFZTLiBQUk9GSVQnLFxuICAgIGFjdGl2ZUFjdG9yczogWydtYXlhJywgJ2xlbycsICdqb3JkYW4nXSxcbiAgICBhY3RvclJvbGVzOiB7XG4gICAgICBtYXlhOiAnTWF5YSBcdTIwMjIgU3R1ZGVudCcsXG4gICAgICBsZW86ICdMZW8gXHUyMDIyIFNob3AgT3duZXInLFxuICAgICAgam9yZGFuOiAnSm9yZGFuIFx1MjAyMiBDaXR5IFBsYW5uZXInLFxuICAgIH0sXG4gICAgcmVhbGlzbVNjcmlwdDogW1xuICAgICAge1xuICAgICAgICBhY3RvcklkOiAnbWF5YScsXG4gICAgICAgIHRleHQ6ICdNeSBsaXR0bGUgYnJvdGhlciBsZWFybmVkIHRvIHJpZGUgaGlzIGJpa2Ugb24gdGhhdCBncmFzcyBwYXRoLicsXG4gICAgICAgIGdlc3R1cmU6ICdhcHBlYWwnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgYWN0b3JJZDogJ2xlbycsXG4gICAgICAgIHRleHQ6ICdNeSBjdXN0b21lcnMgY2lyY2xlIHRoZSBibG9jayBmb3IgdHdlbnR5IG1pbnV0ZXMgbG9va2luZyBmb3IgYSBzcG90LicsXG4gICAgICAgIGdlc3R1cmU6ICd0YWxrJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGFjdG9ySWQ6ICdqb3JkYW4nLFxuICAgICAgICB0ZXh0OiAnV2Ugb25seSBoYXZlIG9uZSBsb3QgbGVmdCBvbiBPYWsgU3RyZWV0LCBhbmQgZXZlcnlvbmUgd2FudHMgc29tZXRoaW5nIGRpZmZlcmVudC4nLFxuICAgICAgICBnZXN0dXJlOiAndGFsaycsXG4gICAgICB9LFxuICAgIF0sXG4gICAgYnJlY2h0U2NyaXB0OiBbXG4gICAgICB7XG4gICAgICAgIGFjdG9ySWQ6ICdqb3JkYW4nLFxuICAgICAgICB0ZXh0OiAnV2VsY29tZSB0byBPYWsgU3RyZWV0ISBXYXRjaCBjbG9zZWx5XHUyMDE0ZXZlcnkgbmVpZ2hib3IgaGFzIGEgdmFsaWQgbmVlZCwgYW5kIGEgcHJpY2UgdGFnLicsXG4gICAgICAgIGdlc3R1cmU6ICdhcHBlYWwnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgYWN0b3JJZDogJ21heWEnLFxuICAgICAgICB0ZXh0OiAnQ2hlY2sgdGhlIHByb2plY3Rpb246IG9uZSBpbiB0aHJlZSBraWRzIGhhcyBubyBzYWZlIHBhcmsgbmVhcmJ5LiBTaG91bGQgcGxheSBjb3N0IG1vbmV5PycsXG4gICAgICAgIGdlc3R1cmU6ICdwb2ludCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBhY3RvcklkOiAnbGVvJyxcbiAgICAgICAgdGV4dDogJ0F1ZGllbmNlLCBkb25cdTIwMTl0IHBpY2sgYSB2aWxsYWluXHUyMDE0ZGVzaWduIGEgYmV0dGVyIGNpdHkhIENvdWxkIHNoYXJlZCB0cmFuc2l0IHNhdmUgdGhlIHBhcms/JyxcbiAgICAgICAgZ2VzdHVyZTogJ2FwcGVhbCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5pdGlhbENvbmZpZzoge1xuICAgICAgd2FybUxpZ2h0OiA3NSxcbiAgICAgIGNvb2xMaWdodDogMjUsXG4gICAgICB3YXJtR2VsOiAnI2ZmYWQ1YycsXG4gICAgICBjb29sR2VsOiAnIzliZTJmZicsXG4gICAgICBzZXRNb2RlOiAncmVhbGlzbScsXG4gICAgICB2aXNpYmxlUmlnOiBmYWxzZSxcbiAgICAgIHByb2plY3RlZFN0YXRzOiBmYWxzZSxcbiAgICAgIGJsb2NraW5nU3ByZWFkOiAnaW50aW1hdGUnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZpcmFsX3J1bW9yX2R1YWwnLFxuICAgIGluZGV4OiAzLFxuICAgIHRpdGxlOiAnU2NlbmUgNDogVGhlIFZpcmFsIFJ1bW9yIChEdWFsIENvbnRyYXN0KScsXG4gICAgc3VidGl0bGU6ICdEaXJlY3QgQWN0IEEgKFJlYWxpc20pIHRoZW4gQWN0IEIgKEVwaWMgVGhlYXRlcikgc2lkZS1ieS1zaWRlIScsXG4gICAgdGFyZ2V0UGhpbG9zb3BoeTogJ3N0YW5pc2xhdnNraScsXG4gICAgaXNEdWFsQWN0OiB0cnVlLFxuICAgIGR1YWxBY3RQaGFzZTogJ0EnLFxuICAgIGJyaWVmOlxuICAgICAgJ0EgbWlzbGVhZGluZyBjbGlwIGFib3V0IGEgY2xhc3NtYXRlIGdvZXMgdmlyYWwuIEZpcnN0LCBkaXJlY3QgQWN0IEEgaW4gU3RhbmlzbGF2c2tpIFJlYWxpc20gdG8gc2hvdyB0aGUgaHVtYW4gaHVydFx1MjAxNHRoZW4geW91XHUyMDE5bGwgaW1tZWRpYXRlbHkgcmVzdGFnZSBBY3QgQiBpbiBCcmVjaHRpYW4gc3R5bGUgdG8gZXhwb3NlIGhvdyBhbGdvcml0aG1zIHNwcmVhZCBydW1vcnMuJyxcbiAgICByZWFsV29ybGRTa2lsbDogJ0RpZ2l0YWwgQ2l0aXplbnNoaXAgJiBQZXJzcGVjdGl2ZScsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdHcmVhdCBjb21tdW5pY2F0b3JzIGtub3cgd2hlbiB0byB6b29tIGluIGZvciBodW1hbiBlbXBhdGh5IChSZWFsaXNtKSBhbmQgd2hlbiB0byB6b29tIG91dCB0byBxdWVzdGlvbiBtZWRpYSBzeXN0ZW1zIChFcGljIFRoZWF0ZXIpLicsXG4gICAgcHJvamVjdGVkU3RhdEhlYWRsaW5lOiAnRkFMU0UgUE9TVFMgU1BSRUFEIDZYIEZBU1RFUicsXG4gICAgcHJvamVjdGVkU3RhdFN1YmxpbmU6ICdPVVRSQUdFIENMSUNLUyBEUklWRSBWSVJBTCBGRUVEUycsXG4gICAgZWFzZWxQbGFjYXJkVGV4dDogJ0FDVCBCOiBXSE8gQU1QTElGSUVEIElUPycsXG4gICAgYWN0aXZlQWN0b3JzOiBbJ21heWEnLCAnbGVvJywgJ2pvcmRhbiddLFxuICAgIGFjdG9yUm9sZXM6IHtcbiAgICAgIG1heWE6ICdNYXlhIFx1MjAyMiBUYXJnZXQgb2YgUnVtb3InLFxuICAgICAgbGVvOiAnTGVvIFx1MjAyMiBSZXBvc3RlcicsXG4gICAgICBqb3JkYW46ICdKb3JkYW4gXHUyMDIyIE1vZGVyYXRvcicsXG4gICAgfSxcbiAgICByZWFsaXNtU2NyaXB0OiBbXG4gICAgICB7XG4gICAgICAgIGFjdG9ySWQ6ICdtYXlhJyxcbiAgICAgICAgdGV4dDogJ0V2ZXJ5b25lIHN0YXJlZCBhdCBtZSBpbiB0aGUgaGFsbHdheSB0b2RheSwgTGVvLiBZb3UgZGlkblx1MjAxOXQgZXZlbiBhc2sgaWYgaXQgd2FzIHRydWUuJyxcbiAgICAgICAgZ2VzdHVyZTogJ2FwcGVhbCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBhY3RvcklkOiAnbGVvJyxcbiAgICAgICAgdGV4dDogJ0kgdGhvdWdodCBpdCB3YXMganVzdCBhIGpva2UgcG9zdFx1MjAyNiBJIGRpZG5cdTIwMTl0IHRoaW5rIHR3byBodW5kcmVkIHBlb3BsZSB3b3VsZCBzaGFyZSBpdC4nLFxuICAgICAgICBnZXN0dXJlOiAndGFsaycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBhY3RvcklkOiAnam9yZGFuJyxcbiAgICAgICAgdGV4dDogJ0l0XHUyMDE5cyBhbHJlYWR5IGluIHRocmVlIGdyb3VwIGNoYXRzLiBXZSBuZWVkIHRvIGZpeCB0aGlzIHJpZ2h0IG5vdy4nLFxuICAgICAgICBnZXN0dXJlOiAnYXBwZWFsJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBicmVjaHRTY3JpcHQ6IFtcbiAgICAgIHtcbiAgICAgICAgYWN0b3JJZDogJ2pvcmRhbicsXG4gICAgICAgIHRleHQ6ICdGcmVlemUgdGhlIHNjZW5lISBMb29rIGFib3ZlIHVzXHUyMDE0d2h5IGRpZCBhIGZha2UgY2xpcCBiZWF0IHRoZSB0cnV0aCBieSBzaXggdG8gb25lPycsXG4gICAgICAgIGdlc3R1cmU6ICdwb2ludCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBhY3RvcklkOiAnbWF5YScsXG4gICAgICAgIHRleHQ6ICdZb3UgZmVsdCBteSBodXJ0IGluIEFjdCBBLiBOb3cgc3RlcCBiYWNrOiB3aG8gcHJvZml0cyB3aGVuIHlvdSBoaXQgU2hhcmUgd2l0aG91dCBjaGVja2luZz8nLFxuICAgICAgICBnZXN0dXJlOiAnYXBwZWFsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGFjdG9ySWQ6ICdsZW8nLFxuICAgICAgICB0ZXh0OiAnQXVkaWVuY2UsIHlvdXIgdGh1bWIgaXMgYSBzcG90bGlnaHQgdG9vLiBQYXVzZSwgdmVyaWZ5LCBhbmQgYnJlYWsgdGhlIHZpcmFsIGxvb3AhJyxcbiAgICAgICAgZ2VzdHVyZTogJ3BvaW50JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsQ29uZmlnOiB7XG4gICAgICB3YXJtTGlnaHQ6IDUwLFxuICAgICAgY29vbExpZ2h0OiA1MCxcbiAgICAgIHdhcm1HZWw6ICcjZmZhZDVjJyxcbiAgICAgIGNvb2xHZWw6ICcjOGNjOWZmJyxcbiAgICAgIHNldE1vZGU6ICdyZWFsaXNtJyxcbiAgICAgIHZpc2libGVSaWc6IGZhbHNlLFxuICAgICAgcHJvamVjdGVkU3RhdHM6IGZhbHNlLFxuICAgICAgYmxvY2tpbmdTcHJlYWQ6ICdiYWxhbmNlZCcsXG4gICAgfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVN0YWdpbmcoXG4gIGNvbmZpZzogU3RhZ2VDb25maWcsXG4gIHRhcmdldDogUGhpbG9zb3BoeSxcbiAgc2NlbmFyaW86IFNjZW5hcmlvXG4pOiBFdmFsdWF0aW9uUmVzdWx0IHtcbiAgY29uc3QgYWN0aXZlQWN0b3JzID0gY29uZmlnLmFjdG9ycy5maWx0ZXIoKGEpID0+IGEuYWN0aXZlKTtcbiAgY29uc3QgZGlyZWN0Q291bnQgPSBhY3RpdmVBY3RvcnMuZmlsdGVyKChhKSA9PiBhLmZhY2luZyA9PT0gJ2F1ZGllbmNlJykubGVuZ3RoO1xuICBjb25zdCBwYXJ0bmVyQ291bnQgPSBhY3RpdmVBY3RvcnMubGVuZ3RoIC0gZGlyZWN0Q291bnQ7XG4gIGNvbnN0IGRpcmVjdFJhdGlvID0gYWN0aXZlQWN0b3JzLmxlbmd0aCA+IDAgPyBkaXJlY3RDb3VudCAvIGFjdGl2ZUFjdG9ycy5sZW5ndGggOiAwO1xuXG4gIC8vIDEuIExpZ2h0aW5nIFNjb3JlICgwLi4xMDApXG4gIGxldCBsaWdodGluZ1Njb3JlID0gMDtcbiAgaWYgKHRhcmdldCA9PT0gJ3N0YW5pc2xhdnNraScpIHtcbiAgICAvLyBXYW50cyB3YXJtIGxpZ2h0IGRvbWluYW50ICg+PSA2NSksIGNvb2wgbGlnaHQgc29mdCAoPD0gNDUpXG4gICAgY29uc3Qgd2FybUZpdCA9IE1hdGgubWluKDEsIGNvbmZpZy53YXJtTGlnaHQgLyA3MCk7XG4gICAgY29uc3QgY29vbFBlbmFsdHkgPSBNYXRoLm1heCgwLCAoY29uZmlnLmNvb2xMaWdodCAtIDQwKSAvIDYwKTtcbiAgICBsaWdodGluZ1Njb3JlID0gTWF0aC5yb3VuZChNYXRoLm1heCgxNSwgTWF0aC5taW4oMTAwLCAod2FybUZpdCAqIDAuNzggKyAoMSAtIGNvb2xQZW5hbHR5KSAqIDAuMjIpICogMTAwKSkpO1xuICB9IGVsc2Uge1xuICAgIC8vIEJyZWNodCB3YW50cyBjcmlzcCBjb29sL3N0YXJrIGxpZ2h0IGRvbWluYW50ICg+PSA2NSksIHdhcm0gbGlnaHQgbG93ZXIgb3IgYmFsYW5jZWQgaGlnaC1jb250cmFzdFxuICAgIGNvbnN0IGNvb2xGaXQgPSBNYXRoLm1pbigxLCBjb25maWcuY29vbExpZ2h0IC8gNzApO1xuICAgIGNvbnN0IHN0YXJrQm9udXMgPSBjb25maWcud2FybUxpZ2h0IDw9IDQ1ID8gMSA6IE1hdGgubWF4KDAuMjUsIDEgLSAoY29uZmlnLndhcm1MaWdodCAtIDQ1KSAvIDcwKTtcbiAgICBsaWdodGluZ1Njb3JlID0gTWF0aC5yb3VuZChNYXRoLm1heCgxNSwgTWF0aC5taW4oMTAwLCAoY29vbEZpdCAqIDAuNzUgKyBzdGFya0JvbnVzICogMC4yNSkgKiAxMDApKSk7XG4gIH1cblxuICAvLyAyLiBTZXQgJiBQbGFjYXJkcyBTY29yZSAoMC4uMTAwKVxuICBsZXQgc2V0U2NvcmUgPSAwO1xuICBpZiAodGFyZ2V0ID09PSAnc3RhbmlzbGF2c2tpJykge1xuICAgIGlmIChjb25maWcuc2V0TW9kZSA9PT0gJ3JlYWxpc20nKSBzZXRTY29yZSArPSA1MDtcbiAgICBpZiAoIWNvbmZpZy52aXNpYmxlUmlnKSBzZXRTY29yZSArPSAyNTtcbiAgICBpZiAoIWNvbmZpZy5wcm9qZWN0ZWRTdGF0cykgc2V0U2NvcmUgKz0gMjU7XG4gIH0gZWxzZSB7XG4gICAgaWYgKGNvbmZpZy5zZXRNb2RlID09PSAnbWluaW1hbGlzdCcpIHNldFNjb3JlICs9IDQwO1xuICAgIGlmIChjb25maWcudmlzaWJsZVJpZykgc2V0U2NvcmUgKz0gMzA7XG4gICAgaWYgKGNvbmZpZy5wcm9qZWN0ZWRTdGF0cykgc2V0U2NvcmUgKz0gMzA7XG4gIH1cblxuICAvLyAzLiBCbG9ja2luZyBTY29yZSAoMC4uMTAwKVxuICBsZXQgYmxvY2tpbmdTY29yZSA9IDA7XG4gIGlmICh0YXJnZXQgPT09ICdzdGFuaXNsYXZza2knKSB7XG4gICAgY29uc3QgZmFjaW5nUHRzID0gTWF0aC5yb3VuZCgoMSAtIGRpcmVjdFJhdGlvKSAqIDc1KTtcbiAgICBjb25zdCBzcHJlYWRQdHMgPSBjb25maWcuYmxvY2tpbmdTcHJlYWQgPT09ICdpbnRpbWF0ZScgPyAyNSA6IGNvbmZpZy5ibG9ja2luZ1NwcmVhZCA9PT0gJ2JhbGFuY2VkJyA/IDE4IDogODtcbiAgICBibG9ja2luZ1Njb3JlID0gZmFjaW5nUHRzICsgc3ByZWFkUHRzO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGZhY2luZ1B0cyA9IE1hdGgucm91bmQoZGlyZWN0UmF0aW8gKiA3NSk7XG4gICAgY29uc3Qgc3ByZWFkUHRzID0gY29uZmlnLmJsb2NraW5nU3ByZWFkID09PSAnc3ByZWFkJyA/IDI1IDogY29uZmlnLmJsb2NraW5nU3ByZWFkID09PSAnYmFsYW5jZWQnID8gMTggOiA4O1xuICAgIGJsb2NraW5nU2NvcmUgPSBmYWNpbmdQdHMgKyBzcHJlYWRQdHM7XG4gIH1cblxuICBjb25zdCB0b3RhbFNjb3JlID0gTWF0aC5yb3VuZChsaWdodGluZ1Njb3JlICogMC4zNCArIHNldFNjb3JlICogMC4zNCArIGJsb2NraW5nU2NvcmUgKiAwLjMyKTtcbiAgY29uc3QgbWF0Y2hlZFRhcmdldCA9IHRvdGFsU2NvcmUgPj0gNzI7XG5cbiAgLy8gRGV0ZXJtaW5lIHdoaWNoIHN0eWxlIHRoZSBzdGFnaW5nIGFjdHVhbGx5IGZlbHQgY2xvc2VyIHRvXG4gIGNvbnN0IHJlYWxpc21JbmRleCA9XG4gICAgKGNvbmZpZy53YXJtTGlnaHQgPiBjb25maWcuY29vbExpZ2h0ID8gMSA6IDApICtcbiAgICAoY29uZmlnLnNldE1vZGUgPT09ICdyZWFsaXNtJyA/IDEgOiAwKSArXG4gICAgKCFjb25maWcucHJvamVjdGVkU3RhdHMgPyAxIDogMCkgK1xuICAgIChwYXJ0bmVyQ291bnQgPj0gZGlyZWN0Q291bnQgPyAxIDogMCk7XG4gIGNvbnN0IGRvbWluYW50U3R5bGU6IFBoaWxvc29waHkgPSByZWFsaXNtSW5kZXggPj0gMiA/ICdzdGFuaXNsYXZza2knIDogJ2JyZWNodCc7XG5cbiAgY29uc3QgdGlwczogc3RyaW5nW10gPSBbXTtcbiAgaWYgKHRhcmdldCA9PT0gJ3N0YW5pc2xhdnNraScpIHtcbiAgICBpZiAobGlnaHRpbmdTY29yZSA8IDc1KSB0aXBzLnB1c2goJ1JhaXNlIHRoZSBXYXJtIHNwb3RsaWdodCBnZWwgYW5kIGRpYWwgYmFjayB0aGUgQ29vbCBsaWdodCBmb3IgbmF0dXJhbCBlbW90aW9uYWwgd2FybXRoLicpO1xuICAgIGlmIChjb25maWcuc2V0TW9kZSAhPT0gJ3JlYWxpc20nKSB0aXBzLnB1c2goJ1N3aXRjaCB0byB0aGUgUmVhbGlzdGljIFNldCBzbyB0aGUgcm9vbSBmZWVscyBsaXZlZC1pbiBhbmQgYmVsaWV2YWJsZS4nKTtcbiAgICBpZiAoY29uZmlnLnZpc2libGVSaWcgfHwgY29uZmlnLnByb2plY3RlZFN0YXRzKSB0aXBzLnB1c2goJ0hpZGUgdGhlIE92ZXJoZWFkIExpZ2h0IFJpZyBhbmQgUHJvamVjdGVkIFN0YXRzIHNvIG5vdGhpbmcgYnJlYWtzIHRoZSBGb3VydGggV2FsbC4nKTtcbiAgICBpZiAoZGlyZWN0Q291bnQgPiAwKSB0aXBzLnB1c2goJ1R1cm4gYWxsIGFjdG9ycyB0byBGYWNlIFBhcnRuZXIgc28gdGhleSBzdGF5IGltbWVyc2VkIGluIGNoYXJhY3Rlci4nKTtcbiAgfSBlbHNlIHtcbiAgICBpZiAobGlnaHRpbmdTY29yZSA8IDc1KSB0aXBzLnB1c2goJ0Jvb3N0IHRoZSBDb29sIHNwb3RsaWdodCBmb3IgY3Jpc3AsIGFuYWx5dGljYWwgQnJlY2h0aWFuIGNsYXJpdHkuJyk7XG4gICAgaWYgKGNvbmZpZy5zZXRNb2RlICE9PSAnbWluaW1hbGlzdCcpIHRpcHMucHVzaCgnU3dpdGNoIHRvIE1pbmltYWxpc3QgKyBQbGFjYXJkcyBzbyB0aGUgYXVkaWVuY2UgZm9jdXNlcyBvbiBpZGVhcywgbm90IGNvenkgZnVybml0dXJlLicpO1xuICAgIGlmICghY29uZmlnLnZpc2libGVSaWcpIHRpcHMucHVzaCgnRXhwb3NlIHRoZSBWaXNpYmxlIExpZ2h0IFJpZyB0byByZW1pbmQgdmlld2VycyB0aGV5IGFyZSBpbiBhIHRoZWF0ZXIuJyk7XG4gICAgaWYgKCFjb25maWcucHJvamVjdGVkU3RhdHMpIHRpcHMucHVzaCgnVHVybiBvbiBQcm9qZWN0ZWQgU3RhdHMgdG8gZGlzcGxheSByZWFsLXdvcmxkIHNvY2lhbCBmYWN0cyBhYm92ZSB0aGUgYWN0b3JzLicpO1xuICAgIGlmIChkaXJlY3RDb3VudCA8IGFjdGl2ZUFjdG9ycy5sZW5ndGgpIHRpcHMucHVzaCgnU2V0IGFjdG9ycyB0byBEaXJlY3QgQWRkcmVzcyBzbyB0aGV5IHNwZWFrIHN0cmFpZ2h0IHRvIHRoZSBhdWRpZW5jZSEnKTtcbiAgfVxuXG4gIGlmICh0aXBzLmxlbmd0aCA9PT0gMCkge1xuICAgIHRpcHMucHVzaChcbiAgICAgIHRhcmdldCA9PT0gJ3N0YW5pc2xhdnNraSdcbiAgICAgICAgPyAnTWFzdGVyZnVsIEZvdXJ0aCBXYWxsIGNyYWZ0ISBFdmVyeSBjdWUgcHVsbGVkIHRoZSBhdWRpZW5jZSBkZWVwZXIgaW50byB0aGUgY2hhcmFjdGVyc1x1MjAxOSBzaG9lcy4nXG4gICAgICAgIDogJ1NoYXJwIEVwaWMgVGhlYXRlciBkaXJlY3RpbmchIFlvdXIgc3RhZ2luZyB0dXJuZWQgcGFzc2l2ZSB2aWV3ZXJzIGludG8gYWN0aXZlIHRoaW5rZXJzLidcbiAgICApO1xuICB9XG5cbiAgY29uc3QgaGVhZGxpbmUgPSBtYXRjaGVkVGFyZ2V0XG4gICAgPyB0YXJnZXQgPT09ICdzdGFuaXNsYXZza2knXG4gICAgICA/ICdTdGFuZGluZyBPdmF0aW9uIFx1MjAxNCBEZWVwIFJlYWxpc20hJ1xuICAgICAgOiAnRWxlY3RyaWMgRGViYXRlIFx1MjAxNCBQdXJlIEJyZWNodCEnXG4gICAgOiAnTWl4ZWQgT3BlbmluZyBOaWdodCBcdTIwMTQgQWxtb3N0IFRoZXJlISc7XG5cbiAgY29uc3Qgc3VtbWFyeSA9IG1hdGNoZWRUYXJnZXRcbiAgICA/IHRhcmdldCA9PT0gJ3N0YW5pc2xhdnNraSdcbiAgICAgID8gYFlvdXIgd2FybSBwb29scyBvZiBsaWdodCwgcmVhbGlzdGljIHNldCwgYW5kIG5hdHVyYWwgYmxvY2tpbmcgc2VhbGVkIHRoZSBGb3VydGggV2FsbC4gVmlld2VycyBmZWx0IGV2ZXJ5IHdvcmQgb2YgXCIke3NjZW5hcmlvLnRpdGxlfVwiLmBcbiAgICAgIDogYFlvdXIgc3RhcmsgbGlnaHRpbmcsIGV4cG9zZWQgcmlnLCBwcm9qZWN0ZWQgc3RhdGlzdGljcywgYW5kIGRpcmVjdCBhZGRyZXNzIGJyb2tlIHRoZSBpbGx1c2lvbiBhbmQgc3BhcmtlZCByZWFsIGNyaXRpY2FsIGRpc2N1c3Npb24hYFxuICAgIDogYFlvdXIgc3RhZ2luZyBibGVuZGVkIGJvdGggcGhpbG9zb3BoaWVzLiBDaGVjayB0aGUgZmVlZGJhY2sgYmFycyBiZWxvdyB0byB0dW5lIGxpZ2h0aW5nLCBzZXQsIG9yIGJsb2NraW5nIGNsb3NlciB0byAke1xuICAgICAgICB0YXJnZXQgPT09ICdzdGFuaXNsYXZza2knID8gJ1N0YW5pc2xhdnNraSBSZWFsaXNtJyA6ICdCcmVjaHRpYW4gRXBpYyBUaGVhdGVyJ1xuICAgICAgfS5gO1xuXG4gIC8vIEdlbmVyYXRlIGR5bmFtaWMgc29jaWFsLW1lZGlhLXN0eWxlIGF1ZGllbmNlIHJldmlldyBmZWVkIHJlYWN0aW5nIHRvIGV4YWN0IGNob2ljZXNcbiAgY29uc3QgcmV2aWV3czogUmV2aWV3UG9zdFtdID0gW107XG5cbiAgaWYgKHRhcmdldCA9PT0gJ3N0YW5pc2xhdnNraScpIHtcbiAgICByZXZpZXdzLnB1c2goe1xuICAgICAgaGFuZGxlOiAnQERyYW1hS2lkX1NhbScsXG4gICAgICBkaXNwbGF5TmFtZTogJ1NhbSBSLicsXG4gICAgICByb2xlVGFnOiAnOHRoIEdyYWRlIFRoZWF0ZXIgRmFuJyxcbiAgICAgIGF2YXRhckNvbG9yOiAnI2M5NTY0ZScsXG4gICAgICBhdmF0YXJJbml0aWFsczogJ1NSJyxcbiAgICAgIHNlbnRpbWVudDogbGlnaHRpbmdTY29yZSA+PSA3NSA/ICdwb3NpdGl2ZScgOiAnbWl4ZWQnLFxuICAgICAgdGV4dDpcbiAgICAgICAgbGlnaHRpbmdTY29yZSA+PSA3NVxuICAgICAgICAgID8gJ1RoYXQgd2FybSBhbWJlciBzcG90bGlnaHQgbWFkZSBpdCBmZWVsIGxpa2UgSSB3YXMgZWF2ZXNkcm9wcGluZyBvbiBhIHJlYWwgcm9vbSEgVG90YWwgZ29vc2VidW1wcy4nXG4gICAgICAgICAgOiAnVGhlIGNvb2wgY2xpbmljYWwgbGlnaHRpbmcgZmVsdCBhIGxpdHRsZSBsaWtlIGEgc2NpZW5jZSBsYWJcdTIwMTRJIHdhbnRlZCB3YXJtZXIgbGlnaHQgdG8gZmVlbCB0aGUgY2hhcmFjdGVyc1x1MjAxOSBlbW90aW9ucy4nLFxuICAgICAgbGlrZXM6IGxpZ2h0aW5nU2NvcmUgPj0gNzUgPyA0OCA6IDE0LFxuICAgICAgdGFnOiBsaWdodGluZ1Njb3JlID49IDc1ID8gJyNXYXJtUmVhbGlzbScgOiAnI0xpZ2h0aW5nTW9vZCcsXG4gICAgfSk7XG5cbiAgICByZXZpZXdzLnB1c2goe1xuICAgICAgaGFuZGxlOiAnQFBhcmVudF9FbGVuYScsXG4gICAgICBkaXNwbGF5TmFtZTogJ0VsZW5hIE0uJyxcbiAgICAgIHJvbGVUYWc6ICdQYXJlbnQgaW4gUm93IDMnLFxuICAgICAgYXZhdGFyQ29sb3I6ICcjNGM4Yzc4JyxcbiAgICAgIGF2YXRhckluaXRpYWxzOiAnRU0nLFxuICAgICAgc2VudGltZW50OiAhY29uZmlnLnByb2plY3RlZFN0YXRzICYmIGNvbmZpZy5zZXRNb2RlID09PSAncmVhbGlzbScgPyAncG9zaXRpdmUnIDogJ2NyaXRpY2FsJyxcbiAgICAgIHRleHQ6XG4gICAgICAgICFjb25maWcucHJvamVjdGVkU3RhdHMgJiYgY29uZmlnLnNldE1vZGUgPT09ICdyZWFsaXNtJ1xuICAgICAgICAgID8gJ1RoZSB0YWJsZSwgbGFtcCwgYW5kIG5hdHVyYWwgY29udmVyc2F0aW9uIGhhZCBtZSBjb21wbGV0ZWx5IGltbWVyc2VkLiBNeSBraWQgYW5kIEkgdGFsa2VkIGFib3V0IGVtcGF0aHkgdGhlIHdob2xlIGRyaXZlIGhvbWUhJ1xuICAgICAgICAgIDogY29uZmlnLnByb2plY3RlZFN0YXRzXG4gICAgICAgICAgICA/ICdXaG9hXHUyMDE0SSB3YXMgdG90YWxseSBhYnNvcmJlZCBpbiB0aGUgc3RvcnkgdW50aWwgdGhhdCBnaWFudCBwcm9qZWN0ZWQgc3RhdCBwb3BwZWQgdXAgYWJvdmUgdGhlaXIgaGVhZHMhIEl0IGJyb2tlIHRoZSBzcGVsbCEnXG4gICAgICAgICAgICA6ICdUaGUgYmFyZSBtaW5pbWFsaXN0IGNyYXRlcyBmZWx0IG1vcmUgbGlrZSBhbiBleHBlcmltZW50IHRoYW4gYSByZWFsIHNjaG9vbCByb29tLicsXG4gICAgICBsaWtlczogIWNvbmZpZy5wcm9qZWN0ZWRTdGF0cyAmJiBjb25maWcuc2V0TW9kZSA9PT0gJ3JlYWxpc20nID8gNjIgOiAxOSxcbiAgICAgIHRhZzogIWNvbmZpZy5wcm9qZWN0ZWRTdGF0cyA/ICcjRm91cnRoV2FsbEludGFjdCcgOiAnI1NwZWxsQnJva2VuJyxcbiAgICB9KTtcblxuICAgIHJldmlld3MucHVzaCh7XG4gICAgICBoYW5kbGU6ICdAU3RhZ2VDcml0aWNfTW8nLFxuICAgICAgZGlzcGxheU5hbWU6ICdNbyBDaGVuJyxcbiAgICAgIHJvbGVUYWc6ICdZb3V0aCBBcnRzIEJsb2dnZXInLFxuICAgICAgYXZhdGFyQ29sb3I6ICcjZDQ5YTNhJyxcbiAgICAgIGF2YXRhckluaXRpYWxzOiAnTUMnLFxuICAgICAgc2VudGltZW50OiBkaXJlY3RDb3VudCA9PT0gMCA/ICdwb3NpdGl2ZScgOiAnbWl4ZWQnLFxuICAgICAgdGV4dDpcbiAgICAgICAgZGlyZWN0Q291bnQgPT09IDBcbiAgICAgICAgICA/ICdUZXh0LWJvb2sgU3RhbmlzbGF2c2tpIGJsb2NraW5nISBLZWVwaW5nIHRoZSBhY3RvcnMgbG9ja2VkIGluIGV5ZSBjb250YWN0IG1hZGUgZXZlcnkgcGF1c2UgZmVlbCBwYWluZnVsbHkgcmVhbC4nXG4gICAgICAgICAgOiAnV2hlbiBhbiBhY3RvciBzdWRkZW5seSB0dXJuZWQgYW5kIHN0YXJlZCByaWdodCBhdCB0aGUgYXVkaWVuY2UsIGl0IHNoYXR0ZXJlZCB0aGUgaW52aXNpYmxlIEZvdXJ0aCBXYWxsIScsXG4gICAgICBsaWtlczogZGlyZWN0Q291bnQgPT09IDAgPyA1NCA6IDIxLFxuICAgICAgdGFnOiBkaXJlY3RDb3VudCA9PT0gMCA/ICcjU3RhbmlzbGF2c2tpJyA6ICcjRGlyZWN0QWRkcmVzc0FsZXJ0JyxcbiAgICB9KTtcbiAgfSBlbHNlIHtcbiAgICByZXZpZXdzLnB1c2goe1xuICAgICAgaGFuZGxlOiAnQENpdmljVGVlbl9ab2UnLFxuICAgICAgZGlzcGxheU5hbWU6ICdab2UgSy4nLFxuICAgICAgcm9sZVRhZzogJ1N0dWRlbnQgQ291bmNpbCBSZXAnLFxuICAgICAgYXZhdGFyQ29sb3I6ICcjM2I4MmI4JyxcbiAgICAgIGF2YXRhckluaXRpYWxzOiAnWksnLFxuICAgICAgc2VudGltZW50OiBjb25maWcucHJvamVjdGVkU3RhdHMgPyAncG9zaXRpdmUnIDogJ2NyaXRpY2FsJyxcbiAgICAgIHRleHQ6XG4gICAgICAgIGNvbmZpZy5wcm9qZWN0ZWRTdGF0c1xuICAgICAgICAgID8gYFNlZWluZyBcIiR7c2NlbmFyaW8ucHJvamVjdGVkU3RhdEhlYWRsaW5lfVwiIHByb2plY3RlZCBnaWFudCBhYm92ZSB0aGUgYWN0b3JzIGhpdCBoYXJkISBOb3cgSSB3YW50IHRvIHJlc2VhcmNoIG91ciByZWFsIGNpdHkgYnVkZ2V0LmBcbiAgICAgICAgICA6ICdUaGUgZGlhbG9ndWUgd2FzIGludGVyZXN0aW5nLCBidXQgYWRkaW5nIGEgZ2lhbnQgcHJvamVjdGVkIHNvY2lhbCBzdGF0aXN0aWMgYWJvdmUgdGhlIGFjdG9ycyB3b3VsZCByZWFsbHkgY29ubmVjdCBpdCB0byByZWFsIGxpZmUhJyxcbiAgICAgIGxpa2VzOiBjb25maWcucHJvamVjdGVkU3RhdHMgPyA3MSA6IDE4LFxuICAgICAgdGFnOiBjb25maWcucHJvamVjdGVkU3RhdHMgPyAnI0ZhY3RzT25TdGFnZScgOiAnI05lZWRzUGxhY2FyZHMnLFxuICAgIH0pO1xuXG4gICAgcmV2aWV3cy5wdXNoKHtcbiAgICAgIGhhbmRsZTogJ0BUZWNoQ3Jld19LYWknLFxuICAgICAgZGlzcGxheU5hbWU6ICdLYWkgVC4nLFxuICAgICAgcm9sZVRhZzogJ0xpZ2h0aW5nIERlc2lnbmVyJyxcbiAgICAgIGF2YXRhckNvbG9yOiAnIzdhNjNiOCcsXG4gICAgICBhdmF0YXJJbml0aWFsczogJ0tUJyxcbiAgICAgIHNlbnRpbWVudDogY29uZmlnLnZpc2libGVSaWcgJiYgbGlnaHRpbmdTY29yZSA+PSA3NSA/ICdwb3NpdGl2ZScgOiAnbWl4ZWQnLFxuICAgICAgdGV4dDpcbiAgICAgICAgY29uZmlnLnZpc2libGVSaWcgJiYgbGlnaHRpbmdTY29yZSA+PSA3NVxuICAgICAgICAgID8gJ0xvdmUgc2VlaW5nIHRoZSBiYXJlIG92ZXJoZWFkIGxpZ2h0IHJpZyBhbmQgY3Jpc3AgY29vbCBiZWFtcyEgQnJlY2h0IHdvdWxkIGNoZWVyXHUyMDE0bm8gaGlkaW5nIGhvdyB0aGUgdGhlYXRlciBtYWdpYyB3b3Jrcy4nXG4gICAgICAgICAgOiAhY29uZmlnLnZpc2libGVSaWdcbiAgICAgICAgICAgID8gJ0ZvciBFcGljIFRoZWF0ZXIsIHRyeSBsb3dlcmluZy9leHBvc2luZyB0aGUgb3ZlcmhlYWQgbGlnaHQgcmlnIHNvIHRoZSBhdWRpZW5jZSByZW1lbWJlcnMgdGhleVx1MjAxOXJlIGluIGEgdGhlYXRlciEnXG4gICAgICAgICAgICA6ICdUaGUgbGlnaHRpbmcgZmVsdCBhIGJpdCB0b28gY296eSBhbmQgd2FybVx1MjAxNGNyYW5rIHVwIHRoZSBDb29sIHNwb3RsaWdodCBmb3IgdGhhdCBzaGFycCBCcmVjaHRpYW4gZWRnZS4nLFxuICAgICAgbGlrZXM6IGNvbmZpZy52aXNpYmxlUmlnICYmIGxpZ2h0aW5nU2NvcmUgPj0gNzUgPyA1OSA6IDE2LFxuICAgICAgdGFnOiAnI1Zpc2libGVSaWcnLFxuICAgIH0pO1xuXG4gICAgcmV2aWV3cy5wdXNoKHtcbiAgICAgIGhhbmRsZTogJ0BQYXJlbnRfTWFyY3VzJyxcbiAgICAgIGRpc3BsYXlOYW1lOiAnTWFyY3VzIEQuJyxcbiAgICAgIHJvbGVUYWc6ICdDb21tdW5pdHkgUGFyZW50JyxcbiAgICAgIGF2YXRhckNvbG9yOiAnIzJkOTM4NycsXG4gICAgICBhdmF0YXJJbml0aWFsczogJ01EJyxcbiAgICAgIHNlbnRpbWVudDogZGlyZWN0Q291bnQgPT09IGFjdGl2ZUFjdG9ycy5sZW5ndGggPyAncG9zaXRpdmUnIDogJ21peGVkJyxcbiAgICAgIHRleHQ6XG4gICAgICAgIGRpcmVjdENvdW50ID09PSBhY3RpdmVBY3RvcnMubGVuZ3RoXG4gICAgICAgICAgPyAnV2hlbiB0aGUgYWN0b3JzIHR1cm5lZCBzdHJhaWdodCB0b3dhcmQgdXMgYW5kIGFza2VkIHdoYXQgV0Ugd291bGQgdm90ZSBmb3IsIHRoZSB3aG9sZSByb3cgc3RhcnRlZCBkZWJhdGluZyEgUHVyZSBBbGllbmF0aW9uIGVmZmVjdC4nXG4gICAgICAgICAgOiAnSGF2ZSB0aGUgYWN0b3JzIHR1cm4gdG93YXJkIHRoZSBhdWRpZW5jZSAoRGlyZWN0IEFkZHJlc3MpIHNvIHdlIGZlZWwgY2hhbGxlbmdlZCB0byB0aGluaywgbm90IGp1c3Qgd2F0Y2ggcXVpZXRseSEnLFxuICAgICAgbGlrZXM6IGRpcmVjdENvdW50ID09PSBhY3RpdmVBY3RvcnMubGVuZ3RoID8gNjQgOiAyMixcbiAgICAgIHRhZzogJyNFcGljVGhlYXRlcicsXG4gICAgfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHRvdGFsU2NvcmUsXG4gICAgbGlnaHRpbmdTY29yZSxcbiAgICBzZXRTY29yZSxcbiAgICBibG9ja2luZ1Njb3JlLFxuICAgIGRvbWluYW50U3R5bGUsXG4gICAgbWF0Y2hlZFRhcmdldCxcbiAgICBoZWFkbGluZSxcbiAgICBzdW1tYXJ5LFxuICAgIHRpcHMsXG4gICAgcmV2aWV3cyxcbiAgfTtcbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBPcmJpdENvbnRyb2xzIH0gZnJvbSAndGhyZWUvYWRkb25zL2NvbnRyb2xzL09yYml0Q29udHJvbHMuanMnO1xuaW1wb3J0IHsgR0xURkxvYWRlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9sb2FkZXJzL0dMVEZMb2FkZXIuanMnO1xuaW1wb3J0IHtcbiAgY29tcHV0ZUJvdW5kc1RyZWUsXG4gIGRpc3Bvc2VCb3VuZHNUcmVlLFxuICBhY2NlbGVyYXRlZFJheWNhc3QsXG59IGZyb20gJ3RocmVlLW1lc2gtYnZoJztcbmltcG9ydCB0eXBlIHsgQWN0b3JTdGF0ZSwgQ2FtZXJhUHJlc2V0LCBTY2VuYXJpbywgU3RhZ2VDb25maWcgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IHdhcm11cFNoYWRlcnMgfSBmcm9tICcuL3NoYWRlcldhcm11cCc7XG5cblRIUkVFLkJ1ZmZlckdlb21ldHJ5LnByb3RvdHlwZS5jb21wdXRlQm91bmRzVHJlZSA9IGNvbXB1dGVCb3VuZHNUcmVlO1xuVEhSRUUuQnVmZmVyR2VvbWV0cnkucHJvdG90eXBlLmRpc3Bvc2VCb3VuZHNUcmVlID0gZGlzcG9zZUJvdW5kc1RyZWU7XG5USFJFRS5NZXNoLnByb3RvdHlwZS5yYXljYXN0ID0gYWNjZWxlcmF0ZWRSYXljYXN0O1xuXG5pbnRlcmZhY2UgQWN0b3JWaXN1YWwge1xuICBpZDogJ21heWEnIHwgJ2xlbycgfCAnam9yZGFuJztcbiAgcm9vdDogVEhSRUUuR3JvdXA7XG4gIG1vZGVsOiBUSFJFRS5PYmplY3QzRDtcbiAgaGVhZDogVEhSRUUuT2JqZWN0M0QgfCBudWxsO1xuICBhcm1MOiBUSFJFRS5PYmplY3QzRCB8IG51bGw7XG4gIGFybVI6IFRIUkVFLk9iamVjdDNEIHwgbnVsbDtcbiAgcmluZzogVEhSRUUuTWVzaDtcbiAgaGl0Q3lsaW5kZXI6IFRIUkVFLk1lc2g7XG4gIHRhcmdldFBvczogVEhSRUUuVmVjdG9yMztcbiAgdGFyZ2V0Um90WTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3RhZ2VTY2VuZSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHVibGljIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwdWJsaWMgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwdWJsaWMgY2FtZXJhOiBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYTtcbiAgcHVibGljIGNvbnRyb2xzOiBPcmJpdENvbnRyb2xzO1xuXG4gIHByaXZhdGUgc3RhZ2VGbG9vckhpdE1lc2ghOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGFjdG9yczogTWFwPCdtYXlhJyB8ICdsZW8nIHwgJ2pvcmRhbicsIEFjdG9yVmlzdWFsPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSByZWFsaXNtUHJvcHNHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBwcml2YXRlIGJyZWNodFByb3BzR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBsaWdodFJpZ0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgY3VydGFpbkxlZnQhOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGN1cnRhaW5SaWdodCE6IFRIUkVFLk1lc2g7XG5cbiAgLy8gQ29uc3RhbnQgbGlnaHRzIChpbnRlbnNpdHktZHJpdmVuIG9ubHksIDw9IDIgU3BvdExpZ2h0cyBmb3IgbW9iaWxlIEdQVSBidWRnZXQpXG4gIHByaXZhdGUgaGVtaUxpZ2h0ITogVEhSRUUuSGVtaXNwaGVyZUxpZ2h0O1xuICBwcml2YXRlIGRpckxpZ2h0ITogVEhSRUUuRGlyZWN0aW9uYWxMaWdodDtcbiAgcHJpdmF0ZSB3YXJtU3BvdCE6IFRIUkVFLlNwb3RMaWdodDtcbiAgcHJpdmF0ZSBjb29sU3BvdCE6IFRIUkVFLlNwb3RMaWdodDtcblxuICAvLyBWb2x1bWV0cmljIGJlYW1zICYgZmxvb3IgcG9vbHNcbiAgcHJpdmF0ZSB3YXJtQmVhbU1hdCE6IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuICBwcml2YXRlIGNvb2xCZWFtTWF0ITogVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gIHByaXZhdGUgd2FybVBvb2xNYXQhOiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgcHJpdmF0ZSBjb29sUG9vbE1hdCE6IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuICBwcml2YXRlIHJpZ0xlbnNNYXRlcmlhbHM6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsW10gPSBbXTtcblxuICAvLyBGb3VydGggd2FsbCAmIEJyZWNodGlhbiBwcm9qZWN0aW9uc1xuICBwcml2YXRlIGZvdXJ0aFdhbGxNZXNoITogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBmb3VydGhXYWxsQ2FudmFzITogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZm91cnRoV2FsbFRleCE6IFRIUkVFLkNhbnZhc1RleHR1cmU7XG4gIHByaXZhdGUgZm91cnRoV2FsbEJyb2tlbiA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcHJvamVjdGlvbkdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgcHJvamVjdGlvbkNhbnZhcyE6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHByb2plY3Rpb25UZXghOiBUSFJFRS5DYW52YXNUZXh0dXJlO1xuXG4gIHByaXZhdGUgZWFzZWxQbGFjYXJkQ2FudmFzITogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZWFzZWxQbGFjYXJkVGV4ITogVEhSRUUuQ2FudmFzVGV4dHVyZTtcbiAgcHJpdmF0ZSBlYXNlbFBsYWNhcmRNZXNoITogVEhSRUUuTWVzaDtcblxuICAvLyBDYW1lcmEgdHJhbnNpdGlvbnMgJiBhbmltYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBkZXNpcmVkQ2FtUG9zID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgNi4yLCA4LjIpO1xuICBwcml2YXRlIGRlc2lyZWRUYXJnZXQgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCAwLjg1LCAtMC4xKTtcbiAgcHJpdmF0ZSBsZXJwaW5nQ2FtZXJhID0gZmFsc2U7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc3BlYWtpbmdBY3RvcklkOiAnbWF5YScgfCAnbGVvJyB8ICdqb3JkYW4nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3BlYWtpbmdHZXN0dXJlOiAndGFsaycgfCAncG9pbnQnIHwgJ2FwcGVhbCcgPSAndGFsayc7XG4gIHByaXZhdGUgaXNUaXRsZU9yYml0ID0gdHJ1ZTtcblxuICBwcml2YXRlIHJheWNhc3RlciA9IG5ldyBUSFJFRS5SYXljYXN0ZXIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyID0gbmV3IFRIUkVFLlZlY3RvcjIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blBvcyA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIG9uQWN0b3JTZWxlY3Q/OiAoaWQ6ICdtYXlhJyB8ICdsZW8nIHwgJ2pvcmRhbicpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25TdGFnZUZsb29yVGFwPzogKHg6IG51bWJlciwgejogbnVtYmVyKSA9PiB2b2lkO1xuICBwcml2YXRlIGN1cnJlbnRDb25maWc6IFN0YWdlQ29uZmlnIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIG9uQWN0b3JTZWxlY3Q/OiAoaWQ6ICdtYXlhJyB8ICdsZW8nIHwgJ2pvcmRhbicpID0+IHZvaWQ7XG4gICAgICBvblN0YWdlRmxvb3JUYXA/OiAoeDogbnVtYmVyLCB6OiBudW1iZXIpID0+IHZvaWQ7XG4gICAgfVxuICApIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICB0aGlzLm9uQWN0b3JTZWxlY3QgPSBjYWxsYmFja3Mub25BY3RvclNlbGVjdDtcbiAgICB0aGlzLm9uU3RhZ2VGbG9vclRhcCA9IGNhbGxiYWNrcy5vblN0YWdlRmxvb3JUYXA7XG5cbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFRIUkVFLldlYkdMUmVuZGVyZXIoe1xuICAgICAgY2FudmFzLFxuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRQaXhlbFJhdGlvKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpKTtcbiAgICB0aGlzLnJlbmRlcmVyLm91dHB1dENvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nID0gVEhSRUUuQUNFU0ZpbG1pY1RvbmVNYXBwaW5nO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmdFeHBvc3VyZSA9IDEuMTI7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAuZW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAudHlwZSA9IFRIUkVFLlBDRlNoYWRvd01hcDtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmJhY2tncm91bmQgPSBuZXcgVEhSRUUuQ29sb3IoJyMxMDEzMWEnKTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2coJyMxMDEzMWEnLCAxNCwgMzApO1xuXG4gICAgY29uc3QgdyA9IGNhbnZhcy5jbGllbnRXaWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gY2FudmFzLmNsaWVudEhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoNDIsIHcgLyBNYXRoLm1heChoLCAxKSwgMC4xLCA2MCk7XG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24uY29weSh0aGlzLmRlc2lyZWRDYW1Qb3MpO1xuXG4gICAgdGhpcy5jb250cm9scyA9IG5ldyBPcmJpdENvbnRyb2xzKHRoaXMuY2FtZXJhLCB0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy5jb250cm9scy5lbmFibGVEYW1waW5nID0gdHJ1ZTtcbiAgICB0aGlzLmNvbnRyb2xzLmRhbXBpbmdGYWN0b3IgPSAwLjA4O1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LmNvcHkodGhpcy5kZXNpcmVkVGFyZ2V0KTtcbiAgICB0aGlzLmNvbnRyb2xzLm1pbkRpc3RhbmNlID0gNS4yO1xuICAgIHRoaXMuY29udHJvbHMubWF4RGlzdGFuY2UgPSAxNC41O1xuICAgIHRoaXMuY29udHJvbHMubWluUG9sYXJBbmdsZSA9IDAuMzU7XG4gICAgdGhpcy5jb250cm9scy5tYXhQb2xhckFuZ2xlID0gTWF0aC5QSSAqIDAuNDQ7XG4gICAgdGhpcy5jb250cm9scy5taW5BemltdXRoQW5nbGUgPSAtTWF0aC5QSSAqIDAuMzg7XG4gICAgdGhpcy5jb250cm9scy5tYXhBemltdXRoQW5nbGUgPSBNYXRoLlBJICogMC4zODtcbiAgICB0aGlzLmNvbnRyb2xzLmVuYWJsZVBhbiA9IGZhbHNlO1xuICAgIHRoaXMuY29udHJvbHMuYWRkRXZlbnRMaXN0ZW5lcignc3RhcnQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmxlcnBpbmdDYW1lcmEgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVuZGVyZXIuc2V0U2l6ZSh3LCBoLCBmYWxzZSk7XG4gICAgdGhpcy5zZXR1cExpZ2h0cygpO1xuICAgIHRoaXMuYnVpbGRCbGFja2JveFRoZWF0ZXIoKTtcbiAgICB0aGlzLmJpbmRQb2ludGVyRXZlbnRzKCk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGlnaHRzKCk6IHZvaWQge1xuICAgIC8vIEhpZ2ggZW5vdWdoIGFtYmllbnQvaGVtaXNwaGVyZSBmaWxsIHNvIGRhcmsgYmxhY2tib3ggc2lsaG91ZXR0ZXMgc3RheSBjcmlzcFxuICAgIHRoaXMuaGVtaUxpZ2h0ID0gbmV3IFRIUkVFLkhlbWlzcGhlcmVMaWdodCgnI2ZmZjJlMCcsICcjMjUzMDQ4JywgMS4xNSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5oZW1pTGlnaHQpO1xuXG4gICAgdGhpcy5kaXJMaWdodCA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KCcjZjhmNGVjJywgMS4yNSk7XG4gICAgdGhpcy5kaXJMaWdodC5wb3NpdGlvbi5zZXQoMi41LCA5LjUsIDUuMCk7XG4gICAgdGhpcy5kaXJMaWdodC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5tYXBTaXplLnNldCgxMDI0LCAxMDI0KTtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5jYW1lcmEubmVhciA9IDE7XG4gICAgdGhpcy5kaXJMaWdodC5zaGFkb3cuY2FtZXJhLmZhciA9IDIyO1xuICAgIGNvbnN0IGQgPSA2LjU7XG4gICAgdGhpcy5kaXJMaWdodC5zaGFkb3cuY2FtZXJhLmxlZnQgPSAtZDtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5jYW1lcmEucmlnaHQgPSBkO1xuICAgIHRoaXMuZGlyTGlnaHQuc2hhZG93LmNhbWVyYS50b3AgPSBkO1xuICAgIHRoaXMuZGlyTGlnaHQuc2hhZG93LmNhbWVyYS5ib3R0b20gPSAtZDtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5iaWFzID0gLTAuMDAwNTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRpckxpZ2h0KTtcblxuICAgIC8vIFdhcm0gU3BvdGxpZ2h0IChTdGFnZSBSaWdodCAvIExlZnQtZnJvbnQgd2FybSBwb29sKVxuICAgIHRoaXMud2FybVNwb3QgPSBuZXcgVEhSRUUuU3BvdExpZ2h0KCcjZmZhZDVjJywgNTUsIDE2LCBNYXRoLlBJICogMC4yNSwgMC41NSwgMS41KTtcbiAgICB0aGlzLndhcm1TcG90LnBvc2l0aW9uLnNldCgtMi4yLCA0LjQsIDIuMCk7XG4gICAgdGhpcy53YXJtU3BvdC50YXJnZXQucG9zaXRpb24uc2V0KC0wLjM1LCAwLCAtMC4xKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLndhcm1TcG90LCB0aGlzLndhcm1TcG90LnRhcmdldCk7XG5cbiAgICAvLyBDb29sIFNwb3RsaWdodCAoU3RhZ2UgTGVmdCAvIFJpZ2h0LWZyb250IGNvb2wgcG9vbClcbiAgICB0aGlzLmNvb2xTcG90ID0gbmV3IFRIUkVFLlNwb3RMaWdodCgnIzhjYzlmZicsIDM1LCAxNiwgTWF0aC5QSSAqIDAuMjUsIDAuNTUsIDEuNSk7XG4gICAgdGhpcy5jb29sU3BvdC5wb3NpdGlvbi5zZXQoMi4yLCA0LjQsIDIuMCk7XG4gICAgdGhpcy5jb29sU3BvdC50YXJnZXQucG9zaXRpb24uc2V0KDAuMzUsIDAsIC0wLjEpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuY29vbFNwb3QsIHRoaXMuY29vbFNwb3QudGFyZ2V0KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCbGFja2JveFRoZWF0ZXIoKTogdm9pZCB7XG4gICAgLy8gMS4gU3R1ZGlvIGZsb29yIGFyb3VuZCB0aGUgbWluaWF0dXJlIHN0YWdlXG4gICAgY29uc3Qgc3R1ZGlvRmxvb3IgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgIG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KDM2LCAzNiksXG4gICAgICBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogJyMxNDE4MjEnLCByb3VnaG5lc3M6IDAuOTIgfSlcbiAgICApO1xuICAgIHN0dWRpb0Zsb29yLnJvdGF0aW9uLnggPSAtTWF0aC5QSSAvIDI7XG4gICAgc3R1ZGlvRmxvb3IucG9zaXRpb24ueSA9IC0wLjU2O1xuICAgIHN0dWRpb0Zsb29yLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHN0dWRpb0Zsb29yKTtcblxuICAgIC8vIDIuIFJhaXNlZCBtaW5pYXR1cmUgYmxhY2tib3ggc3RhZ2UgcGxhdGZvcm0gKHRvcCBhdCB5ID0gMClcbiAgICBjb25zdCB0ZXhMb2FkZXIgPSBuZXcgVEhSRUUuVGV4dHVyZUxvYWRlcigpO1xuICAgIGNvbnN0IHdvb2RUZXggPSB0ZXhMb2FkZXIubG9hZCgnYXNzZXRzL3RleHR1cmVzL3N0YWdlX3dvb2QucG5nJyk7XG4gICAgd29vZFRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgd29vZFRleC53cmFwUyA9IFRIUkVFLlJlcGVhdFdyYXBwaW5nO1xuICAgIHdvb2RUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICB3b29kVGV4LnJlcGVhdC5zZXQoMi40LCAxLjgpO1xuXG4gICAgY29uc3Qgc3RhZ2VEZWNrR2VvID0gbmV3IFRIUkVFLkJveEdlb21ldHJ5KDguMiwgMC41NSwgNS42KTtcbiAgICBjb25zdCBzdGFnZURlY2tNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiB3b29kVGV4LFxuICAgICAgY29sb3I6ICcjY2ZkNGRjJyxcbiAgICAgIHJvdWdobmVzczogMC42OCxcbiAgICAgIG1ldGFsbmVzczogMC4wNixcbiAgICB9KTtcbiAgICBjb25zdCBzdGFnZURlY2sgPSBuZXcgVEhSRUUuTWVzaChzdGFnZURlY2tHZW8sIHN0YWdlRGVja01hdCk7XG4gICAgc3RhZ2VEZWNrLnBvc2l0aW9uLnNldCgwLCAtMC4yNzUsIDApO1xuICAgIHN0YWdlRGVjay5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLmFkZChzdGFnZURlY2spO1xuXG4gICAgLy8gU2xlZWsgZGFyayBhcHJvbiB0cmltIGFyb3VuZCBzdGFnZSBlZGdlXG4gICAgY29uc3QgdHJpbU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyMxZTIyMmQnLFxuICAgICAgcm91Z2huZXNzOiAwLjQ1LFxuICAgICAgbWV0YWxuZXNzOiAwLjMsXG4gICAgfSk7XG4gICAgY29uc3QgYXByb25Gcm9udCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSg4LjM2LCAwLjE0LCAwLjEyKSwgdHJpbU1hdCk7XG4gICAgYXByb25Gcm9udC5wb3NpdGlvbi5zZXQoMCwgLTAuMDUsIDIuODIpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGFwcm9uRnJvbnQpO1xuXG4gICAgLy8gQmxvY2tpbmcgZ3JpZCAmIHNwaWtlIHRhcGUgb3ZlcmxheSAoeSA9IDAuMDA1KVxuICAgIGNvbnN0IGdyaWRUZXggPSB0aGlzLmNyZWF0ZUJsb2NraW5nR3JpZFRleHR1cmUoKTtcbiAgICBjb25zdCBncmlkTWVzaCA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoOC4wLCA1LjQpLFxuICAgICAgbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgICAgbWFwOiBncmlkVGV4LFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC44MixcbiAgICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICB9KVxuICAgICk7XG4gICAgZ3JpZE1lc2gucm90YXRpb24ueCA9IC1NYXRoLlBJIC8gMjtcbiAgICBncmlkTWVzaC5wb3NpdGlvbi55ID0gMC4wMDU7XG4gICAgdGhpcy5zY2VuZS5hZGQoZ3JpZE1lc2gpO1xuICAgIHRoaXMuc3RhZ2VGbG9vckhpdE1lc2ggPSBncmlkTWVzaDtcblxuICAgIC8vIDMuIEJhY2tzdGFnZSBibGFja2JveCBjeWNsb3JhbWEgd2FsbCAmIHNpZGUgd2luZ3NcbiAgICBjb25zdCBiYWNrV2FsbE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyMxYTFmMmInLFxuICAgICAgcm91Z2huZXNzOiAwLjg4LFxuICAgIH0pO1xuICAgIGNvbnN0IGJhY2tXYWxsID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDguNCwgNC40LCAwLjIpLCBiYWNrV2FsbE1hdCk7XG4gICAgYmFja1dhbGwucG9zaXRpb24uc2V0KDAsIDEuOTUsIC0yLjkpO1xuICAgIGJhY2tXYWxsLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKGJhY2tXYWxsKTtcblxuICAgIC8vIFByb3NjZW5pdW0gaGVhZGVyIGJlYW1cbiAgICBjb25zdCBwcm9zY2VuaXVtSGVhZGVyID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDguNiwgMC4zOCwgMC4zNiksIHRyaW1NYXQpO1xuICAgIHByb3NjZW5pdW1IZWFkZXIucG9zaXRpb24uc2V0KDAsIDQuMjUsIDIuNzUpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHByb3NjZW5pdW1IZWFkZXIpO1xuXG4gICAgLy8gU2lkZSBwaWxsYXJzXG4gICAgY29uc3QgcGlsbGFyTCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjI4LCA0LjcsIDAuMzIpLCB0cmltTWF0KTtcbiAgICBwaWxsYXJMLnBvc2l0aW9uLnNldCgtNC4xOCwgMi4wNSwgMi43NSk7XG4gICAgY29uc3QgcGlsbGFyUiA9IHBpbGxhckwuY2xvbmUoKTtcbiAgICBwaWxsYXJSLnBvc2l0aW9uLnggPSA0LjE4O1xuICAgIHRoaXMuc2NlbmUuYWRkKHBpbGxhckwsIHBpbGxhclIpO1xuXG4gICAgLy8gVmVsdmV0IHdpbmcgY3VydGFpbnMgKHNsaWRlIHdpZGVyIGluIEJyZWNodCBtb2RlKVxuICAgIGNvbnN0IGN1cnRhaW5NYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjNmUxYzI4JyxcbiAgICAgIHJvdWdobmVzczogMC44NSxcbiAgICB9KTtcbiAgICB0aGlzLmN1cnRhaW5MZWZ0ID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDEuMTUsIDQuMTUsIDAuMTQpLCBjdXJ0YWluTWF0KTtcbiAgICB0aGlzLmN1cnRhaW5MZWZ0LnBvc2l0aW9uLnNldCgtMy40NSwgMi4wOCwgMi41Mik7XG4gICAgdGhpcy5jdXJ0YWluUmlnaHQgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMS4xNSwgNC4xNSwgMC4xNCksIGN1cnRhaW5NYXQpO1xuICAgIHRoaXMuY3VydGFpblJpZ2h0LnBvc2l0aW9uLnNldCgzLjQ1LCAyLjA4LCAyLjUyKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmN1cnRhaW5MZWZ0LCB0aGlzLmN1cnRhaW5SaWdodCk7XG5cbiAgICAvLyA0LiBNaW5pYXR1cmUgQXVkaWVuY2UgU2VhdGluZyBUaWVyIChEb3duc3RhZ2UgK1ogc28gRm91cnRoIFdhbGwgZGlyZWN0aW9uIGlzIHVubWlzdGFrYWJsZSEpXG4gICAgY29uc3Qgc2VhdE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnIzRkMWIyNicsIHJvdWdobmVzczogMC43OCB9KTtcbiAgICBjb25zdCByaXNlck1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnIzFiMWYyOScsIHJvdWdobmVzczogMC44NSB9KTtcbiAgICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCAyOyByb3crKykge1xuICAgICAgY29uc3QgeiA9IDMuOSArIHJvdyAqIDAuOTU7XG4gICAgICBjb25zdCB5QmFzZSA9IC0wLjUyICsgcm93ICogMC4xMjtcbiAgICAgIGNvbnN0IHJpc2VyID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDcuMiwgMC4xNiwgMC44MiksIHJpc2VyTWF0KTtcbiAgICAgIHJpc2VyLnBvc2l0aW9uLnNldCgwLCB5QmFzZSwgeik7XG4gICAgICB0aGlzLnNjZW5lLmFkZChyaXNlcik7XG4gICAgICBmb3IgKGxldCBjb2wgPSAtMzsgY29sIDw9IDM7IGNvbCsrKSB7XG4gICAgICAgIGNvbnN0IHNlYXQgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC41NiwgMC40NCwgMC40MiksIHNlYXRNYXQpO1xuICAgICAgICBzZWF0LnBvc2l0aW9uLnNldChjb2wgKiAwLjg4LCB5QmFzZSArIDAuMjgsIHogKyAwLjA4KTtcbiAgICAgICAgdGhpcy5zY2VuZS5hZGQoc2VhdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gVm9sdW1ldHJpYyBTcG90bGlnaHQgQ29uZXMgJiBGbG9vciBMaWdodCBQb29sc1xuICAgIGNvbnN0IGJlYW1HZW8gPSBuZXcgVEhSRUUuQ29uZUdlb21ldHJ5KDIuMTUsIDQuOCwgMjgsIDEsIHRydWUpO1xuICAgIGJlYW1HZW8udHJhbnNsYXRlKDAsIC0yLjQsIDApO1xuICAgIGNvbnN0IGJlYW1BbHBoYVRleCA9IHRoaXMuY3JlYXRlQmVhbUdyYWRpZW50VGV4dHVyZSgpO1xuXG4gICAgdGhpcy53YXJtQmVhbU1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyNmZmFkNWMnLFxuICAgICAgYWxwaGFNYXA6IGJlYW1BbHBoYVRleCxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4yNCxcbiAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIH0pO1xuICAgIGNvbnN0IHdhcm1CZWFtID0gbmV3IFRIUkVFLk1lc2goYmVhbUdlbywgdGhpcy53YXJtQmVhbU1hdCk7XG4gICAgd2FybUJlYW0ucG9zaXRpb24uc2V0KC0yLjIsIDQuMywgMi4wKTtcbiAgICB3YXJtQmVhbS5sb29rQXQoLTAuMzUsIDAsIC0wLjEpO1xuICAgIHdhcm1CZWFtLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh3YXJtQmVhbSk7XG5cbiAgICB0aGlzLmNvb2xCZWFtTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAnIzhjYzlmZicsXG4gICAgICBhbHBoYU1hcDogYmVhbUFscGhhVGV4LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjIsXG4gICAgICBibGVuZGluZzogVEhSRUUuQWRkaXRpdmVCbGVuZGluZyxcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICBjb25zdCBjb29sQmVhbSA9IG5ldyBUSFJFRS5NZXNoKGJlYW1HZW8sIHRoaXMuY29vbEJlYW1NYXQpO1xuICAgIGNvb2xCZWFtLnBvc2l0aW9uLnNldCgyLjIsIDQuMywgMi4wKTtcbiAgICBjb29sQmVhbS5sb29rQXQoMC4zNSwgMCwgLTAuMSk7XG4gICAgY29vbEJlYW0ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGNvb2xCZWFtKTtcblxuICAgIGNvbnN0IHBvb2xUZXggPSB0aGlzLmNyZWF0ZUxpZ2h0UG9vbFRleHR1cmUoKTtcbiAgICBjb25zdCBwb29sR2VvID0gbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoNC42LCA0LjYpO1xuICAgIHRoaXMud2FybVBvb2xNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBwb29sVGV4LFxuICAgICAgY29sb3I6ICcjZmZhZDVjJyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC40NSxcbiAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgfSk7XG4gICAgY29uc3Qgd2FybVBvb2wgPSBuZXcgVEhSRUUuTWVzaChwb29sR2VvLCB0aGlzLndhcm1Qb29sTWF0KTtcbiAgICB3YXJtUG9vbC5yb3RhdGlvbi54ID0gLU1hdGguUEkgLyAyO1xuICAgIHdhcm1Qb29sLnBvc2l0aW9uLnNldCgtMC41NSwgMC4wMDksIDAuMCk7XG4gICAgdGhpcy5zY2VuZS5hZGQod2FybVBvb2wpO1xuXG4gICAgdGhpcy5jb29sUG9vbE1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICBtYXA6IHBvb2xUZXgsXG4gICAgICBjb2xvcjogJyM4Y2M5ZmYnLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjMsXG4gICAgICBibGVuZGluZzogVEhSRUUuQWRkaXRpdmVCbGVuZGluZyxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIH0pO1xuICAgIGNvbnN0IGNvb2xQb29sID0gbmV3IFRIUkVFLk1lc2gocG9vbEdlbywgdGhpcy5jb29sUG9vbE1hdCk7XG4gICAgY29vbFBvb2wucm90YXRpb24ueCA9IC1NYXRoLlBJIC8gMjtcbiAgICBjb29sUG9vbC5wb3NpdGlvbi5zZXQoMC41NSwgMC4wMTEsIDAuMCk7XG4gICAgdGhpcy5zY2VuZS5hZGQoY29vbFBvb2wpO1xuXG4gICAgLy8gNi4gT3ZlcmhlYWQgQWx1bWludW0gTGlnaHQgUmlnIFRydXNzIChsb3dlcnMgaW50byB2aWV3IGluIEJyZWNodCBtb2RlKVxuICAgIGNvbnN0IHRydXNzTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAnIzhkOTZhNicsXG4gICAgICByb3VnaG5lc3M6IDAuMzUsXG4gICAgICBtZXRhbG5lc3M6IDAuNzgsXG4gICAgfSk7XG4gICAgY29uc3QgYmFyRnJvbnQgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoNi44LCAwLjA4LCAwLjA4KSwgdHJ1c3NNYXQpO1xuICAgIGJhckZyb250LnBvc2l0aW9uLnNldCgwLCAwLCAwLjE4KTtcbiAgICBjb25zdCBiYXJCYWNrID0gYmFyRnJvbnQuY2xvbmUoKTtcbiAgICBiYXJCYWNrLnBvc2l0aW9uLnogPSAtMC4xODtcbiAgICB0aGlzLmxpZ2h0UmlnR3JvdXAuYWRkKGJhckZyb250LCBiYXJCYWNrKTtcbiAgICBmb3IgKGxldCB4ID0gLTMuMDsgeCA8PSAzLjA7IHggKz0gMS4wKSB7XG4gICAgICBjb25zdCBzdHJ1dCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjA2LCAwLjA2LCAwLjM4KSwgdHJ1c3NNYXQpO1xuICAgICAgc3RydXQucG9zaXRpb24uc2V0KHgsIDAsIDApO1xuICAgICAgdGhpcy5saWdodFJpZ0dyb3VwLmFkZChzdHJ1dCk7XG4gICAgfVxuICAgIHRoaXMubGlnaHRSaWdHcm91cC5wb3NpdGlvbi5zZXQoMCwgNC45LCAxLjM1KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmxpZ2h0UmlnR3JvdXApO1xuXG4gICAgLy8gNy4gVHJhbnNsdWNlbnQgRm91cnRoIFdhbGwgSW5kaWNhdG9yIFN0cmlwIGFsb25nIERvd25zdGFnZSBFZGdlXG4gICAgdGhpcy5mb3VydGhXYWxsQ2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgdGhpcy5mb3VydGhXYWxsQ2FudmFzLndpZHRoID0gMTAyNDtcbiAgICB0aGlzLmZvdXJ0aFdhbGxDYW52YXMuaGVpZ2h0ID0gMTI4O1xuICAgIHRoaXMuZm91cnRoV2FsbFRleCA9IG5ldyBUSFJFRS5DYW52YXNUZXh0dXJlKHRoaXMuZm91cnRoV2FsbENhbnZhcyk7XG4gICAgdGhpcy5mb3VydGhXYWxsVGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0aGlzLnJlbmRlckZvdXJ0aFdhbGxUZXh0dXJlKGZhbHNlKTtcblxuICAgIHRoaXMuZm91cnRoV2FsbE1lc2ggPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgIG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KDcuNCwgMC41NiksXG4gICAgICBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBtYXA6IHRoaXMuZm91cnRoV2FsbFRleCxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IDAuODUsXG4gICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgfSlcbiAgICApO1xuICAgIHRoaXMuZm91cnRoV2FsbE1lc2gucG9zaXRpb24uc2V0KDAsIDAuMjgsIDIuNzQpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZm91cnRoV2FsbE1lc2gpO1xuXG4gICAgLy8gOC4gR2lhbnQgQnJlY2h0aWFuIFByb2plY3RlZCBTb2NpYWwgU3RhdGlzdGljcyBCYW5uZXIgKGFib3ZlIGFjdG9ycylcbiAgICB0aGlzLnByb2plY3Rpb25DYW52YXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICB0aGlzLnByb2plY3Rpb25DYW52YXMud2lkdGggPSAxMDI0O1xuICAgIHRoaXMucHJvamVjdGlvbkNhbnZhcy5oZWlnaHQgPSAyODg7XG4gICAgdGhpcy5wcm9qZWN0aW9uVGV4ID0gbmV3IFRIUkVFLkNhbnZhc1RleHR1cmUodGhpcy5wcm9qZWN0aW9uQ2FudmFzKTtcbiAgICB0aGlzLnByb2plY3Rpb25UZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyUHJvamVjdGlvbkJhbm5lcignNjIlIE9GIFNDSE9PTFMgQ1VUIEFSVFMgRklSU1QnLCAnV0hFTiBBTk5VQUwgQlVER0VUUyBUSUdIVEVOJyk7XG5cbiAgICBjb25zdCBiYW5uZXJGcmFtZSA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLkJveEdlb21ldHJ5KDUuNiwgMS41NiwgMC4wOCksXG4gICAgICBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogJyMxYzIzMzAnLCByb3VnaG5lc3M6IDAuNSwgbWV0YWxuZXNzOiAwLjQgfSlcbiAgICApO1xuICAgIGNvbnN0IGJhbm5lclNjcmVlbiA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoNS40LCAxLjQpLFxuICAgICAgbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgbWFwOiB0aGlzLnByb2plY3Rpb25UZXggfSlcbiAgICApO1xuICAgIGJhbm5lclNjcmVlbi5wb3NpdGlvbi56ID0gMC4wNTtcbiAgICB0aGlzLnByb2plY3Rpb25Hcm91cC5hZGQoYmFubmVyRnJhbWUsIGJhbm5lclNjcmVlbik7XG4gICAgdGhpcy5wcm9qZWN0aW9uR3JvdXAucG9zaXRpb24uc2V0KDAsIDUuMiwgLTIuNTUpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMucHJvamVjdGlvbkdyb3VwKTtcblxuICAgIC8vIDkuIFByb3BzIGNvbnRhaW5lciBncm91cHNcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnJlYWxpc21Qcm9wc0dyb3VwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmJyZWNodFByb3BzR3JvdXApO1xuXG4gICAgLy8gRWFzZWwgUGxhY2FyZCBGYWNlIChhdHRhY2hlZCB0byBicmVjaHRQcm9wc0dyb3VwKVxuICAgIHRoaXMuZWFzZWxQbGFjYXJkQ2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgdGhpcy5lYXNlbFBsYWNhcmRDYW52YXMud2lkdGggPSA1MTI7XG4gICAgdGhpcy5lYXNlbFBsYWNhcmRDYW52YXMuaGVpZ2h0ID0gMzIwO1xuICAgIHRoaXMuZWFzZWxQbGFjYXJkVGV4ID0gbmV3IFRIUkVFLkNhbnZhc1RleHR1cmUodGhpcy5lYXNlbFBsYWNhcmRDYW52YXMpO1xuICAgIHRoaXMuZWFzZWxQbGFjYXJkVGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0aGlzLnJlbmRlckVhc2VsUGxhY2FyZCgnU0NFTkUgMTogQlVER0VUIENVVFMnKTtcblxuICAgIHRoaXMuZWFzZWxQbGFjYXJkTWVzaCA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoMC43MiwgMC40NiksXG4gICAgICBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyBtYXA6IHRoaXMuZWFzZWxQbGFjYXJkVGV4IH0pXG4gICAgKTtcbiAgICAvLyBBbGlnbiBjbGVhbmx5IGluIGZyb250IG9mIEJyZWNodEVhc2VsIGZyYW1lIHdpdGggemVybyB6LWZpZ2h0aW5nXG4gICAgdGhpcy5lYXNlbFBsYWNhcmRNZXNoLnBvc2l0aW9uLnNldCgtMS43NSwgMS4zMiwgLTAuNTk1KTtcbiAgICB0aGlzLmJyZWNodFByb3BzR3JvdXAuYWRkKHRoaXMuZWFzZWxQbGFjYXJkTWVzaCk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgbG9hZEFzc2V0cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZXIgPSBuZXcgR0xURkxvYWRlcigpO1xuXG4gICAgY29uc3QgW21heWFHbHRmLCBsZW9HbHRmLCBqb3JkYW5HbHRmLCByZWFsaXNtR2x0ZiwgYnJlY2h0R2x0ZiwgcmlnR2x0Zl0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2FjdG9yX21heWEuZ2xiJyksXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2FjdG9yX2xlby5nbGInKSxcbiAgICAgIGxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvYWN0b3Jfam9yZGFuLmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9wcm9wc19yZWFsaXNtLmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9wcm9wc19icmVjaHQuZ2xiJyksXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL3Nwb3RsaWdodF9yaWcuZ2xiJyksXG4gICAgXSk7XG5cbiAgICBjb25zdCBlbmFibGVTaGFkb3dzID0gKG9iajogVEhSRUUuT2JqZWN0M0QpID0+IHtcbiAgICAgIG9iai50cmF2ZXJzZSgoY2hpbGQpID0+IHtcbiAgICAgICAgaWYgKGNoaWxkIGluc3RhbmNlb2YgVEhSRUUuTWVzaCkge1xuICAgICAgICAgIGNoaWxkLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICAgIGNoaWxkLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9O1xuXG4gICAgLy8gQWRkIHByb3BzXG4gICAgZW5hYmxlU2hhZG93cyhyZWFsaXNtR2x0Zi5zY2VuZSk7XG4gICAgdGhpcy5yZWFsaXNtUHJvcHNHcm91cC5hZGQocmVhbGlzbUdsdGYuc2NlbmUpO1xuXG4gICAgZW5hYmxlU2hhZG93cyhicmVjaHRHbHRmLnNjZW5lKTtcbiAgICB0aGlzLmJyZWNodFByb3BzR3JvdXAuYWRkKGJyZWNodEdsdGYuc2NlbmUpO1xuXG4gICAgLy8gQWRkIDQgc3BvdGxpZ2h0IGNhbnMgYWxvbmcgb3ZlcmhlYWQgcmlnXG4gICAgY29uc3QgY2FuUG9zaXRpb25zID0gWy0yLjQsIC0wLjg1LCAwLjg1LCAyLjRdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY2FuUG9zaXRpb25zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjYW4gPSByaWdHbHRmLnNjZW5lLmNsb25lKHRydWUpO1xuICAgICAgY2FuLnBvc2l0aW9uLnNldChjYW5Qb3NpdGlvbnNbaV0sIC0wLjQ1LCAwLjE0KTtcbiAgICAgIGNhbi5yb3RhdGlvbi54ID0gMC41MjtcbiAgICAgIHRoaXMubGlnaHRSaWdHcm91cC5hZGQoY2FuKTtcblxuICAgICAgLy8gR2xvd2luZyBGcmVzbmVsIGxlbnMgZGlzY1xuICAgICAgY29uc3QgbGVuc01hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiBpIDwgMiA/ICcjZmZiZDczJyA6ICcjYThkY2ZmJyxcbiAgICAgICAgZW1pc3NpdmU6IGkgPCAyID8gJyNmZmFhNDQnIDogJyM2NmNjZmYnLFxuICAgICAgICBlbWlzc2l2ZUludGVuc2l0eTogMS40LFxuICAgICAgICByb3VnaG5lc3M6IDAuMixcbiAgICAgIH0pO1xuICAgICAgdGhpcy5yaWdMZW5zTWF0ZXJpYWxzLnB1c2gobGVuc01hdCk7XG4gICAgICBjb25zdCBsZW5zID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkNpcmNsZUdlb21ldHJ5KDAuMTEsIDE0KSwgbGVuc01hdCk7XG4gICAgICBsZW5zLnBvc2l0aW9uLnNldChjYW5Qb3NpdGlvbnNbaV0sIC0wLjM3LCAwLjM0KTtcbiAgICAgIGxlbnMucm90YXRpb24ueCA9IDAuNTI7XG4gICAgICB0aGlzLmxpZ2h0UmlnR3JvdXAuYWRkKGxlbnMpO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIGludGVyYWN0aXZlIGFjdG9yIHZpc3VhbHNcbiAgICBjb25zdCBhY3RvckVudHJpZXM6IEFycmF5PHsgaWQ6ICdtYXlhJyB8ICdsZW8nIHwgJ2pvcmRhbic7IGdsdGY6IHR5cGVvZiBtYXlhR2x0ZjsgcmluZ0NvbG9yOiBzdHJpbmcgfT4gPSBbXG4gICAgICB7IGlkOiAnbWF5YScsIGdsdGY6IG1heWFHbHRmLCByaW5nQ29sb3I6ICcjZTg2ODZmJyB9LFxuICAgICAgeyBpZDogJ2xlbycsIGdsdGY6IGxlb0dsdGYsIHJpbmdDb2xvcjogJyNmMmI4NGInIH0sXG4gICAgICB7IGlkOiAnam9yZGFuJywgZ2x0Zjogam9yZGFuR2x0ZiwgcmluZ0NvbG9yOiAnIzRiYzZjOScgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBhY3RvckVudHJpZXMpIHtcbiAgICAgIGNvbnN0IHJvb3QgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICAgIGNvbnN0IG1vZGVsID0gZW50cnkuZ2x0Zi5zY2VuZTtcbiAgICAgIGVuYWJsZVNoYWRvd3MobW9kZWwpO1xuICAgICAgcm9vdC5hZGQobW9kZWwpO1xuXG4gICAgICBjb25zdCBoZWFkID0gbW9kZWwuZ2V0T2JqZWN0QnlOYW1lKCdIZWFkJykgPz8gbnVsbDtcbiAgICAgIGNvbnN0IGFybUwgPSBtb2RlbC5nZXRPYmplY3RCeU5hbWUoJ0FybUwnKSA/PyBudWxsO1xuICAgICAgY29uc3QgYXJtUiA9IG1vZGVsLmdldE9iamVjdEJ5TmFtZSgnQXJtUicpID8/IG51bGw7XG5cbiAgICAgIC8vIFNlbGVjdGlvbiBoaWdobGlnaHQgcmluZyBhdCBhY3RvcidzIGZlZXRcbiAgICAgIGNvbnN0IHJpbmcgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgICAgbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjQyLCAwLjUyLCAyOCksXG4gICAgICAgIG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgICAgY29sb3I6IGVudHJ5LnJpbmdDb2xvcixcbiAgICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgICBvcGFjaXR5OiAwLjg1LFxuICAgICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICAgIH0pXG4gICAgICApO1xuICAgICAgcmluZy5yb3RhdGlvbi54ID0gLU1hdGguUEkgLyAyO1xuICAgICAgcmluZy5wb3NpdGlvbi55ID0gMC4wMjU7XG4gICAgICByb290LmFkZChyaW5nKTtcblxuICAgICAgLy8gSW52aXNpYmxlIHRhcCBoaXQgY3lsaW5kZXIgZm9yIGVhc3kgY2xpY2tpbmcvdGFwcGluZyBvbiBtb2JpbGUgJiBkZXNrdG9wXG4gICAgICBjb25zdCBoaXRDeWxpbmRlciA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgICBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjQ1LCAwLjQ1LCAxLjU1LCAxMiksXG4gICAgICAgIG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLCBkZXB0aFdyaXRlOiBmYWxzZSB9KVxuICAgICAgKTtcbiAgICAgIGhpdEN5bGluZGVyLnBvc2l0aW9uLnkgPSAwLjc4O1xuICAgICAgaGl0Q3lsaW5kZXIudXNlckRhdGEuYWN0b3JJZCA9IGVudHJ5LmlkO1xuICAgICAgcm9vdC5hZGQoaGl0Q3lsaW5kZXIpO1xuXG4gICAgICB0aGlzLnNjZW5lLmFkZChyb290KTtcbiAgICAgIHRoaXMuYWN0b3JzLnNldChlbnRyeS5pZCwge1xuICAgICAgICBpZDogZW50cnkuaWQsXG4gICAgICAgIHJvb3QsXG4gICAgICAgIG1vZGVsLFxuICAgICAgICBoZWFkLFxuICAgICAgICBhcm1MLFxuICAgICAgICBhcm1SLFxuICAgICAgICByaW5nLFxuICAgICAgICBoaXRDeWxpbmRlcixcbiAgICAgICAgdGFyZ2V0UG9zOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgICAgICB0YXJnZXRSb3RZOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gV2FybSB1cCBXZWJHTDIgc2hhZGVycyBiZWZvcmUgb3BlbmluZyB0aGUgU3RhcnQgYnV0dG9uXG4gICAgYXdhaXQgd2FybXVwU2hhZGVycyh7XG4gICAgICByZW5kZXJlcjogdGhpcy5yZW5kZXJlcixcbiAgICAgIHNjZW5lOiB0aGlzLnNjZW5lLFxuICAgICAgY2FtZXJhOiB0aGlzLmNhbWVyYSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhcHBseUNvbmZpZyhjb25maWc6IFN0YWdlQ29uZmlnLCBzY2VuYXJpbzogU2NlbmFyaW8sIGltbWVkaWF0ZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50Q29uZmlnID0gY29uZmlnO1xuXG4gICAgLy8gVXBkYXRlIGxpZ2h0aW5nIGludGVuc2l0aWVzICYgZ2VsIGNvbG9yc1xuICAgIGNvbnN0IHdhcm1Db2xvciA9IG5ldyBUSFJFRS5Db2xvcihjb25maWcud2FybUdlbCk7XG4gICAgY29uc3QgY29vbENvbG9yID0gbmV3IFRIUkVFLkNvbG9yKGNvbmZpZy5jb29sR2VsKTtcbiAgICB0aGlzLndhcm1TcG90LmNvbG9yLmNvcHkod2FybUNvbG9yKTtcbiAgICB0aGlzLmNvb2xTcG90LmNvbG9yLmNvcHkoY29vbENvbG9yKTtcbiAgICB0aGlzLndhcm1TcG90LmludGVuc2l0eSA9IChjb25maWcud2FybUxpZ2h0IC8gMTAwKSAqIDkyO1xuICAgIHRoaXMuY29vbFNwb3QuaW50ZW5zaXR5ID0gKGNvbmZpZy5jb29sTGlnaHQgLyAxMDApICogOTI7XG5cbiAgICAvLyBTaGlmdCBhbWJpZW50L2tleSBmaWxsIHNsaWdodGx5IGNvb2xlci9icmlnaHRlciB3aGVuIGV4cG9zZWQgQnJlY2h0aWFuIHdvcmtsaWdodHMgYXJlIE9OXG4gICAgY29uc3Qgd2FybVJhdGlvID0gY29uZmlnLndhcm1MaWdodCAvIE1hdGgubWF4KDEsIGNvbmZpZy53YXJtTGlnaHQgKyBjb25maWcuY29vbExpZ2h0KTtcbiAgICB0aGlzLmhlbWlMaWdodC5jb2xvci5zZXQoJyNjY2U2ZmYnKS5sZXJwKG5ldyBUSFJFRS5Db2xvcignI2ZmZThjOCcpLCB3YXJtUmF0aW8pO1xuICAgIHRoaXMuaGVtaUxpZ2h0LmludGVuc2l0eSA9IDAuOTUgKyAoY29uZmlnLnZpc2libGVSaWcgPyAwLjU1IDogMC4xMik7XG4gICAgdGhpcy5kaXJMaWdodC5pbnRlbnNpdHkgPSBjb25maWcudmlzaWJsZVJpZyA/IDEuNjUgOiAxLjI1O1xuXG4gICAgLy8gVm9sdW1ldHJpYyBiZWFtcyAmIGZsb29yIHBvb2xzXG4gICAgdGhpcy53YXJtQmVhbU1hdC5jb2xvci5jb3B5KHdhcm1Db2xvcik7XG4gICAgdGhpcy53YXJtQmVhbU1hdC5vcGFjaXR5ID0gKGNvbmZpZy53YXJtTGlnaHQgLyAxMDApICogMC4yNDtcbiAgICB0aGlzLmNvb2xCZWFtTWF0LmNvbG9yLmNvcHkoY29vbENvbG9yKTtcbiAgICB0aGlzLmNvb2xCZWFtTWF0Lm9wYWNpdHkgPSAoY29uZmlnLmNvb2xMaWdodCAvIDEwMCkgKiAwLjI0O1xuXG4gICAgdGhpcy53YXJtUG9vbE1hdC5jb2xvci5jb3B5KHdhcm1Db2xvcik7XG4gICAgdGhpcy53YXJtUG9vbE1hdC5vcGFjaXR5ID0gKGNvbmZpZy53YXJtTGlnaHQgLyAxMDApICogMC41NTtcbiAgICB0aGlzLmNvb2xQb29sTWF0LmNvbG9yLmNvcHkoY29vbENvbG9yKTtcbiAgICB0aGlzLmNvb2xQb29sTWF0Lm9wYWNpdHkgPSAoY29uZmlnLmNvb2xMaWdodCAvIDEwMCkgKiAwLjU1O1xuXG4gICAgLy8gUmlnIGxlbnMgZ2xvd1xuICAgIHRoaXMucmlnTGVuc01hdGVyaWFscy5mb3JFYWNoKChtLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbCA9IGlkeCA8IDIgPyB3YXJtQ29sb3IgOiBjb29sQ29sb3I7XG4gICAgICBjb25zdCBsdmwgPSBpZHggPCAyID8gY29uZmlnLndhcm1MaWdodCAvIDEwMCA6IGNvbmZpZy5jb29sTGlnaHQgLyAxMDA7XG4gICAgICBtLmNvbG9yLmNvcHkoY29sKTtcbiAgICAgIG0uZW1pc3NpdmUuY29weShjb2wpO1xuICAgICAgbS5lbWlzc2l2ZUludGVuc2l0eSA9IDAuMjUgKyBsdmwgKiAyLjI7XG4gICAgfSk7XG5cbiAgICAvLyBTZXQgdmlzaWJpbGl0eVxuICAgIHRoaXMucmVhbGlzbVByb3BzR3JvdXAudmlzaWJsZSA9IGNvbmZpZy5zZXRNb2RlID09PSAncmVhbGlzbSc7XG4gICAgdGhpcy5icmVjaHRQcm9wc0dyb3VwLnZpc2libGUgPSBjb25maWcuc2V0TW9kZSA9PT0gJ21pbmltYWxpc3QnO1xuXG4gICAgLy8gVXBkYXRlIEJyZWNodGlhbiBiYW5uZXJzXG4gICAgdGhpcy5yZW5kZXJQcm9qZWN0aW9uQmFubmVyKHNjZW5hcmlvLnByb2plY3RlZFN0YXRIZWFkbGluZSwgc2NlbmFyaW8ucHJvamVjdGVkU3RhdFN1YmxpbmUpO1xuICAgIHRoaXMucmVuZGVyRWFzZWxQbGFjYXJkKHNjZW5hcmlvLmVhc2VsUGxhY2FyZFRleHQpO1xuXG4gICAgLy8gRm91cnRoIFdhbGwgc3RhdGU6IGJyb2tlbiBpZiBhbnkgYWN0aXZlIGFjdG9yIHVzZXMgZGlyZWN0IGFkZHJlc3MgT1IgcHJvamVjdGVkU3RhdHMvdmlzaWJsZVJpZ1xuICAgIGNvbnN0IGFjdGl2ZUFjdG9ycyA9IGNvbmZpZy5hY3RvcnMuZmlsdGVyKChhKSA9PiBhLmFjdGl2ZSk7XG4gICAgY29uc3QgYW55RGlyZWN0ID0gYWN0aXZlQWN0b3JzLnNvbWUoKGEpID0+IGEuZmFjaW5nID09PSAnYXVkaWVuY2UnKTtcbiAgICBjb25zdCBicm9rZW4gPSBhbnlEaXJlY3QgfHwgY29uZmlnLnByb2plY3RlZFN0YXRzIHx8IGNvbmZpZy52aXNpYmxlUmlnO1xuICAgIGlmIChicm9rZW4gIT09IHRoaXMuZm91cnRoV2FsbEJyb2tlbikge1xuICAgICAgdGhpcy5mb3VydGhXYWxsQnJva2VuID0gYnJva2VuO1xuICAgICAgdGhpcy5yZW5kZXJGb3VydGhXYWxsVGV4dHVyZShicm9rZW4pO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhY3RvciBwb3NpdGlvbnMsIGZhY2luZywgYW5kIHNlbGVjdGlvbiByaW5nXG4gICAgZm9yIChjb25zdCBhY3RvclN0YXRlIG9mIGNvbmZpZy5hY3RvcnMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuYWN0b3JzLmdldChhY3RvclN0YXRlLmlkKTtcbiAgICAgIGlmICghdmlzKSBjb250aW51ZTtcbiAgICAgIHZpcy5yb290LnZpc2libGUgPSBhY3RvclN0YXRlLmFjdGl2ZTtcbiAgICAgIHZpcy50YXJnZXRQb3Muc2V0KGFjdG9yU3RhdGUueCwgMCwgYWN0b3JTdGF0ZS56KTtcbiAgICAgIHZpcy50YXJnZXRSb3RZID0gdGhpcy5jb21wdXRlQWN0b3JZYXcoYWN0b3JTdGF0ZSwgYWN0aXZlQWN0b3JzKTtcblxuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IGFjdG9yU3RhdGUuaWQgPT09IGNvbmZpZy5zZWxlY3RlZEFjdG9ySWQ7XG4gICAgICAodmlzLnJpbmcubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwpLm9wYWNpdHkgPSBpc1NlbGVjdGVkID8gMC45MiA6IDAuMjg7XG4gICAgICB2aXMucmluZy5zY2FsZS5zZXRTY2FsYXIoaXNTZWxlY3RlZCA/IDEuMTIgOiAwLjg4KTtcblxuICAgICAgaWYgKGltbWVkaWF0ZSkge1xuICAgICAgICB2aXMucm9vdC5wb3NpdGlvbi5jb3B5KHZpcy50YXJnZXRQb3MpO1xuICAgICAgICB2aXMucm9vdC5yb3RhdGlvbi55ID0gdmlzLnRhcmdldFJvdFk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGltbWVkaWF0ZSkge1xuICAgICAgdGhpcy5saWdodFJpZ0dyb3VwLnBvc2l0aW9uLnkgPSBjb25maWcudmlzaWJsZVJpZyA/IDMuODUgOiA1LjE1O1xuICAgICAgdGhpcy5wcm9qZWN0aW9uR3JvdXAucG9zaXRpb24ueSA9IGNvbmZpZy5wcm9qZWN0ZWRTdGF0cyA/IDIuNTUgOiA1LjY7XG4gICAgICBjb25zdCBjdXJ0YWluWCA9IGNvbmZpZy52aXNpYmxlUmlnID8gMy45MiA6IDMuNDU7XG4gICAgICB0aGlzLmN1cnRhaW5MZWZ0LnBvc2l0aW9uLnggPSAtY3VydGFpblg7XG4gICAgICB0aGlzLmN1cnRhaW5SaWdodC5wb3NpdGlvbi54ID0gY3VydGFpblg7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlQWN0b3JZYXcoYWN0b3I6IEFjdG9yU3RhdGUsIGFjdGl2ZUFjdG9yczogQWN0b3JTdGF0ZVtdKTogbnVtYmVyIHtcbiAgICBpZiAoYWN0b3IuZmFjaW5nID09PSAnYXVkaWVuY2UnKSB7XG4gICAgICAvLyBBdWRpZW5jZSBzaXRzIGFsb25nICtaOyBhY3RvciBmYWNlcyArWiBhdCB5YXcgPSAwXG4gICAgICByZXR1cm4gMDtcbiAgICB9XG4gICAgLy8gRmFjZSB0aGUgYXZlcmFnZSBwb3NpdGlvbiBvZiBvdGhlciBhY3RpdmUgYWN0b3JzXG4gICAgY29uc3Qgb3RoZXJzID0gYWN0aXZlQWN0b3JzLmZpbHRlcigobykgPT4gby5pZCAhPT0gYWN0b3IuaWQpO1xuICAgIGlmIChvdGhlcnMubGVuZ3RoID09PSAwKSByZXR1cm4gMDtcbiAgICBsZXQgY3ggPSAwO1xuICAgIGxldCBjeiA9IDA7XG4gICAgZm9yIChjb25zdCBvIG9mIG90aGVycykge1xuICAgICAgY3ggKz0gby54O1xuICAgICAgY3ogKz0gby56O1xuICAgIH1cbiAgICBjeCAvPSBvdGhlcnMubGVuZ3RoO1xuICAgIGN6IC89IG90aGVycy5sZW5ndGg7XG4gICAgcmV0dXJuIE1hdGguYXRhbjIoY3ggLSBhY3Rvci54LCBjeiAtIGFjdG9yLnopO1xuICB9XG5cbiAgcHVibGljIHNldFRpdGxlT3JiaXQoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1RpdGxlT3JiaXQgPSBhY3RpdmU7XG4gICAgaWYgKCFhY3RpdmUpIHtcbiAgICAgIHRoaXMuc2V0Q2FtZXJhUHJlc2V0KCdkaXJlY3RvcicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRDYW1lcmFQcmVzZXQocHJlc2V0OiBDYW1lcmFQcmVzZXQpOiB2b2lkIHtcbiAgICB0aGlzLmxlcnBpbmdDYW1lcmEgPSB0cnVlO1xuICAgIGlmIChwcmVzZXQgPT09ICdkaXJlY3RvcicpIHtcbiAgICAgIHRoaXMuZGVzaXJlZENhbVBvcy5zZXQoMCwgNS40LCA5LjUpO1xuICAgICAgdGhpcy5kZXNpcmVkVGFyZ2V0LnNldCgwLCAxLjE1LCAtMC4yKTtcbiAgICB9IGVsc2UgaWYgKHByZXNldCA9PT0gJ2F1ZGllbmNlJykge1xuICAgICAgdGhpcy5kZXNpcmVkQ2FtUG9zLnNldCgwLCAyLjM1LCA3LjYpO1xuICAgICAgdGhpcy5kZXNpcmVkVGFyZ2V0LnNldCgwLCAxLjM1LCAtMC40KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gT3ZlcmhlYWQgdGFjdGljYWwgYmxvY2tpbmcgdmlld1xuICAgICAgdGhpcy5kZXNpcmVkQ2FtUG9zLnNldCgwLCAxMC42LCAyLjYpO1xuICAgICAgdGhpcy5kZXNpcmVkVGFyZ2V0LnNldCgwLCAwLjIsIDAuMCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFNwZWFraW5nQWN0b3IoXG4gICAgYWN0b3JJZDogJ21heWEnIHwgJ2xlbycgfCAnam9yZGFuJyB8IG51bGwsXG4gICAgZ2VzdHVyZTogJ3RhbGsnIHwgJ3BvaW50JyB8ICdhcHBlYWwnID0gJ3RhbGsnXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc3BlYWtpbmdBY3RvcklkID0gYWN0b3JJZDtcbiAgICB0aGlzLnNwZWFraW5nR2VzdHVyZSA9IGdlc3R1cmU7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0b3JTY3JlZW5Qb3NpdGlvbihhY3RvcklkOiAnbWF5YScgfCAnbGVvJyB8ICdqb3JkYW4nKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdmlzaWJsZTogYm9vbGVhbiB9IHtcbiAgICBjb25zdCB2aXMgPSB0aGlzLmFjdG9ycy5nZXQoYWN0b3JJZCk7XG4gICAgaWYgKCF2aXMgfHwgIXZpcy5yb290LnZpc2libGUpIHJldHVybiB7IHg6IDAsIHk6IDAsIHZpc2libGU6IGZhbHNlIH07XG4gICAgY29uc3Qgd29ybGRQb3MgPSB2aXMucm9vdC5wb3NpdGlvbi5jbG9uZSgpLmFkZChuZXcgVEhSRUUuVmVjdG9yMygwLCAxLjcyLCAwKSk7XG4gICAgd29ybGRQb3MucHJvamVjdCh0aGlzLmNhbWVyYSk7XG4gICAgY29uc3QgeCA9ICh3b3JsZFBvcy54ICogMC41ICsgMC41KSAqIHRoaXMuY2FudmFzLmNsaWVudFdpZHRoO1xuICAgIGNvbnN0IHkgPSAoLXdvcmxkUG9zLnkgKiAwLjUgKyAwLjUpICogdGhpcy5jYW52YXMuY2xpZW50SGVpZ2h0O1xuICAgIHJldHVybiB7IHgsIHksIHZpc2libGU6IHdvcmxkUG9zLnogPCAxIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgY29uc3QgayA9IE1hdGgubWluKDEsIGR0ICogOCk7XG5cbiAgICAvLyBTbW9vdGggdGl0bGUgb3JiaXRcbiAgICBpZiAodGhpcy5pc1RpdGxlT3JiaXQpIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC4yNCkgKiAwLjM2O1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KE1hdGguc2luKGFuZ2xlKSAqIDguNCwgNS40LCBNYXRoLmNvcyhhbmdsZSkgKiA4LjQpO1xuICAgICAgdGhpcy5jYW1lcmEubG9va0F0KDAsIDEuMCwgLTAuMTUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5sZXJwaW5nQ2FtZXJhKSB7XG4gICAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmxlcnAodGhpcy5kZXNpcmVkQ2FtUG9zLCBNYXRoLm1pbigxLCBkdCAqIDQuNSkpO1xuICAgICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5sZXJwKHRoaXMuZGVzaXJlZFRhcmdldCwgTWF0aC5taW4oMSwgZHQgKiA0LjUpKTtcbiAgICAgICAgaWYgKHRoaXMuY2FtZXJhLnBvc2l0aW9uLmRpc3RhbmNlVG8odGhpcy5kZXNpcmVkQ2FtUG9zKSA8IDAuMDQpIHtcbiAgICAgICAgICB0aGlzLmxlcnBpbmdDYW1lcmEgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggc3RhZ2UgcmlnZ2luZywgY3VydGFpbnMsIGFuZCBCcmVjaHRpYW4gcHJvamVjdGlvbiBiYW5uZXJcbiAgICBpZiAodGhpcy5jdXJyZW50Q29uZmlnKSB7XG4gICAgICBjb25zdCB0YXJnZXRSaWdZID0gdGhpcy5jdXJyZW50Q29uZmlnLnZpc2libGVSaWcgPyAzLjg1IDogNS4xNTtcbiAgICAgIHRoaXMubGlnaHRSaWdHcm91cC5wb3NpdGlvbi55ICs9ICh0YXJnZXRSaWdZIC0gdGhpcy5saWdodFJpZ0dyb3VwLnBvc2l0aW9uLnkpICogaztcblxuICAgICAgY29uc3QgdGFyZ2V0UHJvalkgPSB0aGlzLmN1cnJlbnRDb25maWcucHJvamVjdGVkU3RhdHMgPyAyLjU1IDogNS42O1xuICAgICAgdGhpcy5wcm9qZWN0aW9uR3JvdXAucG9zaXRpb24ueSArPSAodGFyZ2V0UHJvalkgLSB0aGlzLnByb2plY3Rpb25Hcm91cC5wb3NpdGlvbi55KSAqIGs7XG5cbiAgICAgIGNvbnN0IHRhcmdldEN1cnRhaW5YID0gdGhpcy5jdXJyZW50Q29uZmlnLnZpc2libGVSaWcgPyAzLjkyIDogMy40NTtcbiAgICAgIHRoaXMuY3VydGFpbkxlZnQucG9zaXRpb24ueCArPSAoLXRhcmdldEN1cnRhaW5YIC0gdGhpcy5jdXJ0YWluTGVmdC5wb3NpdGlvbi54KSAqIGs7XG4gICAgICB0aGlzLmN1cnRhaW5SaWdodC5wb3NpdGlvbi54ICs9ICh0YXJnZXRDdXJ0YWluWCAtIHRoaXMuY3VydGFpblJpZ2h0LnBvc2l0aW9uLngpICogaztcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggYWN0b3IgbW92ZW1lbnQsIHJvdGF0aW9uLCBhbmQgaWRsZS9zcGVha2luZyBhbmltYXRpb25zXG4gICAgZm9yIChjb25zdCB2aXMgb2YgdGhpcy5hY3RvcnMudmFsdWVzKCkpIHtcbiAgICAgIGlmICghdmlzLnJvb3QudmlzaWJsZSkgY29udGludWU7XG4gICAgICB2aXMucm9vdC5wb3NpdGlvbi5sZXJwKHZpcy50YXJnZXRQb3MsIGspO1xuXG4gICAgICAvLyBTaG9ydGVzdCBhbmd1bGFyIGxlcnBcbiAgICAgIGxldCBkaWZmID0gdmlzLnRhcmdldFJvdFkgLSB2aXMucm9vdC5yb3RhdGlvbi55O1xuICAgICAgd2hpbGUgKGRpZmYgPiBNYXRoLlBJKSBkaWZmIC09IE1hdGguUEkgKiAyO1xuICAgICAgd2hpbGUgKGRpZmYgPCAtTWF0aC5QSSkgZGlmZiArPSBNYXRoLlBJICogMjtcbiAgICAgIHZpcy5yb290LnJvdGF0aW9uLnkgKz0gZGlmZiAqIGs7XG5cbiAgICAgIGNvbnN0IGlzU3BlYWtpbmcgPSB0aGlzLnNwZWFraW5nQWN0b3JJZCA9PT0gdmlzLmlkO1xuICAgICAgY29uc3QgaWRsZUJyZWF0aCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMiArIHZpcy5pZC5sZW5ndGgpICogMC4wMjU7XG5cbiAgICAgIGlmICh2aXMuaGVhZCkge1xuICAgICAgICBpZiAoaXNTcGVha2luZykge1xuICAgICAgICAgIHZpcy5oZWFkLnJvdGF0aW9uLnggPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA5LjUpICogMC4xMjtcbiAgICAgICAgICB2aXMuaGVhZC5yb3RhdGlvbi55ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC4yKSAqIDAuMTQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmlzLmhlYWQucm90YXRpb24ueCArPSAoaWRsZUJyZWF0aCAtIHZpcy5oZWFkLnJvdGF0aW9uLngpICogaztcbiAgICAgICAgICB2aXMuaGVhZC5yb3RhdGlvbi55ICs9ICgwIC0gdmlzLmhlYWQucm90YXRpb24ueSkgKiBrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodmlzLmFybUwgJiYgdmlzLmFybVIpIHtcbiAgICAgICAgaWYgKGlzU3BlYWtpbmcpIHtcbiAgICAgICAgICBjb25zdCBhbXAgPSB0aGlzLnNwZWFraW5nR2VzdHVyZSA9PT0gJ3BvaW50JyA/IDAuOTUgOiB0aGlzLnNwZWFraW5nR2VzdHVyZSA9PT0gJ2FwcGVhbCcgPyAwLjcyIDogMC40MjtcbiAgICAgICAgICB2aXMuYXJtUi5yb3RhdGlvbi54ID0gLWFtcCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDcuNSkgKiAwLjE4O1xuICAgICAgICAgIHZpcy5hcm1MLnJvdGF0aW9uLnggPVxuICAgICAgICAgICAgdGhpcy5zcGVha2luZ0dlc3R1cmUgPT09ICdhcHBlYWwnXG4gICAgICAgICAgICAgID8gLTAuNjUgKyBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiA2LjUpICogMC4xNVxuICAgICAgICAgICAgICA6IC0wLjIyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNS4wKSAqIDAuMTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2aXMuYXJtTC5yb3RhdGlvbi54ICs9IChpZGxlQnJlYXRoICogMC44IC0gdmlzLmFybUwucm90YXRpb24ueCkgKiBrO1xuICAgICAgICAgIHZpcy5hcm1SLnJvdGF0aW9uLnggKz0gKC1pZGxlQnJlYXRoICogMC44IC0gdmlzLmFybVIucm90YXRpb24ueCkgKiBrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnNjZW5lLCB0aGlzLmNhbWVyYSk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhcmVudCA9IHRoaXMuY2FudmFzLnBhcmVudEVsZW1lbnQ7XG4gICAgY29uc3QgdyA9IHBhcmVudCA/IHBhcmVudC5jbGllbnRXaWR0aCA6IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSBwYXJlbnQgPyBwYXJlbnQuY2xpZW50SGVpZ2h0IDogd2luZG93LmlubmVySGVpZ2h0O1xuICAgIGlmICh3IDw9IDAgfHwgaCA8PSAwKSByZXR1cm47XG4gICAgdGhpcy5jYW1lcmEuYXNwZWN0ID0gdyAvIGg7XG4gICAgdGhpcy5jYW1lcmEudXBkYXRlUHJvamVjdGlvbk1hdHJpeCgpO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0U2l6ZSh3LCBoLCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRQb2ludGVyRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlckRvd25Qb3MgPSB7IHg6IGUuY2xpZW50WCwgeTogZS5jbGllbnRZIH07XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNUaXRsZU9yYml0KSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMucG9pbnRlckRvd25Qb3MueDtcbiAgICAgIGNvbnN0IGR5ID0gZS5jbGllbnRZIC0gdGhpcy5wb2ludGVyRG93blBvcy55O1xuICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5ID4gNjQpIHJldHVybjsgLy8gSWdub3JlIG9yYml0IGRyYWdzXG5cbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMucG9pbnRlci54ID0gKChlLmNsaWVudFggLSByZWN0LmxlZnQpIC8gcmVjdC53aWR0aCkgKiAyIC0gMTtcbiAgICAgIHRoaXMucG9pbnRlci55ID0gLSgoZS5jbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQpICogMiArIDE7XG4gICAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKHRoaXMucG9pbnRlciwgdGhpcy5jYW1lcmEpO1xuXG4gICAgICAvLyAxLiBDaGVjayBhY3RvciBoaXQgY3lsaW5kZXJzIGZpcnN0XG4gICAgICBjb25zdCBhY3RvckhpdHMgPSBBcnJheS5mcm9tKHRoaXMuYWN0b3JzLnZhbHVlcygpKVxuICAgICAgICAuZmlsdGVyKChhKSA9PiBhLnJvb3QudmlzaWJsZSlcbiAgICAgICAgLm1hcCgoYSkgPT4gYS5oaXRDeWxpbmRlcik7XG4gICAgICBjb25zdCBoaXRBY3RvciA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdHMoYWN0b3JIaXRzLCBmYWxzZSk7XG4gICAgICBpZiAoaGl0QWN0b3IubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBhY3RvcklkID0gaGl0QWN0b3JbMF0ub2JqZWN0LnVzZXJEYXRhLmFjdG9ySWQgYXMgJ21heWEnIHwgJ2xlbycgfCAnam9yZGFuJztcbiAgICAgICAgdGhpcy5vbkFjdG9yU2VsZWN0Py4oYWN0b3JJZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gMi4gT3RoZXJ3aXNlIGNoZWNrIHN0YWdlIGZsb29yIHRhcCB0byBtb3ZlIHNlbGVjdGVkIGFjdG9yXG4gICAgICBjb25zdCBoaXRGbG9vciA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdCh0aGlzLnN0YWdlRmxvb3JIaXRNZXNoLCBmYWxzZSk7XG4gICAgICBpZiAoaGl0Rmxvb3IubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBwdCA9IGhpdEZsb29yWzBdLnBvaW50O1xuICAgICAgICBjb25zdCBjbGFtcGVkWCA9IE1hdGgubWF4KC0zLjEsIE1hdGgubWluKDMuMSwgcHQueCkpO1xuICAgICAgICBjb25zdCBjbGFtcGVkWiA9IE1hdGgubWF4KC0xLjksIE1hdGgubWluKDIuMSwgcHQueikpO1xuICAgICAgICB0aGlzLm9uU3RhZ2VGbG9vclRhcD8uKGNsYW1wZWRYLCBjbGFtcGVkWik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUJsb2NraW5nR3JpZFRleHR1cmUoKTogVEhSRUUuQ2FudmFzVGV4dHVyZSB7XG4gICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIGMud2lkdGggPSAxMDI0O1xuICAgIGMuaGVpZ2h0ID0gNzAwO1xuICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgnMmQnKSE7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCBjLndpZHRoLCBjLmhlaWdodCk7XG5cbiAgICAvLyBTdWJ0bGUgdGhlYXRyaWNhbCBzcGlrZS10YXBlIGdyaWRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjEzKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgZm9yIChsZXQgeCA9IDY0OyB4IDwgYy53aWR0aDsgeCArPSAxMjgpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMjQpO1xuICAgICAgY3R4LmxpbmVUbyh4LCBjLmhlaWdodCAtIDI0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDcwOyB5IDwgYy5oZWlnaHQ7IHkgKz0gMTEyKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDI0LCB5KTtcbiAgICAgIGN0eC5saW5lVG8oYy53aWR0aCAtIDI0LCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgc3Bpa2UtdGFwZSBYIG1hcmtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDUsIDE4NSwgODYsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjb25zdCBjeCA9IGMud2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gYy5oZWlnaHQgLyAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gMTgsIGN5IC0gMTgpO1xuICAgIGN0eC5saW5lVG8oY3ggKyAxOCwgY3kgKyAxOCk7XG4gICAgY3R4Lm1vdmVUbyhjeCArIDE4LCBjeSAtIDE4KTtcbiAgICBjdHgubGluZVRvKGN4IC0gMTgsIGN5ICsgMTgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN0YWdlIGRpcmVjdGlvbiBsYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4zNCknO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMjBweCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdVUFNUQUdFJywgY3gsIDQyKTtcbiAgICBjdHguZmlsbFRleHQoJ0RPV05TVEFHRSAoQVVESUVOQ0UgU0lERSknLCBjeCwgYy5oZWlnaHQgLSAyMik7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ1NUQUdFIFJJR0hUJywgMzYsIGN5ICsgNik7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KCdTVEFHRSBMRUZUJywgYy53aWR0aCAtIDM2LCBjeSArIDYpO1xuXG4gICAgY29uc3QgdGV4ID0gbmV3IFRIUkVFLkNhbnZhc1RleHR1cmUoYyk7XG4gICAgdGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICByZXR1cm4gdGV4O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCZWFtR3JhZGllbnRUZXh0dXJlKCk6IFRIUkVFLkNhbnZhc1RleHR1cmUge1xuICAgIGNvbnN0IGMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICBjLndpZHRoID0gNjQ7XG4gICAgYy5oZWlnaHQgPSAyNTY7XG4gICAgY29uc3QgY3R4ID0gYy5nZXRDb250ZXh0KCcyZCcpITtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIDI1Nik7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4wLCAncmdiYSgyNTUsMjU1LDI1NSwwLjk1KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMzUsICdyZ2JhKDI1NSwyNTUsMjU1LDAuNTUpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC43OCwgJ3JnYmEoMjU1LDI1NSwyNTUsMC4xNiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLjAsICdyZ2JhKDI1NSwyNTUsMjU1LDAuMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgNjQsIDI1Nik7XG4gICAgcmV0dXJuIG5ldyBUSFJFRS5DYW52YXNUZXh0dXJlKGMpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVMaWdodFBvb2xUZXh0dXJlKCk6IFRIUkVFLkNhbnZhc1RleHR1cmUge1xuICAgIGNvbnN0IGMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICBjLndpZHRoID0gMjU2O1xuICAgIGMuaGVpZ2h0ID0gMjU2O1xuICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgnMmQnKSE7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgxMjgsIDEyOCwgMTIsIDEyOCwgMTI4LCAxMjQpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDAuOTUpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjU1LDI1NSwyNTUsMC4zOCknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMjU1LDI1NSwwLjApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIDI1NiwgMjU2KTtcbiAgICBjb25zdCB0ZXggPSBuZXcgVEhSRUUuQ2FudmFzVGV4dHVyZShjKTtcbiAgICB0ZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHJldHVybiB0ZXg7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZvdXJ0aFdhbGxUZXh0dXJlKGJyb2tlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZm91cnRoV2FsbENhbnZhcy5nZXRDb250ZXh0KCcyZCcpITtcbiAgICBjb25zdCB3ID0gdGhpcy5mb3VydGhXYWxsQ2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmZvdXJ0aFdhbGxDYW52YXMuaGVpZ2h0O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBpZiAoIWJyb2tlbikge1xuICAgICAgLy8gSW50YWN0IGdsb3dpbmcgd2FybSBnbGFzcyBib3JkZXJcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNDUsIDE3OCwgODYsIDAuMDQpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDUsIDE3OCwgODYsIDAuMjQpJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgxMCwgMTAsIHcgLSAyMCwgaCAtIDIwKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAxODYsIDk4LCAwLjcyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDEwLCAxMCwgdyAtIDIwLCBoIC0gMjApO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyMjQsIDE3MiwgMC45MiknO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAzMHB4IHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KCdJTlZJU0lCTEUgRk9VUlRIIFdBTEwgXHUyMDIyIElOVEFDVCAoUkVBTElTTSknLCB3IC8gMiwgaCAvIDIgKyAxMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEJyb2tlbiBkYXNoZWQgY3lhbiBCcmVjaHRpYW4gYm91bmRhcnlcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDkyLCAyMTQsIDI1NSwgMC44MiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguc2V0TGluZURhc2goWzI4LCAxOF0pO1xuICAgICAgY3R4LnN0cm9rZVJlY3QoMTAsIDEwLCB3IC0gMjAsIGggLSAyMCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTMwLCAyMjYsIDI1NSwgMC45NSknO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAzMHB4IHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KCdGT1VSVEggV0FMTCBCUk9LRU4gXHUyMDIyIEVQSUMgVEhFQVRFUicsIHcgLyAyLCBoIC8gMiArIDExKTtcbiAgICB9XG4gICAgdGhpcy5mb3VydGhXYWxsVGV4Lm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUHJvamVjdGlvbkJhbm5lcihoZWFkbGluZTogc3RyaW5nLCBzdWJsaW5lOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnByb2plY3Rpb25DYW52YXMuZ2V0Q29udGV4dCgnMmQnKSE7XG4gICAgY29uc3QgdyA9IHRoaXMucHJvamVjdGlvbkNhbnZhcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5wcm9qZWN0aW9uQ2FudmFzLmhlaWdodDtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzExMTgyNCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gQm9sZCBCcmVjaHRpYW4gY3lhbi9hbWJlciBhY2NlbnQgYmFyc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzU0ZDJmZic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIDE2KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmNWE2NDInO1xuICAgIGN0eC5maWxsUmVjdCgwLCBoIC0gMTQsIHcsIDE0KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzU0ZDJmZic7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAyOHB4IHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ1BST0pFQ1RFRCBTT0NJQUwgRkFDVCBcdTIwMjIgRVBJQyBUSEVBVEVSJywgdyAvIDIsIDY2KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCA1MnB4IHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dChoZWFkbGluZSwgdyAvIDIsIDE1OCwgdyAtIDcyKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDE4NSc7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAzMnB4IHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dChzdWJsaW5lLCB3IC8gMiwgMjI2LCB3IC0gNzIpO1xuXG4gICAgdGhpcy5wcm9qZWN0aW9uVGV4Lm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRWFzZWxQbGFjYXJkKHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZWFzZWxQbGFjYXJkQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICAgIGNvbnN0IHcgPSB0aGlzLmVhc2VsUGxhY2FyZENhbnZhcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5lYXNlbFBsYWNhcmRDYW52YXMuaGVpZ2h0O1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y0ZWZlMic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMWExZTI2JztcbiAgICBjdHgubGluZVdpZHRoID0gMTQ7XG4gICAgY3R4LnN0cm9rZVJlY3QoMTIsIDEyLCB3IC0gMjQsIGggLSAyNCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyMxNDE4MjEnO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgNDJweCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdQTEFDQVJEJywgdyAvIDIsIDk1KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNiODMyMjcnO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMzhweCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgdyAvIDIsIDE5NiwgdyAtIDY0KTtcbiAgICB0aGlzLmVhc2VsUGxhY2FyZFRleC5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gIH1cbn1cbiIsICIvKiogQGltcG9ydCB7IE1hdHJpeDQgfSBmcm9tICd0aHJlZScgKi9cbmltcG9ydCB7IEJveDMgfSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBCWVRFU19QRVJfTk9ERSwgVUlOVDMyX1BFUl9OT0RFLCBERUZBVUxUX09QVElPTlMsIEZMT0FUMzJfRVBTSUxPTiB9IGZyb20gJy4vQ29uc3RhbnRzLmpzJztcbmltcG9ydCB7IGFycmF5VG9Cb3ggfSBmcm9tICcuLi91dGlscy9BcnJheUJveFV0aWxpdGllcy5qcyc7XG5pbXBvcnQgeyBJU19MRUFGLCBMRUZUX05PREUsIFJJR0hUX05PREUsIENPVU5ULCBPRkZTRVQgfSBmcm9tICcuL3V0aWxzL25vZGVCdWZmZXJVdGlscy5qcyc7XG5pbXBvcnQgeyBidWlsZFBhY2tlZFRyZWUgfSBmcm9tICcuL2J1aWxkL2J1aWxkVHJlZS5qcyc7XG5pbXBvcnQgeyBzaGFwZWNhc3QgYXMgc2hhcGVjYXN0RnVuYyB9IGZyb20gJy4vY2FzdC9zaGFwZWNhc3QuanMnO1xuaW1wb3J0IHsgYnZoY2FzdCB9IGZyb20gJy4vY2FzdC9idmhjYXN0LmpzJztcbmltcG9ydCB7IEJWSFRyYXZlcnNhbEhlbHBlciB9IGZyb20gJy4vQlZIVHJhdmVyc2FsSGVscGVyLmpzJztcblxuY29uc3QgX3RlbXBCb3ggPSAvKiBAX19QVVJFX18gKi8gbmV3IEJveDMoKTtcbmNvbnN0IF90ZW1wQnVmZmVyID0gLyogQF9fUFVSRV9fICovIG5ldyBGbG9hdDMyQXJyYXkoIDYgKTtcblxuLyoqXG4gKiBAY2FsbGJhY2sgQm91bmRzVHJhdmVyc2VPcmRlckNhbGxiYWNrXG4gKiBAcGFyYW0ge0JveDN9IGJveFxuICogQHJldHVybnMge251bWJlcn1cbiAqL1xuXG4vKipcbiAqIEBjYWxsYmFjayBJbnRlcnNlY3RzQm91bmRzQ2FsbGJhY2tcbiAqIEBwYXJhbSB7Qm94M30gYm94XG4gKiBAcGFyYW0ge2Jvb2xlYW59IGlzTGVhZlxuICogQHBhcmFtIHtudW1iZXJ8dW5kZWZpbmVkfSBzY29yZVxuICogQHBhcmFtIHtudW1iZXJ9IGRlcHRoXG4gKiBAcGFyYW0ge251bWJlcn0gbm9kZUluZGV4XG4gKiBAcmV0dXJucyB7bnVtYmVyfVxuICovXG5cbi8qKlxuICogQGNhbGxiYWNrIEludGVyc2VjdHNSYW5nZUNhbGxiYWNrXG4gKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0XG4gKiBAcGFyYW0ge251bWJlcn0gY291bnRcbiAqIEBwYXJhbSB7Ym9vbGVhbn0gY29udGFpbmVkXG4gKiBAcGFyYW0ge251bWJlcn0gZGVwdGhcbiAqIEBwYXJhbSB7bnVtYmVyfSBub2RlSW5kZXhcbiAqIEBwYXJhbSB7Qm94M30gYm94XG4gKiBAcmV0dXJucyB7Ym9vbGVhbn1cbiAqL1xuXG4vKipcbiAqIEBjYWxsYmFjayBJbnRlcnNlY3RzUmFuZ2VzQ2FsbGJhY2tcbiAqIEBwYXJhbSB7bnVtYmVyfSBvZmZzZXQxXG4gKiBAcGFyYW0ge251bWJlcn0gY291bnQxXG4gKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0MlxuICogQHBhcmFtIHtudW1iZXJ9IGNvdW50MlxuICogQHBhcmFtIHtudW1iZXJ9IGRlcHRoMVxuICogQHBhcmFtIHtudW1iZXJ9IG5vZGVJbmRleDFcbiAqIEBwYXJhbSB7bnVtYmVyfSBkZXB0aDJcbiAqIEBwYXJhbSB7bnVtYmVyfSBub2RlSW5kZXgyXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn1cbiAqL1xuXG4vKipcbiAqIEFic3RyYWN0IGJhc2UgY2xhc3MgZm9yIEJWSCBpbXBsZW1lbnRhdGlvbnMuIFByb3ZpZGVzIGNvcmUgdHJlZSB0cmF2ZXJzYWwgYW5kIHNwYXRpYWwgcXVlcnlcbiAqIG1ldGhvZHMuIFN1YmNsYXNzZXMgaW1wbGVtZW50IHByaW1pdGl2ZS1zcGVjaWZpYyBsb2dpYyBieSBvdmVycmlkaW5nIGB3cml0ZVByaW1pdGl2ZUJvdW5kc2BcbiAqIGFuZCByZWxhdGVkIGludGVybmFsIG1ldGhvZHMuXG4gKi9cbmV4cG9ydCBjbGFzcyBCVkgge1xuXG5cdGNvbnN0cnVjdG9yKCkge1xuXG5cdFx0dGhpcy5fcm9vdHMgPSBudWxsO1xuXHRcdHRoaXMucHJpbWl0aXZlQnVmZmVyID0gbnVsbDtcblx0XHR0aGlzLnByaW1pdGl2ZUJ1ZmZlclN0cmlkZSA9IG51bGw7XG5cblx0fVxuXG5cdGluaXQoIG9wdGlvbnMgKSB7XG5cblx0XHRvcHRpb25zID0ge1xuXHRcdFx0Li4uREVGQVVMVF9PUFRJT05TLFxuXHRcdFx0Li4ub3B0aW9ucyxcblx0XHR9O1xuXG5cdFx0aWYgKCAnbWF4TGVhZlNpemUnIGluIG9wdGlvbnMgKSB7XG5cblx0XHRcdGNvbnNvbGUud2FybiggJ0JWSDogXCJtYXhMZWFmU2l6ZVwiIG9wdGlvbiBoYXMgYmVlbiBkZXByZWNhdGVkLiBVc2UgXCJ0YXJnZXRMZWFmU2l6ZVwiLCBpbnN0ZWFkLicgKTtcblx0XHRcdG9wdGlvbnMgPSB7XG5cdFx0XHRcdC4uLm9wdGlvbnMsXG5cdFx0XHRcdHRhcmdldExlYWZTaXplOiBvcHRpb25zLm1heExlYWZTaXplLFxuXHRcdFx0fTtcblxuXHRcdH1cblxuXHRcdGJ1aWxkUGFja2VkVHJlZSggdGhpcywgb3B0aW9ucyApO1xuXG5cdH1cblxuXHRnZXRSb290UmFuZ2VzKCAvKiByYW5nZSAqLyApIHtcblxuXHRcdC8vIFRPRE86IGNhbiB3ZSBhdm9pZCBwYXNzaW5nIHJhbmdlIGluIGhlcmU/XG5cdFx0dGhyb3cgbmV3IEVycm9yKCAnQlZIOiBnZXRSb290UmFuZ2VzKCkgbm90IGltcGxlbWVudGVkJyApO1xuXG5cdH1cblxuXHQvLyB3cml0ZSB0aGUgaS10aCBwcmltaXRpdmUgYm91bmRzIGluIGEgNi12YWx1ZSBtaW4gLyBtYXggZm9ybWF0IHRvIHRoZSBidWZmZXJcblx0Ly8gc3RhcnRpbmcgYXQgdGhlIGdpdmVuIFwid3JpdGVPZmZzZXRcIlxuXHR3cml0ZVByaW1pdGl2ZUJvdW5kcyggLyogaSwgYnVmZmVyLCB3cml0ZU9mZnNldCAqLyApIHtcblxuXHRcdHRocm93IG5ldyBFcnJvciggJ0JWSDogd3JpdGVQcmltaXRpdmVCb3VuZHMoKSBub3QgaW1wbGVtZW50ZWQnICk7XG5cblx0fVxuXG5cdC8vIHdyaXRlcyB0aGUgdW5pb24gYm91bmRzIG9mIGFsbCBwcmltaXRpdmVzIGluIHRoZSBnaXZlbiByYW5nZSBpbiBhIG1pbiAvIG1heCBmb3JtYXRcblx0Ly8gdG8gdGhlIGJ1ZmZlclxuXHR3cml0ZVByaW1pdGl2ZVJhbmdlQm91bmRzKCBvZmZzZXQsIGNvdW50LCB0YXJnZXRCdWZmZXIsIGJhc2VJbmRleCApIHtcblxuXHRcdC8vIEluaXRpYWxpemUgYm91bmRzXG5cdFx0bGV0IG1pblggPSBJbmZpbml0eTtcblx0XHRsZXQgbWluWSA9IEluZmluaXR5O1xuXHRcdGxldCBtaW5aID0gSW5maW5pdHk7XG5cdFx0bGV0IG1heFggPSAtIEluZmluaXR5O1xuXHRcdGxldCBtYXhZID0gLSBJbmZpbml0eTtcblx0XHRsZXQgbWF4WiA9IC0gSW5maW5pdHk7XG5cblx0XHQvLyBjb21wdXRlIHVuaW9uIG9mIGFsbCBib3VuZHNcblx0XHRmb3IgKCBsZXQgaSA9IG9mZnNldCwgZW5kID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBlbmQ7IGkgKysgKSB7XG5cblx0XHRcdHRoaXMud3JpdGVQcmltaXRpdmVCb3VuZHMoIGksIF90ZW1wQnVmZmVyLCAwICk7XG5cblx0XHRcdC8vIGNvbXB1dGUgdW5pb25cblx0XHRcdGNvbnN0IFsgbHgsIGx5LCBseiwgcngsIHJ5LCByeiBdID0gX3RlbXBCdWZmZXI7XG5cdFx0XHRpZiAoIGx4IDwgbWluWCApIG1pblggPSBseDtcblx0XHRcdGlmICggcnggPiBtYXhYICkgbWF4WCA9IHJ4O1xuXHRcdFx0aWYgKCBseSA8IG1pblkgKSBtaW5ZID0gbHk7XG5cdFx0XHRpZiAoIHJ5ID4gbWF4WSApIG1heFkgPSByeTtcblx0XHRcdGlmICggbHogPCBtaW5aICkgbWluWiA9IGx6O1xuXHRcdFx0aWYgKCByeiA+IG1heFogKSBtYXhaID0gcno7XG5cblx0XHR9XG5cblx0XHQvLyB3cml0ZSBib3VuZHNcblx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIDAgXSA9IG1pblg7XG5cdFx0dGFyZ2V0QnVmZmVyWyBiYXNlSW5kZXggKyAxIF0gPSBtaW5ZO1xuXHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgMiBdID0gbWluWjtcblx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIDMgXSA9IG1heFg7XG5cdFx0dGFyZ2V0QnVmZmVyWyBiYXNlSW5kZXggKyA0IF0gPSBtYXhZO1xuXHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgNSBdID0gbWF4WjtcblxuXHRcdHJldHVybiB0YXJnZXRCdWZmZXI7XG5cblx0fVxuXG5cdGNvbXB1dGVQcmltaXRpdmVCb3VuZHMoIG9mZnNldCwgY291bnQsIHRhcmdldEJ1ZmZlciApIHtcblxuXHRcdGNvbnN0IGJvdW5kc09mZnNldCA9IHRhcmdldEJ1ZmZlci5vZmZzZXQgfHwgMDtcblx0XHRmb3IgKCBsZXQgaSA9IG9mZnNldCwgZW5kID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBlbmQ7IGkgKysgKSB7XG5cblx0XHRcdHRoaXMud3JpdGVQcmltaXRpdmVCb3VuZHMoIGksIF90ZW1wQnVmZmVyLCAwICk7XG5cblx0XHRcdC8vIGNvbnN0cnVjdGlvbiBwcmltaXRpdmUgYm91bmRzIHJlcXVpcmVzIGEgY2VudGVyICsgaGFsZiBleHRlbnRzIGZvcm1hdFxuXHRcdFx0Y29uc3QgWyBseCwgbHksIGx6LCByeCwgcnksIHJ6IF0gPSBfdGVtcEJ1ZmZlcjtcblxuXHRcdFx0Y29uc3QgY3ggPSAoIGx4ICsgcnggKSAvIDI7XG5cdFx0XHRjb25zdCBjeSA9ICggbHkgKyByeSApIC8gMjtcblx0XHRcdGNvbnN0IGN6ID0gKCBseiArIHJ6ICkgLyAyO1xuXG5cdFx0XHRjb25zdCBoeCA9ICggcnggLSBseCApIC8gMjtcblx0XHRcdGNvbnN0IGh5ID0gKCByeSAtIGx5ICkgLyAyO1xuXHRcdFx0Y29uc3QgaHogPSAoIHJ6IC0gbHogKSAvIDI7XG5cblx0XHRcdGNvbnN0IGJhc2VJbmRleCA9ICggaSAtIGJvdW5kc09mZnNldCApICogNjtcblx0XHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgMCBdID0gY3g7XG5cdFx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIDEgXSA9IGh4ICsgKCBNYXRoLmFicyggY3ggKSArIGh4ICkgKiBGTE9BVDMyX0VQU0lMT047XG5cdFx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIDIgXSA9IGN5O1xuXHRcdFx0dGFyZ2V0QnVmZmVyWyBiYXNlSW5kZXggKyAzIF0gPSBoeSArICggTWF0aC5hYnMoIGN5ICkgKyBoeSApICogRkxPQVQzMl9FUFNJTE9OO1xuXHRcdFx0dGFyZ2V0QnVmZmVyWyBiYXNlSW5kZXggKyA0IF0gPSBjejtcblx0XHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgNSBdID0gaHogKyAoIE1hdGguYWJzKCBjeiApICsgaHogKSAqIEZMT0FUMzJfRVBTSUxPTjtcblxuXHRcdH1cblxuXHRcdHJldHVybiB0YXJnZXRCdWZmZXI7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBBZGp1c3RzIGFsbCBwcmltaXRpdmUgb2Zmc2V0cyBzdG9yZWQgaW4gdGhlIEJWSCBsZWFmIG5vZGVzIGJ5IHRoZSBnaXZlbiB2YWx1ZS4gVXNlZnVsIHdoZW5cblx0ICogZ2VvbWV0cnkgYnVmZmVycyBoYXZlIGJlZW4gc2hpZnRlZCBvciBjb21wYWN0ZWQgKGUuZy4gd2hlbiBtZXJnaW5nIGdlb21ldHJpZXMpLlxuXHQgKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0XG5cdCAqL1xuXHRzaGlmdFByaW1pdGl2ZU9mZnNldHMoIG9mZnNldCApIHtcblxuXHRcdGNvbnN0IGluZGlyZWN0QnVmZmVyID0gdGhpcy5faW5kaXJlY3RCdWZmZXI7XG5cdFx0aWYgKCBpbmRpcmVjdEJ1ZmZlciApIHtcblxuXHRcdFx0Ly8gdGhlIG9mZnNldHMgYXJlIGVtYmVkZGVkIGluIHRoZSBpbmRpcmVjdCBidWZmZXJcblx0XHRcdGZvciAoIGxldCBpID0gMCwgbCA9IGluZGlyZWN0QnVmZmVyLmxlbmd0aDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdFx0aW5kaXJlY3RCdWZmZXJbIGkgXSArPSBvZmZzZXQ7XG5cblx0XHRcdH1cblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdC8vIG9mZnNldHMgYXJlIGVtYmVkZGVkIGluIHRoZSBsZWFmIG5vZGVzXG5cdFx0XHRjb25zdCByb290cyA9IHRoaXMuX3Jvb3RzO1xuXHRcdFx0Zm9yICggbGV0IHJvb3RJbmRleCA9IDA7IHJvb3RJbmRleCA8IHJvb3RzLmxlbmd0aDsgcm9vdEluZGV4ICsrICkge1xuXG5cdFx0XHRcdGNvbnN0IHJvb3QgPSByb290c1sgcm9vdEluZGV4IF07XG5cdFx0XHRcdGNvbnN0IHVpbnQzMkFycmF5ID0gbmV3IFVpbnQzMkFycmF5KCByb290ICk7XG5cdFx0XHRcdGNvbnN0IHVpbnQxNkFycmF5ID0gbmV3IFVpbnQxNkFycmF5KCByb290ICk7XG5cdFx0XHRcdGNvbnN0IHRvdGFsTm9kZXMgPSByb290LmJ5dGVMZW5ndGggLyBCWVRFU19QRVJfTk9ERTtcblx0XHRcdFx0Zm9yICggbGV0IG5vZGUgPSAwOyBub2RlIDwgdG90YWxOb2Rlczsgbm9kZSArKyApIHtcblxuXHRcdFx0XHRcdGNvbnN0IG5vZGUzMkluZGV4ID0gVUlOVDMyX1BFUl9OT0RFICogbm9kZTtcblx0XHRcdFx0XHRjb25zdCBub2RlMTZJbmRleCA9IDIgKiBub2RlMzJJbmRleDtcblx0XHRcdFx0XHRpZiAoIElTX0xFQUYoIG5vZGUxNkluZGV4LCB1aW50MTZBcnJheSApICkge1xuXG5cdFx0XHRcdFx0XHQvLyBvZmZzZXQgdmFsdWVcblx0XHRcdFx0XHRcdHVpbnQzMkFycmF5WyBub2RlMzJJbmRleCArIDYgXSArPSBvZmZzZXQ7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBUcmF2ZXJzZXMgYWxsIG5vZGVzIG9mIHRoZSBCVkgsIGludm9raW5nIGEgY2FsbGJhY2sgZm9yIGVhY2ggbm9kZS5cblx0ICpcblx0ICogRm9yIGxlYWYgbm9kZXMgdGhlIGNhbGxiYWNrIHJlY2VpdmVzIGAoIGRlcHRoLCBpc0xlYWYsIGJvdW5kaW5nRGF0YSwgb2Zmc2V0LCBjb3VudCApYC5cblx0ICogRm9yIGludGVybmFsIG5vZGVzIGl0IHJlY2VpdmVzIGAoIGRlcHRoLCBpc0xlYWYsIGJvdW5kaW5nRGF0YSwgc3BsaXRBeGlzIClgIGFuZCBtYXlcblx0ICogcmV0dXJuIGB0cnVlYCB0byBzdG9wIGRlc2NlbmRpbmcgaW50byB0aGF0IG5vZGUncyBjaGlsZHJlbi5cblx0ICpcblx0ICogQHBhcmFtIHtGdW5jdGlvbn0gY2FsbGJhY2tcblx0ICogQHBhcmFtIHtudW1iZXJ9IFtyb290SW5kZXg9MF1cblx0ICovXG5cdHRyYXZlcnNlKCBjYWxsYmFjaywgcm9vdEluZGV4ID0gMCApIHtcblxuXHRcdEJWSFRyYXZlcnNhbEhlbHBlci5zZXRCVkgoIHRoaXMsIHJvb3RJbmRleCApO1xuXHRcdEJWSFRyYXZlcnNhbEhlbHBlci50cmF2ZXJzZSggY2FsbGJhY2sgKTtcblx0XHRCVkhUcmF2ZXJzYWxIZWxwZXIucmVzZXQoKTtcblxuXHR9XG5cblx0LyoqXG5cdCAqIFJlZml0cyBhbGwgQlZIIG5vZGUgYm91bmRzIHRvIHJlZmxlY3QgdGhlIGN1cnJlbnQgcHJpbWl0aXZlIHBvc2l0aW9ucy4gRmFzdGVyIHRoYW5cblx0ICogcmVidWlsZGluZyB0aGUgQlZIIGJ1dCBwcm9kdWNlcyBhIGxlc3Mgb3B0aW1hbCB0cmVlIGFmdGVyIGxhcmdlIHZlcnRleCBkZWZvcm1hdGlvbnMuXG5cdCAqL1xuXHRyZWZpdCggLyogbm9kZUluZGljZXMgPSBudWxsICovICkge1xuXG5cdFx0Ly8gVE9ETzogYWRkIHN1cHBvcnQgZm9yIFwibm9kZUluZGljZXNcIlxuXHRcdC8vIGlmICggbm9kZUluZGljZXMgJiYgQXJyYXkuaXNBcnJheSggbm9kZUluZGljZXMgKSApIHtcblxuXHRcdC8vIFx0bm9kZUluZGljZXMgPSBuZXcgU2V0KCBub2RlSW5kaWNlcyApO1xuXG5cdFx0Ly8gfVxuXG5cdFx0Y29uc3Qgcm9vdHMgPSB0aGlzLl9yb290cztcblx0XHRmb3IgKCBsZXQgcm9vdEluZGV4ID0gMCwgcm9vdENvdW50ID0gcm9vdHMubGVuZ3RoOyByb290SW5kZXggPCByb290Q291bnQ7IHJvb3RJbmRleCArKyApIHtcblxuXHRcdFx0Y29uc3QgYnVmZmVyID0gcm9vdHNbIHJvb3RJbmRleCBdO1xuXHRcdFx0Y29uc3QgdWludDMyQXJyYXkgPSBuZXcgVWludDMyQXJyYXkoIGJ1ZmZlciApO1xuXHRcdFx0Y29uc3QgdWludDE2QXJyYXkgPSBuZXcgVWludDE2QXJyYXkoIGJ1ZmZlciApO1xuXHRcdFx0Y29uc3QgZmxvYXQzMkFycmF5ID0gbmV3IEZsb2F0MzJBcnJheSggYnVmZmVyICk7XG5cdFx0XHRjb25zdCB0b3RhbE5vZGVzID0gYnVmZmVyLmJ5dGVMZW5ndGggLyBCWVRFU19QRVJfTk9ERTtcblxuXHRcdFx0Ly8gVHJhdmVyc2Ugbm9kZXMgZnJvbSByaWdodCB0byBsZWZ0IHNvIGNoaWxkcmVuIGFyZSB1cGRhdGVkIGJlZm9yZSBwYXJlbnRzXG5cdFx0XHRmb3IgKCBsZXQgbm9kZUluZGV4ID0gdG90YWxOb2RlcyAtIDE7IG5vZGVJbmRleCA+PSAwOyBub2RlSW5kZXggLS0gKSB7XG5cblx0XHRcdFx0Y29uc3Qgbm9kZUluZGV4MzIgPSBub2RlSW5kZXggKiBVSU5UMzJfUEVSX05PREU7XG5cdFx0XHRcdGNvbnN0IG5vZGVJbmRleDE2ID0gbm9kZUluZGV4MzIgKiAyO1xuXHRcdFx0XHRjb25zdCBpc0xlYWYgPSBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblxuXHRcdFx0XHRpZiAoIGlzTGVhZiApIHtcblxuXHRcdFx0XHRcdC8vIGdldCB0aGUgYm91bmRzXG5cdFx0XHRcdFx0Y29uc3Qgb2Zmc2V0ID0gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRcdFx0XHRjb25zdCBjb3VudCA9IENPVU5UKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblx0XHRcdFx0XHR0aGlzLndyaXRlUHJpbWl0aXZlUmFuZ2VCb3VuZHMoIG9mZnNldCwgY291bnQsIF90ZW1wQnVmZmVyLCAwICk7XG5cblx0XHRcdFx0XHQvLyB3cml0ZSBkaXJlY3RseSB0byBub2RlIGJvdW5kcyAoYWxyZWFkeSBpbiBtaW4vbWF4IGZvcm1hdClcblx0XHRcdFx0XHRmbG9hdDMyQXJyYXkuc2V0KCBfdGVtcEJ1ZmZlciwgbm9kZUluZGV4MzIgKTtcblxuXHRcdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdFx0Y29uc3QgbGVmdCA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblx0XHRcdFx0XHRjb25zdCByaWdodCA9IFJJR0hUX05PREUoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXG5cdFx0XHRcdFx0Ly8gVW5pb24gdGhlIGJvdW5kcyBvZiBsZWZ0IGFuZCByaWdodCBjaGlsZHJlblxuXHRcdFx0XHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdFx0XHRcdGNvbnN0IGxlZnRNaW4gPSBmbG9hdDMyQXJyYXlbIGxlZnQgKyBpIF07XG5cdFx0XHRcdFx0XHRjb25zdCBsZWZ0TWF4ID0gZmxvYXQzMkFycmF5WyBsZWZ0ICsgaSArIDMgXTtcblx0XHRcdFx0XHRcdGNvbnN0IHJpZ2h0TWluID0gZmxvYXQzMkFycmF5WyByaWdodCArIGkgXTtcblx0XHRcdFx0XHRcdGNvbnN0IHJpZ2h0TWF4ID0gZmxvYXQzMkFycmF5WyByaWdodCArIGkgKyAzIF07XG5cblx0XHRcdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyBpIF0gPSBsZWZ0TWluIDwgcmlnaHRNaW4gPyBsZWZ0TWluIDogcmlnaHRNaW47XG5cdFx0XHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgaSArIDMgXSA9IGxlZnRNYXggPiByaWdodE1heCA/IGxlZnRNYXggOiByaWdodE1heDtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHR9XG5cblx0LyoqXG5cdCAqIENvbXB1dGVzIHRoZSBheGlzLWFsaWduZWQgYm91bmRpbmcgYm94IG9mIGFsbCBwcmltaXRpdmVzIGluIHRoZSBCVkguXG5cdCAqIEBwYXJhbSB7Qm94M30gdGFyZ2V0IC0gVGFyZ2V0IGJveCB0byB3cml0ZSB0aGUgcmVzdWx0IGludG8uXG5cdCAqIEByZXR1cm5zIHtCb3gzfVxuXHQgKi9cblx0Z2V0Qm91bmRpbmdCb3goIHRhcmdldCApIHtcblxuXHRcdHRhcmdldC5tYWtlRW1wdHkoKTtcblxuXHRcdGNvbnN0IHJvb3RzID0gdGhpcy5fcm9vdHM7XG5cdFx0cm9vdHMuZm9yRWFjaCggYnVmZmVyID0+IHtcblxuXHRcdFx0YXJyYXlUb0JveCggMCwgbmV3IEZsb2F0MzJBcnJheSggYnVmZmVyICksIF90ZW1wQm94ICk7XG5cdFx0XHR0YXJnZXQudW5pb24oIF90ZW1wQm94ICk7XG5cblx0XHR9ICk7XG5cblx0XHRyZXR1cm4gdGFyZ2V0O1xuXG5cdH1cblxuXHQvKipcblx0ICogQSBnZW5lcmFsaXplZCB0cmF2ZXJzYWwgZnVuY3Rpb24gZm9yIHBlcmZvcm1pbmcgc3BhdGlhbCBxdWVyaWVzIGFnYWluc3QgdGhlIEJWSC4gUmV0dXJuc1xuXHQgKiBgdHJ1ZWAgYXMgc29vbiBhcyBhIHByaW1pdGl2ZSBoYXMgYmVlbiByZXBvcnRlZCBhcyBpbnRlcnNlY3RlZC4gVGhlIHRyZWUgaXMgdHJhdmVyc2VkXG5cdCAqIGRlcHRoLWZpcnN0OyBgYm91bmRzVHJhdmVyc2VPcmRlcmAgY29udHJvbHMgd2hpY2ggY2hpbGQgaXMgdmlzaXRlZCBmaXJzdC4gUmV0dXJuaW5nXG5cdCAqIGBDT05UQUlORURgIGZyb20gYGludGVyc2VjdHNCb3VuZHNgIHNraXBzIGZ1cnRoZXIgY2hpbGQgdHJhdmVyc2FsIGFuZCBpbnRlcnNlY3RzIGFsbFxuXHQgKiBwcmltaXRpdmVzIGluIHRoYXQgc3VidHJlZSBpbW1lZGlhdGVseS5cblx0ICpcblx0ICogQHBhcmFtIHtPYmplY3R9IGNhbGxiYWNrc1xuXHQgKiBAcGFyYW0ge0ludGVyc2VjdHNCb3VuZHNDYWxsYmFja30gY2FsbGJhY2tzLmludGVyc2VjdHNCb3VuZHNcblx0ICogQHBhcmFtIHtJbnRlcnNlY3RzUmFuZ2VDYWxsYmFja30gW2NhbGxiYWNrcy5pbnRlcnNlY3RzUmFuZ2VdXG5cdCAqIEBwYXJhbSB7Qm91bmRzVHJhdmVyc2VPcmRlckNhbGxiYWNrfSBbY2FsbGJhY2tzLmJvdW5kc1RyYXZlcnNlT3JkZXJdXG5cdCAqIEByZXR1cm5zIHtib29sZWFufVxuXHQgKi9cblx0Ly8gVE9ETzogc2VlIGlmIHdlIGNhbiBnZXQgcmlkIG9mIFwiaXRlcmF0ZUZ1bmNcIiBoZXJlIGFzIHdlbGwgYXMgdGhlIHByaW1pdGl2ZSBzbyB0aGUgZnVuY3Rpb25cblx0Ly8gQVBJIGFsaWducyB3aXRoIHRoZSBcInNoYXBlY2FzdFwiIGltcGxlbWVudGF0aW9uXG5cdHNoYXBlY2FzdCggY2FsbGJhY2tzICkge1xuXG5cdFx0Ly8gVE9ETzogY2FuIHdlIGdldCByaWQgb2YgXCJzY3JhdGNoUHJpbWl0aXZlXCIgYW5kIC8gb3IgXCJpdGVyYXRlXCI/IE9yIG1lcmdlIHRoZW0gc29tZWhvd1xuXHRcdGxldCB7XG5cdFx0XHRib3VuZHNUcmF2ZXJzZU9yZGVyLFxuXHRcdFx0aW50ZXJzZWN0c0JvdW5kcyxcblx0XHRcdGludGVyc2VjdHNSYW5nZSxcblx0XHRcdGludGVyc2VjdHNQcmltaXRpdmUsXG5cdFx0XHRzY3JhdGNoUHJpbWl0aXZlLFxuXHRcdFx0aXRlcmF0ZSxcblx0XHR9ID0gY2FsbGJhY2tzO1xuXG5cdFx0Ly8gd3JhcCB0aGUgaW50ZXJzZWN0c1JhbmdlIGZ1bmN0aW9uXG5cdFx0aWYgKCBpbnRlcnNlY3RzUmFuZ2UgJiYgaW50ZXJzZWN0c1ByaW1pdGl2ZSApIHtcblxuXHRcdFx0Y29uc3Qgb3JpZ2luYWxJbnRlcnNlY3RzUmFuZ2UgPSBpbnRlcnNlY3RzUmFuZ2U7XG5cdFx0XHRpbnRlcnNlY3RzUmFuZ2UgPSAoIG9mZnNldCwgY291bnQsIGNvbnRhaW5lZCwgZGVwdGgsIG5vZGVJbmRleCApID0+IHtcblxuXHRcdFx0XHRpZiAoICEgb3JpZ2luYWxJbnRlcnNlY3RzUmFuZ2UoIG9mZnNldCwgY291bnQsIGNvbnRhaW5lZCwgZGVwdGgsIG5vZGVJbmRleCApICkge1xuXG5cdFx0XHRcdFx0cmV0dXJuIGl0ZXJhdGUoIG9mZnNldCwgY291bnQsIHRoaXMsIGludGVyc2VjdHNQcmltaXRpdmUsIGNvbnRhaW5lZCwgZGVwdGgsIHNjcmF0Y2hQcmltaXRpdmUgKTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdH07XG5cblx0XHR9IGVsc2UgaWYgKCAhIGludGVyc2VjdHNSYW5nZSApIHtcblxuXHRcdFx0aWYgKCBpbnRlcnNlY3RzUHJpbWl0aXZlICkge1xuXG5cdFx0XHRcdGludGVyc2VjdHNSYW5nZSA9ICggb2Zmc2V0LCBjb3VudCwgY29udGFpbmVkLCBkZXB0aCApID0+IHtcblxuXHRcdFx0XHRcdHJldHVybiBpdGVyYXRlKCBvZmZzZXQsIGNvdW50LCB0aGlzLCBpbnRlcnNlY3RzUHJpbWl0aXZlLCBjb250YWluZWQsIGRlcHRoLCBzY3JhdGNoUHJpbWl0aXZlICk7XG5cblx0XHRcdFx0fTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRpbnRlcnNlY3RzUmFuZ2UgPSAoIG9mZnNldCwgY291bnQsIGNvbnRhaW5lZCApID0+IHtcblxuXHRcdFx0XHRcdHJldHVybiBjb250YWluZWQ7XG5cblx0XHRcdFx0fTtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Ly8gcnVuIHNoYXBlY2FzdFxuXHRcdGxldCByZXN1bHQgPSBmYWxzZTtcblx0XHRsZXQgbm9kZU9mZnNldCA9IDA7XG5cdFx0Y29uc3Qgcm9vdHMgPSB0aGlzLl9yb290cztcblx0XHRmb3IgKCBsZXQgaSA9IDAsIGwgPSByb290cy5sZW5ndGg7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRjb25zdCByb290ID0gcm9vdHNbIGkgXTtcblx0XHRcdHJlc3VsdCA9IHNoYXBlY2FzdEZ1bmMoIHRoaXMsIGksIGludGVyc2VjdHNCb3VuZHMsIGludGVyc2VjdHNSYW5nZSwgYm91bmRzVHJhdmVyc2VPcmRlciwgbm9kZU9mZnNldCApO1xuXG5cdFx0XHRpZiAoIHJlc3VsdCApIHtcblxuXHRcdFx0XHRicmVhaztcblxuXHRcdFx0fVxuXG5cdFx0XHRub2RlT2Zmc2V0ICs9IHJvb3QuYnl0ZUxlbmd0aCAvIEJZVEVTX1BFUl9OT0RFO1xuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIHJlc3VsdDtcblxuXHR9XG5cblx0LyoqXG5cdCAqIFNpbXVsdGFuZW91c2x5IHRyYXZlcnNlcyB0d28gQlZIIHN0cnVjdHVyZXMgdG8gZmluZCBpbnRlcnNlY3RpbmcgcHJpbWl0aXZlIHBhaXJzLiBSZXR1cm5zXG5cdCAqIGB0cnVlYCBhcyBzb29uIGFzIGFueSBpbnRlcnNlY3Rpb24gaXMgcmVwb3J0ZWQuIEJvdGggdHJlZXMgYXJlIHRyYXZlcnNlZCBkZXB0aC1maXJzdCB3aXRoXG5cdCAqIGFsdGVybmF0aW5nIGRlc2NlbnQuIGBtYXRyaXhUb0xvY2FsYCB0cmFuc2Zvcm1zIGBvdGhlckJ2aGAgaW50byB0aGUgbG9jYWwgc3BhY2Ugb2YgdGhpcyBCVkguXG5cdCAqXG5cdCAqIEBwYXJhbSB7QlZIfSBvdGhlckJ2aFxuXHQgKiBAcGFyYW0ge01hdHJpeDR9IG1hdHJpeFRvTG9jYWxcblx0ICogQHBhcmFtIHtPYmplY3R9IGNhbGxiYWNrc1xuXHQgKiBAcGFyYW0ge0ludGVyc2VjdHNSYW5nZXNDYWxsYmFja30gY2FsbGJhY2tzLmludGVyc2VjdHNSYW5nZXNcblx0ICogQHJldHVybnMge2Jvb2xlYW59XG5cdCAqL1xuXHRidmhjYXN0KCBvdGhlckJ2aCwgbWF0cml4VG9Mb2NhbCwgY2FsbGJhY2tzICkge1xuXG5cdFx0bGV0IHsgaW50ZXJzZWN0c1JhbmdlcyB9ID0gY2FsbGJhY2tzO1xuXHRcdHJldHVybiBidmhjYXN0KCB0aGlzLCBvdGhlckJ2aCwgbWF0cml4VG9Mb2NhbCwgaW50ZXJzZWN0c1JhbmdlcyApO1xuXG5cblx0fVxuXG59XG4iLCAiLy8gU3BsaXQgc3RyYXRlZ3kgY29uc3RhbnRzXG5cbi8qKlxuICogT3B0aW9uIGZvciBzcGxpdHRpbmcgZWFjaCBCVkggbm9kZSBkb3duIHRoZSBjZW50ZXIgb2YgdGhlIGxvbmdlc3QgYXhpcyBvZiB0aGUgYm91bmRzLlxuICpcbiAqIFRoaXMgaXMgdGhlIGZhc3Rlc3QgY29uc3RydWN0aW9uIG9wdGlvbiBhbmQgd2lsbCB5aWVsZCBhIGdvb2QsIHBlcmZvcm1hbnQgYm91bmRzLlxuICogQHR5cGUge251bWJlcn1cbiAqL1xuZXhwb3J0IGNvbnN0IENFTlRFUiA9IDA7XG5cbi8qKlxuICogT3B0aW9uIGZvciBzcGxpdHRpbmcgZWFjaCBCVkggbm9kZSBhdCB0aGUgYXZlcmFnZSBwb2ludCBhbG9uZyB0aGUgbG9uZ2VzdCBheGlzIGZvclxuICogYWxsIHRyaWFuZ2xlIGNlbnRyb2lkcyBpbiB0aGUgYm91bmRzLlxuICpcbiAqIFRoaXMgc3RyYXRlZ3kgbWF5IGJlIGJldHRlciB0aGFuIGBDRU5URVJgIHdpdGggc29tZSBnZW9tZXRyeS5cbiAqIEB0eXBlIHtudW1iZXJ9XG4gKi9cbmV4cG9ydCBjb25zdCBBVkVSQUdFID0gMTtcblxuLyoqXG4gKiBPcHRpb24gdG8gdXNlIGEgU3VyZmFjZSBBcmVhIEhldXJpc3RpYyB0byBzcGxpdCB0aGUgYm91bmRzIG1vcmUgb3B0aW1hbGx5LiBUaGlzIFNBSFxuICogaW1wbGVtZW50YXRpb24gdGVzdHMgOCBkaXNjcmV0ZSBzcGxpdHMgaW4gZWFjaCBub2RlIGFsb25nIGVhY2ggYXhpcyB0byBkZXRlcm1pbmVcbiAqIHdoaWNoIHNwbGl0IGlzIHRoZSBsb3dlc3QgY29zdCwgb3IgZXZlcnkgcHJpbWl0aXZlIGNlbnRlciBpbiBzbWFsbCBub2Rlcy5cbiAqXG4gKiBUaGlzIGlzIHRoZSBzbG93ZXN0IGNvbnN0cnVjdGlvbiBvcHRpb24gYnV0IHdpbGwgeWllbGQgdGhlIGJlc3QgYm91bmRzIG9mIHRoZSB0aHJlZVxuICogb3B0aW9ucyBhbmQgdXNlIHRoZSBsZWFzdCBtZW1vcnkuXG4gKiBAdHlwZSB7bnVtYmVyfVxuICovXG5leHBvcnQgY29uc3QgU0FIID0gMjtcblxuLy8gVHJhdmVyc2FsIGNvbnN0YW50c1xuXG4vKipcbiAqIEluZGljYXRlcyB0aGUgc2hhcGUgZGlkIG5vdCBpbnRlcnNlY3QgdGhlIGdpdmVuIGJvdW5kaW5nIGJveC5cbiAqIEB0eXBlIHtudW1iZXJ9XG4gKi9cbmV4cG9ydCBjb25zdCBOT1RfSU5URVJTRUNURUQgPSAwO1xuXG4vKipcbiAqIEluZGljYXRlcyB0aGUgc2hhcGUgZGlkIGludGVyc2VjdCB0aGUgZ2l2ZW4gYm91bmRpbmcgYm94LlxuICogQHR5cGUge251bWJlcn1cbiAqL1xuZXhwb3J0IGNvbnN0IElOVEVSU0VDVEVEID0gMTtcblxuLyoqXG4gKiBJbmRpY2F0ZSB0aGUgc2hhcGUgZW50aXJlbHkgY29udGFpbnMgdGhlIGdpdmVuIGJvdW5kaW5nIGJveC5cbiAqIEB0eXBlIHtudW1iZXJ9XG4gKi9cbmV4cG9ydCBjb25zdCBDT05UQUlORUQgPSAyO1xuXG4vKipcbiAqIEluZGljYXRlcyB0aGUgc2hhcGUgaW50ZXJzZWN0ZWQgdGhlIGdpdmVuIHJhbmdlIGFuZCB0aGUgdHJhdmVyc2FsIHNob3VsZCBzdG9wLlxuICogQHR5cGUge251bWJlcn1cbiAqL1xuZXhwb3J0IGNvbnN0IFNUT1BfVFJBVkVSU0FMID0gMztcblxuLy8gU0FIIGNvc3QgY29uc3RhbnRzXG4vLyBUT0RPOiBob25lIHRoZXNlIGNvc3RzIG1vcmUuIFRoZSByZWxhdGl2ZSBkaWZmZXJlbmNlIGJldHdlZW4gdGhlbSBzaG91bGQgYmUgdGhlXG4vLyBkaWZmZXJlbmNlIGluIG1lYXN1cmVkIHRpbWUgdG8gcGVyZm9ybSBhIHByaW1pdGl2ZSBpbnRlcnNlY3Rpb24gdnMgdHJhdmVyc2luZ1xuLy8gYm91bmRzLlxuLy8gVE9ETzogY291bGQgYmUgdHVuZWQgcGVyIHByaW1pdGl2ZSB0eXBlICh0cmlhbmdsZXMgdnMgbGluZXMgdnMgcG9pbnRzKVxuZXhwb3J0IGNvbnN0IFBSSU1JVElWRV9JTlRFUlNFQ1RfQ09TVCA9IDEuMjU7XG5leHBvcnQgY29uc3QgVFJBVkVSU0FMX0NPU1QgPSAxO1xuXG5cbi8vIEJ1aWxkIGNvbnN0YW50c1xuZXhwb3J0IGNvbnN0IEJZVEVTX1BFUl9OT0RFID0gNiAqIDQgKyA0ICsgNDtcbmV4cG9ydCBjb25zdCBVSU5UMzJfUEVSX05PREUgPSBCWVRFU19QRVJfTk9ERSAvIDQ7XG5leHBvcnQgY29uc3QgSVNfTEVBRk5PREVfRkxBRyA9IDB4RkZGRjtcblxuLy8gQml0IG1hc2tzIGZvciAzMiBiaXQgbm9kZSBkYXRhXG5leHBvcnQgY29uc3QgTEVBRk5PREVfTUFTS18zMiA9IElTX0xFQUZOT0RFX0ZMQUcgPDwgMTY7XG5cbi8vIEVQU0lMT04gZm9yIGNvbXB1dGluZyBmbG9hdGluZyBwb2ludCBlcnJvciBkdXJpbmcgYnVpbGRcbi8vIGh0dHBzOi8vZW4ud2lraXBlZGlhLm9yZy93aWtpL01hY2hpbmVfZXBzaWxvbiNWYWx1ZXNfZm9yX3N0YW5kYXJkX2hhcmR3YXJlX2Zsb2F0aW5nX3BvaW50X2FyaXRobWV0aWNzXG5leHBvcnQgY29uc3QgRkxPQVQzMl9FUFNJTE9OID0gTWF0aC5wb3coIDIsIC0gMjQgKTtcblxuZXhwb3J0IGNvbnN0IFNLSVBfR0VORVJBVElPTiA9IFN5bWJvbCggJ1NLSVBfR0VORVJBVElPTicgKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfT1BUSU9OUyA9IHtcblx0c3RyYXRlZ3k6IENFTlRFUixcblx0bWF4RGVwdGg6IDQwLFxuXHR0YXJnZXRMZWFmU2l6ZTogMTAsXG5cdHVzZVNoYXJlZEFycmF5QnVmZmVyOiBmYWxzZSxcblx0c2V0Qm91bmRpbmdCb3g6IHRydWUsXG5cdG9uUHJvZ3Jlc3M6IG51bGwsXG5cdGluZGlyZWN0OiBmYWxzZSxcblx0dmVyYm9zZTogdHJ1ZSxcblx0cmFuZ2U6IG51bGwsXG5cdFsgU0tJUF9HRU5FUkFUSU9OIF06IGZhbHNlLFxufTtcblxuIiwgImV4cG9ydCBmdW5jdGlvbiBhcnJheVRvQm94KCBub2RlSW5kZXgzMiwgYXJyYXksIHRhcmdldCApIHtcblxuXHR0YXJnZXQubWluLnggPSBhcnJheVsgbm9kZUluZGV4MzIgXTtcblx0dGFyZ2V0Lm1pbi55ID0gYXJyYXlbIG5vZGVJbmRleDMyICsgMSBdO1xuXHR0YXJnZXQubWluLnogPSBhcnJheVsgbm9kZUluZGV4MzIgKyAyIF07XG5cblx0dGFyZ2V0Lm1heC54ID0gYXJyYXlbIG5vZGVJbmRleDMyICsgMyBdO1xuXHR0YXJnZXQubWF4LnkgPSBhcnJheVsgbm9kZUluZGV4MzIgKyA0IF07XG5cdHRhcmdldC5tYXgueiA9IGFycmF5WyBub2RlSW5kZXgzMiArIDUgXTtcblxuXHRyZXR1cm4gdGFyZ2V0O1xuXG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYWtlRW1wdHlCb3VuZHMoIHRhcmdldCApIHtcblxuXHR0YXJnZXRbIDAgXSA9IHRhcmdldFsgMSBdID0gdGFyZ2V0WyAyIF0gPSBJbmZpbml0eTtcblx0dGFyZ2V0WyAzIF0gPSB0YXJnZXRbIDQgXSA9IHRhcmdldFsgNSBdID0gLSBJbmZpbml0eTtcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TG9uZ2VzdEVkZ2VJbmRleCggYm91bmRzICkge1xuXG5cdGxldCBzcGxpdERpbUlkeCA9IC0gMTtcblx0bGV0IHNwbGl0RGlzdCA9IC0gSW5maW5pdHk7XG5cblx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdGNvbnN0IGRpc3QgPSBib3VuZHNbIGkgKyAzIF0gLSBib3VuZHNbIGkgXTtcblx0XHRpZiAoIGRpc3QgPiBzcGxpdERpc3QgKSB7XG5cblx0XHRcdHNwbGl0RGlzdCA9IGRpc3Q7XG5cdFx0XHRzcGxpdERpbUlkeCA9IGk7XG5cblx0XHR9XG5cblx0fVxuXG5cdHJldHVybiBzcGxpdERpbUlkeDtcblxufVxuXG4vLyBleHBhbmRzIHRoZSBnaXZlbiBib3VuZHMgYnkgdGhlIHByb3ZpZGVkIHByaW1pdGl2ZSBib3VuZHNcbmV4cG9ydCBmdW5jdGlvbiBleHBhbmRCeVByaW1pdGl2ZUJvdW5kcyggc3RhcnRJbmRleCwgcHJpbWl0aXZlQm91bmRzLCBib3VuZHMgKSB7XG5cblx0Zm9yICggbGV0IGQgPSAwOyBkIDwgMzsgZCArKyApIHtcblxuXHRcdGNvbnN0IHRDZW50ZXIgPSBwcmltaXRpdmVCb3VuZHNbIHN0YXJ0SW5kZXggKyAyICogZCBdO1xuXHRcdGNvbnN0IHRIYWxmID0gcHJpbWl0aXZlQm91bmRzWyBzdGFydEluZGV4ICsgMiAqIGQgKyAxIF07XG5cblx0XHRjb25zdCB0TWluID0gdENlbnRlciAtIHRIYWxmO1xuXHRcdGNvbnN0IHRNYXggPSB0Q2VudGVyICsgdEhhbGY7XG5cblx0XHRpZiAoIHRNaW4gPCBib3VuZHNbIGQgXSApIHtcblxuXHRcdFx0Ym91bmRzWyBkIF0gPSB0TWluO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCB0TWF4ID4gYm91bmRzWyBkICsgMyBdICkge1xuXG5cdFx0XHRib3VuZHNbIGQgKyAzIF0gPSB0TWF4O1xuXG5cdFx0fVxuXG5cdH1cblxufVxuXG4vLyBjb21wdXRlIGJvdW5kcyBzdXJmYWNlIGFyZWFcbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlU3VyZmFjZUFyZWEoIGJvdW5kcyApIHtcblxuXHRjb25zdCBkMCA9IGJvdW5kc1sgMyBdIC0gYm91bmRzWyAwIF07XG5cdGNvbnN0IGQxID0gYm91bmRzWyA0IF0gLSBib3VuZHNbIDEgXTtcblx0Y29uc3QgZDIgPSBib3VuZHNbIDUgXSAtIGJvdW5kc1sgMiBdO1xuXG5cdHJldHVybiAyICogKCBkMCAqIGQxICsgZDEgKiBkMiArIGQyICogZDAgKTtcblxufVxuIiwgImltcG9ydCB7IElTX0xFQUZOT0RFX0ZMQUcsIFVJTlQzMl9QRVJfTk9ERSB9IGZyb20gJy4uL0NvbnN0YW50cy5qcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBJU19MRUFGKCBuMTYsIHVpbnQxNkFycmF5ICkge1xuXG5cdHJldHVybiB1aW50MTZBcnJheVsgbjE2ICsgMTUgXSA9PT0gSVNfTEVBRk5PREVfRkxBRztcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gT0ZGU0VUKCBuMzIsIHVpbnQzMkFycmF5ICkge1xuXG5cdHJldHVybiB1aW50MzJBcnJheVsgbjMyICsgNiBdO1xuXG59XG5cbmV4cG9ydCBmdW5jdGlvbiBDT1VOVCggbjE2LCB1aW50MTZBcnJheSApIHtcblxuXHRyZXR1cm4gdWludDE2QXJyYXlbIG4xNiArIDE0IF07XG5cbn1cblxuLy8gUmV0dXJucyB0aGUgdWludDMyLWFsaWduZWQgb2Zmc2V0IG9mIHRoZSBsZWZ0IGNoaWxkIG5vZGUgZm9yIHBlcmZvcm1hbmNlXG5leHBvcnQgZnVuY3Rpb24gTEVGVF9OT0RFKCBuMzIgKSB7XG5cblx0cmV0dXJuIG4zMiArIFVJTlQzMl9QRVJfTk9ERTtcblxufVxuXG4vLyBSZXR1cm5zIHRoZSB1aW50MzItYWxpZ25lZCBvZmZzZXQgb2YgdGhlIHJpZ2h0IGNoaWxkIG5vZGUgZm9yIHBlcmZvcm1hbmNlXG5leHBvcnQgZnVuY3Rpb24gUklHSFRfTk9ERSggbjMyLCB1aW50MzJBcnJheSApIHtcblxuXHQvLyBzdG9yZWQgdmFsdWUgaXMgcmVsYXRpdmUgb2Zmc2V0IGZyb20gcGFyZW50LCBjb252ZXJ0IHRvIGFic29sdXRlIHVpbnQzMiBpbmRleFxuXHRjb25zdCByZWxhdGl2ZU9mZnNldCA9IHVpbnQzMkFycmF5WyBuMzIgKyA2IF07XG5cdHJldHVybiBuMzIgKyByZWxhdGl2ZU9mZnNldCAqIFVJTlQzMl9QRVJfTk9ERTtcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gU1BMSVRfQVhJUyggbjMyLCB1aW50MzJBcnJheSApIHtcblxuXHRyZXR1cm4gdWludDMyQXJyYXlbIG4zMiArIDcgXTtcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gQk9VTkRJTkdfREFUQV9JTkRFWCggbjMyICkge1xuXG5cdHJldHVybiBuMzI7XG5cbn1cbiIsICIvLyBjb21wdXRlcyB0aGUgdW5pb24gb2YgdGhlIGJvdW5kcyBvZiBhbGwgb2YgdGhlIGdpdmVuIHByaW1pdGl2ZXMgYW5kIHB1dHMgdGhlIHJlc3VsdGluZyBib3ggaW4gXCJ0YXJnZXRcIi5cbi8vIEEgYm91bmRpbmcgYm94IGlzIGNvbXB1dGVkIGZvciB0aGUgY2VudHJvaWRzIG9mIHRoZSBwcmltaXRpdmVzLCBhcyB3ZWxsLCBhbmQgcGxhY2VkIGluIFwiY2VudHJvaWRUYXJnZXRcIi5cbi8vIFRoZXNlIGFyZSBjb21wdXRlZCB0b2dldGhlciB0byBhdm9pZCByZWR1bmRhbnQgYWNjZXNzZXMgdG8gYm91bmRzIGFycmF5LlxuZXhwb3J0IGZ1bmN0aW9uIGdldEJvdW5kcyggcHJpbWl0aXZlQm91bmRzLCBvZmZzZXQsIGNvdW50LCB0YXJnZXQsIGNlbnRyb2lkVGFyZ2V0ICkge1xuXG5cdGxldCBtaW54ID0gSW5maW5pdHk7XG5cdGxldCBtaW55ID0gSW5maW5pdHk7XG5cdGxldCBtaW56ID0gSW5maW5pdHk7XG5cdGxldCBtYXh4ID0gLSBJbmZpbml0eTtcblx0bGV0IG1heHkgPSAtIEluZmluaXR5O1xuXHRsZXQgbWF4eiA9IC0gSW5maW5pdHk7XG5cblx0bGV0IGNtaW54ID0gSW5maW5pdHk7XG5cdGxldCBjbWlueSA9IEluZmluaXR5O1xuXHRsZXQgY21pbnogPSBJbmZpbml0eTtcblx0bGV0IGNtYXh4ID0gLSBJbmZpbml0eTtcblx0bGV0IGNtYXh5ID0gLSBJbmZpbml0eTtcblx0bGV0IGNtYXh6ID0gLSBJbmZpbml0eTtcblxuXHRjb25zdCBib3VuZHNPZmZzZXQgPSBwcmltaXRpdmVCb3VuZHMub2Zmc2V0IHx8IDA7XG5cdGZvciAoIGxldCBpID0gKCBvZmZzZXQgLSBib3VuZHNPZmZzZXQgKSAqIDYsIGVuZCA9ICggb2Zmc2V0ICsgY291bnQgLSBib3VuZHNPZmZzZXQgKSAqIDY7IGkgPCBlbmQ7IGkgKz0gNiApIHtcblxuXHRcdGNvbnN0IGN4ID0gcHJpbWl0aXZlQm91bmRzWyBpICsgMCBdO1xuXHRcdGNvbnN0IGh4ID0gcHJpbWl0aXZlQm91bmRzWyBpICsgMSBdO1xuXHRcdGNvbnN0IGx4ID0gY3ggLSBoeDtcblx0XHRjb25zdCByeCA9IGN4ICsgaHg7XG5cdFx0aWYgKCBseCA8IG1pbnggKSBtaW54ID0gbHg7XG5cdFx0aWYgKCByeCA+IG1heHggKSBtYXh4ID0gcng7XG5cdFx0aWYgKCBjeCA8IGNtaW54ICkgY21pbnggPSBjeDtcblx0XHRpZiAoIGN4ID4gY21heHggKSBjbWF4eCA9IGN4O1xuXG5cdFx0Y29uc3QgY3kgPSBwcmltaXRpdmVCb3VuZHNbIGkgKyAyIF07XG5cdFx0Y29uc3QgaHkgPSBwcmltaXRpdmVCb3VuZHNbIGkgKyAzIF07XG5cdFx0Y29uc3QgbHkgPSBjeSAtIGh5O1xuXHRcdGNvbnN0IHJ5ID0gY3kgKyBoeTtcblx0XHRpZiAoIGx5IDwgbWlueSApIG1pbnkgPSBseTtcblx0XHRpZiAoIHJ5ID4gbWF4eSApIG1heHkgPSByeTtcblx0XHRpZiAoIGN5IDwgY21pbnkgKSBjbWlueSA9IGN5O1xuXHRcdGlmICggY3kgPiBjbWF4eSApIGNtYXh5ID0gY3k7XG5cblx0XHRjb25zdCBjeiA9IHByaW1pdGl2ZUJvdW5kc1sgaSArIDQgXTtcblx0XHRjb25zdCBoeiA9IHByaW1pdGl2ZUJvdW5kc1sgaSArIDUgXTtcblx0XHRjb25zdCBseiA9IGN6IC0gaHo7XG5cdFx0Y29uc3QgcnogPSBjeiArIGh6O1xuXHRcdGlmICggbHogPCBtaW56ICkgbWlueiA9IGx6O1xuXHRcdGlmICggcnogPiBtYXh6ICkgbWF4eiA9IHJ6O1xuXHRcdGlmICggY3ogPCBjbWlueiApIGNtaW56ID0gY3o7XG5cdFx0aWYgKCBjeiA+IGNtYXh6ICkgY21heHogPSBjejtcblxuXHR9XG5cblx0dGFyZ2V0WyAwIF0gPSBtaW54O1xuXHR0YXJnZXRbIDEgXSA9IG1pbnk7XG5cdHRhcmdldFsgMiBdID0gbWluejtcblxuXHR0YXJnZXRbIDMgXSA9IG1heHg7XG5cdHRhcmdldFsgNCBdID0gbWF4eTtcblx0dGFyZ2V0WyA1IF0gPSBtYXh6O1xuXG5cdGNlbnRyb2lkVGFyZ2V0WyAwIF0gPSBjbWlueDtcblx0Y2VudHJvaWRUYXJnZXRbIDEgXSA9IGNtaW55O1xuXHRjZW50cm9pZFRhcmdldFsgMiBdID0gY21pbno7XG5cblx0Y2VudHJvaWRUYXJnZXRbIDMgXSA9IGNtYXh4O1xuXHRjZW50cm9pZFRhcmdldFsgNCBdID0gY21heHk7XG5cdGNlbnRyb2lkVGFyZ2V0WyA1IF0gPSBjbWF4ejtcblxufVxuIiwgImltcG9ydCB7IGdldExvbmdlc3RFZGdlSW5kZXgsIGNvbXB1dGVTdXJmYWNlQXJlYSwgZXhwYW5kQnlQcmltaXRpdmVCb3VuZHMgfSBmcm9tICcuLi8uLi91dGlscy9BcnJheUJveFV0aWxpdGllcy5qcyc7XG5pbXBvcnQgeyBDRU5URVIsIEFWRVJBR0UsIFNBSCwgUFJJTUlUSVZFX0lOVEVSU0VDVF9DT1NULCBUUkFWRVJTQUxfQ09TVCB9IGZyb20gJy4uL0NvbnN0YW50cy5qcyc7XG5cbmNvbnN0IEJJTl9DT1VOVCA9IDg7XG5cbi8vIG5vZGVzIHdpdGggZmV3ZXIgcHJpbWl0aXZlcyB0aGFuIHRoaXMgdGVzdCBhIHNwbGl0IGF0IGV2ZXJ5IHByaW1pdGl2ZSBjZW50ZXIgaW5zdGVhZCBvZiBiaW5uaW5nXG5jb25zdCBTV0VFUF9DT1VOVCA9IDg7XG5cbi8vIHBlciBiaW4gcHJpbWl0aXZlIGNvdW50IGFuZCBib3VuZHMsIGFuZCB0aGUgdW5pb24gb2YgdGhlIGJvdW5kcyBmcm9tIGVhY2ggYmluIHRvIHRoZSBsYXN0XG5jb25zdCBiaW5Db3VudHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IEludDMyQXJyYXkoIEJJTl9DT1VOVCApO1xuY29uc3QgYmluQm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBGbG9hdDMyQXJyYXkoIEJJTl9DT1VOVCAqIDYgKTtcbmNvbnN0IGJpblJpZ2h0Qm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBGbG9hdDMyQXJyYXkoIEJJTl9DT1VOVCAqIDYgKTtcbmNvbnN0IGxlZnRCb3VuZHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IEZsb2F0MzJBcnJheSggNiApO1xuY29uc3QgcmlnaHRCb3VuZHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IEZsb2F0MzJBcnJheSggNiApO1xuXG4vLyB0aGUgcHJpbWl0aXZlcyBvZiBhIHNtYWxsIG5vZGUgb3JkZXJlZCBhbG9uZyBhbiBheGlzLCBhbmQgdGhlIGJvdW5kcyBvZiB0aGUgdGFpbCBmcm9tIGVhY2ggcG9zaXRpb25cbmNvbnN0IHN3ZWVwT3JkZXIgPSAvKiBAX19QVVJFX18gKi8gbmV3IEludDMyQXJyYXkoIFNXRUVQX0NPVU5UICk7XG5jb25zdCBzd2VlcFJpZ2h0Qm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBGbG9hdDMyQXJyYXkoIFNXRUVQX0NPVU5UICogNiApO1xuXG4vLyBleHBhbmRzIHRoZSBib3VuZHMgc3RvcmVkIGF0IFwib2Zmc2V0XCIgaW4gXCJib3VuZHNcIiBieSB0aGUgcHJpbWl0aXZlIGF0IFwic3RhcnRJbmRleFwiXG5mdW5jdGlvbiBleHBhbmRCb3VuZHNBdCggc3RhcnRJbmRleCwgcHJpbWl0aXZlQm91bmRzLCBib3VuZHMsIG9mZnNldCApIHtcblxuXHRmb3IgKCBsZXQgZCA9IDA7IGQgPCAzOyBkICsrICkge1xuXG5cdFx0Y29uc3QgY2VudGVyID0gcHJpbWl0aXZlQm91bmRzWyBzdGFydEluZGV4ICsgMiAqIGQgXTtcblx0XHRjb25zdCBoYWxmID0gcHJpbWl0aXZlQm91bmRzWyBzdGFydEluZGV4ICsgMiAqIGQgKyAxIF07XG5cdFx0Y29uc3QgbWluID0gY2VudGVyIC0gaGFsZjtcblx0XHRjb25zdCBtYXggPSBjZW50ZXIgKyBoYWxmO1xuXHRcdGlmICggbWluIDwgYm91bmRzWyBvZmZzZXQgKyBkIF0gKSBib3VuZHNbIG9mZnNldCArIGQgXSA9IG1pbjtcblx0XHRpZiAoIG1heCA+IGJvdW5kc1sgb2Zmc2V0ICsgZCArIDMgXSApIGJvdW5kc1sgb2Zmc2V0ICsgZCArIDMgXSA9IG1heDtcblxuXHR9XG5cbn1cblxuZnVuY3Rpb24gY29tcHV0ZVN1cmZhY2VBcmVhQXQoIGFycmF5LCBvZmZzZXQgKSB7XG5cblx0Y29uc3QgZDAgPSBhcnJheVsgb2Zmc2V0ICsgMyBdIC0gYXJyYXlbIG9mZnNldCBdO1xuXHRjb25zdCBkMSA9IGFycmF5WyBvZmZzZXQgKyA0IF0gLSBhcnJheVsgb2Zmc2V0ICsgMSBdO1xuXHRjb25zdCBkMiA9IGFycmF5WyBvZmZzZXQgKyA1IF0gLSBhcnJheVsgb2Zmc2V0ICsgMiBdO1xuXG5cdHJldHVybiAyICogKCBkMCAqIGQxICsgZDEgKiBkMiArIGQyICogZDAgKTtcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0T3B0aW1hbFNwbGl0KCBub2RlQm91bmRpbmdEYXRhLCBjZW50cm9pZEJvdW5kaW5nRGF0YSwgcHJpbWl0aXZlQm91bmRzLCBvZmZzZXQsIGNvdW50LCBzdHJhdGVneSApIHtcblxuXHRsZXQgYXhpcyA9IC0gMTtcblx0bGV0IHBvcyA9IDA7XG5cblx0Ly8gQ2VudGVyXG5cdGlmICggc3RyYXRlZ3kgPT09IENFTlRFUiApIHtcblxuXHRcdGF4aXMgPSBnZXRMb25nZXN0RWRnZUluZGV4KCBjZW50cm9pZEJvdW5kaW5nRGF0YSApO1xuXHRcdGlmICggYXhpcyAhPT0gLSAxICkge1xuXG5cdFx0XHRwb3MgPSAoIGNlbnRyb2lkQm91bmRpbmdEYXRhWyBheGlzIF0gKyBjZW50cm9pZEJvdW5kaW5nRGF0YVsgYXhpcyArIDMgXSApIC8gMjtcblxuXHRcdH1cblxuXHR9IGVsc2UgaWYgKCBzdHJhdGVneSA9PT0gQVZFUkFHRSApIHtcblxuXHRcdGF4aXMgPSBnZXRMb25nZXN0RWRnZUluZGV4KCBub2RlQm91bmRpbmdEYXRhICk7XG5cdFx0aWYgKCBheGlzICE9PSAtIDEgKSB7XG5cblx0XHRcdHBvcyA9IGdldEF2ZXJhZ2UoIHByaW1pdGl2ZUJvdW5kcywgb2Zmc2V0LCBjb3VudCwgYXhpcyApO1xuXG5cdFx0fVxuXG5cdH0gZWxzZSBpZiAoIHN0cmF0ZWd5ID09PSBTQUggKSB7XG5cblx0XHRjb25zdCByb290U3VyZmFjZUFyZWEgPSBjb21wdXRlU3VyZmFjZUFyZWEoIG5vZGVCb3VuZGluZ0RhdGEgKTtcblx0XHRsZXQgYmVzdENvc3QgPSBQUklNSVRJVkVfSU5URVJTRUNUX0NPU1QgKiBjb3VudDtcblxuXHRcdC8vIGl0ZXJhdGUgb3ZlciBhbGwgYXhlc1xuXHRcdGNvbnN0IGJvdW5kc09mZnNldCA9IHByaW1pdGl2ZUJvdW5kcy5vZmZzZXQgfHwgMDtcblx0XHRjb25zdCBjU3RhcnQgPSAoIG9mZnNldCAtIGJvdW5kc09mZnNldCApICogNjtcblx0XHRjb25zdCBjRW5kID0gKCBvZmZzZXQgKyBjb3VudCAtIGJvdW5kc09mZnNldCApICogNjtcblx0XHRmb3IgKCBsZXQgYSA9IDA7IGEgPCAzOyBhICsrICkge1xuXG5cdFx0XHRjb25zdCBheGlzTGVmdCA9IGNlbnRyb2lkQm91bmRpbmdEYXRhWyBhIF07XG5cdFx0XHRjb25zdCBheGlzUmlnaHQgPSBjZW50cm9pZEJvdW5kaW5nRGF0YVsgYSArIDMgXTtcblx0XHRcdGNvbnN0IGF4aXNMZW5ndGggPSBheGlzUmlnaHQgLSBheGlzTGVmdDtcblx0XHRcdGNvbnN0IGJpbldpZHRoID0gYXhpc0xlbmd0aCAvIEJJTl9DT1VOVDtcblxuXHRcdFx0Ly8gSWYgd2UgaGF2ZSBmZXdlciBwcmltaXRpdmVzIHRoYW4gd2UncmUgcGxhbm5pbmcgdG8gc3BsaXQgdGhlbiBqdXN0IGNoZWNrIGFsbFxuXHRcdFx0Ly8gdGhlIHByaW1pdGl2ZSBwb3NpdGlvbnMgYmVjYXVzZSBpdCB3aWxsIGJlIGZhc3Rlci5cblx0XHRcdGlmICggY291bnQgPCBTV0VFUF9DT1VOVCApIHtcblxuXHRcdFx0XHQvLyBvcmRlciB0aGUgcHJpbWl0aXZlcyBieSBjZW50ZXIgYWxvbmcgdGhlIGF4aXNcblx0XHRcdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgY291bnQ7IGkgKysgKSB7XG5cblx0XHRcdFx0XHRjb25zdCBjID0gY1N0YXJ0ICsgaSAqIDY7XG5cdFx0XHRcdFx0Y29uc3QgY2VudGVyID0gcHJpbWl0aXZlQm91bmRzWyBjICsgMiAqIGEgXTtcblx0XHRcdFx0XHRsZXQgaiA9IGk7XG5cdFx0XHRcdFx0d2hpbGUgKCBqID4gMCAmJiBwcmltaXRpdmVCb3VuZHNbIHN3ZWVwT3JkZXJbIGogLSAxIF0gKyAyICogYSBdID4gY2VudGVyICkge1xuXG5cdFx0XHRcdFx0XHRzd2VlcE9yZGVyWyBqIF0gPSBzd2VlcE9yZGVyWyBqIC0gMSBdO1xuXHRcdFx0XHRcdFx0aiAtLTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdHN3ZWVwT3JkZXJbIGogXSA9IGM7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHRcdC8vIHRoZSBib3VuZHMgb2YgdGhlIHByaW1pdGl2ZXMgZnJvbSBlYWNoIHBvc2l0aW9uIHRvIHRoZSBlbmRcblx0XHRcdFx0Zm9yICggbGV0IGQgPSAwOyBkIDwgMzsgZCArKyApIHtcblxuXHRcdFx0XHRcdGxlZnRCb3VuZHNbIGQgXSA9IEluZmluaXR5O1xuXHRcdFx0XHRcdGxlZnRCb3VuZHNbIGQgKyAzIF0gPSAtIEluZmluaXR5O1xuXHRcdFx0XHRcdHJpZ2h0Qm91bmRzWyBkIF0gPSBJbmZpbml0eTtcblx0XHRcdFx0XHRyaWdodEJvdW5kc1sgZCArIDMgXSA9IC0gSW5maW5pdHk7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHRcdGZvciAoIGxldCBpID0gY291bnQgLSAxOyBpID49IDA7IGkgLS0gKSB7XG5cblx0XHRcdFx0XHRleHBhbmRCeVByaW1pdGl2ZUJvdW5kcyggc3dlZXBPcmRlclsgaSBdLCBwcmltaXRpdmVCb3VuZHMsIHJpZ2h0Qm91bmRzICk7XG5cdFx0XHRcdFx0c3dlZXBSaWdodEJvdW5kcy5zZXQoIHJpZ2h0Qm91bmRzLCBpICogNiApO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHQvLyBzd2VlcCB0aGUgc3BsaXRzIGJldHdlZW4gY29uc2VjdXRpdmUgY2VudGVycywgZ3Jvd2luZyB0aGUgbGVmdCBib3VuZHMgYXMgd2UgZ29cblx0XHRcdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgY291bnQgLSAxOyBpICsrICkge1xuXG5cdFx0XHRcdFx0ZXhwYW5kQnlQcmltaXRpdmVCb3VuZHMoIHN3ZWVwT3JkZXJbIGkgXSwgcHJpbWl0aXZlQm91bmRzLCBsZWZ0Qm91bmRzICk7XG5cblx0XHRcdFx0XHQvLyBhIHByaW1pdGl2ZSB3aG9zZSBjZW50ZXIgbGllcyBvbiB0aGUgc3BsaXQgcGxhbmUgaXMgY29uc2lkZXJlZCB0byBiZSBvbiB0aGUgcmlnaHRcblx0XHRcdFx0XHQvLyBzaWRlLCBzbyBlcXVhbCBjZW50ZXJzIGNhbm5vdCBiZSBzcGxpdCBhcGFydFxuXHRcdFx0XHRcdGNvbnN0IGNhbmRpZGF0ZSA9IHByaW1pdGl2ZUJvdW5kc1sgc3dlZXBPcmRlclsgaSArIDEgXSArIDIgKiBhIF07XG5cdFx0XHRcdFx0aWYgKCBwcmltaXRpdmVCb3VuZHNbIHN3ZWVwT3JkZXJbIGkgXSArIDIgKiBhIF0gPT09IGNhbmRpZGF0ZSApIHtcblxuXHRcdFx0XHRcdFx0Y29udGludWU7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHQvLyBjaGVjayB0aGUgY29zdCBvZiB0aGlzIHNwbGl0XG5cdFx0XHRcdFx0Y29uc3QgbGVmdENvdW50ID0gaSArIDE7XG5cdFx0XHRcdFx0Y29uc3QgcmlnaHRDb3VudCA9IGNvdW50IC0gbGVmdENvdW50O1xuXHRcdFx0XHRcdGNvbnN0IGxlZnRQcm9iID0gY29tcHV0ZVN1cmZhY2VBcmVhKCBsZWZ0Qm91bmRzICkgLyByb290U3VyZmFjZUFyZWE7XG5cdFx0XHRcdFx0Y29uc3QgcmlnaHRQcm9iID0gY29tcHV0ZVN1cmZhY2VBcmVhQXQoIHN3ZWVwUmlnaHRCb3VuZHMsIGxlZnRDb3VudCAqIDYgKSAvIHJvb3RTdXJmYWNlQXJlYTtcblx0XHRcdFx0XHRjb25zdCBjb3N0ID0gVFJBVkVSU0FMX0NPU1QgKyBQUklNSVRJVkVfSU5URVJTRUNUX0NPU1QgKiAoXG5cdFx0XHRcdFx0XHRsZWZ0UHJvYiAqIGxlZnRDb3VudCArIHJpZ2h0UHJvYiAqIHJpZ2h0Q291bnRcblx0XHRcdFx0XHQpO1xuXG5cdFx0XHRcdFx0aWYgKCBjb3N0IDwgYmVzdENvc3QgKSB7XG5cblx0XHRcdFx0XHRcdGF4aXMgPSBhO1xuXHRcdFx0XHRcdFx0YmVzdENvc3QgPSBjb3N0O1xuXHRcdFx0XHRcdFx0cG9zID0gY2FuZGlkYXRlO1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdH1cblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHQvLyByZXNldCB0aGUgYmluc1xuXHRcdFx0XHRmb3IgKCBsZXQgaSA9IDA7IGkgPCBCSU5fQ09VTlQ7IGkgKysgKSB7XG5cblx0XHRcdFx0XHRiaW5Db3VudHNbIGkgXSA9IDA7XG5cdFx0XHRcdFx0Zm9yICggbGV0IGQgPSAwOyBkIDwgMzsgZCArKyApIHtcblxuXHRcdFx0XHRcdFx0YmluQm91bmRzWyBpICogNiArIGQgXSA9IEluZmluaXR5O1xuXHRcdFx0XHRcdFx0YmluQm91bmRzWyBpICogNiArIGQgKyAzIF0gPSAtIEluZmluaXR5O1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHQvLyBpdGVyYXRlIG92ZXIgYWxsIGNlbnRlciBwb3NpdGlvbnNcblx0XHRcdFx0Zm9yICggbGV0IGMgPSBjU3RhcnQ7IGMgPCBjRW5kOyBjICs9IDYgKSB7XG5cblx0XHRcdFx0XHRjb25zdCB0cmlDZW50ZXIgPSBwcmltaXRpdmVCb3VuZHNbIGMgKyAyICogYSBdO1xuXHRcdFx0XHRcdGNvbnN0IHJlbGF0aXZlQ2VudGVyID0gdHJpQ2VudGVyIC0gYXhpc0xlZnQ7XG5cblx0XHRcdFx0XHQvLyBpbiB0aGUgcGFydGl0aW9uIGZ1bmN0aW9uIGlmIHRoZSBjZW50cm9pZCBsaWVzIG9uIHRoZSBzcGxpdCBwbGFuZSB0aGVuIGl0IGlzXG5cdFx0XHRcdFx0Ly8gY29uc2lkZXJlZCB0byBiZSBvbiB0aGUgcmlnaHQgc2lkZSBvZiB0aGUgc3BsaXRcblx0XHRcdFx0XHRsZXQgYmluSW5kZXggPSB+IH4gKCByZWxhdGl2ZUNlbnRlciAvIGJpbldpZHRoICk7XG5cdFx0XHRcdFx0aWYgKCBiaW5JbmRleCA+PSBCSU5fQ09VTlQgKSBiaW5JbmRleCA9IEJJTl9DT1VOVCAtIDE7XG5cblx0XHRcdFx0XHRiaW5Db3VudHNbIGJpbkluZGV4IF0gKys7XG5cdFx0XHRcdFx0ZXhwYW5kQm91bmRzQXQoIGMsIHByaW1pdGl2ZUJvdW5kcywgYmluQm91bmRzLCBiaW5JbmRleCAqIDYgKTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0Ly8gY2FjaGUgdGhlIHVuaW9uZWQgYm91bmRzIGZyb20gcmlnaHQgdG8gbGVmdCBzbyB3ZSBkb24ndCBoYXZlIHRvIHJlZ2VuZXJhdGUgdGhlbSBlYWNoIHRpbWVcblx0XHRcdFx0Y29uc3QgbGFzdCA9ICggQklOX0NPVU5UIC0gMSApICogNjtcblx0XHRcdFx0Zm9yICggbGV0IGQgPSAwOyBkIDwgNjsgZCArKyApIHtcblxuXHRcdFx0XHRcdGJpblJpZ2h0Qm91bmRzWyBsYXN0ICsgZCBdID0gYmluQm91bmRzWyBsYXN0ICsgZCBdO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRmb3IgKCBsZXQgaSA9IEJJTl9DT1VOVCAtIDI7IGkgPj0gMDsgaSAtLSApIHtcblxuXHRcdFx0XHRcdGNvbnN0IG8gPSBpICogNjtcblx0XHRcdFx0XHRjb25zdCBuZXh0ID0gbyArIDY7XG5cdFx0XHRcdFx0Zm9yICggbGV0IGQgPSAwOyBkIDwgMzsgZCArKyApIHtcblxuXHRcdFx0XHRcdFx0YmluUmlnaHRCb3VuZHNbIG8gKyBkIF0gPSBNYXRoLm1pbiggYmluQm91bmRzWyBvICsgZCBdLCBiaW5SaWdodEJvdW5kc1sgbmV4dCArIGQgXSApO1xuXHRcdFx0XHRcdFx0YmluUmlnaHRCb3VuZHNbIG8gKyBkICsgMyBdID0gTWF0aC5tYXgoIGJpbkJvdW5kc1sgbyArIGQgKyAzIF0sIGJpblJpZ2h0Qm91bmRzWyBuZXh0ICsgZCArIDMgXSApO1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRsZXQgbGVmdENvdW50ID0gMDtcblx0XHRcdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgQklOX0NPVU5UIC0gMTsgaSArKyApIHtcblxuXHRcdFx0XHRcdGNvbnN0IG8gPSBpICogNjtcblx0XHRcdFx0XHRjb25zdCBiaW5Db3VudCA9IGJpbkNvdW50c1sgaSBdO1xuXG5cdFx0XHRcdFx0Ly8gZG9uJ3QgZG8gYW55dGhpbmcgd2l0aCB0aGUgYm91bmRzIGlmIHRoZSBuZXcgYm91bmRzIGhhdmUgbm8gcHJpbWl0aXZlc1xuXHRcdFx0XHRcdGlmICggYmluQ291bnQgIT09IDAgKSB7XG5cblx0XHRcdFx0XHRcdGZvciAoIGxldCBkID0gMDsgZCA8IDM7IGQgKysgKSB7XG5cblx0XHRcdFx0XHRcdFx0aWYgKCBsZWZ0Q291bnQgPT09IDAgKSB7XG5cblx0XHRcdFx0XHRcdFx0XHRsZWZ0Qm91bmRzWyBkIF0gPSBiaW5Cb3VuZHNbIG8gKyBkIF07XG5cdFx0XHRcdFx0XHRcdFx0bGVmdEJvdW5kc1sgZCArIDMgXSA9IGJpbkJvdW5kc1sgbyArIGQgKyAzIF07XG5cblx0XHRcdFx0XHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRcdFx0XHRcdGxlZnRCb3VuZHNbIGQgXSA9IE1hdGgubWluKCBsZWZ0Qm91bmRzWyBkIF0sIGJpbkJvdW5kc1sgbyArIGQgXSApO1xuXHRcdFx0XHRcdFx0XHRcdGxlZnRCb3VuZHNbIGQgKyAzIF0gPSBNYXRoLm1heCggbGVmdEJvdW5kc1sgZCArIDMgXSwgYmluQm91bmRzWyBvICsgZCArIDMgXSApO1xuXG5cdFx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0bGVmdENvdW50ICs9IGJpbkNvdW50O1xuXG5cdFx0XHRcdFx0Ly8gY2hlY2sgdGhlIGNvc3Qgb2YgdGhpcyBzcGxpdFxuXHRcdFx0XHRcdGxldCBsZWZ0UHJvYiA9IDA7XG5cdFx0XHRcdFx0bGV0IHJpZ2h0UHJvYiA9IDA7XG5cblx0XHRcdFx0XHRpZiAoIGxlZnRDb3VudCAhPT0gMCApIHtcblxuXHRcdFx0XHRcdFx0bGVmdFByb2IgPSBjb21wdXRlU3VyZmFjZUFyZWEoIGxlZnRCb3VuZHMgKSAvIHJvb3RTdXJmYWNlQXJlYTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdGNvbnN0IHJpZ2h0Q291bnQgPSBjb3VudCAtIGxlZnRDb3VudDtcblx0XHRcdFx0XHRpZiAoIHJpZ2h0Q291bnQgIT09IDAgKSB7XG5cblx0XHRcdFx0XHRcdHJpZ2h0UHJvYiA9IGNvbXB1dGVTdXJmYWNlQXJlYUF0KCBiaW5SaWdodEJvdW5kcywgbyArIDYgKSAvIHJvb3RTdXJmYWNlQXJlYTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdGNvbnN0IGNvc3QgPSBUUkFWRVJTQUxfQ09TVCArIFBSSU1JVElWRV9JTlRFUlNFQ1RfQ09TVCAqIChcblx0XHRcdFx0XHRcdGxlZnRQcm9iICogbGVmdENvdW50ICsgcmlnaHRQcm9iICogcmlnaHRDb3VudFxuXHRcdFx0XHRcdCk7XG5cblx0XHRcdFx0XHRpZiAoIGNvc3QgPCBiZXN0Q29zdCApIHtcblxuXHRcdFx0XHRcdFx0YXhpcyA9IGE7XG5cdFx0XHRcdFx0XHRiZXN0Q29zdCA9IGNvc3Q7XG5cdFx0XHRcdFx0XHRwb3MgPSBheGlzTGVmdCArIGJpbldpZHRoICsgaSAqIGJpbldpZHRoO1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdH0gZWxzZSB7XG5cblx0XHRjb25zb2xlLndhcm4oIGBCVkg6IEludmFsaWQgYnVpbGQgc3RyYXRlZ3kgdmFsdWUgJHsgc3RyYXRlZ3kgfSB1c2VkLmAgKTtcblxuXHR9XG5cblx0cmV0dXJuIHsgYXhpcywgcG9zIH07XG5cbn1cblxuLy8gcmV0dXJucyB0aGUgYXZlcmFnZSBjb29yZGluYXRlIG9uIHRoZSBzcGVjaWZpZWQgYXhpcyBvZiBhbGwgdGhlIHByb3ZpZGVkIHByaW1pdGl2ZXNcbmZ1bmN0aW9uIGdldEF2ZXJhZ2UoIHByaW1pdGl2ZUJvdW5kcywgb2Zmc2V0LCBjb3VudCwgYXhpcyApIHtcblxuXHRsZXQgYXZnID0gMDtcblx0Y29uc3QgYm91bmRzT2Zmc2V0ID0gcHJpbWl0aXZlQm91bmRzLm9mZnNldDtcblx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGVuZCA9IG9mZnNldCArIGNvdW50OyBpIDwgZW5kOyBpICsrICkge1xuXG5cdFx0YXZnICs9IHByaW1pdGl2ZUJvdW5kc1sgKCBpIC0gYm91bmRzT2Zmc2V0ICkgKiA2ICsgYXhpcyAqIDIgXTtcblxuXHR9XG5cblx0cmV0dXJuIGF2ZyAvIGNvdW50O1xuXG59XG4iLCAiLy8gcmVvcmRlcnMgdGhlIHBhcnRpdGlvbiBidWZmZXIgc3VjaCB0aGF0IGZvciBgY291bnRgIGVsZW1lbnRzIGFmdGVyIGBvZmZzZXRgLCBlbGVtZW50cyBvbiB0aGUgbGVmdCBzaWRlIG9mIHRoZSBzcGxpdFxuLy8gd2lsbCBiZSBvbiB0aGUgbGVmdCBhbmQgZWxlbWVudHMgb24gdGhlIHJpZ2h0IHNpZGUgb2YgdGhlIHNwbGl0IHdpbGwgYmUgb24gdGhlIHJpZ2h0LiByZXR1cm5zIHRoZSBpbmRleFxuLy8gb2YgdGhlIGZpcnN0IGVsZW1lbnQgb24gdGhlIHJpZ2h0IHNpZGUsIG9yIG9mZnNldCArIGNvdW50IGlmIHRoZXJlIGFyZSBubyBlbGVtZW50cyBvbiB0aGUgcmlnaHQgc2lkZS5cbmV4cG9ydCBmdW5jdGlvbiBwYXJ0aXRpb24oIGJ1ZmZlciwgc3RyaWRlLCBwcmltaXRpdmVCb3VuZHMsIG9mZnNldCwgY291bnQsIHNwbGl0ICkge1xuXG5cdGxldCBsZWZ0ID0gb2Zmc2V0O1xuXHRsZXQgcmlnaHQgPSBvZmZzZXQgKyBjb3VudCAtIDE7XG5cdGNvbnN0IHBvcyA9IHNwbGl0LnBvcztcblx0Y29uc3QgYXhpc09mZnNldCA9IHNwbGl0LmF4aXMgKiAyO1xuXHRjb25zdCBib3VuZHNPZmZzZXQgPSBwcmltaXRpdmVCb3VuZHMub2Zmc2V0IHx8IDA7XG5cblx0Ly8gaG9hcmUgcGFydGl0aW9uaW5nLCBzZWUgZS5nLiBodHRwczovL2VuLndpa2lwZWRpYS5vcmcvd2lraS9RdWlja3NvcnQjSG9hcmVfcGFydGl0aW9uX3NjaGVtZVxuXHR3aGlsZSAoIHRydWUgKSB7XG5cblx0XHR3aGlsZSAoIGxlZnQgPD0gcmlnaHQgJiYgcHJpbWl0aXZlQm91bmRzWyAoIGxlZnQgLSBib3VuZHNPZmZzZXQgKSAqIDYgKyBheGlzT2Zmc2V0IF0gPCBwb3MgKSB7XG5cblx0XHRcdGxlZnQgKys7XG5cblx0XHR9XG5cblx0XHQvLyBpZiBhIHByaW1pdGl2ZSBjZW50ZXIgbGllcyBvbiB0aGUgcGFydGl0aW9uIHBsYW5lIGl0IGlzIGNvbnNpZGVyZWQgdG8gYmUgb24gdGhlIHJpZ2h0IHNpZGVcblx0XHR3aGlsZSAoIGxlZnQgPD0gcmlnaHQgJiYgcHJpbWl0aXZlQm91bmRzWyAoIHJpZ2h0IC0gYm91bmRzT2Zmc2V0ICkgKiA2ICsgYXhpc09mZnNldCBdID49IHBvcyApIHtcblxuXHRcdFx0cmlnaHQgLS07XG5cblx0XHR9XG5cblx0XHRpZiAoIGxlZnQgPCByaWdodCApIHtcblxuXHRcdFx0Ly8gd2UgbmVlZCB0byBzd2FwIGFsbCBvZiB0aGUgaW5mb3JtYXRpb24gYXNzb2NpYXRlZCB3aXRoIHRoZSBwcmltaXRpdmVzIGF0IGluZGV4XG5cdFx0XHQvLyBsZWZ0IGFuZCByaWdodDsgdGhhdCdzIHRoZSBlbGVtZW50cyBpbiB0aGUgcGFydGl0aW9uIGJ1ZmZlciBhbmQgdGhlIGJvdW5kc1xuXHRcdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgc3RyaWRlOyBpICsrICkge1xuXG5cdFx0XHRcdGxldCB0MCA9IGJ1ZmZlclsgbGVmdCAqIHN0cmlkZSArIGkgXTtcblx0XHRcdFx0YnVmZmVyWyBsZWZ0ICogc3RyaWRlICsgaSBdID0gYnVmZmVyWyByaWdodCAqIHN0cmlkZSArIGkgXTtcblx0XHRcdFx0YnVmZmVyWyByaWdodCAqIHN0cmlkZSArIGkgXSA9IHQwO1xuXG5cdFx0XHR9XG5cblx0XHRcdC8vIHN3YXAgYm91bmRzXG5cdFx0XHRmb3IgKCBsZXQgaSA9IDA7IGkgPCA2OyBpICsrICkge1xuXG5cdFx0XHRcdGNvbnN0IGwgPSBsZWZ0IC0gYm91bmRzT2Zmc2V0O1xuXHRcdFx0XHRjb25zdCByID0gcmlnaHQgLSBib3VuZHNPZmZzZXQ7XG5cdFx0XHRcdGNvbnN0IHRiID0gcHJpbWl0aXZlQm91bmRzWyBsICogNiArIGkgXTtcblx0XHRcdFx0cHJpbWl0aXZlQm91bmRzWyBsICogNiArIGkgXSA9IHByaW1pdGl2ZUJvdW5kc1sgciAqIDYgKyBpIF07XG5cdFx0XHRcdHByaW1pdGl2ZUJvdW5kc1sgciAqIDYgKyBpIF0gPSB0YjtcblxuXHRcdFx0fVxuXG5cdFx0XHRsZWZ0ICsrO1xuXHRcdFx0cmlnaHQgLS07XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRyZXR1cm4gbGVmdDtcblxuXHRcdH1cblxuXHR9XG5cbn1cbiIsICJpbXBvcnQgeyBnZXRCb3VuZHMgfSBmcm9tICcuL2NvbXB1dGVCb3VuZHNVdGlscy5qcyc7XG5pbXBvcnQgeyBnZXRPcHRpbWFsU3BsaXQgfSBmcm9tICcuL3NwbGl0VXRpbHMuanMnO1xuaW1wb3J0IHsgZ2V0TG9uZ2VzdEVkZ2VJbmRleCB9IGZyb20gJy4uLy4uL3V0aWxzL0FycmF5Qm94VXRpbGl0aWVzLmpzJztcbmltcG9ydCB7IEJZVEVTX1BFUl9OT0RFLCBVSU5UMzJfUEVSX05PREUsIElTX0xFQUZOT0RFX0ZMQUcgfSBmcm9tICcuLi9Db25zdGFudHMuanMnO1xuaW1wb3J0IHsgcGFydGl0aW9uIH0gZnJvbSAnLi9zb3J0VXRpbHMuanMnO1xuXG5jb25zdCBNQVhfUE9JTlRFUiA9IE1hdGgucG93KCAyLCAzMiApO1xuXG4vLyB0aGUgYm91bmRzIGFuZCBjZW50cm9pZCBib3VuZHMgb2YgdGhlIG5vZGUgYWJvdXQgdG8gYmUgc3BsaXRcbmNvbnN0IF9ub2RlQm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBGbG9hdDMyQXJyYXkoIDYgKTtcbmNvbnN0IF9jZW50cm9pZEJvdW5kcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRmxvYXQzMkFycmF5KCA2ICk7XG5cbi8vIEJ1aWxkcyB0aGUgdHJlZSBvdmVyIHRoZSBnaXZlbiBwcmltaXRpdmUgcmFuZ2UgZGlyZWN0bHkgaW50byBhIHBhY2tlZCBub2RlIGJ1ZmZlciBhbmQgcmV0dXJuc1xuLy8gaXQgdHJpbW1lZCB0byB0aGUgbm9kZXMgd3JpdHRlbi4gTm9kZXMgYXJlIHdyaXR0ZW4gZGVwdGggZmlyc3QsIHNvIGEgbGVmdCBjaGlsZCBkaXJlY3RseSBmb2xsb3dzXG4vLyBpdHMgcGFyZW50IGFuZCB0aGUgcmlnaHQgY2hpbGQgaXMgc3RvcmVkIGFzIGEgcmVsYXRpdmUgbm9kZSBvZmZzZXQuXG4vL1xuLy8gcGFjayBzdHJ1Y3R1cmVcbi8vIGJvdW5kaW5nRGF0YSAgXHRcdFx0XHQ6IDYgZmxvYXQzMlxuLy8gcmlnaHQgLyBvZmZzZXQgXHRcdFx0XHQ6IDEgdWludDMyXG4vLyBzcGxpdEF4aXMgLyBpc0xlYWYgKyBjb3VudCBcdDogMSB1aW50MzIgLyAyIHVpbnQxNlxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkVHJlZSggYnZoLCBwcmltaXRpdmVCb3VuZHMsIG9mZnNldCwgY291bnQsIG9wdGlvbnMsIGxvYWRSYW5nZSApIHtcblxuXHQvLyBleHBhbmQgdmFyaWFibGVzXG5cdGNvbnN0IHtcblx0XHRtYXhEZXB0aCxcblx0XHR2ZXJib3NlLFxuXHRcdHRhcmdldExlYWZTaXplLFxuXHRcdF9zdHJpY3RMZWFmU2l6ZSA9IEluZmluaXR5LFxuXHRcdHN0cmF0ZWd5LFxuXHRcdG9uUHJvZ3Jlc3MsXG5cdFx0dXNlU2hhcmVkQXJyYXlCdWZmZXIgPSBmYWxzZSxcblx0fSA9IG9wdGlvbnM7XG5cblx0Y29uc3QgcGFydGl0aW9uQnVmZmVyID0gYnZoLnByaW1pdGl2ZUJ1ZmZlcjtcblx0Y29uc3QgcGFydGl0aW9uU3RyaWRlID0gYnZoLnByaW1pdGl2ZUJ1ZmZlclN0cmlkZTtcblxuXHQvLyBhIGJpbmFyeSB0cmVlIHdpdGggYXQgbGVhc3Qgb25lIHByaW1pdGl2ZSBwZXIgbGVhZiBoYXMgYXQgbW9zdCAybiAtIDEgbm9kZXMuIEdyb3VwIHJhbmdlcyB0aGF0XG5cdC8vIGRvbid0IGxpbmUgdXAgd2l0aCB0cmlhbmdsZXMgZ2l2ZSBhIGZyYWN0aW9uYWwgY291bnQuXG5cdGNvbnN0IEJ1ZmZlckNvbnN0cnVjdG9yID0gdXNlU2hhcmVkQXJyYXlCdWZmZXIgPyBTaGFyZWRBcnJheUJ1ZmZlciA6IEFycmF5QnVmZmVyO1xuXHRjb25zdCBidWZmZXIgPSBuZXcgQnVmZmVyQ29uc3RydWN0b3IoIEJZVEVTX1BFUl9OT0RFICogTWF0aC5tYXgoIDEsIDIgKiBNYXRoLmNlaWwoIGNvdW50ICkgLSAxICkgKTtcblx0Y29uc3QgZmxvYXQzMkFycmF5ID0gbmV3IEZsb2F0MzJBcnJheSggYnVmZmVyICk7XG5cdGNvbnN0IHVpbnQzMkFycmF5ID0gbmV3IFVpbnQzMkFycmF5KCBidWZmZXIgKTtcblx0Y29uc3QgdWludDE2QXJyYXkgPSBuZXcgVWludDE2QXJyYXkoIGJ1ZmZlciApO1xuXHRsZXQgbm9kZUNvdW50ID0gMDtcblx0bGV0IHJlYWNoZWRNYXhEZXB0aCA9IGZhbHNlO1xuXG5cdGdldEJvdW5kcyggcHJpbWl0aXZlQm91bmRzLCBvZmZzZXQsIGNvdW50LCBfbm9kZUJvdW5kcywgX2NlbnRyb2lkQm91bmRzICk7XG5cdHNwbGl0Tm9kZSggb2Zmc2V0LCBjb3VudCwgMCApO1xuXHRyZXR1cm4gYnVmZmVyLnNsaWNlKCAwLCBub2RlQ291bnQgKiBCWVRFU19QRVJfTk9ERSApO1xuXG5cdGZ1bmN0aW9uIHRyaWdnZXJQcm9ncmVzcyggcHJpbWl0aXZlc1Byb2Nlc3NlZCApIHtcblxuXHRcdGlmICggb25Qcm9ncmVzcyApIHtcblxuXHRcdFx0b25Qcm9ncmVzcyggKCBwcmltaXRpdmVzUHJvY2Vzc2VkIC0gbG9hZFJhbmdlLm9mZnNldCApIC8gbG9hZFJhbmdlLmNvdW50ICk7XG5cblx0XHR9XG5cblx0fVxuXG5cdGZ1bmN0aW9uIHdyaXRlTGVhZiggbm9kZTMyLCBvZmZzZXQsIGNvdW50ICkge1xuXG5cdFx0Y29uc3Qgbm9kZTE2ID0gbm9kZTMyICogMjtcblx0XHR1aW50MzJBcnJheVsgbm9kZTMyICsgNiBdID0gb2Zmc2V0O1xuXHRcdHVpbnQxNkFycmF5WyBub2RlMTYgKyAxNCBdID0gY291bnQ7XG5cdFx0dWludDE2QXJyYXlbIG5vZGUxNiArIDE1IF0gPSBJU19MRUFGTk9ERV9GTEFHO1xuXHRcdHRyaWdnZXJQcm9ncmVzcyggb2Zmc2V0ICsgY291bnQgKTtcblxuXHR9XG5cblx0Ly8gd3JpdGVzIHRoZSBub2RlIHdob3NlIGJvdW5kcyBhcmUgaW4gXCJfbm9kZUJvdW5kc1wiIGFuZCBlaXRoZXIgcmVjdXJzaXZlbHkgc3BsaXRzIGl0LCBjcmVhdGluZyBsZWZ0IGFuZCByaWdodFxuXHQvLyBzdWJ0cmVlcyBmb3IgaXQsIG9yIG1ha2VzIGl0IGEgbGVhZiBub2RlLCByZWNvcmRpbmcgdGhlIG9mZnNldCBhbmQgY291bnQgb2YgaXRzIHByaW1pdGl2ZXMuXG5cdGZ1bmN0aW9uIHNwbGl0Tm9kZSggb2Zmc2V0LCBjb3VudCwgZGVwdGggKSB7XG5cblx0XHRjb25zdCBub2RlSW5kZXggPSBub2RlQ291bnQgKys7XG5cdFx0Y29uc3Qgbm9kZTMyID0gbm9kZUluZGV4ICogVUlOVDMyX1BFUl9OT0RFO1xuXHRcdGZsb2F0MzJBcnJheS5zZXQoIF9ub2RlQm91bmRzLCBub2RlMzIgKTtcblxuXHRcdGlmICggISByZWFjaGVkTWF4RGVwdGggJiYgZGVwdGggPj0gbWF4RGVwdGggKSB7XG5cblx0XHRcdHJlYWNoZWRNYXhEZXB0aCA9IHRydWU7XG5cdFx0XHRpZiAoIHZlcmJvc2UgKSB7XG5cblx0XHRcdFx0Y29uc29sZS53YXJuKCBgQlZIOiBNYXggZGVwdGggb2YgJHsgbWF4RGVwdGggfSByZWFjaGVkIHdoZW4gZ2VuZXJhdGluZyBCVkguIENvbnNpZGVyIGluY3JlYXNpbmcgbWF4RGVwdGguYCApO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHQvLyBBIGhhcmQgZ3VhcmFudGVlIHRoYXQgbm8gbGVhZiBleGNlZWRzIFwiX3N0cmljdExlYWZTaXplXCIgcHJpbWl0aXZlcy4gV2hlbiB0aGlzIG5vZGUgaXMgb3ZlclxuXHRcdC8vIHRoYXQgbGltaXQgaXQgbXVzdCBrZWVwIHNwbGl0dGluZyByZWdhcmRsZXNzIG9mIHRoZSBoZXVyaXN0aWMuXG5cdFx0Y29uc3QgbXVzdFNwbGl0ID0gY291bnQgPiBfc3RyaWN0TGVhZlNpemU7XG5cblx0XHQvLyBlYXJseSBvdXQgaWYgd2UndmUgbWV0IG91ciBjYXBhY2l0eSAtIHVubGVzcyB0aGUgc3RyaWN0IGd1YXJhbnRlZSBzdGlsbCByZXF1aXJlcyBhIHNwbGl0XG5cdFx0aWYgKCAoIGNvdW50IDw9IHRhcmdldExlYWZTaXplICYmICEgbXVzdFNwbGl0ICkgfHwgZGVwdGggPj0gbWF4RGVwdGggKSB7XG5cblx0XHRcdHdyaXRlTGVhZiggbm9kZTMyLCBvZmZzZXQsIGNvdW50ICk7XG5cdFx0XHRyZXR1cm47XG5cblx0XHR9XG5cblx0XHQvLyBGaW5kIHdoZXJlIHRvIHNwbGl0IHRoZSB2b2x1bWVcblx0XHRjb25zdCBzcGxpdCA9IGdldE9wdGltYWxTcGxpdCggX25vZGVCb3VuZHMsIF9jZW50cm9pZEJvdW5kcywgcHJpbWl0aXZlQm91bmRzLCBvZmZzZXQsIGNvdW50LCBzdHJhdGVneSApO1xuXHRcdGxldCBzcGxpdE9mZnNldCA9IHNwbGl0LmF4aXMgPT09IC0gMSA/IC0gMSA6IHBhcnRpdGlvbiggcGFydGl0aW9uQnVmZmVyLCBwYXJ0aXRpb25TdHJpZGUsIHByaW1pdGl2ZUJvdW5kcywgb2Zmc2V0LCBjb3VudCwgc3BsaXQgKTtcblxuXHRcdC8vIElmIHRoZSBoZXVyaXN0aWMgY2FuJ3QgcHJvZHVjZSBhIHVzYWJsZSBzcGxpdCB0aGVuIG1ha2UgYSBsZWFmIHVubGVzcyB0aGUgc3RyaWN0IGd1YXJhbnRlZSByZXF1aXJlcyB0aGUgc3BsaXQgLVxuXHRcdC8vIGluIHdoaWNoIGNhc2UgZm9yY2UgYW4gYXJiaXRyYXJ5IG1lZGlhbiBzcGxpdC4gVGhlIGF4aXMgY29tZXMgZnJvbSB0aGUgbm9kZSBib3VuZHMgc28gcGFyYWxsZWwgYW5kIHNlcmlhbFxuXHRcdC8vIGJ1aWxkcyBwcm9kdWNlIGlkZW50aWNhbCB0cmVlcy5cblx0XHRpZiAoIHNwbGl0LmF4aXMgPT09IC0gMSB8fCBzcGxpdE9mZnNldCA9PT0gb2Zmc2V0IHx8IHNwbGl0T2Zmc2V0ID09PSBvZmZzZXQgKyBjb3VudCApIHtcblxuXHRcdFx0aWYgKCAhIG11c3RTcGxpdCApIHtcblxuXHRcdFx0XHR3cml0ZUxlYWYoIG5vZGUzMiwgb2Zmc2V0LCBjb3VudCApO1xuXHRcdFx0XHRyZXR1cm47XG5cblx0XHRcdH1cblxuXHRcdFx0c3BsaXQuYXhpcyA9IE1hdGgubWF4KCAwLCBnZXRMb25nZXN0RWRnZUluZGV4KCBfbm9kZUJvdW5kcyApICk7XG5cdFx0XHRzcGxpdE9mZnNldCA9IG9mZnNldCArIE1hdGgubWF4KCAxLCBNYXRoLmZsb29yKCBjb3VudCAvIDIgKSApO1xuXG5cdFx0fVxuXG5cdFx0dWludDMyQXJyYXlbIG5vZGUzMiArIDcgXSA9IHNwbGl0LmF4aXM7XG5cblx0XHQvLyB0aGUgbGVmdCBjaGlsZCBkaXJlY3RseSBmb2xsb3dzIHRoaXMgbm9kZVxuXHRcdGNvbnN0IGxlZnRDb3VudCA9IHNwbGl0T2Zmc2V0IC0gb2Zmc2V0O1xuXHRcdGdldEJvdW5kcyggcHJpbWl0aXZlQm91bmRzLCBvZmZzZXQsIGxlZnRDb3VudCwgX25vZGVCb3VuZHMsIF9jZW50cm9pZEJvdW5kcyApO1xuXHRcdHNwbGl0Tm9kZSggb2Zmc2V0LCBsZWZ0Q291bnQsIGRlcHRoICsgMSApO1xuXG5cdFx0Ly8gdGhlIHJpZ2h0IGNoaWxkIGZvbGxvd3MgdGhlIGxlZnQgc3VidHJlZSwgc3RvcmVkIGFzIGFuIG9mZnNldCByZWxhdGl2ZSB0byB0aGlzIG5vZGVcblx0XHRjb25zdCByZWxhdGl2ZVJpZ2h0SW5kZXggPSBub2RlQ291bnQgLSBub2RlSW5kZXg7XG5cdFx0aWYgKCByZWxhdGl2ZVJpZ2h0SW5kZXggPiBNQVhfUE9JTlRFUiApIHtcblxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCAnTWVzaEJWSDogQ2Fubm90IHN0b3JlIHJlbGF0aXZlIGNoaWxkIG5vZGUgb2Zmc2V0IGdyZWF0ZXIgdGhhbiAzMiBiaXRzLicgKTtcblxuXHRcdH1cblxuXHRcdHVpbnQzMkFycmF5WyBub2RlMzIgKyA2IF0gPSByZWxhdGl2ZVJpZ2h0SW5kZXg7XG5cblx0XHRjb25zdCByaWdodENvdW50ID0gY291bnQgLSBsZWZ0Q291bnQ7XG5cdFx0Z2V0Qm91bmRzKCBwcmltaXRpdmVCb3VuZHMsIHNwbGl0T2Zmc2V0LCByaWdodENvdW50LCBfbm9kZUJvdW5kcywgX2NlbnRyb2lkQm91bmRzICk7XG5cdFx0c3BsaXROb2RlKCBzcGxpdE9mZnNldCwgcmlnaHRDb3VudCwgZGVwdGggKyAxICk7XG5cblx0fVxuXG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFBhY2tlZFRyZWUoIGJ2aCwgb3B0aW9ucyApIHtcblxuXHQvLyBnZXQgdGhlIHJhbmdlIG9mIGJ1ZmZlciBkYXRhIHRvIGNvbnN0cnVjdCAvIGFycmFuZ2Vcblx0Y29uc3Qgcm9vdFJhbmdlcyA9IGJ2aC5nZXRSb290UmFuZ2VzKCBvcHRpb25zLnJhbmdlICk7XG5cdGNvbnN0IGZpcnN0UmFuZ2UgPSByb290UmFuZ2VzWyAwIF07XG5cdGNvbnN0IGxhc3RSYW5nZSA9IHJvb3RSYW5nZXNbIHJvb3RSYW5nZXMubGVuZ3RoIC0gMSBdO1xuXHRjb25zdCBmdWxsUmFuZ2UgPSB7XG5cdFx0b2Zmc2V0OiBmaXJzdFJhbmdlLm9mZnNldCxcblx0XHRjb3VudDogbGFzdFJhbmdlLm9mZnNldCArIGxhc3RSYW5nZS5jb3VudCAtIGZpcnN0UmFuZ2Uub2Zmc2V0LFxuXHR9O1xuXG5cdC8vIGNvbnN0cnVjdCB0aGUgcHJpbWl0aXZlIGJvdW5kcyBmb3Igc29ydGluZ1xuXHRjb25zdCBwcmltaXRpdmVCb3VuZHMgPSBuZXcgRmxvYXQzMkFycmF5KCA2ICogZnVsbFJhbmdlLmNvdW50ICk7XG5cdHByaW1pdGl2ZUJvdW5kcy5vZmZzZXQgPSBmdWxsUmFuZ2Uub2Zmc2V0O1xuXHRidmguY29tcHV0ZVByaW1pdGl2ZUJvdW5kcyggZnVsbFJhbmdlLm9mZnNldCwgZnVsbFJhbmdlLmNvdW50LCBwcmltaXRpdmVCb3VuZHMgKTtcblxuXHQvLyBCdWlsZCBCVkggcm9vdHNcblx0YnZoLl9yb290cyA9IHJvb3RSYW5nZXMubWFwKCByYW5nZSA9PiB7XG5cblx0XHRyZXR1cm4gYnVpbGRUcmVlKCBidmgsIHByaW1pdGl2ZUJvdW5kcywgcmFuZ2Uub2Zmc2V0LCByYW5nZS5jb3VudCwgb3B0aW9ucywgZnVsbFJhbmdlICk7XG5cblx0fSApO1xuXG59XG4iLCAiaW1wb3J0IHsgQm94MyB9IGZyb20gJ3RocmVlJztcbmltcG9ydCB7IENPTlRBSU5FRCwgVUlOVDMyX1BFUl9OT0RFIH0gZnJvbSAnLi4vQ29uc3RhbnRzLmpzJztcbmltcG9ydCB7IGFycmF5VG9Cb3ggfSBmcm9tICcuLi8uLi91dGlscy9BcnJheUJveFV0aWxpdGllcy5qcyc7XG5pbXBvcnQgeyBQcmltaXRpdmVQb29sIH0gZnJvbSAnLi4vLi4vdXRpbHMvUHJpbWl0aXZlUG9vbC5qcyc7XG5pbXBvcnQgeyBDT1VOVCwgT0ZGU0VULCBMRUZUX05PREUsIFJJR0hUX05PREUsIElTX0xFQUYsIEJPVU5ESU5HX0RBVEFfSU5ERVggfSBmcm9tICcuLi91dGlscy9ub2RlQnVmZmVyVXRpbHMuanMnO1xuaW1wb3J0IHsgQnVmZmVyU3RhY2sgfSBmcm9tICcuLi91dGlscy9CdWZmZXJTdGFjay5qcyc7XG5cbmxldCBfYm94MSwgX2JveDI7XG5jb25zdCBib3hTdGFjayA9IFtdO1xuY29uc3QgYm94UG9vbCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgUHJpbWl0aXZlUG9vbCggKCkgPT4gbmV3IEJveDMoKSApO1xuXG5leHBvcnQgZnVuY3Rpb24gc2hhcGVjYXN0KCBidmgsIHJvb3QsIGludGVyc2VjdHNCb3VuZHMsIGludGVyc2VjdHNSYW5nZSwgYm91bmRzVHJhdmVyc2VPcmRlciwgbm9kZU9mZnNldCApIHtcblxuXHQvLyBzZXR1cFxuXHRfYm94MSA9IGJveFBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdF9ib3gyID0gYm94UG9vbC5nZXRQcmltaXRpdmUoKTtcblx0Ym94U3RhY2sucHVzaCggX2JveDEsIF9ib3gyICk7XG5cdEJ1ZmZlclN0YWNrLnNldEJ1ZmZlciggYnZoLl9yb290c1sgcm9vdCBdICk7XG5cblx0Y29uc3QgcmVzdWx0ID0gc2hhcGVjYXN0VHJhdmVyc2UoIDAsIGJ2aC5nZW9tZXRyeSwgaW50ZXJzZWN0c0JvdW5kcywgaW50ZXJzZWN0c1JhbmdlLCBib3VuZHNUcmF2ZXJzZU9yZGVyLCBub2RlT2Zmc2V0ICk7XG5cblx0Ly8gY2xlYW51cFxuXHRCdWZmZXJTdGFjay5jbGVhckJ1ZmZlcigpO1xuXHRib3hQb29sLnJlbGVhc2VQcmltaXRpdmUoIF9ib3gxICk7XG5cdGJveFBvb2wucmVsZWFzZVByaW1pdGl2ZSggX2JveDIgKTtcblx0Ym94U3RhY2sucG9wKCk7XG5cdGJveFN0YWNrLnBvcCgpO1xuXG5cdGNvbnN0IGxlbmd0aCA9IGJveFN0YWNrLmxlbmd0aDtcblx0aWYgKCBsZW5ndGggPiAwICkge1xuXG5cdFx0X2JveDIgPSBib3hTdGFja1sgbGVuZ3RoIC0gMSBdO1xuXHRcdF9ib3gxID0gYm94U3RhY2tbIGxlbmd0aCAtIDIgXTtcblxuXHR9XG5cblx0cmV0dXJuIHJlc3VsdDtcblxufVxuXG5mdW5jdGlvbiBzaGFwZWNhc3RUcmF2ZXJzZShcblx0bm9kZUluZGV4MzIsXG5cdGdlb21ldHJ5LFxuXHRpbnRlcnNlY3RzQm91bmRzRnVuYyxcblx0aW50ZXJzZWN0c1JhbmdlRnVuYyxcblx0bm9kZVNjb3JlRnVuYyA9IG51bGwsXG5cdG5vZGVJbmRleE9mZnNldCA9IDAsIC8vIG9mZnNldCBmb3IgdW5pcXVlIG5vZGUgaWRlbnRpZmllclxuXHRkZXB0aCA9IDBcbikge1xuXG5cdGNvbnN0IHsgZmxvYXQzMkFycmF5LCB1aW50MTZBcnJheSwgdWludDMyQXJyYXkgfSA9IEJ1ZmZlclN0YWNrO1xuXHRsZXQgbm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cblx0Y29uc3QgaXNMZWFmID0gSVNfTEVBRiggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cdGlmICggaXNMZWFmICkge1xuXG5cdFx0Y29uc3Qgb2Zmc2V0ID0gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRjb25zdCBjb3VudCA9IENPVU5UKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBub2RlSW5kZXgzMiApLCBmbG9hdDMyQXJyYXksIF9ib3gxICk7XG5cdFx0cmV0dXJuIGludGVyc2VjdHNSYW5nZUZ1bmMoIG9mZnNldCwgY291bnQsIGZhbHNlLCBkZXB0aCwgbm9kZUluZGV4T2Zmc2V0ICsgbm9kZUluZGV4MzIgLyBVSU5UMzJfUEVSX05PREUsIF9ib3gxICk7XG5cblx0fSBlbHNlIHtcblxuXHRcdGNvbnN0IGxlZnQgPSBMRUZUX05PREUoIG5vZGVJbmRleDMyICk7XG5cdFx0Y29uc3QgcmlnaHQgPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRsZXQgYzEgPSBsZWZ0O1xuXHRcdGxldCBjMiA9IHJpZ2h0O1xuXG5cdFx0bGV0IHNjb3JlMSwgc2NvcmUyO1xuXHRcdGxldCBib3gxLCBib3gyO1xuXHRcdGlmICggbm9kZVNjb3JlRnVuYyApIHtcblxuXHRcdFx0Ym94MSA9IF9ib3gxO1xuXHRcdFx0Ym94MiA9IF9ib3gyO1xuXG5cdFx0XHQvLyBib3VuZGluZyBkYXRhIGlzIG5vdCBvZmZzZXRcblx0XHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIGMxICksIGZsb2F0MzJBcnJheSwgYm94MSApO1xuXHRcdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggYzIgKSwgZmxvYXQzMkFycmF5LCBib3gyICk7XG5cblx0XHRcdHNjb3JlMSA9IG5vZGVTY29yZUZ1bmMoIGJveDEgKTtcblx0XHRcdHNjb3JlMiA9IG5vZGVTY29yZUZ1bmMoIGJveDIgKTtcblxuXHRcdFx0aWYgKCBzY29yZTIgPCBzY29yZTEgKSB7XG5cblx0XHRcdFx0YzEgPSByaWdodDtcblx0XHRcdFx0YzIgPSBsZWZ0O1xuXG5cdFx0XHRcdGNvbnN0IHRlbXAgPSBzY29yZTE7XG5cdFx0XHRcdHNjb3JlMSA9IHNjb3JlMjtcblx0XHRcdFx0c2NvcmUyID0gdGVtcDtcblxuXHRcdFx0XHRib3gxID0gYm94Mjtcblx0XHRcdFx0Ly8gYm94MiBpcyBhbHdheXMgc2V0IGJlZm9yZSB1c2UgYmVsb3dcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Ly8gQ2hlY2sgYm94IDEgaW50ZXJzZWN0aW9uXG5cdFx0aWYgKCAhIGJveDEgKSB7XG5cblx0XHRcdGJveDEgPSBfYm94MTtcblx0XHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIGMxICksIGZsb2F0MzJBcnJheSwgYm94MSApO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3QgaXNDMUxlYWYgPSBJU19MRUFGKCBjMSAqIDIsIHVpbnQxNkFycmF5ICk7XG5cdFx0Y29uc3QgYzFJbnRlcnNlY3Rpb24gPSBpbnRlcnNlY3RzQm91bmRzRnVuYyggYm94MSwgaXNDMUxlYWYsIHNjb3JlMSwgZGVwdGggKyAxLCBub2RlSW5kZXhPZmZzZXQgKyBjMSAvIFVJTlQzMl9QRVJfTk9ERSApO1xuXG5cdFx0bGV0IGMxU3RvcFRyYXZlcnNhbDtcblx0XHRpZiAoIGMxSW50ZXJzZWN0aW9uID09PSBDT05UQUlORUQgKSB7XG5cblx0XHRcdGNvbnN0IG9mZnNldCA9IGdldExlZnRPZmZzZXQoIGMxICk7XG5cdFx0XHRjb25zdCBlbmQgPSBnZXRSaWdodEVuZE9mZnNldCggYzEgKTtcblx0XHRcdGNvbnN0IGNvdW50ID0gZW5kIC0gb2Zmc2V0O1xuXG5cdFx0XHRjMVN0b3BUcmF2ZXJzYWwgPSBpbnRlcnNlY3RzUmFuZ2VGdW5jKCBvZmZzZXQsIGNvdW50LCB0cnVlLCBkZXB0aCArIDEsIG5vZGVJbmRleE9mZnNldCArIGMxIC8gVUlOVDMyX1BFUl9OT0RFLCBib3gxICk7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRjMVN0b3BUcmF2ZXJzYWwgPVxuXHRcdFx0XHRjMUludGVyc2VjdGlvbiAmJlxuXHRcdFx0XHRzaGFwZWNhc3RUcmF2ZXJzZShcblx0XHRcdFx0XHRjMSxcblx0XHRcdFx0XHRnZW9tZXRyeSxcblx0XHRcdFx0XHRpbnRlcnNlY3RzQm91bmRzRnVuYyxcblx0XHRcdFx0XHRpbnRlcnNlY3RzUmFuZ2VGdW5jLFxuXHRcdFx0XHRcdG5vZGVTY29yZUZ1bmMsXG5cdFx0XHRcdFx0bm9kZUluZGV4T2Zmc2V0LFxuXHRcdFx0XHRcdGRlcHRoICsgMVxuXHRcdFx0XHQpO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCBjMVN0b3BUcmF2ZXJzYWwgKSByZXR1cm4gdHJ1ZTtcblxuXHRcdC8vIENoZWNrIGJveCAyIGludGVyc2VjdGlvblxuXHRcdC8vIGNhY2hlZCBib3gyIHdpbGwgaGF2ZSBiZWVuIG92ZXJ3cml0dGVuIGJ5IHByZXZpb3VzIHRyYXZlcnNhbFxuXHRcdGJveDIgPSBfYm94Mjtcblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjMiApLCBmbG9hdDMyQXJyYXksIGJveDIgKTtcblxuXHRcdGNvbnN0IGlzQzJMZWFmID0gSVNfTEVBRiggYzIgKiAyLCB1aW50MTZBcnJheSApO1xuXHRcdGNvbnN0IGMySW50ZXJzZWN0aW9uID0gaW50ZXJzZWN0c0JvdW5kc0Z1bmMoIGJveDIsIGlzQzJMZWFmLCBzY29yZTIsIGRlcHRoICsgMSwgbm9kZUluZGV4T2Zmc2V0ICsgYzIgLyBVSU5UMzJfUEVSX05PREUgKTtcblxuXHRcdGxldCBjMlN0b3BUcmF2ZXJzYWw7XG5cdFx0aWYgKCBjMkludGVyc2VjdGlvbiA9PT0gQ09OVEFJTkVEICkge1xuXG5cdFx0XHRjb25zdCBvZmZzZXQgPSBnZXRMZWZ0T2Zmc2V0KCBjMiApO1xuXHRcdFx0Y29uc3QgZW5kID0gZ2V0UmlnaHRFbmRPZmZzZXQoIGMyICk7XG5cdFx0XHRjb25zdCBjb3VudCA9IGVuZCAtIG9mZnNldDtcblxuXHRcdFx0YzJTdG9wVHJhdmVyc2FsID0gaW50ZXJzZWN0c1JhbmdlRnVuYyggb2Zmc2V0LCBjb3VudCwgdHJ1ZSwgZGVwdGggKyAxLCBub2RlSW5kZXhPZmZzZXQgKyBjMiAvIFVJTlQzMl9QRVJfTk9ERSwgYm94MiApO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0YzJTdG9wVHJhdmVyc2FsID1cblx0XHRcdFx0YzJJbnRlcnNlY3Rpb24gJiZcblx0XHRcdFx0c2hhcGVjYXN0VHJhdmVyc2UoXG5cdFx0XHRcdFx0YzIsXG5cdFx0XHRcdFx0Z2VvbWV0cnksXG5cdFx0XHRcdFx0aW50ZXJzZWN0c0JvdW5kc0Z1bmMsXG5cdFx0XHRcdFx0aW50ZXJzZWN0c1JhbmdlRnVuYyxcblx0XHRcdFx0XHRub2RlU2NvcmVGdW5jLFxuXHRcdFx0XHRcdG5vZGVJbmRleE9mZnNldCxcblx0XHRcdFx0XHRkZXB0aCArIDFcblx0XHRcdFx0KTtcblxuXHRcdH1cblxuXHRcdGlmICggYzJTdG9wVHJhdmVyc2FsICkgcmV0dXJuIHRydWU7XG5cblx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHQvLyBEZWZpbmUgdGhlc2UgaW5zaWRlIHRoZSBmdW5jdGlvbiBzbyBpdCBoYXMgYWNjZXNzIHRvIHRoZSBsb2NhbCB2YXJpYWJsZXMgbmVlZGVkXG5cdFx0Ly8gd2hlbiBjb252ZXJ0aW5nIHRvIHRoZSBidWZmZXIgZXF1aXZhbGVudHNcblx0XHRmdW5jdGlvbiBnZXRMZWZ0T2Zmc2V0KCBub2RlSW5kZXgzMiApIHtcblxuXHRcdFx0Y29uc3QgeyB1aW50MTZBcnJheSwgdWludDMyQXJyYXkgfSA9IEJ1ZmZlclN0YWNrO1xuXHRcdFx0bGV0IG5vZGVJbmRleDE2ID0gbm9kZUluZGV4MzIgKiAyO1xuXG5cdFx0XHQvLyB0cmF2ZXJzZSB1bnRpbCB3ZSBmaW5kIGEgbGVhZlxuXHRcdFx0d2hpbGUgKCAhIElTX0xFQUYoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApICkge1xuXG5cdFx0XHRcdG5vZGVJbmRleDMyID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdFx0XHRub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblxuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblxuXHRcdH1cblxuXHRcdGZ1bmN0aW9uIGdldFJpZ2h0RW5kT2Zmc2V0KCBub2RlSW5kZXgzMiApIHtcblxuXHRcdFx0Y29uc3QgeyB1aW50MTZBcnJheSwgdWludDMyQXJyYXkgfSA9IEJ1ZmZlclN0YWNrO1xuXHRcdFx0bGV0IG5vZGVJbmRleDE2ID0gbm9kZUluZGV4MzIgKiAyO1xuXG5cdFx0XHQvLyB0cmF2ZXJzZSB1bnRpbCB3ZSBmaW5kIGEgbGVhZlxuXHRcdFx0d2hpbGUgKCAhIElTX0xFQUYoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApICkge1xuXG5cdFx0XHRcdC8vIGFkanVzdCBvZmZzZXQgdG8gcG9pbnQgdG8gdGhlIHJpZ2h0IG5vZGVcblx0XHRcdFx0bm9kZUluZGV4MzIgPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRcdFx0bm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cblx0XHRcdH1cblxuXHRcdFx0Ly8gcmV0dXJuIHRoZSBlbmQgb2Zmc2V0IG9mIHRoZSB0cmlhbmdsZSByYW5nZVxuXHRcdFx0cmV0dXJuIE9GRlNFVCggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICkgKyBDT1VOVCggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cblx0XHR9XG5cblx0fVxuXG59XG4iLCAiZXhwb3J0IGNsYXNzIFByaW1pdGl2ZVBvb2wge1xuXG5cdGNvbnN0cnVjdG9yKCBnZXROZXdQcmltaXRpdmUgKSB7XG5cblx0XHR0aGlzLl9nZXROZXdQcmltaXRpdmUgPSBnZXROZXdQcmltaXRpdmU7XG5cdFx0dGhpcy5fcHJpbWl0aXZlcyA9IFtdO1xuXG5cdH1cblxuXHRnZXRQcmltaXRpdmUoKSB7XG5cblx0XHRjb25zdCBwcmltaXRpdmVzID0gdGhpcy5fcHJpbWl0aXZlcztcblx0XHRpZiAoIHByaW1pdGl2ZXMubGVuZ3RoID09PSAwICkge1xuXG5cdFx0XHRyZXR1cm4gdGhpcy5fZ2V0TmV3UHJpbWl0aXZlKCk7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRyZXR1cm4gcHJpbWl0aXZlcy5wb3AoKTtcblxuXHRcdH1cblxuXHR9XG5cblx0cmVsZWFzZVByaW1pdGl2ZSggcHJpbWl0aXZlICkge1xuXG5cdFx0dGhpcy5fcHJpbWl0aXZlcy5wdXNoKCBwcmltaXRpdmUgKTtcblxuXHR9XG5cbn1cbiIsICJjbGFzcyBfQnVmZmVyU3RhY2sge1xuXG5cdGNvbnN0cnVjdG9yKCkge1xuXG5cdFx0dGhpcy5mbG9hdDMyQXJyYXkgPSBudWxsO1xuXHRcdHRoaXMudWludDE2QXJyYXkgPSBudWxsO1xuXHRcdHRoaXMudWludDMyQXJyYXkgPSBudWxsO1xuXG5cdFx0Y29uc3Qgc3RhY2sgPSBbXTtcblx0XHRsZXQgcHJldkJ1ZmZlciA9IG51bGw7XG5cdFx0dGhpcy5zZXRCdWZmZXIgPSBidWZmZXIgPT4ge1xuXG5cdFx0XHRpZiAoIHByZXZCdWZmZXIgKSB7XG5cblx0XHRcdFx0c3RhY2sucHVzaCggcHJldkJ1ZmZlciApO1xuXG5cdFx0XHR9XG5cblx0XHRcdHByZXZCdWZmZXIgPSBidWZmZXI7XG5cdFx0XHR0aGlzLmZsb2F0MzJBcnJheSA9IG5ldyBGbG9hdDMyQXJyYXkoIGJ1ZmZlciApO1xuXHRcdFx0dGhpcy51aW50MTZBcnJheSA9IG5ldyBVaW50MTZBcnJheSggYnVmZmVyICk7XG5cdFx0XHR0aGlzLnVpbnQzMkFycmF5ID0gbmV3IFVpbnQzMkFycmF5KCBidWZmZXIgKTtcblxuXHRcdH07XG5cblx0XHR0aGlzLmNsZWFyQnVmZmVyID0gKCkgPT4ge1xuXG5cdFx0XHRwcmV2QnVmZmVyID0gbnVsbDtcblx0XHRcdHRoaXMuZmxvYXQzMkFycmF5ID0gbnVsbDtcblx0XHRcdHRoaXMudWludDE2QXJyYXkgPSBudWxsO1xuXHRcdFx0dGhpcy51aW50MzJBcnJheSA9IG51bGw7XG5cblx0XHRcdGlmICggc3RhY2subGVuZ3RoICE9PSAwICkge1xuXG5cdFx0XHRcdHRoaXMuc2V0QnVmZmVyKCBzdGFjay5wb3AoKSApO1xuXG5cdFx0XHR9XG5cblx0XHR9O1xuXG5cdH1cblxufVxuXG5leHBvcnQgY29uc3QgQnVmZmVyU3RhY2sgPSAvKiBAX19QVVJFX18gKi8gbmV3IF9CdWZmZXJTdGFjaygpO1xuIiwgImltcG9ydCB7IEJveDMsIE1hdHJpeDQgfSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBCdWZmZXJTdGFjayB9IGZyb20gJy4uL3V0aWxzL0J1ZmZlclN0YWNrLmpzJztcbmltcG9ydCB7IEJPVU5ESU5HX0RBVEFfSU5ERVgsIENPVU5ULCBJU19MRUFGLCBMRUZUX05PREUsIE9GRlNFVCwgUklHSFRfTk9ERSB9IGZyb20gJy4uL3V0aWxzL25vZGVCdWZmZXJVdGlscy5qcyc7XG5pbXBvcnQgeyBhcnJheVRvQm94IH0gZnJvbSAnLi4vLi4vdXRpbHMvQXJyYXlCb3hVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgUHJpbWl0aXZlUG9vbCB9IGZyb20gJy4uLy4uL3V0aWxzL1ByaW1pdGl2ZVBvb2wuanMnO1xuaW1wb3J0IHsgQllURVNfUEVSX05PREUsIFVJTlQzMl9QRVJfTk9ERSB9IGZyb20gJy4uL0NvbnN0YW50cy5qcyc7XG5cbmNvbnN0IF9idWZmZXJTdGFjazEgPSAvKiBAX19QVVJFX18gKi8gbmV3IEJ1ZmZlclN0YWNrLmNvbnN0cnVjdG9yKCk7XG5jb25zdCBfYnVmZmVyU3RhY2syID0gLyogQF9fUFVSRV9fICovIG5ldyBCdWZmZXJTdGFjay5jb25zdHJ1Y3RvcigpO1xuY29uc3QgX2JveFBvb2wgPSAvKiBAX19QVVJFX18gKi8gbmV3IFByaW1pdGl2ZVBvb2woICgpID0+IG5ldyBCb3gzKCkgKTtcbmNvbnN0IF9sZWZ0Qm94MSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgQm94MygpO1xuY29uc3QgX3JpZ2h0Qm94MSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgQm94MygpO1xuXG5jb25zdCBfbGVmdEJveDIgPSAvKiBAX19QVVJFX18gKi8gbmV3IEJveDMoKTtcbmNvbnN0IF9yaWdodEJveDIgPSAvKiBAX19QVVJFX18gKi8gbmV3IEJveDMoKTtcblxubGV0IF9hY3RpdmUgPSBmYWxzZTtcblxuZXhwb3J0IGZ1bmN0aW9uIGJ2aGNhc3QoIGJ2aCwgb3RoZXJCdmgsIG1hdHJpeFRvTG9jYWwsIGludGVyc2VjdHNSYW5nZXMgKSB7XG5cblx0aWYgKCBfYWN0aXZlICkge1xuXG5cdFx0dGhyb3cgbmV3IEVycm9yKCAnTWVzaEJWSDogUmVjdXJzaXZlIGNhbGxzIHRvIGJ2aGNhc3Qgbm90IHN1cHBvcnRlZC4nICk7XG5cblx0fVxuXG5cdF9hY3RpdmUgPSB0cnVlO1xuXG5cdGNvbnN0IHJvb3RzID0gYnZoLl9yb290cztcblx0Y29uc3Qgb3RoZXJSb290cyA9IG90aGVyQnZoLl9yb290cztcblx0bGV0IHJlc3VsdDtcblx0bGV0IG5vZGVPZmZzZXQxID0gMDtcblx0bGV0IG5vZGVPZmZzZXQyID0gMDtcblx0Y29uc3QgaW52TWF0ID0gbmV3IE1hdHJpeDQoKS5jb3B5KCBtYXRyaXhUb0xvY2FsICkuaW52ZXJ0KCk7XG5cblx0Ly8gaXRlcmF0ZSBvdmVyIHRoZSBmaXJzdCBzZXQgb2Ygcm9vdHNcblx0Zm9yICggbGV0IGkgPSAwLCBpbCA9IHJvb3RzLmxlbmd0aDsgaSA8IGlsOyBpICsrICkge1xuXG5cdFx0X2J1ZmZlclN0YWNrMS5zZXRCdWZmZXIoIHJvb3RzWyBpIF0gKTtcblx0XHRub2RlT2Zmc2V0MiA9IDA7XG5cblx0XHQvLyBwcmVwIHRoZSBpbml0aWFsIHJvb3QgYm94XG5cdFx0Y29uc3QgbG9jYWxCb3ggPSBfYm94UG9vbC5nZXRQcmltaXRpdmUoKTtcblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCAwICksIF9idWZmZXJTdGFjazEuZmxvYXQzMkFycmF5LCBsb2NhbEJveCApO1xuXHRcdGxvY2FsQm94LmFwcGx5TWF0cml4NCggaW52TWF0ICk7XG5cblx0XHQvLyBpdGVyYXRlIG92ZXIgdGhlIHNlY29uZCBzZXQgb2Ygcm9vdHNcblx0XHRmb3IgKCBsZXQgaiA9IDAsIGpsID0gb3RoZXJSb290cy5sZW5ndGg7IGogPCBqbDsgaiArKyApIHtcblxuXHRcdFx0X2J1ZmZlclN0YWNrMi5zZXRCdWZmZXIoIG90aGVyUm9vdHNbIGogXSApO1xuXG5cdFx0XHRyZXN1bHQgPSBfdHJhdmVyc2UoXG5cdFx0XHRcdDAsIDAsIG1hdHJpeFRvTG9jYWwsIGludk1hdCwgaW50ZXJzZWN0c1Jhbmdlcyxcblx0XHRcdFx0bm9kZU9mZnNldDEsIG5vZGVPZmZzZXQyLCAwLCAwLFxuXHRcdFx0XHRsb2NhbEJveCxcblx0XHRcdCk7XG5cblx0XHRcdF9idWZmZXJTdGFjazIuY2xlYXJCdWZmZXIoKTtcblx0XHRcdG5vZGVPZmZzZXQyICs9IG90aGVyUm9vdHNbIGogXS5ieXRlTGVuZ3RoIC8gQllURVNfUEVSX05PREU7XG5cblx0XHRcdGlmICggcmVzdWx0ICkge1xuXG5cdFx0XHRcdGJyZWFrO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHQvLyByZWxlYXNlIHN0YWNrIGluZm9cblx0XHRfYm94UG9vbC5yZWxlYXNlUHJpbWl0aXZlKCBsb2NhbEJveCApO1xuXHRcdF9idWZmZXJTdGFjazEuY2xlYXJCdWZmZXIoKTtcblx0XHRub2RlT2Zmc2V0MSArPSByb290c1sgaSBdLmJ5dGVMZW5ndGggLyBCWVRFU19QRVJfTk9ERTtcblxuXHRcdGlmICggcmVzdWx0ICkge1xuXG5cdFx0XHRicmVhaztcblxuXHRcdH1cblxuXHR9XG5cblx0X2FjdGl2ZSA9IGZhbHNlO1xuXHRyZXR1cm4gcmVzdWx0O1xuXG59XG5cbmZ1bmN0aW9uIF90cmF2ZXJzZShcblx0bm9kZTFJbmRleDMyLFxuXHRub2RlMkluZGV4MzIsXG5cdG1hdHJpeDJ0bzEsXG5cdG1hdHJpeDF0bzIsXG5cdGludGVyc2VjdHNSYW5nZXNGdW5jLFxuXG5cdC8vIG9mZnNldHMgZm9yIGlkc1xuXHRub2RlMUluZGV4T2Zmc2V0ID0gMCxcblx0bm9kZTJJbmRleE9mZnNldCA9IDAsXG5cblx0Ly8gdHJlZSBkZXB0aFxuXHRkZXB0aDEgPSAwLFxuXHRkZXB0aDIgPSAwLFxuXG5cdGN1cnJCb3ggPSBudWxsLFxuXHRyZXZlcnNlZCA9IGZhbHNlLFxuXG4pIHtcblxuXHQvLyBnZXQgdGhlIGJ1ZmZlciBzdGFja3MgYXNzb2NpYXRlZCB3aXRoIHRoZSBjdXJyZW50IGluZGljZXNcblx0bGV0IGJ1ZmZlclN0YWNrMSwgYnVmZmVyU3RhY2syO1xuXHRpZiAoIHJldmVyc2VkICkge1xuXG5cdFx0YnVmZmVyU3RhY2sxID0gX2J1ZmZlclN0YWNrMjtcblx0XHRidWZmZXJTdGFjazIgPSBfYnVmZmVyU3RhY2sxO1xuXG5cdH0gZWxzZSB7XG5cblx0XHRidWZmZXJTdGFjazEgPSBfYnVmZmVyU3RhY2sxO1xuXHRcdGJ1ZmZlclN0YWNrMiA9IF9idWZmZXJTdGFjazI7XG5cblx0fVxuXG5cdC8vIGdldCB0aGUgbG9jYWwgaW5zdGFuY2VzIG9mIHRoZSB0eXBlZCBidWZmZXJzXG5cdGNvbnN0XG5cdFx0ZmxvYXQzMkFycmF5MSA9IGJ1ZmZlclN0YWNrMS5mbG9hdDMyQXJyYXksXG5cdFx0dWludDMyQXJyYXkxID0gYnVmZmVyU3RhY2sxLnVpbnQzMkFycmF5LFxuXHRcdHVpbnQxNkFycmF5MSA9IGJ1ZmZlclN0YWNrMS51aW50MTZBcnJheSxcblx0XHRmbG9hdDMyQXJyYXkyID0gYnVmZmVyU3RhY2syLmZsb2F0MzJBcnJheSxcblx0XHR1aW50MzJBcnJheTIgPSBidWZmZXJTdGFjazIudWludDMyQXJyYXksXG5cdFx0dWludDE2QXJyYXkyID0gYnVmZmVyU3RhY2syLnVpbnQxNkFycmF5O1xuXG5cdGNvbnN0IG5vZGUxSW5kZXgxNiA9IG5vZGUxSW5kZXgzMiAqIDI7XG5cdGNvbnN0IG5vZGUySW5kZXgxNiA9IG5vZGUySW5kZXgzMiAqIDI7XG5cdGNvbnN0IGlzTGVhZjEgPSBJU19MRUFGKCBub2RlMUluZGV4MTYsIHVpbnQxNkFycmF5MSApO1xuXHRjb25zdCBpc0xlYWYyID0gSVNfTEVBRiggbm9kZTJJbmRleDE2LCB1aW50MTZBcnJheTIgKTtcblx0bGV0IHJlc3VsdCA9IGZhbHNlO1xuXHRpZiAoIGlzTGVhZjIgJiYgaXNMZWFmMSApIHtcblxuXHRcdC8vIGlmIGJvdGggYm91bmRzIGFyZSBsZWFmIG5vZGVzIHRoZW4gZmlyZSB0aGUgY2FsbGJhY2sgaWYgdGhlIGJveGVzIGludGVyc2VjdFxuXHRcdC8vIE5vdGUgdGhlIFwibm9kZUluZGV4XCIgdmFsdWVzIGFyZSBqdXN0IGludGVuZGVkIHRvIGJlIHVzZWQgYXMgdW5pcXVlIGlkZW50aWZpZXJzIGluIHRoZSB0cmVlIGFuZFxuXHRcdC8vIG5vdCB1c2VkIGZvciBhY2Nlc3NpbmcgZGF0YVxuXHRcdGlmICggcmV2ZXJzZWQgKSB7XG5cblx0XHRcdHJlc3VsdCA9IGludGVyc2VjdHNSYW5nZXNGdW5jKFxuXHRcdFx0XHRPRkZTRVQoIG5vZGUySW5kZXgzMiwgdWludDMyQXJyYXkyICksIENPVU5UKCBub2RlMkluZGV4MzIgKiAyLCB1aW50MTZBcnJheTIgKSxcblx0XHRcdFx0T0ZGU0VUKCBub2RlMUluZGV4MzIsIHVpbnQzMkFycmF5MSApLCBDT1VOVCggbm9kZTFJbmRleDMyICogMiwgdWludDE2QXJyYXkxICksXG5cdFx0XHRcdGRlcHRoMiwgbm9kZTJJbmRleE9mZnNldCArIG5vZGUySW5kZXgzMiAvIFVJTlQzMl9QRVJfTk9ERSxcblx0XHRcdFx0ZGVwdGgxLCBub2RlMUluZGV4T2Zmc2V0ICsgbm9kZTFJbmRleDMyIC8gVUlOVDMyX1BFUl9OT0RFLFxuXHRcdFx0KTtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdHJlc3VsdCA9IGludGVyc2VjdHNSYW5nZXNGdW5jKFxuXHRcdFx0XHRPRkZTRVQoIG5vZGUxSW5kZXgzMiwgdWludDMyQXJyYXkxICksIENPVU5UKCBub2RlMUluZGV4MzIgKiAyLCB1aW50MTZBcnJheTEgKSxcblx0XHRcdFx0T0ZGU0VUKCBub2RlMkluZGV4MzIsIHVpbnQzMkFycmF5MiApLCBDT1VOVCggbm9kZTJJbmRleDMyICogMiwgdWludDE2QXJyYXkyICksXG5cdFx0XHRcdGRlcHRoMSwgbm9kZTFJbmRleE9mZnNldCArIG5vZGUxSW5kZXgzMiAvIFVJTlQzMl9QRVJfTk9ERSxcblx0XHRcdFx0ZGVwdGgyLCBub2RlMkluZGV4T2Zmc2V0ICsgbm9kZTJJbmRleDMyIC8gVUlOVDMyX1BFUl9OT0RFLFxuXHRcdFx0KTtcblxuXHRcdH1cblxuXHR9IGVsc2UgaWYgKCBpc0xlYWYyICkge1xuXG5cdFx0Ly8gU1dBUFxuXHRcdC8vIElmIHdlJ3ZlIHRyYXZlcnNlZCB0byB0aGUgbGVhZiBub2RlIG9uIHRoZSBvdGhlciBidmggdGhlbiB3ZSBuZWVkIHRvIHN3YXAgb3ZlclxuXHRcdC8vIHRvIHRyYXZlcnNlIGRvd24gdGhlIGZpcnN0IG9uZVxuXG5cdFx0Ly8gZ2V0IHRoZSBuZXcgYm94IHRvIHVzZVxuXHRcdGNvbnN0IG5ld0JveCA9IF9ib3hQb29sLmdldFByaW1pdGl2ZSgpO1xuXHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIG5vZGUySW5kZXgzMiApLCBmbG9hdDMyQXJyYXkyLCBuZXdCb3ggKTtcblx0XHRuZXdCb3guYXBwbHlNYXRyaXg0KCBtYXRyaXgydG8xICk7XG5cblx0XHQvLyBnZXQgdGhlIGNoaWxkIGJvdW5kcyB0byBjaGVjayBiZWZvcmUgdHJhdmVyc2FsXG5cdFx0Y29uc3QgY2wxID0gTEVGVF9OT0RFKCBub2RlMUluZGV4MzIgKTtcblx0XHRjb25zdCBjcjEgPSBSSUdIVF9OT0RFKCBub2RlMUluZGV4MzIsIHVpbnQzMkFycmF5MSApO1xuXHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIGNsMSApLCBmbG9hdDMyQXJyYXkxLCBfbGVmdEJveDEgKTtcblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjcjEgKSwgZmxvYXQzMkFycmF5MSwgX3JpZ2h0Qm94MSApO1xuXG5cdFx0Ly8gcHJlY29tcHV0ZSB0aGUgaW50ZXJzZWN0aW9ucyBvdGhlcndpc2UgdGhlIGdsb2JhbCBib3hlcyB3aWxsIGJlIG1vZGlmaWVkIGR1cmluZyB0cmF2ZXJzYWxcblx0XHRjb25zdCBpbnRlcnNlY3RDbDEgPSBuZXdCb3guaW50ZXJzZWN0c0JveCggX2xlZnRCb3gxICk7XG5cdFx0Y29uc3QgaW50ZXJzZWN0Q3IxID0gbmV3Qm94LmludGVyc2VjdHNCb3goIF9yaWdodEJveDEgKTtcblx0XHRyZXN1bHQgPSAoXG5cdFx0XHRpbnRlcnNlY3RDbDEgJiYgX3RyYXZlcnNlKFxuXHRcdFx0XHRub2RlMkluZGV4MzIsIGNsMSwgbWF0cml4MXRvMiwgbWF0cml4MnRvMSwgaW50ZXJzZWN0c1Jhbmdlc0Z1bmMsXG5cdFx0XHRcdG5vZGUySW5kZXhPZmZzZXQsIG5vZGUxSW5kZXhPZmZzZXQsIGRlcHRoMiwgZGVwdGgxICsgMSxcblx0XHRcdFx0bmV3Qm94LCAhIHJldmVyc2VkLFxuXHRcdFx0KVxuXHRcdCkgfHwgKFxuXHRcdFx0aW50ZXJzZWN0Q3IxICYmIF90cmF2ZXJzZShcblx0XHRcdFx0bm9kZTJJbmRleDMyLCBjcjEsIG1hdHJpeDF0bzIsIG1hdHJpeDJ0bzEsIGludGVyc2VjdHNSYW5nZXNGdW5jLFxuXHRcdFx0XHRub2RlMkluZGV4T2Zmc2V0LCBub2RlMUluZGV4T2Zmc2V0LCBkZXB0aDIsIGRlcHRoMSArIDEsXG5cdFx0XHRcdG5ld0JveCwgISByZXZlcnNlZCxcblx0XHRcdClcblx0XHQpO1xuXG5cdFx0X2JveFBvb2wucmVsZWFzZVByaW1pdGl2ZSggbmV3Qm94ICk7XG5cblx0fSBlbHNlIHtcblxuXHRcdC8vIGlmIG5laXRoZXIgYXJlIGxlYXZlcyB0aGVuIHdlIHNob3VsZCBzd2FwIGlmIG9uZSBvZiB0aGUgY2hpbGRyZW4gZG9lcyBub3Rcblx0XHQvLyBpbnRlcnNlY3Qgd2l0aCB0aGUgY3VycmVudCBib3VuZHNcblxuXHRcdC8vIGdldCB0aGUgY2hpbGQgYm91bmRzIHRvIGNoZWNrXG5cdFx0Y29uc3QgY2wyID0gTEVGVF9OT0RFKCBub2RlMkluZGV4MzIgKTtcblx0XHRjb25zdCBjcjIgPSBSSUdIVF9OT0RFKCBub2RlMkluZGV4MzIsIHVpbnQzMkFycmF5MiApO1xuXHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIGNsMiApLCBmbG9hdDMyQXJyYXkyLCBfbGVmdEJveDIgKTtcblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjcjIgKSwgZmxvYXQzMkFycmF5MiwgX3JpZ2h0Qm94MiApO1xuXG5cdFx0Y29uc3QgbGVmdEludGVyc2VjdHMgPSBjdXJyQm94LmludGVyc2VjdHNCb3goIF9sZWZ0Qm94MiApO1xuXHRcdGNvbnN0IHJpZ2h0SW50ZXJzZWN0cyA9IGN1cnJCb3guaW50ZXJzZWN0c0JveCggX3JpZ2h0Qm94MiApO1xuXHRcdGlmICggbGVmdEludGVyc2VjdHMgJiYgcmlnaHRJbnRlcnNlY3RzICkge1xuXG5cdFx0XHQvLyBjb250aW51ZSB0byB0cmF2ZXJzZSBib3RoIGNoaWxkcmVuIGlmIHRoZXkgYm90aCBpbnRlcnNlY3Rcblx0XHRcdHJlc3VsdCA9IF90cmF2ZXJzZShcblx0XHRcdFx0bm9kZTFJbmRleDMyLCBjbDIsIG1hdHJpeDJ0bzEsIG1hdHJpeDF0bzIsIGludGVyc2VjdHNSYW5nZXNGdW5jLFxuXHRcdFx0XHRub2RlMUluZGV4T2Zmc2V0LCBub2RlMkluZGV4T2Zmc2V0LCBkZXB0aDEsIGRlcHRoMiArIDEsXG5cdFx0XHRcdGN1cnJCb3gsIHJldmVyc2VkLFxuXHRcdFx0KSB8fCBfdHJhdmVyc2UoXG5cdFx0XHRcdG5vZGUxSW5kZXgzMiwgY3IyLCBtYXRyaXgydG8xLCBtYXRyaXgxdG8yLCBpbnRlcnNlY3RzUmFuZ2VzRnVuYyxcblx0XHRcdFx0bm9kZTFJbmRleE9mZnNldCwgbm9kZTJJbmRleE9mZnNldCwgZGVwdGgxLCBkZXB0aDIgKyAxLFxuXHRcdFx0XHRjdXJyQm94LCByZXZlcnNlZCxcblx0XHRcdCk7XG5cblx0XHR9IGVsc2UgaWYgKCBsZWZ0SW50ZXJzZWN0cyApIHtcblxuXHRcdFx0aWYgKCBpc0xlYWYxICkge1xuXG5cdFx0XHRcdC8vIGlmIHRoZSBjdXJyZW50IGJveCBpcyBhIGxlYWYgdGhlbiBqdXN0IGNvbnRpbnVlXG5cdFx0XHRcdHJlc3VsdCA9IF90cmF2ZXJzZShcblx0XHRcdFx0XHRub2RlMUluZGV4MzIsIGNsMiwgbWF0cml4MnRvMSwgbWF0cml4MXRvMiwgaW50ZXJzZWN0c1Jhbmdlc0Z1bmMsXG5cdFx0XHRcdFx0bm9kZTFJbmRleE9mZnNldCwgbm9kZTJJbmRleE9mZnNldCwgZGVwdGgxLCBkZXB0aDIgKyAxLFxuXHRcdFx0XHRcdGN1cnJCb3gsIHJldmVyc2VkLFxuXHRcdFx0XHQpO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdC8vIFNXQVBcblx0XHRcdFx0Ly8gaWYgb25seSBvbmUgYm94IGludGVyc2VjdHMgdGhlbiB3ZSBoYXZlIHRvIHN3YXAgdG8gdGhlIG90aGVyIGJ2aCB0byBjb250aW51ZVxuXHRcdFx0XHRjb25zdCBuZXdCb3ggPSBfYm94UG9vbC5nZXRQcmltaXRpdmUoKTtcblx0XHRcdFx0bmV3Qm94LmNvcHkoIF9sZWZ0Qm94MiApLmFwcGx5TWF0cml4NCggbWF0cml4MnRvMSApO1xuXG5cdFx0XHRcdGNvbnN0IGNsMSA9IExFRlRfTk9ERSggbm9kZTFJbmRleDMyICk7XG5cdFx0XHRcdGNvbnN0IGNyMSA9IFJJR0hUX05PREUoIG5vZGUxSW5kZXgzMiwgdWludDMyQXJyYXkxICk7XG5cdFx0XHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIGNsMSApLCBmbG9hdDMyQXJyYXkxLCBfbGVmdEJveDEgKTtcblx0XHRcdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggY3IxICksIGZsb2F0MzJBcnJheTEsIF9yaWdodEJveDEgKTtcblxuXHRcdFx0XHQvLyBwcmVjb21wdXRlIHRoZSBpbnRlcnNlY3Rpb25zIG90aGVyd2lzZSB0aGUgZ2xvYmFsIGJveGVzIHdpbGwgYmUgbW9kaWZpZWQgZHVyaW5nIHRyYXZlcnNhbFxuXHRcdFx0XHRjb25zdCBpbnRlcnNlY3RDbDEgPSBuZXdCb3guaW50ZXJzZWN0c0JveCggX2xlZnRCb3gxICk7XG5cdFx0XHRcdGNvbnN0IGludGVyc2VjdENyMSA9IG5ld0JveC5pbnRlcnNlY3RzQm94KCBfcmlnaHRCb3gxICk7XG5cdFx0XHRcdHJlc3VsdCA9IChcblx0XHRcdFx0XHRpbnRlcnNlY3RDbDEgJiYgX3RyYXZlcnNlKFxuXHRcdFx0XHRcdFx0Y2wyLCBjbDEsIG1hdHJpeDF0bzIsIG1hdHJpeDJ0bzEsIGludGVyc2VjdHNSYW5nZXNGdW5jLFxuXHRcdFx0XHRcdFx0bm9kZTJJbmRleE9mZnNldCwgbm9kZTFJbmRleE9mZnNldCwgZGVwdGgyLCBkZXB0aDEgKyAxLFxuXHRcdFx0XHRcdFx0bmV3Qm94LCAhIHJldmVyc2VkLFxuXHRcdFx0XHRcdClcblx0XHRcdFx0KSB8fCAoXG5cdFx0XHRcdFx0aW50ZXJzZWN0Q3IxICYmIF90cmF2ZXJzZShcblx0XHRcdFx0XHRcdGNsMiwgY3IxLCBtYXRyaXgxdG8yLCBtYXRyaXgydG8xLCBpbnRlcnNlY3RzUmFuZ2VzRnVuYyxcblx0XHRcdFx0XHRcdG5vZGUySW5kZXhPZmZzZXQsIG5vZGUxSW5kZXhPZmZzZXQsIGRlcHRoMiwgZGVwdGgxICsgMSxcblx0XHRcdFx0XHRcdG5ld0JveCwgISByZXZlcnNlZCxcblx0XHRcdFx0XHQpXG5cdFx0XHRcdCk7XG5cblx0XHRcdFx0X2JveFBvb2wucmVsZWFzZVByaW1pdGl2ZSggbmV3Qm94ICk7XG5cblx0XHRcdH1cblxuXHRcdH0gZWxzZSBpZiAoIHJpZ2h0SW50ZXJzZWN0cyApIHtcblxuXHRcdFx0aWYgKCBpc0xlYWYxICkge1xuXG5cdFx0XHRcdC8vIGlmIHRoZSBjdXJyZW50IGJveCBpcyBhIGxlYWYgdGhlbiBqdXN0IGNvbnRpbnVlXG5cdFx0XHRcdHJlc3VsdCA9IF90cmF2ZXJzZShcblx0XHRcdFx0XHRub2RlMUluZGV4MzIsIGNyMiwgbWF0cml4MnRvMSwgbWF0cml4MXRvMiwgaW50ZXJzZWN0c1Jhbmdlc0Z1bmMsXG5cdFx0XHRcdFx0bm9kZTFJbmRleE9mZnNldCwgbm9kZTJJbmRleE9mZnNldCwgZGVwdGgxLCBkZXB0aDIgKyAxLFxuXHRcdFx0XHRcdGN1cnJCb3gsIHJldmVyc2VkLFxuXHRcdFx0XHQpO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdC8vIFNXQVBcblx0XHRcdFx0Ly8gaWYgb25seSBvbmUgYm94IGludGVyc2VjdHMgdGhlbiB3ZSBoYXZlIHRvIHN3YXAgdG8gdGhlIG90aGVyIGJ2aCB0byBjb250aW51ZVxuXHRcdFx0XHRjb25zdCBuZXdCb3ggPSBfYm94UG9vbC5nZXRQcmltaXRpdmUoKTtcblx0XHRcdFx0bmV3Qm94LmNvcHkoIF9yaWdodEJveDIgKS5hcHBseU1hdHJpeDQoIG1hdHJpeDJ0bzEgKTtcblxuXHRcdFx0XHRjb25zdCBjbDEgPSBMRUZUX05PREUoIG5vZGUxSW5kZXgzMiApO1xuXHRcdFx0XHRjb25zdCBjcjEgPSBSSUdIVF9OT0RFKCBub2RlMUluZGV4MzIsIHVpbnQzMkFycmF5MSApO1xuXHRcdFx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjbDEgKSwgZmxvYXQzMkFycmF5MSwgX2xlZnRCb3gxICk7XG5cdFx0XHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIGNyMSApLCBmbG9hdDMyQXJyYXkxLCBfcmlnaHRCb3gxICk7XG5cblx0XHRcdFx0Ly8gcHJlY29tcHV0ZSB0aGUgaW50ZXJzZWN0aW9ucyBvdGhlcndpc2UgdGhlIGdsb2JhbCBib3hlcyB3aWxsIGJlIG1vZGlmaWVkIGR1cmluZyB0cmF2ZXJzYWxcblx0XHRcdFx0Y29uc3QgaW50ZXJzZWN0Q2wxID0gbmV3Qm94LmludGVyc2VjdHNCb3goIF9sZWZ0Qm94MSApO1xuXHRcdFx0XHRjb25zdCBpbnRlcnNlY3RDcjEgPSBuZXdCb3guaW50ZXJzZWN0c0JveCggX3JpZ2h0Qm94MSApO1xuXHRcdFx0XHRyZXN1bHQgPSAoXG5cdFx0XHRcdFx0aW50ZXJzZWN0Q2wxICYmIF90cmF2ZXJzZShcblx0XHRcdFx0XHRcdGNyMiwgY2wxLCBtYXRyaXgxdG8yLCBtYXRyaXgydG8xLCBpbnRlcnNlY3RzUmFuZ2VzRnVuYyxcblx0XHRcdFx0XHRcdG5vZGUySW5kZXhPZmZzZXQsIG5vZGUxSW5kZXhPZmZzZXQsIGRlcHRoMiwgZGVwdGgxICsgMSxcblx0XHRcdFx0XHRcdG5ld0JveCwgISByZXZlcnNlZCxcblx0XHRcdFx0XHQpXG5cdFx0XHRcdCkgfHwgKFxuXHRcdFx0XHRcdGludGVyc2VjdENyMSAmJiBfdHJhdmVyc2UoXG5cdFx0XHRcdFx0XHRjcjIsIGNyMSwgbWF0cml4MXRvMiwgbWF0cml4MnRvMSwgaW50ZXJzZWN0c1Jhbmdlc0Z1bmMsXG5cdFx0XHRcdFx0XHRub2RlMkluZGV4T2Zmc2V0LCBub2RlMUluZGV4T2Zmc2V0LCBkZXB0aDIsIGRlcHRoMSArIDEsXG5cdFx0XHRcdFx0XHRuZXdCb3gsICEgcmV2ZXJzZWQsXG5cdFx0XHRcdFx0KVxuXHRcdFx0XHQpO1xuXG5cdFx0XHRcdF9ib3hQb29sLnJlbGVhc2VQcmltaXRpdmUoIG5ld0JveCApO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0fVxuXG5cdHJldHVybiByZXN1bHQ7XG5cbn1cblxuIiwgImltcG9ydCB7IENPVU5ULCBJU19MRUFGLCBMRUZUX05PREUsIE9GRlNFVCwgUklHSFRfTk9ERSwgU1BMSVRfQVhJUyB9IGZyb20gJy4vdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzJztcblxuZXhwb3J0IGNvbnN0IEJWSFRyYXZlcnNhbEhlbHBlciA9IG5ldyAoIGNsYXNzIHtcblxuXHRjb25zdHJ1Y3RvcigpIHtcblxuXHRcdGxldCBidWZmZXIgPSBudWxsO1xuXHRcdGxldCB1aW50MzJBcnJheSA9IG51bGw7XG5cdFx0bGV0IHVpbnQxNkFycmF5ID0gbnVsbDtcblx0XHRsZXQgdHJhdmVyc2luZyA9IGZhbHNlO1xuXG5cdFx0dGhpcy5yb290ID0gbnVsbDtcblx0XHR0aGlzLmJ1ZmZlciA9IG51bGw7XG5cdFx0dGhpcy51aW50MzJBcnJheSA9IG51bGw7XG5cdFx0dGhpcy51aW50MTZBcnJheSA9IG51bGw7XG5cblx0XHR0aGlzLnNldEJWSCA9ICggYnZoLCByb290ICkgPT4ge1xuXG5cdFx0XHRpZiAoIHRyYXZlcnNpbmcgKSB7XG5cblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCAnQlZIVHJhdmVyc2FsSGVscGVyOiBjYW5ub3QgY2FsbCBzZXRCVkggZHVyaW5nIGFuIGFjdGl2ZSB0cmF2ZXJzYWwuJyApO1xuXG5cdFx0XHR9XG5cblx0XHRcdHRoaXMucm9vdCA9IHJvb3Q7XG5cdFx0XHR0aGlzLmJ1ZmZlciA9IGJ1ZmZlciA9IGJ2aC5fcm9vdHNbIHJvb3QgXTtcblx0XHRcdHRoaXMudWludDE2QXJyYXkgPSB1aW50MTZBcnJheSA9IG5ldyBVaW50MTZBcnJheSggYnVmZmVyICk7XG5cdFx0XHR0aGlzLnVpbnQzMkFycmF5ID0gdWludDMyQXJyYXkgPSBuZXcgVWludDMyQXJyYXkoIGJ1ZmZlciApO1xuXG5cdFx0fTtcblxuXHRcdHRoaXMucmVzZXQgPSAoKSA9PiB7XG5cblx0XHRcdHRoaXMucm9vdCA9IG51bGw7XG5cdFx0XHR0aGlzLmJ1ZmZlciA9IGJ1ZmZlciA9IG51bGw7XG5cdFx0XHR0aGlzLnVpbnQxNkFycmF5ID0gdWludDE2QXJyYXkgPSBudWxsO1xuXHRcdFx0dGhpcy51aW50MzJBcnJheSA9IHVpbnQzMkFycmF5ID0gbnVsbDtcblxuXHRcdH07XG5cblx0XHR0aGlzLmdldFJhbmdlU3RhcnQgPSBub2RlMzJJbmRleCA9PiB7XG5cblx0XHRcdGxldCBub2RlMTZJbmRleCA9IG5vZGUzMkluZGV4ICogMjtcblx0XHRcdHdoaWxlICggISBJU19MRUFGKCBub2RlMTZJbmRleCwgdWludDE2QXJyYXkgKSApIHtcblxuXHRcdFx0XHRub2RlMzJJbmRleCA9IExFRlRfTk9ERSggbm9kZTMySW5kZXggKTtcblx0XHRcdFx0bm9kZTE2SW5kZXggPSBub2RlMzJJbmRleCAqIDI7XG5cblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIE9GRlNFVCggbm9kZTMySW5kZXgsIHVpbnQzMkFycmF5ICk7XG5cblx0XHR9O1xuXG5cdFx0dGhpcy5nZXRSYW5nZUVuZCA9IG5vZGUzMkluZGV4ID0+IHtcblxuXHRcdFx0bGV0IG5vZGUxNkluZGV4ID0gbm9kZTMySW5kZXggKiAyO1xuXHRcdFx0d2hpbGUgKCAhIElTX0xFQUYoIG5vZGUxNkluZGV4LCB1aW50MTZBcnJheSApICkge1xuXG5cdFx0XHRcdG5vZGUzMkluZGV4ID0gUklHSFRfTk9ERSggbm9kZTMySW5kZXgsIHVpbnQzMkFycmF5ICk7XG5cdFx0XHRcdG5vZGUxNkluZGV4ID0gbm9kZTMySW5kZXggKiAyO1xuXG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBPRkZTRVQoIG5vZGUzMkluZGV4LCB1aW50MzJBcnJheSApICsgQ09VTlQoIG5vZGUxNkluZGV4LCB1aW50MTZBcnJheSApO1xuXG5cdFx0fTtcblxuXHRcdC8vIGludGVybmFsIHJlY3Vyc2l2ZSB3YWxrIC0gdGhlIHB1YmxpYyBcInRyYXZlcnNlQnVmZmVyXCIgd3JhcHMgdGhpcyB3aXRoIHRoZSByZS1lbnRyYW5jeSBndWFyZFxuXHRcdGNvbnN0IHdhbGsgPSAoIGNhbGxiYWNrLCBub2RlMzJJbmRleCwgZGVwdGggKSA9PiB7XG5cblx0XHRcdGNvbnN0IG5vZGUxNkluZGV4ID0gbm9kZTMySW5kZXggKiAyO1xuXHRcdFx0Y29uc3QgaXNMZWFmID0gSVNfTEVBRiggbm9kZTE2SW5kZXgsIHVpbnQxNkFycmF5ICk7XG5cdFx0XHRjb25zdCBzdG9wVHJhdmVyc2FsID0gY2FsbGJhY2soIGRlcHRoLCBpc0xlYWYsIG5vZGUzMkluZGV4ICk7XG5cdFx0XHRpZiAoICEgc3RvcFRyYXZlcnNhbCAmJiAhIGlzTGVhZiApIHtcblxuXHRcdFx0XHRjb25zdCBsZWZ0ID0gTEVGVF9OT0RFKCBub2RlMzJJbmRleCApO1xuXHRcdFx0XHRjb25zdCByaWdodCA9IFJJR0hUX05PREUoIG5vZGUzMkluZGV4LCB1aW50MzJBcnJheSApO1xuXHRcdFx0XHR3YWxrKCBjYWxsYmFjaywgbGVmdCwgZGVwdGggKyAxICk7XG5cdFx0XHRcdHdhbGsoIGNhbGxiYWNrLCByaWdodCwgZGVwdGggKyAxICk7XG5cblx0XHRcdH1cblxuXHRcdH07XG5cblx0XHR0aGlzLnRyYXZlcnNlQnVmZmVyID0gY2FsbGJhY2sgPT4ge1xuXG5cdFx0XHRpZiAoIHRyYXZlcnNpbmcgKSB7XG5cblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCAnQlZIVHJhdmVyc2FsSGVscGVyOiBjYW5ub3Qgc3RhcnQgYSB0cmF2ZXJzYWwgZHVyaW5nIGFuIGFjdGl2ZSB0cmF2ZXJzYWwuJyApO1xuXG5cdFx0XHR9XG5cblx0XHRcdHRyYXZlcnNpbmcgPSB0cnVlO1xuXHRcdFx0dHJ5IHtcblxuXHRcdFx0XHR3YWxrKCBjYWxsYmFjaywgMCwgMCApO1xuXG5cdFx0XHR9IGZpbmFsbHkge1xuXG5cdFx0XHRcdHRyYXZlcnNpbmcgPSBmYWxzZTtcblxuXHRcdFx0fVxuXG5cdFx0fTtcblxuXHRcdHRoaXMudHJhdmVyc2UgPSBjYWxsYmFjayA9PiB7XG5cblx0XHRcdHRoaXMudHJhdmVyc2VCdWZmZXIoICggZGVwdGgsIGlzTGVhZiwgbm9kZTMySW5kZXggKSA9PiB7XG5cblx0XHRcdFx0aWYgKCBpc0xlYWYgKSB7XG5cblx0XHRcdFx0XHRjb25zdCBub2RlMTZJbmRleCA9IG5vZGUzMkluZGV4ICogMjtcblx0XHRcdFx0XHRjb25zdCBvZmZzZXQgPSB1aW50MzJBcnJheVsgbm9kZTMySW5kZXggKyA2IF07XG5cdFx0XHRcdFx0Y29uc3QgY291bnQgPSB1aW50MTZBcnJheVsgbm9kZTE2SW5kZXggKyAxNCBdO1xuXHRcdFx0XHRcdHJldHVybiBjYWxsYmFjayggZGVwdGgsIGlzTGVhZiwgbmV3IEZsb2F0MzJBcnJheSggYnVmZmVyLCBub2RlMzJJbmRleCAqIDQsIDYgKSwgb2Zmc2V0LCBjb3VudCApO1xuXG5cdFx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0XHRjb25zdCBzcGxpdEF4aXMgPSBTUExJVF9BWElTKCBub2RlMzJJbmRleCwgdWludDMyQXJyYXkgKTtcblx0XHRcdFx0XHRyZXR1cm4gY2FsbGJhY2soIGRlcHRoLCBpc0xlYWYsIG5ldyBGbG9hdDMyQXJyYXkoIGJ1ZmZlciwgbm9kZTMySW5kZXggKiA0LCA2ICksIHNwbGl0QXhpcyApO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fSApO1xuXG5cdFx0fTtcblxuXHR9XG5cbn0gKSgpO1xuIiwgIi8qKiBAaW1wb3J0IHsgQnVmZmVyR2VvbWV0cnkgfSBmcm9tICd0aHJlZScgKi9cbmltcG9ydCB7IEJveDMgfSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBTS0lQX0dFTkVSQVRJT04sIERFRkFVTFRfT1BUSU9OUyB9IGZyb20gJy4vQ29uc3RhbnRzLmpzJztcbmltcG9ydCB7IGlzU2hhcmVkQXJyYXlCdWZmZXJTdXBwb3J0ZWQgfSBmcm9tICcuLi91dGlscy9CdWZmZXJVdGlscy5qcyc7XG5pbXBvcnQgeyBlbnN1cmVJbmRleCwgZ2V0Um9vdFByaW1pdGl2ZVJhbmdlcyB9IGZyb20gJy4vYnVpbGQvZ2VvbWV0cnlVdGlscy5qcyc7XG5pbXBvcnQgeyBCVkggfSBmcm9tICcuL0JWSC5qcyc7XG5cbi8vIGNvbnN0cnVjdCBhIG5ldyBidWZmZXIgdGhhdCBwb2ludHMgdG8gdGhlIHNldCBvZiB0cmlhbmdsZXMgcmVwcmVzZW50ZWQgYnkgdGhlIGdpdmVuIHJhbmdlc1xuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlSW5kaXJlY3RCdWZmZXIoIHJhbmdlcywgdXNlU2hhcmVkQXJyYXlCdWZmZXIgKSB7XG5cblx0Y29uc3QgbGFzdFJhbmdlID0gcmFuZ2VzWyByYW5nZXMubGVuZ3RoIC0gMSBdO1xuXHRjb25zdCB1c2VVaW50MzIgPSBsYXN0UmFuZ2Uub2Zmc2V0ICsgbGFzdFJhbmdlLmNvdW50ID4gMiAqKiAxNjtcblxuXHQvLyB1c2UgZ2V0Um9vdEluZGV4UmFuZ2VzIHdoaWNoIGV4Y2x1ZGVzIGdhcHNcblx0Y29uc3QgbGVuZ3RoID0gcmFuZ2VzLnJlZHVjZSggKCBhY2MsIHZhbCApID0+IGFjYyArIHZhbC5jb3VudCwgMCApO1xuXHRjb25zdCBieXRlQ291bnQgPSB1c2VVaW50MzIgPyA0IDogMjtcblx0Y29uc3QgYnVmZmVyID0gdXNlU2hhcmVkQXJyYXlCdWZmZXIgPyBuZXcgU2hhcmVkQXJyYXlCdWZmZXIoIGxlbmd0aCAqIGJ5dGVDb3VudCApIDogbmV3IEFycmF5QnVmZmVyKCBsZW5ndGggKiBieXRlQ291bnQgKTtcblx0Y29uc3QgaW5kaXJlY3RCdWZmZXIgPSB1c2VVaW50MzIgPyBuZXcgVWludDMyQXJyYXkoIGJ1ZmZlciApIDogbmV3IFVpbnQxNkFycmF5KCBidWZmZXIgKTtcblxuXHQvLyBjb25zdHJ1Y3QgYSBjb21wYWN0IGZvcm0gb2YgdGhlIHRyaWFuZ2xlcyBpbiB0aGVzZSByYW5nZXNcblx0bGV0IGluZGV4ID0gMDtcblx0Zm9yICggbGV0IHIgPSAwOyByIDwgcmFuZ2VzLmxlbmd0aDsgciArKyApIHtcblxuXHRcdGNvbnN0IHsgb2Zmc2V0LCBjb3VudCB9ID0gcmFuZ2VzWyByIF07XG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgY291bnQ7IGkgKysgKSB7XG5cblx0XHRcdGluZGlyZWN0QnVmZmVyWyBpbmRleCArIGkgXSA9IG9mZnNldCArIGk7XG5cblx0XHR9XG5cblx0XHRpbmRleCArPSBjb3VudDtcblxuXHR9XG5cblx0cmV0dXJuIGluZGlyZWN0QnVmZmVyO1xuXG59XG5cbi8qKlxuICogQWJzdHJhY3QgYmFzZSBjbGFzcyBmb3IgZ2VvbWV0cnktYmFja2VkIEJWSCBpbXBsZW1lbnRhdGlvbnMuIEhhbmRsZXMgZ2VvbWV0cnlcbiAqIGluZGV4aW5nLCBpbmRpcmVjdCBtb2RlLCBhbmQgYm91bmRpbmcgYm94IGluaXRpYWxpemF0aW9uLiBTdWJjbGFzc2VzIGltcGxlbWVudFxuICogcHJpbWl0aXZlLXNwZWNpZmljIGJvdW5kcyBjb21wdXRhdGlvbiBhbmQgcmF5Y2FzdGluZyB2aWEgYHdyaXRlUHJpbWl0aXZlQm91bmRzYFxuICogYW5kIGByYXljYXN0T2JqZWN0M0RgLlxuICpcbiAqIEBwYXJhbSB7QnVmZmVyR2VvbWV0cnl9IGdlb21ldHJ5XG4gKiBAcGFyYW0ge09iamVjdH0gW29wdGlvbnNdXG4gKiBAcGFyYW0ge251bWJlcn0gW29wdGlvbnMuc3RyYXRlZ3k9Q0VOVEVSXSAtIFNwbGl0IHN0cmF0ZWd5OiBgQ0VOVEVSYCwgYEFWRVJBR0VgLCBvciBgU0FIYC5cbiAqIEBwYXJhbSB7bnVtYmVyfSBbb3B0aW9ucy5tYXhEZXB0aD00MF0gLSBNYXhpbXVtIHRyZWUgZGVwdGguIE5vdGUgdGhhdCB0aGlzIGNhbiBjYXVzZSB0aGUgdGFyZ2V0IGxlYWYgc2l6ZSB0byBub3RcbiAqIGJlIG1ldCBpZiB0aGUgdHJlZSBpcyB0cnVuY2F0ZWQuXG4gKiBAcGFyYW0ge251bWJlcn0gW29wdGlvbnMudGFyZ2V0TGVhZlNpemU9MTBdIC0gVGhlIHRhcmdldCBudW1iZXIgb2YgcHJpbWl0aXZlcyBwZXIgbGVhZiBub2RlLiBOb3RlIHRoYXQgdGhpcyBpc1xuICogYSBzb2Z0IGxpbWl0IGFuZCBnZW5lcmF0aW9uIHN0cmF0ZWdpZXMgbGlrZSBTQUggd2lsbCB0ZXJtaW5hdGUgZWFybHkgaWYgdGhlIGhldXJpc3RpYyBkZXRlcm1pbmVzLlxuICogQHBhcmFtIHtib29sZWFufSBbb3B0aW9ucy5zZXRCb3VuZGluZ0JveD10cnVlXSAtIFNldCBgZ2VvbWV0cnkuYm91bmRpbmdCb3hgIGlmIG5vdCBhbHJlYWR5IHByZXNlbnQuXG4gKiBAcGFyYW0ge2Jvb2xlYW59IFtvcHRpb25zLnVzZVNoYXJlZEFycmF5QnVmZmVyPWZhbHNlXSAtIFVzZSBgU2hhcmVkQXJyYXlCdWZmZXJgIGZvciBCVkggcm9vdCBidWZmZXJzLlxuICogQHBhcmFtIHtib29sZWFufSBbb3B0aW9ucy5pbmRpcmVjdD1mYWxzZV0gLSBCdWlsZCB1c2luZyBhbiBpbmRpcmVjdCBidWZmZXIsIGxlYXZpbmcgdGhlIG9yaWdpbmFsIGluZGV4IHVubW9kaWZpZWQuXG4gKiBAcGFyYW0ge2Jvb2xlYW59IFtvcHRpb25zLnZlcmJvc2U9dHJ1ZV0gLSBMb2cgYnVpbGQgcHJvZ3Jlc3MgdG8gdGhlIGNvbnNvbGUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufG51bGx9IFtvcHRpb25zLm9uUHJvZ3Jlc3M9bnVsbF0gLSBDYWxsZWQgd2l0aCBhIHByb2dyZXNzIHZhbHVlIGluIFswLCAxXSBkdXJpbmcgYnVpbGQuXG4gKiBAcGFyYW0ge09iamVjdHxudWxsfSBbb3B0aW9ucy5yYW5nZT1udWxsXSAtIFJlc3RyaWN0IHRoZSBCVkggdG8gYSBzcGVjaWZpYyBnZW9tZXRyeSBncm91cCByYW5nZS5cbiAqIEBleHRlbmRzIEJWSFxuICovXG5leHBvcnQgY2xhc3MgR2VvbWV0cnlCVkggZXh0ZW5kcyBCVkgge1xuXG5cdC8qKlxuXHQgKiBXaGV0aGVyIHRoZSBCVkggd2FzIGJ1aWx0IGluIGluZGlyZWN0IG1vZGUuXG5cdCAqIEB0eXBlIHtib29sZWFufVxuXHQgKiBAcmVhZG9ubHlcblx0ICovXG5cdGdldCBpbmRpcmVjdCgpIHtcblxuXHRcdHJldHVybiAhICEgdGhpcy5faW5kaXJlY3RCdWZmZXI7XG5cblx0fVxuXG5cdGdldCBwcmltaXRpdmVTdHJpZGUoKSB7XG5cblx0XHRyZXR1cm4gbnVsbDtcblxuXHR9XG5cblx0Z2V0IHByaW1pdGl2ZUJ1ZmZlclN0cmlkZSgpIHtcblxuXHRcdHJldHVybiB0aGlzLmluZGlyZWN0ID8gMSA6IHRoaXMucHJpbWl0aXZlU3RyaWRlO1xuXG5cdH1cblx0c2V0IHByaW1pdGl2ZUJ1ZmZlclN0cmlkZSggdiApIHt9XG5cblx0Z2V0IHByaW1pdGl2ZUJ1ZmZlcigpIHtcblxuXHRcdHJldHVybiB0aGlzLmluZGlyZWN0ID8gdGhpcy5faW5kaXJlY3RCdWZmZXIgOiB0aGlzLmdlb21ldHJ5LmluZGV4LmFycmF5O1xuXG5cdH1cblx0c2V0IHByaW1pdGl2ZUJ1ZmZlciggdiApIHt9XG5cblx0Y29uc3RydWN0b3IoIGdlb21ldHJ5LCBvcHRpb25zID0ge30gKSB7XG5cblx0XHRpZiAoICEgZ2VvbWV0cnkuaXNCdWZmZXJHZW9tZXRyeSApIHtcblxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCAnQlZIOiBPbmx5IEJ1ZmZlckdlb21ldHJpZXMgYXJlIHN1cHBvcnRlZC4nICk7XG5cblx0XHR9IGVsc2UgaWYgKCBnZW9tZXRyeS5pbmRleCAmJiBnZW9tZXRyeS5pbmRleC5pc0ludGVybGVhdmVkQnVmZmVyQXR0cmlidXRlICkge1xuXG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoICdCVkg6IEludGVybGVhdmVkQnVmZmVyQXR0cmlidXRlIGlzIG5vdCBzdXBwb3J0ZWQgZm9yIHRoZSBpbmRleCBhdHRyaWJ1dGUuJyApO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCBvcHRpb25zLnVzZVNoYXJlZEFycmF5QnVmZmVyICYmICEgaXNTaGFyZWRBcnJheUJ1ZmZlclN1cHBvcnRlZCgpICkge1xuXG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoICdCVkg6IFNoYXJlZEFycmF5QnVmZmVyIGlzIG5vdCBhdmFpbGFibGUuJyApO1xuXG5cdFx0fVxuXG5cdFx0c3VwZXIoKTtcblxuXHRcdC8vIHJldGFpbiByZWZlcmVuY2VzIHRvIHRoZSBnZW9tZXRyeSBzbyB3ZSBjYW4gdXNlIHRoZW0gaXQgd2l0aG91dCBoYXZpbmcgdG9cblx0XHQvLyB0YWtlIGEgZ2VvbWV0cnkgcmVmZXJlbmNlIGluIGV2ZXJ5IGZ1bmN0aW9uLlxuXG5cdFx0LyoqXG5cdFx0ICogVGhlIGdlb21ldHJ5IHRoaXMgQlZIIHdhcyBidWlsdCBmcm9tLlxuXHRcdCAqIEB0eXBlIHtCdWZmZXJHZW9tZXRyeX1cblx0XHQgKiBAcmVhZG9ubHlcblx0XHQgKi9cblx0XHR0aGlzLmdlb21ldHJ5ID0gZ2VvbWV0cnk7XG5cdFx0dGhpcy5yZXNvbHZlUHJpbWl0aXZlSW5kZXggPSBvcHRpb25zLmluZGlyZWN0ID8gaSA9PiB0aGlzLl9pbmRpcmVjdEJ1ZmZlclsgaSBdIDogaSA9PiBpO1xuXHRcdHRoaXMucHJpbWl0aXZlQnVmZmVyID0gbnVsbDtcblx0XHR0aGlzLnByaW1pdGl2ZUJ1ZmZlclN0cmlkZSA9IG51bGw7XG5cdFx0dGhpcy5faW5kaXJlY3RCdWZmZXIgPSBudWxsO1xuXG5cdFx0b3B0aW9ucyA9IHtcblx0XHRcdC4uLkRFRkFVTFRfT1BUSU9OUyxcblx0XHRcdC4uLm9wdGlvbnMsXG5cdFx0fTtcblxuXHRcdC8vIGJ1aWxkIHRoZSBCVkggdW5sZXNzIHdlJ3JlIGRlc2VyaWFsaXppbmdcblx0XHRpZiAoICEgb3B0aW9uc1sgU0tJUF9HRU5FUkFUSU9OIF0gKSB7XG5cblx0XHRcdHRoaXMuaW5pdCggb3B0aW9ucyApO1xuXG5cdFx0fVxuXG5cdH1cblxuXHRpbml0KCBvcHRpb25zICkge1xuXG5cdFx0Y29uc3QgeyBnZW9tZXRyeSwgcHJpbWl0aXZlU3RyaWRlIH0gPSB0aGlzO1xuXG5cdFx0aWYgKCBvcHRpb25zLmluZGlyZWN0ICkge1xuXG5cdFx0XHQvLyBjb25zdHJ1Y3QgYW4gYnVmZmVyIHRoYXQgaXMgaW5kaXJlY3RseSBzb3J0cyB0aGUgdHJpYW5nbGVzIHVzZWQgZm9yIHRoZSBCVkhcblx0XHRcdGNvbnN0IHJhbmdlcyA9IGdldFJvb3RQcmltaXRpdmVSYW5nZXMoIGdlb21ldHJ5LCBvcHRpb25zLnJhbmdlLCBwcmltaXRpdmVTdHJpZGUgKTtcblx0XHRcdGNvbnN0IGluZGlyZWN0QnVmZmVyID0gZ2VuZXJhdGVJbmRpcmVjdEJ1ZmZlciggcmFuZ2VzLCBvcHRpb25zLnVzZVNoYXJlZEFycmF5QnVmZmVyICk7XG5cdFx0XHR0aGlzLl9pbmRpcmVjdEJ1ZmZlciA9IGluZGlyZWN0QnVmZmVyO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0ZW5zdXJlSW5kZXgoIGdlb21ldHJ5LCBvcHRpb25zICk7XG5cblx0XHR9XG5cblx0XHRzdXBlci5pbml0KCBvcHRpb25zICk7XG5cblx0XHRpZiAoICEgZ2VvbWV0cnkuYm91bmRpbmdCb3ggJiYgb3B0aW9ucy5zZXRCb3VuZGluZ0JveCApIHtcblxuXHRcdFx0Z2VvbWV0cnkuYm91bmRpbmdCb3ggPSB0aGlzLmdldEJvdW5kaW5nQm94KCBuZXcgQm94MygpICk7XG5cblx0XHR9XG5cblx0fVxuXG5cdC8vIEFic3RyYWN0IG1ldGhvZHMgdG8gYmUgaW1wbGVtZW50ZWQgYnkgc3ViY2xhc3Nlc1xuXHRnZXRSb290UmFuZ2VzKCByYW5nZSApIHtcblxuXHRcdC8vIFRPRE86IGNhbiB3ZSBhdm9pZCBwYXNzaW5nIG9wdGlvbnMgaW4gaGVyZVxuXHRcdGlmICggdGhpcy5pbmRpcmVjdCApIHtcblxuXHRcdFx0cmV0dXJuIFsgeyBvZmZzZXQ6IDAsIGNvdW50OiB0aGlzLl9pbmRpcmVjdEJ1ZmZlci5sZW5ndGggfSBdO1xuXG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRyZXR1cm4gZ2V0Um9vdFByaW1pdGl2ZVJhbmdlcyggdGhpcy5nZW9tZXRyeSwgcmFuZ2UsIHRoaXMucHJpbWl0aXZlU3RyaWRlICk7XG5cblx0XHR9XG5cblx0fVxuXG5cdHJheWNhc3RPYmplY3QzRCggLyogb2JqZWN0LCByYXljYXN0ZXIsIGludGVyc2VjdHMgPSBbXSAqLyApIHtcblxuXHRcdHRocm93IG5ldyBFcnJvciggJ0JWSDogcmF5Y2FzdE9iamVjdDNEKCkgbm90IGltcGxlbWVudGVkJyApO1xuXG5cdH1cblxufVxuIiwgImV4cG9ydCBmdW5jdGlvbiBpc1NoYXJlZEFycmF5QnVmZmVyU3VwcG9ydGVkKCkge1xuXG5cdHJldHVybiB0eXBlb2YgU2hhcmVkQXJyYXlCdWZmZXIgIT09ICd1bmRlZmluZWQnO1xuXG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb252ZXJ0VG9CdWZmZXJUeXBlKCBhcnJheSwgQnVmZmVyQ29uc3RydWN0b3IgKSB7XG5cblx0aWYgKCBhcnJheSA9PT0gbnVsbCApIHtcblxuXHRcdHJldHVybiBhcnJheTtcblxuXHR9IGVsc2UgaWYgKCBhcnJheS5idWZmZXIgKSB7XG5cblx0XHRjb25zdCBidWZmZXIgPSBhcnJheS5idWZmZXI7XG5cdFx0aWYgKCBidWZmZXIuY29uc3RydWN0b3IgPT09IEJ1ZmZlckNvbnN0cnVjdG9yICkge1xuXG5cdFx0XHRyZXR1cm4gYXJyYXk7XG5cblx0XHR9XG5cblx0XHRjb25zdCBBcnJheUNvbnN0cnVjdG9yID0gYXJyYXkuY29uc3RydWN0b3I7XG5cdFx0Y29uc3QgcmVzdWx0ID0gbmV3IEFycmF5Q29uc3RydWN0b3IoIG5ldyBCdWZmZXJDb25zdHJ1Y3RvciggYnVmZmVyLmJ5dGVMZW5ndGggKSApO1xuXHRcdHJlc3VsdC5zZXQoIGFycmF5ICk7XG5cdFx0cmV0dXJuIHJlc3VsdDtcblxuXHR9IGVsc2Uge1xuXG5cdFx0aWYgKCBhcnJheS5jb25zdHJ1Y3RvciA9PT0gQnVmZmVyQ29uc3RydWN0b3IgKSB7XG5cblx0XHRcdHJldHVybiBhcnJheTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IHJlc3VsdCA9IG5ldyBCdWZmZXJDb25zdHJ1Y3RvciggYXJyYXkuYnl0ZUxlbmd0aCApO1xuXHRcdG5ldyBVaW50OEFycmF5KCByZXN1bHQgKS5zZXQoIG5ldyBVaW50OEFycmF5KCBhcnJheSApICk7XG5cdFx0cmV0dXJuIHJlc3VsdDtcblxuXHR9XG5cbn1cbiIsICJpbXBvcnQgeyBCdWZmZXJBdHRyaWJ1dGUgfSBmcm9tICd0aHJlZSc7XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRWZXJ0ZXhDb3VudCggZ2VvICkge1xuXG5cdHJldHVybiBnZW8uaW5kZXggPyBnZW8uaW5kZXguY291bnQgOiBnZW8uYXR0cmlidXRlcy5wb3NpdGlvbi5jb3VudDtcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VHJpQ291bnQoIGdlbyApIHtcblxuXHRyZXR1cm4gZ2V0VmVydGV4Q291bnQoIGdlbyApIC8gMztcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0SW5kZXhBcnJheSggdmVydGV4Q291bnQsIEJ1ZmZlckNvbnN0cnVjdG9yID0gQXJyYXlCdWZmZXIgKSB7XG5cblx0aWYgKCB2ZXJ0ZXhDb3VudCA+IDY1NTM1ICkge1xuXG5cdFx0cmV0dXJuIG5ldyBVaW50MzJBcnJheSggbmV3IEJ1ZmZlckNvbnN0cnVjdG9yKCA0ICogdmVydGV4Q291bnQgKSApO1xuXG5cdH0gZWxzZSB7XG5cblx0XHRyZXR1cm4gbmV3IFVpbnQxNkFycmF5KCBuZXcgQnVmZmVyQ29uc3RydWN0b3IoIDIgKiB2ZXJ0ZXhDb3VudCApICk7XG5cblx0fVxuXG59XG5cbi8vIGVuc3VyZXMgdGhhdCBhbiBpbmRleCBpcyBwcmVzZW50IG9uIHRoZSBnZW9tZXRyeVxuZXhwb3J0IGZ1bmN0aW9uIGVuc3VyZUluZGV4KCBnZW8sIG9wdGlvbnMgKSB7XG5cblx0aWYgKCAhIGdlby5pbmRleCApIHtcblxuXHRcdGNvbnN0IHZlcnRleENvdW50ID0gZ2VvLmF0dHJpYnV0ZXMucG9zaXRpb24uY291bnQ7XG5cdFx0Y29uc3QgQnVmZmVyQ29uc3RydWN0b3IgPSBvcHRpb25zLnVzZVNoYXJlZEFycmF5QnVmZmVyID8gU2hhcmVkQXJyYXlCdWZmZXIgOiBBcnJheUJ1ZmZlcjtcblx0XHRjb25zdCBpbmRleCA9IGdldEluZGV4QXJyYXkoIHZlcnRleENvdW50LCBCdWZmZXJDb25zdHJ1Y3RvciApO1xuXHRcdGdlby5zZXRJbmRleCggbmV3IEJ1ZmZlckF0dHJpYnV0ZSggaW5kZXgsIDEgKSApO1xuXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgdmVydGV4Q291bnQ7IGkgKysgKSB7XG5cblx0XHRcdGluZGV4WyBpIF0gPSBpO1xuXG5cdFx0fVxuXG5cdH1cblxufVxuXG4vLyBDb21wdXRlcyB0aGUgc2V0IG9mIHsgb2Zmc2V0LCBjb3VudCB9IHJhbmdlcyB3aGljaCBuZWVkIGluZGVwZW5kZW50IEJWSCByb290cy4gRWFjaFxuLy8gcmVnaW9uIGluIHRoZSBnZW9tZXRyeSBpbmRleCB0aGF0IGJlbG9uZ3MgdG8gYSBkaWZmZXJlbnQgc2V0IG9mIG1hdGVyaWFsIGdyb3VwcyByZXF1aXJlc1xuLy8gYSBzZXBhcmF0ZSBCVkggcm9vdCwgc28gdGhhdCB0cmlhbmdsZXMgaW5kaWNlcyBiZWxvbmdpbmcgdG8gb25lIGdyb3VwIG5ldmVyIGdldCBzd2FwcGVkXG4vLyB3aXRoIHRyaWFuZ2xlIGluZGljZXMgYmVsb25ncyB0byBhbm90aGVyIGdyb3VwLiBGb3IgZXhhbXBsZSwgaWYgdGhlIGdyb3VwcyB3ZXJlIGxpa2UgdGhpczpcbi8vXG4vLyBbLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLV1cbi8vIHxfX19fX19fX19fX19fX19fX198XG4vLyAgIGcwID0gWzAsIDIwXSAgfF9fX19fX19fX19fX19fX19fX19fX198fF9fX19fX19fX19fX19fX19fX19fX3xcbi8vICAgICAgICAgICAgICAgICAgICAgIGcxID0gWzE2LCA0MF0gICAgICAgICAgIGcyID0gWzQxLCA2MF1cbi8vXG4vLyB3ZSB3b3VsZCBuZWVkIGZvdXIgQlZIIHJvb3RzOiBbMCwgMTVdLCBbMTYsIDIwXSwgWzIxLCA0MF0sIFs0MSwgNjBdLlxuZnVuY3Rpb24gZ2V0RnVsbFByaW1pdGl2ZVJhbmdlKCBnZW8sIHJhbmdlLCBzdHJpZGUgKSB7XG5cblx0Y29uc3QgcHJpbWl0aXZlQ291bnQgPSBnZXRWZXJ0ZXhDb3VudCggZ2VvICkgLyBzdHJpZGU7XG5cdGNvbnN0IGRyYXdSYW5nZSA9IHJhbmdlID8gcmFuZ2UgOiBnZW8uZHJhd1JhbmdlO1xuXHRjb25zdCBzdGFydCA9IGRyYXdSYW5nZS5zdGFydCAvIHN0cmlkZTtcblx0Y29uc3QgZW5kID0gKCBkcmF3UmFuZ2Uuc3RhcnQgKyBkcmF3UmFuZ2UuY291bnQgKSAvIHN0cmlkZTtcblxuXHRjb25zdCBvZmZzZXQgPSBNYXRoLm1heCggMCwgc3RhcnQgKTtcblx0Y29uc3QgY291bnQgPSBNYXRoLm1pbiggcHJpbWl0aXZlQ291bnQsIGVuZCApIC0gb2Zmc2V0O1xuXHRyZXR1cm4ge1xuXHRcdG9mZnNldDogTWF0aC5mbG9vciggb2Zmc2V0ICksXG5cdFx0Y291bnQ6IE1hdGguZmxvb3IoIGNvdW50ICksXG5cdH07XG5cbn1cblxuZnVuY3Rpb24gZ2V0UHJpbWl0aXZlR3JvdXBSYW5nZXMoIGdlbywgc3RyaWRlICkge1xuXG5cdHJldHVybiBnZW8uZ3JvdXBzLm1hcCggZ3JvdXAgPT4gKCB7XG5cdFx0b2Zmc2V0OiBncm91cC5zdGFydCAvIHN0cmlkZSxcblx0XHRjb3VudDogZ3JvdXAuY291bnQgLyBzdHJpZGUsXG5cdH0gKSk7XG5cbn1cblxuLy8gRnVuY3Rpb24gdGhhdCBleHRyYWN0cyBhIHNldCBvZiBtdXR1YWxseSBleGNsdXNpdmUgcmFuZ2VzIHJlcHJlc2VudGluZyB0aGUgcHJpbWl0aXZlcyBiZWluZ1xuLy8gZHJhd24gYXMgZGV0ZXJtaW5lZCBieSB0aGUgZ2VvbWV0cnkgZ3JvdXBzLCBkcmF3IHJhbmdlLCBhbmQgdXNlciBzcGVjaWZpZWQgcmFuZ2VcbmV4cG9ydCBmdW5jdGlvbiBnZXRSb290UHJpbWl0aXZlUmFuZ2VzKCBnZW8sIHJhbmdlLCBzdHJpZGUgKSB7XG5cblx0Y29uc3QgZHJhd1JhbmdlID0gZ2V0RnVsbFByaW1pdGl2ZVJhbmdlKCBnZW8sIHJhbmdlLCBzdHJpZGUgKTtcblx0Y29uc3QgcHJpbWl0aXZlUmFuZ2VzID0gZ2V0UHJpbWl0aXZlR3JvdXBSYW5nZXMoIGdlbywgc3RyaWRlICk7XG5cdGlmICggISBwcmltaXRpdmVSYW5nZXMubGVuZ3RoICkge1xuXG5cdFx0cmV0dXJuIFsgZHJhd1JhbmdlIF07XG5cblx0fVxuXG5cdGNvbnN0IHJhbmdlcyA9IFtdO1xuXHRjb25zdCBkcmF3UmFuZ2VTdGFydCA9IGRyYXdSYW5nZS5vZmZzZXQ7XG5cdGNvbnN0IGRyYXdSYW5nZUVuZCA9IGRyYXdSYW5nZS5vZmZzZXQgKyBkcmF3UmFuZ2UuY291bnQ7XG5cblx0Ly8gQ3JlYXRlIGV2ZW50cyBmb3IgZ3JvdXAgYm91bmRhcmllc1xuXHRjb25zdCBwcmltaXRpdmVDb3VudCA9IGdldFZlcnRleENvdW50KCBnZW8gKSAvIHN0cmlkZTtcblx0Y29uc3QgZXZlbnRzID0gW107XG5cdGZvciAoIGNvbnN0IGdyb3VwIG9mIHByaW1pdGl2ZVJhbmdlcyApIHtcblxuXHRcdC8vIEFjY291bnQgZm9yIGNhc2VzIHdoZXJlIGdyb3VwIHNpemUgaXMgc2V0IHRvIEluZmluaXR5XG5cdFx0Y29uc3QgeyBvZmZzZXQsIGNvdW50IH0gPSBncm91cDtcblx0XHRjb25zdCBncm91cFN0YXJ0ID0gb2Zmc2V0O1xuXHRcdGNvbnN0IGdyb3VwQ291bnQgPSBpc0Zpbml0ZSggY291bnQgKSA/IGNvdW50IDogKCBwcmltaXRpdmVDb3VudCAtIG9mZnNldCApO1xuXHRcdGNvbnN0IGdyb3VwRW5kID0gKCBvZmZzZXQgKyBncm91cENvdW50ICk7XG5cblx0XHQvLyBPbmx5IGFkZCBldmVudHMgaWYgdGhlIGdyb3VwIGludGVyc2VjdHMgd2l0aCB0aGUgZHJhdyByYW5nZVxuXHRcdGlmICggZ3JvdXBTdGFydCA8IGRyYXdSYW5nZUVuZCAmJiBncm91cEVuZCA+IGRyYXdSYW5nZVN0YXJ0ICkge1xuXG5cdFx0XHRldmVudHMucHVzaCggeyBwb3M6IE1hdGgubWF4KCBkcmF3UmFuZ2VTdGFydCwgZ3JvdXBTdGFydCApLCBpc1N0YXJ0OiB0cnVlIH0gKTtcblx0XHRcdGV2ZW50cy5wdXNoKCB7IHBvczogTWF0aC5taW4oIGRyYXdSYW5nZUVuZCwgZ3JvdXBFbmQgKSwgaXNTdGFydDogZmFsc2UgfSApO1xuXG5cdFx0fVxuXG5cdH1cblxuXHQvLyBTb3J0IGV2ZW50cyBieSBwb3NpdGlvbiwgd2l0aCAnZW5kJyBldmVudHMgYmVmb3JlICdzdGFydCcgZXZlbnRzIGF0IHRoZSBzYW1lIHBvc2l0aW9uXG5cdGV2ZW50cy5zb3J0KCAoIGEsIGIgKSA9PiB7XG5cblx0XHRpZiAoIGEucG9zICE9PSBiLnBvcyApIHtcblxuXHRcdFx0cmV0dXJuIGEucG9zIC0gYi5wb3M7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRyZXR1cm4gYS50eXBlID09PSAnZW5kJyA/IC0gMSA6IDE7XG5cblx0XHR9XG5cblx0fSApO1xuXG5cdC8vIHN3ZWVwIHRocm91Z2ggZXZlbnRzIGFuZCBjcmVhdGUgcmFuZ2VzIHdoZXJlIGFjdGl2ZUdyb3VwcyA+IDBcblx0bGV0IGFjdGl2ZUdyb3VwcyA9IDA7XG5cdGxldCBsYXN0UG9zID0gbnVsbDtcblx0Zm9yICggY29uc3QgZXZlbnQgb2YgZXZlbnRzICkge1xuXG5cdFx0Y29uc3QgbmV3UG9zID0gZXZlbnQucG9zO1xuXHRcdGlmICggYWN0aXZlR3JvdXBzICE9PSAwICYmIG5ld1BvcyAhPT0gbGFzdFBvcyApIHtcblxuXHRcdFx0cmFuZ2VzLnB1c2goIHtcblx0XHRcdFx0b2Zmc2V0OiBsYXN0UG9zLFxuXHRcdFx0XHRjb3VudDogbmV3UG9zIC0gbGFzdFBvcyxcblx0XHRcdH0gKTtcblxuXHRcdH1cblxuXHRcdGFjdGl2ZUdyb3VwcyArPSBldmVudC5pc1N0YXJ0ID8gMSA6IC0gMTtcblx0XHRsYXN0UG9zID0gbmV3UG9zO1xuXG5cdH1cblxuXHRyZXR1cm4gcmFuZ2VzO1xuXG59XG4iLCAiLyoqIEBpbXBvcnQgeyBCdWZmZXJHZW9tZXRyeSwgU3BoZXJlLCBCb3gzLCBJbnRlcnNlY3Rpb24sIE1hdGVyaWFsLCBPYmplY3QzRCwgUmF5Y2FzdGVyIH0gZnJvbSAndGhyZWUnICovXG4vKiogQGltcG9ydCB7IEV4dGVuZGVkVHJpYW5nbGUgfSBmcm9tICcuLi9tYXRoL0V4dGVuZGVkVHJpYW5nbGUuanMnICovXG4vKiogQGltcG9ydCB7IEludGVyc2VjdHNCb3VuZHNDYWxsYmFjaywgSW50ZXJzZWN0c1JhbmdlQ2FsbGJhY2ssIEJvdW5kc1RyYXZlcnNlT3JkZXJDYWxsYmFjaywgSW50ZXJzZWN0c1Jhbmdlc0NhbGxiYWNrIH0gZnJvbSAnLi9CVkguanMnICovXG5pbXBvcnQgeyBCdWZmZXJBdHRyaWJ1dGUsIEZyb250U2lkZSwgUmF5LCBWZWN0b3IzLCBNYXRyaXg0IH0gZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgU0tJUF9HRU5FUkFUSU9OLCBCWVRFU19QRVJfTk9ERSwgVUlOVDMyX1BFUl9OT0RFLCBGTE9BVDMyX0VQU0lMT04gfSBmcm9tICcuL0NvbnN0YW50cy5qcyc7XG5pbXBvcnQgeyBPcmllbnRlZEJveCB9IGZyb20gJy4uL21hdGgvT3JpZW50ZWRCb3guanMnO1xuaW1wb3J0IHsgRXh0ZW5kZWRUcmlhbmdsZVBvb2wgfSBmcm9tICcuLi91dGlscy9FeHRlbmRlZFRyaWFuZ2xlUG9vbC5qcyc7XG5pbXBvcnQgeyBjbG9zZXN0UG9pbnRUb1BvaW50IH0gZnJvbSAnLi9jYXN0L2Nsb3Nlc3RQb2ludFRvUG9pbnQuanMnO1xuaW1wb3J0IHsgSVNfTEVBRiB9IGZyb20gJy4vdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzJztcblxuaW1wb3J0IHsgaXRlcmF0ZU92ZXJUcmlhbmdsZXMgfSBmcm9tICcuL3V0aWxzL2l0ZXJhdGlvblV0aWxzLmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyByZWZpdCB9IGZyb20gJy4vY2FzdC9yZWZpdC5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgcmF5Y2FzdCB9IGZyb20gJy4vY2FzdC9yYXljYXN0LmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyByYXljYXN0Rmlyc3QgfSBmcm9tICcuL2Nhc3QvcmF5Y2FzdEZpcnN0LmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyBpbnRlcnNlY3RzR2VvbWV0cnkgfSBmcm9tICcuL2Nhc3QvaW50ZXJzZWN0c0dlb21ldHJ5LmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyBjbG9zZXN0UG9pbnRUb0dlb21ldHJ5IH0gZnJvbSAnLi9jYXN0L2Nsb3Nlc3RQb2ludFRvR2VvbWV0cnkuZ2VuZXJhdGVkLmpzJztcblxuaW1wb3J0IHsgaXRlcmF0ZU92ZXJUcmlhbmdsZXNfaW5kaXJlY3QgfSBmcm9tICcuL3V0aWxzL2l0ZXJhdGlvblV0aWxzX2luZGlyZWN0LmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyByZWZpdF9pbmRpcmVjdCB9IGZyb20gJy4vY2FzdC9yZWZpdF9pbmRpcmVjdC5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgcmF5Y2FzdF9pbmRpcmVjdCB9IGZyb20gJy4vY2FzdC9yYXljYXN0X2luZGlyZWN0LmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyByYXljYXN0Rmlyc3RfaW5kaXJlY3QgfSBmcm9tICcuL2Nhc3QvcmF5Y2FzdEZpcnN0X2luZGlyZWN0LmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyBpbnRlcnNlY3RzR2VvbWV0cnlfaW5kaXJlY3QgfSBmcm9tICcuL2Nhc3QvaW50ZXJzZWN0c0dlb21ldHJ5X2luZGlyZWN0LmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyBjbG9zZXN0UG9pbnRUb0dlb21ldHJ5X2luZGlyZWN0IH0gZnJvbSAnLi9jYXN0L2Nsb3Nlc3RQb2ludFRvR2VvbWV0cnlfaW5kaXJlY3QuZ2VuZXJhdGVkLmpzJztcbmltcG9ydCB7IHNldFRyaWFuZ2xlIH0gZnJvbSAnLi4vdXRpbHMvVHJpYW5nbGVVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgY29udmVydFJheWNhc3RJbnRlcnNlY3QgfSBmcm9tICcuLi91dGlscy9HZW9tZXRyeVJheUludGVyc2VjdFV0aWxpdGllcy5qcyc7XG5pbXBvcnQgeyBHZW9tZXRyeUJWSCB9IGZyb20gJy4vR2VvbWV0cnlCVkguanMnO1xuXG5jb25zdCBfb2JiID0gLyogQF9fUFVSRV9fICovIG5ldyBPcmllbnRlZEJveCgpO1xuY29uc3QgX3JheSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgUmF5KCk7XG5jb25zdCBfZGlyZWN0aW9uID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCBfaW52ZXJzZU1hdHJpeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWF0cml4NCgpO1xuY29uc3QgX3dvcmxkU2NhbGUgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcbmNvbnN0IF9nZXR0ZXJzID0gWyAnZ2V0WCcsICdnZXRZJywgJ2dldFonIF07XG5cbi8qKlxuICogQGNhbGxiYWNrIEludGVyc2VjdHNUcmlhbmdsZUNhbGxiYWNrXG4gKiBAcGFyYW0ge0V4dGVuZGVkVHJpYW5nbGV9IHRyaWFuZ2xlIC0gVGhlIHRyaWFuZ2xlIHByaW1pdGl2ZSBpbiBsb2NhbCBzcGFjZS5cbiAqIEBwYXJhbSB7bnVtYmVyfSB0cmlhbmdsZUluZGV4IC0gVGhlIGluZGV4IG9mIHRoZSB0cmlhbmdsZSBpbiB0aGUgZ2VvbWV0cnkuXG4gKiBAcGFyYW0ge2Jvb2xlYW59IGNvbnRhaW5lZCAtIFdoZXRoZXIgdGhlIG5vZGUgYm91bmRzIGFyZSBmdWxseSBjb250YWluZWQgYnkgdGhlIHF1ZXJ5IHNoYXBlLlxuICogQHBhcmFtIHtudW1iZXJ9IGRlcHRoIC0gVGhlIGRlcHRoIG9mIHRoZSBub2RlIGluIHRoZSB0cmVlLlxuICogQHJldHVybnMge2Jvb2xlYW59IFJldHVybiBgdHJ1ZWAgdG8gc3RvcCB0cmF2ZXJzYWwuXG4gKi9cblxuLyoqXG4gKiBAY2FsbGJhY2sgSW50ZXJzZWN0c1RyaWFuZ2xlc0NhbGxiYWNrXG4gKiBAcGFyYW0ge0V4dGVuZGVkVHJpYW5nbGV9IHRyaWFuZ2xlMSAtIFRyaWFuZ2xlIGZyb20gdGhpcyBCVkggaW4gbG9jYWwgc3BhY2UuXG4gKiBAcGFyYW0ge0V4dGVuZGVkVHJpYW5nbGV9IHRyaWFuZ2xlMiAtIFRyaWFuZ2xlIGZyb20gYG90aGVyQnZoYCwgdHJhbnNmb3JtZWQgaW50byBsb2NhbCBzcGFjZS5cbiAqIEBwYXJhbSB7bnVtYmVyfSB0cmlhbmdsZUluZGV4MSAtIFRyaWFuZ2xlIGluZGV4IGluIHRoZSBmaXJzdCBnZW9tZXRyeS5cbiAqIEBwYXJhbSB7bnVtYmVyfSB0cmlhbmdsZUluZGV4MiAtIFRyaWFuZ2xlIGluZGV4IGluIHRoZSBzZWNvbmQgZ2VvbWV0cnkuXG4gKiBAcGFyYW0ge251bWJlcn0gZGVwdGgxIC0gRGVwdGggb2YgdGhlIG5vZGUgaW4gdGhlIGZpcnN0IEJWSC5cbiAqIEBwYXJhbSB7bnVtYmVyfSBub2RlSW5kZXgxIC0gTm9kZSBpbmRleCBpbiB0aGUgZmlyc3QgQlZILlxuICogQHBhcmFtIHtudW1iZXJ9IGRlcHRoMiAtIERlcHRoIG9mIHRoZSBub2RlIGluIHRoZSBzZWNvbmQgQlZILlxuICogQHBhcmFtIHtudW1iZXJ9IG5vZGVJbmRleDIgLSBOb2RlIGluZGV4IGluIHRoZSBzZWNvbmQgQlZILlxuICogQHJldHVybnMge2Jvb2xlYW59IFJldHVybiBgdHJ1ZWAgdG8gc3RvcCB0cmF2ZXJzYWwuXG4gKi9cblxuLyoqXG4gKiBQbGFpbi1vYmplY3QgcmVwcmVzZW50YXRpb24gb2YgYSBgTWVzaEJWSGAgcHJvZHVjZWQgYnkgYE1lc2hCVkguc2VyaWFsaXplYCBhbmRcbiAqIGNvbnN1bWVkIGJ5IGBNZXNoQlZILmRlc2VyaWFsaXplYC4gU3VpdGFibGUgZm9yIHRyYW5zZmVyIGFjcm9zcyBXZWJXb3JrZXIgYm91bmRhcmllc1xuICogb3Igc3RvcmFnZSwgd2l0aCBvcHRpb25hbCBidWZmZXIgc2hhcmluZyB2aWEgYFNoYXJlZEFycmF5QnVmZmVyYC5cbiAqXG4gKiBAdHlwZWRlZiB7T2JqZWN0fSBTZXJpYWxpemVkQlZIXG4gKiBAcHJvcGVydHkge0FycmF5PEFycmF5QnVmZmVyPn0gcm9vdHMgLSBCVkggcm9vdCBub2RlIGJ1ZmZlcnMuXG4gKiBAcHJvcGVydHkge0ludDMyQXJyYXl8VWludDMyQXJyYXl8VWludDE2QXJyYXl8bnVsbH0gaW5kZXggLSBTZXJpYWxpemVkIGdlb21ldHJ5IGluZGV4IGJ1ZmZlci5cbiAqIEBwcm9wZXJ0eSB7VWludDMyQXJyYXl8VWludDE2QXJyYXl8bnVsbH0gaW5kaXJlY3RCdWZmZXIgLSBJbmRpcmVjdCBwcmltaXRpdmUgaW5kZXggYnVmZmVyLCBvciBgbnVsbGBcbiAqICAgaWYgdGhlIEJWSCB3YXMgbm90IGJ1aWx0IGluIGluZGlyZWN0IG1vZGUuXG4gKi9cblxuLyoqXG4gKiBAdHlwZWRlZiB7T2JqZWN0fSBIaXRQb2ludEluZm9cbiAqIEBwcm9wZXJ0eSB7VmVjdG9yM30gcG9pbnQgLSBUaGUgY2xvc2VzdCBwb2ludCBvbiB0aGUgbWVzaCBzdXJmYWNlLlxuICogQHByb3BlcnR5IHtudW1iZXJ9IGRpc3RhbmNlIC0gRGlzdGFuY2UgZnJvbSB0aGUgcXVlcnkgcG9pbnQgdG8gdGhlIGNsb3Nlc3QgcG9pbnQuXG4gKiBAcHJvcGVydHkge251bWJlcn0gZmFjZUluZGV4IC0gSW5kZXggb2YgdGhlIHRyaWFuZ2xlIGNvbnRhaW5pbmcgdGhlIGNsb3Nlc3QgcG9pbnQuIENhbiBiZVxuICogICBwYXNzZWQgdG8gYGdldFRyaWFuZ2xlSGl0UG9pbnRJbmZvYCB0byByZXRyaWV2ZSBVViwgbm9ybWFsLCBhbmQgbWF0ZXJpYWwgaW5kZXguXG4gKi9cblxuLyoqXG4gKiBUaGUgTWVzaEJWSCBnZW5lcmF0aW9uIHByb2Nlc3MgbW9kaWZpZXMgdGhlIGdlb21ldHJ5J3MgaW5kZXggYnVmZmVyQXR0cmlidXRlIGluIHBsYWNlIHRvIHNhdmVcbiAqIG1lbW9yeS4gVGhlIEJWSCBjb25zdHJ1Y3Rpb24gd2lsbCB1c2UgdGhlIGdlb21ldHJ5J3MgYm91bmRpbmdCb3ggaWYgaXQgZXhpc3RzIG9yIHNldCBpdCBpZiBpdFxuICogZG9lcyBub3QuIFRoZSBCVkggd2lsbCBubyBsb25nZXIgd29yayBjb3JyZWN0bHkgaWYgdGhlIGluZGV4IGJ1ZmZlciBpcyBtb2RpZmllZC5cbiAqXG4gKiBPbmx5IHRyaWFuZ2xlcyB3aXRoaW4gdGhlIGdlb21ldHJ5J3MgZHJhdyByYW5nZSAob3IgcHJvdmlkZWQgYHJhbmdlYCBvcHRpb24pIGFyZSBpbmNsdWRlZCBpbiB0aGVcbiAqIEJWSC4gV2hlbiBhIGdlb21ldHJ5IGhhcyBtdWx0aXBsZSBncm91cHMsIG9ubHkgdHJpYW5nbGVzIHdpdGhpbiB0aGUgZGVmaW5lZCBncm91cCByYW5nZXMgYXJlXG4gKiBpbmNsdWRlZC4gVHJpYW5nbGVzIGluIGdhcHMgYmV0d2VlbiBncm91cHMgYXJlIGV4Y2x1ZGVkLlxuICpcbiAqIE5vdGUgdGhhdCBhbGwgcXVlcnkgZnVuY3Rpb25zIGV4cGVjdCBhcmd1bWVudHMgaW4gbG9jYWwgc3BhY2Ugb2YgdGhlIEJWSCBhbmQgcmV0dXJuIHJlc3VsdHMgaW5cbiAqIGxvY2FsIHNwYWNlLCBhcyB3ZWxsLiBJZiB3b3JsZCBzcGFjZSByZXN1bHRzIGFyZSBuZWVkZWQgdGhleSBtdXN0IGJlIHRyYW5zZm9ybWVkIGludG8gd29ybGQgc3BhY2VcbiAqIHVzaW5nIGBvYmplY3QubWF0cml4V29ybGRgLlxuICpcbiAqIEBwYXJhbSB7QnVmZmVyR2VvbWV0cnl9IGdlb21ldHJ5XG4gKiBAcGFyYW0ge09iamVjdH0gW29wdGlvbnNdIC0gU2FtZSBvcHRpb25zIGFzIHtAbGluayBHZW9tZXRyeUJWSH0uXG4gKiBAZXh0ZW5kcyBHZW9tZXRyeUJWSFxuICovXG5leHBvcnQgY2xhc3MgTWVzaEJWSCBleHRlbmRzIEdlb21ldHJ5QlZIIHtcblxuXHQvKipcblx0ICogR2VuZXJhdGVzIGEgcmVwcmVzZW50YXRpb24gb2YgdGhlIGNvbXBsZXRlIGJvdW5kcyB0cmVlIGFuZCB0aGUgZ2VvbWV0cnkgaW5kZXggYnVmZmVyIHdoaWNoXG5cdCAqIGNhbiBiZSB1c2VkIHRvIHJlY3JlYXRlIGEgYm91bmRzIHRyZWUgdXNpbmcgdGhlIGBkZXNlcmlhbGl6ZWAgZnVuY3Rpb24uIFRoZSBgc2VyaWFsaXplYCBhbmRcblx0ICogYGRlc2VyaWFsaXplYCBmdW5jdGlvbnMgY2FuIGJlIHVzZWQgdG8gZ2VuZXJhdGUgYSBNZXNoQlZIIGFzeW5jaHJvbm91c2x5IGluIGEgYmFja2dyb3VuZCB3ZWJcblx0ICogd29ya2VyIHRvIHByZXZlbnQgdGhlIG1haW4gdGhyZWFkIGZyb20gc3R1dHRlcmluZy4gVGhlIEJWSCByb290cyBidWZmZXIgc3RvcmVkIGluIHRoZVxuXHQgKiBzZXJpYWxpemVkIHJlcHJlc2VudGF0aW9uIGFyZSB0aGUgc2FtZSBhcyB0aGUgb25lcyB1c2VkIGJ5IHRoZSBvcmlnaW5hbCBCVkggc28gdGhleSBzaG91bGRcblx0ICogbm90IGJlIG1vZGlmaWVkLiBJZiBgU2hhcmVkQXJyYXlCdWZmZXJzYCBhcmUgdXNlZCB0aGVuIHRoZSBzYW1lIEJWSCBtZW1vcnkgY2FuIGJlIHVzZWQgZm9yXG5cdCAqIG11bHRpcGxlIEJWSCBpbiBtdWx0aXBsZSBXZWJXb3JrZXJzLlxuXHQgKlxuXHQgKiBAc3RhdGljXG5cdCAqIEBwYXJhbSB7TWVzaEJWSH0gYnZoIC0gVGhlIEJWSCB0byBzZXJpYWxpemUuXG5cdCAqIEBwYXJhbSB7T2JqZWN0fSBbb3B0aW9uc11cblx0ICogQHBhcmFtIHtib29sZWFufSBbb3B0aW9ucy5jbG9uZUJ1ZmZlcnM9dHJ1ZV0gLSBJZiBgdHJ1ZWAsIHRoZSBpbmRleCBhbmQgQlZIIHJvb3QgYnVmZmVyc1xuXHQgKiAgIGFyZSBjbG9uZWQgc28gdGhlIHNlcmlhbGl6ZWQgZGF0YSBpcyBpbmRlcGVuZGVudCBvZiB0aGUgbGl2ZSBCVkguXG5cdCAqIEByZXR1cm5zIHtTZXJpYWxpemVkQlZIfVxuXHQgKi9cblx0c3RhdGljIHNlcmlhbGl6ZSggYnZoLCBvcHRpb25zID0ge30gKSB7XG5cblx0XHRvcHRpb25zID0ge1xuXHRcdFx0Y2xvbmVCdWZmZXJzOiB0cnVlLFxuXHRcdFx0Li4ub3B0aW9ucyxcblx0XHR9O1xuXG5cdFx0Y29uc3QgZ2VvbWV0cnkgPSBidmguZ2VvbWV0cnk7XG5cdFx0Y29uc3Qgcm9vdERhdGEgPSBidmguX3Jvb3RzO1xuXHRcdGNvbnN0IGluZGlyZWN0QnVmZmVyID0gYnZoLl9pbmRpcmVjdEJ1ZmZlcjtcblx0XHRjb25zdCBpbmRleEF0dHJpYnV0ZSA9IGdlb21ldHJ5LmdldEluZGV4KCk7XG5cdFx0Y29uc3QgcmVzdWx0ID0ge1xuXHRcdFx0dmVyc2lvbjogMSxcblx0XHRcdHJvb3RzOiBudWxsLFxuXHRcdFx0aW5kZXg6IG51bGwsXG5cdFx0XHRpbmRpcmVjdEJ1ZmZlcjogbnVsbCxcblx0XHR9O1xuXHRcdGlmICggb3B0aW9ucy5jbG9uZUJ1ZmZlcnMgKSB7XG5cblx0XHRcdHJlc3VsdC5yb290cyA9IHJvb3REYXRhLm1hcCggcm9vdCA9PiByb290LnNsaWNlKCkgKTtcblx0XHRcdHJlc3VsdC5pbmRleCA9IGluZGV4QXR0cmlidXRlID8gaW5kZXhBdHRyaWJ1dGUuYXJyYXkuc2xpY2UoKSA6IG51bGw7XG5cdFx0XHRyZXN1bHQuaW5kaXJlY3RCdWZmZXIgPSBpbmRpcmVjdEJ1ZmZlciA/IGluZGlyZWN0QnVmZmVyLnNsaWNlKCkgOiBudWxsO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0cmVzdWx0LnJvb3RzID0gcm9vdERhdGE7XG5cdFx0XHRyZXN1bHQuaW5kZXggPSBpbmRleEF0dHJpYnV0ZSA/IGluZGV4QXR0cmlidXRlLmFycmF5IDogbnVsbDtcblx0XHRcdHJlc3VsdC5pbmRpcmVjdEJ1ZmZlciA9IGluZGlyZWN0QnVmZmVyO1xuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIHJlc3VsdDtcblxuXHR9XG5cblx0LyoqXG5cdCAqIFJldHVybnMgYSBuZXcgTWVzaEJWSCBpbnN0YW5jZSBmcm9tIHRoZSBzZXJpYWxpemVkIGRhdGEuIGBnZW9tZXRyeWAgaXMgdGhlIGdlb21ldHJ5IHVzZWRcblx0ICogdG8gZ2VuZXJhdGUgdGhlIG9yaWdpbmFsIEJWSCBgZGF0YWAgd2FzIGRlcml2ZWQgZnJvbS4gVGhlIHJvb3QgYnVmZmVycyBzdG9yZWQgaW4gYGRhdGFgXG5cdCAqIGFyZSBzZXQgZGlyZWN0bHkgb24gdGhlIG5ldyBCVkggc28gdGhlIG1lbW9yeSBpcyBzaGFyZWQuXG5cdCAqXG5cdCAqIEBzdGF0aWNcblx0ICogQHBhcmFtIHtTZXJpYWxpemVkQlZIfSBkYXRhIC0gU2VyaWFsaXplZCBCVkggZGF0YS5cblx0ICogQHBhcmFtIHtCdWZmZXJHZW9tZXRyeX0gZ2VvbWV0cnkgLSBUaGUgZ2VvbWV0cnkgdGhlIEJWSCB3YXMgb3JpZ2luYWxseSBidWlsdCBmcm9tLlxuXHQgKiBAcGFyYW0ge09iamVjdH0gW29wdGlvbnNdXG5cdCAqIEBwYXJhbSB7Ym9vbGVhbn0gW29wdGlvbnMuc2V0SW5kZXg9dHJ1ZV0gLSBJZiBgdHJ1ZWAsIHNldHMgYGdlb21ldHJ5LmluZGV4YCBmcm9tIHRoZVxuXHQgKiAgIHNlcmlhbGl6ZWQgaW5kZXggYnVmZmVyIChjcmVhdGluZyBvbmUgaWYgbm9uZSBleGlzdHMpLlxuXHQgKiBAcmV0dXJucyB7TWVzaEJWSH1cblx0ICovXG5cdHN0YXRpYyBkZXNlcmlhbGl6ZSggZGF0YSwgZ2VvbWV0cnksIG9wdGlvbnMgPSB7fSApIHtcblxuXHRcdG9wdGlvbnMgPSB7XG5cdFx0XHRzZXRJbmRleDogdHJ1ZSxcblx0XHRcdGluZGlyZWN0OiBCb29sZWFuKCBkYXRhLmluZGlyZWN0QnVmZmVyICksXG5cdFx0XHQuLi5vcHRpb25zLFxuXHRcdH07XG5cblx0XHRjb25zdCB7IGluZGV4LCByb290cywgaW5kaXJlY3RCdWZmZXIgfSA9IGRhdGE7XG5cblx0XHQvLyBoYW5kbGUgYmFja3dhcmRzIGNvbXBhdGliaWxpdHkgYnkgZml4aW5nIHVwIHRoZSBidWZmZXIgcm9vdHNcblx0XHQvLyBzZWUgaXNzdWUgZ2tqb2huc29uL3RocmVlLW1lc2gtYnZoIzc1OVxuXHRcdGlmICggISBkYXRhLnZlcnNpb24gKSB7XG5cblx0XHRcdGNvbnNvbGUud2Fybihcblx0XHRcdFx0J01lc2hCVkguZGVzZXJpYWxpemU6IFNlcmlhbGl6YXRpb24gZm9ybWF0IGhhcyBiZWVuIGNoYW5nZWQgYW5kIHdpbGwgYmUgZml4ZWQgdXAuICcgK1xuXHRcdFx0XHQnSXQgaXMgcmVjb21tZW5kZWQgdG8gcmVnZW5lcmF0ZSBhbnkgc3RvcmVkIHNlcmlhbGl6ZWQgZGF0YS4nXG5cdFx0XHQpO1xuXHRcdFx0Zml4dXBWZXJzaW9uMCggcm9vdHMgKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IGJ2aCA9IG5ldyBNZXNoQlZIKCBnZW9tZXRyeSwgeyAuLi5vcHRpb25zLCBbIFNLSVBfR0VORVJBVElPTiBdOiB0cnVlIH0gKTtcblx0XHRidmguX3Jvb3RzID0gcm9vdHM7XG5cdFx0YnZoLl9pbmRpcmVjdEJ1ZmZlciA9IGluZGlyZWN0QnVmZmVyIHx8IG51bGw7XG5cblx0XHRpZiAoIG9wdGlvbnMuc2V0SW5kZXggKSB7XG5cblx0XHRcdGNvbnN0IGluZGV4QXR0cmlidXRlID0gZ2VvbWV0cnkuZ2V0SW5kZXgoKTtcblx0XHRcdGlmICggaW5kZXhBdHRyaWJ1dGUgPT09IG51bGwgKSB7XG5cblx0XHRcdFx0Y29uc3QgbmV3SW5kZXggPSBuZXcgQnVmZmVyQXR0cmlidXRlKCBkYXRhLmluZGV4LCAxLCBmYWxzZSApO1xuXHRcdFx0XHRnZW9tZXRyeS5zZXRJbmRleCggbmV3SW5kZXggKTtcblxuXHRcdFx0fSBlbHNlIGlmICggaW5kZXhBdHRyaWJ1dGUuYXJyYXkgIT09IGluZGV4ICkge1xuXG5cdFx0XHRcdGluZGV4QXR0cmlidXRlLmFycmF5LnNldCggaW5kZXggKTtcblx0XHRcdFx0aW5kZXhBdHRyaWJ1dGUubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gYnZoO1xuXG5cdFx0Ly8gY29udmVydCB2ZXJzaW9uIDAgc2VyaWFsaXplZCBkYXRhICh1aW50MzIgaW5kaWNlcykgdG8gdmVyc2lvbiAxIChub2RlIGluZGljZXMpXG5cdFx0ZnVuY3Rpb24gZml4dXBWZXJzaW9uMCggcm9vdHMgKSB7XG5cblx0XHRcdGZvciAoIGxldCByb290SW5kZXggPSAwOyByb290SW5kZXggPCByb290cy5sZW5ndGg7IHJvb3RJbmRleCArKyApIHtcblxuXHRcdFx0XHRjb25zdCByb290ID0gcm9vdHNbIHJvb3RJbmRleCBdO1xuXHRcdFx0XHRjb25zdCB1aW50MzJBcnJheSA9IG5ldyBVaW50MzJBcnJheSggcm9vdCApO1xuXHRcdFx0XHRjb25zdCB1aW50MTZBcnJheSA9IG5ldyBVaW50MTZBcnJheSggcm9vdCApO1xuXG5cdFx0XHRcdC8vIGl0ZXJhdGUgb3ZlciBub2RlcyBhbmQgY29udmVydCByaWdodCBjaGlsZCBvZmZzZXRzXG5cdFx0XHRcdGZvciAoIGxldCBub2RlID0gMCwgbCA9IHJvb3QuYnl0ZUxlbmd0aCAvIEJZVEVTX1BFUl9OT0RFOyBub2RlIDwgbDsgbm9kZSArKyApIHtcblxuXHRcdFx0XHRcdGNvbnN0IG5vZGUzMkluZGV4ID0gVUlOVDMyX1BFUl9OT0RFICogbm9kZTtcblx0XHRcdFx0XHRjb25zdCBub2RlMTZJbmRleCA9IDIgKiBub2RlMzJJbmRleDtcblx0XHRcdFx0XHRpZiAoICEgSVNfTEVBRiggbm9kZTE2SW5kZXgsIHVpbnQxNkFycmF5ICkgKSB7XG5cblx0XHRcdFx0XHRcdC8vIGNvbnZlcnQgYWJzb2x1dGUgcmlnaHQgY2hpbGQgb2Zmc2V0IHRvIHJlbGF0aXZlIG9mZnNldFxuXHRcdFx0XHRcdFx0dWludDMyQXJyYXlbIG5vZGUzMkluZGV4ICsgNiBdID0gdWludDMyQXJyYXlbIG5vZGUzMkluZGV4ICsgNiBdIC8gVUlOVDMyX1BFUl9OT0RFIC0gbm9kZTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHR9XG5cblx0Z2V0IHByaW1pdGl2ZVN0cmlkZSgpIHtcblxuXHRcdHJldHVybiAzO1xuXG5cdH1cblxuXHQvKipcblx0ICogSGVscGVyIGZ1bmN0aW9uIGZvciB1c2Ugd2hlbiBgaW5kaXJlY3RgIGlzIHNldCB0byB0cnVlLiBUaGlzIGZ1bmN0aW9uIHRha2VzIGEgdHJpYW5nbGVcblx0ICogaW5kZXggaW4gdGhlIEJWSCBsYXlvdXQgYW5kIHJldHVybnMgdGhlIGFzc29jaWF0ZWQgdHJpYW5nbGUgaW5kZXggaW4gdGhlIGdlb21ldHJ5IGluZGV4XG5cdCAqIGJ1ZmZlciBvciBwb3NpdGlvbiBhdHRyaWJ1dGUuXG5cdCAqIEB0eXBlIHtmdW5jdGlvbihudW1iZXIpOiBudW1iZXJ9XG5cdCAqIEByZWFkb25seVxuXHQgKi9cblx0Z2V0IHJlc29sdmVUcmlhbmdsZUluZGV4KCkge1xuXG5cdFx0cmV0dXJuIHRoaXMucmVzb2x2ZVByaW1pdGl2ZUluZGV4O1xuXG5cdH1cblxuXHRjb25zdHJ1Y3RvciggZ2VvbWV0cnksIG9wdGlvbnMgPSB7fSApIHtcblxuXHRcdGlmICggb3B0aW9ucy5tYXhMZWFmVHJpcyApIHtcblxuXHRcdFx0Y29uc29sZS53YXJuKCAnTWVzaEJWSDogXCJtYXhMZWFmVHJpc1wiIG9wdGlvbiBoYXMgYmVlbiBkZXByZWNhdGVkLiBVc2UgXCJ0YXJnZXRMZWFmU2l6ZVwiLCBpbnN0ZWFkLicgKTtcblx0XHRcdG9wdGlvbnMgPSB7XG5cdFx0XHRcdC4uLm9wdGlvbnMsXG5cdFx0XHRcdHRhcmdldExlYWZTaXplOiBvcHRpb25zLm1heExlYWZUcmlzLFxuXHRcdFx0fTtcblxuXHRcdH1cblxuXHRcdHN1cGVyKCBnZW9tZXRyeSwgb3B0aW9ucyApO1xuXG5cdH1cblxuXHQvKipcblx0ICogQWRqdXN0cyBhbGwgdHJpYW5nbGUgb2Zmc2V0cyBzdG9yZWQgaW4gdGhlIEJWSCBieSB0aGUgZ2l2ZW4gb2Zmc2V0LiBUaGlzIGlzIHVzZWZ1bCB3aGVuIHRoZVxuXHQgKiB0cmlhbmdsZSBkYXRhIGhhcyBiZWVuIGNvbXBhY3RlZCBvciBzaGlmdGVkIGluIHRoZSBnZW9tZXRyeSBidWZmZXJzIChlLmcuIGluIGBCYXRjaGVkTWVzaGBcblx0ICogd2hlbiBnZW9tZXRyaWVzIGFyZSBjb21wYWN0ZWQgdXNpbmcgdGhlICdvcHRpbWl6ZScgZnVuY3Rpb24gb3IgY29uc3RydWN0aW5nIGEgJ21lcmdlZCcgQlZIKS5cblx0ICogVGhpcyBmdW5jdGlvbiBvbmx5IGFkanVzdHMgdGhlIEJWSCB0byBwb2ludCB0byBkaWZmZXJlbnQgdHJpYW5nbGVzIGluIHRoZSBnZW9tZXRyeS4gVGhlXG5cdCAqIGdlb21ldHJ5J3MgaW5kZXggYnVmZmVyIGFuZC9vciBwb3NpdGlvbiBhdHRyaWJ1dGVzIG11c3QgYmUgdXBkYXRlZCBzZXBhcmF0ZWx5IHRvIG1hdGNoLlxuXHQgKlxuXHQgKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0XG5cdCAqIEByZXR1cm5zIHt2b2lkfVxuXHQgKi9cblx0Ly8gaW1wbGVtZW50IGFic3RyYWN0IG1ldGhvZHMgZnJvbSBCVkggYmFzZSBjbGFzc1xuXHRzaGlmdFRyaWFuZ2xlT2Zmc2V0cyggb2Zmc2V0ICkge1xuXG5cdFx0cmV0dXJuIHN1cGVyLnNoaWZ0UHJpbWl0aXZlT2Zmc2V0cyggb2Zmc2V0ICk7XG5cblx0fVxuXG5cdC8vIHdyaXRlIHByaW1pdGl2ZSBib3VuZHMgdG8gdGhlIGJ1ZmZlciAtIHVzZWQgb25seSBmb3IgdmFsaWRhdGVCb3VuZHMgYXQgdGhlIG1vbWVudFxuXHR3cml0ZVByaW1pdGl2ZUJvdW5kcyggaSwgdGFyZ2V0QnVmZmVyLCBiYXNlSW5kZXggKSB7XG5cblx0XHRjb25zdCBnZW9tZXRyeSA9IHRoaXMuZ2VvbWV0cnk7XG5cdFx0Y29uc3QgaW5kaXJlY3RCdWZmZXIgPSB0aGlzLl9pbmRpcmVjdEJ1ZmZlcjtcblx0XHRjb25zdCBwb3NBdHRyID0gZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblx0XHRjb25zdCBpbmRleCA9IGdlb21ldHJ5LmluZGV4ID8gZ2VvbWV0cnkuaW5kZXguYXJyYXkgOiBudWxsO1xuXG5cdFx0Y29uc3QgdHJpID0gaW5kaXJlY3RCdWZmZXIgPyBpbmRpcmVjdEJ1ZmZlclsgaSBdIDogaTtcblx0XHRjb25zdCB0cmkzID0gdHJpICogMztcblxuXHRcdGxldCBhaSA9IHRyaTMgKyAwO1xuXHRcdGxldCBiaSA9IHRyaTMgKyAxO1xuXHRcdGxldCBjaSA9IHRyaTMgKyAyO1xuXG5cdFx0aWYgKCBpbmRleCApIHtcblxuXHRcdFx0YWkgPSBpbmRleFsgYWkgXTtcblx0XHRcdGJpID0gaW5kZXhbIGJpIF07XG5cdFx0XHRjaSA9IGluZGV4WyBjaSBdO1xuXG5cdFx0fVxuXG5cdFx0Zm9yICggbGV0IGVsID0gMDsgZWwgPCAzOyBlbCArKyApIHtcblxuXHRcdFx0Y29uc3QgYSA9IHBvc0F0dHJbIF9nZXR0ZXJzWyBlbCBdIF0oIGFpICk7XG5cdFx0XHRjb25zdCBiID0gcG9zQXR0clsgX2dldHRlcnNbIGVsIF0gXSggYmkgKTtcblx0XHRcdGNvbnN0IGMgPSBwb3NBdHRyWyBfZ2V0dGVyc1sgZWwgXSBdKCBjaSApO1xuXG5cdFx0XHRsZXQgbWluID0gYTtcblx0XHRcdGlmICggYiA8IG1pbiApIG1pbiA9IGI7XG5cdFx0XHRpZiAoIGMgPCBtaW4gKSBtaW4gPSBjO1xuXG5cdFx0XHRsZXQgbWF4ID0gYTtcblx0XHRcdGlmICggYiA+IG1heCApIG1heCA9IGI7XG5cdFx0XHRpZiAoIGMgPiBtYXggKSBtYXggPSBjO1xuXG5cdFx0XHQvLyBXcml0ZSBpbiBtaW4vbWF4IGZvcm1hdCBbbWlueCwgbWlueSwgbWlueiwgbWF4eCwgbWF4eSwgbWF4el1cblx0XHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgZWwgXSA9IG1pbjtcblx0XHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgZWwgKyAzIF0gPSBtYXg7XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gdGFyZ2V0QnVmZmVyO1xuXG5cdH1cblxuXHQvLyBwcmVjb21wdXRlcyB0aGUgYm91bmRpbmcgYm94IGZvciBlYWNoIHRyaWFuZ2xlOyByZXF1aXJlZCBmb3IgcXVpY2tseSBjYWxjdWxhdGluZyB0cmVlIHNwbGl0cy5cblx0Ly8gcmVzdWx0IGlzIGFuIGFycmF5IG9mIHNpemUgY291bnQgKiA2IHdoZXJlIHRyaWFuZ2xlIGkgbWFwcyB0byBhXG5cdC8vIFt4X2NlbnRlciwgeF9kZWx0YSwgeV9jZW50ZXIsIHlfZGVsdGEsIHpfY2VudGVyLCB6X2RlbHRhXSB0dXBsZSBzdGFydGluZyBhdCBpbmRleCAoaSAtIG9mZnNldCkgKiA2LFxuXHQvLyByZXByZXNlbnRpbmcgdGhlIGNlbnRlciBhbmQgaGFsZi1leHRlbnQgaW4gZWFjaCBkaW1lbnNpb24gb2YgdHJpYW5nbGUgaVxuXHRjb21wdXRlUHJpbWl0aXZlQm91bmRzKCBvZmZzZXQsIGNvdW50LCB0YXJnZXRCdWZmZXIgKSB7XG5cblx0XHRjb25zdCBnZW9tZXRyeSA9IHRoaXMuZ2VvbWV0cnk7XG5cdFx0Y29uc3QgaW5kaXJlY3RCdWZmZXIgPSB0aGlzLl9pbmRpcmVjdEJ1ZmZlcjtcblx0XHRjb25zdCBwb3NBdHRyID0gZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblx0XHRjb25zdCBpbmRleCA9IGdlb21ldHJ5LmluZGV4ID8gZ2VvbWV0cnkuaW5kZXguYXJyYXkgOiBudWxsO1xuXHRcdGNvbnN0IG5vcm1hbGl6ZWQgPSBwb3NBdHRyLm5vcm1hbGl6ZWQ7XG5cblx0XHRpZiAoIG9mZnNldCA8IDAgfHwgY291bnQgKyBvZmZzZXQgLSB0YXJnZXRCdWZmZXIub2Zmc2V0ID4gdGFyZ2V0QnVmZmVyLmxlbmd0aCAvIDYgKSB7XG5cblx0XHRcdHRocm93IG5ldyBFcnJvciggJ01lc2hCVkg6IGNvbXB1dGUgdHJpYW5nbGUgYm91bmRzIHJhbmdlIGlzIGludmFsaWQuJyApO1xuXG5cdFx0fVxuXG5cdFx0Ly8gdXNlZCBmb3Igbm9uLW5vcm1hbGl6ZWQgcG9zaXRpb25zXG5cdFx0Y29uc3QgcG9zQXJyID0gcG9zQXR0ci5hcnJheTtcblxuXHRcdC8vIHN1cHBvcnQgZm9yIGFuIGludGVybGVhdmVkIHBvc2l0aW9uIGJ1ZmZlclxuXHRcdGNvbnN0IGJ1ZmZlck9mZnNldCA9IHBvc0F0dHIub2Zmc2V0IHx8IDA7XG5cdFx0bGV0IHN0cmlkZSA9IDM7XG5cdFx0aWYgKCBwb3NBdHRyLmlzSW50ZXJsZWF2ZWRCdWZmZXJBdHRyaWJ1dGUgKSB7XG5cblx0XHRcdHN0cmlkZSA9IHBvc0F0dHIuZGF0YS5zdHJpZGU7XG5cblx0XHR9XG5cblx0XHQvLyB1c2VkIGZvciBub3JtYWxpemVkIHBvc2l0aW9uc1xuXHRcdGNvbnN0IGdldHRlcnMgPSBbICdnZXRYJywgJ2dldFknLCAnZ2V0WicgXTtcblx0XHRjb25zdCB3cml0ZU9mZnNldCA9IHRhcmdldEJ1ZmZlci5vZmZzZXQ7XG5cblx0XHQvLyBpdGVyYXRlIG92ZXIgdGhlIHRyaWFuZ2xlIHJhbmdlXG5cdFx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGwgPSBvZmZzZXQgKyBjb3VudDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IHRyaSA9IGluZGlyZWN0QnVmZmVyID8gaW5kaXJlY3RCdWZmZXJbIGkgXSA6IGk7XG5cdFx0XHRjb25zdCB0cmkzID0gdHJpICogMztcblx0XHRcdGNvbnN0IGJvdW5kc0luZGV4T2Zmc2V0ID0gKCBpIC0gd3JpdGVPZmZzZXQgKSAqIDY7XG5cblx0XHRcdGxldCBhaSA9IHRyaTMgKyAwO1xuXHRcdFx0bGV0IGJpID0gdHJpMyArIDE7XG5cdFx0XHRsZXQgY2kgPSB0cmkzICsgMjtcblxuXHRcdFx0aWYgKCBpbmRleCApIHtcblxuXHRcdFx0XHRhaSA9IGluZGV4WyBhaSBdO1xuXHRcdFx0XHRiaSA9IGluZGV4WyBiaSBdO1xuXHRcdFx0XHRjaSA9IGluZGV4WyBjaSBdO1xuXG5cdFx0XHR9XG5cblx0XHRcdC8vIHdlIGFkZCB0aGUgc3RyaWRlIGFuZCBvZmZzZXQgaGVyZSBzaW5jZSB3ZSBhY2Nlc3MgdGhlIGFycmF5IGRpcmVjdGx5XG5cdFx0XHQvLyBiZWxvdyBmb3IgdGhlIHNha2Ugb2YgcGVyZm9ybWFuY2Vcblx0XHRcdGlmICggISBub3JtYWxpemVkICkge1xuXG5cdFx0XHRcdGFpID0gYWkgKiBzdHJpZGUgKyBidWZmZXJPZmZzZXQ7XG5cdFx0XHRcdGJpID0gYmkgKiBzdHJpZGUgKyBidWZmZXJPZmZzZXQ7XG5cdFx0XHRcdGNpID0gY2kgKiBzdHJpZGUgKyBidWZmZXJPZmZzZXQ7XG5cblx0XHRcdH1cblxuXHRcdFx0Zm9yICggbGV0IGVsID0gMDsgZWwgPCAzOyBlbCArKyApIHtcblxuXHRcdFx0XHRsZXQgYSwgYiwgYztcblxuXHRcdFx0XHRpZiAoIG5vcm1hbGl6ZWQgKSB7XG5cblx0XHRcdFx0XHRhID0gcG9zQXR0clsgZ2V0dGVyc1sgZWwgXSBdKCBhaSApO1xuXHRcdFx0XHRcdGIgPSBwb3NBdHRyWyBnZXR0ZXJzWyBlbCBdIF0oIGJpICk7XG5cdFx0XHRcdFx0YyA9IHBvc0F0dHJbIGdldHRlcnNbIGVsIF0gXSggY2kgKTtcblxuXHRcdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdFx0YSA9IHBvc0FyclsgYWkgKyBlbCBdO1xuXHRcdFx0XHRcdGIgPSBwb3NBcnJbIGJpICsgZWwgXTtcblx0XHRcdFx0XHRjID0gcG9zQXJyWyBjaSArIGVsIF07XG5cblx0XHRcdFx0fVxuXG5cdFx0XHRcdGxldCBtaW4gPSBhO1xuXHRcdFx0XHRpZiAoIGIgPCBtaW4gKSBtaW4gPSBiO1xuXHRcdFx0XHRpZiAoIGMgPCBtaW4gKSBtaW4gPSBjO1xuXG5cdFx0XHRcdGxldCBtYXggPSBhO1xuXHRcdFx0XHRpZiAoIGIgPiBtYXggKSBtYXggPSBiO1xuXHRcdFx0XHRpZiAoIGMgPiBtYXggKSBtYXggPSBjO1xuXG5cdFx0XHRcdC8vIEluY3JlYXNlIHRoZSBib3VuZHMgc2l6ZSBieSBmbG9hdDMyIGVwc2lsb24gdG8gYXZvaWQgcHJlY2lzaW9uIGVycm9ycyB3aGVuXG5cdFx0XHRcdC8vIGNvbnZlcnRpbmcgdG8gMzIgYml0IGZsb2F0LiBTY2FsZSB0aGUgZXBzaWxvbiBieSB0aGUgc2l6ZSBvZiB0aGUgbnVtYmVycyBiZWluZ1xuXHRcdFx0XHQvLyB3b3JrZWQgd2l0aC5cblx0XHRcdFx0Y29uc3QgaGFsZkV4dGVudHMgPSAoIG1heCAtIG1pbiApIC8gMjtcblx0XHRcdFx0Y29uc3QgZWwyID0gZWwgKiAyO1xuXHRcdFx0XHR0YXJnZXRCdWZmZXJbIGJvdW5kc0luZGV4T2Zmc2V0ICsgZWwyICsgMCBdID0gbWluICsgaGFsZkV4dGVudHM7XG5cdFx0XHRcdHRhcmdldEJ1ZmZlclsgYm91bmRzSW5kZXhPZmZzZXQgKyBlbDIgKyAxIF0gPSBoYWxmRXh0ZW50cyArICggTWF0aC5hYnMoIG1pbiApICsgaGFsZkV4dGVudHMgKSAqIEZMT0FUMzJfRVBTSUxPTjtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIHRhcmdldEJ1ZmZlcjtcblxuXHR9XG5cblx0LyoqXG5cdCAqIEEgY29udmVuaWVuY2UgZnVuY3Rpb24gZm9yIHBlcmZvcm1pbmcgYSByYXljYXN0IGJhc2VkIG9uIGEgbWVzaC4gUmVzdWx0cyBhcmUgZm9ybWVkIGxpa2Vcblx0ICogdGhyZWUuanMgcmF5Y2FzdCByZXN1bHRzIGluIHdvcmxkIGZyYW1lLlxuXHQgKlxuXHQgKiBAcGFyYW0ge09iamVjdDNEfSBvYmplY3Rcblx0ICogQHBhcmFtIHtSYXljYXN0ZXJ9IHJheWNhc3RlclxuXHQgKiBAcGFyYW0ge0FycmF5PEludGVyc2VjdGlvbj59IFtpbnRlcnNlY3RzPVtdXVxuXHQgKiBAcmV0dXJucyB7QXJyYXk8SW50ZXJzZWN0aW9uPn1cblx0ICovXG5cdHJheWNhc3RPYmplY3QzRCggb2JqZWN0LCByYXljYXN0ZXIsIGludGVyc2VjdHMgPSBbXSApIHtcblxuXHRcdGNvbnN0IHsgbWF0ZXJpYWwgfSA9IG9iamVjdDtcblx0XHRpZiAoIG1hdGVyaWFsID09PSB1bmRlZmluZWQgKSB7XG5cblx0XHRcdHJldHVybjtcblxuXHRcdH1cblxuXHRcdF9pbnZlcnNlTWF0cml4LmNvcHkoIG9iamVjdC5tYXRyaXhXb3JsZCApLmludmVydCgpO1xuXHRcdF9yYXkuY29weSggcmF5Y2FzdGVyLnJheSApLmFwcGx5TWF0cml4NCggX2ludmVyc2VNYXRyaXggKTtcblxuXHRcdF93b3JsZFNjYWxlLnNldEZyb21NYXRyaXhTY2FsZSggb2JqZWN0Lm1hdHJpeFdvcmxkICk7XG5cdFx0X2RpcmVjdGlvbi5jb3B5KCBfcmF5LmRpcmVjdGlvbiApLm11bHRpcGx5KCBfd29ybGRTY2FsZSApO1xuXG5cdFx0Y29uc3Qgc2NhbGVGYWN0b3IgPSBfZGlyZWN0aW9uLmxlbmd0aCgpO1xuXHRcdGNvbnN0IG5lYXIgPSByYXljYXN0ZXIubmVhciAvIHNjYWxlRmFjdG9yO1xuXHRcdGNvbnN0IGZhciA9IHJheWNhc3Rlci5mYXIgLyBzY2FsZUZhY3RvcjtcblxuXHRcdGlmICggcmF5Y2FzdGVyLmZpcnN0SGl0T25seSA9PT0gdHJ1ZSApIHtcblxuXHRcdFx0bGV0IGhpdCA9IHRoaXMucmF5Y2FzdEZpcnN0KCBfcmF5LCBtYXRlcmlhbCwgbmVhciwgZmFyICk7XG5cdFx0XHRoaXQgPSBjb252ZXJ0UmF5Y2FzdEludGVyc2VjdCggaGl0LCBvYmplY3QsIHJheWNhc3RlciApO1xuXHRcdFx0aWYgKCBoaXQgKSB7XG5cblx0XHRcdFx0aW50ZXJzZWN0cy5wdXNoKCBoaXQgKTtcblxuXHRcdFx0fVxuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0Y29uc3QgaGl0cyA9IHRoaXMucmF5Y2FzdCggX3JheSwgbWF0ZXJpYWwsIG5lYXIsIGZhciApO1xuXHRcdFx0Zm9yICggbGV0IGkgPSAwLCBsID0gaGl0cy5sZW5ndGg7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRcdGNvbnN0IGhpdCA9IGNvbnZlcnRSYXljYXN0SW50ZXJzZWN0KCBoaXRzWyBpIF0sIG9iamVjdCwgcmF5Y2FzdGVyICk7XG5cdFx0XHRcdGlmICggaGl0ICkge1xuXG5cdFx0XHRcdFx0aW50ZXJzZWN0cy5wdXNoKCBoaXQgKTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdHJldHVybiBpbnRlcnNlY3RzO1xuXG5cdH1cblxuXHQvKipcblx0ICogUmVmaXQgdGhlIG5vZGUgYm91bmRzIHRvIHRoZSBjdXJyZW50IHRyaWFuZ2xlIHBvc2l0aW9ucy4gVGhpcyBpcyBxdWlja2VyIHRoYW4gcmVnZW5lcmF0aW5nXG5cdCAqIGEgbmV3IEJWSCBidXQgd2lsbCBub3QgYmUgb3B0aW1hbCBhZnRlciBzaWduaWZpY2FudCBjaGFuZ2VzIHRvIHRoZSB2ZXJ0aWNlcy4gYG5vZGVJbmRpY2VzYFxuXHQgKiBpcyBhIHNldCBvZiBub2RlIGluZGljZXMgKHByb3ZpZGVkIGJ5IHRoZSBgc2hhcGVjYXN0YCBmdW5jdGlvbikgdGhhdCBuZWVkIHRvIGJlIHJlZml0XG5cdCAqIGluY2x1ZGluZyBhbGwgaW50ZXJuYWwgbm9kZXMuXG5cdCAqXG5cdCAqIEBwYXJhbSB7U2V0PG51bWJlcj58QXJyYXk8bnVtYmVyPnxudWxsfSBbbm9kZUluZGljZXM9bnVsbF1cblx0ICovXG5cdHJlZml0KCBub2RlSW5kaWNlcyA9IG51bGwgKSB7XG5cblx0XHRjb25zdCByZWZpdEZ1bmMgPSB0aGlzLmluZGlyZWN0ID8gcmVmaXRfaW5kaXJlY3QgOiByZWZpdDtcblx0XHRyZXR1cm4gcmVmaXRGdW5jKCB0aGlzLCBub2RlSW5kaWNlcyApO1xuXG5cdH1cblxuXHQvKiBDb3JlIENhc3QgRnVuY3Rpb25zICovXG5cblx0LyoqXG5cdCAqIFJldHVybnMgYWxsIHJheWNhc3QgdHJpYW5nbGUgaGl0cyBpbiB1bnNvcnRlZCBvcmRlci4gSXQgaXMgZXhwZWN0ZWQgdGhhdCBgcmF5YCBpcyBpbiB0aGVcblx0ICogZnJhbWUgb2YgdGhlIEJWSCBhbHJlYWR5LiBMaWtld2lzZSB0aGUgcmV0dXJuZWQgcmVzdWx0cyBhcmUgYWxzbyBwcm92aWRlZCBpbiB0aGUgbG9jYWxcblx0ICogZnJhbWUgb2YgdGhlIEJWSC4gVGhlIGBzaWRlYCBpZGVudGlmaWVyIGlzIHVzZWQgdG8gZGV0ZXJtaW5lIHRoZSBzaWRlIHRvIGNoZWNrIHdoZW5cblx0ICogcmF5Y2FzdGluZyBvciBhIG1hdGVyaWFsIHdpdGggdGhlIGdpdmVuIHNpZGUgZmllbGQgY2FuIGJlIHBhc3NlZC4gSWYgYW4gYXJyYXkgb2YgbWF0ZXJpYWxzXG5cdCAqIGlzIHByb3ZpZGVkIHRoZW4gaXQgaXMgZXhwZWN0ZWQgdGhhdCB0aGUgZ2VvbWV0cnkgaGFzIGdyb3VwcyBhbmQgdGhlIGFwcHJvcHJpYXRlIG1hdGVyaWFsXG5cdCAqIHNpZGUgaXMgdXNlZCBwZXIgZ3JvdXAuXG5cdCAqXG5cdCAqIE5vdGUgdGhhdCB1bmxpa2UgdGhyZWUuanMnIFJheWNhc3RlciByZXN1bHRzIHRoZSBwb2ludHMgYW5kIGRpc3RhbmNlcyBpbiB0aGUgaW50ZXJzZWN0aW9uc1xuXHQgKiByZXR1cm5lZCBmcm9tIHRoaXMgZnVuY3Rpb24gYXJlIHJlbGF0aXZlIHRvIHRoZSBsb2NhbCBmcmFtZSBvZiB0aGUgTWVzaEJWSC4gV2hlbiB1c2luZyB0aGVcblx0ICogYGFjY2VsZXJhdGVkUmF5Y2FzdGAgZnVuY3Rpb24gYXMgYW4gb3ZlcnJpZGUgZm9yIGBNZXNoLnJheWNhc3RgIHRoZXkgYXJlIHRyYW5zZm9ybWVkIGludG9cblx0ICogd29ybGQgc3BhY2UgdG8gYmUgY29uc2lzdGVudCB3aXRoIHRocmVlJ3MgcmVzdWx0cy5cblx0ICpcblx0ICogQHBhcmFtIHtSYXl9IHJheVxuXHQgKiBAcGFyYW0ge251bWJlcnxNYXRlcmlhbHxBcnJheTxNYXRlcmlhbD59IFttYXRlcmlhbE9yU2lkZT1Gcm9udFNpZGVdXG5cdCAqIEBwYXJhbSB7bnVtYmVyfSBbbmVhcj0wXVxuXHQgKiBAcGFyYW0ge251bWJlcn0gW2Zhcj1JbmZpbml0eV1cblx0ICogQHJldHVybnMge0FycmF5PEludGVyc2VjdGlvbj59XG5cdCAqL1xuXHRyYXljYXN0KCByYXksIG1hdGVyaWFsT3JTaWRlID0gRnJvbnRTaWRlLCBuZWFyID0gMCwgZmFyID0gSW5maW5pdHkgKSB7XG5cblx0XHRjb25zdCByb290cyA9IHRoaXMuX3Jvb3RzO1xuXHRcdGNvbnN0IGludGVyc2VjdHMgPSBbXTtcblx0XHRjb25zdCByYXljYXN0RnVuYyA9IHRoaXMuaW5kaXJlY3QgPyByYXljYXN0X2luZGlyZWN0IDogcmF5Y2FzdDtcblx0XHRmb3IgKCBsZXQgaSA9IDAsIGwgPSByb290cy5sZW5ndGg7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRyYXljYXN0RnVuYyggdGhpcywgaSwgbWF0ZXJpYWxPclNpZGUsIHJheSwgaW50ZXJzZWN0cywgbmVhciwgZmFyICk7XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gaW50ZXJzZWN0cztcblxuXHR9XG5cblx0LyoqXG5cdCAqIFJldHVybnMgdGhlIGZpcnN0IHJheWNhc3QgaGl0IGluIHRoZSBtb2RlbC4gVGhpcyBpcyB0eXBpY2FsbHkgbXVjaCBmYXN0ZXIgdGhhbiByZXR1cm5pbmdcblx0ICogYWxsIGhpdHMuIFNlZSBgcmF5Y2FzdGAgZm9yIGluZm9ybWF0aW9uIG9uIHRoZSBzaWRlIGFuZCBtYXRlcmlhbCBvcHRpb25zIGFzIHdlbGwgYXMgdGhlXG5cdCAqIGZyYW1lIG9mIHRoZSByZXR1cm5lZCBpbnRlcnNlY3Rpb25zLlxuXHQgKlxuXHQgKiBAcGFyYW0ge1JheX0gcmF5XG5cdCAqIEBwYXJhbSB7bnVtYmVyfE1hdGVyaWFsfEFycmF5PE1hdGVyaWFsPn0gW21hdGVyaWFsT3JTaWRlPUZyb250U2lkZV1cblx0ICogQHBhcmFtIHtudW1iZXJ9IFtuZWFyPTBdXG5cdCAqIEBwYXJhbSB7bnVtYmVyfSBbZmFyPUluZmluaXR5XVxuXHQgKiBAcmV0dXJucyB7SW50ZXJzZWN0aW9ufG51bGx9XG5cdCAqL1xuXHRyYXljYXN0Rmlyc3QoIHJheSwgbWF0ZXJpYWxPclNpZGUgPSBGcm9udFNpZGUsIG5lYXIgPSAwLCBmYXIgPSBJbmZpbml0eSApIHtcblxuXHRcdGNvbnN0IHJvb3RzID0gdGhpcy5fcm9vdHM7XG5cdFx0bGV0IGNsb3Nlc3RSZXN1bHQgPSBudWxsO1xuXG5cdFx0Y29uc3QgcmF5Y2FzdEZpcnN0RnVuYyA9IHRoaXMuaW5kaXJlY3QgPyByYXljYXN0Rmlyc3RfaW5kaXJlY3QgOiByYXljYXN0Rmlyc3Q7XG5cdFx0Zm9yICggbGV0IGkgPSAwLCBsID0gcm9vdHMubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0Y29uc3QgcmVzdWx0ID0gcmF5Y2FzdEZpcnN0RnVuYyggdGhpcywgaSwgbWF0ZXJpYWxPclNpZGUsIHJheSwgbmVhciwgZmFyICk7XG5cdFx0XHRpZiAoIHJlc3VsdCAhPSBudWxsICYmICggY2xvc2VzdFJlc3VsdCA9PSBudWxsIHx8IHJlc3VsdC5kaXN0YW5jZSA8IGNsb3Nlc3RSZXN1bHQuZGlzdGFuY2UgKSApIHtcblxuXHRcdFx0XHRjbG9zZXN0UmVzdWx0ID0gcmVzdWx0O1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gY2xvc2VzdFJlc3VsdDtcblxuXHR9XG5cblx0LyoqXG5cdCAqIFJldHVybnMgd2hldGhlciBvciBub3QgdGhlIG1lc2ggaW50ZXJzZWN0cyB0aGUgZ2l2ZW4gZ2VvbWV0cnkuXG5cdCAqXG5cdCAqIFRoZSBgZ2VvbWV0cnlUb0J2aGAgcGFyYW1ldGVyIGlzIHRoZSB0cmFuc2Zvcm0gb2YgdGhlIGdlb21ldHJ5IGluIHRoZSBCVkgncyBsb2NhbCBmcmFtZS5cblx0ICpcblx0ICogUGVyZm9ybWFuY2UgaW1wcm92ZXMgY29uc2lkZXJhYmx5IGlmIHRoZSBwcm92aWRlZCBnZW9tZXRyeSBhbHNvIGhhcyBhIGBib3VuZHNUcmVlYC5cblx0ICpcblx0ICogQHBhcmFtIHtCdWZmZXJHZW9tZXRyeX0gb3RoZXJHZW9tZXRyeVxuXHQgKiBAcGFyYW0ge01hdHJpeDR9IGdlb21ldHJ5VG9CdmggLSBUcmFuc2Zvcm0gb2YgYG90aGVyR2VvbWV0cnlgIGludG8gdGhlIGxvY2FsIHNwYWNlIG9mXG5cdCAqICAgdGhpcyBCVkguXG5cdCAqIEByZXR1cm5zIHtib29sZWFufVxuXHQgKi9cblx0aW50ZXJzZWN0c0dlb21ldHJ5KCBvdGhlckdlb21ldHJ5LCBnZW9tVG9NZXNoICkge1xuXG5cdFx0bGV0IHJlc3VsdCA9IGZhbHNlO1xuXHRcdGNvbnN0IHJvb3RzID0gdGhpcy5fcm9vdHM7XG5cdFx0Y29uc3QgaW50ZXJzZWN0c0dlb21ldHJ5RnVuYyA9IHRoaXMuaW5kaXJlY3QgPyBpbnRlcnNlY3RzR2VvbWV0cnlfaW5kaXJlY3QgOiBpbnRlcnNlY3RzR2VvbWV0cnk7XG5cdFx0Zm9yICggbGV0IGkgPSAwLCBsID0gcm9vdHMubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0cmVzdWx0ID0gaW50ZXJzZWN0c0dlb21ldHJ5RnVuYyggdGhpcywgaSwgb3RoZXJHZW9tZXRyeSwgZ2VvbVRvTWVzaCApO1xuXG5cdFx0XHRpZiAoIHJlc3VsdCApIHtcblxuXHRcdFx0XHRicmVhaztcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIHJlc3VsdDtcblxuXHR9XG5cblx0LyoqXG5cdCAqIEEgZ2VuZXJhbGl6ZWQgY2FzdCBmdW5jdGlvbiB0aGF0IGNhbiBiZSB1c2VkIHRvIGltcGxlbWVudCBpbnRlcnNlY3Rpb24gbG9naWMgZm9yIGN1c3RvbVxuXHQgKiBzaGFwZXMuIFRoaXMgaXMgdXNlZCBpbnRlcm5hbGx5IGZvciBgaW50ZXJzZWN0c0JveGAsIGBpbnRlcnNlY3RzU3BoZXJlYCwgYW5kIG1vcmUuIFRoZVxuXHQgKiBmdW5jdGlvbiByZXR1cm5zIGFzIHNvb24gYXMgYSB0cmlhbmdsZSBoYXMgYmVlbiByZXBvcnRlZCBhcyBpbnRlcnNlY3RlZCBhbmQgcmV0dXJucyBgdHJ1ZWBcblx0ICogaWYgYSB0cmlhbmdsZSBoYXMgYmVlbiBpbnRlcnNlY3RlZC5cblx0ICpcblx0ICogQHBhcmFtIHtPYmplY3R9IGNhbGxiYWNrc1xuXHQgKiBAcGFyYW0ge0ludGVyc2VjdHNCb3VuZHNDYWxsYmFja30gY2FsbGJhY2tzLmludGVyc2VjdHNCb3VuZHNcblx0ICogQHBhcmFtIHtJbnRlcnNlY3RzVHJpYW5nbGVDYWxsYmFja30gW2NhbGxiYWNrcy5pbnRlcnNlY3RzVHJpYW5nbGVdXG5cdCAqIEBwYXJhbSB7SW50ZXJzZWN0c1JhbmdlQ2FsbGJhY2t9IFtjYWxsYmFja3MuaW50ZXJzZWN0c1JhbmdlXVxuXHQgKiBAcGFyYW0ge0JvdW5kc1RyYXZlcnNlT3JkZXJDYWxsYmFja30gW2NhbGxiYWNrcy5ib3VuZHNUcmF2ZXJzZU9yZGVyXVxuXHQgKiBAcmV0dXJucyB7Ym9vbGVhbn1cblx0ICovXG5cdHNoYXBlY2FzdCggY2FsbGJhY2tzICkge1xuXG5cdFx0Y29uc3QgdHJpYW5nbGUgPSBFeHRlbmRlZFRyaWFuZ2xlUG9vbC5nZXRQcmltaXRpdmUoKTtcblx0XHRjb25zdCByZXN1bHQgPSBzdXBlci5zaGFwZWNhc3QoXG5cdFx0XHR7XG5cdFx0XHRcdC4uLmNhbGxiYWNrcyxcblx0XHRcdFx0aW50ZXJzZWN0c1ByaW1pdGl2ZTogY2FsbGJhY2tzLmludGVyc2VjdHNUcmlhbmdsZSxcblx0XHRcdFx0c2NyYXRjaFByaW1pdGl2ZTogdHJpYW5nbGUsXG5cblx0XHRcdFx0Ly8gVE9ETzogaXMgdGhlIHBlcmZvcm1hbmNlIHNpZ25pZmljYW50IGVub3VnaCBmb3IgdGhlIGFkZGVkIGNvbXBsZXhpdHkgaGVyZT9cblx0XHRcdFx0Ly8gY2FuIHdlIGp1c3QgdXNlIG9uZSBmdW5jdGlvbj9cblx0XHRcdFx0aXRlcmF0ZTogdGhpcy5pbmRpcmVjdCA/IGl0ZXJhdGVPdmVyVHJpYW5nbGVzX2luZGlyZWN0IDogaXRlcmF0ZU92ZXJUcmlhbmdsZXMsXG5cdFx0XHR9XG5cdFx0KTtcblx0XHRFeHRlbmRlZFRyaWFuZ2xlUG9vbC5yZWxlYXNlUHJpbWl0aXZlKCB0cmlhbmdsZSApO1xuXG5cdFx0cmV0dXJuIHJlc3VsdDtcblxuXHR9XG5cblx0LyoqXG5cdCAqIEEgZ2VuZXJhbGl6ZWQgY2FzdCBmdW5jdGlvbiB0aGF0IHRyYXZlcnNlcyB0d28gQlZIIHN0cnVjdHVyZXMgc2ltdWx0YW5lb3VzbHkgdG8gcGVyZm9ybVxuXHQgKiBpbnRlcnNlY3Rpb24gdGVzdHMgYmV0d2VlbiB0aGVtLiBUaGlzIGlzIHVzZWQgaW50ZXJuYWxseSBieSBgaW50ZXJzZWN0c0dlb21ldHJ5YC4gVGhlXG5cdCAqIGZ1bmN0aW9uIHJldHVybnMgYHRydWVgIGFzIHNvb24gYXMgYSB0cmlhbmdsZSBwYWlyIGhhcyBiZWVuIHJlcG9ydGVkIGFzIGludGVyc2VjdGVkIGJ5XG5cdCAqIHRoZSBjYWxsYmFja3MuXG5cdCAqXG5cdCAqIGBtYXRyaXhUb0xvY2FsYCBpcyBhIE1hdHJpeDQgdGhhdCB0cmFuc2Zvcm1zIGBvdGhlckJ2aGAgaW50byB0aGUgbG9jYWwgc3BhY2Ugb2YgdGhpcyBCVkguXG5cdCAqIFRoZSBvdGhlciBCVkgncyB0cmlhbmdsZXMgYXJlIHRyYW5zZm9ybWVkIGJ5IHRoaXMgbWF0cml4IGJlZm9yZSBpbnRlcnNlY3Rpb24gdGVzdHMuXG5cdCAqXG5cdCAqIEBwYXJhbSB7TWVzaEJWSH0gb3RoZXJCdmhcblx0ICogQHBhcmFtIHtNYXRyaXg0fSBtYXRyaXhUb0xvY2FsIC0gVHJhbnNmb3JtcyBgb3RoZXJCdmhgIGludG8gdGhlIGxvY2FsIHNwYWNlIG9mIHRoaXMgQlZILlxuXHQgKiBAcGFyYW0ge09iamVjdH0gY2FsbGJhY2tzXG5cdCAqIEBwYXJhbSB7SW50ZXJzZWN0c1Jhbmdlc0NhbGxiYWNrfSBbY2FsbGJhY2tzLmludGVyc2VjdHNSYW5nZXNdXG5cdCAqIEBwYXJhbSB7SW50ZXJzZWN0c1RyaWFuZ2xlc0NhbGxiYWNrfSBbY2FsbGJhY2tzLmludGVyc2VjdHNUcmlhbmdsZXNdXG5cdCAqIEByZXR1cm5zIHtib29sZWFufVxuXHQgKi9cblx0YnZoY2FzdCggb3RoZXJCdmgsIG1hdHJpeFRvTG9jYWwsIGNhbGxiYWNrcyApIHtcblxuXHRcdGxldCB7XG5cdFx0XHRpbnRlcnNlY3RzUmFuZ2VzLFxuXHRcdFx0aW50ZXJzZWN0c1RyaWFuZ2xlcyxcblx0XHR9ID0gY2FsbGJhY2tzO1xuXG5cdFx0Y29uc3QgdHJpYW5nbGUxID0gRXh0ZW5kZWRUcmlhbmdsZVBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdFx0Y29uc3QgaW5kZXhBdHRyMSA9IHRoaXMuZ2VvbWV0cnkuaW5kZXg7XG5cdFx0Y29uc3QgcG9zaXRpb25BdHRyMSA9IHRoaXMuZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblx0XHRjb25zdCBhc3NpZ25UcmlhbmdsZTEgPSB0aGlzLmluZGlyZWN0ID9cblx0XHRcdGkxID0+IHtcblxuXG5cdFx0XHRcdGNvbnN0IHRpID0gdGhpcy5yZXNvbHZlVHJpYW5nbGVJbmRleCggaTEgKTtcblx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMSwgdGkgKiAzLCBpbmRleEF0dHIxLCBwb3NpdGlvbkF0dHIxICk7XG5cblx0XHRcdH0gOlxuXHRcdFx0aTEgPT4ge1xuXG5cdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZTEsIGkxICogMywgaW5kZXhBdHRyMSwgcG9zaXRpb25BdHRyMSApO1xuXG5cdFx0XHR9O1xuXG5cdFx0Y29uc3QgdHJpYW5nbGUyID0gRXh0ZW5kZWRUcmlhbmdsZVBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdFx0Y29uc3QgaW5kZXhBdHRyMiA9IG90aGVyQnZoLmdlb21ldHJ5LmluZGV4O1xuXHRcdGNvbnN0IHBvc2l0aW9uQXR0cjIgPSBvdGhlckJ2aC5nZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uO1xuXHRcdGNvbnN0IGFzc2lnblRyaWFuZ2xlMiA9IG90aGVyQnZoLmluZGlyZWN0ID9cblx0XHRcdGkyID0+IHtcblxuXHRcdFx0XHRjb25zdCB0aTIgPSBvdGhlckJ2aC5yZXNvbHZlVHJpYW5nbGVJbmRleCggaTIgKTtcblx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgdGkyICogMywgaW5kZXhBdHRyMiwgcG9zaXRpb25BdHRyMiApO1xuXG5cdFx0XHR9IDpcblx0XHRcdGkyID0+IHtcblxuXHRcdFx0XHRzZXRUcmlhbmdsZSggdHJpYW5nbGUyLCBpMiAqIDMsIGluZGV4QXR0cjIsIHBvc2l0aW9uQXR0cjIgKTtcblxuXHRcdFx0fTtcblxuXHRcdC8vIGdlbmVyYXRlIHRyaWFuZ2xlIGNhbGxiYWNrIGlmIG5lZWRlZFxuXHRcdGlmICggaW50ZXJzZWN0c1RyaWFuZ2xlcyApIHtcblxuXHRcdFx0aWYgKCAhICggb3RoZXJCdmggaW5zdGFuY2VvZiBNZXNoQlZIICkgKSB7XG5cblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCAnTWVzaEJWSDogXCJpbnRlcnNlY3RzVHJpYW5nbGVzXCIgY2FsbGJhY2sgY2FuIG9ubHkgYmUgdXNlZCB3aXRoIGFub3RoZXIgTWVzaEJWSC4nICk7XG5cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgaXRlcmF0ZU92ZXJEb3VibGVUcmlhbmdsZXMgPSAoIG9mZnNldDEsIGNvdW50MSwgb2Zmc2V0MiwgY291bnQyLCBkZXB0aDEsIG5vZGVJbmRleDEsIGRlcHRoMiwgbm9kZUluZGV4MiApID0+IHtcblxuXHRcdFx0XHRmb3IgKCBsZXQgaTIgPSBvZmZzZXQyLCBsMiA9IG9mZnNldDIgKyBjb3VudDI7IGkyIDwgbDI7IGkyICsrICkge1xuXG5cdFx0XHRcdFx0YXNzaWduVHJpYW5nbGUyKCBpMiApO1xuXG5cdFx0XHRcdFx0dHJpYW5nbGUyLmEuYXBwbHlNYXRyaXg0KCBtYXRyaXhUb0xvY2FsICk7XG5cdFx0XHRcdFx0dHJpYW5nbGUyLmIuYXBwbHlNYXRyaXg0KCBtYXRyaXhUb0xvY2FsICk7XG5cdFx0XHRcdFx0dHJpYW5nbGUyLmMuYXBwbHlNYXRyaXg0KCBtYXRyaXhUb0xvY2FsICk7XG5cdFx0XHRcdFx0dHJpYW5nbGUyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdGZvciAoIGxldCBpMSA9IG9mZnNldDEsIGwxID0gb2Zmc2V0MSArIGNvdW50MTsgaTEgPCBsMTsgaTEgKysgKSB7XG5cblx0XHRcdFx0XHRcdGFzc2lnblRyaWFuZ2xlMSggaTEgKTtcblxuXHRcdFx0XHRcdFx0dHJpYW5nbGUxLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0aWYgKCBpbnRlcnNlY3RzVHJpYW5nbGVzKCB0cmlhbmdsZTEsIHRyaWFuZ2xlMiwgaTEsIGkyLCBkZXB0aDEsIG5vZGVJbmRleDEsIGRlcHRoMiwgbm9kZUluZGV4MiApICkge1xuXG5cdFx0XHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0fVxuXG5cdFx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdFx0fTtcblxuXHRcdFx0aWYgKCBpbnRlcnNlY3RzUmFuZ2VzICkge1xuXG5cdFx0XHRcdGNvbnN0IG9yaWdpbmFsSW50ZXJzZWN0c1JhbmdlcyA9IGludGVyc2VjdHNSYW5nZXM7XG5cdFx0XHRcdGludGVyc2VjdHNSYW5nZXMgPSBmdW5jdGlvbiAoIG9mZnNldDEsIGNvdW50MSwgb2Zmc2V0MiwgY291bnQyLCBkZXB0aDEsIG5vZGVJbmRleDEsIGRlcHRoMiwgbm9kZUluZGV4MiApIHtcblxuXHRcdFx0XHRcdGlmICggISBvcmlnaW5hbEludGVyc2VjdHNSYW5nZXMoIG9mZnNldDEsIGNvdW50MSwgb2Zmc2V0MiwgY291bnQyLCBkZXB0aDEsIG5vZGVJbmRleDEsIGRlcHRoMiwgbm9kZUluZGV4MiApICkge1xuXG5cdFx0XHRcdFx0XHRyZXR1cm4gaXRlcmF0ZU92ZXJEb3VibGVUcmlhbmdsZXMoIG9mZnNldDEsIGNvdW50MSwgb2Zmc2V0MiwgY291bnQyLCBkZXB0aDEsIG5vZGVJbmRleDEsIGRlcHRoMiwgbm9kZUluZGV4MiApO1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdFx0fTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRpbnRlcnNlY3RzUmFuZ2VzID0gaXRlcmF0ZU92ZXJEb3VibGVUcmlhbmdsZXM7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdHJldHVybiBzdXBlci5idmhjYXN0KCBvdGhlckJ2aCwgbWF0cml4VG9Mb2NhbCwgeyBpbnRlcnNlY3RzUmFuZ2VzIH0gKTtcblxuXHR9XG5cblxuXHQvKiBEZXJpdmVkIENhc3QgRnVuY3Rpb25zICovXG5cblx0LyoqXG5cdCAqIFJldHVybnMgd2hldGhlciBvciBub3QgdGhlIG1lc2ggaW50ZXJzZWN0cyB0aGUgZ2l2ZW4gYm94LlxuXHQgKlxuXHQgKiBUaGUgYGJveFRvQnZoYCBwYXJhbWV0ZXIgaXMgdGhlIHRyYW5zZm9ybSBvZiB0aGUgYm94IGluIHRoZSBtZXNoZXMgZnJhbWUuXG5cdCAqXG5cdCAqIEBwYXJhbSB7Qm94M30gYm94XG5cdCAqIEBwYXJhbSB7TWF0cml4NH0gYm94VG9CdmggLSBUcmFuc2Zvcm0gb2YgdGhlIGJveCBpbiB0aGUgbG9jYWwgc3BhY2Ugb2YgdGhpcyBCVkguXG5cdCAqIEByZXR1cm5zIHtib29sZWFufVxuXHQgKi9cblx0aW50ZXJzZWN0c0JveCggYm94LCBib3hUb01lc2ggKSB7XG5cblx0XHRfb2JiLnNldCggYm94Lm1pbiwgYm94Lm1heCwgYm94VG9NZXNoICk7XG5cdFx0X29iYi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRyZXR1cm4gdGhpcy5zaGFwZWNhc3QoXG5cdFx0XHR7XG5cdFx0XHRcdGludGVyc2VjdHNCb3VuZHM6IGJveCA9PiBfb2JiLmludGVyc2VjdHNCb3goIGJveCApLFxuXHRcdFx0XHRpbnRlcnNlY3RzVHJpYW5nbGU6IHRyaSA9PiBfb2JiLmludGVyc2VjdHNUcmlhbmdsZSggdHJpIClcblx0XHRcdH1cblx0XHQpO1xuXG5cdH1cblxuXHQvKipcblx0ICogUmV0dXJucyB3aGV0aGVyIG9yIG5vdCB0aGUgbWVzaCBpbnRlcnNlY3RzIHRoZSBnaXZlbiBzcGhlcmUuXG5cdCAqXG5cdCAqIEBwYXJhbSB7U3BoZXJlfSBzcGhlcmVcblx0ICogQHJldHVybnMge2Jvb2xlYW59XG5cdCAqL1xuXHRpbnRlcnNlY3RzU3BoZXJlKCBzcGhlcmUgKSB7XG5cblx0XHRyZXR1cm4gdGhpcy5zaGFwZWNhc3QoXG5cdFx0XHR7XG5cdFx0XHRcdGludGVyc2VjdHNCb3VuZHM6IGJveCA9PiBzcGhlcmUuaW50ZXJzZWN0c0JveCggYm94ICksXG5cdFx0XHRcdGludGVyc2VjdHNUcmlhbmdsZTogdHJpID0+IHRyaS5pbnRlcnNlY3RzU3BoZXJlKCBzcGhlcmUgKVxuXHRcdFx0fVxuXHRcdCk7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBDb21wdXRlcyB0aGUgY2xvc2VzdCBkaXN0YW5jZSBmcm9tIHRoZSBnZW9tZXRyeSB0byB0aGUgbWVzaCBhbmQgcHV0cyB0aGUgY2xvc2VzdCBwb2ludCBvblxuXHQgKiB0aGUgbWVzaCBpbiBgdGFyZ2V0MWAgKGluIHRoZSBmcmFtZSBvZiB0aGUgQlZIKSBhbmQgdGhlIGNsb3Nlc3QgcG9pbnQgb24gdGhlIG90aGVyXG5cdCAqIGdlb21ldHJ5IGluIGB0YXJnZXQyYCAoaW4gdGhlIGdlb21ldHJ5IGZyYW1lKS4gSWYgYHRhcmdldDFgIGlzIG5vdCBwcm92aWRlZCBhIG5ldyBPYmplY3Rcblx0ICogaXMgY3JlYXRlZCBhbmQgcmV0dXJuZWQgZnJvbSB0aGUgZnVuY3Rpb24uXG5cdCAqXG5cdCAqIFRoZSBgZ2VvbWV0cnlUb0J2aGAgcGFyYW1ldGVyIGlzIHRoZSB0cmFuc2Zvcm0gb2YgdGhlIGdlb21ldHJ5IGluIHRoZSBCVkgncyBsb2NhbCBmcmFtZS5cblx0ICpcblx0ICogSWYgYSBwb2ludCBpcyBmb3VuZCB0aGF0IGlzIGNsb3NlciB0aGFuIGBtaW5UaHJlc2hvbGRgIHRoZW4gdGhlIGZ1bmN0aW9uIHdpbGwgcmV0dXJuIHRoYXRcblx0ICogcmVzdWx0IGVhcmx5LiBBbnkgdHJpYW5nbGVzIG9yIHBvaW50cyBvdXRzaWRlIG9mIGBtYXhUaHJlc2hvbGRgIGFyZSBpZ25vcmVkLiBJZiBubyBwb2ludFxuXHQgKiBpcyBmb3VuZCB3aXRoaW4gdGhlIG1pbiAvIG1heCB0aHJlc2hvbGRzIHRoZW4gYG51bGxgIGlzIHJldHVybmVkIGFuZCB0aGUgdGFyZ2V0IG9iamVjdHNcblx0ICogYXJlIG5vdCBtb2RpZmllZC5cblx0ICpcblx0ICogVGhlIHJldHVybmVkIGZhY2VJbmRleCBpbiBgdGFyZ2V0MWAgYW5kIGB0YXJnZXQyYCBjYW4gYmUgdXNlZCB3aXRoIHRoZSBzdGFuZGFsb25lIGZ1bmN0aW9uXG5cdCAqIGBnZXRUcmlhbmdsZUhpdFBvaW50SW5mb2AgdG8gb2J0YWluIG1vcmUgaW5mb3JtYXRpb24gbGlrZSBVViBjb29yZGluYXRlcywgdHJpYW5nbGUgbm9ybWFsXG5cdCAqIGFuZCBtYXRlcmlhbEluZGV4LlxuXHQgKlxuXHQgKiBAbm90ZSBUaGlzIGZ1bmN0aW9uIGNhbiBiZSB2ZXJ5IHNsb3cgaWYgYGdlb21ldHJ5YCBkb2VzIG5vdCBoYXZlIGEgYGdlb21ldHJ5LmJvdW5kc1RyZWVgXG5cdCAqIGNvbXB1dGVkLlxuXHQgKlxuXHQgKiBAcGFyYW0ge0J1ZmZlckdlb21ldHJ5fSBvdGhlckdlb21ldHJ5XG5cdCAqIEBwYXJhbSB7TWF0cml4NH0gZ2VvbWV0cnlUb0J2aCAtIFRyYW5zZm9ybSBvZiBgb3RoZXJHZW9tZXRyeWAgaW50byB0aGUgbG9jYWwgc3BhY2Ugb2Zcblx0ICogICB0aGlzIEJWSC5cblx0ICogQHBhcmFtIHtIaXRQb2ludEluZm99IFt0YXJnZXQxPXt9XVxuXHQgKiBAcGFyYW0ge0hpdFBvaW50SW5mb30gW3RhcmdldDI9e31dXG5cdCAqIEBwYXJhbSB7bnVtYmVyfSBbbWluVGhyZXNob2xkPTBdXG5cdCAqIEBwYXJhbSB7bnVtYmVyfSBbbWF4VGhyZXNob2xkPUluZmluaXR5XVxuXHQgKiBAcmV0dXJucyB7SGl0UG9pbnRJbmZvfG51bGx9XG5cdCAqL1xuXHRjbG9zZXN0UG9pbnRUb0dlb21ldHJ5KCBvdGhlckdlb21ldHJ5LCBnZW9tZXRyeVRvQnZoLCB0YXJnZXQxID0geyB9LCB0YXJnZXQyID0geyB9LCBtaW5UaHJlc2hvbGQgPSAwLCBtYXhUaHJlc2hvbGQgPSBJbmZpbml0eSApIHtcblxuXHRcdGNvbnN0IGNsb3Nlc3RQb2ludFRvR2VvbWV0cnlGdW5jID0gdGhpcy5pbmRpcmVjdCA/IGNsb3Nlc3RQb2ludFRvR2VvbWV0cnlfaW5kaXJlY3QgOiBjbG9zZXN0UG9pbnRUb0dlb21ldHJ5O1xuXHRcdHJldHVybiBjbG9zZXN0UG9pbnRUb0dlb21ldHJ5RnVuYyhcblx0XHRcdHRoaXMsXG5cdFx0XHRvdGhlckdlb21ldHJ5LFxuXHRcdFx0Z2VvbWV0cnlUb0J2aCxcblx0XHRcdHRhcmdldDEsXG5cdFx0XHR0YXJnZXQyLFxuXHRcdFx0bWluVGhyZXNob2xkLFxuXHRcdFx0bWF4VGhyZXNob2xkLFxuXHRcdCk7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBDb21wdXRlcyB0aGUgY2xvc2VzdCBkaXN0YW5jZSBmcm9tIHRoZSBwb2ludCB0byB0aGUgbWVzaCBhbmQgZ2l2ZXMgYWRkaXRpb25hbCBpbmZvcm1hdGlvblxuXHQgKiBpbiBgdGFyZ2V0YC4gVGhlIHRhcmdldCBjYW4gYmUgbGVmdCB1bmRlZmluZWQgdG8gZGVmYXVsdCB0byBhIG5ldyBvYmplY3Qgd2hpY2ggaXNcblx0ICogdWx0aW1hdGVseSByZXR1cm5lZCBieSB0aGUgZnVuY3Rpb24uXG5cdCAqXG5cdCAqIElmIGEgcG9pbnQgaXMgZm91bmQgdGhhdCBpcyBjbG9zZXIgdGhhbiBgbWluVGhyZXNob2xkYCB0aGVuIHRoZSBmdW5jdGlvbiB3aWxsIHJldHVybiB0aGF0XG5cdCAqIHJlc3VsdCBlYXJseS4gQW55IHRyaWFuZ2xlcyBvciBwb2ludHMgb3V0c2lkZSBvZiBgbWF4VGhyZXNob2xkYCBhcmUgaWdub3JlZC4gSWYgbm8gcG9pbnRcblx0ICogaXMgZm91bmQgd2l0aGluIHRoZSBtaW4gLyBtYXggdGhyZXNob2xkcyB0aGVuIGBudWxsYCBpcyByZXR1cm5lZCBhbmQgdGhlIGB0YXJnZXRgIG9iamVjdFxuXHQgKiBpcyBub3QgbW9kaWZpZWQuXG5cdCAqXG5cdCAqIFRoZSByZXR1cm5lZCBmYWNlSW5kZXggY2FuIGJlIHVzZWQgd2l0aCB0aGUgc3RhbmRhbG9uZSBmdW5jdGlvbiBgZ2V0VHJpYW5nbGVIaXRQb2ludEluZm9gXG5cdCAqIHRvIG9idGFpbiBtb3JlIGluZm9ybWF0aW9uIGxpa2UgVVYgY29vcmRpbmF0ZXMsIHRyaWFuZ2xlIG5vcm1hbCBhbmQgbWF0ZXJpYWxJbmRleC5cblx0ICpcblx0ICogQHBhcmFtIHtWZWN0b3IzfSBwb2ludFxuXHQgKiBAcGFyYW0ge0hpdFBvaW50SW5mb30gW3RhcmdldD17fV1cblx0ICogQHBhcmFtIHtudW1iZXJ9IFttaW5UaHJlc2hvbGQ9MF1cblx0ICogQHBhcmFtIHtudW1iZXJ9IFttYXhUaHJlc2hvbGQ9SW5maW5pdHldXG5cdCAqIEByZXR1cm5zIHtIaXRQb2ludEluZm98bnVsbH1cblx0ICovXG5cdGNsb3Nlc3RQb2ludFRvUG9pbnQoIHBvaW50LCB0YXJnZXQgPSB7IH0sIG1pblRocmVzaG9sZCA9IDAsIG1heFRocmVzaG9sZCA9IEluZmluaXR5ICkge1xuXG5cdFx0cmV0dXJuIGNsb3Nlc3RQb2ludFRvUG9pbnQoXG5cdFx0XHR0aGlzLFxuXHRcdFx0cG9pbnQsXG5cdFx0XHR0YXJnZXQsXG5cdFx0XHRtaW5UaHJlc2hvbGQsXG5cdFx0XHRtYXhUaHJlc2hvbGQsXG5cdFx0KTtcblxuXHR9XG5cbn1cbiIsICIvKiogQGltcG9ydCB7IEJveDMsIFRyaWFuZ2xlIH0gZnJvbSAndGhyZWUnICovXG5pbXBvcnQgeyBWZWN0b3IzLCBNYXRyaXg0LCBMaW5lMyB9IGZyb20gJ3RocmVlJztcbmltcG9ydCB7IFNlcGFyYXRpbmdBeGlzQm91bmRzIH0gZnJvbSAnLi9TZXBhcmF0aW5nQXhpc0JvdW5kcy5qcyc7XG5pbXBvcnQgeyBFeHRlbmRlZFRyaWFuZ2xlIH0gZnJvbSAnLi9FeHRlbmRlZFRyaWFuZ2xlLmpzJztcbmltcG9ydCB7IGNsb3Nlc3RQb2ludHNTZWdtZW50VG9TZWdtZW50IH0gZnJvbSAnLi9NYXRoVXRpbGl0aWVzLmpzJztcblxuLyoqXG4gKiBBbiBvcmllbnRlZCB2ZXJzaW9uIG9mIHRocmVlLmpzJyBCb3gzIGNsYXNzLiBBIHZhcmlldHkgb2YgZGVyaXZhdGl2ZSB2YWx1ZXMgYXJlIGNhY2hlZCBvbiB0aGVcbiAqIG9iamVjdCB0byBhY2NlbGVyYXRlIHRoZSBpbnRlcnNlY3Rpb24gZnVuY3Rpb25zLiBgLm5lZWRzVXBkYXRlYCBtdXN0IGJlIHNldCB0byB0cnVlIHdoZW5cbiAqIG1vZGlmeWluZyB0aGUgYm94IHBhcmFtZXRlcnMuXG4gKlxuICogQHBhcmFtIHtWZWN0b3IzfSBbbWluXVxuICogQHBhcmFtIHtWZWN0b3IzfSBbbWF4XVxuICogQHBhcmFtIHtNYXRyaXg0fSBbbWF0cml4XVxuICovXG5leHBvcnQgY2xhc3MgT3JpZW50ZWRCb3gge1xuXG5cdGNvbnN0cnVjdG9yKCBtaW4sIG1heCwgbWF0cml4ICkge1xuXG5cdFx0dGhpcy5pc09yaWVudGVkQm94ID0gdHJ1ZTtcblxuXHRcdC8qKiBAdHlwZSB7VmVjdG9yM30gKi9cblx0XHR0aGlzLm1pbiA9IG5ldyBWZWN0b3IzKCk7XG5cblx0XHQvKiogQHR5cGUge1ZlY3RvcjN9ICovXG5cdFx0dGhpcy5tYXggPSBuZXcgVmVjdG9yMygpO1xuXG5cdFx0LyoqXG5cdFx0ICogTWF0cml4IHRyYW5zZm9ybWF0aW9uIGFwcGxpZWQgdG8gdGhlIGJveC5cblx0XHQgKiBAdHlwZSB7TWF0cml4NH1cblx0XHQgKi9cblx0XHR0aGlzLm1hdHJpeCA9IG5ldyBNYXRyaXg0KCk7XG5cdFx0dGhpcy5pbnZNYXRyaXggPSBuZXcgTWF0cml4NCgpO1xuXHRcdHRoaXMucG9pbnRzID0gbmV3IEFycmF5KCA4ICkuZmlsbCgpLm1hcCggKCkgPT4gbmV3IFZlY3RvcjMoKSApO1xuXHRcdHRoaXMuc2F0QXhlcyA9IG5ldyBBcnJheSggMyApLmZpbGwoKS5tYXAoICgpID0+IG5ldyBWZWN0b3IzKCkgKTtcblx0XHR0aGlzLnNhdEJvdW5kcyA9IG5ldyBBcnJheSggMyApLmZpbGwoKS5tYXAoICgpID0+IG5ldyBTZXBhcmF0aW5nQXhpc0JvdW5kcygpICk7XG5cdFx0dGhpcy5hbGlnbmVkU2F0Qm91bmRzID0gbmV3IEFycmF5KCAzICkuZmlsbCgpLm1hcCggKCkgPT4gbmV3IFNlcGFyYXRpbmdBeGlzQm91bmRzKCkgKTtcblx0XHQvKipcblx0XHQgKiBJbmRpY2F0ZXMgdGhhdCB0aGUgYm91bmRpbmcgYm94IGZpZWxkcyBoYXZlIGNoYW5nZWQgc28gY2FjaGVkIHZhcmlhYmxlcyB0byBhY2NlbGVyYXRlXG5cdFx0ICogb3RoZXIgZnVuY3Rpb24gZXhlY3V0aW9uIGNhbiBiZSB1cGRhdGVkLiBNdXN0IGJlIHNldCB0byB0cnVlIGFmdGVyIG1vZGlmeWluZyB0aGVcblx0XHQgKiBvcmllbnRlZCBib3ggYG1pbmAsIGBtYXhgLCBgbWF0cml4YCBmaWVsZHMuXG5cdFx0ICogQHR5cGUge2Jvb2xlYW59XG5cdFx0ICovXG5cdFx0dGhpcy5uZWVkc1VwZGF0ZSA9IGZhbHNlO1xuXG5cdFx0aWYgKCBtaW4gKSB0aGlzLm1pbi5jb3B5KCBtaW4gKTtcblx0XHRpZiAoIG1heCApIHRoaXMubWF4LmNvcHkoIG1heCApO1xuXHRcdGlmICggbWF0cml4ICkgdGhpcy5tYXRyaXguY29weSggbWF0cml4ICk7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBTZXRzIHRoZSBvcmllbnRlZCBib3ggcGFyYW1ldGVycy5cblx0ICogQHBhcmFtIHtWZWN0b3IzfSBtaW5cblx0ICogQHBhcmFtIHtWZWN0b3IzfSBtYXhcblx0ICogQHBhcmFtIHtNYXRyaXg0fSBtYXRyaXhcblx0ICovXG5cdHNldCggbWluLCBtYXgsIG1hdHJpeCApIHtcblxuXHRcdHRoaXMubWluLmNvcHkoIG1pbiApO1xuXHRcdHRoaXMubWF4LmNvcHkoIG1heCApO1xuXHRcdHRoaXMubWF0cml4LmNvcHkoIG1hdHJpeCApO1xuXHRcdHRoaXMubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdH1cblxuXHRjb3B5KCBvdGhlciApIHtcblxuXHRcdHRoaXMubWluLmNvcHkoIG90aGVyLm1pbiApO1xuXHRcdHRoaXMubWF4LmNvcHkoIG90aGVyLm1heCApO1xuXHRcdHRoaXMubWF0cml4LmNvcHkoIG90aGVyLm1hdHJpeCApO1xuXHRcdHRoaXMubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdH1cblxufVxuXG5PcmllbnRlZEJveC5wcm90b3R5cGUudXBkYXRlID0gKCBmdW5jdGlvbiAoKSB7XG5cblx0cmV0dXJuIGZ1bmN0aW9uIHVwZGF0ZSgpIHtcblxuXHRcdGNvbnN0IG1hdHJpeCA9IHRoaXMubWF0cml4O1xuXHRcdGNvbnN0IG1pbiA9IHRoaXMubWluO1xuXHRcdGNvbnN0IG1heCA9IHRoaXMubWF4O1xuXG5cdFx0Y29uc3QgcG9pbnRzID0gdGhpcy5wb2ludHM7XG5cdFx0Zm9yICggbGV0IHggPSAwOyB4IDw9IDE7IHggKysgKSB7XG5cblx0XHRcdGZvciAoIGxldCB5ID0gMDsgeSA8PSAxOyB5ICsrICkge1xuXG5cdFx0XHRcdGZvciAoIGxldCB6ID0gMDsgeiA8PSAxOyB6ICsrICkge1xuXG5cdFx0XHRcdFx0Y29uc3QgaSA9ICggKCAxIDw8IDAgKSAqIHggKSB8ICggKCAxIDw8IDEgKSAqIHkgKSB8ICggKCAxIDw8IDIgKSAqIHogKTtcblx0XHRcdFx0XHRjb25zdCB2ID0gcG9pbnRzWyBpIF07XG5cdFx0XHRcdFx0di54ID0geCA/IG1heC54IDogbWluLng7XG5cdFx0XHRcdFx0di55ID0geSA/IG1heC55IDogbWluLnk7XG5cdFx0XHRcdFx0di56ID0geiA/IG1heC56IDogbWluLno7XG5cblx0XHRcdFx0XHR2LmFwcGx5TWF0cml4NCggbWF0cml4ICk7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHRjb25zdCBzYXRCb3VuZHMgPSB0aGlzLnNhdEJvdW5kcztcblx0XHRjb25zdCBzYXRBeGVzID0gdGhpcy5zYXRBeGVzO1xuXHRcdGNvbnN0IG1pblZlYyA9IHBvaW50c1sgMCBdO1xuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IGF4aXMgPSBzYXRBeGVzWyBpIF07XG5cdFx0XHRjb25zdCBzYiA9IHNhdEJvdW5kc1sgaSBdO1xuXHRcdFx0Y29uc3QgaW5kZXggPSAxIDw8IGk7XG5cdFx0XHRjb25zdCBwaSA9IHBvaW50c1sgaW5kZXggXTtcblxuXHRcdFx0YXhpcy5zdWJWZWN0b3JzKCBtaW5WZWMsIHBpICk7XG5cdFx0XHRzYi5zZXRGcm9tUG9pbnRzKCBheGlzLCBwb2ludHMgKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IGFsaWduZWRTYXRCb3VuZHMgPSB0aGlzLmFsaWduZWRTYXRCb3VuZHM7XG5cdFx0YWxpZ25lZFNhdEJvdW5kc1sgMCBdLnNldEZyb21Qb2ludHNGaWVsZCggcG9pbnRzLCAneCcgKTtcblx0XHRhbGlnbmVkU2F0Qm91bmRzWyAxIF0uc2V0RnJvbVBvaW50c0ZpZWxkKCBwb2ludHMsICd5JyApO1xuXHRcdGFsaWduZWRTYXRCb3VuZHNbIDIgXS5zZXRGcm9tUG9pbnRzRmllbGQoIHBvaW50cywgJ3onICk7XG5cblx0XHR0aGlzLmludk1hdHJpeC5jb3B5KCB0aGlzLm1hdHJpeCApLmludmVydCgpO1xuXHRcdHRoaXMubmVlZHNVcGRhdGUgPSBmYWxzZTtcblxuXHR9O1xuXG59ICkoKTtcblxuLyoqXG4gKiBSZXR1cm5zIHRydWUgaWYgaW50ZXJzZWN0aW5nIHdpdGggdGhlIHByb3ZpZGVkIGJveC5cbiAqIEBmdW5jdGlvblxuICogQHBhcmFtIHtCb3gzfSBib3hcbiAqIEByZXR1cm5zIHtib29sZWFufVxuICovXG5PcmllbnRlZEJveC5wcm90b3R5cGUuaW50ZXJzZWN0c0JveCA9ICggZnVuY3Rpb24gKCkge1xuXG5cdGNvbnN0IGFhYmJCb3VuZHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNlcGFyYXRpbmdBeGlzQm91bmRzKCk7XG5cdHJldHVybiBmdW5jdGlvbiBpbnRlcnNlY3RzQm94KCBib3ggKSB7XG5cblx0XHQvLyBUT0RPOiBzaG91bGQgdGhpcyBiZSBkb2luZyBTQVQgYWdhaW5zdCB0aGUgQUFCQj9cblx0XHRpZiAoIHRoaXMubmVlZHNVcGRhdGUgKSB7XG5cblx0XHRcdHRoaXMudXBkYXRlKCk7XG5cblx0XHR9XG5cblx0XHRjb25zdCBtaW4gPSBib3gubWluO1xuXHRcdGNvbnN0IG1heCA9IGJveC5tYXg7XG5cdFx0Y29uc3Qgc2F0Qm91bmRzID0gdGhpcy5zYXRCb3VuZHM7XG5cdFx0Y29uc3Qgc2F0QXhlcyA9IHRoaXMuc2F0QXhlcztcblx0XHRjb25zdCBhbGlnbmVkU2F0Qm91bmRzID0gdGhpcy5hbGlnbmVkU2F0Qm91bmRzO1xuXG5cdFx0YWFiYkJvdW5kcy5taW4gPSBtaW4ueDtcblx0XHRhYWJiQm91bmRzLm1heCA9IG1heC54O1xuXHRcdGlmICggYWxpZ25lZFNhdEJvdW5kc1sgMCBdLmlzU2VwYXJhdGVkKCBhYWJiQm91bmRzICkgKSByZXR1cm4gZmFsc2U7XG5cblx0XHRhYWJiQm91bmRzLm1pbiA9IG1pbi55O1xuXHRcdGFhYmJCb3VuZHMubWF4ID0gbWF4Lnk7XG5cdFx0aWYgKCBhbGlnbmVkU2F0Qm91bmRzWyAxIF0uaXNTZXBhcmF0ZWQoIGFhYmJCb3VuZHMgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdGFhYmJCb3VuZHMubWluID0gbWluLno7XG5cdFx0YWFiYkJvdW5kcy5tYXggPSBtYXguejtcblx0XHRpZiAoIGFsaWduZWRTYXRCb3VuZHNbIDIgXS5pc1NlcGFyYXRlZCggYWFiYkJvdW5kcyApICkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0Y29uc3QgYXhpcyA9IHNhdEF4ZXNbIGkgXTtcblx0XHRcdGNvbnN0IHNiID0gc2F0Qm91bmRzWyBpIF07XG5cdFx0XHRhYWJiQm91bmRzLnNldEZyb21Cb3goIGF4aXMsIGJveCApO1xuXHRcdFx0aWYgKCBzYi5pc1NlcGFyYXRlZCggYWFiYkJvdW5kcyApICkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIHRydWU7XG5cblx0fTtcblxufSApKCk7XG5cbi8qKlxuICogUmV0dXJucyB0cnVlIGlmIGludGVyc2VjdGluZyB3aXRoIHRoZSBwcm92aWRlZCB0cmlhbmdsZS5cbiAqIEBmdW5jdGlvblxuICogQHBhcmFtIHtUcmlhbmdsZX0gdHJpYW5nbGVcbiAqIEByZXR1cm5zIHtib29sZWFufVxuICovXG5PcmllbnRlZEJveC5wcm90b3R5cGUuaW50ZXJzZWN0c1RyaWFuZ2xlID0gKCBmdW5jdGlvbiAoKSB7XG5cblx0Y29uc3Qgc2FUcmkgPSAvKiBAX19QVVJFX18gKi8gbmV3IEV4dGVuZGVkVHJpYW5nbGUoKTtcblx0Y29uc3QgcG9pbnRzQXJyID0gLyogQF9fUFVSRV9fICovIG5ldyBBcnJheSggMyApO1xuXHRjb25zdCBjYWNoZWRTYXRCb3VuZHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNlcGFyYXRpbmdBeGlzQm91bmRzKCk7XG5cdGNvbnN0IGNhY2hlZFNhdEJvdW5kczIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNlcGFyYXRpbmdBeGlzQm91bmRzKCk7XG5cdGNvbnN0IGNhY2hlZEF4aXMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0cmV0dXJuIGZ1bmN0aW9uIGludGVyc2VjdHNUcmlhbmdsZSggdHJpYW5nbGUgKSB7XG5cblx0XHRpZiAoIHRoaXMubmVlZHNVcGRhdGUgKSB7XG5cblx0XHRcdHRoaXMudXBkYXRlKCk7XG5cblx0XHR9XG5cblx0XHRpZiAoICEgdHJpYW5nbGUuaXNFeHRlbmRlZFRyaWFuZ2xlICkge1xuXG5cdFx0XHRzYVRyaS5jb3B5KCB0cmlhbmdsZSApO1xuXHRcdFx0c2FUcmkudXBkYXRlKCk7XG5cdFx0XHR0cmlhbmdsZSA9IHNhVHJpO1xuXG5cdFx0fSBlbHNlIGlmICggdHJpYW5nbGUubmVlZHNVcGRhdGUgKSB7XG5cblx0XHRcdHRyaWFuZ2xlLnVwZGF0ZSgpO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3Qgc2F0Qm91bmRzID0gdGhpcy5zYXRCb3VuZHM7XG5cdFx0Y29uc3Qgc2F0QXhlcyA9IHRoaXMuc2F0QXhlcztcblxuXHRcdHBvaW50c0FyclsgMCBdID0gdHJpYW5nbGUuYTtcblx0XHRwb2ludHNBcnJbIDEgXSA9IHRyaWFuZ2xlLmI7XG5cdFx0cG9pbnRzQXJyWyAyIF0gPSB0cmlhbmdsZS5jO1xuXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0Y29uc3Qgc2IgPSBzYXRCb3VuZHNbIGkgXTtcblx0XHRcdGNvbnN0IHNhID0gc2F0QXhlc1sgaSBdO1xuXHRcdFx0Y2FjaGVkU2F0Qm91bmRzLnNldEZyb21Qb2ludHMoIHNhLCBwb2ludHNBcnIgKTtcblx0XHRcdGlmICggc2IuaXNTZXBhcmF0ZWQoIGNhY2hlZFNhdEJvdW5kcyApICkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3QgdHJpU2F0Qm91bmRzID0gdHJpYW5nbGUuc2F0Qm91bmRzO1xuXHRcdGNvbnN0IHRyaVNhdEF4ZXMgPSB0cmlhbmdsZS5zYXRBeGVzO1xuXHRcdGNvbnN0IHBvaW50cyA9IHRoaXMucG9pbnRzO1xuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IHNiID0gdHJpU2F0Qm91bmRzWyBpIF07XG5cdFx0XHRjb25zdCBzYSA9IHRyaVNhdEF4ZXNbIGkgXTtcblx0XHRcdGNhY2hlZFNhdEJvdW5kcy5zZXRGcm9tUG9pbnRzKCBzYSwgcG9pbnRzICk7XG5cdFx0XHRpZiAoIHNiLmlzU2VwYXJhdGVkKCBjYWNoZWRTYXRCb3VuZHMgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHRcdC8vIGNoZWNrIGNyb3NzZWQgYXhlc1xuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IHNhMSA9IHNhdEF4ZXNbIGkgXTtcblx0XHRcdGZvciAoIGxldCBpMiA9IDA7IGkyIDwgNDsgaTIgKysgKSB7XG5cblx0XHRcdFx0Y29uc3Qgc2EyID0gdHJpU2F0QXhlc1sgaTIgXTtcblx0XHRcdFx0Y2FjaGVkQXhpcy5jcm9zc1ZlY3RvcnMoIHNhMSwgc2EyICk7XG5cdFx0XHRcdGNhY2hlZFNhdEJvdW5kcy5zZXRGcm9tUG9pbnRzKCBjYWNoZWRBeGlzLCBwb2ludHNBcnIgKTtcblx0XHRcdFx0Y2FjaGVkU2F0Qm91bmRzMi5zZXRGcm9tUG9pbnRzKCBjYWNoZWRBeGlzLCBwb2ludHMgKTtcblx0XHRcdFx0aWYgKCBjYWNoZWRTYXRCb3VuZHMuaXNTZXBhcmF0ZWQoIGNhY2hlZFNhdEJvdW5kczIgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIHRydWU7XG5cblx0fTtcblxufSApKCk7XG5cbi8qKlxuICogUmV0dXJucyB0aGUgZGlzdGFuY2UgdG8gdGhlIHByb3ZpZGVkIHBvaW50LiBTZXRzIGB0YXJnZXRgIHRvIHRoZSBjbG9zZXN0IHBvaW50IG9uIHRoZSBzdXJmYWNlXG4gKiBvZiB0aGUgYm94IGlmIHByb3ZpZGVkLlxuICogQGZ1bmN0aW9uXG4gKiBAcGFyYW0ge1ZlY3RvcjN9IHBvaW50XG4gKiBAcGFyYW0ge1ZlY3RvcjN9IHRhcmdldFxuICogQHJldHVybnMge251bWJlcn1cbiAqL1xuT3JpZW50ZWRCb3gucHJvdG90eXBlLmNsb3Nlc3RQb2ludFRvUG9pbnQgPSAoIGZ1bmN0aW9uICgpIHtcblxuXHRyZXR1cm4gZnVuY3Rpb24gY2xvc2VzdFBvaW50VG9Qb2ludCggcG9pbnQsIHRhcmdldDEgKSB7XG5cblx0XHRpZiAoIHRoaXMubmVlZHNVcGRhdGUgKSB7XG5cblx0XHRcdHRoaXMudXBkYXRlKCk7XG5cblx0XHR9XG5cblx0XHR0YXJnZXQxXG5cdFx0XHQuY29weSggcG9pbnQgKVxuXHRcdFx0LmFwcGx5TWF0cml4NCggdGhpcy5pbnZNYXRyaXggKVxuXHRcdFx0LmNsYW1wKCB0aGlzLm1pbiwgdGhpcy5tYXggKVxuXHRcdFx0LmFwcGx5TWF0cml4NCggdGhpcy5tYXRyaXggKTtcblxuXHRcdHJldHVybiB0YXJnZXQxO1xuXG5cdH07XG5cbn0gKSgpO1xuXG4vKipcbiAqIFJldHVybnMgdGhlIGRpc3RhbmNlIHRvIHRoZSBwcm92aWRlZCBwb2ludC5cbiAqIEBmdW5jdGlvblxuICogQHBhcmFtIHtWZWN0b3IzfSBwb2ludFxuICogQHJldHVybnMge251bWJlcn1cbiAqL1xuT3JpZW50ZWRCb3gucHJvdG90eXBlLmRpc3RhbmNlVG9Qb2ludCA9ICggZnVuY3Rpb24gKCkge1xuXG5cdGNvbnN0IHRhcmdldCA9IG5ldyBWZWN0b3IzKCk7XG5cdHJldHVybiBmdW5jdGlvbiBkaXN0YW5jZVRvUG9pbnQoIHBvaW50ICkge1xuXG5cdFx0dGhpcy5jbG9zZXN0UG9pbnRUb1BvaW50KCBwb2ludCwgdGFyZ2V0ICk7XG5cdFx0cmV0dXJuIHBvaW50LmRpc3RhbmNlVG8oIHRhcmdldCApO1xuXG5cdH07XG5cbn0gKSgpO1xuXG4vKipcbiAqIFJldHVybnMgdGhlIGRpc3RhbmNlIHRvIHRoZSBwcm92aWRlZCBib3guIGB0aHJlc2hvbGRgIGlzIGFuIG9wdGlvbmFsIGRpc3RhbmNlIHRvIHJldHVybiBlYXJseVxuICogaWYgdGhlIGRpc3RhbmNlIGlzIGZvdW5kIHRvIGJlIHdpdGhpbiBpdC4gYHRhcmdldDFgIGFuZCBgdGFyZ2V0MmAgYXJlIHNldCB0byB0aGUgcG9pbnRzIG9uIHRoZVxuICogc3VyZmFjZSBvZiB0aGlzIGJveCBhbmQgdGhlIGBib3hgIGFyZ3VtZW50IHJlc3BlY3RpdmVseS5cbiAqIEBmdW5jdGlvblxuICogQHBhcmFtIHtCb3gzfSBib3hcbiAqIEBwYXJhbSB7bnVtYmVyfSBbdGhyZXNob2xkPTBdXG4gKiBAcGFyYW0ge1ZlY3RvcjN9IFt0YXJnZXQxXVxuICogQHBhcmFtIHtWZWN0b3IzfSBbdGFyZ2V0Ml1cbiAqIEByZXR1cm5zIHtudW1iZXJ9XG4gKi9cbk9yaWVudGVkQm94LnByb3RvdHlwZS5kaXN0YW5jZVRvQm94ID0gKCBmdW5jdGlvbiAoKSB7XG5cblx0Y29uc3QgeHl6RmllbGRzID0gWyAneCcsICd5JywgJ3onIF07XG5cdGNvbnN0IHNlZ21lbnRzMSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgQXJyYXkoIDEyICkuZmlsbCgpLm1hcCggKCkgPT4gbmV3IExpbmUzKCkgKTtcblx0Y29uc3Qgc2VnbWVudHMyID0gLyogQF9fUFVSRV9fICovIG5ldyBBcnJheSggMTIgKS5maWxsKCkubWFwKCAoKSA9PiBuZXcgTGluZTMoKSApO1xuXG5cdGNvbnN0IHBvaW50MSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCBwb2ludDIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblxuXHQvLyBlYXJseSBvdXQgaWYgd2UgZmluZCBhIHZhbHVlIGJlbG93IHRocmVzaG9sZFxuXHRyZXR1cm4gZnVuY3Rpb24gZGlzdGFuY2VUb0JveCggYm94LCB0aHJlc2hvbGQgPSAwLCB0YXJnZXQxID0gbnVsbCwgdGFyZ2V0MiA9IG51bGwgKSB7XG5cblx0XHRpZiAoIHRoaXMubmVlZHNVcGRhdGUgKSB7XG5cblx0XHRcdHRoaXMudXBkYXRlKCk7XG5cblx0XHR9XG5cblx0XHRpZiAoIHRoaXMuaW50ZXJzZWN0c0JveCggYm94ICkgKSB7XG5cblx0XHRcdGlmICggdGFyZ2V0MSB8fCB0YXJnZXQyICkge1xuXG5cdFx0XHRcdGJveC5nZXRDZW50ZXIoIHBvaW50MiApO1xuXHRcdFx0XHR0aGlzLmNsb3Nlc3RQb2ludFRvUG9pbnQoIHBvaW50MiwgcG9pbnQxICk7XG5cdFx0XHRcdGJveC5jbG9zZXN0UG9pbnRUb1BvaW50KCBwb2ludDEsIHBvaW50MiApO1xuXG5cdFx0XHRcdGlmICggdGFyZ2V0MSApIHRhcmdldDEuY29weSggcG9pbnQxICk7XG5cdFx0XHRcdGlmICggdGFyZ2V0MiApIHRhcmdldDIuY29weSggcG9pbnQyICk7XG5cblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIDA7XG5cblx0XHR9XG5cblx0XHRjb25zdCB0aHJlc2hvbGQyID0gdGhyZXNob2xkICogdGhyZXNob2xkO1xuXHRcdGNvbnN0IG1pbiA9IGJveC5taW47XG5cdFx0Y29uc3QgbWF4ID0gYm94Lm1heDtcblx0XHRjb25zdCBwb2ludHMgPSB0aGlzLnBvaW50cztcblxuXG5cdFx0Ly8gaXRlcmF0ZSBvdmVyIGV2ZXJ5IGVkZ2UgYW5kIGNvbXBhcmUgZGlzdGFuY2VzXG5cdFx0bGV0IGNsb3Nlc3REaXN0YW5jZVNxID0gSW5maW5pdHk7XG5cblx0XHQvLyBjaGVjayBvdmVyIGFsbCB0aGVzZSBwb2ludHNcblx0XHRmb3IgKCBsZXQgaSA9IDA7IGkgPCA4OyBpICsrICkge1xuXG5cdFx0XHRjb25zdCBwID0gcG9pbnRzWyBpIF07XG5cdFx0XHRwb2ludDIuY29weSggcCApLmNsYW1wKCBtaW4sIG1heCApO1xuXG5cdFx0XHRjb25zdCBkaXN0ID0gcC5kaXN0YW5jZVRvU3F1YXJlZCggcG9pbnQyICk7XG5cdFx0XHRpZiAoIGRpc3QgPCBjbG9zZXN0RGlzdGFuY2VTcSApIHtcblxuXHRcdFx0XHRjbG9zZXN0RGlzdGFuY2VTcSA9IGRpc3Q7XG5cdFx0XHRcdGlmICggdGFyZ2V0MSApIHRhcmdldDEuY29weSggcCApO1xuXHRcdFx0XHRpZiAoIHRhcmdldDIgKSB0YXJnZXQyLmNvcHkoIHBvaW50MiApO1xuXG5cdFx0XHRcdGlmICggZGlzdCA8IHRocmVzaG9sZDIgKSByZXR1cm4gTWF0aC5zcXJ0KCBkaXN0ICk7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdC8vIGdlbmVyYXRlIGFuZCBjaGVjayBhbGwgbGluZSBzZWdtZW50IGRpc3RhbmNlc1xuXHRcdGxldCBjb3VudCA9IDA7XG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0Zm9yICggbGV0IGkxID0gMDsgaTEgPD0gMTsgaTEgKysgKSB7XG5cblx0XHRcdFx0Zm9yICggbGV0IGkyID0gMDsgaTIgPD0gMTsgaTIgKysgKSB7XG5cblx0XHRcdFx0XHRjb25zdCBuZXh0SW5kZXggPSAoIGkgKyAxICkgJSAzO1xuXHRcdFx0XHRcdGNvbnN0IG5leHRJbmRleDIgPSAoIGkgKyAyICkgJSAzO1xuXG5cdFx0XHRcdFx0Ly8gZ2V0IG9iYiBsaW5lIHNlZ21lbnRzXG5cdFx0XHRcdFx0Y29uc3QgaW5kZXggPSBpMSA8PCBuZXh0SW5kZXggfCBpMiA8PCBuZXh0SW5kZXgyO1xuXHRcdFx0XHRcdGNvbnN0IGluZGV4MiA9IDEgPDwgaSB8IGkxIDw8IG5leHRJbmRleCB8IGkyIDw8IG5leHRJbmRleDI7XG5cdFx0XHRcdFx0Y29uc3QgcDEgPSBwb2ludHNbIGluZGV4IF07XG5cdFx0XHRcdFx0Y29uc3QgcDIgPSBwb2ludHNbIGluZGV4MiBdO1xuXHRcdFx0XHRcdGNvbnN0IGxpbmUxID0gc2VnbWVudHMxWyBjb3VudCBdO1xuXHRcdFx0XHRcdGxpbmUxLnNldCggcDEsIHAyICk7XG5cblxuXHRcdFx0XHRcdC8vIGdldCBhYWJiIGxpbmUgc2VnbWVudHNcblx0XHRcdFx0XHRjb25zdCBmMSA9IHh5ekZpZWxkc1sgaSBdO1xuXHRcdFx0XHRcdGNvbnN0IGYyID0geHl6RmllbGRzWyBuZXh0SW5kZXggXTtcblx0XHRcdFx0XHRjb25zdCBmMyA9IHh5ekZpZWxkc1sgbmV4dEluZGV4MiBdO1xuXHRcdFx0XHRcdGNvbnN0IGxpbmUyID0gc2VnbWVudHMyWyBjb3VudCBdO1xuXHRcdFx0XHRcdGNvbnN0IHN0YXJ0ID0gbGluZTIuc3RhcnQ7XG5cdFx0XHRcdFx0Y29uc3QgZW5kID0gbGluZTIuZW5kO1xuXG5cdFx0XHRcdFx0c3RhcnRbIGYxIF0gPSBtaW5bIGYxIF07XG5cdFx0XHRcdFx0c3RhcnRbIGYyIF0gPSBpMSA/IG1pblsgZjIgXSA6IG1heFsgZjIgXTtcblx0XHRcdFx0XHRzdGFydFsgZjMgXSA9IGkyID8gbWluWyBmMyBdIDogbWF4WyBmMyBdO1xuXG5cdFx0XHRcdFx0ZW5kWyBmMSBdID0gbWF4WyBmMSBdO1xuXHRcdFx0XHRcdGVuZFsgZjIgXSA9IGkxID8gbWluWyBmMiBdIDogbWF4WyBmMiBdO1xuXHRcdFx0XHRcdGVuZFsgZjMgXSA9IGkyID8gbWluWyBmMyBdIDogbWF4WyBmMyBdO1xuXG5cdFx0XHRcdFx0Y291bnQgKys7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHQvLyBjaGVjayBhbGwgdGhlIG90aGVyIGJveGVzIHBvaW50XG5cdFx0Zm9yICggbGV0IHggPSAwOyB4IDw9IDE7IHggKysgKSB7XG5cblx0XHRcdGZvciAoIGxldCB5ID0gMDsgeSA8PSAxOyB5ICsrICkge1xuXG5cdFx0XHRcdGZvciAoIGxldCB6ID0gMDsgeiA8PSAxOyB6ICsrICkge1xuXG5cdFx0XHRcdFx0cG9pbnQyLnggPSB4ID8gbWF4LnggOiBtaW4ueDtcblx0XHRcdFx0XHRwb2ludDIueSA9IHkgPyBtYXgueSA6IG1pbi55O1xuXHRcdFx0XHRcdHBvaW50Mi56ID0geiA/IG1heC56IDogbWluLno7XG5cblx0XHRcdFx0XHR0aGlzLmNsb3Nlc3RQb2ludFRvUG9pbnQoIHBvaW50MiwgcG9pbnQxICk7XG5cdFx0XHRcdFx0Y29uc3QgZGlzdCA9IHBvaW50Mi5kaXN0YW5jZVRvU3F1YXJlZCggcG9pbnQxICk7XG5cdFx0XHRcdFx0aWYgKCBkaXN0IDwgY2xvc2VzdERpc3RhbmNlU3EgKSB7XG5cblx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVNxID0gZGlzdDtcblx0XHRcdFx0XHRcdGlmICggdGFyZ2V0MSApIHRhcmdldDEuY29weSggcG9pbnQxICk7XG5cdFx0XHRcdFx0XHRpZiAoIHRhcmdldDIgKSB0YXJnZXQyLmNvcHkoIHBvaW50MiApO1xuXG5cdFx0XHRcdFx0XHRpZiAoIGRpc3QgPCB0aHJlc2hvbGQyICkgcmV0dXJuIE1hdGguc3FydCggZGlzdCApO1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMTI7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IGwxID0gc2VnbWVudHMxWyBpIF07XG5cdFx0XHRmb3IgKCBsZXQgaTIgPSAwOyBpMiA8IDEyOyBpMiArKyApIHtcblxuXHRcdFx0XHRjb25zdCBsMiA9IHNlZ21lbnRzMlsgaTIgXTtcblx0XHRcdFx0Y2xvc2VzdFBvaW50c1NlZ21lbnRUb1NlZ21lbnQoIGwxLCBsMiwgcG9pbnQxLCBwb2ludDIgKTtcblx0XHRcdFx0Y29uc3QgZGlzdCA9IHBvaW50MS5kaXN0YW5jZVRvU3F1YXJlZCggcG9pbnQyICk7XG5cdFx0XHRcdGlmICggZGlzdCA8IGNsb3Nlc3REaXN0YW5jZVNxICkge1xuXG5cdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlU3EgPSBkaXN0O1xuXHRcdFx0XHRcdGlmICggdGFyZ2V0MSApIHRhcmdldDEuY29weSggcG9pbnQxICk7XG5cdFx0XHRcdFx0aWYgKCB0YXJnZXQyICkgdGFyZ2V0Mi5jb3B5KCBwb2ludDIgKTtcblxuXHRcdFx0XHRcdGlmICggZGlzdCA8IHRocmVzaG9sZDIgKSByZXR1cm4gTWF0aC5zcXJ0KCBkaXN0ICk7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gTWF0aC5zcXJ0KCBjbG9zZXN0RGlzdGFuY2VTcSApO1xuXG5cdH07XG5cbn0gKSgpO1xuIiwgImltcG9ydCB7IFZlY3RvcjMgfSBmcm9tICd0aHJlZSc7XG5cbmV4cG9ydCBjbGFzcyBTZXBhcmF0aW5nQXhpc0JvdW5kcyB7XG5cblx0Y29uc3RydWN0b3IoKSB7XG5cblx0XHR0aGlzLm1pbiA9IEluZmluaXR5O1xuXHRcdHRoaXMubWF4ID0gLSBJbmZpbml0eTtcblxuXHR9XG5cblx0c2V0RnJvbVBvaW50c0ZpZWxkKCBwb2ludHMsIGZpZWxkICkge1xuXG5cdFx0bGV0IG1pbiA9IEluZmluaXR5O1xuXHRcdGxldCBtYXggPSAtIEluZmluaXR5O1xuXHRcdGZvciAoIGxldCBpID0gMCwgbCA9IHBvaW50cy5sZW5ndGg7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRjb25zdCBwID0gcG9pbnRzWyBpIF07XG5cdFx0XHRjb25zdCB2YWwgPSBwWyBmaWVsZCBdO1xuXHRcdFx0bWluID0gdmFsIDwgbWluID8gdmFsIDogbWluO1xuXHRcdFx0bWF4ID0gdmFsID4gbWF4ID8gdmFsIDogbWF4O1xuXG5cdFx0fVxuXG5cdFx0dGhpcy5taW4gPSBtaW47XG5cdFx0dGhpcy5tYXggPSBtYXg7XG5cblx0fVxuXG5cdHNldEZyb21Qb2ludHMoIGF4aXMsIHBvaW50cyApIHtcblxuXHRcdGxldCBtaW4gPSBJbmZpbml0eTtcblx0XHRsZXQgbWF4ID0gLSBJbmZpbml0eTtcblx0XHRmb3IgKCBsZXQgaSA9IDAsIGwgPSBwb2ludHMubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0Y29uc3QgcCA9IHBvaW50c1sgaSBdO1xuXHRcdFx0Y29uc3QgdmFsID0gYXhpcy5kb3QoIHAgKTtcblx0XHRcdG1pbiA9IHZhbCA8IG1pbiA/IHZhbCA6IG1pbjtcblx0XHRcdG1heCA9IHZhbCA+IG1heCA/IHZhbCA6IG1heDtcblxuXHRcdH1cblxuXHRcdHRoaXMubWluID0gbWluO1xuXHRcdHRoaXMubWF4ID0gbWF4O1xuXG5cdH1cblxuXHRpc1NlcGFyYXRlZCggb3RoZXIgKSB7XG5cblx0XHRyZXR1cm4gdGhpcy5taW4gPiBvdGhlci5tYXggfHwgb3RoZXIubWluID4gdGhpcy5tYXg7XG5cblx0fVxuXG59XG5cblNlcGFyYXRpbmdBeGlzQm91bmRzLnByb3RvdHlwZS5zZXRGcm9tQm94ID0gKCBmdW5jdGlvbiAoKSB7XG5cblx0Y29uc3QgcCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRyZXR1cm4gZnVuY3Rpb24gc2V0RnJvbUJveCggYXhpcywgYm94ICkge1xuXG5cdFx0Y29uc3QgYm94TWluID0gYm94Lm1pbjtcblx0XHRjb25zdCBib3hNYXggPSBib3gubWF4O1xuXHRcdGxldCBtaW4gPSBJbmZpbml0eTtcblx0XHRsZXQgbWF4ID0gLSBJbmZpbml0eTtcblx0XHRmb3IgKCBsZXQgeCA9IDA7IHggPD0gMTsgeCArKyApIHtcblxuXHRcdFx0Zm9yICggbGV0IHkgPSAwOyB5IDw9IDE7IHkgKysgKSB7XG5cblx0XHRcdFx0Zm9yICggbGV0IHogPSAwOyB6IDw9IDE7IHogKysgKSB7XG5cblx0XHRcdFx0XHRwLnggPSBib3hNaW4ueCAqIHggKyBib3hNYXgueCAqICggMSAtIHggKTtcblx0XHRcdFx0XHRwLnkgPSBib3hNaW4ueSAqIHkgKyBib3hNYXgueSAqICggMSAtIHkgKTtcblx0XHRcdFx0XHRwLnogPSBib3hNaW4ueiAqIHogKyBib3hNYXgueiAqICggMSAtIHogKTtcblxuXHRcdFx0XHRcdGNvbnN0IHZhbCA9IGF4aXMuZG90KCBwICk7XG5cdFx0XHRcdFx0bWluID0gTWF0aC5taW4oIHZhbCwgbWluICk7XG5cdFx0XHRcdFx0bWF4ID0gTWF0aC5tYXgoIHZhbCwgbWF4ICk7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHR0aGlzLm1pbiA9IG1pbjtcblx0XHR0aGlzLm1heCA9IG1heDtcblxuXHR9O1xuXG59ICkoKTtcblxuZXhwb3J0IGNvbnN0IGFyZUludGVyc2VjdGluZyA9ICggZnVuY3Rpb24gKCkge1xuXG5cdGNvbnN0IGNhY2hlU2F0Qm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXBhcmF0aW5nQXhpc0JvdW5kcygpO1xuXHRyZXR1cm4gZnVuY3Rpb24gYXJlSW50ZXJzZWN0aW5nKCBzaGFwZTEsIHNoYXBlMiApIHtcblxuXHRcdGNvbnN0IHBvaW50czEgPSBzaGFwZTEucG9pbnRzO1xuXHRcdGNvbnN0IHNhdEF4ZXMxID0gc2hhcGUxLnNhdEF4ZXM7XG5cdFx0Y29uc3Qgc2F0Qm91bmRzMSA9IHNoYXBlMS5zYXRCb3VuZHM7XG5cblx0XHRjb25zdCBwb2ludHMyID0gc2hhcGUyLnBvaW50cztcblx0XHRjb25zdCBzYXRBeGVzMiA9IHNoYXBlMi5zYXRBeGVzO1xuXHRcdGNvbnN0IHNhdEJvdW5kczIgPSBzaGFwZTIuc2F0Qm91bmRzO1xuXG5cdFx0Ly8gY2hlY2sgYXhlcyBvZiB0aGUgZmlyc3Qgc2hhcGVcblx0XHRmb3IgKCBsZXQgaSA9IDA7IGkgPCAzOyBpICsrICkge1xuXG5cdFx0XHRjb25zdCBzYiA9IHNhdEJvdW5kczFbIGkgXTtcblx0XHRcdGNvbnN0IHNhID0gc2F0QXhlczFbIGkgXTtcblx0XHRcdGNhY2hlU2F0Qm91bmRzLnNldEZyb21Qb2ludHMoIHNhLCBwb2ludHMyICk7XG5cdFx0XHRpZiAoIHNiLmlzU2VwYXJhdGVkKCBjYWNoZVNhdEJvdW5kcyApICkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0fVxuXG5cdFx0Ly8gY2hlY2sgYXhlcyBvZiB0aGUgc2Vjb25kIHNoYXBlXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0Y29uc3Qgc2IgPSBzYXRCb3VuZHMyWyBpIF07XG5cdFx0XHRjb25zdCBzYSA9IHNhdEF4ZXMyWyBpIF07XG5cdFx0XHRjYWNoZVNhdEJvdW5kcy5zZXRGcm9tUG9pbnRzKCBzYSwgcG9pbnRzMSApO1xuXHRcdFx0aWYgKCBzYi5pc1NlcGFyYXRlZCggY2FjaGVTYXRCb3VuZHMgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHR9O1xuXG59ICkoKTtcbiIsICIvKiogQGltcG9ydCB7IFNwaGVyZSB9IGZyb20gJ3RocmVlJyAqL1xuaW1wb3J0IHsgVHJpYW5nbGUsIFZlY3RvcjMsIFZlY3RvcjIsIExpbmUzLCBQbGFuZSB9IGZyb20gJ3RocmVlJztcbmltcG9ydCB7IFNlcGFyYXRpbmdBeGlzQm91bmRzIH0gZnJvbSAnLi9TZXBhcmF0aW5nQXhpc0JvdW5kcy5qcyc7XG5pbXBvcnQgeyBjbG9zZXN0UG9pbnRzU2VnbWVudFRvU2VnbWVudCwgc3BoZXJlSW50ZXJzZWN0VHJpYW5nbGUgfSBmcm9tICcuL01hdGhVdGlsaXRpZXMuanMnO1xuXG5jb25zdCBjb21wb25lbnRLZXlzID0gWyAneCcsICd5JywgJ3onIF07XG5jb25zdCBaRVJPX0VQU0lMT04gPSAxZS0xNTtcbmNvbnN0IFpFUk9fRVBTSUxPTl9TUVIgPSBaRVJPX0VQU0lMT04gKiBaRVJPX0VQU0lMT047XG5mdW5jdGlvbiBpc05lYXJaZXJvKCB2YWx1ZSApIHtcblxuXHRyZXR1cm4gTWF0aC5hYnMoIHZhbHVlICkgPCBaRVJPX0VQU0lMT047XG5cbn1cblxuLyoqXG4gKiBBbiBleHRlbmRlZCB2ZXJzaW9uIG9mIHRocmVlLmpzJyBUcmlhbmdsZSBjbGFzcy4gQSB2YXJpZXR5IG9mIGRlcml2YXRpdmUgdmFsdWVzIGFyZSBjYWNoZWQgb25cbiAqIHRoZSBvYmplY3QgdG8gYWNjZWxlcmF0ZSB0aGUgaW50ZXJzZWN0aW9uIGZ1bmN0aW9ucy4gYC5uZWVkc1VwZGF0ZWAgbXVzdCBiZSBzZXQgdG8gdHJ1ZSB3aGVuXG4gKiBtb2RpZnlpbmcgdGhlIHRyaWFuZ2xlIHBhcmFtZXRlcnMuXG4gKiBAZXh0ZW5kcyBUcmlhbmdsZVxuICovXG5leHBvcnQgY2xhc3MgRXh0ZW5kZWRUcmlhbmdsZSBleHRlbmRzIFRyaWFuZ2xlIHtcblxuXHRjb25zdHJ1Y3RvciggLi4uYXJncyApIHtcblxuXHRcdHN1cGVyKCAuLi5hcmdzICk7XG5cblx0XHR0aGlzLmlzRXh0ZW5kZWRUcmlhbmdsZSA9IHRydWU7XG5cdFx0dGhpcy5zYXRBeGVzID0gbmV3IEFycmF5KCA0ICkuZmlsbCgpLm1hcCggKCkgPT4gbmV3IFZlY3RvcjMoKSApO1xuXHRcdHRoaXMuc2F0Qm91bmRzID0gbmV3IEFycmF5KCA0ICkuZmlsbCgpLm1hcCggKCkgPT4gbmV3IFNlcGFyYXRpbmdBeGlzQm91bmRzKCkgKTtcblx0XHR0aGlzLnBvaW50cyA9IFsgdGhpcy5hLCB0aGlzLmIsIHRoaXMuYyBdO1xuXHRcdHRoaXMucGxhbmUgPSBuZXcgUGxhbmUoKTtcblx0XHR0aGlzLmlzRGVnZW5lcmF0ZUludG9TZWdtZW50ID0gZmFsc2U7XG5cdFx0dGhpcy5pc0RlZ2VuZXJhdGVJbnRvUG9pbnQgPSBmYWxzZTtcblx0XHR0aGlzLmRlZ2VuZXJhdGVTZWdtZW50ID0gbmV3IExpbmUzKCk7XG5cblx0XHQvKipcblx0XHQgKiBJbmRpY2F0ZXMgdGhhdCB0aGUgdHJpYW5nbGUgZmllbGRzIGhhdmUgY2hhbmdlZCBzbyBjYWNoZWQgdmFyaWFibGVzIHRvIGFjY2VsZXJhdGUgb3RoZXJcblx0XHQgKiBmdW5jdGlvbiBleGVjdXRpb24gY2FuIGJlIHVwZGF0ZWQuIE11c3QgYmUgc2V0IHRvIHRydWUgYWZ0ZXIgbW9kaWZ5aW5nIHRoZSB0cmlhbmdsZVxuXHRcdCAqIGBhYCwgYGJgLCBgY2AgZmllbGRzLlxuXHRcdCAqIEB0eXBlIHtib29sZWFufVxuXHRcdCAqL1xuXHRcdHRoaXMubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdH1cblxuXHQvKipcblx0ICogUmV0dXJucyB3aGV0aGVyIHRoZSB0cmlhbmdsZSBpbnRlcnNlY3RzIHRoZSBnaXZlbiBzcGhlcmUuXG5cdCAqIEBwYXJhbSB7U3BoZXJlfSBzcGhlcmVcblx0ICogQHJldHVybnMge2Jvb2xlYW59XG5cdCAqL1xuXHRpbnRlcnNlY3RzU3BoZXJlKCBzcGhlcmUgKSB7XG5cblx0XHRyZXR1cm4gc3BoZXJlSW50ZXJzZWN0VHJpYW5nbGUoIHNwaGVyZSwgdGhpcyApO1xuXG5cdH1cblxuXHR1cGRhdGUoKSB7XG5cblx0XHRjb25zdCBhID0gdGhpcy5hO1xuXHRcdGNvbnN0IGIgPSB0aGlzLmI7XG5cdFx0Y29uc3QgYyA9IHRoaXMuYztcblx0XHRjb25zdCBwb2ludHMgPSB0aGlzLnBvaW50cztcblxuXHRcdGNvbnN0IHNhdEF4ZXMgPSB0aGlzLnNhdEF4ZXM7XG5cdFx0Y29uc3Qgc2F0Qm91bmRzID0gdGhpcy5zYXRCb3VuZHM7XG5cblx0XHRjb25zdCBheGlzMCA9IHNhdEF4ZXNbIDAgXTtcblx0XHRjb25zdCBzYWIwID0gc2F0Qm91bmRzWyAwIF07XG5cdFx0dGhpcy5nZXROb3JtYWwoIGF4aXMwICk7XG5cdFx0c2FiMC5zZXRGcm9tUG9pbnRzKCBheGlzMCwgcG9pbnRzICk7XG5cblx0XHRjb25zdCBheGlzMSA9IHNhdEF4ZXNbIDEgXTtcblx0XHRjb25zdCBzYWIxID0gc2F0Qm91bmRzWyAxIF07XG5cdFx0YXhpczEuc3ViVmVjdG9ycyggYSwgYiApO1xuXHRcdHNhYjEuc2V0RnJvbVBvaW50cyggYXhpczEsIHBvaW50cyApO1xuXG5cdFx0Y29uc3QgYXhpczIgPSBzYXRBeGVzWyAyIF07XG5cdFx0Y29uc3Qgc2FiMiA9IHNhdEJvdW5kc1sgMiBdO1xuXHRcdGF4aXMyLnN1YlZlY3RvcnMoIGIsIGMgKTtcblx0XHRzYWIyLnNldEZyb21Qb2ludHMoIGF4aXMyLCBwb2ludHMgKTtcblxuXHRcdGNvbnN0IGF4aXMzID0gc2F0QXhlc1sgMyBdO1xuXHRcdGNvbnN0IHNhYjMgPSBzYXRCb3VuZHNbIDMgXTtcblx0XHRheGlzMy5zdWJWZWN0b3JzKCBjLCBhICk7XG5cdFx0c2FiMy5zZXRGcm9tUG9pbnRzKCBheGlzMywgcG9pbnRzICk7XG5cblx0XHRjb25zdCBsZW5ndGhBQiA9IGF4aXMxLmxlbmd0aCgpO1xuXHRcdGNvbnN0IGxlbmd0aEJDID0gYXhpczIubGVuZ3RoKCk7XG5cdFx0Y29uc3QgbGVuZ3RoQ0EgPSBheGlzMy5sZW5ndGgoKTtcblxuXHRcdHRoaXMuaXNEZWdlbmVyYXRlSW50b1BvaW50ID0gZmFsc2U7XG5cdFx0dGhpcy5pc0RlZ2VuZXJhdGVJbnRvU2VnbWVudCA9IGZhbHNlO1xuXG5cdFx0aWYgKCBsZW5ndGhBQiA8IFpFUk9fRVBTSUxPTiApIHtcblxuXHRcdFx0aWYgKCBsZW5ndGhCQyA8IFpFUk9fRVBTSUxPTiB8fCBsZW5ndGhDQSA8IFpFUk9fRVBTSUxPTiApIHtcblxuXHRcdFx0XHR0aGlzLmlzRGVnZW5lcmF0ZUludG9Qb2ludCA9IHRydWU7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0dGhpcy5pc0RlZ2VuZXJhdGVJbnRvU2VnbWVudCA9IHRydWU7XG5cdFx0XHRcdHRoaXMuZGVnZW5lcmF0ZVNlZ21lbnQuc3RhcnQuY29weSggYSApO1xuXHRcdFx0XHR0aGlzLmRlZ2VuZXJhdGVTZWdtZW50LmVuZC5jb3B5KCBjICk7XG5cblx0XHRcdH1cblxuXHRcdH0gZWxzZSBpZiAoIGxlbmd0aEJDIDwgWkVST19FUFNJTE9OICkge1xuXG5cdFx0XHRpZiAoIGxlbmd0aENBIDwgWkVST19FUFNJTE9OICkge1xuXG5cdFx0XHRcdHRoaXMuaXNEZWdlbmVyYXRlSW50b1BvaW50ID0gdHJ1ZTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHR0aGlzLmlzRGVnZW5lcmF0ZUludG9TZWdtZW50ID0gdHJ1ZTtcblx0XHRcdFx0dGhpcy5kZWdlbmVyYXRlU2VnbWVudC5zdGFydC5jb3B5KCBiICk7XG5cdFx0XHRcdHRoaXMuZGVnZW5lcmF0ZVNlZ21lbnQuZW5kLmNvcHkoIGEgKTtcblxuXHRcdFx0fVxuXG5cdFx0fSBlbHNlIGlmICggbGVuZ3RoQ0EgPCBaRVJPX0VQU0lMT04gKSB7XG5cblx0XHRcdHRoaXMuaXNEZWdlbmVyYXRlSW50b1NlZ21lbnQgPSB0cnVlO1xuXHRcdFx0dGhpcy5kZWdlbmVyYXRlU2VnbWVudC5zdGFydC5jb3B5KCBjICk7XG5cdFx0XHR0aGlzLmRlZ2VuZXJhdGVTZWdtZW50LmVuZC5jb3B5KCBiICk7XG5cblx0XHR9XG5cblx0XHR0aGlzLnBsYW5lLnNldEZyb21Ob3JtYWxBbmRDb3BsYW5hclBvaW50KCBheGlzMCwgYSApO1xuXG5cdFx0dGhpcy5uZWVkc1VwZGF0ZSA9IGZhbHNlO1xuXG5cdH1cblxufVxuXG4vKipcbiAqIFJldHVybnMgdGhlIGRpc3RhbmNlIHRvIHRoZSBwcm92aWRlZCBsaW5lIHNlZ21lbnQuIGB0YXJnZXQxYCBhbmQgYHRhcmdldDJgIGFyZSBzZXQgdG8gdGhlXG4gKiBjbG9zZXN0IHBvaW50cyBvbiB0aGUgdHJpYW5nbGUgYW5kIHNlZ21lbnQgcmVzcGVjdGl2ZWx5LlxuICogQGZ1bmN0aW9uXG4gKiBAcGFyYW0ge0xpbmUzfSBzZWdtZW50XG4gKiBAcGFyYW0ge1ZlY3RvcjN9IFt0YXJnZXQxXVxuICogQHBhcmFtIHtWZWN0b3IzfSBbdGFyZ2V0Ml1cbiAqIEByZXR1cm5zIHtudW1iZXJ9XG4gKi9cbkV4dGVuZGVkVHJpYW5nbGUucHJvdG90eXBlLmNsb3Nlc3RQb2ludFRvU2VnbWVudCA9ICggZnVuY3Rpb24gKCkge1xuXG5cdGNvbnN0IHBvaW50MSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCBwb2ludDIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgZWRnZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTGluZTMoKTtcblxuXHRyZXR1cm4gZnVuY3Rpb24gZGlzdGFuY2VUb1NlZ21lbnQoIHNlZ21lbnQsIHRhcmdldDEgPSBudWxsLCB0YXJnZXQyID0gbnVsbCApIHtcblxuXHRcdGlmICggdGhpcy5uZWVkc1VwZGF0ZSApIHtcblxuXHRcdFx0dGhpcy51cGRhdGUoKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IHsgc3RhcnQsIGVuZCB9ID0gc2VnbWVudDtcblx0XHRjb25zdCBwb2ludHMgPSB0aGlzLnBvaW50cztcblx0XHRsZXQgZGlzdFNxO1xuXHRcdGxldCBjbG9zZXN0RGlzdGFuY2VTcSA9IEluZmluaXR5O1xuXG5cdFx0Y29uc3Qgc3RhcnREaXN0ID0gdGhpcy5wbGFuZS5kaXN0YW5jZVRvUG9pbnQoIHN0YXJ0ICk7XG5cdFx0Y29uc3QgZW5kRGlzdCA9IHRoaXMucGxhbmUuZGlzdGFuY2VUb1BvaW50KCBlbmQgKTtcblx0XHRpZiAoXG5cdFx0XHRzdGFydERpc3QgKiBlbmREaXN0IDwgMCAmJlxuXHRcdFx0dGhpcy5wbGFuZS5pbnRlcnNlY3RMaW5lKCBzZWdtZW50LCBwb2ludDEgKSAhPT0gbnVsbCAmJlxuXHRcdFx0dGhpcy5jb250YWluc1BvaW50KCBwb2ludDEgKVxuXHRcdCkge1xuXG5cdFx0XHRpZiAoIHRhcmdldDEgKSB0YXJnZXQxLmNvcHkoIHBvaW50MSApO1xuXHRcdFx0aWYgKCB0YXJnZXQyICkgdGFyZ2V0Mi5jb3B5KCBwb2ludDEgKTtcblx0XHRcdHJldHVybiAwO1xuXG5cdFx0fVxuXG5cdFx0Ly8gY2hlY2sgdGhlIHRyaWFuZ2xlIGVkZ2VzXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0Y29uc3QgbmV4dGkgPSAoIGkgKyAxICkgJSAzO1xuXHRcdFx0ZWRnZS5zdGFydC5jb3B5KCBwb2ludHNbIGkgXSApO1xuXHRcdFx0ZWRnZS5lbmQuY29weSggcG9pbnRzWyBuZXh0aSBdICk7XG5cblx0XHRcdGNsb3Nlc3RQb2ludHNTZWdtZW50VG9TZWdtZW50KCBlZGdlLCBzZWdtZW50LCBwb2ludDEsIHBvaW50MiApO1xuXG5cdFx0XHRkaXN0U3EgPSBwb2ludDEuZGlzdGFuY2VUb1NxdWFyZWQoIHBvaW50MiApO1xuXHRcdFx0aWYgKCBkaXN0U3EgPCBjbG9zZXN0RGlzdGFuY2VTcSApIHtcblxuXHRcdFx0XHRjbG9zZXN0RGlzdGFuY2VTcSA9IGRpc3RTcTtcblx0XHRcdFx0aWYgKCB0YXJnZXQxICkgdGFyZ2V0MS5jb3B5KCBwb2ludDEgKTtcblx0XHRcdFx0aWYgKCB0YXJnZXQyICkgdGFyZ2V0Mi5jb3B5KCBwb2ludDIgKTtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Ly8gY2hlY2sgZW5kIHBvaW50c1xuXHRcdHRoaXMuY2xvc2VzdFBvaW50VG9Qb2ludCggc3RhcnQsIHBvaW50MSApO1xuXHRcdGRpc3RTcSA9IHN0YXJ0LmRpc3RhbmNlVG9TcXVhcmVkKCBwb2ludDEgKTtcblx0XHRpZiAoIGRpc3RTcSA8IGNsb3Nlc3REaXN0YW5jZVNxICkge1xuXG5cdFx0XHRjbG9zZXN0RGlzdGFuY2VTcSA9IGRpc3RTcTtcblx0XHRcdGlmICggdGFyZ2V0MSApIHRhcmdldDEuY29weSggcG9pbnQxICk7XG5cdFx0XHRpZiAoIHRhcmdldDIgKSB0YXJnZXQyLmNvcHkoIHN0YXJ0ICk7XG5cblx0XHR9XG5cblx0XHR0aGlzLmNsb3Nlc3RQb2ludFRvUG9pbnQoIGVuZCwgcG9pbnQxICk7XG5cdFx0ZGlzdFNxID0gZW5kLmRpc3RhbmNlVG9TcXVhcmVkKCBwb2ludDEgKTtcblx0XHRpZiAoIGRpc3RTcSA8IGNsb3Nlc3REaXN0YW5jZVNxICkge1xuXG5cdFx0XHRjbG9zZXN0RGlzdGFuY2VTcSA9IGRpc3RTcTtcblx0XHRcdGlmICggdGFyZ2V0MSApIHRhcmdldDEuY29weSggcG9pbnQxICk7XG5cdFx0XHRpZiAoIHRhcmdldDIgKSB0YXJnZXQyLmNvcHkoIGVuZCApO1xuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIE1hdGguc3FydCggY2xvc2VzdERpc3RhbmNlU3EgKTtcblxuXHR9O1xuXG59ICkoKTtcblxuLyoqXG4gKiBSZXR1cm5zIHdoZXRoZXIgdGhlIHRyaWFuZ2xlcyBpbnRlcnNlY3QuIGB0YXJnZXRgIGlzIHNldCB0byB0aGUgbGluZSBzZWdtZW50IHJlcHJlc2VudGluZ1xuICogdGhlIGludGVyc2VjdGlvbi5cbiAqIEBmdW5jdGlvblxuICogQHBhcmFtIHtUcmlhbmdsZX0gb3RoZXJcbiAqIEBwYXJhbSB7TGluZTN9IFt0YXJnZXRdXG4gKiBAcGFyYW0ge2Jvb2xlYW59IFtzdXBwcmVzc0xvZz1mYWxzZV1cbiAqIEByZXR1cm5zIHtib29sZWFufVxuICovXG5FeHRlbmRlZFRyaWFuZ2xlLnByb3RvdHlwZS5pbnRlcnNlY3RzVHJpYW5nbGUgPSAoIGZ1bmN0aW9uICgpIHtcblxuXHRjb25zdCBzYVRyaTIgPSAvKiBAX19QVVJFX18gKi8gbmV3IEV4dGVuZGVkVHJpYW5nbGUoKTtcblx0Y29uc3QgY2FjaGVkU2F0Qm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXBhcmF0aW5nQXhpc0JvdW5kcygpO1xuXHRjb25zdCBjYWNoZWRTYXRCb3VuZHMyID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXBhcmF0aW5nQXhpc0JvdW5kcygpO1xuXHRjb25zdCB0bXBWZWMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgZGlyMSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCBkaXIyID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdGNvbnN0IHRlbXBEaXIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgZWRnZTEgPSAvKiBAX19QVVJFX18gKi8gbmV3IExpbmUzKCk7XG5cdGNvbnN0IGVkZ2UyID0gLyogQF9fUFVSRV9fICovIG5ldyBMaW5lMygpO1xuXHRjb25zdCB0ZW1wUG9pbnQgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgYm91bmRzMSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMigpO1xuXHRjb25zdCBib3VuZHMyID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IyKCk7XG5cblx0ZnVuY3Rpb24gY29wbGFuYXJJbnRlcnNlY3RzVHJpYW5nbGUoIHNlbGYsIG90aGVyLCB0YXJnZXQsIHN1cHByZXNzTG9nICkge1xuXG5cdFx0Ly8gUGVyZm9ybSBzZXBhcmF0aW5nIGF4aXMgaW50ZXJzZWN0aW9uIHRlc3Qgb25seSBmb3IgY29wbGFuYXIgdHJpYW5nbGVzXG5cdFx0Ly8gVGhlcmUgc2hvdWxkIGJlIGF0IGxlYXN0IG9uZSBub24tZGVnZW5lcmF0ZSB0cmlhbmdsZSB3aGVuIGNhbGxpbmcgdGhpc1xuXHRcdC8vIE90aGVyd2lzZSB3ZSB3b24ndCBrbm93IHRoZSBwbGFuZSBub3JtYWxcblx0XHRjb25zdCBwbGFuZU5vcm1hbCA9IHRtcFZlYztcblx0XHRpZiAoICEgc2VsZi5pc0RlZ2VuZXJhdGVJbnRvUG9pbnQgJiYgISBzZWxmLmlzRGVnZW5lcmF0ZUludG9TZWdtZW50ICkge1xuXG5cdFx0XHRwbGFuZU5vcm1hbC5jb3B5KCBzZWxmLnBsYW5lLm5vcm1hbCApO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0cGxhbmVOb3JtYWwuY29weSggb3RoZXIucGxhbmUubm9ybWFsICk7XG5cblx0XHR9XG5cblx0XHRjb25zdCBzYXRCb3VuZHMxID0gc2VsZi5zYXRCb3VuZHM7XG5cdFx0Y29uc3Qgc2F0QXhlczEgPSBzZWxmLnNhdEF4ZXM7XG5cdFx0Zm9yICggbGV0IGkgPSAxOyBpIDwgNDsgaSArKyApIHtcblxuXHRcdFx0Y29uc3Qgc2IgPSBzYXRCb3VuZHMxWyBpIF07XG5cdFx0XHRjb25zdCBzYSA9IHNhdEF4ZXMxWyBpIF07XG5cdFx0XHRjYWNoZWRTYXRCb3VuZHMuc2V0RnJvbVBvaW50cyggc2EsIG90aGVyLnBvaW50cyApO1xuXHRcdFx0aWYgKCBzYi5pc1NlcGFyYXRlZCggY2FjaGVkU2F0Qm91bmRzICkgKSByZXR1cm4gZmFsc2U7XG5cblx0XHRcdHRlbXBEaXIuY29weSggcGxhbmVOb3JtYWwgKS5jcm9zcyggc2EgKTtcblx0XHRcdGNhY2hlZFNhdEJvdW5kcy5zZXRGcm9tUG9pbnRzKCB0ZW1wRGlyLCBzZWxmLnBvaW50cyApO1xuXHRcdFx0Y2FjaGVkU2F0Qm91bmRzMi5zZXRGcm9tUG9pbnRzKCB0ZW1wRGlyLCBvdGhlci5wb2ludHMgKTtcblx0XHRcdGlmICggY2FjaGVkU2F0Qm91bmRzLmlzU2VwYXJhdGVkKCBjYWNoZWRTYXRCb3VuZHMyICkgKSByZXR1cm4gZmFsc2U7XG5cblx0XHR9XG5cblx0XHRjb25zdCBzYXRCb3VuZHMyID0gb3RoZXIuc2F0Qm91bmRzO1xuXHRcdGNvbnN0IHNhdEF4ZXMyID0gb3RoZXIuc2F0QXhlcztcblx0XHRmb3IgKCBsZXQgaSA9IDE7IGkgPCA0OyBpICsrICkge1xuXG5cdFx0XHRjb25zdCBzYiA9IHNhdEJvdW5kczJbIGkgXTtcblx0XHRcdGNvbnN0IHNhID0gc2F0QXhlczJbIGkgXTtcblx0XHRcdGNhY2hlZFNhdEJvdW5kcy5zZXRGcm9tUG9pbnRzKCBzYSwgc2VsZi5wb2ludHMgKTtcblx0XHRcdGlmICggc2IuaXNTZXBhcmF0ZWQoIGNhY2hlZFNhdEJvdW5kcyApICkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0XHR0ZW1wRGlyLmNyb3NzVmVjdG9ycyggcGxhbmVOb3JtYWwsIHNhICk7XG5cdFx0XHRjYWNoZWRTYXRCb3VuZHMuc2V0RnJvbVBvaW50cyggdGVtcERpciwgc2VsZi5wb2ludHMgKTtcblx0XHRcdGNhY2hlZFNhdEJvdW5kczIuc2V0RnJvbVBvaW50cyggdGVtcERpciwgb3RoZXIucG9pbnRzICk7XG5cdFx0XHRpZiAoIGNhY2hlZFNhdEJvdW5kcy5pc1NlcGFyYXRlZCggY2FjaGVkU2F0Qm91bmRzMiApICkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCB0YXJnZXQgKSB7XG5cblx0XHRcdC8vIFRPRE8gZmluZCB0d28gcG9pbnRzIHRoYXQgaW50ZXJzZWN0IG9uIHRoZSBlZGdlcyBhbmQgbWFrZSB0aGF0IHRoZSByZXN1bHRcblx0XHRcdGlmICggISBzdXBwcmVzc0xvZyApIHtcblxuXHRcdFx0XHRjb25zb2xlLndhcm4oICdFeHRlbmRlZFRyaWFuZ2xlLmludGVyc2VjdHNUcmlhbmdsZTogVHJpYW5nbGVzIGFyZSBjb3BsYW5hciB3aGljaCBkb2VzIG5vdCBzdXBwb3J0IGFuIG91dHB1dCBlZGdlLiBTZXR0aW5nIGVkZ2UgdG8gMCwgMCwgMC4nICk7XG5cblx0XHRcdH1cblxuXHRcdFx0dGFyZ2V0LnN0YXJ0LnNldCggMCwgMCwgMCApO1xuXHRcdFx0dGFyZ2V0LmVuZC5zZXQoIDAsIDAsIDAgKTtcblxuXHRcdH1cblxuXHRcdHJldHVybiB0cnVlO1xuXG5cdH1cblxuXHRmdW5jdGlvbiBmaW5kU2luZ2xlQm91bmRzKCBhLCBiLCBjLCBhUHJvaiwgYlByb2osIGNQcm9qLCBhRGlzdCwgYkRpc3QsIGNEaXN0LCBib3VuZHMsIGVkZ2UgKSB7XG5cblx0XHRsZXQgdCA9IGFEaXN0IC8gKCBhRGlzdCAtIGJEaXN0ICk7XG5cdFx0Ym91bmRzLnggPSBhUHJvaiArICggYlByb2ogLSBhUHJvaiApICogdDtcblx0XHRlZGdlLnN0YXJ0LnN1YlZlY3RvcnMoIGIsIGEgKS5tdWx0aXBseVNjYWxhciggdCApLmFkZCggYSApO1xuXG5cdFx0dCA9IGFEaXN0IC8gKCBhRGlzdCAtIGNEaXN0ICk7XG5cdFx0Ym91bmRzLnkgPSBhUHJvaiArICggY1Byb2ogLSBhUHJvaiApICogdDtcblx0XHRlZGdlLmVuZC5zdWJWZWN0b3JzKCBjLCBhICkubXVsdGlwbHlTY2FsYXIoIHQgKS5hZGQoIGEgKTtcblxuXHR9XG5cblx0LyoqXG5cdCAqIENhbGN1bGF0ZXMgaW50ZXJzZWN0aW9uIHNlZ21lbnQgb2YgYSB0cmlhbmdsZSB3aXRoIGludGVyc2VjdGlvbiBsaW5lLlxuXHQgKiBJbnRlcnNlY3Rpb24gbGluZSBpcyBzbmFwcGVkIHRvIGl0cyBiaWdnZXN0IGNvbXBvbmVudC5cblx0ICogQW5kIHRyaWFuZ2xlIHBvaW50cyBhcmUgcGFzc2VkIGFzIGEgcHJvamVjdGlvbiBvbiB0aGF0IGNvbXBvbmVudC5cblx0ICogQHJldHVybnMge2Jvb2xlYW59IHdoZXRoZXIgdGhpcyBpcyBhIGNvcGxhbmFyIGNhc2Ugb3Igbm90XG5cdCAqL1xuXHRmdW5jdGlvbiBmaW5kSW50ZXJzZWN0aW9uTGluZUJvdW5kcyggc2VsZiwgYVByb2osIGJQcm9qLCBjUHJvaiwgYWJEaXN0LCBhY0Rpc3QsIGFEaXN0LCBiRGlzdCwgY0Rpc3QsIGJvdW5kcywgZWRnZSApIHtcblxuXHRcdGlmICggYWJEaXN0ID4gMCApIHtcblxuXHRcdFx0Ly8gdGhlbiBiY0Rpc3QgPCAwXG5cdFx0XHRmaW5kU2luZ2xlQm91bmRzKCBzZWxmLmMsIHNlbGYuYSwgc2VsZi5iLCBjUHJvaiwgYVByb2osIGJQcm9qLCBjRGlzdCwgYURpc3QsIGJEaXN0LCBib3VuZHMsIGVkZ2UgKTtcblxuXHRcdH0gZWxzZSBpZiAoIGFjRGlzdCA+IDAgKSB7XG5cblx0XHRcdGZpbmRTaW5nbGVCb3VuZHMoIHNlbGYuYiwgc2VsZi5hLCBzZWxmLmMsIGJQcm9qLCBhUHJvaiwgY1Byb2osIGJEaXN0LCBhRGlzdCwgY0Rpc3QsIGJvdW5kcywgZWRnZSApO1xuXG5cdFx0fSBlbHNlIGlmICggYkRpc3QgKiBjRGlzdCA+IDAgfHwgYURpc3QgIT0gMCApIHtcblxuXHRcdFx0ZmluZFNpbmdsZUJvdW5kcyggc2VsZi5hLCBzZWxmLmIsIHNlbGYuYywgYVByb2osIGJQcm9qLCBjUHJvaiwgYURpc3QsIGJEaXN0LCBjRGlzdCwgYm91bmRzLCBlZGdlICk7XG5cblx0XHR9IGVsc2UgaWYgKCBiRGlzdCAhPSAwICkge1xuXG5cdFx0XHRmaW5kU2luZ2xlQm91bmRzKCBzZWxmLmIsIHNlbGYuYSwgc2VsZi5jLCBiUHJvaiwgYVByb2osIGNQcm9qLCBiRGlzdCwgYURpc3QsIGNEaXN0LCBib3VuZHMsIGVkZ2UgKTtcblxuXHRcdH0gZWxzZSBpZiAoIGNEaXN0ICE9IDAgKSB7XG5cblx0XHRcdGZpbmRTaW5nbGVCb3VuZHMoIHNlbGYuYywgc2VsZi5hLCBzZWxmLmIsIGNQcm9qLCBhUHJvaiwgYlByb2osIGNEaXN0LCBhRGlzdCwgYkRpc3QsIGJvdW5kcywgZWRnZSApO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gZmFsc2U7XG5cblx0fVxuXG5cdGZ1bmN0aW9uIGludGVyc2VjdFRyaWFuZ2xlU2VnbWVudCggdHJpYW5nbGUsIGRlZ2VuZXJhdGVUcmlhbmdsZSwgdGFyZ2V0LCBzdXBwcmVzc0xvZyApIHtcblxuXHRcdGNvbnN0IHNlZ21lbnQgPSBkZWdlbmVyYXRlVHJpYW5nbGUuZGVnZW5lcmF0ZVNlZ21lbnQ7XG5cdFx0Y29uc3Qgc3RhcnREaXN0ID0gdHJpYW5nbGUucGxhbmUuZGlzdGFuY2VUb1BvaW50KCBzZWdtZW50LnN0YXJ0ICk7XG5cdFx0Y29uc3QgZW5kRGlzdCA9IHRyaWFuZ2xlLnBsYW5lLmRpc3RhbmNlVG9Qb2ludCggc2VnbWVudC5lbmQgKTtcblx0XHRpZiAoIGlzTmVhclplcm8oIHN0YXJ0RGlzdCApICkge1xuXG5cdFx0XHRpZiAoIGlzTmVhclplcm8oIGVuZERpc3QgKSApIHtcblxuXHRcdFx0XHRyZXR1cm4gY29wbGFuYXJJbnRlcnNlY3RzVHJpYW5nbGUoIHRyaWFuZ2xlLCBkZWdlbmVyYXRlVHJpYW5nbGUsIHRhcmdldCwgc3VwcHJlc3NMb2cgKTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHQvLyBJcyB0aGlzIGZpbmUgdG8gbW9kaWZ5IHRhcmdldCBldmVuIGlmIHRoZXJlIG1pZ2h0IGJlIG5vIGludGVyc2VjdGlvbj9cblx0XHRcdFx0aWYgKCB0YXJnZXQgKSB7XG5cblx0XHRcdFx0XHR0YXJnZXQuc3RhcnQuY29weSggc2VnbWVudC5zdGFydCApO1xuXHRcdFx0XHRcdHRhcmdldC5lbmQuY29weSggc2VnbWVudC5zdGFydCApO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRyZXR1cm4gdHJpYW5nbGUuY29udGFpbnNQb2ludCggc2VnbWVudC5zdGFydCApO1xuXG5cdFx0XHR9XG5cblx0XHR9IGVsc2UgaWYgKCBpc05lYXJaZXJvKCBlbmREaXN0ICkgKSB7XG5cblx0XHRcdGlmICggdGFyZ2V0ICkge1xuXG5cdFx0XHRcdHRhcmdldC5zdGFydC5jb3B5KCBzZWdtZW50LmVuZCApO1xuXHRcdFx0XHR0YXJnZXQuZW5kLmNvcHkoIHNlZ21lbnQuZW5kICk7XG5cblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHRyaWFuZ2xlLmNvbnRhaW5zUG9pbnQoIHNlZ21lbnQuZW5kICk7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRpZiAoIHRyaWFuZ2xlLnBsYW5lLmludGVyc2VjdExpbmUoIHNlZ21lbnQsIHRtcFZlYyApICE9IG51bGwgKSB7XG5cblx0XHRcdFx0aWYgKCB0YXJnZXQgKSB7XG5cblx0XHRcdFx0XHR0YXJnZXQuc3RhcnQuY29weSggdG1wVmVjICk7XG5cdFx0XHRcdFx0dGFyZ2V0LmVuZC5jb3B5KCB0bXBWZWMgKTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0cmV0dXJuIHRyaWFuZ2xlLmNvbnRhaW5zUG9pbnQoIHRtcFZlYyApO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdH1cblxuXHRmdW5jdGlvbiBpbnRlcnNlY3RUcmlhbmdsZVBvaW50KCB0cmlhbmdsZSwgZGVnZW5lcmF0ZVRyaWFuZ2xlLCB0YXJnZXQgKSB7XG5cblx0XHRjb25zdCBwb2ludCA9IGRlZ2VuZXJhdGVUcmlhbmdsZS5hO1xuXG5cdFx0aWYgKCBpc05lYXJaZXJvKCB0cmlhbmdsZS5wbGFuZS5kaXN0YW5jZVRvUG9pbnQoIHBvaW50ICkgKSAmJiB0cmlhbmdsZS5jb250YWluc1BvaW50KCBwb2ludCApICkge1xuXG5cdFx0XHRpZiAoIHRhcmdldCApIHtcblxuXHRcdFx0XHR0YXJnZXQuc3RhcnQuY29weSggcG9pbnQgKTtcblx0XHRcdFx0dGFyZ2V0LmVuZC5jb3B5KCBwb2ludCApO1xuXG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0fVxuXG5cdH1cblxuXHRmdW5jdGlvbiBpbnRlcnNlY3RTZWdtZW50UG9pbnQoIHNlZ21lbnRUcmksIHBvaW50VHJpLCB0YXJnZXQgKSB7XG5cblx0XHRjb25zdCBzZWdtZW50ID0gc2VnbWVudFRyaS5kZWdlbmVyYXRlU2VnbWVudDtcblx0XHRjb25zdCBwb2ludCA9IHBvaW50VHJpLmE7XG5cblx0XHRzZWdtZW50LmNsb3Nlc3RQb2ludFRvUG9pbnQoIHBvaW50LCB0cnVlLCB0bXBWZWMgKTtcblxuXHRcdGlmICggcG9pbnQuZGlzdGFuY2VUb1NxdWFyZWQoIHRtcFZlYyApIDwgWkVST19FUFNJTE9OX1NRUiApIHtcblxuXHRcdFx0aWYgKCB0YXJnZXQgKSB7XG5cblx0XHRcdFx0dGFyZ2V0LnN0YXJ0LmNvcHkoIHBvaW50ICk7XG5cdFx0XHRcdHRhcmdldC5lbmQuY29weSggcG9pbnQgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHR9XG5cblx0ZnVuY3Rpb24gaGFuZGxlRGVnZW5lcmF0ZUNhc2VzKCBzZWxmLCBvdGhlciwgdGFyZ2V0LCBzdXBwcmVzc0xvZyApIHtcblxuXHRcdGlmICggc2VsZi5pc0RlZ2VuZXJhdGVJbnRvU2VnbWVudCApIHtcblxuXHRcdFx0aWYgKCBvdGhlci5pc0RlZ2VuZXJhdGVJbnRvU2VnbWVudCApIHtcblxuXHRcdFx0XHQvLyBUT0RPOiByZXBsYWNlIHdpdGggTGluZS5kaXN0YW5jZVNxVG9MaW5lMyBhZnRlciByMTc5XG5cdFx0XHRcdGNvbnN0IHNlZ21lbnQxID0gc2VsZi5kZWdlbmVyYXRlU2VnbWVudDtcblx0XHRcdFx0Y29uc3Qgc2VnbWVudDIgPSBvdGhlci5kZWdlbmVyYXRlU2VnbWVudDtcblx0XHRcdFx0Y29uc3QgZGVsdGExID0gZGlyMTtcblx0XHRcdFx0Y29uc3QgZGVsdGEyID0gZGlyMjtcblx0XHRcdFx0c2VnbWVudDEuZGVsdGEoIGRlbHRhMSApO1xuXHRcdFx0XHRzZWdtZW50Mi5kZWx0YSggZGVsdGEyICk7XG5cdFx0XHRcdGNvbnN0IHN0YXJ0RGVsdGEgPSB0bXBWZWMuc3ViVmVjdG9ycyggc2VnbWVudDIuc3RhcnQsIHNlZ21lbnQxLnN0YXJ0ICk7XG5cblx0XHRcdFx0Y29uc3QgZGVub20gPSBkZWx0YTEueCAqIGRlbHRhMi55IC0gZGVsdGExLnkgKiBkZWx0YTIueDtcblx0XHRcdFx0aWYgKCBpc05lYXJaZXJvKCBkZW5vbSApICkge1xuXG5cdFx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjb25zdCB0ID0gKCBzdGFydERlbHRhLnggKiBkZWx0YTIueSAtIHN0YXJ0RGVsdGEueSAqIGRlbHRhMi54ICkgLyBkZW5vbTtcblx0XHRcdFx0Y29uc3QgdSA9IC0gKCBkZWx0YTEueCAqIHN0YXJ0RGVsdGEueSAtIGRlbHRhMS55ICogc3RhcnREZWx0YS54ICkgLyBkZW5vbTtcblxuXHRcdFx0XHRpZiAoIHQgPCAwIHx8IHQgPiAxIHx8IHUgPCAwIHx8IHUgPiAxICkge1xuXG5cdFx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjb25zdCB6MSA9IHNlZ21lbnQxLnN0YXJ0LnogKyBkZWx0YTEueiAqIHQ7XG5cdFx0XHRcdGNvbnN0IHoyID0gc2VnbWVudDIuc3RhcnQueiArIGRlbHRhMi56ICogdTtcblxuXHRcdFx0XHRpZiAoIGlzTmVhclplcm8oIHoxIC0gejIgKSApIHtcblxuXHRcdFx0XHRcdGlmICggdGFyZ2V0ICkge1xuXG5cdFx0XHRcdFx0XHR0YXJnZXQuc3RhcnQuY29weSggc2VnbWVudDEuc3RhcnQgKS5hZGRTY2FsZWRWZWN0b3IoIGRlbHRhMSwgdCApO1xuXHRcdFx0XHRcdFx0dGFyZ2V0LmVuZC5jb3B5KCBzZWdtZW50MS5zdGFydCApLmFkZFNjYWxlZFZlY3RvciggZGVsdGExLCB0ICk7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fSBlbHNlIGlmICggb3RoZXIuaXNEZWdlbmVyYXRlSW50b1BvaW50ICkge1xuXG5cdFx0XHRcdHJldHVybiBpbnRlcnNlY3RTZWdtZW50UG9pbnQoIHNlbGYsIG90aGVyLCB0YXJnZXQgKTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRyZXR1cm4gaW50ZXJzZWN0VHJpYW5nbGVTZWdtZW50KCBvdGhlciwgc2VsZiwgdGFyZ2V0LCBzdXBwcmVzc0xvZyApO1xuXG5cdFx0XHR9XG5cblx0XHR9IGVsc2UgaWYgKCBzZWxmLmlzRGVnZW5lcmF0ZUludG9Qb2ludCApIHtcblxuXHRcdFx0aWYgKCBvdGhlci5pc0RlZ2VuZXJhdGVJbnRvUG9pbnQgKSB7XG5cblx0XHRcdFx0aWYgKCBvdGhlci5hLmRpc3RhbmNlVG9TcXVhcmVkKCBzZWxmLmEgKSA8IFpFUk9fRVBTSUxPTl9TUVIgKSB7XG5cblx0XHRcdFx0XHRpZiAoIHRhcmdldCApIHtcblxuXHRcdFx0XHRcdFx0dGFyZ2V0LnN0YXJ0LmNvcHkoIHNlbGYuYSApO1xuXHRcdFx0XHRcdFx0dGFyZ2V0LmVuZC5jb3B5KCBzZWxmLmEgKTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9IGVsc2UgaWYgKCBvdGhlci5pc0RlZ2VuZXJhdGVJbnRvU2VnbWVudCApIHtcblxuXHRcdFx0XHRyZXR1cm4gaW50ZXJzZWN0U2VnbWVudFBvaW50KCBvdGhlciwgc2VsZiwgdGFyZ2V0ICk7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0cmV0dXJuIGludGVyc2VjdFRyaWFuZ2xlUG9pbnQoIG90aGVyLCBzZWxmLCB0YXJnZXQgKTtcblxuXHRcdFx0fVxuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0aWYgKCBvdGhlci5pc0RlZ2VuZXJhdGVJbnRvUG9pbnQgKSB7XG5cblx0XHRcdFx0cmV0dXJuIGludGVyc2VjdFRyaWFuZ2xlUG9pbnQoIHNlbGYsIG90aGVyLCB0YXJnZXQgKTtcblxuXHRcdFx0fSBlbHNlIGlmICggb3RoZXIuaXNEZWdlbmVyYXRlSW50b1NlZ21lbnQgKSB7XG5cblx0XHRcdFx0cmV0dXJuIGludGVyc2VjdFRyaWFuZ2xlU2VnbWVudCggc2VsZiwgb3RoZXIsIHRhcmdldCwgc3VwcHJlc3NMb2cgKTtcblxuXHRcdFx0fSAvKiBlbHNlIHRoaXMgaXMgYSBnZW5lcmFsIHRyaWFuZ2xlLXRyYWluZ2xlIGNhc2UsIHNvIHJldHVybiB1bmRlZmluZWQgKi9cblxuXHRcdH1cblxuXHR9XG5cblx0LyogVE9ETzogSWYgdGhlIHRyaWFuZ2xlcyBhcmUgY29wbGFuYXIgYW5kIGludGVyc2VjdGluZyB0aGUgdGFyZ2V0IGlzIG5vbnNlbnNpY2FsLiBJdCBzaG91bGQgYXQgbGVhc3Rcblx0ICogYmUgYSBsaW5lIGNvbnRhaW5lZCBieSBib3RoIHRyaWFuZ2xlcyBpZiBub3QgYSBkaWZmZXJlbnQgc3BlY2lhbCBjYXNlIHNvbWVob3cgcmVwcmVzZW50ZWQgaW4gdGhlIHJldHVybiByZXN1bHQuXG5cdCAqXG5cdCAqIEdlbmVyYWwgdHJpYW5nbGUgaW50ZXJzZWN0aW9uIGNvZGUgaXMgYmFzZWQgb24gTW9sbGVyJ3MgYWxnb3JpdGhtIGZyb20gaGVyZTogaHR0cHM6Ly93ZWIuc3RhbmZvcmQuZWR1L2NsYXNzL2NzMjc3L3Jlc291cmNlcy9wYXBlcnMvTW9sbGVyMTk5N2IucGRmXG5cdCAqIFJlZmVyZW5jZSBpbXBsZW1lbnRhdGlvbiBmcm9tIGhlcmU6IGh0dHBzOi8vZ2l0aHViLmNvbS9lcmljaDY2Ni9qZ3QtY29kZS9ibG9iL21hc3Rlci9Wb2x1bWVfMDgvTnVtYmVyXzEvU2hlbjIwMDMvdHJpX3RyaV90ZXN0L2luY2x1ZGUvTW9sbGVyOTcuYyNMNTcwXG5cdCAqIEFsbCBkZWdlbmVyYWNpZXMgYXJlIGhhbmRsZWQgYmVmb3JlIHRoZSBnZW5lcmFsIGFsZ29yaXRobS5cblx0ICogQ29wbGFuYXIgY2hlY2sgaXMgZGlmZmVyZW50IGZyb20gTW9sbGVyJ3MgYW5kIGJhc2VkIG9uIFNBVCB0ZXN0cy5cblx0ICovXG5cdHJldHVybiBmdW5jdGlvbiBpbnRlcnNlY3RzVHJpYW5nbGUoIG90aGVyLCB0YXJnZXQgPSBudWxsLCBzdXBwcmVzc0xvZyA9IGZhbHNlICkge1xuXG5cdFx0aWYgKCB0aGlzLm5lZWRzVXBkYXRlICkge1xuXG5cdFx0XHR0aGlzLnVwZGF0ZSgpO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCAhIG90aGVyLmlzRXh0ZW5kZWRUcmlhbmdsZSApIHtcblxuXHRcdFx0c2FUcmkyLmNvcHkoIG90aGVyICk7XG5cdFx0XHRzYVRyaTIudXBkYXRlKCk7XG5cdFx0XHRvdGhlciA9IHNhVHJpMjtcblxuXHRcdH0gZWxzZSBpZiAoIG90aGVyLm5lZWRzVXBkYXRlICkge1xuXG5cdFx0XHRvdGhlci51cGRhdGUoKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IHJlcyA9IGhhbmRsZURlZ2VuZXJhdGVDYXNlcyggdGhpcywgb3RoZXIsIHRhcmdldCwgc3VwcHJlc3NMb2cgKTtcblx0XHRpZiAoIHJlcyAhPT0gdW5kZWZpbmVkICkge1xuXG5cdFx0XHRyZXR1cm4gcmVzO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3QgcGxhbmUxID0gdGhpcy5wbGFuZTtcblx0XHRjb25zdCBwbGFuZTIgPSBvdGhlci5wbGFuZTtcblxuXHRcdGxldCBhMURpc3QgPSBwbGFuZTIuZGlzdGFuY2VUb1BvaW50KCB0aGlzLmEgKTtcblx0XHRsZXQgYjFEaXN0ID0gcGxhbmUyLmRpc3RhbmNlVG9Qb2ludCggdGhpcy5iICk7XG5cdFx0bGV0IGMxRGlzdCA9IHBsYW5lMi5kaXN0YW5jZVRvUG9pbnQoIHRoaXMuYyApO1xuXG5cdFx0aWYgKCBpc05lYXJaZXJvKCBhMURpc3QgKSApXG5cdFx0XHRhMURpc3QgPSAwO1xuXG5cdFx0aWYgKCBpc05lYXJaZXJvKCBiMURpc3QgKSApXG5cdFx0XHRiMURpc3QgPSAwO1xuXG5cdFx0aWYgKCBpc05lYXJaZXJvKCBjMURpc3QgKSApXG5cdFx0XHRjMURpc3QgPSAwO1xuXG5cdFx0Y29uc3QgYTFiMURpc3QgPSBhMURpc3QgKiBiMURpc3Q7XG5cdFx0Y29uc3QgYTFjMURpc3QgPSBhMURpc3QgKiBjMURpc3Q7XG5cdFx0aWYgKCBhMWIxRGlzdCA+IDAgJiYgYTFjMURpc3QgPiAwICkge1xuXG5cdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHR9XG5cblx0XHRsZXQgYTJEaXN0ID0gcGxhbmUxLmRpc3RhbmNlVG9Qb2ludCggb3RoZXIuYSApO1xuXHRcdGxldCBiMkRpc3QgPSBwbGFuZTEuZGlzdGFuY2VUb1BvaW50KCBvdGhlci5iICk7XG5cdFx0bGV0IGMyRGlzdCA9IHBsYW5lMS5kaXN0YW5jZVRvUG9pbnQoIG90aGVyLmMgKTtcblxuXHRcdGlmICggaXNOZWFyWmVybyggYTJEaXN0ICkgKVxuXHRcdFx0YTJEaXN0ID0gMDtcblxuXHRcdGlmICggaXNOZWFyWmVybyggYjJEaXN0ICkgKVxuXHRcdFx0YjJEaXN0ID0gMDtcblxuXHRcdGlmICggaXNOZWFyWmVybyggYzJEaXN0ICkgKVxuXHRcdFx0YzJEaXN0ID0gMDtcblxuXHRcdGNvbnN0IGEyYjJEaXN0ID0gYTJEaXN0ICogYjJEaXN0O1xuXHRcdGNvbnN0IGEyYzJEaXN0ID0gYTJEaXN0ICogYzJEaXN0O1xuXHRcdGlmICggYTJiMkRpc3QgPiAwICYmIGEyYzJEaXN0ID4gMCApIHtcblxuXHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0fVxuXG5cdFx0ZGlyMS5jb3B5KCBwbGFuZTEubm9ybWFsICk7XG5cdFx0ZGlyMi5jb3B5KCBwbGFuZTIubm9ybWFsICk7XG5cdFx0Y29uc3QgaW50ZXJzZWN0aW9uTGluZSA9IGRpcjEuY3Jvc3MoIGRpcjIgKTtcblxuXHRcdGxldCBjb21wb25lbnRJbmRleCA9IDA7XG5cdFx0bGV0IG1heENvbXBvbmVudCA9IE1hdGguYWJzKCBpbnRlcnNlY3Rpb25MaW5lLnggKTtcblx0XHRjb25zdCBjb21wMSA9IE1hdGguYWJzKCBpbnRlcnNlY3Rpb25MaW5lLnkgKTtcblx0XHRpZiAoIGNvbXAxID4gbWF4Q29tcG9uZW50ICkge1xuXG5cdFx0XHRtYXhDb21wb25lbnQgPSBjb21wMTtcblx0XHRcdGNvbXBvbmVudEluZGV4ID0gMTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IGNvbXAyID0gTWF0aC5hYnMoIGludGVyc2VjdGlvbkxpbmUueiApO1xuXHRcdGlmICggY29tcDIgPiBtYXhDb21wb25lbnQgKSB7XG5cblx0XHRcdGNvbXBvbmVudEluZGV4ID0gMjtcblxuXHRcdH1cblxuXHRcdGNvbnN0IGtleSA9IGNvbXBvbmVudEtleXNbIGNvbXBvbmVudEluZGV4IF07XG5cdFx0Y29uc3QgYTFQcm9qID0gdGhpcy5hWyBrZXkgXTtcblx0XHRjb25zdCBiMVByb2ogPSB0aGlzLmJbIGtleSBdO1xuXHRcdGNvbnN0IGMxUHJvaiA9IHRoaXMuY1sga2V5IF07XG5cblx0XHRjb25zdCBhMlByb2ogPSBvdGhlci5hWyBrZXkgXTtcblx0XHRjb25zdCBiMlByb2ogPSBvdGhlci5iWyBrZXkgXTtcblx0XHRjb25zdCBjMlByb2ogPSBvdGhlci5jWyBrZXkgXTtcblxuXHRcdGlmICggZmluZEludGVyc2VjdGlvbkxpbmVCb3VuZHMoIHRoaXMsIGExUHJvaiwgYjFQcm9qLCBjMVByb2osIGExYjFEaXN0LCBhMWMxRGlzdCwgYTFEaXN0LCBiMURpc3QsIGMxRGlzdCwgYm91bmRzMSwgZWRnZTEgKSApIHtcblxuXHRcdFx0cmV0dXJuIGNvcGxhbmFySW50ZXJzZWN0c1RyaWFuZ2xlKCB0aGlzLCBvdGhlciwgdGFyZ2V0LCBzdXBwcmVzc0xvZyApO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCBmaW5kSW50ZXJzZWN0aW9uTGluZUJvdW5kcyggb3RoZXIsIGEyUHJvaiwgYjJQcm9qLCBjMlByb2osIGEyYjJEaXN0LCBhMmMyRGlzdCwgYTJEaXN0LCBiMkRpc3QsIGMyRGlzdCwgYm91bmRzMiwgZWRnZTIgKSApIHtcblxuXHRcdFx0cmV0dXJuIGNvcGxhbmFySW50ZXJzZWN0c1RyaWFuZ2xlKCB0aGlzLCBvdGhlciwgdGFyZ2V0LCBzdXBwcmVzc0xvZyApO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCBib3VuZHMxLnkgPCBib3VuZHMxLnggKSB7XG5cblx0XHRcdGNvbnN0IHRtcCA9IGJvdW5kczEueTtcblx0XHRcdGJvdW5kczEueSA9IGJvdW5kczEueDtcblx0XHRcdGJvdW5kczEueCA9IHRtcDtcblxuXHRcdFx0dGVtcFBvaW50LmNvcHkoIGVkZ2UxLnN0YXJ0ICk7XG5cdFx0XHRlZGdlMS5zdGFydC5jb3B5KCBlZGdlMS5lbmQgKTtcblx0XHRcdGVkZ2UxLmVuZC5jb3B5KCB0ZW1wUG9pbnQgKTtcblxuXHRcdH1cblxuXHRcdGlmICggYm91bmRzMi55IDwgYm91bmRzMi54ICkge1xuXG5cdFx0XHRjb25zdCB0bXAgPSBib3VuZHMyLnk7XG5cdFx0XHRib3VuZHMyLnkgPSBib3VuZHMyLng7XG5cdFx0XHRib3VuZHMyLnggPSB0bXA7XG5cblx0XHRcdHRlbXBQb2ludC5jb3B5KCBlZGdlMi5zdGFydCApO1xuXHRcdFx0ZWRnZTIuc3RhcnQuY29weSggZWRnZTIuZW5kICk7XG5cdFx0XHRlZGdlMi5lbmQuY29weSggdGVtcFBvaW50ICk7XG5cblx0XHR9XG5cblx0XHRpZiAoIGJvdW5kczEueSA8IGJvdW5kczIueCB8fCBib3VuZHMyLnkgPCBib3VuZHMxLnggKSB7XG5cblx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHRcdGlmICggdGFyZ2V0ICkge1xuXG5cdFx0XHRpZiAoIGJvdW5kczIueCA+IGJvdW5kczEueCApIHtcblxuXHRcdFx0XHR0YXJnZXQuc3RhcnQuY29weSggZWRnZTIuc3RhcnQgKTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHR0YXJnZXQuc3RhcnQuY29weSggZWRnZTEuc3RhcnQgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIGJvdW5kczIueSA8IGJvdW5kczEueSApIHtcblxuXHRcdFx0XHR0YXJnZXQuZW5kLmNvcHkoIGVkZ2UyLmVuZCApO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdHRhcmdldC5lbmQuY29weSggZWRnZTEuZW5kICk7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdHJldHVybiB0cnVlO1xuXG5cdH07XG5cbn0gKSgpO1xuXG5cbi8qKlxuICogUmV0dXJucyB0aGUgZGlzdGFuY2UgdG8gdGhlIHByb3ZpZGVkIHBvaW50LlxuICogQGZ1bmN0aW9uXG4gKiBAcGFyYW0ge1ZlY3RvcjN9IHBvaW50XG4gKiBAcmV0dXJucyB7bnVtYmVyfVxuICovXG5FeHRlbmRlZFRyaWFuZ2xlLnByb3RvdHlwZS5kaXN0YW5jZVRvUG9pbnQgPSAoIGZ1bmN0aW9uICgpIHtcblxuXHRjb25zdCB0YXJnZXQgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0cmV0dXJuIGZ1bmN0aW9uIGRpc3RhbmNlVG9Qb2ludCggcG9pbnQgKSB7XG5cblx0XHR0aGlzLmNsb3Nlc3RQb2ludFRvUG9pbnQoIHBvaW50LCB0YXJnZXQgKTtcblx0XHRyZXR1cm4gcG9pbnQuZGlzdGFuY2VUbyggdGFyZ2V0ICk7XG5cblx0fTtcblxufSApKCk7XG5cblxuLyoqXG4gKiBSZXR1cm5zIHRoZSBkaXN0YW5jZSB0byB0aGUgcHJvdmlkZWQgdHJpYW5nbGUuXG4gKiBAZnVuY3Rpb25cbiAqIEBwYXJhbSB7VHJpYW5nbGV9IG90aGVyXG4gKiBAcGFyYW0ge1ZlY3RvcjN9IFt0YXJnZXQxXVxuICogQHBhcmFtIHtWZWN0b3IzfSBbdGFyZ2V0Ml1cbiAqIEByZXR1cm5zIHtudW1iZXJ9XG4gKi9cbkV4dGVuZGVkVHJpYW5nbGUucHJvdG90eXBlLmRpc3RhbmNlVG9UcmlhbmdsZSA9ICggZnVuY3Rpb24gKCkge1xuXG5cdGNvbnN0IHBvaW50ID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdGNvbnN0IHBvaW50MiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCBjb3JuZXJGaWVsZHMgPSBbICdhJywgJ2InLCAnYycgXTtcblx0Y29uc3QgbGluZTEgPSAvKiBAX19QVVJFX18gKi8gbmV3IExpbmUzKCk7XG5cdGNvbnN0IGxpbmUyID0gLyogQF9fUFVSRV9fICovIG5ldyBMaW5lMygpO1xuXG5cdHJldHVybiBmdW5jdGlvbiBkaXN0YW5jZVRvVHJpYW5nbGUoIG90aGVyLCB0YXJnZXQxID0gbnVsbCwgdGFyZ2V0MiA9IG51bGwgKSB7XG5cblx0XHRjb25zdCBsaW5lVGFyZ2V0ID0gdGFyZ2V0MSB8fCB0YXJnZXQyID8gbGluZTEgOiBudWxsO1xuXHRcdC8vIGBpbnRlcnNlY3RzVHJpYW5nbGVgIHJldHVybnMgYSB6ZXJvLWxlbmd0aCBzZWdtZW50IGZvciBjb3BsYW5hclxuXHRcdC8vIGludGVyc2VjdGluZyB0cmlhbmdsZXMsIHdoaWNoIGlzIGZpbmUgZm9yIG91ciBwdXJwb3NlcyBoZXJlLiBXZVxuXHRcdC8vIGRvbid0IG5lZWQgdGhlIHNlZ21lbnQgaXRzZWxmIGluIHRoaXMgZnVuY3Rpb24uIFNvIHdlIGNhbiBzdXBwcmVzc1xuXHRcdC8vIHRoZSB3YXJuaW5nIGFib3V0IGNvcGxhbmFyIHRyaWFuZ2xlcy5cblx0XHRpZiAoIHRoaXMuaW50ZXJzZWN0c1RyaWFuZ2xlKCBvdGhlciwgbGluZVRhcmdldCwgdHJ1ZSApICkge1xuXG5cdFx0XHRpZiAoIHRhcmdldDEgfHwgdGFyZ2V0MiApIHtcblxuXHRcdFx0XHRpZiAoIHRhcmdldDEgKSBsaW5lVGFyZ2V0LmdldENlbnRlciggdGFyZ2V0MSApO1xuXHRcdFx0XHRpZiAoIHRhcmdldDIgKSBsaW5lVGFyZ2V0LmdldENlbnRlciggdGFyZ2V0MiApO1xuXG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiAwO1xuXG5cdFx0fVxuXG5cdFx0bGV0IGNsb3Nlc3REaXN0YW5jZVNxID0gSW5maW5pdHk7XG5cblx0XHQvLyBjaGVjayBhbGwgcG9pbnQgZGlzdGFuY2VzXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0bGV0IGRpc3Q7XG5cdFx0XHRjb25zdCBmaWVsZCA9IGNvcm5lckZpZWxkc1sgaSBdO1xuXHRcdFx0Y29uc3Qgb3RoZXJWZWMgPSBvdGhlclsgZmllbGQgXTtcblx0XHRcdHRoaXMuY2xvc2VzdFBvaW50VG9Qb2ludCggb3RoZXJWZWMsIHBvaW50ICk7XG5cblx0XHRcdGRpc3QgPSBvdGhlclZlYy5kaXN0YW5jZVRvU3F1YXJlZCggcG9pbnQgKTtcblxuXHRcdFx0aWYgKCBkaXN0IDwgY2xvc2VzdERpc3RhbmNlU3EgKSB7XG5cblx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlU3EgPSBkaXN0O1xuXHRcdFx0XHRpZiAoIHRhcmdldDEgKSB0YXJnZXQxLmNvcHkoIHBvaW50ICk7XG5cdFx0XHRcdGlmICggdGFyZ2V0MiApIHRhcmdldDIuY29weSggb3RoZXJWZWMgKTtcblxuXHRcdFx0fVxuXG5cblx0XHRcdGNvbnN0IHRoaXNWZWMgPSB0aGlzWyBmaWVsZCBdO1xuXHRcdFx0b3RoZXIuY2xvc2VzdFBvaW50VG9Qb2ludCggdGhpc1ZlYywgcG9pbnQgKTtcblxuXHRcdFx0ZGlzdCA9IHRoaXNWZWMuZGlzdGFuY2VUb1NxdWFyZWQoIHBvaW50ICk7XG5cblx0XHRcdGlmICggZGlzdCA8IGNsb3Nlc3REaXN0YW5jZVNxICkge1xuXG5cdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVNxID0gZGlzdDtcblx0XHRcdFx0aWYgKCB0YXJnZXQxICkgdGFyZ2V0MS5jb3B5KCB0aGlzVmVjICk7XG5cdFx0XHRcdGlmICggdGFyZ2V0MiApIHRhcmdldDIuY29weSggcG9pbnQgKTtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0Y29uc3QgZjExID0gY29ybmVyRmllbGRzWyBpIF07XG5cdFx0XHRjb25zdCBmMTIgPSBjb3JuZXJGaWVsZHNbICggaSArIDEgKSAlIDMgXTtcblx0XHRcdGxpbmUxLnNldCggdGhpc1sgZjExIF0sIHRoaXNbIGYxMiBdICk7XG5cdFx0XHRmb3IgKCBsZXQgaTIgPSAwOyBpMiA8IDM7IGkyICsrICkge1xuXG5cdFx0XHRcdGNvbnN0IGYyMSA9IGNvcm5lckZpZWxkc1sgaTIgXTtcblx0XHRcdFx0Y29uc3QgZjIyID0gY29ybmVyRmllbGRzWyAoIGkyICsgMSApICUgMyBdO1xuXHRcdFx0XHRsaW5lMi5zZXQoIG90aGVyWyBmMjEgXSwgb3RoZXJbIGYyMiBdICk7XG5cblx0XHRcdFx0Y2xvc2VzdFBvaW50c1NlZ21lbnRUb1NlZ21lbnQoIGxpbmUxLCBsaW5lMiwgcG9pbnQsIHBvaW50MiApO1xuXG5cdFx0XHRcdGNvbnN0IGRpc3QgPSBwb2ludC5kaXN0YW5jZVRvU3F1YXJlZCggcG9pbnQyICk7XG5cdFx0XHRcdGlmICggZGlzdCA8IGNsb3Nlc3REaXN0YW5jZVNxICkge1xuXG5cdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlU3EgPSBkaXN0O1xuXHRcdFx0XHRcdGlmICggdGFyZ2V0MSApIHRhcmdldDEuY29weSggcG9pbnQgKTtcblx0XHRcdFx0XHRpZiAoIHRhcmdldDIgKSB0YXJnZXQyLmNvcHkoIHBvaW50MiApO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIE1hdGguc3FydCggY2xvc2VzdERpc3RhbmNlU3EgKTtcblxuXHR9O1xuXG59ICkoKTtcbiIsICJpbXBvcnQgeyBWZWN0b3IzLCBWZWN0b3IyLCBQbGFuZSwgTGluZTMgfSBmcm9tICd0aHJlZSc7XG5cbmV4cG9ydCBjb25zdCBjbG9zZXN0UG9pbnRMaW5lVG9MaW5lID0gKCBmdW5jdGlvbiAoKSB7XG5cblx0Ly8gaHR0cHM6Ly9naXRodWIuY29tL2p1ai9NYXRoR2VvTGliL2Jsb2IvbWFzdGVyL3NyYy9HZW9tZXRyeS9MaW5lLmNwcCNMNTZcblx0Y29uc3QgZGlyMSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCBkaXIyID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdGNvbnN0IHYwMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRyZXR1cm4gZnVuY3Rpb24gY2xvc2VzdFBvaW50TGluZVRvTGluZSggbDEsIGwyLCByZXN1bHQgKSB7XG5cblx0XHRjb25zdCB2MCA9IGwxLnN0YXJ0O1xuXHRcdGNvbnN0IHYxMCA9IGRpcjE7XG5cdFx0Y29uc3QgdjIgPSBsMi5zdGFydDtcblx0XHRjb25zdCB2MzIgPSBkaXIyO1xuXG5cdFx0djAyLnN1YlZlY3RvcnMoIHYwLCB2MiApO1xuXHRcdGRpcjEuc3ViVmVjdG9ycyggbDEuZW5kLCBsMS5zdGFydCApO1xuXHRcdGRpcjIuc3ViVmVjdG9ycyggbDIuZW5kLCBsMi5zdGFydCApO1xuXG5cdFx0Ly8gZmxvYXQgZDAyMzIgPSB2MDIuRG90KHYzMik7XG5cdFx0Y29uc3QgZDAyMzIgPSB2MDIuZG90KCB2MzIgKTtcblxuXHRcdC8vIGZsb2F0IGQzMjEwID0gdjMyLkRvdCh2MTApO1xuXHRcdGNvbnN0IGQzMjEwID0gdjMyLmRvdCggdjEwICk7XG5cblx0XHQvLyBmbG9hdCBkMzIzMiA9IHYzMi5Eb3QodjMyKTtcblx0XHRjb25zdCBkMzIzMiA9IHYzMi5kb3QoIHYzMiApO1xuXG5cdFx0Ly8gZmxvYXQgZDAyMTAgPSB2MDIuRG90KHYxMCk7XG5cdFx0Y29uc3QgZDAyMTAgPSB2MDIuZG90KCB2MTAgKTtcblxuXHRcdC8vIGZsb2F0IGQxMDEwID0gdjEwLkRvdCh2MTApO1xuXHRcdGNvbnN0IGQxMDEwID0gdjEwLmRvdCggdjEwICk7XG5cblx0XHQvLyBmbG9hdCBkZW5vbSA9IGQxMDEwKmQzMjMyIC0gZDMyMTAqZDMyMTA7XG5cdFx0Y29uc3QgZGVub20gPSBkMTAxMCAqIGQzMjMyIC0gZDMyMTAgKiBkMzIxMDtcblxuXHRcdGxldCBkLCBkMjtcblx0XHRpZiAoIGRlbm9tICE9PSAwICkge1xuXG5cdFx0XHRkID0gKCBkMDIzMiAqIGQzMjEwIC0gZDAyMTAgKiBkMzIzMiApIC8gZGVub207XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRkID0gMDtcblxuXHRcdH1cblxuXHRcdGQyID0gKCBkMDIzMiArIGQgKiBkMzIxMCApIC8gZDMyMzI7XG5cblx0XHRyZXN1bHQueCA9IGQ7XG5cdFx0cmVzdWx0LnkgPSBkMjtcblxuXHR9O1xuXG59ICkoKTtcblxuZXhwb3J0IGNvbnN0IGNsb3Nlc3RQb2ludHNTZWdtZW50VG9TZWdtZW50ID0gKCBmdW5jdGlvbiAoKSB7XG5cblx0Ly8gaHR0cHM6Ly9naXRodWIuY29tL2p1ai9NYXRoR2VvTGliL2Jsb2IvbWFzdGVyL3NyYy9HZW9tZXRyeS9MaW5lU2VnbWVudC5jcHAjTDE4N1xuXHRjb25zdCBwYXJhbVJlc3VsdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMigpO1xuXHRjb25zdCB0ZW1wMSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCB0ZW1wMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRyZXR1cm4gZnVuY3Rpb24gY2xvc2VzdFBvaW50c1NlZ21lbnRUb1NlZ21lbnQoIGwxLCBsMiwgdGFyZ2V0MSwgdGFyZ2V0MiApIHtcblxuXHRcdGNsb3Nlc3RQb2ludExpbmVUb0xpbmUoIGwxLCBsMiwgcGFyYW1SZXN1bHQgKTtcblxuXHRcdGxldCBkID0gcGFyYW1SZXN1bHQueDtcblx0XHRsZXQgZDIgPSBwYXJhbVJlc3VsdC55O1xuXHRcdGlmICggZCA+PSAwICYmIGQgPD0gMSAmJiBkMiA+PSAwICYmIGQyIDw9IDEgKSB7XG5cblx0XHRcdGwxLmF0KCBkLCB0YXJnZXQxICk7XG5cdFx0XHRsMi5hdCggZDIsIHRhcmdldDIgKTtcblxuXHRcdFx0cmV0dXJuO1xuXG5cdFx0fSBlbHNlIGlmICggZCA+PSAwICYmIGQgPD0gMSApIHtcblxuXHRcdFx0Ly8gT25seSBkMiBpcyBvdXQgb2YgYm91bmRzLlxuXHRcdFx0aWYgKCBkMiA8IDAgKSB7XG5cblx0XHRcdFx0bDIuYXQoIDAsIHRhcmdldDIgKTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRsMi5hdCggMSwgdGFyZ2V0MiApO1xuXG5cdFx0XHR9XG5cblx0XHRcdGwxLmNsb3Nlc3RQb2ludFRvUG9pbnQoIHRhcmdldDIsIHRydWUsIHRhcmdldDEgKTtcblx0XHRcdHJldHVybjtcblxuXHRcdH0gZWxzZSBpZiAoIGQyID49IDAgJiYgZDIgPD0gMSApIHtcblxuXHRcdFx0Ly8gT25seSBkIGlzIG91dCBvZiBib3VuZHMuXG5cdFx0XHRpZiAoIGQgPCAwICkge1xuXG5cdFx0XHRcdGwxLmF0KCAwLCB0YXJnZXQxICk7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0bDEuYXQoIDEsIHRhcmdldDEgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRsMi5jbG9zZXN0UG9pbnRUb1BvaW50KCB0YXJnZXQxLCB0cnVlLCB0YXJnZXQyICk7XG5cdFx0XHRyZXR1cm47XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHQvLyBCb3RoIHUgYW5kIHUyIGFyZSBvdXQgb2YgYm91bmRzLlxuXHRcdFx0bGV0IHA7XG5cdFx0XHRpZiAoIGQgPCAwICkge1xuXG5cdFx0XHRcdHAgPSBsMS5zdGFydDtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRwID0gbDEuZW5kO1xuXG5cdFx0XHR9XG5cblx0XHRcdGxldCBwMjtcblx0XHRcdGlmICggZDIgPCAwICkge1xuXG5cdFx0XHRcdHAyID0gbDIuc3RhcnQ7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0cDIgPSBsMi5lbmQ7XG5cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgY2xvc2VzdFBvaW50ID0gdGVtcDE7XG5cdFx0XHRjb25zdCBjbG9zZXN0UG9pbnQyID0gdGVtcDI7XG5cdFx0XHRsMS5jbG9zZXN0UG9pbnRUb1BvaW50KCBwMiwgdHJ1ZSwgdGVtcDEgKTtcblx0XHRcdGwyLmNsb3Nlc3RQb2ludFRvUG9pbnQoIHAsIHRydWUsIHRlbXAyICk7XG5cblx0XHRcdGlmICggY2xvc2VzdFBvaW50LmRpc3RhbmNlVG9TcXVhcmVkKCBwMiApIDw9IGNsb3Nlc3RQb2ludDIuZGlzdGFuY2VUb1NxdWFyZWQoIHAgKSApIHtcblxuXHRcdFx0XHR0YXJnZXQxLmNvcHkoIGNsb3Nlc3RQb2ludCApO1xuXHRcdFx0XHR0YXJnZXQyLmNvcHkoIHAyICk7XG5cdFx0XHRcdHJldHVybjtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHR0YXJnZXQxLmNvcHkoIHAgKTtcblx0XHRcdFx0dGFyZ2V0Mi5jb3B5KCBjbG9zZXN0UG9pbnQyICk7XG5cdFx0XHRcdHJldHVybjtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdH07XG5cbn0gKSgpO1xuXG5cbmV4cG9ydCBjb25zdCBzcGhlcmVJbnRlcnNlY3RUcmlhbmdsZSA9ICggZnVuY3Rpb24gKCkge1xuXG5cdC8vIGh0dHBzOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzM0MDQzOTU1L2RldGVjdC1jb2xsaXNpb24tYmV0d2Vlbi1zcGhlcmUtYW5kLXRyaWFuZ2xlLWluLXRocmVlLWpzXG5cdGNvbnN0IGNsb3Nlc3RQb2ludFRlbXAgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgcHJvamVjdGVkUG9pbnRUZW1wID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdGNvbnN0IHBsYW5lVGVtcCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgUGxhbmUoKTtcblx0Y29uc3QgbGluZVRlbXAgPSAvKiBAX19QVVJFX18gKi8gbmV3IExpbmUzKCk7XG5cdHJldHVybiBmdW5jdGlvbiBzcGhlcmVJbnRlcnNlY3RUcmlhbmdsZSggc3BoZXJlLCB0cmlhbmdsZSApIHtcblxuXHRcdGNvbnN0IHsgcmFkaXVzLCBjZW50ZXIgfSA9IHNwaGVyZTtcblx0XHRjb25zdCB7IGEsIGIsIGMgfSA9IHRyaWFuZ2xlO1xuXG5cdFx0Ly8gcGhhc2UgMVxuXHRcdGxpbmVUZW1wLnN0YXJ0ID0gYTtcblx0XHRsaW5lVGVtcC5lbmQgPSBiO1xuXHRcdGNvbnN0IGNsb3Nlc3RQb2ludDEgPSBsaW5lVGVtcC5jbG9zZXN0UG9pbnRUb1BvaW50KCBjZW50ZXIsIHRydWUsIGNsb3Nlc3RQb2ludFRlbXAgKTtcblx0XHRpZiAoIGNsb3Nlc3RQb2ludDEuZGlzdGFuY2VUbyggY2VudGVyICkgPD0gcmFkaXVzICkgcmV0dXJuIHRydWU7XG5cblx0XHRsaW5lVGVtcC5zdGFydCA9IGE7XG5cdFx0bGluZVRlbXAuZW5kID0gYztcblx0XHRjb25zdCBjbG9zZXN0UG9pbnQyID0gbGluZVRlbXAuY2xvc2VzdFBvaW50VG9Qb2ludCggY2VudGVyLCB0cnVlLCBjbG9zZXN0UG9pbnRUZW1wICk7XG5cdFx0aWYgKCBjbG9zZXN0UG9pbnQyLmRpc3RhbmNlVG8oIGNlbnRlciApIDw9IHJhZGl1cyApIHJldHVybiB0cnVlO1xuXG5cdFx0bGluZVRlbXAuc3RhcnQgPSBiO1xuXHRcdGxpbmVUZW1wLmVuZCA9IGM7XG5cdFx0Y29uc3QgY2xvc2VzdFBvaW50MyA9IGxpbmVUZW1wLmNsb3Nlc3RQb2ludFRvUG9pbnQoIGNlbnRlciwgdHJ1ZSwgY2xvc2VzdFBvaW50VGVtcCApO1xuXHRcdGlmICggY2xvc2VzdFBvaW50My5kaXN0YW5jZVRvKCBjZW50ZXIgKSA8PSByYWRpdXMgKSByZXR1cm4gdHJ1ZTtcblxuXHRcdC8vIHBoYXNlIDJcblx0XHRjb25zdCBwbGFuZSA9IHRyaWFuZ2xlLmdldFBsYW5lKCBwbGFuZVRlbXAgKTtcblx0XHRjb25zdCBkcCA9IE1hdGguYWJzKCBwbGFuZS5kaXN0YW5jZVRvUG9pbnQoIGNlbnRlciApICk7XG5cdFx0aWYgKCBkcCA8PSByYWRpdXMgKSB7XG5cblx0XHRcdGNvbnN0IHBwID0gcGxhbmUucHJvamVjdFBvaW50KCBjZW50ZXIsIHByb2plY3RlZFBvaW50VGVtcCApO1xuXHRcdFx0Y29uc3QgY3AgPSB0cmlhbmdsZS5jb250YWluc1BvaW50KCBwcCApO1xuXHRcdFx0aWYgKCBjcCApIHJldHVybiB0cnVlO1xuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIGZhbHNlO1xuXG5cdH07XG5cbn0gKSgpO1xuIiwgImltcG9ydCB7IEV4dGVuZGVkVHJpYW5nbGUgfSBmcm9tICcuLi9tYXRoL0V4dGVuZGVkVHJpYW5nbGUuanMnO1xuaW1wb3J0IHsgUHJpbWl0aXZlUG9vbCB9IGZyb20gJy4vUHJpbWl0aXZlUG9vbC5qcyc7XG5cbmNsYXNzIEV4dGVuZGVkVHJpYW5nbGVQb29sQmFzZSBleHRlbmRzIFByaW1pdGl2ZVBvb2wge1xuXG5cdGNvbnN0cnVjdG9yKCkge1xuXG5cdFx0c3VwZXIoICgpID0+IG5ldyBFeHRlbmRlZFRyaWFuZ2xlKCkgKTtcblxuXHR9XG5cbn1cblxuZXhwb3J0IGNvbnN0IEV4dGVuZGVkVHJpYW5nbGVQb29sID0gLyogQF9fUFVSRV9fICovIG5ldyBFeHRlbmRlZFRyaWFuZ2xlUG9vbEJhc2UoKTtcbiIsICJpbXBvcnQgeyBWZWN0b3IzIH0gZnJvbSAndGhyZWUnO1xuXG5jb25zdCB0ZW1wID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCB0ZW1wMSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXG5leHBvcnQgZnVuY3Rpb24gY2xvc2VzdFBvaW50VG9Qb2ludChcblx0YnZoLFxuXHRwb2ludCxcblx0dGFyZ2V0ID0geyB9LFxuXHRtaW5UaHJlc2hvbGQgPSAwLFxuXHRtYXhUaHJlc2hvbGQgPSBJbmZpbml0eSxcbikge1xuXG5cdC8vIGVhcmx5IG91dCBpZiB1bmRlciBtaW5UaHJlc2hvbGRcblx0Ly8gc2tpcCBjaGVja2luZyBpZiBvdmVyIG1heFRocmVzaG9sZFxuXHQvLyBzZXQgbWluVGhyZXNob2xkID0gbWF4VGhyZXNob2xkIHRvIHF1aWNrbHkgY2hlY2sgaWYgYSBwb2ludCBpcyB3aXRoaW4gYSB0aHJlc2hvbGRcblx0Ly8gcmV0dXJucyBJbmZpbml0eSBpZiBubyB2YWx1ZSBmb3VuZFxuXHRjb25zdCBtaW5UaHJlc2hvbGRTcSA9IG1pblRocmVzaG9sZCAqIG1pblRocmVzaG9sZDtcblx0Y29uc3QgbWF4VGhyZXNob2xkU3EgPSBtYXhUaHJlc2hvbGQgKiBtYXhUaHJlc2hvbGQ7XG5cdGxldCBjbG9zZXN0RGlzdGFuY2VTcSA9IEluZmluaXR5O1xuXHRsZXQgY2xvc2VzdERpc3RhbmNlVHJpSW5kZXggPSBudWxsO1xuXHRidmguc2hhcGVjYXN0KFxuXG5cdFx0e1xuXG5cdFx0XHRib3VuZHNUcmF2ZXJzZU9yZGVyOiBib3ggPT4ge1xuXG5cdFx0XHRcdHRlbXAuY29weSggcG9pbnQgKS5jbGFtcCggYm94Lm1pbiwgYm94Lm1heCApO1xuXHRcdFx0XHRyZXR1cm4gdGVtcC5kaXN0YW5jZVRvU3F1YXJlZCggcG9pbnQgKTtcblxuXHRcdFx0fSxcblxuXHRcdFx0aW50ZXJzZWN0c0JvdW5kczogKCBib3gsIGlzTGVhZiwgc2NvcmUgKSA9PiB7XG5cblx0XHRcdFx0cmV0dXJuIHNjb3JlIDwgY2xvc2VzdERpc3RhbmNlU3EgJiYgc2NvcmUgPCBtYXhUaHJlc2hvbGRTcTtcblxuXHRcdFx0fSxcblxuXHRcdFx0aW50ZXJzZWN0c1RyaWFuZ2xlOiAoIHRyaSwgdHJpSW5kZXggKSA9PiB7XG5cblx0XHRcdFx0dHJpLmNsb3Nlc3RQb2ludFRvUG9pbnQoIHBvaW50LCB0ZW1wICk7XG5cdFx0XHRcdGNvbnN0IGRpc3RTcSA9IHBvaW50LmRpc3RhbmNlVG9TcXVhcmVkKCB0ZW1wICk7XG5cdFx0XHRcdGlmICggZGlzdFNxIDwgY2xvc2VzdERpc3RhbmNlU3EgKSB7XG5cblx0XHRcdFx0XHR0ZW1wMS5jb3B5KCB0ZW1wICk7XG5cdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlU3EgPSBkaXN0U3E7XG5cdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlVHJpSW5kZXggPSB0cmlJbmRleDtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0aWYgKCBkaXN0U3EgPCBtaW5UaHJlc2hvbGRTcSApIHtcblxuXHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9LFxuXG5cdFx0fVxuXG5cdCk7XG5cblx0aWYgKCBjbG9zZXN0RGlzdGFuY2VTcSA9PT0gSW5maW5pdHkgKSByZXR1cm4gbnVsbDtcblxuXHRjb25zdCBjbG9zZXN0RGlzdGFuY2UgPSBNYXRoLnNxcnQoIGNsb3Nlc3REaXN0YW5jZVNxICk7XG5cblx0aWYgKCAhIHRhcmdldC5wb2ludCApIHRhcmdldC5wb2ludCA9IHRlbXAxLmNsb25lKCk7XG5cdGVsc2UgdGFyZ2V0LnBvaW50LmNvcHkoIHRlbXAxICk7XG5cdHRhcmdldC5kaXN0YW5jZSA9IGNsb3Nlc3REaXN0YW5jZSxcblx0dGFyZ2V0LmZhY2VJbmRleCA9IGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4O1xuXG5cdHJldHVybiB0YXJnZXQ7XG5cbn1cbiIsICJpbXBvcnQgeyBWZWN0b3IzLCBWZWN0b3IyLCBUcmlhbmdsZSwgRG91YmxlU2lkZSwgQmFja1NpZGUsIFJFVklTSU9OIH0gZnJvbSAndGhyZWUnO1xuXG5jb25zdCBJU19HVF9SRVZJU0lPTl8xNjkgPSBwYXJzZUludCggUkVWSVNJT04gKSA+PSAxNjk7XG5jb25zdCBJU19MVF9SRVZJU0lPTl8xNjEgPSBwYXJzZUludCggUkVWSVNJT04gKSA8PSAxNjE7XG5cbi8vIFJpcHBlZCBhbmQgbW9kaWZpZWQgRnJvbSBUSFJFRS5qcyBNZXNoIHJheWNhc3Rcbi8vIGh0dHBzOi8vZ2l0aHViLmNvbS9tcmRvb2IvdGhyZWUuanMvYmxvYi8wYWE4N2M5OTlmZTYxZTIxNmMxMTMzZmJhN2E5NTc3MmI1MDNlZGRmL3NyYy9vYmplY3RzL01lc2guanMjTDExNVxuY29uc3QgX3ZBID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCBfdkIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcbmNvbnN0IF92QyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXG5jb25zdCBfdXZBID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IyKCk7XG5jb25zdCBfdXZCID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IyKCk7XG5jb25zdCBfdXZDID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IyKCk7XG5cbmNvbnN0IF9ub3JtYWxBID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCBfbm9ybWFsQiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgX25vcm1hbEMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblxuY29uc3QgX2ludGVyc2VjdGlvblBvaW50ID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5mdW5jdGlvbiBjaGVja0ludGVyc2VjdGlvbiggcmF5LCBwQSwgcEIsIHBDLCBwb2ludCwgc2lkZSwgbmVhciwgZmFyICkge1xuXG5cdGxldCBpbnRlcnNlY3Q7XG5cdGlmICggc2lkZSA9PT0gQmFja1NpZGUgKSB7XG5cblx0XHRpbnRlcnNlY3QgPSByYXkuaW50ZXJzZWN0VHJpYW5nbGUoIHBDLCBwQiwgcEEsIHRydWUsIHBvaW50ICk7XG5cblx0fSBlbHNlIHtcblxuXHRcdGludGVyc2VjdCA9IHJheS5pbnRlcnNlY3RUcmlhbmdsZSggcEEsIHBCLCBwQywgc2lkZSAhPT0gRG91YmxlU2lkZSwgcG9pbnQgKTtcblxuXHR9XG5cblx0aWYgKCBpbnRlcnNlY3QgPT09IG51bGwgKSByZXR1cm4gbnVsbDtcblxuXHRjb25zdCBkaXN0YW5jZSA9IHJheS5vcmlnaW4uZGlzdGFuY2VUbyggcG9pbnQgKTtcblxuXHRpZiAoIGRpc3RhbmNlIDwgbmVhciB8fCBkaXN0YW5jZSA+IGZhciApIHJldHVybiBudWxsO1xuXG5cdHJldHVybiB7XG5cblx0XHRkaXN0YW5jZTogZGlzdGFuY2UsXG5cdFx0cG9pbnQ6IHBvaW50LmNsb25lKCksXG5cblx0fTtcblxufVxuXG5mdW5jdGlvbiBjaGVja0J1ZmZlckdlb21ldHJ5SW50ZXJzZWN0aW9uKCByYXksIHBvc2l0aW9uLCBub3JtYWwsIHV2LCB1djEsIGEsIGIsIGMsIHNpZGUsIG5lYXIsIGZhciApIHtcblxuXHRfdkEuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggcG9zaXRpb24sIGEgKTtcblx0X3ZCLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHBvc2l0aW9uLCBiICk7XG5cdF92Qy5mcm9tQnVmZmVyQXR0cmlidXRlKCBwb3NpdGlvbiwgYyApO1xuXG5cdGNvbnN0IGludGVyc2VjdGlvbiA9IGNoZWNrSW50ZXJzZWN0aW9uKCByYXksIF92QSwgX3ZCLCBfdkMsIF9pbnRlcnNlY3Rpb25Qb2ludCwgc2lkZSwgbmVhciwgZmFyICk7XG5cblx0aWYgKCBpbnRlcnNlY3Rpb24gKSB7XG5cblx0XHRpZiAoIHV2ICkge1xuXG5cdFx0XHRfdXZBLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHV2LCBhICk7XG5cdFx0XHRfdXZCLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHV2LCBiICk7XG5cdFx0XHRfdXZDLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHV2LCBjICk7XG5cblx0XHRcdGludGVyc2VjdGlvbi51diA9IG5ldyBWZWN0b3IyKCk7XG5cdFx0XHRjb25zdCByZXMgPSBUcmlhbmdsZS5nZXRJbnRlcnBvbGF0aW9uKCBfaW50ZXJzZWN0aW9uUG9pbnQsIF92QSwgX3ZCLCBfdkMsIF91dkEsIF91dkIsIF91dkMsIGludGVyc2VjdGlvbi51diApO1xuXHRcdFx0aWYgKCAhIElTX0dUX1JFVklTSU9OXzE2OSApIHtcblxuXHRcdFx0XHRpbnRlcnNlY3Rpb24udXYgPSByZXM7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdGlmICggdXYxICkge1xuXG5cdFx0XHRfdXZBLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHV2MSwgYSApO1xuXHRcdFx0X3V2Qi5mcm9tQnVmZmVyQXR0cmlidXRlKCB1djEsIGIgKTtcblx0XHRcdF91dkMuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggdXYxLCBjICk7XG5cblx0XHRcdGludGVyc2VjdGlvbi51djEgPSBuZXcgVmVjdG9yMigpO1xuXHRcdFx0Y29uc3QgcmVzID0gVHJpYW5nbGUuZ2V0SW50ZXJwb2xhdGlvbiggX2ludGVyc2VjdGlvblBvaW50LCBfdkEsIF92QiwgX3ZDLCBfdXZBLCBfdXZCLCBfdXZDLCBpbnRlcnNlY3Rpb24udXYxICk7XG5cdFx0XHRpZiAoICEgSVNfR1RfUkVWSVNJT05fMTY5ICkge1xuXG5cdFx0XHRcdGludGVyc2VjdGlvbi51djEgPSByZXM7XG5cblx0XHRcdH1cblxuXHRcdFx0aWYgKCBJU19MVF9SRVZJU0lPTl8xNjEgKSB7XG5cblx0XHRcdFx0aW50ZXJzZWN0aW9uLnV2MiA9IGludGVyc2VjdGlvbi51djE7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdGlmICggbm9ybWFsICkge1xuXG5cdFx0XHRfbm9ybWFsQS5mcm9tQnVmZmVyQXR0cmlidXRlKCBub3JtYWwsIGEgKTtcblx0XHRcdF9ub3JtYWxCLmZyb21CdWZmZXJBdHRyaWJ1dGUoIG5vcm1hbCwgYiApO1xuXHRcdFx0X25vcm1hbEMuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggbm9ybWFsLCBjICk7XG5cblx0XHRcdGludGVyc2VjdGlvbi5ub3JtYWwgPSBuZXcgVmVjdG9yMygpO1xuXHRcdFx0Y29uc3QgcmVzID0gVHJpYW5nbGUuZ2V0SW50ZXJwb2xhdGlvbiggX2ludGVyc2VjdGlvblBvaW50LCBfdkEsIF92QiwgX3ZDLCBfbm9ybWFsQSwgX25vcm1hbEIsIF9ub3JtYWxDLCBpbnRlcnNlY3Rpb24ubm9ybWFsICk7XG5cdFx0XHRpZiAoIGludGVyc2VjdGlvbi5ub3JtYWwuZG90KCByYXkuZGlyZWN0aW9uICkgPiAwICkge1xuXG5cdFx0XHRcdGludGVyc2VjdGlvbi5ub3JtYWwubXVsdGlwbHlTY2FsYXIoIC0gMSApO1xuXG5cdFx0XHR9XG5cblx0XHRcdGlmICggISBJU19HVF9SRVZJU0lPTl8xNjkgKSB7XG5cblx0XHRcdFx0aW50ZXJzZWN0aW9uLm5vcm1hbCA9IHJlcztcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Y29uc3QgZmFjZSA9IHtcblx0XHRcdGE6IGEsXG5cdFx0XHRiOiBiLFxuXHRcdFx0YzogYyxcblx0XHRcdG5vcm1hbDogbmV3IFZlY3RvcjMoKSxcblx0XHRcdG1hdGVyaWFsSW5kZXg6IDBcblx0XHR9O1xuXG5cdFx0VHJpYW5nbGUuZ2V0Tm9ybWFsKCBfdkEsIF92QiwgX3ZDLCBmYWNlLm5vcm1hbCApO1xuXG5cdFx0aW50ZXJzZWN0aW9uLmZhY2UgPSBmYWNlO1xuXHRcdGludGVyc2VjdGlvbi5mYWNlSW5kZXggPSBhO1xuXG5cdFx0aWYgKCBJU19HVF9SRVZJU0lPTl8xNjkgKSB7XG5cblx0XHRcdGNvbnN0IGJhcnljb29yZCA9IG5ldyBWZWN0b3IzKCk7XG5cdFx0XHRUcmlhbmdsZS5nZXRCYXJ5Y29vcmQoIF9pbnRlcnNlY3Rpb25Qb2ludCwgX3ZBLCBfdkIsIF92QywgYmFyeWNvb3JkICk7XG5cblx0XHRcdGludGVyc2VjdGlvbi5iYXJ5Y29vcmQgPSBiYXJ5Y29vcmQ7XG5cblx0XHR9XG5cblx0fVxuXG5cdHJldHVybiBpbnRlcnNlY3Rpb247XG5cbn1cblxuZnVuY3Rpb24gZ2V0U2lkZSggbWF0ZXJpYWxPclNpZGUgKSB7XG5cblx0cmV0dXJuIG1hdGVyaWFsT3JTaWRlICYmIG1hdGVyaWFsT3JTaWRlLmlzTWF0ZXJpYWwgPyBtYXRlcmlhbE9yU2lkZS5zaWRlIDogbWF0ZXJpYWxPclNpZGU7XG5cbn1cblxuLy8gaHR0cHM6Ly9naXRodWIuY29tL21yZG9vYi90aHJlZS5qcy9ibG9iLzBhYTg3Yzk5OWZlNjFlMjE2YzExMzNmYmE3YTk1NzcyYjUwM2VkZGYvc3JjL29iamVjdHMvTWVzaC5qcyNMMjU4XG5leHBvcnQgZnVuY3Rpb24gaW50ZXJzZWN0VHJpKCBnZW9tZXRyeSwgbWF0ZXJpYWxPclNpZGUsIHJheSwgdHJpLCBpbnRlcnNlY3Rpb25zLCBuZWFyLCBmYXIgKSB7XG5cblx0Y29uc3QgdHJpT2Zmc2V0ID0gdHJpICogMztcblx0bGV0IGEgPSB0cmlPZmZzZXQgKyAwO1xuXHRsZXQgYiA9IHRyaU9mZnNldCArIDE7XG5cdGxldCBjID0gdHJpT2Zmc2V0ICsgMjtcblxuXHRjb25zdCB7IGluZGV4LCBncm91cHMgfSA9IGdlb21ldHJ5O1xuXHRpZiAoIGdlb21ldHJ5LmluZGV4ICkge1xuXG5cdFx0YSA9IGluZGV4LmdldFgoIGEgKTtcblx0XHRiID0gaW5kZXguZ2V0WCggYiApO1xuXHRcdGMgPSBpbmRleC5nZXRYKCBjICk7XG5cblx0fVxuXG5cdGNvbnN0IHsgcG9zaXRpb24sIG5vcm1hbCwgdXYsIHV2MSB9ID0gZ2VvbWV0cnkuYXR0cmlidXRlcztcblx0aWYgKCBBcnJheS5pc0FycmF5KCBtYXRlcmlhbE9yU2lkZSApICkge1xuXG5cdFx0Ly8gY2hlY2sgd2hpY2ggZ3JvdXBzIGEgdHJpYW5nbGUgaXMgcHJlc2VudCBpbiBhbmQgcnVuIHRoZSBpbnRlcnNlY3Rpb25zXG5cdFx0Ly8gVE9ETzogd2Ugc2hvdWxkbid0IG5lZWQgdG8gcnVuIGFuZCBpbnRlcnNlY3Rpb24gdGVzdCBtdWx0aXBsZSB0aW1lc1xuXHRcdGNvbnN0IGZpcnN0SW5kZXggPSB0cmkgKiAzO1xuXHRcdGZvciAoIGxldCBpID0gMCwgbCA9IGdyb3Vwcy5sZW5ndGg7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRjb25zdCB7IHN0YXJ0LCBjb3VudCwgbWF0ZXJpYWxJbmRleCB9ID0gZ3JvdXBzWyBpIF07XG5cdFx0XHRpZiAoIGZpcnN0SW5kZXggPj0gc3RhcnQgJiYgZmlyc3RJbmRleCA8IHN0YXJ0ICsgY291bnQgKSB7XG5cblx0XHRcdFx0Y29uc3Qgc2lkZSA9IGdldFNpZGUoIG1hdGVyaWFsT3JTaWRlWyBtYXRlcmlhbEluZGV4IF0gKTtcblx0XHRcdFx0Y29uc3QgaW50ZXJzZWN0aW9uID0gY2hlY2tCdWZmZXJHZW9tZXRyeUludGVyc2VjdGlvbiggcmF5LCBwb3NpdGlvbiwgbm9ybWFsLCB1diwgdXYxLCBhLCBiLCBjLCBzaWRlLCBuZWFyLCBmYXIgKTtcblx0XHRcdFx0aWYgKCBpbnRlcnNlY3Rpb24gKSB7XG5cblx0XHRcdFx0XHRpbnRlcnNlY3Rpb24uZmFjZUluZGV4ID0gdHJpO1xuXHRcdFx0XHRcdGludGVyc2VjdGlvbi5mYWNlLm1hdGVyaWFsSW5kZXggPSBtYXRlcmlhbEluZGV4O1xuXG5cdFx0XHRcdFx0aWYgKCBpbnRlcnNlY3Rpb25zICkge1xuXG5cdFx0XHRcdFx0XHRpbnRlcnNlY3Rpb25zLnB1c2goIGludGVyc2VjdGlvbiApO1xuXG5cdFx0XHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRcdFx0cmV0dXJuIGludGVyc2VjdGlvbjtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHR9IGVsc2Uge1xuXG5cdFx0Ly8gcnVuIHRoZSBpbnRlcnNlY3Rpb24gZm9yIHRoZSBzaW5nbGUgbWF0ZXJpYWxcblx0XHRjb25zdCBzaWRlID0gZ2V0U2lkZSggbWF0ZXJpYWxPclNpZGUgKTtcblx0XHRjb25zdCBpbnRlcnNlY3Rpb24gPSBjaGVja0J1ZmZlckdlb21ldHJ5SW50ZXJzZWN0aW9uKCByYXksIHBvc2l0aW9uLCBub3JtYWwsIHV2LCB1djEsIGEsIGIsIGMsIHNpZGUsIG5lYXIsIGZhciApO1xuXHRcdGlmICggaW50ZXJzZWN0aW9uICkge1xuXG5cdFx0XHRpbnRlcnNlY3Rpb24uZmFjZUluZGV4ID0gdHJpO1xuXHRcdFx0aW50ZXJzZWN0aW9uLmZhY2UubWF0ZXJpYWxJbmRleCA9IDA7XG5cblx0XHRcdGlmICggaW50ZXJzZWN0aW9ucyApIHtcblxuXHRcdFx0XHRpbnRlcnNlY3Rpb25zLnB1c2goIGludGVyc2VjdGlvbiApO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdHJldHVybiBpbnRlcnNlY3Rpb247XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHR9XG5cblx0cmV0dXJuIG51bGw7XG5cbn1cbiIsICIvKiogQGltcG9ydCB7IEJ1ZmZlckdlb21ldHJ5IH0gZnJvbSAndGhyZWUnICovXG5pbXBvcnQgeyBWZWN0b3IyLCBWZWN0b3IzLCBUcmlhbmdsZSB9IGZyb20gJ3RocmVlJztcblxuLy8gc2V0cyB0aGUgdmVydGljZXMgb2YgdHJpYW5nbGUgYHRyaWAgd2l0aCB0aGUgMyB2ZXJ0aWNlcyBhZnRlciBpXG5leHBvcnQgZnVuY3Rpb24gc2V0VHJpYW5nbGUoIHRyaSwgaSwgaW5kZXgsIHBvcyApIHtcblxuXHRjb25zdCB0YSA9IHRyaS5hO1xuXHRjb25zdCB0YiA9IHRyaS5iO1xuXHRjb25zdCB0YyA9IHRyaS5jO1xuXG5cdGxldCBpMCA9IGk7XG5cdGxldCBpMSA9IGkgKyAxO1xuXHRsZXQgaTIgPSBpICsgMjtcblx0aWYgKCBpbmRleCApIHtcblxuXHRcdGkwID0gaW5kZXguZ2V0WCggaTAgKTtcblx0XHRpMSA9IGluZGV4LmdldFgoIGkxICk7XG5cdFx0aTIgPSBpbmRleC5nZXRYKCBpMiApO1xuXG5cdH1cblxuXHR0YS54ID0gcG9zLmdldFgoIGkwICk7XG5cdHRhLnkgPSBwb3MuZ2V0WSggaTAgKTtcblx0dGEueiA9IHBvcy5nZXRaKCBpMCApO1xuXG5cdHRiLnggPSBwb3MuZ2V0WCggaTEgKTtcblx0dGIueSA9IHBvcy5nZXRZKCBpMSApO1xuXHR0Yi56ID0gcG9zLmdldFooIGkxICk7XG5cblx0dGMueCA9IHBvcy5nZXRYKCBpMiApO1xuXHR0Yy55ID0gcG9zLmdldFkoIGkyICk7XG5cdHRjLnogPSBwb3MuZ2V0WiggaTIgKTtcblxufVxuXG5jb25zdCB0ZW1wVjEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcbmNvbnN0IHRlbXBWMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgdGVtcFYzID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCB0ZW1wVVYxID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IyKCk7XG5jb25zdCB0ZW1wVVYyID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IyKCk7XG5jb25zdCB0ZW1wVVYzID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IyKCk7XG5cbi8qKlxuICogQHR5cGVkZWYge09iamVjdH0gSGl0VHJpYW5nbGVJbmZvXG4gKiBAcHJvcGVydHkge3sgYTogbnVtYmVyLCBiOiBudW1iZXIsIGM6IG51bWJlciwgbWF0ZXJpYWxJbmRleDogbnVtYmVyLCBub3JtYWw6IFZlY3RvcjMgfX0gZmFjZVxuICogICBUcmlhbmdsZSB2ZXJ0ZXggaW5kaWNlcywgbWF0ZXJpYWwgaW5kZXgsIGFuZCBmYWNlIG5vcm1hbC5cbiAqIEBwcm9wZXJ0eSB7VmVjdG9yMnxudWxsfSB1diAtIFVWIGNvb3JkaW5hdGVzIGF0IHRoZSBoaXQgcG9pbnQsIG9yIGBudWxsYCBpZiBubyBVViBhdHRyaWJ1dGUgaXMgcHJlc2VudC5cbiAqIEBwcm9wZXJ0eSB7VmVjdG9yM30gYmFyeWNvb3JkIC0gQmFyeWNlbnRyaWMgY29vcmRpbmF0ZXMgb2YgdGhlIGhpdCBwb2ludCB3aXRoaW4gdGhlIHRyaWFuZ2xlLlxuICovXG5cbi8qKlxuICogQ29tcHV0ZXMgaGl0LXBvaW50IGluZm9ybWF0aW9uIGZvciBhIHBvaW50IG9uIGEgdHJpYW5nbGUgd2l0aGluIGEgYEJ1ZmZlckdlb21ldHJ5YC4gUmV0dXJuc1xuICogdGhlIGZhY2UgdmVydGV4IGluZGljZXMsIGZhY2Ugbm9ybWFsLCBtYXRlcmlhbCBpbmRleCwgVVYgY29vcmRpbmF0ZXMsIGFuZCBiYXJ5Y2VudHJpYyBjb29yZGluYXRlcy5cbiAqIFVzZWZ1bCBmb3IgcmV0cmlldmluZyBkZXRhaWxlZCBoaXQgZGF0YSBhZnRlciBhIGNhbGwgdG8gYE1lc2hCVkguY2xvc2VzdFBvaW50VG9Qb2ludGAgb3JcbiAqIGBNZXNoQlZILmNsb3Nlc3RQb2ludFRvR2VvbWV0cnlgLlxuICpcbiAqIEBzZWN0aW9uIEZ1bmN0aW9uc1xuICogQHBhcmFtIHtWZWN0b3IzfSBwb2ludCAtIFRoZSBwb2ludCBvbiB0aGUgdHJpYW5nbGUgc3VyZmFjZSAoaW4gdGhlIGdlb21ldHJ5J3MgbG9jYWwgc3BhY2UpLlxuICogQHBhcmFtIHtCdWZmZXJHZW9tZXRyeX0gZ2VvbWV0cnkgLSBUaGUgZ2VvbWV0cnkgY29udGFpbmluZyB0aGUgdHJpYW5nbGUuXG4gKiBAcGFyYW0ge251bWJlcn0gdHJpYW5nbGVJbmRleCAtIFRoZSBpbmRleCBvZiB0aGUgdHJpYW5nbGUgd2l0aGluIHRoZSBnZW9tZXRyeS5cbiAqIEBwYXJhbSB7SGl0VHJpYW5nbGVJbmZvfSBbdGFyZ2V0XSAtIE9wdGlvbmFsIG9iamVjdCB0byB3cml0ZSByZXN1bHRzIGludG8uIFJldXNlcyBleGlzdGluZ1xuICogICBgZmFjZWAsIGB1dmAsIGFuZCBgYmFyeWNvb3JkYCBzdWItb2JqZWN0cyBpZiBwcmVzZW50LlxuICogQHJldHVybnMge0hpdFRyaWFuZ2xlSW5mb31cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFRyaWFuZ2xlSGl0UG9pbnRJbmZvKCBwb2ludCwgZ2VvbWV0cnksIHRyaWFuZ2xlSW5kZXgsIHRhcmdldCApIHtcblxuXHRjb25zdCBpbmRpY2VzID0gZ2VvbWV0cnkuZ2V0SW5kZXgoKS5hcnJheTtcblx0Y29uc3QgcG9zaXRpb25zID0gZ2VvbWV0cnkuZ2V0QXR0cmlidXRlKCAncG9zaXRpb24nICk7XG5cdGNvbnN0IHV2cyA9IGdlb21ldHJ5LmdldEF0dHJpYnV0ZSggJ3V2JyApO1xuXG5cdGNvbnN0IGEgPSBpbmRpY2VzWyB0cmlhbmdsZUluZGV4ICogMyBdO1xuXHRjb25zdCBiID0gaW5kaWNlc1sgdHJpYW5nbGVJbmRleCAqIDMgKyAxIF07XG5cdGNvbnN0IGMgPSBpbmRpY2VzWyB0cmlhbmdsZUluZGV4ICogMyArIDIgXTtcblxuXHR0ZW1wVjEuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggcG9zaXRpb25zLCBhICk7XG5cdHRlbXBWMi5mcm9tQnVmZmVyQXR0cmlidXRlKCBwb3NpdGlvbnMsIGIgKTtcblx0dGVtcFYzLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHBvc2l0aW9ucywgYyApO1xuXG5cdC8vIGZpbmQgdGhlIGFzc29jaWF0ZWQgbWF0ZXJpYWwgaW5kZXhcblx0bGV0IG1hdGVyaWFsSW5kZXggPSAwO1xuXHRjb25zdCBncm91cHMgPSBnZW9tZXRyeS5ncm91cHM7XG5cdGNvbnN0IGZpcnN0VmVydGV4SW5kZXggPSB0cmlhbmdsZUluZGV4ICogMztcblx0Zm9yICggbGV0IGkgPSAwLCBsID0gZ3JvdXBzLmxlbmd0aDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRjb25zdCBncm91cCA9IGdyb3Vwc1sgaSBdO1xuXHRcdGNvbnN0IHsgc3RhcnQsIGNvdW50IH0gPSBncm91cDtcblx0XHRpZiAoIGZpcnN0VmVydGV4SW5kZXggPj0gc3RhcnQgJiYgZmlyc3RWZXJ0ZXhJbmRleCA8IHN0YXJ0ICsgY291bnQgKSB7XG5cblx0XHRcdG1hdGVyaWFsSW5kZXggPSBncm91cC5tYXRlcmlhbEluZGV4O1xuXHRcdFx0YnJlYWs7XG5cblx0XHR9XG5cblx0fVxuXG5cdC8vIGV4dHJhY3QgYmFyeWNvb3JkXG5cdGNvbnN0IGJhcnljb29yZCA9IHRhcmdldCAmJiB0YXJnZXQuYmFyeWNvb3JkID8gdGFyZ2V0LmJhcnljb29yZCA6IG5ldyBWZWN0b3IzKCk7XG5cdFRyaWFuZ2xlLmdldEJhcnljb29yZCggcG9pbnQsIHRlbXBWMSwgdGVtcFYyLCB0ZW1wVjMsIGJhcnljb29yZCApO1xuXG5cdC8vIGV4dHJhY3QgdXZzXG5cdGxldCB1diA9IG51bGw7XG5cdGlmICggdXZzICkge1xuXG5cdFx0dGVtcFVWMS5mcm9tQnVmZmVyQXR0cmlidXRlKCB1dnMsIGEgKTtcblx0XHR0ZW1wVVYyLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHV2cywgYiApO1xuXHRcdHRlbXBVVjMuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggdXZzLCBjICk7XG5cblx0XHRpZiAoIHRhcmdldCAmJiB0YXJnZXQudXYgKSB1diA9IHRhcmdldC51djtcblx0XHRlbHNlIHV2ID0gbmV3IFZlY3RvcjIoKTtcblxuXHRcdFRyaWFuZ2xlLmdldEludGVycG9sYXRpb24oIHBvaW50LCB0ZW1wVjEsIHRlbXBWMiwgdGVtcFYzLCB0ZW1wVVYxLCB0ZW1wVVYyLCB0ZW1wVVYzLCB1diApO1xuXG5cdH1cblxuXHQvLyBhZGp1c3QgdGhlIHByb3ZpZGVkIHRhcmdldCBvciBjcmVhdGUgYSBuZXcgb25lXG5cdGlmICggdGFyZ2V0ICkge1xuXG5cdFx0aWYgKCAhIHRhcmdldC5mYWNlICkgdGFyZ2V0LmZhY2UgPSB7IH07XG5cdFx0dGFyZ2V0LmZhY2UuYSA9IGE7XG5cdFx0dGFyZ2V0LmZhY2UuYiA9IGI7XG5cdFx0dGFyZ2V0LmZhY2UuYyA9IGM7XG5cdFx0dGFyZ2V0LmZhY2UubWF0ZXJpYWxJbmRleCA9IG1hdGVyaWFsSW5kZXg7XG5cdFx0aWYgKCAhIHRhcmdldC5mYWNlLm5vcm1hbCApIHRhcmdldC5mYWNlLm5vcm1hbCA9IG5ldyBWZWN0b3IzKCk7XG5cdFx0VHJpYW5nbGUuZ2V0Tm9ybWFsKCB0ZW1wVjEsIHRlbXBWMiwgdGVtcFYzLCB0YXJnZXQuZmFjZS5ub3JtYWwgKTtcblxuXHRcdGlmICggdXYgKSB0YXJnZXQudXYgPSB1djtcblx0XHR0YXJnZXQuYmFyeWNvb3JkID0gYmFyeWNvb3JkO1xuXG5cdFx0cmV0dXJuIHRhcmdldDtcblxuXHR9IGVsc2Uge1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGZhY2U6IHtcblx0XHRcdFx0YTogYSxcblx0XHRcdFx0YjogYixcblx0XHRcdFx0YzogYyxcblx0XHRcdFx0bWF0ZXJpYWxJbmRleDogbWF0ZXJpYWxJbmRleCxcblx0XHRcdFx0bm9ybWFsOiBUcmlhbmdsZS5nZXROb3JtYWwoIHRlbXBWMSwgdGVtcFYyLCB0ZW1wVjMsIG5ldyBWZWN0b3IzKCkgKVxuXHRcdFx0fSxcblx0XHRcdHV2OiB1dixcblx0XHRcdGJhcnljb29yZDogYmFyeWNvb3JkLFxuXHRcdH07XG5cblx0fVxuXG59XG4iLCAiaW1wb3J0IHsgaW50ZXJzZWN0VHJpIH0gZnJvbSAnLi4vLi4vdXRpbHMvVGhyZWVSYXlJbnRlcnNlY3RVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgc2V0VHJpYW5nbGUgfSBmcm9tICcuLi8uLi91dGlscy9UcmlhbmdsZVV0aWxpdGllcy5qcyc7XG5cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwiaXRlcmF0aW9uVXRpbHMudGVtcGxhdGUuanNcIi4gKi9cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG5mdW5jdGlvbiBpbnRlcnNlY3RUcmlzKCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG9mZnNldCwgY291bnQsIGludGVyc2VjdGlvbnMsIG5lYXIsIGZhciApIHtcblxuXHRjb25zdCB7IGdlb21ldHJ5LCBfaW5kaXJlY3RCdWZmZXIgfSA9IGJ2aDtcblx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGVuZCA9IG9mZnNldCArIGNvdW50OyBpIDwgZW5kOyBpICsrICkge1xuXG5cblx0XHRpbnRlcnNlY3RUcmkoIGdlb21ldHJ5LCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBpLCBpbnRlcnNlY3Rpb25zLCBuZWFyLCBmYXIgKTtcblxuXG5cdH1cblxufVxuXG5mdW5jdGlvbiBpbnRlcnNlY3RDbG9zZXN0VHJpKCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG9mZnNldCwgY291bnQsIG5lYXIsIGZhciApIHtcblxuXHRjb25zdCB7IGdlb21ldHJ5LCBfaW5kaXJlY3RCdWZmZXIgfSA9IGJ2aDtcblx0bGV0IGRpc3QgPSBJbmZpbml0eTtcblx0bGV0IHJlcyA9IG51bGw7XG5cdGZvciAoIGxldCBpID0gb2Zmc2V0LCBlbmQgPSBvZmZzZXQgKyBjb3VudDsgaSA8IGVuZDsgaSArKyApIHtcblxuXHRcdGxldCBpbnRlcnNlY3Rpb247XG5cblx0XHRpbnRlcnNlY3Rpb24gPSBpbnRlcnNlY3RUcmkoIGdlb21ldHJ5LCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBpLCBudWxsLCBuZWFyLCBmYXIgKTtcblxuXG5cdFx0aWYgKCBpbnRlcnNlY3Rpb24gJiYgaW50ZXJzZWN0aW9uLmRpc3RhbmNlIDwgZGlzdCApIHtcblxuXHRcdFx0cmVzID0gaW50ZXJzZWN0aW9uO1xuXHRcdFx0ZGlzdCA9IGludGVyc2VjdGlvbi5kaXN0YW5jZTtcblxuXHRcdH1cblxuXHR9XG5cblx0cmV0dXJuIHJlcztcblxufVxuXG5mdW5jdGlvbiBpdGVyYXRlT3ZlclRyaWFuZ2xlcyhcblx0b2Zmc2V0LFxuXHRjb3VudCxcblx0YnZoLFxuXHRpbnRlcnNlY3RzVHJpYW5nbGVGdW5jLFxuXHRjb250YWluZWQsXG5cdGRlcHRoLFxuXHR0cmlhbmdsZVxuKSB7XG5cblx0Y29uc3QgeyBnZW9tZXRyeSB9ID0gYnZoO1xuXHRjb25zdCB7IGluZGV4IH0gPSBnZW9tZXRyeTtcblx0Y29uc3QgcG9zID0gZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGwgPSBjb3VudCArIG9mZnNldDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRsZXQgdHJpO1xuXG5cdFx0dHJpID0gaTtcblxuXHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZSwgdHJpICogMywgaW5kZXgsIHBvcyApO1xuXHRcdHRyaWFuZ2xlLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdGlmICggaW50ZXJzZWN0c1RyaWFuZ2xlRnVuYyggdHJpYW5nbGUsIHRyaSwgY29udGFpbmVkLCBkZXB0aCApICkge1xuXG5cdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdH1cblxuXHR9XG5cblx0cmV0dXJuIGZhbHNlO1xuXG59XG5cbmV4cG9ydCB7IGludGVyc2VjdENsb3Nlc3RUcmksIGludGVyc2VjdFRyaXMsIGl0ZXJhdGVPdmVyVHJpYW5nbGVzIH07XG4iLCAiaW1wb3J0IHsgVUlOVDMyX1BFUl9OT0RFLCBCWVRFU19QRVJfTk9ERSB9IGZyb20gJy4uL0NvbnN0YW50cy5qcyc7XG5pbXBvcnQgeyBJU19MRUFGLCBPRkZTRVQsIENPVU5ULCBMRUZUX05PREUsIFJJR0hUX05PREUgfSBmcm9tICcuLi91dGlscy9ub2RlQnVmZmVyVXRpbHMuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cbi8qIFRoaXMgZmlsZSBpcyBnZW5lcmF0ZWQgZnJvbSBcInJlZml0LnRlbXBsYXRlLmpzXCIuICovXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuZnVuY3Rpb24gcmVmaXQoIGJ2aCwgbm9kZUluZGljZXMgPSBudWxsICkge1xuXG5cdGlmICggbm9kZUluZGljZXMgJiYgQXJyYXkuaXNBcnJheSggbm9kZUluZGljZXMgKSApIHtcblxuXHRcdG5vZGVJbmRpY2VzID0gbmV3IFNldCggbm9kZUluZGljZXMgKTtcblxuXHR9XG5cblx0Y29uc3QgZ2VvbWV0cnkgPSBidmguZ2VvbWV0cnk7XG5cdGNvbnN0IGluZGV4QXJyID0gZ2VvbWV0cnkuaW5kZXggPyBnZW9tZXRyeS5pbmRleC5hcnJheSA6IG51bGw7XG5cdGNvbnN0IHBvc0F0dHIgPSBnZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uO1xuXG5cdGxldCBidWZmZXIsIHVpbnQzMkFycmF5LCB1aW50MTZBcnJheSwgZmxvYXQzMkFycmF5O1xuXHRsZXQgYnl0ZU9mZnNldCA9IDA7XG5cdGNvbnN0IHJvb3RzID0gYnZoLl9yb290cztcblx0Zm9yICggbGV0IGkgPSAwLCBsID0gcm9vdHMubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdGJ1ZmZlciA9IHJvb3RzWyBpIF07XG5cdFx0dWludDMyQXJyYXkgPSBuZXcgVWludDMyQXJyYXkoIGJ1ZmZlciApO1xuXHRcdHVpbnQxNkFycmF5ID0gbmV3IFVpbnQxNkFycmF5KCBidWZmZXIgKTtcblx0XHRmbG9hdDMyQXJyYXkgPSBuZXcgRmxvYXQzMkFycmF5KCBidWZmZXIgKTtcblxuXHRcdF90cmF2ZXJzZSggMCwgYnl0ZU9mZnNldCApO1xuXHRcdGJ5dGVPZmZzZXQgKz0gYnVmZmVyLmJ5dGVMZW5ndGg7XG5cblx0fVxuXG5cdGZ1bmN0aW9uIF90cmF2ZXJzZSggbm9kZUluZGV4MzIsIGJ5dGVPZmZzZXQsIGZvcmNlID0gZmFsc2UgKSB7XG5cblx0XHRjb25zdCBub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblx0XHRpZiAoIElTX0xFQUYoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApICkge1xuXG5cdFx0XHRjb25zdCBvZmZzZXQgPSBPRkZTRVQoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXHRcdFx0Y29uc3QgY291bnQgPSBDT1VOVCggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cblx0XHRcdGxldCBtaW54ID0gSW5maW5pdHk7XG5cdFx0XHRsZXQgbWlueSA9IEluZmluaXR5O1xuXHRcdFx0bGV0IG1pbnogPSBJbmZpbml0eTtcblx0XHRcdGxldCBtYXh4ID0gLSBJbmZpbml0eTtcblx0XHRcdGxldCBtYXh5ID0gLSBJbmZpbml0eTtcblx0XHRcdGxldCBtYXh6ID0gLSBJbmZpbml0eTtcblxuXG5cdFx0XHRmb3IgKCBsZXQgaSA9IDMgKiBvZmZzZXQsIGwgPSAzICogKCBvZmZzZXQgKyBjb3VudCApOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0XHRsZXQgaW5kZXggPSBpbmRleEFyclsgaSBdO1xuXHRcdFx0XHRjb25zdCB4ID0gcG9zQXR0ci5nZXRYKCBpbmRleCApO1xuXHRcdFx0XHRjb25zdCB5ID0gcG9zQXR0ci5nZXRZKCBpbmRleCApO1xuXHRcdFx0XHRjb25zdCB6ID0gcG9zQXR0ci5nZXRaKCBpbmRleCApO1xuXG5cdFx0XHRcdGlmICggeCA8IG1pbnggKSBtaW54ID0geDtcblx0XHRcdFx0aWYgKCB4ID4gbWF4eCApIG1heHggPSB4O1xuXG5cdFx0XHRcdGlmICggeSA8IG1pbnkgKSBtaW55ID0geTtcblx0XHRcdFx0aWYgKCB5ID4gbWF4eSApIG1heHkgPSB5O1xuXG5cdFx0XHRcdGlmICggeiA8IG1pbnogKSBtaW56ID0gejtcblx0XHRcdFx0aWYgKCB6ID4gbWF4eiApIG1heHogPSB6O1xuXG5cdFx0XHR9XG5cblxuXHRcdFx0aWYgKFxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMCBdICE9PSBtaW54IHx8XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAxIF0gIT09IG1pbnkgfHxcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDIgXSAhPT0gbWlueiB8fFxuXG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAzIF0gIT09IG1heHggfHxcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDQgXSAhPT0gbWF4eSB8fFxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgNSBdICE9PSBtYXh6XG5cdFx0XHQpIHtcblxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMCBdID0gbWlueDtcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDEgXSA9IG1pbnk7XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAyIF0gPSBtaW56O1xuXG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAzIF0gPSBtYXh4O1xuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgNCBdID0gbWF4eTtcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDUgXSA9IG1heHo7XG5cblx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0XHR9XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRjb25zdCBsZWZ0ID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdFx0Y29uc3QgcmlnaHQgPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblxuXHRcdFx0Ly8gdGhlIGlkZW50aWZ5aW5nIG5vZGUgaW5kaWNlcyBwcm92aWRlZCBieSB0aGUgc2hhcGVjYXN0IGZ1bmN0aW9uIGluY2x1ZGUgb2Zmc2V0cyBvZiBhbGxcblx0XHRcdC8vIHJvb3QgYnVmZmVycyB0byBndWFyYW50ZWUgdGhleSdyZSB1bmlxdWUgYmV0d2VlbiByb290cyBzbyBvZmZzZXQgbGVmdCBhbmQgcmlnaHQgaW5kaWNlcyBoZXJlLlxuXHRcdFx0bGV0IGZvcmNlQ2hpbGRyZW4gPSBmb3JjZTtcblx0XHRcdGxldCBpbmNsdWRlc0xlZnQgPSBmYWxzZTtcblx0XHRcdGxldCBpbmNsdWRlc1JpZ2h0ID0gZmFsc2U7XG5cblx0XHRcdGlmICggbm9kZUluZGljZXMgKSB7XG5cblx0XHRcdFx0Ly8gaWYgd2Ugc2VlIHRoYXQgbmVpdGhlciB0aGUgbGVmdCBvciByaWdodCBjaGlsZCBhcmUgaW5jbHVkZWQgaW4gdGhlIHNldCB0aGF0IG5lZWQgdG8gYmUgdXBkYXRlZFxuXHRcdFx0XHQvLyB0aGVuIHdlIGFzc3VtZSB0aGF0IGFsbCBjaGlsZHJlbiBuZWVkIHRvIGJlIHVwZGF0ZWQuXG5cdFx0XHRcdGlmICggISBmb3JjZUNoaWxkcmVuICkge1xuXG5cdFx0XHRcdFx0Y29uc3QgbGVmdE5vZGVJZCA9IGxlZnQgLyBVSU5UMzJfUEVSX05PREUgKyBieXRlT2Zmc2V0IC8gQllURVNfUEVSX05PREU7XG5cdFx0XHRcdFx0Y29uc3QgcmlnaHROb2RlSWQgPSByaWdodCAvIFVJTlQzMl9QRVJfTk9ERSArIGJ5dGVPZmZzZXQgLyBCWVRFU19QRVJfTk9ERTtcblx0XHRcdFx0XHRpbmNsdWRlc0xlZnQgPSBub2RlSW5kaWNlcy5oYXMoIGxlZnROb2RlSWQgKTtcblx0XHRcdFx0XHRpbmNsdWRlc1JpZ2h0ID0gbm9kZUluZGljZXMuaGFzKCByaWdodE5vZGVJZCApO1xuXHRcdFx0XHRcdGZvcmNlQ2hpbGRyZW4gPSAhIGluY2x1ZGVzTGVmdCAmJiAhIGluY2x1ZGVzUmlnaHQ7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdGluY2x1ZGVzTGVmdCA9IHRydWU7XG5cdFx0XHRcdGluY2x1ZGVzUmlnaHQgPSB0cnVlO1xuXG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHRyYXZlcnNlTGVmdCA9IGZvcmNlQ2hpbGRyZW4gfHwgaW5jbHVkZXNMZWZ0O1xuXHRcdFx0Y29uc3QgdHJhdmVyc2VSaWdodCA9IGZvcmNlQ2hpbGRyZW4gfHwgaW5jbHVkZXNSaWdodDtcblxuXHRcdFx0bGV0IGxlZnRDaGFuZ2UgPSBmYWxzZTtcblx0XHRcdGlmICggdHJhdmVyc2VMZWZ0ICkge1xuXG5cdFx0XHRcdGxlZnRDaGFuZ2UgPSBfdHJhdmVyc2UoIGxlZnQsIGJ5dGVPZmZzZXQsIGZvcmNlQ2hpbGRyZW4gKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRsZXQgcmlnaHRDaGFuZ2UgPSBmYWxzZTtcblx0XHRcdGlmICggdHJhdmVyc2VSaWdodCApIHtcblxuXHRcdFx0XHRyaWdodENoYW5nZSA9IF90cmF2ZXJzZSggcmlnaHQsIGJ5dGVPZmZzZXQsIGZvcmNlQ2hpbGRyZW4gKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBkaWRDaGFuZ2UgPSBsZWZ0Q2hhbmdlIHx8IHJpZ2h0Q2hhbmdlO1xuXHRcdFx0aWYgKCBkaWRDaGFuZ2UgKSB7XG5cblx0XHRcdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0XHRcdGNvbnN0IGxlZnRfaSA9IGxlZnQgKyBpO1xuXHRcdFx0XHRcdGNvbnN0IHJpZ2h0X2kgPSByaWdodCArIGk7XG5cdFx0XHRcdFx0Y29uc3QgbWluTGVmdFZhbHVlID0gZmxvYXQzMkFycmF5WyBsZWZ0X2kgXTtcblx0XHRcdFx0XHRjb25zdCBtYXhMZWZ0VmFsdWUgPSBmbG9hdDMyQXJyYXlbIGxlZnRfaSArIDMgXTtcblx0XHRcdFx0XHRjb25zdCBtaW5SaWdodFZhbHVlID0gZmxvYXQzMkFycmF5WyByaWdodF9pIF07XG5cdFx0XHRcdFx0Y29uc3QgbWF4UmlnaHRWYWx1ZSA9IGZsb2F0MzJBcnJheVsgcmlnaHRfaSArIDMgXTtcblxuXHRcdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyBpIF0gPSBtaW5MZWZ0VmFsdWUgPCBtaW5SaWdodFZhbHVlID8gbWluTGVmdFZhbHVlIDogbWluUmlnaHRWYWx1ZTtcblx0XHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgaSArIDMgXSA9IG1heExlZnRWYWx1ZSA+IG1heFJpZ2h0VmFsdWUgPyBtYXhMZWZ0VmFsdWUgOiBtYXhSaWdodFZhbHVlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gZGlkQ2hhbmdlO1xuXG5cdFx0fVxuXG5cdH1cblxufVxuXG5leHBvcnQgeyByZWZpdCB9O1xuIiwgIlxuZXhwb3J0IGZ1bmN0aW9uIGludGVyc2VjdHNOb2RlQm91bmRzKCBub2RlSW5kZXgzMiwgYXJyYXksIHJheSwgbmVhciwgZmFyICkge1xuXG5cdC8vIFRoaXMgZnVuY3Rpb24gcGVyZm9ybXMgaW50ZXJzZWN0aW9uIHRlc3RzIHNpbWlsYXIgdG8gUmF5LmludGVyc2VjdEJveCBpbiB0aHJlZS5qcyxcblx0Ly8gd2l0aCB0aGUgZGlmZmVyZW5jZSB0aGF0IHRoZSBib3ggdmFsdWVzIGFyZSByZWFkIGZyb20gYW4gYXJyYXkgdG8gaW1wcm92ZSBwZXJmb3JtYW5jZS5cblxuXHRsZXQgdG1pbiwgdG1heCwgdHltaW4sIHR5bWF4LCB0em1pbiwgdHptYXg7XG5cblx0Y29uc3QgaW52ZGlyeCA9IDEgLyByYXkuZGlyZWN0aW9uLngsXG5cdFx0aW52ZGlyeSA9IDEgLyByYXkuZGlyZWN0aW9uLnksXG5cdFx0aW52ZGlyeiA9IDEgLyByYXkuZGlyZWN0aW9uLno7XG5cblx0Y29uc3Qgb3ggPSByYXkub3JpZ2luLng7XG5cdGNvbnN0IG95ID0gcmF5Lm9yaWdpbi55O1xuXHRjb25zdCBveiA9IHJheS5vcmlnaW4uejtcblxuXHRsZXQgbWlueCA9IGFycmF5WyBub2RlSW5kZXgzMiBdO1xuXHRsZXQgbWF4eCA9IGFycmF5WyBub2RlSW5kZXgzMiArIDMgXTtcblxuXHRsZXQgbWlueSA9IGFycmF5WyBub2RlSW5kZXgzMiArIDEgXTtcblx0bGV0IG1heHkgPSBhcnJheVsgbm9kZUluZGV4MzIgKyAzICsgMSBdO1xuXG5cdGxldCBtaW56ID0gYXJyYXlbIG5vZGVJbmRleDMyICsgMiBdO1xuXHRsZXQgbWF4eiA9IGFycmF5WyBub2RlSW5kZXgzMiArIDMgKyAyIF07XG5cblx0aWYgKCBpbnZkaXJ4ID49IDAgKSB7XG5cblx0XHR0bWluID0gKCBtaW54IC0gb3ggKSAqIGludmRpcng7XG5cdFx0dG1heCA9ICggbWF4eCAtIG94ICkgKiBpbnZkaXJ4O1xuXG5cdH0gZWxzZSB7XG5cblx0XHR0bWluID0gKCBtYXh4IC0gb3ggKSAqIGludmRpcng7XG5cdFx0dG1heCA9ICggbWlueCAtIG94ICkgKiBpbnZkaXJ4O1xuXG5cdH1cblxuXHRpZiAoIGludmRpcnkgPj0gMCApIHtcblxuXHRcdHR5bWluID0gKCBtaW55IC0gb3kgKSAqIGludmRpcnk7XG5cdFx0dHltYXggPSAoIG1heHkgLSBveSApICogaW52ZGlyeTtcblxuXHR9IGVsc2Uge1xuXG5cdFx0dHltaW4gPSAoIG1heHkgLSBveSApICogaW52ZGlyeTtcblx0XHR0eW1heCA9ICggbWlueSAtIG95ICkgKiBpbnZkaXJ5O1xuXG5cdH1cblxuXHRpZiAoICggdG1pbiA+IHR5bWF4ICkgfHwgKCB0eW1pbiA+IHRtYXggKSApIHJldHVybiBmYWxzZTtcblxuXHRpZiAoIHR5bWluID4gdG1pbiB8fCBpc05hTiggdG1pbiApICkgdG1pbiA9IHR5bWluO1xuXG5cdGlmICggdHltYXggPCB0bWF4IHx8IGlzTmFOKCB0bWF4ICkgKSB0bWF4ID0gdHltYXg7XG5cblx0aWYgKCBpbnZkaXJ6ID49IDAgKSB7XG5cblx0XHR0em1pbiA9ICggbWlueiAtIG96ICkgKiBpbnZkaXJ6O1xuXHRcdHR6bWF4ID0gKCBtYXh6IC0gb3ogKSAqIGludmRpcno7XG5cblx0fSBlbHNlIHtcblxuXHRcdHR6bWluID0gKCBtYXh6IC0gb3ogKSAqIGludmRpcno7XG5cdFx0dHptYXggPSAoIG1pbnogLSBveiApICogaW52ZGlyejtcblxuXHR9XG5cblx0aWYgKCAoIHRtaW4gPiB0em1heCApIHx8ICggdHptaW4gPiB0bWF4ICkgKSByZXR1cm4gZmFsc2U7XG5cblx0aWYgKCB0em1pbiA+IHRtaW4gfHwgdG1pbiAhPT0gdG1pbiApIHRtaW4gPSB0em1pbjtcblxuXHRpZiAoIHR6bWF4IDwgdG1heCB8fCB0bWF4ICE9PSB0bWF4ICkgdG1heCA9IHR6bWF4O1xuXG5cdC8vcmV0dXJuIHBvaW50IGNsb3Nlc3QgdG8gdGhlIHJheSAocG9zaXRpdmUgc2lkZSlcblxuXHRyZXR1cm4gdG1pbiA8PSBmYXIgJiYgdG1heCA+PSBuZWFyO1xuXG59XG4iLCAiaW1wb3J0IHsgaW50ZXJzZWN0VHJpIH0gZnJvbSAnLi4vLi4vdXRpbHMvVGhyZWVSYXlJbnRlcnNlY3RVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgc2V0VHJpYW5nbGUgfSBmcm9tICcuLi8uLi91dGlscy9UcmlhbmdsZVV0aWxpdGllcy5qcyc7XG5cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwiaXRlcmF0aW9uVXRpbHMudGVtcGxhdGUuanNcIi4gKi9cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG5mdW5jdGlvbiBpbnRlcnNlY3RUcmlzX2luZGlyZWN0KCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG9mZnNldCwgY291bnQsIGludGVyc2VjdGlvbnMsIG5lYXIsIGZhciApIHtcblxuXHRjb25zdCB7IGdlb21ldHJ5LCBfaW5kaXJlY3RCdWZmZXIgfSA9IGJ2aDtcblx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGVuZCA9IG9mZnNldCArIGNvdW50OyBpIDwgZW5kOyBpICsrICkge1xuXG5cdFx0bGV0IHZpID0gX2luZGlyZWN0QnVmZmVyID8gX2luZGlyZWN0QnVmZmVyWyBpIF0gOiBpO1xuXHRcdGludGVyc2VjdFRyaSggZ2VvbWV0cnksIG1hdGVyaWFsT3JTaWRlLCByYXksIHZpLCBpbnRlcnNlY3Rpb25zLCBuZWFyLCBmYXIgKTtcblxuXG5cdH1cblxufVxuXG5mdW5jdGlvbiBpbnRlcnNlY3RDbG9zZXN0VHJpX2luZGlyZWN0KCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG9mZnNldCwgY291bnQsIG5lYXIsIGZhciApIHtcblxuXHRjb25zdCB7IGdlb21ldHJ5LCBfaW5kaXJlY3RCdWZmZXIgfSA9IGJ2aDtcblx0bGV0IGRpc3QgPSBJbmZpbml0eTtcblx0bGV0IHJlcyA9IG51bGw7XG5cdGZvciAoIGxldCBpID0gb2Zmc2V0LCBlbmQgPSBvZmZzZXQgKyBjb3VudDsgaSA8IGVuZDsgaSArKyApIHtcblxuXHRcdGxldCBpbnRlcnNlY3Rpb247XG5cdFx0aW50ZXJzZWN0aW9uID0gaW50ZXJzZWN0VHJpKCBnZW9tZXRyeSwgbWF0ZXJpYWxPclNpZGUsIHJheSwgX2luZGlyZWN0QnVmZmVyID8gX2luZGlyZWN0QnVmZmVyWyBpIF0gOiBpLCBudWxsLCBuZWFyLCBmYXIgKTtcblxuXG5cdFx0aWYgKCBpbnRlcnNlY3Rpb24gJiYgaW50ZXJzZWN0aW9uLmRpc3RhbmNlIDwgZGlzdCApIHtcblxuXHRcdFx0cmVzID0gaW50ZXJzZWN0aW9uO1xuXHRcdFx0ZGlzdCA9IGludGVyc2VjdGlvbi5kaXN0YW5jZTtcblxuXHRcdH1cblxuXHR9XG5cblx0cmV0dXJuIHJlcztcblxufVxuXG5mdW5jdGlvbiBpdGVyYXRlT3ZlclRyaWFuZ2xlc19pbmRpcmVjdChcblx0b2Zmc2V0LFxuXHRjb3VudCxcblx0YnZoLFxuXHRpbnRlcnNlY3RzVHJpYW5nbGVGdW5jLFxuXHRjb250YWluZWQsXG5cdGRlcHRoLFxuXHR0cmlhbmdsZVxuKSB7XG5cblx0Y29uc3QgeyBnZW9tZXRyeSB9ID0gYnZoO1xuXHRjb25zdCB7IGluZGV4IH0gPSBnZW9tZXRyeTtcblx0Y29uc3QgcG9zID0gZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGwgPSBjb3VudCArIG9mZnNldDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRsZXQgdHJpO1xuXHRcdHRyaSA9IGJ2aC5yZXNvbHZlVHJpYW5nbGVJbmRleCggaSApO1xuXG5cdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlLCB0cmkgKiAzLCBpbmRleCwgcG9zICk7XG5cdFx0dHJpYW5nbGUubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0aWYgKCBpbnRlcnNlY3RzVHJpYW5nbGVGdW5jKCB0cmlhbmdsZSwgdHJpLCBjb250YWluZWQsIGRlcHRoICkgKSB7XG5cblx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0fVxuXG5cdH1cblxuXHRyZXR1cm4gZmFsc2U7XG5cbn1cblxuZXhwb3J0IHsgaW50ZXJzZWN0Q2xvc2VzdFRyaV9pbmRpcmVjdCwgaW50ZXJzZWN0VHJpc19pbmRpcmVjdCwgaXRlcmF0ZU92ZXJUcmlhbmdsZXNfaW5kaXJlY3QgfTtcbiIsICJpbXBvcnQgeyBpbnRlcnNlY3RzTm9kZUJvdW5kcyB9IGZyb20gJy4uL3V0aWxzL2ludGVyc2VjdFV0aWxzLmpzJztcbmltcG9ydCB7IElTX0xFQUYsIE9GRlNFVCwgQ09VTlQsIExFRlRfTk9ERSwgUklHSFRfTk9ERSB9IGZyb20gJy4uL3V0aWxzL25vZGVCdWZmZXJVdGlscy5qcyc7XG5pbXBvcnQgeyBCdWZmZXJTdGFjayB9IGZyb20gJy4uL3V0aWxzL0J1ZmZlclN0YWNrLmpzJztcbmltcG9ydCB7IGludGVyc2VjdFRyaXMgfSBmcm9tICcuLi91dGlscy9pdGVyYXRpb25VdGlscy5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0ICcuLi91dGlscy9pdGVyYXRpb25VdGlsc19pbmRpcmVjdC5nZW5lcmF0ZWQuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwicmF5Y2FzdC50ZW1wbGF0ZS5qc1wiLiAqL1xuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuZnVuY3Rpb24gcmF5Y2FzdCggYnZoLCByb290LCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBpbnRlcnNlY3RzLCBuZWFyLCBmYXIgKSB7XG5cblx0QnVmZmVyU3RhY2suc2V0QnVmZmVyKCBidmguX3Jvb3RzWyByb290IF0gKTtcblx0aWYgKCBpbnRlcnNlY3RzTm9kZUJvdW5kcyggMCwgQnVmZmVyU3RhY2suZmxvYXQzMkFycmF5LCByYXksIG5lYXIsIGZhciApICkge1xuXG5cdFx0X3JheWNhc3QoIDAsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgaW50ZXJzZWN0cywgbmVhciwgZmFyICk7XG5cblx0fVxuXG5cdEJ1ZmZlclN0YWNrLmNsZWFyQnVmZmVyKCk7XG5cbn1cblxuZnVuY3Rpb24gX3JheWNhc3QoIG5vZGVJbmRleDMyLCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIGludGVyc2VjdHMsIG5lYXIsIGZhciApIHtcblxuXHRjb25zdCB7IGZsb2F0MzJBcnJheSwgdWludDE2QXJyYXksIHVpbnQzMkFycmF5IH0gPSBCdWZmZXJTdGFjaztcblx0Y29uc3Qgbm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cdGNvbnN0IGlzTGVhZiA9IElTX0xFQUYoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXHRpZiAoIGlzTGVhZiApIHtcblxuXHRcdGNvbnN0IG9mZnNldCA9IE9GRlNFVCggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0Y29uc3QgY291bnQgPSBDT1VOVCggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cblxuXHRcdGludGVyc2VjdFRyaXMoIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgb2Zmc2V0LCBjb3VudCwgaW50ZXJzZWN0cywgbmVhciwgZmFyICk7XG5cblxuXHR9IGVsc2Uge1xuXG5cdFx0Y29uc3QgbGVmdEluZGV4ID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdGlmICggaW50ZXJzZWN0c05vZGVCb3VuZHMoIGxlZnRJbmRleCwgZmxvYXQzMkFycmF5LCByYXksIG5lYXIsIGZhciApICkge1xuXG5cdFx0XHRfcmF5Y2FzdCggbGVmdEluZGV4LCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIGludGVyc2VjdHMsIG5lYXIsIGZhciApO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3QgcmlnaHRJbmRleCA9IFJJR0hUX05PREUoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXHRcdGlmICggaW50ZXJzZWN0c05vZGVCb3VuZHMoIHJpZ2h0SW5kZXgsIGZsb2F0MzJBcnJheSwgcmF5LCBuZWFyLCBmYXIgKSApIHtcblxuXHRcdFx0X3JheWNhc3QoIHJpZ2h0SW5kZXgsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgaW50ZXJzZWN0cywgbmVhciwgZmFyICk7XG5cblx0XHR9XG5cblx0fVxuXG59XG5cbmV4cG9ydCB7IHJheWNhc3QgfTtcbiIsICJpbXBvcnQgeyBJU19MRUFGLCBPRkZTRVQsIENPVU5ULCBTUExJVF9BWElTLCBMRUZUX05PREUsIFJJR0hUX05PREUgfSBmcm9tICcuLi91dGlscy9ub2RlQnVmZmVyVXRpbHMuanMnO1xuaW1wb3J0IHsgQnVmZmVyU3RhY2sgfSBmcm9tICcuLi91dGlscy9CdWZmZXJTdGFjay5qcyc7XG5pbXBvcnQgeyBpbnRlcnNlY3RzTm9kZUJvdW5kcyB9IGZyb20gJy4uL3V0aWxzL2ludGVyc2VjdFV0aWxzLmpzJztcbmltcG9ydCB7IGludGVyc2VjdENsb3Nlc3RUcmkgfSBmcm9tICcuLi91dGlscy9pdGVyYXRpb25VdGlscy5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0ICcuLi91dGlscy9pdGVyYXRpb25VdGlsc19pbmRpcmVjdC5nZW5lcmF0ZWQuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG4vKiBUaGlzIGZpbGUgaXMgZ2VuZXJhdGVkIGZyb20gXCJyYXljYXN0Rmlyc3QudGVtcGxhdGUuanNcIi4gKi9cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuY29uc3QgX3h5ekZpZWxkcyA9IFsgJ3gnLCAneScsICd6JyBdO1xuXG5mdW5jdGlvbiByYXljYXN0Rmlyc3QoIGJ2aCwgcm9vdCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgbmVhciwgZmFyICkge1xuXG5cdEJ1ZmZlclN0YWNrLnNldEJ1ZmZlciggYnZoLl9yb290c1sgcm9vdCBdICk7XG5cblx0bGV0IHJlc3VsdCA9IG51bGw7XG5cdGlmICggaW50ZXJzZWN0c05vZGVCb3VuZHMoIDAsIEJ1ZmZlclN0YWNrLmZsb2F0MzJBcnJheSwgcmF5LCBuZWFyLCBmYXIgKSApIHtcblxuXHRcdHJlc3VsdCA9IF9yYXljYXN0Rmlyc3QoIDAsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgbmVhciwgZmFyICk7XG5cblx0fVxuXG5cdEJ1ZmZlclN0YWNrLmNsZWFyQnVmZmVyKCk7XG5cblx0cmV0dXJuIHJlc3VsdDtcblxufVxuXG5mdW5jdGlvbiBfcmF5Y2FzdEZpcnN0KCBub2RlSW5kZXgzMiwgYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBuZWFyLCBmYXIgKSB7XG5cblx0Y29uc3QgeyBmbG9hdDMyQXJyYXksIHVpbnQxNkFycmF5LCB1aW50MzJBcnJheSB9ID0gQnVmZmVyU3RhY2s7XG5cdGxldCBub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblxuXHRjb25zdCBpc0xlYWYgPSBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblx0aWYgKCBpc0xlYWYgKSB7XG5cblx0XHRjb25zdCBvZmZzZXQgPSBPRkZTRVQoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXHRcdGNvbnN0IGNvdW50ID0gQ09VTlQoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXG5cblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tdW5yZWFjaGFibGVcblx0XHRyZXR1cm4gaW50ZXJzZWN0Q2xvc2VzdFRyaSggYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBvZmZzZXQsIGNvdW50LCBuZWFyLCBmYXIgKTtcblxuXG5cdH0gZWxzZSB7XG5cblx0XHQvLyBjb25zaWRlciB0aGUgcG9zaXRpb24gb2YgdGhlIHNwbGl0IHBsYW5lIHdpdGggcmVzcGVjdCB0byB0aGUgb25jb21pbmcgcmF5OyB3aGljaGV2ZXIgZGlyZWN0aW9uXG5cdFx0Ly8gdGhlIHJheSBpcyBjb21pbmcgZnJvbSwgbG9vayBmb3IgYW4gaW50ZXJzZWN0aW9uIGFtb25nIHRoYXQgc2lkZSBvZiB0aGUgdHJlZSBmaXJzdFxuXHRcdGNvbnN0IHNwbGl0QXhpcyA9IFNQTElUX0FYSVMoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXHRcdGNvbnN0IHh5ekF4aXMgPSBfeHl6RmllbGRzWyBzcGxpdEF4aXMgXTtcblx0XHRjb25zdCByYXlEaXIgPSByYXkuZGlyZWN0aW9uWyB4eXpBeGlzIF07XG5cdFx0Y29uc3QgbGVmdFRvUmlnaHQgPSByYXlEaXIgPj0gMDtcblxuXHRcdC8vIGMxIGlzIHRoZSBjaGlsZCB0byBjaGVjayBmaXJzdFxuXHRcdGxldCBjMSwgYzI7XG5cdFx0aWYgKCBsZWZ0VG9SaWdodCApIHtcblxuXHRcdFx0YzEgPSBMRUZUX05PREUoIG5vZGVJbmRleDMyICk7XG5cdFx0XHRjMiA9IFJJR0hUX05PREUoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0YzEgPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRcdGMyID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3QgYzFJbnRlcnNlY3Rpb24gPSBpbnRlcnNlY3RzTm9kZUJvdW5kcyggYzEsIGZsb2F0MzJBcnJheSwgcmF5LCBuZWFyLCBmYXIgKTtcblx0XHRjb25zdCBjMVJlc3VsdCA9IGMxSW50ZXJzZWN0aW9uID8gX3JheWNhc3RGaXJzdCggYzEsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgbmVhciwgZmFyICkgOiBudWxsO1xuXG5cdFx0Ly8gaWYgd2UgZ290IGFuIGludGVyc2VjdGlvbiBpbiB0aGUgZmlyc3Qgbm9kZSBhbmQgaXQncyBjbG9zZXIgdGhhbiB0aGUgc2Vjb25kIG5vZGUncyBib3VuZGluZ1xuXHRcdC8vIGJveCwgd2UgZG9uJ3QgbmVlZCB0byBjb25zaWRlciB0aGUgc2Vjb25kIG5vZGUgYmVjYXVzZSBpdCBjb3VsZG4ndCBwb3NzaWJseSBiZSBhIGJldHRlciByZXN1bHRcblx0XHRpZiAoIGMxUmVzdWx0ICkge1xuXG5cdFx0XHQvLyBjaGVjayBpZiB0aGUgcG9pbnQgaXMgd2l0aGluIHRoZSBzZWNvbmQgYm91bmRzXG5cdFx0XHQvLyBcInBvaW50XCIgaXMgaW4gdGhlIGxvY2FsIGZyYW1lIG9mIHRoZSBidmhcblx0XHRcdGNvbnN0IHBvaW50ID0gYzFSZXN1bHQucG9pbnRbIHh5ekF4aXMgXTtcblx0XHRcdGNvbnN0IGlzT3V0c2lkZSA9IGxlZnRUb1JpZ2h0ID9cblx0XHRcdFx0cG9pbnQgPD0gZmxvYXQzMkFycmF5WyBjMiArIHNwbGl0QXhpcyBdIDogLy8gbWluIGJvdW5kaW5nIGRhdGFcblx0XHRcdFx0cG9pbnQgPj0gZmxvYXQzMkFycmF5WyBjMiArIHNwbGl0QXhpcyArIDMgXTsgLy8gbWF4IGJvdW5kaW5nIGRhdGFcblxuXHRcdFx0aWYgKCBpc091dHNpZGUgKSB7XG5cblx0XHRcdFx0cmV0dXJuIGMxUmVzdWx0O1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHQvLyBlaXRoZXIgdGhlcmUgd2FzIG5vIGludGVyc2VjdGlvbiBpbiB0aGUgZmlyc3Qgbm9kZSwgb3IgdGhlcmUgY291bGQgc3RpbGwgYmUgYSBjbG9zZXJcblx0XHQvLyBpbnRlcnNlY3Rpb24gaW4gdGhlIHNlY29uZCwgc28gY2hlY2sgdGhlIHNlY29uZCBub2RlIGFuZCB0aGVuIHRha2UgdGhlIGJldHRlciBvZiB0aGUgdHdvXG5cdFx0Y29uc3QgYzJJbnRlcnNlY3Rpb24gPSBpbnRlcnNlY3RzTm9kZUJvdW5kcyggYzIsIGZsb2F0MzJBcnJheSwgcmF5LCBuZWFyLCBmYXIgKTtcblx0XHRjb25zdCBjMlJlc3VsdCA9IGMySW50ZXJzZWN0aW9uID8gX3JheWNhc3RGaXJzdCggYzIsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgbmVhciwgZmFyICkgOiBudWxsO1xuXG5cdFx0aWYgKCBjMVJlc3VsdCAmJiBjMlJlc3VsdCApIHtcblxuXHRcdFx0cmV0dXJuIGMxUmVzdWx0LmRpc3RhbmNlIDw9IGMyUmVzdWx0LmRpc3RhbmNlID8gYzFSZXN1bHQgOiBjMlJlc3VsdDtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdHJldHVybiBjMVJlc3VsdCB8fCBjMlJlc3VsdCB8fCBudWxsO1xuXG5cdFx0fVxuXG5cdH1cblxufVxuXG5leHBvcnQgeyByYXljYXN0Rmlyc3QgfTtcbiIsICJpbXBvcnQgeyBCb3gzLCBNYXRyaXg0IH0gZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgT3JpZW50ZWRCb3ggfSBmcm9tICcuLi8uLi9tYXRoL09yaWVudGVkQm94LmpzJztcbmltcG9ydCB7IEV4dGVuZGVkVHJpYW5nbGUgfSBmcm9tICcuLi8uLi9tYXRoL0V4dGVuZGVkVHJpYW5nbGUuanMnO1xuaW1wb3J0IHsgc2V0VHJpYW5nbGUgfSBmcm9tICcuLi8uLi91dGlscy9UcmlhbmdsZVV0aWxpdGllcy5qcyc7XG5pbXBvcnQgeyBhcnJheVRvQm94IH0gZnJvbSAnLi4vLi4vdXRpbHMvQXJyYXlCb3hVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgSVNfTEVBRiwgT0ZGU0VULCBDT1VOVCwgQk9VTkRJTkdfREFUQV9JTkRFWCwgTEVGVF9OT0RFLCBSSUdIVF9OT0RFIH0gZnJvbSAnLi4vdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzJztcbmltcG9ydCB7IEJ1ZmZlclN0YWNrIH0gZnJvbSAnLi4vdXRpbHMvQnVmZmVyU3RhY2suanMnO1xuaW1wb3J0IHsgZ2V0VHJpQ291bnQgfSBmcm9tICcuLi9idWlsZC9nZW9tZXRyeVV0aWxzLmpzJztcblxuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwiaW50ZXJzZWN0c0dlb21ldHJ5LnRlbXBsYXRlLmpzXCIuICovXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG4vKiBlc2xpbnQtZGlzYWJsZSBpbmRlbnQgKi9cblxuY29uc3QgYm91bmRpbmdCb3ggPSAvKiBAX19QVVJFX18gKi8gbmV3IEJveDMoKTtcbmNvbnN0IHRyaWFuZ2xlID0gLyogQF9fUFVSRV9fICovIG5ldyBFeHRlbmRlZFRyaWFuZ2xlKCk7XG5jb25zdCB0cmlhbmdsZTIgPSAvKiBAX19QVVJFX18gKi8gbmV3IEV4dGVuZGVkVHJpYW5nbGUoKTtcbmNvbnN0IGludmVydGVkTWF0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXRyaXg0KCk7XG5cbmNvbnN0IG9iYiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgT3JpZW50ZWRCb3goKTtcbmNvbnN0IG9iYjIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE9yaWVudGVkQm94KCk7XG5cbmZ1bmN0aW9uIGludGVyc2VjdHNHZW9tZXRyeSggYnZoLCByb290LCBvdGhlckdlb21ldHJ5LCBnZW9tZXRyeVRvQnZoICkge1xuXG5cdEJ1ZmZlclN0YWNrLnNldEJ1ZmZlciggYnZoLl9yb290c1sgcm9vdCBdICk7XG5cdGNvbnN0IHJlc3VsdCA9IF9pbnRlcnNlY3RzR2VvbWV0cnkoIDAsIGJ2aCwgb3RoZXJHZW9tZXRyeSwgZ2VvbWV0cnlUb0J2aCApO1xuXHRCdWZmZXJTdGFjay5jbGVhckJ1ZmZlcigpO1xuXG5cdHJldHVybiByZXN1bHQ7XG5cbn1cblxuZnVuY3Rpb24gX2ludGVyc2VjdHNHZW9tZXRyeSggbm9kZUluZGV4MzIsIGJ2aCwgb3RoZXJHZW9tZXRyeSwgZ2VvbWV0cnlUb0J2aCwgY2FjaGVkT2JiID0gbnVsbCApIHtcblxuXHRjb25zdCB7IGZsb2F0MzJBcnJheSwgdWludDE2QXJyYXksIHVpbnQzMkFycmF5IH0gPSBCdWZmZXJTdGFjaztcblx0bGV0IG5vZGVJbmRleDE2ID0gbm9kZUluZGV4MzIgKiAyO1xuXG5cdGlmICggY2FjaGVkT2JiID09PSBudWxsICkge1xuXG5cdFx0aWYgKCAhIG90aGVyR2VvbWV0cnkuYm91bmRpbmdCb3ggKSB7XG5cblx0XHRcdG90aGVyR2VvbWV0cnkuY29tcHV0ZUJvdW5kaW5nQm94KCk7XG5cblx0XHR9XG5cblx0XHRvYmIuc2V0KCBvdGhlckdlb21ldHJ5LmJvdW5kaW5nQm94Lm1pbiwgb3RoZXJHZW9tZXRyeS5ib3VuZGluZ0JveC5tYXgsIGdlb21ldHJ5VG9CdmggKTtcblx0XHRjYWNoZWRPYmIgPSBvYmI7XG5cblx0fVxuXG5cdGNvbnN0IGlzTGVhZiA9IElTX0xFQUYoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXHRpZiAoIGlzTGVhZiApIHtcblxuXHRcdGNvbnN0IHRoaXNHZW9tZXRyeSA9IGJ2aC5nZW9tZXRyeTtcblx0XHRjb25zdCB0aGlzSW5kZXggPSB0aGlzR2VvbWV0cnkuaW5kZXg7XG5cdFx0Y29uc3QgdGhpc1BvcyA9IHRoaXNHZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uO1xuXG5cdFx0Y29uc3Qgb3RoZXJJbmRleCA9IG90aGVyR2VvbWV0cnkuaW5kZXg7XG5cdFx0Y29uc3Qgb3RoZXJQb3MgPSBvdGhlckdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cblx0XHRjb25zdCBvZmZzZXQgPSBPRkZTRVQoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXHRcdGNvbnN0IGNvdW50ID0gQ09VTlQoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXG5cdFx0Ly8gZ2V0IHRoZSBpbnZlcnNlIG9mIHRoZSBnZW9tZXRyeSBtYXRyaXggc28gd2UgY2FuIHRyYW5zZm9ybSBvdXIgdHJpYW5nbGVzIGludG8gdGhlXG5cdFx0Ly8gZ2VvbWV0cnkgc3BhY2Ugd2UncmUgdHJ5aW5nIHRvIHRlc3QuIFdlIGFzc3VtZSB0aGVyZSBhcmUgZmV3ZXIgdHJpYW5nbGVzIGJlaW5nIGNoZWNrZWRcblx0XHQvLyBoZXJlLlxuXHRcdGludmVydGVkTWF0LmNvcHkoIGdlb21ldHJ5VG9CdmggKS5pbnZlcnQoKTtcblxuXHRcdGlmICggb3RoZXJHZW9tZXRyeS5ib3VuZHNUcmVlICkge1xuXG5cdFx0XHQvLyBpZiB0aGVyZSdzIGEgYm91bmRzIHRyZWVcblx0XHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIG5vZGVJbmRleDMyICksIGZsb2F0MzJBcnJheSwgb2JiMiApO1xuXHRcdFx0b2JiMi5tYXRyaXguY29weSggaW52ZXJ0ZWRNYXQgKTtcblx0XHRcdG9iYjIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHQvLyBUT0RPOiB1c2UgYSB0cmlhbmdsZSBpdGVyYXRpb24gZnVuY3Rpb24gaGVyZVxuXHRcdFx0Y29uc3QgcmVzID0gb3RoZXJHZW9tZXRyeS5ib3VuZHNUcmVlLnNoYXBlY2FzdCgge1xuXG5cdFx0XHRcdGludGVyc2VjdHNCb3VuZHM6IGJveCA9PiBvYmIyLmludGVyc2VjdHNCb3goIGJveCApLFxuXG5cdFx0XHRcdGludGVyc2VjdHNUcmlhbmdsZTogdHJpID0+IHtcblxuXHRcdFx0XHRcdHRyaS5hLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdHRyaS5iLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdHRyaS5jLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdHRyaS5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblxuXHRcdFx0XHRcdGZvciAoIGxldCBpID0gb2Zmc2V0ICogMywgbCA9ICggY291bnQgKyBvZmZzZXQgKSAqIDM7IGkgPCBsOyBpICs9IDMgKSB7XG5cblx0XHRcdFx0XHRcdC8vIHRoaXMgdHJpYW5nbGUgbmVlZHMgdG8gYmUgdHJhbnNmb3JtZWQgaW50byB0aGUgY3VycmVudCBCVkggY29vcmRpbmF0ZSBmcmFtZVxuXHRcdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgaSwgdGhpc0luZGV4LCB0aGlzUG9zICk7XG5cdFx0XHRcdFx0XHR0cmlhbmdsZTIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXHRcdFx0XHRcdFx0aWYgKCB0cmkuaW50ZXJzZWN0c1RyaWFuZ2xlKCB0cmlhbmdsZTIgKSApIHtcblxuXHRcdFx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0fVxuXG5cblx0XHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9ICk7XG5cblx0XHRcdHJldHVybiByZXM7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHQvLyBpZiB3ZSdyZSBqdXN0IGRlYWxpbmcgd2l0aCByYXcgZ2VvbWV0cnlcblx0XHRcdGNvbnN0IG90aGVyVHJpYW5nbGVDb3VudCA9IGdldFRyaUNvdW50KCBvdGhlckdlb21ldHJ5ICk7XG5cblxuXHRcdFx0Zm9yICggbGV0IGkgPSBvZmZzZXQgKiAzLCBsID0gKCBjb3VudCArIG9mZnNldCApICogMzsgaSA8IGw7IGkgKz0gMyApIHtcblxuXHRcdFx0XHQvLyB0aGlzIHRyaWFuZ2xlIG5lZWRzIHRvIGJlIHRyYW5zZm9ybWVkIGludG8gdGhlIGN1cnJlbnQgQlZIIGNvb3JkaW5hdGUgZnJhbWVcblx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlLCBpLCB0aGlzSW5kZXgsIHRoaXNQb3MgKTtcblxuXG5cdFx0XHRcdHRyaWFuZ2xlLmEuYXBwbHlNYXRyaXg0KCBpbnZlcnRlZE1hdCApO1xuXHRcdFx0XHR0cmlhbmdsZS5iLmFwcGx5TWF0cml4NCggaW52ZXJ0ZWRNYXQgKTtcblx0XHRcdFx0dHJpYW5nbGUuYy5hcHBseU1hdHJpeDQoIGludmVydGVkTWF0ICk7XG5cdFx0XHRcdHRyaWFuZ2xlLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRmb3IgKCBsZXQgaTIgPSAwLCBsMiA9IG90aGVyVHJpYW5nbGVDb3VudCAqIDM7IGkyIDwgbDI7IGkyICs9IDMgKSB7XG5cblx0XHRcdFx0XHRzZXRUcmlhbmdsZSggdHJpYW5nbGUyLCBpMiwgb3RoZXJJbmRleCwgb3RoZXJQb3MgKTtcblx0XHRcdFx0XHR0cmlhbmdsZTIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHRcdFx0aWYgKCB0cmlhbmdsZS5pbnRlcnNlY3RzVHJpYW5nbGUoIHRyaWFuZ2xlMiApICkge1xuXG5cdFx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblxuXHRcdFx0fVxuXG5cblx0XHR9XG5cblx0fSBlbHNlIHtcblxuXHRcdGNvbnN0IGxlZnQgPSBMRUZUX05PREUoIG5vZGVJbmRleDMyICk7XG5cdFx0Y29uc3QgcmlnaHQgPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblxuXHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIGxlZnQgKSwgZmxvYXQzMkFycmF5LCBib3VuZGluZ0JveCApO1xuXHRcdGNvbnN0IGxlZnRJbnRlcnNlY3Rpb24gPVxuXHRcdFx0Y2FjaGVkT2JiLmludGVyc2VjdHNCb3goIGJvdW5kaW5nQm94ICkgJiZcblx0XHRcdF9pbnRlcnNlY3RzR2VvbWV0cnkoIGxlZnQsIGJ2aCwgb3RoZXJHZW9tZXRyeSwgZ2VvbWV0cnlUb0J2aCwgY2FjaGVkT2JiICk7XG5cblx0XHRpZiAoIGxlZnRJbnRlcnNlY3Rpb24gKSByZXR1cm4gdHJ1ZTtcblxuXHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIHJpZ2h0ICksIGZsb2F0MzJBcnJheSwgYm91bmRpbmdCb3ggKTtcblx0XHRjb25zdCByaWdodEludGVyc2VjdGlvbiA9XG5cdFx0XHRjYWNoZWRPYmIuaW50ZXJzZWN0c0JveCggYm91bmRpbmdCb3ggKSAmJlxuXHRcdFx0X2ludGVyc2VjdHNHZW9tZXRyeSggcmlnaHQsIGJ2aCwgb3RoZXJHZW9tZXRyeSwgZ2VvbWV0cnlUb0J2aCwgY2FjaGVkT2JiICk7XG5cblx0XHRpZiAoIHJpZ2h0SW50ZXJzZWN0aW9uICkgcmV0dXJuIHRydWU7XG5cblx0XHRyZXR1cm4gZmFsc2U7XG5cblx0fVxuXG59XG5cbmV4cG9ydCB7IGludGVyc2VjdHNHZW9tZXRyeSB9O1xuIiwgImltcG9ydCB7IE1hdHJpeDQsIFZlY3RvcjMgfSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBPcmllbnRlZEJveCB9IGZyb20gJy4uLy4uL21hdGgvT3JpZW50ZWRCb3guanMnO1xuaW1wb3J0IHsgc2V0VHJpYW5nbGUgfSBmcm9tICcuLi8uLi91dGlscy9UcmlhbmdsZVV0aWxpdGllcy5qcyc7XG5pbXBvcnQgeyBnZXRUcmlDb3VudCB9IGZyb20gJy4uL2J1aWxkL2dlb21ldHJ5VXRpbHMuanMnO1xuaW1wb3J0IHsgRXh0ZW5kZWRUcmlhbmdsZVBvb2wgfSBmcm9tICcuLi8uLi91dGlscy9FeHRlbmRlZFRyaWFuZ2xlUG9vbC5qcyc7XG5cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG4vKiBUaGlzIGZpbGUgaXMgZ2VuZXJhdGVkIGZyb20gXCJjbG9zZXN0UG9pbnRUb0dlb21ldHJ5LnRlbXBsYXRlLmpzXCIuICovXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG5jb25zdCB0ZW1wTWF0cml4ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXRyaXg0KCk7XG5jb25zdCBvYmIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE9yaWVudGVkQm94KCk7XG5jb25zdCBvYmIyID0gLyogQF9fUFVSRV9fICovIG5ldyBPcmllbnRlZEJveCgpO1xuY29uc3QgdGVtcDEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcbmNvbnN0IHRlbXAyID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCB0ZW1wMyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgdGVtcDQgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblxuZnVuY3Rpb24gY2xvc2VzdFBvaW50VG9HZW9tZXRyeShcblx0YnZoLFxuXHRvdGhlckdlb21ldHJ5LFxuXHRnZW9tZXRyeVRvQnZoLFxuXHR0YXJnZXQxID0geyB9LFxuXHR0YXJnZXQyID0geyB9LFxuXHRtaW5UaHJlc2hvbGQgPSAwLFxuXHRtYXhUaHJlc2hvbGQgPSBJbmZpbml0eSxcbikge1xuXG5cdGlmICggISBvdGhlckdlb21ldHJ5LmJvdW5kaW5nQm94ICkge1xuXG5cdFx0b3RoZXJHZW9tZXRyeS5jb21wdXRlQm91bmRpbmdCb3goKTtcblxuXHR9XG5cblx0b2JiLnNldCggb3RoZXJHZW9tZXRyeS5ib3VuZGluZ0JveC5taW4sIG90aGVyR2VvbWV0cnkuYm91bmRpbmdCb3gubWF4LCBnZW9tZXRyeVRvQnZoICk7XG5cdG9iYi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0Y29uc3QgZ2VvbWV0cnkgPSBidmguZ2VvbWV0cnk7XG5cdGNvbnN0IHBvcyA9IGdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cdGNvbnN0IGluZGV4ID0gZ2VvbWV0cnkuaW5kZXg7XG5cdGNvbnN0IG90aGVyUG9zID0gb3RoZXJHZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uO1xuXHRjb25zdCBvdGhlckluZGV4ID0gb3RoZXJHZW9tZXRyeS5pbmRleDtcblx0Y29uc3QgdHJpYW5nbGUgPSBFeHRlbmRlZFRyaWFuZ2xlUG9vbC5nZXRQcmltaXRpdmUoKTtcblx0Y29uc3QgdHJpYW5nbGUyID0gRXh0ZW5kZWRUcmlhbmdsZVBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cblx0bGV0IHRlbXBUYXJnZXQxID0gdGVtcDE7XG5cdGxldCB0ZW1wVGFyZ2V0RGVzdDEgPSB0ZW1wMjtcblx0bGV0IHRlbXBUYXJnZXQyID0gbnVsbDtcblx0bGV0IHRlbXBUYXJnZXREZXN0MiA9IG51bGw7XG5cblx0aWYgKCB0YXJnZXQyICkge1xuXG5cdFx0dGVtcFRhcmdldDIgPSB0ZW1wMztcblx0XHR0ZW1wVGFyZ2V0RGVzdDIgPSB0ZW1wNDtcblxuXHR9XG5cblx0bGV0IGNsb3Nlc3REaXN0YW5jZSA9IEluZmluaXR5O1xuXHRsZXQgY2xvc2VzdERpc3RhbmNlVHJpSW5kZXggPSBudWxsO1xuXHRsZXQgY2xvc2VzdERpc3RhbmNlT3RoZXJUcmlJbmRleCA9IG51bGw7XG5cdHRlbXBNYXRyaXguY29weSggZ2VvbWV0cnlUb0J2aCApLmludmVydCgpO1xuXHRvYmIyLm1hdHJpeC5jb3B5KCB0ZW1wTWF0cml4ICk7XG5cdGJ2aC5zaGFwZWNhc3QoXG5cdFx0e1xuXG5cdFx0XHRib3VuZHNUcmF2ZXJzZU9yZGVyOiBib3ggPT4ge1xuXG5cdFx0XHRcdHJldHVybiBvYmIuZGlzdGFuY2VUb0JveCggYm94ICk7XG5cblx0XHRcdH0sXG5cblx0XHRcdGludGVyc2VjdHNCb3VuZHM6ICggYm94LCBpc0xlYWYsIHNjb3JlICkgPT4ge1xuXG5cdFx0XHRcdGlmICggc2NvcmUgPCBjbG9zZXN0RGlzdGFuY2UgJiYgc2NvcmUgPCBtYXhUaHJlc2hvbGQgKSB7XG5cblx0XHRcdFx0XHQvLyBpZiB3ZSBrbm93IHRoZSB0cmlhbmdsZXMgb2YgdGhpcyBib3VuZHMgd2lsbCBiZSBpbnRlcnNlY3RlZCBuZXh0IHRoZW5cblx0XHRcdFx0XHQvLyBzYXZlIHRoZSBib3VuZHMgdG8gdXNlIGR1cmluZyB0cmlhbmdsZSBjaGVja3MuXG5cdFx0XHRcdFx0aWYgKCBpc0xlYWYgKSB7XG5cblx0XHRcdFx0XHRcdG9iYjIubWluLmNvcHkoIGJveC5taW4gKTtcblx0XHRcdFx0XHRcdG9iYjIubWF4LmNvcHkoIGJveC5tYXggKTtcblx0XHRcdFx0XHRcdG9iYjIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdFx0fSxcblxuXHRcdFx0aW50ZXJzZWN0c1JhbmdlOiAoIG9mZnNldCwgY291bnQgKSA9PiB7XG5cblx0XHRcdFx0aWYgKCBvdGhlckdlb21ldHJ5LmJvdW5kc1RyZWUgKSB7XG5cblx0XHRcdFx0XHQvLyBpZiB0aGUgb3RoZXIgZ2VvbWV0cnkgaGFzIGEgYnZoIHRoZW4gdXNlIHRoZSBhY2NlbGVyYXRlZCBwYXRoIHdoZXJlIHdlIHVzZSBzaGFwZWNhc3QgdG8gZmluZFxuXHRcdFx0XHRcdC8vIHRoZSBjbG9zZXN0IGJvdW5kcyBpbiB0aGUgb3RoZXIgZ2VvbWV0cnkgdG8gY2hlY2suXG5cdFx0XHRcdFx0Y29uc3Qgb3RoZXJCdmggPSBvdGhlckdlb21ldHJ5LmJvdW5kc1RyZWU7XG5cdFx0XHRcdFx0cmV0dXJuIG90aGVyQnZoLnNoYXBlY2FzdCgge1xuXHRcdFx0XHRcdFx0Ym91bmRzVHJhdmVyc2VPcmRlcjogYm94ID0+IHtcblxuXHRcdFx0XHRcdFx0XHRyZXR1cm4gb2JiMi5kaXN0YW5jZVRvQm94KCBib3ggKTtcblxuXHRcdFx0XHRcdFx0fSxcblxuXHRcdFx0XHRcdFx0aW50ZXJzZWN0c0JvdW5kczogKCBib3gsIGlzTGVhZiwgc2NvcmUgKSA9PiB7XG5cblx0XHRcdFx0XHRcdFx0cmV0dXJuIHNjb3JlIDwgY2xvc2VzdERpc3RhbmNlICYmIHNjb3JlIDwgbWF4VGhyZXNob2xkO1xuXG5cdFx0XHRcdFx0XHR9LFxuXG5cdFx0XHRcdFx0XHRpbnRlcnNlY3RzUmFuZ2U6ICggb3RoZXJPZmZzZXQsIG90aGVyQ291bnQgKSA9PiB7XG5cblx0XHRcdFx0XHRcdFx0Zm9yICggbGV0IGkyID0gb3RoZXJPZmZzZXQsIGwyID0gb3RoZXJPZmZzZXQgKyBvdGhlckNvdW50OyBpMiA8IGwyOyBpMiArKyApIHtcblxuXG5cdFx0XHRcdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgMyAqIGkyLCBvdGhlckluZGV4LCBvdGhlclBvcyApO1xuXG5cdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUyLmEuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUyLmIuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUyLmMuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0XHRcdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBsOyBpICsrICkge1xuXG5cblx0XHRcdFx0XHRcdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZSwgMyAqIGksIGluZGV4LCBwb3MgKTtcblxuXHRcdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRjb25zdCBkaXN0ID0gdHJpYW5nbGUuZGlzdGFuY2VUb1RyaWFuZ2xlKCB0cmlhbmdsZTIsIHRlbXBUYXJnZXQxLCB0ZW1wVGFyZ2V0MiApO1xuXHRcdFx0XHRcdFx0XHRcdFx0aWYgKCBkaXN0IDwgY2xvc2VzdERpc3RhbmNlICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdHRlbXBUYXJnZXREZXN0MS5jb3B5KCB0ZW1wVGFyZ2V0MSApO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdGlmICggdGVtcFRhcmdldERlc3QyICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0dGVtcFRhcmdldERlc3QyLmNvcHkoIHRlbXBUYXJnZXQyICk7XG5cblx0XHRcdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZSA9IGRpc3Q7XG5cdFx0XHRcdFx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4ID0gaTtcblx0XHRcdFx0XHRcdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlT3RoZXJUcmlJbmRleCA9IGkyO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdFx0XHRcdC8vIHN0b3AgdHJhdmVyc2FsIGlmIHdlIGZpbmQgYSBwb2ludCB0aGF0J3MgdW5kZXIgdGhlIGdpdmVuIHRocmVzaG9sZFxuXHRcdFx0XHRcdFx0XHRcdFx0aWYgKCBkaXN0IDwgbWluVGhyZXNob2xkICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0gKTtcblxuXHRcdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdFx0Ly8gSWYgbm8gYm91bmRzIHRyZWUgdGhlbiB3ZSdsbCBqdXN0IGNoZWNrIGV2ZXJ5IHRyaWFuZ2xlLlxuXHRcdFx0XHRcdGNvbnN0IHRyaUNvdW50ID0gZ2V0VHJpQ291bnQoIG90aGVyR2VvbWV0cnkgKTtcblx0XHRcdFx0XHRmb3IgKCBsZXQgaTIgPSAwLCBsMiA9IHRyaUNvdW50OyBpMiA8IGwyOyBpMiArKyApIHtcblxuXHRcdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgMyAqIGkyLCBvdGhlckluZGV4LCBvdGhlclBvcyApO1xuXHRcdFx0XHRcdFx0dHJpYW5nbGUyLmEuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHR0cmlhbmdsZTIuYi5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5jLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0dHJpYW5nbGUyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGwgPSBvZmZzZXQgKyBjb3VudDsgaSA8IGw7IGkgKysgKSB7XG5cblxuXHRcdFx0XHRcdFx0XHRzZXRUcmlhbmdsZSggdHJpYW5nbGUsIDMgKiBpLCBpbmRleCwgcG9zICk7XG5cblx0XHRcdFx0XHRcdFx0dHJpYW5nbGUubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHRcdFx0XHRcdGNvbnN0IGRpc3QgPSB0cmlhbmdsZS5kaXN0YW5jZVRvVHJpYW5nbGUoIHRyaWFuZ2xlMiwgdGVtcFRhcmdldDEsIHRlbXBUYXJnZXQyICk7XG5cdFx0XHRcdFx0XHRcdGlmICggZGlzdCA8IGNsb3Nlc3REaXN0YW5jZSApIHtcblxuXHRcdFx0XHRcdFx0XHRcdHRlbXBUYXJnZXREZXN0MS5jb3B5KCB0ZW1wVGFyZ2V0MSApO1xuXG5cdFx0XHRcdFx0XHRcdFx0aWYgKCB0ZW1wVGFyZ2V0RGVzdDIgKSB7XG5cblx0XHRcdFx0XHRcdFx0XHRcdHRlbXBUYXJnZXREZXN0Mi5jb3B5KCB0ZW1wVGFyZ2V0MiApO1xuXG5cdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlID0gZGlzdDtcblx0XHRcdFx0XHRcdFx0XHRjbG9zZXN0RGlzdGFuY2VUcmlJbmRleCA9IGk7XG5cdFx0XHRcdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlT3RoZXJUcmlJbmRleCA9IGkyO1xuXG5cdFx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0XHQvLyBzdG9wIHRyYXZlcnNhbCBpZiB3ZSBmaW5kIGEgcG9pbnQgdGhhdCdzIHVuZGVyIHRoZSBnaXZlbiB0aHJlc2hvbGRcblx0XHRcdFx0XHRcdFx0aWYgKCBkaXN0IDwgbWluVGhyZXNob2xkICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9LFxuXG5cdFx0fVxuXG5cdCk7XG5cblx0RXh0ZW5kZWRUcmlhbmdsZVBvb2wucmVsZWFzZVByaW1pdGl2ZSggdHJpYW5nbGUgKTtcblx0RXh0ZW5kZWRUcmlhbmdsZVBvb2wucmVsZWFzZVByaW1pdGl2ZSggdHJpYW5nbGUyICk7XG5cblx0aWYgKCBjbG9zZXN0RGlzdGFuY2UgPT09IEluZmluaXR5ICkge1xuXG5cdFx0cmV0dXJuIG51bGw7XG5cblx0fVxuXG5cdGlmICggISB0YXJnZXQxLnBvaW50ICkge1xuXG5cdFx0dGFyZ2V0MS5wb2ludCA9IHRlbXBUYXJnZXREZXN0MS5jbG9uZSgpO1xuXG5cdH0gZWxzZSB7XG5cblx0XHR0YXJnZXQxLnBvaW50LmNvcHkoIHRlbXBUYXJnZXREZXN0MSApO1xuXG5cdH1cblxuXHR0YXJnZXQxLmRpc3RhbmNlID0gY2xvc2VzdERpc3RhbmNlLFxuXHR0YXJnZXQxLmZhY2VJbmRleCA9IGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4O1xuXG5cdGlmICggdGFyZ2V0MiApIHtcblxuXHRcdGlmICggISB0YXJnZXQyLnBvaW50ICkgdGFyZ2V0Mi5wb2ludCA9IHRlbXBUYXJnZXREZXN0Mi5jbG9uZSgpO1xuXHRcdGVsc2UgdGFyZ2V0Mi5wb2ludC5jb3B5KCB0ZW1wVGFyZ2V0RGVzdDIgKTtcblx0XHR0YXJnZXQyLnBvaW50LmFwcGx5TWF0cml4NCggdGVtcE1hdHJpeCApO1xuXHRcdHRlbXBUYXJnZXREZXN0MS5hcHBseU1hdHJpeDQoIHRlbXBNYXRyaXggKTtcblx0XHR0YXJnZXQyLmRpc3RhbmNlID0gdGVtcFRhcmdldERlc3QxLnN1YiggdGFyZ2V0Mi5wb2ludCApLmxlbmd0aCgpO1xuXHRcdHRhcmdldDIuZmFjZUluZGV4ID0gY2xvc2VzdERpc3RhbmNlT3RoZXJUcmlJbmRleDtcblxuXHR9XG5cblx0cmV0dXJuIHRhcmdldDE7XG5cbn1cblxuZXhwb3J0IHsgY2xvc2VzdFBvaW50VG9HZW9tZXRyeSB9O1xuIiwgImltcG9ydCB7IFVJTlQzMl9QRVJfTk9ERSwgQllURVNfUEVSX05PREUgfSBmcm9tICcuLi9Db25zdGFudHMuanMnO1xuaW1wb3J0IHsgSVNfTEVBRiwgT0ZGU0VULCBDT1VOVCwgTEVGVF9OT0RFLCBSSUdIVF9OT0RFIH0gZnJvbSAnLi4vdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzJztcblxuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG4vKiBUaGlzIGZpbGUgaXMgZ2VuZXJhdGVkIGZyb20gXCJyZWZpdC50ZW1wbGF0ZS5qc1wiLiAqL1xuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbmZ1bmN0aW9uIHJlZml0X2luZGlyZWN0KCBidmgsIG5vZGVJbmRpY2VzID0gbnVsbCApIHtcblxuXHRpZiAoIG5vZGVJbmRpY2VzICYmIEFycmF5LmlzQXJyYXkoIG5vZGVJbmRpY2VzICkgKSB7XG5cblx0XHRub2RlSW5kaWNlcyA9IG5ldyBTZXQoIG5vZGVJbmRpY2VzICk7XG5cblx0fVxuXG5cdGNvbnN0IGdlb21ldHJ5ID0gYnZoLmdlb21ldHJ5O1xuXHRjb25zdCBpbmRleEFyciA9IGdlb21ldHJ5LmluZGV4ID8gZ2VvbWV0cnkuaW5kZXguYXJyYXkgOiBudWxsO1xuXHRjb25zdCBwb3NBdHRyID0gZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblxuXHRsZXQgYnVmZmVyLCB1aW50MzJBcnJheSwgdWludDE2QXJyYXksIGZsb2F0MzJBcnJheTtcblx0bGV0IGJ5dGVPZmZzZXQgPSAwO1xuXHRjb25zdCByb290cyA9IGJ2aC5fcm9vdHM7XG5cdGZvciAoIGxldCBpID0gMCwgbCA9IHJvb3RzLmxlbmd0aDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRidWZmZXIgPSByb290c1sgaSBdO1xuXHRcdHVpbnQzMkFycmF5ID0gbmV3IFVpbnQzMkFycmF5KCBidWZmZXIgKTtcblx0XHR1aW50MTZBcnJheSA9IG5ldyBVaW50MTZBcnJheSggYnVmZmVyICk7XG5cdFx0ZmxvYXQzMkFycmF5ID0gbmV3IEZsb2F0MzJBcnJheSggYnVmZmVyICk7XG5cblx0XHRfdHJhdmVyc2UoIDAsIGJ5dGVPZmZzZXQgKTtcblx0XHRieXRlT2Zmc2V0ICs9IGJ1ZmZlci5ieXRlTGVuZ3RoO1xuXG5cdH1cblxuXHRmdW5jdGlvbiBfdHJhdmVyc2UoIG5vZGVJbmRleDMyLCBieXRlT2Zmc2V0LCBmb3JjZSA9IGZhbHNlICkge1xuXG5cdFx0Y29uc3Qgbm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cdFx0aWYgKCBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKSApIHtcblxuXHRcdFx0Y29uc3Qgb2Zmc2V0ID0gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRcdGNvbnN0IGNvdW50ID0gQ09VTlQoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXG5cdFx0XHRsZXQgbWlueCA9IEluZmluaXR5O1xuXHRcdFx0bGV0IG1pbnkgPSBJbmZpbml0eTtcblx0XHRcdGxldCBtaW56ID0gSW5maW5pdHk7XG5cdFx0XHRsZXQgbWF4eCA9IC0gSW5maW5pdHk7XG5cdFx0XHRsZXQgbWF4eSA9IC0gSW5maW5pdHk7XG5cdFx0XHRsZXQgbWF4eiA9IC0gSW5maW5pdHk7XG5cblx0XHRcdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRcdGNvbnN0IHQgPSAzICogYnZoLnJlc29sdmVUcmlhbmdsZUluZGV4KCBpICk7XG5cdFx0XHRcdGZvciAoIGxldCBqID0gMDsgaiA8IDM7IGogKysgKSB7XG5cblx0XHRcdFx0XHRsZXQgaW5kZXggPSB0ICsgajtcblx0XHRcdFx0XHRpbmRleCA9IGluZGV4QXJyID8gaW5kZXhBcnJbIGluZGV4IF0gOiBpbmRleDtcblxuXHRcdFx0XHRcdGNvbnN0IHggPSBwb3NBdHRyLmdldFgoIGluZGV4ICk7XG5cdFx0XHRcdFx0Y29uc3QgeSA9IHBvc0F0dHIuZ2V0WSggaW5kZXggKTtcblx0XHRcdFx0XHRjb25zdCB6ID0gcG9zQXR0ci5nZXRaKCBpbmRleCApO1xuXG5cdFx0XHRcdFx0aWYgKCB4IDwgbWlueCApIG1pbnggPSB4O1xuXHRcdFx0XHRcdGlmICggeCA+IG1heHggKSBtYXh4ID0geDtcblxuXHRcdFx0XHRcdGlmICggeSA8IG1pbnkgKSBtaW55ID0geTtcblx0XHRcdFx0XHRpZiAoIHkgPiBtYXh5ICkgbWF4eSA9IHk7XG5cblx0XHRcdFx0XHRpZiAoIHogPCBtaW56ICkgbWlueiA9IHo7XG5cdFx0XHRcdFx0aWYgKCB6ID4gbWF4eiApIG1heHogPSB6O1xuXG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblxuXHRcdFx0aWYgKFxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMCBdICE9PSBtaW54IHx8XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAxIF0gIT09IG1pbnkgfHxcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDIgXSAhPT0gbWlueiB8fFxuXG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAzIF0gIT09IG1heHggfHxcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDQgXSAhPT0gbWF4eSB8fFxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgNSBdICE9PSBtYXh6XG5cdFx0XHQpIHtcblxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMCBdID0gbWlueDtcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDEgXSA9IG1pbnk7XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAyIF0gPSBtaW56O1xuXG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAzIF0gPSBtYXh4O1xuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgNCBdID0gbWF4eTtcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDUgXSA9IG1heHo7XG5cblx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0XHR9XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRjb25zdCBsZWZ0ID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdFx0Y29uc3QgcmlnaHQgPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblxuXHRcdFx0Ly8gdGhlIGlkZW50aWZ5aW5nIG5vZGUgaW5kaWNlcyBwcm92aWRlZCBieSB0aGUgc2hhcGVjYXN0IGZ1bmN0aW9uIGluY2x1ZGUgb2Zmc2V0cyBvZiBhbGxcblx0XHRcdC8vIHJvb3QgYnVmZmVycyB0byBndWFyYW50ZWUgdGhleSdyZSB1bmlxdWUgYmV0d2VlbiByb290cyBzbyBvZmZzZXQgbGVmdCBhbmQgcmlnaHQgaW5kaWNlcyBoZXJlLlxuXHRcdFx0bGV0IGZvcmNlQ2hpbGRyZW4gPSBmb3JjZTtcblx0XHRcdGxldCBpbmNsdWRlc0xlZnQgPSBmYWxzZTtcblx0XHRcdGxldCBpbmNsdWRlc1JpZ2h0ID0gZmFsc2U7XG5cblx0XHRcdGlmICggbm9kZUluZGljZXMgKSB7XG5cblx0XHRcdFx0Ly8gaWYgd2Ugc2VlIHRoYXQgbmVpdGhlciB0aGUgbGVmdCBvciByaWdodCBjaGlsZCBhcmUgaW5jbHVkZWQgaW4gdGhlIHNldCB0aGF0IG5lZWQgdG8gYmUgdXBkYXRlZFxuXHRcdFx0XHQvLyB0aGVuIHdlIGFzc3VtZSB0aGF0IGFsbCBjaGlsZHJlbiBuZWVkIHRvIGJlIHVwZGF0ZWQuXG5cdFx0XHRcdGlmICggISBmb3JjZUNoaWxkcmVuICkge1xuXG5cdFx0XHRcdFx0Y29uc3QgbGVmdE5vZGVJZCA9IGxlZnQgLyBVSU5UMzJfUEVSX05PREUgKyBieXRlT2Zmc2V0IC8gQllURVNfUEVSX05PREU7XG5cdFx0XHRcdFx0Y29uc3QgcmlnaHROb2RlSWQgPSByaWdodCAvIFVJTlQzMl9QRVJfTk9ERSArIGJ5dGVPZmZzZXQgLyBCWVRFU19QRVJfTk9ERTtcblx0XHRcdFx0XHRpbmNsdWRlc0xlZnQgPSBub2RlSW5kaWNlcy5oYXMoIGxlZnROb2RlSWQgKTtcblx0XHRcdFx0XHRpbmNsdWRlc1JpZ2h0ID0gbm9kZUluZGljZXMuaGFzKCByaWdodE5vZGVJZCApO1xuXHRcdFx0XHRcdGZvcmNlQ2hpbGRyZW4gPSAhIGluY2x1ZGVzTGVmdCAmJiAhIGluY2x1ZGVzUmlnaHQ7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdGluY2x1ZGVzTGVmdCA9IHRydWU7XG5cdFx0XHRcdGluY2x1ZGVzUmlnaHQgPSB0cnVlO1xuXG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHRyYXZlcnNlTGVmdCA9IGZvcmNlQ2hpbGRyZW4gfHwgaW5jbHVkZXNMZWZ0O1xuXHRcdFx0Y29uc3QgdHJhdmVyc2VSaWdodCA9IGZvcmNlQ2hpbGRyZW4gfHwgaW5jbHVkZXNSaWdodDtcblxuXHRcdFx0bGV0IGxlZnRDaGFuZ2UgPSBmYWxzZTtcblx0XHRcdGlmICggdHJhdmVyc2VMZWZ0ICkge1xuXG5cdFx0XHRcdGxlZnRDaGFuZ2UgPSBfdHJhdmVyc2UoIGxlZnQsIGJ5dGVPZmZzZXQsIGZvcmNlQ2hpbGRyZW4gKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRsZXQgcmlnaHRDaGFuZ2UgPSBmYWxzZTtcblx0XHRcdGlmICggdHJhdmVyc2VSaWdodCApIHtcblxuXHRcdFx0XHRyaWdodENoYW5nZSA9IF90cmF2ZXJzZSggcmlnaHQsIGJ5dGVPZmZzZXQsIGZvcmNlQ2hpbGRyZW4gKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBkaWRDaGFuZ2UgPSBsZWZ0Q2hhbmdlIHx8IHJpZ2h0Q2hhbmdlO1xuXHRcdFx0aWYgKCBkaWRDaGFuZ2UgKSB7XG5cblx0XHRcdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0XHRcdGNvbnN0IGxlZnRfaSA9IGxlZnQgKyBpO1xuXHRcdFx0XHRcdGNvbnN0IHJpZ2h0X2kgPSByaWdodCArIGk7XG5cdFx0XHRcdFx0Y29uc3QgbWluTGVmdFZhbHVlID0gZmxvYXQzMkFycmF5WyBsZWZ0X2kgXTtcblx0XHRcdFx0XHRjb25zdCBtYXhMZWZ0VmFsdWUgPSBmbG9hdDMyQXJyYXlbIGxlZnRfaSArIDMgXTtcblx0XHRcdFx0XHRjb25zdCBtaW5SaWdodFZhbHVlID0gZmxvYXQzMkFycmF5WyByaWdodF9pIF07XG5cdFx0XHRcdFx0Y29uc3QgbWF4UmlnaHRWYWx1ZSA9IGZsb2F0MzJBcnJheVsgcmlnaHRfaSArIDMgXTtcblxuXHRcdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyBpIF0gPSBtaW5MZWZ0VmFsdWUgPCBtaW5SaWdodFZhbHVlID8gbWluTGVmdFZhbHVlIDogbWluUmlnaHRWYWx1ZTtcblx0XHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgaSArIDMgXSA9IG1heExlZnRWYWx1ZSA+IG1heFJpZ2h0VmFsdWUgPyBtYXhMZWZ0VmFsdWUgOiBtYXhSaWdodFZhbHVlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gZGlkQ2hhbmdlO1xuXG5cdFx0fVxuXG5cdH1cblxufVxuXG5leHBvcnQgeyByZWZpdF9pbmRpcmVjdCB9O1xuIiwgImltcG9ydCB7IGludGVyc2VjdHNOb2RlQm91bmRzIH0gZnJvbSAnLi4vdXRpbHMvaW50ZXJzZWN0VXRpbHMuanMnO1xuaW1wb3J0IHsgSVNfTEVBRiwgT0ZGU0VULCBDT1VOVCwgTEVGVF9OT0RFLCBSSUdIVF9OT0RFIH0gZnJvbSAnLi4vdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzJztcbmltcG9ydCB7IEJ1ZmZlclN0YWNrIH0gZnJvbSAnLi4vdXRpbHMvQnVmZmVyU3RhY2suanMnO1xuaW1wb3J0ICcuLi91dGlscy9pdGVyYXRpb25VdGlscy5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgaW50ZXJzZWN0VHJpc19pbmRpcmVjdCB9IGZyb20gJy4uL3V0aWxzL2l0ZXJhdGlvblV0aWxzX2luZGlyZWN0LmdlbmVyYXRlZC5qcyc7XG5cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG4vKiBUaGlzIGZpbGUgaXMgZ2VuZXJhdGVkIGZyb20gXCJyYXljYXN0LnRlbXBsYXRlLmpzXCIuICovXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG5mdW5jdGlvbiByYXljYXN0X2luZGlyZWN0KCBidmgsIHJvb3QsIG1hdGVyaWFsT3JTaWRlLCByYXksIGludGVyc2VjdHMsIG5lYXIsIGZhciApIHtcblxuXHRCdWZmZXJTdGFjay5zZXRCdWZmZXIoIGJ2aC5fcm9vdHNbIHJvb3QgXSApO1xuXHRpZiAoIGludGVyc2VjdHNOb2RlQm91bmRzKCAwLCBCdWZmZXJTdGFjay5mbG9hdDMyQXJyYXksIHJheSwgbmVhciwgZmFyICkgKSB7XG5cblx0XHRfcmF5Y2FzdCggMCwgYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBpbnRlcnNlY3RzLCBuZWFyLCBmYXIgKTtcblxuXHR9XG5cblx0QnVmZmVyU3RhY2suY2xlYXJCdWZmZXIoKTtcblxufVxuXG5mdW5jdGlvbiBfcmF5Y2FzdCggbm9kZUluZGV4MzIsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgaW50ZXJzZWN0cywgbmVhciwgZmFyICkge1xuXG5cdGNvbnN0IHsgZmxvYXQzMkFycmF5LCB1aW50MTZBcnJheSwgdWludDMyQXJyYXkgfSA9IEJ1ZmZlclN0YWNrO1xuXHRjb25zdCBub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblx0Y29uc3QgaXNMZWFmID0gSVNfTEVBRiggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cdGlmICggaXNMZWFmICkge1xuXG5cdFx0Y29uc3Qgb2Zmc2V0ID0gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRjb25zdCBjb3VudCA9IENPVU5UKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblxuXHRcdGludGVyc2VjdFRyaXNfaW5kaXJlY3QoIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgb2Zmc2V0LCBjb3VudCwgaW50ZXJzZWN0cywgbmVhciwgZmFyICk7XG5cblxuXHR9IGVsc2Uge1xuXG5cdFx0Y29uc3QgbGVmdEluZGV4ID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdGlmICggaW50ZXJzZWN0c05vZGVCb3VuZHMoIGxlZnRJbmRleCwgZmxvYXQzMkFycmF5LCByYXksIG5lYXIsIGZhciApICkge1xuXG5cdFx0XHRfcmF5Y2FzdCggbGVmdEluZGV4LCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIGludGVyc2VjdHMsIG5lYXIsIGZhciApO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3QgcmlnaHRJbmRleCA9IFJJR0hUX05PREUoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXHRcdGlmICggaW50ZXJzZWN0c05vZGVCb3VuZHMoIHJpZ2h0SW5kZXgsIGZsb2F0MzJBcnJheSwgcmF5LCBuZWFyLCBmYXIgKSApIHtcblxuXHRcdFx0X3JheWNhc3QoIHJpZ2h0SW5kZXgsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgaW50ZXJzZWN0cywgbmVhciwgZmFyICk7XG5cblx0XHR9XG5cblx0fVxuXG59XG5cbmV4cG9ydCB7IHJheWNhc3RfaW5kaXJlY3QgfTtcbiIsICJpbXBvcnQgeyBJU19MRUFGLCBPRkZTRVQsIENPVU5ULCBTUExJVF9BWElTLCBMRUZUX05PREUsIFJJR0hUX05PREUgfSBmcm9tICcuLi91dGlscy9ub2RlQnVmZmVyVXRpbHMuanMnO1xuaW1wb3J0IHsgQnVmZmVyU3RhY2sgfSBmcm9tICcuLi91dGlscy9CdWZmZXJTdGFjay5qcyc7XG5pbXBvcnQgeyBpbnRlcnNlY3RzTm9kZUJvdW5kcyB9IGZyb20gJy4uL3V0aWxzL2ludGVyc2VjdFV0aWxzLmpzJztcbmltcG9ydCAnLi4vdXRpbHMvaXRlcmF0aW9uVXRpbHMuZ2VuZXJhdGVkLmpzJztcbmltcG9ydCB7IGludGVyc2VjdENsb3Nlc3RUcmlfaW5kaXJlY3QgfSBmcm9tICcuLi91dGlscy9pdGVyYXRpb25VdGlsc19pbmRpcmVjdC5nZW5lcmF0ZWQuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG4vKiBUaGlzIGZpbGUgaXMgZ2VuZXJhdGVkIGZyb20gXCJyYXljYXN0Rmlyc3QudGVtcGxhdGUuanNcIi4gKi9cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuY29uc3QgX3h5ekZpZWxkcyA9IFsgJ3gnLCAneScsICd6JyBdO1xuXG5mdW5jdGlvbiByYXljYXN0Rmlyc3RfaW5kaXJlY3QoIGJ2aCwgcm9vdCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgbmVhciwgZmFyICkge1xuXG5cdEJ1ZmZlclN0YWNrLnNldEJ1ZmZlciggYnZoLl9yb290c1sgcm9vdCBdICk7XG5cblx0bGV0IHJlc3VsdCA9IG51bGw7XG5cdGlmICggaW50ZXJzZWN0c05vZGVCb3VuZHMoIDAsIEJ1ZmZlclN0YWNrLmZsb2F0MzJBcnJheSwgcmF5LCBuZWFyLCBmYXIgKSApIHtcblxuXHRcdHJlc3VsdCA9IF9yYXljYXN0Rmlyc3QoIDAsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgbmVhciwgZmFyICk7XG5cblx0fVxuXG5cdEJ1ZmZlclN0YWNrLmNsZWFyQnVmZmVyKCk7XG5cblx0cmV0dXJuIHJlc3VsdDtcblxufVxuXG5mdW5jdGlvbiBfcmF5Y2FzdEZpcnN0KCBub2RlSW5kZXgzMiwgYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBuZWFyLCBmYXIgKSB7XG5cblx0Y29uc3QgeyBmbG9hdDMyQXJyYXksIHVpbnQxNkFycmF5LCB1aW50MzJBcnJheSB9ID0gQnVmZmVyU3RhY2s7XG5cdGxldCBub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblxuXHRjb25zdCBpc0xlYWYgPSBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblx0aWYgKCBpc0xlYWYgKSB7XG5cblx0XHRjb25zdCBvZmZzZXQgPSBPRkZTRVQoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXHRcdGNvbnN0IGNvdW50ID0gQ09VTlQoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXG5cdFx0cmV0dXJuIGludGVyc2VjdENsb3Nlc3RUcmlfaW5kaXJlY3QoIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgb2Zmc2V0LCBjb3VudCwgbmVhciwgZmFyICk7XG5cblxuXHR9IGVsc2Uge1xuXG5cdFx0Ly8gY29uc2lkZXIgdGhlIHBvc2l0aW9uIG9mIHRoZSBzcGxpdCBwbGFuZSB3aXRoIHJlc3BlY3QgdG8gdGhlIG9uY29taW5nIHJheTsgd2hpY2hldmVyIGRpcmVjdGlvblxuXHRcdC8vIHRoZSByYXkgaXMgY29taW5nIGZyb20sIGxvb2sgZm9yIGFuIGludGVyc2VjdGlvbiBhbW9uZyB0aGF0IHNpZGUgb2YgdGhlIHRyZWUgZmlyc3Rcblx0XHRjb25zdCBzcGxpdEF4aXMgPSBTUExJVF9BWElTKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRjb25zdCB4eXpBeGlzID0gX3h5ekZpZWxkc1sgc3BsaXRBeGlzIF07XG5cdFx0Y29uc3QgcmF5RGlyID0gcmF5LmRpcmVjdGlvblsgeHl6QXhpcyBdO1xuXHRcdGNvbnN0IGxlZnRUb1JpZ2h0ID0gcmF5RGlyID49IDA7XG5cblx0XHQvLyBjMSBpcyB0aGUgY2hpbGQgdG8gY2hlY2sgZmlyc3Rcblx0XHRsZXQgYzEsIGMyO1xuXHRcdGlmICggbGVmdFRvUmlnaHQgKSB7XG5cblx0XHRcdGMxID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdFx0YzIgPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdGMxID0gUklHSFRfTk9ERSggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0XHRjMiA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IGMxSW50ZXJzZWN0aW9uID0gaW50ZXJzZWN0c05vZGVCb3VuZHMoIGMxLCBmbG9hdDMyQXJyYXksIHJheSwgbmVhciwgZmFyICk7XG5cdFx0Y29uc3QgYzFSZXN1bHQgPSBjMUludGVyc2VjdGlvbiA/IF9yYXljYXN0Rmlyc3QoIGMxLCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG5lYXIsIGZhciApIDogbnVsbDtcblxuXHRcdC8vIGlmIHdlIGdvdCBhbiBpbnRlcnNlY3Rpb24gaW4gdGhlIGZpcnN0IG5vZGUgYW5kIGl0J3MgY2xvc2VyIHRoYW4gdGhlIHNlY29uZCBub2RlJ3MgYm91bmRpbmdcblx0XHQvLyBib3gsIHdlIGRvbid0IG5lZWQgdG8gY29uc2lkZXIgdGhlIHNlY29uZCBub2RlIGJlY2F1c2UgaXQgY291bGRuJ3QgcG9zc2libHkgYmUgYSBiZXR0ZXIgcmVzdWx0XG5cdFx0aWYgKCBjMVJlc3VsdCApIHtcblxuXHRcdFx0Ly8gY2hlY2sgaWYgdGhlIHBvaW50IGlzIHdpdGhpbiB0aGUgc2Vjb25kIGJvdW5kc1xuXHRcdFx0Ly8gXCJwb2ludFwiIGlzIGluIHRoZSBsb2NhbCBmcmFtZSBvZiB0aGUgYnZoXG5cdFx0XHRjb25zdCBwb2ludCA9IGMxUmVzdWx0LnBvaW50WyB4eXpBeGlzIF07XG5cdFx0XHRjb25zdCBpc091dHNpZGUgPSBsZWZ0VG9SaWdodCA/XG5cdFx0XHRcdHBvaW50IDw9IGZsb2F0MzJBcnJheVsgYzIgKyBzcGxpdEF4aXMgXSA6IC8vIG1pbiBib3VuZGluZyBkYXRhXG5cdFx0XHRcdHBvaW50ID49IGZsb2F0MzJBcnJheVsgYzIgKyBzcGxpdEF4aXMgKyAzIF07IC8vIG1heCBib3VuZGluZyBkYXRhXG5cblx0XHRcdGlmICggaXNPdXRzaWRlICkge1xuXG5cdFx0XHRcdHJldHVybiBjMVJlc3VsdDtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Ly8gZWl0aGVyIHRoZXJlIHdhcyBubyBpbnRlcnNlY3Rpb24gaW4gdGhlIGZpcnN0IG5vZGUsIG9yIHRoZXJlIGNvdWxkIHN0aWxsIGJlIGEgY2xvc2VyXG5cdFx0Ly8gaW50ZXJzZWN0aW9uIGluIHRoZSBzZWNvbmQsIHNvIGNoZWNrIHRoZSBzZWNvbmQgbm9kZSBhbmQgdGhlbiB0YWtlIHRoZSBiZXR0ZXIgb2YgdGhlIHR3b1xuXHRcdGNvbnN0IGMySW50ZXJzZWN0aW9uID0gaW50ZXJzZWN0c05vZGVCb3VuZHMoIGMyLCBmbG9hdDMyQXJyYXksIHJheSwgbmVhciwgZmFyICk7XG5cdFx0Y29uc3QgYzJSZXN1bHQgPSBjMkludGVyc2VjdGlvbiA/IF9yYXljYXN0Rmlyc3QoIGMyLCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG5lYXIsIGZhciApIDogbnVsbDtcblxuXHRcdGlmICggYzFSZXN1bHQgJiYgYzJSZXN1bHQgKSB7XG5cblx0XHRcdHJldHVybiBjMVJlc3VsdC5kaXN0YW5jZSA8PSBjMlJlc3VsdC5kaXN0YW5jZSA/IGMxUmVzdWx0IDogYzJSZXN1bHQ7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRyZXR1cm4gYzFSZXN1bHQgfHwgYzJSZXN1bHQgfHwgbnVsbDtcblxuXHRcdH1cblxuXHR9XG5cbn1cblxuZXhwb3J0IHsgcmF5Y2FzdEZpcnN0X2luZGlyZWN0IH07XG4iLCAiaW1wb3J0IHsgQm94MywgTWF0cml4NCB9IGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yaWVudGVkQm94IH0gZnJvbSAnLi4vLi4vbWF0aC9PcmllbnRlZEJveC5qcyc7XG5pbXBvcnQgeyBFeHRlbmRlZFRyaWFuZ2xlIH0gZnJvbSAnLi4vLi4vbWF0aC9FeHRlbmRlZFRyaWFuZ2xlLmpzJztcbmltcG9ydCB7IHNldFRyaWFuZ2xlIH0gZnJvbSAnLi4vLi4vdXRpbHMvVHJpYW5nbGVVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgYXJyYXlUb0JveCB9IGZyb20gJy4uLy4uL3V0aWxzL0FycmF5Qm94VXRpbGl0aWVzLmpzJztcbmltcG9ydCB7IElTX0xFQUYsIE9GRlNFVCwgQ09VTlQsIEJPVU5ESU5HX0RBVEFfSU5ERVgsIExFRlRfTk9ERSwgUklHSFRfTk9ERSB9IGZyb20gJy4uL3V0aWxzL25vZGVCdWZmZXJVdGlscy5qcyc7XG5pbXBvcnQgeyBCdWZmZXJTdGFjayB9IGZyb20gJy4uL3V0aWxzL0J1ZmZlclN0YWNrLmpzJztcbmltcG9ydCB7IGdldFRyaUNvdW50IH0gZnJvbSAnLi4vYnVpbGQvZ2VvbWV0cnlVdGlscy5qcyc7XG5cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cbi8qIFRoaXMgZmlsZSBpcyBnZW5lcmF0ZWQgZnJvbSBcImludGVyc2VjdHNHZW9tZXRyeS50ZW1wbGF0ZS5qc1wiLiAqL1xuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogZXNsaW50LWRpc2FibGUgaW5kZW50ICovXG5cbmNvbnN0IGJvdW5kaW5nQm94ID0gLyogQF9fUFVSRV9fICovIG5ldyBCb3gzKCk7XG5jb25zdCB0cmlhbmdsZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRXh0ZW5kZWRUcmlhbmdsZSgpO1xuY29uc3QgdHJpYW5nbGUyID0gLyogQF9fUFVSRV9fICovIG5ldyBFeHRlbmRlZFRyaWFuZ2xlKCk7XG5jb25zdCBpbnZlcnRlZE1hdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWF0cml4NCgpO1xuXG5jb25zdCBvYmIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE9yaWVudGVkQm94KCk7XG5jb25zdCBvYmIyID0gLyogQF9fUFVSRV9fICovIG5ldyBPcmllbnRlZEJveCgpO1xuXG5mdW5jdGlvbiBpbnRlcnNlY3RzR2VvbWV0cnlfaW5kaXJlY3QoIGJ2aCwgcm9vdCwgb3RoZXJHZW9tZXRyeSwgZ2VvbWV0cnlUb0J2aCApIHtcblxuXHRCdWZmZXJTdGFjay5zZXRCdWZmZXIoIGJ2aC5fcm9vdHNbIHJvb3QgXSApO1xuXHRjb25zdCByZXN1bHQgPSBfaW50ZXJzZWN0c0dlb21ldHJ5KCAwLCBidmgsIG90aGVyR2VvbWV0cnksIGdlb21ldHJ5VG9CdmggKTtcblx0QnVmZmVyU3RhY2suY2xlYXJCdWZmZXIoKTtcblxuXHRyZXR1cm4gcmVzdWx0O1xuXG59XG5cbmZ1bmN0aW9uIF9pbnRlcnNlY3RzR2VvbWV0cnkoIG5vZGVJbmRleDMyLCBidmgsIG90aGVyR2VvbWV0cnksIGdlb21ldHJ5VG9CdmgsIGNhY2hlZE9iYiA9IG51bGwgKSB7XG5cblx0Y29uc3QgeyBmbG9hdDMyQXJyYXksIHVpbnQxNkFycmF5LCB1aW50MzJBcnJheSB9ID0gQnVmZmVyU3RhY2s7XG5cdGxldCBub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblxuXHRpZiAoIGNhY2hlZE9iYiA9PT0gbnVsbCApIHtcblxuXHRcdGlmICggISBvdGhlckdlb21ldHJ5LmJvdW5kaW5nQm94ICkge1xuXG5cdFx0XHRvdGhlckdlb21ldHJ5LmNvbXB1dGVCb3VuZGluZ0JveCgpO1xuXG5cdFx0fVxuXG5cdFx0b2JiLnNldCggb3RoZXJHZW9tZXRyeS5ib3VuZGluZ0JveC5taW4sIG90aGVyR2VvbWV0cnkuYm91bmRpbmdCb3gubWF4LCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0Y2FjaGVkT2JiID0gb2JiO1xuXG5cdH1cblxuXHRjb25zdCBpc0xlYWYgPSBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblx0aWYgKCBpc0xlYWYgKSB7XG5cblx0XHRjb25zdCB0aGlzR2VvbWV0cnkgPSBidmguZ2VvbWV0cnk7XG5cdFx0Y29uc3QgdGhpc0luZGV4ID0gdGhpc0dlb21ldHJ5LmluZGV4O1xuXHRcdGNvbnN0IHRoaXNQb3MgPSB0aGlzR2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblxuXHRcdGNvbnN0IG90aGVySW5kZXggPSBvdGhlckdlb21ldHJ5LmluZGV4O1xuXHRcdGNvbnN0IG90aGVyUG9zID0gb3RoZXJHZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uO1xuXG5cdFx0Y29uc3Qgb2Zmc2V0ID0gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRjb25zdCBjb3VudCA9IENPVU5UKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblxuXHRcdC8vIGdldCB0aGUgaW52ZXJzZSBvZiB0aGUgZ2VvbWV0cnkgbWF0cml4IHNvIHdlIGNhbiB0cmFuc2Zvcm0gb3VyIHRyaWFuZ2xlcyBpbnRvIHRoZVxuXHRcdC8vIGdlb21ldHJ5IHNwYWNlIHdlJ3JlIHRyeWluZyB0byB0ZXN0LiBXZSBhc3N1bWUgdGhlcmUgYXJlIGZld2VyIHRyaWFuZ2xlcyBiZWluZyBjaGVja2VkXG5cdFx0Ly8gaGVyZS5cblx0XHRpbnZlcnRlZE1hdC5jb3B5KCBnZW9tZXRyeVRvQnZoICkuaW52ZXJ0KCk7XG5cblx0XHRpZiAoIG90aGVyR2VvbWV0cnkuYm91bmRzVHJlZSApIHtcblxuXHRcdFx0Ly8gaWYgdGhlcmUncyBhIGJvdW5kcyB0cmVlXG5cdFx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBub2RlSW5kZXgzMiApLCBmbG9hdDMyQXJyYXksIG9iYjIgKTtcblx0XHRcdG9iYjIubWF0cml4LmNvcHkoIGludmVydGVkTWF0ICk7XG5cdFx0XHRvYmIyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0Ly8gVE9ETzogdXNlIGEgdHJpYW5nbGUgaXRlcmF0aW9uIGZ1bmN0aW9uIGhlcmVcblx0XHRcdGNvbnN0IHJlcyA9IG90aGVyR2VvbWV0cnkuYm91bmRzVHJlZS5zaGFwZWNhc3QoIHtcblxuXHRcdFx0XHRpbnRlcnNlY3RzQm91bmRzOiBib3ggPT4gb2JiMi5pbnRlcnNlY3RzQm94KCBib3ggKSxcblxuXHRcdFx0XHRpbnRlcnNlY3RzVHJpYW5nbGU6IHRyaSA9PiB7XG5cblx0XHRcdFx0XHR0cmkuYS5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHR0cmkuYi5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHR0cmkuYy5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHR0cmkubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHRcdFx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGwgPSBjb3VudCArIG9mZnNldDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdFx0XHRcdC8vIHRoaXMgdHJpYW5nbGUgbmVlZHMgdG8gYmUgdHJhbnNmb3JtZWQgaW50byB0aGUgY3VycmVudCBCVkggY29vcmRpbmF0ZSBmcmFtZVxuXHRcdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgMyAqIGJ2aC5yZXNvbHZlVHJpYW5nbGVJbmRleCggaSApLCB0aGlzSW5kZXgsIHRoaXNQb3MgKTtcblx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cdFx0XHRcdFx0XHRpZiAoIHRyaS5pbnRlcnNlY3RzVHJpYW5nbGUoIHRyaWFuZ2xlMiApICkge1xuXG5cdFx0XHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHR9XG5cblxuXHRcdFx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdH0gKTtcblxuXHRcdFx0cmV0dXJuIHJlcztcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdC8vIGlmIHdlJ3JlIGp1c3QgZGVhbGluZyB3aXRoIHJhdyBnZW9tZXRyeVxuXHRcdFx0Y29uc3Qgb3RoZXJUcmlhbmdsZUNvdW50ID0gZ2V0VHJpQ291bnQoIG90aGVyR2VvbWV0cnkgKTtcblxuXHRcdFx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGwgPSBjb3VudCArIG9mZnNldDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdFx0Ly8gdGhpcyB0cmlhbmdsZSBuZWVkcyB0byBiZSB0cmFuc2Zvcm1lZCBpbnRvIHRoZSBjdXJyZW50IEJWSCBjb29yZGluYXRlIGZyYW1lXG5cdFx0XHRcdGNvbnN0IHRpID0gYnZoLnJlc29sdmVUcmlhbmdsZUluZGV4KCBpICk7XG5cdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZSwgMyAqIHRpLCB0aGlzSW5kZXgsIHRoaXNQb3MgKTtcblxuXG5cdFx0XHRcdHRyaWFuZ2xlLmEuYXBwbHlNYXRyaXg0KCBpbnZlcnRlZE1hdCApO1xuXHRcdFx0XHR0cmlhbmdsZS5iLmFwcGx5TWF0cml4NCggaW52ZXJ0ZWRNYXQgKTtcblx0XHRcdFx0dHJpYW5nbGUuYy5hcHBseU1hdHJpeDQoIGludmVydGVkTWF0ICk7XG5cdFx0XHRcdHRyaWFuZ2xlLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRmb3IgKCBsZXQgaTIgPSAwLCBsMiA9IG90aGVyVHJpYW5nbGVDb3VudCAqIDM7IGkyIDwgbDI7IGkyICs9IDMgKSB7XG5cblx0XHRcdFx0XHRzZXRUcmlhbmdsZSggdHJpYW5nbGUyLCBpMiwgb3RoZXJJbmRleCwgb3RoZXJQb3MgKTtcblx0XHRcdFx0XHR0cmlhbmdsZTIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHRcdFx0aWYgKCB0cmlhbmdsZS5pbnRlcnNlY3RzVHJpYW5nbGUoIHRyaWFuZ2xlMiApICkge1xuXG5cdFx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXG5cdFx0fVxuXG5cdH0gZWxzZSB7XG5cblx0XHRjb25zdCBsZWZ0ID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdGNvbnN0IHJpZ2h0ID0gUklHSFRfTk9ERSggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBsZWZ0ICksIGZsb2F0MzJBcnJheSwgYm91bmRpbmdCb3ggKTtcblx0XHRjb25zdCBsZWZ0SW50ZXJzZWN0aW9uID1cblx0XHRcdGNhY2hlZE9iYi5pbnRlcnNlY3RzQm94KCBib3VuZGluZ0JveCApICYmXG5cdFx0XHRfaW50ZXJzZWN0c0dlb21ldHJ5KCBsZWZ0LCBidmgsIG90aGVyR2VvbWV0cnksIGdlb21ldHJ5VG9CdmgsIGNhY2hlZE9iYiApO1xuXG5cdFx0aWYgKCBsZWZ0SW50ZXJzZWN0aW9uICkgcmV0dXJuIHRydWU7XG5cblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCByaWdodCApLCBmbG9hdDMyQXJyYXksIGJvdW5kaW5nQm94ICk7XG5cdFx0Y29uc3QgcmlnaHRJbnRlcnNlY3Rpb24gPVxuXHRcdFx0Y2FjaGVkT2JiLmludGVyc2VjdHNCb3goIGJvdW5kaW5nQm94ICkgJiZcblx0XHRcdF9pbnRlcnNlY3RzR2VvbWV0cnkoIHJpZ2h0LCBidmgsIG90aGVyR2VvbWV0cnksIGdlb21ldHJ5VG9CdmgsIGNhY2hlZE9iYiApO1xuXG5cdFx0aWYgKCByaWdodEludGVyc2VjdGlvbiApIHJldHVybiB0cnVlO1xuXG5cdFx0cmV0dXJuIGZhbHNlO1xuXG5cdH1cblxufVxuXG5leHBvcnQgeyBpbnRlcnNlY3RzR2VvbWV0cnlfaW5kaXJlY3QgfTtcbiIsICJpbXBvcnQgeyBNYXRyaXg0LCBWZWN0b3IzIH0gZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgT3JpZW50ZWRCb3ggfSBmcm9tICcuLi8uLi9tYXRoL09yaWVudGVkQm94LmpzJztcbmltcG9ydCB7IHNldFRyaWFuZ2xlIH0gZnJvbSAnLi4vLi4vdXRpbHMvVHJpYW5nbGVVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgZ2V0VHJpQ291bnQgfSBmcm9tICcuLi9idWlsZC9nZW9tZXRyeVV0aWxzLmpzJztcbmltcG9ydCB7IEV4dGVuZGVkVHJpYW5nbGVQb29sIH0gZnJvbSAnLi4vLi4vdXRpbHMvRXh0ZW5kZWRUcmlhbmdsZVBvb2wuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwiY2xvc2VzdFBvaW50VG9HZW9tZXRyeS50ZW1wbGF0ZS5qc1wiLiAqL1xuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuY29uc3QgdGVtcE1hdHJpeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWF0cml4NCgpO1xuY29uc3Qgb2JiID0gLyogQF9fUFVSRV9fICovIG5ldyBPcmllbnRlZEJveCgpO1xuY29uc3Qgb2JiMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgT3JpZW50ZWRCb3goKTtcbmNvbnN0IHRlbXAxID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCB0ZW1wMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgdGVtcDMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcbmNvbnN0IHRlbXA0ID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cbmZ1bmN0aW9uIGNsb3Nlc3RQb2ludFRvR2VvbWV0cnlfaW5kaXJlY3QoXG5cdGJ2aCxcblx0b3RoZXJHZW9tZXRyeSxcblx0Z2VvbWV0cnlUb0J2aCxcblx0dGFyZ2V0MSA9IHsgfSxcblx0dGFyZ2V0MiA9IHsgfSxcblx0bWluVGhyZXNob2xkID0gMCxcblx0bWF4VGhyZXNob2xkID0gSW5maW5pdHksXG4pIHtcblxuXHRpZiAoICEgb3RoZXJHZW9tZXRyeS5ib3VuZGluZ0JveCApIHtcblxuXHRcdG90aGVyR2VvbWV0cnkuY29tcHV0ZUJvdW5kaW5nQm94KCk7XG5cblx0fVxuXG5cdG9iYi5zZXQoIG90aGVyR2VvbWV0cnkuYm91bmRpbmdCb3gubWluLCBvdGhlckdlb21ldHJ5LmJvdW5kaW5nQm94Lm1heCwgZ2VvbWV0cnlUb0J2aCApO1xuXHRvYmIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdGNvbnN0IGdlb21ldHJ5ID0gYnZoLmdlb21ldHJ5O1xuXHRjb25zdCBwb3MgPSBnZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uO1xuXHRjb25zdCBpbmRleCA9IGdlb21ldHJ5LmluZGV4O1xuXHRjb25zdCBvdGhlclBvcyA9IG90aGVyR2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblx0Y29uc3Qgb3RoZXJJbmRleCA9IG90aGVyR2VvbWV0cnkuaW5kZXg7XG5cdGNvbnN0IHRyaWFuZ2xlID0gRXh0ZW5kZWRUcmlhbmdsZVBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdGNvbnN0IHRyaWFuZ2xlMiA9IEV4dGVuZGVkVHJpYW5nbGVQb29sLmdldFByaW1pdGl2ZSgpO1xuXG5cdGxldCB0ZW1wVGFyZ2V0MSA9IHRlbXAxO1xuXHRsZXQgdGVtcFRhcmdldERlc3QxID0gdGVtcDI7XG5cdGxldCB0ZW1wVGFyZ2V0MiA9IG51bGw7XG5cdGxldCB0ZW1wVGFyZ2V0RGVzdDIgPSBudWxsO1xuXG5cdGlmICggdGFyZ2V0MiApIHtcblxuXHRcdHRlbXBUYXJnZXQyID0gdGVtcDM7XG5cdFx0dGVtcFRhcmdldERlc3QyID0gdGVtcDQ7XG5cblx0fVxuXG5cdGxldCBjbG9zZXN0RGlzdGFuY2UgPSBJbmZpbml0eTtcblx0bGV0IGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4ID0gbnVsbDtcblx0bGV0IGNsb3Nlc3REaXN0YW5jZU90aGVyVHJpSW5kZXggPSBudWxsO1xuXHR0ZW1wTWF0cml4LmNvcHkoIGdlb21ldHJ5VG9CdmggKS5pbnZlcnQoKTtcblx0b2JiMi5tYXRyaXguY29weSggdGVtcE1hdHJpeCApO1xuXHRidmguc2hhcGVjYXN0KFxuXHRcdHtcblxuXHRcdFx0Ym91bmRzVHJhdmVyc2VPcmRlcjogYm94ID0+IHtcblxuXHRcdFx0XHRyZXR1cm4gb2JiLmRpc3RhbmNlVG9Cb3goIGJveCApO1xuXG5cdFx0XHR9LFxuXG5cdFx0XHRpbnRlcnNlY3RzQm91bmRzOiAoIGJveCwgaXNMZWFmLCBzY29yZSApID0+IHtcblxuXHRcdFx0XHRpZiAoIHNjb3JlIDwgY2xvc2VzdERpc3RhbmNlICYmIHNjb3JlIDwgbWF4VGhyZXNob2xkICkge1xuXG5cdFx0XHRcdFx0Ly8gaWYgd2Uga25vdyB0aGUgdHJpYW5nbGVzIG9mIHRoaXMgYm91bmRzIHdpbGwgYmUgaW50ZXJzZWN0ZWQgbmV4dCB0aGVuXG5cdFx0XHRcdFx0Ly8gc2F2ZSB0aGUgYm91bmRzIHRvIHVzZSBkdXJpbmcgdHJpYW5nbGUgY2hlY2tzLlxuXHRcdFx0XHRcdGlmICggaXNMZWFmICkge1xuXG5cdFx0XHRcdFx0XHRvYmIyLm1pbi5jb3B5KCBib3gubWluICk7XG5cdFx0XHRcdFx0XHRvYmIyLm1heC5jb3B5KCBib3gubWF4ICk7XG5cdFx0XHRcdFx0XHRvYmIyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHRcdH0sXG5cblx0XHRcdGludGVyc2VjdHNSYW5nZTogKCBvZmZzZXQsIGNvdW50ICkgPT4ge1xuXG5cdFx0XHRcdGlmICggb3RoZXJHZW9tZXRyeS5ib3VuZHNUcmVlICkge1xuXG5cdFx0XHRcdFx0Ly8gaWYgdGhlIG90aGVyIGdlb21ldHJ5IGhhcyBhIGJ2aCB0aGVuIHVzZSB0aGUgYWNjZWxlcmF0ZWQgcGF0aCB3aGVyZSB3ZSB1c2Ugc2hhcGVjYXN0IHRvIGZpbmRcblx0XHRcdFx0XHQvLyB0aGUgY2xvc2VzdCBib3VuZHMgaW4gdGhlIG90aGVyIGdlb21ldHJ5IHRvIGNoZWNrLlxuXHRcdFx0XHRcdGNvbnN0IG90aGVyQnZoID0gb3RoZXJHZW9tZXRyeS5ib3VuZHNUcmVlO1xuXHRcdFx0XHRcdHJldHVybiBvdGhlckJ2aC5zaGFwZWNhc3QoIHtcblx0XHRcdFx0XHRcdGJvdW5kc1RyYXZlcnNlT3JkZXI6IGJveCA9PiB7XG5cblx0XHRcdFx0XHRcdFx0cmV0dXJuIG9iYjIuZGlzdGFuY2VUb0JveCggYm94ICk7XG5cblx0XHRcdFx0XHRcdH0sXG5cblx0XHRcdFx0XHRcdGludGVyc2VjdHNCb3VuZHM6ICggYm94LCBpc0xlYWYsIHNjb3JlICkgPT4ge1xuXG5cdFx0XHRcdFx0XHRcdHJldHVybiBzY29yZSA8IGNsb3Nlc3REaXN0YW5jZSAmJiBzY29yZSA8IG1heFRocmVzaG9sZDtcblxuXHRcdFx0XHRcdFx0fSxcblxuXHRcdFx0XHRcdFx0aW50ZXJzZWN0c1JhbmdlOiAoIG90aGVyT2Zmc2V0LCBvdGhlckNvdW50ICkgPT4ge1xuXG5cdFx0XHRcdFx0XHRcdGZvciAoIGxldCBpMiA9IG90aGVyT2Zmc2V0LCBsMiA9IG90aGVyT2Zmc2V0ICsgb3RoZXJDb3VudDsgaTIgPCBsMjsgaTIgKysgKSB7XG5cblx0XHRcdFx0XHRcdFx0XHRjb25zdCB0aTIgPSBvdGhlckJ2aC5yZXNvbHZlVHJpYW5nbGVJbmRleCggaTIgKTtcblx0XHRcdFx0XHRcdFx0XHRzZXRUcmlhbmdsZSggdHJpYW5nbGUyLCAzICogdGkyLCBvdGhlckluZGV4LCBvdGhlclBvcyApO1xuXG5cdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUyLmEuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUyLmIuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUyLmMuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0XHRcdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRjb25zdCB0aSA9IGJ2aC5yZXNvbHZlVHJpYW5nbGVJbmRleCggaSApO1xuXHRcdFx0XHRcdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlLCAzICogdGksIGluZGV4LCBwb3MgKTtcblxuXHRcdFx0XHRcdFx0XHRcdFx0dHJpYW5nbGUubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRjb25zdCBkaXN0ID0gdHJpYW5nbGUuZGlzdGFuY2VUb1RyaWFuZ2xlKCB0cmlhbmdsZTIsIHRlbXBUYXJnZXQxLCB0ZW1wVGFyZ2V0MiApO1xuXHRcdFx0XHRcdFx0XHRcdFx0aWYgKCBkaXN0IDwgY2xvc2VzdERpc3RhbmNlICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdHRlbXBUYXJnZXREZXN0MS5jb3B5KCB0ZW1wVGFyZ2V0MSApO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdGlmICggdGVtcFRhcmdldERlc3QyICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0dGVtcFRhcmdldERlc3QyLmNvcHkoIHRlbXBUYXJnZXQyICk7XG5cblx0XHRcdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZSA9IGRpc3Q7XG5cdFx0XHRcdFx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4ID0gaTtcblx0XHRcdFx0XHRcdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlT3RoZXJUcmlJbmRleCA9IGkyO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdFx0XHRcdC8vIHN0b3AgdHJhdmVyc2FsIGlmIHdlIGZpbmQgYSBwb2ludCB0aGF0J3MgdW5kZXIgdGhlIGdpdmVuIHRocmVzaG9sZFxuXHRcdFx0XHRcdFx0XHRcdFx0aWYgKCBkaXN0IDwgbWluVGhyZXNob2xkICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0gKTtcblxuXHRcdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdFx0Ly8gSWYgbm8gYm91bmRzIHRyZWUgdGhlbiB3ZSdsbCBqdXN0IGNoZWNrIGV2ZXJ5IHRyaWFuZ2xlLlxuXHRcdFx0XHRcdGNvbnN0IHRyaUNvdW50ID0gZ2V0VHJpQ291bnQoIG90aGVyR2VvbWV0cnkgKTtcblx0XHRcdFx0XHRmb3IgKCBsZXQgaTIgPSAwLCBsMiA9IHRyaUNvdW50OyBpMiA8IGwyOyBpMiArKyApIHtcblxuXHRcdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgMyAqIGkyLCBvdGhlckluZGV4LCBvdGhlclBvcyApO1xuXHRcdFx0XHRcdFx0dHJpYW5nbGUyLmEuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHR0cmlhbmdsZTIuYi5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5jLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0dHJpYW5nbGUyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGwgPSBvZmZzZXQgKyBjb3VudDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdFx0XHRcdFx0Y29uc3QgdGkgPSBidmgucmVzb2x2ZVRyaWFuZ2xlSW5kZXgoIGkgKTtcblx0XHRcdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlLCAzICogdGksIGluZGV4LCBwb3MgKTtcblxuXHRcdFx0XHRcdFx0XHR0cmlhbmdsZS5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0XHRcdFx0Y29uc3QgZGlzdCA9IHRyaWFuZ2xlLmRpc3RhbmNlVG9UcmlhbmdsZSggdHJpYW5nbGUyLCB0ZW1wVGFyZ2V0MSwgdGVtcFRhcmdldDIgKTtcblx0XHRcdFx0XHRcdFx0aWYgKCBkaXN0IDwgY2xvc2VzdERpc3RhbmNlICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0dGVtcFRhcmdldERlc3QxLmNvcHkoIHRlbXBUYXJnZXQxICk7XG5cblx0XHRcdFx0XHRcdFx0XHRpZiAoIHRlbXBUYXJnZXREZXN0MiApIHtcblxuXHRcdFx0XHRcdFx0XHRcdFx0dGVtcFRhcmdldERlc3QyLmNvcHkoIHRlbXBUYXJnZXQyICk7XG5cblx0XHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdFx0XHRjbG9zZXN0RGlzdGFuY2UgPSBkaXN0O1xuXHRcdFx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4ID0gaTtcblx0XHRcdFx0XHRcdFx0XHRjbG9zZXN0RGlzdGFuY2VPdGhlclRyaUluZGV4ID0gaTI7XG5cblx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdC8vIHN0b3AgdHJhdmVyc2FsIGlmIHdlIGZpbmQgYSBwb2ludCB0aGF0J3MgdW5kZXIgdGhlIGdpdmVuIHRocmVzaG9sZFxuXHRcdFx0XHRcdFx0XHRpZiAoIGRpc3QgPCBtaW5UaHJlc2hvbGQgKSB7XG5cblx0XHRcdFx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdH0sXG5cblx0XHR9XG5cblx0KTtcblxuXHRFeHRlbmRlZFRyaWFuZ2xlUG9vbC5yZWxlYXNlUHJpbWl0aXZlKCB0cmlhbmdsZSApO1xuXHRFeHRlbmRlZFRyaWFuZ2xlUG9vbC5yZWxlYXNlUHJpbWl0aXZlKCB0cmlhbmdsZTIgKTtcblxuXHRpZiAoIGNsb3Nlc3REaXN0YW5jZSA9PT0gSW5maW5pdHkgKSB7XG5cblx0XHRyZXR1cm4gbnVsbDtcblxuXHR9XG5cblx0aWYgKCAhIHRhcmdldDEucG9pbnQgKSB7XG5cblx0XHR0YXJnZXQxLnBvaW50ID0gdGVtcFRhcmdldERlc3QxLmNsb25lKCk7XG5cblx0fSBlbHNlIHtcblxuXHRcdHRhcmdldDEucG9pbnQuY29weSggdGVtcFRhcmdldERlc3QxICk7XG5cblx0fVxuXG5cdHRhcmdldDEuZGlzdGFuY2UgPSBjbG9zZXN0RGlzdGFuY2UsXG5cdHRhcmdldDEuZmFjZUluZGV4ID0gY2xvc2VzdERpc3RhbmNlVHJpSW5kZXg7XG5cblx0aWYgKCB0YXJnZXQyICkge1xuXG5cdFx0aWYgKCAhIHRhcmdldDIucG9pbnQgKSB0YXJnZXQyLnBvaW50ID0gdGVtcFRhcmdldERlc3QyLmNsb25lKCk7XG5cdFx0ZWxzZSB0YXJnZXQyLnBvaW50LmNvcHkoIHRlbXBUYXJnZXREZXN0MiApO1xuXHRcdHRhcmdldDIucG9pbnQuYXBwbHlNYXRyaXg0KCB0ZW1wTWF0cml4ICk7XG5cdFx0dGVtcFRhcmdldERlc3QxLmFwcGx5TWF0cml4NCggdGVtcE1hdHJpeCApO1xuXHRcdHRhcmdldDIuZGlzdGFuY2UgPSB0ZW1wVGFyZ2V0RGVzdDEuc3ViKCB0YXJnZXQyLnBvaW50ICkubGVuZ3RoKCk7XG5cdFx0dGFyZ2V0Mi5mYWNlSW5kZXggPSBjbG9zZXN0RGlzdGFuY2VPdGhlclRyaUluZGV4O1xuXG5cdH1cblxuXHRyZXR1cm4gdGFyZ2V0MTtcblxufVxuXG5leHBvcnQgeyBjbG9zZXN0UG9pbnRUb0dlb21ldHJ5X2luZGlyZWN0IH07XG4iLCAiLy8gY29udmVydHMgdGhlIGdpdmVuIEJWSCByYXljYXN0IGludGVyc2VjdGlvbiB0byBhbGlnbiB3aXRoIHRoZSB0aHJlZS5qcyByYXljYXN0XG4vLyBzdHJ1Y3R1cmUgKGluY2x1ZGUgb2JqZWN0LCB3b3JsZCBzcGFjZSBkaXN0YW5jZSBhbmQgcG9pbnQpLlxuZXhwb3J0IGZ1bmN0aW9uIGNvbnZlcnRSYXljYXN0SW50ZXJzZWN0KCBoaXQsIG9iamVjdCwgcmF5Y2FzdGVyICkge1xuXG5cdGlmICggaGl0ID09PSBudWxsICkge1xuXG5cdFx0cmV0dXJuIG51bGw7XG5cblx0fVxuXG5cdGhpdC5wb2ludC5hcHBseU1hdHJpeDQoIG9iamVjdC5tYXRyaXhXb3JsZCApO1xuXHRoaXQuZGlzdGFuY2UgPSBoaXQucG9pbnQuZGlzdGFuY2VUbyggcmF5Y2FzdGVyLnJheS5vcmlnaW4gKTtcblx0aGl0Lm9iamVjdCA9IG9iamVjdDtcblxuXHRyZXR1cm4gaGl0O1xuXG59XG4iLCAiLyoqIEBpbXBvcnQgeyBSYXljYXN0ZXIsIEludGVyc2VjdGlvbiB9IGZyb20gJ3RocmVlJyAqL1xuLyoqIEBpbXBvcnQgeyBHZW9tZXRyeUJWSCB9IGZyb20gJy4uL2NvcmUvR2VvbWV0cnlCVkguanMnICovXG5pbXBvcnQgeyBNZXNoLCBQb2ludHMsIExpbmUsIExpbmVMb29wLCBMaW5lU2VnbWVudHMsIFNwaGVyZSwgQmF0Y2hlZE1lc2gsIFJFVklTSU9OIH0gZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgTWVzaEJWSCB9IGZyb20gJy4uL2NvcmUvTWVzaEJWSC5qcyc7XG5cbmNvbnN0IElTX1JFVklTSU9OXzE2NiA9IHBhcnNlSW50KCBSRVZJU0lPTiApID49IDE2NjtcblxuLy8gVE9ETzogaG93IGNhbiB3ZSBleHBhbmQgdGhlc2UgcmF5Y2FzdCBmdW5jdGlvbnM/XG5jb25zdCBfcmF5Y2FzdEZ1bmN0aW9ucyA9IHtcblx0J01lc2gnOiBNZXNoLnByb3RvdHlwZS5yYXljYXN0LFxuXHQnTGluZSc6IExpbmUucHJvdG90eXBlLnJheWNhc3QsXG5cdCdMaW5lU2VnbWVudHMnOiBMaW5lU2VnbWVudHMucHJvdG90eXBlLnJheWNhc3QsXG5cdCdMaW5lTG9vcCc6IExpbmVMb29wLnByb3RvdHlwZS5yYXljYXN0LFxuXHQnUG9pbnRzJzogUG9pbnRzLnByb3RvdHlwZS5yYXljYXN0LFxuXHQnQmF0Y2hlZE1lc2gnOiBCYXRjaGVkTWVzaC5wcm90b3R5cGUucmF5Y2FzdCxcbn07XG5cbmNvbnN0IF9tZXNoID0gLyogQF9fUFVSRV9fICovIG5ldyBNZXNoKCk7XG5jb25zdCBfYmF0Y2hJbnRlcnNlY3RzID0gW107XG5cbi8qKlxuICogQW4gYWNjZWxlcmF0ZWQgcmF5Y2FzdCBmdW5jdGlvbiB3aXRoIHRoZSBzYW1lIHNpZ25hdHVyZSBhcyBgVEhSRUUuTWVzaC5yYXljYXN0YC4gVXNlcyB0aGUgQlZIXG4gKiBmb3IgcmF5Y2FzdGluZyBpZiBpdCdzIGF2YWlsYWJsZSBvdGhlcndpc2UgaXQgZmFsbHMgYmFjayB0byB0aGUgYnVpbHQtaW4gYXBwcm9hY2guIFRoZSByZXN1bHRzXG4gKiBvZiB0aGUgZnVuY3Rpb24gYXJlIGRlc2lnbmVkIHRvIGJlIGlkZW50aWNhbCB0byB0aGUgcmVzdWx0cyBvZiB0aGUgY29udmVudGlvbmFsXG4gKiBgVEhSRUUuTWVzaC5yYXljYXN0YCByZXN1bHRzLlxuICpcbiAqIElmIHRoZSByYXljYXN0ZXIgb2JqZWN0IGJlaW5nIHVzZWQgaGFzIGEgcHJvcGVydHkgYGZpcnN0SGl0T25seWAgc2V0IHRvIGB0cnVlYCwgdGhlbiB0aGVcbiAqIHJheWNhc3Rpbmcgd2lsbCB0ZXJtaW5hdGUgYXMgc29vbiBhcyBpdCBmaW5kcyB0aGUgY2xvc2VzdCBpbnRlcnNlY3Rpb24gdG8gdGhlIHJheSdzIG9yaWdpbiBhbmRcbiAqIHJldHVybiBvbmx5IHRoYXQgaW50ZXJzZWN0aW9uLiBUaGlzIGlzIHR5cGljYWxseSBzZXZlcmFsIHRpbWVzIGZhc3RlciB0aGFuIHNlYXJjaGluZyBmb3IgYWxsXG4gKiBpbnRlcnNlY3Rpb25zLlxuICpcbiAqIEBzZWN0aW9uIEV4dGVuc2lvbiBVdGlsaXRpZXNcbiAqIEBwYXJhbSB7UmF5Y2FzdGVyfSByYXljYXN0ZXJcbiAqIEBwYXJhbSB7QXJyYXk8SW50ZXJzZWN0aW9uPn0gaW50ZXJzZWN0c1xuICogQHJldHVybnMge3ZvaWR9XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBhY2NlbGVyYXRlZFJheWNhc3QoIHJheWNhc3RlciwgaW50ZXJzZWN0cyApIHtcblxuXHRpZiAoIHRoaXMuaXNCYXRjaGVkTWVzaCApIHtcblxuXHRcdGFjY2VsZXJhdGVkQmF0Y2hlZE1lc2hSYXljYXN0LmNhbGwoIHRoaXMsIHJheWNhc3RlciwgaW50ZXJzZWN0cyApO1xuXG5cdH0gZWxzZSB7XG5cblx0XHRjb25zdCB7IGdlb21ldHJ5IH0gPSB0aGlzO1xuXHRcdGlmICggZ2VvbWV0cnkuYm91bmRzVHJlZSApIHtcblxuXHRcdFx0Z2VvbWV0cnkuYm91bmRzVHJlZS5yYXljYXN0T2JqZWN0M0QoIHRoaXMsIHJheWNhc3RlciwgaW50ZXJzZWN0cyApO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0bGV0IHJheWNhc3RGdW5jdGlvbjtcblx0XHRcdGlmICggdGhpcyBpbnN0YW5jZW9mIE1lc2ggKSB7XG5cblx0XHRcdFx0cmF5Y2FzdEZ1bmN0aW9uID0gX3JheWNhc3RGdW5jdGlvbnMuTWVzaDtcblxuXHRcdFx0fSBlbHNlIGlmICggdGhpcyBpbnN0YW5jZW9mIExpbmVTZWdtZW50cyApIHtcblxuXHRcdFx0XHRyYXljYXN0RnVuY3Rpb24gPSBfcmF5Y2FzdEZ1bmN0aW9ucy5MaW5lU2VnbWVudHM7XG5cblx0XHRcdH0gZWxzZSBpZiAoIHRoaXMgaW5zdGFuY2VvZiBMaW5lTG9vcCApIHtcblxuXHRcdFx0XHRyYXljYXN0RnVuY3Rpb24gPSBfcmF5Y2FzdEZ1bmN0aW9ucy5MaW5lTG9vcDtcblxuXHRcdFx0fSBlbHNlIGlmICggdGhpcyBpbnN0YW5jZW9mIExpbmUgKSB7XG5cblx0XHRcdFx0cmF5Y2FzdEZ1bmN0aW9uID0gX3JheWNhc3RGdW5jdGlvbnMuTGluZTtcblxuXHRcdFx0fSBlbHNlIGlmICggdGhpcyBpbnN0YW5jZW9mIFBvaW50cyApIHtcblxuXHRcdFx0XHRyYXljYXN0RnVuY3Rpb24gPSBfcmF5Y2FzdEZ1bmN0aW9ucy5Qb2ludHM7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCAnQlZIOiBGYWxsYmFjayByYXljYXN0IGZ1bmN0aW9uIG5vdCBmb3VuZC4nICk7XG5cblx0XHRcdH1cblxuXHRcdFx0cmF5Y2FzdEZ1bmN0aW9uLmNhbGwoIHRoaXMsIHJheWNhc3RlciwgaW50ZXJzZWN0cyApO1xuXG5cdFx0fVxuXG5cdH1cblxufVxuXG5mdW5jdGlvbiBhY2NlbGVyYXRlZEJhdGNoZWRNZXNoUmF5Y2FzdCggcmF5Y2FzdGVyLCBpbnRlcnNlY3RzICkge1xuXG5cdGlmICggdGhpcy5ib3VuZHNUcmVlcyApIHtcblxuXHRcdC8vIFRPRE86IHJlbW92ZSB1c2Ugb2YgZ2VvbWV0cnkgaW5mbywgaW5zdGFuY2UgaW5mbyB3aGVuIHIxNzAgaXMgbWluaW11bSB2ZXJzaW9uXG5cdFx0Y29uc3QgYm91bmRzVHJlZXMgPSB0aGlzLmJvdW5kc1RyZWVzO1xuXHRcdGNvbnN0IGRyYXdJbmZvID0gdGhpcy5fZHJhd0luZm8gfHwgdGhpcy5faW5zdGFuY2VJbmZvO1xuXHRcdGNvbnN0IGRyYXdSYW5nZXMgPSB0aGlzLl9kcmF3UmFuZ2VzIHx8IHRoaXMuX2dlb21ldHJ5SW5mbztcblx0XHRjb25zdCBtYXRyaXhXb3JsZCA9IHRoaXMubWF0cml4V29ybGQ7XG5cblx0XHRfbWVzaC5tYXRlcmlhbCA9IHRoaXMubWF0ZXJpYWw7XG5cdFx0X21lc2guZ2VvbWV0cnkgPSB0aGlzLmdlb21ldHJ5O1xuXG5cdFx0Y29uc3Qgb2xkQm91bmRzVHJlZSA9IF9tZXNoLmdlb21ldHJ5LmJvdW5kc1RyZWU7XG5cdFx0Y29uc3Qgb2xkRHJhd1JhbmdlID0gX21lc2guZ2VvbWV0cnkuZHJhd1JhbmdlO1xuXG5cdFx0aWYgKCBfbWVzaC5nZW9tZXRyeS5ib3VuZGluZ1NwaGVyZSA9PT0gbnVsbCApIHtcblxuXHRcdFx0X21lc2guZ2VvbWV0cnkuYm91bmRpbmdTcGhlcmUgPSBuZXcgU3BoZXJlKCk7XG5cblx0XHR9XG5cblx0XHQvLyBUT0RPOiBwcm92aWRlIG5ldyBtZXRob2QgdG8gZ2V0IGluc3RhbmNlcyBjb3VudCBpbnN0ZWFkIG9mICdkcmF3SW5mby5sZW5ndGgnXG5cdFx0Zm9yICggbGV0IGkgPSAwLCBsID0gZHJhd0luZm8ubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0aWYgKCAhIHRoaXMuZ2V0VmlzaWJsZUF0KCBpICkgKSB7XG5cblx0XHRcdFx0Y29udGludWU7XG5cblx0XHRcdH1cblxuXHRcdFx0Ly8gVE9ETzogdXNlIGdldEdlb21ldHJ5SW5kZXhcblx0XHRcdGNvbnN0IGdlb21ldHJ5SWQgPSBkcmF3SW5mb1sgaSBdLmdlb21ldHJ5SW5kZXg7XG5cblx0XHRcdF9tZXNoLmdlb21ldHJ5LmJvdW5kc1RyZWUgPSBib3VuZHNUcmVlc1sgZ2VvbWV0cnlJZCBdO1xuXG5cdFx0XHR0aGlzLmdldE1hdHJpeEF0KCBpLCBfbWVzaC5tYXRyaXhXb3JsZCApLnByZW11bHRpcGx5KCBtYXRyaXhXb3JsZCApO1xuXG5cdFx0XHRpZiAoICEgX21lc2guZ2VvbWV0cnkuYm91bmRzVHJlZSApIHtcblxuXHRcdFx0XHR0aGlzLmdldEJvdW5kaW5nQm94QXQoIGdlb21ldHJ5SWQsIF9tZXNoLmdlb21ldHJ5LmJvdW5kaW5nQm94ICk7XG5cdFx0XHRcdHRoaXMuZ2V0Qm91bmRpbmdTcGhlcmVBdCggZ2VvbWV0cnlJZCwgX21lc2guZ2VvbWV0cnkuYm91bmRpbmdTcGhlcmUgKTtcblxuXHRcdFx0XHRjb25zdCBkcmF3UmFuZ2UgPSBkcmF3UmFuZ2VzWyBnZW9tZXRyeUlkIF07XG5cdFx0XHRcdF9tZXNoLmdlb21ldHJ5LnNldERyYXdSYW5nZSggZHJhd1JhbmdlLnN0YXJ0LCBkcmF3UmFuZ2UuY291bnQgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRfbWVzaC5yYXljYXN0KCByYXljYXN0ZXIsIF9iYXRjaEludGVyc2VjdHMgKTtcblxuXHRcdFx0Zm9yICggbGV0IGogPSAwLCBsID0gX2JhdGNoSW50ZXJzZWN0cy5sZW5ndGg7IGogPCBsOyBqICsrICkge1xuXG5cdFx0XHRcdGNvbnN0IGludGVyc2VjdCA9IF9iYXRjaEludGVyc2VjdHNbIGogXTtcblx0XHRcdFx0aW50ZXJzZWN0Lm9iamVjdCA9IHRoaXM7XG5cdFx0XHRcdGludGVyc2VjdC5iYXRjaElkID0gaTtcblx0XHRcdFx0aW50ZXJzZWN0cy5wdXNoKCBpbnRlcnNlY3QgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRfYmF0Y2hJbnRlcnNlY3RzLmxlbmd0aCA9IDA7XG5cblx0XHR9XG5cblx0XHRfbWVzaC5nZW9tZXRyeS5ib3VuZHNUcmVlID0gb2xkQm91bmRzVHJlZTtcblx0XHRfbWVzaC5nZW9tZXRyeS5kcmF3UmFuZ2UgPSBvbGREcmF3UmFuZ2U7XG5cdFx0X21lc2gubWF0ZXJpYWwgPSBudWxsO1xuXHRcdF9tZXNoLmdlb21ldHJ5ID0gbnVsbDtcblxuXHR9IGVsc2Uge1xuXG5cdFx0X3JheWNhc3RGdW5jdGlvbnMuQmF0Y2hlZE1lc2guY2FsbCggdGhpcywgcmF5Y2FzdGVyLCBpbnRlcnNlY3RzICk7XG5cblx0fVxuXG59XG5cbi8qKlxuICogQSBwcmUtbWFkZSBCdWZmZXJHZW9tZXRyeSBleHRlbnNpb24gZnVuY3Rpb24gdGhhdCBidWlsZHMgYSBuZXcgQlZILCBhc3NpZ25zIGl0IHRvIGBib3VuZHNUcmVlYFxuICogZm9yIEJ1ZmZlckdlb21ldHJ5LCBhbmQgYXBwbGllcyB0aGUgbmV3IGluZGV4IGJ1ZmZlciB0byB0aGUgZ2VvbWV0cnkuIENvbXBhcmFibGUgdG9cbiAqIGBjb21wdXRlQm91bmRpbmdCb3hgIGFuZCBgY29tcHV0ZUJvdW5kaW5nU3BoZXJlYC5cbiAqXG4gKiBgYGBqc1xuICogVEhSRUUuQnVmZmVyR2VvbWV0cnkucHJvdG90eXBlLmNvbXB1dGVCb3VuZHNUcmVlID0gY29tcHV0ZUJvdW5kc1RyZWU7XG4gKiBgYGBcbiAqXG4gKiBAc2VjdGlvbiBFeHRlbnNpb24gVXRpbGl0aWVzXG4gKiBAcGFyYW0ge09iamVjdH0gW29wdGlvbnNdXG4gKiBAcmV0dXJucyB7R2VvbWV0cnlCVkh9XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlQm91bmRzVHJlZSggb3B0aW9ucyA9IHt9ICkge1xuXG5cdGNvbnN0IHsgdHlwZSA9IE1lc2hCVkggfSA9IG9wdGlvbnM7XG5cdHRoaXMuYm91bmRzVHJlZSA9IG5ldyB0eXBlKCB0aGlzLCBvcHRpb25zICk7XG5cdHJldHVybiB0aGlzLmJvdW5kc1RyZWU7XG5cbn1cblxuLyoqXG4gKiBBIEJ1ZmZlckdlb21ldHJ5IGV4dGVuc2lvbiBmdW5jdGlvbiB0aGF0IGRpc3Bvc2VzIG9mIHRoZSBCVkguXG4gKlxuICogYGBganNcbiAqIFRIUkVFLkJ1ZmZlckdlb21ldHJ5LnByb3RvdHlwZS5kaXNwb3NlQm91bmRzVHJlZSA9IGRpc3Bvc2VCb3VuZHNUcmVlO1xuICogYGBgXG4gKlxuICogQHNlY3Rpb24gRXh0ZW5zaW9uIFV0aWxpdGllc1xuICogQHJldHVybnMge3ZvaWR9XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkaXNwb3NlQm91bmRzVHJlZSgpIHtcblxuXHR0aGlzLmJvdW5kc1RyZWUgPSBudWxsO1xuXG59XG5cbi8qKlxuICogRXF1aXZhbGVudCBvZiBgY29tcHV0ZUJvdW5kc1RyZWVgIGZvciBgQmF0Y2hlZE1lc2hgLiBDcmVhdGVzIHRoZVxuICogYEJhdGNoZWRNZXNoLmJvdW5kc1RyZWVzYCBhcnJheSBpZiBpdCBkb2VzIG5vdCBleGlzdC4gSWYgYGluZGV4YCBpcyBgLTFgXG4gKiBCVkhzIGZvciBhbGwgYXZhaWxhYmxlIGdlb21ldHJpZXMgYXJlIGdlbmVyYXRlZCBhbmQgdGhlIGZ1bGwgYXJyYXkgaXNcbiAqIHJldHVybmVkOyBvdGhlcndpc2Ugb25seSB0aGUgQlZIIGF0IHRoYXQgZ2VvbWV0cnkgaW5kZXggaXMgZ2VuZXJhdGVkIGFuZFxuICogcmV0dXJuZWQuXG4gKlxuICogYGBganNcbiAqIFRIUkVFLkJhdGNoZWRNZXNoLnByb3RvdHlwZS5jb21wdXRlQm91bmRzVHJlZSA9IGNvbXB1dGVCYXRjaGVkQm91bmRzVHJlZTtcbiAqIGBgYFxuICpcbiAqIEBzZWN0aW9uIEV4dGVuc2lvbiBVdGlsaXRpZXNcbiAqIEBwYXJhbSB7bnVtYmVyfSBbaW5kZXg9LTFdXG4gKiBAcGFyYW0ge09iamVjdH0gW29wdGlvbnNdXG4gKiBAcmV0dXJucyB7R2VvbWV0cnlCVkggfCBBcnJheTxHZW9tZXRyeUJWSD4gfCBudWxsfVxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUJhdGNoZWRCb3VuZHNUcmVlKCBpbmRleCA9IC0gMSwgb3B0aW9ucyA9IHt9ICkge1xuXG5cdGlmICggISBJU19SRVZJU0lPTl8xNjYgKSB7XG5cblx0XHR0aHJvdyBuZXcgRXJyb3IoICdCYXRjaGVkTWVzaDogVGhyZWUgcjE2NisgaXMgcmVxdWlyZWQgdG8gY29tcHV0ZSBib3VuZHMgdHJlZXMuJyApO1xuXG5cdH1cblxuXHRvcHRpb25zID0ge1xuXHRcdC4uLm9wdGlvbnMsXG5cdFx0cmFuZ2U6IG51bGxcblx0fTtcblxuXHRjb25zdCBkcmF3UmFuZ2VzID0gdGhpcy5fZHJhd1JhbmdlcyB8fCB0aGlzLl9nZW9tZXRyeUluZm87XG5cdGNvbnN0IGdlb21ldHJ5Q291bnQgPSB0aGlzLl9nZW9tZXRyeUNvdW50O1xuXHRpZiAoICEgdGhpcy5ib3VuZHNUcmVlcyApIHtcblxuXHRcdHRoaXMuYm91bmRzVHJlZXMgPSBuZXcgQXJyYXkoIGdlb21ldHJ5Q291bnQgKS5maWxsKCBudWxsICk7XG5cblx0fVxuXG5cdGNvbnN0IGJvdW5kc1RyZWVzID0gdGhpcy5ib3VuZHNUcmVlcztcblx0d2hpbGUgKCBib3VuZHNUcmVlcy5sZW5ndGggPCBnZW9tZXRyeUNvdW50ICkge1xuXG5cdFx0Ym91bmRzVHJlZXMucHVzaCggbnVsbCApO1xuXG5cdH1cblxuXHRpZiAoIGluZGV4IDwgMCApIHtcblxuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IGdlb21ldHJ5Q291bnQ7IGkgKysgKSB7XG5cblx0XHRcdG9wdGlvbnMucmFuZ2UgPSBkcmF3UmFuZ2VzWyBpIF07XG5cdFx0XHRib3VuZHNUcmVlc1sgaSBdID0gbmV3IE1lc2hCVkgoIHRoaXMuZ2VvbWV0cnksIG9wdGlvbnMgKTtcblxuXHRcdH1cblxuXHRcdHJldHVybiBib3VuZHNUcmVlcztcblxuXHR9IGVsc2Uge1xuXG5cdFx0aWYgKCBpbmRleCA8IGRyYXdSYW5nZXMubGVuZ3RoICkge1xuXG5cdFx0XHRvcHRpb25zLnJhbmdlID0gZHJhd1Jhbmdlc1sgaW5kZXggXTtcblx0XHRcdGJvdW5kc1RyZWVzWyBpbmRleCBdID0gbmV3IE1lc2hCVkgoIHRoaXMuZ2VvbWV0cnksIG9wdGlvbnMgKTtcblxuXHRcdH1cblxuXHRcdHJldHVybiBib3VuZHNUcmVlc1sgaW5kZXggXSB8fCBudWxsO1xuXG5cdH1cblxufVxuXG4vKipcbiAqIEVxdWl2YWxlbnQgb2YgYGRpc3Bvc2VCb3VuZHNUcmVlYCBmb3IgYEJhdGNoZWRNZXNoYC4gU2V0cyBlbnRyaWVzIGluXG4gKiBgQmF0Y2hlZE1lc2guYm91bmRzVHJlZXNgIHRvIGBudWxsYC4gSWYgYGluZGV4YCBpcyBgLTFgIGFsbCBCVkhzIGFyZVxuICogZGlzcG9zZWQ7IG90aGVyd2lzZSBvbmx5IHRoZSBCVkggYXQgdGhhdCBnZW9tZXRyeSBpbmRleCBpcyBkaXNwb3NlZC5cbiAqXG4gKiBgYGBqc1xuICogVEhSRUUuQmF0Y2hlZE1lc2gucHJvdG90eXBlLmRpc3Bvc2VCb3VuZHNUcmVlID0gZGlzcG9zZUJhdGNoZWRCb3VuZHNUcmVlO1xuICogYGBgXG4gKlxuICogQHNlY3Rpb24gRXh0ZW5zaW9uIFV0aWxpdGllc1xuICogQHBhcmFtIHtudW1iZXJ9IFtpbmRleD0tMV1cbiAqIEByZXR1cm5zIHt2b2lkfVxuICovXG5leHBvcnQgZnVuY3Rpb24gZGlzcG9zZUJhdGNoZWRCb3VuZHNUcmVlKCBpbmRleCA9IC0gMSApIHtcblxuXHRpZiAoIGluZGV4IDwgMCApIHtcblxuXHRcdHRoaXMuYm91bmRzVHJlZXMuZmlsbCggbnVsbCApO1xuXG5cdH0gZWxzZSB7XG5cblx0XHRpZiAoIGluZGV4IDwgdGhpcy5ib3VuZHNUcmVlcy5sZW5ndGggKSB7XG5cblx0XHRcdHRoaXMuYm91bmRzVHJlZXNbIGluZGV4IF0gPSBudWxsO1xuXG5cdFx0fVxuXG5cdH1cblxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB0eXBlIHsgRWZmZWN0Q29tcG9zZXIgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvRWZmZWN0Q29tcG9zZXIuanMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdhcm11cE9wdGlvbnMge1xuICByZW5kZXJlcjogVEhSRUUuV2ViR0xSZW5kZXJlcjtcbiAgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBjYW1lcmE6IFRIUkVFLkNhbWVyYTtcbiAgY29tcG9zZXI/OiBFZmZlY3RDb21wb3NlcjtcbiAgZGVmZXJyZWRPYmplY3RzPzogVEhSRUUuT2JqZWN0M0RbXTtcbiAgdGV4dHVyZXM/OiBUSFJFRS5UZXh0dXJlW107XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiB3YXJtdXBTaGFkZXJzKHtcbiAgcmVuZGVyZXIsXG4gIHNjZW5lLFxuICBjYW1lcmEsXG4gIGNvbXBvc2VyLFxuICBkZWZlcnJlZE9iamVjdHMgPSBbXSxcbiAgdGV4dHVyZXMgPSBbXSxcbn06IFdhcm11cE9wdGlvbnMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2F2ZWRTdGF0ZTogQXJyYXk8e1xuICAgIG9iajogVEhSRUUuT2JqZWN0M0Q7XG4gICAgdmlzaWJsZTogYm9vbGVhbjtcbiAgICBmcnVzdHVtQ3VsbGVkOiBib29sZWFuO1xuICB9PiA9IFtdO1xuXG4gIGNvbnN0IGxpdmVWaXNpYmxlTGlnaHRzID0gbmV3IFNldDxUSFJFRS5MaWdodD4oKTtcbiAgc2NlbmUudHJhdmVyc2VWaXNpYmxlKChvYmopID0+IHtcbiAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIGxpdmVWaXNpYmxlTGlnaHRzLmFkZChvYmopO1xuICB9KTtcblxuICBjb25zdCBzdGFnaW5nR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgc3RhZ2luZ0dyb3VwLm5hbWUgPSAnX1NoYWRlcldhcm11cFN0YWdpbmcnO1xuICBmb3IgKGNvbnN0IG9iaiBvZiBkZWZlcnJlZE9iamVjdHMpIHtcbiAgICBpZiAoIW9iai5wYXJlbnQpIHN0YWdpbmdHcm91cC5hZGQob2JqKTtcbiAgfVxuICBpZiAoc3RhZ2luZ0dyb3VwLmNoaWxkcmVuLmxlbmd0aCA+IDApIHNjZW5lLmFkZChzdGFnaW5nR3JvdXApO1xuXG4gIGNvbnN0IHByZXZUYXJnZXQgPSByZW5kZXJlci5nZXRSZW5kZXJUYXJnZXQoKTtcbiAgY29uc3QgdXNlc09mZnNjcmVlblBhc3MgPVxuICAgIGNvbXBvc2VyICE9PSB1bmRlZmluZWQgJiZcbiAgICBjb21wb3Nlci5wYXNzZXMuZmlsdGVyKChwYXNzKSA9PiBwYXNzLmVuYWJsZWQpLmxlbmd0aCA+IDE7XG5cbiAgdHJ5IHtcbiAgICBzY2VuZS50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIHtcbiAgICAgICAgaWYgKG9iai52aXNpYmxlICYmICFsaXZlVmlzaWJsZUxpZ2h0cy5oYXMob2JqKSkge1xuICAgICAgICAgIHNhdmVkU3RhdGUucHVzaCh7XG4gICAgICAgICAgICBvYmosXG4gICAgICAgICAgICB2aXNpYmxlOiBvYmoudmlzaWJsZSxcbiAgICAgICAgICAgIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIG9iai52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkNhbWVyYSkgcmV0dXJuO1xuICAgICAgaWYgKCFvYmoudmlzaWJsZSB8fCBvYmouZnJ1c3R1bUN1bGxlZCkge1xuICAgICAgICBzYXZlZFN0YXRlLnB1c2goe1xuICAgICAgICAgIG9iaixcbiAgICAgICAgICB2aXNpYmxlOiBvYmoudmlzaWJsZSxcbiAgICAgICAgICBmcnVzdHVtQ3VsbGVkOiBvYmouZnJ1c3R1bUN1bGxlZCxcbiAgICAgICAgfSk7XG4gICAgICAgIG9iai52aXNpYmxlID0gdHJ1ZTtcbiAgICAgICAgb2JqLmZydXN0dW1DdWxsZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgdGV4IG9mIHRleHR1cmVzKSByZW5kZXJlci5pbml0VGV4dHVyZSh0ZXgpO1xuXG4gICAgaWYgKHVzZXNPZmZzY3JlZW5QYXNzICYmIGNvbXBvc2VyKSB7XG4gICAgICByZW5kZXJlci5zZXRSZW5kZXJUYXJnZXQoY29tcG9zZXIucmVhZEJ1ZmZlcik7XG4gICAgfVxuICAgIGF3YWl0IHJlbmRlcmVyLmNvbXBpbGVBc3luYyhzY2VuZSwgY2FtZXJhKTtcbiAgICBpZiAodXNlc09mZnNjcmVlblBhc3MpIHJlbmRlcmVyLnNldFJlbmRlclRhcmdldChwcmV2VGFyZ2V0KTtcblxuICAgIGlmIChjb21wb3NlcikgY29tcG9zZXIucmVuZGVyKCk7XG4gICAgZWxzZSByZW5kZXJlci5yZW5kZXIoc2NlbmUsIGNhbWVyYSk7XG5cbiAgICBhd2FpdCBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHJlc29sdmUoKSkpO1xuICB9IGZpbmFsbHkge1xuICAgIGlmICh1c2VzT2Zmc2NyZWVuUGFzcykgcmVuZGVyZXIuc2V0UmVuZGVyVGFyZ2V0KHByZXZUYXJnZXQpO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2Ygc2F2ZWRTdGF0ZSkge1xuICAgICAgZW50cnkub2JqLnZpc2libGUgPSBlbnRyeS52aXNpYmxlO1xuICAgICAgZW50cnkub2JqLmZydXN0dW1DdWxsZWQgPSBlbnRyeS5mcnVzdHVtQ3VsbGVkO1xuICAgIH1cbiAgICBpZiAoc3RhZ2luZ0dyb3VwLnBhcmVudCkge1xuICAgICAgZm9yIChjb25zdCBjaGlsZCBvZiBbLi4uc3RhZ2luZ0dyb3VwLmNoaWxkcmVuXSkgc3RhZ2luZ0dyb3VwLnJlbW92ZShjaGlsZCk7XG4gICAgICBzY2VuZS5yZW1vdmUoc3RhZ2luZ0dyb3VwKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHTE9TU0FSWSwgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBCbG9ja2luZ1NwcmVhZCxcbiAgQ2FtZXJhUHJlc2V0LFxuICBFdmFsdWF0aW9uUmVzdWx0LFxuICBHbG9zc2FyeVRlcm0sXG4gIFBoaWxvc29waHksXG4gIFNjZW5hcmlvLFxuICBTdGFnZUNvbmZpZyxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0U3R1ZGlvOiAoKSA9PiB2b2lkO1xuICBvbldhcm1MaWdodENoYW5nZTogKHZhbDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNvb2xMaWdodENoYW5nZTogKHZhbDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkdlbFByZXNldDogKHByZXNldDogJ3dhcm0nIHwgJ25hdHVyYWwnIHwgJ3N0YXJrJyB8ICdjb29sJykgPT4gdm9pZDtcbiAgb25TZXRNb2RlQ2hhbmdlOiAobW9kZTogJ3JlYWxpc20nIHwgJ21pbmltYWxpc3QnKSA9PiB2b2lkO1xuICBvblZpc2libGVSaWdUb2dnbGU6ICh2YWw6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uUHJvamVjdGVkU3RhdHNUb2dnbGU6ICh2YWw6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uU2VsZWN0QWN0b3I6IChpZDogJ21heWEnIHwgJ2xlbycgfCAnam9yZGFuJykgPT4gdm9pZDtcbiAgb25BY3RvckZhY2luZ0NoYW5nZTogKGZhY2luZzogJ3BhcnRuZXInIHwgJ2F1ZGllbmNlJykgPT4gdm9pZDtcbiAgb25BbGxBY3RvcnNGYWNpbmc6IChmYWNpbmc6ICdwYXJ0bmVyJyB8ICdhdWRpZW5jZScpID0+IHZvaWQ7XG4gIG9uQmxvY2tpbmdTcHJlYWRDaGFuZ2U6IChzcHJlYWQ6IEJsb2NraW5nU3ByZWFkKSA9PiB2b2lkO1xuICBvblJ1blNjZW5lOiAoKSA9PiB2b2lkO1xuICBvblNraXBQZXJmb3JtYW5jZTogKCkgPT4gdm9pZDtcbiAgb25OZXh0U2NlbmFyaW86ICgpID0+IHZvaWQ7XG4gIG9uUmV0cnlTY2VuYXJpbzogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbkNhbWVyYVByZXNldDogKHByZXNldDogQ2FtZXJhUHJlc2V0KSA9PiB2b2lkO1xuICBvblNraXBUdXRvcmlhbDogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXlBbGw6ICgpID0+IHZvaWQ7XG4gIG9uRW50ZXJTYW5kYm94OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgU3R1ZGlvVUkge1xuICBwcml2YXRlIGNiOiBVSUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBkcmF3ZXJPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NlbmFyaW9CYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGFyZ2V0UGlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnJpZWZUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25zb2xlUGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnNvbGVUb2dnbGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgd2FybVNsaWRlcjogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBjb29sU2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHdhcm1WYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29vbFZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZXRSZWFsaXNtQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzZXRNaW5pbWFsQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByaWdUb2dnbGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHN0YXRzVG9nZ2xlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBhY3RvclRhYnNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmFjaW5nUGFydG5lckJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmFjaW5nQXVkaWVuY2VCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJ1blNjZW5lQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQ2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsVGV4dDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb25jZXB0VG9hc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdERlZjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFJlYWxXb3JsZDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBwZXJmT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGVyZlByb2dyZXNzRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGVyZlN0eWxlVGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVlY2hCdWJibGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwZWVjaFNwZWFrZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwZWVjaFRleHQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmV2aWV3TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJldmlld0hlYWRsaW5lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXZpZXdTY29yZUJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXZpZXdTdW1tYXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXZpZXdCYXJzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJldmlld1NraWxsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJldmlld0ZlZWRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmV2aWV3TmV4dEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3RFbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVNjb3JlRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbXV0ZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuZWwoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLnN0YXJ0QnRuID0gdGhpcy5lbCgnc3RhcnQtc3R1ZGlvLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuaHVkUm9vdCA9IHRoaXMuZWwoJ2h1ZC1yb290Jyk7XG4gICAgdGhpcy5zY2VuYXJpb0JhZGdlID0gdGhpcy5lbCgnc2NlbmFyaW8tYmFkZ2UnKTtcbiAgICB0aGlzLnRhcmdldFBpbGwgPSB0aGlzLmVsKCd0YXJnZXQtcGlsbCcpO1xuICAgIHRoaXMuYnJpZWZUZXh0ID0gdGhpcy5lbCgnYnJpZWYtdGV4dCcpO1xuICAgIHRoaXMuY29uc29sZVBhbmVsID0gdGhpcy5lbCgnZGlyZWN0b3ItY29uc29sZScpO1xuICAgIHRoaXMuY29uc29sZVRvZ2dsZUJ0biA9IHRoaXMuZWwoJ2NvbnNvbGUtdG9nZ2xlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy53YXJtU2xpZGVyID0gdGhpcy5lbCgnd2FybS1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuY29vbFNsaWRlciA9IHRoaXMuZWwoJ2Nvb2wtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLndhcm1WYWxFbCA9IHRoaXMuZWwoJ3dhcm0tdmFsJyk7XG4gICAgdGhpcy5jb29sVmFsRWwgPSB0aGlzLmVsKCdjb29sLXZhbCcpO1xuICAgIHRoaXMuc2V0UmVhbGlzbUJ0biA9IHRoaXMuZWwoJ3NldC1yZWFsaXNtLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuc2V0TWluaW1hbEJ0biA9IHRoaXMuZWwoJ3NldC1taW5pbWFsLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucmlnVG9nZ2xlQnRuID0gdGhpcy5lbCgncmlnLXRvZ2dsZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnN0YXRzVG9nZ2xlQnRuID0gdGhpcy5lbCgnc3RhdHMtdG9nZ2xlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYWN0b3JUYWJzRWwgPSB0aGlzLmVsKCdhY3Rvci10YWJzJyk7XG4gICAgdGhpcy5mYWNpbmdQYXJ0bmVyQnRuID0gdGhpcy5lbCgnZmFjaW5nLXBhcnRuZXItYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5mYWNpbmdBdWRpZW5jZUJ0biA9IHRoaXMuZWwoJ2ZhY2luZy1hdWRpZW5jZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnJ1blNjZW5lQnRuID0gdGhpcy5lbCgncnVuLXNjZW5lLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy50dXRvcmlhbENhcmQgPSB0aGlzLmVsKCd0dXRvcmlhbC1jYXJkJyk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBCYWRnZSA9IHRoaXMuZWwoJ3R1dG9yaWFsLXN0ZXAtYmFkZ2UnKTtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUgPSB0aGlzLmVsKCd0dXRvcmlhbC10aXRsZScpO1xuICAgIHRoaXMudHV0b3JpYWxUZXh0ID0gdGhpcy5lbCgndHV0b3JpYWwtdGV4dCcpO1xuXG4gICAgdGhpcy5jb25jZXB0VG9hc3QgPSB0aGlzLmVsKCdjb25jZXB0LXRvYXN0Jyk7XG4gICAgdGhpcy5jb25jZXB0VGFnID0gdGhpcy5lbCgnY29uY2VwdC10YWcnKTtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZSA9IHRoaXMuZWwoJ2NvbmNlcHQtdGl0bGUnKTtcbiAgICB0aGlzLmNvbmNlcHREZWYgPSB0aGlzLmVsKCdjb25jZXB0LWRlZicpO1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZCA9IHRoaXMuZWwoJ2NvbmNlcHQtcmVhbHdvcmxkJyk7XG5cbiAgICB0aGlzLnBlcmZPdmVybGF5ID0gdGhpcy5lbCgncGVyZm9ybWFuY2Utb3ZlcmxheScpO1xuICAgIHRoaXMucGVyZlByb2dyZXNzRmlsbCA9IHRoaXMuZWwoJ3BlcmYtcHJvZ3Jlc3MtZmlsbCcpO1xuICAgIHRoaXMucGVyZlN0eWxlVGFnID0gdGhpcy5lbCgncGVyZi1zdHlsZS10YWcnKTtcbiAgICB0aGlzLnNwZWVjaEJ1YmJsZSA9IHRoaXMuZWwoJ3NwZWVjaC1idWJibGUnKTtcbiAgICB0aGlzLnNwZWVjaFNwZWFrZXIgPSB0aGlzLmVsKCdzcGVlY2gtc3BlYWtlcicpO1xuICAgIHRoaXMuc3BlZWNoVGV4dCA9IHRoaXMuZWwoJ3NwZWVjaC10ZXh0Jyk7XG5cbiAgICB0aGlzLnJldmlld01vZGFsID0gdGhpcy5lbCgncmV2aWV3LW1vZGFsJyk7XG4gICAgdGhpcy5yZXZpZXdIZWFkbGluZSA9IHRoaXMuZWwoJ3Jldmlldy1oZWFkbGluZScpO1xuICAgIHRoaXMucmV2aWV3U2NvcmVCYWRnZSA9IHRoaXMuZWwoJ3Jldmlldy1zY29yZS1iYWRnZScpO1xuICAgIHRoaXMucmV2aWV3U3VtbWFyeSA9IHRoaXMuZWwoJ3Jldmlldy1zdW1tYXJ5Jyk7XG4gICAgdGhpcy5yZXZpZXdCYXJzRWwgPSB0aGlzLmVsKCdyZXZpZXctYmFycycpO1xuICAgIHRoaXMucmV2aWV3U2tpbGxFbCA9IHRoaXMuZWwoJ3Jldmlldy1za2lsbCcpO1xuICAgIHRoaXMucmV2aWV3RmVlZEVsID0gdGhpcy5lbCgncmV2aWV3LWZlZWQnKTtcbiAgICB0aGlzLnJldmlld05leHRCdG4gPSB0aGlzLmVsKCdyZXZpZXctbmV4dC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbCA9IHRoaXMuZWwoJ2dsb3NzYXJ5LW1vZGFsJyk7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3RFbCA9IHRoaXMuZWwoJ2dsb3NzYXJ5LWxpc3QnKTtcblxuICAgIHRoaXMuY29tcGxldGVNb2RhbCA9IHRoaXMuZWwoJ2NvbXBsZXRlLW1vZGFsJyk7XG4gICAgdGhpcy5jb21wbGV0ZVNjb3JlRWwgPSB0aGlzLmVsKCdjb21wbGV0ZS1zY29yZScpO1xuXG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5lbCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IG5vZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFub2RlKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgVUkgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gbm9kZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeShyZWFkeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uZGF0YXNldC5nYXRlID0gcmVhZHkgPyAncmVhZHknIDogJ2xvYWRpbmcnO1xuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSAhcmVhZHk7XG4gICAgdGhpcy5zdGFydEJ0bi50ZXh0Q29udGVudCA9IHJlYWR5ID8gJ0VudGVyIFN0dWRpbycgOiAnUHJlcGFyaW5nIFN0YWdlXHUyMDI2JztcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0U3R1ZGlvKCkpO1xuXG4gICAgdGhpcy53YXJtU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbldhcm1MaWdodENoYW5nZShOdW1iZXIodGhpcy53YXJtU2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5jb29sU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkNvb2xMaWdodENoYW5nZShOdW1iZXIodGhpcy5jb29sU2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtZ2VsLXByZXNldF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgcHJlc2V0ID0gYnRuLmRhdGFzZXQuZ2VsUHJlc2V0IGFzICd3YXJtJyB8ICduYXR1cmFsJyB8ICdzdGFyaycgfCAnY29vbCc7XG4gICAgICAgIHRoaXMuY2Iub25HZWxQcmVzZXQocHJlc2V0KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zZXRSZWFsaXNtQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblNldE1vZGVDaGFuZ2UoJ3JlYWxpc20nKSk7XG4gICAgdGhpcy5zZXRNaW5pbWFsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblNldE1vZGVDaGFuZ2UoJ21pbmltYWxpc3QnKSk7XG4gICAgdGhpcy5yaWdUb2dnbGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gdGhpcy5yaWdUb2dnbGVCdG4uZ2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnKSAhPT0gJ3RydWUnO1xuICAgICAgdGhpcy5jYi5vblZpc2libGVSaWdUb2dnbGUobmV4dCk7XG4gICAgfSk7XG4gICAgdGhpcy5zdGF0c1RvZ2dsZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLnN0YXRzVG9nZ2xlQnRuLmdldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJykgIT09ICd0cnVlJztcbiAgICAgIHRoaXMuY2Iub25Qcm9qZWN0ZWRTdGF0c1RvZ2dsZShuZXh0KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZmFjaW5nUGFydG5lckJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25BY3RvckZhY2luZ0NoYW5nZSgncGFydG5lcicpKTtcbiAgICB0aGlzLmZhY2luZ0F1ZGllbmNlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkFjdG9yRmFjaW5nQ2hhbmdlKCdhdWRpZW5jZScpKTtcbiAgICB0aGlzLmVsKCdhbGwtcGFydG5lci1idG4nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25BbGxBY3RvcnNGYWNpbmcoJ3BhcnRuZXInKSk7XG4gICAgdGhpcy5lbCgnYWxsLWF1ZGllbmNlLWJ0bicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkFsbEFjdG9yc0ZhY2luZygnYXVkaWVuY2UnKSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtc3ByZWFkXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNiLm9uQmxvY2tpbmdTcHJlYWRDaGFuZ2UoYnRuLmRhdGFzZXQuc3ByZWFkIGFzIEJsb2NraW5nU3ByZWFkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ydW5TY2VuZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SdW5TY2VuZSgpKTtcbiAgICB0aGlzLmVsKCdza2lwLXBlcmYtYnRuJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU2tpcFBlcmZvcm1hbmNlKCkpO1xuICAgIHRoaXMucmV2aWV3TmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25OZXh0U2NlbmFyaW8oKSk7XG4gICAgdGhpcy5lbCgncmV2aWV3LXJldHJ5LWJ0bicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJldHJ5U2NlbmFyaW8oKSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLmVsKCdnbG9zc2FyeS1idG4nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudG9nZ2xlR2xvc3NhcnkodHJ1ZSkpO1xuICAgIHRoaXMuZWwoJ2dsb3NzYXJ5LWNsb3NlLWJ0bicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy50b2dnbGVHbG9zc2FyeShmYWxzZSkpO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWNhbV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgcHJlc2V0ID0gYnRuLmRhdGFzZXQuY2FtIGFzIENhbWVyYVByZXNldDtcbiAgICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWNhbV0nKS5mb3JFYWNoKChiKSA9PlxuICAgICAgICAgIGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYiA9PT0gYnRuKVxuICAgICAgICApO1xuICAgICAgICB0aGlzLmNiLm9uQ2FtZXJhUHJlc2V0KHByZXNldCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ3R1dG9yaWFsLXNraXAtYnRuJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU2tpcFR1dG9yaWFsKCkpO1xuICAgIHRoaXMuZWwoJ2NvbmNlcHQtY2xvc2UtYnRuJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbmNlcHRUb2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29uc29sZVRvZ2dsZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhd2VyT3BlbiA9ICF0aGlzLmRyYXdlck9wZW47XG4gICAgICB0aGlzLmNvbnNvbGVQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdkcmF3ZXItb3BlbicsIHRoaXMuZHJhd2VyT3Blbik7XG4gICAgICB0aGlzLmNvbnNvbGVUb2dnbGVCdG4udGV4dENvbnRlbnQgPSB0aGlzLmRyYXdlck9wZW4gPyAnSGlkZSBDb250cm9scycgOiAnU3RhZ2UgQ29udHJvbHMnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbCgncmVwbGF5LWFsbC1idG4nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXBsYXlBbGwoKSk7XG4gICAgdGhpcy5lbCgnZW50ZXItc2FuZGJveC1idG4nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25FbnRlclNhbmRib3goKSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdmlzaWJsZSk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHZpc2libGUpO1xuICB9XG5cbiAgcHVibGljIHN5bmNTdGF0ZShcbiAgICBjb25maWc6IFN0YWdlQ29uZmlnLFxuICAgIHNjZW5hcmlvOiBTY2VuYXJpbyxcbiAgICB0b3RhbFNjZW5hcmlvczogbnVtYmVyLFxuICAgIGVmZmVjdGl2ZVRhcmdldDogUGhpbG9zb3BoeSxcbiAgICBkdWFsQWN0UGhhc2U6ICdBJyB8ICdCJyB8IG51bGwsXG4gICAgc2FuZGJveE1vZGU6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcGhhc2VMYWJlbCA9IGR1YWxBY3RQaGFzZSA/IGAgXHUyMDIyIEFjdCAke2R1YWxBY3RQaGFzZX1gIDogJyc7XG4gICAgdGhpcy5zY2VuYXJpb0JhZGdlLnRleHRDb250ZW50ID0gc2FuZGJveE1vZGVcbiAgICAgID8gJ0ZyZWUgU2FuZGJveCBTdHVkaW8nXG4gICAgICA6IGBTY2VuZSAke3NjZW5hcmlvLmluZGV4ICsgMX0vJHt0b3RhbFNjZW5hcmlvc30ke3BoYXNlTGFiZWx9YDtcblxuICAgIGNvbnN0IGlzUmVhbGlzbSA9IGVmZmVjdGl2ZVRhcmdldCA9PT0gJ3N0YW5pc2xhdnNraSc7XG4gICAgdGhpcy50YXJnZXRQaWxsLnRleHRDb250ZW50ID0gc2FuZGJveE1vZGVcbiAgICAgID8gJ01vZGU6IEV4cGVyaW1lbnQgRnJlZWx5J1xuICAgICAgOiBpc1JlYWxpc21cbiAgICAgICAgPyAnVGFyZ2V0OiBTdGFuaXNsYXZza2kgKFJlYWxpc20pJ1xuICAgICAgICA6ICdUYXJnZXQ6IEJyZWNodCAoRXBpYyBUaGVhdGVyKSc7XG4gICAgdGhpcy50YXJnZXRQaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3BpbGwtd2FybScsIGlzUmVhbGlzbSAmJiAhc2FuZGJveE1vZGUpO1xuICAgIHRoaXMudGFyZ2V0UGlsbC5jbGFzc0xpc3QudG9nZ2xlKCdwaWxsLWNvb2wnLCAhaXNSZWFsaXNtICYmICFzYW5kYm94TW9kZSk7XG5cbiAgICB0aGlzLmJyaWVmVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICBkdWFsQWN0UGhhc2UgPT09ICdCJ1xuICAgICAgICA/ICdBY3QgQiBSZW1peCEgUmVzdGFnZSB0aGUgc2FtZSBydW1vciBzY2VuZSB1c2luZyBCcmVjaHRpYW4gRXBpYyBUaGVhdGVyIChjb29sIGxpZ2h0LCB2aXNpYmxlIHJpZywgcHJvamVjdGVkIHN0YXRzLCBkaXJlY3QgYWRkcmVzcykgdG8gZXhwb3NlIHZpcmFsIGFsZ29yaXRobXMuJ1xuICAgICAgICA6IHNjZW5hcmlvLmJyaWVmO1xuXG4gICAgLy8gU2xpZGVyc1xuICAgIHRoaXMud2FybVNsaWRlci52YWx1ZSA9IFN0cmluZyhjb25maWcud2FybUxpZ2h0KTtcbiAgICB0aGlzLmNvb2xTbGlkZXIudmFsdWUgPSBTdHJpbmcoY29uZmlnLmNvb2xMaWdodCk7XG4gICAgdGhpcy53YXJtVmFsRWwudGV4dENvbnRlbnQgPSBgJHtjb25maWcud2FybUxpZ2h0fSVgO1xuICAgIHRoaXMuY29vbFZhbEVsLnRleHRDb250ZW50ID0gYCR7Y29uZmlnLmNvb2xMaWdodH0lYDtcblxuICAgIC8vIFN0YWdlIHRvZ2dsZXNcbiAgICB0aGlzLnNldFJlYWxpc21CdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgY29uZmlnLnNldE1vZGUgPT09ICdyZWFsaXNtJyk7XG4gICAgdGhpcy5zZXRNaW5pbWFsQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGNvbmZpZy5zZXRNb2RlID09PSAnbWluaW1hbGlzdCcpO1xuXG4gICAgdGhpcy5yaWdUb2dnbGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcoY29uZmlnLnZpc2libGVSaWcpKTtcbiAgICB0aGlzLnJpZ1RvZ2dsZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBjb25maWcudmlzaWJsZVJpZyk7XG4gICAgdGhpcy5yaWdUb2dnbGVCdG4udGV4dENvbnRlbnQgPSBjb25maWcudmlzaWJsZVJpZyA/ICdMaWdodCBSaWc6IEV4cG9zZWQnIDogJ0xpZ2h0IFJpZzogSGlkZGVuJztcblxuICAgIHRoaXMuc3RhdHNUb2dnbGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcoY29uZmlnLnByb2plY3RlZFN0YXRzKSk7XG4gICAgdGhpcy5zdGF0c1RvZ2dsZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBjb25maWcucHJvamVjdGVkU3RhdHMpO1xuICAgIHRoaXMuc3RhdHNUb2dnbGVCdG4udGV4dENvbnRlbnQgPSBjb25maWcucHJvamVjdGVkU3RhdHMgPyAnUHJvamVjdGVkIFN0YXRzOiBPTicgOiAnUHJvamVjdGVkIFN0YXRzOiBPRkYnO1xuXG4gICAgLy8gQWN0b3IgdGFic1xuICAgIHRoaXMuYWN0b3JUYWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBhY3RvciBvZiBjb25maWcuYWN0b3JzKSB7XG4gICAgICBpZiAoIWFjdG9yLmFjdGl2ZSkgY29udGludWU7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGFjdG9yLXRhYiAke2FjdG9yLmlkID09PSBjb25maWcuc2VsZWN0ZWRBY3RvcklkID8gJ2FjdGl2ZScgOiAnJ31gO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYWN0b3IubmFtZTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TZWxlY3RBY3RvcihhY3Rvci5pZCkpO1xuICAgICAgdGhpcy5hY3RvclRhYnNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIGNvbnN0IHNlbGVjdGVkID0gY29uZmlnLmFjdG9ycy5maW5kKChhKSA9PiBhLmlkID09PSBjb25maWcuc2VsZWN0ZWRBY3RvcklkKTtcbiAgICBpZiAoc2VsZWN0ZWQpIHtcbiAgICAgIHRoaXMuZmFjaW5nUGFydG5lckJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzZWxlY3RlZC5mYWNpbmcgPT09ICdwYXJ0bmVyJyk7XG4gICAgICB0aGlzLmZhY2luZ0F1ZGllbmNlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNlbGVjdGVkLmZhY2luZyA9PT0gJ2F1ZGllbmNlJyk7XG4gICAgfVxuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXNwcmVhZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC5zcHJlYWQgPT09IGNvbmZpZy5ibG9ja2luZ1NwcmVhZCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVHV0b3JpYWwoc3RlcEluZGV4OiBudW1iZXIsIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy50dXRvcmlhbC1oaWdobGlnaHQnKS5mb3JFYWNoKChuKSA9PlxuICAgICAgbi5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1oaWdobGlnaHQnKVxuICAgICk7XG5cbiAgICBpZiAoIWFjdGl2ZSB8fCBzdGVwSW5kZXggPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcEluZGV4XTtcbiAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcEJhZGdlLnRleHRDb250ZW50ID0gYEdVSURFICR7c3RlcEluZGV4ICsgMX0vJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMudHV0b3JpYWxUZXh0LnRleHRDb250ZW50ID0gc3RlcC5pbnN0cnVjdGlvbjtcblxuICAgIGNvbnN0IHRhcmdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKHN0ZXAuaGlnaGxpZ2h0VGFyZ2V0KTtcbiAgICBpZiAodGFyZ2V0KSB0YXJnZXQuY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNvbmNlcHRQb3B1cChjb25jZXB0SWQ6IHN0cmluZywgZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5zZWVuQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBjb25zdCB0ZXJtOiBHbG9zc2FyeVRlcm0gfCB1bmRlZmluZWQgPSBHTE9TU0FSWVtjb25jZXB0SWRdO1xuICAgIGlmICghdGVybSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChjb25jZXB0SWQpO1xuXG4gICAgdGhpcy5jb25jZXB0VGFnLnRleHRDb250ZW50ID0gdGVybS5zaG9ydFRhZztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IHRlcm0udGVybTtcbiAgICB0aGlzLmNvbmNlcHREZWYudGV4dENvbnRlbnQgPSB0ZXJtLnBsYWluRGVmaW5pdGlvbjtcbiAgICB0aGlzLmNvbmNlcHRSZWFsV29ybGQudGV4dENvbnRlbnQgPSBgUmVhbC1Xb3JsZCBMaW5rOiAke3Rlcm0ucmVhbFdvcmxkTGlua31gO1xuICAgIHRoaXMuY29uY2VwdFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNldFBlcmZvcm1hbmNlTW9kZShhY3RpdmU6IGJvb2xlYW4sIHN0eWxlTGFiZWwgPSAnJyk6IHZvaWQge1xuICAgIHRoaXMucGVyZk92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWFjdGl2ZSk7XG4gICAgdGhpcy5jb25zb2xlUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgYWN0aXZlKTtcbiAgICB0aGlzLmNvbnNvbGVUb2dnbGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgYWN0aXZlKTtcbiAgICB0aGlzLmJyaWVmVGV4dC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBhY3RpdmUpO1xuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIHRoaXMuY29uY2VwdFRvYXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5wZXJmU3R5bGVUYWcudGV4dENvbnRlbnQgPSBzdHlsZUxhYmVsO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwZWVjaEJ1YmJsZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlUGVyZm9ybWFuY2VPdmVybGF5KFxuICAgIHByb2dyZXNzMDE6IG51bWJlcixcbiAgICBzcGVha2VyTmFtZTogc3RyaW5nIHwgbnVsbCxcbiAgICBsaW5lVGV4dDogc3RyaW5nIHwgbnVsbCxcbiAgICBzY3JlZW5Qb3M6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHZpc2libGU6IGJvb2xlYW4gfSB8IG51bGxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5wZXJmUHJvZ3Jlc3NGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChwcm9ncmVzczAxICogMTAwKX0lYDtcblxuICAgIGlmIChzcGVha2VyTmFtZSAmJiBsaW5lVGV4dCAmJiBzY3JlZW5Qb3MgJiYgc2NyZWVuUG9zLnZpc2libGUpIHtcbiAgICAgIHRoaXMuc3BlZWNoQnViYmxlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zcGVlY2hTcGVha2VyLnRleHRDb250ZW50ID0gc3BlYWtlck5hbWU7XG4gICAgICB0aGlzLnNwZWVjaFRleHQudGV4dENvbnRlbnQgPSBsaW5lVGV4dDtcbiAgICAgIGNvbnN0IGNsYW1wZWRYID0gTWF0aC5tYXgoMTUwLCBNYXRoLm1pbih3aW5kb3cuaW5uZXJXaWR0aCAtIDE1MCwgc2NyZWVuUG9zLngpKTtcbiAgICAgIGNvbnN0IGNsYW1wZWRZID0gTWF0aC5tYXgoOTYsIE1hdGgubWluKHdpbmRvdy5pbm5lckhlaWdodCAtIDEzMCwgc2NyZWVuUG9zLnkpKTtcbiAgICAgIHRoaXMuc3BlZWNoQnViYmxlLnN0eWxlLmxlZnQgPSBgJHtjbGFtcGVkWH1weGA7XG4gICAgICB0aGlzLnNwZWVjaEJ1YmJsZS5zdHlsZS50b3AgPSBgJHtjbGFtcGVkWX1weGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3BlZWNoQnViYmxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93UmV2aWV3TW9kYWwoXG4gICAgcmVzdWx0OiBFdmFsdWF0aW9uUmVzdWx0LFxuICAgIHNjZW5hcmlvOiBTY2VuYXJpbyxcbiAgICBuZXh0TGFiZWw6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICB0aGlzLnJldmlld01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmV2aWV3SGVhZGxpbmUudGV4dENvbnRlbnQgPSByZXN1bHQuaGVhZGxpbmU7XG4gICAgdGhpcy5yZXZpZXdTY29yZUJhZGdlLnRleHRDb250ZW50ID0gYCR7cmVzdWx0LnRvdGFsU2NvcmV9JSBNYXRjaGA7XG4gICAgdGhpcy5yZXZpZXdTY29yZUJhZGdlLmNsYXNzTmFtZSA9IGBzY29yZS1iYWRnZSAke3Jlc3VsdC5tYXRjaGVkVGFyZ2V0ID8gJ3Njb3JlLXBhc3MnIDogJ3Njb3JlLW1peGVkJ31gO1xuICAgIHRoaXMucmV2aWV3U3VtbWFyeS50ZXh0Q29udGVudCA9IHJlc3VsdC5zdW1tYXJ5O1xuXG4gICAgY29uc3QgYmFycyA9IFtcbiAgICAgIHsgbGFiZWw6ICdMaWdodGluZyBNb29kJywgdmFsOiByZXN1bHQubGlnaHRpbmdTY29yZSB9LFxuICAgICAgeyBsYWJlbDogJ1NldCAmIFBsYWNhcmRzJywgdmFsOiByZXN1bHQuc2V0U2NvcmUgfSxcbiAgICAgIHsgbGFiZWw6ICdBY3RvciBCbG9ja2luZycsIHZhbDogcmVzdWx0LmJsb2NraW5nU2NvcmUgfSxcbiAgICBdO1xuICAgIHRoaXMucmV2aWV3QmFyc0VsLmlubmVySFRNTCA9IGJhcnNcbiAgICAgIC5tYXAoXG4gICAgICAgIChiKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtcm93XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1oZWFkXCI+PHNwYW4+JHtiLmxhYmVsfTwvc3Bhbj48c3Bhbj4ke2IudmFsfSU8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy10cmFja1wiPjxkaXYgY2xhc3M9XCJtZXRyaWMtZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtiLnZhbH0lXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgIDwvZGl2PmBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMucmV2aWV3U2tpbGxFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8c3Ryb25nPlJlYWwtV29ybGQgU2tpbGwgXHUyMDIyICR7c2NlbmFyaW8ucmVhbFdvcmxkU2tpbGx9Ojwvc3Ryb25nPlxuICAgICAgPHNwYW4+JHtzY2VuYXJpby5yZWFsV29ybGROb3RlfTwvc3Bhbj5cbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXAtbGluZVwiPlx1RDgzRFx1RENBMSBEaXJlY3RvciBUaXA6ICR7cmVzdWx0LnRpcHNbMF19PC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMucmV2aWV3RmVlZEVsLmlubmVySFRNTCA9IHJlc3VsdC5yZXZpZXdzXG4gICAgICAubWFwKFxuICAgICAgICAocG9zdCkgPT4gYFxuICAgICAgICA8YXJ0aWNsZSBjbGFzcz1cImZlZWQtY2FyZCBzZW50aW1lbnQtJHtwb3N0LnNlbnRpbWVudH1cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmVlZC1oZWFkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmVlZC1hdmF0YXJcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtwb3N0LmF2YXRhckNvbG9yfVwiPiR7cG9zdC5hdmF0YXJJbml0aWFsc308L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJmZWVkLW1ldGFcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZlZWQtbmFtZVwiPiR7cG9zdC5kaXNwbGF5TmFtZX0gPHNwYW4gY2xhc3M9XCJmZWVkLWhhbmRsZVwiPiR7cG9zdC5oYW5kbGV9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmVlZC1yb2xlXCI+JHtwb3N0LnJvbGVUYWd9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZmVlZC10YWdcIj4ke3Bvc3QudGFnfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImZlZWQtYm9keVwiPiR7cG9zdC50ZXh0fTwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmVlZC1mb290XCI+XHUyNjY1ICR7cG9zdC5saWtlc30gbGlrZXMgXHUyMDIyIExpdmUgQXVkaWVuY2UgRmVlZDwvZGl2PlxuICAgICAgICA8L2FydGljbGU+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5yZXZpZXdOZXh0QnRuLnRleHRDb250ZW50ID0gbmV4dExhYmVsO1xuICB9XG5cbiAgcHVibGljIGhpZGVSZXZpZXdNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnJldmlld01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dDb21wbGV0ZU1vZGFsKGF2ZXJhZ2VTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jb21wbGV0ZVNjb3JlRWwudGV4dENvbnRlbnQgPSBgJHthdmVyYWdlU2NvcmV9JWA7XG4gICAgdGhpcy5jb21wbGV0ZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGVDb21wbGV0ZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIFNvdW5kJztcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVHbG9zc2FyeShvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFvcGVuKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdEVsLmlubmVySFRNTCA9IE9iamVjdC52YWx1ZXMoR0xPU1NBUlkpXG4gICAgICAubWFwKFxuICAgICAgICAoaXRlbSkgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1oZWFkXCI+XG4gICAgICAgICAgICA8aDQ+JHtpdGVtLnRlcm19PC9oND5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktdGFnXCI+JHtpdGVtLnNob3J0VGFnfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cD4ke2l0ZW0ucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LXJlYWxcIj48c3Ryb25nPkluIFJlYWwgTGlmZTo8L3N0cm9uZz4gJHtpdGVtLnJlYWxXb3JsZExpbmt9PC9wPlxuICAgICAgICA8L2Rpdj5gXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBQSxZQUFZQSxZQUFXOzs7QUM0RHZCLElBQU0sMEJBQTBCO0FBR2hDLElBQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFNBQVMsZ0JBQThDO0FBQ3JELFNBQVEsV0FBK0M7QUFDekQ7QUFFQSxTQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLE1BQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLFdBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLEVBQzNEO0FBQ0EsU0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsUUFBSSxVQUFVO0FBQ2QsVUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixVQUFJLFFBQVM7QUFDYixnQkFBVTtBQUNWLHVCQUFpQixJQUFJLE9BQU87QUFDNUIsY0FBUTtBQUFBLFFBQ047QUFBQSxNQUNGO0FBQ0EsYUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixZQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLE1BQ0MsQ0FBQyxVQUFVO0FBQ1QscUJBQWEsS0FBSztBQUNsQixZQUFJLENBQUMsU0FBUztBQUNaLG9CQUFVO0FBQ1Ysa0JBQVEsS0FBSztBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxDQUFDLFFBQVE7QUFDUCxxQkFBYSxLQUFLO0FBQ2xCLFlBQUksQ0FBQyxTQUFTO0FBQ1osb0JBQVU7QUFDVixpQkFBTyxHQUFHO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDSixDQUFDO0FBQ0g7QUFFQSxTQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVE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QUFhLENBQUMsVUFBc0IsS0FBSyxZQUFZLEtBQUs7QUFBQSxNQUMxRCxjQUFjLE1BQU0sS0FBSyxhQUFhO0FBQUEsSUFDeEM7QUFBQSxFQUNGO0FBQ0Y7QUFFQSxJQUFJLGlCQUFpQjsiLAogICJuYW1lcyI6IFsiVEhSRUUiLCAiVEhSRUUiLCAiQm94MyIsICJvZmZzZXQiLCAiY291bnQiLCAibm9kZUluZGV4MzIiLCAidWludDE2QXJyYXkiLCAidWludDMyQXJyYXkiLCAibm9kZUluZGV4MTYiLCAidGVtcCIsICJCb3gzIiwgIkJveDMiLCAiQm94MyIsICJCb3gzIiwgIkJveDMiLCAiQnVmZmVyQXR0cmlidXRlIiwgIlZlY3RvcjMiLCAiTWF0cml4NCIsICJWZWN0b3IzIiwgIk1hdHJpeDQiLCAiTGluZTMiLCAiVmVjdG9yMyIsICJWZWN0b3IyIiwgIkxpbmUzIiwgIlBsYW5lIiwgIlZlY3RvcjMiLCAiY2xvc2VzdFBvaW50TGluZVRvTGluZSIsICJ0ZW1wMSIsICJ0ZW1wMiIsICJjbG9zZXN0UG9pbnRzU2VnbWVudFRvU2VnbWVudCIsICJzcGhlcmVJbnRlcnNlY3RUcmlhbmdsZSIsICJ0cmlhbmdsZSIsICJWZWN0b3IzIiwgIlBsYW5lIiwgIkxpbmUzIiwgIlZlY3RvcjIiLCAidHJpYW5nbGUiLCAiVmVjdG9yMyIsICJNYXRyaXg0IiwgInRyaWFuZ2xlIiwgImNsb3Nlc3RQb2ludFRvUG9pbnQiLCAiTGluZTMiLCAiVmVjdG9yMyIsICJWZWN0b3IzIiwgIlZlY3RvcjIiLCAiVHJpYW5nbGUiLCAiVmVjdG9yMiIsICJWZWN0b3IzIiwgIlRyaWFuZ2xlIiwgInRyaWFuZ2xlIiwgIl90cmF2ZXJzZSIsICJieXRlT2Zmc2V0IiwgInRyaWFuZ2xlIiwgIkJveDMiLCAiTWF0cml4NCIsICJCb3gzIiwgIk1hdHJpeDQiLCAiTWF0cml4NCIsICJWZWN0b3IzIiwgIk1hdHJpeDQiLCAib2JiIiwgIm9iYjIiLCAidGVtcDEiLCAiVmVjdG9yMyIsICJ0cmlhbmdsZSIsICJ0cmlhbmdsZTIiLCAiX3RyYXZlcnNlIiwgImJ5dGVPZmZzZXQiLCAiX3JheWNhc3QiLCAiX3h5ekZpZWxkcyIsICJfcmF5Y2FzdEZpcnN0IiwgIkJveDMiLCAiTWF0cml4NCIsICJib3VuZGluZ0JveCIsICJCb3gzIiwgInRyaWFuZ2xlIiwgInRyaWFuZ2xlMiIsICJpbnZlcnRlZE1hdCIsICJNYXRyaXg0IiwgIm9iYiIsICJvYmIyIiwgIl9pbnRlcnNlY3RzR2VvbWV0cnkiLCAiTWF0cml4NCIsICJWZWN0b3IzIiwgInRlbXBNYXRyaXgiLCAiTWF0cml4NCIsICJvYmIiLCAib2JiMiIsICJ0ZW1wMSIsICJWZWN0b3IzIiwgInRlbXAyIiwgInRlbXAzIiwgInRlbXA0IiwgInRyaWFuZ2xlIiwgInRyaWFuZ2xlMiIsICJWZWN0b3IzIiwgIk1hdHJpeDQiLCAiQnVmZmVyQXR0cmlidXRlIiwgInJvb3RzIiwgInRyaWFuZ2xlIiwgInRyaWFuZ2xlMiIsICJib3giLCAiUkVWSVNJT04iLCAiUkVWSVNJT04iLCAibCJdCn0K
