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

  // ../tmp/pf-build-phaser-shim-QO7OBP/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-QO7OBP/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/campaignData.ts
  var NATIONS = {
    france: {
      id: "france",
      name: "France",
      shortName: "France",
      u: 0.448,
      v: 0.568,
      industry: "Steelworks & Agriculture",
      historyNote: "Proposed pooling coal and steel in 1950 to end generations of Franco-German wars."
    },
    germany: {
      id: "germany",
      name: "West Germany",
      shortName: "W. Germany",
      u: 0.576,
      v: 0.398,
      industry: "Ruhr Coal & Engineering",
      historyNote: "Rebuilt peacefully after 1945 by tying its heavy industry to shared European oversight."
    },
    belgium: {
      id: "belgium",
      name: "Belgium",
      shortName: "Belgium",
      u: 0.476,
      v: 0.415,
      industry: "Ports & Rail Logistics",
      historyNote: "A founding member of the Inner Six; Brussels became a center of European diplomacy."
    },
    netherlands: {
      id: "netherlands",
      name: "Netherlands",
      shortName: "Netherlands",
      u: 0.514,
      v: 0.322,
      industry: "Maritime Trade & Farming",
      historyNote: "Helped pioneer early customs cooperation with Belgium and Luxembourg (Benelux)."
    },
    luxembourg: {
      id: "luxembourg",
      name: "Luxembourg",
      shortName: "Luxembourg",
      u: 0.525,
      v: 0.472,
      industry: "Steel & Diplomatic Courts",
      historyNote: "Hosted the very first High Authority headquarters for the Coal & Steel Community."
    },
    italy: {
      id: "italy",
      name: "Italy",
      shortName: "Italy",
      u: 0.618,
      v: 0.695,
      industry: "Manufacturing & Mediterranean Trade",
      historyNote: "Hosted the 1957 Treaty of Rome, launching the European Economic Community."
    },
    uk_ireland: {
      id: "uk_ireland",
      name: "UK & Ireland",
      shortName: "UK & Ireland",
      u: 0.388,
      v: 0.312,
      industry: "North Sea Trade & Finance",
      historyNote: "Joined the European Economic Community in 1973, expanding northern trade routes."
    },
    iberia: {
      id: "iberia",
      name: "Spain & Portugal",
      shortName: "Spain & Portugal",
      u: 0.355,
      v: 0.775,
      industry: "Universities & Atlantic Ports",
      historyNote: "Joined in 1986 after transitioning to democracy, embracing Erasmus and the Single Market."
    }
  };
  var NATION_ORDER = [
    "france",
    "germany",
    "belgium",
    "netherlands",
    "luxembourg",
    "italy",
    "uk_ireland",
    "iberia"
  ];
  var GLOSSARY_TERMS = [
    {
      id: "reconstruction_aid",
      term: "Reconstruction Aid (Marshall Plan)",
      definition: "Grants, supplies, and loans sent after World War II to rebuild bombed railways, power plants, and factories.",
      everydayAnalogy: "Everyday life: Helping a neighbor fix their roof after a storm so the whole block stays safe and strong."
    },
    {
      id: "shared_oversight",
      term: "Shared Oversight (High Authority)",
      definition: "An independent council representing multiple countries that watches over key resources like coal and steel fairly.",
      everydayAnalogy: "Everyday life: Having a neutral referee in a tournament so both teams trust the score."
    },
    {
      id: "sovereignty",
      term: "Sovereignty",
      definition: "A country\u2019s independent power to make its own laws and decisions. Pooling a piece of sovereignty means sharing rules for mutual benefit.",
      everydayAnalogy: "Everyday life: Agreeing with teammates on shared club rules while still keeping your own voice."
    },
    {
      id: "quota",
      term: "Quota",
      definition: "A set limit or target for how much of a product (like steel, coal, or grain) a country can produce or trade.",
      everydayAnalogy: "Everyday life: Splitting limited practice-field hours fairly between two school sports teams."
    },
    {
      id: "tariff",
      term: "Tariff",
      definition: "A tax charged when goods cross a national border. High tariffs make imported goods more expensive.",
      everydayAnalogy: "Everyday life: Paying a toll booth fee every time you carry snacks from one room to another."
    },
    {
      id: "customs_union",
      term: "Customs Union",
      definition: "A group of countries that remove tariffs between each other while sharing common trade rules with the outside world.",
      everydayAnalogy: "Everyday life: Turning several separate neighborhood markets into one open town square with no entry fees."
    },
    {
      id: "compromise",
      term: "Diplomatic Compromise",
      definition: "Finding a balanced solution where every country gives a little and gains enough security to sign together.",
      everydayAnalogy: "Everyday life: Picking a movie night plan where everyone gets either their favorite snack or their favorite genre."
    },
    {
      id: "erasmus",
      term: "Erasmus Exchange",
      definition: "A European program launched in 1987 that helps students study at universities in partner countries.",
      everydayAnalogy: "Everyday life: Visiting a sister school in another city and making friends who feel like neighbors."
    },
    {
      id: "single_market",
      term: "Single Market",
      definition: "An economic area where goods, services, workers, and students can move freely across borders using shared safety standards.",
      everydayAnalogy: "Everyday life: One shared library card that works at every branch across the entire region."
    }
  ];
  var CAMPAIGN_CHAPTERS = [
    {
      index: 0,
      year: 1948,
      title: "Marshall Plan Reconstruction",
      shortLabel: "1948 Aid",
      advisorPrompt: "Welcome, Architect! First, link France and West Germany on the blueprint table, pick a reconstruction priority, and stamp our first treaty.",
      requiredNations: ["france", "germany"],
      unlocksOnSign: ["belgium", "netherlands", "luxembourg", "italy"],
      routeColor: 5882879,
      routeStyle: "aid",
      iconKey: "icon_marshall_aid",
      pillars: [
        {
          id: "rail_bridges",
          title: "Cross-Border Rail & Bridges",
          subtitle: "Repair railways connecting French factories and German coal towns.",
          iconKey: "icon_marshall_aid",
          iconPath: "assets/sprites/icon_marshall_aid.png",
          bonusDp: 2,
          bonusPeace: 12,
          impactNote: "Rebuilt railways let food, fuel, and materials move smoothly across borders instead of stalling at ruined checkpoints."
        },
        {
          id: "power_grid",
          title: "Shared Power & Factories",
          subtitle: "Fund modern turbines and clean workshops on both sides of the Rhine.",
          iconKey: "icon_marshall_aid",
          iconPath: "assets/sprites/icon_marshall_aid.png",
          bonusDp: 1,
          bonusPeace: 15,
          impactNote: "Turning the lights back on gave families steady jobs, reducing the fear and poverty that fuel conflict."
        }
      ],
      compromise: null,
      concept: {
        id: "concept_marshall",
        eyebrow: "Interactive Tutorial \u2022 Step 1 of Peace",
        title: "Rebuilding Together (1948)",
        bodyHtml: 'After 1945, Europe\u2019s bridges, railways, and factories lay in ruins. Instead of punishing rivals again, leaders used <span class="vocab-chip" data-term="reconstruction_aid">Reconstruction Aid</span> to help former enemies rebuild side by side.<br/><br/><strong>How to play:</strong><br/>1. Tap the glowing gold nations on the blueprint map.<br/>2. Choose a treaty plan in the right-hand Advisor.<br/>3. Press <strong>Stamp Wax Seal</strong> to lock in peace!',
        realWorldHtml: "<strong>Real-World Connection:</strong> The 1948 Marshall Plan required European countries to plan recovery <em>together</em>\u2014creating the first habit of post-war teamwork."
      },
      rewardDp: 3,
      rewardPeace: 14,
      signedMessage: "Marshall Plan corridors opened! Neighbors Italy, Belgium, Netherlands & Luxembourg are ready to talk!"
    },
    {
      index: 1,
      year: 1951,
      title: "Coal & Steel Community (ECSC)",
      shortLabel: "1951 Coal & Steel",
      advisorPrompt: "Coal and steel were the ingredients of tanks and artillery. Link France, West Germany, Luxembourg & Italy to pool them under neutral shared oversight!",
      requiredNations: ["france", "germany", "luxembourg", "italy"],
      unlocksOnSign: [],
      routeColor: 16762967,
      routeStyle: "steel",
      iconKey: "icon_coal_steel",
      pillars: [
        {
          id: "high_authority",
          title: "Neutral High Authority",
          subtitle: "A shared board inspects all coal mines and steel mills openly.",
          iconKey: "icon_coal_steel",
          iconPath: "assets/sprites/icon_coal_steel.png",
          bonusDp: 2,
          bonusPeace: 16,
          impactNote: "Because every ton of coal and steel was tracked jointly, neither nation could secretly build weapons against the other!"
        },
        {
          id: "joint_safety",
          title: "Joint Worker Safety Charter",
          subtitle: "Guarantee equal wages and safer mines across all member nations.",
          iconKey: "icon_coal_steel",
          iconPath: "assets/sprites/icon_coal_steel.png",
          bonusDp: 3,
          bonusPeace: 14,
          impactNote: "Workers saw that cooperation meant safer jobs and fair pay\u2014not a race to the bottom."
        }
      ],
      compromise: {
        title: "Coal & Steel Quota Clash!",
        description: "France worries German steel mills will outproduce theirs, while West Germany wants fair coal export limits. Adjust the quota slider and spend Diplomatic Points (DP) so BOTH nations reach 75% trust!",
        sideAName: "France (Steelworks)",
        sideBName: "West Germany (Ruhr Coal)",
        sideAConcern: "Needs fair steel market protection",
        sideBConcern: "Needs steady coal export access",
        baseA: 64,
        baseB: 64,
        sliderSensitivity: 26,
        tools: [
          {
            id: "retraining_fund",
            title: "Worker Retraining Fund",
            description: "Helps miners & steelworkers adapt smoothly (+16% to both).",
            costDp: 2,
            boostA: 16,
            boostB: 16
          },
          {
            id: "neutral_inspector",
            title: "Neutral Oversight Board",
            description: "Transparent inspections build trust (+14% France, +12% Germany).",
            costDp: 2,
            boostA: 14,
            boostB: 12
          },
          {
            id: "price_floor",
            title: "Fair Trade Price Cap",
            description: "Prevents sudden price shocks (+10% to both).",
            costDp: 1,
            boostA: 10,
            boostB: 10
          },
          {
            id: "rail_discount",
            title: "Shared Freight Rates",
            description: "Cuts transport costs across the Rhine (+8% France, +12% Germany).",
            costDp: 1,
            boostA: 8,
            boostB: 12
          }
        ]
      },
      concept: {
        id: "concept_ecsc",
        eyebrow: "Historic Breakthrough \u2022 1951",
        title: "Making War Materially Impossible",
        bodyHtml: 'France and Germany had fought three devastating wars in 75 years. In 1951, six nations pooled their coal and steel under <span class="vocab-chip" data-term="shared_oversight">Shared Oversight</span>, sharing a small piece of <span class="vocab-chip" data-term="sovereignty">Sovereignty</span>.<br/><br/><strong>New Mechanic \u2014 Compromise Table:</strong> When national <span class="vocab-chip" data-term="quota">Quotas</span> clash, balance the slider and spend <strong>Diplomatic Points</strong> on shared solutions until both sides reach 75%!',
        realWorldHtml: '<strong>Practical Life Skill:</strong> Good negotiation isn\u2019t "I win, you lose"\u2014it\u2019s adding creative shared benefits so every partner walks away safer.'
      },
      rewardDp: 4,
      rewardPeace: 16,
      signedMessage: "Historic! The Coal & Steel Community turned the Rhine border from a rivalry line into a peace engine!"
    },
    {
      index: 2,
      year: 1957,
      title: "Treaty of Rome & Customs Union",
      shortLabel: "1957 Customs Union",
      advisorPrompt: "Coal & Steel worked so well that the Inner Six want open trade for ALL goods! Link Belgium, Netherlands, France & Italy to build the Customs Union.",
      requiredNations: ["belgium", "netherlands", "france", "italy"],
      unlocksOnSign: ["uk_ireland"],
      routeColor: 3924891,
      routeStyle: "customs",
      iconKey: "icon_customs_union",
      pillars: [
        {
          id: "zero_tariff",
          title: "Zero-Tariff Trade Corridors",
          subtitle: "Remove border taxes on everyday goods across all six nations.",
          iconKey: "icon_customs_union",
          iconPath: "assets/sprites/icon_customs_union.png",
          bonusDp: 2,
          bonusPeace: 14,
          impactNote: "Families could buy food, bicycles, and machinery from neighboring countries without expensive border taxes."
        },
        {
          id: "common_farm",
          title: "Shared Harvest Guarantee",
          subtitle: "Stabilize food supplies and support rural farms across Europe.",
          iconKey: "icon_customs_union",
          iconPath: "assets/sprites/icon_customs_union.png",
          bonusDp: 3,
          bonusPeace: 12,
          impactNote: "Reliable food prices gave both farmers and city families peace of mind after years of wartime rationing."
        }
      ],
      compromise: {
        title: "Tariff & Farming Balance",
        description: "French and Italian farmers want protection for local harvests, while Dutch and German ports want fast, tariff-free industrial trade. Balance the table!",
        sideAName: "Agricultural Partners (FR / IT)",
        sideBName: "Trading Ports (NL / DE)",
        sideAConcern: "Protects rural farm incomes",
        sideBConcern: "Keeps factory goods tariff-free",
        baseA: 62,
        baseB: 63,
        sliderSensitivity: 24,
        tools: [
          {
            id: "phased_tariffs",
            title: "5-Year Gradual Phase-In",
            description: "Gives businesses time to adjust (+15% to both).",
            costDp: 2,
            boostA: 15,
            boostB: 15
          },
          {
            id: "farm_modernize",
            title: "Farm Modernization Grant",
            description: "Helps small farms upgrade equipment (+16% Farms, +8% Ports).",
            costDp: 2,
            boostA: 16,
            boostB: 8
          },
          {
            id: "fast_customs",
            title: "Unified Port Paperwork",
            description: "Cuts border wait times in half (+8% Farms, +16% Ports).",
            costDp: 2,
            boostA: 8,
            boostB: 16
          },
          {
            id: "quality_label",
            title: "Regional Quality Seal",
            description: "Celebrates local specialties (+11% Farms, +9% Ports).",
            costDp: 1,
            boostA: 11,
            boostB: 9
          }
        ]
      },
      concept: {
        id: "concept_customs",
        eyebrow: "Expanding Cooperation \u2022 1957",
        title: "What Is a Customs Union?",
        bodyHtml: 'Before 1957, trucks had to stop at every border and pay a <span class="vocab-chip" data-term="tariff">Tariff</span> (a border tax). In the 1957 Treaty of Rome, six nations formed a <span class="vocab-chip" data-term="customs_union">Customs Union</span>\u2014eliminating internal tariffs so trade flowed smoothly.',
        realWorldHtml: "<strong>Why It Matters:</strong> When neighbors depend on each other for everyday trade, prosperity rises together and peaceful teamwork becomes the smartest choice."
      },
      rewardDp: 4,
      rewardPeace: 14,
      signedMessage: "Customs Union sealed! Seeing the prosperity, the UK & Ireland apply to join the Community!"
    },
    {
      index: 3,
      year: 1973,
      title: "Northern Maritime Expansion",
      shortLabel: "1973 Expansion",
      advisorPrompt: "Welcome our new northern partners! Link UK & Ireland with France, Belgium & the Netherlands to connect North Sea shipping lanes.",
      requiredNations: ["uk_ireland", "france", "belgium", "netherlands"],
      unlocksOnSign: ["iberia"],
      routeColor: 6477055,
      routeStyle: "customs",
      iconKey: "icon_customs_union",
      pillars: [
        {
          id: "channel_ferries",
          title: "Channel Trade Ferries",
          subtitle: "Streamline cargo crossings between Britain, Ireland, and the continent.",
          iconKey: "icon_customs_union",
          iconPath: "assets/sprites/icon_customs_union.png",
          bonusDp: 2,
          bonusPeace: 12,
          impactNote: "Faster maritime corridors connected island economies with mainland workshops."
        },
        {
          id: "regional_fund",
          title: "Regional Development Fund",
          subtitle: "Invest in coastal ports and rural towns across Ireland and northern Europe.",
          iconKey: "icon_marshall_aid",
          iconPath: "assets/sprites/icon_marshall_aid.png",
          bonusDp: 3,
          bonusPeace: 12,
          impactNote: "Regional investment helped newer, smaller economies grow rapidly alongside older industrial hubs."
        }
      ],
      compromise: {
        title: "North Sea Trade & Quota Talks",
        description: "The UK & Ireland want smooth transition rules for their overseas trade partners, while continental founders want everyone following the same Customs Union rules.",
        sideAName: "UK & Ireland",
        sideBName: "Continental Six",
        sideAConcern: "Needs fair transition for maritime trade",
        sideBConcern: "Wants consistent shared market rules",
        baseA: 60,
        baseB: 62,
        sliderSensitivity: 25,
        tools: [
          {
            id: "regional_bridge",
            title: "Regional Development Aid",
            description: "Supports Irish & coastal infrastructure (+18% UK/IE, +10% Six).",
            costDp: 2,
            boostA: 18,
            boostB: 10
          },
          {
            id: "shared_standards",
            title: "Shared Safety Standards",
            description: "One clear rulebook for all ships (+12% UK/IE, +16% Six).",
            costDp: 2,
            boostA: 12,
            boostB: 16
          },
          {
            id: "grace_period",
            title: "Transition Grace Period",
            description: "Smoothly phases out old trade tariffs (+12% to both).",
            costDp: 1,
            boostA: 12,
            boostB: 12
          },
          {
            id: "joint_council",
            title: "Equal Voting Seat",
            description: "Guarantees every new member an equal voice (+10% to both).",
            costDp: 1,
            boostA: 10,
            boostB: 10
          }
        ]
      },
      concept: {
        id: "concept_expansion",
        eyebrow: "Growing the Table \u2022 1973",
        title: "Welcoming New Partners",
        bodyHtml: 'Peaceful trade is magnetic! In 1973, the United Kingdom, Ireland, and Denmark joined the original six. Adding new voices means negotiating new <span class="vocab-chip" data-term="compromise">Compromises</span> so both longtime members and newcomers thrive.',
        realWorldHtml: "<strong>Practical Life Skill:</strong> When a team grows bigger, updating the ground rules together keeps everyone feeling respected."
      },
      rewardDp: 4,
      rewardPeace: 12,
      signedMessage: "North Sea routes active! Spain & Portugal have transitioned to democracy and are ready to join!"
    },
    {
      index: 4,
      year: 1987,
      title: "Erasmus Educational Exchange",
      shortLabel: "1987 Erasmus",
      advisorPrompt: "Peace isn\u2019t only about steel and trade\u2014it\u2019s about people! Link Spain & Portugal, France, West Germany & Italy to launch Erasmus university exchanges.",
      requiredNations: ["iberia", "france", "germany", "italy"],
      unlocksOnSign: [],
      routeColor: 16752373,
      routeStyle: "erasmus",
      iconKey: "icon_erasmus",
      pillars: [
        {
          id: "student_scholarships",
          title: "Cross-Border Study Grants",
          subtitle: "Help students from every background afford a semester abroad.",
          iconKey: "icon_erasmus",
          iconPath: "assets/sprites/icon_erasmus.png",
          bonusDp: 3,
          bonusPeace: 14,
          impactNote: "Over 15 million students have studied abroad through Erasmus, creating lifelong friendships across former borders!"
        },
        {
          id: "shared_credits",
          title: "Mutual Degree Recognition",
          subtitle: "Ensure classes taken in Madrid, Paris, or Munich count toward graduation.",
          iconKey: "icon_erasmus",
          iconPath: "assets/sprites/icon_erasmus.png",
          bonusDp: 2,
          bonusPeace: 15,
          impactNote: "Recognizing each other\u2019s diplomas let young engineers, doctors, and teachers collaborate seamlessly."
        }
      ],
      compromise: null,
      concept: {
        id: "concept_erasmus",
        eyebrow: "Building Human Bridges \u2022 1987",
        title: "The Erasmus Student Exchange",
        bodyHtml: 'In 1987, Europe launched <span class="vocab-chip" data-term="erasmus">Erasmus</span>\u2014allowing university students to study in partner countries without extra tuition.<br/><br/>Why did diplomats invest in students? Because young people who study, eat, and make friends across borders grow up seeing neighbors as partners, not strangers.',
        realWorldHtml: "<strong>Real-World Connection:</strong> Cultural exchange turns treaties on paper into real human friendships that last for generations."
      },
      rewardDp: 4,
      rewardPeace: 14,
      signedMessage: "Erasmus exchange corridors are glowing! Millions of students now study freely across Europe!"
    },
    {
      index: 5,
      year: 1993,
      title: "The Single Market & Unity",
      shortLabel: "1993 Single Market",
      advisorPrompt: "Final Grand Treaty! Link France, West Germany, UK & Ireland, Italy & Spain/Portugal to seal the Single Market and complete Europe\u2019s peace blueprint!",
      requiredNations: ["france", "germany", "uk_ireland", "italy", "iberia"],
      unlocksOnSign: [],
      routeColor: 16767357,
      routeStyle: "unity",
      iconKey: "icon_customs_union",
      pillars: [
        {
          id: "open_standards",
          title: "Shared Safety & Green Standards",
          subtitle: "One trusted standard for clean energy, safe toys, and fair workplaces.",
          iconKey: "icon_customs_union",
          iconPath: "assets/sprites/icon_customs_union.png",
          bonusDp: 2,
          bonusPeace: 18,
          impactNote: "Shared safety standards protected consumers everywhere while letting small workshops sell across the entire continent."
        },
        {
          id: "cohesion_bridge",
          title: "Continental Cohesion Pact",
          subtitle: "Pair open borders with investments in high-speed rail and schools.",
          iconKey: "icon_erasmus",
          iconPath: "assets/sprites/icon_erasmus.png",
          bonusDp: 2,
          bonusPeace: 18,
          impactNote: "High-speed trains and open borders let citizens travel, work, and learn across Europe as one peaceful community."
        }
      ],
      compromise: {
        title: "Grand Single Market Accord",
        description: "To open borders completely, industrial hubs want strict uniform standards while growing southern & northern regions want cohesion funding so nobody is left behind.",
        sideAName: "Industrial Core (FR / DE / Benelux)",
        sideBName: "Growing Regions (IT / ES / PT / IE)",
        sideAConcern: "Needs unified market & safety rules",
        sideBConcern: "Needs infrastructure & education support",
        baseA: 58,
        baseB: 58,
        sliderSensitivity: 22,
        tools: [
          {
            id: "cohesion_fund",
            title: "European Cohesion Fund",
            description: "Builds rails, schools & clean power (+14% Core, +20% Regions).",
            costDp: 2,
            boostA: 14,
            boostB: 20
          },
          {
            id: "single_passport",
            title: "Freedom of Movement Charter",
            description: "Lets citizens study and work freely (+18% to both).",
            costDp: 2,
            boostA: 18,
            boostB: 18
          },
          {
            id: "consumer_shield",
            title: "Shared Consumer Safety Seal",
            description: "Protects families in every nation (+16% Core, +12% Regions).",
            costDp: 2,
            boostA: 16,
            boostB: 12
          },
          {
            id: "parliament_voice",
            title: "Elected Citizens\u2019 Voice",
            description: "Strengthens democratic oversight (+11% to both).",
            costDp: 1,
            boostA: 11,
            boostB: 11
          }
        ]
      },
      concept: {
        id: "concept_single_market",
        eyebrow: "Grand Finale \u2022 1993",
        title: "From Rivals to a Single Market",
        bodyHtml: 'In 1993, the <span class="vocab-chip" data-term="single_market">Single Market</span> and European Union brought together over 40 years of patient treaties\u2014uniting coal & steel oversight, zero-tariff trade, regional support, and Erasmus exchange into one peaceful blueprint.',
        realWorldHtml: "<strong>Big Takeaway:</strong> Lasting peace isn\u2019t built overnight\u2014it is designed brick by brick through shared rules, fair compromise, and human connection."
      },
      rewardDp: 5,
      rewardPeace: 20,
      signedMessage: "The Single Market is sealed! Historic rivals have become lasting partners in peace!"
    }
  ];

  // src/gameState.ts
  var GameState = class extends eventemitter3_default {
    screen = "title";
    chapterIndex = 0;
    step = "select_nations";
    peaceStability = 18;
    diplomaticPoints = 3;
    score = 0;
    unlockedNations = /* @__PURE__ */ new Set(["france", "germany"]);
    linkedNations = /* @__PURE__ */ new Set();
    selectedPillarId = null;
    signedRoutes = [];
    signedChapters = /* @__PURE__ */ new Set();
    // Compromise Table state
    compromiseOpenFlag = false;
    compromiseSlider = 50;
    usedCompromiseTools = /* @__PURE__ */ new Set();
    compromiseResolved = false;
    // Concept Wizard tracking
    seenConcepts = /* @__PURE__ */ new Set();
    activeConcept = null;
    // Stamping animation timer
    stampTimer = 0;
    get currentChapter() {
      return CAMPAIGN_CHAPTERS[Math.min(this.chapterIndex, CAMPAIGN_CHAPTERS.length - 1)];
    }
    get year() {
      return this.currentChapter.year;
    }
    get isFrancoGermanRivalryActive() {
      return !this.signedChapters.has(1);
    }
    reset(startPlaying = false) {
      this.screen = startPlaying ? "playing" : "title";
      this.chapterIndex = 0;
      this.step = "select_nations";
      this.peaceStability = 18;
      this.diplomaticPoints = 3;
      this.score = 0;
      this.unlockedNations = /* @__PURE__ */ new Set(["france", "germany"]);
      this.linkedNations = /* @__PURE__ */ new Set();
      this.selectedPillarId = null;
      this.signedRoutes = [];
      this.signedChapters = /* @__PURE__ */ new Set();
      this.compromiseOpenFlag = false;
      this.compromiseSlider = 50;
      this.usedCompromiseTools = /* @__PURE__ */ new Set();
      this.compromiseResolved = false;
      this.seenConcepts = /* @__PURE__ */ new Set();
      this.activeConcept = null;
      this.stampTimer = 0;
      this.emit("change");
      if (startPlaying) {
        this.triggerChapterConcept();
      }
    }
    startGame() {
      if (this.screen === "playing") return;
      this.reset(true);
    }
    triggerChapterConcept(force = false) {
      const concept = this.currentChapter.concept;
      if (!force && this.seenConcepts.has(concept.id)) return;
      this.seenConcepts.add(concept.id);
      this.activeConcept = concept;
      this.emit("conceptOpen", concept);
      this.emit("change");
    }
    closeConcept() {
      this.activeConcept = null;
      this.emit("change");
    }
    toggleNationLink(id) {
      if (this.screen !== "playing" || this.step === "stamping") return false;
      if (!this.unlockedNations.has(id)) {
        this.emit("toast", "Sign earlier treaties to unlock this partner nation!");
        return false;
      }
      const chapter = this.currentChapter;
      if (!chapter.requiredNations.includes(id)) {
        this.emit("toast", "Look for the pulsing gold nations needed for this treaty.");
        return false;
      }
      if (this.linkedNations.has(id)) {
        return false;
      }
      this.linkedNations.add(id);
      this.score += 50;
      const allLinked = chapter.requiredNations.every((req) => this.linkedNations.has(req));
      if (allLinked && this.step === "select_nations") {
        this.step = "choose_pillar";
        this.emit("toast", "All partner nations linked! Now choose a treaty plan.");
      }
      this.emit("change");
      return true;
    }
    selectPillar(pillarId) {
      if (this.screen !== "playing" || this.step === "stamping") return false;
      const chapter = this.currentChapter;
      const pillar = chapter.pillars.find((p) => p.id === pillarId);
      if (!pillar) return false;
      const allLinked = chapter.requiredNations.every((req) => this.linkedNations.has(req));
      if (!allLinked) {
        this.emit("toast", "First tap all glowing gold nations on the map!");
        return false;
      }
      this.selectedPillarId = pillarId;
      this.score += 75;
      if (chapter.compromise && !this.compromiseResolved) {
        this.step = "compromise";
        this.compromiseSlider = 50;
        this.usedCompromiseTools = /* @__PURE__ */ new Set();
        this.openCompromiseTable();
      } else {
        this.step = "ready_to_stamp";
      }
      this.emit("change");
      return true;
    }
    openCompromiseTable() {
      const scenario = this.currentChapter.compromise;
      if (!scenario) return;
      this.compromiseOpenFlag = true;
      this.emit("compromiseOpen", scenario);
      this.emit("change");
    }
    closeCompromiseTable() {
      this.compromiseOpenFlag = false;
      this.emit("change");
    }
    setCompromiseSlider(value) {
      this.compromiseSlider = Math.max(0, Math.min(100, Math.round(value)));
      this.emit("change");
    }
    getCompromiseScores() {
      const scenario = this.currentChapter.compromise;
      if (!scenario) return { scoreA: 100, scoreB: 100, canAgree: true };
      const delta = (this.compromiseSlider - 50) / 50;
      let scoreA = scenario.baseA - delta * scenario.sliderSensitivity;
      let scoreB = scenario.baseB + delta * scenario.sliderSensitivity;
      for (const tool of scenario.tools) {
        if (this.usedCompromiseTools.has(tool.id)) {
          scoreA += tool.boostA;
          scoreB += tool.boostB;
        }
      }
      scoreA = Math.max(0, Math.min(100, Math.round(scoreA)));
      scoreB = Math.max(0, Math.min(100, Math.round(scoreB)));
      return {
        scoreA,
        scoreB,
        canAgree: scoreA >= 75 && scoreB >= 75
      };
    }
    applyCompromiseTool(toolId) {
      const scenario = this.currentChapter.compromise;
      if (!scenario) return false;
      const tool = scenario.tools.find((t) => t.id === toolId);
      if (!tool || this.usedCompromiseTools.has(toolId)) return false;
      if (this.diplomaticPoints < tool.costDp) {
        this.emit("toast", "Not enough Diplomatic Points for that option.");
        return false;
      }
      this.diplomaticPoints -= tool.costDp;
      this.usedCompromiseTools.add(toolId);
      this.score += 100;
      this.emit("change");
      return true;
    }
    confirmCompromise() {
      const { canAgree } = this.getCompromiseScores();
      if (!canAgree) return false;
      this.compromiseResolved = true;
      this.compromiseOpenFlag = false;
      this.step = "ready_to_stamp";
      this.score += 150;
      this.emit("toast", "Compromise reached! Ready to stamp the wax seal!");
      this.emit("change");
      return true;
    }
    beginStampTreaty() {
      if (this.screen !== "playing" || this.step !== "ready_to_stamp") return false;
      this.step = "stamping";
      this.stampTimer = 1.45;
      this.emit("stampStart", this.currentChapter);
      this.emit("change");
      return true;
    }
    stepSimulation(dtSeconds) {
      if (this.step === "stamping" && this.stampTimer > 0) {
        this.stampTimer -= dtSeconds;
        if (this.stampTimer <= 0) {
          this.completeTreatySigning();
        }
      }
    }
    completeTreatySigning() {
      if (this.step !== "stamping") return;
      const chapter = this.currentChapter;
      const pillar = chapter.pillars.find((p) => p.id === this.selectedPillarId) ?? chapter.pillars[0];
      this.signedChapters.add(chapter.index);
      const req = chapter.requiredNations;
      for (let i = 0; i < req.length - 1; i++) {
        this.signedRoutes.push({
          from: req[i],
          to: req[i + 1],
          color: chapter.routeColor,
          chapterIndex: chapter.index,
          iconKey: pillar.iconKey
        });
      }
      if (req.length >= 3) {
        this.signedRoutes.push({
          from: req[req.length - 1],
          to: req[0],
          color: chapter.routeColor,
          chapterIndex: chapter.index,
          iconKey: pillar.iconKey
        });
      }
      for (const nationId of chapter.unlocksOnSign) {
        this.unlockedNations.add(nationId);
      }
      this.diplomaticPoints += chapter.rewardDp + pillar.bonusDp;
      this.peaceStability = Math.min(100, this.peaceStability + Math.round((chapter.rewardPeace + pillar.bonusPeace) * 0.55));
      this.score += 300 + pillar.bonusPeace * 10;
      this.emit("treatySigned", chapter);
      this.emit("toast", chapter.signedMessage);
      if (this.chapterIndex + 1 >= CAMPAIGN_CHAPTERS.length) {
        this.peaceStability = 100;
        this.screen = "gameover";
        this.step = "ready_to_stamp";
        this.emit("change");
      } else {
        this.chapterIndex += 1;
        this.step = "select_nations";
        this.linkedNations = /* @__PURE__ */ new Set();
        this.selectedPillarId = null;
        this.compromiseResolved = false;
        this.usedCompromiseTools = /* @__PURE__ */ new Set();
        this.compromiseSlider = 50;
        this.emit("change");
        this.triggerChapterConcept();
      }
    }
  };
  var gameState = new GameState();

  // src/scenes/TableScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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
  var DiplomaticAudio = class {
    manager;
    loadingPromise = null;
    ready = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "coal_steel_unity_mute",
        defaultSfxMinGapMs: 35
      });
    }
    async initAndUnlock() {
      try {
        await this.manager.unlock();
        if (!this.loadingPromise) {
          this.loadingPromise = this.manager.load({
            bgm: "assets/audio/diplomatic_bgm.mp3",
            stamp: "assets/audio/sfx_stamp.wav",
            paper: "assets/audio/sfx_paper.wav",
            click: "assets/audio/sfx_click.wav",
            link: "assets/audio/sfx_link.wav",
            chime: "assets/audio/sfx_chime.wav",
            spend: "assets/audio/sfx_spend.wav",
            clash: "assets/audio/sfx_clash.wav"
          }).then(() => {
            this.ready = true;
          }).catch(() => {
            this.ready = false;
          });
        }
        await this.loadingPromise;
        if (this.ready && !this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      } catch {
      }
    }
    playSfx(key, rate = 1) {
      if (!this.ready) return;
      try {
        this.manager.playSfx(key, { rate, jitter: 0.04 });
      } catch {
      }
    }
    toggleMute() {
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var sound = new DiplomaticAudio();

  // src/scenes/TableScene.ts
  var TableScene = class extends import_phaser.default.Scene {
    mapImage;
    routeGraphics;
    rivalryGraphics;
    stampLayer;
    emblemLayer;
    nationVisuals = /* @__PURE__ */ new Map();
    routeBeads = [];
    placedEmblems = [];
    mapBounds = { x: 0, y: 0, w: 1280, h: 640 };
    elapsed = 0;
    onStateChangeBound;
    onStampStartBound;
    onTreatySignedBound;
    onResizeBound;
    constructor() {
      super({ key: "TableScene" });
    }
    preload() {
      this.load.image("diplomatic_table", "assets/backgrounds/diplomatic_table.png");
      this.load.image("wax_seal", "assets/sprites/wax_seal.png");
      this.load.image("icon_coal_steel", "assets/sprites/icon_coal_steel.png");
      this.load.image("icon_marshall_aid", "assets/sprites/icon_marshall_aid.png");
      this.load.image("icon_customs_union", "assets/sprites/icon_customs_union.png");
      this.load.image("icon_erasmus", "assets/sprites/icon_erasmus.png");
    }
    create() {
      this.nationVisuals.clear();
      this.routeBeads = [];
      this.placedEmblems = [];
      this.elapsed = 0;
      this.mapImage = this.add.image(0, 0, "diplomatic_table").setOrigin(0.5, 0.5);
      this.routeGraphics = this.add.graphics().setDepth(10);
      this.rivalryGraphics = this.add.graphics().setDepth(11);
      this.emblemLayer = this.add.container(0, 0).setDepth(15);
      for (const id of NATION_ORDER) {
        this.createNationNode(id);
      }
      this.stampLayer = this.add.container(0, 0).setDepth(40);
      this.onStateChangeBound = () => this.syncVisuals();
      this.onStampStartBound = (chapter) => this.playWaxSealStamp(chapter);
      this.onTreatySignedBound = () => this.rebuildRouteBeadsAndEmblems();
      this.onResizeBound = () => this.layoutScene();
      gameState.on("change", this.onStateChangeBound);
      gameState.on("stampStart", this.onStampStartBound);
      gameState.on("treatySigned", this.onTreatySignedBound);
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        gameState.off("change", this.onStateChangeBound);
        gameState.off("stampStart", this.onStampStartBound);
        gameState.off("treatySigned", this.onTreatySignedBound);
        this.scale.off("resize", this.onResizeBound);
      });
      this.layoutScene();
      this.syncVisuals();
    }
    createNationNode(id) {
      const def = NATIONS[id];
      const container = this.add.container(0, 0).setDepth(20);
      const pulseRing = this.add.circle(0, 0, 28, 16767357, 0).setStrokeStyle(3, 16767357, 0.9);
      const outerRing = this.add.circle(0, 0, 22, 730442, 0.95).setStrokeStyle(3, 15382868, 1);
      const coreCircle = this.add.circle(0, 0, 14, 1857443, 1);
      const checkText = this.add.text(0, 0, "\u2605", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#ffd97d",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const labelBg = this.add.graphics();
      const labelText = this.add.text(0, 31, def.shortName, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#f8f1dc",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const padX = 8;
      const padY = 3;
      const lw = labelText.width + padX * 2;
      const lh = labelText.height + padY * 2;
      labelBg.fillStyle(597306, 0.9);
      labelBg.lineStyle(1.5, 15382868, 0.85);
      labelBg.fillRoundedRect(-lw / 2, 31 - lh / 2, lw, lh, 6);
      labelBg.strokeRoundedRect(-lw / 2, 31 - lh / 2, lw, lh, 6);
      container.add([pulseRing, outerRing, coreCircle, checkText, labelBg, labelText]);
      container.setSize(64, 64);
      container.setInteractive(new import_phaser.default.Geom.Circle(32, 32, 34), import_phaser.default.Geom.Circle.Contains);
      if (container.input) {
        container.input.cursor = "pointer";
      }
      container.on("pointerdown", () => {
        void sound.initAndUnlock();
        const linked = gameState.toggleNationLink(id);
        if (linked) {
          sound.playSfx("link");
          this.tweens.add({
            targets: container,
            scaleX: 1.24,
            scaleY: 1.24,
            duration: 130,
            yoyo: true,
            ease: "Back.easeOut"
          });
          this.spawnGoldBurst(container.x, container.y, 10, 16767357);
        } else {
          sound.playSfx("click");
        }
      });
      this.nationVisuals.set(id, {
        id,
        container,
        outerRing,
        pulseRing,
        coreCircle,
        checkText,
        labelBg,
        labelText
      });
    }
    getMapScreenPoint(u, v) {
      return {
        x: this.mapBounds.x + u * this.mapBounds.w,
        y: this.mapBounds.y + v * this.mapBounds.h
      };
    }
    layoutScene() {
      const vw = this.scale.width;
      const vh = this.scale.height;
      const isPortrait = vh > vw && vw <= 820;
      const topMargin = isPortrait ? 116 : 62;
      const rightReserve = isPortrait ? 0 : Math.min(378, Math.max(296, vw * 0.34));
      const bottomReserve = isPortrait ? vh * 0.4 : 16;
      const availW = Math.max(260, vw - rightReserve);
      const availH = Math.max(220, vh - topMargin - bottomReserve);
      const imgW = 2048;
      const imgH = 1024;
      const focusSpanU = isPortrait ? 0.38 : 0.44;
      const focusSpanV = isPortrait ? 0.62 : 0.68;
      const scaleX = availW / (imgW * focusSpanU);
      const scaleY = availH / (imgH * focusSpanV);
      const coverScale = isPortrait ? Math.max(vw / imgW, availH / imgH) : Math.max(vw / imgW, vh / imgH);
      const targetScale = Math.max(coverScale, Math.min(scaleX, scaleY) * 0.94);
      const displayW = imgW * targetScale;
      const displayH = imgH * targetScale;
      const focusCenterX = availW * 0.5;
      const focusCenterY = topMargin + availH * 0.5;
      let mapLeft = focusCenterX - 0.49 * displayW;
      let mapTop = focusCenterY - 0.53 * displayH;
      mapLeft = Math.min(0, Math.max(vw - displayW, mapLeft));
      if (!isPortrait) {
        mapTop = Math.min(0, Math.max(vh - displayH, mapTop));
      }
      this.mapBounds = { x: mapLeft, y: mapTop, w: displayW, h: displayH };
      this.mapImage.setPosition(mapLeft + displayW / 2, mapTop + displayH / 2);
      this.mapImage.setDisplaySize(displayW, displayH);
      const nodeScale = isPortrait ? import_phaser.default.Math.Clamp(vw / 470, 0.72, 0.9) : import_phaser.default.Math.Clamp(Math.min(vw, vh) / 760, 0.78, 1.08);
      for (const [id, vis] of this.nationVisuals) {
        const def = NATIONS[id];
        const pt = this.getMapScreenPoint(def.u, def.v);
        vis.container.setPosition(pt.x, pt.y);
        vis.container.setScale(nodeScale);
      }
      this.rebuildRouteBeadsAndEmblems();
      this.drawRoutes();
    }
    syncVisuals() {
      const chapter = gameState.currentChapter;
      const isPlaying = gameState.screen === "playing";
      for (const [id, vis] of this.nationVisuals) {
        const unlocked = gameState.unlockedNations.has(id);
        const required = isPlaying && chapter.requiredNations.includes(id);
        const linked = gameState.linkedNations.has(id);
        if (!unlocked) {
          vis.container.setAlpha(0.56);
          vis.outerRing.setFillStyle(662584, 0.88);
          vis.outerRing.setStrokeStyle(2, 5882879, 0.55);
          vis.coreCircle.setFillStyle(1456483, 0.88);
          vis.checkText.setText("\u25C7").setColor("#7ccaff").setFontSize("14px");
          vis.pulseRing.setVisible(false);
        } else if (linked) {
          vis.container.setAlpha(1);
          vis.outerRing.setFillStyle(1395512, 0.96);
          vis.outerRing.setStrokeStyle(3.5, 3924891, 1);
          vis.coreCircle.setFillStyle(3061874, 1);
          vis.checkText.setText("\u2713").setColor("#072414").setFontSize("16px");
          vis.pulseRing.setVisible(false);
        } else if (required && gameState.step === "select_nations") {
          vis.container.setAlpha(1);
          vis.outerRing.setFillStyle(1326197, 0.96);
          vis.outerRing.setStrokeStyle(3.5, 16767357, 1);
          vis.coreCircle.setFillStyle(15382868, 1);
          vis.checkText.setText("+").setColor("#0b254a").setFontSize("18px");
          vis.pulseRing.setVisible(true);
        } else {
          vis.container.setAlpha(0.92);
          vis.outerRing.setFillStyle(730442, 0.95);
          vis.outerRing.setStrokeStyle(2.5, 15382868, 0.85);
          vis.coreCircle.setFillStyle(1857443, 1);
          vis.checkText.setText("\u2605").setColor("#ffd97d").setFontSize("14px");
          vis.pulseRing.setVisible(false);
        }
      }
      this.drawRoutes();
    }
    rebuildRouteBeadsAndEmblems() {
      for (const bead of this.routeBeads) {
        bead.dot.destroy();
      }
      this.routeBeads = [];
      for (const img of this.placedEmblems) {
        img.destroy();
      }
      this.placedEmblems = [];
      const seenChapterEmblem = /* @__PURE__ */ new Set();
      for (const route of gameState.signedRoutes) {
        const dot = this.add.circle(0, 0, 5.5, route.color, 1).setStrokeStyle(1.5, 16777215, 0.9).setDepth(14);
        this.routeBeads.push({
          from: route.from,
          to: route.to,
          color: route.color,
          progress: Math.random(),
          speed: 0.22 + Math.random() * 0.08,
          dot
        });
        if (!seenChapterEmblem.has(route.chapterIndex)) {
          seenChapterEmblem.add(route.chapterIndex);
          const a = this.getMapScreenPoint(NATIONS[route.from].u, NATIONS[route.from].v);
          const b = this.getMapScreenPoint(NATIONS[route.to].u, NATIONS[route.to].v);
          const mid = this.getCurveMidpoint(a, b);
          const emblem = this.add.image(mid.x, mid.y, route.iconKey).setDisplaySize(34, 34).setAlpha(0.95);
          this.emblemLayer.add(emblem);
          this.placedEmblems.push(emblem);
        }
      }
    }
    getCurveMidpoint(a, b) {
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const curveOffset = Math.min(34, len * 0.16);
      return {
        x: mx - dy / len * curveOffset,
        y: my + dx / len * curveOffset
      };
    }
    sampleQuadBezier(a, ctrl, b, t) {
      const inv = 1 - t;
      return {
        x: inv * inv * a.x + 2 * inv * t * ctrl.x + t * t * b.x,
        y: inv * inv * a.y + 2 * inv * t * ctrl.y + t * t * b.y
      };
    }
    drawRoutes() {
      this.routeGraphics.clear();
      this.rivalryGraphics.clear();
      for (const route of gameState.signedRoutes) {
        const a = this.getMapScreenPoint(NATIONS[route.from].u, NATIONS[route.from].v);
        const b = this.getMapScreenPoint(NATIONS[route.to].u, NATIONS[route.to].v);
        const ctrl = this.getCurveMidpoint(a, b);
        this.routeGraphics.lineStyle(8, route.color, 0.22);
        this.strokeQuad(this.routeGraphics, a, ctrl, b);
        this.routeGraphics.lineStyle(3, route.color, 0.92);
        this.strokeQuad(this.routeGraphics, a, ctrl, b);
      }
      if (gameState.screen === "playing" && gameState.linkedNations.size >= 2) {
        const linkedArr = Array.from(gameState.linkedNations);
        for (let i = 0; i < linkedArr.length - 1; i++) {
          const a = this.getMapScreenPoint(NATIONS[linkedArr[i]].u, NATIONS[linkedArr[i]].v);
          const b = this.getMapScreenPoint(NATIONS[linkedArr[i + 1]].u, NATIONS[linkedArr[i + 1]].v);
          const ctrl = this.getCurveMidpoint(a, b);
          this.routeGraphics.lineStyle(3.5, 16767357, 0.85);
          this.strokeQuad(this.routeGraphics, a, ctrl, b);
        }
      }
      if (gameState.isFrancoGermanRivalryActive) {
        const fr = this.getMapScreenPoint(NATIONS.france.u, NATIONS.france.v);
        const de = this.getMapScreenPoint(NATIONS.germany.u, NATIONS.germany.v);
        const alpha = 0.55 + 0.35 * Math.sin(this.elapsed * 4.2);
        this.rivalryGraphics.lineStyle(3, 16739179, alpha);
        const steps = 10;
        for (let i = 0; i < steps; i += 2) {
          const t0 = i / steps;
          const t1 = Math.min(1, (i + 1) / steps);
          this.rivalryGraphics.beginPath();
          this.rivalryGraphics.moveTo(import_phaser.default.Math.Linear(fr.x, de.x, t0), import_phaser.default.Math.Linear(fr.y, de.y, t0));
          this.rivalryGraphics.lineTo(import_phaser.default.Math.Linear(fr.x, de.x, t1), import_phaser.default.Math.Linear(fr.y, de.y, t1));
          this.rivalryGraphics.strokePath();
        }
      }
    }
    strokeQuad(g, a, ctrl, b) {
      const segs = 18;
      g.beginPath();
      g.moveTo(a.x, a.y);
      for (let i = 1; i <= segs; i++) {
        const p = this.sampleQuadBezier(a, ctrl, b, i / segs);
        g.lineTo(p.x, p.y);
      }
      g.strokePath();
    }
    playWaxSealStamp(chapter) {
      this.stampLayer.removeAll(true);
      const vw = this.scale.width;
      const vh = this.scale.height;
      const isPortrait = vh > vw && vw <= 820;
      const cx = isPortrait ? vw * 0.5 : (vw - Math.min(378, vw * 0.34)) * 0.5;
      const cy = isPortrait ? vh * 0.32 : vh * 0.5;
      const card = this.add.rectangle(cx, cy, 326, 206, 16314844, 0.97).setStrokeStyle(3, 13211187, 1).setScale(0.75).setAlpha(0);
      const title = this.add.text(cx, cy - 64, `${chapter.year} TREATY SEALED`, {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "20px",
        color: "#122642"
      }).setOrigin(0.5).setAlpha(0);
      const sub = this.add.text(cx, cy - 36, chapter.title, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#1c57a3",
        fontStyle: "bold"
      }).setOrigin(0.5).setAlpha(0);
      const seal = this.add.image(cx, cy + 32, "wax_seal").setDisplaySize(96, 96).setScale(2.3).setAlpha(0);
      this.stampLayer.add([card, title, sub, seal]);
      sound.playSfx("paper");
      this.tweens.add({
        targets: [card, title, sub],
        alpha: 1,
        scaleX: 1,
        scaleY: 1,
        duration: 240,
        ease: "Back.easeOut"
      });
      this.time.delayedCall(220, () => {
        seal.setAlpha(1);
        this.tweens.add({
          targets: seal,
          scaleX: 0.38,
          scaleY: 0.38,
          duration: 180,
          ease: "Cubic.easeIn",
          onComplete: () => {
            sound.playSfx("stamp");
            this.cameras.main.shake(190, 6e-3);
            this.spawnGoldBurst(cx, cy + 36, 22, 16767357);
            this.spawnShockwave(cx, cy + 36);
            this.tweens.add({
              targets: seal,
              scaleX: 0.44,
              scaleY: 0.44,
              duration: 140,
              yoyo: true,
              ease: "Quad.easeOut"
            });
            this.time.delayedCall(240, () => {
              sound.playSfx("chime");
            });
          }
        });
      });
      this.time.delayedCall(1220, () => {
        this.tweens.add({
          targets: [card, title, sub, seal],
          alpha: 0,
          y: "-=18",
          duration: 220,
          ease: "Quad.easeIn",
          onComplete: () => {
            this.stampLayer.removeAll(true);
          }
        });
      });
    }
    spawnShockwave(x, y) {
      const ring = this.add.circle(x, y, 22, 16767357, 0).setStrokeStyle(4, 16767357, 0.95).setDepth(42);
      this.tweens.add({
        targets: ring,
        radius: 120,
        alpha: 0,
        duration: 460,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    spawnGoldBurst(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.3;
        const dist = 36 + Math.random() * 76;
        const p = this.add.circle(x, y, 3 + Math.random() * 3.5, color, 1).setDepth(45);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.2,
          duration: 420 + Math.random() * 240,
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      gameState.stepSimulation(dt);
      const pulseScale = 1 + 0.22 * Math.sin(this.elapsed * 4.5);
      const pulseAlpha = 0.45 + 0.45 * Math.sin(this.elapsed * 4.5);
      for (const vis of this.nationVisuals.values()) {
        if (vis.pulseRing.visible) {
          vis.pulseRing.setScale(pulseScale);
          vis.pulseRing.setAlpha(pulseAlpha);
        }
      }
      for (const bead of this.routeBeads) {
        bead.progress = (bead.progress + bead.speed * dt) % 1;
        const a = this.getMapScreenPoint(NATIONS[bead.from].u, NATIONS[bead.from].v);
        const b = this.getMapScreenPoint(NATIONS[bead.to].u, NATIONS[bead.to].v);
        const ctrl = this.getCurveMidpoint(a, b);
        const pos = this.sampleQuadBezier(a, ctrl, b, bead.progress);
        bead.dot.setPosition(pos.x, pos.y);
      }
      if (gameState.isFrancoGermanRivalryActive) {
        this.drawRoutes();
      }
    }
  };

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    titleOverlay;
    topHud;
    plannerPanel;
    mapBanner;
    mapBannerText;
    hudYear;
    hudPeaceBar;
    hudPeaceText;
    hudDp;
    hudPartners;
    btnMute;
    plannerEra;
    plannerTitle;
    plannerBody;
    plannerFooter;
    conceptModal;
    conceptEyebrow;
    conceptTitle;
    conceptBody;
    conceptRealWorld;
    compromiseModal;
    compromiseTitle;
    compromiseDesc;
    compromiseBars;
    compromiseSlider;
    sliderLeftLabel;
    sliderRightLabel;
    compromiseDpBadge;
    compromiseTools;
    btnCompromiseConfirm;
    glossaryModal;
    glossaryList;
    victoryModal;
    victorySummary;
    victoryStats;
    toastEl;
    toastTimeout = null;
    constructor() {
      this.titleOverlay = document.getElementById("title-overlay");
      this.topHud = document.getElementById("top-hud");
      this.plannerPanel = document.getElementById("planner-panel");
      this.mapBanner = document.getElementById("map-banner");
      this.mapBannerText = document.getElementById("map-banner-text");
      this.hudYear = document.getElementById("hud-year");
      this.hudPeaceBar = document.getElementById("hud-peace-bar");
      this.hudPeaceText = document.getElementById("hud-peace-text");
      this.hudDp = document.getElementById("hud-dp");
      this.hudPartners = document.getElementById("hud-partners");
      this.btnMute = document.getElementById("btn-mute");
      this.plannerEra = document.getElementById("planner-era");
      this.plannerTitle = document.getElementById("planner-title");
      this.plannerBody = document.getElementById("planner-body");
      this.plannerFooter = document.getElementById("planner-footer");
      this.conceptModal = document.getElementById("concept-modal");
      this.conceptEyebrow = document.getElementById("concept-eyebrow");
      this.conceptTitle = document.getElementById("concept-title");
      this.conceptBody = document.getElementById("concept-body");
      this.conceptRealWorld = document.getElementById("concept-realworld");
      this.compromiseModal = document.getElementById("compromise-modal");
      this.compromiseTitle = document.getElementById("compromise-title");
      this.compromiseDesc = document.getElementById("compromise-desc");
      this.compromiseBars = document.getElementById("compromise-bars");
      this.compromiseSlider = document.getElementById("compromise-slider");
      this.sliderLeftLabel = document.getElementById("slider-left-label");
      this.sliderRightLabel = document.getElementById("slider-right-label");
      this.compromiseDpBadge = document.getElementById("compromise-dp-badge");
      this.compromiseTools = document.getElementById("compromise-tools");
      this.btnCompromiseConfirm = document.getElementById("btn-compromise-confirm");
      this.glossaryModal = document.getElementById("glossary-modal");
      this.glossaryList = document.getElementById("glossary-list");
      this.victoryModal = document.getElementById("victory-modal");
      this.victorySummary = document.getElementById("victory-summary");
      this.victoryStats = document.getElementById("victory-stats");
      this.toastEl = document.getElementById("toast");
      this.bindControls();
      this.renderGlossary();
      gameState.on("change", () => this.render());
      gameState.on("conceptOpen", (concept) => this.showConcept(concept));
      gameState.on("compromiseOpen", (scenario) => this.showCompromise(scenario));
      gameState.on("toast", (msg) => this.showToast(msg));
      this.render();
    }
    bindControls() {
      const startBtn = document.getElementById("btn-start-game");
      startBtn.addEventListener("click", () => {
        void sound.initAndUnlock();
        sound.playSfx("click");
        gameState.startGame();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          void sound.initAndUnlock();
          sound.playSfx("click");
          gameState.startGame();
        }
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        void sound.initAndUnlock();
        sound.playSfx("paper");
        this.glossaryModal.classList.remove("hidden");
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        sound.playSfx("click");
        this.glossaryModal.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        void sound.initAndUnlock();
        const muted = sound.toggleMute();
        this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      });
      document.getElementById("btn-concept-help").addEventListener("click", () => {
        sound.playSfx("paper");
        gameState.triggerChapterConcept(true);
      });
      document.getElementById("btn-concept-close").addEventListener("click", () => {
        sound.playSfx("click");
        this.conceptModal.classList.add("hidden");
        gameState.closeConcept();
      });
      this.conceptBody.addEventListener("click", (e) => {
        const target = e.target;
        if (target.classList.contains("vocab-chip")) {
          sound.playSfx("paper");
          this.glossaryModal.classList.remove("hidden");
        }
      });
      this.compromiseSlider.addEventListener("input", () => {
        gameState.setCompromiseSlider(Number(this.compromiseSlider.value));
      });
      document.getElementById("btn-compromise-cancel").addEventListener("click", () => {
        sound.playSfx("click");
        this.compromiseModal.classList.add("hidden");
        gameState.closeCompromiseTable();
      });
      this.btnCompromiseConfirm.addEventListener("click", () => {
        if (gameState.confirmCompromise()) {
          sound.playSfx("chime", 1.1);
          this.compromiseModal.classList.add("hidden");
        }
      });
      document.getElementById("btn-play-again").addEventListener("click", () => {
        sound.playSfx("click");
        this.victoryModal.classList.add("hidden");
        gameState.reset(true);
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (!this.glossaryModal.classList.contains("hidden")) {
            this.glossaryModal.classList.add("hidden");
          } else if (!this.conceptModal.classList.contains("hidden")) {
            this.conceptModal.classList.add("hidden");
            gameState.closeConcept();
          }
        } else if (e.key === "Enter" || e.key === " ") {
          if (gameState.screen === "title") {
            e.preventDefault();
            void sound.initAndUnlock();
            sound.playSfx("click");
            gameState.startGame();
          } else if (!this.conceptModal.classList.contains("hidden")) {
            e.preventDefault();
            sound.playSfx("click");
            this.conceptModal.classList.add("hidden");
            gameState.closeConcept();
          }
        }
      });
    }
    showConcept(concept) {
      this.toastEl.classList.remove("show");
      this.conceptEyebrow.textContent = concept.eyebrow;
      this.conceptTitle.textContent = concept.title;
      this.conceptBody.innerHTML = concept.bodyHtml;
      this.conceptRealWorld.innerHTML = concept.realWorldHtml;
      this.conceptModal.classList.remove("hidden");
      sound.playSfx("paper");
    }
    showCompromise(scenario) {
      this.toastEl.classList.remove("show");
      this.compromiseTitle.textContent = scenario.title;
      this.compromiseDesc.textContent = scenario.description;
      this.sliderLeftLabel.textContent = `Favor ${scenario.sideAName}`;
      this.sliderRightLabel.textContent = `Favor ${scenario.sideBName}`;
      this.compromiseSlider.value = String(gameState.compromiseSlider);
      this.compromiseModal.classList.remove("hidden");
      sound.playSfx("clash");
      this.renderCompromiseBody();
    }
    renderCompromiseBody() {
      const scenario = gameState.currentChapter.compromise;
      if (!scenario) return;
      const { scoreA, scoreB, canAgree } = gameState.getCompromiseScores();
      this.compromiseDpBadge.textContent = `Available: ${gameState.diplomaticPoints} DP`;
      const colorFor = (v) => v >= 75 ? "#2eb872" : v >= 58 ? "#eab954" : "#df454d";
      this.compromiseBars.innerHTML = `
      <div class="nation-bar-row">
        <div class="nation-bar-head">
          <span><strong>${scenario.sideAName}</strong> \u2014 <span style="color:#b8d7ff">${scenario.sideAConcern}</span></span>
          <strong style="color:${colorFor(scoreA)}">${scoreA}% ${scoreA >= 75 ? "\u2713" : "(Need 75%)"}</strong>
        </div>
        <div class="nation-bar-track">
          <div class="nation-bar-fill" style="width:${scoreA}%; background:${colorFor(scoreA)};"></div>
          <div class="threshold-marker"></div>
        </div>
      </div>
      <div class="nation-bar-row">
        <div class="nation-bar-head">
          <span><strong>${scenario.sideBName}</strong> \u2014 <span style="color:#b8d7ff">${scenario.sideBConcern}</span></span>
          <strong style="color:${colorFor(scoreB)}">${scoreB}% ${scoreB >= 75 ? "\u2713" : "(Need 75%)"}</strong>
        </div>
        <div class="nation-bar-track">
          <div class="nation-bar-fill" style="width:${scoreB}%; background:${colorFor(scoreB)};"></div>
          <div class="threshold-marker"></div>
        </div>
      </div>
    `;
      this.compromiseTools.innerHTML = "";
      for (const tool of scenario.tools) {
        const used = gameState.usedCompromiseTools.has(tool.id);
        const canAfford = gameState.diplomaticPoints >= tool.costDp;
        const btn = document.createElement("button");
        btn.className = `tool-btn${used ? " used" : ""}`;
        btn.disabled = used || !canAfford;
        btn.innerHTML = `
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center; gap:6px;">
          <strong style="color:var(--gold-bright); font-size:14px;">${tool.title}</strong>
          <span style="font-size:12px; font-weight:700; color:${used ? "#6ef2ae" : "#59c3ff"};">${used ? "Applied \u2713" : `${tool.costDp} DP`}</span>
        </div>
        <span style="font-size:12.5px; color:#dceaff; line-height:1.3;">${tool.description}</span>
      `;
        btn.addEventListener("click", () => {
          if (gameState.applyCompromiseTool(tool.id)) {
            sound.playSfx("spend");
          }
        });
        this.compromiseTools.appendChild(btn);
      }
      this.btnCompromiseConfirm.disabled = !canAgree;
      this.btnCompromiseConfirm.textContent = canAgree ? "Reach Agreement & Return to Treaty!" : "Reach Agreement (Need \u2265 75% Both)";
    }
    renderGlossary() {
      this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
        (item) => `
      <div class="glossary-item">
        <div class="glossary-term">${item.term}</div>
        <div style="font-size:14px; line-height:1.45;">${item.definition}</div>
        <div class="glossary-analogy">${item.everydayAnalogy}</div>
      </div>
    `
      ).join("");
    }
    render() {
      const isTitle = gameState.screen === "title";
      const isVictory = gameState.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.plannerPanel.classList.toggle("hidden", isTitle || isVictory);
      this.mapBanner.classList.toggle("hidden", isTitle || isVictory);
      this.hudYear.textContent = String(gameState.year);
      this.hudPeaceBar.style.width = `${gameState.peaceStability}%`;
      this.hudPeaceText.textContent = `${gameState.peaceStability}%`;
      this.hudDp.textContent = `${gameState.diplomaticPoints} DP`;
      this.hudPartners.textContent = `${gameState.unlockedNations.size} / 8`;
      this.btnMute.textContent = sound.isMuted() ? "Sound: Off" : "Sound: On";
      if (isVictory) {
        this.victorySummary.textContent = "From the ruins of 1945 to the 1993 Single Market, you linked all 8 European partner regions through reconstruction aid, shared Coal & Steel oversight, tariff-free trade, fair compromise, and Erasmus student exchange!";
        this.victoryStats.innerHTML = `
        <span class="title-badge">Peace Stability: ${gameState.peaceStability}%</span>
        <span class="title-badge">Treaties Sealed: ${gameState.signedChapters.size} / ${CAMPAIGN_CHAPTERS.length}</span>
        <span class="title-badge">Diplomatic Score: ${gameState.score}</span>
      `;
        this.victoryModal.classList.remove("hidden");
        return;
      }
      if (isTitle) return;
      this.renderPlanner();
      if (gameState.compromiseOpenFlag) {
        this.renderCompromiseBody();
      }
    }
    renderPlanner() {
      const chapter = gameState.currentChapter;
      this.plannerEra.textContent = `Chapter ${chapter.index + 1} of ${CAMPAIGN_CHAPTERS.length} \u2022 ${chapter.year}`;
      this.plannerTitle.textContent = chapter.title;
      const linkedCount = chapter.requiredNations.filter((id) => gameState.linkedNations.has(id)).length;
      const reqTotal = chapter.requiredNations.length;
      const step1Done = linkedCount === reqTotal;
      const step2Done = Boolean(gameState.selectedPillarId);
      const hasCompromise = Boolean(chapter.compromise);
      const step3Done = !hasCompromise || gameState.compromiseResolved;
      const remainingNames = chapter.requiredNations.filter((id) => !gameState.linkedNations.has(id)).map((id) => NATIONS[id].shortName);
      if (!step1Done) {
        this.mapBannerText.textContent = `Step 1: Tap ${remainingNames.join(", ")} on the blueprint map (${linkedCount}/${reqTotal} linked).`;
      } else if (!step2Done) {
        this.mapBannerText.textContent = "Step 2: Choose a Treaty Plan card in the Guided Treaty Planner on the right.";
      } else if (hasCompromise && !step3Done) {
        this.mapBannerText.textContent = "Step 3: Resolve the Quota Clash at the Compromise Table!";
      } else {
        this.mapBannerText.textContent = 'All terms agreed! Click "Stamp Wax Seal" to lock in peace and unlock new routes!';
      }
      let bodyHtml = `
      <div class="advisor-box">
        <div class="advisor-tag">Guided Treaty Advisor</div>
        <div>${chapter.advisorPrompt}</div>
      </div>
      <div class="step-list">
        <div class="step-item ${step1Done ? "done" : "active"}">
          <div class="step-num">${step1Done ? "\u2713" : "1"}</div>
          <div>
            <strong>Link Partner Nations (${linkedCount}/${reqTotal})</strong><br/>
            <span style="color:#c8e0ff; font-size:12.5px;">${step1Done ? chapter.requiredNations.map((id) => NATIONS[id].shortName).join(" \u2022 ") : `Tap pulsing gold nodes: ${remainingNames.join(", ")}`}</span>
          </div>
        </div>
        <div class="step-item ${step2Done ? "done" : step1Done ? "active" : ""}">
          <div class="step-num">${step2Done ? "\u2713" : "2"}</div>
          <div><strong>Select Treaty Institution</strong></div>
        </div>
        ${hasCompromise ? `<div class="step-item ${step3Done ? "done" : step2Done ? "active" : ""}">
                 <div class="step-num">${step3Done ? "\u2713" : "3"}</div>
                 <div><strong>Resolve Compromise Table</strong></div>
               </div>` : ""}
      </div>
    `;
      bodyHtml += `<div class="pillar-grid" id="pillar-list"></div>`;
      this.plannerBody.innerHTML = bodyHtml;
      const pillarList = this.plannerBody.querySelector("#pillar-list");
      for (const pillar of chapter.pillars) {
        const selected = gameState.selectedPillarId === pillar.id;
        const card = document.createElement("button");
        card.className = `pillar-card${selected ? " selected" : ""}`;
        card.disabled = !step1Done || gameState.step === "stamping";
        card.innerHTML = `
        <img src="${pillar.iconPath}" alt="" />
        <div>
          <div class="pillar-name">${pillar.title}</div>
          <div class="pillar-desc">${pillar.subtitle}</div>
          <div style="font-size:11.5px; color:#6ef2ae; margin-top:3px;">+${pillar.bonusPeace}% Peace \u2022 +${pillar.bonusDp} DP</div>
        </div>
      `;
        card.addEventListener("click", () => {
          void sound.initAndUnlock();
          sound.playSfx("click");
          gameState.selectPillar(pillar.id);
        });
        pillarList.appendChild(card);
      }
      this.plannerFooter.innerHTML = "";
      if (hasCompromise && step1Done && step2Done && !step3Done) {
        const btn = document.createElement("button");
        btn.className = "btn btn-primary";
        btn.style.width = "100%";
        btn.textContent = "Open Compromise Table";
        btn.addEventListener("click", () => {
          gameState.openCompromiseTable();
        });
        this.plannerFooter.appendChild(btn);
      } else if (gameState.step === "ready_to_stamp") {
        const btn = document.createElement("button");
        btn.id = "btn-stamp-treaty";
        btn.className = "btn btn-stamp";
        btn.textContent = `Stamp Wax Seal (${chapter.year})`;
        btn.addEventListener("click", () => {
          void sound.initAndUnlock();
          gameState.beginStampTreaty();
        });
        this.plannerFooter.appendChild(btn);
      } else if (gameState.step === "stamping") {
        const btn = document.createElement("button");
        btn.className = "btn btn-secondary";
        btn.style.width = "100%";
        btn.disabled = true;
        btn.textContent = "Sealing Treaty...";
        this.plannerFooter.appendChild(btn);
      } else {
        const hint = document.createElement("div");
        hint.style.fontSize = "12.5px";
        hint.style.color = "#b9d8ff";
        hint.style.textAlign = "center";
        hint.textContent = !step1Done ? "Tap glowing gold nations on the blueprint map to begin." : "Pick one Treaty Institution above to continue.";
        this.plannerFooter.appendChild(hint);
      }
    }
    showToast(message) {
      this.toastEl.textContent = message;
      this.toastEl.classList.add("show");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastEl.classList.remove("show");
      }, 3400);
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b254a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [TableScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    new OverlayUI();
    window.game = {
      get state() {
        return {
          screen: gameState.screen,
          score: gameState.score,
          lives: 3,
          year: gameState.year,
          peaceStability: gameState.peaceStability,
          diplomaticPoints: gameState.diplomaticPoints,
          chapterIndex: gameState.chapterIndex,
          step: gameState.step,
          unlockedCount: gameState.unlockedNations.size,
          player: { x: 0, y: 0 }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          gameState.stepSimulation(dt);
        }
      },
      pause() {
        phaserGame.scene.pause("TableScene");
      },
      resume() {
        phaserGame.scene.resume("TableScene");
      },
      restart() {
        gameState.reset(true);
      },
      selectNation(id) {
        gameState.toggleNationLink(id);
      },
      choosePillar(pillarId) {
        gameState.selectPillar(pillarId);
      },
      stampTreaty() {
        gameState.beginStampTreaty();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVFPN09CUC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9kYXRhL2NhbXBhaWduRGF0YS50cyIsICIuLi9zcmMvZ2FtZVN0YXRlLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGFibGVTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS9PdmVybGF5VUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdhbWVTdGF0ZSB9IGZyb20gJy4vZ2FtZVN0YXRlJztcbmltcG9ydCB7IFRhYmxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UYWJsZVNjZW5lJztcbmltcG9ydCB7IE92ZXJsYXlVSSB9IGZyb20gJy4vdWkvT3ZlcmxheVVJJztcbmltcG9ydCB0eXBlIHsgTmF0aW9uSWQgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMjU0YScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW1RhYmxlU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiAgbmV3IE92ZXJsYXlVSSgpO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBnYW1lU3RhdGUuc2NyZWVuLFxuICAgICAgICBzY29yZTogZ2FtZVN0YXRlLnNjb3JlLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgeWVhcjogZ2FtZVN0YXRlLnllYXIsXG4gICAgICAgIHBlYWNlU3RhYmlsaXR5OiBnYW1lU3RhdGUucGVhY2VTdGFiaWxpdHksXG4gICAgICAgIGRpcGxvbWF0aWNQb2ludHM6IGdhbWVTdGF0ZS5kaXBsb21hdGljUG9pbnRzLFxuICAgICAgICBjaGFwdGVySW5kZXg6IGdhbWVTdGF0ZS5jaGFwdGVySW5kZXgsXG4gICAgICAgIHN0ZXA6IGdhbWVTdGF0ZS5zdGVwLFxuICAgICAgICB1bmxvY2tlZENvdW50OiBnYW1lU3RhdGUudW5sb2NrZWROYXRpb25zLnNpemUsXG4gICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGdhbWVTdGF0ZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUucGF1c2UoJ1RhYmxlU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUucmVzdW1lKCdUYWJsZVNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN0YXJ0KCkge1xuICAgICAgZ2FtZVN0YXRlLnJlc2V0KHRydWUpO1xuICAgIH0sXG4gICAgc2VsZWN0TmF0aW9uKGlkOiBOYXRpb25JZCkge1xuICAgICAgZ2FtZVN0YXRlLnRvZ2dsZU5hdGlvbkxpbmsoaWQpO1xuICAgIH0sXG4gICAgY2hvb3NlUGlsbGFyKHBpbGxhcklkOiBzdHJpbmcpIHtcbiAgICAgIGdhbWVTdGF0ZS5zZWxlY3RQaWxsYXIocGlsbGFySWQpO1xuICAgIH0sXG4gICAgc3RhbXBUcmVhdHkoKSB7XG4gICAgICBnYW1lU3RhdGUuYmVnaW5TdGFtcFRyZWF0eSgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB0eXBlIHsgR2xvc3NhcnlUZXJtLCBOYXRpb25EZWYsIE5hdGlvbklkLCBUcmVhdHlDaGFwdGVyIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTkFUSU9OUzogUmVjb3JkPE5hdGlvbklkLCBOYXRpb25EZWY+ID0ge1xuICBmcmFuY2U6IHtcbiAgICBpZDogJ2ZyYW5jZScsXG4gICAgbmFtZTogJ0ZyYW5jZScsXG4gICAgc2hvcnROYW1lOiAnRnJhbmNlJyxcbiAgICB1OiAwLjQ0OCxcbiAgICB2OiAwLjU2OCxcbiAgICBpbmR1c3RyeTogJ1N0ZWVsd29ya3MgJiBBZ3JpY3VsdHVyZScsXG4gICAgaGlzdG9yeU5vdGU6ICdQcm9wb3NlZCBwb29saW5nIGNvYWwgYW5kIHN0ZWVsIGluIDE5NTAgdG8gZW5kIGdlbmVyYXRpb25zIG9mIEZyYW5jby1HZXJtYW4gd2Fycy4nLFxuICB9LFxuICBnZXJtYW55OiB7XG4gICAgaWQ6ICdnZXJtYW55JyxcbiAgICBuYW1lOiAnV2VzdCBHZXJtYW55JyxcbiAgICBzaG9ydE5hbWU6ICdXLiBHZXJtYW55JyxcbiAgICB1OiAwLjU3NixcbiAgICB2OiAwLjM5OCxcbiAgICBpbmR1c3RyeTogJ1J1aHIgQ29hbCAmIEVuZ2luZWVyaW5nJyxcbiAgICBoaXN0b3J5Tm90ZTogJ1JlYnVpbHQgcGVhY2VmdWxseSBhZnRlciAxOTQ1IGJ5IHR5aW5nIGl0cyBoZWF2eSBpbmR1c3RyeSB0byBzaGFyZWQgRXVyb3BlYW4gb3ZlcnNpZ2h0LicsXG4gIH0sXG4gIGJlbGdpdW06IHtcbiAgICBpZDogJ2JlbGdpdW0nLFxuICAgIG5hbWU6ICdCZWxnaXVtJyxcbiAgICBzaG9ydE5hbWU6ICdCZWxnaXVtJyxcbiAgICB1OiAwLjQ3NixcbiAgICB2OiAwLjQxNSxcbiAgICBpbmR1c3RyeTogJ1BvcnRzICYgUmFpbCBMb2dpc3RpY3MnLFxuICAgIGhpc3RvcnlOb3RlOiAnQSBmb3VuZGluZyBtZW1iZXIgb2YgdGhlIElubmVyIFNpeDsgQnJ1c3NlbHMgYmVjYW1lIGEgY2VudGVyIG9mIEV1cm9wZWFuIGRpcGxvbWFjeS4nLFxuICB9LFxuICBuZXRoZXJsYW5kczoge1xuICAgIGlkOiAnbmV0aGVybGFuZHMnLFxuICAgIG5hbWU6ICdOZXRoZXJsYW5kcycsXG4gICAgc2hvcnROYW1lOiAnTmV0aGVybGFuZHMnLFxuICAgIHU6IDAuNTE0LFxuICAgIHY6IDAuMzIyLFxuICAgIGluZHVzdHJ5OiAnTWFyaXRpbWUgVHJhZGUgJiBGYXJtaW5nJyxcbiAgICBoaXN0b3J5Tm90ZTogJ0hlbHBlZCBwaW9uZWVyIGVhcmx5IGN1c3RvbXMgY29vcGVyYXRpb24gd2l0aCBCZWxnaXVtIGFuZCBMdXhlbWJvdXJnIChCZW5lbHV4KS4nLFxuICB9LFxuICBsdXhlbWJvdXJnOiB7XG4gICAgaWQ6ICdsdXhlbWJvdXJnJyxcbiAgICBuYW1lOiAnTHV4ZW1ib3VyZycsXG4gICAgc2hvcnROYW1lOiAnTHV4ZW1ib3VyZycsXG4gICAgdTogMC41MjUsXG4gICAgdjogMC40NzIsXG4gICAgaW5kdXN0cnk6ICdTdGVlbCAmIERpcGxvbWF0aWMgQ291cnRzJyxcbiAgICBoaXN0b3J5Tm90ZTogJ0hvc3RlZCB0aGUgdmVyeSBmaXJzdCBIaWdoIEF1dGhvcml0eSBoZWFkcXVhcnRlcnMgZm9yIHRoZSBDb2FsICYgU3RlZWwgQ29tbXVuaXR5LicsXG4gIH0sXG4gIGl0YWx5OiB7XG4gICAgaWQ6ICdpdGFseScsXG4gICAgbmFtZTogJ0l0YWx5JyxcbiAgICBzaG9ydE5hbWU6ICdJdGFseScsXG4gICAgdTogMC42MTgsXG4gICAgdjogMC42OTUsXG4gICAgaW5kdXN0cnk6ICdNYW51ZmFjdHVyaW5nICYgTWVkaXRlcnJhbmVhbiBUcmFkZScsXG4gICAgaGlzdG9yeU5vdGU6ICdIb3N0ZWQgdGhlIDE5NTcgVHJlYXR5IG9mIFJvbWUsIGxhdW5jaGluZyB0aGUgRXVyb3BlYW4gRWNvbm9taWMgQ29tbXVuaXR5LicsXG4gIH0sXG4gIHVrX2lyZWxhbmQ6IHtcbiAgICBpZDogJ3VrX2lyZWxhbmQnLFxuICAgIG5hbWU6ICdVSyAmIElyZWxhbmQnLFxuICAgIHNob3J0TmFtZTogJ1VLICYgSXJlbGFuZCcsXG4gICAgdTogMC4zODgsXG4gICAgdjogMC4zMTIsXG4gICAgaW5kdXN0cnk6ICdOb3J0aCBTZWEgVHJhZGUgJiBGaW5hbmNlJyxcbiAgICBoaXN0b3J5Tm90ZTogJ0pvaW5lZCB0aGUgRXVyb3BlYW4gRWNvbm9taWMgQ29tbXVuaXR5IGluIDE5NzMsIGV4cGFuZGluZyBub3J0aGVybiB0cmFkZSByb3V0ZXMuJyxcbiAgfSxcbiAgaWJlcmlhOiB7XG4gICAgaWQ6ICdpYmVyaWEnLFxuICAgIG5hbWU6ICdTcGFpbiAmIFBvcnR1Z2FsJyxcbiAgICBzaG9ydE5hbWU6ICdTcGFpbiAmIFBvcnR1Z2FsJyxcbiAgICB1OiAwLjM1NSxcbiAgICB2OiAwLjc3NSxcbiAgICBpbmR1c3RyeTogJ1VuaXZlcnNpdGllcyAmIEF0bGFudGljIFBvcnRzJyxcbiAgICBoaXN0b3J5Tm90ZTogJ0pvaW5lZCBpbiAxOTg2IGFmdGVyIHRyYW5zaXRpb25pbmcgdG8gZGVtb2NyYWN5LCBlbWJyYWNpbmcgRXJhc211cyBhbmQgdGhlIFNpbmdsZSBNYXJrZXQuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBOQVRJT05fT1JERVI6IE5hdGlvbklkW10gPSBbXG4gICdmcmFuY2UnLFxuICAnZ2VybWFueScsXG4gICdiZWxnaXVtJyxcbiAgJ25ldGhlcmxhbmRzJyxcbiAgJ2x1eGVtYm91cmcnLFxuICAnaXRhbHknLFxuICAndWtfaXJlbGFuZCcsXG4gICdpYmVyaWEnLFxuXTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX1RFUk1TOiBHbG9zc2FyeVRlcm1bXSA9IFtcbiAge1xuICAgIGlkOiAncmVjb25zdHJ1Y3Rpb25fYWlkJyxcbiAgICB0ZXJtOiAnUmVjb25zdHJ1Y3Rpb24gQWlkIChNYXJzaGFsbCBQbGFuKScsXG4gICAgZGVmaW5pdGlvbjogJ0dyYW50cywgc3VwcGxpZXMsIGFuZCBsb2FucyBzZW50IGFmdGVyIFdvcmxkIFdhciBJSSB0byByZWJ1aWxkIGJvbWJlZCByYWlsd2F5cywgcG93ZXIgcGxhbnRzLCBhbmQgZmFjdG9yaWVzLicsXG4gICAgZXZlcnlkYXlBbmFsb2d5OiAnRXZlcnlkYXkgbGlmZTogSGVscGluZyBhIG5laWdoYm9yIGZpeCB0aGVpciByb29mIGFmdGVyIGEgc3Rvcm0gc28gdGhlIHdob2xlIGJsb2NrIHN0YXlzIHNhZmUgYW5kIHN0cm9uZy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaGFyZWRfb3ZlcnNpZ2h0JyxcbiAgICB0ZXJtOiAnU2hhcmVkIE92ZXJzaWdodCAoSGlnaCBBdXRob3JpdHkpJyxcbiAgICBkZWZpbml0aW9uOiAnQW4gaW5kZXBlbmRlbnQgY291bmNpbCByZXByZXNlbnRpbmcgbXVsdGlwbGUgY291bnRyaWVzIHRoYXQgd2F0Y2hlcyBvdmVyIGtleSByZXNvdXJjZXMgbGlrZSBjb2FsIGFuZCBzdGVlbCBmYWlybHkuJyxcbiAgICBldmVyeWRheUFuYWxvZ3k6ICdFdmVyeWRheSBsaWZlOiBIYXZpbmcgYSBuZXV0cmFsIHJlZmVyZWUgaW4gYSB0b3VybmFtZW50IHNvIGJvdGggdGVhbXMgdHJ1c3QgdGhlIHNjb3JlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvdmVyZWlnbnR5JyxcbiAgICB0ZXJtOiAnU292ZXJlaWdudHknLFxuICAgIGRlZmluaXRpb246ICdBIGNvdW50cnlcdTIwMTlzIGluZGVwZW5kZW50IHBvd2VyIHRvIG1ha2UgaXRzIG93biBsYXdzIGFuZCBkZWNpc2lvbnMuIFBvb2xpbmcgYSBwaWVjZSBvZiBzb3ZlcmVpZ250eSBtZWFucyBzaGFyaW5nIHJ1bGVzIGZvciBtdXR1YWwgYmVuZWZpdC4nLFxuICAgIGV2ZXJ5ZGF5QW5hbG9neTogJ0V2ZXJ5ZGF5IGxpZmU6IEFncmVlaW5nIHdpdGggdGVhbW1hdGVzIG9uIHNoYXJlZCBjbHViIHJ1bGVzIHdoaWxlIHN0aWxsIGtlZXBpbmcgeW91ciBvd24gdm9pY2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncXVvdGEnLFxuICAgIHRlcm06ICdRdW90YScsXG4gICAgZGVmaW5pdGlvbjogJ0Egc2V0IGxpbWl0IG9yIHRhcmdldCBmb3IgaG93IG11Y2ggb2YgYSBwcm9kdWN0IChsaWtlIHN0ZWVsLCBjb2FsLCBvciBncmFpbikgYSBjb3VudHJ5IGNhbiBwcm9kdWNlIG9yIHRyYWRlLicsXG4gICAgZXZlcnlkYXlBbmFsb2d5OiAnRXZlcnlkYXkgbGlmZTogU3BsaXR0aW5nIGxpbWl0ZWQgcHJhY3RpY2UtZmllbGQgaG91cnMgZmFpcmx5IGJldHdlZW4gdHdvIHNjaG9vbCBzcG9ydHMgdGVhbXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndGFyaWZmJyxcbiAgICB0ZXJtOiAnVGFyaWZmJyxcbiAgICBkZWZpbml0aW9uOiAnQSB0YXggY2hhcmdlZCB3aGVuIGdvb2RzIGNyb3NzIGEgbmF0aW9uYWwgYm9yZGVyLiBIaWdoIHRhcmlmZnMgbWFrZSBpbXBvcnRlZCBnb29kcyBtb3JlIGV4cGVuc2l2ZS4nLFxuICAgIGV2ZXJ5ZGF5QW5hbG9neTogJ0V2ZXJ5ZGF5IGxpZmU6IFBheWluZyBhIHRvbGwgYm9vdGggZmVlIGV2ZXJ5IHRpbWUgeW91IGNhcnJ5IHNuYWNrcyBmcm9tIG9uZSByb29tIHRvIGFub3RoZXIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3VzdG9tc191bmlvbicsXG4gICAgdGVybTogJ0N1c3RvbXMgVW5pb24nLFxuICAgIGRlZmluaXRpb246ICdBIGdyb3VwIG9mIGNvdW50cmllcyB0aGF0IHJlbW92ZSB0YXJpZmZzIGJldHdlZW4gZWFjaCBvdGhlciB3aGlsZSBzaGFyaW5nIGNvbW1vbiB0cmFkZSBydWxlcyB3aXRoIHRoZSBvdXRzaWRlIHdvcmxkLicsXG4gICAgZXZlcnlkYXlBbmFsb2d5OiAnRXZlcnlkYXkgbGlmZTogVHVybmluZyBzZXZlcmFsIHNlcGFyYXRlIG5laWdoYm9yaG9vZCBtYXJrZXRzIGludG8gb25lIG9wZW4gdG93biBzcXVhcmUgd2l0aCBubyBlbnRyeSBmZWVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbXByb21pc2UnLFxuICAgIHRlcm06ICdEaXBsb21hdGljIENvbXByb21pc2UnLFxuICAgIGRlZmluaXRpb246ICdGaW5kaW5nIGEgYmFsYW5jZWQgc29sdXRpb24gd2hlcmUgZXZlcnkgY291bnRyeSBnaXZlcyBhIGxpdHRsZSBhbmQgZ2FpbnMgZW5vdWdoIHNlY3VyaXR5IHRvIHNpZ24gdG9nZXRoZXIuJyxcbiAgICBldmVyeWRheUFuYWxvZ3k6ICdFdmVyeWRheSBsaWZlOiBQaWNraW5nIGEgbW92aWUgbmlnaHQgcGxhbiB3aGVyZSBldmVyeW9uZSBnZXRzIGVpdGhlciB0aGVpciBmYXZvcml0ZSBzbmFjayBvciB0aGVpciBmYXZvcml0ZSBnZW5yZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlcmFzbXVzJyxcbiAgICB0ZXJtOiAnRXJhc211cyBFeGNoYW5nZScsXG4gICAgZGVmaW5pdGlvbjogJ0EgRXVyb3BlYW4gcHJvZ3JhbSBsYXVuY2hlZCBpbiAxOTg3IHRoYXQgaGVscHMgc3R1ZGVudHMgc3R1ZHkgYXQgdW5pdmVyc2l0aWVzIGluIHBhcnRuZXIgY291bnRyaWVzLicsXG4gICAgZXZlcnlkYXlBbmFsb2d5OiAnRXZlcnlkYXkgbGlmZTogVmlzaXRpbmcgYSBzaXN0ZXIgc2Nob29sIGluIGFub3RoZXIgY2l0eSBhbmQgbWFraW5nIGZyaWVuZHMgd2hvIGZlZWwgbGlrZSBuZWlnaGJvcnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2luZ2xlX21hcmtldCcsXG4gICAgdGVybTogJ1NpbmdsZSBNYXJrZXQnLFxuICAgIGRlZmluaXRpb246ICdBbiBlY29ub21pYyBhcmVhIHdoZXJlIGdvb2RzLCBzZXJ2aWNlcywgd29ya2VycywgYW5kIHN0dWRlbnRzIGNhbiBtb3ZlIGZyZWVseSBhY3Jvc3MgYm9yZGVycyB1c2luZyBzaGFyZWQgc2FmZXR5IHN0YW5kYXJkcy4nLFxuICAgIGV2ZXJ5ZGF5QW5hbG9neTogJ0V2ZXJ5ZGF5IGxpZmU6IE9uZSBzaGFyZWQgbGlicmFyeSBjYXJkIHRoYXQgd29ya3MgYXQgZXZlcnkgYnJhbmNoIGFjcm9zcyB0aGUgZW50aXJlIHJlZ2lvbi4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENBTVBBSUdOX0NIQVBURVJTOiBUcmVhdHlDaGFwdGVyW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICB5ZWFyOiAxOTQ4LFxuICAgIHRpdGxlOiAnTWFyc2hhbGwgUGxhbiBSZWNvbnN0cnVjdGlvbicsXG4gICAgc2hvcnRMYWJlbDogJzE5NDggQWlkJyxcbiAgICBhZHZpc29yUHJvbXB0OlxuICAgICAgJ1dlbGNvbWUsIEFyY2hpdGVjdCEgRmlyc3QsIGxpbmsgRnJhbmNlIGFuZCBXZXN0IEdlcm1hbnkgb24gdGhlIGJsdWVwcmludCB0YWJsZSwgcGljayBhIHJlY29uc3RydWN0aW9uIHByaW9yaXR5LCBhbmQgc3RhbXAgb3VyIGZpcnN0IHRyZWF0eS4nLFxuICAgIHJlcXVpcmVkTmF0aW9uczogWydmcmFuY2UnLCAnZ2VybWFueSddLFxuICAgIHVubG9ja3NPblNpZ246IFsnYmVsZ2l1bScsICduZXRoZXJsYW5kcycsICdsdXhlbWJvdXJnJywgJ2l0YWx5J10sXG4gICAgcm91dGVDb2xvcjogMHg1OWMzZmYsXG4gICAgcm91dGVTdHlsZTogJ2FpZCcsXG4gICAgaWNvbktleTogJ2ljb25fbWFyc2hhbGxfYWlkJyxcbiAgICBwaWxsYXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncmFpbF9icmlkZ2VzJyxcbiAgICAgICAgdGl0bGU6ICdDcm9zcy1Cb3JkZXIgUmFpbCAmIEJyaWRnZXMnLFxuICAgICAgICBzdWJ0aXRsZTogJ1JlcGFpciByYWlsd2F5cyBjb25uZWN0aW5nIEZyZW5jaCBmYWN0b3JpZXMgYW5kIEdlcm1hbiBjb2FsIHRvd25zLicsXG4gICAgICAgIGljb25LZXk6ICdpY29uX21hcnNoYWxsX2FpZCcsXG4gICAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9tYXJzaGFsbF9haWQucG5nJyxcbiAgICAgICAgYm9udXNEcDogMixcbiAgICAgICAgYm9udXNQZWFjZTogMTIsXG4gICAgICAgIGltcGFjdE5vdGU6ICdSZWJ1aWx0IHJhaWx3YXlzIGxldCBmb29kLCBmdWVsLCBhbmQgbWF0ZXJpYWxzIG1vdmUgc21vb3RobHkgYWNyb3NzIGJvcmRlcnMgaW5zdGVhZCBvZiBzdGFsbGluZyBhdCBydWluZWQgY2hlY2twb2ludHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncG93ZXJfZ3JpZCcsXG4gICAgICAgIHRpdGxlOiAnU2hhcmVkIFBvd2VyICYgRmFjdG9yaWVzJyxcbiAgICAgICAgc3VidGl0bGU6ICdGdW5kIG1vZGVybiB0dXJiaW5lcyBhbmQgY2xlYW4gd29ya3Nob3BzIG9uIGJvdGggc2lkZXMgb2YgdGhlIFJoaW5lLicsXG4gICAgICAgIGljb25LZXk6ICdpY29uX21hcnNoYWxsX2FpZCcsXG4gICAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9tYXJzaGFsbF9haWQucG5nJyxcbiAgICAgICAgYm9udXNEcDogMSxcbiAgICAgICAgYm9udXNQZWFjZTogMTUsXG4gICAgICAgIGltcGFjdE5vdGU6ICdUdXJuaW5nIHRoZSBsaWdodHMgYmFjayBvbiBnYXZlIGZhbWlsaWVzIHN0ZWFkeSBqb2JzLCByZWR1Y2luZyB0aGUgZmVhciBhbmQgcG92ZXJ0eSB0aGF0IGZ1ZWwgY29uZmxpY3QuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb21wcm9taXNlOiBudWxsLFxuICAgIGNvbmNlcHQ6IHtcbiAgICAgIGlkOiAnY29uY2VwdF9tYXJzaGFsbCcsXG4gICAgICBleWVicm93OiAnSW50ZXJhY3RpdmUgVHV0b3JpYWwgXHUyMDIyIFN0ZXAgMSBvZiBQZWFjZScsXG4gICAgICB0aXRsZTogJ1JlYnVpbGRpbmcgVG9nZXRoZXIgKDE5NDgpJyxcbiAgICAgIGJvZHlIdG1sOlxuICAgICAgICAnQWZ0ZXIgMTk0NSwgRXVyb3BlXHUyMDE5cyBicmlkZ2VzLCByYWlsd2F5cywgYW5kIGZhY3RvcmllcyBsYXkgaW4gcnVpbnMuIEluc3RlYWQgb2YgcHVuaXNoaW5nIHJpdmFscyBhZ2FpbiwgbGVhZGVycyB1c2VkIDxzcGFuIGNsYXNzPVwidm9jYWItY2hpcFwiIGRhdGEtdGVybT1cInJlY29uc3RydWN0aW9uX2FpZFwiPlJlY29uc3RydWN0aW9uIEFpZDwvc3Bhbj4gdG8gaGVscCBmb3JtZXIgZW5lbWllcyByZWJ1aWxkIHNpZGUgYnkgc2lkZS48YnIvPjxici8+PHN0cm9uZz5Ib3cgdG8gcGxheTo8L3N0cm9uZz48YnIvPjEuIFRhcCB0aGUgZ2xvd2luZyBnb2xkIG5hdGlvbnMgb24gdGhlIGJsdWVwcmludCBtYXAuPGJyLz4yLiBDaG9vc2UgYSB0cmVhdHkgcGxhbiBpbiB0aGUgcmlnaHQtaGFuZCBBZHZpc29yLjxici8+My4gUHJlc3MgPHN0cm9uZz5TdGFtcCBXYXggU2VhbDwvc3Ryb25nPiB0byBsb2NrIGluIHBlYWNlIScsXG4gICAgICByZWFsV29ybGRIdG1sOlxuICAgICAgICAnPHN0cm9uZz5SZWFsLVdvcmxkIENvbm5lY3Rpb246PC9zdHJvbmc+IFRoZSAxOTQ4IE1hcnNoYWxsIFBsYW4gcmVxdWlyZWQgRXVyb3BlYW4gY291bnRyaWVzIHRvIHBsYW4gcmVjb3ZlcnkgPGVtPnRvZ2V0aGVyPC9lbT5cdTIwMTRjcmVhdGluZyB0aGUgZmlyc3QgaGFiaXQgb2YgcG9zdC13YXIgdGVhbXdvcmsuJyxcbiAgICB9LFxuICAgIHJld2FyZERwOiAzLFxuICAgIHJld2FyZFBlYWNlOiAxNCxcbiAgICBzaWduZWRNZXNzYWdlOiAnTWFyc2hhbGwgUGxhbiBjb3JyaWRvcnMgb3BlbmVkISBOZWlnaGJvcnMgSXRhbHksIEJlbGdpdW0sIE5ldGhlcmxhbmRzICYgTHV4ZW1ib3VyZyBhcmUgcmVhZHkgdG8gdGFsayEnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgeWVhcjogMTk1MSxcbiAgICB0aXRsZTogJ0NvYWwgJiBTdGVlbCBDb21tdW5pdHkgKEVDU0MpJyxcbiAgICBzaG9ydExhYmVsOiAnMTk1MSBDb2FsICYgU3RlZWwnLFxuICAgIGFkdmlzb3JQcm9tcHQ6XG4gICAgICAnQ29hbCBhbmQgc3RlZWwgd2VyZSB0aGUgaW5ncmVkaWVudHMgb2YgdGFua3MgYW5kIGFydGlsbGVyeS4gTGluayBGcmFuY2UsIFdlc3QgR2VybWFueSwgTHV4ZW1ib3VyZyAmIEl0YWx5IHRvIHBvb2wgdGhlbSB1bmRlciBuZXV0cmFsIHNoYXJlZCBvdmVyc2lnaHQhJyxcbiAgICByZXF1aXJlZE5hdGlvbnM6IFsnZnJhbmNlJywgJ2dlcm1hbnknLCAnbHV4ZW1ib3VyZycsICdpdGFseSddLFxuICAgIHVubG9ja3NPblNpZ246IFtdLFxuICAgIHJvdXRlQ29sb3I6IDB4ZmZjODU3LFxuICAgIHJvdXRlU3R5bGU6ICdzdGVlbCcsXG4gICAgaWNvbktleTogJ2ljb25fY29hbF9zdGVlbCcsXG4gICAgcGlsbGFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2hpZ2hfYXV0aG9yaXR5JyxcbiAgICAgICAgdGl0bGU6ICdOZXV0cmFsIEhpZ2ggQXV0aG9yaXR5JyxcbiAgICAgICAgc3VidGl0bGU6ICdBIHNoYXJlZCBib2FyZCBpbnNwZWN0cyBhbGwgY29hbCBtaW5lcyBhbmQgc3RlZWwgbWlsbHMgb3Blbmx5LicsXG4gICAgICAgIGljb25LZXk6ICdpY29uX2NvYWxfc3RlZWwnLFxuICAgICAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2ljb25fY29hbF9zdGVlbC5wbmcnLFxuICAgICAgICBib251c0RwOiAyLFxuICAgICAgICBib251c1BlYWNlOiAxNixcbiAgICAgICAgaW1wYWN0Tm90ZTogJ0JlY2F1c2UgZXZlcnkgdG9uIG9mIGNvYWwgYW5kIHN0ZWVsIHdhcyB0cmFja2VkIGpvaW50bHksIG5laXRoZXIgbmF0aW9uIGNvdWxkIHNlY3JldGx5IGJ1aWxkIHdlYXBvbnMgYWdhaW5zdCB0aGUgb3RoZXIhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnam9pbnRfc2FmZXR5JyxcbiAgICAgICAgdGl0bGU6ICdKb2ludCBXb3JrZXIgU2FmZXR5IENoYXJ0ZXInLFxuICAgICAgICBzdWJ0aXRsZTogJ0d1YXJhbnRlZSBlcXVhbCB3YWdlcyBhbmQgc2FmZXIgbWluZXMgYWNyb3NzIGFsbCBtZW1iZXIgbmF0aW9ucy4nLFxuICAgICAgICBpY29uS2V5OiAnaWNvbl9jb2FsX3N0ZWVsJyxcbiAgICAgICAgaWNvblBhdGg6ICdhc3NldHMvc3ByaXRlcy9pY29uX2NvYWxfc3RlZWwucG5nJyxcbiAgICAgICAgYm9udXNEcDogMyxcbiAgICAgICAgYm9udXNQZWFjZTogMTQsXG4gICAgICAgIGltcGFjdE5vdGU6ICdXb3JrZXJzIHNhdyB0aGF0IGNvb3BlcmF0aW9uIG1lYW50IHNhZmVyIGpvYnMgYW5kIGZhaXIgcGF5XHUyMDE0bm90IGEgcmFjZSB0byB0aGUgYm90dG9tLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29tcHJvbWlzZToge1xuICAgICAgdGl0bGU6ICdDb2FsICYgU3RlZWwgUXVvdGEgQ2xhc2ghJyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnRnJhbmNlIHdvcnJpZXMgR2VybWFuIHN0ZWVsIG1pbGxzIHdpbGwgb3V0cHJvZHVjZSB0aGVpcnMsIHdoaWxlIFdlc3QgR2VybWFueSB3YW50cyBmYWlyIGNvYWwgZXhwb3J0IGxpbWl0cy4gQWRqdXN0IHRoZSBxdW90YSBzbGlkZXIgYW5kIHNwZW5kIERpcGxvbWF0aWMgUG9pbnRzIChEUCkgc28gQk9USCBuYXRpb25zIHJlYWNoIDc1JSB0cnVzdCEnLFxuICAgICAgc2lkZUFOYW1lOiAnRnJhbmNlIChTdGVlbHdvcmtzKScsXG4gICAgICBzaWRlQk5hbWU6ICdXZXN0IEdlcm1hbnkgKFJ1aHIgQ29hbCknLFxuICAgICAgc2lkZUFDb25jZXJuOiAnTmVlZHMgZmFpciBzdGVlbCBtYXJrZXQgcHJvdGVjdGlvbicsXG4gICAgICBzaWRlQkNvbmNlcm46ICdOZWVkcyBzdGVhZHkgY29hbCBleHBvcnQgYWNjZXNzJyxcbiAgICAgIGJhc2VBOiA2NCxcbiAgICAgIGJhc2VCOiA2NCxcbiAgICAgIHNsaWRlclNlbnNpdGl2aXR5OiAyNixcbiAgICAgIHRvb2xzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3JldHJhaW5pbmdfZnVuZCcsXG4gICAgICAgICAgdGl0bGU6ICdXb3JrZXIgUmV0cmFpbmluZyBGdW5kJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjogJ0hlbHBzIG1pbmVycyAmIHN0ZWVsd29ya2VycyBhZGFwdCBzbW9vdGhseSAoKzE2JSB0byBib3RoKS4nLFxuICAgICAgICAgIGNvc3REcDogMixcbiAgICAgICAgICBib29zdEE6IDE2LFxuICAgICAgICAgIGJvb3N0QjogMTYsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ25ldXRyYWxfaW5zcGVjdG9yJyxcbiAgICAgICAgICB0aXRsZTogJ05ldXRyYWwgT3ZlcnNpZ2h0IEJvYXJkJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjogJ1RyYW5zcGFyZW50IGluc3BlY3Rpb25zIGJ1aWxkIHRydXN0ICgrMTQlIEZyYW5jZSwgKzEyJSBHZXJtYW55KS4nLFxuICAgICAgICAgIGNvc3REcDogMixcbiAgICAgICAgICBib29zdEE6IDE0LFxuICAgICAgICAgIGJvb3N0QjogMTIsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3ByaWNlX2Zsb29yJyxcbiAgICAgICAgICB0aXRsZTogJ0ZhaXIgVHJhZGUgUHJpY2UgQ2FwJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjogJ1ByZXZlbnRzIHN1ZGRlbiBwcmljZSBzaG9ja3MgKCsxMCUgdG8gYm90aCkuJyxcbiAgICAgICAgICBjb3N0RHA6IDEsXG4gICAgICAgICAgYm9vc3RBOiAxMCxcbiAgICAgICAgICBib29zdEI6IDEwLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdyYWlsX2Rpc2NvdW50JyxcbiAgICAgICAgICB0aXRsZTogJ1NoYXJlZCBGcmVpZ2h0IFJhdGVzJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjogJ0N1dHMgdHJhbnNwb3J0IGNvc3RzIGFjcm9zcyB0aGUgUmhpbmUgKCs4JSBGcmFuY2UsICsxMiUgR2VybWFueSkuJyxcbiAgICAgICAgICBjb3N0RHA6IDEsXG4gICAgICAgICAgYm9vc3RBOiA4LFxuICAgICAgICAgIGJvb3N0QjogMTIsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgY29uY2VwdDoge1xuICAgICAgaWQ6ICdjb25jZXB0X2Vjc2MnLFxuICAgICAgZXllYnJvdzogJ0hpc3RvcmljIEJyZWFrdGhyb3VnaCBcdTIwMjIgMTk1MScsXG4gICAgICB0aXRsZTogJ01ha2luZyBXYXIgTWF0ZXJpYWxseSBJbXBvc3NpYmxlJyxcbiAgICAgIGJvZHlIdG1sOlxuICAgICAgICAnRnJhbmNlIGFuZCBHZXJtYW55IGhhZCBmb3VnaHQgdGhyZWUgZGV2YXN0YXRpbmcgd2FycyBpbiA3NSB5ZWFycy4gSW4gMTk1MSwgc2l4IG5hdGlvbnMgcG9vbGVkIHRoZWlyIGNvYWwgYW5kIHN0ZWVsIHVuZGVyIDxzcGFuIGNsYXNzPVwidm9jYWItY2hpcFwiIGRhdGEtdGVybT1cInNoYXJlZF9vdmVyc2lnaHRcIj5TaGFyZWQgT3ZlcnNpZ2h0PC9zcGFuPiwgc2hhcmluZyBhIHNtYWxsIHBpZWNlIG9mIDxzcGFuIGNsYXNzPVwidm9jYWItY2hpcFwiIGRhdGEtdGVybT1cInNvdmVyZWlnbnR5XCI+U292ZXJlaWdudHk8L3NwYW4+Ljxici8+PGJyLz48c3Ryb25nPk5ldyBNZWNoYW5pYyBcdTIwMTQgQ29tcHJvbWlzZSBUYWJsZTo8L3N0cm9uZz4gV2hlbiBuYXRpb25hbCA8c3BhbiBjbGFzcz1cInZvY2FiLWNoaXBcIiBkYXRhLXRlcm09XCJxdW90YVwiPlF1b3Rhczwvc3Bhbj4gY2xhc2gsIGJhbGFuY2UgdGhlIHNsaWRlciBhbmQgc3BlbmQgPHN0cm9uZz5EaXBsb21hdGljIFBvaW50czwvc3Ryb25nPiBvbiBzaGFyZWQgc29sdXRpb25zIHVudGlsIGJvdGggc2lkZXMgcmVhY2ggNzUlIScsXG4gICAgICByZWFsV29ybGRIdG1sOlxuICAgICAgICAnPHN0cm9uZz5QcmFjdGljYWwgTGlmZSBTa2lsbDo8L3N0cm9uZz4gR29vZCBuZWdvdGlhdGlvbiBpc25cdTIwMTl0IFwiSSB3aW4sIHlvdSBsb3NlXCJcdTIwMTRpdFx1MjAxOXMgYWRkaW5nIGNyZWF0aXZlIHNoYXJlZCBiZW5lZml0cyBzbyBldmVyeSBwYXJ0bmVyIHdhbGtzIGF3YXkgc2FmZXIuJyxcbiAgICB9LFxuICAgIHJld2FyZERwOiA0LFxuICAgIHJld2FyZFBlYWNlOiAxNixcbiAgICBzaWduZWRNZXNzYWdlOiAnSGlzdG9yaWMhIFRoZSBDb2FsICYgU3RlZWwgQ29tbXVuaXR5IHR1cm5lZCB0aGUgUmhpbmUgYm9yZGVyIGZyb20gYSByaXZhbHJ5IGxpbmUgaW50byBhIHBlYWNlIGVuZ2luZSEnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgeWVhcjogMTk1NyxcbiAgICB0aXRsZTogJ1RyZWF0eSBvZiBSb21lICYgQ3VzdG9tcyBVbmlvbicsXG4gICAgc2hvcnRMYWJlbDogJzE5NTcgQ3VzdG9tcyBVbmlvbicsXG4gICAgYWR2aXNvclByb21wdDpcbiAgICAgICdDb2FsICYgU3RlZWwgd29ya2VkIHNvIHdlbGwgdGhhdCB0aGUgSW5uZXIgU2l4IHdhbnQgb3BlbiB0cmFkZSBmb3IgQUxMIGdvb2RzISBMaW5rIEJlbGdpdW0sIE5ldGhlcmxhbmRzLCBGcmFuY2UgJiBJdGFseSB0byBidWlsZCB0aGUgQ3VzdG9tcyBVbmlvbi4nLFxuICAgIHJlcXVpcmVkTmF0aW9uczogWydiZWxnaXVtJywgJ25ldGhlcmxhbmRzJywgJ2ZyYW5jZScsICdpdGFseSddLFxuICAgIHVubG9ja3NPblNpZ246IFsndWtfaXJlbGFuZCddLFxuICAgIHJvdXRlQ29sb3I6IDB4M2JlMzliLFxuICAgIHJvdXRlU3R5bGU6ICdjdXN0b21zJyxcbiAgICBpY29uS2V5OiAnaWNvbl9jdXN0b21zX3VuaW9uJyxcbiAgICBwaWxsYXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnemVyb190YXJpZmYnLFxuICAgICAgICB0aXRsZTogJ1plcm8tVGFyaWZmIFRyYWRlIENvcnJpZG9ycycsXG4gICAgICAgIHN1YnRpdGxlOiAnUmVtb3ZlIGJvcmRlciB0YXhlcyBvbiBldmVyeWRheSBnb29kcyBhY3Jvc3MgYWxsIHNpeCBuYXRpb25zLicsXG4gICAgICAgIGljb25LZXk6ICdpY29uX2N1c3RvbXNfdW5pb24nLFxuICAgICAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2ljb25fY3VzdG9tc191bmlvbi5wbmcnLFxuICAgICAgICBib251c0RwOiAyLFxuICAgICAgICBib251c1BlYWNlOiAxNCxcbiAgICAgICAgaW1wYWN0Tm90ZTogJ0ZhbWlsaWVzIGNvdWxkIGJ1eSBmb29kLCBiaWN5Y2xlcywgYW5kIG1hY2hpbmVyeSBmcm9tIG5laWdoYm9yaW5nIGNvdW50cmllcyB3aXRob3V0IGV4cGVuc2l2ZSBib3JkZXIgdGF4ZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29tbW9uX2Zhcm0nLFxuICAgICAgICB0aXRsZTogJ1NoYXJlZCBIYXJ2ZXN0IEd1YXJhbnRlZScsXG4gICAgICAgIHN1YnRpdGxlOiAnU3RhYmlsaXplIGZvb2Qgc3VwcGxpZXMgYW5kIHN1cHBvcnQgcnVyYWwgZmFybXMgYWNyb3NzIEV1cm9wZS4nLFxuICAgICAgICBpY29uS2V5OiAnaWNvbl9jdXN0b21zX3VuaW9uJyxcbiAgICAgICAgaWNvblBhdGg6ICdhc3NldHMvc3ByaXRlcy9pY29uX2N1c3RvbXNfdW5pb24ucG5nJyxcbiAgICAgICAgYm9udXNEcDogMyxcbiAgICAgICAgYm9udXNQZWFjZTogMTIsXG4gICAgICAgIGltcGFjdE5vdGU6ICdSZWxpYWJsZSBmb29kIHByaWNlcyBnYXZlIGJvdGggZmFybWVycyBhbmQgY2l0eSBmYW1pbGllcyBwZWFjZSBvZiBtaW5kIGFmdGVyIHllYXJzIG9mIHdhcnRpbWUgcmF0aW9uaW5nLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29tcHJvbWlzZToge1xuICAgICAgdGl0bGU6ICdUYXJpZmYgJiBGYXJtaW5nIEJhbGFuY2UnLFxuICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICdGcmVuY2ggYW5kIEl0YWxpYW4gZmFybWVycyB3YW50IHByb3RlY3Rpb24gZm9yIGxvY2FsIGhhcnZlc3RzLCB3aGlsZSBEdXRjaCBhbmQgR2VybWFuIHBvcnRzIHdhbnQgZmFzdCwgdGFyaWZmLWZyZWUgaW5kdXN0cmlhbCB0cmFkZS4gQmFsYW5jZSB0aGUgdGFibGUhJyxcbiAgICAgIHNpZGVBTmFtZTogJ0FncmljdWx0dXJhbCBQYXJ0bmVycyAoRlIgLyBJVCknLFxuICAgICAgc2lkZUJOYW1lOiAnVHJhZGluZyBQb3J0cyAoTkwgLyBERSknLFxuICAgICAgc2lkZUFDb25jZXJuOiAnUHJvdGVjdHMgcnVyYWwgZmFybSBpbmNvbWVzJyxcbiAgICAgIHNpZGVCQ29uY2VybjogJ0tlZXBzIGZhY3RvcnkgZ29vZHMgdGFyaWZmLWZyZWUnLFxuICAgICAgYmFzZUE6IDYyLFxuICAgICAgYmFzZUI6IDYzLFxuICAgICAgc2xpZGVyU2Vuc2l0aXZpdHk6IDI0LFxuICAgICAgdG9vbHM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncGhhc2VkX3RhcmlmZnMnLFxuICAgICAgICAgIHRpdGxlOiAnNS1ZZWFyIEdyYWR1YWwgUGhhc2UtSW4nLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOiAnR2l2ZXMgYnVzaW5lc3NlcyB0aW1lIHRvIGFkanVzdCAoKzE1JSB0byBib3RoKS4nLFxuICAgICAgICAgIGNvc3REcDogMixcbiAgICAgICAgICBib29zdEE6IDE1LFxuICAgICAgICAgIGJvb3N0QjogMTUsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2Zhcm1fbW9kZXJuaXplJyxcbiAgICAgICAgICB0aXRsZTogJ0Zhcm0gTW9kZXJuaXphdGlvbiBHcmFudCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246ICdIZWxwcyBzbWFsbCBmYXJtcyB1cGdyYWRlIGVxdWlwbWVudCAoKzE2JSBGYXJtcywgKzglIFBvcnRzKS4nLFxuICAgICAgICAgIGNvc3REcDogMixcbiAgICAgICAgICBib29zdEE6IDE2LFxuICAgICAgICAgIGJvb3N0QjogOCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZmFzdF9jdXN0b21zJyxcbiAgICAgICAgICB0aXRsZTogJ1VuaWZpZWQgUG9ydCBQYXBlcndvcmsnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQ3V0cyBib3JkZXIgd2FpdCB0aW1lcyBpbiBoYWxmICgrOCUgRmFybXMsICsxNiUgUG9ydHMpLicsXG4gICAgICAgICAgY29zdERwOiAyLFxuICAgICAgICAgIGJvb3N0QTogOCxcbiAgICAgICAgICBib29zdEI6IDE2LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdxdWFsaXR5X2xhYmVsJyxcbiAgICAgICAgICB0aXRsZTogJ1JlZ2lvbmFsIFF1YWxpdHkgU2VhbCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246ICdDZWxlYnJhdGVzIGxvY2FsIHNwZWNpYWx0aWVzICgrMTElIEZhcm1zLCArOSUgUG9ydHMpLicsXG4gICAgICAgICAgY29zdERwOiAxLFxuICAgICAgICAgIGJvb3N0QTogMTEsXG4gICAgICAgICAgYm9vc3RCOiA5LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGNvbmNlcHQ6IHtcbiAgICAgIGlkOiAnY29uY2VwdF9jdXN0b21zJyxcbiAgICAgIGV5ZWJyb3c6ICdFeHBhbmRpbmcgQ29vcGVyYXRpb24gXHUyMDIyIDE5NTcnLFxuICAgICAgdGl0bGU6ICdXaGF0IElzIGEgQ3VzdG9tcyBVbmlvbj8nLFxuICAgICAgYm9keUh0bWw6XG4gICAgICAgICdCZWZvcmUgMTk1NywgdHJ1Y2tzIGhhZCB0byBzdG9wIGF0IGV2ZXJ5IGJvcmRlciBhbmQgcGF5IGEgPHNwYW4gY2xhc3M9XCJ2b2NhYi1jaGlwXCIgZGF0YS10ZXJtPVwidGFyaWZmXCI+VGFyaWZmPC9zcGFuPiAoYSBib3JkZXIgdGF4KS4gSW4gdGhlIDE5NTcgVHJlYXR5IG9mIFJvbWUsIHNpeCBuYXRpb25zIGZvcm1lZCBhIDxzcGFuIGNsYXNzPVwidm9jYWItY2hpcFwiIGRhdGEtdGVybT1cImN1c3RvbXNfdW5pb25cIj5DdXN0b21zIFVuaW9uPC9zcGFuPlx1MjAxNGVsaW1pbmF0aW5nIGludGVybmFsIHRhcmlmZnMgc28gdHJhZGUgZmxvd2VkIHNtb290aGx5LicsXG4gICAgICByZWFsV29ybGRIdG1sOlxuICAgICAgICAnPHN0cm9uZz5XaHkgSXQgTWF0dGVyczo8L3N0cm9uZz4gV2hlbiBuZWlnaGJvcnMgZGVwZW5kIG9uIGVhY2ggb3RoZXIgZm9yIGV2ZXJ5ZGF5IHRyYWRlLCBwcm9zcGVyaXR5IHJpc2VzIHRvZ2V0aGVyIGFuZCBwZWFjZWZ1bCB0ZWFtd29yayBiZWNvbWVzIHRoZSBzbWFydGVzdCBjaG9pY2UuJyxcbiAgICB9LFxuICAgIHJld2FyZERwOiA0LFxuICAgIHJld2FyZFBlYWNlOiAxNCxcbiAgICBzaWduZWRNZXNzYWdlOiAnQ3VzdG9tcyBVbmlvbiBzZWFsZWQhIFNlZWluZyB0aGUgcHJvc3Blcml0eSwgdGhlIFVLICYgSXJlbGFuZCBhcHBseSB0byBqb2luIHRoZSBDb21tdW5pdHkhJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIHllYXI6IDE5NzMsXG4gICAgdGl0bGU6ICdOb3J0aGVybiBNYXJpdGltZSBFeHBhbnNpb24nLFxuICAgIHNob3J0TGFiZWw6ICcxOTczIEV4cGFuc2lvbicsXG4gICAgYWR2aXNvclByb21wdDpcbiAgICAgICdXZWxjb21lIG91ciBuZXcgbm9ydGhlcm4gcGFydG5lcnMhIExpbmsgVUsgJiBJcmVsYW5kIHdpdGggRnJhbmNlLCBCZWxnaXVtICYgdGhlIE5ldGhlcmxhbmRzIHRvIGNvbm5lY3QgTm9ydGggU2VhIHNoaXBwaW5nIGxhbmVzLicsXG4gICAgcmVxdWlyZWROYXRpb25zOiBbJ3VrX2lyZWxhbmQnLCAnZnJhbmNlJywgJ2JlbGdpdW0nLCAnbmV0aGVybGFuZHMnXSxcbiAgICB1bmxvY2tzT25TaWduOiBbJ2liZXJpYSddLFxuICAgIHJvdXRlQ29sb3I6IDB4NjJkNGZmLFxuICAgIHJvdXRlU3R5bGU6ICdjdXN0b21zJyxcbiAgICBpY29uS2V5OiAnaWNvbl9jdXN0b21zX3VuaW9uJyxcbiAgICBwaWxsYXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hhbm5lbF9mZXJyaWVzJyxcbiAgICAgICAgdGl0bGU6ICdDaGFubmVsIFRyYWRlIEZlcnJpZXMnLFxuICAgICAgICBzdWJ0aXRsZTogJ1N0cmVhbWxpbmUgY2FyZ28gY3Jvc3NpbmdzIGJldHdlZW4gQnJpdGFpbiwgSXJlbGFuZCwgYW5kIHRoZSBjb250aW5lbnQuJyxcbiAgICAgICAgaWNvbktleTogJ2ljb25fY3VzdG9tc191bmlvbicsXG4gICAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9jdXN0b21zX3VuaW9uLnBuZycsXG4gICAgICAgIGJvbnVzRHA6IDIsXG4gICAgICAgIGJvbnVzUGVhY2U6IDEyLFxuICAgICAgICBpbXBhY3ROb3RlOiAnRmFzdGVyIG1hcml0aW1lIGNvcnJpZG9ycyBjb25uZWN0ZWQgaXNsYW5kIGVjb25vbWllcyB3aXRoIG1haW5sYW5kIHdvcmtzaG9wcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyZWdpb25hbF9mdW5kJyxcbiAgICAgICAgdGl0bGU6ICdSZWdpb25hbCBEZXZlbG9wbWVudCBGdW5kJyxcbiAgICAgICAgc3VidGl0bGU6ICdJbnZlc3QgaW4gY29hc3RhbCBwb3J0cyBhbmQgcnVyYWwgdG93bnMgYWNyb3NzIElyZWxhbmQgYW5kIG5vcnRoZXJuIEV1cm9wZS4nLFxuICAgICAgICBpY29uS2V5OiAnaWNvbl9tYXJzaGFsbF9haWQnLFxuICAgICAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2ljb25fbWFyc2hhbGxfYWlkLnBuZycsXG4gICAgICAgIGJvbnVzRHA6IDMsXG4gICAgICAgIGJvbnVzUGVhY2U6IDEyLFxuICAgICAgICBpbXBhY3ROb3RlOiAnUmVnaW9uYWwgaW52ZXN0bWVudCBoZWxwZWQgbmV3ZXIsIHNtYWxsZXIgZWNvbm9taWVzIGdyb3cgcmFwaWRseSBhbG9uZ3NpZGUgb2xkZXIgaW5kdXN0cmlhbCBodWJzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29tcHJvbWlzZToge1xuICAgICAgdGl0bGU6ICdOb3J0aCBTZWEgVHJhZGUgJiBRdW90YSBUYWxrcycsXG4gICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgJ1RoZSBVSyAmIElyZWxhbmQgd2FudCBzbW9vdGggdHJhbnNpdGlvbiBydWxlcyBmb3IgdGhlaXIgb3ZlcnNlYXMgdHJhZGUgcGFydG5lcnMsIHdoaWxlIGNvbnRpbmVudGFsIGZvdW5kZXJzIHdhbnQgZXZlcnlvbmUgZm9sbG93aW5nIHRoZSBzYW1lIEN1c3RvbXMgVW5pb24gcnVsZXMuJyxcbiAgICAgIHNpZGVBTmFtZTogJ1VLICYgSXJlbGFuZCcsXG4gICAgICBzaWRlQk5hbWU6ICdDb250aW5lbnRhbCBTaXgnLFxuICAgICAgc2lkZUFDb25jZXJuOiAnTmVlZHMgZmFpciB0cmFuc2l0aW9uIGZvciBtYXJpdGltZSB0cmFkZScsXG4gICAgICBzaWRlQkNvbmNlcm46ICdXYW50cyBjb25zaXN0ZW50IHNoYXJlZCBtYXJrZXQgcnVsZXMnLFxuICAgICAgYmFzZUE6IDYwLFxuICAgICAgYmFzZUI6IDYyLFxuICAgICAgc2xpZGVyU2Vuc2l0aXZpdHk6IDI1LFxuICAgICAgdG9vbHM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncmVnaW9uYWxfYnJpZGdlJyxcbiAgICAgICAgICB0aXRsZTogJ1JlZ2lvbmFsIERldmVsb3BtZW50IEFpZCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246ICdTdXBwb3J0cyBJcmlzaCAmIGNvYXN0YWwgaW5mcmFzdHJ1Y3R1cmUgKCsxOCUgVUsvSUUsICsxMCUgU2l4KS4nLFxuICAgICAgICAgIGNvc3REcDogMixcbiAgICAgICAgICBib29zdEE6IDE4LFxuICAgICAgICAgIGJvb3N0QjogMTAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NoYXJlZF9zdGFuZGFyZHMnLFxuICAgICAgICAgIHRpdGxlOiAnU2hhcmVkIFNhZmV0eSBTdGFuZGFyZHMnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOiAnT25lIGNsZWFyIHJ1bGVib29rIGZvciBhbGwgc2hpcHMgKCsxMiUgVUsvSUUsICsxNiUgU2l4KS4nLFxuICAgICAgICAgIGNvc3REcDogMixcbiAgICAgICAgICBib29zdEE6IDEyLFxuICAgICAgICAgIGJvb3N0QjogMTYsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2dyYWNlX3BlcmlvZCcsXG4gICAgICAgICAgdGl0bGU6ICdUcmFuc2l0aW9uIEdyYWNlIFBlcmlvZCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246ICdTbW9vdGhseSBwaGFzZXMgb3V0IG9sZCB0cmFkZSB0YXJpZmZzICgrMTIlIHRvIGJvdGgpLicsXG4gICAgICAgICAgY29zdERwOiAxLFxuICAgICAgICAgIGJvb3N0QTogMTIsXG4gICAgICAgICAgYm9vc3RCOiAxMixcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnam9pbnRfY291bmNpbCcsXG4gICAgICAgICAgdGl0bGU6ICdFcXVhbCBWb3RpbmcgU2VhdCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246ICdHdWFyYW50ZWVzIGV2ZXJ5IG5ldyBtZW1iZXIgYW4gZXF1YWwgdm9pY2UgKCsxMCUgdG8gYm90aCkuJyxcbiAgICAgICAgICBjb3N0RHA6IDEsXG4gICAgICAgICAgYm9vc3RBOiAxMCxcbiAgICAgICAgICBib29zdEI6IDEwLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGNvbmNlcHQ6IHtcbiAgICAgIGlkOiAnY29uY2VwdF9leHBhbnNpb24nLFxuICAgICAgZXllYnJvdzogJ0dyb3dpbmcgdGhlIFRhYmxlIFx1MjAyMiAxOTczJyxcbiAgICAgIHRpdGxlOiAnV2VsY29taW5nIE5ldyBQYXJ0bmVycycsXG4gICAgICBib2R5SHRtbDpcbiAgICAgICAgJ1BlYWNlZnVsIHRyYWRlIGlzIG1hZ25ldGljISBJbiAxOTczLCB0aGUgVW5pdGVkIEtpbmdkb20sIElyZWxhbmQsIGFuZCBEZW5tYXJrIGpvaW5lZCB0aGUgb3JpZ2luYWwgc2l4LiBBZGRpbmcgbmV3IHZvaWNlcyBtZWFucyBuZWdvdGlhdGluZyBuZXcgPHNwYW4gY2xhc3M9XCJ2b2NhYi1jaGlwXCIgZGF0YS10ZXJtPVwiY29tcHJvbWlzZVwiPkNvbXByb21pc2VzPC9zcGFuPiBzbyBib3RoIGxvbmd0aW1lIG1lbWJlcnMgYW5kIG5ld2NvbWVycyB0aHJpdmUuJyxcbiAgICAgIHJlYWxXb3JsZEh0bWw6XG4gICAgICAgICc8c3Ryb25nPlByYWN0aWNhbCBMaWZlIFNraWxsOjwvc3Ryb25nPiBXaGVuIGEgdGVhbSBncm93cyBiaWdnZXIsIHVwZGF0aW5nIHRoZSBncm91bmQgcnVsZXMgdG9nZXRoZXIga2VlcHMgZXZlcnlvbmUgZmVlbGluZyByZXNwZWN0ZWQuJyxcbiAgICB9LFxuICAgIHJld2FyZERwOiA0LFxuICAgIHJld2FyZFBlYWNlOiAxMixcbiAgICBzaWduZWRNZXNzYWdlOiAnTm9ydGggU2VhIHJvdXRlcyBhY3RpdmUhIFNwYWluICYgUG9ydHVnYWwgaGF2ZSB0cmFuc2l0aW9uZWQgdG8gZGVtb2NyYWN5IGFuZCBhcmUgcmVhZHkgdG8gam9pbiEnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDQsXG4gICAgeWVhcjogMTk4NyxcbiAgICB0aXRsZTogJ0VyYXNtdXMgRWR1Y2F0aW9uYWwgRXhjaGFuZ2UnLFxuICAgIHNob3J0TGFiZWw6ICcxOTg3IEVyYXNtdXMnLFxuICAgIGFkdmlzb3JQcm9tcHQ6XG4gICAgICAnUGVhY2UgaXNuXHUyMDE5dCBvbmx5IGFib3V0IHN0ZWVsIGFuZCB0cmFkZVx1MjAxNGl0XHUyMDE5cyBhYm91dCBwZW9wbGUhIExpbmsgU3BhaW4gJiBQb3J0dWdhbCwgRnJhbmNlLCBXZXN0IEdlcm1hbnkgJiBJdGFseSB0byBsYXVuY2ggRXJhc211cyB1bml2ZXJzaXR5IGV4Y2hhbmdlcy4nLFxuICAgIHJlcXVpcmVkTmF0aW9uczogWydpYmVyaWEnLCAnZnJhbmNlJywgJ2dlcm1hbnknLCAnaXRhbHknXSxcbiAgICB1bmxvY2tzT25TaWduOiBbXSxcbiAgICByb3V0ZUNvbG9yOiAweGZmOWVmNSxcbiAgICByb3V0ZVN0eWxlOiAnZXJhc211cycsXG4gICAgaWNvbktleTogJ2ljb25fZXJhc211cycsXG4gICAgcGlsbGFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3N0dWRlbnRfc2Nob2xhcnNoaXBzJyxcbiAgICAgICAgdGl0bGU6ICdDcm9zcy1Cb3JkZXIgU3R1ZHkgR3JhbnRzJyxcbiAgICAgICAgc3VidGl0bGU6ICdIZWxwIHN0dWRlbnRzIGZyb20gZXZlcnkgYmFja2dyb3VuZCBhZmZvcmQgYSBzZW1lc3RlciBhYnJvYWQuJyxcbiAgICAgICAgaWNvbktleTogJ2ljb25fZXJhc211cycsXG4gICAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9lcmFzbXVzLnBuZycsXG4gICAgICAgIGJvbnVzRHA6IDMsXG4gICAgICAgIGJvbnVzUGVhY2U6IDE0LFxuICAgICAgICBpbXBhY3ROb3RlOiAnT3ZlciAxNSBtaWxsaW9uIHN0dWRlbnRzIGhhdmUgc3R1ZGllZCBhYnJvYWQgdGhyb3VnaCBFcmFzbXVzLCBjcmVhdGluZyBsaWZlbG9uZyBmcmllbmRzaGlwcyBhY3Jvc3MgZm9ybWVyIGJvcmRlcnMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2hhcmVkX2NyZWRpdHMnLFxuICAgICAgICB0aXRsZTogJ011dHVhbCBEZWdyZWUgUmVjb2duaXRpb24nLFxuICAgICAgICBzdWJ0aXRsZTogJ0Vuc3VyZSBjbGFzc2VzIHRha2VuIGluIE1hZHJpZCwgUGFyaXMsIG9yIE11bmljaCBjb3VudCB0b3dhcmQgZ3JhZHVhdGlvbi4nLFxuICAgICAgICBpY29uS2V5OiAnaWNvbl9lcmFzbXVzJyxcbiAgICAgICAgaWNvblBhdGg6ICdhc3NldHMvc3ByaXRlcy9pY29uX2VyYXNtdXMucG5nJyxcbiAgICAgICAgYm9udXNEcDogMixcbiAgICAgICAgYm9udXNQZWFjZTogMTUsXG4gICAgICAgIGltcGFjdE5vdGU6ICdSZWNvZ25pemluZyBlYWNoIG90aGVyXHUyMDE5cyBkaXBsb21hcyBsZXQgeW91bmcgZW5naW5lZXJzLCBkb2N0b3JzLCBhbmQgdGVhY2hlcnMgY29sbGFib3JhdGUgc2VhbWxlc3NseS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvbXByb21pc2U6IG51bGwsXG4gICAgY29uY2VwdDoge1xuICAgICAgaWQ6ICdjb25jZXB0X2VyYXNtdXMnLFxuICAgICAgZXllYnJvdzogJ0J1aWxkaW5nIEh1bWFuIEJyaWRnZXMgXHUyMDIyIDE5ODcnLFxuICAgICAgdGl0bGU6ICdUaGUgRXJhc211cyBTdHVkZW50IEV4Y2hhbmdlJyxcbiAgICAgIGJvZHlIdG1sOlxuICAgICAgICAnSW4gMTk4NywgRXVyb3BlIGxhdW5jaGVkIDxzcGFuIGNsYXNzPVwidm9jYWItY2hpcFwiIGRhdGEtdGVybT1cImVyYXNtdXNcIj5FcmFzbXVzPC9zcGFuPlx1MjAxNGFsbG93aW5nIHVuaXZlcnNpdHkgc3R1ZGVudHMgdG8gc3R1ZHkgaW4gcGFydG5lciBjb3VudHJpZXMgd2l0aG91dCBleHRyYSB0dWl0aW9uLjxici8+PGJyLz5XaHkgZGlkIGRpcGxvbWF0cyBpbnZlc3QgaW4gc3R1ZGVudHM/IEJlY2F1c2UgeW91bmcgcGVvcGxlIHdobyBzdHVkeSwgZWF0LCBhbmQgbWFrZSBmcmllbmRzIGFjcm9zcyBib3JkZXJzIGdyb3cgdXAgc2VlaW5nIG5laWdoYm9ycyBhcyBwYXJ0bmVycywgbm90IHN0cmFuZ2Vycy4nLFxuICAgICAgcmVhbFdvcmxkSHRtbDpcbiAgICAgICAgJzxzdHJvbmc+UmVhbC1Xb3JsZCBDb25uZWN0aW9uOjwvc3Ryb25nPiBDdWx0dXJhbCBleGNoYW5nZSB0dXJucyB0cmVhdGllcyBvbiBwYXBlciBpbnRvIHJlYWwgaHVtYW4gZnJpZW5kc2hpcHMgdGhhdCBsYXN0IGZvciBnZW5lcmF0aW9ucy4nLFxuICAgIH0sXG4gICAgcmV3YXJkRHA6IDQsXG4gICAgcmV3YXJkUGVhY2U6IDE0LFxuICAgIHNpZ25lZE1lc3NhZ2U6ICdFcmFzbXVzIGV4Y2hhbmdlIGNvcnJpZG9ycyBhcmUgZ2xvd2luZyEgTWlsbGlvbnMgb2Ygc3R1ZGVudHMgbm93IHN0dWR5IGZyZWVseSBhY3Jvc3MgRXVyb3BlIScsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogNSxcbiAgICB5ZWFyOiAxOTkzLFxuICAgIHRpdGxlOiAnVGhlIFNpbmdsZSBNYXJrZXQgJiBVbml0eScsXG4gICAgc2hvcnRMYWJlbDogJzE5OTMgU2luZ2xlIE1hcmtldCcsXG4gICAgYWR2aXNvclByb21wdDpcbiAgICAgICdGaW5hbCBHcmFuZCBUcmVhdHkhIExpbmsgRnJhbmNlLCBXZXN0IEdlcm1hbnksIFVLICYgSXJlbGFuZCwgSXRhbHkgJiBTcGFpbi9Qb3J0dWdhbCB0byBzZWFsIHRoZSBTaW5nbGUgTWFya2V0IGFuZCBjb21wbGV0ZSBFdXJvcGVcdTIwMTlzIHBlYWNlIGJsdWVwcmludCEnLFxuICAgIHJlcXVpcmVkTmF0aW9uczogWydmcmFuY2UnLCAnZ2VybWFueScsICd1a19pcmVsYW5kJywgJ2l0YWx5JywgJ2liZXJpYSddLFxuICAgIHVubG9ja3NPblNpZ246IFtdLFxuICAgIHJvdXRlQ29sb3I6IDB4ZmZkOTdkLFxuICAgIHJvdXRlU3R5bGU6ICd1bml0eScsXG4gICAgaWNvbktleTogJ2ljb25fY3VzdG9tc191bmlvbicsXG4gICAgcGlsbGFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wZW5fc3RhbmRhcmRzJyxcbiAgICAgICAgdGl0bGU6ICdTaGFyZWQgU2FmZXR5ICYgR3JlZW4gU3RhbmRhcmRzJyxcbiAgICAgICAgc3VidGl0bGU6ICdPbmUgdHJ1c3RlZCBzdGFuZGFyZCBmb3IgY2xlYW4gZW5lcmd5LCBzYWZlIHRveXMsIGFuZCBmYWlyIHdvcmtwbGFjZXMuJyxcbiAgICAgICAgaWNvbktleTogJ2ljb25fY3VzdG9tc191bmlvbicsXG4gICAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9jdXN0b21zX3VuaW9uLnBuZycsXG4gICAgICAgIGJvbnVzRHA6IDIsXG4gICAgICAgIGJvbnVzUGVhY2U6IDE4LFxuICAgICAgICBpbXBhY3ROb3RlOiAnU2hhcmVkIHNhZmV0eSBzdGFuZGFyZHMgcHJvdGVjdGVkIGNvbnN1bWVycyBldmVyeXdoZXJlIHdoaWxlIGxldHRpbmcgc21hbGwgd29ya3Nob3BzIHNlbGwgYWNyb3NzIHRoZSBlbnRpcmUgY29udGluZW50LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NvaGVzaW9uX2JyaWRnZScsXG4gICAgICAgIHRpdGxlOiAnQ29udGluZW50YWwgQ29oZXNpb24gUGFjdCcsXG4gICAgICAgIHN1YnRpdGxlOiAnUGFpciBvcGVuIGJvcmRlcnMgd2l0aCBpbnZlc3RtZW50cyBpbiBoaWdoLXNwZWVkIHJhaWwgYW5kIHNjaG9vbHMuJyxcbiAgICAgICAgaWNvbktleTogJ2ljb25fZXJhc211cycsXG4gICAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9lcmFzbXVzLnBuZycsXG4gICAgICAgIGJvbnVzRHA6IDIsXG4gICAgICAgIGJvbnVzUGVhY2U6IDE4LFxuICAgICAgICBpbXBhY3ROb3RlOiAnSGlnaC1zcGVlZCB0cmFpbnMgYW5kIG9wZW4gYm9yZGVycyBsZXQgY2l0aXplbnMgdHJhdmVsLCB3b3JrLCBhbmQgbGVhcm4gYWNyb3NzIEV1cm9wZSBhcyBvbmUgcGVhY2VmdWwgY29tbXVuaXR5LicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29tcHJvbWlzZToge1xuICAgICAgdGl0bGU6ICdHcmFuZCBTaW5nbGUgTWFya2V0IEFjY29yZCcsXG4gICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgJ1RvIG9wZW4gYm9yZGVycyBjb21wbGV0ZWx5LCBpbmR1c3RyaWFsIGh1YnMgd2FudCBzdHJpY3QgdW5pZm9ybSBzdGFuZGFyZHMgd2hpbGUgZ3Jvd2luZyBzb3V0aGVybiAmIG5vcnRoZXJuIHJlZ2lvbnMgd2FudCBjb2hlc2lvbiBmdW5kaW5nIHNvIG5vYm9keSBpcyBsZWZ0IGJlaGluZC4nLFxuICAgICAgc2lkZUFOYW1lOiAnSW5kdXN0cmlhbCBDb3JlIChGUiAvIERFIC8gQmVuZWx1eCknLFxuICAgICAgc2lkZUJOYW1lOiAnR3Jvd2luZyBSZWdpb25zIChJVCAvIEVTIC8gUFQgLyBJRSknLFxuICAgICAgc2lkZUFDb25jZXJuOiAnTmVlZHMgdW5pZmllZCBtYXJrZXQgJiBzYWZldHkgcnVsZXMnLFxuICAgICAgc2lkZUJDb25jZXJuOiAnTmVlZHMgaW5mcmFzdHJ1Y3R1cmUgJiBlZHVjYXRpb24gc3VwcG9ydCcsXG4gICAgICBiYXNlQTogNTgsXG4gICAgICBiYXNlQjogNTgsXG4gICAgICBzbGlkZXJTZW5zaXRpdml0eTogMjIsXG4gICAgICB0b29sczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdjb2hlc2lvbl9mdW5kJyxcbiAgICAgICAgICB0aXRsZTogJ0V1cm9wZWFuIENvaGVzaW9uIEZ1bmQnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQnVpbGRzIHJhaWxzLCBzY2hvb2xzICYgY2xlYW4gcG93ZXIgKCsxNCUgQ29yZSwgKzIwJSBSZWdpb25zKS4nLFxuICAgICAgICAgIGNvc3REcDogMixcbiAgICAgICAgICBib29zdEE6IDE0LFxuICAgICAgICAgIGJvb3N0QjogMjAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NpbmdsZV9wYXNzcG9ydCcsXG4gICAgICAgICAgdGl0bGU6ICdGcmVlZG9tIG9mIE1vdmVtZW50IENoYXJ0ZXInLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOiAnTGV0cyBjaXRpemVucyBzdHVkeSBhbmQgd29yayBmcmVlbHkgKCsxOCUgdG8gYm90aCkuJyxcbiAgICAgICAgICBjb3N0RHA6IDIsXG4gICAgICAgICAgYm9vc3RBOiAxOCxcbiAgICAgICAgICBib29zdEI6IDE4LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdjb25zdW1lcl9zaGllbGQnLFxuICAgICAgICAgIHRpdGxlOiAnU2hhcmVkIENvbnN1bWVyIFNhZmV0eSBTZWFsJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjogJ1Byb3RlY3RzIGZhbWlsaWVzIGluIGV2ZXJ5IG5hdGlvbiAoKzE2JSBDb3JlLCArMTIlIFJlZ2lvbnMpLicsXG4gICAgICAgICAgY29zdERwOiAyLFxuICAgICAgICAgIGJvb3N0QTogMTYsXG4gICAgICAgICAgYm9vc3RCOiAxMixcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncGFybGlhbWVudF92b2ljZScsXG4gICAgICAgICAgdGl0bGU6ICdFbGVjdGVkIENpdGl6ZW5zXHUyMDE5IFZvaWNlJyxcbiAgICAgICAgICBkZXNjcmlwdGlvbjogJ1N0cmVuZ3RoZW5zIGRlbW9jcmF0aWMgb3ZlcnNpZ2h0ICgrMTElIHRvIGJvdGgpLicsXG4gICAgICAgICAgY29zdERwOiAxLFxuICAgICAgICAgIGJvb3N0QTogMTEsXG4gICAgICAgICAgYm9vc3RCOiAxMSxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBjb25jZXB0OiB7XG4gICAgICBpZDogJ2NvbmNlcHRfc2luZ2xlX21hcmtldCcsXG4gICAgICBleWVicm93OiAnR3JhbmQgRmluYWxlIFx1MjAyMiAxOTkzJyxcbiAgICAgIHRpdGxlOiAnRnJvbSBSaXZhbHMgdG8gYSBTaW5nbGUgTWFya2V0JyxcbiAgICAgIGJvZHlIdG1sOlxuICAgICAgICAnSW4gMTk5MywgdGhlIDxzcGFuIGNsYXNzPVwidm9jYWItY2hpcFwiIGRhdGEtdGVybT1cInNpbmdsZV9tYXJrZXRcIj5TaW5nbGUgTWFya2V0PC9zcGFuPiBhbmQgRXVyb3BlYW4gVW5pb24gYnJvdWdodCB0b2dldGhlciBvdmVyIDQwIHllYXJzIG9mIHBhdGllbnQgdHJlYXRpZXNcdTIwMTR1bml0aW5nIGNvYWwgJiBzdGVlbCBvdmVyc2lnaHQsIHplcm8tdGFyaWZmIHRyYWRlLCByZWdpb25hbCBzdXBwb3J0LCBhbmQgRXJhc211cyBleGNoYW5nZSBpbnRvIG9uZSBwZWFjZWZ1bCBibHVlcHJpbnQuJyxcbiAgICAgIHJlYWxXb3JsZEh0bWw6XG4gICAgICAgICc8c3Ryb25nPkJpZyBUYWtlYXdheTo8L3N0cm9uZz4gTGFzdGluZyBwZWFjZSBpc25cdTIwMTl0IGJ1aWx0IG92ZXJuaWdodFx1MjAxNGl0IGlzIGRlc2lnbmVkIGJyaWNrIGJ5IGJyaWNrIHRocm91Z2ggc2hhcmVkIHJ1bGVzLCBmYWlyIGNvbXByb21pc2UsIGFuZCBodW1hbiBjb25uZWN0aW9uLicsXG4gICAgfSxcbiAgICByZXdhcmREcDogNSxcbiAgICByZXdhcmRQZWFjZTogMjAsXG4gICAgc2lnbmVkTWVzc2FnZTogJ1RoZSBTaW5nbGUgTWFya2V0IGlzIHNlYWxlZCEgSGlzdG9yaWMgcml2YWxzIGhhdmUgYmVjb21lIGxhc3RpbmcgcGFydG5lcnMgaW4gcGVhY2UhJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IENBTVBBSUdOX0NIQVBURVJTIH0gZnJvbSAnLi9kYXRhL2NhbXBhaWduRGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIENoYXB0ZXJTdGVwLFxuICBDb21wcm9taXNlU2NlbmFyaW8sXG4gIENvbmNlcHRXaXphcmQsXG4gIE5hdGlvbklkLFxuICBTY3JlZW5Nb2RlLFxuICBTaWduZWRSb3V0ZSxcbiAgVHJlYXR5Q2hhcHRlcixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlRXZlbnRzIHtcbiAgY2hhbmdlOiAoKSA9PiB2b2lkO1xuICBjb25jZXB0T3BlbjogKGNvbmNlcHQ6IENvbmNlcHRXaXphcmQpID0+IHZvaWQ7XG4gIGNvbXByb21pc2VPcGVuOiAoc2NlbmFyaW86IENvbXByb21pc2VTY2VuYXJpbykgPT4gdm9pZDtcbiAgc3RhbXBTdGFydDogKGNoYXB0ZXI6IFRyZWF0eUNoYXB0ZXIpID0+IHZvaWQ7XG4gIHRyZWF0eVNpZ25lZDogKGNoYXB0ZXI6IFRyZWF0eUNoYXB0ZXIpID0+IHZvaWQ7XG4gIHRvYXN0OiAobWVzc2FnZTogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVN0YXRlIGV4dGVuZHMgRXZlbnRFbWl0dGVyPEdhbWVTdGF0ZUV2ZW50cz4ge1xuICBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBjaGFwdGVySW5kZXggPSAwO1xuICBzdGVwOiBDaGFwdGVyU3RlcCA9ICdzZWxlY3RfbmF0aW9ucyc7XG5cbiAgcGVhY2VTdGFiaWxpdHkgPSAxODtcbiAgZGlwbG9tYXRpY1BvaW50cyA9IDM7XG4gIHNjb3JlID0gMDtcblxuICB1bmxvY2tlZE5hdGlvbnMgPSBuZXcgU2V0PE5hdGlvbklkPihbJ2ZyYW5jZScsICdnZXJtYW55J10pO1xuICBsaW5rZWROYXRpb25zID0gbmV3IFNldDxOYXRpb25JZD4oKTtcbiAgc2VsZWN0ZWRQaWxsYXJJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHNpZ25lZFJvdXRlczogU2lnbmVkUm91dGVbXSA9IFtdO1xuICBzaWduZWRDaGFwdGVycyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuXG4gIC8vIENvbXByb21pc2UgVGFibGUgc3RhdGVcbiAgY29tcHJvbWlzZU9wZW5GbGFnID0gZmFsc2U7XG4gIGNvbXByb21pc2VTbGlkZXIgPSA1MDtcbiAgdXNlZENvbXByb21pc2VUb29scyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb21wcm9taXNlUmVzb2x2ZWQgPSBmYWxzZTtcblxuICAvLyBDb25jZXB0IFdpemFyZCB0cmFja2luZ1xuICBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgYWN0aXZlQ29uY2VwdDogQ29uY2VwdFdpemFyZCB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFN0YW1waW5nIGFuaW1hdGlvbiB0aW1lclxuICBwcml2YXRlIHN0YW1wVGltZXIgPSAwO1xuXG4gIGdldCBjdXJyZW50Q2hhcHRlcigpOiBUcmVhdHlDaGFwdGVyIHtcbiAgICByZXR1cm4gQ0FNUEFJR05fQ0hBUFRFUlNbTWF0aC5taW4odGhpcy5jaGFwdGVySW5kZXgsIENBTVBBSUdOX0NIQVBURVJTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIGdldCB5ZWFyKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudENoYXB0ZXIueWVhcjtcbiAgfVxuXG4gIGdldCBpc0ZyYW5jb0dlcm1hblJpdmFscnlBY3RpdmUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuICF0aGlzLnNpZ25lZENoYXB0ZXJzLmhhcygxKTsgLy8gUmVzb2x2ZWQgb25jZSAxOTUxIENvYWwgJiBTdGVlbCBpcyBzaWduZWRcbiAgfVxuXG4gIHJlc2V0KHN0YXJ0UGxheWluZyA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBzdGFydFBsYXlpbmcgPyAncGxheWluZycgOiAndGl0bGUnO1xuICAgIHRoaXMuY2hhcHRlckluZGV4ID0gMDtcbiAgICB0aGlzLnN0ZXAgPSAnc2VsZWN0X25hdGlvbnMnO1xuICAgIHRoaXMucGVhY2VTdGFiaWxpdHkgPSAxODtcbiAgICB0aGlzLmRpcGxvbWF0aWNQb2ludHMgPSAzO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudW5sb2NrZWROYXRpb25zID0gbmV3IFNldDxOYXRpb25JZD4oWydmcmFuY2UnLCAnZ2VybWFueSddKTtcbiAgICB0aGlzLmxpbmtlZE5hdGlvbnMgPSBuZXcgU2V0PE5hdGlvbklkPigpO1xuICAgIHRoaXMuc2VsZWN0ZWRQaWxsYXJJZCA9IG51bGw7XG4gICAgdGhpcy5zaWduZWRSb3V0ZXMgPSBbXTtcbiAgICB0aGlzLnNpZ25lZENoYXB0ZXJzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgdGhpcy5jb21wcm9taXNlT3BlbkZsYWcgPSBmYWxzZTtcbiAgICB0aGlzLmNvbXByb21pc2VTbGlkZXIgPSA1MDtcbiAgICB0aGlzLnVzZWRDb21wcm9taXNlVG9vbHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICB0aGlzLmNvbXByb21pc2VSZXNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLnN0YW1wVGltZXIgPSAwO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gICAgaWYgKHN0YXJ0UGxheWluZykge1xuICAgICAgdGhpcy50cmlnZ2VyQ2hhcHRlckNvbmNlcHQoKTtcbiAgICB9XG4gIH1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnJlc2V0KHRydWUpO1xuICB9XG5cbiAgdHJpZ2dlckNoYXB0ZXJDb25jZXB0KGZvcmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBjb25jZXB0ID0gdGhpcy5jdXJyZW50Q2hhcHRlci5jb25jZXB0O1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5zZWVuQ29uY2VwdHMuaGFzKGNvbmNlcHQuaWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGNvbmNlcHQuaWQpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IGNvbmNlcHQ7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0T3BlbicsIGNvbmNlcHQpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBjbG9zZUNvbmNlcHQoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgdG9nZ2xlTmF0aW9uTGluayhpZDogTmF0aW9uSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0ZXAgPT09ICdzdGFtcGluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWROYXRpb25zLmhhcyhpZCkpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnU2lnbiBlYXJsaWVyIHRyZWF0aWVzIHRvIHVubG9jayB0aGlzIHBhcnRuZXIgbmF0aW9uIScpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGNoYXB0ZXIgPSB0aGlzLmN1cnJlbnRDaGFwdGVyO1xuICAgIGlmICghY2hhcHRlci5yZXF1aXJlZE5hdGlvbnMuaW5jbHVkZXMoaWQpKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0xvb2sgZm9yIHRoZSBwdWxzaW5nIGdvbGQgbmF0aW9ucyBuZWVkZWQgZm9yIHRoaXMgdHJlYXR5LicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmxpbmtlZE5hdGlvbnMuaGFzKGlkKSkge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMubGlua2VkTmF0aW9ucy5hZGQoaWQpO1xuICAgIHRoaXMuc2NvcmUgKz0gNTA7XG5cbiAgICBjb25zdCBhbGxMaW5rZWQgPSBjaGFwdGVyLnJlcXVpcmVkTmF0aW9ucy5ldmVyeSgocmVxKSA9PiB0aGlzLmxpbmtlZE5hdGlvbnMuaGFzKHJlcSkpO1xuICAgIGlmIChhbGxMaW5rZWQgJiYgdGhpcy5zdGVwID09PSAnc2VsZWN0X25hdGlvbnMnKSB7XG4gICAgICB0aGlzLnN0ZXAgPSAnY2hvb3NlX3BpbGxhcic7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0FsbCBwYXJ0bmVyIG5hdGlvbnMgbGlua2VkISBOb3cgY2hvb3NlIGEgdHJlYXR5IHBsYW4uJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHNlbGVjdFBpbGxhcihwaWxsYXJJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGVwID09PSAnc3RhbXBpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2hhcHRlciA9IHRoaXMuY3VycmVudENoYXB0ZXI7XG4gICAgY29uc3QgcGlsbGFyID0gY2hhcHRlci5waWxsYXJzLmZpbmQoKHApID0+IHAuaWQgPT09IHBpbGxhcklkKTtcbiAgICBpZiAoIXBpbGxhcikgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgYWxsTGlua2VkID0gY2hhcHRlci5yZXF1aXJlZE5hdGlvbnMuZXZlcnkoKHJlcSkgPT4gdGhpcy5saW5rZWROYXRpb25zLmhhcyhyZXEpKTtcbiAgICBpZiAoIWFsbExpbmtlZCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdGaXJzdCB0YXAgYWxsIGdsb3dpbmcgZ29sZCBuYXRpb25zIG9uIHRoZSBtYXAhJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RlZFBpbGxhcklkID0gcGlsbGFySWQ7XG4gICAgdGhpcy5zY29yZSArPSA3NTtcblxuICAgIGlmIChjaGFwdGVyLmNvbXByb21pc2UgJiYgIXRoaXMuY29tcHJvbWlzZVJlc29sdmVkKSB7XG4gICAgICB0aGlzLnN0ZXAgPSAnY29tcHJvbWlzZSc7XG4gICAgICB0aGlzLmNvbXByb21pc2VTbGlkZXIgPSA1MDtcbiAgICAgIHRoaXMudXNlZENvbXByb21pc2VUb29scyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgICAgdGhpcy5vcGVuQ29tcHJvbWlzZVRhYmxlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RlcCA9ICdyZWFkeV90b19zdGFtcCc7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIG9wZW5Db21wcm9taXNlVGFibGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmFyaW8gPSB0aGlzLmN1cnJlbnRDaGFwdGVyLmNvbXByb21pc2U7XG4gICAgaWYgKCFzY2VuYXJpbykgcmV0dXJuO1xuICAgIHRoaXMuY29tcHJvbWlzZU9wZW5GbGFnID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2NvbXByb21pc2VPcGVuJywgc2NlbmFyaW8pO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBjbG9zZUNvbXByb21pc2VUYWJsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNvbXByb21pc2VPcGVuRmxhZyA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBzZXRDb21wcm9taXNlU2xpZGVyKHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNvbXByb21pc2VTbGlkZXIgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQodmFsdWUpKSk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIGdldENvbXByb21pc2VTY29yZXMoKTogeyBzY29yZUE6IG51bWJlcjsgc2NvcmVCOiBudW1iZXI7IGNhbkFncmVlOiBib29sZWFuIH0ge1xuICAgIGNvbnN0IHNjZW5hcmlvID0gdGhpcy5jdXJyZW50Q2hhcHRlci5jb21wcm9taXNlO1xuICAgIGlmICghc2NlbmFyaW8pIHJldHVybiB7IHNjb3JlQTogMTAwLCBzY29yZUI6IDEwMCwgY2FuQWdyZWU6IHRydWUgfTtcblxuICAgIGNvbnN0IGRlbHRhID0gKHRoaXMuY29tcHJvbWlzZVNsaWRlciAtIDUwKSAvIDUwOyAvLyAtMS4uKzFcbiAgICBsZXQgc2NvcmVBID0gc2NlbmFyaW8uYmFzZUEgLSBkZWx0YSAqIHNjZW5hcmlvLnNsaWRlclNlbnNpdGl2aXR5O1xuICAgIGxldCBzY29yZUIgPSBzY2VuYXJpby5iYXNlQiArIGRlbHRhICogc2NlbmFyaW8uc2xpZGVyU2Vuc2l0aXZpdHk7XG5cbiAgICBmb3IgKGNvbnN0IHRvb2wgb2Ygc2NlbmFyaW8udG9vbHMpIHtcbiAgICAgIGlmICh0aGlzLnVzZWRDb21wcm9taXNlVG9vbHMuaGFzKHRvb2wuaWQpKSB7XG4gICAgICAgIHNjb3JlQSArPSB0b29sLmJvb3N0QTtcbiAgICAgICAgc2NvcmVCICs9IHRvb2wuYm9vc3RCO1xuICAgICAgfVxuICAgIH1cblxuICAgIHNjb3JlQSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChzY29yZUEpKSk7XG4gICAgc2NvcmVCID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHNjb3JlQikpKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NvcmVBLFxuICAgICAgc2NvcmVCLFxuICAgICAgY2FuQWdyZWU6IHNjb3JlQSA+PSA3NSAmJiBzY29yZUIgPj0gNzUsXG4gICAgfTtcbiAgfVxuXG4gIGFwcGx5Q29tcHJvbWlzZVRvb2wodG9vbElkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuY3VycmVudENoYXB0ZXIuY29tcHJvbWlzZTtcbiAgICBpZiAoIXNjZW5hcmlvKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgdG9vbCA9IHNjZW5hcmlvLnRvb2xzLmZpbmQoKHQpID0+IHQuaWQgPT09IHRvb2xJZCk7XG4gICAgaWYgKCF0b29sIHx8IHRoaXMudXNlZENvbXByb21pc2VUb29scy5oYXModG9vbElkKSkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmRpcGxvbWF0aWNQb2ludHMgPCB0b29sLmNvc3REcCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdOb3QgZW5vdWdoIERpcGxvbWF0aWMgUG9pbnRzIGZvciB0aGF0IG9wdGlvbi4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmRpcGxvbWF0aWNQb2ludHMgLT0gdG9vbC5jb3N0RHA7XG4gICAgdGhpcy51c2VkQ29tcHJvbWlzZVRvb2xzLmFkZCh0b29sSWQpO1xuICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBjb25maXJtQ29tcHJvbWlzZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCB7IGNhbkFncmVlIH0gPSB0aGlzLmdldENvbXByb21pc2VTY29yZXMoKTtcbiAgICBpZiAoIWNhbkFncmVlKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5jb21wcm9taXNlUmVzb2x2ZWQgPSB0cnVlO1xuICAgIHRoaXMuY29tcHJvbWlzZU9wZW5GbGFnID0gZmFsc2U7XG4gICAgdGhpcy5zdGVwID0gJ3JlYWR5X3RvX3N0YW1wJztcbiAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0NvbXByb21pc2UgcmVhY2hlZCEgUmVhZHkgdG8gc3RhbXAgdGhlIHdheCBzZWFsIScpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBiZWdpblN0YW1wVHJlYXR5KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RlcCAhPT0gJ3JlYWR5X3RvX3N0YW1wJykgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuc3RlcCA9ICdzdGFtcGluZyc7XG4gICAgdGhpcy5zdGFtcFRpbWVyID0gMS40NTtcbiAgICB0aGlzLmVtaXQoJ3N0YW1wU3RhcnQnLCB0aGlzLmN1cnJlbnRDaGFwdGVyKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgc3RlcFNpbXVsYXRpb24oZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGVwID09PSAnc3RhbXBpbmcnICYmIHRoaXMuc3RhbXBUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc3RhbXBUaW1lciAtPSBkdFNlY29uZHM7XG4gICAgICBpZiAodGhpcy5zdGFtcFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZVRyZWF0eVNpZ25pbmcoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb21wbGV0ZVRyZWF0eVNpZ25pbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RlcCAhPT0gJ3N0YW1waW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGNoYXB0ZXIgPSB0aGlzLmN1cnJlbnRDaGFwdGVyO1xuICAgIGNvbnN0IHBpbGxhciA9IGNoYXB0ZXIucGlsbGFycy5maW5kKChwKSA9PiBwLmlkID09PSB0aGlzLnNlbGVjdGVkUGlsbGFySWQpID8/IGNoYXB0ZXIucGlsbGFyc1swXTtcblxuICAgIHRoaXMuc2lnbmVkQ2hhcHRlcnMuYWRkKGNoYXB0ZXIuaW5kZXgpO1xuXG4gICAgLy8gQWRkIGdsb3dpbmcgcm91dGVzIGNvbm5lY3RpbmcgdGhlIHJlcXVpcmVkIG5hdGlvbnNcbiAgICBjb25zdCByZXEgPSBjaGFwdGVyLnJlcXVpcmVkTmF0aW9ucztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJlcS5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIHRoaXMuc2lnbmVkUm91dGVzLnB1c2goe1xuICAgICAgICBmcm9tOiByZXFbaV0sXG4gICAgICAgIHRvOiByZXFbaSArIDFdLFxuICAgICAgICBjb2xvcjogY2hhcHRlci5yb3V0ZUNvbG9yLFxuICAgICAgICBjaGFwdGVySW5kZXg6IGNoYXB0ZXIuaW5kZXgsXG4gICAgICAgIGljb25LZXk6IHBpbGxhci5pY29uS2V5LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmIChyZXEubGVuZ3RoID49IDMpIHtcbiAgICAgIHRoaXMuc2lnbmVkUm91dGVzLnB1c2goe1xuICAgICAgICBmcm9tOiByZXFbcmVxLmxlbmd0aCAtIDFdLFxuICAgICAgICB0bzogcmVxWzBdLFxuICAgICAgICBjb2xvcjogY2hhcHRlci5yb3V0ZUNvbG9yLFxuICAgICAgICBjaGFwdGVySW5kZXg6IGNoYXB0ZXIuaW5kZXgsXG4gICAgICAgIGljb25LZXk6IHBpbGxhci5pY29uS2V5LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVW5sb2NrIG5laWdoYm9yaW5nIGNvdW50cmllc1xuICAgIGZvciAoY29uc3QgbmF0aW9uSWQgb2YgY2hhcHRlci51bmxvY2tzT25TaWduKSB7XG4gICAgICB0aGlzLnVubG9ja2VkTmF0aW9ucy5hZGQobmF0aW9uSWQpO1xuICAgIH1cblxuICAgIC8vIEF3YXJkIERpcGxvbWF0aWMgUG9pbnRzLCBQZWFjZSBTdGFiaWxpdHksIGFuZCBTY29yZVxuICAgIHRoaXMuZGlwbG9tYXRpY1BvaW50cyArPSBjaGFwdGVyLnJld2FyZERwICsgcGlsbGFyLmJvbnVzRHA7XG4gICAgdGhpcy5wZWFjZVN0YWJpbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5wZWFjZVN0YWJpbGl0eSArIE1hdGgucm91bmQoKGNoYXB0ZXIucmV3YXJkUGVhY2UgKyBwaWxsYXIuYm9udXNQZWFjZSkgKiAwLjU1KSk7XG4gICAgdGhpcy5zY29yZSArPSAzMDAgKyBwaWxsYXIuYm9udXNQZWFjZSAqIDEwO1xuXG4gICAgdGhpcy5lbWl0KCd0cmVhdHlTaWduZWQnLCBjaGFwdGVyKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgY2hhcHRlci5zaWduZWRNZXNzYWdlKTtcblxuICAgIC8vIEFkdmFuY2UgdG8gbmV4dCBjaGFwdGVyIG9yIFZpY3RvcnlcbiAgICBpZiAodGhpcy5jaGFwdGVySW5kZXggKyAxID49IENBTVBBSUdOX0NIQVBURVJTLmxlbmd0aCkge1xuICAgICAgdGhpcy5wZWFjZVN0YWJpbGl0eSA9IDEwMDtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc3RlcCA9ICdyZWFkeV90b19zdGFtcCc7XG4gICAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNoYXB0ZXJJbmRleCArPSAxO1xuICAgICAgdGhpcy5zdGVwID0gJ3NlbGVjdF9uYXRpb25zJztcbiAgICAgIHRoaXMubGlua2VkTmF0aW9ucyA9IG5ldyBTZXQ8TmF0aW9uSWQ+KCk7XG4gICAgICB0aGlzLnNlbGVjdGVkUGlsbGFySWQgPSBudWxsO1xuICAgICAgdGhpcy5jb21wcm9taXNlUmVzb2x2ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMudXNlZENvbXByb21pc2VUb29scyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgICAgdGhpcy5jb21wcm9taXNlU2xpZGVyID0gNTA7XG4gICAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICAgICAgdGhpcy50cmlnZ2VyQ2hhcHRlckNvbmNlcHQoKTtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVTdGF0ZSA9IG5ldyBHYW1lU3RhdGUoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBOQVRJT05fT1JERVIsIE5BVElPTlMgfSBmcm9tICcuLi9kYXRhL2NhbXBhaWduRGF0YSc7XG5pbXBvcnQgeyBnYW1lU3RhdGUgfSBmcm9tICcuLi9nYW1lU3RhdGUnO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IE5hdGlvbklkLCBUcmVhdHlDaGFwdGVyIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgTmF0aW9uVmlzdWFsIHtcbiAgaWQ6IE5hdGlvbklkO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIG91dGVyUmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHVsc2VSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBjb3JlQ2lyY2xlOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBjaGVja1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBsYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBSb3V0ZUJlYWQge1xuICBmcm9tOiBOYXRpb25JZDtcbiAgdG86IE5hdGlvbklkO1xuICBjb2xvcjogbnVtYmVyO1xuICBwcm9ncmVzczogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBkb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG59XG5cbmV4cG9ydCBjbGFzcyBUYWJsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBtYXBJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByb3V0ZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJpdmFscnlHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFtcExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBlbWJsZW1MYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgcHJpdmF0ZSBuYXRpb25WaXN1YWxzID0gbmV3IE1hcDxOYXRpb25JZCwgTmF0aW9uVmlzdWFsPigpO1xuICBwcml2YXRlIHJvdXRlQmVhZHM6IFJvdXRlQmVhZFtdID0gW107XG4gIHByaXZhdGUgcGxhY2VkRW1ibGVtczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcblxuICBwcml2YXRlIG1hcEJvdW5kcyA9IHsgeDogMCwgeTogMCwgdzogMTI4MCwgaDogNjQwIH07XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgcHJpdmF0ZSBvblN0YXRlQ2hhbmdlQm91bmQhOiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU3RhbXBTdGFydEJvdW5kITogKGNoYXB0ZXI6IFRyZWF0eUNoYXB0ZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25UcmVhdHlTaWduZWRCb3VuZCE6IChjaGFwdGVyOiBUcmVhdHlDaGFwdGVyKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQhOiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUYWJsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaXBsb21hdGljX3RhYmxlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kaXBsb21hdGljX3RhYmxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F4X3NlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvd2F4X3NlYWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpY29uX2NvYWxfc3RlZWwnLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9jb2FsX3N0ZWVsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaWNvbl9tYXJzaGFsbF9haWQnLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9tYXJzaGFsbF9haWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpY29uX2N1c3RvbXNfdW5pb24nLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9jdXN0b21zX3VuaW9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaWNvbl9lcmFzbXVzJywgJ2Fzc2V0cy9zcHJpdGVzL2ljb25fZXJhc211cy5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm5hdGlvblZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLnJvdXRlQmVhZHMgPSBbXTtcbiAgICB0aGlzLnBsYWNlZEVtYmxlbXMgPSBbXTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuXG4gICAgLy8gQmFja2dyb3VuZCBtYXAgaW1hZ2VcbiAgICB0aGlzLm1hcEltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2RpcGxvbWF0aWNfdGFibGUnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gR3JhcGhpY3MgbGF5ZXJzIGZvciByb3V0ZXMgJiBGcmFuY28tR2VybWFuIHRlbnNpb24gbGluZVxuICAgIHRoaXMucm91dGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMucml2YWxyeUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG5cbiAgICAvLyBFbWJsZW1zIHN0YW1wZWQgYWxvbmcgc2lnbmVkIHJvdXRlc1xuICAgIHRoaXMuZW1ibGVtTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTUpO1xuXG4gICAgLy8gQnVpbGQgaW50ZXJhY3RpdmUgTmF0aW9uIE1lZGFsbGlvbnNcbiAgICBmb3IgKGNvbnN0IGlkIG9mIE5BVElPTl9PUkRFUikge1xuICAgICAgdGhpcy5jcmVhdGVOYXRpb25Ob2RlKGlkKTtcbiAgICB9XG5cbiAgICAvLyBTdGFtcCBjZWxlYnJhdGlvbiBvdmVybGF5IGxheWVyXG4gICAgdGhpcy5zdGFtcExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDQwKTtcblxuICAgIC8vIEJpbmQgc3RhdGUgJiByZXNpemUgbGlzdGVuZXJzIChjbGVhbmVkIHVwIG9uIHNodXRkb3duKVxuICAgIHRoaXMub25TdGF0ZUNoYW5nZUJvdW5kID0gKCkgPT4gdGhpcy5zeW5jVmlzdWFscygpO1xuICAgIHRoaXMub25TdGFtcFN0YXJ0Qm91bmQgPSAoY2hhcHRlcikgPT4gdGhpcy5wbGF5V2F4U2VhbFN0YW1wKGNoYXB0ZXIpO1xuICAgIHRoaXMub25UcmVhdHlTaWduZWRCb3VuZCA9ICgpID0+IHRoaXMucmVidWlsZFJvdXRlQmVhZHNBbmRFbWJsZW1zKCk7XG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy5sYXlvdXRTY2VuZSgpO1xuXG4gICAgZ2FtZVN0YXRlLm9uKCdjaGFuZ2UnLCB0aGlzLm9uU3RhdGVDaGFuZ2VCb3VuZCk7XG4gICAgZ2FtZVN0YXRlLm9uKCdzdGFtcFN0YXJ0JywgdGhpcy5vblN0YW1wU3RhcnRCb3VuZCk7XG4gICAgZ2FtZVN0YXRlLm9uKCd0cmVhdHlTaWduZWQnLCB0aGlzLm9uVHJlYXR5U2lnbmVkQm91bmQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBnYW1lU3RhdGUub2ZmKCdjaGFuZ2UnLCB0aGlzLm9uU3RhdGVDaGFuZ2VCb3VuZCk7XG4gICAgICBnYW1lU3RhdGUub2ZmKCdzdGFtcFN0YXJ0JywgdGhpcy5vblN0YW1wU3RhcnRCb3VuZCk7XG4gICAgICBnYW1lU3RhdGUub2ZmKCd0cmVhdHlTaWduZWQnLCB0aGlzLm9uVHJlYXR5U2lnbmVkQm91bmQpO1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKCk7XG4gICAgdGhpcy5zeW5jVmlzdWFscygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVOYXRpb25Ob2RlKGlkOiBOYXRpb25JZCk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IE5BVElPTlNbaWRdO1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG5cbiAgICBjb25zdCBwdWxzZVJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjgsIDB4ZmZkOTdkLCAwLjApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmQ5N2QsIDAuOSk7XG5cbiAgICBjb25zdCBvdXRlclJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjIsIDB4MGIyNTRhLCAwLjk1KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4ZWFiOTU0LCAxKTtcblxuICAgIGNvbnN0IGNvcmVDaXJjbGUgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMTQsIDB4MWM1N2EzLCAxKTtcblxuICAgIGNvbnN0IGNoZWNrVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjYwNScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjZmZkOTdkJyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgbGFiZWxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgbGFiZWxUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAzMSwgZGVmLnNob3J0TmFtZSwge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNmOGYxZGMnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBwYWRYID0gODtcbiAgICBjb25zdCBwYWRZID0gMztcbiAgICBjb25zdCBsdyA9IGxhYmVsVGV4dC53aWR0aCArIHBhZFggKiAyO1xuICAgIGNvbnN0IGxoID0gbGFiZWxUZXh0LmhlaWdodCArIHBhZFkgKiAyO1xuICAgIGxhYmVsQmcuZmlsbFN0eWxlKDB4MDkxZDNhLCAwLjkpO1xuICAgIGxhYmVsQmcubGluZVN0eWxlKDEuNSwgMHhlYWI5NTQsIDAuODUpO1xuICAgIGxhYmVsQmcuZmlsbFJvdW5kZWRSZWN0KC1sdyAvIDIsIDMxIC0gbGggLyAyLCBsdywgbGgsIDYpO1xuICAgIGxhYmVsQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWx3IC8gMiwgMzEgLSBsaCAvIDIsIGx3LCBsaCwgNik7XG5cbiAgICBjb250YWluZXIuYWRkKFtwdWxzZVJpbmcsIG91dGVyUmluZywgY29yZUNpcmNsZSwgY2hlY2tUZXh0LCBsYWJlbEJnLCBsYWJlbFRleHRdKTtcblxuICAgIC8vIEdlbmVyb3VzIDU2cHggY2lyY3VsYXIgaGl0IGFyZWEgZm9yIGVmZm9ydGxlc3MgdG91Y2ggJiBjbGlja1xuICAgIGNvbnRhaW5lci5zZXRTaXplKDY0LCA2NCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5DaXJjbGUoMzIsIDMyLCAzNCksIFBoYXNlci5HZW9tLkNpcmNsZS5Db250YWlucyk7XG4gICAgaWYgKGNvbnRhaW5lci5pbnB1dCkge1xuICAgICAgY29udGFpbmVyLmlucHV0LmN1cnNvciA9ICdwb2ludGVyJztcbiAgICB9XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdm9pZCBzb3VuZC5pbml0QW5kVW5sb2NrKCk7XG4gICAgICBjb25zdCBsaW5rZWQgPSBnYW1lU3RhdGUudG9nZ2xlTmF0aW9uTGluayhpZCk7XG4gICAgICBpZiAobGlua2VkKSB7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ2xpbmsnKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgICAgc2NhbGVYOiAxLjI0LFxuICAgICAgICAgIHNjYWxlWTogMS4yNCxcbiAgICAgICAgICBkdXJhdGlvbjogMTMwLFxuICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnNwYXduR29sZEJ1cnN0KGNvbnRhaW5lci54LCBjb250YWluZXIueSwgMTAsIDB4ZmZkOTdkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm5hdGlvblZpc3VhbHMuc2V0KGlkLCB7XG4gICAgICBpZCxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIG91dGVyUmluZyxcbiAgICAgIHB1bHNlUmluZyxcbiAgICAgIGNvcmVDaXJjbGUsXG4gICAgICBjaGVja1RleHQsXG4gICAgICBsYWJlbEJnLFxuICAgICAgbGFiZWxUZXh0LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRNYXBTY3JlZW5Qb2ludCh1OiBudW1iZXIsIHY6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMubWFwQm91bmRzLnggKyB1ICogdGhpcy5tYXBCb3VuZHMudyxcbiAgICAgIHk6IHRoaXMubWFwQm91bmRzLnkgKyB2ICogdGhpcy5tYXBCb3VuZHMuaCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSgpOiB2b2lkIHtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdmggPiB2dyAmJiB2dyA8PSA4MjA7XG5cbiAgICAvLyBSZXNlcnZlIGNsZWFuIHZpc2libGUgcGxheWZpZWxkIGF3YXkgZnJvbSB0aGUgZG9ja2VkIFRyZWF0eSBQbGFubmVyIHBhbmVsXG4gICAgY29uc3QgdG9wTWFyZ2luID0gaXNQb3J0cmFpdCA/IDExNiA6IDYyO1xuICAgIGNvbnN0IHJpZ2h0UmVzZXJ2ZSA9IGlzUG9ydHJhaXQgPyAwIDogTWF0aC5taW4oMzc4LCBNYXRoLm1heCgyOTYsIHZ3ICogMC4zNCkpO1xuICAgIGNvbnN0IGJvdHRvbVJlc2VydmUgPSBpc1BvcnRyYWl0ID8gdmggKiAwLjQwIDogMTY7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyNjAsIHZ3IC0gcmlnaHRSZXNlcnZlKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMjAsIHZoIC0gdG9wTWFyZ2luIC0gYm90dG9tUmVzZXJ2ZSk7XG5cbiAgICAvLyBGb2N1cyBjYW1lcmEvbWFwIGZyYW1pbmcgb250byBXZXN0ZXJuICYgQ2VudHJhbCBFdXJvcGUgKHU6IDAuMzEuLjAuNjcsIHY6IDAuMjcuLjAuODIpXG4gICAgY29uc3QgaW1nVyA9IDIwNDg7XG4gICAgY29uc3QgaW1nSCA9IDEwMjQ7XG4gICAgY29uc3QgZm9jdXNTcGFuVSA9IGlzUG9ydHJhaXQgPyAwLjM4IDogMC40NDtcbiAgICBjb25zdCBmb2N1c1NwYW5WID0gaXNQb3J0cmFpdCA/IDAuNjIgOiAwLjY4O1xuXG4gICAgY29uc3Qgc2NhbGVYID0gYXZhaWxXIC8gKGltZ1cgKiBmb2N1c1NwYW5VKTtcbiAgICBjb25zdCBzY2FsZVkgPSBhdmFpbEggLyAoaW1nSCAqIGZvY3VzU3BhblYpO1xuICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBpc1BvcnRyYWl0ID8gTWF0aC5tYXgodncgLyBpbWdXLCBhdmFpbEggLyBpbWdIKSA6IE1hdGgubWF4KHZ3IC8gaW1nVywgdmggLyBpbWdIKTtcbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9IE1hdGgubWF4KGNvdmVyU2NhbGUsIE1hdGgubWluKHNjYWxlWCwgc2NhbGVZKSAqIDAuOTQpO1xuXG4gICAgY29uc3QgZGlzcGxheVcgPSBpbWdXICogdGFyZ2V0U2NhbGU7XG4gICAgY29uc3QgZGlzcGxheUggPSBpbWdIICogdGFyZ2V0U2NhbGU7XG5cbiAgICAvLyBDZW50ZXIgdGhlIFdlc3Rlcm4gRXVyb3BlIGZvY3VzIHBvaW50ICh1PTAuNDksIHY9MC41MykgaW5zaWRlIHRoZSBhdmFpbGFibGUgcGxheWZpZWxkXG4gICAgY29uc3QgZm9jdXNDZW50ZXJYID0gYXZhaWxXICogMC41O1xuICAgIGNvbnN0IGZvY3VzQ2VudGVyWSA9IHRvcE1hcmdpbiArIGF2YWlsSCAqIDAuNTtcblxuICAgIGxldCBtYXBMZWZ0ID0gZm9jdXNDZW50ZXJYIC0gMC40OSAqIGRpc3BsYXlXO1xuICAgIGxldCBtYXBUb3AgPSBmb2N1c0NlbnRlclkgLSAwLjUzICogZGlzcGxheUg7XG5cbiAgICAvLyBDbGFtcCBob3Jpem9udGFsbHkgYW5kIGtlZXAgbWFwIGNsZWFubHkgZnJhbWVkXG4gICAgbWFwTGVmdCA9IE1hdGgubWluKDAsIE1hdGgubWF4KHZ3IC0gZGlzcGxheVcsIG1hcExlZnQpKTtcbiAgICBpZiAoIWlzUG9ydHJhaXQpIHtcbiAgICAgIG1hcFRvcCA9IE1hdGgubWluKDAsIE1hdGgubWF4KHZoIC0gZGlzcGxheUgsIG1hcFRvcCkpO1xuICAgIH1cblxuICAgIHRoaXMubWFwQm91bmRzID0geyB4OiBtYXBMZWZ0LCB5OiBtYXBUb3AsIHc6IGRpc3BsYXlXLCBoOiBkaXNwbGF5SCB9O1xuICAgIHRoaXMubWFwSW1hZ2Uuc2V0UG9zaXRpb24obWFwTGVmdCArIGRpc3BsYXlXIC8gMiwgbWFwVG9wICsgZGlzcGxheUggLyAyKTtcbiAgICB0aGlzLm1hcEltYWdlLnNldERpc3BsYXlTaXplKGRpc3BsYXlXLCBkaXNwbGF5SCk7XG5cbiAgICAvLyBQb3NpdGlvbiBhbGwgbmF0aW9uIG1lZGFsbGlvbnNcbiAgICBjb25zdCBub2RlU2NhbGUgPSBpc1BvcnRyYWl0XG4gICAgICA/IFBoYXNlci5NYXRoLkNsYW1wKHZ3IC8gNDcwLCAwLjcyLCAwLjkpXG4gICAgICA6IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHZ3LCB2aCkgLyA3NjAsIDAuNzgsIDEuMDgpO1xuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMubmF0aW9uVmlzdWFscykge1xuICAgICAgY29uc3QgZGVmID0gTkFUSU9OU1tpZF07XG4gICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0TWFwU2NyZWVuUG9pbnQoZGVmLnUsIGRlZi52KTtcbiAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24ocHQueCwgcHQueSk7XG4gICAgICB2aXMuY29udGFpbmVyLnNldFNjYWxlKG5vZGVTY2FsZSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWJ1aWxkUm91dGVCZWFkc0FuZEVtYmxlbXMoKTtcbiAgICB0aGlzLmRyYXdSb3V0ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgY2hhcHRlciA9IGdhbWVTdGF0ZS5jdXJyZW50Q2hhcHRlcjtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBnYW1lU3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG5cbiAgICBmb3IgKGNvbnN0IFtpZCwgdmlzXSBvZiB0aGlzLm5hdGlvblZpc3VhbHMpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gZ2FtZVN0YXRlLnVubG9ja2VkTmF0aW9ucy5oYXMoaWQpO1xuICAgICAgY29uc3QgcmVxdWlyZWQgPSBpc1BsYXlpbmcgJiYgY2hhcHRlci5yZXF1aXJlZE5hdGlvbnMuaW5jbHVkZXMoaWQpO1xuICAgICAgY29uc3QgbGlua2VkID0gZ2FtZVN0YXRlLmxpbmtlZE5hdGlvbnMuaGFzKGlkKTtcblxuICAgICAgaWYgKCF1bmxvY2tlZCkge1xuICAgICAgICB2aXMuY29udGFpbmVyLnNldEFscGhhKDAuNTYpO1xuICAgICAgICB2aXMub3V0ZXJSaW5nLnNldEZpbGxTdHlsZSgweDBhMWMzOCwgMC44OCk7XG4gICAgICAgIHZpcy5vdXRlclJpbmcuc2V0U3Ryb2tlU3R5bGUoMiwgMHg1OWMzZmYsIDAuNTUpO1xuICAgICAgICB2aXMuY29yZUNpcmNsZS5zZXRGaWxsU3R5bGUoMHgxNjM5NjMsIDAuODgpO1xuICAgICAgICB2aXMuY2hlY2tUZXh0LnNldFRleHQoJ1x1MjVDNycpLnNldENvbG9yKCcjN2NjYWZmJykuc2V0Rm9udFNpemUoJzE0cHgnKTtcbiAgICAgICAgdmlzLnB1bHNlUmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH0gZWxzZSBpZiAobGlua2VkKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0QWxwaGEoMSk7XG4gICAgICAgIHZpcy5vdXRlclJpbmcuc2V0RmlsbFN0eWxlKDB4MTU0YjM4LCAwLjk2KTtcbiAgICAgICAgdmlzLm91dGVyUmluZy5zZXRTdHJva2VTdHlsZSgzLjUsIDB4M2JlMzliLCAxKTtcbiAgICAgICAgdmlzLmNvcmVDaXJjbGUuc2V0RmlsbFN0eWxlKDB4MmViODcyLCAxKTtcbiAgICAgICAgdmlzLmNoZWNrVGV4dC5zZXRUZXh0KCdcdTI3MTMnKS5zZXRDb2xvcignIzA3MjQxNCcpLnNldEZvbnRTaXplKCcxNnB4Jyk7XG4gICAgICAgIHZpcy5wdWxzZVJpbmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKHJlcXVpcmVkICYmIGdhbWVTdGF0ZS5zdGVwID09PSAnc2VsZWN0X25hdGlvbnMnKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0QWxwaGEoMSk7XG4gICAgICAgIHZpcy5vdXRlclJpbmcuc2V0RmlsbFN0eWxlKDB4MTQzYzc1LCAwLjk2KTtcbiAgICAgICAgdmlzLm91dGVyUmluZy5zZXRTdHJva2VTdHlsZSgzLjUsIDB4ZmZkOTdkLCAxKTtcbiAgICAgICAgdmlzLmNvcmVDaXJjbGUuc2V0RmlsbFN0eWxlKDB4ZWFiOTU0LCAxKTtcbiAgICAgICAgdmlzLmNoZWNrVGV4dC5zZXRUZXh0KCcrJykuc2V0Q29sb3IoJyMwYjI1NGEnKS5zZXRGb250U2l6ZSgnMThweCcpO1xuICAgICAgICB2aXMucHVsc2VSaW5nLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXMuY29udGFpbmVyLnNldEFscGhhKDAuOTIpO1xuICAgICAgICB2aXMub3V0ZXJSaW5nLnNldEZpbGxTdHlsZSgweDBiMjU0YSwgMC45NSk7XG4gICAgICAgIHZpcy5vdXRlclJpbmcuc2V0U3Ryb2tlU3R5bGUoMi41LCAweGVhYjk1NCwgMC44NSk7XG4gICAgICAgIHZpcy5jb3JlQ2lyY2xlLnNldEZpbGxTdHlsZSgweDFjNTdhMywgMSk7XG4gICAgICAgIHZpcy5jaGVja1RleHQuc2V0VGV4dCgnXHUyNjA1Jykuc2V0Q29sb3IoJyNmZmQ5N2QnKS5zZXRGb250U2l6ZSgnMTRweCcpO1xuICAgICAgICB2aXMucHVsc2VSaW5nLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZHJhd1JvdXRlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkUm91dGVCZWFkc0FuZEVtYmxlbXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiZWFkIG9mIHRoaXMucm91dGVCZWFkcykge1xuICAgICAgYmVhZC5kb3QuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnJvdXRlQmVhZHMgPSBbXTtcblxuICAgIGZvciAoY29uc3QgaW1nIG9mIHRoaXMucGxhY2VkRW1ibGVtcykge1xuICAgICAgaW1nLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5wbGFjZWRFbWJsZW1zID0gW107XG5cbiAgICBjb25zdCBzZWVuQ2hhcHRlckVtYmxlbSA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuXG4gICAgZm9yIChjb25zdCByb3V0ZSBvZiBnYW1lU3RhdGUuc2lnbmVkUm91dGVzKSB7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNS41LCByb3V0ZS5jb2xvciwgMSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhmZmZmZmYsIDAuOSlcbiAgICAgICAgLnNldERlcHRoKDE0KTtcbiAgICAgIHRoaXMucm91dGVCZWFkcy5wdXNoKHtcbiAgICAgICAgZnJvbTogcm91dGUuZnJvbSxcbiAgICAgICAgdG86IHJvdXRlLnRvLFxuICAgICAgICBjb2xvcjogcm91dGUuY29sb3IsXG4gICAgICAgIHByb2dyZXNzOiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICBzcGVlZDogMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjA4LFxuICAgICAgICBkb3QsXG4gICAgICB9KTtcblxuICAgICAgaWYgKCFzZWVuQ2hhcHRlckVtYmxlbS5oYXMocm91dGUuY2hhcHRlckluZGV4KSkge1xuICAgICAgICBzZWVuQ2hhcHRlckVtYmxlbS5hZGQocm91dGUuY2hhcHRlckluZGV4KTtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0TWFwU2NyZWVuUG9pbnQoTkFUSU9OU1tyb3V0ZS5mcm9tXS51LCBOQVRJT05TW3JvdXRlLmZyb21dLnYpO1xuICAgICAgICBjb25zdCBiID0gdGhpcy5nZXRNYXBTY3JlZW5Qb2ludChOQVRJT05TW3JvdXRlLnRvXS51LCBOQVRJT05TW3JvdXRlLnRvXS52KTtcbiAgICAgICAgY29uc3QgbWlkID0gdGhpcy5nZXRDdXJ2ZU1pZHBvaW50KGEsIGIpO1xuICAgICAgICBjb25zdCBlbWJsZW0gPSB0aGlzLmFkZC5pbWFnZShtaWQueCwgbWlkLnksIHJvdXRlLmljb25LZXkpXG4gICAgICAgICAgLnNldERpc3BsYXlTaXplKDM0LCAzNClcbiAgICAgICAgICAuc2V0QWxwaGEoMC45NSk7XG4gICAgICAgIHRoaXMuZW1ibGVtTGF5ZXIuYWRkKGVtYmxlbSk7XG4gICAgICAgIHRoaXMucGxhY2VkRW1ibGVtcy5wdXNoKGVtYmxlbSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJ2ZU1pZHBvaW50KGE6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSwgYjogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9KTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBteCA9IChhLnggKyBiLngpIC8gMjtcbiAgICBjb25zdCBteSA9IChhLnkgKyBiLnkpIC8gMjtcbiAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICBjb25zdCBkeSA9IGIueSAtIGEueTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICBjb25zdCBjdXJ2ZU9mZnNldCA9IE1hdGgubWluKDM0LCBsZW4gKiAwLjE2KTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogbXggLSAoZHkgLyBsZW4pICogY3VydmVPZmZzZXQsXG4gICAgICB5OiBteSArIChkeCAvIGxlbikgKiBjdXJ2ZU9mZnNldCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzYW1wbGVRdWFkQmV6aWVyKFxuICAgIGE6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgICBjdHJsOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgYjogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIHQ6IG51bWJlclxuICApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGludiA9IDEgLSB0O1xuICAgIHJldHVybiB7XG4gICAgICB4OiBpbnYgKiBpbnYgKiBhLnggKyAyICogaW52ICogdCAqIGN0cmwueCArIHQgKiB0ICogYi54LFxuICAgICAgeTogaW52ICogaW52ICogYS55ICsgMiAqIGludiAqIHQgKiBjdHJsLnkgKyB0ICogdCAqIGIueSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Um91dGVzKCk6IHZvaWQge1xuICAgIHRoaXMucm91dGVHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMucml2YWxyeUdyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICAvLyAxLiBTaWduZWQgZ2xvd2luZyB0cmFkZSAvIHBlYWNlIHJvdXRlc1xuICAgIGZvciAoY29uc3Qgcm91dGUgb2YgZ2FtZVN0YXRlLnNpZ25lZFJvdXRlcykge1xuICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0TWFwU2NyZWVuUG9pbnQoTkFUSU9OU1tyb3V0ZS5mcm9tXS51LCBOQVRJT05TW3JvdXRlLmZyb21dLnYpO1xuICAgICAgY29uc3QgYiA9IHRoaXMuZ2V0TWFwU2NyZWVuUG9pbnQoTkFUSU9OU1tyb3V0ZS50b10udSwgTkFUSU9OU1tyb3V0ZS50b10udik7XG4gICAgICBjb25zdCBjdHJsID0gdGhpcy5nZXRDdXJ2ZU1pZHBvaW50KGEsIGIpO1xuXG4gICAgICAvLyBTb2Z0IG91dGVyIGdsb3dcbiAgICAgIHRoaXMucm91dGVHcmFwaGljcy5saW5lU3R5bGUoOCwgcm91dGUuY29sb3IsIDAuMjIpO1xuICAgICAgdGhpcy5zdHJva2VRdWFkKHRoaXMucm91dGVHcmFwaGljcywgYSwgY3RybCwgYik7XG5cbiAgICAgIC8vIENyaXNwIGlubmVyIGJsdWVwcmludCBsaW5lXG4gICAgICB0aGlzLnJvdXRlR3JhcGhpY3MubGluZVN0eWxlKDMsIHJvdXRlLmNvbG9yLCAwLjkyKTtcbiAgICAgIHRoaXMuc3Ryb2tlUXVhZCh0aGlzLnJvdXRlR3JhcGhpY3MsIGEsIGN0cmwsIGIpO1xuICAgIH1cblxuICAgIC8vIDIuIEFjdGl2ZSBkcmFmdCBsaW5lcyBiZXR3ZWVuIGN1cnJlbnRseSBsaW5rZWQgbmF0aW9ucyBpbiB0aGlzIGNoYXB0ZXJcbiAgICBpZiAoZ2FtZVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIGdhbWVTdGF0ZS5saW5rZWROYXRpb25zLnNpemUgPj0gMikge1xuICAgICAgY29uc3QgbGlua2VkQXJyID0gQXJyYXkuZnJvbShnYW1lU3RhdGUubGlua2VkTmF0aW9ucyk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxpbmtlZEFyci5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0TWFwU2NyZWVuUG9pbnQoTkFUSU9OU1tsaW5rZWRBcnJbaV1dLnUsIE5BVElPTlNbbGlua2VkQXJyW2ldXS52KTtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMuZ2V0TWFwU2NyZWVuUG9pbnQoTkFUSU9OU1tsaW5rZWRBcnJbaSArIDFdXS51LCBOQVRJT05TW2xpbmtlZEFycltpICsgMV1dLnYpO1xuICAgICAgICBjb25zdCBjdHJsID0gdGhpcy5nZXRDdXJ2ZU1pZHBvaW50KGEsIGIpO1xuICAgICAgICB0aGlzLnJvdXRlR3JhcGhpY3MubGluZVN0eWxlKDMuNSwgMHhmZmQ5N2QsIDAuODUpO1xuICAgICAgICB0aGlzLnN0cm9rZVF1YWQodGhpcy5yb3V0ZUdyYXBoaWNzLCBhLCBjdHJsLCBiKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBCZWZvcmUgMTk1MSBFQ1NDIGlzIHNpZ25lZCwgc2hvdyBwdWxzaW5nIGNyaW1zb24tYW1iZXIgdGVuc2lvbiBsaW5lIGJldHdlZW4gRnJhbmNlICYgV2VzdCBHZXJtYW55XG4gICAgaWYgKGdhbWVTdGF0ZS5pc0ZyYW5jb0dlcm1hblJpdmFscnlBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGZyID0gdGhpcy5nZXRNYXBTY3JlZW5Qb2ludChOQVRJT05TLmZyYW5jZS51LCBOQVRJT05TLmZyYW5jZS52KTtcbiAgICAgIGNvbnN0IGRlID0gdGhpcy5nZXRNYXBTY3JlZW5Qb2ludChOQVRJT05TLmdlcm1hbnkudSwgTkFUSU9OUy5nZXJtYW55LnYpO1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuMik7XG4gICAgICB0aGlzLnJpdmFscnlHcmFwaGljcy5saW5lU3R5bGUoMywgMHhmZjZiNmIsIGFscGhhKTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gMTA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpICs9IDIpIHtcbiAgICAgICAgY29uc3QgdDAgPSBpIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IHQxID0gTWF0aC5taW4oMSwgKGkgKyAxKSAvIHN0ZXBzKTtcbiAgICAgICAgdGhpcy5yaXZhbHJ5R3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMucml2YWxyeUdyYXBoaWNzLm1vdmVUbyhQaGFzZXIuTWF0aC5MaW5lYXIoZnIueCwgZGUueCwgdDApLCBQaGFzZXIuTWF0aC5MaW5lYXIoZnIueSwgZGUueSwgdDApKTtcbiAgICAgICAgdGhpcy5yaXZhbHJ5R3JhcGhpY3MubGluZVRvKFBoYXNlci5NYXRoLkxpbmVhcihmci54LCBkZS54LCB0MSksIFBoYXNlci5NYXRoLkxpbmVhcihmci55LCBkZS55LCB0MSkpO1xuICAgICAgICB0aGlzLnJpdmFscnlHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VRdWFkKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBhOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgY3RybDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIGI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzZWdzID0gMTg7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhhLngsIGEueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gc2VnczsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zYW1wbGVRdWFkQmV6aWVyKGEsIGN0cmwsIGIsIGkgLyBzZWdzKTtcbiAgICAgIGcubGluZVRvKHAueCwgcC55KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlXYXhTZWFsU3RhbXAoY2hhcHRlcjogVHJlYXR5Q2hhcHRlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhbXBMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdmggPiB2dyAmJiB2dyA8PSA4MjA7XG4gICAgY29uc3QgY3ggPSBpc1BvcnRyYWl0ID8gdncgKiAwLjUgOiAodncgLSBNYXRoLm1pbigzNzgsIHZ3ICogMC4zNCkpICogMC41O1xuICAgIGNvbnN0IGN5ID0gaXNQb3J0cmFpdCA/IHZoICogMC4zMiA6IHZoICogMC41O1xuXG4gICAgLy8gUGFyY2htZW50IHRyZWF0eSBjYXJkIGFwcGVhcmluZyBicmllZmx5IG9uIHRoZSB0YWJsZVxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3gsIGN5LCAzMjYsIDIwNiwgMHhmOGYxZGMsIDAuOTcpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhjOTk2MzMsIDEpXG4gICAgICAuc2V0U2NhbGUoMC43NSlcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGQudGV4dChjeCwgY3kgLSA2NCwgYCR7Y2hhcHRlci55ZWFyfSBUUkVBVFkgU0VBTEVEYCwge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsQm9sZCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgIGNvbG9yOiAnIzEyMjY0MicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0QWxwaGEoMCk7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZC50ZXh0KGN4LCBjeSAtIDM2LCBjaGFwdGVyLnRpdGxlLCB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnIzFjNTdhMycsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXRBbHBoYSgwKTtcblxuICAgIC8vIFdheCBzZWFsIHNsYW1taW5nIGRvd24gZnJvbSBhYm92ZSFcbiAgICBjb25zdCBzZWFsID0gdGhpcy5hZGQuaW1hZ2UoY3gsIGN5ICsgMzIsICd3YXhfc2VhbCcpXG4gICAgICAuc2V0RGlzcGxheVNpemUoOTYsIDk2KVxuICAgICAgLnNldFNjYWxlKDIuMylcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMuc3RhbXBMYXllci5hZGQoW2NhcmQsIHRpdGxlLCBzdWIsIHNlYWxdKTtcblxuICAgIHNvdW5kLnBsYXlTZngoJ3BhcGVyJyk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogW2NhcmQsIHRpdGxlLCBzdWJdLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBzY2FsZVg6IDEsXG4gICAgICBzY2FsZVk6IDEsXG4gICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBTbGFtIGRvd24gdGhlIHdheCBzZWFsIVxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyMjAsICgpID0+IHtcbiAgICAgIHNlYWwuc2V0QWxwaGEoMSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzZWFsLFxuICAgICAgICBzY2FsZVg6IDAuMzgsXG4gICAgICAgIHNjYWxlWTogMC4zOCxcbiAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICBzb3VuZC5wbGF5U2Z4KCdzdGFtcCcpO1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE5MCwgMC4wMDYpO1xuICAgICAgICAgIHRoaXMuc3Bhd25Hb2xkQnVyc3QoY3gsIGN5ICsgMzYsIDIyLCAweGZmZDk3ZCk7XG4gICAgICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZShjeCwgY3kgKyAzNik7XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IHNlYWwsXG4gICAgICAgICAgICBzY2FsZVg6IDAuNDQsXG4gICAgICAgICAgICBzY2FsZVk6IDAuNDQsXG4gICAgICAgICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyNDAsICgpID0+IHtcbiAgICAgICAgICAgIHNvdW5kLnBsYXlTZngoJ2NoaW1lJyk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIEZhZGUgb3V0IHBhcmNobWVudCBjYXJkIGNsZWFubHkgcmlnaHQgYXMgdHJlYXR5IGZpbmlzaGVzIHNpZ25pbmdcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTIyMCwgKCkgPT4ge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogW2NhcmQsIHRpdGxlLCBzdWIsIHNlYWxdLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgeTogJy09MTgnLFxuICAgICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlSW4nLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zdGFtcExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNob2Nrd2F2ZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMjIsIDB4ZmZkOTdkLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDQsIDB4ZmZkOTdkLCAwLjk1KVxuICAgICAgLnNldERlcHRoKDQyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHJhZGl1czogMTIwLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNDYwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gcmluZy5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduR29sZEJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM7XG4gICAgICBjb25zdCBkaXN0ID0gMzYgKyBNYXRoLnJhbmRvbSgpICogNzY7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIDMgKyBNYXRoLnJhbmRvbSgpICogMy41LCBjb2xvciwgMSkuc2V0RGVwdGgoNDUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgZHVyYXRpb246IDQyMCArIE1hdGgucmFuZG9tKCkgKiAyNDAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGdhbWVTdGF0ZS5zdGVwU2ltdWxhdGlvbihkdCk7XG5cbiAgICAvLyBQdWxzZSB0YXJnZXQgbmF0aW9uIHJpbmdzXG4gICAgY29uc3QgcHVsc2VTY2FsZSA9IDEgKyAwLjIyICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC41KTtcbiAgICBjb25zdCBwdWxzZUFscGhhID0gMC40NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0LjUpO1xuICAgIGZvciAoY29uc3QgdmlzIG9mIHRoaXMubmF0aW9uVmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgaWYgKHZpcy5wdWxzZVJpbmcudmlzaWJsZSkge1xuICAgICAgICB2aXMucHVsc2VSaW5nLnNldFNjYWxlKHB1bHNlU2NhbGUpO1xuICAgICAgICB2aXMucHVsc2VSaW5nLnNldEFscGhhKHB1bHNlQWxwaGEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgdHJhZGUgJiBleGNoYW5nZSBiZWFkcyBzbW9vdGhseSBhbG9uZyBzaWduZWQgQmV6aWVyIHJvdXRlc1xuICAgIGZvciAoY29uc3QgYmVhZCBvZiB0aGlzLnJvdXRlQmVhZHMpIHtcbiAgICAgIGJlYWQucHJvZ3Jlc3MgPSAoYmVhZC5wcm9ncmVzcyArIGJlYWQuc3BlZWQgKiBkdCkgJSAxO1xuICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0TWFwU2NyZWVuUG9pbnQoTkFUSU9OU1tiZWFkLmZyb21dLnUsIE5BVElPTlNbYmVhZC5mcm9tXS52KTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmdldE1hcFNjcmVlblBvaW50KE5BVElPTlNbYmVhZC50b10udSwgTkFUSU9OU1tiZWFkLnRvXS52KTtcbiAgICAgIGNvbnN0IGN0cmwgPSB0aGlzLmdldEN1cnZlTWlkcG9pbnQoYSwgYik7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnNhbXBsZVF1YWRCZXppZXIoYSwgY3RybCwgYiwgYmVhZC5wcm9ncmVzcyk7XG4gICAgICBiZWFkLmRvdC5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgIH1cblxuICAgIC8vIEtlZXAgRnJhbmNvLUdlcm1hbiB0ZW5zaW9uIGRhc2hlZCBsaW5lIGFuaW1hdGVkIHVudGlsIDE5NTEgRUNTQyByZXNvbHZlcyBpdFxuICAgIGlmIChnYW1lU3RhdGUuaXNGcmFuY29HZXJtYW5SaXZhbHJ5QWN0aXZlKSB7XG4gICAgICB0aGlzLmRyYXdSb3V0ZXMoKTtcbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3N0YW1wJ1xuICB8ICdwYXBlcidcbiAgfCAnY2xpY2snXG4gIHwgJ2xpbmsnXG4gIHwgJ2NoaW1lJ1xuICB8ICdzcGVuZCdcbiAgfCAnY2xhc2gnO1xuXG5jbGFzcyBEaXBsb21hdGljQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkaW5nUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY29hbF9zdGVlbF91bml0eV9tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMubWFuYWdlclxuICAgICAgICAgIC5sb2FkKHtcbiAgICAgICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9kaXBsb21hdGljX2JnbS5tcDMnLFxuICAgICAgICAgICAgc3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wLndhdicsXG4gICAgICAgICAgICBwYXBlcjogJ2Fzc2V0cy9hdWRpby9zZnhfcGFwZXIud2F2JyxcbiAgICAgICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgICAgICAgbGluazogJ2Fzc2V0cy9hdWRpby9zZnhfbGluay53YXYnLFxuICAgICAgICAgICAgY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2NoaW1lLndhdicsXG4gICAgICAgICAgICBzcGVuZDogJ2Fzc2V0cy9hdWRpby9zZnhfc3BlbmQud2F2JyxcbiAgICAgICAgICAgIGNsYXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGFzaC53YXYnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5yZWFkeSA9IHRydWU7XG4gICAgICAgICAgfSlcbiAgICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5yZWFkeSA9IGZhbHNlO1xuICAgICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgYXdhaXQgdGhpcy5sb2FkaW5nUHJvbWlzZTtcbiAgICAgIGlmICh0aGlzLnJlYWR5ICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvIHBsYXliYWNrIGdyYWNlZnVsbHkgc2tpcHBlZCBpZiBicm93c2VyIGJsb2NrcyBvciBoZWFkbGVzcyBlbnYgaGFzIG5vIGRldmljZVxuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBTZnhLZXksIHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucmVhZHkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7IHJhdGUsIGppdHRlcjogMC4wNCB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnNcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm1hbmFnZXIuc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZCA9IG5ldyBEaXBsb21hdGljQXVkaW8oKTtcbiIsICJpbXBvcnQgeyBDQU1QQUlHTl9DSEFQVEVSUywgR0xPU1NBUllfVEVSTVMsIE5BVElPTlMgfSBmcm9tICcuLi9kYXRhL2NhbXBhaWduRGF0YSc7XG5pbXBvcnQgeyBnYW1lU3RhdGUgfSBmcm9tICcuLi9nYW1lU3RhdGUnO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IENvbXByb21pc2VTY2VuYXJpbywgQ29uY2VwdFdpemFyZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlVSSB7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b3BIdWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBsYW5uZXJQYW5lbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWFwQmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYXBCYW5uZXJUZXh0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFllYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFBlYWNlQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQZWFjZVRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZERwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQYXJ0bmVyczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBwbGFubmVyRXJhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbGFubmVyVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBsYW5uZXJCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbGFubmVyRm9vdGVyOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEV5ZWJyb3c6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRSZWFsV29ybGQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY29tcHJvbWlzZU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wcm9taXNlVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXByb21pc2VEZXNjOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wcm9taXNlQmFyczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcHJvbWlzZVNsaWRlcjogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJMZWZ0TGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclJpZ2h0TGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXByb21pc2VEcEJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wcm9taXNlVG9vbHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbXByb21pc2VDb25maXJtOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2aWN0b3J5TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlTdW1tYXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2aWN0b3J5U3RhdHM6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMudG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gICAgdGhpcy5wbGFubmVyUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhbm5lci1wYW5lbCcpITtcbiAgICB0aGlzLm1hcEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXAtYmFubmVyJykhO1xuICAgIHRoaXMubWFwQmFubmVyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXAtYmFubmVyLXRleHQnKSE7XG5cbiAgICB0aGlzLmh1ZFllYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXllYXInKSE7XG4gICAgdGhpcy5odWRQZWFjZUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGVhY2UtYmFyJykhO1xuICAgIHRoaXMuaHVkUGVhY2VUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wZWFjZS10ZXh0JykhO1xuICAgIHRoaXMuaHVkRHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRwJykhO1xuICAgIHRoaXMuaHVkUGFydG5lcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBhcnRuZXJzJykhO1xuICAgIHRoaXMuYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5wbGFubmVyRXJhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5uZXItZXJhJykhO1xuICAgIHRoaXMucGxhbm5lclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5uZXItdGl0bGUnKSE7XG4gICAgdGhpcy5wbGFubmVyQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFubmVyLWJvZHknKSE7XG4gICAgdGhpcy5wbGFubmVyRm9vdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5uZXItZm9vdGVyJykhO1xuXG4gICAgdGhpcy5jb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgICB0aGlzLmNvbmNlcHRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZXllYnJvdycpITtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhO1xuICAgIHRoaXMuY29uY2VwdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykhO1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWx3b3JsZCcpITtcblxuICAgIHRoaXMuY29tcHJvbWlzZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXByb21pc2UtbW9kYWwnKSE7XG4gICAgdGhpcy5jb21wcm9taXNlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcHJvbWlzZS10aXRsZScpITtcbiAgICB0aGlzLmNvbXByb21pc2VEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXByb21pc2UtZGVzYycpITtcbiAgICB0aGlzLmNvbXByb21pc2VCYXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXByb21pc2UtYmFycycpITtcbiAgICB0aGlzLmNvbXByb21pc2VTbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcHJvbWlzZS1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuc2xpZGVyTGVmdExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1sZWZ0LWxhYmVsJykhO1xuICAgIHRoaXMuc2xpZGVyUmlnaHRMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItcmlnaHQtbGFiZWwnKSE7XG4gICAgdGhpcy5jb21wcm9taXNlRHBCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wcm9taXNlLWRwLWJhZGdlJykhO1xuICAgIHRoaXMuY29tcHJvbWlzZVRvb2xzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXByb21pc2UtdG9vbHMnKSE7XG4gICAgdGhpcy5idG5Db21wcm9taXNlQ29uZmlybSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29tcHJvbWlzZS1jb25maXJtJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcblxuICAgIHRoaXMudmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gICAgdGhpcy52aWN0b3J5U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXN1bW1hcnknKSE7XG4gICAgdGhpcy52aWN0b3J5U3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1zdGF0cycpITtcblxuICAgIHRoaXMudG9hc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdCcpITtcblxuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5yZW5kZXJHbG9zc2FyeSgpO1xuXG4gICAgZ2FtZVN0YXRlLm9uKCdjaGFuZ2UnLCAoKSA9PiB0aGlzLnJlbmRlcigpKTtcbiAgICBnYW1lU3RhdGUub24oJ2NvbmNlcHRPcGVuJywgKGNvbmNlcHQpID0+IHRoaXMuc2hvd0NvbmNlcHQoY29uY2VwdCkpO1xuICAgIGdhbWVTdGF0ZS5vbignY29tcHJvbWlzZU9wZW4nLCAoc2NlbmFyaW8pID0+IHRoaXMuc2hvd0NvbXByb21pc2Uoc2NlbmFyaW8pKTtcbiAgICBnYW1lU3RhdGUub24oJ3RvYXN0JywgKG1zZykgPT4gdGhpcy5zaG93VG9hc3QobXNnKSk7XG5cbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSE7XG4gICAgc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHNvdW5kLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBnYW1lU3RhdGUuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICAvLyBUYXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIGJhY2tkcm9wIGFsc28gc3RhcnRzIHNtb290aGx5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICB2b2lkIHNvdW5kLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgZ2FtZVN0YXRlLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgc291bmQuaW5pdEFuZFVubG9jaygpO1xuICAgICAgc291bmQucGxheVNmeCgncGFwZXInKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBzb3VuZC5pbml0QW5kVW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtaGVscCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3BhcGVyJyk7XG4gICAgICBnYW1lU3RhdGUudHJpZ2dlckNoYXB0ZXJDb25jZXB0KHRydWUpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LWNsb3NlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgZ2FtZVN0YXRlLmNsb3NlQ29uY2VwdCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xpY2thYmxlIHZvY2FidWxhcnkgY2hpcHMgaW5zaWRlIGNvbmNlcHQgbW9kYWwgb3BlbiBHbG9zc2FyeSBkaXJlY3RseVxuICAgIHRoaXMuY29uY2VwdEJvZHkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBpZiAodGFyZ2V0LmNsYXNzTGlzdC5jb250YWlucygndm9jYWItY2hpcCcpKSB7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ3BhcGVyJyk7XG4gICAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY29tcHJvbWlzZVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGdhbWVTdGF0ZS5zZXRDb21wcm9taXNlU2xpZGVyKE51bWJlcih0aGlzLmNvbXByb21pc2VTbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29tcHJvbWlzZS1jYW5jZWwnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jb21wcm9taXNlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBnYW1lU3RhdGUuY2xvc2VDb21wcm9taXNlVGFibGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29tcHJvbWlzZUNvbmZpcm0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoZ2FtZVN0YXRlLmNvbmZpcm1Db21wcm9taXNlKCkpIHtcbiAgICAgICAgc291bmQucGxheVNmeCgnY2hpbWUnLCAxLjEpO1xuICAgICAgICB0aGlzLmNvbXByb21pc2VNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGdhbWVTdGF0ZS5yZXNldCh0cnVlKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZGVza3RvcCBhY2Nlc3NpYmlsaXR5XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICBpZiAoIXRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB9IGVsc2UgaWYgKCF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgZ2FtZVN0YXRlLmNsb3NlQ29uY2VwdCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgaWYgKGdhbWVTdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdm9pZCBzb3VuZC5pbml0QW5kVW5sb2NrKCk7XG4gICAgICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICBnYW1lU3RhdGUuc3RhcnRHYW1lKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgICBnYW1lU3RhdGUuY2xvc2VDb25jZXB0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHQoY29uY2VwdDogQ29uY2VwdFdpemFyZCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgdGhpcy5jb25jZXB0RXllYnJvdy50ZXh0Q29udGVudCA9IGNvbmNlcHQuZXllYnJvdztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGNvbmNlcHQudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS5pbm5lckhUTUwgPSBjb25jZXB0LmJvZHlIdG1sO1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZC5pbm5lckhUTUwgPSBjb25jZXB0LnJlYWxXb3JsZEh0bWw7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgc291bmQucGxheVNmeCgncGFwZXInKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbXByb21pc2Uoc2NlbmFyaW86IENvbXByb21pc2VTY2VuYXJpbyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgdGhpcy5jb21wcm9taXNlVGl0bGUudGV4dENvbnRlbnQgPSBzY2VuYXJpby50aXRsZTtcbiAgICB0aGlzLmNvbXByb21pc2VEZXNjLnRleHRDb250ZW50ID0gc2NlbmFyaW8uZGVzY3JpcHRpb247XG4gICAgdGhpcy5zbGlkZXJMZWZ0TGFiZWwudGV4dENvbnRlbnQgPSBgRmF2b3IgJHtzY2VuYXJpby5zaWRlQU5hbWV9YDtcbiAgICB0aGlzLnNsaWRlclJpZ2h0TGFiZWwudGV4dENvbnRlbnQgPSBgRmF2b3IgJHtzY2VuYXJpby5zaWRlQk5hbWV9YDtcbiAgICB0aGlzLmNvbXByb21pc2VTbGlkZXIudmFsdWUgPSBTdHJpbmcoZ2FtZVN0YXRlLmNvbXByb21pc2VTbGlkZXIpO1xuICAgIHRoaXMuY29tcHJvbWlzZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHNvdW5kLnBsYXlTZngoJ2NsYXNoJyk7XG4gICAgdGhpcy5yZW5kZXJDb21wcm9taXNlQm9keSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb21wcm9taXNlQm9keSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuYXJpbyA9IGdhbWVTdGF0ZS5jdXJyZW50Q2hhcHRlci5jb21wcm9taXNlO1xuICAgIGlmICghc2NlbmFyaW8pIHJldHVybjtcblxuICAgIGNvbnN0IHsgc2NvcmVBLCBzY29yZUIsIGNhbkFncmVlIH0gPSBnYW1lU3RhdGUuZ2V0Q29tcHJvbWlzZVNjb3JlcygpO1xuICAgIHRoaXMuY29tcHJvbWlzZURwQmFkZ2UudGV4dENvbnRlbnQgPSBgQXZhaWxhYmxlOiAke2dhbWVTdGF0ZS5kaXBsb21hdGljUG9pbnRzfSBEUGA7XG5cbiAgICBjb25zdCBjb2xvckZvciA9ICh2OiBudW1iZXIpID0+ICh2ID49IDc1ID8gJyMyZWI4NzInIDogdiA+PSA1OCA/ICcjZWFiOTU0JyA6ICcjZGY0NTRkJyk7XG4gICAgdGhpcy5jb21wcm9taXNlQmFycy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibmF0aW9uLWJhci1yb3dcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm5hdGlvbi1iYXItaGVhZFwiPlxuICAgICAgICAgIDxzcGFuPjxzdHJvbmc+JHtzY2VuYXJpby5zaWRlQU5hbWV9PC9zdHJvbmc+IFx1MjAxNCA8c3BhbiBzdHlsZT1cImNvbG9yOiNiOGQ3ZmZcIj4ke3NjZW5hcmlvLnNpZGVBQ29uY2Vybn08L3NwYW4+PC9zcGFuPlxuICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJjb2xvcjoke2NvbG9yRm9yKHNjb3JlQSl9XCI+JHtzY29yZUF9JSAke3Njb3JlQSA+PSA3NSA/ICdcdTI3MTMnIDogJyhOZWVkIDc1JSknfTwvc3Ryb25nPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm5hdGlvbi1iYXItdHJhY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibmF0aW9uLWJhci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3Njb3JlQX0lOyBiYWNrZ3JvdW5kOiR7Y29sb3JGb3Ioc2NvcmVBKX07XCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRocmVzaG9sZC1tYXJrZXJcIj48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJuYXRpb24tYmFyLXJvd1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibmF0aW9uLWJhci1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4+PHN0cm9uZz4ke3NjZW5hcmlvLnNpZGVCTmFtZX08L3N0cm9uZz4gXHUyMDE0IDxzcGFuIHN0eWxlPVwiY29sb3I6I2I4ZDdmZlwiPiR7c2NlbmFyaW8uc2lkZUJDb25jZXJufTwvc3Bhbj48L3NwYW4+XG4gICAgICAgICAgPHN0cm9uZyBzdHlsZT1cImNvbG9yOiR7Y29sb3JGb3Ioc2NvcmVCKX1cIj4ke3Njb3JlQn0lICR7c2NvcmVCID49IDc1ID8gJ1x1MjcxMycgOiAnKE5lZWQgNzUlKSd9PC9zdHJvbmc+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibmF0aW9uLWJhci10cmFja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJuYXRpb24tYmFyLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7c2NvcmVCfSU7IGJhY2tncm91bmQ6JHtjb2xvckZvcihzY29yZUIpfTtcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGhyZXNob2xkLW1hcmtlclwiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmNvbXByb21pc2VUb29scy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHRvb2wgb2Ygc2NlbmFyaW8udG9vbHMpIHtcbiAgICAgIGNvbnN0IHVzZWQgPSBnYW1lU3RhdGUudXNlZENvbXByb21pc2VUb29scy5oYXModG9vbC5pZCk7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBnYW1lU3RhdGUuZGlwbG9tYXRpY1BvaW50cyA+PSB0b29sLmNvc3REcDtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGB0b29sLWJ0biR7dXNlZCA/ICcgdXNlZCcgOiAnJ31gO1xuICAgICAgYnRuLmRpc2FibGVkID0gdXNlZCB8fCAhY2FuQWZmb3JkO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsganVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47IHdpZHRoOjEwMCU7IGFsaWduLWl0ZW1zOmNlbnRlcjsgZ2FwOjZweDtcIj5cbiAgICAgICAgICA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tZ29sZC1icmlnaHQpOyBmb250LXNpemU6MTRweDtcIj4ke3Rvb2wudGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTJweDsgZm9udC13ZWlnaHQ6NzAwOyBjb2xvcjoke3VzZWQgPyAnIzZlZjJhZScgOiAnIzU5YzNmZid9O1wiPiR7dXNlZCA/ICdBcHBsaWVkIFx1MjcxMycgOiBgJHt0b29sLmNvc3REcH0gRFBgfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEyLjVweDsgY29sb3I6I2RjZWFmZjsgbGluZS1oZWlnaHQ6MS4zO1wiPiR7dG9vbC5kZXNjcmlwdGlvbn08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoZ2FtZVN0YXRlLmFwcGx5Q29tcHJvbWlzZVRvb2wodG9vbC5pZCkpIHtcbiAgICAgICAgICBzb3VuZC5wbGF5U2Z4KCdzcGVuZCcpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY29tcHJvbWlzZVRvb2xzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgdGhpcy5idG5Db21wcm9taXNlQ29uZmlybS5kaXNhYmxlZCA9ICFjYW5BZ3JlZTtcbiAgICB0aGlzLmJ0bkNvbXByb21pc2VDb25maXJtLnRleHRDb250ZW50ID0gY2FuQWdyZWVcbiAgICAgID8gJ1JlYWNoIEFncmVlbWVudCAmIFJldHVybiB0byBUcmVhdHkhJ1xuICAgICAgOiAnUmVhY2ggQWdyZWVtZW50IChOZWVkIFx1MjI2NSA3NSUgQm90aCknO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSBHTE9TU0FSWV9URVJNUy5tYXAoXG4gICAgICAoaXRlbSkgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2l0ZW0udGVybX08L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxNHB4OyBsaW5lLWhlaWdodDoxLjQ1O1wiPiR7aXRlbS5kZWZpbml0aW9ufTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktYW5hbG9neVwiPiR7aXRlbS5ldmVyeWRheUFuYWxvZ3l9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgXG4gICAgKS5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBnYW1lU3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGlzVmljdG9yeSA9IGdhbWVTdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5wbGFubmVyUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSB8fCBpc1ZpY3RvcnkpO1xuICAgIHRoaXMubWFwQmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUgfHwgaXNWaWN0b3J5KTtcblxuICAgIC8vIFN5bmMgVG9wIEhVRFxuICAgIHRoaXMuaHVkWWVhci50ZXh0Q29udGVudCA9IFN0cmluZyhnYW1lU3RhdGUueWVhcik7XG4gICAgdGhpcy5odWRQZWFjZUJhci5zdHlsZS53aWR0aCA9IGAke2dhbWVTdGF0ZS5wZWFjZVN0YWJpbGl0eX0lYDtcbiAgICB0aGlzLmh1ZFBlYWNlVGV4dC50ZXh0Q29udGVudCA9IGAke2dhbWVTdGF0ZS5wZWFjZVN0YWJpbGl0eX0lYDtcbiAgICB0aGlzLmh1ZERwLnRleHRDb250ZW50ID0gYCR7Z2FtZVN0YXRlLmRpcGxvbWF0aWNQb2ludHN9IERQYDtcbiAgICB0aGlzLmh1ZFBhcnRuZXJzLnRleHRDb250ZW50ID0gYCR7Z2FtZVN0YXRlLnVubG9ja2VkTmF0aW9ucy5zaXplfSAvIDhgO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHNvdW5kLmlzTXV0ZWQoKSA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuXG4gICAgaWYgKGlzVmljdG9yeSkge1xuICAgICAgdGhpcy52aWN0b3J5U3VtbWFyeS50ZXh0Q29udGVudCA9XG4gICAgICAgICdGcm9tIHRoZSBydWlucyBvZiAxOTQ1IHRvIHRoZSAxOTkzIFNpbmdsZSBNYXJrZXQsIHlvdSBsaW5rZWQgYWxsIDggRXVyb3BlYW4gcGFydG5lciByZWdpb25zIHRocm91Z2ggcmVjb25zdHJ1Y3Rpb24gYWlkLCBzaGFyZWQgQ29hbCAmIFN0ZWVsIG92ZXJzaWdodCwgdGFyaWZmLWZyZWUgdHJhZGUsIGZhaXIgY29tcHJvbWlzZSwgYW5kIEVyYXNtdXMgc3R1ZGVudCBleGNoYW5nZSEnO1xuICAgICAgdGhpcy52aWN0b3J5U3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cInRpdGxlLWJhZGdlXCI+UGVhY2UgU3RhYmlsaXR5OiAke2dhbWVTdGF0ZS5wZWFjZVN0YWJpbGl0eX0lPC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInRpdGxlLWJhZGdlXCI+VHJlYXRpZXMgU2VhbGVkOiAke2dhbWVTdGF0ZS5zaWduZWRDaGFwdGVycy5zaXplfSAvICR7Q0FNUEFJR05fQ0hBUFRFUlMubGVuZ3RofTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aXRsZS1iYWRnZVwiPkRpcGxvbWF0aWMgU2NvcmU6ICR7Z2FtZVN0YXRlLnNjb3JlfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoaXNUaXRsZSkgcmV0dXJuO1xuXG4gICAgdGhpcy5yZW5kZXJQbGFubmVyKCk7XG5cbiAgICBpZiAoZ2FtZVN0YXRlLmNvbXByb21pc2VPcGVuRmxhZykge1xuICAgICAgdGhpcy5yZW5kZXJDb21wcm9taXNlQm9keSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGxhbm5lcigpOiB2b2lkIHtcbiAgICBjb25zdCBjaGFwdGVyID0gZ2FtZVN0YXRlLmN1cnJlbnRDaGFwdGVyO1xuICAgIHRoaXMucGxhbm5lckVyYS50ZXh0Q29udGVudCA9IGBDaGFwdGVyICR7Y2hhcHRlci5pbmRleCArIDF9IG9mICR7Q0FNUEFJR05fQ0hBUFRFUlMubGVuZ3RofSBcdTIwMjIgJHtjaGFwdGVyLnllYXJ9YDtcbiAgICB0aGlzLnBsYW5uZXJUaXRsZS50ZXh0Q29udGVudCA9IGNoYXB0ZXIudGl0bGU7XG5cbiAgICBjb25zdCBsaW5rZWRDb3VudCA9IGNoYXB0ZXIucmVxdWlyZWROYXRpb25zLmZpbHRlcigoaWQpID0+IGdhbWVTdGF0ZS5saW5rZWROYXRpb25zLmhhcyhpZCkpLmxlbmd0aDtcbiAgICBjb25zdCByZXFUb3RhbCA9IGNoYXB0ZXIucmVxdWlyZWROYXRpb25zLmxlbmd0aDtcbiAgICBjb25zdCBzdGVwMURvbmUgPSBsaW5rZWRDb3VudCA9PT0gcmVxVG90YWw7XG4gICAgY29uc3Qgc3RlcDJEb25lID0gQm9vbGVhbihnYW1lU3RhdGUuc2VsZWN0ZWRQaWxsYXJJZCk7XG4gICAgY29uc3QgaGFzQ29tcHJvbWlzZSA9IEJvb2xlYW4oY2hhcHRlci5jb21wcm9taXNlKTtcbiAgICBjb25zdCBzdGVwM0RvbmUgPSAhaGFzQ29tcHJvbWlzZSB8fCBnYW1lU3RhdGUuY29tcHJvbWlzZVJlc29sdmVkO1xuXG4gICAgY29uc3QgcmVtYWluaW5nTmFtZXMgPSBjaGFwdGVyLnJlcXVpcmVkTmF0aW9uc1xuICAgICAgLmZpbHRlcigoaWQpID0+ICFnYW1lU3RhdGUubGlua2VkTmF0aW9ucy5oYXMoaWQpKVxuICAgICAgLm1hcCgoaWQpID0+IE5BVElPTlNbaWRdLnNob3J0TmFtZSk7XG5cbiAgICAvLyBVcGRhdGUgYm90dG9tIG1hcCBoaW50IGJhbm5lclxuICAgIGlmICghc3RlcDFEb25lKSB7XG4gICAgICB0aGlzLm1hcEJhbm5lclRleHQudGV4dENvbnRlbnQgPSBgU3RlcCAxOiBUYXAgJHtyZW1haW5pbmdOYW1lcy5qb2luKCcsICcpfSBvbiB0aGUgYmx1ZXByaW50IG1hcCAoJHtsaW5rZWRDb3VudH0vJHtyZXFUb3RhbH0gbGlua2VkKS5gO1xuICAgIH0gZWxzZSBpZiAoIXN0ZXAyRG9uZSkge1xuICAgICAgdGhpcy5tYXBCYW5uZXJUZXh0LnRleHRDb250ZW50ID0gJ1N0ZXAgMjogQ2hvb3NlIGEgVHJlYXR5IFBsYW4gY2FyZCBpbiB0aGUgR3VpZGVkIFRyZWF0eSBQbGFubmVyIG9uIHRoZSByaWdodC4nO1xuICAgIH0gZWxzZSBpZiAoaGFzQ29tcHJvbWlzZSAmJiAhc3RlcDNEb25lKSB7XG4gICAgICB0aGlzLm1hcEJhbm5lclRleHQudGV4dENvbnRlbnQgPSAnU3RlcCAzOiBSZXNvbHZlIHRoZSBRdW90YSBDbGFzaCBhdCB0aGUgQ29tcHJvbWlzZSBUYWJsZSEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1hcEJhbm5lclRleHQudGV4dENvbnRlbnQgPSAnQWxsIHRlcm1zIGFncmVlZCEgQ2xpY2sgXCJTdGFtcCBXYXggU2VhbFwiIHRvIGxvY2sgaW4gcGVhY2UgYW5kIHVubG9jayBuZXcgcm91dGVzISc7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgcGxhbm5lciBib2R5XG4gICAgbGV0IGJvZHlIdG1sID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImFkdmlzb3ItYm94XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJhZHZpc29yLXRhZ1wiPkd1aWRlZCBUcmVhdHkgQWR2aXNvcjwvZGl2PlxuICAgICAgICA8ZGl2PiR7Y2hhcHRlci5hZHZpc29yUHJvbXB0fTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RlcC1saXN0XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGVwLWl0ZW0gJHtzdGVwMURvbmUgPyAnZG9uZScgOiAnYWN0aXZlJ31cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1udW1cIj4ke3N0ZXAxRG9uZSA/ICdcdTI3MTMnIDogJzEnfTwvZGl2PlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8c3Ryb25nPkxpbmsgUGFydG5lciBOYXRpb25zICgke2xpbmtlZENvdW50fS8ke3JlcVRvdGFsfSk8L3N0cm9uZz48YnIvPlxuICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjojYzhlMGZmOyBmb250LXNpemU6MTIuNXB4O1wiPiR7XG4gICAgICAgICAgICAgIHN0ZXAxRG9uZVxuICAgICAgICAgICAgICAgID8gY2hhcHRlci5yZXF1aXJlZE5hdGlvbnMubWFwKChpZCkgPT4gTkFUSU9OU1tpZF0uc2hvcnROYW1lKS5qb2luKCcgXHUyMDIyICcpXG4gICAgICAgICAgICAgICAgOiBgVGFwIHB1bHNpbmcgZ29sZCBub2RlczogJHtyZW1haW5pbmdOYW1lcy5qb2luKCcsICcpfWBcbiAgICAgICAgICAgIH08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1pdGVtICR7c3RlcDJEb25lID8gJ2RvbmUnIDogc3RlcDFEb25lID8gJ2FjdGl2ZScgOiAnJ31cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1udW1cIj4ke3N0ZXAyRG9uZSA/ICdcdTI3MTMnIDogJzInfTwvZGl2PlxuICAgICAgICAgIDxkaXY+PHN0cm9uZz5TZWxlY3QgVHJlYXR5IEluc3RpdHV0aW9uPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICAke1xuICAgICAgICAgIGhhc0NvbXByb21pc2VcbiAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJzdGVwLWl0ZW0gJHtzdGVwM0RvbmUgPyAnZG9uZScgOiBzdGVwMkRvbmUgPyAnYWN0aXZlJyA6ICcnfVwiPlxuICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1udW1cIj4ke3N0ZXAzRG9uZSA/ICdcdTI3MTMnIDogJzMnfTwvZGl2PlxuICAgICAgICAgICAgICAgICA8ZGl2PjxzdHJvbmc+UmVzb2x2ZSBDb21wcm9taXNlIFRhYmxlPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICAvLyBTaG93IHBpbGxhciBjYXJkcyBvbmNlIFN0ZXAgMSBpcyBkb25lIChvciBwcmV2aWV3ZWQgc29mdGx5IGJlZm9yZSlcbiAgICBib2R5SHRtbCArPSBgPGRpdiBjbGFzcz1cInBpbGxhci1ncmlkXCIgaWQ9XCJwaWxsYXItbGlzdFwiPjwvZGl2PmA7XG4gICAgdGhpcy5wbGFubmVyQm9keS5pbm5lckhUTUwgPSBib2R5SHRtbDtcblxuICAgIGNvbnN0IHBpbGxhckxpc3QgPSB0aGlzLnBsYW5uZXJCb2R5LnF1ZXJ5U2VsZWN0b3IoJyNwaWxsYXItbGlzdCcpITtcbiAgICBmb3IgKGNvbnN0IHBpbGxhciBvZiBjaGFwdGVyLnBpbGxhcnMpIHtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gZ2FtZVN0YXRlLnNlbGVjdGVkUGlsbGFySWQgPT09IHBpbGxhci5pZDtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHBpbGxhci1jYXJkJHtzZWxlY3RlZCA/ICcgc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIGNhcmQuZGlzYWJsZWQgPSAhc3RlcDFEb25lIHx8IGdhbWVTdGF0ZS5zdGVwID09PSAnc3RhbXBpbmcnO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxpbWcgc3JjPVwiJHtwaWxsYXIuaWNvblBhdGh9XCIgYWx0PVwiXCIgLz5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLW5hbWVcIj4ke3BpbGxhci50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWRlc2NcIj4ke3BpbGxhci5zdWJ0aXRsZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjExLjVweDsgY29sb3I6IzZlZjJhZTsgbWFyZ2luLXRvcDozcHg7XCI+KyR7cGlsbGFyLmJvbnVzUGVhY2V9JSBQZWFjZSBcdTIwMjIgKyR7cGlsbGFyLmJvbnVzRHB9IERQPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHZvaWQgc291bmQuaW5pdEFuZFVubG9jaygpO1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICBnYW1lU3RhdGUuc2VsZWN0UGlsbGFyKHBpbGxhci5pZCk7XG4gICAgICB9KTtcbiAgICAgIHBpbGxhckxpc3QuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuXG4gICAgLy8gUGxhbm5lciBGb290ZXIgQWN0aW9uIEJ1dHRvblxuICAgIHRoaXMucGxhbm5lckZvb3Rlci5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAoaGFzQ29tcHJvbWlzZSAmJiBzdGVwMURvbmUgJiYgc3RlcDJEb25lICYmICFzdGVwM0RvbmUpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4gYnRuLXByaW1hcnknO1xuICAgICAgYnRuLnN0eWxlLndpZHRoID0gJzEwMCUnO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gJ09wZW4gQ29tcHJvbWlzZSBUYWJsZSc7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGdhbWVTdGF0ZS5vcGVuQ29tcHJvbWlzZVRhYmxlKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMucGxhbm5lckZvb3Rlci5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0gZWxzZSBpZiAoZ2FtZVN0YXRlLnN0ZXAgPT09ICdyZWFkeV90b19zdGFtcCcpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmlkID0gJ2J0bi1zdGFtcC10cmVhdHknO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4gYnRuLXN0YW1wJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGBTdGFtcCBXYXggU2VhbCAoJHtjaGFwdGVyLnllYXJ9KWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHZvaWQgc291bmQuaW5pdEFuZFVubG9jaygpO1xuICAgICAgICBnYW1lU3RhdGUuYmVnaW5TdGFtcFRyZWF0eSgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnBsYW5uZXJGb290ZXIuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9IGVsc2UgaWYgKGdhbWVTdGF0ZS5zdGVwID09PSAnc3RhbXBpbmcnKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuIGJ0bi1zZWNvbmRhcnknO1xuICAgICAgYnRuLnN0eWxlLndpZHRoID0gJzEwMCUnO1xuICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdTZWFsaW5nIFRyZWF0eS4uLic7XG4gICAgICB0aGlzLnBsYW5uZXJGb290ZXIuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaGludCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaGludC5zdHlsZS5mb250U2l6ZSA9ICcxMi41cHgnO1xuICAgICAgaGludC5zdHlsZS5jb2xvciA9ICcjYjlkOGZmJztcbiAgICAgIGhpbnQuc3R5bGUudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBoaW50LnRleHRDb250ZW50ID0gIXN0ZXAxRG9uZVxuICAgICAgICA/ICdUYXAgZ2xvd2luZyBnb2xkIG5hdGlvbnMgb24gdGhlIGJsdWVwcmludCBtYXAgdG8gYmVnaW4uJ1xuICAgICAgICA6ICdQaWNrIG9uZSBUcmVhdHkgSW5zdGl0dXRpb24gYWJvdmUgdG8gY29udGludWUuJztcbiAgICAgIHRoaXMucGxhbm5lckZvb3Rlci5hcHBlbmRDaGlsZChoaW50KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIDM0MDApO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9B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RUFBRTtBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG1CQUFXLE1BQU0sTUFBTSxZQUFZO0FBQUEsTUFDckM7QUFBQSxNQUNBLFNBQVM7QUFDUCxtQkFBVyxNQUFNLE9BQU8sWUFBWTtBQUFBLE1BQ3RDO0FBQUEsTUFDQSxVQUFVO0FBQ1Isa0JBQVUsTUFBTSxJQUFJO0FBQUEsTUFDdEI7QUFBQSxNQUNBLGFBQWEsSUFBYztBQUN6QixrQkFBVSxpQkFBaUIsRUFBRTtBQUFBLE1BQy9CO0FBQUEsTUFDQSxhQUFhLFVBQWtCO0FBQzdCLGtCQUFVLGFBQWEsUUFBUTtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxjQUFjO0FBQ1osa0JBQVUsaUJBQWlCO0FBQUEsTUFDN0I7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
