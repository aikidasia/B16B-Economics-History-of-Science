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

  // ../tmp/pf-build-phaser-shim-a1yjzb/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-a1yjzb/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/TreatyTableScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/westphaliaData.ts
  var ENVOYS = [
    {
      id: "imperial",
      name: "Baron von Falkenberg",
      faction: "Imperial Crown",
      city: "Vienna / M\xFCnster",
      color: "#9e2a2b",
      spriteKey: "envoy_imperial",
      priorities: "Preserving imperial authority, Catholic rights, and avoiding harsh territorial losses.",
      initialPatience: 64,
      shippingOfferTitle: "Danube & Trieste Imperial Charter",
      shippingOfferDesc: "Grant priority river tariffs along the Danube and safe imperial trade convoys to keep Vienna at the table.",
      shippingRival: "french",
      persuasionOptions: [
        {
          id: "imp_order",
          label: "Appeal to Lasting Order",
          summary: "Emphasize that a legal treaty protects imperial lands better than endless mercenary armies.",
          patienceDelta: 15,
          warThreatDelta: -4,
          peaceDelta: 4,
          cost: 1
        },
        {
          id: "imp_dignity",
          label: "Affirm Ceremonial Precedence",
          summary: "Honor the Emperor's traditional diplomatic rank while keeping legal sovereignty equal.",
          patienceDelta: 18,
          warThreatDelta: -2,
          peaceDelta: 3,
          ripple: { french: -4 },
          cost: 1
        }
      ]
    },
    {
      id: "french",
      name: "Marquis de Valois-Cour",
      faction: "French Delegation",
      city: "Paris / M\xFCnster",
      color: "#1d4e89",
      spriteKey: "envoy_french",
      priorities: "Securing the Rhine frontier and building a Balance of Power so no single empire dominates Europe.",
      initialPatience: 62,
      shippingOfferTitle: "Rhine & Atlantic Mercantile Pass",
      shippingOfferDesc: "Offer French merchant fleets preferential river tolls on the upper Rhine and Biscay ports.",
      shippingRival: "dutch",
      persuasionOptions: [
        {
          id: "fr_balance",
          label: "Champion Balance of Power",
          summary: "Frame the treaty as a lasting shield against any future rival empire.",
          patienceDelta: 16,
          warThreatDelta: -4,
          peaceDelta: 4,
          cost: 1
        },
        {
          id: "fr_prestige",
          label: "Credit Paris as Peacemaker",
          summary: "Publicly recognize France's diplomatic leadership in shaping the congress.",
          patienceDelta: 19,
          warThreatDelta: -2,
          peaceDelta: 2,
          ripple: { imperial: -5 },
          cost: 1
        }
      ]
    },
    {
      id: "swedish",
      name: "Countess Astrid Lindholm",
      faction: "Swedish Crown",
      city: "Stockholm / Osnabr\xFCck",
      color: "#b8860b",
      spriteKey: "envoy_swedish",
      priorities: "Baltic port access, fair war compensation to demobilize troops, and Protestant protections.",
      initialPatience: 60,
      shippingOfferTitle: "Baltic Timber & Sound Toll Rights",
      shippingOfferDesc: "Guarantee exclusive Baltic port access and reduced Sound shipping duties for Swedish vessels.",
      shippingRival: "imperial",
      persuasionOptions: [
        {
          id: "sw_demob",
          label: "Guarantee Ordered Demobilization",
          summary: "Promise reliable staged payments so Swedish soldiers can return home peacefully.",
          patienceDelta: 16,
          warThreatDelta: -5,
          peaceDelta: 4,
          cost: 1
        },
        {
          id: "sw_north",
          label: "Recognize Baltic Trade Role",
          summary: "Support Sweden's seat in northern imperial councils for peaceful commerce.",
          patienceDelta: 18,
          warThreatDelta: -2,
          peaceDelta: 3,
          ripple: { dutch: -4 },
          cost: 1
        }
      ]
    },
    {
      id: "dutch",
      name: "Pensionary van der Meer",
      faction: "Dutch Republic",
      city: "The Hague / M\xFCnster",
      color: "#c85a17",
      spriteKey: "envoy_dutch",
      priorities: "Formal recognition of Dutch independence (sovereignty), open maritime trade, and religious toleration.",
      initialPatience: 68,
      shippingOfferTitle: "North Sea & Scheldt Free-Trade Charter",
      shippingOfferDesc: "Secure exclusive merchant convoy protections and open maritime shipping lanes for Dutch traders.",
      shippingRival: "swedish",
      persuasionOptions: [
        {
          id: "du_trade",
          label: "Highlight Peacetime Prosperity",
          summary: "Show how ending the war reopens every European port to peaceful Dutch commerce.",
          patienceDelta: 15,
          warThreatDelta: -4,
          peaceDelta: 5,
          cost: 1
        },
        {
          id: "du_sovereign",
          label: "Pledge Full Legal Independence",
          summary: "Confirm the Republic's status as an equal sovereign nation under international law.",
          patienceDelta: 19,
          warThreatDelta: -3,
          peaceDelta: 3,
          ripple: { imperial: -4 },
          cost: 1
        }
      ]
    },
    {
      id: "estates",
      name: "Magistrate Lukas Brenner",
      faction: "Protestant Estates",
      city: "Osnabr\xFCck",
      color: "#2d6a4f",
      spriteKey: "envoy_estates",
      priorities: "Minority worship guarantees, local self-government, and rebuilding devastated German towns.",
      initialPatience: 62,
      shippingOfferTitle: "Elbe & Weser Free-Guild Charter",
      shippingOfferDesc: "Grant Osnabr\xFCck and German river towns toll-free grain and timber shipping to rebuild faster.",
      shippingRival: "imperial",
      persuasionOptions: [
        {
          id: "es_toleration",
          label: "Defend Minority Worship Rights",
          summary: "Commit to written legal protections so families can worship peacefully without fear.",
          patienceDelta: 16,
          warThreatDelta: -4,
          peaceDelta: 5,
          cost: 1
        },
        {
          id: "es_rebuild",
          label: "Prioritize Town Reconstruction",
          summary: "Direct peace funds toward rebuilding farms, schools, and local civic halls.",
          patienceDelta: 18,
          warThreatDelta: -3,
          peaceDelta: 4,
          ripple: { swedish: -3 },
          cost: 1
        }
      ]
    }
  ];
  var TREATY_CLAUSES = [
    {
      id: "sovereignty",
      title: "Territorial Sovereignty",
      conceptId: "sovereignty",
      plainSummary: "Define clear borders and the rule that each state governs its own territory without outside interference.",
      variants: [
        {
          id: "sov_balanced",
          title: "Mutual Westphalian Sovereignty",
          description: "Recognize Dutch independence and local self-rule while keeping respectful imperial ties.",
          cost: 2,
          warThreatDelta: -10,
          peaceDelta: 18,
          envoyDeltas: { imperial: 2, french: 8, swedish: 6, dutch: 16, estates: 12 }
        },
        {
          id: "sov_imperial",
          title: "Imperial Crown Primacy",
          description: "Preserve strong central authority in Vienna with limited local concessions.",
          cost: 1,
          warThreatDelta: 8,
          peaceDelta: 10,
          envoyDeltas: { imperial: 18, french: -12, swedish: -8, dutch: -14, estates: -10 }
        },
        {
          id: "sov_fragmented",
          title: "Full Partition & Autonomy",
          description: "Strip central authority completely and transfer key frontier fortresses to France and Sweden.",
          cost: 1,
          warThreatDelta: 9,
          peaceDelta: 11,
          envoyDeltas: { imperial: -18, french: 16, swedish: 14, dutch: 8, estates: 6 }
        }
      ]
    },
    {
      id: "worship",
      title: "Minority Worship Guarantees",
      conceptId: "minority_worship",
      plainSummary: "Protect Catholic, Lutheran, and Reformed communities so faith no longer sparks continent-wide wars.",
      variants: [
        {
          id: "wor_balanced",
          title: "1624 Normal-Year Compromise",
          description: "Use 1624 as the fair baseline and guarantee private worship rights for religious minorities everywhere.",
          cost: 2,
          warThreatDelta: -11,
          peaceDelta: 18,
          envoyDeltas: { imperial: 6, french: 6, swedish: 10, dutch: 12, estates: 16 }
        },
        {
          id: "wor_strict",
          title: "Ruler's Faith Only",
          description: "Allow rulers to enforce one uniform religion in each province, with minimal minority protection.",
          cost: 1,
          warThreatDelta: 10,
          peaceDelta: 9,
          envoyDeltas: { imperial: 16, french: 4, swedish: -14, dutch: -10, estates: -18 }
        },
        {
          id: "wor_open",
          title: "Unrestricted Confessional Shift",
          description: "Immediately overturn Catholic church holdings across contested northern districts.",
          cost: 1,
          warThreatDelta: 9,
          peaceDelta: 10,
          envoyDeltas: { imperial: -18, french: -10, swedish: 14, dutch: 8, estates: 16 }
        }
      ]
    },
    {
      id: "balance",
      title: "Balance of Power Pact",
      conceptId: "balance_of_power",
      plainSummary: "Establish collective security rules so no single kingdom can conquer its neighbors unopposed.",
      variants: [
        {
          id: "bal_balanced",
          title: "Collective Guarantee of Peace",
          description: "All signatory powers pledge to mediate disputes first and defend the treaty jointly.",
          cost: 2,
          warThreatDelta: -12,
          peaceDelta: 18,
          envoyDeltas: { imperial: 6, french: 14, swedish: 10, dutch: 10, estates: 10 }
        },
        {
          id: "bal_french",
          title: "Western Coalition Watch",
          description: "Grant France permanent garrison rights along the Rhine to check imperial armies.",
          cost: 1,
          warThreatDelta: 8,
          peaceDelta: 11,
          envoyDeltas: { imperial: -16, french: 18, swedish: 6, dutch: 4, estates: -4 }
        },
        {
          id: "bal_armed",
          title: "Armed Neutrality Zones",
          description: "Keep standing armies on the borders as a deterrent rather than joint diplomacy.",
          cost: 1,
          warThreatDelta: 6,
          peaceDelta: 10,
          envoyDeltas: { imperial: 8, french: -6, swedish: 8, dutch: -8, estates: -8 }
        }
      ]
    },
    {
      id: "compensation",
      title: "War Compensation & Demobilization",
      conceptId: "mediation_summit",
      plainSummary: "Fund the peaceful withdrawal of armies without bankrupting war-torn towns.",
      variants: [
        {
          id: "comp_balanced",
          title: "Staged Demobilization Fund",
          description: "Spread fair payments across three years while armies withdraw in verified stages.",
          cost: 2,
          warThreatDelta: -10,
          peaceDelta: 17,
          envoyDeltas: { imperial: 6, french: 6, swedish: 16, dutch: 8, estates: 8 }
        },
        {
          id: "comp_heavy",
          title: "Immediate Heavy Reparations",
          description: "Pay Sweden and France immediately by levying steep emergency taxes on German estates.",
          cost: 1,
          warThreatDelta: 9,
          peaceDelta: 10,
          envoyDeltas: { imperial: -10, french: 12, swedish: 18, dutch: 2, estates: -18 }
        },
        {
          id: "comp_minimal",
          title: "Amnesty Without Payments",
          description: "Forgive all war debts immediately, leaving unpaid mercenary regiments restless.",
          cost: 1,
          warThreatDelta: 11,
          peaceDelta: 9,
          envoyDeltas: { imperial: 12, french: -10, swedish: -18, dutch: 4, estates: 12 }
        }
      ]
    },
    {
      id: "embassies",
      title: "Resident Embassies & Free Navigation",
      conceptId: "resident_embassies",
      plainSummary: "Create permanent diplomatic embassies and open river/sea trade routes so future disputes are solved by talking.",
      variants: [
        {
          id: "emb_balanced",
          title: "Permanent Embassies & Open Rivers",
          description: "Exchange resident ambassadors in every capital and lower war-era river tolls.",
          cost: 2,
          warThreatDelta: -10,
          peaceDelta: 17,
          envoyDeltas: { imperial: 8, french: 10, swedish: 8, dutch: 16, estates: 10 }
        },
        {
          id: "emb_maritime",
          title: "Merchant Guild Monopoly",
          description: "Open sea lanes exclusively for Dutch and Swedish trading companies.",
          cost: 1,
          warThreatDelta: 7,
          peaceDelta: 10,
          envoyDeltas: { imperial: -12, french: -10, swedish: 14, dutch: 18, estates: -4 }
        },
        {
          id: "emb_closed",
          title: "Limited Envoys Only",
          description: "Allow temporary crisis summits only, keeping strict border tariffs in place.",
          cost: 1,
          warThreatDelta: 6,
          peaceDelta: 9,
          envoyDeltas: { imperial: 10, french: 4, swedish: -8, dutch: -14, estates: -6 }
        }
      ]
    }
  ];
  var CONSPIRACIES = [
    {
      id: "mercenary_pact",
      title: "The Secret Mercenary Ledger",
      culprit: "swedish",
      plotSummary: "Hardline army commanders are secretly delaying troop withdrawal to force higher ransom payments.",
      exposedText: "Your Informant Network intercepted coded dispatches! A hawkish faction is funding mercenary regiments to stall the treaty unless confronted publicly.",
      confrontOptions: [
        {
          id: "public_audit",
          label: "Demand Public Accountability",
          summary: "Read the intercepted ledger aloud before all envoys and freeze unauthorized troop movements.",
          warThreatDelta: -18,
          peaceDelta: 12,
          envoyDeltas: { imperial: 10, french: 8, swedish: -6, dutch: 8, estates: 12 }
        },
        {
          id: "amnesty_disarm",
          label: "Offer Amnesty for Immediate Disarmament",
          summary: "Allow the delegation to save face in exchange for an immediate signed pledge to disband mercenaries.",
          warThreatDelta: -14,
          peaceDelta: 10,
          envoyDeltas: { imperial: 4, french: 6, swedish: 8, dutch: 6, estates: 6 }
        }
      ]
    },
    {
      id: "rhine_sabotage",
      title: "The Midnight Rhine Dispatch",
      culprit: "french",
      plotSummary: "Rival couriers are spreading forged territorial maps to provoke a walkout between Vienna and Paris.",
      exposedText: "Informants caught a courier carrying forged border maps designed to sabotage the M\xFCnster negotiations!",
      confrontOptions: [
        {
          id: "expose_forgeries",
          label: "Exhibit the Forged Maps",
          summary: "Place both real and forged maps on the table so every envoy sees the truth and commits to verified borders.",
          warThreatDelta: -18,
          peaceDelta: 12,
          envoyDeltas: { imperial: 12, french: -4, swedish: 8, dutch: 8, estates: 10 }
        },
        {
          id: "joint_verification",
          label: "Form a Joint Border Commission",
          summary: "Turn the crisis into a bipartisan map-checking committee chaired by all five delegations.",
          warThreatDelta: -15,
          peaceDelta: 13,
          envoyDeltas: { imperial: 8, french: 6, swedish: 6, dutch: 8, estates: 8 }
        }
      ]
    },
    {
      id: "osnabruck_rumor",
      title: "The Osnabr\xFCck Walkout Plot",
      culprit: "imperial",
      plotSummary: "Hardliners in M\xFCnster are secretly pressuring delegates to boycott the religious toleration vote.",
      exposedText: "Your informants uncovered a secret pledge urging delegates to boycott the Minority Worship vote and restart fighting!",
      confrontOptions: [
        {
          id: "bind_peace_oath",
          label: "Call for a Public Peace Oath",
          summary: "Halt proceedings and invite every envoy to reaffirm their commitment to ending the war in front of the full congress.",
          warThreatDelta: -18,
          peaceDelta: 13,
          envoyDeltas: { imperial: -4, french: 8, swedish: 10, dutch: 10, estates: 14 }
        },
        {
          id: "quiet_concession",
          label: "Reframe as Procedural Misunderstanding",
          summary: "Diffuse tensions gently while locking the worship vote onto next month's agenda.",
          warThreatDelta: -13,
          peaceDelta: 9,
          envoyDeltas: { imperial: 6, french: 4, swedish: 6, dutch: 6, estates: 8 }
        }
      ]
    }
  ];
  var CONCEPTS = {
    sovereignty: {
      id: "sovereignty",
      term: "Territorial Sovereignty",
      subtitle: "Self-Rule Within Clear Borders",
      plainMeaning: "Sovereignty means each country has the legal right to govern its own people and borders without outside rulers meddling in its affairs.",
      history1648: "Before 1648, overlapping kings, emperors, and religious authorities clashed over who was in charge. The Peace of Westphalia helped invent the modern idea of independent nation-states.",
      tableTip: "Drafting a balanced Sovereignty clause boosts Peace Stability and earns strong support from the Dutch Republic and Protestant Estates."
    },
    minority_worship: {
      id: "minority_worship",
      term: "Minority Worship Guarantees",
      subtitle: "Legal Protections for Different Faiths",
      plainMeaning: "A written promise that people whose religion differs from their ruler's faith can still worship peacefully in their homes and communities.",
      history1648: "The Thirty Years' War began partly over bitter religious conflicts. Westphalia recognized Catholic, Lutheran, and Reformed (Calvinist) faiths so religious differences would not trigger another continental war.",
      tableTip: "Balanced religious compromises lower War Threat sharply and keep Osnabr\xFCck's Protestant Estates cooperative."
    },
    balance_of_power: {
      id: "balance_of_power",
      term: "Balance of Power",
      subtitle: "Preventing Any Single Empire from Dominating",
      plainMeaning: "A system where countries cooperate so no one nation grows so strong that it can bully or conquer all its neighbors.",
      history1648: "European diplomats realized peace only lasted when major powers kept each other in check through treaties and alliances rather than one supreme empire.",
      tableTip: "Watch every envoy's patience ring around the table \u2014 favoring one delegation too heavily makes rivals feel threatened and raises War Threat."
    },
    mediation_summit: {
      id: "mediation_summit",
      term: "Mediation Summit",
      subtitle: "Calling a Neutral Third Party to Break a Deadlock",
      plainMeaning: "When two sides refuse to budge (a deadlock), they invite a trusted neutral referee \u2014 a mediator \u2014 to help them find middle ground.",
      history1648: "Because Catholic and Protestant delegations would not even sit in the same room at first, neutral Venetian and papal mediators shuttled proposals between M\xFCnster and Osnabr\xFCck!",
      tableTip: 'When an envoy becomes Deadlocked (patience \u2264 35%), click "Mediation Summit" to restore patience and cut War Threat.'
    },
    private_audience: {
      id: "private_audience",
      term: "Private Audience & Mercantile Rights",
      subtitle: "Quiet One-on-One Trade Diplomacy",
      plainMeaning: "Pulling an upset negotiator aside for a private conversation and offering valuable shipping or trade privileges to keep them at the table.",
      history1648: "Diplomats often resolved public standoffs behind closed doors by negotiating river tolls, port access, and merchant charters that benefited a rival's economy.",
      tableTip: 'If an envoy is at Walkout Risk (patience \u2264 25%), click their portrait and choose "Private Audience" to offer Shipping & Mercantile Rights.'
    },
    informant_network: {
      id: "informant_network",
      term: "Informant Network",
      subtitle: "Diplomatic Intelligence & Early Warning",
      plainMeaning: "A network of couriers, clerks, and observers who listen for rumors and uncover secret plots before they derail peace talks.",
      history1648: "In 1648, every delegation kept informants in taverns and print shops across M\xFCnster and Osnabr\xFCck to verify whether rivals were negotiating in good faith.",
      tableTip: "Activate your Informant Network from the bottom dock to detect hidden conspiracies before they spike War Threat."
    },
    emergency_session: {
      id: "emergency_session",
      term: "Emergency Public Session",
      subtitle: "Halting Proceedings to Confront Conspirators",
      plainMeaning: "Ringing the council bell to pause normal talks and present proof of a secret plot in front of everyone so transparency protects the peace.",
      history1648: "Public congresses invented a powerful new tool: accountability. Exposing bad-faith schemes in front of all European envoys made sabotage far harder to get away with.",
      tableTip: 'When your Informant Network exposes a conspiracy, press "Emergency Session" to confront the plotters and drop War Threat dramatically.'
    },
    resident_embassies: {
      id: "resident_embassies",
      term: "Resident Embassies",
      subtitle: "Permanent Diplomats Living Abroad",
      plainMeaning: "Instead of only sending messengers after a war starts, countries keep permanent ambassadors in each other's capitals to solve problems early.",
      history1648: "The Peace of Westphalia popularized permanent resident embassies, creating the modern diplomatic system countries still use around the world today.",
      tableTip: "Sealing the Resident Embassies clause strengthens long-term Peace Stability and calms trade-focused delegations."
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "1. The 1648 Treaty Table",
      body: "Welcome, Envoy! Around this walnut table sit five rival European delegations. Each portrait's colored ring shows their Patience. Click any envoy at any time to persuade them or check their priorities.",
      focus: "table"
    },
    {
      title: "2. Balance War Threat & Peace Stability",
      body: "Watch the top bar! If War Threat reaches 100%, the Thirty Years' War restarts and negotiations fail. Favoring one faction too much upsets rivals\u2014aim for fair compromises to raise Peace Stability.",
      focus: "meters"
    },
    {
      title: "3. Draft & Seal the 5 Treaty Clauses",
      body: 'Click "Draft Treaty" (or the parchment scroll in the center) to spend Influence and propose compromises on Sovereignty, Minority Worship, and Balance of Power. Seal all 5 clauses within 12 months to win!',
      focus: "draft"
    },
    {
      title: "4. Real-World Diplomatic Tools",
      body: "Stuck in a deadlock? Call a Mediation Summit. Envoy threatening to walk out? Click their portrait for a Private Audience with shipping rights. Suspect sabotage? Build an Informant Network and ring the bell for an Emergency Session!",
      focus: "tools"
    }
  ];

  // src/scenes/TreatyTableScene.ts
  var TreatyTableScene = class extends import_phaser.default.Scene {
    engine;
    callbacks;
    bgImage;
    candleGlow;
    scrollContainer;
    scrollSprite;
    scrollTitleText;
    scrollSubText;
    quillSprite;
    sealSlots = [];
    envoySeats = /* @__PURE__ */ new Map();
    dustMotes = [];
    dustGfx;
    elapsedTime = 0;
    onResizeBound;
    onStateChangedBound;
    onClauseSealedBound;
    onEnvoyPulseBound;
    constructor() {
      super({ key: "TreatyTableScene" });
    }
    bindRuntime(engine, callbacks) {
      this.engine = engine;
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("treaty_table_bg", "assets/backgrounds/treaty_table_bg.png");
      this.load.image("parchment_scroll", "assets/sprites/parchment_scroll.png");
      this.load.image("wax_seal", "assets/sprites/wax_seal.png");
      this.load.image("quill_inkwell", "assets/sprites/quill_inkwell.png");
      for (const e of ENVOYS) {
        this.load.image(e.spriteKey, `assets/sprites/${e.spriteKey}.png`);
      }
    }
    create() {
      this.elapsedTime = 0;
      this.sealSlots = [];
      this.envoySeats.clear();
      this.bgImage = this.add.image(0, 0, "treaty_table_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.candleGlow = this.add.graphics().setDepth(2);
      this.scrollContainer = this.add.container(0, 0).setDepth(5);
      this.scrollSprite = this.add.image(0, 0, "parchment_scroll").setOrigin(0.5, 0.5);
      this.scrollSprite.setInteractive({ useHandCursor: true });
      this.scrollSprite.on("pointerdown", () => {
        if (this.engine?.snapshot.screen === "playing") {
          this.callbacks?.onSelectScroll();
        }
      });
      this.scrollSprite.on("pointerover", () => {
        if (this.engine?.snapshot.screen === "playing") {
          this.tweens.add({ targets: this.scrollSprite, scaleX: 1.03, scaleY: 1.03, duration: 140 });
        }
      });
      this.scrollSprite.on("pointerout", () => {
        this.tweens.add({ targets: this.scrollSprite, scaleX: 1, scaleY: 1, duration: 140 });
      });
      this.scrollTitleText = this.add.text(0, -68, "PAX WESTPHALICA \u2022 1648", {
        fontFamily: "MedievalSharp, Georgia, serif",
        fontSize: "19px",
        color: "#3a2414",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.scrollSubText = this.add.text(0, -45, "Click scroll to draft & seal treaty clauses", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "12.5px",
        color: "#6b4c30",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.scrollContainer.add([this.scrollSprite, this.scrollTitleText, this.scrollSubText]);
      const slotPositions = [
        { x: -116, y: 2 },
        { x: 0, y: 2 },
        { x: 116, y: 2 },
        { x: -64, y: 74 },
        { x: 64, y: 74 }
      ];
      const shortLabels = ["Sovereignty", "Worship", "Balance", "Demob.", "Embassies"];
      for (let i = 0; i < TREATY_CLAUSES.length; i++) {
        const pos = slotPositions[i];
        const slotGfx = this.add.graphics();
        slotGfx.lineStyle(2, 10188614, 0.55);
        slotGfx.strokeCircle(pos.x, pos.y, 26);
        slotGfx.fillStyle(14205334, 0.45);
        slotGfx.fillCircle(pos.x, pos.y, 24);
        const sealImg = this.add.image(pos.x, pos.y, "wax_seal").setOrigin(0.5, 0.5).setScale(0.24).setVisible(false);
        const label = this.add.text(pos.x, pos.y + 34, shortLabels[i], {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#3a2414",
          align: "center"
        }).setOrigin(0.5, 0.5);
        this.scrollContainer.add([slotGfx, sealImg, label]);
        this.sealSlots.push({ slotGfx, sealImg, label });
      }
      this.quillSprite = this.add.image(205, 88, "quill_inkwell").setOrigin(0.5, 0.5).setScale(0.46);
      this.scrollContainer.add(this.quillSprite);
      for (const cfg of ENVOYS) {
        const container = this.add.container(0, 0).setDepth(10);
        const ringGfx = this.add.graphics();
        const portrait = this.add.image(0, 0, cfg.spriteKey).setOrigin(0.5, 0.5);
        portrait.setInteractive({ useHandCursor: true });
        portrait.on("pointerdown", () => {
          if (this.engine?.snapshot.screen === "playing") {
            this.callbacks?.onSelectEnvoy(cfg.id);
          }
        });
        portrait.on("pointerover", () => {
          if (this.engine?.snapshot.screen === "playing") {
            this.tweens.add({ targets: container, scaleX: seat.baseScale * 1.07, scaleY: seat.baseScale * 1.07, duration: 120 });
          }
        });
        portrait.on("pointerout", () => {
          this.tweens.add({ targets: container, scaleX: seat.baseScale, scaleY: seat.baseScale, duration: 120 });
        });
        const namePlateBg = this.add.graphics();
        const nameText = this.add.text(0, 68, cfg.faction, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#fff6e4",
          align: "center"
        }).setOrigin(0.5, 0.5);
        const statusText = this.add.text(0, 86, "Patience 65%", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#e8c36b",
          align: "center"
        }).setOrigin(0.5, 0.5);
        container.add([ringGfx, portrait, namePlateBg, nameText, statusText]);
        const seat = {
          id: cfg.id,
          container,
          portrait,
          ringGfx,
          namePlateBg,
          nameText,
          statusText,
          baseScale: 1
        };
        this.envoySeats.set(cfg.id, seat);
      }
      this.dustGfx = this.add.graphics().setDepth(15);
      this.dustMotes = [];
      for (let i = 0; i < 24; i++) {
        this.dustMotes.push({
          x: Math.random() * this.scale.width,
          y: Math.random() * this.scale.height,
          vx: (Math.random() - 0.5) * 10,
          vy: -4 - Math.random() * 8,
          r: 1.2 + Math.random() * 1.8,
          a: 0.18 + Math.random() * 0.3
        });
      }
      this.onResizeBound = () => this.layoutTable();
      this.scale.on("resize", this.onResizeBound);
      if (this.engine) {
        this.onStateChangedBound = (snap) => this.syncVisuals(snap);
        this.onClauseSealedBound = (_id, idx) => this.playSealStampAnimation(idx);
        this.onEnvoyPulseBound = (eid, pos) => this.playEnvoyPulse(eid, pos);
        this.engine.on("stateChanged", this.onStateChangedBound);
        this.engine.on("clauseSealed", this.onClauseSealedBound);
        this.engine.on("envoyPulse", this.onEnvoyPulseBound);
      }
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.engine) {
          if (this.onStateChangedBound) this.engine.off("stateChanged", this.onStateChangedBound);
          if (this.onClauseSealedBound) this.engine.off("clauseSealed", this.onClauseSealedBound);
          if (this.onEnvoyPulseBound) this.engine.off("envoyPulse", this.onEnvoyPulseBound);
        }
      });
      this.layoutTable();
      if (this.engine) {
        this.syncVisuals(this.engine.snapshot);
      }
    }
    layoutTable() {
      const w = this.scale.width;
      const h = this.scale.height;
      const cx = w / 2;
      const cy = h / 2 + 4;
      const isPortrait = h > w * 1.05;
      const isCompact = w < 780 || h < 500;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const scrollScale = isPortrait ? import_phaser.default.Math.Clamp(w / 650, 0.5, 0.78) : import_phaser.default.Math.Clamp(Math.min(w / 1380, h / 820), 0.48, 0.86);
      this.scrollContainer.setPosition(cx, cy).setScale(scrollScale);
      const seatScale = isPortrait ? import_phaser.default.Math.Clamp(w / 560, 0.5, 0.72) : import_phaser.default.Math.Clamp(Math.min(w / 1280, h / 740), 0.52, 0.88);
      const safeTop = isPortrait ? 154 : isCompact ? 96 : 112;
      const safeBottom = h - (isPortrait ? 204 : isCompact ? 94 : 108);
      const usableH = Math.max(180, safeBottom - safeTop);
      const coords = isPortrait ? {
        imperial: { x: w * 0.25, y: safeTop + usableH * 0.14 },
        french: { x: w * 0.75, y: safeTop + usableH * 0.14 },
        swedish: { x: w * 0.18, y: safeTop + usableH * 0.82 },
        dutch: { x: w * 0.5, y: safeTop + usableH * 0.86 },
        estates: { x: w * 0.82, y: safeTop + usableH * 0.82 }
      } : {
        imperial: { x: cx - Math.min(w * 0.34, 410), y: safeTop + usableH * 0.24 },
        french: { x: cx + Math.min(w * 0.34, 410), y: safeTop + usableH * 0.24 },
        swedish: { x: cx - Math.min(w * 0.34, 410), y: safeTop + usableH * 0.76 },
        dutch: { x: cx, y: safeTop + usableH * 0.86 },
        estates: { x: cx + Math.min(w * 0.34, 410), y: safeTop + usableH * 0.76 }
      };
      this.scrollContainer.setPosition(cx, isPortrait ? safeTop + usableH * 0.47 : safeTop + usableH * 0.36);
      for (const cfg of ENVOYS) {
        const seat = this.envoySeats.get(cfg.id);
        if (!seat) continue;
        seat.baseScale = seatScale;
        seat.container.setPosition(coords[cfg.id].x, coords[cfg.id].y).setScale(seatScale);
        seat.portrait.setScale(0.46);
      }
    }
    syncVisuals(snap) {
      for (let i = 0; i < TREATY_CLAUSES.length; i++) {
        const clause = TREATY_CLAUSES[i];
        const slot = this.sealSlots[i];
        if (!slot) continue;
        const isSealed = Boolean(snap.sealedClauses[clause.id]);
        slot.sealImg.setVisible(isSealed);
      }
      for (const cfg of ENVOYS) {
        const seat = this.envoySeats.get(cfg.id);
        const st = snap.envoys[cfg.id];
        if (!seat || !st) continue;
        seat.portrait.setAlpha(st.walkedOut ? 0.38 : 1);
        seat.ringGfx.clear();
        const radius = 64;
        seat.ringGfx.fillStyle(1773834, 0.62);
        seat.ringGfx.fillCircle(0, 0, radius + 4);
        const factionHex = import_phaser.default.Display.Color.HexStringToColor(cfg.color).color;
        seat.ringGfx.lineStyle(5, factionHex, 0.38);
        seat.ringGfx.strokeCircle(0, 0, radius);
        const arcColor = st.walkedOut ? 6710886 : st.walkoutRisk ? 14695998 : st.deadlocked ? 15044134 : 5420936;
        const endAngle = -Math.PI / 2 + Math.PI * 2 * Math.max(0, st.patience) / 100;
        seat.ringGfx.lineStyle(6, arcColor, 0.95);
        seat.ringGfx.beginPath();
        seat.ringGfx.arc(0, 0, radius, -Math.PI / 2, endAngle, false);
        seat.ringGfx.strokePath();
        seat.namePlateBg.clear();
        seat.namePlateBg.fillStyle(2036491, 0.88);
        seat.namePlateBg.lineStyle(1.5, 13146940, 0.75);
        seat.namePlateBg.fillRoundedRect(-76, 56, 152, 42, 7);
        seat.namePlateBg.strokeRoundedRect(-76, 56, 152, 42, 7);
        if (st.walkedOut) {
          seat.statusText.setText("WALKED OUT").setColor("#ff7b7b");
        } else if (st.walkoutRisk) {
          seat.statusText.setText(`WALKOUT RISK (${st.patience}%)`).setColor("#ff6b6b");
        } else if (st.deadlocked) {
          seat.statusText.setText(`DEADLOCK (${st.patience}%)`).setColor("#ffb74d");
        } else {
          seat.statusText.setText(`Patience ${st.patience}%`).setColor("#e8c36b");
        }
      }
    }
    playSealStampAnimation(clauseIndex) {
      const slot = this.sealSlots[clauseIndex];
      if (!slot) return;
      slot.sealImg.setVisible(true).setScale(0.46).setAlpha(0.2);
      this.tweens.add({
        targets: slot.sealImg,
        scale: 0.24,
        alpha: 1,
        duration: 280,
        ease: "Back.Out"
      });
      this.cameras.main.shake(140, 4e-3);
    }
    playEnvoyPulse(envoyId, positive) {
      const seat = this.envoySeats.get(envoyId);
      if (!seat) return;
      const tintColor = positive ? 9819570 : 16741775;
      seat.portrait.setTint(tintColor);
      this.time.delayedCall(260, () => {
        if (seat.portrait && seat.portrait.scene) {
          seat.portrait.clearTint();
        }
      });
      this.tweens.add({
        targets: seat.container,
        scaleX: seat.baseScale * 1.09,
        scaleY: seat.baseScale * 1.09,
        yoyo: true,
        duration: 150,
        ease: "Sine.InOut"
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsedTime += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      const flicker = 0.09 + Math.sin(this.elapsedTime * 3.1) * 0.02 + Math.sin(this.elapsedTime * 7.3) * 0.01;
      this.candleGlow.clear();
      this.candleGlow.fillStyle(16763238, flicker);
      this.candleGlow.fillCircle(w * 0.5, h * 0.46, Math.min(w, h) * 0.34);
      if (this.quillSprite) {
        this.quillSprite.setRotation(Math.sin(this.elapsedTime * 1.4) * 0.025);
      }
      this.dustGfx.clear();
      for (const m of this.dustMotes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        this.dustGfx.fillStyle(16309916, m.a);
        this.dustGfx.fillCircle(m.x, m.y, m.r);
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

  // src/systems/diplomacyEngine.ts
  var STORAGE_KEY_BEST = "westphalia_best_score";
  var STORAGE_KEY_CONCEPTS = "westphalia_seen_concepts";
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, Math.round(v)));
  }
  var DiplomacyEngine = class extends eventemitter3_default {
    snapshot;
    conspiracyQueue = [];
    constructor() {
      super();
      this.snapshot = this.createInitialState(false);
      void this.hydratePersistentRecords();
    }
    async hydratePersistentRecords() {
      const best = await loadState(STORAGE_KEY_BEST, 0);
      const seen = await loadState(STORAGE_KEY_CONCEPTS, []);
      if (Number.isFinite(best) && best > this.snapshot.bestScore) {
        this.snapshot.bestScore = best;
      }
      if (Array.isArray(seen) && seen.length > 0) {
        const merged = /* @__PURE__ */ new Set([...this.snapshot.seenConcepts, ...seen]);
        this.snapshot.seenConcepts = Array.from(merged);
      }
      this.emitChange();
    }
    createInitialState(skipTutorial) {
      const envoys = {};
      for (const cfg of ENVOYS) {
        envoys[cfg.id] = {
          id: cfg.id,
          patience: cfg.initialPatience,
          deadlocked: false,
          walkoutRisk: false,
          walkedOut: false,
          persuadedThisTurn: false,
          privateAudienceUsed: false
        };
      }
      this.conspiracyQueue = CONSPIRACIES.map((c) => c.id);
      return {
        screen: "title",
        outcome: "none",
        endReason: "",
        turn: 1,
        maxTurns: 12,
        capital: 4,
        maxCapital: 4,
        warThreat: 35,
        peaceStability: 20,
        score: 0,
        sealedClauses: {},
        envoys,
        informantActive: false,
        informantTurnsLeft: 0,
        activeConspiracyId: null,
        conspiracyExposed: false,
        conspiraciesResolved: 0,
        mediationCooldown: 0,
        seenConcepts: this.snapshot ? [...this.snapshot.seenConcepts] : [],
        tutorialActive: !skipTutorial,
        tutorialStep: 0,
        bestScore: this.snapshot ? this.snapshot.bestScore : 0
      };
    }
    startNewGame(skipTutorial = false) {
      const best = this.snapshot.bestScore;
      const seen = [...this.snapshot.seenConcepts];
      this.snapshot = this.createInitialState(skipTutorial);
      this.snapshot.screen = "playing";
      this.snapshot.bestScore = best;
      this.snapshot.seenConcepts = seen;
      this.recomputeScore();
      this.emitChange();
    }
    returnToTitle() {
      this.snapshot.screen = "title";
      this.emitChange();
    }
    advanceTutorial() {
      if (!this.snapshot.tutorialActive) return;
      if (this.snapshot.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.snapshot.tutorialStep += 1;
      } else {
        this.snapshot.tutorialActive = false;
        this.emit("toast", "Congress in session! Draft a treaty clause or speak with an envoy.");
      }
      this.emitChange();
    }
    skipTutorial() {
      this.snapshot.tutorialActive = false;
      this.emitChange();
    }
    triggerConceptIfNew(conceptId) {
      if (!CONCEPTS[conceptId]) return;
      if (this.snapshot.seenConcepts.includes(conceptId)) return;
      this.snapshot.seenConcepts.push(conceptId);
      void saveState(STORAGE_KEY_CONCEPTS, this.snapshot.seenConcepts);
      this.emit("conceptExplain", conceptId);
    }
    draftClause(clauseId, variantId) {
      if (this.snapshot.screen !== "playing") return false;
      if (this.snapshot.sealedClauses[clauseId]) return false;
      const clauseIndex = TREATY_CLAUSES.findIndex((c) => c.id === clauseId);
      const clause = TREATY_CLAUSES[clauseIndex];
      if (!clause) return false;
      const variant = clause.variants.find((v) => v.id === variantId);
      if (!variant) return false;
      if (this.snapshot.capital < variant.cost) {
        this.emit("toast", "Not enough Influence this month. End Month to refresh Influence.");
        return false;
      }
      this.snapshot.capital -= variant.cost;
      this.snapshot.sealedClauses[clauseId] = variantId;
      this.snapshot.warThreat = clamp(this.snapshot.warThreat + variant.warThreatDelta, 0, 100);
      this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + variant.peaceDelta, 0, 100);
      for (const [eid, delta] of Object.entries(variant.envoyDeltas)) {
        this.adjustEnvoyPatience(eid, delta);
      }
      this.emit("clauseSealed", clauseId, clauseIndex);
      this.emit("toast", `Sealed: ${clause.title} (${variant.title})`);
      this.triggerConceptIfNew(clause.conceptId);
      this.checkEndConditions();
      this.recomputeScore();
      this.emitChange();
      return true;
    }
    persuadeEnvoy(envoyId, optionId) {
      if (this.snapshot.screen !== "playing") return false;
      const envoyState = this.snapshot.envoys[envoyId];
      const envoyCfg = ENVOYS.find((e) => e.id === envoyId);
      if (!envoyState || !envoyCfg || envoyState.walkedOut) return false;
      if (envoyState.persuadedThisTurn) {
        this.emit("toast", `${envoyCfg.name} has already met with you this month.`);
        return false;
      }
      const opt = envoyCfg.persuasionOptions.find((o) => o.id === optionId);
      if (!opt) return false;
      if (this.snapshot.capital < opt.cost) {
        this.emit("toast", "Not enough Influence this month.");
        return false;
      }
      this.snapshot.capital -= opt.cost;
      envoyState.persuadedThisTurn = true;
      this.adjustEnvoyPatience(envoyId, opt.patienceDelta);
      this.snapshot.warThreat = clamp(this.snapshot.warThreat + opt.warThreatDelta, 0, 100);
      this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + opt.peaceDelta, 0, 100);
      if (opt.ripple) {
        for (const [otherId, delta] of Object.entries(opt.ripple)) {
          if (typeof delta === "number") {
            this.adjustEnvoyPatience(otherId, delta);
          }
        }
      }
      this.emit("toast", `${envoyCfg.name} appreciated "${opt.label}".`);
      this.checkEndConditions();
      this.recomputeScore();
      this.emitChange();
      return true;
    }
    holdPrivateAudience(envoyId) {
      if (this.snapshot.screen !== "playing") return false;
      const envoyState = this.snapshot.envoys[envoyId];
      const envoyCfg = ENVOYS.find((e) => e.id === envoyId);
      if (!envoyState || !envoyCfg || envoyState.walkedOut) return false;
      if (this.snapshot.capital < 1) {
        this.emit("toast", "Need 1 Influence to grant a Private Audience charter.");
        return false;
      }
      this.snapshot.capital -= 1;
      envoyState.privateAudienceUsed = true;
      this.adjustEnvoyPatience(envoyId, 34);
      this.adjustEnvoyPatience(envoyCfg.shippingRival, -6);
      this.snapshot.warThreat = clamp(this.snapshot.warThreat - 8, 0, 100);
      this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + 5, 0, 100);
      this.emit("toast", `Private Audience! ${envoyCfg.name} accepted ${envoyCfg.shippingOfferTitle}.`);
      this.triggerConceptIfNew("private_audience");
      this.recomputeScore();
      this.emitChange();
      return true;
    }
    callMediationSummit() {
      if (this.snapshot.screen !== "playing") return false;
      if (this.snapshot.mediationCooldown > 0) {
        this.emit("toast", `Neutral mediators need ${this.snapshot.mediationCooldown} more month(s) to prepare.`);
        return false;
      }
      if (this.snapshot.capital < 1) {
        this.emit("toast", "Need 1 Influence to convene a Mediation Summit.");
        return false;
      }
      this.snapshot.capital -= 1;
      this.snapshot.mediationCooldown = 2;
      let brokenDeadlocks = 0;
      for (const cfg of ENVOYS) {
        const st = this.snapshot.envoys[cfg.id];
        if (st.walkedOut) continue;
        if (st.deadlocked || st.patience <= 45) {
          this.adjustEnvoyPatience(cfg.id, 22);
          brokenDeadlocks += 1;
        } else {
          this.adjustEnvoyPatience(cfg.id, 8);
        }
      }
      this.snapshot.warThreat = clamp(this.snapshot.warThreat - (brokenDeadlocks > 0 ? 14 : 9), 0, 100);
      this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + 7, 0, 100);
      this.emit("bellSound");
      this.emit(
        "toast",
        brokenDeadlocks > 0 ? `Neutral Mediation Summit broke ${brokenDeadlocks} deadlock(s) and cooled War Threat!` : "Neutral mediators calmed tensions across the table."
      );
      this.triggerConceptIfNew("mediation_summit");
      this.recomputeScore();
      this.emitChange();
      return true;
    }
    activateInformantNetwork() {
      if (this.snapshot.screen !== "playing") return false;
      if (this.snapshot.capital < 2) {
        this.emit("toast", "Need 2 Influence to fund the Informant Network.");
        return false;
      }
      this.snapshot.capital -= 2;
      this.snapshot.informantActive = true;
      this.snapshot.informantTurnsLeft = Math.max(this.snapshot.informantTurnsLeft, 4);
      this.triggerConceptIfNew("informant_network");
      if (this.snapshot.activeConspiracyId && !this.snapshot.conspiracyExposed) {
        this.snapshot.conspiracyExposed = true;
        this.emit("crisisSound");
        this.emit("toast", "Informants intercepted a secret conspiracy! Call an Emergency Session!");
      } else {
        this.emit("toast", "Informant Network active across M\xFCnster & Osnabr\xFCck for 4 months.");
      }
      this.recomputeScore();
      this.emitChange();
      return true;
    }
    getActiveConspiracy() {
      if (!this.snapshot.activeConspiracyId) return null;
      return CONSPIRACIES.find((c) => c.id === this.snapshot.activeConspiracyId) ?? null;
    }
    resolveEmergencySession(optionId) {
      if (this.snapshot.screen !== "playing") return false;
      const conspiracy = this.getActiveConspiracy();
      if (!conspiracy || !this.snapshot.conspiracyExposed) return false;
      const opt = conspiracy.confrontOptions.find((o) => o.id === optionId);
      if (!opt) return false;
      this.snapshot.warThreat = clamp(this.snapshot.warThreat + opt.warThreatDelta, 0, 100);
      this.snapshot.peaceStability = clamp(this.snapshot.peaceStability + opt.peaceDelta, 0, 100);
      for (const [eid, delta] of Object.entries(opt.envoyDeltas)) {
        if (typeof delta === "number") {
          this.adjustEnvoyPatience(eid, delta);
        }
      }
      this.snapshot.activeConspiracyId = null;
      this.snapshot.conspiracyExposed = false;
      this.snapshot.conspiraciesResolved += 1;
      this.emit("bellSound");
      this.emit("toast", `Emergency Session succeeded: "${conspiracy.title}" neutralized!`);
      this.triggerConceptIfNew("emergency_session");
      this.checkEndConditions();
      this.recomputeScore();
      this.emitChange();
      return true;
    }
    endTurn() {
      if (this.snapshot.screen !== "playing") return;
      if (this.snapshot.activeConspiracyId) {
        this.snapshot.warThreat = clamp(this.snapshot.warThreat + 10, 0, 100);
        this.emit("crisisSound");
        this.emit(
          "toast",
          this.snapshot.conspiracyExposed ? "An exposed conspiracy went unchallenged! War Threat +10%." : "Unseen rumors stir hawkish generals in the shadows... War Threat +10%."
        );
      }
      let angryCount = 0;
      for (const cfg of ENVOYS) {
        const st = this.snapshot.envoys[cfg.id];
        if (st.walkedOut) continue;
        st.persuadedThisTurn = false;
        const drift = -4;
        st.patience = clamp(st.patience + drift, 0, 100);
        if (st.patience <= 10) {
          st.walkedOut = true;
          st.deadlocked = false;
          st.walkoutRisk = false;
          this.snapshot.warThreat = clamp(this.snapshot.warThreat + 18, 0, 100);
          this.emit("crisisSound");
          this.emit("toast", `${cfg.name} walked out of the congress! War Threat +18%!`);
        } else {
          this.syncEnvoyFlags(st);
          if (st.deadlocked) angryCount += 1;
        }
      }
      if (angryCount > 0) {
        const extraThreat = angryCount * 4;
        this.snapshot.warThreat = clamp(this.snapshot.warThreat + extraThreat, 0, 100);
      }
      this.snapshot.turn += 1;
      const sealedCount = Object.keys(this.snapshot.sealedClauses).length;
      this.snapshot.maxCapital = sealedCount >= 3 ? 5 : 4;
      this.snapshot.capital = this.snapshot.maxCapital;
      if (this.snapshot.mediationCooldown > 0) {
        this.snapshot.mediationCooldown -= 1;
      }
      if (this.snapshot.informantActive) {
        this.snapshot.informantTurnsLeft -= 1;
        if (this.snapshot.informantTurnsLeft <= 0) {
          this.snapshot.informantActive = false;
          this.snapshot.informantTurnsLeft = 0;
        }
      }
      if (!this.snapshot.activeConspiracyId && (this.snapshot.turn === 3 || this.snapshot.turn === 6 || this.snapshot.turn === 9) && this.conspiracyQueue.length > 0) {
        const nextId = this.conspiracyQueue.shift();
        this.snapshot.activeConspiracyId = nextId;
        if (this.snapshot.informantActive) {
          this.snapshot.conspiracyExposed = true;
          this.emit("crisisSound");
          this.emit("toast", "Informant Network exposed a secret conspiracy! Ring the bell for an Emergency Session!");
        } else {
          this.snapshot.conspiracyExposed = false;
          this.emit("toast", "Whispers in the tavern halls... Consider funding an Informant Network.");
        }
      }
      this.checkEndConditions();
      this.recomputeScore();
      this.emitChange();
    }
    adjustEnvoyPatience(envoyId, delta) {
      const st = this.snapshot.envoys[envoyId];
      if (!st || st.walkedOut) return;
      st.patience = clamp(st.patience + delta, 0, 100);
      this.syncEnvoyFlags(st);
      if (delta !== 0) {
        this.emit("envoyPulse", envoyId, delta > 0);
      }
    }
    syncEnvoyFlags(st) {
      st.deadlocked = !st.walkedOut && st.patience <= 38;
      st.walkoutRisk = !st.walkedOut && st.patience <= 26;
    }
    checkEndConditions() {
      if (this.snapshot.screen !== "playing") return;
      const sealedCount = Object.keys(this.snapshot.sealedClauses).length;
      const walkouts = Object.values(this.snapshot.envoys).filter((e) => e.walkedOut).length;
      if (sealedCount >= TREATY_CLAUSES.length && this.snapshot.warThreat < 100) {
        this.snapshot.screen = "gameover";
        this.snapshot.outcome = "victory";
        this.snapshot.endReason = "All five pillars of the Peace of Westphalia are sealed! Europe enters a new era of sovereign states and modern diplomacy.";
        this.recomputeScore();
        this.saveBestScore();
        this.emit("victorySound");
        return;
      }
      if (this.snapshot.warThreat >= 100) {
        this.snapshot.screen = "gameover";
        this.snapshot.outcome = "defeat";
        this.snapshot.endReason = "War Threat reached 100%. Rival armies marched back onto the field and the congress collapsed.";
        this.recomputeScore();
        this.saveBestScore();
        this.emit("crisisSound");
        return;
      }
      if (walkouts >= 2) {
        this.snapshot.screen = "gameover";
        this.snapshot.outcome = "defeat";
        this.snapshot.endReason = "Two delegations walked out permanently, shattering the peace congress before a treaty could be signed.";
        this.recomputeScore();
        this.saveBestScore();
        this.emit("crisisSound");
        return;
      }
      if (this.snapshot.turn > this.snapshot.maxTurns) {
        this.snapshot.screen = "gameover";
        this.snapshot.outcome = "defeat";
        this.snapshot.endReason = "Winter fell at the end of 1648 with key treaty clauses still unsealed. Exhausted rulers resumed hostilities.";
        this.recomputeScore();
        this.saveBestScore();
        this.emit("crisisSound");
      }
    }
    recomputeScore() {
      const sealedCount = Object.keys(this.snapshot.sealedClauses).length;
      const avgPatience = Object.values(this.snapshot.envoys).reduce((acc, e) => acc + (e.walkedOut ? 0 : e.patience), 0) / ENVOYS.length;
      const base = sealedCount * 160 + this.snapshot.peaceStability * 4 + (100 - this.snapshot.warThreat) * 3 + Math.round(avgPatience * 2) + this.snapshot.conspiraciesResolved * 120;
      const turnBonus = this.snapshot.outcome === "victory" ? (this.snapshot.maxTurns - this.snapshot.turn + 1) * 45 : 0;
      this.snapshot.score = Math.max(0, base + turnBonus);
    }
    saveBestScore() {
      if (this.snapshot.score > this.snapshot.bestScore) {
        this.snapshot.bestScore = this.snapshot.score;
        void saveState(STORAGE_KEY_BEST, this.snapshot.bestScore);
      }
    }
    hasAnyDeadlock() {
      return Object.values(this.snapshot.envoys).some((e) => !e.walkedOut && e.deadlocked);
    }
    hasAnyWalkoutRisk() {
      return Object.values(this.snapshot.envoys).some((e) => !e.walkedOut && e.walkoutRisk);
    }
    emitChange() {
      this.emit("stateChanged", this.snapshot);
    }
  };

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

  // src/systems/sound.ts
  var SoundSystem = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "westphalia_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async unlockAndStart() {
      this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load({
          bgm: "assets/audio/westphalia_chamber_bgm.mp3",
          click: "assets/audio/sfx_click.wav",
          quill: "assets/audio/sfx_quill.wav",
          seal: "assets/audio/sfx_seal.wav",
          parchment: "assets/audio/sfx_parchment.wav",
          bell: "assets/audio/sfx_bell.wav",
          alert: "assets/audio/sfx_alert.wav",
          victory: "assets/audio/sfx_victory.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(key, volume = 0.7) {
      if (!this.loaded) return;
      this.audio.playSfx(key, { volume, jitter: 0.04 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/ui/DiplomacyUI.ts
  var DiplomacyUI = class {
    engine;
    sound;
    titleOverlay = document.getElementById("title-overlay");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    alertBanner = document.getElementById("alert-banner");
    alertText = document.getElementById("alert-text");
    alertActionBtn = document.getElementById("alert-action-btn");
    hudTurn = document.getElementById("hud-turn");
    hudCapital = document.getElementById("hud-capital");
    hudSealed = document.getElementById("hud-sealed");
    hudThreatVal = document.getElementById("hud-threat-val");
    hudThreatBar = document.getElementById("hud-threat-bar");
    hudPeaceVal = document.getElementById("hud-peace-val");
    hudPeaceBar = document.getElementById("hud-peace-bar");
    btnStartGame = document.getElementById("btn-start-game");
    btnStartSkipTut = document.getElementById("btn-start-skip-tut");
    btnDraftTreaty = document.getElementById("btn-draft-treaty");
    btnMediation = document.getElementById("btn-mediation");
    btnInformants = document.getElementById("btn-informants");
    btnEmergencySession = document.getElementById("btn-emergency-session");
    btnNextTurn = document.getElementById("btn-next-turn");
    btnLexicon = document.getElementById("btn-lexicon");
    btnMute = document.getElementById("btn-mute");
    tutorialCard = document.getElementById("tutorial-card");
    tutStepLabel = document.getElementById("tut-step-label");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutSkip = document.getElementById("tut-skip");
    tutNext = document.getElementById("tut-next");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalContent = document.getElementById("modal-content");
    conceptBackdrop = document.getElementById("concept-backdrop");
    conceptContent = document.getElementById("concept-content");
    toastFeed = document.getElementById("toast-feed");
    activeModalKind = "none";
    activeEnvoyId = null;
    conceptQueue = [];
    activeConceptId = null;
    constructor(engine, sound) {
      this.engine = engine;
      this.sound = sound;
      this.bindEvents();
      this.renderState(this.engine.snapshot);
    }
    bindEvents() {
      const startWithAudio = (skipTutorial) => {
        void this.sound.unlockAndStart();
        this.sound.play("parchment", 0.7);
        this.engine.startNewGame(skipTutorial);
      };
      this.btnStartGame.addEventListener("click", () => startWithAudio(false));
      this.btnStartSkipTut.addEventListener("click", () => startWithAudio(true));
      this.btnDraftTreaty.addEventListener("click", () => {
        this.sound.play("parchment", 0.65);
        this.openTreatyModal();
      });
      this.btnMediation.addEventListener("click", () => {
        this.sound.play("click", 0.6);
        this.openMediationModal();
      });
      this.btnInformants.addEventListener("click", () => {
        this.sound.play("quill", 0.65);
        this.engine.activateInformantNetwork();
      });
      this.btnEmergencySession.addEventListener("click", () => {
        this.sound.play("bell", 0.75);
        this.openEmergencySessionModal();
      });
      this.btnNextTurn.addEventListener("click", () => {
        this.sound.play("parchment", 0.6);
        this.closeModal();
        this.engine.endTurn();
      });
      this.btnLexicon.addEventListener("click", () => {
        this.sound.play("click", 0.6);
        this.openLexiconModal();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "Audio: Off" : "Audio: On";
      });
      this.tutSkip.addEventListener("click", () => {
        this.sound.play("click", 0.55);
        this.engine.skipTutorial();
      });
      this.tutNext.addEventListener("click", () => {
        this.sound.play("click", 0.6);
        this.engine.advanceTutorial();
      });
      this.modalBackdrop.addEventListener("click", (ev) => {
        if (ev.target === this.modalBackdrop && this.activeModalKind !== "end") {
          this.closeModal();
        }
      });
      this.engine.on("stateChanged", (snap) => this.renderState(snap));
      this.engine.on("clauseSealed", () => this.sound.play("seal", 0.85));
      this.engine.on("crisisSound", () => this.sound.play("alert", 0.75));
      this.engine.on("bellSound", () => this.sound.play("bell", 0.8));
      this.engine.on("victorySound", () => this.sound.play("victory", 0.85));
      this.engine.on("toast", (msg) => this.pushToast(msg));
      this.engine.on("conceptExplain", (cid) => this.enqueueConceptPopup(cid));
    }
    renderState(snap) {
      const isTitle = snap.screen === "title";
      const isPlaying = snap.screen === "playing";
      const isGameOver = snap.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudTop.classList.toggle("hidden", isTitle);
      this.hudBottom.classList.toggle("hidden", !isPlaying);
      const monthNames = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec"
      ];
      const mName = monthNames[Math.min(snap.turn - 1, 11)] ?? "Dec";
      this.hudTurn.textContent = `${mName} (${Math.min(snap.turn, snap.maxTurns)}/${snap.maxTurns})`;
      this.hudCapital.textContent = `${snap.capital} / ${snap.maxCapital}`;
      this.hudSealed.textContent = `${Object.keys(snap.sealedClauses).length} / ${TREATY_CLAUSES.length}`;
      this.hudThreatVal.textContent = `${snap.warThreat}%`;
      this.hudThreatBar.style.width = `${snap.warThreat}%`;
      this.hudThreatBar.style.backgroundColor = snap.warThreat >= 75 ? "#c62828" : snap.warThreat >= 50 ? "#d86c1c" : "#c89b3c";
      this.hudPeaceVal.textContent = `${snap.peaceStability}%`;
      this.hudPeaceBar.style.width = `${snap.peaceStability}%`;
      this.hudPeaceBar.style.backgroundColor = "#3a8f6a";
      this.btnMute.textContent = this.sound.isMuted() ? "Audio: Off" : "Audio: On";
      const hasDeadlock = this.engine.hasAnyDeadlock();
      this.btnMediation.disabled = snap.mediationCooldown > 0 || snap.capital < 1;
      this.btnMediation.classList.toggle("urgent", hasDeadlock && snap.mediationCooldown === 0);
      this.btnMediation.textContent = snap.mediationCooldown > 0 ? `Mediation (${snap.mediationCooldown}m)` : hasDeadlock ? "Mediation Summit!" : "Mediation Summit";
      this.btnInformants.disabled = snap.capital < 2;
      this.btnInformants.textContent = snap.informantActive ? `Informants (${snap.informantTurnsLeft}m)` : "Informant Network (2)";
      const showEmergency = Boolean(snap.activeConspiracyId && snap.conspiracyExposed);
      this.btnEmergencySession.classList.toggle("hidden", !showEmergency);
      this.btnEmergencySession.classList.toggle("urgent", showEmergency);
      this.updateAlertBanner(snap, showEmergency, hasDeadlock);
      if (isPlaying && snap.tutorialActive) {
        const step = TUTORIAL_STEPS[snap.tutorialStep];
        if (step) {
          this.tutorialCard.classList.remove("hidden");
          this.tutStepLabel.textContent = `Guided Briefing ${snap.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
          this.tutTitle.textContent = step.title;
          this.tutBody.textContent = step.body;
          this.tutNext.textContent = snap.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Begin Diplomacy" : "Next Step";
        }
      } else {
        this.tutorialCard.classList.add("hidden");
      }
      if (isPlaying) {
        if (this.activeModalKind === "treaty") this.openTreatyModal();
        else if (this.activeModalKind === "envoy" && this.activeEnvoyId) this.openEnvoyModal(this.activeEnvoyId);
        else if (this.activeModalKind === "mediation") this.openMediationModal();
      }
      if (isGameOver && this.activeModalKind !== "end") {
        this.openEndGameModal(snap);
      }
    }
    updateAlertBanner(snap, showEmergency, hasDeadlock) {
      if (snap.screen !== "playing") {
        this.alertBanner.classList.add("hidden");
        return;
      }
      const walkoutEnvoy = ENVOYS.find((e) => snap.envoys[e.id]?.walkoutRisk);
      if (showEmergency) {
        const c = this.engine.getActiveConspiracy();
        this.alertText.textContent = `Conspiracy Exposed: ${c?.title ?? "Secret Plot"}! Halt proceedings in an Emergency Session.`;
        this.alertActionBtn.textContent = "Convene Session";
        this.alertActionBtn.onclick = () => {
          this.sound.play("bell", 0.75);
          this.openEmergencySessionModal();
        };
        this.alertBanner.classList.remove("hidden");
        return;
      }
      if (walkoutEnvoy) {
        this.alertText.textContent = `${walkoutEnvoy.name} (${walkoutEnvoy.faction}) threatens to walk out! Offer a Private Audience.`;
        this.alertActionBtn.textContent = "Private Audience";
        this.alertActionBtn.onclick = () => {
          this.sound.play("click", 0.6);
          this.openEnvoyModal(walkoutEnvoy.id);
        };
        this.alertBanner.classList.remove("hidden");
        return;
      }
      if (hasDeadlock) {
        this.alertText.textContent = "Deadlock at the table! Call a neutral Mediation Summit to break the impasse.";
        this.alertActionBtn.textContent = "Call Mediation";
        this.alertActionBtn.onclick = () => {
          this.sound.play("click", 0.6);
          this.openMediationModal();
        };
        this.alertBanner.classList.remove("hidden");
        return;
      }
      this.alertBanner.classList.add("hidden");
    }
    openTreatyModal() {
      const snap = this.engine.snapshot;
      this.activeModalKind = "treaty";
      this.modalBackdrop.classList.remove("hidden");
      const sealedCount = Object.keys(snap.sealedClauses).length;
      let html = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">Pax Westphalica \u2022 Influence Available: ${snap.capital}</div>
          <h2 class="modal-title">Treaty Clause Drafting (${sealedCount} / ${TREATY_CLAUSES.length} Sealed)</h2>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">\xD7</button>
      </div>
      <p style="margin:0 0 12px;font-size:14.5px;color:#5a432d;">
        Choose one compromise per pillar to seal onto the treaty scroll. Balanced clauses cost 2 Influence and keep rival envoys cooperative; lopsided clauses cost 1 Influence but raise War Threat.
      </p>
    `;
      for (const clause of TREATY_CLAUSES) {
        const sealedVariantId = snap.sealedClauses[clause.id];
        const sealedVariant = clause.variants.find((v) => v.id === sealedVariantId);
        html += `
        <div style="margin-bottom:16px;padding-top:10px;border-top:1px solid rgba(139,104,59,0.28);">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;">
            <h3 style="margin:0;font-family:'MedievalSharp',serif;font-size:20px;">${clause.title}</h3>
            <span class="tag ${sealedVariant ? "tag-pos" : "tag-neu"}">${sealedVariant ? "SEALED: " + sealedVariant.title : "UNSEALED"}</span>
          </div>
          <p style="margin:4px 0 8px;font-size:14px;color:#5a432d;">${clause.plainSummary}</p>
      `;
        if (!sealedVariant) {
          html += `<div class="card-grid">`;
          for (const v of clause.variants) {
            const canAfford = snap.capital >= v.cost;
            const threatTag = v.warThreatDelta <= 0 ? `<span class="tag tag-pos">War Threat ${v.warThreatDelta}%</span>` : `<span class="tag tag-neg">War Threat +${v.warThreatDelta}%</span>`;
            html += `
            <div class="option-card">
              <div>
                <h4>${v.title}</h4>
                <p>${v.description}</p>
                <div class="impact-tags">
                  <span class="tag tag-neu">Cost: ${v.cost} Inf</span>
                  ${threatTag}
                  <span class="tag tag-pos">Peace +${v.peaceDelta}%</span>
                </div>
              </div>
              <button class="btn ${v.warThreatDelta <= 0 ? "btn-primary" : "btn-gold"} btn-sm"
                data-draft-clause="${clause.id}" data-draft-variant="${v.id}" ${canAfford ? "" : "disabled"}>
                Seal Clause (${v.cost} Inf)
              </button>
            </div>
          `;
          }
          html += `</div>`;
        }
        html += `</div>`;
      }
      this.modalContent.innerHTML = html;
      this.wireModalClose();
      this.modalContent.querySelectorAll("[data-draft-clause]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = btn.dataset.draftClause;
          const vid = btn.dataset.draftVariant;
          this.sound.play("quill", 0.65);
          this.engine.draftClause(cid, vid);
        });
      });
    }
    openEnvoyModal(envoyId) {
      const cfg = ENVOYS.find((e) => e.id === envoyId);
      const st = this.engine.snapshot.envoys[envoyId];
      const snap = this.engine.snapshot;
      if (!cfg || !st) return;
      this.activeModalKind = "envoy";
      this.activeEnvoyId = envoyId;
      this.modalBackdrop.classList.remove("hidden");
      const statusBadge = st.walkedOut ? '<span class="tag tag-neg">WALKED OUT</span>' : st.walkoutRisk ? `<span class="tag tag-neg">WALKOUT RISK \u2022 Patience ${st.patience}%</span>` : st.deadlocked ? `<span class="tag tag-neg">DEADLOCKED \u2022 Patience ${st.patience}%</span>` : `<span class="tag tag-pos">COOPERATIVE \u2022 Patience ${st.patience}%</span>`;
      const canPrivate = !st.walkedOut && snap.capital >= 1 && (st.walkoutRisk || st.patience <= 48);
      let html = `
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:14px;">
          <img src="assets/sprites/${cfg.spriteKey}.png" alt="${cfg.name}" style="width:68px;height:68px;object-fit:contain;">
          <div>
            <div class="modal-kicker">${cfg.faction} \u2022 ${cfg.city}</div>
            <h2 class="modal-title">${cfg.name}</h2>
            <div style="margin-top:4px;">${statusBadge}</div>
          </div>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">\xD7</button>
      </div>
      <p style="margin:0 0 12px;font-size:14.5px;color:#3d2a1b;">
        <strong>Diplomatic Priorities:</strong> ${cfg.priorities}
      </p>
    `;
      if (st.walkedOut) {
        html += `<div class="concept-box"><strong>Delegation Departed:</strong> ${cfg.name} left the peace congress. Focus on keeping the remaining envoys united and sealing the treaty before war restarts.</div>`;
      } else {
        html += `<h3 style="margin:10px 0 6px;font-family:'MedievalSharp',serif;font-size:19px;">Persuasive Dialogue (Influence: ${snap.capital})</h3><div class="card-grid">`;
        for (const opt of cfg.persuasionOptions) {
          const disabled = st.persuadedThisTurn || snap.capital < opt.cost;
          html += `
          <div class="option-card">
            <div>
              <h4>${opt.label}</h4>
              <p>${opt.summary}</p>
              <div class="impact-tags">
                <span class="tag tag-neu">Cost: ${opt.cost} Inf</span>
                <span class="tag tag-pos">Patience +${opt.patienceDelta}%</span>
                <span class="tag tag-pos">War Threat ${opt.warThreatDelta}%</span>
              </div>
            </div>
            <button class="btn btn-primary btn-sm" data-persuade-opt="${opt.id}" ${disabled ? "disabled" : ""}>
              ${st.persuadedThisTurn ? "Met This Month" : `Speak (${opt.cost} Inf)`}
            </button>
          </div>
        `;
        }
        html += `</div>`;
        html += `
        <div style="margin-top:16px;padding:13px;border-radius:8px;border:1.5px solid #9e2226;background:rgba(158,34,38,0.08);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <h3 style="margin:0;font-family:'MedievalSharp',serif;font-size:19px;color:#7e1b1b;">Private Audience: ${cfg.shippingOfferTitle}</h3>
            <span class="tag tag-neu">Exclusive Shipping &amp; Mercantile Rights</span>
          </div>
          <p style="margin:6px 0 10px;font-size:14px;color:#3d2a1b;">${cfg.shippingOfferDesc} Restores <strong>+34% Patience</strong> and lowers War Threat by <strong>-8%</strong> (available when Patience \u2264 48%).</p>
          <button class="btn btn-gold btn-sm" id="btn-private-audience" ${canPrivate ? "" : "disabled"}>
            ${canPrivate ? "Hold Private Audience (1 Inf)" : "Available When Patience \u2264 48%"}
          </button>
        </div>
      `;
      }
      this.modalContent.innerHTML = html;
      this.wireModalClose();
      this.modalContent.querySelectorAll("[data-persuade-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.play("quill", 0.65);
          this.engine.persuadeEnvoy(envoyId, btn.dataset.persuadeOpt);
        });
      });
      const privBtn = document.getElementById("btn-private-audience");
      if (privBtn) {
        privBtn.addEventListener("click", () => {
          this.sound.play("seal", 0.7);
          this.engine.holdPrivateAudience(envoyId);
        });
      }
    }
    openMediationModal() {
      const snap = this.engine.snapshot;
      this.activeModalKind = "mediation";
      this.modalBackdrop.classList.remove("hidden");
      const deadlockedNames = ENVOYS.filter((e) => snap.envoys[e.id].deadlocked).map((e) => e.faction);
      const canCall = snap.mediationCooldown === 0 && snap.capital >= 1;
      this.modalContent.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">Emergency Neutral Arbitration</div>
          <h2 class="modal-title">Mediation Summit</h2>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">\xD7</button>
      </div>
      <div class="concept-box">
        <strong>How Neutral Mediation Works:</strong> Invite neutral Venetian and Papal mediators to shuttle between M\xFCnster and Osnabr\xFCck. Breaks deadlocks, restores <strong>+22% Patience</strong> to struggling envoys (+8% to others), and drops War Threat by up to <strong>-14%</strong>.
      </div>
      <p style="font-size:14.5px;margin:0 0 14px;">
        <strong>Current Deadlocks:</strong> ${deadlockedNames.length > 0 ? deadlockedNames.join(", ") : "None right now (still cools general tensions)."}
      </p>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button class="btn" id="btn-cancel-med" type="button">Cancel</button>
        <button class="btn btn-primary" id="btn-confirm-med" type="button" ${canCall ? "" : "disabled"}>
          ${snap.mediationCooldown > 0 ? `Cooldown: ${snap.mediationCooldown} Month(s)` : "Convene Mediation Summit (1 Inf)"}
        </button>
      </div>
    `;
      this.wireModalClose();
      document.getElementById("btn-cancel-med")?.addEventListener("click", () => this.closeModal());
      document.getElementById("btn-confirm-med")?.addEventListener("click", () => {
        if (this.engine.callMediationSummit()) {
          this.closeModal();
        }
      });
    }
    openEmergencySessionModal() {
      const conspiracy = this.engine.getActiveConspiracy();
      if (!conspiracy || !this.engine.snapshot.conspiracyExposed) return;
      this.activeModalKind = "emergency";
      this.modalBackdrop.classList.remove("hidden");
      let html = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">Council Bell Rung \u2022 Proceedings Halted</div>
          <h2 class="modal-title">Emergency Public Session: ${conspiracy.title}</h2>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">\xD7</button>
      </div>
      <div class="concept-box">
        <strong>Intercepted Intelligence:</strong> ${conspiracy.exposedText}
      </div>
      <p style="margin:0 0 10px;font-size:14.5px;">Choose how to confront the conspirators in front of the entire congress:</p>
      <div class="card-grid">
    `;
      for (const opt of conspiracy.confrontOptions) {
        html += `
        <div class="option-card">
          <div>
            <h4>${opt.label}</h4>
            <p>${opt.summary}</p>
            <div class="impact-tags">
              <span class="tag tag-pos">War Threat ${opt.warThreatDelta}%</span>
              <span class="tag tag-pos">Peace +${opt.peaceDelta}%</span>
            </div>
          </div>
          <button class="btn btn-primary btn-sm" data-confront-opt="${opt.id}" type="button">
            Enact Resolution
          </button>
        </div>
      `;
      }
      html += `</div>`;
      this.modalContent.innerHTML = html;
      this.wireModalClose();
      this.modalContent.querySelectorAll("[data-confront-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (this.engine.resolveEmergencySession(btn.dataset.confrontOpt)) {
            this.closeModal();
          }
        });
      });
    }
    openLexiconModal() {
      this.activeModalKind = "lexicon";
      this.modalBackdrop.classList.remove("hidden");
      let html = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">Plain-English Historical Guide</div>
          <h2 class="modal-title">Diplomatic Lexicon (1648)</h2>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">\xD7</button>
      </div>
      <p style="margin:0 0 12px;font-size:14.5px;color:#5a432d;">
        Clear, everyday explanations of the historical ideas invented or shaped at the Peace of Westphalia.
      </p>
    `;
      for (const def of Object.values(CONCEPTS)) {
        html += `
        <div class="concept-box">
          <div style="font-family:'MedievalSharp',serif;font-size:18px;color:#2a1d13;">${def.term} <span style="font-family:'Spectral',serif;font-size:13px;color:#8b683b;">\u2014 ${def.subtitle}</span></div>
          <div style="margin-top:4px;"><strong>What it means:</strong> ${def.plainMeaning}</div>
          <div style="margin-top:4px;"><strong>In 1648:</strong> ${def.history1648}</div>
        </div>
      `;
      }
      this.modalContent.innerHTML = html;
      this.wireModalClose();
    }
    openEndGameModal(snap) {
      this.activeModalKind = "end";
      this.modalBackdrop.classList.remove("hidden");
      const isWin = snap.outcome === "victory";
      this.modalContent.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">${isWin ? "Peace of Westphalia Ratified" : "Negotiations Collapsed"}</div>
          <h2 class="modal-title">${isWin ? "A New Diplomatic Order!" : "The War Resumes"}</h2>
        </div>
      </div>
      <div style="text-align:center;margin:10px 0 14px;">
        <img src="assets/sprites/wax_seal.png" alt="Wax Seal" style="width:72px;height:72px;object-fit:contain;opacity:${isWin ? 1 : 0.45};">
      </div>
      <p style="font-size:15.5px;line-height:1.5;margin:0 0 14px;text-align:center;">${snap.endReason}</p>
      <div class="card-grid" style="margin-bottom:16px;">
        <div class="option-card">
          <h4>Treaty Rating</h4>
          <p style="font-size:22px;font-weight:700;color:#2a1d13;">${snap.score} pts</p>
          <p>Best Record: ${snap.bestScore} pts</p>
        </div>
        <div class="option-card">
          <h4>Congress Summary</h4>
          <p>Clauses Sealed: <strong>${Object.keys(snap.sealedClauses).length} / ${TREATY_CLAUSES.length}</strong></p>
          <p>Peace Stability: <strong>${snap.peaceStability}%</strong> \u2022 War Threat: <strong>${snap.warThreat}%</strong></p>
        </div>
      </div>
      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="btn-play-again" type="button">Negotiate Again</button>
        <button class="btn" id="btn-end-lexicon" type="button">Review Lexicon</button>
      </div>
    `;
      document.getElementById("btn-play-again")?.addEventListener("click", () => {
        this.sound.play("parchment", 0.7);
        this.closeModal();
        this.engine.startNewGame(true);
      });
      document.getElementById("btn-end-lexicon")?.addEventListener("click", () => {
        this.sound.play("click", 0.6);
        this.openLexiconModal();
      });
    }
    enqueueConceptPopup(conceptId) {
      if (this.activeConceptId === conceptId || this.conceptQueue.includes(conceptId)) return;
      this.conceptQueue.push(conceptId);
      if (!this.activeConceptId) {
        this.showNextConceptPopup();
      }
    }
    showNextConceptPopup() {
      const next = this.conceptQueue.shift();
      if (!next) {
        this.activeConceptId = null;
        this.conceptBackdrop.classList.add("hidden");
        return;
      }
      const def = CONCEPTS[next];
      if (!def) {
        this.showNextConceptPopup();
        return;
      }
      this.activeConceptId = next;
      this.conceptBackdrop.classList.remove("hidden");
      this.conceptContent.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">New Diplomatic Concept Unlocked</div>
          <h2 class="modal-title">${def.term}</h2>
        </div>
      </div>
      <div class="concept-box"><strong>What it means:</strong> ${def.plainMeaning}</div>
      <div class="concept-box"><strong>Why it mattered in 1648:</strong> ${def.history1648}</div>
      <div class="concept-box"><strong>At the treaty table:</strong> ${def.tableTip}</div>
      <div style="display:flex;justify-content:flex-end;margin-top:12px;">
        <button class="btn btn-primary" id="btn-concept-ok" type="button">Understood</button>
      </div>
    `;
      document.getElementById("btn-concept-ok")?.addEventListener("click", () => {
        this.sound.play("click", 0.55);
        this.showNextConceptPopup();
      });
    }
    wireModalClose() {
      document.getElementById("modal-close-btn")?.addEventListener("click", () => {
        this.sound.play("click", 0.55);
        this.closeModal();
      });
    }
    closeModal() {
      this.activeModalKind = "none";
      this.activeEnvoyId = null;
      this.modalBackdrop.classList.add("hidden");
    }
    pushToast(message) {
      const el = document.createElement("div");
      el.className = "toast-item";
      el.textContent = message;
      this.toastFeed.prepend(el);
      while (this.toastFeed.children.length > 3) {
        this.toastFeed.lastElementChild?.remove();
      }
      window.setTimeout(() => {
        el.remove();
      }, 4200);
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
    const engine = new DiplomacyEngine();
    const sound = new SoundSystem();
    const ui = new DiplomacyUI(engine, sound);
    const tableScene = new TreatyTableScene();
    tableScene.bindRuntime(engine, {
      onSelectEnvoy: (envoyId) => {
        sound.play("click", 0.6);
        ui.openEnvoyModal(envoyId);
      },
      onSelectScroll: () => {
        sound.play("parchment", 0.65);
        ui.openTreatyModal();
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1b110a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [tableScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const syncWindowHandle = () => {
      const s = engine.snapshot;
      if (!window.game) return;
      window.game.state.screen = s.screen;
      window.game.state.score = s.score;
      window.game.state.turn = s.turn;
      window.game.state.warThreat = s.warThreat;
      window.game.state.peaceStability = s.peaceStability;
      window.game.state.sealedCount = Object.keys(s.sealedClauses).length;
      window.game.state.capital = s.capital;
      window.game.state.outcome = s.outcome;
      window.game.state.lives = Math.max(0, 100 - s.warThreat);
    };
    window.game = {
      state: {
        screen: engine.snapshot.screen,
        score: engine.snapshot.score,
        turn: engine.snapshot.turn,
        warThreat: engine.snapshot.warThreat,
        peaceStability: engine.snapshot.peaceStability,
        sealedCount: 0,
        capital: engine.snapshot.capital,
        outcome: engine.snapshot.outcome,
        player: { x: 0, y: 0 },
        lives: 65
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          tableScene.update(i * 16.67, 16.67);
        }
        syncWindowHandle();
      },
      pause() {
        game.scene.pause("TreatyTableScene");
      },
      resume() {
        game.scene.resume("TreatyTableScene");
      },
      startGame(skipTutorial = false) {
        engine.startNewGame(skipTutorial);
        syncWindowHandle();
      }
    };
    engine.on("stateChanged", syncWindowHandle);
    syncWindowHandle();
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWExeWp6Yi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL1RyZWF0eVRhYmxlU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvd2VzdHBoYWxpYURhdGEudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2RpcGxvbWFjeUVuZ2luZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3NvdW5kLnRzIiwgIi4uL3NyYy91aS9EaXBsb21hY3lVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgVHJlYXR5VGFibGVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1RyZWF0eVRhYmxlU2NlbmUnO1xuaW1wb3J0IHsgRGlwbG9tYWN5RW5naW5lIH0gZnJvbSAnLi9zeXN0ZW1zL2RpcGxvbWFjeUVuZ2luZSc7XG5pbXBvcnQgeyBTb3VuZFN5c3RlbSB9IGZyb20gJy4vc3lzdGVtcy9zb3VuZCc7XG5pbXBvcnQgeyBEaXBsb21hY3lVSSB9IGZyb20gJy4vdWkvRGlwbG9tYWN5VUknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIE9GTCBmb250cyBhcmUgcmVhZHkgYmVmb3JlIFBoYXNlciByZW5kZXJzIGNhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZ3JhY2VmdWxseSBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgZW5naW5lID0gbmV3IERpcGxvbWFjeUVuZ2luZSgpO1xuICBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZFN5c3RlbSgpO1xuICBjb25zdCB1aSA9IG5ldyBEaXBsb21hY3lVSShlbmdpbmUsIHNvdW5kKTtcblxuICBjb25zdCB0YWJsZVNjZW5lID0gbmV3IFRyZWF0eVRhYmxlU2NlbmUoKTtcbiAgdGFibGVTY2VuZS5iaW5kUnVudGltZShlbmdpbmUsIHtcbiAgICBvblNlbGVjdEVudm95OiAoZW52b3lJZCkgPT4ge1xuICAgICAgc291bmQucGxheSgnY2xpY2snLCAwLjYpO1xuICAgICAgdWkub3BlbkVudm95TW9kYWwoZW52b3lJZCk7XG4gICAgfSxcbiAgICBvblNlbGVjdFNjcm9sbDogKCkgPT4ge1xuICAgICAgc291bmQucGxheSgncGFyY2htZW50JywgMC42NSk7XG4gICAgICB1aS5vcGVuVHJlYXR5TW9kYWwoKTtcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIxMTBhJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbdGFibGVTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3Mgc2FmZWx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIGNvbnN0IHN5bmNXaW5kb3dIYW5kbGUgPSAoKSA9PiB7XG4gICAgY29uc3QgcyA9IGVuZ2luZS5zbmFwc2hvdDtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gcy5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSBzLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnR1cm4gPSBzLnR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUud2FyVGhyZWF0ID0gcy53YXJUaHJlYXQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGVhY2VTdGFiaWxpdHkgPSBzLnBlYWNlU3RhYmlsaXR5O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNlYWxlZENvdW50ID0gT2JqZWN0LmtleXMocy5zZWFsZWRDbGF1c2VzKS5sZW5ndGg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuY2FwaXRhbCA9IHMuY2FwaXRhbDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5vdXRjb21lID0gcy5vdXRjb21lO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxpdmVzID0gTWF0aC5tYXgoMCwgMTAwIC0gcy53YXJUaHJlYXQpO1xuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46IGVuZ2luZS5zbmFwc2hvdC5zY3JlZW4sXG4gICAgICBzY29yZTogZW5naW5lLnNuYXBzaG90LnNjb3JlLFxuICAgICAgdHVybjogZW5naW5lLnNuYXBzaG90LnR1cm4sXG4gICAgICB3YXJUaHJlYXQ6IGVuZ2luZS5zbmFwc2hvdC53YXJUaHJlYXQsXG4gICAgICBwZWFjZVN0YWJpbGl0eTogZW5naW5lLnNuYXBzaG90LnBlYWNlU3RhYmlsaXR5LFxuICAgICAgc2VhbGVkQ291bnQ6IDAsXG4gICAgICBjYXBpdGFsOiBlbmdpbmUuc25hcHNob3QuY2FwaXRhbCxcbiAgICAgIG91dGNvbWU6IGVuZ2luZS5zbmFwc2hvdC5vdXRjb21lLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIGxpdmVzOiA2NSxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICB0YWJsZVNjZW5lLnVwZGF0ZShpICogMTYuNjcsIDE2LjY3KTtcbiAgICAgIH1cbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnVHJlYXR5VGFibGVTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZS5zY2VuZS5yZXN1bWUoJ1RyZWF0eVRhYmxlU2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZShza2lwVHV0b3JpYWwgPSBmYWxzZSkge1xuICAgICAgZW5naW5lLnN0YXJ0TmV3R2FtZShza2lwVHV0b3JpYWwpO1xuICAgICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgZW5naW5lLm9uKCdzdGF0ZUNoYW5nZWQnLCBzeW5jV2luZG93SGFuZGxlKTtcbiAgc3luY1dpbmRvd0hhbmRsZSgpO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEVOVk9ZUywgVFJFQVRZX0NMQVVTRVMgfSBmcm9tICcuLi9kYXRhL3dlc3RwaGFsaWFEYXRhJztcbmltcG9ydCB7IERpcGxvbWFjeUVuZ2luZSB9IGZyb20gJy4uL3N5c3RlbXMvZGlwbG9tYWN5RW5naW5lJztcbmltcG9ydCB7IEVudm95SWQsIEdhbWVTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEVudm95U2VhdFZpc3VhbCB7XG4gIGlkOiBFbnZveUlkO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHBvcnRyYWl0OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbmFtZVBsYXRlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbmFtZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdGF0dXNUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVGFibGVTY2VuZUNhbGxiYWNrcyB7XG4gIG9uU2VsZWN0RW52b3k6IChpZDogRW52b3lJZCkgPT4gdm9pZDtcbiAgb25TZWxlY3RTY3JvbGw6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBUcmVhdHlUYWJsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBlbmdpbmUhOiBEaXBsb21hY3lFbmdpbmU7XG4gIHByaXZhdGUgY2FsbGJhY2tzITogVGFibGVTY2VuZUNhbGxiYWNrcztcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2FuZGxlR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzY3JvbGxDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNjcm9sbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzY3JvbGxUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY3JvbGxTdWJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcXVpbGxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2VhbFNsb3RzOiB7IHNsb3RHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljczsgc2VhbEltZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlOyBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfVtdID0gW107XG4gIHByaXZhdGUgZW52b3lTZWF0czogTWFwPEVudm95SWQsIEVudm95U2VhdFZpc3VhbD4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgZHVzdE1vdGVzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyByOiBudW1iZXI7IGE6IG51bWJlciB9W10gPSBbXTtcbiAgcHJpdmF0ZSBkdXN0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcblxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU3RhdGVDaGFuZ2VkQm91bmQ/OiAoc25hcDogR2FtZVNuYXBzaG90KSA9PiB2b2lkO1xuICBwcml2YXRlIG9uQ2xhdXNlU2VhbGVkQm91bmQ/OiAoY2xhdXNlSWQ6IHN0cmluZywgaWR4OiBudW1iZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25FbnZveVB1bHNlQm91bmQ/OiAoZW52b3lJZDogRW52b3lJZCwgcG9zaXRpdmU6IGJvb2xlYW4pID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUcmVhdHlUYWJsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kUnVudGltZShlbmdpbmU6IERpcGxvbWFjeUVuZ2luZSwgY2FsbGJhY2tzOiBUYWJsZVNjZW5lQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJlYXR5X3RhYmxlX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90cmVhdHlfdGFibGVfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYXJjaG1lbnRfc2Nyb2xsJywgJ2Fzc2V0cy9zcHJpdGVzL3BhcmNobWVudF9zY3JvbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXhfc2VhbCcsICdhc3NldHMvc3ByaXRlcy93YXhfc2VhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3F1aWxsX2lua3dlbGwnLCAnYXNzZXRzL3Nwcml0ZXMvcXVpbGxfaW5rd2VsbC5wbmcnKTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgRU5WT1lTKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoZS5zcHJpdGVLZXksIGBhc3NldHMvc3ByaXRlcy8ke2Uuc3ByaXRlS2V5fS5wbmdgKTtcbiAgICB9XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSA9IDA7XG4gICAgdGhpcy5zZWFsU2xvdHMgPSBbXTtcbiAgICB0aGlzLmVudm95U2VhdHMuY2xlYXIoKTtcblxuICAgIC8vIDEuIEdyYW5kIHdhbG51dCB0YWJsZSBiYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RyZWF0eV90YWJsZV9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBXYXJtIGNhbmRsZWxpZ2h0IHZpZ25ldHRlIGdsb3dcbiAgICB0aGlzLmNhbmRsZUdsb3cgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gMy4gQ2VudHJhbCBQYXJjaG1lbnQgVHJlYXR5IFNjcm9sbFxuICAgIHRoaXMuc2Nyb2xsQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuc2Nyb2xsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BhcmNobWVudF9zY3JvbGwnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuc2Nyb2xsU3ByaXRlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnNjcm9sbFNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5lbmdpbmU/LnNuYXBzaG90LnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblNlbGVjdFNjcm9sbCgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuc2Nyb2xsU3ByaXRlLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmVuZ2luZT8uc25hcHNob3Quc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogdGhpcy5zY3JvbGxTcHJpdGUsIHNjYWxlWDogMS4wMywgc2NhbGVZOiAxLjAzLCBkdXJhdGlvbjogMTQwIH0pO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuc2Nyb2xsU3ByaXRlLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogdGhpcy5zY3JvbGxTcHJpdGUsIHNjYWxlWDogMSwgc2NhbGVZOiAxLCBkdXJhdGlvbjogMTQwIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY3JvbGxUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTY4LCAnUEFYIFdFU1RQSEFMSUNBIFx1MjAyMiAxNjQ4Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnTWVkaWV2YWxTaGFycCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyMzYTI0MTQnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnNjcm9sbFN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTQ1LCAnQ2xpY2sgc2Nyb2xsIHRvIGRyYWZ0ICYgc2VhbCB0cmVhdHkgY2xhdXNlcycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTIuNXB4JyxcbiAgICAgICAgY29sb3I6ICcjNmI0YzMwJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5zY3JvbGxDb250YWluZXIuYWRkKFt0aGlzLnNjcm9sbFNwcml0ZSwgdGhpcy5zY3JvbGxUaXRsZVRleHQsIHRoaXMuc2Nyb2xsU3ViVGV4dF0pO1xuXG4gICAgLy8gNSBXYXggU2VhbCBTbG90cyBvbiB0aGUgUGFyY2htZW50IFNjcm9sbFxuICAgIGNvbnN0IHNsb3RQb3NpdGlvbnMgPSBbXG4gICAgICB7IHg6IC0xMTYsIHk6IDIgfSxcbiAgICAgIHsgeDogMCwgeTogMiB9LFxuICAgICAgeyB4OiAxMTYsIHk6IDIgfSxcbiAgICAgIHsgeDogLTY0LCB5OiA3NCB9LFxuICAgICAgeyB4OiA2NCwgeTogNzQgfSxcbiAgICBdO1xuICAgIGNvbnN0IHNob3J0TGFiZWxzID0gWydTb3ZlcmVpZ250eScsICdXb3JzaGlwJywgJ0JhbGFuY2UnLCAnRGVtb2IuJywgJ0VtYmFzc2llcyddO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBUUkVBVFlfQ0xBVVNFUy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcG9zID0gc2xvdFBvc2l0aW9uc1tpXTtcbiAgICAgIGNvbnN0IHNsb3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgc2xvdEdmeC5saW5lU3R5bGUoMiwgMHg5Yjc3NDYsIDAuNTUpO1xuICAgICAgc2xvdEdmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCAyNik7XG4gICAgICBzbG90R2Z4LmZpbGxTdHlsZSgweGQ4YzE5NiwgMC40NSk7XG4gICAgICBzbG90R2Z4LmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCAyNCk7XG5cbiAgICAgIGNvbnN0IHNlYWxJbWcgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocG9zLngsIHBvcy55LCAnd2F4X3NlYWwnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0U2NhbGUoMC4yNClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHBvcy54LCBwb3MueSArIDM0LCBzaG9ydExhYmVsc1tpXSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjM2EyNDE0JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICB0aGlzLnNjcm9sbENvbnRhaW5lci5hZGQoW3Nsb3RHZngsIHNlYWxJbWcsIGxhYmVsXSk7XG4gICAgICB0aGlzLnNlYWxTbG90cy5wdXNoKHsgc2xvdEdmeCwgc2VhbEltZywgbGFiZWwgfSk7XG4gICAgfVxuXG4gICAgLy8gNC4gQnJhc3MgSW5rd2VsbCAmIEZlYXRoZXIgUXVpbGwgcmVzdGluZyBuZWFyIGJvdHRvbS1yaWdodCBvZiBzY3JvbGxcbiAgICB0aGlzLnF1aWxsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMjA1LCA4OCwgJ3F1aWxsX2lua3dlbGwnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldFNjYWxlKDAuNDYpO1xuICAgIHRoaXMuc2Nyb2xsQ29udGFpbmVyLmFkZCh0aGlzLnF1aWxsU3ByaXRlKTtcblxuICAgIC8vIDUuIEZpdmUgUml2YWwgRW52b3kgU2VhdHMgYXJvdW5kIHRoZSBUYWJsZVxuICAgIGZvciAoY29uc3QgY2ZnIG9mIEVOVk9ZUykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICAgIGNvbnN0IHJpbmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgcG9ydHJhaXQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBjZmcuc3ByaXRlS2V5KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgcG9ydHJhaXQuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgcG9ydHJhaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5lbmdpbmU/LnNuYXBzaG90LnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU2VsZWN0RW52b3koY2ZnLmlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBwb3J0cmFpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmVuZ2luZT8uc25hcHNob3Quc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiBjb250YWluZXIsIHNjYWxlWDogc2VhdC5iYXNlU2NhbGUgKiAxLjA3LCBzY2FsZVk6IHNlYXQuYmFzZVNjYWxlICogMS4wNywgZHVyYXRpb246IDEyMCB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBwb3J0cmFpdC5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogY29udGFpbmVyLCBzY2FsZVg6IHNlYXQuYmFzZVNjYWxlLCBzY2FsZVk6IHNlYXQuYmFzZVNjYWxlLCBkdXJhdGlvbjogMTIwIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IG5hbWVQbGF0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgNjgsIGNmZy5mYWN0aW9uLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY2ZTQnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCA4NiwgJ1BhdGllbmNlIDY1JScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2U4YzM2YicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmluZ0dmeCwgcG9ydHJhaXQsIG5hbWVQbGF0ZUJnLCBuYW1lVGV4dCwgc3RhdHVzVGV4dF0pO1xuXG4gICAgICBjb25zdCBzZWF0OiBFbnZveVNlYXRWaXN1YWwgPSB7XG4gICAgICAgIGlkOiBjZmcuaWQsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgcG9ydHJhaXQsXG4gICAgICAgIHJpbmdHZngsXG4gICAgICAgIG5hbWVQbGF0ZUJnLFxuICAgICAgICBuYW1lVGV4dCxcbiAgICAgICAgc3RhdHVzVGV4dCxcbiAgICAgICAgYmFzZVNjYWxlOiAxLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZW52b3lTZWF0cy5zZXQoY2ZnLmlkLCBzZWF0KTtcbiAgICB9XG5cbiAgICAvLyA2LiBGbG9hdGluZyBDYW5kbGVsaWdodCBEdXN0IE1vdGVzXG4gICAgdGhpcy5kdXN0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdE1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy5zY2FsZS53aWR0aCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIHRoaXMuc2NhbGUuaGVpZ2h0LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgIHZ5OiAtNCAtIE1hdGgucmFuZG9tKCkgKiA4LFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICBhOiAwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEJpbmQgcmVzcG9uc2l2ZSBsYXlvdXQgJiBlbmdpbmUgZXZlbnRzXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy5sYXlvdXRUYWJsZSgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICBpZiAodGhpcy5lbmdpbmUpIHtcbiAgICAgIHRoaXMub25TdGF0ZUNoYW5nZWRCb3VuZCA9IChzbmFwKSA9PiB0aGlzLnN5bmNWaXN1YWxzKHNuYXApO1xuICAgICAgdGhpcy5vbkNsYXVzZVNlYWxlZEJvdW5kID0gKF9pZCwgaWR4KSA9PiB0aGlzLnBsYXlTZWFsU3RhbXBBbmltYXRpb24oaWR4KTtcbiAgICAgIHRoaXMub25FbnZveVB1bHNlQm91bmQgPSAoZWlkLCBwb3MpID0+IHRoaXMucGxheUVudm95UHVsc2UoZWlkLCBwb3MpO1xuICAgICAgdGhpcy5lbmdpbmUub24oJ3N0YXRlQ2hhbmdlZCcsIHRoaXMub25TdGF0ZUNoYW5nZWRCb3VuZCk7XG4gICAgICB0aGlzLmVuZ2luZS5vbignY2xhdXNlU2VhbGVkJywgdGhpcy5vbkNsYXVzZVNlYWxlZEJvdW5kKTtcbiAgICAgIHRoaXMuZW5naW5lLm9uKCdlbnZveVB1bHNlJywgdGhpcy5vbkVudm95UHVsc2VCb3VuZCk7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIGlmICh0aGlzLmVuZ2luZSkge1xuICAgICAgICBpZiAodGhpcy5vblN0YXRlQ2hhbmdlZEJvdW5kKSB0aGlzLmVuZ2luZS5vZmYoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMub25TdGF0ZUNoYW5nZWRCb3VuZCk7XG4gICAgICAgIGlmICh0aGlzLm9uQ2xhdXNlU2VhbGVkQm91bmQpIHRoaXMuZW5naW5lLm9mZignY2xhdXNlU2VhbGVkJywgdGhpcy5vbkNsYXVzZVNlYWxlZEJvdW5kKTtcbiAgICAgICAgaWYgKHRoaXMub25FbnZveVB1bHNlQm91bmQpIHRoaXMuZW5naW5lLm9mZignZW52b3lQdWxzZScsIHRoaXMub25FbnZveVB1bHNlQm91bmQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXRUYWJsZSgpO1xuICAgIGlmICh0aGlzLmVuZ2luZSkge1xuICAgICAgdGhpcy5zeW5jVmlzdWFscyh0aGlzLmVuZ2luZS5zbmFwc2hvdCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxheW91dFRhYmxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDIgKyA0O1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdyAqIDEuMDU7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gdyA8IDc4MCB8fCBoIDwgNTAwO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gQ2VudGVyIHNjcm9sbCBzY2FsZVxuICAgIGNvbnN0IHNjcm9sbFNjYWxlID0gaXNQb3J0cmFpdFxuICAgICAgPyBQaGFzZXIuTWF0aC5DbGFtcCh3IC8gNjUwLCAwLjUsIDAuNzgpXG4gICAgICA6IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHcgLyAxMzgwLCBoIC8gODIwKSwgMC40OCwgMC44Nik7XG4gICAgdGhpcy5zY3JvbGxDb250YWluZXIuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShzY3JvbGxTY2FsZSk7XG5cbiAgICAvLyBFbnZveSBzZWF0IHBvc2l0aW9ucyBhcm91bmQgdGhlIHRhYmxlIChzYWZlIGZyb20gdG9wIEhVRCAmIGJvdHRvbSBkb2NrKVxuICAgIGNvbnN0IHNlYXRTY2FsZSA9IGlzUG9ydHJhaXRcbiAgICAgID8gUGhhc2VyLk1hdGguQ2xhbXAodyAvIDU2MCwgMC41LCAwLjcyKVxuICAgICAgOiBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gMTI4MCwgaCAvIDc0MCksIDAuNTIsIDAuODgpO1xuXG4gICAgY29uc3Qgc2FmZVRvcCA9IGlzUG9ydHJhaXQgPyAxNTQgOiBpc0NvbXBhY3QgPyA5NiA6IDExMjtcbiAgICBjb25zdCBzYWZlQm90dG9tID0gaCAtIChpc1BvcnRyYWl0ID8gMjA0IDogaXNDb21wYWN0ID8gOTQgOiAxMDgpO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxODAsIHNhZmVCb3R0b20gLSBzYWZlVG9wKTtcblxuICAgIGNvbnN0IGNvb3JkczogUmVjb3JkPEVudm95SWQsIHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBpc1BvcnRyYWl0XG4gICAgICA/IHtcbiAgICAgICAgICBpbXBlcmlhbDogeyB4OiB3ICogMC4yNSwgeTogc2FmZVRvcCArIHVzYWJsZUggKiAwLjE0IH0sXG4gICAgICAgICAgZnJlbmNoOiB7IHg6IHcgKiAwLjc1LCB5OiBzYWZlVG9wICsgdXNhYmxlSCAqIDAuMTQgfSxcbiAgICAgICAgICBzd2VkaXNoOiB7IHg6IHcgKiAwLjE4LCB5OiBzYWZlVG9wICsgdXNhYmxlSCAqIDAuODIgfSxcbiAgICAgICAgICBkdXRjaDogeyB4OiB3ICogMC41LCB5OiBzYWZlVG9wICsgdXNhYmxlSCAqIDAuODYgfSxcbiAgICAgICAgICBlc3RhdGVzOiB7IHg6IHcgKiAwLjgyLCB5OiBzYWZlVG9wICsgdXNhYmxlSCAqIDAuODIgfSxcbiAgICAgICAgfVxuICAgICAgOiB7XG4gICAgICAgICAgaW1wZXJpYWw6IHsgeDogY3ggLSBNYXRoLm1pbih3ICogMC4zNCwgNDEwKSwgeTogc2FmZVRvcCArIHVzYWJsZUggKiAwLjI0IH0sXG4gICAgICAgICAgZnJlbmNoOiB7IHg6IGN4ICsgTWF0aC5taW4odyAqIDAuMzQsIDQxMCksIHk6IHNhZmVUb3AgKyB1c2FibGVIICogMC4yNCB9LFxuICAgICAgICAgIHN3ZWRpc2g6IHsgeDogY3ggLSBNYXRoLm1pbih3ICogMC4zNCwgNDEwKSwgeTogc2FmZVRvcCArIHVzYWJsZUggKiAwLjc2IH0sXG4gICAgICAgICAgZHV0Y2g6IHsgeDogY3gsIHk6IHNhZmVUb3AgKyB1c2FibGVIICogMC44NiB9LFxuICAgICAgICAgIGVzdGF0ZXM6IHsgeDogY3ggKyBNYXRoLm1pbih3ICogMC4zNCwgNDEwKSwgeTogc2FmZVRvcCArIHVzYWJsZUggKiAwLjc2IH0sXG4gICAgICAgIH07XG5cbiAgICAvLyBLZWVwIHNjcm9sbCBiYWxhbmNlZCBiZXR3ZWVuIHRvcCBhbmQgYm90dG9tIGVudm95IHJvd3NcbiAgICB0aGlzLnNjcm9sbENvbnRhaW5lci5zZXRQb3NpdGlvbihjeCwgaXNQb3J0cmFpdCA/IHNhZmVUb3AgKyB1c2FibGVIICogMC40NyA6IHNhZmVUb3AgKyB1c2FibGVIICogMC4zNik7XG5cbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBFTlZPWVMpIHtcbiAgICAgIGNvbnN0IHNlYXQgPSB0aGlzLmVudm95U2VhdHMuZ2V0KGNmZy5pZCk7XG4gICAgICBpZiAoIXNlYXQpIGNvbnRpbnVlO1xuICAgICAgc2VhdC5iYXNlU2NhbGUgPSBzZWF0U2NhbGU7XG4gICAgICBzZWF0LmNvbnRhaW5lci5zZXRQb3NpdGlvbihjb29yZHNbY2ZnLmlkXS54LCBjb29yZHNbY2ZnLmlkXS55KS5zZXRTY2FsZShzZWF0U2NhbGUpO1xuICAgICAgc2VhdC5wb3J0cmFpdC5zZXRTY2FsZSgwLjQ2KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luY1Zpc3VhbHMoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gU3luYyB3YXggc2VhbHMgb24gc2Nyb2xsXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBUUkVBVFlfQ0xBVVNFUy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgY2xhdXNlID0gVFJFQVRZX0NMQVVTRVNbaV07XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zZWFsU2xvdHNbaV07XG4gICAgICBpZiAoIXNsb3QpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXNTZWFsZWQgPSBCb29sZWFuKHNuYXAuc2VhbGVkQ2xhdXNlc1tjbGF1c2UuaWRdKTtcbiAgICAgIHNsb3Quc2VhbEltZy5zZXRWaXNpYmxlKGlzU2VhbGVkKTtcbiAgICB9XG5cbiAgICAvLyBTeW5jIGVudm95IHJpbmdzLCBzdGF0dXMgYmFkZ2VzLCBhbmQgZGltIHdhbGtlZC1vdXQgZW52b3lzXG4gICAgZm9yIChjb25zdCBjZmcgb2YgRU5WT1lTKSB7XG4gICAgICBjb25zdCBzZWF0ID0gdGhpcy5lbnZveVNlYXRzLmdldChjZmcuaWQpO1xuICAgICAgY29uc3Qgc3QgPSBzbmFwLmVudm95c1tjZmcuaWRdO1xuICAgICAgaWYgKCFzZWF0IHx8ICFzdCkgY29udGludWU7XG5cbiAgICAgIHNlYXQucG9ydHJhaXQuc2V0QWxwaGEoc3Qud2Fsa2VkT3V0ID8gMC4zOCA6IDEpO1xuXG4gICAgICAvLyBEcmF3IGNpcmN1bGFyIHBhdGllbmNlIHJpbmcgYXJvdW5kIHBvcnRyYWl0XG4gICAgICBzZWF0LnJpbmdHZnguY2xlYXIoKTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IDY0O1xuICAgICAgc2VhdC5yaW5nR2Z4LmZpbGxTdHlsZSgweDFiMTEwYSwgMC42Mik7XG4gICAgICBzZWF0LnJpbmdHZnguZmlsbENpcmNsZSgwLCAwLCByYWRpdXMgKyA0KTtcblxuICAgICAgY29uc3QgZmFjdGlvbkhleCA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkhleFN0cmluZ1RvQ29sb3IoY2ZnLmNvbG9yKS5jb2xvcjtcbiAgICAgIHNlYXQucmluZ0dmeC5saW5lU3R5bGUoNSwgZmFjdGlvbkhleCwgMC4zOCk7XG4gICAgICBzZWF0LnJpbmdHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIHJhZGl1cyk7XG5cbiAgICAgIGNvbnN0IGFyY0NvbG9yID0gc3Qud2Fsa2VkT3V0XG4gICAgICAgID8gMHg2NjY2NjZcbiAgICAgICAgOiBzdC53YWxrb3V0Umlza1xuICAgICAgICA/IDB4ZTAzZTNlXG4gICAgICAgIDogc3QuZGVhZGxvY2tlZFxuICAgICAgICA/IDB4ZTU4ZTI2XG4gICAgICAgIDogMHg1MmI3ODg7XG4gICAgICBjb25zdCBlbmRBbmdsZSA9IC1NYXRoLlBJIC8gMiArIChNYXRoLlBJICogMiAqIE1hdGgubWF4KDAsIHN0LnBhdGllbmNlKSkgLyAxMDA7XG4gICAgICBzZWF0LnJpbmdHZngubGluZVN0eWxlKDYsIGFyY0NvbG9yLCAwLjk1KTtcbiAgICAgIHNlYXQucmluZ0dmeC5iZWdpblBhdGgoKTtcbiAgICAgIHNlYXQucmluZ0dmeC5hcmMoMCwgMCwgcmFkaXVzLCAtTWF0aC5QSSAvIDIsIGVuZEFuZ2xlLCBmYWxzZSk7XG4gICAgICBzZWF0LnJpbmdHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBOYW1lcGxhdGUgYmFja2luZ1xuICAgICAgc2VhdC5uYW1lUGxhdGVCZy5jbGVhcigpO1xuICAgICAgc2VhdC5uYW1lUGxhdGVCZy5maWxsU3R5bGUoMHgxZjEzMGIsIDAuODgpO1xuICAgICAgc2VhdC5uYW1lUGxhdGVCZy5saW5lU3R5bGUoMS41LCAweGM4OWIzYywgMC43NSk7XG4gICAgICBzZWF0Lm5hbWVQbGF0ZUJnLmZpbGxSb3VuZGVkUmVjdCgtNzYsIDU2LCAxNTIsIDQyLCA3KTtcbiAgICAgIHNlYXQubmFtZVBsYXRlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTc2LCA1NiwgMTUyLCA0MiwgNyk7XG5cbiAgICAgIGlmIChzdC53YWxrZWRPdXQpIHtcbiAgICAgICAgc2VhdC5zdGF0dXNUZXh0LnNldFRleHQoJ1dBTEtFRCBPVVQnKS5zZXRDb2xvcignI2ZmN2I3YicpO1xuICAgICAgfSBlbHNlIGlmIChzdC53YWxrb3V0Umlzaykge1xuICAgICAgICBzZWF0LnN0YXR1c1RleHQuc2V0VGV4dChgV0FMS09VVCBSSVNLICgke3N0LnBhdGllbmNlfSUpYCkuc2V0Q29sb3IoJyNmZjZiNmInKTtcbiAgICAgIH0gZWxzZSBpZiAoc3QuZGVhZGxvY2tlZCkge1xuICAgICAgICBzZWF0LnN0YXR1c1RleHQuc2V0VGV4dChgREVBRExPQ0sgKCR7c3QucGF0aWVuY2V9JSlgKS5zZXRDb2xvcignI2ZmYjc0ZCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VhdC5zdGF0dXNUZXh0LnNldFRleHQoYFBhdGllbmNlICR7c3QucGF0aWVuY2V9JWApLnNldENvbG9yKCcjZThjMzZiJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U2VhbFN0YW1wQW5pbWF0aW9uKGNsYXVzZUluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zZWFsU2xvdHNbY2xhdXNlSW5kZXhdO1xuICAgIGlmICghc2xvdCkgcmV0dXJuO1xuICAgIHNsb3Quc2VhbEltZy5zZXRWaXNpYmxlKHRydWUpLnNldFNjYWxlKDAuNDYpLnNldEFscGhhKDAuMik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNsb3Quc2VhbEltZyxcbiAgICAgIHNjYWxlOiAwLjI0LFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgZWFzZTogJ0JhY2suT3V0JyxcbiAgICB9KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNDAsIDAuMDA0KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheUVudm95UHVsc2UoZW52b3lJZDogRW52b3lJZCwgcG9zaXRpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzZWF0ID0gdGhpcy5lbnZveVNlYXRzLmdldChlbnZveUlkKTtcbiAgICBpZiAoIXNlYXQpIHJldHVybjtcbiAgICBjb25zdCB0aW50Q29sb3IgPSBwb3NpdGl2ZSA/IDB4OTVkNWIyIDogMHhmZjc1OGY7XG4gICAgc2VhdC5wb3J0cmFpdC5zZXRUaW50KHRpbnRDb2xvcik7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI2MCwgKCkgPT4ge1xuICAgICAgaWYgKHNlYXQucG9ydHJhaXQgJiYgc2VhdC5wb3J0cmFpdC5zY2VuZSkge1xuICAgICAgICBzZWF0LnBvcnRyYWl0LmNsZWFyVGludCgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBzZWF0LmNvbnRhaW5lcixcbiAgICAgIHNjYWxlWDogc2VhdC5iYXNlU2NhbGUgKiAxLjA5LFxuICAgICAgc2NhbGVZOiBzZWF0LmJhc2VTY2FsZSAqIDEuMDksXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZHVyYXRpb246IDE1MCxcbiAgICAgIGVhc2U6ICdTaW5lLkluT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgY2FuZGxlbGlnaHQgcHVsc2VcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgZmxpY2tlciA9IDAuMDkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMy4xKSAqIDAuMDIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNy4zKSAqIDAuMDE7XG4gICAgdGhpcy5jYW5kbGVHbG93LmNsZWFyKCk7XG4gICAgdGhpcy5jYW5kbGVHbG93LmZpbGxTdHlsZSgweGZmYzk2NiwgZmxpY2tlcik7XG4gICAgdGhpcy5jYW5kbGVHbG93LmZpbGxDaXJjbGUodyAqIDAuNSwgaCAqIDAuNDYsIE1hdGgubWluKHcsIGgpICogMC4zNCk7XG5cbiAgICAvLyBTdWJ0bGUgcXVpbGwgZmxvYXRcbiAgICBpZiAodGhpcy5xdWlsbFNwcml0ZSkge1xuICAgICAgdGhpcy5xdWlsbFNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMS40KSAqIDAuMDI1KTtcbiAgICB9XG5cbiAgICAvLyBEcmlmdCBnb2xkZW4gZHVzdCBtb3Rlc1xuICAgIHRoaXMuZHVzdEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS55IDwgLTEwKSB7XG4gICAgICAgIG0ueSA9IGggKyAxMDtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKSAqIHc7XG4gICAgICB9XG4gICAgICBpZiAobS54IDwgLTEwKSBtLnggPSB3ICsgMTA7XG4gICAgICBpZiAobS54ID4gdyArIDEwKSBtLnggPSAtMTA7XG4gICAgICB0aGlzLmR1c3RHZnguZmlsbFN0eWxlKDB4ZjhkZTljLCBtLmEpO1xuICAgICAgdGhpcy5kdXN0R2Z4LmZpbGxDaXJjbGUobS54LCBtLnksIG0ucik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ29uY2VwdERlZmluaXRpb24sXG4gIENvbmNlcHRJZCxcbiAgQ29uc3BpcmFjeUNvbmZpZyxcbiAgRW52b3lDb25maWcsXG4gIFRyZWF0eUNsYXVzZUNvbmZpZyxcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBFTlZPWVM6IEVudm95Q29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ2ltcGVyaWFsJyxcbiAgICBuYW1lOiAnQmFyb24gdm9uIEZhbGtlbmJlcmcnLFxuICAgIGZhY3Rpb246ICdJbXBlcmlhbCBDcm93bicsXG4gICAgY2l0eTogJ1ZpZW5uYSAvIE1cdTAwRkNuc3RlcicsXG4gICAgY29sb3I6ICcjOWUyYTJiJyxcbiAgICBzcHJpdGVLZXk6ICdlbnZveV9pbXBlcmlhbCcsXG4gICAgcHJpb3JpdGllczogJ1ByZXNlcnZpbmcgaW1wZXJpYWwgYXV0aG9yaXR5LCBDYXRob2xpYyByaWdodHMsIGFuZCBhdm9pZGluZyBoYXJzaCB0ZXJyaXRvcmlhbCBsb3NzZXMuJyxcbiAgICBpbml0aWFsUGF0aWVuY2U6IDY0LFxuICAgIHNoaXBwaW5nT2ZmZXJUaXRsZTogJ0RhbnViZSAmIFRyaWVzdGUgSW1wZXJpYWwgQ2hhcnRlcicsXG4gICAgc2hpcHBpbmdPZmZlckRlc2M6ICdHcmFudCBwcmlvcml0eSByaXZlciB0YXJpZmZzIGFsb25nIHRoZSBEYW51YmUgYW5kIHNhZmUgaW1wZXJpYWwgdHJhZGUgY29udm95cyB0byBrZWVwIFZpZW5uYSBhdCB0aGUgdGFibGUuJyxcbiAgICBzaGlwcGluZ1JpdmFsOiAnZnJlbmNoJyxcbiAgICBwZXJzdWFzaW9uT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2ltcF9vcmRlcicsXG4gICAgICAgIGxhYmVsOiAnQXBwZWFsIHRvIExhc3RpbmcgT3JkZXInLFxuICAgICAgICBzdW1tYXJ5OiAnRW1waGFzaXplIHRoYXQgYSBsZWdhbCB0cmVhdHkgcHJvdGVjdHMgaW1wZXJpYWwgbGFuZHMgYmV0dGVyIHRoYW4gZW5kbGVzcyBtZXJjZW5hcnkgYXJtaWVzLicsXG4gICAgICAgIHBhdGllbmNlRGVsdGE6IDE1LFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogLTQsXG4gICAgICAgIHBlYWNlRGVsdGE6IDQsXG4gICAgICAgIGNvc3Q6IDEsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ltcF9kaWduaXR5JyxcbiAgICAgICAgbGFiZWw6ICdBZmZpcm0gQ2VyZW1vbmlhbCBQcmVjZWRlbmNlJyxcbiAgICAgICAgc3VtbWFyeTogJ0hvbm9yIHRoZSBFbXBlcm9yXFwncyB0cmFkaXRpb25hbCBkaXBsb21hdGljIHJhbmsgd2hpbGUga2VlcGluZyBsZWdhbCBzb3ZlcmVpZ250eSBlcXVhbC4nLFxuICAgICAgICBwYXRpZW5jZURlbHRhOiAxOCxcbiAgICAgICAgd2FyVGhyZWF0RGVsdGE6IC0yLFxuICAgICAgICBwZWFjZURlbHRhOiAzLFxuICAgICAgICByaXBwbGU6IHsgZnJlbmNoOiAtNCB9LFxuICAgICAgICBjb3N0OiAxLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmcmVuY2gnLFxuICAgIG5hbWU6ICdNYXJxdWlzIGRlIFZhbG9pcy1Db3VyJyxcbiAgICBmYWN0aW9uOiAnRnJlbmNoIERlbGVnYXRpb24nLFxuICAgIGNpdHk6ICdQYXJpcyAvIE1cdTAwRkNuc3RlcicsXG4gICAgY29sb3I6ICcjMWQ0ZTg5JyxcbiAgICBzcHJpdGVLZXk6ICdlbnZveV9mcmVuY2gnLFxuICAgIHByaW9yaXRpZXM6ICdTZWN1cmluZyB0aGUgUmhpbmUgZnJvbnRpZXIgYW5kIGJ1aWxkaW5nIGEgQmFsYW5jZSBvZiBQb3dlciBzbyBubyBzaW5nbGUgZW1waXJlIGRvbWluYXRlcyBFdXJvcGUuJyxcbiAgICBpbml0aWFsUGF0aWVuY2U6IDYyLFxuICAgIHNoaXBwaW5nT2ZmZXJUaXRsZTogJ1JoaW5lICYgQXRsYW50aWMgTWVyY2FudGlsZSBQYXNzJyxcbiAgICBzaGlwcGluZ09mZmVyRGVzYzogJ09mZmVyIEZyZW5jaCBtZXJjaGFudCBmbGVldHMgcHJlZmVyZW50aWFsIHJpdmVyIHRvbGxzIG9uIHRoZSB1cHBlciBSaGluZSBhbmQgQmlzY2F5IHBvcnRzLicsXG4gICAgc2hpcHBpbmdSaXZhbDogJ2R1dGNoJyxcbiAgICBwZXJzdWFzaW9uT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2ZyX2JhbGFuY2UnLFxuICAgICAgICBsYWJlbDogJ0NoYW1waW9uIEJhbGFuY2Ugb2YgUG93ZXInLFxuICAgICAgICBzdW1tYXJ5OiAnRnJhbWUgdGhlIHRyZWF0eSBhcyBhIGxhc3Rpbmcgc2hpZWxkIGFnYWluc3QgYW55IGZ1dHVyZSByaXZhbCBlbXBpcmUuJyxcbiAgICAgICAgcGF0aWVuY2VEZWx0YTogMTYsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiAtNCxcbiAgICAgICAgcGVhY2VEZWx0YTogNCxcbiAgICAgICAgY29zdDogMSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZnJfcHJlc3RpZ2UnLFxuICAgICAgICBsYWJlbDogJ0NyZWRpdCBQYXJpcyBhcyBQZWFjZW1ha2VyJyxcbiAgICAgICAgc3VtbWFyeTogJ1B1YmxpY2x5IHJlY29nbml6ZSBGcmFuY2VcXCdzIGRpcGxvbWF0aWMgbGVhZGVyc2hpcCBpbiBzaGFwaW5nIHRoZSBjb25ncmVzcy4nLFxuICAgICAgICBwYXRpZW5jZURlbHRhOiAxOSxcbiAgICAgICAgd2FyVGhyZWF0RGVsdGE6IC0yLFxuICAgICAgICBwZWFjZURlbHRhOiAyLFxuICAgICAgICByaXBwbGU6IHsgaW1wZXJpYWw6IC01IH0sXG4gICAgICAgIGNvc3Q6IDEsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N3ZWRpc2gnLFxuICAgIG5hbWU6ICdDb3VudGVzcyBBc3RyaWQgTGluZGhvbG0nLFxuICAgIGZhY3Rpb246ICdTd2VkaXNoIENyb3duJyxcbiAgICBjaXR5OiAnU3RvY2tob2xtIC8gT3NuYWJyXHUwMEZDY2snLFxuICAgIGNvbG9yOiAnI2I4ODYwYicsXG4gICAgc3ByaXRlS2V5OiAnZW52b3lfc3dlZGlzaCcsXG4gICAgcHJpb3JpdGllczogJ0JhbHRpYyBwb3J0IGFjY2VzcywgZmFpciB3YXIgY29tcGVuc2F0aW9uIHRvIGRlbW9iaWxpemUgdHJvb3BzLCBhbmQgUHJvdGVzdGFudCBwcm90ZWN0aW9ucy4nLFxuICAgIGluaXRpYWxQYXRpZW5jZTogNjAsXG4gICAgc2hpcHBpbmdPZmZlclRpdGxlOiAnQmFsdGljIFRpbWJlciAmIFNvdW5kIFRvbGwgUmlnaHRzJyxcbiAgICBzaGlwcGluZ09mZmVyRGVzYzogJ0d1YXJhbnRlZSBleGNsdXNpdmUgQmFsdGljIHBvcnQgYWNjZXNzIGFuZCByZWR1Y2VkIFNvdW5kIHNoaXBwaW5nIGR1dGllcyBmb3IgU3dlZGlzaCB2ZXNzZWxzLicsXG4gICAgc2hpcHBpbmdSaXZhbDogJ2ltcGVyaWFsJyxcbiAgICBwZXJzdWFzaW9uT3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3N3X2RlbW9iJyxcbiAgICAgICAgbGFiZWw6ICdHdWFyYW50ZWUgT3JkZXJlZCBEZW1vYmlsaXphdGlvbicsXG4gICAgICAgIHN1bW1hcnk6ICdQcm9taXNlIHJlbGlhYmxlIHN0YWdlZCBwYXltZW50cyBzbyBTd2VkaXNoIHNvbGRpZXJzIGNhbiByZXR1cm4gaG9tZSBwZWFjZWZ1bGx5LicsXG4gICAgICAgIHBhdGllbmNlRGVsdGE6IDE2LFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogLTUsXG4gICAgICAgIHBlYWNlRGVsdGE6IDQsXG4gICAgICAgIGNvc3Q6IDEsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3N3X25vcnRoJyxcbiAgICAgICAgbGFiZWw6ICdSZWNvZ25pemUgQmFsdGljIFRyYWRlIFJvbGUnLFxuICAgICAgICBzdW1tYXJ5OiAnU3VwcG9ydCBTd2VkZW5cXCdzIHNlYXQgaW4gbm9ydGhlcm4gaW1wZXJpYWwgY291bmNpbHMgZm9yIHBlYWNlZnVsIGNvbW1lcmNlLicsXG4gICAgICAgIHBhdGllbmNlRGVsdGE6IDE4LFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogLTIsXG4gICAgICAgIHBlYWNlRGVsdGE6IDMsXG4gICAgICAgIHJpcHBsZTogeyBkdXRjaDogLTQgfSxcbiAgICAgICAgY29zdDogMSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZHV0Y2gnLFxuICAgIG5hbWU6ICdQZW5zaW9uYXJ5IHZhbiBkZXIgTWVlcicsXG4gICAgZmFjdGlvbjogJ0R1dGNoIFJlcHVibGljJyxcbiAgICBjaXR5OiAnVGhlIEhhZ3VlIC8gTVx1MDBGQ25zdGVyJyxcbiAgICBjb2xvcjogJyNjODVhMTcnLFxuICAgIHNwcml0ZUtleTogJ2Vudm95X2R1dGNoJyxcbiAgICBwcmlvcml0aWVzOiAnRm9ybWFsIHJlY29nbml0aW9uIG9mIER1dGNoIGluZGVwZW5kZW5jZSAoc292ZXJlaWdudHkpLCBvcGVuIG1hcml0aW1lIHRyYWRlLCBhbmQgcmVsaWdpb3VzIHRvbGVyYXRpb24uJyxcbiAgICBpbml0aWFsUGF0aWVuY2U6IDY4LFxuICAgIHNoaXBwaW5nT2ZmZXJUaXRsZTogJ05vcnRoIFNlYSAmIFNjaGVsZHQgRnJlZS1UcmFkZSBDaGFydGVyJyxcbiAgICBzaGlwcGluZ09mZmVyRGVzYzogJ1NlY3VyZSBleGNsdXNpdmUgbWVyY2hhbnQgY29udm95IHByb3RlY3Rpb25zIGFuZCBvcGVuIG1hcml0aW1lIHNoaXBwaW5nIGxhbmVzIGZvciBEdXRjaCB0cmFkZXJzLicsXG4gICAgc2hpcHBpbmdSaXZhbDogJ3N3ZWRpc2gnLFxuICAgIHBlcnN1YXNpb25PcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZHVfdHJhZGUnLFxuICAgICAgICBsYWJlbDogJ0hpZ2hsaWdodCBQZWFjZXRpbWUgUHJvc3Blcml0eScsXG4gICAgICAgIHN1bW1hcnk6ICdTaG93IGhvdyBlbmRpbmcgdGhlIHdhciByZW9wZW5zIGV2ZXJ5IEV1cm9wZWFuIHBvcnQgdG8gcGVhY2VmdWwgRHV0Y2ggY29tbWVyY2UuJyxcbiAgICAgICAgcGF0aWVuY2VEZWx0YTogMTUsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiAtNCxcbiAgICAgICAgcGVhY2VEZWx0YTogNSxcbiAgICAgICAgY29zdDogMSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZHVfc292ZXJlaWduJyxcbiAgICAgICAgbGFiZWw6ICdQbGVkZ2UgRnVsbCBMZWdhbCBJbmRlcGVuZGVuY2UnLFxuICAgICAgICBzdW1tYXJ5OiAnQ29uZmlybSB0aGUgUmVwdWJsaWNcXCdzIHN0YXR1cyBhcyBhbiBlcXVhbCBzb3ZlcmVpZ24gbmF0aW9uIHVuZGVyIGludGVybmF0aW9uYWwgbGF3LicsXG4gICAgICAgIHBhdGllbmNlRGVsdGE6IDE5LFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogLTMsXG4gICAgICAgIHBlYWNlRGVsdGE6IDMsXG4gICAgICAgIHJpcHBsZTogeyBpbXBlcmlhbDogLTQgfSxcbiAgICAgICAgY29zdDogMSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXN0YXRlcycsXG4gICAgbmFtZTogJ01hZ2lzdHJhdGUgTHVrYXMgQnJlbm5lcicsXG4gICAgZmFjdGlvbjogJ1Byb3Rlc3RhbnQgRXN0YXRlcycsXG4gICAgY2l0eTogJ09zbmFiclx1MDBGQ2NrJyxcbiAgICBjb2xvcjogJyMyZDZhNGYnLFxuICAgIHNwcml0ZUtleTogJ2Vudm95X2VzdGF0ZXMnLFxuICAgIHByaW9yaXRpZXM6ICdNaW5vcml0eSB3b3JzaGlwIGd1YXJhbnRlZXMsIGxvY2FsIHNlbGYtZ292ZXJubWVudCwgYW5kIHJlYnVpbGRpbmcgZGV2YXN0YXRlZCBHZXJtYW4gdG93bnMuJyxcbiAgICBpbml0aWFsUGF0aWVuY2U6IDYyLFxuICAgIHNoaXBwaW5nT2ZmZXJUaXRsZTogJ0VsYmUgJiBXZXNlciBGcmVlLUd1aWxkIENoYXJ0ZXInLFxuICAgIHNoaXBwaW5nT2ZmZXJEZXNjOiAnR3JhbnQgT3NuYWJyXHUwMEZDY2sgYW5kIEdlcm1hbiByaXZlciB0b3ducyB0b2xsLWZyZWUgZ3JhaW4gYW5kIHRpbWJlciBzaGlwcGluZyB0byByZWJ1aWxkIGZhc3Rlci4nLFxuICAgIHNoaXBwaW5nUml2YWw6ICdpbXBlcmlhbCcsXG4gICAgcGVyc3Vhc2lvbk9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlc190b2xlcmF0aW9uJyxcbiAgICAgICAgbGFiZWw6ICdEZWZlbmQgTWlub3JpdHkgV29yc2hpcCBSaWdodHMnLFxuICAgICAgICBzdW1tYXJ5OiAnQ29tbWl0IHRvIHdyaXR0ZW4gbGVnYWwgcHJvdGVjdGlvbnMgc28gZmFtaWxpZXMgY2FuIHdvcnNoaXAgcGVhY2VmdWxseSB3aXRob3V0IGZlYXIuJyxcbiAgICAgICAgcGF0aWVuY2VEZWx0YTogMTYsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiAtNCxcbiAgICAgICAgcGVhY2VEZWx0YTogNSxcbiAgICAgICAgY29zdDogMSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXNfcmVidWlsZCcsXG4gICAgICAgIGxhYmVsOiAnUHJpb3JpdGl6ZSBUb3duIFJlY29uc3RydWN0aW9uJyxcbiAgICAgICAgc3VtbWFyeTogJ0RpcmVjdCBwZWFjZSBmdW5kcyB0b3dhcmQgcmVidWlsZGluZyBmYXJtcywgc2Nob29scywgYW5kIGxvY2FsIGNpdmljIGhhbGxzLicsXG4gICAgICAgIHBhdGllbmNlRGVsdGE6IDE4LFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogLTMsXG4gICAgICAgIHBlYWNlRGVsdGE6IDQsXG4gICAgICAgIHJpcHBsZTogeyBzd2VkaXNoOiAtMyB9LFxuICAgICAgICBjb3N0OiAxLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRSRUFUWV9DTEFVU0VTOiBUcmVhdHlDbGF1c2VDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnc292ZXJlaWdudHknLFxuICAgIHRpdGxlOiAnVGVycml0b3JpYWwgU292ZXJlaWdudHknLFxuICAgIGNvbmNlcHRJZDogJ3NvdmVyZWlnbnR5JyxcbiAgICBwbGFpblN1bW1hcnk6ICdEZWZpbmUgY2xlYXIgYm9yZGVycyBhbmQgdGhlIHJ1bGUgdGhhdCBlYWNoIHN0YXRlIGdvdmVybnMgaXRzIG93biB0ZXJyaXRvcnkgd2l0aG91dCBvdXRzaWRlIGludGVyZmVyZW5jZS4nLFxuICAgIHZhcmlhbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc292X2JhbGFuY2VkJyxcbiAgICAgICAgdGl0bGU6ICdNdXR1YWwgV2VzdHBoYWxpYW4gU292ZXJlaWdudHknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1JlY29nbml6ZSBEdXRjaCBpbmRlcGVuZGVuY2UgYW5kIGxvY2FsIHNlbGYtcnVsZSB3aGlsZSBrZWVwaW5nIHJlc3BlY3RmdWwgaW1wZXJpYWwgdGllcy4nLFxuICAgICAgICBjb3N0OiAyLFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogLTEwLFxuICAgICAgICBwZWFjZURlbHRhOiAxOCxcbiAgICAgICAgZW52b3lEZWx0YXM6IHsgaW1wZXJpYWw6IDIsIGZyZW5jaDogOCwgc3dlZGlzaDogNiwgZHV0Y2g6IDE2LCBlc3RhdGVzOiAxMiB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzb3ZfaW1wZXJpYWwnLFxuICAgICAgICB0aXRsZTogJ0ltcGVyaWFsIENyb3duIFByaW1hY3knLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1ByZXNlcnZlIHN0cm9uZyBjZW50cmFsIGF1dGhvcml0eSBpbiBWaWVubmEgd2l0aCBsaW1pdGVkIGxvY2FsIGNvbmNlc3Npb25zLicsXG4gICAgICAgIGNvc3Q6IDEsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiA4LFxuICAgICAgICBwZWFjZURlbHRhOiAxMCxcbiAgICAgICAgZW52b3lEZWx0YXM6IHsgaW1wZXJpYWw6IDE4LCBmcmVuY2g6IC0xMiwgc3dlZGlzaDogLTgsIGR1dGNoOiAtMTQsIGVzdGF0ZXM6IC0xMCB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzb3ZfZnJhZ21lbnRlZCcsXG4gICAgICAgIHRpdGxlOiAnRnVsbCBQYXJ0aXRpb24gJiBBdXRvbm9teScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU3RyaXAgY2VudHJhbCBhdXRob3JpdHkgY29tcGxldGVseSBhbmQgdHJhbnNmZXIga2V5IGZyb250aWVyIGZvcnRyZXNzZXMgdG8gRnJhbmNlIGFuZCBTd2VkZW4uJyxcbiAgICAgICAgY29zdDogMSxcbiAgICAgICAgd2FyVGhyZWF0RGVsdGE6IDksXG4gICAgICAgIHBlYWNlRGVsdGE6IDExLFxuICAgICAgICBlbnZveURlbHRhczogeyBpbXBlcmlhbDogLTE4LCBmcmVuY2g6IDE2LCBzd2VkaXNoOiAxNCwgZHV0Y2g6IDgsIGVzdGF0ZXM6IDYgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnd29yc2hpcCcsXG4gICAgdGl0bGU6ICdNaW5vcml0eSBXb3JzaGlwIEd1YXJhbnRlZXMnLFxuICAgIGNvbmNlcHRJZDogJ21pbm9yaXR5X3dvcnNoaXAnLFxuICAgIHBsYWluU3VtbWFyeTogJ1Byb3RlY3QgQ2F0aG9saWMsIEx1dGhlcmFuLCBhbmQgUmVmb3JtZWQgY29tbXVuaXRpZXMgc28gZmFpdGggbm8gbG9uZ2VyIHNwYXJrcyBjb250aW5lbnQtd2lkZSB3YXJzLicsXG4gICAgdmFyaWFudHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3b3JfYmFsYW5jZWQnLFxuICAgICAgICB0aXRsZTogJzE2MjQgTm9ybWFsLVllYXIgQ29tcHJvbWlzZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnVXNlIDE2MjQgYXMgdGhlIGZhaXIgYmFzZWxpbmUgYW5kIGd1YXJhbnRlZSBwcml2YXRlIHdvcnNoaXAgcmlnaHRzIGZvciByZWxpZ2lvdXMgbWlub3JpdGllcyBldmVyeXdoZXJlLicsXG4gICAgICAgIGNvc3Q6IDIsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiAtMTEsXG4gICAgICAgIHBlYWNlRGVsdGE6IDE4LFxuICAgICAgICBlbnZveURlbHRhczogeyBpbXBlcmlhbDogNiwgZnJlbmNoOiA2LCBzd2VkaXNoOiAxMCwgZHV0Y2g6IDEyLCBlc3RhdGVzOiAxNiB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3b3Jfc3RyaWN0JyxcbiAgICAgICAgdGl0bGU6ICdSdWxlclxcJ3MgRmFpdGggT25seScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQWxsb3cgcnVsZXJzIHRvIGVuZm9yY2Ugb25lIHVuaWZvcm0gcmVsaWdpb24gaW4gZWFjaCBwcm92aW5jZSwgd2l0aCBtaW5pbWFsIG1pbm9yaXR5IHByb3RlY3Rpb24uJyxcbiAgICAgICAgY29zdDogMSxcbiAgICAgICAgd2FyVGhyZWF0RGVsdGE6IDEwLFxuICAgICAgICBwZWFjZURlbHRhOiA5LFxuICAgICAgICBlbnZveURlbHRhczogeyBpbXBlcmlhbDogMTYsIGZyZW5jaDogNCwgc3dlZGlzaDogLTE0LCBkdXRjaDogLTEwLCBlc3RhdGVzOiAtMTggfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnd29yX29wZW4nLFxuICAgICAgICB0aXRsZTogJ1VucmVzdHJpY3RlZCBDb25mZXNzaW9uYWwgU2hpZnQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0ltbWVkaWF0ZWx5IG92ZXJ0dXJuIENhdGhvbGljIGNodXJjaCBob2xkaW5ncyBhY3Jvc3MgY29udGVzdGVkIG5vcnRoZXJuIGRpc3RyaWN0cy4nLFxuICAgICAgICBjb3N0OiAxLFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogOSxcbiAgICAgICAgcGVhY2VEZWx0YTogMTAsXG4gICAgICAgIGVudm95RGVsdGFzOiB7IGltcGVyaWFsOiAtMTgsIGZyZW5jaDogLTEwLCBzd2VkaXNoOiAxNCwgZHV0Y2g6IDgsIGVzdGF0ZXM6IDE2IH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JhbGFuY2UnLFxuICAgIHRpdGxlOiAnQmFsYW5jZSBvZiBQb3dlciBQYWN0JyxcbiAgICBjb25jZXB0SWQ6ICdiYWxhbmNlX29mX3Bvd2VyJyxcbiAgICBwbGFpblN1bW1hcnk6ICdFc3RhYmxpc2ggY29sbGVjdGl2ZSBzZWN1cml0eSBydWxlcyBzbyBubyBzaW5nbGUga2luZ2RvbSBjYW4gY29ucXVlciBpdHMgbmVpZ2hib3JzIHVub3Bwb3NlZC4nLFxuICAgIHZhcmlhbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmFsX2JhbGFuY2VkJyxcbiAgICAgICAgdGl0bGU6ICdDb2xsZWN0aXZlIEd1YXJhbnRlZSBvZiBQZWFjZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQWxsIHNpZ25hdG9yeSBwb3dlcnMgcGxlZGdlIHRvIG1lZGlhdGUgZGlzcHV0ZXMgZmlyc3QgYW5kIGRlZmVuZCB0aGUgdHJlYXR5IGpvaW50bHkuJyxcbiAgICAgICAgY29zdDogMixcbiAgICAgICAgd2FyVGhyZWF0RGVsdGE6IC0xMixcbiAgICAgICAgcGVhY2VEZWx0YTogMTgsXG4gICAgICAgIGVudm95RGVsdGFzOiB7IGltcGVyaWFsOiA2LCBmcmVuY2g6IDE0LCBzd2VkaXNoOiAxMCwgZHV0Y2g6IDEwLCBlc3RhdGVzOiAxMCB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiYWxfZnJlbmNoJyxcbiAgICAgICAgdGl0bGU6ICdXZXN0ZXJuIENvYWxpdGlvbiBXYXRjaCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnR3JhbnQgRnJhbmNlIHBlcm1hbmVudCBnYXJyaXNvbiByaWdodHMgYWxvbmcgdGhlIFJoaW5lIHRvIGNoZWNrIGltcGVyaWFsIGFybWllcy4nLFxuICAgICAgICBjb3N0OiAxLFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogOCxcbiAgICAgICAgcGVhY2VEZWx0YTogMTEsXG4gICAgICAgIGVudm95RGVsdGFzOiB7IGltcGVyaWFsOiAtMTYsIGZyZW5jaDogMTgsIHN3ZWRpc2g6IDYsIGR1dGNoOiA0LCBlc3RhdGVzOiAtNCB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiYWxfYXJtZWQnLFxuICAgICAgICB0aXRsZTogJ0FybWVkIE5ldXRyYWxpdHkgWm9uZXMnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0tlZXAgc3RhbmRpbmcgYXJtaWVzIG9uIHRoZSBib3JkZXJzIGFzIGEgZGV0ZXJyZW50IHJhdGhlciB0aGFuIGpvaW50IGRpcGxvbWFjeS4nLFxuICAgICAgICBjb3N0OiAxLFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogNixcbiAgICAgICAgcGVhY2VEZWx0YTogMTAsXG4gICAgICAgIGVudm95RGVsdGFzOiB7IGltcGVyaWFsOiA4LCBmcmVuY2g6IC02LCBzd2VkaXNoOiA4LCBkdXRjaDogLTgsIGVzdGF0ZXM6IC04IH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbXBlbnNhdGlvbicsXG4gICAgdGl0bGU6ICdXYXIgQ29tcGVuc2F0aW9uICYgRGVtb2JpbGl6YXRpb24nLFxuICAgIGNvbmNlcHRJZDogJ21lZGlhdGlvbl9zdW1taXQnLFxuICAgIHBsYWluU3VtbWFyeTogJ0Z1bmQgdGhlIHBlYWNlZnVsIHdpdGhkcmF3YWwgb2YgYXJtaWVzIHdpdGhvdXQgYmFua3J1cHRpbmcgd2FyLXRvcm4gdG93bnMuJyxcbiAgICB2YXJpYW50czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NvbXBfYmFsYW5jZWQnLFxuICAgICAgICB0aXRsZTogJ1N0YWdlZCBEZW1vYmlsaXphdGlvbiBGdW5kJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdTcHJlYWQgZmFpciBwYXltZW50cyBhY3Jvc3MgdGhyZWUgeWVhcnMgd2hpbGUgYXJtaWVzIHdpdGhkcmF3IGluIHZlcmlmaWVkIHN0YWdlcy4nLFxuICAgICAgICBjb3N0OiAyLFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogLTEwLFxuICAgICAgICBwZWFjZURlbHRhOiAxNyxcbiAgICAgICAgZW52b3lEZWx0YXM6IHsgaW1wZXJpYWw6IDYsIGZyZW5jaDogNiwgc3dlZGlzaDogMTYsIGR1dGNoOiA4LCBlc3RhdGVzOiA4IH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NvbXBfaGVhdnknLFxuICAgICAgICB0aXRsZTogJ0ltbWVkaWF0ZSBIZWF2eSBSZXBhcmF0aW9ucycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnUGF5IFN3ZWRlbiBhbmQgRnJhbmNlIGltbWVkaWF0ZWx5IGJ5IGxldnlpbmcgc3RlZXAgZW1lcmdlbmN5IHRheGVzIG9uIEdlcm1hbiBlc3RhdGVzLicsXG4gICAgICAgIGNvc3Q6IDEsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiA5LFxuICAgICAgICBwZWFjZURlbHRhOiAxMCxcbiAgICAgICAgZW52b3lEZWx0YXM6IHsgaW1wZXJpYWw6IC0xMCwgZnJlbmNoOiAxMiwgc3dlZGlzaDogMTgsIGR1dGNoOiAyLCBlc3RhdGVzOiAtMTggfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29tcF9taW5pbWFsJyxcbiAgICAgICAgdGl0bGU6ICdBbW5lc3R5IFdpdGhvdXQgUGF5bWVudHMnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0ZvcmdpdmUgYWxsIHdhciBkZWJ0cyBpbW1lZGlhdGVseSwgbGVhdmluZyB1bnBhaWQgbWVyY2VuYXJ5IHJlZ2ltZW50cyByZXN0bGVzcy4nLFxuICAgICAgICBjb3N0OiAxLFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogMTEsXG4gICAgICAgIHBlYWNlRGVsdGE6IDksXG4gICAgICAgIGVudm95RGVsdGFzOiB7IGltcGVyaWFsOiAxMiwgZnJlbmNoOiAtMTAsIHN3ZWRpc2g6IC0xOCwgZHV0Y2g6IDQsIGVzdGF0ZXM6IDEyIH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VtYmFzc2llcycsXG4gICAgdGl0bGU6ICdSZXNpZGVudCBFbWJhc3NpZXMgJiBGcmVlIE5hdmlnYXRpb24nLFxuICAgIGNvbmNlcHRJZDogJ3Jlc2lkZW50X2VtYmFzc2llcycsXG4gICAgcGxhaW5TdW1tYXJ5OiAnQ3JlYXRlIHBlcm1hbmVudCBkaXBsb21hdGljIGVtYmFzc2llcyBhbmQgb3BlbiByaXZlci9zZWEgdHJhZGUgcm91dGVzIHNvIGZ1dHVyZSBkaXNwdXRlcyBhcmUgc29sdmVkIGJ5IHRhbGtpbmcuJyxcbiAgICB2YXJpYW50czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2VtYl9iYWxhbmNlZCcsXG4gICAgICAgIHRpdGxlOiAnUGVybWFuZW50IEVtYmFzc2llcyAmIE9wZW4gUml2ZXJzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdFeGNoYW5nZSByZXNpZGVudCBhbWJhc3NhZG9ycyBpbiBldmVyeSBjYXBpdGFsIGFuZCBsb3dlciB3YXItZXJhIHJpdmVyIHRvbGxzLicsXG4gICAgICAgIGNvc3Q6IDIsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiAtMTAsXG4gICAgICAgIHBlYWNlRGVsdGE6IDE3LFxuICAgICAgICBlbnZveURlbHRhczogeyBpbXBlcmlhbDogOCwgZnJlbmNoOiAxMCwgc3dlZGlzaDogOCwgZHV0Y2g6IDE2LCBlc3RhdGVzOiAxMCB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlbWJfbWFyaXRpbWUnLFxuICAgICAgICB0aXRsZTogJ01lcmNoYW50IEd1aWxkIE1vbm9wb2x5JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdPcGVuIHNlYSBsYW5lcyBleGNsdXNpdmVseSBmb3IgRHV0Y2ggYW5kIFN3ZWRpc2ggdHJhZGluZyBjb21wYW5pZXMuJyxcbiAgICAgICAgY29zdDogMSxcbiAgICAgICAgd2FyVGhyZWF0RGVsdGE6IDcsXG4gICAgICAgIHBlYWNlRGVsdGE6IDEwLFxuICAgICAgICBlbnZveURlbHRhczogeyBpbXBlcmlhbDogLTEyLCBmcmVuY2g6IC0xMCwgc3dlZGlzaDogMTQsIGR1dGNoOiAxOCwgZXN0YXRlczogLTQgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZW1iX2Nsb3NlZCcsXG4gICAgICAgIHRpdGxlOiAnTGltaXRlZCBFbnZveXMgT25seScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQWxsb3cgdGVtcG9yYXJ5IGNyaXNpcyBzdW1taXRzIG9ubHksIGtlZXBpbmcgc3RyaWN0IGJvcmRlciB0YXJpZmZzIGluIHBsYWNlLicsXG4gICAgICAgIGNvc3Q6IDEsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiA2LFxuICAgICAgICBwZWFjZURlbHRhOiA5LFxuICAgICAgICBlbnZveURlbHRhczogeyBpbXBlcmlhbDogMTAsIGZyZW5jaDogNCwgc3dlZGlzaDogLTgsIGR1dGNoOiAtMTQsIGVzdGF0ZXM6IC02IH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OU1BJUkFDSUVTOiBDb25zcGlyYWN5Q29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ21lcmNlbmFyeV9wYWN0JyxcbiAgICB0aXRsZTogJ1RoZSBTZWNyZXQgTWVyY2VuYXJ5IExlZGdlcicsXG4gICAgY3VscHJpdDogJ3N3ZWRpc2gnLFxuICAgIHBsb3RTdW1tYXJ5OiAnSGFyZGxpbmUgYXJteSBjb21tYW5kZXJzIGFyZSBzZWNyZXRseSBkZWxheWluZyB0cm9vcCB3aXRoZHJhd2FsIHRvIGZvcmNlIGhpZ2hlciByYW5zb20gcGF5bWVudHMuJyxcbiAgICBleHBvc2VkVGV4dDogJ1lvdXIgSW5mb3JtYW50IE5ldHdvcmsgaW50ZXJjZXB0ZWQgY29kZWQgZGlzcGF0Y2hlcyEgQSBoYXdraXNoIGZhY3Rpb24gaXMgZnVuZGluZyBtZXJjZW5hcnkgcmVnaW1lbnRzIHRvIHN0YWxsIHRoZSB0cmVhdHkgdW5sZXNzIGNvbmZyb250ZWQgcHVibGljbHkuJyxcbiAgICBjb25mcm9udE9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwdWJsaWNfYXVkaXQnLFxuICAgICAgICBsYWJlbDogJ0RlbWFuZCBQdWJsaWMgQWNjb3VudGFiaWxpdHknLFxuICAgICAgICBzdW1tYXJ5OiAnUmVhZCB0aGUgaW50ZXJjZXB0ZWQgbGVkZ2VyIGFsb3VkIGJlZm9yZSBhbGwgZW52b3lzIGFuZCBmcmVlemUgdW5hdXRob3JpemVkIHRyb29wIG1vdmVtZW50cy4nLFxuICAgICAgICB3YXJUaHJlYXREZWx0YTogLTE4LFxuICAgICAgICBwZWFjZURlbHRhOiAxMixcbiAgICAgICAgZW52b3lEZWx0YXM6IHsgaW1wZXJpYWw6IDEwLCBmcmVuY2g6IDgsIHN3ZWRpc2g6IC02LCBkdXRjaDogOCwgZXN0YXRlczogMTIgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYW1uZXN0eV9kaXNhcm0nLFxuICAgICAgICBsYWJlbDogJ09mZmVyIEFtbmVzdHkgZm9yIEltbWVkaWF0ZSBEaXNhcm1hbWVudCcsXG4gICAgICAgIHN1bW1hcnk6ICdBbGxvdyB0aGUgZGVsZWdhdGlvbiB0byBzYXZlIGZhY2UgaW4gZXhjaGFuZ2UgZm9yIGFuIGltbWVkaWF0ZSBzaWduZWQgcGxlZGdlIHRvIGRpc2JhbmQgbWVyY2VuYXJpZXMuJyxcbiAgICAgICAgd2FyVGhyZWF0RGVsdGE6IC0xNCxcbiAgICAgICAgcGVhY2VEZWx0YTogMTAsXG4gICAgICAgIGVudm95RGVsdGFzOiB7IGltcGVyaWFsOiA0LCBmcmVuY2g6IDYsIHN3ZWRpc2g6IDgsIGR1dGNoOiA2LCBlc3RhdGVzOiA2IH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JoaW5lX3NhYm90YWdlJyxcbiAgICB0aXRsZTogJ1RoZSBNaWRuaWdodCBSaGluZSBEaXNwYXRjaCcsXG4gICAgY3VscHJpdDogJ2ZyZW5jaCcsXG4gICAgcGxvdFN1bW1hcnk6ICdSaXZhbCBjb3VyaWVycyBhcmUgc3ByZWFkaW5nIGZvcmdlZCB0ZXJyaXRvcmlhbCBtYXBzIHRvIHByb3Zva2UgYSB3YWxrb3V0IGJldHdlZW4gVmllbm5hIGFuZCBQYXJpcy4nLFxuICAgIGV4cG9zZWRUZXh0OiAnSW5mb3JtYW50cyBjYXVnaHQgYSBjb3VyaWVyIGNhcnJ5aW5nIGZvcmdlZCBib3JkZXIgbWFwcyBkZXNpZ25lZCB0byBzYWJvdGFnZSB0aGUgTVx1MDBGQ25zdGVyIG5lZ290aWF0aW9ucyEnLFxuICAgIGNvbmZyb250T3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2V4cG9zZV9mb3JnZXJpZXMnLFxuICAgICAgICBsYWJlbDogJ0V4aGliaXQgdGhlIEZvcmdlZCBNYXBzJyxcbiAgICAgICAgc3VtbWFyeTogJ1BsYWNlIGJvdGggcmVhbCBhbmQgZm9yZ2VkIG1hcHMgb24gdGhlIHRhYmxlIHNvIGV2ZXJ5IGVudm95IHNlZXMgdGhlIHRydXRoIGFuZCBjb21taXRzIHRvIHZlcmlmaWVkIGJvcmRlcnMuJyxcbiAgICAgICAgd2FyVGhyZWF0RGVsdGE6IC0xOCxcbiAgICAgICAgcGVhY2VEZWx0YTogMTIsXG4gICAgICAgIGVudm95RGVsdGFzOiB7IGltcGVyaWFsOiAxMiwgZnJlbmNoOiAtNCwgc3dlZGlzaDogOCwgZHV0Y2g6IDgsIGVzdGF0ZXM6IDEwIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2pvaW50X3ZlcmlmaWNhdGlvbicsXG4gICAgICAgIGxhYmVsOiAnRm9ybSBhIEpvaW50IEJvcmRlciBDb21taXNzaW9uJyxcbiAgICAgICAgc3VtbWFyeTogJ1R1cm4gdGhlIGNyaXNpcyBpbnRvIGEgYmlwYXJ0aXNhbiBtYXAtY2hlY2tpbmcgY29tbWl0dGVlIGNoYWlyZWQgYnkgYWxsIGZpdmUgZGVsZWdhdGlvbnMuJyxcbiAgICAgICAgd2FyVGhyZWF0RGVsdGE6IC0xNSxcbiAgICAgICAgcGVhY2VEZWx0YTogMTMsXG4gICAgICAgIGVudm95RGVsdGFzOiB7IGltcGVyaWFsOiA4LCBmcmVuY2g6IDYsIHN3ZWRpc2g6IDYsIGR1dGNoOiA4LCBlc3RhdGVzOiA4IH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ29zbmFicnVja19ydW1vcicsXG4gICAgdGl0bGU6ICdUaGUgT3NuYWJyXHUwMEZDY2sgV2Fsa291dCBQbG90JyxcbiAgICBjdWxwcml0OiAnaW1wZXJpYWwnLFxuICAgIHBsb3RTdW1tYXJ5OiAnSGFyZGxpbmVycyBpbiBNXHUwMEZDbnN0ZXIgYXJlIHNlY3JldGx5IHByZXNzdXJpbmcgZGVsZWdhdGVzIHRvIGJveWNvdHQgdGhlIHJlbGlnaW91cyB0b2xlcmF0aW9uIHZvdGUuJyxcbiAgICBleHBvc2VkVGV4dDogJ1lvdXIgaW5mb3JtYW50cyB1bmNvdmVyZWQgYSBzZWNyZXQgcGxlZGdlIHVyZ2luZyBkZWxlZ2F0ZXMgdG8gYm95Y290dCB0aGUgTWlub3JpdHkgV29yc2hpcCB2b3RlIGFuZCByZXN0YXJ0IGZpZ2h0aW5nIScsXG4gICAgY29uZnJvbnRPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmluZF9wZWFjZV9vYXRoJyxcbiAgICAgICAgbGFiZWw6ICdDYWxsIGZvciBhIFB1YmxpYyBQZWFjZSBPYXRoJyxcbiAgICAgICAgc3VtbWFyeTogJ0hhbHQgcHJvY2VlZGluZ3MgYW5kIGludml0ZSBldmVyeSBlbnZveSB0byByZWFmZmlybSB0aGVpciBjb21taXRtZW50IHRvIGVuZGluZyB0aGUgd2FyIGluIGZyb250IG9mIHRoZSBmdWxsIGNvbmdyZXNzLicsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiAtMTgsXG4gICAgICAgIHBlYWNlRGVsdGE6IDEzLFxuICAgICAgICBlbnZveURlbHRhczogeyBpbXBlcmlhbDogLTQsIGZyZW5jaDogOCwgc3dlZGlzaDogMTAsIGR1dGNoOiAxMCwgZXN0YXRlczogMTQgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncXVpZXRfY29uY2Vzc2lvbicsXG4gICAgICAgIGxhYmVsOiAnUmVmcmFtZSBhcyBQcm9jZWR1cmFsIE1pc3VuZGVyc3RhbmRpbmcnLFxuICAgICAgICBzdW1tYXJ5OiAnRGlmZnVzZSB0ZW5zaW9ucyBnZW50bHkgd2hpbGUgbG9ja2luZyB0aGUgd29yc2hpcCB2b3RlIG9udG8gbmV4dCBtb250aFxcJ3MgYWdlbmRhLicsXG4gICAgICAgIHdhclRocmVhdERlbHRhOiAtMTMsXG4gICAgICAgIHBlYWNlRGVsdGE6IDksXG4gICAgICAgIGVudm95RGVsdGFzOiB7IGltcGVyaWFsOiA2LCBmcmVuY2g6IDQsIHN3ZWRpc2g6IDYsIGR1dGNoOiA2LCBlc3RhdGVzOiA4IH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHREZWZpbml0aW9uPiA9IHtcbiAgc292ZXJlaWdudHk6IHtcbiAgICBpZDogJ3NvdmVyZWlnbnR5JyxcbiAgICB0ZXJtOiAnVGVycml0b3JpYWwgU292ZXJlaWdudHknLFxuICAgIHN1YnRpdGxlOiAnU2VsZi1SdWxlIFdpdGhpbiBDbGVhciBCb3JkZXJzJyxcbiAgICBwbGFpbk1lYW5pbmc6ICdTb3ZlcmVpZ250eSBtZWFucyBlYWNoIGNvdW50cnkgaGFzIHRoZSBsZWdhbCByaWdodCB0byBnb3Zlcm4gaXRzIG93biBwZW9wbGUgYW5kIGJvcmRlcnMgd2l0aG91dCBvdXRzaWRlIHJ1bGVycyBtZWRkbGluZyBpbiBpdHMgYWZmYWlycy4nLFxuICAgIGhpc3RvcnkxNjQ4OiAnQmVmb3JlIDE2NDgsIG92ZXJsYXBwaW5nIGtpbmdzLCBlbXBlcm9ycywgYW5kIHJlbGlnaW91cyBhdXRob3JpdGllcyBjbGFzaGVkIG92ZXIgd2hvIHdhcyBpbiBjaGFyZ2UuIFRoZSBQZWFjZSBvZiBXZXN0cGhhbGlhIGhlbHBlZCBpbnZlbnQgdGhlIG1vZGVybiBpZGVhIG9mIGluZGVwZW5kZW50IG5hdGlvbi1zdGF0ZXMuJyxcbiAgICB0YWJsZVRpcDogJ0RyYWZ0aW5nIGEgYmFsYW5jZWQgU292ZXJlaWdudHkgY2xhdXNlIGJvb3N0cyBQZWFjZSBTdGFiaWxpdHkgYW5kIGVhcm5zIHN0cm9uZyBzdXBwb3J0IGZyb20gdGhlIER1dGNoIFJlcHVibGljIGFuZCBQcm90ZXN0YW50IEVzdGF0ZXMuJyxcbiAgfSxcbiAgbWlub3JpdHlfd29yc2hpcDoge1xuICAgIGlkOiAnbWlub3JpdHlfd29yc2hpcCcsXG4gICAgdGVybTogJ01pbm9yaXR5IFdvcnNoaXAgR3VhcmFudGVlcycsXG4gICAgc3VidGl0bGU6ICdMZWdhbCBQcm90ZWN0aW9ucyBmb3IgRGlmZmVyZW50IEZhaXRocycsXG4gICAgcGxhaW5NZWFuaW5nOiAnQSB3cml0dGVuIHByb21pc2UgdGhhdCBwZW9wbGUgd2hvc2UgcmVsaWdpb24gZGlmZmVycyBmcm9tIHRoZWlyIHJ1bGVyXFwncyBmYWl0aCBjYW4gc3RpbGwgd29yc2hpcCBwZWFjZWZ1bGx5IGluIHRoZWlyIGhvbWVzIGFuZCBjb21tdW5pdGllcy4nLFxuICAgIGhpc3RvcnkxNjQ4OiAnVGhlIFRoaXJ0eSBZZWFyc1xcJyBXYXIgYmVnYW4gcGFydGx5IG92ZXIgYml0dGVyIHJlbGlnaW91cyBjb25mbGljdHMuIFdlc3RwaGFsaWEgcmVjb2duaXplZCBDYXRob2xpYywgTHV0aGVyYW4sIGFuZCBSZWZvcm1lZCAoQ2FsdmluaXN0KSBmYWl0aHMgc28gcmVsaWdpb3VzIGRpZmZlcmVuY2VzIHdvdWxkIG5vdCB0cmlnZ2VyIGFub3RoZXIgY29udGluZW50YWwgd2FyLicsXG4gICAgdGFibGVUaXA6ICdCYWxhbmNlZCByZWxpZ2lvdXMgY29tcHJvbWlzZXMgbG93ZXIgV2FyIFRocmVhdCBzaGFycGx5IGFuZCBrZWVwIE9zbmFiclx1MDBGQ2NrXFwncyBQcm90ZXN0YW50IEVzdGF0ZXMgY29vcGVyYXRpdmUuJyxcbiAgfSxcbiAgYmFsYW5jZV9vZl9wb3dlcjoge1xuICAgIGlkOiAnYmFsYW5jZV9vZl9wb3dlcicsXG4gICAgdGVybTogJ0JhbGFuY2Ugb2YgUG93ZXInLFxuICAgIHN1YnRpdGxlOiAnUHJldmVudGluZyBBbnkgU2luZ2xlIEVtcGlyZSBmcm9tIERvbWluYXRpbmcnLFxuICAgIHBsYWluTWVhbmluZzogJ0Egc3lzdGVtIHdoZXJlIGNvdW50cmllcyBjb29wZXJhdGUgc28gbm8gb25lIG5hdGlvbiBncm93cyBzbyBzdHJvbmcgdGhhdCBpdCBjYW4gYnVsbHkgb3IgY29ucXVlciBhbGwgaXRzIG5laWdoYm9ycy4nLFxuICAgIGhpc3RvcnkxNjQ4OiAnRXVyb3BlYW4gZGlwbG9tYXRzIHJlYWxpemVkIHBlYWNlIG9ubHkgbGFzdGVkIHdoZW4gbWFqb3IgcG93ZXJzIGtlcHQgZWFjaCBvdGhlciBpbiBjaGVjayB0aHJvdWdoIHRyZWF0aWVzIGFuZCBhbGxpYW5jZXMgcmF0aGVyIHRoYW4gb25lIHN1cHJlbWUgZW1waXJlLicsXG4gICAgdGFibGVUaXA6ICdXYXRjaCBldmVyeSBlbnZveVxcJ3MgcGF0aWVuY2UgcmluZyBhcm91bmQgdGhlIHRhYmxlIFx1MjAxNCBmYXZvcmluZyBvbmUgZGVsZWdhdGlvbiB0b28gaGVhdmlseSBtYWtlcyByaXZhbHMgZmVlbCB0aHJlYXRlbmVkIGFuZCByYWlzZXMgV2FyIFRocmVhdC4nLFxuICB9LFxuICBtZWRpYXRpb25fc3VtbWl0OiB7XG4gICAgaWQ6ICdtZWRpYXRpb25fc3VtbWl0JyxcbiAgICB0ZXJtOiAnTWVkaWF0aW9uIFN1bW1pdCcsXG4gICAgc3VidGl0bGU6ICdDYWxsaW5nIGEgTmV1dHJhbCBUaGlyZCBQYXJ0eSB0byBCcmVhayBhIERlYWRsb2NrJyxcbiAgICBwbGFpbk1lYW5pbmc6ICdXaGVuIHR3byBzaWRlcyByZWZ1c2UgdG8gYnVkZ2UgKGEgZGVhZGxvY2spLCB0aGV5IGludml0ZSBhIHRydXN0ZWQgbmV1dHJhbCByZWZlcmVlIFx1MjAxNCBhIG1lZGlhdG9yIFx1MjAxNCB0byBoZWxwIHRoZW0gZmluZCBtaWRkbGUgZ3JvdW5kLicsXG4gICAgaGlzdG9yeTE2NDg6ICdCZWNhdXNlIENhdGhvbGljIGFuZCBQcm90ZXN0YW50IGRlbGVnYXRpb25zIHdvdWxkIG5vdCBldmVuIHNpdCBpbiB0aGUgc2FtZSByb29tIGF0IGZpcnN0LCBuZXV0cmFsIFZlbmV0aWFuIGFuZCBwYXBhbCBtZWRpYXRvcnMgc2h1dHRsZWQgcHJvcG9zYWxzIGJldHdlZW4gTVx1MDBGQ25zdGVyIGFuZCBPc25hYnJcdTAwRkNjayEnLFxuICAgIHRhYmxlVGlwOiAnV2hlbiBhbiBlbnZveSBiZWNvbWVzIERlYWRsb2NrZWQgKHBhdGllbmNlIFx1MjI2NCAzNSUpLCBjbGljayBcIk1lZGlhdGlvbiBTdW1taXRcIiB0byByZXN0b3JlIHBhdGllbmNlIGFuZCBjdXQgV2FyIFRocmVhdC4nLFxuICB9LFxuICBwcml2YXRlX2F1ZGllbmNlOiB7XG4gICAgaWQ6ICdwcml2YXRlX2F1ZGllbmNlJyxcbiAgICB0ZXJtOiAnUHJpdmF0ZSBBdWRpZW5jZSAmIE1lcmNhbnRpbGUgUmlnaHRzJyxcbiAgICBzdWJ0aXRsZTogJ1F1aWV0IE9uZS1vbi1PbmUgVHJhZGUgRGlwbG9tYWN5JyxcbiAgICBwbGFpbk1lYW5pbmc6ICdQdWxsaW5nIGFuIHVwc2V0IG5lZ290aWF0b3IgYXNpZGUgZm9yIGEgcHJpdmF0ZSBjb252ZXJzYXRpb24gYW5kIG9mZmVyaW5nIHZhbHVhYmxlIHNoaXBwaW5nIG9yIHRyYWRlIHByaXZpbGVnZXMgdG8ga2VlcCB0aGVtIGF0IHRoZSB0YWJsZS4nLFxuICAgIGhpc3RvcnkxNjQ4OiAnRGlwbG9tYXRzIG9mdGVuIHJlc29sdmVkIHB1YmxpYyBzdGFuZG9mZnMgYmVoaW5kIGNsb3NlZCBkb29ycyBieSBuZWdvdGlhdGluZyByaXZlciB0b2xscywgcG9ydCBhY2Nlc3MsIGFuZCBtZXJjaGFudCBjaGFydGVycyB0aGF0IGJlbmVmaXRlZCBhIHJpdmFsXFwncyBlY29ub215LicsXG4gICAgdGFibGVUaXA6ICdJZiBhbiBlbnZveSBpcyBhdCBXYWxrb3V0IFJpc2sgKHBhdGllbmNlIFx1MjI2NCAyNSUpLCBjbGljayB0aGVpciBwb3J0cmFpdCBhbmQgY2hvb3NlIFwiUHJpdmF0ZSBBdWRpZW5jZVwiIHRvIG9mZmVyIFNoaXBwaW5nICYgTWVyY2FudGlsZSBSaWdodHMuJyxcbiAgfSxcbiAgaW5mb3JtYW50X25ldHdvcms6IHtcbiAgICBpZDogJ2luZm9ybWFudF9uZXR3b3JrJyxcbiAgICB0ZXJtOiAnSW5mb3JtYW50IE5ldHdvcmsnLFxuICAgIHN1YnRpdGxlOiAnRGlwbG9tYXRpYyBJbnRlbGxpZ2VuY2UgJiBFYXJseSBXYXJuaW5nJyxcbiAgICBwbGFpbk1lYW5pbmc6ICdBIG5ldHdvcmsgb2YgY291cmllcnMsIGNsZXJrcywgYW5kIG9ic2VydmVycyB3aG8gbGlzdGVuIGZvciBydW1vcnMgYW5kIHVuY292ZXIgc2VjcmV0IHBsb3RzIGJlZm9yZSB0aGV5IGRlcmFpbCBwZWFjZSB0YWxrcy4nLFxuICAgIGhpc3RvcnkxNjQ4OiAnSW4gMTY0OCwgZXZlcnkgZGVsZWdhdGlvbiBrZXB0IGluZm9ybWFudHMgaW4gdGF2ZXJucyBhbmQgcHJpbnQgc2hvcHMgYWNyb3NzIE1cdTAwRkNuc3RlciBhbmQgT3NuYWJyXHUwMEZDY2sgdG8gdmVyaWZ5IHdoZXRoZXIgcml2YWxzIHdlcmUgbmVnb3RpYXRpbmcgaW4gZ29vZCBmYWl0aC4nLFxuICAgIHRhYmxlVGlwOiAnQWN0aXZhdGUgeW91ciBJbmZvcm1hbnQgTmV0d29yayBmcm9tIHRoZSBib3R0b20gZG9jayB0byBkZXRlY3QgaGlkZGVuIGNvbnNwaXJhY2llcyBiZWZvcmUgdGhleSBzcGlrZSBXYXIgVGhyZWF0LicsXG4gIH0sXG4gIGVtZXJnZW5jeV9zZXNzaW9uOiB7XG4gICAgaWQ6ICdlbWVyZ2VuY3lfc2Vzc2lvbicsXG4gICAgdGVybTogJ0VtZXJnZW5jeSBQdWJsaWMgU2Vzc2lvbicsXG4gICAgc3VidGl0bGU6ICdIYWx0aW5nIFByb2NlZWRpbmdzIHRvIENvbmZyb250IENvbnNwaXJhdG9ycycsXG4gICAgcGxhaW5NZWFuaW5nOiAnUmluZ2luZyB0aGUgY291bmNpbCBiZWxsIHRvIHBhdXNlIG5vcm1hbCB0YWxrcyBhbmQgcHJlc2VudCBwcm9vZiBvZiBhIHNlY3JldCBwbG90IGluIGZyb250IG9mIGV2ZXJ5b25lIHNvIHRyYW5zcGFyZW5jeSBwcm90ZWN0cyB0aGUgcGVhY2UuJyxcbiAgICBoaXN0b3J5MTY0ODogJ1B1YmxpYyBjb25ncmVzc2VzIGludmVudGVkIGEgcG93ZXJmdWwgbmV3IHRvb2w6IGFjY291bnRhYmlsaXR5LiBFeHBvc2luZyBiYWQtZmFpdGggc2NoZW1lcyBpbiBmcm9udCBvZiBhbGwgRXVyb3BlYW4gZW52b3lzIG1hZGUgc2Fib3RhZ2UgZmFyIGhhcmRlciB0byBnZXQgYXdheSB3aXRoLicsXG4gICAgdGFibGVUaXA6ICdXaGVuIHlvdXIgSW5mb3JtYW50IE5ldHdvcmsgZXhwb3NlcyBhIGNvbnNwaXJhY3ksIHByZXNzIFwiRW1lcmdlbmN5IFNlc3Npb25cIiB0byBjb25mcm9udCB0aGUgcGxvdHRlcnMgYW5kIGRyb3AgV2FyIFRocmVhdCBkcmFtYXRpY2FsbHkuJyxcbiAgfSxcbiAgcmVzaWRlbnRfZW1iYXNzaWVzOiB7XG4gICAgaWQ6ICdyZXNpZGVudF9lbWJhc3NpZXMnLFxuICAgIHRlcm06ICdSZXNpZGVudCBFbWJhc3NpZXMnLFxuICAgIHN1YnRpdGxlOiAnUGVybWFuZW50IERpcGxvbWF0cyBMaXZpbmcgQWJyb2FkJyxcbiAgICBwbGFpbk1lYW5pbmc6ICdJbnN0ZWFkIG9mIG9ubHkgc2VuZGluZyBtZXNzZW5nZXJzIGFmdGVyIGEgd2FyIHN0YXJ0cywgY291bnRyaWVzIGtlZXAgcGVybWFuZW50IGFtYmFzc2Fkb3JzIGluIGVhY2ggb3RoZXJcXCdzIGNhcGl0YWxzIHRvIHNvbHZlIHByb2JsZW1zIGVhcmx5LicsXG4gICAgaGlzdG9yeTE2NDg6ICdUaGUgUGVhY2Ugb2YgV2VzdHBoYWxpYSBwb3B1bGFyaXplZCBwZXJtYW5lbnQgcmVzaWRlbnQgZW1iYXNzaWVzLCBjcmVhdGluZyB0aGUgbW9kZXJuIGRpcGxvbWF0aWMgc3lzdGVtIGNvdW50cmllcyBzdGlsbCB1c2UgYXJvdW5kIHRoZSB3b3JsZCB0b2RheS4nLFxuICAgIHRhYmxlVGlwOiAnU2VhbGluZyB0aGUgUmVzaWRlbnQgRW1iYXNzaWVzIGNsYXVzZSBzdHJlbmd0aGVucyBsb25nLXRlcm0gUGVhY2UgU3RhYmlsaXR5IGFuZCBjYWxtcyB0cmFkZS1mb2N1c2VkIGRlbGVnYXRpb25zLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICcxLiBUaGUgMTY0OCBUcmVhdHkgVGFibGUnLFxuICAgIGJvZHk6ICdXZWxjb21lLCBFbnZveSEgQXJvdW5kIHRoaXMgd2FsbnV0IHRhYmxlIHNpdCBmaXZlIHJpdmFsIEV1cm9wZWFuIGRlbGVnYXRpb25zLiBFYWNoIHBvcnRyYWl0XFwncyBjb2xvcmVkIHJpbmcgc2hvd3MgdGhlaXIgUGF0aWVuY2UuIENsaWNrIGFueSBlbnZveSBhdCBhbnkgdGltZSB0byBwZXJzdWFkZSB0aGVtIG9yIGNoZWNrIHRoZWlyIHByaW9yaXRpZXMuJyxcbiAgICBmb2N1czogJ3RhYmxlJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnMi4gQmFsYW5jZSBXYXIgVGhyZWF0ICYgUGVhY2UgU3RhYmlsaXR5JyxcbiAgICBib2R5OiAnV2F0Y2ggdGhlIHRvcCBiYXIhIElmIFdhciBUaHJlYXQgcmVhY2hlcyAxMDAlLCB0aGUgVGhpcnR5IFllYXJzXFwnIFdhciByZXN0YXJ0cyBhbmQgbmVnb3RpYXRpb25zIGZhaWwuIEZhdm9yaW5nIG9uZSBmYWN0aW9uIHRvbyBtdWNoIHVwc2V0cyByaXZhbHNcdTIwMTRhaW0gZm9yIGZhaXIgY29tcHJvbWlzZXMgdG8gcmFpc2UgUGVhY2UgU3RhYmlsaXR5LicsXG4gICAgZm9jdXM6ICdtZXRlcnMnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICczLiBEcmFmdCAmIFNlYWwgdGhlIDUgVHJlYXR5IENsYXVzZXMnLFxuICAgIGJvZHk6ICdDbGljayBcIkRyYWZ0IFRyZWF0eVwiIChvciB0aGUgcGFyY2htZW50IHNjcm9sbCBpbiB0aGUgY2VudGVyKSB0byBzcGVuZCBJbmZsdWVuY2UgYW5kIHByb3Bvc2UgY29tcHJvbWlzZXMgb24gU292ZXJlaWdudHksIE1pbm9yaXR5IFdvcnNoaXAsIGFuZCBCYWxhbmNlIG9mIFBvd2VyLiBTZWFsIGFsbCA1IGNsYXVzZXMgd2l0aGluIDEyIG1vbnRocyB0byB3aW4hJyxcbiAgICBmb2N1czogJ2RyYWZ0JyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnNC4gUmVhbC1Xb3JsZCBEaXBsb21hdGljIFRvb2xzJyxcbiAgICBib2R5OiAnU3R1Y2sgaW4gYSBkZWFkbG9jaz8gQ2FsbCBhIE1lZGlhdGlvbiBTdW1taXQuIEVudm95IHRocmVhdGVuaW5nIHRvIHdhbGsgb3V0PyBDbGljayB0aGVpciBwb3J0cmFpdCBmb3IgYSBQcml2YXRlIEF1ZGllbmNlIHdpdGggc2hpcHBpbmcgcmlnaHRzLiBTdXNwZWN0IHNhYm90YWdlPyBCdWlsZCBhbiBJbmZvcm1hbnQgTmV0d29yayBhbmQgcmluZyB0aGUgYmVsbCBmb3IgYW4gRW1lcmdlbmN5IFNlc3Npb24hJyxcbiAgICBmb2N1czogJ3Rvb2xzJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBDT05DRVBUUyxcbiAgQ09OU1BJUkFDSUVTLFxuICBFTlZPWVMsXG4gIFRSRUFUWV9DTEFVU0VTLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vZGF0YS93ZXN0cGhhbGlhRGF0YSc7XG5pbXBvcnQge1xuICBDb25jZXB0SWQsXG4gIENvbnNwaXJhY3lDb25maWcsXG4gIEVudm95SWQsXG4gIEVudm95U3RhdGUsXG4gIEdhbWVTbmFwc2hvdCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIERpcGxvbWFjeUV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKHNuYXBzaG90OiBHYW1lU25hcHNob3QpID0+IHZvaWQ7XG4gIGNsYXVzZVNlYWxlZDogKGNsYXVzZUlkOiBzdHJpbmcsIGNsYXVzZUluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIGVudm95UHVsc2U6IChlbnZveUlkOiBFbnZveUlkLCBwb3NpdGl2ZTogYm9vbGVhbikgPT4gdm9pZDtcbiAgY29uY2VwdEV4cGxhaW46IChjb25jZXB0SWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgdG9hc3Q6IChtZXNzYWdlOiBzdHJpbmcpID0+IHZvaWQ7XG4gIGNyaXNpc1NvdW5kOiAoKSA9PiB2b2lkO1xuICBiZWxsU291bmQ6ICgpID0+IHZvaWQ7XG4gIHZpY3RvcnlTb3VuZDogKCkgPT4gdm9pZDtcbn1cblxuY29uc3QgU1RPUkFHRV9LRVlfQkVTVCA9ICd3ZXN0cGhhbGlhX2Jlc3Rfc2NvcmUnO1xuY29uc3QgU1RPUkFHRV9LRVlfQ09OQ0VQVFMgPSAnd2VzdHBoYWxpYV9zZWVuX2NvbmNlcHRzJztcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgTWF0aC5yb3VuZCh2KSkpO1xufVxuXG5leHBvcnQgY2xhc3MgRGlwbG9tYWN5RW5naW5lIGV4dGVuZHMgRXZlbnRFbWl0dGVyPERpcGxvbWFjeUV2ZW50cz4ge1xuICBwdWJsaWMgc25hcHNob3Q6IEdhbWVTbmFwc2hvdDtcbiAgcHJpdmF0ZSBjb25zcGlyYWN5UXVldWU6IHN0cmluZ1tdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnNuYXBzaG90ID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoZmFsc2UpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlUGVyc2lzdGVudFJlY29yZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVBlcnNpc3RlbnRSZWNvcmRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IGJlc3QgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihTVE9SQUdFX0tFWV9CRVNULCAwKTtcbiAgICBjb25zdCBzZWVuID0gYXdhaXQgbG9hZFN0YXRlPENvbmNlcHRJZFtdPihTVE9SQUdFX0tFWV9DT05DRVBUUywgW10pO1xuICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoYmVzdCkgJiYgYmVzdCA+IHRoaXMuc25hcHNob3QuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLnNuYXBzaG90LmJlc3RTY29yZSA9IGJlc3Q7XG4gICAgfVxuICAgIGlmIChBcnJheS5pc0FycmF5KHNlZW4pICYmIHNlZW4ubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbWVyZ2VkID0gbmV3IFNldDxDb25jZXB0SWQ+KFsuLi50aGlzLnNuYXBzaG90LnNlZW5Db25jZXB0cywgLi4uc2Vlbl0pO1xuICAgICAgdGhpcy5zbmFwc2hvdC5zZWVuQ29uY2VwdHMgPSBBcnJheS5mcm9tKG1lcmdlZCk7XG4gICAgfVxuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsU3RhdGUoc2tpcFR1dG9yaWFsOiBib29sZWFuKTogR2FtZVNuYXBzaG90IHtcbiAgICBjb25zdCBlbnZveXMgPSB7fSBhcyBSZWNvcmQ8RW52b3lJZCwgRW52b3lTdGF0ZT47XG4gICAgZm9yIChjb25zdCBjZmcgb2YgRU5WT1lTKSB7XG4gICAgICBlbnZveXNbY2ZnLmlkXSA9IHtcbiAgICAgICAgaWQ6IGNmZy5pZCxcbiAgICAgICAgcGF0aWVuY2U6IGNmZy5pbml0aWFsUGF0aWVuY2UsXG4gICAgICAgIGRlYWRsb2NrZWQ6IGZhbHNlLFxuICAgICAgICB3YWxrb3V0UmlzazogZmFsc2UsXG4gICAgICAgIHdhbGtlZE91dDogZmFsc2UsXG4gICAgICAgIHBlcnN1YWRlZFRoaXNUdXJuOiBmYWxzZSxcbiAgICAgICAgcHJpdmF0ZUF1ZGllbmNlVXNlZDogZmFsc2UsXG4gICAgICB9O1xuICAgIH1cbiAgICB0aGlzLmNvbnNwaXJhY3lRdWV1ZSA9IENPTlNQSVJBQ0lFUy5tYXAoKGMpID0+IGMuaWQpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBvdXRjb21lOiAnbm9uZScsXG4gICAgICBlbmRSZWFzb246ICcnLFxuICAgICAgdHVybjogMSxcbiAgICAgIG1heFR1cm5zOiAxMixcbiAgICAgIGNhcGl0YWw6IDQsXG4gICAgICBtYXhDYXBpdGFsOiA0LFxuICAgICAgd2FyVGhyZWF0OiAzNSxcbiAgICAgIHBlYWNlU3RhYmlsaXR5OiAyMCxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgc2VhbGVkQ2xhdXNlczoge30sXG4gICAgICBlbnZveXMsXG4gICAgICBpbmZvcm1hbnRBY3RpdmU6IGZhbHNlLFxuICAgICAgaW5mb3JtYW50VHVybnNMZWZ0OiAwLFxuICAgICAgYWN0aXZlQ29uc3BpcmFjeUlkOiBudWxsLFxuICAgICAgY29uc3BpcmFjeUV4cG9zZWQ6IGZhbHNlLFxuICAgICAgY29uc3BpcmFjaWVzUmVzb2x2ZWQ6IDAsXG4gICAgICBtZWRpYXRpb25Db29sZG93bjogMCxcbiAgICAgIHNlZW5Db25jZXB0czogdGhpcy5zbmFwc2hvdCA/IFsuLi50aGlzLnNuYXBzaG90LnNlZW5Db25jZXB0c10gOiBbXSxcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiAhc2tpcFR1dG9yaWFsLFxuICAgICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLnNuYXBzaG90ID8gdGhpcy5zbmFwc2hvdC5iZXN0U2NvcmUgOiAwLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgYmVzdCA9IHRoaXMuc25hcHNob3QuYmVzdFNjb3JlO1xuICAgIGNvbnN0IHNlZW4gPSBbLi4udGhpcy5zbmFwc2hvdC5zZWVuQ29uY2VwdHNdO1xuICAgIHRoaXMuc25hcHNob3QgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZShza2lwVHV0b3JpYWwpO1xuICAgIHRoaXMuc25hcHNob3Quc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc25hcHNob3QuYmVzdFNjb3JlID0gYmVzdDtcbiAgICB0aGlzLnNuYXBzaG90LnNlZW5Db25jZXB0cyA9IHNlZW47XG4gICAgdGhpcy5yZWNvbXB1dGVTY29yZSgpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHJldHVyblRvVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5zbmFwc2hvdC5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc25hcHNob3QudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBpZiAodGhpcy5zbmFwc2hvdC50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnNuYXBzaG90LnR1dG9yaWFsU3RlcCArPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNuYXBzaG90LnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0NvbmdyZXNzIGluIHNlc3Npb24hIERyYWZ0IGEgdHJlYXR5IGNsYXVzZSBvciBzcGVhayB3aXRoIGFuIGVudm95LicpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zbmFwc2hvdC50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDb25jZXB0SWZOZXcoY29uY2VwdElkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAoIUNPTkNFUFRTW2NvbmNlcHRJZF0pIHJldHVybjtcbiAgICBpZiAodGhpcy5zbmFwc2hvdC5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkgcmV0dXJuO1xuICAgIHRoaXMuc25hcHNob3Quc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgICB2b2lkIHNhdmVTdGF0ZShTVE9SQUdFX0tFWV9DT05DRVBUUywgdGhpcy5zbmFwc2hvdC5zZWVuQ29uY2VwdHMpO1xuICAgIHRoaXMuZW1pdCgnY29uY2VwdEV4cGxhaW4nLCBjb25jZXB0SWQpO1xuICB9XG5cbiAgcHVibGljIGRyYWZ0Q2xhdXNlKGNsYXVzZUlkOiBzdHJpbmcsIHZhcmlhbnRJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc25hcHNob3Quc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5zbmFwc2hvdC5zZWFsZWRDbGF1c2VzW2NsYXVzZUlkXSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgY2xhdXNlSW5kZXggPSBUUkVBVFlfQ0xBVVNFUy5maW5kSW5kZXgoKGMpID0+IGMuaWQgPT09IGNsYXVzZUlkKTtcbiAgICBjb25zdCBjbGF1c2UgPSBUUkVBVFlfQ0xBVVNFU1tjbGF1c2VJbmRleF07XG4gICAgaWYgKCFjbGF1c2UpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB2YXJpYW50ID0gY2xhdXNlLnZhcmlhbnRzLmZpbmQoKHYpID0+IHYuaWQgPT09IHZhcmlhbnRJZCk7XG4gICAgaWYgKCF2YXJpYW50KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc25hcHNob3QuY2FwaXRhbCA8IHZhcmlhbnQuY29zdCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdOb3QgZW5vdWdoIEluZmx1ZW5jZSB0aGlzIG1vbnRoLiBFbmQgTW9udGggdG8gcmVmcmVzaCBJbmZsdWVuY2UuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5zbmFwc2hvdC5jYXBpdGFsIC09IHZhcmlhbnQuY29zdDtcbiAgICB0aGlzLnNuYXBzaG90LnNlYWxlZENsYXVzZXNbY2xhdXNlSWRdID0gdmFyaWFudElkO1xuICAgIHRoaXMuc25hcHNob3Qud2FyVGhyZWF0ID0gY2xhbXAodGhpcy5zbmFwc2hvdC53YXJUaHJlYXQgKyB2YXJpYW50LndhclRocmVhdERlbHRhLCAwLCAxMDApO1xuICAgIHRoaXMuc25hcHNob3QucGVhY2VTdGFiaWxpdHkgPSBjbGFtcCh0aGlzLnNuYXBzaG90LnBlYWNlU3RhYmlsaXR5ICsgdmFyaWFudC5wZWFjZURlbHRhLCAwLCAxMDApO1xuXG4gICAgZm9yIChjb25zdCBbZWlkLCBkZWx0YV0gb2YgT2JqZWN0LmVudHJpZXModmFyaWFudC5lbnZveURlbHRhcykgYXMgW0Vudm95SWQsIG51bWJlcl1bXSkge1xuICAgICAgdGhpcy5hZGp1c3RFbnZveVBhdGllbmNlKGVpZCwgZGVsdGEpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnY2xhdXNlU2VhbGVkJywgY2xhdXNlSWQsIGNsYXVzZUluZGV4KTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYFNlYWxlZDogJHtjbGF1c2UudGl0bGV9ICgke3ZhcmlhbnQudGl0bGV9KWApO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZk5ldyhjbGF1c2UuY29uY2VwdElkKTtcblxuICAgIHRoaXMuY2hlY2tFbmRDb25kaXRpb25zKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVTY29yZSgpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHBlcnN1YWRlRW52b3koZW52b3lJZDogRW52b3lJZCwgb3B0aW9uSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNuYXBzaG90LnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZW52b3lTdGF0ZSA9IHRoaXMuc25hcHNob3QuZW52b3lzW2Vudm95SWRdO1xuICAgIGNvbnN0IGVudm95Q2ZnID0gRU5WT1lTLmZpbmQoKGUpID0+IGUuaWQgPT09IGVudm95SWQpO1xuICAgIGlmICghZW52b3lTdGF0ZSB8fCAhZW52b3lDZmcgfHwgZW52b3lTdGF0ZS53YWxrZWRPdXQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoZW52b3lTdGF0ZS5wZXJzdWFkZWRUaGlzVHVybikge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGAke2Vudm95Q2ZnLm5hbWV9IGhhcyBhbHJlYWR5IG1ldCB3aXRoIHlvdSB0aGlzIG1vbnRoLmApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBjb25zdCBvcHQgPSBlbnZveUNmZy5wZXJzdWFzaW9uT3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBvcHRpb25JZCk7XG4gICAgaWYgKCFvcHQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5zbmFwc2hvdC5jYXBpdGFsIDwgb3B0LmNvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnTm90IGVub3VnaCBJbmZsdWVuY2UgdGhpcyBtb250aC4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnNuYXBzaG90LmNhcGl0YWwgLT0gb3B0LmNvc3Q7XG4gICAgZW52b3lTdGF0ZS5wZXJzdWFkZWRUaGlzVHVybiA9IHRydWU7XG4gICAgdGhpcy5hZGp1c3RFbnZveVBhdGllbmNlKGVudm95SWQsIG9wdC5wYXRpZW5jZURlbHRhKTtcbiAgICB0aGlzLnNuYXBzaG90LndhclRocmVhdCA9IGNsYW1wKHRoaXMuc25hcHNob3Qud2FyVGhyZWF0ICsgb3B0LndhclRocmVhdERlbHRhLCAwLCAxMDApO1xuICAgIHRoaXMuc25hcHNob3QucGVhY2VTdGFiaWxpdHkgPSBjbGFtcCh0aGlzLnNuYXBzaG90LnBlYWNlU3RhYmlsaXR5ICsgb3B0LnBlYWNlRGVsdGEsIDAsIDEwMCk7XG5cbiAgICBpZiAob3B0LnJpcHBsZSkge1xuICAgICAgZm9yIChjb25zdCBbb3RoZXJJZCwgZGVsdGFdIG9mIE9iamVjdC5lbnRyaWVzKG9wdC5yaXBwbGUpIGFzIFtFbnZveUlkLCBudW1iZXJdW10pIHtcbiAgICAgICAgaWYgKHR5cGVvZiBkZWx0YSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICB0aGlzLmFkanVzdEVudm95UGF0aWVuY2Uob3RoZXJJZCwgZGVsdGEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIGAke2Vudm95Q2ZnLm5hbWV9IGFwcHJlY2lhdGVkIFwiJHtvcHQubGFiZWx9XCIuYCk7XG4gICAgdGhpcy5jaGVja0VuZENvbmRpdGlvbnMoKTtcbiAgICB0aGlzLnJlY29tcHV0ZVNjb3JlKCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgaG9sZFByaXZhdGVBdWRpZW5jZShlbnZveUlkOiBFbnZveUlkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc25hcHNob3Quc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBlbnZveVN0YXRlID0gdGhpcy5zbmFwc2hvdC5lbnZveXNbZW52b3lJZF07XG4gICAgY29uc3QgZW52b3lDZmcgPSBFTlZPWVMuZmluZCgoZSkgPT4gZS5pZCA9PT0gZW52b3lJZCk7XG4gICAgaWYgKCFlbnZveVN0YXRlIHx8ICFlbnZveUNmZyB8fCBlbnZveVN0YXRlLndhbGtlZE91dCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnNuYXBzaG90LmNhcGl0YWwgPCAxKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ05lZWQgMSBJbmZsdWVuY2UgdG8gZ3JhbnQgYSBQcml2YXRlIEF1ZGllbmNlIGNoYXJ0ZXIuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5zbmFwc2hvdC5jYXBpdGFsIC09IDE7XG4gICAgZW52b3lTdGF0ZS5wcml2YXRlQXVkaWVuY2VVc2VkID0gdHJ1ZTtcbiAgICB0aGlzLmFkanVzdEVudm95UGF0aWVuY2UoZW52b3lJZCwgMzQpO1xuICAgIHRoaXMuYWRqdXN0RW52b3lQYXRpZW5jZShlbnZveUNmZy5zaGlwcGluZ1JpdmFsLCAtNik7XG4gICAgdGhpcy5zbmFwc2hvdC53YXJUaHJlYXQgPSBjbGFtcCh0aGlzLnNuYXBzaG90LndhclRocmVhdCAtIDgsIDAsIDEwMCk7XG4gICAgdGhpcy5zbmFwc2hvdC5wZWFjZVN0YWJpbGl0eSA9IGNsYW1wKHRoaXMuc25hcHNob3QucGVhY2VTdGFiaWxpdHkgKyA1LCAwLCAxMDApO1xuXG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBQcml2YXRlIEF1ZGllbmNlISAke2Vudm95Q2ZnLm5hbWV9IGFjY2VwdGVkICR7ZW52b3lDZmcuc2hpcHBpbmdPZmZlclRpdGxlfS5gKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ3ByaXZhdGVfYXVkaWVuY2UnKTtcbiAgICB0aGlzLnJlY29tcHV0ZVNjb3JlKCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY2FsbE1lZGlhdGlvblN1bW1pdCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zbmFwc2hvdC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnNuYXBzaG90Lm1lZGlhdGlvbkNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBOZXV0cmFsIG1lZGlhdG9ycyBuZWVkICR7dGhpcy5zbmFwc2hvdC5tZWRpYXRpb25Db29sZG93bn0gbW9yZSBtb250aChzKSB0byBwcmVwYXJlLmApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAodGhpcy5zbmFwc2hvdC5jYXBpdGFsIDwgMSkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdOZWVkIDEgSW5mbHVlbmNlIHRvIGNvbnZlbmUgYSBNZWRpYXRpb24gU3VtbWl0LicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuc25hcHNob3QuY2FwaXRhbCAtPSAxO1xuICAgIHRoaXMuc25hcHNob3QubWVkaWF0aW9uQ29vbGRvd24gPSAyO1xuXG4gICAgbGV0IGJyb2tlbkRlYWRsb2NrcyA9IDA7XG4gICAgZm9yIChjb25zdCBjZmcgb2YgRU5WT1lTKSB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuc25hcHNob3QuZW52b3lzW2NmZy5pZF07XG4gICAgICBpZiAoc3Qud2Fsa2VkT3V0KSBjb250aW51ZTtcbiAgICAgIGlmIChzdC5kZWFkbG9ja2VkIHx8IHN0LnBhdGllbmNlIDw9IDQ1KSB7XG4gICAgICAgIHRoaXMuYWRqdXN0RW52b3lQYXRpZW5jZShjZmcuaWQsIDIyKTtcbiAgICAgICAgYnJva2VuRGVhZGxvY2tzICs9IDE7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFkanVzdEVudm95UGF0aWVuY2UoY2ZnLmlkLCA4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNuYXBzaG90LndhclRocmVhdCA9IGNsYW1wKHRoaXMuc25hcHNob3Qud2FyVGhyZWF0IC0gKGJyb2tlbkRlYWRsb2NrcyA+IDAgPyAxNCA6IDkpLCAwLCAxMDApO1xuICAgIHRoaXMuc25hcHNob3QucGVhY2VTdGFiaWxpdHkgPSBjbGFtcCh0aGlzLnNuYXBzaG90LnBlYWNlU3RhYmlsaXR5ICsgNywgMCwgMTAwKTtcblxuICAgIHRoaXMuZW1pdCgnYmVsbFNvdW5kJyk7XG4gICAgdGhpcy5lbWl0KFxuICAgICAgJ3RvYXN0JyxcbiAgICAgIGJyb2tlbkRlYWRsb2NrcyA+IDBcbiAgICAgICAgPyBgTmV1dHJhbCBNZWRpYXRpb24gU3VtbWl0IGJyb2tlICR7YnJva2VuRGVhZGxvY2tzfSBkZWFkbG9jayhzKSBhbmQgY29vbGVkIFdhciBUaHJlYXQhYFxuICAgICAgICA6ICdOZXV0cmFsIG1lZGlhdG9ycyBjYWxtZWQgdGVuc2lvbnMgYWNyb3NzIHRoZSB0YWJsZS4nXG4gICAgKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ21lZGlhdGlvbl9zdW1taXQnKTtcbiAgICB0aGlzLnJlY29tcHV0ZVNjb3JlKCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVJbmZvcm1hbnROZXR3b3JrKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNuYXBzaG90LnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc25hcHNob3QuY2FwaXRhbCA8IDIpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnTmVlZCAyIEluZmx1ZW5jZSB0byBmdW5kIHRoZSBJbmZvcm1hbnQgTmV0d29yay4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnNuYXBzaG90LmNhcGl0YWwgLT0gMjtcbiAgICB0aGlzLnNuYXBzaG90LmluZm9ybWFudEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5zbmFwc2hvdC5pbmZvcm1hbnRUdXJuc0xlZnQgPSBNYXRoLm1heCh0aGlzLnNuYXBzaG90LmluZm9ybWFudFR1cm5zTGVmdCwgNCk7XG5cbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ2luZm9ybWFudF9uZXR3b3JrJyk7XG5cbiAgICBpZiAodGhpcy5zbmFwc2hvdC5hY3RpdmVDb25zcGlyYWN5SWQgJiYgIXRoaXMuc25hcHNob3QuY29uc3BpcmFjeUV4cG9zZWQpIHtcbiAgICAgIHRoaXMuc25hcHNob3QuY29uc3BpcmFjeUV4cG9zZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KCdjcmlzaXNTb3VuZCcpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdJbmZvcm1hbnRzIGludGVyY2VwdGVkIGEgc2VjcmV0IGNvbnNwaXJhY3khIENhbGwgYW4gRW1lcmdlbmN5IFNlc3Npb24hJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnSW5mb3JtYW50IE5ldHdvcmsgYWN0aXZlIGFjcm9zcyBNXHUwMEZDbnN0ZXIgJiBPc25hYnJcdTAwRkNjayBmb3IgNCBtb250aHMuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVTY29yZSgpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGdldEFjdGl2ZUNvbnNwaXJhY3koKTogQ29uc3BpcmFjeUNvbmZpZyB8IG51bGwge1xuICAgIGlmICghdGhpcy5zbmFwc2hvdC5hY3RpdmVDb25zcGlyYWN5SWQpIHJldHVybiBudWxsO1xuICAgIHJldHVybiBDT05TUElSQUNJRVMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5zbmFwc2hvdC5hY3RpdmVDb25zcGlyYWN5SWQpID8/IG51bGw7XG4gIH1cblxuICBwdWJsaWMgcmVzb2x2ZUVtZXJnZW5jeVNlc3Npb24ob3B0aW9uSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNuYXBzaG90LnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29uc3BpcmFjeSA9IHRoaXMuZ2V0QWN0aXZlQ29uc3BpcmFjeSgpO1xuICAgIGlmICghY29uc3BpcmFjeSB8fCAhdGhpcy5zbmFwc2hvdC5jb25zcGlyYWN5RXhwb3NlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG9wdCA9IGNvbnNwaXJhY3kuY29uZnJvbnRPcHRpb25zLmZpbmQoKG8pID0+IG8uaWQgPT09IG9wdGlvbklkKTtcbiAgICBpZiAoIW9wdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5zbmFwc2hvdC53YXJUaHJlYXQgPSBjbGFtcCh0aGlzLnNuYXBzaG90LndhclRocmVhdCArIG9wdC53YXJUaHJlYXREZWx0YSwgMCwgMTAwKTtcbiAgICB0aGlzLnNuYXBzaG90LnBlYWNlU3RhYmlsaXR5ID0gY2xhbXAodGhpcy5zbmFwc2hvdC5wZWFjZVN0YWJpbGl0eSArIG9wdC5wZWFjZURlbHRhLCAwLCAxMDApO1xuXG4gICAgZm9yIChjb25zdCBbZWlkLCBkZWx0YV0gb2YgT2JqZWN0LmVudHJpZXMob3B0LmVudm95RGVsdGFzKSBhcyBbRW52b3lJZCwgbnVtYmVyXVtdKSB7XG4gICAgICBpZiAodHlwZW9mIGRlbHRhID09PSAnbnVtYmVyJykge1xuICAgICAgICB0aGlzLmFkanVzdEVudm95UGF0aWVuY2UoZWlkLCBkZWx0YSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zbmFwc2hvdC5hY3RpdmVDb25zcGlyYWN5SWQgPSBudWxsO1xuICAgIHRoaXMuc25hcHNob3QuY29uc3BpcmFjeUV4cG9zZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNuYXBzaG90LmNvbnNwaXJhY2llc1Jlc29sdmVkICs9IDE7XG5cbiAgICB0aGlzLmVtaXQoJ2JlbGxTb3VuZCcpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgRW1lcmdlbmN5IFNlc3Npb24gc3VjY2VlZGVkOiBcIiR7Y29uc3BpcmFjeS50aXRsZX1cIiBuZXV0cmFsaXplZCFgKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0SWZOZXcoJ2VtZXJnZW5jeV9zZXNzaW9uJyk7XG5cbiAgICB0aGlzLmNoZWNrRW5kQ29uZGl0aW9ucygpO1xuICAgIHRoaXMucmVjb21wdXRlU2NvcmUoKTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBlbmRUdXJuKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNuYXBzaG90LnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyAxLiBDaGVjayB1bnJlc29sdmVkIGNvbnNwaXJhY3kgcGVuYWx0eVxuICAgIGlmICh0aGlzLnNuYXBzaG90LmFjdGl2ZUNvbnNwaXJhY3lJZCkge1xuICAgICAgdGhpcy5zbmFwc2hvdC53YXJUaHJlYXQgPSBjbGFtcCh0aGlzLnNuYXBzaG90LndhclRocmVhdCArIDEwLCAwLCAxMDApO1xuICAgICAgdGhpcy5lbWl0KCdjcmlzaXNTb3VuZCcpO1xuICAgICAgdGhpcy5lbWl0KFxuICAgICAgICAndG9hc3QnLFxuICAgICAgICB0aGlzLnNuYXBzaG90LmNvbnNwaXJhY3lFeHBvc2VkXG4gICAgICAgICAgPyAnQW4gZXhwb3NlZCBjb25zcGlyYWN5IHdlbnQgdW5jaGFsbGVuZ2VkISBXYXIgVGhyZWF0ICsxMCUuJ1xuICAgICAgICAgIDogJ1Vuc2VlbiBydW1vcnMgc3RpciBoYXdraXNoIGdlbmVyYWxzIGluIHRoZSBzaGFkb3dzLi4uIFdhciBUaHJlYXQgKzEwJS4nXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDIuIEVudm95IG1vbnRobHkgZHJpZnQgJiB3YWxrb3V0IGV2YWx1YXRpb25cbiAgICBsZXQgYW5ncnlDb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBjZmcgb2YgRU5WT1lTKSB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuc25hcHNob3QuZW52b3lzW2NmZy5pZF07XG4gICAgICBpZiAoc3Qud2Fsa2VkT3V0KSBjb250aW51ZTtcbiAgICAgIHN0LnBlcnN1YWRlZFRoaXNUdXJuID0gZmFsc2U7XG5cbiAgICAgIC8vIFNsaWdodCBuYXR1cmFsIGltcGF0aWVuY2UgZWFjaCBtb250aCBuZWdvdGlhdGlvbnMgZHJhZyBvblxuICAgICAgY29uc3QgZHJpZnQgPSAtNDtcbiAgICAgIHN0LnBhdGllbmNlID0gY2xhbXAoc3QucGF0aWVuY2UgKyBkcmlmdCwgMCwgMTAwKTtcblxuICAgICAgaWYgKHN0LnBhdGllbmNlIDw9IDEwKSB7XG4gICAgICAgIHN0LndhbGtlZE91dCA9IHRydWU7XG4gICAgICAgIHN0LmRlYWRsb2NrZWQgPSBmYWxzZTtcbiAgICAgICAgc3Qud2Fsa291dFJpc2sgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zbmFwc2hvdC53YXJUaHJlYXQgPSBjbGFtcCh0aGlzLnNuYXBzaG90LndhclRocmVhdCArIDE4LCAwLCAxMDApO1xuICAgICAgICB0aGlzLmVtaXQoJ2NyaXNpc1NvdW5kJyk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgJHtjZmcubmFtZX0gd2Fsa2VkIG91dCBvZiB0aGUgY29uZ3Jlc3MhIFdhciBUaHJlYXQgKzE4JSFgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3luY0Vudm95RmxhZ3Moc3QpO1xuICAgICAgICBpZiAoc3QuZGVhZGxvY2tlZCkgYW5ncnlDb3VudCArPSAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChhbmdyeUNvdW50ID4gMCkge1xuICAgICAgY29uc3QgZXh0cmFUaHJlYXQgPSBhbmdyeUNvdW50ICogNDtcbiAgICAgIHRoaXMuc25hcHNob3Qud2FyVGhyZWF0ID0gY2xhbXAodGhpcy5zbmFwc2hvdC53YXJUaHJlYXQgKyBleHRyYVRocmVhdCwgMCwgMTAwKTtcbiAgICB9XG5cbiAgICAvLyAzLiBBZHZhbmNlIG1vbnRoICYgcmVmcmVzaCBjYXBpdGFsXG4gICAgdGhpcy5zbmFwc2hvdC50dXJuICs9IDE7XG4gICAgY29uc3Qgc2VhbGVkQ291bnQgPSBPYmplY3Qua2V5cyh0aGlzLnNuYXBzaG90LnNlYWxlZENsYXVzZXMpLmxlbmd0aDtcbiAgICB0aGlzLnNuYXBzaG90Lm1heENhcGl0YWwgPSBzZWFsZWRDb3VudCA+PSAzID8gNSA6IDQ7XG4gICAgdGhpcy5zbmFwc2hvdC5jYXBpdGFsID0gdGhpcy5zbmFwc2hvdC5tYXhDYXBpdGFsO1xuXG4gICAgaWYgKHRoaXMuc25hcHNob3QubWVkaWF0aW9uQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnNuYXBzaG90Lm1lZGlhdGlvbkNvb2xkb3duIC09IDE7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc25hcHNob3QuaW5mb3JtYW50QWN0aXZlKSB7XG4gICAgICB0aGlzLnNuYXBzaG90LmluZm9ybWFudFR1cm5zTGVmdCAtPSAxO1xuICAgICAgaWYgKHRoaXMuc25hcHNob3QuaW5mb3JtYW50VHVybnNMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy5zbmFwc2hvdC5pbmZvcm1hbnRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zbmFwc2hvdC5pbmZvcm1hbnRUdXJuc0xlZnQgPSAwO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFNwYXduIGEgaGlkZGVuIGNvbnNwaXJhY3kgb24gdHVybnMgMywgNiwgb3IgOSBpZiBub25lIGFjdGl2ZVxuICAgIGlmIChcbiAgICAgICF0aGlzLnNuYXBzaG90LmFjdGl2ZUNvbnNwaXJhY3lJZCAmJlxuICAgICAgKHRoaXMuc25hcHNob3QudHVybiA9PT0gMyB8fCB0aGlzLnNuYXBzaG90LnR1cm4gPT09IDYgfHwgdGhpcy5zbmFwc2hvdC50dXJuID09PSA5KSAmJlxuICAgICAgdGhpcy5jb25zcGlyYWN5UXVldWUubGVuZ3RoID4gMFxuICAgICkge1xuICAgICAgY29uc3QgbmV4dElkID0gdGhpcy5jb25zcGlyYWN5UXVldWUuc2hpZnQoKSE7XG4gICAgICB0aGlzLnNuYXBzaG90LmFjdGl2ZUNvbnNwaXJhY3lJZCA9IG5leHRJZDtcbiAgICAgIGlmICh0aGlzLnNuYXBzaG90LmluZm9ybWFudEFjdGl2ZSkge1xuICAgICAgICB0aGlzLnNuYXBzaG90LmNvbnNwaXJhY3lFeHBvc2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5lbWl0KCdjcmlzaXNTb3VuZCcpO1xuICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0luZm9ybWFudCBOZXR3b3JrIGV4cG9zZWQgYSBzZWNyZXQgY29uc3BpcmFjeSEgUmluZyB0aGUgYmVsbCBmb3IgYW4gRW1lcmdlbmN5IFNlc3Npb24hJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNuYXBzaG90LmNvbnNwaXJhY3lFeHBvc2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnV2hpc3BlcnMgaW4gdGhlIHRhdmVybiBoYWxscy4uLiBDb25zaWRlciBmdW5kaW5nIGFuIEluZm9ybWFudCBOZXR3b3JrLicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuY2hlY2tFbmRDb25kaXRpb25zKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVTY29yZSgpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGp1c3RFbnZveVBhdGllbmNlKGVudm95SWQ6IEVudm95SWQsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdCA9IHRoaXMuc25hcHNob3QuZW52b3lzW2Vudm95SWRdO1xuICAgIGlmICghc3QgfHwgc3Qud2Fsa2VkT3V0KSByZXR1cm47XG4gICAgc3QucGF0aWVuY2UgPSBjbGFtcChzdC5wYXRpZW5jZSArIGRlbHRhLCAwLCAxMDApO1xuICAgIHRoaXMuc3luY0Vudm95RmxhZ3Moc3QpO1xuICAgIGlmIChkZWx0YSAhPT0gMCkge1xuICAgICAgdGhpcy5lbWl0KCdlbnZveVB1bHNlJywgZW52b3lJZCwgZGVsdGEgPiAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNFbnZveUZsYWdzKHN0OiBFbnZveVN0YXRlKTogdm9pZCB7XG4gICAgc3QuZGVhZGxvY2tlZCA9ICFzdC53YWxrZWRPdXQgJiYgc3QucGF0aWVuY2UgPD0gMzg7XG4gICAgc3Qud2Fsa291dFJpc2sgPSAhc3Qud2Fsa2VkT3V0ICYmIHN0LnBhdGllbmNlIDw9IDI2O1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0VuZENvbmRpdGlvbnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc25hcHNob3Quc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IHNlYWxlZENvdW50ID0gT2JqZWN0LmtleXModGhpcy5zbmFwc2hvdC5zZWFsZWRDbGF1c2VzKS5sZW5ndGg7XG4gICAgY29uc3Qgd2Fsa291dHMgPSBPYmplY3QudmFsdWVzKHRoaXMuc25hcHNob3QuZW52b3lzKS5maWx0ZXIoKGUpID0+IGUud2Fsa2VkT3V0KS5sZW5ndGg7XG5cbiAgICBpZiAoc2VhbGVkQ291bnQgPj0gVFJFQVRZX0NMQVVTRVMubGVuZ3RoICYmIHRoaXMuc25hcHNob3Qud2FyVGhyZWF0IDwgMTAwKSB7XG4gICAgICB0aGlzLnNuYXBzaG90LnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnNuYXBzaG90Lm91dGNvbWUgPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnNuYXBzaG90LmVuZFJlYXNvbiA9XG4gICAgICAgICdBbGwgZml2ZSBwaWxsYXJzIG9mIHRoZSBQZWFjZSBvZiBXZXN0cGhhbGlhIGFyZSBzZWFsZWQhIEV1cm9wZSBlbnRlcnMgYSBuZXcgZXJhIG9mIHNvdmVyZWlnbiBzdGF0ZXMgYW5kIG1vZGVybiBkaXBsb21hY3kuJztcbiAgICAgIHRoaXMucmVjb21wdXRlU2NvcmUoKTtcbiAgICAgIHRoaXMuc2F2ZUJlc3RTY29yZSgpO1xuICAgICAgdGhpcy5lbWl0KCd2aWN0b3J5U291bmQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zbmFwc2hvdC53YXJUaHJlYXQgPj0gMTAwKSB7XG4gICAgICB0aGlzLnNuYXBzaG90LnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnNuYXBzaG90Lm91dGNvbWUgPSAnZGVmZWF0JztcbiAgICAgIHRoaXMuc25hcHNob3QuZW5kUmVhc29uID1cbiAgICAgICAgJ1dhciBUaHJlYXQgcmVhY2hlZCAxMDAlLiBSaXZhbCBhcm1pZXMgbWFyY2hlZCBiYWNrIG9udG8gdGhlIGZpZWxkIGFuZCB0aGUgY29uZ3Jlc3MgY29sbGFwc2VkLic7XG4gICAgICB0aGlzLnJlY29tcHV0ZVNjb3JlKCk7XG4gICAgICB0aGlzLnNhdmVCZXN0U2NvcmUoKTtcbiAgICAgIHRoaXMuZW1pdCgnY3Jpc2lzU291bmQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAod2Fsa291dHMgPj0gMikge1xuICAgICAgdGhpcy5zbmFwc2hvdC5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zbmFwc2hvdC5vdXRjb21lID0gJ2RlZmVhdCc7XG4gICAgICB0aGlzLnNuYXBzaG90LmVuZFJlYXNvbiA9XG4gICAgICAgICdUd28gZGVsZWdhdGlvbnMgd2Fsa2VkIG91dCBwZXJtYW5lbnRseSwgc2hhdHRlcmluZyB0aGUgcGVhY2UgY29uZ3Jlc3MgYmVmb3JlIGEgdHJlYXR5IGNvdWxkIGJlIHNpZ25lZC4nO1xuICAgICAgdGhpcy5yZWNvbXB1dGVTY29yZSgpO1xuICAgICAgdGhpcy5zYXZlQmVzdFNjb3JlKCk7XG4gICAgICB0aGlzLmVtaXQoJ2NyaXNpc1NvdW5kJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc25hcHNob3QudHVybiA+IHRoaXMuc25hcHNob3QubWF4VHVybnMpIHtcbiAgICAgIHRoaXMuc25hcHNob3Quc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc25hcHNob3Qub3V0Y29tZSA9ICdkZWZlYXQnO1xuICAgICAgdGhpcy5zbmFwc2hvdC5lbmRSZWFzb24gPVxuICAgICAgICAnV2ludGVyIGZlbGwgYXQgdGhlIGVuZCBvZiAxNjQ4IHdpdGgga2V5IHRyZWF0eSBjbGF1c2VzIHN0aWxsIHVuc2VhbGVkLiBFeGhhdXN0ZWQgcnVsZXJzIHJlc3VtZWQgaG9zdGlsaXRpZXMuJztcbiAgICAgIHRoaXMucmVjb21wdXRlU2NvcmUoKTtcbiAgICAgIHRoaXMuc2F2ZUJlc3RTY29yZSgpO1xuICAgICAgdGhpcy5lbWl0KCdjcmlzaXNTb3VuZCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlU2NvcmUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VhbGVkQ291bnQgPSBPYmplY3Qua2V5cyh0aGlzLnNuYXBzaG90LnNlYWxlZENsYXVzZXMpLmxlbmd0aDtcbiAgICBjb25zdCBhdmdQYXRpZW5jZSA9XG4gICAgICBPYmplY3QudmFsdWVzKHRoaXMuc25hcHNob3QuZW52b3lzKS5yZWR1Y2UoKGFjYywgZSkgPT4gYWNjICsgKGUud2Fsa2VkT3V0ID8gMCA6IGUucGF0aWVuY2UpLCAwKSAvXG4gICAgICBFTlZPWVMubGVuZ3RoO1xuICAgIGNvbnN0IGJhc2UgPVxuICAgICAgc2VhbGVkQ291bnQgKiAxNjAgK1xuICAgICAgdGhpcy5zbmFwc2hvdC5wZWFjZVN0YWJpbGl0eSAqIDQgK1xuICAgICAgKDEwMCAtIHRoaXMuc25hcHNob3Qud2FyVGhyZWF0KSAqIDMgK1xuICAgICAgTWF0aC5yb3VuZChhdmdQYXRpZW5jZSAqIDIpICtcbiAgICAgIHRoaXMuc25hcHNob3QuY29uc3BpcmFjaWVzUmVzb2x2ZWQgKiAxMjA7XG4gICAgY29uc3QgdHVybkJvbnVzID0gdGhpcy5zbmFwc2hvdC5vdXRjb21lID09PSAndmljdG9yeScgPyAodGhpcy5zbmFwc2hvdC5tYXhUdXJucyAtIHRoaXMuc25hcHNob3QudHVybiArIDEpICogNDUgOiAwO1xuICAgIHRoaXMuc25hcHNob3Quc2NvcmUgPSBNYXRoLm1heCgwLCBiYXNlICsgdHVybkJvbnVzKTtcbiAgfVxuXG4gIHByaXZhdGUgc2F2ZUJlc3RTY29yZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zbmFwc2hvdC5zY29yZSA+IHRoaXMuc25hcHNob3QuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLnNuYXBzaG90LmJlc3RTY29yZSA9IHRoaXMuc25hcHNob3Quc2NvcmU7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTVE9SQUdFX0tFWV9CRVNULCB0aGlzLnNuYXBzaG90LmJlc3RTY29yZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGhhc0FueURlYWRsb2NrKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBPYmplY3QudmFsdWVzKHRoaXMuc25hcHNob3QuZW52b3lzKS5zb21lKChlKSA9PiAhZS53YWxrZWRPdXQgJiYgZS5kZWFkbG9ja2VkKTtcbiAgfVxuXG4gIHB1YmxpYyBoYXNBbnlXYWxrb3V0UmlzaygpOiBib29sZWFuIHtcbiAgICByZXR1cm4gT2JqZWN0LnZhbHVlcyh0aGlzLnNuYXBzaG90LmVudm95cykuc29tZSgoZSkgPT4gIWUud2Fsa2VkT3V0ICYmIGUud2Fsa291dFJpc2spO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0Q2hhbmdlKCk6IHZvaWQge1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zbmFwc2hvdCk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9ICdjbGljaycgfCAncXVpbGwnIHwgJ3NlYWwnIHwgJ3BhcmNobWVudCcgfCAnYmVsbCcgfCAnYWxlcnQnIHwgJ3ZpY3RvcnknO1xuXG5leHBvcnQgY2xhc3MgU291bmRTeXN0ZW0ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3dlc3RwaGFsaWFfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHVubG9ja0FuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3dlc3RwaGFsaWFfY2hhbWJlcl9iZ20ubXAzJyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgIHF1aWxsOiAnYXNzZXRzL2F1ZGlvL3NmeF9xdWlsbC53YXYnLFxuICAgICAgICBzZWFsOiAnYXNzZXRzL2F1ZGlvL3NmeF9zZWFsLndhdicsXG4gICAgICAgIHBhcmNobWVudDogJ2Fzc2V0cy9hdWRpby9zZnhfcGFyY2htZW50LndhdicsXG4gICAgICAgIGJlbGw6ICdhc3NldHMvYXVkaW8vc2Z4X2JlbGwud2F2JyxcbiAgICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsXG4gICAgICAgIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IHZvbHVtZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ09OQ0VQVFMsXG4gIEVOVk9ZUyxcbiAgVFJFQVRZX0NMQVVTRVMsXG4gIFRVVE9SSUFMX1NURVBTLFxufSBmcm9tICcuLi9kYXRhL3dlc3RwaGFsaWFEYXRhJztcbmltcG9ydCB7IERpcGxvbWFjeUVuZ2luZSB9IGZyb20gJy4uL3N5c3RlbXMvZGlwbG9tYWN5RW5naW5lJztcbmltcG9ydCB7IFNvdW5kU3lzdGVtIH0gZnJvbSAnLi4vc3lzdGVtcy9zb3VuZCc7XG5pbXBvcnQgeyBDb25jZXB0SWQsIEVudm95SWQsIEdhbWVTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIERpcGxvbWFjeVVJIHtcbiAgcHJpdmF0ZSBlbmdpbmU6IERpcGxvbWFjeUVuZ2luZTtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRTeXN0ZW07XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBhbGVydEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC1iYW5uZXInKSE7XG4gIHByaXZhdGUgYWxlcnRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsZXJ0LXRleHQnKSE7XG4gIHByaXZhdGUgYWxlcnRBY3Rpb25CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtYWN0aW9uLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkVHVybiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdHVybicpITtcbiAgcHJpdmF0ZSBodWRDYXBpdGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jYXBpdGFsJykhO1xuICBwcml2YXRlIGh1ZFNlYWxlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2VhbGVkJykhO1xuICBwcml2YXRlIGh1ZFRocmVhdFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGhyZWF0LXZhbCcpITtcbiAgcHJpdmF0ZSBodWRUaHJlYXRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRocmVhdC1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQZWFjZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGVhY2UtdmFsJykhO1xuICBwcml2YXRlIGh1ZFBlYWNlQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wZWFjZS1iYXInKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blN0YXJ0R2FtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0U2tpcFR1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtc2tpcC10dXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5EcmFmdFRyZWF0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZHJhZnQtdHJlYXR5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTWVkaWF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tZWRpYXRpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5JbmZvcm1hbnRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1pbmZvcm1hbnRzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRW1lcmdlbmN5U2Vzc2lvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW1lcmdlbmN5LXNlc3Npb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0VHVybiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC10dXJuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGV4aWNvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV4aWNvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1jYXJkJykhO1xuICBwcml2YXRlIHR1dFN0ZXBMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1sYWJlbCcpITtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSE7XG4gIHByaXZhdGUgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbiAgcHJpdmF0ZSB0dXRTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpITtcbiAgcHJpdmF0ZSBtb2RhbENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29udGVudCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0QmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1iYWNrZHJvcCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0Q29udGVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWNvbnRlbnQnKSE7XG4gIHByaXZhdGUgdG9hc3RGZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWZlZWQnKSE7XG5cbiAgcHJpdmF0ZSBhY3RpdmVNb2RhbEtpbmQ6ICdub25lJyB8ICd0cmVhdHknIHwgJ2Vudm95JyB8ICdtZWRpYXRpb24nIHwgJ2VtZXJnZW5jeScgfCAnbGV4aWNvbicgfCAnZW5kJyA9ICdub25lJztcbiAgcHJpdmF0ZSBhY3RpdmVFbnZveUlkOiBFbnZveUlkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHRJZDogQ29uY2VwdElkIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoZW5naW5lOiBEaXBsb21hY3lFbmdpbmUsIHNvdW5kOiBTb3VuZFN5c3RlbSkge1xuICAgIHRoaXMuZW5naW5lID0gZW5naW5lO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlclN0YXRlKHRoaXMuZW5naW5lLnNuYXBzaG90KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydFdpdGhBdWRpbyA9IChza2lwVHV0b3JpYWw6IGJvb2xlYW4pID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdwYXJjaG1lbnQnLCAwLjcpO1xuICAgICAgdGhpcy5lbmdpbmUuc3RhcnROZXdHYW1lKHNraXBUdXRvcmlhbCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnRHYW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc3RhcnRXaXRoQXVkaW8oZmFsc2UpKTtcbiAgICB0aGlzLmJ0blN0YXJ0U2tpcFR1dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHN0YXJ0V2l0aEF1ZGlvKHRydWUpKTtcblxuICAgIHRoaXMuYnRuRHJhZnRUcmVhdHkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3BhcmNobWVudCcsIDAuNjUpO1xuICAgICAgdGhpcy5vcGVuVHJlYXR5TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTWVkaWF0aW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycsIDAuNik7XG4gICAgICB0aGlzLm9wZW5NZWRpYXRpb25Nb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5JbmZvcm1hbnRzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdxdWlsbCcsIDAuNjUpO1xuICAgICAgdGhpcy5lbmdpbmUuYWN0aXZhdGVJbmZvcm1hbnROZXR3b3JrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkVtZXJnZW5jeVNlc3Npb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2JlbGwnLCAwLjc1KTtcbiAgICAgIHRoaXMub3BlbkVtZXJnZW5jeVNlc3Npb25Nb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0VHVybi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgncGFyY2htZW50JywgMC42KTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5lbmdpbmUuZW5kVHVybigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5MZXhpY29uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycsIDAuNik7XG4gICAgICB0aGlzLm9wZW5MZXhpY29uTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBdWRpbzogT2ZmJyA6ICdBdWRpbzogT24nO1xuICAgIH0pO1xuXG4gICAgdGhpcy50dXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycsIDAuNTUpO1xuICAgICAgdGhpcy5lbmdpbmUuc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJywgMC42KTtcbiAgICAgIHRoaXMuZW5naW5lLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGV2KSA9PiB7XG4gICAgICBpZiAoZXYudGFyZ2V0ID09PSB0aGlzLm1vZGFsQmFja2Ryb3AgJiYgdGhpcy5hY3RpdmVNb2RhbEtpbmQgIT09ICdlbmQnKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gRW5naW5lIGV2ZW50IHN1YnNjcmlwdGlvbnNcbiAgICB0aGlzLmVuZ2luZS5vbignc3RhdGVDaGFuZ2VkJywgKHNuYXApID0+IHRoaXMucmVuZGVyU3RhdGUoc25hcCkpO1xuICAgIHRoaXMuZW5naW5lLm9uKCdjbGF1c2VTZWFsZWQnLCAoKSA9PiB0aGlzLnNvdW5kLnBsYXkoJ3NlYWwnLCAwLjg1KSk7XG4gICAgdGhpcy5lbmdpbmUub24oJ2NyaXNpc1NvdW5kJywgKCkgPT4gdGhpcy5zb3VuZC5wbGF5KCdhbGVydCcsIDAuNzUpKTtcbiAgICB0aGlzLmVuZ2luZS5vbignYmVsbFNvdW5kJywgKCkgPT4gdGhpcy5zb3VuZC5wbGF5KCdiZWxsJywgMC44KSk7XG4gICAgdGhpcy5lbmdpbmUub24oJ3ZpY3RvcnlTb3VuZCcsICgpID0+IHRoaXMuc291bmQucGxheSgndmljdG9yeScsIDAuODUpKTtcbiAgICB0aGlzLmVuZ2luZS5vbigndG9hc3QnLCAobXNnKSA9PiB0aGlzLnB1c2hUb2FzdChtc2cpKTtcbiAgICB0aGlzLmVuZ2luZS5vbignY29uY2VwdEV4cGxhaW4nLCAoY2lkKSA9PiB0aGlzLmVucXVldWVDb25jZXB0UG9wdXAoY2lkKSk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyU3RhdGUoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgaXNUaXRsZSA9IHNuYXAuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNHYW1lT3ZlciA9IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuXG4gICAgLy8gVG9wIEhVRCB2YWx1ZXNcbiAgICBjb25zdCBtb250aE5hbWVzID0gW1xuICAgICAgJ0phbicsICdGZWInLCAnTWFyJywgJ0FwcicsICdNYXknLCAnSnVuJyxcbiAgICAgICdKdWwnLCAnQXVnJywgJ1NlcCcsICdPY3QnLCAnTm92JywgJ0RlYycsXG4gICAgXTtcbiAgICBjb25zdCBtTmFtZSA9IG1vbnRoTmFtZXNbTWF0aC5taW4oc25hcC50dXJuIC0gMSwgMTEpXSA/PyAnRGVjJztcbiAgICB0aGlzLmh1ZFR1cm4udGV4dENvbnRlbnQgPSBgJHttTmFtZX0gKCR7TWF0aC5taW4oc25hcC50dXJuLCBzbmFwLm1heFR1cm5zKX0vJHtzbmFwLm1heFR1cm5zfSlgO1xuICAgIHRoaXMuaHVkQ2FwaXRhbC50ZXh0Q29udGVudCA9IGAke3NuYXAuY2FwaXRhbH0gLyAke3NuYXAubWF4Q2FwaXRhbH1gO1xuICAgIHRoaXMuaHVkU2VhbGVkLnRleHRDb250ZW50ID0gYCR7T2JqZWN0LmtleXMoc25hcC5zZWFsZWRDbGF1c2VzKS5sZW5ndGh9IC8gJHtUUkVBVFlfQ0xBVVNFUy5sZW5ndGh9YDtcblxuICAgIHRoaXMuaHVkVGhyZWF0VmFsLnRleHRDb250ZW50ID0gYCR7c25hcC53YXJUaHJlYXR9JWA7XG4gICAgdGhpcy5odWRUaHJlYXRCYXIuc3R5bGUud2lkdGggPSBgJHtzbmFwLndhclRocmVhdH0lYDtcbiAgICB0aGlzLmh1ZFRocmVhdEJhci5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPVxuICAgICAgc25hcC53YXJUaHJlYXQgPj0gNzUgPyAnI2M2MjgyOCcgOiBzbmFwLndhclRocmVhdCA+PSA1MCA/ICcjZDg2YzFjJyA6ICcjYzg5YjNjJztcblxuICAgIHRoaXMuaHVkUGVhY2VWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLnBlYWNlU3RhYmlsaXR5fSVgO1xuICAgIHRoaXMuaHVkUGVhY2VCYXIuc3R5bGUud2lkdGggPSBgJHtzbmFwLnBlYWNlU3RhYmlsaXR5fSVgO1xuICAgIHRoaXMuaHVkUGVhY2VCYXIuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyMzYThmNmEnO1xuXG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnQXVkaW86IE9mZicgOiAnQXVkaW86IE9uJztcblxuICAgIC8vIEFjdGlvbiBkb2NrIGR5bmFtaWMgc3RhdGVzXG4gICAgY29uc3QgaGFzRGVhZGxvY2sgPSB0aGlzLmVuZ2luZS5oYXNBbnlEZWFkbG9jaygpO1xuICAgIHRoaXMuYnRuTWVkaWF0aW9uLmRpc2FibGVkID0gc25hcC5tZWRpYXRpb25Db29sZG93biA+IDAgfHwgc25hcC5jYXBpdGFsIDwgMTtcbiAgICB0aGlzLmJ0bk1lZGlhdGlvbi5jbGFzc0xpc3QudG9nZ2xlKCd1cmdlbnQnLCBoYXNEZWFkbG9jayAmJiBzbmFwLm1lZGlhdGlvbkNvb2xkb3duID09PSAwKTtcbiAgICB0aGlzLmJ0bk1lZGlhdGlvbi50ZXh0Q29udGVudCA9XG4gICAgICBzbmFwLm1lZGlhdGlvbkNvb2xkb3duID4gMFxuICAgICAgICA/IGBNZWRpYXRpb24gKCR7c25hcC5tZWRpYXRpb25Db29sZG93bn1tKWBcbiAgICAgICAgOiBoYXNEZWFkbG9ja1xuICAgICAgICA/ICdNZWRpYXRpb24gU3VtbWl0ISdcbiAgICAgICAgOiAnTWVkaWF0aW9uIFN1bW1pdCc7XG5cbiAgICB0aGlzLmJ0bkluZm9ybWFudHMuZGlzYWJsZWQgPSBzbmFwLmNhcGl0YWwgPCAyO1xuICAgIHRoaXMuYnRuSW5mb3JtYW50cy50ZXh0Q29udGVudCA9IHNuYXAuaW5mb3JtYW50QWN0aXZlXG4gICAgICA/IGBJbmZvcm1hbnRzICgke3NuYXAuaW5mb3JtYW50VHVybnNMZWZ0fW0pYFxuICAgICAgOiAnSW5mb3JtYW50IE5ldHdvcmsgKDIpJztcblxuICAgIGNvbnN0IHNob3dFbWVyZ2VuY3kgPSBCb29sZWFuKHNuYXAuYWN0aXZlQ29uc3BpcmFjeUlkICYmIHNuYXAuY29uc3BpcmFjeUV4cG9zZWQpO1xuICAgIHRoaXMuYnRuRW1lcmdlbmN5U2Vzc2lvbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0VtZXJnZW5jeSk7XG4gICAgdGhpcy5idG5FbWVyZ2VuY3lTZXNzaW9uLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHNob3dFbWVyZ2VuY3kpO1xuXG4gICAgLy8gQ3Jpc2lzIEFsZXJ0IEJhbm5lclxuICAgIHRoaXMudXBkYXRlQWxlcnRCYW5uZXIoc25hcCwgc2hvd0VtZXJnZW5jeSwgaGFzRGVhZGxvY2spO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgVHV0b3JpYWwgQ2FyZFxuICAgIGlmIChpc1BsYXlpbmcgJiYgc25hcC50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3NuYXAudHV0b3JpYWxTdGVwXTtcbiAgICAgIGlmIChzdGVwKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnR1dFN0ZXBMYWJlbC50ZXh0Q29udGVudCA9IGBHdWlkZWQgQnJpZWZpbmcgJHtzbmFwLnR1dG9yaWFsU3RlcCArIDF9IG9mICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgICAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgICAgIHRoaXMudHV0TmV4dC50ZXh0Q29udGVudCA9IHNuYXAudHV0b3JpYWxTdGVwID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ0JlZ2luIERpcGxvbWFjeScgOiAnTmV4dCBTdGVwJztcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gQXV0by1yZWZyZXNoIG9wZW4gbW9kYWxzIGlmIHN0YXRlIGNoYW5nZWQgdW5kZXJuZWF0aFxuICAgIGlmIChpc1BsYXlpbmcpIHtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsS2luZCA9PT0gJ3RyZWF0eScpIHRoaXMub3BlblRyZWF0eU1vZGFsKCk7XG4gICAgICBlbHNlIGlmICh0aGlzLmFjdGl2ZU1vZGFsS2luZCA9PT0gJ2Vudm95JyAmJiB0aGlzLmFjdGl2ZUVudm95SWQpIHRoaXMub3BlbkVudm95TW9kYWwodGhpcy5hY3RpdmVFbnZveUlkKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuYWN0aXZlTW9kYWxLaW5kID09PSAnbWVkaWF0aW9uJykgdGhpcy5vcGVuTWVkaWF0aW9uTW9kYWwoKTtcbiAgICB9XG5cbiAgICBpZiAoaXNHYW1lT3ZlciAmJiB0aGlzLmFjdGl2ZU1vZGFsS2luZCAhPT0gJ2VuZCcpIHtcbiAgICAgIHRoaXMub3BlbkVuZEdhbWVNb2RhbChzbmFwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFsZXJ0QmFubmVyKHNuYXA6IEdhbWVTbmFwc2hvdCwgc2hvd0VtZXJnZW5jeTogYm9vbGVhbiwgaGFzRGVhZGxvY2s6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB3YWxrb3V0RW52b3kgPSBFTlZPWVMuZmluZCgoZSkgPT4gc25hcC5lbnZveXNbZS5pZF0/LndhbGtvdXRSaXNrKTtcblxuICAgIGlmIChzaG93RW1lcmdlbmN5KSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5lbmdpbmUuZ2V0QWN0aXZlQ29uc3BpcmFjeSgpO1xuICAgICAgdGhpcy5hbGVydFRleHQudGV4dENvbnRlbnQgPSBgQ29uc3BpcmFjeSBFeHBvc2VkOiAke2M/LnRpdGxlID8/ICdTZWNyZXQgUGxvdCd9ISBIYWx0IHByb2NlZWRpbmdzIGluIGFuIEVtZXJnZW5jeSBTZXNzaW9uLmA7XG4gICAgICB0aGlzLmFsZXJ0QWN0aW9uQnRuLnRleHRDb250ZW50ID0gJ0NvbnZlbmUgU2Vzc2lvbic7XG4gICAgICB0aGlzLmFsZXJ0QWN0aW9uQnRuLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnYmVsbCcsIDAuNzUpO1xuICAgICAgICB0aGlzLm9wZW5FbWVyZ2VuY3lTZXNzaW9uTW9kYWwoKTtcbiAgICAgIH07XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh3YWxrb3V0RW52b3kpIHtcbiAgICAgIHRoaXMuYWxlcnRUZXh0LnRleHRDb250ZW50ID0gYCR7d2Fsa291dEVudm95Lm5hbWV9ICgke3dhbGtvdXRFbnZveS5mYWN0aW9ufSkgdGhyZWF0ZW5zIHRvIHdhbGsgb3V0ISBPZmZlciBhIFByaXZhdGUgQXVkaWVuY2UuYDtcbiAgICAgIHRoaXMuYWxlcnRBY3Rpb25CdG4udGV4dENvbnRlbnQgPSAnUHJpdmF0ZSBBdWRpZW5jZSc7XG4gICAgICB0aGlzLmFsZXJ0QWN0aW9uQnRuLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snLCAwLjYpO1xuICAgICAgICB0aGlzLm9wZW5FbnZveU1vZGFsKHdhbGtvdXRFbnZveS5pZCk7XG4gICAgICB9O1xuICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoaGFzRGVhZGxvY2spIHtcbiAgICAgIHRoaXMuYWxlcnRUZXh0LnRleHRDb250ZW50ID0gJ0RlYWRsb2NrIGF0IHRoZSB0YWJsZSEgQ2FsbCBhIG5ldXRyYWwgTWVkaWF0aW9uIFN1bW1pdCB0byBicmVhayB0aGUgaW1wYXNzZS4nO1xuICAgICAgdGhpcy5hbGVydEFjdGlvbkJ0bi50ZXh0Q29udGVudCA9ICdDYWxsIE1lZGlhdGlvbic7XG4gICAgICB0aGlzLmFsZXJ0QWN0aW9uQnRuLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snLCAwLjYpO1xuICAgICAgICB0aGlzLm9wZW5NZWRpYXRpb25Nb2RhbCgpO1xuICAgICAgfTtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuVHJlYXR5TW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuZW5naW5lLnNuYXBzaG90O1xuICAgIHRoaXMuYWN0aXZlTW9kYWxLaW5kID0gJ3RyZWF0eSc7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3Qgc2VhbGVkQ291bnQgPSBPYmplY3Qua2V5cyhzbmFwLnNlYWxlZENsYXVzZXMpLmxlbmd0aDtcbiAgICBsZXQgaHRtbCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+UGF4IFdlc3RwaGFsaWNhIFx1MjAyMiBJbmZsdWVuY2UgQXZhaWxhYmxlOiAke3NuYXAuY2FwaXRhbH08L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlRyZWF0eSBDbGF1c2UgRHJhZnRpbmcgKCR7c2VhbGVkQ291bnR9IC8gJHtUUkVBVFlfQ0xBVVNFUy5sZW5ndGh9IFNlYWxlZCk8L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNsb3NlLXhcIiBpZD1cIm1vZGFsLWNsb3NlLWJ0blwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiQ2xvc2VcIj5cdTAwRDc8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MCAwIDEycHg7Zm9udC1zaXplOjE0LjVweDtjb2xvcjojNWE0MzJkO1wiPlxuICAgICAgICBDaG9vc2Ugb25lIGNvbXByb21pc2UgcGVyIHBpbGxhciB0byBzZWFsIG9udG8gdGhlIHRyZWF0eSBzY3JvbGwuIEJhbGFuY2VkIGNsYXVzZXMgY29zdCAyIEluZmx1ZW5jZSBhbmQga2VlcCByaXZhbCBlbnZveXMgY29vcGVyYXRpdmU7IGxvcHNpZGVkIGNsYXVzZXMgY29zdCAxIEluZmx1ZW5jZSBidXQgcmFpc2UgV2FyIFRocmVhdC5cbiAgICAgIDwvcD5cbiAgICBgO1xuXG4gICAgZm9yIChjb25zdCBjbGF1c2Ugb2YgVFJFQVRZX0NMQVVTRVMpIHtcbiAgICAgIGNvbnN0IHNlYWxlZFZhcmlhbnRJZCA9IHNuYXAuc2VhbGVkQ2xhdXNlc1tjbGF1c2UuaWRdO1xuICAgICAgY29uc3Qgc2VhbGVkVmFyaWFudCA9IGNsYXVzZS52YXJpYW50cy5maW5kKCh2KSA9PiB2LmlkID09PSBzZWFsZWRWYXJpYW50SWQpO1xuICAgICAgaHRtbCArPSBgXG4gICAgICAgIDxkaXYgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjE2cHg7cGFkZGluZy10b3A6MTBweDtib3JkZXItdG9wOjFweCBzb2xpZCByZ2JhKDEzOSwxMDQsNTksMC4yOCk7XCI+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpiYXNlbGluZTtnYXA6OHB4O2ZsZXgtd3JhcDp3cmFwO1wiPlxuICAgICAgICAgICAgPGgzIHN0eWxlPVwibWFyZ2luOjA7Zm9udC1mYW1pbHk6J01lZGlldmFsU2hhcnAnLHNlcmlmO2ZvbnQtc2l6ZToyMHB4O1wiPiR7Y2xhdXNlLnRpdGxlfTwvaDM+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRhZyAke3NlYWxlZFZhcmlhbnQgPyAndGFnLXBvcycgOiAndGFnLW5ldSd9XCI+JHtzZWFsZWRWYXJpYW50ID8gJ1NFQUxFRDogJyArIHNlYWxlZFZhcmlhbnQudGl0bGUgOiAnVU5TRUFMRUQnfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbjo0cHggMCA4cHg7Zm9udC1zaXplOjE0cHg7Y29sb3I6IzVhNDMyZDtcIj4ke2NsYXVzZS5wbGFpblN1bW1hcnl9PC9wPlxuICAgICAgYDtcblxuICAgICAgaWYgKCFzZWFsZWRWYXJpYW50KSB7XG4gICAgICAgIGh0bWwgKz0gYDxkaXYgY2xhc3M9XCJjYXJkLWdyaWRcIj5gO1xuICAgICAgICBmb3IgKGNvbnN0IHYgb2YgY2xhdXNlLnZhcmlhbnRzKSB7XG4gICAgICAgICAgY29uc3QgY2FuQWZmb3JkID0gc25hcC5jYXBpdGFsID49IHYuY29zdDtcbiAgICAgICAgICBjb25zdCB0aHJlYXRUYWcgPVxuICAgICAgICAgICAgdi53YXJUaHJlYXREZWx0YSA8PSAwXG4gICAgICAgICAgICAgID8gYDxzcGFuIGNsYXNzPVwidGFnIHRhZy1wb3NcIj5XYXIgVGhyZWF0ICR7di53YXJUaHJlYXREZWx0YX0lPC9zcGFuPmBcbiAgICAgICAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJ0YWcgdGFnLW5lZ1wiPldhciBUaHJlYXQgKyR7di53YXJUaHJlYXREZWx0YX0lPC9zcGFuPmA7XG4gICAgICAgICAgaHRtbCArPSBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwib3B0aW9uLWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICA8aDQ+JHt2LnRpdGxlfTwvaDQ+XG4gICAgICAgICAgICAgICAgPHA+JHt2LmRlc2NyaXB0aW9ufTwvcD5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW1wYWN0LXRhZ3NcIj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFnIHRhZy1uZXVcIj5Db3N0OiAke3YuY29zdH0gSW5mPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgJHt0aHJlYXRUYWd9XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRhZyB0YWctcG9zXCI+UGVhY2UgKyR7di5wZWFjZURlbHRhfSU8L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuICR7di53YXJUaHJlYXREZWx0YSA8PSAwID8gJ2J0bi1wcmltYXJ5JyA6ICdidG4tZ29sZCd9IGJ0bi1zbVwiXG4gICAgICAgICAgICAgICAgZGF0YS1kcmFmdC1jbGF1c2U9XCIke2NsYXVzZS5pZH1cIiBkYXRhLWRyYWZ0LXZhcmlhbnQ9XCIke3YuaWR9XCIgJHtjYW5BZmZvcmQgPyAnJyA6ICdkaXNhYmxlZCd9PlxuICAgICAgICAgICAgICAgIFNlYWwgQ2xhdXNlICgke3YuY29zdH0gSW5mKVxuICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGA7XG4gICAgICAgIH1cbiAgICAgICAgaHRtbCArPSBgPC9kaXY+YDtcbiAgICAgIH1cbiAgICAgIGh0bWwgKz0gYDwvZGl2PmA7XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gaHRtbDtcbiAgICB0aGlzLndpcmVNb2RhbENsb3NlKCk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWRyYWZ0LWNsYXVzZV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgY2lkID0gYnRuLmRhdGFzZXQuZHJhZnRDbGF1c2UhO1xuICAgICAgICBjb25zdCB2aWQgPSBidG4uZGF0YXNldC5kcmFmdFZhcmlhbnQhO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ3F1aWxsJywgMC42NSk7XG4gICAgICAgIHRoaXMuZW5naW5lLmRyYWZ0Q2xhdXNlKGNpZCwgdmlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5FbnZveU1vZGFsKGVudm95SWQ6IEVudm95SWQpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSBFTlZPWVMuZmluZCgoZSkgPT4gZS5pZCA9PT0gZW52b3lJZCk7XG4gICAgY29uc3Qgc3QgPSB0aGlzLmVuZ2luZS5zbmFwc2hvdC5lbnZveXNbZW52b3lJZF07XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuZW5naW5lLnNuYXBzaG90O1xuICAgIGlmICghY2ZnIHx8ICFzdCkgcmV0dXJuO1xuXG4gICAgdGhpcy5hY3RpdmVNb2RhbEtpbmQgPSAnZW52b3knO1xuICAgIHRoaXMuYWN0aXZlRW52b3lJZCA9IGVudm95SWQ7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3Qgc3RhdHVzQmFkZ2UgPSBzdC53YWxrZWRPdXRcbiAgICAgID8gJzxzcGFuIGNsYXNzPVwidGFnIHRhZy1uZWdcIj5XQUxLRUQgT1VUPC9zcGFuPidcbiAgICAgIDogc3Qud2Fsa291dFJpc2tcbiAgICAgID8gYDxzcGFuIGNsYXNzPVwidGFnIHRhZy1uZWdcIj5XQUxLT1VUIFJJU0sgXHUyMDIyIFBhdGllbmNlICR7c3QucGF0aWVuY2V9JTwvc3Bhbj5gXG4gICAgICA6IHN0LmRlYWRsb2NrZWRcbiAgICAgID8gYDxzcGFuIGNsYXNzPVwidGFnIHRhZy1uZWdcIj5ERUFETE9DS0VEIFx1MjAyMiBQYXRpZW5jZSAke3N0LnBhdGllbmNlfSU8L3NwYW4+YFxuICAgICAgOiBgPHNwYW4gY2xhc3M9XCJ0YWcgdGFnLXBvc1wiPkNPT1BFUkFUSVZFIFx1MjAyMiBQYXRpZW5jZSAke3N0LnBhdGllbmNlfSU8L3NwYW4+YDtcblxuICAgIGNvbnN0IGNhblByaXZhdGUgPSAhc3Qud2Fsa2VkT3V0ICYmIHNuYXAuY2FwaXRhbCA+PSAxICYmIChzdC53YWxrb3V0UmlzayB8fCBzdC5wYXRpZW5jZSA8PSA0OCk7XG5cbiAgICBsZXQgaHRtbCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjE0cHg7XCI+XG4gICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy8ke2NmZy5zcHJpdGVLZXl9LnBuZ1wiIGFsdD1cIiR7Y2ZnLm5hbWV9XCIgc3R5bGU9XCJ3aWR0aDo2OHB4O2hlaWdodDo2OHB4O29iamVjdC1maXQ6Y29udGFpbjtcIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPiR7Y2ZnLmZhY3Rpb259IFx1MjAyMiAke2NmZy5jaXR5fTwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2NmZy5uYW1lfTwvaDI+XG4gICAgICAgICAgICA8ZGl2IHN0eWxlPVwibWFyZ2luLXRvcDo0cHg7XCI+JHtzdGF0dXNCYWRnZX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJjbG9zZS14XCIgaWQ9XCJtb2RhbC1jbG9zZS1idG5cIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIkNsb3NlXCI+XHUwMEQ3PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjAgMCAxMnB4O2ZvbnQtc2l6ZToxNC41cHg7Y29sb3I6IzNkMmExYjtcIj5cbiAgICAgICAgPHN0cm9uZz5EaXBsb21hdGljIFByaW9yaXRpZXM6PC9zdHJvbmc+ICR7Y2ZnLnByaW9yaXRpZXN9XG4gICAgICA8L3A+XG4gICAgYDtcblxuICAgIGlmIChzdC53YWxrZWRPdXQpIHtcbiAgICAgIGh0bWwgKz0gYDxkaXYgY2xhc3M9XCJjb25jZXB0LWJveFwiPjxzdHJvbmc+RGVsZWdhdGlvbiBEZXBhcnRlZDo8L3N0cm9uZz4gJHtjZmcubmFtZX0gbGVmdCB0aGUgcGVhY2UgY29uZ3Jlc3MuIEZvY3VzIG9uIGtlZXBpbmcgdGhlIHJlbWFpbmluZyBlbnZveXMgdW5pdGVkIGFuZCBzZWFsaW5nIHRoZSB0cmVhdHkgYmVmb3JlIHdhciByZXN0YXJ0cy48L2Rpdj5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBodG1sICs9IGA8aDMgc3R5bGU9XCJtYXJnaW46MTBweCAwIDZweDtmb250LWZhbWlseTonTWVkaWV2YWxTaGFycCcsc2VyaWY7Zm9udC1zaXplOjE5cHg7XCI+UGVyc3Vhc2l2ZSBEaWFsb2d1ZSAoSW5mbHVlbmNlOiAke3NuYXAuY2FwaXRhbH0pPC9oMz48ZGl2IGNsYXNzPVwiY2FyZC1ncmlkXCI+YDtcbiAgICAgIGZvciAoY29uc3Qgb3B0IG9mIGNmZy5wZXJzdWFzaW9uT3B0aW9ucykge1xuICAgICAgICBjb25zdCBkaXNhYmxlZCA9IHN0LnBlcnN1YWRlZFRoaXNUdXJuIHx8IHNuYXAuY2FwaXRhbCA8IG9wdC5jb3N0O1xuICAgICAgICBodG1sICs9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwib3B0aW9uLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxoND4ke29wdC5sYWJlbH08L2g0PlxuICAgICAgICAgICAgICA8cD4ke29wdC5zdW1tYXJ5fTwvcD5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImltcGFjdC10YWdzXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWcgdGFnLW5ldVwiPkNvc3Q6ICR7b3B0LmNvc3R9IEluZjwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRhZyB0YWctcG9zXCI+UGF0aWVuY2UgKyR7b3B0LnBhdGllbmNlRGVsdGF9JTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRhZyB0YWctcG9zXCI+V2FyIFRocmVhdCAke29wdC53YXJUaHJlYXREZWx0YX0lPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeSBidG4tc21cIiBkYXRhLXBlcnN1YWRlLW9wdD1cIiR7b3B0LmlkfVwiICR7ZGlzYWJsZWQgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgICAgICAke3N0LnBlcnN1YWRlZFRoaXNUdXJuID8gJ01ldCBUaGlzIE1vbnRoJyA6IGBTcGVhayAoJHtvcHQuY29zdH0gSW5mKWB9XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH1cbiAgICAgIGh0bWwgKz0gYDwvZGl2PmA7XG5cbiAgICAgIC8vIFByaXZhdGUgQXVkaWVuY2UgU2VjdGlvbiAoU2hpcHBpbmcgJiBNZXJjYW50aWxlIFJpZ2h0cylcbiAgICAgIGh0bWwgKz0gYFxuICAgICAgICA8ZGl2IHN0eWxlPVwibWFyZ2luLXRvcDoxNnB4O3BhZGRpbmc6MTNweDtib3JkZXItcmFkaXVzOjhweDtib3JkZXI6MS41cHggc29saWQgIzllMjIyNjtiYWNrZ3JvdW5kOnJnYmEoMTU4LDM0LDM4LDAuMDgpO1wiPlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47YWxpZ24taXRlbXM6Y2VudGVyO2dhcDo4cHg7ZmxleC13cmFwOndyYXA7XCI+XG4gICAgICAgICAgICA8aDMgc3R5bGU9XCJtYXJnaW46MDtmb250LWZhbWlseTonTWVkaWV2YWxTaGFycCcsc2VyaWY7Zm9udC1zaXplOjE5cHg7Y29sb3I6IzdlMWIxYjtcIj5Qcml2YXRlIEF1ZGllbmNlOiAke2NmZy5zaGlwcGluZ09mZmVyVGl0bGV9PC9oMz5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFnIHRhZy1uZXVcIj5FeGNsdXNpdmUgU2hpcHBpbmcgJmFtcDsgTWVyY2FudGlsZSBSaWdodHM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW46NnB4IDAgMTBweDtmb250LXNpemU6MTRweDtjb2xvcjojM2QyYTFiO1wiPiR7Y2ZnLnNoaXBwaW5nT2ZmZXJEZXNjfSBSZXN0b3JlcyA8c3Ryb25nPiszNCUgUGF0aWVuY2U8L3N0cm9uZz4gYW5kIGxvd2VycyBXYXIgVGhyZWF0IGJ5IDxzdHJvbmc+LTglPC9zdHJvbmc+IChhdmFpbGFibGUgd2hlbiBQYXRpZW5jZSBcdTIyNjQgNDglKS48L3A+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tZ29sZCBidG4tc21cIiBpZD1cImJ0bi1wcml2YXRlLWF1ZGllbmNlXCIgJHtjYW5Qcml2YXRlID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAgICR7Y2FuUHJpdmF0ZSA/ICdIb2xkIFByaXZhdGUgQXVkaWVuY2UgKDEgSW5mKScgOiAnQXZhaWxhYmxlIFdoZW4gUGF0aWVuY2UgXHUyMjY0IDQ4JSd9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBodG1sO1xuICAgIHRoaXMud2lyZU1vZGFsQ2xvc2UoKTtcblxuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1wZXJzdWFkZS1vcHRdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgncXVpbGwnLCAwLjY1KTtcbiAgICAgICAgdGhpcy5lbmdpbmUucGVyc3VhZGVFbnZveShlbnZveUlkLCBidG4uZGF0YXNldC5wZXJzdWFkZU9wdCEpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBwcml2QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wcml2YXRlLWF1ZGllbmNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChwcml2QnRuKSB7XG4gICAgICBwcml2QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ3NlYWwnLCAwLjcpO1xuICAgICAgICB0aGlzLmVuZ2luZS5ob2xkUHJpdmF0ZUF1ZGllbmNlKGVudm95SWQpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5NZWRpYXRpb25Nb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5lbmdpbmUuc25hcHNob3Q7XG4gICAgdGhpcy5hY3RpdmVNb2RhbEtpbmQgPSAnbWVkaWF0aW9uJztcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBkZWFkbG9ja2VkTmFtZXMgPSBFTlZPWVMuZmlsdGVyKChlKSA9PiBzbmFwLmVudm95c1tlLmlkXS5kZWFkbG9ja2VkKS5tYXAoKGUpID0+IGUuZmFjdGlvbik7XG4gICAgY29uc3QgY2FuQ2FsbCA9IHNuYXAubWVkaWF0aW9uQ29vbGRvd24gPT09IDAgJiYgc25hcC5jYXBpdGFsID49IDE7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkVtZXJnZW5jeSBOZXV0cmFsIEFyYml0cmF0aW9uPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5NZWRpYXRpb24gU3VtbWl0PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJjbG9zZS14XCIgaWQ9XCJtb2RhbC1jbG9zZS1idG5cIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIkNsb3NlXCI+XHUwMEQ3PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LWJveFwiPlxuICAgICAgICA8c3Ryb25nPkhvdyBOZXV0cmFsIE1lZGlhdGlvbiBXb3Jrczo8L3N0cm9uZz4gSW52aXRlIG5ldXRyYWwgVmVuZXRpYW4gYW5kIFBhcGFsIG1lZGlhdG9ycyB0byBzaHV0dGxlIGJldHdlZW4gTVx1MDBGQ25zdGVyIGFuZCBPc25hYnJcdTAwRkNjay4gQnJlYWtzIGRlYWRsb2NrcywgcmVzdG9yZXMgPHN0cm9uZz4rMjIlIFBhdGllbmNlPC9zdHJvbmc+IHRvIHN0cnVnZ2xpbmcgZW52b3lzICgrOCUgdG8gb3RoZXJzKSwgYW5kIGRyb3BzIFdhciBUaHJlYXQgYnkgdXAgdG8gPHN0cm9uZz4tMTQlPC9zdHJvbmc+LlxuICAgICAgPC9kaXY+XG4gICAgICA8cCBzdHlsZT1cImZvbnQtc2l6ZToxNC41cHg7bWFyZ2luOjAgMCAxNHB4O1wiPlxuICAgICAgICA8c3Ryb25nPkN1cnJlbnQgRGVhZGxvY2tzOjwvc3Ryb25nPiAke2RlYWRsb2NrZWROYW1lcy5sZW5ndGggPiAwID8gZGVhZGxvY2tlZE5hbWVzLmpvaW4oJywgJykgOiAnTm9uZSByaWdodCBub3cgKHN0aWxsIGNvb2xzIGdlbmVyYWwgdGVuc2lvbnMpLid9XG4gICAgICA8L3A+XG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpmbGV4LWVuZDtnYXA6MTBweDtcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0blwiIGlkPVwiYnRuLWNhbmNlbC1tZWRcIiB0eXBlPVwiYnV0dG9uXCI+Q2FuY2VsPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1jb25maXJtLW1lZFwiIHR5cGU9XCJidXR0b25cIiAke2NhbkNhbGwgPyAnJyA6ICdkaXNhYmxlZCd9PlxuICAgICAgICAgICR7c25hcC5tZWRpYXRpb25Db29sZG93biA+IDAgPyBgQ29vbGRvd246ICR7c25hcC5tZWRpYXRpb25Db29sZG93bn0gTW9udGgocylgIDogJ0NvbnZlbmUgTWVkaWF0aW9uIFN1bW1pdCAoMSBJbmYpJ31cbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMud2lyZU1vZGFsQ2xvc2UoKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhbmNlbC1tZWQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25maXJtLW1lZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmVuZ2luZS5jYWxsTWVkaWF0aW9uU3VtbWl0KCkpIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkVtZXJnZW5jeVNlc3Npb25Nb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBjb25zcGlyYWN5ID0gdGhpcy5lbmdpbmUuZ2V0QWN0aXZlQ29uc3BpcmFjeSgpO1xuICAgIGlmICghY29uc3BpcmFjeSB8fCAhdGhpcy5lbmdpbmUuc25hcHNob3QuY29uc3BpcmFjeUV4cG9zZWQpIHJldHVybjtcblxuICAgIHRoaXMuYWN0aXZlTW9kYWxLaW5kID0gJ2VtZXJnZW5jeSc7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgbGV0IGh0bWwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkNvdW5jaWwgQmVsbCBSdW5nIFx1MjAyMiBQcm9jZWVkaW5ncyBIYWx0ZWQ8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkVtZXJnZW5jeSBQdWJsaWMgU2Vzc2lvbjogJHtjb25zcGlyYWN5LnRpdGxlfTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2xvc2UteFwiIGlkPVwibW9kYWwtY2xvc2UtYnRuXCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJDbG9zZVwiPlx1MDBENzwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC1ib3hcIj5cbiAgICAgICAgPHN0cm9uZz5JbnRlcmNlcHRlZCBJbnRlbGxpZ2VuY2U6PC9zdHJvbmc+ICR7Y29uc3BpcmFjeS5leHBvc2VkVGV4dH1cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MCAwIDEwcHg7Zm9udC1zaXplOjE0LjVweDtcIj5DaG9vc2UgaG93IHRvIGNvbmZyb250IHRoZSBjb25zcGlyYXRvcnMgaW4gZnJvbnQgb2YgdGhlIGVudGlyZSBjb25ncmVzczo8L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1ncmlkXCI+XG4gICAgYDtcblxuICAgIGZvciAoY29uc3Qgb3B0IG9mIGNvbnNwaXJhY3kuY29uZnJvbnRPcHRpb25zKSB7XG4gICAgICBodG1sICs9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm9wdGlvbi1jYXJkXCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxoND4ke29wdC5sYWJlbH08L2g0PlxuICAgICAgICAgICAgPHA+JHtvcHQuc3VtbWFyeX08L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW1wYWN0LXRhZ3NcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWcgdGFnLXBvc1wiPldhciBUaHJlYXQgJHtvcHQud2FyVGhyZWF0RGVsdGF9JTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWcgdGFnLXBvc1wiPlBlYWNlICske29wdC5wZWFjZURlbHRhfSU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5IGJ0bi1zbVwiIGRhdGEtY29uZnJvbnQtb3B0PVwiJHtvcHQuaWR9XCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICAgRW5hY3QgUmVzb2x1dGlvblxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuICAgIGh0bWwgKz0gYDwvZGl2PmA7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBodG1sO1xuICAgIHRoaXMud2lyZU1vZGFsQ2xvc2UoKTtcbiAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtY29uZnJvbnQtb3B0XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5lbmdpbmUucmVzb2x2ZUVtZXJnZW5jeVNlc3Npb24oYnRuLmRhdGFzZXQuY29uZnJvbnRPcHQhKSkge1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuTGV4aWNvbk1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWxLaW5kID0gJ2xleGljb24nO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGxldCBodG1sID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5QbGFpbi1FbmdsaXNoIEhpc3RvcmljYWwgR3VpZGU8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkRpcGxvbWF0aWMgTGV4aWNvbiAoMTY0OCk8L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNsb3NlLXhcIiBpZD1cIm1vZGFsLWNsb3NlLWJ0blwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiQ2xvc2VcIj5cdTAwRDc8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MCAwIDEycHg7Zm9udC1zaXplOjE0LjVweDtjb2xvcjojNWE0MzJkO1wiPlxuICAgICAgICBDbGVhciwgZXZlcnlkYXkgZXhwbGFuYXRpb25zIG9mIHRoZSBoaXN0b3JpY2FsIGlkZWFzIGludmVudGVkIG9yIHNoYXBlZCBhdCB0aGUgUGVhY2Ugb2YgV2VzdHBoYWxpYS5cbiAgICAgIDwvcD5cbiAgICBgO1xuXG4gICAgZm9yIChjb25zdCBkZWYgb2YgT2JqZWN0LnZhbHVlcyhDT05DRVBUUykpIHtcbiAgICAgIGh0bWwgKz0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC1ib3hcIj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1mYW1pbHk6J01lZGlldmFsU2hhcnAnLHNlcmlmO2ZvbnQtc2l6ZToxOHB4O2NvbG9yOiMyYTFkMTM7XCI+JHtkZWYudGVybX0gPHNwYW4gc3R5bGU9XCJmb250LWZhbWlseTonU3BlY3RyYWwnLHNlcmlmO2ZvbnQtc2l6ZToxM3B4O2NvbG9yOiM4YjY4M2I7XCI+XHUyMDE0ICR7ZGVmLnN1YnRpdGxlfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwibWFyZ2luLXRvcDo0cHg7XCI+PHN0cm9uZz5XaGF0IGl0IG1lYW5zOjwvc3Ryb25nPiAke2RlZi5wbGFpbk1lYW5pbmd9PC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6NHB4O1wiPjxzdHJvbmc+SW4gMTY0ODo8L3N0cm9uZz4gJHtkZWYuaGlzdG9yeTE2NDh9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBodG1sO1xuICAgIHRoaXMud2lyZU1vZGFsQ2xvc2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkVuZEdhbWVNb2RhbChzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsS2luZCA9ICdlbmQnO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCBpc1dpbiA9IHNuYXAub3V0Y29tZSA9PT0gJ3ZpY3RvcnknO1xuXG4gICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj4ke2lzV2luID8gJ1BlYWNlIG9mIFdlc3RwaGFsaWEgUmF0aWZpZWQnIDogJ05lZ290aWF0aW9ucyBDb2xsYXBzZWQnfTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtpc1dpbiA/ICdBIE5ldyBEaXBsb21hdGljIE9yZGVyIScgOiAnVGhlIFdhciBSZXN1bWVzJ308L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cInRleHQtYWxpZ246Y2VudGVyO21hcmdpbjoxMHB4IDAgMTRweDtcIj5cbiAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy93YXhfc2VhbC5wbmdcIiBhbHQ9XCJXYXggU2VhbFwiIHN0eWxlPVwid2lkdGg6NzJweDtoZWlnaHQ6NzJweDtvYmplY3QtZml0OmNvbnRhaW47b3BhY2l0eToke2lzV2luID8gMSA6IDAuNDV9O1wiPlxuICAgICAgPC9kaXY+XG4gICAgICA8cCBzdHlsZT1cImZvbnQtc2l6ZToxNS41cHg7bGluZS1oZWlnaHQ6MS41O21hcmdpbjowIDAgMTRweDt0ZXh0LWFsaWduOmNlbnRlcjtcIj4ke3NuYXAuZW5kUmVhc29ufTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWdyaWRcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MTZweDtcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm9wdGlvbi1jYXJkXCI+XG4gICAgICAgICAgPGg0PlRyZWF0eSBSYXRpbmc8L2g0PlxuICAgICAgICAgIDxwIHN0eWxlPVwiZm9udC1zaXplOjIycHg7Zm9udC13ZWlnaHQ6NzAwO2NvbG9yOiMyYTFkMTM7XCI+JHtzbmFwLnNjb3JlfSBwdHM8L3A+XG4gICAgICAgICAgPHA+QmVzdCBSZWNvcmQ6ICR7c25hcC5iZXN0U2NvcmV9IHB0czwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpb24tY2FyZFwiPlxuICAgICAgICAgIDxoND5Db25ncmVzcyBTdW1tYXJ5PC9oND5cbiAgICAgICAgICA8cD5DbGF1c2VzIFNlYWxlZDogPHN0cm9uZz4ke09iamVjdC5rZXlzKHNuYXAuc2VhbGVkQ2xhdXNlcykubGVuZ3RofSAvICR7VFJFQVRZX0NMQVVTRVMubGVuZ3RofTwvc3Ryb25nPjwvcD5cbiAgICAgICAgICA8cD5QZWFjZSBTdGFiaWxpdHk6IDxzdHJvbmc+JHtzbmFwLnBlYWNlU3RhYmlsaXR5fSU8L3N0cm9uZz4gXHUyMDIyIFdhciBUaHJlYXQ6IDxzdHJvbmc+JHtzbmFwLndhclRocmVhdH0lPC9zdHJvbmc+PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO2dhcDoxMHB4O2ZsZXgtd3JhcDp3cmFwO1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tcGxheS1hZ2FpblwiIHR5cGU9XCJidXR0b25cIj5OZWdvdGlhdGUgQWdhaW48L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0blwiIGlkPVwiYnRuLWVuZC1sZXhpY29uXCIgdHlwZT1cImJ1dHRvblwiPlJldmlldyBMZXhpY29uPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdwYXJjaG1lbnQnLCAwLjcpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmVuZ2luZS5zdGFydE5ld0dhbWUodHJ1ZSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtbGV4aWNvbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snLCAwLjYpO1xuICAgICAgdGhpcy5vcGVuTGV4aWNvbk1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGVucXVldWVDb25jZXB0UG9wdXAoY29uY2VwdElkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0SWQgPT09IGNvbmNlcHRJZCB8fCB0aGlzLmNvbmNlcHRRdWV1ZS5pbmNsdWRlcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgdGhpcy5jb25jZXB0UXVldWUucHVzaChjb25jZXB0SWQpO1xuICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0SWQpIHtcbiAgICAgIHRoaXMuc2hvd05leHRDb25jZXB0UG9wdXAoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dOZXh0Q29uY2VwdFBvcHVwKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmNvbmNlcHRRdWV1ZS5zaGlmdCgpO1xuICAgIGlmICghbmV4dCkge1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0SWQgPSBudWxsO1xuICAgICAgdGhpcy5jb25jZXB0QmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGRlZiA9IENPTkNFUFRTW25leHRdO1xuICAgIGlmICghZGVmKSB7XG4gICAgICB0aGlzLnNob3dOZXh0Q29uY2VwdFBvcHVwKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbmV4dDtcbiAgICB0aGlzLmNvbmNlcHRCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+TmV3IERpcGxvbWF0aWMgQ29uY2VwdCBVbmxvY2tlZDwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtkZWYudGVybX08L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtYm94XCI+PHN0cm9uZz5XaGF0IGl0IG1lYW5zOjwvc3Ryb25nPiAke2RlZi5wbGFpbk1lYW5pbmd9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC1ib3hcIj48c3Ryb25nPldoeSBpdCBtYXR0ZXJlZCBpbiAxNjQ4Ojwvc3Ryb25nPiAke2RlZi5oaXN0b3J5MTY0OH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LWJveFwiPjxzdHJvbmc+QXQgdGhlIHRyZWF0eSB0YWJsZTo8L3N0cm9uZz4gJHtkZWYudGFibGVUaXB9PC9kaXY+XG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpmbGV4LWVuZDttYXJnaW4tdG9wOjEycHg7XCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1jb25jZXB0LW9rXCIgdHlwZT1cImJ1dHRvblwiPlVuZGVyc3Rvb2Q8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycsIDAuNTUpO1xuICAgICAgdGhpcy5zaG93TmV4dENvbmNlcHRQb3B1cCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB3aXJlTW9kYWxDbG9zZSgpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2xvc2UtYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycsIDAuNTUpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsS2luZCA9ICdub25lJztcbiAgICB0aGlzLmFjdGl2ZUVudm95SWQgPSBudWxsO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcHVzaFRvYXN0KG1lc3NhZ2U6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZWwuY2xhc3NOYW1lID0gJ3RvYXN0LWl0ZW0nO1xuICAgIGVsLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0RmVlZC5wcmVwZW5kKGVsKTtcbiAgICB3aGlsZSAodGhpcy50b2FzdEZlZWQuY2hpbGRyZW4ubGVuZ3RoID4gMykge1xuICAgICAgdGhpcy50b2FzdEZlZWQubGFzdEVsZW1lbnRDaGlsZD8ucmVtb3ZlKCk7XG4gICAgfVxuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGVsLnJlbW92ZSgpO1xuICAgIH0sIDQyMDApO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1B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TUFDVDtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixxQkFBVyxPQUFPLElBQUksT0FBTyxLQUFLO0FBQUEsUUFDcEM7QUFDQSx5QkFBaUI7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGFBQUssTUFBTSxNQUFNLGtCQUFrQjtBQUFBLE1BQ3JDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxNQUFNLE9BQU8sa0JBQWtCO0FBQUEsTUFDdEM7QUFBQSxNQUNBLFVBQVUsZUFBZSxPQUFPO0FBQzlCLGVBQU8sYUFBYSxZQUFZO0FBQ2hDLHlCQUFpQjtBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUVBLFdBQU8sR0FBRyxnQkFBZ0IsZ0JBQWdCO0FBQzFDLHFCQUFpQjtBQUFBLEVBQ25CO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
