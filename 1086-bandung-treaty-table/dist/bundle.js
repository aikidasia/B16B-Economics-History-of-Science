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

  // ../tmp/pf-build-phaser-shim-VPRuhS/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VPRuhS/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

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

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/TableScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/content.ts
  var TIMELINE_YEARS = [
    1945,
    1947,
    1950,
    1952,
    1955,
    1958,
    1961,
    1964,
    1967,
    1970,
    1973,
    1975
  ];
  var ERA_LABELS = {
    1945: "Dawn of Independence",
    1947: "Building Public Institutions",
    1950: "Post-Colonial Borders",
    1952: "Regional Trade & Heritage",
    1955: "\u2605 1955 Bandung Conference \u2605",
    1958: "Non-Aligned Solidarity",
    1961: "Cold War Crossroads",
    1964: "Five-Year Infrastructure Plan",
    1967: "Civic & Scientific Growth",
    1970: "Regional Cooperation Charter",
    1973: "Sovereign Resilience",
    1975: "Generation of Independence"
  };
  var MILESTONE_TARGET = 75;
  function createInitialProvinces() {
    return [
      {
        id: "harbor",
        name: "Harbor Capital",
        subtitle: "Former Colonial Port",
        nx: 0.44,
        ny: 0.6,
        buildings: [],
        hasBorderDispute: false
      },
      {
        id: "highlands",
        name: "Highland Mines",
        subtitle: "Mineral Interior",
        nx: 0.3,
        ny: 0.36,
        buildings: [],
        hasBorderDispute: false
      },
      {
        id: "delta",
        name: "Delta Farmlands",
        subtitle: "Central River Basin",
        nx: 0.47,
        ny: 0.43,
        buildings: [],
        hasBorderDispute: false
      },
      {
        id: "frontier",
        name: "Northern Frontier",
        subtitle: "Inherited Border Zone",
        nx: 0.57,
        ny: 0.3,
        buildings: [],
        hasBorderDispute: true
      },
      {
        id: "valley",
        name: "Eastern Valley",
        subtitle: "Artisan & Farm Plains",
        nx: 0.7,
        ny: 0.38,
        buildings: [],
        hasBorderDispute: false
      },
      {
        id: "coast",
        name: "Southern Coast",
        subtitle: "Maritime Heritage Shore",
        nx: 0.71,
        ny: 0.71,
        buildings: [],
        hasBorderDispute: false
      }
    ];
  }
  function createInitialRoutes() {
    return [
      {
        id: "route_highlands_harbor",
        from: "highlands",
        to: "harbor",
        label: "Highland\u2013Harbor Line",
        status: "colonial_export"
      },
      {
        id: "route_delta_harbor",
        from: "delta",
        to: "harbor",
        label: "Delta\u2013Harbor Line",
        status: "colonial_export"
      },
      {
        id: "route_highlands_delta",
        from: "highlands",
        to: "delta",
        label: "Inland Highland Corridor",
        status: "unbuilt"
      },
      {
        id: "route_delta_valley",
        from: "delta",
        to: "valley",
        label: "Eastern Valley Line",
        status: "unbuilt"
      },
      {
        id: "route_frontier_valley",
        from: "frontier",
        to: "valley",
        label: "Northern Unity Railway",
        status: "unbuilt"
      },
      {
        id: "route_harbor_coast",
        from: "harbor",
        to: "coast",
        label: "Southern Coastal Link",
        status: "unbuilt"
      }
    ];
  }
  var NEIGHBORS = [
    {
      id: "deccan",
      name: "Deccan Union",
      region: "South Asia Partner",
      nx: 0.22,
      ny: 0.19,
      exportGood: "Textbooks & Steel Rail",
      offers: [
        {
          id: "deccan_books",
          title: "Barter Grain for University Textbooks",
          description: "Swap surplus delta rice for engineering manuals and science lab equipment.",
          diplomacyCost: 10,
          effects: { education: 12, treasury: 8, sovereignty: 4 },
          impactSummary: "+12 Education, +8 Treasury, +4 Sovereignty"
        },
        {
          id: "deccan_steel",
          title: "Barter Timber for Railway Steel",
          description: "Exchange sustainably harvested timber for domestic steel rails without foreign debt.",
          diplomacyCost: 10,
          effects: { treasury: 22, sovereignty: 6 },
          impactSummary: "+22 Treasury, +6 Sovereignty"
        }
      ]
    },
    {
      id: "nusantara",
      name: "Nusantara Delegation",
      region: "Southeast Asia \u2022 Bandung Host",
      nx: 0.77,
      ny: 0.21,
      exportGood: "Medical Herbs & Archival Paper",
      offers: [
        {
          id: "nusantara_meds",
          title: "Barter Cotton for Essential Medicines",
          description: "Trade local textiles for malaria treatments and rural clinic supplies.",
          diplomacyCost: 10,
          effects: { health: 14, sovereignty: 4 },
          impactSummary: "+14 Health, +4 Sovereignty"
        },
        {
          id: "nusantara_culture",
          title: "Cultural Archival Exchange",
          description: "Share historians, folk music recordings, and museum preservation tools.",
          diplomacyCost: 10,
          effects: { culture: 14, diplomacy: 6, sovereignty: 4 },
          impactSummary: "+14 Culture, +6 Diplomacy, +4 Sovereignty"
        }
      ]
    },
    {
      id: "goldcoast",
      name: "Gold Coast Commonwealth",
      region: "West Africa Partner",
      nx: 0.22,
      ny: 0.75,
      exportGood: "Cocoa & Civic Fellowships",
      offers: [
        {
          id: "goldcoast_fellows",
          title: "Joint Engineering & Medical Fellowships",
          description: "Co-train doctors and civil engineers with shared public service scholarships.",
          diplomacyCost: 10,
          effects: { skilledCorps: 2, education: 8, health: 8 },
          impactSummary: "+2 Skilled Corps, +8 Education, +8 Health"
        },
        {
          id: "goldcoast_trade",
          title: "South\u2013South Maritime Barter Pact",
          description: "Trade refined minerals directly for cocoa and port equipment.",
          diplomacyCost: 10,
          effects: { treasury: 20, diplomacy: 8, sovereignty: 5 },
          impactSummary: "+20 Treasury, +8 Diplomacy, +5 Sovereignty"
        }
      ]
    }
  ];
  var ACTION_CARDS = [
    {
      id: "domestic_rail",
      title: "Domestic Rail",
      shortEffect: "+10 Sov \u2022 +Income",
      costLabel: "20 Treasury",
      treasuryCost: 20,
      diplomacyCost: 0,
      needsMapTarget: "route",
      conceptId: "export_economy"
    },
    {
      id: "build_university",
      title: "Public University",
      shortEffect: "+16 Edu \u2022 +2 Corps",
      costLabel: "25 Treasury",
      treasuryCost: 25,
      diplomacyCost: 0,
      needsMapTarget: "province",
      conceptId: "public_institutions"
    },
    {
      id: "build_clinic",
      title: "Health Clinic",
      shortEffect: "+16 Health \u2022 +1 Corps",
      costLabel: "20 Treasury",
      treasuryCost: 20,
      diplomacyCost: 0,
      needsMapTarget: "province",
      conceptId: "public_institutions"
    },
    {
      id: "fund_archive",
      title: "National Archive",
      shortEffect: "+18 Culture \u2022 +6 Sov",
      costLabel: "20 Treas \u2022 10 Dip",
      treasuryCost: 20,
      diplomacyCost: 10,
      needsMapTarget: "province",
      conceptId: "national_archives"
    },
    {
      id: "civic_bonds",
      title: "Civic Service Bonds",
      shortEffect: "Stops Brain Drain",
      costLabel: "15 Treas \u2022 5 Dip",
      treasuryCost: 15,
      diplomacyCost: 5,
      needsMapTarget: "none",
      conceptId: "civic_service_bonds"
    },
    {
      id: "bilateral_barter",
      title: "Bilateral Barter",
      shortEffect: "Trade w/ Neighbors",
      costLabel: "10 Diplomacy",
      treasuryCost: 0,
      diplomacyCost: 10,
      needsMapTarget: "none",
      conceptId: "bilateral_barter"
    },
    {
      id: "regional_arbitration",
      title: "Border Arbitration",
      shortEffect: "+18 Sov \u2022 Peace",
      costLabel: "15 Diplomacy",
      treasuryCost: 0,
      diplomacyCost: 15,
      needsMapTarget: "none",
      conceptId: "regional_arbitration"
    }
  ];
  var CONCEPTS = {
    export_economy: {
      id: "export_economy",
      title: "Colonial Export Rail vs. Domestic Infrastructure",
      plainDefinition: "Colonial railways were built like straight straws\u2014pulling raw minerals and crops directly to coastal ports for overseas shipment, instead of connecting inland towns to each other.",
      realWorldHistory: "After 1945, newly independent nations like India, Ghana, Indonesia, and Burma/Myanmar inherited rail networks designed for colonial extraction. Rebuilding domestic rail and roads let local farmers, schools, and factories trade inside their own country.",
      tableTip: "Tap any dashed red Export Rail line to convert it into a golden Domestic Rail line. Each domestic route stops wealth drain and boosts your Treasury every turn!"
    },
    public_institutions: {
      id: "public_institutions",
      title: "Public Universities & Health Clinics",
      plainDefinition: "Public universities train local teachers, doctors, and engineers, while public health clinics bring clean water, vaccines, and care to both cities and rural villages.",
      realWorldHistory: "Colonial rulers often trained only a tiny local elite. Newly independent governments invested heavily in national universities and rural health networks so citizens could lead their own economy and double life expectancy.",
      tableTip: "Select Public University or Health Clinic, then tap any province on the map to place the building token and grow your Skilled Corps."
    },
    civic_service_bonds: {
      id: "civic_service_bonds",
      title: "Civic Service Bonds (Preventing Brain Drain)",
      plainDefinition: "A Civic Service Bond is an agreement where the government funds a student\u2019s university education in exchange for several years of paid public service at home as a doctor, teacher, or engineer.",
      realWorldHistory: 'When wealthier countries recruited newly trained doctors and engineers away\u2014a trend called "Brain Drain"\u2014developing nations used scholarships tied to civic service bonds and better domestic pay to keep talent serving local communities.',
      tableTip: "Issue Civic Service Bonds to protect your Skilled Corps for 3 turns while raising both Education and Health!"
    },
    regional_arbitration: {
      id: "regional_arbitration",
      title: "Regional Arbitration for Inherited Borders",
      plainDefinition: "Regional Arbitration means inviting neutral neighboring nations to help settle a border disagreement peacefully through maps, treaties, and shared commissions instead of conflict.",
      realWorldHistory: "Colonial empires often drew straight-line borders across rivers, farms, and communities without consulting local people. Organizations like the Bandung delegates and the Organization of African Unity championed peaceful arbitration.",
      tableTip: "Use Border Arbitration (or tap the pulsing Northern Frontier seal) to peacefully settle the inherited border dispute for a major Sovereignty boost."
    },
    bilateral_barter: {
      id: "bilateral_barter",
      title: "Bilateral Barter Trade",
      plainDefinition: "Bilateral Barter is a direct two-nation trade agreement\u2014swapping goods like rice, timber, or cotton directly for textbooks, medicine, or steel\u2014without needing foreign loans.",
      realWorldHistory: 'Newly independent countries often lacked hard foreign currency reserves. By trading directly with fellow Asian and African nations ("South\u2013South cooperation"), they built factories and schools without falling into debt traps.',
      tableTip: "Use Bilateral Barter (or tap a neighbor medallion at the map edge) once per turn to trade Diplomacy for Treasury, Education, Health, or Culture."
    },
    national_archives: {
      id: "national_archives",
      title: "National Archives & Cultural Museums",
      plainDefinition: "National Archives and Museums safeguard local languages, historical manuscripts, oral histories, art, and music so future generations know their own story.",
      realWorldHistory: "Decolonization was cultural as well as political. Nations across Asia and Africa opened national museums, preserved indigenous scripts, and celebrated regional arts to foster shared civic pride.",
      tableTip: "Fund a National Archive on a province to raise Cultural Identity and strengthen national Sovereignty."
    },
    bandung_summit: {
      id: "bandung_summit",
      title: "The 1955 Bandung Conference & Non-Alignment",
      plainDefinition: "In April 1955, 29 newly independent Asian and African nations met in Bandung, Indonesia, to pledge mutual respect, peaceful cooperation, and independence from Cold War military blocs.",
      realWorldHistory: 'Hosted by Indonesia with leaders from India, Burma/Myanmar, Ceylon, Pakistan, and delegations across Africa and Asia, the Bandung Conference adopted the "Ten Principles of Peace" and sparked the Non-Aligned Movement.',
      tableTip: "At the Bandung Summit, choose a dignified non-aligned path to earn lasting Diplomatic Capital and Sovereignty!"
    },
    cold_war_pressures: {
      id: "cold_war_pressures",
      title: "Navigating Cold War Diplomatic Pressures",
      plainDefinition: "During the Cold War (1947\u20131991), rival superpowers offered money and machinery to newly independent nations\u2014often demanding military bases or political loyalty in return.",
      realWorldHistory: "Non-aligned diplomats practiced careful balance: accepting fair technical help when no strings were attached, while rejecting deals that compromised their nation\u2019s sovereignty or dragged them into distant conflicts.",
      tableTip: "Read Cold War offers carefully! Short-term cash may look tempting, but protecting Sovereignty is essential to win by 1975."
    }
  };
  var TUTORIAL_STEPS = [
    {
      index: 0,
      tag: "Step 1 of 4 \u2022 Welcome to 1945",
      instruction: 'Your nation is newly independent! Reach 75 in Education, Health, Culture, and Sovereignty by 1975. First, select "Domestic Rail" below.',
      highlightCardId: "domestic_rail"
    },
    {
      index: 1,
      tag: "Step 2 of 4 \u2022 Redesign Colonial Rail",
      instruction: "Tap a dashed red Colonial Export Rail line on the map to convert it into a golden Domestic Rail corridor.",
      highlightCardId: "domestic_rail"
    },
    {
      index: 2,
      tag: "Step 3 of 4 \u2022 Invest in People",
      instruction: 'Great work! Now select "Public University" or "Health Clinic" below, then tap any province circle on the map to build it.',
      highlightCardId: "build_university"
    },
    {
      index: 3,
      tag: "Step 4 of 4 \u2022 Advance the Timeline",
      instruction: 'Press "Advance Year" on the bottom right to collect income and move toward the 1955 Bandung Conference!'
    }
  ];
  var SCHEDULED_EVENTS = {
    1947: {
      id: "evt_brain_drain_1947",
      year: 1947,
      eyebrow: "Domestic Policy \u2022 1947",
      title: "Overseas Recruitment & Skilled Professionals",
      body: "Foreign corporations are offering high salaries to recruit your newly graduated doctors and civil engineers abroad. How will your ministry respond?",
      conceptId: "civic_service_bonds",
      choices: [
        {
          id: "bonds_launch",
          title: "Launch Civic Service Bonds",
          description: "Fund university tuition paired with a 5-year domestic public service commitment.",
          impactLabel: "-15 Treasury \u2022 +2 Skilled Corps, +10 Education, +8 Health (3-turn protection)",
          treasuryCost: 15,
          effects: { skilledCorps: 2, education: 10, health: 8 },
          activateCivicBonds: 3,
          toastText: "Civic Service Bonds enacted! Skilled Corps retained."
        },
        {
          id: "pay_raise",
          title: "Raise Rural Clinic & Faculty Stipends",
          description: "Offer modest stipends to encourage graduates to stay voluntarily.",
          impactLabel: "-10 Treasury \u2022 +1 Skilled Corps, +6 Health",
          treasuryCost: 10,
          effects: { skilledCorps: 1, health: 6 },
          toastText: "Rural stipends approved."
        },
        {
          id: "do_nothing_1947",
          title: "Hold Treasury Reserves",
          description: "Save funds for now, risking the departure of several specialists.",
          impactLabel: "-1 Skilled Corps, -5 Health, +5 Treasury",
          effects: { skilledCorps: -1, health: -5, treasury: 5 },
          toastText: "Several specialists departed overseas."
        }
      ]
    },
    1950: {
      id: "evt_border_1950",
      year: 1950,
      eyebrow: "Post-Colonial Borders \u2022 1950",
      title: "Northern Frontier Boundary Dispute",
      body: "An arbitrary border drawn in the colonial era splits a farming valley in the Northern Frontier. Tensions are rising near the rail junction.",
      conceptId: "regional_arbitration",
      choices: [
        {
          id: "joint_commission",
          title: "Convene Regional Arbitration Panel",
          description: "Invite neutral Asian and African jurists to map a fair, peaceful shared valley.",
          impactLabel: "-10 Diplomacy \u2022 Resolves Dispute, +16 Sovereignty, +8 Culture",
          diplomacyCost: 10,
          effects: { sovereignty: 16, culture: 8 },
          resolveBorderDispute: true,
          toastText: "Northern Frontier dispute peacefully arbitrated!"
        },
        {
          id: "customs_accord",
          title: "Sign Temporary Open-Market Truce",
          description: "Allow farmers to cross freely while deferring final border talks.",
          impactLabel: "+6 Sovereignty, +6 Treasury",
          effects: { sovereignty: 6, treasury: 6 },
          toastText: "Open-market border truce signed."
        }
      ]
    },
    1955: {
      id: "evt_bandung_1955",
      year: 1955,
      isBandungSummit: true,
      eyebrow: "\u2605 Historic Summit \u2022 Bandung, April 1955 \u2605",
      title: "The 1955 Bandung Conference",
      body: "Delegates from 29 newly independent Asian and African nations have gathered under glowing Bandung banners to chart a Non-Aligned future. What pledge will your delegation champion?",
      conceptId: "bandung_summit",
      choices: [
        {
          id: "ten_principles",
          title: "Co-Sign the Ten Principles of Bandung",
          description: "Pledge peaceful coexistence, mutual sovereignty, and non-alignment from Cold War blocs.",
          impactLabel: "+20 Sovereignty, +20 Diplomacy, +10 Culture",
          effects: { sovereignty: 20, diplomacy: 20, culture: 10 },
          toastText: "Ten Principles of Bandung signed! Non-Aligned prestige surges."
        },
        {
          id: "bandung_scholar_exchange",
          title: "Champion the Afro-Asian University & Health Compact",
          description: "Propose shared medical faculties, textbook exchanges, and non-aligned trade.",
          impactLabel: "+14 Education, +14 Health, +12 Sovereignty, +12 Diplomacy",
          effects: { education: 14, health: 14, sovereignty: 12, diplomacy: 12 },
          toastText: "Afro-Asian Education & Health Compact adopted!"
        }
      ]
    },
    1961: {
      id: "evt_cold_war_1961",
      year: 1961,
      eyebrow: "Cold War Pressure \u2022 1961",
      title: "Superpower Loan with Military Strings Attached",
      body: "A Cold War superpower offers a massive 45-Treasury infrastructure loan\u2014but demands exclusive naval base access in your Harbor Capital and alignment at the United Nations.",
      conceptId: "cold_war_pressures",
      choices: [
        {
          id: "non_aligned_refusal",
          title: "Decline Strings & Form Non-Aligned Trade Pool",
          description: "Uphold the Bandung spirit by pooling domestic savings with neighboring republics.",
          impactLabel: "+16 Sovereignty, +14 Diplomacy, +12 Treasury",
          effects: { sovereignty: 16, diplomacy: 14, treasury: 12 },
          toastText: "Sovereignty preserved! Non-Aligned partners applaud."
        },
        {
          id: "no_strings_counter",
          title: "Negotiate Strict No-Base Technical Grant",
          description: "Use Diplomatic Capital to accept civilian engineers only, with zero military ties.",
          impactLabel: "-15 Diplomacy \u2022 +25 Treasury, +8 Education, +4 Sovereignty",
          diplomacyCost: 15,
          effects: { treasury: 25, education: 8, sovereignty: 4 },
          toastText: "Civilian-only technical agreement secured!"
        },
        {
          id: "accept_strings",
          title: "Accept Full Superpower Loan",
          description: "Take the immediate cash injection at a steep cost to national independence.",
          impactLabel: "+45 Treasury \u2022 -22 Sovereignty, -10 Diplomacy",
          effects: { treasury: 45, sovereignty: -22, diplomacy: -10 },
          toastText: "Foreign base treaty signed. Sovereignty sharply declined."
        }
      ]
    },
    1967: {
      id: "evt_five_year_plan_1967",
      year: 1967,
      eyebrow: "Real-World Nation Planning \u2022 1967",
      title: "Five-Year National Development Charter",
      body: "Your cabinet is drafting a realistic 5-Year National Charter to coordinate ministries, universities, and regional rail hubs. Which priority anchors the charter?",
      choices: [
        {
          id: "charter_rural_health",
          title: "Rural Clinics & Clean Water Initiative",
          description: "Coordinate civil engineers and medical graduates to serve every district.",
          impactLabel: "-15 Treasury \u2022 +16 Health, +8 Education, +6 Sovereignty",
          treasuryCost: 15,
          effects: { health: 16, education: 8, sovereignty: 6 },
          toastText: "Rural Clinics & Clean Water Charter launched!"
        },
        {
          id: "charter_heritage",
          title: "National Languages & Living Heritage Act",
          description: "Fund regional libraries, radio broadcasts, and archival museums across all provinces.",
          impactLabel: "-15 Treasury \u2022 +18 Culture, +10 Education, +6 Sovereignty",
          treasuryCost: 15,
          effects: { culture: 18, education: 10, sovereignty: 6 },
          toastText: "Living Heritage Act enacted nationwide!"
        },
        {
          id: "charter_industrial",
          title: "Domestic Manufacturing Cooperative",
          description: "Invest in locally owned workshops supplied by your domestic rail network.",
          impactLabel: "+26 Treasury, +8 Sovereignty",
          effects: { treasury: 26, sovereignty: 8 },
          toastText: "Domestic Manufacturing Cooperative thriving!"
        }
      ]
    },
    1973: {
      id: "evt_oil_shock_1973",
      year: 1973,
      eyebrow: "Global Economy \u2022 1973",
      title: "Global Commodity & Fuel Price Shock",
      body: "Global shipping and fuel prices have spiked worldwide. Nations still relying on foreign currency face shortages, while diversified domestic economies weather the storm.",
      choices: [
        {
          id: "barter_shield",
          title: "Activate Regional Barter & Rail Reserves",
          description: "Use your domestic rail links and bilateral barter partners to keep supplies flowing.",
          impactLabel: "-10 Diplomacy \u2022 +14 Sovereignty, +10 Health, +10 Treasury",
          diplomacyCost: 10,
          effects: { sovereignty: 14, health: 10, treasury: 10 },
          toastText: "Regional barter shielded the economy!"
        },
        {
          id: "civic_austerity",
          title: "Protect Schools & Clinics First",
          description: "Redirect emergency reserves to keep universities and hospitals fully staffed.",
          impactLabel: "-10 Treasury \u2022 +10 Education, +10 Health, +8 Culture",
          treasuryCost: 10,
          effects: { education: 10, health: 10, culture: 8 },
          toastText: "Public schools and clinics protected through the shock."
        }
      ]
    }
  };
  var ARBITRATION_CASES = [
    {
      id: "arb_shared_river",
      title: "Joint River & Valley Commission",
      description: "Create a shared water-and-rail board with neighboring elders and neutral Asian-African observers.",
      impactLabel: "+18 Sovereignty, +10 Diplomacy, +8 Culture (Resolves Border Dispute)",
      effects: { sovereignty: 18, diplomacy: 10, culture: 8 },
      resolveBorderDispute: true,
      toastText: "Joint River Commission signed! Border peacefully settled."
    },
    {
      id: "arb_customs_corridor",
      title: "Cross-Border Free Market Corridor",
      description: "Keep the historic frontier market open to families on both sides under joint regional arbitration.",
      impactLabel: "+15 Sovereignty, +16 Treasury (Resolves Border Dispute)",
      effects: { sovereignty: 15, treasury: 16 },
      resolveBorderDispute: true,
      toastText: "Cross-Border Free Market established peacefully!"
    },
    {
      id: "arb_bandung_charter",
      title: "Invoke Bandung Non-Aggression Charter",
      description: "Formalize the border peacefully under the Ten Principles of Mutual Respect.",
      impactLabel: "+20 Sovereignty, +12 Diplomacy (Resolves Border Dispute)",
      effects: { sovereignty: 20, diplomacy: 12 },
      resolveBorderDispute: true,
      toastText: "Bandung Non-Aggression Charter ratified!"
    }
  ];

  // src/scenes/TableScene.ts
  var TableScene = class extends import_phaser.default.Scene {
    manager;
    snapshot = null;
    bgImage;
    mapGraphics;
    dynamicLayer;
    hitZones = [];
    labelObjects = [];
    tokenSprites = [];
    disputeSeal = null;
    bandungBanner = null;
    ripples = [];
    animTime = 0;
    mapRect = { left: 0, top: 0, width: 1280, height: 720, scale: 1 };
    onStateBound;
    onRouteVfxBound;
    onProvinceVfxBound;
    onNeighborVfxBound;
    onResizeBound;
    constructor() {
      super({ key: "TableScene" });
    }
    setManager(manager) {
      this.manager = manager;
    }
    preload() {
      this.load.image("treaty_map", "assets/backgrounds/treaty_table_map.png");
      this.load.image("token_university", "assets/sprites/token_university.png");
      this.load.image("token_clinic", "assets/sprites/token_clinic.png");
      this.load.image("token_archive", "assets/sprites/token_archive.png");
      this.load.image("token_rail_hub", "assets/sprites/token_rail_hub.png");
      this.load.image("token_diplomat_seal", "assets/sprites/token_diplomat_seal.png");
    }
    create() {
      this.hitZones = [];
      this.labelObjects = [];
      this.tokenSprites = [];
      this.ripples = [];
      this.disputeSeal = null;
      this.bandungBanner = null;
      this.bgImage = this.add.image(0, 0, "treaty_map").setOrigin(0.5, 0.5).setDepth(0);
      this.mapGraphics = this.add.graphics().setDepth(5);
      this.dynamicLayer = this.add.container(0, 0).setDepth(10);
      this.onStateBound = (snap) => {
        this.snapshot = snap;
        this.rebuildInteractiveObjects();
      };
      this.onRouteVfxBound = (routeId) => {
        const r = this.snapshot?.routes.find((rt) => rt.id === routeId);
        if (!r || !this.snapshot) return;
        const a = this.snapshot.provinces.find((p) => p.id === r.from);
        const b = this.snapshot.provinces.find((p) => p.id === r.to);
        if (a && b) {
          this.spawnRipple((a.nx + b.nx) / 2, (a.ny + b.ny) / 2, 15188071);
        }
      };
      this.onProvinceVfxBound = (provId) => {
        const p = this.snapshot?.provinces.find((pr) => pr.id === provId);
        if (p) this.spawnRipple(p.nx, p.ny, 15188071);
      };
      this.onNeighborVfxBound = (neighborId) => {
        const n = NEIGHBORS.find((nb) => nb.id === neighborId);
        if (n) this.spawnRipple(n.nx, n.ny, 7312482);
      };
      this.onResizeBound = () => {
        this.updateLayout();
        this.rebuildInteractiveObjects();
      };
      this.manager.on("state", this.onStateBound);
      this.manager.on("vfx:route", this.onRouteVfxBound);
      this.manager.on("vfx:province", this.onProvinceVfxBound);
      this.manager.on("vfx:neighbor", this.onNeighborVfxBound);
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        this.manager.off("state", this.onStateBound);
        this.manager.off("vfx:route", this.onRouteVfxBound);
        this.manager.off("vfx:province", this.onProvinceVfxBound);
        this.manager.off("vfx:neighbor", this.onNeighborVfxBound);
        this.scale.off("resize", this.onResizeBound);
      });
      this.snapshot = this.manager.getSnapshot();
      this.updateLayout();
      this.rebuildInteractiveObjects();
      this.manager.emit("scene-ready");
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.animTime += dt;
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].age += dt;
        if (this.ripples[i].age >= this.ripples[i].maxAge) {
          this.ripples.splice(i, 1);
        }
      }
      if (this.disputeSeal) {
        const pulse = 1 + Math.sin(this.animTime * 4.2) * 0.08;
        this.disputeSeal.setScale(this.getTokenScale(0.24) * pulse);
      }
      this.drawCartography();
    }
    stepSimulation(seconds) {
      this.animTime += seconds;
      this.drawCartography();
    }
    updateLayout() {
      const vw = this.scale.width;
      const vh = this.scale.height;
      const isPortrait = vh > vw;
      const topSafe = isPortrait ? 190 : vh < 460 ? 64 : 112;
      const bottomSafe = isPortrait ? 104 : vh < 460 ? 78 : 112;
      const usableH = Math.max(180, vh - topSafe - bottomSafe);
      const texW = 2048;
      const texH = 1024;
      const parchmentFitScale = Math.min(vw / (texW * 0.72), usableH / (texH * 0.76));
      const coverScale = Math.max(vw / texW, vh / texH);
      const scale = isPortrait ? parchmentFitScale : Math.min(coverScale * 1.05, Math.max(parchmentFitScale, coverScale * 0.85));
      const drawW = texW * scale;
      const drawH = texH * scale;
      const centerX = vw * 0.5;
      const centerY = topSafe + usableH * 0.5;
      this.bgImage.setPosition(centerX, centerY).setDisplaySize(drawW, drawH);
      this.mapRect = {
        left: centerX - drawW * 0.5,
        top: centerY - drawH * 0.5,
        width: drawW,
        height: drawH,
        scale
      };
    }
    toScreen(nx, ny) {
      return {
        x: this.mapRect.left + nx * this.mapRect.width,
        y: this.mapRect.top + ny * this.mapRect.height
      };
    }
    getTokenScale(baseFactor) {
      return Math.max(0.14, Math.min(0.32, this.mapRect.scale * baseFactor * 1.45));
    }
    spawnRipple(nx, ny, color) {
      this.ripples.push({ nx, ny, age: 0, maxAge: 0.9, color });
    }
    rebuildInteractiveObjects() {
      if (!this.snapshot) return;
      for (const z of this.hitZones) z.destroy();
      for (const o of this.labelObjects) o.destroy();
      for (const s of this.tokenSprites) s.destroy();
      if (this.bandungBanner) {
        this.bandungBanner.destroy();
        this.bandungBanner = null;
      }
      this.hitZones = [];
      this.labelObjects = [];
      this.tokenSprites = [];
      this.disputeSeal = null;
      this.dynamicLayer.removeAll(false);
      const snap = this.snapshot;
      for (const route of snap.routes) {
        const from = snap.provinces.find((p) => p.id === route.from);
        const to = snap.provinces.find((p) => p.id === route.to);
        if (!from || !to) continue;
        const p1 = this.toScreen(from.nx, from.ny);
        const p2 = this.toScreen(to.nx, to.ny);
        const mx = (p1.x + p2.x) * 0.5;
        const my = (p1.y + p2.y) * 0.5;
        const zone = this.add.zone(mx, my, 68, 46).setInteractive({ useHandCursor: true }).setDepth(14);
        zone.on("pointerdown", () => {
          this.manager.handleRouteClick(route.id);
        });
        this.hitZones.push(zone);
        if (route.status === "colonial_export" || snap.selectedCardId === "domestic_rail") {
          const badgeText = route.status === "colonial_export" ? "EXPORT RAIL" : route.status === "unbuilt" ? "+ BUILD RAIL" : "DOMESTIC";
          const bgCol = route.status === "colonial_export" ? "#993f29" : route.status === "unbuilt" ? "#182b3e" : "#4f6d45";
          const label = this.add.text(mx, my, badgeText, {
            fontFamily: "AtlasSerif, Georgia, serif",
            fontSize: "11px",
            fontStyle: "bold",
            color: "#fff9ef",
            backgroundColor: bgCol,
            padding: { x: 5, y: 2 }
          }).setOrigin(0.5, 0.5).setDepth(13);
          this.labelObjects.push(label);
        }
      }
      for (const prov of snap.provinces) {
        const pos = this.toScreen(prov.nx, prov.ny);
        const zone = this.add.zone(pos.x, pos.y, 76, 76).setInteractive({ useHandCursor: true }).setDepth(16);
        zone.on("pointerdown", () => {
          this.manager.handleProvinceClick(prov.id);
        });
        this.hitZones.push(zone);
        const nameTxt = this.add.text(pos.x, pos.y + 24, prov.name, {
          fontFamily: "AtlasSerif, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#182b3e",
          backgroundColor: "rgba(244, 236, 216, 0.92)",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5, 0).setDepth(15);
        this.labelObjects.push(nameTxt);
        const tokenMap = {
          university: "token_university",
          clinic: "token_clinic",
          archive: "token_archive",
          rail_hub: "token_rail_hub"
        };
        const offsets = [
          { dx: -26, dy: -22 },
          { dx: 26, dy: -22 },
          { dx: -28, dy: 4 },
          { dx: 28, dy: 4 }
        ];
        prov.buildings.forEach((bType, idx) => {
          const off = offsets[idx % offsets.length];
          const spr = this.add.image(pos.x + off.dx, pos.y + off.dy, tokenMap[bType]).setScale(this.getTokenScale(0.22)).setDepth(14);
          this.tokenSprites.push(spr);
        });
        if (prov.hasBorderDispute) {
          const seal = this.add.image(pos.x + 34, pos.y - 24, "token_diplomat_seal").setScale(this.getTokenScale(0.24)).setDepth(17);
          this.disputeSeal = seal;
          this.tokenSprites.push(seal);
          const disputeTag = this.add.text(pos.x + 34, pos.y - 50, "BORDER DISPUTE", {
            fontFamily: "AtlasSerif, Georgia, serif",
            fontSize: "10.5px",
            fontStyle: "bold",
            color: "#fff9ef",
            backgroundColor: "#c2593f",
            padding: { x: 5, y: 2 }
          }).setOrigin(0.5, 0.5).setDepth(18);
          this.labelObjects.push(disputeTag);
        }
      }
      for (const neighbor of NEIGHBORS) {
        const pos = this.toScreen(neighbor.nx, neighbor.ny);
        const seal = this.add.image(pos.x, pos.y, "token_diplomat_seal").setScale(this.getTokenScale(0.18)).setAlpha(0.92).setDepth(12);
        this.tokenSprites.push(seal);
        const nLabel = this.add.text(pos.x, pos.y + 20, `${neighbor.name}
(Barter)`, {
          fontFamily: "AtlasSerif, Georgia, serif",
          fontSize: "11px",
          fontStyle: "bold",
          align: "center",
          color: "#f4ecd8",
          backgroundColor: "rgba(24, 43, 62, 0.88)",
          padding: { x: 6, y: 3 }
        }).setOrigin(0.5, 0).setDepth(13);
        this.labelObjects.push(nLabel);
        const zone = this.add.zone(pos.x, pos.y + 8, 96, 66).setInteractive({ useHandCursor: true }).setDepth(15);
        zone.on("pointerdown", () => {
          this.manager.handleNeighborClick(neighbor.id);
        });
        this.hitZones.push(zone);
      }
      if (snap.isBandungYear && snap.screen === "playing") {
        const topCenter = this.toScreen(0.5, 0.16);
        const bannerBg = this.add.rectangle(0, 0, 320, 34, 10043177, 0.94).setStrokeStyle(2, 15188071);
        const bannerTxt = this.add.text(0, 0, "\u2605 1955 BANDUNG NON-ALIGNED SUMMIT \u2605", {
          fontFamily: "AtlasSerif, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#f4ecd8"
        }).setOrigin(0.5, 0.5);
        this.bandungBanner = this.add.container(topCenter.x, topCenter.y, [bannerBg, bannerTxt]).setDepth(19);
      }
    }
    drawCartography() {
      this.mapGraphics.clear();
      if (!this.snapshot) return;
      const snap = this.snapshot;
      const borderPts = [
        this.toScreen(0.32, 0.19),
        this.toScreen(0.46, 0.21),
        this.toScreen(0.58, 0.19),
        this.toScreen(0.7, 0.22)
      ];
      const hasDispute = snap.provinces.some((p) => p.hasBorderDispute);
      this.mapGraphics.lineStyle(
        3,
        hasDispute ? 12736831 : 5205317,
        hasDispute ? 0.72 + Math.sin(this.animTime * 4) * 0.2 : 0.65
      );
      for (let i = 0; i < borderPts.length - 1; i++) {
        this.drawDashedLine(borderPts[i].x, borderPts[i].y, borderPts[i + 1].x, borderPts[i + 1].y, 10, 7);
      }
      for (const route of snap.routes) {
        const from = snap.provinces.find((p) => p.id === route.from);
        const to = snap.provinces.find((p) => p.id === route.to);
        if (!from || !to) continue;
        const p1 = this.toScreen(from.nx, from.ny);
        const p2 = this.toScreen(to.nx, to.ny);
        const highlightTarget = snap.selectedCardId === "domestic_rail" && route.status !== "domestic";
        if (route.status === "colonial_export") {
          if (highlightTarget) {
            this.mapGraphics.lineStyle(11, 15188071, 0.45 + Math.sin(this.animTime * 6) * 0.2);
            this.mapGraphics.lineBetween(p1.x, p1.y, p2.x, p2.y);
          }
          this.mapGraphics.lineStyle(4.5, 12075822, 0.92);
          this.drawDashedLine(p1.x, p1.y, p2.x, p2.y, 12, 8);
          const t = this.animTime * 0.45 % 1;
          const bx = import_phaser.default.Math.Linear(p1.x, p2.x, t);
          const by = import_phaser.default.Math.Linear(p1.y, p2.y, t);
          this.mapGraphics.fillStyle(12736831, 0.95);
          this.mapGraphics.fillCircle(bx, by, 5);
        } else if (route.status === "unbuilt") {
          if (highlightTarget) {
            this.mapGraphics.lineStyle(9, 15188071, 0.4 + Math.sin(this.animTime * 6) * 0.2);
            this.mapGraphics.lineBetween(p1.x, p1.y, p2.x, p2.y);
          }
          this.mapGraphics.lineStyle(2.5, 1583934, 0.42);
          this.drawDashedLine(p1.x, p1.y, p2.x, p2.y, 5, 7);
        } else {
          this.mapGraphics.lineStyle(7, 1583934, 0.85);
          this.mapGraphics.lineBetween(p1.x, p1.y, p2.x, p2.y);
          this.mapGraphics.lineStyle(3.2, 15188071, 0.96);
          this.mapGraphics.lineBetween(p1.x, p1.y, p2.x, p2.y);
          const t = this.animTime * 0.32 % 1;
          const bx = import_phaser.default.Math.Linear(p1.x, p2.x, t);
          const by = import_phaser.default.Math.Linear(p1.y, p2.y, t);
          this.mapGraphics.fillStyle(5205317, 1);
          this.mapGraphics.fillCircle(bx, by, 5.5);
          this.mapGraphics.lineStyle(1.5, 16051416, 1);
          this.mapGraphics.strokeCircle(bx, by, 5.5);
        }
      }
      const wantsProvinceTarget = snap.selectedCardId === "build_university" || snap.selectedCardId === "build_clinic" || snap.selectedCardId === "fund_archive";
      for (const prov of snap.provinces) {
        const pos = this.toScreen(prov.nx, prov.ny);
        if (wantsProvinceTarget) {
          const pulseR = 23 + Math.sin(this.animTime * 6) * 4;
          this.mapGraphics.lineStyle(3, 15188071, 0.85);
          this.mapGraphics.strokeCircle(pos.x, pos.y, pulseR);
        }
        if (snap.selectedProvinceId === prov.id) {
          this.mapGraphics.lineStyle(3.5, 12736831, 0.95);
          this.mapGraphics.strokeCircle(pos.x, pos.y, 22);
        }
        this.mapGraphics.fillStyle(1583934, 0.92);
        this.mapGraphics.fillCircle(pos.x, pos.y, 15);
        this.mapGraphics.lineStyle(2.5, 15188071, 1);
        this.mapGraphics.strokeCircle(pos.x, pos.y, 15);
        this.mapGraphics.fillStyle(16051416, 1);
        this.mapGraphics.fillCircle(pos.x, pos.y, 6);
      }
      for (const rip of this.ripples) {
        const pos = this.toScreen(rip.nx, rip.ny);
        const progress = rip.age / rip.maxAge;
        const radius = 14 + progress * 64;
        const alpha = (1 - progress) * 0.9;
        this.mapGraphics.lineStyle(4 * (1 - progress) + 1, rip.color, alpha);
        this.mapGraphics.strokeCircle(pos.x, pos.y, radius);
      }
    }
    drawDashedLine(x1, y1, x2, y2, dashLen, gapLen) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist <= 1e-3) return;
      const step = dashLen + gapLen;
      for (let d = 0; d < dist; d += step) {
        const t0 = d / dist;
        const t1 = Math.min(1, (d + dashLen) / dist);
        this.mapGraphics.lineBetween(
          x1 + dx * t0,
          y1 + dy * t0,
          x1 + dx * t1,
          y1 + dy * t1
        );
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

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

  // src/state/GameManager.ts
  var SAVE_KEY = "bandung_treaty_save_v1";
  var BEST_SCORE_KEY = "bandung_treaty_best_score";
  var GameManager = class extends eventemitter3_default {
    audio;
    screen = "title";
    turn = 0;
    treasury = 65;
    diplomacy = 30;
    skilledCorps = 4;
    civicBondsTurns = 0;
    education = 22;
    health = 22;
    culture = 24;
    sovereignty = 28;
    actionsTakenThisTurn = 0;
    selectedCardId = null;
    selectedProvinceId = null;
    provinces = createInitialProvinces();
    routes = createInitialRoutes();
    seenConcepts = /* @__PURE__ */ new Set();
    tutorialActive = true;
    tutorialStep = 0;
    activeModal = null;
    queuedModal = null;
    toast = null;
    toastTimer = null;
    outcome = "none";
    outcomeSummary = "";
    barterUsedThisTurn = false;
    hasSavedRun = false;
    bestScore = 0;
    audioLoaded = false;
    audioUnlocked = false;
    stopAutoSave = null;
    constructor() {
      super();
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "bandung_treaty_muted",
        defaultSfxMinGapMs: 50
      });
    }
    async initPersistence() {
      try {
        const saved = await loadState(SAVE_KEY, null);
        this.hasSavedRun = Boolean(
          saved && typeof saved === "object" && Number.isFinite(saved.turn) && saved.turn < TIMELINE_YEARS.length
        );
        const best = await loadState(BEST_SCORE_KEY, 0);
        this.bestScore = Number.isFinite(best) ? best : 0;
      } catch {
        this.hasSavedRun = false;
      }
      this.stopAutoSave = registerAutoSave(
        () => {
          if (this.screen === "playing") {
            return {
              [SAVE_KEY]: this.buildSavePayload(),
              [BEST_SCORE_KEY]: Math.max(this.bestScore, this.computeScore())
            };
          }
          return {
            [BEST_SCORE_KEY]: Math.max(this.bestScore, this.computeScore())
          };
        },
        { intervalMs: 12e3 }
      );
      this.emitState();
    }
    async unlockAndStartAudio() {
      if (!this.audioUnlocked) {
        this.audioUnlocked = true;
        try {
          await this.audio.unlock();
        } catch {
        }
      }
      if (!this.audioLoaded) {
        this.audioLoaded = true;
        try {
          await this.audio.load({
            bgm: "assets/audio/bandung_theme.mp3",
            stamp: "assets/audio/sfx_stamp.wav",
            paper: "assets/audio/sfx_paper.wav",
            build: "assets/audio/sfx_build.wav",
            milestone: "assets/audio/sfx_milestone.wav",
            summit: "assets/audio/sfx_summit.wav",
            alert: "assets/audio/sfx_alert.wav"
          });
        } catch {
        }
      }
      try {
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      } catch {
      }
    }
    playSfx(key) {
      try {
        this.audio.playSfx(key);
      } catch {
      }
    }
    toggleMute() {
      this.audio.toggleMute();
      this.emitState();
    }
    canContinueSavedRun() {
      return this.hasSavedRun;
    }
    getBestScore() {
      return this.bestScore;
    }
    startNewGame(withTutorial = true) {
      this.unlockAndStartAudio();
      this.playSfx("stamp");
      this.screen = "playing";
      this.turn = 0;
      this.treasury = 65;
      this.diplomacy = 30;
      this.skilledCorps = 4;
      this.civicBondsTurns = 0;
      this.education = 22;
      this.health = 22;
      this.culture = 24;
      this.sovereignty = 28;
      this.actionsTakenThisTurn = 0;
      this.selectedCardId = null;
      this.selectedProvinceId = null;
      this.provinces = createInitialProvinces();
      this.routes = createInitialRoutes();
      this.seenConcepts = /* @__PURE__ */ new Set();
      this.tutorialActive = withTutorial;
      this.tutorialStep = 0;
      this.activeModal = null;
      this.queuedModal = null;
      this.outcome = "none";
      this.outcomeSummary = "";
      this.barterUsedThisTurn = false;
      this.hasSavedRun = false;
      deleteState(SAVE_KEY).catch(() => {
      });
      this.showToast("1945: Welcome to the Treaty Table! Chart an independent path.");
      this.emitState();
    }
    async continueSavedGame() {
      this.unlockAndStartAudio();
      const raw = await loadState(SAVE_KEY, null);
      if (!raw || typeof raw !== "object") {
        this.startNewGame(true);
        return;
      }
      this.playSfx("paper");
      this.screen = "playing";
      this.turn = Number.isFinite(raw.turn) ? Math.max(0, Math.min(TIMELINE_YEARS.length - 1, raw.turn)) : 0;
      this.treasury = Number.isFinite(raw.treasury) ? raw.treasury : 65;
      this.diplomacy = Number.isFinite(raw.diplomacy) ? raw.diplomacy : 30;
      this.skilledCorps = Number.isFinite(raw.skilledCorps) ? raw.skilledCorps : 4;
      this.civicBondsTurns = Number.isFinite(raw.civicBondsTurns) ? raw.civicBondsTurns : 0;
      this.education = Number.isFinite(raw.education) ? raw.education : 22;
      this.health = Number.isFinite(raw.health) ? raw.health : 22;
      this.culture = Number.isFinite(raw.culture) ? raw.culture : 24;
      this.sovereignty = Number.isFinite(raw.sovereignty) ? raw.sovereignty : 28;
      this.provinces = Array.isArray(raw.provinces) && raw.provinces.length === 6 ? raw.provinces : createInitialProvinces();
      this.routes = Array.isArray(raw.routes) && raw.routes.length === 6 ? raw.routes : createInitialRoutes();
      this.seenConcepts = new Set(
        Array.isArray(raw.seenConcepts) ? raw.seenConcepts : []
      );
      this.tutorialActive = Boolean(raw.tutorialActive);
      this.tutorialStep = Number.isFinite(raw.tutorialStep) ? raw.tutorialStep : 0;
      this.barterUsedThisTurn = Boolean(raw.barterUsedThisTurn);
      this.selectedCardId = null;
      this.selectedProvinceId = null;
      this.activeModal = null;
      this.queuedModal = null;
      this.outcome = "none";
      this.showToast(`Resumed diplomatic session in ${this.getYear()}.`);
      this.emitState();
    }
    getYear() {
      return TIMELINE_YEARS[Math.min(this.turn, TIMELINE_YEARS.length - 1)];
    }
    computeScore() {
      const domesticCount = this.routes.filter((r) => r.status === "domestic").length;
      const buildingCount = this.provinces.reduce((sum, p) => sum + p.buildings.length, 0);
      return Math.round(
        (this.education + this.health + this.culture + this.sovereignty) * 2 + domesticCount * 25 + buildingCount * 15 + this.skilledCorps * 8
      );
    }
    getSnapshot() {
      const year = this.getYear();
      return {
        screen: this.screen,
        turn: this.turn,
        maxTurns: TIMELINE_YEARS.length,
        year,
        eraLabel: ERA_LABELS[year] ?? "Nation Building",
        treasury: this.treasury,
        diplomacy: this.diplomacy,
        skilledCorps: this.skilledCorps,
        civicBondsTurns: this.civicBondsTurns,
        education: this.education,
        health: this.health,
        culture: this.culture,
        sovereignty: this.sovereignty,
        score: this.computeScore(),
        actionsTakenThisTurn: this.actionsTakenThisTurn,
        selectedCardId: this.selectedCardId,
        selectedProvinceId: this.selectedProvinceId,
        provinces: this.provinces.map((p) => ({ ...p, buildings: [...p.buildings] })),
        routes: this.routes.map((r) => ({ ...r })),
        seenConcepts: Array.from(this.seenConcepts),
        tutorialActive: this.tutorialActive,
        tutorialStep: this.tutorialStep,
        activeModal: this.activeModal,
        toast: this.toast,
        outcome: this.outcome,
        outcomeSummary: this.outcomeSummary,
        barterUsedThisTurn: this.barterUsedThisTurn,
        isBandungYear: year === 1955,
        muted: this.audio.isMuted()
      };
    }
    skipTutorial() {
      this.tutorialActive = false;
      this.playSfx("paper");
      this.emitState();
    }
    openGlossary() {
      this.playSfx("paper");
      this.activeModal = { kind: "glossary" };
      this.emitState();
    }
    dismissModal() {
      this.playSfx("paper");
      if (this.queuedModal) {
        this.activeModal = this.queuedModal;
        this.queuedModal = null;
      } else {
        this.activeModal = null;
      }
      this.emitState();
    }
    cancelSelection() {
      this.selectedCardId = null;
      this.selectedProvinceId = null;
      this.emitState();
    }
    selectActionCard(cardId) {
      if (this.screen !== "playing" || this.activeModal) return;
      this.unlockAndStartAudio();
      const card = ACTION_CARDS.find((c) => c.id === cardId);
      if (!card) return;
      if (this.treasury < card.treasuryCost || this.diplomacy < card.diplomacyCost) {
        this.playSfx("alert");
        this.showToast(`Need ${card.costLabel} for ${card.title}.`);
        return;
      }
      if (card.id === "bilateral_barter" && this.barterUsedThisTurn) {
        this.playSfx("alert");
        this.showToast("Bilateral Barter already completed this turn.");
        return;
      }
      if (card.id === "regional_arbitration") {
        const hasDispute = this.provinces.some((p) => p.hasBorderDispute);
        if (!hasDispute) {
          this.playSfx("alert");
          this.showToast("All inherited border disputes are already peacefully settled!");
          return;
        }
        this.openArbitrationModal();
        return;
      }
      if (card.id === "bilateral_barter") {
        this.openBarterModal(NEIGHBORS[0].id);
        return;
      }
      if (card.id === "civic_bonds") {
        this.enactCivicBonds();
        return;
      }
      this.playSfx("paper");
      if (this.selectedCardId === cardId) {
        this.selectedCardId = null;
      } else {
        this.selectedCardId = cardId;
        if (this.tutorialActive && this.tutorialStep === 0 && cardId === "domestic_rail") {
          this.tutorialStep = 1;
        }
        if (card.conceptId) {
          this.triggerConceptIfNew(card.conceptId);
        }
      }
      this.emitState();
    }
    handleRouteClick(routeId) {
      if (this.screen !== "playing" || this.activeModal) return;
      this.unlockAndStartAudio();
      const route = this.routes.find((r) => r.id === routeId);
      if (!route) return;
      if (route.status === "domestic") {
        this.showToast(`${route.label} is already a thriving Domestic Rail corridor.`);
        return;
      }
      const railCard = ACTION_CARDS.find((c) => c.id === "domestic_rail");
      if (this.treasury < railCard.treasuryCost) {
        this.playSfx("alert");
        this.showToast(`Need ${railCard.treasuryCost} Treasury to upgrade ${route.label}.`);
        return;
      }
      const wasColonial = route.status === "colonial_export";
      this.treasury -= railCard.treasuryCost;
      route.status = "domestic";
      this.actionsTakenThisTurn += 1;
      this.selectedCardId = null;
      const targetProv = this.provinces.find((p) => p.id === route.to);
      if (targetProv && !targetProv.buildings.includes("rail_hub")) {
        targetProv.buildings.push("rail_hub");
      }
      this.applyDelta({
        sovereignty: wasColonial ? 12 : 9,
        treasury: 0,
        diplomacy: 3
      });
      this.playSfx("build");
      this.emit("vfx:route", route.id);
      this.showToast(
        wasColonial ? `${route.label} converted from Colonial Export to Domestic Rail! (+12 Sovereignty)` : `${route.label} opened as a Domestic Rail corridor! (+9 Sovereignty)`
      );
      if (this.tutorialActive && this.tutorialStep <= 1) {
        this.tutorialStep = 2;
      }
      this.triggerConceptIfNew("export_economy");
      this.saveCheckpoint();
      this.emitState();
    }
    handleProvinceClick(provinceId) {
      if (this.screen !== "playing" || this.activeModal) return;
      this.unlockAndStartAudio();
      const prov = this.provinces.find((p) => p.id === provinceId);
      if (!prov) return;
      if (prov.hasBorderDispute && this.selectedCardId !== "build_university" && this.selectedCardId !== "build_clinic" && this.selectedCardId !== "fund_archive") {
        this.openArbitrationModal();
        return;
      }
      const cardId = this.selectedCardId;
      if (cardId === "build_university" || cardId === "build_clinic" || cardId === "fund_archive") {
        this.buildOnProvince(prov, cardId);
        return;
      }
      this.selectedProvinceId = this.selectedProvinceId === provinceId ? null : provinceId;
      this.playSfx("paper");
      const builtNames = prov.buildings.length > 0 ? prov.buildings.map((b) => this.formatBuildingName(b)).join(", ") : "No civic institutions yet";
      this.showToast(`${prov.name} (${prov.subtitle}): ${builtNames}. Select a card below to build.`);
      this.emitState();
    }
    handleNeighborClick(neighborId) {
      if (this.screen !== "playing" || this.activeModal) return;
      this.unlockAndStartAudio();
      if (this.barterUsedThisTurn) {
        this.playSfx("alert");
        this.showToast("You already completed a Bilateral Barter pact this turn.");
        return;
      }
      this.openBarterModal(neighborId);
    }
    executeBarterOffer(neighborId, offerId) {
      const neighbor = NEIGHBORS.find((n) => n.id === neighborId);
      const offer = neighbor?.offers.find((o) => o.id === offerId);
      if (!neighbor || !offer) return;
      if (this.diplomacy < offer.diplomacyCost) {
        this.playSfx("alert");
        this.showToast(`Need ${offer.diplomacyCost} Diplomacy for this barter pact.`);
        return;
      }
      this.diplomacy -= offer.diplomacyCost;
      this.barterUsedThisTurn = true;
      this.actionsTakenThisTurn += 1;
      this.applyDelta(offer.effects);
      this.activeModal = null;
      this.playSfx("stamp");
      this.emit("vfx:neighbor", neighbor.id);
      this.showToast(`${neighbor.name}: ${offer.title} signed!`);
      this.saveCheckpoint();
      this.emitState();
    }
    executeArbitrationChoice(choiceId) {
      const choice = ARBITRATION_CASES.find((c) => c.id === choiceId);
      if (!choice) return;
      const arbCard = ACTION_CARDS.find((c) => c.id === "regional_arbitration");
      if (this.diplomacy < arbCard.diplomacyCost) {
        this.playSfx("alert");
        this.showToast(`Need ${arbCard.diplomacyCost} Diplomacy for Regional Arbitration.`);
        return;
      }
      this.diplomacy -= arbCard.diplomacyCost;
      this.actionsTakenThisTurn += 1;
      this.applyDelta(choice.effects);
      for (const p of this.provinces) {
        if (p.hasBorderDispute) {
          p.hasBorderDispute = false;
          this.emit("vfx:province", p.id);
        }
      }
      this.activeModal = null;
      this.playSfx("milestone");
      this.showToast(choice.toastText);
      this.saveCheckpoint();
      this.emitState();
    }
    resolveEventChoice(choice) {
      if (choice.treasuryCost && this.treasury < choice.treasuryCost) {
        this.playSfx("alert");
        this.showToast(`Need ${choice.treasuryCost} Treasury for this option.`);
        return;
      }
      if (choice.diplomacyCost && this.diplomacy < choice.diplomacyCost) {
        this.playSfx("alert");
        this.showToast(`Need ${choice.diplomacyCost} Diplomacy for this option.`);
        return;
      }
      if (choice.treasuryCost) this.treasury -= choice.treasuryCost;
      if (choice.diplomacyCost) this.diplomacy -= choice.diplomacyCost;
      if (choice.activateCivicBonds) {
        this.civicBondsTurns = Math.max(this.civicBondsTurns, choice.activateCivicBonds);
      }
      if (choice.resolveBorderDispute) {
        for (const p of this.provinces) {
          p.hasBorderDispute = false;
        }
      }
      this.applyDelta(choice.effects);
      this.activeModal = null;
      this.playSfx("stamp");
      this.showToast(choice.toastText);
      this.checkEarlyLoss();
      this.saveCheckpoint();
      this.emitState();
    }
    advanceTurn() {
      if (this.screen !== "playing" || this.activeModal) return;
      this.unlockAndStartAudio();
      if (this.tutorialActive && this.tutorialStep >= 3) {
        this.tutorialActive = false;
      }
      if (this.turn >= TIMELINE_YEARS.length - 1) {
        this.finishGame();
        return;
      }
      this.turn += 1;
      this.actionsTakenThisTurn = 0;
      this.selectedCardId = null;
      this.barterUsedThisTurn = false;
      const domesticRoutes = this.routes.filter((r) => r.status === "domestic").length;
      const colonialRoutes = this.routes.filter((r) => r.status === "colonial_export").length;
      const universities = this.countBuilding("university");
      const clinics = this.countBuilding("clinic");
      const archives = this.countBuilding("archive");
      const treasuryGain = 16 + domesticRoutes * 7 - colonialRoutes * 3;
      const diplomacyGain = 8 + archives * 2 + (this.getYear() >= 1955 ? 4 : 0);
      const eduGain = universities * 3;
      const healthGain = clinics * 3;
      const cultureGain = archives * 3;
      const sovDelta = colonialRoutes > 0 ? -2 : 3;
      let brainDrainNote = "";
      if (this.civicBondsTurns > 0) {
        this.civicBondsTurns -= 1;
      } else if (this.skilledCorps > 2 && this.turn >= 2) {
        this.skilledCorps = Math.max(1, this.skilledCorps - 1);
        brainDrainNote = " \u2022 1 specialist left abroad (issue Civic Bonds to retain!)";
      }
      this.applyDelta({
        treasury: Math.max(8, treasuryGain),
        diplomacy: diplomacyGain,
        education: eduGain,
        health: healthGain,
        culture: cultureGain,
        sovereignty: sovDelta
      });
      const newYear = this.getYear();
      if (newYear === 1955) {
        this.playSfx("summit");
      } else {
        this.playSfx("stamp");
      }
      this.showToast(
        `Year ${newYear}: +${Math.max(8, treasuryGain)} Treasury, +${diplomacyGain} Diplomacy${brainDrainNote}`
      );
      if (this.checkEarlyLoss()) {
        this.emitState();
        return;
      }
      const scheduled = SCHEDULED_EVENTS[newYear];
      if (scheduled) {
        if (scheduled.conceptId && !this.seenConcepts.has(scheduled.conceptId)) {
          this.seenConcepts.add(scheduled.conceptId);
          this.activeModal = { kind: "concept", conceptId: scheduled.conceptId };
          this.queuedModal = { kind: "event", event: scheduled };
        } else {
          this.activeModal = { kind: "event", event: scheduled };
        }
      }
      this.saveCheckpoint();
      this.emitState();
    }
    buildOnProvince(prov, cardId) {
      const card = ACTION_CARDS.find((c) => c.id === cardId);
      const buildingMap = {
        build_university: "university",
        build_clinic: "clinic",
        fund_archive: "archive"
      };
      const bType = buildingMap[cardId];
      if (prov.buildings.includes(bType)) {
        this.playSfx("alert");
        this.showToast(`${prov.name} already has a ${this.formatBuildingName(bType)}. Choose another province.`);
        return;
      }
      if (this.treasury < card.treasuryCost || this.diplomacy < card.diplomacyCost) {
        this.playSfx("alert");
        this.showToast(`Need ${card.costLabel} to build ${card.title}.`);
        return;
      }
      this.treasury -= card.treasuryCost;
      this.diplomacy -= card.diplomacyCost;
      prov.buildings.push(bType);
      this.actionsTakenThisTurn += 1;
      this.selectedCardId = null;
      this.selectedProvinceId = prov.id;
      if (bType === "university") {
        this.applyDelta({ education: 16, skilledCorps: 2 });
      } else if (bType === "clinic") {
        this.applyDelta({ health: 16, skilledCorps: 1 });
      } else if (bType === "archive") {
        this.applyDelta({ culture: 18, sovereignty: 6 });
      }
      this.playSfx("build");
      this.emit("vfx:province", prov.id);
      this.showToast(`${card.title} opened in ${prov.name}!`);
      if (this.tutorialActive && this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      if (card.conceptId) {
        this.triggerConceptIfNew(card.conceptId);
      }
      this.saveCheckpoint();
      this.emitState();
    }
    enactCivicBonds() {
      const card = ACTION_CARDS.find((c) => c.id === "civic_bonds");
      this.treasury -= card.treasuryCost;
      this.diplomacy -= card.diplomacyCost;
      this.civicBondsTurns = Math.min(6, this.civicBondsTurns + 3);
      this.actionsTakenThisTurn += 1;
      this.applyDelta({ skilledCorps: 2, education: 8, health: 8 });
      this.playSfx("milestone");
      this.showToast("Civic Service Bonds issued! Skilled Corps protected for 3 turns.");
      this.triggerConceptIfNew("civic_service_bonds");
      this.saveCheckpoint();
      this.emitState();
    }
    openBarterModal(neighborId) {
      this.playSfx("paper");
      const modal = { kind: "barter", neighborId };
      if (!this.seenConcepts.has("bilateral_barter")) {
        this.seenConcepts.add("bilateral_barter");
        this.activeModal = { kind: "concept", conceptId: "bilateral_barter" };
        this.queuedModal = modal;
      } else {
        this.activeModal = modal;
      }
      this.emitState();
    }
    openArbitrationModal() {
      this.playSfx("paper");
      const modal = { kind: "arbitration" };
      if (!this.seenConcepts.has("regional_arbitration")) {
        this.seenConcepts.add("regional_arbitration");
        this.activeModal = { kind: "concept", conceptId: "regional_arbitration" };
        this.queuedModal = modal;
      } else {
        this.activeModal = modal;
      }
      this.emitState();
    }
    triggerConceptIfNew(conceptId) {
      if (this.seenConcepts.has(conceptId)) return;
      this.seenConcepts.add(conceptId);
      if (!this.activeModal) {
        this.activeModal = { kind: "concept", conceptId };
      }
    }
    applyDelta(delta) {
      const prevReached = this.countReachedMilestones();
      if (delta.treasury) this.treasury = Math.max(0, this.treasury + delta.treasury);
      if (delta.diplomacy) this.diplomacy = Math.max(0, this.diplomacy + delta.diplomacy);
      if (delta.skilledCorps) this.skilledCorps = Math.max(0, this.skilledCorps + delta.skilledCorps);
      if (delta.education) this.education = this.clampMeter(this.education + delta.education);
      if (delta.health) this.health = this.clampMeter(this.health + delta.health);
      if (delta.culture) this.culture = this.clampMeter(this.culture + delta.culture);
      if (delta.sovereignty) this.sovereignty = this.clampMeter(this.sovereignty + delta.sovereignty);
      if (this.countReachedMilestones() > prevReached) {
        this.playSfx("milestone");
      }
    }
    countReachedMilestones() {
      let n = 0;
      if (this.education >= MILESTONE_TARGET) n++;
      if (this.health >= MILESTONE_TARGET) n++;
      if (this.culture >= MILESTONE_TARGET) n++;
      if (this.sovereignty >= MILESTONE_TARGET) n++;
      return n;
    }
    checkEarlyLoss() {
      if (this.sovereignty <= 0) {
        this.screen = "gameover";
        this.outcome = "dependency";
        this.outcomeSummary = "Sovereignty fell to zero under external pressure and colonial export drain. Try converting export railways early and upholding the Ten Principles of Bandung!";
        this.activeModal = null;
        this.playSfx("alert");
        deleteState(SAVE_KEY).catch(() => {
        });
        return true;
      }
      return false;
    }
    finishGame() {
      this.screen = "gameover";
      this.activeModal = null;
      const avg = (this.education + this.health + this.culture + this.sovereignty) / 4;
      const reached = this.countReachedMilestones();
      if (reached === 4) {
        this.outcome = "renaissance";
        this.outcomeSummary = "Non-Aligned Renaissance! Between 1945 and 1975, your republic transformed colonial export tracks into thriving domestic infrastructure, hit every Education, Health, Culture, and Sovereignty milestone, and led the Bandung spirit with dignity.";
        this.playSfx("summit");
      } else if (avg >= 60 && this.sovereignty >= 55) {
        this.outcome = "independent";
        this.outcomeSummary = "Independent Republic Established! Your nation preserved its sovereignty and built lasting universities, clinics, and archives. Play again to reach 75+ across all four pillars!";
        this.playSfx("milestone");
      } else {
        this.outcome = "dependency";
        this.outcomeSummary = "Economic Strain by 1975. Your newly independent nation survived, but unfinished domestic rails and underfunded public institutions left key milestones short of 75. Try investing earlier in domestic rail and bilateral barter!";
        this.playSfx("alert");
      }
      const finalScore = this.computeScore();
      if (finalScore > this.bestScore) {
        this.bestScore = finalScore;
        saveState(BEST_SCORE_KEY, this.bestScore).catch(() => {
        });
      }
      deleteState(SAVE_KEY).catch(() => {
      });
      this.hasSavedRun = false;
      this.emitState();
    }
    countBuilding(type) {
      return this.provinces.reduce(
        (sum, p) => sum + (p.buildings.includes(type) ? 1 : 0),
        0
      );
    }
    formatBuildingName(type) {
      switch (type) {
        case "university":
          return "Public University";
        case "clinic":
          return "Health Clinic";
        case "archive":
          return "National Archive";
        case "rail_hub":
          return "Domestic Rail Hub";
      }
    }
    clampMeter(v) {
      return Math.max(0, Math.min(100, Math.round(v)));
    }
    showToast(msg) {
      this.toast = msg;
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toast = null;
        this.emitState();
      }, 4400);
    }
    buildSavePayload() {
      return {
        schemaVersion: 1,
        turn: this.turn,
        treasury: this.treasury,
        diplomacy: this.diplomacy,
        skilledCorps: this.skilledCorps,
        civicBondsTurns: this.civicBondsTurns,
        education: this.education,
        health: this.health,
        culture: this.culture,
        sovereignty: this.sovereignty,
        provinces: this.provinces,
        routes: this.routes,
        seenConcepts: Array.from(this.seenConcepts),
        tutorialActive: this.tutorialActive,
        tutorialStep: this.tutorialStep,
        barterUsedThisTurn: this.barterUsedThisTurn
      };
    }
    saveCheckpoint() {
      if (this.screen !== "playing") return;
      this.hasSavedRun = true;
      saveState(SAVE_KEY, this.buildSavePayload()).catch(() => {
      });
    }
    emitState() {
      this.emit("state", this.getSnapshot());
    }
    getTutorialStep() {
      return TUTORIAL_STEPS[Math.min(this.tutorialStep, TUTORIAL_STEPS.length - 1)];
    }
    getConcept(id) {
      return CONCEPTS[id];
    }
    dispose() {
      if (this.stopAutoSave) {
        this.stopAutoSave();
        this.stopAutoSave = null;
      }
      this.audio.dispose();
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    root;
    manager;
    sceneReady = false;
    constructor(root, manager) {
      this.root = root;
      this.manager = manager;
      this.manager.on("state", (snap) => this.render(snap));
    }
    setSceneReady(ready) {
      this.sceneReady = ready;
      this.render(this.manager.getSnapshot());
    }
    render(snap) {
      if (snap.screen === "title") {
        this.renderTitle(snap);
        return;
      }
      if (snap.screen === "gameover") {
        this.renderGameOver(snap);
        return;
      }
      const tutorialStep = snap.tutorialActive ? this.manager.getTutorialStep() : null;
      const hasDispute = snap.provinces.some((p) => p.hasBorderDispute);
      const domesticCount = snap.routes.filter((r) => r.status === "domestic").length;
      let selectionPrompt = "";
      if (snap.selectedCardId === "domestic_rail") {
        selectionPrompt = "Tap any dashed red Export Rail or dotted blueprint line on the map to build Domestic Rail.";
      } else if (snap.selectedCardId === "build_university") {
        selectionPrompt = "Tap any Province circle on the map to build a Public University.";
      } else if (snap.selectedCardId === "build_clinic") {
        selectionPrompt = "Tap any Province circle on the map to build a Health Clinic.";
      } else if (snap.selectedCardId === "fund_archive") {
        selectionPrompt = "Tap any Province circle on the map to fund a National Archive & Museum.";
      }
      const cardsHtml = ACTION_CARDS.map((card) => {
        const canAfford = snap.treasury >= card.treasuryCost && snap.diplomacy >= card.diplomacyCost;
        const disabled = !canAfford || card.id === "bilateral_barter" && snap.barterUsedThisTurn || card.id === "regional_arbitration" && !hasDispute;
        const selected = snap.selectedCardId === card.id;
        const highlight = tutorialStep?.highlightCardId === card.id && !selected;
        return `
        <button
          class="action-card ${selected ? "selected" : ""} ${highlight ? "highlight-pulse" : ""}"
          data-action="card"
          data-card-id="${card.id}"
          ${disabled ? "disabled" : ""}
        >
          <div class="card-title">${card.title}</div>
          <div class="card-effect">${card.shortEffect}</div>
          <div class="card-cost">${card.costLabel}</div>
        </button>
      `;
      }).join("");
      this.root.innerHTML = `
      <div class="hud-top">
        <div class="hud-bar ${snap.isBandungYear ? "bandung-glow" : ""}">
          <div class="hud-era">
            <span class="year-badge">${snap.year}</span>
            <div class="era-text">
              <span class="era-name">${snap.eraLabel}</span>
              <span class="era-turn">Turn ${snap.turn + 1} / ${snap.maxTurns} \u2022 Domestic Rail ${domesticCount}/6</span>
            </div>
          </div>

          <div class="hud-resources">
            <span class="res-pill" title="National Treasury Funds">Treasury <strong>${snap.treasury}</strong></span>
            <span class="res-pill" title="Diplomatic Capital">Diplomacy <strong>${snap.diplomacy}</strong></span>
            <span class="res-pill ${snap.civicBondsTurns > 0 ? "bonded" : ""}" title="Doctors, Teachers & Engineers">
              Skilled Corps <strong>${snap.skilledCorps}</strong>${snap.civicBondsTurns > 0 ? ` (Bonded ${snap.civicBondsTurns}t)` : ""}
            </span>
          </div>

          <div class="hud-controls">
            <button class="btn btn-ghost btn-icon" data-action="glossary" title="Accessible K-12 History Glossary">Glossary</button>
            <button class="btn btn-ghost btn-icon" data-action="mute" title="Toggle Audio">${snap.muted ? "Unmute" : "Audio"}</button>
          </div>
        </div>

        <div class="milestone-strip">
          ${this.renderMilestone("Education", snap.education, "edu")}
          ${this.renderMilestone("Health", snap.health, "health")}
          ${this.renderMilestone("Culture", snap.culture, "culture")}
          ${this.renderMilestone("Sovereignty", snap.sovereignty, "sov")}
        </div>

        ${tutorialStep ? `
          <div class="guide-banner">
            <div class="guide-copy">
              <span class="guide-tag">${tutorialStep.tag}</span>
              ${tutorialStep.instruction}
            </div>
            <div class="guide-actions">
              <button class="btn btn-ghost" style="min-height:36px;padding:4px 10px;font-size:12.5px;" data-action="skip-tutorial">Skip</button>
            </div>
          </div>
        ` : ""}
      </div>

      <div class="hud-bottom">
        ${snap.toast && !selectionPrompt ? `<div class="toast-banner">${snap.toast}</div>` : ""}
        ${selectionPrompt ? `
          <div class="selection-hint">
            <span>${selectionPrompt}</span>
            <button class="btn btn-ghost" style="min-height:32px;padding:2px 10px;font-size:12px;" data-action="cancel-card">Cancel</button>
          </div>
        ` : ""}

        <div class="dock-row">
          <div class="action-cards">${cardsHtml}</div>
          <button class="btn advance-btn ${tutorialStep && tutorialStep.index === 3 ? "highlight-pulse" : ""}" data-action="advance">
            <span>${snap.turn >= snap.maxTurns - 1 ? "Finish 1975" : "Advance Year \u2192"}</span>
            <span class="adv-sub">${snap.turn >= snap.maxTurns - 1 ? "Final Report" : "Collect Income"}</span>
          </button>
        </div>
      </div>

      ${this.renderModal(snap)}
    `;
      this.bindHandlers(snap);
    }
    renderMilestone(label, value, cls) {
      const reached = value >= MILESTONE_TARGET;
      return `
      <div class="ms-card ${reached ? "reached" : ""}">
        <div class="ms-head">
          <span>${label}${reached ? " \u2713" : ""}</span>
          <span>${value} / ${MILESTONE_TARGET}</span>
        </div>
        <div class="ms-track">
          <div class="ms-fill ${cls}" style="width: ${value}%"></div>
          <div class="ms-target-tick" title="Target: 75"></div>
        </div>
      </div>
    `;
    }
    renderTitle(_snap) {
      const canContinue = this.manager.canContinueSavedRun();
      const best = this.manager.getBestScore();
      this.root.innerHTML = `
      <div class="title-overlay">
        <div class="title-plaque">
          <img class="title-seal" src="assets/sprites/token_diplomat_seal.png" alt="Bandung Diplomatic Seal" />
          <div class="title-eyebrow">World History \u2022 1945\u20131975</div>
          <h1 class="title-heading">Bandung Treaty Table</h1>
          <p class="title-subtitle">
            Step into the role of a post-colonial diplomat in Asia &amp; Africa. Redesign colonial export railways, invest in universities, clinics, and national archives, and champion Non-Alignment at the 1955 Bandung Conference.
          </p>
          <div class="title-pillars">
            <div class="title-pillar">
              <strong>Domestic Infrastructure</strong>
              Convert colonial export rail into thriving domestic networks.
            </div>
            <div class="title-pillar">
              <strong>Public Education &amp; Health</strong>
              Build universities, clinics, and retain talent with Civic Service Bonds.
            </div>
            <div class="title-pillar">
              <strong>1955 Bandung Diplomacy</strong>
              Navigate Cold War pressures and resolve borders via Regional Arbitration.
            </div>
            <div class="title-pillar">
              <strong>Barter &amp; Cultural Identity</strong>
              Conduct bilateral barter trade and fund National Archives &amp; Museums.
            </div>
          </div>
          <div class="title-actions">
            <button class="btn btn-primary" data-action="start-new" ${this.sceneReady ? "" : "disabled"}>
              ${this.sceneReady ? "Begin Treaty Session" : "Preparing Atlas\u2026"}
            </button>
            ${canContinue ? `<button class="btn btn-secondary" data-action="continue-run" ${this.sceneReady ? "" : "disabled"}>Continue Session</button>` : ""}
          </div>
          ${best > 0 ? `<p style="margin:12px 0 0;font-size:13px;color:var(--ink-muted);">Best Diplomatic Legacy Score: <strong>${best}</strong></p>` : ""}
        </div>
      </div>
    `;
      this.bindHandlers(_snap);
    }
    renderGameOver(snap) {
      const badge = snap.outcome === "renaissance" ? "\u2605 Non-Aligned Renaissance \u2605" : snap.outcome === "independent" ? "Independent Republic" : "Historical Reflection";
      this.root.innerHTML = `
      <div class="title-overlay">
        <div class="title-plaque">
          <img class="title-seal" src="assets/sprites/token_diplomat_seal.png" alt="Bandung Diplomatic Seal" />
          <div class="title-eyebrow">${badge} \u2022 ${snap.year}</div>
          <h1 class="title-heading">1975 Diplomatic Legacy</h1>
          <p class="title-subtitle">${snap.outcomeSummary}</p>
          <div class="title-pillars">
            <div class="title-pillar"><strong>Education Milestone</strong>${snap.education} / ${MILESTONE_TARGET}</div>
            <div class="title-pillar"><strong>Health Milestone</strong>${snap.health} / ${MILESTONE_TARGET}</div>
            <div class="title-pillar"><strong>Cultural Identity</strong>${snap.culture} / ${MILESTONE_TARGET}</div>
            <div class="title-pillar"><strong>Sovereignty</strong>${snap.sovereignty} / ${MILESTONE_TARGET}</div>
          </div>
          <p style="margin:0 0 14px;font-size:16px;font-weight:700;color:var(--navy);">
            Final Legacy Score: ${snap.score}
          </p>
          <div class="title-actions">
            <button class="btn btn-primary" data-action="start-new">New 1945 Treaty Session</button>
          </div>
        </div>
      </div>
    `;
      this.bindHandlers(snap);
    }
    renderModal(snap) {
      const modal = snap.activeModal;
      if (!modal) return "";
      if (modal.kind === "concept" && modal.conceptId) {
        const c = CONCEPTS[modal.conceptId];
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-eyebrow">Concept Guide \u2022 Plain English</div>
            <h2 class="modal-title">${c.title}</h2>
            <div class="concept-box">
              <strong>What It Means</strong>
              ${c.plainDefinition}
            </div>
            <div class="concept-box history">
              <strong>Real-World History (1945\u20131975)</strong>
              ${c.realWorldHistory}
            </div>
            <div class="concept-box tip">
              <strong>On the Treaty Table</strong>
              ${c.tableTip}
            </div>
            <div class="modal-footer">
              <button class="btn btn-primary" data-action="dismiss-modal">Got It \u2014 Continue</button>
            </div>
          </div>
        </div>
      `;
      }
      if (modal.kind === "event" && modal.event) {
        const ev = modal.event;
        const choicesHtml = ev.choices.map((ch, idx) => {
          const canAfford = (!ch.treasuryCost || snap.treasury >= ch.treasuryCost) && (!ch.diplomacyCost || snap.diplomacy >= ch.diplomacyCost);
          return `
            <button class="choice-btn" data-action="event-choice" data-choice-idx="${idx}" ${canAfford ? "" : "disabled"}>
              <div class="choice-title">${ch.title}</div>
              <div class="choice-desc">${ch.description}</div>
              <div class="choice-impact">${ch.impactLabel}</div>
            </button>
          `;
        }).join("");
        return `
        <div class="modal-backdrop">
          <div class="modal-card ${ev.isBandungSummit ? "bandung-modal" : ""}">
            <div class="modal-eyebrow ${ev.isBandungSummit ? "bandung" : ""}">${ev.eyebrow}</div>
            <h2 class="modal-title">${ev.title}</h2>
            <p class="modal-body">${ev.body}</p>
            <div class="choice-list">${choicesHtml}</div>
          </div>
        </div>
      `;
      }
      if (modal.kind === "barter") {
        const selectedNeighbor = NEIGHBORS.find((n) => n.id === modal.neighborId) ?? NEIGHBORS[0];
        const tabsHtml = NEIGHBORS.map(
          (n) => `
          <button
            class="btn ${n.id === selectedNeighbor.id ? "btn-secondary" : "btn-ghost"}"
            style="min-height:38px;padding:6px 10px;font-size:13px;"
            data-action="barter-tab"
            data-neighbor-id="${n.id}"
          >${n.name}</button>
        `
        ).join("");
        const offersHtml = selectedNeighbor.offers.map((o) => {
          const canAfford = snap.diplomacy >= o.diplomacyCost;
          return `
            <button
              class="choice-btn"
              data-action="barter-offer"
              data-neighbor-id="${selectedNeighbor.id}"
              data-offer-id="${o.id}"
              ${canAfford ? "" : "disabled"}
            >
              <div class="choice-title">${o.title}</div>
              <div class="choice-desc">${o.description}</div>
              <div class="choice-impact">Cost: ${o.diplomacyCost} Diplomacy \u2022 ${o.impactSummary}</div>
            </button>
          `;
        }).join("");
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-eyebrow">South\u2013South Cooperation \u2022 Bilateral Barter</div>
            <h2 class="modal-title">Bilateral Barter Trade Table</h2>
            <p class="modal-body">
              Swap domestic goods directly with a newly independent neighbor without foreign loans. Select a partner delegation:
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">${tabsHtml}</div>
            <div style="font-size:13px;color:var(--ink-muted);margin-bottom:6px;">
              <strong>${selectedNeighbor.name}</strong> (${selectedNeighbor.region}) \u2014 Known for: ${selectedNeighbor.exportGood}
            </div>
            <div class="choice-list">${offersHtml}</div>
            <div class="modal-footer">
              <button class="btn btn-ghost" data-action="dismiss-modal">Close</button>
            </div>
          </div>
        </div>
      `;
      }
      if (modal.kind === "arbitration") {
        const canAfford = snap.diplomacy >= 15;
        const casesHtml = ARBITRATION_CASES.map(
          (c) => `
          <button class="choice-btn" data-action="arb-choice" data-choice-id="${c.id}" ${canAfford ? "" : "disabled"}>
            <div class="choice-title">${c.title}</div>
            <div class="choice-desc">${c.description}</div>
            <div class="choice-impact">Cost: 15 Diplomacy \u2022 ${c.impactLabel}</div>
          </button>
        `
        ).join("");
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-eyebrow">Peaceful Diplomacy \u2022 Regional Arbitration</div>
            <h2 class="modal-title">Northern Frontier Border Arbitration</h2>
            <p class="modal-body">
              Colonial mapmakers drew a straight line through farms and river villages in the Northern Frontier. Choose a peaceful regional arbitration accord:
            </p>
            <div class="choice-list">${casesHtml}</div>
            <div class="modal-footer">
              <button class="btn btn-ghost" data-action="dismiss-modal">Later</button>
            </div>
          </div>
        </div>
      `;
      }
      if (modal.kind === "glossary") {
        const itemsHtml = Object.keys(CONCEPTS).map((id) => {
          const c = CONCEPTS[id];
          return `
            <div class="glossary-item">
              <h4>${c.title}</h4>
              <p><strong>Plain Meaning:</strong> ${c.plainDefinition}</p>
              <p style="color:var(--ink-muted);"><strong>History:</strong> ${c.realWorldHistory}</p>
            </div>
          `;
        }).join("");
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-eyebrow">K\u201312 Historical Reference</div>
            <h2 class="modal-title">Decolonization &amp; Bandung Glossary</h2>
            <div class="glossary-grid">${itemsHtml}</div>
            <div class="modal-footer">
              <button class="btn btn-primary" data-action="dismiss-modal">Return to Table</button>
            </div>
          </div>
        </div>
      `;
      }
      return "";
    }
    bindHandlers(snap) {
      this.root.querySelectorAll("[data-action]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          const action = el.dataset.action;
          if (action === "start-new") {
            this.manager.startNewGame(true);
          } else if (action === "continue-run") {
            this.manager.continueSavedGame();
          } else if (action === "card") {
            const cardId = el.dataset.cardId;
            if (cardId) this.manager.selectActionCard(cardId);
          } else if (action === "advance") {
            this.manager.advanceTurn();
          } else if (action === "cancel-card") {
            this.manager.cancelSelection();
          } else if (action === "glossary") {
            this.manager.openGlossary();
          } else if (action === "mute") {
            this.manager.toggleMute();
          } else if (action === "skip-tutorial") {
            this.manager.skipTutorial();
          } else if (action === "dismiss-modal") {
            this.manager.dismissModal();
          } else if (action === "event-choice") {
            const idx = Number(el.dataset.choiceIdx);
            const ch = snap.activeModal?.event?.choices[idx];
            if (ch) this.manager.resolveEventChoice(ch);
          } else if (action === "barter-tab") {
            const nid = el.dataset.neighborId;
            if (nid && snap.activeModal?.kind === "barter") {
              snap.activeModal.neighborId = nid;
              this.render(snap);
            }
          } else if (action === "barter-offer") {
            const nid = el.dataset.neighborId;
            const oid = el.dataset.offerId;
            if (nid && oid) this.manager.executeBarterOffer(nid, oid);
          } else if (action === "arb-choice") {
            const cid = el.dataset.choiceId;
            if (cid) this.manager.executeArbitrationChoice(cid);
          }
        });
      });
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const canvasHost = document.getElementById("canvas-host");
    const uiLayer = document.getElementById("ui-layer");
    if (!canvasHost || !uiLayer) return;
    const manager = new GameManager();
    const hud = new HudController(uiLayer, manager);
    const tableScene = new TableScene();
    tableScene.setManager(manager);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: canvasHost,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#14222f",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [tableScene]
    });
    const onFirstGesture = () => {
      manager.unlockAndStartAudio();
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    manager.once("scene-ready", () => {
      hud.setSceneReady(true);
    });
    await manager.initPersistence();
    window.addEventListener("keydown", (e) => {
      const snap = manager.getSnapshot();
      if (snap.screen !== "playing") return;
      if (e.key === "Escape") {
        if (snap.activeModal && snap.activeModal.kind !== "event") {
          manager.dismissModal();
        } else if (snap.selectedCardId) {
          manager.cancelSelection();
        }
      }
    });
    const syncWindowState = () => {
      const s = manager.getSnapshot();
      if (!window.game) return;
      window.game.state = {
        screen: s.screen,
        score: s.score,
        lives: s.sovereignty,
        year: s.year,
        turn: s.turn,
        treasury: s.treasury,
        diplomacy: s.diplomacy,
        education: s.education,
        health: s.health,
        culture: s.culture,
        sovereignty: s.sovereignty,
        tutorialActive: s.tutorialActive,
        activeModalKind: s.activeModal?.kind ?? null,
        player: { x: 0, y: 0 }
      };
    };
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 28,
        year: 1945,
        turn: 0,
        treasury: 65,
        diplomacy: 30,
        education: 22,
        health: 22,
        culture: 24,
        sovereignty: 28,
        tutorialActive: true,
        activeModalKind: null,
        player: { x: 0, y: 0 }
      },
      sim(seconds) {
        tableScene.stepSimulation(seconds);
        syncWindowState();
      },
      pause() {
        game.scene.pause("TableScene");
      },
      resume() {
        game.scene.resume("TableScene");
      },
      startGame() {
        manager.startNewGame(true);
      },
      advanceTurn() {
        manager.advanceTurn();
      },
      dismissModal() {
        manager.dismissModal();
      }
    };
    manager.on("state", syncWindowState);
    syncWindowState();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZQUnVoUy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL1RhYmxlU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvY29udGVudC50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3RhdGUvR2FtZU1hbmFnZXIudHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFRhYmxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UYWJsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVNYW5hZ2VyIH0gZnJvbSAnLi9zdGF0ZS9HYW1lTWFuYWdlcic7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gQ29udGludWUgaWYgZm9udCBBUEkgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IGNhbnZhc0hvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FudmFzLWhvc3QnKTtcbiAgY29uc3QgdWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpO1xuICBpZiAoIWNhbnZhc0hvc3QgfHwgIXVpTGF5ZXIpIHJldHVybjtcblxuICBjb25zdCBtYW5hZ2VyID0gbmV3IEdhbWVNYW5hZ2VyKCk7XG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHVpTGF5ZXIsIG1hbmFnZXIpO1xuICBjb25zdCB0YWJsZVNjZW5lID0gbmV3IFRhYmxlU2NlbmUoKTtcbiAgdGFibGVTY2VuZS5zZXRNYW5hZ2VyKG1hbmFnZXIpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY2FudmFzSG9zdCxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzE0MjIyZicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2VuZTogW3RhYmxlU2NlbmVdLFxuICB9KTtcblxuICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgdXNlciBwb2ludGVyL3RvdWNoIGdlc3R1cmVcbiAgY29uc3Qgb25GaXJzdEdlc3R1cmUgPSAoKSA9PiB7XG4gICAgbWFuYWdlci51bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25GaXJzdEdlc3R1cmUpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25GaXJzdEdlc3R1cmUpO1xuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkZpcnN0R2VzdHVyZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uRmlyc3RHZXN0dXJlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG5cbiAgLy8gV2ViR0wgY29udGV4dCBsb3NzIHNhZmV0eVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBtYW5hZ2VyLm9uY2UoJ3NjZW5lLXJlYWR5JywgKCkgPT4ge1xuICAgIGh1ZC5zZXRTY2VuZVJlYWR5KHRydWUpO1xuICB9KTtcblxuICBhd2FpdCBtYW5hZ2VyLmluaXRQZXJzaXN0ZW5jZSgpO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgYWNjZXNzaWJpbGl0eSAoRXNjYXBlIGNhbmNlbHMgc2VsZWN0aW9uL2Nsb3NlcyBtb2RhbCwgU3BhY2UvRW50ZXIgYWR2YW5jZXMgaWYgbm8gbW9kYWwpXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBjb25zdCBzbmFwID0gbWFuYWdlci5nZXRTbmFwc2hvdCgpO1xuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgaWYgKHNuYXAuYWN0aXZlTW9kYWwgJiYgc25hcC5hY3RpdmVNb2RhbC5raW5kICE9PSAnZXZlbnQnKSB7XG4gICAgICAgIG1hbmFnZXIuZGlzbWlzc01vZGFsKCk7XG4gICAgICB9IGVsc2UgaWYgKHNuYXAuc2VsZWN0ZWRDYXJkSWQpIHtcbiAgICAgICAgbWFuYWdlci5jYW5jZWxTZWxlY3Rpb24oKTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGYtaW5zcGVjdCAvIHBmLXBsYXl0ZXN0XG4gIGNvbnN0IHN5bmNXaW5kb3dTdGF0ZSA9ICgpID0+IHtcbiAgICBjb25zdCBzID0gbWFuYWdlci5nZXRTbmFwc2hvdCgpO1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogcy5zY3JlZW4sXG4gICAgICBzY29yZTogcy5zY29yZSxcbiAgICAgIGxpdmVzOiBzLnNvdmVyZWlnbnR5LFxuICAgICAgeWVhcjogcy55ZWFyLFxuICAgICAgdHVybjogcy50dXJuLFxuICAgICAgdHJlYXN1cnk6IHMudHJlYXN1cnksXG4gICAgICBkaXBsb21hY3k6IHMuZGlwbG9tYWN5LFxuICAgICAgZWR1Y2F0aW9uOiBzLmVkdWNhdGlvbixcbiAgICAgIGhlYWx0aDogcy5oZWFsdGgsXG4gICAgICBjdWx0dXJlOiBzLmN1bHR1cmUsXG4gICAgICBzb3ZlcmVpZ250eTogcy5zb3ZlcmVpZ250eSxcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiBzLnR1dG9yaWFsQWN0aXZlLFxuICAgICAgYWN0aXZlTW9kYWxLaW5kOiBzLmFjdGl2ZU1vZGFsPy5raW5kID8/IG51bGwsXG4gICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgIH07XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDI4LFxuICAgICAgeWVhcjogMTk0NSxcbiAgICAgIHR1cm46IDAsXG4gICAgICB0cmVhc3VyeTogNjUsXG4gICAgICBkaXBsb21hY3k6IDMwLFxuICAgICAgZWR1Y2F0aW9uOiAyMixcbiAgICAgIGhlYWx0aDogMjIsXG4gICAgICBjdWx0dXJlOiAyNCxcbiAgICAgIHNvdmVyZWlnbnR5OiAyOCxcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiB0cnVlLFxuICAgICAgYWN0aXZlTW9kYWxLaW5kOiBudWxsLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHRhYmxlU2NlbmUuc3RlcFNpbXVsYXRpb24oc2Vjb25kcyk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnVGFibGVTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZS5zY2VuZS5yZXN1bWUoJ1RhYmxlU2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIG1hbmFnZXIuc3RhcnROZXdHYW1lKHRydWUpO1xuICAgIH0sXG4gICAgYWR2YW5jZVR1cm4oKSB7XG4gICAgICBtYW5hZ2VyLmFkdmFuY2VUdXJuKCk7XG4gICAgfSxcbiAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICBtYW5hZ2VyLmRpc21pc3NNb2RhbCgpO1xuICAgIH0sXG4gIH07XG5cbiAgbWFuYWdlci5vbignc3RhdGUnLCBzeW5jV2luZG93U3RhdGUpO1xuICBzeW5jV2luZG93U3RhdGUoKTtcbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE5FSUdIQk9SUyB9IGZyb20gJy4uL2RhdGEvY29udGVudCc7XG5pbXBvcnQgeyBHYW1lTWFuYWdlciB9IGZyb20gJy4uL3N0YXRlL0dhbWVNYW5hZ2VyJztcbmltcG9ydCB7IEJ1aWxkaW5nVHlwZSwgR2FtZVN0YXRlU25hcHNob3QsIFByb3ZpbmNlLCBSYWlsUm91dGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBNYXBUcmFuc2Zvcm0ge1xuICBsZWZ0OiBudW1iZXI7XG4gIHRvcDogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJpcHBsZUVmZmVjdCB7XG4gIG54OiBudW1iZXI7XG4gIG55OiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRhYmxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIG1hbmFnZXIhOiBHYW1lTWFuYWdlcjtcbiAgcHJpdmF0ZSBzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG1hcEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGR5bmFtaWNMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaGl0Wm9uZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lW10gPSBbXTtcbiAgcHJpdmF0ZSBsYWJlbE9iamVjdHM6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXTtcbiAgcHJpdmF0ZSB0b2tlblNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgZGlzcHV0ZVNlYWw6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJhbmR1bmdCYW5uZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByaXBwbGVzOiBSaXBwbGVFZmZlY3RbXSA9IFtdO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBtYXBSZWN0OiBNYXBUcmFuc2Zvcm0gPSB7IGxlZnQ6IDAsIHRvcDogMCwgd2lkdGg6IDEyODAsIGhlaWdodDogNzIwLCBzY2FsZTogMSB9O1xuICBwcml2YXRlIG9uU3RhdGVCb3VuZCE6IChzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJvdXRlVmZ4Qm91bmQhOiAocm91dGVJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUHJvdmluY2VWZnhCb3VuZCE6IChwcm92SWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbk5laWdoYm9yVmZ4Qm91bmQhOiAobmVpZ2hib3JJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQhOiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUYWJsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNYW5hZ2VyKG1hbmFnZXI6IEdhbWVNYW5hZ2VyKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyID0gbWFuYWdlcjtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJlYXR5X21hcCcsICdhc3NldHMvYmFja2dyb3VuZHMvdHJlYXR5X3RhYmxlX21hcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rva2VuX3VuaXZlcnNpdHknLCAnYXNzZXRzL3Nwcml0ZXMvdG9rZW5fdW5pdmVyc2l0eS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rva2VuX2NsaW5pYycsICdhc3NldHMvc3ByaXRlcy90b2tlbl9jbGluaWMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0b2tlbl9hcmNoaXZlJywgJ2Fzc2V0cy9zcHJpdGVzL3Rva2VuX2FyY2hpdmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0b2tlbl9yYWlsX2h1YicsICdhc3NldHMvc3ByaXRlcy90b2tlbl9yYWlsX2h1Yi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rva2VuX2RpcGxvbWF0X3NlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvdG9rZW5fZGlwbG9tYXRfc2VhbC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5oaXRab25lcyA9IFtdO1xuICAgIHRoaXMubGFiZWxPYmplY3RzID0gW107XG4gICAgdGhpcy50b2tlblNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmRpc3B1dGVTZWFsID0gbnVsbDtcbiAgICB0aGlzLmJhbmR1bmdCYW5uZXIgPSBudWxsO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RyZWF0eV9tYXAnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMubWFwR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuZHluYW1pY0xheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMub25TdGF0ZUJvdW5kID0gKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLnNuYXBzaG90ID0gc25hcDtcbiAgICAgIHRoaXMucmVidWlsZEludGVyYWN0aXZlT2JqZWN0cygpO1xuICAgIH07XG4gICAgdGhpcy5vblJvdXRlVmZ4Qm91bmQgPSAocm91dGVJZDogc3RyaW5nKSA9PiB7XG4gICAgICBjb25zdCByID0gdGhpcy5zbmFwc2hvdD8ucm91dGVzLmZpbmQoKHJ0KSA9PiBydC5pZCA9PT0gcm91dGVJZCk7XG4gICAgICBpZiAoIXIgfHwgIXRoaXMuc25hcHNob3QpIHJldHVybjtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnNuYXBzaG90LnByb3ZpbmNlcy5maW5kKChwKSA9PiBwLmlkID09PSByLmZyb20pO1xuICAgICAgY29uc3QgYiA9IHRoaXMuc25hcHNob3QucHJvdmluY2VzLmZpbmQoKHApID0+IHAuaWQgPT09IHIudG8pO1xuICAgICAgaWYgKGEgJiYgYikge1xuICAgICAgICB0aGlzLnNwYXduUmlwcGxlKChhLm54ICsgYi5ueCkgLyAyLCAoYS5ueSArIGIubnkpIC8gMiwgMHhlN2MwNjcpO1xuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5vblByb3ZpbmNlVmZ4Qm91bmQgPSAocHJvdklkOiBzdHJpbmcpID0+IHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNuYXBzaG90Py5wcm92aW5jZXMuZmluZCgocHIpID0+IHByLmlkID09PSBwcm92SWQpO1xuICAgICAgaWYgKHApIHRoaXMuc3Bhd25SaXBwbGUocC5ueCwgcC5ueSwgMHhlN2MwNjcpO1xuICAgIH07XG4gICAgdGhpcy5vbk5laWdoYm9yVmZ4Qm91bmQgPSAobmVpZ2hib3JJZDogc3RyaW5nKSA9PiB7XG4gICAgICBjb25zdCBuID0gTkVJR0hCT1JTLmZpbmQoKG5iKSA9PiBuYi5pZCA9PT0gbmVpZ2hib3JJZCk7XG4gICAgICBpZiAobikgdGhpcy5zcGF3blJpcHBsZShuLm54LCBuLm55LCAweDZmOTQ2Mik7XG4gICAgfTtcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZUxheW91dCgpO1xuICAgICAgdGhpcy5yZWJ1aWxkSW50ZXJhY3RpdmVPYmplY3RzKCk7XG4gICAgfTtcblxuICAgIHRoaXMubWFuYWdlci5vbignc3RhdGUnLCB0aGlzLm9uU3RhdGVCb3VuZCk7XG4gICAgdGhpcy5tYW5hZ2VyLm9uKCd2Zng6cm91dGUnLCB0aGlzLm9uUm91dGVWZnhCb3VuZCk7XG4gICAgdGhpcy5tYW5hZ2VyLm9uKCd2Zng6cHJvdmluY2UnLCB0aGlzLm9uUHJvdmluY2VWZnhCb3VuZCk7XG4gICAgdGhpcy5tYW5hZ2VyLm9uKCd2Zng6bmVpZ2hib3InLCB0aGlzLm9uTmVpZ2hib3JWZnhCb3VuZCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5tYW5hZ2VyLm9mZignc3RhdGUnLCB0aGlzLm9uU3RhdGVCb3VuZCk7XG4gICAgICB0aGlzLm1hbmFnZXIub2ZmKCd2Zng6cm91dGUnLCB0aGlzLm9uUm91dGVWZnhCb3VuZCk7XG4gICAgICB0aGlzLm1hbmFnZXIub2ZmKCd2Zng6cHJvdmluY2UnLCB0aGlzLm9uUHJvdmluY2VWZnhCb3VuZCk7XG4gICAgICB0aGlzLm1hbmFnZXIub2ZmKCd2Zng6bmVpZ2hib3InLCB0aGlzLm9uTmVpZ2hib3JWZnhCb3VuZCk7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc25hcHNob3QgPSB0aGlzLm1hbmFnZXIuZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLnVwZGF0ZUxheW91dCgpO1xuICAgIHRoaXMucmVidWlsZEludGVyYWN0aXZlT2JqZWN0cygpO1xuICAgIHRoaXMubWFuYWdlci5lbWl0KCdzY2VuZS1yZWFkeScpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5yaXBwbGVzW2ldLmFnZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLnJpcHBsZXNbaV0uYWdlID49IHRoaXMucmlwcGxlc1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5kaXNwdXRlU2VhbCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQuMikgKiAwLjA4O1xuICAgICAgdGhpcy5kaXNwdXRlU2VhbC5zZXRTY2FsZSh0aGlzLmdldFRva2VuU2NhbGUoMC4yNCkgKiBwdWxzZSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3Q2FydG9ncmFwaHkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IHNlY29uZHM7XG4gICAgdGhpcy5kcmF3Q2FydG9ncmFwaHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB2aCA+IHZ3O1xuXG4gICAgLy8gUmVzZXJ2ZSBjbGVhbiBicmVhdGhpbmcgcm9vbSBmb3IgdG9wIEhVRCBhbmQgYm90dG9tIGRvY2tcbiAgICBjb25zdCB0b3BTYWZlID0gaXNQb3J0cmFpdCA/IDE5MCA6IHZoIDwgNDYwID8gNjQgOiAxMTI7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzUG9ydHJhaXQgPyAxMDQgOiB2aCA8IDQ2MCA/IDc4IDogMTEyO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxODAsIHZoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBpbWFnZSBpcyAyMDQ4eDEwMjQgKDI6MSkuXG4gICAgLy8gT24gcG9ydHJhaXQsIGZpdCB0aGUgcGFyY2htZW50IG1hcCB3aWR0aCAoMC43MiBvZiB0ZXh0dXJlKSBjbGVhbmx5IGluc2lkZSB2dyBzbyBldmVyeSBwcm92aW5jZSBpcyB0YXBwYWJsZS5cbiAgICBjb25zdCB0ZXhXID0gMjA0ODtcbiAgICBjb25zdCB0ZXhIID0gMTAyNDtcbiAgICBjb25zdCBwYXJjaG1lbnRGaXRTY2FsZSA9IE1hdGgubWluKHZ3IC8gKHRleFcgKiAwLjcyKSwgdXNhYmxlSCAvICh0ZXhIICogMC43NikpO1xuICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBNYXRoLm1heCh2dyAvIHRleFcsIHZoIC8gdGV4SCk7XG4gICAgY29uc3Qgc2NhbGUgPSBpc1BvcnRyYWl0XG4gICAgICA/IHBhcmNobWVudEZpdFNjYWxlXG4gICAgICA6IE1hdGgubWluKGNvdmVyU2NhbGUgKiAxLjA1LCBNYXRoLm1heChwYXJjaG1lbnRGaXRTY2FsZSwgY292ZXJTY2FsZSAqIDAuODUpKTtcblxuICAgIGNvbnN0IGRyYXdXID0gdGV4VyAqIHNjYWxlO1xuICAgIGNvbnN0IGRyYXdIID0gdGV4SCAqIHNjYWxlO1xuICAgIGNvbnN0IGNlbnRlclggPSB2dyAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXJZID0gdG9wU2FmZSArIHVzYWJsZUggKiAwLjU7XG5cbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oY2VudGVyWCwgY2VudGVyWSkuc2V0RGlzcGxheVNpemUoZHJhd1csIGRyYXdIKTtcbiAgICB0aGlzLm1hcFJlY3QgPSB7XG4gICAgICBsZWZ0OiBjZW50ZXJYIC0gZHJhd1cgKiAwLjUsXG4gICAgICB0b3A6IGNlbnRlclkgLSBkcmF3SCAqIDAuNSxcbiAgICAgIHdpZHRoOiBkcmF3VyxcbiAgICAgIGhlaWdodDogZHJhd0gsXG4gICAgICBzY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB0b1NjcmVlbihueDogbnVtYmVyLCBueTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5tYXBSZWN0LmxlZnQgKyBueCAqIHRoaXMubWFwUmVjdC53aWR0aCxcbiAgICAgIHk6IHRoaXMubWFwUmVjdC50b3AgKyBueSAqIHRoaXMubWFwUmVjdC5oZWlnaHQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VG9rZW5TY2FsZShiYXNlRmFjdG9yOiBudW1iZXIpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLjE0LCBNYXRoLm1pbigwLjMyLCB0aGlzLm1hcFJlY3Quc2NhbGUgKiBiYXNlRmFjdG9yICogMS40NSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJpcHBsZShueDogbnVtYmVyLCBueTogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goeyBueCwgbnksIGFnZTogMCwgbWF4QWdlOiAwLjksIGNvbG9yIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkSW50ZXJhY3RpdmVPYmplY3RzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zbmFwc2hvdCkgcmV0dXJuO1xuXG4gICAgZm9yIChjb25zdCB6IG9mIHRoaXMuaGl0Wm9uZXMpIHouZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgbyBvZiB0aGlzLmxhYmVsT2JqZWN0cykgby5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMudG9rZW5TcHJpdGVzKSBzLmRlc3Ryb3koKTtcbiAgICBpZiAodGhpcy5iYW5kdW5nQmFubmVyKSB7XG4gICAgICB0aGlzLmJhbmR1bmdCYW5uZXIuZGVzdHJveSgpO1xuICAgICAgdGhpcy5iYW5kdW5nQmFubmVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5oaXRab25lcyA9IFtdO1xuICAgIHRoaXMubGFiZWxPYmplY3RzID0gW107XG4gICAgdGhpcy50b2tlblNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmRpc3B1dGVTZWFsID0gbnVsbDtcbiAgICB0aGlzLmR5bmFtaWNMYXllci5yZW1vdmVBbGwoZmFsc2UpO1xuXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc25hcHNob3Q7XG5cbiAgICAvLyAxLiBSb3V0ZSBjbGlja2FibGUgaGl0em9uZXMgKG1pZHBvaW50IG9mIGVhY2ggcmFpbCBsaW5lKVxuICAgIGZvciAoY29uc3Qgcm91dGUgb2Ygc25hcC5yb3V0ZXMpIHtcbiAgICAgIGNvbnN0IGZyb20gPSBzbmFwLnByb3ZpbmNlcy5maW5kKChwKSA9PiBwLmlkID09PSByb3V0ZS5mcm9tKTtcbiAgICAgIGNvbnN0IHRvID0gc25hcC5wcm92aW5jZXMuZmluZCgocCkgPT4gcC5pZCA9PT0gcm91dGUudG8pO1xuICAgICAgaWYgKCFmcm9tIHx8ICF0bykgY29udGludWU7XG4gICAgICBjb25zdCBwMSA9IHRoaXMudG9TY3JlZW4oZnJvbS5ueCwgZnJvbS5ueSk7XG4gICAgICBjb25zdCBwMiA9IHRoaXMudG9TY3JlZW4odG8ubngsIHRvLm55KTtcbiAgICAgIGNvbnN0IG14ID0gKHAxLnggKyBwMi54KSAqIDAuNTtcbiAgICAgIGNvbnN0IG15ID0gKHAxLnkgKyBwMi55KSAqIDAuNTtcblxuICAgICAgY29uc3Qgem9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKG14LCBteSwgNjgsIDQ2KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCgxNCk7XG4gICAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5tYW5hZ2VyLmhhbmRsZVJvdXRlQ2xpY2socm91dGUuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmhpdFpvbmVzLnB1c2goem9uZSk7XG5cbiAgICAgIC8vIFNtYWxsIHJvdXRlIHN0YXR1cyBiYWRnZSB3aGVuIERvbWVzdGljIFJhaWwgY2FyZCBpcyBzZWxlY3RlZCBvciBvbiBDb2xvbmlhbCBFeHBvcnQgbGluZXNcbiAgICAgIGlmIChyb3V0ZS5zdGF0dXMgPT09ICdjb2xvbmlhbF9leHBvcnQnIHx8IHNuYXAuc2VsZWN0ZWRDYXJkSWQgPT09ICdkb21lc3RpY19yYWlsJykge1xuICAgICAgICBjb25zdCBiYWRnZVRleHQgPVxuICAgICAgICAgIHJvdXRlLnN0YXR1cyA9PT0gJ2NvbG9uaWFsX2V4cG9ydCdcbiAgICAgICAgICAgID8gJ0VYUE9SVCBSQUlMJ1xuICAgICAgICAgICAgOiByb3V0ZS5zdGF0dXMgPT09ICd1bmJ1aWx0J1xuICAgICAgICAgICAgICA/ICcrIEJVSUxEIFJBSUwnXG4gICAgICAgICAgICAgIDogJ0RPTUVTVElDJztcbiAgICAgICAgY29uc3QgYmdDb2wgPVxuICAgICAgICAgIHJvdXRlLnN0YXR1cyA9PT0gJ2NvbG9uaWFsX2V4cG9ydCdcbiAgICAgICAgICAgID8gJyM5OTNmMjknXG4gICAgICAgICAgICA6IHJvdXRlLnN0YXR1cyA9PT0gJ3VuYnVpbHQnXG4gICAgICAgICAgICAgID8gJyMxODJiM2UnXG4gICAgICAgICAgICAgIDogJyM0ZjZkNDUnO1xuICAgICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQobXgsIG15LCBiYWRnZVRleHQsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdBdGxhc1NlcmlmLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZmY5ZWYnLFxuICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiBiZ0NvbCxcbiAgICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAuc2V0RGVwdGgoMTMpO1xuICAgICAgICB0aGlzLmxhYmVsT2JqZWN0cy5wdXNoKGxhYmVsKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBQcm92aW5jZSBub2RlcywgbGFiZWxzLCBhbmQgcGxhY2VkIGFyY2hpdGVjdHVyYWwgdG9rZW5zXG4gICAgZm9yIChjb25zdCBwcm92IG9mIHNuYXAucHJvdmluY2VzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnRvU2NyZWVuKHByb3YubngsIHByb3YubnkpO1xuXG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUocG9zLngsIHBvcy55LCA3NiwgNzYpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgICAgLnNldERlcHRoKDE2KTtcbiAgICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLm1hbmFnZXIuaGFuZGxlUHJvdmluY2VDbGljayhwcm92LmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5oaXRab25lcy5wdXNoKHpvbmUpO1xuXG4gICAgICAvLyBQcm92aW5jZSBuYW1lIHBsYXF1ZVxuICAgICAgY29uc3QgbmFtZVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHBvcy54LCBwb3MueSArIDI0LCBwcm92Lm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQXRsYXNTZXJpZiwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMTgyYjNlJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI0NCwgMjM2LCAyMTYsIDAuOTIpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgICB0aGlzLmxhYmVsT2JqZWN0cy5wdXNoKG5hbWVUeHQpO1xuXG4gICAgICAvLyBQbGFjZWQgYnVpbGRpbmcgdG9rZW5zIGFycmFuZ2VkIG5lYXRseSBhcm91bmQgdGhlIHByb3ZpbmNlIG5vZGVcbiAgICAgIGNvbnN0IHRva2VuTWFwOiBSZWNvcmQ8QnVpbGRpbmdUeXBlLCBzdHJpbmc+ID0ge1xuICAgICAgICB1bml2ZXJzaXR5OiAndG9rZW5fdW5pdmVyc2l0eScsXG4gICAgICAgIGNsaW5pYzogJ3Rva2VuX2NsaW5pYycsXG4gICAgICAgIGFyY2hpdmU6ICd0b2tlbl9hcmNoaXZlJyxcbiAgICAgICAgcmFpbF9odWI6ICd0b2tlbl9yYWlsX2h1YicsXG4gICAgICB9O1xuICAgICAgY29uc3Qgb2Zmc2V0cyA9IFtcbiAgICAgICAgeyBkeDogLTI2LCBkeTogLTIyIH0sXG4gICAgICAgIHsgZHg6IDI2LCBkeTogLTIyIH0sXG4gICAgICAgIHsgZHg6IC0yOCwgZHk6IDQgfSxcbiAgICAgICAgeyBkeDogMjgsIGR5OiA0IH0sXG4gICAgICBdO1xuICAgICAgcHJvdi5idWlsZGluZ3MuZm9yRWFjaCgoYlR5cGUsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBvZmYgPSBvZmZzZXRzW2lkeCAlIG9mZnNldHMubGVuZ3RoXTtcbiAgICAgICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UocG9zLnggKyBvZmYuZHgsIHBvcy55ICsgb2ZmLmR5LCB0b2tlbk1hcFtiVHlwZV0pXG4gICAgICAgICAgLnNldFNjYWxlKHRoaXMuZ2V0VG9rZW5TY2FsZSgwLjIyKSlcbiAgICAgICAgICAuc2V0RGVwdGgoMTQpO1xuICAgICAgICB0aGlzLnRva2VuU3ByaXRlcy5wdXNoKHNwcik7XG4gICAgICB9KTtcblxuICAgICAgLy8gQm9yZGVyIGRpc3B1dGUgc2VhbCBpbiBOb3J0aGVybiBGcm9udGllclxuICAgICAgaWYgKHByb3YuaGFzQm9yZGVyRGlzcHV0ZSkge1xuICAgICAgICBjb25zdCBzZWFsID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UocG9zLnggKyAzNCwgcG9zLnkgLSAyNCwgJ3Rva2VuX2RpcGxvbWF0X3NlYWwnKVxuICAgICAgICAgIC5zZXRTY2FsZSh0aGlzLmdldFRva2VuU2NhbGUoMC4yNCkpXG4gICAgICAgICAgLnNldERlcHRoKDE3KTtcbiAgICAgICAgdGhpcy5kaXNwdXRlU2VhbCA9IHNlYWw7XG4gICAgICAgIHRoaXMudG9rZW5TcHJpdGVzLnB1c2goc2VhbCk7XG5cbiAgICAgICAgY29uc3QgZGlzcHV0ZVRhZyA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQocG9zLnggKyAzNCwgcG9zLnkgLSA1MCwgJ0JPUkRFUiBESVNQVVRFJywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ0F0bGFzU2VyaWYsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMTAuNXB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmOWVmJyxcbiAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNjMjU5M2YnLFxuICAgICAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAgIC5zZXREZXB0aCgxOCk7XG4gICAgICAgIHRoaXMubGFiZWxPYmplY3RzLnB1c2goZGlzcHV0ZVRhZyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gTmVpZ2hib3IgZGVsZWdhdGlvbiBtZWRhbGxpb25zIChmb3IgQmlsYXRlcmFsIEJhcnRlcilcbiAgICBmb3IgKGNvbnN0IG5laWdoYm9yIG9mIE5FSUdIQk9SUykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy50b1NjcmVlbihuZWlnaGJvci5ueCwgbmVpZ2hib3IubnkpO1xuICAgICAgY29uc3Qgc2VhbCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShwb3MueCwgcG9zLnksICd0b2tlbl9kaXBsb21hdF9zZWFsJylcbiAgICAgICAgLnNldFNjYWxlKHRoaXMuZ2V0VG9rZW5TY2FsZSgwLjE4KSlcbiAgICAgICAgLnNldEFscGhhKDAuOTIpXG4gICAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgICB0aGlzLnRva2VuU3ByaXRlcy5wdXNoKHNlYWwpO1xuXG4gICAgICBjb25zdCBuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChwb3MueCwgcG9zLnkgKyAyMCwgYCR7bmVpZ2hib3IubmFtZX1cXG4oQmFydGVyKWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQXRsYXNTZXJpZiwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGNvbG9yOiAnI2Y0ZWNkOCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNCwgNDMsIDYyLCAwLjg4KScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAzIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgICAuc2V0RGVwdGgoMTMpO1xuICAgICAgdGhpcy5sYWJlbE9iamVjdHMucHVzaChuTGFiZWwpO1xuXG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUocG9zLngsIHBvcy55ICsgOCwgOTYsIDY2KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5tYW5hZ2VyLmhhbmRsZU5laWdoYm9yQ2xpY2sobmVpZ2hib3IuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmhpdFpvbmVzLnB1c2goem9uZSk7XG4gICAgfVxuXG4gICAgLy8gNC4gR2xvd2luZyAxOTU1IEJhbmR1bmcgQ29uZmVyZW5jZSBCYW5uZXIgb24gdGhlIG1hcCBkdXJpbmcgMTk1NVxuICAgIGlmIChzbmFwLmlzQmFuZHVuZ1llYXIgJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgdG9wQ2VudGVyID0gdGhpcy50b1NjcmVlbigwLjUsIDAuMTYpO1xuICAgICAgY29uc3QgYmFubmVyQmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDMyMCwgMzQsIDB4OTkzZjI5LCAwLjk0KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhlN2MwNjcpO1xuICAgICAgY29uc3QgYmFubmVyVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJ1x1MjYwNSAxOTU1IEJBTkRVTkcgTk9OLUFMSUdORUQgU1VNTUlUIFx1MjYwNScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQXRsYXNTZXJpZiwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZjRlY2Q4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICB0aGlzLmJhbmR1bmdCYW5uZXIgPSB0aGlzLmFkZFxuICAgICAgICAuY29udGFpbmVyKHRvcENlbnRlci54LCB0b3BDZW50ZXIueSwgW2Jhbm5lckJnLCBiYW5uZXJUeHRdKVxuICAgICAgICAuc2V0RGVwdGgoMTkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcnRvZ3JhcGh5KCk6IHZvaWQge1xuICAgIHRoaXMubWFwR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuc25hcHNob3QpIHJldHVybjtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zbmFwc2hvdDtcblxuICAgIC8vIDEuIERyYXcgaW5oZXJpdGVkIGNvbG9uaWFsIGJvcmRlciBsaW5lIGFsb25nIG5vcnRoZXJuIGZyb250aWVyXG4gICAgY29uc3QgYm9yZGVyUHRzID0gW1xuICAgICAgdGhpcy50b1NjcmVlbigwLjMyLCAwLjE5KSxcbiAgICAgIHRoaXMudG9TY3JlZW4oMC40NiwgMC4yMSksXG4gICAgICB0aGlzLnRvU2NyZWVuKDAuNTgsIDAuMTkpLFxuICAgICAgdGhpcy50b1NjcmVlbigwLjcwLCAwLjIyKSxcbiAgICBdO1xuICAgIGNvbnN0IGhhc0Rpc3B1dGUgPSBzbmFwLnByb3ZpbmNlcy5zb21lKChwKSA9PiBwLmhhc0JvcmRlckRpc3B1dGUpO1xuICAgIHRoaXMubWFwR3JhcGhpY3MubGluZVN0eWxlKFxuICAgICAgMyxcbiAgICAgIGhhc0Rpc3B1dGUgPyAweGMyNTkzZiA6IDB4NGY2ZDQ1LFxuICAgICAgaGFzRGlzcHV0ZSA/IDAuNzIgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNCkgKiAwLjIgOiAwLjY1XG4gICAgKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJvcmRlclB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoYm9yZGVyUHRzW2ldLngsIGJvcmRlclB0c1tpXS55LCBib3JkZXJQdHNbaSArIDFdLngsIGJvcmRlclB0c1tpICsgMV0ueSwgMTAsIDcpO1xuICAgIH1cblxuICAgIC8vIDIuIERyYXcgYWxsIHJhaWwgcm91dGVzIChDb2xvbmlhbCBFeHBvcnQgdnMgVW5idWlsdCB2cyBEb21lc3RpYylcbiAgICBmb3IgKGNvbnN0IHJvdXRlIG9mIHNuYXAucm91dGVzKSB7XG4gICAgICBjb25zdCBmcm9tID0gc25hcC5wcm92aW5jZXMuZmluZCgocCkgPT4gcC5pZCA9PT0gcm91dGUuZnJvbSk7XG4gICAgICBjb25zdCB0byA9IHNuYXAucHJvdmluY2VzLmZpbmQoKHApID0+IHAuaWQgPT09IHJvdXRlLnRvKTtcbiAgICAgIGlmICghZnJvbSB8fCAhdG8pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcDEgPSB0aGlzLnRvU2NyZWVuKGZyb20ubngsIGZyb20ubnkpO1xuICAgICAgY29uc3QgcDIgPSB0aGlzLnRvU2NyZWVuKHRvLm54LCB0by5ueSk7XG5cbiAgICAgIGNvbnN0IGhpZ2hsaWdodFRhcmdldCA9IHNuYXAuc2VsZWN0ZWRDYXJkSWQgPT09ICdkb21lc3RpY19yYWlsJyAmJiByb3V0ZS5zdGF0dXMgIT09ICdkb21lc3RpYyc7XG5cbiAgICAgIGlmIChyb3V0ZS5zdGF0dXMgPT09ICdjb2xvbmlhbF9leHBvcnQnKSB7XG4gICAgICAgIGlmIChoaWdobGlnaHRUYXJnZXQpIHtcbiAgICAgICAgICB0aGlzLm1hcEdyYXBoaWNzLmxpbmVTdHlsZSgxMSwgMHhlN2MwNjcsIDAuNDUgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNikgKiAwLjIpO1xuICAgICAgICAgIHRoaXMubWFwR3JhcGhpY3MubGluZUJldHdlZW4ocDEueCwgcDEueSwgcDIueCwgcDIueSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5tYXBHcmFwaGljcy5saW5lU3R5bGUoNC41LCAweGI4NDMyZSwgMC45Mik7XG4gICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUocDEueCwgcDEueSwgcDIueCwgcDIueSwgMTIsIDgpO1xuXG4gICAgICAgIC8vIEFuaW1hdGVkIGV4cG9ydCBkcmFpbiBiZWFkIG1vdmluZyB0b3dhcmQgaGFyYm9yXG4gICAgICAgIGNvbnN0IHQgPSAodGhpcy5hbmltVGltZSAqIDAuNDUpICUgMTtcbiAgICAgICAgY29uc3QgYnggPSBQaGFzZXIuTWF0aC5MaW5lYXIocDEueCwgcDIueCwgdCk7XG4gICAgICAgIGNvbnN0IGJ5ID0gUGhhc2VyLk1hdGguTGluZWFyKHAxLnksIHAyLnksIHQpO1xuICAgICAgICB0aGlzLm1hcEdyYXBoaWNzLmZpbGxTdHlsZSgweGMyNTkzZiwgMC45NSk7XG4gICAgICAgIHRoaXMubWFwR3JhcGhpY3MuZmlsbENpcmNsZShieCwgYnksIDUpO1xuICAgICAgfSBlbHNlIGlmIChyb3V0ZS5zdGF0dXMgPT09ICd1bmJ1aWx0Jykge1xuICAgICAgICBpZiAoaGlnaGxpZ2h0VGFyZ2V0KSB7XG4gICAgICAgICAgdGhpcy5tYXBHcmFwaGljcy5saW5lU3R5bGUoOSwgMHhlN2MwNjcsIDAuNCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA2KSAqIDAuMik7XG4gICAgICAgICAgdGhpcy5tYXBHcmFwaGljcy5saW5lQmV0d2VlbihwMS54LCBwMS55LCBwMi54LCBwMi55KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLm1hcEdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4MTgyYjNlLCAwLjQyKTtcbiAgICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShwMS54LCBwMS55LCBwMi54LCBwMi55LCA1LCA3KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIERvbWVzdGljIHVwZ3JhZGVkIHJhaWw6IGRlZXAgbmF2eSBzbGVlcGVyICsgZ2xvd2luZyBnb2xkIGNvcmUgKyBhbmltYXRlZCB0d28td2F5IHRyYWluIGJsaXBzXG4gICAgICAgIHRoaXMubWFwR3JhcGhpY3MubGluZVN0eWxlKDcsIDB4MTgyYjNlLCAwLjg1KTtcbiAgICAgICAgdGhpcy5tYXBHcmFwaGljcy5saW5lQmV0d2VlbihwMS54LCBwMS55LCBwMi54LCBwMi55KTtcbiAgICAgICAgdGhpcy5tYXBHcmFwaGljcy5saW5lU3R5bGUoMy4yLCAweGU3YzA2NywgMC45Nik7XG4gICAgICAgIHRoaXMubWFwR3JhcGhpY3MubGluZUJldHdlZW4ocDEueCwgcDEueSwgcDIueCwgcDIueSk7XG5cbiAgICAgICAgY29uc3QgdCA9ICh0aGlzLmFuaW1UaW1lICogMC4zMikgJSAxO1xuICAgICAgICBjb25zdCBieCA9IFBoYXNlci5NYXRoLkxpbmVhcihwMS54LCBwMi54LCB0KTtcbiAgICAgICAgY29uc3QgYnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocDEueSwgcDIueSwgdCk7XG4gICAgICAgIHRoaXMubWFwR3JhcGhpY3MuZmlsbFN0eWxlKDB4NGY2ZDQ1LCAxKTtcbiAgICAgICAgdGhpcy5tYXBHcmFwaGljcy5maWxsQ2lyY2xlKGJ4LCBieSwgNS41KTtcbiAgICAgICAgdGhpcy5tYXBHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweGY0ZWNkOCwgMSk7XG4gICAgICAgIHRoaXMubWFwR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGJ4LCBieSwgNS41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBEcmF3IFByb3ZpbmNlIGNpcmN1bGFyIG1lZGFsbGlvbnNcbiAgICBjb25zdCB3YW50c1Byb3ZpbmNlVGFyZ2V0ID1cbiAgICAgIHNuYXAuc2VsZWN0ZWRDYXJkSWQgPT09ICdidWlsZF91bml2ZXJzaXR5JyB8fFxuICAgICAgc25hcC5zZWxlY3RlZENhcmRJZCA9PT0gJ2J1aWxkX2NsaW5pYycgfHxcbiAgICAgIHNuYXAuc2VsZWN0ZWRDYXJkSWQgPT09ICdmdW5kX2FyY2hpdmUnO1xuXG4gICAgZm9yIChjb25zdCBwcm92IG9mIHNuYXAucHJvdmluY2VzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnRvU2NyZWVuKHByb3YubngsIHByb3YubnkpO1xuXG4gICAgICBpZiAod2FudHNQcm92aW5jZVRhcmdldCkge1xuICAgICAgICBjb25zdCBwdWxzZVIgPSAyMyArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA2KSAqIDQ7XG4gICAgICAgIHRoaXMubWFwR3JhcGhpY3MubGluZVN0eWxlKDMsIDB4ZTdjMDY3LCAwLjg1KTtcbiAgICAgICAgdGhpcy5tYXBHcmFwaGljcy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCBwdWxzZVIpO1xuICAgICAgfVxuXG4gICAgICBpZiAoc25hcC5zZWxlY3RlZFByb3ZpbmNlSWQgPT09IHByb3YuaWQpIHtcbiAgICAgICAgdGhpcy5tYXBHcmFwaGljcy5saW5lU3R5bGUoMy41LCAweGMyNTkzZiwgMC45NSk7XG4gICAgICAgIHRoaXMubWFwR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgMjIpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLm1hcEdyYXBoaWNzLmZpbGxTdHlsZSgweDE4MmIzZSwgMC45Mik7XG4gICAgICB0aGlzLm1hcEdyYXBoaWNzLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCAxNSk7XG4gICAgICB0aGlzLm1hcEdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4ZTdjMDY3LCAxKTtcbiAgICAgIHRoaXMubWFwR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgMTUpO1xuICAgICAgdGhpcy5tYXBHcmFwaGljcy5maWxsU3R5bGUoMHhmNGVjZDgsIDEpO1xuICAgICAgdGhpcy5tYXBHcmFwaGljcy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgNik7XG4gICAgfVxuXG4gICAgLy8gNC4gVGFjdGlsZSBzdGFtcC9yaXBwbGUgVkZYXG4gICAgZm9yIChjb25zdCByaXAgb2YgdGhpcy5yaXBwbGVzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnRvU2NyZWVuKHJpcC5ueCwgcmlwLm55KTtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gcmlwLmFnZSAvIHJpcC5tYXhBZ2U7XG4gICAgICBjb25zdCByYWRpdXMgPSAxNCArIHByb2dyZXNzICogNjQ7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcHJvZ3Jlc3MpICogMC45O1xuICAgICAgdGhpcy5tYXBHcmFwaGljcy5saW5lU3R5bGUoNCAqICgxIC0gcHJvZ3Jlc3MpICsgMSwgcmlwLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLm1hcEdyYXBoaWNzLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyLFxuICAgIGRhc2hMZW46IG51bWJlcixcbiAgICBnYXBMZW46IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBkeCA9IHgyIC0geDE7XG4gICAgY29uc3QgZHkgPSB5MiAtIHkxO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGRpc3QgPD0gMC4wMDEpIHJldHVybjtcbiAgICBjb25zdCBzdGVwID0gZGFzaExlbiArIGdhcExlbjtcbiAgICBmb3IgKGxldCBkID0gMDsgZCA8IGRpc3Q7IGQgKz0gc3RlcCkge1xuICAgICAgY29uc3QgdDAgPSBkIC8gZGlzdDtcbiAgICAgIGNvbnN0IHQxID0gTWF0aC5taW4oMSwgKGQgKyBkYXNoTGVuKSAvIGRpc3QpO1xuICAgICAgdGhpcy5tYXBHcmFwaGljcy5saW5lQmV0d2VlbihcbiAgICAgICAgeDEgKyBkeCAqIHQwLFxuICAgICAgICB5MSArIGR5ICogdDAsXG4gICAgICAgIHgxICsgZHggKiB0MSxcbiAgICAgICAgeTEgKyBkeSAqIHQxXG4gICAgICApO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEFjdGlvbkNhcmREZWYsXG4gIENvbmNlcHRFbnRyeSxcbiAgQ29uY2VwdElkLFxuICBEaXBsb21hdGljRXZlbnQsXG4gIEV2ZW50Q2hvaWNlLFxuICBOZWlnaGJvck5hdGlvbixcbiAgUHJvdmluY2UsXG4gIFJhaWxSb3V0ZSxcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUSU1FTElORV9ZRUFSUzogbnVtYmVyW10gPSBbXG4gIDE5NDUsIDE5NDcsIDE5NTAsIDE5NTIsIDE5NTUsIDE5NTgsIDE5NjEsIDE5NjQsIDE5NjcsIDE5NzAsIDE5NzMsIDE5NzUsXG5dO1xuXG5leHBvcnQgY29uc3QgRVJBX0xBQkVMUzogUmVjb3JkPG51bWJlciwgc3RyaW5nPiA9IHtcbiAgMTk0NTogJ0Rhd24gb2YgSW5kZXBlbmRlbmNlJyxcbiAgMTk0NzogJ0J1aWxkaW5nIFB1YmxpYyBJbnN0aXR1dGlvbnMnLFxuICAxOTUwOiAnUG9zdC1Db2xvbmlhbCBCb3JkZXJzJyxcbiAgMTk1MjogJ1JlZ2lvbmFsIFRyYWRlICYgSGVyaXRhZ2UnLFxuICAxOTU1OiAnXHUyNjA1IDE5NTUgQmFuZHVuZyBDb25mZXJlbmNlIFx1MjYwNScsXG4gIDE5NTg6ICdOb24tQWxpZ25lZCBTb2xpZGFyaXR5JyxcbiAgMTk2MTogJ0NvbGQgV2FyIENyb3Nzcm9hZHMnLFxuICAxOTY0OiAnRml2ZS1ZZWFyIEluZnJhc3RydWN0dXJlIFBsYW4nLFxuICAxOTY3OiAnQ2l2aWMgJiBTY2llbnRpZmljIEdyb3d0aCcsXG4gIDE5NzA6ICdSZWdpb25hbCBDb29wZXJhdGlvbiBDaGFydGVyJyxcbiAgMTk3MzogJ1NvdmVyZWlnbiBSZXNpbGllbmNlJyxcbiAgMTk3NTogJ0dlbmVyYXRpb24gb2YgSW5kZXBlbmRlbmNlJyxcbn07XG5cbmV4cG9ydCBjb25zdCBNSUxFU1RPTkVfVEFSR0VUID0gNzU7XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsUHJvdmluY2VzKCk6IFByb3ZpbmNlW10ge1xuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIGlkOiAnaGFyYm9yJyxcbiAgICAgIG5hbWU6ICdIYXJib3IgQ2FwaXRhbCcsXG4gICAgICBzdWJ0aXRsZTogJ0Zvcm1lciBDb2xvbmlhbCBQb3J0JyxcbiAgICAgIG54OiAwLjQ0LFxuICAgICAgbnk6IDAuNjAsXG4gICAgICBidWlsZGluZ3M6IFtdLFxuICAgICAgaGFzQm9yZGVyRGlzcHV0ZTogZmFsc2UsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2hpZ2hsYW5kcycsXG4gICAgICBuYW1lOiAnSGlnaGxhbmQgTWluZXMnLFxuICAgICAgc3VidGl0bGU6ICdNaW5lcmFsIEludGVyaW9yJyxcbiAgICAgIG54OiAwLjMwLFxuICAgICAgbnk6IDAuMzYsXG4gICAgICBidWlsZGluZ3M6IFtdLFxuICAgICAgaGFzQm9yZGVyRGlzcHV0ZTogZmFsc2UsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2RlbHRhJyxcbiAgICAgIG5hbWU6ICdEZWx0YSBGYXJtbGFuZHMnLFxuICAgICAgc3VidGl0bGU6ICdDZW50cmFsIFJpdmVyIEJhc2luJyxcbiAgICAgIG54OiAwLjQ3LFxuICAgICAgbnk6IDAuNDMsXG4gICAgICBidWlsZGluZ3M6IFtdLFxuICAgICAgaGFzQm9yZGVyRGlzcHV0ZTogZmFsc2UsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2Zyb250aWVyJyxcbiAgICAgIG5hbWU6ICdOb3J0aGVybiBGcm9udGllcicsXG4gICAgICBzdWJ0aXRsZTogJ0luaGVyaXRlZCBCb3JkZXIgWm9uZScsXG4gICAgICBueDogMC41NyxcbiAgICAgIG55OiAwLjMwLFxuICAgICAgYnVpbGRpbmdzOiBbXSxcbiAgICAgIGhhc0JvcmRlckRpc3B1dGU6IHRydWUsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3ZhbGxleScsXG4gICAgICBuYW1lOiAnRWFzdGVybiBWYWxsZXknLFxuICAgICAgc3VidGl0bGU6ICdBcnRpc2FuICYgRmFybSBQbGFpbnMnLFxuICAgICAgbng6IDAuNzAsXG4gICAgICBueTogMC4zOCxcbiAgICAgIGJ1aWxkaW5nczogW10sXG4gICAgICBoYXNCb3JkZXJEaXNwdXRlOiBmYWxzZSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnY29hc3QnLFxuICAgICAgbmFtZTogJ1NvdXRoZXJuIENvYXN0JyxcbiAgICAgIHN1YnRpdGxlOiAnTWFyaXRpbWUgSGVyaXRhZ2UgU2hvcmUnLFxuICAgICAgbng6IDAuNzEsXG4gICAgICBueTogMC43MSxcbiAgICAgIGJ1aWxkaW5nczogW10sXG4gICAgICBoYXNCb3JkZXJEaXNwdXRlOiBmYWxzZSxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFJvdXRlcygpOiBSYWlsUm91dGVbXSB7XG4gIHJldHVybiBbXG4gICAge1xuICAgICAgaWQ6ICdyb3V0ZV9oaWdobGFuZHNfaGFyYm9yJyxcbiAgICAgIGZyb206ICdoaWdobGFuZHMnLFxuICAgICAgdG86ICdoYXJib3InLFxuICAgICAgbGFiZWw6ICdIaWdobGFuZFx1MjAxM0hhcmJvciBMaW5lJyxcbiAgICAgIHN0YXR1czogJ2NvbG9uaWFsX2V4cG9ydCcsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3JvdXRlX2RlbHRhX2hhcmJvcicsXG4gICAgICBmcm9tOiAnZGVsdGEnLFxuICAgICAgdG86ICdoYXJib3InLFxuICAgICAgbGFiZWw6ICdEZWx0YVx1MjAxM0hhcmJvciBMaW5lJyxcbiAgICAgIHN0YXR1czogJ2NvbG9uaWFsX2V4cG9ydCcsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3JvdXRlX2hpZ2hsYW5kc19kZWx0YScsXG4gICAgICBmcm9tOiAnaGlnaGxhbmRzJyxcbiAgICAgIHRvOiAnZGVsdGEnLFxuICAgICAgbGFiZWw6ICdJbmxhbmQgSGlnaGxhbmQgQ29ycmlkb3InLFxuICAgICAgc3RhdHVzOiAndW5idWlsdCcsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3JvdXRlX2RlbHRhX3ZhbGxleScsXG4gICAgICBmcm9tOiAnZGVsdGEnLFxuICAgICAgdG86ICd2YWxsZXknLFxuICAgICAgbGFiZWw6ICdFYXN0ZXJuIFZhbGxleSBMaW5lJyxcbiAgICAgIHN0YXR1czogJ3VuYnVpbHQnLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdyb3V0ZV9mcm9udGllcl92YWxsZXknLFxuICAgICAgZnJvbTogJ2Zyb250aWVyJyxcbiAgICAgIHRvOiAndmFsbGV5JyxcbiAgICAgIGxhYmVsOiAnTm9ydGhlcm4gVW5pdHkgUmFpbHdheScsXG4gICAgICBzdGF0dXM6ICd1bmJ1aWx0JyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncm91dGVfaGFyYm9yX2NvYXN0JyxcbiAgICAgIGZyb206ICdoYXJib3InLFxuICAgICAgdG86ICdjb2FzdCcsXG4gICAgICBsYWJlbDogJ1NvdXRoZXJuIENvYXN0YWwgTGluaycsXG4gICAgICBzdGF0dXM6ICd1bmJ1aWx0JyxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgY29uc3QgTkVJR0hCT1JTOiBOZWlnaGJvck5hdGlvbltdID0gW1xuICB7XG4gICAgaWQ6ICdkZWNjYW4nLFxuICAgIG5hbWU6ICdEZWNjYW4gVW5pb24nLFxuICAgIHJlZ2lvbjogJ1NvdXRoIEFzaWEgUGFydG5lcicsXG4gICAgbng6IDAuMjIsXG4gICAgbnk6IDAuMTksXG4gICAgZXhwb3J0R29vZDogJ1RleHRib29rcyAmIFN0ZWVsIFJhaWwnLFxuICAgIG9mZmVyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2RlY2Nhbl9ib29rcycsXG4gICAgICAgIHRpdGxlOiAnQmFydGVyIEdyYWluIGZvciBVbml2ZXJzaXR5IFRleHRib29rcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU3dhcCBzdXJwbHVzIGRlbHRhIHJpY2UgZm9yIGVuZ2luZWVyaW5nIG1hbnVhbHMgYW5kIHNjaWVuY2UgbGFiIGVxdWlwbWVudC4nLFxuICAgICAgICBkaXBsb21hY3lDb3N0OiAxMCxcbiAgICAgICAgZWZmZWN0czogeyBlZHVjYXRpb246IDEyLCB0cmVhc3VyeTogOCwgc292ZXJlaWdudHk6IDQgfSxcbiAgICAgICAgaW1wYWN0U3VtbWFyeTogJysxMiBFZHVjYXRpb24sICs4IFRyZWFzdXJ5LCArNCBTb3ZlcmVpZ250eScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2RlY2Nhbl9zdGVlbCcsXG4gICAgICAgIHRpdGxlOiAnQmFydGVyIFRpbWJlciBmb3IgUmFpbHdheSBTdGVlbCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnRXhjaGFuZ2Ugc3VzdGFpbmFibHkgaGFydmVzdGVkIHRpbWJlciBmb3IgZG9tZXN0aWMgc3RlZWwgcmFpbHMgd2l0aG91dCBmb3JlaWduIGRlYnQuJyxcbiAgICAgICAgZGlwbG9tYWN5Q29zdDogMTAsXG4gICAgICAgIGVmZmVjdHM6IHsgdHJlYXN1cnk6IDIyLCBzb3ZlcmVpZ250eTogNiB9LFxuICAgICAgICBpbXBhY3RTdW1tYXJ5OiAnKzIyIFRyZWFzdXJ5LCArNiBTb3ZlcmVpZ250eScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ251c2FudGFyYScsXG4gICAgbmFtZTogJ051c2FudGFyYSBEZWxlZ2F0aW9uJyxcbiAgICByZWdpb246ICdTb3V0aGVhc3QgQXNpYSBcdTIwMjIgQmFuZHVuZyBIb3N0JyxcbiAgICBueDogMC43NyxcbiAgICBueTogMC4yMSxcbiAgICBleHBvcnRHb29kOiAnTWVkaWNhbCBIZXJicyAmIEFyY2hpdmFsIFBhcGVyJyxcbiAgICBvZmZlcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdudXNhbnRhcmFfbWVkcycsXG4gICAgICAgIHRpdGxlOiAnQmFydGVyIENvdHRvbiBmb3IgRXNzZW50aWFsIE1lZGljaW5lcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnVHJhZGUgbG9jYWwgdGV4dGlsZXMgZm9yIG1hbGFyaWEgdHJlYXRtZW50cyBhbmQgcnVyYWwgY2xpbmljIHN1cHBsaWVzLicsXG4gICAgICAgIGRpcGxvbWFjeUNvc3Q6IDEwLFxuICAgICAgICBlZmZlY3RzOiB7IGhlYWx0aDogMTQsIHNvdmVyZWlnbnR5OiA0IH0sXG4gICAgICAgIGltcGFjdFN1bW1hcnk6ICcrMTQgSGVhbHRoLCArNCBTb3ZlcmVpZ250eScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ251c2FudGFyYV9jdWx0dXJlJyxcbiAgICAgICAgdGl0bGU6ICdDdWx0dXJhbCBBcmNoaXZhbCBFeGNoYW5nZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU2hhcmUgaGlzdG9yaWFucywgZm9sayBtdXNpYyByZWNvcmRpbmdzLCBhbmQgbXVzZXVtIHByZXNlcnZhdGlvbiB0b29scy4nLFxuICAgICAgICBkaXBsb21hY3lDb3N0OiAxMCxcbiAgICAgICAgZWZmZWN0czogeyBjdWx0dXJlOiAxNCwgZGlwbG9tYWN5OiA2LCBzb3ZlcmVpZ250eTogNCB9LFxuICAgICAgICBpbXBhY3RTdW1tYXJ5OiAnKzE0IEN1bHR1cmUsICs2IERpcGxvbWFjeSwgKzQgU292ZXJlaWdudHknLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnb2xkY29hc3QnLFxuICAgIG5hbWU6ICdHb2xkIENvYXN0IENvbW1vbndlYWx0aCcsXG4gICAgcmVnaW9uOiAnV2VzdCBBZnJpY2EgUGFydG5lcicsXG4gICAgbng6IDAuMjIsXG4gICAgbnk6IDAuNzUsXG4gICAgZXhwb3J0R29vZDogJ0NvY29hICYgQ2l2aWMgRmVsbG93c2hpcHMnLFxuICAgIG9mZmVyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2dvbGRjb2FzdF9mZWxsb3dzJyxcbiAgICAgICAgdGl0bGU6ICdKb2ludCBFbmdpbmVlcmluZyAmIE1lZGljYWwgRmVsbG93c2hpcHMnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0NvLXRyYWluIGRvY3RvcnMgYW5kIGNpdmlsIGVuZ2luZWVycyB3aXRoIHNoYXJlZCBwdWJsaWMgc2VydmljZSBzY2hvbGFyc2hpcHMuJyxcbiAgICAgICAgZGlwbG9tYWN5Q29zdDogMTAsXG4gICAgICAgIGVmZmVjdHM6IHsgc2tpbGxlZENvcnBzOiAyLCBlZHVjYXRpb246IDgsIGhlYWx0aDogOCB9LFxuICAgICAgICBpbXBhY3RTdW1tYXJ5OiAnKzIgU2tpbGxlZCBDb3JwcywgKzggRWR1Y2F0aW9uLCArOCBIZWFsdGgnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnb2xkY29hc3RfdHJhZGUnLFxuICAgICAgICB0aXRsZTogJ1NvdXRoXHUyMDEzU291dGggTWFyaXRpbWUgQmFydGVyIFBhY3QnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1RyYWRlIHJlZmluZWQgbWluZXJhbHMgZGlyZWN0bHkgZm9yIGNvY29hIGFuZCBwb3J0IGVxdWlwbWVudC4nLFxuICAgICAgICBkaXBsb21hY3lDb3N0OiAxMCxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogMjAsIGRpcGxvbWFjeTogOCwgc292ZXJlaWdudHk6IDUgfSxcbiAgICAgICAgaW1wYWN0U3VtbWFyeTogJysyMCBUcmVhc3VyeSwgKzggRGlwbG9tYWN5LCArNSBTb3ZlcmVpZ250eScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQUNUSU9OX0NBUkRTOiBBY3Rpb25DYXJkRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2RvbWVzdGljX3JhaWwnLFxuICAgIHRpdGxlOiAnRG9tZXN0aWMgUmFpbCcsXG4gICAgc2hvcnRFZmZlY3Q6ICcrMTAgU292IFx1MjAyMiArSW5jb21lJyxcbiAgICBjb3N0TGFiZWw6ICcyMCBUcmVhc3VyeScsXG4gICAgdHJlYXN1cnlDb3N0OiAyMCxcbiAgICBkaXBsb21hY3lDb3N0OiAwLFxuICAgIG5lZWRzTWFwVGFyZ2V0OiAncm91dGUnLFxuICAgIGNvbmNlcHRJZDogJ2V4cG9ydF9lY29ub215JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnVpbGRfdW5pdmVyc2l0eScsXG4gICAgdGl0bGU6ICdQdWJsaWMgVW5pdmVyc2l0eScsXG4gICAgc2hvcnRFZmZlY3Q6ICcrMTYgRWR1IFx1MjAyMiArMiBDb3JwcycsXG4gICAgY29zdExhYmVsOiAnMjUgVHJlYXN1cnknLFxuICAgIHRyZWFzdXJ5Q29zdDogMjUsXG4gICAgZGlwbG9tYWN5Q29zdDogMCxcbiAgICBuZWVkc01hcFRhcmdldDogJ3Byb3ZpbmNlJyxcbiAgICBjb25jZXB0SWQ6ICdwdWJsaWNfaW5zdGl0dXRpb25zJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnVpbGRfY2xpbmljJyxcbiAgICB0aXRsZTogJ0hlYWx0aCBDbGluaWMnLFxuICAgIHNob3J0RWZmZWN0OiAnKzE2IEhlYWx0aCBcdTIwMjIgKzEgQ29ycHMnLFxuICAgIGNvc3RMYWJlbDogJzIwIFRyZWFzdXJ5JyxcbiAgICB0cmVhc3VyeUNvc3Q6IDIwLFxuICAgIGRpcGxvbWFjeUNvc3Q6IDAsXG4gICAgbmVlZHNNYXBUYXJnZXQ6ICdwcm92aW5jZScsXG4gICAgY29uY2VwdElkOiAncHVibGljX2luc3RpdHV0aW9ucycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Z1bmRfYXJjaGl2ZScsXG4gICAgdGl0bGU6ICdOYXRpb25hbCBBcmNoaXZlJyxcbiAgICBzaG9ydEVmZmVjdDogJysxOCBDdWx0dXJlIFx1MjAyMiArNiBTb3YnLFxuICAgIGNvc3RMYWJlbDogJzIwIFRyZWFzIFx1MjAyMiAxMCBEaXAnLFxuICAgIHRyZWFzdXJ5Q29zdDogMjAsXG4gICAgZGlwbG9tYWN5Q29zdDogMTAsXG4gICAgbmVlZHNNYXBUYXJnZXQ6ICdwcm92aW5jZScsXG4gICAgY29uY2VwdElkOiAnbmF0aW9uYWxfYXJjaGl2ZXMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaXZpY19ib25kcycsXG4gICAgdGl0bGU6ICdDaXZpYyBTZXJ2aWNlIEJvbmRzJyxcbiAgICBzaG9ydEVmZmVjdDogJ1N0b3BzIEJyYWluIERyYWluJyxcbiAgICBjb3N0TGFiZWw6ICcxNSBUcmVhcyBcdTIwMjIgNSBEaXAnLFxuICAgIHRyZWFzdXJ5Q29zdDogMTUsXG4gICAgZGlwbG9tYWN5Q29zdDogNSxcbiAgICBuZWVkc01hcFRhcmdldDogJ25vbmUnLFxuICAgIGNvbmNlcHRJZDogJ2NpdmljX3NlcnZpY2VfYm9uZHMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaWxhdGVyYWxfYmFydGVyJyxcbiAgICB0aXRsZTogJ0JpbGF0ZXJhbCBCYXJ0ZXInLFxuICAgIHNob3J0RWZmZWN0OiAnVHJhZGUgdy8gTmVpZ2hib3JzJyxcbiAgICBjb3N0TGFiZWw6ICcxMCBEaXBsb21hY3knLFxuICAgIHRyZWFzdXJ5Q29zdDogMCxcbiAgICBkaXBsb21hY3lDb3N0OiAxMCxcbiAgICBuZWVkc01hcFRhcmdldDogJ25vbmUnLFxuICAgIGNvbmNlcHRJZDogJ2JpbGF0ZXJhbF9iYXJ0ZXInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZWdpb25hbF9hcmJpdHJhdGlvbicsXG4gICAgdGl0bGU6ICdCb3JkZXIgQXJiaXRyYXRpb24nLFxuICAgIHNob3J0RWZmZWN0OiAnKzE4IFNvdiBcdTIwMjIgUGVhY2UnLFxuICAgIGNvc3RMYWJlbDogJzE1IERpcGxvbWFjeScsXG4gICAgdHJlYXN1cnlDb3N0OiAwLFxuICAgIGRpcGxvbWFjeUNvc3Q6IDE1LFxuICAgIG5lZWRzTWFwVGFyZ2V0OiAnbm9uZScsXG4gICAgY29uY2VwdElkOiAncmVnaW9uYWxfYXJiaXRyYXRpb24nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8Q29uY2VwdElkLCBDb25jZXB0RW50cnk+ID0ge1xuICBleHBvcnRfZWNvbm9teToge1xuICAgIGlkOiAnZXhwb3J0X2Vjb25vbXknLFxuICAgIHRpdGxlOiAnQ29sb25pYWwgRXhwb3J0IFJhaWwgdnMuIERvbWVzdGljIEluZnJhc3RydWN0dXJlJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQ29sb25pYWwgcmFpbHdheXMgd2VyZSBidWlsdCBsaWtlIHN0cmFpZ2h0IHN0cmF3c1x1MjAxNHB1bGxpbmcgcmF3IG1pbmVyYWxzIGFuZCBjcm9wcyBkaXJlY3RseSB0byBjb2FzdGFsIHBvcnRzIGZvciBvdmVyc2VhcyBzaGlwbWVudCwgaW5zdGVhZCBvZiBjb25uZWN0aW5nIGlubGFuZCB0b3ducyB0byBlYWNoIG90aGVyLicsXG4gICAgcmVhbFdvcmxkSGlzdG9yeTpcbiAgICAgICdBZnRlciAxOTQ1LCBuZXdseSBpbmRlcGVuZGVudCBuYXRpb25zIGxpa2UgSW5kaWEsIEdoYW5hLCBJbmRvbmVzaWEsIGFuZCBCdXJtYS9NeWFubWFyIGluaGVyaXRlZCByYWlsIG5ldHdvcmtzIGRlc2lnbmVkIGZvciBjb2xvbmlhbCBleHRyYWN0aW9uLiBSZWJ1aWxkaW5nIGRvbWVzdGljIHJhaWwgYW5kIHJvYWRzIGxldCBsb2NhbCBmYXJtZXJzLCBzY2hvb2xzLCBhbmQgZmFjdG9yaWVzIHRyYWRlIGluc2lkZSB0aGVpciBvd24gY291bnRyeS4nLFxuICAgIHRhYmxlVGlwOlxuICAgICAgJ1RhcCBhbnkgZGFzaGVkIHJlZCBFeHBvcnQgUmFpbCBsaW5lIHRvIGNvbnZlcnQgaXQgaW50byBhIGdvbGRlbiBEb21lc3RpYyBSYWlsIGxpbmUuIEVhY2ggZG9tZXN0aWMgcm91dGUgc3RvcHMgd2VhbHRoIGRyYWluIGFuZCBib29zdHMgeW91ciBUcmVhc3VyeSBldmVyeSB0dXJuIScsXG4gIH0sXG4gIHB1YmxpY19pbnN0aXR1dGlvbnM6IHtcbiAgICBpZDogJ3B1YmxpY19pbnN0aXR1dGlvbnMnLFxuICAgIHRpdGxlOiAnUHVibGljIFVuaXZlcnNpdGllcyAmIEhlYWx0aCBDbGluaWNzJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnUHVibGljIHVuaXZlcnNpdGllcyB0cmFpbiBsb2NhbCB0ZWFjaGVycywgZG9jdG9ycywgYW5kIGVuZ2luZWVycywgd2hpbGUgcHVibGljIGhlYWx0aCBjbGluaWNzIGJyaW5nIGNsZWFuIHdhdGVyLCB2YWNjaW5lcywgYW5kIGNhcmUgdG8gYm90aCBjaXRpZXMgYW5kIHJ1cmFsIHZpbGxhZ2VzLicsXG4gICAgcmVhbFdvcmxkSGlzdG9yeTpcbiAgICAgICdDb2xvbmlhbCBydWxlcnMgb2Z0ZW4gdHJhaW5lZCBvbmx5IGEgdGlueSBsb2NhbCBlbGl0ZS4gTmV3bHkgaW5kZXBlbmRlbnQgZ292ZXJubWVudHMgaW52ZXN0ZWQgaGVhdmlseSBpbiBuYXRpb25hbCB1bml2ZXJzaXRpZXMgYW5kIHJ1cmFsIGhlYWx0aCBuZXR3b3JrcyBzbyBjaXRpemVucyBjb3VsZCBsZWFkIHRoZWlyIG93biBlY29ub215IGFuZCBkb3VibGUgbGlmZSBleHBlY3RhbmN5LicsXG4gICAgdGFibGVUaXA6XG4gICAgICAnU2VsZWN0IFB1YmxpYyBVbml2ZXJzaXR5IG9yIEhlYWx0aCBDbGluaWMsIHRoZW4gdGFwIGFueSBwcm92aW5jZSBvbiB0aGUgbWFwIHRvIHBsYWNlIHRoZSBidWlsZGluZyB0b2tlbiBhbmQgZ3JvdyB5b3VyIFNraWxsZWQgQ29ycHMuJyxcbiAgfSxcbiAgY2l2aWNfc2VydmljZV9ib25kczoge1xuICAgIGlkOiAnY2l2aWNfc2VydmljZV9ib25kcycsXG4gICAgdGl0bGU6ICdDaXZpYyBTZXJ2aWNlIEJvbmRzIChQcmV2ZW50aW5nIEJyYWluIERyYWluKScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgQ2l2aWMgU2VydmljZSBCb25kIGlzIGFuIGFncmVlbWVudCB3aGVyZSB0aGUgZ292ZXJubWVudCBmdW5kcyBhIHN0dWRlbnRcdTIwMTlzIHVuaXZlcnNpdHkgZWR1Y2F0aW9uIGluIGV4Y2hhbmdlIGZvciBzZXZlcmFsIHllYXJzIG9mIHBhaWQgcHVibGljIHNlcnZpY2UgYXQgaG9tZSBhcyBhIGRvY3RvciwgdGVhY2hlciwgb3IgZW5naW5lZXIuJyxcbiAgICByZWFsV29ybGRIaXN0b3J5OlxuICAgICAgJ1doZW4gd2VhbHRoaWVyIGNvdW50cmllcyByZWNydWl0ZWQgbmV3bHkgdHJhaW5lZCBkb2N0b3JzIGFuZCBlbmdpbmVlcnMgYXdheVx1MjAxNGEgdHJlbmQgY2FsbGVkIFwiQnJhaW4gRHJhaW5cIlx1MjAxNGRldmVsb3BpbmcgbmF0aW9ucyB1c2VkIHNjaG9sYXJzaGlwcyB0aWVkIHRvIGNpdmljIHNlcnZpY2UgYm9uZHMgYW5kIGJldHRlciBkb21lc3RpYyBwYXkgdG8ga2VlcCB0YWxlbnQgc2VydmluZyBsb2NhbCBjb21tdW5pdGllcy4nLFxuICAgIHRhYmxlVGlwOlxuICAgICAgJ0lzc3VlIENpdmljIFNlcnZpY2UgQm9uZHMgdG8gcHJvdGVjdCB5b3VyIFNraWxsZWQgQ29ycHMgZm9yIDMgdHVybnMgd2hpbGUgcmFpc2luZyBib3RoIEVkdWNhdGlvbiBhbmQgSGVhbHRoIScsXG4gIH0sXG4gIHJlZ2lvbmFsX2FyYml0cmF0aW9uOiB7XG4gICAgaWQ6ICdyZWdpb25hbF9hcmJpdHJhdGlvbicsXG4gICAgdGl0bGU6ICdSZWdpb25hbCBBcmJpdHJhdGlvbiBmb3IgSW5oZXJpdGVkIEJvcmRlcnMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdSZWdpb25hbCBBcmJpdHJhdGlvbiBtZWFucyBpbnZpdGluZyBuZXV0cmFsIG5laWdoYm9yaW5nIG5hdGlvbnMgdG8gaGVscCBzZXR0bGUgYSBib3JkZXIgZGlzYWdyZWVtZW50IHBlYWNlZnVsbHkgdGhyb3VnaCBtYXBzLCB0cmVhdGllcywgYW5kIHNoYXJlZCBjb21taXNzaW9ucyBpbnN0ZWFkIG9mIGNvbmZsaWN0LicsXG4gICAgcmVhbFdvcmxkSGlzdG9yeTpcbiAgICAgICdDb2xvbmlhbCBlbXBpcmVzIG9mdGVuIGRyZXcgc3RyYWlnaHQtbGluZSBib3JkZXJzIGFjcm9zcyByaXZlcnMsIGZhcm1zLCBhbmQgY29tbXVuaXRpZXMgd2l0aG91dCBjb25zdWx0aW5nIGxvY2FsIHBlb3BsZS4gT3JnYW5pemF0aW9ucyBsaWtlIHRoZSBCYW5kdW5nIGRlbGVnYXRlcyBhbmQgdGhlIE9yZ2FuaXphdGlvbiBvZiBBZnJpY2FuIFVuaXR5IGNoYW1waW9uZWQgcGVhY2VmdWwgYXJiaXRyYXRpb24uJyxcbiAgICB0YWJsZVRpcDpcbiAgICAgICdVc2UgQm9yZGVyIEFyYml0cmF0aW9uIChvciB0YXAgdGhlIHB1bHNpbmcgTm9ydGhlcm4gRnJvbnRpZXIgc2VhbCkgdG8gcGVhY2VmdWxseSBzZXR0bGUgdGhlIGluaGVyaXRlZCBib3JkZXIgZGlzcHV0ZSBmb3IgYSBtYWpvciBTb3ZlcmVpZ250eSBib29zdC4nLFxuICB9LFxuICBiaWxhdGVyYWxfYmFydGVyOiB7XG4gICAgaWQ6ICdiaWxhdGVyYWxfYmFydGVyJyxcbiAgICB0aXRsZTogJ0JpbGF0ZXJhbCBCYXJ0ZXIgVHJhZGUnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdCaWxhdGVyYWwgQmFydGVyIGlzIGEgZGlyZWN0IHR3by1uYXRpb24gdHJhZGUgYWdyZWVtZW50XHUyMDE0c3dhcHBpbmcgZ29vZHMgbGlrZSByaWNlLCB0aW1iZXIsIG9yIGNvdHRvbiBkaXJlY3RseSBmb3IgdGV4dGJvb2tzLCBtZWRpY2luZSwgb3Igc3RlZWxcdTIwMTR3aXRob3V0IG5lZWRpbmcgZm9yZWlnbiBsb2Fucy4nLFxuICAgIHJlYWxXb3JsZEhpc3Rvcnk6XG4gICAgICAnTmV3bHkgaW5kZXBlbmRlbnQgY291bnRyaWVzIG9mdGVuIGxhY2tlZCBoYXJkIGZvcmVpZ24gY3VycmVuY3kgcmVzZXJ2ZXMuIEJ5IHRyYWRpbmcgZGlyZWN0bHkgd2l0aCBmZWxsb3cgQXNpYW4gYW5kIEFmcmljYW4gbmF0aW9ucyAoXCJTb3V0aFx1MjAxM1NvdXRoIGNvb3BlcmF0aW9uXCIpLCB0aGV5IGJ1aWx0IGZhY3RvcmllcyBhbmQgc2Nob29scyB3aXRob3V0IGZhbGxpbmcgaW50byBkZWJ0IHRyYXBzLicsXG4gICAgdGFibGVUaXA6XG4gICAgICAnVXNlIEJpbGF0ZXJhbCBCYXJ0ZXIgKG9yIHRhcCBhIG5laWdoYm9yIG1lZGFsbGlvbiBhdCB0aGUgbWFwIGVkZ2UpIG9uY2UgcGVyIHR1cm4gdG8gdHJhZGUgRGlwbG9tYWN5IGZvciBUcmVhc3VyeSwgRWR1Y2F0aW9uLCBIZWFsdGgsIG9yIEN1bHR1cmUuJyxcbiAgfSxcbiAgbmF0aW9uYWxfYXJjaGl2ZXM6IHtcbiAgICBpZDogJ25hdGlvbmFsX2FyY2hpdmVzJyxcbiAgICB0aXRsZTogJ05hdGlvbmFsIEFyY2hpdmVzICYgQ3VsdHVyYWwgTXVzZXVtcycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ05hdGlvbmFsIEFyY2hpdmVzIGFuZCBNdXNldW1zIHNhZmVndWFyZCBsb2NhbCBsYW5ndWFnZXMsIGhpc3RvcmljYWwgbWFudXNjcmlwdHMsIG9yYWwgaGlzdG9yaWVzLCBhcnQsIGFuZCBtdXNpYyBzbyBmdXR1cmUgZ2VuZXJhdGlvbnMga25vdyB0aGVpciBvd24gc3RvcnkuJyxcbiAgICByZWFsV29ybGRIaXN0b3J5OlxuICAgICAgJ0RlY29sb25pemF0aW9uIHdhcyBjdWx0dXJhbCBhcyB3ZWxsIGFzIHBvbGl0aWNhbC4gTmF0aW9ucyBhY3Jvc3MgQXNpYSBhbmQgQWZyaWNhIG9wZW5lZCBuYXRpb25hbCBtdXNldW1zLCBwcmVzZXJ2ZWQgaW5kaWdlbm91cyBzY3JpcHRzLCBhbmQgY2VsZWJyYXRlZCByZWdpb25hbCBhcnRzIHRvIGZvc3RlciBzaGFyZWQgY2l2aWMgcHJpZGUuJyxcbiAgICB0YWJsZVRpcDpcbiAgICAgICdGdW5kIGEgTmF0aW9uYWwgQXJjaGl2ZSBvbiBhIHByb3ZpbmNlIHRvIHJhaXNlIEN1bHR1cmFsIElkZW50aXR5IGFuZCBzdHJlbmd0aGVuIG5hdGlvbmFsIFNvdmVyZWlnbnR5LicsXG4gIH0sXG4gIGJhbmR1bmdfc3VtbWl0OiB7XG4gICAgaWQ6ICdiYW5kdW5nX3N1bW1pdCcsXG4gICAgdGl0bGU6ICdUaGUgMTk1NSBCYW5kdW5nIENvbmZlcmVuY2UgJiBOb24tQWxpZ25tZW50JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnSW4gQXByaWwgMTk1NSwgMjkgbmV3bHkgaW5kZXBlbmRlbnQgQXNpYW4gYW5kIEFmcmljYW4gbmF0aW9ucyBtZXQgaW4gQmFuZHVuZywgSW5kb25lc2lhLCB0byBwbGVkZ2UgbXV0dWFsIHJlc3BlY3QsIHBlYWNlZnVsIGNvb3BlcmF0aW9uLCBhbmQgaW5kZXBlbmRlbmNlIGZyb20gQ29sZCBXYXIgbWlsaXRhcnkgYmxvY3MuJyxcbiAgICByZWFsV29ybGRIaXN0b3J5OlxuICAgICAgJ0hvc3RlZCBieSBJbmRvbmVzaWEgd2l0aCBsZWFkZXJzIGZyb20gSW5kaWEsIEJ1cm1hL015YW5tYXIsIENleWxvbiwgUGFraXN0YW4sIGFuZCBkZWxlZ2F0aW9ucyBhY3Jvc3MgQWZyaWNhIGFuZCBBc2lhLCB0aGUgQmFuZHVuZyBDb25mZXJlbmNlIGFkb3B0ZWQgdGhlIFwiVGVuIFByaW5jaXBsZXMgb2YgUGVhY2VcIiBhbmQgc3BhcmtlZCB0aGUgTm9uLUFsaWduZWQgTW92ZW1lbnQuJyxcbiAgICB0YWJsZVRpcDpcbiAgICAgICdBdCB0aGUgQmFuZHVuZyBTdW1taXQsIGNob29zZSBhIGRpZ25pZmllZCBub24tYWxpZ25lZCBwYXRoIHRvIGVhcm4gbGFzdGluZyBEaXBsb21hdGljIENhcGl0YWwgYW5kIFNvdmVyZWlnbnR5IScsXG4gIH0sXG4gIGNvbGRfd2FyX3ByZXNzdXJlczoge1xuICAgIGlkOiAnY29sZF93YXJfcHJlc3N1cmVzJyxcbiAgICB0aXRsZTogJ05hdmlnYXRpbmcgQ29sZCBXYXIgRGlwbG9tYXRpYyBQcmVzc3VyZXMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdEdXJpbmcgdGhlIENvbGQgV2FyICgxOTQ3XHUyMDEzMTk5MSksIHJpdmFsIHN1cGVycG93ZXJzIG9mZmVyZWQgbW9uZXkgYW5kIG1hY2hpbmVyeSB0byBuZXdseSBpbmRlcGVuZGVudCBuYXRpb25zXHUyMDE0b2Z0ZW4gZGVtYW5kaW5nIG1pbGl0YXJ5IGJhc2VzIG9yIHBvbGl0aWNhbCBsb3lhbHR5IGluIHJldHVybi4nLFxuICAgIHJlYWxXb3JsZEhpc3Rvcnk6XG4gICAgICAnTm9uLWFsaWduZWQgZGlwbG9tYXRzIHByYWN0aWNlZCBjYXJlZnVsIGJhbGFuY2U6IGFjY2VwdGluZyBmYWlyIHRlY2huaWNhbCBoZWxwIHdoZW4gbm8gc3RyaW5ncyB3ZXJlIGF0dGFjaGVkLCB3aGlsZSByZWplY3RpbmcgZGVhbHMgdGhhdCBjb21wcm9taXNlZCB0aGVpciBuYXRpb25cdTIwMTlzIHNvdmVyZWlnbnR5IG9yIGRyYWdnZWQgdGhlbSBpbnRvIGRpc3RhbnQgY29uZmxpY3RzLicsXG4gICAgdGFibGVUaXA6XG4gICAgICAnUmVhZCBDb2xkIFdhciBvZmZlcnMgY2FyZWZ1bGx5ISBTaG9ydC10ZXJtIGNhc2ggbWF5IGxvb2sgdGVtcHRpbmcsIGJ1dCBwcm90ZWN0aW5nIFNvdmVyZWlnbnR5IGlzIGVzc2VudGlhbCB0byB3aW4gYnkgMTk3NS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIHRhZzogJ1N0ZXAgMSBvZiA0IFx1MjAyMiBXZWxjb21lIHRvIDE5NDUnLFxuICAgIGluc3RydWN0aW9uOlxuICAgICAgJ1lvdXIgbmF0aW9uIGlzIG5ld2x5IGluZGVwZW5kZW50ISBSZWFjaCA3NSBpbiBFZHVjYXRpb24sIEhlYWx0aCwgQ3VsdHVyZSwgYW5kIFNvdmVyZWlnbnR5IGJ5IDE5NzUuIEZpcnN0LCBzZWxlY3QgXCJEb21lc3RpYyBSYWlsXCIgYmVsb3cuJyxcbiAgICBoaWdobGlnaHRDYXJkSWQ6ICdkb21lc3RpY19yYWlsJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIHRhZzogJ1N0ZXAgMiBvZiA0IFx1MjAyMiBSZWRlc2lnbiBDb2xvbmlhbCBSYWlsJyxcbiAgICBpbnN0cnVjdGlvbjpcbiAgICAgICdUYXAgYSBkYXNoZWQgcmVkIENvbG9uaWFsIEV4cG9ydCBSYWlsIGxpbmUgb24gdGhlIG1hcCB0byBjb252ZXJ0IGl0IGludG8gYSBnb2xkZW4gRG9tZXN0aWMgUmFpbCBjb3JyaWRvci4nLFxuICAgIGhpZ2hsaWdodENhcmRJZDogJ2RvbWVzdGljX3JhaWwnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgdGFnOiAnU3RlcCAzIG9mIDQgXHUyMDIyIEludmVzdCBpbiBQZW9wbGUnLFxuICAgIGluc3RydWN0aW9uOlxuICAgICAgJ0dyZWF0IHdvcmshIE5vdyBzZWxlY3QgXCJQdWJsaWMgVW5pdmVyc2l0eVwiIG9yIFwiSGVhbHRoIENsaW5pY1wiIGJlbG93LCB0aGVuIHRhcCBhbnkgcHJvdmluY2UgY2lyY2xlIG9uIHRoZSBtYXAgdG8gYnVpbGQgaXQuJyxcbiAgICBoaWdobGlnaHRDYXJkSWQ6ICdidWlsZF91bml2ZXJzaXR5JyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIHRhZzogJ1N0ZXAgNCBvZiA0IFx1MjAyMiBBZHZhbmNlIHRoZSBUaW1lbGluZScsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnUHJlc3MgXCJBZHZhbmNlIFllYXJcIiBvbiB0aGUgYm90dG9tIHJpZ2h0IHRvIGNvbGxlY3QgaW5jb21lIGFuZCBtb3ZlIHRvd2FyZCB0aGUgMTk1NSBCYW5kdW5nIENvbmZlcmVuY2UhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTQ0hFRFVMRURfRVZFTlRTOiBSZWNvcmQ8bnVtYmVyLCBEaXBsb21hdGljRXZlbnQ+ID0ge1xuICAxOTQ3OiB7XG4gICAgaWQ6ICdldnRfYnJhaW5fZHJhaW5fMTk0NycsXG4gICAgeWVhcjogMTk0NyxcbiAgICBleWVicm93OiAnRG9tZXN0aWMgUG9saWN5IFx1MjAyMiAxOTQ3JyxcbiAgICB0aXRsZTogJ092ZXJzZWFzIFJlY3J1aXRtZW50ICYgU2tpbGxlZCBQcm9mZXNzaW9uYWxzJyxcbiAgICBib2R5OiAnRm9yZWlnbiBjb3Jwb3JhdGlvbnMgYXJlIG9mZmVyaW5nIGhpZ2ggc2FsYXJpZXMgdG8gcmVjcnVpdCB5b3VyIG5ld2x5IGdyYWR1YXRlZCBkb2N0b3JzIGFuZCBjaXZpbCBlbmdpbmVlcnMgYWJyb2FkLiBIb3cgd2lsbCB5b3VyIG1pbmlzdHJ5IHJlc3BvbmQ/JyxcbiAgICBjb25jZXB0SWQ6ICdjaXZpY19zZXJ2aWNlX2JvbmRzJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYm9uZHNfbGF1bmNoJyxcbiAgICAgICAgdGl0bGU6ICdMYXVuY2ggQ2l2aWMgU2VydmljZSBCb25kcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnRnVuZCB1bml2ZXJzaXR5IHR1aXRpb24gcGFpcmVkIHdpdGggYSA1LXllYXIgZG9tZXN0aWMgcHVibGljIHNlcnZpY2UgY29tbWl0bWVudC4nLFxuICAgICAgICBpbXBhY3RMYWJlbDogJy0xNSBUcmVhc3VyeSBcdTIwMjIgKzIgU2tpbGxlZCBDb3JwcywgKzEwIEVkdWNhdGlvbiwgKzggSGVhbHRoICgzLXR1cm4gcHJvdGVjdGlvbiknLFxuICAgICAgICB0cmVhc3VyeUNvc3Q6IDE1LFxuICAgICAgICBlZmZlY3RzOiB7IHNraWxsZWRDb3JwczogMiwgZWR1Y2F0aW9uOiAxMCwgaGVhbHRoOiA4IH0sXG4gICAgICAgIGFjdGl2YXRlQ2l2aWNCb25kczogMyxcbiAgICAgICAgdG9hc3RUZXh0OiAnQ2l2aWMgU2VydmljZSBCb25kcyBlbmFjdGVkISBTa2lsbGVkIENvcnBzIHJldGFpbmVkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BheV9yYWlzZScsXG4gICAgICAgIHRpdGxlOiAnUmFpc2UgUnVyYWwgQ2xpbmljICYgRmFjdWx0eSBTdGlwZW5kcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnT2ZmZXIgbW9kZXN0IHN0aXBlbmRzIHRvIGVuY291cmFnZSBncmFkdWF0ZXMgdG8gc3RheSB2b2x1bnRhcmlseS4nLFxuICAgICAgICBpbXBhY3RMYWJlbDogJy0xMCBUcmVhc3VyeSBcdTIwMjIgKzEgU2tpbGxlZCBDb3JwcywgKzYgSGVhbHRoJyxcbiAgICAgICAgdHJlYXN1cnlDb3N0OiAxMCxcbiAgICAgICAgZWZmZWN0czogeyBza2lsbGVkQ29ycHM6IDEsIGhlYWx0aDogNiB9LFxuICAgICAgICB0b2FzdFRleHQ6ICdSdXJhbCBzdGlwZW5kcyBhcHByb3ZlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkb19ub3RoaW5nXzE5NDcnLFxuICAgICAgICB0aXRsZTogJ0hvbGQgVHJlYXN1cnkgUmVzZXJ2ZXMnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1NhdmUgZnVuZHMgZm9yIG5vdywgcmlza2luZyB0aGUgZGVwYXJ0dXJlIG9mIHNldmVyYWwgc3BlY2lhbGlzdHMuJyxcbiAgICAgICAgaW1wYWN0TGFiZWw6ICctMSBTa2lsbGVkIENvcnBzLCAtNSBIZWFsdGgsICs1IFRyZWFzdXJ5JyxcbiAgICAgICAgZWZmZWN0czogeyBza2lsbGVkQ29ycHM6IC0xLCBoZWFsdGg6IC01LCB0cmVhc3VyeTogNSB9LFxuICAgICAgICB0b2FzdFRleHQ6ICdTZXZlcmFsIHNwZWNpYWxpc3RzIGRlcGFydGVkIG92ZXJzZWFzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIDE5NTA6IHtcbiAgICBpZDogJ2V2dF9ib3JkZXJfMTk1MCcsXG4gICAgeWVhcjogMTk1MCxcbiAgICBleWVicm93OiAnUG9zdC1Db2xvbmlhbCBCb3JkZXJzIFx1MjAyMiAxOTUwJyxcbiAgICB0aXRsZTogJ05vcnRoZXJuIEZyb250aWVyIEJvdW5kYXJ5IERpc3B1dGUnLFxuICAgIGJvZHk6ICdBbiBhcmJpdHJhcnkgYm9yZGVyIGRyYXduIGluIHRoZSBjb2xvbmlhbCBlcmEgc3BsaXRzIGEgZmFybWluZyB2YWxsZXkgaW4gdGhlIE5vcnRoZXJuIEZyb250aWVyLiBUZW5zaW9ucyBhcmUgcmlzaW5nIG5lYXIgdGhlIHJhaWwganVuY3Rpb24uJyxcbiAgICBjb25jZXB0SWQ6ICdyZWdpb25hbF9hcmJpdHJhdGlvbicsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2pvaW50X2NvbW1pc3Npb24nLFxuICAgICAgICB0aXRsZTogJ0NvbnZlbmUgUmVnaW9uYWwgQXJiaXRyYXRpb24gUGFuZWwnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0ludml0ZSBuZXV0cmFsIEFzaWFuIGFuZCBBZnJpY2FuIGp1cmlzdHMgdG8gbWFwIGEgZmFpciwgcGVhY2VmdWwgc2hhcmVkIHZhbGxleS4nLFxuICAgICAgICBpbXBhY3RMYWJlbDogJy0xMCBEaXBsb21hY3kgXHUyMDIyIFJlc29sdmVzIERpc3B1dGUsICsxNiBTb3ZlcmVpZ250eSwgKzggQ3VsdHVyZScsXG4gICAgICAgIGRpcGxvbWFjeUNvc3Q6IDEwLFxuICAgICAgICBlZmZlY3RzOiB7IHNvdmVyZWlnbnR5OiAxNiwgY3VsdHVyZTogOCB9LFxuICAgICAgICByZXNvbHZlQm9yZGVyRGlzcHV0ZTogdHJ1ZSxcbiAgICAgICAgdG9hc3RUZXh0OiAnTm9ydGhlcm4gRnJvbnRpZXIgZGlzcHV0ZSBwZWFjZWZ1bGx5IGFyYml0cmF0ZWQhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY3VzdG9tc19hY2NvcmQnLFxuICAgICAgICB0aXRsZTogJ1NpZ24gVGVtcG9yYXJ5IE9wZW4tTWFya2V0IFRydWNlJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdBbGxvdyBmYXJtZXJzIHRvIGNyb3NzIGZyZWVseSB3aGlsZSBkZWZlcnJpbmcgZmluYWwgYm9yZGVyIHRhbGtzLicsXG4gICAgICAgIGltcGFjdExhYmVsOiAnKzYgU292ZXJlaWdudHksICs2IFRyZWFzdXJ5JyxcbiAgICAgICAgZWZmZWN0czogeyBzb3ZlcmVpZ250eTogNiwgdHJlYXN1cnk6IDYgfSxcbiAgICAgICAgdG9hc3RUZXh0OiAnT3Blbi1tYXJrZXQgYm9yZGVyIHRydWNlIHNpZ25lZC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICAxOTU1OiB7XG4gICAgaWQ6ICdldnRfYmFuZHVuZ18xOTU1JyxcbiAgICB5ZWFyOiAxOTU1LFxuICAgIGlzQmFuZHVuZ1N1bW1pdDogdHJ1ZSxcbiAgICBleWVicm93OiAnXHUyNjA1IEhpc3RvcmljIFN1bW1pdCBcdTIwMjIgQmFuZHVuZywgQXByaWwgMTk1NSBcdTI2MDUnLFxuICAgIHRpdGxlOiAnVGhlIDE5NTUgQmFuZHVuZyBDb25mZXJlbmNlJyxcbiAgICBib2R5OiAnRGVsZWdhdGVzIGZyb20gMjkgbmV3bHkgaW5kZXBlbmRlbnQgQXNpYW4gYW5kIEFmcmljYW4gbmF0aW9ucyBoYXZlIGdhdGhlcmVkIHVuZGVyIGdsb3dpbmcgQmFuZHVuZyBiYW5uZXJzIHRvIGNoYXJ0IGEgTm9uLUFsaWduZWQgZnV0dXJlLiBXaGF0IHBsZWRnZSB3aWxsIHlvdXIgZGVsZWdhdGlvbiBjaGFtcGlvbj8nLFxuICAgIGNvbmNlcHRJZDogJ2JhbmR1bmdfc3VtbWl0JyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndGVuX3ByaW5jaXBsZXMnLFxuICAgICAgICB0aXRsZTogJ0NvLVNpZ24gdGhlIFRlbiBQcmluY2lwbGVzIG9mIEJhbmR1bmcnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1BsZWRnZSBwZWFjZWZ1bCBjb2V4aXN0ZW5jZSwgbXV0dWFsIHNvdmVyZWlnbnR5LCBhbmQgbm9uLWFsaWdubWVudCBmcm9tIENvbGQgV2FyIGJsb2NzLicsXG4gICAgICAgIGltcGFjdExhYmVsOiAnKzIwIFNvdmVyZWlnbnR5LCArMjAgRGlwbG9tYWN5LCArMTAgQ3VsdHVyZScsXG4gICAgICAgIGVmZmVjdHM6IHsgc292ZXJlaWdudHk6IDIwLCBkaXBsb21hY3k6IDIwLCBjdWx0dXJlOiAxMCB9LFxuICAgICAgICB0b2FzdFRleHQ6ICdUZW4gUHJpbmNpcGxlcyBvZiBCYW5kdW5nIHNpZ25lZCEgTm9uLUFsaWduZWQgcHJlc3RpZ2Ugc3VyZ2VzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JhbmR1bmdfc2Nob2xhcl9leGNoYW5nZScsXG4gICAgICAgIHRpdGxlOiAnQ2hhbXBpb24gdGhlIEFmcm8tQXNpYW4gVW5pdmVyc2l0eSAmIEhlYWx0aCBDb21wYWN0JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdQcm9wb3NlIHNoYXJlZCBtZWRpY2FsIGZhY3VsdGllcywgdGV4dGJvb2sgZXhjaGFuZ2VzLCBhbmQgbm9uLWFsaWduZWQgdHJhZGUuJyxcbiAgICAgICAgaW1wYWN0TGFiZWw6ICcrMTQgRWR1Y2F0aW9uLCArMTQgSGVhbHRoLCArMTIgU292ZXJlaWdudHksICsxMiBEaXBsb21hY3knLFxuICAgICAgICBlZmZlY3RzOiB7IGVkdWNhdGlvbjogMTQsIGhlYWx0aDogMTQsIHNvdmVyZWlnbnR5OiAxMiwgZGlwbG9tYWN5OiAxMiB9LFxuICAgICAgICB0b2FzdFRleHQ6ICdBZnJvLUFzaWFuIEVkdWNhdGlvbiAmIEhlYWx0aCBDb21wYWN0IGFkb3B0ZWQhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgMTk2MToge1xuICAgIGlkOiAnZXZ0X2NvbGRfd2FyXzE5NjEnLFxuICAgIHllYXI6IDE5NjEsXG4gICAgZXllYnJvdzogJ0NvbGQgV2FyIFByZXNzdXJlIFx1MjAyMiAxOTYxJyxcbiAgICB0aXRsZTogJ1N1cGVycG93ZXIgTG9hbiB3aXRoIE1pbGl0YXJ5IFN0cmluZ3MgQXR0YWNoZWQnLFxuICAgIGJvZHk6ICdBIENvbGQgV2FyIHN1cGVycG93ZXIgb2ZmZXJzIGEgbWFzc2l2ZSA0NS1UcmVhc3VyeSBpbmZyYXN0cnVjdHVyZSBsb2FuXHUyMDE0YnV0IGRlbWFuZHMgZXhjbHVzaXZlIG5hdmFsIGJhc2UgYWNjZXNzIGluIHlvdXIgSGFyYm9yIENhcGl0YWwgYW5kIGFsaWdubWVudCBhdCB0aGUgVW5pdGVkIE5hdGlvbnMuJyxcbiAgICBjb25jZXB0SWQ6ICdjb2xkX3dhcl9wcmVzc3VyZXMnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdub25fYWxpZ25lZF9yZWZ1c2FsJyxcbiAgICAgICAgdGl0bGU6ICdEZWNsaW5lIFN0cmluZ3MgJiBGb3JtIE5vbi1BbGlnbmVkIFRyYWRlIFBvb2wnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1VwaG9sZCB0aGUgQmFuZHVuZyBzcGlyaXQgYnkgcG9vbGluZyBkb21lc3RpYyBzYXZpbmdzIHdpdGggbmVpZ2hib3JpbmcgcmVwdWJsaWNzLicsXG4gICAgICAgIGltcGFjdExhYmVsOiAnKzE2IFNvdmVyZWlnbnR5LCArMTQgRGlwbG9tYWN5LCArMTIgVHJlYXN1cnknLFxuICAgICAgICBlZmZlY3RzOiB7IHNvdmVyZWlnbnR5OiAxNiwgZGlwbG9tYWN5OiAxNCwgdHJlYXN1cnk6IDEyIH0sXG4gICAgICAgIHRvYXN0VGV4dDogJ1NvdmVyZWlnbnR5IHByZXNlcnZlZCEgTm9uLUFsaWduZWQgcGFydG5lcnMgYXBwbGF1ZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdub19zdHJpbmdzX2NvdW50ZXInLFxuICAgICAgICB0aXRsZTogJ05lZ290aWF0ZSBTdHJpY3QgTm8tQmFzZSBUZWNobmljYWwgR3JhbnQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1VzZSBEaXBsb21hdGljIENhcGl0YWwgdG8gYWNjZXB0IGNpdmlsaWFuIGVuZ2luZWVycyBvbmx5LCB3aXRoIHplcm8gbWlsaXRhcnkgdGllcy4nLFxuICAgICAgICBpbXBhY3RMYWJlbDogJy0xNSBEaXBsb21hY3kgXHUyMDIyICsyNSBUcmVhc3VyeSwgKzggRWR1Y2F0aW9uLCArNCBTb3ZlcmVpZ250eScsXG4gICAgICAgIGRpcGxvbWFjeUNvc3Q6IDE1LFxuICAgICAgICBlZmZlY3RzOiB7IHRyZWFzdXJ5OiAyNSwgZWR1Y2F0aW9uOiA4LCBzb3ZlcmVpZ250eTogNCB9LFxuICAgICAgICB0b2FzdFRleHQ6ICdDaXZpbGlhbi1vbmx5IHRlY2huaWNhbCBhZ3JlZW1lbnQgc2VjdXJlZCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY2NlcHRfc3RyaW5ncycsXG4gICAgICAgIHRpdGxlOiAnQWNjZXB0IEZ1bGwgU3VwZXJwb3dlciBMb2FuJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdUYWtlIHRoZSBpbW1lZGlhdGUgY2FzaCBpbmplY3Rpb24gYXQgYSBzdGVlcCBjb3N0IHRvIG5hdGlvbmFsIGluZGVwZW5kZW5jZS4nLFxuICAgICAgICBpbXBhY3RMYWJlbDogJys0NSBUcmVhc3VyeSBcdTIwMjIgLTIyIFNvdmVyZWlnbnR5LCAtMTAgRGlwbG9tYWN5JyxcbiAgICAgICAgZWZmZWN0czogeyB0cmVhc3VyeTogNDUsIHNvdmVyZWlnbnR5OiAtMjIsIGRpcGxvbWFjeTogLTEwIH0sXG4gICAgICAgIHRvYXN0VGV4dDogJ0ZvcmVpZ24gYmFzZSB0cmVhdHkgc2lnbmVkLiBTb3ZlcmVpZ250eSBzaGFycGx5IGRlY2xpbmVkLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIDE5Njc6IHtcbiAgICBpZDogJ2V2dF9maXZlX3llYXJfcGxhbl8xOTY3JyxcbiAgICB5ZWFyOiAxOTY3LFxuICAgIGV5ZWJyb3c6ICdSZWFsLVdvcmxkIE5hdGlvbiBQbGFubmluZyBcdTIwMjIgMTk2NycsXG4gICAgdGl0bGU6ICdGaXZlLVllYXIgTmF0aW9uYWwgRGV2ZWxvcG1lbnQgQ2hhcnRlcicsXG4gICAgYm9keTogJ1lvdXIgY2FiaW5ldCBpcyBkcmFmdGluZyBhIHJlYWxpc3RpYyA1LVllYXIgTmF0aW9uYWwgQ2hhcnRlciB0byBjb29yZGluYXRlIG1pbmlzdHJpZXMsIHVuaXZlcnNpdGllcywgYW5kIHJlZ2lvbmFsIHJhaWwgaHVicy4gV2hpY2ggcHJpb3JpdHkgYW5jaG9ycyB0aGUgY2hhcnRlcj8nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaGFydGVyX3J1cmFsX2hlYWx0aCcsXG4gICAgICAgIHRpdGxlOiAnUnVyYWwgQ2xpbmljcyAmIENsZWFuIFdhdGVyIEluaXRpYXRpdmUnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0Nvb3JkaW5hdGUgY2l2aWwgZW5naW5lZXJzIGFuZCBtZWRpY2FsIGdyYWR1YXRlcyB0byBzZXJ2ZSBldmVyeSBkaXN0cmljdC4nLFxuICAgICAgICBpbXBhY3RMYWJlbDogJy0xNSBUcmVhc3VyeSBcdTIwMjIgKzE2IEhlYWx0aCwgKzggRWR1Y2F0aW9uLCArNiBTb3ZlcmVpZ250eScsXG4gICAgICAgIHRyZWFzdXJ5Q29zdDogMTUsXG4gICAgICAgIGVmZmVjdHM6IHsgaGVhbHRoOiAxNiwgZWR1Y2F0aW9uOiA4LCBzb3ZlcmVpZ250eTogNiB9LFxuICAgICAgICB0b2FzdFRleHQ6ICdSdXJhbCBDbGluaWNzICYgQ2xlYW4gV2F0ZXIgQ2hhcnRlciBsYXVuY2hlZCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaGFydGVyX2hlcml0YWdlJyxcbiAgICAgICAgdGl0bGU6ICdOYXRpb25hbCBMYW5ndWFnZXMgJiBMaXZpbmcgSGVyaXRhZ2UgQWN0JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdGdW5kIHJlZ2lvbmFsIGxpYnJhcmllcywgcmFkaW8gYnJvYWRjYXN0cywgYW5kIGFyY2hpdmFsIG11c2V1bXMgYWNyb3NzIGFsbCBwcm92aW5jZXMuJyxcbiAgICAgICAgaW1wYWN0TGFiZWw6ICctMTUgVHJlYXN1cnkgXHUyMDIyICsxOCBDdWx0dXJlLCArMTAgRWR1Y2F0aW9uLCArNiBTb3ZlcmVpZ250eScsXG4gICAgICAgIHRyZWFzdXJ5Q29zdDogMTUsXG4gICAgICAgIGVmZmVjdHM6IHsgY3VsdHVyZTogMTgsIGVkdWNhdGlvbjogMTAsIHNvdmVyZWlnbnR5OiA2IH0sXG4gICAgICAgIHRvYXN0VGV4dDogJ0xpdmluZyBIZXJpdGFnZSBBY3QgZW5hY3RlZCBuYXRpb253aWRlIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoYXJ0ZXJfaW5kdXN0cmlhbCcsXG4gICAgICAgIHRpdGxlOiAnRG9tZXN0aWMgTWFudWZhY3R1cmluZyBDb29wZXJhdGl2ZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSW52ZXN0IGluIGxvY2FsbHkgb3duZWQgd29ya3Nob3BzIHN1cHBsaWVkIGJ5IHlvdXIgZG9tZXN0aWMgcmFpbCBuZXR3b3JrLicsXG4gICAgICAgIGltcGFjdExhYmVsOiAnKzI2IFRyZWFzdXJ5LCArOCBTb3ZlcmVpZ250eScsXG4gICAgICAgIGVmZmVjdHM6IHsgdHJlYXN1cnk6IDI2LCBzb3ZlcmVpZ250eTogOCB9LFxuICAgICAgICB0b2FzdFRleHQ6ICdEb21lc3RpYyBNYW51ZmFjdHVyaW5nIENvb3BlcmF0aXZlIHRocml2aW5nIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIDE5NzM6IHtcbiAgICBpZDogJ2V2dF9vaWxfc2hvY2tfMTk3MycsXG4gICAgeWVhcjogMTk3MyxcbiAgICBleWVicm93OiAnR2xvYmFsIEVjb25vbXkgXHUyMDIyIDE5NzMnLFxuICAgIHRpdGxlOiAnR2xvYmFsIENvbW1vZGl0eSAmIEZ1ZWwgUHJpY2UgU2hvY2snLFxuICAgIGJvZHk6ICdHbG9iYWwgc2hpcHBpbmcgYW5kIGZ1ZWwgcHJpY2VzIGhhdmUgc3Bpa2VkIHdvcmxkd2lkZS4gTmF0aW9ucyBzdGlsbCByZWx5aW5nIG9uIGZvcmVpZ24gY3VycmVuY3kgZmFjZSBzaG9ydGFnZXMsIHdoaWxlIGRpdmVyc2lmaWVkIGRvbWVzdGljIGVjb25vbWllcyB3ZWF0aGVyIHRoZSBzdG9ybS4nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiYXJ0ZXJfc2hpZWxkJyxcbiAgICAgICAgdGl0bGU6ICdBY3RpdmF0ZSBSZWdpb25hbCBCYXJ0ZXIgJiBSYWlsIFJlc2VydmVzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdVc2UgeW91ciBkb21lc3RpYyByYWlsIGxpbmtzIGFuZCBiaWxhdGVyYWwgYmFydGVyIHBhcnRuZXJzIHRvIGtlZXAgc3VwcGxpZXMgZmxvd2luZy4nLFxuICAgICAgICBpbXBhY3RMYWJlbDogJy0xMCBEaXBsb21hY3kgXHUyMDIyICsxNCBTb3ZlcmVpZ250eSwgKzEwIEhlYWx0aCwgKzEwIFRyZWFzdXJ5JyxcbiAgICAgICAgZGlwbG9tYWN5Q29zdDogMTAsXG4gICAgICAgIGVmZmVjdHM6IHsgc292ZXJlaWdudHk6IDE0LCBoZWFsdGg6IDEwLCB0cmVhc3VyeTogMTAgfSxcbiAgICAgICAgdG9hc3RUZXh0OiAnUmVnaW9uYWwgYmFydGVyIHNoaWVsZGVkIHRoZSBlY29ub215IScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NpdmljX2F1c3Rlcml0eScsXG4gICAgICAgIHRpdGxlOiAnUHJvdGVjdCBTY2hvb2xzICYgQ2xpbmljcyBGaXJzdCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnUmVkaXJlY3QgZW1lcmdlbmN5IHJlc2VydmVzIHRvIGtlZXAgdW5pdmVyc2l0aWVzIGFuZCBob3NwaXRhbHMgZnVsbHkgc3RhZmZlZC4nLFxuICAgICAgICBpbXBhY3RMYWJlbDogJy0xMCBUcmVhc3VyeSBcdTIwMjIgKzEwIEVkdWNhdGlvbiwgKzEwIEhlYWx0aCwgKzggQ3VsdHVyZScsXG4gICAgICAgIHRyZWFzdXJ5Q29zdDogMTAsXG4gICAgICAgIGVmZmVjdHM6IHsgZWR1Y2F0aW9uOiAxMCwgaGVhbHRoOiAxMCwgY3VsdHVyZTogOCB9LFxuICAgICAgICB0b2FzdFRleHQ6ICdQdWJsaWMgc2Nob29scyBhbmQgY2xpbmljcyBwcm90ZWN0ZWQgdGhyb3VnaCB0aGUgc2hvY2suJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBBUkJJVFJBVElPTl9DQVNFUzogRXZlbnRDaG9pY2VbXSA9IFtcbiAge1xuICAgIGlkOiAnYXJiX3NoYXJlZF9yaXZlcicsXG4gICAgdGl0bGU6ICdKb2ludCBSaXZlciAmIFZhbGxleSBDb21taXNzaW9uJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NyZWF0ZSBhIHNoYXJlZCB3YXRlci1hbmQtcmFpbCBib2FyZCB3aXRoIG5laWdoYm9yaW5nIGVsZGVycyBhbmQgbmV1dHJhbCBBc2lhbi1BZnJpY2FuIG9ic2VydmVycy4nLFxuICAgIGltcGFjdExhYmVsOiAnKzE4IFNvdmVyZWlnbnR5LCArMTAgRGlwbG9tYWN5LCArOCBDdWx0dXJlIChSZXNvbHZlcyBCb3JkZXIgRGlzcHV0ZSknLFxuICAgIGVmZmVjdHM6IHsgc292ZXJlaWdudHk6IDE4LCBkaXBsb21hY3k6IDEwLCBjdWx0dXJlOiA4IH0sXG4gICAgcmVzb2x2ZUJvcmRlckRpc3B1dGU6IHRydWUsXG4gICAgdG9hc3RUZXh0OiAnSm9pbnQgUml2ZXIgQ29tbWlzc2lvbiBzaWduZWQhIEJvcmRlciBwZWFjZWZ1bGx5IHNldHRsZWQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXJiX2N1c3RvbXNfY29ycmlkb3InLFxuICAgIHRpdGxlOiAnQ3Jvc3MtQm9yZGVyIEZyZWUgTWFya2V0IENvcnJpZG9yJyxcbiAgICBkZXNjcmlwdGlvbjogJ0tlZXAgdGhlIGhpc3RvcmljIGZyb250aWVyIG1hcmtldCBvcGVuIHRvIGZhbWlsaWVzIG9uIGJvdGggc2lkZXMgdW5kZXIgam9pbnQgcmVnaW9uYWwgYXJiaXRyYXRpb24uJyxcbiAgICBpbXBhY3RMYWJlbDogJysxNSBTb3ZlcmVpZ250eSwgKzE2IFRyZWFzdXJ5IChSZXNvbHZlcyBCb3JkZXIgRGlzcHV0ZSknLFxuICAgIGVmZmVjdHM6IHsgc292ZXJlaWdudHk6IDE1LCB0cmVhc3VyeTogMTYgfSxcbiAgICByZXNvbHZlQm9yZGVyRGlzcHV0ZTogdHJ1ZSxcbiAgICB0b2FzdFRleHQ6ICdDcm9zcy1Cb3JkZXIgRnJlZSBNYXJrZXQgZXN0YWJsaXNoZWQgcGVhY2VmdWxseSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhcmJfYmFuZHVuZ19jaGFydGVyJyxcbiAgICB0aXRsZTogJ0ludm9rZSBCYW5kdW5nIE5vbi1BZ2dyZXNzaW9uIENoYXJ0ZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnRm9ybWFsaXplIHRoZSBib3JkZXIgcGVhY2VmdWxseSB1bmRlciB0aGUgVGVuIFByaW5jaXBsZXMgb2YgTXV0dWFsIFJlc3BlY3QuJyxcbiAgICBpbXBhY3RMYWJlbDogJysyMCBTb3ZlcmVpZ250eSwgKzEyIERpcGxvbWFjeSAoUmVzb2x2ZXMgQm9yZGVyIERpc3B1dGUpJyxcbiAgICBlZmZlY3RzOiB7IHNvdmVyZWlnbnR5OiAyMCwgZGlwbG9tYWN5OiAxMiB9LFxuICAgIHJlc29sdmVCb3JkZXJEaXNwdXRlOiB0cnVlLFxuICAgIHRvYXN0VGV4dDogJ0JhbmR1bmcgTm9uLUFnZ3Jlc3Npb24gQ2hhcnRlciByYXRpZmllZCEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHtcbiAgZGVsZXRlU3RhdGUsXG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIEFDVElPTl9DQVJEUyxcbiAgQVJCSVRSQVRJT05fQ0FTRVMsXG4gIENPTkNFUFRTLFxuICBjcmVhdGVJbml0aWFsUHJvdmluY2VzLFxuICBjcmVhdGVJbml0aWFsUm91dGVzLFxuICBFUkFfTEFCRUxTLFxuICBNSUxFU1RPTkVfVEFSR0VULFxuICBORUlHSEJPUlMsXG4gIFNDSEVEVUxFRF9FVkVOVFMsXG4gIFRJTUVMSU5FX1lFQVJTLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vZGF0YS9jb250ZW50JztcbmltcG9ydCB7XG4gIEFjdGlvbkNhcmRJZCxcbiAgQWN0aXZlTW9kYWwsXG4gIEJ1aWxkaW5nVHlwZSxcbiAgQ29uY2VwdElkLFxuICBFdmVudENob2ljZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFByb3ZpbmNlLFxuICBSYWlsUm91dGUsXG4gIFJlc291cmNlRGVsdGEsXG4gIFNjcmVlbk1vZGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYmFuZHVuZ190cmVhdHlfc2F2ZV92MSc7XG5jb25zdCBCRVNUX1NDT1JFX0tFWSA9ICdiYW5kdW5nX3RyZWF0eV9iZXN0X3Njb3JlJztcblxuaW50ZXJmYWNlIFNhdmVkU2Vzc2lvbiB7XG4gIHNjaGVtYVZlcnNpb246IG51bWJlcjtcbiAgdHVybjogbnVtYmVyO1xuICB0cmVhc3VyeTogbnVtYmVyO1xuICBkaXBsb21hY3k6IG51bWJlcjtcbiAgc2tpbGxlZENvcnBzOiBudW1iZXI7XG4gIGNpdmljQm9uZHNUdXJuczogbnVtYmVyO1xuICBlZHVjYXRpb246IG51bWJlcjtcbiAgaGVhbHRoOiBudW1iZXI7XG4gIGN1bHR1cmU6IG51bWJlcjtcbiAgc292ZXJlaWdudHk6IG51bWJlcjtcbiAgcHJvdmluY2VzOiBQcm92aW5jZVtdO1xuICByb3V0ZXM6IFJhaWxSb3V0ZVtdO1xuICBzZWVuQ29uY2VwdHM6IENvbmNlcHRJZFtdO1xuICB0dXRvcmlhbEFjdGl2ZTogYm9vbGVhbjtcbiAgdHV0b3JpYWxTdGVwOiBudW1iZXI7XG4gIGJhcnRlclVzZWRUaGlzVHVybjogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVNYW5hZ2VyIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHVibGljIHJlYWRvbmx5IGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSB0dXJuID0gMDtcbiAgcHJpdmF0ZSB0cmVhc3VyeSA9IDY1O1xuICBwcml2YXRlIGRpcGxvbWFjeSA9IDMwO1xuICBwcml2YXRlIHNraWxsZWRDb3JwcyA9IDQ7XG4gIHByaXZhdGUgY2l2aWNCb25kc1R1cm5zID0gMDtcbiAgcHJpdmF0ZSBlZHVjYXRpb24gPSAyMjtcbiAgcHJpdmF0ZSBoZWFsdGggPSAyMjtcbiAgcHJpdmF0ZSBjdWx0dXJlID0gMjQ7XG4gIHByaXZhdGUgc292ZXJlaWdudHkgPSAyODtcbiAgcHJpdmF0ZSBhY3Rpb25zVGFrZW5UaGlzVHVybiA9IDA7XG4gIHByaXZhdGUgc2VsZWN0ZWRDYXJkSWQ6IEFjdGlvbkNhcmRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkUHJvdmluY2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHJvdmluY2VzOiBQcm92aW5jZVtdID0gY3JlYXRlSW5pdGlhbFByb3ZpbmNlcygpO1xuICBwcml2YXRlIHJvdXRlczogUmFpbFJvdXRlW10gPSBjcmVhdGVJbml0aWFsUm91dGVzKCk7XG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG4gIHByaXZhdGUgdHV0b3JpYWxBY3RpdmUgPSB0cnVlO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlTW9kYWw6IEFjdGl2ZU1vZGFsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcXVldWVkTW9kYWw6IEFjdGl2ZU1vZGFsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdG9hc3Q6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG91dGNvbWU6ICdub25lJyB8ICdyZW5haXNzYW5jZScgfCAnaW5kZXBlbmRlbnQnIHwgJ2RlcGVuZGVuY3knID0gJ25vbmUnO1xuICBwcml2YXRlIG91dGNvbWVTdW1tYXJ5ID0gJyc7XG4gIHByaXZhdGUgYmFydGVyVXNlZFRoaXNUdXJuID0gZmFsc2U7XG4gIHByaXZhdGUgaGFzU2F2ZWRSdW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIGF1ZGlvTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIHN0b3BBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdiYW5kdW5nX3RyZWF0eV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDUwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXRQZXJzaXN0ZW5jZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRTZXNzaW9uIHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICAgICAgdGhpcy5oYXNTYXZlZFJ1biA9IEJvb2xlYW4oXG4gICAgICAgIHNhdmVkICYmXG4gICAgICAgICAgdHlwZW9mIHNhdmVkID09PSAnb2JqZWN0JyAmJlxuICAgICAgICAgIE51bWJlci5pc0Zpbml0ZShzYXZlZC50dXJuKSAmJlxuICAgICAgICAgIHNhdmVkLnR1cm4gPCBUSU1FTElORV9ZRUFSUy5sZW5ndGhcbiAgICAgICk7XG4gICAgICBjb25zdCBiZXN0ID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oQkVTVF9TQ09SRV9LRVksIDApO1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUoYmVzdCkgPyBiZXN0IDogMDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuaGFzU2F2ZWRSdW4gPSBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnN0b3BBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgIFtTQVZFX0tFWV06IHRoaXMuYnVpbGRTYXZlUGF5bG9hZCgpLFxuICAgICAgICAgICAgW0JFU1RfU0NPUkVfS0VZXTogTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuY29tcHV0ZVNjb3JlKCkpLFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBbQkVTVF9TQ09SRV9LRVldOiBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgdGhpcy5jb21wdXRlU2NvcmUoKSksXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKCF0aGlzLmF1ZGlvVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuYXVkaW9VbmxvY2tlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIElnbm9yZSBhdXRvcGxheSByZWplY3Rpb24gdW50aWwgbmV4dCBnZXN0dXJlXG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy5hdWRpb0xvYWRlZCkge1xuICAgICAgdGhpcy5hdWRpb0xvYWRlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iYW5kdW5nX3RoZW1lLm1wMycsXG4gICAgICAgICAgc3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wLndhdicsXG4gICAgICAgICAgcGFwZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3BhcGVyLndhdicsXG4gICAgICAgICAgYnVpbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X2J1aWxkLndhdicsXG4gICAgICAgICAgbWlsZXN0b25lOiAnYXNzZXRzL2F1ZGlvL3NmeF9taWxlc3RvbmUud2F2JyxcbiAgICAgICAgICBzdW1taXQ6ICdhc3NldHMvYXVkaW8vc2Z4X3N1bW1pdC53YXYnLFxuICAgICAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBBdWRpbyBvcHRpb25hbCBmYWxsYmFja1xuICAgICAgfVxuICAgIH1cbiAgICB0cnkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgc3RpbGwgbG9ja2VkXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiAnc3RhbXAnIHwgJ3BhcGVyJyB8ICdidWlsZCcgfCAnbWlsZXN0b25lJyB8ICdzdW1taXQnIHwgJ2FsZXJ0Jyk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBiZWZvcmUgYXVkaW8gZGVjb2RlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5Db250aW51ZVNhdmVkUnVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmhhc1NhdmVkUnVuO1xuICB9XG5cbiAgcHVibGljIGdldEJlc3RTY29yZSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmJlc3RTY29yZTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUod2l0aFR1dG9yaWFsID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQW5kU3RhcnRBdWRpbygpO1xuICAgIHRoaXMucGxheVNmeCgnc3RhbXAnKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnR1cm4gPSAwO1xuICAgIHRoaXMudHJlYXN1cnkgPSA2NTtcbiAgICB0aGlzLmRpcGxvbWFjeSA9IDMwO1xuICAgIHRoaXMuc2tpbGxlZENvcnBzID0gNDtcbiAgICB0aGlzLmNpdmljQm9uZHNUdXJucyA9IDA7XG4gICAgdGhpcy5lZHVjYXRpb24gPSAyMjtcbiAgICB0aGlzLmhlYWx0aCA9IDIyO1xuICAgIHRoaXMuY3VsdHVyZSA9IDI0O1xuICAgIHRoaXMuc292ZXJlaWdudHkgPSAyODtcbiAgICB0aGlzLmFjdGlvbnNUYWtlblRoaXNUdXJuID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkUHJvdmluY2VJZCA9IG51bGw7XG4gICAgdGhpcy5wcm92aW5jZXMgPSBjcmVhdGVJbml0aWFsUHJvdmluY2VzKCk7XG4gICAgdGhpcy5yb3V0ZXMgPSBjcmVhdGVJbml0aWFsUm91dGVzKCk7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gd2l0aFR1dG9yaWFsO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gbnVsbDtcbiAgICB0aGlzLnF1ZXVlZE1vZGFsID0gbnVsbDtcbiAgICB0aGlzLm91dGNvbWUgPSAnbm9uZSc7XG4gICAgdGhpcy5vdXRjb21lU3VtbWFyeSA9ICcnO1xuICAgIHRoaXMuYmFydGVyVXNlZFRoaXNUdXJuID0gZmFsc2U7XG4gICAgdGhpcy5oYXNTYXZlZFJ1biA9IGZhbHNlO1xuICAgIGRlbGV0ZVN0YXRlKFNBVkVfS0VZKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgdGhpcy5zaG93VG9hc3QoJzE5NDU6IFdlbGNvbWUgdG8gdGhlIFRyZWF0eSBUYWJsZSEgQ2hhcnQgYW4gaW5kZXBlbmRlbnQgcGF0aC4nKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGNvbnRpbnVlU2F2ZWRHYW1lKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMudW5sb2NrQW5kU3RhcnRBdWRpbygpO1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFNlc3Npb24gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gICAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnBsYXlTZngoJ3BhcGVyJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50dXJuID0gTnVtYmVyLmlzRmluaXRlKHJhdy50dXJuKVxuICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbihUSU1FTElORV9ZRUFSUy5sZW5ndGggLSAxLCByYXcudHVybikpXG4gICAgICA6IDA7XG4gICAgdGhpcy50cmVhc3VyeSA9IE51bWJlci5pc0Zpbml0ZShyYXcudHJlYXN1cnkpID8gcmF3LnRyZWFzdXJ5IDogNjU7XG4gICAgdGhpcy5kaXBsb21hY3kgPSBOdW1iZXIuaXNGaW5pdGUocmF3LmRpcGxvbWFjeSkgPyByYXcuZGlwbG9tYWN5IDogMzA7XG4gICAgdGhpcy5za2lsbGVkQ29ycHMgPSBOdW1iZXIuaXNGaW5pdGUocmF3LnNraWxsZWRDb3JwcykgPyByYXcuc2tpbGxlZENvcnBzIDogNDtcbiAgICB0aGlzLmNpdmljQm9uZHNUdXJucyA9IE51bWJlci5pc0Zpbml0ZShyYXcuY2l2aWNCb25kc1R1cm5zKSA/IHJhdy5jaXZpY0JvbmRzVHVybnMgOiAwO1xuICAgIHRoaXMuZWR1Y2F0aW9uID0gTnVtYmVyLmlzRmluaXRlKHJhdy5lZHVjYXRpb24pID8gcmF3LmVkdWNhdGlvbiA6IDIyO1xuICAgIHRoaXMuaGVhbHRoID0gTnVtYmVyLmlzRmluaXRlKHJhdy5oZWFsdGgpID8gcmF3LmhlYWx0aCA6IDIyO1xuICAgIHRoaXMuY3VsdHVyZSA9IE51bWJlci5pc0Zpbml0ZShyYXcuY3VsdHVyZSkgPyByYXcuY3VsdHVyZSA6IDI0O1xuICAgIHRoaXMuc292ZXJlaWdudHkgPSBOdW1iZXIuaXNGaW5pdGUocmF3LnNvdmVyZWlnbnR5KSA/IHJhdy5zb3ZlcmVpZ250eSA6IDI4O1xuICAgIHRoaXMucHJvdmluY2VzID0gQXJyYXkuaXNBcnJheShyYXcucHJvdmluY2VzKSAmJiByYXcucHJvdmluY2VzLmxlbmd0aCA9PT0gNlxuICAgICAgPyByYXcucHJvdmluY2VzXG4gICAgICA6IGNyZWF0ZUluaXRpYWxQcm92aW5jZXMoKTtcbiAgICB0aGlzLnJvdXRlcyA9IEFycmF5LmlzQXJyYXkocmF3LnJvdXRlcykgJiYgcmF3LnJvdXRlcy5sZW5ndGggPT09IDZcbiAgICAgID8gcmF3LnJvdXRlc1xuICAgICAgOiBjcmVhdGVJbml0aWFsUm91dGVzKCk7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oXG4gICAgICBBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpID8gcmF3LnNlZW5Db25jZXB0cyA6IFtdXG4gICAgKTtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gQm9vbGVhbihyYXcudHV0b3JpYWxBY3RpdmUpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gTnVtYmVyLmlzRmluaXRlKHJhdy50dXRvcmlhbFN0ZXApID8gcmF3LnR1dG9yaWFsU3RlcCA6IDA7XG4gICAgdGhpcy5iYXJ0ZXJVc2VkVGhpc1R1cm4gPSBCb29sZWFuKHJhdy5iYXJ0ZXJVc2VkVGhpc1R1cm4pO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRQcm92aW5jZUlkID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gbnVsbDtcbiAgICB0aGlzLnF1ZXVlZE1vZGFsID0gbnVsbDtcbiAgICB0aGlzLm91dGNvbWUgPSAnbm9uZSc7XG4gICAgdGhpcy5zaG93VG9hc3QoYFJlc3VtZWQgZGlwbG9tYXRpYyBzZXNzaW9uIGluICR7dGhpcy5nZXRZZWFyKCl9LmApO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0WWVhcigpOiBudW1iZXIge1xuICAgIHJldHVybiBUSU1FTElORV9ZRUFSU1tNYXRoLm1pbih0aGlzLnR1cm4sIFRJTUVMSU5FX1lFQVJTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHB1YmxpYyBjb21wdXRlU2NvcmUoKTogbnVtYmVyIHtcbiAgICBjb25zdCBkb21lc3RpY0NvdW50ID0gdGhpcy5yb3V0ZXMuZmlsdGVyKChyKSA9PiByLnN0YXR1cyA9PT0gJ2RvbWVzdGljJykubGVuZ3RoO1xuICAgIGNvbnN0IGJ1aWxkaW5nQ291bnQgPSB0aGlzLnByb3ZpbmNlcy5yZWR1Y2UoKHN1bSwgcCkgPT4gc3VtICsgcC5idWlsZGluZ3MubGVuZ3RoLCAwKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZChcbiAgICAgICh0aGlzLmVkdWNhdGlvbiArIHRoaXMuaGVhbHRoICsgdGhpcy5jdWx0dXJlICsgdGhpcy5zb3ZlcmVpZ250eSkgKiAyICtcbiAgICAgICAgZG9tZXN0aWNDb3VudCAqIDI1ICtcbiAgICAgICAgYnVpbGRpbmdDb3VudCAqIDE1ICtcbiAgICAgICAgdGhpcy5za2lsbGVkQ29ycHMgKiA4XG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgeWVhciA9IHRoaXMuZ2V0WWVhcigpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgdHVybjogdGhpcy50dXJuLFxuICAgICAgbWF4VHVybnM6IFRJTUVMSU5FX1lFQVJTLmxlbmd0aCxcbiAgICAgIHllYXIsXG4gICAgICBlcmFMYWJlbDogRVJBX0xBQkVMU1t5ZWFyXSA/PyAnTmF0aW9uIEJ1aWxkaW5nJyxcbiAgICAgIHRyZWFzdXJ5OiB0aGlzLnRyZWFzdXJ5LFxuICAgICAgZGlwbG9tYWN5OiB0aGlzLmRpcGxvbWFjeSxcbiAgICAgIHNraWxsZWRDb3JwczogdGhpcy5za2lsbGVkQ29ycHMsXG4gICAgICBjaXZpY0JvbmRzVHVybnM6IHRoaXMuY2l2aWNCb25kc1R1cm5zLFxuICAgICAgZWR1Y2F0aW9uOiB0aGlzLmVkdWNhdGlvbixcbiAgICAgIGhlYWx0aDogdGhpcy5oZWFsdGgsXG4gICAgICBjdWx0dXJlOiB0aGlzLmN1bHR1cmUsXG4gICAgICBzb3ZlcmVpZ250eTogdGhpcy5zb3ZlcmVpZ250eSxcbiAgICAgIHNjb3JlOiB0aGlzLmNvbXB1dGVTY29yZSgpLFxuICAgICAgYWN0aW9uc1Rha2VuVGhpc1R1cm46IHRoaXMuYWN0aW9uc1Rha2VuVGhpc1R1cm4sXG4gICAgICBzZWxlY3RlZENhcmRJZDogdGhpcy5zZWxlY3RlZENhcmRJZCxcbiAgICAgIHNlbGVjdGVkUHJvdmluY2VJZDogdGhpcy5zZWxlY3RlZFByb3ZpbmNlSWQsXG4gICAgICBwcm92aW5jZXM6IHRoaXMucHJvdmluY2VzLm1hcCgocCkgPT4gKHsgLi4ucCwgYnVpbGRpbmdzOiBbLi4ucC5idWlsZGluZ3NdIH0pKSxcbiAgICAgIHJvdXRlczogdGhpcy5yb3V0ZXMubWFwKChyKSA9PiAoeyAuLi5yIH0pKSxcbiAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuZnJvbSh0aGlzLnNlZW5Db25jZXB0cyksXG4gICAgICB0dXRvcmlhbEFjdGl2ZTogdGhpcy50dXRvcmlhbEFjdGl2ZSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBhY3RpdmVNb2RhbDogdGhpcy5hY3RpdmVNb2RhbCxcbiAgICAgIHRvYXN0OiB0aGlzLnRvYXN0LFxuICAgICAgb3V0Y29tZTogdGhpcy5vdXRjb21lLFxuICAgICAgb3V0Y29tZVN1bW1hcnk6IHRoaXMub3V0Y29tZVN1bW1hcnksXG4gICAgICBiYXJ0ZXJVc2VkVGhpc1R1cm46IHRoaXMuYmFydGVyVXNlZFRoaXNUdXJuLFxuICAgICAgaXNCYW5kdW5nWWVhcjogeWVhciA9PT0gMTk1NSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wbGF5U2Z4KCdwYXBlcicpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgb3Blbkdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgncGFwZXInKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0geyBraW5kOiAnZ2xvc3NhcnknIH07XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdwYXBlcicpO1xuICAgIGlmICh0aGlzLnF1ZXVlZE1vZGFsKSB7XG4gICAgICB0aGlzLmFjdGl2ZU1vZGFsID0gdGhpcy5xdWV1ZWRNb2RhbDtcbiAgICAgIHRoaXMucXVldWVkTW9kYWwgPSBudWxsO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFjdGl2ZU1vZGFsID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5jZWxTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFByb3ZpbmNlSWQgPSBudWxsO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0QWN0aW9uQ2FyZChjYXJkSWQ6IEFjdGlvbkNhcmRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlTW9kYWwpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBjb25zdCBjYXJkID0gQUNUSU9OX0NBUkRTLmZpbmQoKGMpID0+IGMuaWQgPT09IGNhcmRJZCk7XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy50cmVhc3VyeSA8IGNhcmQudHJlYXN1cnlDb3N0IHx8IHRoaXMuZGlwbG9tYWN5IDwgY2FyZC5kaXBsb21hY3lDb3N0KSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgTmVlZCAke2NhcmQuY29zdExhYmVsfSBmb3IgJHtjYXJkLnRpdGxlfS5gKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoY2FyZC5pZCA9PT0gJ2JpbGF0ZXJhbF9iYXJ0ZXInICYmIHRoaXMuYmFydGVyVXNlZFRoaXNUdXJuKSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnQmlsYXRlcmFsIEJhcnRlciBhbHJlYWR5IGNvbXBsZXRlZCB0aGlzIHR1cm4uJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGNhcmQuaWQgPT09ICdyZWdpb25hbF9hcmJpdHJhdGlvbicpIHtcbiAgICAgIGNvbnN0IGhhc0Rpc3B1dGUgPSB0aGlzLnByb3ZpbmNlcy5zb21lKChwKSA9PiBwLmhhc0JvcmRlckRpc3B1dGUpO1xuICAgICAgaWYgKCFoYXNEaXNwdXRlKSB7XG4gICAgICAgIHRoaXMucGxheVNmeCgnYWxlcnQnKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ0FsbCBpbmhlcml0ZWQgYm9yZGVyIGRpc3B1dGVzIGFyZSBhbHJlYWR5IHBlYWNlZnVsbHkgc2V0dGxlZCEnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5vcGVuQXJiaXRyYXRpb25Nb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChjYXJkLmlkID09PSAnYmlsYXRlcmFsX2JhcnRlcicpIHtcbiAgICAgIHRoaXMub3BlbkJhcnRlck1vZGFsKE5FSUdIQk9SU1swXS5pZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGNhcmQuaWQgPT09ICdjaXZpY19ib25kcycpIHtcbiAgICAgIHRoaXMuZW5hY3RDaXZpY0JvbmRzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gTWFwLXRhcmdldGVkIGNhcmRcbiAgICB0aGlzLnBsYXlTZngoJ3BhcGVyJyk7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDYXJkSWQgPT09IGNhcmRJZCkge1xuICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBjYXJkSWQ7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiBjYXJkSWQgPT09ICdkb21lc3RpY19yYWlsJykge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICB9XG4gICAgICBpZiAoY2FyZC5jb25jZXB0SWQpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KGNhcmQuY29uY2VwdElkKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVSb3V0ZUNsaWNrKHJvdXRlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlTW9kYWwpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBjb25zdCByb3V0ZSA9IHRoaXMucm91dGVzLmZpbmQoKHIpID0+IHIuaWQgPT09IHJvdXRlSWQpO1xuICAgIGlmICghcm91dGUpIHJldHVybjtcblxuICAgIGlmIChyb3V0ZS5zdGF0dXMgPT09ICdkb21lc3RpYycpIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGAke3JvdXRlLmxhYmVsfSBpcyBhbHJlYWR5IGEgdGhyaXZpbmcgRG9tZXN0aWMgUmFpbCBjb3JyaWRvci5gKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCByYWlsQ2FyZCA9IEFDVElPTl9DQVJEUy5maW5kKChjKSA9PiBjLmlkID09PSAnZG9tZXN0aWNfcmFpbCcpITtcbiAgICBpZiAodGhpcy50cmVhc3VyeSA8IHJhaWxDYXJkLnRyZWFzdXJ5Q29zdCkge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdhbGVydCcpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYE5lZWQgJHtyYWlsQ2FyZC50cmVhc3VyeUNvc3R9IFRyZWFzdXJ5IHRvIHVwZ3JhZGUgJHtyb3V0ZS5sYWJlbH0uYCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgd2FzQ29sb25pYWwgPSByb3V0ZS5zdGF0dXMgPT09ICdjb2xvbmlhbF9leHBvcnQnO1xuICAgIHRoaXMudHJlYXN1cnkgLT0gcmFpbENhcmQudHJlYXN1cnlDb3N0O1xuICAgIHJvdXRlLnN0YXR1cyA9ICdkb21lc3RpYyc7XG4gICAgdGhpcy5hY3Rpb25zVGFrZW5UaGlzVHVybiArPSAxO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuXG4gICAgLy8gQWxzbyBhZGQgYSByYWlsIGh1YiB0b2tlbiB0byB0aGUgZGVzdGluYXRpb24gcHJvdmluY2UgaWYgaXQgZG9lc24ndCBoYXZlIG9uZVxuICAgIGNvbnN0IHRhcmdldFByb3YgPSB0aGlzLnByb3ZpbmNlcy5maW5kKChwKSA9PiBwLmlkID09PSByb3V0ZS50byk7XG4gICAgaWYgKHRhcmdldFByb3YgJiYgIXRhcmdldFByb3YuYnVpbGRpbmdzLmluY2x1ZGVzKCdyYWlsX2h1YicpKSB7XG4gICAgICB0YXJnZXRQcm92LmJ1aWxkaW5ncy5wdXNoKCdyYWlsX2h1YicpO1xuICAgIH1cblxuICAgIHRoaXMuYXBwbHlEZWx0YSh7XG4gICAgICBzb3ZlcmVpZ250eTogd2FzQ29sb25pYWwgPyAxMiA6IDksXG4gICAgICB0cmVhc3VyeTogMCxcbiAgICAgIGRpcGxvbWFjeTogMyxcbiAgICB9KTtcblxuICAgIHRoaXMucGxheVNmeCgnYnVpbGQnKTtcbiAgICB0aGlzLmVtaXQoJ3ZmeDpyb3V0ZScsIHJvdXRlLmlkKTtcbiAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgIHdhc0NvbG9uaWFsXG4gICAgICAgID8gYCR7cm91dGUubGFiZWx9IGNvbnZlcnRlZCBmcm9tIENvbG9uaWFsIEV4cG9ydCB0byBEb21lc3RpYyBSYWlsISAoKzEyIFNvdmVyZWlnbnR5KWBcbiAgICAgICAgOiBgJHtyb3V0ZS5sYWJlbH0gb3BlbmVkIGFzIGEgRG9tZXN0aWMgUmFpbCBjb3JyaWRvciEgKCs5IFNvdmVyZWlnbnR5KWBcbiAgICApO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPD0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIH1cblxuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZk5ldygnZXhwb3J0X2Vjb25vbXknKTtcbiAgICB0aGlzLnNhdmVDaGVja3BvaW50KCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVQcm92aW5jZUNsaWNrKHByb3ZpbmNlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlTW9kYWwpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBjb25zdCBwcm92ID0gdGhpcy5wcm92aW5jZXMuZmluZCgocCkgPT4gcC5pZCA9PT0gcHJvdmluY2VJZCk7XG4gICAgaWYgKCFwcm92KSByZXR1cm47XG5cbiAgICAvLyBJZiB0YXBwaW5nIE5vcnRoZXJuIEZyb250aWVyIHdpdGggYm9yZGVyIGRpc3B1dGUgYW5kIG5vIGJ1aWxkaW5nIGNhcmQgc2VsZWN0ZWQsIG9wZW4gQXJiaXRyYXRpb24hXG4gICAgaWYgKFxuICAgICAgcHJvdi5oYXNCb3JkZXJEaXNwdXRlICYmXG4gICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkICE9PSAnYnVpbGRfdW5pdmVyc2l0eScgJiZcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgIT09ICdidWlsZF9jbGluaWMnICYmXG4gICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkICE9PSAnZnVuZF9hcmNoaXZlJ1xuICAgICkge1xuICAgICAgdGhpcy5vcGVuQXJiaXRyYXRpb25Nb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGNhcmRJZCA9IHRoaXMuc2VsZWN0ZWRDYXJkSWQ7XG4gICAgaWYgKFxuICAgICAgY2FyZElkID09PSAnYnVpbGRfdW5pdmVyc2l0eScgfHxcbiAgICAgIGNhcmRJZCA9PT0gJ2J1aWxkX2NsaW5pYycgfHxcbiAgICAgIGNhcmRJZCA9PT0gJ2Z1bmRfYXJjaGl2ZSdcbiAgICApIHtcbiAgICAgIHRoaXMuYnVpbGRPblByb3ZpbmNlKHByb3YsIGNhcmRJZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RlZFByb3ZpbmNlSWQgPSB0aGlzLnNlbGVjdGVkUHJvdmluY2VJZCA9PT0gcHJvdmluY2VJZCA/IG51bGwgOiBwcm92aW5jZUlkO1xuICAgIHRoaXMucGxheVNmeCgncGFwZXInKTtcbiAgICBjb25zdCBidWlsdE5hbWVzID1cbiAgICAgIHByb3YuYnVpbGRpbmdzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBwcm92LmJ1aWxkaW5ncy5tYXAoKGIpID0+IHRoaXMuZm9ybWF0QnVpbGRpbmdOYW1lKGIpKS5qb2luKCcsICcpXG4gICAgICAgIDogJ05vIGNpdmljIGluc3RpdHV0aW9ucyB5ZXQnO1xuICAgIHRoaXMuc2hvd1RvYXN0KGAke3Byb3YubmFtZX0gKCR7cHJvdi5zdWJ0aXRsZX0pOiAke2J1aWx0TmFtZXN9LiBTZWxlY3QgYSBjYXJkIGJlbG93IHRvIGJ1aWxkLmApO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlTmVpZ2hib3JDbGljayhuZWlnaGJvcklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZU1vZGFsKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gICAgaWYgKHRoaXMuYmFydGVyVXNlZFRoaXNUdXJuKSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnWW91IGFscmVhZHkgY29tcGxldGVkIGEgQmlsYXRlcmFsIEJhcnRlciBwYWN0IHRoaXMgdHVybi4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5vcGVuQmFydGVyTW9kYWwobmVpZ2hib3JJZCk7XG4gIH1cblxuICBwdWJsaWMgZXhlY3V0ZUJhcnRlck9mZmVyKG5laWdoYm9ySWQ6IHN0cmluZywgb2ZmZXJJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbmVpZ2hib3IgPSBORUlHSEJPUlMuZmluZCgobikgPT4gbi5pZCA9PT0gbmVpZ2hib3JJZCk7XG4gICAgY29uc3Qgb2ZmZXIgPSBuZWlnaGJvcj8ub2ZmZXJzLmZpbmQoKG8pID0+IG8uaWQgPT09IG9mZmVySWQpO1xuICAgIGlmICghbmVpZ2hib3IgfHwgIW9mZmVyKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZGlwbG9tYWN5IDwgb2ZmZXIuZGlwbG9tYWN5Q29zdCkge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdhbGVydCcpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYE5lZWQgJHtvZmZlci5kaXBsb21hY3lDb3N0fSBEaXBsb21hY3kgZm9yIHRoaXMgYmFydGVyIHBhY3QuYCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZGlwbG9tYWN5IC09IG9mZmVyLmRpcGxvbWFjeUNvc3Q7XG4gICAgdGhpcy5iYXJ0ZXJVc2VkVGhpc1R1cm4gPSB0cnVlO1xuICAgIHRoaXMuYWN0aW9uc1Rha2VuVGhpc1R1cm4gKz0gMTtcbiAgICB0aGlzLmFwcGx5RGVsdGEob2ZmZXIuZWZmZWN0cyk7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9IG51bGw7XG4gICAgdGhpcy5wbGF5U2Z4KCdzdGFtcCcpO1xuICAgIHRoaXMuZW1pdCgndmZ4Om5laWdoYm9yJywgbmVpZ2hib3IuaWQpO1xuICAgIHRoaXMuc2hvd1RvYXN0KGAke25laWdoYm9yLm5hbWV9OiAke29mZmVyLnRpdGxlfSBzaWduZWQhYCk7XG4gICAgdGhpcy5zYXZlQ2hlY2twb2ludCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZXhlY3V0ZUFyYml0cmF0aW9uQ2hvaWNlKGNob2ljZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjaG9pY2UgPSBBUkJJVFJBVElPTl9DQVNFUy5maW5kKChjKSA9PiBjLmlkID09PSBjaG9pY2VJZCk7XG4gICAgaWYgKCFjaG9pY2UpIHJldHVybjtcbiAgICBjb25zdCBhcmJDYXJkID0gQUNUSU9OX0NBUkRTLmZpbmQoKGMpID0+IGMuaWQgPT09ICdyZWdpb25hbF9hcmJpdHJhdGlvbicpITtcbiAgICBpZiAodGhpcy5kaXBsb21hY3kgPCBhcmJDYXJkLmRpcGxvbWFjeUNvc3QpIHtcbiAgICAgIHRoaXMucGxheVNmeCgnYWxlcnQnKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBOZWVkICR7YXJiQ2FyZC5kaXBsb21hY3lDb3N0fSBEaXBsb21hY3kgZm9yIFJlZ2lvbmFsIEFyYml0cmF0aW9uLmApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmRpcGxvbWFjeSAtPSBhcmJDYXJkLmRpcGxvbWFjeUNvc3Q7XG4gICAgdGhpcy5hY3Rpb25zVGFrZW5UaGlzVHVybiArPSAxO1xuICAgIHRoaXMuYXBwbHlEZWx0YShjaG9pY2UuZWZmZWN0cyk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHJvdmluY2VzKSB7XG4gICAgICBpZiAocC5oYXNCb3JkZXJEaXNwdXRlKSB7XG4gICAgICAgIHAuaGFzQm9yZGVyRGlzcHV0ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLmVtaXQoJ3ZmeDpwcm92aW5jZScsIHAuaWQpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gbnVsbDtcbiAgICB0aGlzLnBsYXlTZngoJ21pbGVzdG9uZScpO1xuICAgIHRoaXMuc2hvd1RvYXN0KGNob2ljZS50b2FzdFRleHQpO1xuICAgIHRoaXMuc2F2ZUNoZWNrcG9pbnQoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc29sdmVFdmVudENob2ljZShjaG9pY2U6IEV2ZW50Q2hvaWNlKTogdm9pZCB7XG4gICAgaWYgKGNob2ljZS50cmVhc3VyeUNvc3QgJiYgdGhpcy50cmVhc3VyeSA8IGNob2ljZS50cmVhc3VyeUNvc3QpIHtcbiAgICAgIHRoaXMucGxheVNmeCgnYWxlcnQnKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBOZWVkICR7Y2hvaWNlLnRyZWFzdXJ5Q29zdH0gVHJlYXN1cnkgZm9yIHRoaXMgb3B0aW9uLmApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoY2hvaWNlLmRpcGxvbWFjeUNvc3QgJiYgdGhpcy5kaXBsb21hY3kgPCBjaG9pY2UuZGlwbG9tYWN5Q29zdCkge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdhbGVydCcpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYE5lZWQgJHtjaG9pY2UuZGlwbG9tYWN5Q29zdH0gRGlwbG9tYWN5IGZvciB0aGlzIG9wdGlvbi5gKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGNob2ljZS50cmVhc3VyeUNvc3QpIHRoaXMudHJlYXN1cnkgLT0gY2hvaWNlLnRyZWFzdXJ5Q29zdDtcbiAgICBpZiAoY2hvaWNlLmRpcGxvbWFjeUNvc3QpIHRoaXMuZGlwbG9tYWN5IC09IGNob2ljZS5kaXBsb21hY3lDb3N0O1xuICAgIGlmIChjaG9pY2UuYWN0aXZhdGVDaXZpY0JvbmRzKSB7XG4gICAgICB0aGlzLmNpdmljQm9uZHNUdXJucyA9IE1hdGgubWF4KHRoaXMuY2l2aWNCb25kc1R1cm5zLCBjaG9pY2UuYWN0aXZhdGVDaXZpY0JvbmRzKTtcbiAgICB9XG4gICAgaWYgKGNob2ljZS5yZXNvbHZlQm9yZGVyRGlzcHV0ZSkge1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHJvdmluY2VzKSB7XG4gICAgICAgIHAuaGFzQm9yZGVyRGlzcHV0ZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmFwcGx5RGVsdGEoY2hvaWNlLmVmZmVjdHMpO1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSBudWxsO1xuICAgIHRoaXMucGxheVNmeCgnc3RhbXAnKTtcbiAgICB0aGlzLnNob3dUb2FzdChjaG9pY2UudG9hc3RUZXh0KTtcbiAgICB0aGlzLmNoZWNrRWFybHlMb3NzKCk7XG4gICAgdGhpcy5zYXZlQ2hlY2twb2ludCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVR1cm4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVNb2RhbCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrQW5kU3RhcnRBdWRpbygpO1xuXG4gICAgLy8gQ29tcGxldGUgdHV0b3JpYWwgaWYgb24gc3RlcCAzXG4gICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPj0gMykge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIEVuZCBvZiAxOTc1P1xuICAgIGlmICh0aGlzLnR1cm4gPj0gVElNRUxJTkVfWUVBUlMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5maW5pc2hHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50dXJuICs9IDE7XG4gICAgdGhpcy5hY3Rpb25zVGFrZW5UaGlzVHVybiA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgdGhpcy5iYXJ0ZXJVc2VkVGhpc1R1cm4gPSBmYWxzZTtcblxuICAgIC8vIEVjb25vbXkgJiBJbnN0aXR1dGlvbiBJbmNvbWVcbiAgICBjb25zdCBkb21lc3RpY1JvdXRlcyA9IHRoaXMucm91dGVzLmZpbHRlcigocikgPT4gci5zdGF0dXMgPT09ICdkb21lc3RpYycpLmxlbmd0aDtcbiAgICBjb25zdCBjb2xvbmlhbFJvdXRlcyA9IHRoaXMucm91dGVzLmZpbHRlcigocikgPT4gci5zdGF0dXMgPT09ICdjb2xvbmlhbF9leHBvcnQnKS5sZW5ndGg7XG4gICAgY29uc3QgdW5pdmVyc2l0aWVzID0gdGhpcy5jb3VudEJ1aWxkaW5nKCd1bml2ZXJzaXR5Jyk7XG4gICAgY29uc3QgY2xpbmljcyA9IHRoaXMuY291bnRCdWlsZGluZygnY2xpbmljJyk7XG4gICAgY29uc3QgYXJjaGl2ZXMgPSB0aGlzLmNvdW50QnVpbGRpbmcoJ2FyY2hpdmUnKTtcblxuICAgIGNvbnN0IHRyZWFzdXJ5R2FpbiA9IDE2ICsgZG9tZXN0aWNSb3V0ZXMgKiA3IC0gY29sb25pYWxSb3V0ZXMgKiAzO1xuICAgIGNvbnN0IGRpcGxvbWFjeUdhaW4gPSA4ICsgYXJjaGl2ZXMgKiAyICsgKHRoaXMuZ2V0WWVhcigpID49IDE5NTUgPyA0IDogMCk7XG4gICAgY29uc3QgZWR1R2FpbiA9IHVuaXZlcnNpdGllcyAqIDM7XG4gICAgY29uc3QgaGVhbHRoR2FpbiA9IGNsaW5pY3MgKiAzO1xuICAgIGNvbnN0IGN1bHR1cmVHYWluID0gYXJjaGl2ZXMgKiAzO1xuICAgIGNvbnN0IHNvdkRlbHRhID0gY29sb25pYWxSb3V0ZXMgPiAwID8gLTIgOiAzO1xuXG4gICAgLy8gQnJhaW4gZHJhaW4gY2hlY2sgaWYgbm8gQ2l2aWMgU2VydmljZSBCb25kcyBhY3RpdmVcbiAgICBsZXQgYnJhaW5EcmFpbk5vdGUgPSAnJztcbiAgICBpZiAodGhpcy5jaXZpY0JvbmRzVHVybnMgPiAwKSB7XG4gICAgICB0aGlzLmNpdmljQm9uZHNUdXJucyAtPSAxO1xuICAgIH0gZWxzZSBpZiAodGhpcy5za2lsbGVkQ29ycHMgPiAyICYmIHRoaXMudHVybiA+PSAyKSB7XG4gICAgICB0aGlzLnNraWxsZWRDb3JwcyA9IE1hdGgubWF4KDEsIHRoaXMuc2tpbGxlZENvcnBzIC0gMSk7XG4gICAgICBicmFpbkRyYWluTm90ZSA9ICcgXHUyMDIyIDEgc3BlY2lhbGlzdCBsZWZ0IGFicm9hZCAoaXNzdWUgQ2l2aWMgQm9uZHMgdG8gcmV0YWluISknO1xuICAgIH1cblxuICAgIHRoaXMuYXBwbHlEZWx0YSh7XG4gICAgICB0cmVhc3VyeTogTWF0aC5tYXgoOCwgdHJlYXN1cnlHYWluKSxcbiAgICAgIGRpcGxvbWFjeTogZGlwbG9tYWN5R2FpbixcbiAgICAgIGVkdWNhdGlvbjogZWR1R2FpbixcbiAgICAgIGhlYWx0aDogaGVhbHRoR2FpbixcbiAgICAgIGN1bHR1cmU6IGN1bHR1cmVHYWluLFxuICAgICAgc292ZXJlaWdudHk6IHNvdkRlbHRhLFxuICAgIH0pO1xuXG4gICAgY29uc3QgbmV3WWVhciA9IHRoaXMuZ2V0WWVhcigpO1xuICAgIGlmIChuZXdZZWFyID09PSAxOTU1KSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ3N1bW1pdCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ3N0YW1wJyk7XG4gICAgfVxuXG4gICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICBgWWVhciAke25ld1llYXJ9OiArJHtNYXRoLm1heCg4LCB0cmVhc3VyeUdhaW4pfSBUcmVhc3VyeSwgKyR7ZGlwbG9tYWN5R2Fpbn0gRGlwbG9tYWN5JHticmFpbkRyYWluTm90ZX1gXG4gICAgKTtcblxuICAgIGlmICh0aGlzLmNoZWNrRWFybHlMb3NzKCkpIHtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVHJpZ2dlciBzY2hlZHVsZWQgaGlzdG9yaWNhbCBldmVudCBpZiBvbmUgZXhpc3RzIGZvciB0aGlzIHllYXJcbiAgICBjb25zdCBzY2hlZHVsZWQgPSBTQ0hFRFVMRURfRVZFTlRTW25ld1llYXJdO1xuICAgIGlmIChzY2hlZHVsZWQpIHtcbiAgICAgIGlmIChzY2hlZHVsZWQuY29uY2VwdElkICYmICF0aGlzLnNlZW5Db25jZXB0cy5oYXMoc2NoZWR1bGVkLmNvbmNlcHRJZCkpIHtcbiAgICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKHNjaGVkdWxlZC5jb25jZXB0SWQpO1xuICAgICAgICB0aGlzLmFjdGl2ZU1vZGFsID0geyBraW5kOiAnY29uY2VwdCcsIGNvbmNlcHRJZDogc2NoZWR1bGVkLmNvbmNlcHRJZCB9O1xuICAgICAgICB0aGlzLnF1ZXVlZE1vZGFsID0geyBraW5kOiAnZXZlbnQnLCBldmVudDogc2NoZWR1bGVkIH07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFjdGl2ZU1vZGFsID0geyBraW5kOiAnZXZlbnQnLCBldmVudDogc2NoZWR1bGVkIH07XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zYXZlQ2hlY2twb2ludCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkT25Qcm92aW5jZShcbiAgICBwcm92OiBQcm92aW5jZSxcbiAgICBjYXJkSWQ6ICdidWlsZF91bml2ZXJzaXR5JyB8ICdidWlsZF9jbGluaWMnIHwgJ2Z1bmRfYXJjaGl2ZSdcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZCA9IEFDVElPTl9DQVJEUy5maW5kKChjKSA9PiBjLmlkID09PSBjYXJkSWQpITtcbiAgICBjb25zdCBidWlsZGluZ01hcDogUmVjb3JkPHR5cGVvZiBjYXJkSWQsIEJ1aWxkaW5nVHlwZT4gPSB7XG4gICAgICBidWlsZF91bml2ZXJzaXR5OiAndW5pdmVyc2l0eScsXG4gICAgICBidWlsZF9jbGluaWM6ICdjbGluaWMnLFxuICAgICAgZnVuZF9hcmNoaXZlOiAnYXJjaGl2ZScsXG4gICAgfTtcbiAgICBjb25zdCBiVHlwZSA9IGJ1aWxkaW5nTWFwW2NhcmRJZF07XG5cbiAgICBpZiAocHJvdi5idWlsZGluZ3MuaW5jbHVkZXMoYlR5cGUpKSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgJHtwcm92Lm5hbWV9IGFscmVhZHkgaGFzIGEgJHt0aGlzLmZvcm1hdEJ1aWxkaW5nTmFtZShiVHlwZSl9LiBDaG9vc2UgYW5vdGhlciBwcm92aW5jZS5gKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50cmVhc3VyeSA8IGNhcmQudHJlYXN1cnlDb3N0IHx8IHRoaXMuZGlwbG9tYWN5IDwgY2FyZC5kaXBsb21hY3lDb3N0KSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgTmVlZCAke2NhcmQuY29zdExhYmVsfSB0byBidWlsZCAke2NhcmQudGl0bGV9LmApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudHJlYXN1cnkgLT0gY2FyZC50cmVhc3VyeUNvc3Q7XG4gICAgdGhpcy5kaXBsb21hY3kgLT0gY2FyZC5kaXBsb21hY3lDb3N0O1xuICAgIHByb3YuYnVpbGRpbmdzLnB1c2goYlR5cGUpO1xuICAgIHRoaXMuYWN0aW9uc1Rha2VuVGhpc1R1cm4gKz0gMTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkUHJvdmluY2VJZCA9IHByb3YuaWQ7XG5cbiAgICBpZiAoYlR5cGUgPT09ICd1bml2ZXJzaXR5Jykge1xuICAgICAgdGhpcy5hcHBseURlbHRhKHsgZWR1Y2F0aW9uOiAxNiwgc2tpbGxlZENvcnBzOiAyIH0pO1xuICAgIH0gZWxzZSBpZiAoYlR5cGUgPT09ICdjbGluaWMnKSB7XG4gICAgICB0aGlzLmFwcGx5RGVsdGEoeyBoZWFsdGg6IDE2LCBza2lsbGVkQ29ycHM6IDEgfSk7XG4gICAgfSBlbHNlIGlmIChiVHlwZSA9PT0gJ2FyY2hpdmUnKSB7XG4gICAgICB0aGlzLmFwcGx5RGVsdGEoeyBjdWx0dXJlOiAxOCwgc292ZXJlaWdudHk6IDYgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5wbGF5U2Z4KCdidWlsZCcpO1xuICAgIHRoaXMuZW1pdCgndmZ4OnByb3ZpbmNlJywgcHJvdi5pZCk7XG4gICAgdGhpcy5zaG93VG9hc3QoYCR7Y2FyZC50aXRsZX0gb3BlbmVkIGluICR7cHJvdi5uYW1lfSFgKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgfVxuXG4gICAgaWYgKGNhcmQuY29uY2VwdElkKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoY2FyZC5jb25jZXB0SWQpO1xuICAgIH1cblxuICAgIHRoaXMuc2F2ZUNoZWNrcG9pbnQoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbmFjdENpdmljQm9uZHMoKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZCA9IEFDVElPTl9DQVJEUy5maW5kKChjKSA9PiBjLmlkID09PSAnY2l2aWNfYm9uZHMnKSE7XG4gICAgdGhpcy50cmVhc3VyeSAtPSBjYXJkLnRyZWFzdXJ5Q29zdDtcbiAgICB0aGlzLmRpcGxvbWFjeSAtPSBjYXJkLmRpcGxvbWFjeUNvc3Q7XG4gICAgdGhpcy5jaXZpY0JvbmRzVHVybnMgPSBNYXRoLm1pbig2LCB0aGlzLmNpdmljQm9uZHNUdXJucyArIDMpO1xuICAgIHRoaXMuYWN0aW9uc1Rha2VuVGhpc1R1cm4gKz0gMTtcbiAgICB0aGlzLmFwcGx5RGVsdGEoeyBza2lsbGVkQ29ycHM6IDIsIGVkdWNhdGlvbjogOCwgaGVhbHRoOiA4IH0pO1xuICAgIHRoaXMucGxheVNmeCgnbWlsZXN0b25lJyk7XG4gICAgdGhpcy5zaG93VG9hc3QoJ0NpdmljIFNlcnZpY2UgQm9uZHMgaXNzdWVkISBTa2lsbGVkIENvcnBzIHByb3RlY3RlZCBmb3IgMyB0dXJucy4nKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ2NpdmljX3NlcnZpY2VfYm9uZHMnKTtcbiAgICB0aGlzLnNhdmVDaGVja3BvaW50KCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkJhcnRlck1vZGFsKG5laWdoYm9ySWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgncGFwZXInKTtcbiAgICBjb25zdCBtb2RhbDogQWN0aXZlTW9kYWwgPSB7IGtpbmQ6ICdiYXJ0ZXInLCBuZWlnaGJvcklkIH07XG4gICAgaWYgKCF0aGlzLnNlZW5Db25jZXB0cy5oYXMoJ2JpbGF0ZXJhbF9iYXJ0ZXInKSkge1xuICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKCdiaWxhdGVyYWxfYmFydGVyJyk7XG4gICAgICB0aGlzLmFjdGl2ZU1vZGFsID0geyBraW5kOiAnY29uY2VwdCcsIGNvbmNlcHRJZDogJ2JpbGF0ZXJhbF9iYXJ0ZXInIH07XG4gICAgICB0aGlzLnF1ZXVlZE1vZGFsID0gbW9kYWw7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWN0aXZlTW9kYWwgPSBtb2RhbDtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkFyYml0cmF0aW9uTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdwYXBlcicpO1xuICAgIGNvbnN0IG1vZGFsOiBBY3RpdmVNb2RhbCA9IHsga2luZDogJ2FyYml0cmF0aW9uJyB9O1xuICAgIGlmICghdGhpcy5zZWVuQ29uY2VwdHMuaGFzKCdyZWdpb25hbF9hcmJpdHJhdGlvbicpKSB7XG4gICAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoJ3JlZ2lvbmFsX2FyYml0cmF0aW9uJyk7XG4gICAgICB0aGlzLmFjdGl2ZU1vZGFsID0geyBraW5kOiAnY29uY2VwdCcsIGNvbmNlcHRJZDogJ3JlZ2lvbmFsX2FyYml0cmF0aW9uJyB9O1xuICAgICAgdGhpcy5xdWV1ZWRNb2RhbCA9IG1vZGFsO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFjdGl2ZU1vZGFsID0gbW9kYWw7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0SWZOZXcoY29uY2VwdElkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoY29uY2VwdElkKTtcbiAgICBpZiAoIXRoaXMuYWN0aXZlTW9kYWwpIHtcbiAgICAgIHRoaXMuYWN0aXZlTW9kYWwgPSB7IGtpbmQ6ICdjb25jZXB0JywgY29uY2VwdElkIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseURlbHRhKGRlbHRhOiBQYXJ0aWFsPFJlc291cmNlRGVsdGE+KTogdm9pZCB7XG4gICAgY29uc3QgcHJldlJlYWNoZWQgPSB0aGlzLmNvdW50UmVhY2hlZE1pbGVzdG9uZXMoKTtcbiAgICBpZiAoZGVsdGEudHJlYXN1cnkpIHRoaXMudHJlYXN1cnkgPSBNYXRoLm1heCgwLCB0aGlzLnRyZWFzdXJ5ICsgZGVsdGEudHJlYXN1cnkpO1xuICAgIGlmIChkZWx0YS5kaXBsb21hY3kpIHRoaXMuZGlwbG9tYWN5ID0gTWF0aC5tYXgoMCwgdGhpcy5kaXBsb21hY3kgKyBkZWx0YS5kaXBsb21hY3kpO1xuICAgIGlmIChkZWx0YS5za2lsbGVkQ29ycHMpIHRoaXMuc2tpbGxlZENvcnBzID0gTWF0aC5tYXgoMCwgdGhpcy5za2lsbGVkQ29ycHMgKyBkZWx0YS5za2lsbGVkQ29ycHMpO1xuICAgIGlmIChkZWx0YS5lZHVjYXRpb24pIHRoaXMuZWR1Y2F0aW9uID0gdGhpcy5jbGFtcE1ldGVyKHRoaXMuZWR1Y2F0aW9uICsgZGVsdGEuZWR1Y2F0aW9uKTtcbiAgICBpZiAoZGVsdGEuaGVhbHRoKSB0aGlzLmhlYWx0aCA9IHRoaXMuY2xhbXBNZXRlcih0aGlzLmhlYWx0aCArIGRlbHRhLmhlYWx0aCk7XG4gICAgaWYgKGRlbHRhLmN1bHR1cmUpIHRoaXMuY3VsdHVyZSA9IHRoaXMuY2xhbXBNZXRlcih0aGlzLmN1bHR1cmUgKyBkZWx0YS5jdWx0dXJlKTtcbiAgICBpZiAoZGVsdGEuc292ZXJlaWdudHkpIHRoaXMuc292ZXJlaWdudHkgPSB0aGlzLmNsYW1wTWV0ZXIodGhpcy5zb3ZlcmVpZ250eSArIGRlbHRhLnNvdmVyZWlnbnR5KTtcblxuICAgIGlmICh0aGlzLmNvdW50UmVhY2hlZE1pbGVzdG9uZXMoKSA+IHByZXZSZWFjaGVkKSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ21pbGVzdG9uZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY291bnRSZWFjaGVkTWlsZXN0b25lcygpOiBudW1iZXIge1xuICAgIGxldCBuID0gMDtcbiAgICBpZiAodGhpcy5lZHVjYXRpb24gPj0gTUlMRVNUT05FX1RBUkdFVCkgbisrO1xuICAgIGlmICh0aGlzLmhlYWx0aCA+PSBNSUxFU1RPTkVfVEFSR0VUKSBuKys7XG4gICAgaWYgKHRoaXMuY3VsdHVyZSA+PSBNSUxFU1RPTkVfVEFSR0VUKSBuKys7XG4gICAgaWYgKHRoaXMuc292ZXJlaWdudHkgPj0gTUlMRVNUT05FX1RBUkdFVCkgbisrO1xuICAgIHJldHVybiBuO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0Vhcmx5TG9zcygpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zb3ZlcmVpZ250eSA8PSAwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLm91dGNvbWUgPSAnZGVwZW5kZW5jeSc7XG4gICAgICB0aGlzLm91dGNvbWVTdW1tYXJ5ID1cbiAgICAgICAgJ1NvdmVyZWlnbnR5IGZlbGwgdG8gemVybyB1bmRlciBleHRlcm5hbCBwcmVzc3VyZSBhbmQgY29sb25pYWwgZXhwb3J0IGRyYWluLiBUcnkgY29udmVydGluZyBleHBvcnQgcmFpbHdheXMgZWFybHkgYW5kIHVwaG9sZGluZyB0aGUgVGVuIFByaW5jaXBsZXMgb2YgQmFuZHVuZyEnO1xuICAgICAgdGhpcy5hY3RpdmVNb2RhbCA9IG51bGw7XG4gICAgICB0aGlzLnBsYXlTZngoJ2FsZXJ0Jyk7XG4gICAgICBkZWxldGVTdGF0ZShTQVZFX0tFWSkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoR2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9IG51bGw7XG4gICAgY29uc3QgYXZnID0gKHRoaXMuZWR1Y2F0aW9uICsgdGhpcy5oZWFsdGggKyB0aGlzLmN1bHR1cmUgKyB0aGlzLnNvdmVyZWlnbnR5KSAvIDQ7XG4gICAgY29uc3QgcmVhY2hlZCA9IHRoaXMuY291bnRSZWFjaGVkTWlsZXN0b25lcygpO1xuXG4gICAgaWYgKHJlYWNoZWQgPT09IDQpIHtcbiAgICAgIHRoaXMub3V0Y29tZSA9ICdyZW5haXNzYW5jZSc7XG4gICAgICB0aGlzLm91dGNvbWVTdW1tYXJ5ID1cbiAgICAgICAgJ05vbi1BbGlnbmVkIFJlbmFpc3NhbmNlISBCZXR3ZWVuIDE5NDUgYW5kIDE5NzUsIHlvdXIgcmVwdWJsaWMgdHJhbnNmb3JtZWQgY29sb25pYWwgZXhwb3J0IHRyYWNrcyBpbnRvIHRocml2aW5nIGRvbWVzdGljIGluZnJhc3RydWN0dXJlLCBoaXQgZXZlcnkgRWR1Y2F0aW9uLCBIZWFsdGgsIEN1bHR1cmUsIGFuZCBTb3ZlcmVpZ250eSBtaWxlc3RvbmUsIGFuZCBsZWQgdGhlIEJhbmR1bmcgc3Bpcml0IHdpdGggZGlnbml0eS4nO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdzdW1taXQnKTtcbiAgICB9IGVsc2UgaWYgKGF2ZyA+PSA2MCAmJiB0aGlzLnNvdmVyZWlnbnR5ID49IDU1KSB7XG4gICAgICB0aGlzLm91dGNvbWUgPSAnaW5kZXBlbmRlbnQnO1xuICAgICAgdGhpcy5vdXRjb21lU3VtbWFyeSA9XG4gICAgICAgICdJbmRlcGVuZGVudCBSZXB1YmxpYyBFc3RhYmxpc2hlZCEgWW91ciBuYXRpb24gcHJlc2VydmVkIGl0cyBzb3ZlcmVpZ250eSBhbmQgYnVpbHQgbGFzdGluZyB1bml2ZXJzaXRpZXMsIGNsaW5pY3MsIGFuZCBhcmNoaXZlcy4gUGxheSBhZ2FpbiB0byByZWFjaCA3NSsgYWNyb3NzIGFsbCBmb3VyIHBpbGxhcnMhJztcbiAgICAgIHRoaXMucGxheVNmeCgnbWlsZXN0b25lJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3V0Y29tZSA9ICdkZXBlbmRlbmN5JztcbiAgICAgIHRoaXMub3V0Y29tZVN1bW1hcnkgPVxuICAgICAgICAnRWNvbm9taWMgU3RyYWluIGJ5IDE5NzUuIFlvdXIgbmV3bHkgaW5kZXBlbmRlbnQgbmF0aW9uIHN1cnZpdmVkLCBidXQgdW5maW5pc2hlZCBkb21lc3RpYyByYWlscyBhbmQgdW5kZXJmdW5kZWQgcHVibGljIGluc3RpdHV0aW9ucyBsZWZ0IGtleSBtaWxlc3RvbmVzIHNob3J0IG9mIDc1LiBUcnkgaW52ZXN0aW5nIGVhcmxpZXIgaW4gZG9tZXN0aWMgcmFpbCBhbmQgYmlsYXRlcmFsIGJhcnRlciEnO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdhbGVydCcpO1xuICAgIH1cblxuICAgIGNvbnN0IGZpbmFsU2NvcmUgPSB0aGlzLmNvbXB1dGVTY29yZSgpO1xuICAgIGlmIChmaW5hbFNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gZmluYWxTY29yZTtcbiAgICAgIHNhdmVTdGF0ZShCRVNUX1NDT1JFX0tFWSwgdGhpcy5iZXN0U2NvcmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgZGVsZXRlU3RhdGUoU0FWRV9LRVkpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB0aGlzLmhhc1NhdmVkUnVuID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY291bnRCdWlsZGluZyh0eXBlOiBCdWlsZGluZ1R5cGUpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnByb3ZpbmNlcy5yZWR1Y2UoXG4gICAgICAoc3VtLCBwKSA9PiBzdW0gKyAocC5idWlsZGluZ3MuaW5jbHVkZXModHlwZSkgPyAxIDogMCksXG4gICAgICAwXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZm9ybWF0QnVpbGRpbmdOYW1lKHR5cGU6IEJ1aWxkaW5nVHlwZSk6IHN0cmluZyB7XG4gICAgc3dpdGNoICh0eXBlKSB7XG4gICAgICBjYXNlICd1bml2ZXJzaXR5JzpcbiAgICAgICAgcmV0dXJuICdQdWJsaWMgVW5pdmVyc2l0eSc7XG4gICAgICBjYXNlICdjbGluaWMnOlxuICAgICAgICByZXR1cm4gJ0hlYWx0aCBDbGluaWMnO1xuICAgICAgY2FzZSAnYXJjaGl2ZSc6XG4gICAgICAgIHJldHVybiAnTmF0aW9uYWwgQXJjaGl2ZSc7XG4gICAgICBjYXNlICdyYWlsX2h1Yic6XG4gICAgICAgIHJldHVybiAnRG9tZXN0aWMgUmFpbCBIdWInO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xhbXBNZXRlcih2OiBudW1iZXIpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQodikpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdCA9IG1zZztcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3QgPSBudWxsO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9LCA0NDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlUGF5bG9hZCgpOiBTYXZlZFNlc3Npb24ge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgdHVybjogdGhpcy50dXJuLFxuICAgICAgdHJlYXN1cnk6IHRoaXMudHJlYXN1cnksXG4gICAgICBkaXBsb21hY3k6IHRoaXMuZGlwbG9tYWN5LFxuICAgICAgc2tpbGxlZENvcnBzOiB0aGlzLnNraWxsZWRDb3JwcyxcbiAgICAgIGNpdmljQm9uZHNUdXJuczogdGhpcy5jaXZpY0JvbmRzVHVybnMsXG4gICAgICBlZHVjYXRpb246IHRoaXMuZWR1Y2F0aW9uLFxuICAgICAgaGVhbHRoOiB0aGlzLmhlYWx0aCxcbiAgICAgIGN1bHR1cmU6IHRoaXMuY3VsdHVyZSxcbiAgICAgIHNvdmVyZWlnbnR5OiB0aGlzLnNvdmVyZWlnbnR5LFxuICAgICAgcHJvdmluY2VzOiB0aGlzLnByb3ZpbmNlcyxcbiAgICAgIHJvdXRlczogdGhpcy5yb3V0ZXMsXG4gICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmZyb20odGhpcy5zZWVuQ29uY2VwdHMpLFxuICAgICAgdHV0b3JpYWxBY3RpdmU6IHRoaXMudHV0b3JpYWxBY3RpdmUsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgYmFydGVyVXNlZFRoaXNUdXJuOiB0aGlzLmJhcnRlclVzZWRUaGlzVHVybixcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzYXZlQ2hlY2twb2ludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuaGFzU2F2ZWRSdW4gPSB0cnVlO1xuICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5idWlsZFNhdmVQYXlsb2FkKCkpLmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIGdldFR1dG9yaWFsU3RlcCgpIHtcbiAgICByZXR1cm4gVFVUT1JJQUxfU1RFUFNbTWF0aC5taW4odGhpcy50dXRvcmlhbFN0ZXAsIFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDb25jZXB0KGlkOiBDb25jZXB0SWQpIHtcbiAgICByZXR1cm4gQ09OQ0VQVFNbaWRdO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RvcEF1dG9TYXZlKSB7XG4gICAgICB0aGlzLnN0b3BBdXRvU2F2ZSgpO1xuICAgICAgdGhpcy5zdG9wQXV0b1NhdmUgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEFDVElPTl9DQVJEUyxcbiAgQVJCSVRSQVRJT05fQ0FTRVMsXG4gIENPTkNFUFRTLFxuICBNSUxFU1RPTkVfVEFSR0VULFxuICBORUlHSEJPUlMsXG59IGZyb20gJy4uL2RhdGEvY29udGVudCc7XG5pbXBvcnQgeyBHYW1lTWFuYWdlciB9IGZyb20gJy4uL3N0YXRlL0dhbWVNYW5hZ2VyJztcbmltcG9ydCB7IENvbmNlcHRJZCwgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBHYW1lTWFuYWdlcjtcbiAgcHJpdmF0ZSBzY2VuZVJlYWR5ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Iocm9vdDogSFRNTEVsZW1lbnQsIG1hbmFnZXI6IEdhbWVNYW5hZ2VyKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLm1hbmFnZXIgPSBtYW5hZ2VyO1xuICAgIHRoaXMubWFuYWdlci5vbignc3RhdGUnLCAoc25hcDogR2FtZVN0YXRlU25hcHNob3QpID0+IHRoaXMucmVuZGVyKHNuYXApKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY2VuZVJlYWR5KHJlYWR5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuZVJlYWR5ID0gcmVhZHk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5tYW5hZ2VyLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5yZW5kZXJUaXRsZShzbmFwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyR2FtZU92ZXIoc25hcCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgdHV0b3JpYWxTdGVwID0gc25hcC50dXRvcmlhbEFjdGl2ZSA/IHRoaXMubWFuYWdlci5nZXRUdXRvcmlhbFN0ZXAoKSA6IG51bGw7XG4gICAgY29uc3QgaGFzRGlzcHV0ZSA9IHNuYXAucHJvdmluY2VzLnNvbWUoKHApID0+IHAuaGFzQm9yZGVyRGlzcHV0ZSk7XG4gICAgY29uc3QgZG9tZXN0aWNDb3VudCA9IHNuYXAucm91dGVzLmZpbHRlcigocikgPT4gci5zdGF0dXMgPT09ICdkb21lc3RpYycpLmxlbmd0aDtcblxuICAgIGxldCBzZWxlY3Rpb25Qcm9tcHQgPSAnJztcbiAgICBpZiAoc25hcC5zZWxlY3RlZENhcmRJZCA9PT0gJ2RvbWVzdGljX3JhaWwnKSB7XG4gICAgICBzZWxlY3Rpb25Qcm9tcHQgPSAnVGFwIGFueSBkYXNoZWQgcmVkIEV4cG9ydCBSYWlsIG9yIGRvdHRlZCBibHVlcHJpbnQgbGluZSBvbiB0aGUgbWFwIHRvIGJ1aWxkIERvbWVzdGljIFJhaWwuJztcbiAgICB9IGVsc2UgaWYgKHNuYXAuc2VsZWN0ZWRDYXJkSWQgPT09ICdidWlsZF91bml2ZXJzaXR5Jykge1xuICAgICAgc2VsZWN0aW9uUHJvbXB0ID0gJ1RhcCBhbnkgUHJvdmluY2UgY2lyY2xlIG9uIHRoZSBtYXAgdG8gYnVpbGQgYSBQdWJsaWMgVW5pdmVyc2l0eS4nO1xuICAgIH0gZWxzZSBpZiAoc25hcC5zZWxlY3RlZENhcmRJZCA9PT0gJ2J1aWxkX2NsaW5pYycpIHtcbiAgICAgIHNlbGVjdGlvblByb21wdCA9ICdUYXAgYW55IFByb3ZpbmNlIGNpcmNsZSBvbiB0aGUgbWFwIHRvIGJ1aWxkIGEgSGVhbHRoIENsaW5pYy4nO1xuICAgIH0gZWxzZSBpZiAoc25hcC5zZWxlY3RlZENhcmRJZCA9PT0gJ2Z1bmRfYXJjaGl2ZScpIHtcbiAgICAgIHNlbGVjdGlvblByb21wdCA9ICdUYXAgYW55IFByb3ZpbmNlIGNpcmNsZSBvbiB0aGUgbWFwIHRvIGZ1bmQgYSBOYXRpb25hbCBBcmNoaXZlICYgTXVzZXVtLic7XG4gICAgfVxuXG4gICAgY29uc3QgY2FyZHNIdG1sID0gQUNUSU9OX0NBUkRTLm1hcCgoY2FyZCkgPT4ge1xuICAgICAgY29uc3QgY2FuQWZmb3JkID1cbiAgICAgICAgc25hcC50cmVhc3VyeSA+PSBjYXJkLnRyZWFzdXJ5Q29zdCAmJiBzbmFwLmRpcGxvbWFjeSA+PSBjYXJkLmRpcGxvbWFjeUNvc3Q7XG4gICAgICBjb25zdCBkaXNhYmxlZCA9XG4gICAgICAgICFjYW5BZmZvcmQgfHxcbiAgICAgICAgKGNhcmQuaWQgPT09ICdiaWxhdGVyYWxfYmFydGVyJyAmJiBzbmFwLmJhcnRlclVzZWRUaGlzVHVybikgfHxcbiAgICAgICAgKGNhcmQuaWQgPT09ICdyZWdpb25hbF9hcmJpdHJhdGlvbicgJiYgIWhhc0Rpc3B1dGUpO1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSBzbmFwLnNlbGVjdGVkQ2FyZElkID09PSBjYXJkLmlkO1xuICAgICAgY29uc3QgaGlnaGxpZ2h0ID1cbiAgICAgICAgdHV0b3JpYWxTdGVwPy5oaWdobGlnaHRDYXJkSWQgPT09IGNhcmQuaWQgJiYgIXNlbGVjdGVkO1xuXG4gICAgICByZXR1cm4gYFxuICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgY2xhc3M9XCJhY3Rpb24tY2FyZCAke3NlbGVjdGVkID8gJ3NlbGVjdGVkJyA6ICcnfSAke2hpZ2hsaWdodCA/ICdoaWdobGlnaHQtcHVsc2UnIDogJyd9XCJcbiAgICAgICAgICBkYXRhLWFjdGlvbj1cImNhcmRcIlxuICAgICAgICAgIGRhdGEtY2FyZC1pZD1cIiR7Y2FyZC5pZH1cIlxuICAgICAgICAgICR7ZGlzYWJsZWQgPyAnZGlzYWJsZWQnIDogJyd9XG4gICAgICAgID5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC10aXRsZVwiPiR7Y2FyZC50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1lZmZlY3RcIj4ke2NhcmQuc2hvcnRFZmZlY3R9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtY29zdFwiPiR7Y2FyZC5jb3N0TGFiZWx9PC9kaXY+XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiaHVkLXRvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWJhciAke3NuYXAuaXNCYW5kdW5nWWVhciA/ICdiYW5kdW5nLWdsb3cnIDogJyd9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1lcmFcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwieWVhci1iYWRnZVwiPiR7c25hcC55ZWFyfTwvc3Bhbj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJlcmEtdGV4dFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImVyYS1uYW1lXCI+JHtzbmFwLmVyYUxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJlcmEtdHVyblwiPlR1cm4gJHtzbmFwLnR1cm4gKyAxfSAvICR7c25hcC5tYXhUdXJuc30gXHUyMDIyIERvbWVzdGljIFJhaWwgJHtkb21lc3RpY0NvdW50fS82PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXJlc291cmNlc1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJyZXMtcGlsbFwiIHRpdGxlPVwiTmF0aW9uYWwgVHJlYXN1cnkgRnVuZHNcIj5UcmVhc3VyeSA8c3Ryb25nPiR7c25hcC50cmVhc3VyeX08L3N0cm9uZz48L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInJlcy1waWxsXCIgdGl0bGU9XCJEaXBsb21hdGljIENhcGl0YWxcIj5EaXBsb21hY3kgPHN0cm9uZz4ke3NuYXAuZGlwbG9tYWN5fTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicmVzLXBpbGwgJHtzbmFwLmNpdmljQm9uZHNUdXJucyA+IDAgPyAnYm9uZGVkJyA6ICcnfVwiIHRpdGxlPVwiRG9jdG9ycywgVGVhY2hlcnMgJiBFbmdpbmVlcnNcIj5cbiAgICAgICAgICAgICAgU2tpbGxlZCBDb3JwcyA8c3Ryb25nPiR7c25hcC5za2lsbGVkQ29ycHN9PC9zdHJvbmc+JHtzbmFwLmNpdmljQm9uZHNUdXJucyA+IDAgPyBgIChCb25kZWQgJHtzbmFwLmNpdmljQm9uZHNUdXJuc310KWAgOiAnJ31cbiAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtY29udHJvbHNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLWdob3N0IGJ0bi1pY29uXCIgZGF0YS1hY3Rpb249XCJnbG9zc2FyeVwiIHRpdGxlPVwiQWNjZXNzaWJsZSBLLTEyIEhpc3RvcnkgR2xvc3NhcnlcIj5HbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tZ2hvc3QgYnRuLWljb25cIiBkYXRhLWFjdGlvbj1cIm11dGVcIiB0aXRsZT1cIlRvZ2dsZSBBdWRpb1wiPiR7c25hcC5tdXRlZCA/ICdVbm11dGUnIDogJ0F1ZGlvJ308L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1pbGVzdG9uZS1zdHJpcFwiPlxuICAgICAgICAgICR7dGhpcy5yZW5kZXJNaWxlc3RvbmUoJ0VkdWNhdGlvbicsIHNuYXAuZWR1Y2F0aW9uLCAnZWR1Jyl9XG4gICAgICAgICAgJHt0aGlzLnJlbmRlck1pbGVzdG9uZSgnSGVhbHRoJywgc25hcC5oZWFsdGgsICdoZWFsdGgnKX1cbiAgICAgICAgICAke3RoaXMucmVuZGVyTWlsZXN0b25lKCdDdWx0dXJlJywgc25hcC5jdWx0dXJlLCAnY3VsdHVyZScpfVxuICAgICAgICAgICR7dGhpcy5yZW5kZXJNaWxlc3RvbmUoJ1NvdmVyZWlnbnR5Jywgc25hcC5zb3ZlcmVpZ250eSwgJ3NvdicpfVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICAke1xuICAgICAgICAgIHR1dG9yaWFsU3RlcFxuICAgICAgICAgICAgPyBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWJhbm5lclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWNvcHlcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJndWlkZS10YWdcIj4ke3R1dG9yaWFsU3RlcC50YWd9PC9zcGFuPlxuICAgICAgICAgICAgICAke3R1dG9yaWFsU3RlcC5pbnN0cnVjdGlvbn1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWFjdGlvbnNcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tZ2hvc3RcIiBzdHlsZT1cIm1pbi1oZWlnaHQ6MzZweDtwYWRkaW5nOjRweCAxMHB4O2ZvbnQtc2l6ZToxMi41cHg7XCIgZGF0YS1hY3Rpb249XCJza2lwLXR1dG9yaWFsXCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGBcbiAgICAgICAgICAgIDogJydcbiAgICAgICAgfVxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJodWQtYm90dG9tXCI+XG4gICAgICAgICR7c25hcC50b2FzdCAmJiAhc2VsZWN0aW9uUHJvbXB0ID8gYDxkaXYgY2xhc3M9XCJ0b2FzdC1iYW5uZXJcIj4ke3NuYXAudG9hc3R9PC9kaXY+YCA6ICcnfVxuICAgICAgICAke1xuICAgICAgICAgIHNlbGVjdGlvblByb21wdFxuICAgICAgICAgICAgPyBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlbGVjdGlvbi1oaW50XCI+XG4gICAgICAgICAgICA8c3Bhbj4ke3NlbGVjdGlvblByb21wdH08L3NwYW4+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1naG9zdFwiIHN0eWxlPVwibWluLWhlaWdodDozMnB4O3BhZGRpbmc6MnB4IDEwcHg7Zm9udC1zaXplOjEycHg7XCIgZGF0YS1hY3Rpb249XCJjYW5jZWwtY2FyZFwiPkNhbmNlbDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9jay1yb3dcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYWN0aW9uLWNhcmRzXCI+JHtjYXJkc0h0bWx9PC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBhZHZhbmNlLWJ0biAke3R1dG9yaWFsU3RlcCAmJiB0dXRvcmlhbFN0ZXAuaW5kZXggPT09IDMgPyAnaGlnaGxpZ2h0LXB1bHNlJyA6ICcnfVwiIGRhdGEtYWN0aW9uPVwiYWR2YW5jZVwiPlxuICAgICAgICAgICAgPHNwYW4+JHtzbmFwLnR1cm4gPj0gc25hcC5tYXhUdXJucyAtIDEgPyAnRmluaXNoIDE5NzUnIDogJ0FkdmFuY2UgWWVhciBcdTIxOTInfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYWR2LXN1YlwiPiR7c25hcC50dXJuID49IHNuYXAubWF4VHVybnMgLSAxID8gJ0ZpbmFsIFJlcG9ydCcgOiAnQ29sbGVjdCBJbmNvbWUnfTwvc3Bhbj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgJHt0aGlzLnJlbmRlck1vZGFsKHNuYXApfVxuICAgIGA7XG5cbiAgICB0aGlzLmJpbmRIYW5kbGVycyhzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWlsZXN0b25lKGxhYmVsOiBzdHJpbmcsIHZhbHVlOiBudW1iZXIsIGNsczogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCByZWFjaGVkID0gdmFsdWUgPj0gTUlMRVNUT05FX1RBUkdFVDtcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1zLWNhcmQgJHtyZWFjaGVkID8gJ3JlYWNoZWQnIDogJyd9XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtcy1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4+JHtsYWJlbH0ke3JlYWNoZWQgPyAnIFx1MjcxMycgOiAnJ308L3NwYW4+XG4gICAgICAgICAgPHNwYW4+JHt2YWx1ZX0gLyAke01JTEVTVE9ORV9UQVJHRVR9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1zLXRyYWNrXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1zLWZpbGwgJHtjbHN9XCIgc3R5bGU9XCJ3aWR0aDogJHt2YWx1ZX0lXCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1zLXRhcmdldC10aWNrXCIgdGl0bGU9XCJUYXJnZXQ6IDc1XCI+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGUoX3NuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgY2FuQ29udGludWUgPSB0aGlzLm1hbmFnZXIuY2FuQ29udGludWVTYXZlZFJ1bigpO1xuICAgIGNvbnN0IGJlc3QgPSB0aGlzLm1hbmFnZXIuZ2V0QmVzdFNjb3JlKCk7XG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1vdmVybGF5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1wbGFxdWVcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwidGl0bGUtc2VhbFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3Rva2VuX2RpcGxvbWF0X3NlYWwucG5nXCIgYWx0PVwiQmFuZHVuZyBEaXBsb21hdGljIFNlYWxcIiAvPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1leWVicm93XCI+V29ybGQgSGlzdG9yeSBcdTIwMjIgMTk0NVx1MjAxMzE5NzU8L2Rpdj5cbiAgICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+QmFuZHVuZyBUcmVhdHkgVGFibGU8L2gxPlxuICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3VidGl0bGVcIj5cbiAgICAgICAgICAgIFN0ZXAgaW50byB0aGUgcm9sZSBvZiBhIHBvc3QtY29sb25pYWwgZGlwbG9tYXQgaW4gQXNpYSAmYW1wOyBBZnJpY2EuIFJlZGVzaWduIGNvbG9uaWFsIGV4cG9ydCByYWlsd2F5cywgaW52ZXN0IGluIHVuaXZlcnNpdGllcywgY2xpbmljcywgYW5kIG5hdGlvbmFsIGFyY2hpdmVzLCBhbmQgY2hhbXBpb24gTm9uLUFsaWdubWVudCBhdCB0aGUgMTk1NSBCYW5kdW5nIENvbmZlcmVuY2UuXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsYXJzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbGFyXCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+RG9tZXN0aWMgSW5mcmFzdHJ1Y3R1cmU8L3N0cm9uZz5cbiAgICAgICAgICAgICAgQ29udmVydCBjb2xvbmlhbCBleHBvcnQgcmFpbCBpbnRvIHRocml2aW5nIGRvbWVzdGljIG5ldHdvcmtzLlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbGFyXCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+UHVibGljIEVkdWNhdGlvbiAmYW1wOyBIZWFsdGg8L3N0cm9uZz5cbiAgICAgICAgICAgICAgQnVpbGQgdW5pdmVyc2l0aWVzLCBjbGluaWNzLCBhbmQgcmV0YWluIHRhbGVudCB3aXRoIENpdmljIFNlcnZpY2UgQm9uZHMuXG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsYXJcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4xOTU1IEJhbmR1bmcgRGlwbG9tYWN5PC9zdHJvbmc+XG4gICAgICAgICAgICAgIE5hdmlnYXRlIENvbGQgV2FyIHByZXNzdXJlcyBhbmQgcmVzb2x2ZSBib3JkZXJzIHZpYSBSZWdpb25hbCBBcmJpdHJhdGlvbi5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBpbGxhclwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPkJhcnRlciAmYW1wOyBDdWx0dXJhbCBJZGVudGl0eTwvc3Ryb25nPlxuICAgICAgICAgICAgICBDb25kdWN0IGJpbGF0ZXJhbCBiYXJ0ZXIgdHJhZGUgYW5kIGZ1bmQgTmF0aW9uYWwgQXJjaGl2ZXMgJmFtcDsgTXVzZXVtcy5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJzdGFydC1uZXdcIiAke3RoaXMuc2NlbmVSZWFkeSA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgICAgICR7dGhpcy5zY2VuZVJlYWR5ID8gJ0JlZ2luIFRyZWF0eSBTZXNzaW9uJyA6ICdQcmVwYXJpbmcgQXRsYXNcdTIwMjYnfVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAke1xuICAgICAgICAgICAgICBjYW5Db250aW51ZVxuICAgICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwiY29udGludWUtcnVuXCIgJHt0aGlzLnNjZW5lUmVhZHkgPyAnJyA6ICdkaXNhYmxlZCd9PkNvbnRpbnVlIFNlc3Npb248L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBiZXN0ID4gMFxuICAgICAgICAgICAgICA/IGA8cCBzdHlsZT1cIm1hcmdpbjoxMnB4IDAgMDtmb250LXNpemU6MTNweDtjb2xvcjp2YXIoLS1pbmstbXV0ZWQpO1wiPkJlc3QgRGlwbG9tYXRpYyBMZWdhY3kgU2NvcmU6IDxzdHJvbmc+JHtiZXN0fTwvc3Ryb25nPjwvcD5gXG4gICAgICAgICAgICAgIDogJydcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLmJpbmRIYW5kbGVycyhfc25hcCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdhbWVPdmVyKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgYmFkZ2UgPVxuICAgICAgc25hcC5vdXRjb21lID09PSAncmVuYWlzc2FuY2UnXG4gICAgICAgID8gJ1x1MjYwNSBOb24tQWxpZ25lZCBSZW5haXNzYW5jZSBcdTI2MDUnXG4gICAgICAgIDogc25hcC5vdXRjb21lID09PSAnaW5kZXBlbmRlbnQnXG4gICAgICAgICAgPyAnSW5kZXBlbmRlbnQgUmVwdWJsaWMnXG4gICAgICAgICAgOiAnSGlzdG9yaWNhbCBSZWZsZWN0aW9uJztcbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLW92ZXJsYXlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBsYXF1ZVwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJ0aXRsZS1zZWFsXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvdG9rZW5fZGlwbG9tYXRfc2VhbC5wbmdcIiBhbHQ9XCJCYW5kdW5nIERpcGxvbWF0aWMgU2VhbFwiIC8+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWV5ZWJyb3dcIj4ke2JhZGdlfSBcdTIwMjIgJHtzbmFwLnllYXJ9PC9kaXY+XG4gICAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPjE5NzUgRGlwbG9tYXRpYyBMZWdhY3k8L2gxPlxuICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3VidGl0bGVcIj4ke3NuYXAub3V0Y29tZVN1bW1hcnl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsYXJzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbGFyXCI+PHN0cm9uZz5FZHVjYXRpb24gTWlsZXN0b25lPC9zdHJvbmc+JHtzbmFwLmVkdWNhdGlvbn0gLyAke01JTEVTVE9ORV9UQVJHRVR9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbGFyXCI+PHN0cm9uZz5IZWFsdGggTWlsZXN0b25lPC9zdHJvbmc+JHtzbmFwLmhlYWx0aH0gLyAke01JTEVTVE9ORV9UQVJHRVR9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbGFyXCI+PHN0cm9uZz5DdWx0dXJhbCBJZGVudGl0eTwvc3Ryb25nPiR7c25hcC5jdWx0dXJlfSAvICR7TUlMRVNUT05FX1RBUkdFVH08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsYXJcIj48c3Ryb25nPlNvdmVyZWlnbnR5PC9zdHJvbmc+JHtzbmFwLnNvdmVyZWlnbnR5fSAvICR7TUlMRVNUT05FX1RBUkdFVH08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbjowIDAgMTRweDtmb250LXNpemU6MTZweDtmb250LXdlaWdodDo3MDA7Y29sb3I6dmFyKC0tbmF2eSk7XCI+XG4gICAgICAgICAgICBGaW5hbCBMZWdhY3kgU2NvcmU6ICR7c25hcC5zY29yZX1cbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cInN0YXJ0LW5ld1wiPk5ldyAxOTQ1IFRyZWF0eSBTZXNzaW9uPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLmJpbmRIYW5kbGVycyhzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9kYWwoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiBzdHJpbmcge1xuICAgIGNvbnN0IG1vZGFsID0gc25hcC5hY3RpdmVNb2RhbDtcbiAgICBpZiAoIW1vZGFsKSByZXR1cm4gJyc7XG5cbiAgICBpZiAobW9kYWwua2luZCA9PT0gJ2NvbmNlcHQnICYmIG1vZGFsLmNvbmNlcHRJZCkge1xuICAgICAgY29uc3QgYyA9IENPTkNFUFRTW21vZGFsLmNvbmNlcHRJZF07XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWV5ZWJyb3dcIj5Db25jZXB0IEd1aWRlIFx1MjAyMiBQbGFpbiBFbmdsaXNoPC9kaXY+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7Yy50aXRsZX08L2gyPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtYm94XCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+V2hhdCBJdCBNZWFuczwvc3Ryb25nPlxuICAgICAgICAgICAgICAke2MucGxhaW5EZWZpbml0aW9ufVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC1ib3ggaGlzdG9yeVwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgSGlzdG9yeSAoMTk0NVx1MjAxMzE5NzUpPC9zdHJvbmc+XG4gICAgICAgICAgICAgICR7Yy5yZWFsV29ybGRIaXN0b3J5fVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC1ib3ggdGlwXCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+T24gdGhlIFRyZWF0eSBUYWJsZTwvc3Ryb25nPlxuICAgICAgICAgICAgICAke2MudGFibGVUaXB9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwiZGlzbWlzcy1tb2RhbFwiPkdvdCBJdCBcdTIwMTQgQ29udGludWU8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgaWYgKG1vZGFsLmtpbmQgPT09ICdldmVudCcgJiYgbW9kYWwuZXZlbnQpIHtcbiAgICAgIGNvbnN0IGV2ID0gbW9kYWwuZXZlbnQ7XG4gICAgICBjb25zdCBjaG9pY2VzSHRtbCA9IGV2LmNob2ljZXNcbiAgICAgICAgLm1hcCgoY2gsIGlkeCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGNhbkFmZm9yZCA9XG4gICAgICAgICAgICAoIWNoLnRyZWFzdXJ5Q29zdCB8fCBzbmFwLnRyZWFzdXJ5ID49IGNoLnRyZWFzdXJ5Q29zdCkgJiZcbiAgICAgICAgICAgICghY2guZGlwbG9tYWN5Q29zdCB8fCBzbmFwLmRpcGxvbWFjeSA+PSBjaC5kaXBsb21hY3lDb3N0KTtcbiAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1idG5cIiBkYXRhLWFjdGlvbj1cImV2ZW50LWNob2ljZVwiIGRhdGEtY2hvaWNlLWlkeD1cIiR7aWR4fVwiICR7Y2FuQWZmb3JkID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS10aXRsZVwiPiR7Y2gudGl0bGV9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZGVzY1wiPiR7Y2guZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtaW1wYWN0XCI+JHtjaC5pbXBhY3RMYWJlbH08L2Rpdj5cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIGA7XG4gICAgICAgIH0pXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmQgJHtldi5pc0JhbmR1bmdTdW1taXQgPyAnYmFuZHVuZy1tb2RhbCcgOiAnJ31cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93ICR7ZXYuaXNCYW5kdW5nU3VtbWl0ID8gJ2JhbmR1bmcnIDogJyd9XCI+JHtldi5leWVicm93fTwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2V2LnRpdGxlfTwvaDI+XG4gICAgICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke2V2LmJvZHl9PC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1saXN0XCI+JHtjaG9pY2VzSHRtbH08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGlmIChtb2RhbC5raW5kID09PSAnYmFydGVyJykge1xuICAgICAgY29uc3Qgc2VsZWN0ZWROZWlnaGJvciA9XG4gICAgICAgIE5FSUdIQk9SUy5maW5kKChuKSA9PiBuLmlkID09PSBtb2RhbC5uZWlnaGJvcklkKSA/PyBORUlHSEJPUlNbMF07XG4gICAgICBjb25zdCB0YWJzSHRtbCA9IE5FSUdIQk9SUy5tYXAoXG4gICAgICAgIChuKSA9PiBgXG4gICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgY2xhc3M9XCJidG4gJHtuLmlkID09PSBzZWxlY3RlZE5laWdoYm9yLmlkID8gJ2J0bi1zZWNvbmRhcnknIDogJ2J0bi1naG9zdCd9XCJcbiAgICAgICAgICAgIHN0eWxlPVwibWluLWhlaWdodDozOHB4O3BhZGRpbmc6NnB4IDEwcHg7Zm9udC1zaXplOjEzcHg7XCJcbiAgICAgICAgICAgIGRhdGEtYWN0aW9uPVwiYmFydGVyLXRhYlwiXG4gICAgICAgICAgICBkYXRhLW5laWdoYm9yLWlkPVwiJHtuLmlkfVwiXG4gICAgICAgICAgPiR7bi5uYW1lfTwvYnV0dG9uPlxuICAgICAgICBgXG4gICAgICApLmpvaW4oJycpO1xuXG4gICAgICBjb25zdCBvZmZlcnNIdG1sID0gc2VsZWN0ZWROZWlnaGJvci5vZmZlcnNcbiAgICAgICAgLm1hcCgobykgPT4ge1xuICAgICAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHNuYXAuZGlwbG9tYWN5ID49IG8uZGlwbG9tYWN5Q29zdDtcbiAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICBjbGFzcz1cImNob2ljZS1idG5cIlxuICAgICAgICAgICAgICBkYXRhLWFjdGlvbj1cImJhcnRlci1vZmZlclwiXG4gICAgICAgICAgICAgIGRhdGEtbmVpZ2hib3ItaWQ9XCIke3NlbGVjdGVkTmVpZ2hib3IuaWR9XCJcbiAgICAgICAgICAgICAgZGF0YS1vZmZlci1pZD1cIiR7by5pZH1cIlxuICAgICAgICAgICAgICAke2NhbkFmZm9yZCA/ICcnIDogJ2Rpc2FibGVkJ31cbiAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS10aXRsZVwiPiR7by50aXRsZX08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1kZXNjXCI+JHtvLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWltcGFjdFwiPkNvc3Q6ICR7by5kaXBsb21hY3lDb3N0fSBEaXBsb21hY3kgXHUyMDIyICR7by5pbXBhY3RTdW1tYXJ5fTwvZGl2PlxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgYDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWV5ZWJyb3dcIj5Tb3V0aFx1MjAxM1NvdXRoIENvb3BlcmF0aW9uIFx1MjAyMiBCaWxhdGVyYWwgQmFydGVyPC9kaXY+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkJpbGF0ZXJhbCBCYXJ0ZXIgVHJhZGUgVGFibGU8L2gyPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgICAgICAgIFN3YXAgZG9tZXN0aWMgZ29vZHMgZGlyZWN0bHkgd2l0aCBhIG5ld2x5IGluZGVwZW5kZW50IG5laWdoYm9yIHdpdGhvdXQgZm9yZWlnbiBsb2Fucy4gU2VsZWN0IGEgcGFydG5lciBkZWxlZ2F0aW9uOlxuICAgICAgICAgICAgPC9wPlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtmbGV4LXdyYXA6d3JhcDtnYXA6NnB4O21hcmdpbi1ib3R0b206MTBweDtcIj4ke3RhYnNIdG1sfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4O2NvbG9yOnZhcigtLWluay1tdXRlZCk7bWFyZ2luLWJvdHRvbTo2cHg7XCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+JHtzZWxlY3RlZE5laWdoYm9yLm5hbWV9PC9zdHJvbmc+ICgke3NlbGVjdGVkTmVpZ2hib3IucmVnaW9ufSkgXHUyMDE0IEtub3duIGZvcjogJHtzZWxlY3RlZE5laWdoYm9yLmV4cG9ydEdvb2R9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtbGlzdFwiPiR7b2ZmZXJzSHRtbH08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tZ2hvc3RcIiBkYXRhLWFjdGlvbj1cImRpc21pc3MtbW9kYWxcIj5DbG9zZTwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICBpZiAobW9kYWwua2luZCA9PT0gJ2FyYml0cmF0aW9uJykge1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gc25hcC5kaXBsb21hY3kgPj0gMTU7XG4gICAgICBjb25zdCBjYXNlc0h0bWwgPSBBUkJJVFJBVElPTl9DQVNFUy5tYXAoXG4gICAgICAgIChjKSA9PiBgXG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1idG5cIiBkYXRhLWFjdGlvbj1cImFyYi1jaG9pY2VcIiBkYXRhLWNob2ljZS1pZD1cIiR7Yy5pZH1cIiAke2NhbkFmZm9yZCA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLXRpdGxlXCI+JHtjLnRpdGxlfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1kZXNjXCI+JHtjLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1pbXBhY3RcIj5Db3N0OiAxNSBEaXBsb21hY3kgXHUyMDIyICR7Yy5pbXBhY3RMYWJlbH08L2Rpdj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgYFxuICAgICAgKS5qb2luKCcnKTtcblxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+UGVhY2VmdWwgRGlwbG9tYWN5IFx1MjAyMiBSZWdpb25hbCBBcmJpdHJhdGlvbjwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5Ob3J0aGVybiBGcm9udGllciBCb3JkZXIgQXJiaXRyYXRpb248L2gyPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgICAgICAgIENvbG9uaWFsIG1hcG1ha2VycyBkcmV3IGEgc3RyYWlnaHQgbGluZSB0aHJvdWdoIGZhcm1zIGFuZCByaXZlciB2aWxsYWdlcyBpbiB0aGUgTm9ydGhlcm4gRnJvbnRpZXIuIENob29zZSBhIHBlYWNlZnVsIHJlZ2lvbmFsIGFyYml0cmF0aW9uIGFjY29yZDpcbiAgICAgICAgICAgIDwvcD5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtbGlzdFwiPiR7Y2FzZXNIdG1sfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1naG9zdFwiIGRhdGEtYWN0aW9uPVwiZGlzbWlzcy1tb2RhbFwiPkxhdGVyPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGlmIChtb2RhbC5raW5kID09PSAnZ2xvc3NhcnknKSB7XG4gICAgICBjb25zdCBpdGVtc0h0bWwgPSAoT2JqZWN0LmtleXMoQ09OQ0VQVFMpIGFzIENvbmNlcHRJZFtdKVxuICAgICAgICAubWFwKChpZCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGMgPSBDT05DRVBUU1tpZF07XG4gICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgICAgIDxoND4ke2MudGl0bGV9PC9oND5cbiAgICAgICAgICAgICAgPHA+PHN0cm9uZz5QbGFpbiBNZWFuaW5nOjwvc3Ryb25nPiAke2MucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICAgICAgPHAgc3R5bGU9XCJjb2xvcjp2YXIoLS1pbmstbXV0ZWQpO1wiPjxzdHJvbmc+SGlzdG9yeTo8L3N0cm9uZz4gJHtjLnJlYWxXb3JsZEhpc3Rvcnl9PC9wPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWV5ZWJyb3dcIj5LXHUyMDEzMTIgSGlzdG9yaWNhbCBSZWZlcmVuY2U8L2Rpdj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+RGVjb2xvbml6YXRpb24gJmFtcDsgQmFuZHVuZyBHbG9zc2FyeTwvaDI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZ3JpZFwiPiR7aXRlbXNIdG1sfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJkaXNtaXNzLW1vZGFsXCI+UmV0dXJuIHRvIFRhYmxlPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIHJldHVybiAnJztcbiAgfVxuXG4gIHByaXZhdGUgYmluZEhhbmRsZXJzKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1hY3Rpb25dJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgY29uc3QgYWN0aW9uID0gZWwuZGF0YXNldC5hY3Rpb247XG4gICAgICAgIGlmIChhY3Rpb24gPT09ICdzdGFydC1uZXcnKSB7XG4gICAgICAgICAgdGhpcy5tYW5hZ2VyLnN0YXJ0TmV3R2FtZSh0cnVlKTtcbiAgICAgICAgfSBlbHNlIGlmIChhY3Rpb24gPT09ICdjb250aW51ZS1ydW4nKSB7XG4gICAgICAgICAgdGhpcy5tYW5hZ2VyLmNvbnRpbnVlU2F2ZWRHYW1lKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoYWN0aW9uID09PSAnY2FyZCcpIHtcbiAgICAgICAgICBjb25zdCBjYXJkSWQgPSBlbC5kYXRhc2V0LmNhcmRJZCBhcyBhbnk7XG4gICAgICAgICAgaWYgKGNhcmRJZCkgdGhpcy5tYW5hZ2VyLnNlbGVjdEFjdGlvbkNhcmQoY2FyZElkKTtcbiAgICAgICAgfSBlbHNlIGlmIChhY3Rpb24gPT09ICdhZHZhbmNlJykge1xuICAgICAgICAgIHRoaXMubWFuYWdlci5hZHZhbmNlVHVybigpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdGlvbiA9PT0gJ2NhbmNlbC1jYXJkJykge1xuICAgICAgICAgIHRoaXMubWFuYWdlci5jYW5jZWxTZWxlY3Rpb24oKTtcbiAgICAgICAgfSBlbHNlIGlmIChhY3Rpb24gPT09ICdnbG9zc2FyeScpIHtcbiAgICAgICAgICB0aGlzLm1hbmFnZXIub3Blbkdsb3NzYXJ5KCk7XG4gICAgICAgIH0gZWxzZSBpZiAoYWN0aW9uID09PSAnbXV0ZScpIHtcbiAgICAgICAgICB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdGlvbiA9PT0gJ3NraXAtdHV0b3JpYWwnKSB7XG4gICAgICAgICAgdGhpcy5tYW5hZ2VyLnNraXBUdXRvcmlhbCgpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdGlvbiA9PT0gJ2Rpc21pc3MtbW9kYWwnKSB7XG4gICAgICAgICAgdGhpcy5tYW5hZ2VyLmRpc21pc3NNb2RhbCgpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdGlvbiA9PT0gJ2V2ZW50LWNob2ljZScpIHtcbiAgICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZWwuZGF0YXNldC5jaG9pY2VJZHgpO1xuICAgICAgICAgIGNvbnN0IGNoID0gc25hcC5hY3RpdmVNb2RhbD8uZXZlbnQ/LmNob2ljZXNbaWR4XTtcbiAgICAgICAgICBpZiAoY2gpIHRoaXMubWFuYWdlci5yZXNvbHZlRXZlbnRDaG9pY2UoY2gpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdGlvbiA9PT0gJ2JhcnRlci10YWInKSB7XG4gICAgICAgICAgY29uc3QgbmlkID0gZWwuZGF0YXNldC5uZWlnaGJvcklkO1xuICAgICAgICAgIGlmIChuaWQgJiYgc25hcC5hY3RpdmVNb2RhbD8ua2luZCA9PT0gJ2JhcnRlcicpIHtcbiAgICAgICAgICAgIHNuYXAuYWN0aXZlTW9kYWwubmVpZ2hib3JJZCA9IG5pZDtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyKHNuYXApO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChhY3Rpb24gPT09ICdiYXJ0ZXItb2ZmZXInKSB7XG4gICAgICAgICAgY29uc3QgbmlkID0gZWwuZGF0YXNldC5uZWlnaGJvcklkO1xuICAgICAgICAgIGNvbnN0IG9pZCA9IGVsLmRhdGFzZXQub2ZmZXJJZDtcbiAgICAgICAgICBpZiAobmlkICYmIG9pZCkgdGhpcy5tYW5hZ2VyLmV4ZWN1dGVCYXJ0ZXJPZmZlcihuaWQsIG9pZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoYWN0aW9uID09PSAnYXJiLWNob2ljZScpIHtcbiAgICAgICAgICBjb25zdCBjaWQgPSBlbC5kYXRhc2V0LmNob2ljZUlkO1xuICAgICAgICAgIGlmIChjaWQpIHRoaXMubWFuYWdlci5leGVjdXRlQXJiaXRyYXRpb25DaG9pY2UoY2lkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEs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
