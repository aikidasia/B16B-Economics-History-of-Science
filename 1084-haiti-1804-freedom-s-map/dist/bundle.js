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

  // ../tmp/pf-build-phaser-shim-60CSAm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-60CSAm/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/historicalData.ts
  var FACTION_META = {
    france: {
      name: "France",
      frameIndex: 0,
      role: "Colonial ruler undergoing its own revolution; abolished slavery in 1794 before an imperial expedition tried to restore it in 1802."
    },
    spain: {
      name: "Spain",
      frameIndex: 1,
      role: "Controlled eastern Hispaniola; initially offered weapons and refuge to weaken France before peace treaties shifted alliances."
    },
    britain: {
      name: "Britain",
      frameIndex: 2,
      role: "Naval superpower seeking wealthy Caribbean sugar ports; later signed trade truces when France became its main rival."
    },
    independent: {
      name: "Independent Forces",
      frameIndex: 3,
      role: "Formerly enslaved citizens and freedom fighters uniting across plains, mountains, and valleys to build sovereign Haiti."
    }
  };
  var REGIONS = {
    northern_plain: {
      id: "northern_plain",
      name: "Northern Plain",
      subtitle: "Heart of the 1791 Uprising",
      description: "Fertile coastal plains near Le Cap where enslaved workers launched the revolution. Rich in supplies but exposed to fleets.",
      mapU: 0.54,
      mapV: 0.25,
      primaryType: "plain",
      availableActions: ["rally_morale", "diplomatic_envoy", "defend_port"],
      stormExposure: 0.65
    },
    central_mountains: {
      id: "central_mountains",
      name: "Central Mountains",
      subtitle: "Natural Highland Stronghold",
      description: "Steep ridges and narrow passes ideal for Mountain Fortresses that stop much larger imperial armies.",
      mapU: 0.72,
      mapV: 0.45,
      primaryType: "fortress",
      availableActions: ["upgrade_fortress", "rally_morale", "diplomatic_envoy"],
      stormExposure: 0.2
    },
    inland_valleys: {
      id: "inland_valleys",
      name: "Hidden Inland Valleys",
      subtitle: "Sheltered Food & Crop Basin",
      description: "Concealed river valleys sheltered from naval blockades. Diversifying crops here protects food supplies from storms and embargoes.",
      mapU: 0.59,
      mapV: 0.39,
      primaryType: "valley",
      availableActions: ["cultivate_valley", "diversify_crops", "upgrade_fortress"],
      stormExposure: 0.5
    },
    port_cities: {
      id: "port_cities",
      name: "Port Cities",
      subtitle: "Harbors & Diplomatic Gateways",
      description: "Sheltered western bays connecting Saint-Domingue to Atlantic trade and foreign envoys. Must be defended from landings.",
      mapU: 0.5,
      mapV: 0.57,
      primaryType: "port",
      availableActions: ["defend_port", "diplomatic_envoy", "rally_morale"],
      stormExposure: 0.8
    },
    southern_coast: {
      id: "southern_coast",
      name: "Southern Coast",
      subtitle: "Peninsula Farms & Sea Coves",
      description: "Long Caribbean peninsula with vital coastal farms and mountain ridges. High tropical storm risk if crops are not diversified.",
      mapU: 0.36,
      mapV: 0.7,
      primaryType: "coast",
      availableActions: ["cultivate_valley", "diversify_crops", "defend_port"],
      stormExposure: 0.9
    }
  };
  var REGION_ORDER = [
    "northern_plain",
    "central_mountains",
    "inland_valleys",
    "port_cities",
    "southern_coast"
  ];
  var ACTIONS = {
    upgrade_fortress: {
      id: "upgrade_fortress",
      label: "Upgrade Mountain Fortress",
      shortBenefit: "+18 Defense \xB7 Protects against invasions",
      apCost: 1,
      suppliesCost: 14
    },
    cultivate_valley: {
      id: "cultivate_valley",
      label: "Cultivate Inland Valley",
      shortBenefit: "+24 Supplies \xB7 Builds local food stores",
      apCost: 1,
      suppliesCost: 0
    },
    diversify_crops: {
      id: "diversify_crops",
      label: "Diversify Crops",
      shortBenefit: "Storm & Embargo Shield \xB7 +10 Supplies",
      apCost: 1,
      suppliesCost: 10
    },
    diplomatic_envoy: {
      id: "diplomatic_envoy",
      label: "Send Diplomatic Envoy",
      shortBenefit: "+14 Diplomacy \xB7 Improves foreign stance",
      apCost: 1,
      suppliesCost: 8
    },
    defend_port: {
      id: "defend_port",
      label: "Defend Port",
      shortBenefit: "+14 Defense \xB7 Shields harbor & trade",
      apCost: 1,
      suppliesCost: 12
    },
    rally_morale: {
      id: "rally_morale",
      label: "Rally Communities",
      shortBenefit: "+14 Morale \xB7 Strengthens unity",
      apCost: 1,
      suppliesCost: 6
    }
  };
  var PHASES = [
    {
      index: 0,
      yearLabel: "1791",
      shortYear: "1791",
      title: "The Spark & Universal Rights",
      objective: "Build early Supplies & Mountain Fortresses to secure the uprising.",
      summary: "News of the Declaration of the Rights of Man reaches Saint-Domingue. Enslaved people organize across the Northern Plain to claim universal liberty.",
      hasStormRisk: false,
      hasInvasionRisk: false,
      invasionStrength: 0,
      embargoActive: false
    },
    {
      index: 1,
      yearLabel: "1793\u20131794",
      shortYear: "1793",
      title: "Emancipation & Shifting Alliances",
      objective: "Use Diplomacy to navigate Spain, Britain, and France while defending ports.",
      summary: "War breaks out among European empires. Freedom fighters leverage rival powers until France officially abolishes slavery in 1794.",
      systemGuideId: "diplomacy",
      hasStormRisk: false,
      hasInvasionRisk: true,
      invasionStrength: 45,
      embargoActive: false
    },
    {
      index: 2,
      yearLabel: "1798\u20131801",
      shortYear: "1798",
      title: "Consolidation & Hidden Valleys",
      objective: "Cultivate & Diversify Crops in Hidden Valleys before Tropical Storms hit!",
      summary: "With foreign armies pushed back, Saint-Domingue must rebuild its economy and prepare for Caribbean hurricanes.",
      systemGuideId: "storms",
      hasStormRisk: true,
      hasInvasionRisk: false,
      invasionStrength: 0,
      embargoActive: false
    },
    {
      index: 3,
      yearLabel: "1802\u20131803",
      shortYear: "1802",
      title: "Defending the Mountains",
      objective: "Reach 70+ Defense with Mountain Fortresses to repel the imperial expedition.",
      summary: "A massive European fleet arrives to restore colonial rule. Mountain strongholds and united morale are the key to survival.",
      systemGuideId: "fortifications",
      hasStormRisk: true,
      hasInvasionRisk: true,
      invasionStrength: 72,
      embargoActive: false
    },
    {
      index: 4,
      yearLabel: "1804",
      shortYear: "1804",
      title: "Independence & International Isolation",
      objective: "Sustain Supplies & Morale under foreign Embargoes to proclaim Haiti!",
      summary: "Independent Haiti is proclaimed on January 1, 1804\u2014the world\u2019s first free Black republic\u2014facing international trade isolation.",
      systemGuideId: "embargo",
      hasStormRisk: false,
      hasInvasionRisk: false,
      invasionStrength: 0,
      embargoActive: true
    }
  ];
  var SYSTEM_GUIDES = {
    diplomacy: {
      id: "diplomacy",
      kicker: "New System Unlocked \xB7 1793\u20131794",
      title: "Shifting Diplomatic Alliances",
      intro: "European empires are now competing for Saint-Domingue. Check the circular Diplomatic Badges at the top of the screen!",
      steps: [
        "Each badge shows a foreign power\u2019s stance: Allied (green), Neutral (gray), Hostile (red), or Embargo (amber).",
        "Send Diplomatic Envoys from Port Cities or the Northern Plain to raise Diplomacy and shift rivals toward Neutral or Allied.",
        "Alliances change quickly! Watch historical events closely\u2014an ally in 1793 may become a rival by 1802."
      ],
      realWorldLink: "Real-World Skill: Strategic negotiation means weighing short-term help against long-term independence."
    },
    storms: {
      id: "storms",
      kicker: "New System Unlocked \xB7 1798\u20131801",
      title: "Tropical Storms & Crop Diversification",
      intro: "Caribbean hurricane season threatens coastal plantations and single-crop sugar fields.",
      steps: [
        'Select Hidden Inland Valleys or the Southern Coast and choose "Diversify Crops" (planting cassava, plantains, and coffee alongside sugar).',
        "Diversified regions lose far fewer Supplies when a Tropical Storm sweeps across the map.",
        "Hidden Inland Valleys are also naturally sheltered from naval attacks."
      ],
      realWorldLink: "Real-World Skill: Risk mitigation\u2014never rely on a single crop or single income source when storms can strike."
    },
    fortifications: {
      id: "fortifications",
      kicker: "New System Unlocked \xB7 1802\u20131803",
      title: "Mountain Warfare & Fortifications",
      intro: "An imperial expedition fleet is sailing toward Saint-Domingue. Open coastal plains are hard to hold against warships, so geography is your greatest ally!",
      steps: [
        'Select Central Mountains and click "Upgrade Mountain Fortress" to build up to a Level 3 Citadel.',
        "High Defense (70+) lets your forces repel imperial invasions with minimal Morale loss.",
        "Keep Supplies above 20 so mountain garrisons stay fed during prolonged sieges."
      ],
      realWorldLink: "Real-World Skill: Using terrain and smart preparation lets smaller teams overcome larger forces."
    },
    embargo: {
      id: "embargo",
      kicker: "Final Challenge \xB7 1804",
      title: "International Isolation & Embargoes",
      intro: "After declaring independence in 1804, many foreign governments refuse to trade with Haiti\u2014a policy called an Embargo.",
      steps: [
        "During an Embargo, coastal port trade drops and Supplies drain faster each turn.",
        "Diversified Inland Valleys keep your people fed without needing foreign imports.",
        "Maintain Morale and Diplomacy through this final phase to secure Haiti\u2019s lasting sovereignty!"
      ],
      realWorldLink: "Real-World Skill: Self-reliance and local food systems help communities stay resilient when outside supply chains close."
    }
  };
  var HISTORICAL_EVENTS = [
    {
      id: "evt_1791_rights",
      phaseIndex: 0,
      yearLabel: "August 1791",
      title: "The Spark of Universal Rights",
      story: 'The French Revolution declared that "all people are born free and equal in rights," yet Saint-Domingue remains the wealthiest sugar colony built on enslaved labor. Community leaders gather at night in the Northern Plain to decide the movement\u2019s first priority.',
      vocabTerm: "Universal Rights",
      vocabDef: "The idea that basic freedoms belong to every human being\u2014not just citizens of one country or social class.",
      choices: [
        {
          id: "organize_mountain_camps",
          title: "Establish Hidden Mountain Camps",
          description: "Move families and food stores into the Central Mountains and Hidden Valleys so the movement cannot be easily crushed.",
          effectSummary: "+15 Defense \xB7 +12 Supplies \xB7 +5 Morale",
          apply: (state) => {
            state.resources.defense = Math.min(100, state.resources.defense + 15);
            state.resources.supplies = Math.min(100, state.resources.supplies + 12);
            state.resources.morale = Math.min(100, state.resources.morale + 5);
            state.regions.central_mountains.fortressLevel = Math.max(
              1,
              state.regions.central_mountains.fortressLevel
            );
            return "Mountain camps secured! Central Mountains now has a Level 1 lookout.";
          }
        },
        {
          id: "proclaim_rights_charter",
          title: "Circulate a Charter of Universal Rights",
          description: "Send messengers across every parish demanding equal citizenship and rallying communities around shared ideals.",
          effectSummary: "+18 Morale \xB7 +12 Diplomacy",
          apply: (state) => {
            state.resources.morale = Math.min(100, state.resources.morale + 18);
            state.resources.diplomacy = Math.min(100, state.resources.diplomacy + 12);
            return "Communities across Saint-Domingue rally behind the Charter of Rights!";
          }
        }
      ]
    },
    {
      id: "evt_1794_emancipation",
      phaseIndex: 1,
      yearLabel: "February 1794",
      title: "Emancipation & The Diplomatic Pivot",
      story: "Spain offered early weapons to weaken France, while British warships eye the sugar ports. Now, France\u2019s National Convention officially abolishes slavery across its colonies! How should Independent Forces respond?",
      vocabTerm: "Emancipation",
      vocabDef: "The legal act of freeing enslaved people and ending the system of slavery.",
      choices: [
        {
          id: "pivot_to_france",
          title: "Pivot to Ally with Emancipation France",
          description: "Join forces with France to lock in legal abolition and push invading armies out of the ports.",
          effectSummary: "France \u2192 Allied \xB7 +14 Morale \xB7 +10 Diplomacy \xB7 Spain \u2192 Hostile",
          apply: (state) => {
            state.diplomacy.france = "allied";
            state.diplomacy.spain = "hostile";
            state.resources.morale = Math.min(100, state.resources.morale + 14);
            state.resources.diplomacy = Math.min(100, state.resources.diplomacy + 10);
            return "Historic pivot! France is now Allied, locking in emancipation.";
          }
        },
        {
          id: "stay_armed_neutral",
          title: "Maintain Independent Armed Neutrality",
          description: "Trust no European empire fully; keep weapons from border trade and fortify local garrisons.",
          effectSummary: "+16 Defense \xB7 +10 Supplies \xB7 France \u2192 Neutral",
          apply: (state) => {
            state.diplomacy.france = "neutral";
            state.resources.defense = Math.min(100, state.resources.defense + 16);
            state.resources.supplies = Math.min(100, state.resources.supplies + 10);
            return "Independent garrisons strengthened without relying on a single empire.";
          }
        }
      ]
    },
    {
      id: "evt_1799_economy",
      phaseIndex: 2,
      yearLabel: "1799\u20131800",
      title: "Rebuilding the Island Economy",
      story: "Years of fighting damaged coastal sugar estates, and hurricane clouds are forming in the Caribbean. Leaders debate how to feed citizens and fund defenses.",
      vocabTerm: "Crop Diversification",
      vocabDef: "Growing several different food and trade crops instead of relying on only one, protecting against storms and market crashes.",
      choices: [
        {
          id: "diversify_interior",
          title: "Invest in Diversified Inland Farms",
          description: "Plant cassava, yams, plantains, and coffee in Hidden Inland Valleys so hurricanes cannot wipe out the harvest.",
          effectSummary: "Inland Valleys Diversified \xB7 +18 Supplies \xB7 +10 Morale",
          apply: (state) => {
            state.regions.inland_valleys.cropsDiversified = true;
            state.regions.inland_valleys.farmLevel = Math.max(
              2,
              state.regions.inland_valleys.farmLevel
            );
            state.resources.supplies = Math.min(100, state.resources.supplies + 18);
            state.resources.morale = Math.min(100, state.resources.morale + 10);
            return "Hidden Inland Valleys now thrive with storm-resilient crops!";
          }
        },
        {
          id: "trade_truce_britain",
          title: "Sign a Maritime Trade Truce with Britain",
          description: "Open Port Cities to limited neutral shipping in exchange for tools, medicine, and reduced naval hostility.",
          effectSummary: "Britain \u2192 Neutral \xB7 +16 Diplomacy \xB7 +12 Supplies",
          apply: (state) => {
            state.diplomacy.britain = "neutral";
            state.resources.diplomacy = Math.min(100, state.resources.diplomacy + 16);
            state.resources.supplies = Math.min(100, state.resources.supplies + 12);
            return "Maritime truce signed! Port Cities welcome vital supplies.";
          }
        }
      ]
    },
    {
      id: "evt_1802_expedition",
      phaseIndex: 3,
      yearLabel: "1802",
      title: "The Imperial Expedition Arrives",
      story: "A vast overseas expedition sails into the harbors aiming to take back full colonial control and overturn freedom. France turns Hostile. How do you defend the island?",
      vocabTerm: "Fortification",
      vocabDef: "A defensive structure\u2014like a stone mountain fortress\u2014built to protect defenders against stronger attacking forces.",
      choices: [
        {
          id: "retreat_to_mountains",
          title: "Draw Invaders into Mountain Fortresses",
          description: "Avoid open coastal battles; defend narrow mountain passes where stone citadels and local knowledge dominate.",
          effectSummary: "France \u2192 Hostile \xB7 +20 Defense \xB7 +10 Morale",
          apply: (state) => {
            state.diplomacy.france = "hostile";
            state.resources.defense = Math.min(100, state.resources.defense + 20);
            state.resources.morale = Math.min(100, state.resources.morale + 10);
            state.regions.central_mountains.fortressLevel = Math.min(
              3,
              state.regions.central_mountains.fortressLevel + 1
            );
            return "Mountain citadels hold firm! Invading columns struggle in the highlands.";
          }
        },
        {
          id: "unite_all_regions",
          title: "Form a United Liberation Coalition",
          description: "Bridge regional divides between Northern Plain, Southern Coast, and Inland Valleys under one independence banner.",
          effectSummary: "France \u2192 Hostile \xB7 +20 Morale \xB7 +12 Defense",
          apply: (state) => {
            state.diplomacy.france = "hostile";
            state.resources.morale = Math.min(100, state.resources.morale + 20);
            state.resources.defense = Math.min(100, state.resources.defense + 12);
            return "A united front forms across all five regions of Saint-Domingue!";
          }
        }
      ]
    },
    {
      id: "evt_1804_independence",
      phaseIndex: 4,
      yearLabel: "January 1, 1804",
      title: "Proclaiming Independent Haiti",
      story: 'The imperial army is defeated! Leaders gather to adopt the indigenous Ta\xEDno name "Ayiti" (Haiti)\u2014Land of High Mountains. Foreign powers impose a diplomatic Embargo to isolate the new nation. How do you secure the republic\u2019s first year?',
      vocabTerm: "Embargo",
      vocabDef: "An official government ban on trade with another country, used to put economic pressure on it.",
      choices: [
        {
          id: "self_reliant_farms",
          title: "Guarantee Small Family Farms & Local Markets",
          description: "Support independent farmers across inland valleys and coasts so every community can feed itself despite foreign embargoes.",
          effectSummary: "+18 Supplies \xB7 +15 Morale \xB7 Sovereignty Secured",
          apply: (state) => {
            state.resources.supplies = Math.min(100, state.resources.supplies + 18);
            state.resources.morale = Math.min(100, state.resources.morale + 15);
            state.resources.sovereignty = 100;
            return "Local food networks keep independent Haiti strong despite isolation!";
          }
        },
        {
          id: "fortress_and_diplomacy",
          title: "Build the Grand Citadel & Seek Recognition",
          description: "Keep mountain citadels vigilant against any return invasion while sending envoys to Atlantic neighbors.",
          effectSummary: "+16 Defense \xB7 +16 Diplomacy \xB7 Sovereignty Secured",
          apply: (state) => {
            state.resources.defense = Math.min(100, state.resources.defense + 16);
            state.resources.diplomacy = Math.min(100, state.resources.diplomacy + 16);
            state.resources.sovereignty = 100;
            return "Haiti stands defended and proclaims universal freedom to the world!";
          }
        }
      ]
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: 0,
      title: "Welcome to Saint-Domingue (1791)",
      body: "You are the historical chronicler guiding Saint-Domingue toward 1804 independence. Watch the top bar: it tracks the Timeline (1791 \u2192 1804) and your four key resources: Supplies, Morale, Diplomacy, and Defense.",
      vocabTerm: "Colony",
      vocabDef: "A territory controlled by a distant country for wealth and trade\u2014in 1791, Saint-Domingue was France\u2019s richest sugar colony."
    },
    {
      id: 1,
      title: "Step 1: Explore the Map Regions",
      body: "Tap or click any glowing region pin on the map\u2014try the Central Mountains! Every region has unique geographic strengths, like high mountain passes or hidden fertile valleys.",
      vocabTerm: "Fortification",
      vocabDef: "A defensive stronghold built in high or narrow terrain so smaller forces can protect themselves.",
      highlightRegion: "central_mountains"
    },
    {
      id: 2,
      title: "Step 2: Spend Actions to Build & Prepare",
      body: "Each historical phase gives you 3 Action Points (\u26A1). Use the bottom panel to Upgrade a Mountain Fortress, Cultivate Inland Valleys for Supplies, or Rally Morale.",
      vocabTerm: "Universal Rights",
      vocabDef: "The belief that freedom and equal dignity belong to every person, everywhere.",
      highlightRegion: "central_mountains",
      highlightAction: "upgrade_fortress"
    },
    {
      id: 3,
      title: "Step 3: Diplomatic Badges & Advancing Time",
      body: 'The circular medallions below the top bar show how France, Spain, Britain, and Independent Forces stand. When ready, click "Advance Timeline \u2192" to face each era\u2019s historical turning point!',
      vocabTerm: "Alliance",
      vocabDef: "A formal partnership between groups or nations who agree to support each other for a shared goal."
    }
  ];
  var GLOSSARY_ENTRIES = [
    {
      term: "Colony",
      definition: "A territory ruled by a distant empire, often used to produce valuable exports like sugar or coffee.",
      realWorld: "Real-World Link: Understanding who controls resources and trade rules."
    },
    {
      term: "Universal Rights",
      definition: "Basic human freedoms\u2014such as liberty and equality\u2014that belong to every person, not just one group.",
      realWorld: "Real-World Link: Modern human rights charters grew out of these 18th-century debates."
    },
    {
      term: "Emancipation",
      definition: "The official end of slavery, recognizing formerly enslaved people as free citizens.",
      realWorld: "Real-World Link: Legal milestones require both public courage and lasting institutions."
    },
    {
      term: "Alliance",
      definition: "An agreement between two groups or nations to cooperate\u2014often shifting when goals change.",
      realWorld: "Real-World Link: Teamwork and diplomacy depend on clear, shared interests."
    },
    {
      term: "Fortification",
      definition: "A strong defensive structure, such as a stone mountain fortress, designed to resist invasion.",
      realWorld: "Real-World Link: Smart planning uses geography and preparation to protect communities."
    },
    {
      term: "Crop Diversification",
      definition: "Growing many types of food crops (cassava, plantains, coffee) instead of only one export crop.",
      realWorld: "Real-World Link: Diversifying prevents one storm or market crash from ruining everything."
    },
    {
      term: "Embargo",
      definition: "A trade ban by foreign nations that blocks ships and goods from entering or leaving a country.",
      realWorld: "Real-World Link: Local self-reliance cushions communities when outside supply chains close."
    },
    {
      term: "Sovereignty",
      definition: "The right of a nation and its people to govern themselves freely without foreign control.",
      realWorld: "Real-World Link: Civic participation keeps independent communities resilient."
    }
  ];

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var MapScene = class extends import_phaser.default.Scene {
    engine;
    mapImage;
    mapBounds = { x: 0, y: 0, w: 1280, h: 640 };
    pins = /* @__PURE__ */ new Map();
    clouds = [];
    shimmerDots = [];
    stormSprite;
    fleetSprite;
    elapsed = 0;
    // Unsubscribe callbacks
    unsubResize;
    constructor() {
      super({ key: "MapScene" });
    }
    init(data) {
      this.engine = data.engine;
      this.pins.clear();
      this.clouds = [];
      this.shimmerDots = [];
      this.elapsed = 0;
    }
    preload() {
      if (!this.textures.exists("map_bg")) {
        this.load.image("map_bg", "assets/backgrounds/saint_domingue_map.png");
      }
      if (!this.textures.exists("fortress_states")) {
        this.load.spritesheet(
          "fortress_states",
          "assets/sprites/fortress_states_4x1.png",
          { frameWidth: 512, frameHeight: 512 }
        );
      }
      if (!this.textures.exists("valley_farm_states")) {
        this.load.spritesheet(
          "valley_farm_states",
          "assets/sprites/valley_farm_states_4x1.png",
          { frameWidth: 256, frameHeight: 256 }
        );
      }
      if (!this.textures.exists("port_harbor")) {
        this.load.image("port_harbor", "assets/sprites/port_harbor.png");
      }
      if (!this.textures.exists("diplomatic_badges")) {
        this.load.spritesheet(
          "diplomatic_badges",
          "assets/sprites/diplomatic_badges_4x1.png",
          { frameWidth: 256, frameHeight: 256 }
        );
      }
      if (!this.textures.exists("storm_and_fleet")) {
        this.load.spritesheet(
          "storm_and_fleet",
          "assets/sprites/storm_and_fleet_2x1.png",
          { frameWidth: 256, frameHeight: 256 }
        );
      }
    }
    create() {
      this.cameras.main.setBackgroundColor("#0f3a54");
      this.mapImage = this.add.image(0, 0, "map_bg").setOrigin(0.5, 0.5).setDepth(1);
      for (let i = 0; i < 18; i++) {
        const dot = this.add.circle(0, 0, 2.5 + i % 3, 14678271, 0.32).setDepth(2);
        this.shimmerDots.push({
          obj: dot,
          phase: i * 0.7,
          speed: 1.2 + i % 4 * 0.35
        });
      }
      for (let i = 0; i < 5; i++) {
        const cloud = this.add.ellipse(
          i * 310 % 1400,
          120 + i * 95,
          150 + i % 3 * 45,
          44 + i % 2 * 16,
          16777215,
          0.14
        ).setDepth(6);
        this.clouds.push(cloud);
      }
      for (const id of REGION_ORDER) {
        this.createRegionPin(id);
      }
      this.stormSprite = this.add.sprite(0, 0, "storm_and_fleet", 0).setDepth(18).setVisible(false);
      this.fleetSprite = this.add.sprite(0, 0, "storm_and_fleet", 1).setDepth(18).setVisible(false);
      const onStateChange = () => this.syncPinsFromState();
      const onActionEffect = (payload) => this.playActionFeedback(payload);
      const onHazard = (payload) => this.playHazardVfx(payload);
      this.engine.on("state-change", onStateChange);
      this.engine.on("action-effect", onActionEffect);
      this.engine.on("hazard", onHazard);
      const onResize = () => this.updateLayout();
      this.scale.on("resize", onResize);
      this.unsubResize = () => {
        this.scale.off("resize", onResize);
        this.engine.off("state-change", onStateChange);
        this.engine.off("action-effect", onActionEffect);
        this.engine.off("hazard", onHazard);
      };
      this.events.once("shutdown", () => {
        this.unsubResize?.();
      });
      this.updateLayout();
      this.syncPinsFromState();
    }
    createRegionPin(id) {
      const cfg = REGIONS[id];
      const container = this.add.container(0, 0).setDepth(10);
      const ring = this.add.circle(0, 0, 44, 15911277, 0.22);
      ring.setStrokeStyle(3, 16242044, 0.95);
      const basePlate = this.add.circle(0, 4, 34, 1059392, 0.72);
      basePlate.setStrokeStyle(2.5, 14198861, 0.95);
      let textureKey = "port_harbor";
      let frameIndex = 0;
      let iconScale = 0.28;
      if (cfg.primaryType === "fortress") {
        textureKey = "fortress_states";
        frameIndex = 0;
        iconScale = 0.16;
      } else if (cfg.primaryType === "valley" || cfg.primaryType === "coast") {
        textureKey = "valley_farm_states";
        frameIndex = 0;
        iconScale = 0.29;
      } else if (cfg.primaryType === "plain") {
        textureKey = "valley_farm_states";
        frameIndex = 1;
        iconScale = 0.28;
      }
      const icon = this.add.sprite(0, -2, textureKey, frameIndex).setScale(iconScale);
      const factionBadge = this.add.sprite(26, -24, "diplomatic_badges", 3).setScale(0.12);
      const labelBg = this.add.rectangle(0, 38, 126, 22, 16248534, 0.94).setStrokeStyle(1.5, 10253624, 1);
      const labelText = this.add.text(0, 38, cfg.name, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#182232"
      }).setOrigin(0.5, 0.5);
      labelBg.setSize(Math.max(112, labelText.width + 16), 22);
      const statusText = this.add.text(0, 56, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#fff7e0",
        backgroundColor: "#163754",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0.5);
      container.add([ring, basePlate, icon, factionBadge, labelBg, labelText, statusText]);
      const hitCircle = new import_phaser.default.Geom.Circle(0, 6, 48);
      container.setInteractive(hitCircle, import_phaser.default.Geom.Circle.Contains);
      if (container.input) {
        container.input.cursor = "pointer";
      }
      container.on("pointerdown", () => {
        this.engine.selectRegion(id);
        this.tweens.add({
          targets: container,
          scaleX: container.scaleX * 1.1,
          scaleY: container.scaleY * 1.1,
          duration: 90,
          yoyo: true,
          ease: "Quad.easeOut"
        });
      });
      this.pins.set(id, {
        id,
        container,
        ring,
        basePlate,
        icon,
        factionBadge,
        labelBg,
        labelText,
        statusText
      });
    }
    updateLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (w <= 0 || h <= 0) return;
      const isPortrait = h > w;
      const mapAspect = 2048 / 1024;
      let drawW = w;
      let drawH = w / mapAspect;
      if (drawH < h) {
        drawH = h;
        drawW = h * mapAspect;
      }
      const centerY = isPortrait ? h * 0.46 : h * 0.49;
      const centerX = isPortrait ? w * 0.42 : w * 0.5;
      this.mapImage.setPosition(centerX, centerY);
      this.mapImage.setDisplaySize(drawW, drawH);
      this.mapBounds = {
        x: centerX - drawW / 2,
        y: centerY - drawH / 2,
        w: drawW,
        h: drawH
      };
      const pinScale = Math.max(0.72, Math.min(1.08, Math.min(w / 1100, h / 650)));
      for (const [id, pin] of this.pins) {
        const cfg = REGIONS[id];
        const px = this.mapBounds.x + cfg.mapU * this.mapBounds.w;
        const py = this.mapBounds.y + cfg.mapV * this.mapBounds.h;
        pin.container.setPosition(px, py);
        pin.container.setScale(pinScale);
      }
      this.shimmerDots.forEach((d, idx) => {
        const u = 0.06 + idx * 0.047 % 0.38;
        const v = 0.14 + idx * 0.083 % 0.72;
        d.obj.setPosition(
          this.mapBounds.x + u * this.mapBounds.w,
          this.mapBounds.y + v * this.mapBounds.h
        );
      });
    }
    syncPinsFromState() {
      const state = this.engine.state;
      for (const [id, pin] of this.pins) {
        const reg = state.regions[id];
        const cfg = REGIONS[id];
        const selected = state.selectedRegion === id;
        if (cfg.primaryType === "fortress") {
          const frame = Math.min(2, Math.max(0, reg.fortressLevel - 1));
          pin.icon.setTexture("fortress_states", frame);
          pin.icon.setScale(0.19);
        } else if (cfg.primaryType === "valley" || cfg.primaryType === "coast") {
          const frame = reg.cropsDiversified ? 2 : reg.farmLevel >= 1 ? 1 : 0;
          pin.icon.setTexture("valley_farm_states", frame);
          pin.icon.setScale(0.29);
        } else if (cfg.primaryType === "port") {
          pin.icon.setTexture("port_harbor");
          pin.icon.setScale(0.29);
        } else {
          pin.icon.setTexture("valley_farm_states", reg.cropsDiversified ? 2 : 1);
          pin.icon.setScale(0.28);
        }
        const factionFrame = FACTION_META[reg.control]?.frameIndex ?? 3;
        pin.factionBadge.setFrame(factionFrame);
        pin.ring.setVisible(selected);
        if (selected) {
          pin.basePlate.setStrokeStyle(3.5, 16242044, 1);
          pin.container.setDepth(14);
        } else {
          pin.basePlate.setStrokeStyle(2, 12160324, 0.85);
          pin.container.setDepth(10);
        }
        const parts = [];
        if (reg.fortressLevel > 0) parts.push(`Fort Lv.${reg.fortressLevel}`);
        if (reg.cropsDiversified) parts.push("Diversified");
        else if (reg.farmLevel > 0) parts.push(`Farm Lv.${reg.farmLevel}`);
        if (reg.portDefended) parts.push("Port Guard");
        if (reg.stormDamaged) parts.push("Storm Hit");
        if (parts.length > 0) {
          pin.statusText.setText(parts.slice(0, 2).join(" \xB7 "));
          pin.statusText.setVisible(true);
        } else {
          pin.statusText.setVisible(false);
        }
      }
    }
    playActionFeedback(payload) {
      const pin = this.pins.get(payload.regionId);
      if (!pin) return;
      const x = pin.container.x;
      const y = pin.container.y - 34;
      const ripple = this.add.circle(x, pin.container.y, 26, 16242044, 0.35).setDepth(16);
      ripple.setStrokeStyle(3, 16773304, 0.95);
      this.tweens.add({
        targets: ripple,
        scale: 2.3,
        alpha: 0,
        duration: 520,
        ease: "Cubic.easeOut",
        onComplete: () => ripple.destroy()
      });
      const txt = this.add.text(x, y, payload.floatingText, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fffdf5",
        backgroundColor: payload.color,
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(22);
      this.tweens.add({
        targets: txt,
        y: y - 48,
        alpha: 0,
        duration: 1150,
        ease: "Quad.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    playHazardVfx(payload) {
      const targetId = payload.targetRegions[0] ?? "port_cities";
      const pin = this.pins.get(targetId);
      if (!pin) return;
      if (payload.type === "storm") {
        const startX = this.mapBounds.x + 0.14 * this.mapBounds.w;
        const startY = this.mapBounds.y + 0.8 * this.mapBounds.h;
        this.stormSprite.setPosition(startX, startY).setScale(0.42).setAlpha(0.95).setVisible(true);
        this.tweens.add({
          targets: this.stormSprite,
          x: pin.container.x + 60,
          y: pin.container.y - 40,
          angle: 360,
          alpha: 0,
          duration: 1600,
          ease: "Sine.easeInOut",
          onComplete: () => {
            this.stormSprite.setVisible(false);
            this.stormSprite.setAngle(0);
          }
        });
      } else {
        const startX = this.mapBounds.x + 0.16 * this.mapBounds.w;
        const startY = this.mapBounds.y + 0.34 * this.mapBounds.h;
        this.fleetSprite.setPosition(startX, startY).setScale(0.38).setAlpha(1).setVisible(true);
        this.tweens.add({
          targets: this.fleetSprite,
          x: pin.container.x - 45,
          y: pin.container.y,
          duration: 950,
          ease: "Quad.easeOut",
          onComplete: () => {
            this.cameras.main.shake(220, 4e-3);
            this.tweens.add({
              targets: this.fleetSprite,
              alpha: 0,
              x: startX,
              duration: 750,
              delay: 300,
              onComplete: () => this.fleetSprite.setVisible(false)
            });
          }
        });
      }
    }
    update(_time, delta) {
      if (this.engine.isPaused()) return;
      const dt = delta / 1e3;
      this.elapsed += dt;
      const selectedPin = this.pins.get(this.engine.state.selectedRegion);
      if (selectedPin) {
        const pulse = 1 + Math.sin(this.elapsed * 4.2) * 0.08;
        selectedPin.ring.setScale(pulse);
      }
      const w = this.scale.width;
      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        c.x += (10 + i * 3) * dt;
        if (c.x - c.width > w + 60) {
          c.x = -c.width;
        }
      }
      for (const d of this.shimmerDots) {
        d.obj.alpha = 0.14 + 0.24 * Math.abs(Math.sin(this.elapsed * d.speed + d.phase));
      }
    }
  };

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

  // src/systems/audioManager.ts
  var GameAudio = class {
    kit;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.kit = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "haiti1804_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      if (this.loadingPromise) return this.loadingPromise;
      this.loadingPromise = this.kit.load({
        bgm: "assets/audio/bgm_caribbean_chronicle.mp3",
        click: "assets/audio/sfx_click.wav",
        seal: "assets/audio/sfx_seal.wav",
        build: "assets/audio/sfx_build.wav",
        storm_horn: "assets/audio/sfx_storm_horn.wav",
        battle_drum: "assets/audio/sfx_battle_drum.wav",
        phase: "assets/audio/sfx_phase.wav",
        victory: "assets/audio/sfx_victory.wav",
        defeat: "assets/audio/sfx_defeat.wav"
      }).then(() => {
        this.loaded = true;
      }).catch(() => {
      });
      return this.loadingPromise;
    }
    unlockAndStartBgm() {
      this.kit.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        void this.preload().then(() => {
          if (!this.kit.isMuted()) {
            this.kit.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
          }
        });
      }
    }
    playSfx(key, opts) {
      this.kit.unlock();
      if (!this.loaded) {
        void this.preload().then(() => {
          this.kit.playSfx(key, opts);
        });
        return;
      }
      this.kit.playSfx(key, opts);
    }
    toggleMute() {
      this.kit.unlock();
      const muted = this.kit.toggleMute();
      if (!muted && this.bgmStarted) {
        this.kit.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 300 });
      }
      return muted;
    }
    isMuted() {
      return this.kit.isMuted();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/gameEngine.ts
  function clamp(v, min = 0, max = 100) {
    return Math.max(min, Math.min(max, Math.round(v)));
  }
  function createInitialRegions() {
    return {
      northern_plain: {
        id: "northern_plain",
        fortressLevel: 0,
        farmLevel: 1,
        cropsDiversified: false,
        portDefended: false,
        stormDamaged: false,
        control: "independent"
      },
      central_mountains: {
        id: "central_mountains",
        fortressLevel: 1,
        farmLevel: 0,
        cropsDiversified: false,
        portDefended: false,
        stormDamaged: false,
        control: "independent"
      },
      inland_valleys: {
        id: "inland_valleys",
        fortressLevel: 0,
        farmLevel: 1,
        cropsDiversified: false,
        portDefended: false,
        stormDamaged: false,
        control: "independent"
      },
      port_cities: {
        id: "port_cities",
        fortressLevel: 0,
        farmLevel: 0,
        cropsDiversified: false,
        portDefended: false,
        stormDamaged: false,
        control: "france"
      },
      southern_coast: {
        id: "southern_coast",
        fortressLevel: 0,
        farmLevel: 1,
        cropsDiversified: false,
        portDefended: false,
        stormDamaged: false,
        control: "independent"
      }
    };
  }
  function createInitialState() {
    return {
      screen: "title",
      phaseIndex: 0,
      ap: 3,
      maxAp: 3,
      resources: {
        supplies: 58,
        morale: 68,
        diplomacy: 48,
        defense: 44,
        sovereignty: 20
      },
      regions: createInitialRegions(),
      diplomacy: {
        france: "hostile",
        spain: "neutral",
        britain: "neutral",
        independent: "allied"
      },
      selectedRegion: "central_mountains",
      tutorialActive: true,
      tutorialStep: 0,
      seenGuides: {},
      phaseEventResolved: false,
      decisions: [],
      score: 0,
      lossReason: "",
      stormsSurvived: 0,
      invasionsRepelled: 0
    };
  }
  function cloneState(state) {
    return JSON.parse(JSON.stringify(state));
  }
  var GameEngine = class extends eventemitter3_default {
    state;
    phaseCheckpoint = null;
    paused = false;
    constructor() {
      super();
      this.state = createInitialState();
    }
    getCurrentPhase() {
      return PHASES[Math.min(this.state.phaseIndex, PHASES.length - 1)];
    }
    getCurrentEvent() {
      return HISTORICAL_EVENTS.find((e) => e.phaseIndex === this.state.phaseIndex);
    }
    startNewGame(skipTutorial = false) {
      this.state = createInitialState();
      this.state.screen = "playing";
      this.state.tutorialActive = !skipTutorial;
      this.state.tutorialStep = 0;
      this.phaseCheckpoint = cloneState(this.state);
      this.emit("state-change", this.state);
      this.emit("phase-change", this.getCurrentPhase());
    }
    retryCurrentPhase() {
      if (this.phaseCheckpoint) {
        this.state = cloneState(this.phaseCheckpoint);
        this.state.screen = "playing";
        this.state.tutorialActive = false;
        this.state.lossReason = "";
        this.state.resources.morale = Math.max(40, this.state.resources.morale);
        this.state.resources.defense = Math.max(40, this.state.resources.defense);
        this.state.resources.supplies = Math.max(35, this.state.resources.supplies);
        this.emit("state-change", this.state);
        this.emit("phase-change", this.getCurrentPhase());
      } else {
        this.startNewGame(true);
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    isPaused() {
      return this.paused;
    }
    selectRegion(id) {
      if (this.state.screen !== "playing") return;
      this.state.selectedRegion = id;
      if (this.state.tutorialActive && this.state.tutorialStep === 1) {
        this.state.tutorialStep = 2;
      }
      this.emit("region-selected", id);
      this.emit("state-change", this.state);
    }
    nextTutorialStep() {
      if (!this.state.tutorialActive) return;
      if (this.state.tutorialStep >= TUTORIAL_STEPS.length - 1) {
        this.state.tutorialActive = false;
      } else {
        this.state.tutorialStep += 1;
        const step = TUTORIAL_STEPS[this.state.tutorialStep];
        if (step?.highlightRegion) {
          this.state.selectedRegion = step.highlightRegion;
          this.emit("region-selected", step.highlightRegion);
        }
      }
      this.emit("state-change", this.state);
    }
    skipTutorial() {
      this.state.tutorialActive = false;
      this.emit("state-change", this.state);
    }
    canPerformAction(regionId, actionId) {
      if (this.state.screen !== "playing") return { ok: false, reason: "Not playing" };
      const cfg = REGIONS[regionId];
      const reg = this.state.regions[regionId];
      const def = ACTIONS[actionId];
      if (!cfg.availableActions.includes(actionId)) {
        return { ok: false, reason: "Unavailable in this region" };
      }
      if (this.state.ap < def.apCost) {
        return { ok: false, reason: "No Actions left \u2014 Advance Timeline" };
      }
      if (this.state.resources.supplies < def.suppliesCost) {
        return { ok: false, reason: `Needs ${def.suppliesCost} Supplies` };
      }
      if (actionId === "upgrade_fortress" && reg.fortressLevel >= 3) {
        return { ok: false, reason: "Fortress already Max Lv 3" };
      }
      if (actionId === "diversify_crops" && reg.cropsDiversified) {
        return { ok: false, reason: "Crops already diversified here" };
      }
      if (actionId === "defend_port" && reg.portDefended) {
        return { ok: false, reason: "Harbor defenses already active" };
      }
      return { ok: true };
    }
    performAction(actionId, targetRegionId) {
      const regionId = targetRegionId ?? this.state.selectedRegion;
      const check = this.canPerformAction(regionId, actionId);
      if (!check.ok) {
        this.emit("toast", check.reason ?? "Cannot perform action");
        return false;
      }
      const def = ACTIONS[actionId];
      const reg = this.state.regions[regionId];
      this.state.ap -= def.apCost;
      this.state.resources.supplies = clamp(
        this.state.resources.supplies - def.suppliesCost
      );
      let floatingText = "";
      let color = "#1f7a4c";
      let sfx = "build";
      switch (actionId) {
        case "upgrade_fortress": {
          reg.fortressLevel = Math.min(3, reg.fortressLevel + 1);
          reg.control = "independent";
          this.state.resources.defense = clamp(this.state.resources.defense + 18);
          this.state.score += 120;
          floatingText = `Fortress Lv.${reg.fortressLevel} (+18 Defense)`;
          color = "#1d3975";
          sfx = "build";
          break;
        }
        case "cultivate_valley": {
          reg.farmLevel = Math.min(2, reg.farmLevel + 1);
          reg.stormDamaged = false;
          const gain = reg.cropsDiversified ? 28 : 24;
          this.state.resources.supplies = clamp(this.state.resources.supplies + gain);
          this.state.score += 90;
          floatingText = `+${gain} Supplies`;
          color = "#1f7a4c";
          sfx = "build";
          break;
        }
        case "diversify_crops": {
          reg.cropsDiversified = true;
          reg.farmLevel = Math.max(2, reg.farmLevel);
          reg.stormDamaged = false;
          this.state.resources.supplies = clamp(this.state.resources.supplies + 10);
          this.state.resources.morale = clamp(this.state.resources.morale + 6);
          this.state.score += 140;
          floatingText = "Crops Diversified! (+10 Supplies)";
          color = "#1f7a4c";
          sfx = "build";
          break;
        }
        case "diplomatic_envoy": {
          this.state.resources.diplomacy = clamp(this.state.resources.diplomacy + 14);
          this.improveMostTenseFaction();
          this.state.score += 110;
          floatingText = "+14 Diplomacy";
          color = "#8a5a10";
          sfx = "seal";
          break;
        }
        case "defend_port": {
          reg.portDefended = true;
          reg.control = "independent";
          this.state.resources.defense = clamp(this.state.resources.defense + 14);
          this.state.score += 110;
          floatingText = "Port Defended (+14 Defense)";
          color = "#1d3975";
          sfx = "build";
          break;
        }
        case "rally_morale": {
          this.state.resources.morale = clamp(this.state.resources.morale + 14);
          this.state.score += 100;
          floatingText = "+14 Morale";
          color = "#b22a34";
          sfx = "seal";
          break;
        }
      }
      if (this.state.tutorialActive && this.state.tutorialStep === 2) {
        this.state.tutorialStep = 3;
      }
      const payload = {
        regionId,
        actionId,
        floatingText,
        color
      };
      this.emit("action-effect", payload, sfx);
      this.emit("state-change", this.state);
      return true;
    }
    improveMostTenseFaction() {
      const order = ["britain", "spain", "france"];
      for (const f of order) {
        if (this.state.diplomacy[f] === "hostile") {
          this.state.diplomacy[f] = "neutral";
          return;
        }
      }
      for (const f of order) {
        if (this.state.diplomacy[f] === "neutral") {
          this.state.diplomacy[f] = "allied";
          return;
        }
      }
    }
    requestAdvanceTimeline() {
      if (this.state.screen !== "playing") return;
      if (this.state.tutorialActive) {
        this.state.tutorialActive = false;
      }
      const evt = this.getCurrentEvent();
      if (evt && !this.state.phaseEventResolved) {
        this.emit("event-modal", evt);
        return;
      }
      this.completeCurrentPhaseAndAdvance();
    }
    resolveEventChoice(eventId, choiceId) {
      const evt = HISTORICAL_EVENTS.find((e) => e.id === eventId);
      if (!evt) return;
      const choice = evt.choices.find((c) => c.id === choiceId);
      if (!choice) return;
      const feedback = choice.apply(this.state);
      this.state.phaseEventResolved = true;
      this.state.decisions.push({
        year: evt.yearLabel,
        eventTitle: evt.title,
        choiceTitle: choice.title
      });
      this.state.score += 150;
      this.emit("toast", feedback);
      this.completeCurrentPhaseAndAdvance();
    }
    completeCurrentPhaseAndAdvance() {
      const phase = this.getCurrentPhase();
      if (phase.hasStormRisk) {
        const affected = ["southern_coast", "inland_valleys"];
        let totalSupplyLoss = 0;
        let anyMitigated = false;
        for (const rId of affected) {
          const reg = this.state.regions[rId];
          if (reg.cropsDiversified) {
            totalSupplyLoss += 4;
            anyMitigated = true;
          } else {
            totalSupplyLoss += 13;
            reg.stormDamaged = true;
          }
        }
        this.state.resources.supplies = clamp(
          this.state.resources.supplies - totalSupplyLoss
        );
        if (!anyMitigated) {
          this.state.resources.morale = clamp(this.state.resources.morale - 8);
        }
        this.state.stormsSurvived += 1;
        const stormPayload = {
          type: "storm",
          targetRegions: affected,
          mitigated: anyMitigated,
          message: anyMitigated ? `Tropical Storm struck! Diversified crops limited losses to -${totalSupplyLoss} Supplies.` : `Tropical Storm damaged single-crop farms! -${totalSupplyLoss} Supplies, -8 Morale.`
        };
        this.emit("hazard", stormPayload);
      }
      if (phase.hasInvasionRisk) {
        const fortBonus = this.state.regions.central_mountains.fortressLevel * 8 + (this.state.regions.port_cities.portDefended ? 8 : 0);
        const effectiveDefense = this.state.resources.defense + fortBonus;
        const repelled = effectiveDefense >= phase.invasionStrength;
        if (repelled) {
          this.state.resources.morale = clamp(this.state.resources.morale + 6);
          this.state.resources.supplies = clamp(this.state.resources.supplies - 8);
          this.state.invasionsRepelled += 1;
          this.state.score += 220;
        } else {
          const gap = Math.max(10, phase.invasionStrength - effectiveDefense);
          this.state.resources.morale = clamp(
            this.state.resources.morale - Math.round(gap * 0.8)
          );
          this.state.resources.defense = clamp(
            this.state.resources.defense - Math.round(gap * 0.65)
          );
          this.state.resources.supplies = clamp(this.state.resources.supplies - 12);
        }
        const invPayload = {
          type: "invasion",
          targetRegions: ["port_cities", "central_mountains"],
          mitigated: repelled,
          message: repelled ? "Mountain Fortresses & coastal defenses repelled the imperial fleet! (+6 Morale)" : "Imperial forces breached coastal lines! Build Mountain Fortresses & Defend Ports."
        };
        this.emit("hazard", invPayload);
      }
      if (phase.embargoActive) {
        const diversifiedCount = Object.values(this.state.regions).filter(
          (r) => r.cropsDiversified
        ).length;
        const drain = Math.max(4, 16 - diversifiedCount * 5);
        this.state.resources.supplies = clamp(this.state.resources.supplies - drain);
      }
      if (this.state.resources.morale <= 0) {
        this.triggerLoss(
          "Public Morale collapsed under relentless pressure. Rally communities and choose diplomatic alliances wisely."
        );
        return;
      }
      if (this.state.resources.defense <= 0) {
        this.triggerLoss(
          "Island Defenses collapsed against imperial expeditions. Upgrade Mountain Fortresses and Defend Ports."
        );
        return;
      }
      if (this.state.phaseIndex >= PHASES.length - 1) {
        this.state.screen = "victory";
        this.state.resources.sovereignty = 100;
        this.state.score += this.state.resources.morale * 5 + this.state.resources.defense * 5 + this.state.resources.supplies * 4;
        this.emit("victory", this.state);
        this.emit("state-change", this.state);
        return;
      }
      this.state.phaseIndex += 1;
      this.state.ap = this.state.maxAp;
      this.state.phaseEventResolved = false;
      this.state.resources.sovereignty = clamp(
        20 + this.state.phaseIndex * 20
      );
      const farmIncome = Object.values(this.state.regions).reduce(
        (sum, r) => sum + r.farmLevel * 5 + (r.cropsDiversified ? 5 : 0),
        0
      );
      this.state.resources.supplies = clamp(
        this.state.resources.supplies + Math.min(20, farmIncome)
      );
      const nextPhase = this.getCurrentPhase();
      if (nextPhase.index === 1) {
        this.state.diplomacy.britain = "hostile";
        this.state.diplomacy.spain = "allied";
        this.state.diplomacy.france = "neutral";
      } else if (nextPhase.index === 3) {
        this.state.diplomacy.france = "hostile";
      } else if (nextPhase.index === 4) {
        this.state.diplomacy.france = "embargo";
        this.state.diplomacy.spain = "embargo";
        this.state.diplomacy.britain = "neutral";
        this.state.regions.port_cities.control = "independent";
      }
      this.phaseCheckpoint = cloneState(this.state);
      this.emit("phase-change", nextPhase);
      this.emit("state-change", this.state);
      if (nextPhase.systemGuideId && !this.state.seenGuides[nextPhase.systemGuideId]) {
        this.state.seenGuides[nextPhase.systemGuideId] = true;
        const guide = SYSTEM_GUIDES[nextPhase.systemGuideId];
        this.emit("guide-popup", guide);
      }
    }
    triggerLoss(reason) {
      this.state.screen = "gameover";
      this.state.lossReason = reason;
      this.emit("game-over", this.state);
      this.emit("state-change", this.state);
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    engine;
    audio;
    // DOM elements
    titleScreen = document.getElementById("title-screen");
    btnStartGame = document.getElementById("btn-start-game");
    uiOverlay = document.getElementById("ui-overlay");
    yearPill = document.getElementById("hud-year-pill");
    timelineTrack = document.getElementById("hud-timeline-track");
    resSupplies = document.getElementById("res-supplies");
    resMorale = document.getElementById("res-morale");
    resDiplomacy = document.getElementById("res-diplomacy");
    resDefense = document.getElementById("res-defense");
    resAp = document.getElementById("res-ap");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    diplomacyStrip = document.getElementById("diplomacy-strip");
    phaseObjectivePill = document.getElementById("phase-objective-pill");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepBadge = document.getElementById("tutorial-step-badge");
    tutorialTitle = document.getElementById("tutorial-title");
    tutorialBody = document.getElementById("tutorial-body");
    tutorialVocab = document.getElementById("tutorial-vocab");
    btnTutorialNext = document.getElementById("btn-tutorial-next");
    btnTutorialSkip = document.getElementById("btn-tutorial-skip");
    regionTitle = document.getElementById("region-title");
    regionTags = document.getElementById("region-tags");
    regionDesc = document.getElementById("region-desc");
    actionsGrid = document.getElementById("actions-grid");
    btnAdvancePhase = document.getElementById("btn-advance-phase");
    toastBanner = document.getElementById("toast-banner");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    toastTimer = null;
    modalQueue = [];
    modalOpen = false;
    constructor(engine, audio) {
      this.engine = engine;
      this.audio = audio;
      this.bindControls();
      this.bindEngineEvents();
      this.updateMuteIcon();
    }
    bindControls() {
      const startHandler = () => {
        if (this.engine.state.screen !== "title") return;
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("seal");
        this.titleScreen.classList.add("hidden");
        this.uiOverlay.classList.remove("hidden");
        this.engine.startNewGame(false);
      };
      this.btnStartGame.addEventListener("click", (e) => {
        e.stopPropagation();
        startHandler();
      });
      this.titleScreen.addEventListener("click", startHandler);
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.openGlossaryModal();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      this.btnTutorialNext.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.engine.nextTutorialStep();
      });
      this.btnTutorialSkip.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.engine.skipTutorial();
      });
      this.btnAdvancePhase.addEventListener("click", () => {
        this.audio.playSfx("phase");
        this.engine.requestAdvanceTimeline();
      });
    }
    bindEngineEvents() {
      this.engine.on("state-change", (state) => this.render(state));
      this.engine.on(
        "action-effect",
        (_payload, sfx) => {
          this.audio.playSfx(sfx);
        }
      );
      this.engine.on("toast", (msg) => this.showToast(msg));
      this.engine.on("hazard", (payload) => {
        this.audio.playSfx(
          payload.type === "storm" ? "storm_horn" : "battle_drum"
        );
        this.showToast(payload.message, 4200);
      });
      this.engine.on("phase-change", (_phase) => {
        if (this.engine.state.phaseIndex > 0) {
          this.audio.playSfx("phase");
        }
      });
      this.engine.on("guide-popup", (guide) => {
        this.enqueueModal(() => this.showSystemGuideModal(guide));
      });
      this.engine.on("event-modal", (evt) => {
        this.audio.playSfx("seal");
        this.enqueueModal(() => this.showHistoricalEventModal(evt));
      });
      this.engine.on("victory", (state) => {
        this.audio.playSfx("victory");
        this.enqueueModal(() => this.showVictoryModal(state));
      });
      this.engine.on("game-over", (state) => {
        this.audio.playSfx("defeat");
        this.enqueueModal(() => this.showDefeatModal(state));
      });
    }
    updateMuteIcon() {
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    render(state) {
      if (state.screen === "title") {
        this.titleScreen.classList.remove("hidden");
        this.uiOverlay.classList.add("hidden");
        return;
      }
      this.titleScreen.classList.add("hidden");
      this.uiOverlay.classList.remove("hidden");
      const phase = PHASES[Math.min(state.phaseIndex, PHASES.length - 1)];
      this.yearPill.textContent = phase.yearLabel;
      this.timelineTrack.innerHTML = "";
      for (const p of PHASES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "timeline-node";
        if (p.index < state.phaseIndex) btn.classList.add("done");
        else if (p.index === state.phaseIndex) btn.classList.add("active");
        btn.innerHTML = `<span class="timeline-bar-seg"></span><span>${p.shortYear}</span>`;
        btn.title = `${p.yearLabel}: ${p.title}`;
        btn.addEventListener("click", () => {
          this.audio.playSfx("click");
          this.showToast(`${p.yearLabel} \u2014 ${p.title}: ${p.objective}`, 3600);
        });
        this.timelineTrack.appendChild(btn);
      }
      this.setResValue(this.resSupplies, state.resources.supplies, 22);
      this.setResValue(this.resMorale, state.resources.morale, 25);
      this.setResValue(this.resDiplomacy, state.resources.diplomacy, 18);
      this.setResValue(this.resDefense, state.resources.defense, 25);
      const apVal = this.resAp.querySelector(".res-val");
      if (apVal) apVal.textContent = `${state.ap}/${state.maxAp}`;
      this.diplomacyStrip.innerHTML = "";
      const factions = ["france", "spain", "britain", "independent"];
      for (const f of factions) {
        const stance = state.diplomacy[f];
        const meta = FACTION_META[f];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "diplo-btn";
        btn.innerHTML = `
        <span class="badge-icon ${f}"></span>
        <span>${meta.name}</span>
        <span class="stance-dot stance-${stance}">${this.formatStance(stance)}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.playSfx("click");
          this.showFactionModal(f, stance);
        });
        this.diplomacyStrip.appendChild(btn);
      }
      this.phaseObjectivePill.innerHTML = `<strong>${phase.title}:</strong> ${phase.objective}`;
      if (state.tutorialActive && state.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[state.tutorialStep];
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialStepBadge.textContent = `Prologue ${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
        this.tutorialTitle.textContent = step.title;
        this.tutorialBody.textContent = step.body;
        this.tutorialVocab.innerHTML = `<strong>Key Term \u2014 ${step.vocabTerm}:</strong> ${step.vocabDef}`;
        this.btnTutorialNext.textContent = state.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Leading!" : "Next \u2192";
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      const regCfg = REGIONS[state.selectedRegion];
      const regState = state.regions[state.selectedRegion];
      this.regionTitle.textContent = regCfg.name;
      this.regionDesc.textContent = regCfg.description;
      this.regionTags.innerHTML = "";
      const addTag = (label, cls = "") => {
        const span = document.createElement("span");
        span.className = `region-tag ${cls}`;
        span.textContent = label;
        this.regionTags.appendChild(span);
      };
      if (regState.fortressLevel > 0) {
        addTag(`Fortress Lv.${regState.fortressLevel}`, "fort");
      }
      if (regState.cropsDiversified) {
        addTag("Diversified Crops", "farm");
      } else if (regState.farmLevel > 0) {
        addTag(`Farm Lv.${regState.farmLevel}`, "farm");
      }
      if (regState.portDefended) {
        addTag("Port Guard Active", "fort");
      }
      if (regState.stormDamaged) {
        addTag("Storm Damaged", "storm");
      }
      this.actionsGrid.innerHTML = "";
      const tutStep = state.tutorialActive ? TUTORIAL_STEPS[state.tutorialStep] : null;
      for (const actionId of regCfg.availableActions) {
        const def = ACTIONS[actionId];
        const check = this.engine.canPerformAction(state.selectedRegion, actionId);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-btn";
        btn.disabled = !check.ok;
        if (tutStep?.highlightAction === actionId && check.ok) {
          btn.classList.add("highlight-pulse");
        }
        const costText = def.suppliesCost > 0 ? `\u26A1${def.apCost} \xB7 \u{1F33E}-${def.suppliesCost}` : `\u26A1${def.apCost} \xB7 Free`;
        btn.innerHTML = `
        <span class="action-btn-title">${def.label}</span>
        <span class="action-btn-meta">${check.ok ? `${costText} \xB7 ${def.shortBenefit}` : check.reason}</span>
      `;
        btn.addEventListener("click", () => {
          this.engine.performAction(actionId, state.selectedRegion);
        });
        this.actionsGrid.appendChild(btn);
      }
      if (state.phaseIndex === PHASES.length - 1) {
        this.btnAdvancePhase.textContent = "Proclaim Haiti 1804 \u2192";
      } else {
        const nextP = PHASES[state.phaseIndex + 1];
        this.btnAdvancePhase.textContent = state.ap === 0 ? `Advance to ${nextP.yearLabel} \u2192` : `Next Era (${nextP.shortYear}) \u2192`;
      }
    }
    setResValue(el, val, lowThreshold) {
      const span = el.querySelector(".res-val");
      if (span) span.textContent = String(val);
      if (val <= lowThreshold) el.classList.add("low");
      else el.classList.remove("low");
    }
    formatStance(stance) {
      return stance.charAt(0).toUpperCase() + stance.slice(1);
    }
    showToast(message, durationMs = 3e3) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.add("hidden");
        this.toastTimer = null;
      }, durationMs);
    }
    enqueueModal(renderFn) {
      if (this.modalOpen) {
        this.modalQueue.push(renderFn);
        return;
      }
      this.modalOpen = true;
      renderFn();
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
      this.modalCard.innerHTML = "";
      this.modalOpen = false;
      const next = this.modalQueue.shift();
      if (next) {
        this.enqueueModal(next);
      }
    }
    showSystemGuideModal(guide) {
      const stepsHtml = guide.steps.map(
        (s, idx) => `<li><span class="step-num">${idx + 1}</span><span>${s}</span></li>`
      ).join("");
      this.modalCard.innerHTML = `
      <div class="modal-kicker">${guide.kicker}</div>
      <h2 class="modal-title">${guide.title}</h2>
      <p class="modal-body">${guide.intro}</p>
      <ol class="guide-steps">${stepsHtml}</ol>
      <div class="vocab-callout">${guide.realWorldLink}</div>
      <div class="modal-footer">
        <button id="btn-modal-ok" class="btn-primary" type="button">Got It \u2014 Continue</button>
      </div>
    `;
      this.modalCard.querySelector("#btn-modal-ok")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
    }
    showHistoricalEventModal(evt) {
      const vocabHtml = evt.vocabTerm && evt.vocabDef ? `<div class="vocab-callout"><strong>Key Term \u2014 ${evt.vocabTerm}:</strong> ${evt.vocabDef}</div>` : "";
      const choicesHtml = evt.choices.map(
        (c) => `
        <button class="choice-btn" data-choice-id="${c.id}" type="button">
          <div class="choice-title">${c.title}</div>
          <div class="choice-desc">${c.description}</div>
          <div class="choice-effect">${c.effectSummary}</div>
        </button>
      `
      ).join("");
      this.modalCard.innerHTML = `
      <div class="modal-kicker warning">Historical Turning Point \xB7 ${evt.yearLabel}</div>
      <h2 class="modal-title">${evt.title}</h2>
      <p class="modal-body">${evt.story}</p>
      ${vocabHtml}
      <div class="choices-list">${choicesHtml}</div>
    `;
      this.modalCard.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const choiceId = btn.dataset.choiceId;
          if (!choiceId) return;
          this.audio.playSfx("seal");
          this.closeModal();
          this.engine.resolveEventChoice(evt.id, choiceId);
        });
      });
    }
    showFactionModal(faction, stance) {
      const meta = FACTION_META[faction];
      this.enqueueModal(() => {
        this.modalCard.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
          <span class="badge-icon ${faction}" style="width:46px;height:46px;"></span>
          <div>
            <div class="modal-kicker" style="margin-bottom:4px;">Diplomatic Badge</div>
            <h2 class="modal-title" style="margin:0;">${meta.name} \u2014 ${this.formatStance(stance)}</h2>
          </div>
        </div>
        <p class="modal-body">${meta.role}</p>
        <div class="vocab-callout">
          <strong>Tip:</strong> Send a Diplomatic Envoy from Port Cities or the Northern Plain to improve relations with hostile or neutral powers.
        </div>
        <div class="modal-footer">
          <button id="btn-modal-close" class="btn-primary" type="button">Close</button>
        </div>
      `;
        this.modalCard.querySelector("#btn-modal-close")?.addEventListener("click", () => {
          this.audio.playSfx("click");
          this.closeModal();
        });
      });
    }
    openGlossaryModal() {
      const itemsHtml = GLOSSARY_ENTRIES.map(
        (g) => `
      <div class="glossary-item">
        <div class="glossary-term">${g.term}</div>
        <div class="glossary-def">${g.definition}</div>
        <div class="glossary-realworld">${g.realWorld}</div>
      </div>
    `
      ).join("");
      this.enqueueModal(() => {
        this.modalCard.innerHTML = `
        <div class="modal-kicker">K\u201312 World History Reference</div>
        <h2 class="modal-title">Glossary & Strategy Guide</h2>
        <p class="modal-body">
          Plain-language definitions of key historical terms and how they connect to real-world systems.
        </p>
        <div class="glossary-list">${itemsHtml}</div>
        <div class="modal-footer">
          <button id="btn-glossary-close" class="btn-primary" type="button">Back to Map</button>
        </div>
      `;
        this.modalCard.querySelector("#btn-glossary-close")?.addEventListener("click", () => {
          this.audio.playSfx("click");
          this.closeModal();
        });
      });
    }
    showVictoryModal(state) {
      const decisionsHtml = state.decisions.map(
        (d) => `<li><span class="step-num">\u2605</span><span><strong>${d.year} \u2014 ${d.eventTitle}:</strong> ${d.choiceTitle}</span></li>`
      ).join("");
      this.modalCard.innerHTML = `
      <div class="modal-kicker success">January 1, 1804 \xB7 Sovereignty Achieved</div>
      <h2 class="modal-title">Independent Haiti Proclaimed!</h2>
      <p class="modal-body">
        Against three European empires, tropical storms, and international embargoes, you guided
        Saint-Domingue to become independent Haiti\u2014the world's first free Black republic and the only
        nation founded by a successful revolution of enslaved people holding the world to Universal Rights.
      </p>
      <div class="summary-stats">
        <div class="summary-stat-box">
          <div class="summary-stat-val">${state.score}</div>
          <div class="summary-stat-lbl">Chronicle Score</div>
        </div>
        <div class="summary-stat-box">
          <div class="summary-stat-val">${state.resources.morale}%</div>
          <div class="summary-stat-lbl">Final Morale</div>
        </div>
        <div class="summary-stat-box">
          <div class="summary-stat-val">${state.stormsSurvived}</div>
          <div class="summary-stat-lbl">Storms Weathered</div>
        </div>
        <div class="summary-stat-box">
          <div class="summary-stat-val">${state.invasionsRepelled}</div>
          <div class="summary-stat-lbl">Invasions Repelled</div>
        </div>
      </div>
      <ol class="guide-steps">${decisionsHtml}</ol>
      <div class="modal-footer">
        <button id="btn-victory-replay" class="btn-primary" type="button">Play Chronicle Again</button>
      </div>
    `;
      this.modalCard.querySelector("#btn-victory-replay")?.addEventListener("click", () => {
        this.audio.playSfx("seal");
        this.closeModal();
        this.engine.startNewGame(true);
      });
    }
    showDefeatModal(state) {
      const phase = PHASES[Math.min(state.phaseIndex, PHASES.length - 1)];
      this.modalCard.innerHTML = `
      <div class="modal-kicker warning">Chronicle Setback \xB7 ${phase.yearLabel}</div>
      <h2 class="modal-title">The Movement Faltered</h2>
      <p class="modal-body">${state.lossReason}</p>
      <div class="vocab-callout">
        <strong>Strategy Tip:</strong> Upgrade Mountain Fortresses in Central Mountains for high Defense,
        and Diversify Crops in Hidden Inland Valleys to protect Supplies from Tropical Storms and Embargoes.
      </div>
      <div class="modal-footer">
        <button id="btn-retry-phase" class="btn-primary" type="button">Try Again (${phase.yearLabel})</button>
        <button id="btn-restart-all" class="btn-secondary" type="button">Restart from 1791</button>
      </div>
    `;
      this.modalCard.querySelector("#btn-retry-phase")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
        this.engine.retryCurrentPhase();
      });
      this.modalCard.querySelector("#btn-restart-all")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
        this.engine.startNewGame(false);
      });
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const engine = new GameEngine();
    const audio = new GameAudio();
    void audio.preload();
    const hud = new HudController(engine, audio);
    const mapScene = new MapScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0f3a54",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [mapScene]
    });
    game.scene.start("MapScene", { engine });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          engine.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          engine.setPaused(false);
        });
      }
    });
    const syncWindowState = () => {
      const s = engine.state;
      const phase = PHASES[Math.min(s.phaseIndex, PHASES.length - 1)];
      if (!window.game) return;
      window.game.state = {
        screen: s.screen === "victory" ? "gameover" : s.screen,
        score: s.score,
        lives: Math.max(0, Math.ceil(s.resources.morale / 34)),
        player: {
          phaseIndex: s.phaseIndex,
          year: phase.yearLabel,
          ap: s.ap,
          selectedRegion: s.selectedRegion,
          supplies: s.resources.supplies,
          morale: s.resources.morale,
          diplomacy: s.resources.diplomacy,
          defense: s.resources.defense
        }
      };
    };
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        player: {
          phaseIndex: 0,
          year: "1791",
          ap: 3,
          selectedRegion: "central_mountains",
          supplies: 58,
          morale: 68,
          diplomacy: 48,
          defense: 44
        }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          mapScene.update(performance.now(), 16.67);
        }
        syncWindowState();
      },
      pause() {
        engine.setPaused(true);
      },
      resume() {
        engine.setPaused(false);
      },
      selectRegion(id) {
        engine.selectRegion(id);
      },
      performAction(actionId) {
        return engine.performAction(actionId);
      },
      advanceTimeline() {
        engine.requestAdvanceTimeline();
      }
    };
    engine.on("state-change", syncWindowState);
    hud.render(engine.state);
    syncWindowState();
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTYwQ1NBbS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvZGF0YS9oaXN0b3JpY2FsRGF0YS50cyIsICIuLi9zcmMvc2NlbmVzL01hcFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpb01hbmFnZXIudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc3lzdGVtcy9nYW1lRW5naW5lLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBQSEFTRVMgfSBmcm9tICcuL2RhdGEvaGlzdG9yaWNhbERhdGEnO1xuaW1wb3J0IHsgTWFwU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NYXBTY2VuZSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL3N5c3RlbXMvYXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7IEdhbWVFbmdpbmUgfSBmcm9tICcuL3N5c3RlbXMvZ2FtZUVuZ2luZSc7XG5pbXBvcnQgeyBBY3Rpb25JZCwgUmVnaW9uSWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgZW5naW5lID0gbmV3IEdhbWVFbmdpbmUoKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKGVuZ2luZSwgYXVkaW8pO1xuXG4gIGNvbnN0IG1hcFNjZW5lID0gbmV3IE1hcFNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBmM2E1NCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgfSxcbiAgICBzY2VuZTogW21hcFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gUGFzcyBlbmdpbmUgdG8gTWFwU2NlbmVcbiAgZ2FtZS5zY2VuZS5zdGFydCgnTWFwU2NlbmUnLCB7IGVuZ2luZSB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZW5naW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBlbmdpbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyBpbnNwZWN0aW9uIGFuZCBwbGF5dGVzdGluZ1xuICBjb25zdCBzeW5jV2luZG93U3RhdGUgPSAoKSA9PiB7XG4gICAgY29uc3QgcyA9IGVuZ2luZS5zdGF0ZTtcbiAgICBjb25zdCBwaGFzZSA9IFBIQVNFU1tNYXRoLm1pbihzLnBoYXNlSW5kZXgsIFBIQVNFUy5sZW5ndGggLSAxKV07XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiBzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknID8gJ2dhbWVvdmVyJyA6IHMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHMuc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHMucmVzb3VyY2VzLm1vcmFsZSAvIDM0KSksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcGhhc2VJbmRleDogcy5waGFzZUluZGV4LFxuICAgICAgICB5ZWFyOiBwaGFzZS55ZWFyTGFiZWwsXG4gICAgICAgIGFwOiBzLmFwLFxuICAgICAgICBzZWxlY3RlZFJlZ2lvbjogcy5zZWxlY3RlZFJlZ2lvbixcbiAgICAgICAgc3VwcGxpZXM6IHMucmVzb3VyY2VzLnN1cHBsaWVzLFxuICAgICAgICBtb3JhbGU6IHMucmVzb3VyY2VzLm1vcmFsZSxcbiAgICAgICAgZGlwbG9tYWN5OiBzLnJlc291cmNlcy5kaXBsb21hY3ksXG4gICAgICAgIGRlZmVuc2U6IHMucmVzb3VyY2VzLmRlZmVuc2UsXG4gICAgICB9LFxuICAgIH07XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcGhhc2VJbmRleDogMCxcbiAgICAgICAgeWVhcjogJzE3OTEnLFxuICAgICAgICBhcDogMyxcbiAgICAgICAgc2VsZWN0ZWRSZWdpb246ICdjZW50cmFsX21vdW50YWlucycsXG4gICAgICAgIHN1cHBsaWVzOiA1OCxcbiAgICAgICAgbW9yYWxlOiA2OCxcbiAgICAgICAgZGlwbG9tYWN5OiA0OCxcbiAgICAgICAgZGVmZW5zZTogNDQsXG4gICAgICB9LFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIG1hcFNjZW5lLnVwZGF0ZShwZXJmb3JtYW5jZS5ub3coKSwgMTYuNjcpO1xuICAgICAgfVxuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgIGVuZ2luZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICBlbmdpbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHNlbGVjdFJlZ2lvbihpZDogUmVnaW9uSWQpOiB2b2lkIHtcbiAgICAgIGVuZ2luZS5zZWxlY3RSZWdpb24oaWQpO1xuICAgIH0sXG4gICAgcGVyZm9ybUFjdGlvbihhY3Rpb25JZDogQWN0aW9uSWQpOiBib29sZWFuIHtcbiAgICAgIHJldHVybiBlbmdpbmUucGVyZm9ybUFjdGlvbihhY3Rpb25JZCk7XG4gICAgfSxcbiAgICBhZHZhbmNlVGltZWxpbmUoKTogdm9pZCB7XG4gICAgICBlbmdpbmUucmVxdWVzdEFkdmFuY2VUaW1lbGluZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgZW5naW5lLm9uKCdzdGF0ZS1jaGFuZ2UnLCBzeW5jV2luZG93U3RhdGUpO1xuICBodWQucmVuZGVyKGVuZ2luZS5zdGF0ZSk7XG4gIHN5bmNXaW5kb3dTdGF0ZSgpO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCB7XG4gIEFjdGlvbklkLFxuICBGYWN0aW9uSWQsXG4gIEdsb3NzYXJ5RW50cnksXG4gIEhpc3RvcmljYWxFdmVudCxcbiAgUGhhc2VDb25maWcsXG4gIFJlZ2lvbkFjdGlvbkRlZixcbiAgUmVnaW9uQ29uZmlnLFxuICBSZWdpb25JZCxcbiAgU3lzdGVtR3VpZGUsXG4gIFR1dG9yaWFsU3RlcCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgRkFDVElPTl9NRVRBOiBSZWNvcmQ8XG4gIEZhY3Rpb25JZCxcbiAgeyBuYW1lOiBzdHJpbmc7IGZyYW1lSW5kZXg6IG51bWJlcjsgcm9sZTogc3RyaW5nIH1cbj4gPSB7XG4gIGZyYW5jZToge1xuICAgIG5hbWU6ICdGcmFuY2UnLFxuICAgIGZyYW1lSW5kZXg6IDAsXG4gICAgcm9sZTogJ0NvbG9uaWFsIHJ1bGVyIHVuZGVyZ29pbmcgaXRzIG93biByZXZvbHV0aW9uOyBhYm9saXNoZWQgc2xhdmVyeSBpbiAxNzk0IGJlZm9yZSBhbiBpbXBlcmlhbCBleHBlZGl0aW9uIHRyaWVkIHRvIHJlc3RvcmUgaXQgaW4gMTgwMi4nLFxuICB9LFxuICBzcGFpbjoge1xuICAgIG5hbWU6ICdTcGFpbicsXG4gICAgZnJhbWVJbmRleDogMSxcbiAgICByb2xlOiAnQ29udHJvbGxlZCBlYXN0ZXJuIEhpc3BhbmlvbGE7IGluaXRpYWxseSBvZmZlcmVkIHdlYXBvbnMgYW5kIHJlZnVnZSB0byB3ZWFrZW4gRnJhbmNlIGJlZm9yZSBwZWFjZSB0cmVhdGllcyBzaGlmdGVkIGFsbGlhbmNlcy4nLFxuICB9LFxuICBicml0YWluOiB7XG4gICAgbmFtZTogJ0JyaXRhaW4nLFxuICAgIGZyYW1lSW5kZXg6IDIsXG4gICAgcm9sZTogJ05hdmFsIHN1cGVycG93ZXIgc2Vla2luZyB3ZWFsdGh5IENhcmliYmVhbiBzdWdhciBwb3J0czsgbGF0ZXIgc2lnbmVkIHRyYWRlIHRydWNlcyB3aGVuIEZyYW5jZSBiZWNhbWUgaXRzIG1haW4gcml2YWwuJyxcbiAgfSxcbiAgaW5kZXBlbmRlbnQ6IHtcbiAgICBuYW1lOiAnSW5kZXBlbmRlbnQgRm9yY2VzJyxcbiAgICBmcmFtZUluZGV4OiAzLFxuICAgIHJvbGU6ICdGb3JtZXJseSBlbnNsYXZlZCBjaXRpemVucyBhbmQgZnJlZWRvbSBmaWdodGVycyB1bml0aW5nIGFjcm9zcyBwbGFpbnMsIG1vdW50YWlucywgYW5kIHZhbGxleXMgdG8gYnVpbGQgc292ZXJlaWduIEhhaXRpLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUkVHSU9OUzogUmVjb3JkPFJlZ2lvbklkLCBSZWdpb25Db25maWc+ID0ge1xuICBub3J0aGVybl9wbGFpbjoge1xuICAgIGlkOiAnbm9ydGhlcm5fcGxhaW4nLFxuICAgIG5hbWU6ICdOb3J0aGVybiBQbGFpbicsXG4gICAgc3VidGl0bGU6ICdIZWFydCBvZiB0aGUgMTc5MSBVcHJpc2luZycsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnRmVydGlsZSBjb2FzdGFsIHBsYWlucyBuZWFyIExlIENhcCB3aGVyZSBlbnNsYXZlZCB3b3JrZXJzIGxhdW5jaGVkIHRoZSByZXZvbHV0aW9uLiBSaWNoIGluIHN1cHBsaWVzIGJ1dCBleHBvc2VkIHRvIGZsZWV0cy4nLFxuICAgIG1hcFU6IDAuNTQsXG4gICAgbWFwVjogMC4yNSxcbiAgICBwcmltYXJ5VHlwZTogJ3BsYWluJyxcbiAgICBhdmFpbGFibGVBY3Rpb25zOiBbJ3JhbGx5X21vcmFsZScsICdkaXBsb21hdGljX2Vudm95JywgJ2RlZmVuZF9wb3J0J10sXG4gICAgc3Rvcm1FeHBvc3VyZTogMC42NSxcbiAgfSxcbiAgY2VudHJhbF9tb3VudGFpbnM6IHtcbiAgICBpZDogJ2NlbnRyYWxfbW91bnRhaW5zJyxcbiAgICBuYW1lOiAnQ2VudHJhbCBNb3VudGFpbnMnLFxuICAgIHN1YnRpdGxlOiAnTmF0dXJhbCBIaWdobGFuZCBTdHJvbmdob2xkJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdTdGVlcCByaWRnZXMgYW5kIG5hcnJvdyBwYXNzZXMgaWRlYWwgZm9yIE1vdW50YWluIEZvcnRyZXNzZXMgdGhhdCBzdG9wIG11Y2ggbGFyZ2VyIGltcGVyaWFsIGFybWllcy4nLFxuICAgIG1hcFU6IDAuNzIsXG4gICAgbWFwVjogMC40NSxcbiAgICBwcmltYXJ5VHlwZTogJ2ZvcnRyZXNzJyxcbiAgICBhdmFpbGFibGVBY3Rpb25zOiBbJ3VwZ3JhZGVfZm9ydHJlc3MnLCAncmFsbHlfbW9yYWxlJywgJ2RpcGxvbWF0aWNfZW52b3knXSxcbiAgICBzdG9ybUV4cG9zdXJlOiAwLjIsXG4gIH0sXG4gIGlubGFuZF92YWxsZXlzOiB7XG4gICAgaWQ6ICdpbmxhbmRfdmFsbGV5cycsXG4gICAgbmFtZTogJ0hpZGRlbiBJbmxhbmQgVmFsbGV5cycsXG4gICAgc3VidGl0bGU6ICdTaGVsdGVyZWQgRm9vZCAmIENyb3AgQmFzaW4nLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0NvbmNlYWxlZCByaXZlciB2YWxsZXlzIHNoZWx0ZXJlZCBmcm9tIG5hdmFsIGJsb2NrYWRlcy4gRGl2ZXJzaWZ5aW5nIGNyb3BzIGhlcmUgcHJvdGVjdHMgZm9vZCBzdXBwbGllcyBmcm9tIHN0b3JtcyBhbmQgZW1iYXJnb2VzLicsXG4gICAgbWFwVTogMC41OSxcbiAgICBtYXBWOiAwLjM5LFxuICAgIHByaW1hcnlUeXBlOiAndmFsbGV5JyxcbiAgICBhdmFpbGFibGVBY3Rpb25zOiBbJ2N1bHRpdmF0ZV92YWxsZXknLCAnZGl2ZXJzaWZ5X2Nyb3BzJywgJ3VwZ3JhZGVfZm9ydHJlc3MnXSxcbiAgICBzdG9ybUV4cG9zdXJlOiAwLjUsXG4gIH0sXG4gIHBvcnRfY2l0aWVzOiB7XG4gICAgaWQ6ICdwb3J0X2NpdGllcycsXG4gICAgbmFtZTogJ1BvcnQgQ2l0aWVzJyxcbiAgICBzdWJ0aXRsZTogJ0hhcmJvcnMgJiBEaXBsb21hdGljIEdhdGV3YXlzJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdTaGVsdGVyZWQgd2VzdGVybiBiYXlzIGNvbm5lY3RpbmcgU2FpbnQtRG9taW5ndWUgdG8gQXRsYW50aWMgdHJhZGUgYW5kIGZvcmVpZ24gZW52b3lzLiBNdXN0IGJlIGRlZmVuZGVkIGZyb20gbGFuZGluZ3MuJyxcbiAgICBtYXBVOiAwLjUwLFxuICAgIG1hcFY6IDAuNTcsXG4gICAgcHJpbWFyeVR5cGU6ICdwb3J0JyxcbiAgICBhdmFpbGFibGVBY3Rpb25zOiBbJ2RlZmVuZF9wb3J0JywgJ2RpcGxvbWF0aWNfZW52b3knLCAncmFsbHlfbW9yYWxlJ10sXG4gICAgc3Rvcm1FeHBvc3VyZTogMC44LFxuICB9LFxuICBzb3V0aGVybl9jb2FzdDoge1xuICAgIGlkOiAnc291dGhlcm5fY29hc3QnLFxuICAgIG5hbWU6ICdTb3V0aGVybiBDb2FzdCcsXG4gICAgc3VidGl0bGU6ICdQZW5pbnN1bGEgRmFybXMgJiBTZWEgQ292ZXMnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0xvbmcgQ2FyaWJiZWFuIHBlbmluc3VsYSB3aXRoIHZpdGFsIGNvYXN0YWwgZmFybXMgYW5kIG1vdW50YWluIHJpZGdlcy4gSGlnaCB0cm9waWNhbCBzdG9ybSByaXNrIGlmIGNyb3BzIGFyZSBub3QgZGl2ZXJzaWZpZWQuJyxcbiAgICBtYXBVOiAwLjM2LFxuICAgIG1hcFY6IDAuNzAsXG4gICAgcHJpbWFyeVR5cGU6ICdjb2FzdCcsXG4gICAgYXZhaWxhYmxlQWN0aW9uczogWydjdWx0aXZhdGVfdmFsbGV5JywgJ2RpdmVyc2lmeV9jcm9wcycsICdkZWZlbmRfcG9ydCddLFxuICAgIHN0b3JtRXhwb3N1cmU6IDAuOSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBSRUdJT05fT1JERVI6IFJlZ2lvbklkW10gPSBbXG4gICdub3J0aGVybl9wbGFpbicsXG4gICdjZW50cmFsX21vdW50YWlucycsXG4gICdpbmxhbmRfdmFsbGV5cycsXG4gICdwb3J0X2NpdGllcycsXG4gICdzb3V0aGVybl9jb2FzdCcsXG5dO1xuXG5leHBvcnQgY29uc3QgQUNUSU9OUzogUmVjb3JkPEFjdGlvbklkLCBSZWdpb25BY3Rpb25EZWY+ID0ge1xuICB1cGdyYWRlX2ZvcnRyZXNzOiB7XG4gICAgaWQ6ICd1cGdyYWRlX2ZvcnRyZXNzJyxcbiAgICBsYWJlbDogJ1VwZ3JhZGUgTW91bnRhaW4gRm9ydHJlc3MnLFxuICAgIHNob3J0QmVuZWZpdDogJysxOCBEZWZlbnNlIFx1MDBCNyBQcm90ZWN0cyBhZ2FpbnN0IGludmFzaW9ucycsXG4gICAgYXBDb3N0OiAxLFxuICAgIHN1cHBsaWVzQ29zdDogMTQsXG4gIH0sXG4gIGN1bHRpdmF0ZV92YWxsZXk6IHtcbiAgICBpZDogJ2N1bHRpdmF0ZV92YWxsZXknLFxuICAgIGxhYmVsOiAnQ3VsdGl2YXRlIElubGFuZCBWYWxsZXknLFxuICAgIHNob3J0QmVuZWZpdDogJysyNCBTdXBwbGllcyBcdTAwQjcgQnVpbGRzIGxvY2FsIGZvb2Qgc3RvcmVzJyxcbiAgICBhcENvc3Q6IDEsXG4gICAgc3VwcGxpZXNDb3N0OiAwLFxuICB9LFxuICBkaXZlcnNpZnlfY3JvcHM6IHtcbiAgICBpZDogJ2RpdmVyc2lmeV9jcm9wcycsXG4gICAgbGFiZWw6ICdEaXZlcnNpZnkgQ3JvcHMnLFxuICAgIHNob3J0QmVuZWZpdDogJ1N0b3JtICYgRW1iYXJnbyBTaGllbGQgXHUwMEI3ICsxMCBTdXBwbGllcycsXG4gICAgYXBDb3N0OiAxLFxuICAgIHN1cHBsaWVzQ29zdDogMTAsXG4gIH0sXG4gIGRpcGxvbWF0aWNfZW52b3k6IHtcbiAgICBpZDogJ2RpcGxvbWF0aWNfZW52b3knLFxuICAgIGxhYmVsOiAnU2VuZCBEaXBsb21hdGljIEVudm95JyxcbiAgICBzaG9ydEJlbmVmaXQ6ICcrMTQgRGlwbG9tYWN5IFx1MDBCNyBJbXByb3ZlcyBmb3JlaWduIHN0YW5jZScsXG4gICAgYXBDb3N0OiAxLFxuICAgIHN1cHBsaWVzQ29zdDogOCxcbiAgfSxcbiAgZGVmZW5kX3BvcnQ6IHtcbiAgICBpZDogJ2RlZmVuZF9wb3J0JyxcbiAgICBsYWJlbDogJ0RlZmVuZCBQb3J0JyxcbiAgICBzaG9ydEJlbmVmaXQ6ICcrMTQgRGVmZW5zZSBcdTAwQjcgU2hpZWxkcyBoYXJib3IgJiB0cmFkZScsXG4gICAgYXBDb3N0OiAxLFxuICAgIHN1cHBsaWVzQ29zdDogMTIsXG4gIH0sXG4gIHJhbGx5X21vcmFsZToge1xuICAgIGlkOiAncmFsbHlfbW9yYWxlJyxcbiAgICBsYWJlbDogJ1JhbGx5IENvbW11bml0aWVzJyxcbiAgICBzaG9ydEJlbmVmaXQ6ICcrMTQgTW9yYWxlIFx1MDBCNyBTdHJlbmd0aGVucyB1bml0eScsXG4gICAgYXBDb3N0OiAxLFxuICAgIHN1cHBsaWVzQ29zdDogNixcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBQSEFTRVM6IFBoYXNlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICB5ZWFyTGFiZWw6ICcxNzkxJyxcbiAgICBzaG9ydFllYXI6ICcxNzkxJyxcbiAgICB0aXRsZTogJ1RoZSBTcGFyayAmIFVuaXZlcnNhbCBSaWdodHMnLFxuICAgIG9iamVjdGl2ZTogJ0J1aWxkIGVhcmx5IFN1cHBsaWVzICYgTW91bnRhaW4gRm9ydHJlc3NlcyB0byBzZWN1cmUgdGhlIHVwcmlzaW5nLicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdOZXdzIG9mIHRoZSBEZWNsYXJhdGlvbiBvZiB0aGUgUmlnaHRzIG9mIE1hbiByZWFjaGVzIFNhaW50LURvbWluZ3VlLiBFbnNsYXZlZCBwZW9wbGUgb3JnYW5pemUgYWNyb3NzIHRoZSBOb3J0aGVybiBQbGFpbiB0byBjbGFpbSB1bml2ZXJzYWwgbGliZXJ0eS4nLFxuICAgIGhhc1N0b3JtUmlzazogZmFsc2UsXG4gICAgaGFzSW52YXNpb25SaXNrOiBmYWxzZSxcbiAgICBpbnZhc2lvblN0cmVuZ3RoOiAwLFxuICAgIGVtYmFyZ29BY3RpdmU6IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgeWVhckxhYmVsOiAnMTc5M1x1MjAxMzE3OTQnLFxuICAgIHNob3J0WWVhcjogJzE3OTMnLFxuICAgIHRpdGxlOiAnRW1hbmNpcGF0aW9uICYgU2hpZnRpbmcgQWxsaWFuY2VzJyxcbiAgICBvYmplY3RpdmU6ICdVc2UgRGlwbG9tYWN5IHRvIG5hdmlnYXRlIFNwYWluLCBCcml0YWluLCBhbmQgRnJhbmNlIHdoaWxlIGRlZmVuZGluZyBwb3J0cy4nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2FyIGJyZWFrcyBvdXQgYW1vbmcgRXVyb3BlYW4gZW1waXJlcy4gRnJlZWRvbSBmaWdodGVycyBsZXZlcmFnZSByaXZhbCBwb3dlcnMgdW50aWwgRnJhbmNlIG9mZmljaWFsbHkgYWJvbGlzaGVzIHNsYXZlcnkgaW4gMTc5NC4nLFxuICAgIHN5c3RlbUd1aWRlSWQ6ICdkaXBsb21hY3knLFxuICAgIGhhc1N0b3JtUmlzazogZmFsc2UsXG4gICAgaGFzSW52YXNpb25SaXNrOiB0cnVlLFxuICAgIGludmFzaW9uU3RyZW5ndGg6IDQ1LFxuICAgIGVtYmFyZ29BY3RpdmU6IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgeWVhckxhYmVsOiAnMTc5OFx1MjAxMzE4MDEnLFxuICAgIHNob3J0WWVhcjogJzE3OTgnLFxuICAgIHRpdGxlOiAnQ29uc29saWRhdGlvbiAmIEhpZGRlbiBWYWxsZXlzJyxcbiAgICBvYmplY3RpdmU6ICdDdWx0aXZhdGUgJiBEaXZlcnNpZnkgQ3JvcHMgaW4gSGlkZGVuIFZhbGxleXMgYmVmb3JlIFRyb3BpY2FsIFN0b3JtcyBoaXQhJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1dpdGggZm9yZWlnbiBhcm1pZXMgcHVzaGVkIGJhY2ssIFNhaW50LURvbWluZ3VlIG11c3QgcmVidWlsZCBpdHMgZWNvbm9teSBhbmQgcHJlcGFyZSBmb3IgQ2FyaWJiZWFuIGh1cnJpY2FuZXMuJyxcbiAgICBzeXN0ZW1HdWlkZUlkOiAnc3Rvcm1zJyxcbiAgICBoYXNTdG9ybVJpc2s6IHRydWUsXG4gICAgaGFzSW52YXNpb25SaXNrOiBmYWxzZSxcbiAgICBpbnZhc2lvblN0cmVuZ3RoOiAwLFxuICAgIGVtYmFyZ29BY3RpdmU6IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDMsXG4gICAgeWVhckxhYmVsOiAnMTgwMlx1MjAxMzE4MDMnLFxuICAgIHNob3J0WWVhcjogJzE4MDInLFxuICAgIHRpdGxlOiAnRGVmZW5kaW5nIHRoZSBNb3VudGFpbnMnLFxuICAgIG9iamVjdGl2ZTogJ1JlYWNoIDcwKyBEZWZlbnNlIHdpdGggTW91bnRhaW4gRm9ydHJlc3NlcyB0byByZXBlbCB0aGUgaW1wZXJpYWwgZXhwZWRpdGlvbi4nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBtYXNzaXZlIEV1cm9wZWFuIGZsZWV0IGFycml2ZXMgdG8gcmVzdG9yZSBjb2xvbmlhbCBydWxlLiBNb3VudGFpbiBzdHJvbmdob2xkcyBhbmQgdW5pdGVkIG1vcmFsZSBhcmUgdGhlIGtleSB0byBzdXJ2aXZhbC4nLFxuICAgIHN5c3RlbUd1aWRlSWQ6ICdmb3J0aWZpY2F0aW9ucycsXG4gICAgaGFzU3Rvcm1SaXNrOiB0cnVlLFxuICAgIGhhc0ludmFzaW9uUmlzazogdHJ1ZSxcbiAgICBpbnZhc2lvblN0cmVuZ3RoOiA3MixcbiAgICBlbWJhcmdvQWN0aXZlOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA0LFxuICAgIHllYXJMYWJlbDogJzE4MDQnLFxuICAgIHNob3J0WWVhcjogJzE4MDQnLFxuICAgIHRpdGxlOiAnSW5kZXBlbmRlbmNlICYgSW50ZXJuYXRpb25hbCBJc29sYXRpb24nLFxuICAgIG9iamVjdGl2ZTogJ1N1c3RhaW4gU3VwcGxpZXMgJiBNb3JhbGUgdW5kZXIgZm9yZWlnbiBFbWJhcmdvZXMgdG8gcHJvY2xhaW0gSGFpdGkhJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0luZGVwZW5kZW50IEhhaXRpIGlzIHByb2NsYWltZWQgb24gSmFudWFyeSAxLCAxODA0XHUyMDE0dGhlIHdvcmxkXHUyMDE5cyBmaXJzdCBmcmVlIEJsYWNrIHJlcHVibGljXHUyMDE0ZmFjaW5nIGludGVybmF0aW9uYWwgdHJhZGUgaXNvbGF0aW9uLicsXG4gICAgc3lzdGVtR3VpZGVJZDogJ2VtYmFyZ28nLFxuICAgIGhhc1N0b3JtUmlzazogZmFsc2UsXG4gICAgaGFzSW52YXNpb25SaXNrOiBmYWxzZSxcbiAgICBpbnZhc2lvblN0cmVuZ3RoOiAwLFxuICAgIGVtYmFyZ29BY3RpdmU6IHRydWUsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1lTVEVNX0dVSURFUzogUmVjb3JkPFN5c3RlbUd1aWRlWydpZCddLCBTeXN0ZW1HdWlkZT4gPSB7XG4gIGRpcGxvbWFjeToge1xuICAgIGlkOiAnZGlwbG9tYWN5JyxcbiAgICBraWNrZXI6ICdOZXcgU3lzdGVtIFVubG9ja2VkIFx1MDBCNyAxNzkzXHUyMDEzMTc5NCcsXG4gICAgdGl0bGU6ICdTaGlmdGluZyBEaXBsb21hdGljIEFsbGlhbmNlcycsXG4gICAgaW50cm86XG4gICAgICAnRXVyb3BlYW4gZW1waXJlcyBhcmUgbm93IGNvbXBldGluZyBmb3IgU2FpbnQtRG9taW5ndWUuIENoZWNrIHRoZSBjaXJjdWxhciBEaXBsb21hdGljIEJhZGdlcyBhdCB0aGUgdG9wIG9mIHRoZSBzY3JlZW4hJyxcbiAgICBzdGVwczogW1xuICAgICAgJ0VhY2ggYmFkZ2Ugc2hvd3MgYSBmb3JlaWduIHBvd2VyXHUyMDE5cyBzdGFuY2U6IEFsbGllZCAoZ3JlZW4pLCBOZXV0cmFsIChncmF5KSwgSG9zdGlsZSAocmVkKSwgb3IgRW1iYXJnbyAoYW1iZXIpLicsXG4gICAgICAnU2VuZCBEaXBsb21hdGljIEVudm95cyBmcm9tIFBvcnQgQ2l0aWVzIG9yIHRoZSBOb3J0aGVybiBQbGFpbiB0byByYWlzZSBEaXBsb21hY3kgYW5kIHNoaWZ0IHJpdmFscyB0b3dhcmQgTmV1dHJhbCBvciBBbGxpZWQuJyxcbiAgICAgICdBbGxpYW5jZXMgY2hhbmdlIHF1aWNrbHkhIFdhdGNoIGhpc3RvcmljYWwgZXZlbnRzIGNsb3NlbHlcdTIwMTRhbiBhbGx5IGluIDE3OTMgbWF5IGJlY29tZSBhIHJpdmFsIGJ5IDE4MDIuJyxcbiAgICBdLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbC1Xb3JsZCBTa2lsbDogU3RyYXRlZ2ljIG5lZ290aWF0aW9uIG1lYW5zIHdlaWdoaW5nIHNob3J0LXRlcm0gaGVscCBhZ2FpbnN0IGxvbmctdGVybSBpbmRlcGVuZGVuY2UuJyxcbiAgfSxcbiAgc3Rvcm1zOiB7XG4gICAgaWQ6ICdzdG9ybXMnLFxuICAgIGtpY2tlcjogJ05ldyBTeXN0ZW0gVW5sb2NrZWQgXHUwMEI3IDE3OThcdTIwMTMxODAxJyxcbiAgICB0aXRsZTogJ1Ryb3BpY2FsIFN0b3JtcyAmIENyb3AgRGl2ZXJzaWZpY2F0aW9uJyxcbiAgICBpbnRybzpcbiAgICAgICdDYXJpYmJlYW4gaHVycmljYW5lIHNlYXNvbiB0aHJlYXRlbnMgY29hc3RhbCBwbGFudGF0aW9ucyBhbmQgc2luZ2xlLWNyb3Agc3VnYXIgZmllbGRzLicsXG4gICAgc3RlcHM6IFtcbiAgICAgICdTZWxlY3QgSGlkZGVuIElubGFuZCBWYWxsZXlzIG9yIHRoZSBTb3V0aGVybiBDb2FzdCBhbmQgY2hvb3NlIFwiRGl2ZXJzaWZ5IENyb3BzXCIgKHBsYW50aW5nIGNhc3NhdmEsIHBsYW50YWlucywgYW5kIGNvZmZlZSBhbG9uZ3NpZGUgc3VnYXIpLicsXG4gICAgICAnRGl2ZXJzaWZpZWQgcmVnaW9ucyBsb3NlIGZhciBmZXdlciBTdXBwbGllcyB3aGVuIGEgVHJvcGljYWwgU3Rvcm0gc3dlZXBzIGFjcm9zcyB0aGUgbWFwLicsXG4gICAgICAnSGlkZGVuIElubGFuZCBWYWxsZXlzIGFyZSBhbHNvIG5hdHVyYWxseSBzaGVsdGVyZWQgZnJvbSBuYXZhbCBhdHRhY2tzLicsXG4gICAgXSxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwtV29ybGQgU2tpbGw6IFJpc2sgbWl0aWdhdGlvblx1MjAxNG5ldmVyIHJlbHkgb24gYSBzaW5nbGUgY3JvcCBvciBzaW5nbGUgaW5jb21lIHNvdXJjZSB3aGVuIHN0b3JtcyBjYW4gc3RyaWtlLicsXG4gIH0sXG4gIGZvcnRpZmljYXRpb25zOiB7XG4gICAgaWQ6ICdmb3J0aWZpY2F0aW9ucycsXG4gICAga2lja2VyOiAnTmV3IFN5c3RlbSBVbmxvY2tlZCBcdTAwQjcgMTgwMlx1MjAxMzE4MDMnLFxuICAgIHRpdGxlOiAnTW91bnRhaW4gV2FyZmFyZSAmIEZvcnRpZmljYXRpb25zJyxcbiAgICBpbnRybzpcbiAgICAgICdBbiBpbXBlcmlhbCBleHBlZGl0aW9uIGZsZWV0IGlzIHNhaWxpbmcgdG93YXJkIFNhaW50LURvbWluZ3VlLiBPcGVuIGNvYXN0YWwgcGxhaW5zIGFyZSBoYXJkIHRvIGhvbGQgYWdhaW5zdCB3YXJzaGlwcywgc28gZ2VvZ3JhcGh5IGlzIHlvdXIgZ3JlYXRlc3QgYWxseSEnLFxuICAgIHN0ZXBzOiBbXG4gICAgICAnU2VsZWN0IENlbnRyYWwgTW91bnRhaW5zIGFuZCBjbGljayBcIlVwZ3JhZGUgTW91bnRhaW4gRm9ydHJlc3NcIiB0byBidWlsZCB1cCB0byBhIExldmVsIDMgQ2l0YWRlbC4nLFxuICAgICAgJ0hpZ2ggRGVmZW5zZSAoNzArKSBsZXRzIHlvdXIgZm9yY2VzIHJlcGVsIGltcGVyaWFsIGludmFzaW9ucyB3aXRoIG1pbmltYWwgTW9yYWxlIGxvc3MuJyxcbiAgICAgICdLZWVwIFN1cHBsaWVzIGFib3ZlIDIwIHNvIG1vdW50YWluIGdhcnJpc29ucyBzdGF5IGZlZCBkdXJpbmcgcHJvbG9uZ2VkIHNpZWdlcy4nLFxuICAgIF0sXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdSZWFsLVdvcmxkIFNraWxsOiBVc2luZyB0ZXJyYWluIGFuZCBzbWFydCBwcmVwYXJhdGlvbiBsZXRzIHNtYWxsZXIgdGVhbXMgb3ZlcmNvbWUgbGFyZ2VyIGZvcmNlcy4nLFxuICB9LFxuICBlbWJhcmdvOiB7XG4gICAgaWQ6ICdlbWJhcmdvJyxcbiAgICBraWNrZXI6ICdGaW5hbCBDaGFsbGVuZ2UgXHUwMEI3IDE4MDQnLFxuICAgIHRpdGxlOiAnSW50ZXJuYXRpb25hbCBJc29sYXRpb24gJiBFbWJhcmdvZXMnLFxuICAgIGludHJvOlxuICAgICAgJ0FmdGVyIGRlY2xhcmluZyBpbmRlcGVuZGVuY2UgaW4gMTgwNCwgbWFueSBmb3JlaWduIGdvdmVybm1lbnRzIHJlZnVzZSB0byB0cmFkZSB3aXRoIEhhaXRpXHUyMDE0YSBwb2xpY3kgY2FsbGVkIGFuIEVtYmFyZ28uJyxcbiAgICBzdGVwczogW1xuICAgICAgJ0R1cmluZyBhbiBFbWJhcmdvLCBjb2FzdGFsIHBvcnQgdHJhZGUgZHJvcHMgYW5kIFN1cHBsaWVzIGRyYWluIGZhc3RlciBlYWNoIHR1cm4uJyxcbiAgICAgICdEaXZlcnNpZmllZCBJbmxhbmQgVmFsbGV5cyBrZWVwIHlvdXIgcGVvcGxlIGZlZCB3aXRob3V0IG5lZWRpbmcgZm9yZWlnbiBpbXBvcnRzLicsXG4gICAgICAnTWFpbnRhaW4gTW9yYWxlIGFuZCBEaXBsb21hY3kgdGhyb3VnaCB0aGlzIGZpbmFsIHBoYXNlIHRvIHNlY3VyZSBIYWl0aVx1MjAxOXMgbGFzdGluZyBzb3ZlcmVpZ250eSEnLFxuICAgIF0sXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdSZWFsLVdvcmxkIFNraWxsOiBTZWxmLXJlbGlhbmNlIGFuZCBsb2NhbCBmb29kIHN5c3RlbXMgaGVscCBjb21tdW5pdGllcyBzdGF5IHJlc2lsaWVudCB3aGVuIG91dHNpZGUgc3VwcGx5IGNoYWlucyBjbG9zZS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEhJU1RPUklDQUxfRVZFTlRTOiBIaXN0b3JpY2FsRXZlbnRbXSA9IFtcbiAge1xuICAgIGlkOiAnZXZ0XzE3OTFfcmlnaHRzJyxcbiAgICBwaGFzZUluZGV4OiAwLFxuICAgIHllYXJMYWJlbDogJ0F1Z3VzdCAxNzkxJyxcbiAgICB0aXRsZTogJ1RoZSBTcGFyayBvZiBVbml2ZXJzYWwgUmlnaHRzJyxcbiAgICBzdG9yeTpcbiAgICAgICdUaGUgRnJlbmNoIFJldm9sdXRpb24gZGVjbGFyZWQgdGhhdCBcImFsbCBwZW9wbGUgYXJlIGJvcm4gZnJlZSBhbmQgZXF1YWwgaW4gcmlnaHRzLFwiIHlldCBTYWludC1Eb21pbmd1ZSByZW1haW5zIHRoZSB3ZWFsdGhpZXN0IHN1Z2FyIGNvbG9ueSBidWlsdCBvbiBlbnNsYXZlZCBsYWJvci4gQ29tbXVuaXR5IGxlYWRlcnMgZ2F0aGVyIGF0IG5pZ2h0IGluIHRoZSBOb3J0aGVybiBQbGFpbiB0byBkZWNpZGUgdGhlIG1vdmVtZW50XHUyMDE5cyBmaXJzdCBwcmlvcml0eS4nLFxuICAgIHZvY2FiVGVybTogJ1VuaXZlcnNhbCBSaWdodHMnLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ1RoZSBpZGVhIHRoYXQgYmFzaWMgZnJlZWRvbXMgYmVsb25nIHRvIGV2ZXJ5IGh1bWFuIGJlaW5nXHUyMDE0bm90IGp1c3QgY2l0aXplbnMgb2Ygb25lIGNvdW50cnkgb3Igc29jaWFsIGNsYXNzLicsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29yZ2FuaXplX21vdW50YWluX2NhbXBzJyxcbiAgICAgICAgdGl0bGU6ICdFc3RhYmxpc2ggSGlkZGVuIE1vdW50YWluIENhbXBzJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ01vdmUgZmFtaWxpZXMgYW5kIGZvb2Qgc3RvcmVzIGludG8gdGhlIENlbnRyYWwgTW91bnRhaW5zIGFuZCBIaWRkZW4gVmFsbGV5cyBzbyB0aGUgbW92ZW1lbnQgY2Fubm90IGJlIGVhc2lseSBjcnVzaGVkLicsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICcrMTUgRGVmZW5zZSBcdTAwQjcgKzEyIFN1cHBsaWVzIFx1MDBCNyArNSBNb3JhbGUnLFxuICAgICAgICBhcHBseTogKHN0YXRlKSA9PiB7XG4gICAgICAgICAgc3RhdGUucmVzb3VyY2VzLmRlZmVuc2UgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5kZWZlbnNlICsgMTUpO1xuICAgICAgICAgIHN0YXRlLnJlc291cmNlcy5zdXBwbGllcyA9IE1hdGgubWluKDEwMCwgc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzICsgMTIpO1xuICAgICAgICAgIHN0YXRlLnJlc291cmNlcy5tb3JhbGUgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5tb3JhbGUgKyA1KTtcbiAgICAgICAgICBzdGF0ZS5yZWdpb25zLmNlbnRyYWxfbW91bnRhaW5zLmZvcnRyZXNzTGV2ZWwgPSBNYXRoLm1heChcbiAgICAgICAgICAgIDEsXG4gICAgICAgICAgICBzdGF0ZS5yZWdpb25zLmNlbnRyYWxfbW91bnRhaW5zLmZvcnRyZXNzTGV2ZWxcbiAgICAgICAgICApO1xuICAgICAgICAgIHJldHVybiAnTW91bnRhaW4gY2FtcHMgc2VjdXJlZCEgQ2VudHJhbCBNb3VudGFpbnMgbm93IGhhcyBhIExldmVsIDEgbG9va291dC4nO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwcm9jbGFpbV9yaWdodHNfY2hhcnRlcicsXG4gICAgICAgIHRpdGxlOiAnQ2lyY3VsYXRlIGEgQ2hhcnRlciBvZiBVbml2ZXJzYWwgUmlnaHRzJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ1NlbmQgbWVzc2VuZ2VycyBhY3Jvc3MgZXZlcnkgcGFyaXNoIGRlbWFuZGluZyBlcXVhbCBjaXRpemVuc2hpcCBhbmQgcmFsbHlpbmcgY29tbXVuaXRpZXMgYXJvdW5kIHNoYXJlZCBpZGVhbHMuJyxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJysxOCBNb3JhbGUgXHUwMEI3ICsxMiBEaXBsb21hY3knLFxuICAgICAgICBhcHBseTogKHN0YXRlKSA9PiB7XG4gICAgICAgICAgc3RhdGUucmVzb3VyY2VzLm1vcmFsZSA9IE1hdGgubWluKDEwMCwgc3RhdGUucmVzb3VyY2VzLm1vcmFsZSArIDE4KTtcbiAgICAgICAgICBzdGF0ZS5yZXNvdXJjZXMuZGlwbG9tYWN5ID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5yZXNvdXJjZXMuZGlwbG9tYWN5ICsgMTIpO1xuICAgICAgICAgIHJldHVybiAnQ29tbXVuaXRpZXMgYWNyb3NzIFNhaW50LURvbWluZ3VlIHJhbGx5IGJlaGluZCB0aGUgQ2hhcnRlciBvZiBSaWdodHMhJztcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXZ0XzE3OTRfZW1hbmNpcGF0aW9uJyxcbiAgICBwaGFzZUluZGV4OiAxLFxuICAgIHllYXJMYWJlbDogJ0ZlYnJ1YXJ5IDE3OTQnLFxuICAgIHRpdGxlOiAnRW1hbmNpcGF0aW9uICYgVGhlIERpcGxvbWF0aWMgUGl2b3QnLFxuICAgIHN0b3J5OlxuICAgICAgJ1NwYWluIG9mZmVyZWQgZWFybHkgd2VhcG9ucyB0byB3ZWFrZW4gRnJhbmNlLCB3aGlsZSBCcml0aXNoIHdhcnNoaXBzIGV5ZSB0aGUgc3VnYXIgcG9ydHMuIE5vdywgRnJhbmNlXHUyMDE5cyBOYXRpb25hbCBDb252ZW50aW9uIG9mZmljaWFsbHkgYWJvbGlzaGVzIHNsYXZlcnkgYWNyb3NzIGl0cyBjb2xvbmllcyEgSG93IHNob3VsZCBJbmRlcGVuZGVudCBGb3JjZXMgcmVzcG9uZD8nLFxuICAgIHZvY2FiVGVybTogJ0VtYW5jaXBhdGlvbicsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnVGhlIGxlZ2FsIGFjdCBvZiBmcmVlaW5nIGVuc2xhdmVkIHBlb3BsZSBhbmQgZW5kaW5nIHRoZSBzeXN0ZW0gb2Ygc2xhdmVyeS4nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaXZvdF90b19mcmFuY2UnLFxuICAgICAgICB0aXRsZTogJ1Bpdm90IHRvIEFsbHkgd2l0aCBFbWFuY2lwYXRpb24gRnJhbmNlJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0pvaW4gZm9yY2VzIHdpdGggRnJhbmNlIHRvIGxvY2sgaW4gbGVnYWwgYWJvbGl0aW9uIGFuZCBwdXNoIGludmFkaW5nIGFybWllcyBvdXQgb2YgdGhlIHBvcnRzLicsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICdGcmFuY2UgXHUyMTkyIEFsbGllZCBcdTAwQjcgKzE0IE1vcmFsZSBcdTAwQjcgKzEwIERpcGxvbWFjeSBcdTAwQjcgU3BhaW4gXHUyMTkyIEhvc3RpbGUnLFxuICAgICAgICBhcHBseTogKHN0YXRlKSA9PiB7XG4gICAgICAgICAgc3RhdGUuZGlwbG9tYWN5LmZyYW5jZSA9ICdhbGxpZWQnO1xuICAgICAgICAgIHN0YXRlLmRpcGxvbWFjeS5zcGFpbiA9ICdob3N0aWxlJztcbiAgICAgICAgICBzdGF0ZS5yZXNvdXJjZXMubW9yYWxlID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5yZXNvdXJjZXMubW9yYWxlICsgMTQpO1xuICAgICAgICAgIHN0YXRlLnJlc291cmNlcy5kaXBsb21hY3kgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5kaXBsb21hY3kgKyAxMCk7XG4gICAgICAgICAgcmV0dXJuICdIaXN0b3JpYyBwaXZvdCEgRnJhbmNlIGlzIG5vdyBBbGxpZWQsIGxvY2tpbmcgaW4gZW1hbmNpcGF0aW9uLic7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3N0YXlfYXJtZWRfbmV1dHJhbCcsXG4gICAgICAgIHRpdGxlOiAnTWFpbnRhaW4gSW5kZXBlbmRlbnQgQXJtZWQgTmV1dHJhbGl0eScsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdUcnVzdCBubyBFdXJvcGVhbiBlbXBpcmUgZnVsbHk7IGtlZXAgd2VhcG9ucyBmcm9tIGJvcmRlciB0cmFkZSBhbmQgZm9ydGlmeSBsb2NhbCBnYXJyaXNvbnMuJyxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJysxNiBEZWZlbnNlIFx1MDBCNyArMTAgU3VwcGxpZXMgXHUwMEI3IEZyYW5jZSBcdTIxOTIgTmV1dHJhbCcsXG4gICAgICAgIGFwcGx5OiAoc3RhdGUpID0+IHtcbiAgICAgICAgICBzdGF0ZS5kaXBsb21hY3kuZnJhbmNlID0gJ25ldXRyYWwnO1xuICAgICAgICAgIHN0YXRlLnJlc291cmNlcy5kZWZlbnNlID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5yZXNvdXJjZXMuZGVmZW5zZSArIDE2KTtcbiAgICAgICAgICBzdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5zdXBwbGllcyArIDEwKTtcbiAgICAgICAgICByZXR1cm4gJ0luZGVwZW5kZW50IGdhcnJpc29ucyBzdHJlbmd0aGVuZWQgd2l0aG91dCByZWx5aW5nIG9uIGEgc2luZ2xlIGVtcGlyZS4nO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdldnRfMTc5OV9lY29ub215JyxcbiAgICBwaGFzZUluZGV4OiAyLFxuICAgIHllYXJMYWJlbDogJzE3OTlcdTIwMTMxODAwJyxcbiAgICB0aXRsZTogJ1JlYnVpbGRpbmcgdGhlIElzbGFuZCBFY29ub215JyxcbiAgICBzdG9yeTpcbiAgICAgICdZZWFycyBvZiBmaWdodGluZyBkYW1hZ2VkIGNvYXN0YWwgc3VnYXIgZXN0YXRlcywgYW5kIGh1cnJpY2FuZSBjbG91ZHMgYXJlIGZvcm1pbmcgaW4gdGhlIENhcmliYmVhbi4gTGVhZGVycyBkZWJhdGUgaG93IHRvIGZlZWQgY2l0aXplbnMgYW5kIGZ1bmQgZGVmZW5zZXMuJyxcbiAgICB2b2NhYlRlcm06ICdDcm9wIERpdmVyc2lmaWNhdGlvbicsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnR3Jvd2luZyBzZXZlcmFsIGRpZmZlcmVudCBmb29kIGFuZCB0cmFkZSBjcm9wcyBpbnN0ZWFkIG9mIHJlbHlpbmcgb24gb25seSBvbmUsIHByb3RlY3RpbmcgYWdhaW5zdCBzdG9ybXMgYW5kIG1hcmtldCBjcmFzaGVzLicsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2RpdmVyc2lmeV9pbnRlcmlvcicsXG4gICAgICAgIHRpdGxlOiAnSW52ZXN0IGluIERpdmVyc2lmaWVkIElubGFuZCBGYXJtcycsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdQbGFudCBjYXNzYXZhLCB5YW1zLCBwbGFudGFpbnMsIGFuZCBjb2ZmZWUgaW4gSGlkZGVuIElubGFuZCBWYWxsZXlzIHNvIGh1cnJpY2FuZXMgY2Fubm90IHdpcGUgb3V0IHRoZSBoYXJ2ZXN0LicsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICdJbmxhbmQgVmFsbGV5cyBEaXZlcnNpZmllZCBcdTAwQjcgKzE4IFN1cHBsaWVzIFx1MDBCNyArMTAgTW9yYWxlJyxcbiAgICAgICAgYXBwbHk6IChzdGF0ZSkgPT4ge1xuICAgICAgICAgIHN0YXRlLnJlZ2lvbnMuaW5sYW5kX3ZhbGxleXMuY3JvcHNEaXZlcnNpZmllZCA9IHRydWU7XG4gICAgICAgICAgc3RhdGUucmVnaW9ucy5pbmxhbmRfdmFsbGV5cy5mYXJtTGV2ZWwgPSBNYXRoLm1heChcbiAgICAgICAgICAgIDIsXG4gICAgICAgICAgICBzdGF0ZS5yZWdpb25zLmlubGFuZF92YWxsZXlzLmZhcm1MZXZlbFxuICAgICAgICAgICk7XG4gICAgICAgICAgc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgKyAxOCk7XG4gICAgICAgICAgc3RhdGUucmVzb3VyY2VzLm1vcmFsZSA9IE1hdGgubWluKDEwMCwgc3RhdGUucmVzb3VyY2VzLm1vcmFsZSArIDEwKTtcbiAgICAgICAgICByZXR1cm4gJ0hpZGRlbiBJbmxhbmQgVmFsbGV5cyBub3cgdGhyaXZlIHdpdGggc3Rvcm0tcmVzaWxpZW50IGNyb3BzISc7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RyYWRlX3RydWNlX2JyaXRhaW4nLFxuICAgICAgICB0aXRsZTogJ1NpZ24gYSBNYXJpdGltZSBUcmFkZSBUcnVjZSB3aXRoIEJyaXRhaW4nLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnT3BlbiBQb3J0IENpdGllcyB0byBsaW1pdGVkIG5ldXRyYWwgc2hpcHBpbmcgaW4gZXhjaGFuZ2UgZm9yIHRvb2xzLCBtZWRpY2luZSwgYW5kIHJlZHVjZWQgbmF2YWwgaG9zdGlsaXR5LicsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICdCcml0YWluIFx1MjE5MiBOZXV0cmFsIFx1MDBCNyArMTYgRGlwbG9tYWN5IFx1MDBCNyArMTIgU3VwcGxpZXMnLFxuICAgICAgICBhcHBseTogKHN0YXRlKSA9PiB7XG4gICAgICAgICAgc3RhdGUuZGlwbG9tYWN5LmJyaXRhaW4gPSAnbmV1dHJhbCc7XG4gICAgICAgICAgc3RhdGUucmVzb3VyY2VzLmRpcGxvbWFjeSA9IE1hdGgubWluKDEwMCwgc3RhdGUucmVzb3VyY2VzLmRpcGxvbWFjeSArIDE2KTtcbiAgICAgICAgICBzdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5zdXBwbGllcyArIDEyKTtcbiAgICAgICAgICByZXR1cm4gJ01hcml0aW1lIHRydWNlIHNpZ25lZCEgUG9ydCBDaXRpZXMgd2VsY29tZSB2aXRhbCBzdXBwbGllcy4nO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdldnRfMTgwMl9leHBlZGl0aW9uJyxcbiAgICBwaGFzZUluZGV4OiAzLFxuICAgIHllYXJMYWJlbDogJzE4MDInLFxuICAgIHRpdGxlOiAnVGhlIEltcGVyaWFsIEV4cGVkaXRpb24gQXJyaXZlcycsXG4gICAgc3Rvcnk6XG4gICAgICAnQSB2YXN0IG92ZXJzZWFzIGV4cGVkaXRpb24gc2FpbHMgaW50byB0aGUgaGFyYm9ycyBhaW1pbmcgdG8gdGFrZSBiYWNrIGZ1bGwgY29sb25pYWwgY29udHJvbCBhbmQgb3ZlcnR1cm4gZnJlZWRvbS4gRnJhbmNlIHR1cm5zIEhvc3RpbGUuIEhvdyBkbyB5b3UgZGVmZW5kIHRoZSBpc2xhbmQ/JyxcbiAgICB2b2NhYlRlcm06ICdGb3J0aWZpY2F0aW9uJyxcbiAgICB2b2NhYkRlZjpcbiAgICAgICdBIGRlZmVuc2l2ZSBzdHJ1Y3R1cmVcdTIwMTRsaWtlIGEgc3RvbmUgbW91bnRhaW4gZm9ydHJlc3NcdTIwMTRidWlsdCB0byBwcm90ZWN0IGRlZmVuZGVycyBhZ2FpbnN0IHN0cm9uZ2VyIGF0dGFja2luZyBmb3JjZXMuJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncmV0cmVhdF90b19tb3VudGFpbnMnLFxuICAgICAgICB0aXRsZTogJ0RyYXcgSW52YWRlcnMgaW50byBNb3VudGFpbiBGb3J0cmVzc2VzJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0F2b2lkIG9wZW4gY29hc3RhbCBiYXR0bGVzOyBkZWZlbmQgbmFycm93IG1vdW50YWluIHBhc3NlcyB3aGVyZSBzdG9uZSBjaXRhZGVscyBhbmQgbG9jYWwga25vd2xlZGdlIGRvbWluYXRlLicsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICdGcmFuY2UgXHUyMTkyIEhvc3RpbGUgXHUwMEI3ICsyMCBEZWZlbnNlIFx1MDBCNyArMTAgTW9yYWxlJyxcbiAgICAgICAgYXBwbHk6IChzdGF0ZSkgPT4ge1xuICAgICAgICAgIHN0YXRlLmRpcGxvbWFjeS5mcmFuY2UgPSAnaG9zdGlsZSc7XG4gICAgICAgICAgc3RhdGUucmVzb3VyY2VzLmRlZmVuc2UgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5kZWZlbnNlICsgMjApO1xuICAgICAgICAgIHN0YXRlLnJlc291cmNlcy5tb3JhbGUgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5tb3JhbGUgKyAxMCk7XG4gICAgICAgICAgc3RhdGUucmVnaW9ucy5jZW50cmFsX21vdW50YWlucy5mb3J0cmVzc0xldmVsID0gTWF0aC5taW4oXG4gICAgICAgICAgICAzLFxuICAgICAgICAgICAgc3RhdGUucmVnaW9ucy5jZW50cmFsX21vdW50YWlucy5mb3J0cmVzc0xldmVsICsgMVxuICAgICAgICAgICk7XG4gICAgICAgICAgcmV0dXJuICdNb3VudGFpbiBjaXRhZGVscyBob2xkIGZpcm0hIEludmFkaW5nIGNvbHVtbnMgc3RydWdnbGUgaW4gdGhlIGhpZ2hsYW5kcy4nO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd1bml0ZV9hbGxfcmVnaW9ucycsXG4gICAgICAgIHRpdGxlOiAnRm9ybSBhIFVuaXRlZCBMaWJlcmF0aW9uIENvYWxpdGlvbicsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdCcmlkZ2UgcmVnaW9uYWwgZGl2aWRlcyBiZXR3ZWVuIE5vcnRoZXJuIFBsYWluLCBTb3V0aGVybiBDb2FzdCwgYW5kIElubGFuZCBWYWxsZXlzIHVuZGVyIG9uZSBpbmRlcGVuZGVuY2UgYmFubmVyLicsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICdGcmFuY2UgXHUyMTkyIEhvc3RpbGUgXHUwMEI3ICsyMCBNb3JhbGUgXHUwMEI3ICsxMiBEZWZlbnNlJyxcbiAgICAgICAgYXBwbHk6IChzdGF0ZSkgPT4ge1xuICAgICAgICAgIHN0YXRlLmRpcGxvbWFjeS5mcmFuY2UgPSAnaG9zdGlsZSc7XG4gICAgICAgICAgc3RhdGUucmVzb3VyY2VzLm1vcmFsZSA9IE1hdGgubWluKDEwMCwgc3RhdGUucmVzb3VyY2VzLm1vcmFsZSArIDIwKTtcbiAgICAgICAgICBzdGF0ZS5yZXNvdXJjZXMuZGVmZW5zZSA9IE1hdGgubWluKDEwMCwgc3RhdGUucmVzb3VyY2VzLmRlZmVuc2UgKyAxMik7XG4gICAgICAgICAgcmV0dXJuICdBIHVuaXRlZCBmcm9udCBmb3JtcyBhY3Jvc3MgYWxsIGZpdmUgcmVnaW9ucyBvZiBTYWludC1Eb21pbmd1ZSEnO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdldnRfMTgwNF9pbmRlcGVuZGVuY2UnLFxuICAgIHBoYXNlSW5kZXg6IDQsXG4gICAgeWVhckxhYmVsOiAnSmFudWFyeSAxLCAxODA0JyxcbiAgICB0aXRsZTogJ1Byb2NsYWltaW5nIEluZGVwZW5kZW50IEhhaXRpJyxcbiAgICBzdG9yeTpcbiAgICAgICdUaGUgaW1wZXJpYWwgYXJteSBpcyBkZWZlYXRlZCEgTGVhZGVycyBnYXRoZXIgdG8gYWRvcHQgdGhlIGluZGlnZW5vdXMgVGFcdTAwRURubyBuYW1lIFwiQXlpdGlcIiAoSGFpdGkpXHUyMDE0TGFuZCBvZiBIaWdoIE1vdW50YWlucy4gRm9yZWlnbiBwb3dlcnMgaW1wb3NlIGEgZGlwbG9tYXRpYyBFbWJhcmdvIHRvIGlzb2xhdGUgdGhlIG5ldyBuYXRpb24uIEhvdyBkbyB5b3Ugc2VjdXJlIHRoZSByZXB1YmxpY1x1MjAxOXMgZmlyc3QgeWVhcj8nLFxuICAgIHZvY2FiVGVybTogJ0VtYmFyZ28nLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ0FuIG9mZmljaWFsIGdvdmVybm1lbnQgYmFuIG9uIHRyYWRlIHdpdGggYW5vdGhlciBjb3VudHJ5LCB1c2VkIHRvIHB1dCBlY29ub21pYyBwcmVzc3VyZSBvbiBpdC4nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzZWxmX3JlbGlhbnRfZmFybXMnLFxuICAgICAgICB0aXRsZTogJ0d1YXJhbnRlZSBTbWFsbCBGYW1pbHkgRmFybXMgJiBMb2NhbCBNYXJrZXRzJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ1N1cHBvcnQgaW5kZXBlbmRlbnQgZmFybWVycyBhY3Jvc3MgaW5sYW5kIHZhbGxleXMgYW5kIGNvYXN0cyBzbyBldmVyeSBjb21tdW5pdHkgY2FuIGZlZWQgaXRzZWxmIGRlc3BpdGUgZm9yZWlnbiBlbWJhcmdvZXMuJyxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJysxOCBTdXBwbGllcyBcdTAwQjcgKzE1IE1vcmFsZSBcdTAwQjcgU292ZXJlaWdudHkgU2VjdXJlZCcsXG4gICAgICAgIGFwcGx5OiAoc3RhdGUpID0+IHtcbiAgICAgICAgICBzdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5zdXBwbGllcyArIDE4KTtcbiAgICAgICAgICBzdGF0ZS5yZXNvdXJjZXMubW9yYWxlID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5yZXNvdXJjZXMubW9yYWxlICsgMTUpO1xuICAgICAgICAgIHN0YXRlLnJlc291cmNlcy5zb3ZlcmVpZ250eSA9IDEwMDtcbiAgICAgICAgICByZXR1cm4gJ0xvY2FsIGZvb2QgbmV0d29ya3Mga2VlcCBpbmRlcGVuZGVudCBIYWl0aSBzdHJvbmcgZGVzcGl0ZSBpc29sYXRpb24hJztcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZm9ydHJlc3NfYW5kX2RpcGxvbWFjeScsXG4gICAgICAgIHRpdGxlOiAnQnVpbGQgdGhlIEdyYW5kIENpdGFkZWwgJiBTZWVrIFJlY29nbml0aW9uJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0tlZXAgbW91bnRhaW4gY2l0YWRlbHMgdmlnaWxhbnQgYWdhaW5zdCBhbnkgcmV0dXJuIGludmFzaW9uIHdoaWxlIHNlbmRpbmcgZW52b3lzIHRvIEF0bGFudGljIG5laWdoYm9ycy4nLFxuICAgICAgICBlZmZlY3RTdW1tYXJ5OiAnKzE2IERlZmVuc2UgXHUwMEI3ICsxNiBEaXBsb21hY3kgXHUwMEI3IFNvdmVyZWlnbnR5IFNlY3VyZWQnLFxuICAgICAgICBhcHBseTogKHN0YXRlKSA9PiB7XG4gICAgICAgICAgc3RhdGUucmVzb3VyY2VzLmRlZmVuc2UgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5kZWZlbnNlICsgMTYpO1xuICAgICAgICAgIHN0YXRlLnJlc291cmNlcy5kaXBsb21hY3kgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnJlc291cmNlcy5kaXBsb21hY3kgKyAxNik7XG4gICAgICAgICAgc3RhdGUucmVzb3VyY2VzLnNvdmVyZWlnbnR5ID0gMTAwO1xuICAgICAgICAgIHJldHVybiAnSGFpdGkgc3RhbmRzIGRlZmVuZGVkIGFuZCBwcm9jbGFpbXMgdW5pdmVyc2FsIGZyZWVkb20gdG8gdGhlIHdvcmxkISc7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaWQ6IDAsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIFNhaW50LURvbWluZ3VlICgxNzkxKScsXG4gICAgYm9keTpcbiAgICAgICdZb3UgYXJlIHRoZSBoaXN0b3JpY2FsIGNocm9uaWNsZXIgZ3VpZGluZyBTYWludC1Eb21pbmd1ZSB0b3dhcmQgMTgwNCBpbmRlcGVuZGVuY2UuIFdhdGNoIHRoZSB0b3AgYmFyOiBpdCB0cmFja3MgdGhlIFRpbWVsaW5lICgxNzkxIFx1MjE5MiAxODA0KSBhbmQgeW91ciBmb3VyIGtleSByZXNvdXJjZXM6IFN1cHBsaWVzLCBNb3JhbGUsIERpcGxvbWFjeSwgYW5kIERlZmVuc2UuJyxcbiAgICB2b2NhYlRlcm06ICdDb2xvbnknLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ0EgdGVycml0b3J5IGNvbnRyb2xsZWQgYnkgYSBkaXN0YW50IGNvdW50cnkgZm9yIHdlYWx0aCBhbmQgdHJhZGVcdTIwMTRpbiAxNzkxLCBTYWludC1Eb21pbmd1ZSB3YXMgRnJhbmNlXHUyMDE5cyByaWNoZXN0IHN1Z2FyIGNvbG9ueS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdTdGVwIDE6IEV4cGxvcmUgdGhlIE1hcCBSZWdpb25zJyxcbiAgICBib2R5OlxuICAgICAgJ1RhcCBvciBjbGljayBhbnkgZ2xvd2luZyByZWdpb24gcGluIG9uIHRoZSBtYXBcdTIwMTR0cnkgdGhlIENlbnRyYWwgTW91bnRhaW5zISBFdmVyeSByZWdpb24gaGFzIHVuaXF1ZSBnZW9ncmFwaGljIHN0cmVuZ3RocywgbGlrZSBoaWdoIG1vdW50YWluIHBhc3NlcyBvciBoaWRkZW4gZmVydGlsZSB2YWxsZXlzLicsXG4gICAgdm9jYWJUZXJtOiAnRm9ydGlmaWNhdGlvbicsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnQSBkZWZlbnNpdmUgc3Ryb25naG9sZCBidWlsdCBpbiBoaWdoIG9yIG5hcnJvdyB0ZXJyYWluIHNvIHNtYWxsZXIgZm9yY2VzIGNhbiBwcm90ZWN0IHRoZW1zZWx2ZXMuJyxcbiAgICBoaWdobGlnaHRSZWdpb246ICdjZW50cmFsX21vdW50YWlucycsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ1N0ZXAgMjogU3BlbmQgQWN0aW9ucyB0byBCdWlsZCAmIFByZXBhcmUnLFxuICAgIGJvZHk6XG4gICAgICAnRWFjaCBoaXN0b3JpY2FsIHBoYXNlIGdpdmVzIHlvdSAzIEFjdGlvbiBQb2ludHMgKFx1MjZBMSkuIFVzZSB0aGUgYm90dG9tIHBhbmVsIHRvIFVwZ3JhZGUgYSBNb3VudGFpbiBGb3J0cmVzcywgQ3VsdGl2YXRlIElubGFuZCBWYWxsZXlzIGZvciBTdXBwbGllcywgb3IgUmFsbHkgTW9yYWxlLicsXG4gICAgdm9jYWJUZXJtOiAnVW5pdmVyc2FsIFJpZ2h0cycsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnVGhlIGJlbGllZiB0aGF0IGZyZWVkb20gYW5kIGVxdWFsIGRpZ25pdHkgYmVsb25nIHRvIGV2ZXJ5IHBlcnNvbiwgZXZlcnl3aGVyZS4nLFxuICAgIGhpZ2hsaWdodFJlZ2lvbjogJ2NlbnRyYWxfbW91bnRhaW5zJyxcbiAgICBoaWdobGlnaHRBY3Rpb246ICd1cGdyYWRlX2ZvcnRyZXNzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnU3RlcCAzOiBEaXBsb21hdGljIEJhZGdlcyAmIEFkdmFuY2luZyBUaW1lJyxcbiAgICBib2R5OlxuICAgICAgJ1RoZSBjaXJjdWxhciBtZWRhbGxpb25zIGJlbG93IHRoZSB0b3AgYmFyIHNob3cgaG93IEZyYW5jZSwgU3BhaW4sIEJyaXRhaW4sIGFuZCBJbmRlcGVuZGVudCBGb3JjZXMgc3RhbmQuIFdoZW4gcmVhZHksIGNsaWNrIFwiQWR2YW5jZSBUaW1lbGluZSBcdTIxOTJcIiB0byBmYWNlIGVhY2ggZXJhXHUyMDE5cyBoaXN0b3JpY2FsIHR1cm5pbmcgcG9pbnQhJyxcbiAgICB2b2NhYlRlcm06ICdBbGxpYW5jZScsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnQSBmb3JtYWwgcGFydG5lcnNoaXAgYmV0d2VlbiBncm91cHMgb3IgbmF0aW9ucyB3aG8gYWdyZWUgdG8gc3VwcG9ydCBlYWNoIG90aGVyIGZvciBhIHNoYXJlZCBnb2FsLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfRU5UUklFUzogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgdGVybTogJ0NvbG9ueScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHRlcnJpdG9yeSBydWxlZCBieSBhIGRpc3RhbnQgZW1waXJlLCBvZnRlbiB1c2VkIHRvIHByb2R1Y2UgdmFsdWFibGUgZXhwb3J0cyBsaWtlIHN1Z2FyIG9yIGNvZmZlZS4nLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwtV29ybGQgTGluazogVW5kZXJzdGFuZGluZyB3aG8gY29udHJvbHMgcmVzb3VyY2VzIGFuZCB0cmFkZSBydWxlcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1VuaXZlcnNhbCBSaWdodHMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQmFzaWMgaHVtYW4gZnJlZWRvbXNcdTIwMTRzdWNoIGFzIGxpYmVydHkgYW5kIGVxdWFsaXR5XHUyMDE0dGhhdCBiZWxvbmcgdG8gZXZlcnkgcGVyc29uLCBub3QganVzdCBvbmUgZ3JvdXAuJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsLVdvcmxkIExpbms6IE1vZGVybiBodW1hbiByaWdodHMgY2hhcnRlcnMgZ3JldyBvdXQgb2YgdGhlc2UgMTh0aC1jZW50dXJ5IGRlYmF0ZXMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdFbWFuY2lwYXRpb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIG9mZmljaWFsIGVuZCBvZiBzbGF2ZXJ5LCByZWNvZ25pemluZyBmb3JtZXJseSBlbnNsYXZlZCBwZW9wbGUgYXMgZnJlZSBjaXRpemVucy4nLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwtV29ybGQgTGluazogTGVnYWwgbWlsZXN0b25lcyByZXF1aXJlIGJvdGggcHVibGljIGNvdXJhZ2UgYW5kIGxhc3RpbmcgaW5zdGl0dXRpb25zLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQWxsaWFuY2UnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQW4gYWdyZWVtZW50IGJldHdlZW4gdHdvIGdyb3VwcyBvciBuYXRpb25zIHRvIGNvb3BlcmF0ZVx1MjAxNG9mdGVuIHNoaWZ0aW5nIHdoZW4gZ29hbHMgY2hhbmdlLicsXG4gICAgcmVhbFdvcmxkOiAnUmVhbC1Xb3JsZCBMaW5rOiBUZWFtd29yayBhbmQgZGlwbG9tYWN5IGRlcGVuZCBvbiBjbGVhciwgc2hhcmVkIGludGVyZXN0cy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0ZvcnRpZmljYXRpb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBzdHJvbmcgZGVmZW5zaXZlIHN0cnVjdHVyZSwgc3VjaCBhcyBhIHN0b25lIG1vdW50YWluIGZvcnRyZXNzLCBkZXNpZ25lZCB0byByZXNpc3QgaW52YXNpb24uJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsLVdvcmxkIExpbms6IFNtYXJ0IHBsYW5uaW5nIHVzZXMgZ2VvZ3JhcGh5IGFuZCBwcmVwYXJhdGlvbiB0byBwcm90ZWN0IGNvbW11bml0aWVzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ3JvcCBEaXZlcnNpZmljYXRpb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnR3Jvd2luZyBtYW55IHR5cGVzIG9mIGZvb2QgY3JvcHMgKGNhc3NhdmEsIHBsYW50YWlucywgY29mZmVlKSBpbnN0ZWFkIG9mIG9ubHkgb25lIGV4cG9ydCBjcm9wLicsXG4gICAgcmVhbFdvcmxkOiAnUmVhbC1Xb3JsZCBMaW5rOiBEaXZlcnNpZnlpbmcgcHJldmVudHMgb25lIHN0b3JtIG9yIG1hcmtldCBjcmFzaCBmcm9tIHJ1aW5pbmcgZXZlcnl0aGluZy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VtYmFyZ28nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSB0cmFkZSBiYW4gYnkgZm9yZWlnbiBuYXRpb25zIHRoYXQgYmxvY2tzIHNoaXBzIGFuZCBnb29kcyBmcm9tIGVudGVyaW5nIG9yIGxlYXZpbmcgYSBjb3VudHJ5LicsXG4gICAgcmVhbFdvcmxkOiAnUmVhbC1Xb3JsZCBMaW5rOiBMb2NhbCBzZWxmLXJlbGlhbmNlIGN1c2hpb25zIGNvbW11bml0aWVzIHdoZW4gb3V0c2lkZSBzdXBwbHkgY2hhaW5zIGNsb3NlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU292ZXJlaWdudHknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIHJpZ2h0IG9mIGEgbmF0aW9uIGFuZCBpdHMgcGVvcGxlIHRvIGdvdmVybiB0aGVtc2VsdmVzIGZyZWVseSB3aXRob3V0IGZvcmVpZ24gY29udHJvbC4nLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwtV29ybGQgTGluazogQ2l2aWMgcGFydGljaXBhdGlvbiBrZWVwcyBpbmRlcGVuZGVudCBjb21tdW5pdGllcyByZXNpbGllbnQuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRkFDVElPTl9NRVRBLCBSRUdJT05TLCBSRUdJT05fT1JERVIgfSBmcm9tICcuLi9kYXRhL2hpc3RvcmljYWxEYXRhJztcbmltcG9ydCB7XG4gIEFjdGlvbkVmZmVjdFBheWxvYWQsXG4gIEdhbWVFbmdpbmUsXG4gIEhhemFyZFBheWxvYWQsXG59IGZyb20gJy4uL3N5c3RlbXMvZ2FtZUVuZ2luZSc7XG5pbXBvcnQgeyBSZWdpb25JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFJlZ2lvblBpblZpc3VhbCB7XG4gIGlkOiBSZWdpb25JZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBiYXNlUGxhdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGljb246IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGZhY3Rpb25CYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgbGFiZWxCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3RhdHVzVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmV4cG9ydCBjbGFzcyBNYXBTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgZW5naW5lITogR2FtZUVuZ2luZTtcbiAgcHJpdmF0ZSBtYXBJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtYXBCb3VuZHMgPSB7IHg6IDAsIHk6IDAsIHc6IDEyODAsIGg6IDY0MCB9O1xuICBwcml2YXRlIHBpbnMgPSBuZXcgTWFwPFJlZ2lvbklkLCBSZWdpb25QaW5WaXN1YWw+KCk7XG4gIHByaXZhdGUgY2xvdWRzOiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZVtdID0gW107XG4gIHByaXZhdGUgc2hpbW1lckRvdHM6IHsgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyBwaGFzZTogbnVtYmVyOyBzcGVlZDogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIHN0b3JtU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBmbGVldFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgLy8gVW5zdWJzY3JpYmUgY2FsbGJhY2tzXG4gIHByaXZhdGUgdW5zdWJSZXNpemU/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFwU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YTogeyBlbmdpbmU6IEdhbWVFbmdpbmUgfSk6IHZvaWQge1xuICAgIHRoaXMuZW5naW5lID0gZGF0YS5lbmdpbmU7XG4gICAgdGhpcy5waW5zLmNsZWFyKCk7XG4gICAgdGhpcy5jbG91ZHMgPSBbXTtcbiAgICB0aGlzLnNoaW1tZXJEb3RzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ21hcF9iZycpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hcF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvc2FpbnRfZG9taW5ndWVfbWFwLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdmb3J0cmVzc19zdGF0ZXMnKSkge1xuICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KFxuICAgICAgICAnZm9ydHJlc3Nfc3RhdGVzJyxcbiAgICAgICAgJ2Fzc2V0cy9zcHJpdGVzL2ZvcnRyZXNzX3N0YXRlc180eDEucG5nJyxcbiAgICAgICAgeyBmcmFtZVdpZHRoOiA1MTIsIGZyYW1lSGVpZ2h0OiA1MTIgfVxuICAgICAgKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygndmFsbGV5X2Zhcm1fc3RhdGVzJykpIHtcbiAgICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldChcbiAgICAgICAgJ3ZhbGxleV9mYXJtX3N0YXRlcycsXG4gICAgICAgICdhc3NldHMvc3ByaXRlcy92YWxsZXlfZmFybV9zdGF0ZXNfNHgxLnBuZycsXG4gICAgICAgIHsgZnJhbWVXaWR0aDogMjU2LCBmcmFtZUhlaWdodDogMjU2IH1cbiAgICAgICk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BvcnRfaGFyYm9yJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgncG9ydF9oYXJib3InLCAnYXNzZXRzL3Nwcml0ZXMvcG9ydF9oYXJib3IucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2RpcGxvbWF0aWNfYmFkZ2VzJykpIHtcbiAgICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldChcbiAgICAgICAgJ2RpcGxvbWF0aWNfYmFkZ2VzJyxcbiAgICAgICAgJ2Fzc2V0cy9zcHJpdGVzL2RpcGxvbWF0aWNfYmFkZ2VzXzR4MS5wbmcnLFxuICAgICAgICB7IGZyYW1lV2lkdGg6IDI1NiwgZnJhbWVIZWlnaHQ6IDI1NiB9XG4gICAgICApO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzdG9ybV9hbmRfZmxlZXQnKSkge1xuICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KFxuICAgICAgICAnc3Rvcm1fYW5kX2ZsZWV0JyxcbiAgICAgICAgJ2Fzc2V0cy9zcHJpdGVzL3N0b3JtX2FuZF9mbGVldF8yeDEucG5nJyxcbiAgICAgICAgeyBmcmFtZVdpZHRoOiAyNTYsIGZyYW1lSGVpZ2h0OiAyNTYgfVxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzBmM2E1NCcpO1xuXG4gICAgLy8gTWFpbiBhcmNoaXBlbGFnbyBjYXJ0b2dyYXBoaWMgYmFja2Ryb3BcbiAgICB0aGlzLm1hcEltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21hcF9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyBTdWJ0bGUgYW5pbWF0ZWQgb2NlYW4gc2hpbW1lciBzcGFya2xlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZSgwLCAwLCAyLjUgKyAoaSAlIDMpLCAweGRmZjhmZiwgMC4zMilcbiAgICAgICAgLnNldERlcHRoKDIpO1xuICAgICAgdGhpcy5zaGltbWVyRG90cy5wdXNoKHtcbiAgICAgICAgb2JqOiBkb3QsXG4gICAgICAgIHBoYXNlOiBpICogMC43LFxuICAgICAgICBzcGVlZDogMS4yICsgKGkgJSA0KSAqIDAuMzUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTb2Z0IGRyaWZ0aW5nIHRyb3BpY2FsIGNsb3Vkc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICBjb25zdCBjbG91ZCA9IHRoaXMuYWRkXG4gICAgICAgIC5lbGxpcHNlKFxuICAgICAgICAgIChpICogMzEwKSAlIDE0MDAsXG4gICAgICAgICAgMTIwICsgaSAqIDk1LFxuICAgICAgICAgIDE1MCArIChpICUgMykgKiA0NSxcbiAgICAgICAgICA0NCArIChpICUgMikgKiAxNixcbiAgICAgICAgICAweGZmZmZmZixcbiAgICAgICAgICAwLjE0XG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDYpO1xuICAgICAgdGhpcy5jbG91ZHMucHVzaChjbG91ZCk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGludGVyYWN0aXZlIHJlZ2lvbiBwaW5zXG4gICAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICAgIHRoaXMuY3JlYXRlUmVnaW9uUGluKGlkKTtcbiAgICB9XG5cbiAgICAvLyBIYXphcmQgc3ByaXRlcyAoaGlkZGVuIHVudGlsIHN0b3JtcyBvciBpbnZhc2lvbnMgdHJpZ2dlcilcbiAgICB0aGlzLnN0b3JtU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMCwgMCwgJ3N0b3JtX2FuZF9mbGVldCcsIDApXG4gICAgICAuc2V0RGVwdGgoMTgpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmZsZWV0U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMCwgMCwgJ3N0b3JtX2FuZF9mbGVldCcsIDEpXG4gICAgICAuc2V0RGVwdGgoMTgpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBCaW5kIGdhbWUgZW5naW5lIGV2ZW50c1xuICAgIGNvbnN0IG9uU3RhdGVDaGFuZ2UgPSAoKSA9PiB0aGlzLnN5bmNQaW5zRnJvbVN0YXRlKCk7XG4gICAgY29uc3Qgb25BY3Rpb25FZmZlY3QgPSAocGF5bG9hZDogQWN0aW9uRWZmZWN0UGF5bG9hZCkgPT5cbiAgICAgIHRoaXMucGxheUFjdGlvbkZlZWRiYWNrKHBheWxvYWQpO1xuICAgIGNvbnN0IG9uSGF6YXJkID0gKHBheWxvYWQ6IEhhemFyZFBheWxvYWQpID0+IHRoaXMucGxheUhhemFyZFZmeChwYXlsb2FkKTtcblxuICAgIHRoaXMuZW5naW5lLm9uKCdzdGF0ZS1jaGFuZ2UnLCBvblN0YXRlQ2hhbmdlKTtcbiAgICB0aGlzLmVuZ2luZS5vbignYWN0aW9uLWVmZmVjdCcsIG9uQWN0aW9uRWZmZWN0KTtcbiAgICB0aGlzLmVuZ2luZS5vbignaGF6YXJkJywgb25IYXphcmQpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHRoaXMudXBkYXRlTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMudW5zdWJSZXNpemUgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgdGhpcy5lbmdpbmUub2ZmKCdzdGF0ZS1jaGFuZ2UnLCBvblN0YXRlQ2hhbmdlKTtcbiAgICAgIHRoaXMuZW5naW5lLm9mZignYWN0aW9uLWVmZmVjdCcsIG9uQWN0aW9uRWZmZWN0KTtcbiAgICAgIHRoaXMuZW5naW5lLm9mZignaGF6YXJkJywgb25IYXphcmQpO1xuICAgIH07XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMudW5zdWJSZXNpemU/LigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51cGRhdGVMYXlvdXQoKTtcbiAgICB0aGlzLnN5bmNQaW5zRnJvbVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVJlZ2lvblBpbihpZDogUmVnaW9uSWQpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSBSRUdJT05TW2lkXTtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA0NCwgMHhmMmM5NmQsIDAuMjIpO1xuICAgIHJpbmcuc2V0U3Ryb2tlU3R5bGUoMywgMHhmN2Q1N2MsIDAuOTUpO1xuXG4gICAgY29uc3QgYmFzZVBsYXRlID0gdGhpcy5hZGQuY2lyY2xlKDAsIDQsIDM0LCAweDEwMmE0MCwgMC43Mik7XG4gICAgYmFzZVBsYXRlLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhkOGE4NGQsIDAuOTUpO1xuXG4gICAgbGV0IHRleHR1cmVLZXkgPSAncG9ydF9oYXJib3InO1xuICAgIGxldCBmcmFtZUluZGV4ID0gMDtcbiAgICBsZXQgaWNvblNjYWxlID0gMC4yODtcblxuICAgIGlmIChjZmcucHJpbWFyeVR5cGUgPT09ICdmb3J0cmVzcycpIHtcbiAgICAgIHRleHR1cmVLZXkgPSAnZm9ydHJlc3Nfc3RhdGVzJztcbiAgICAgIGZyYW1lSW5kZXggPSAwO1xuICAgICAgaWNvblNjYWxlID0gMC4xNjtcbiAgICB9IGVsc2UgaWYgKGNmZy5wcmltYXJ5VHlwZSA9PT0gJ3ZhbGxleScgfHwgY2ZnLnByaW1hcnlUeXBlID09PSAnY29hc3QnKSB7XG4gICAgICB0ZXh0dXJlS2V5ID0gJ3ZhbGxleV9mYXJtX3N0YXRlcyc7XG4gICAgICBmcmFtZUluZGV4ID0gMDtcbiAgICAgIGljb25TY2FsZSA9IDAuMjk7XG4gICAgfSBlbHNlIGlmIChjZmcucHJpbWFyeVR5cGUgPT09ICdwbGFpbicpIHtcbiAgICAgIHRleHR1cmVLZXkgPSAndmFsbGV5X2Zhcm1fc3RhdGVzJztcbiAgICAgIGZyYW1lSW5kZXggPSAxO1xuICAgICAgaWNvblNjYWxlID0gMC4yODtcbiAgICB9XG5cbiAgICBjb25zdCBpY29uID0gdGhpcy5hZGQuc3ByaXRlKDAsIC0yLCB0ZXh0dXJlS2V5LCBmcmFtZUluZGV4KS5zZXRTY2FsZShpY29uU2NhbGUpO1xuXG4gICAgY29uc3QgZmFjdGlvbkJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMjYsIC0yNCwgJ2RpcGxvbWF0aWNfYmFkZ2VzJywgMylcbiAgICAgIC5zZXRTY2FsZSgwLjEyKTtcblxuICAgIGNvbnN0IGxhYmVsQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAzOCwgMTI2LCAyMiwgMHhmN2VlZDYsIDAuOTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDljNzUzOCwgMSk7XG5cbiAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMzgsIGNmZy5uYW1lLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMTgyMjMyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIFJlc2l6ZSBsYWJlbCBiYWNraW5nIHRvIGZpdCB0ZXh0IGNsZWFubHlcbiAgICBsYWJlbEJnLnNldFNpemUoTWF0aC5tYXgoMTEyLCBsYWJlbFRleHQud2lkdGggKyAxNiksIDIyKTtcblxuICAgIGNvbnN0IHN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNTYsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY3ZTAnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTYzNzU0JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtyaW5nLCBiYXNlUGxhdGUsIGljb24sIGZhY3Rpb25CYWRnZSwgbGFiZWxCZywgbGFiZWxUZXh0LCBzdGF0dXNUZXh0XSk7XG5cbiAgICAvLyBNYWtlIGhpdCBhcmVhIGdlbmVyb3VzIGZvciB0b3VjaCAmIG1vdXNlXG4gICAgY29uc3QgaGl0Q2lyY2xlID0gbmV3IFBoYXNlci5HZW9tLkNpcmNsZSgwLCA2LCA0OCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKGhpdENpcmNsZSwgUGhhc2VyLkdlb20uQ2lyY2xlLkNvbnRhaW5zKTtcbiAgICBpZiAoY29udGFpbmVyLmlucHV0KSB7XG4gICAgICBjb250YWluZXIuaW5wdXQuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIH1cblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuZ2luZS5zZWxlY3RSZWdpb24oaWQpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IGNvbnRhaW5lci5zY2FsZVggKiAxLjEsXG4gICAgICAgIHNjYWxlWTogY29udGFpbmVyLnNjYWxlWSAqIDEuMSxcbiAgICAgICAgZHVyYXRpb246IDkwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5waW5zLnNldChpZCwge1xuICAgICAgaWQsXG4gICAgICBjb250YWluZXIsXG4gICAgICByaW5nLFxuICAgICAgYmFzZVBsYXRlLFxuICAgICAgaWNvbixcbiAgICAgIGZhY3Rpb25CYWRnZSxcbiAgICAgIGxhYmVsQmcsXG4gICAgICBsYWJlbFRleHQsXG4gICAgICBzdGF0dXNUZXh0LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgaWYgKHcgPD0gMCB8fCBoIDw9IDApIHJldHVybjtcblxuICAgIC8vIFJlc2VydmUgdmlzdWFsIGJyZWF0aGluZyByb29tIGZvciB0b3AgSFVEIGFuZCBib3R0b20gYWN0aW9uIHBhbmVsXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3O1xuICAgIGNvbnN0IG1hcEFzcGVjdCA9IDIwNDggLyAxMDI0OyAvLyAyOjFcblxuICAgIC8vIENvdmVyIHZpZXdwb3J0IHdoaWxlIGtlZXBpbmcgdGhlIGlzbGFuZCBjZW50ZXJlZCBpbiB0aGUgc2FmZSBwbGF5IGFyZWFcbiAgICBsZXQgZHJhd1cgPSB3O1xuICAgIGxldCBkcmF3SCA9IHcgLyBtYXBBc3BlY3Q7XG4gICAgaWYgKGRyYXdIIDwgaCkge1xuICAgICAgZHJhd0ggPSBoO1xuICAgICAgZHJhd1cgPSBoICogbWFwQXNwZWN0O1xuICAgIH1cblxuICAgIC8vIE9uIHBvcnRyYWl0IHBob25lcywgem9vbSBzbGlnaHRseSB0byBmcmFtZSBTYWludC1Eb21pbmd1ZSdzIDUgcmVnaW9ucyBjbGVhbmx5XG4gICAgY29uc3QgY2VudGVyWSA9IGlzUG9ydHJhaXQgPyBoICogMC40NiA6IGggKiAwLjQ5O1xuICAgIGNvbnN0IGNlbnRlclggPSBpc1BvcnRyYWl0ID8gdyAqIDAuNDIgOiB3ICogMC41O1xuXG4gICAgdGhpcy5tYXBJbWFnZS5zZXRQb3NpdGlvbihjZW50ZXJYLCBjZW50ZXJZKTtcbiAgICB0aGlzLm1hcEltYWdlLnNldERpc3BsYXlTaXplKGRyYXdXLCBkcmF3SCk7XG5cbiAgICB0aGlzLm1hcEJvdW5kcyA9IHtcbiAgICAgIHg6IGNlbnRlclggLSBkcmF3VyAvIDIsXG4gICAgICB5OiBjZW50ZXJZIC0gZHJhd0ggLyAyLFxuICAgICAgdzogZHJhd1csXG4gICAgICBoOiBkcmF3SCxcbiAgICB9O1xuXG4gICAgLy8gU2NhbGUgcGlucyBjbGVhbmx5IGZvciBkZXNrdG9wIHZzIGNvbXBhY3QgbW9iaWxlXG4gICAgY29uc3QgcGluU2NhbGUgPSBNYXRoLm1heCgwLjcyLCBNYXRoLm1pbigxLjA4LCBNYXRoLm1pbih3IC8gMTEwMCwgaCAvIDY1MCkpKTtcblxuICAgIGZvciAoY29uc3QgW2lkLCBwaW5dIG9mIHRoaXMucGlucykge1xuICAgICAgY29uc3QgY2ZnID0gUkVHSU9OU1tpZF07XG4gICAgICBjb25zdCBweCA9IHRoaXMubWFwQm91bmRzLnggKyBjZmcubWFwVSAqIHRoaXMubWFwQm91bmRzLnc7XG4gICAgICBjb25zdCBweSA9IHRoaXMubWFwQm91bmRzLnkgKyBjZmcubWFwViAqIHRoaXMubWFwQm91bmRzLmg7XG4gICAgICBwaW4uY29udGFpbmVyLnNldFBvc2l0aW9uKHB4LCBweSk7XG4gICAgICBwaW4uY29udGFpbmVyLnNldFNjYWxlKHBpblNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBSZXBvc2l0aW9uIG9jZWFuIHNoaW1tZXIgZG90cyBpbiB0aGUgd2VzdGVybiBzZWFcbiAgICB0aGlzLnNoaW1tZXJEb3RzLmZvckVhY2goKGQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdSA9IDAuMDYgKyAoKGlkeCAqIDAuMDQ3KSAlIDAuMzgpO1xuICAgICAgY29uc3QgdiA9IDAuMTQgKyAoKGlkeCAqIDAuMDgzKSAlIDAuNzIpO1xuICAgICAgZC5vYmouc2V0UG9zaXRpb24oXG4gICAgICAgIHRoaXMubWFwQm91bmRzLnggKyB1ICogdGhpcy5tYXBCb3VuZHMudyxcbiAgICAgICAgdGhpcy5tYXBCb3VuZHMueSArIHYgKiB0aGlzLm1hcEJvdW5kcy5oXG4gICAgICApO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN5bmNQaW5zRnJvbVN0YXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXRlID0gdGhpcy5lbmdpbmUuc3RhdGU7XG5cbiAgICBmb3IgKGNvbnN0IFtpZCwgcGluXSBvZiB0aGlzLnBpbnMpIHtcbiAgICAgIGNvbnN0IHJlZyA9IHN0YXRlLnJlZ2lvbnNbaWRdO1xuICAgICAgY29uc3QgY2ZnID0gUkVHSU9OU1tpZF07XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IHN0YXRlLnNlbGVjdGVkUmVnaW9uID09PSBpZDtcblxuICAgICAgLy8gVXBkYXRlIGljb24gc3ByaXRlIHN0YXRlXG4gICAgICBpZiAoY2ZnLnByaW1hcnlUeXBlID09PSAnZm9ydHJlc3MnKSB7XG4gICAgICAgIGNvbnN0IGZyYW1lID0gTWF0aC5taW4oMiwgTWF0aC5tYXgoMCwgcmVnLmZvcnRyZXNzTGV2ZWwgLSAxKSk7XG4gICAgICAgIHBpbi5pY29uLnNldFRleHR1cmUoJ2ZvcnRyZXNzX3N0YXRlcycsIGZyYW1lKTtcbiAgICAgICAgcGluLmljb24uc2V0U2NhbGUoMC4xOSk7XG4gICAgICB9IGVsc2UgaWYgKGNmZy5wcmltYXJ5VHlwZSA9PT0gJ3ZhbGxleScgfHwgY2ZnLnByaW1hcnlUeXBlID09PSAnY29hc3QnKSB7XG4gICAgICAgIGNvbnN0IGZyYW1lID0gcmVnLmNyb3BzRGl2ZXJzaWZpZWQgPyAyIDogcmVnLmZhcm1MZXZlbCA+PSAxID8gMSA6IDA7XG4gICAgICAgIHBpbi5pY29uLnNldFRleHR1cmUoJ3ZhbGxleV9mYXJtX3N0YXRlcycsIGZyYW1lKTtcbiAgICAgICAgcGluLmljb24uc2V0U2NhbGUoMC4yOSk7XG4gICAgICB9IGVsc2UgaWYgKGNmZy5wcmltYXJ5VHlwZSA9PT0gJ3BvcnQnKSB7XG4gICAgICAgIHBpbi5pY29uLnNldFRleHR1cmUoJ3BvcnRfaGFyYm9yJyk7XG4gICAgICAgIHBpbi5pY29uLnNldFNjYWxlKDAuMjkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcGluLmljb24uc2V0VGV4dHVyZSgndmFsbGV5X2Zhcm1fc3RhdGVzJywgcmVnLmNyb3BzRGl2ZXJzaWZpZWQgPyAyIDogMSk7XG4gICAgICAgIHBpbi5pY29uLnNldFNjYWxlKDAuMjgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEaXBsb21hdGljIGNvbnRyb2wgbWVkYWxsaW9uXG4gICAgICBjb25zdCBmYWN0aW9uRnJhbWUgPSBGQUNUSU9OX01FVEFbcmVnLmNvbnRyb2xdPy5mcmFtZUluZGV4ID8/IDM7XG4gICAgICBwaW4uZmFjdGlvbkJhZGdlLnNldEZyYW1lKGZhY3Rpb25GcmFtZSk7XG5cbiAgICAgIC8vIFNlbGVjdGlvbiBoaWdobGlnaHQgcmluZ1xuICAgICAgcGluLnJpbmcuc2V0VmlzaWJsZShzZWxlY3RlZCk7XG4gICAgICBpZiAoc2VsZWN0ZWQpIHtcbiAgICAgICAgcGluLmJhc2VQbGF0ZS5zZXRTdHJva2VTdHlsZSgzLjUsIDB4ZjdkNTdjLCAxKTtcbiAgICAgICAgcGluLmNvbnRhaW5lci5zZXREZXB0aCgxNCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwaW4uYmFzZVBsYXRlLnNldFN0cm9rZVN0eWxlKDIsIDB4Yjk4ZDQ0LCAwLjg1KTtcbiAgICAgICAgcGluLmNvbnRhaW5lci5zZXREZXB0aCgxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBhY3Qgc3RhdHVzIGJhZGdlIHVuZGVybmVhdGhcbiAgICAgIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgaWYgKHJlZy5mb3J0cmVzc0xldmVsID4gMCkgcGFydHMucHVzaChgRm9ydCBMdi4ke3JlZy5mb3J0cmVzc0xldmVsfWApO1xuICAgICAgaWYgKHJlZy5jcm9wc0RpdmVyc2lmaWVkKSBwYXJ0cy5wdXNoKCdEaXZlcnNpZmllZCcpO1xuICAgICAgZWxzZSBpZiAocmVnLmZhcm1MZXZlbCA+IDApIHBhcnRzLnB1c2goYEZhcm0gTHYuJHtyZWcuZmFybUxldmVsfWApO1xuICAgICAgaWYgKHJlZy5wb3J0RGVmZW5kZWQpIHBhcnRzLnB1c2goJ1BvcnQgR3VhcmQnKTtcbiAgICAgIGlmIChyZWcuc3Rvcm1EYW1hZ2VkKSBwYXJ0cy5wdXNoKCdTdG9ybSBIaXQnKTtcblxuICAgICAgaWYgKHBhcnRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgcGluLnN0YXR1c1RleHQuc2V0VGV4dChwYXJ0cy5zbGljZSgwLCAyKS5qb2luKCcgXHUwMEI3ICcpKTtcbiAgICAgICAgcGluLnN0YXR1c1RleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHBpbi5zdGF0dXNUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheUFjdGlvbkZlZWRiYWNrKHBheWxvYWQ6IEFjdGlvbkVmZmVjdFBheWxvYWQpOiB2b2lkIHtcbiAgICBjb25zdCBwaW4gPSB0aGlzLnBpbnMuZ2V0KHBheWxvYWQucmVnaW9uSWQpO1xuICAgIGlmICghcGluKSByZXR1cm47XG5cbiAgICBjb25zdCB4ID0gcGluLmNvbnRhaW5lci54O1xuICAgIGNvbnN0IHkgPSBwaW4uY29udGFpbmVyLnkgLSAzNDtcblxuICAgIC8vIEV4cGFuZGluZyBicmFzcyByaXBwbGUgcmluZ1xuICAgIGNvbnN0IHJpcHBsZSA9IHRoaXMuYWRkLmNpcmNsZSh4LCBwaW4uY29udGFpbmVyLnksIDI2LCAweGY3ZDU3YywgMC4zNSkuc2V0RGVwdGgoMTYpO1xuICAgIHJpcHBsZS5zZXRTdHJva2VTdHlsZSgzLCAweGZmZjBiOCwgMC45NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpcHBsZSxcbiAgICAgIHNjYWxlOiAyLjMsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA1MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaXBwbGUuZGVzdHJveSgpLFxuICAgIH0pO1xuXG4gICAgLy8gRmxvYXRpbmcgZmVlZGJhY2sgdGV4dFxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBwYXlsb2FkLmZsb2F0aW5nVGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZGY1JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiBwYXlsb2FkLmNvbG9yLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiB5IC0gNDgsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMTUwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5SGF6YXJkVmZ4KHBheWxvYWQ6IEhhemFyZFBheWxvYWQpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXRJZCA9IHBheWxvYWQudGFyZ2V0UmVnaW9uc1swXSA/PyAncG9ydF9jaXRpZXMnO1xuICAgIGNvbnN0IHBpbiA9IHRoaXMucGlucy5nZXQodGFyZ2V0SWQpO1xuICAgIGlmICghcGluKSByZXR1cm47XG5cbiAgICBpZiAocGF5bG9hZC50eXBlID09PSAnc3Rvcm0nKSB7XG4gICAgICBjb25zdCBzdGFydFggPSB0aGlzLm1hcEJvdW5kcy54ICsgMC4xNCAqIHRoaXMubWFwQm91bmRzLnc7XG4gICAgICBjb25zdCBzdGFydFkgPSB0aGlzLm1hcEJvdW5kcy55ICsgMC44ICogdGhpcy5tYXBCb3VuZHMuaDtcbiAgICAgIHRoaXMuc3Rvcm1TcHJpdGVcbiAgICAgICAgLnNldFBvc2l0aW9uKHN0YXJ0WCwgc3RhcnRZKVxuICAgICAgICAuc2V0U2NhbGUoMC40MilcbiAgICAgICAgLnNldEFscGhhKDAuOTUpXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnN0b3JtU3ByaXRlLFxuICAgICAgICB4OiBwaW4uY29udGFpbmVyLnggKyA2MCxcbiAgICAgICAgeTogcGluLmNvbnRhaW5lci55IC0gNDAsXG4gICAgICAgIGFuZ2xlOiAzNjAsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMTYwMCxcbiAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc3Rvcm1TcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgICAgdGhpcy5zdG9ybVNwcml0ZS5zZXRBbmdsZSgwKTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzdGFydFggPSB0aGlzLm1hcEJvdW5kcy54ICsgMC4xNiAqIHRoaXMubWFwQm91bmRzLnc7XG4gICAgICBjb25zdCBzdGFydFkgPSB0aGlzLm1hcEJvdW5kcy55ICsgMC4zNCAqIHRoaXMubWFwQm91bmRzLmg7XG4gICAgICB0aGlzLmZsZWV0U3ByaXRlXG4gICAgICAgIC5zZXRQb3NpdGlvbihzdGFydFgsIHN0YXJ0WSlcbiAgICAgICAgLnNldFNjYWxlKDAuMzgpXG4gICAgICAgIC5zZXRBbHBoYSgxKVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5mbGVldFNwcml0ZSxcbiAgICAgICAgeDogcGluLmNvbnRhaW5lci54IC0gNDUsXG4gICAgICAgIHk6IHBpbi5jb250YWluZXIueSxcbiAgICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAvLyBTaGFrZSBjYW1lcmEgZ2VudGx5IG9uIGNhbm5vbiBjbGFzaFxuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDQpO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB0aGlzLmZsZWV0U3ByaXRlLFxuICAgICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgICB4OiBzdGFydFgsXG4gICAgICAgICAgICBkdXJhdGlvbjogNzUwLFxuICAgICAgICAgICAgZGVsYXk6IDMwMCxcbiAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMuZmxlZXRTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5lbmdpbmUuaXNQYXVzZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gZGVsdGEgLyAxMDAwO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIFB1bHNlIHNlbGVjdGVkIHJlZ2lvbiByaW5nXG4gICAgY29uc3Qgc2VsZWN0ZWRQaW4gPSB0aGlzLnBpbnMuZ2V0KHRoaXMuZW5naW5lLnN0YXRlLnNlbGVjdGVkUmVnaW9uKTtcbiAgICBpZiAoc2VsZWN0ZWRQaW4pIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuMikgKiAwLjA4O1xuICAgICAgc2VsZWN0ZWRQaW4ucmluZy5zZXRTY2FsZShwdWxzZSk7XG4gICAgfVxuXG4gICAgLy8gRHJpZnQgdHJvcGljYWwgY2xvdWRzIHNvZnRseVxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jbG91ZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNsb3Vkc1tpXTtcbiAgICAgIGMueCArPSAoMTAgKyBpICogMykgKiBkdDtcbiAgICAgIGlmIChjLnggLSBjLndpZHRoID4gdyArIDYwKSB7XG4gICAgICAgIGMueCA9IC1jLndpZHRoO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNoaW1tZXIgb2NlYW4gc3BhcmtsZXNcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5zaGltbWVyRG90cykge1xuICAgICAgZC5vYmouYWxwaGEgPSAwLjE0ICsgMC4yNCAqIE1hdGguYWJzKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIGQuc3BlZWQgKyBkLnBoYXNlKSk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciBhcyBLaXRBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2snXG4gIHwgJ3NlYWwnXG4gIHwgJ2J1aWxkJ1xuICB8ICdzdG9ybV9ob3JuJ1xuICB8ICdiYXR0bGVfZHJ1bSdcbiAgfCAncGhhc2UnXG4gIHwgJ3ZpY3RvcnknXG4gIHwgJ2RlZmVhdCc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIGtpdDogS2l0QXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMua2l0ID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdoYWl0aTE4MDRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmxvYWRpbmdQcm9taXNlKSByZXR1cm4gdGhpcy5sb2FkaW5nUHJvbWlzZTtcbiAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5raXRcbiAgICAgIC5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9jYXJpYmJlYW5fY2hyb25pY2xlLm1wMycsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgICBzZWFsOiAnYXNzZXRzL2F1ZGlvL3NmeF9zZWFsLndhdicsXG4gICAgICAgIGJ1aWxkOiAnYXNzZXRzL2F1ZGlvL3NmeF9idWlsZC53YXYnLFxuICAgICAgICBzdG9ybV9ob3JuOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdG9ybV9ob3JuLndhdicsXG4gICAgICAgIGJhdHRsZV9kcnVtOiAnYXNzZXRzL2F1ZGlvL3NmeF9iYXR0bGVfZHJ1bS53YXYnLFxuICAgICAgICBwaGFzZTogJ2Fzc2V0cy9hdWRpby9zZnhfcGhhc2Uud2F2JyxcbiAgICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICAgICAgICBkZWZlYXQ6ICdhc3NldHMvYXVkaW8vc2Z4X2RlZmVhdC53YXYnLFxuICAgICAgfSlcbiAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgfSlcbiAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgIC8vIE5vbi1mYXRhbCBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHMgd2l0aG91dCBhdWRpbyBjb2RlY3NcbiAgICAgIH0pO1xuICAgIHJldHVybiB0aGlzLmxvYWRpbmdQcm9taXNlO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMua2l0LnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdm9pZCB0aGlzLnByZWxvYWQoKS50aGVuKCgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLmtpdC5pc011dGVkKCkpIHtcbiAgICAgICAgICB0aGlzLmtpdC5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5raXQudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdm9pZCB0aGlzLnByZWxvYWQoKS50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5raXQucGxheVNmeChrZXksIG9wdHMpO1xuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMua2l0LnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMua2l0LnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5raXQudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmtpdC5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiAzMDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmtpdC5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQUNUSU9OUyxcbiAgSElTVE9SSUNBTF9FVkVOVFMsXG4gIFBIQVNFUyxcbiAgUkVHSU9OUyxcbiAgU1lTVEVNX0dVSURFUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4uL2RhdGEvaGlzdG9yaWNhbERhdGEnO1xuaW1wb3J0IHtcbiAgQWN0aW9uSWQsXG4gIEZhY3Rpb25JZCxcbiAgR2FtZVN0YXRlLFxuICBIaXN0b3JpY2FsRXZlbnQsXG4gIFBoYXNlQ29uZmlnLFxuICBSZWdpb25JZCxcbiAgUmVnaW9uU3RhdGUsXG4gIFN5c3RlbUd1aWRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQWN0aW9uRWZmZWN0UGF5bG9hZCB7XG4gIHJlZ2lvbklkOiBSZWdpb25JZDtcbiAgYWN0aW9uSWQ6IEFjdGlvbklkO1xuICBmbG9hdGluZ1RleHQ6IHN0cmluZztcbiAgY29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBIYXphcmRQYXlsb2FkIHtcbiAgdHlwZTogJ3N0b3JtJyB8ICdpbnZhc2lvbic7XG4gIHRhcmdldFJlZ2lvbnM6IFJlZ2lvbklkW107XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgbWl0aWdhdGVkOiBib29sZWFuO1xufVxuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbiA9IDAsIG1heCA9IDEwMCk6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgTWF0aC5yb3VuZCh2KSkpO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVJbml0aWFsUmVnaW9ucygpOiBSZWNvcmQ8UmVnaW9uSWQsIFJlZ2lvblN0YXRlPiB7XG4gIHJldHVybiB7XG4gICAgbm9ydGhlcm5fcGxhaW46IHtcbiAgICAgIGlkOiAnbm9ydGhlcm5fcGxhaW4nLFxuICAgICAgZm9ydHJlc3NMZXZlbDogMCxcbiAgICAgIGZhcm1MZXZlbDogMSxcbiAgICAgIGNyb3BzRGl2ZXJzaWZpZWQ6IGZhbHNlLFxuICAgICAgcG9ydERlZmVuZGVkOiBmYWxzZSxcbiAgICAgIHN0b3JtRGFtYWdlZDogZmFsc2UsXG4gICAgICBjb250cm9sOiAnaW5kZXBlbmRlbnQnLFxuICAgIH0sXG4gICAgY2VudHJhbF9tb3VudGFpbnM6IHtcbiAgICAgIGlkOiAnY2VudHJhbF9tb3VudGFpbnMnLFxuICAgICAgZm9ydHJlc3NMZXZlbDogMSxcbiAgICAgIGZhcm1MZXZlbDogMCxcbiAgICAgIGNyb3BzRGl2ZXJzaWZpZWQ6IGZhbHNlLFxuICAgICAgcG9ydERlZmVuZGVkOiBmYWxzZSxcbiAgICAgIHN0b3JtRGFtYWdlZDogZmFsc2UsXG4gICAgICBjb250cm9sOiAnaW5kZXBlbmRlbnQnLFxuICAgIH0sXG4gICAgaW5sYW5kX3ZhbGxleXM6IHtcbiAgICAgIGlkOiAnaW5sYW5kX3ZhbGxleXMnLFxuICAgICAgZm9ydHJlc3NMZXZlbDogMCxcbiAgICAgIGZhcm1MZXZlbDogMSxcbiAgICAgIGNyb3BzRGl2ZXJzaWZpZWQ6IGZhbHNlLFxuICAgICAgcG9ydERlZmVuZGVkOiBmYWxzZSxcbiAgICAgIHN0b3JtRGFtYWdlZDogZmFsc2UsXG4gICAgICBjb250cm9sOiAnaW5kZXBlbmRlbnQnLFxuICAgIH0sXG4gICAgcG9ydF9jaXRpZXM6IHtcbiAgICAgIGlkOiAncG9ydF9jaXRpZXMnLFxuICAgICAgZm9ydHJlc3NMZXZlbDogMCxcbiAgICAgIGZhcm1MZXZlbDogMCxcbiAgICAgIGNyb3BzRGl2ZXJzaWZpZWQ6IGZhbHNlLFxuICAgICAgcG9ydERlZmVuZGVkOiBmYWxzZSxcbiAgICAgIHN0b3JtRGFtYWdlZDogZmFsc2UsXG4gICAgICBjb250cm9sOiAnZnJhbmNlJyxcbiAgICB9LFxuICAgIHNvdXRoZXJuX2NvYXN0OiB7XG4gICAgICBpZDogJ3NvdXRoZXJuX2NvYXN0JyxcbiAgICAgIGZvcnRyZXNzTGV2ZWw6IDAsXG4gICAgICBmYXJtTGV2ZWw6IDEsXG4gICAgICBjcm9wc0RpdmVyc2lmaWVkOiBmYWxzZSxcbiAgICAgIHBvcnREZWZlbmRlZDogZmFsc2UsXG4gICAgICBzdG9ybURhbWFnZWQ6IGZhbHNlLFxuICAgICAgY29udHJvbDogJ2luZGVwZW5kZW50JyxcbiAgICB9LFxuICB9O1xufVxuXG5mdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoKTogR2FtZVN0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgcGhhc2VJbmRleDogMCxcbiAgICBhcDogMyxcbiAgICBtYXhBcDogMyxcbiAgICByZXNvdXJjZXM6IHtcbiAgICAgIHN1cHBsaWVzOiA1OCxcbiAgICAgIG1vcmFsZTogNjgsXG4gICAgICBkaXBsb21hY3k6IDQ4LFxuICAgICAgZGVmZW5zZTogNDQsXG4gICAgICBzb3ZlcmVpZ250eTogMjAsXG4gICAgfSxcbiAgICByZWdpb25zOiBjcmVhdGVJbml0aWFsUmVnaW9ucygpLFxuICAgIGRpcGxvbWFjeToge1xuICAgICAgZnJhbmNlOiAnaG9zdGlsZScsXG4gICAgICBzcGFpbjogJ25ldXRyYWwnLFxuICAgICAgYnJpdGFpbjogJ25ldXRyYWwnLFxuICAgICAgaW5kZXBlbmRlbnQ6ICdhbGxpZWQnLFxuICAgIH0sXG4gICAgc2VsZWN0ZWRSZWdpb246ICdjZW50cmFsX21vdW50YWlucycsXG4gICAgdHV0b3JpYWxBY3RpdmU6IHRydWUsXG4gICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgIHNlZW5HdWlkZXM6IHt9LFxuICAgIHBoYXNlRXZlbnRSZXNvbHZlZDogZmFsc2UsXG4gICAgZGVjaXNpb25zOiBbXSxcbiAgICBzY29yZTogMCxcbiAgICBsb3NzUmVhc29uOiAnJyxcbiAgICBzdG9ybXNTdXJ2aXZlZDogMCxcbiAgICBpbnZhc2lvbnNSZXBlbGxlZDogMCxcbiAgfTtcbn1cblxuZnVuY3Rpb24gY2xvbmVTdGF0ZShzdGF0ZTogR2FtZVN0YXRlKTogR2FtZVN0YXRlIHtcbiAgcmV0dXJuIEpTT04ucGFyc2UoSlNPTi5zdHJpbmdpZnkoc3RhdGUpKSBhcyBHYW1lU3RhdGU7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lRW5naW5lIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHVibGljIHN0YXRlOiBHYW1lU3RhdGU7XG4gIHByaXZhdGUgcGhhc2VDaGVja3BvaW50OiBHYW1lU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuc3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50UGhhc2UoKTogUGhhc2VDb25maWcge1xuICAgIHJldHVybiBQSEFTRVNbTWF0aC5taW4odGhpcy5zdGF0ZS5waGFzZUluZGV4LCBQSEFTRVMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRFdmVudCgpOiBIaXN0b3JpY2FsRXZlbnQgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiBISVNUT1JJQ0FMX0VWRU5UUy5maW5kKChlKSA9PiBlLnBoYXNlSW5kZXggPT09IHRoaXMuc3RhdGUucGhhc2VJbmRleCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUgPSAhc2tpcFR1dG9yaWFsO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnBoYXNlQ2hlY2twb2ludCA9IGNsb25lU3RhdGUodGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2UnLCB0aGlzLnN0YXRlKTtcbiAgICB0aGlzLmVtaXQoJ3BoYXNlLWNoYW5nZScsIHRoaXMuZ2V0Q3VycmVudFBoYXNlKCkpO1xuICB9XG5cbiAgcHVibGljIHJldHJ5Q3VycmVudFBoYXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlQ2hlY2twb2ludCkge1xuICAgICAgdGhpcy5zdGF0ZSA9IGNsb25lU3RhdGUodGhpcy5waGFzZUNoZWNrcG9pbnQpO1xuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnN0YXRlLmxvc3NSZWFzb24gPSAnJztcbiAgICAgIC8vIEdpdmUgYSBzbWFsbCByZWNvdmVyeSBib29zdCBzbyB0aGUgcGxheWVyIGhhcyBhIGZhaXIgc2Vjb25kIGNoYW5jZVxuICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMubW9yYWxlID0gTWF0aC5tYXgoNDAsIHRoaXMuc3RhdGUucmVzb3VyY2VzLm1vcmFsZSk7XG4gICAgICB0aGlzLnN0YXRlLnJlc291cmNlcy5kZWZlbnNlID0gTWF0aC5tYXgoNDAsIHRoaXMuc3RhdGUucmVzb3VyY2VzLmRlZmVuc2UpO1xuICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgPSBNYXRoLm1heCgzNSwgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2UnLCB0aGlzLnN0YXRlKTtcbiAgICAgIHRoaXMuZW1pdCgncGhhc2UtY2hhbmdlJywgdGhpcy5nZXRDdXJyZW50UGhhc2UoKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBpc1BhdXNlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5wYXVzZWQ7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0UmVnaW9uKGlkOiBSZWdpb25JZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZFJlZ2lvbiA9IGlkO1xuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgncmVnaW9uLXNlbGVjdGVkJywgaWQpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgbmV4dFR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMuc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICAgIGlmIChzdGVwPy5oaWdobGlnaHRSZWdpb24pIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5zZWxlY3RlZFJlZ2lvbiA9IHN0ZXAuaGlnaGxpZ2h0UmVnaW9uO1xuICAgICAgICB0aGlzLmVtaXQoJ3JlZ2lvbi1zZWxlY3RlZCcsIHN0ZXAuaGlnaGxpZ2h0UmVnaW9uKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2UnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgY2FuUGVyZm9ybUFjdGlvbihyZWdpb25JZDogUmVnaW9uSWQsIGFjdGlvbklkOiBBY3Rpb25JZCk6IHtcbiAgICBvazogYm9vbGVhbjtcbiAgICByZWFzb24/OiBzdHJpbmc7XG4gIH0ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ05vdCBwbGF5aW5nJyB9O1xuICAgIGNvbnN0IGNmZyA9IFJFR0lPTlNbcmVnaW9uSWRdO1xuICAgIGNvbnN0IHJlZyA9IHRoaXMuc3RhdGUucmVnaW9uc1tyZWdpb25JZF07XG4gICAgY29uc3QgZGVmID0gQUNUSU9OU1thY3Rpb25JZF07XG4gICAgaWYgKCFjZmcuYXZhaWxhYmxlQWN0aW9ucy5pbmNsdWRlcyhhY3Rpb25JZCkpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVW5hdmFpbGFibGUgaW4gdGhpcyByZWdpb24nIH07XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXRlLmFwIDwgZGVmLmFwQ29zdCkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdObyBBY3Rpb25zIGxlZnQgXHUyMDE0IEFkdmFuY2UgVGltZWxpbmUnIH07XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXRlLnJlc291cmNlcy5zdXBwbGllcyA8IGRlZi5zdXBwbGllc0Nvc3QpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiBgTmVlZHMgJHtkZWYuc3VwcGxpZXNDb3N0fSBTdXBwbGllc2AgfTtcbiAgICB9XG4gICAgaWYgKGFjdGlvbklkID09PSAndXBncmFkZV9mb3J0cmVzcycgJiYgcmVnLmZvcnRyZXNzTGV2ZWwgPj0gMykge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdGb3J0cmVzcyBhbHJlYWR5IE1heCBMdiAzJyB9O1xuICAgIH1cbiAgICBpZiAoYWN0aW9uSWQgPT09ICdkaXZlcnNpZnlfY3JvcHMnICYmIHJlZy5jcm9wc0RpdmVyc2lmaWVkKSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0Nyb3BzIGFscmVhZHkgZGl2ZXJzaWZpZWQgaGVyZScgfTtcbiAgICB9XG4gICAgaWYgKGFjdGlvbklkID09PSAnZGVmZW5kX3BvcnQnICYmIHJlZy5wb3J0RGVmZW5kZWQpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnSGFyYm9yIGRlZmVuc2VzIGFscmVhZHkgYWN0aXZlJyB9O1xuICAgIH1cbiAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICB9XG5cbiAgcHVibGljIHBlcmZvcm1BY3Rpb24oYWN0aW9uSWQ6IEFjdGlvbklkLCB0YXJnZXRSZWdpb25JZD86IFJlZ2lvbklkKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcmVnaW9uSWQgPSB0YXJnZXRSZWdpb25JZCA/PyB0aGlzLnN0YXRlLnNlbGVjdGVkUmVnaW9uO1xuICAgIGNvbnN0IGNoZWNrID0gdGhpcy5jYW5QZXJmb3JtQWN0aW9uKHJlZ2lvbklkLCBhY3Rpb25JZCk7XG4gICAgaWYgKCFjaGVjay5vaykge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGNoZWNrLnJlYXNvbiA/PyAnQ2Fubm90IHBlcmZvcm0gYWN0aW9uJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgZGVmID0gQUNUSU9OU1thY3Rpb25JZF07XG4gICAgY29uc3QgcmVnID0gdGhpcy5zdGF0ZS5yZWdpb25zW3JlZ2lvbklkXTtcbiAgICB0aGlzLnN0YXRlLmFwIC09IGRlZi5hcENvc3Q7XG4gICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgPSBjbGFtcChcbiAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzIC0gZGVmLnN1cHBsaWVzQ29zdFxuICAgICk7XG5cbiAgICBsZXQgZmxvYXRpbmdUZXh0ID0gJyc7XG4gICAgbGV0IGNvbG9yID0gJyMxZjdhNGMnO1xuICAgIGxldCBzZng6ICdidWlsZCcgfCAnc2VhbCcgfCAnY2xpY2snID0gJ2J1aWxkJztcblxuICAgIHN3aXRjaCAoYWN0aW9uSWQpIHtcbiAgICAgIGNhc2UgJ3VwZ3JhZGVfZm9ydHJlc3MnOiB7XG4gICAgICAgIHJlZy5mb3J0cmVzc0xldmVsID0gTWF0aC5taW4oMywgcmVnLmZvcnRyZXNzTGV2ZWwgKyAxKTtcbiAgICAgICAgcmVnLmNvbnRyb2wgPSAnaW5kZXBlbmRlbnQnO1xuICAgICAgICB0aGlzLnN0YXRlLnJlc291cmNlcy5kZWZlbnNlID0gY2xhbXAodGhpcy5zdGF0ZS5yZXNvdXJjZXMuZGVmZW5zZSArIDE4KTtcbiAgICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSAxMjA7XG4gICAgICAgIGZsb2F0aW5nVGV4dCA9IGBGb3J0cmVzcyBMdi4ke3JlZy5mb3J0cmVzc0xldmVsfSAoKzE4IERlZmVuc2UpYDtcbiAgICAgICAgY29sb3IgPSAnIzFkMzk3NSc7XG4gICAgICAgIHNmeCA9ICdidWlsZCc7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnY3VsdGl2YXRlX3ZhbGxleSc6IHtcbiAgICAgICAgcmVnLmZhcm1MZXZlbCA9IE1hdGgubWluKDIsIHJlZy5mYXJtTGV2ZWwgKyAxKTtcbiAgICAgICAgcmVnLnN0b3JtRGFtYWdlZCA9IGZhbHNlO1xuICAgICAgICBjb25zdCBnYWluID0gcmVnLmNyb3BzRGl2ZXJzaWZpZWQgPyAyOCA6IDI0O1xuICAgICAgICB0aGlzLnN0YXRlLnJlc291cmNlcy5zdXBwbGllcyA9IGNsYW1wKHRoaXMuc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzICsgZ2Fpbik7XG4gICAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gOTA7XG4gICAgICAgIGZsb2F0aW5nVGV4dCA9IGArJHtnYWlufSBTdXBwbGllc2A7XG4gICAgICAgIGNvbG9yID0gJyMxZjdhNGMnO1xuICAgICAgICBzZnggPSAnYnVpbGQnO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2RpdmVyc2lmeV9jcm9wcyc6IHtcbiAgICAgICAgcmVnLmNyb3BzRGl2ZXJzaWZpZWQgPSB0cnVlO1xuICAgICAgICByZWcuZmFybUxldmVsID0gTWF0aC5tYXgoMiwgcmVnLmZhcm1MZXZlbCk7XG4gICAgICAgIHJlZy5zdG9ybURhbWFnZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgPSBjbGFtcCh0aGlzLnN0YXRlLnJlc291cmNlcy5zdXBwbGllcyArIDEwKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMubW9yYWxlID0gY2xhbXAodGhpcy5zdGF0ZS5yZXNvdXJjZXMubW9yYWxlICsgNik7XG4gICAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTQwO1xuICAgICAgICBmbG9hdGluZ1RleHQgPSAnQ3JvcHMgRGl2ZXJzaWZpZWQhICgrMTAgU3VwcGxpZXMpJztcbiAgICAgICAgY29sb3IgPSAnIzFmN2E0Yyc7XG4gICAgICAgIHNmeCA9ICdidWlsZCc7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZGlwbG9tYXRpY19lbnZveSc6IHtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuZGlwbG9tYWN5ID0gY2xhbXAodGhpcy5zdGF0ZS5yZXNvdXJjZXMuZGlwbG9tYWN5ICsgMTQpO1xuICAgICAgICB0aGlzLmltcHJvdmVNb3N0VGVuc2VGYWN0aW9uKCk7XG4gICAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTEwO1xuICAgICAgICBmbG9hdGluZ1RleHQgPSAnKzE0IERpcGxvbWFjeSc7XG4gICAgICAgIGNvbG9yID0gJyM4YTVhMTAnO1xuICAgICAgICBzZnggPSAnc2VhbCc7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZGVmZW5kX3BvcnQnOiB7XG4gICAgICAgIHJlZy5wb3J0RGVmZW5kZWQgPSB0cnVlO1xuICAgICAgICByZWcuY29udHJvbCA9ICdpbmRlcGVuZGVudCc7XG4gICAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLmRlZmVuc2UgPSBjbGFtcCh0aGlzLnN0YXRlLnJlc291cmNlcy5kZWZlbnNlICsgMTQpO1xuICAgICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDExMDtcbiAgICAgICAgZmxvYXRpbmdUZXh0ID0gJ1BvcnQgRGVmZW5kZWQgKCsxNCBEZWZlbnNlKSc7XG4gICAgICAgIGNvbG9yID0gJyMxZDM5NzUnO1xuICAgICAgICBzZnggPSAnYnVpbGQnO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3JhbGx5X21vcmFsZSc6IHtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMubW9yYWxlID0gY2xhbXAodGhpcy5zdGF0ZS5yZXNvdXJjZXMubW9yYWxlICsgMTQpO1xuICAgICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDEwMDtcbiAgICAgICAgZmxvYXRpbmdUZXh0ID0gJysxNCBNb3JhbGUnO1xuICAgICAgICBjb2xvciA9ICcjYjIyYTM0JztcbiAgICAgICAgc2Z4ID0gJ3NlYWwnO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSAmJiB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAzO1xuICAgIH1cblxuICAgIGNvbnN0IHBheWxvYWQ6IEFjdGlvbkVmZmVjdFBheWxvYWQgPSB7XG4gICAgICByZWdpb25JZCxcbiAgICAgIGFjdGlvbklkLFxuICAgICAgZmxvYXRpbmdUZXh0LFxuICAgICAgY29sb3IsXG4gICAgfTtcbiAgICB0aGlzLmVtaXQoJ2FjdGlvbi1lZmZlY3QnLCBwYXlsb2FkLCBzZngpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlJywgdGhpcy5zdGF0ZSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGltcHJvdmVNb3N0VGVuc2VGYWN0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG9yZGVyOiBGYWN0aW9uSWRbXSA9IFsnYnJpdGFpbicsICdzcGFpbicsICdmcmFuY2UnXTtcbiAgICBmb3IgKGNvbnN0IGYgb2Ygb3JkZXIpIHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmRpcGxvbWFjeVtmXSA9PT0gJ2hvc3RpbGUnKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuZGlwbG9tYWN5W2ZdID0gJ25ldXRyYWwnO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgZiBvZiBvcmRlcikge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuZGlwbG9tYWN5W2ZdID09PSAnbmV1dHJhbCcpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5kaXBsb21hY3lbZl0gPSAnYWxsaWVkJztcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXF1ZXN0QWR2YW5jZVRpbWVsaW5lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICB9XG4gICAgLy8gSWYgY3VycmVudCBwaGFzZSdzIGhpc3RvcmljYWwgZXZlbnQgaGFzIG5vdCBiZWVuIHJlc29sdmVkIHlldCwgdHJpZ2dlciBpdCFcbiAgICBjb25zdCBldnQgPSB0aGlzLmdldEN1cnJlbnRFdmVudCgpO1xuICAgIGlmIChldnQgJiYgIXRoaXMuc3RhdGUucGhhc2VFdmVudFJlc29sdmVkKSB7XG4gICAgICB0aGlzLmVtaXQoJ2V2ZW50LW1vZGFsJywgZXZ0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5jb21wbGV0ZUN1cnJlbnRQaGFzZUFuZEFkdmFuY2UoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlRXZlbnRDaG9pY2UoZXZlbnRJZDogc3RyaW5nLCBjaG9pY2VJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZXZ0ID0gSElTVE9SSUNBTF9FVkVOVFMuZmluZCgoZSkgPT4gZS5pZCA9PT0gZXZlbnRJZCk7XG4gICAgaWYgKCFldnQpIHJldHVybjtcbiAgICBjb25zdCBjaG9pY2UgPSBldnQuY2hvaWNlcy5maW5kKChjKSA9PiBjLmlkID09PSBjaG9pY2VJZCk7XG4gICAgaWYgKCFjaG9pY2UpIHJldHVybjtcblxuICAgIGNvbnN0IGZlZWRiYWNrID0gY2hvaWNlLmFwcGx5KHRoaXMuc3RhdGUpO1xuICAgIHRoaXMuc3RhdGUucGhhc2VFdmVudFJlc29sdmVkID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLmRlY2lzaW9ucy5wdXNoKHtcbiAgICAgIHllYXI6IGV2dC55ZWFyTGFiZWwsXG4gICAgICBldmVudFRpdGxlOiBldnQudGl0bGUsXG4gICAgICBjaG9pY2VUaXRsZTogY2hvaWNlLnRpdGxlLFxuICAgIH0pO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTUwO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCBmZWVkYmFjayk7XG4gICAgdGhpcy5jb21wbGV0ZUN1cnJlbnRQaGFzZUFuZEFkdmFuY2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDdXJyZW50UGhhc2VBbmRBZHZhbmNlKCk6IHZvaWQge1xuICAgIGNvbnN0IHBoYXNlID0gdGhpcy5nZXRDdXJyZW50UGhhc2UoKTtcblxuICAgIC8vIDEuIFJlc29sdmUgVHJvcGljYWwgU3Rvcm0gaWYgYWN0aXZlIGluIHRoaXMgcGhhc2VcbiAgICBpZiAocGhhc2UuaGFzU3Rvcm1SaXNrKSB7XG4gICAgICBjb25zdCBhZmZlY3RlZDogUmVnaW9uSWRbXSA9IFsnc291dGhlcm5fY29hc3QnLCAnaW5sYW5kX3ZhbGxleXMnXTtcbiAgICAgIGxldCB0b3RhbFN1cHBseUxvc3MgPSAwO1xuICAgICAgbGV0IGFueU1pdGlnYXRlZCA9IGZhbHNlO1xuXG4gICAgICBmb3IgKGNvbnN0IHJJZCBvZiBhZmZlY3RlZCkge1xuICAgICAgICBjb25zdCByZWcgPSB0aGlzLnN0YXRlLnJlZ2lvbnNbcklkXTtcbiAgICAgICAgaWYgKHJlZy5jcm9wc0RpdmVyc2lmaWVkKSB7XG4gICAgICAgICAgdG90YWxTdXBwbHlMb3NzICs9IDQ7XG4gICAgICAgICAgYW55TWl0aWdhdGVkID0gdHJ1ZTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0b3RhbFN1cHBseUxvc3MgKz0gMTM7XG4gICAgICAgICAgcmVnLnN0b3JtRGFtYWdlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzID0gY2xhbXAoXG4gICAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzIC0gdG90YWxTdXBwbHlMb3NzXG4gICAgICApO1xuICAgICAgaWYgKCFhbnlNaXRpZ2F0ZWQpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMubW9yYWxlID0gY2xhbXAodGhpcy5zdGF0ZS5yZXNvdXJjZXMubW9yYWxlIC0gOCk7XG4gICAgICB9XG4gICAgICB0aGlzLnN0YXRlLnN0b3Jtc1N1cnZpdmVkICs9IDE7XG5cbiAgICAgIGNvbnN0IHN0b3JtUGF5bG9hZDogSGF6YXJkUGF5bG9hZCA9IHtcbiAgICAgICAgdHlwZTogJ3N0b3JtJyxcbiAgICAgICAgdGFyZ2V0UmVnaW9uczogYWZmZWN0ZWQsXG4gICAgICAgIG1pdGlnYXRlZDogYW55TWl0aWdhdGVkLFxuICAgICAgICBtZXNzYWdlOiBhbnlNaXRpZ2F0ZWRcbiAgICAgICAgICA/IGBUcm9waWNhbCBTdG9ybSBzdHJ1Y2shIERpdmVyc2lmaWVkIGNyb3BzIGxpbWl0ZWQgbG9zc2VzIHRvIC0ke3RvdGFsU3VwcGx5TG9zc30gU3VwcGxpZXMuYFxuICAgICAgICAgIDogYFRyb3BpY2FsIFN0b3JtIGRhbWFnZWQgc2luZ2xlLWNyb3AgZmFybXMhIC0ke3RvdGFsU3VwcGx5TG9zc30gU3VwcGxpZXMsIC04IE1vcmFsZS5gLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZW1pdCgnaGF6YXJkJywgc3Rvcm1QYXlsb2FkKTtcbiAgICB9XG5cbiAgICAvLyAyLiBSZXNvbHZlIEltcGVyaWFsIEludmFzaW9uIGlmIGFjdGl2ZSBpbiB0aGlzIHBoYXNlXG4gICAgaWYgKHBoYXNlLmhhc0ludmFzaW9uUmlzaykge1xuICAgICAgY29uc3QgZm9ydEJvbnVzID1cbiAgICAgICAgdGhpcy5zdGF0ZS5yZWdpb25zLmNlbnRyYWxfbW91bnRhaW5zLmZvcnRyZXNzTGV2ZWwgKiA4ICtcbiAgICAgICAgKHRoaXMuc3RhdGUucmVnaW9ucy5wb3J0X2NpdGllcy5wb3J0RGVmZW5kZWQgPyA4IDogMCk7XG4gICAgICBjb25zdCBlZmZlY3RpdmVEZWZlbnNlID0gdGhpcy5zdGF0ZS5yZXNvdXJjZXMuZGVmZW5zZSArIGZvcnRCb251cztcbiAgICAgIGNvbnN0IHJlcGVsbGVkID0gZWZmZWN0aXZlRGVmZW5zZSA+PSBwaGFzZS5pbnZhc2lvblN0cmVuZ3RoO1xuXG4gICAgICBpZiAocmVwZWxsZWQpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMubW9yYWxlID0gY2xhbXAodGhpcy5zdGF0ZS5yZXNvdXJjZXMubW9yYWxlICsgNik7XG4gICAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzID0gY2xhbXAodGhpcy5zdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgLSA4KTtcbiAgICAgICAgdGhpcy5zdGF0ZS5pbnZhc2lvbnNSZXBlbGxlZCArPSAxO1xuICAgICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDIyMDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGdhcCA9IE1hdGgubWF4KDEwLCBwaGFzZS5pbnZhc2lvblN0cmVuZ3RoIC0gZWZmZWN0aXZlRGVmZW5zZSk7XG4gICAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLm1vcmFsZSA9IGNsYW1wKFxuICAgICAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLm1vcmFsZSAtIE1hdGgucm91bmQoZ2FwICogMC44KVxuICAgICAgICApO1xuICAgICAgICB0aGlzLnN0YXRlLnJlc291cmNlcy5kZWZlbnNlID0gY2xhbXAoXG4gICAgICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuZGVmZW5zZSAtIE1hdGgucm91bmQoZ2FwICogMC42NSlcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgPSBjbGFtcCh0aGlzLnN0YXRlLnJlc291cmNlcy5zdXBwbGllcyAtIDEyKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaW52UGF5bG9hZDogSGF6YXJkUGF5bG9hZCA9IHtcbiAgICAgICAgdHlwZTogJ2ludmFzaW9uJyxcbiAgICAgICAgdGFyZ2V0UmVnaW9uczogWydwb3J0X2NpdGllcycsICdjZW50cmFsX21vdW50YWlucyddLFxuICAgICAgICBtaXRpZ2F0ZWQ6IHJlcGVsbGVkLFxuICAgICAgICBtZXNzYWdlOiByZXBlbGxlZFxuICAgICAgICAgID8gJ01vdW50YWluIEZvcnRyZXNzZXMgJiBjb2FzdGFsIGRlZmVuc2VzIHJlcGVsbGVkIHRoZSBpbXBlcmlhbCBmbGVldCEgKCs2IE1vcmFsZSknXG4gICAgICAgICAgOiAnSW1wZXJpYWwgZm9yY2VzIGJyZWFjaGVkIGNvYXN0YWwgbGluZXMhIEJ1aWxkIE1vdW50YWluIEZvcnRyZXNzZXMgJiBEZWZlbmQgUG9ydHMuJyxcbiAgICAgIH07XG4gICAgICB0aGlzLmVtaXQoJ2hhemFyZCcsIGludlBheWxvYWQpO1xuICAgIH1cblxuICAgIC8vIDMuIFJlc29sdmUgSW50ZXJuYXRpb25hbCBFbWJhcmdvIGRyYWluIGluIDE4MDRcbiAgICBpZiAocGhhc2UuZW1iYXJnb0FjdGl2ZSkge1xuICAgICAgY29uc3QgZGl2ZXJzaWZpZWRDb3VudCA9IE9iamVjdC52YWx1ZXModGhpcy5zdGF0ZS5yZWdpb25zKS5maWx0ZXIoXG4gICAgICAgIChyKSA9PiByLmNyb3BzRGl2ZXJzaWZpZWRcbiAgICAgICkubGVuZ3RoO1xuICAgICAgY29uc3QgZHJhaW4gPSBNYXRoLm1heCg0LCAxNiAtIGRpdmVyc2lmaWVkQ291bnQgKiA1KTtcbiAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzID0gY2xhbXAodGhpcy5zdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgLSBkcmFpbik7XG4gICAgfVxuXG4gICAgLy8gNC4gQ2hlY2sgTG9zcyBDb25kaXRpb25zXG4gICAgaWYgKHRoaXMuc3RhdGUucmVzb3VyY2VzLm1vcmFsZSA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJMb3NzKFxuICAgICAgICAnUHVibGljIE1vcmFsZSBjb2xsYXBzZWQgdW5kZXIgcmVsZW50bGVzcyBwcmVzc3VyZS4gUmFsbHkgY29tbXVuaXRpZXMgYW5kIGNob29zZSBkaXBsb21hdGljIGFsbGlhbmNlcyB3aXNlbHkuJ1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdGUucmVzb3VyY2VzLmRlZmVuc2UgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyTG9zcyhcbiAgICAgICAgJ0lzbGFuZCBEZWZlbnNlcyBjb2xsYXBzZWQgYWdhaW5zdCBpbXBlcmlhbCBleHBlZGl0aW9ucy4gVXBncmFkZSBNb3VudGFpbiBGb3J0cmVzc2VzIGFuZCBEZWZlbmQgUG9ydHMuJ1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyA1LiBDaGVjayBWaWN0b3J5IENvbmRpdGlvbiAoY29tcGxldGVkIFBoYXNlIDQ6IDE4MDQgSW5kZXBlbmRlbmNlKVxuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlSW5kZXggPj0gUEhBU0VTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuc292ZXJlaWdudHkgPSAxMDA7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9XG4gICAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLm1vcmFsZSAqIDUgK1xuICAgICAgICB0aGlzLnN0YXRlLnJlc291cmNlcy5kZWZlbnNlICogNSArXG4gICAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzICogNDtcbiAgICAgIHRoaXMuZW1pdCgndmljdG9yeScsIHRoaXMuc3RhdGUpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2UnLCB0aGlzLnN0YXRlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyA2LiBBZHZhbmNlIHRvIE5leHQgSGlzdG9yaWNhbCBQaGFzZVxuICAgIHRoaXMuc3RhdGUucGhhc2VJbmRleCArPSAxO1xuICAgIHRoaXMuc3RhdGUuYXAgPSB0aGlzLnN0YXRlLm1heEFwO1xuICAgIHRoaXMuc3RhdGUucGhhc2VFdmVudFJlc29sdmVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuc292ZXJlaWdudHkgPSBjbGFtcChcbiAgICAgIDIwICsgdGhpcy5zdGF0ZS5waGFzZUluZGV4ICogMjBcbiAgICApO1xuXG4gICAgLy8gUGFzc2l2ZSBoYXJ2ZXN0IGZyb20gY3VsdGl2YXRlZCBmYXJtcyBlYWNoIHBoYXNlXG4gICAgY29uc3QgZmFybUluY29tZSA9IE9iamVjdC52YWx1ZXModGhpcy5zdGF0ZS5yZWdpb25zKS5yZWR1Y2UoXG4gICAgICAoc3VtLCByKSA9PiBzdW0gKyByLmZhcm1MZXZlbCAqIDUgKyAoci5jcm9wc0RpdmVyc2lmaWVkID8gNSA6IDApLFxuICAgICAgMFxuICAgICk7XG4gICAgdGhpcy5zdGF0ZS5yZXNvdXJjZXMuc3VwcGxpZXMgPSBjbGFtcChcbiAgICAgIHRoaXMuc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzICsgTWF0aC5taW4oMjAsIGZhcm1JbmNvbWUpXG4gICAgKTtcblxuICAgIC8vIEFwcGx5IGhpc3RvcmljYWwgZGlwbG9tYXRpYyBzaGlmdHMgZm9yIHRoZSBuZXcgZXJhXG4gICAgY29uc3QgbmV4dFBoYXNlID0gdGhpcy5nZXRDdXJyZW50UGhhc2UoKTtcbiAgICBpZiAobmV4dFBoYXNlLmluZGV4ID09PSAxKSB7XG4gICAgICAvLyAxNzkzLTE3OTQ6IEJyaXRhaW4gYXR0YWNrcywgU3BhaW4gb2ZmZXJzIGFybXNcbiAgICAgIHRoaXMuc3RhdGUuZGlwbG9tYWN5LmJyaXRhaW4gPSAnaG9zdGlsZSc7XG4gICAgICB0aGlzLnN0YXRlLmRpcGxvbWFjeS5zcGFpbiA9ICdhbGxpZWQnO1xuICAgICAgdGhpcy5zdGF0ZS5kaXBsb21hY3kuZnJhbmNlID0gJ25ldXRyYWwnO1xuICAgIH0gZWxzZSBpZiAobmV4dFBoYXNlLmluZGV4ID09PSAzKSB7XG4gICAgICAvLyAxODAyLTE4MDM6IEltcGVyaWFsIGV4cGVkaXRpb24gYXJyaXZlc1xuICAgICAgdGhpcy5zdGF0ZS5kaXBsb21hY3kuZnJhbmNlID0gJ2hvc3RpbGUnO1xuICAgIH0gZWxzZSBpZiAobmV4dFBoYXNlLmluZGV4ID09PSA0KSB7XG4gICAgICAvLyAxODA0OiBJbnRlcm5hdGlvbmFsIGlzb2xhdGlvbiAvIGVtYmFyZ29lc1xuICAgICAgdGhpcy5zdGF0ZS5kaXBsb21hY3kuZnJhbmNlID0gJ2VtYmFyZ28nO1xuICAgICAgdGhpcy5zdGF0ZS5kaXBsb21hY3kuc3BhaW4gPSAnZW1iYXJnbyc7XG4gICAgICB0aGlzLnN0YXRlLmRpcGxvbWFjeS5icml0YWluID0gJ25ldXRyYWwnO1xuICAgICAgdGhpcy5zdGF0ZS5yZWdpb25zLnBvcnRfY2l0aWVzLmNvbnRyb2wgPSAnaW5kZXBlbmRlbnQnO1xuICAgIH1cblxuICAgIC8vIFNhdmUgY2hlY2twb2ludCBmb3IgXCJUcnkgQWdhaW5cIiBmcm9tIGN1cnJlbnQgcGhhc2VcbiAgICB0aGlzLnBoYXNlQ2hlY2twb2ludCA9IGNsb25lU3RhdGUodGhpcy5zdGF0ZSk7XG5cbiAgICB0aGlzLmVtaXQoJ3BoYXNlLWNoYW5nZScsIG5leHRQaGFzZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2UnLCB0aGlzLnN0YXRlKTtcblxuICAgIC8vIEF1dG8tdHJpZ2dlciBzdGVwLWJ5LXN0ZXAgU3lzdGVtIEd1aWRlIHBvcHVwIHRoZSBmaXJzdCB0aW1lIGEgbmV3IHN5c3RlbSBhcHBlYXJzXG4gICAgaWYgKFxuICAgICAgbmV4dFBoYXNlLnN5c3RlbUd1aWRlSWQgJiZcbiAgICAgICF0aGlzLnN0YXRlLnNlZW5HdWlkZXNbbmV4dFBoYXNlLnN5c3RlbUd1aWRlSWRdXG4gICAgKSB7XG4gICAgICB0aGlzLnN0YXRlLnNlZW5HdWlkZXNbbmV4dFBoYXNlLnN5c3RlbUd1aWRlSWRdID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGd1aWRlOiBTeXN0ZW1HdWlkZSA9IFNZU1RFTV9HVUlERVNbbmV4dFBoYXNlLnN5c3RlbUd1aWRlSWRdO1xuICAgICAgdGhpcy5lbWl0KCdndWlkZS1wb3B1cCcsIGd1aWRlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJMb3NzKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc3RhdGUubG9zc1JlYXNvbiA9IHJlYXNvbjtcbiAgICB0aGlzLmVtaXQoJ2dhbWUtb3ZlcicsIHRoaXMuc3RhdGUpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlJywgdGhpcy5zdGF0ZSk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBBQ1RJT05TLFxuICBGQUNUSU9OX01FVEEsXG4gIEdMT1NTQVJZX0VOVFJJRVMsXG4gIFBIQVNFUyxcbiAgUkVHSU9OUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4uL2RhdGEvaGlzdG9yaWNhbERhdGEnO1xuaW1wb3J0IHsgR2FtZUF1ZGlvLCBTZnhLZXkgfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvTWFuYWdlcic7XG5pbXBvcnQge1xuICBBY3Rpb25FZmZlY3RQYXlsb2FkLFxuICBHYW1lRW5naW5lLFxuICBIYXphcmRQYXlsb2FkLFxufSBmcm9tICcuLi9zeXN0ZW1zL2dhbWVFbmdpbmUnO1xuaW1wb3J0IHtcbiAgRmFjdGlvbklkLFxuICBHYW1lU3RhdGUsXG4gIEhpc3RvcmljYWxFdmVudCxcbiAgUGhhc2VDb25maWcsXG4gIFN5c3RlbUd1aWRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBlbmdpbmU6IEdhbWVFbmdpbmU7XG4gIHByaXZhdGUgYXVkaW86IEdhbWVBdWRpbztcblxuICAvLyBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gIHByaXZhdGUgYnRuU3RhcnRHYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdWlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSB5ZWFyUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQteWVhci1waWxsJykhO1xuICBwcml2YXRlIHRpbWVsaW5lVHJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVsaW5lLXRyYWNrJykhO1xuICBwcml2YXRlIHJlc1N1cHBsaWVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1zdXBwbGllcycpITtcbiAgcHJpdmF0ZSByZXNNb3JhbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLW1vcmFsZScpITtcbiAgcHJpdmF0ZSByZXNEaXBsb21hY3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWRpcGxvbWFjeScpITtcbiAgcHJpdmF0ZSByZXNEZWZlbnNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1kZWZlbnNlJykhO1xuICBwcml2YXRlIHJlc0FwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1hcCcpITtcblxuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBkaXBsb21hY3lTdHJpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXBsb21hY3ktc3RyaXAnKSE7XG4gIHByaXZhdGUgcGhhc2VPYmplY3RpdmVQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLW9iamVjdGl2ZS1waWxsJykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXN0ZXAtYmFkZ2UnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYm9keScpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFZvY2FiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXZvY2FiJykhO1xuICBwcml2YXRlIGJ0blR1dG9yaWFsTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dG9yaWFsU2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVnaW9uVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVnaW9uLXRpdGxlJykhO1xuICBwcml2YXRlIHJlZ2lvblRhZ3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVnaW9uLXRhZ3MnKSE7XG4gIHByaXZhdGUgcmVnaW9uRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWdpb24tZGVzYycpITtcbiAgcHJpdmF0ZSBhY3Rpb25zR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3Rpb25zLWdyaWQnKSE7XG4gIHByaXZhdGUgYnRuQWR2YW5jZVBoYXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hZHZhbmNlLXBoYXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpITtcbiAgcHJpdmF0ZSBtb2RhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FyZCcpITtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1vZGFsUXVldWU6IEFycmF5PCgpID0+IHZvaWQ+ID0gW107XG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoZW5naW5lOiBHYW1lRW5naW5lLCBhdWRpbzogR2FtZUF1ZGlvKSB7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLmJpbmRFbmdpbmVFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEhhbmRsZXIgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5lbmdpbmUuc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NlYWwnKTtcbiAgICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVpT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZW5naW5lLnN0YXJ0TmV3R2FtZShmYWxzZSk7XG4gICAgfTtcbiAgICB0aGlzLmJ0blN0YXJ0R2FtZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgc3RhcnRIYW5kbGVyKCk7XG4gICAgfSk7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0SGFuZGxlcik7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnlNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dG9yaWFsTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZW5naW5lLm5leHRUdXRvcmlhbFN0ZXAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0b3JpYWxTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5lbmdpbmUuc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkFkdmFuY2VQaGFzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGhhc2UnKTtcbiAgICAgIHRoaXMuZW5naW5lLnJlcXVlc3RBZHZhbmNlVGltZWxpbmUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEVuZ2luZUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmVuZ2luZS5vbignc3RhdGUtY2hhbmdlJywgKHN0YXRlOiBHYW1lU3RhdGUpID0+IHRoaXMucmVuZGVyKHN0YXRlKSk7XG5cbiAgICB0aGlzLmVuZ2luZS5vbihcbiAgICAgICdhY3Rpb24tZWZmZWN0JyxcbiAgICAgIChfcGF5bG9hZDogQWN0aW9uRWZmZWN0UGF5bG9hZCwgc2Z4OiBTZnhLZXkpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KHNmeCk7XG4gICAgICB9XG4gICAgKTtcblxuICAgIHRoaXMuZW5naW5lLm9uKCd0b2FzdCcsIChtc2c6IHN0cmluZykgPT4gdGhpcy5zaG93VG9hc3QobXNnKSk7XG5cbiAgICB0aGlzLmVuZ2luZS5vbignaGF6YXJkJywgKHBheWxvYWQ6IEhhemFyZFBheWxvYWQpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChcbiAgICAgICAgcGF5bG9hZC50eXBlID09PSAnc3Rvcm0nID8gJ3N0b3JtX2hvcm4nIDogJ2JhdHRsZV9kcnVtJ1xuICAgICAgKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KHBheWxvYWQubWVzc2FnZSwgNDIwMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVuZ2luZS5vbigncGhhc2UtY2hhbmdlJywgKF9waGFzZTogUGhhc2VDb25maWcpID0+IHtcbiAgICAgIC8vIFN1YnRsZSBhdWRpbyBjdWUgd2hlbiBhZHZhbmNpbmcgZXJhcyAoc2tpcCBpbml0aWFsIDE3OTEpXG4gICAgICBpZiAodGhpcy5lbmdpbmUuc3RhdGUucGhhc2VJbmRleCA+IDApIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwaGFzZScpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5lbmdpbmUub24oJ2d1aWRlLXBvcHVwJywgKGd1aWRlOiBTeXN0ZW1HdWlkZSkgPT4ge1xuICAgICAgdGhpcy5lbnF1ZXVlTW9kYWwoKCkgPT4gdGhpcy5zaG93U3lzdGVtR3VpZGVNb2RhbChndWlkZSkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbmdpbmUub24oJ2V2ZW50LW1vZGFsJywgKGV2dDogSGlzdG9yaWNhbEV2ZW50KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NlYWwnKTtcbiAgICAgIHRoaXMuZW5xdWV1ZU1vZGFsKCgpID0+IHRoaXMuc2hvd0hpc3RvcmljYWxFdmVudE1vZGFsKGV2dCkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbmdpbmUub24oJ3ZpY3RvcnknLCAoc3RhdGU6IEdhbWVTdGF0ZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd2aWN0b3J5Jyk7XG4gICAgICB0aGlzLmVucXVldWVNb2RhbCgoKSA9PiB0aGlzLnNob3dWaWN0b3J5TW9kYWwoc3RhdGUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZW5naW5lLm9uKCdnYW1lLW92ZXInLCAoc3RhdGU6IEdhbWVTdGF0ZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkZWZlYXQnKTtcbiAgICAgIHRoaXMuZW5xdWV1ZU1vZGFsKCgpID0+IHRoaXMuc2hvd0RlZmVhdE1vZGFsKHN0YXRlKSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVJY29uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVpT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgcGhhc2UgPSBQSEFTRVNbTWF0aC5taW4oc3RhdGUucGhhc2VJbmRleCwgUEhBU0VTLmxlbmd0aCAtIDEpXTtcblxuICAgIC8vIDEuIFllYXIgJiBpbnRlcmFjdGl2ZSB0aW1lbGluZSB0cmFja1xuICAgIHRoaXMueWVhclBpbGwudGV4dENvbnRlbnQgPSBwaGFzZS55ZWFyTGFiZWw7XG4gICAgdGhpcy50aW1lbGluZVRyYWNrLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcCBvZiBQSEFTRVMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAndGltZWxpbmUtbm9kZSc7XG4gICAgICBpZiAocC5pbmRleCA8IHN0YXRlLnBoYXNlSW5kZXgpIGJ0bi5jbGFzc0xpc3QuYWRkKCdkb25lJyk7XG4gICAgICBlbHNlIGlmIChwLmluZGV4ID09PSBzdGF0ZS5waGFzZUluZGV4KSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwidGltZWxpbmUtYmFyLXNlZ1wiPjwvc3Bhbj48c3Bhbj4ke3Auc2hvcnRZZWFyfTwvc3Bhbj5gO1xuICAgICAgYnRuLnRpdGxlID0gYCR7cC55ZWFyTGFiZWx9OiAke3AudGl0bGV9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgJHtwLnllYXJMYWJlbH0gXHUyMDE0ICR7cC50aXRsZX06ICR7cC5vYmplY3RpdmV9YCwgMzYwMCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudGltZWxpbmVUcmFjay5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIC8vIDIuIFJlc291cmNlc1xuICAgIHRoaXMuc2V0UmVzVmFsdWUodGhpcy5yZXNTdXBwbGllcywgc3RhdGUucmVzb3VyY2VzLnN1cHBsaWVzLCAyMik7XG4gICAgdGhpcy5zZXRSZXNWYWx1ZSh0aGlzLnJlc01vcmFsZSwgc3RhdGUucmVzb3VyY2VzLm1vcmFsZSwgMjUpO1xuICAgIHRoaXMuc2V0UmVzVmFsdWUodGhpcy5yZXNEaXBsb21hY3ksIHN0YXRlLnJlc291cmNlcy5kaXBsb21hY3ksIDE4KTtcbiAgICB0aGlzLnNldFJlc1ZhbHVlKHRoaXMucmVzRGVmZW5zZSwgc3RhdGUucmVzb3VyY2VzLmRlZmVuc2UsIDI1KTtcbiAgICBjb25zdCBhcFZhbCA9IHRoaXMucmVzQXAucXVlcnlTZWxlY3RvcignLnJlcy12YWwnKTtcbiAgICBpZiAoYXBWYWwpIGFwVmFsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuYXB9LyR7c3RhdGUubWF4QXB9YDtcblxuICAgIC8vIDMuIERpcGxvbWF0aWMgQmFkZ2VzIFN0cmlwXG4gICAgdGhpcy5kaXBsb21hY3lTdHJpcC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBmYWN0aW9uczogRmFjdGlvbklkW10gPSBbJ2ZyYW5jZScsICdzcGFpbicsICdicml0YWluJywgJ2luZGVwZW5kZW50J107XG4gICAgZm9yIChjb25zdCBmIG9mIGZhY3Rpb25zKSB7XG4gICAgICBjb25zdCBzdGFuY2UgPSBzdGF0ZS5kaXBsb21hY3lbZl07XG4gICAgICBjb25zdCBtZXRhID0gRkFDVElPTl9NRVRBW2ZdO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdkaXBsby1idG4nO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJiYWRnZS1pY29uICR7Zn1cIj48L3NwYW4+XG4gICAgICAgIDxzcGFuPiR7bWV0YS5uYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGFuY2UtZG90IHN0YW5jZS0ke3N0YW5jZX1cIj4ke3RoaXMuZm9ybWF0U3RhbmNlKHN0YW5jZSl9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNob3dGYWN0aW9uTW9kYWwoZiwgc3RhbmNlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kaXBsb21hY3lTdHJpcC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIC8vIDQuIFBoYXNlIE9iamVjdGl2ZVxuICAgIHRoaXMucGhhc2VPYmplY3RpdmVQaWxsLmlubmVySFRNTCA9IGA8c3Ryb25nPiR7cGhhc2UudGl0bGV9Ojwvc3Ryb25nPiAke3BoYXNlLm9iamVjdGl2ZX1gO1xuXG4gICAgLy8gNS4gR3VpZGVkIFByb2xvZ3VlIFR1dG9yaWFsIEJhbm5lclxuICAgIGlmIChzdGF0ZS50dXRvcmlhbEFjdGl2ZSAmJiBzdGF0ZS50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGF0ZS50dXRvcmlhbFN0ZXBdO1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBgUHJvbG9ndWUgJHtzdGF0ZS50dXRvcmlhbFN0ZXAgKyAxfSAvICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgICB0aGlzLnR1dG9yaWFsVGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgICAgdGhpcy50dXRvcmlhbEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgICB0aGlzLnR1dG9yaWFsVm9jYWIuaW5uZXJIVE1MID0gYDxzdHJvbmc+S2V5IFRlcm0gXHUyMDE0ICR7c3RlcC52b2NhYlRlcm19Ojwvc3Ryb25nPiAke3N0ZXAudm9jYWJEZWZ9YDtcbiAgICAgIHRoaXMuYnRuVHV0b3JpYWxOZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgc3RhdGUudHV0b3JpYWxTdGVwID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxXG4gICAgICAgICAgPyAnU3RhcnQgTGVhZGluZyEnXG4gICAgICAgICAgOiAnTmV4dCBcdTIxOTInO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIDYuIFNlbGVjdGVkIFJlZ2lvbiBBY3Rpb24gUGFuZWxcbiAgICBjb25zdCByZWdDZmcgPSBSRUdJT05TW3N0YXRlLnNlbGVjdGVkUmVnaW9uXTtcbiAgICBjb25zdCByZWdTdGF0ZSA9IHN0YXRlLnJlZ2lvbnNbc3RhdGUuc2VsZWN0ZWRSZWdpb25dO1xuICAgIHRoaXMucmVnaW9uVGl0bGUudGV4dENvbnRlbnQgPSByZWdDZmcubmFtZTtcbiAgICB0aGlzLnJlZ2lvbkRlc2MudGV4dENvbnRlbnQgPSByZWdDZmcuZGVzY3JpcHRpb247XG5cbiAgICB0aGlzLnJlZ2lvblRhZ3MuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgYWRkVGFnID0gKGxhYmVsOiBzdHJpbmcsIGNscyA9ICcnKSA9PiB7XG4gICAgICBjb25zdCBzcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgc3Bhbi5jbGFzc05hbWUgPSBgcmVnaW9uLXRhZyAke2Nsc31gO1xuICAgICAgc3Bhbi50ZXh0Q29udGVudCA9IGxhYmVsO1xuICAgICAgdGhpcy5yZWdpb25UYWdzLmFwcGVuZENoaWxkKHNwYW4pO1xuICAgIH07XG4gICAgaWYgKHJlZ1N0YXRlLmZvcnRyZXNzTGV2ZWwgPiAwKSB7XG4gICAgICBhZGRUYWcoYEZvcnRyZXNzIEx2LiR7cmVnU3RhdGUuZm9ydHJlc3NMZXZlbH1gLCAnZm9ydCcpO1xuICAgIH1cbiAgICBpZiAocmVnU3RhdGUuY3JvcHNEaXZlcnNpZmllZCkge1xuICAgICAgYWRkVGFnKCdEaXZlcnNpZmllZCBDcm9wcycsICdmYXJtJyk7XG4gICAgfSBlbHNlIGlmIChyZWdTdGF0ZS5mYXJtTGV2ZWwgPiAwKSB7XG4gICAgICBhZGRUYWcoYEZhcm0gTHYuJHtyZWdTdGF0ZS5mYXJtTGV2ZWx9YCwgJ2Zhcm0nKTtcbiAgICB9XG4gICAgaWYgKHJlZ1N0YXRlLnBvcnREZWZlbmRlZCkge1xuICAgICAgYWRkVGFnKCdQb3J0IEd1YXJkIEFjdGl2ZScsICdmb3J0Jyk7XG4gICAgfVxuICAgIGlmIChyZWdTdGF0ZS5zdG9ybURhbWFnZWQpIHtcbiAgICAgIGFkZFRhZygnU3Rvcm0gRGFtYWdlZCcsICdzdG9ybScpO1xuICAgIH1cblxuICAgIC8vIENvbnRleHQtc2Vuc2l0aXZlIGFjdGlvbiBidXR0b25zXG4gICAgdGhpcy5hY3Rpb25zR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCB0dXRTdGVwID0gc3RhdGUudHV0b3JpYWxBY3RpdmVcbiAgICAgID8gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXVxuICAgICAgOiBudWxsO1xuXG4gICAgZm9yIChjb25zdCBhY3Rpb25JZCBvZiByZWdDZmcuYXZhaWxhYmxlQWN0aW9ucykge1xuICAgICAgY29uc3QgZGVmID0gQUNUSU9OU1thY3Rpb25JZF07XG4gICAgICBjb25zdCBjaGVjayA9IHRoaXMuZW5naW5lLmNhblBlcmZvcm1BY3Rpb24oc3RhdGUuc2VsZWN0ZWRSZWdpb24sIGFjdGlvbklkKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYWN0aW9uLWJ0bic7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhY2hlY2sub2s7XG4gICAgICBpZiAodHV0U3RlcD8uaGlnaGxpZ2h0QWN0aW9uID09PSBhY3Rpb25JZCAmJiBjaGVjay5vaykge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnaGlnaGxpZ2h0LXB1bHNlJyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGNvc3RUZXh0ID1cbiAgICAgICAgZGVmLnN1cHBsaWVzQ29zdCA+IDBcbiAgICAgICAgICA/IGBcdTI2QTEke2RlZi5hcENvc3R9IFx1MDBCNyBcdUQ4M0NcdURGM0UtJHtkZWYuc3VwcGxpZXNDb3N0fWBcbiAgICAgICAgICA6IGBcdTI2QTEke2RlZi5hcENvc3R9IFx1MDBCNyBGcmVlYDtcblxuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJhY3Rpb24tYnRuLXRpdGxlXCI+JHtkZWYubGFiZWx9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImFjdGlvbi1idG4tbWV0YVwiPiR7Y2hlY2sub2sgPyBgJHtjb3N0VGV4dH0gXHUwMEI3ICR7ZGVmLnNob3J0QmVuZWZpdH1gIDogY2hlY2sucmVhc29ufTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZW5naW5lLnBlcmZvcm1BY3Rpb24oYWN0aW9uSWQsIHN0YXRlLnNlbGVjdGVkUmVnaW9uKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5hY3Rpb25zR3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgVGltZWxpbmUgYnV0dG9uIGxhYmVsXG4gICAgaWYgKHN0YXRlLnBoYXNlSW5kZXggPT09IFBIQVNFUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLmJ0bkFkdmFuY2VQaGFzZS50ZXh0Q29udGVudCA9ICdQcm9jbGFpbSBIYWl0aSAxODA0IFx1MjE5Mic7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG5leHRQID0gUEhBU0VTW3N0YXRlLnBoYXNlSW5kZXggKyAxXTtcbiAgICAgIHRoaXMuYnRuQWR2YW5jZVBoYXNlLnRleHRDb250ZW50ID1cbiAgICAgICAgc3RhdGUuYXAgPT09IDBcbiAgICAgICAgICA/IGBBZHZhbmNlIHRvICR7bmV4dFAueWVhckxhYmVsfSBcdTIxOTJgXG4gICAgICAgICAgOiBgTmV4dCBFcmEgKCR7bmV4dFAuc2hvcnRZZWFyfSkgXHUyMTkyYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldFJlc1ZhbHVlKGVsOiBIVE1MRWxlbWVudCwgdmFsOiBudW1iZXIsIGxvd1RocmVzaG9sZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3BhbiA9IGVsLnF1ZXJ5U2VsZWN0b3IoJy5yZXMtdmFsJyk7XG4gICAgaWYgKHNwYW4pIHNwYW4udGV4dENvbnRlbnQgPSBTdHJpbmcodmFsKTtcbiAgICBpZiAodmFsIDw9IGxvd1RocmVzaG9sZCkgZWwuY2xhc3NMaXN0LmFkZCgnbG93Jyk7XG4gICAgZWxzZSBlbC5jbGFzc0xpc3QucmVtb3ZlKCdsb3cnKTtcbiAgfVxuXG4gIHByaXZhdGUgZm9ybWF0U3RhbmNlKHN0YW5jZTogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RhbmNlLmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpICsgc3RhbmNlLnNsaWNlKDEpO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIGR1cmF0aW9uTXMgPSAzMDAwKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnF1ZXVlTW9kYWwocmVuZGVyRm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RhbE9wZW4pIHtcbiAgICAgIHRoaXMubW9kYWxRdWV1ZS5wdXNoKHJlbmRlckZuKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5tb2RhbE9wZW4gPSB0cnVlO1xuICAgIHJlbmRlckZuKCk7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLm1vZGFsUXVldWUuc2hpZnQoKTtcbiAgICBpZiAobmV4dCkge1xuICAgICAgdGhpcy5lbnF1ZXVlTW9kYWwobmV4dCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93U3lzdGVtR3VpZGVNb2RhbChndWlkZTogU3lzdGVtR3VpZGUpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwc0h0bWwgPSBndWlkZS5zdGVwc1xuICAgICAgLm1hcChcbiAgICAgICAgKHMsIGlkeCkgPT5cbiAgICAgICAgICBgPGxpPjxzcGFuIGNsYXNzPVwic3RlcC1udW1cIj4ke2lkeCArIDF9PC9zcGFuPjxzcGFuPiR7c308L3NwYW4+PC9saT5gXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+JHtndWlkZS5raWNrZXJ9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7Z3VpZGUudGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7Z3VpZGUuaW50cm99PC9wPlxuICAgICAgPG9sIGNsYXNzPVwiZ3VpZGUtc3RlcHNcIj4ke3N0ZXBzSHRtbH08L29sPlxuICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWNhbGxvdXRcIj4ke2d1aWRlLnJlYWxXb3JsZExpbmt9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tbW9kYWwtb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkdvdCBJdCBcdTIwMTQgQ29udGludWU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvcignI2J0bi1tb2RhbC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93SGlzdG9yaWNhbEV2ZW50TW9kYWwoZXZ0OiBIaXN0b3JpY2FsRXZlbnQpOiB2b2lkIHtcbiAgICBjb25zdCB2b2NhYkh0bWwgPVxuICAgICAgZXZ0LnZvY2FiVGVybSAmJiBldnQudm9jYWJEZWZcbiAgICAgICAgPyBgPGRpdiBjbGFzcz1cInZvY2FiLWNhbGxvdXRcIj48c3Ryb25nPktleSBUZXJtIFx1MjAxNCAke2V2dC52b2NhYlRlcm19Ojwvc3Ryb25nPiAke2V2dC52b2NhYkRlZn08L2Rpdj5gXG4gICAgICAgIDogJyc7XG5cbiAgICBjb25zdCBjaG9pY2VzSHRtbCA9IGV2dC5jaG9pY2VzXG4gICAgICAubWFwKFxuICAgICAgICAoYykgPT4gYFxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2hvaWNlLWJ0blwiIGRhdGEtY2hvaWNlLWlkPVwiJHtjLmlkfVwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLXRpdGxlXCI+JHtjLnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZGVzY1wiPiR7Yy5kZXNjcmlwdGlvbn08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWVmZmVjdFwiPiR7Yy5lZmZlY3RTdW1tYXJ5fTwvZGl2PlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXIgd2FybmluZ1wiPkhpc3RvcmljYWwgVHVybmluZyBQb2ludCBcdTAwQjcgJHtldnQueWVhckxhYmVsfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2V2dC50aXRsZX08L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtldnQuc3Rvcnl9PC9wPlxuICAgICAgJHt2b2NhYkh0bWx9XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlcy1saXN0XCI+JHtjaG9pY2VzSHRtbH08L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jaG9pY2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNob2ljZUlkID0gYnRuLmRhdGFzZXQuY2hvaWNlSWQ7XG4gICAgICAgIGlmICghY2hvaWNlSWQpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZWFsJyk7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICB0aGlzLmVuZ2luZS5yZXNvbHZlRXZlbnRDaG9pY2UoZXZ0LmlkLCBjaG9pY2VJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0ZhY3Rpb25Nb2RhbChmYWN0aW9uOiBGYWN0aW9uSWQsIHN0YW5jZTogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbWV0YSA9IEZBQ1RJT05fTUVUQVtmYWN0aW9uXTtcbiAgICB0aGlzLmVucXVldWVNb2RhbCgoKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxMnB4O21hcmdpbi1ib3R0b206MTBweDtcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImJhZGdlLWljb24gJHtmYWN0aW9ufVwiIHN0eWxlPVwid2lkdGg6NDZweDtoZWlnaHQ6NDZweDtcIj48L3NwYW4+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206NHB4O1wiPkRpcGxvbWF0aWMgQmFkZ2U8L2Rpdj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCIgc3R5bGU9XCJtYXJnaW46MDtcIj4ke21ldGEubmFtZX0gXHUyMDE0ICR7dGhpcy5mb3JtYXRTdGFuY2Uoc3RhbmNlKX08L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHttZXRhLnJvbGV9PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidm9jYWItY2FsbG91dFwiPlxuICAgICAgICAgIDxzdHJvbmc+VGlwOjwvc3Ryb25nPiBTZW5kIGEgRGlwbG9tYXRpYyBFbnZveSBmcm9tIFBvcnQgQ2l0aWVzIG9yIHRoZSBOb3J0aGVybiBQbGFpbiB0byBpbXByb3ZlIHJlbGF0aW9ucyB3aXRoIGhvc3RpbGUgb3IgbmV1dHJhbCBwb3dlcnMuXG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1tb2RhbC1jbG9zZVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvcignI2J0bi1tb2RhbC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2xvc3NhcnlNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtc0h0bWwgPSBHTE9TU0FSWV9FTlRSSUVTLm1hcChcbiAgICAgIChnKSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7Zy50ZXJtfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtnLmRlZmluaXRpb259PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1yZWFsd29ybGRcIj4ke2cucmVhbFdvcmxkfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYFxuICAgICkuam9pbignJyk7XG5cbiAgICB0aGlzLmVucXVldWVNb2RhbCgoKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5LXHUyMDEzMTIgV29ybGQgSGlzdG9yeSBSZWZlcmVuY2U8L2Rpdj5cbiAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5HbG9zc2FyeSAmIFN0cmF0ZWd5IEd1aWRlPC9oMj5cbiAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgICAgUGxhaW4tbGFuZ3VhZ2UgZGVmaW5pdGlvbnMgb2Yga2V5IGhpc3RvcmljYWwgdGVybXMgYW5kIGhvdyB0aGV5IGNvbm5lY3QgdG8gcmVhbC13b3JsZCBzeXN0ZW1zLlxuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1saXN0XCI+JHtpdGVtc0h0bWx9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWdsb3NzYXJ5LWNsb3NlXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5CYWNrIHRvIE1hcDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjYnRuLWdsb3NzYXJ5LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dWaWN0b3J5TW9kYWwoc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGRlY2lzaW9uc0h0bWwgPSBzdGF0ZS5kZWNpc2lvbnNcbiAgICAgIC5tYXAoXG4gICAgICAgIChkKSA9PlxuICAgICAgICAgIGA8bGk+PHNwYW4gY2xhc3M9XCJzdGVwLW51bVwiPlx1MjYwNTwvc3Bhbj48c3Bhbj48c3Ryb25nPiR7ZC55ZWFyfSBcdTIwMTQgJHtkLmV2ZW50VGl0bGV9Ojwvc3Ryb25nPiAke2QuY2hvaWNlVGl0bGV9PC9zcGFuPjwvbGk+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlciBzdWNjZXNzXCI+SmFudWFyeSAxLCAxODA0IFx1MDBCNyBTb3ZlcmVpZ250eSBBY2hpZXZlZDwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5JbmRlcGVuZGVudCBIYWl0aSBQcm9jbGFpbWVkITwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgQWdhaW5zdCB0aHJlZSBFdXJvcGVhbiBlbXBpcmVzLCB0cm9waWNhbCBzdG9ybXMsIGFuZCBpbnRlcm5hdGlvbmFsIGVtYmFyZ29lcywgeW91IGd1aWRlZFxuICAgICAgICBTYWludC1Eb21pbmd1ZSB0byBiZWNvbWUgaW5kZXBlbmRlbnQgSGFpdGlcdTIwMTR0aGUgd29ybGQncyBmaXJzdCBmcmVlIEJsYWNrIHJlcHVibGljIGFuZCB0aGUgb25seVxuICAgICAgICBuYXRpb24gZm91bmRlZCBieSBhIHN1Y2Nlc3NmdWwgcmV2b2x1dGlvbiBvZiBlbnNsYXZlZCBwZW9wbGUgaG9sZGluZyB0aGUgd29ybGQgdG8gVW5pdmVyc2FsIFJpZ2h0cy5cbiAgICAgIDwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRzXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC12YWxcIj4ke3N0YXRlLnNjb3JlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtbGJsXCI+Q2hyb25pY2xlIFNjb3JlPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtdmFsXCI+JHtzdGF0ZS5yZXNvdXJjZXMubW9yYWxlfSU8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWxibFwiPkZpbmFsIE1vcmFsZTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LXZhbFwiPiR7c3RhdGUuc3Rvcm1zU3Vydml2ZWR9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC1sYmxcIj5TdG9ybXMgV2VhdGhlcmVkPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtdmFsXCI+JHtzdGF0ZS5pbnZhc2lvbnNSZXBlbGxlZH08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWxibFwiPkludmFzaW9ucyBSZXBlbGxlZDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPG9sIGNsYXNzPVwiZ3VpZGUtc3RlcHNcIj4ke2RlY2lzaW9uc0h0bWx9PC9vbD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi12aWN0b3J5LXJlcGxheVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+UGxheSBDaHJvbmljbGUgQWdhaW48L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjYnRuLXZpY3RvcnktcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZWFsJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuZW5naW5lLnN0YXJ0TmV3R2FtZSh0cnVlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0RlZmVhdE1vZGFsKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBwaGFzZSA9IFBIQVNFU1tNYXRoLm1pbihzdGF0ZS5waGFzZUluZGV4LCBQSEFTRVMubGVuZ3RoIC0gMSldO1xuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXIgd2FybmluZ1wiPkNocm9uaWNsZSBTZXRiYWNrIFx1MDBCNyAke3BoYXNlLnllYXJMYWJlbH08L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+VGhlIE1vdmVtZW50IEZhbHRlcmVkPC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7c3RhdGUubG9zc1JlYXNvbn08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwidm9jYWItY2FsbG91dFwiPlxuICAgICAgICA8c3Ryb25nPlN0cmF0ZWd5IFRpcDo8L3N0cm9uZz4gVXBncmFkZSBNb3VudGFpbiBGb3J0cmVzc2VzIGluIENlbnRyYWwgTW91bnRhaW5zIGZvciBoaWdoIERlZmVuc2UsXG4gICAgICAgIGFuZCBEaXZlcnNpZnkgQ3JvcHMgaW4gSGlkZGVuIElubGFuZCBWYWxsZXlzIHRvIHByb3RlY3QgU3VwcGxpZXMgZnJvbSBUcm9waWNhbCBTdG9ybXMgYW5kIEVtYmFyZ29lcy5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXJldHJ5LXBoYXNlXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5UcnkgQWdhaW4gKCR7cGhhc2UueWVhckxhYmVsfSk8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1yZXN0YXJ0LWFsbFwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5SZXN0YXJ0IGZyb20gMTc5MTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3IoJyNidG4tcmV0cnktcGhhc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuZW5naW5lLnJldHJ5Q3VycmVudFBoYXNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjYnRuLXJlc3RhcnQtYWxsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmVuZ2luZS5zdGFydE5ld0dhbWUoZmFsc2UpO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxHQUFHLFFBQVE7QUFFM0QsZUFBTztBQUFBLE1BQ1Q7QUFTQSxlQUFTLFdBQVcsU0FBUyxLQUFLO0FBQ2hDLFlBQUksRUFBRSxRQUFRLGlCQUFpQixFQUFHLFNBQVEsVUFBVSxJQUFJLE9BQU87QUFBQSxZQUMxRCxRQUFPLFFBQVEsUUFBUSxHQUFHO0FBQUEsTUFDakM7QUFTQSxlQUFTQSxnQkFBZTtBQUN0QixhQUFLLFVBQVUsSUFBSSxPQUFPO0FBQzFCLGFBQUssZUFBZTtBQUFBLE1BQ3RCO0FBU0EsTUFBQUEsY0FBYSxVQUFVLGFBQWEsU0FBUyxhQUFhO0FBQ3hELFlBQUksUUFBUSxDQUFDLEdBQ1QsUUFDQTtBQUVKLFlBQUksS0FBSyxpQkFBaUIsRUFBRyxRQUFPO0FBRXBDLGFBQUssUUFBUyxTQUFTLEtBQUssU0FBVTtBQUNwQyxjQUFJLElBQUksS0FBSyxRQUFRLElBQUksRUFBRyxPQUFNLEtBQUssU0FBUyxLQUFLLE1BQU0sQ0FBQyxJQUFJLElBQUk7QUFBQSxRQUN0RTtBQUVBLFlBQUksT0FBTyx1QkFBdUI7QUFDaEMsaUJBQU8sTUFBTSxPQUFPLE9BQU8sc0JBQXNCLE1BQU0sQ0FBQztBQUFBLFFBQzFEO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFTQSxNQUFBQSxjQUFhLFVBQVUsWUFBWSxTQUFTLFVBQVUsT0FBTztBQUMzRCxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVEsT0FDaEMsV0FBVyxLQUFLLFFBQVEsR0FBRztBQUUvQixZQUFJLENBQUMsU0FBVSxRQUFPLENBQUM7QUFDdkIsWUFBSSxTQUFTLEdBQUksUUFBTyxDQUFDLFNBQVMsRUFBRTtBQUVwQyxpQkFBUyxJQUFJLEdBQUcsSUFBSSxTQUFTLFFBQVEsS0FBSyxJQUFJLE1BQU0sQ0FBQyxHQUFHLElBQUksR0FBRyxLQUFLO0FBQ2xFLGFBQUcsQ0FBQyxJQUFJLFNBQVMsQ0FBQyxFQUFFO0FBQUEsUUFDdEI7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxnQkFBZ0IsU0FBUyxjQUFjLE9BQU87QUFDbkUsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRLE9BQ2hDLFlBQVksS0FBSyxRQUFRLEdBQUc7QUFFaEMsWUFBSSxDQUFDLFVBQVcsUUFBTztBQUN2QixZQUFJLFVBQVUsR0FBSSxRQUFPO0FBQ3pCLGVBQU8sVUFBVTtBQUFBLE1BQ25CO0FBU0EsTUFBQUEsY0FBYSxVQUFVLE9BQU8sU0FBUyxLQUFLLE9BQU8sSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJO0FBQ3JFLFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsS0FBSyxRQUFRLEdBQUcsRUFBRyxRQUFPO0FBRS9CLFlBQUksWUFBWSxLQUFLLFFBQVEsR0FBRyxHQUM1QixNQUFNLFVBQVUsUUFDaEIsTUFDQTtBQUVKLFlBQUksVUFBVSxJQUFJO0FBQ2hCLGNBQUksVUFBVSxLQUFNLE1BQUssZUFBZSxPQUFPLFVBQVUsSUFBSSxRQUFXLElBQUk7QUFFNUUsa0JBQVEsS0FBSztBQUFBLFlBQ1gsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsT0FBTyxHQUFHO0FBQUEsWUFDckQsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxFQUFFLEdBQUc7QUFBQSxZQUN6RCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDN0QsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDakUsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUNyRSxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUEsVUFDM0U7QUFFQSxlQUFLLElBQUksR0FBRyxPQUFPLElBQUksTUFBTSxNQUFLLENBQUMsR0FBRyxJQUFJLEtBQUssS0FBSztBQUNsRCxpQkFBSyxJQUFJLENBQUMsSUFBSSxVQUFVLENBQUM7QUFBQSxVQUMzQjtBQUVBLG9CQUFVLEdBQUcsTUFBTSxVQUFVLFNBQVMsSUFBSTtBQUFBLFFBQzVDLE9BQU87QUFDTCxjQUFJLFNBQVMsVUFBVSxRQUNuQjtBQUVKLGVBQUssSUFBSSxHQUFHLElBQUksUUFBUSxLQUFLO0FBQzNCLGdCQUFJLFVBQVUsQ0FBQyxFQUFFLEtBQU0sTUFBSyxlQUFlLE9BQU8sVUFBVSxDQUFDLEVBQUUsSUFBSSxRQUFXLElBQUk7QUFFbEYsb0JBQVEsS0FBSztBQUFBLGNBQ1gsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsT0FBTztBQUFHO0FBQUEsY0FDcEQsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBQUc7QUFBQSxjQUN4RCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUksRUFBRTtBQUFHO0FBQUEsY0FDNUQsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxJQUFJLElBQUksRUFBRTtBQUFHO0FBQUEsY0FDaEU7QUFDRSxvQkFBSSxDQUFDLEtBQU0sTUFBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLE1BQU0sTUFBSyxDQUFDLEdBQUcsSUFBSSxLQUFLLEtBQUs7QUFDN0QsdUJBQUssSUFBSSxDQUFDLElBQUksVUFBVSxDQUFDO0FBQUEsZ0JBQzNCO0FBRUEsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsTUFBTSxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUk7QUFBQSxZQUNwRDtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFXQSxNQUFBQSxjQUFhLFVBQVUsS0FBSyxTQUFTLEdBQUcsT0FBTyxJQUFJLFNBQVM7QUFDMUQsZUFBTyxZQUFZLE1BQU0sT0FBTyxJQUFJLFNBQVMsS0FBSztBQUFBLE1BQ3BEO0FBV0EsTUFBQUEsY0FBYSxVQUFVLE9BQU8sU0FBUyxLQUFLLE9BQU8sSUFBSSxTQUFTO0FBQzlELGVBQU8sWUFBWSxNQUFNLE9BQU8sSUFBSSxTQUFTLElBQUk7QUFBQSxNQUNuRDtBQVlBLE1BQUFBLGNBQWEsVUFBVSxpQkFBaUIsU0FBUyxlQUFlLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDeEYsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxLQUFLLFFBQVEsR0FBRyxFQUFHLFFBQU87QUFDL0IsWUFBSSxDQUFDLElBQUk7QUFDUCxxQkFBVyxNQUFNLEdBQUc7QUFDcEIsaUJBQU87QUFBQSxRQUNUO0FBRUEsWUFBSSxZQUFZLEtBQUssUUFBUSxHQUFHO0FBRWhDLFlBQUksVUFBVSxJQUFJO0FBQ2hCLGNBQ0UsVUFBVSxPQUFPLE9BQ2hCLENBQUMsUUFBUSxVQUFVLFVBQ25CLENBQUMsV0FBVyxVQUFVLFlBQVksVUFDbkM7QUFDQSx1QkFBVyxNQUFNLEdBQUc7QUFBQSxVQUN0QjtBQUFBLFFBQ0YsT0FBTztBQUNMLG1CQUFTLElBQUksR0FBRyxTQUFTLENBQUMsR0FBRyxTQUFTLFVBQVUsUUFBUSxJQUFJLFFBQVEsS0FBSztBQUN2RSxnQkFDRSxVQUFVLENBQUMsRUFBRSxPQUFPLE1BQ25CLFFBQVEsQ0FBQyxVQUFVLENBQUMsRUFBRSxRQUN0QixXQUFXLFVBQVUsQ0FBQyxFQUFFLFlBQVksU0FDckM7QUFDQSxxQkFBTyxLQUFLLFVBQVUsQ0FBQyxDQUFDO0FBQUEsWUFDMUI7QUFBQSxVQUNGO0FBS0EsY0FBSSxPQUFPLE9BQVEsTUFBSyxRQUFRLEdBQUcsSUFBSSxPQUFPLFdBQVcsSUFBSSxPQUFPLENBQUMsSUFBSTtBQUFBLGNBQ3BFLFlBQVcsTUFBTSxHQUFHO0FBQUEsUUFDM0I7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxxQkFBcUIsU0FBUyxtQkFBbUIsT0FBTztBQUM3RSxZQUFJO0FBRUosWUFBSSxPQUFPO0FBQ1QsZ0JBQU0sU0FBUyxTQUFTLFFBQVE7QUFDaEMsY0FBSSxLQUFLLFFBQVEsR0FBRyxFQUFHLFlBQVcsTUFBTSxHQUFHO0FBQUEsUUFDN0MsT0FBTztBQUNMLGVBQUssVUFBVSxJQUFJLE9BQU87QUFDMUIsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQUtBLE1BQUFBLGNBQWEsVUFBVSxNQUFNQSxjQUFhLFVBQVU7QUFDcEQsTUFBQUEsY0FBYSxVQUFVLGNBQWNBLGNBQWEsVUFBVTtBQUs1RCxNQUFBQSxjQUFhLFdBQVc7QUFLeEIsTUFBQUEsY0FBYSxlQUFlQTtBQUs1QixVQUFJLGdCQUFnQixPQUFPLFFBQVE7QUFDakMsZUFBTyxVQUFVQTtBQUFBLE1BQ25CO0FBQUE7QUFBQTs7O0FDL1VBLE1BQUFDLGlCQUFtQjs7O0FDYVosTUFBTSxlQUdUO0FBQUEsSUFDRixRQUFRO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0EsT0FBTztBQUFBLE1BQ0wsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQSxhQUFhO0FBQUEsTUFDWCxNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFVBQTBDO0FBQUEsSUFDckQsZ0JBQWdCO0FBQUEsTUFDZCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixrQkFBa0IsQ0FBQyxnQkFBZ0Isb0JBQW9CLGFBQWE7QUFBQSxNQUNwRSxlQUFlO0FBQUEsSUFDakI7QUFBQSxJQUNBLG1CQUFtQjtBQUFBLE1BQ2pCLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGFBQ0U7QUFBQSxNQUNGLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLGtCQUFrQixDQUFDLG9CQUFvQixnQkFBZ0Isa0JBQWtCO0FBQUEsTUFDekUsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQSxnQkFBZ0I7QUFBQSxNQUNkLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGFBQ0U7QUFBQSxNQUNGLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLGtCQUFrQixDQUFDLG9CQUFvQixtQkFBbUIsa0JBQWtCO0FBQUEsTUFDNUUsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQSxhQUFhO0FBQUEsTUFDWCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixrQkFBa0IsQ0FBQyxlQUFlLG9CQUFvQixjQUFjO0FBQUEsTUFDcEUsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQSxnQkFBZ0I7QUFBQSxNQUNkLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGFBQ0U7QUFBQSxNQUNGLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLGtCQUFrQixDQUFDLG9CQUFvQixtQkFBbUIsYUFBYTtBQUFBLE1BQ3ZFLGVBQWU7QUFBQSxJQUNqQjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGVBQTJCO0FBQUEsSUFDdEM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsRUFDRjtBQUVPLE1BQU0sVUFBNkM7QUFBQSxJQUN4RCxrQkFBa0I7QUFBQSxNQUNoQixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxjQUFjO0FBQUEsTUFDZCxRQUFRO0FBQUEsTUFDUixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBLGtCQUFrQjtBQUFBLE1BQ2hCLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGNBQWM7QUFBQSxNQUNkLFFBQVE7QUFBQSxNQUNSLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0EsaUJBQWlCO0FBQUEsTUFDZixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxjQUFjO0FBQUEsTUFDZCxRQUFRO0FBQUEsTUFDUixjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBLGtCQUFrQjtBQUFBLE1BQ2hCLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGNBQWM7QUFBQSxNQUNkLFFBQVE7QUFBQSxNQUNSLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0EsYUFBYTtBQUFBLE1BQ1gsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsUUFBUTtBQUFBLE1BQ1IsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQSxjQUFjO0FBQUEsTUFDWixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxjQUFjO0FBQUEsTUFDZCxRQUFRO0FBQUEsTUFDUixjQUFjO0FBQUEsSUFDaEI7QUFBQSxFQUNGO0FBRU8sTUFBTSxTQUF3QjtBQUFBLElBQ25DO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxTQUNFO0FBQUEsTUFDRixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixrQkFBa0I7QUFBQSxNQUNsQixlQUFlO0FBQUEsSUFDakI7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxTQUNFO0FBQUEsTUFDRixlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixrQkFBa0I7QUFBQSxNQUNsQixlQUFlO0FBQUEsSUFDakI7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxTQUNFO0FBQUEsTUFDRixlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixrQkFBa0I7QUFBQSxNQUNsQixlQUFlO0FBQUEsSUFDakI7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxTQUNFO0FBQUEsTUFDRixlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixrQkFBa0I7QUFBQSxNQUNsQixlQUFlO0FBQUEsSUFDakI7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxTQUNFO0FBQUEsTUFDRixlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixrQkFBa0I7QUFBQSxNQUNsQixlQUFlO0FBQUEsSUFDakI7QUFBQSxFQUNGO0FBRU8sTUFBTSxnQkFBd0Q7QUFBQSxJQUNuRSxXQUFXO0FBQUEsTUFDVCxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxPQUNFO0FBQUEsTUFDRixPQUFPO0FBQUEsUUFDTDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLE1BQ0EsZUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE9BQ0U7QUFBQSxNQUNGLE9BQU87QUFBQSxRQUNMO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxlQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsZ0JBQWdCO0FBQUEsTUFDZCxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxPQUNFO0FBQUEsTUFDRixPQUFPO0FBQUEsUUFDTDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLE1BQ0EsZUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE9BQ0U7QUFBQSxNQUNGLE9BQU87QUFBQSxRQUNMO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxlQUNFO0FBQUEsSUFDSjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLG9CQUF1QztBQUFBLElBQ2xEO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxPQUNFO0FBQUEsTUFDRixXQUFXO0FBQUEsTUFDWCxVQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsUUFDUDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsYUFDRTtBQUFBLFVBQ0YsZUFBZTtBQUFBLFVBQ2YsT0FBTyxDQUFDLFVBQVU7QUFDaEIsa0JBQU0sVUFBVSxVQUFVLEtBQUssSUFBSSxLQUFLLE1BQU0sVUFBVSxVQUFVLEVBQUU7QUFDcEUsa0JBQU0sVUFBVSxXQUFXLEtBQUssSUFBSSxLQUFLLE1BQU0sVUFBVSxXQUFXLEVBQUU7QUFDdEUsa0JBQU0sVUFBVSxTQUFTLEtBQUssSUFBSSxLQUFLLE1BQU0sVUFBVSxTQUFTLENBQUM7QUFDakUsa0JBQU0sUUFBUSxrQkFBa0IsZ0JBQWdCLEtBQUs7QUFBQSxjQUNuRDtBQUFBLGNBQ0EsTUFBTSxRQUFRLGtCQUFrQjtBQUFBLFlBQ2xDO0FBQ0EsbUJBQU87QUFBQSxVQUNUO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLGFBQ0U7QUFBQSxVQUNGLGVBQWU7QUFBQSxVQUNmLE9BQU8sQ0FBQyxVQUFVO0FBQ2hCLGtCQUFNLFVBQVUsU0FBUyxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsU0FBUyxFQUFFO0FBQ2xFLGtCQUFNLFVBQVUsWUFBWSxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsWUFBWSxFQUFFO0FBQ3hFLG1CQUFPO0FBQUEsVUFDVDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE9BQ0U7QUFBQSxNQUNGLFdBQVc7QUFBQSxNQUNYLFVBQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxhQUNFO0FBQUEsVUFDRixlQUFlO0FBQUEsVUFDZixPQUFPLENBQUMsVUFBVTtBQUNoQixrQkFBTSxVQUFVLFNBQVM7QUFDekIsa0JBQU0sVUFBVSxRQUFRO0FBQ3hCLGtCQUFNLFVBQVUsU0FBUyxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsU0FBUyxFQUFFO0FBQ2xFLGtCQUFNLFVBQVUsWUFBWSxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsWUFBWSxFQUFFO0FBQ3hFLG1CQUFPO0FBQUEsVUFDVDtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxhQUNFO0FBQUEsVUFDRixlQUFlO0FBQUEsVUFDZixPQUFPLENBQUMsVUFBVTtBQUNoQixrQkFBTSxVQUFVLFNBQVM7QUFDekIsa0JBQU0sVUFBVSxVQUFVLEtBQUssSUFBSSxLQUFLLE1BQU0sVUFBVSxVQUFVLEVBQUU7QUFDcEUsa0JBQU0sVUFBVSxXQUFXLEtBQUssSUFBSSxLQUFLLE1BQU0sVUFBVSxXQUFXLEVBQUU7QUFDdEUsbUJBQU87QUFBQSxVQUNUO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsT0FDRTtBQUFBLE1BQ0YsV0FBVztBQUFBLE1BQ1gsVUFDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLGFBQ0U7QUFBQSxVQUNGLGVBQWU7QUFBQSxVQUNmLE9BQU8sQ0FBQyxVQUFVO0FBQ2hCLGtCQUFNLFFBQVEsZUFBZSxtQkFBbUI7QUFDaEQsa0JBQU0sUUFBUSxlQUFlLFlBQVksS0FBSztBQUFBLGNBQzVDO0FBQUEsY0FDQSxNQUFNLFFBQVEsZUFBZTtBQUFBLFlBQy9CO0FBQ0Esa0JBQU0sVUFBVSxXQUFXLEtBQUssSUFBSSxLQUFLLE1BQU0sVUFBVSxXQUFXLEVBQUU7QUFDdEUsa0JBQU0sVUFBVSxTQUFTLEtBQUssSUFBSSxLQUFLLE1BQU0sVUFBVSxTQUFTLEVBQUU7QUFDbEUsbUJBQU87QUFBQSxVQUNUO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLGFBQ0U7QUFBQSxVQUNGLGVBQWU7QUFBQSxVQUNmLE9BQU8sQ0FBQyxVQUFVO0FBQ2hCLGtCQUFNLFVBQVUsVUFBVTtBQUMxQixrQkFBTSxVQUFVLFlBQVksS0FBSyxJQUFJLEtBQUssTUFBTSxVQUFVLFlBQVksRUFBRTtBQUN4RSxrQkFBTSxVQUFVLFdBQVcsS0FBSyxJQUFJLEtBQUssTUFBTSxVQUFVLFdBQVcsRUFBRTtBQUN0RSxtQkFBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxPQUNFO0FBQUEsTUFDRixXQUFXO0FBQUEsTUFDWCxVQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsUUFDUDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsYUFDRTtBQUFBLFVBQ0YsZUFBZTtBQUFBLFVBQ2YsT0FBTyxDQUFDLFVBQVU7QUFDaEIsa0JBQU0sVUFBVSxTQUFTO0FBQ3pCLGtCQUFNLFVBQVUsVUFBVSxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsVUFBVSxFQUFFO0FBQ3BFLGtCQUFNLFVBQVUsU0FBUyxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsU0FBUyxFQUFFO0FBQ2xFLGtCQUFNLFFBQVEsa0JBQWtCLGdCQUFnQixLQUFLO0FBQUEsY0FDbkQ7QUFBQSxjQUNBLE1BQU0sUUFBUSxrQkFBa0IsZ0JBQWdCO0FBQUEsWUFDbEQ7QUFDQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsYUFDRTtBQUFBLFVBQ0YsZUFBZTtBQUFBLFVBQ2YsT0FBTyxDQUFDLFVBQVU7QUFDaEIsa0JBQU0sVUFBVSxTQUFTO0FBQ3pCLGtCQUFNLFVBQVUsU0FBUyxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsU0FBUyxFQUFFO0FBQ2xFLGtCQUFNLFVBQVUsVUFBVSxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsVUFBVSxFQUFFO0FBQ3BFLG1CQUFPO0FBQUEsVUFDVDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE9BQ0U7QUFBQSxNQUNGLFdBQVc7QUFBQSxNQUNYLFVBQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxhQUNFO0FBQUEsVUFDRixlQUFlO0FBQUEsVUFDZixPQUFPLENBQUMsVUFBVTtBQUNoQixrQkFBTSxVQUFVLFdBQVcsS0FBSyxJQUFJLEtBQUssTUFBTSxVQUFVLFdBQVcsRUFBRTtBQUN0RSxrQkFBTSxVQUFVLFNBQVMsS0FBSyxJQUFJLEtBQUssTUFBTSxVQUFVLFNBQVMsRUFBRTtBQUNsRSxrQkFBTSxVQUFVLGNBQWM7QUFDOUIsbUJBQU87QUFBQSxVQUNUO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLGFBQ0U7QUFBQSxVQUNGLGVBQWU7QUFBQSxVQUNmLE9BQU8sQ0FBQyxVQUFVO0FBQ2hCLGtCQUFNLFVBQVUsVUFBVSxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsVUFBVSxFQUFFO0FBQ3BFLGtCQUFNLFVBQVUsWUFBWSxLQUFLLElBQUksS0FBSyxNQUFNLFVBQVUsWUFBWSxFQUFFO0FBQ3hFLGtCQUFNLFVBQVUsY0FBYztBQUM5QixtQkFBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxpQkFBaUM7QUFBQSxJQUM1QztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFDRTtBQUFBLE1BQ0YsV0FBVztBQUFBLE1BQ1gsVUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUNFO0FBQUEsTUFDRixXQUFXO0FBQUEsTUFDWCxVQUNFO0FBQUEsTUFDRixpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQ0U7QUFBQSxNQUNGLFdBQVc7QUFBQSxNQUNYLFVBQ0U7QUFBQSxNQUNGLGlCQUFpQjtBQUFBLE1BQ2pCLGlCQUFpQjtBQUFBLElBQ25CO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFDRTtBQUFBLE1BQ0YsV0FBVztBQUFBLE1BQ1gsVUFDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBRU8sTUFBTSxtQkFBb0M7QUFBQSxJQUMvQztBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixZQUNFO0FBQUEsTUFDRixXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixZQUNFO0FBQUEsTUFDRixXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixZQUNFO0FBQUEsTUFDRixXQUFXO0FBQUEsSUFDYjtBQUFBLEVBQ0Y7OztBQzNrQkEsc0JBQW1CO0FBcUJaLE1BQU0sV0FBTixjQUF1QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUNqQztBQUFBLElBQ0E7QUFBQSxJQUNBLFlBQVksRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxJQUMxQyxPQUFPLG9CQUFJLElBQStCO0FBQUEsSUFDMUMsU0FBdUMsQ0FBQztBQUFBLElBQ3hDLGNBQStFLENBQUM7QUFBQSxJQUNoRjtBQUFBLElBQ0E7QUFBQSxJQUNBLFVBQVU7QUFBQTtBQUFBLElBR1Y7QUFBQSxJQUVSLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxXQUFXLENBQUM7QUFBQSxJQUMzQjtBQUFBLElBRU8sS0FBSyxNQUFvQztBQUM5QyxXQUFLLFNBQVMsS0FBSztBQUNuQixXQUFLLEtBQUssTUFBTTtBQUNoQixXQUFLLFNBQVMsQ0FBQztBQUNmLFdBQUssY0FBYyxDQUFDO0FBQ3BCLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixVQUFJLENBQUMsS0FBSyxTQUFTLE9BQU8sUUFBUSxHQUFHO0FBQ25DLGFBQUssS0FBSyxNQUFNLFVBQVUsMkNBQTJDO0FBQUEsTUFDdkU7QUFDQSxVQUFJLENBQUMsS0FBSyxTQUFTLE9BQU8saUJBQWlCLEdBQUc7QUFDNUMsYUFBSyxLQUFLO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxVQUNBLEVBQUUsWUFBWSxLQUFLLGFBQWEsSUFBSTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUNBLFVBQUksQ0FBQyxLQUFLLFNBQVMsT0FBTyxvQkFBb0IsR0FBRztBQUMvQyxhQUFLLEtBQUs7QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFVBQ0EsRUFBRSxZQUFZLEtBQUssYUFBYSxJQUFJO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQ0EsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLGFBQWEsR0FBRztBQUN4QyxhQUFLLEtBQUssTUFBTSxlQUFlLGdDQUFnQztBQUFBLE1BQ2pFO0FBQ0EsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLG1CQUFtQixHQUFHO0FBQzlDLGFBQUssS0FBSztBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsVUFDQSxFQUFFLFlBQVksS0FBSyxhQUFhLElBQUk7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFDQSxVQUFJLENBQUMsS0FBSyxTQUFTLE9BQU8saUJBQWlCLEdBQUc7QUFDNUMsYUFBSyxLQUFLO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxVQUNBLEVBQUUsWUFBWSxLQUFLLGFBQWEsSUFBSTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxRQUFRLEtBQUssbUJBQW1CLFNBQVM7QUFHOUMsV0FBSyxXQUFXLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxRQUFRLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLENBQUM7QUFHN0UsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsY0FBTSxNQUFNLEtBQUssSUFDZCxPQUFPLEdBQUcsR0FBRyxNQUFPLElBQUksR0FBSSxVQUFVLElBQUksRUFDMUMsU0FBUyxDQUFDO0FBQ2IsYUFBSyxZQUFZLEtBQUs7QUFBQSxVQUNwQixLQUFLO0FBQUEsVUFDTCxPQUFPLElBQUk7QUFBQSxVQUNYLE9BQU8sTUFBTyxJQUFJLElBQUs7QUFBQSxRQUN6QixDQUFDO0FBQUEsTUFDSDtBQUdBLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sUUFBUSxLQUFLLElBQ2hCO0FBQUEsVUFDRSxJQUFJLE1BQU87QUFBQSxVQUNaLE1BQU0sSUFBSTtBQUFBLFVBQ1YsTUFBTyxJQUFJLElBQUs7QUFBQSxVQUNoQixLQUFNLElBQUksSUFBSztBQUFBLFVBQ2Y7QUFBQSxVQUNBO0FBQUEsUUFDRixFQUNDLFNBQVMsQ0FBQztBQUNiLGFBQUssT0FBTyxLQUFLLEtBQUs7QUFBQSxNQUN4QjtBQUdBLGlCQUFXLE1BQU0sY0FBYztBQUM3QixhQUFLLGdCQUFnQixFQUFFO0FBQUEsTUFDekI7QUFHQSxXQUFLLGNBQWMsS0FBSyxJQUNyQixPQUFPLEdBQUcsR0FBRyxtQkFBbUIsQ0FBQyxFQUNqQyxTQUFTLEVBQUUsRUFDWCxXQUFXLEtBQUs7QUFFbkIsV0FBSyxjQUFjLEtBQUssSUFDckIsT0FBTyxHQUFHLEdBQUcsbUJBQW1CLENBQUMsRUFDakMsU0FBUyxFQUFFLEVBQ1gsV0FBVyxLQUFLO0FBR25CLFlBQU0sZ0JBQWdCLE1BQU0sS0FBSyxrQkFBa0I7QUFDbkQsWUFBTSxpQkFBaUIsQ0FBQyxZQUN0QixLQUFLLG1CQUFtQixPQUFPO0FBQ2pDLFlBQU0sV0FBVyxDQUFDLFlBQTJCLEtBQUssY0FBYyxPQUFPO0FBRXZFLFdBQUssT0FBTyxHQUFHLGdCQUFnQixhQUFhO0FBQzVDLFdBQUssT0FBTyxHQUFHLGlCQUFpQixjQUFjO0FBQzlDLFdBQUssT0FBTyxHQUFHLFVBQVUsUUFBUTtBQUdqQyxZQUFNLFdBQVcsTUFBTSxLQUFLLGFBQWE7QUFDekMsV0FBSyxNQUFNLEdBQUcsVUFBVSxRQUFRO0FBQ2hDLFdBQUssY0FBYyxNQUFNO0FBQ3ZCLGFBQUssTUFBTSxJQUFJLFVBQVUsUUFBUTtBQUNqQyxhQUFLLE9BQU8sSUFBSSxnQkFBZ0IsYUFBYTtBQUM3QyxhQUFLLE9BQU8sSUFBSSxpQkFBaUIsY0FBYztBQUMvQyxhQUFLLE9BQU8sSUFBSSxVQUFVLFFBQVE7QUFBQSxNQUNwQztBQUVBLFdBQUssT0FBTyxLQUFLLFlBQVksTUFBTTtBQUNqQyxhQUFLLGNBQWM7QUFBQSxNQUNyQixDQUFDO0FBRUQsV0FBSyxhQUFhO0FBQ2xCLFdBQUssa0JBQWtCO0FBQUEsSUFDekI7QUFBQSxJQUVRLGdCQUFnQixJQUFvQjtBQUMxQyxZQUFNLE1BQU0sUUFBUSxFQUFFO0FBQ3RCLFlBQU0sWUFBWSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFFdEQsWUFBTSxPQUFPLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxJQUFJLFVBQVUsSUFBSTtBQUNyRCxXQUFLLGVBQWUsR0FBRyxVQUFVLElBQUk7QUFFckMsWUFBTSxZQUFZLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxJQUFJLFNBQVUsSUFBSTtBQUMxRCxnQkFBVSxlQUFlLEtBQUssVUFBVSxJQUFJO0FBRTVDLFVBQUksYUFBYTtBQUNqQixVQUFJLGFBQWE7QUFDakIsVUFBSSxZQUFZO0FBRWhCLFVBQUksSUFBSSxnQkFBZ0IsWUFBWTtBQUNsQyxxQkFBYTtBQUNiLHFCQUFhO0FBQ2Isb0JBQVk7QUFBQSxNQUNkLFdBQVcsSUFBSSxnQkFBZ0IsWUFBWSxJQUFJLGdCQUFnQixTQUFTO0FBQ3RFLHFCQUFhO0FBQ2IscUJBQWE7QUFDYixvQkFBWTtBQUFBLE1BQ2QsV0FBVyxJQUFJLGdCQUFnQixTQUFTO0FBQ3RDLHFCQUFhO0FBQ2IscUJBQWE7QUFDYixvQkFBWTtBQUFBLE1BQ2Q7QUFFQSxZQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sR0FBRyxJQUFJLFlBQVksVUFBVSxFQUFFLFNBQVMsU0FBUztBQUU5RSxZQUFNLGVBQWUsS0FBSyxJQUN2QixPQUFPLElBQUksS0FBSyxxQkFBcUIsQ0FBQyxFQUN0QyxTQUFTLElBQUk7QUFFaEIsWUFBTSxVQUFVLEtBQUssSUFDbEIsVUFBVSxHQUFHLElBQUksS0FBSyxJQUFJLFVBQVUsSUFBSSxFQUN4QyxlQUFlLEtBQUssVUFBVSxDQUFDO0FBRWxDLFlBQU0sWUFBWSxLQUFLLElBQ3BCLEtBQUssR0FBRyxJQUFJLElBQUksTUFBTTtBQUFBLFFBQ3JCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEtBQUssR0FBRztBQUdyQixjQUFRLFFBQVEsS0FBSyxJQUFJLEtBQUssVUFBVSxRQUFRLEVBQUUsR0FBRyxFQUFFO0FBRXZELFlBQU0sYUFBYSxLQUFLLElBQ3JCLEtBQUssR0FBRyxJQUFJLElBQUk7QUFBQSxRQUNmLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNBLFVBQVUsS0FBSyxHQUFHO0FBRXJCLGdCQUFVLElBQUksQ0FBQyxNQUFNLFdBQVcsTUFBTSxjQUFjLFNBQVMsV0FBVyxVQUFVLENBQUM7QUFHbkYsWUFBTSxZQUFZLElBQUksY0FBQUEsUUFBTyxLQUFLLE9BQU8sR0FBRyxHQUFHLEVBQUU7QUFDakQsZ0JBQVUsZUFBZSxXQUFXLGNBQUFBLFFBQU8sS0FBSyxPQUFPLFFBQVE7QUFDL0QsVUFBSSxVQUFVLE9BQU87QUFDbkIsa0JBQVUsTUFBTSxTQUFTO0FBQUEsTUFDM0I7QUFFQSxnQkFBVSxHQUFHLGVBQWUsTUFBTTtBQUNoQyxhQUFLLE9BQU8sYUFBYSxFQUFFO0FBQzNCLGFBQUssT0FBTyxJQUFJO0FBQUEsVUFDZCxTQUFTO0FBQUEsVUFDVCxRQUFRLFVBQVUsU0FBUztBQUFBLFVBQzNCLFFBQVEsVUFBVSxTQUFTO0FBQUEsVUFDM0IsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFFBQ1IsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUVELFdBQUssS0FBSyxJQUFJLElBQUk7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sZUFBcUI7QUFDMUIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFVBQUksS0FBSyxLQUFLLEtBQUssRUFBRztBQUd0QixZQUFNLGFBQWEsSUFBSTtBQUN2QixZQUFNLFlBQVksT0FBTztBQUd6QixVQUFJLFFBQVE7QUFDWixVQUFJLFFBQVEsSUFBSTtBQUNoQixVQUFJLFFBQVEsR0FBRztBQUNiLGdCQUFRO0FBQ1IsZ0JBQVEsSUFBSTtBQUFBLE1BQ2Q7QUFHQSxZQUFNLFVBQVUsYUFBYSxJQUFJLE9BQU8sSUFBSTtBQUM1QyxZQUFNLFVBQVUsYUFBYSxJQUFJLE9BQU8sSUFBSTtBQUU1QyxXQUFLLFNBQVMsWUFBWSxTQUFTLE9BQU87QUFDMUMsV0FBSyxTQUFTLGVBQWUsT0FBTyxLQUFLO0FBRXpDLFdBQUssWUFBWTtBQUFBLFFBQ2YsR0FBRyxVQUFVLFFBQVE7QUFBQSxRQUNyQixHQUFHLFVBQVUsUUFBUTtBQUFBLFFBQ3JCLEdBQUc7QUFBQSxRQUNILEdBQUc7QUFBQSxNQUNMO0FBR0EsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxJQUFJLE1BQU0sSUFBSSxHQUFHLENBQUMsQ0FBQztBQUUzRSxpQkFBVyxDQUFDLElBQUksR0FBRyxLQUFLLEtBQUssTUFBTTtBQUNqQyxjQUFNLE1BQU0sUUFBUSxFQUFFO0FBQ3RCLGNBQU0sS0FBSyxLQUFLLFVBQVUsSUFBSSxJQUFJLE9BQU8sS0FBSyxVQUFVO0FBQ3hELGNBQU0sS0FBSyxLQUFLLFVBQVUsSUFBSSxJQUFJLE9BQU8sS0FBSyxVQUFVO0FBQ3hELFlBQUksVUFBVSxZQUFZLElBQUksRUFBRTtBQUNoQyxZQUFJLFVBQVUsU0FBUyxRQUFRO0FBQUEsTUFDakM7QUFHQSxXQUFLLFlBQVksUUFBUSxDQUFDLEdBQUcsUUFBUTtBQUNuQyxjQUFNLElBQUksT0FBUyxNQUFNLFFBQVM7QUFDbEMsY0FBTSxJQUFJLE9BQVMsTUFBTSxRQUFTO0FBQ2xDLFVBQUUsSUFBSTtBQUFBLFVBQ0osS0FBSyxVQUFVLElBQUksSUFBSSxLQUFLLFVBQVU7QUFBQSxVQUN0QyxLQUFLLFVBQVUsSUFBSSxJQUFJLEtBQUssVUFBVTtBQUFBLFFBQ3hDO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFlBQU0sUUFBUSxLQUFLLE9BQU87QUFFMUIsaUJBQVcsQ0FBQyxJQUFJLEdBQUcsS0FBSyxLQUFLLE1BQU07QUFDakMsY0FBTSxNQUFNLE1BQU0sUUFBUSxFQUFFO0FBQzVCLGNBQU0sTUFBTSxRQUFRLEVBQUU7QUFDdEIsY0FBTSxXQUFXLE1BQU0sbUJBQW1CO0FBRzFDLFlBQUksSUFBSSxnQkFBZ0IsWUFBWTtBQUNsQyxnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLElBQUksZ0JBQWdCLENBQUMsQ0FBQztBQUM1RCxjQUFJLEtBQUssV0FBVyxtQkFBbUIsS0FBSztBQUM1QyxjQUFJLEtBQUssU0FBUyxJQUFJO0FBQUEsUUFDeEIsV0FBVyxJQUFJLGdCQUFnQixZQUFZLElBQUksZ0JBQWdCLFNBQVM7QUFDdEUsZ0JBQU0sUUFBUSxJQUFJLG1CQUFtQixJQUFJLElBQUksYUFBYSxJQUFJLElBQUk7QUFDbEUsY0FBSSxLQUFLLFdBQVcsc0JBQXNCLEtBQUs7QUFDL0MsY0FBSSxLQUFLLFNBQVMsSUFBSTtBQUFBLFFBQ3hCLFdBQVcsSUFBSSxnQkFBZ0IsUUFBUTtBQUNyQyxjQUFJLEtBQUssV0FBVyxhQUFhO0FBQ2pDLGNBQUksS0FBSyxTQUFTLElBQUk7QUFBQSxRQUN4QixPQUFPO0FBQ0wsY0FBSSxLQUFLLFdBQVcsc0JBQXNCLElBQUksbUJBQW1CLElBQUksQ0FBQztBQUN0RSxjQUFJLEtBQUssU0FBUyxJQUFJO0FBQUEsUUFDeEI7QUFHQSxjQUFNLGVBQWUsYUFBYSxJQUFJLE9BQU8sR0FBRyxjQUFjO0FBQzlELFlBQUksYUFBYSxTQUFTLFlBQVk7QUFHdEMsWUFBSSxLQUFLLFdBQVcsUUFBUTtBQUM1QixZQUFJLFVBQVU7QUFDWixjQUFJLFVBQVUsZUFBZSxLQUFLLFVBQVUsQ0FBQztBQUM3QyxjQUFJLFVBQVUsU0FBUyxFQUFFO0FBQUEsUUFDM0IsT0FBTztBQUNMLGNBQUksVUFBVSxlQUFlLEdBQUcsVUFBVSxJQUFJO0FBQzlDLGNBQUksVUFBVSxTQUFTLEVBQUU7QUFBQSxRQUMzQjtBQUdBLGNBQU0sUUFBa0IsQ0FBQztBQUN6QixZQUFJLElBQUksZ0JBQWdCLEVBQUcsT0FBTSxLQUFLLFdBQVcsSUFBSSxhQUFhLEVBQUU7QUFDcEUsWUFBSSxJQUFJLGlCQUFrQixPQUFNLEtBQUssYUFBYTtBQUFBLGlCQUN6QyxJQUFJLFlBQVksRUFBRyxPQUFNLEtBQUssV0FBVyxJQUFJLFNBQVMsRUFBRTtBQUNqRSxZQUFJLElBQUksYUFBYyxPQUFNLEtBQUssWUFBWTtBQUM3QyxZQUFJLElBQUksYUFBYyxPQUFNLEtBQUssV0FBVztBQUU1QyxZQUFJLE1BQU0sU0FBUyxHQUFHO0FBQ3BCLGNBQUksV0FBVyxRQUFRLE1BQU0sTUFBTSxHQUFHLENBQUMsRUFBRSxLQUFLLFFBQUssQ0FBQztBQUNwRCxjQUFJLFdBQVcsV0FBVyxJQUFJO0FBQUEsUUFDaEMsT0FBTztBQUNMLGNBQUksV0FBVyxXQUFXLEtBQUs7QUFBQSxRQUNqQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBbUIsU0FBb0M7QUFDN0QsWUFBTSxNQUFNLEtBQUssS0FBSyxJQUFJLFFBQVEsUUFBUTtBQUMxQyxVQUFJLENBQUMsSUFBSztBQUVWLFlBQU0sSUFBSSxJQUFJLFVBQVU7QUFDeEIsWUFBTSxJQUFJLElBQUksVUFBVSxJQUFJO0FBRzVCLFlBQU0sU0FBUyxLQUFLLElBQUksT0FBTyxHQUFHLElBQUksVUFBVSxHQUFHLElBQUksVUFBVSxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBQ2xGLGFBQU8sZUFBZSxHQUFHLFVBQVUsSUFBSTtBQUN2QyxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLE9BQU8sUUFBUTtBQUFBLE1BQ25DLENBQUM7QUFHRCxZQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssR0FBRyxHQUFHLFFBQVEsY0FBYztBQUFBLFFBQ2hDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLGlCQUFpQixRQUFRO0FBQUEsUUFDekIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxLQUFLLEdBQUcsRUFDbEIsU0FBUyxFQUFFO0FBRWQsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULEdBQUcsSUFBSTtBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLElBQUksUUFBUTtBQUFBLE1BQ2hDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFjLFNBQThCO0FBQ2xELFlBQU0sV0FBVyxRQUFRLGNBQWMsQ0FBQyxLQUFLO0FBQzdDLFlBQU0sTUFBTSxLQUFLLEtBQUssSUFBSSxRQUFRO0FBQ2xDLFVBQUksQ0FBQyxJQUFLO0FBRVYsVUFBSSxRQUFRLFNBQVMsU0FBUztBQUM1QixjQUFNLFNBQVMsS0FBSyxVQUFVLElBQUksT0FBTyxLQUFLLFVBQVU7QUFDeEQsY0FBTSxTQUFTLEtBQUssVUFBVSxJQUFJLE1BQU0sS0FBSyxVQUFVO0FBQ3ZELGFBQUssWUFDRixZQUFZLFFBQVEsTUFBTSxFQUMxQixTQUFTLElBQUksRUFDYixTQUFTLElBQUksRUFDYixXQUFXLElBQUk7QUFFbEIsYUFBSyxPQUFPLElBQUk7QUFBQSxVQUNkLFNBQVMsS0FBSztBQUFBLFVBQ2QsR0FBRyxJQUFJLFVBQVUsSUFBSTtBQUFBLFVBQ3JCLEdBQUcsSUFBSSxVQUFVLElBQUk7QUFBQSxVQUNyQixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixZQUFZLE1BQU07QUFDaEIsaUJBQUssWUFBWSxXQUFXLEtBQUs7QUFDakMsaUJBQUssWUFBWSxTQUFTLENBQUM7QUFBQSxVQUM3QjtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0gsT0FBTztBQUNMLGNBQU0sU0FBUyxLQUFLLFVBQVUsSUFBSSxPQUFPLEtBQUssVUFBVTtBQUN4RCxjQUFNLFNBQVMsS0FBSyxVQUFVLElBQUksT0FBTyxLQUFLLFVBQVU7QUFDeEQsYUFBSyxZQUNGLFlBQVksUUFBUSxNQUFNLEVBQzFCLFNBQVMsSUFBSSxFQUNiLFNBQVMsQ0FBQyxFQUNWLFdBQVcsSUFBSTtBQUVsQixhQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ2QsU0FBUyxLQUFLO0FBQUEsVUFDZCxHQUFHLElBQUksVUFBVSxJQUFJO0FBQUEsVUFDckIsR0FBRyxJQUFJLFVBQVU7QUFBQSxVQUNqQixVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixZQUFZLE1BQU07QUFFaEIsaUJBQUssUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFLO0FBQ2xDLGlCQUFLLE9BQU8sSUFBSTtBQUFBLGNBQ2QsU0FBUyxLQUFLO0FBQUEsY0FDZCxPQUFPO0FBQUEsY0FDUCxHQUFHO0FBQUEsY0FDSCxVQUFVO0FBQUEsY0FDVixPQUFPO0FBQUEsY0FDUCxZQUFZLE1BQU0sS0FBSyxZQUFZLFdBQVcsS0FBSztBQUFBLFlBQ3JELENBQUM7QUFBQSxVQUNIO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLE9BQU8sT0FBZSxPQUFxQjtBQUNoRCxVQUFJLEtBQUssT0FBTyxTQUFTLEVBQUc7QUFDNUIsWUFBTSxLQUFLLFFBQVE7QUFDbkIsV0FBSyxXQUFXO0FBR2hCLFlBQU0sY0FBYyxLQUFLLEtBQUssSUFBSSxLQUFLLE9BQU8sTUFBTSxjQUFjO0FBQ2xFLFVBQUksYUFBYTtBQUNmLGNBQU0sUUFBUSxJQUFJLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQ2pELG9CQUFZLEtBQUssU0FBUyxLQUFLO0FBQUEsTUFDakM7QUFHQSxZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxPQUFPLFFBQVEsS0FBSztBQUMzQyxjQUFNLElBQUksS0FBSyxPQUFPLENBQUM7QUFDdkIsVUFBRSxNQUFNLEtBQUssSUFBSSxLQUFLO0FBQ3RCLFlBQUksRUFBRSxJQUFJLEVBQUUsUUFBUSxJQUFJLElBQUk7QUFDMUIsWUFBRSxJQUFJLENBQUMsRUFBRTtBQUFBLFFBQ1g7QUFBQSxNQUNGO0FBR0EsaUJBQVcsS0FBSyxLQUFLLGFBQWE7QUFDaEMsVUFBRSxJQUFJLFFBQVEsT0FBTyxPQUFPLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxVQUFVLEVBQUUsUUFBUSxFQUFFLEtBQUssQ0FBQztBQUFBLE1BQ2pGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ2hiQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDs7O0FDeEZBLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ2hiTyxNQUFNLFlBQU4sTUFBZ0I7QUFBQSxJQUNiO0FBQUEsSUFDQSxTQUFTO0FBQUEsSUFDVCxpQkFBdUM7QUFBQSxJQUN2QyxhQUFhO0FBQUEsSUFFckIsY0FBYztBQUNaLFdBQUssTUFBTSxZQUFZO0FBQUEsUUFDckIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLE1BQWEsVUFBeUI7QUFDcEMsVUFBSSxLQUFLLE9BQVE7QUFDakIsVUFBSSxLQUFLLGVBQWdCLFFBQU8sS0FBSztBQUNyQyxXQUFLLGlCQUFpQixLQUFLLElBQ3hCLEtBQUs7QUFBQSxRQUNKLEtBQUs7QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLE1BQU07QUFBQSxRQUNOLE9BQU87QUFBQSxRQUNQLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxRQUNiLE9BQU87QUFBQSxRQUNQLFNBQVM7QUFBQSxRQUNULFFBQVE7QUFBQSxNQUNWLENBQUMsRUFDQSxLQUFLLE1BQU07QUFDVixhQUFLLFNBQVM7QUFBQSxNQUNoQixDQUFDLEVBQ0EsTUFBTSxNQUFNO0FBQUEsTUFFYixDQUFDO0FBQ0gsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFdBQUssSUFBSSxPQUFPO0FBQ2hCLFVBQUksQ0FBQyxLQUFLLFlBQVk7QUFDcEIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssS0FBSyxRQUFRLEVBQUUsS0FBSyxNQUFNO0FBQzdCLGNBQUksQ0FBQyxLQUFLLElBQUksUUFBUSxHQUFHO0FBQ3ZCLGlCQUFLLElBQUksUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLFVBQ25FO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLFFBQVEsS0FBYSxNQUFtRDtBQUM3RSxXQUFLLElBQUksT0FBTztBQUNoQixVQUFJLENBQUMsS0FBSyxRQUFRO0FBQ2hCLGFBQUssS0FBSyxRQUFRLEVBQUUsS0FBSyxNQUFNO0FBQzdCLGVBQUssSUFBSSxRQUFRLEtBQUssSUFBSTtBQUFBLFFBQzVCLENBQUM7QUFDRDtBQUFBLE1BQ0Y7QUFDQSxXQUFLLElBQUksUUFBUSxLQUFLLElBQUk7QUFBQSxJQUM1QjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxJQUFJLE9BQU87QUFDaEIsWUFBTSxRQUFRLEtBQUssSUFBSSxXQUFXO0FBQ2xDLFVBQUksQ0FBQyxTQUFTLEtBQUssWUFBWTtBQUM3QixhQUFLLElBQUksUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ25FO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSyxJQUFJLFFBQVE7QUFBQSxJQUMxQjtBQUFBLEVBQ0Y7OztBQ3RGQSxxQkFBeUI7QUFHekIsTUFBTyx3QkFBUSxhQUFBQzs7O0FDK0JmLFdBQVMsTUFBTSxHQUFXLE1BQU0sR0FBRyxNQUFNLEtBQWE7QUFDcEQsV0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sQ0FBQyxDQUFDLENBQUM7QUFBQSxFQUNuRDtBQUVBLFdBQVMsdUJBQXNEO0FBQzdELFdBQU87QUFBQSxNQUNMLGdCQUFnQjtBQUFBLFFBQ2QsSUFBSTtBQUFBLFFBQ0osZUFBZTtBQUFBLFFBQ2YsV0FBVztBQUFBLFFBQ1gsa0JBQWtCO0FBQUEsUUFDbEIsY0FBYztBQUFBLFFBQ2QsY0FBYztBQUFBLFFBQ2QsU0FBUztBQUFBLE1BQ1g7QUFBQSxNQUNBLG1CQUFtQjtBQUFBLFFBQ2pCLElBQUk7QUFBQSxRQUNKLGVBQWU7QUFBQSxRQUNmLFdBQVc7QUFBQSxRQUNYLGtCQUFrQjtBQUFBLFFBQ2xCLGNBQWM7QUFBQSxRQUNkLGNBQWM7QUFBQSxRQUNkLFNBQVM7QUFBQSxNQUNYO0FBQUEsTUFDQSxnQkFBZ0I7QUFBQSxRQUNkLElBQUk7QUFBQSxRQUNKLGVBQWU7QUFBQSxRQUNmLFdBQVc7QUFBQSxRQUNYLGtCQUFrQjtBQUFBLFFBQ2xCLGNBQWM7QUFBQSxRQUNkLGNBQWM7QUFBQSxRQUNkLFNBQVM7QUFBQSxNQUNYO0FBQUEsTUFDQSxhQUFhO0FBQUEsUUFDWCxJQUFJO0FBQUEsUUFDSixlQUFlO0FBQUEsUUFDZixXQUFXO0FBQUEsUUFDWCxrQkFBa0I7QUFBQSxRQUNsQixjQUFjO0FBQUEsUUFDZCxjQUFjO0FBQUEsUUFDZCxTQUFTO0FBQUEsTUFDWDtBQUFBLE1BQ0EsZ0JBQWdCO0FBQUEsUUFDZCxJQUFJO0FBQUEsUUFDSixlQUFlO0FBQUEsUUFDZixXQUFXO0FBQUEsUUFDWCxrQkFBa0I7QUFBQSxRQUNsQixjQUFjO0FBQUEsUUFDZCxjQUFjO0FBQUEsUUFDZCxTQUFTO0FBQUEsTUFDWDtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsV0FBUyxxQkFBZ0M7QUFDdkMsV0FBTztBQUFBLE1BQ0wsUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLFFBQ1QsVUFBVTtBQUFBLFFBQ1YsUUFBUTtBQUFBLFFBQ1IsV0FBVztBQUFBLFFBQ1gsU0FBUztBQUFBLFFBQ1QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLFNBQVMscUJBQXFCO0FBQUEsTUFDOUIsV0FBVztBQUFBLFFBQ1QsUUFBUTtBQUFBLFFBQ1IsT0FBTztBQUFBLFFBQ1AsU0FBUztBQUFBLFFBQ1QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLGdCQUFnQjtBQUFBLE1BQ2hCLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFlBQVksQ0FBQztBQUFBLE1BQ2Isb0JBQW9CO0FBQUEsTUFDcEIsV0FBVyxDQUFDO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixnQkFBZ0I7QUFBQSxNQUNoQixtQkFBbUI7QUFBQSxJQUNyQjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLFdBQVcsT0FBNkI7QUFDL0MsV0FBTyxLQUFLLE1BQU0sS0FBSyxVQUFVLEtBQUssQ0FBQztBQUFBLEVBQ3pDO0FBRU8sTUFBTSxhQUFOLGNBQXlCLHNCQUFhO0FBQUEsSUFDcEM7QUFBQSxJQUNDLGtCQUFvQztBQUFBLElBQ3BDLFNBQVM7QUFBQSxJQUVqQixjQUFjO0FBQ1osWUFBTTtBQUNOLFdBQUssUUFBUSxtQkFBbUI7QUFBQSxJQUNsQztBQUFBLElBRU8sa0JBQStCO0FBQ3BDLGFBQU8sT0FBTyxLQUFLLElBQUksS0FBSyxNQUFNLFlBQVksT0FBTyxTQUFTLENBQUMsQ0FBQztBQUFBLElBQ2xFO0FBQUEsSUFFTyxrQkFBK0M7QUFDcEQsYUFBTyxrQkFBa0IsS0FBSyxDQUFDLE1BQU0sRUFBRSxlQUFlLEtBQUssTUFBTSxVQUFVO0FBQUEsSUFDN0U7QUFBQSxJQUVPLGFBQWEsZUFBZSxPQUFhO0FBQzlDLFdBQUssUUFBUSxtQkFBbUI7QUFDaEMsV0FBSyxNQUFNLFNBQVM7QUFDcEIsV0FBSyxNQUFNLGlCQUFpQixDQUFDO0FBQzdCLFdBQUssTUFBTSxlQUFlO0FBQzFCLFdBQUssa0JBQWtCLFdBQVcsS0FBSyxLQUFLO0FBQzVDLFdBQUssS0FBSyxnQkFBZ0IsS0FBSyxLQUFLO0FBQ3BDLFdBQUssS0FBSyxnQkFBZ0IsS0FBSyxnQkFBZ0IsQ0FBQztBQUFBLElBQ2xEO0FBQUEsSUFFTyxvQkFBMEI7QUFDL0IsVUFBSSxLQUFLLGlCQUFpQjtBQUN4QixhQUFLLFFBQVEsV0FBVyxLQUFLLGVBQWU7QUFDNUMsYUFBSyxNQUFNLFNBQVM7QUFDcEIsYUFBSyxNQUFNLGlCQUFpQjtBQUM1QixhQUFLLE1BQU0sYUFBYTtBQUV4QixhQUFLLE1BQU0sVUFBVSxTQUFTLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxVQUFVLE1BQU07QUFDdEUsYUFBSyxNQUFNLFVBQVUsVUFBVSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sVUFBVSxPQUFPO0FBQ3hFLGFBQUssTUFBTSxVQUFVLFdBQVcsS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLFVBQVUsUUFBUTtBQUMxRSxhQUFLLEtBQUssZ0JBQWdCLEtBQUssS0FBSztBQUNwQyxhQUFLLEtBQUssZ0JBQWdCLEtBQUssZ0JBQWdCLENBQUM7QUFBQSxNQUNsRCxPQUFPO0FBQ0wsYUFBSyxhQUFhLElBQUk7QUFBQSxNQUN4QjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQVUsR0FBa0I7QUFDakMsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVPLFdBQW9CO0FBQ3pCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLGFBQWEsSUFBb0I7QUFDdEMsVUFBSSxLQUFLLE1BQU0sV0FBVyxVQUFXO0FBQ3JDLFdBQUssTUFBTSxpQkFBaUI7QUFDNUIsVUFBSSxLQUFLLE1BQU0sa0JBQWtCLEtBQUssTUFBTSxpQkFBaUIsR0FBRztBQUM5RCxhQUFLLE1BQU0sZUFBZTtBQUFBLE1BQzVCO0FBQ0EsV0FBSyxLQUFLLG1CQUFtQixFQUFFO0FBQy9CLFdBQUssS0FBSyxnQkFBZ0IsS0FBSyxLQUFLO0FBQUEsSUFDdEM7QUFBQSxJQUVPLG1CQUF5QjtBQUM5QixVQUFJLENBQUMsS0FBSyxNQUFNLGVBQWdCO0FBQ2hDLFVBQUksS0FBSyxNQUFNLGdCQUFnQixlQUFlLFNBQVMsR0FBRztBQUN4RCxhQUFLLE1BQU0saUJBQWlCO0FBQUEsTUFDOUIsT0FBTztBQUNMLGFBQUssTUFBTSxnQkFBZ0I7QUFDM0IsY0FBTSxPQUFPLGVBQWUsS0FBSyxNQUFNLFlBQVk7QUFDbkQsWUFBSSxNQUFNLGlCQUFpQjtBQUN6QixlQUFLLE1BQU0saUJBQWlCLEtBQUs7QUFDakMsZUFBSyxLQUFLLG1CQUFtQixLQUFLLGVBQWU7QUFBQSxRQUNuRDtBQUFBLE1BQ0Y7QUFDQSxXQUFLLEtBQUssZ0JBQWdCLEtBQUssS0FBSztBQUFBLElBQ3RDO0FBQUEsSUFFTyxlQUFxQjtBQUMxQixXQUFLLE1BQU0saUJBQWlCO0FBQzVCLFdBQUssS0FBSyxnQkFBZ0IsS0FBSyxLQUFLO0FBQUEsSUFDdEM7QUFBQSxJQUVPLGlCQUFpQixVQUFvQixVQUcxQztBQUNBLFVBQUksS0FBSyxNQUFNLFdBQVcsVUFBVyxRQUFPLEVBQUUsSUFBSSxPQUFPLFFBQVEsY0FBYztBQUMvRSxZQUFNLE1BQU0sUUFBUSxRQUFRO0FBQzVCLFlBQU0sTUFBTSxLQUFLLE1BQU0sUUFBUSxRQUFRO0FBQ3ZDLFlBQU0sTUFBTSxRQUFRLFFBQVE7QUFDNUIsVUFBSSxDQUFDLElBQUksaUJBQWlCLFNBQVMsUUFBUSxHQUFHO0FBQzVDLGVBQU8sRUFBRSxJQUFJLE9BQU8sUUFBUSw2QkFBNkI7QUFBQSxNQUMzRDtBQUNBLFVBQUksS0FBSyxNQUFNLEtBQUssSUFBSSxRQUFRO0FBQzlCLGVBQU8sRUFBRSxJQUFJLE9BQU8sUUFBUSwwQ0FBcUM7QUFBQSxNQUNuRTtBQUNBLFVBQUksS0FBSyxNQUFNLFVBQVUsV0FBVyxJQUFJLGNBQWM7QUFDcEQsZUFBTyxFQUFFLElBQUksT0FBTyxRQUFRLFNBQVMsSUFBSSxZQUFZLFlBQVk7QUFBQSxNQUNuRTtBQUNBLFVBQUksYUFBYSxzQkFBc0IsSUFBSSxpQkFBaUIsR0FBRztBQUM3RCxlQUFPLEVBQUUsSUFBSSxPQUFPLFFBQVEsNEJBQTRCO0FBQUEsTUFDMUQ7QUFDQSxVQUFJLGFBQWEscUJBQXFCLElBQUksa0JBQWtCO0FBQzFELGVBQU8sRUFBRSxJQUFJLE9BQU8sUUFBUSxpQ0FBaUM7QUFBQSxNQUMvRDtBQUNBLFVBQUksYUFBYSxpQkFBaUIsSUFBSSxjQUFjO0FBQ2xELGVBQU8sRUFBRSxJQUFJLE9BQU8sUUFBUSxpQ0FBaUM7QUFBQSxNQUMvRDtBQUNBLGFBQU8sRUFBRSxJQUFJLEtBQUs7QUFBQSxJQUNwQjtBQUFBLElBRU8sY0FBYyxVQUFvQixnQkFBb0M7QUFDM0UsWUFBTSxXQUFXLGtCQUFrQixLQUFLLE1BQU07QUFDOUMsWUFBTSxRQUFRLEtBQUssaUJBQWlCLFVBQVUsUUFBUTtBQUN0RCxVQUFJLENBQUMsTUFBTSxJQUFJO0FBQ2IsYUFBSyxLQUFLLFNBQVMsTUFBTSxVQUFVLHVCQUF1QjtBQUMxRCxlQUFPO0FBQUEsTUFDVDtBQUVBLFlBQU0sTUFBTSxRQUFRLFFBQVE7QUFDNUIsWUFBTSxNQUFNLEtBQUssTUFBTSxRQUFRLFFBQVE7QUFDdkMsV0FBSyxNQUFNLE1BQU0sSUFBSTtBQUNyQixXQUFLLE1BQU0sVUFBVSxXQUFXO0FBQUEsUUFDOUIsS0FBSyxNQUFNLFVBQVUsV0FBVyxJQUFJO0FBQUEsTUFDdEM7QUFFQSxVQUFJLGVBQWU7QUFDbkIsVUFBSSxRQUFRO0FBQ1osVUFBSSxNQUFrQztBQUV0QyxjQUFRLFVBQVU7QUFBQSxRQUNoQixLQUFLLG9CQUFvQjtBQUN2QixjQUFJLGdCQUFnQixLQUFLLElBQUksR0FBRyxJQUFJLGdCQUFnQixDQUFDO0FBQ3JELGNBQUksVUFBVTtBQUNkLGVBQUssTUFBTSxVQUFVLFVBQVUsTUFBTSxLQUFLLE1BQU0sVUFBVSxVQUFVLEVBQUU7QUFDdEUsZUFBSyxNQUFNLFNBQVM7QUFDcEIseUJBQWUsZUFBZSxJQUFJLGFBQWE7QUFDL0Msa0JBQVE7QUFDUixnQkFBTTtBQUNOO0FBQUEsUUFDRjtBQUFBLFFBQ0EsS0FBSyxvQkFBb0I7QUFDdkIsY0FBSSxZQUFZLEtBQUssSUFBSSxHQUFHLElBQUksWUFBWSxDQUFDO0FBQzdDLGNBQUksZUFBZTtBQUNuQixnQkFBTSxPQUFPLElBQUksbUJBQW1CLEtBQUs7QUFDekMsZUFBSyxNQUFNLFVBQVUsV0FBVyxNQUFNLEtBQUssTUFBTSxVQUFVLFdBQVcsSUFBSTtBQUMxRSxlQUFLLE1BQU0sU0FBUztBQUNwQix5QkFBZSxJQUFJLElBQUk7QUFDdkIsa0JBQVE7QUFDUixnQkFBTTtBQUNOO0FBQUEsUUFDRjtBQUFBLFFBQ0EsS0FBSyxtQkFBbUI7QUFDdEIsY0FBSSxtQkFBbUI7QUFDdkIsY0FBSSxZQUFZLEtBQUssSUFBSSxHQUFHLElBQUksU0FBUztBQUN6QyxjQUFJLGVBQWU7QUFDbkIsZUFBSyxNQUFNLFVBQVUsV0FBVyxNQUFNLEtBQUssTUFBTSxVQUFVLFdBQVcsRUFBRTtBQUN4RSxlQUFLLE1BQU0sVUFBVSxTQUFTLE1BQU0sS0FBSyxNQUFNLFVBQVUsU0FBUyxDQUFDO0FBQ25FLGVBQUssTUFBTSxTQUFTO0FBQ3BCLHlCQUFlO0FBQ2Ysa0JBQVE7QUFDUixnQkFBTTtBQUNOO0FBQUEsUUFDRjtBQUFBLFFBQ0EsS0FBSyxvQkFBb0I7QUFDdkIsZUFBSyxNQUFNLFVBQVUsWUFBWSxNQUFNLEtBQUssTUFBTSxVQUFVLFlBQVksRUFBRTtBQUMxRSxlQUFLLHdCQUF3QjtBQUM3QixlQUFLLE1BQU0sU0FBUztBQUNwQix5QkFBZTtBQUNmLGtCQUFRO0FBQ1IsZ0JBQU07QUFDTjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLEtBQUssZUFBZTtBQUNsQixjQUFJLGVBQWU7QUFDbkIsY0FBSSxVQUFVO0FBQ2QsZUFBSyxNQUFNLFVBQVUsVUFBVSxNQUFNLEtBQUssTUFBTSxVQUFVLFVBQVUsRUFBRTtBQUN0RSxlQUFLLE1BQU0sU0FBUztBQUNwQix5QkFBZTtBQUNmLGtCQUFRO0FBQ1IsZ0JBQU07QUFDTjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLEtBQUssZ0JBQWdCO0FBQ25CLGVBQUssTUFBTSxVQUFVLFNBQVMsTUFBTSxLQUFLLE1BQU0sVUFBVSxTQUFTLEVBQUU7QUFDcEUsZUFBSyxNQUFNLFNBQVM7QUFDcEIseUJBQWU7QUFDZixrQkFBUTtBQUNSLGdCQUFNO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFVBQUksS0FBSyxNQUFNLGtCQUFrQixLQUFLLE1BQU0saUJBQWlCLEdBQUc7QUFDOUQsYUFBSyxNQUFNLGVBQWU7QUFBQSxNQUM1QjtBQUVBLFlBQU0sVUFBK0I7QUFBQSxRQUNuQztBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxXQUFLLEtBQUssaUJBQWlCLFNBQVMsR0FBRztBQUN2QyxXQUFLLEtBQUssZ0JBQWdCLEtBQUssS0FBSztBQUNwQyxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsMEJBQWdDO0FBQ3RDLFlBQU0sUUFBcUIsQ0FBQyxXQUFXLFNBQVMsUUFBUTtBQUN4RCxpQkFBVyxLQUFLLE9BQU87QUFDckIsWUFBSSxLQUFLLE1BQU0sVUFBVSxDQUFDLE1BQU0sV0FBVztBQUN6QyxlQUFLLE1BQU0sVUFBVSxDQUFDLElBQUk7QUFDMUI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLGlCQUFXLEtBQUssT0FBTztBQUNyQixZQUFJLEtBQUssTUFBTSxVQUFVLENBQUMsTUFBTSxXQUFXO0FBQ3pDLGVBQUssTUFBTSxVQUFVLENBQUMsSUFBSTtBQUMxQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8seUJBQStCO0FBQ3BDLFVBQUksS0FBSyxNQUFNLFdBQVcsVUFBVztBQUNyQyxVQUFJLEtBQUssTUFBTSxnQkFBZ0I7QUFDN0IsYUFBSyxNQUFNLGlCQUFpQjtBQUFBLE1BQzlCO0FBRUEsWUFBTSxNQUFNLEtBQUssZ0JBQWdCO0FBQ2pDLFVBQUksT0FBTyxDQUFDLEtBQUssTUFBTSxvQkFBb0I7QUFDekMsYUFBSyxLQUFLLGVBQWUsR0FBRztBQUM1QjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLCtCQUErQjtBQUFBLElBQ3RDO0FBQUEsSUFFTyxtQkFBbUIsU0FBaUIsVUFBd0I7QUFDakUsWUFBTSxNQUFNLGtCQUFrQixLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sT0FBTztBQUMxRCxVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sU0FBUyxJQUFJLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLFFBQVE7QUFDeEQsVUFBSSxDQUFDLE9BQVE7QUFFYixZQUFNLFdBQVcsT0FBTyxNQUFNLEtBQUssS0FBSztBQUN4QyxXQUFLLE1BQU0scUJBQXFCO0FBQ2hDLFdBQUssTUFBTSxVQUFVLEtBQUs7QUFBQSxRQUN4QixNQUFNLElBQUk7QUFBQSxRQUNWLFlBQVksSUFBSTtBQUFBLFFBQ2hCLGFBQWEsT0FBTztBQUFBLE1BQ3RCLENBQUM7QUFDRCxXQUFLLE1BQU0sU0FBUztBQUNwQixXQUFLLEtBQUssU0FBUyxRQUFRO0FBQzNCLFdBQUssK0JBQStCO0FBQUEsSUFDdEM7QUFBQSxJQUVRLGlDQUF1QztBQUM3QyxZQUFNLFFBQVEsS0FBSyxnQkFBZ0I7QUFHbkMsVUFBSSxNQUFNLGNBQWM7QUFDdEIsY0FBTSxXQUF1QixDQUFDLGtCQUFrQixnQkFBZ0I7QUFDaEUsWUFBSSxrQkFBa0I7QUFDdEIsWUFBSSxlQUFlO0FBRW5CLG1CQUFXLE9BQU8sVUFBVTtBQUMxQixnQkFBTSxNQUFNLEtBQUssTUFBTSxRQUFRLEdBQUc7QUFDbEMsY0FBSSxJQUFJLGtCQUFrQjtBQUN4QiwrQkFBbUI7QUFDbkIsMkJBQWU7QUFBQSxVQUNqQixPQUFPO0FBQ0wsK0JBQW1CO0FBQ25CLGdCQUFJLGVBQWU7QUFBQSxVQUNyQjtBQUFBLFFBQ0Y7QUFDQSxhQUFLLE1BQU0sVUFBVSxXQUFXO0FBQUEsVUFDOUIsS0FBSyxNQUFNLFVBQVUsV0FBVztBQUFBLFFBQ2xDO0FBQ0EsWUFBSSxDQUFDLGNBQWM7QUFDakIsZUFBSyxNQUFNLFVBQVUsU0FBUyxNQUFNLEtBQUssTUFBTSxVQUFVLFNBQVMsQ0FBQztBQUFBLFFBQ3JFO0FBQ0EsYUFBSyxNQUFNLGtCQUFrQjtBQUU3QixjQUFNLGVBQThCO0FBQUEsVUFDbEMsTUFBTTtBQUFBLFVBQ04sZUFBZTtBQUFBLFVBQ2YsV0FBVztBQUFBLFVBQ1gsU0FBUyxlQUNMLCtEQUErRCxlQUFlLGVBQzlFLDhDQUE4QyxlQUFlO0FBQUEsUUFDbkU7QUFDQSxhQUFLLEtBQUssVUFBVSxZQUFZO0FBQUEsTUFDbEM7QUFHQSxVQUFJLE1BQU0saUJBQWlCO0FBQ3pCLGNBQU0sWUFDSixLQUFLLE1BQU0sUUFBUSxrQkFBa0IsZ0JBQWdCLEtBQ3BELEtBQUssTUFBTSxRQUFRLFlBQVksZUFBZSxJQUFJO0FBQ3JELGNBQU0sbUJBQW1CLEtBQUssTUFBTSxVQUFVLFVBQVU7QUFDeEQsY0FBTSxXQUFXLG9CQUFvQixNQUFNO0FBRTNDLFlBQUksVUFBVTtBQUNaLGVBQUssTUFBTSxVQUFVLFNBQVMsTUFBTSxLQUFLLE1BQU0sVUFBVSxTQUFTLENBQUM7QUFDbkUsZUFBSyxNQUFNLFVBQVUsV0FBVyxNQUFNLEtBQUssTUFBTSxVQUFVLFdBQVcsQ0FBQztBQUN2RSxlQUFLLE1BQU0scUJBQXFCO0FBQ2hDLGVBQUssTUFBTSxTQUFTO0FBQUEsUUFDdEIsT0FBTztBQUNMLGdCQUFNLE1BQU0sS0FBSyxJQUFJLElBQUksTUFBTSxtQkFBbUIsZ0JBQWdCO0FBQ2xFLGVBQUssTUFBTSxVQUFVLFNBQVM7QUFBQSxZQUM1QixLQUFLLE1BQU0sVUFBVSxTQUFTLEtBQUssTUFBTSxNQUFNLEdBQUc7QUFBQSxVQUNwRDtBQUNBLGVBQUssTUFBTSxVQUFVLFVBQVU7QUFBQSxZQUM3QixLQUFLLE1BQU0sVUFBVSxVQUFVLEtBQUssTUFBTSxNQUFNLElBQUk7QUFBQSxVQUN0RDtBQUNBLGVBQUssTUFBTSxVQUFVLFdBQVcsTUFBTSxLQUFLLE1BQU0sVUFBVSxXQUFXLEVBQUU7QUFBQSxRQUMxRTtBQUVBLGNBQU0sYUFBNEI7QUFBQSxVQUNoQyxNQUFNO0FBQUEsVUFDTixlQUFlLENBQUMsZUFBZSxtQkFBbUI7QUFBQSxVQUNsRCxXQUFXO0FBQUEsVUFDWCxTQUFTLFdBQ0wsb0ZBQ0E7QUFBQSxRQUNOO0FBQ0EsYUFBSyxLQUFLLFVBQVUsVUFBVTtBQUFBLE1BQ2hDO0FBR0EsVUFBSSxNQUFNLGVBQWU7QUFDdkIsY0FBTSxtQkFBbUIsT0FBTyxPQUFPLEtBQUssTUFBTSxPQUFPLEVBQUU7QUFBQSxVQUN6RCxDQUFDLE1BQU0sRUFBRTtBQUFBLFFBQ1gsRUFBRTtBQUNGLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLG1CQUFtQixDQUFDO0FBQ25ELGFBQUssTUFBTSxVQUFVLFdBQVcsTUFBTSxLQUFLLE1BQU0sVUFBVSxXQUFXLEtBQUs7QUFBQSxNQUM3RTtBQUdBLFVBQUksS0FBSyxNQUFNLFVBQVUsVUFBVSxHQUFHO0FBQ3BDLGFBQUs7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUNBO0FBQUEsTUFDRjtBQUNBLFVBQUksS0FBSyxNQUFNLFVBQVUsV0FBVyxHQUFHO0FBQ3JDLGFBQUs7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUNBO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxNQUFNLGNBQWMsT0FBTyxTQUFTLEdBQUc7QUFDOUMsYUFBSyxNQUFNLFNBQVM7QUFDcEIsYUFBSyxNQUFNLFVBQVUsY0FBYztBQUNuQyxhQUFLLE1BQU0sU0FDVCxLQUFLLE1BQU0sVUFBVSxTQUFTLElBQzlCLEtBQUssTUFBTSxVQUFVLFVBQVUsSUFDL0IsS0FBSyxNQUFNLFVBQVUsV0FBVztBQUNsQyxhQUFLLEtBQUssV0FBVyxLQUFLLEtBQUs7QUFDL0IsYUFBSyxLQUFLLGdCQUFnQixLQUFLLEtBQUs7QUFDcEM7QUFBQSxNQUNGO0FBR0EsV0FBSyxNQUFNLGNBQWM7QUFDekIsV0FBSyxNQUFNLEtBQUssS0FBSyxNQUFNO0FBQzNCLFdBQUssTUFBTSxxQkFBcUI7QUFDaEMsV0FBSyxNQUFNLFVBQVUsY0FBYztBQUFBLFFBQ2pDLEtBQUssS0FBSyxNQUFNLGFBQWE7QUFBQSxNQUMvQjtBQUdBLFlBQU0sYUFBYSxPQUFPLE9BQU8sS0FBSyxNQUFNLE9BQU8sRUFBRTtBQUFBLFFBQ25ELENBQUMsS0FBSyxNQUFNLE1BQU0sRUFBRSxZQUFZLEtBQUssRUFBRSxtQkFBbUIsSUFBSTtBQUFBLFFBQzlEO0FBQUEsTUFDRjtBQUNBLFdBQUssTUFBTSxVQUFVLFdBQVc7QUFBQSxRQUM5QixLQUFLLE1BQU0sVUFBVSxXQUFXLEtBQUssSUFBSSxJQUFJLFVBQVU7QUFBQSxNQUN6RDtBQUdBLFlBQU0sWUFBWSxLQUFLLGdCQUFnQjtBQUN2QyxVQUFJLFVBQVUsVUFBVSxHQUFHO0FBRXpCLGFBQUssTUFBTSxVQUFVLFVBQVU7QUFDL0IsYUFBSyxNQUFNLFVBQVUsUUFBUTtBQUM3QixhQUFLLE1BQU0sVUFBVSxTQUFTO0FBQUEsTUFDaEMsV0FBVyxVQUFVLFVBQVUsR0FBRztBQUVoQyxhQUFLLE1BQU0sVUFBVSxTQUFTO0FBQUEsTUFDaEMsV0FBVyxVQUFVLFVBQVUsR0FBRztBQUVoQyxhQUFLLE1BQU0sVUFBVSxTQUFTO0FBQzlCLGFBQUssTUFBTSxVQUFVLFFBQVE7QUFDN0IsYUFBSyxNQUFNLFVBQVUsVUFBVTtBQUMvQixhQUFLLE1BQU0sUUFBUSxZQUFZLFVBQVU7QUFBQSxNQUMzQztBQUdBLFdBQUssa0JBQWtCLFdBQVcsS0FBSyxLQUFLO0FBRTVDLFdBQUssS0FBSyxnQkFBZ0IsU0FBUztBQUNuQyxXQUFLLEtBQUssZ0JBQWdCLEtBQUssS0FBSztBQUdwQyxVQUNFLFVBQVUsaUJBQ1YsQ0FBQyxLQUFLLE1BQU0sV0FBVyxVQUFVLGFBQWEsR0FDOUM7QUFDQSxhQUFLLE1BQU0sV0FBVyxVQUFVLGFBQWEsSUFBSTtBQUNqRCxjQUFNLFFBQXFCLGNBQWMsVUFBVSxhQUFhO0FBQ2hFLGFBQUssS0FBSyxlQUFlLEtBQUs7QUFBQSxNQUNoQztBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQVksUUFBc0I7QUFDeEMsV0FBSyxNQUFNLFNBQVM7QUFDcEIsV0FBSyxNQUFNLGFBQWE7QUFDeEIsV0FBSyxLQUFLLGFBQWEsS0FBSyxLQUFLO0FBQ2pDLFdBQUssS0FBSyxnQkFBZ0IsS0FBSyxLQUFLO0FBQUEsSUFDdEM7QUFBQSxFQUNGOzs7QUMvZ0JPLE1BQU0sZ0JBQU4sTUFBb0I7QUFBQSxJQUNqQjtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0EsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELGVBQWUsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3ZELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUVoRCxXQUFXLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDbEQsZ0JBQWdCLFNBQVMsZUFBZSxvQkFBb0I7QUFBQSxJQUM1RCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsUUFBUSxTQUFTLGVBQWUsUUFBUTtBQUFBLElBRXhDLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsaUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUMxRCxxQkFBcUIsU0FBUyxlQUFlLHNCQUFzQjtBQUFBLElBRW5FLGlCQUFpQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDMUQsb0JBQW9CLFNBQVMsZUFBZSxxQkFBcUI7QUFBQSxJQUNqRSxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELGtCQUFrQixTQUFTLGVBQWUsbUJBQW1CO0FBQUEsSUFDN0Qsa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUU3RCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUU3RCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN4RCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFFaEQsYUFBNEI7QUFBQSxJQUM1QixhQUFnQyxDQUFDO0FBQUEsSUFDakMsWUFBWTtBQUFBLElBRXBCLFlBQVksUUFBb0IsT0FBa0I7QUFDaEQsV0FBSyxTQUFTO0FBQ2QsV0FBSyxRQUFRO0FBRWIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixZQUFNLGVBQWUsTUFBTTtBQUN6QixZQUFJLEtBQUssT0FBTyxNQUFNLFdBQVcsUUFBUztBQUMxQyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxRQUFRLE1BQU07QUFDekIsYUFBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQ3ZDLGFBQUssVUFBVSxVQUFVLE9BQU8sUUFBUTtBQUN4QyxhQUFLLE9BQU8sYUFBYSxLQUFLO0FBQUEsTUFDaEM7QUFDQSxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZ0JBQWdCO0FBQ2xCLHFCQUFhO0FBQUEsTUFDZixDQUFDO0FBQ0QsV0FBSyxZQUFZLGlCQUFpQixTQUFTLFlBQVk7QUFFdkQsV0FBSyxZQUFZLGlCQUFpQixTQUFTLE1BQU07QUFDL0MsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxhQUFLLE1BQU0sV0FBVztBQUN0QixhQUFLLGVBQWU7QUFBQSxNQUN0QixDQUFDO0FBRUQsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRCxhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssT0FBTyxpQkFBaUI7QUFBQSxNQUMvQixDQUFDO0FBRUQsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRCxhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssT0FBTyxhQUFhO0FBQUEsTUFDM0IsQ0FBQztBQUVELFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLE1BQU07QUFDbkQsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLE9BQU8sdUJBQXVCO0FBQUEsTUFDckMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixXQUFLLE9BQU8sR0FBRyxnQkFBZ0IsQ0FBQyxVQUFxQixLQUFLLE9BQU8sS0FBSyxDQUFDO0FBRXZFLFdBQUssT0FBTztBQUFBLFFBQ1Y7QUFBQSxRQUNBLENBQUMsVUFBK0IsUUFBZ0I7QUFDOUMsZUFBSyxNQUFNLFFBQVEsR0FBRztBQUFBLFFBQ3hCO0FBQUEsTUFDRjtBQUVBLFdBQUssT0FBTyxHQUFHLFNBQVMsQ0FBQyxRQUFnQixLQUFLLFVBQVUsR0FBRyxDQUFDO0FBRTVELFdBQUssT0FBTyxHQUFHLFVBQVUsQ0FBQyxZQUEyQjtBQUNuRCxhQUFLLE1BQU07QUFBQSxVQUNULFFBQVEsU0FBUyxVQUFVLGVBQWU7QUFBQSxRQUM1QztBQUNBLGFBQUssVUFBVSxRQUFRLFNBQVMsSUFBSTtBQUFBLE1BQ3RDLENBQUM7QUFFRCxXQUFLLE9BQU8sR0FBRyxnQkFBZ0IsQ0FBQyxXQUF3QjtBQUV0RCxZQUFJLEtBQUssT0FBTyxNQUFNLGFBQWEsR0FBRztBQUNwQyxlQUFLLE1BQU0sUUFBUSxPQUFPO0FBQUEsUUFDNUI7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLE9BQU8sR0FBRyxlQUFlLENBQUMsVUFBdUI7QUFDcEQsYUFBSyxhQUFhLE1BQU0sS0FBSyxxQkFBcUIsS0FBSyxDQUFDO0FBQUEsTUFDMUQsQ0FBQztBQUVELFdBQUssT0FBTyxHQUFHLGVBQWUsQ0FBQyxRQUF5QjtBQUN0RCxhQUFLLE1BQU0sUUFBUSxNQUFNO0FBQ3pCLGFBQUssYUFBYSxNQUFNLEtBQUsseUJBQXlCLEdBQUcsQ0FBQztBQUFBLE1BQzVELENBQUM7QUFFRCxXQUFLLE9BQU8sR0FBRyxXQUFXLENBQUMsVUFBcUI7QUFDOUMsYUFBSyxNQUFNLFFBQVEsU0FBUztBQUM1QixhQUFLLGFBQWEsTUFBTSxLQUFLLGlCQUFpQixLQUFLLENBQUM7QUFBQSxNQUN0RCxDQUFDO0FBRUQsV0FBSyxPQUFPLEdBQUcsYUFBYSxDQUFDLFVBQXFCO0FBQ2hELGFBQUssTUFBTSxRQUFRLFFBQVE7QUFDM0IsYUFBSyxhQUFhLE1BQU0sS0FBSyxnQkFBZ0IsS0FBSyxDQUFDO0FBQUEsTUFDckQsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixXQUFLLFFBQVEsY0FBYyxLQUFLLE1BQU0sUUFBUSxJQUFJLGNBQU87QUFBQSxJQUMzRDtBQUFBLElBRU8sT0FBTyxPQUF3QjtBQUNwQyxVQUFJLE1BQU0sV0FBVyxTQUFTO0FBQzVCLGFBQUssWUFBWSxVQUFVLE9BQU8sUUFBUTtBQUMxQyxhQUFLLFVBQVUsVUFBVSxJQUFJLFFBQVE7QUFDckM7QUFBQSxNQUNGO0FBRUEsV0FBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQ3ZDLFdBQUssVUFBVSxVQUFVLE9BQU8sUUFBUTtBQUV4QyxZQUFNLFFBQVEsT0FBTyxLQUFLLElBQUksTUFBTSxZQUFZLE9BQU8sU0FBUyxDQUFDLENBQUM7QUFHbEUsV0FBSyxTQUFTLGNBQWMsTUFBTTtBQUNsQyxXQUFLLGNBQWMsWUFBWTtBQUMvQixpQkFBVyxLQUFLLFFBQVE7QUFDdEIsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLEVBQUUsUUFBUSxNQUFNLFdBQVksS0FBSSxVQUFVLElBQUksTUFBTTtBQUFBLGlCQUMvQyxFQUFFLFVBQVUsTUFBTSxXQUFZLEtBQUksVUFBVSxJQUFJLFFBQVE7QUFDakUsWUFBSSxZQUFZLCtDQUErQyxFQUFFLFNBQVM7QUFDMUUsWUFBSSxRQUFRLEdBQUcsRUFBRSxTQUFTLEtBQUssRUFBRSxLQUFLO0FBQ3RDLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxlQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGVBQUssVUFBVSxHQUFHLEVBQUUsU0FBUyxXQUFNLEVBQUUsS0FBSyxLQUFLLEVBQUUsU0FBUyxJQUFJLElBQUk7QUFBQSxRQUNwRSxDQUFDO0FBQ0QsYUFBSyxjQUFjLFlBQVksR0FBRztBQUFBLE1BQ3BDO0FBR0EsV0FBSyxZQUFZLEtBQUssYUFBYSxNQUFNLFVBQVUsVUFBVSxFQUFFO0FBQy9ELFdBQUssWUFBWSxLQUFLLFdBQVcsTUFBTSxVQUFVLFFBQVEsRUFBRTtBQUMzRCxXQUFLLFlBQVksS0FBSyxjQUFjLE1BQU0sVUFBVSxXQUFXLEVBQUU7QUFDakUsV0FBSyxZQUFZLEtBQUssWUFBWSxNQUFNLFVBQVUsU0FBUyxFQUFFO0FBQzdELFlBQU0sUUFBUSxLQUFLLE1BQU0sY0FBYyxVQUFVO0FBQ2pELFVBQUksTUFBTyxPQUFNLGNBQWMsR0FBRyxNQUFNLEVBQUUsSUFBSSxNQUFNLEtBQUs7QUFHekQsV0FBSyxlQUFlLFlBQVk7QUFDaEMsWUFBTSxXQUF3QixDQUFDLFVBQVUsU0FBUyxXQUFXLGFBQWE7QUFDMUUsaUJBQVcsS0FBSyxVQUFVO0FBQ3hCLGNBQU0sU0FBUyxNQUFNLFVBQVUsQ0FBQztBQUNoQyxjQUFNLE9BQU8sYUFBYSxDQUFDO0FBQzNCLGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxZQUFZO0FBQUEsa0NBQ1ksQ0FBQztBQUFBLGdCQUNuQixLQUFLLElBQUk7QUFBQSx5Q0FDZ0IsTUFBTSxLQUFLLEtBQUssYUFBYSxNQUFNLENBQUM7QUFBQTtBQUV2RSxZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixlQUFLLGlCQUFpQixHQUFHLE1BQU07QUFBQSxRQUNqQyxDQUFDO0FBQ0QsYUFBSyxlQUFlLFlBQVksR0FBRztBQUFBLE1BQ3JDO0FBR0EsV0FBSyxtQkFBbUIsWUFBWSxXQUFXLE1BQU0sS0FBSyxjQUFjLE1BQU0sU0FBUztBQUd2RixVQUFJLE1BQU0sa0JBQWtCLE1BQU0sZUFBZSxlQUFlLFFBQVE7QUFDdEUsY0FBTSxPQUFPLGVBQWUsTUFBTSxZQUFZO0FBQzlDLGFBQUssZUFBZSxVQUFVLE9BQU8sUUFBUTtBQUM3QyxhQUFLLGtCQUFrQixjQUFjLFlBQVksTUFBTSxlQUFlLENBQUMsTUFBTSxlQUFlLE1BQU07QUFDbEcsYUFBSyxjQUFjLGNBQWMsS0FBSztBQUN0QyxhQUFLLGFBQWEsY0FBYyxLQUFLO0FBQ3JDLGFBQUssY0FBYyxZQUFZLDJCQUFzQixLQUFLLFNBQVMsY0FBYyxLQUFLLFFBQVE7QUFDOUYsYUFBSyxnQkFBZ0IsY0FDbkIsTUFBTSxpQkFBaUIsZUFBZSxTQUFTLElBQzNDLG1CQUNBO0FBQUEsTUFDUixPQUFPO0FBQ0wsYUFBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDNUM7QUFHQSxZQUFNLFNBQVMsUUFBUSxNQUFNLGNBQWM7QUFDM0MsWUFBTSxXQUFXLE1BQU0sUUFBUSxNQUFNLGNBQWM7QUFDbkQsV0FBSyxZQUFZLGNBQWMsT0FBTztBQUN0QyxXQUFLLFdBQVcsY0FBYyxPQUFPO0FBRXJDLFdBQUssV0FBVyxZQUFZO0FBQzVCLFlBQU0sU0FBUyxDQUFDLE9BQWUsTUFBTSxPQUFPO0FBQzFDLGNBQU0sT0FBTyxTQUFTLGNBQWMsTUFBTTtBQUMxQyxhQUFLLFlBQVksY0FBYyxHQUFHO0FBQ2xDLGFBQUssY0FBYztBQUNuQixhQUFLLFdBQVcsWUFBWSxJQUFJO0FBQUEsTUFDbEM7QUFDQSxVQUFJLFNBQVMsZ0JBQWdCLEdBQUc7QUFDOUIsZUFBTyxlQUFlLFNBQVMsYUFBYSxJQUFJLE1BQU07QUFBQSxNQUN4RDtBQUNBLFVBQUksU0FBUyxrQkFBa0I7QUFDN0IsZUFBTyxxQkFBcUIsTUFBTTtBQUFBLE1BQ3BDLFdBQVcsU0FBUyxZQUFZLEdBQUc7QUFDakMsZUFBTyxXQUFXLFNBQVMsU0FBUyxJQUFJLE1BQU07QUFBQSxNQUNoRDtBQUNBLFVBQUksU0FBUyxjQUFjO0FBQ3pCLGVBQU8scUJBQXFCLE1BQU07QUFBQSxNQUNwQztBQUNBLFVBQUksU0FBUyxjQUFjO0FBQ3pCLGVBQU8saUJBQWlCLE9BQU87QUFBQSxNQUNqQztBQUdBLFdBQUssWUFBWSxZQUFZO0FBQzdCLFlBQU0sVUFBVSxNQUFNLGlCQUNsQixlQUFlLE1BQU0sWUFBWSxJQUNqQztBQUVKLGlCQUFXLFlBQVksT0FBTyxrQkFBa0I7QUFDOUMsY0FBTSxNQUFNLFFBQVEsUUFBUTtBQUM1QixjQUFNLFFBQVEsS0FBSyxPQUFPLGlCQUFpQixNQUFNLGdCQUFnQixRQUFRO0FBQ3pFLGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxXQUFXLENBQUMsTUFBTTtBQUN0QixZQUFJLFNBQVMsb0JBQW9CLFlBQVksTUFBTSxJQUFJO0FBQ3JELGNBQUksVUFBVSxJQUFJLGlCQUFpQjtBQUFBLFFBQ3JDO0FBRUEsY0FBTSxXQUNKLElBQUksZUFBZSxJQUNmLFNBQUksSUFBSSxNQUFNLG1CQUFTLElBQUksWUFBWSxLQUN2QyxTQUFJLElBQUksTUFBTTtBQUVwQixZQUFJLFlBQVk7QUFBQSx5Q0FDbUIsSUFBSSxLQUFLO0FBQUEsd0NBQ1YsTUFBTSxLQUFLLEdBQUcsUUFBUSxTQUFNLElBQUksWUFBWSxLQUFLLE1BQU0sTUFBTTtBQUFBO0FBRS9GLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxlQUFLLE9BQU8sY0FBYyxVQUFVLE1BQU0sY0FBYztBQUFBLFFBQzFELENBQUM7QUFDRCxhQUFLLFlBQVksWUFBWSxHQUFHO0FBQUEsTUFDbEM7QUFHQSxVQUFJLE1BQU0sZUFBZSxPQUFPLFNBQVMsR0FBRztBQUMxQyxhQUFLLGdCQUFnQixjQUFjO0FBQUEsTUFDckMsT0FBTztBQUNMLGNBQU0sUUFBUSxPQUFPLE1BQU0sYUFBYSxDQUFDO0FBQ3pDLGFBQUssZ0JBQWdCLGNBQ25CLE1BQU0sT0FBTyxJQUNULGNBQWMsTUFBTSxTQUFTLFlBQzdCLGFBQWEsTUFBTSxTQUFTO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxZQUFZLElBQWlCLEtBQWEsY0FBNEI7QUFDNUUsWUFBTSxPQUFPLEdBQUcsY0FBYyxVQUFVO0FBQ3hDLFVBQUksS0FBTSxNQUFLLGNBQWMsT0FBTyxHQUFHO0FBQ3ZDLFVBQUksT0FBTyxhQUFjLElBQUcsVUFBVSxJQUFJLEtBQUs7QUFBQSxVQUMxQyxJQUFHLFVBQVUsT0FBTyxLQUFLO0FBQUEsSUFDaEM7QUFBQSxJQUVRLGFBQWEsUUFBd0I7QUFDM0MsYUFBTyxPQUFPLE9BQU8sQ0FBQyxFQUFFLFlBQVksSUFBSSxPQUFPLE1BQU0sQ0FBQztBQUFBLElBQ3hEO0FBQUEsSUFFTyxVQUFVLFNBQWlCLGFBQWEsS0FBWTtBQUN6RCxXQUFLLFlBQVksY0FBYztBQUMvQixXQUFLLFlBQVksVUFBVSxPQUFPLFFBQVE7QUFDMUMsVUFBSSxLQUFLLGVBQWUsTUFBTTtBQUM1QixlQUFPLGFBQWEsS0FBSyxVQUFVO0FBQUEsTUFDckM7QUFDQSxXQUFLLGFBQWEsT0FBTyxXQUFXLE1BQU07QUFDeEMsYUFBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQ3ZDLGFBQUssYUFBYTtBQUFBLE1BQ3BCLEdBQUcsVUFBVTtBQUFBLElBQ2Y7QUFBQSxJQUVRLGFBQWEsVUFBNEI7QUFDL0MsVUFBSSxLQUFLLFdBQVc7QUFDbEIsYUFBSyxXQUFXLEtBQUssUUFBUTtBQUM3QjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLFlBQVk7QUFDakIsZUFBUztBQUNULFdBQUssY0FBYyxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQzlDO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFDekMsV0FBSyxVQUFVLFlBQVk7QUFDM0IsV0FBSyxZQUFZO0FBQ2pCLFlBQU0sT0FBTyxLQUFLLFdBQVcsTUFBTTtBQUNuQyxVQUFJLE1BQU07QUFDUixhQUFLLGFBQWEsSUFBSTtBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQXFCLE9BQTBCO0FBQ3JELFlBQU0sWUFBWSxNQUFNLE1BQ3JCO0FBQUEsUUFDQyxDQUFDLEdBQUcsUUFDRiw4QkFBOEIsTUFBTSxDQUFDLGdCQUFnQixDQUFDO0FBQUEsTUFDMUQsRUFDQyxLQUFLLEVBQUU7QUFFVixXQUFLLFVBQVUsWUFBWTtBQUFBLGtDQUNHLE1BQU0sTUFBTTtBQUFBLGdDQUNkLE1BQU0sS0FBSztBQUFBLDhCQUNiLE1BQU0sS0FBSztBQUFBLGdDQUNULFNBQVM7QUFBQSxtQ0FDTixNQUFNLGFBQWE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUtsRCxXQUFLLFVBQVUsY0FBYyxlQUFlLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUM3RSxhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSx5QkFBeUIsS0FBNEI7QUFDM0QsWUFBTSxZQUNKLElBQUksYUFBYSxJQUFJLFdBQ2pCLHNEQUFpRCxJQUFJLFNBQVMsY0FBYyxJQUFJLFFBQVEsV0FDeEY7QUFFTixZQUFNLGNBQWMsSUFBSSxRQUNyQjtBQUFBLFFBQ0MsQ0FBQyxNQUFNO0FBQUEscURBQ3NDLEVBQUUsRUFBRTtBQUFBLHNDQUNuQixFQUFFLEtBQUs7QUFBQSxxQ0FDUixFQUFFLFdBQVc7QUFBQSx1Q0FDWCxFQUFFLGFBQWE7QUFBQTtBQUFBO0FBQUEsTUFHaEQsRUFDQyxLQUFLLEVBQUU7QUFFVixXQUFLLFVBQVUsWUFBWTtBQUFBLHdFQUNzQyxJQUFJLFNBQVM7QUFBQSxnQ0FDbEQsSUFBSSxLQUFLO0FBQUEsOEJBQ1gsSUFBSSxLQUFLO0FBQUEsUUFDL0IsU0FBUztBQUFBLGtDQUNpQixXQUFXO0FBQUE7QUFHekMsV0FBSyxVQUFVLGlCQUFvQyxhQUFhLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDakYsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGdCQUFNLFdBQVcsSUFBSSxRQUFRO0FBQzdCLGNBQUksQ0FBQyxTQUFVO0FBQ2YsZUFBSyxNQUFNLFFBQVEsTUFBTTtBQUN6QixlQUFLLFdBQVc7QUFDaEIsZUFBSyxPQUFPLG1CQUFtQixJQUFJLElBQUksUUFBUTtBQUFBLFFBQ2pELENBQUM7QUFBQSxNQUNILENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxpQkFBaUIsU0FBb0IsUUFBc0I7QUFDakUsWUFBTSxPQUFPLGFBQWEsT0FBTztBQUNqQyxXQUFLLGFBQWEsTUFBTTtBQUN0QixhQUFLLFVBQVUsWUFBWTtBQUFBO0FBQUEsb0NBRUcsT0FBTztBQUFBO0FBQUE7QUFBQSx3REFHYSxLQUFLLElBQUksV0FBTSxLQUFLLGFBQWEsTUFBTSxDQUFDO0FBQUE7QUFBQTtBQUFBLGdDQUdoRSxLQUFLLElBQUk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQVFuQyxhQUFLLFVBQVUsY0FBYyxrQkFBa0IsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ2hGLGVBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsZUFBSyxXQUFXO0FBQUEsUUFDbEIsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxZQUFNLFlBQVksaUJBQWlCO0FBQUEsUUFDakMsQ0FBQyxNQUFNO0FBQUE7QUFBQSxxQ0FFd0IsRUFBRSxJQUFJO0FBQUEsb0NBQ1AsRUFBRSxVQUFVO0FBQUEsMENBQ04sRUFBRSxTQUFTO0FBQUE7QUFBQTtBQUFBLE1BR2pELEVBQUUsS0FBSyxFQUFFO0FBRVQsV0FBSyxhQUFhLE1BQU07QUFDdEIsYUFBSyxVQUFVLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEscUNBTUksU0FBUztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBS3hDLGFBQUssVUFBVSxjQUFjLHFCQUFxQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDbkYsZUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixlQUFLLFdBQVc7QUFBQSxRQUNsQixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsaUJBQWlCLE9BQXdCO0FBQy9DLFlBQU0sZ0JBQWdCLE1BQU0sVUFDekI7QUFBQSxRQUNDLENBQUMsTUFDQyx5REFBb0QsRUFBRSxJQUFJLFdBQU0sRUFBRSxVQUFVLGNBQWMsRUFBRSxXQUFXO0FBQUEsTUFDM0csRUFDQyxLQUFLLEVBQUU7QUFFVixXQUFLLFVBQVUsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLDBDQVVXLE1BQU0sS0FBSztBQUFBO0FBQUE7QUFBQTtBQUFBLDBDQUlYLE1BQU0sVUFBVSxNQUFNO0FBQUE7QUFBQTtBQUFBO0FBQUEsMENBSXRCLE1BQU0sY0FBYztBQUFBO0FBQUE7QUFBQTtBQUFBLDBDQUlwQixNQUFNLGlCQUFpQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGdDQUlqQyxhQUFhO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFNekMsV0FBSyxVQUFVLGNBQWMscUJBQXFCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRixhQUFLLE1BQU0sUUFBUSxNQUFNO0FBQ3pCLGFBQUssV0FBVztBQUNoQixhQUFLLE9BQU8sYUFBYSxJQUFJO0FBQUEsTUFDL0IsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGdCQUFnQixPQUF3QjtBQUM5QyxZQUFNLFFBQVEsT0FBTyxLQUFLLElBQUksTUFBTSxZQUFZLE9BQU8sU0FBUyxDQUFDLENBQUM7QUFDbEUsV0FBSyxVQUFVLFlBQVk7QUFBQSxpRUFDK0IsTUFBTSxTQUFTO0FBQUE7QUFBQSw4QkFFL0MsTUFBTSxVQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLG9GQU1zQyxNQUFNLFNBQVM7QUFBQTtBQUFBO0FBQUE7QUFLL0YsV0FBSyxVQUFVLGNBQWMsa0JBQWtCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRixhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssV0FBVztBQUNoQixhQUFLLE9BQU8sa0JBQWtCO0FBQUEsTUFDaEMsQ0FBQztBQUVELFdBQUssVUFBVSxjQUFjLGtCQUFrQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDaEYsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLFdBQVc7QUFDaEIsYUFBSyxPQUFPLGFBQWEsS0FBSztBQUFBLE1BQ2hDLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjs7O0FSL2hCQSxpQkFBZSxZQUEyQjtBQUN4QyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFNBQVMsSUFBSSxXQUFXO0FBQzlCLFVBQU0sUUFBUSxJQUFJLFVBQVU7QUFDNUIsU0FBSyxNQUFNLFFBQVE7QUFFbkIsVUFBTSxNQUFNLElBQUksY0FBYyxRQUFRLEtBQUs7QUFFM0MsVUFBTSxXQUFXLElBQUksU0FBUztBQUU5QixVQUFNLE9BQU8sSUFBSSxlQUFBQyxRQUFPLEtBQUs7QUFBQSxNQUMzQixNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsTUFDZixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLGNBQWM7QUFBQSxRQUNkLFdBQVc7QUFBQSxNQUNiO0FBQUEsTUFDQSxPQUFPLENBQUMsUUFBUTtBQUFBLElBQ2xCLENBQUM7QUFHRCxTQUFLLE1BQU0sTUFBTSxZQUFZLEVBQUUsT0FBTyxDQUFDO0FBR3ZDLFNBQUssT0FBTyxLQUFLLGVBQUFBLFFBQU8sS0FBSyxPQUFPLE9BQU8sTUFBTTtBQUMvQyxZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUNqQixpQkFBTyxVQUFVLElBQUk7QUFBQSxRQUN2QixDQUFDO0FBQ0QsZUFBTyxpQkFBaUIsd0JBQXdCLE1BQU07QUFDcEQsaUJBQU8sVUFBVSxLQUFLO0FBQUEsUUFDeEIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFHRCxVQUFNLGtCQUFrQixNQUFNO0FBQzVCLFlBQU0sSUFBSSxPQUFPO0FBQ2pCLFlBQU0sUUFBUSxPQUFPLEtBQUssSUFBSSxFQUFFLFlBQVksT0FBTyxTQUFTLENBQUMsQ0FBQztBQUM5RCxVQUFJLENBQUMsT0FBTyxLQUFNO0FBQ2xCLGFBQU8sS0FBSyxRQUFRO0FBQUEsUUFDbEIsUUFBUSxFQUFFLFdBQVcsWUFBWSxhQUFhLEVBQUU7QUFBQSxRQUNoRCxPQUFPLEVBQUU7QUFBQSxRQUNULE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLEVBQUUsVUFBVSxTQUFTLEVBQUUsQ0FBQztBQUFBLFFBQ3JELFFBQVE7QUFBQSxVQUNOLFlBQVksRUFBRTtBQUFBLFVBQ2QsTUFBTSxNQUFNO0FBQUEsVUFDWixJQUFJLEVBQUU7QUFBQSxVQUNOLGdCQUFnQixFQUFFO0FBQUEsVUFDbEIsVUFBVSxFQUFFLFVBQVU7QUFBQSxVQUN0QixRQUFRLEVBQUUsVUFBVTtBQUFBLFVBQ3BCLFdBQVcsRUFBRSxVQUFVO0FBQUEsVUFDdkIsU0FBUyxFQUFFLFVBQVU7QUFBQSxRQUN2QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsTUFDWixPQUFPO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixnQkFBZ0I7QUFBQSxVQUNoQixVQUFVO0FBQUEsVUFDVixRQUFRO0FBQUEsVUFDUixXQUFXO0FBQUEsVUFDWCxTQUFTO0FBQUEsUUFDWDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBdUI7QUFDekIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsbUJBQVMsT0FBTyxZQUFZLElBQUksR0FBRyxLQUFLO0FBQUEsUUFDMUM7QUFDQSx3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsUUFBYztBQUNaLGVBQU8sVUFBVSxJQUFJO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFNBQWU7QUFDYixlQUFPLFVBQVUsS0FBSztBQUFBLE1BQ3hCO0FBQUEsTUFDQSxhQUFhLElBQW9CO0FBQy9CLGVBQU8sYUFBYSxFQUFFO0FBQUEsTUFDeEI7QUFBQSxNQUNBLGNBQWMsVUFBNkI7QUFDekMsZUFBTyxPQUFPLGNBQWMsUUFBUTtBQUFBLE1BQ3RDO0FBQUEsTUFDQSxrQkFBd0I7QUFDdEIsZUFBTyx1QkFBdUI7QUFBQSxNQUNoQztBQUFBLElBQ0Y7QUFFQSxXQUFPLEdBQUcsZ0JBQWdCLGVBQWU7QUFDekMsUUFBSSxPQUFPLE9BQU8sS0FBSztBQUN2QixvQkFBZ0I7QUFBQSxFQUNsQjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
